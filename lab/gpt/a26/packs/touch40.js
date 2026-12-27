// AN'S · scene-side contact with the existing rigs and fixtures, metres.
;(function(G){
'use strict'
if(!G.ANS_PEOPLE35&&G.ANS_PEOPLE35!=null||/[?&]touch40=0(?:&|$)/.test(G.location?.search||''))return
const {sin,cos,hypot,abs,min,max,atan2}=Math
const clamp=u=>max(0,min(1,u)),ease=u=>(u=clamp(u),u*u*(3-2*u))
const api=G.Touch40={}
// Reservations and requests to open a door are not occupancy. Use the
// footprint, including registered occupants behind the privacy cover.
function inside(d,a){
 if(!a)return false
 const x=a.rx??a.x,z=a.ry??a.y
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 const [X,Z,n,m,w,D]=d.p,depth=(X-x)*n+(Z-z)*m
 if(d.main){
  const b=d.r.bounds
  return b&&x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&depth>.055
 }
 return depth>.055&&depth<D-.025&&abs((x-X)*m-(z-Z)*n)<w/2
}
api.occupied=(d,jobs)=>{
 for(const j of jobs){
  if(j.r!==d.r||!d.main&&j.d!==d)continue
  if(inside(d,j.a))return j.a
  if(j.kids)for(const a of j.kids)if(inside(d,a))return a
 }
 return null
}
// Hinge is at the left jamb. Both the moving leaf and the hand use the
// same radius and rotation. Reach to the outside face of the latch.
api.handle=(d,side=1)=>{
 const [x,z,n,m,w]=d.p,v=d.v*1.546,c=cos(v),s=sin(v)
 const l=w-.084,off=side*.071
 const u=-w/2+l*c+off*s,b=off*c-l*s
 return [x+m*u+n*b,1.01,z-n*u+m*b]
}

// Hold the handle through the beginning of the swing. Release as the
// spring takes over. Only a reachable, outward face can be pushed.
api.bindDoor=(a,j,m,u)=>{
 const stall=m==='handle'||m==='openStall'
 const d=stall?j.d:j.gate
 if(!d||!stall&&(d.mode!=='push'||m!=='push'&&m!=='openEntry'))return null
 if(!stall&&d.native&&d.native.kind==='auto')return null
 const [x,y,z]=api.handle(d),dx=x-a.rx,dz=z-a.ry,c=cos(a.ra),s=sin(a.ra)
 const target=[c*dx-s*dz,y-(a.lift6||0),s*dx+c*dz]
 const taking=m==='handle'||m==='push'
 const k=taking?ease(u*4.8):1-ease((u-.085)/.265)
 return {m,A:target,clip:'tap30',u,weight:k}
}
// Keep a single body as owner for both the physical lamp and the HUD-less
// door model. An actor at the waiting mark cannot switch either lamp on.
api.light=(d,jobs)=>{
 const p=api.occupied(d,jobs)
 d.occupant40=p
 return !!p
}

})(globalThis)
