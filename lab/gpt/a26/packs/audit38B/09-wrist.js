;(function(G){
'use strict'
const C=G.Audit38B,B=G.Audit37
if(!C)return
const {sin,cos,atan2,hypot,min,max}=Math
// A sale at the market switches from the centre of the cart to the handle.
// Blend the change of reference frame before solving either elbow.
C.checkoutPose=(a,t)=>{
 const p=a.body38,active=a.state==='xSale'||a.state==='at_xSale'
 if(!active&&!a.cart7&&!p)return
 if(p&&t>=p.t&&t-p.t<.24&&(active||p.sale)){
  const dt=t-p.t,r=atan2(sin(a.ra-p.r),cos(a.ra-p.r))
  a.ra=p.r+max(-2.85*dt,min(2.85*dt,r))
  const offset=hypot(a.rx-p.x,a.ry-p.z),u=min(1,1.28*dt/(offset||1))
  const x=p.x+(a.rx-p.x)*u,z=p.z+(a.ry-p.z)*u
  if(a.f.nav.line(p.x,p.z,x,z,.25)){a.rx=x;a.ry=z}
 }
 a.body38={t,r:a.ra,x:a.rx,z:a.ry,sale:active}
}
const prior=B.wrist
B.wrist=(a,m,w,d,shoulder,old,dt,t,...args)=>{
 const prev=old.world37&&C.local(a,old.world37)
 ;[w,d]=prior(a,m,w,d,shoulder,old,dt,t,...args)
 if(!prev||dt<=0||dt>=.22)return [w,d]
 // Restrict the wrist to the intersection of two spheres (motion and arm reach).
 // The ordinary IK pass can then keep its real segment lengths.
 const R=.5479,limit=1.98*dt/a.stature,delta=(x,y)=>hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])
 const len=delta(shoulder,w),l=delta(shoulder,prev)
 if(len>R&&l>1e-7&&l<=R+limit){
  let lo=0,hi=1
  const closest=C.mix(shoulder,prev,min(1,R/l))
  for(let j=0;j<12;j++){
   const u=(lo+hi)/2
   if(delta(shoulder,C.mix(w,closest,u))<=R)hi=u;else lo=u
  }
  w=C.mix(w,closest,hi)
 }
 return [w,d]
}
// Blend sudden drops at the hand-off between two store actions in world space.
C.waist=(a,t,hip,pitch,yaw)=>{
 const sale=a.state==='xSale'||a.state==='at_xSale'||!!(a.state==='clean'&&a.job?.seat&&a.f?.key==='B1')
 const p=a.chest38
 if(!a.f)return [pitch,yaw]
 const reach=C.wipeForward(a,t)
 if(reach>0){
  hip[2]+=(a.f.key==='B1'?.056:.11)*reach
  hip[1]-=.024*reach
 }
 let q=C.world(a,hip)
 const dt=p?t-p.t:0
 if(p&&(sale||p.sale)&&dt>0&&dt<=.22){
  const dr=atan2(sin(a.ra+yaw-p.y),cos(a.ra+yaw-p.y))
  yaw=p.y-a.ra+max(-1.29*dt,min(1.29*dt,dr))
  yaw=atan2(sin(yaw),cos(yaw))
  pitch=p.pitch+max(-1.35*dt,min(1.35*dt,pitch-p.pitch))
  const length=hypot(q[0]-p.q[0],q[1]-p.q[1],q[2]-p.q[2])
  if(length>.61*dt){
   q=C.mix(p.q,q,.61*dt/length)
   const h=C.local(a,q)
   for(let j=0;j<3;j++)hip[j]=h[j]
  }
 }
 a.chest38={q,pitch,t,y:yaw+a.ra,sale}
 return [pitch,yaw]
}
})(globalThis)
