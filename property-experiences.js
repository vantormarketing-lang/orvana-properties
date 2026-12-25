/* ORVANA PRO interactive property experiences: Midnight Reveal + procedural 3D model */
(()=>{
 "use strict";
 const $=s=>document.querySelector(s);
 const state={properties:[],selectedId:"",renderer:null,scene:null,camera:null,root:null,roof:null,roofProgress:1,roofTarget:1,frame:0,drag:null,rotation:0,elevation:8.2,distance:13,resizeObserver:null,three:null,galleryGroup:null,galleryCards:[],galleryMode:"ring"};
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
  if(state.renderer)rebuildGallery();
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
  const scene=new T.Scene();scene.background=new T.Color(0x100c09);scene.fog=new T.Fog(0x100c09,24,58);
  const camera=new T.PerspectiveCamera(42,1,.1,120);camera.position.set(0,5.2,13);camera.lookAt(0,1.7,0);
  const renderer=new T.WebGLRenderer({canvas:architectureCanvas,antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;
  scene.add(new T.HemisphereLight(0xffe2c3,0x24160f,2.2));
  const key=new T.DirectionalLight(0xffd0a0,2.8);key.position.set(-7,12,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
  const fill=new T.PointLight(0xff8a38,18,24);fill.position.set(2,5,-2);scene.add(fill);
  const root=new T.Group();scene.add(root);
  const floorMat=makeMaterial(T,0x21160f,.72,.12),gold=makeMaterial(T,0xb97843,.42,.38),dark=makeMaterial(T,0x302017,.55,.18);
  const floor=new T.Mesh(new T.CircleGeometry(9.5,96),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.18;floor.receiveShadow=true;root.add(floor);
  const plinth=new T.Mesh(new T.CylinderGeometry(2.15,2.45,.28,72),dark);plinth.position.y=0;plinth.castShadow=true;root.add(plinth);
  const rim=new T.Mesh(new T.TorusGeometry(2.2,.035,10,96),gold);rim.rotation.x=Math.PI/2;rim.position.y=.16;root.add(rim);
  const center=new T.Mesh(new T.CylinderGeometry(.08,.08,1.9,24),gold);center.position.y=1.12;root.add(center);
  const galleryGroup=new T.Group();root.add(galleryGroup);
  return {scene,camera,renderer,root,galleryGroup};
 }
 function propertyImages(){
  const p=selectedProperty();if(!p)return [];
  const media=Array.isArray(p.media)?p.media:[];
  const images=media.filter(item=>item&&item.url&&String(item.media_type||"image").toLowerCase()!=="video").map(item=>({url:item.url,alt:item.alt_text||p.title||"Property photo"}));
  if(!images.length&&p.cover_key)images.push({url:p.cover_key,alt:p.title||"Property photo"});
  return images.slice(0,20);
 }
 function setGalleryLayout(){
  const count=state.galleryCards.length;if(!count)return;
  const radius=state.galleryMode==="ring"?5.7:7.0;
  state.galleryCards.forEach((card,index)=>{
   const angle=state.galleryMode==="ring"?(Math.PI*2*index/count):(count===1?0:(index/(count-1)-.5)*1.15);
   const x=state.galleryMode==="ring"?Math.sin(angle)*radius:(index-(count-1)/2)*4.25;
   const z=Math.cos(angle)*radius;
   card.position.set(x,2.05,z);card.rotation.y=angle;
  });
 }
 function rebuildGallery(){
  if(!state.three||!state.galleryGroup)return;
  const T=state.three,group=state.galleryGroup;
  while(group.children.length){
   const child=group.children[0];group.remove(child);
   child.traverse?.(node=>{node.geometry?.dispose?.();if(node.material){const mats=Array.isArray(node.material)?node.material:[node.material];mats.forEach(mat=>{mat.map?.dispose?.();mat.dispose?.();});}});
  }
  state.galleryCards=[];
  const images=propertyImages();
  images.forEach(item=>{
   const card=new T.Group();group.add(card);
   const frameMat=makeMaterial(T,0x8d542e,.38,.34),backMat=makeMaterial(T,0x1d1510,.65,.08);
   const frame=new T.Mesh(new T.BoxGeometry(4.15,2.72,.16),backMat);frame.castShadow=true;card.add(frame);
   const border=new T.Mesh(new T.BoxGeometry(4.02,2.59,.045),frameMat);border.position.z=.105;card.add(border);
   const photo=new T.Mesh(new T.PlaneGeometry(3.88,2.45),makeMaterial(T,0x49301f));photo.position.z=.14;card.add(photo);
   new T.TextureLoader().load(item.url,texture=>{texture.colorSpace=T.SRGBColorSpace;photo.material.dispose();photo.material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});},undefined,()=>{});
   const foot=new T.Mesh(new T.BoxGeometry(4.18,.07,.2),frameMat);foot.position.y=-1.38;foot.position.z=.02;card.add(foot);
   state.galleryCards.push(card);
  });
  setGalleryLayout();
  const noImages=!images.length;
  architectureStatus.textContent=noImages?words("لا توجد صور منشورة لهذا العقار حتى الآن. أضف صورًا من لوحة الإدارة لعرضها هنا.","No published photos for this property yet. Add property photos in the admin panel to display them here."):"";
  architectureStatus.classList.toggle("is-hidden",!noImages);
  const countLabel=$("#architectureImageCount");
  if(countLabel)countLabel.textContent=images.length?words(images.length+" صورة مرتبطة بالعقار",images.length+" property photos linked"):"";
 }
 function resizeViewer(){
  if(!state.renderer||!architectureCanvas)return;const rect=architectureCanvas.getBoundingClientRect();const width=Math.max(1,rect.width),height=Math.max(1,rect.height);
  state.renderer.setSize(width,height,false);state.camera.aspect=width/height;state.camera.updateProjectionMatrix();
 }
 function startRender(){
  if(!state.renderer||state.frame)return;
  const draw=()=>{
   state.frame=requestAnimationFrame(draw);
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
   state.three=T;const built=buildModel(T);Object.assign(state,built);
   resizeViewer();state.resizeObserver=new ResizeObserver(resizeViewer);state.resizeObserver.observe(architectureCanvas.parentElement);
   roofButton.disabled=false;resetButton.disabled=false;rebuildGallery();updateRoofButton();startRender();
  }catch(error){
   console.error("ORVANA 3D viewer could not start.",error);
   architectureStatus.textContent=words("تعذر تشغيل العرض ثلاثي الأبعاد على هذا الجهاز. جرّب متصفحًا أحدث أو جهازًا يدعم WebGL.","The 3D viewer could not start on this device. Try an updated browser or a device with WebGL support.");
  }
 }
 function updateRoofButton(){if(roofButton)roofButton.textContent=state.galleryMode==="ring"?words("عرض الصور أمامك","Show photos in front"):words("عرض الصور حولك","Surround with photos");}
 roofButton?.addEventListener("click",()=>{state.galleryMode=state.galleryMode==="ring"?"front":"ring";setGalleryLayout();updateRoofButton();});
 resetButton?.addEventListener("click",()=>{if(!state.camera||!state.root)return;state.rotation=0;state.elevation=5.2;state.distance=13;state.root.rotation.y=0;state.camera.position.set(0,5.2,13);state.camera.lookAt(0,1.7,0);state.galleryMode="ring";setGalleryLayout();updateRoofButton();});
 architectureCanvas?.addEventListener("pointerdown",event=>{state.drag={x:event.clientX,y:event.clientY};architectureCanvas.setPointerCapture?.(event.pointerId);});
 architectureCanvas?.addEventListener("pointermove",event=>{if(!state.drag||!state.root||!state.camera)return;const dx=event.clientX-state.drag.x,dy=event.clientY-state.drag.y;state.drag={x:event.clientX,y:event.clientY};state.rotation+=dx*.009;state.elevation=Math.max(2.8,Math.min(10.5,state.elevation+dy*.018));state.root.rotation.y=state.rotation;const len=state.distance;state.camera.position.set(Math.sin(state.rotation)*len,state.elevation,Math.cos(state.rotation)*len);state.camera.lookAt(0,1.7,0);});
 architectureCanvas?.addEventListener("pointerup",()=>state.drag=null);architectureCanvas?.addEventListener("pointercancel",()=>state.drag=null);
 architectureCanvas?.addEventListener("wheel",event=>{if(!state.camera)return;event.preventDefault();state.distance=Math.max(8,Math.min(22,state.distance+event.deltaY*.012));const angle=state.rotation;state.camera.position.set(Math.sin(angle)*state.distance,state.elevation,Math.cos(angle)*state.distance);state.camera.lookAt(0,1.7,0);},{passive:false});
 function applyLanguage(){
  const en=!isArabic();
  const set=(selector,value)=>{const el=$(selector);if(el)el.textContent=value;};
  set("#midnightTileTitle",en?"Midnight property reveal":"العقار بعد منتصف الليل");
  set("#midnightTileIntro",en?"Watch the property move from a quiet night scene to a fully illuminated view.":"شاهد الواجهة وهي تنتقل من هدوء الليل إلى إضاءة المشهد بالكامل.");
  set("#architectureTileTitle",en?"Explore property photos in 3D":"استكشف صور العقار ثلاثي الأبعاد");
  set("#architectureTileIntro",en?"Explore the property photos in an interactive 3D gallery.":"استكشف صور العقار داخل مساحة عرض ثلاثية الأبعاد تفاعلية.");
  set("#midnightPageTitle",en?"Midnight property reveal":"العقار بعد منتصف الليل");
  set("#architecturePageTitle",en?"Explore the property from a new perspective":"استكشف العقار من منظور مختلف");
  set("#midnightReveal .experience-heading h2",en?"See the property in two scenes":"شاهد العقار في مشهدين");
  set("#midnightReveal .experience-heading>p",en?"Start in the quiet of night, then turn on the lights to reveal the property gradually.":"ابدأ من هدوء الليل، ثم شغّل الإضاءة لتظهر تفاصيل العقار تدريجيًا.");
  set("#architecture3d .experience-heading h2",en?"Explore the property gallery":"استكشف معرض صور العقار");
  set("#architecture3d .experience-heading>p",en?"Rotate the 3D gallery, zoom in, and explore the published property photos from different angles.":"لفّ معرض الصور ثلاثي الأبعاد وقرّب لاستكشاف صور العقار المنشورة من زوايا مختلفة.");
  set("#midnightSelectLabel",en?"Property":"العقار");
  set("#architectureSelectLabel",en?"Property linked to this experience":"العقار المرتبط بالتجربة");
  set("#architectureViewerHint",en?"Drag to rotate · Pinch or scroll to zoom":"اسحب للدوران · قرّب بإصبعين أو بعجلة الماوس");
  set("#architectureImageCount",en?"Property photo gallery":"معرض صور العقار");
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
