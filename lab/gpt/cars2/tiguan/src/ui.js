const el=id=>document.getElementById(id),sel=s=>Array.from(document.querySelectorAll(s))
let running=true,time=0,previous=0,want=null,dirty=true,reopen=false
const duration=()=>durations[base], doorMax=q=>(q[0]==='F'?FIT.frontDoor:FIT.rearDoor)*Math.PI/180
function clock(){
 el('clock').textContent=time.toFixed(1)+' / '+duration()+'초'
 el('scrub').value=time
 const tr=car.near.group.visible?FIT.near.toLocaleString():FIT.far.toLocaleString()
 el('status').textContent=(base==='visit'?(time<6.2?'손님 입차':time<6.85?'정지':time<13.65?'후진 주차':time<14.4?'주차 완료':time<15.42?'문 열기':time<18.45?'하차':time<19.2?'문 닫기':'이동'):base==='entry'?(time<1.78?'운전석으로 이동':time<2.8?'문 열기':time<5.95?'탑승':time<7.05?'착석':time<10.23?'하차':time<11.22?'문 닫기':'걸어 나가기'):base==='park'?(time<3.8?'진입':time<4.45?'정지':time<11.25?'후진':'주차 완료'):base==='doors'?'좌석을 눌러 문 열기':'외관 회전')+'    ·    '+tr+' △'
 for(const b of sel('[data-q]')){const q=b.dataset.q,on=(want||car.state.angle)[q]>.02;b.classList.toggle('on',on);b.ariaPressed=on}
}
function playback(go){
 running=go;dirty=true
 el('play').innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path fill="currentColor" d="'+(go?'M6 5h4v14H6zM14 5h4v14h-4z':'M6 4l13 8-13 8z')+'"/></svg>'
}
function auto(){manual=want=null;dirty=true}
function resetView(){tilt=orbit=0;zoom=1;dirty=true}
function setMode(k){
 base=k;resetView();auto();time=0;el('scrub').max=duration()
 el('doors').hidden=k!=='doors'
 for(const b of sel('[data-m]')){b.classList.toggle('on',b.dataset.m===k);b.ariaPressed=b.dataset.m===k}
 playback(true)
}
el('reset').onclick=resetView
el('about').onclick=()=>{reopen=running;playback(false);el('info').showModal()}
el('info').onclose=()=>playback(reopen)
el('scrub').oninput=e=>{playback(false);auto();time=+e.target.value}
el('play').onclick=()=>{if(manual)auto();if(time>=duration())time=0;playback(!running)}
for(const b of sel('[data-m]'))b.onclick=()=>setMode(b.dataset.m)
for(const b of sel('[data-q]'))b.onclick=()=>{
  const q=b.dataset.q;playback(false)
  if(!manual){manual={...car.state.angle};want={...manual}}
  want[q]=want[q]>.005?0:doorMax(q)
}
function resize(){
 const r=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2600000/(innerWidth*innerHeight)))
 size(Math.round(innerWidth*r),Math.round(innerHeight*r));dirty=true
}
addEventListener('resize',resize)
function scale(u){zoom=Math.max(.44,Math.min(base==='spin'?4.2:1.68,zoom*u));dirty=true}
const touches=new Map()
function pinch(){const [a,b]=Array.from(touches.values());return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointermove=e=>{
 const old=touches.get(e.pointerId);if(!old)return
 const d=pinch();touches.set(e.pointerId,[e.clientX,e.clientY])
 if(touches.size===2){if(d>3&&pinch()>3)scale(d/pinch());return}
 orbit-=(e.clientX-old[0])*.008;tilt=Math.max(-1.27,Math.min(.79,tilt-(e.clientY-old[1])*.006));dirty=true
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>touches.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(e.deltaY*.001))},{passive:false})
canvas.ondblclick=resetView
function tick(ms){
 const dt=Math.min(.06,Math.max(0,(ms-previous)/1000));previous=ms
 if(running){time+=dt;if(time>=duration()){if(base==='visit'){time=duration();playback(false)}else time=0}dirty=true}
 if(manual&&want)for(const q of pieces){
  const d=want[q]-manual[q]
  if(d){manual[q]+=Math.sign(d)*Math.min(Math.abs(d),dt*1.48);dirty=true}
 }
 if(dirty){frame(base,time);clock();dirty=false}
 requestAnimationFrame(tick)
}
resize();setMode(new URLSearchParams(location.search).get('mode') in durations?new URLSearchParams(location.search).get('mode'):'visit');requestAnimationFrame(tick)

