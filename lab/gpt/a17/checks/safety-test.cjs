// Read-only deterministic contract and geometry tests. Run from workspace root
// with node w17/safety-test.cjs, or place this and safety.js in a17/checks.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const from=__dirname
const root=fs.existsSync(path.join(from,'../B5/src/three.js'))?path.resolve(from,'..'):path.resolve(from,'../lab/gpt/a15')
const T=require(path.join(root,'B5/src/three.js'))
const read=f=>fs.readFileSync(f,'utf8')
const {makeSafety17,makeObstacles17}=Function(read(path.join(from,'../B5/src/safety17.js'))+'\nreturn {makeSafety17,makeObstacles17}')()
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`expected ${a}≈${b}`)
const half=Math.PI/2,H=.95
// Synthetic moving leaves used only to exercise the controller mathematically.
function vehicle(x,z,yaw=0,width=2,length=4.6) {
  const root=new T.Group()
  root.position.set(x,0,z);root.rotation.y=yaw;root.updateMatrix();root.matrixAutoUpdate=false
  return {root,spec:{width,length,hinge:[H,.75,.6],hull:[[.88,-.8],[1,-.8],[1,.6],[.88,.6]],maxAngle:half}}
}
const a=vehicle(0,0),b=vehicle(2.86,0),vehicles=[a,b]
const safety=makeSafety17(T,vehicles)
const original=a.root.matrix.clone()
assert.equal(safety.canDrive(a),true)
assert.equal(safety.canOpen(a,1,1.2),false)
assert.equal(safety.canOpen(a,-1,1.2),true)
assert.equal(safety.setBoarding(a,true,1,1.2),false)
assert.equal(safety.canDrive(a),true)
const safe=safety.door(a,1,1.2)
assert.ok(safe>0&&safe<1.2)
const edge=H+1.4*Math.sin(safe)+.05*Math.cos(safe)
close(edge,2.86-1-.008,.00012)
assert.equal(safety.canDrive(a),false)
assert.equal(safety.move(a,0,5,0),false)
assert.deepEqual(a.root.matrix,original)
assert.equal(safety.door(a,1,0),0)
assert.equal(safety.canDrive(a),true)
assert.equal(safety.setBoarding(a,true,-1,1.2),true)
assert.equal(safety.canMove(a,0,.05,0),false)
assert.equal(safety.setBoarding(a,false),true)
assert.equal(safety.canMove(a,0,.05,0),true)
assert.equal(safety.move(a,0,.05,0),true)
close(a.root.matrix.elements[14],.05)
assert.equal(safety.move(a,0,0,0),true)
assert.equal(safety.canMove(a,6,0,0),false)
assert.equal(safety.canMove(a,0,0,half),false)
assert.equal(safety.move(a,NaN,3),false)
assert.equal(safety.canOpen(a,1,Infinity),false)
assert.equal(safety.canOpen(a,1,.15),true)
assert.equal(safety.canOpen(b,-1,.42),true)
assert.equal(safety.setBoarding(a,true,1,.28),true)
assert.equal(safety.canOpen(b,-1,.42),false)
assert.equal(safety.canMove(b,2.25,0,0),false)
assert.equal(safety.setBoarding(a,false),true)
assert.equal(safety.door(a,1,.28),.28)
assert.equal(safety.canOpen(b,-1,.42),false)
assert.equal(safety.canMove(b,2.25,0,0),false)
assert.equal(safety.door(a,1,0),0)
assert.equal(safety.canMove(b,2.25,0,0),true)
assert.equal(safety.canOpen(b,-1,.42),true)
// Tiny column halfway along the sweep. Both endpoints clear it.
const c=vehicle(0,0)
const dot={x:H+1.28/Math.SQRT2,z:.6-1.28/Math.SQRT2,width:.01,length:.01}
const post=makeSafety17(T,[c],[dot])
assert.equal(post.canOpen(c,1,half),false)
const toPost=post.door(c,1,half)
assert.ok(toPost>.5&&toPost<Math.PI/4)
assert.equal(post.door(c,1,0),0)
dot.x=4
assert.equal(post.canOpen(c,1,half),true)
dot.x=H+1.28/Math.SQRT2
assert.equal(post.canOpen(c,1,half),false)
assert.equal(post.canOpen(c,-1,half),true)
const car=vehicle(0,0,0,1.6,4)
const corner={x:0,z:2.10,width:.015,length:.015}
const turn=makeSafety17(T,[car],[corner])
assert.equal(turn.canMove(car,0,0,0),true)
assert.equal(turn.canMove(car,0,0,Math.PI),false)
// Test optional rising-axis model, projected from measured 3D hull points.
c.spec.axis=[1,0,0]
assert.equal(post.canOpen(c,1,half),false)
c.spec.hull3=c.spec.hull.flatMap(([x,z])=>[[x,.4,z],[x,1.3,z]])
assert.equal(post.canOpen(c,1,half),true)
// A 4 mm post on a known interior point of the door arc, random side and yaw.
let seed=76284
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/2**32}
const randomized=256
for(let n=0;n<randomized;n++){
  const x=random()*30,z=random()*30,yaw=(random()-.5)*12,v=vehicle(x,z,yaw)
  const side=random()>.5?1:-1
  const d=.9+random()*.48,t=.12+random()*1.38,rx=side*(H+d*Math.sin(t)),rz=.6-d*Math.cos(t)
  const pin={x:x+rx*Math.cos(yaw)+rz*Math.sin(yaw),z:z+rz*Math.cos(yaw)-rx*Math.sin(yaw),width:.004,length:.004}
  const k=makeSafety17(T,[v],[pin])
  assert.ok(k.door(v,side,half)<t)
}
// Actual B2 bearings and existing car envelopes. Demonstration hull only.
const level=f=>read(path.join(root,'levels',f))
const SPEC=JSON.parse(level('B2_walls_doors.json')),MARKS=JSON.parse(level('B2_floor_marks.json'))
const plan=Function('window',level('B2.js')+'\nreturn window.DEPT_FLOORS.B2')({})
const dims=q=>{let X=q.map(v=>v[0]),Z=q.map(v=>v[1]),a=Math.min(...X),b=Math.min(...Z),w=Math.max(...X)-a,d=Math.max(...Z)-b;return [a+w/2,b+d/2,w,d]}
const fleet=[],parked=[]
const bays=['E-14','E-15','E-17','E-18','E-20','E-22','E-23','E-24']
for(const [i,s] of MARKS.stalls.entries()){
  if(['E-25','S-07'].includes(s.num)||i%7===1||i%5===0||s.depth<4.45||s.width<2.12)continue
  const yaw=Math.atan2(...s.face),args=[...s.c,yaw]
  parked.push(args)
  if(bays.includes(s.num))fleet.push(Object.assign(vehicle(...args),{bay:s.num}))
}
assert.equal(fleet.length,bays.length)
const obstacles=makeObstacles17(SPEC,plan,dims,parked,fleet,MARKS)
const engine=makeSafety17(T,fleet,obstacles)
const sides=fleet.map(v=>{
  assert.equal(engine.canMove(v,v.root.position.x,v.root.position.z),true)
  assert.equal(engine.canMove(v,351,v.root.position.z),false)
  return {bay:v.bay,positive:engine.canOpen(v,1,1.1),negative:engine.canOpen(v,-1,1.1)}
})
assert.deepEqual(sides.filter(i=>i.positive).map(i=>i.bay),['E-14','E-17','E-20','E-22'])
assert.deepEqual(sides.filter(i=>i.negative).map(i=>i.bay),['E-15','E-18','E-20'])
console.log(JSON.stringify({pass:true,THREE:T.REVISION,angleToCar:safe,angleToPost:toPost,randomized,actualB2obstacles:obstacles.length,syntheticLeavesAtB2:sides}))
