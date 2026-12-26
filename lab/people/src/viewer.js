function runDemo(T,engine,qa=false){
 const api=engine.api,$=s=>document.getElementById(s),canvas=$('stage')
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:qa&&!location.search.includes('fast')})
 r.setClearColor(0xf0ede6,1);r.info.autoReset=false
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.18,440),scenes={}
 const testing=(document.body.dataset.measure==='1'&&!opt.has('explore'))||opt.has('measure')
 let running=testing
 let key='B1' ,view='queue',x=277,y=0,z=1.1,zoom=7,yaw=.48,elev=.31,paused=false,rate=1,phone=null,filter=null,tag=null
 let last=0,frame=0,choice=api.stats().guests,schedule=api.stats().mode
 const lang={at_consult:'상담',cook:'조리',at_order:'주문',at_pay:'결제',at_bag:'포장',at_pickup:'건넴',at_help:'안내',ready:'근무',idle:'휴식',line:'줄서기',toSeat:'자리 찾기',eat:'식사',returnWait:'식사 후 대기',order:'주문',pay:'결제',bell:'진동벨',pickup:'픽업',chat:'대화',consult:'상담',look:'상품 확인',view:'구경',clean:'정리',serve:'서빙',bag:'봉투 받기',help:'안내',rackWait:'반납 대기',giveBack:'반납',passWait:'픽업 대기',waitPair:'일행 대기'}
 function book(){
   const s=api.stats(),data=s.ledger,all=Object.keys(data).filter(k=>k!=='MOVE'&&k!=='OUT')
   const sort=k=>k[0]==='B'?-Number(k.slice(1)):parseInt(k)
   all.sort((a,b)=>sort(a)-sort(b))
   $('summary').textContent='전체 3,000명  ·  승강장 이동 중 '+(data.MOVE?.total||0)+'명  ·  정문 밖 '+(data.OUT?.total||0)+'명'
   $('flist').innerHTML=all.map(k=>'<span class="'+(s.floor===k?'seen':'')+'">'+k+'<b>'+data[k].total+'</b></span>').join('')
   let totals={}
   for(let [id,n]of Object.entries(data[s.floor].tasks)){
    let label=lang[id]||'걷기';totals[label]=(totals[label]||0)+n
   }
   $('tasks').textContent=Object.keys(totals).sort((a,b)=>totals[b]-totals[a]).map(k=>k+' '+totals[k]).join(' · ')
   $('transit').textContent=s.recent.slice(0,3).map(([id,port,from,to,t])=>'#'+String(id).padStart(4,'0')+'　'+port+'　'+(port.startsWith('MAIN')?'정문 출입':from+' → '+to)+'　'+Math.max(0,Math.floor(s.time-t))+'초 전').join('\n')||'승강장과 정문을 통과하면 손님 번호가 표시됩니다.'
   for(let q of document.querySelectorAll('[data-count]'))q.classList.toggle('sel',Number(q.dataset.count)===choice)
   for(let q of document.querySelectorAll('[data-clock]'))q.classList.toggle('sel',q.dataset.clock===schedule)
 }
 $('foot').onclick=()=>{book();$('book').showModal()}
 $('close').onclick=()=>$('book').close()
 $('apply').onclick=()=>{let u=new URL(location.href);u.searchParams.set('guests',String(choice));u.searchParams.set('hours',schedule);location.href=u.href}
 for(let q of document.querySelectorAll('[data-count]'))q.onclick=()=>{choice=Number(q.dataset.count);book()}
 for(let q of document.querySelectorAll('[data-clock]'))q.onclick=()=>{schedule=q.dataset.clock;book()}

 const points={
 B1:{queue:[277.53,.51,1.1,6.45,-.16,.285],seat:[284.12,-2.25,1,4.1,1.14,.24],shop:[277.29,8.38,1.11,4.88,2.01,.21],lift:[277,-11.56,.68,9,.39,.48],all:[300,6.77,.1,73,.001,1.46]},
 '1F':{queue:[271.24,-16.08,1.03,6.3,.26,.33],seat:[270.23,-17.9,1.03,3.86,3.16,.33],shop:[300,16.99,.94,6.8,-.68,.235],lift:[277,-11.56,1,10,.52,.45],all:[300,-15,0,122,0,1.49]}}
 function setup(p){[x,y,z,zoom,yaw,elev]=p}
 function preset(v){
   view=v;filter=null;tag=null
   setup(points[key][v]);if(view==='all')zoom=Math.max(zoom*1.13,105/cam.aspect)
   for(let q of document.querySelectorAll('[data-view]'))q.classList.toggle('sel',q.dataset.view===v)
 }
 function resize(){
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   r.setPixelRatio(Math.min(engine.control.dpr,devicePixelRatio));r.setSize(innerWidth,innerHeight,false)
   if(view==='all')preset('all')
 }
 function change(k){
  key=k;api.onFloor(k)
  let f=engine.sim.frames[k]
  sc.clear()
  if(f)sc.add(scenes[k]||(scenes[k]=fitout(T,f)))
  for(let q of document.querySelectorAll('[data-fl]'))q.classList.toggle('sel',q.dataset.fl===k)
  $('seat').textContent=k==='B1'?'식사':'상담'
  $('shop').textContent=k==='B1'?'픽업':'안내'
  $('name').textContent=k==='B1'?'푸드홀':'뷰티 · 패션'
  preset(points[key][view]?view:'queue')
 }
 function draw(){
  cam.near=Math.max(.135,zoom*.013);cam.updateProjectionMatrix()
  let d=Math.cos(elev)*zoom
  cam.position.set(x+d*Math.sin(yaw),z+Math.sin(elev)*zoom,y+d*Math.cos(yaw));cam.lookAt(x,z,y)
  scenes[key]?.userData.chairs?.(engine.sim.active,engine.sim.clock)
  r.info.reset();r.render(sc,cam);engine.paint(r,cam,filter,phone)
  let s=api.stats()
  if(!running&&(frame++%6===0||qa||paused)){
    if($('book').open)book()
    $('body').textContent=s.body;$('virtual').textContent=s.numeric.toLocaleString('en')
    $('tri').textContent=s.triangles.toLocaleString('en');$('calls').textContent=s.calls
    $('speed').textContent=s.frameMs.toFixed(1)
    $('nearN').textContent=s.near;$('midN').textContent=s.mid;$('farN').textContent=s.far
    $('ratio').textContent=s.dpr.toFixed(2)
    $('counts').textContent=s.ledger[key].total+'명 · '+(key==='B1'?'식사 완료 '+s.meals:'판매 완료 '+s.sales)
    $('foot').textContent='B1  '+s.ledger.B1.total+'     /     1F  '+s.ledger['1F'].total+'     /     전체  3,000   ›'
  }
  return s
 }
 function loop(t){
   if(running)return
   if(!qa)engine.control.wallAt=t*.001
   let dt=last?(t-last)*.001:0;last=t
   if(dt>0&&dt<.8&&!paused&&engine.frameTime(dt*1000))resize()
   if(!paused)api.advance(Math.min(dt,.25)*rate)
   draw()
   if(!qa)requestAnimationFrame(loop)
 }
 let fingers=new Map(),pinch=0
 const distance=()=>{let [a,b]=fingers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2)pinch=distance()
 }
 canvas.onpointermove=e=>{
  let p=fingers.get(e.pointerId);if(!p)return
  let dx=e.clientX-p[0],dy=e.clientY-p[1];fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){
   let dist=distance();zoom=clamp(zoom*pinch/Math.max(1,dist),1,265);pinch=dist
  }else if($('pan').classList.contains('sel')||e.shiftKey||e.buttons===2){
    let u=zoom*.0013;x-=u*(dx*Math.cos(yaw)+dy*Math.sin(yaw));y+=u*(dx*Math.sin(yaw)-dy*Math.cos(yaw))
  }else{yaw-=dx*.007;elev=clamp(elev+dy*.006,.025,1.562)}
 }
 canvas.onpointercancel=canvas.onpointerup=e=>fingers.delete(e.pointerId)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0011),1.1,265)}
 $('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'재생':'정지'}
 $('rate').onclick=()=>{rate=rate===1?2:rate===2?5:1;$('rate').textContent=rate+'×'}
 $('pan').onclick=()=>{$('pan').classList.toggle('sel');$('pan').textContent=$('pan').classList.contains('sel')?'이동':'회전'}
 $('plus').onclick=()=>zoom=Math.max(1,zoom*.79);$('minus').onclick=()=>zoom=Math.min(260,zoom*1.26)
 for(let q of document.querySelectorAll('[data-fl]'))q.onclick=()=>change(q.dataset.fl)
 for(let q of document.querySelectorAll('[data-view]'))q.onclick=()=>preset(q.dataset.view)
 resize();addEventListener('resize',resize);change(key);$('loading').hidden=true;loop(0)
 const host={draw,loop,change,preset,setup,r,cam,sc,engine,points,solo(fn){filter=fn},quality(v){phone=v},pause(t){paused=t}}
 const gl=r.getContext(),aa=gl.getParameter(gl.SAMPLES)
 $('aa').textContent=aa>0?'MSAA '+aa+'×':'AA 꺼짐'
 $('measureNow').onclick=()=>{let u=new URL(location.href);u.searchParams.delete('explore');u.searchParams.set('measure',1);location.href=u.href}
 if(testing)installBench(host,$,qa)
 return host
}
