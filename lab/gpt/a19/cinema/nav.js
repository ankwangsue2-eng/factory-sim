/* Public-cinema navigation. Keep this in the plan's metric frame (+x east,
   +y north). The avatar skin maps it to Three's x, height, -y only once. */
function cinemaGrid(C){
 const cell=.25,x0=20,y0=-21,W=161,H=333,N=W*H
 const {floor,round,min,max,sqrt,abs,hypot}=Math
 const xOf=i=>x0+(i%W)*cell,yOf=i=>y0+floor(i/W)*cell
 const idx=(x,y)=>round((x-x0)*4)+round((y-y0)*4)*W
 const restricted=C.ground199&&!C._alarm199
 // The fire transfer ends exactly at the two surveyed thresholds. The
 // mall owns the path outside, so do not invent any apron beyond them.
 const base=(x,y)=>{
  if(C.ground199&&!restricted){
   if(x>=59.5&&x<=60&&Math.abs(y-42)<1.4)return Math.min(1.4-Math.abs(y-42),60.5-x)
   if(y>=61.5&&y<=62&&Math.abs(x-21.25)<.9)return Math.min(.9-Math.abs(x-21.25),62.5-y)
  }
  if(y<-19||x<20.25||x>60||y>(C.ground199?(x<22.5?62:58):60))return -1
  if(y<-12.02)return min(10-abs(x-40),y+19)
  const passage=C.ground199?max(min(4.78-abs(x-40),6-y),min(8.6-abs(x-40),1.38-abs(y-1.3))):min(4.78-abs(x-40),6-y)
  if(y<=4)return passage
  const south=14-10*sqrt(max(0,1-((x-40)/20)**2))
  return max(passage,min(x-20.25,60-x,(y-south)*.80,(C.ground199?(x<22.5?62:58):60)-y))
 }
 const nodes=new Float32Array(N),bins=new Map(),pts=[]
 const key=(x,y)=>floor(y/2)*64+floor(x/2)
 const rect=(x,y,w,d,circle=false)=>{
  const a=w*.5,b=d*.5,f=(u,v)=>{
   const dx=abs(u-x),dy=abs(v-y)
   return circle?hypot(dx,dy)-a:hypot(max(0,dx-a),max(0,dy-b))
  }
  pts.push(f)
  for(let i=floor((x-a-1)/2);i<=floor((x+a+1)/2);i++)for(let j=floor((y-b-1)/2);j<=floor((y+b+1)/2);j++){
   const q=j*64+i
   if(!bins.has(q))bins.set(q,[])
   bins.get(q).push(f)
  }
 }
 for(const [x,y,w,d,shape] of C.obstacles)rect(x,y,w,d,shape==='circle')
 if(restricted)for(const d of C.doors){
  if(d.h>.05||!['D14','D15'].includes(d.id))continue
  const west=d.face==='E'||d.face==='W'
  rect(d.x,d.y,west?.12:d.w,west?d.w:.12)
 }
 const reverseD12=(x,y,u,v)=>restricted&&x>22.30&&u<=22.30&&Math.abs(y+(v-y)*(x-22.30)/(x-u)-37.45)<1.08
 // The rotating drum has its own sweep. Walking routes use D2 and D3.
 rect(40,-12,4.2,4.2,true)
 if(C.ground199){rect(40,2.73,2.4,2.4,true);rect(42.22,2.73,.94,.30)}
 function clearance(x,y){
  let v=base(x,y)
  const arr=bins.get(key(x,y))
  if(arr)for(let i=0;i<arr.length&&v>0;i++)v=min(v,arr[i](x,y))
  return v
 }
 let cells=0
 for(let i=0;i<N;i++){nodes[i]=clearance(xOf(i),yOf(i));if(nodes[i]>=.30)cells++}
 function line(x,y,u,v,r=.31){
  if(reverseD12(x,y,u,v))return false
  const n=Math.ceil(hypot(u-x,v-y)/.061)
  for(let i=0;i<=n;i++){
   const t=n?i/n:1
   if(clearance(x+(u-x)*t,y+(v-y)*t)<r)return false
  }
  return true
 }
 function closest(x,y,r){
  let best=Infinity,cellId=-1
  const k=idx(x,y)
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
   const i=k+dx+dy*W
   if(i<0||i>=N||nodes[i]<r)continue
   const u=xOf(i),v=yOf(i),cost=(x-u)**2+(y-v)**2
   if(cost<best&&line(x,y,u,v,r)){best=cost;cellId=i}
  }
  return cellId
 }
 const scored=new Float32Array(N),prev=new Int32Array(N),closed=new Uint8Array(N),heap=[]
 const searchInfo={routes:0,direct:0,expanded:0,failed:0}
 function insert(id,score){
  let j=heap.length
  while(j>0){
   const p=(j-1)>>1
   if(heap[p][1]<=score)break
   heap[j]=heap[p];j=p
  }
  heap[j]=[id,score]
 }
 function take(){
  const id=heap[0][0],end=heap.pop()
  if(heap.length){
   let j=0,left=1
   while(left<heap.length){
    if(left+1<heap.length&&heap[left+1][1]<heap[left][1])left++
    if(end[1]<=heap[left][1])break
    heap[j]=heap[left];j=left;left=2*j+1
   }
   heap[j]=end
  }
  return id
 }
 function path(x,y,u,v,r=.31){
  searchInfo.routes++
  if(line(x,y,u,v,r)){searchInfo.direct++;return [[u,v]]}
  const start=closest(x,y,r),end=closest(u,v,r)
  if(start<0||end<0){searchInfo.failed++;return null}
  const tx=xOf(end),ty=yOf(end)
  scored.fill(Infinity);closed.fill(0);heap.length=0
  insert(start,0);prev[start]=-1;scored[start]=0
  while(heap.length){
   const p=take()
   if(closed[p])continue
   if(p===end){
    const raw=[[u,v]]
    for(let h=p;h>=0;h=prev[h])raw.push([xOf(h),yOf(h)])
    const out=[]
    let a=x,b=y
    for(let k=raw.length-1;k>=0;){
     let j=0
     for(;j<=k;j++)if(line(a,b,raw[j][0],raw[j][1],r))break
     if(j>k){searchInfo.failed++;return null}
     const q=raw[j]
     if(hypot(q[0]-a,q[1]-b)>.001)out.push(q)
     a=q[0];b=q[1];k=j-1
    }
    return out
   }
   closed[p]=1;searchInfo.expanded++
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!a&&!b)continue
    const q=p+a+b*W
    if(q<0||q>=N||closed[q]||nodes[q]<r)continue
    if(reverseD12(xOf(p),yOf(p),xOf(q),yOf(q)))continue
    if(a&&b&&(nodes[p+a]<r||nodes[p+b*W]<r))continue
    const cost=scored[p]+(a&&b?1.41421356:1)+max(0,.44-nodes[q])*.9
    if(cost>=scored[q])continue
    scored[q]=cost;prev[q]=p;insert(q,cost+hypot(xOf(q)-tx,yOf(q)-ty)/cell)
   }
  }
  searchInfo.failed++;return null
 }
 return {cell,x0,y0,W,H,cells,obstacles:pts.length,clearance,nodes,idx,line,path,searchInfo}
}

/* Batch ten independent rigs. A single vertex-texture palette supplies all
   their joints. Distant views keep the same rig, gait and stroller footprint. */
function cinemaCrowd(C,actors){
 const T=C.THREE,root=new T.Group(),rig=[],full=[]
 root.name='관람객'
 const hiEnds=[0],loEnds=[0],contactEnds=[0]
 const P=[],I=[],UV=[],V=[],Tones=[],S=[],W=[],J=[]
 function shell(rows,color,n=5){
  const col=new T.Color(color).convertSRGBToLinear().multiplyScalar(1.25).toArray()
  const st=V.length/3
  for(const [b,y,w,d,z=0,x=0] of rows){
   for(let j=0;j<n;j++){
    const theta=Math.PI*2*(j+.5)/n
    V.push(x+w*Math.sin(theta),y,z+d*Math.cos(theta))
    Tones.push(...col);S.push(b,0,0,0);W.push(1,0,0,0)
   }
  }
  for(let a=0;a<rows.length-1;a++)for(let j=0;j<n;j++){
   const t=st+a*n+j,u=st+a*n+(j+1)%n
   J.push(t,u,u+n,t,u+n,t+n)
  }
  const top=st+n*(rows.length-1)
  for(let j=1;j<n-1;j++)J.push(st,st+j+1,st+j,top,top+j,top+j+1)
 }
 function proxy(a,b){
  const [coat,tr,hair,scarf,cap]=a.model.userData.r11.palette
  const small=a.id===2,n=small?1.28:1
  const c=b.coat,h=b.head
  shell([[b.hem,0,.248,.216],[c,.08,.222,.164],[c,.396,.235,.169],[c,.456,.113,.111]],coat,6)
  shell([[c,.359,.158,.171,.019],[c,.489,.154,.144,.019]],scarf,5)
  shell([[h,-.106*n,.103*n,.098*n,.019],[h,.074*n,.114*n,.124*n,.009]],0xe1ac89)
  shell([[h,-.036*n,.132*n,.139*n,-.029],[h,.093*n,.135*n,.138*n],[h,.145*n,.067*n,.069*n]],cap||hair,6)
  for(const i of [-1,1]){
   shell([[b['sole'+i],-.081,.089,.182,.054],[b['sole'+i],.012,.083,.188,.054]],0x59423a,4)
   shell([[b['shin'+i],0,.084,.092],[b['knee'+i],0,.104,.106],[b['hip'+i],0,.115,.121]],tr,4)
   shell([[b['wrist'+i],.018,.057,.058],[b['elbow'+i],0,.085,.086],[b['arm'+i],.026,.098,.095]],coat,4)
   if((a.id===1||a.id===6)&&i===-1||a.id===10&&i===1)shell([[b['grip'+i],-.398,.158,.226,0,i*.037],[b['grip'+i],-.118,.158,.226,0,i*.037]],a.id===10?0x763343:0xbf8c58,4)
  }
  if(a.id===3){
   shell([[b.pushchair,.19,.33,.529],[b.pushchair,.64,.35,.519],[b.pushchair,1.008,.302,.304,-.17]],0x355749,6)
   for(const i of [-1,1])for(const f of [-1,1]){
    const u=b['wheel'+i+'_'+f]
    shell([[u,-.108,.064,.123],[u,.108,.064,.123]],0x21262c,4)
   }
  }
  if([4,5,7].includes(a.id))shell([[b.parcel,-.086,.146,.132],[b.parcel,.106,.159,.148]],a.id===4?0xe7b065:a.id===7?0xbd7430:0x702535,6)
 }
 for(const a of actors){
  const model=a.model=makePerson(T,{id:a.id,shadowY:.024})
  root.add(model)
  const [skin,sole]=model.children,bones={}
  skin.visible=false;sole.visible=false
  for(const j of skin.skeleton.bones){bones[j.name]=rig.length;rig.push(j)}
  const offset=rig.length-skin.skeleton.bones.length
  proxy(a,bones)
  loEnds.push(J.length)
  full.push([skin.geometry,offset])
  const face=sole.geometry
  const st=P.length/3
  P.push(...face.attributes.position.array)
  UV.push(...face.attributes.uv.array)
  for(const i of face.index.array)I.push(i+st)
  contactEnds.push(I.length)
 }
 function attr(g,key,array,num){
  g.setAttribute(key,new (key==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute)(array,num))
 }
 const par=new T.BufferGeometry(),far=new T.BufferGeometry(),blot=new T.BufferGeometry()
 const index=[]
 let st=0
 for(const [g] of full){
  for(const k of g.index.array)index.push(k+st)
  hiEnds.push(index.length)
  st+=g.attributes.position.count
 }
 par.setIndex(index)
 for(const key of ['position','normal','color','skinWeight','skinIndex']){
  const size=key.indexOf('skin')===0?4:3
  const target=key==='skinIndex'?new Uint16Array(st*size):new Float32Array(st*size)
  let start=0
  for(const [g,offset] of full){
   const a=g.attributes[key].array
   target.set(a,start)
   if(key==='skinIndex')for(let i=0;i<a.length;i+=4)target[start+i]+=offset
   start+=a.length
  }
  attr(par,key,target,size)
 }
 for(const [key,A,n] of [['position',V,3],['color',Tones,3],['skinWeight',W,4],['skinIndex',S,4]])attr(far,key,A,n)
 far.setIndex(J);far.computeVertexNormals()
   // Both resolutions share bones and a single vertex buffer. Keep small,
   // peripheral figures cheap before reducing foreground coat/face detail.
   const simple=J.map(v=>v+st)
   for(const key of Object.keys(par.attributes)){
    const a=par.attributes[key],b=far.attributes[key],arr=new a.array.constructor(a.array.length+b.array.length)
    arr.set(a.array);arr.set(b.array,a.array.length)
    par.setAttribute(key,new T.BufferAttribute(arr,a.itemSize))
   }
   par.setIndex(index.concat(simple))
 const skeleton=new T.Skeleton(rig,rig.map(()=>new T.Matrix4()))
 const skin=new T.SkinnedMesh(par,actors[0].model.children[0].material)
 skin.bind(skeleton,new T.Matrix4())
 skin.name='관객 스킨';skin.frustumCulled=false;skin.castShadow=true;skin.receiveShadow=true
 root.add(skin)
 attr(blot,'position',P,3);attr(blot,'uv',UV,2);attr(blot,'density',new Float32Array(P.length/3),1);blot.setIndex(I)
 const shade=new T.Mesh(blot,actors[0].model.children[1].material)
 shade.name='발 밑';shade.frustumCulled=false;root.add(shade)
 C.layer('main');C.add(root,true)
 function refresh(){
  const p=blot.attributes.position,d=blot.attributes.density
  let n=0
  for(const a of actors){
   const attrs=a.model.children[1].geometry.attributes
   const s=a.model.scale.x,cs=Math.cos(a.angle)*s,sn=Math.sin(a.angle)*s
   for(let j=0;j<attrs.position.count;j++){
    const A=attrs.position,x=A.getX(j),y=A.getY(j),z=A.getZ(j)
    p.setXYZ(n,a.x+cs*x+sn*z,a.h+s*y,-a.y-sn*x+cs*z);d.setX(n,attrs.density.getX(j));n++
   }
  }
  p.needsUpdate=true;d.needsUpdate=true
 }
 // Keep the original per-person index slices. Changes in the view rebuild
 // only the three index buffers, never the skeleton or the vertex streams.
 const all=(1<<actors.length)-1
 function slices(geometry,ends){
  const target=geometry.index.setUsage(T.DynamicDrawUsage)
  const original=target.array.slice(),parts=actors.map((a,i)=>original.subarray(ends[i],ends[i+1]))
  let last=all
  geometry.setDrawRange(0,original.length)
  return mask=>{
   if(mask===last)return
   let n=0
   for(let i=0;i<parts.length;i++)if(mask&(1<<i)){
    target.array.set(parts[i],n);n+=parts[i].length
   }
   geometry.setDrawRange(0,n)
   if(n>0){
    target.updateRange.offset=0;target.updateRange.count=n;target.needsUpdate=true
   }
   last=mask
  }
 }
 const writeContact=slices(blot,contactEnds)
 let wantHigh=true,previous=-1
 const projected=new T.Vector3(),order=[],importance=[]
 const hi=actors.map((_,i)=>index.slice(hiEnds[i],hiEnds[i+1]))
 const lo=actors.map((_,i)=>simple.slice(loEnds[i],loEnds[i+1]))
 const attrIndex=par.index.setUsage(T.DynamicDrawUsage)
 const draw={full:index.length/3+I.length/3,low:J.length/3+I.length/3,calls:2,bones:rig.length,
   visible:actors.length,mask:all,current:index.length/3+I.length/3}
 const vp=new T.Matrix4(),mvp=new T.Matrix4(),frustum=new T.Frustum()
 // Boxes include coat hems, the widest shopping bags, shadows, a seated
 // person's outstretched legs and the entire front wheel sweep of the pram.
 const bounds=actors.map(a=>new T.Box3(new T.Vector3(-.65,-.33,-.64),new T.Vector3(.65,1.96,a.id===3?1.73:.98)))
 function commit(mask,count){
  writeContact(mask)
  let chosen=0,left=(C.peopleLimit??45000)*3-blot.drawRange.count
  order.length=0
  for(let i=0;i<actors.length;i++)if(mask&(1<<i)){order.push(i);left-=lo[i].length}
  if(wantHigh){
   order.sort((a,b)=>importance[a]-importance[b])
   for(const i of order)if(left>=hi[i].length-lo[i].length){
    chosen|=1<<i;left-=hi[i].length-lo[i].length
   }
  }
  const code=chosen*1024+mask
  if(code!==previous){
   previous=code;let cursor=0
   for(let i=0;i<actors.length;i++)if(mask&(1<<i)){
    const fragment=chosen&(1<<i)?hi[i]:lo[i]
    attrIndex.array.set(fragment,cursor);cursor+=fragment.length
   }
   par.setDrawRange(0,cursor);attrIndex.updateRange.offset=0;attrIndex.updateRange.count=cursor
   if(cursor)attrIndex.needsUpdate=true
   draw.fineMask=chosen
  }
  skin.visible=shade.visible=mask!==0
  draw.mask=mask;draw.visible=count
  draw.current=(skin.geometry.drawRange.count+blot.drawRange.count)/3
  draw.calls=mask?2:0
 }
 function cull(camera){
  if(!camera){commit(all,actors.length);return all}
  // root.updateWorldMatrix pulls in the plan origin and every parent
  // transform even before WebGLRenderer has updated the scene this frame.
  camera.updateWorldMatrix(true,false)
  root.updateWorldMatrix(true,false)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld)
  let mask=0,count=0
  for(let i=0;i<actors.length;i++){
   const model=actors[i].model
   if(model.matrixAutoUpdate)model.updateMatrix()
   frustum.setFromProjectionMatrix(mvp.multiplyMatrices(vp,model.matrix))
   if(frustum.intersectsBox(bounds[i])){
    mask|=1<<i;count++
    projected.set(0,.94,0).applyMatrix4(mvp)
    importance[i]=projected.x**2+projected.y**2-((draw.fineMask||0)&(1<<i)?.055:0)
   }
  }
  commit(mask,count)
  return mask
 }
 function detail(near=true){
  wantHigh=near
  commit(draw.mask,draw.visible)
 }
 return {refresh,draw,root,detail,cull,dispose(){
  root.removeFromParent();skeleton.dispose();par.dispose();far.dispose();blot.dispose()
  for(const a of actors)a.model.dispose()
 }}
}

﻿function buildNav(C){
 if(C.ground199)return lobbyCrowd199(C)
 const {PI,sin,cos,hypot,min,max,abs,atan2}=Math
 const grid=cinemaGrid(C),actors=[]
 const stats={
  grid:{cell:grid.cell,walkable:grid.cells,obstacles:grid.obstacles},search:grid.searchInfo,
  seconds:0,steps:0,rounds:0,tickets:0,ticketOrder:[],entered:0,sittings:0,departed:0,
  doorWaits:0,blocked:0,routeFailures:0,minClearance:Infinity,minSpacing:Infinity,
  wallHits:0,bodyHits:0,doorHits:0,examples:[],stops:0,waitMax:0
 }
 const problem=(key,data)=>{
  stats[key]++
  if(stats.examples.length<12&&!stats.examples.some(v=>v.key===key&&v.data[0]===data[0]))stats.examples.push({key,data,t:stats.seconds})
 }
 const doors=(C.doors||[]).filter(d=>abs(d.h||0)<.08)
 const angle=(x,y)=>atan2(x,-y)
 const lerp=(x,y,k)=>x+(y-x)*k
 const wrap=r=>atan2(sin(r),cos(r))
 const delta=(a,b,c)=>max(-c,min(c,b-a))
 function create(id,x,y,yaw,r,speed,state){
  const a={id,x,y,h:0,r,angle:yaw,state,normal:speed,speed:0,distance:0,path:[],timer:0,
   waiting:0,sit:0,desired:yaw,lift:0,look:0,blocked:false,wall:'',fixture:null,goal:''}
  actors.push(a)
  return a
 }
 // Keep one-way paths on opposite sides of the main doors. Only gate
 // transitions use H1-IN and H1-OUT at the two stair landings.
 const adult=create(1,40,0,0,.311,1.1,'family')
 const child=create(2,40,0,0,.192,1.1,'family')
 const pram=create(3,52,16,0,.313,.86,'stroller')
 const patrons=[
  create(4,45.30,9.59,PI,.298,1.24,'ticket'),
  create(5,45.30,8.65,PI,.298,1.23,'queue'),
  create(8,44.68,7.82,PI,.298,1.22,'queue'),
  create(9,43.40,-14.28,PI,.298,1.26,'arrive')
 ]
 const shopper=create(6,37.27,9.66,PI,.31,1.05,'kiosk')
 const gift=create(7,36.6,-15.23,PI,.322,1.16,'portal')
 const guest=create(10,42.67,9.62,PI,.31,1.13,'kiosk')
 actors.sort((a,b)=>a.id-b.id)
 const queue=[[45.30,9.59],[45.30,8.65],[44.68,7.82],[44.33,6.78]]
 const hall=(C.seats||[]).filter(s=>+s[0]===1)
 for(let j=0;j<patrons.length;j++){
  const a=patrons[j],row=j+3
  const candidates=hall.filter(s=>s[4]===row).sort((a,b)=>a[2]-b[2])
  if(!candidates.length){problem('routeFailures',[a.id,'row',row]);continue}
  const [hallId,x,y,h,r,col]=candidates[0]
  a.seat={x,y,h,row:r,col,aisle:x-.706}
  a.slot=j
 }
 const startTick=2.48,ticketSecs=3.65
 let service=startTick,phase='tickets',tick=0,next=0,elapsed=0,startWatch=0
 let enterOrder=patrons.slice(),rowOut=[],exitAt=Infinity
 function setPath(a,goal,nodes){
  const out=[]
  let x=a.x,y=a.y
  for(const [u,v] of nodes){
   if(hypot(x-u,y-v)<.006)continue
   const steps=grid.path(x,y,u,v,a.r)
   if(!steps){
    problem('routeFailures',[a.id,a.state,goal,x,y,u,v,grid.clearance(x,y),grid.clearance(u,v)])
    a.path=[];a.state='stranded';a.speed=0;return
   }
   out.push(...steps)
   x=u;y=v
  }
  a.goal=goal;a.path=out
  if(!out.length)a.state=goal
 }
 function aim(a,point){
  if(abs(point[0]-a.x)+abs(point[1]-a.y)<.001)return
  a.desired=angle(point[0]-a.x,point[1]-a.y)
 }
 // The staff side of the reader stays reserved, even between shows.
 const aisleIn=[[46.61,9.65],[47.02,11.46],[47.03,13.48],[47.25,15.9],[45.39,15.9],[45.39,14.22],[43.96,14.22],[43.96,15.9],[43.05,15.9]]
 const aisleOut=[[43.96,33.5],[43.96,35.16],[45.39,35.16],[45.39,33.5],[47.3,33.5],[47.3,15.13],[47.03,13.48],[47.02,11.46],[46.65,9.92]]
 const cinemaHeight=(x,y)=>C.hall1Height&&x<=46&&y>13.05&&y<36.38?C.hall1Height(x,y):0
 function join(a){
  a.state='approach'
  const j=enterOrder.indexOf(a)
  const way=[queue[j]]
  if(a.id===9&&a.y<2)way.unshift([43.4,-10.87],[42.58,-8.8],[42.58,-7.23],[42.45,3.14],[44.13,6.47])
  setPath(a,'queue',way)
 }
 function goIn(a){
  if(!a.seat)return
  const {aisle,y}=a.seat
  a.state='gate';setPath(a,'sitDown',[...aisleIn,[aisle,15.9],[aisle,y]])
 }
 function goOut(a){
  const {aisle}=a.seat
  a.state='out'
  setPath(a,'return',[[aisle,33.5],...aisleOut,[46.51,max(7.31,queue[a.slot][1])],queue[a.slot]])
 }
 join(patrons[3])
 const westRoute=[[36.6,-10.87],[37.42,-8.8],[37.42,-7.23],[37.42,4.87],[38.86,9.64]]
 setPath(gift,'giftKiosk',westRoute)
 function change(a,point){
  a.desired=angle(point[0]-a.x,point[1]-a.y)
 }
 function blockedByDoor(x,y,r){
  for(const d of doors){
   if(d.open===undefined||d.open>.86||abs(d.x-x)>2||abs(d.y-y)>2)continue
   const side=d.face==='E'||d.face==='W'
   const across=abs(side?y-d.y:x-d.x),along=abs(side?x-d.x:y-d.y)
   if(across<d.w/2+r&&along<r+.42)return true
  }
  return false
 }
 // Measure distance to the real moving leaves in door-local plan axes.
 // Automatic doors translate. The two walnut leaves swing toward -Q,
 // into the hall for D8a (E-facing, decreasing x), as in kit11.setOpen.
 function leafHit(a){
  for(const d of doors){
   const dx=a.x-d.x,dy=a.y-d.y
   if(abs(dx)>2.1||abs(dy)>2.1||abs(d.h-a.h)>1.8)continue
   const u=d.face==='S'?1:d.face==='N'?-1:0,v=d.face==='E'?1:d.face==='W'?-1:0
   const x=dx*u+dy*v,y=dx*v-dy*u,w=d.w*.5
   const sliding=d.kind==='auto',t=d.open||0,leaf=d.kind==='staff'?d.w:w
   for(let k=d.kind==='staff'?1:-1;k<=1;k+=2){
    const z=k*w*(sliding?1+t:1),p=-k*leaf*(sliding?1:cos(t*1.55)),q=sliding?0:(d.outward?1:-1)*leaf*sin(t*1.55)
    const r=max(0,min(1,((x-z)*p+y*q)/(p*p+q*q)))
    if(hypot(x-z-r*p,y-r*q)<a.r+.043)return d.id
   }
  }
  return false
 }
 function clearOfGuests(a,x,y){
  for(const b of actors){
   if(a===b||abs(x-b.x)>2||abs(y-b.y)>2||abs(a.h-b.h)>1.5)continue
   const limit=a.r+b.r+.15
   if(hypot(x-b.x,y-b.y)<limit&&hypot(x-b.x,y-b.y)<hypot(a.x-b.x,a.y-b.y))return false
  }
  return true
 }
 function move(a,dt){
  if(!a.path.length)return
  const p=a.path[0]
  aim(a,p)
  const L=hypot(p[0]-a.x,p[1]-a.y)
  const step=a.x<45.5&&a.y>30?.826:a.normal
  const bend=abs(wrap(a.desired-a.angle))
  const travel=min(step*dt*(bend>1.26?.13:bend>.69?.65:1),L)
  const x=lerp(a.x,p[0],travel/L),y=lerp(a.y,p[1],travel/L)
  const wall=grid.clearance(x,y)<a.r-.0007,door=blockedByDoor(x,y,a.r)
  if(wall||door||!clearOfGuests(a,x,y)){
   if(wall)problem('blocked',[a.id,x,y,a.goal])
   if(door&&!a.blocked)stats.doorWaits++
   if(!a.blocked)stats.stops++
   a.blocked=true;a.waiting+=dt;stats.waitMax=max(stats.waitMax,a.waiting);return
  }
  a.blocked=false;a.waiting=0
  const prev=a.x
  a.x=x;a.y=y
  if(y>14.95&&y<16.88||y>32.45&&y<34.55){
   if(x<46&&prev>=46){stats.entered++;a.state='toSeat'}
   if(x>=46&&prev<46){stats.departed++;a.state='out'}
  }
  // Filter root height over a foot span. Shoes sample the actual risers.
  a.h=cinemaHeight(x,y)
  if((y>32.85&&y<34.2||y>15.1&&y<16.7)&&x<45.72){
   for(let i=1;i<=4;i++)a.h+=cinemaHeight(x+i*.051,y)+cinemaHeight(x-i*.051,y)
   a.h/=9
  }
  if(L<=travel+.000001){
   a.path.shift()
   if(!a.path.length){
    a.state=a.goal;a.timer=0
    if(a.state==='sitDown')a.desired=-PI/2
    if(a.state==='queue'||a.state==='return'||a.state==='giftKiosk')a.desired=PI
    if(a.state==='outside')a.desired=0
   }
  }
 }
 function ledger(dt){
  if(phase==='tickets'){
   const a=enterOrder[0]
   if(a&&(a.state==='queue'||a.state==='ticket')&&a.path.length===0){
    if(hypot(a.x-queue[0][0],a.y-queue[0][1])>.01){join(a);return}
    a.state='ticket'
    if((service-=dt)<=0){
     stats.tickets++
     if(stats.ticketOrder.length<24)stats.ticketOrder.push(a.id)
     goIn(a)
     enterOrder.shift();service=ticketSecs
     for(const b of enterOrder)if(b.y>6.31)join(b)
     if(!enterOrder.length)phase='watch'
    }
   }
  }else if(phase==='watch'){
   if(patrons.every(a=>a.state==='seated')){
    startWatch=elapsed;phase='screen'
   }
  }else if(phase==='screen'&&elapsed-startWatch>9.25){
   rowOut=patrons.slice().sort((a,b)=>b.seat.x-a.seat.x)
   for(let i=0;i<rowOut.length;i++)rowOut[i].slot=i
   exitAt=elapsed;phase='release'
  }else if(phase==='release'&&elapsed>=exitAt&&rowOut.length){
   const a=rowOut.shift();a.state='rise';a.timer=0;exitAt+=3.13
   if(!rowOut.length)phase='regroup'
  }else if(phase==='regroup'&&patrons.every(a=>a.state==='return')){
   stats.rounds++;enterOrder=patrons.slice().sort((a,b)=>a.slot-b.slot)
   // Reverse the seat assignment with each trip, so the deepest customer
   // always leads the next party and nobody has to pass on a narrow stair.
   const chairs=patrons.map(a=>a.seat).sort((a,b)=>a.x-b.x)
   for(let i=0;i<enterOrder.length;i++){
    const a=enterOrder[i];a.state='queue';a.seat=chairs[i]
   }
   service=4.3;phase='tickets'
  }
 }
 // A pair or a stroller needs a turning radius, not point turns. Follow a
 // rounded capsule with a shared tangent. Every footprint is tested below.
 function circuit(cx,lo,hi,r,s){
  const n=hi-lo,p=PI*r,L=2*(n+p)
  s=((s%L)+L)%L
  if(s<n)return [cx-r,lo+s,PI]
  if((s-=n)<p){const t=s/r;return [cx-r*cos(t),hi+r*sin(t),PI-t]}
  if((s-=p)<n)return [cx+r,hi-s,0]
  const t=(s-n)/r;return [cx+r*cos(t),lo-r*sin(t),-t]
 }
 function placePair(a,x,y,yaw,offset=0,front=0){
  a.x=x+offset*cos(yaw)+front*sin(yaw)
  a.y=y+offset*sin(yaw)-front*cos(yaw);a.angle=a.desired=yaw
 }
 function loops(t){
  const [x,y,dir]=circuit(40.24,-4.03,4.92,1.38,t*.992+6.64)
  placePair(adult,x,y,dir,-.35,-.02);placePair(child,x,y,dir,.35,.02)
  // The new outside sliding leaves and pulls project 197 mm at WC ②.
  placePair(pram,...circuit(51.96,15.41,30.16,.874,t*.82+1.06))
 }
 loops(0)
 function advance(dt){
  elapsed+=dt;stats.seconds=elapsed;stats.steps++
  for(const a of actors){a.px=a.x;a.py=a.y}
  loops(elapsed)
  ledger(dt)
  for(const a of actors){
   a.timer+=dt
   if(a.path.length)move(a,dt)
   if(a.state==='sitDown'||a.state==='rise'){
    const {aisle,x,h}=a.seat
    const t=max(0,min(1,(a.timer-.432)/.795)),progress=t*t*(3-2*t)
    a.sit=a.state==='rise'?1-progress:progress
    a.x=lerp(aisle,x,a.sit);a.h=h
    a.desired=-PI/2
    if(progress>=1){
     if(a.state==='rise')goOut(a)
     else{a.state='seated';stats.sittings++}
    }
   }
   if(a.state==='giftKiosk'&&a.timer>=4.63){
    a.state='leave';setPath(a,'outside',[...westRoute.slice(0,-1).reverse(),[36.6,-15.23]])
   }else if(a.state==='outside'&&a.timer>=1.72){
    a.state='portal';setPath(a,'giftKiosk',westRoute)
   }
   a.angle+=delta(0,wrap(a.desired-a.angle),dt*4.33)
   const d=hypot(a.x-a.px,a.y-a.py)
   const effort=a.sit>0?0:d
   a.speed+=delta(a.speed,effort/dt,dt*(effort>0?6:4.6))
   if(a.seat){
    const standard=1.134*(a.model?.scale.x||1)
    const ramp=a.y>32.82?max(0,min(1,(a.x-41.31)/.45,(45.79-a.x)/.45)):0
    a.cycle=lerp(standard,.60,ramp)
    a.gait=((a.gait??(a.id*.23606797)%1)+effort/a.cycle)%1
    if(ramp>0){
     const t=(a.state==='out'?a.x-41.64:45.36-a.x)/.30
     const correction=wrap(PI*2*(t-2*a.gait))/(4*PI)
     a.gait+=correction*min(1,dt*10*ramp)
    }
   }
   a.distance+=effort
  }
 }
 const render=C.THREE?cinemaCrowd(C,actors):null
 if(render)stats.draw=render.draw
 function pose(){
  for(const a of actors){
   if(!a.model)continue
   const group=a.model
   group.position.set(a.x,a.h,-a.y);group.rotation.y=a.angle
   const tap=a.state==='kiosk',s=a.id===6?1:-1
   const pending=a.state==='ticket'
   const terrain=a.y>32.85&&a.y<34.2&&a.x<45.72?(x,z)=>
     cinemaHeight(a.x+cos(a.angle)*x+sin(a.angle)*z,a.y+sin(a.angle)*x-cos(a.angle)*z)-a.h:null
   group.setPose({distance:a.distance,time:elapsed,speed:a.speed,seatAlpha:a.sit,terrain,gait:a.gait,cycle:a.cycle,
    hold:tap?s:undefined,hand:tap?[s*.148,1.292+.078*sin(elapsed*2.68+a.id),.53+.037*sin(elapsed*5.34+a.id)]:undefined,
    look:a.sit?0:pending?.153:a.id===7?.12*sin(elapsed*.9):0})
  }
  render?.refresh()
 }
 function monitor(){
  for(const a of actors){
   if(a.sit===0){
    const k=grid.clearance(a.x,a.y)-a.r
    stats.minClearance=min(stats.minClearance,k)
    if(k<-.001)problem('wallHits',[a.id,a.x,a.y,k])
    const hit=leafHit(a)
    if(hit)problem('doorHits',[a.id,hit,a.x,a.y])
   }
   if(a.id===3){
    for(const offset of [.36,.74,1.12]){
     const x=a.x+offset*sin(a.angle),y=a.y-offset*cos(a.angle)
     const k=grid.clearance(x,y)-.344
     stats.minClearance=min(stats.minClearance,k)
     if(k<-.001)problem('wallHits',[a.id,x,y,k])
    }
   }
   for(const b of actors)if(a.id<b.id&&abs(a.h-b.h)<1.5){
    const gap=hypot(a.x-b.x,a.y-b.y)-a.r-b.r
    stats.minSpacing=min(stats.minSpacing,gap)
    if(gap<-.001)problem('bodyHits',[a.id,b.id,a.x,a.y,b.x,b.y,gap])
   }
  }
 }
 function update(dt,time){
  dt=max(0,min(dt,.24))
  const parts=max(1,Math.ceil(dt*30))
  if(dt>0)for(let i=0;i<parts;i++){advance(dt/parts);monitor()}
  pose()
 }
 function check(seconds=240){
  // Offline replay uses the exact wall, seat and door arrays of the built hall.
  const copy=doors.map(d=>({...d,open:d.id==='D12'?1:0})),sim=buildNav({...C,doors:copy,THREE:null})
  const dt=1/30
  for(let i=0;i<seconds*30;i++){
   sim.update(dt,dt*i)
   for(const d of copy){
    if(d.id==='D12'||d.kind==='staff'||d.kind==='fire'||d.h>=6||d.h<-.5)continue
    const near=sim.actors.some(a=>hypot(a.x-d.x,a.y-d.y)<1.5)
    d.open=near?min(1,d.open+dt/.38):max(0,d.open-dt/.46)
   }
  }
  return sim.stats
 }
 pose()
 return {actors,stats,grid,update,check,detail:near=>render?.detail(near),cull:camera=>render?.cull(camera),dispose:()=>render?.dispose(),get phase(){return phase}}
}



function lobbyCrowd199(C){
 let grid=cinemaGrid(C);const actors=[],{sin,cos,hypot,atan2,PI,min,max}=Math
 const stats={cell:grid.cell,obstacles:grid.obstacles,cells:grid.cells,problems:[],routes:0}
 function add(id,x,y,angle,state='visitor',steps=[]){
  const path=[[x,y],...steps],r=.28
  const a={id,x,y,h:0,angle,state,r,path,lane:0,dir:1,wait:id*.231,distance:0,speed:0,gait:id*.062}
  if(steps.length)stats.routes++
  actors.push(a)
  return a
 }
 // Reuse the ten occupants. Escort, stroller, check-in family and service
 // agents stay clear of the escalator, reveal lines and the emergency lane.
 add(1,43.58,6.3,-.21,'family')
 add(2,44.18,6.31,-.27,'family')
 add(3,31.45,6.19,-PI/2,'stroller')
 add(4,51.15,24.05,PI*.46,'visitor',[[53.47,24.05],[53.47,27.02]])
 add(5,47.60,33.8,0,'arriving',[[47.60,14.17],[47.60,11.30]])
 const k=C.cine199.tills[1]
 add(6,k.x-.71*sin(k.a),k.y+.71*cos(k.a),k.a,'kiosk')
 // Walk out once via the door side of C17, leaving the swing clear.
 // Subsequent pacing stays on the lobby side of the one-way transfer.
 const out=add(7,21.42,24.70,PI,'leaving',[[21.42,34.14],[20.83,35.14],[20.83,37.48],[24.55,37.48],[37.55,37.48],[45.67,37.48],[48.55,37.48],[48.55,19.01]])
 for(const [i,p] of C.cine199.staff.entries())add(i+8,p[0],p[1],-PI/2,'C8')
 add(10,51.35,17.33,PI,'cafe',[[51.35,21.61]])
 // Two ordinary shoppers, approaching opposite ends of the shared hall.
 // Neither is allowed to step across a closed sliding leaf.
 add(11,32.19,1.15,PI/2,'shopping',[[37.64,1.15],[37.64,-3.95]])
 add(12,42.84,-4.37,PI,'shopping',[[42.84,1.03],[47.79,1.03]])
 const render=C.THREE?cinemaCrowd(C,actors):null
 if(render)stats.draw=render.draw
 function step(a,dt){
  if(a.path.length===1)return
  if(a.wait>0){a.wait-=dt;a.speed=0;return}
  let [x,y]=a.path[a.lane+a.dir],u=x-a.x,v=y-a.y,d=hypot(u,v)
  if(d<.01){
   a.lane+=a.dir
   if(a===out&&a.lane===5&&a.path.length>5){
    a.path=a.path.slice(5);a.lane=0;a.dir=1;a.wait=.1;return
   }
   if(a.lane===0||a.lane===a.path.length-1){a.dir=-a.dir;a.wait=.8}
   a.speed=0;return
  }
  const angle=atan2(u,-v)-a.angle,tau=atan2(sin(angle),cos(angle))
  a.angle+=max(-dt*4,min(dt*4,tau))
  const q=min(d,dt*1.04*max(0,cos(tau))),nx=a.x+q*u/d,ny=a.y+q*v/d
  if(a.state==='shopping'&&C.section12?.slides199?.some(g=>g.open<.6&&Math.abs(nx+260-g.X)<.44))return
  if(grid.clearance(nx,ny)<a.r||actors.some(b=>b!==a&&hypot(nx-b.x,ny-b.y)<a.r+b.r+.246)){a.speed=0;return}
  a.x=nx;a.y=ny;a.speed=dt?q/dt:0;a.distance+=q;a.gait=(a.gait+q/1.16)%1
 }
 let t=0
 function update(dt,clock){
  t=clock;C.cineStep199?.(clock)
  const d12=C.doors.find(d=>d.id==='D12')
  if(d12&&!C._alarm199){
   const exiting=actors.some(a=>a.x<=(d12.open>.001?23.89:22.3)&&a.x>=20.28&&Math.abs(a.y-37.45)<2.44)
   const value=exiting?min(1,d12.open+dt/.52):max(0,d12.open-dt/.65)
   if(value!==d12.open)d12.setOpen(value)
  }
  const stair=C.doors.find(d=>d.id==='C-ST')
  if(stair&&!C._alarm199){
   const near=actors.some(a=>Math.abs(a.y-stair.y)<1.15&&Math.abs(a.x-stair.x)<1.65)
   const value=near?min(1,stair.open+dt/.50):max(0,stair.open-dt/.67)
   if(value!==stair.open)stair.setOpen(value)
  }
  for(const a of actors){
   step(a,dt);const G=a.model
   if(!G)continue
   G.position.set(a.x,0,-a.y);G.rotation.y=a.angle
   G.setPose({distance:a.distance,time:t,speed:a.speed,seatAlpha:0,gait:a.gait,cycle:1.16,
    hold:a.state==='kiosk'?1:undefined,hand:a.state==='kiosk'?[.106,1.24+.063*sin(t*2.68),.444]:undefined,
    look:a.state==='C8'?.09*sin(t*.76+a.id):0})
  }
  render?.refresh()
 }
 function check(){
  const failures=[]
  for(const a of actors){
   if(grid.clearance(a.x,a.y)<a.r)failures.push(['wall',a.id])
   for(const b of actors)if(b.id>a.id&&hypot(a.x-b.x,a.y-b.y)<a.r+b.r)failures.push(['pair',a.id,b.id])
  }
  return {pass:!failures.length,errors:failures,stats}
 }
 // Switch between two static grids only at a hatch state boundary.
 // Do not rebuild the entire plan at animation frame rate.
 const openGrid=grid
 let closedGrid=null,fireGrid=null
 C.refreshSnackGrid1910=()=>{
  if(C._alarm199)grid=fireGrid??=cinemaGrid(C)
  else if(C.cine199.hatch.clear)grid=openGrid
  else grid=closedGrid??=cinemaGrid({...C,obstacles:[...C.obstacles,[55.35,23.80,.70,1.20]]})
  stats.cells=grid.cells;stats.obstacles=grid.obstacles
 }
 C.refreshSnackGrid1910()
 return {actors,stats,get grid(){return grid},update,check,detail:near=>render?.detail(near),cull:camera=>render?.cull(camera),dispose:()=>render?.dispose(),get phase(){return 'lobby'}}
}

