;(function(G){
'use strict'
const E=G.Audit38,B=G.Audit37,A=G.Audit36
if(!E)return
// Cart34 schedules a carton, Supply33 is authoritative for each lot inside.
const books=new WeakMap()
E.stock=(engine,t=engine?.now)=>{
 if(!engine?.cart34?.rows)return null
 let d=books.get(engine)
 if(!d||t<d.last){
   d={seen:new Set(),lots:[],stock:new Map(),last:t,missing:[],refused:[],pending:[]}
   books.set(engine,d)
 }
 if(engine.book.lots.size===d.count&&t<d.next){d.last=t;return d}
 d.count=engine.book.lots.size;d.next=Infinity;d.revision=(d.revision||0)+1
 d.last=t;d.pending=[];d.missing=[];d.refused=[]
 for(const trip of engine.trips||[]){
  if(trip.collect)continue
  const row=engine.cart34.rows.find(v=>v.level==='B1'&&v.key===trip.id&&v.read(v.arr)?.ref===trip)
  if(!row||!trip.rows?.length){d.missing.push(trip.id);continue}
  if(row.arr>t)d.next=Math.min(d.next,row.arr)
  if(trip.refused){d.refused.push(trip.id);continue}
  for(const [index,u] of trip.rows.entries()){
   const id=trip.id+'/'+index
   if(d.seen.has(id))continue
   if(!(t>=row.arr)||!engine.book.lots.has(id)){d.pending.push(id);continue}
   const lot=engine.book.lots.get(id)
   if(!(lot.n>0)||lot.n!==u.n||lot.sku!==u.sku){d.missing.push(id);continue}
   d.seen.add(id);d.lots.push({id,site:u.site,level:u.level,sku:u.sku,n:u.n,vehicle:trip.id,arrival:row.arr})
   const k=u.level+'/'+u.sku
   d.stock.set(k,(d.stock.get(k)||0)+lot.n)
  }
 }
 E.manifest=d;return d
}
let did,revision,applied=0,planned=new Set()
const original=B.receiving
B.receiving=m=>{
 const v=G.Cart34?.api||G.supply33
 if(!v?.cart34?.rows||!v.trips||!v.book?.lots){did=null;return original?.(m)}
 const t=E.stock(v,v.now??m)
 if(did===t&&revision===t.revision)return
 if(did!==t){
   B.stock.clear();applied=0;planned=new Set()
   for(const trip of v.trips)if(!trip.collect)for(const lot of trip.rows||[])planned.add(lot.level+'/'+lot.sku)
 }
 did=t;revision=t.revision
 // Apply only new lots. Previously consumed units must stay consumed.
 while(applied<t.lots.length){
   const lot=t.lots[applied++],k=lot.level+'/'+lot.sku
   B.stock.set(k,(B.stock.get(k)||0)+lot.n)
 }
}
const consume=B.consume
B.consume=(a,s,touch)=>{
 if(!did)return consume?.(a,s,touch)
 if(!a||!s||s.where!=='bag')return false
 const sku=s.sku||s.kind||s.name||s.id,k=a.f.key+'/'+sku
 const supplied=planned.has(k)
 if(supplied&&!(B.stock.get(k)>0))return false
 if(!touch.fill(s))return false
 if(supplied)B.stock.set(k,B.stock.get(k)-1)
 A.emit('restock37',a,{sku,inventory:supplied?'supply34':'local'})
 return true
}
})(globalThis)
