import { neon } from "@neondatabase/serverless";
import { storageClient } from "../../_lib/storage.js";
import { requireUser, sameOrigin, json, fail, audit } from "../../_lib/admin-auth.js";

export async function onRequestPost({request,env}){
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 const declaredLength=Number(request.headers.get("content-length")||0);
 if(declaredLength>21*1024*1024)return fail("request_too_large",413);
 const auth=await requireUser(request,env,["owner_admin","reviewer"]);if(auth.error)return auth.error;
 let storage;try{storage=storageClient(env)}catch{return fail("media_storage_not_configured",503)}
 let form;try{form=await request.formData()}catch{return fail("invalid_form_data")}
 const propertyId=String(form.get("property_id")||"").trim(),file=form.get("file");
 if(!propertyId||!file||typeof file.arrayBuffer!=="function")return fail("missing_file_or_property");
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(propertyId))return fail("invalid_property_id");
 const allowed={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4","video/webm":"webm"};
 if(!allowed[file.type])return fail("unsupported_media_type",415);
 if(file.size<1||file.size>20*1024*1024)return fail("file_size_limit",413);
 const signature=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const starts=bytes=>bytes.every((value,index)=>signature[index]===value);
 const text=(start,length)=>String.fromCharCode(...signature.slice(start,start+length));
 const validContent=file.type==="image/jpeg"?starts([0xff,0xd8,0xff]):file.type==="image/png"?starts([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]):file.type==="image/webp"?text(0,4)==="RIFF"&&text(8,4)==="WEBP":file.type==="video/mp4"?text(4,4)==="ftyp":file.type==="video/webm"?starts([0x1a,0x45,0xdf,0xa3]):false;
 if(!validContent)return fail("media_signature_mismatch",415);
 const sql=neon(env.DATABASE_URL);
 const exists=await sql`SELECT id FROM properties WHERE id=${propertyId} LIMIT 1`;
 if(!exists.length)return fail("property_not_found",404);
 const mediaCount=await sql`SELECT count(*)::int AS count FROM property_media WHERE property_id=${propertyId}`;
 if(Number(mediaCount[0]?.count||0)>=20)return fail("property_media_limit_reached",409);
 const key=propertyId+"/"+crypto.randomUUID()+"."+allowed[file.type];
 let databaseRowCreated=false;
 try{
  await storage.putObject(key,await file.arrayBuffer(),file.type,"public, max-age=31536000, immutable");
  const isCover=String(form.get("is_cover")||"") === "true" && file.type.startsWith("image/");
  const rows=await sql`WITH clear_cover AS (UPDATE property_media SET is_cover=false WHERE property_id=${propertyId} AND ${isCover} RETURNING id) INSERT INTO property_media(property_id,storage_key,media_type,alt_text,is_cover) VALUES(${propertyId},${key},${file.type.startsWith("video/")?"video":"image"},${String(form.get("alt_text")||"").slice(0,180)||null},${isCover}) RETURNING id,storage_key,media_type,is_cover`;
  databaseRowCreated=true;
  await audit(sql,auth.user,"property_media_uploaded","property",propertyId,{media_id:rows[0].id});
  return json({media:{...rows[0],url:"/api/media/"+key}},201);
 }catch(error){
  if(!databaseRowCreated){try{await storage.deleteObject(key)}catch{}}
  console.error("property_media_upload_failed",error?.message);return fail("media_upload_failed",500);
 }
}
