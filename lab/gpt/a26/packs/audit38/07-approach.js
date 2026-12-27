;(function(G){
'use strict'
const E=G.Audit38
if(!E)return
// A point behind the counter can be free but disconnected from the public
// nav component. Move only invalid anchors, within the same counter frontage.
E.repair=(f,rows)=>{
 const n=f.nav,used=rows.map(h=>h.q)
 const fixes=f.repairs38=[]
 for(const h of rows){
  for(const prop of ['q','to']){
   const p=h[prop]
   if(!p||n.nearest(p[0],p[1],1.25,p[3],0)>=0)continue
   const alt=h[prop==='q'?'to':'q']
   let best=1e9,point=null
   for(let j=0;j<n.N;j++){
    const u=n.X[j],v=n.Y[j],d=Math.hypot(p[0]-u,p[1]-v)
    if(d>1.95||d>best||!n.free(u,v,.275))continue
    const other=alt?Math.hypot(alt[0]-u,alt[1]-v):.9
    if(other<.62||other>2.28||used.some(q=>q&&q!==p&&Math.hypot(q[0]-u,q[1]-v)<.6))continue
    const s=d+.75*Math.abs(other-.9)
    if(s<best){point=[u,v,alt?Math.atan2(alt[0]-u,alt[1]-v):p[2],-1];best=s}
   }
   if(!point)continue
   fixes.push({from:p.slice(0,3),to:point.slice(0,3),prop,kind:h.kind})
   h[prop]=point;used.push(point)
  }
 }
 return rows
}
})(globalThis)
