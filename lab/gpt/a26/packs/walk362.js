// AN'S · ci/23. 영업일의 절대 초로 평가한다. 층 재진입·정지·탐색이 배차나 직원 ID를 바꾸지 않는다.
;(function(G){
'use strict'
const {hypot,min,max,sin,cos,atan2,PI,abs}=Math
const clip=u=>max(0,min(1,u)),ease=t=>(t=clip(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
function find(a,t){
 let i=0,j=a.length
 while(i<j){let k=(i+j)>>1;if(a[k][0]<=t)i=k+1;else j=k}
 return i
}
function metrics(p){
 if(p.dist)return p.dist
 let d=[0]
 for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i];d.push(d[i-1]+hypot(a[0]-b[0],a[1]-b[1],(a[2]||0)-(b[2]||0)))}
 return p.dist=d
}
function along(p,u,yaw=0){
 const d=metrics(p),s=clip(u)*d.at(-1)
 if(d.at(-1)<.00001)return [p[0][0],p[0][1],yaw,p[0][2]||0,0]
 let j=1;while(j<d.length-1&&d[j]<=s)j++
 let a=p[j-1],b=p[j],q=(s-d[j-1])/max(.000001,d[j]-d[j-1]),A=atan2(b[0]-a[0],b[1]-a[1])
 const angle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
 if(j>1)A=angle(A,atan2(a[0]-p[j-2][0],a[1]-p[j-2][1]),.5*ease(1-(s-d[j-1])/.18))
 if(j<d.length-1)A=angle(A,atan2(p[j+1][0]-b[0],p[j+1][1]-b[1]),.5*ease(1-(d[j]-s)/.18))
 return [mix(a[0],b[0],q),mix(a[1],b[1],q),A,mix(a[2]||0,b[2]||0,q),s]
}
function bind(A,options={}){
 if(A.night362)return A.night362
 const C=A.night36,D=G.Walk362Data,S=A.canteen35?.slots?.size?D.k35:D.normal
 const api=A.night362={S,D,C,along,find},byId=new Map
 const plans=C.roles.map(r=>({r,rows:S.sheets[r.id],a:S.span[r.id-1][0]*60,b:S.sheets[r.id].at(-1)[0]}))
 api.plans=plans
 // 급식 모듈은 손과 식판 궤도를 함께 소유한다. 넘기기 직전과 직후에는 회피량을 부드럽게 0으로 수렴시킨다.
 for(let p of plans){
   p.edges=[]
   for(let [i,e] of p.rows.entries())if(e[5]?.meal)p.edges.push(p.rows[i-1][0],e[0])
 }
 const minute=m=>((m-240)%1440+1440)%1440+240
 if(options.realtime)A.speed=A.data.seconds/86400
 const bites=()=>G.supply33?.kitchens33?.['14F']
 let dinerSource,keys
 function seat(t,id){
   let st=bites()
   if(!st)return
   if(st!==dinerSource){keys=new Map;dinerSource=st;for(let v of st.bites){if(!keys.has(v.staffId))keys.set(v.staffId,[]);keys.get(v.staffId).push(v)}}
   const a=keys.get(id)||[],b=a.find(x=>t>=x.t%1440-.00002&&t<x.leave%1440+.00002)
   if(!b)return
   return st.diner35(b,b.t+t-b.t%1440,true).pose
 }
 // 두 사람이 같은 복도로 나올 때만 필요한 보정. 카메라 순서/직전 프레임의 영향을 받지 않는다.
 const avoid=G.Yield362?.[S===D.k35?'k35':'normal']
 function offset(plan,m,q){
  let w=plan.avoid
  if(w===undefined){
    const b=avoid?.[plan.r.id]
    if(!b){plan.avoid=null;return}
    const a=Uint8Array.from(atob(b),ch=>ch.charCodeAt(0))
    w=plan.avoid=new DataView(a.buffer)
  }
  if(!w)return
  let t=minute(m)*240,lo=0,n=w.byteLength/8,hi=n
  while(lo<hi){let i=(lo+hi)>>1;if(w.getUint32(i*8,true)>t)hi=i;else lo=i+1}
  if(lo===0||lo===n)return
  let j=lo*8,a=w.getUint32(j-8,true),b=w.getUint32(j,true),u=(t-a)/(b-a)
  let weight=1
  for(let edge of plan.edges)weight=min(weight,ease(abs(t*.25-edge)/1.3))
  for(let i=0;i<2;i++)q[i]+=weight*mix(w.getInt16(j-4+2*i,true),w.getInt16(j+4+2*i,true),u)*.001
 }
 function sample(plan,m){
  const {a,b,rows,r}=plan
  let t=minute(m)*60;if(t<a&&b>1680*60)t+=86400
  if(t<a||t>=b)return
  const j=find(rows,t),e=rows[j],start=j?rows[j-1][0]:a,dt=e[0]-start,age=t-start
  let [end,k,c,id,yaw,meta]=e,u=age/dt,p=D.store[id],q=along(p,u,yaw),walk=p.length>1&&metrics(p).at(-1)>.01
  if(/^B[345]$/.test(k)&&!meta?.tags&&p.length>1&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]){
    q=[p[0][0],p[0][1],yaw,0,0];walk=false
  }
  let seat6=0,tag=null,owned=null,act='work',lift=q[3],body=meta?.body||r.body
  if(meta?.meal){
    let v=seat(t/60,r.id)
    if(v){q=[v.x,v.z,v.yaw||0,0,0];walk=!!v.walk;owned='kitchen35'}
    else{q=along([[302.395,-58.53],[302.395,-49.25],[296.12,-49.17],[289.74,-49.17]],u);walk=true}
  }else if(meta?.spot){
    let h=min(age,end-t),d=ease(h/1.52)
    q[0]=mix(q[0],meta.spot[0],d);q[1]=mix(q[1],meta.spot[1],d)
    seat6=ease((h-.67)/1.46);walk=h<1.2
    if(seat6>=1)act=c==='식사'?'eat':'sit'
  }
  let patrolSpeed=0
  if(meta?.tags&&walk){
   let d=metrics(p),lap=dt/max(1,Math.round(dt/(d.at(-1)/1.04+meta.tags.length*3.0)))
   let duration=min(3,lap/(2*meta.tags.length)),per=(lap-duration*meta.tags.length)/max(.001,d.at(-1)),g=age%lap
   patrolSpeed=1/per
   for(let i of meta.tags){
    const hit=per*d[i];if(g<hit)break
    if(g<hit+duration){c='태그';tag=i;u=(g-hit)/duration;walk=false;g=hit;break}
    g-=duration
   }
   q=along(p,g/(per*d.at(-1)));lift=q[3]
  }
  if(k==='EV')owned=meta.car
  else if(!owned&&!meta?.tags&&!/^B[345]$/.test(k))offset(plan,m,q)
  if(c==='청소'||c==='영화'||c==='유리')body='clean'
  if(c==='탈의'&&u<.42)body='office'
  if(c==='인사'||c==='배웅')act='farewell'
  if(c==='영화')act='mop'
  const speed=walk?(patrolSpeed||metrics(p).at(-1)/dt):0
  const legacy=G.Night36.actions[c]&&c!=='근무'&&!owned
  return {id:900000+r.id,staffId:r.id,body,staff:true,shop:r.shop,k,c,x:q[0],z:q[1],yaw:q[2],lift,walk,u,tag,act,sitting:seat6,seat:meta?.seat,
    night36:legacy?{c,k,seat:meta?.seat}:null,owned,phase36:t/60,move362:true,car362:meta?.car,meta362:meta,speed362:speed,path362:q[4],age362:age,remaining362:end-t}
 }
 api.sample=sample
 // 식당의 고정된 식판, 앉은 사람과 먼저 닿는 쪽은 유지한다.
 // 두 사람이 같은 의자에 접근할 때는 접근하는 쪽에서만 남은 간격을 더 확보한다.
 function room(L){
   if(!L||L.length<2)return
   for(let pass=0;pass<4;pass++){
    let moved=false
    for(let i=1;i<L.length;i++){
      let a=L[i]
      for(let j=0;j<i;j++){
       let b=L[j],x=a.x-b.x,z=a.z-b.z
       if(abs(x)>.454||abs(z)>.454)continue
       let d=hypot(x,z)
       if(d>=.454||d<.025)continue
       const weight=q=>q.owned||q.meta362?.crate||q.car362||q.sitting>.85?0:q.walk?1:q.c==='대기'?.83:.18
       let r=weight(a),l=weight(b)
       if(r+l===0)continue
       let u=(.454-d)/(d*(r+l))*ease((d-.025)/.07)
       a.x+=x*u*r;a.z+=z*u*r;b.x-=x*u*l;b.z-=z*u*l;moved=true
      }
    }
    if(!moved)break
   }
 }
 let last,cache
 C.frame=(m=A.minute)=>{
   if(last===m)return cache
   last=m;cache={};byId.clear()
   for(let p of plans){let q=sample(p,m);if(!q)continue
    if(q.meta362?.tags)G.MomBLD?.round?.(q) // 건물 G61
    byId.set(q.staffId,q);(cache[q.k]??=[]).push(q)}
   room(cache["1F"]);room(cache["14F"])
   return cache
 }
 C.at=(id,m=A.minute)=>{C.frame(m);return byId.get(id)}
 // 같은 직원의 보행·현장·식당 표현은 항상 한 곳에서만 소유한다.
 C.live=(k,active)=>a=>a.role==='guest'
 C.locals=(k,m,out)=>{for(const q of C.frame(m)[k]||[])if(!q.owned)out.push({...q})}
 api.sensors=(k,m=A.minute)=>(C.frame(m)[k]||[]).filter(q=>!q.owned).map(q=>({id:q.id,x:q.x-260,y:18-q.z,h:(A.data.floors[k]?.h||0)+q.lift,k:q.c,staff:true,level:parseInt(k)}))
 const clocks=S.bank
 api.ride=(id,m=A.minute)=>{
   let a=clocks[id];if(!a)return
   let t=minute(m)*60,j=find(a,t),cur=a[j-1],next=a[j]
   if(!cur||t>cur[1]){
     let h=D.h[cur?.[3]||next?.[2]||'1F'],v=next?D.h[next[2]]:h,d=abs(h-v)/4.6+1.9
     return {h:mix(h,v,next?ease(1-(next[0]-t)/d):0),open:0,landing:null,load:0}
   }
   let [a0,b0,k,l,people]=cur,dt=t-a0,left=b0-t,board=dt<4,out=left<4
   return {h:mix(D.h[k],D.h[l],ease((dt-4)/(b0-a0-8))),landing:board?k:out?l:null,open:board||out?ease(min(min(dt,left),4-min(dt,left))/.6):0,load:people.length,people}
 }
 api.elevator=(k,id,car)=>{
   let p=api.screen?.lift(id,A.minute)||api.ride(id)
   if(!p)return false
   car.open=p.landing===k?p.open:0;car.h=p.h;car.light35=!!car.open;car.load362=p.load;return true
 }
 api.screen=G.Reel362.create(A,api)
 api.release=G.AutoDoor26?.people?.(()=>api.sensors(G.B5?.level||'1F').concat(api.screen.sensors(G.B5?.level||'1F',A.minute)))
 return api
}
G.Walk362={bind,along,metrics,find}
})(globalThis)
