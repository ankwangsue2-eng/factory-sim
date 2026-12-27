;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const prepare=C.timed,release=C.release,queues=new WeakMap(),orders=new WeakMap()
Q.ready=(item,t)=>{
 const o=orders.get(item)
 if(!o||item!==o.item||!Number.isFinite(t)||t<o.t)return false
 o.sealed=t;return true
}
C.timed=(a,k,t,d,b)=>{
 prepare(a,k,t,d,b)
 if(!b||!a.f||!['bag','pickup'].includes(k))return
 const food=k==='pickup'&&a.meal6
 if(food&&!food.t1&&food.loc!=='hand'){
  a.target=b.target=null;a.pose=b.pose=10
  a.handOff38.done=false
  return
 }
 const item=a.new6
 if(!item||k==='pickup'&&!a.cup6||!a.target)return
 let set=queues.get(a.f);if(!set)queues.set(a.f,set=new Set)
 const id=item.id37??=++B.serial
 const o={a,b,k,t,d,item,id,goal:a.target,pa:a.pose,pb:b.pose}
 orders.set(item,o);set.add(o)
 // External producers can hold the exact object until their completion event.
 // Ordinary parcels are sealed in the first quarter of the existing service time.
 o.pack=min(.52,max(.16,d*.24))
 a.handOff38.done=false;a.handOff38.item=item.kind
 a.pose=b.pose=10;a.target=b.target=null
 a.handover=b.handover=0;a.offer5=b.offer5=0
 C.log('packing39',{id,kind:item.kind,k})
}
C.release=(a,b,m,t,p)=>{
 if(!m?.t1||m!==a.meal6||m.loc!=='pass'||a.f!==b.f)return false
 release(a,b,m,t,p);return true
}
Q.service=(frames,t)=>{
 for(const f of Object.values(frames)){
  const set=queues.get(f);if(!set?.size)continue
  for(const o of set){
   const {a,b,k,id,item}=o
   if(a.f!==f||b.f!==f||a.state!==k||a.new6!==item||b.new6!==item||a.handOff38!==b.handOff38){
    set.delete(o);orders.delete(item);continue
   }
   if(!o.sealed&&item.pending39!==true&&t>=o.t+o.pack)Q.ready(item,t)
   if(!(o.sealed<=t)){
    if(a.due<t+.375)a.due=b.due=t+.375
    continue
   }
   a.target=b.target=o.goal;a.pose=o.pa;b.pose=o.pb
   a.since=b.since=t;a.due=b.due=t+max(.75,o.d-o.pack)
   a.handOff38.done=true;a.handOff38.at=t
   C.log('sealed39',{id,kind:item.kind,t})
   set.delete(o);orders.delete(item)
  }
 }
}

})(globalThis)
