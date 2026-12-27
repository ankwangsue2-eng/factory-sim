/* Gameplay drill. The people roster owns appearances. The evacuation view
   owns only paths, timings, pose copies and temporary equipment. Metres. */
;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37
if(!A?.on||!B)return
const E=G.Audit38={revision:'A',events:[],log(type,row){this.events.push({type,...row});if(this.events.length>4096)this.events.splice(0,512)}}
const {hypot,min,max,abs,cos,sin,atan2,PI}=Math
const boxes=E.boxes={A:[279.2,-57.8,283.2,-49.8],B:[316.8,-57.8,320.8,-49.8]}
const center=lane=>lane==='A'?281.2:318.8
const dir=(a,b)=>atan2(b[0]-a[0],b[2]-a[2])
const distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
const node=(n,x,z)=>{
 let id=-1,best=Infinity
 for(let j=0;j<n.N;j++){
  const d=(n.X[j]-x)**2+(n.Y[j]-z)**2
  if(d<best){id=j;best=d}
 }
 return id
}
E.node=node
// Descend a single flow field. Every link is one of the floor builder's
// directed edges. Straightening is limited to tested lines on the same floor.
function trace(n,start,end,chair=-1,r=.26){
 const [x,z]=start,h=end[1],k=node(n,end[0],end[2])
 let id=n.nearest(x,z,2.8,chair,r)
 if(id<0)id=n.nearest(x,z,3.2,chair,.18)
 if(id<0)return null
 const field=n.flow(k),out=[[x,h,z]]
 let l=0
 while(id!==k&&l++<n.N){
  let next=-1,best=field[id]
  for(let j=0;j<n.deg[id];j++){
   const b=n.links[id*8+j]
   if(field[b]<best){best=field[b];next=b}
  }
  if(next<0)return null
  out.push([n.X[id],h,n.Y[id]])
  id=next
 }
 if(id!==k)return null
 out.push([n.X[id],h,n.Y[id]])
 const path=[out[0]]
 for(let i=0;i<out.length-1;){
  let j=min(out.length-1,i+13),a=out[i]
  while(j>i+1&&!n.line(a[0],a[2],out[j][0],out[j][2],r,i? -1:chair))j--
  if(distance(a,out[j])>.001)path.push(out[j])
  i=j
 }
 return path
}
E.trace=trace
function stairs(k,lane){
 const S=G.Stair1910,i=S.levels.indexOf(k),up=i<5
 if(i<0||i===5)return []
 const P=S.plan({id:lane,level:k,box:boxes[lane]}),q=up?P.up:P.down
 if(!q)return []
 // Stair1910.draw uses the last riser as the landing edge. Feet go on the
 // tread centre, including the reversed second and fourth flights.
 const v=[],Y=S.heights[i]+q.from
 function put(d,s,h,step=0){
  const [x,z]=P.point(d,s)
  v.push([x,h,z,'stairs',k,step])
 }
 for(let f=0;f<q.flights;f++){
  const sign=f%2?-1:1,side=sign*P.launch*P.center,a=q.first+(sign<0?q.run:0)
  const H=Y+f*q.steps*q.dy
  if(!f)put(a-.28,side,H)
  for(let j=0;j<q.steps;j++)put(a+sign*(j+(j+1===q.steps?.34:.5))*q.going,side,H+(j+1)*q.dy,1)
  if(f+1<q.flights){
   const e=a+sign*q.run,h=H+q.steps*q.dy
   put(e+sign*.54,side,h)
   put(e+sign*.69,0,h)
   put(e+sign*.54,-side,h)
  }else put(q.first-.29,side,H+q.steps*q.dy)
 }
 if(!up)v.reverse()
 return v
}
E.stairs=stairs
const fl=(arr,key,phase)=>arr.map(p=>[p[0],p[1],p[2],phase,key])
const length=arr=>arr.reduce((v,p,i)=>i?v+distance(arr[i-1],p):0,0)
function chain(k,lane){
 const S=G.Stair1910,i0=S.levels.indexOf(k),d=i0<5?1:-1
 const points=[],x=center(lane)
 for(let i=i0;i!==5;i+=d){
  const k=S.levels[i],h=S.heights[i],r=stairs(k,lane)
  if(!r.length)throw Error('Missing stair '+k+'/'+lane)
  if(i===i0)points.push([x,h,-47.58,'door',k],[x,h,-49.84,'door',k],[x,h,-51.54,'landing',k])
  else{
   const prev=points.at(-1)
   points.push([prev[0],h,-52.27,'landing',k],[r[0][0],h,-52.27,'landing',k])
  }
  points.push(...r)
 }
 if(i0!==5){
  const last=points.at(-1)
  points.push([last[0],0,-52.16,'landing','1F'],[x,0,-51.52,'landing','1F'],[x,0,-49.76,'door','1F'],[x,0,-47.52,'door','1F'])
 }
 return points
}
function timeline(points,speed){
 const t=new Float64Array(points.length),p=points
 for(let i=1;i<p.length;i++){
  const stair=p[i][3]==='stairs'||p[i-1][3]==='stairs'
  const d=distance(p[i-1],p[i])
  t[i]=t[i-1]+max(.0001,d/(stair?.63:speed))
 }
 return t
}
function sample(p,local){
 const a=p.pts,t=p.t
 let l=0,h=t.length-1
 while(h-l>1){let j=(l+h)>>1;if(t[j]<local)l=j;else h=j}
 const u=min(1,max(0,(local-t[l])/(t[h]-t[l]))),x=a[l],z=a[h]
 const mix=i=>x[i]+(z[i]-x[i])*u
 return {x:mix(0),y:mix(1),z:mix(2),yaw:dir(x,z),floor:z[4],state:local<0?'ready':local>=t.at(-1)?'assembly':z[3],j:h}
}
E.sample=sample
function make(sim,key){
 const S=G.Stair1910,src=sim.frames[key],n=src.nav,H=S.heights[S.levels.indexOf(key)],g=G.PEOPLE_FLOOR['1F']
 if(!g)throw Error('1F navigation not loaded')
 const ground=key==='1F'?n:G.People6Kit.nav38(g.D,'1F')
 const route={},pax=[],groups=new Map(),staff=[],ids=new Set(),fault=[]
 for(let lane of ['A','B']){
  const x=center(lane),entry=[x,H,-47.08],to=[303.4,0,27.46],id=node(ground,x,-47.08)
  const leave=trace(ground,[ground.X[id],ground.Y[id]],to)
  if(!leave)throw Error('1F exit '+lane)
  route[lane]={entry,common:[...chain(key,lane),...fl(leave,'1F','exit')],field:n.flow(node(n,x,-47.08))}
 }
 for(const a of sim.active){
  if(a.f!==src||a.role==='ghost')continue
  const id=B.key(a)
  if(ids.has(id))throw Error('duplicate '+id)
  ids.add(id)
  const lead=a.fam6?.lead||a.party29?.list?.[0]||a,ref=lead.id
  const item={id,actor:a,seq:pax.length,group:ref,chair:!!a.wheel36,staff:a.role!=='guest'}
  pax.push(item)
  if(a.role==='patrol'&&/도움|보안/.test(a.kind6||''))staff.push(item)
  if(!groups.has(ref))groups.set(ref,{ref,lead,list:[],family:!!a.fam6})
  groups.get(ref).list.push(item)
 }
 // Pair helpers in the same roster. They walk from their own positions to
 // the same lobby and are held until the assisted person can enter.
 for(const u of [...groups.values()].filter(g=>g.family||g.lead.wheel36).sort((x,y)=>Number(!!y.lead.wheel36)-Number(!!x.lead.wheel36))){
  const d=v=>hypot(u.lead.x-v.actor.x,u.lead.y-v.actor.y)
  staff.sort((a,b)=>d(a)-d(b))
  const v=staff.shift()
  if(v){groups.delete(v.group);v.group=u.ref;v.escort=u.lead.id;u.list.push(v);u.escort=v.id}
 }
 const order=[]
 for(const u of groups.values()){
  const a=u.lead,k=node(n,a.x,a.y)
  u.lane=route.A.field[k]<=route.B.field[k]?'A':'B'
  u.list.sort((x,y)=>Number(y.actor===a)-Number(x.actor===a))
  u.minArrival=0
  const T=route[u.lane],speed=u.family||a.wheel36?1.04:1.23
  for(const p of u.list){
   const q=p.actor,approach=trace(n,[q.x,q.y],T.entry,q.chair,p.chair?.37:.26)
   if(!approach){fault.push(p.id);continue}
   p.lane=u.lane
   p.approach=fl(approach,key,'approach')
   p.duration=length(approach)/speed
   u.minArrival=max(u.minArrival,p.duration+1.7)
  }
  u.list.sort((a,b)=>Number(!!a.escort)-Number(!!b.escort)||a.duration-b.duration);u.speed=speed;order.push(u)
 }
 order.sort((a,b)=>a.minArrival-b.minArrival||a.ref-b.ref)
 // Clear standing people in the walking corridor before the next group.
 // Dependencies use actual footprints rather than placing all guests on one point.
 const need=new Map(order.map(u=>[u,new Set()]))
 for(const u of order)for(const p of u.list){
  const q=p.approach
  if(!q)continue
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[2]-a[2]
   for(const o of pax){
    if(o.group===u.ref)continue
    const x=o.actor.x-a[0],z=o.actor.y-a[2]
    if(abs(x)>4.9||abs(z)>4.9)continue
    const t=min(1,max(0,(x*dx+z*dz)/(dx*dx+dz*dz)))
    if(hypot(x-dx*t,z-dz*t)<.535)need.get(u).add(groups.get(o.group))
   }
  }
 }
 const sorted=[],done=new Set(),busy=new Set()
 function before(u){
  if(!u||done.has(u)||busy.has(u))return
  busy.add(u)
  for(const v of need.get(u))before(v)
  sorted.push(u);busy.delete(u);done.add(u)
 }
 order.forEach(before)
 const gate={A:0,B:0},exit=[],guide={}
 let idx=0
 for(const u of sorted){
  const lane=u.lane,r=route[lane]
  const commonTime=timeline(r.common,1.2).at(-1)
  let enter=max(gate[lane],u.minArrival)
  for(const v of need.get(u))if(v?.lastStart)enter=max(enter,v.lastStart+u.minArrival+.1)
  const gap=u.family ? 1.32 : 1.42,block=gap*u.list.length+(u.family ? .10 : 0)
  if(idx%17+u.list.length>17)idx+=17-idx%17
  // Both stair lines converge inside the entrance. Reserve a complete party
  // in a single interval and do not queue anyone on a stair tread.
  for(const q of exit)if(enter+commonTime<q[1]&&enter+commonTime+block>q[0])enter=q[1]-commonTime
  exit.push([enter+commonTime,enter+commonTime+block]);exit.sort((a,b)=>a[0]-b[0])
  for(const p of u.list){
   if(!p.approach)continue
   const a=p.actor,seat=idx++,column=seat%17,row=seat/17|0
   const place=[296.2+column*.90,0,47.5-row*1.06,'assemblyWalk','1F']
   const pts=[...p.approach,...r.common,[303.4,0,31.84,'exit','1F'],[place[0],0,34,'assemblyWalk','1F'],place]
   const t=timeline(pts,1.2),at=p.approach.length-1
   for(let j=0;j<=at;j++)t[j]*=1.2/u.speed
   const off=t[at]-timeline(p.approach,1.2).at(-1)
   for(let j=at+1;j<t.length;j++)t[j]+=off
   const start=enter-t[at]
   const avatar={...a,f:a.f,x:a.x,y:a.y,rx:a.x,ry:a.y,px:a.x,py:a.y,ra:a.ra||0,a:a.a||0,pose:10,walk:0,chair:-1,goal:null,state:'stroll',ride6:null,act7:null,reach6:null,s:null,act:null,station:null,pair:null,sit4:0,target:null,foot:null,four:null,motion4:null,actor4:null,party29:null,fam6:null,chair6:null,hand7:null,tray:false,carry6:[],look29:null,pose38:true}
   Object.assign(p,{start,enter,pts,t,avatar,finish:start+t.at(-1),place,at,assisted:!!u.escort})
   if(p.staff&&!p.escort&&!guide[lane])guide[lane]=p.id
   u.lastStart=max(u.lastStart||0,start);enter+=gap
  }
  gate[lane]=enter+(u.family ? .10 : 0)
 }
 let clock=0
 function seek(t){
  clock=max(0,t)
  for(const p of pax){
   if(!p.pts)continue
   const v=sample(p,clock-p.start),a=p.avatar,prev=p.v
   const dt=clock-(p.last??clock)
   const moving=v.state!=='ready'&&v.state!=='assembly'
   a.px=a.x;a.py=a.y;a.x=v.x;a.y=v.z;a.a=moving?v.yaw:prev?.yaw??a.a
   a.speed=1.26;a.goal=moving?[v.x+sin(v.yaw),v.z+cos(v.yaw),v.yaw,-1]:null
   if(dt>0&&dt<.26&&G.People6Kit?.updateMotion)G.People6Kit.updateMotion(a,v.x,v.z,dt,1,clock)
   else{a.walk=moving?.88:0;a.ra=a.a}
   a.rx=a.x;a.ry=a.y
   if(p.chair){a.pose=11;a.sit4=1}
   if(p.escort)a.pose=15
   p.last=clock;p.v=v
  }
 }
 function report(){
  const by={},missing=[]
  for(const p of pax){const state=p.v?.state||'no-route';by[state]=(by[state]||0)+1;if(state!=='assembly')missing.push(p.id)}
  return {total:pax.length,t:clock,by,missing,all:pax.length>0&&!missing.length,fault}
 }
 seek(0)
 return {key,pax,guide,route,groups,report,seek,step(dt){if(dt>0&&isFinite(dt))seek(clock+dt)},get time(){return clock},people:new Map(pax.map(p=>[p.id,p]))}
}
E.make=make
E.start=(sim=B.sim(),key=G.People6?.live?.key)=>{
 if(E.run)return E.run
 if(!sim||!key||!sim.frames[key]||!G.Stair1910)return false
 const d=make(sim,key)
 E.run=B.evac=d;A.drill=true
 E.log('alarm',{key,roster:d.pax.length});return d
}
B.startDrill=sim=>E.start(sim)
B.wrap(A,'endDrill',(old,...args)=>{E.run=null;E.clean?.();return old(...args)})
E.advance=(dt,live)=>{
 if(A.drill&&!E.run&&live?.on)E.start(live.sim,live.key)
 if(!E.run)return false
 E.run.step(dt)
 return true
}
})(globalThis)
