/* The existing supply33 ledger owns quantities. Do not turn a trip into a unit. */
;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {hypot,atan2,min,max,sin,cos}=Math
const reservations=new Map(),order=new Map()
C.resetters.push(()=>{reservations.clear();order.clear()})
const keyOf=(f,s)=>f.key+':'+s.i
const ledger=()=>G.supply33?.stores||G.Cart34?.api?.stores
const get=(f,s)=>ledger()?.locations?.get(keyOf(f,s))
C.receipts=order
C.order=(f,i,sku,qty,reference)=>{
 if(!reference||order.has(reference)||!Number.isSafeInteger(qty)||qty<=0)return false
 order.set(reference,{f,i,sku,qty,taken:0});return true
}
C.available=(f,s)=>{
 const v=get(f,s)
 if(v)return ledger().canFill(f.key,s.i)?{v,sku:v.sku,site:v.warehouse}:null
 for(const [ref,r]of order)if(r.f===f.key&&r.i===s.i&&r.sku===(s.sku||s.name)&&r.qty>r.taken)return {r,ref,sku:r.sku,site:ref}
 return null
}
C.pickStock=(a,s,go)=>{
 if(!a?.f||s.where!=='bag'||s.runner36)return false
 const f=a.f,key=keyOf(f,s),unit=C.available(f,s)
 if(!unit||reservations.has(key))return false
 let q,site
 for(const o of [...C.sites[f.key].stores,...C.sites[f.key].freight].sort((l,r)=>hypot(l[1]-a.x,l[2]-a.y)-hypot(r[1]-a.x,r[2]-a.y))){
  const p=C.near(f,o[1],o[2],5)
  if(p&&!f.nav.near(p[0],p[1],a,.62)&&C.path(f.nav,a.x,a.y,...p.slice(0,2))){q=p;site=o;break}
 }
 if(!q)return false
 reservations.set(key,{a,s,unit,site})
 a.stock38={key,unit,q,s,site};s.runner36=a
 go(a,'source38',q);return true
}
C.cancelStock=a=>{
 const r=a.stock38
 if(!r)return
 reservations.delete(r.key)
 if(r.s.runner36===a)r.s.runner36=null
 a.load38=a.stock38=a.restock36=null
}
C.dispatch=(a,t,go,stop)=>{
 const r=a.stock38
 if(!r)return
 if(a.state==='source38'){
  if(hypot(a.x-r.q[0],a.y-r.q[1])>.39||!C.available(a.f,r.s)){C.cancelStock(a);stop(a,'ready',10,1);return}
  stop(a,'take38',17,1.2);return
 }
 if(a.state==='take38'){
  if(!C.available(a.f,r.s)){C.cancelStock(a);stop(a,'ready',10,1);return}
  a.load38=r.unit.sku;a.restock36=r.s;C.log('collect',{slot:r.key,sku:a.load38,from:r.site[3],by:B.key(a),t})
  go(a,'stock36',[r.s.x,r.s.z,r.s.a,-1])
 }
}
const prior=B.consume
B.consume=(a,s,touch)=>{
 const r=a.stock38
 if(!r)return false
 if(!Number.isFinite(a.x+a.y+s.x+s.z)||!a.load38||a.restock36!==s||r.s!==s||s.where!=='bag'||hypot(a.x-s.x,a.y-s.z)>.39)return false
 const u=C.available(a.f,s)
 if(!u||u.sku!==a.load38)return false
 if(u.v){
  if(!touch.spots?.includes(s)||!touch.needs(Infinity,0).includes(s))return false
  const api=ledger()
  if(!api.confirm(a.f.key,s.i))return false
  if(s.where==='bag'&&!touch.fill(s))throw Error('supply33 / shelf disagreement '+r.key)
 }else{
  if(!touch.fill(s))return false
  u.r.taken++
 }
 C.log('fill',{slot:r.key,sku:a.load38,from:u.site,by:B.key(a)})
 return true
}
C.restock=(a,touch,stop)=>{
 B.consume(a,a.stock38.s,touch)
 C.cancelStock(a);stop(a,'ready',17,1.4)
}
// Keep unloading separate from the commercial books already maintained by supply33.
B.receiving=now=>{
 const api=G.Cart34?.api
 for(const r of api?.cart34?.rows||[]){
  if((api.now??now)<r.arr||!r.key||!Array.isArray(r.items))continue
  for(const [j,p] of r.items.entries())if(Number.isInteger(p.i)&&p.sku)C.order(r.level,p.i,p.sku,p.qty,r.key+'/'+r.arr+'/'+j)
 }
}
})(globalThis)
