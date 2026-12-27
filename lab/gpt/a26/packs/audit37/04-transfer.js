;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37;if(!B)return
const {max,min,hypot,sin,cos}=Math
// Persist identities and purchase history, never meshes, render targets or stale goals.
B.park=(k,live)=>{
 if(!live?.sim||B.identity())return
 const I=B.identity()
 const rows=new Map()
 for(const a of live.sim.roster)if(a.f&&a.f.key===k){
  const carry=a.carry6?.map(({m,f8,...v})=>({...v}))
  rows.set(a.id,{id:B.key(a),role:a.role,actor:a.id,look:a.look?.slice(),body6:a.body6,face6:a.face6,stature:a.stature,build:a.build,work6:a.work6,carry,bag:a.hasBag,
   x:a.x,z:a.y,yaw:a.a,standing:a.chair<0&&!a.fam6&&!a.station&&!a.cart7&&!a.party29&&a.role==='guest'&&!a.hand7&&!a.s})
 }
 B.stays.set(k,rows)
}
B.restore=(f,pool)=>{
 if(B.identity())return
 const rows=B.stays.get(f.key)
 if(!rows)return
 for(const a of pool){
  if(a.f!==f)continue
  const o=rows.get(a.id)
  if(!o||a.role!==o.role||a.work6!==o.work6||a.fam6||a.party29)continue
  const r=B.identity()?.records.get(o.id)
  if(r&&r.actor&&r.actor!==a&&r.actor.f?.key!==f.key)continue
  if(r)B.identity().tag(r,a)
  for(const k of ['look','body6','face6','stature','build'])if(o[k]!=null)a[k]=o[k]
  if(o.standing&&!a.s&&!a.cart7&&!a.hand7&&!a.station&&a.chair<0){
   a.carry6=o.carry;a.hasBag=o.bag
   const n=f.nav
   if(a.state==='stroll'&&B.free(f,[o.x,o.z],.41)&&!n.near(o.x,o.z,a,.83)){
    n.remove(a);a.x=a.rx=a.px=o.x;a.y=a.ry=a.py=o.z;a.a=a.ra=a.pa=o.yaw;n.insert(a)
    a.field=a.via=null;a.best=Infinity
   }
  }
 }
 B.stays.delete(f.key)
}
B.wrap(A,'assign',(old,f,pool)=>{
 old(f,pool);B.restore(f,pool)
 for(const h of f.hosts||[])if(h.agent&&/쇼룸|차량|시승|상담실/.test(h.duty36||''))h.agent.work6='office'
})
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 if(a.state==='clean'){
  const i=j*n+14*12
  const x=M[i+3]+M[i+1]*.606,y=M[i+7]+M[i+5]*.606,z=M[i+11]+M[i+9]*.606
  part(x,y-.051,z,.061,.118,.045,a.ra,0x64988f)
  part(x,y+.025,z,.024,.042,.026,a.ra,0xd9f3ed)
  part(x+.018*sin(a.ra),y+.058,z+.018*cos(a.ra),.029,.028,.069,a.ra,0x204742)
 }
 if(a.restock36&&!G.Audit38B){
  const i=j*n+11*12
  part(M[i+3]+M[i+1]*.71,M[i+7]+M[i+5]*.71-.05,M[i+11]+M[i+9]*.71,.144,.11,.099,a.ra,0xc99766)
 }
})
// Check the actual sight line if the caller supplies the current layer's opaque occluders.
B.camera=(a,occlusion,w=1.5)=>{
 const T=G.THREE,p=new T.Vector3(a.rx,(a.f.p.ground||G.PEOPLE_FLOOR?.[a.f.key]?.ground||0)+1.08,a.ry)
 let best=null
 for(const d of [1.33,-1.33,.72,-.72,2,-2])for(const tilt of [.32,.57,.76]){
  const yaw=a.ra+d,ray=new T.Raycaster(p,new T.Vector3(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)),.07,32)
  if(occlusion?.length&&ray.intersectObjects(occlusion,true).some(hit=>hit.object.visible&&hit.object.material?.opacity>.45))continue
  const n=B.sim().active.filter(b=>b!==a&&b.f===a.f&&ray.ray.distanceToPoint(new T.Vector3(b.rx,p.y,b.ry))<.31).length
  if(!best||n<best.n)best={pose:[p.x,p.y,p.z,yaw,tilt,w],n}
 }
 return best?.pose
}
B.consume=(a,s,touch)=>{
 if(!a||!s||s.where!=='bag')return false
 const k=a.f.key,sku=s.sku||s.kind||s.name||s.id
 const exact=k+'/'+sku,common=k+'/공용',q=B.stock.has(exact)?exact:common
 const supplied=G.Cart34?.api?.cart34?.rows?.some(r=>r.level===k&&((r.item??r.goods??r.sku)==null||r.item===sku||r.goods===sku||r.sku===sku))
 if(supplied&&!B.stock.get(q))return false
 if(!touch.fill(s))return false
 if(B.stock.get(q)>0)B.stock.set(q,B.stock.get(q)-1)
 A.emit('restock37',a,{sku,inventory:supplied?'supply34':'local'})
 return true
}
B.serve=(a,t)=>{
 const dst=a.ticket?.a
 if(!dst||!dst.slot?.q)return
 const p=dst.slot.q
 const pass=G.Kitchen35Pass?.closest?.(a.f.key,a.station?.pickup?.[0]??a.x,a.station?.pickup?.[1]??a.y)
 dst.meal37={server:B.key(a),who:B.key(dst),pass:pass?.id,at:t,seat:p.slice(0,3)}
 B.visit(dst,a.station.title||'식탁')
 for(const o of a.ticket.more||[]){
  if(o.a?.state!=='menu'||!o.a.slot?.q)continue
  o.a.meal37={...dst.meal37,who:B.key(o.a),seat:o.a.slot.q.slice(0,3)}
  B.visit(o.a,a.station.title||'식탁')
 }
}
B.glasses=new Map()
B.wrap(A,'centerList',(old,f,w,t,list)=>{
 const out=old(f,w,t,list)
 if(f<=3){
  const sess=B.show(2),key=sess?.start
  for(const o of out)if(o.g===2&&o.r?.role==='guest'&&o.r.chair&&sess){
   let token=key+'/'+o.id
   if(!B.glasses.has(token))B.glasses.set(token,{token,issued:A.now,until:sess.end})
   o.glasses37=A.now<sess.end
  }
  for(const [k,v]of B.glasses)if(v.until<=A.now){B.glasses.delete(k);A.emit('glasses-back',null,{token:k})}
 }
 return out
})
})(globalThis)
