;(function(G){
'use strict'
const C=G.Audit38B,A=G.Audit36,B=G.Audit37
if(!C)return
// B1 extends beyond the customer grid. These polylines use the staff corridor floor
// polygons, real room walls and door widths, with a 0.305 m buffered centre line.
const paths=C.backPaths=[["검수장(하역)",[[267.75,-70.125],[268.75,-70.0],[269.875,-66.375],[270.125,-64.875],[274.5,-62.125],[275.125,-61.5],[290.125,-63.25],[300.125,-64.125],[300.25,-64.5],[300.125,-65.375],[298.375,-67.5],[298.625,-69.125],[300.125,-71.25],[300.375,-71.75]]],["상온 창고",[[300.375,-71.75],[298.375,-68.375],[298.5,-67.25],[302.0,-64.125],[317.0,-62.625],[332.0,-58.75],[336.25,-55.25],[336.625,-55.25],[341.875,-61.375],[342.125,-62.625],[343.375,-63.0],[345.5,-63.5]]],["직원 휴게실",[[345.5,-63.5],[342.25,-62.75],[337.375,-54.375],[337.375,-39.375],[340.0,-24.375],[340.0,-9.375],[340.25,-7.375],[340.625,-7.25],[341.125,-7.25],[342.0,-9.625],[348.25,-10.125],[348.75,-11.0]]],["든든 직원식당·주방",[[348.75,-11.0],[348.125,-10.0],[342.0,-9.625],[341.125,-7.25],[340.0,-6.375],[337.125,8.625],[326.875,23.625],[326.875,24.625],[328.625,27.625],[333.625,28.0],[334.5,30.5],[340.875,31.0],[341.75,33.375],[344.0,33.375]]],["직원 탈의실(남)",[[344.0,33.375],[341.75,33.375],[340.875,31.0],[334.5,30.5],[333.625,28.0],[328.5,27.5],[326.875,24.25],[327.0,23.5],[337.25,8.5],[338.375,6.0],[338.75,5.875],[346.5,6.0]]],["쓰레기·분리수거",[[346.5,6.0],[338.875,5.5],[338.625,4.75],[338.625,-10.25],[340.0,-25.25],[340.25,-37.75],[341.375,-38.25],[348.875,-38.75]]],["직원 탈의·휴게(서)",[[348.875,-38.75],[340.375,-39.125],[334.125,-52.5],[329.875,-56.5],[324.125,-58.125],[309.125,-60.375],[294.125,-61.25],[279.125,-61.375],[274.875,-61.625],[271.875,-64.5],[270.25,-64.75],[269.25,-68.0],[268.875,-69.875],[268.125,-70.125],[267.75,-70.125]]]]
const {hypot,atan2,sin,cos,min}=Math
const stops=paths.map(([label,path])=>({label,path,seconds:path.slice(1).reduce((s,q,j)=>s+hypot(q[0]-path[j][0],q[1]-path[j][1])/1.06,0)}))
const cycle=stops.reduce((s,x)=>s+x.seconds+8,0)
C.backPose=t=>{
 t=(t%cycle+cycle)%cycle
 for(const {label,path,seconds}of stops){
  if(t>seconds+8){t-=seconds+8;continue}
  const walk=t<seconds
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,sec=hypot(dx,dz)/1.06
   if(t<=sec||i===path.length-1){const u=min(t/sec,1);return {x:x+u*dx,z:z+u*dz,r:atan2(dx,dz),walk,label}}
   t-=sec
  }
 }
}
C.shift=(f,t)=>{
 if(f?.key!=='B1'||A.drill)return []
 const source=B.sim()?.active?.find(o=>o.f===f&&o.role==='patrol'&&o.kind6==='입고')||B.sim()?.active?.find(o=>o.f===f&&o.role==='patrol')
 if(!source)return []
 // Reuse one scheduled receiving agent. The route has its own coordinate space.
 const a=f.dockWorker38??={...source,id:380701,person34:undefined,identity36:undefined,role:'patrol',kind6:'입고',actor4:null,carry6:[],slot:null,station:null,chair:-1,sit4:0,turn5:0,reach6:null,target:null,goal:null,walk:0,trace38:null,hands7:null,bale38:null}
 const p=C.backPose(t)
 if(source.kind6==='입고')a.source38=source
 Object.assign(a,{x:p.x,y:p.z,rx:p.x,ry:p.z,a:p.r,ra:p.r,walk:+p.walk,speed:p.walk?1.06:0,phase:(.91*t)%1,state:p.walk?'stroll':'inspect36',duty36:'receive',pose:p.walk?10:17,due:t+1,since:t-1,blend:1})
 return [a]
}
A.observers.push(()=>{
 const sim=B.sim(),f=sim?.frames?.B1
 if(!f||A.drill||G.Audit39?.receive39)return
 const p=C.backPose(sim.clock)
 if(!p||p.walk)return
 if(f.lastStop38!==p.label){C.log('staff-door',{label:p.label,x:p.x,z:p.z,t:sim.clock});f.lastStop38=p.label}
 if(!p.label.includes('하역'))return
 for(const bag of C.freight)if(!bag.unloaded&&bag.arrive<=A.now){
  bag.unloaded=true
  C.yard.push({...bag,received:A.now,dock:p.label,x:p.x,z:p.z,byDock:380701})
  C.log('unload',{id:bag.id,level:bag.level,n:bag.n,dock:p.label,t:sim.clock})
 }
})
})(globalThis)
