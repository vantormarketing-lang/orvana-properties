/* ORVANA PRO interactive property experiences: Midnight Reveal + procedural 3D model */
(()=>{
 "use strict";
 const $=s=>document.querySelector(s);
 const state={properties:[],selectedId:"",renderer:null,scene:null,camera:null,root:null,roof:null,roofProgress:1,roofTarget:1,frame:0,drag:null,rotation:0,elevation:8.2,distance:13,resizeObserver:null,three:null};
 const isArabic=()=>document.documentElement.lang!=="en";
 const words=(ar,en)=>isArabic()?ar:en;
 const midnightStage=$("#midnightStage"),midnightImage=$("#midnightPropertyImage"),midnightSelect=$("#midnightPropertySelect"),midnightButton=$("#midnightRevealToggle"),midnightName=$("#midnightPropertyName"),midnightStatus=$("#midnightStageStatus");
 const architectureSelect=$("#architecturePropertySelect"),architectureStatus=$("#architectureViewerStatus"),architectureCanvas=$("#orvanaArchitectureCanvas"),roofButton=$("#architectureRoofToggle"),resetButton=$("#architectureReset");
 function selectedProperty(){return state.properties.find(p=>String(p.id)===String(state.selectedId))||state.properties[0]||null;}
 function updateMidnight(){
  const p=selectedProperty();
  if(p&&p.cover_key){midnightImage.src=p.cover_key;midnightImage.alt=p.title||words("صورة العقار المختار","Selected property");midnightImage.hidden=false;}
  else{midnightImage.removeAttribute("src");midnightImage.hidden=true;}
  midnightName.textContent=p?(p.title||words("عقار مختار","Selected property")):words("لا توجد صورة عقار منشورة بعد","No published property image yet");
  const dark=midnightStage.classList.contains("is-dark");
  midnightButton.innerHTML=(dark?words("شغّل الإضاءة","Turn the lights on"):words("أعد وضع الليل","Return to night mode"))+' <span aria-hidden="true">✦</span>';
  midnightStatus.textContent=dark?"NIGHT MODE":"LIGHTS ON";
 }
 function fillPropertySelects(){
  const p=selectedProperty();
  const options=state.properties.map(item=>'<option value="'+String(item.id).replace(/["&<>]/g,"")+'">'+String(item.title||"Property").replace(/[&<>"]/g,"")+(item.location_text?" · "+String(item.location_text).replace(/[&<>"]/g,""):"")+'</option>').join("");
  [midnightSelect,architectureSelect].forEach(select=>{if(!select)return;const previous=state.selectedId;select.innerHTML=options||'<option value="">'+words("لا توجد عقارات منشورة","No published properties")+'</option>';if(previous)select.value=previous;});
  if(p)state.selectedId=String(p.id);
  updateMidnight();updateArchitectureProperty();
 }
 function updateArchitectureProperty(){
  const p=selectedProperty(),label=$("#architecturePropertyContext");
  if(label)label.textContent=p?(p.title||"")+" · "+(p.location_text||""):"";
 }
 async function loadProperties(){
  try{const response=await fetch("/api/properties",{headers:{Accept:"application/json"}});if(!response.ok)throw new Error("properties unavailable");const data=await response.json();state.properties=Array.isArray(data.properties)?data.properties:[];}
  catch(error){state.properties=[];console.warn("ORVANA experiences: property data unavailable.",error);}
  fillPropertySelects();
 }
 function setNightMode(lit){midnightStage.classList.toggle("is-lit",lit);midnightStage.classList.toggle("is-dark",!lit);updateMidnight();}
 midnightButton?.addEventListener("click",()=>setNightMode(midnightStage.classList.contains("is-dark")));
 midnightSelect?.addEventListener("change",()=>{state.selectedId=midnightSelect.value;architectureSelect.value=state.selectedId;updateMidnight();updateArchitectureProperty();});
 architectureSelect?.addEventListener("change",()=>{state.selectedId=architectureSelect.value;midnightSelect.value=state.selectedId;updateMidnight();updateArchitectureProperty();});
 function box(T,parent,size,position,material){const mesh=new T.Mesh(new T.BoxGeometry(size[0],size[1],size[2]),material);mesh.position.set(position[0],position[1],position[2]);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function makeMaterial(T,color,roughness=.78,metalness=.02,transparent=false,opacity=1){return new T.MeshStandardMaterial({color,roughness,metalness,transparent,opacity});}
 function buildModel(T){
  const scene=new T.Scene();scene.background=new T.Color(0x100c09);scene.fog=new T.Fog(0x100c09,22,48);
  const camera=new T.PerspectiveCamera(42,1,.1,100);camera.position.set(9,8.2,10);camera.lookAt(0,1,0);
  const renderer=new T.WebGLRenderer({canvas:architectureCanvas,antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;
  const ambient=new T.HemisphereLight(0xffe2c3,0x24160f,2.0);scene.add(ambient);
  const key=new T.DirectionalLight(0xffd0a0,3.1);key.position.set(-6,12,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
  const fill=new T.PointLight(0xff8a38,22,22);fill.position.set(2,5,-2);scene.add(fill);
  const root=new T.Group();scene.add(root);
  const floor=makeMaterial(T,0x9c8067),wall=makeMaterial(T,0xe8d9c7),wallSide=makeMaterial(T,0xc6aa90),trim=makeMaterial(T,0x5a3825),glass=makeMaterial(T,0x91c6d2,.22,.12,true,.48),sofa=makeMaterial(T,0x6e4a3b),fabric=makeMaterial(T,0xc5a78d),wood=makeMaterial(T,0x704a31),tile=makeMaterial(T,0xd4c2ac),bath=makeMaterial(T,0x8ba5a2);
  box(T,root,[10,.22,7],[0,-.11,0],floor);
  // Exterior shell with an open front for a clear dollhouse cutaway.
  box(T,root,[.2,2.8,7],[-5,1.4,0],wallSide);box(T,root,[.2,2.8,7],[5,1.4,0],wallSide);
  box(T,root,[10,2.8,.2],[0,1.4,-3.5],wallSide);
  box(T,root,[2.7,2.8,.2],[-3.65,1.4,3.5],wallSide);box(T,root,[3.0,2.8,.2],[3.5,1.4,3.5],wallSide);
  // Interior partitions create living, bedroom and service zones.
  box(T,root,[.16,2.45,4.2],[0,1.22,-1.25],wall);
  box(T,root,[4.8,2.35,.15],[2.55,1.17,.55],wall);
  box(T,root,[.15,2.25,2.2],[-2.35,1.12,2.35],wall);
  // Window glazing and frames.
  box(T,root,[2.0,1.35,.08],[-2.3,1.75,-3.36],glass);box(T,root,[.08,1.5,2.0],[-4.86,1.75,-1.1],glass);
  box(T,root,[2.1,.08,.1],[-2.3,1.75,-3.28],trim);box(T,root,[.08,.08,2.1],[-4.78,1.75,-1.1],trim);
  // Living room rug, sofa and table.
  box(T,root,[3.3,.035,2.25],[-2.45,.025,.85],fabric);
  box(T,root,[2.25,.55,.72],[-2.45,.38,-.05],sofa);box(T,root,[2.25,.82,.18],[-2.45,.65,-.48],sofa);
  box(T,root,[.18,.38,.72],[-3.48,.42,-.05],sofa);box(T,root,[.18,.38,.72],[-1.42,.42,-.05],sofa);
  box(T,root,[1.25,.18,.78],[-2.35,.34,1.12],wood);box(T,root,[.08,.28,.08],[-2.88,.15,.82],trim);box(T,root,[.08,.28,.08],[-1.82,.15,.82],trim);
  // Bedroom bed and side tables.
  box(T,root,[2.25,.22,1.65],[2.55,.28,-2.05],wood);box(T,root,[2.18,.16,1.55],[2.55,.47,-2.05],fabric);
  box(T,root,[.95,.22,.25],[2.55,.66,-2.72],tile);
  box(T,root,[.45,.5,.45],[1.15,.3,-2.8],wood);box(T,root,[.45,.5,.45],[3.95,.3,-2.8],wood);
  // Service / kitchen counters.
  box(T,root,[2.5,.9,.58],[2.55,.48,1.75],bath);box(T,root,[.8,.92,.7],[4.25,.5,-1.4],wood);
  // Roof group is animated upward to reveal the cutaway.
  const roof=new T.Group();root.add(roof);
  const roofMat=makeMaterial(T,0x4b2c1c,.62,.08,true,1),roofEdge=makeMaterial(T,0xb67b4e,.55,.12,true,1);
  box(T,roof,[10.35,.2,7.35],[0,3.02,0],roofMat);
  box(T,roof,[10.5,.1,.12],[0,3.13,-3.65],roofEdge);box(T,roof,[10.5,.1,.12],[0,3.13,3.65],roofEdge);
  box(T,roof,[.12,.1,7.2],[-5.2,3.13,0],roofEdge);box(T,roof,[.12,.1,7.2],[5.2,3.13,0],roofEdge);
  const ground=box(T,scene,[200,.1,200],[0,-.34,0],makeMaterial(T,0x17100b));ground.receiveShadow=true;
  return {scene,camera,renderer,root,roof,roofMaterials:[roofMat,roofEdge]};
 }
 function resizeViewer(){
  if(!state.renderer||!architectureCanvas)return;const rect=architectureCanvas.getBoundingClientRect();const width=Math.max(1,rect.width),height=Math.max(1,rect.height);
  state.renderer.setSize(width,height,false);state.camera.aspect=width/height;state.camera.updateProjectionMatrix();
 }
 function startRender(){
  if(!state.renderer||state.frame)return;
  const draw=()=>{
   state.frame=requestAnimationFrame(draw);
   if(state.roof){state.roofProgress+=(state.roofTarget-state.roofProgress)*.075;if(Math.abs(state.roofTarget-state.roofProgress)<.004)state.roofProgress=state.roofTarget;state.roof.visible=state.roofProgress>.015;state.roof.position.y=(1-state.roofProgress)*3.5;if(state.roofMaterials)state.roofMaterials.forEach(m=>{m.opacity=state.roofProgress;m.needsUpdate=true;});}
   state.renderer.render(state.scene,state.camera);
  };draw();
 }
 function stopRender(){if(state.frame)cancelAnimationFrame(state.frame);state.frame=0;}
 async function initArchitecture3D(){
  if(!architectureCanvas)return;
  if(state.renderer){resizeViewer();startRender();return;}
  architectureStatus.textContent=words("جارٍ تحميل محرك العرض ثلاثي الأبعاد...","Loading the 3D renderer...");
  try{
   const T=await import("https://cdn.jsdelivr.net/npm/three@0.183.0/build/three.module.js");
   state.three=T;const built=buildModel(T);Object.assign(state,built);state.roofProgress=1;state.roofTarget=1;
   resizeViewer();state.resizeObserver=new ResizeObserver(resizeViewer);state.resizeObserver.observe(architectureCanvas.parentElement);
   architectureStatus.classList.add("is-hidden");roofButton.disabled=false;resetButton.disabled=false;updateRoofButton();startRender();
  }catch(error){
   console.error("ORVANA 3D viewer could not start.",error);
   architectureStatus.textContent=words("تعذر تشغيل العرض ثلاثي الأبعاد على هذا الجهاز. جرّب متصفحًا أحدث أو جهازًا يدعم WebGL.","The 3D viewer could not start on this device. Try an updated browser or a device with WebGL support.");
  }
 }
 function updateRoofButton(){if(roofButton)roofButton.textContent=state.roofTarget===1?words("اكشف التصميم الداخلي","Reveal the interior"):words("أظهر السقف","Show the roof");}
 roofButton?.addEventListener("click",()=>{if(!state.roof)return;state.roofTarget=state.roofTarget===1?0:1;if(state.roofTarget===1)state.roof.visible=true;updateRoofButton();});
 resetButton?.addEventListener("click",()=>{if(!state.camera||!state.root)return;state.rotation=0;state.elevation=8.2;state.distance=13;state.root.rotation.y=0;state.camera.position.set(9,8.2,10);state.camera.lookAt(0,1,0);state.roofTarget=1;updateRoofButton();});
 architectureCanvas?.addEventListener("pointerdown",event=>{state.drag={x:event.clientX,y:event.clientY};architectureCanvas.setPointerCapture?.(event.pointerId);});
 architectureCanvas?.addEventListener("pointermove",event=>{if(!state.drag||!state.root||!state.camera)return;const dx=event.clientX-state.drag.x,dy=event.clientY-state.drag.y;state.drag={x:event.clientX,y:event.clientY};state.rotation+=dx*.009;state.elevation=Math.max(4.2,Math.min(12.5,state.elevation+dy*.018));state.root.rotation.y=state.rotation;const len=state.distance;state.camera.position.set(Math.sin(state.rotation+Math.PI/4)*len,state.elevation,Math.cos(state.rotation+Math.PI/4)*len);state.camera.lookAt(0,1,0);});
 architectureCanvas?.addEventListener("pointerup",()=>state.drag=null);architectureCanvas?.addEventListener("pointercancel",()=>state.drag=null);
 architectureCanvas?.addEventListener("wheel",event=>{if(!state.camera)return;event.preventDefault();state.distance=Math.max(8,Math.min(22,state.distance+event.deltaY*.012));const angle=state.rotation+Math.PI/4;state.camera.position.set(Math.sin(angle)*state.distance,state.elevation,Math.cos(angle)*state.distance);state.camera.lookAt(0,1,0);},{passive:false});
 function applyLanguage(){
  const en=!isArabic();
  const set=(selector,value)=>{const el=$(selector);if(el)el.textContent=value;};
  set("#midnightTileTitle",en?"Midnight property reveal":"العقار بعد منتصف الليل");
  set("#midnightTileIntro",en?"Watch the property move from a quiet night scene to a fully illuminated view.":"شاهد الواجهة وهي تنتقل من هدوء الليل إلى إضاءة المشهد بالكامل.");
  set("#architectureTileTitle",en?"Explore the property in 3D":"استكشف العقار ثلاثي الأبعاد");
  set("#architectureTileIntro",en?"Enter an interactive architectural model and explore its layout from above.":"ادخل إلى نموذج معماري تفاعلي، ولفّه وشاهد توزيع المساحات من أعلى.");
  set("#midnightPageTitle",en?"Midnight property reveal":"العقار بعد منتصف الليل");
  set("#architecturePageTitle",en?"Explore the property from a new perspective":"استكشف العقار من منظور مختلف");
  set("#midnightReveal .experience-heading h2",en?"See the property in two scenes":"شاهد العقار في مشهدين");
  set("#midnightReveal .experience-heading>p",en?"Start in the quiet of night, then turn on the lights to reveal the property gradually.":"ابدأ من هدوء الليل، ثم شغّل الإضاءة لتظهر تفاصيل العقار تدريجيًا.");
  set("#architecture3d .experience-heading h2",en?"Step inside the design":"ادخل إلى التصميم");
  set("#architecture3d .experience-heading>p",en?"Drag the model, zoom in, and explore the layout from different angles.":"حرّك النموذج بإصبعك أو بالماوس، وقرّب وشاهد توزيع المساحات من زوايا مختلفة.");
  set("#midnightSelectLabel",en?"Property":"العقار");
  set("#architectureSelectLabel",en?"Property linked to this experience":"العقار المرتبط بالتجربة");
  set("#architectureViewerHint",en?"Drag to rotate · Pinch or scroll to zoom":"اسحب للدوران · قرّب بإصبعين أو بعجلة الماوس");
  set("#architectureDisclaimer",en?"This is an illustrative interactive architectural model, not an engineering plan or an exact representation of the selected property. The property's actual 3D model is needed for an accurate walkthrough.":"هذا نموذج معماري استرشادي تفاعلي للتجربة، وليس مخططًا هندسيًا أو تمثيلًا دقيقًا للعقار المختار. لعرض العقار الحقيقي نحتاج ملفه المعماري ثلاثي الأبعاد.");
  set("#midnightDisclaimer",en?"The experience uses the published property image; the lighting effect is cinematic and does not alter the original photo.":"يعتمد العرض على صورة العقار المنشورة؛ تأثير الإضاءة سينمائي بصري ولا يغيّر الصورة الأصلية.");
  set("#midnightStageStatus",midnightStage?.classList.contains("is-lit")?"LIGHTS ON":"NIGHT MODE");
  updateMidnight();updateRoofButton();
 }
 const languageObserver=new MutationObserver(applyLanguage);languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 document.addEventListener("click",event=>{
  const open=event.target.closest("[data-open-experience]");
  if(open){const id=open.dataset.openExperience;if(id==="architecture3d")setTimeout(initArchitecture3D,80);else stopRender();if(id==="midnightReveal")setTimeout(updateMidnight,30);}
  if(event.target.closest("[data-close-experience]"))setTimeout(stopRender,0);
 });
 window.addEventListener("popstate",()=>{if(location.hash!=="#architecture3d")stopRender();else setTimeout(initArchitecture3D,80);});
 if(location.hash==="#midnightReveal"||location.hash==="#architecture3d"){const page=$("#"+location.hash.slice(1));page?.classList.add("is-standalone-page");document.body.classList.add("form-page-open");if(location.hash==="#architecture3d")setTimeout(initArchitecture3D,100);}
 loadProperties();applyLanguage();
})();
