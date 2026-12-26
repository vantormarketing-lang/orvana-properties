import { neon } from "@neondatabase/serverless";
import { storageClient } from "../../_lib/storage.js";

export async function onRequestGet({request,env}){
 if(!env.DATABASE_URL)return new Response("Not configured",{status:503});
 let storage;try{storage=storageClient(env)}catch{return new Response("Not configured",{status:503})}
 const prefix="/api/media/",raw=new URL(request.url).pathname.slice(prefix.length);let key;
 try{key=decodeURIComponent(raw)}catch{return new Response("Not found",{status:404})}
 if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|mp4|webm)$/i.test(key))return new Response("Not found",{status:404});
 try{
  const sql=neon(env.DATABASE_URL);
  const rows=await sql`SELECT pm.media_type FROM property_media pm JOIN properties p ON p.id=pm.property_id WHERE pm.storage_key=${key} AND p.public_status='published' LIMIT 1`;
  if(!rows.length)return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store"}});
  const object=await storage.getObject(key);
  const extension=key.split(".").pop().toLowerCase();
  const fallbackType={jpg:"image/jpeg",png:"image/png",webp:"image/webp",mp4:"video/mp4",webm:"video/webm"}[extension];
  const headers=new Headers();
  headers.set("Content-Type",object.headers.get("Content-Type")||fallbackType);
  const length=object.headers.get("Content-Length");if(length)headers.set("Content-Length",length);
  const etag=object.headers.get("ETag");if(etag)headers.set("ETag",etag);
  headers.set("Cache-Control","public, max-age=3600");
  headers.set("X-Content-Type-Options","nosniff");
  return new Response(object.body,{headers});
 }catch(error){console.error("property_media_read_failed",error?.message);return new Response("Unavailable",{status:503});}
}
