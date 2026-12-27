;(function(G){
'use strict'
const C=G.Audit38B,B=G.Audit37,A=G.Audit36;if(!C)return
const {sin,cos,hypot,min,max,floor}=Math
const tips=new Map(),freight=C.freight=[],seen=new Set(),yard=C.yard=[]
let serial=1
C.resetters.push(()=>{tips.clear();freight.length=yard.length=0;seen.clear()})
function prepare(f){
 if(f.units38)return f.units38
 const d=C.sites[f.key]
 if(!d)return
 function map(type,dist,inside=false){
  return d[type].map(([id,x,z,n,box])=>({id:f.key+'/'+type+'/'+id,x,z,n,q:C.near(f,x,z,dist,.34,inside?box:null)}))
 }
 const units=f.units38={bins:map('bins',3.4),wc:map('wc',5.4),dock:map('freight',8),back:map('staff',16,true)}
 if(f.key==='B1'&&!units.dock.some(o=>o.q)){
  for(const [i,x,z]of [['W',267,-45],['E',332,-45]])units.dock.push({id:'B1/service/'+i,n:'직원 통로 인계',q:C.near(f,x,z,12)})
 }
 for(const b of units.bins){
  if(!tips.has(b.id))tips.set(b.id,{used:0,cap:b.n,taken:0})
  b.data=tips.get(b.id)
 }
 return units
}
C.rooms=prepare
const close=(v,a)=>hypot(v.q[0]-a.x,v.q[1]-a.y)
C.disposeAt=(f,x,z,n=1,ref=null)=>{
 if(ref&&seen.has(ref)||n<1||!Number.isSafeInteger(n))return false
 const v=prepare(f)?.bins.filter(q=>q.q&&q.data.used+n<=q.data.cap).sort((p,q)=>hypot(p.x-x,p.z-z)-hypot(q.x-x,q.z-z))[0]
 if(!v)return false
 if(ref)seen.add(ref)
 v.data.used+=n
 C.log('waste-in',{id:v.id,n,used:v.data.used,cap:v.data.cap})
 return v.id
}
C.waste=(a,t,kind)=>{
 if(!a.f||!['return','clean','bag','wrapping','wash'].includes(kind))return
 if(kind==='bag'&&a.role!=='guest')return
 C.disposeAt(a.f,a.x,a.y,1,[A.generation,a.f.key,B.key(a),kind,a.since].join('/'))
}
function book(a,u,op,t){
 if(!u?.q||u.by&&u.by!==a.id&&t<u.until||a.f.nav.near(...u.q.slice(0,2),a,.57))return
 u.by=a.id;u.until=t+155;a.job38={u,op}
 return u.q.slice()
}
C.route=(a,t)=>{
 const f=a.f
 if(!f||a.role!=='patrol'||A.drill)return
 const r=prepare(f)
 if(!r)return
 if(a.job38?.u.by===a.id&&a.job38.u.until>t)return a.job38.u.q.slice()
 a.job38=null
 const find=(list,op)=>{for(const u of list.filter(o=>o.q).sort((l,r)=>close(l,a)-close(r,a))){const q=book(a,u,op,t);if(q)return q}}
 if(a.bale38)return find(r.dock,'freight')
 if(a.kind6==='미화'){
  const bin=find(r.bins.filter(b=>b.data.used>=Math.ceil(b.n*.66)),'bin')
  if(bin)return bin
  const wc=C.inspection?.(a,t,r,book)
  if(wc)return wc
  if((a.binAt38||0)<=t)return find(r.bins.filter(b=>b.data.used),'bin')
 }
 if(f.key==='B1'&&(a.kind6==='입고'||a.kind6==='미화')){
  const ready=freight.find(o=>o.arrive<=A.now&&!o.unloaded)
  if(ready){
   const q=find(r.back.filter(o=>o.n.includes('하역')),'unload')
   if(q){a.job38.bag=ready;return q}
  }
  if(a.kind6==='입고'){
   const order=['직원 탈의','하역','창고','직원식당','직원 휴게']
   const name=order[(a.stop38||0)%order.length]
   return find(r.back.filter(o=>o.n.includes(name)),'staff')
  }
 }
}
C.arrived=(a,t,stop)=>{
 const j=a.job38
 if(!j)return
 const {u,op}=j
 a.job38=null
 if(u.by!==a.id||close(u,a)>.5)return false
 u.by=null
 const f=a.f
 if(op==='bin'){
  if(!u.data.used||a.bale38)return false
  const n=u.data.used
  a.bale38={id:serial++,level:f.key,bin:u.id,n,by:B.key(a)}
  u.data.taken+=n;u.data.used=0;a.binAt38=t+38
 }else if(op==='freight'){
  if(!a.bale38)return false
  freight.push({...a.bale38,via:u.id,sent:A.now,arrive:A.now+.45+.115*(parseInt(f.key)||0),unloaded:false})
  a.bale38=null
 }else if(op==='unload'){
  if(j.bag.unloaded||j.bag.arrive>A.now)return false
  j.bag.unloaded=true;yard.push({...j.bag,received:A.now,byDock:B.key(a),dock:u.id})
 }else if(op==='staff')a.stop38=(a.stop38||0)+1
 else if(op==='wc')return C.completeWC(a,t,stop,u)
 stop(a,'inspect36',op==='staff'?19:17,op==='bin'?3:2)
 a.duty36=op;a.board36=false
 C.log(op,{by:B.key(a),k:f.key,at:u.id,label:u.n,t,x:a.x,z:a.y})
 return true
}
B.wrap(A,'inspection',(old,a,t)=>C.route(a,t)??old(a,t))
B.wrap(A,'staffAction',(old,a,t,stop,play)=>{
 if(!A.drill&&C.arrived(a,t,stop))return true
 const ok=old(a,t,stop,play)
 if(ok&&a.duty36==='waste'&&!a.bale38)a.duty36='mop'
 return ok
})
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 if(a.bale38){
  const [x,y,z]=C.palm(j,M,n,0,.084)
  part(x,y-.022,z,.055,.056,.058,a.ra,0x303941)
  part(x,y-.175,z,.242,.249,.218,a.ra,0x252d34)
  part(x,y-.063,z,.139,.052,.148,a.ra,0x343c47)
 }
})
})(globalThis)
