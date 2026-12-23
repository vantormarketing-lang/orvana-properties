const grid=document.querySelector("#listingGrid");
const search=document.querySelector("#searchInput");
const typeFilter=document.querySelector("#typeFilter");
const dealFilter=document.querySelector("#dealFilter");
let properties=[];

const typeLabels={apartment:"شقة",villa:"فيلا",commercial:"محل تجاري",land:"أرض",office:"مكتب",other:"عقار"};
const dealLabels={sale:"بيع",rent:"إيجار"};
const formatPrice=(price,currency="EGP",deal="sale")=>{
 if(price===null||price===undefined)return "السعر عند التواصل";
 const n=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:0}).format(Number(price));
 return currency==="EGP"?n+" جنيه"+(deal==="rent"?" / شهريًا":""):n+" "+currency;
};
function renderListings(){
 const q=(search?.value||"").trim().toLowerCase();
 const typeMap={"شقة":"apartment","فيلا":"villa","محل تجاري":"commercial","أرض":"land","مكتب":"office"};
 const selectedType=typeMap[typeFilter?.value]||"";
 const selectedDeal=dealFilter?.value==="بيع"?"sale":dealFilter?.value==="إيجار"?"rent":"";
 const rows=properties.filter(p=>(!q||(p.title+" "+p.location_text).toLowerCase().includes(q))&&(!selectedType||p.property_type===selectedType)&&(!selectedDeal||p.deal_type===selectedDeal));
 grid.innerHTML=rows.map(p=>`<article class="property-card"><div class="property-art"><span>${dealLabels[p.deal_type]||"متاح"}</span></div><div class="property-info"><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.location_text)}</p><div class="property-meta"><span>${[p.area_sqm?Number(p.area_sqm)+" م²":null,p.bedrooms?Number(p.bedrooms)+" غرف":null,typeLabels[p.property_type]||""].filter(Boolean).join(" · ")}</span><span class="property-price">${formatPrice(p.price,p.currency,p.deal_type)}</span></div></div></article>`).join("");
 document.querySelector("#emptyState").hidden=rows.length>0;
}
function escapeHtml(value){
 return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function loadProperties(){
 try{
  const response=await fetch("/api/properties",{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("properties_unavailable");
  const data=await response.json();
  properties=Array.isArray(data.properties)?data.properties:[];
 }catch(error){
  properties=[];
  console.warn("Property listings could not be loaded.");
 }
 renderListings();
}
[search,typeFilter,dealFilter].forEach(el=>el?.addEventListener("input",renderListings));
loadProperties();
document.querySelector("#year").textContent=new Date().getFullYear();

document.querySelector("#ownerForm").addEventListener("submit",async event=>{
 event.preventDefault();
 const form=event.currentTarget;
 const message=document.querySelector("#formMessage");
 const submit=form.querySelector('button[type="submit"]');
 const data=Object.fromEntries(new FormData(form).entries());
 data.authorization=form.elements.authorization.checked;
 submit.disabled=true;
 submit.textContent="جارٍ الإرسال...";
 message.textContent="";
 try{
  const response=await fetch("/api/owner-submissions",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||"submission_failed");
  message.textContent="تم استلام طلبك بنجاح. سيقوم فريق ORVANA بمراجعة البيانات والتواصل معك.";
  form.reset();
 }catch(error){
  message.textContent=error.message==="database_not_configured"?"قاعدة البيانات لم تُربط بالموقع بعد.":"تعذر إرسال الطلب حاليًا. حاول مرة أخرى لاحقًا.";
 }finally{
  submit.disabled=false;
  submit.textContent="إرسال العقار للمراجعة";
 }
});