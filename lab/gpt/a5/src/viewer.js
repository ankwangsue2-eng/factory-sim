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
 ['지붕',300,76,-52,.42,1.08,31,49],
 ['손님 진입',258,1,-86,-.49,.75,28,42],
 ['손님 출구',249,0,54,.41,.84,33,39],
 ['직원 램프',364,1,66,1.02,.677,22,29],
 ['정류장',285.5,1.9,75,-.41,.296,10.6,15],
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
const target=new V,pts=new Map,limit=(n,a,b)=>Math.max(a,Math.min(b,n))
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
let tracking=null,arm=370,perspective=false
function standOff(i){
 return ({3:21,4:3.45,6:23,9:6,10:23,15:12,17:205,20:11,23:147,24:29,25:14,27:56,28:56})[i]||370
}
function select(i,move=false){
 view=i;let [,x,y,z,a,p]=views[i]
 tracking=i===4?traffic.walkers.find(v=>v.k===1&&v.dir>0&&v.speed>0&&v.x>299.6)||traffic.walkers[7]:null
 if(tracking){x=tracking.x;y=tracking.y+.94;z=tracking.z;a=tracking.yaw+.51}
 perspective=[17,23,27,28].includes(i)
 if(move&&!perspective&&cam!==lens)fly(x,y,z,a,p,fit(i),standOff(i))
 else{flight=null;arm=standOff(i);target.set(x,y,z);angle=a;pitch=p;size=fit(i);dirty=true}
 showPanel();toggles()
}
function fly(x,y,z,az,el,h,endArm=arm){
 let offset=Math.atan2(sin(az-angle),cos(az-angle))
 flight={from:target.clone(),to:new V(x,y,z),az:angle,delta:offset,lo:pitch,hi:el,s:size,h,t:performance.now(),startArm:arm,endArm}
}
function travel(now){
 if(tracking&&flight)flight.to.set(tracking.x,tracking.y+.94,tracking.z)
 if(tracking&&!flight&&!paused){
  target.set(tracking.x,tracking.y+.94,tracking.z)
  let gap=tracking.yaw+.51-angle
  angle+=Math.atan2(sin(gap),cos(gap))*.12;dirty=true
 }
 if(!flight)return
 let f=flight,t=limit((now-f.t)/790,0,1),u=t*t*t*(10+t*(-15+6*t))
 target.lerpVectors(f.from,f.to,u);angle=f.az+u*f.delta;pitch=f.lo+u*(f.hi-f.lo)
 size=f.s*Math.pow(f.h/f.s,u);arm=f.startArm*Math.pow(f.endArm/f.startArm,u);dirty=true
 if(t===1)flight=null
}
function stop(){flight=null;tracking=null;dirty=true;if(view!==-1){view=-1;toggles()}}
function aim(x,y){
 const ray=new T.Raycaster
 ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
 const dist=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-target.y),new V)
 const hits=building?ray.intersectObject(building.root,true):[]
 return hits.length?hits[0].point:dist
}
function zoom(f,x,y){
 stop();let point=aim(x,y),h=limit(size*f,2.35,Math.max(450,fit(0)*1.45))
 if(point)target.lerp(point,1-h/size)
 if(arm<369)arm=Math.min(370,Math.max(2.5,arm*h/size))
 size=h
}
function pan(dx,dy){
 const a=dx*size/innerHeight,b=dy*size/innerHeight
 target.x-=a*cos(angle)+b*sin(angle)*sin(pitch);target.z+=a*sin(angle)-b*cos(angle)*sin(pitch)
 target.y=limit(target.y+b*cos(pitch),0,81)
 stop()
}
function makeButton(i,parent){
 let b=document.createElement('button');b.dataset.view=i;b.textContent=views[i][0]
 if(i===4||i===5)b.className='long'
 b.onclick=()=>select(i,true);parent.append(b)
}
for(let i=0;i<6;i++)makeButton(i,nav)
 for(let i=4;i<views.length;i++)makeButton(i,$('list'))
more.innerHTML='더보기 <svg viewBox="0 0 20 20"><path d="m5 12 5-5 5 5"/></svg>';more.id='more';nav.append(more)
more.onclick=()=>showPanel('menu');$('help').onclick=()=>showPanel('info')
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#help,#info,#menu,#more'))showPanel()})
for(let i=0;i<3;i++)$('time').children[i].onclick=()=>setDay(i)
$('plus').onclick=()=>zoom(.69,innerWidth/2,innerHeight/2)
$('minus').onclick=()=>zoom(1/.69,innerWidth/2,innerHeight/2)
$('compass').onclick=()=>{stop();fly(target.x,target.y,target.z,0,pitch,size)}
$('home').onclick=()=>select(0,true)
$('play').onclick=()=>{paused=!paused;dirty=true;toggles()}
el.onpointerup=e=>{
 pts.delete(e.pointerId)
 if(gesture||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 let now=performance.now()
 if(prevClick&&now-prevClick<370){
  prevClick=0;let p=aim(e.clientX,e.clientY)
  if(p)fly(p.x,Math.max(.87,p.y),p.z,angle,pitch,Math.max(3.4,Math.min(46,size*.38)))
 }else prevClick=now
}
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
 if(e.key==='Escape'){if(lower)$('up').click();else if(!$('info').hidden||!panel.hidden)showPanel();else select(0,true)}
})
const levels={world:'X east, -Z north',ground:[242.5,374.8,-91.9,71],underground:'B5'}
let frame=null
$('down').onclick=()=>{
 if(lower)return
 lower=true;showPanel();$('lower').hidden=false
 frame=document.createElement('iframe');frame.title='AN’S 백화점 B5'
 frame.dataset.debug=debugMode?'1':'0'
 const html=new TextDecoder().decode(Uint8Array.from(atob(basement64),c=>c.charCodeAt(0)))
 frame.srcdoc=html;$('lower').append(frame)
}
$('up').onclick=()=>{
 if(frame){frame.remove();frame=null}
 $('lower').hidden=true;lower=false;dirty=true;last=0
}
let last=0,statStart=0,statFrames=0
function tick(now){
 requestAnimationFrame(tick)
 if(boot.stats.fullMs&&!lower&&!document.hidden){
  let dt=last?Math.min(.17,(now-last)*.001):0
  travel(now)
  if(!paused||dirty)draw(paused?0:dt)
  if(!paused){statFrames++;if(!statStart)statStart=now
   if(now-statStart>=1000){state.rate=Math.round(statFrames*1000/(now-statStart));statStart=now;statFrames=0}}
 }
 last=now
}
const parsed=new Promise(resolve=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',resolve,{once:true}):resolve())
requestAnimationFrame(tick)
window.ready=parsed.then(loadExterior).catch(e=>{$('load').hidden=false;$('load').textContent='모형을 열지 못했습니다 · '+e.message;throw e})
