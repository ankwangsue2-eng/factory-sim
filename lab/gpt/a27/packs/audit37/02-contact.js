;(function(G){
'use strict'
const B=G.Audit37,A=G.Audit36;if(!B)return
const {sin,cos,hypot,max,min}=Math
const clamp=(t,a=0,b=1)=>max(a,min(b,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t))
const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v)),mag=q=>hypot(...q),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>a.map(x=>x/(mag(a)||1))
const from=(a,[x,y,z])=>[a.rx+a.stature*(x*cos(a.ra)+z*sin(a.ra)),y*a.stature,a.ry+a.stature*(z*cos(a.ra)-x*sin(a.ra))]
const to=(a,[x,y,z])=>[(cos(a.ra)*(x-a.rx)-sin(a.ra)*(z-a.ry))/a.stature,y/a.stature,(sin(a.ra)*(x-a.rx)+cos(a.ra)*(z-a.ry))/a.stature]
B.wrap(A,'freeHand',(old,a)=>{
 old(a)
 const q=a.carry6||[],cup=q.find(p=>p.how==='cup'&&!p.off)
 if(!cup)return
 for(let b of q)if(b!==cup&&!b.off&&['hand','umbrella','forearm'].includes(b.how)){
  b.side=cup.side;if(b.how==='forearm')b.fold36=true
 }
 a.xk6=null
})
const freeTills={"1F/318":[[-0.8,-0.72]],"1F/325":[[-0.8,-0.72]],"1F/646":[[-2.85,-2.69],[2.67,2.83]],"B1/4":[[-0.82,0.3]],"B1/10":[[-0.82,0.3]],"B1/13":[[-0.82,0.3]],"B1/19":[[-0.78,0.3]],"B1/22":[[-0.78,0.3]],"B1/28":[[-0.78,0.3]],"B1/34":[[-0.78,0.3]],"B1/37":[[-0.78,0.3]],"B1/43":[[-0.82,0.3]],"B1/46":[[-0.82,0.3]],"B1/52":[[-0.82,0.3]],"B1/290":[[-0.9,-0.74],[0.9,0.9]],"B1/395":[[-0.9,-0.74],[0.9,0.9]],"B1/2615":[[0.04,0.28]],"B1/2617":[[0.05,0.29]],"B1/2621":[[0.05,0.25]],"B1/2623":[[0.06,0.22]],"B1/2627":[[-1.97,-1.93],[-0.61,-0.49],[0.03,0.59],[1.39,1.43]],"B1/2726":[[-0.81,-0.73],[0.11,0.31]],"2F/27":[[-0.62,-0.5],[0.38,1.1]],"2F/34":[[-0.62,-0.5],[0.38,1.1]],"2F/41":[[-0.62,-0.5],[0.38,1.1]],"2F/48":[[0.4,0.6]],"2F/52":[[-0.62,-0.5],[0.38,1.1]],"2F/59":[[-0.62,-0.5],[0.38,1.1]],"2F/66":[[-0.62,-0.5],[0.38,1.1]],"2F/73":[[-0.62,-0.5],[0.38,1.1]],"2F/80":[[-0.62,-0.5],[0.38,1.1]],"2F/87":[[-0.62,-0.5],[0.38,1.1]],"3F/35":[[0.38,0.9]],"3F/42":[[0.38,0.9]],"3F/49":[[0.38,0.9]],"3F/56":[[0.38,0.9]],"3F/63":[[0.38,0.9]],"3F/70":[[0.38,0.9]],"3F/75":[[0.38,0.9]],"3F/82":[[0.38,0.9]],"3F/89":[[0.38,0.9]],"3F/96":[[0.38,0.9]],"4F/60":[[-0.62,-0.5],[0.38,1.1]],"4F/66":[[-0.62,-0.5],[0.38,1.1]],"4F/72":[[-0.62,-0.5],[0.38,1.1]],"4F/78":[[-0.62,-0.5],[0.38,1.1]],"4F/84":[[-0.62,-0.5],[0.38,1.1]],"4F/90":[[-0.62,-0.5],[0.38,1.1]],"4F/96":[[-0.62,-0.5],[0.38,1.1]],"4F/102":[[-0.62,-0.5],[0.38,1.1]],"4F/108":[[-0.62,-0.5],[0.38,1.1]],"4F/114":[[-0.62,-0.5],[0.38,1.1]],"4F/120":[[-0.62,-0.5],[0.38,1.1]],"5F/95":[[-0.62,-0.5],[0.38,1.1]],"5F/101":[[-0.62,-0.5],[0.38,1.1]],"5F/107":[[-0.62,-0.5],[0.38,1.1]],"5F/113":[[-0.62,-0.5],[0.38,1.1]],"5F/119":[[-0.62,-0.5],[0.38,1.1]],"5F/125":[[-0.62,-0.5],[0.38,1.1]],"5F/137":[[-0.62,-0.5],[0.38,1.1]],"5F/143":[[-0.62,-0.5],[0.38,1.1]],"5F/149":[[-0.62,-0.5],[0.38,1.1]],"5F/155":[[-0.62,-0.5],[0.38,1.1]],"5F/161":[[-0.62,-0.5],[0.38,1.1]],"5F/167":[[-0.62,-0.5],[0.38,1.1]],"6F/13":[[-0.62,-0.54],[0.3,1.1]],"6F/23":[[-0.62,-0.5],[0.3,1.02]],"6F/24":[[-0.62,-0.54],[0.3,1.1]],"6F/25":[[-0.62,-0.54],[0.3,1.1]],"6F/26":[[-0.62,-0.54],[0.3,1.1]],"6F/27":[[-0.62,-0.5],[0.3,1.1]],"6F/28":[[-0.62,-0.5],[0.3,1.1]],"6F/30":[[-0.62,-0.54],[0.3,1.1]],"6F/31":[[-0.62,-0.54],[0.3,1.02]],"7F/14":[[0.98,1.1]],"7F/22":[[0.98,1.1]],"7F/26":[[0.98,1.1]],"7F/30":[[0.98,1.1]],"7F/34":[[0.98,1.1]],"7F/38":[[0.98,1.1]],"7F/42":[[0.98,1.1]],"7F/46":[[0.94,1.1]],"7F/50":[[0.98,1.1]],"10F/16":[[0.56,1]],"10F/101":[[-0.52,-0.52],[0.64,1]],"10F/117":[[0.6,1]],"10F/146":[[-0.64,-0.52],[0.6,1]],"11F/207":[[-0.84,-0.8],[0.56,1.36]],"16F/B-COUNTER-008-B":[[-0.45,-0.33],[0.35,0.43]],"8F/7":[[0.38,0.9]],"8F/20":[[0.38,0.82]],"8F/30":[[0.38,0.7]],"8F/48":[[0.38,0.7]],"8F/59":[[0.38,0.7]],"8F/117":[[0.38,0.7]],"8F/155":[[0.4,1.2]],"8F/269":[[0.4,1.2]],"9F/8":[[0.38,0.9]],"9F/27":[[0.38,0.82]],"9F/44":[[0.38,0.7]],"9F/65":[[0.38,0.7]],"9F/95":[[0.38,0.7]],"9F/132":[[0.38,0.7]],"9F/161":[[0.38,0.7]],"9F/207":[[0.38,0.7]],"B2/0":[[-1.52,1.52]],"B2/22":[[-0.6,-0.36],[0.36,0.6]],"B2/26":[[-0.6,-0.36],[0.36,0.6]]}
B.exchange=(a,b,kind,mid)=>{
 const cup=a.carry6?.find(p=>p.how==='cup'&&!p.off)
 if(cup&&a.new6)a.new6.side=-cup.side
 const f=a.s,table=f?.counter
 let [x,z,y]=mid
 if(table&&a.f.key==='B1'&&kind==='bag'&&!f.lane){
  const [X,Z,w,d,r]=table
  const side=Math.sign((a.x-X)*cos(r)-(a.y-Z)*sin(r)||1)
  // Use the end of the counter on the customer's side. Do not put the box through the plate.
  const u=side*min(w*.45,max(w*.25,.21)),v=min(.26,.44*d)
  x=X+u*cos(r)+v*sin(r);z=Z-u*sin(r)+v*cos(r);y=max(y,(f.top||.91)+(a.new6?.kind==='A02_paper_small'?.212:.28))
 }
 if(kind==='bag'&&f?.counter&&a.new6){
  const floor=(f.top||.94)+.012
  const depth=B.bagDepth?.(a.new6)||0
  y=max(y,floor+depth*(a.new6.H||1)-.105)
 }
 // Counter-local clear spans sampled from lab/people/tills.json.
 const bands=freeTills[a.f.key+'/'+f?.id]
 if(bands&&table){
  const [X,Z,W,D,r]=table,c=cos(r),s=sin(r),u=(x-X)*c-(z-Z)*s
  const margin=kind==='pay'?.05:.131
  let best=Infinity,at=null
  for(const [l,h]of bands)if(h-l>margin*2){
   const w=clamp(u,l+margin,h-margin),dx=(w-u)*c,dz=-(w-u)*s
   const reach=max(hypot(x+dx-a.x,z+dz-a.y)/a.stature,hypot(x+dx-b.x,z+dz-b.y)/b.stature)
   if(reach<.867&&Math.abs(w-u)<.27&&Math.abs(w-u)<best){best=Math.abs(w-u);at=[x+dx,z+dz]}
  }
  if(at){x=at[0];z=at[1]}
 }
 // Split excess reach fairly between the visitor and the colleague at the till.
 const L=hypot(a.x-b.x,a.y-b.y)||1,ax=(a.x-b.x)/L,az=(a.y-b.y)/L
 const shift=clamp((hypot(x-a.x,z-a.y)-hypot(x-b.x,z-b.y))*.5+(b.stature-a.stature)*.32+.018,-.079,.079)
 x+=ax*shift;z+=az*shift
 const q=[x,z,y]
 q.token37=++B.serial;q.kind37=kind;q.at37=A.now
 return q
}
// Measurements are in the same coordinates used by the final hand bones.
// A pair is recorded only when both actors were solved for the very same frame.
B.wrist=(a,m,w,d,socket,old,dt,t,h,exchange,phase,H)=>{
 const within=exchange&&a.target?.kind37&&phase>=.14&&phase<.86
 let goal=null,strength=0
 if(within){
  const [x,z,y]=a.target,k=a.target.kind37
  const d0=hypot(a.rx-x,a.ry-z)||1,bias=k==='pay'?.038:k==='bag'?.015:.042
  goal=[x+(a.rx-x)*bias/d0,y+(k==='pay'?.03:.105),z+(a.ry-z)*bias/d0]
  strength=smooth((phase-.14)/.229)*smooth((.86-phase)/.235)
 }else if(h?.tip&&h.k>.55){
  goal=from(a,h.tip);strength=smooth((h.k-.55)/.44)
 }
 if(goal){
  const u=to(a,goal),aim=unit(sub(u,socket)),wanted=unit(mix(d,aim,.94))
  // Use 137 mm, the mesh's distal phalanx, rather than the palm centre.
  d=unit(mix(d,h?h.dir:wanted,strength))
  const q=sub(u,d.map(v=>v*(within?.123:.137))),r=sub(q,socket)
  w=mix(w,mag(r)>.548?mix(socket,q,.548/mag(r)):q,strength)
 }
 let wp=from(a,w),prev=old.world37,speed=null
 if(prev&&dt>0&&dt<.22){
  const len=mag(sub(prev,wp))
  if(len>2.525*dt){wp=mix(prev,wp,2.525*dt/len);w=to(a,wp)}
  speed=mag(sub(prev,wp))/dt
 }
 old.frame37={goal,within,phase,h}
 return [w,d]
}
B.final=(a,m,w,d,old,dt,t)=>{
 const {goal,within,phase,h}=old.frame37
 const wp=from(a,w),speed=old.world37&&dt>0&&dt<.22?mag(sub(old.world37,wp))/dt:null
 old.world37=wp
 const tip=from(a,w.map((v,i)=>v+.137*d[i]))
 if(B.monitor||goal){
  const rec={time:t,side:m?1:-1,tip,goal,wrist:wp,speed,error:goal?mag(sub(tip,goal)):null,phase:h?.phase||phase,token:within?a.target.token37:null}
  ;(a.contact37??=[])[m]=rec
  if(within&&phase>=.42&&phase<=.58){
   const q=a.target,other=q.grip37
   if(other&&other.id!==a.id&&other.time===t)B.onPair?.(other.rec,rec,q,a)
   q.grip37={id:a.id,time:t,rec}
  }
  B.monitor?.(a,rec)
 }
}
B.pinned=(a,m,t)=>{
 const v=a.contact37?.[m]
 return v&&t===v.time&&v.goal&&((v.token&&v.phase>=.31&&v.phase<=.69)||a.reach6?.k>.9||a.state==='menu')
}
B.slotCheck=(q,kind,t)=>{
 const p=q.sample(t),at=q.spot.at
 B.onSlot?.({id:q.id,t,kind,actual:p.item.slice(),shelf:at.slice(),error:mag(sub(p.item,at)),where:q.spot.where})
}
B.wrap(A,'sidewalk',(old,r,camera,dt)=>{
 const road=G.Street26,batch=road?.people?.actors,scene=batch?.mesh.parent
 if(!road?.ready37?.()||!scene||!camera.isOrthographicCamera||!(dt>0))return old(r,camera,dt)
 const T=G.THREE,mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const fr=new T.Frustum().setFromProjectionMatrix(mat),span=(camera.right-camera.left)/camera.zoom
 // 나눠 셈하기(rest26.js Flow48): 길 사람은 한 바퀴에 한 번만 셈하고 사이는 이어 그림
 const F=G.Flow48,rows=G.People6Kit?.rows31,hold=F?.on&&rows&&F.sets.has('길')&&!(F.road=!!F.road||F.step===2&&F.roadAt!==F.stats.cycles)
 road.owe48=(road.owe48||0)+dt
 if(hold)F.show('길',batch.data,rows)
 else{
  if(F?.on)F.view(batch.data,batch.matrices)
  road.sim.step(road.owe48);road.owe48=0
  road.draw(span,fr,camera.position,A.now>=1200?2:A.now>1080?1:0,camera)
  if(F?.on&&rows){F.road=false;F.roadAt=F.stats.cycles;batch.data.max48=batch.matrices.length;F.capture('길',road.people.drawn48||[],batch.matrices,batch.matrices.length/batch.max,(road.people.drawn48||[]).length);F.show('길',batch.data,rows)}
  else if(F)F.view(batch.data,batch.matrices)
 }
 const restore=[],bg=scene.background,ac=r.autoClear
 try{
  for(const n of scene.children)if(n.visible&&n!==batch.mesh&&!n.isLight&&!n.isCamera&&!/^cars26\.live|^street26\./.test(n.name)){restore.push(n);n.visible=false}
  scene.background=null;r.autoClear=false;r.render(scene,camera)
 }finally{for(const n of restore)n.visible=true;scene.background=bg;r.autoClear=ac}
})
A.firstFilm=589
B.cinemaAccess=(k,t=A.now)=>k==='1F'&&t>=580&&t<1546
const esc=A.orderEsc
A.orderEsc=k=>esc(k)||B.sim()?.active?.some(a=>a.ride6?.key===k&&a.ride6?.port?.type==='escalator'&&/^ride(In|Out)$/.test(a.state))&&B.tread37
B.wrap(A,'treads',(old,k)=>{
 const fn=old(k);return t=>{B.tread37=true;try{return fn(t)}finally{B.tread37=false}}
})
B.allowRide=(car,trip,t=A.now)=>G.Lift35?.allowed?.(car,trip,t)??(t<1200||['cinema','dining'].includes(trip.purpose))
// Work on the pedestrian part of the Cars26 source only. No stall or car state changes.
B.walkSource=s=>s.replace('const WIDE=.47','const WIDE=.505')
 .replace('const need=p.stuck>1.5?.405:WIDE','const need=WIDE')
 .replace('if(!w)continue\n    let c=null','if(!w||!f.walk[cell((x+p.x)*.5,(z+p.z)*.5)]||!f.walk[cell((x+3*p.x)*.25,(z+3*p.z)*.25)]||!f.walk[cell((3*x+p.x)*.25,(3*z+p.z)*.25)])continue\n    let c=null')
B.night=()=>{
 const d=G.Day33
 if(!d?.data?.floors||!G.Night36)return
 const v=d.night36
 if(!v?.frame)return
 return v.frame(A.now)
}
B.wrap(A,'assign',(old,f,pool)=>{
 old(f,pool)
 const staff=pool.filter(a=>a.f===f&&a.role==='patrol')
 const jobs=B.night()?.[f.key]||[]
 for(const [i,a]of staff.entries()){
  a.post37=jobs[i]?.id??null
  a.night36=!!jobs[i]||f.p.closed36
  if(a.kind6==='미화'||a.kind6==='보안')a.round37={next:0,visits:[]}
 }
})
B.wrap(A,'staffAction',(old,a,t,stop,play)=>{
 const ok=old(a,t,stop,play)
 if(a.round37&&ok){
  a.round37.visits.push({at:A.now,kind:a.duty36,x:a.x,z:a.y})
  if(a.round37.visits.length>24)a.round37.visits.shift()
 }
 return ok
})
B.sessions=[[1020,1105],[1120,1205],[1220,1305]]
// Use the same operational gate for cinema entry and the first show.
B.wrap(A,'entry',(old,k,q)=>{
 const v=old(k,q)
 if(k==='1F'&&A.now<630&&B.cinemaAccess(k)){
  v.F.earlyFilm37=true
  v.F.cinemaOnly37=true
 }
 return v
})
B.wrap(A,'leave',(old,f)=>f.key==='1F'&&f.p.earlyFilm37&&B.cinemaAccess(f.key)?false:old(f))
B.wrap(A,'assign',(old,f,pool)=>{
 old(f,pool)
 const d=G.Day33
 const posts=B.night()?.[f.key]
 if(posts){
  const staff=pool.filter(a=>a.f===f&&a.role!=='guest'),used=new Set()
  for(const p of posts)if(!p.owned){
   const a=staff.find(a=>!used.has(a)&&(a.kind6===p.role||a.kind6===p.kind||a.person34===p.id))
   if(a){a.post37=p.id;used.add(a)}
  }
 }
 if(f.key==='14F'&&d?.duty&&Array.isArray(d.data?.staff)){
  let crew=d.data.staff.filter(p=>p.floor!=='14F'&&d.duty(p,A.now)==='14F')
  for(const a of pool)if(a.f===f&&a.role==='guest'&&crew.length){
   const q=crew.shift()
   a.mealShift37=q.id
   const I=B.identity(),r=I?.records.get(q.id)
   if(r&&(!r.actor||r.actor===a)){I.tag(r,a);I.visit(r,'직원 식당',A.now)}
  }
 }
})
A.screening=()=>B.sessions.some(([a,b])=>A.now>=a&&A.now<b)
B.wrap(A,'centerList',(old,f,w,t,list)=>{
 const out=old(f,w,t,list)
 if(f<4)return B.cinemaAccess('1F')?out:[]
 for(const o of out)if(o.k==='watch'||o.k==='pause'&&o.y<14)o.k=A.screening()?'watch':'pause'
 return out
})
let tick=-1
A.observers.push(()=>{
 const t=Math.floor(A.now)
 if(tick===t)return
 tick=t
 const d=G.Day33,sim=B.sim()
 if(!sim)return
 for(const f of Object.values(sim.frames)){
  if(d?.night36?.frame)f.night37=d.night36.frame(A.now)?.[f.key]||[]
  if(f.key==='14F'&&d?.duty){
   let group=(d.data?.staff||[])
   if(Array.isArray(group))f.meals37=group.filter(q=>q&&q.floor&&d.duty(q,A.now)==='14F'&&q.floor!=='14F').map(s=>s.id)
  }
 }
})
})(globalThis)
