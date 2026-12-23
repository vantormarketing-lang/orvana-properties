const translations={
ar:{workspace:"مساحة الإدارة",viewSite:"عرض الموقع",overview:"نظرة عامة",submissions:"طلبات الملاك",properties:"العقارات",leads:"العملاء المحتملون",viewings:"المعاينات",team:"فريق العمل",overviewTitle:"مركز إدارة ORVANA",overviewIntro:"متابعة عمليات العقارات وطلبات العملاء من مكان واحد.",today:"حالة النظام",setupRequired:"يتطلب إعداد الحماية",securityTitle:"حماية مساحة الإدارة",securityText:"تفعيل تسجيل الدخول مطلوب قبل تشغيل البيانات.",securityNotice:"واجهة الإدارة منفصلة وجاهزة بصريًا. يلزم إعداد تسجيل دخول وصلاحيات للفريق قبل عرض بيانات الملاك والعملاء أو تنفيذ إجراءات فعلية.",statSubmissions:"طلبات الملاك",statProperties:"العقارات المنشورة",statLeads:"استفسارات العملاء",statViewings:"المعاينات",waitingConnection:"بانتظار ربط الإدارة الآمن",liveListings:"بيانات مباشرة بعد التفعيل",followUp:"متابعة العملاء",scheduled:"المواعيد القادمة",modulesTitle:"أقسام الإدارة",modulesHint:"اختر القسم للمتابعة",submissionsDesc:"مراجعة الطلبات والتحقق من البيانات.",propertiesDesc:"تجهيز العقارات وتحديث حالة النشر.",leadsDesc:"تنظيم الاستفسارات وخطوات التواصل.",viewingsDesc:"متابعة مواعيد الزيارة وحالتها.",teamDesc:"إدارة أعضاء الفريق والصلاحيات.",lockedTitle:"القسم جاهز للربط",lockedDesc:"هذا القسم يحتاج إلى تفعيل تسجيل الدخول والصلاحيات وربط واجهات الإدارة قبل استخدام بيانات حقيقية.",footerText:"إدارة داخلية · وصول مقيّد بعد الإعداد",switch:"تغيير اللغة إلى الإنجليزية"},
en:{workspace:"Management workspace",viewSite:"View website",overview:"Overview",submissions:"Owner requests",properties:"Properties",leads:"Client leads",viewings:"Viewings",team:"Team",overviewTitle:"ORVANA Management",overviewIntro:"Manage property operations and customer requests in one place.",today:"System status",setupRequired:"Security setup required",securityTitle:"Management access protection",securityText:"Sign-in must be enabled before operational data is available.",securityNotice:"The management interface is now separated and visually prepared. Team sign-in and role permissions must be configured before showing owner/customer data or enabling real actions.",statSubmissions:"Owner requests",statProperties:"Published properties",statLeads:"Customer inquiries",statViewings:"Viewings",waitingConnection:"Awaiting secure admin connection",liveListings:"Live data after activation",followUp:"Customer follow-up",scheduled:"Upcoming appointments",modulesTitle:"Management modules",modulesHint:"Choose a module to continue",submissionsDesc:"Review submissions and verify details.",propertiesDesc:"Prepare listings and update publication status.",leadsDesc:"Organize inquiries and contact stages.",viewingsDesc:"Track property visits and their status.",teamDesc:"Manage team members and access roles.",lockedTitle:"Module ready to connect",lockedDesc:"This module requires sign-in, role permissions and protected management APIs before real data can be used.",footerText:"Internal management · Restricted access after setup",switch:"Switch language to Arabic"}
};
let language="ar";
function setLanguage(next){
 language=next==="en"?"en":"ar";const d=translations[language];
 document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";
 try{localStorage.setItem("orvana-pro-language",language)}catch{}
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(d[k]!==undefined)el.textContent=d[k]});
 const toggle=document.querySelector("#languageToggle");if(toggle){toggle.textContent=language==="ar"?"EN":"AR";toggle.title=d.switch;toggle.setAttribute("aria-label",d.switch)}
 document.title=language==="ar"?"ORVANA PRO | الإدارة":"ORVANA PRO | Management";
}
function showView(name){
 document.querySelectorAll(".admin-view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
 document.querySelectorAll(".admin-nav [data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
 const title=document.querySelector("#view-"+name+" h2");
 if(title)document.querySelector(".admin-topline h1").textContent=title.textContent;
 else setLanguage(language);
}
document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>showView(button.dataset.view)));
document.querySelector("#languageToggle")?.addEventListener("click",()=>setLanguage(language==="ar"?"en":"ar"));
let saved="ar";try{const s=localStorage.getItem("orvana-pro-language");if(s==="ar"||s==="en")saved=s}catch{}
setLanguage(saved);document.querySelector("#year").textContent=new Date().getFullYear();
