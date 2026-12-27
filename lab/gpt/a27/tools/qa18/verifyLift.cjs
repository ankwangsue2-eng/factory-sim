const fs=require('fs'),root=require('path').resolve(__dirname,'../..')+'/'
global.window=global;global.T=require('../../B5/src/three.js');global.V=T.Vector3
const read=p=>fs.readFileSync(root+p,'utf8')
require('../../src/source/jyp_data.js')
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
global.innerWidth=720;global.innerHeight=900
global.lifts18=Function(read('src/lift18.js')+';return lifts18')()
const parts=['plan','kit','finish12','batch','service','wc13','decor13','section12'].map(k=>read('cinema/'+k+'.js'))
const [create,section,pack,wc]=new Function(parts.join('\n')+'\nreturn [kit11,section12,pack11,wc13]')()
function count(ms){return ms.reduce((n,m)=>n+(m.geometry?.index?.count||m.geometry?.attributes.position.count||0)/3,0)}
let totals={floors:0,portals:0,ev:0,dead:0,esc:0,through:0}
const m=(x,y,z)=>new T.Vector3(x,y,z), cast=new T.Raycaster()
for(let f=1;f<=17;f++){
 const key=f+'F',C=create(key)
 C.floor12=f
 const start=performance.now();section(C,key);const end=performance.now()
 C.scene.updateMatrixWorld(true)
 const h=C.section12.height
 let meshes=Object.entries(C.groups).filter(([k])=>!k.endsWith('Lid')).flatMap(([,g])=>g.children).filter(o=>o.geometry?.attributes.position&&o.visible)
 const slab=meshes.find(o=>o.name.includes('상업층 바닥'))
 const solids=meshes.filter(o=>o.geometry&&o.isMesh&&!o.isInstancedMesh)
 const test=(x,z,y,list=solids)=>{cast.set(m(x,h+y,z),m(0,-1,0));cast.far=y+.2;return cast.intersectObjects(list,false)}
 const desc=i=>[i.object.name,i.object.userData.wall18||null,...i.object.position.toArray().map(x=>x.toFixed(2)),...i.object.scale.toArray().map(x=>x.toFixed(2)),(i.point.y-h).toFixed(2)]
 console.log(key,'ms',Math.round(end-start),'triangles',count([slab]),'bores',C.lifts18.shafts.length)
 for(const {id,bay:[x,z,u,v],cn,faces} of C.lifts18.shafts){
  if(cn)continue
  totals.ev++
  if(test((x+u)/2,(z+v)/2,4,[slab]).length)console.log('floor block',key,id)
  const blocks=test((x+u)/2,(z+v)/2,3.35)
  if(blocks.length)console.log('EV block',key,id,blocks.map(desc).slice(0,3))
  for(const {x,z,nx,nz} of faces){
   const hits=test(x+nx*.91,z+nz*.91,1.65)
   if(!hits.length||hits[0].point.y>h+.14){
    console.log('EV approach',key,id,[x,z,nx,nz],hits.slice(0,3).map(desc));totals.dead++
   }
   totals.portals++
  }
 }
 for(const {id,x,z,a,L,end} of C.lifts18.flights){
  const south=id==='ESC-S'
  for(const lane of C.lifts18.lanes.filter(l=>l.id===id)){
   const {u,v,dir}=lane,dx=Math.cos(a),dz=-Math.sin(a)
   totals.esc++
   const issues={}
   for(const t of [-.9,-.57,-.24,0,.45,.8]){
    for(const w of [-.32,0,.32]){
     const X=x+dx*(u+dir*t)-dz*(v+w),Z=z+dz*(u+dir*t)+dx*(v+w)
     const hits=test(X,Z,1.92)
     const bad=hits.find(hh=>hh.point.y>h+.15)
     if(bad)issues[JSON.stringify(desc(bad))]=[X,Z]
     if(!hits.length&&t<-.06&&(u<.2||L-u<.2))issues['no floor']=[X,Z]
    }
   }
   if(Object.keys(issues).length){console.log('ESC block',key,id,u,v,issues);totals.through++}
  }
 }
 totals.floors++
}
console.log('totals',totals)
