const grid=document.querySelector("#listingGrid");
const search=document.querySelector("#headerSearchInput");
const typeFilter=document.querySelector("#typeFilter");
const dealFilter=document.querySelector("#dealFilter");
const minPriceFilter=document.querySelector("#minPriceFilter"),maxPriceFilter=document.querySelector("#maxPriceFilter");
const minAreaFilter=document.querySelector("#minAreaFilter"),maxAreaFilter=document.querySelector("#maxAreaFilter");
const bedroomsFilter=document.querySelector("#bedroomsFilter");
const favoritesToggle=document.querySelector("#favoritesToggle");
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem("orvana-favorites")||"[]"))}catch{}
let favoritesOnly=false;
let compareIds=[];

let properties=[];
let visibleProperties=[];
let listingLimit=6;
let activePropertyId=null;
let activeMediaIndex=0;
let activePropertyNightMode=false;
let discoverIndex=0;
let discoverSwipeStart=null;
let discoverSwipeMoved=false;
let language="ar";
let simulatorPropertyId=null,offerPropertyId=null;
let simulatorRoom="living",simulatorPalette="sand";
const dictionaries={
 ar:{
  navListings:"العقارات",navHow:"كيف نعمل",navOwner:"اعرض عقارك",contactEyebrow:"تواصل معنا",contactTitle:"تواصل مع ORVANA",contactIntro:"للاستفسارات وطلبات عرض العقارات، تواصل مع فريقنا عبر القنوات التالية.",contactEmailLabel:"البريد الإلكتروني",contactWhatsappLabel:"واتساب",
  eyebrowHero:"FOUNDER · ADHAM",heroLine1:"المكان الصح",heroLine2:"يبدأ بقرار صح.",
  heroText:"نساعدك تلاقي عقارك المناسب، وندير رحلة البيع أو الإيجار باهتمام من أول استفسار لحد المعاينة.",
  discover:"اكتشف العقارات",ownerCta:"أنا مالك عقار ←",caption:"مساحة لحياة جديدة",artLabel:"تصميم معماري تجريدي",
  curated:"CURATED PROPERTIES",services:"SALES · RENTALS · CONSULTATION",
  collection:"OUR COLLECTION",listTitle:"عقارات مختارة",listIntro:"تصفح العقارات المتاحة، أو تواصل مع فريقنا لمساعدتك في الاختيار.",
  searchPlaceholder:"ابحث عن اسم العقار أو المنطقة",allTypes:"كل الأنواع",apartment:"شقة",villa:"فيلا",commercial:"محل تجاري",land:"أرض",office:"مكتب",other:"أخرى",allDeals:"بيع وإيجار",sale:"بيع",rent:"إيجار",
  empty:"لا توجد عقارات مطابقة حاليًا. تواصل معنا وسنساعدك في العثور على المناسب.",
  benefitReview:"مراجعة دقيقة",benefitReviewText:"مراجعة تفاصيل العقار قبل اعتماده.",benefitPresentation:"عرض منظم",benefitPresentationText:"تجهيز بيانات واضحة تساعد العميل يفهم العرض.",benefitFollowup:"متابعة مستمرة",benefitFollowupText:"تنظيم الاستفسارات والتواصل بشأن المعاينات.",
  leadTitle:"استفسر عن عقار",leadName:"اسمك",leadPhone:"رقم الهاتف",leadEmail:"البريد الإلكتروني (اختياري)",leadMessage:"تحب تعرف إيه عن العقار؟",leadConsent:"أوافق على استخدام بياناتي للتواصل معي بخصوص استفساري وفق",privacyPolicy:"سياسة الخصوصية",leadSubmit:"إرسال الاستفسار",leadSending:"جارٍ الإرسال...",leadSent:"تم استلام استفسارك، وسيتواصل معك فريقنا.",leadError:"تعذر إرسال الاستفسار. حاول مرة أخرى.",
  listWith:"LIST WITH ORVANA",ownerHeading:"عندك عقار؟",ownerEm:"خلّي فريقنا يتولى عرضه.",ownerIntro:"ابعت بيانات العقار، وفريق ORVANA يراجع التفاصيل ويتواصل معاك قبل نشر أي إعلان.",
  ownerName:"اسم المالك",ownerNamePlaceholder:"الاسم بالكامل",phone:"رقم التواصل",phonePlaceholder:"رقم الهاتف",ownerEmail:"البريد الإلكتروني (اختياري)",ownerEmailPlaceholder:"البريد الإلكتروني",location:"المنطقة",locationPlaceholder:"مثال: الإسماعيلية - حي ...",propertyType:"نوع العقار",dealType:"الغرض",choose:"اختر",price:"السعر المطلوب (اختياري)",pricePlaceholder:"السعر بالجنيه المصري",details:"تفاصيل العقار",detailsPlaceholder:"المساحة، عدد الغرف، التشطيب وأي تفاصيل مهمة",
  consent:"أؤكد أن لدي الحق في تقديم بيانات هذا العقار، وأوافق على تواصل فريق ORVANA معي لمراجعتها. لا يعني الإرسال نشر العقار تلقائيًا.",
  submit:"إرسال العقار للمراجعة",sending:"جارٍ الإرسال...",submitted:"تم استلام طلبك بنجاح. سيقوم فريق ORVANA بمراجعة البيانات والتواصل معك.",
  dbMissing:"قاعدة البيانات لم تُربط بالموقع بعد.",submitError:"تعذر إرسال الطلب حاليًا. حاول مرة أخرى لاحقًا.",
  howEyebrow:"A CLEARER PROCESS",howTitle:"خطوات واضحة. متابعة مستمرة.",brandDescriptor:"عقارات مختارة بمعايير واضحة",step1:"استلام البيانات",step1p:"نستقبل تفاصيل العقار ووسائل التواصل.",step2:"مراجعة وتحقق",step2p:"نراجع المعلومات ونتواصل مع المالك قبل اعتماد الإعلان.",step3:"تسويق ومتابعة",step3p:"ننشر العقار وندير استفسارات العملاء والمعاينات.",team:"مساحة الفريق",
  priceContact:"السعر عند التواصل",currency:"جنيه",monthly:" / شهريًا",rooms:"غرف",sqm:"م²",available:"متاح",searchLang:"ابحث عن اسم العقار",searchAria:"البحث عن عقار",typeAria:"تصفية حسب نوع العقار",dealAria:"تصفية حسب نوع العملية",switchLanguage:"تغيير اللغة إلى الإنجليزية",
  formRequired:"يرجى استكمال البيانات المطلوبة.",loadMore:"عرض المزيد من العقارات",showing:"تم عرض",of:"من",photos:"صورة",previous:"السابق",next:"التالي",propertyPrevious:"العقار السابق",propertyNext:"العقار التالي"
 },
 en:{
  navListings:"Properties",navHow:"How it works",navOwner:"List your property",contactEyebrow:"GET IN TOUCH",contactTitle:"Contact ORVANA",contactIntro:"For inquiries and property submissions, reach our team through the channels below.",contactEmailLabel:"Email",contactWhatsappLabel:"WhatsApp",
  eyebrowHero:"FOUNDER · ADHAM",heroLine1:"The right place",heroLine2:"starts with the right choice.",
  heroText:"We help you find the right property and guide the sale or rental journey, from your first inquiry to the viewing.",
  discover:"Explore properties",ownerCta:"I own a property →",caption:"Room for a new chapter",artLabel:"Abstract architectural artwork",
  curated:"CURATED PROPERTIES",services:"SALES · RENTALS · CONSULTATION",
  collection:"OUR COLLECTION",listTitle:"Selected properties",listIntro:"Explore available properties or contact our team for guidance.",
  searchPlaceholder:"Search by area or property name",allTypes:"All types",apartment:"Apartment",villa:"Villa",commercial:"Commercial",land:"Land",office:"Office",other:"Other",allDeals:"Sale & rent",sale:"For sale",rent:"For rent",
  empty:"No matching properties right now. Contact us and we’ll help you find the right one.",
  benefitReview:"Careful review",benefitReviewText:"Property details are checked before approval.",benefitPresentation:"Clear presentation",benefitPresentationText:"Organized information that helps clients understand the listing.",benefitFollowup:"Consistent follow-up",benefitFollowupText:"Coordinate inquiries and viewing communication.",
  leadTitle:"Ask about a property",leadName:"Your name",leadPhone:"Phone number",leadEmail:"Email (optional)",leadMessage:"What would you like to know?",leadConsent:"I agree to the use of my information to contact me about this inquiry under the",privacyPolicy:"Privacy Policy",leadSubmit:"Send inquiry",leadSending:"Sending...",leadSent:"Your inquiry has been received. Our team will contact you.",leadError:"Could not send your inquiry. Please try again.",
  listWith:"LIST WITH ORVANA",ownerHeading:"Own a property?",ownerEm:"Let our team present it.",ownerIntro:"Send us the property details. ORVANA will review them and contact you before any listing is published.",
  ownerName:"Owner name",ownerNamePlaceholder:"Full name",phone:"Contact number",phonePlaceholder:"Phone number",ownerEmail:"Email (optional)",ownerEmailPlaceholder:"Email address",location:"Area",locationPlaceholder:"e.g. Ismailia - District ...",propertyType:"Property type",dealType:"Purpose",choose:"Choose",price:"Asking price (optional)",pricePlaceholder:"Price in EGP",details:"Property details",detailsPlaceholder:"Area, rooms, finishing and other important details",
  consent:"I confirm that I am authorized to submit this property and agree that ORVANA may contact me to review the details. Submission does not automatically publish the property.",
  submit:"Submit for review",sending:"Submitting...",submitted:"Your submission was received. ORVANA will review the details and contact you.",
  dbMissing:"The database is not connected to the website yet.",submitError:"We couldn’t submit your request right now. Please try again later.",
  howEyebrow:"A CLEARER PROCESS",howTitle:"Clear steps. Consistent follow-up.",brandDescriptor:"REAL ESTATE · REFINED",step1:"Receive details",step1p:"We receive the property details and contact information.",step2:"Review & verify",step2p:"We review the information and contact the owner before approving the listing.",step3:"Market & follow up",step3p:"We publish approved properties and manage inquiries and viewings.",team:"Team workspace",
  priceContact:"Price on request",currency:"EGP",monthly:" / month",rooms:"beds",sqm:"sqm",available:"Available",searchLang:"Search by area or property name",searchAria:"Search properties",typeAria:"Filter by property type",dealAria:"Filter by transaction type",switchLanguage:"Switch language to Arabic",
  formRequired:"Please complete the required fields.",loadMore:"Load more properties",showing:"Showing",of:"of",photos:"photos",previous:"Previous",next:"Next",propertyPrevious:"Previous property",propertyNext:"Next property"
 }
};
const propertyTypes=["apartment","villa","commercial","land","office","other"];
function setLabel(label,value){if(!label)return;const node=[...label.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());if(node)node.textContent=value+" ";else label.insertBefore(document.createTextNode(value+" "),label.firstChild);}
function applyLanguage(next){
 language=next==="en"?"en":"ar";
 const d=dictionaries[language];
 try{localStorage.setItem("orvana-pro-language",language)}catch{}
 document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";
 document.title=language==="ar"?"ORVANA | عقارك يبدأ من هنا":"ORVANA | Find your next property";
 const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=language==="ar"?"ORVANA PRO — اكتشف عقارك القادم أو اعرض عقارك مع فريقنا.":"ORVANA PRO — Discover your next property or list your property with our team.";
 const put=(selector,value)=>{const el=document.querySelector(selector);if(el&&value!==undefined)el.textContent=value;};
 put(".site-header nav a:nth-child(1)",d.navListings);put(".site-header nav a:nth-child(2)",d.navHow);put(".site-header nav a:nth-child(3)",d.navOwner);
 const heroTitle=document.querySelector(".hero h1");
 if(heroTitle){
  heroTitle.innerHTML=language==="ar"
   ? '<span data-fall-text>المكان الصح</span><br><em data-fall-text>يبدأ بقرار صح.</em>'
   : '<span data-fall-text>The right place</span><br><em data-fall-text>starts with the right choice.</em>';
  animateIntro();
 }
 put(".header-actions .button",d.navOwner);const founderEyebrow=document.querySelector(".hero .eyebrow");if(founderEyebrow){const [founderLabel,founderName]=d.eyebrowHero.split(" · ");founderEyebrow.innerHTML=`${founderLabel}<span class="founder-separator" aria-hidden="true">·</span>${founderName}`;}put(".hero-text",d.heroText);
 put(".hero-actions .button",d.discover);put(".hero-actions .text-link",d.ownerCta);put(".art-caption b",d.caption);
 put("#dialogSimulator",language==="ar"?"جرّب تصميم المساحة":"Try the room simulator");put("#dialogSmartOffer",language==="ar"?"قدّم عرضك":"Make an offer");
 const art=document.querySelector(".hero-art");if(art)art.setAttribute("aria-label",d.artLabel);
 const foot=document.querySelectorAll(".hero-foot span");if(foot[0])foot[0].textContent=d.curated;if(foot[1])foot[1].textContent=d.services;
 put("#listings .listings-brand-description",language==="ar"?"تصفح العقارات المتاحة، أو تواصل مع فريقنا لمساعدتك في الاختيار.":"Browse available properties, or contact our team for help choosing.");
 put("#collections .experience-heading h2",language==="ar"?"اكتشف حسب اختيارك":"Explore by collection");
 put("#collections .experience-heading>p",language==="ar"?"مجموعات مبنية على العقارات المنشورة فعليًا، وتتحدث تلقائيًا مع كل إضافة جديدة.":"Collections built from live published listings and updated whenever new properties are added.");
 put("#discover .experience-heading h2",language==="ar"?"اكتشف عقارك بالسحب":"Discover properties");
 put("#discover .experience-heading>p",language==="ar"?"استكشف العقارات واحدة تلو الأخرى، واحفظ اللي يعجبك أو انتقل للي بعده.":"Swipe through properties one by one, save the ones you like, or move to the next.");
 put("#areaExplorer .experience-heading h2",language==="ar"?"خريطة المناطق":"Explore areas");
 put("#areaExplorer .experience-heading>p",language==="ar"?"اختار منطقة من العقارات المتاحة وشوف موقعها على الخريطة، ثم اعرض العقارات الموجودة فيها.":"Choose an area from live listings, view it on the map, and browse properties there.");
 put("#experiencePageBack",language==="ar"?"← رجوع":"← Back");
 put("#discoverPageTitle",language==="ar"?"اكتشف عقارك بالسحب":"Discover properties");
 put("#areaExplorerPageTitle",language==="ar"?"خريطة المناطق":"Explore areas");
 put("#smartAssistantPageTitle",language==="ar"?"مساعد ORVANA الذكي":"ORVANA Smart Match");
 put("#collectionsPageTitle",language==="ar"?"اكتشف حسب اختيارك":"Explore collections");
 put("#savedPageTitle",language==="ar"?"عقاراتك المحفوظة":"Your saved properties");
 put("#discoverTileTitle",language==="ar"?"اكتشف عقارك بالسحب":"Discover properties");
 put("#areaExplorerTileTitle",language==="ar"?"خريطة المناطق":"Explore areas");
 put("#smartAssistantTileTitle",language==="ar"?"مساعد ORVANA الذكي":"ORVANA Smart Match");
 put("#collectionsTileTitle",language==="ar"?"مجموعات العقارات":"Property collections");
 put("#savedTileTitle",language==="ar"?"عقاراتك المحفوظة":"Saved properties");
 put("#discoverTileIntro",language==="ar"?"تصفح العقارات واحدة تلو الأخرى بطريقة تفاعلية.":"Explore properties one by one in an interactive experience.");
 put("#areaExplorerTileIntro",language==="ar"?"استكشف المناطق والعقارات المتاحة على الخريطة.":"Explore areas and available properties on the map.");
 put("#smartAssistantTileIntro",language==="ar"?"حدد تفضيلاتك واعثر على العقارات الأقرب لطلبك.":"Set your preferences and find properties that match.");
 put("#collectionsTileIntro",language==="ar"?"تصفح العقارات حسب البيع والإيجار والنوع.":"Browse properties by sale, rent, and type.");
 put("#savedTileIntro",language==="ar"?"ارجع لكل العقارات التي حفظتها.":"Return to all the properties you saved.");
 put("#smartAssistant .experience-heading h2",language==="ar"?"مساعد ORVANA الذكي":"ORVANA Smart Match");
 put("#smartAssistant .experience-heading>p",language==="ar"?"حدد تفضيلاتك، وسنطابقها مع العقارات المنشورة ونوضح لك الاختيارات الأقرب لطلبك.":"Set your preferences and match them against currently published properties.");
 put("#assistantLocationLabel",language==="ar"?"المنطقة":"Area");put("#assistantTypeLabel",language==="ar"?"نوع العقار":"Property type");put("#assistantDealLabel",language==="ar"?"الغرض":"Purpose");
 put("#assistantFind",language==="ar"?"اعثر على عقاري":"Find my property");
 const assistantType=document.querySelector("#assistantType");
 if(assistantType){const selected=assistantType.value;assistantType.innerHTML='<option value="">'+(language==="ar"?"كل الأنواع":"All types")+'</option>'+[['apartment',language==="ar"?"شقة":"Apartment"],['villa',language==="ar"?"فيلا":"Villa"],['commercial',language==="ar"?"محل تجاري":"Commercial"],['land',language==="ar"?"أرض":"Land"],['office',language==="ar"?"مكتب":"Office"]].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join("");assistantType.value=selected;}
 const assistantDeal=document.querySelector("#assistantDeal");
 if(assistantDeal){const selected=assistantDeal.value;assistantDeal.innerHTML='<option value="">'+(language==="ar"?"بيع أو إيجار":"Buy or rent")+'</option><option value="sale">'+(language==="ar"?"شراء":"Buy")+'</option><option value="rent">'+(language==="ar"?"إيجار":"Rent")+'</option>';assistantDeal.value=selected;}

 put("#assistantStatus",language==="ar"?"اختار تفضيلاتك لعرض العقارات الأقرب لطلبك.":"Choose your preferences to see matching properties.");
 put("#saved .experience-heading h2",language==="ar"?"عقاراتك المحفوظة":"Your saved properties");
 put("#saved .experience-heading>p",language==="ar"?"كل العقارات التي حفظتها من زر القلب، مجمعة هنا للرجوع إليها بسهولة على هذا الجهاز.":"Properties saved with the heart button are collected here on this device.");
 put("#savedEmpty",language==="ar"?"لسه ما حفظتش عقارات. اضغط على القلب في أي عقار عجبك وهيظهر هنا.":"You have not saved any properties yet. Tap the heart on a property to add it here.");
 put("#ownerPage .eyebrow",d.listWith);put("#ownerPage h2",d.ownerHeading);
 const ownerHeading=document.querySelector("#ownerPage h2");if(ownerHeading)ownerHeading.innerHTML=language==="ar"?'عندك عقار؟<br><em>خلّي فريقنا يتولى عرضه.</em>':'Own a property?<br><em>Let our team present it.</em>';
 put("#ownerPage .service-form-heading>p:not(.eyebrow)",d.ownerIntro);
 const benefitNodes=document.querySelectorAll(".owner-benefits article");
 const benefitKeys=[["benefitReview","benefitReviewText"],["benefitPresentation","benefitPresentationText"],["benefitFollowup","benefitFollowupText"]];
 benefitNodes.forEach((node,i)=>{const b=node.querySelector("b"),small=node.querySelector("small"),keys=benefitKeys[i];if(keys){if(b)b.textContent=d[keys[0]];if(small)small.textContent=d[keys[1]];}});
 put("#how .eyebrow",d.howEyebrow);put("#how h2",d.howTitle);
 put("#contactEyebrow",d.contactEyebrow);/* Contact title is a static animated ORVANA wordmark; preserve its letter spans. */put("#contactIntro",d.contactIntro);put("#contactEmailLabel",d.contactEmailLabel);put("#contactWhatsappLabel",d.contactWhatsappLabel);
 const stepTitles=[d.step1,d.step2,d.step3],stepTexts=[d.step1p,d.step2p,d.step3p];
 document.querySelectorAll(".steps article").forEach((el,i)=>{const h=el.querySelector("h3"),p=el.querySelector("p");if(h)h.textContent=stepTitles[i]||"";if(p)p.textContent=stepTexts[i]||"";});
 const toggle=document.querySelector("#languageToggle");if(toggle){toggle.textContent=language==="ar"?"EN":"AR";toggle.setAttribute("aria-label",d.switchLanguage);toggle.setAttribute("title",d.switchLanguage);}
 put("#headerLabel",d.brandDescriptor);
 if(search){search.placeholder=d.searchPlaceholder;search.setAttribute("aria-label",d.searchAria);}
 const headerSearch=document.querySelector("#headerSearchInput");
 if(headerSearch){headerSearch.placeholder=d.searchPlaceholder;headerSearch.setAttribute("aria-label",d.searchAria);}
 const headerSearchToggle=document.querySelector("#headerSearchToggle");
 if(headerSearchToggle)headerSearchToggle.setAttribute("aria-label",d.searchAria);
 const headerSearchClose=document.querySelector("#headerSearchClose");
 if(headerSearchClose)headerSearchClose.setAttribute("aria-label",language==="ar"?"إغلاق البحث":"Close search");
 if(typeFilter){typeFilter.setAttribute("aria-label",d.typeAria);typeFilter.innerHTML='<option value="">'+d.allTypes+'</option>'+propertyTypes.map(t=>'<option value="'+t+'">'+d[t]+'</option>').join("");}
 if(dealFilter){dealFilter.setAttribute("aria-label",d.dealAria);dealFilter.innerHTML='<option value="">'+d.allDeals+'</option><option value="sale">'+d.sale+'</option><option value="rent">'+d.rent+'</option>';}
 const empty=document.querySelector("#emptyState");if(empty)empty.textContent=d.empty;
 const form=document.querySelector("#ownerForm");
 if(form){
  const labels=form.querySelectorAll(":scope > label");
  const keys=["ownerName","phone","ownerEmail","location"];
  labels.forEach((label,i)=>{const input=label.querySelector("input,textarea");if(!input)return;setLabel(label,keys[i]&&d[keys[i]]||"");if(input.name==="ownerName")input.placeholder=d.ownerNamePlaceholder;if(input.name==="phone")input.placeholder=d.phonePlaceholder;if(input.name==="email")input.placeholder=d.ownerEmailPlaceholder;if(input.name==="location")input.placeholder=d.locationPlaceholder;if(input.name==="price")input.placeholder=d.pricePlaceholder;if(input.name==="details")input.placeholder=d.detailsPlaceholder;});
  setLabel(form.querySelector('label:has(select[name="propertyType"])'),d.propertyType);
  setLabel(form.querySelector('label:has(select[name="dealType"])'),d.dealType);
  setLabel(form.querySelector('label:has(input[name="price"])'),d.price);
  setLabel(form.querySelector('label:has(textarea[name="details"])'),d.details);
  const consent=form.querySelector(".consent");if(consent){const box=consent.querySelector("input");consent.textContent=d.consent+" ";if(box)consent.prepend(box);}
  const submit=form.querySelector('button[type="submit"]');if(submit)submit.textContent=d.submit;
  const type=form.querySelector('select[name="propertyType"]');if(type){const value=type.value;type.innerHTML='<option value="">'+d.choose+'</option>'+propertyTypes.map(t=>'<option value="'+t+'">'+d[t]+'</option>').join("");type.value=value;}
  const deal=form.querySelector('select[name="dealType"]');if(deal){const value=deal.value;deal.innerHTML='<option value="">'+d.choose+'</option><option value="sale">'+d.sale+'</option><option value="rent">'+d.rent+'</option>';deal.value=value;}
 }

 put("#serviceChoiceTitle",language==="ar"?"اختار الخدمة المناسبة":"Choose a service");
 put("#serviceChoiceIntro",language==="ar"?"ابدأ طلبك من خلال إحدى الخدمتين.":"Choose the service that fits your needs.");
 put("#leadCardTitle",language==="ar"?"استفسر عن عقار":"Ask about a property");
 put("#leadCardIntro",language==="ar"?"اكتب لنا العقار اللي مهتم بيه، وفريقنا هيساعدك في معرفة التفاصيل.":"Tell us which property interests you and our team will help with the details.");
 put("#ownerCardTitle",language==="ar"?"عندك عقار؟":"Own a property?");
 put("#ownerCardIntro",language==="ar"?"خلّي فريقنا يتولى عرضه. ابعت بيانات العقار وهنراجعها ونتواصل معاك.":"Let our team present it. Send the property details and we’ll review them and contact you.");
 put("#compareCardTitle",language==="ar"?"قارن العقارات":"Compare properties");
 put("#compareCardIntro",language==="ar"?"قارن السعر والمساحة والتفاصيل في مكان واحد.":"Compare prices, sizes and key details side by side.");
 document.querySelectorAll(".service-open-button").forEach(button=>{button.innerHTML='OPEN <span aria-hidden="true">↙</span>';});
 put("#propertyRadarTileTitle",language==="ar"?"رادار العقارات":"Property Radar");
  put("#propertyRadarTileIntro",language==="ar"?"امسح السوق بصريًا واكتشف العقارات المطابقة لطلبك.":"Scan published listings and discover properties matching your criteria.");
  put("#propertyRadarPageTitle",language==="ar"?"رادار العقارات":"Property Radar");
  put("#propertyRadarPageIntro",language==="ar"?"وجّه الرادار حسب المنطقة واحتياجاتك، وشاهد العقارات المنشورة المطابقة.":"Tune the radar by area and needs to see matching published properties.");
  put("#radarLocationLabel",language==="ar"?"المنطقة":"Area");put("#radarTypeLabel",language==="ar"?"نوع العقار":"Property type");put("#radarDealLabel",language==="ar"?"الغرض":"Purpose");
  put("#radarBudgetLabel",language==="ar"?"أقصى ميزانية (اختياري)":"Maximum budget (optional)");put("#radarAreaLabel",language==="ar"?"أقل مساحة م² (اختياري)":"Minimum area sqm (optional)");put("#radarResultsTitle",language==="ar"?"العقارات التي التقطها الرادار":"Properties detected by radar");
  const radarType=document.querySelector("#radarType"),radarDeal=document.querySelector("#radarDeal");
  if(radarType){const value=radarType.value;radarType.innerHTML='<option value="">'+(language==="ar"?"كل الأنواع":"All types")+'</option>'+[['apartment','شقة','Apartment'],['villa','فيلا','Villa'],['commercial','محل تجاري','Commercial'],['land','أرض','Land'],['office','مكتب','Office'],['other','أخرى','Other']].map(x=>'<option value="'+x[0]+'">'+(language==="ar"?x[1]:x[2])+'</option>').join("");radarType.value=value;}
  if(radarDeal){const value=radarDeal.value;radarDeal.innerHTML='<option value="">'+(language==="ar"?"بيع وإيجار":"Sale & rent")+'</option><option value="sale">'+(language==="ar"?"بيع":"For sale")+'</option><option value="rent">'+(language==="ar"?"إيجار":"For rent")+'</option>';radarDeal.value=value;}
  const radarReset=document.querySelector("#radarReset");if(radarReset)radarReset.textContent=language==="ar"?"إعادة ضبط":"Reset filters";
  const inquiryTitle=document.querySelector("#leadPage h2");if(inquiryTitle)inquiryTitle.textContent=d.leadTitle;
 const inquiryForm=document.querySelector("#leadForm");if(inquiryForm){
  const labels=inquiryForm.querySelectorAll("[data-lead-label]");
  const keys=["leadName","leadPhone","leadEmail","leadMessage"];
  labels.forEach((el,i)=>{if(d[keys[i]])el.textContent=d[keys[i]];});
  const submit=inquiryForm.querySelector("button");if(submit)submit.textContent=d.leadSubmit;
  const inputs={customer_name:d.leadName,customer_phone:d.leadPhone,customer_email:d.leadEmail,message:d.leadMessage};
  Object.entries(inputs).forEach(([name,value])=>{const el=inquiryForm.elements[name];if(el)el.placeholder=value;});const consentText=document.querySelector("#leadConsentText"),consentLink=document.querySelector("#leadConsentLink");if(consentText)consentText.textContent=d.leadConsent;if(consentLink)consentLink.textContent=d.privacyPolicy;
 }
 const formMessage=document.querySelector("#formMessage");
 if(formMessage?.dataset.messageKey&&d[formMessage.dataset.messageKey])formMessage.textContent=d[formMessage.dataset.messageKey];
 const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();
 applyFeatureLanguage();
 renderListings();
 animateHeadingWords();
}

function applyFeatureLanguage(){
 const en=language==="en";
 const put=(selector,value)=>{const el=document.querySelector(selector);if(el)el.textContent=value;};
 put("#livingSimulatorTitle",en?"Design the space your way.":"صمّم المساحة بطريقتك.");
 const simulatorProperty=properties.find(item=>item.id===simulatorPropertyId);put("#livingSimulatorProperty",simulatorProperty?(en?"Virtual concept for: ":"تصور افتراضي لعقار: ")+(simulatorProperty.title||"")+" · "+(simulatorProperty.location_text||""):(en?"An interactive concept for this property's space.":"تجربة تصميم افتراضية لمساحة العقار."));
 put("#simRoomLabel",en?"ROOM TYPE":"نوع المساحة");
 put("#simPaletteLabel",en?"CHOOSE A COLOR MOOD":"اختار الطابع اللوني");
 put("#simFurnitureLabel",en?"SHOW ROOM ELEMENTS":"إظهار عناصر الغرفة");
 put("#simulatorStatus",en?"Change the palette and furniture to explore a concept.":"غيّر الألوان والعناصر وشوف تصورك للمساحة.");
 put("#smartOfferTitle",en?"Make an offer on this property.":"قدّم عرضك على العقار.");
 const offerProperty=properties.find(item=>item.id===offerPropertyId);put("#smartOfferProperty",offerProperty?(offerProperty.title||"")+(offerProperty.location_text?" · "+offerProperty.location_text:"")+" · "+formatPrice(offerProperty.price,offerProperty.currency,offerProperty.deal_type):(en?"Send your offer to the ORVANA team for review.":"أرسل عرضك مباشرة إلى فريق ORVANA لمراجعته والتواصل معك."));
 put("#smartOfferConsent",en?"I agree to be contacted about this offer.":"أوافق على استخدام بياناتي للتواصل معي بخصوص العرض.");
 put("#smartOfferSubmit",en?"Send offer for review":"إرسال العرض للمراجعة");
 put("#dialogSimulator",en?"Try the room simulator":"جرّب تصميم المساحة");
 put("#dialogSmartOffer",en?"Make an offer":"قدّم عرضك");
 const amountLabel=document.querySelector("#smartOfferAmountLabel");if(amountLabel)setLabel(amountLabel,en?"Offer amount (EGP)":"قيمة العرض بالجنيه المصري");
 const roomButtons=document.querySelectorAll("[data-sim-room]");roomButtons.forEach(b=>b.textContent=en?(b.dataset.simRoom==="living"?"Living room":"Bedroom"):(b.dataset.simRoom==="living"?"غرفة معيشة":"غرفة نوم"));
 const paletteNames=en?{sand:"Sand",sage:"Sage",clay:"Warm",dark:"Dark"}:{sand:"رملي",sage:"هادئ",clay:"دافئ",dark:"داكن"};
 document.querySelectorAll("[data-sim-palette]").forEach(b=>b.textContent=paletteNames[b.dataset.simPalette]||b.dataset.simPalette);
 const furnitureNames=en?{sofa:"Sofa",chair:"Chair",table:"Table",plant:"Plant",lamp:"Lighting",rug:"Rug",bed:"Bed",side:"Side table"}:{sofa:"كنبة",chair:"كرسي",table:"طاولة",plant:"نبات",lamp:"إضاءة",rug:"سجادة",bed:"سرير",side:"كومود"};
 document.querySelectorAll("[data-sim-furniture]").forEach(b=>b.textContent=furnitureNames[b.dataset.simFurniture]||b.dataset.simFurniture);
 const offerForm=document.querySelector("#smartOfferForm");if(offerForm){const p=offerForm.elements; if(p.customer_name){p.customer_name.placeholder=en?"Full name":"اسمك";setLabel(p.customer_name.closest("label"),en?"Full name":"الاسم بالكامل");}if(p.customer_phone){p.customer_phone.placeholder=en?"Phone number":"رقم الهاتف";setLabel(p.customer_phone.closest("label"),en?"Phone number":"رقم الهاتف");}if(p.customer_email){p.customer_email.placeholder=en?"Email (optional)":"Email";setLabel(p.customer_email.closest("label"),en?"Email (optional)":"البريد الإلكتروني (اختياري)");}if(p.offer_amount)p.offer_amount.placeholder=en?"Enter your offer":"اكتب قيمة العرض";if(p.note){p.note.placeholder=en?"Any details for the team":"أي تفاصيل تحب توضحها للفريق";setLabel(p.note.closest("label"),en?"Additional details (optional)":"تفاصيل إضافية (اختياري)");}}
 const simulatorDisclaimer=document.querySelector(".living-simulator-page .simulator-disclaimer");if(simulatorDisclaimer)simulatorDisclaimer.textContent=en?"This is an illustrative interactive concept, not an architectural plan or an actual photo of the property.":"التصميم المعروض تصوّر تفاعلي توضيحي، وليس مخططًا هندسيًا أو صورة فعلية للعقار.";
 const offerDisclaimer=document.querySelector(".smart-offer-page .simulator-disclaimer");if(offerDisclaimer)offerDisclaimer.textContent=en?"Submitting an offer does not mean it is accepted or that a transaction is complete. The ORVANA team will review it and contact you.":"إرسال العرض لا يعني قبوله أو إتمام صفقة. سيقوم فريق ORVANA بمراجعته والتواصل معك.";
}
function updateSimulatorControls(){
 const scene=document.querySelector("#livingSimulatorScene");if(!scene)return;
 scene.dataset.room=simulatorRoom;scene.dataset.palette=simulatorPalette;
 document.querySelectorAll("[data-sim-room]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.simRoom===simulatorRoom)));
 document.querySelectorAll("[data-sim-palette]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.simPalette===simulatorPalette)));
 document.querySelectorAll("[data-sim-room-scope]").forEach(el=>{el.hidden=el.dataset.simRoomScope!==simulatorRoom;});
 document.querySelectorAll("[data-sim-furniture]").forEach(b=>{const item=scene.querySelector('[data-furniture="'+b.dataset.simFurniture+'"]');b.setAttribute("aria-pressed",String(!!item&&!item.hidden));});
}
function openLivingSimulator(property){
 if(!property)return;simulatorPropertyId=property.id;simulatorRoom="living";simulatorPalette="sand";
 const scene=document.querySelector("#livingSimulatorScene");if(scene)scene.querySelectorAll("[data-furniture]").forEach(el=>{el.hidden=false;});
 applyFeatureLanguage();
 const context=document.querySelector("#livingSimulatorProperty");if(context)context.textContent=(language==="ar"?"تصور افتراضي لعقار: ":"Virtual concept for: ")+(property.title||"")+" · "+(property.location_text||"");
 updateSimulatorControls();openServicePage("livingSimulatorPage");
}
function openSmartOffer(property){
 if(!property)return;offerPropertyId=property.id;
 const form=document.querySelector("#smartOfferForm");if(form){form.reset();form.elements.property_id.value=property.id;form.elements.deal_type.value=property.deal_type;}
 applyFeatureLanguage();
 const context=document.querySelector("#smartOfferProperty");if(context)context.textContent=(property.title||"")+(property.location_text?" · "+property.location_text:"")+" · "+formatPrice(property.price,property.currency,property.deal_type);
 const message=document.querySelector("#smartOfferMessage");if(message)message.textContent="";
 openServicePage("smartOfferPage");
}
function closeFeaturePage(propertyId){
 document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=true);
 document.body.classList.remove("form-page-open");
 if(location.hash==="#livingSimulatorPage"||location.hash==="#smartOfferPage")history.replaceState(null,"",location.pathname+location.search);
 if(propertyId)openPropertyDialog(propertyId);
 else document.querySelector("#listings")?.scrollIntoView({behavior:"smooth",block:"start"});
}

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

function animateIntro(){
 document.querySelectorAll("[data-fall-text]").forEach(el=>{
  const content=el.textContent.trim();el.textContent="";
  if(language==="en"){
   Array.from(content).forEach((character,i)=>{
    if(/\s/.test(character)){el.append(document.createTextNode(character));return;}
    const span=document.createElement("span");span.className="fall-unit";span.textContent=character;
    span.style.setProperty("--fall-delay",(i*32)+"ms");el.append(span);
   });
  }else{
   const words=content.split(/\s+/);
   words.forEach((word,i)=>{
    const span=document.createElement("span");span.className="fall-unit";span.textContent=word;
    span.style.setProperty("--fall-delay",(i*85)+"ms");el.append(span);
    if(i<words.length-1)el.append(document.createTextNode(" "));
   });
  }
 });
}
function formatPrice(price,currency="EGP",deal="sale"){
 const d=dictionaries[language];if(price===null||price===undefined)return d.priceContact;
 const n=new Intl.NumberFormat(language==="ar"?"ar-EG":"en-US",{maximumFractionDigits:0}).format(Number(price));
 return currency==="EGP"?n+" "+d.currency+(deal==="rent"?d.monthly:""):n+" "+currency;
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function persistFavorites(){try{localStorage.setItem("orvana-favorites",JSON.stringify([...favorites]))}catch{}}
function updateClientTools(){
 const count=document.querySelector("#favoritesCount");if(count)count.textContent=String(favorites.size);
 if(favoritesToggle){favoritesToggle.setAttribute("aria-pressed",String(favoritesOnly));favoritesToggle.innerHTML=(language==="ar"?"عرض المفضلة":"Show favorites")+" <span id=\"favoritesCount\">"+favorites.size+"</span>";}
 const dock=document.querySelector("#compareDock"),open=document.querySelector("#openCompare"),compareCount=document.querySelector("#compareServiceCount");
 if(dock)dock.hidden=true;
 if(open){open.disabled=false;open.setAttribute("aria-disabled","false");}
 if(compareCount)compareCount.textContent=language==="ar"?(compareIds.length?("تم اختيار "+compareIds.length+" من 3 عقارات"):"اختار عقارين على الأقل"):(compareIds.length?(compareIds.length+" of 3 selected"):"Select at least 2 properties");
}
function toggleFavorite(id){
 if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 persistFavorites();updateClientTools();renderListings();
 if(activePropertyId===id){const b=document.querySelector("#dialogFavorite");if(b)b.textContent=favorites.has(id)?"إزالة من المفضلة":"أضف للمفضلة";}
}
function toggleCompare(id){
 if(compareIds.includes(id))compareIds=compareIds.filter(x=>x!==id);
 else if(compareIds.length<3)compareIds.push(id);
 updateClientTools();renderListings();
 const b=document.querySelector("#dialogCompare");if(b&&activePropertyId===id)b.textContent=compareIds.includes(id)?"إزالة من المقارنة":"أضف للمقارنة";
}
function showPropertyMap(p){
 const panel=document.querySelector("#mapPanel"),frame=document.querySelector("#propertyMapFrame"),title=document.querySelector("#mapPropertyTitle");
 if(!p||!panel||!frame)return;
 title.textContent=(p.title||"العقار")+" · "+(p.location_text||"");
 frame.src="https://maps.google.com/maps?output=embed&q="+encodeURIComponent((p.title||"")+" "+(p.location_text||""))+"&output=embed";
 panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"center"});
}
function renderCompare(){
 const chosen=compareIds.map(id=>properties.find(p=>p.id===id)).filter(Boolean);if(chosen.length<2)return;
 const rows=[["الموقع",p=>p.location_text||"—"],["نوع العقار",p=>dictionaries[language][p.property_type]||p.property_type||"—"],["نوع العملية",p=>dictionaries[language][p.deal_type]||p.deal_type||"—"],["السعر",p=>formatPrice(p.price,p.currency,p.deal_type)],["المساحة",p=>p.area_sqm?Number(p.area_sqm)+" "+dictionaries[language].sqm:"—"],["الغرف",p=>p.bedrooms!==null&&p.bedrooms!==undefined?Number(p.bedrooms)+" "+dictionaries[language].rooms:"—"],["الحمامات",p=>p.bathrooms??"—"]];
 const table='<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>البيان</th>'+chosen.map(p=>'<th>'+escapeHtml(p.title)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(([label,get])=>'<tr><th>'+label+'</th>'+chosen.map(p=>'<td>'+escapeHtml(get(p))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const target=document.querySelector("#comparisonPageTable");if(target)target.innerHTML=table;
 openComparisonPage();
}


function experiencePropertyCard(p,compact=false){
 const d=dictionaries[language];
 return '<article class="experience-property-card'+(compact?' compact':'')+'"><button class="experience-property-open" type="button" data-property-details="'+escapeHtml(p.id)+'"><span class="experience-property-image">'+(p.cover_key?'<img loading="lazy" src="'+escapeHtml(p.cover_key)+'" alt="'+escapeHtml(p.title)+'">':'')+'</span><span class="experience-property-copy"><strong>'+escapeHtml(p.title||"")+'</strong><b>'+formatPrice(p.price,p.currency,p.deal_type)+'</b><small>'+escapeHtml(p.location_text||"—")+' · '+(p.area_sqm?Number(p.area_sqm)+" "+d.sqm:"—")+'</small></span></button><button class="experience-save-button '+(favorites.has(p.id)?'is-active':'')+'" type="button" data-favorite="'+escapeHtml(p.id)+'" aria-label="'+(language==="ar"?"حفظ العقار":"Save property")+'">'+(favorites.has(p.id)?"♥":"♡")+'</button></article>';
}
function renderFeaturedSpotlight(){
 const target=document.querySelector("#featuredPropertySpotlight");if(!target)return;
 const p=properties.find(item=>item.is_featured)||properties[0];
 if(!p){target.hidden=true;return;}
 target.hidden=false;
 target.innerHTML='<span class="featured-spotlight-label">'+(language==="ar"?"اختيار ORVANA المميز":"ORVANA FEATURED")+'</span><strong>'+escapeHtml(p.title||"")+'</strong><span>'+escapeHtml(p.location_text||"")+'</span><b>'+formatPrice(p.price,p.currency,p.deal_type)+'</b><button type="button" data-property-details="'+escapeHtml(p.id)+'">'+(language==="ar"?"استكشف العقار ←":"Explore property →")+'</button>';
}
function renderCollections(){
 const target=document.querySelector("#orvanaCollections");if(!target)return;
 const d=language==="ar"?{sale:"عقارات للبيع",rent:"عقارات للإيجار",apartment:"الشقق",villa:"الفيلات"}:{sale:"For sale",rent:"For rent",apartment:"Apartments",villa:"Villas"};
 const specs=[["deal","sale","sale"],["deal","rent","rent"],["type","apartment","apartment"],["type","villa","villa"]];
 target.innerHTML=specs.map(([kind,value,key])=>{const count=properties.filter(p=>p[kind==="deal"?"deal_type":"property_type"]===value).length;return '<button class="collection-tile" type="button" data-collection-kind="'+kind+'" data-collection-value="'+value+'" '+(!count?'disabled':'')+'><span class="collection-tile-index">0'+(specs.findIndex(x=>x[0]===kind&&x[1]===value)+1)+'</span><strong>'+d[key]+'</strong><span>'+(language==="ar"?count+" عقار متاح":" "+count+" available properties")+'</span><i aria-hidden="true">↗</i></button>';}).join("");
}
function renderDiscover(){
 const target=document.querySelector("#discoverStage");if(!target)return;
 if(!properties.length){target.innerHTML='<p class="saved-empty">'+(language==="ar"?"ستظهر تجربة الاستكشاف بمجرد توفر عقارات منشورة.":"Discover will appear when published properties are available.")+'</p>';return;}
 if(discoverIndex>=properties.length)discoverIndex=0;
 const p=properties[discoverIndex],next=(discoverIndex+1)%properties.length;
 target.innerHTML='<div class="discover-card"><div class="discover-card-image">'+(p.cover_key?'<img loading="lazy" src="'+escapeHtml(p.cover_key)+'" alt="'+escapeHtml(p.title)+'">':'')+'<span>'+(language==="ar"?"العقار":"PROPERTY")+' '+(discoverIndex+1)+' / '+properties.length+'</span></div><div class="discover-card-info"><p class="eyebrow">ORVANA DISCOVER</p><h3>'+escapeHtml(p.title||"")+'</h3><strong>'+formatPrice(p.price,p.currency,p.deal_type)+'</strong><p>'+escapeHtml(p.location_text||"")+' · '+(p.area_sqm?Number(p.area_sqm)+" "+dictionaries[language].sqm:"—")+'</p><div class="discover-actions"><button type="button" data-discover-action="skip">'+(language==="ar"?"التالي":"Next")+' ↗</button><button type="button" data-discover-action="save">'+(language==="ar"?"احفظ العقار":"Save property")+' '+(favorites.has(p.id)?"♥":"♡")+'</button><button type="button" data-property-details="'+escapeHtml(p.id)+'">'+(language==="ar"?"التفاصيل":"Details")+'</button></div></div></div><div class="discover-next-preview">'+(language==="ar"?"التالي في الاستكشاف: ":"Next to discover: ")+escapeHtml(properties[next].title||"")+'</div>';
}
let areaExplorerGeocodeRequest=0,areaExplorerCurrentLocation="";
function setAreaExplorerMapStatus(message){
 const status=document.querySelector("#areaExplorerMapStatus");
 if(status)status.textContent=message;
}
const areaExplorerKnownPlaces={
 "القاهرة":[30.0444,31.2357],"cairo":[30.0444,31.2357],
 "الجيزة":[30.0131,31.2089],"giza":[30.0131,31.2089],
 "الإسكندرية":[31.2001,29.9187],"اسكندرية":[31.2001,29.9187],"alexandria":[31.2001,29.9187],
 "دمنهور":[31.0341,30.4682],"damanhur":[31.0341,30.4682],
 "البحيرة":[30.8481,30.3436],"beheira":[30.8481,30.3436],
 "طنطا":[30.7865,31.0004],"tanta":[30.7865,31.0004],
 "المنصورة":[31.0409,31.3785],"mansoura":[31.0409,31.3785],
 "دمياط":[31.4175,31.8144],"damietta":[31.4175,31.8144],
 "بورسعيد":[31.2653,32.3019],"port said":[31.2653,32.3019],
 "الإسماعيلية":[30.5965,32.2715],"ismailia":[30.5965,32.2715],
 "السويس":[29.9668,32.5498],"suez":[29.9668,32.5498],
 "الفيوم":[29.3084,30.8428],"faiyum":[29.3084,30.8428],
 "بني سويف":[29.0661,31.0994],"beni suef":[29.0661,31.0994],
 "المنيا":[28.1099,30.7503],"minya":[28.1099,30.7503],
 "أسيوط":[27.1809,31.1837],"asyut":[27.1809,31.1837],
 "سوهاج":[26.5569,31.6948],"sohag":[26.5569,31.6948],
 "قنا":[26.1551,32.716],"qena":[26.1551,32.716],
 "الأقصر":[25.6872,32.6396],"luxor":[25.6872,32.6396],
 "أسوان":[24.0889,32.8998],"aswan":[24.0889,32.8998],
 "شرم الشيخ":[27.9158,34.3299],"sharm el sheikh":[27.9158,34.3299],
 "الغردقة":[27.2579,33.8116],"hurghada":[27.2579,33.8116]
};
async function findAreaExplorerCoordinates(location){
 const normalized=location.trim().toLowerCase().replace(/[،,]/g," ").replace(/\s+/g," ");
 if(areaExplorerKnownPlaces[normalized])return areaExplorerKnownPlaces[normalized];
 const partial=Object.keys(areaExplorerKnownPlaces).find(key=>normalized.includes(key));
 if(partial)return areaExplorerKnownPlaces[partial];
 const response=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(location+" Egypt")+"&count=10&language=ar&format=json");
 if(!response.ok)throw new Error("Geocoding service unavailable");
 const data=await response.json(),results=data.results||[];
 const egypt=results.find(item=>(item.country_code||"").toUpperCase()==="EG")||results[0];
 return egypt?[Number(egypt.latitude),Number(egypt.longitude)]:null;
}
function setEmbeddedAreaMap(point,location){
 const frame=document.querySelector("#areaExplorerMapFrame");
 if(!frame)return;
 const lat=point?point[0]:26.8206,lon=point?point[1]:30.8025;
 const latDelta=point?0.055:9.2,lonDelta=point?0.075:12.5;
 const bbox=[lon-lonDelta,lat-latDelta,lon+lonDelta,lat+latDelta].map(n=>n.toFixed(5)).join(",");
 const marker=point?"&marker="+encodeURIComponent(lat.toFixed(5)+","+lon.toFixed(5)):"";
 frame.src="https://maps.google.com/maps?q="+encodeURIComponent(lat+","+lon)+"&z="+(point?14:6)+"&t=k&hl="+(language==="ar"?"ar":"en")+"&output=embed";
 frame.title=location?(language==="ar"?"خريطة "+location:"Map of "+location):(language==="ar"?"خريطة مصر":"Map of Egypt");
}
async function showAreaExplorerLocation(location){
 const mapElement=document.querySelector("#areaExplorerMap");
 if(!mapElement||!location)return;
 areaExplorerCurrentLocation=location;
 const request=++areaExplorerGeocodeRequest;
 setAreaExplorerMapStatus(language==="ar"?"جارٍ تحديد "+location+" وعرضها داخل الخريطة...":"Locating "+location+" on the embedded map...");
 try{
  let point=null;
  try{point=await findAreaExplorerCoordinates(location);}catch(_){}
  if(request!==areaExplorerGeocodeRequest)return;
  if(!point){
   setEmbeddedAreaMap(null,location);
   setAreaExplorerMapStatus(language==="ar"?"الخريطة مفتوحة داخل الموقع، لكن لم نتمكن من تحديد المنطقة بدقة.":"The embedded map is open, but this area could not be pinpointed.");
   return;
  }
  setEmbeddedAreaMap(point,location);
  setAreaExplorerMapStatus(language==="ar"?"الخريطة التفاعلية تعرض الآن: "+location:"Interactive map showing: "+location);
 }catch(error){
  if(request!==areaExplorerGeocodeRequest)return;
  setEmbeddedAreaMap(null,location);
  setAreaExplorerMapStatus(language==="ar"?"الخريطة مدمجة داخل الصفحة. يمكنك تحريكها وتكبيرها لاستكشاف المنطقة.":"The map is embedded in this page. Pan and zoom to explore.");
 }
}
function renderAreaExplorer(){
 const choices=document.querySelector("#areaExplorerChoices"),map=document.querySelector("#areaExplorerMap"),select=document.querySelector("#assistantLocation");
 if(!choices||!map)return;
 const locations=[...new Set(properties.map(p=>(p.location_text||"").trim()).filter(Boolean))];
 if(select){const old=select.value;select.innerHTML='<option value="">'+(language==="ar"?"كل المناطق":"All areas")+'</option>'+locations.map(x=>'<option value="'+escapeHtml(x)+'">'+escapeHtml(x)+'</option>').join("");if(locations.includes(old))select.value=old;}
 choices.innerHTML=locations.length?locations.map((location,i)=>'<button type="button" class="area-choice" data-area-location="'+escapeHtml(location)+'">'+escapeHtml(location)+'<span>'+(language==="ar"?"استكشف ←":"Explore →")+'</span></button>').join(""):'<p class="saved-empty">'+(language==="ar"?"ستظهر المناطق عند نشر العقارات.":"Areas will appear when properties are published.")+'</p>';
 if(locations.length&&(!areaExplorerCurrentLocation||!locations.includes(areaExplorerCurrentLocation)))showAreaExplorerLocation(locations[0]);
}
function renderSavedProperties(){
 const target=document.querySelector("#savedPropertiesGrid"),empty=document.querySelector("#savedEmpty");if(!target)return;
 const saved=properties.filter(p=>favorites.has(p.id));
 target.innerHTML=saved.map(p=>experiencePropertyCard(p,true)).join("");
 if(empty)empty.hidden=saved.length>0;
}
function renderAssistantResults(){
 const target=document.querySelector("#assistantResults"),status=document.querySelector("#assistantStatus");if(!target)return;
 const location=document.querySelector("#assistantLocation")?.value||"",type=document.querySelector("#assistantType")?.value||"",deal=document.querySelector("#assistantDeal")?.value||"";
 const matches=properties.filter(p=>(!location||p.location_text===location)&&(!type||p.property_type===type)&&(!deal||p.deal_type===deal));
 target.innerHTML=matches.slice(0,4).map(p=>experiencePropertyCard(p,true)).join("");
 if(status)status.textContent=matches.length?(language==="ar"?"لقينا "+matches.length+" عقار مطابق لتفضيلاتك.":"Found "+matches.length+" matching properties."):(language==="ar"?"مفيش تطابق كامل حاليًا. جرّب توسيع اختياراتك.":"No exact matches yet. Try broadening your preferences.");
}
function renderPropertyRadar(){
 const locationSelect=document.querySelector("#radarLocation"),typeSelect=document.querySelector("#radarType"),dealSelect=document.querySelector("#radarDeal"),budgetInput=document.querySelector("#radarBudget");
 const blips=document.querySelector("#radarBlips"),results=document.querySelector("#radarResults"),status=document.querySelector("#radarStatus");
 if(!blips||!results||!status)return;
 const en=language==="en";
 const putRadar=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
 putRadar("#propertyRadarTileTitle",en?"Property Radar":"رادار العقارات");
 putRadar("#propertyRadarTileIntro",en?"Explore live property matches on an interactive radar.":"اكتشف العقارات المطابقة لطلبك على رادار تفاعلي.");
 putRadar("#propertyRadarPageTitle",en?"Property Radar":"رادار العقارات");
 putRadar("#propertyRadar .experience-heading h2",en?"Your next address is within reach":"العقار المناسب على بُعد اختيار");
 putRadar("#propertyRadar .experience-heading>p",en?"Choose an area, budget and property type. The radar will surface the closest matches from ORVANA's live listings.":"حدد المنطقة والميزانية ونوع العقار. الرادار هيعرض لك العقارات المنشورة الأقرب لاختياراتك، مباشرة من قاعدة بيانات ORVANA.");
 putRadar("#radarLocationLabel",en?"Area":"المنطقة");
 putRadar("#radarTypeLabel",en?"Property type":"نوع العقار");
 putRadar("#radarDealLabel",en?"Purpose":"الغرض");
 putRadar("#radarBudgetLabel",en?"Maximum budget":"أقصى ميزانية");
 putRadar("#radarReset",en?"Reset filters":"إعادة ضبط");
 putRadar("#radarSideTitle",en?"Closest matches":"العقارات الأقرب لاختياراتك");
 putRadar("#propertyRadar .radar-side-panel>p:not(.eyebrow)",en?"Each signal represents a real published property. Signals closer to the center indicate a stronger match to your filters.":"كل نقطة تمثل عقارًا حقيقيًا منشورًا. كلما اقتربت النقطة من المركز زادت مطابقة العقار لفلاترك.");
 putRadar("#radarDisclaimer",en?"Match score is an estimate based on your selected filters. It is not a property valuation or a guarantee of availability.":"مؤشر المطابقة تقديري بناءً على الفلاتر التي اخترتها، ولا يمثل تقييمًا للعقار أو ضمانًا لتوفره.");
 if(budgetInput)budgetInput.placeholder=en?"No maximum":"بدون حد أقصى";
 if(typeSelect){const value=typeSelect.value;typeSelect.innerHTML='<option value="">'+(en?"All types":"كل الأنواع")+'</option>'+[['apartment',en?"Apartment":"شقة"],['villa',en?"Villa":"فيلا"],['commercial',en?"Commercial":"محل تجاري"],['land',en?"Land":"أرض"],['office',en?"Office":"مكتب"]].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join("");typeSelect.value=value;}
 if(dealSelect){const value=dealSelect.value;dealSelect.innerHTML='<option value="">'+(en?"Sale or rent":"بيع أو إيجار")+'</option><option value="sale">'+(en?"Sale":"بيع")+'</option><option value="rent">'+(en?"Rent":"إيجار")+'</option>';dealSelect.value=value;}
 const locations=[...new Set(properties.map(p=>(p.location_text||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,language==="ar"?"ar":"en"));
 if(locationSelect){const current=locationSelect.value;locationSelect.innerHTML='<option value="">'+(language==="ar"?"كل المناطق":"All areas")+'</option>'+locations.map(value=>'<option value="'+escapeHtml(value)+'">'+escapeHtml(value)+'</option>').join("");locationSelect.value=locations.includes(current)?current:"";}
 const selectedLocation=locationSelect?.value||"",selectedType=typeSelect?.value||"",selectedDeal=dealSelect?.value||"",budget=Number(budgetInput?.value||0);
 const ranked=properties.map(p=>{
  let score=58;
  if(selectedLocation)score+=(p.location_text||"").trim()===selectedLocation?24:-22;
  if(selectedType)score+=p.property_type===selectedType?13:-18;
  if(selectedDeal)score+=p.deal_type===selectedDeal?10:-14;
  if(budget)score+=Number(p.price||0)<=budget?12:-20;
  return {property:p,score:Math.max(8,Math.min(99,score))};
 }).filter(item=>(!selectedLocation||(item.property.location_text||"").trim()===selectedLocation)&&(!selectedType||item.property.property_type===selectedType)&&(!selectedDeal||item.property.deal_type===selectedDeal)&&(!budget||Number(item.property.price||0)<=budget))
 .sort((a,b)=>b.score-a.score);
 const shown=ranked.slice(0,10);
 status.textContent=language==="ar"?(shown.length?"تم رصد "+shown.length+" عقار مطابق من العقارات المنشورة.":"لا توجد إشارات مطابقة حاليًا. جرّب توسيع الفلاتر."):(shown.length?shown.length+" matching properties detected from live listings.":"No matching signals. Try broadening your filters.");
 blips.innerHTML=shown.map((item,index)=>{
  const angle=(-90+index*137.5)*Math.PI/180,radius=17+(100-item.score)*.32,x=50+Math.cos(angle)*radius,y=50+Math.sin(angle)*radius;
  return '<button type="button" class="radar-blip '+(index===0?"radar-blip-primary":"")+'" style="--blip-x:'+x.toFixed(2)+'%;--blip-y:'+y.toFixed(2)+'%" data-property-details="'+escapeHtml(item.property.id)+'" aria-label="'+escapeHtml(item.property.title)+' · '+item.score+'%"><span></span><small>'+item.score+'%</small></button>';
 }).join("");
 results.innerHTML=shown.map((item,index)=>{
  const p=item.property;
  return '<button type="button" class="radar-result" data-property-details="'+escapeHtml(p.id)+'"><span class="radar-result-index">'+String(index+1).padStart(2,"0")+'</span><span class="radar-result-copy"><strong>'+escapeHtml(p.title|| (language==="ar"?"عقار بدون عنوان":"Untitled property"))+'</strong><small>'+escapeHtml(p.location_text||"—")+' · '+(p.area_sqm?Number(p.area_sqm)+" "+(language==="ar"?"م²":"sqm"):"—")+'</small></span><span class="radar-result-score">'+item.score+'%</span></button>';
 }).join("");
 if(!shown.length)results.innerHTML='<p class="radar-empty">'+(language==="ar"?"العقارات المطابقة هتظهر هنا بمجرد توسيع الفلاتر.":"Matching properties will appear here when you broaden the filters.")+'</p>';
}
function renderPropertyRadar(){
 const locationSelect=document.querySelector("#radarLocation"),typeSelect=document.querySelector("#radarType"),dealSelect=document.querySelector("#radarDeal"),target=document.querySelector("#radarResults"),status=document.querySelector("#radarStatus"),count=document.querySelector("#radarResultCount");
 if(!target||!locationSelect)return;
 const oldLocation=locationSelect.value,locations=[...new Set(properties.map(p=>(p.location_text||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,language==="ar"?"ar":"en"));
 locationSelect.innerHTML='<option value="">'+(language==="ar"?"كل المناطق":"All areas")+'</option>'+locations.map(x=>'<option value="'+escapeHtml(x)+'">'+escapeHtml(x)+'</option>').join("");
 if(locations.includes(oldLocation))locationSelect.value=oldLocation;
 const location=locationSelect.value,type=typeSelect?.value||"",deal=dealSelect?.value||"",budget=Number(document.querySelector("#radarBudget")?.value||0),area=Number(document.querySelector("#radarArea")?.value||0);
 const matches=properties.filter(p=>(!location||p.location_text===location)&&(!type||p.property_type===type)&&(!deal||p.deal_type===deal)&&(!budget||!Number(p.price)||Number(p.price)<=budget)&&(!area||Number(p.area_sqm||0)>=area));
 if(count)count.textContent=String(matches.length).padStart(2,"0");
 target.innerHTML=matches.length?matches.map(p=>experiencePropertyCard(p,true)).join(""):'<div class="radar-empty"><span>⌁</span><strong>'+(language==="ar"?"الرادار لم يلتقط نتائج مطابقة":"No matching signals detected")+'</strong><p>'+(language==="ar"?"جرّب تغيير المنطقة أو توسيع الميزانية والمساحة.":"Try another area or broaden your budget and area.")+'</p></div>';
 if(status)status.textContent=language==="ar"?"تم فحص "+properties.length+" عقار منشور · "+matches.length+" نتيجة مطابقة":"Scanned "+properties.length+" published properties · "+matches.length+" matching results";
}
function renderExperienceSections(){
 renderFeaturedSpotlight();renderCollections();renderDiscover();renderAreaExplorer();renderSavedProperties();renderPropertyRadar();renderPropertyRadar();
}

function renderListings(){
 if(!grid)return;
 const d=dictionaries[language],q=(search?.value||"").trim().toLowerCase();
 const minPrice=Number(minPriceFilter?.value||0),maxPrice=Number(maxPriceFilter?.value||0),minArea=Number(minAreaFilter?.value||0),maxArea=Number(maxAreaFilter?.value||0),minBeds=Number(bedroomsFilter?.value||0);
 const rows=properties.filter(p=>(!q||(p.title+" "+p.location_text).toLowerCase().includes(q))&&(!typeFilter?.value||p.property_type===typeFilter.value)&&(!dealFilter?.value||p.deal_type===dealFilter.value)&&(!minPrice||Number(p.price||0)>=minPrice)&&(!maxPrice||Number(p.price||0)<=maxPrice)&&(!minArea||Number(p.area_sqm||0)>=minArea)&&(!maxArea||Number(p.area_sqm||0)<=maxArea)&&(!minBeds||Number(p.bedrooms||0)>=minBeds)&&(!favoritesOnly||favorites.has(p.id)));
 visibleProperties=rows;
 const shown=rows.slice(0,listingLimit);
 grid.innerHTML=shown.map(p=>'<article class="property-card"><div class="property-card-tools"><button type="button" data-favorite="'+escapeHtml(p.id)+'" class="'+(favorites.has(p.id)?'is-active':'')+'" aria-label="المفضلة" aria-pressed="'+favorites.has(p.id)+'">'+(favorites.has(p.id)?'♥':'♡')+'</button></div><button class="property-card-open" type="button" data-property-details="'+escapeHtml(p.id)+'" aria-label="'+(language==="ar"?"فتح تفاصيل ":"Open property ")+escapeHtml(p.title)+'"><div class="property-art">'+(p.cover_key?'<img loading="lazy" src="'+escapeHtml(p.cover_key)+'" alt="'+escapeHtml(p.title)+'">':'')+'<div class="property-card-deal-badge">'+(language==="ar"?(p.deal_type==="rent"?"إيجار":"بيع"):(p.deal_type==="rent"?"RENT":"SALE"))+'</div><div class="property-card-overlay"><strong class="property-price">'+formatPrice(p.price,p.currency,p.deal_type)+'</strong><div class="property-card-highlights"><span><small>'+(language==="ar"?"الموقع":"Location")+'</small><b>'+escapeHtml(p.location_text||"—")+'</b></span><span><small>'+(language==="ar"?"المساحة":"Area")+'</small><b>'+(p.area_sqm?Number(p.area_sqm)+" "+d.sqm:"—")+'</b></span></div></div></div></button>'+(p.id===shown[0]?.id&&!(()=>{try{return localStorage.getItem("orvanaListingSwipeHintDismissed")==="1"}catch(_){return false}})()?'<div class="listing-swipe-hint" role="status"><span class="listing-hint-arrows" aria-hidden="true">←</span><span>'+(language==="ar"?"اسحب للشمال لاستكشاف العقارات":"Swipe left to explore properties")+'</span><button type="button" data-listing-hint-dismiss>OK</button></div>':'')+'</article>').join("");
 const empty=document.querySelector("#emptyState");if(empty)empty.hidden=rows.length>0;
 const pagination=document.querySelector("#listingPagination"),more=document.querySelector("#loadMoreProperties"),count=document.querySelector("#listingCount");
 if(pagination)pagination.hidden=rows.length<=listingLimit;
 if(more)more.textContent=d.loadMore;
 if(count)count.textContent=d.showing+" "+Math.min(listingLimit,rows.length)+" "+d.of+" "+rows.length;
 const propertySelect=document.querySelector("#leadProperty");if(propertySelect){const selected=propertySelect.value;propertySelect.innerHTML='<option value="">'+(language==="ar"?"اختر العقار":"Choose a property")+'</option>'+properties.map(p=>'<option value="'+escapeHtml(p.id)+'">'+escapeHtml(p.title)+'</option>').join("");propertySelect.value=selected;}
 renderExperienceSections();
}
async function loadProperties(){try{const response=await fetch("/api/properties",{headers:{Accept:"application/json"}});if(!response.ok)throw new Error("properties_unavailable");const data=await response.json();properties=Array.isArray(data.properties)?data.properties:[];}catch(error){properties=[];console.warn("Property listings could not be loaded.",error);}renderListings();}
[search,typeFilter,dealFilter,minPriceFilter,maxPriceFilter,minAreaFilter,maxAreaFilter,bedroomsFilter].forEach(el=>el?.addEventListener("input",()=>{listingLimit=6;renderListings();}));
[document.querySelector("#radarLocation"),document.querySelector("#radarType"),document.querySelector("#radarDeal"),document.querySelector("#radarBudget")].forEach(el=>el?.addEventListener("input",renderPropertyRadar));
document.querySelector("#radarReset")?.addEventListener("click",()=>{["#radarLocation","#radarType","#radarDeal","#radarBudget"].forEach(selector=>{const field=document.querySelector(selector);if(field)field.value="";});renderPropertyRadar();});

favoritesToggle?.addEventListener("click",()=>{favoritesOnly=!favoritesOnly;listingLimit=6;updateClientTools();renderListings();});
document.querySelector("#clearFilters")?.addEventListener("click",()=>{[search,typeFilter,dealFilter,minPriceFilter,maxPriceFilter,minAreaFilter,maxAreaFilter,bedroomsFilter].forEach(el=>{if(el)el.value=""});favoritesOnly=false;listingLimit=6;updateClientTools();renderListings();});
document.querySelector("#closeMapPanel")?.addEventListener("click",()=>{const p=document.querySelector("#mapPanel");p.hidden=true;document.querySelector("#propertyMapFrame").src="about:blank";});
document.querySelector("#clearCompare")?.addEventListener("click",()=>{compareIds=[];updateClientTools();renderListings();});
document.querySelector("#openCompare")?.addEventListener("click",()=>{if(compareIds.length<2){const status=document.querySelector("#compareServiceCount");if(status)status.textContent="اختار عقارين على الأقل من قائمة العقارات أولاً";document.querySelector("#listings")?.scrollIntoView({behavior:"smooth",block:"start"});return;}renderCompare();});

["#radarLocation","#radarType","#radarDeal","#radarBudget","#radarArea"].forEach(selector=>document.querySelector(selector)?.addEventListener("input",renderPropertyRadar));
 document.querySelector("#radarReset")?.addEventListener("click",()=>{["#radarLocation","#radarType","#radarDeal","#radarBudget","#radarArea"].forEach(selector=>{const el=document.querySelector(selector);if(el)el.value="";});renderPropertyRadar();});
 document.querySelector("#loadMoreProperties")?.addEventListener("click",()=>{listingLimit+=6;renderListings();});
 document.querySelector("#listingCarouselPrev")?.addEventListener("click",()=>{const direction=document.documentElement.dir==="rtl"?-1:1;grid.scrollBy({left:direction*-Math.max(260,grid.clientWidth*.82),behavior:"smooth"});});
 document.querySelector("#listingCarouselNext")?.addEventListener("click",()=>{const direction=document.documentElement.dir==="rtl"?-1:1;grid.scrollBy({left:direction*Math.max(260,grid.clientWidth*.82),behavior:"smooth"});});
 grid?.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const direction=e.key==="ArrowRight"?1:-1;const rtl=document.documentElement.dir==="rtl";grid.scrollBy({left:direction*(rtl?-1:1)*Math.max(260,grid.clientWidth*.82),behavior:"smooth"});}});
document.addEventListener("click",e=>{
 const link=e.target.closest("[data-inquiry-property]");if(link){const select=document.querySelector("#leadProperty");if(select)select.value=link.dataset.inquiryProperty;}
 const fav=e.target.closest("[data-favorite]");if(fav){e.preventDefault();e.stopPropagation();toggleFavorite(fav.dataset.favorite);return;}
 const cmp=e.target.closest("[data-compare]");if(cmp){e.preventDefault();e.stopPropagation();toggleCompare(cmp.dataset.compare);return;}
 const map=e.target.closest("[data-map-property]");if(map){e.preventDefault();showPropertyMap(properties.find(p=>p.id===map.dataset.mapProperty));return;}
 const dialogMap=e.target.closest("[data-dialog-map]");if(dialogMap){const property=properties.find(p=>p.id===dialogMap.dataset.dialogMap);closePropertyDialog();showPropertyMap(property);return;}
 if(e.target.closest("#dialogFavorite")&&activePropertyId){toggleFavorite(activePropertyId);return;}
 if(e.target.closest("#dialogCompare")&&activePropertyId){toggleCompare(activePropertyId);return;}
 if(e.target.closest("#dialogSimulator")&&activePropertyId){const p=properties.find(item=>item.id===activePropertyId);openLivingSimulator(p);closePropertyDialog();return;}
 if(e.target.closest("#dialogSmartOffer")&&activePropertyId){const p=properties.find(item=>item.id===activePropertyId);openSmartOffer(p);closePropertyDialog();return;}
});

document.addEventListener("click",event=>{
 const collection=event.target.closest("[data-collection-kind]");
 if(collection){const kind=collection.dataset.collectionKind,value=collection.dataset.collectionValue;if(kind==="deal"){dealFilter.value=value;typeFilter.value="";}else{typeFilter.value=value;dealFilter.value="";}favoritesOnly=false;listingLimit=6;updateClientTools();renderListings();document.querySelector("#listings")?.scrollIntoView({behavior:"smooth",block:"start"});return;}
 const area=event.target.closest("[data-area-location]");
 if(area){const location=area.dataset.areaLocation;showAreaExplorerLocation(location);const q=document.querySelector("#searchInput");if(q)q.value=location;favoritesOnly=false;listingLimit=6;renderListings();document.querySelector("#listings")?.scrollIntoView({behavior:"smooth",block:"start"});return;}
 const discover=event.target.closest("[data-discover-action]");
 if(discover){const current=properties[discoverIndex];if(discover.dataset.discoverAction==="save"&&current&&!favorites.has(current.id)){favorites.add(current.id);persistFavorites();updateClientTools();}discoverIndex=(discoverIndex+1)%Math.max(properties.length,1);renderExperienceSections();return;}
});
document.querySelector("#assistantFind")?.addEventListener("click",renderAssistantResults);

const discoverStage=document.querySelector("#discoverStage");
discoverStage?.addEventListener("touchstart",event=>{discoverSwipeStart=event.touches?.[0]?.clientX??null;},{passive:true});
discoverStage?.addEventListener("touchend",event=>{
 if(discoverSwipeStart===null)return;
 const end=event.changedTouches?.[0]?.clientX??discoverSwipeStart,delta=end-discoverSwipeStart;discoverSwipeStart=null;
 if(Math.abs(delta)<55)return;
 discoverSwipeMoved=true;discoverIndex=(discoverIndex+(delta<0?1:-1)+properties.length)%properties.length;renderDiscover();
 setTimeout(()=>{discoverSwipeMoved=false;},350);
},{passive:true});
discoverStage?.addEventListener("click",event=>{if(discoverSwipeMoved){event.preventDefault();event.stopPropagation();discoverSwipeMoved=false;}},true);


function getPropertyMedia(p){
 const media=Array.isArray(p.media)?p.media.filter(item=>item&&item.url):[];
 if(media.length)return media;
 return p.cover_key?[{url:p.cover_key,media_type:"image",alt_text:p.title}]:[];
}
function renderPropertyGallery(p){
 const gallery=document.querySelector("#dialogGallery"),media=getPropertyMedia(p),d=dictionaries[language];
 if(!gallery)return;
 if(!media.length){gallery.innerHTML='<div class="property-dialog-placeholder"></div>';return;}
 const item=media[activeMediaIndex]||media[0];
 const visual=item.media_type==="video"
  ?'<video controls playsinline preload="metadata" src="'+escapeHtml(item.url)+'"></video>'
  :'<img src="'+escapeHtml(item.url)+'" alt="'+escapeHtml(item.alt_text||p.title)+'">';
 gallery.innerHTML='<div class="property-gallery-stage'+(activePropertyNightMode?' is-night':'')+'">'+visual+
  '<span class="property-gallery-night-status" aria-live="polite">'+(activePropertyNightMode?'NIGHT MODE':'DAY MODE')+'</span>'+
  '<div class="property-gallery-night-vignette" aria-hidden="true"></div><div class="property-gallery-night-glow" aria-hidden="true"></div>'+
  (media.length>1?'<button class="gallery-arrow gallery-prev" type="button" data-gallery-step="-1" aria-label="'+d.previous+'">‹</button><button class="gallery-arrow gallery-next" type="button" data-gallery-step="1" aria-label="'+d.next+'">›</button><span class="gallery-counter">'+(activeMediaIndex+1)+' / '+media.length+'</span>':'')+
  '</div><button class="property-gallery-night-toggle" type="button" data-property-night-toggle aria-pressed="'+activePropertyNightMode+'">'+(activePropertyNightMode?(language==="ar"?"وضع النهار":"Day mode"):(language==="ar"?"شغّل الإضاءة · وضع الليل":"Turn lights on · Night mode"))+'</button>';
}
function renderDialogPropertyNav(){
 const nav=document.querySelector("#dialogPropertyNav"),d=dictionaries[language];
 if(!nav)return;
 const index=visibleProperties.findIndex(item=>item.id===activePropertyId);
 const hasPrev=index>0,hasNext=index>=0&&index<visibleProperties.length-1;
 nav.innerHTML=(visibleProperties.length>1?'<button type="button" data-property-step="-1" '+(!hasPrev?'disabled':'')+'>'+d.propertyPrevious+'</button><button type="button" data-property-step="1" '+(!hasNext?'disabled':'')+'>'+d.propertyNext+'</button>':'');
}
function openPropertyDialog(id){
 const p=properties.find(item=>item.id===id);if(!p)return;
 activePropertyId=p.id;activeMediaIndex=0;activePropertyNightMode=false;
 const dialog=document.querySelector("#propertyDialog"),d=dictionaries[language];
 document.querySelector("#dialogTitle").textContent=p.title||"";
 document.querySelector("#dialogLocation").textContent=p.location_text||"";
 document.querySelector("#dialogDeal").textContent=d[p.deal_type]||"";
 document.querySelector("#dialogDescription").textContent=p.description||(language==="ar"?"تواصل مع فريق ORVANA لمعرفة المزيد من التفاصيل.":"Contact ORVANA for more details.");
 const metaRows=[["المساحة",p.area_sqm?Number(p.area_sqm)+" "+d.sqm:null],["عدد الغرف",p.bedrooms!==null&&p.bedrooms!==undefined?Number(p.bedrooms)+" "+d.rooms:null],["عدد الحمامات",p.bathrooms!==null&&p.bathrooms!==undefined?Number(p.bathrooms)+(language==="ar"?" حمام":" baths"):null],["نوع العقار",d[p.property_type]||p.property_type],["السعر",formatPrice(p.price,p.currency,p.deal_type)]].filter(x=>x[1]!==null&&x[1]!==undefined);
 document.querySelector("#dialogMeta").innerHTML=metaRows.map(([label,value])=>'<div class="property-meta-tile"><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>').join("");
 const floorSection=document.querySelector("#interactiveFloorPlan"),floorMap=document.querySelector("#floorPlanMap"),floorInfo=document.querySelector("#floorPlanRoomInfo"),floorPlan=p.floor_plan&&Array.isArray(p.floor_plan.rooms)?p.floor_plan:null;
 if(floorSection&&floorMap&&floorInfo){
  floorSection.hidden=!(floorPlan&&floorPlan.rooms.length);
  if(floorPlan&&floorPlan.rooms.length){
   const rooms=floorPlan.rooms.filter(room=>room&&room.name);
   floorMap.innerHTML=rooms.map((room,index)=>{const x=Math.max(0,Math.min(88,Number(room.x??(index%2)*50))),y=Math.max(0,Math.min(88,Number(room.y??Math.floor(index/2)*45))),w=Math.max(12,Math.min(100-x,Number(room.width??48))),h=Math.max(12,Math.min(100-y,Number(room.height??42)));return '<button type="button" class="floor-plan-room" data-floor-room="'+index+'" style="--room-x:'+x+'%;--room-y:'+y+'%;--room-w:'+w+'%;--room-h:'+h+'%"><span>'+escapeHtml(room.name)+'</span>'+(room.area_sqm?'<small>'+escapeHtml(String(room.area_sqm))+' م²</small>':'')+'</button>';}).join("");
   const showRoom=index=>{const room=rooms[index];if(!room)return;floorMap.querySelectorAll(".floor-plan-room").forEach((button,i)=>button.classList.toggle("active",i===index));floorInfo.innerHTML=(room.image_url?'<img src="'+escapeHtml(room.image_url)+'" alt="'+escapeHtml(room.name)+'" loading="lazy">':'<div class="floor-room-no-image">ORVANA</div>')+'<h4>'+escapeHtml(room.name)+'</h4>'+(room.area_sqm?'<strong>'+escapeHtml(String(room.area_sqm))+' م²</strong>':'')+(room.details?'<p>'+escapeHtml(room.details)+'</p>':'');};
   floorMap.querySelectorAll("[data-floor-room]").forEach(button=>button.addEventListener("click",()=>showRoom(Number(button.dataset.floorRoom))));
   showRoom(0);
  }else{floorMap.innerHTML="";floorInfo.innerHTML="<p>اختر غرفة من المخطط لعرض تفاصيلها.</p>";}
 }
 const mapAction=document.querySelector("#dialogMapAction");mapAction.innerHTML='<button type="button" class="tool-chip" data-dialog-map="'+escapeHtml(p.id)+'">عرض موقع العقار على الخريطة</button>';
 const tour=document.querySelector("#dialogTour"),videoMedia=getPropertyMedia(p).find(item=>item.media_type==="video");tour.hidden=!videoMedia;tour.innerHTML=videoMedia?'<h3>جولة بالفيديو داخل العقار</h3><video controls playsinline preload="metadata" src="'+escapeHtml(videoMedia.url)+'"></video>':"";
 const favButton=document.querySelector("#dialogFavorite");favButton.textContent=favorites.has(p.id)?"إزالة من المفضلة":"أضف للمفضلة";
 const compareButton=document.querySelector("#dialogCompare");compareButton.textContent=compareIds.includes(p.id)?"إزالة من المقارنة":"أضف للمقارنة";
 const bookingForm=document.querySelector("#viewingBookingForm");bookingForm.dataset.propertyId=p.id;bookingForm.reset();bookingForm.querySelector("[name=scheduled_at]").min=new Date(Date.now()-new Date().getTimezoneOffset()*60000+60*60*1000).toISOString().slice(0,16);bookingForm.querySelector(".booking-message").textContent="";

 renderPropertyGallery(p);renderDialogPropertyNav();
 const inquiry=document.querySelector("#dialogInquiry");inquiry.href="#inquiry";inquiry.textContent=language==="ar"?"استفسر عن العقار":"Ask about this property";
 document.querySelector(".property-dialog-close")?.setAttribute("aria-label",language==="ar"?"إغلاق":"Close");
 inquiry.onclick=()=>{const select=document.querySelector("#leadProperty");if(select)select.value=p.id;closePropertyDialog();};
 dialog.classList.add("open");dialog.setAttribute("aria-hidden","false");document.body.classList.add("dialog-open");
}
function stepGallery(direction){
 const p=properties.find(item=>item.id===activePropertyId);if(!p)return;
 const media=getPropertyMedia(p);if(media.length<2)return;
 activeMediaIndex=(activeMediaIndex+direction+media.length)%media.length;
 renderPropertyGallery(p);
}
function stepProperty(direction){
 const index=visibleProperties.findIndex(item=>item.id===activePropertyId),next=visibleProperties[index+direction];
 if(next)openPropertyDialog(next.id);
}
function closePropertyDialog(){const dialog=document.querySelector("#propertyDialog");if(!dialog)return;dialog.classList.remove("open");dialog.setAttribute("aria-hidden","true");document.body.classList.remove("dialog-open");dialog.querySelectorAll("video").forEach(video=>video.pause());activePropertyId=null;}
document.addEventListener("click",e=>{
 const open=e.target.closest("[data-property-details]");if(open){openPropertyDialog(open.dataset.propertyDetails);return;}
 const listingHintDismiss=e.target.closest("[data-listing-hint-dismiss]");if(listingHintDismiss){try{localStorage.setItem("orvanaListingSwipeHintDismissed","1");}catch(_){}listingHintDismiss.closest(".listing-swipe-hint")?.remove();return;}
 const nightToggle=e.target.closest("[data-property-night-toggle]");if(nightToggle){activePropertyNightMode=!activePropertyNightMode;const stage=document.querySelector("#dialogGallery .property-gallery-stage");if(stage){stage.classList.toggle("is-night",activePropertyNightMode);const status=stage.querySelector(".property-gallery-night-status");if(status)status.textContent=activePropertyNightMode?"NIGHT MODE":"DAY MODE";}nightToggle.setAttribute("aria-pressed",String(activePropertyNightMode));nightToggle.textContent=activePropertyNightMode?(language==="ar"?"وضع النهار":"Day mode"):(language==="ar"?"شغّل الإضاءة · وضع الليل":"Turn lights on · Night mode");return;}
 const galleryStep=e.target.closest("[data-gallery-step]");if(galleryStep){stepGallery(Number(galleryStep.dataset.galleryStep));return;}
 const propertyStep=e.target.closest("[data-property-step]");if(propertyStep&&!propertyStep.disabled){stepProperty(Number(propertyStep.dataset.propertyStep));return;}
 if(e.target.closest("[data-close-property]"))closePropertyDialog();
});
let galleryTouchStartX=0;
document.querySelector("#dialogGallery")?.addEventListener("touchstart",e=>{galleryTouchStartX=e.changedTouches[0]?.clientX||0;},{passive:true});
document.querySelector("#dialogGallery")?.addEventListener("touchend",e=>{const endX=e.changedTouches[0]?.clientX||0,delta=endX-galleryTouchStartX;if(Math.abs(delta)>45)stepGallery(delta>0?-1:1);},{passive:true});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape")closePropertyDialog();
 if(!activePropertyId)return;
 if(e.key==="ArrowRight")stepGallery(1);
 if(e.key==="ArrowLeft")stepGallery(-1);
});
document.querySelector("#languageToggle")?.addEventListener("click",()=>applyLanguage(language==="ar"?"en":"ar"));
const headerSearchPanel=document.querySelector("#headerSearchPanel");
const headerSearchToggle=document.querySelector("#headerSearchToggle");
const headerSearchInput=document.querySelector("#headerSearchInput");
function setHeaderSearchOpen(open){
 if(!headerSearchPanel||!headerSearchToggle)return;
 headerSearchPanel.hidden=!open;
 headerSearchToggle.setAttribute("aria-expanded",String(open));
 if(open){if(search&&headerSearchInput)headerSearchInput.value=search.value;setTimeout(()=>headerSearchInput?.focus(),0);}
}
headerSearchToggle?.addEventListener("click",()=>setHeaderSearchOpen(headerSearchPanel?.hidden??true));
document.querySelector("#headerSearchClose")?.addEventListener("click",()=>setHeaderSearchOpen(false));
function submitHeaderSearch(){
 if(!headerSearchInput)return;
 if(search!==headerSearchInput)search.value=headerSearchInput.value;
 listingLimit=6;renderListings();
 setHeaderSearchOpen(false);
 document.querySelector("#listings")?.scrollIntoView({behavior:"smooth",block:"start"});
}
document.querySelector("#headerSearchSubmit")?.addEventListener("click",submitHeaderSearch);
headerSearchInput?.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();submitHeaderSearch();}});


document.addEventListener("click",event=>{
 if(!headerSearchPanel||headerSearchPanel.hidden)return;
 if(event.target.closest("#headerSearchPanel")||event.target.closest("#headerSearchToggle"))return;
 setHeaderSearchOpen(false);
});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&headerSearchPanel&&!headerSearchPanel.hidden)setHeaderSearchOpen(false);});
document.querySelector("#viewingBookingForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),message=form.querySelector(".booking-message"),data=Object.fromEntries(new FormData(form).entries());
 data.property_id=form.dataset.propertyId;data.consent=form.elements.consent.checked;data.scheduled_at=new Date(data.scheduled_at).toISOString();button.disabled=true;button.textContent=language==="ar"?"جارٍ إرسال طلب المعاينة...":"Sending viewing request...";
 try{
  const response=await fetch("/api/viewings",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
  const result=await response.json().catch(()=>({}));if(!response.ok){const errors={viewing_must_be_future:"اختار موعدًا في المستقبل.",viewing_slot_conflict:"الموعد ده غير متاح للعقار. اختار وقتًا آخر.",property_not_available:"العقار لم يعد متاحًا للمعاينة.",rate_limited:"تم إرسال طلبات كثيرة. حاول بعد قليل."};throw new Error(errors[result.error]||"تعذر إرسال طلب المعاينة. حاول مرة أخرى.");}
  message.textContent="تم استلام طلب المعاينة بنجاح. فريق ORVANA هيتواصل معاك لتأكيد الموعد.";form.reset();
 }catch(error){message.textContent=error.message||"تعذر إرسال الطلب.";}
 finally{button.disabled=false;button.textContent="إرسال طلب المعاينة";}
});
document.querySelector("#leadForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector("button"),message=form.querySelector("[role=status]");
 const payload=Object.fromEntries(new FormData(form).entries());button.disabled=true;button.textContent=dictionaries[language].leadSending;
 try{const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"lead_error");message.textContent=dictionaries[language].leadSent;form.reset();}
 catch{message.textContent=dictionaries[language].leadError;}
 finally{button.disabled=false;button.textContent=dictionaries[language].leadSubmit;}
});
document.querySelector("#smartOfferForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type="submit"]'),message=document.querySelector("#smartOfferMessage");
 const payload=Object.fromEntries(new FormData(form).entries());payload.consent=form.elements.consent.checked;
 button.disabled=true;button.textContent=language==="ar"?"جارٍ إرسال العرض...":"Sending offer...";
 if(message)message.textContent="";
 try{
  const response=await fetch("/api/offers",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"offer_submission_failed");
  if(message)message.textContent=language==="ar"?"تم إرسال عرضك بنجاح. فريق ORVANA هيراجعه ويتواصل معاك.":"Your offer was sent. The ORVANA team will review it and contact you.";
  form.reset();form.elements.property_id.value=offerPropertyId||"";const p=properties.find(item=>item.id===offerPropertyId);form.elements.deal_type.value=p?.deal_type||"";
 }catch(error){
  const errors={rate_limited:language==="ar"?"تم إرسال طلبات كتير. حاول مرة أخرى بعد قليل.":"Too many attempts. Please try again later.",property_unavailable:language==="ar"?"العقار لم يعد متاحًا لاستقبال العروض.":"This property is no longer accepting offers.",deal_type_mismatch:language==="ar"?"نوع العرض لا يتوافق مع العقار.":"Offer type does not match this property."};
  if(message)message.textContent=errors[error.message]||(language==="ar"?"تعذر إرسال العرض. حاول مرة أخرى.":"Could not send the offer. Please try again.");
 }finally{button.disabled=false;button.textContent=language==="ar"?"إرسال العرض للمراجعة":"Send offer for review";}
});
document.querySelector("#ownerForm")?.addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget,message=document.querySelector("#formMessage"),submit=form.querySelector('button[type="submit"]');
 const data=Object.fromEntries(new FormData(form).entries());data.authorization=form.elements.authorization.checked;
 submit.disabled=true;submit.textContent=dictionaries[language].sending;if(message)message.textContent="";
 try{const response=await fetch("/api/owner-submissions",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"submission_failed");
 if(message){message.dataset.messageKey="submitted";message.textContent=dictionaries[language].submitted;}form.reset();
 }catch(error){if(message){message.dataset.messageKey=error.message==="database_not_configured"?"dbMissing":"submitError";message.textContent=dictionaries[language][message.dataset.messageKey];}
 }finally{submit.disabled=false;submit.textContent=dictionaries[language].submit;}
});
let initialLanguage="ar";try{const saved=localStorage.getItem("orvana-pro-language");if(saved==="ar"||saved==="en")initialLanguage=saved}catch{}
applyLanguage(initialLanguage);updateClientTools();loadProperties();


function openComparisonPage(){
 const page=document.getElementById("comparisonPage");if(!page)return;
 document.querySelectorAll(".service-form-page").forEach(item=>{item.hidden=item!==page;});
 document.body.classList.add("form-page-open");
 history.pushState({orvanaService:"comparisonPage"},"","#comparisonPage");
 window.scrollTo({top:0,behavior:"auto"});
}
function closeComparisonPage(){
 document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=true);
 document.body.classList.remove("form-page-open");
 if(location.hash==="#comparisonPage")history.replaceState(null,"",location.pathname+location.search);
 document.querySelector("#inquiry")?.scrollIntoView({behavior:"smooth",block:"start"});
}
document.addEventListener("click",event=>{if(event.target.closest("[data-close-comparison]"))closeComparisonPage();});
document.addEventListener("click",event=>{
 if(event.target.closest("[data-close-simulator]")){closeFeaturePage(simulatorPropertyId);return;}
 if(event.target.closest("[data-close-smart-offer]")){closeFeaturePage(offerPropertyId);return;}
 const room=event.target.closest("[data-sim-room]");if(room){simulatorRoom=room.dataset.simRoom;updateSimulatorControls();return;}
 const palette=event.target.closest("[data-sim-palette]");if(palette){simulatorPalette=palette.dataset.simPalette;updateSimulatorControls();return;}
 const furniture=event.target.closest("[data-sim-furniture]");if(furniture){const scene=document.querySelector("#livingSimulatorScene"),item=scene?.querySelector('[data-furniture="'+furniture.dataset.simFurniture+'"]');if(item)item.hidden=!item.hidden;updateSimulatorControls();return;}
});
function openExperiencePage(pageId){
 const page=document.getElementById(pageId);
 if(!page)return;
 document.querySelectorAll(".experience-section").forEach(item=>item.classList.toggle("is-standalone-page",item===page));
 document.body.classList.add("form-page-open");
 history.pushState({orvanaExperience:pageId},"","#"+pageId);
 window.scrollTo({top:0,behavior:"auto"});
 if(pageId==="areaExplorer"){renderAreaExplorer();}if(pageId==="propertyRadar"){renderPropertyRadar();}
 if(pageId==="propertyRadar"){renderPropertyRadar();}
}
function closeExperiencePage(){
 document.querySelectorAll(".experience-section").forEach(item=>item.classList.remove("is-standalone-page"));
 document.body.classList.remove("form-page-open");
 if(["#discover","#areaExplorer","#smartAssistant","#propertyRadar","#collections","#saved"].includes(location.hash))history.replaceState(null,"",location.pathname+location.search);
 document.querySelector("#inquiry")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function openServicePage(pageId){
 const page=document.getElementById(pageId);
 if(!page)return;
 document.querySelectorAll(".service-form-page").forEach(item=>{item.hidden=item!==page;});
 document.body.classList.add("form-page-open");
 history.pushState({orvanaService:pageId},"","#"+pageId);
 window.scrollTo({top:0,behavior:"auto"});
 const firstInput=page.querySelector("input:not([tabindex='-1']),select,textarea");
 firstInput?.focus({preventScroll:true});
}
function closeServicePage(){
 document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=true);
 document.body.classList.remove("form-page-open");
 if(location.hash==="#leadPage"||location.hash==="#ownerPage")history.replaceState(null,"",location.pathname+location.search);
 document.querySelector("#inquiry")?.scrollIntoView({behavior:"smooth",block:"start"});
}
document.addEventListener("click",event=>{
 const experienceOpen=event.target.closest("[data-open-experience]");
 if(experienceOpen){openExperiencePage(experienceOpen.dataset.openExperience);return;}
 if(event.target.closest("[data-close-experience]")){closeExperiencePage();return;}
 const open=event.target.closest("[data-open-service]");
 if(open){openServicePage(open.dataset.openService);return;}
 if(event.target.closest("[data-close-service]"))closeServicePage();
});
window.addEventListener("popstate",()=>{
 const pageId=location.hash.slice(1);
 document.querySelectorAll(".experience-section").forEach(item=>item.classList.toggle("is-standalone-page",item.id===pageId));
 if(["leadPage","ownerPage","comparisonPage","livingSimulatorPage","smartOfferPage"].includes(pageId)){const page=document.getElementById(pageId);document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=item!==page);document.body.classList.add("form-page-open");}
 else{document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=true);if(!document.querySelector(".experience-section.is-standalone-page"))document.body.classList.remove("form-page-open");}
});
if(["#discover","#areaExplorer","#smartAssistant","#propertyRadar","#collections","#saved"].includes(location.hash)){const page=document.getElementById(location.hash.slice(1));page?.classList.add("is-standalone-page");document.body.classList.add("form-page-open");}
if(["#leadPage","#ownerPage","#comparisonPage"].includes(location.hash)){const page=document.getElementById(location.hash.slice(1));document.querySelectorAll(".service-form-page").forEach(item=>item.hidden=item!==page);document.body.classList.add("form-page-open");}
