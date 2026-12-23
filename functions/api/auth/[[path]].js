import {db,json,fail,digest,randomHex,passwordHash,constantTimeEqual,cookie,secureCookie,clearCookie,sameOrigin,rateLimit} from "../../_lib/admin-auth.js";

const PASSWORD_ITERATIONS=310000;

export async function onRequest({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const url=new URL(request.url), action=url.pathname.split("/").filter(Boolean).at(-1);
 const sql=db(env);
 if(request.method==="GET"&&action==="status"){
  const count=await sql`SELECT count(*)::int AS n FROM team_members`;
  return json({setupRequired:Number(count[0].n)===0});
 }
 if(request.method==="GET"&&action==="me"){
  const token=cookie(request,"orvana_admin");if(!token)return fail("authentication_required",401);
  const rows=await sql`SELECT m.id,m.full_name,m.email,m.role FROM admin_sessions s JOIN team_members m ON m.id=s.member_id WHERE s.token_hash=${await digest(token)} AND s.expires_at>now() AND m.is_active=true LIMIT 1`;
  return rows[0]?json({user:rows[0]}):fail("session_expired",401);
 }
 if(request.method==="POST"&&!sameOrigin(request))return fail("origin_not_allowed",403);
 if(request.method==="POST"&&action==="setup"){
  if(!env.OWNER_SETUP_TOKEN)return fail("setup_not_configured",503);
  let b;try{b=await request.json()}catch{return fail("invalid_json")}
  if(!b.setupToken||b.setupToken!==env.OWNER_SETUP_TOKEN){
   const ip=request.headers.get("CF-Connecting-IP")||"unknown";
   if(!await rateLimit(sql,"setup:"+ip,5,60))return fail("rate_limited",429);
   return fail("invalid_setup_token",403);
  }
  const count=await sql`SELECT count(*)::int AS n FROM team_members`;
  if(Number(count[0].n)>0)return fail("setup_already_completed",409);
  const name=String(b.name||"").trim().slice(0,100),email=String(b.email||"").trim().toLowerCase(),password=String(b.password||"");
  if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12||password.length>128)return fail("invalid_account_details");
  const salt=randomHex(16),hash=await passwordHash(password,salt,PASSWORD_ITERATIONS);
  let member;
  try{
   member=await sql`WITH new_member AS (
    INSERT INTO team_members(auth_subject,full_name,email,role)
    VALUES(${"local:"+email},${name},${email},'owner_admin')
    RETURNING id,full_name,email,role
   ), new_credentials AS (
    INSERT INTO admin_credentials(member_id,password_hash,password_salt,password_iterations)
    SELECT id,${hash},${salt},${PASSWORD_ITERATIONS} FROM new_member
    RETURNING member_id
   )
   SELECT m.id,m.full_name,m.email,m.role
   FROM new_member m JOIN new_credentials c ON c.member_id=m.id`;
  }catch(error){
   if(error?.code==="23505")return fail("setup_already_completed",409);
   throw error;
  }
  if(!member.length)return fail("setup_already_completed",409);
  return json({ok:true,message:"owner_created"},201);
 }
 if(request.method==="POST"&&action==="login"){
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  if(!await rateLimit(sql,"login:"+ip,10,15))return fail("rate_limited",429);
  let b;try{b=await request.json()}catch{return fail("invalid_json")}
  const email=String(b.email||"").trim().toLowerCase(),password=String(b.password||"");
  if(!email||!password||password.length>128)return fail("invalid_credentials",401);
  const rows=await sql`SELECT m.id,m.is_active,c.password_hash,c.password_salt,c.password_iterations FROM team_members m JOIN admin_credentials c ON c.member_id=m.id WHERE m.email=${email} LIMIT 1`;
  const row=rows[0];if(!row||!row.is_active)return fail("invalid_credentials",401);
  const candidate=await passwordHash(password,row.password_salt,Number(row.password_iterations));
  if(!constantTimeEqual(candidate,row.password_hash))return fail("invalid_credentials",401);
  if(Number(row.password_iterations)<PASSWORD_ITERATIONS){
   const upgradedSalt=randomHex(16),upgradedHash=await passwordHash(password,upgradedSalt,PASSWORD_ITERATIONS);
   await sql`UPDATE admin_credentials SET password_hash=${upgradedHash},password_salt=${upgradedSalt},password_iterations=${PASSWORD_ITERATIONS},password_changed_at=now() WHERE member_id=${row.id}`;
  }
  const token=randomHex(32),tokenHash=await digest(token);
  await sql`INSERT INTO admin_sessions(member_id,token_hash,expires_at) VALUES(${row.id},${tokenHash},now()+interval '12 hours')`;
  return json({ok:true},200,{"Set-Cookie":secureCookie("orvana_admin",token,43200)});
 }
 if(request.method==="POST"&&action==="logout"){
  const token=cookie(request,"orvana_admin");
  if(token)await sql`DELETE FROM admin_sessions WHERE token_hash=${await digest(token)}`;
  return json({ok:true},200,{"Set-Cookie":clearCookie("orvana_admin")});
 }
 return fail("not_found",404);
}
