;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const desk=Q.returnPost=[20.64,48.19,.034],id=7902
Q.post=pl=>pl.station(id,'usher',desk,atan2(.62,.69),2)
// Use the exit marshal from the route planner for the entire shift.
const history=new WeakMap()
Q.cinema=(items,t,w,cycle=false)=>{
 if(!items?.length||!w)return items
 let ticket=history.get(w)
 if(!ticket||ticket.t>t){ticket={t,rows:new Map()};history.set(w,ticket)}
 ticket.t=t
 const room=o=>(o.r?.group||o.g)===2
 const scan=items.find(o=>room(o)&&o.r?.role==='usher'&&o.id!==id)
 let clerk=items.find(o=>o.id===id)
 if(!clerk&&cycle&&scan){
  clerk=w.at(t).find(o=>o.id===id)
  if(clerk){items=items.slice();items.push(clerk)}
 }
 if(clerk)clerk.handoff38=null
 if(scan)scan.handoff38=null
 for(const a of items){
  if(a.r?.role!=='guest'||!room(a))continue
  a.handoff38=null;a.carry38=false
  const k=a.id,back=a.k==='drop',b=back?clerk:scan
  let row=ticket.rows.get(k)
  if((back||a.k==='scan')&&b&&!b.handoff38&&hypot(a.x-b.x,a.y-b.y)<1.24){
   C.counter(a,b,a.u,back)
   a.glasses37=false
   if(a.u>=.5&&(!row||row.back!==back)){
    ticket.rows.set(k,{back,t});C.log(back?'3D-in':'3D-out',{id:k,staff:b.id})
   }
  }else if(row&&!row.back){a.carry38=!(a.sit>.3);a.glasses37=!a.carry38}
  else if(row?.back)a.glasses37=false
 }
 return items
}
const specs=C.specs
C.specs=(a,o,put,give)=>{
 if(a)a.frame39=null
 const h=o.handoff38
 if(!h)return specs(a,o,put,give)
 // Both participants use their right hand. Facing each other gives opposite rims.
 const f=h.k,x=-.068,y=1.137,z=h.z,scale=a?.stature||1
 put(0,(-.167*(1-f)+x*f)/scale,(.94*(1-f)+y*f)/scale,(.241*(1-f)+z*f)/scale,0,-.12,1)
 if(h.own)give('frames38',0)
 {
  if(a)a.frame39={f,x,z,y,yaw:o.yaw+((h.unit>=.5)!==h.back?0:PI)}
 }
}
Q.rim=(obj,a)=>{
 const q=a.frame39
 // Keep the bridge stationary when ownership changes between hands.
 obj.position.x-=cos(a.ra)*q.x
 obj.position.z+=sin(a.ra)*q.x
 if(q.f>.999&&q.center)obj.position.fromArray(q.center)
 obj.rotation.set(0,q.yaw,0,'YXZ')
}

})(globalThis)
