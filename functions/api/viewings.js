import { neon } from "@neondatabase/serverless";
import { rateLimit, sameOrigin } from "../_lib/admin-auth.js";

export async function onRequestPost({request,env}){
 if(!env.DATABASE_URL)return Response.json({error:"database_not_configured"},{status:503});
 if(!sameOrigin(request))return Response.json({error:"origin_not_allowed"},{status:403});
 const size=Number(request.headers.get("content-length")||0);
 if(size>8000)return Response.json({error:"request_too_large"},{status:413});
 let b;try{b=await request.json()}catch{return Response.json({error:"invalid_json"},{status:400});}
 const name=String(b.customer_name||"").trim().slice(0,100);
 const phone=String(b.customer_phone||"").trim().slice(0,30);
 const email=String(b.customer_email||"").trim().slice(0,180);
 const propertyId=String(b.property_id||"").trim();
 const scheduledAt=new Date(b.scheduled_at);
 const consent=b.consent===true||b.consent==="on";
 if(!name||!phone||!propertyId||!b.scheduled_at||Number.isNaN(scheduledAt.getTime())||!consent)
  return Response.json({error:"missing_required_fields"},{status:400});
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(propertyId))
  return Response.json({error:"invalid_property_id"},{status:400});
 if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))
  return Response.json({error:"invalid_email"},{status:400});
 if(scheduledAt.getTime()<=Date.now())return Response.json({error:"viewing_must_be_future"},{status:400});
 try{
  const sql=neon(env.DATABASE_URL),ip=request.headers.get("CF-Connecting-IP")||"unknown";
  if(!await rateLimit(sql,"public-viewing:"+ip,5,60))return Response.json({error:"rate_limited"},{status:429});
  const created=await sql`
   WITH selected_property AS (
    SELECT id FROM properties WHERE id=${propertyId} AND public_status='published'
   ), new_lead AS (
    INSERT INTO leads(property_id,customer_name,customer_phone,customer_email,message,preferred_contact,source,consent_at,consent_version)
    SELECT id,${name},${phone},${email||null},'طلب معاينة للعقار','phone','website',now(),'2026-12-24-viewing-v1'
    FROM selected_property RETURNING id
   ), new_viewing AS (
    INSERT INTO viewings(lead_id,property_id,scheduled_at,status)
    SELECT l.id,p.id,${scheduledAt},'scheduled' FROM new_lead l CROSS JOIN selected_property p
    RETURNING id,lead_id,property_id,scheduled_at,status
   )
   SELECT v.*,p.title AS property_title FROM new_viewing v JOIN properties p ON p.id=v.property_id
  `;
  if(!created.length)return Response.json({error:"property_not_available"},{status:404});
  await sql`INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
   SELECT id,'public_viewing:'||${created[0].id}::text,'activity','viewing',${created[0].id}::text,
    'طلب معاينة جديد','وصل طلب معاينة جديد من الموقع ويحتاج إلى التأكيد.'
   FROM team_members WHERE role='owner_admin' AND is_active=true
   ON CONFLICT(member_id,event_key) DO NOTHING`;
  return Response.json({ok:true,viewing:created[0]},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  if(error?.code==="23505")return Response.json({error:"viewing_slot_conflict"},{status:409});
  console.error("public_viewing_create_failed",error?.message);
  return Response.json({error:"viewing_submission_failed"},{status:500});
 }
}
