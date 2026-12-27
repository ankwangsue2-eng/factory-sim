// The standalone viewer keeps local y=0 at the selected floor; the native pit
// is built in absolute coordinates. Retain the entire exposed underside of
// the original game mesh, including each descending ramp and its 0.6 m beam.
function setupRamps7(){
 const bottom=Math.min(0,new T.Box3().setFromObject(game.group).min.y)
 makePit(plan.y,bottom)
 pit.position.y=-plan.y
 pit.updateMatrix()
 if(!boot.debug)return
 const result=checkRamps7(bottom),report=window.b5Quality
 report.ramps=result
 report.errors.push(...result.errors)
 report.pass=report.pass&&!result.errors.length
}
function checkRamps7(bottom){
 const P=plan.park,slabs=P.floor?.length?P.floor:plan.plate
 const errors=[],paths=[],links=game.nav.links.filter(l=>l.k==='ramp')
 const check=(ok,id)=>{if(!ok)errors.push(LEVEL+' 램프 '+id)}
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const close=(a,b)=>Math.abs(a-b)<1e-5
 const key=pts=>pts.map(p=>p.map(Math.fround).join(',')).sort().join(';')
 const deck=new Map,slabSide=new Set
 const pitFloor=pit.geometry.attributes.position.getY(24)+pit.position.y
 check(close(pitFloor,Math.min(-.35,bottom-.05))&&pitFloor<bottom,'구덩이 바닥')
 check(plan.n===LEVEL&&links.length===P.rampList.length&&
   new Set(links.map(l=>l.id)).size===links.length,'층과 연결점 수')
 if(LEVEL==='B2')check(eq(P.rampList.map(r=>r.id).sort(),['D23','IN','OUT','U32']),'B2 상행·하행·진입·진출')
 // Read the actual Three.js triangle buffers after the model has been built.
 // Compare the float32 values as stored by the renderer, including diagonal,
 // winding-independent triangle identity, and both sides of the slab cuts.
 game.group.updateMatrixWorld(true)
 game.group.traverse(o=>{
  const at=o.geometry?.attributes
  if(!o.isMesh||!at?.tid||o.isInstancedMesh)return
  const {position:p,tid}=at
  const vertex=k=>new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld).toArray()
  for(let i=0;i<p.count;i+=3){
   const id=tid.getX(i)
   if(id===5){
    const k=key([vertex(i),vertex(i+1),vertex(i+2)])
    deck.set(k,(deck.get(k)||0)+1)
   }else if(!id){
    const a=p.getY(i),b=p.getY(i+1),c=p.getY(i+2)
    if(Math.max(a,b,c)===0&&close(Math.min(a,b,c),-.3))slabSide.add(key([vertex(i),vertex(i+1),vertex(i+2)]))
   }
  }
 })
 const face=(set,a,b,c,d)=>set.has(key([a,b,c]))&&set.has(key([a,c,d]))
 let slabEdges=0
 for(const pg of slabs)for(const ring of pg)for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
  check(face(slabSide,[x,0,z],[u,0,v],[u,-.3,v],[x,-.3,z]),'바닥판 절단면 '+slabEdges)
  slabEdges++
 }
 function contains(pg,x,z){
  let inside=false
  for(const ring of pg)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const a=ring[i],b=ring[j]
   if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside
  }
  return inside
 }
 const floors=window.DEPT_FLOORS
 let verified=0,common=0,duplicatePanels=0
 for(const r of P.rampList){
  const {id,lo,hi,pts,way}=r,down=way==='down'
  const other=lo===LEVEL?hi:lo,start=down?hi:lo,end=down?lo:hi
  const link=links.find(l=>l.id===id)
  check(link&&link.way===way&&link.dir===(down?'in':'out')&&link.other===other&&link.g===r.g&&link.L===r.L&&link.rise===r.rise&&
    eq(link.at,LEVEL===start?r.start:r.end)&&eq(link.otherAt,LEVEL===start?r.end:r.start)&&
    eq(link.path,pts.map(p=>p.slice(0,2))),id+' 주행 링크')
  const ground=other==='G',peer=ground?null:floors[other]
  if(ground){
   check(LEVEL==='B2'&&hi==='G'&&lo==='B2'&&r.y_hi===0&&r.y_lo===plan.y&&
     (down?id==='IN':id==='OUT')&&r.w===10.9&&r.g===.072,id+' 지상 연결')
  }else{
   const twin=peer?.park.rampList.filter(q=>q.id===id)
   check(twin?.length===1&&eq(twin[0],r),id+' 인접 층의 경사·좌표')
  }
  const first=pts[0],last=pts[pts.length-1]
  const yAt=k=>k==='G'?0:floors[k]?.y
  check(eq(first.slice(0,2),r.start)&&eq(last.slice(0,2),r.end)&&close(first[2],yAt(start))&&
    close(last[2],yAt(end))&&close(Math.abs(last[2]-first[2]),r.rise),id+' 끝점')
  // Re-evaluate the native game vertex-reduction and visibility rules. A
  // segment hidden beneath the upper slab belongs to the lower view only.
  const q=[first]
  for(let i=1;i<pts.length-1;i++){
   const a=q[q.length-1],b=pts[i],c=pts[i+1]
   const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.hypot(c[0]-b[0],c[1]-b[1])
   const h=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])
   if(Math.abs(Math.atan2(Math.sin(h),Math.cos(h)))>.105||Math.abs((b[2]-a[2])/Math.max(l,1e-6)-(c[2]-b[2])/Math.max(m,1e-6))>.003||l>30)q.push(b)
  }
  q.push(last)
  const visible=(f,a,b)=>{
   const y=a[2]-f.y,v=b[2]-f.y
   if(Math.min(y,v)<-6.2||Math.max(y,v)>f.h-.35)return false
   const plates=f.park.floor?.length?f.park.floor:f.plate
   return (y+v)/2>-.3||!plates.some(p=>contains(p,(a[0]+b[0])/2,(a[1]+b[1])/2))
  }
  const edge=(i,d)=>{
   const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],p=q[i]
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,v=d*((r.w||10.9)/2-.2)
   return [p[0]-dz/len*v,p[2]-plan.y,p[1]+dx/len*v]
  }
  const drawn=[],shared=[]
  for(let i=0;i<q.length-1;i++){
   const a=q[i],b=q[i+1],expected=visible(plan,a,b)
   const v0=edge(i,-1),v1=edge(i+1,-1),v2=edge(i+1,1),v3=edge(i,1)
   const countA=deck.get(key([v0,v1,v2]))||0,countB=deck.get(key([v0,v2,v3]))||0
   const actual=countA>0&&countB>0
   if(countA>1||countB>1)duplicatePanels++
   check(countA===countB&&countA<=1,id+' 경사판 삼각형 중복·누락 '+i)
   check(actual===expected,id+' 경사판 '+i)
   if(actual){drawn.push(i);verified++}
   if(peer){
    const second=visible(peer,a,b)
    check(actual||second,id+' 두 층 사이 누락 '+i)
    if(actual&&second){shared.push(i);common++}
   }
  }
  check(drawn.includes(start===LEVEL?0:q.length-2),id+' 입구 절단')
  paths.push({id,start,end,way,grade:r.g,from:first,to:last,width:r.w,length:r.L,sourcePoints:pts.length,panels:q.length-1,drawn,shared})
 }
 return {floor:LEVEL,y:plan.y,bottom,pitFloor,slabEdges,paths,verified,common,duplicatePanels,errors}
}
