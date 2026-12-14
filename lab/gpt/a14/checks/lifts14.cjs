// node checks/lifts14.cjs. Actual r147 meshes before and after batching.
// DOM, image decoding and Canvas drawing are stubbed. GPU results are photographed separately.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')+'/'
const read=p=>fs.readFileSync(root+p,'utf8')
global.window=global;global.T=require(root+'B5/src/three.js');global.V=T.Vector3
require(root+'src/source/jyp_data.js')
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)}),measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
global.innerWidth=1680;global.innerHeight=960;global.cinemaAssets={}
global.Image=class{constructor(){this.width=2048;this.height=864}set src(v){if(this.onload)setTimeout(()=>this.onload(),0)}decode(){return Promise.resolve()}}
global.board12=(C,name,x,y,h,w,H,face)=>C.plane(x,y,h,w,H,face,C.glow('#FFFFFF'))
global.screen11=(C,id,x,y,h,w,H,face)=>{C.screens.push({id});return C.plane(x,y,h,w,H,face,C.glow('#C5D0E0'))}
const modules=['plan','kit','finish12','batch','section12','wc13','decor13','foyer','service','passages','street','halls']
const api=new Function(modules.map(k=>read('cinema/'+k+'.js')).join('\n')+'\nreturn {kit11,GATE14,buildEntry,buildService,pack11,passages,buildHalls,buildStreet,section12}')()
const D=api.GATE14,near=(a,b,t=.00004)=>Math.abs(a-b)<t
const unpack=new Function(read('src/foodUnpack.js')+'\nreturn unpackFood')()
const report={version:T.REVISION,tolerance:.02,world:D.world(),diameter:2*D.r,apertureR:D.cutRadius,tests:[],views:{}}
const check=(ok,name)=>{assert(ok,name);report.tests.push(name)}
const fixed=(n)=>+n.toFixed(5)
const A=()=>[0,0]
const centres=D.world()
function testVolume(group,h,name){
 const out={triangles:0,lightPoolPlanes:0,minimumClearanceR:[Infinity,Infinity],floorTouches:A(),shaftTouches:A()}
 if(name==='food')Object.assign(out,{fireEquipmentTouches:0,coveEdges:0})
 const P=new T.Triangle(),AABB=new T.Box3(),N=new V(),Q=new V()
 const hardware=[[294.51,15.36,.24,.75,1.84],[294.4,14.58,.4,.25,1.04],[305.6,15.91,.4,.25,1.04],[294.5,16.02,.15,.28,.97],[305.5,14.63,.15,.28,.97]]
  .map(([x,z,d,w,H])=>new T.Box3(new V(x-d/2,.06,z-w/2),new V(x+d/2,H,z+w/2)))
 const exceptions=[]
 group.updateMatrixWorld(true)
 group.traverse(o=>{
  if(!o.isMesh||!o.visible||o.geometry?.attributes.track14)return
  // Contact shade and spill light cards have transparent corners and do
  // not write depth. They cannot occlude a shaft or support a person.
  if(o.material?.transparent&&o.material.map&&o.material.polygonOffset&&
     !o.material.depthWrite&&o.geometry.type==='PlaneGeometry'){out.lightPoolPlanes++;return}
  const {position:p}=o.geometry.attributes,i=o.geometry.index
  for(let j=0;j<(i?.count||p.count);j+=3){
   out.triangles++
   P.a.fromBufferAttribute(p,i?i.getX(j):j).applyMatrix4(o.matrixWorld)
   P.b.fromBufferAttribute(p,i?i.getX(j+1):j+1).applyMatrix4(o.matrixWorld)
   P.c.fromBufferAttribute(p,i?i.getX(j+2):j+2).applyMatrix4(o.matrixWorld)
   AABB.setFromPoints([P.a,P.b,P.c])
   const a=AABB.min,b=AABB.max
   if(b.y<h-.26||a.y>h+(name==='gate'||name==='food'?4.978:D.headroom))continue
   if(name==='food'){
    if([3.025,2.625].some(h=>near(a.y,h)&&near(b.y,h))&&[P.a.distanceTo(P.b),P.b.distanceTo(P.c),P.c.distanceTo(P.a)].some(l=>near(l,.07,.0001)))out.coveEdges++
    if(a.y<1.84&&b.y>.06&&a.z<16.2&&b.z>14.3&&a.x<306&&b.x>294)
     for(let box of hardware)if(box.intersectsBox(AABB)&&box.intersectsTriangle(P))out.fireEquipmentTouches++
   }
   for(let [k,[x,z]] of centres.entries()){
    if(b.x<x-1.13||a.x>x+1.13||a.z>z+1.13||b.z<z-1.13)continue
    const low=a.y< h+.025&&b.y<=h+.025
    P.a.y=P.b.y=P.c.y=0
    let rad=P.closestPointToPoint(N.set(x,0,z),Q).distanceTo(N)
    if(!Number.isFinite(rad))continue
    out.minimumClearanceR[k]=Math.min(out.minimumClearanceR[k],rad)
    if(rad<(low?D.cutRadius*Math.cos(Math.PI/D.segments):D.r-.02)-.0001){
     out[low?'floorTouches':'shaftTouches'][k]++
     if(exceptions.length<7)exceptions.push([name,o.name,o.parent.name,fixed(rad),a.toArray().map(fixed),b.toArray().map(fixed)])
    }
   }
  }
 })
 out.minimumClearanceR=out.minimumClearanceR.map(n=>Number.isFinite(n)?fixed(n):null)
 report.views[name]=out
 if(exceptions.length)console.error(exceptions)
 check(!out.floorTouches.some(Boolean)&&!out.shaftTouches.some(Boolean),name+' floor and shaft clear')
 if(name==='food'){
  check(!out.coveEdges,name+' no 70 mm ceiling strip tops at 3.025/2.625 m')
  check(!out.fireEquipmentTouches,name+' B1 hydrant, guides and extinguishers unobstructed')
 }
}
// Extract the same passage quads as the generated shell, including the upper
// lintel. It belongs to the outdoor display list and is absent in kit11().
function woodReturns(){
 const source=read('src/source/jyp.js'),adapt=read('src/building.py')
 const raw=source.slice(source.indexOf('function passSides('),source.indexOf('const ROOF={edges:'))
 const replacement=adapt.match(/"(quad\(acc,\[x,0,-yo\].*?)",\s*"""(const edge=window\.CINEMA[\s\S]*?)"""/)
 assert(replacement&&raw.includes(replacement[1]),'passSides extraction')
 const pass=Function('window','D','PS','quad',raw.replace(replacement[1],replacement[2])+';return passSides')(
  {CINEMA:{gate14:D}},JYP_DATA,JYP_DATA.passage,(list,a,b,c,d)=>list.push(a,b,c,a,c,d))
 const points=[]
 pass(points)
 check(points.length===36,'two split exterior returns and their lintels')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 const m=new T.Mesh(g,new T.MeshBasicMaterial())
 m.position.set(260,0,18)
 const root=new T.Group()
 root.add(m)
 testVolume(root,0,'wood trim')
 testVolume(root,.3,'wood trim exterior')
}
function motion(C,mode){
 const r={steps:0,interlocks:0,overspeed:0,maxSpeed:0,openBoth:0,travelError:0,dwells:A(),openWidth:Infinity}
 const [solid,glass]=C.liftGroup14.children
 const vec=solid.userData.motion14
 check(vec===glass.userData.motion14,mode+' common uniforms')
 let n=0
 const tracks=[new Set(),new Set()],edges=[Infinity,Infinity],az=[new Set(),new Set()]
 for(let o of C.liftGroup14.children){
  n+=o.geometry.index.count/3
  let s={uniforms:{},vertexShader:T.ShaderLib.phong.vertexShader,fragmentShader:T.ShaderLib.phong.fragmentShader}
  o.material.onBeforeCompile(s)
  assert.equal(s.uniforms.motion14.value,vec)
  assert(s.vertexShader.includes('roll14*objectNormal.xz')&&s.vertexShader.includes('transformed.y+=state14.x')&&s.fragmentShader.includes('cabin14.x>liftClip14'))
  for(const src of [s.vertexShader,s.fragmentShader])assert.equal((src.match(/\(/g)||[]).length,(src.match(/\)/g)||[]).length)
  const {position:p,track14:q}=o.geometry.attributes
  for(let j=0;j<p.count;j++){
   const x=q.getX(j),i=x>40?1:0,k=q.getY(j),m=q.getZ(j),dx=p.getX(j)-x,dz=p.getZ(j)+D.center
   const R=Math.hypot(dx,dz)
   if(o===glass&&k===0&&near(R,D.r))az[i].add(Math.floor((Math.atan2(dz,dx)+Math.PI)*24/(2*Math.PI))%24)
   if(k===1)assert(R<.985,'cab must clear sill')
   if(m){
    tracks[i].add(k+'/'+Math.sign(m))
    // Track sweep at open = 1. A leaf corner cannot enter the opening.
    const dist=Math.abs(dz*Math.cos(m)-dx*Math.sin(m))
    r.openWidth=Math.min(r.openWidth,2*dist)
   }
   edges[i]=Math.min(edges[i],Math.abs(p.getX(j)-40))
  }
 }
 r.triangles=n;r.draws=C.liftGroup14.children.length
 r.angularBins=az.map(a=>a.size)
 r.innerOpening=fixed(edges[0]+edges[1])
 r.openWidth=fixed(r.openWidth)
 check(r.innerOpening>=6&&r.openWidth>=.899,mode+' measured passage and door widths')
 check(r.angularBins.every(n=>n===24),mode+' 360° shaft glazing')
 check(tracks.every(a=>a.size===(mode==='all'?6:4)),mode+' moving cabin and landing leaves')
 const ev=['EV-G1','EV-G2'].map(id=>C.liftCars12[id])
 let prev=null
 for(let k=0;k<=2160;k++){
  const t=k/60
  C.tickLift14(t)
  for(let i of [0,1]){
   let v=ev[i],z=vec.getComponent(i*2),sp=prev?Math.abs(z-prev[i])*60:0
   r.steps++
   r.maxSpeed=Math.max(r.maxSpeed,sp)
   if(sp>1.00001)r.overspeed++
   if(v.h!==z||z< -5.00001||z>.00001||!near(z+vec.getComponent((1-i)*2),-5))r.travelError++
   if(v.open&&(![0,-5].includes(z)||sp>.00001))r.interlocks++
   if(v.bays[0].open&&v.bays[-5].open)r.openBoth++
   if(!i&&v.open>.999)r.dwells[z===0?0:1]++
  }
  prev=ev.map(k=>k.h)
 }
 r.maxSpeed=fixed(r.maxSpeed)
 check(r.dwells.every(x=>x>0)&&r.interlocks+r.overspeed+r.openBoth+r.travelError===0,mode+' 36 s at 60 Hz, dual locks and stroke')
 for(let [time,h,o]of [[1.5,0,1],[6,-2.5,0],[10.5,-5,1],[15,-2.5,0]]){
  C.seekLift14(time);C.tickLift14(999)
  assert(near(ev[0].h,h)&&near(ev[0].open,o))
 }
 report.views[mode].motion=r
}
async function test(){
 check(T.REVISION==='147'&&D.r===1.1&&centres.every(([x,z],i)=>near(x,i?304.2:295.8)&&near(z,15.3)),'survey and renderer')
 woodReturns()
 const food=await unpack(T,fs.readFileSync(root+'B1/food.gz').toString('base64'))
 testVolume(food.group,0,'food')
 for(let mode of ['1F','gate','exterior','all']){
  const C=api.kit11(mode)
  if(mode!=='gate')api.buildEntry(C,mode==='exterior')
  if(mode==='1F'){api.passages(C);api.buildHalls(C);api.buildStreet(C)}
  let a=mode==='exterior'?null:api.buildService(C)
  if(mode==='1F')api.section12(C,mode)
  if(mode!=='all')testVolume(C.scene,mode==='gate'?-5:0,mode)
  else report.views[mode]={}
  if(a){
   const lifts=a.elevators.filter(q=>q.kind==='glass-round')
   check(lifts.length===2&&lifts.every(q=>q.landings.length===(mode==='all'?2:1)),mode+' count and stops')
   check(a.elevators.filter(q=>q.id.startsWith('EV-C')).every(q=>!q.stops.some(([h])=>h===-5)),mode+' old cinema landings absent')
   if(mode==='gate')check(!a.staff13&&!C.stats.gateSofas&&C.stats.gateLogo===1&&a.fire.filter(o=>o.type==='ABC').length===3&&a.fire.filter(o=>o.type==='cabinet').length===1,'gate equipment and logo retained')
  }
  await Promise.all(C.pending)
  await api.pack11(C,Object.keys(C.groups),mode==='exterior')
  motion(C,mode)
  C.free()
 }
 report.pass=true
 fs.writeFileSync(path.join(__dirname,'lifts14.json'),JSON.stringify(report,null,2)+'\n')
 console.log(JSON.stringify({pass:true,tests:report.tests.length,entry:report.views['1F'].motion}))
}
test().catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1})
