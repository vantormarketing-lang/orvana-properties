const demoProperties = [
  {id:1,title:"شقة عصرية بإطلالة مفتوحة",location:"الإسماعيلية · حي الجامعة",type:"شقة",deal:"بيع",price:"2,450,000 جنيه",details:"مساحة 145 م² · 3 غرف · تشطيب مميز"},
  {id:2,title:"فيلا مستقلة بحديقة خاصة",location:"الإسماعيلية · منطقة الفيلات",type:"فيلا",deal:"بيع",price:"6,800,000 جنيه",details:"مساحة أرض 320 م² · حديقة خاصة"},
  {id:3,title:"محل تجاري بموقع حيوي",location:"الإسماعيلية · شارع تجاري",type:"محل تجاري",deal:"إيجار",price:"18,000 جنيه / شهريًا",details:"مساحة 72 م² · واجهة رئيسية"}
];
const grid=document.querySelector("#listingGrid");
const search=document.querySelector("#searchInput");
const typeFilter=document.querySelector("#typeFilter");
const dealFilter=document.querySelector("#dealFilter");
function renderListings(){
 const q=(search?.value||"").trim().toLowerCase();
 const rows=demoProperties.filter(p=>(!q||(p.title+" "+p.location).toLowerCase().includes(q))&&(!typeFilter.value||p.type===typeFilter.value)&&(!dealFilter.value||p.deal===dealFilter.value));
 grid.innerHTML=rows.map(p=>`<article class="property-card"><div class="property-art"><span>${p.deal}</span></div><div class="property-info"><h3>${p.title}</h3><p>${p.location}</p><div class="property-meta"><span>${p.details}</span><span class="property-price">${p.price}</span></div></div></article>`).join("");
 document.querySelector("#emptyState").hidden=rows.length>0;
}
[search,typeFilter,dealFilter].forEach(el=>el?.addEventListener("input",renderListings));
renderListings();
document.querySelector("#year").textContent=new Date().getFullYear();
document.querySelector("#ownerForm").addEventListener("submit",event=>{
 event.preventDefault();
 const data=Object.fromEntries(new FormData(event.currentTarget).entries());
 const message=document.querySelector("#formMessage");
 // Prototype only: do not transmit or persist personal information.
 message.textContent="تم اختبار النموذج بنجاح. هذه نسخة تجريبية؛ لم يتم إرسال بياناتك أو حفظها.";
 event.currentTarget.reset();
});