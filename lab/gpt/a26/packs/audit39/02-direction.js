;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const tracks=new WeakMap()
// Correct rendered heading only after the simulation has selected a safe position.
Q.heading=(list,f,t)=>{
 for(const a of list){
  if(a.f!==f||globalThis.People40&&a.cart7?.follow40)continue
  let v=tracks.get(a)
  if(v&&v.f===f&&t>=v.t&&a.goal&&!a.seat9&&a.walk>.05){
   const dx=a.rx-v.x,dz=a.ry-v.z
   if(dx*dx+dz*dz>1e-10){
    const h=atan2(dx,dz),r=atan2(sin(a.ra-h),cos(a.ra-h))
    if(abs(r)>PI/8)a.ra=h+max(-PI/8,min(PI/8,r))
   }
  }
  if(!v)tracks.set(a,v={})
  v.x=a.rx;v.z=a.ry;v.f=f;v.t=t
 }
}

})(globalThis)
