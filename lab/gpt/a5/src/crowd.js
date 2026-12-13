// Fixed plot visitors only. All computations below use immutable source x/y
// until the final transformation X=260+x, Z=18-y. y in list[] is sole height.
function buildCrowd(){
 const data=window.JYP_DATA, source=data.people, list=[], corrections=[]
 const {min,max,hypot,atan2,sin,cos,PI}=Math
 const body=.305,edge=.18,tol=1e-6
 const round=n=>Math.round(n*1e5)/1e5
 // Negative inside, positive outside; nearest projected edge (nx,ny)
 // points in the direction of increasing signed distance.
 function polygon(x,y,ring){
   let inPoly=false,best=Infinity,nx=0,ny=0
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j],dx=b[0]-a[0],dy=b[1]-a[1]
    const X=x-a[0],Y=y-a[1]
    if((a[1]>y)!==(b[1]>y)&&X<dx*Y/dy)inPoly=!inPoly
    const u=min(1,max(0,(X*dx+Y*dy)/(dx*dx+dy*dy||1)))
    const vx=X-dx*u,vy=Y-dy*u,L=vx*vx+vy*vy
    if(L<best){nx=vx;ny=vy;best=L}
   }
   const d=Math.sqrt(best)*(inPoly?-1:1)
   return {d,nx:d?nx/d:1,ny:d?ny/d:0}
 }
 function invert(a){return {d:-a.d,nx:-a.nx,ny:-a.ny}}
 function prism(x,y,p){
   let v=polygon(x,y,p.o)
   for(const hole of p.h){const q=invert(polygon(x,y,hole));if(q.d>v.d)v=q}
   return v
 }
 const paving=data.prisms.filter(p=>p.z0<=0&&(p.m==='walk'||p.m==='plaza'))
 const blocks=data.prisms.filter(p=>p.z0<1.8&&['planter','tbwall','orange','grass2'].includes(p.m))
 const trees=data.trees.map(([x,y,h,k,m],i)=>({x,y,h,k,m,i})).filter(t=>t.h<1.8)
 const benches=[]
 for(const y of [11,19,27])for(const x of [37.8,42.2])benches.push([x===42.2&&y===27?43.2:x,y,.225,.9])
 for(const x of [28,52])benches.push([x,x===28?38.15:38,.9,.225])
 function evaluate(x,y,except,others){
   let floor=0,surface='base',limit=null,wall=Infinity,tree=Infinity,person=Infinity
   const hits=[]
   function obstacle(type,key,q,r){
    const gap=q.d-r
    if(gap<-tol)hits.push(type+' '+key)
    if(!limit||gap<limit.gap)limit={gap,nx:q.nx,ny:q.ny}
   }
   function circle(type,key,px,py,r){
    const dx=x-px,dy=y-py,L=Math.sqrt(dx*dx+dy*dy)
    obstacle(type,key,{d:L,nx:L?dx/L:1,ny:L?dy/L:0},r)
    return L
   }
   for(const p of paving)if(prism(x,y,p).d<=tol&&p.z1>floor){floor=p.z1;surface=p.m}
   const a=polygon(x,y,data.outer),b=invert(polygon(x,y,data.inner))
   const shell=a.d>b.d?a:b
   // No plan visitor is in the covered passage. Treat the facade as
   // closed here so that neither a placement nor a correction enters it.
   wall=shell.d
   obstacle('wall',a.d>b.d?'outer':'inner',shell,body+.05)
   for(const p of blocks){
    const q=prism(x,y,p),k=data.prisms.indexOf(p)
    if(p.m==='grass2'){
      // Inside the courtyard the turf is a walkable rise. Avoid the lip
      // and keep the original side of the edge under both feet.
      if(p.z0<.2){
        if(q.d<0){floor=p.z1;surface='grass2'}
        obstacle('turf-edge',k,q.d<0?invert(q):q,edge)
      }
    }else if(p.m==='planter')obstacle('planter',k,q,edge)
    else {wall=min(wall,q.d);obstacle('wall',k,q,body+.04)}
   }
   for(const t of trees){
    const trunk=t.m===0||t.m===2
    const R=t.k*(trunk?.235:t.m===3?1.15:1.40)
    const dist=circle('plant',t.i,t.x,t.y,R+body)
    if(trunk)circle('root',t.i,t.x,t.y,t.k*.55+edge)
    tree=min(tree,dist-R)
   }
   for(const [i,p] of data.lamps.entries())circle('lamp',i,p[0],p[1],body+.105)
   for(const [i,[bx,by,w,l]] of benches.entries()){
    circle('bench',i,min(bx+w,max(bx-w,x)),min(by+l,max(by-l,y)),body)
   }
   for(let j=0;j<others.length;j++)if(j!==except){
    const p=others[j]
    person=min(person,circle('person',j,p.x-260,18-p.z,body*2))
   }
   return {floor,surface,limit,hits,wall,tree,person}
 }
 // Preserve the source position unless a measured overlap requires a move.
 // Project out along the exact closest edge or centre line, with 2mm margin.
 for(const [i,[sx,sy,h,id]] of source.entries()){
   let x=sx,y=sy
   let q=evaluate(x,y,i,list)
   const reasons=q.hits.slice()
   for(let iter=0;q.limit.gap<0&&iter<12;iter++){
     const {nx,ny,gap}=q.limit
     x+=nx*(.002-gap);y+=ny*(.002-gap)
     q=evaluate(x,y,i,list)
   }
   const sourceX=sx+260,sourceZ=18-sy
   let r=(i*2.399963229728653+id*.79)%(2*PI)
   if(q.limit.gap<.25){
     const {nx,ny}=q.limit
     r=atan2(ny,nx)+(i%2?PI:0)
   }else if(i%3===0)r=atan2(40-x,y-32)
   const rec={x:260+x,z:18-y,y:q.floor,r,id,phase:i%2?.5:0}
   list.push(rec)
   if(reasons.length)corrections.push({index:i,from:[sourceX,sourceZ],to:[rec.x,rec.z],moveM:round(hypot(x-sx,y-sy)),reasons})
 }
 // Check the outer edges of the B5 shoes at both double-support poses.
 // Face parallel to a close obstruction before trying other headings.
 function feet(v){
   const c=cos(v.r),s=sin(v.r),off=v.phase===0?-1:1
   for(const side of [-1,1])for(const du of [-.065,.065])for(const dz of [-.089,.185]){
     const u=side*.083+du,z=side*off*.289+dz
     const x=v.x-260+c*u+s*z,y=18-v.z+s*u-c*z
     let ground=0
     for(const p of paving)if(prism(x,y,p).d<0)ground=max(ground,p.z1)
     for(const p of blocks)if(prism(x,y,p).d<0)ground=max(ground,p.z1)
     if(Math.abs(ground-v.y)>tol)return false
     if(polygon(x,y,data.outer).d<0&&polygon(x,y,data.inner).d>0)return false
     for(const t of trees){
       const R=t.k*(t.m===1?1.40:t.m===3?1.15:.55)
       const dx=x-t.x,dy=y-t.y
       if(dx*dx+dy*dy<R*R)return false
     }
   }
   return true
 }
 list.forEach((v,i)=>{
   const q=evaluate(v.x-260,18-v.z,i,list)
   if(q.limit.gap<.25)v.r=atan2(q.limit.ny,q.limit.nx)+(i%2?PI:0)
   const r=v.r
   for(let j=0;j<48&&!feet(v);j++)v.r=r+(j%2?1:-1)*Math.ceil((j+1)/2)*PI/24
 })
 const expected=list.map(v=>({...v}))
 function audit(){
   const errors=[],heights={},surfaces={},overlaps=[],positions=[]
   let minWall=Infinity,minTree=Infinity,minPeople=Infinity,adjustedY=0
   if(source.length!==148||list.length!==148)errors.push('plot visitors '+list.length)
   for(const [i,v] of list.entries()){
    const q=evaluate(v.x-260,18-v.z,i,list)
    const src=source[i],e=expected[i]
    if(!e||!src||v.id!==src[3]||!Object.values(v).every(Number.isFinite)||
      ['x','y','z','r','phase'].some(k=>Math.abs(v[k]-e[k])>tol))errors.push('visitor source '+i)
    if(Math.abs(v.y-q.floor)>tol||q.floor===0)errors.push('visitor ground '+i)
    if(!feet(v))errors.push('shoe contact '+i)
    if(src&&Math.abs(v.y-src[2])>tol)adjustedY++
    if(q.hits.length){overlaps.push([i,...q.hits]);errors.push('visitor overlap '+i+' '+q.hits.join(', '))}
    heights[v.y]=(heights[v.y]||0)+1;surfaces[q.surface]=(surfaces[q.surface]||0)+1
    minWall=min(minWall,q.wall);minTree=min(minTree,q.tree);minPeople=min(minPeople,q.person)
    positions.push([i,v.id,round(v.x),v.y,round(v.z)])
   }
   return {errors,count:list.length,sourceCount:source.length,heights,surfaces,adjustedY,
      minWallDistanceM:round(minWall),minPlantEdgeDistanceM:round(minTree),minCentreDistanceM:round(minPeople),
      bodyRadiusM:body,shoeCorners:list.length*8,peoplePairs:list.length*(list.length-1)/2,plantChecks:trees.length*list.length,
      overlaps,corrections,positionFields:['index','id','X','Y','Z'],positions}
 }
 return {list,audit}
}
