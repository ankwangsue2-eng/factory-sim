'use strict'
module.exports=function trim(group){
 // B1 static packing only. Orthographic cameras are above the floor.
 // Keep the original light bake; this optimization never feeds the shadow pass.
 const tris=[], faces=new Map(), sheets=[], cells=new Map(),stats={}
 const put=(m,k,val)=>{let bucket=m.get(k);if(!bucket)m.set(k,bucket=[]);bucket.push(val)}
 const dir=(x,y,z)=>Math.abs(x)>=Math.abs(y)?(Math.abs(x)>Math.abs(z)?(x>0?1:-1):(z>0?3:-3)):(Math.abs(y)>Math.abs(z)?(y>0?2:-2):(z>0?3:-3))
 for(const [id,obj] of group.children.entries()){
  const g=obj.geometry,m=obj.material,a=g.attributes,p=a.position.array
  if(m.toneMapped===false||!a.normal||m.side!==0||m.transparent||m.alphaTest>0||m.depthWrite===false||g.index)continue
  const fine=obj.name==='fine'
  const seen=new Map()
  for(let j=0;j<p.length;j+=9){
   const a1=p[j],b1=p[j+1],c1=p[j+2],a2=p[j+3],b2=p[j+4],c2=p[j+5],a3=p[j+6],b3=p[j+7],c3=p[j+8]
   const x=(b2-b1)*(c3-c1)-(c2-c1)*(b3-b1),y=(c2-c1)*(a3-a1)-(a2-a1)*(c3-c1),z=(a2-a1)*(b3-b1)-(b2-b1)*(a3-a1)
   const triangle={id,j,fine,x,y,z,dx:x!==0?Math.sign(x):0,dy:y!==0?Math.sign(y):0,dz:z!==0?Math.sign(z):0,x0:Math.min(a1,a2,a3),x1:Math.max(a1,a2,a3),y0:Math.min(b1,b2,b3),y1:Math.max(b1,b2,b3),z0:Math.min(c1,c2,c3),z1:Math.max(c1,c2,c3)}
   tris.push(triangle)
   if(x===0&&z===0&&y<=0){triangle.skip='down';continue}
   const key=p.subarray(j,j+9).toString()
   if(m.depthFunc===3&&seen.has(key))seen.get(key).skip='dup'
   seen.set(key,triangle)
   if((x===0)+(y===0)+(z===0)!==2)continue
   const {x0,x1,z0,z1,y0,y1}=triangle
   if(![a1,a2,a3].every(v=>v===x0||v===x1)||
      ![b1,b2,b3].every(v=>v===y0||v===y1)||
      ![c1,c2,c3].every(v=>v===z0||v===z1))continue
   const area=(x1-x0)*(z1-z0)+(x1-x0)*(y1-y0)+(z1-z0)*(y1-y0)
   if(Math.abs(x+y+z)!==area)continue
   const d=dir(x,y,z)
   const cx=a1+a2+a3-(x0+x1),cy=b1+b2+b3-(y0+y1),cz=c1+c2+c3-(z0+z1)
   const fx=x1+x0-cx,fy=y1+y0-cy,fz=z1+z0-cz
   const k=[d,x0,x1,y0,y1,z0,z1,+fine].join()
   const kk=[k,cx,cy,cz].join()
   const back=faces.get([k,fx,fy,fz].join())
   if(back){
    faces.delete([k,fx,fy,fz].join())
    sheets.push({x0,x1,y0,y1,z0,z1,d,fine,triangles:[back,triangle]})
   }
   else faces.set(kk,triangle)
  }
 }
 // A buried surface is shielded in every upper-hemisphere direction by
 // four vertical opaque sheets and their exact cap. Fine-only enclosures
 // must never remove a face from the overview where that detail is off.
 const walls=new Map()
 for(const q of sheets){
  if(q.d===2)continue
  const v=[q.d,q.x0,q.x1,q.y1,q.z0,q.z1].join()
  put(walls,v,q)
 }
 const scan=(t,fn)=>{
  for(let x=Math.floor(t.x0/2);x<=Math.floor(t.x1/2);x++)for(let z=Math.floor(t.z0/2);z<=Math.floor(t.z1/2);z++)fn(x*2000+z)
 }
 for(const q of sheets){
  if(q.d!==2)continue
  const {x0,x1,y1,z0,z1}=q
  const keys=[[-1,x0,x0,y1,z0,z1],[1,x1,x1,y1,z0,z1],[-3,x0,x1,y1,z0,z0],[3,x0,x1,y1,z1,z1]]
  const sides=keys.map(key=>walls.get(key.join()))
  if(sides.some(a=>!a))continue
  const lst=sides.map(a=>a.reduce((b,c)=>b.y0<c.y0?b:c))
  const y0=Math.max(...lst.map(f=>f.y0)),fine=q.fine||lst.some(f=>f.fine)
  const b={x0,x1,y0,y1,z0,z1,fine}
  scan(b,key=>put(cells,key,b))
 }
 for(const t of tris){
  if(t.skip)continue
  const key=Math.floor(t.x0/2)*2000+Math.floor(t.z0/2)
  for(const b of cells.get(key)||[]){
   if((b.fine&&!t.fine)||t.x0<b.x0||t.x1>b.x1||t.z0<b.z0||t.z1>b.z1||t.y0<b.y0||t.y1>b.y1)continue
   // Any outward normal means this surface could still be visible.
   if((t.dx>0&&t.x0===b.x1)||(t.dx<0&&t.x1===b.x0)||(t.dy>0&&t.y0===b.y1)||(t.dz>0&&t.z0===b.z1)||(t.dz<0&&t.z1===b.z0))continue
   t.skip='buried';break
  }
 }
// The following steps re-use the original vertices and keep all attributes.
 // A section is eligible only when every non-position attribute is constant.
 const submesh=group.children.map(o=>o.geometry)
 for(const t of tris){
  if(t.skip)continue
  const a=submesh[t.id].attributes
  if((t.dx!==0)+(t.dy!==0)+(t.dz!==0)!==1)continue
  const key=[t.id]
  let uniform=true
  for(const [field,v] of Object.entries(a)){
   if(field==='position')continue
   const i=v.itemSize*t.j/3,k=v.itemSize,h=v.array
   for(let n=i;n<i+k;n++){
    if(h[n]!==h[n+k]||h[n]!==h[n+2*k])uniform=false
    key.push(h[n])
   }
  }
  if(!uniform)continue
  t.code=key.join()
  const p=a.position.array
  t.points=[t.j/3,t.j/3+1,t.j/3+2]
  t.coords=t.points.map(i=>[p[3*i],p[3*i+1],p[3*i+2]])
 }
 // Replace fans on axis-aligned convex polygon caps by triangulating along
 // their original rim. Require a single oriented cycle and strict convexity.
 const fans=new Map()
 for(const t of tris)if(t.code){
  for(let s=0;s<3;s++){
   const axis=t.dx?0:t.dy?1:2
   put(fans,[t.code,axis,t.coords[s]].join(),[t,s])
  }
 }
 for(const list of fans.values()){
  if(list.length<3||list.length>48||list.some(([t])=>t.skip||t.changed))continue
  const t=list[0][0],axis=t.dx?0:t.dy?1:2,u=(axis+1)%3,v=(axis+2)%3
  const sign=[t.dx,t.dy,t.dz][axis]
  const walk=new Map()
  for(const [f,s]of list){
   const start=f.coords[(s+1)%3],end=f.coords[(s+2)%3]
   walk.set(start.join(),{start,end,next:end.join(),index:f.points[(s+1)%3]})
  }
  if(walk.size!==list.length)continue
  const rim=[],first=walk.keys().next().value
  let next=first
  while(walk.has(next)){
    const edge=walk.get(next)
    walk.delete(next);rim.push(edge);next=edge.next
  }
  if(walk.size||first!==next)continue
  const left=(a,b,c)=>sign*((b[u]-a[u])*(c[v]-a[v])-(b[v]-a[v])*(c[u]-a[u]))
  if(rim.some(({start,end,next})=>rim.some(({start:p})=>p!==start&&p.join()!==next&&left(start,end,p)<=0)))continue
  for(let i=0;i<list.length;i++){
   const f=list[i][0]
   if(i>=list.length-2)f.skip='fan'
   else f.points=[rim[0].index,rim[i+1].index,rim[i+2].index]
   f.changed=true
  }
 }
 // Only join rectangles sharing one full side. Coplanar triangles keep the
 // original winding, normal, tint and material; neither outer edge can move.
 let rects=sheets.filter(q=>{
  const [a,b]=q.triangles
  // Preserve wall tessellation near the north toilets and the SE door returns.
  // Coincident wall finishes there rely on the original depth interpolation.
  if((a.dx||a.dz) && ((a.x1>=322 && a.x0<=336 && a.z0<-37 && a.z1>=-58) ||
      (a.x1>=342 && a.x0<=351 && a.z0<=49 && a.z1>=37)))return false
  return a.code&&a.code===b.code&&!a.changed&&!b.changed
 })
 for(const ax of ['x','y','z','x','y','z']){
  const rows=new Map()
  const lo=ax+'0',hi=ax+'1'
  for(const q of rects){
   if(q[lo]===q[hi])continue
   const k=[q.triangles[0].code,q.d]
   for(const c of ['x','y','z'])if(c!==ax)k.push(q[c+'0'],q[c+'1'])
   put(rows,k.join(),q)
  }
  for(const row of rows.values()){
   if(row.length<2)continue
   row.sort((a,b)=>a[lo]-b[lo])
   let q=row[0]
   for(let j=1;j<row.length;j++){
    const r=row[j]
    if(q[hi]!==r[lo]){q=r;continue}
    const points=new Map(),arr=submesh[q.triangles[0].id].attributes.position.array
    for(const f of [q,r])for(const t of f.triangles)for(const idx of t.points)points.set(arr.subarray(idx*3,idx*3+3).join(),idx)
    const axis='xyz'.indexOf(ax)
    for(const t of q.triangles){
     t.points=t.points.map(index=>{
      const p=Array.from(arr.subarray(3*index,3*index+3))
      if(p[axis]===q[hi])p[axis]=r[hi]
      const newIndex=points.get(p.join())
      if(newIndex===undefined)throw Error('missing original boundary vertex')
      return newIndex
     })
     t.changed=true
    }
    q[hi]=r[hi]
    for(const t of r.triangles)t.skip='sharedEdge'
    r.dead=true
   }
  }
  rects=rects.filter(q=>!q.dead)
 }
 const all=submesh.map(g=>g.getAttribute('position').count/3)
 const before=all.reduce((a,b)=>a+b,0)
 const masks=submesh.map(()=>[])
 for(const t of tris){
   if(t.skip)stats[t.skip]=(stats[t.skip]||0)+1
   if(t.skip||t.changed)masks[t.id][t.j/9]=t.skip?[]:t.points
 }
 for(const [id,g] of submesh.entries()){
  const changes=masks[id]
  if(!changes.length)continue
  const indices=[]
  for(let i=0;i<all[id];i++){
   if(changes[i])indices.push(...changes[i])
   else indices.push(3*i,3*i+1,3*i+2)
  }
  // Preserve the exact pre-trim bounding sphere for sorting and culling.
  if(!g.boundingSphere)g.computeBoundingSphere()
  for(const [k,attr] of Object.entries(g.attributes)){
   const old=attr.array,n=attr.itemSize
   const dst=new old.constructor(indices.length*n)
   let row=0
   for(const idx of indices)for(let j=idx*n;j<(idx+1)*n;j++)dst[row++]=old[j]
   attr.array=dst;attr.count=indices.length;attr.needsUpdate=true
  }
 }
 const after=submesh.reduce((total,g)=>total+g.getAttribute('position').count/3,0)
 if(after+Object.values(stats).reduce((a,b)=>a+b,0)!==before)throw Error('Inconsistent triangle count')
 return {before,after,saved:before-after,counts:stats,meshes:submesh.length}
}
