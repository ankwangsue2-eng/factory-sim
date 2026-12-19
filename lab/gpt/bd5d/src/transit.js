// The route table stores only lane indices whose swept areas were checked during the bake.
const named=plan.w.goals,fronts=plan.b.filter(h=>h.node!=null),eventCount={rides:0,alights:0,doors:0,trips:0,stops:0,yields:0};
let gateDraw,barrierClock=0;
function makeGates(){
 let lastG=g;g=new Batch('fold');let u=frame([0,0,0])
 u.box(.5,0,1.068,.993,.061,2.054,0xffffff,20)
 for(let i=0;i<6;i++)u.box(.105+i*.158,.009,1.063,.018,.089,1.93,0xacb5ae,20)
 for(let z of [.19,.7,1.78,1.987])u.box(.5,.008,z,.975,.091,.045,0xcacaca,20)
 u.rod(.918,0,.892,1.197,.052,0xd6b884)
 gateDraw=new T.InstancedMesh(g.geom(),paint,fronts.length*2);gateDraw.frustumCulled=false;mobileStage.add(gateDraw)
 g=lastG;for(let h of fronts)h.ajar=h.open
}
function moveGates(dt,visible){
 let M=new T.Matrix4,gate=gateDraw;gate.count=0
 for(let h of fronts){
  if(h.open)continue
  let [x,y,a,w]=h.gate,seen=visible(x,y,1),open=false;
  if(!seen&&h.ajar===0&&actors.every(p=>!p.walk||!p.pos||abs(x-p.pos[0])>2.21))continue
  for(let p of actors)if(p.pos&&p.walk&&!p.riding&&Math.abs(x-p.pos[0])<2.21&&dist(h.gate,p.pos)<2.21){open=true;break}
  if(!h.ajar&&open)eventCount.doors++
  h.ajar=cl(h.ajar+(open?1:-1)*dt*1.85,0,1)
  if(!seen||h.ajar>.997)continue
  let f=gateFrame(h),c=new T.Color(doorPaint[h.iron])
  for(let sign of [-1,1]){
   gate.setMatrixAt(gate.count,M.makeRotationZ(a+(sign>0?PI:0)).scale(V(w*.5*(1-h.ajar),1,1)).setPosition(...f(sign*w*.5,-.083,.035)))
   gate.setColorAt(gate.count++,c)
  }
 }
 gate.instanceMatrix.needsUpdate=true;if(gate.instanceColor)gate.instanceColor.needsUpdate=true
}
const junctions=[[149.6,177,11.7],[185,186,6.4],[134,16,10],[214,179,6.5]].map(([x,y,r])=>({x,y,r,owner:null}))
function setRoute(a,ids,pos){
 let p=lanes[ids[0]].slice()
 for(let i=1;i<ids.length;i++)p.push(...turns.get(ids[i-1]*100+ids[i]).slice(1),...lanes[ids[i]].slice(1))
 a.p=p.filter((pt,j)=>!j||dist(pt,p[j-1])>.0002);a.len=pathLength(a.p);a.nodes=ids;
 a.s=pos?nearPath(a.p,pos)[0]:-a.half-1;a.v=pos?a.speed:0;a.stop=null
 if(a.kind===3){
  let i=ids[0]===6?0:1,bay=nodes[named['BS'+(i+1)]],r=nearPath(a.p,bay)[0]-4.48
  a.stop={n:i,s:r,served:r<a.s-.05,wait:0}
 }
 a.zones=[]
 for(let z of junctions){
  let [m,q]=nearPath(a.p,[z.x,z.y]);if(q>z.r)continue
  let from=m-z.r-a.half-1,to=m+z.r+a.half+1
  if(z.x===149.6){
   // Measure a single entry on the approach lane, independent of how early its route will turn.
   let [x,y]=pointAlong(a.p,m-20)()
   let gate=x>161?[164,188.3]:x<138?[135,172.8]:y<177?[148,162]:[151,192]
   let n=nearPath(a.p,gate)[0]
   if(n<m&&m-n<28)from=n-a.half-.83
  }
  a.zones.push({z,from,to,queued:Infinity});if(a.s>from+.04&&a.s<to&&!z.owner)z.owner=a
 }
 a.walkWays=[]
 for(let [cx,cy,east] of [[154,204,0],[121,172,1],[144,135,0]]){
  let [m,q]=nearPath(a.p,[cx,cy]);if(q>9.38)continue
  let stop=m-2.64-a.half
  a.walkWays.push({cx,cy,east,stop})
  // A queue must end before the stripes. A bus rear left over a crossing can block both pedestrians and the next vehicle.
  for(let r of a.zones)if(r.from>stop&&r.from<stop+2*a.half+5.86)r.from=stop-.36
 }
 a.signals=[]
 for(let [x,y,axis] of [[149.9,177.3,0],[153.32,204,1],[143.61,135,1],[121.22,175.2,2],[185,186,3]]){
  let [l,q]=nearPath(a.p,[x,y]);if(q>9.65)continue
  let ang=pointAlong(a.p,l-12).a
  a.signals.push([l-a.half-(axis===0?11:axis===3?6:3.12),axis,abs(cos(ang))>.66])
 }
}
function placeCar(a,s){
 let p=pointAlong(a.p,s)(0,0,.065),x=pointAlong(a.p,s-a.half*.7)(),y=pointAlong(a.p,s+a.half*.7)()
 return [p,angle(x,y)]
}
function carTouch(p,d,a,b,extra=0){
 if(!b.pos)return false
 let x=b.pos[0]-p[0],y=b.pos[1]-p[1]
 if(abs(x)>13||abs(y)>13)return false
 let u=abs(cos(d-b.dir)),v=abs(sin(d-b.dir))
 for(let [r,q,z]of [[d,a,b],[b.dir,b,a]]){
  if(abs(cos(r)*x+sin(r)*y)>q.half+z.half*u+z.hw*v+extra)return false
  if(abs(sin(r)*x-cos(r)*y)>q.hw+z.hw*u+z.half*v+extra)return false
 }
 return true
}
function moveCar(a,dt,t){
 if(a.s>a.len+a.half+.18){
  let opts=plan.routes.filter(r=>a.kind===3?(r[0]===6||r[0]===9)&&r[0]!==a.nodes[0]:r[0]!==6&&r[0]!==9&&r[0]!==a.nodes[0])
  // Do not send a second vehicle onto the one-lane market road until the exit is clear.
  if(traffic.some(b=>b!==a&&b.nodes.includes(21)&&b.s<b.len-b.half))opts=opts.filter(r=>!r.includes(21))
  let free=opts.filter(r=>!traffic.some(b=>a!==b&&b.nodes[0]===r[0]&&b.s<24))
  if(!free.length)return
  a.journeys++;setRoute(a,pick(free));[a.pos,a.dir]=placeCar(a,a.s)
 }
 let [p,d]=placeCar(a,a.s),u=cos(d),v=sin(d),speed=a.speed,gap=1e4
 if(cos(d-pointAlong(a.p,a.s+6).a)<.975)speed*=.61
 // Yield to a pedestrian who has reached the crossing before the front bumper enters it.
 for(let {cx,cy,east,stop} of a.walkWays)if(a.s<=stop&&a.s>stop-22){
  if(actors.some(b=>b.walk&&!b.riding&&!b.busStep&&b.pos&&
    abs(b.pos[0]-cx)<(east?2.24:6.64)&&abs(b.pos[1]-cy)<(east?6.83:2.13)))
   gap=min(gap,stop-a.s)
 }
 for(let [l,axis,east]of a.signals){
  let q=l-a.s
  if(q<-.001||q>23)continue
  let time=(t+(axis===3?13:0))%34
  let green=axis===0||axis===3?(east?time>=17&&time<30:time<13):(axis===1?time<16:time>16.5&&time<32)
  if(!green&&q<.03&&a.lightWait!==l){a.lightWait=l;actLog.redStops++}
  if(!green&&!a.zones.some(r=>r.z.owner===a&&a.s>=r.from&&a.s<r.to))gap=min(gap,max(0,q))
 }
 for(let entry of a.zones){
  let {z,from,to}=entry
  if(a.s>to||z.owner&&z.owner!==a&&(z.owner.s>z.owner.len+z.owner.half||!z.owner.zones.some(r=>r.z===z&&z.owner.s<r.to))){
   if(z.owner===a||a.s<to)z.owner=null
  }
  if(a.s>to||a.s<from-18||z.owner===a)continue
  let next=from-a.s
  const green=(b,r)=>!b.signals.some(([m,axis,east])=>{
   if(![0,3].includes(axis)||m<r.from-8||m>r.to)return false
   let phase=(t+(axis===3?13:0))%34;return east?phase<17||phase>=30:phase>=13
  })
  let red=!green(a,entry)
  const firstInLane=b=>!traffic.some(c=>{
   if(c===b||!c.pos)return false
   let dx=c.pos[0]-b.pos[0],dy=c.pos[1]-b.pos[1],ahead=dx*cos(b.dir)+dy*sin(b.dir)
   return ahead>0&&ahead<b.half+c.half+4.1&&abs(dx*sin(b.dir)-dy*cos(b.dir))<b.hw+c.hw+.11&&cos(b.dir-c.dir)>.53
  })
  if(next<2.2){
   entry.queued=min(t,entry.queued)
   if(!z.owner&&!red&&firstInLane(a)){
    // When several directions have green, give the first qualified arrival its turn.
    let winner=a,since=entry.queued
    for(let b of traffic)if(b!==a)for(let r of b.zones){
     if(r.z===z&&r.queued<since&&b.s<r.from+.1&&firstInLane(b)&&green(b,r)){winner=b;since=r.queued}
    }
    z.owner=winner
   }
  }
  if(z.owner!==a&&(red||z.owner||next<2.2))gap=min(gap,max(0,next))
 }
 if(a.stop&&!a.stop.served){
  let b=a.stop
  if(b.s-a.s<.008){
   if(!b.wait)eventCount.stops++
   b.wait+=dt
   if(b.wait>=6){b.served=true}else gap=0
  }else gap=min(gap,b.s-a.s)
 }
 for(let b of traffic)if(a!==b&&b.pos){
  let x=b.pos[0]-p[0],y=b.pos[1]-p[1],l=x*u+y*v,r=abs(v*x-u*y),c=cos(b.dir-d)
  if(l>0&&l<24&&r<a.hw+b.hw+.12&&c>.4)gap=min(gap,max(0,l-a.half-b.half-1.15))
  if(l>0&&l<17&&abs(c)<.72&&r<b.half+1.84&&l>a.half*.6&&!a.zones.some(r=>r.z.owner===a&&a.s>=r.from&&a.s<r.to))gap=min(gap,max(0,l-a.half-b.hw-.73))
 }
 for(let b of actors)if(b.pos&&!b.riding&&!b.busStep){
  let x=b.pos[0]-p[0],y=b.pos[1]-p[1],l=x*u+y*v
  if(l>0&&l<21&&abs(v*x-u*y)<a.hw+.464)gap=min(gap,max(0,l-a.half-.85))
 }
 let vel=min(speed,sqrt(5.83*gap));a.v=cl(vel,max(0,a.v-dt*6),a.v+dt*2.76)
 let ns=a.s+min(gap,a.v*dt),[q,dd]=placeCar(a,ns)
 if(traffic.some(b=>a!==b&&carTouch(q,dd,a,b,.075))||actors.some(b=>b.pos&&!b.riding&&!b.busStep&&inHull(b.pos,a,q,dd,.349)&&(!inHull(b.pos,a,p,d,.349)||dist(q,b.pos)<dist(p,b.pos)))){a.v=0;eventCount.yields++}
 else{a.s=ns;a.pos=q;a.dir=dd;if(gap<.001)a.v=0}
 a.mesh.position.set(...a.pos);a.mesh.rotation.z=a.dir
}
function inHull(p,a,c,angle,r=.396){
 let x=p[0]-c[0],y=p[1]-c[1],u=cos(angle),v=sin(angle)
 if(abs(x)>8||abs(y)>8)return false
 return abs(x*u+y*v)<a.half+r&&abs(y*u-x*v)<a.hw+r
}
function trafficCheck(p){
 for(let b of traffic)if(b.pos&&inHull(p,b,b.pos,b.dir,.37))return false
 return true
}
