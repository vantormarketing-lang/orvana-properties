import { neon } from "@neondatabase/serverless";

export async function onRequestGet({request,env}){
 if(!env.DATABASE_URL||!env.PROPERTY_MEDIA)return new Response("Not configured",{status:503});
 const prefix="/api/media/",key=decodeURIComponent(new URL(request.url).pathname.slice(prefix.length));
 if(!key||key.includes("..")||key.startsWith("/"))return new Response("Not found",{status:404});
 try{
  const sql=neon(env.DATABASE_URL);
  const rows=await sql`SELECT pm.media_type FROM property_media pm JOIN properties p ON p.id=pm.property_id WHERE pm.storage_key=${key} AND p.public_status='published' LIMIT 1`;
  if(!rows.length)return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store"}});
  const object=await env.PROPERTY_MEDIA.get(key);if(!object)return new Response("Not found",{status:404});
  const headers=new Headers();object.writeHttpMetadata(headers);headers.set("etag",object.httpEtag);headers.set("Cache-Control","public, max-age=3600");
  headers.set("X-Content-Type-Options","nosniff");
  return new Response(object.body,{headers});
 }catch(error){console.error("property_media_read_failed",error?.message);return new Response("Unavailable",{status:503});}
}
