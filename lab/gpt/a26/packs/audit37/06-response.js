/* The drill is a gameplay simulation. Stair geometry, step counts and level
   elevations come from the same Stair1910 plans used by the scene. */
;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37;if(!B)return
const {sin,cos,hypot,min,max}=Math
const exits=[[303.4,27.5],[303.4,36],[303.4,53]],stairs={A:[279.2,-57.8,283.2,-49.8],B:[316.8,-57.8,320.8,-49.8]}
const runs=new Map()
function segments(key,id){
 const lib=G.Stair1910;if(!lib||!stairs[id]||!lib.levels.includes(key))return []
 const out=[],toward=key[0]==='B'?1:-1
 for(let i=lib.levels.indexOf(key);i!==5;i+=toward){
  const level=lib.levels[i],p=lib.plan({level,id,box:stairs[id]}),r=toward>0?p.up:p.down
  if(!r)return []
  let track=[],y=lib.heights[toward>0?i:i-1]
  const append=(u,v,h)=>{const [x,z]=p.point(u,v);track.push([x,h,z])}
  for(let f=0;f<r.flights;f++){
   const d=f%2?-1:1,o=d*p.launch*p.center,s=r.first+(d<0?r.run:0)
   append(s-d*.19,o,y)
   for(let j=0;j<r.steps;j++){y+=r.dy;append(s+d*j*r.going,o,y)}
   if(f+1<r.flights){
    append(s+d*(r.run+.56),o,y);append(s+d*(r.run+.56),-o,y)
   }else append(s+d*(r.run+.25),o,y)
  }
  if(toward<0)track.reverse()
  out.push({level,next:lib.levels[i+toward],id,rise:r.rise,steps:r.steps*r.flights,track})
 }
 return out
}
function pathFor(k,id){
 const key=k+'/'+id
 if(!runs.has(key)&&G.Stair1910)runs.set(key,segments(k,id))
 return runs.get(key)||[]
}
// Only groups checked in at the landing may start. Missing people stay in
// the roll call. A wheelchair user needs a separate assisted transfer.
B.drill=(rows,options={})=>{
 const people=new Map(),parties=new Map(),lanes=new Map()
 let clock=0,seq=0
 for(const a of rows){
  if(a.id==null||people.has(a.id))throw Error('drill duplicate person '+a.id)
  const id=a.party??a.id,k=a.floor+'|'+id
  const group=parties.get(k)||{k,from:a.floor,order:seq++,state:'approach',members:[],lane:a.x<300?'A':'B',f:a.floor}
  const p={id:a.id,group,at:false,source:a,arrived:null}
  people.set(a.id,p);parties.set(k,group);group.members.push(p)
  if(a.wheelchair)group.assist=true
 }
 const check=id=>{
  const p=people.get(id);if(!p||p.at)return false
  p.at=true;const g=p.group
  if(!g.members.every(b=>b.at))return true
  g.state=g.assist?'refuge':'waiting';g.queued=clock;g.legs=pathFor(g.from,g.lane);g.index=0;g.pos=0
  if(!g.legs.length&&g.from!=='1F')g.state='no-route'
  return true
 }
 function tick(dt){
  clock+=dt
  for(const g of parties.values()){
   const leg=g.legs?.[g.index],q=g.lane+'/'+g.f
   if(g.state==='waiting'&&clock>=(lanes.get(q)??0)){
    lanes.set(q,clock+1.25*g.members.length);g.state=leg?'stairs':'exit';g.began=clock
    g.duration=leg?(leg.steps/(g.assist?.81:1.62)+2.1+.8*g.members.length):hypot(stairs[g.lane][0]-exits[0][0],-49.8-exits[0][1])/1.15+23
   }
   if(g.state!=='stairs'&&g.state!=='exit')continue
   const u=g.pos=min(1,(clock-g.began)/g.duration)
   if(leg)g.xyz=leg.track[Math.floor(u*(leg.track.length-1))]
   if(u<1)continue
   if(leg){g.f=leg.next;g.index++;g.state='waiting';g.queued=clock}
   else{g.state='assembly';for(const p of g.members)p.arrived=clock}
  }
 }
 return {people,parties,check,reportTime:()=>clock,assist(id,staff){const p=people.get(id);if(!staff||p?.group.state!=='refuge')return false;p.group.escort=staff;p.group.state='waiting';return true},
  step(dt){if(!Number.isFinite(dt)||dt<0)return;while(dt>0){let h=min(dt,.125);tick(h);dt-=h}},
  report(){const by={},missing=[];for(const [id,p]of people){const k=p.group.state;by[k]=(by[k]||0)+1;if(p.arrived==null)missing.push(id)}
   return {t:clock,total:people.size,by,missing,all:people.size>0&&!missing.length}}}
}
B.path=pathFor
B.startDrill=(sim=B.sim())=>{
 if(!sim)return false
 const actors=sim.active.filter(a=>a.f&&a.role!=='ghost')
 B.evac=B.drill(actors.map(a=>({id:B.key(a),floor:a.f.key,x:a.x,z:a.y,wheelchair:a.wheel36,party:a.fam6?'F'+a.fam6.lead.id:a.party29?.list?'P'+a.party29.list[0].id:a.party36||null})))
 A.drill=true
 return B.evac
}
B.wrap(A,'call',(old,kind,k)=>{
 const ok=old(kind,k)
 if(ok&&kind==='drill'&&B.sim())B.startDrill()
 if(ok&&['lost','aid','found'].includes(kind)){
  const key=k||G.People6?.live?.key,sim=B.sim(),group=sim?.active.find(a=>a.f?.key===key&&a.fam6?.lead===a)
  const patient=kind==='lost'?group:kind==='found'&&G.Audit39?.claims?sim?.active.find(a=>a.f?.key===key&&a.role==='guest'&&!a.goal&&a.carry6?.some(o=>o.how==='hand'&&!o.off)):sim?.active.find(a=>a.f?.key===key&&a.role==='guest'&&!a.goal)
  if(patient)patient.event37={kind,at:A.now,assisted:false}
 }
 return ok
})
B.wrap(A,'endDrill',old=>{B.lastRoll=B.evac?.report();B.evac=null;return old()})
B.wrap(A,'nextDuty',(old,a,t,go)=>{
 if(!A.drill||!a.f||!B.evac)return old(a,t,go)
 if(a.fam6||a.chair>=0||a.s||a.cart7||a.hand7||a.ride6)return false
 const p=B.evac.people.get(B.key(a));if(!p||p.at)return false
 const q=landing(p,a.f,a)
 if(!q)return false
 a.errand36='drill';go(a,'toDuty36',q);return true
})
B.wrap(A,'accept',(old,a,t,stop)=>{
 const drill=a.errand36==='drill',before=a.ticket36
 if(a.errand36==='locker'&&before&&before.owner37!=null&&
    (before.owner37!==B.key(a)||B.lockers?.get(before.id)!==before)){
  A.emit('locker-denied37',a,{ticket:before.id})
  stop(a,'duty36',15,1);return
 }
 old(a,t,stop)
 if(drill){
  const p=B.evac?.people.get(B.key(a)),v=p?.approach
  if(v&&hypot(v[0]-a.x,v[1]-a.y)<1.2)B.evac.check(p.id)
  return
 }
 if(!before&&a.ticket36){
  const q=a.ticket36;q.owner37=B.key(a);q.item.id37??=++B.serial;q.deposit37=t
  ;(B.lockers??=new Map()).set(q.id,q)
 }else if(before&&!a.ticket36){
  B.lockers?.delete(before.id)
  A.emit('locker-verified37',a,{owner:B.key(a),ticket:before.id,item:before.item.id37,match:a.carry6.includes(before.item)&&B.key(a)===before.owner37})
 }
})
B.wrap(A,'endDuty',(old,a,t)=>{
 const h=a.desk36
 if(h?.incoming37===a)h.incoming37=null
 old(a,t);if(a.ticket36)a.errandTime36=t+7
})
B.wrap(A,'origin',(old,f,id,rng)=>{
 const o=old(f,id,rng);if(o)return o
 const v=f.spawn36||[]
 for(let i=0;i<v.length;i++){
  const p=v[(i+id)%v.length]
  if(B.free(f,p,.39)&&!f.nav.near(p[0],p[1],null,.85)&&!(f.p.keep6||[]).some(q=>hypot(q[0]-p[0],q[1]-p[1])<1.2))return p.slice(0,3)
 }
})
const languages={
 en:['Where is the information desk?','This way, please.'],
 zh:['请问服务台在哪里？','请往这边走。'],
 ja:['案内所はどこですか。','こちらへどうぞ。'],
 vi:['Quầy thông tin ở đâu?','Xin mời đi lối này.']}
const logs=new Map()
B.translations=languages
B.wrap(A,'notify',(old,t,k,kind,text)=>{
 if(kind==='visitor'){
  const lang=Object.keys(languages).find(id=>A.visitorMessage[id]===text)
  if(lang){const [q,r]=languages[lang];text=q+'  /  '+r}
 }
 return old(t,k,kind,text)
})
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 const d=a.desk36
 if(a.errand36==='locker'&&d&&a.state==='duty36'){
  const u=min(1,max(0,min(t-a.since,a.due-t)*1.6)),b=d.q[2],x=d.q[0],z=d.q[1]
  for(let i=0;i<3;i++){
   const a0=b+(i===1?u*1.42:0)
   part(x+.15*cos(a0),g+.54+i*.304,z-.15*sin(a0),.293,.29,.018,a0,0x6f817d)
  }
 }
 if(a.event37?.assisted&&a.event37.kind==='aid'){
  const o=j*n+11*12;part(M[o+3],M[o+7]-.083,M[o+11],.195,.134,.096,a.ra,0xe9e7de)
 }
})
B.wrap(A,'assign',(old,f,pool)=>{
 old(f,pool)
 for(const a of pool)if(a.f===f)for(const b of a.carry6||[])b.id37??=++B.serial
})
A.observers.push((m,dt)=>{
 const sim=B.sim();if(!sim)return
 if(A.drill&&!B.evac)B.startDrill(sim)
 B.evac?.step(dt)
 for(const a of sim.active){
  if(!a.f)continue
  if(A.drill&&B.evac){
   const p=B.evac.people.get(B.key(a))
   if(p&&!p.at&&a.fam6){
    const g=a.fam6,l=g.lead,r=B.evac.people.get(B.key(l)),v=r?.approach
    if(v&&hypot(l.x-v[0],l.y-v[1])<.67&&hypot(a.x-l.x,a.y-l.y)<1.85)B.evac.check(p.id)
   }
   if(p?.at&&a.kind6==='보안')for(const b of B.evac.people.values())if(b.group.state==='refuge'&&b.group.lane===p.group.lane&&b.group.from===a.f.key&&!p.escorting){p.escorting=B.evac.assist(b.id,p.id);break}
  }
  if(a.event37&&!a.event37.assisted){
   const staff=sim.active.find(s=>s.f===a.f&&['host','patrol'].includes(s.role)&&hypot(s.x-a.x,s.y-a.y)<1.55)
   if(staff){a.event37.assisted=true;a.event37.by=B.key(staff);B.visit(a,a.event37.kind+' 안내 완료')}
  }
  for(const b of a.carry6||[]){
   const id=b.id37??=++B.serial,prev=logs.get(id)
   if(!prev||prev.state!==a.state)logs.set(id,{id,holder:B.key(a),state:a.state,k:a.f.key,m})
  }
 }
 if(logs.size>4096)for(let i=0;i<256;i++)logs.delete(logs.keys().next().value)
})
// Keep the actual cart attached to the loan. No timeout removes an unpaid cart.
B.carts=new Map()
B.wrap(A,'cartLog',(old,a,stage)=>{
 old(a,stage)
 const id=B.key(a)
 if(stage==='borrow'){
  const c=a.cart7||a.park7
  if(!c)return
  c.asset37??=++B.serial
  B.carts.set(id,{id,cart:c.asset37,at:A.now,floor:a.f.key})
 }else if(stage==='return'){
  const loan=B.carts.get(id)
  if(!loan)return
  B.carts.delete(id);A.emit('cart-closed37',a,{cart:loan.cart,owner:id})
 }
})
B.wantsReturn=(a,box)=>{
 if(!a.cart7||!box||!a.trip||a.hand7||a.sale7||a.slide7)return false
 const loan=B.carts.get(B.key(a))
 if(!loan)return false
 if(A.now>=A.hours(a.f.key)[1]-3||A.now-loan.at>=12){
  a.trip.left=0;loan.stage=box.items.length?'checkout':'return'
  return !box.items.length
 }
 return false
}
// Use a free approach cell, never the centre of a display or a random isolated island.
B.startCell=(f,id)=>{
 const n=f.nav,list=f.spawn36||[]
 let best=null,bd=Infinity
 for(let i=0;i<list.length;i++){
  const p=list[(i+id)%list.length]
  for(let j=0;j<16;j++)for(const d of [1.03,1.48,2.1]){
   if(d>=bd)continue
   const u=j*Math.PI/8,x=p[0]+d*sin(u),z=p[1]+d*cos(u)
   if(!B.free(f,[x,z],.39)||!n.line(x,z,p[0],p[1],.266)||n.near(x,z,null,.85))continue
   if((f.p.keep6||[]).some(q=>hypot(q[0]-x,q[1]-z)<1.2))continue
   best=[x,z,u+Math.PI];bd=d
  }
  if(best)return best
 }
}
// A permanent one-sided reveal on thin drawer fronts in the original instance buffers.
B.face=(o)=>{
 if(o.face37)return o.face37
 const a=o.m.elements
 if(!a)return o.m
 const w=hypot(a[0],a[1],a[2]),h=hypot(a[4],a[5],a[6]),d=hypot(a[8],a[9],a[10]),s=min(w,d)
 if(h<.09||h>1.55||s<.001||s>.032||max(w,d)<.19)return o.m
 const q=o.m.clone(),axis=w<d?0:8
 for(let j=0;j<3;j++)q.elements[axis+j]*=1+.0012/s
 return o.face37=q
}
// Reserve different approach positions on the same connected walking grid.
// A reservation by itself never completes a check-in.
function landing(p,f,a){
 if(!p||!f)return
 if(p.approach)return p.approach.slice()
 const lane=p.group.lane,n=f.nav
 const [x,z]=f.key==='1F'?exits[0]:[lane==='A'?281.2:318.8,-49.45]
 const key=f.key+'/'+lane
 const reserves=B.evac.reserves??=new Map()
 let row=reserves.get(key)
 if(!row){
  const cells=[]
  for(let i=0;i<n.N;i++){
   const q=n.X[i],w=n.Y[i],d=hypot(q-x,w-z)
   if(d<=9.0&&n.free(q,w,.365))cells.push({q,w,d})
  }
  cells.sort((a,b)=>a.d-b.d)
  row={cells,used:[]};reserves.set(key,row)
 }
 for(const {q,w}of row.cells){
  if(a.fam6?.wide37&&!a.fam6.wide37(q,w)||row.used.some(o=>hypot(q-o[0],w-o[1])<.84)||n.near(q,w,a,.76)||a.wheel36&&!n.free(q,w,.51))continue
  const dest=[q,w,Math.atan2(x-q,z-w),-1]
  row.used.push(dest);p.approach=dest;return dest.slice()
 }
}
// Rebook a vacant, directly reachable waiting position when the line has
// changed. The actor must still walk there. Do not change the arrival radius.
function rebook(p,a,t){
 if(!p||p.at||!p.approach||!a.f||a.f.key!==p.group.from)return
 const n=a.f.nav,u=p.approach
 if(hypot(u[0]-a.x,u[1]-a.y)<.45)return
 const last=p.last
 if(!last||hypot(a.x-last.x,a.y-last.y)>.75){p.last={x:a.x,y:a.y,t};return}
 if(t-last.t<2.25)return
 last.t=t
 const row=B.evac.reserves.get(a.f.key+'/'+p.group.lane)
 if(!row)return
 let target=null,score=Infinity
 const packed=(p.rebooks||0)>=2&&!a.fam6&&!a.wheel36&&!a.party29
 const clearance=packed ? .575 : .78
 for(const c of row.cells){
  const d=hypot(a.x-c.q,a.y-c.w),cost=d+c.d*.11
  if(cost>=score||d>5.5||d<.07||n.near(c.q,c.w,a,packed ? .56 : .67)||a.fam6?.wide37&&!a.fam6.wide37(c.q,c.w)||a.fam6?.plan.pram&&!n.free(c.q,c.w,.64))continue
  if(!n.line(a.x,a.y,c.q,c.w,a.wheel36?.5:.27,-1))continue
  if(row.used.some(o=>o!==u&&hypot(o[0]-c.q,o[1]-c.w)<clearance))continue
  target=c;score=cost
 }
 if(!target){p.rebooks=(p.rebooks||0)+1;return}
 u[0]=target.q;u[1]=target.w
 p.rebooks=(p.rebooks||0)+1
 return u.slice()
}
// The normal simulation decides how to step, steer, avoid people and handle doors.
B.redirect=(a,t,go,release,stop)=>{
 if(A.drill&&B.evac&&a.fam6?.lead===a&&a.state==='famWalk'){
  const next=rebook(B.evac.people.get(B.key(a)),a,t)
  if(next&&(!a.fam6.plan.pram||a.f.nav.free(next[0],next[1],.63))){
   release(a);go(a,'famWalk',next);return true
  }
 }
 if(A.drill&&B.evac&&a.f&&a.goal&&a.state==='toDuty36'&&a.errand36==='drill'){
  const next=rebook(B.evac.people.get(B.key(a)),a,t)
  if(next){go(a,'toDuty36',next);return true}
 }
 const h=a.desk36
 if(h?.incoming37===a&&a.state==='toDuty36'){
  const distance=hypot(a.x-h.to[0],a.y-h.to[1])
  if(distance<22&&!h.busy36&&h.agent?.state==='ready'){
   h.busy36=a;h.incoming37=null
  }else if(distance<2.4){
   A.endDuty(a,t);a.errandTime36=t+5;stop(a,'view',10,1);return true
  }
 }
 if(!a.f||a.fam6||a.party29||a.ride6||a.chair>=0||a.s||a.target||a.pair||a.hand7||a.cart7||a.basket7||a.way7||a.restock36||a.tray||a.slide7)return false
 if(!['stroll','view','rest','idle','ready','browse'].includes(a.state)||a.station?.guest||a.touch7||a.host6)return false
 if(A.drill&&B.evac){
  const p=B.evac.people.get(B.key(a));if(!p||p.at)return false
  const q=landing(p,a.f,a)
  if(!q)return false
  release(a);a.errand36='drill';go(a,'toDuty36',q);return true
 }
 const ticket=a.ticket36
 if(!ticket||a.errand36||ticket.owner37!==B.key(a)||t-ticket.deposit37<18||t<(a.tryLocker37||0))return false
 a.tryLocker37=t+1
 const desk=a.f.hosts.find(h=>h.duty36==='locker'&&!h.busy36&&h.agent?.state==='ready')
 if(!desk||a.f.nav.near(desk.to[0],desk.to[1],a,.55)||!a.f.nav.free(desk.to[0],desk.to[1],.30))return false
 release(a);desk.busy36=a;a.desk36=desk;a.errand36='locker';go(a,'toDuty36',desk.to);return true
}
B.partyGoal=g=>{
 if(!A.drill||!B.evac)return
 const a=g.lead,p=B.evac.people.get(B.key(a)),q=rebook(p,a,B.evac.reportTime())||landing(p,a.f,a)
 if(!q)return
 const close=hypot(a.x-q[0],a.y-q[1])<1.24
 for(const b of g.list)if(close&&hypot(b.x-a.x,b.y-a.y)<2.1)B.evac.check(B.key(b))
 return q
}
B.wrap(A,'familySpot',(old,f,g,wideCells)=>{
 if(!B.evac||!A.drill)return old(f,g)
 if(g.plan.pram&&wideCells)g.wide37=wideCells()
 const p=B.evac.people.get(B.key(g.lead)),dest=landing(p,f,g.lead)
 if(!dest)return old(f,g)
 g.priority37=true
 return [dest]
})
B.wrap(A,'atFamily',(old,a,f,...rest)=>{
 if(!A.drill||!B.evac)return old(a,f,...rest)
 const p=B.evac.people.get(B.key(a)),x=p?.approach
 if(!x||hypot(a.x-x[0],a.y-x[1])>1.3)return
 for(const b of [a,...a.fam6.kids])if(hypot(a.x-b.x,a.y-b.y)<1.85)B.evac.check(B.key(b))
})
B.wrap(A,'inspection',(old,a,t)=>{
 if(a.role!=='patrol'||!a.f)return old(a,t)
 if(A.drill&&B.evac){
  const p=B.evac.people.get(B.key(a))
  if(p&&!p.at){const dest=landing(p,a.f,a);if(dest)return dest}
 }
 if(a.kind6==='보안'){
  const v=B.sim()?.active.find(o=>o.f===a.f&&o.event37&&!o.event37.assisted)
  if(v){
   const f=a.f
   for(let i=0;i<12;i++){
    const u=i*Math.PI/6,x=v.x+.94*sin(u),z=v.y+.94*cos(u)
    if(B.free(f,[x,z],.33)&&!f.nav.near(x,z,a,.59)){
     a.dutyCall36=v.event37.kind;a.patient37=v;A.requests.delete(f.key);return [x,z,u+Math.PI,-1]
    }
   }
  }
 }
 return old(a,t)
})
B.wrap(A,'staffAction',(old,a,t,stop,play)=>{
 if(A.drill&&B.evac){
  const p=B.evac.people.get(B.key(a)),q=p?.approach
  if(q&&hypot(a.x-q[0],a.y-q[1])<1.2){
   B.evac.check(p.id)
   for(const b of B.evac.people.values())if(b.group.state==='refuge'&&b.group.from===a.f.key&&b.group.lane===p.group.lane){
    B.evac.assist(b.id,p.id);break
   }
   stop(a,'inspect36',15,3);return true
  }
 }
 return old(a,t,stop,play)
})
B.waiting=(a,t)=>{
 const p=A.drill&&B.evac?.people.get(B.key(a))
 if(!p?.at)return false
 a.due=t+.75
 return true
}

B.bags=logs
// A visit to the counter is made only after the preceding purchase or
// inspection finishes. Keep the ticket while the approach is occupied.
B.claim=(a,t,go)=>{
 const q=a.ticket36
 if(!q||a.errand36||q.owner37!==B.key(a)||t-q.deposit37<15||a.s||a.cart7||a.park7||a.hand7||a.basket7||a.family6||a.fam6||a.party29||a.touch7||a.chair>=0||!a.f)return false
 const h=a.f.hosts.find(h=>h.duty36==='locker'&&!h.busy36&&h.agent?.state==='ready')
 if(!h||a.f.nav.near(h.to[0],h.to[1],a,.55)||!a.f.nav.free(h.to[0],h.to[1],.30))return false
 h.busy36=a;a.desk36=h;a.errand36='locker';go(a,'toDuty36',h.to.slice());return true
}
B.wrap(A,'nextDuty',(old,a,t,go)=>{
 if(!A.drill&&a.role==='guest'&&a.f){
  if(a.ticket36&&a.ticket36.owner37!=null)return B.claim(a,t,go)
  // One approaching shopper may walk to the desk from farther away
  // without blocking customers who are already at the counter.
  const h=a.f.hosts.find(h=>h.duty36==='locker')
  if(h&&!a.ticket36&&!a.errand36&&a.id%6===0&&hypot(a.x-h.to[0],a.y-h.to[1])>22){
   if(h.incoming37?.desk36===h)return false
   return old(a,t,(b,state,p)=>{
    if(b.errand36==='locker'&&h.busy36===b){
     h.busy36=null;h.incoming37=b
    }
    go(b,state,p)
   })
  }
 }
 return old(a,t,go)
})
// A jammed shopper releases any reservation before taking an open side route.
B.detour=(a,t,go,retry)=>{
 if(!['guest','patrol'].includes(a.role)||a.fam6||a.party29||a.s||a.chair>=0||a.hand7||a.cart7||a.tray||!a.goal||!['stroll','hostTo','browse'].includes(a.state)){
  a.stall37=null;return false
 }
 const q=a.stall37
 if(!q||hypot(a.x-q[0],a.y-q[1])>.48){a.stall37=[a.x,a.y,t];return false}
 if(t-q[2]<11)return false
 const n=a.f.nav,r=a.wheel36?.382:.265
 for(let d of [2.25,1.6,1.1,.82])for(let j=0;j<16;j++){
  let dir=a.a+((j%2)?1:-1)*(.88+(j>>1)*.31),x=a.x+d*sin(dir),z=a.y+d*cos(dir)
  if(n.privyAt(x,z)&&!n.privyAt(a.x,a.y))continue // 비켜 갈 자리로 남의 화장실 안을 고르던 것(16층 여자 손님이 남자 화장실 270,-48 로, 12/29)
  if(!B.free(a.f,[x,z],r)||!n.line(a.x,a.y,x,z,r,-1)||n.near(x,z,a,.86)||n.near((x+a.x)*.5,(z+a.y)*.5,a,.59))continue
  retry(a)
  if(a.state==='stroll'){a.slot&&(a.slot.owner===a)&&(a.slot.owner=null);a.slot=null;go(a,'stroll',[x,z,dir,-1])}
  a.stall37=null
  return true
 }
 return false
}
})(globalThis)
