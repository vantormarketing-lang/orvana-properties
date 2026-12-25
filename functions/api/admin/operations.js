import {db,json,fail,requireUser,audit,sameOrigin} from "../../_lib/admin-auth.js";
const textValue=(v,max=500)=>String(v??"").trim().slice(0,max);
const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const resources=["partners","tasks","reports","content"];
export async function onRequest({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const auth=await requireUser(request,env,["owner_admin"]);if(auth.error)return auth.error;
 const {sql,user}=auth,url=new URL(request.url),resource=url.searchParams.get("resource")||"";
 if(!resources.includes(resource))return fail("unknown_resource",404);
 if(request.method==="GET"){
  if(resource==="partners")return json({partners:await sql`SELECT * FROM partners ORDER BY updated_at DESC LIMIT 500`});
  if(resource==="tasks")return json({tasks:await sql`SELECT t.*,m.full_name AS assigned_name FROM team_tasks t LEFT JOIN team_members m ON m.id=t.assigned_to ORDER BY CASE WHEN t.status='done' THEN 1 ELSE 0 END,t.due_at NULLS LAST,t.created_at DESC LIMIT 500`,team:await sql`SELECT id,full_name FROM team_members WHERE is_active=true ORDER BY full_name`});
  if(resource==="reports")return json({reports:await sql`SELECT r.*,m.full_name AS member_name FROM daily_reports r JOIN team_members m ON m.id=r.member_id ORDER BY report_date DESC,created_at DESC LIMIT 500`,team:await sql`SELECT id,full_name FROM team_members WHERE is_active=true ORDER BY full_name`});
  return json({content:await sql`SELECT c.*,m.full_name AS assigned_name FROM content_calendar c LEFT JOIN team_members m ON m.id=c.assigned_to ORDER BY publish_at ASC LIMIT 500`,team:await sql`SELECT id,full_name FROM team_members WHERE is_active=true ORDER BY full_name`});
 }
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 if(request.method!=="POST"&&request.method!=="PATCH")return fail("method_not_allowed",405);
 let b;try{b=await request.json()}catch{return fail("invalid_json")}
 const id=url.searchParams.get("id");
 if(request.method==="PATCH"&&(!id||!uuid(id)))return fail("invalid_resource_id",400);
 if(resource==="partners"){
  if(request.method==="POST"){
   const name=textValue(b.name,140),type=textValue(b.partner_type,20),region=textValue(b.governorate,20),city=textValue(b.city,100),email=textValue(b.email,180);
   if(!name||!["office","owner","marketer"].includes(type)||!["Menoufia","Qalyubia"].includes(region)||!city||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("invalid_partner");
   const rows=await sql`INSERT INTO partners(name,partner_type,governorate,city,contact_name,phone,email,notes,created_by) VALUES(${name},${type},${region},${city},${textValue(b.contact_name,100)||null},${textValue(b.phone,30)||null},${email||null},${textValue(b.notes,1200)||null},${user.id}) RETURNING *`;
   await audit(sql,user,"partner_created","partner",rows[0].id,{governorate:region,city});return json({partner:rows[0]},201);
  }
  const status=["active","paused","archived"].includes(b.status)?b.status:null;if(!status)return fail("invalid_status");
  const rows=await sql`UPDATE partners SET status=${status},updated_at=now() WHERE id=${id} RETURNING *`;if(!rows.length)return fail("not_found",404);
  await audit(sql,user,"partner_status_changed","partner",id,{status});return json({partner:rows[0]});
 }
 if(resource==="tasks"){
  if(request.method==="POST"){
   const title=textValue(b.title,180),details=textValue(b.details,1800),assignee=textValue(b.assigned_to,80)||null,due=b.due_at?new Date(b.due_at):null;
   if(!title||assignee&&!uuid(assignee)||due&&Number.isNaN(due.getTime()))return fail("invalid_task");
   if(assignee){const member=await sql`SELECT id FROM team_members WHERE id=${assignee} AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee");}
   const rows=await sql`INSERT INTO team_tasks(title,details,assigned_to,created_by,due_at) VALUES(${title},${details||null},${assignee},${user.id},${due}) RETURNING *`;
   await audit(sql,user,"team_task_created","team_task",rows[0].id);return json({task:rows[0]},201);
  }
  const status=["open","in_progress","done","cancelled"].includes(b.status)?b.status:null;if(!status)return fail("invalid_status");
  const rows=await sql`UPDATE team_tasks SET status=${status},updated_at=now() WHERE id=${id} RETURNING *`;if(!rows.length)return fail("not_found",404);
  await audit(sql,user,"team_task_updated","team_task",id,{status});return json({task:rows[0]});
 }
 if(resource==="reports"){
  if(request.method!=="POST")return fail("method_not_allowed",405);
  const member=textValue(b.member_id,80),date=textValue(b.report_date,10),achievements=textValue(b.achievements,2000);
  if(!uuid(member)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!achievements)return fail("invalid_report");
  const exists=await sql`SELECT id FROM team_members WHERE id=${member} AND is_active=true LIMIT 1`;if(!exists.length)return fail("invalid_member");
  const rows=await sql`INSERT INTO daily_reports(member_id,report_date,achievements,blockers,next_steps,created_by) VALUES(${member},${date},${achievements},${textValue(b.blockers,1200)||null},${textValue(b.next_steps,1200)||null},${user.id}) ON CONFLICT(member_id,report_date) DO UPDATE SET achievements=EXCLUDED.achievements,blockers=EXCLUDED.blockers,next_steps=EXCLUDED.next_steps,created_by=EXCLUDED.created_by,updated_at=now() RETURNING *`;
  await audit(sql,user,"daily_report_saved","daily_report",rows[0].id,{member_id:member,report_date:date});return json({report:rows[0]},201);
 }
 if(resource==="content"){
  if(request.method==="POST"){
   const title=textValue(b.title,180),type=textValue(b.content_type,20),date=new Date(b.publish_at),assignee=textValue(b.assigned_to,80)||null;
   if(!title||!["post","reel","story","listing"].includes(type)||!b.publish_at||Number.isNaN(date.getTime())||assignee&&!uuid(assignee))return fail("invalid_content");
   if(assignee){const member=await sql`SELECT id FROM team_members WHERE id=${assignee} AND is_active=true LIMIT 1`;if(!member.length)return fail("invalid_assignee");}
   const rows=await sql`INSERT INTO content_calendar(title,content_type,publish_at,assigned_to,notes,created_by) VALUES(${title},${type},${date},${assignee},${textValue(b.notes,1500)||null},${user.id}) RETURNING *`;
   await audit(sql,user,"content_scheduled","content_calendar",rows[0].id,{content_type:type});return json({item:rows[0]},201);
  }
  const status=["planned","in_progress","ready","published","cancelled"].includes(b.status)?b.status:null;if(!status)return fail("invalid_status");
  const rows=await sql`UPDATE content_calendar SET status=${status},updated_at=now() WHERE id=${id} RETURNING *`;if(!rows.length)return fail("not_found",404);
  await audit(sql,user,"content_status_changed","content_calendar",id,{status});return json({item:rows[0]});
 }
 return fail("not_found",404);
}