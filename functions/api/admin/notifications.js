import {db,json,fail,requireUser,sameOrigin} from "../../_lib/admin-auth.js";

const roles=["owner_admin","reviewer","sales_agent"];
const isUuid=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export async function onRequest({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const auth=await requireUser(request,env,roles);if(auth.error)return auth.error;
 const {sql,user}=auth;
 if(request.method==="GET"){
  // Materialize upcoming reminders idempotently. This also works when a user
  // returns to the workspace after being offline; no duplicate rows are created.
  await sql`WITH candidates AS (
   SELECT recipients.member_id,'viewing_reminder:'||v.id::text AS event_key,
    'viewing'::text AS entity_type,v.id::text AS entity_id,
    'موعد معاينة قريب'::text AS title,
    'لديك معاينة مجدولة خلال الـ24 ساعة القادمة للعقار: '||p.title AS body
   FROM viewings v
   JOIN leads l ON l.id=v.lead_id
   JOIN properties p ON p.id=v.property_id
   CROSS JOIN LATERAL (
    SELECT v.assigned_to AS member_id WHERE v.assigned_to IS NOT NULL
    UNION
    SELECT id FROM team_members WHERE role='owner_admin' AND is_active=true
   ) recipients
   WHERE v.status IN ('scheduled','confirmed')
    AND v.scheduled_at>=now() AND v.scheduled_at<=now()+interval '24 hours'
    AND (user.role<>'sales_agent' OR recipients.member_id=user.id)
   UNION ALL
   SELECT recipients.member_id,'followup_reminder:'||f.id::text,
    'follow_up',f.id::text,'متابعة مستحقة',
    'لديك متابعة مستحقة للعميل: '||l.customer_name
   FROM follow_ups f
   JOIN leads l ON l.id=f.lead_id
   CROSS JOIN LATERAL (
    SELECT f.assigned_to AS member_id WHERE f.assigned_to IS NOT NULL
    UNION
    SELECT id FROM team_members WHERE role='owner_admin' AND is_active=true
   ) recipients
   WHERE f.status='open'
    AND f.due_at>=now()-interval '24 hours' AND f.due_at<=now()+interval '24 hours'
    AND (user.role<>'sales_agent' OR recipients.member_id=user.id)
  )
  INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
  SELECT member_id,event_key,'reminder',entity_type,entity_id,title,body FROM candidates
  ON CONFLICT(member_id,event_key) DO NOTHING`;
  const [notifications,counts]=await Promise.all([
   sql`SELECT id,event_key,category,entity_type,entity_id,title,body,created_at,read_at
    FROM notifications WHERE member_id=${user.id}
    ORDER BY created_at DESC LIMIT 100`,
   sql`SELECT count(*)::int AS unread_count FROM notifications WHERE member_id=${user.id} AND read_at IS NULL`
  ]);
  return json({notifications,unread_count:counts[0]?.unread_count||0});
 }
 if(request.method==="PATCH"){
  if(!sameOrigin(request))return fail("origin_not_allowed",403);
  let body;try{body=await request.json()}catch{return fail("invalid_json")};
  if(body.all===true){
   await sql`UPDATE notifications SET read_at=now() WHERE member_id=${user.id} AND read_at IS NULL`;
   return json({ok:true});
  }
  if(!isUuid(body.id))return fail("invalid_notification_id",400);
  const rows=await sql`UPDATE notifications SET read_at=COALESCE(read_at,now())
   WHERE id=${body.id} AND member_id=${user.id} RETURNING id`;
  if(!rows.length)return fail("not_found",404);
  return json({ok:true});
 }
 return fail("method_not_allowed",405);
}
