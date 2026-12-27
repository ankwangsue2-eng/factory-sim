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
// spring takes over.
api.bindDoor=(a,j,m,u)=>{
 if((m!=='handle'&&m!=='openStall')||!j.d)return null
 const d=j.d
 const [x,y,z]=api.handle(d),dx=x-a.rx,dz=z-a.ry,c=cos(a.ra),s=sin(a.ra)
 const target=[c*dx-s*dz,y-(a.lift6||0),s*dx+c*dz]
 const taking=m==='handle'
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


// Fit an arm to a fixed point in the final 24-joint row. Rotate the existing
// bases (including the oval sleeve cross section), keeping segment lengths,
// fingers and the other 21 bones. There is no camera-dependent path.
const V=(x,y,z)=>new G.THREE.Vector3(x,y,z)
const read=(B,i)=>V(B[i],B[i+4],B[i+8])
function write(B,i,v){
 B[i]=v.x;B[i+4]=v.y;B[i+8]=v.z
}
function rotate(B,i,from,to){
 const q=new G.THREE.Quaternion().setFromUnitVectors(from.clone().normalize(),to.clone().normalize())
 for(let k=0;k<3;k++)write(B,i+k,read(B,i+k).applyQuaternion(q))
}
function handPoint(B,i,pin=.116){
 return read(B,i+3).addScaledVector(read(B,i+1),pin/.137)
}
function solve(batch,row,m,goal,weight,pin=.116,tag=''){
 if(weight<.001)return
 const B=batch.matrices,i=row*288+(9+3*m)*12,h=i+24
 const S=read(B,i+3),E=read(B,i+15),W=read(B,h+3),P=handPoint(B,h,pin)
 const A=S.distanceTo(E),F=E.distanceTo(W),L=P.distanceTo(W),R=A+F-.0002
 if(!(A>.09&&F>.09&&L>.02&&R<.88))return
 const target=V(...goal),base=P.distanceTo(target)
 if(!Number.isFinite(base))return
 if(G.ANSArm41){
  // A contact cannot create extra reach. Leave the unmodified walk
  // palette intact when the moving rail cannot be held comfortably.
  const reach=S.distanceTo(target),cosine=tag==='rail'?.84:.994
  const span=Math.sqrt(A*A+F*F+2*A*F*cosine)
  if(!Number.isFinite(weight)||reach>span+L||reach<abs(A-F)+.002||
     tag==='rail'&&(target.y>S.y-.085||abs(A/.293-F/.256)>.025))return
 }
 if(base>.002){
  const t=clamp(weight),aim=P.clone().lerp(target,t),r=aim.clone().sub(S),d=r.length()
  if(d<.001)return
  const axis=r.multiplyScalar(1/d),tip=P.clone().sub(W).normalize()
  // Keep a relaxed wrist until the reach sphere would be exceeded.
  const along=tip.dot(axis),bound=max(-1,min(1,(d*d+L*L-R*R)/(2*d*L)))
  if(along<bound){
   tip.addScaledVector(axis,-along)
   if(tip.lengthSq()<1e-10)tip.set(0,1,0).cross(axis)
   tip.normalize().multiplyScalar(Math.sqrt(max(0,1-bound*bound))).addScaledVector(axis,bound).normalize()
  }
  if(G.ANSArm41&&tag==='rail'){
   const elbowReach=Math.sqrt(A*A+F*F+2*A*F*.84)
   // Aim with the fingers first. The elbow must still be bent at contact.
   const t=aim.clone().sub(S),e=t.length()
   if(!(e>.001))return
   const n=t.multiplyScalar(1/e),limit=(e*e+L*L-elbowReach*elbowReach)/(2*e*L)
   if(limit>1)return
   const p=tip.dot(n)
   if(p<limit){
    tip.addScaledVector(n,-p)
    if(tip.lengthSq()<1e-10)return
    tip.normalize().multiplyScalar(Math.sqrt(1-limit*limit)).addScaledVector(n,limit)
   }
  }
  const dir=aim.sub(S).addScaledVector(tip,-L)
  const l=max(abs(A-F)+.0001,min(R,dir.length()))
  if(dir.lengthSq()<1e-9)return
  dir.normalize()
  const joint=(A*A-F*F+l*l)/(2*l),perp=E.clone().sub(S)
  perp.addScaledVector(dir,-perp.dot(dir))
  if(perp.lengthSq()<1e-7){
   perp.set(m?.35:-.35,-1,-.1)
   perp.addScaledVector(dir,-perp.dot(dir))
  }
  const e=S.clone().addScaledVector(dir,joint).addScaledVector(perp.normalize(),Math.sqrt(max(0,A*A-joint*joint)))
  const w=S.clone().addScaledVector(dir,l)
  rotate(B,i,E.clone().sub(S),e.clone().sub(S))
  rotate(B,i+12,W.clone().sub(E),w.clone().sub(e))
  rotate(B,h,P.clone().sub(W),tip)
  write(B,i+15,e);write(B,h+3,w)
  if(batch.data)batch.data.needsUpdate=true
 }
 const gap=handPoint(B,h,pin).distanceTo(target)
 api.measure?.(tag,base,gap,weight,row,m)
 return gap
}
api.solve=solve


// Keep no scene references. Coordinates are written as the actual meshes
// are emitted. Each mount replaces that floor's small numeric registry.
const levels=new Map()
api.mount=(k,base,low)=>levels.set(k,{base:low?0:base,rails:new Map()})
api.track=(k,id,x,z,dx,dz,flat,rise,sign)=>{
 const floor=levels.get(k)
 if(floor)floor.rails.set(id,{x,z,dx,dz,flat,rise,sign})
}
const sideFree=(a,s)=>!a.carry6?.some(o=>o.side===s&&!o.off&&/^(hand|cup|umbrella|forearm)$/.test(o.how))
function ride(a,r,info){
 const rail=info?.rails.get(r.port.id)
 if(!rail||r.done||!r.l?.length)return
 const {x,z,dx,dz,flat,rise,sign}=rail
 const s=sideFree(a,-1)?-1:sideFree(a,1)?1:0
 if(!s)return
 const u=(a.rx-x)*dx+(a.ry-z)*dz
 const v=(a.rx-x)*dz-(a.ry-z)*dx
 const face=sin(a.ra)*dx+cos(a.ra)*dz
 if(abs(face)<.78||abs(v)>.29)return
 const hand=s*(face<0?-1:1),q=u+.065*Math.sign(face)
 const slope=max(0,q-flat)/Math.sqrt(3)
 const w=ease((q-.06)/.5)*ease((rise-slope)/.27)*ease(min(r.q,r.l.at(-1)-r.q)/.41)
 if(w<=0)return
 // Land on the inboard upper edge of the brown grip, 67/74 mm wide.
 const edge=(slope>0?.607:.610)*hand
 const y=sign*slope+(slope>0?1.017:1.008)
 return {s,w,g:[x+q*dx+edge*dz,y,z+q*dz-edge*dx],tag:'rail'}
}

api.apply=(batch,row,a,t,ground,key)=>{
 if(a.wc33||a.reach6?.k>.05||a.target||a.hands7||a.cart7||a.play6||a.meal6||a.pram6||a.wave6||a.phone6)return
 const k=a.ride6?.key||a.f?.key||key
 const info=levels.get(k)
 if(!info)return
 const p=a.ride6?.port?.type==='escalator'?ride(a,a.ride6,info):null
 if(!p)return
 const m=p.s===1?1:0,origin=info.base
 const goal=[p.g[0],origin+p.g[1],p.g[2]]
 solve(batch,row,m,goal,p.w,.116,p.tag)
 G.ANSArm41?.apply(batch.matrices,row,a)
}

})(globalThis)
