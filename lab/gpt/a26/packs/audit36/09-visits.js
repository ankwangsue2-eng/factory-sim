;(function(G){
const A=G.Audit36;if(!A?.on)return
// Use the original graph of walkable approach points for people who have no seat.
A.origin=(f,id,random)=>{
 if(!f.spawn36)f.spawn36=[...f.moves.map(o=>o.into),...f.p.walk,...f.visits.map(o=>o.q)].filter(p=>p&&Number.isFinite(p[0]+p[1]))
 const L=f.spawn36
 if(!L.length)return
 for(let i=0;i<28;i++){
  const k=(id*17+i*11)%L.length,[x,z,a]=L[k]
  if(f.nav.free(x,z,.40)&&!f.nav.near(x,z,null,.92)&&!(f.p.keep6||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<1.2))return [x,z,Number.isFinite(a)?a:0]
 }
}
const old=A.assign
A.assign=(f,active)=>{
 old(f,active)
 const langs=['en','ja','zh','vi']
 let i=0
 for(const a of active){
  if(a.f!==f||a.role!=='guest'||a.fam6||a.wheel36||a.cane36||a.id%17!==5)continue
  a.locale36=langs[(i++)%langs.length];a.tour36=true
 }
}
A.visitorMessage={en:'Visitor information',ja:'館内案内',zh:'楼层指南',vi:'Hướng dẫn mua sắm'}
const extra=A.props36
A.props36=(a,j,m,part,g,n,t)=>{
 extra(a,j,m,part,g,n,t)
 if(!a.tour36||!['look','view','consult'].includes(a.state)||a.reach6||a.target||a.hand7)return
 if(a.carry6?.some(q=>q.side===-1))return
 let h=j*n+11*12
 const x=m[h+3],y=m[h+7],z=m[h+11]
 part(x,y-.043,z,.111,.158,.009,a.ra,0xeae3cc)
 part(x,y-.013,z+.007,.092,.019,.011,a.ra,0x2b655e)
}
A.cartLog=(a,stage)=>{
 A.loans36??=new Map()
 if(stage==='return')A.loans36.delete(a.id)
 else A.loans36.set(a.id,{start:A.now,floor:a.f?.key})
 A.emit('cart-'+stage,a,{inUse:A.loans36.size})
}
})(globalThis)
