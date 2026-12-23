import { neon } from "@neondatabase/serverless";
import { rateLimit, sameOrigin } from "../_lib/admin-auth.js";

export async function onRequestPost({request,env}){
 if(!env.DATABASE_URL)return Response.json({error:"database_not_configured"},{status:503});
 if(!sameOrigin(request))return Response.json({error:"origin_not_allowed"},{status:403});
 const size=Number(request.headers.get("content-length")||0);if(size>8000)return Response.json({error:"request_too_large"},{status:413});
 let b;try{b=await request.json()}catch{return Response.json({error:"invalid_json"},{status:400})}
 const name=String(b.customer_name||"").trim().slice(0,100),phone=String(b.customer_phone||"").trim().slice(0,30);
 const email=String(b.customer_email||"").trim().slice(0,180),message=String(b.message||"").trim().slice(0,1500);
 const propertyId=String(b.property_id||"").trim()||null;
 const consent=b.consent===true||b.consent==="on";
 if(propertyId&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(propertyId))return Response.json({error:"invalid_property_id"},{status:400});
 if(!name||!phone||!consent)return Response.json({error:"missing_required_fields"},{status:400});
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return Response.json({error:"invalid_email"},{status:400});
 try{
  const sql=neon(env.DATABASE_URL),ip=request.headers.get("CF-Connecting-IP")||"unknown";
  if(!await rateLimit(sql,"public-lead:"+ip,8,60))return Response.json({error:"rate_limited"},{status:429});
  if(propertyId){const exists=await sql`SELECT id FROM properties WHERE id=${propertyId} AND public_status='published' LIMIT 1`;if(!exists.length)return Response.json({error:"property_unavailable"},{status:404});}
  const rows=await sql`INSERT INTO leads(property_id,customer_name,customer_phone,customer_email,message,preferred_contact,source,consent_at,consent_version) VALUES(${propertyId},${name},${phone},${email||null},${message||null},'phone','website',now(),'2026-12-23-v1') RETURNING id,created_at`;
  await sql`INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
   SELECT id,'public_lead:'||${rows[0].id}::text,'activity','lead',${rows[0].id}::text,
    'استفسار عميل جديد','وصل استفسار جديد من الموقع ويحتاج إلى المتابعة.'
   FROM team_members WHERE role='owner_admin' AND is_active=true
   ON CONFLICT(member_id,event_key) DO NOTHING`;
  return Response.json({ok:true,lead:rows[0]},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){console.error("public_lead_create_failed",error?.message);return Response.json({error:"lead_submission_failed"},{status:500});}
}
