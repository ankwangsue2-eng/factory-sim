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
const [make,prep,section,pack,roof]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},sectionWorld12,pack11,buildRoof]')()
const audit=[]
async function run(f){
 const C=make(f>=4?'roof':'1F');C.floor12=f
 prep(C,f)

 C.scene.updateMatrixWorld(true)
 const h=C.section12.height
 const meshes=Object.entries(C.groups).filter(([k])=>!k.endsWith('Lid')&&k!==(f===1?'high':'low')).flatMap(([,g])=>g.children).filter(o=>o.geometry?.attributes.position&&o.visible&&!o.isInstancedMesh)
 const ray=new T.Raycaster(),pt=new T.Vector3(),down=new T.Vector3(0,-1,0)
 const test=(x,z,top,far)=>{
   ray.set(pt.set(x,top,z),down)
   ray.far=far
   return ray.intersectObjects(meshes,false)
 }
 for(let {id,bay:[x,z,u,v],cn} of C.lifts18.shafts.filter(q=>q.cn)){
  const hits=test((x+u)/2,(z+v)/2,cn.floor+3.2,cn.floor+4.5).filter(o=>!o.object.material.transparent)
  console.log(f,id,hits.map(o=>[o.object.name,o.point.y]))
 }
 if(f===1){
  for(const z of [8.45,9.75]){
   const samples=[]
   for(let x=287.6;x<296.15;x+=.47){
    const hits=test(x,z,1.5,8).filter(o=>!o.object.material.transparent)
    samples.push([+x.toFixed(1),hits[0]?.object?.name,+hits[0]?.point?.y.toFixed(2)])
   }
   console.log(z,samples)
  }
 }
 if(f===5)for(const x of [290,300])for(const dz of [-.9,0,.9])console.log('5F',x,dz,test(x,-26+dz,h+1.9,2.2).slice(0,2).map(o=>[o.object.name,o.point.y]))
 const view=section(C,f)
 await pack(C,['slice','sliceLid','main','mainLid','entry','entryLid','low','lowLid','high','highLid','roof','roofLid'])
 view.init();view.sync({inside:false,lid:false})
 for(let i=0;i<8;i++){
   view.update(i*Math.PI/4,36,true)
   C.lifts18.tick(i)
 }
 view.free();C.free()
}
;(async()=>{for(const f of [1,2,3,4,5,6,7])await run(f)})().catch(e=>{console.error(e.stack);process.exitCode=1})
