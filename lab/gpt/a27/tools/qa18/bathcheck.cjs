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
let all=[],errors=[],q=0
for(let key of ['B1','cinema','terrace4','terrace6',...Array.from({length:17},(_,i)=>i+1+'F')]){
 const C=create(key),level=parseInt(key)
 if(level&&process.argv.includes('--section'))section(C,key);else wc(C,key)
 for(let w of C.wc13){
  for(let door of w.doors)if(door.angle!==0||Math.abs(door.width+.108-door.span)>1e-4)errors.push(door)
  for(let family of w.family){
   const [x,y,d]=family.turn,[l,s,r,n]=family.bounds,h=w.level
   const door=C.doors.find(t=>t.id===family.id)
   if(!door||door.leaves.some(t=>t.parts.some(p=>p.m.material.transparent)))errors.push('transparent '+key)
   for(let t of [0,.5,1,0])door.setOpen(t)
   if(Math.min(x-l,r-x,y-s,n-y)<.805)errors.push(['wall',family])
   const levelObjs=Object.entries(C.groups).filter(([k])=>!k.endsWith('Lid')).flatMap(([,g])=>g.children)
   for(let o of levelObjs){
    if(o.material.transparent||o.geometry.type==='PlaneGeometry')continue
    o.updateMatrix()
    const g=o.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const b=g.boundingBox.clone().applyMatrix4(o.matrix)
    if(b.min.y>h+1.18||b.max.y<h+.13||b.max.x<l||b.min.x>r||-b.max.z>n||-b.min.z<s)continue
    const closest=Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z+y,0,-y-b.max.z))
    if(closest<.75-.0001){
     // Large batched buffers need a narrow phase: triangle vs vertical prism.
     const box=new T.Box3(new V(x-.75,h+.13,-y-.75),new V(x+.75,h+1.18,-y+.75))
     const tri=new T.Triangle(),p=g.attributes.position,m=g.index
     let hit=false
     for(let i=0;i<(m?.count||p.count);i+=3){
      for(let k=0;k<3;k++)tri['abc'[k]].fromBufferAttribute(p,m?m.getX(i+k):i+k).applyMatrix4(o.matrix)
      if(box.intersectsTriangle(tri)){hit=true;break}
     }
     if(!hit)continue
     errors.push([key,family.id,closest.toFixed(3),b.min.toArray().map(t=>+t.toFixed(3)),b.max.toArray().map(t=>+t.toFixed(3)),o.geometry.type])}
   }
  }
  all.push(w)
 }
 for(let g of Object.values(C.groups))for(let o of g.children){
  o.updateMatrix()
  if(!o.matrix.elements.every(Number.isFinite)||!o.scale.toArray().every(Number.isFinite))errors.push(['invalid',key,o.position.toArray()])
 }
 const counts=['male','female','urinal','childUrinal','washM','washF','cleaning','accessible'].map(k=>C.wc13.reduce((v,w)=>v+w[k],0))
 console.log(key,counts.join('/'),errors.length)
}
console.log('errors',errors.length,errors.slice(0,28))
console.log('stalls',all.reduce((v,w)=>v+w.doors.length,0),'accessible',all.reduce((v,w)=>v+w.family.length,0))
fs.writeFileSync(root+'checks/wc18.json',JSON.stringify({all,errors}))
