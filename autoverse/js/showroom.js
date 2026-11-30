/*
 * AUTOVERSE 3D showroom (real Ferrari model, Draco-compressed .glb).
 * app.js calls startShowroom(element) when the Showroom page opens and stopShowroom() when it closes.
 *
 * Features: 360° rotate, zoom, reset, full screen, paint and wheel finish, lighting, camera angles,
 * inside (driver's seat) view, parts list, tap a part for its name and details, double-tap to separate,
 * explode all, assemble, hide body, X-ray view (default) and a cinematic animation that plays once.
 *
 * Needs the scripts in index.html: three.min.js, GLTFLoader.js and draco_decoder.js (internet connection).
 * The model itself is stored in js/ferrari-model.js, so no web server is needed.
 *
 * HOW TO ADD ANOTHER MODEL: replace FERRARI_GLB_B64 with your own model, or load a .glb from models/
 * with GLTFLoader (needs Live Server). Part names come from the model's node names; add matching
 * entries to the INFO list below so the details card shows good text.
 * NOTE: every car currently uses this one demo model. Only models that contain separate parts
 * (engine, doors, seats) can show those parts separately.
 */
const SHOWROOM_CSS = `
.shw{display:grid;grid-template-columns:1fr 330px;gap:18px;align-items:start;margin-top:8px}
.shw #wrap{position:relative;height:min(72vh,640px);border-radius:12px;overflow:hidden;background:#050505;border:1px solid #232323}
.shw #wrap canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.shw .ov{position:absolute;left:12px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap;z-index:3}
.shw .ov button{background:rgba(0,0,0,.65);color:#fff;border:1px solid #555;padding:8px 14px;border-radius:999px;font:600 13px inherit;cursor:pointer}
.shw .ov button:hover{border-color:var(--ac)}
.shw .hint{position:absolute;right:12px;top:12px;background:rgba(0,0,0,.6);border:1px solid #333;border-radius:10px;padding:6px 12px;font-size:12px;color:#c9cbce;z-index:3;pointer-events:none}
.shw .gl{border:1px solid var(--ln);border-radius:12px;padding:18px;background:#fff;max-height:min(72vh,640px);overflow:auto}
.shw .sw{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.shw .sw button{width:32px;height:32px;border-radius:50%;border:2px solid #ccc;cursor:pointer}.shw .sw button.on{border-color:#111;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--ac)}
.shw .chip{padding:7px 12px;border-radius:999px;border:1px solid #c9ccd0;background:#fff;color:#111;cursor:pointer;font-size:13px;margin:0 6px 6px 0}.shw .chip.on{background:#111;color:#fff;border-color:#111}
.shw .pi{background:var(--soft);border:1px solid var(--ln);border-radius:10px;padding:14px;margin:12px 0}.shw .pi h3{font-size:16px;margin:2px 0 6px}.shw .pi p{color:var(--mu);font-size:13px;margin-bottom:8px}.shw .pi small{color:var(--ac);font-size:11px;letter-spacing:.1em}
.shw .mt{display:flex;justify-content:space-between;gap:8px;color:var(--mu);font-size:13px;margin-bottom:10px}
.shw #pl{max-height:140px;overflow:auto}.shw #pl .chip{font-size:12px;padding:5px 10px}
.shw .emp{padding:30px}
.plb{position:absolute;display:none;pointer-events:none;background:#E4500F;color:#fff;padding:5px 11px;border-radius:8px;font-size:13px;font-weight:700;z-index:5;white-space:nowrap}
@media(max-width:900px){.shw{grid-template-columns:1fr}.shw #wrap{height:60vh}.shw .gl{max-height:none}}
`;

// ---- 3D engine (real Ferrari GLB) ----
const E={ok:false,on:false,err:"",sp:null,V:{}};
const INFO=[[/^(body|main)$/,"Body panels","Sculpted outer shell finished in multi-layer metallic paint with a protective clear coat.","Aluminium · clear coat"],
[/glass/,"Glass","Laminated windscreen and side glass with UV and acoustic protection.","Laminated glass"],
[/brake/,"Brake system","Ventilated carbon-ceramic discs with multi-piston calipers for repeatable stopping power.","Carbon-ceramic"],
[/wheel|rim|tire|tyre|centre|nuts/,"Wheel & tyre","Forged alloy wheel wrapped in a high-grip performance tyre.","20–21 in · forged alloy"],
[/steering/,"Steering wheel","Flat-bottom wheel with leather, carbon trim and integrated drive controls.","Leather · carbon"],
[/leather/,"Leather upholstery","Hand-stitched seats and cabin surfaces.","Full-grain leather"],
[/interior/,"Interior trim","Dashboard, console and cabin panels.","Mixed materials"],
[/carpet/,"Floor carpet","Dense carpeting that insulates road noise.","Wool blend"],
[/carbon/,"Carbon-fibre trim","Lightweight woven carbon panels.","Carbon fibre"],
[/chrome|metal/,"Metal details","Polished metal accents and fixtures.","Polished alloy"],
[/light|led|signal/,"Lighting","LED headlights, tail lights and indicators.","LED"],
[/grill/,"Air intakes & grilles","Cooling intakes that feed the engine and brakes.","Aluminium mesh"],
[/wiper/,"Wipers","Aerodynamic wiper assembly.","Steel · rubber"],
[/plastic|trim|blue|yellow/,"Trim & accents","Composite trim and colour accents.","Composite"]];
const pretty=n=>n.replace(/_/g," ").replace(/ (f|r)(l|r)$/,(m,a,b)=>" "+(a=="f"?"front":"rear")+" "+(b=="l"?"left":"right")).replace(/^./,c=>c.toUpperCase());
const pinfo=n=>{for(const r of INFO)if(r[0].test(n.toLowerCase()))return r;return[0,pretty(n),"A component of the full vehicle assembly.","Demo data"]};
async function loadEngine(buf){
if(!window.THREE||!THREE.GLTFLoader||typeof DracoDecoderModule==="undefined")throw new Error("3D libraries could not load");
const draco=E.draco||(E.draco=(await new Promise(r=>DracoDecoderModule({}).then(m=>r({m})))).m);
const TY={Float32Array:"DT_FLOAT32",Int8Array:"DT_INT8",Int16Array:"DT_INT16",Int32Array:"DT_INT32",Uint8Array:"DT_UINT8",Uint16Array:"DT_UINT16",Uint32Array:"DT_UINT32"};
const dl={preload(){},decodeDracoFile(buf,cb,ids,types){const db=new draco.DecoderBuffer();db.Init(new Int8Array(buf),buf.byteLength);const dec=new draco.Decoder(),g=new draco.Mesh();
if(!dec.DecodeBufferToMesh(db,g).ok())throw new Error("Draco decode failed");const geo=new THREE.BufferGeometry();
for(const n in ids){const at=dec.GetAttributeByUniqueId(g,ids[n]),tp=types&&types[n],T=typeof tp==="function"?tp:(self[tp]||Float32Array),nc=at.num_components(),nv=g.num_points()*nc,bl=nv*T.BYTES_PER_ELEMENT,p=draco._malloc(bl);
dec.GetAttributeDataArrayForAllPoints(g,at,draco[TY[T.name]],bl,p);geo.setAttribute(n,new THREE.BufferAttribute(new T(draco.HEAPF32.buffer,p,nv).slice(),nc));draco._free(p)}
const ni=g.num_faces()*3,ip=draco._malloc(ni*4);dec.GetTrianglesUInt32Array(g,ni*4,ip);geo.setIndex(new THREE.BufferAttribute(new Uint32Array(draco.HEAPF32.buffer,ip,ni).slice(),1));draco._free(ip);
draco.destroy(g);draco.destroy(dec);draco.destroy(db);cb(geo)}};
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.shadowMap.enabled=true;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x060606);sc.fog=new THREE.Fog(0x060606,14,34);const cam=new THREE.PerspectiveCamera(38,1.75,.05,80);
const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.BoxGeometry(30,14,30),new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide})));
[[0,6.8,0,14,.2,3,0xffffff,6],[-8,4,0,.2,3,12,0xffffff,4],[8,4,0,.2,3,12,0xffffff,4],[0,3,-14,16,.4,.4,0xff5a1f,8],[0,3,14,16,.4,.4,0xff5a1f,8]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:new THREE.Color(a[6]).multiplyScalar(a[7])}));m.position.set(a[0],a[1],a[2]);es.add(m)});
sc.environment=new THREE.PMREMGenerator(r).fromScene(es,.02).texture;
const fl=new THREE.Mesh(new THREE.CircleGeometry(16,64),new THREE.MeshStandardMaterial({color:0x060606,roughness:.55,metalness:.25,envMapIntensity:.2}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
const ring=new THREE.Mesh(new THREE.RingGeometry(3.9,4,80),new THREE.MeshBasicMaterial({color:0xff5a1f,side:2}));ring.rotation.x=-Math.PI/2;ring.position.y=.01;sc.add(ring);
const key=new THREE.SpotLight(0xffffff,1.4,40,.5,.6);key.position.set(6,11,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;sc.add(key,new THREE.PointLight(0xff5a1f,1.2,22).translateX(-7).translateY(3).translateZ(-5));
let u;if(buf)u={buffer:buf};else{const b64=atob(FERRARI_GLB_B64);u=new Uint8Array(b64.length);for(let i=0;i<u.length;i++)u[i]=b64.charCodeAt(i)}
const ld=new THREE.GLTFLoader();ld.setDRACOLoader(dl);const gltf=await new Promise((ok,no)=>ld.parse(u.buffer,"",ok,no));
const cr=gltf.scene,sz=new THREE.Box3().setFromObject(cr).getSize(new THREE.Vector3());cr.scale.setScalar(4.6/Math.max(sz.x,sz.z));
const b2=new THREE.Box3().setFromObject(cr),ct=b2.getCenter(new THREE.Vector3());cr.position.set(-ct.x,-b2.min.y,-ct.z);
let bodyO=null;const rimO=new Set();cr.traverse(o=>{if(o.isMesh){if(o.name==="body"&&!bodyO)bodyO=o.material;if(/^rim_/.test(o.name))rimO.add(o.material)}});
if(!bodyO){let best=0;cr.traverse(o=>{if(o.isMesh&&o.geometry){o.geometry.computeBoundingBox();const z=o.geometry.boundingBox.getSize(new THREE.Vector3()),v=z.x*z.y*z.z;if(v>best){best=v;bodyO=Array.isArray(o.material)?o.material[0]:o.material}}})}
if(!rimO.size)cr.traverse(o=>{if(o.isMesh&&/rim|wheel/i.test(o.name))rimO.add(Array.isArray(o.material)?o.material[0]:o.material)});
const cmap=new Map(),paint=[],rims=[];
const cl=m=>{if(!cmap.has(m)){const c=m.clone();c.userData.o={t:m.transparent,o:m.opacity,d:m.depthWrite};cmap.set(m,c);if(m===bodyO){c.metalness=1;c.roughness=.45;if("clearcoat" in c){c.clearcoat=1;c.clearcoatRoughness=.03}paint.push(c)}if(rimO.has(m))rims.push(c)}return cmap.get(m)};
cr.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=Array.isArray(o.material)?o.material.map(cl):cl(o.material)}});
sc.add(cr);cr.updateMatrixWorld(true);
const ctr=n=>{const o=cr.getObjectByName(n);return o?new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()):null};
const wfl=ctr("wheel_fl"),wfr=ctr("wheel_fr"),wrl=ctr("wheel_rl"),wrr=ctr("wheel_rr");let fv=new THREE.Vector3(0,0,-1);if(wfl&&wfr&&wrl&&wrr){fv=wfl.clone().add(wfr).sub(wrl).sub(wrr);fv.y=0;fv.normalize()}
const FA=Math.atan2(fv.x,fv.z),sw=ctr("steering_wheel"),EYE=(sw||new THREE.Vector3(0,1,0)).clone().addScaledVector(fv,-.6);EYE.y=(sw?sw.y:1)+.1;
let pn=cr;for(let g=0;g<4&&pn.children.length<8;g++){const nx=pn.children.reduce((a,b)=>b.children.length>a.children.length?b:a,pn.children[0]);if(!nx||!nx.children.length)break;pn=nx}
const cc=new THREE.Box3().setFromObject(cr).getCenter(new THREE.Vector3()),parts=[],cvol=(z=>z.x*z.y*z.z)(new THREE.Box3().setFromObject(cr).getSize(new THREE.Vector3()));
pn.children.forEach((p,i)=>{const bx=new THREE.Box3().setFromObject(p);if(bx.isEmpty())return;const c=bx.getCenter(new THREE.Vector3());let d=c.clone().sub(cc);if(d.length()<.4)d.set(0,1,0);d.y+=.3;d.normalize();const off=d.multiplyScalar(2.6+(i%5)*.8),par=p.parent,a=par.worldToLocal(c.clone()),b=par.worldToLocal(c.clone().add(off)),ms=new Set();
p.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m))});
p.userData={o:p.position.clone(),d:b.sub(a),t:0,tt:0,mats:[...ms],shell:/^(body|glass|main)$/.test(p.name)||((z=>z.x*z.y*z.z)(bx.getSize(new THREE.Vector3()))/cvol>.35)};parts.push(p)});
Object.assign(E,{wfl,cc,r,sc,cam,car:cr,parts,paint,rims,rimC:rims.map(m=>m.color.clone()),FA,EYE,key,fv,pset:new Set(parts),rc:new THREE.Raycaster(),shell:parts.filter(p=>p.userData.shell)});
E.V={th:FA+.8,ph:1.3,rd:7.5,tth:FA+.8,tph:1.3,trd:7.5,drag:false,auto:true,in:false,iy:0,ip:0};
E.asm=()=>parts.forEach(p=>p.userData.tt=0);
const mkX=(b,f)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(0x3399ff)},b:{value:b},f:{value:f}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
vertexShader:"varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
fragmentShader:"uniform vec3 c;uniform float b;uniform float f;varying vec3 vN;varying vec3 vV;void main(){float r=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(c,b+f*r);}"});
E.xs=mkX(.05,1.1);E.xi=mkX(.3,.9);E.xsD=mkX(.01,.16);E.xiD=mkX(.05,.18);E.x=false;
E.xcol=hex=>{E.pc=hex;const c=new THREE.Color(hex),h={};c.getHSL(h);const sh=new THREE.Color().setHSL(h.h,Math.max(h.s,.75),.55),inn=new THREE.Color().setHSL((h.h+.5)%1,.95,.55);[E.xs,E.xsD].forEach(m=>m.uniforms.c.value.copy(sh));[E.xi,E.xiD].forEach(m=>m.uniforms.c.value.copy(inn))};
E.applyX=()=>{const sp=E.sp;E.parts.forEach(q=>{const shell=q.userData.shell,isSel=sp&&q===sp;q.traverse(o=>{if(!o.isMesh)return;if(!o.userData.om)o.userData.om=o.material;
o.material=(!E.x||isSel)?o.userData.om:(sp?(shell?E.xsD:E.xiD):(shell?E.xs:E.xi));o.castShadow=!E.x||!!isSel})});const xb=$("#xray");if(xb)xb.classList.toggle("on",E.x)};
E.play=()=>{const V=E.V;E.an={t0:performance.now(),ph:-1};V.auto=false;V.in=false;V.tth=E.FA+.8;V.tph=1.3;V.trd=7.5;E.cam.fov=38;E.cam.updateProjectionMatrix();E.asm();E.sel(null);E.x=false;E.applyX()};
E.animTick=()=>{const a=E.an;if(!a)return;const t=(performance.now()-a.t0)/1000,V=E.V;
const PH=[[0,()=>{}],[5,()=>E.parts.forEach(p=>p.userData.tt=1)],[13,()=>{E.x=true;E.xcol(E.pc||car(SEL).color);E.applyX()}],[19,()=>E.asm()],[23,()=>{V.in=true;V.iy=-1.2;V.ip=0;E.cam.fov=78;E.cam.updateProjectionMatrix()}],[28,()=>{V.in=false;E.cam.fov=38;E.cam.updateProjectionMatrix();V.tth=E.FA+.8;V.tph=1.3}],[32,()=>{E.an=null;V.auto=true}]];
while(a.ph+1<PH.length&&t>=PH[a.ph+1][0]){a.ph++;PH[a.ph][1]()}
if(!E.an)return;if(V.in)V.iy=Math.min(1.2,V.iy+.012);else{V.tth+=.007;V.tph=1.3+.12*Math.sin(t*.6)}};
E.lbl=()=>{const L=$("#plb"),ln=$("#pll"),dot=$("#plc"),w=$("#wrap");if(!L||!w)return;const V=E.V,p=E.sp||(E.hov&&E.hov.userData.o?E.hov:null);
if(!p||V.in||V.drag){L.style.display="none";ln.style.display="none";dot.style.display="none";return}
const W=w.clientWidth;L.textContent=pretty(p.name)+(p.userData.tt?" · separated":"");L.style.display="block";
if(E.sp){const c=new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3()).project(E.cam),x=(c.x*.5+.5)*W,y=(-c.y*.5+.5)*w.clientHeight,lx=Math.min(W-L.offsetWidth-8,Math.max(8,x+36)),ly=Math.max(8,y-46);
L.style.left=lx+"px";L.style.top=ly+"px";dot.setAttribute("cx",x);dot.setAttribute("cy",y);ln.setAttribute("x1",x);ln.setAttribute("y1",y);ln.setAttribute("x2",lx+8);ln.setAttribute("y2",ly+L.offsetHeight/2);ln.style.display="";dot.style.display=""}
else{const h=E.hp||[0,0];L.style.left=Math.min(W-L.offsetWidth-8,h[0]+14)+"px";L.style.top=Math.max(8,h[1]-34)+"px";ln.style.display="none";dot.style.display="none"}};
E.sel=p=>{E.sp=p;if(E.applyX)E.applyX();parts.forEach(q=>{const on=!p||q===p;q.userData.mats.forEach(m=>{const o=m.userData.o;m.transparent=on?o.t:true;m.opacity=on?o.o:.1;m.depthWrite=on?o.d:false;if(m.emissive)m.emissive.setHex(p&&on?0x6b2200:0);m.needsUpdate=true})});
const el=$("#pi");if(!el)return;if(!p){el.innerHTML='<div class="pi"><small>PARTS</small><p style="margin:4px 0 0">Tap any part of the car for details. Double-tap to separate it.</p></div>';return}
const i=pinfo(p.name);el.innerHTML=`<div class="pi"><small>SELECTED PART</small><h3>${i[1]}</h3><p>${i[2]}</p><div class="mt"><span>${i[3]}</span><span>${pretty(p.name)}</span></div><button class="chip" id="psep">${p.userData.tt?"Return part":"Separate part"}</button><button class="chip" id="clr">Show all</button></div>`};
const SPEC=cr=>0;
// interaction
const cv=r.domElement;let lx,ly,sx,sy;
const pick=e=>{const b=cv.getBoundingClientRect();E.rc.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1),cam);
const h=E.rc.intersectObject(cr,true).filter(x=>{const m=Array.isArray(x.object.material)?x.object.material[0]:x.object.material;return x.object.visible&&(!m||m.opacity>.2)})[0];if(!h)return null;let o=h.object;while(o&&!E.pset.has(o))o=o.parent;return o||null};
cv.onpointerdown=e=>{E.an=null;E.V.drag=true;lx=sx=e.clientX;ly=sy=e.clientY;cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing"};
cv.onpointerleave=()=>{E.hov=null};cv.onpointermove=e=>{const V=E.V;if(!V.drag){if(e.pointerType==="mouse"&&!V.in){const b=cv.getBoundingClientRect();E.hov=pick(e);E.hp=[e.clientX-b.left,e.clientY-b.top]}return}if(V.in){V.iy-=(e.clientX-lx)*.005;V.ip=Math.min(.9,Math.max(-.9,V.ip-(e.clientY-ly)*.004))}else{V.tth-=(e.clientX-lx)*.008;V.tph=Math.min(1.5,Math.max(.25,V.tph-(e.clientY-ly)*.006))}lx=e.clientX;ly=e.clientY};
cv.onpointerup=cv.onpointercancel=e=>{E.V.drag=false;cv.style.cursor="grab";if(e.type=="pointerup"&&Math.hypot(e.clientX-sx,e.clientY-sy)<5&&!E.V.in){const p=pick(e);E.sel(p===E.sp?null:p)}};
cv.addEventListener("dblclick",e=>{if(E.V.in)return;const p=pick(e);if(!p)return;p.userData.tt=p.userData.tt?0:1;E.sel(p)});
cv.addEventListener("wheel",e=>{e.preventDefault();E.V.trd=Math.min(13,Math.max(4,E.V.trd+e.deltaY*.005))},{passive:false});
const WH=[["Stock",null],["Chrome",0xdddddd],["Black",0x0b0b0b],["Gold",0xc9a24a]];
if(E.hc)document.removeEventListener("click",E.hc);document.addEventListener("click",E.hc=e=>{if(!E.on)return;const t=e.target.closest("button");if(!t)return;const d=t.dataset,V=E.V,ar=$("#ar");if(t.id=="anim")E.play();else E.an=null;
if(d.col){E.paint.forEach(m=>m.color.set(d.col));E.xcol(d.col);$$("#pc button").forEach(b=>b.classList.toggle("on",b==t))}
if(d.wh!==undefined){const w=WH[+d.wh];E.rims.forEach((m,i)=>w[1]===null?m.color.copy(E.rimC[i]):m.color.set(w[1]));$$("#wc .chip").forEach(b=>b.classList.toggle("on",b==t))}
if(d.m!==undefined){const c=E.CM[+d.m];V.auto=false;ar.textContent="Auto-rotate: off";if(c[0]=="Inside"){V.in=true;V.iy=0;V.ip=0;cam.fov=78}else{V.in=false;cam.fov=38;V.tth=c[1];V.tph=c[2]}cam.updateProjectionMatrix()}
if(d.part!==undefined){E.sel(parts[+d.part]);V.in=false;cam.fov=38;cam.updateProjectionMatrix()}
if(t.id=="rc"){V.in=false;cam.fov=38;cam.updateProjectionMatrix();V.tth=FA+.8;V.tph=1.3;V.trd=7.5}
if(t.id=="zi")V.trd=Math.max(4,V.trd-1);if(t.id=="zo")V.trd=Math.min(13,V.trd+1);
if(t.id=="ar"){V.auto=!V.auto;t.textContent="Auto-rotate: "+(V.auto?"on":"off")}
if(t.id=="fsb"){const w=$("#wrap");document.fullscreenElement?document.exitFullscreen():(w.requestFullscreen?w.requestFullscreen():toast("Fullscreen not supported"))}
if(t.id=="ex")parts.forEach(p=>p.userData.tt=1);if(t.id=="as")E.asm();
if(t.id=="xr"){E.hb=!E.hb;E.shell.forEach(p=>p.visible=!E.hb);t.textContent=E.hb?"Show body":"Hide body"}
if(t.id=="clr")E.sel(null);
if(t.id=="xray"){E.x=!E.x;t.classList.toggle("on",E.x);E.xcol(E.pc||car(SEL).color);E.applyX()}
if(t.id=="psep"&&E.sp){E.sp.userData.tt=E.sp.userData.tt?0:1;E.sel(E.sp)}});
if(E.hi)document.removeEventListener("input",E.hi);document.addEventListener("input",E.hi=e=>{if(!E.on)return;if(e.target.id=="li"){r.toneMappingExposure=+e.target.value;key.intensity=1.4*e.target.value}
if(e.target.id=="sv"){SEL=+e.target.value;if(wantKey(SEL)!==E.key){startShowroom($("#showroom-root"));return}const c=car(SEL);E.paint.forEach(m=>m.color.set(c.color));E.xcol(c.color);$("#dl").href="#car-"+SEL;$("#vs").innerHTML=vsum(c);E.play()}});
E.CM=[["3/4",FA+.8,1.3],["Front",FA,1.4],["Side",FA+1.57,1.45],["Rear",FA+3.14,1.4],["Top",FA+.8,.3],["Inside",0,0]];
r.setPixelRatio(1);r.setSize(560,320,false);E.sz=[560,320]}

function stopEng(){if(!E.ok||!E.on)return;E.on=false;cancelAnimationFrame(E.raf);E.ro&&E.ro.disconnect();E.r.domElement.remove();E.asm();E.sel(null);E.an=null;E.hb=false;E.x=false;E.applyX();E.shell.forEach(p=>p.visible=true);E.r.toneMappingExposure=1;E.r.setPixelRatio(1)}
function showEng(){const w=$("#wrap");if(!E.ok){w.insertAdjacentHTML("afterbegin",`<div class="emp">3D engine unavailable: ${E.err||"unknown error"}</div>`);return}
E.on=true;const V=E.V;Object.assign(V,{th:E.FA+.8,ph:1.3,rd:7.5,tth:E.FA+.8,tph:1.3,trd:7.5,drag:false,auto:true,in:false,iy:0,ip:0});E.cam.fov=38;E.cam.near=.05;
w.prepend(E.r.domElement);E.r.setPixelRatio(Math.min(devicePixelRatio,2));E.paint.forEach(m=>m.color.set(car(SEL).color));E.xcol(car(SEL).color);E.x=true;E.applyX();
E.ro=new ResizeObserver(()=>{const W=w.clientWidth,H=w.clientHeight;if(!W||!H)return;E.r.setSize(W,H,false);E.cam.aspect=W/H;E.cam.updateProjectionMatrix()});E.ro.observe(w);
$("#pl").innerHTML=E.parts.map((p,i)=>`<button class="chip" data-part="${i}">${pretty(p.name)}</button>`).join("");E.sel(null);
E.play();(function loop(){if(!E.on)return;E.raf=requestAnimationFrame(loop);const V=E.V,cam=E.cam;E.animTick();if(V.auto&&!V.drag&&!V.in)V.tth+=.003;
V.th+=(V.tth-V.th)*.08;V.ph+=(V.tph-V.ph)*.08;V.rd+=((V.trd+(E.parts.some(p=>p.userData.tt)?4:0))-V.rd)*.08;
E.parts.forEach(p=>{const u=p.userData;u.t+=(u.tt-u.t)*.1;p.position.copy(u.o).addScaledVector(u.d,u.t)});
if(V.in){cam.position.copy(E.EYE);const a=E.FA+V.iy,cp=Math.cos(V.ip);cam.lookAt(E.EYE.x+Math.sin(a)*cp,E.EYE.y+Math.sin(V.ip),E.EYE.z+Math.cos(a)*cp)}else{cam.position.set(V.rd*Math.sin(V.ph)*Math.sin(V.th),.6+V.rd*Math.cos(V.ph),V.rd*Math.sin(V.ph)*Math.cos(V.th));cam.lookAt(0,.6,0)}
E.lbl();E.r.render(E.sc,cam)})()}


let SEL = 1, token = 0;
let WANT = { buf: null, name: "Demo Ferrari model shown", key: "demo" };
const MODELS = {}; // optional: carId: "models/file.glb" (works with Live Server or a web host, not by double-click)
const vsum = c => `<b>${c.brand} ${c.name}</b><br>${c.price} · ${c.engine}`;
const PAINTS = ["#d40000", "#ff5a1f", "#f2f0e9", "#14191f", "#2e5bff", "#ffd400", "#00a86b", "#7a7a7a"];

function showroomHTML() {
  return `<div class="shw"><div id="wrap"><div class="hint">Tap a part to see its name · double-tap to separate</div>
  <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4"><line id="pll" stroke="#FF5A1F" stroke-width="2"/><circle id="plc" r="5" fill="#FF5A1F"/></svg><div class="plb" id="plb"></div>
  <div class="ov"><button id="rc">Reset</button><button id="zi">＋</button><button id="zo">－</button><button id="ar">Auto-rotate: on</button><button id="fsb">Full screen</button></div></div>
  <div class="gl"><label>Vehicle (paint colour follows the car)</label>
  <select id="sv">${CARS.map(c => `<option value="${c.id}" ${c.id == SEL ? "selected" : ""}>${c.brand} ${c.name}</option>`).join("")}</select>
  <p id="vs" style="font-size:13px;color:var(--mu);margin:-6px 0 8px">${vsum(car(SEL))}</p>
  <label>Paint</label><div class="sw" id="pc">${PAINTS.map(x => `<button style="background:${x}" data-col="${x}" aria-label="${x}"></button>`).join("")}</div>
  <label>Wheels</label><div id="wc">${["Stock", "Chrome", "Black", "Gold"].map((w, i) => `<button class="chip ${i ? "" : "on"}" data-wh="${i}">${w}</button>`).join("")}</div>
  <label>Lighting</label><input id="li" type="range" min="0.3" max="1.8" step="0.05" value="1">
  <label>Camera</label><div>${["3/4", "Front", "Side", "Rear", "Top", "Inside"].map((a, i) => `<button class="chip" data-m="${i}">${a}</button>`).join("")}</div>
  <label>Parts view</label><div><button class="chip" id="ex">Explode all</button><button class="chip" id="as">Assemble</button><button class="chip" id="xr">Hide body</button><button class="chip" id="xray">X-ray view</button><button class="chip" id="anim">▶ Play animation</button></div>
  <label>Real car model (.glb)</label><input type="file" id="mf" accept=".glb"><p style="font-size:12px;color:var(--mu);margin:-6px 0 8px" id="mn">${WANT.name}</p><button class="chip" id="mdef">Use demo Ferrari</button><div id="pi"></div><div id="pl"></div><a class="btn s" href="#car-${SEL}" id="dl" style="margin-top:12px">Vehicle details</a></div></div>`;
}

function injectShowroomCSS() {
  if (document.getElementById("sh-css")) return;
  const st = document.createElement("style"); st.id = "sh-css"; st.textContent = SHOWROOM_CSS; document.head.appendChild(st);
}

/* Called by app.js when the Showroom page opens */
/* Chooses the 3D model for a car: embedded model (js/models.js), then models/car-XX.glb on a server, else the demo Ferrari */
const b64ToBuf = b => { const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };
const demoWant = () => ({ buf: null, name: "Demo Ferrari model shown (no 3D model added for this car yet)", key: "demo" });
function wantKey(id) {
  if (WANT.key === "custom") return "custom";
  if (typeof MODEL_DATA !== "undefined" && MODEL_DATA[id]) return "car" + id;
  if (MODELS[id] && location.protocol !== "file:") return "car" + id;
  return "demo";
}
async function pickModel(id) {
  const c = car(id), nm = c.brand + " " + c.name;
  if (typeof MODEL_DATA !== "undefined" && MODEL_DATA[id]) { WANT = { buf: b64ToBuf(MODEL_DATA[id]), name: "3D model of the " + nm, key: "car" + id }; return; }
  if (MODELS[id] && location.protocol !== "file:") {
    try { const rs = await fetch(MODELS[id]); if (rs.ok) { WANT = { buf: await rs.arrayBuffer(), name: "3D model of the " + nm, key: "car" + id }; return; } } catch (e) {}
  }
  WANT = demoWant();
}
function teardownEngine() {
  if (!E.ok) return;
  stopEng(); E.sp = null; E.hov = null;
  try { E.r.domElement.remove(); E.r.dispose(); } catch (e) {}
  E.ok = false;
}
function bindModelInput(el) {
  const f = $("#mf");
  if (f) f.onchange = async ev => {
    const file = ev.target.files[0]; if (!file) return;
    try { WANT = { buf: await file.arrayBuffer(), name: "Loaded: " + file.name, key: "custom" }; startShowroom(el); }
    catch (err) { toast("Could not read that file"); }
  };
  const d = $("#mdef");
  if (d) d.onclick = () => { WANT = demoWant(); startShowroom(el); };
}
async function startShowroom(el) {
  const my = ++token;
  injectShowroomCSS();
  el.style.cssText = "display:block;border:0;padding:0;background:none;min-height:0;margin-top:34px";
  const m = location.hash.match(/^#showroom-(\d+)$/);
  SEL = m && car(m[1]) ? +m[1] : SEL;
  el.innerHTML = '<h2 class="h2" style="font-size:24px">3D showroom</h2><div class="emp" id="shload">Loading the 3D model…</div>';
  try {
    if (WANT.key !== "custom") await pickModel(SEL);
    if (E.ok && E.key !== WANT.key) teardownEngine();
    if (!E.ok) {
      await Promise.race([loadEngine(WANT.buf), new Promise((_, j) => setTimeout(() => j(new Error("loading timed out")), 30000))]);
      E.ok = true; E.key = WANT.key;
    }
  } catch (err) {
    E.err = err && err.message || String(err); console.error(err);
    if (WANT.key !== "demo" && my == token) { toast("That model could not be loaded: " + E.err); WANT = { buf: null, name: "Demo Ferrari model shown (your file could not be loaded)", key: "demo" }; return startShowroom(el); }
  }
  if (my != token) return;
  if (!E.ok) { el.innerHTML = '<h2 class="h2" style="font-size:24px">3D showroom</h2><div class="emp">The 3D showroom could not start: ' + (E.err || "unknown error") + '. Check your internet connection and reload.</div>'; return; }
  el.innerHTML = '<h2 class="h2" style="font-size:24px">3D showroom</h2><p class="sub" style="margin-bottom:14px">Drag to rotate, tap any part to see its name and details. The animation plays once, then the car stays in X-ray parts view.</p>' + showroomHTML();
  bindModelInput(el);
  showEng();
}
function stopShowroom() { token++; stopEng(); }
