// From repository root. No browser clock, acceleration factor or frame skipping.
const path=require('node:path'),assert=require('node:assert/strict')
const base=path.join(__dirname,'../lab/gpt/a26/packs/')
const S=require(base+'day33.js'),J=require(base+'journey33.js'),data=require(base+'day33.json'),routes=require(base+'journey33.json')
const {min,max,hypot,floor,abs}=Math, sum=x=>Object.values(x).reduce((a,b)=>a+b,0),e=1e-6
function run(seed){
 const a=S.create(data,{seed,start:240}),j=J.create(a,routes);a.connect(j)
 let minClear=Infinity,segments=0,overlap=0,closed=0,entryError=0,ledgerError=0,lotError=0,breaks=0,maxLot=0,chairErrors=0
 const modes={},park={},chairs={},hours=Array.from({length:28},(_,i)=>({hour:i,enter:0,leave:0,arrive:0,depart:0})),totals={},edge={},cases={},orders={}
 const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n
 const reserve=(o,k,s)=>{let list=o[k]??=[];for(const p of list)if(p.b>s.a+e&&p.a<s.b-e)return false;list.push(s);return true}
 const check=(track)=>{
  let last=null
  for(const s of track.list){
   if(!(s.b>s.a)||!Number.isFinite(s.x+s.X+s.z+s.Z+s.h+s.H+s.yaw)||last&&(abs(s.a-last.b)>e||hypot(s.x-last.X,s.z-last.Z,s.h-last.H)>e))breaks++
   last=s
  }
 }
 for(const g of j.groups){
  const r=g.track
  check(r);inc(modes,g.mode);hours[floor(g.enter/60)].enter+=g.members.length;hours[floor(g.leave/60)].leave+=g.members.length
  if(g.mode==='walk'&&(![218,397].includes(r.list[0].x)||![218,397].includes(r.list.at(-1).X)))entryError++
  if(g.vehicle){if(!reserve(park,g.slot,{a:g.vehicle.park,b:g.vehicle.release}))lotError++
   if(abs(g.vehicle.release-r.t)>e||g.vehicle.group!==g.number)entryError++
  }
  for(const s of r.list){
   const middle=(s.a+s.b)/2
   const who=j.follow(g.members[0].id,middle)
   if(!who||who.k!==s.k||who.act!==s.act||who.body!==g.members[0].body||who.slot!==g.slot)breaks++
   if(s.shop){
    let ok=a.shops[s.shop].windows.find(w=>s.a>=w[0]-e&&s.b<=w[2]+e)
    if(!ok)closed++
    if(s.act==='order'){if(!ok||s.a>=ok[1])entryError++;inc(orders,s.shop)}
   }
   if(s.k!=='OUT'&&s.k!=='LIFT'&&s.k!=='1F'&&!/^B[2345]$/.test(s.k)&&(!a.floor(s.k,s.a).allowed||!a.floor(s.k,s.b-e).allowed))closed++
   if(s.k==='1F'&&s.b>1200&&s.shop!=='cinema'&&s.area!=='transit')closed++
   if(s.act==='eat'){
    if(!reserve(chairs,s.k+'@'+s.x+','+s.z,s))chairErrors++
    if(g.members.length>1&&(!s.nextSeat||!reserve(chairs,s.k+'@'+s.nextSeat[0]+','+s.nextSeat[1],s)))chairErrors++
   }
   if(['turn','eat','film','lesson','pay','load','callValet'].includes(s.act))inc(cases,s.act)
  }
  for(const p of g.members){
   let first=j.follow(p.id,g.enter),last=j.follow(p.id,g.leave-e)
   if(!first||!last||first.body!==last.body||first.carId!==last.carId||first.group!==last.group||first.k!=='OUT'||last.k!=='OUT')entryError++
  }
 }
 // Independent closest approach of two linearly swept bounding disks,
 // including stationary intervals and any time between two 30 Hz frames.
 for(let [i,v] of j.cars.entries()){
  if(v.list.some(u=>u.act==='queue'))inc(cases,'queue');check(v);hours[floor(v.start/60)].arrive++;hours[floor(v.t/60)].depart++
  if(v.list[0].x!==routes.east||v.list.at(-1).X!==routes.west)entryError++
  for(let w of j.cars.slice(i+1)){
   if(w.start>=v.t||v.start>=w.t)continue
   let u=0
   for(const s of v.list){
    while(w.list[u]?.b<=s.a)u++
    for(let x=u;x<w.list.length&&w.list[x].a<s.b;x++){
     let q=w.list[x];if(q.k!==s.k)continue
     let l=max(s.a,q.a),r=min(s.b,q.b)
     const at=(v,t,k,K)=>v[k]+(v[K]-v[k])*(t-v.a)/(v.b-v.a)
     const diff=(t,k,K)=>at(s,t,k,K)-at(q,t,k,K)
     let ax=diff(l,'x','X'),az=diff(l,'z','Z'),dx=diff(r,'x','X')-ax,dz=diff(r,'z','Z')-az
     let f=min(1,max(0,-(ax*dx+az*dz)/(dx*dx+dz*dz||1)))
     const sep=hypot(ax+dx*f,az+dz*f)-v.radius-w.radius
     minClear=min(minClear,sep);segments++;if(sep<0)overlap++
    }
   }
  }
 }
 const events=[]
 for(const g of j.groups)events.push([g.enter,0,g.members.length],[g.leave,1,g.members.length])
 for(const c of j.cars){events.push([c.start,2,1],[c.t,3,1])
  for(const s of c.list)if(['parked','unload'].includes(s.act)||c.floor!=='B2'&&['load','board'].includes(s.act))events.push([s.a,4,1],[s.b,4,-1])}
 events.sort((x,y)=>x[0]-y[0]);let cur=0,counts=[0,0,0,0,0]
 const frames=data.seconds*30,reference={}
 assert.equal(frames,18000)
 for(let frame=0;frame<=frames;frame++){
  if(frame)a.advance(1/30)
  const m=a.now
  while(cur<events.length&&events[cur][0]<=m){const [,key,n]=events[cur++];counts[key]+=n}
  const l=j.ledger(m),v=l.vehicles
  if(l.in!==counts[0]||l.out!==counts[1]||v.in!==counts[2]||v.out!==counts[3]||l.in!==l.out+l.inside||v.in!==v.inside+v.out||sum(l.floors)!==l.inside||sum(l.shops)!==l.onSiteGuests)ledgerError++
  if(v.parked!==counts[4]||sum(l.byLot)!==v.parked||v.parked>v.inside)lotError++
  maxLot=max(maxLot,v.parked)
  for(const k in l.shops)if(!a.shops[k].windows.some(w=>m>=w[0]&&m<w[2]))closed++
  if([900,1190,1210,1320,1440,1470,1680].includes(m))reference[S.hh(m,true)]=l
 }
 const final=j.ledger(1680)
 assert.equal(a.now,1680);assert.equal(final.inside+final.vehicles.inside,0)
 assert.equal(final.in,j.people.size);assert.equal(final.vehicles.in,j.cars.length)
 assert.equal(a.state(a.lastExit-e).parking,true);assert.equal(a.state(a.lastExit+e).cleanup,true)
 const errors={ledgerError,closed,overlap,lotError,breaks,entryError,chairErrors}
 const report={seed,seconds:data.seconds,frames,groups:j.groups.length,persons:j.people.size,cars:j.cars.length,privateCars:j.groups.filter(g=>g.vehicle).length,maxLot,lastExit:S.hh(j.lastExit,true),minClear,segments,errors,modes,cases,orders,hours:hours.slice(8),reference}
 console.error(seed,report.persons,report.cars,errors,report.minClear)
 if(sum(errors))process.exitCode=1
 return report
}
console.log(JSON.stringify([1286,2251,3907].map(run),null,2))
