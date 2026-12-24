import { neon } from "@neondatabase/serverless";
import { rateLimit, sameOrigin } from "../_lib/admin-auth.js";

export async function onRequestPost({request,env}){
 if(!env.DATABASE_URL)return Response.json({error:"database_not_configured"},{status:503});
 if(!sameOrigin(request))return Response.json({error:"origin_not_allowed"},{status:403});
 const size=Number(request.headers.get("content-length")||0);if(size>8000)return Response.json({error:"request_too_large"},{status:413});
 let b;try{b=await request.json()}catch{return Response.json({error:"invalid_json"},{status:400})}
 const name=String(b.customer_name||"").trim().slice(0,100),phone=String(b.customer_phone||"").trim().slice(0,30);
 const email=String(b.customer_email||"").trim().slice(0,180),note=String(b.note||"").trim().slice(0,1200);
 const propertyId=String(b.property_id||"").trim(),dealType=String(b.deal_type||"").trim();
 const amount=Number(b.offer_amount),consent=b.consent===true||b.consent==="on";
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(propertyId))return Response.json({error:"invalid_property_id"},{status:400});
 if(!name||!phone||!consent||!Number.isFinite(amount)||amount<=0||amount>999999999999.99||!["sale","rent"].includes(dealType))return Response.json({error:"missing_required_fields"},{status:400});
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return Response.json({error:"invalid_email"},{status:400});
 try{
  const sql=neon(env.DATABASE_URL),ip=request.headers.get("CF-Connecting-IP")||"unknown";
  if(!await rateLimit(sql,"public-offer:"+ip,5,60))return Response.json({error:"rate_limited"},{status:429});
  const property=await sql`SELECT id,title,deal_type FROM properties WHERE id=${propertyId} AND public_status='published' LIMIT 1`;
  if(!property.length)return Response.json({error:"property_unavailable"},{status:404});
  if(property[0].deal_type!==dealType)return Response.json({error:"deal_type_mismatch"},{status:409});
  const rows=await sql`INSERT INTO property_offers(property_id,customer_name,customer_phone,customer_email,deal_type,offer_amount,note,consent_at,consent_version)
   VALUES(${propertyId},${name},${phone},${email||null},${dealType},${amount},${note||null},now(),'2026-12-25-v1')
   RETURNING id,created_at`;
  await sql`INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
   SELECT id,'property_offer:'||${rows[0].id}::text,'activity','property_offer',${rows[0].id}::text,
    'عرض سعر جديد','وصل عرض جديد على العقار: '||${property[0].title}
   FROM team_members WHERE role='owner_admin' AND is_active=true
   ON CONFLICT(member_id,event_key) DO NOTHING`;
  return Response.json({ok:true,offer:rows[0]},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){console.error("public_offer_create_failed",error?.message);return Response.json({error:"offer_submission_failed"},{status:500});}
}
