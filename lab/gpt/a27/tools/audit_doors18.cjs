'use strict'
// Geometry and camera test. Uses real r147, mocked 2D labels, no browser or external requests.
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
// Load the corrected CAD records without invoking the full build.
global.D=new T.Scene()
for(const file of ['facade_fit','show18','retail18','safety18']){
 if(fs.existsSync(path.join(root,'src',file+'.js')))Function(read('src/'+file+'.js'))()
}
global.floors18=JSON.parse(require('node:child_process').execFileSync(process.env.PYTHON||'python',['-c',`
from access18 import adjust18
from pathlib import Path
from copy import deepcopy
import json
raw=Path('../cinema/section12.js').read_text('utf-8-sig').split('const sectionFloors12=')[1]
a=json.loads(raw.strip().rstrip(';'))
s=json.loads(Path('fire18.json').read_text('utf-8-sig'))
data=[]
for i,r in enumerate(a):
 b={k:a[v][k] if k in ('zones','cores','edges','doors') and type(v)==int else v for k,v in r.items()}
 row=adjust18(i+1,deepcopy(b))
 row['safety18']=s.get(str(i+1),[])
 data.append(row)
print(json.dumps(data))
`],{cwd:path.join(root,'src'),encoding:'utf8',maxBuffer:16000000}))
const parts='plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12'.split(' ').map(k=>k==='section12'?read('cinema/section12.js').split('const sectionFloors12=')[0]+'const sectionFloors12=globalThis.floors18;':read('cinema/'+k+'.js'))
const [make,prep,section,pack,roof]=new Function(parts.join('\n')+'\nreturn [kit11,(C,f)=>{if(f<4){buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C)}else if(f<=7){buildRoof(C,{floor:f});buildService(C)}section12(C,f+"F")},sectionWorld12,pack11,buildRoof]')()
check(make,prep,T)
function check(make,prep,T){
const result=[],{sin,cos,abs,hypot}=Math
const round=v=>+v.toFixed(4)
for(let f=1;f<=17;f++){
 if(process.argv.length>2&&!process.argv.slice(2).includes(String(f)))continue
 const C=make(f>=4?'roof':'1F');C.floor12=f
 prep(C,f)
 const data=floors18[f-1],h=data.h
 const rows=[],ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.2)
 let meshes=[]
 for(const [key,g] of Object.entries(C.groups)){
  if(key.endsWith('Lid')||['gate','outline',f===1?'high':'low'].includes(key))continue
  for(const m of g.children){
   if(!m.isMesh||!m.visible||m.isInstancedMesh)continue
   m.updateMatrix();m.matrixWorld.copy(m.matrix)
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrix)
   if(box.max.y<-.121||box.min.y>h+6.93)continue
   meshes.push({m,key,l:box.min.x,r:box.max.x,b:box.min.z,t:box.max.z,lo:box.min.y,hi:box.max.y})
  }
 }
 const {shafts}=lifts18.survey(f+'F')
 let cadStations=0
 const test=(x,z,i,k,s,base=h)=>{
  const h=base,u=x-260,v=z-18
  ray.ray.origin.set(u,h+2,v)
  let floor=false,hit=[]
  for(let {m,l,r,b,t,key,lo,hi} of meshes){
   if(!(u>=l-.0001&&u<=r+.0001&&v>=b-.0001&&v<=t+.0001))continue
   for(const q of ray.intersectObject(m,false)){
    const dy=q.point.y-h
    if(dy>=-.121&&dy<=.121&&!m.material.transparent&&m.geometry.type!=='PlaneGeometry')floor=true
    if(dy>.121&&dy<=1.95||m.geometry.type==='BoxGeometry'&&hi>h+1.95&&lo<=h+.10&&dy<.12){
     hit.push([key,m.name||m.geometry.type,...[l+260,r+260,b+18,t+18,lo-h,hi-h].map(round)]);break
    }
   }
  }
  if(!floor||hit.length)console.log([f,i,k,s,round(x),round(z),!floor?'MISSING':'floor',JSON.stringify(hit.slice(0,3))].join(' '))
  const paired=k==='open'&&data.doors.some(([u,v,a,w,t])=>t==='card'&&abs((x-u)*sin(a)+(z-v)*cos(a))<.04&&abs((x-u)*cos(a)-(z-v)*sin(a))<w/2)
  rows.push([i,k,round(x),round(z),s,floor,hit.length,hit.length&&paired?'adjoining closed leaf':null])
 }
 let nonEv=0,ev=0
 data.doors.forEach(([x,z,a,w,k],i)=>{
  // A 28 cm radial section at the centre and 30 cm intervals along both normals.
  for(let j=-3;j<=3;j++){
   const X=x+.3*j*sin(a), Z=z+.3*j*cos(a)
   for(const [xx,zz,b,L,t] of data.edges){
    const u=(X-xx)*cos(b)-(Z-zz)*sin(b),v=(X-xx)*sin(b)+(Z-zz)*cos(b)
    assert(hypot(Math.max(0,abs(u)-L/2),Math.max(0,abs(v)-abs(t)/2))>=.28,'wall clearance '+[f,i,j])
   }
   cadStations++
  }
  if(k==='ev')return
  nonEv++
  for(const s of [-.9,.9])test(x+s*sin(a),z+s*cos(a),i,k,s)
 })
 for(const {id,faces,cn,bay:[a,b,c,d]} of shafts)for(const {x,z,nx,nz} of faces){
  const X=x-.9*nx,Z=z-.9*nz
  if(X<=a||X>=c||Z<=b||Z>=d)throw Error(id+' inner')
  ev++
  test(x+.9*nx,z+.9*nz,id,'ev',.9,cn?.floor??h)
 }
 result.push({f,cadStations,nonEv,ev,unframed:C.section12.unframed18||[],rows})
 C.free?.()
}

const p=result.flatMap(a=>a.rows)
const summary={levels:result.length,cadStations:result.reduce((n,a)=>n+a.cadStations,0),nonEv:result.reduce((n,a)=>n+a.nonEv,0),ev:result.reduce((n,a)=>n+a.ev,0),probes:p.length,missing:p.filter(r=>!r[5]).length,otherHits:p.filter(r=>r[6]&&!r[7]).length,paired:p.filter(r=>r[7]).length,unframed:result.reduce((n,a)=>n+a.unframed.length,0)}
console.log(summary)
if(result.length===17)fs.writeFileSync(path.join(root,'checks/doors18.json'),JSON.stringify({
 method:'Pre-batch CAD wall clearance and Three.js floor probes at +/-0.9 m. EV outward support uses the individual landing datum. Inner point checked against shaft. Includes duplicate section references to cinema mezzanines. No pathfinding or moving-leaf sweep.',
 fields:['indexOrShaft','type','x','z','side','hasFloor','otherIntersections','note'],summary,rows:result}))
assert.equal(summary.missing,0)
assert.equal(summary.unframed,0)
assert.equal(summary.otherHits,0)
}
