'use strict'
const $=id=>document.getElementById(id)
const canvasHost=$('models'),image=$('reference'),stage=$('stage'),message=$('message')
canvasHost.append(canvas)
const people=['01','02','05']
const state={layout:3,person:'',loaded:'',yaw:0,pitch:0,size:'full',factor:1,shift:0,offset:0,side:null,spin:false,mode:'rest',paused:false,clock:0}
let current=null,loading=0,needsFrame=true,previous=0,firstDraw=null
const fresh=invalidate
function check(group,value){
 document.querySelectorAll('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[group]===String(value)))
}
function bindGroup(name,action){
 for(const b of document.querySelectorAll('[data-'+name+']'))b.onclick=()=>action(b.dataset[name])
}
function errorText(msg){
 message.replaceChildren(document.createTextNode(msg))
 message.hidden=false
 const retry=document.createElement('button');retry.textContent='다시 시도';retry.onclick=()=>select(state.person);message.append(retry)
}
const roles={front:'정면',side:'옆면'}
function adjustReference(){
 const angle=((state.yaw%360)+360)%360
 const side=state.side??(angle>45.01&&angle<154.99)
 const kind=side?'side':'front'
 const uri='input/'+state.person+'_'+kind+'.png'
 if(uri===image.getAttribute('src'))return
 image.src=uri;image.alt=state.person+'번 '+roles[kind]+' 전신 원화'
 $('refSwap').firstElementChild.textContent=roles[kind]
 $('refSwap').setAttribute('aria-label','원화 '+roles[side?'front':'side']+'으로 전환')
}
image.onload=fresh
image.onerror=()=>errorText('원화를 찾을 수 없습니다.')
function updateMetrics(){
 const ref=records[state.person]
 $('oldCount').textContent=ref.old.tri.toLocaleString('ko-KR')+' △'
 $('newCount').textContent=ref.new.tri.toLocaleString('ko-KR')+' △'
 $('details').textContent=ref.fallback?'화면 점검용 복제본':ref.new.tex.join(' × ')+'  ·  '+(ref.new.size/1e6).toFixed(2)+' MB'
}
async function select(person){
 if(!people.includes(person))return
 const id=++loading
 state.person=person
 check('person',person)
 $('save').disabled=true
 canvas.style.visibility='hidden'
 adjustReference();updateMetrics()
 message.hidden=false;message.textContent='모형을 불러오는 중입니다.'
 const one={old:null,new:null}
 try{
  one.old=await openModel(person,'old')
  if(id!==loading)return
  one.new=await openModel(person,'new')
  if(id!==loading)return
  dispose(current?.old);dispose(current?.new)
  current=one;state.loaded=person
  $('save').disabled=!!records[person].fallback
  canvas.style.visibility='';message.hidden=true;fresh()
 }catch(e){
  if(id===loading)errorText('모형을 읽지 못했습니다. ZIP 압축을 먼저 풀어 주세요.')
  console.error(e)
 }finally{
  if(current!==one){dispose(one.old);dispose(one.new)}
 }
}
async function downloadGLB(){
 const id=state.loaded+'_new'
 const txt=await fetchData(id)
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(txt):Uint8Array.from(atob(txt),x=>x.charCodeAt(0))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
 a.download=state.loaded+'.glb'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
function layout(value){
 state.layout=limit(Number(value)||3,1,3)
 stage.className='layout'+state.layout
 check('layout',state.layout);fresh()
}
function setSpin(on){
 state.spin=on;$('spin').setAttribute('aria-pressed',on);if(on)check('angle','')
 fresh()
}
function setAngle(angle){
 setSpin(false)
 state.yaw=Number(angle);state.pitch=0
 state.side=null;state.offset=0;check('angle',state.yaw);fresh()
}
function setSize(key){
 state.size=key;state.factor=1;state.shift=0;state.offset=0
 check('size',key);fresh()
}
function pause(yes){
 state.paused=yes
 const b=$('pause')
 b.disabled=state.mode==='rest'
 b.title=yes?'다시 재생':'일시 정지'
 b.setAttribute('aria-label',b.title)
 b.innerHTML=yes?'<svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 6v12m6-12v12" stroke-width="3"/></svg>'
 fresh()
}
function motion(key){
 state.mode=key;state.clock=0;pause(false)
 check('motion',key);fresh()
}
function wheelZoom(scale){
 state.factor=limit(state.factor*scale,.095,1.9)
 check('size','');fresh()
}
function reset(){
 setAngle(0);setSize('full');layout(3);motion('rest')
}
function targetFrame(w,h){
 const aspect=w/h
 const span0=({full:1.08,bust:.36,face:.20})[state.size]
 const minWidth=({full:state.mode==='walk'?.46:.338,bust:.325,face:.18})[state.size]
 const range=Math.max(span0,minWidth/aspect)
 const span=limit(state.factor*range,.078,Math.max(1.55,.39/aspect))
 const focus=state.size==='full'?
   .50+Math.max(0,.50-span*.5):
   Math.max(.5,1+(state.size==='face'?.016:.01)-span*.5)
 return {span,focus:limit(focus+state.shift,-.05,1.05)}
}
function redraw(){
 const rect=canvasHost.getBoundingClientRect()
 if(!current||!rect.width||!rect.height)return
 const ratio=Math.min(2,Math.max(rect.width<680?2:1.35,window.devicePixelRatio||1),3840/Math.max(rect.width,rect.height))
 const count=state.layout===1?1:2
 const w=Math.max(1,Math.round(rect.width*ratio/count)),h=Math.max(1,Math.round(rect.height*ratio))
 const {focus,span}=targetFrame(w,h)
 const phase=state.mode==='rest'?-1:state.clock/({walk:1.04,idle:4.6,bow:2.08}[state.mode])%1
 sizeStage(w*count,h)
 if(count===2)paint(current.old,0,0,w,h,state.yaw,state.pitch,span,focus,state.mode,phase,state.offset)
 paint(current.new,(count-1)*w,0,w,h,state.yaw,state.pitch,span,focus,state.mode,phase,state.offset)
 if(state.layout===3){
  adjustReference()
  const scale=rect.height/span
  image.style.height=scale+'px'
  image.style.top=(rect.height/2-(1-focus)*scale)+'px'
  image.style.left='calc(50% - '+(state.offset*scale)+'px)'
  image.style.transform='translateX(-50%)'
 }
}
let pending=0
function render(ms){
 pending=0
 const delta=previous?limit((ms-previous)*.001,0,.065):0
 previous=ms
 if(state.spin){state.yaw=(state.yaw+25*delta)%360;needsFrame=true}
 if(state.mode!=='rest'&&!state.paused){state.clock+=delta;needsFrame=true}
 if(needsFrame&&current){needsFrame=false;redraw()}
 if(state.spin||(state.mode!=='rest'&&!state.paused))pending=requestAnimationFrame(render)
}
function invalidate(){
 needsFrame=true
 if(!pending)pending=requestAnimationFrame(render)
}
const points=new Map()
let lastTap=0,lastPlace=null,anchor=null
function pointerSet(){
 const arr=Array.from(points.values())
 if(!arr.length){anchor=null;return}
 const [a,b]=arr
 const {width,height}=canvasHost.getBoundingClientRect()
 const span=targetFrame(width/(state.layout===1?1:2),height).span
 anchor={...state,x:a.x,y:a.y,cx:b?(a.x+b.x)*.5:a.x,cy:b?(a.y+b.y)*.5:a.y,unit:span/height,sep:b?Math.hypot(a.x-b.x,a.y-b.y):0,pan:a.pan}
}
canvasHost.onpointerdown=e=>{
 if(points.size>=2)return
 canvasHost.setPointerCapture(e.pointerId)
 setSpin(false)
 points.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2,moved:false})
 if(points.size===2)points.forEach(p=>p.moved=true)
 pointerSet()
}
canvasHost.onpointermove=e=>{
 const rec=points.get(e.pointerId)
 if(!rec||!anchor)return
 rec.x=e.clientX;rec.y=e.clientY
 const dx=rec.x-anchor.x,dy=rec.y-anchor.y
 if(!rec.moved&&Math.hypot(dx,dy)<3)return
 rec.moved=true
 const [a,b]=points.values()
 if(b||anchor.pan){
  const cx=b?(a.x+b.x)/2:a.x,cy=b?(a.y+b.y)/2:a.y
  if(b&&anchor.sep>0){
   const sep=Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))
   state.factor=limit(anchor.factor*anchor.sep/sep,.095,1.9)
   check('size','')
  }
  state.shift=limit(anchor.shift+(cy-anchor.cy)*anchor.unit,-1,1)
  state.offset=limit(anchor.offset-(cx-anchor.cx)*anchor.unit,-.25,.25)
 }else{
  state.yaw=anchor.yaw-dx*.52
  state.pitch=limit(anchor.pitch+dy*.26,-65,65)
  state.side=null;check('angle','')
 }
 fresh()
}
function up(e){
 const ptr=points.get(e.pointerId)
 if(!ptr)return
 points.delete(e.pointerId);pointerSet()
 if(!ptr.moved&&e.type==='pointerup'){
  const t=performance.now()
  if(lastPlace&&t-lastTap<350&&Math.hypot(e.clientX-lastPlace.x,e.clientY-lastPlace.y)<28){
   setSize(state.size==='face'?'full':'face');lastTap=0;lastPlace=null
  }else{lastTap=t;lastPlace=ptr}
 }
}
canvasHost.onpointerup=canvasHost.onlostpointercapture=canvasHost.onpointercancel=up
canvasHost.oncontextmenu=e=>e.preventDefault()
canvasHost.addEventListener('wheel',e=>{e.preventDefault();wheelZoom(Math.exp(limit(e.deltaY*.0015,-.4,.4)))},{passive:false})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();message.textContent='화면을 다시 연결하고 있습니다.';message.hidden=false})
canvas.addEventListener('webglcontextrestored',()=>{message.hidden=true;fresh()})
$('save').onclick=downloadGLB
$('refSwap').onclick=()=>{state.side=!image.src.endsWith('_side.png');adjustReference()}
$('reset').onclick=reset
$('spin').onclick=()=>setSpin(!state.spin)
$('pause').onclick=()=>pause(!state.paused)
bindGroup('person',select)
bindGroup('layout',layout)
bindGroup('angle',setAngle)
bindGroup('size',setSize)
bindGroup('motion',motion)
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  select(people[(people.indexOf(state.person)+(e.key==='ArrowRight'?1:2))%3])
 }
 if(e.key==='Escape')reset()
})
new ResizeObserver(fresh).observe(canvasHost)
reset()
if(['1','2','3'].includes(params.get('layout')))layout(params.get('layout'))
if(['front','side','45','rear','back'].includes(params.get('view')))setAngle(({front:0,side:90,'45':45,rear:135,back:180})[params.get('view')])
if(['full','bust','face'].includes(params.get('zoom')))setSize(params.get('zoom'))
const ready=select(people.includes(params.get('person'))?params.get('person'):people[0])
if(hostMode&&params.has('test')){
 const s=document.createElement('script');s.src='src/test.js';document.head.append(s)
}
