const fs=require('fs'),root=__dirname+'/../levels/1910/'
const make=Function(fs.readFileSync(root+'trips20.js','utf8')+';return trips20')()
const roads=JSON.parse(fs.readFileSync(root+'roads20.json'))
const results=[]
for(let j=0;j<12;j++){
 const seed=420+j*23,model=make(roads,seed),duration=j<4?3600:10800,dt=.125,delta=seed*.23941
 let done=0,minGap=1e6,maxPause=0,maxIn=0,events=0,dead=0,overlaps=0,samples=0,tooFast=0
 let prev=new Map(),stops=new Set()
 for(let n=0;n<=duration/dt;n++){
  const t=dt*n+delta,x=model.active(t),next=new Map()
  maxIn=Math.max(maxIn,x.length)
  for(let i=0;i<x.length;i++){
   const a=x[i],old=prev.get(a.id);samples++
   if(old){
    let d=Math.hypot(a.x-old.x,a.z-old.z,a.y-old.y)
    if(!Number.isFinite(d)||d>dt*4.45)tooFast++
    a.wait=d<.0001?(old.wait||0)+dt:0;maxPause=Math.max(maxPause,a.wait)
    if(a.wait>45)dead++
   }
   if(a.waiting&&a.v===0){events+=!old?.waiting;stops.add(a.k)}
   next.set(a.id,a)
   for(let m=0;m<i;m++){
    const b=x[m],dx=a.x-b.x,dz=a.z-b.z
    if(Math.abs(dx)>15||Math.abs(dz)>15||Math.abs(a.y-b.y)>2.25)continue
    const r=Math.hypot(dx,dz)
    if(r<minGap)minGap=r
    if(r<5.64)overlaps++
   }
  }
  for(let [id,a] of prev)if(!next.has(id)){if(a.t<model.paths[a.k].duration-dt-.001)dead++;else done++}
  prev=next
 }
 const report={seed,seconds:duration,hz:8,peak:maxIn,poses:samples,completed:done,stopEvents:events,destinations:stops.size,closestMeters:+minGap.toFixed(3),maxStopSeconds:maxPause,permanent:dead,overlaps,discontinuities:tooFast}
 console.log(JSON.stringify(report));results.push(report)
 if(done===0||stops.size<11||dead||overlaps||tooFast||minGap<6.2)process.exitCode=1
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2))
