/* AN'S · ci/25 · measurement side of bench36.html. This runs only in the child document.
   No timers, data or graphics settings of the user's regular game are modified. */
;(()=>{
'use strict'
const G=window, now=()=>performance.now(), wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const send=(what,data={})=>parent.postMessage({channel:'ans36',what,...data},location.origin)
const check=(v,msg)=>{if(!v)throw Error(msg)}
const raf=()=>new Promise(ok=>requestAnimationFrame(()=>ok(now())))
const asset=(name)=>new Promise((ok,no)=>{
 const s=document.createElement('script');s.src=name+'.js?v=37.0'
 s.onload=ok;s.onerror=()=>no(Error('받기 실패 '+name));document.head.appendChild(s)
})
let safePan=0
let dead=false,loss=false,fault='',scene=null,pose=null,defaultDpr,defaultShadow,shotId=0
let startW,startH,gl,carTest=null
let bytes=0,peak=0,tracked=false
const px=new Uint8Array(4)
const notes=[]
const log=s=>notes.push(String(s).slice(0,170))
document.addEventListener('webglcontextlost',()=>{if(!dead&&!loss){loss=true;send('lost')}},true)
G.addEventListener('error',e=>{if(e.message)log(e.message)})
const watch=setInterval(()=>{
 if(dead)return
 if(G.R6Health?.lost&&!loss){loss=true;send('lost')}
 if(G.R6Health?.stopped&&!fault){
  fault=G.boot?.stats?.failure?.msg||G.R6Health.phase||'그래픽 초기화 실패'
  send('stop',{error:fault})
 }
},350)
// Record requested WebGL buffer storage, separately from the optional Chromium JS heap.
// Do not retain WebGLBuffer objects or count them as total GPU memory.
function observe(){
 const P=G.WebGL2RenderingContext?.prototype
 if(!P)return
 const map=new WeakMap(),targets=new Map()
 const save=(b,n)=>{if(!b||!Number.isFinite(n))return;bytes+=n-(map.get(b)||0);map.set(b,n);peak=Math.max(peak,bytes)}
 try{
  const bind=P.bindBuffer,put=P.bufferData,drop=P.deleteBuffer
  P.bindBuffer=function(k,b){const v=bind.apply(this,arguments);targets.set(k,b);return v}
  P.bufferData=function(k,b,h,off,len){
   const v=put.apply(this,arguments)
   let n=typeof b==='number'?b:b?.byteLength
   if(b?.BYTES_PER_ELEMENT&&(off||len))n=(len||b.length-(off||0))*b.BYTES_PER_ELEMENT
   save(targets.get(k),n);return v
  }
  P.deleteBuffer=function(b){const v=drop.apply(this,arguments);save(b,0);return v}
  tracked=true
 }catch(e){log(e)}
}
observe()
function memory(){
 const h=performance.memory?.usedJSHeapSize
 return {heap:h>0?h:null,glBuffer:tracked?bytes:null,glBufferPeak:tracked?peak:null,
   geometries:R.info.memory.geometries,textures:R.info.memory.textures}
}
function ensure(){
 check(!dead&&!loss&&!gl?.isContextLost(),'그래픽 연결 끊김')
 check(!document.hidden,'화면 숨김')
 check(!fault&&!R6Health.stopped,fault||'게임 정지')
 check(!startW||(startW===innerWidth&&startH===innerHeight),'측정 도중 화면 크기 변경')
}
let clothes
async function original(key){
 if(!['1F','2F','4F','B1'].includes(key))return
 const e=G.People6?.live,cfg=G.STAFF6_CFG
 check(e&&e.key===key&&cfg&&e.batch.prefetch,'사람 연결 실패 '+key)
 await Promise.all([e.api.ready,e.loaded])
 e.control.budget=Infinity
 cfg.keep=64;cfg.up=[0,0,0,0];cfg.down=[0,0,0,0]
 if(key==='4F'){
  // 'pool' retains the unfiltered index list. The same pool in both arms isolates
  // the difference caused by empty screen-sample rejection, not GPU uploads.
  clothes??=asset('bench36-people')
  await clothes
  G.ANS_CROWDPERF34='pool'
  check(G.ANS_WARDROBE?.version===34&&G.ANS_Crowd34,'옷장 연결 실패')
  ANS_WARDROBE.bind(e,key,{cfg});await e.loaded
  check(e.batch.perf34&&e.batch.wardrobe34,'4층 옷장 초기화 실패')
 }else{
  const queue=Object.keys(e.batch.models).filter(id=>e.batch.models[id].near!==2)
  const ids=queue.slice()
  if(cfg.near)await Promise.all(Array.from({length:4},async()=>{while(queue.length)await cfg.near(queue.shift())}))
  await e.batch.prefetch(ids)
 }
 check(Object.values(e.batch.models).every(m=>m.near===2),'인물 원본 누락')
}
async function road(){
 await asset('bench36-road')
 check(G.SameCars33&&G.Street26&&G.StreetFoot,'바깥 원본 연결 실패')
}
function meta(){
 gl=R.getContext()
 check(gl&&G.WebGL2RenderingContext&&gl instanceof WebGL2RenderingContext,'WebGL 2 필요')
 startW=innerWidth;startH=innerHeight
 defaultDpr=R.getPixelRatio()
 defaultShadow=R.shadowMap.enabled
 return {viewport:[innerWidth,innerHeight],pixels:[gl.drawingBufferWidth,gl.drawingBufferHeight],
   dpr:defaultDpr,deviceDpr:devicePixelRatio,shadow:defaultShadow,revision:THREE.REVISION,
   build:Object.fromEntries(['people6','people-4F','cars26','parking','commons'].map(k=>[k,G.PACKV?.[k+'.js']])),
   gl:gl.getParameter(gl.VERSION),renderer:gl.getParameter(gl.RENDERER),
   webglMultiDraw:!!gl.getExtension('WEBGL_multi_draw'),userAgent:navigator.userAgent,log:notes.slice()}
}
// Use the game's own frustum test to choose the crop. Never remove people, stalls or cars.
// camera limits lie half-way between the last included and the next excluded bounds.
function garagePose(stage,aim=139){
 const T=THREE,ratio=innerWidth/innerHeight
 const set=[...stage.cars.values()].filter(c=>c.show)
 let best=null
 for(let b=0;b<12;b++){
  const angle=.18+.031*b,e=1.05,x=308.65+b*.037,z=-10.45+b*.091
  const eye=new T.OrthographicCamera(-1,1,1,-1,.01,600)
  eye.position.set(Math.sin(angle)*Math.cos(e),Math.sin(e),Math.cos(angle)*Math.cos(e)).multiplyScalar(250)
  eye.position.add(new T.Vector3(x,1,z));eye.lookAt(x,1,z);eye.updateMatrixWorld()
  const d=set.map(c=>{
   const v=new T.Vector3(c.x,c.y+.8,c.z).applyMatrix4(eye.matrixWorldInverse)
   return 2*Math.max((Math.abs(v.x)-2.9)/ratio,Math.abs(v.y)-2.9)
  }).sort((a,b)=>a-b)
  if(d.length<=aim)return [x,1,z,angle,e,Math.max(171,180/ratio)]
  const gap=d[aim]-d[aim-1]
  if(!best||gap>best.gap)best={gap,p:[x,1,z,angle,e,(d[aim]+d[aim-1])/2]}
 }
 return best.p
}
function fourthPose(){
 const e=People6.live,a=e.sim.active.filter(v=>v.f===e.sim.frames['4F'])
 const lo=k=>Math.min(...a.map(v=>v[k])),hi=k=>Math.max(...a.map(v=>v[k]))
 check(a.length,'4층 손님 없음')
 const zw=hi('ry')-lo('ry'),xw=hi('rx')-lo('rx')
 const middleX=(hi('rx')+lo('rx'))/2,middleZ=(hi('ry')+lo('ry'))/2
 const positions=a.map(p=>[p.rx,17.88+(p.lift6||0),p.ry])
 // ci/25 also paints the people in the courtyard in the same batch.
 for(const o of G.Life20.center6?.poses||[])positions.push([260+o.x,o.h+.87,18-o.y])
 const aspect=innerWidth/innerHeight
 safePan=.24
 if(positions.length<=203)return [middleX,18,middleZ,0,1.04,Math.max(175,zw+12,(xw+10)/aspect)]
 let best
 for(let i=0;i<32;i++){
  const an=(i-16)*.017,p=[middleX,18,middleZ,an,1.04]
  const eye=new THREE.OrthographicCamera(-1,1,1,-1,.01,600)
  eye.position.set(Math.sin(an)*Math.cos(p[4]),Math.sin(p[4]),Math.cos(an)*Math.cos(p[4])).multiplyScalar(370)
  eye.position.add(new THREE.Vector3(...p.slice(0,3)));eye.lookAt(...p.slice(0,3));eye.updateMatrixWorld()
  const bounds=positions.map(xyz=>{
   const v=new THREE.Vector3(...xyz).applyMatrix4(eye.matrixWorldInverse)
   return 2*Math.max((Math.abs(v.x)-1.25)/aspect,Math.abs(v.y)-1.25)
  }).sort((a,b)=>a-b)
  const gap=bounds[203]-bounds[202]
  if(!best||gap>best.gap)best={p:[...p,(bounds[203]+bounds[202])/2],gap}
 }
 safePan=Math.min(.24,best.gap*Math.min(aspect,1)/6)
 return best.p
}
function ratio36(d){
 if(R.getPixelRatio()===d&&gl.drawingBufferWidth===Math.floor(innerWidth*d)&&gl.drawingBufferHeight===Math.floor(innerHeight*d))return
 R.setPixelRatio(d);R.setSize(innerWidth,innerHeight)
 clarity.reset();allocateExterior()
 if(lower)G.B5?.resize()
 dirty=true
}
function shadow36(on){
 if(on===R.shadowMap.enabled)return
 R.shadowMap.enabled=on;R.shadowMap.needsUpdate=on;sun.castShadow=on;dirty=true
}
function applyDefault(){
 ratio36(defaultDpr)
 if(!lower)shadow36(defaultShadow)
 if(G.wall36?.active)wall36.enable(false)
 G.ANS_CROWDPERF34='pool'
 if(carTest)carTest.reset()
}
function draw36(dt,index,kind){
 // Rebuild the static pass when panning. A wall test keeps the camera stationary.
 if(kind!=='wall'||index===-1){
  const p=pose.slice()
  const phase=index<0?0:Math.sin((index%24)/24*Math.PI*2)
  p[0]+=scene==='B3'?0:phase*(scene==='4F'?safePan:.38)
  if(scene==='B3')p[1]+=phase*.0001
  setPose(p)
  if(scene==='B3'){
   // Re-bake even a repeated position (same input, no drawn object removed).
   const alt=p.slice();alt[1]+=.00001;B5.pose(alt)
  }
 }
 if(!lower&&G.wall36?.active)wall36.capture(R,rt,cam,dirty)
 Rest26.begin26(now(),lower?scene:'외부')
 if(lower)drawB5(dt)
 else draw(dt)
 Rest26.finish26(now())
 shotId++
}
function sync36(){
 ensure()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
 const err=gl.getError()
 check(!gl.isContextLost()&&err===gl.NO_ERROR,'WebGL 오류 '+err)
}
function evidence(){
 const e=G.People6?.live,st=e?.api.stats(),fleet=scene==='B3'?B5.traffic:null
 const data={scene,pose:pose.slice(),dpr:R.getPixelRatio(),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],
   shadow:R.shadowMap.enabled,house:R.info.render.calls,triangles:R.info.render.triangles}
 if(scene==='OUT'){
  const r=Street26.stats
  data.road={moving:r.visible,near:r.near,mid:r.mid,tiny:r.tiny,people:r.people}
  data.base=state.base;data.moving=state.moving
  data.fixed=road26?.stage?.still?.k
  data.wall=G.wall36?{...wall36.stats}:null
  check(r.near===r.visible&&!r.tiny&&!r.mid,'거리 원본 확인 실패')
 }else if(fleet){
  const s=fleet.stage
  data.vehicles={total:fleet.count,drawn:s.still.k+s.live.k,level:s.stats.level,blocks:s.still.n+s.live.n,triangles:s.stats.tri}
  check(s.still.n<s.still.cap&&s.live.n<s.live.cap,'차량 정점 용량 초과')
  data.garage=carTest?.state()
  check(s.stats.level===0&&data.vehicles.drawn>0,'정밀 차량 없음')
 }else{
  check(e&&e.on&&st?.drawn>0&&!People6.off,'사람 그리기 누락 '+scene)
  data.people={drawn:st.near+st.mid+st.far,retail:st.drawn,center:(st.near+st.mid+st.far)-st.drawn,active:e.sim.active.length,near:st.near,mid:st.mid,far:st.far,tiers:st.tiers?.slice(),triangles:st.triangles}
  check(!st.mid&&!st.far&&st.near>=st.drawn&&st.tiers?.[0]===st.near,'인물 원본 외 단계가 섞임')
  if(scene==='4F'){
   data.wardrobe=e.batch.wardrobe34.stats?.people
   data.crowd=e.batch.perf34.stats?{...e.batch.perf34.stats}:null
   check(data.wardrobe===data.people.drawn,'옷장 인원 불일치')
  }
 }
 return JSON.parse(JSON.stringify(data))
}
// ci/25 packs each original B3 corner (position, normal and tint) into two uint32s.
// The comparison path deliberately EXPANDS the exact integer fields, without rounding
// or simplifying. Both run identical deformation, lighting and pixel shaders.
function variants36(st){
 const {mat}=st,U=mat.uniforms.m0,compact=U.value,oldVS=mat.vertexShader,baseSelect=st.select
 let full=null,wide=false,split=false,mode='기본',cid=0,proof=0
 const parts=new Map()
 function expand(){
  if(full)return
  const {width,height,data:a}=compact.image
  check(a instanceof Uint32Array&&a.length===width*height*2,'차 정점 형식 변경')
  const b=new Uint32Array(a.length*2)
  for(let i=0,j=0;i<a.length;i+=2,j+=4){
   const x=a[i],y=a[i+1]
   b[j]=x&4095;b[j+1]=(x>>>12)&4095;b[j+2]=y&8191
   b[j+3]=((x>>>24)<<19)|(y>>>13)
   check(((b[j]|(b[j+1]<<12)|((b[j+3]>>>19)<<24))>>>0)===x&&
         ((b[j+2]|(b[j+3]<<13))>>>0)===y,'정점 원본 불일치')
  }
  proof=a.length/2
  full=new THREE.DataTexture(b,width,height,THREE.RGBAIntegerFormat,THREE.UnsignedIntType)
  full.internalFormat='RGBA32UI';full.minFilter=full.magFilter=THREE.NearestFilter
  full.generateMipmaps=false;full.unpackAlignment=4;full.needsUpdate=true
 }
 function vertex(on){
  if(wide===on)return
  if(on){
   const i=oldVS.indexOf(' uvec2 w='),j=oldVS.indexOf(' vec4 A=texelFetch(cars',i)
   check(i>0&&j>i&&!mat.defines?.STREET26,'차 셰이더 형식 변경')
   expand()
   // Read the expanded XYZ lanes directly. Repacking to the compressed
   // representation here would charge an unnecessary encode to the wide arm.
   const fields=[
    ['w.x&4095u','raw36.x'],['w.x>>12&4095u','raw36.y'],['w.y&8191u','raw36.z'],
    ['w.y>>13&255u','raw36.w&255u'],['w.y>>21&255u','raw36.w>>8&255u'],
    ['w.x>>24','raw36.w>>19'],['w==uvec2(0u)','raw36==uvec4(0u)']
   ]
   let tail=oldVS.slice(j)
   for(const [a,b] of fields){
    check(tail.includes(a),'차 정점 필드 변경')
    tail=tail.replaceAll(a,b)
   }
   mat.vertexShader=oldVS.slice(0,i)+' uvec4 raw36=texelFetch(m0,at,0);\n'+tail
   U.value=full
  }else{mat.vertexShader=oldVS;U.value=compact}
  mat.needsUpdate=true;wide=on
 }
 // Preserve submission order and every source 96-corner block. Change only the
 // boundary of a draw call. Shadow quads keep their own stock pass in both arms.
 function separate(q){
  const bits=q.bit.array
  let pool=parts.get(q)
  if(!pool)parts.set(q,pool=[])
  let ix=0,i=0
  q.m.visible=false
  while(i<q.n){
   const begin=i,slot=bits[4*i+1]
   do i++;while(i<q.n&&bits[4*i+1]===slot)
   const n=i-begin
   let m=pool[ix]
   if(!m||m.geometry.attributes.bit.count<n){
    if(m){m.removeFromParent();m.geometry.dispose()}
    const g=new THREE.InstancedBufferGeometry()
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(288),3))
    g.setAttribute('bit',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage))
    m=pool[ix]=new THREE.Mesh(g,mat)
    m.name='bench36.car';m.frustumCulled=false;m.renderOrder=q.m.renderOrder
    q.m.parent.add(m)
   }
   const a=m.geometry.attributes.bit
   a.array.set(bits.subarray(begin*4,i*4));a.updateRange.count=n*4;a.needsUpdate=true
   m.geometry.instanceCount=n;m.visible=true;ix++
  }
  check(ix===q.k,'차 묶음과 대수 불일치')
  for(;ix<pool.length;ix++)pool[ix].visible=false
 }
 function batch(off){
  if(off===split)return
  if(off){
   st.select=function(size,fr,only){
    const res=baseSelect.call(st,size,fr,only)
    if(only!=='live')separate(st.still)
    separate(st.live);cid=st.still.k+st.live.k
    return res
   }
  }else{
   st.select=baseSelect
   for(const [q,pool] of parts){for(const m of pool)m.visible=false;q.m.visible=q.n>0}
  }
  split=off
 }
 function reset(){vertex(false);batch(false);mode='기본'}
 return {
  set(name){reset();if(name==='vertex')vertex(true);if(name==='batch')batch(true);mode=name},
  state:()=>({mode,wide,split,bodyDraws:split?cid:Number(st.still.k>0)+Number(st.live.k>0),
    verticesVerified:proof,textureBytes:U.value.image.data.byteLength}),
  reset,dispose(){
   reset();full?.dispose();full=null
   for(const pool of parts.values())for(const m of pool){m.removeFromParent();m.geometry.dispose()}
   parts.clear()
  }
 }
}
async function openScene(key){
 ensure()
 if(scene===key)return
 applyDefault()
 carTest?.dispose();carTest=null
 const t=now()
 if(key==='OUT'){
  if(lower)leaveB5()
  select(0);pose=readPose()
 }else{
  const result=await enterFloor(key)
  check(result&&result.level===key&&activeKey===key,'층 진입 실패 '+key+' '+(G.R6Health?.phase||''))
  pose=readPose()
  if(key==='4F')pose=fourthPose()
  if(key==='B3'){
   const fleet=B5.traffic
   check(fleet?.stage&&fleet.count,'지하 3층 차량 없음')
   if(fleet.crowd)await fleet.crowd.loaded
   pose=garagePose(fleet.stage)
   carTest=variants36(fleet.stage)
  }
  if(key==='B1')pose=[300,1.15,-13,.13,1.01,Math.max(144,98*innerHeight/innerWidth)]
 }
 scene=key
 ensure()
 // One fully drawn frame, including the requested people/vehicles, before the timer stops.
 draw36(0,-1,'base')
 sync36()
 const end=now()
 return {open:key==='OUT'?end:end-t,entry:t,completed:end,proof:evidence(),memory:memory()}
}
function configure(kind,value){
 applyDefault()
 if(kind==='shadow')shadow36(value)
 if(kind==='wall')wall36.enable(!!value)
 if(kind==='crowd')G.ANS_CROWDPERF34=value?true:'pool'
 if(kind==='scale')ratio36(value)
 if(kind==='vertex'||kind==='batch')carTest.set(value?kind:'default')
}
function checkMode(kind,value,v){
 if(kind==='scale')check(Math.abs(v.dpr-value)<.001&&v.size[0]===Math.floor(startW*value)&&v.size[1]===Math.floor(startH*value),'화면 배율 미적용')
 if(kind==='shadow')check(v.shadow===value,'그림자 전환 실패')
 if(kind==='wall'&&value)check(v.wall?.maps>0&&!v.wall.depthError&&v.wall.tests>0,'깊이 검사 미작동')
 if(kind==='vertex')check(v.garage?.wide===value&&(!value||v.garage.verticesVerified>0),'정점 전환 실패')
 if(kind==='batch')check(v.garage?.split===value&&(!value||v.garage.bodyDraws===v.vehicles.drawn),'차량 분리 실패')
 if(kind==='crowd')check(value?(v.crowd?.active===v.people.drawn&&v.crowd.blocks>0):(v.crowd?.active===v.people.drawn&&v.crowd.blocks===0&&!v.crowd.skip),'사람 세모 판정 미작동')
}
const cool=async ms=>{await wait(ms);ensure()}
function sameSize(a,b){return a.size[0]===b.size[0]&&a.size[1]===b.size[1]}
// Use the complete current framebuffer, only outside timing loops. This guards
// against a "fast" arm that silently failed to draw part of the scene.
function shot(){
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const a=new Uint8Array(w*h*4)
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
 check(gl.getError()===gl.NO_ERROR&&!gl.isContextLost(),'비교 화면 읽기 실패')
 const image=new Uint32Array(a.buffer)
 check(image.some(v=>v!==image[0]),'한 색만 나온 비교 화면')
 return image
}
const delta=(a,b)=>{if(!a||!b||a.length!==b.length)return null;let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n}
function defaults(kind){return kind==='scale'?defaultDpr:kind==='shadow'?defaultShadow:false}
async function prepare(kind,value){
 const before=now()
 configure(kind,value)
 await raf();ensure()
 draw36(0,-1,kind)
 sync36()
 if(kind==='wall'&&value){
  const maps=wall36.stats.maps
  for(let i=0;i<18&&maps===wall36.stats.maps;i++){
   await raf();ensure()
   wall36.capture(R,rt,cam,false);gl.flush()
  }
  check(wall36.stats.maps>maps,'깊이 자료를 못 받음')
 }
 await raf();ensure()
 draw36(0,0,kind);sync36()
 const v=evidence()
 checkMode(kind,value,v)
 return {v,cost:now()-before}
}
// A frame runs from one animation callback to the next, with WebGL work bounded
// to one pending frame. Never time only the asynchronous render() return.
async function frame(kind,i,simulate){
 ensure()
 const t=now()
 draw36(simulate?1/60:0,i,kind)
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 check(fence,'그래픽 동기화 실패')
 gl.flush()
 const issued=now()
 let end,flag
 try{
  do{
   end=await raf()
   ensure()
   flag=gl.clientWaitSync(fence,0,0)
   check(flag!==gl.WAIT_FAILED&&end-t<5500,'그래픽 응답 지연')
  }while(flag===gl.TIMEOUT_EXPIRED)
 }finally{gl.deleteSync(fence)}
 return [end-t,issued-t]
}
function newSeries(value){return {value,intervals:[],submits:[],blocks:[],prep:[],proof:null}}
const round=n=>Math.round(n*100)/100
async function block(s,kind,ms,min,max,simulate,read){
 const a=await prepare(kind,s.value)
 s.prep.push(round(a.cost))
 if(read)read(shot())
 const t=now(),from=s.intervals.length
 const hidden=G.wall36?.stats.hidden||0
 for(let j=0;j<max;j++){
  const [dt,cpu]=await frame(kind,j+1,simulate)
  if(scene==='4F'||scene==='B3'){
   const n=scene==='4F'?People6.live?.batch.wardrobe34?.stats?.people:B5.traffic?.stage.stats.cars
   s.minDrawn=Math.min(s.minDrawn??Infinity,n)
   s.maxDrawn=Math.max(s.maxDrawn??0,n)
  }
  s.intervals.push(round(dt));s.submits.push(round(cpu))
  const elapsed=now()-t
  if((j+1>=min&&elapsed>=ms)||elapsed>Math.max(ms*2.1,kind==='base'?3600:2350))break
 }
 check(gl.getError()===gl.NO_ERROR,'그리기 오류')
 const v=evidence()
 checkMode(kind,s.value,v)
 s.proof=v
 s.blocks.push({offset:from,n:s.intervals.length-from,bytes:memory(),hidden:(G.wall36?.stats.hidden||0)-hidden})
 s.memory=memory()
}
async function run(job,options){
 ensure()
 const opened=await openScene(job.scene)
 const result={scene:job.scene,kind:job.kind,opened:opened||null,settings:{dpr:defaultDpr,shadow:defaultShadow,
  animation:job.kind==='base'&&!['4F','B3'].includes(scene),camera:job.kind==='wall'?'fixed':'pan',
  clock:'RAF+WebGL2 fence',shape:'original'},samples:[]}
 const kind=job.kind
 if(kind==='base'){
  const s=newSeries(null)
  await block(s,kind,options.live,24,100,result.settings.animation)
  result.samples.push(s)
  result.open=opened?.open??null
  return result
 }
 const normal=defaults(kind),choices=kind==='scale'?[1,1.5,2].filter(x=>x!==normal):[!normal]
 const series=[normal,...choices].map(newSeries)
 // Hold the same look through the back of the building towards the road.
 // This deliberately challenges occlusion rather than benchmarking empty sky.
 const previousPose=pose
 if(kind==='wall')pose=[302,17,8,Math.PI,.19,Math.max(178,183*innerHeight/innerWidth)]
 const exact=kind!=='scale'
 const sequence=series.map((s,i)=>i)
 let reference
 try{
  // First half forward and second half reversed. Each sample begins at the same pose.
  for(const pass of [0,1]){
   const order=pass?sequence.slice().reverse():sequence
   for(const k of order){
    const s=series[k]
    await block(s,kind,options.pair,12,42,false,
      pass===0&&exact?(image=>{if(k===0)reference=image;else s.changedPixels=delta(reference,image)}):null)
    if(!pass&&k===series.length-1)reference=null
    await cool(options.breath)
   }
  }
  for(const s of series.slice(1)){
   check(kind==='scale'||sameSize(s.proof,series[0].proof),'비교 화면 크기 불일치')
   check(s.proof.pose.every((v,i)=>v===series[0].proof.pose[i]),'비교 시점 불일치')
   if(kind==='wall')s.excluded=s.blocks.reduce((n,x)=>n+x.hidden,0)
  }
  result.samples=series
  return result
 }finally{
  reference=null
  pose=previousPose
  applyDefault()
  if(carTest&&kind==='vertex')carTest.dispose()
 }
}
function release(){
 dead=true;clearInterval(watch)
 try{G.Cars26?.worker?.terminate()}catch{}
 try{R.forceContextLoss()}catch{}
}
G.Bench36={road,original,run,meta,release,get scene(){return scene},get count(){return shotId}}
addEventListener('load',async()=>{
 try{
  check(G.ready,'게임 시작 함수 없음')
  check(await G.ready&&!G.R6Health.stopped,'첫 화면 열기 실패 '+G.R6Health.phase)
  const info=meta()
  check(info.revision==='147','Three.js 판 확인 필요')
  check(G.wall36&&streetOn26,'거리 여행자 미연결')
  send('ready',{info})
 }catch(e){send('stop',{error:String(e)})}
},{once:true})
})()
