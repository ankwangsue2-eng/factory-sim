// Run with node checks/yard13.cjs. No browser or network access needed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('../B5/src/three.js'),V=T.Vector3,window={}
const read=name=>fs.readFileSync(path.join(__dirname,'..','cinema',name+'.js'),'utf8')
// Text textures are out of scope; only the dimensions of their place-holders matter.
const document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){},width:110})})})}
const {kit11,yard12,PLAN,guests12}=Function('window','document','T',[
  read('plan'),read('kit'),read('service').split('function service12(')[0],read('yard12'),read('person'),read('guests12'),
  'return {kit11,yard12,PLAN,guests12}'
].join('\n'))(window,document,T)
const C=kit11('roof')
C.yardScreen=o=>C.screens.push(o)
const yard=yard12(C,{exterior:false,plan:PLAN}),m=C.yardMetrics
const expected={trees:13,northTrees:8,westTrees:5,treePlanters:13,uplights:13,
  area:360,capacity:240,beanbags:100,mats:0,grass:140,wheelchairs:4,companions:4,
  steps:8,tiers:4,bridges:3,doors:5,screenPanels:5,galleryColumns:22,
  galleryPots:10,galleryBenches:8,longBeams:2,crossBeams:11,pendants:11}
for(const [key,count] of Object.entries(expected))assert.equal(m[key],count,key)
const trees=[...[25.5,28.07,30.64,33.21,35.79,38.36,40.93,43.5].map(x=>[x,36.4]),
  ...[19.4,22.4,25.4,28.4,31.4].map(y=>[23.25,y])]
const bays=Array.from({length:11},(_,i)=>15+4*i)
assert.deepEqual(yard.plan.trees,trees)
assert.equal(yard.seats.length,248)
assert(yard.seats.every(s=>s.x>=25.5&&s.x<=43.5&&s.y>15&&s.y<35&&s.type!=='돗자리'))
assert.equal(C.stats.fire_sprinkler,42);assert.equal(C.stats.fire_emergency,6)
assert.equal(C.stats.fire_cabinet,2)
assert(!C.groups.roof.children.some(obj=>obj.material?.transparent))
const geo=yard.structure.geometry,attrs=geo.attributes,P=attrs.position,W=attrs.finishYard
for(const a of Object.values(attrs)){
  assert.equal(a.count,P.count)
  assert(a.array.every(Number.isFinite))
}
const ranges=yard.structure.userData.roof13
assert.equal(ranges.treeRanges.length,13)
const points=Array.from({length:P.count},(_,i)=>new V().fromBufferAttribute(P,i))
const treesTested=ranges.treeRanges.map(([start,end],i)=>{
  const [x,y]=trees[i],pot=points.slice(start,end).filter(p=>Math.abs(p.y-17.6)<.0001)
  const height=Math.max(...points.slice(start,end).map(p=>p.y))-17
  assert(height>=6&&height<=7)
  const xWidth=Math.max(...pot.map(p=>p.x))-Math.min(...pot.map(p=>p.x))
  const yWidth=Math.max(...pot.map(p=>p.z))-Math.min(...pot.map(p=>p.z))
  for(const width of [xWidth,yWidth])assert(Math.abs(width-(i<8?1.6:1.4))<.0001)
  let uplight=false
  for(let k=start;k<end;k++){
    const p=points[k]
    if(W.getW(k)===-4)uplight=true
    assert(Math.hypot(p.x-x,p.z+y)<=2.25001)
  }
  assert(uplight)
  return {x,y,height:+height.toFixed(3),pot:i<8?'square 1.6 m':'round 1.4 m'}
})
const columns=yard.navBlocks.filter(b=>b.kind==='회랑 기둥').map(b=>[(b.x+b.r)/2,(b.y+b.t)/2])
assert.deepEqual(columns,[51,59].flatMap(x=>bays.map(y=>[x,y])))
const lights=new Set()
for(let i=0;i<P.count;i++){
  if(W.getW(i)===-6)lights.add(Math.round(-P.getZ(i)))
  if(P.getX(i)>50.49&&P.getX(i)<59.51&&P.getZ(i)<-13.99&&P.getZ(i)>-56.01)assert(P.getY(i)<20.60001)
}
assert.deepEqual([...lights],bays)
const screen=yard.screen.geometry.attributes.position
const panels=Array.from({length:5},(_,i)=>Array.from({length:4},(_,j)=>new V().fromBufferAttribute(screen,4*i+j)))
// Each convex pyramid runs from an eye point to one of the five LED planes.
// Sutherland-Hodgman clipping covers each full triangle, without relying on
// point samples or a guessed silhouette of the leaf masks.
function pyramid(eye,face){
  const inside=eye.clone().lerp(face[0].clone().lerp(face[2],.5),.5)
  const mk=(a,b,c)=>{
    let p=new T.Plane().setFromCoplanarPoints(a,b,c)
    return p.distanceToPoint(inside)<0?p.negate():p
  }
  return [mk(...face),...face.map((p,i)=>mk(eye,p,face[(i+1)%4]))]
}
function cuts(triangle,planes,polygon=false){
  // Fast path: all three vertices are outside one half-space.
  for(const p of planes)if(p.distanceToPoint(triangle[0])<0&&p.distanceToPoint(triangle[1])<0&&p.distanceToPoint(triangle[2])<0)return false
  let ring=triangle
  for(const p of planes){
    const next=[]
    let a=ring.at(-1),da=p.distanceToPoint(a)
    for(const b of ring){
      const db=p.distanceToPoint(b)
      if((da>=0)!==(db>=0))next.push(a.clone().lerp(b,da/(da-db)))
      if(db>=0)next.push(b)
      a=b;da=db
    }
    if(!next.length)return false
    ring=next
  }
  return polygon?ring:true
}
// Include every lawn seat, all companion chairs and accessible spaces.
const views=yard.seats.map(({x,y,h,type})=>{
  const eye=new V(x,h+(type==='휠체어'?1.16:.84),-y)
  return {x,y,type,eye,planes:panels.map(face=>pyramid(eye,face))}
})
// Estimate the union on a panel in real metres. At 8192 vertical samples
// each line spans less than 1.6 mm. Horizontal intersections are analytic.
function occlusion(eye,panel,triangles){
  const [a,b,,d]=panel,u=b.clone().sub(a).normalize(),w=a.distanceTo(b)
  const plane=new T.Plane().setFromCoplanarPoints(a,b,d),D=plane.distanceToPoint(eye)
  const silhouettes=triangles.map(t=>t.map(p=>{
    const q=eye.clone().lerp(p,D/(D-plane.distanceToPoint(p))).sub(a)
    return [q.dot(u),q.y]
  }))
  const N=8192,dy=(d.y-a.y)/N
  let total=0
  for(let j=0;j<N;j++){
    const y=dy*(j+.5),intervals=[]
    for(const tri of silhouettes){
      const ends=[]
      for(let k=0;k<tri.length;k++){
        const [x0,y0]=tri[k],[x1,y1]=tri[(k+1)%tri.length]
        if((y0>y)!==(y1>y))ends.push(x0+(x1-x0)*(y-y0)/(y1-y0))
      }
      if(!ends.length)continue
      const l=Math.max(0,Math.min(...ends)),r=Math.min(w,Math.max(...ends))
      if(r>l)intervals.push([l,r])
    }
    intervals.sort((a,b)=>a[0]-b[0])
    let k=0
    for(const [l,r] of intervals){total+=Math.max(0,r-Math.max(l,k))*dy;k=Math.max(k,r)}
  }
  return {m2:+total.toFixed(5),screenPercent:+(100*total/(12.5*m.screenWidth)).toFixed(4)}
}
const lods=[]
for(const span of [14,64]){
  C.yardLight(1,1,span)
  const {start,count}=geo.drawRange
  const [first,last]=ranges.galleryRange
  let roofTriangles=0,treeTriangles=[],frameTriangles=[]
  const index=geo.index.array
  for(let i=start;i<start+count;i+=3){
    const k=index[i],p=points[k],q=points[index[i+1]],r=points[index[i+2]]
    if(ranges.treeRanges.some(([a,b])=>a<=k&&k<b))treeTriangles.push([p,q,r])
    if(k>=first&&k<last)frameTriangles.push([p,q,r])
    if([p,q,r].every(pt=>pt.y>=20.3&&pt.x>50.49&&pt.x<59.51&&pt.z<-13.99&&pt.z>-56.01))roofTriangles++
  }
  const frameEdges=[],blocked=[]
  for(const {x,y,type,eye,planes} of views){
    for(const [panel,frustum] of planes.entries()){
      if(treeTriangles.some(t=>cuts(t,frustum)))blocked.push({x,y,type,panel})
      const intersections=frameTriangles.map(t=>cuts(t,frustum,true)).filter(Boolean)
      if(intersections.length)frameEdges.push({x:+x.toFixed(3),y:+y.toFixed(3),type,panel:'S'+(5-panel),
        minHeight:+Math.min(...intersections.flat().map(p=>p.y)).toFixed(3),
        ...occlusion(eye,panels[panel],intersections)})
    }
  }
  assert(treeTriangles.length>0&&frameTriangles.length>0)
  assert.deepEqual(blocked,[])
  // Check the *built* roof against 80 vertical lines through panel interiors.
  const ray=new T.Raycaster(),up=new V(0,-1,0)
  let clear=0
  for(const x of [51.5,52.5,53.5,54.5,55.5,56.5,57.5,58.5])for(const y of bays.slice(0,-1)){
    ray.set(new V(x,24,-y-2),up)
    const hit=ray.intersectObject(yard.structure,false)[0]
    assert(hit&&hit.point.y<20)
    clear++
  }
  const triangles=count/3+yard.screen.geometry.index.count/3
  assert(triangles<=25000)
  lods.push({span,triangles,treeTriangles:treeTriangles.length,roofTriangles,openVerticalLines:clear,
    testedEyes:views.length,panelsPerEye:panels.length,treeIntersections:blocked.length,frameEdges})
}
const camera=new T.PerspectiveCamera(64,16/9,.08,330)
camera.position.set(...PLAN.world(54,13.58,18.53))
camera.lookAt(...PLAN.world(55,34,19.4))
camera.updateMatrixWorld(true)
guests12(C,{exterior:true})
C.guestView(camera,14,0)
const occupants=C.guests12.filter(a=>a.seat.type==='회랑 벤치'&&a.visible)
assert.equal(occupants.length,2)
assert(occupants.every(o=>C.gallerySeats13.includes(o.seat)))
assert(C.guestMetrics.visible<=4)
const report={scope:'yard12.js 정적 마당과 화면 5장. 화재 설비, 카페, 사람은 삼각형 수에서 제외.',
  visibility:'눈점에서 스크린 5면까지의 사각뿔과 화분·나무 전체 삼각형 교차 검사. 다른 관람객과 가구는 제외. 회랑 끝단 접촉은 별도 기록.',
  metrics:m,treesTested,columns,lightRows:[...lights],fire:C.stats,lods,
  galleryGuests:occupants.map(o=>o.seat),visibleGuests:C.guestMetrics}
fs.writeFileSync(path.join(__dirname,'yard13.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(lods[0]))
