'use strict'
// Geometry pass for fireGrid18.py. Real r147 matrices and bounds, no browser.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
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
const floors=JSON.parse(fs.readFileSync(0,'utf8'))
extract(read,T)
function extract(read,T) {
 Function(read('src/facade_fit.js'))();global.D=new T.Group();Function(read('src/show18.js'))()
 const parts='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ').map(k=>read('cinema/'+k+'.js'))
 const [make,prep,F]=new Function(parts.join('\n')+'\nreturn [kit11,section12,sectionFloors12]')()
 const output={}
 for(let f=1;f<=17;f++){
  const C=make('1F'); C.floor12=f
  let d=F[f-1]=floors[f-1],H=d.h
  d.hardware=d.hardware?.filter(q=>q[0]!=='소화전함')
  F[f-1].safety18=[]
  prep(C,f+'F')
  const chairs=[]
  for(let o of C.groups.slice.children){
   if(!o.geometry||o.userData.wall18||o.userData.column18||o.isInstancedMesh||o.geometry.type==='PlaneGeometry')continue
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const b=o.geometry.boundingBox
   if(b.isEmpty())continue
   const ext=b.getSize(new T.Vector3()).multiply(o.scale)
   if(ext.x<.086||ext.z<.086||Math.max(ext.x,ext.z)<.248||Math.max(ext.x,ext.z)>12||ext.y<.026)continue
   const ctr=b.getCenter(new T.Vector3()).multiply(o.scale).applyEuler(o.rotation).add(o.position)
   if(ctr.y-.5*ext.y>H+1.54||ctr.y-.5*ext.y<H-.035||ctr.y+.5*ext.y<H+.16||ext.y>3.22)continue
   chairs.push([ctr.x+260,18+ctr.z,o.rotation.y,ext.x,ext.z].map(n=>+n.toFixed(4)))
  }
  for(let o of C.groups.slice.children.filter(o=>o.userData.column18&&o.scale.y>.5))chairs.push([o.position.x+260,o.position.z+18,0,.79,.79])
  const walls=[]
  for(let o of C.groups.slice.children){
   if(!o.userData.wall18||!o.userData.block||o.scale.y<.15||o.position.y+o.scale.y/2<H+.23||o.position.y-o.scale.y/2>H+1.52)continue
   walls.push([o.position.x+260,o.position.z+18,o.rotation.y,o.scale.x,o.scale.z])
  }
  const entries=f===1?ANS_BAYS14.map(({door:q})=>[q.x+260,18-q.y,q.angle,.80,'display']):[]
  const unique=rows=>[...new Map(rows.map(r=>[r.join(','),r])).values()]
  output[f]={chairs:unique(chairs),walls:unique(walls),entries}

 }
 process.stdout.write(JSON.stringify(output))
}
