// Standalone checks, optional argument a JSON array of actual R17 rigs.
// This covers the two contact reference points and pose determinism. It does
// not claim to test intersections between every triangle of clothing and trim.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require(path.resolve(__dirname,'../B5/src/three.js'))
const Driver=Function(fs.readFileSync(path.join(__dirname,'../B5/src/driver17.js'),'utf8')+';return makeDriver17')()
const demo=[
{bay:'E-20',seat:[.383,.31,.169],handle:[.928,.633,-.206],hinge:[.934,.54,.907],wheel:[.383,.735,.517],roofY:1.125,sillY:.33,pull:[.72,.685,.511],wheelRadius:.174,angle:66,steerAxis:[0,-.277,.961],width:2.1384,ankleY:.27},
{bay:'E-22',seat:[.443,.33,-.533],handle:[.9735,.798,-.562],hinge:[.916,.54,.349],wheel:[.442,.743,-.075],roofY:1.205,sillY:.381,pull:[.764,.553,-.305],wheelRadius:.182,angle:66,steerAxis:[0,-.265,.964],width:2.0751,ankleY:.312},
{bay:'E-24',seat:[.333,.546,.125],handle:[.778,.757,-.506],hinge:[.812,.55,.676],wheel:[.3717,.813,.42],roofY:1.24,sillY:.324,pull:[.7067,.8605,.2808],wheelRadius:.187,angle:64,steerAxis:[0,-.51917,.85466],width:1.8578,ankleY:.318}
]
let list=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):demo
const V=(...a)=>new T.Vector3(...a),smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
for(const s of list){
 const root=new T.Group(),d=Driver(T,root,s),m=d.root.children[0]
 const {bones}=m.skeleton
 let n=0,error=0,seat=0,wheel=0,top=99
 for(const sign of [-1,1])for(const angle of [.54,s.maxAngle??s.angle*Math.PI/180]){
   const points=[]
   for(let i=0;i<=400;i++){
     const j=i>200?400-i:i,t=j/200
     const rot=angle*smooth((t-.31)/.16)*(1-smooth((t-.76)/.19))
     const a=d.pose(t,sign,rot)
     root.updateMatrixWorld(true)
     const data=bones.flatMap(o=>o.matrixWorld.elements)
     assert.ok(data.every(Number.isFinite))
     if(i<=200)points.push(data)
     else assert.deepEqual(data,points[j])
     const p=a.userData.driver17
     if(t>=.31&&t<=.46)error=Math.max(error,p.reach)
     if(t===1){
       seat=Math.max(seat,V(...p.hip).distanceTo(V(sign*s.seat[0],s.seat[1],s.seat[2])))
       for(const h of p.hands)wheel=Math.max(wheel,Math.abs(V(...h).distanceTo(V(sign*s.wheel[0],s.wheel[1],s.wheel[2]))-(s.wheelRadius??.167)))
       const pos=m.geometry.attributes.position
       m.skeleton.update()
       for(let r=0;r<pos.count;r++)top=Math.min(top,s.roofY-m.boneTransform(r,V().fromBufferAttribute(pos,r)).y)
     }
     n++
   }
 }
 d.dispose();assert.equal(root.children.length,0)
 console.log(JSON.stringify({bay:s.bay,poses:n,openingGripError:error,wheelRadiusError:wheel,seatError:seat,headroom:top}))
 assert.ok(error<.001&&seat<.001&&wheel<.001&&top>=0)
}
