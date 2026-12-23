const grid=document.querySelector("#listingGrid");
const search=document.querySelector("#searchInput");
const typeFilter=document.querySelector("#typeFilter");
const dealFilter=document.querySelector("#dealFilter");
let properties=[];
let language="ar";
const dictionaries={
 ar:{
 navListings:"العقارات",navHow:"كيف نعمل",navOwner:"اعرض عقارك",
 eyebrowHero:"REAL ESTATE, REFINED",heroLine1:"المكان الصح",heroLine2:"يبدأ بقرار صح.",
 heroText:"نساعدك تلاقي عقارك المناسب، وندير رحلة البيع أو الإيجار باهتمام من أول استفسار لحد المعاينة.",
 discover:"اكتشف العقارات",ownerCta:"أنا مالك عقار ←",caption:"مساحة لحياة جديدة",
 curated:"CURATED PROPERTIES",services:"SALES · RENTALS · CONSULTATION",
 collection:"OUR COLLECTION",listTitle:"عقارات مختارة",listIntro:"تصفح العقارات المتاحة، أو تواصل مع فريقنا لمساعدتك في الاختيار.",
 searchPlaceholder:"ابحث بالمنطقة أو اسم العقار",allTypes:"كل الأنواع",apartment:"شقة",villa:"فيلا",commercial:"محل تجاري",land:"أرض",office:"مكتب",allDeals:"بيع وإيجار",sale:"بيع",rent:"إيجار",
 empty:"لا توجد عقارات مطابقة حاليًا. تواصل معنا وسنساعدك في العثور على المناسب.",
 listWith:"LIST WITH ORVANA",ownerHeading:"عندك عقار؟",ownerEm:"خلّي فريقنا يتولى عرضه.",ownerIntro:"ابعت بيانات العقار، وفريق ORVANA يراجع التفاصيل ويتواصل معاك قبل نشر أي إعلان.",
 ownerName:"اسم المالك",phone:"رقم التواصل",location:"المنطقة",propertyType:"نوع العقار",dealType:"الغرض",choose:"اختر",price:"السعر المطلوب (اختياري)",pricePlaceholder:"السعر بالجنيه المصري",details:"تفاصيل العقار",detailsPlaceholder:"المساحة، عدد الغرف، التشطيب وأي تفاصيل مهمة",
 consent:"أؤكد أن لدي الحق في تقديم بيانات هذا العقار، وأوافق على تواصل فريق ORVANA معي لمراجعتها. لا يعني الإرسال نشر العقار تلقائيًا.",
 submit:"إرسال العقار للمراجعة",sending:"جارٍ الإرسال...",submitted:"تم استلام طلبك بنجاح. سيقوم فريق ORVANA بمراجعة البيانات والتواصل معك.",
 dbMissing:"قاعدة البيانات لم تُربط بالموقع بعد.",submitError:"تعذر إرسال الطلب حاليًا. حاول مرة أخرى لاحقًا.",
 howEyebrow:"A CLEARER PROCESS",howTitle:"خطوات واضحة. متابعة مستمرة.",step1:"استلام البيانات",step1p:"نستقبل تفاصيل العقار ووسائل التواصل.",step2:"مراجعة وتحقق",step2p:"نراجع المعلومات ونتواصل مع المالك قبل اعتماد الإعلان.",step3:"تسويق ومتابعة",step3p:"ننشر العقار وندير استفسارات العملاء والمعاينات.",team:"مساحة الفريق",
 priceContact:"السعر عند التواصل",currency:"جنيه",monthly:" / شهريًا",rooms:"غرف",sqm:"م²",available:"متاح",searchLang:"ابحث بالمنطقة أو اسم العقار"
 },
 en:{
 navListings:"Properties",navHow:"How it works",navOwner:"List your property",
 eyebrowHero:"REAL ESTATE, REFINED",heroLine1:"The right place",heroLine2:"starts with the right choice.",
 heroText:"We help you find the right property and guide the sale or rental journey, from your first inquiry to the viewing.",
 discover:"Explore properties",ownerCta:"I own a property →",caption:"Room for a new chapter",
 curated:"CURATED PROPERTIES",services:"SALES · RENTALS · CONSULTATION",
 collection:"OUR COLLECTION",listTitle:"Selected properties",listIntro:"Explore available properties or contact our team for guidance.",
 searchPlaceholder:"Search by area or property name",allTypes:"All types",apartment:"Apartment",villa:"Villa",commercial:"Commercial",land:"Land",office:"Office",allDeals:"Sale & rent",sale:"For sale",rent:"For rent",
 empty:"No matching properties right now. Contact us and we’ll help you find the right one.",
 listWith:"LIST WITH ORVANA",ownerHeading:"Own a property?",ownerEm:"Let our team present it.",ownerIntro:"Send us the property details. ORVANA will review them and contact you before any listing is published.",
 ownerName:"Owner name",phone:"Contact number",location:"Area",propertyType:"Property type",dealType:"Purpose",choose:"Choose",price:"Asking price (optional)",pricePlaceholder:"Price in EGP",details:"Property details",detailsPlaceholder:"Area, rooms, finishing and other important details",
 consent:"I confirm that I am authorized to submit this property and agree that ORVANA may contact me to review the details. Submission does not automatically publish the property.",
 submit:"Submit for review",sending:"Submitting...",submitted:"Your submission was received. ORVANA will review the details and contact you.",
 dbMissing:"The database is not connected to the website yet.",submitError:"We couldn’t submit your request right now. Please try again later.",
 howEyebrow:"A CLEARER PROCESS",howTitle:"Clear steps. Consistent follow-up.",step1:"Receive details",step1p:"We receive the property details and contact information.",step2:"Review & verify",step2p:"We review the information and contact the owner before approving the listing.",step3:"Market & follow up",step3p:"We publish approved properties and manage inquiries and viewings.",team:"Team workspace",
 priceContact:"Price on request",currency:"EGP",monthly:" / month",rooms:"beds",sqm:"sqm",available:"Available",searchLang:"Search by area or property name"
 }
};
const typeLabels={apartment:"apartment",villa:"villa",commercial:"commercial",land:"land",office:"office",other:"other"};
const dealLabels={sale:"sale",rent:"rent"};
const typeValues=["apartment","villa","commercial","land","office"];
function applyLanguage(next){
 language=next;const d=dictionaries[language];
 try{localStorage.setItem("orvana-pro-language",language)}catch{}
 const set=(selector,value)=>{const el=document.querySelector(selector);if(el&&value!==undefined)el.textContent=value};
 set(".hero .eyebrow",d.eyebrowHero);
 set(".hero-text",d.heroText);
 set(".hero-actions .button",d.discover);
 set(".hero-actions .text-link",d.ownerCta);
 set(".art-caption b",d.caption);
 set(".hero-foot span:first-child",d.curated);
 set(".hero-foot span:last-child",d.services);
 set("#listings .section-heading .eyebrow",d.collection);
 set("#listings .section-heading h2",d.listTitle);
 set("#listings .section-heading>p",d.listIntro);
 set("#owner .eyebrow",d.listWith);
 const ownerHeading=document.querySelector("#owner h2");
 if(ownerHeading)ownerHeading.innerHTML=language==="ar"?'عندك عقار؟<br><em>خلّي فريقنا يتولى عرضه.</em>':'Own a property?<br><em>Let our team present it.</em>';
 set("#owner>div>p:not(.eyebrow)",d.ownerIntro);
 set("#how .eyebrow",d.howEyebrow);set("#how h2",d.howTitle);
 const stepTitles=[d.step1,d.step2,d.step3],stepTexts=[d.step1p,d.step2p,d.step3p];
 document.querySelectorAll(".steps article").forEach((el,i)=>{set.call(null,".unused","");const h=el.querySelector("h3"),p=el.querySelector("p");if(h)h.textContent=stepTitles[i];if(p)p.textContent=stepTexts[i]});

 document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(d[k])el.textContent=d[k]});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(d[k])el.placeholder=d[k]});
 const toggle=document.querySelector("#languageToggle");if(toggle)toggle.textContent=language==="ar"?"EN":"عربي";
 const title=document.querySelector(".hero h1");
 if(title){title.innerHTML=language==="ar"?'<span data-fall-text>المكان الصح</span><br><em data-fall-text>يبدأ بقرار صح.</em>':'<span data-fall-text>The right place</span><br><em data-fall-text>starts with the right choice.</em>';animateIntro();}
 document.querySelector("#emptyState").textContent=d.empty;
 document.querySelector("#typeFilter").innerHTML='<option value="">'+d.allTypes+'</option>'+typeValues.map(t=>'<option value="'+t+'">'+d[t]+'</option>').join("");
 document.querySelector("#dealFilter").innerHTML='<option value="">'+d.allDeals+'</option><option value="sale">'+d.sale+'</option><option value="rent">'+d.rent+'</option>';
 const form=document.querySelector("#ownerForm");
 const labels=form.querySelectorAll(":scope > label");
 const keys=["ownerName","phone","location"];
 labels.slice?.();
 const directLabels=[...form.querySelectorAll(":scope > label")];
 directLabels.forEach((label,i)=>{const input=label.querySelector("input,textarea");if(!input)return;const key=keys[i];if(key)label.childNodes[0].textContent=d[key];if(input.placeholder){const pk=input.name==="ownerName"?"ownerName":input.name==="phone"?"phone":input.name==="location"?"location":input.name==="price"?"pricePlaceholder":"detailsPlaceholder";input.placeholder=d[pk]||input.placeholder;}});
 form.querySelector('label:has(select[name="propertyType"])').childNodes[0].textContent=d.propertyType;
 form.querySelector('label:has(select[name="dealType"])').childNodes[0].textContent=d.dealType;
 form.querySelector('label:has(input[name="price"])').childNodes[0].textContent=d.price;
 form.querySelector('label:has(textarea[name="details"])').childNodes[0].textContent=d.details;
 form.querySelector('label:has(input[name="authorization"])').lastChild.textContent=d.consent;
 form.querySelector('button[type="submit"]').textContent=d.submit;
 form.querySelector('select[name="propertyType"]').innerHTML='<option value="">'+d.choose+'</option>'+typeValues.map(t=>'<option value="'+t+'">'+d[t]+'</option>').join("");
 form.querySelector('select[name="dealType"]').innerHTML='<option value="">'+d.choose+'</option><option value="sale">'+d.sale+'</option><option value="rent">'+d.rent+'</option>';
 document.querySelector('footer>a:last-child').textContent=d.team;
 renderListings();
}
function animateIntro(){
 document.querySelectorAll("[data-fall-text]").forEach(el=>{
  const raw=el.textContent.trim();const parts=language==="ar"?raw.split(/\s+/):[...raw];
  el.textContent="";
  parts.forEach((part,i)=>{const span=document.createElement("span");span.className="fall-unit";span.textContent=part;span.style.setProperty("--fall-delay",(i*75)+"ms");el.append(span);if(language==="ar"&&i<parts.length-1)el.append(document.createTextNode(" "));});
 });
}
function formatPrice(price,currency="EGP",deal="sale"){
 const d=dictionaries[language];if(price===null||price===undefined)return d.priceContact;
 const n=new Intl.NumberFormat(language==="ar"?"ar-EG":"en-US",{maximumFractionDigits:0}).format(Number(price));
 return currency==="EGP"?n+" "+d.currency+(deal==="rent"?d.monthly:""):n+" "+currency;
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderListings(){
 const d=dictionaries[language],q=(search?.value||"").trim().toLowerCase();
 const rows=properties.filter(p=>(!q||(p.title+" "+p.location_text).toLowerCase().includes(q))&&(!typeFilter?.value||p.property_type===typeFilter.value)&&(!dealFilter?.value||p.deal_type===dealFilter.value));
 grid.innerHTML=rows.map(p=>'<article class="property-card"><div class="property-art"><span>'+d[dealLabels[p.deal_type]]+'</span></div><div class="property-info"><h3>'+escapeHtml(p.title)+'</h3><p>'+escapeHtml(p.location_text)+'</p><div class="property-meta"><span>'+[p.area_sqm?Number(p.area_sqm)+" "+d.sqm:null,p.bedrooms?Number(p.bedrooms)+" "+d.rooms:null,d[typeLabels[p.property_type]]||""].filter(Boolean).join(" · ")+'</span><span class="property-price">'+formatPrice(p.price,p.currency,p.deal_type)+'</span></div></div></article>').join("");
 document.querySelector("#emptyState").hidden=rows.length>0;
}
async function loadProperties(){
 try{const response=await fetch("/api/properties",{headers:{Accept:"application/json"}});
 if(!response.ok)throw new Error("properties_unavailable");const data=await response.json();properties=Array.isArray(data.properties)?data.properties:[];
 }catch(error){properties=[];console.warn("Property listings could not be loaded.",error);}
 renderListings();
}
[search,typeFilter,dealFilter].forEach(el=>el?.addEventListener("input",renderListings));
document.querySelector("#languageToggle")?.addEventListener("click",()=>applyLanguage(language==="ar"?"en":"ar"));
document.querySelector("#year").textContent=new Date().getFullYear();
document.querySelector("#ownerForm").addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget,message=document.querySelector("#formMessage"),submit=form.querySelector('button[type="submit"]');
 const data=Object.fromEntries(new FormData(form).entries());data.authorization=form.elements.authorization.checked;
 submit.disabled=true;submit.textContent=dictionaries[language].sending;message.textContent="";
 try{const response=await fetch("/api/owner-submissions",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"submission_failed");
 message.textContent=dictionaries[language].submitted;form.reset();
 }catch(error){message.textContent=error.message==="database_not_configured"?dictionaries[language].dbMissing:dictionaries[language].submitError;
 }finally{submit.disabled=false;submit.textContent=dictionaries[language].submit;}
});
let initialLanguage="ar";try{const saved=localStorage.getItem("orvana-pro-language");if(saved==="ar"||saved==="en")initialLanguage=saved}catch{}
applyLanguage(initialLanguage);loadProperties();
