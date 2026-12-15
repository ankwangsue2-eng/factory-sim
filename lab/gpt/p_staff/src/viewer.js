// Offline viewer. One animated mannequin and one decoded reference at a time.
const el=id=>document.getElementById(id)
const REF={
 brand:[906,102,1682,233,360,'블랙 니트와 일자 바지'],desk:[906,102,1684,233,345,'아이보리 재킷과 실크 스카프'],
 security:[906,102,1681,233,340,'정장과 무전기 · 남성형'],cleaner:[884,138,1672,266,354,'베이지 작업복과 허리 앞치마'],
 tech:[846,109,1680,234,370,'브라운 재킷과 공구 벨트'],valet:[782,100,1679,228,343,'차콜 조끼와 흰 장갑'],
 park:[754,114,1678,253,389,'반사띠 점퍼와 경광봉'],cook:[776,119,1675,252,380,'위생모와 가슴 앞치마'],
 cinema:[766,116,1676,252,348,'검은 캡과 짧은 앞치마'],office:[642,97,1681,226,347,'라운드 니트와 사원증']}
const ANGLES={brand:.43,desk:.32,security:.72,cleaner:-.83,tech:-.44,valet:-.57,park:-.24,cook:-.62,cinema:.62,office:-.61}
const query=new URLSearchParams(location.search)
let resolution=min(2,max(0,parseInt(query.get('lod'))||0))
const view={id:ORDER.includes(query.get('job'))?query.get('job'):'brand',active:query.has('act')?query.get('act')!=='idle':false,time:0,spin:false,playing:true,cam:'full',compare:false,yaw:.18,pitch:.07,zoom:1}
let busy=false,token=0,stamp=performance.now(),dirty=true,refTag='',span0=0
const spanSec=()=>view.active?ROLES[view.id].duration:6.4
const compact=()=>innerWidth<=820&&innerHeight>=innerWidth
function syncUI(){
 const {id,active,playing,compare,spin,cam}=view,job=ROLES[id],idx=ORDER.indexOf(id)
 el('num').textContent=String(idx+1).padStart(2,0)+' / 10'
 el('name').textContent=job.name;el('material').textContent=REF[id][5]
 el('source').textContent=id==='security'?'원화 · 여성':'원화'
 el('renderTag').textContent=id==='security'?'3D · 남성':'3D 모형'
 el('act').textContent=job.action
 for(let [name,value] of Object.entries({act:active,idle:!active,spin,compare}))el(name).setAttribute('aria-pressed',value)
 el('compare').querySelector('span').textContent=compare?'비교 닫기':'원화 비교'
 el('play').setAttribute('aria-label',playing?'일시 정지':'재생')
 el('playIcon').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3v18l14-9Z')
 el('bodyView').classList.toggle('pair',compare)
 document.querySelectorAll('[data-cam]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cam===cam))
 document.querySelectorAll('[data-job]').forEach(b=>b.setAttribute('aria-current',b.dataset.job===id))
 dirty=true
}
function frameCamera(front){
 view.spin=false;view.zoom=1
 view.yaw=front||view.compare?0:view.cam==='face'?-.21:view.active?ANGLES[view.id]:0
 view.pitch=front||view.compare?.012:view.cam==='face'?.025:view.active&&view.id==='cook'?.23:view.id==='cleaner'&&view.active?.146:.013
}
function resizeView(){
 let box=el('space'),w=box.clientWidth,h=box.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(min(2,devicePixelRatio||1));renderer.setSize(w,h,false)
 dirty=true;refTag=''
}
async function choose(id,fromNav=false){
 const serial=++token
 busy=true
 view.id=id;view.time=0
 frameCamera(false);syncUI()
 if(fromNav)document.querySelector('[data-job="'+id+'"]').scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'})
 el('loading').hidden=false
 try{
   await imageFor(id)
   if(serial!==token)return
   for(let key in images)if(key!==id)delete images[key]
   dropStaff(id+resolution)
   resizeView();show(id,resolution)
   view.time=view.active?spanSec()*(id==='park'?.34:.30):0
   el('loading').hidden=true;busy=false;dirty=true;stamp=performance.now()
 }catch(e){busy=false;showError(e)}
}
function showError(e){
 let msg=el('loading');msg.textContent='불러오기 실패 · '+e.message
 msg.hidden=false;msg.style.whiteSpace='normal'
 const b=document.createElement('button');b.textContent='다시 시도';b.onclick=()=>location.reload()
 msg.appendChild(b);busy=true;console.error(e)
}
function cameraOptions(){
 const {id,cam,active,yaw,pitch,zoom,time,compare}=view,sy=FIT[id][1]
 const w=el('space').clientWidth,h=el('space').clientHeight,portrait=compact(),face=cam==='face',top=cam==='top'
 const roof=portrait?compare?45:58:compare?48:16,foot=portrait?56:compare?30:13
 const usable=max(100,h-roof-foot)
 const cart=active&&id==='cleaner',arms=active&&(id==='park'||id==='desk'),peak=id==='cook'?1650:1614
 let span=face?479:top?1020:peak+134
 let y=face?1412:top?1160:peak*.49
 let x=0,z=face?20:top?42:0
 let needed=face?264:top?550:625
 if(active&&!face){
   if(cart){needed=top?804:1530;z=top?145:435}
   if(arms){needed=id==='park'?1190:1000;x=id==='park'?-116:138}
   if(id==='security')needed=850
   if(['brand','valet','cinema','office','cook'].includes(id)){
     z=top?124:100;needed=(id==='cinema'?900:814)
   }
 }
 if(compare&&!active&&!face&&!top)needed=id==='park'?880:592
 if(compare&&active&&cart&&abs(yaw)<.24)needed=796
 if(compare&&face)needed=293
 span=max(span*h/usable,needed*h/w)*sy/zoom
 span0=span
 y=y*sy+(roof-foot)*.5*span/h
 if(face)y+=((id==='cook'||id==='park')?20:0)
 const floorY=h*.5+(y*cos(pitch)+(100-z)*sin(pitch))*h/span
 let e=el('floorShadow')
 e.style.display=compare||top||face||zoom>1.14?'none':''
 e.style.top=(floorY+22*h/span)+'px'
 e.style.left=(w*.5+(-x*cos(yaw)-(100-z)*sin(yaw))*h/span)+'px'
 e.style.width=((cart?2240:1460)*h/span)+'px'
 const detail=resolution
 const lod=detail===null?0:Math.min(2,Math.max(0,parseInt(detail)||0))
 if(figures.size>1)dropStaff(id+lod)
 return {id,active,lod,time,span,yaw,pitch,x,y,z,bare:compare||top||face||zoom>1.35}
}
function setReference(options){
 if(!view.compare)return
 const sheet=el('sheet'),{clientWidth:w,clientHeight:h}=sheet
 const {id,cam,zoom}=view,img=images[id],ref=REF[id]
 const key=[w,h,id,cam,zoom,options.span].join('/')
 if(key===refTag||!w||!h||!img)return
 refTag=key
 let dpr=min(devicePixelRatio,2),s=sheet.getContext('2d')
 sheet.width=w*dpr;sheet.height=h*dpr;s.scale(dpr,dpr)
 let [x,top,bottom,eye]=ref
 const face=cam==='face',upper=cam==='top'
 let photoTall=bottom-top,originalH=photoTall*options.span/(FIT[id][1]*1614)
 let y=face?eye+62:upper?top+.274*photoTall:(top+bottom)/2
 let sc=h/originalH
 s.fillStyle='white';s.fillRect(0,0,w,h);s.save()
 let correction=compact()?-5:9
 s.beginPath();s.rect(0,0,w/2+(id==='park'?397:357)*sc,h);s.clip()
 s.drawImage(img,w/2-x*sc,h/2+correction-y*sc,img.width*sc,img.height*sc);s.restore()
}
function repaint(){
 const opts=cameraOptions(),stats=draw(opts)
 setReference(opts)
 const duration=spanSec(),t=view.time%duration
 el('scrub').value=1000*t/duration
 el('clock').textContent=t.toFixed(1)+' / '+duration.toFixed(1)+' s'
 window.stats=stats;dirty=false
}
function animate(now){
 const dt=max(0,min(.06,(now-stamp)*.001));stamp=now
 if(!busy&&!document.hidden){
   if(view.playing)view.time+=dt
   if(view.spin)view.yaw+=dt*.43
   if(dirty||view.playing||view.spin){try{repaint()}catch(e){showError(e)}}
 }
 requestAnimationFrame(animate)
}
function controls(){
 el('detailLevel').value=resolution
 el('detailLevel').onchange=e=>{
   resolution=+e.target.value
   dropStaff(view.id+resolution);dirty=true;syncUI()
 }
 
 for(let id of ORDER){
  let b=document.createElement('button'),im=new Image()
  im.src=PORTRAITS[id];im.alt='';b.dataset.job=id
  b.append(im,document.createTextNode(ROLES[id].name));el('jobs').append(b)
  b.onclick=()=>choose(id,true)
 }
 for(let active of [false,true])el(active?'act':'idle').onclick=()=>{
  view.active=active;view.time=0;view.playing=true;frameCamera(false);syncUI()
 }
 document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{
   view.cam=b.dataset.cam;view.zoom=1
   if(view.cam==='face'&&abs(view.yaw)<1.05){view.yaw=view.compare?0:-.18;view.pitch=.018}
   syncUI()
 })
 el('play').onclick=()=>{view.playing=!view.playing;syncUI()}
 el('compare').onclick=()=>{
  view.compare=!view.compare;frameCamera(view.compare)
  if(view.compare){view.active=false;view.time=0}
  syncUI();resizeView()
 }
 el('spin').onclick=()=>{view.spin=!view.spin;syncUI()}
 el('reset').onclick=()=>{frameCamera(true);syncUI()}
 el('scrub').oninput=e=>{view.playing=false;view.time=min(.999999,+e.target.value*.001)*spanSec();syncUI()}
 const pointers=new Map
 let last=0
 const distance=()=>{let [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 const zoom=delta=>{view.zoom=max(.56,min(3.1,view.zoom*delta));dirty=true}
 canvas.onpointerdown=e=>{
  pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId)
  view.spin=false;if(pointers.size===2)last=distance();syncUI()
 }
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return
  const x=e.clientX,y=e.clientY;pointers.set(e.pointerId,[x,y])
  if(pointers.size>=2){let d=distance();if(last>5)zoom(d/last);last=d}
  else{view.yaw-=(x-old[0])*.010;view.pitch=min(1.495,max(-.235,view.pitch+(y-old[1])*.008))}
  dirty=true
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0011*e.deltaY))},{passive:false})
 canvas.ondblclick=el('reset').onclick
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();showError(new Error('그래픽 연결이 끊어졌습니다.'))})
 new ResizeObserver(resizeView).observe(el('space'))
 document.addEventListener('keydown',e=>{
   if(['INPUT','SELECT'].includes(e.target.tagName))return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(ORDER[(ORDER.indexOf(view.id)+(e.key==='ArrowRight'?1:9))%10],true)}
   if(e.code==='Space'){e.preventDefault();el('play').click()}
 })
}
if(!query.has('studio')){
 controls();choose(view.id,true);requestAnimationFrame(animate)
}

