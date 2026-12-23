import { neon } from "@neondatabase/serverless";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { storageClient } from "../../_lib/storage.js";

export async function onRequestGet({request,env}){
 if(!env.DATABASE_URL)return new Response("Not configured",{status:503});
 let storage;try{storage=storageClient(env)}catch{return new Response("Not configured",{status:503})}
 const prefix="/api/media/",raw=new URL(request.url).pathname.slice(prefix.length);let key;
 try{key=decodeURIComponent(raw)}catch{return new Response("Not found",{status:404})}
 if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|mp4)$/i.test(key))return new Response("Not found",{status:404});
 try{
  const sql=neon(env.DATABASE_URL);
  const rows=await sql`SELECT pm.media_type FROM property_media pm JOIN properties p ON p.id=pm.property_id WHERE pm.storage_key=${key} AND p.public_status='published' LIMIT 1`;
  if(!rows.length)return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store"}});
  const object=await storage.client.send(new GetObjectCommand({Bucket:storage.bucket,Key:key}));
  if(!object.Body)return new Response("Not found",{status:404});
  const extension=key.split(".").pop().toLowerCase();
  const fallbackType={jpg:"image/jpeg",png:"image/png",webp:"image/webp",mp4:"video/mp4"}[extension];
  const headers=new Headers();
  headers.set("Content-Type",object.ContentType||fallbackType);
  if(object.ContentLength!==undefined)headers.set("Content-Length",String(object.ContentLength));
  if(object.ETag)headers.set("ETag",object.ETag);
  headers.set("Cache-Control","public, max-age=3600");
  headers.set("X-Content-Type-Options","nosniff");
  return new Response(object.Body,{headers});
 }catch(error){console.error("property_media_read_failed",error?.message);return new Response("Unavailable",{status:503});}
}
