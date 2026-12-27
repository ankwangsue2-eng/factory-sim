'use strict'
// Geometry and camera test. Uses real r147, mocked 2D labels, no browser or external requests.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const T=global.T=require(path.join(root,'B5/src/three.js'))
global.window=global;global.V=T.Vector3;global.innerWidth=720;global.innerHeight=900
require(path.join(root,'src/source/jyp_data.js'))
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),getImageData:()=>({data:new Uint8Array(32)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={head:{appendChild(){}},createElement:()=>({getContext:()=>fake})}
global.Image=class{width=900;height=800;decode(){return Promise.resolve()}set src(v){this.onload?.()}}
global.cinemaAssets={};global.reel12=JSON.parse(read('cinema/video/playlist.json'))
global.day=0;global.state={light:0};global.S=new T.Scene();global.SIM={THREE:T,scene:S}
global.cin11={street:{scene:new T.Scene()},deck:{scene:new T.Scene()}}
global.R={shadowMap:{}}
global.building={root:new T.Group(),wallMeshes:Array.from({length:5},()=>new T.Mesh(new T.BoxGeometry())),night(){}}
global.ambient=new T.Group();global.sun=new T.Group()
let time=100
global.performance={now:()=>time}
Function(read('src/source/floorview.js'))()
global.lifts18=Function(read('src/lift18.js')+';return lifts18')()
const parts='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ').map(k=>read('cinema/'+k+'.js'))
global.D=new T.Scene();Function(read('src/facade_fit.js'))();Function(read('src/show18.js'))()
global.sectionFloors12=[];for(let f=1;f<=17;f++)Function(read("packs/floor-"+f+"F.js"))()
for(let i=0;i<parts.length;i++)parts[i]=parts[i].split('const sectionFloors12=')[0]
const [make,prep,section,pack,roof]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},sectionWorld12,pack11,buildRoof]')()
const audit=[]
async function run(f){
 const C=make(f>=4?'roof':'1F');C.floor12=f
 prep(C,f)
 const view=section(C,f),base=view.base
 const box=new T.Box3(),c=new V(),d=new V()
 const stats={floor:f,base,roof:view.height,original:0,wall:0,furn:0,untouched:0,oversized:0,structural:0,originalArea:0,coreArea:0,objects:[]}
 for(const [key,g] of Object.entries(C.groups)){
  if(key.endsWith('Lid')||[f===1?'high':'low','gate','outline'].includes(key))continue
  for(const o of g.children){
   if(!o.geometry||!o.visible||o.isInstancedMesh)continue
   o.updateMatrix()
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   box.copy(o.geometry.boundingBox).applyMatrix4(o.matrix)
   const lo=box.min.y,hi=box.max.y
   if(!(lo<base+1.8&&hi>base+1.8))continue
   box.getCenter(c);box.getSize(d)
   let id=C.section18.code(o,key,box,d,c)
   stats.original++
   if(o.userData.block&&!o.material?.transparent&&o.scale.y>=.3&&Math.abs(o.rotation.x)+Math.abs(o.rotation.z)<.001){
    const a=o.scale.x*o.scale.z
    stats.originalArea+=a
    if(a>=1)stats.coreArea+=a
   }
   if(o.userData.wall18||(id&&id<=4)||id>16)stats.wall++
   else if(hi>view.height+1e-3)stats.structural++
   else if(hi>base+3.4+1e-3&&id>=9&&id<=12)stats.oversized++
   else if(id)stats.furn++
   else stats.untouched++
   stats.objects.push([key,o.name,Math.round((c.x+260)*100)/100,Math.round((c.z+18)*100)/100,+d.x.toFixed(3),+d.z.toFixed(3),+lo.toFixed(3),+hi.toFixed(3),id])
  }
 }
 for(const k of ['originalArea','coreArea'])stats[k]=+stats[k].toFixed(2)
 // Clear measurements collected before the real pack.
 view.stats.walls=view.stats.furniture=view.stats.hanging=view.stats.columns=0;view.stats.faces.fill(0)
 await pack(C,['slice','sliceLid','main','mainLid','entry','entryLid','low','lowLid','high','highLid','roof','roofLid'])
 view.init();view.sync({inside:false,lid:false})
 assert.equal(C.cutHeight,view.height)
 stats.retail=view.stats
 let shaders=0
 C.scene.traverse(o=>{
  if(!o.material||!o.geometry)return
  const m=o.material
  if(o.geometry.attributes.fvw){
   const s={uniforms:{},...T.ShaderLib[m.isMeshStandardMaterial?'standard':m.isMeshPhongMaterial?'phong':m.isMeshLambertMaterial?'lambert':'basic']}
   m.onBeforeCompile(s,{})
   assert(s.vertexShader.includes('s18Mask')&&s.fragmentShader.includes('s18Mask'))
   shaders++
  }
 })
 assert(shaders>0)
 const floorY=JYP_DATA.levels[f-1]
 assert(Math.abs(view.height-(f===1?5.59:(JYP_DATA.levels[f]??floorY+4.2)-.25))<.01)
 const camera=[]
 for(let i=0;i<8;i++){
  const az=i*Math.PI/4
  view.update(az,36,true)
  const before=view.info()
  view.update(az+Math.PI*32/180,36)
  assert.equal(view.info().bearing,before.bearing)
  view.update(az+Math.PI*33/180,36)
  assert.notEqual(view.info().bearing,before.bearing)
  assert(view.busy())
  time+=100;view.update(az+Math.PI*33/180,36)
  assert(view.info().scale.includes(.5))
  time+=100;view.update(az+Math.PI*33/180,36)
  assert(!view.busy())
  camera.push(before.front)
 }
 assert.deepEqual(camera,[[2],[1,2],[1],[1,4],[4],[3,4],[3],[2,3]])
 view.update(0,200,true);assert(view.info().scale.every(n=>n===0))
 if(!view.stats.faces.every(v=>v>0))console.warn('missing direction',f,view.stats.faces)
 view.sync({inside:true,lid:false});assert.equal(C.cutHeight,Infinity)
 view.free();C.free()
 const {objects,...summary}=stats
 console.log(JSON.stringify(summary));audit.push(stats)
}
;(async()=>{
 const levels=process.argv.slice(2).map(Number)
 for(const f of levels.length?levels:Array.from({length:17},(_,i)=>i+1))await run(f)
 fs.writeFileSync(path.join(__dirname,'../../checks/view18.json'),JSON.stringify(audit))
})().catch(e=>{console.error(e.stack);process.exitCode=1})
