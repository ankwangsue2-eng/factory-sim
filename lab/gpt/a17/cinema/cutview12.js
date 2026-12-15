// Reuse the live department shell/site and the selected storey. Only the
// crossing surfaces receive a local clipping plane. No stencil or per-frame CSG.
// The sloped weather rim descends beyond the southern edge of the 17F slab.
// Its inward glazing is only useful outside. Remove its two returns from
// this section's draw index, without altering any original facade vertices.
function cutGlazing17(source,base,south){
 const p=source.attributes.position,index=[]
 for(let i=0;i<p.count;i+=3){
  const bottom=Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))
  const z=Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))
  if(bottom>=base-.001&&z> -south+.002)continue
  index.push(i,i+1,i+2)
 }
 const clipped=source.clone();clipped.setIndex(index);return clipped
}
function sectionWorld12(C,floor){
 const base=window.JYP_DATA.levels[floor-1], height=base+1.8
 const shell=building.root, room=new T.Plane(new V(0,-1,0),height),outer=room.clone()
 const glaze=building.wallMeshes[4],uncut=glaze.geometry
 const reduced=floor===17?cutGlazing17(uncut,base,Math.min(...sectionFloors12[16].plate.flat().map(q=>q[1]))):null
 const cut=[room],wall=[outer],surfaces=new Set(),caps={},mask=new Map(),changed=new Map()
 const remember=o=>{if(o&&!mask.has(o))mask.set(o,o.visible)}
 const hardware=[cin11.street.scene,cin11.deck.scene,ambient,sun]
 for(const o of hardware){remember(o);o.visible=false}
 // Build a reusable lid at each potential section. The unit box corners,
 // including rounded-wall rotations, are sampled before packing.
 function seal(level){
  if(caps[level])return
  const layers=caps[level]={},vec=new V()
  for(let [key,g] of Object.entries(C.groups)){
   if(key.endsWith('Lid')||key==='slice')continue
   let p=[]
   for(let o of g.children){
    if(!o.userData.block||o.material.transparent||o.scale.y<.3||o.position.y+o.scale.y/2<=level||o.position.y-o.scale.y/2>=level||!o.visible)continue
    if(Math.abs(o.rotation.x)+Math.abs(o.rotation.z)>.001)continue
    o.updateMatrix()
    for(let [x,z] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
     vec.set(x*.5002,0,z*.5002).applyMatrix4(o.matrix);p.push(vec.x,level+.002,vec.z)
    }
   }
   if(p.length){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:linear11('#3A2F25'),side:T.DoubleSide}))
    m.name='절단면 '+key;m.visible=false;C.scene.add(m);layers[key]=m
   }
  }
 }
 seal(height)
 if(floor===1)seal(8.8)
 const bounds=[]
 for(const o of shell.children){
  remember(o)
  const g=o.geometry
  if(!g)continue
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.push([o,o.isInstancedMesh?-5:g.boundingBox.min.y,o.isInstancedMesh?99:g.boundingBox.max.y])
 }
 const facades=new Set()
 // The entrance soffit's woodceil upper face is coplanar with the second
 // storey's +6.000 slab. Clip that batch 3 mm shy in this section only,
 // keeping the underside and the exterior view exactly as built.
 // In the roofless entrance view the full 5.60–6.00 m canopy must
 // follow the lid, otherwise a grazing cut paints stripes across both cars.
 const woodTop14=floor===2?[new T.Plane(new V(0,-1,0),base-.003)]:floor===1?[new T.Plane(new V(0,-1,0),5.59)]:null
 function switchMat(m,planes){
  if(m.clippingPlanes===planes)return
  if(!changed.has(m))changed.set(m,m.clippingPlanes)
  m.clippingPlanes=planes;m.clipShadows=true;m.needsUpdate=true
 }
 function init(){
  C.scene.traverse(o=>{
   if(!o.material||o.name.startsWith('절단면')||o.isSkinnedMesh)return
   for(let m of [].concat(o.material)){
    if(!m.isShaderMaterial||m.clipping)surfaces.add(m)
   }
  })
 }
 function sync(result){
  const outdoor=['a','b','d','s1','s2','s3','g'].includes(result.referenceKey)
  if(reduced)glaze.geometry=outdoor?uncut:reduced
  C.photoExterior=outdoor;C.scene.visible=!outdoor;cin11.deck.scene.visible=outdoor||floor>7;C.cameraRef=result.referenceKey
  const cutAway=!result.inside&&!result.lid
  const h=result.high&&floor===1&&result.mezzanine?8.8:height
  // Retail caps are already fabricated exactly at the slice elevation.
  // A 1.5 mm numerical clearance keeps their top triangles from crossing
  // the fragment clip as the projected view turns at large world coordinates.
  C.cutHeight=cutAway?h:Infinity;room.constant=h+(floor<=12?.0015:0);outer.constant=height
  for(let [z,maps] of Object.entries(caps))for(let [k,m] of Object.entries(maps))m.visible=cutAway&&Number(z)===h&&C.groups[k].visible
  for(let m of surfaces)switchMat(m,cutAway?cut:null)
  for(let [o,lo,hi] of bounds){
   const atrium=building.wallMeshes.slice(1,4).includes(o)||['inn','Courtyard.lights','Courtyard.halo'].includes(o.name)
   o.visible=outdoor?mask.get(o)&&!(result.referenceKey==='d'&&lo>35):!atrium&&mask.get(o)&&lo<height
   if(woodTop14&&o.name==='wood')switchMat(o.material,outdoor?null:floor===1&&(!result.inside||result.lid)?wall:woodTop14)
   else if(o.visible&&hi>height)for(let m of [].concat(o.material))facades.add(m)
  }
  outer.constant=result.inside&&floor===1?6:result.referenceKey&&floor>7?base+4.18:height
  if(result.referenceKey==='d')outer.constant=35.03
  for(let m of facades)switchMat(m,outdoor&&result.referenceKey!=='d'?null:wall)
  R.localClippingEnabled=true
 }
 function free(){
  if(reduced){glaze.geometry=uncut;reduced.dispose()}
  for(let [o,v] of mask)o.visible=v
  for(let [m,p] of changed){m.clippingPlanes=p;m.needsUpdate=true}
  R.localClippingEnabled=false;R.shadowMap.needsUpdate=true
  building.night(state.light)
 }
 return {base,height,sync,free,init}
}
function staff12(C){
 const staff=[]
 function add(x,y,h,yaw,id){
  const root=makePerson(T,{id,coat:0x1f2a44,trousers:0x1e1f22,shadowY:.02,scale:.98})
  root.position.set(x,h,-y);root.rotation.y=yaw;C.add(root,true)
  let e={root,x,y,h,yaw};staff.push(e);return e
 }
 C.layer('main');add(48,12.5,0,0,6)
 C.layer('low');C.snackStaff=[add(56.35,14.2,0,-Math.PI/2,10),add(56.35,16.5,0,-Math.PI/2,6)]
 C.layer('high');add(48,38.5,7,Math.PI,10)
 C.staff12=staff
 C.staffView=(camera,span,t)=>{
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)),s=new T.Sphere(new V(),1.5)
  staff.forEach(({root},j)=>{
   s.center.copy(root.position);root.visible=span<40&&f.intersectsSphere(s)
   if(root.visible&&(j===0||j===3))root.setPose({time:t,speed:0,distance:0,look:Math.sin(.56*t+j)*.25})
  })
 }
}

// Static environment colour + depth are refreshed only on view changes.
// A paused or moving viewpoint still uses the very same exterior render tree.
function environmentCache12(W,C,rig){
 let cell=null,backdrop=new T.Scene(),saved=[],previous=null
 const mat=fullPlane(backdrop,{bg:{value:null},zz:{value:null}},'varying vec2 v;uniform sampler2D bg,zz;void main(){gl_FragColor=linearToOutputTexel(texture2D(bg,v));gl_FragDepth=texture2D(zz,v).x;}')
 mat.depthWrite=true;mat.depthTest=true;mat.depthFunc=T.AlwaysDepth
 return {
  paint(camera,refresh,photo){
   if(!cell||cell.width!==rt.width||cell.height!==rt.height){
    cell?.dispose();cell=new T.WebGLRenderTarget(rt.width,rt.height,{depthTexture:new T.DepthTexture(rt.width,rt.height)})
    cell.texture.encoding=T.sRGBEncoding
    mat.uniforms.bg.value=cell.texture;mat.uniforms.zz.value=cell.depthTexture;refresh=true
   }
   const inner=photo?cin11.deck.scene:C.scene
   if(refresh||previous!==inner){
    previous=inner
    inner.visible=false
    R.setRenderTarget(cell);R.info.reset();R.clear();R.render(W,camera)
    C.staticBatch={...R.info.render}
    inner.visible=true
   }
   R.setRenderTarget(rt);R.clear();R.info.reset()
   R.render(backdrop,screen)
   for(let child of W.children)if(child!==inner&&child!==rig&&child.visible){saved.push(child);child.visible=false}
   const color=W.background;W.background=null
   try{R.render(W,camera)}finally{
    W.background=color
    for(let q of saved)q.visible=true
    saved.length=0
   }
  },
  dispose(){cell?.dispose();mat.dispose();backdrop.children[0].geometry.dispose()}
 }
}
