;(function(G){
const A=G.Audit36;if(!A?.on)return
A.firstFilm=600
A.gardenHours=f=>A.now>=600&&A.now<1320
A.screening=()=>A.now>=1020&&A.now<1320
A.meal=()=>[690,730,770,1020,1055,1090].find(t=>A.now>=t&&A.now<t+35)
A.plans.push((k,q)=>{
 const f=q.F,t=A.now
 // 고정 배식 줄이 있을 때만 줄을 보는 네 자리를 난간 건너편으로 옮긴다.
 // look의 번호를 유지해 둘러보기·식판 확인·뒤돌아보기 동작이 같은 자리를 참조한다.
 if(k==='14F'&&G.supply33?.kitchens33?.[k]?.bites?.length){
  // 예약 배식 줄은 주방 시계로 움직여 일반 보행 격자에 잡히지 않는다.
  // 예약 배식을 쓰는 층에서는 계산 줄과 서빙 직원이 줄 끝을 돌아가게 한다.
  const till=f.counters.find(s=>s.id==='28-직원 식당')
  if(till&&!f.extras?.some(q=>q[0]==='meal42')){
   const extra=f.extras??=[]
   const lane=[[302.395,-58.53],[301.855,-57.65539],[301.855,-57.10],[302.395,-56.75],[302.395,-49.47795],[301.895,-48.97795],[300.9,-49.13]]
   for(let i=1;i<lane.length;i++){
    const [x,z]=lane[i-1],[u,v]=lane[i]
    extra.push(['meal42',(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+.24,i===3 ? .66 : .74,Math.atan2(z-v,u-x),0,-1])
   }
   extra.push(['meal42',302.395,-58.53,.74,.74,0,0,-1])
   till.queue[0][0]=302.60
   till.queue[0][1]=-57.38
   till.queue[1][1]=-56.74
   till.pickup=[303.19,-57.86,0,-1]
  }
  for(const p of f.look)if(p[4]===0&&p[0]===302.49&&p[1]>=-54.9&&p[1]<=-51.9)p[0]=301.12
 }
 if(k==='14F'&&A.meal()!=null){
  q.guests=Math.min(134,Math.max(q.guests,114)+Math.floor((t-A.meal())/7)*4)
  f.meal36=true
 }
 if(k==='B1'&&t>=300&&t<630){
  // Existing accessible stock-room approaches. No new holes in the walking grid.
  const ws=f.walk.slice().sort((a,b)=>Math.hypot(a[0]-332,a[1]+35)-Math.hypot(b[0]-332,b[1]+35))
  const scheduled=f.patrol??=[]
  for(const w of ws){
   if(scheduled.filter(s=>s.kind==='입고').length>=4)break
   if(scheduled.some(s=>Math.hypot(w[0]-s.q[0],w[1]-s.q[1])<2))continue
   scheduled.push({kind:'입고',q:w.slice()})
  }
 }
 if(f.closed36){
  const jobs=f.patrol??=[]
  for(const kind of ['미화','보안'])if(!jobs.some(p=>p.kind===kind)){
   const q=f.walk.find(q=>jobs.every(s=>Math.hypot(q[0]-s.q[0],q[1]-s.q[1])>2))
   if(q)jobs.push({kind,q:q.slice()})
  }
  for(const p of jobs)if(p.kind==='도움')p.kind='보안'
 }
})
A.checkout=k=>A.hours(k)[2]
A.waveNear=(a,b)=>a.f===b.f&&Math.hypot(a.x-b.x,a.y-b.y)<2.75&&!b.goal&&b.role==='guest'&&Math.cos(b.a-Math.atan2(a.x-b.x,a.y-b.y))>.4
A.pointMenu=(a,s)=>{
 if(!s?.counter)return
 const [x,z,w,d,y]=s.counter,u=Math.max(-.18,Math.min(.18,(a.x-x)*Math.cos(y)-(a.y-z)*Math.sin(y))),v=Math.max(.02,d*.5-.07)
 a.target=[x+u*Math.cos(y)+v*Math.sin(y),z-u*Math.sin(y)+v*Math.cos(y),s.top+.024]
 a.pose=13;a.menu36=a.target
}
const said=new Set()
A.notify=(time,k,tag,message)=>{
 let id=k+tag+time
 if(said.has(id))return
 said.add(id);A.emit(tag,null,{floor:k,message})
 if(typeof document==='undefined'||!document.body)return
 let bar=document.getElementById('notice36')
 if(!bar){bar=document.createElement('div');bar.id='notice36';bar.setAttribute('role','status')
   bar.style.cssText='position:fixed;pointer-events:none;top:8%;left:50%;transform:translateX(-50%);color:#fff;background:#192c30ed;font:600 13px/1.6 sans-serif;padding:10px 16px;text-align:center;max-width:82%;width:max-content;border-radius:12px;z-index:100'
   document.body.append(bar)}
 bar.textContent=message;bar.hidden=false
 clearTimeout(bar.hide36);bar.hide36=setTimeout(()=>bar.hidden=true,8500)
 if(G.speechSynthesis&&A.flags.get('announce')==='1'){
  const v=new SpeechSynthesisUtterance(message);v.lang='ko-KR';speechSynthesis.speak(v)
 }
}
A.observers.push(t=>{
 const live=G.People6?.live,k=live?.key
 if(!k||!live.sim)return
 const close=A.checkout(k)
 if(t>=close-10&&t<close-9)A.notify(close,k,'last',k+' 영업 종료 10분 전입니다. 이용해 주셔서 고맙습니다.')
 if(t>=close&&t<close+1)A.notify(close,k,'closed',k+' 영업을 마쳤습니다. 조심히 돌아가세요.')
 if(t>=630&&t<631)A.notify(630,k,'welcome','안녕하십니까. 즐거운 쇼핑 되십시오.')
})
A.staffAction=(a,clock,stop,play)=>{
 if(a.role!=='patrol'||a.goal||a.fam6)return false
 let wait=a.kind6==='입고'?4.4:a.kind6==='미화'?5.3:2.8
 if(a.dutyAt36>clock||!['보안','미화','입고'].includes(a.kind6))return false
 a.dutyAt36=clock+wait+13+(a.id%6)
 a.duty36=a.kind6==='미화'?'mop':a.kind6==='입고'?'receive':'inspect'
 stop(a,'inspect36',a.duty36==='inspect'?19:17,wait)
 A.emit(a.duty36,a,{x:a.x,z:a.y})
 return true
}
})(globalThis)
