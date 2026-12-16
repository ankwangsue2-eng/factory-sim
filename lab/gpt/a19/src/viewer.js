// label, X, Y, Z, bearing, elevation, vertical span, minimum horizontal span
const views=[
 ['전경',307,9.5,3,.53,.589,218,286],
 ['정문 아치',300,41,-43,0,.283,80,41],
 ['큰길',299,2.1,89.5,-.61,.62,28,24],
 ['중정',300,4.8,-12,.025,.835,29,23],
 ['인물',300,1,88,.46,.28,3.72,2.23],
 ['위에서',306,0,3,0,1.5707,263,209],
 ['정문',299,7.4,29,-.18,.225,22,40],
 ['동측 외벽',331,47,-37,1.28,.31,43,48],
 ['큰 화면',326,17,16,.84,.314,42,48],
 ['쇼윈도',311.1,2.9,28.4,.54,.185,8.1,10.3],
 ['중정 카페',300,14,-29,.08,.51,29,36],
 ['지붕',300,window.ANS17.roof+.5,-52,.42,1.08,31,49],
 ['손님 진입',242.2,1.6,-84,-1.26,.48,13.5,18],
 ['손님 출구',248.5,1.3,70,-.36,.52,13.5,18],
 ['직원 램프',370.5,1.2,66.5,1.15,.52,15,19],
 ['차단기',349.8,1,35.3,.89,.69,12,15],
 ['남산 구도',307,10,3,-.55,.611,225,292],
 ['곡선 사옥',317,55,-14,.31,.293,169,78],
 ['북측 아치',300,43,-56,pi,.18,48,35],
 ['교차로',245,2,83,-.59,.87,58,60],
 ['보행',300,1,88,-.56,.56,13,11],
 ['가로수',313,2,42,.41,.5,18,19],
 ['서측 외벽',267,43,-39,-1.21,.39,55,50],
 ['아치 확대',300,44,-44,0,.2,111,51],
 ['광장',303,1,36,-.57,.614,29,36],
 ['보도',309,1,41,-.58,.644,14,15],
 ['지붕과 대지',300,0,4,0,1.38,206,95],
 ['동쪽 조망',347,13,19,pi-.11,.19,58,56],
 ['서쪽 조망',244,8,11,pi+.063,.136,58,56]
]
const selectButton=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
const target=ctl.target,limit=(n,a,b)=>Math.max(a,Math.min(b,n))
let view=0,angle=0,pitch=.61,size=200,paused=false,flight=null,down,prevClick=0,gesture=false,lower=false
const meters=$('meters'),panel=$('menu'),more=document.createElement('button')
function toggles(){
 for(let b of document.querySelectorAll('[data-view]'))selectButton(b,view===+b.dataset.view)
 const name=paused?'재생':'일시 정지'
 $('play').setAttribute('aria-label',name);$('play').title=name
 $('play').innerHTML='<svg viewBox="0 0 20 20" style="fill:currentColor;stroke:none"><path d="'+(paused?'M4 2 18 10 4 18Z':'M4 3h4v14H4ZM12 3h4v14h-4Z')+'"/></svg>'
}
function showPanel(id){
 for(const [name,b] of [['menu',more],['info',$('help')]]){
  let show=id===name&&$(name).hidden
  $(name).hidden=!show;b.setAttribute('aria-expanded',String(show))
 }
}
function fit(i){
 const v=views[i],ratio=innerWidth/innerHeight
 return Math.max(v[6],v[7]/ratio)
}
document.body.classList.toggle('debug',debugMode)
let arm=370,loadingFloor=null,saved=null,b5Time=0,follow=null,armed=false
function baseSpan(){return lower?46:Math.max(46,fit(0)*.2)}
function ruler(){
 const u=size/innerHeight,desired=u*Math.min(96,innerWidth*.21),power=10**Math.floor(Math.log10(desired)),q=desired/power,len=power*(q<1.5?1:q<3.5?2:q<7.5?5:10)
 $('scale').style.width=len/u+'px';meters.textContent=len<1?Math.round(len*100)+' cm':len+' m'
}
function setPose([x,y,z,a,e,h],r=370){
 target.set(x,y,z);angle=a;pitch=e;size=h;arm=r;dirty=true;updateCamera()
}
const readPose=()=>[target.x,target.y,target.z,angle,pitch,size]
function select(i){
 if(lower)return
 view=i;let [,x,y,z,a,p]=views[i]
 follow=i===4?traffic.walkers.find(v=>v.k===1&&v.dir>0&&v.speed>0&&v.x>299.6)||traffic.walkers[7]:null
 if(follow){x=follow.x;y=follow.y+.94;z=follow.z;a=follow.yaw+.51}
 setPose([x,y,z,a,p,fit(i)],({3:21,4:3.45,6:23,9:6,10:23,20:11,24:29,25:14})[i]||370)
 showPanel();toggles()
}
function stop(){
 follow=null
 if(lower&&window.B5?.referenceKey)window.B5.setInside(true)
 if(view!==-1){view=-1;toggles()}
}
function zoom(f){
 stop();cam.zoom=limit(cam.zoom/f,ctl.minZoom,ctl.maxZoom)
 size=(cam.top-cam.bottom)/cam.zoom;updateCamera();dirty=true;armed=true
}
ctl.addEventListener('start',()=>{stop();armed=true})
const axis=new V()
function getControls(){
 if(loadingFloor)return
 if(armed||view===-1){
  ctl.update()
  axis.copy(cam.position).sub(target)
  const a=Math.atan2(axis.x,axis.z),p=Math.atan2(axis.y,Math.hypot(axis.x,axis.z)),h=(cam.top-cam.bottom)/cam.zoom
  if(Math.abs(a-angle)+Math.abs(p-pitch)+Math.abs(size-h)>1e-8)dirty=true
  angle=a;pitch=p;size=h;arm=axis.length()
 }
}
ctl.addEventListener('change',()=>{dirty=true})
const parkingNames=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')]
// R19.5. Closest exterior level only. Never construct a second rendered inside scene.
window.ANS_CLOSE195=(()=>{
 const floors=[7,11,16,17]
 let active=0,requested=0,gen=0,mesh=null,pending=Promise.resolve(),lastError='',hit=null
 function choose(){
  const D=window.JYP_DATA
  if(lower||!D||size>(requested?19:18)||pitch>1.01)return 0
  const P=D.outer,dx=Math.sin(angle),dy=-Math.cos(angle),cx=target.x-260,cy=18-target.z
  let best=-Infinity,roof=0
  for(let j=0;j<P.length;j++){
   const [x,y,H]=P[j],[u,v,G]=P[(j+1)%P.length],a=u-x,b=v-y,d=dx*b-dy*a
   if(Math.abs(d)<1e-6)continue
   const q=((x-cx)*dy-(y-cy)*dx)/d,t=((x-cx)*b-(y-cy)*a)/d
   if(q<-.00001||q>1.00001||t<=best)continue
   best=t;roof=H+(G-H)*q
  }
  if(!Number.isFinite(best))return 0
  const y=target.y+best*Math.tan(pitch),x=cx+dx*best,z=cy+dy*best
  hit={x:x+260,y,z:18-z,roof}
  let candidate=0,distance=Infinity
  for(const f of floors){
   const h=D.levels[f-1],height=f===17?ANS17.high:Math.min(4.2,roof-h-D.rim)
   if(f===17&&(z<ANS17.south-.02||ANS17.private(x,z)))continue
   if(height<.14||(f<16&&z>50&&x>32.5&&x<47.5))continue
   const gap=Math.max(0,h-y,y-h-height)+Math.abs(y-h-height*.5)*.007
   if(gap<Math.min(2.3,size*.24)&&gap<distance){candidate=f;distance=gap}
  }
  return candidate
 }
 function decode(f){
  const src=atob(window._closeData195[f]),P=[],K=[],D=window.JYP_DATA,B=D.outer,h=D.levels[f-1]
  const read=j=>src.charCodeAt(j)+src.charCodeAt(j+1)*256
  for(let j=0;j<src.length;j+=9){
   P.push(read(j)/620,read(j+2)/10000,read(j+4)/620-90)
   K.push((src.charCodeAt(j+6)/255)**2,(src.charCodeAt(j+7)/255)**2,(src.charCodeAt(j+8)/255)**2)
  }
  const fixtures=P.length/9
  // Close the underside and top of the strip with opaque reveals following the surveyed shell.
  // The back edge recedes inside the envelope. Leave the open north arch unfilled.
  function point(a,t,high){
   let [x,z,H]=a
   const s=t?.235:.00048
   let X=x+(40-x)*s,Z=z+(33-z)*s
   if(f<16&&z>50)X=x<40?Math.min(32.42,X):Math.max(47.58,X)
   if(f>=16)Z=Math.max(f===17?62.3:58,Z)
   else if(f===11)Z=Math.max(28,Z)
   const top=f===17?3.79:Math.max(.001,Math.min(3.93,H-h-(t?(f===17?1.18:.62):D.rimR+.02)))
   return [X,high?top:.001,-Z]
  }
  const color=f===11?[.235,.17,.11]:f===17?[.245,.17,.098]:[.385,.314,.246]
  function quad(a,b,c,d,r,s){
   P.push(...a,...b,...c,...a,...c,...d)
   for(const q of [r,r,s,r,s,s])K.push(color[0]*q,color[1]*q,color[2]*q)
  }
  const spans=B.map((a,j)=>{
   const b=B[(j+1)%B.length]
   if(f===17)return (a[1]+b[1])*.5>=ANS17.south-.04
   return Math.max(a[2],b[2])-h>=(f===17?3.22:3.14)&&!(f<16&&a[1]>50&&Math.max(a[0],b[0])>32.5&&Math.min(a[0],b[0])<47.5)
  })
  for(let j=0;j<B.length;j++){
   if(!spans[j])continue
   const a=B[j],b=B[(j+1)%B.length]
   const A=point(a,0,0),B0=point(b,0,0),C=point(b,1,0),E=point(a,1,0)
   const A1=point(a,0,1),B1=point(b,0,1),C1=point(b,1,1),E1=point(a,1,1)
   quad(A,B0,C,E,1.09,.45)
   quad(A1,B1,C1,E1,.56,.24)
   quad(C,E,E1,C1,.19,.38)
   if(!spans[(j+B.length-1)%B.length])quad(A,E,E1,A1,.31,.54)
   if(!spans[(j+1)%B.length])quad(B0,C,C1,B1,.31,.54)
   // Match the privacy film of outer13 at the east accessible washrooms.
   if(f===17&&ANS17.private((a[0]+b[0])*.5,(a[1]+b[1])*.5)){
    P.push(...A,...B0,...B1,...A,...B1,...A1)
    for(const k of [.61,.61,.83,.61,.83,.83])K.push(.618*k,.701*k,.68*k)
   }
  }
  // Measured 11F east and west WC recesses use a solid inward return.
  if(f===11)for(const x of [4.17,75.83]){
   quad([x,.001,-30],[x,.001,-34],[x,3.63,-34],[x,3.63,-30],1.65,1.98)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(K,3))
  const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}))
  o.name='R19.5 · '+f+'F · 실내 근경';o.position.set(260,h,18);o.userData.fixtures=fixtures
  o.frustumCulled=false;o.matrixAutoUpdate=false;o.updateMatrix()
  return o
 }
 function light(){if(mesh)mesh.material.color.setRGB(...(day===2?[.94,.75,.56]:day===1?[1.12,.93,.75]:[1,1,1]))}
 function hide(){
  if(!requested&&!active)return
  gen++;requested=active=0;window.ANS_WINDOWS195?.setLive(0)
  if(mesh){S.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
  dirty=true
 }
 function sync(){
  const f=choose()
  if(f===requested){light();return}
  hide()
  if(!f)return
  requested=f;const token=++gen
  pending=window.Loader18.load('floor-'+f+'F').then(()=>{
   if(gen!==token||lower||f!==requested)return
   mesh=decode(f);S.add(mesh);active=f;light()
   window.ANS_WINDOWS195?.setLive(f);dirty=true;lastError=''
  }).catch(err=>{if(gen===token){lastError=String(err);hide();console.warn('외부 근경',f,lastError)}})
 }
 return {sync,hide,ready:()=>pending,info:()=>({active,requested,error:lastError,hit,fixtures:mesh?.userData.fixtures||0,triangles:(mesh?.geometry.attributes.position.count||0)/3})}
})()


let activeKey=null
const seenFloors={}
function syncVacancies(t){return yard.setB5(vacancy(t),vacancy(t,'B4'),vacancy(t,'B3'),vacancy(t,'B2'))}
const rect=[254,-61,346,31]
const FV=FLOORVIEW.register({
 id:'dept',name:'백화점',rect,near:6,minZoom:.4,cols:3,_open:true,
 floors:['지하5','지하4','지하3','지하2','지하1',...Array.from({length:17},(_,i)=>(i+1)+'층'),'옥상'],
 ready:k=>k>=0&&k<parkingNames.length,floorOf:()=>-1,
 apply(k){if(loadingFloor)return;if(k!=null&&parkingNames[k]&&parkingNames[k]!==activeKey)enterFloor(parkingNames[k]);else if(k==null&&lower)leaveB5()}
})
function floorStep(){
 const x=target.x,z=target.z,zoom=cam.zoom
 FLOORVIEW.step(ctl,cam,[])
 if(x!==target.x||z!==target.z||zoom!==cam.zoom){size=(cam.top-cam.bottom)/cam.zoom;dirty=true}
}
function b5Home(){
 setPose([308.65,1,-10.45,.18,1.05,Math.max(171,170*innerHeight/innerWidth)])
}
function finishInertia(){
 const damping=ctl.enableDamping
 ctl.enableDamping=false;ctl.update();ctl.enableDamping=damping
 if(clarity.scale!==1){clarity.reset();allocateExterior()}
 else clarity.reset()
}
window.enterB5=()=>enterFloor('B5')
window.enterFloor=async function enterFloor(key){
 if(boot.stats.directValet&&key!=='B2'){return fullRoute18(key)}
 if(!parkingNames.includes(key))throw Error('준비되지 않은 층')
 if(loadingFloor){
  FLOORVIEW.sel=parkingNames.indexOf(key)
  await loadingFloor
  return activeKey===key?window.B5:enterFloor(key)
 }
 if(lower&&activeKey===key)return window.B5
 const cinema=key.endsWith('F'),wasCinema=activeKey?.endsWith('F')
 const entry=performance.now(),fromStreet=!lower
 R6Health.stage=cinema?key:'지하'+key[1];R6Health.opening=true;R6Health.failedFloor=key;R6Health.watch('도면 준비')
 if(fromStreet)saved={pose:readPose(),arm,view}
 const anchor=readPose()
 finishInertia()
 if(!FLOORVIEW.active){
  setPose([300,1,-10,.4,.8,98]);floorStep()
 }
 FLOORVIEW.sel=parkingNames.indexOf(key);FV._open=false;FV._head?.()
 FV.rect=[240.5,-93.9,376.8,73];FV.lockZoom=.2
 CINEMA.stopDeck?.();window.ANS_CLOSE195?.hide();lower=true;CINEMA.menu(null);activeKey=key;stop();armed=false;showPanel()
 document.body.classList.add('under')
 document.body.dataset.sky=(key==='B1'||cinema)?day:0;document.body.dataset.floor=key
 ctl.enabled=false
 const p=fromStreet?saved.pose:anchor
 if(cinema)setPose(CINEMA.home(key))
 else if(wasCinema&&key==='B1')setPose([300,1.15,9.5,.24,1.06,30])
 else if(!fromStreet)setPose(p)
 else if(p[0]<242||p[0]>375||p[2]<-92||p[2]>71||p[5]>165)b5Home()
 else setPose([p[0],1,p[2],p[3],Math.max(.65,p[4]),Math.min(130,Math.max(14,p[5]))])
 $('status').textContent=key+'  ·  도면 준비 중'
 loadingFloor=(async()=>{
  await boot.frame()
  if(window.B5?.level!==key){
   if(window.B5){
    const prev=window.B5;window.B5=null
    prev.dispose();await boot.frame()
   }
   const floorPack=cinema?['floor-'+key,...(parseInt(key)<4?['theatres']:[])]:key==='B1'?['market']:['parking',key]
   const retail19=cinema?(parseInt(key)<=6?'fashion':'upper'):key==='B1'?'market':key==='B2'?'lower':null
   if(retail19)floorPack.push('retail-kit','retail-'+retail19)
   await Loader18.run(key,floorPack)
   R6Health.watch('진열과 그림 준비')
   await R19Art.open(key)
   if(key==='B1'||cinema&&parseInt(key)<4)await loadArt18('cinema')
   R6Health.watch('층 모형 조립')
   window.B5=cinema?createCinema(key):key==='B1'?createFoodHall():createParking(key);B5.pose(readPose())
   await B5.init()
   window.b5Quality=B5.quality
   seenFloors[key]=B5.quality
   state.b5Startup={preview:(boot.stats.basementPreview-entry)/1000,full:(boot.stats.basementFull-entry)/1000}
  }else {B5.resize();if(cinema)CINEMA.menu(key,B5)}
  if(key==='B1')document.body.classList.add('cinema11')
  if(cinema)document.body.dataset.sky=day
  B5.pose(readPose());B5.render(b5Time)
  last=0;dirty=true;statFrames=0;statStart=0
  if(boot.stats.directValet)boot.done(R)
  R6Health.done();R6Health.failedFloor=null
  return B5
 })()
 try{return await loadingFloor}
 catch(e){
  console.error(e);window.B5?.dispose();window.B5=null;loadingFloor=null;ctl.enabled=true
  if(boot.stats.directValet){R6Health.failure(e);return null}
  if(!R6Health.stopped&&!R6Health.lost){
   R.setRenderTarget(null);R.setScissorTest(false);const stage=R6Health.phase;leaveB5();draw();R6Health.floorError(e,key,stage)
  }
  return null
 }finally{loadingFloor=null;ctl.enabled=true;R6Health.opening=false}
}
window.PARKING={
 get level(){return activeKey},get floor(){return activeKey&&!loadingFloor?window.B5:null},
 get doors(){return this.floor?.doorHandles||[]},
 get checks(){return seenFloors},
 get vacancy(){return Object.fromEntries(parkingNames.slice(0,4).map(n=>[n,vacancy(b5Time,n)]))},
 open:window.enterFloor,exit(){return window.leaveB5()},
 refresh(){dirty=true}
}
function fullRoute18(key){
 const url=new URL(location.href)
 for(let k of ['valet','level','pose','classic'])url.searchParams.delete(k)
 if(key)url.searchParams.set('level',key)
 location.replace(url.href);return null
}
window.leaveB5=function leaveB5(){
 if(boot.stats.directValet&&!loadingFloor)return fullRoute18()
 if(!lower||loadingFloor)return
 window.B5?.suspend?.();window.CINEMA?.menu(null)
 if(activeKey?.endsWith('F')&&window.B5){B5.dispose();window.B5=null}
 FLOORVIEW.sel=null;FV.rect=rect;FV._open=false;FV._head?.()
 R6Health.stage='지상';lower=false;activeKey=null;delete document.body.dataset.floor;document.body.classList.remove('under');document.body.dataset.sky=day
 if(window.B5)syncVacancies(b5Time)
 finishInertia();armed=false;setPose(saved.pose,saved.arm);view=saved.view;toggles();last=0
 $('fault').hidden=true
 floorStep()
}
if(debugMode){
 for(let i=0;i<6;i++)makeButton(i,nav)
 for(let i=4;i<views.length;i++)makeButton(i,$('list'))
 more.textContent='더보기';more.id='more';nav.append(more);more.onclick=()=>showPanel('menu')
 function makeButton(i,parent){
  let b=document.createElement('button');b.dataset.view=i;b.textContent=views[i][0];if(i===4||i===5)b.className='long'
  b.onclick=()=>{armed=false;select(i)};parent.append(b)
 }
}
$('help').onclick=()=>showPanel('info')
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#help,#info,#menu,#more'))showPanel()})
for(let i=0;i<3;i++)$('time').children[i].onclick=()=>{if(building&&(!lower||activeKey==='B1'||activeKey?.endsWith('F'))){setDay(i);if(lower)B5?.resize()}}
$('plus').onclick=()=>zoom(.69)
$('minus').onclick=()=>zoom(1/.69)
$('compass').onclick=()=>{stop();angle=0;dirty=true;updateCamera()}
$('home').onclick=()=>{armed=false;if(lower&&B5?.home)B5.home();else if(lower)b5Home();else select(0)}
$('play').onclick=()=>{paused=!paused;dirty=true;toggles()}
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
 if(e.key==='Escape'){if(lower)leaveB5();else if(!$('info').hidden||!panel.hidden)showPanel();else $('home').click()}
})
function drawB5(dt){
 if(dirty&&view===-1&&!window.B5?.inside&&!document.body.classList.contains('recording')){
  const e=Math.max(.6981317,Math.min(1.134464,pitch))
  if(Math.abs(e-pitch)>1e-6){pitch=e;setPose([target.x,target.y,target.z,angle,e,size],arm)}
 }
 if(dirty){updateCamera();B5.pose(readPose());dirty=false}
 b5Time+=dt
 const {base:a,moving:b}=B5.render(b5Time)
 state.b5={base:a,moving:b,free:B5.free}
 if(last===0||state.fr++%12===0||paused){
  $('status').textContent=activeKey+'  ·  '+(paused?'일시 정지':(state.rate||'–')+' FPS')+'  ·  '+(a.triangles+b.triangles).toLocaleString('en-US')+' △  ·  '+(a.calls+b.calls)+' calls'
  if(debugMode)$('debug').textContent=(activeKey?.endsWith('F')?(activeKey+'  '+(activeKey==='4F'?'지붕':activeKey==='1F'?'영화관':(Number(activeKey[0])>4?'테라스 카페':'백화점 단면'))):activeKey==='B1'?'B1  식품관 · '+B5.quality.brand.items.length+'쌍':activeKey+'  '+B5.free+' / '+B5.capacity)+'   '+(window.b5Quality.errors.join(' / ')||'검사 통과')+resolutionInfo()
 }
}
let last=0,statStart=0,statFrames=0
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||loadingFloor||R6Health.lost||R6Health.stopped||!innerHeight||!innerWidth)return
 if(boot.stats.directValet&&!lower)return
 if(!boot.stats.fullMs){if(document.body.classList.contains('preview'))getControls();return}
 getControls();floorStep()
 if(loadingFloor)return
 const dt=last&&last<now?Math.min(.17,(now-last)*.001):0
 if(!lower&&!paused){CINEMA.deckTick?.(dt);b5Time+=dt;if(syncVacancies(b5Time))dirty=true}
 if(follow&&!paused){target.set(follow.x,follow.y+.94,follow.z);dirty=true}
 clarity.sample(now,dirty)
 if(!paused||dirty||(lower&&B5?.wallBusy))(lower?drawB5:draw)(paused?0:dt)
 if(!paused){statFrames++;if(!statStart)statStart=now
  if(now-statStart>=1000){state.rate=Math.round(statFrames*1000/(now-statStart));statStart=now;statFrames=0}}
 last=now
}
R6Health.watch('전경 그리기')
requestAnimationFrame(tick)
const firstPass=firstView()
window.ready=firstPass.then(loadExterior).catch(e=>{console.error(e.stack||e);R6Health.failure(e,'외부');return false})
function resolutionInfo(){
 const bake=lower?boot.stats.bake:boot.stats.outdoorBake
 return !bake?'':'\nDPR '+R.getPixelRatio().toFixed(2)+'  ·  '+bake.width+' × '+bake.height+'  ·  '+bake.scale+'×  ·  '+(boot.stats.firstPaintMs/1000).toFixed(2)+'초'
}
