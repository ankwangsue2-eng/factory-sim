// Tilt the fingers up when the grip is high for a shorter actor. Do not raise
// the wrist above its shoulder and do not change the actual transfer point.
;(function(G){
'use strict'
const C=G.Audit38B,B=G.Audit37;if(!C)return
const {min,max,hypot,sqrt}=Math
// When a tall bag rests on the till, stand upright first. Lift the receiving
// clavicle a few centimetres as the palm turns up. The bag stays above the top.
// A cashier fronts reachable goods during a break. The upper rack is
// still available for dedicated restocking and ordinary shopping.
C.frontRow=(a,q,ground=0)=>{
 if(!q?.at||a.f?.key!=='B1')return true
 const y=q.at[1]-ground
 return y>=.53*a.stature&&y+min(.052,(q.size?.[1]||0)*.35)<=1.20*a.stature
}
// Shift the torso toward the raised arm for a high handle, moving both
// shoulders with the trunk instead of stretching the forearm across the till.
C.bagRoll=(a,m,phase,roll)=>{
 if(a.target?.kind37!=='bag')return roll
 const g=(a.target[2]+.105)/a.stature
 const u=C.ease((g-1.45)/.036)*C.ease((phase-.064)/.289)*C.ease((.93-phase)/.271)
 return roll+((m?-.185:.185)-roll)*u
}
const bend=C.bend
C.bend=(a,t,pitch)=>{
 const p=bend(a,t,pitch)
 if(a.target?.kind37!=='bag')return p
 const h=(a.target[2]+.105)/a.stature
 const u=C.ease((h-1.325)/.108)
 return p+(min(.23-.096*C.ease((h-1.45)/.036),p)-p)*u
}
C.upperGrip=(a,shoulder,phase)=>{
 if(a.target?.kind37!=='bag')return
 const g=(a.target[2]+.105)/a.stature
 const k=C.ease((phase-.084)/.285)*C.ease((.92-phase)/.27)
 // Protract the working shoulder along the approach, without changing
 // the arm lengths, for the short actor facing a particularly tall bag.
 const p=C.local(a,[a.target[0],a.target[2],a.target[1]])
 const x=p[0]-shoulder[0],z=p[2]-shoulder[2],d=hypot(x,z)
 const step=min(.047,max(0,d-.582))*k*C.ease((g-1.474)/.034)
 if(d>1e-5){shoulder[0]+=step*x/d;shoulder[2]+=step*z/d}
 shoulder[1]+=min(.059+.009*C.ease((g-1.45)/.036)+.019*C.ease((g-1.50)/.037),max(0,g-shoulder[1]-.096))*k
}
const wrist=B.wrist
B.wrist=(a,m,w,d,s,old,dt,t,h,exch,phase,H)=>{
 const prev=old.world37&&C.local(a,old.world37)
 ;[w,d]=wrist(a,m,w,d,s,old,dt,t,h,exch,phase,H)
 const v=old.frame37
 if(!v?.within||!v.goal)return [w,d]
 const goal=C.local(a,v.goal)
 const extra=C.ease((goal[1]-1.477)/.035)
 const y=min(.925+.019*extra,max(d[1],(goal[1]-s[1]+.027)/.137))
 if(y<=d[1]+1e-5)return [w,d]
 const mix=C.ease((phase-.195)/.197)*C.ease((.805-phase)/.197)
 const f=d[1]+(y-d[1])*mix,n=hypot(d[0],d[2])||1,r=sqrt(max(0,1-f*f))/n
 const dir=[d[0]*r,f,d[2]*r]
 let q=C.mix(w,goal.map((x,i)=>x-.137*dir[i]),mix)
 const len=hypot(...q.map((x,i)=>x-s[i]))
 if(len>.5479)q=C.mix(s,q,.5479/len)
 q[1]=min(q[1],s[1]-.024+.012*extra)
 if(prev&&dt>0&&dt<.22){
  const l=hypot(...q.map((x,i)=>x-prev[i]))*H
  if(l>dt*1.966)q=C.mix(prev,q,dt*1.966/l)
 }
 return [q,dir]
}
})(globalThis)
