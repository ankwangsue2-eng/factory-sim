const T=require('../B5/src/three.js')
const fs=require('fs'),path=require('path'),dst=f=>path.resolve(__dirname,f)
const {makePerson}=Function(fs.readFileSync(dst('../cinema/person.js'),'utf8')+'\n return {makePerson}')()
const actors=Array.from({length:10},(_,i)=>makePerson(T,{id:i+1}))
const {max,min,hypot,abs}=Math
const samples=1201,frequency=120
const footSlip=Array(10).fill(0),minY=Array(10).fill(100),maxSupportY=Array(10).fill(-100),gaps=Array(10).fill(0)
const prior=actors.map(()=>[null,null])
const slots=actors.map(a=>{
 const mesh=a.children[0],g=mesh.geometry
 const A=g.attributes.skinIndex,B=g.attributes.position
 const shoe=[[],[]]
 for(let j=0;j<A.count;j++){
  const b=mesh.skeleton.bones[A.getX(j)]
  if(b.name.startsWith('sole')&&B.getY(j)<-.078)shoe[b.name.endsWith('-1')?0:1].push(j)
 }
 return shoe
})
let invalid=0,pairGap=0,casts=0
const p=new T.Vector3(),hand1=new T.Vector3(),hand2=new T.Vector3()
for(let j=0;j<samples;j++){
 const time=j/frequency,speed=1.12,distance=time*speed
 actors.forEach((actor,i)=>{
  const mesh=actor.children[0],b=mesh.geometry.attributes.position,meta=actor.userData.r11
  actor.position.set(i===1?.70:0,0,distance+(i===1?.04:0))
  actor.setPose({distance,speed,time});actor.updateMatrixWorld(true);mesh.skeleton.update()
  for(let f=0;f<2;f++){
   const planted=meta.planted[f]
   let y=Infinity
   for(const k of slots[i][f]){
    p.fromBufferAttribute(b,k);mesh.boneTransform(k,p).applyMatrix4(mesh.matrixWorld)
    y=min(y,p.y)
    if(!Number.isFinite(p.x+p.y+p.z))invalid++
    casts++
   }
   minY[i]=min(minY[i],y)
   if(planted)maxSupportY[i]=max(maxSupportY[i],y)
   const q=prior[i][f]
   if(planted&&q)footSlip[i]=max(footSlip[i],p.distanceTo(q))
   prior[i][f]=planted?p.clone():null
  }
  if(!meta.planted.some(Boolean))gaps[i]++
 })
 actors[0].getObjectByName('grip1').getWorldPosition(hand1)
 actors[1].getObjectByName('grip-1').getWorldPosition(hand2)
 pairGap=max(pairGap,hand1.distanceTo(hand2))
}
const stats={source:'person.js · r147',test:'forward 1.12m/s in a straight line, in metres',samples,frequency,rigs:10,casts,invalid,pairGap,
maxPlantDrift:max(...footSlip),unsupportedFrames:gaps.reduce((a,b)=>a+b),lowestSole:min(...minY),highestSupportSole:max(...maxSupportY)}
stats.ok=Object.values(stats).filter(x=>typeof x==='number').every(Number.isFinite)&&invalid===0&&stats.maxPlantDrift<.00001&&pairGap<.00001&&stats.lowestSole>=0&&stats.highestSupportSole<=.002&&stats.unsupportedFrames===0
for(const a of actors)a.dispose()
fs.writeFileSync(dst('grip-check.json'),JSON.stringify(stats,null,2))
console.log(stats)
if(!stats.ok)process.exitCode=1
