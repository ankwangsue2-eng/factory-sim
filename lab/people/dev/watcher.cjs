// Consecutive samples only. An exit outdoors ends the track even when its ID returns later.
const fs=require('fs'),[ver='5',floor='B1',duration='60']=process.argv.slice(2)
const m=require('./load.cjs')(ver),s=m.build(),out=new Float32Array(288),sty=new Float32Array(20),solve=m.createRig()
const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
const body=j=>[out[j*12+3],out[j*12+7],out[j*12+11]],rel=(p,q)=>p.map((u,k)=>u-q[k])
const quat=(p,q,r)=>d(p,q.map((u,k)=>.5*(u+r[k])))
const stats={floor,frames:+duration*30,seen:0,tracks:0,reentry:0,hip:.0,hip4:0,yaw:0,yaw360:0,
 reach:0,leg1:0,arm1:0,maxBonePct:0,pop:0,peakWrist:0,idleFast:0,standPop:0,posePop:0,poseObs:0,posePeak:0,headPeak:0,headPop:0,slip:0,badGrip:0,grips:0,footSpikes:0,speed:0,steps:0,reverse:0,knee:0,queueShake:0,above20:0,above25:0,footPeak:0,footY:1,freeFloat:0,seated:0,rising:0}
let prev=new Map(),slide=[],peaks=[],bad={}
s.advance(0,floor)
for(let i=-600;i<stats.frames;i++){
 s.advance(1/30,floor)
 for(let a of s.active){
  if(a.f!==s.frames[floor])continue
  solve(a,s.clock,out,0,sty);if(i<0)continue
  stats.seen++
  let H=a.stature,hip=body(0),p=prev.get(a.id),head=rel(body(2),hip)
  let u={i,rx:a.rx,ry:a.ry,ra:a.ra,walk:a.walk,pose:a.pose,hip,head,state:a.state,hand:[rel(body(11),hip),rel(body(14),hip)],foot:[body(5),body(8)],pins:[],reversals:[]}
  if(!p)stats.tracks++
  if(p&&p.i!==i-1){stats.reentry++;p=null}
  for(const [j,L]of [[3,.432],[4,.413],[6,.432],[7,.413],[9,.293],[10,.256],[12,.293],[13,.256]]){
    const ratio=Math.hypot(out[j*12+1],out[j*12+5],out[j*12+9])/(H*L)
    const pct=Math.abs(ratio-1)*100
    stats.maxBonePct=Math.max(stats.maxBonePct,pct)
    if(j<9){if(pct>1)stats.leg1++}else if(pct>1)stats.arm1++
  }
  if(p){
    const dh=Math.abs(hip[1]-p.hip[1]),dy=Math.abs(m.arc(a.ra-p.ra))*180/Math.PI
    stats.hip=Math.max(stats.hip,dh);stats.hip4+=+(dh>.04)
    stats.yaw=Math.max(stats.yaw,dy);stats.yaw360+=+(dy>12)
    if(a.state==='eat'&&p.state!=='eat')stats.seated++
    if(p.state==='eat'&&a.state!=='eat')stats.rising++
    let vx=u.rx-p.rx,vy=u.ry-p.ry,travel=Math.hypot(vx,vy)
    if(travel>.01){stats.speed+=travel*30;stats.steps++}
    if(travel>.01&&Math.abs(m.arc(Math.atan2(vx,vy)-a.ra))>Math.PI/2)stats.reverse++
    if(a.state==='line'||a.state==='rackWait'){
       u.reversals=p.reversals.filter(v=>i-v<30)
       if(travel>.001&&p.dir!=null&&Math.abs(m.arc(Math.atan2(vx,vy)-p.dir))>2.094)u.reversals.push(i)
       if(u.reversals.length>=3)stats.queueShake++
       u.dir=travel>.001?Math.atan2(vx,vy):p.dir
    }
    const W=Math.max(d(u.hand[0],p.hand[0]),d(u.hand[1],p.hand[1]))
    let stationary=a.walk<.01&&p.walk<.01
    if(stationary)stats.idleFast+=u.hand.filter((r,j)=>d(r,p.hand[j])>1/30).length
    if(p.last){
     const stepChange=(a.pose!==p.pose||p.pose!==p.last.pose)
     const hp=quat(p.head,p.last.head,head)
     if(hp>.01){if(process.env.TRACE&&stats.headPop<5)console.log("HEAD",a.id,p.state,a.state,i,hp,a.sit4,a.free5);stats.headPop++}
     stats.headPeak=Math.max(hp,stats.headPeak)
     for(let j=0;j<2;j++){
       const jump=quat(p.hand[j],p.last.hand[j],u.hand[j])
       peaks.push(jump)
       stats.peakWrist=Math.max(stats.peakWrist,jump)
       if(jump>.02){if(process.env.TRACE&&stats.pop<7)console.log('WRIST',a.id,p.state,a.state,i,jump,a.walk,a.handover,a.sit4,a.free5);stats.pop++;if(stationary)stats.standPop++;let k=p.state+'>'+u.state;bad[k]=(bad[k]||0)+1}
       if(stepChange){stats.poseObs++;stats.posePeak=Math.max(stats.posePeak,jump);if(jump>.02)stats.posePop++}
     }
    }
    u.last={pose:p.pose,hand:p.hand,head:p.head}
  }
  for(let k=0;k<2;k++){
   const j=3+k*3,g=body(j),l=body(j+1),h=body(j+2)
   const ank=l.map((v,n)=>v+out[(j+1)*12+4*n+1])
   const y=z=>h[1]+out[(j+2)*12+6]*z
   const along=u=>(u[0]-g[0])*Math.sin(a.ra)+(u[2]-g[2])*Math.cos(a.ra)
   const j1=along(l),j2=along(ank)-j1,t1=l[1]-g[1],t2=ank[1]-l[1]
   let ang=Math.atan2(j1*t2-t1*j2,j1*j2+t1*t2)
   if(ang>.005)stats.knee++
   stats.reach=Math.max(stats.reach,d(ank,g)/H)
   stats.footY=Math.min(stats.footY,y(.169),y(-.0517))
   if(p){let q=d(h,p.foot[k]);stats.footPeak=Math.max(stats.footPeak,q);if(q>.08)stats.footSpikes++
     if(q>.20)stats.above20++
     if(q>.25){stats.above25++;if(stats.above25<=3&&process.env.FOOT)console.log('FOOT',i,a.id,a.state,q,a.foot[k],a.four)}}
   for(let b=0;b<2;b++){
    const z=b?.169:-.0517,index=2*k+b
    if(y(z)<.0015){
     const pos=[h[0]+out[(j+2)*12+2]*z,h[2]+out[(j+2)*12+10]*z]
     let pin=u.pins[index]=p?.pins[index]||pos
     if(pin!==pos){
       const slip=Math.hypot(pos[0]-pin[0],pos[1]-pin[1])
       stats.slip=Math.max(stats.slip,slip);stats.grips++;if(slip>.02)stats.badGrip++
       slide.push(slip)
     }
    }
   }
  }
  if(u.foot.every((h,j)=>Math.min(...[-.0517,.169].map(z=>h[1]+out[(5+j*3)*12+6]*z))>.01)){if(process.env.TRACE)console.log('FLOAT',i,a.id,a.state,u.foot,a.four.tempo,a.foot,a.ra,a.rx,a.ry,a.stature);stats.freeFloat++}
  prev.set(a.id,u)
 }
}
function pct(a){return a.sort((x,y)=>x-y)[Math.floor(.95*a.length)]}
stats.p95Slip=pct(slide);stats.p95Pop=pct(peaks);stats.speed/=stats.steps
stats.worst=Object.fromEntries(Object.entries(bad).sort((a,b)=>b[1]-a[1]).slice(0,6))
for(let k in stats)if(typeof stats[k]==='number')stats[k]=+stats[k].toFixed(7)
console.log(JSON.stringify(stats))
fs.writeFileSync('qa/watch-'+ver+'-'+floor+'.json',JSON.stringify(stats,null,2))
