import { storageClient } from "../../_lib/storage.js";
import { requireUser, sameOrigin, json, fail, audit } from "../../_lib/admin-auth.js";

const PREFIX = "orvana-test-";
const IMAGES = [
 "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?fit=crop&w=1500&q=80&fm=jpg",
 "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?fit=crop&w=1500&q=80&fm=jpg",
 "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?fit=crop&w=1500&q=80&fm=jpg",
 "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?fit=crop&w=1500&q=80&fm=jpg",
 "https://images.unsplash.com/photo-1600607687644-c7171b42498f?fit=crop&w=1500&q=80&fm=jpg",
 "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?fit=crop&w=1500&q=80&fm=jpg&sat=-20"
];
const FIXTURES = [
 {title:"نموذج اختبار ORVANA — شقة سموحة",location_text:"سموحة، الإسكندرية",property_type:"apartment",deal_type:"sale",price:2850000,area_sqm:165,bedrooms:3,bathrooms:2,description:"نموذج اختبار مؤقت لعرض بطاقة العقار ومعرض الصور والتنقل بين الصور. ليس إعلانًا عقاريًا حقيقيًا."},
 {title:"نموذج اختبار ORVANA — فيلا الساحل",location_text:"الساحل الشمالي، مصر",property_type:"villa",deal_type:"rent",price:18000,area_sqm:320,bedrooms:4,bathrooms:3,description:"نموذج اختبار مؤقت لعرض الفيلا والإيجار، مع صور متعددة لاختبار الكروسول. ليس إعلانًا حقيقيًا."},
 {title:"نموذج اختبار ORVANA — مساحة تجارية",location_text:"كفر عبده، الإسكندرية",property_type:"commercial",deal_type:"sale",price:4200000,area_sqm:110,bedrooms:0,bathrooms:1,description:"نموذج اختبار مؤقت للعقارات التجارية واختبار عرض الصور والتنقل. ليس إعلانًا تجاريًا حقيقيًا."}
];

const listFixtures = sql => sql`SELECT p.id,p.title,p.slug,p.public_status,p.created_at,
 (SELECT count(*)::int FROM property_media pm WHERE pm.property_id=p.id) AS media_count
 FROM properties p WHERE p.slug LIKE ${PREFIX+"%"} ORDER BY p.created_at DESC`;

export async function onRequestGet({request,env}) {
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 const auth=await requireUser(request,env,["owner_admin"]);if(auth.error)return auth.error;
 const fixtures=await listFixtures(auth.sql);
 return json({fixtures,count:fixtures.length});
}

export async function onRequestPost({request,env}) {
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 const auth=await requireUser(request,env,["owner_admin"]);if(auth.error)return auth.error;
 const {sql,user}=auth;
 const existing=await listFixtures(sql);
 if(existing.length)return json({fixtures:existing,already_exists:true});
 let storage;try{storage=storageClient(env)}catch{return fail("media_storage_not_configured",503)}
 const ids=[],keys=[];
 try {
  for(let i=0;i<FIXTURES.length;i++){
   const item=FIXTURES[i],id=crypto.randomUUID();
   const slug=PREFIX+["apartment","villa","commercial"][i]+"-"+crypto.randomUUID().slice(0,8);
   await sql`INSERT INTO properties
    (id,title,slug,description,location_text,property_type,deal_type,price,currency,area_sqm,bedrooms,bathrooms,public_status,is_featured,created_by,published_at)
    VALUES(${id},${item.title},${slug},${item.description},${item.location_text},${item.property_type},${item.deal_type},${item.price},'EGP',${item.area_sqm},${item.bedrooms},${item.bathrooms},'published',false,${user.id},now())`;
   ids.push(id);
   for(let j=0;j<2;j++){
    const response=await fetch(IMAGES[i*2+j],{headers:{"Accept":"image/jpeg"}});
    if(!response.ok)throw new Error("fixture_image_fetch_failed_"+response.status);
    const bytes=await response.arrayBuffer();
    if(bytes.byteLength<1000||bytes.byteLength>12*1024*1024)throw new Error("fixture_image_size_invalid");
    const sig=new Uint8Array(bytes.slice(0,3));
    if(sig[0]!==255||sig[1]!==216||sig[2]!==255)throw new Error("fixture_image_format_invalid");
    const key=id+"/"+crypto.randomUUID()+".jpg";
    await storage.putObject(key,bytes,"image/jpeg","public, max-age=31536000, immutable");
    keys.push(key);
    await sql`INSERT INTO property_media(property_id,storage_key,media_type,alt_text,sort_order,is_cover)
     VALUES(${id},${key},'image',${item.title+" · صورة "+(j+1)},${j},${j===0})`;
   }
   await audit(sql,user,"property_test_fixture_created","property",id,{fixture:true,slug});
  }
  return json({fixtures:await listFixtures(sql),created:true},201);
 } catch(error) {
  for(const key of keys){try{await storage.deleteObject(key)}catch{}}
  if(ids.length)await sql`DELETE FROM properties WHERE id=ANY(${ids}::uuid[])`;
  console.error("property_test_fixtures_create_failed",error?.message);
  return fail("test_fixtures_create_failed",502);
 }
}

export async function onRequestDelete({request,env}) {
 if(!env.DATABASE_URL)return fail("database_not_configured",503);
 if(!sameOrigin(request))return fail("origin_not_allowed",403);
 const auth=await requireUser(request,env,["owner_admin"]);if(auth.error)return auth.error;
 const {sql,user}=auth;
 const fixtures=await sql`SELECT id,slug FROM properties WHERE slug LIKE ${PREFIX+"%"}`;
 if(!fixtures.length)return json({deleted:0});
 let storage;try{storage=storageClient(env)}catch{return fail("media_storage_not_configured",503)}
 const ids=fixtures.map(x=>x.id);
 const media=await sql`SELECT storage_key FROM property_media WHERE property_id=ANY(${ids}::uuid[])`;
 try {
  for(const item of media){try{await storage.deleteObject(item.storage_key)}catch(error){if(error?.status!==404)throw error;}}
  for(const item of fixtures)await audit(sql,user,"property_test_fixture_deleted","property",item.id,{fixture:true,slug:item.slug});
  await sql`DELETE FROM properties WHERE id=ANY(${ids}::uuid[]) AND slug LIKE ${PREFIX+"%"}`;
  return json({deleted:fixtures.length});
 } catch(error) {
  console.error("property_test_fixtures_delete_failed",error?.message);
  return fail("test_fixtures_delete_failed",502);
 }
}
