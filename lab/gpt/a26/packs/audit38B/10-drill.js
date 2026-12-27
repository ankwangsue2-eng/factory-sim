/* The same cast moves in an isolated drill. Keep the trading simulation parked
   so the pre-drill reservations can be resumed. No check-in by timer. */
;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {abs,sin,cos,atan2,min,max,hypot,floor,PI}=Math
const lobby=[[[281.16,-47.04],[279.48,-43.68],[278.92,-41.16],[279.48,-20.44],[279.48,7],[285.92,12.6],[295.72,18.2],[302.44,26.04],[303.28,27.44]],[[318.68,-47.04],[320.36,-44.24],[320.92,-42],[320.92,-28.56],[320.64,-28],[320.36,7],[313.92,12.6],[304.4,17.92],[303.28,23.8],[303.28,27.44]]]
function field(f,x,z){
 const n=f.nav,q=C.near(f,x,z,12,.292)
 if(!q)return
 const m=n.nearest(q[0],q[1],.65),back=new Int32Array(n.N).fill(-1),dist=new Float32Array(n.N).fill(Infinity)
 if(m<0)return
 const fifo=new Int32Array(n.N)
 let l=0,h=0;fifo[h++]=m;back[m]=m;dist[m]=0
 while(l<h){
  const k=fifo[l++]
  for(let j=8*k;j<8*k+n.deg[k];j++){
   const u=n.links[j]
   if(back[u]!==-1)continue
   back[u]=k;fifo[h++]=u;dist[u]=dist[k]+hypot(n.X[u]-n.X[k],n.Y[u]-n.Y[k])
  }
 }
 return {m,back,dist,q}
}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function moveToward(a,b,r){
 const k=min(1,r/(dist(a,b)||1))
 return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]
}
function path(p,run,lane){
 const a=p.actor,f=a.f,n=f.nav,v=run[lane],S=G.Stair1910,h=S.heights[S.levels.indexOf(f.key)],L=lane?'B':'A'
 if(!v||!Number.isFinite(h)||p.node<0||v.back[p.node]<0)return
 const route=[],add=(target,phase,k=f.key,to=k)=>{const prev=route.at(-1);if(!prev||dist(prev.target,target)>.001)route.push({target,phase,k,to})}
 let pts=[]
 for(let i=p.node;;i=v.back[i]){
  pts.push([n.X[i],n.Y[i]])
  if(i===v.m)break
 }
 add([pts[0][0],h,pts[0][1]],'approach')
 for(let j=0;j<pts.length-1;){
  let t=min(pts.length-1,j+28)
  for(;t>j+1;t--)if(n.line(...pts[j],...pts[t],.253))break
  add([pts[t][0],h,pts[t][1]],'approach');j=t
 }
 p.landing=route.length
 if(f.key!=='1F'){
  const legs=B.path(f.key,L)
  if(!legs.length)return
  const entry=v.q
  add([entry[0],h,-49.45],'landing')
  for(const leg of legs){
   for(const point of leg.track)add(point,'stairs',leg.level,leg.next)
  }
  const [x]=lobby[lane][0]
  add([x,0,-49.45],'landing','1F')
  for(const [x,z]of lobby[lane])add([z>27?x+(lane?.42:-.42):x,0,z],'lobby','1F')
 }
 add([303.28+(lane?.46:-.46),0,29.5],'exit','1F')
 // Two separate walkways beyond the front doors. Fill the back spaces first.
 const side=lane?1:-1,r=p.place38
 const aisle=303.28+side*(1.45+1.2*floor(r/25))
 add([303.28+side*1.1,0,34],'exit','1F')
 add([aisle,0,37],'exit','1F')
 add([aisle,0,59.5-(r%25)*.785],'outside','1F')
 return route
}
C.drill=(sim,e)=>{
 const S=G.Stair1910
 if(!S?.plan)return e
 const runs=new Map(),count=[0,0],list=[],audit={wall:0,near:0,step:0,stalled:0,checked:0,assists:0,wait:0,pairs:0,invalid:0},helpers=sim.active.filter(a=>a.role==='patrol'&&a.kind6==='보안')
 let clock=0;const outside=[0,0],lanes=[0,0]
 for(const a of sim.active){
  const f=a.f,p=e.people.get(B.key(a))
  if(!p||!f)continue
  if(!runs.has(f))runs.set(f,f.key==='1F'?[field(f,303.28,27.44),field(f,303.28,27.44)]:[field(f,281.2,-49.45),field(f,318.8,-49.45)])
  const n=f.nav,run=runs.get(f),id=n.nearest(a.x,a.y,1.45,a.chair,a.chair>=0?.18:.25)
  let lane=+(p.group.lane==='B')
  if(!(run[lane]?.back[id]>=0))lane=1-lane
  const h=S.heights[S.levels.indexOf(f.key)]
  p.actor=a;p.node=id;p.lane=lane;p.xyz=[a.x,h,a.y];p.yaw=a.a||0
  p.help=a.wheel36?helpers.find(h=>h.f===f):null
  p.state='approach';p.next=0;p.progress=0;p.wait=0;p.rank=run[lane]?.dist[id]??Infinity
  p.family=a.fam6?.lead&&a.fam6.lead!==a?B.key(a.fam6.lead):null
  list.push(p)
 }
 list.sort((a,b)=>a.rank-b.rank||a.actor.id-b.actor.id)
 for(const p of list){
  p.place38=count[p.lane]++
  p.route=path(p,runs.get(p.actor.f),p.lane)
  if(!p.route?.length)p.state='no-route'
 }
 function tick(dt){
  clock+=dt
  for(const p of list)p.old=p.xyz
  for(const p of list){
   p.walk=false
   if(!p.arrived){
    if(!p.base38||dist(p.base38,p.xyz)>.38){p.base38=p.xyz;p.wait38=clock}
    audit.wait=max(audit.wait,clock-p.wait38)
   }
   if(!p.route||p.arrived!=null)continue
   const a=p.actor,seat=a.chair>=0
   if(clock<(seat?1.15:.15)+.055*(a.id%6)+.065*p.place38)continue
   if(p.next>=p.landing&&!p.at){
    if(a.wheel36&&!p.help){p.state='refuge';continue}
    if(a.wheel36){audit.assists++;p.escort=B.key(p.help)}
    p.at=true;p.atTime=clock
   }
   let node=p.route[p.next]
   if(node?.phase==='approach'&&p.next+1<p.landing){
    const b=p.route[p.next+1].target
    if(dist(p.xyz,node.target)<.82&&a.f.nav.line(p.xyz[0],p.xyz[2],b[0],b[2],seat&&p.next===0?.18:.253,seat&&p.next===0?a.chair:-1)&&(!seat||p.next!==0)){
     node=p.route[++p.next]
    }
   }
   if(node&&node.phase==='exit'&&!p.slot38){
    const m=outside[p.lane]++,x=303.28+(p.lane?1:-1)*(1.45+1.2*floor(m/25))
    p.route.at(-1).target=[x,0,59.5-.785*(m%25)]
    p.route.at(-2).target=[x,0,37]
    p.slot38=true
   }
   if(!p.ref38||dist(p.ref38,p.xyz)>.4){p.ref38=p.xyz;p.since38=clock}
   const queued=clock-p.since38
   if(p.next===p.landing-1&&node&&dist(p.xyz,node.target)<(queued>6?1.03:.61)&&p.route[p.next+1]?.phase==='landing'){
    p.next++;p.at=true;p.atTime=clock;node=p.route[p.next];if(a.wheel36&&p.help){audit.assists++;p.escort=B.key(p.help)}
   }
   if(!node)continue
   if(node.phase==='landing'&&p.next===p.landing&&!p.admit){
    if(clock<lanes[p.lane])continue
    const front=list.find(r=>r!==p&&r.lane===p.lane&&r.next===r.landing&&!r.admit&&r.since38+5<clock&&r.since38<p.since38)
    if(front&&dist(p.xyz,front.xyz)>.92)continue
    const prior=list.find(r=>r!==p&&r.lane===p.lane&&r.admit&&r.next<=r.landing+1&&r.xyz[2]>-49.7)
    if(prior&&clock-prior.admit<1.7)continue
    p.admit=clock;lanes[p.lane]=clock+1.2
   }
   if(node.phase==='landing'&&dist(p.xyz,node.target)<.56){
    node=p.route[++p.next]
   }
   if(node.phase==='exit'&&dist(p.xyz,node.target)<.67)node=p.route[++p.next]
   if(node.phase==='approach'&&p.next>0&&dist(p.xyz,node.target)<.685&&p.next+1<p.landing){
    const w=p.route[p.next+1].target
    if(a.f.nav.line(p.xyz[0],p.xyz[2],w[0],w[2],.253))node=p.route[++p.next]
   }
   const v=node.target,old=p.xyz,speed=(node.phase==='stairs'?(a.wheel36?.636:.898):(a.wheel36?.91:1.23))
   let pace=speed
   if(node.phase==='approach'&&p.next<p.landing){
    const target=p.place38*1.26+1.4,rest=target-clock
    if(rest>.33)pace=min(pace,max(.3,(p.rank-p.progress)/rest))
   }
   const delta=dt*pace,q=moveToward(old,v,delta)
   // Reject both the end position and any unsafe point along the step.
   let blocked=false
   const safe=q=>{
   for(const r of list){
    if(r===p||abs(q[0]-r.xyz[0])>1||abs(q[1]-r.xyz[1])>1||abs(q[2]-r.xyz[2])>1)continue
    let dx=old[0]-r.xyz[0],dy=old[1]-r.xyz[1],dz=old[2]-r.xyz[2]
    const x=q[0]-old[0],y=q[1]-old[1],z=q[2]-old[2],h=dx*dx+dy*dy+dz*dz
    const u=min(1,max(0,-(dx*x+dy*y+dz*z)/(x*x+y*y+z*z||1)))
    if((dx+u*x)**2+(dy+u*y)**2+(dz+u*z)**2<min(.505**2,h)-1e-9)return false
    if(r.old!==r.xyz){
     const ox=old[0]-r.old[0],oy=old[1]-r.old[1],oz=old[2]-r.old[2]
     const sx=q[0]-r.xyz[0]-ox,sy=q[1]-r.xyz[1]-oy,sz=q[2]-r.xyz[2]-oz
     const u=min(1,max(0,-(ox*sx+oy*sy+oz*sz)/(sx*sx+sy*sy+sz*sz||1)))
     if((ox+u*sx)**2+(oy+u*sy)**2+(oz+u*sz)**2<.2501)return false
    }
   }
   return true}
   blocked=!safe(q)
   if(blocked&&['landing','approach','exit','outside'].includes(node.phase)&&(!(p.still>1)||floor(clock*8)%3===0)){
    const yaw=atan2(v[0]-old[0],v[2]-old[2]),n=a.f.nav
    for(let ang of [.26,-.26,.56,-.56,.93,-.93,1.24,-1.24,1.48,-1.48]){
     const x=old[0]+delta*sin(yaw+ang),z=old[2]+delta*cos(yaw+ang)
     if(!safe([x,old[1],z]))continue
     if(node.phase==='approach'&&(!n.line(old[0],old[2],x,z,.252)||!n.line(x,z,v[0],v[2],.251)))continue
     if(node.phase==='landing'&&abs(x-v[0])>.99)continue
     q[0]=x;q[2]=z;blocked=false;break
    }
   }
   if(blocked){
    p.wait+=dt;p.still=(p.still||0)+dt;audit.stalled=max(p.still,audit.stalled)
    continue
   }
   const dl=dist(q,old)
   p.xyz=q;p.walk=dl>.0001;p.still=0;p.progress+=dl
   if(dl>.001)p.yaw=atan2(q[0]-old[0],q[2]-old[2])
   audit.step=max(audit.step,dl);audit.checked++
   if(node.phase==='approach'&&dl>0&&!a.f.nav.line(old[0],old[2],q[0],q[2],seat&&p.next===0?.18:.25,seat&&p.next===0?a.chair:-1))audit.wall++
   p.state=node.phase;p.floor=node.k;p.to=node.to
   if(dist(q,v)<1e-6&&node.phase!=='landing'){
    p.next++
    if(p.next===p.route.length){p.arrived=clock;p.state='assembly';p.walk=false}
   }
  }
 }
 e.members38=list;e.audit38=audit
 let acc=0
 e.step=dt=>{
  if(!(dt>0&&Number.isFinite(dt)))return
  acc+=dt
  while(acc>=.125-1e-9){
   tick(.125);acc-=.125
   const cells=new Map()
   for(const p of list){
    const [x,h,z]=p.xyz
    if(!Number.isFinite(x+h+z)){audit.invalid++;continue}
    const k=floor(x)+floor(z)*1024
    for(let u=k-1024;u<=k+1024;u+=1024)for(let j=u-1;j<=u+1;j++){
     const hits=cells.get(j);if(!hits)continue
     for(const r of hits){
      if(abs(r.xyz[1]-h)>1)continue
      const dx=p.old[0]-r.old[0],dy=p.old[1]-r.old[1],dz=p.old[2]-r.old[2],vx=x-r.xyz[0]-dx,vy=h-r.xyz[1]-dy,vz=z-r.xyz[2]-dz
      const s=max(0,min(1,-(dx*vx+dy*vy+dz*vz)/(vx*vx+vy*vy+vz*vz||1)))
      audit.pairs++
      if((dx+s*vx)**2+(dy+s*vy)**2+(dz+s*vz)**2<.2495){audit.near++;audit.first??=[p.actor.id,r.actor.id,clock,p.xyz,r.xyz]}
     }
    }
    if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)
   }
  }
 }
 e.alpha38=()=>min(1,max(0,acc*8))
 e.reportTime=()=>clock
 e.check=()=>false
 e.report=()=>{
  const by={},missing=[]
  for(const [id,p]of e.people){
   const k=p.state||'missing';by[k]=(by[k]||0)+1
   if(p.arrived==null)missing.push(id)
  }
  return {t:clock,total:e.people.size,by,missing,all:e.people.size>0&&missing.length===0,audit:{...audit}}
 }
 return e
}
const old=B.startDrill
B.startDrill=(s=B.sim())=>{
 if(B.evac?.members38&&A.drill)return B.evac
 const e=old(s)
 return e?C.drill(s,e):e
}
C.evacuating=()=>A.drill&&B.evac?.members38
C.cast=(f,t)=>{
 const actors=C.evacuating()
 if(!actors)return
 const S=G.Stair1910,h=S.heights[S.levels.indexOf(f.key)],now=B.evac.reportTime(),out=[]
 for(const p of actors){
  const [x,y,z]=p.old?C.mix(p.old,p.xyz,B.evac.alpha38()):p.xyz
  if((p.floor||p.actor.f.key)!==f.key&&p.to!==f.key)continue
  const a=p.view38??={...p.actor,actor4:null,hold6:null,hand8:null,act7:null,target:null,reach6:null,trace38:null,goal:null,task:null,pose:10,draw:null,party29:null,ride6:null,slot:null,chair:-1,carry6:[],state:'stroll',duty36:null,walk:0,turn5:0,blend:1,offer5:0,fam6:null,seatH:p.actor.seatH||.451}
  Object.assign(a,{x,rx:x,y:z,ry:z,a:p.yaw,ra:p.yaw,f,phase:(p.progress/1.18)%1,lift6:y-h,walk:+p.walk,speed:p.walk?1.08:0,sit4:p.actor.chair>=0?1-C.ease(now):0})
  out.push(a)
 }
 return out
}
})(globalThis)
