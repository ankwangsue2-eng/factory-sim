// Offline R17 rig test. Input hulls from drivers.json, positions from actA.
// Recompute the projected hull of the ACTUAL shader joint output, independently
// of the guard. Distances are lower bounds from normalized separating axes.
'use strict'
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const here=__dirname,base=['..','../..','../../lab/gpt/a17'].map(x=>path.resolve(here,x)).find(d=>fs.existsSync(path.join(d,'B5/src/rig17.js')))
const read=x=>fs.readFileSync(path.join(base,x),'utf8'),json=x=>JSON.parse(fs.readFileSync(path.join(here,x+'.json'),'utf8'))
const T=require(path.join(base,'B5/src/three.js'))
const {rig17,makeSafety17,makeObstacles17}=Function(['safety17','driver17','rig17'].map(x=>read('B5/src/'+x+'.js')).join('\n')+'\nreturn {rig17,makeSafety17,makeObstacles17}')()
const cars=json('actA').boot.actual,specs=json('drivers')
const marks=JSON.parse(read('levels/B2_floor_marks.json')),walls=JSON.parse(read('levels/B2_walls_doors.json')),plan=Function('window',read('levels/B2.js')+'\nreturn window.DEPT_FLOORS.B2')({})
const dims=q=>{const x=q.map(z=>z[0]),y=q.map(z=>z[1]),l=Math.min(...x),t=Math.min(...y),w=Math.max(...x)-l,h=Math.max(...y)-t;return[l+w/2,t+h/2,w,h]}
const fleet=cars.map(c=>{
 const spec={...specs.find(s=>s.bay===({'E-20':'E-17','E-23':'E-14'}[c.bay]||c.bay)),bay:c.bay}
 const node=new T.Group();node.position.fromArray(c.position);node.rotation.y=c.yaw;node.updateMatrix()
 const joints=Array.from({length:10},()=>new T.Matrix4())
 return {...c,spec,node,front:spec.wheels[0][2],rear:spec.wheels[2][2],joints,colors:[],mat:[{uniforms:{joints17:{value:joints}}}]}
})
const parked=marks.stalls.flatMap((s,i)=>['E-25','S-07'].includes(s.num)||i%7===1||i%5===0||s.depth<4.45||s.width<2.12?[]:[[...s.c,Math.atan2(...s.face)]])
const fixed=makeObstacles17(walls,plan,dims,parked,fleet,marks)
const guard=makeSafety17(T,fleet,fixed)
for(const c of fleet)c.r=rig17(T,c,guard)
// Gift wrapping in XZ, based on world matrix * visible door joint.
const hull=p=>{
 let a=p.reduce((u,v)=>v.x<u.x||v.x===u.x&&v.z<u.z?v:u),first=a,out=[]
 do{
  out.push(a)
  let b=a
  for(const v of p){
   const d=(b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x)
   if(b===a||d<0||d===0&&Math.hypot(v.x-a.x,v.z-a.z)>Math.hypot(b.x-a.x,b.z-a.z))b=v
  }
  a=b;assert.ok(out.length<=p.length)
 }while(a!==first)
 return out
}
const leaf=(c,side)=>hull((c.spec.hull3||c.spec.hull).map(t=>new T.Vector3(side*t[0],t.length===3?t[1]:0,t[t.length-1]).applyMatrix4(c.joints[side===1?1:2]).applyMatrix4(c.node.matrix)))
const body=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>new T.Vector3(x*c.spec.width/2,0,z*c.spec.length/2).applyMatrix4(c.node.matrix))
const gap=(p,q)=>{
 let best=-Infinity
 for(const s of [p,q])s.forEach((a,i)=>{
  const b=s[(i+1)%s.length],n=new T.Vector2(b.z-a.z,a.x-b.x).normalize(),project=t=>n.x*t.x+n.y*t.z
  const l=p.map(project),r=q.map(project)
  best=Math.max(best,Math.min(...l)-Math.max(...r),Math.min(...r)-Math.max(...l))
 })
 return best
}
const report={method:'R17 joint matrices, gift wrapping projected XYZ door points, independent separating-axis check against adjacent car and door. B2 fixed obstacles plus reserved moving bays. Distances in mm.',pairs:[],frames:0,contacts:0,blockedDepartures:0}
for(const a of fleet)for(const b of fleet){
 if(a===b||a.node.position.distanceTo(b.node.position)>3)continue
 const i=Math.sign(b.position[2]-a.position[2]),j=-i
 let minGap=Infinity
 const check=()=>{
  const l=leaf(a,i),r=leaf(b,j)
  const dist=Math.min(gap(l,r),gap(l,body(b)),gap(r,body(a)))
  report.frames++
  if(dist<=0)report.contacts++
  minGap=Math.min(minGap,dist)
 }
 const ramp=(c,s,opening)=>{
  for(let n=0;n<=32;n++){
   const actual=c.r.setOpen(s,opening?n/32:1-n/32)
   if(actual>0){
    assert.equal(c.r.moveTo(c.position[0]-.02,c.position[2],c.yaw,.02),false)
    assert.equal(c.r.setDistance(1),false)
    report.blockedDepartures++
   }
   check()
  }
 }
 ramp(a,i,true);ramp(b,j,true)
 const deg=(v,s)=>+(v.r.state().angles[s]*180/Math.PI).toFixed(3)
 const degrees=[deg(a,i),deg(b,j)]
 ramp(b,j,false);ramp(a,i,false)
 assert.ok(a.r.canDrive()&&b.r.canDrive())
 report.pairs.push({first:a.bay,second:b.bay,sides:[i,j],degrees,minGapMm:+(minGap*1000).toFixed(4)})
}
report.pass=report.pairs.length===8&&report.contacts===0&&report.blockedDepartures>0
fs.writeFileSync(path.join(here,'adjacent.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
assert.ok(report.pass)
