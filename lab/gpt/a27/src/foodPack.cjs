// Generate an offline B1 snapshot with the same r147 game modules as the reference.
// The only values omitted are generated IDs, timestamps and pathfinding buffers.
'use strict'
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const T=require('../B5/src/three.js')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n')
const unpackSrc=read('foodUnpack.js'),foodSrc=read('../B1/dept_food.js')
assert(unpackSrc.includes(foodSrc.slice(foodSrc.indexOf('function stkMat(T)'),foodSrc.indexOf('function finishS(T,group)')).trim()))
const unpackFood=Function(unpackSrc+'\nreturn unpackFood')()
global.window=global
// Read the same geometry contract used for both landings and the site cut.
const shaftSrc=read('../cinema/service.js')
global.GATE14=Function(shaftSrc.slice(shaftSrc.indexOf('const GATE14='),shaftSrc.indexOf('function liftCycle14'))+';return GATE14')()
require('../B1/B1.js')
global.DEPT_PARK=require('../B1/dept_park.js')
global.DEPT_FOOD=require('../B1/dept_food.js')
for(const f of ['b1back','b1fire','b1wc','b1staff','b1store','light','mat'])require('../B1/dept_'+f+'.js')
const builder=require('../B1/dept_build.js')
global.DEPT_FOOD.brandLights12=JSON.parse(read('../B1/placements.json'))
for(const r of global.DEPT_FOOD.brandLights12)if(r.type==='menu'||['B1-03','B1-07'].includes(r.room))
 for(const a of [r.logo,r.food])a[1]=3.29
// Use the viewer's wall IDs *before* the offline merge. The room normals,
// lintels and sign attachments cannot be reconstructed from material colours.
const source18=read('source/floorview.js')
global.FLOORVIEW=Function(source18.slice(source18.indexOf('const wallGroup='),source18.indexOf('function wallPatch'))+
  '\nreturn {wallTag,wallCode,wallGroup}')()
const result=builder.build(T,DEPT_FLOORS.B1,{walls:true})
assert(result.fvw?.length&&result.stat.fvTag,'B1 section walls')
const shell18=result.fvw.filter(w=>w.ya==null)
assert.equal(shell18.length,result.nav.wseg.length)
for(const [i,w] of shell18.entries()){
  const edge=result.nav.wseg[i]
  assert(Math.hypot(edge[0]-w.x,edge[1]-w.z)<.0008) // survey rounds to mm
  edge[10]=w.h
}
const {group,labels,stat}=result
stat.walls18=result.fvw
stat.vending19=global.DEPT_FOOD.vending19||[]
stat.retail19=JSON.parse(JSON.stringify(global.DEPT_FOOD.retail19,(k,v)=>typeof v==="number"?+v.toFixed(6):v))
stat.foodLights12=global.DEPT_LIGHT.foodLights12
const lighting12=stat.foodLights12.counts
assert(lighting12.tables===82&&lighting12.checkout===12&&lighting12.pendant===134&&lighting12.brand===18&&lighting12.aisle===66)
const checks=['overlapCheck','aloneCheck','queueCheck','staffLaneCheck','selfCheck']
for(const field of checks)assert.equal(DEPT_FOOD[field]().ok,true,field)
const verify13=require('./foodAudit13.cjs')(result,T,process.argv.includes('--verify'))
const {survey,signs}=verify13
assert.deepStrictEqual(JSON.parse(JSON.stringify(labels)),signs.labels)
assert.equal(stat.walls,survey.walls.length)
const untrimmed=stat.tris
const reduction=require('./foodTrim.cjs')(group)
stat.tris=group.children.reduce((n,g)=>n+g.geometry.attributes.position.count/3,0)
assert(stat.tris>0&&stat.tris<=untrimmed)
const descriptors=new Map(Object.entries(T.__deptM).map(([key,mt])=>[mt,key]))
const matKeys='name side fog vertexColors opacity transparent depthTest depthWrite depthFunc alphaTest premultipliedAlpha blending polygonOffset polygonOffsetFactor polygonOffsetUnits toneMapped roughness metalness envMapIntensity'.split(' ')
const texKeys='mapping wrapS wrapT magFilter minFilter anisotropy format type rotation matrixAutoUpdate generateMipmaps premultiplyAlpha flipY unpackAlignment encoding'.split(' ')
const pick=(s,fields)=>Object.fromEntries(fields.filter(k=>k in s).map(k=>[k,s[k]]))
const bytes=ar=>Buffer.from(ar.buffer,ar.byteOffset,ar.byteLength)
function pack(){
  const metadata={level:'B1',revision:T.REVISION,name:group.name,stat:{...stat},labels,materials:{},meshes:[]}
  delete metadata.stat.ms
  let start=0
  const buffers=[]
  const add=arr=>{
    const before=start
    const data=bytes(arr)
    assert.equal(data.byteLength%4,0)
    buffers.push(data)
    start+=data.byteLength
    return before
  }
  for(const mesh of group.children){
    assert(mesh.isMesh&&!mesh.geometry.index&&mesh.matrix.equals(new T.Matrix4()))
    const {geometry:g,material:m}=mesh
    const id=descriptors.get(m)||m.name
    assert(id)
    if(!metadata.materials[id]){
      const a=metadata.materials[id]={type:m.type,color:m.color.toArray(),values:pick(m,matKeys)}
      if(m.emissive)a.emissive=m.emissive.toArray()
      if(m.map){
        const {data,width,height}=m.map.image
        assert(m.map.isDataTexture&&data instanceof Uint8Array)
        a.texture={width,height,offset:add(data),length:data.length,values:pick(m.map,texKeys)}
      }
    }
    if(!g.boundingSphere)g.computeBoundingSphere()
    const attrs={}
    for(const [key,attr] of Object.entries(g.attributes)){
      assert(attr.array instanceof Float32Array)
      attrs[key]={offset:add(attr.array),length:attr.array.length,itemSize:attr.itemSize,normalized:attr.normalized}
    }
    metadata.meshes.push({name:mesh.name,order:mesh.renderOrder,material:id,attributes:attrs,center:g.boundingSphere.center.toArray(),radius:g.boundingSphere.radius})
  }
  const json=Buffer.from(JSON.stringify(metadata))
  const prefix=Buffer.alloc((json.length+11)&~3)
  prefix.writeUInt32LE(0x39463142,0)
  prefix.writeUInt32LE(json.length,4)
  json.copy(prefix,8)
  return zlib.gzipSync(Buffer.concat([prefix,...buffers]),{level:9})
}
async function verify(packed,compat){
  const out=await unpackFood(T,packed.toString('base64'),{compat})
  const cafeMesh=require('./foodCafe.cjs')(out.group,global.DEPT_B1STAFF.r10)
  assert(cafeMesh.pass,'packed benches and tables '+JSON.stringify(cafeMesh.misses.slice(0,3)))
  if(!compat)verify13.mesh(out.group)
  assert.deepEqual(out.stat.foodLights12,stat.foodLights12)
  assert.equal(JSON.stringify(out.labels),JSON.stringify(labels))
  assert.equal(out.group.children.length,group.children.length)
  let arrays=0,surfaces=0,dataTextures=0,triangles=0
  for(const [idx,obj] of group.children.entries()){
    const o=out.group.children[idx]
    for(const key of ['name','renderOrder','matrixAutoUpdate','visible','frustumCulled','castShadow','receiveShadow'])assert.equal(o[key],obj[key],key)
    assert.equal(o.material.type,obj.material.type)
    assert(o.material.color.equals(obj.material.color))
    assert.deepEqual(pick(o.material,matKeys),pick(obj.material,matKeys))
    const t=o.material.map,t0=obj.material.map
    if(t0){
      assert.deepEqual(pick(t,texKeys),pick(t0,texKeys))
      assert.equal(t.image.width,t0.image.width)
      assert.equal(t.image.height,t0.image.height)
      assert(bytes(t.image.data).equals(bytes(t0.image.data)))
      dataTextures++
    }
    assert(o.geometry.boundingSphere.equals(obj.geometry.boundingSphere))
    const attrs=obj.geometry.attributes
    for(const [key,attribute] of Object.entries(attrs)){
      const a=o.geometry.attributes[key]
      assert(a.itemSize===attribute.itemSize&&a.normalized===attribute.normalized&&bytes(a.array).equals(bytes(attribute.array)),idx+'/'+key)
      arrays++
    }
    surfaces++;triangles+=o.geometry.attributes.position.count/3
  }
  return {mode:compat?'fallback':'native',arrays,surfaces,dataTextures,triangles,labels:labels.length}
}
;(async()=>{
  const packed=pack()
  const native=await verify(packed,false),compat=await verify(packed,true)
  const file=path.join(__dirname,'../B1/food.gz')
  if(process.argv.includes('--verify'))assert(fs.readFileSync(file).equals(packed),'different B1 snapshot')
  else fs.writeFileSync(file,packed)
  const report={native,compat,untrimmed,r13:verify13.report,lighting12,reduction,bytes:packed.length,sha256:crypto.createHash('sha256').update(packed).digest('hex'),checks}
  const target=path.join(__dirname,'../B1/pack13.json')
  if(!process.argv.includes('--verify'))fs.writeFileSync(target,JSON.stringify(report,null,2))
  else assert.deepEqual(JSON.parse(fs.readFileSync(target)),JSON.parse(JSON.stringify(report)))
  console.log(JSON.stringify({native,compat,untrimmed,saved:untrimmed-stat.tris,sha256:report.sha256}))
})().catch(e=>{console.error(e);process.exitCode=1})
