import { neon } from "@neondatabase/serverless";

export const db = (env) => neon(env.DATABASE_URL);
export const json = (data, status=200, headers={}) => Response.json(data,{status,headers:{"Cache-Control":"no-store",...headers}});
export const fail = (code,status=400) => json({error:code},status);
export const bytesToHex = (bytes) => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
export const randomHex = (n=32) => { const b=new Uint8Array(n); crypto.getRandomValues(b); return bytesToHex(b); };
export async function digest(value){return bytesToHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));}
export async function passwordHash(password,salt,iterations=310000){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations,hash:"SHA-256"},key,256);
 return bytesToHex(bits);
}
export function constantTimeEqual(left,right){
 const a=new TextEncoder().encode(String(left??"")),b=new TextEncoder().encode(String(right??""));
 if(a.length!==b.length)return false;
 let difference=0;for(let i=0;i<a.length;i++)difference|=a[i]^b[i];
 return difference===0;
}
export function cookie(request,name){
 const raw=request.headers.get("Cookie")||"";
 for(const part of raw.split(";")){const [k,...v]=part.trim().split("=");if(k===name)return v.join("=");}
 return "";
}
export function secureCookie(name,value,maxAge){
 return name+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge;
}
export function clearCookie(name){return name+"=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";}
export function sameOrigin(request){
 const origin=request.headers.get("Origin");
 if(!origin)return false;
 try{return new URL(origin).host===new URL(request.url).host && new URL(origin).protocol==="https:";}catch{return false;}
}
export async function rateLimit(sql,key,max=12,minutes=15){
 const now=new Date();
 await sql`DELETE FROM api_rate_limits WHERE window_started_at < ${new Date(now.getTime()-48*60*60*1000)}`;
 const rows=await sql`INSERT INTO api_rate_limits(bucket_key,window_started_at,request_count)
 VALUES(${key},${now},1)
 ON CONFLICT(bucket_key) DO UPDATE SET
 request_count=CASE WHEN api_rate_limits.window_started_at < ${new Date(now.getTime()-minutes*60000)} THEN 1 ELSE api_rate_limits.request_count+1 END,
 window_started_at=CASE WHEN api_rate_limits.window_started_at < ${new Date(now.getTime()-minutes*60000)} THEN ${now} ELSE api_rate_limits.window_started_at END
 RETURNING request_count`;
 return Number(rows[0]?.request_count||0)<=max;
}
export async function requireUser(request,env,roles=[]){
 const token=cookie(request,"orvana_admin");
 if(!token)return {error:fail("authentication_required",401)};
 const sql=db(env), tokenHash=await digest(token);
 const rows=await sql`SELECT m.id,m.full_name,m.email,m.role,m.is_active
 FROM admin_sessions s JOIN team_members m ON m.id=s.member_id
 WHERE s.token_hash=${tokenHash} AND s.expires_at>now() AND m.is_active=true LIMIT 1`;
 const user=rows[0];
 if(!user)return {error:fail("session_expired",401)};
 if(roles.length&&!roles.includes(user.role))return {error:fail("permission_denied",403)};
 await sql`UPDATE admin_sessions SET last_seen_at=now() WHERE token_hash=${tokenHash}`;
 return {sql,user};
}
export async function audit(sql,user,action,type,id,details={}){
 await sql`INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,details) VALUES(${user.id},${action},${type},${String(id)},${JSON.stringify(details)}::jsonb)`;
 const events={
  viewing_created:["تمت جدولة معاينة جديدة","تمت إضافة موعد معاينة جديد إلى جدول ORVANA."],
  lead_created:["استفسار عميل جديد","تم تسجيل استفسار عميل جديد داخل الإدارة."],
  followup_created:["تمت إضافة متابعة جديدة","تم تسجيل متابعة جديدة لأحد العملاء."],
  deal_created:["تم إنشاء صفقة جديدة","تمت إضافة صفقة جديدة إلى مسار التفاوض."],
  deal_updated:["تم تحديث صفقة","تم تحديث مرحلة إحدى الصفقات."],
  property_status_changed:["تم تحديث حالة عقار","تم تغيير حالة أحد العقارات."],
  submission_reviewed:["تمت مراجعة طلب مالك","تم تحديث حالة طلب عقار من أحد الملاك."]
 };
 const event=events[action];
 if(event){
  const eventKey=action+":"+type+":"+String(id)+":"+JSON.stringify(details);
  await sql`INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
   SELECT m.id,${eventKey},'activity',${type},${String(id)},${event[0]},${event[1]}
   FROM team_members m WHERE m.is_active=true AND m.id<>${user.id}
   ON CONFLICT(member_id,event_key) DO NOTHING`;
 }
}
