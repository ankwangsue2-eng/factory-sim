// Geometry verification is independent of the browser, based on generated index buffers.
const fs=require('fs'),path=require('path'),assert=require('assert')
const src=path.join(__dirname,'../B5/src')
const T=require(src+'/three.js')
const {fleet,make}=Function(fs.readFileSync(src+'/valet14.js','utf8').split('const valetFleet14=')[0]+';return makeValet14')()(T)
const marks=require('../levels/B2_floor_marks.json')
const SPEC=require('../levels/B2_walls_doors.json')
global.window={};require('../levels/B2.js')
const plan=global.window.DEPT_FLOORS.B2,clean=v=>+v.toFixed(5)
let cars=[],near=0,far=0,clear={wall:1e3,column:1e3,vehicle:1e3,side:1e3,back:1e3}
const parked=[]
for(let [i,s] of marks.stalls.entries()){
 if(['E-25','S-07'].includes(s.num)||i%7===1||i%5===0||s.depth<4.45||s.width<2.12)continue
 const c=fleet.find(item=>item.bay===s.num)
 let [fx,fz]=s.face,x=s.c[0]+fx*(c?.offset||0),z=s.c[1]+fz*(c?.offset||0),yaw=Math.atan2(fx,fz)
 let a=2.2,b=1.065
 if(c){
  const detail=make(c,true),overview=make(c,false)
  const bounds=new T.Box3()
  for(const g of [...detail,...overview]){
   for(let attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),c.bay+' finite')
   assert(g.index.array.every(i=>i<g.attributes.position.count),c.bay+' range')
   bounds.union(g.boundingBox)
  }
  const tris=arr=>arr.reduce((n,g)=>n+g.index.count/3,0)
  let count={near:tris(detail),far:tris(overview)}
  near+=count.near;far+=count.far
  assert(detail.length===2&&overview.length===1)
  const {min,max}=bounds
  a=Math.max(-min.z,max.z);b=Math.max(-min.x,max.x)
  assert(Math.abs(min.y)<.0001&&Math.abs(max.y-c.H)<.005,c.bay+' height / contact')
  assert(Math.abs(c.front-c.rear-c.wheelbase)<.0001&&Math.abs(a-c.L)<.003,c.bay+' dimensions')
  assert(c.front+c.rf<c.L&&c.rear-c.rr>-c.L)
  clear.side=Math.min(clear.side,s.width/2-b)
  clear.back=Math.min(clear.back,s.depth/2+c.offset-a)
  cars.push({name:c.name,bay:c.bay,paint:c.finish,rgb:'#'+c.paint.toString(16).padStart(6,'0'),x:clean(x),z:clean(z),yaw:clean(yaw),
   length:2*c.L,width:2*b,height:c.H,bodyWidth:2*c.W,wheelbase:c.wheelbase,footprint:[min.x,max.x,min.z,max.z].map(clean),
   noseOverhang:clean(Math.max(0,a+c.offset-s.depth/2)),...count})
 }
 parked.push({x,z,a,b,u:fx,v:fz,bay:s.num,special:!!c})
}
function gap(p,q){
 let x=p.x-q.x,z=p.z-q.z,u=Math.abs(p.u*q.u+p.v*q.v),v=Math.abs(p.u*q.v-p.v*q.u)
 return Math.max(Math.abs(x*q.u+z*q.v)-q.a-p.a*u-p.b*v,Math.abs(x*q.v-z*q.u)-q.b-p.a*v-p.b*u,
 Math.abs(x*p.u+z*p.v)-p.a-q.a*u-q.b*v,Math.abs(x*p.v-z*p.u)-p.b-q.a*v-q.b*u)
}
for(const c of parked.filter(p=>p.special)){
 for(let w of SPEC.walls)clear.wall=Math.min(clear.wall,gap(c,{x:w.cx,z:w.cz,a:w.length_m/2,b:w.thick_m/2,u:w.dx,v:w.dz}))
 for(let poly of plan.park.cols){
  const [x0,z0]=poly[0],[x1,z1]=poly[2]
  clear.column=Math.min(clear.column,gap(c,{x:(x0+x1)/2,z:(z0+z1)/2,a:Math.abs(x1-x0)/2,b:Math.abs(z1-z0)/2,u:1,v:0}))
 }
 for(const v of parked)if(c!==v)clear.vehicle=Math.min(clear.vehicle,gap(c,v))
}
for(const key in clear){clear[key]=clean(clear[key]);assert(clear[key]>=0,key+': '+clear[key])}
assert(cars.length===8&&new Set(cars.map(c=>c.name)).size===8)
assert(near<=80000&&far<=8200)
const report={cars,near,far,clear,parked:parked.length}
if(process.argv.includes('--record'))fs.writeFileSync(__dirname+'/vehicles14.json',JSON.stringify(report,null,2)+'\n')
else assert.deepStrictEqual(report,require('./vehicles14.json'))
console.log('B2',near,far,clear,cars.map(c=>c.bay+':'+c.noseOverhang).join(' '))
