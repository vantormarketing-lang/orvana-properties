
function animateHeadingWords(){
 const headings=document.querySelectorAll("h1,h2,h3");
 headings.forEach(heading=>{
  heading.querySelectorAll(".heading-word").forEach(span=>span.replaceWith(document.createTextNode(span.textContent)));
  const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())if(walker.currentNode.textContent.trim())nodes.push(walker.currentNode);
  let index=0;
  nodes.forEach(node=>{
   const fragment=document.createDocumentFragment();
   node.textContent.split(/(\s+)/).forEach(part=>{
    if(!part)return;
    if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));return;}
    const word=document.createElement("span");word.className="heading-word";
    if(/(عقار|العقارات|عقارك|عقارات|property|properties|real estate)/i.test(part))word.classList.add("heading-word-accent");
    word.textContent=part;word.style.setProperty("--word-delay",(index%7)*90+"ms");index++;fragment.append(word);
   });
   node.parentNode.replaceChild(fragment,node);
  });
  heading.dataset.wordsAnimated="true";
 });
}

const adminTranslations={
 ar:{teamLabel:"مساحة إدارة الفريق",viewSite:"عرض الموقع",dashboardTitle:"لوحة متابعة العقارات",dashboardIntro:"نظرة عامة على دورة استقبال العقار ومتابعة العملاء.",demo:"واجهة تجريبية",statOwners:"طلبات ملاك جديدة",statOwnersHint:"بانتظار المراجعة",statProperties:"عقارات منشورة",statPropertiesHint:"متاحة للبيع أو الإيجار",statLeads:"استفسارات العملاء",statLeadsHint:"تحتاج إلى متابعة",statViewings:"معاينات مجدولة",statViewingsHint:"خلال الفترة القادمة",reviewTitle:"طلبات تحتاج مراجعة",sampleData:"بيانات توضيحية",thProperty:"العقار",thArea:"المنطقة",thType:"النوع",thStatus:"الحالة",thAction:"الإجراء",sampleApartment:"شقة 3 غرف",sampleUniversity:"حي الجامعة",sale:"بيع",pending:"بانتظار المراجعة",openRequest:"فتح الطلب",sampleVilla:"فيلا مستقلة",sampleVillas:"منطقة الفيلات",checking:"جارٍ التحقق",sampleShop:"محل تجاري",sampleDowntown:"وسط البلد",rent:"إيجار",pipelineTitle:"مسار متابعة العملاء",new:"جديد",incoming:"استفسارات واردة",contacted:"تم التواصل",qualify:"تحديد الاحتياج",viewing:"معاينة",scheduled:"مواعيد مرتبة",negotiation:"تفاوض",offerFollowup:"متابعة العرض",closed:"مغلق",dealClosed:"تمت الصفقة",adminNote:"تنبيه: هذه لوحة واجهة فقط وليست نظام إدارة مؤمّنًا بعد. لا توجد حسابات دخول أو بيانات حقيقية أو إجراءات تشغيل متصلة في هذه المرحلة.",footerNote:"مساحة الفريق الداخلية · نموذج تجريبي",switch:"تغيير اللغة إلى الإنجليزية"},
 en:{teamLabel:"Team workspace",viewSite:"View website",dashboardTitle:"Property overview",dashboardIntro:"An overview of property submissions and customer follow-up.",demo:"Demo interface",statOwners:"New owner submissions",statOwnersHint:"Awaiting review",statProperties:"Published properties",statPropertiesHint:"Available for sale or rent",statLeads:"Customer inquiries",statLeadsHint:"Need follow-up",statViewings:"Scheduled viewings",statViewingsHint:"Coming up",reviewTitle:"Submissions to review",sampleData:"Sample data",thProperty:"Property",thArea:"Area",thType:"Type",thStatus:"Status",thAction:"Action",sampleApartment:"3-bedroom apartment",sampleUniversity:"University District",sale:"Sale",pending:"Awaiting review",openRequest:"Open request",sampleVilla:"Detached villa",sampleVillas:"Villas District",checking:"Under review",sampleShop:"Commercial shop",sampleDowntown:"Downtown",rent:"Rent",pipelineTitle:"Customer follow-up pipeline",new:"New",incoming:"Incoming inquiries",contacted:"Contacted",qualify:"Qualify needs",viewing:"Viewing",scheduled:"Appointments arranged",negotiation:"Negotiation",offerFollowup:"Offer follow-up",closed:"Closed",dealClosed:"Deal completed",adminNote:"Notice: This is a visual prototype, not a secured management system. It has no login accounts, real data, or connected operational actions yet.",footerNote:"Internal team workspace · Prototype",switch:"Switch language to Arabic"}
};
let currentLanguage="ar";
function setAdminLanguage(next){
 currentLanguage=next==="en"?"en":"ar";const d=adminTranslations[currentLanguage];
 document.documentElement.lang=currentLanguage;document.documentElement.dir=currentLanguage==="ar"?"rtl":"ltr";
 try{localStorage.setItem("orvana-pro-language",currentLanguage)}catch{}
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(d[key]!==undefined)el.textContent=d[key]});
 const toggle=document.querySelector("#languageToggle");if(toggle){toggle.textContent=currentLanguage==="ar"?"EN":"AR";toggle.setAttribute("aria-label",d.switch);toggle.title=d.switch;}
 animateHeadingWords();
 document.title=currentLanguage==="ar"?"ORVANA PRO | مساحة الفريق":"ORVANA PRO | Team workspace";
}
document.querySelector("#languageToggle")?.addEventListener("click",()=>setAdminLanguage(currentLanguage==="ar"?"en":"ar"));
let saved="ar";try{const v=localStorage.getItem("orvana-pro-language");if(v==="ar"||v==="en")saved=v}catch{}
setAdminLanguage(saved);
