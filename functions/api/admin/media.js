import { neon } from "@neondatabase/serverless";
import { requireUser, sameOrigin, json, fail, audit } from "../../_lib/admin-auth.js";

export async function onRequestPost({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 if(!env.PROPERTY_MEDIA)return fail("media_storage_not_configured",503);
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 const auth=await requireUser(request,env,["owner_admin","reviewer"]);if(auth.error)return auth.error;
 let form;try{form=await request.formData()}catch{return fail("invalid_form_data")}
 const propertyId=String(form.get("property_id")||"").trim(),file=form.get("file");
 if(!propertyId||!file||typeof file.stream!=="function")return fail("missing_file_or_property");
 const allowed={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4"};
 if(!allowed[file.type])return fail("unsupported_media_type",415);
 if(file.size<1||file.size>12*1024*1024)return fail("file_size_limit",413);
 const sql=neon(env.DATABASE_URL);
 const exists=await sql`SELECT id FROM properties WHERE id=${propertyId} LIMIT 1`;
 if(!exists.length)return fail("property_not_found",404);
 const key=propertyId+"/"+crypto.randomUUID()+"."+allowed[file.type];
 try{
  await env.PROPERTY_MEDIA.put(key,file.stream(),{httpMetadata:{contentType:file.type,cacheControl:"public, max-age=31536000, immutable"}});
  const isCover=String(form.get("is_cover")||"") === "true";
  if(isCover)await sql`UPDATE property_media SET is_cover=false WHERE property_id=${propertyId}`;
  const rows=await sql`INSERT INTO property_media(property_id,storage_key,media_type,alt_text,is_cover) VALUES(${propertyId},${key},${file.type.startsWith("video/")?"video":"image"},${String(form.get("alt_text")||"").slice(0,180)||null},${isCover}) RETURNING id,storage_key,media_type,is_cover`;
  await audit(sql,auth.user,"property_media_uploaded","property",propertyId,{media_id:rows[0].id});
  return json({media:{...rows[0],url:"/api/media/"+key}},201);
 }catch(error){
  try{await env.PROPERTY_MEDIA.delete(key)}catch{}
  console.error("property_media_upload_failed",error?.message);return fail("media_upload_failed",500);
 }
}
