// Batch immutable geometry into shared indexed buffers, retaining the authoring layers.
// At each new viewpoint cull entire objects and subpixel features, then select an index range.
async function pack11(C,keep,exterior=false){
 await Promise.all(C.pending)
 let buckets={},detail=[],seatSet=new Map(),moving=new Set(),deform=[]
 for(const d of C.doors)for(let l of d.leaves)for(let p of l.parts)moving.add(p.m)
 const materials=new Map(),byName=Object.entries(C.groups)
 // All supplied image proportions are retained. Images are decoded only once.
 const art=byName.filter(([k])=>keep.includes(k)).flatMap(([k,p])=>p.children).filter(o=>o.userData.art11&&o.material.map)
 if(art.length){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=2048
  const ctx=sheet.getContext('2d'),atlas=new T.CanvasTexture(sheet);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
  const slots=new Map(),cols=Math.ceil(Math.sqrt(new Set(art.map(o=>o.userData.art11)).size)),step=Math.floor(2048/cols)
  for(let o of art){
   const id=o.userData.art11
   if(!slots.has(id)){
    let img=o.material.map.image,f=(step-6)/Math.max(img.width,img.height)
    let x=(slots.size%cols)*step+3,y=Math.floor(slots.size/cols)*step+3,w=img.width*f,h=img.height*f
    ctx.drawImage(img,x,y,w,h);slots.set(id,[x/2048,1-(y+h)/2048,w/2048,h/2048])
   }
   o.geometry=o.geometry.clone()
   const uv=o.geometry.attributes.uv,[x,y,w,h]=slots.get(id)
   for(let i=0;i<4;i++)uv.setXY(i,x+w*uv.getX(i),y+h*uv.getY(i))
   o.material=o.material.clone();o.material.map=atlas
  }
 }
 for(let [layer,parent] of byName){
  if(!keep.includes(layer)){C.scene.remove(parent);continue}
  for(let o of parent.children.slice()){
   if(!o.isMesh||o.userData.live11||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible)continue
   let m=o.material
   if(m.map&&!m.transparent&&m.map?.image?.width<=2048&&!m.userData?.pool&&o.geometry.type==='PlaneGeometry'&&o.geometry.attributes.position.count===4){
    if(!m.map.image?.getContext||!m.alphaTest){/* picture glass stays luminous */}
   }
   if(m.map&&m.transparent&&!m.blending)continue
   if(m.isMeshStandardMaterial&&exterior)continue
   if(o.userData.articulated)moving.add(o)
   let q=m.map?'tex'+m.map.uuid+(m.blending||0):m.transparent?'glass':(m.isMeshBasicMaterial||m.isMeshStandardMaterial)?'lamp':'solid'
   if(o.userData.wc193)q='wc193.'+q
   if(o.userData.cinemaSeat){
    let k=o.userData.cinemaSeat
    if(!seatSet.has(k))seatSet.set(k,{layer,parent,list:[]})
    seatSet.get(k).list.push(o);parent.remove(o);continue
   }
   if(!materials.has(q)){
    let M=m.isMeshStandardMaterial?new T.MeshBasicMaterial():m.clone();M.vertexColors=true;M.color.setRGB(1,1,1);M.opacity=1;M.side=T.DoubleSide
    if(m.transparent){M.depthWrite=false;M.forceSinglePass=true}
    if(!m.map&&!m.transparent&&!m.isMeshBasicMaterial){
     M=coating12(C,exterior)
    }
    materials.set(q,M)
   }
   o.updateMatrix()
   ;(buckets[q]||=[]).push({o,layer,m})
   parent.remove(o)
  }
 }
 // Each class of chair uses one instanced mesh, with a matching distance mould.
 C.chairBatches=[]
 for(let [id,group] of seatSet){
  let {parent,list}=group,obj=list[0],mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:17,specular:0x100d0b})
  let mesh=new T.InstancedMesh(obj.geometry,mat,list.length)
  list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(1,1,1))})
  mesh.frustumCulled=false;parent.add(mesh)
  C.chairBatches.push({id,parent,mesh,list,near:obj.geometry,far:obj.userData.farGeo||obj.geometry})
 }
 for(let [q,items] of Object.entries(buckets)){
  const m=materials.get(q),alpha=m.transparent
  let total=0,indexCount=0
  for(let {o} of items){for(let g of [o.geometry,o.userData.farGeo])if(g){
   total+=g.attributes.position.count;indexCount+=g.index?.count||g.attributes.position.count
  }}
  const g=new T.BufferGeometry(),pos=new Float32Array(total*3),norm=new Float32Array(total*3),colors=new Float32Array(total*(alpha?4:3)),tex=m.map?new Float32Array(total*2):null
  const indices=new (total>65000?Uint32Array:Uint16Array)(indexCount)
  const rme12=m.userData.R12?new Float32Array(total*4):null
  const section18=C.section18?new Uint8Array(total):null
  if(section18)g.setAttribute('fvw',new T.BufferAttribute(section18,1))
  if(rme12)g.setAttribute('finish',new T.BufferAttribute(rme12,4))
  const pAtt=new T.BufferAttribute(pos,3),nAtt=new T.BufferAttribute(norm,3)
  g.setAttribute('position',pAtt);g.setAttribute('normal',nAtt);g.setAttribute('color',new T.BufferAttribute(colors,alpha?4:3))
  if(tex)g.setAttribute('uv',new T.BufferAttribute(tex,2))
  let k=0,it=0,vt=new V(),no=new V(),nm=new T.Matrix3(),b=new T.Box3(),dims=new V(),center=new V()
  const ranges=[]
  for(let {o,layer,m:original} of items){
   const item={layer,dark:o.userData.darkOnly}
   for(let pass=0;pass<2;pass++){
    let source=pass?o.userData.farGeo:o.geometry
    if(!source)continue
    if(!source.attributes.normal)source.computeVertexNormals()
    const {position:P,normal:N,color:K,uv:U}=source.attributes
    const first=k,L=P.count,c=original.color.clone();if(original.isMeshStandardMaterial)c.add(original.emissive.clone().multiplyScalar(.25))
    const finish=rme12?(C.lookup13||lookup12)(c):null
    let start=it,idx=source.index
    for(let j=0,M=idx?.count||L;j<M;j++)indices[it++]=k+(idx?idx.array[j]:j)
    function locate(){
     nm.getNormalMatrix(o.matrix)
     for(let j=0;j<L;j++){
      vt.fromBufferAttribute(P,j).applyMatrix4(o.matrix).toArray(pos,3*(first+j))
      no.fromBufferAttribute(N,j).applyNormalMatrix(nm).toArray(norm,3*(first+j))
     }
    }
    locate()
    if(moving.has(o))o.userData.rewrite=()=>{locate();pAtt.needsUpdate=true;nAtt.needsUpdate=true}
    if(!source.boundingBox)source.computeBoundingBox()
    if(pass===0){
     b.copy(source.boundingBox).applyMatrix4(o.matrix);b.getSize(dims);b.getCenter(center)
     const [z,y,x]=[dims.x,dims.y,dims.z].sort((a,b)=>a-b)
     item.x=center.x;item.y=center.y;item.z=center.z;item.r=dims.length()*.5+(o.userData.articulated?4:moving.has(o)?1.4:0);item.thin=y;item.len=x
     item.small=!m.map&&!moving.has(o);item.start=start;item.L=it-start;item.block=o.userData.block
     // A solid unit box has three pairs of opposite faces. Select only the
     // outward half for this orthographic eye. Leave dynamic parts intact.
     item.closed=!exterior&&!alpha&&(item.block||C.ground199||C.floor12===2)&&item.small&&!o.userData.articulated&&
       source.type==='BoxGeometry'&&item.L===36&&o.scale.x>0&&o.scale.y>0&&o.scale.z>0
    }else{item.far=start;item.fL=it-start}
    // Store one face group on every vertex, including the alternate LOD.
    // Doors keep their group as their matrices are rewritten at runtime.
    if(section18){
     if(!pass)item.fvw=C.section18.code(o,layer,b,dims,center)
     section18.fill(item.fvw,first,first+L)
     // The concourse atlas merges wall planks, floor tiles and foliage.
     for(const [a,b,x,y,angle] of o.userData.wallBands18||[]){
      const side=C.section18.group(x,y,angle)
      section18.fill((layer==='high'&&C.floor12===2?16:0)+side,first+a,first+b)
     }
    }
    for(let j=0;j<L;j++,k++){
     if(rme12)rme12.set(finish,k*4)
     let ci=k*(alpha?4:3)
     colors[ci]=c.r*(K?K.getX(j):1);colors[ci+1]=c.g*(K?K.getY(j):1);colors[ci+2]=c.b*(K?K.getZ(j):1)
     if(alpha)colors[ci+3]=original.opacity
     if(tex&&U){tex[k*2]=U.getX(j);tex[k*2+1]=U.getY(j)}
    }
   }
   ranges.push(item)
  }
  g.setIndex(new T.BufferAttribute(indices.slice(),1).setUsage(T.DynamicDrawUsage))
  g.computeBoundingSphere()
  let mesh=new T.Mesh(g,m);mesh.frustumCulled=!exterior;mesh.name='R11 '+q;C.scene.add(mesh)
  if(exterior){mesh.castShadow=!alpha&&!m.map;mesh.receiveShadow=!alpha}
  if(alpha)mesh.renderOrder=m.blending===T.AdditiveBlending?4:2
  detail.push({mesh,g,indices,ranges})
 }
 const inv=new T.Frustum(),mat=new T.Matrix4(),s=new T.Sphere()
 C.packed=detail
 C.refresh=(camera,span)=>{
  C.scene.updateMatrixWorld(true)
  inv.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
  const far=!!C.lite||span>=15,mm=span/Math.max(innerHeight,650)
  const eye=camera.getWorldDirection(new V()).negate()
  const distant199=(C.ground199||!!C.section12?.schedule20)&&span>36,plan199=distant199&&eye.y>.99995
  let faces=0
  for(let {mesh,g,indices,ranges} of detail){
   let cursor=0,dst=g.index.array
   for(let a of ranges){
    if(!C.groups[a.layer].visible||a.dark&&C.night<.15)continue
    if(distant199&&a.small&&(a.len<mm*3.02||a.thin<mm*1.22&&a.len<mm*19))continue
    if(a.small&&a.len<mm*1.6||a.small&&a.thin<mm*.47&&a.len<mm*15)continue
    s.center.set(a.x,a.y,a.z);s.radius=a.r
    if(!inv.intersectsSphere(s))continue
    let f=far&&a.far!==undefined,l=f?a.fL:a.L,i=f?a.far:a.start
    if(far&&a.block&&a.thin<mm*.73&&a.len<mm*44)continue
    if(!f&&a.closed&&(far||span>=13)){
     const N=g.attributes.normal.array
     for(let j=i;j<i+36;j+=12){
      const k=indices[j]*3
      if(distant199&&Math.abs(N[k+1])<.001&&(Math.abs(eye.x*N[k]+eye.z*N[k+2])*a.len)<mm*.23)continue
      const start=j+(eye.x*N[k]+eye.y*N[k+1]+eye.z*N[k+2]<0?6:0)
      for(let b=0;b<6;b++)dst[cursor++]=indices[start+b]
     }
     continue
    }
    if(distant199&&a.small&&!a.closed&&l>12&&a.len<mm*48){
     const p=g.attributes.position.array
     for(let k=i;k<i+l;k+=3){
      const u=indices[k]*3,v=indices[k+1]*3,h=indices[k+2]*3
      const x=p[v]-p[u],y=p[v+1]-p[u+1],z=p[v+2]-p[u+2]
      const X=p[h]-p[u],Y=p[h+1]-p[u+1],Z=p[h+2]-p[u+2]
      const area=(y*Z-z*Y)*eye.x+(z*X-x*Z)*eye.y+(x*Y-y*X)*eye.z
      if(Math.abs(area)<mm*mm*.28)continue
      dst[cursor++]=indices[k];dst[cursor++]=indices[k+1];dst[cursor++]=indices[k+2]
     }
     continue
    }
    dst.set(indices.subarray(i,i+l),cursor);cursor+=l
   }
   mesh.visible=cursor>0;g.setDrawRange(0,cursor);g.index.needsUpdate=true;faces+=cursor/3
  }
  for(const a of C.chairBatches){
   let mesh=a.mesh,k=0;mesh.geometry=far?a.far:a.near
   for(let j of a.list){s.center.copy(j.position);s.center.y+=.55;s.radius=1.24;if(!inv.intersectsSphere(s))continue;mesh.setMatrixAt(k++,j.matrix)}
   mesh.count=k;mesh.visible=!!k;mesh.instanceMatrix.needsUpdate=true
   if(a.parent.visible)faces+=k*(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3
  }
  C.peopleLimit=Math.max(0,44500-faces)
 }
 C.free=()=>{
  for(let s of C.screens){if(s.video){s.video.onerror=s.video.onloadedmetadata=null;s.video.pause();s.video.removeAttribute('src');s.video.load()}}
  for(const s of C.screens){s.texture?.dispose();s.card?.dispose()}
  if(C.warmFilm){C.warmFilm.v.removeAttribute('src');C.warmFilm.v.load()}
  C.nav?.dispose()
  let seen=new Set()
  C.scene.traverse(o=>{if(o.geometry)seen.add(o.geometry);if(o.isInstancedMesh)o.dispose()
   for(let m of [].concat(o.material||[])){seen.add(m);if(m.map)seen.add(m.map);if(m.alphaMap)seen.add(m.alphaMap)}
  })
  for(let a of C.chairBatches){seen.add(a.far);seen.add(a.near)}
  for(let item of seen)item.dispose()
  C.scene.removeFromParent()
 }
 return C
}
