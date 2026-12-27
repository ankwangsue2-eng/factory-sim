;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {sin,cos,hypot,atan2,min,max,PI}=Math
const tickets=C.tickets=new Map()
C.resetters.push(()=>tickets.clear())
C.counter=(a,b,u,back=false)=>{
 const angle=atan2(b.x-a.x,a.y-b.y)
 const meet=[(a.x+b.x)*.5,1.137,-(a.y+b.y)*.5]
 const k=C.ease(u*2.33)*C.ease((1-u)*2.33)
 for(const [p,d,owns]of [[a,angle,back?u<.5:u>=.5],[b,angle+PI,back?u>=.5:u<.5]]){
  const x=meet[0]-p.x,z=meet[2]+p.y
  p.yaw=d
  p.handoff38={own:owns,k,back,x:x*cos(d)-z*sin(d),z:x*sin(d)+z*cos(d),y:meet[1],unit:u}
 }
}
C.specs=(a,o,put,give)=>{
 const q=o.handoff38
 if(!q){if(o.carry38)give('frames38',1);return}
 const dx=q.x,dz=q.z,v=q.k
 put(1,.165*(1-v)+dx*v,.91*(1-v)+q.y*v,.245*(1-v)+(dz-.016)*v,-.25,.14,1)
 if(q.own)give('frames38',1)
}
B.wrap(A,'centerList',(old,f,w,t,list)=>{
 const out=old(f,w,t,list)
 if(f>3||!out?.length)return out
 if(G.Audit39?.cinema)return G.Audit39.cinema(out,t,w,false)
 const scan=out.find(o=>o.r?.role==='usher'&&(o.r.group===2||o.g===2))
 const crowd=out.filter(o=>o.r?.role==='guest'&&(o.g===2||o.r.group===2)&&o.r.chair)
 if(!crowd.length)return out
 const day=B.show(2)?.start??0,scene=day+'/'+f
 let clerk
 if(scan&&crowd.some(o=>['drop','release'].includes(o.k)||o.q?.name==='out2'||o.x<24&&o.y>40)){
  // Same bin as the exit plan. This is a return desk, independent of the entrance scanner.
  clerk={...scan,id:7902,r:{...scan.r,id:7902,role:'usher'},x:20.26,y:47.53,yaw:PI/2,speed:0,h:.034,walk:0,k:'duty',item:'',handoff38:null}
  if(!out.some(q=>q.id===clerk.id))out.push(clerk)
 }
 if(scan)scan.handoff38=null
 for(const o of crowd){
  const id=scene+'/'+o.id
  let row=tickets.get(id)
  if(row&&row.at>t)tickets.delete(id),row=null
  o.handoff38=null;o.carry38=false
  if(o.k==='scan'&&scan&&hypot(o.x-scan.x,o.y-scan.y)<1.24){
   C.counter(o,scan,o.u)
   if(o.u>=.5&&!row){row={at:t,id,returned:false};tickets.set(id,row);C.log('3D-out',{id})}
  }else if(o.k==='drop'&&clerk&&hypot(o.x-clerk.x,o.y-clerk.y)<1.22){
   C.counter(o,clerk,o.u,true);o.glasses37=false
   if(o.u>=.5&&!row?.returned){tickets.set(id,{at:t,id,returned:true});C.log('3D-in',{id})}
  }else if(row&&!row.returned)o.carry38=!(o.sit>.3)
  if(row?.returned)o.glasses37=false
 }
 return out
})
})(globalThis)
