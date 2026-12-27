;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const floor=a=>a.ride6?.key||a.f?.key
const subject=(a,mode,key)=>{
 if(!a||floor(a)!==key||!Number.isFinite(a.rx+a.ry+a.ra))return false
 if(mode==='lift'){
  const r=a.ride6
  if(!r||r.port?.type!=='elevator'||r.done||!r.l?.length)return false
  const d=r.out?r.l.at(-1)-r.q:r.q
  return d>.005&&d<1.48&&abs(a.lift6||0)<.28
 }
 if(mode==='sit')return a.sit4>.91&&a.chair>=0&&!a.goal
 if(mode==='order'||mode==='pay')return a.state===mode&&!!a.staff38&&a.staff38.f===a.f
 return a.state===mode
}
Q.subject=subject
const roster=()=>B.sim()?.roster||B.sim()?.active||[]
C.observe=(mode,key=G.People6?.live?.key)=>roster().find(a=>subject(a,mode,key))
Q.visible=(actors,roots,width=3,options={})=>{
 const T=G.THREE,H=actors[0],key=floor(H)
 if(!roots?.length||!key||actors.some(a=>floor(a)!==key))return null
 const g=options.ground??G.PEOPLE_FLOOR?.[key]?.ground??0
 const center=new T.Vector3(),pts=[]
 for(const a of actors){
  const seat=a.sit4>.8?.43:0,h=a.stature||1
  const p=new T.Vector3(a.rx,g+(a.lift6||0)+1.12*h-seat,a.ry)
  pts.push(p.clone().add(new T.Vector3(0,.38*h,0)),p.clone().add(new T.Vector3(0,-.17*h,0)))
  center.add(p)
 }
 center.divideScalar(actors.length)
 if(H.target)pts.push(new T.Vector3(H.target[0],g+H.target[2]+.03,H.target[1]))
 const others=[]
 for(const b of roster())if(!actors.includes(b)&&floor(b)===key&&hypot(b.rx-center.x,b.ry-center.z)<7)others.push(new T.Vector3(b.rx,g+(b.sit4>.8?.7:1.12),b.ry))
 const ray=new T.Raycaster(),v=new T.Vector3(),r=new T.Vector3()
 const visible=hit=>{
  const mat=hit.object.material,m=Array.isArray(mat)?mat[hit.face?.materialIndex||0]:mat
  if(m?.visible===false||m?.transparent&&m.opacity<.52)return false
  for(let o=hit.object;o;o=o.parent)if(!o.visible||options.ignore?.has(o)||o.userData?.actor39)return false
  return true
 }
 // Cast toward the subject so opaque, single-sided walls are not missed.
 for(const tilt of [.37,.59,.8,1.05])for(const d of [1.34,-1.34,.87,-.87,1.78,-1.78,.4,-.4,2.28,-2.28,0,PI]){
  const yaw=H.ra+d;v.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
  const clear=pts.every(p=>{
   r.copy(p).addScaledVector(v,42);ray.set(r,v.clone().negate());ray.near=.01;ray.far=41.91
   if(others.some(o=>ray.ray.distanceToPoint(o)<.315&&o.clone().sub(p).dot(v)>.12))return false
   return !ray.intersectObjects(roots,true).some(visible)
  })
  if(clear){
   const span=max(width,...pts.map(p=>2*(center.distanceTo(p)+.42)))
   return [...center.toArray(),yaw,tilt,span*max(1,(options.height||G.innerHeight||1)/(options.width||G.innerWidth||1))]
  }
 }
 return null
}
Q.shot=(mode,key,objects,options={})=>{
 for(const a of roster())if(subject(a,mode,key)){
  const who=[a];if(mode==='order'||mode==='pay')who.push(a.staff38)
  const pose=Q.visible(who,objects,options.span||3,options)
  if(pose)return {key,mode,pose,ids:who.map(v=>v.id),time:B.sim().clock}
 }
 return null
}
C.focus=(a,o,objects,w)=>Q.visible([a,...(o||[])],objects,w)

})(globalThis)
