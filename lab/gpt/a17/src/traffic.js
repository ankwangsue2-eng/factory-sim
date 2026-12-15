// South boulevard. Distances are metres, speeds m/s, signal times seconds.
function buildTraffic(){
 const crossings=[238.75,300,370.9], north=75.5, south=103.5
 const left=214,right=401,loop=right-left // recycle beyond both ends of the road
 const half=2.2,halfWidth=1.07,line=4.5,stripe=2.25,brake=3.55
 const phases=['go','amber','allred','walk','allred'],duration=[24,4,1.5,25,1.5]
 const cars=[],walkers=[]
 let stage=3,time=15.5,round=0,seed=5783
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function forward(d){return d<0?d+loop:d}
 function fade(x){return Math.max(0,Math.min(1,(x-218)/3,(397-x)/3))}
 function followSpeed(gap,leaderSpeed,headway){
  const v=brake*headway
  return Math.sqrt(v*v+leaderSpeed*leaderSpeed+2*brake*Math.max(0,gap))-v
 }

 // Store lane order once. The virtual loop has no lane changes or overtaking.
 const queues=[[2,3,2],[2,2,3],[3,3,1],[1,3,3],[2,3,2],[3,2,2],[1,3,3],[3,3,1]]
 for(let lane=0;lane<8;lane++){
  const dir=lane<4?-1:1,z=north+3.25*(lane+.5)+(lane>=4?2:0),first=cars.length
  for(let j=0;j<3;j++){
   const k=dir>0?j:2-j,count=queues[lane][k]
   let offset=line+half+.51+rand()*.83
   const group=[]
   for(let i=0;i<count;i++){
    const rest=1.5+rand()*.94
    if(i)offset+=2*half+rest
    // Begin with a few trailing cars still approaching a waiting queue.
    const approach=(j>0&&i>0&&i===count-1&&(lane+j)%3!==0)?9+rand()*19:0
    const x=crossings[k]-dir*(offset+approach)
    const accel=1.85+rand()*.85,cruise=10.4+rand()*3.1,headway=.94+rand()*.34
    const speed=Math.min(cruise,followSpeed(approach,0,headway))
    group.push({x,z,dir,lane,dist:0,speed,alpha:fade(x),rest,hold:approach,
     accel,cruise,headway,setback:.51+rand()*.83,delay:0})
   }
   cars.push(...group.reverse())
  }
  for(let i=first;i<cars.length;i++)cars[i].lead=i+1===cars.length?first:i+1
 }

 // On amber, commit only vehicles that can no longer stop comfortably.
 // A committed driver must clear the current crossing and stop at the next.
 function change(){
  stage=(stage+1)%phases.length
  time=0
  if(stage===0){
   round++
   for(const c of cars){c.hold=Infinity;c.delay=.3+.56*rand()}
  }
  if(stage===1){
   for(const c of cars){
    const braking=c.speed*c.speed/(2*3.2)+.23*c.speed
    let stop=Infinity
    for(const x of crossings){
     let d=forward((x-c.x)*c.dir-line-half-c.setback)
     if(d<braking)d+=loop
     stop=Math.min(stop,d)
    }
    c.hold=c.dist+stop
   }
  }
 }
 function drive(dt){
  // Determine speeds before moving any car. Account for the leader's
  // stopping distance and preserve a time gap as both cars gather speed.
  for(const c of cars){
   const ahead=cars[c.lead]
   const gap=forward((ahead.x-c.x)*c.dir)-2*half-c.rest
   const follow=followSpeed(gap,ahead.speed,c.headway)
   const remaining=c.hold-c.dist
   const h=brake*dt*.5
   const signal=Math.sqrt(Math.max(0,h*h+2*brake*remaining-2*h*c.speed))-h
   const next=Math.min(c.cruise,c.speed+c.accel*dt,follow,signal)
   c.delay=Math.max(0,c.delay-dt)
   const requested=c.delay>0||next<.002?0:next
   c.next=Math.max(c.speed-brake*dt,requested)
   c.step=Math.max(0,Math.min(gap,remaining,(c.speed+c.next)*dt*.5))
  }
  for(const c of cars){
   c.speed=c.next
   c.dist+=c.step
   c.x+=c.dir*c.step
   if(c.x>right)c.x-=loop
   if(c.x<left)c.x+=loop
   c.alpha=fade(c.x)
  }
 }

 // Each file keeps its lateral space. Pairs set out at different times and
 // reverse their order after turning on the opposite sidewalk.
 for(let k=0;k<3;k++)for(let file=0;file<5;file++){
  const n=k===1||file===1||file===3?2:1
  const start=file<2||(k===1&&file===2)?1:-1
  const x=crossings[k]+(file-2)*.835,spacing=1.01+rand()*.1
  const length=south-north+1.86+(n-1)*spacing
  const lag=.15+rand()*2.23,step=.72+rand()*.65
  const travel=duration[3]-lag-step*(n-1)-.55
  const pace=Math.max(1.39+rand()*.35,length/(travel-.64))
  for(let i=0;i<n;i++){
   const lo=north-.93-i*spacing,hi=lo+length
   walkers.push({k,x:x+(rand()-.5)*.13,lo,hi,start,pace,
    lagUp:lag+step*i,lagDown:lag+step*(n-1-i)})
  }
 }
 function walk(){
  const elapsed=stage<3?0:stage===3?time:duration[3]+time,ease=.64
  for(const p of walkers){
   const sign=round%2?-p.start:p.start
   const t=elapsed-(sign>0?p.lagUp:p.lagDown)
   const length=p.hi-p.lo,end=length/p.pace+ease
   const u=Math.max(0,Math.min(t,end)),tail=end-u
   const d=u<ease?p.pace*u*u/(2*ease):tail<ease?
    length-p.pace*tail*tail/(2*ease):p.pace*(u-ease*.5)
   p.dist=round*length+d
   p.speed=p.pace*Math.min(1,u/ease,tail/ease)
   p.z=sign>0?p.lo+d:p.hi-d
   const ramp=p.z<north?north-p.z:p.z-south
   p.y=.15*Math.min(1,Math.max(0,ramp/1.35))+(p.z<north?.14*Math.max(0,(ramp-1.35)/1.15):0)
   const turn=Math.max(0,Math.min(1,(t-end-.12)/.93))
   p.yaw=(sign>0?0:Math.PI)+Math.PI*turn*turn*(3-2*turn)
   p.dir=turn>.5?-sign:sign
  }
 }
 walk()
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  while(dt>1e-10){
   const h=Math.min(dt,1/30,duration[stage]-time)
   drive(h)
   time+=h
   dt-=h
   if(time>=duration[stage]-1e-10)change()
  }
  walk()
 }

 function audit(){
  const sim=buildTraffic(),errors=new Set(),seen=new Set(),step=1/30
  const cycles=2,seconds=cycles*duration.reduce((a,b)=>a+b,0)
  const passed=[0,0,0],stopped=[0,0,0],byLane=Array(8).fill(0)
  const lastZ=sim.walkers.map(p=>p.z),lastSpeed=sim.cars.map(c=>c.speed),crossed=[0,0,0]
  let minGap=Infinity,maxSpeed=0,minPedGap=Infinity,minLineGap=Infinity,maxBrake=0
  for(let i=0;i<seconds/step;i++){
   const signal=sim.phase
   seen.add(signal)
   sim.tick(step)
   for(let n=0;n<sim.cars.length;n++){
    const c=sim.cars[n]
    const gap=forward((sim.cars[c.lead].x-c.x)*c.dir)-2*half
    minGap=Math.min(minGap,gap)
    maxSpeed=Math.max(maxSpeed,c.speed)
    maxBrake=Math.max(maxBrake,(lastSpeed[n]-c.speed)/step)
    lastSpeed[n]=c.speed
    if(!(gap>0))errors.add('car overlap')
    const edge=(c.lane<4?north:90.5)+(c.lane%4)*3.25
    if(c.z-halfWidth<edge||c.z+halfWidth>edge+3.25||c.z-halfWidth<=73||
       c.dir!==(c.lane<4?-1:1))errors.add('car lane')
    if(!(c.speed>=0&&c.speed<=13.51&&Number.isFinite(c.x)))errors.add('car motion')
    for(let j=0;j<3;j++){
     const d=(crossings[j]-c.x)*c.dir-line-half
     if(d<.2&&d+c.step>=.2){
      passed[j]++;byLane[c.lane]++
      if(signal!=='go'&&signal!=='amber')errors.add('red light')
     }
     if(signal==='walk'&&d<.2&&d>-(line+2*half+stripe))errors.add('crossing blocked')
     // Measure the clearance to the near edge of the 40 cm stop bar once
     // per queue when all pedestrian traffic has left the crossing.
     if(signal==='walk'&&sim.phase==='allred'&&d>=.2&&d<1.5&&c.speed===0){
      stopped[j]++
      minLineGap=Math.min(minLineGap,d-.2)
     }
    }
   }
   for(let n=0;n<sim.walkers.length;n++){
    const p=sim.walkers[n]
    if(!(Math.abs(p.x-crossings[p.k])+.32<=stripe&&p.z>73&&p.z<108))errors.add('walk bounds')
    if(sim.phase!=='walk'&&p.z>=north-.3&&p.z<=south+.3)errors.add('pedestrian signal')
    if(p.speed>0&&sim.phase!=='walk')errors.add('pedestrian timing')
    if(p.z>=north&&p.z<=south&&p.y!==0)errors.add('walk elevation')
    if((lastZ[n]<89.5)!==(p.z<89.5))crossed[p.k]++
    lastZ[n]=p.z
    for(let m=n-1;m>=0&&sim.walkers[m].k===p.k;m--){
     const q=sim.walkers[m],dx=p.x-q.x,dz=p.z-q.z
     minPedGap=Math.min(minPedGap,dx*dx+dz*dz)
    }
   }
  }
  const walkTrips=crossed.reduce((a,b)=>a+b,0)
  if(maxBrake>brake+.1)errors.add('hard braking')
  if(minPedGap<.64*.64)errors.add('pedestrian overlap')
  if(seen.size!==4||passed.includes(0)||byLane.includes(0)||stopped.includes(0)||
     walkTrips!==walkers.length*cycles)errors.add('incomplete cycle')
  return {errors:[...errors],cycles,seconds,cars:cars.length,walkers:walkers.length,
   signals:[...seen],passed,byLane,stopped,minLineGap:+minLineGap.toFixed(3),
   minGap:+minGap.toFixed(3),maxSpeed:+maxSpeed.toFixed(3),maxBrake:+maxBrake.toFixed(3),walkTrips,crossed,
   minPedDistance:+Math.sqrt(minPedGap).toFixed(3)}
 }
 return {cars,walkers,tick,get phase(){return phases[stage]},audit}
}
