const $=id=>document.getElementById(id)
const actions={idle:'제자리 대기',walk:'걷기',bow:'손 모아 인사',stock:'상품 정리',guide:'방향 안내'}
function fullCount(g){let n=0;g.traverseVisible(o=>{if(o.isMesh)n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});return n}
function init(){
 try{world()}catch(e){$('loading').textContent='3D 화면을 열 수 없습니다. '+e.message;return}
 const stage=$('stage'),screen=$('screen'),art=$('art')
 const state={mode:'idle',time:0,playing:true,paired:false,side:false,spin:false,cam:'mid',angle:0,tilt:0,zoom:1,quality:-1}
 const tri=people.map(p=>{p.visible=true;let n=fullCount(p);p.visible=false;return n})
 const draws=people.map(p=>{let n=0;p.traverse(o=>{if(o.isMesh)n++});return n})
 let dirty=true,last=performance.now(),request=0,visible=true,once='',refKey='',lost=false
 const test=location.search.includes('studio')
 if(test){draw({});$('loading').hidden=true;window.go=true;return}
 const buttons=(type,code)=>document.querySelectorAll('[data-'+type+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[type]===code))
 function sync(){
  buttons('cam',state.zoom===1?state.cam:'');buttons('act',state.mode)
  $('actionName').textContent=actions[state.mode]
  $('spin').setAttribute('aria-pressed',state.spin)
  $('compare').setAttribute('aria-pressed',state.paired)
  $('compare').querySelector('span').textContent=state.paired?'비교 닫기':'견본 비교'
  $('room').classList.toggle('paired',state.paired)
  $('side').textContent=state.side?'정면 보기':'옆면 보기'
  $('play').setAttribute('aria-label',state.playing?'일시 정지':'재생')
  $('stateIcon').setAttribute('d',state.playing?'M6 5h4v14H6zm8 0h4v14h-4z':'M6 4v16l14-8Z')
  dirty=true
 }
 function resize(){
  let dpr=min(2,devicePixelRatio),w=screen.clientWidth,h=screen.clientHeight
  if(w<=0||h<=0)return
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  art.width=Math.round(w*dpr);art.height=Math.round(h*dpr);refKey='';dirty=true
 }
 function preset(){
  let {mode,cam,paired,side,zoom,angle,tilt}=state,portrait=cam==='portrait',near=cam==='near',far=cam==='far'
  let stock=mode==='stock',guide=mode==='guide',bow=mode==='bow',walk=mode==='walk'
  let h=screen.clientHeight,w=screen.clientWidth
  let small=innerWidth<=870||innerHeight<=570,land=innerHeight<=510&&innerWidth>innerHeight
  let margin=land?8:small?55:(paired||w/h<1.45?63:5),bottom=paired?34:small?24:10
  let space=max(92,h-margin-bottom)
  let defaultYaw=portrait?(stock?-.63:guide?.46:.45):stock?-.72:guide?.21:bow?-.64:walk?.86:.195
  let yaw=(paired?side?PI/2:0:defaultYaw)+angle
  let pitch=max(-.08,min(1.33,(paired?0:portrait?.064:far?.48:stock?.285:near?.046:.125)+tilt))
  let span=near?bow?1210:stock?1110:guide?1120:985:far?6500:paired?1700:1870
  let x=stock?-38:guide?190:0,z=stock?174:0,y=near?stock?1087:bow?1030:1130:far?670:paired?800:775
  if(stock||guide){x*=cos(yaw);z-=x*sin(yaw)*.22}
  let minWidth=guide?(near?962:1060):stock?(near?936:1075):walk?710:near?525:590
  if(portrait){y=1392;x=z=0;span=454;minWidth=272}
  let activeSpan=span/zoom
  let total=max(activeSpan*h/space,minWidth*h/(w*zoom))
  let lift=(margin-bottom)*.5*total/h
  let lod=state.quality<0?(activeSpan<2330?0:activeSpan<5000?1:2):state.quality
  // Pan in the camera's upright direction so preset margins also work when viewing from above.
  return {mode,time:state.time,yaw,pitch,lod,x:x-lift*sin(yaw)*sin(pitch),y:y+lift*cos(pitch),z:z-lift*cos(yaw)*sin(pitch),span:total,portrait,bare:paired,refY:y+lift}
 }
 function paint(view){
  let key=[art.width,art.height,state.side,view.refY,view.span].join()
  if(key===refKey)return;refKey=key
  let c=art.getContext('2d'),w=art.width,h=art.height,s=h/view.span
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.imageSmoothingQuality='high'
  let cx=state.side?1500:907,sy=1680-view.refY
  c.drawImage(refImage,cx-284,25,568,1698,w/2-284*s,h/2+(25-sy)*s,568*s,1698*s)
 }
 function frame(){
  if(lost)return
  const view=preset();draw(view)
  if(state.paired)paint(view)
  const t=state.time%sizes[state.mode],p=t/sizes[state.mode]
  $('scrub').value=Math.round(p*1000);$('scrub').style.setProperty('--pct',p*100+'%')
  $('clock').textContent=t.toFixed(1)+' / '+sizes[state.mode].toFixed(1)+' s'
  if(view.lod!==once){
   once=view.lod;$('detail').textContent=['정밀','표준','간소화'][once]+'  ·  '+tri[once].toLocaleString('en-US')+' △  ·  '+draws[once]+'회'
  }
  dirty=false
 }
 function run(now){
  let dt=min(.12,max(0,(now-last)/1000));last=now
  if(visible&&!lost){
   if(state.playing)state.time+=dt
   if(state.spin)state.angle=(state.angle+dt*.46)%tau
   if(state.playing||state.spin||dirty)frame()
  }
  request=requestAnimationFrame(run)
 }
 function reset(cam='mid'){
  Object.assign(state,{cam,quality:-1,zoom:1,angle:0,tilt:0,spin:false});sync()
 }
 function select(mode){
  Object.assign(state,{mode,time:0,playing:true,zoom:1,angle:0,tilt:0,spin:false})
  sync()
 }
 document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>reset(b.dataset.cam))
 document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>select(b.dataset.act))
 $('compare').onclick=()=>{
  state.paired=!state.paired;state.side=false
  if(state.paired)select('idle')
  reset();resize()
 }
 $('side').onclick=()=>{state.side=!state.side;reset(state.cam)}
 $('detail').onclick=()=>{state.quality=(preset().lod+1)%3;dirty=true}
 $('spin').onclick=()=>{state.spin=!state.spin;sync()}
 $('reset').onclick=()=>{state.side=false;reset()}
 $('play').onclick=()=>{state.playing=!state.playing;sync()}
 $('restart').onclick=()=>{state.playing=true;state.time=0;sync()}
 $('scrub').oninput=e=>{
  const len=sizes[state.mode]
  state.time=(Math.floor(state.time/len)+min(.99999,Number(e.target.value)/1000))*len
  state.playing=false;sync()
 }
 const pointers=new Map
 function dist(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function scaleBy(f){
  let span=state.cam==='portrait'?454:state.cam==='near'?985:state.cam==='far'?6500:1870
  state.quality=-1;state.zoom=max(span/12500,min(span/272,state.zoom*f));sync()
 }
 stage.onpointerdown=e=>{
  stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});state.spin=false;sync()
 }
 stage.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  let a=pointers.get(e.pointerId),prev=pointers.size>=2?dist():0
  if(pointers.size===1){
   state.angle-=(e.clientX-a.x)*.009
   state.tilt=max(-.5,min(1.26,state.tilt+(e.clientY-a.y)*.006))
  }
  a.x=e.clientX;a.y=e.clientY
  if(prev>4)scaleBy(dist()/prev)
  dirty=true
 }
 stage.onpointercancel=stage.onlostpointercapture=stage.onpointerup=e=>pointers.delete(e.pointerId)
 stage.onwheel=e=>{e.preventDefault();scaleBy(exp(-e.deltaY*.0014))}
 stage.ondblclick=()=>reset()
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;last=performance.now();dirty=true})
 stage.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;$('loading').hidden=false;$('loading').textContent='화면 복구 중 · 다시 열려면 여기를 누르세요';$('loading').onclick=()=>location.reload()})
 stage.addEventListener('webglcontextrestored',()=>{lost=false;$('loading').hidden=true;dirty=true})
 new ResizeObserver(resize).observe(screen);window.addEventListener('resize',resize)
 window.personDemo={state,select,reset,tri,frame,preset,sync,resize}
 sync();resize();frame();$('loading').hidden=true;window.go=true
 request=requestAnimationFrame(run)
}
