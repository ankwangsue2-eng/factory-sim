// The route table stores only lane indices whose swept areas were checked during the bake.
const named=plan.w.goals,fronts=plan.b.filter(h=>h.node!=null),eventCount={rides:0,alights:0,doors:0,trips:0,stops:0,yields:0};
let gateDraw,gateMatrix,gateColour;
function makeGates(){
 let lastG=g;g=new Batch('fold');let u=frame([0,0,0])
 u.box(.5,0,1.068,.993,.061,2.054,0xffffff,20)
 for(let i=0;i<6;i++)u.box(.105+i*.158,.009,1.063,.018,.089,1.93,0xacb5ae,20)
 for(let z of [.19,.7,1.78,1.987])u.box(.5,.008,z,.975,.091,.045,0xcacaca,20)
 u.rod(.918,0,.892,1.197,.052,0xd6b884)
 gateDraw=new T.InstancedMesh(g.geom(),paint,fronts.length*2);gateDraw.frustumCulled=false;mobileStage.add(gateDraw)
 g=lastG;gateMatrix=new T.Matrix4;gateColour=new T.Color
}
// The simulation owns the fold ratio. A replay or CPU-only run needs no scene.
// Gate sensors are indexed once. An actor needs one grid lookup, not a scan of 314 lots.
const gateCells=[],swinging=[],gateStride=80
let sensorEpoch=0
function gateCell(x,y){return floor(x*.25+4)+gateStride*floor(y*.25+4)}
for(const h of fronts){
 h.ajar=h.open?1:0
 if(h.open)continue
 const [x,y]=h.gate
 let lo=gateCell(x-2.21,y-2.21),hi=gateCell(x+2.21,y+2.21)
 for(let row=lo;row<=hi;row+=gateStride)for(let c=0;c<=hi%gateStride-lo%gateStride;c++){
  if(!gateCells[row+c])gateCells[row+c]=[]
  gateCells[row+c].push(h)
 }
}
function tickGates(dt){
 if(dt<=0)return
 sensorEpoch++
 for(const p of actors){
  if(!p.walk||p.riding||!p.pos)continue
  const x=p.pos[0],y=p.pos[1],next=gateCells[gateCell(x,y)]
  if(!next)continue
  for(const h of next){
   const dx=x-h.gate[0],dy=y-h.gate[1]
   if(dx*dx+dy*dy>=4.8841)continue
   h.nearEpoch=sensorEpoch
   if(!h.swing){swinging.push(h);h.swing=true;eventCount.doors++}
  }
 }
 for(let j=swinging.length-1;j>=0;j--){
  const h=swinging[j]
  h.ajar=cl(h.ajar+(h.nearEpoch===sensorEpoch?1:-1)*dt*1.85,0,1)
  if(!h.ajar){h.swing=false;swinging[j]=swinging[swinging.length-1];swinging.pop()}
 }
}
function moveGates(dt,visible){
 const M=gateMatrix,gate=gateDraw
 gate.count=0
 for(const h of fronts){
  if(h.ajar>.997)continue
  const [x,y,a,w]=h.gate
  if(!visible(x,y,1))continue
  const X=cos(a),Y=sin(a),W=w*.5,L=W*(1-h.ajar)
  gateColour.setHex(doorPaint[h.iron])
  for(let sign=-1;sign<=1;sign+=2){
   const tx=x+X*sign*W-Y*.083,ty=y+Y*sign*W+X*.083
   M.set(-sign*X*L,sign*Y,0,tx, -sign*Y*L,-sign*X,0,ty, 0,0,1,.035, 0,0,0,1)
   gate.setMatrixAt(gate.count,M)
   gate.setColorAt(gate.count++,gateColour)
  }
 }
 gate.instanceMatrix.needsUpdate=true;if(gate.instanceColor)gate.instanceColor.needsUpdate=true
}
// Each approach reserves a physical block until the rear axle and tail have exited.
const junctions=[[149.6,177,11.7],[185,186,6.4],[134,16,10],[214,179,6.5]].map(([x,y,r])=>({x,y,r,owner:null}))
// Match roadbed() in street.js. Pedestrians alongside a footpath should not
// hold all the signals at red. The detector follows the paint, including skew.
const zebraSensors=[[0,153.32,204,6],[1,121.22,175.2,4.25],[0,143.61,135,6]].map(([i,x,y,width])=>{
 const road=plan.streets[i].중심선,line=pointAlong(road,nearPath(road,[x,y])[0]),centre=line()
 return {centre,u:cos(line.a),v:sin(line.a),width}
})
function onZebra(z){
 const [cx,cy]=z.centre
 for(const a of actors){
  if(!a.pos||a.riding||a.busStep)continue
  const dx=a.pos[0]-cx,dy=a.pos[1]-cy
  if(abs(dx)>7.5||abs(dy)>7.5)continue
  if(abs(dx*z.u+dy*z.v)<2.23&&abs(dx*z.v-dy*z.u)<z.width+.06)return true
 }
 return false
}
function setRoute(a,ids,pos){
 if(a.zones)for(const r of a.zones)if(r.z.owner===a)r.z.owner=null
 let p=lanes[ids[0]].slice()
 for(let i=1;i<ids.length;i++)p.push(...turns.get(ids[i-1]*100+ids[i]).slice(1),...lanes[ids[i]].slice(1))
 a.p=p.filter((pt,j)=>!j||dist(pt,p[j-1])>.0002);a.len=pathLength(a.p);a.nodes=ids;
 // Reuse the surveyed line, caching segment lengths and bearings at each route change.
 a.segments=[]
 for(let j=1;j<a.p.length;j++){
  const start=a.p[j-1],end=a.p[j]
  a.segments.push({start,dx:end[0]-start[0],dy:end[1]-start[1],d:dist(start,end),bearing:angle(start,end)})
 }
 a.s=pos?nearPath(a.p,pos)[0]:-a.half-1;a.v=pos?a.speed:0;a.stop=null
 if(a.kind===3){
  let i=ids[0]===6?0:1,bay=nodes[named['BS'+(i+1)]],r=nearPath(a.p,bay)[0]-4.48
  a.stop={n:i,s:r,served:r<a.s-.05,wait:0}
 }
 a.zones=[]
 for(let z of junctions){
  let [m,q]=nearPath(a.p,[z.x,z.y]);if(q>z.r)continue
  let from=m-z.r-a.half-1,to=m+z.r+a.half+1
  if(z.x===214){
   // 17 → 18 and 15 → 16 nearly share the apex. A queue at (222,174) leaves
   // no footpath between the two bumpers. Place the stop line *before* the
   // whole S-bend. Release only once the tail reaches the straight at x≈241.
   if(ids.includes(17))from=nearPath(a.p,[241,152.36])[0]-a.half-1
   if(ids.includes(16))to=nearPath(a.p,[239.23,149.91])[0]+a.half+1
  }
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
 for(const sensor of zebraSensors){
  let [m,q]=nearPath(a.p,sensor.centre);if(q>sensor.width+.58)continue
  const stop=m-3.62-a.half
  a.walkWays.push({sensor,stop})
  // A queue must end before the stripes. A bus rear left over a crossing can block both pedestrians and the next vehicle.
  for(let r of a.zones)if(r.from>stop&&r.from<stop+2*a.half+5.86)r.from=stop-.36
 }
 a.signals=[]
 for(let [x,y,axis] of [[149.9,177.3,0],[153.32,204,1],[143.61,135,1],[121.22,175.2,2],[185,186,3]]){
  let [l,q]=nearPath(a.p,[x,y]);if(q>9.65)continue
  let ang=pointAlong(a.p,l-12).a
  a.signals.push([l-a.half-(axis===0?11:axis===3?6:3.62),axis,abs(cos(ang))>.66])
 }
}
const carSampleL=[0,0],carSampleR=[0,0],carCandidate=[0,0,.065]
function sampleRoute(a,s,out){
 const list=a.segments
 let n=0
 while(n+1<list.length&&s>list[n].d){s-=list[n].d;n++}
 const k=list[n]
 if(out){const t=s/k.d;out[0]=k.start[0]+t*k.dx;out[1]=k.start[1]+t*k.dy}
 return k.bearing
}
function sampleCar(a,s,pt){
 sampleRoute(a,s,pt)
 sampleRoute(a,s-a.half*.7,carSampleL);sampleRoute(a,s+a.half*.7,carSampleR)
 return angle(carSampleL,carSampleR)
}
function placeCar(a,s){
 const p=[0,0,.065],d=sampleCar(a,s,p)
 return [p,d]
}
function carTouch(p,d,a,b,extra=0){
 if(!b.pos)return false
 const x=b.pos[0]-p[0],y=b.pos[1]-p[1]
 if(abs(x)>13||abs(y)>13)return false
 const u=abs(cos(d-b.dir)),v=abs(sin(d-b.dir))
 const x1=cos(d),y1=sin(d),x2=cos(b.dir),y2=sin(b.dir)
 return abs(x1*x+y1*y)<=a.half+b.half*u+b.hw*v+extra &&
  abs(y1*x-x1*y)<=a.hw+b.hw*u+b.half*v+extra &&
  abs(x2*x+y2*y)<=b.half+a.half*u+a.hw*v+extra &&
  abs(y2*x-x2*y)<=b.hw+a.hw*u+a.half*v+extra
}
function holdsJunction(a){
 for(const r of a.zones)if(r.z.owner===a&&a.s>=r.from&&a.s<=r.to)return true
 return false
}
function approachOpen(b,r,t){
 for(const l of b.signals){
  const axis=l[1]
  if((axis!==0&&axis!==3)||l[0]<r.from-8||l[0]>r.to)continue
  const phase=(t+(axis===3?13:0))%34
  if(l[2]?phase<17||phase>=30:phase>=13)return false
 }
 return true
}
function firstInLane(b){
 const u=cos(b.dir),v=sin(b.dir)
 for(const c of traffic){
  if(c===b||!c.pos)continue
  const dx=c.pos[0]-b.pos[0],dy=c.pos[1]-b.pos[1],ahead=dx*u+dy*v
  if(ahead>0&&ahead<b.half+c.half+4.1&&abs(dx*v-dy*u)<b.hw+c.hw+.11&&cos(b.dir-c.dir)>.53)return false
 }
 return true
}
// Zero-duration refreshes must not consume randomness or award a portal.
function moveCar(a,dt,t){
 if(dt<=0)return
 if(a.s>a.len+a.half+.18){
  let opts=plan.routes.filter(r=>a.kind===3?(r[0]===6||r[0]===9)&&r[0]!==a.nodes[0]:r[0]!==6&&r[0]!==9&&r[0]!==a.nodes[0])
  // Do not send a second vehicle onto the one-lane market road until the exit is clear.
  if(traffic.some(b=>b!==a&&b.nodes.includes(21)&&b.s<b.len-b.half))opts=opts.filter(r=>!r.includes(21))
  let free=opts.filter(r=>!traffic.some(b=>a!==b&&b.nodes[0]===r[0]&&b.s<24))
  if(!free.length)return
  a.journeys++;setRoute(a,pick(free));[a.pos,a.dir]=placeCar(a,a.s)
 }
 let p=a.pos,d=a.dir,u=cos(d),v=sin(d),speed=a.speed,gap=1e4
 if(cos(d-sampleRoute(a,a.s+6))<.975)speed*=.61
 // Yield to a pedestrian who has reached the crossing before the front bumper enters it.
 for(const {sensor,stop} of a.walkWays)if(a.s<=stop&&a.s>stop-22&&onZebra(sensor))gap=min(gap,stop-a.s)
 for(let [l,axis,east]of a.signals){
  let q=l-a.s
  if(q<-.001||q>23)continue
  let time=(t+(axis===3?13:0))%34
  let green=axis===0||axis===3?(east?time>=17&&time<30:time<13):(axis===1?time<16:time>16.5&&time<32)
  if(!green&&q<.03&&a.lightWait!==l){a.lightWait=l;actLog.redStops++}
  if(!green&&!holdsJunction(a))gap=min(gap,max(0,q))
 }
 for(let entry of a.zones){
  let {z,from,to}=entry
  if(a.s>to||z.owner&&z.owner!==a&&(z.owner.s>z.owner.len+z.owner.half||!z.owner.zones.some(r=>r.z===z&&z.owner.s<r.to))){
   if(z.owner===a||a.s<to)z.owner=null
  }
  if(a.s>to||a.s<from-18||z.owner===a)continue
  let next=from-a.s
  let red=!approachOpen(a,entry,t)
  if(next<2.2){
   entry.queued=min(t,entry.queued)
   if(!z.owner&&!red&&firstInLane(a)){
    // When several directions have green, give the first qualified arrival its turn.
    let winner=a,since=entry.queued
    for(let b of traffic)if(b!==a)for(let r of b.zones){
     if(r.z===z&&r.queued<since&&b.s<r.from+.1&&firstInLane(b)&&approachOpen(b,r,t)){winner=b;since=r.queued}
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
  if(l>0&&l<17&&abs(c)<.72&&r<b.half+1.84&&l>a.half*.6&&!holdsJunction(a))gap=min(gap,max(0,l-a.half-b.hw-.73))
 }
 for(let b of actors)if(b.pos&&!b.riding&&!b.busStep){
  let x=b.pos[0]-p[0],y=b.pos[1]-p[1],l=x*u+y*v
  if(l>0&&l<21&&abs(v*x-u*y)<a.hw+.464)gap=min(gap,max(0,l-a.half-.85))
 }
 let vel=min(speed,sqrt(5.83*gap));a.v=cl(vel,max(0,a.v-dt*6),a.v+dt*2.76)
 if(gap===0){a.v=0;return}
 let ns=a.s+min(gap,a.v*dt),q=carCandidate,dd=sampleCar(a,ns,q)
 for(const b of traffic)if(a!==b&&carTouch(q,dd,a,b,.075)){a.v=0;eventCount.yields++;return}
 for(const b of actors)if(b.pos&&!b.riding&&!b.busStep&&inHull(b.pos,a,q,dd,.349)&&
   (!inHull(b.pos,a,p,d,.349)||dist(q,b.pos)<dist(p,b.pos))){
   a.v=0;eventCount.yields++;return
 }
 a.s=ns;a.pos[0]=q[0];a.pos[1]=q[1];a.dir=dd;if(gap<.001)a.v=0
}
function drawCar(a){
 a.mesh.position.set(a.pos[0],a.pos[1],a.pos[2]);a.mesh.rotation.z=a.dir
}
function inHull(p,a,c,angle,r=.396){
 let x=p[0]-c[0],y=p[1]-c[1],u=cos(angle),v=sin(angle)
 if(abs(x)>8||abs(y)>8)return false
 return abs(x*u+y*v)<a.half+r&&abs(y*u-x*v)<a.hw+r
}
// The middle-door landing is a short-lived pedestrian portal. Keep a
// clear step on the pavement until the alighting rider has reached it.
const kerbLocks=[null,null]
function trafficCheck(p){
 for(const kerb of kerbLocks)if(kerb&&abs(kerb[0]-p[0])<.48&&dist(kerb,p)<.48)return false
 for(let b of traffic)if(b.pos&&inHull(p,b,b.pos,b.dir,.37))return false
 return true
}
