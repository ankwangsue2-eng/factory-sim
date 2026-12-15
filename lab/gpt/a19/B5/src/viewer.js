let baked,staticBatches,hideCars=false;const frustum=new T.Frustum,projection=new T.Matrix4,sphere=new T.Sphere
const reductions=new Map([[box,new T.BoxGeometry()],[orb,new T.SphereGeometry(.5,6,4)],[cyl,new T.CylinderGeometry(.5,.5,1,7)]])
const micro=new T.SphereGeometry(.5,5,3),medium=new T.SphereGeometry(.5,8,5),smallTube=new T.CylinderGeometry(.5,.5,1,6)
const coarseLeg=loft([[-.5,.75,.78],[0,1,1],[.5,.72,.77]],5)
const coarseCoat=loft([[0,.17,.12],[.35,.18,.124],[.46,.09,.08]],6)
// Orthographic projection gives every parked instance of the same orientation
// the same visible faces. Only partition immutable, one-sided vehicles. The
// original body matrices are still the authority for occupancy and collision.
let fleetStats
function splitParkedFleet(){
 for(const [id,q] of [...batches]){
  if(!q.n||(q.m!==carFinish&&q.m!==wheelFinish)||q.m.side!==T.FrontSide)continue
  const groups=new Map()
  for(let i=0;i<q.n;i++){
   const transform=q.ms[i],e=transform.elements
   const k=[0,1,2,4,5,6,8,9,10].map(j=>Math.round(1e9*e[j])).join('/')
   if(!groups.has(k)){
    if(transform.determinant()<=0){groups.clear();break}
    groups.set(k,{g:q.g,m:q.m,layer:q.layer,ms:[],cs:[],n:0,invFleet:transform.clone().invert()})
   }
   const part=groups.get(k)
   part.ms.push(transform);part.cs.push(q.cs[i]);part.n++
  }
  if(!groups.size||groups.size>8)continue
  batches.delete(id)
  for(const [k,part] of groups)batches.set(id+'#'+k,part)
 }
}
// Compute *flat* winding from the unmodified vertices, not smooth normals.
// Three's FrontSide would discard the same triangles after vertex shading.
// A margin around silhouettes deliberately retains nearly tangent faces.
function trimParkedFleet(q){
 const o=q.o,g=o.geometry
 if(!cam.isOrthographicCamera||!g.index||o.castShadow||o.material.side!==T.FrontSide)return
 let v=q.visibleFleet
 if(!v||v.source!==g){
  if(v)v.mesh.dispose()
  const mesh=g.clone(),idx=g.index.array,p=g.attributes.position
  mesh.index.setUsage(T.DynamicDrawUsage)
  const normal=new Float32Array(idx.length)
  const a=new V,b=new V,c=new V
  for(let i=0;i<idx.length;i+=3){
   a.fromBufferAttribute(p,idx[i])
   b.fromBufferAttribute(p,idx[i+1]).sub(a)
   c.fromBufferAttribute(p,idx[i+2]).sub(a)
   b.cross(c).normalize().toArray(normal,i)
  }
  v=q.visibleFleet={mesh,source:g,normal,view:new V()}
 }
 const {mesh,normal,view}=v
 const direction=new V().setFromMatrixColumn(cam.matrixWorld,2).transformDirection(q.invFleet)
 if(direction.distanceToSquared(view)>1e-18){
  view.copy(direction)
  const id=g.index.array,out=mesh.index.array
  let j=0
  for(let i=0;i<id.length;i+=3){
   const x=normal[i],y=normal[i+1],z=normal[i+2]
   if(!(x||y||z)||x*view.x+y*view.y+z*view.z<-.002)continue
   out[j++]=id[i];out[j++]=id[i+1];out[j++]=id[i+2]
  }
  mesh.setDrawRange(0,j);mesh.index.updateRange.count=j
  mesh.index.needsUpdate=true
 }
 o.geometry=mesh
 fleetStats.groups++
 fleetStats.source+=o.count*g.index.count/3
 fleetStats.submitted+=o.count*mesh.drawRange.count/3
}
function submit(q,total){
 let o=q.o
 if(hideCars&&(q.m===carFinish||['carFine','tires','contact'].includes(q.layer))){o.visible=false;return}
 if((q.layer==='services'&&!ceiling)||(q.layer==='fine'&&size>65)||(q.layer==='tiny'&&size>32)||(q.layer==='carFine'&&size>52)){o.visible=false;return}
 o.geometry=size>17?(reductions.get(q.g)||q.g):q.g
 if(size>42){
  if(q.g===orb)o.geometry=micro
  if(q.g===cyl)o.geometry=smallTube
  if(q.g===limb)o.geometry=coarseLeg
  if(q.g===coat)o.geometry=coarseCoat
 }else if(size>7&&size<=17&&q.g===orb)o.geometry=medium
 if(!q.g.boundingSphere)q.g.computeBoundingSphere()
 let n=0
 let ids=null
 if(q.zones){
  ids=q.live??=[];ids.length=0
  for(let zone of q.zones)if(frustum.intersectsBox(zone.bounds))for(let v of zone.ids)ids.push(v)
 }
 for(let j=0;j<(ids?ids.length:total);j++){
 let i=ids?ids[j]:j
 if(size>42&&q.ms[i].getMaxScaleOnAxis()*innerHeight/size<.89&&q.layer!=='walls')continue
 sphere.copy(q.g.boundingSphere).applyMatrix4(q.ms[i])
 if(!frustum.intersectsSphere(sphere))continue
 if(ceiling&&q.layer==='walls'&&q.ms[i].elements[5]===1.2){
 const m=q.ms[i].clone();m.elements[5]=plan.h;m.elements[13]=plan.h*.5;o.setMatrixAt(n,m)
 }else o.setMatrixAt(n,q.ms[i]);o.setColorAt(n++,tint.set(q.cs[i]))
 }
 o.count=n;o.visible=n>0
 if(n&&q.invFleet)trimParkedFleet(q)
 else if(!n&&q.visibleFleet)o.geometry=q.visibleFleet.mesh
 if(n){o.instanceMatrix.updateRange.count=n*16;o.instanceMatrix.needsUpdate=true;if(o.instanceColor){o.instanceColor.updateRange.count=n*3;o.instanceColor.needsUpdate=true}}
}
const views=[[284,-31,22,.74,.81,1],[273,-37,14,.55,.93,1],[272,-37,8.6,.84,.62,1],[272.5,-20.5,13,-1.06,.86,2],[271.81,-36.93,4.9,.56,.44,.93],[283.2,-50.4,18,.49,.86,1],[308.65,-10.45,169,.18,.98,1]]
let target=new V,angle,pitch,size,dirty=true,view=0,rt,base={},paused=false,clock=0,last=0,fps=0,n=0,prev=0
const bg=new T.Scene,copy=new T.ShaderMaterial({uniforms:{col:{value:null},dep:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D col,dep;void main(){gl_FragColor=linearToOutputTexel(texture2D(col,v));gl_FragDepth=texture2D(dep,v).x;}'})
bg.add(new T.Mesh(new T.PlaneGeometry(2,2),copy));const screen=new T.Camera
function resize(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const d=boot.mobile?Math.min(2,window.devicePixelRatio||1):Math.min(1.25,1840/w,1520/h)
 R.setPixelRatio(d);R.setSize(w,h);dirty=true
 if(rt)allocateBake()
}
function allocateBake(){
 const scale=boot.mobile?clarity.scale:1
 const a=Math.max(1,Math.floor(R.domElement.width*scale)),b=Math.max(1,Math.floor(R.domElement.height*scale))
 rt?.dispose()
 rt=new T.WebGLRenderTarget(a,b,{depthTexture:new T.DepthTexture(a,b),samples:boot.mobile?0:4})
 rt.texture.encoding=T.sRGBEncoding
 copy.uniforms.col.value=rt.texture;copy.uniforms.dep.value=rt.depthTexture
 boot.stats.bake={width:a,height:b,samples:rt.samples,scale}
 dirty=true
}
function fitHeight(i){
 const w=innerWidth/innerHeight
 return views[i][2]*Math.max(1,Math.min(1.45,i===6?1.045:(i===4||i===11||i===9||i===12)?.91:1.13)/w)
}
function homeView(){
 select(6)
 if(innerWidth>innerHeight*1.28){angle=.585;pitch=.637;size*=.985}
}
function select(i){
 view=i;let [x,z,s,a,p,y]=views[i];target.set(x,y,z);angle=a;pitch=p;size=fitHeight(i);dirty=true
 Array.from(nav.children).slice(0,14).forEach((b,j)=>b.classList.toggle('on',i===j))
}
function updateCamera(){
 ruler()
 const w=size*innerWidth/Math.max(1,innerHeight)
 Object.assign(cam,{left:-w/2,right:w/2,top:size/2,bottom:-size/2});cam.updateProjectionMatrix()
 cam.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(250).add(target);cam.lookAt(target)
 cam.updateMatrixWorld()
}
function prepareStatic(){
 updateCamera();lightCamera()
 fleetStats={source:0,submitted:0,saved:0,groups:0}
 for(const o of S.children)if(o.userData.fullOnly)o.visible=ceiling
 updateSigns();showStructure()
 frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 if(valetFleet14)fleetStats.valet=valetFleet14.select(size,hideCars,frustum)
 for(const q of staticBatches.values())submit(q,q.total)
 fleetStats.saved=fleetStats.source-fleetStats.submitted
}
function bake(){
 prepareStatic()
 if(LEVEL==='B2')S.userData.showPopup19?.(size,frustum)
 R.info.reset();R.setRenderTarget(rt);R.clear();R.render(S,cam);base={...R.info.render}
 base.culling=fleetStats
 R.setRenderTarget(null);dirty=false
}
function draw(t){
 let I=R.info
 if(dirty)bake()
 animate(t);I.reset();R.clear();R.render(bg,screen);R.render(D,cam)
 meter.textContent=(paused?'일시정지':(fps||'—')+' FPS')+'   '+(base.triangles+I.render.triangles).toLocaleString('en-US')+' △   '+(base.calls+I.render.calls)+' calls'
 syncControls()
}
function tick(now){
 requestAnimationFrame(tick)
 travel(now)
 let delta=(now-last)/1000
 if(!paused){if(last)clock+=Math.min(.5,(now-last)/1000);n++}last=now
 if(!prev)prev=now; if(!paused&&now-prev>=1000){fps=Math.round(1000*n/(now-prev));prev=now;n=0}
 doorStep=Math.min(.16,delta)*1.8
 if(!paused||dirty||doors.concat(cubicles).some(o=>abs((testDoors||o.manual?1:0)-o.progress)>.0001))draw(clock)
}
const el=R.domElement
let flight=null,pts=new Map(),down,prevClick=0,gesture=false
const limit=(n,min,max)=>Math.max(min,Math.min(max,n))
function stop(){flight=null;dirty=true}
function fly(x,y,z,az,el,h){
 let offset=Math.atan2(sin(az-angle),cos(az-angle))
 flight={from:target.clone(),to:new V(x,y,z),az:angle,delta:offset,lo:pitch,hi:el,s:size,h,t:performance.now()}
}
function travel(now){
 if(!flight)return
 let f=flight,t=limit((now-f.t)/900,0,1),u=t*t*t*(10+t*(-15+6*t))
 target.lerpVectors(f.from,f.to,u);angle=f.az+u*f.delta;pitch=f.lo+u*(f.hi-f.lo)
 size=f.s*Math.pow(f.h/f.s,u);dirty=true
 if(t===1)flight=null
}
function aim(x,y){
 let ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
 return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V)
}
function zoom(f,x,y){
 stop();let point=aim(x,y),h=limit(size*f,2.4,425)
 if(point){target.x+=(point.x-target.x)*(1-h/size);target.z+=(point.z-target.z)*(1-h/size)}
 size=h
}
function pan(dx,dy){
 let a=dx*size/innerHeight,b=dy*size/innerHeight/sin(pitch)
 target.x-=a*cos(angle)+b*sin(angle);target.z+=a*sin(angle)-b*cos(angle);stop()
}
function preset(i){
 let [x,z,h,a,p,y]=views[i];view=i;fly(x,y,z,a,p,fitHeight(i))
 Array.from(nav.children).slice(0,14).forEach((b,j)=>b.classList.toggle('on',i===j))
}
views.push([272.1,-51.86,11.9,.042,1.457,1],[327.9,-51.86,11.9,-.046,1.457,1])
views.push([273.71,-36.5,3.6,1.57,1.42,.22],[279.5,-37.7,12.6,1.57,1.43,.48],[269.85,-35.85,3.43,.39,.30,.56],[299.1,-10.35,12,.07,1.18,.5],[277.35,-36.5,6.6,1.68,.36,1.65])
;['주차장','서 로비','로비 근접','에스컬레이터','인물','코어','전체','서 화장실','동 화장실','바닥 상감','건널목','보행','진입금지','입구','Ⅱ','천장','문 검사','기둥 번호','도면','차량 가리기'].forEach((name,i)=>{
 let b=document.createElement('button');b.textContent=name;nav.append(b)
 b.onclick=()=>{if(i<14)preset(i);else if(i===14){paused=!paused;prev=0;n=0;dirty=true}
 else if(i===15){ceiling=!ceiling;dirty=true;b.classList.toggle('on',ceiling)}
 else if(i===17){setAlternate(b.classList.toggle('on'))}
 else if(i===18){setDebugLabels(b.classList.toggle('on'))}
 else if(i===19){hideCars=b.classList.toggle('on');dirty=true}
 else{testDoors=!testDoors;dirty=true;b.classList.toggle('on',testDoors)}
 syncControls()}
})
el.oncontextmenu=e=>e.preventDefault()
el.onpointerdown=e=>{stop();el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);down=[e.clientX,e.clientY];gesture=pts.size>1}
el.onpointermove=e=>{
 if(!pts.has(e.pointerId))return
 let [ox,oy]=pts.get(e.pointerId),dx=e.clientX-ox,dy=e.clientY-oy
 if(pts.size===2){
 let [x,y]=Array.from(pts).find(([id])=>id!==e.pointerId)[1]
 pan(dx/2,dy/2);zoom(Math.hypot(ox-x,oy-y)/Math.max(1,Math.hypot(e.clientX-x,e.clientY-y)),(x+ox)/2,(y+oy)/2)
 }else if(e.buttons===2||e.buttons===4||e.shiftKey)pan(dx,dy)
 else{angle-=dx*.008;pitch=limit(pitch+dy*.007,.22,1.558);dirty=true}
 pts.set(e.pointerId,[e.clientX,e.clientY])
}
el.onpointercancel=e=>pts.delete(e.pointerId)
let openTimer
el.onpointerup=e=>{
 pts.delete(e.pointerId);if(gesture||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 let now=performance.now()
 if(prevClick&&now-prevClick<380){
 clearTimeout(openTimer);prevClick=0;let p=aim(e.clientX,e.clientY)
 if(p)fly(p.x,.65,p.z,angle,pitch,Math.max(3.6,Math.min(26,size*.39)))
 return
 }
 prevClick=now
 let best=.68,hit
 for(let d of doors.concat(cubicles)){
 let p=new V(d.x,1.13,d.z).project(cam),distance=Math.hypot((p.x+1)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY)*size/innerHeight
 if(!['open'].includes(d.k)&&distance<best){best=distance;hit=d}
 }
 if(hit)openTimer=setTimeout(()=>{hit.manual=!hit.manual;dirty=true},380)
}
el.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001),e.clientX,e.clientY)}
function ruler(){
 const u=size/innerHeight,desired=u*Math.min(96,innerWidth*.21),power=10**Math.floor(Math.log10(desired)),q=desired/power,len=power*(q<1.5?1:q<3.5?2:q<7.5?5:10)
 document.getElementById('scale').style.width=len/u+'px';meters.textContent=len<1?Math.round(len*100)+' cm':len+' m'
}
window.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();nav.children[14].click()}if(e.key==='Escape'){if(!panel.hidden)togglePanel(false);else preset(6)}})
// The controls script follows this one. Wait for parsing even when every
// embedded asset is already decoded on a fast reload or inside srcdoc.
const parsedB5=document.readyState==='loading'?new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true})):Promise.resolve()
async function stageB5(){
 onresize=()=>{resize();if(view===6)homeView()}
 resize();homeView();syncControls()
 const status=document.getElementById('load')
 await boot.frame()
 const lod=b5Overview()
 updateCamera()
 await boot.compile(R,lod.scene,cam)
 let preview=true
 function overviewFrame(now,first=false){
  if(!preview)return
  travel(now)
  if(!dirty&&!first)return
  // The batch preloader may have its own target bound between frames.
  const before=R.getRenderTarget()
  updateCamera()
  R.setRenderTarget(null);R.info.reset();R.clear();R.render(lod.scene,cam)
  if(first)boot.first(R)
  R.setRenderTarget(before)
  dirty=false
  syncControls()
 }
 function previewTick(t){
  if(!preview)return
  requestAnimationFrame(previewTick)
  overviewFrame(t)
 }
 overviewFrame(performance.now(),true)
 status.hidden=true
 meter.textContent='조감 · 준비 중'
 requestAnimationFrame(previewTick)
 // Ensure the compositor has a turn before starting the detailed plan.
 await boot.frame()
 await startB5()
 await b5Step('정적 모형','stage')
 prepareStatic();animate(0)
 await b5Step('정적 모형','static-warm')
 await boot.warm(R,S,cam)
 await b5Step('차량과 인물','motion-warm')
 await boot.warm(R,D,cam)
 await b5Step('화면 합성','copy-warm')
 await boot.compile(R,bg,screen)
 await b5Step('화면 합성','bake')
 preview=false
 allocateBake()
 shadowFocus=null
 bake()
 await boot.frame()
 requestAnimationFrame(tick)
 draw(0)
 boot.done(R)
 lod.dispose()
 status.remove()
 return true
}
window.ready=parsedB5.then(stageB5).catch(e=>{
 const status=document.getElementById('load')
 if(status){status.hidden=false;status.textContent='불러오기 실패 · '+e.message}
 throw e
})
