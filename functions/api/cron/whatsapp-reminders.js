import {db,json,fail,constantTimeEqual} from "../../_lib/admin-auth.js";

function normalizeEgyptPhone(value){
 const digits=String(value||"").replace(/\\D/g,"");
 const e164=digits.startsWith("0")?"20"+digits.slice(1):digits;
 return /^20\\d{8,13}$/.test(e164)?e164:null;
}
function safeError(value){return String(value||"provider_error").replace(/[\\r\\n]+/g," ").slice(0,300);}

export async function onRequestPost({request,env}){
 const secret=String(env.ORVANA_CRON_SECRET||"");
 const supplied=(request.headers.get("Authorization")||"").replace(/^Bearer\\s+/i,"");
 if(secret.length<32||!constantTimeEqual(supplied,secret))return fail("unauthorized",401);
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const template=String(env.WHATSAPP_VIEWING_TEMPLATE||"").trim();
 const token=String(env.WHATSAPP_ACCESS_TOKEN||"");
 const phoneNumberId=String(env.WHATSAPP_PHONE_NUMBER_ID||"");
 const apiVersion=String(env.WHATSAPP_API_VERSION||"");
 const language=String(env.WHATSAPP_TEMPLATE_LANGUAGE||"ar");
 if(!template||!token||!phoneNumberId||!/^v\\d+\\.\\d+$/.test(apiVersion)){
  return json({ok:false,delivery_enabled:false,reason:"whatsapp_configuration_incomplete"},503);
 }
 const sql=db(env);
 // Create two idempotent reminders: 24 hours and 2 hours before each confirmed viewing.
 const candidates=await sql`SELECT v.id AS viewing_id,l.id AS lead_id,l.customer_phone,l.customer_name,p.title AS property_title,
  to_char(v.scheduled_at AT TIME ZONE 'Africa/Cairo','YYYY-MM-DD HH24:MI') AS scheduled_label,
  windows.reminder_key
 FROM viewings v
 JOIN leads l ON l.id=v.lead_id
 JOIN properties p ON p.id=v.property_id
 CROSS JOIN (VALUES
  ('24h'::text,interval '23 hours 45 minutes',interval '24 hours 15 minutes'),
  ('2h'::text,interval '1 hour 45 minutes',interval '2 hours 15 minutes')
 ) AS windows(reminder_key,window_start,window_end)
 WHERE v.status IN ('scheduled','confirmed')
  AND l.consent_at IS NOT NULL
  AND v.scheduled_at>=now()+windows.window_start
  AND v.scheduled_at<now()+windows.window_end
 ORDER BY v.scheduled_at ASC
 LIMIT 100`;
 let queued=0,invalidPhones=0;
 for(const row of candidates){
  const recipient=normalizeEgyptPhone(row.customer_phone);
  if(!recipient){invalidPhones++;continue;}
  const params=[row.customer_name,row.property_title,row.scheduled_label];
  const inserted=await sql`INSERT INTO notification_deliveries
   (event_key,lead_id,viewing_id,recipient_phone,template_name,template_language,template_parameters)
   VALUES(viewing:||${row.viewing_id}||':'||${row.reminder_key},${row.lead_id},${row.viewing_id},
    ${recipient},${template},${language},${JSON.stringify(params)}::jsonb)
   ON CONFLICT(event_key) DO NOTHING RETURNING id`;
  queued+=inserted.length;
 }
 const pending=await sql`SELECT id,recipient_phone,template_name,template_language,template_parameters,attempts
  FROM notification_deliveries WHERE status='pending' AND next_attempt_at<=now()
  ORDER BY created_at ASC LIMIT 25`;
 let sent=0,failed=0;
 for(const item of pending){
  const parameters=Array.isArray(item.template_parameters)?item.template_parameters:[];
  const payload={
   messaging_product:"whatsapp",recipient_type:"individual",to:item.recipient_phone,type:"template",
   template:{name:item.template_name,language:{code:item.template_language},components:[{
    type:"body",parameters:parameters.map(value=>({type:"text",text:String(value).slice(0,500)}))
   }]}
  };
  let responseBody={},providerMessageId=null,errorText=null;
  try{
   const response=await fetch("https://graph.facebook.com/"+apiVersion+"/"+encodeURIComponent(phoneNumberId)+"/messages",{
    method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(payload)
   });
   responseBody=await response.json().catch(()=>({}));
   if(!response.ok)errorText=safeError(responseBody?.error?.message||"whatsapp_provider_http_"+response.status);
   else providerMessageId=responseBody?.messages?.[0]?.id||null;
  }catch(error){errorText=safeError(error?.message);}
  if(!errorText&&providerMessageId){
   await sql`UPDATE notification_deliveries SET status='sent',attempts=attempts+1,
    provider_message_id=${providerMessageId},sent_at=now(),last_error=NULL WHERE id=${item.id} AND status='pending'`;
   sent++;
  }else{
   const nextAttempts=Number(item.attempts||0)+1;
   await sql`UPDATE notification_deliveries SET status=${nextAttempts>=3?'failed':'pending'},
    attempts=${nextAttempts},last_error=${errorText||'provider_no_message_id'},
    next_attempt_at=now()+interval '15 minutes' WHERE id=${item.id} AND status='pending'`;
   failed++;
  }
 }
 return json({ok:true,queued,processed:pending.length,sent,failed,invalid_phones:invalidPhones});
}
