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

const names='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ')
global.D=new T.Scene();Function(read('src/facade_fit.js'))();Function(read('src/show18.js'))()
const parts=names.map(k=>read('cinema/'+k+'.js').replace('m.userData.block=true;', 'm.userData.block=true;if(Math.max(w,d)>=.3&&H>=.035)m.userData.origin18=new Error();'))
const sections=parts[names.indexOf("section12")].split("const sectionFloors12=")
global.sectionFloors12=[]
for(let f=1;f<=17;f++)Function(read("packs/floor-"+f+"F.js"))()
parts[names.indexOf("section12")]=sections[0]
const [make,prep,wc,gate]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},wc13,GATE14]')()
const offsets=parts.map(x=>x.split('\n').length)
function trace(e){
 const trace=[]
 for(let [,n,line] of (e?.stack||'').matchAll(/at (.+?) .*<anonymous>:(\d+):\d+/g)){
  let l=+line-2,m=0
  while(l>offsets[m])l-=offsets[m++]
  if(names[m]&&names[m]!=='kit')trace.push(names[m]+':'+l+' '+n)
 }
 return trace.slice(0,4)
}
const rows={}
// Keep raw hits alongside the part classifications, including structural
// joins. Changing the architectural source only invalidates a candidate,
// it does not change the OBB test.
const b1lines=read("B1/dept_build.js").split("\n")
function classify(p,q){
 const src=p.src.join(' ')
 if(p.part==='B1'){
  const code=p.src.map(t=>b1lines[Number(t.match(/<anonymous>:(\d+):/)?.[1])-3]).filter(Boolean).join(' ')
  if(code.includes('COL.stairStep'))return 'stair tread'
  if(code.includes('!d0)'))return 'nonstop shaft infill'
  if(code.includes("o.k==='shaft'"))return 'shaft infill'
 }
 if(p.color==='dcd3c4'&&src.startsWith('section12:')&&Math.abs(p.d-1.8)<.1)return 'stair tread'
 if(src.includes(' swing')&&Math.abs(p.h-.06)<.001)return 'door frame'
 if(src.includes(' projector')&&p.h===.11&&p.w>5)return 'projection landing'
 return 'inspect'
}
function physical(x,z,dx,dz,w,d,lo,h,tag){
 return {x,z,u:dx,v:dz,w,d,lo,h,tag,rx:(Math.abs(dx)*w+Math.abs(dz)*d)/2,rz:(Math.abs(dz)*w+Math.abs(dx)*d)/2}
}
function candidate(w,d,h,lo){
 return h>=.035&&h<=2.15&&Math.min(w,d)>=.155&&Math.max(w,d)>=.3&&Math.max(w,d)<=7&&lo+h>.155&&lo<1.55&&lo>=-.02
}
function intersect(p,q){
 if(Math.abs(p.x-q.x)>p.rx+q.rx||Math.abs(p.z-q.z)>p.rz+q.rz||Math.min(p.lo+p.h,q.lo+q.h)-Math.max(p.lo,q.lo)<.02)return 0
 let dx=q.x-p.x,dz=q.z-p.z,c=Math.abs(p.u*q.u+p.v*q.v),s=Math.abs(p.u*q.v-p.v*q.u)
 return Math.min(
  (p.w+q.w*c+q.d*s)/2-Math.abs(dx*p.u+dz*p.v),
  (p.d+q.w*s+q.d*c)/2-Math.abs(dx*p.v-dz*p.u),
  (q.w+p.w*c+p.d*s)/2-Math.abs(dx*q.u+dz*q.v),
  (q.d+p.w*s+p.d*c)/2-Math.abs(dx*q.v-dz*q.u))
}
const rd=x=>+x.toFixed(4)
function rec({x,z,u,v,w,d,lo,h,tag:t}){return {x:rd(x),z:rd(z),w:rd(w),d:rd(d),a:rd(Math.atan2(v,u)),lo:rd(lo),h:rd(h),part:t.part,glass:t.glass,color:t.color,src:t.trace||trace(t.error)}}
function basement(walls,things){
 const doc=global.document;delete global.document
 const src=path.join(root,'src')
 const code=read('src/foodPack.cjs').split('assert(result.fvw')[0].replace("const builder=require('../B1/dept_build.js')",`
 const tmp={exports:{}},file=path.join(__dirname,'../B1/dept_build.js')
 Function('window','capture','module','require',read('../B1/dept_build.js').replace('function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){','function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){capture(x,z,dx,dz,L,Wd,y0,h,cs,o);'))(global,capture,tmp,require('module').createRequire(file))
 const builder=tmp.exports`)
 const result=Function('capture','require','__dirname',code+';return result')((x,z,u,v,w,d,lo,h,cs,o)=>{
   if(candidate(w,d,h,lo))things.push(physical(x,z,u,v,w,d,lo,h,{part:'B1',trace:new Error().stack.split('\n').slice(3,6).map(t=>t.replace(/.*at /,'').replace(/ \(eval at.*<anonymous>:/,' ').replace(/ \(.*[\\/]/,' ').replace(/\)$/,''))}))
 },require('module').createRequire(path.join(src,'foodPack.cjs')),src)
 for(const [x,z,u,v,w,d,,,,,h] of result.nav.wseg)walls.push(physical(x,z,u,v,w,d,0,h||2.7,{part:'B1'}))
 global.document=doc
}
function audit(f){
 const C=make(f>=4?'roof':'1F'),walls=[],things=[]
 C.floor12=f
 let base=JYP_DATA.levels[f-1]
 if(f===-1){base=-5;wc(C,'B1',base);basement(walls,things)}else prep(C,f)
 for(const [key,g] of Object.entries(C.groups)){
  if(key.endsWith('Lid')||[f===1?'high':'low','gate','outline'].includes(key))continue
  for(const o of g.children){
   if(!o.userData.block||!o.visible||o.isInstancedMesh||Math.abs(o.rotation.x)+Math.abs(o.rotation.z)>.001)continue
   const {x:w,y:h,z:d}=o.scale,lo=o.position.y-h/2-base
   if(lo>1.55||lo+h<.155)continue
   const structural=!!o.userData.wall18,glass=!!o.material?.transparent
   const wall=(structural||glass)&&h>=.77&&Math.min(w,d)<=.4&&Math.max(w,d)>=.3
   if(!wall&&(structural||glass||!candidate(w,d,h,lo)))continue
   const a=o.rotation.y
   ;(wall?walls:things).push(physical(o.position.x+260,o.position.z+18,Math.cos(a),-Math.sin(a),w,d,lo,h,{part:key,glass,color:o.material.color.clone().convertLinearToSRGB().getHexString(),error:o.userData.origin18}))
  }
 }
 if(f===-1||f===1)for(const [x,z] of gate.world())for(let j=0;j<gate.segments;j++){
  const a=(j+.5)*2*Math.PI/gate.segments
  walls.push(physical(x+gate.r*Math.cos(a),z+gate.r*Math.sin(a),-Math.sin(a),Math.cos(a),2*gate.r*Math.tan(Math.PI/gate.segments),.025,0,3.57,{part:'EV-G',glass:true,trace:['service glazedLifts14']}))
 }
 const white=f===1?things.filter(p=>Math.max(p.w,p.d)>=1.25&&p.lo+p.h<1.65&&parseInt(p.tag.color.slice(0,2),16)>178).map(rec):[]
 const pairs=[]
 for(const p of things)for(const q of walls){
  let depth=intersect(p,q)
  if(depth>.02001){const item=rec(p),wall=rec(q);pairs.push({depth:rd(depth),item,wall,role:classify(item,wall)})}
 }
 pairs.sort((p,q)=>q.depth-p.depth)
 const hit=Object.fromEntries([...new Set(pairs.map(p=>p.role))].map(k=>[k,pairs.filter(p=>p.role===k).length]))
 console.log(f,walls.length,things.length,pairs.length,JSON.stringify(hit))
 rows[f===-1?'B1':f+'F']={walls:walls.length,things:things.length,roles:hit,inspect:pairs.filter(p=>p.role==="inspect").length,glass:pairs.filter(p=>p.wall.glass).length,pairs,white}
}
for(const f of process.argv.length>2?process.argv.slice(2).map(Number):[...Array.from({length:17},(_,i)=>i+1),-1])audit(f)
fs.writeFileSync(path.join(__dirname,'../../checks/overlap18.json'),JSON.stringify(rows))
