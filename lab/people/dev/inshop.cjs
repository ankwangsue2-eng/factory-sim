// Cohort sampled in a running shop with ordinary avoidance and route decisions.
// Include a passage when one foot crosses 26% and later 48% of a cycle while
// walking straight at >=.8m/s. Track only consecutive observations on one floor.
const fs=require('fs'),collect={}
const stats=rows=>{
 if(!rows.length)return[]
 const w=rows.sort((a,b)=>a-b)
 return [0,.05,.5,.95,1].map(t=>+w[Math.round((w.length-1)*t)].toFixed(4))
}
for(const v of [5,6]){
 const m=require('./load.cjs')(v),pose=m.createRig(),d=new Float32Array(m.ROW),sty=new Float32Array(20)
 let res=[]
 for(const key of ['B1','1F']){
  const sim=m.build(),prev=new Map(),windows=[],initial=new Set(),seen=new Set(),feet=[],knees=[],hip=[],delta=[]
  sim.advance(0,key)
  for(let t=-600;t<900;t++){
   sim.advance(1/30,key)
   for(const a of sim.active){
    if(a.f!==sim.frames[key])continue
    let p=prev.get(a.id)
    if(p&&p.t!==t-1)p=null
    let u={x:a.rx,y:a.ry,t,yaw:a.ra,open:[null,null],ph:[(a.phase+.5)%1,a.phase%1]},dist=p?Math.hypot(u.x-p.x,u.y-p.y):0
    const good=p&&a.walk>=.9&&dist*30>=.8&&Math.abs(m.arc(a.ra-p.yaw))<=.05&&Math.abs(m.arc(Math.atan2(u.x-p.x,u.y-p.y)-a.ra))<=.17
    prev.set(a.id,u)
    pose(a,sim.clock,d,0,sty)
    u.shoes=[5,8].map(j=>[d[12*j+3],d[12*j+7],d[12*j+11]])
    if(t<0)continue
    if(p){
     for(let k=0;k<2;k++){
      const dist=100*Math.hypot(...u.shoes[k].map((x,i)=>p.shoes[k][i]-x));feet.push(dist)
      if(good)delta.push(dist)
     }
    }
    if(!good)continue
    seen.add(a.id);hip.push(d[7]/a.stature*100)
    for(let k=0;k<2;k++){
     const ph=u.ph[k],d0=p.ph[k],j=(3+3*k)*12,H=a.stature,dsq=[3,7,11].reduce((s,h)=>s+((d[j+h+12]+d[j+h+10]-d[j+h])/H)**2,0)
     const f=Math.acos(Math.min(1,(dsq-.432**2-.413**2)/(2*.432*.413)))*180/Math.PI
     if(ph<.50)knees.push(f)
     if(ph>=.26&&d0<.26)u.open[k]=f
     else if(p.open[k]!=null&&ph>=.26){
      if(ph<.48)u.open[k]=Math.min(f,p.open[k])
      else if(d0<.48){windows.push(p.open[k]);initial.add(a.id)}
     }
    }
   }
  }
  res.push({key,seconds:30,seen:seen.size,people:initial.size,passages:windows.length,minima:stats(windows),meanKnee:knees.reduce((s,k)=>s+k,0)/knees.length,hip:stats(hip),extended:windows.filter(d=>d<=7).length,footAllCM:stats(feet),over20All:feet.filter(x=>x>20).length,totalFeet:feet.length,footStraightCM:stats(delta)})
 }
 collect[v]=res;console.log(v,JSON.stringify(res))
}
fs.writeFileSync('qa/inshop.json',JSON.stringify({percentiles:[0,5,50,95,100],collect},null,1))
