// node checks/bay15.cjs    •    B2, source transforms + decoded geometry, no WebGL.
// The 100 mm stripe is centred on either side and at the back of the stall.
// The road-facing edge has no stripe. Vehicle extents include both mirror meshes.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),root=path.resolve(__dirname,'..')
const read=p=>fs.readFileSync(path.resolve(root,p),'utf8')
const T=require(path.join(root,'B5/src/three.js'))
const src=read('B5/src/valet14.js'),marks=JSON.parse(read('levels/B2_floor_marks.json'))
const floor=read('B5/src/floor.js'),routes=read('B5/src/routes.js')
const game=read('B5/src/game/dept_build.js')
const stripeRule=game.split('\n').find(line=>line.includes('if(k===fr)continue')&&line.includes('vip?PAL.champ:COL.line'))
const stripeM=+stripeRule.match(/,L,([.\d]+),[.\d]+,vip\?PAL.champ:COL.line/)[1]
const paintM=+game.match(/paintPoly\(s.p,([.\d]+),fin\(fillC\|\|COL.stall/)[1]
assert.equal(stripeM,.100);assert.equal(paintM,.008)
assert.equal(marks.stalls.length,139)
const ids=[14,15,17,18,20,22,23,24].map(i=>'E-'+i)
// Source material IDs with tyre geometry. E-24 has a single body atlas.
const tyreIDs={'E-14':[21],'E-15':[1],'E-17':[34,35],'E-18':[38],
 'E-20':[28],'E-22':[20],'E-23':[2],'E-24':[0]}
const addCars=floor.slice(floor.indexOf('function addCars('),floor.indexOf('walks='))
assert.ok(addCars.includes('valetFleet14.park('))
// Execute addCars and park as shipped. Stub the contact decals only.
const scene=new T.Scene()
const load=new Function('T','S','MARKS',[
  "const LEVEL='B2',origin=()=>{},place=()=>{},underCar=null,shadow=null,flat=null,H=Math.PI/2,car=()=>{},parked=[],abs=Math.abs;let layer='';",
  routes.match(/^const manoeuvres=.+/m)[0],src,addCars,'addCars()',
  'return {adapter:valetFleet14,make:makeValet14(T).make,parked}'
].join('\n'))
const {adapter,make,parked}=load(T,scene,marks)
assert.deepEqual([...adapter.spaces.keys()].sort(),ids)
assert.equal(scene.getObjectByName('B2.valet').children.length,8)
scene.updateMatrixWorld(true)
const mm=m=>Math.round(m*1e4)/10,round=n=>Math.round(n*1e6)/1e6
function measure(car,bay,lod){
 const [u,v]=bay.face,[cx,cz]=bay.c,mat=car.node.matrixWorld
 const g=make(car,lod),p=new T.Vector3()
 const foot=new T.Box3()
 // Locate the four actual tyre contact patches independently of axle metadata.
 const wheels=Array.from({length:4},()=>new T.Box3())
 let vertices=0,triangles=0
 for(const [j,mesh] of g.entries()){
  const packed=Buffer.from(car.geo[lod][j].data,'base64')
  const pos=mesh.getAttribute('position'),indices=mesh.getIndex()
  assert.ok(indices&&indices.count%3===0&&pos.itemSize===3)
  assert.equal(pos.count*14+indices.count*2,packed.length)
  triangles+=indices.count/3
  const used=new Uint8Array(pos.count)
  for(const i of indices.array){assert.ok(i<pos.count);used[i]=1}
  for(let i=0;i<pos.count;i++)if(used[i]){
   p.fromBufferAttribute(pos,i)
   for(let a=0;a<3;a++)assert.ok(Math.abs(p.getComponent(a)-packed.readInt16LE(i*14+a*2)/10000)<.000001)
   p.applyMatrix4(mat)
   const x=p.x-cx,z=p.z-cz
   // Project the actual world vertex back to the surveyed stall, not the car.
   p.set(v*x-u*z,p.y,u*x+v*z)
   assert.ok(Number.isFinite(p.x+p.y+p.z))
   vertices++;foot.expandByPoint(p)
   if(p.y<=.035&&Math.abs(p.x)>.52&&Math.abs(p.z)>.64&&tyreIDs[car.bay].includes(packed[i*14+9]))
    wheels[(p.z>0?2:0)+(p.x>0?1:0)].expandByPoint(p)
  }
 }
 assert.equal(triangles,car.tris[lod])
 const {min,max}=foot
 const clearance={
  sideMinusX:bay.width/2+min.x-stripeM/2,
  sidePlusX:bay.width/2-max.x-stripeM/2,
  back:bay.depth/2+min.z-stripeM/2,
  openFront:bay.depth/2-max.z
 }
 assert.ok(Math.min(...Object.values(clearance))>0,car.bay+' paint overlap at LOD '+lod)
 // Body safety proxy is centred on the node. Vertex precision is 0.1 mm.
 const dz=(car.node.position.x-cx)*u+(car.node.position.z-cz)*v
 assert.ok(Math.max(-min.x,max.x)<=car.radius+.000051,car.bay+' width exceeds guide')
 assert.ok(Math.max(dz-min.z,max.z-dz)<=car.L+.000051,car.bay+' length exceeds guide')
 assert.ok(min.y>=-.000051,car.bay+' below slab')
 const contact=wheels.map((box,i)=>{
  assert.ok(!box.isEmpty()&&box.min.y<=paintM+.000051,car.bay+' wheel above stall surface at LOD '+lod)
  const ctr=box.getCenter(new T.Vector3())
  const axle=i<2?'rear':'front'
  assert.ok(Math.abs(ctr.z-dz-car[axle])<.15&&Math.abs(Math.abs(ctr.x)-car[axle+'Track']/2)<.15,car.bay+' contact outside axle group')
  return {x:mm(ctr.x),z:mm(ctr.z),lowestY:mm(box.min.y)}
 })
 return {lod,triangles,vertices,
  boxMm:[min.toArray().map(mm),max.toArray().map(mm)],
  gapMm:Object.fromEntries(Object.entries(clearance).map(([k,gap])=>[k,mm(gap)])),contactMm:contact}
}
const results=[]
for(const [num,car] of adapter.spaces){
 const bay=marks.stalls.find(o=>o.num===num),pos=car.node.position
 assert.equal(bay.type,'발렛')
 assert.equal(parked.filter(([x,z,r])=>x===pos.x&&z===pos.z&&r===car.node.rotation.y).length,1)
 assert.equal(adapter.find(pos.x,pos.z),car)
 assert.ok(Math.abs(car.node.rotation.y-Math.atan2(...bay.face))<1e-6)
 results.push({bay:num,name:car.name,centreM:bay.c.map(round),sizeMm:[mm(bay.width),mm(bay.depth)],face:bay.face,
  nodeM:pos.toArray().map(round),yawRad:round(car.node.rotation.y),levels:[0,1,2].map(l=>measure(car,bay,l))})
}
const levels=results.flatMap(r=>r.levels)
const minGapMm=Object.fromEntries(Object.keys(levels[0].gapMm).map(k=>[k,Math.min(...levels.map(l=>l.gapMm[k]))]))
const tyre=levels.flatMap(l=>l.contactMm.map(p=>p.lowestY))
const summary={cars:results.length,meshes:levels.length,tyrePatches:tyre.length,tyreLowestFromSlabMm:[Math.min(...tyre),Math.max(...tyre)],minGapMm,
 trianglesByLevel:[0,1,2].map(k=>results.reduce((s,r)=>s+r.levels[k].triangles,0))}
const out={moduleSHA256:crypto.createHash('sha256').update(src).digest('hex'),three:T.REVISION,level:'B2',
 method:'Transform every indexed vertex, including glass, to the surveyed parking frame. Subtract half the line width on three painted sides. Tire measurements use geometry, not texture alpha. Contact order is rear -X, rear +X, front -X, front +X. Y is relative to the structural floor. A tire must reach the 8 mm parking surface and not extend below the slab.',
 stripeMm:mm(stripeM),surfaceMm:mm(paintM),summary,results}
fs.writeFileSync(path.join(__dirname,'bay15.json'),JSON.stringify(out,null,2)+'\n')
console.log(JSON.stringify(summary))
