import {db,json,fail,requireUser,audit,sameOrigin,randomHex,passwordHash} from "../../_lib/admin-auth.js";
import {canRead,canWrite,canSetLeadStatus} from "../../_lib/access-control.js";
import {parseNumeric,MAX_MONEY,MAX_AREA_SQM,MAX_SMALLINT} from "../../_lib/validation.js";

const readRoles=["owner_admin","reviewer","sales_agent"];
const writeRoles=["owner_admin","reviewer"];
const asText=(v,max=500)=>String(v??"").trim().slice(0,max);
const isUuid=(v)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export async function onRequest({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const auth=await requireUser(request,env,readRoles);if(auth.error)return auth.error;
 const {sql,user}=auth,url=new URL(request.url),parts=url.pathname.split("/").filter(Boolean),resource=parts[2]||"dashboard",id=parts[3]||"";
 if(id&&!isUuid(id))return fail("invalid_resource_id",400);
 if(request.method==="GET"){
  if(!canRead(user.role,resource))return fail("permission_denied",403);
  if(resource==="dashboard"){
   if(user.role==="sales_agent"){
    const [p,l,v]=await Promise.all([
     sql`SELECT public_status,count(*)::int AS count FROM properties WHERE public_status='published' GROUP BY public_status`,
     sql`SELECT lead_status,count(*)::int AS count FROM leads WHERE assigned_to=${user.id} GROUP BY lead_status`,
     sql`SELECT status,count(*)::int AS count FROM viewings WHERE assigned_to=${user.id} AND scheduled_at>=now()-interval '30 days' GROUP BY status`
    ]);
    return json({submissions:[],properties:p,leads:l,viewings:v,user});
   }
   if(user.role==="reviewer"){
    const [s,p]=await Promise.all([
     sql`SELECT review_status,count(*)::int AS count FROM property_submissions GROUP BY review_status`,
     sql`SELECT public_status,count(*)::int AS count FROM properties GROUP BY public_status`
    ]);
    return json({submissions:s,properties:p,leads:[],viewings:[],user});
   }
   const [s,p,l,v]=await Promise.all([
    sql`SELECT review_status,count(*)::int AS count FROM property_submissions GROUP BY review_status`,
    sql`SELECT public_status,count(*)::int AS count FROM properties GROUP BY public_status`,
    sql`SELECT lead_status,count(*)::int AS count FROM leads GROUP BY lead_status`,
    sql`SELECT status,count(*)::int AS count FROM viewings WHERE scheduled_at>=now()-interval '30 days' GROUP BY status`
   ]);
   return json({submissions:s,properties:p,leads:l,viewings:v,user});
  }
  const queries={
   submissions:()=>sql`SELECT id,owner_name,owner_phone,owner_email,location_text,property_type,deal_type,asking_price,details,review_status,review_notes,submitted_at FROM property_submissions ORDER BY submitted_at DESC LIMIT 200`,
   properties:()=>user.role==="sales_agent" ? sql`SELECT p.*, (SELECT json_agg(json_build_object('id',pm.id,'storage_key',pm.storage_key,'media_type',pm.media_type,'is_cover',pm.is_cover) ORDER BY pm.sort_order) FROM property_media pm WHERE pm.property_id=p.id) AS media FROM properties p WHERE p.public_status='published' ORDER BY p.updated_at DESC LIMIT 200` : sql`SELECT p.*, (SELECT json_agg(json_build_object('id',pm.id,'storage_key',pm.storage_key,'media_type',pm.media_type,'is_cover',pm.is_cover) ORDER BY pm.sort_order) FROM property_media pm WHERE pm.property_id=p.id) AS media FROM properties p ORDER BY p.updated_at DESC LIMIT 200`,
   leads:()=>user.role==="sales_agent" ? sql`SELECT l.*,p.title AS property_title,m.full_name AS assigned_name FROM leads l LEFT JOIN properties p ON p.id=l.property_id LEFT JOIN team_members m ON m.id=l.assigned_to WHERE l.assigned_to=${user.id} ORDER BY l.created_at DESC LIMIT 300` : sql`SELECT l.*,p.title AS property_title,m.full_name AS assigned_name FROM leads l LEFT JOIN properties p ON p.id=l.property_id LEFT JOIN team_members m ON m.id=l.assigned_to ORDER BY l.created_at DESC LIMIT 300`,
   viewings:()=>user.role==="sales_agent" ? sql`SELECT v.*,l.customer_name,l.customer_phone,p.title AS property_title,m.full_name AS assigned_name FROM viewings v JOIN leads l ON l.id=v.lead_id JOIN properties p ON p.id=v.property_id LEFT JOIN team_members m ON m.id=v.assigned_to WHERE v.assigned_to=${user.id} ORDER BY v.scheduled_at DESC LIMIT 300` : sql`SELECT v.*,l.customer_name,l.customer_phone,p.title AS property_title,m.full_name AS assigned_name FROM viewings v JOIN leads l ON l.id=v.lead_id JOIN properties p ON p.id=v.property_id LEFT JOIN team_members m ON m.id=v.assigned_to ORDER BY v.scheduled_at DESC LIMIT 300`,
   team:()=>sql`SELECT id,full_name,email,role,is_active,created_at FROM team_members ORDER BY created_at`,
   followups:()=>user.role==="sales_agent" ? sql`SELECT f.*,l.customer_name,l.customer_phone,m.full_name AS assigned_name FROM follow_ups f JOIN leads l ON l.id=f.lead_id LEFT JOIN team_members m ON m.id=f.assigned_to WHERE f.assigned_to=${user.id} ORDER BY f.due_at LIMIT 300` : sql`SELECT f.*,l.customer_name,l.customer_phone,m.full_name AS assigned_name FROM follow_ups f JOIN leads l ON l.id=f.lead_id LEFT JOIN team_members m ON m.id=f.assigned_to ORDER BY f.due_at LIMIT 300`,
   deals:()=>user.role==="sales_agent" ? sql`SELECT d.*,p.title AS property_title,l.customer_name,l.customer_phone,m.full_name AS responsible_name FROM deals d JOIN properties p ON p.id=d.property_id JOIN leads l ON l.id=d.lead_id LEFT JOIN team_members m ON m.id=d.responsible_id WHERE d.responsible_id=${user.id} ORDER BY d.updated_at DESC LIMIT 300` : sql`SELECT d.*,p.title AS property_title,l.customer_name,l.customer_phone,m.full_name AS responsible_name FROM deals d JOIN properties p ON p.id=d.property_id JOIN leads l ON l.id=d.lead_id LEFT JOIN team_members m ON m.id=d.responsible_id ORDER BY d.updated_at DESC LIMIT 300`,
   offers:()=>sql`SELECT o.*,p.title AS property_title FROM property_offers o JOIN properties p ON p.id=o.property_id ORDER BY o.created_at DESC LIMIT 300`,
   audit:()=>sql`SELECT a.id,a.action,a.entity_type,a.entity_id,a.details,a.created_at,m.full_name AS actor_name FROM audit_logs a LEFT JOIN team_members m ON m.id=a.actor_id ORDER BY a.created_at DESC LIMIT 300`
  };
  if(resource==="reminders"){
   const [viewings,followups]=await Promise.all(user.role==="sales_agent"?[
    sql`SELECT v.id,v.scheduled_at AS due_at,l.customer_name,l.customer_phone,p.title AS property_title,m.full_name AS assigned_name FROM viewings v JOIN leads l ON l.id=v.lead_id JOIN properties p ON p.id=v.property_id LEFT JOIN team_members m ON m.id=v.assigned_to WHERE v.assigned_to=${user.id} AND v.status IN ('scheduled','confirmed') AND v.scheduled_at>=now() AND v.scheduled_at<=now()+interval '24 hours' ORDER BY v.scheduled_at LIMIT 100`,
    sql`SELECT f.id,f.due_at,l.customer_name,l.customer_phone,NULL::text AS property_title,m.full_name AS assigned_name FROM follow_ups f JOIN leads l ON l.id=f.lead_id LEFT JOIN team_members m ON m.id=f.assigned_to WHERE f.assigned_to=${user.id} AND f.status='open' AND f.due_at<=now()+interval '24 hours' ORDER BY f.due_at LIMIT 100`
   ]:[
    sql`SELECT v.id,v.scheduled_at AS due_at,l.customer_name,l.customer_phone,p.title AS property_title,m.full_name AS assigned_name FROM viewings v JOIN leads l ON l.id=v.lead_id JOIN properties p ON p.id=v.property_id LEFT JOIN team_members m ON m.id=v.assigned_to WHERE v.status IN ('scheduled','confirmed') AND v.scheduled_at>=now() AND v.scheduled_at<=now()+interval '24 hours' ORDER BY v.scheduled_at LIMIT 100`,
    sql`SELECT f.id,f.due_at,l.customer_name,l.customer_phone,NULL::text AS property_title,m.full_name AS assigned_name FROM follow_ups f JOIN leads l ON l.id=f.lead_id LEFT JOIN team_members m ON m.id=f.assigned_to WHERE f.status='open' AND f.due_at<=now()+interval '24 hours' ORDER BY f.due_at LIMIT 100`
   ]);
   return json({viewings,followups});
  }
  if(!queries[resource])return fail("unknown_resource",404);
  if(user.role==="sales_agent"&&["submissions","team","audit"].includes(resource))return fail("permission_denied",403);
  if(["team","audit"].includes(resource)&&user.role!=="owner_admin")return fail("permission_denied",403);
  return json({[resource]:await queries[resource]()});
 }
 if(request.method!=="POST"&&!["PATCH","DELETE"].includes(request.method))return fail("method_not_allowed",405);
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 if(!canWrite(user.role,resource))return fail("permission_denied",403);
 let b={};if(request.method!=="DELETE"){try{b=await request.json()}catch{return fail("invalid_json")}}
 if(resource==="submissions"&&request.method==="PATCH"&&id&&b.action==="convert"){
  const slug="orvana-"+crypto.randomUUID().slice(0,8);
  const created=await sql`WITH source AS (
    SELECT * FROM property_submissions
    WHERE id=${id} AND review_status='verified'
    FOR UPDATE
   ), inserted AS (
    INSERT INTO properties(submission_id,title,slug,description,location_text,property_type,deal_type,price,currency,public_status,created_by)
    SELECT s.id,${"عقار "}||s.location_text,${slug},s.details,s.location_text,s.property_type,s.deal_type,s.asking_price,'EGP','draft',${user.id}
    FROM source s
    RETURNING *
   ), marked AS (
    UPDATE property_submissions s
    SET review_status='converted',reviewed_at=now(),reviewer_id=${user.id}
    FROM inserted p
    WHERE s.id=p.submission_id
    RETURNING s.id
   )
   SELECT p.* FROM inserted p JOIN marked m ON m.id=p.submission_id`;
  if(!created.length)return fail("submission_must_be_verified",409);
  await audit(sql,user,"submission_converted","property",created[0].id,{submission_id:id});
  return json({property:created[0]},201);
 }
 if(resource==="submissions"&&request.method==="PATCH"&&id){
  const status=["pending","in_review","verified","rejected","converted"].includes(b.review_status)?b.review_status:null;
  if(!status)return fail("invalid_status");
  const rows=await sql`UPDATE property_submissions SET review_status=${status},reviewer_id=${user.id},review_notes=${asText(b.review_notes,1500)||null},reviewed_at=now() WHERE id=${id} RETURNING id,review_status`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"submission_reviewed","property_submission",id,{status});return json({submission:rows[0]});
 }
 if(resource==="properties"&&request.method==="POST"){
  const title=asText(b.title,160),location=asText(b.location_text,180),governorate=asText(b.governorate,20),city=asText(b.city,100),type=asText(b.property_type,30),deal=asText(b.deal_type,10),price=parseNumeric(b.price,MAX_MONEY),area=parseNumeric(b.area_sqm,MAX_AREA_SQM,{minExclusive:true}),bedrooms=parseNumeric(b.bedrooms,MAX_SMALLINT,{integer:true}),bathrooms=parseNumeric(b.bathrooms,MAX_SMALLINT,{integer:true});
  if(!title||!location||governorate&&!["Menoufia","Qalyubia"].includes(governorate)||city&& !governorate||!["apartment","villa","commercial","land","office","other"].includes(type)||!["sale","rent"].includes(deal)||[price,area,bedrooms,bathrooms].some(Number.isNaN))return fail("invalid_property");
  const floorPlanInput=b.floor_plan&&typeof b.floor_plan==="object"&&Array.isArray(b.floor_plan.rooms)?b.floor_plan:null;
  if(b.floor_plan&&(!floorPlanInput||floorPlanInput.rooms.length>20))return fail("invalid_floor_plan",400);
  const floorPlanRooms=(floorPlanInput?.rooms||[]).map(room=>({name:asText(room.name,80),area_sqm:parseNumeric(room.area_sqm,MAX_AREA_SQM,{minExclusive:true}),details:asText(room.details,500),image_url:asText(room.image_url,500),x:Number(room.x??0),y:Number(room.y??0),width:Number(room.width??48),height:Number(room.height??42)}));
  if(floorPlanRooms.some(room=>!room.name||Number.isNaN(room.area_sqm)||![room.x,room.y,room.width,room.height].every(Number.isFinite)||room.x<0||room.y<0||room.x>88||room.y>88||room.width<12||room.width>100||room.height<12||room.height>100))return fail("invalid_floor_plan_room",400);
  const floorPlanJson=floorPlanInput?JSON.stringify({rooms:floorPlanRooms}):null;
  const slug=asText(b.slug,180).toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"")||("property-"+crypto.randomUUID().slice(0,8));
  const rows=await sql`INSERT INTO properties(title,slug,description,location_text,governorate,city,property_type,deal_type,price,currency,area_sqm,bedrooms,bathrooms,floor_plan,public_status,is_featured,created_by,published_at) VALUES(${title},${slug},${asText(b.description,3000)||null},${location},${governorate||null},${city||null},${type},${deal},${price},'EGP',${area},${bedrooms},${bathrooms},${floorPlanJson}::jsonb,'draft',${b.is_featured===true},${user.id},null) RETURNING *`;
  await audit(sql,user,"property_created","property",rows[0].id);return json({property:rows[0]},201);
 }
 if(resource==="properties"&&request.method==="PATCH"&&id&&b.public_status){
  const allowed=["draft","published","reserved","under_negotiation","sold","rented","archived"];
  if(!allowed.includes(b.public_status))return fail("invalid_status");
  const rows=await sql`UPDATE properties SET public_status=${b.public_status},published_at=CASE WHEN ${b.public_status}='published' THEN COALESCE(published_at,now()) ELSE published_at END,updated_at=now() WHERE id=${id} RETURNING *`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"property_status_changed","property",id,{status:b.public_status});return json({property:rows[0]});
 }
 if(resource==="properties"&&request.method==="PATCH"&&id){
  const title=asText(b.title,160),location=asText(b.location_text,180),description=asText(b.description,3000),price=parseNumeric(b.price,MAX_MONEY),area=parseNumeric(b.area_sqm,MAX_AREA_SQM,{minExclusive:true}),bedrooms=parseNumeric(b.bedrooms,MAX_SMALLINT,{integer:true}),bathrooms=parseNumeric(b.bathrooms,MAX_SMALLINT,{integer:true});
  const regionProvided=Object.prototype.hasOwnProperty.call(b,"governorate")||Object.prototype.hasOwnProperty.call(b,"city");
  const governorate=Object.prototype.hasOwnProperty.call(b,"governorate")?asText(b.governorate,20):null;
  const city=Object.prototype.hasOwnProperty.call(b,"city")?asText(b.city,100):null;
  const type=b.property_type===undefined?null:(["apartment","villa","commercial","land","office","other"].includes(b.property_type)?b.property_type:null);
  const deal=b.deal_type===undefined?null:(["sale","rent"].includes(b.deal_type)?b.deal_type:null);
  if([price,area,bedrooms,bathrooms].some(Number.isNaN)||type===null&&b.property_type!==undefined||deal===null&&b.deal_type!==undefined||governorate!==null&&governorate!==""&&!["Menoufia","Qalyubia"].includes(governorate)||city!==null&&city.length>100||regionProvided&&!!city&&!governorate)return fail("invalid_property_update");
  const floorPlanProvided=Object.prototype.hasOwnProperty.call(b,"floor_plan");
  const patchFloorPlan=b.floor_plan&&typeof b.floor_plan==="object"&&Array.isArray(b.floor_plan.rooms)?b.floor_plan:null;
  if(floorPlanProvided&&b.floor_plan!==null&&(!patchFloorPlan||patchFloorPlan.rooms.length>20))return fail("invalid_floor_plan",400);
  const patchRooms=(patchFloorPlan?.rooms||[]).map(room=>({name:asText(room.name,80),area_sqm:parseNumeric(room.area_sqm,MAX_AREA_SQM,{minExclusive:true}),details:asText(room.details,500),image_url:asText(room.image_url,500),x:Number(room.x??0),y:Number(room.y??0),width:Number(room.width??48),height:Number(room.height??42)}));
  if(patchRooms.some(room=>!room.name||Number.isNaN(room.area_sqm)||![room.x,room.y,room.width,room.height].every(Number.isFinite)||room.x<0||room.y<0||room.x>88||room.y>88||room.width<12||room.width>100||room.height<12||room.height>100))return fail("invalid_floor_plan_room",400);
  const patchFloorPlanJson=patchFloorPlan?JSON.stringify({rooms:patchRooms}):null;
  const featured=typeof b.is_featured==="boolean"?b.is_featured:null;
  const rows=await sql`UPDATE properties SET title=COALESCE(${title||null},title),location_text=COALESCE(${location||null},location_text),governorate=CASE WHEN ${regionProvided} THEN NULLIF(${governorate||""},'') ELSE governorate END,city=CASE WHEN ${regionProvided} THEN NULLIF(${city||""},'') ELSE city END,description=COALESCE(${description||null},description),price=COALESCE(${price},price),area_sqm=COALESCE(${area},area_sqm),bedrooms=COALESCE(${bedrooms},bedrooms),bathrooms=COALESCE(${bathrooms},bathrooms),property_type=COALESCE(${type},property_type),deal_type=COALESCE(${deal},deal_type),is_featured=COALESCE(${featured},is_featured),floor_plan=CASE WHEN ${floorPlanProvided} THEN ${patchFloorPlanJson}::jsonb ELSE floor_plan END,updated_at=now() WHERE id=${id} RETURNING *`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"property_updated","property",id);return json({property:rows[0]});
 }
 if(resource==="team"&&request.method==="POST"){
  if(user.role!=="owner_admin")return fail("permission_denied",403);
  const name=asText(b.full_name,100),email=asText(b.email,180).toLowerCase(),password=String(b.password||""),role=["reviewer","sales_agent"].includes(b.role)?b.role:null;
  if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12||password.length>128||!role)return fail("invalid_team_member");
  const salt=randomHex(16),hash=await passwordHash(password,salt);
  const rows=await sql`WITH new_member AS (
   INSERT INTO team_members(auth_subject,full_name,email,role)
   VALUES(${"local:"+email},${name},${email},${role})
   RETURNING id,full_name,email,role,is_active
  ), new_credentials AS (
   INSERT INTO admin_credentials(member_id,password_hash,password_salt)
   SELECT id,${hash},${salt} FROM new_member
   RETURNING member_id
  )
  SELECT m.id,m.full_name,m.email,m.role,m.is_active
  FROM new_member m JOIN new_credentials c ON c.member_id=m.id`;
  if(!rows.length)return fail("team_member_create_failed",500);
  await audit(sql,user,"team_member_created","team_member",rows[0].id,{role});return json({member:rows[0]},201);
 }
 if(resource==="team"&&request.method==="PATCH"&&id){
  if(user.role!=="owner_admin")return fail("permission_denied",403);
  if(!["reviewer","sales_agent"].includes(b.role)||typeof b.is_active!=="boolean")return fail("invalid_team_update");
  const rows=await sql`UPDATE team_members SET role=${b.role},is_active=${b.is_active},updated_at=now() WHERE id=${id} AND role<>'owner_admin' RETURNING id,full_name,email,role,is_active`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"team_member_updated","team_member",id,{role:b.role,is_active:b.is_active});return json({member:rows[0]});
 }
 if(resource==="offers"&&request.method==="PATCH"&&id){
  if(user.role!=="owner_admin")return fail("permission_denied",403);
  const statuses=["pending","accepted","rejected","countered"];
  if(!statuses.includes(b.status))return fail("invalid_status",400);
  const counter=b.status==="countered"?Number(b.counter_amount):null;
  if(b.status==="countered"&&(!Number.isFinite(counter)||counter<=0||counter>999999999999.99))return fail("invalid_counter_amount",400);
  const adminNote=asText(b.admin_note,1000)||null;
  const rows=await sql`UPDATE property_offers SET status=${b.status},counter_amount=${counter},admin_note=${adminNote},reviewed_by=${user.id},reviewed_at=now(),updated_at=now() WHERE id=${id} RETURNING *`;
  if(!rows.length)return fail("not_found",404);
  await audit(sql,user,"offer_reviewed","property_offer",id,{status:b.status,counter_amount:counter});
  return json({offer:rows[0]});
 }
 if(resource==="leads"&&request.method==="POST"){
  const name=asText(b.customer_name,100),phone=asText(b.customer_phone,30),message=asText(b.message,1500),email=asText(b.customer_email,180);
  if(!name||!phone)return fail("invalid_lead");
  const propertyId=asText(b.property_id,80)||null;
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("invalid_email",400);
  if(propertyId&&!isUuid(propertyId))return fail("invalid_property_id",400);
  if(propertyId){
   const property=await sql`SELECT id,public_status FROM properties WHERE id=${propertyId} LIMIT 1`;
   if(!property.length)return fail("property_not_found",404);
   if(user.role==="sales_agent"&&property[0].public_status!=="published")return fail("property_not_available",409);
  }
  const rows=await sql`INSERT INTO leads(property_id,customer_name,customer_phone,customer_email,message,preferred_contact,assigned_to,source) VALUES(${propertyId},${name},${phone},${email||null},${message||null},'phone',${user.id},'admin') RETURNING *`;
  await audit(sql,user,"lead_created","lead",rows[0].id);return json({lead:rows[0]},201);
 }
 if(resource==="leads"&&request.method==="PATCH"&&id){
  const statuses=["new","contacted","qualified","viewing_scheduled","negotiation","won","lost","spam"];
  if(b.lead_status&&(!statuses.includes(b.lead_status)||!canSetLeadStatus(user.role,b.lead_status)))return fail("invalid_status");
  const assignmentProvided=Object.prototype.hasOwnProperty.call(b,"assigned_to"),assignedTo=asText(b.assigned_to,80)||null;
  if(assignmentProvided&&assignedTo&&!isUuid(assignedTo))return fail("invalid_assignee",400);
  if(user.role!=="sales_agent"&&assignmentProvided&&assignedTo){const member=await sql`SELECT id FROM team_members WHERE id=${assignedTo} AND role='sales_agent' AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee",400);}
  const rows=user.role==="sales_agent" ? await sql`UPDATE leads SET lead_status=COALESCE(${b.lead_status||null},lead_status),updated_at=now() WHERE id=${id} AND assigned_to=${user.id} RETURNING *` : await sql`UPDATE leads SET lead_status=COALESCE(${b.lead_status||null},lead_status),assigned_to=CASE WHEN ${assignmentProvided} THEN ${assignedTo} ELSE assigned_to END,updated_at=now() WHERE id=${id} RETURNING *`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"lead_updated","lead",id);return json({lead:rows[0]});
 }
 if(resource==="viewings"&&request.method==="POST"){
  const scheduledAt=new Date(b.scheduled_at);
  if(!b.lead_id||!b.property_id||!b.scheduled_at||Number.isNaN(scheduledAt.getTime()))return fail("invalid_viewing");
  if(!isUuid(String(b.lead_id))||!isUuid(String(b.property_id)))return fail("invalid_viewing_reference",400);
  if(scheduledAt.getTime()<=Date.now())return fail("viewing_must_be_future",400);
  const lead=await sql`SELECT id,property_id,assigned_to FROM leads WHERE id=${b.lead_id} LIMIT 1`;
  if(!lead.length)return fail("lead_not_found",404);
  if(user.role==="sales_agent"&&lead[0].assigned_to!==user.id)return fail("permission_denied",403);
  if(lead[0].property_id&&lead[0].property_id!==b.property_id)return fail("lead_property_mismatch",409);
  const property=await sql`SELECT id,public_status FROM properties WHERE id=${b.property_id} LIMIT 1`;
  if(!property.length)return fail("property_not_found",404);
  if(property[0].public_status!=="published")return fail("property_not_available",409);
  const requestedAssignee=asText(b.assigned_to,80);let assignedTo=user.id;
  if(requestedAssignee&&!isUuid(requestedAssignee))return fail("invalid_assignee",400);
  if(user.role!=="sales_agent"&&requestedAssignee){const member=await sql`SELECT id FROM team_members WHERE id=${requestedAssignee} AND role='sales_agent' AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee",400);assignedTo=requestedAssignee;}
  const conflict=await sql`SELECT id FROM viewings WHERE status IN ('scheduled','confirmed') AND scheduled_at=${scheduledAt} AND (property_id=${b.property_id} OR assigned_to=${assignedTo}) LIMIT 1`;
  if(conflict.length)return fail("viewing_slot_conflict",409);
  let rows;
  try{
   rows=await sql`INSERT INTO viewings(lead_id,property_id,assigned_to,scheduled_at,internal_notes) VALUES(${b.lead_id},${b.property_id},${assignedTo},${scheduledAt},${asText(b.internal_notes,1000)||null}) RETURNING *`;
  }catch(error){if(error?.code==="23505")return fail("viewing_slot_conflict",409);throw error;}
  await audit(sql,user,"viewing_created","viewing",rows[0].id);return json({viewing:rows[0]},201);
 }
 if(resource==="viewings"&&request.method==="PATCH"&&id){
  const statuses=["scheduled","confirmed","completed","cancelled","no_show"];
  if(!statuses.includes(b.status))return fail("invalid_status");
  const current=user.role==="sales_agent"?await sql`SELECT id,scheduled_at FROM viewings WHERE id=${id} AND assigned_to=${user.id} LIMIT 1`:await sql`SELECT id,scheduled_at FROM viewings WHERE id=${id} LIMIT 1`;
  if(!current.length)return fail("not_found",404);
  if(["scheduled","confirmed"].includes(b.status)&&new Date(current[0].scheduled_at).getTime()<=Date.now())return fail("viewing_must_be_future",400);
  let rows;
  try{rows= user.role==="sales_agent" ? await sql`UPDATE viewings SET status=${b.status} WHERE id=${id} AND assigned_to=${user.id} RETURNING *` : await sql`UPDATE viewings SET status=${b.status} WHERE id=${id} RETURNING *`;}
  catch(error){if(error?.code==="23505")return fail("viewing_slot_conflict",409);throw error;}
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"viewing_updated","viewing",id,{status:b.status});return json({viewing:rows[0]});
 }
 if(resource==="followups"&&request.method==="POST"){
  if(!b.lead_id||!b.due_at||!asText(b.note,1000)||Number.isNaN(Date.parse(b.due_at)))return fail("invalid_followup");
  if(!isUuid(String(b.lead_id)))return fail("invalid_followup_lead",400);
  if(user.role==="sales_agent"){const owned=await sql`SELECT id FROM leads WHERE id=${b.lead_id} AND assigned_to=${user.id} LIMIT 1`;if(!owned.length)return fail("permission_denied",403);}
  const requestedAssignee=asText(b.assigned_to,80);let assignedTo=user.id;
  if(user.role!=="sales_agent"&&requestedAssignee){const member=await sql`SELECT id FROM team_members WHERE id=${requestedAssignee} AND role='sales_agent' AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee",400);assignedTo=requestedAssignee;}
  const rows=await sql`INSERT INTO follow_ups(lead_id,assigned_to,due_at,note) VALUES(${b.lead_id},${assignedTo},${new Date(b.due_at)},${asText(b.note,1000)}) RETURNING *`;
  await audit(sql,user,"followup_created","follow_up",rows[0].id);return json({followup:rows[0]},201);
 }
 if(resource==="followups"&&request.method==="PATCH"&&id){
  const status=b.status===undefined?null:(["done","cancelled","open"].includes(b.status)?b.status:null);
  if(b.status!==undefined&&!status)return fail("invalid_status");
  const dueAt=b.due_at===undefined?null:new Date(b.due_at);
  if(b.due_at!==undefined&&Number.isNaN(dueAt.getTime()))return fail("invalid_followup_date");
  const note=b.note===undefined?null:asText(b.note,1000);
  if(b.note!==undefined&&!note)return fail("invalid_followup_note");
  const leadId=b.lead_id===undefined?null:asText(b.lead_id,80);
  if(b.lead_id!==undefined&&(!leadId||!isUuid(leadId)))return fail("invalid_followup_lead",400);
  if(user.role==="sales_agent"&&leadId){const owned=await sql`SELECT id FROM leads WHERE id=${leadId} AND assigned_to=${user.id} LIMIT 1`;if(!owned.length)return fail("permission_denied",403);}
  let assignedTo=null;
  if(user.role!=="sales_agent"&&b.assigned_to!==undefined){const requested=asText(b.assigned_to,80)||user.id;if(!isUuid(requested))return fail("invalid_assignee",400);const member=await sql`SELECT id FROM team_members WHERE id=${requested} AND role='sales_agent' AND is_active=true LIMIT 1`;if(requested!==user.id&&!member.length)return fail("invalid_assignee",400);assignedTo=requested;}
  const rows=user.role==="sales_agent"
   ? await sql`UPDATE follow_ups SET due_at=COALESCE(${dueAt},due_at),note=COALESCE(${note},note),lead_id=COALESCE(${leadId},lead_id),status=COALESCE(${status},status),completed_at=CASE WHEN ${status}='done' THEN now() WHEN ${status} IN ('open','cancelled') THEN null ELSE completed_at END WHERE id=${id} AND assigned_to=${user.id} RETURNING *`
   : await sql`UPDATE follow_ups SET due_at=COALESCE(${dueAt},due_at),note=COALESCE(${note},note),lead_id=COALESCE(${leadId},lead_id),assigned_to=COALESCE(${assignedTo},assigned_to),status=COALESCE(${status},status),completed_at=CASE WHEN ${status}='done' THEN now() WHEN ${status} IN ('open','cancelled') THEN null ELSE completed_at END WHERE id=${id} RETURNING *`;
  if(!rows.length)return fail("not_found",404);await audit(sql,user,"followup_updated","follow_up",id,{status:status||"details_updated"});return json({followup:rows[0]});
 }
 if(resource==="deals"&&request.method==="POST"){
  const propertyId=asText(b.property_id,80),leadId=asText(b.lead_id,80),dealType=asText(b.deal_type,10);
  const stages=["negotiation","offer_made","agreement_pending"];
  const stage=b.stage===undefined?"negotiation":b.stage,price=parseNumeric(b.agreed_price,MAX_MONEY);
  if(!propertyId||!leadId||!["sale","rent"].includes(dealType)||!stages.includes(stage)||Number.isNaN(price))return fail("invalid_deal");
  if(!isUuid(propertyId)||!isUuid(leadId))return fail("invalid_deal_reference",400);
  const lead=await sql`SELECT id,property_id,assigned_to,lead_status FROM leads WHERE id=${leadId} LIMIT 1`;
  if(!lead.length)return fail("lead_not_found",404);
  if(user.role==="sales_agent"&&lead[0].assigned_to!==user.id)return fail("permission_denied",403);
  if(lead[0].property_id&&lead[0].property_id!==propertyId)return fail("lead_property_mismatch",409);
  if(["won","lost","spam"].includes(lead[0].lead_status))return fail("lead_not_open",409);
  const property=await sql`SELECT id,deal_type,public_status FROM properties WHERE id=${propertyId} LIMIT 1`;
  if(!property.length)return fail("property_not_found",404);
  if(property[0].deal_type!==dealType)return fail("deal_type_mismatch",409);
  if(property[0].public_status!=="published")return fail("property_not_available",409);
  const requestedResponsible=asText(b.responsible_id,80);let responsibleId=user.id;
  if(requestedResponsible&&!isUuid(requestedResponsible))return fail("invalid_assignee",400);
  if(user.role!=="sales_agent"&&requestedResponsible){const member=await sql`SELECT id FROM team_members WHERE id=${requestedResponsible} AND role='sales_agent' AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee",400);responsibleId=requestedResponsible;}
  const rows=await sql`INSERT INTO deals(property_id,lead_id,deal_type,stage,agreed_price,currency,responsible_id) VALUES(${propertyId},${leadId},${dealType},${stage},${price},'EGP',${responsibleId}) RETURNING *`;
  await audit(sql,user,"deal_created","deal",rows[0].id,{stage,deal_type:dealType});
  return json({deal:rows[0]},201);
 }
 if(resource==="deals"&&request.method==="PATCH"&&id){
  const stages=["negotiation","offer_made","agreement_pending","closed_won","closed_lost"];
  if(b.stage!==undefined&&!stages.includes(b.stage))return fail("invalid_stage");
  const price=b.agreed_price===undefined?undefined:parseNumeric(b.agreed_price,MAX_MONEY);
  if(Number.isNaN(price))return fail("invalid_price");
  const current=user.role==="sales_agent"
   ? await sql`SELECT id,stage,property_id,lead_id,deal_type FROM deals WHERE id=${id} AND responsible_id=${user.id} LIMIT 1`
   : await sql`SELECT id,stage,property_id,lead_id,deal_type FROM deals WHERE id=${id} LIMIT 1`;
  if(!current.length)return fail("not_found",404);
  const previous=current[0].stage,nextStage=b.stage||previous;
  if(["closed_won","closed_lost"].includes(previous)&&nextStage!==previous)return fail("deal_already_closed",409);
  const closed= ["closed_won","closed_lost"].includes(nextStage);
  const rows=await sql`WITH locked_deal AS (
    SELECT id,property_id,lead_id,deal_type,stage FROM deals
    WHERE id=${id} AND stage=${previous}
    AND (${user.role!=="sales_agent"} OR responsible_id=${user.id})
    FOR UPDATE
   ),
   updated_property AS (
    UPDATE properties p SET public_status=CASE WHEN d.deal_type='sale' THEN 'sold' ELSE 'rented' END,updated_at=now()
    FROM locked_deal d WHERE ${nextStage==="closed_won"&&previous!=="closed_won"} AND p.id=d.property_id AND p.public_status='published'
    RETURNING p.id
   ),
   updated_deal AS (
    UPDATE deals SET stage=${nextStage},agreed_price=COALESCE(${price},agreed_price),
      closed_at=CASE WHEN ${closed} THEN COALESCE(closed_at,now()) ELSE null END,
      updated_at=now()
    WHERE id IN (SELECT id FROM locked_deal)
      AND (${nextStage!=="closed_won"||previous==="closed_won"} OR EXISTS(SELECT 1 FROM updated_property))
    RETURNING *
   ),
   updated_lead AS (
    UPDATE leads l SET lead_status=CASE WHEN d.stage='closed_won' THEN 'won' ELSE 'lost' END,updated_at=now()
    FROM updated_deal d WHERE d.stage IN ('closed_won','closed_lost') AND l.id=d.lead_id RETURNING l.id
   )
   SELECT * FROM updated_deal`;
  if(!rows.length)return fail(nextStage==="closed_won"?"deal_update_conflict":"not_found",nextStage==="closed_won"?409:404);
  await audit(sql,user,"deal_updated","deal",id,{previous_stage:previous,stage:nextStage});
  if(nextStage==="closed_won")await audit(sql,user,"property_closed","property",current[0].property_id,{deal_id:id,deal_type:current[0].deal_type});
  return json({deal:rows[0]});
 }
 return fail("not_found",404);
}
