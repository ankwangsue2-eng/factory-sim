// R10 scope guard. Node 20+ without external modules.
// Run with the original project in ../a9, or pass an explicit path to a9.
// This compares two untrimmed builds before packing, GPU culling or light baking.
// Each occurrence is counted. Inserting a vertex in a batch does not invalidate
// later triangles. Texture fields, colors, normal and UV bytes count, not just XYZ.
'use strict'
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const current=path.resolve(__dirname,'..')
const original=path.resolve(process.argv[2]||path.join(current,'../a9'))
assert(original!==current)
const sha=data=>crypto.createHash('sha256').update(data).digest('hex')
const str=obj=>JSON.stringify(obj)
const hashFile=(dir,name)=>sha(fs.readFileSync(path.join(dir,name)))
const baseline='5558fddfab4d8a83145cfeb6512437e62a8d330127d20c489a4ea99fd1aa1019'
assert.equal(hashFile(original,'index.html'),baseline,'R9 baseline entry point does not match the submitted build')
const boxes={
  canteen:[325.65,23.65,362.35,42.35],
  stair:[339.85,37.65,350.55,48.35],
  prep:[324.20,-57.75,336.35,-40.40],
  market:[302.55,-44.85,320.25,-40.35]
}
const ranges=Object.entries(boxes)
const inside=(x,z)=>ranges.find(([,r])=>x>=r[0]&&z>=r[1]&&x<=r[2]&&z<=r[3])?.[0]
const allowed=(x,z,x1,z1,halo)=>ranges.find(([,r])=>x>=r[0]-halo&&z>=r[1]-halo&&x1<=r[2]+halo&&z1<=r[3]+halo)?.[0]
const mark=(map,k)=>map[k]=(map[k]||0)+1
const sum=map=>Object.values(map).reduce((a,b)=>a+b,0)
const take=(obj,keys)=>Object.fromEntries(keys.split(' ').filter(k=>k in obj).map(k=>[k,obj[k]]))
// Three.js IDs, object UUIDs and initialisation timings are not visible properties.
function material(m,id){
  const rec={id,...take(m,'name type side fog vertexColors opacity transparent depthTest depthWrite depthFunc alphaTest premultipliedAlpha blending polygonOffset polygonOffsetFactor polygonOffsetUnits toneMapped roughness metalness envMapIntensity emissiveIntensity visible')}
  for(const k of ['color','emissive'])if(m[k])rec[k]=m[k].toArray()
  if(m.map){
    const {data,width,height}=m.map.image
    rec.map={...take(m.map,'mapping wrapS wrapT magFilter minFilter anisotropy format type rotation matrixAutoUpdate generateMipmaps premultiplyAlpha flipY unpackAlignment encoding'),width,height,sha256:sha(Buffer.from(data.buffer,data.byteOffset,data.byteLength))}
  }
  return rec
}
function scene(root){
  for(const key of Object.keys(global))if(key.startsWith('DEPT_'))delete global[key]
  global.window=global
  delete global.__THREE__
  const req=p=>require(path.join(root,p))
  const T=req('B5/src/three.js')
  req('B1/B1.js')
  global.DEPT_PARK=req('B1/dept_park.js')
  global.DEPT_FOOD=req('B1/dept_food.js')
  for(const k of ['b1back','b1fire','b1wc','b1staff','b1store','light','mat'])req('B1/dept_'+k+'.js')
  const floor=global.DEPT_FLOORS.B1
  const g=req('B1/dept_build.js').build(T,floor,{walls:false})
  const n=g.nav
  const materialIds=new Map(Object.entries(T.__deptM).map(([k,o])=>[o,k]))
  const materials={},faces=[],meshes={}
  g.group.updateMatrixWorld(true)
  for(const o of g.group.children){
    const geom=o.geometry,m=o.material
    assert(o.isMesh&&!geom.index&&o.matrixWorld.equals(new T.Matrix4()),'unexpected batch')
    const id=materialIds.get(m)||m.name
    assert(id)
    const mat=material(m,id)
    if(materials[id])assert.deepEqual(mat,materials[id])
    materials[id]=mat
    const a=Object.entries(geom.attributes).sort(([u],[v])=>u.localeCompare(v))
    const schema=a.map(([key,v])=>[key,v.itemSize,v.normalized,v.array.constructor.name])
    const label=id+(o.name&&o.name!==id?'/'+o.name:'')
    const params={mat,schema,...take(o,'visible name renderOrder')}
    const stride=a.reduce((n,[k,v])=>n+v.itemSize*3*4,0)
    const buf=Buffer.allocUnsafe(stride+32)
    Buffer.from(sha(str(params)),'hex').copy(buf)
    const attrib=a.map(([key,v])=>{
      assert(v.array instanceof Float32Array)
      return {key,src:Buffer.from(v.array.buffer,v.array.byteOffset,v.array.byteLength),step:v.itemSize*12}
    })
    const p=geom.attributes.position.array
    for(let j=0,i=0;j<p.length;j+=9,i++){
      let off=32,coordOffset
      for(const {src,step,key}of attrib){
        if(key==='position')coordOffset=off
        src.copy(buf,off,i*step,(i+1)*step);off+=step
      }
      const hash=sha(buf)
      // West edge of the former vestibule borders B1-27. Four triangles in
      // the parking slab share its two endpoints. Predict their hashes with
      // ONLY those two points moved from x=340.2 to x=343. Keep every other
      // attribute, including all colors and normals, byte-for-byte identical.
      let edgeHash
      if(root===original&&label==='paint'&&p[j+1]===Math.fround(.006)){
        let changed=false
        for(let v=0;v<9;v+=3){
          if(p[j+v]===Math.fround(340.2)&&(p[j+v+2]===42||p[j+v+2]===48)){
            buf.writeFloatLE(343,coordOffset+4*v)
            changed=true
          }
        }
        if(changed)edgeHash=sha(buf)
      }
      faces.push({hash,label,p,j,edgeHash})
      mark(meshes,label)
    }
  }
  assert.equal(faces.length,g.stat.tris)
  const rows=req('B1/placements.json')
  const fields={
    activeDoors:n.doors.filter(d=>!d.skip),hardware:n.doorhw,labels:g.labels,hangs:n.hangs,attachments:n.watt,
    walls:n.wseg,objects:Object.entries(n.objs),links:n.links,restrooms:n.wcin,crosswalks:n.zebras,
    parking:global.DEPT_B1BACK.spStalls(floor),marketAndHall:global.DEPT_FOOD._foot().F,brands:rows
  }
  return {faces,meshes,materials,fields,n,floor}
}
const old=scene(original),now=scene(current)
const failures=[]
const check=(ok,label)=>{if(!ok)failures.push(label)}
const aoHalo=.55
const result={baseline,boxes,aoOnlyExtraMetres:aoHalo,units:'metres, [xmin,zmin,xmax,zmax]',scope:'B1 source generation before packing and lighting',failures}
const diff=(a,b,key)=>{
  const lookup=new Map()
  for(const entry of a){
    const k=key(entry)
    let entries=lookup.get(k)
    if(!entries)lookup.set(k,entries=[])
    entries.push(entry)
  }
  const added=[]
  for(const entry of b){
    const entries=lookup.get(key(entry))
    if(entries?.length)entries.pop()
    else added.push(entry)
  }
  const removed=[]
  for(const ar of lookup.values())removed.push(...ar)
  return {removed,added}
}
const faceKey=q=>q.hash
function triangle(f){
 const {p,j}=f
 return [[p[j],p[j+1],p[j+2]],[p[j+3],p[j+4],p[j+5]],[p[j+6],p[j+7],p[j+8]]]
}
function summary(t){
 const ids=t.map(faceKey)
 return {triangles:t.length,multisetSHA256:sha(ids.sort().join('\n'))}
}
function faceChanges(changed){
 const byArea={},byMaterial={},examples=[],outside=[]
 for(const f of changed){
   const v=triangle(f),x=v.map(t=>t[0]),z=v.map(t=>t[2])
   const where=allowed(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),f.label==='ao'?aoHalo:0)
   mark(byMaterial,f.label)
   if(where)mark(byArea,where)
   else{
      outside.push(f)
      if(examples.length<8)examples.push({material:f.label,v:v.map(q=>q.map(k=>+k.toFixed(4)))})
   }
 }
 return {raw:outside,info:{changed:changed.length,byMaterial,byArea,unresolved:outside.length,examples}}
}
const meshDiff=diff(old.faces,now.faces,faceKey)
const before=faceChanges(meshDiff.removed),after=faceChanges(meshDiff.added)
const originalEdge=before.raw.filter(o=>o.edgeHash),newEdge=after.raw.filter(o=>o.label==='paint')
const edgeMatch=originalEdge.length===4&&newEdge.length===4&&
  str(originalEdge.map(o=>o.edgeHash).sort())===str(newEdge.map(faceKey).sort())
if(edgeMatch){
  for(const d of [before,after]){
    d.raw=d.raw.filter(o=>o.label!=='paint')
    d.info.examples=d.info.examples.filter(o=>o.material!=='paint')
    d.info.unresolved=d.raw.length
    d.info.byArea.stairSlab=4
  }
}
result.mesh={before:summary(old.faces),after:summary(now.faces),same:old.faces.length-meshDiff.removed.length,
 sharedSlab:{predicted:edgeMatch,movedXZ:[[340.2,42,343,42],[340.2,48,343,48]],triangles:edgeMatch?4:0},
 removed:before.info,added:after.info}
check(!before.raw.length&&!after.raw.length,'triangle outside revisions')
result.materials={before:sha(str(old.materials)),after:sha(str(now.materials)),types:Object.keys(old.materials).length}
check(result.materials.before===result.materials.after,'materials')
const assetFiles=['B1/atlas.json','B1/food0.jpg','B1/food1.jpg','B1/logo0.jpg','B1/logo1.jpg',
 ...['tex','art'].flatMap(k=>fs.readdirSync(path.join(original,'B1',k)).map(f=>'B1/'+k+'/'+f))]
result.sharedAssets={count:assetFiles.length,sha256:sha(str(assetFiles.map(f=>[f,hashFile(original,f)])))}
for(const f of assetFiles)check(hashFile(original,f)===hashFile(current,f),f)
// Declared geometry, before any generator wall slicing or vertex rounding.
result.changedDefinitions={}
for(const key of ['rooms','cores']){
 const changed=diff(old.floor[key],now.floor[key],str)
 const ids=Array.from(new Set([...changed.removed,...changed.added].map(o=>o.id)))
 result.changedDefinitions[key]=ids
 check(old.floor[key].length===now.floor[key].length&&ids.every(id=>(key==='cores'?['SE']:['B1-12','B1-26','B1-27']).includes(id)),key+' changed')
}
const locate=(k,d)=>{
 if(k==='objects')return [d[1][0],d[1][2]]
 if(k==='walls')return d.slice(0,2)
 if(k==='brands')return [d.logo[0],d.logo[2]]
 if(k==='parking')return [(d.x0+d.x1)/2,(d.z0+d.z1)/2]
 return d.p||d.c||[d.x,d.z]
}
result.records={}
for(const k of Object.keys(old.fields)){
 const a=old.fields[k],b=now.fields[k],d=diff(a,b,str)
 const all=[...d.removed,...d.added]
 const suspect=all.filter(q=>!inside(...locate(k,q)))
 const section=result.records[k]={before:a.length,after:b.length,same:a.length-d.removed.length,removed:d.removed.length,added:d.added.length,unresolved:suspect.length}
 if(suspect.length)section.examples=suspect.slice(0,3)
 check(!suspect.length,k+' outside revisions')
 if(['parking','crosswalks','restrooms'].includes(k))check(!all.length,k+' changed')
 if(k==='brands')check(all.every(t=>t.id===13),'brand other than deli')
}
const nav=old.n,next=now.n
assert.deepEqual(take(nav,'x0 z0 cs W H'),take(next,'x0 z0 cs W H'))
const grid=result.navigation={...take(nav,'x0 z0 cs W H'),cells:nav.code.length,changed:{},unresolved:0,examples:[]}
for(let i=0;i<nav.code.length;i++){
 if(nav.code[i]===next.code[i])continue
 const x=nav.x0+(i%nav.W+.5)*nav.cs,z=nav.z0+(Math.floor(i/nav.W)+.5)*nav.cs
 const area=inside(x,z)
 if(area)mark(grid.changed,area)
 else {grid.unresolved++;if(grid.examples.length<10)grid.examples.push([x,z,nav.code[i],next.code[i]])}
}
grid.same=grid.cells-grid.unresolved-sum(grid.changed)
check(!grid.unresolved,'navigation outside revisions')
result.pass=!failures.length
fs.writeFileSync(path.join(__dirname,'preserve10.json'),JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify({pass:result.pass,failures,triangles:[old.faces.length,now.faces.length],matched:result.mesh.same,outside:[before.raw.length,after.raw.length],nav:grid.unresolved}))
if(!result.pass)process.exitCode=1
