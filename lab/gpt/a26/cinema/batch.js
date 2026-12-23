// Occlusion for the second-storey orthographic cut. Use the actual triangulated
// walkable slab after *all* the shaft cuts. A cell touching an unmatched edge
// is always open. A view of the atrium, stair or cinema therefore stays live.
function occluder22(g){
 const A=g.attributes.position,I=g.index?.array,n=I?.length??A.count
 const R=6,nx=544,nz=640,s=nx+1,keys=[],ids=new Map(),edges=new Map()
 const tile=document.createElement('canvas');tile.width=nx;tile.height=nz
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 if(!ctx)return null
 let h=A.getY(0)
 for(let j=0;j<A.count;j++){
  if(Math.abs(A.getY(j)-h)>.0003)return null
  const x=A.getX(j),z=A.getZ(j),k=x+':'+z
  if(!ids.has(k))ids.set(k,j)
  keys[j]=ids.get(k)
 }
 const x=i=>(A.getX(i)+5)*R,z=i=>(A.getZ(i)+86)*R
 function edge(a,b){
  const k=keys[a]*A.count+keys[b],r=keys[b]*A.count+keys[a]
  if(!edges.delete(r))edges.set(k,[a,b])
 }
 ctx.beginPath()
 for(let i=0;i<n;i+=3){
  const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2
  ctx.moveTo(x(a),z(a));ctx.lineTo(x(b),z(b));ctx.lineTo(x(c),z(c));ctx.closePath()
  edge(a,b);edge(b,c);edge(c,a)
 }
 ctx.fillStyle='white';ctx.fill();ctx.beginPath()
 for(const [a,b]of edges.values()){ctx.moveTo(x(a),z(a));ctx.lineTo(x(b),z(b))}
 ctx.lineCap='square';ctx.lineWidth=2.6;ctx.strokeStyle='black';ctx.stroke()
 const mask=ctx.getImageData(0,0,nx,nz).data,prefix=new Int32Array((nz+1)*s)
 for(let j=0;j<nz;j++){
  let sum=0
  for(let i=0;i<nx;i++){
   if(mask[(j*nx+i)*4]!==255)sum++
   prefix[(j+1)*s+i+1]=prefix[j*s+i+1]+sum
  }
 }
 tile.width=tile.height=1
 return function(ax,az,bx,bz,margin){
  const a=Math.floor((ax+5-margin)*R),b=Math.floor((az+86-margin)*R),c=Math.floor((bx+5+margin)*R)+1,d=Math.floor((bz+86+margin)*R)+1
  return a>=0&&b>=0&&c<=nx&&d<=nz&&prefix[d*s+c]-prefix[d*s+a]===prefix[b*s+c]-prefix[b*s+a]
 }
}
// Batch immutable geometry into shared indexed buffers, retaining the authoring layers.
// At each new viewpoint cull entire objects and subpixel features, then select an index range.
async function pack11(C,keep,exterior=false){
 await Promise.all(C.pending)
 let buckets={},detail=[],seatSet=new Map(),moving=new Set(),deform=[]
 for(const d of C.doors)for(let l of d.leaves)for(let p of l.parts)moving.add(p.m)
 const materials=new Map(),byName=Object.entries(C.groups)
 // All supplied image proportions are retained. Images are decoded only once.
 const art=byName.filter(([k])=>keep.includes(k)).flatMap(([k,p])=>p.children).filter(o=>o.userData.art11&&o.material.map)
 // 1F's legacy film gallery belongs to the alternate deck. Keep UVs and
 // image sources intact, rasterize the atlas on the first real draw only.
 const filmJobs=(!exterior&&C.ground199)?[]:null
 let filmSheet=null
 if(art.length){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=2048
  const ctx=sheet.getContext('2d'),atlas=new T.CanvasTexture(sheet);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=4
  const slots=new Map(),cols=Math.ceil(Math.sqrt(new Set(art.map(o=>o.userData.art11)).size)),step=Math.floor(2048/cols)
  for(let o of art){
   const id=o.userData.art11
   if(!slots.has(id)){
    let img=o.material.map.image,f=(step-6)/Math.max(img.width,img.height)
    let x=(slots.size%cols)*step+3,y=Math.floor(slots.size/cols)*step+3,w=img.width*f,h=img.height*f
    if(filmJobs){filmSheet=atlas;filmJobs.push([img,x,y,w,h])}
    else ctx.drawImage(img,x,y,w,h)
    slots.set(id,[x/2048,1-(y+h)/2048,w/2048,h/2048])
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
    let M=m.isMeshStandardMaterial?new T.MeshBasicMaterial():m.clone();M.vertexColors=true;M.color.setRGB(1,1,1);M.opacity=1;M.side=m.userData?.text24?T.FrontSide:T.DoubleSide/* L2: 글씨는 앞면만 */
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
 // a24 D: 확대·축소 공용 바뀜 거리(2~10층 매장과 같은 값): 정밀→중간 7.85~9 m, 중간→먼 모양 12~16 m.
 // 물건마다 고정된 값(자리로 정함)으로 바뀌는 순간을 띠 안에 고루 흩어 서서히 바뀌게 함. 작은 물건 빼기는 1.6 px 미만(안 보이는 크기)만.
 const lodKey24=(x,z,i)=>{const v=Math.sin(x*12.9898+z*78.233+i*.618)*43758.5453;return v-Math.floor(v)}
 const ease24=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)}
 for(let [id,group] of seatSet){
  let {parent,list}=group,obj=list[0],mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:17,specular:0x100d0b})
  let mesh=new T.InstancedMesh(obj.geometry,mat,list.length)
  list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(1,1,1))})
  mesh.frustumCulled=false;parent.add(mesh)
  // a24 D: 먼 모양 의자는 따로 한 벌 — 의자마다 정해진 거리(12~16 m 사이)에서 하나씩 바뀜(한꺼번에 툭 바뀌지 않음).
  let farMesh=null
  if(obj.userData.farGeo){farMesh=new T.InstancedMesh(obj.userData.farGeo,mat,list.length);farMesh.frustumCulled=false;farMesh.count=0;parent.add(farMesh)}
  C.chairBatches.push({id,parent,mesh,farMesh,list,near:obj.geometry,far:obj.userData.farGeo||obj.geometry,key:list.map((o,i)=>lodKey24(o.position.x,o.position.z,i))})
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
     item.x=center.x;item.y=center.y;item.z=center.z;item.key24=lodKey24(center.x,center.z,ranges.length);item.r=dims.length()*.5+(o.userData.articulated?4:moving.has(o)?1.4:0);item.thin=y;item.len=x
     item.small=!m.map&&!moving.has(o);item.start=start;item.L=it-start;item.block=o.userData.block
     // A solid unit box has three pairs of opposite faces. Select only the
     // outward half for this orthographic eye. Leave dynamic parts intact.
     item.closed=!exterior&&!alpha&&(item.block||C.ground199||C.floor12===2||!!C.deck25)&&item.small&&!o.userData.articulated&&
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
  if(filmSheet&&m.map===filmSheet){
   const before=mesh.onBeforeRender
   mesh.onBeforeRender=function(...args){
    if(filmJobs.length){
     const ctx=filmSheet.image.getContext('2d')
     for(const a of filmJobs)ctx.drawImage(...a)
     filmSheet.needsUpdate=true;filmJobs.length=0
    }
    this.onBeforeRender=before
    return before.apply(this,args)
   }
  }
  if(exterior){mesh.castShadow=!alpha&&!m.map;mesh.receiveShadow=!alpha}
  if(alpha)mesh.renderOrder=m.blending===T.AdditiveBlending?4:2
  detail.push({mesh,g,indices,ranges})
 }
 const inv=new T.Frustum(),mat=new T.Matrix4(),s=new T.Sphere()
 C.packed=detail
 C.refresh=(camera,span)=>{
  C.scene.updateMatrixWorld(true)
  inv.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
  const native26=!exterior&&Detail26.active(C.floor12),pix26=native26?Detail26.frame(camera):null
  const z24=native26?0:C.lite?1:ease24((span-12)/4),far=z24>=1,mm=native26?0:span/Math.max(innerHeight,650)
  const eye=camera.getWorldDirection(new V()).negate()
  const distant199=(C.ground199||!!C.section12?.schedule20)&&span>36,plan199=distant199&&eye.y>.99995
  let faces=0
  for(let {mesh,g,indices,ranges} of detail){
   let cursor=0,dst=g.index.array
   for(let a of ranges){
    if(C.deck25&&camera.isPerspectiveCamera){
     const cx=camera.position.x-260,cy=18-camera.position.z
     // Interior eye. The rows of enclosed lift cores form an opaque occluder behind these rooms.
     if(a.r<8&&((cx<9&&cy>65.6&&a.x>13)||(cx>18.45&&cx<23.9&&cy>62.66&&cy<63.79&&a.x>26)||(cx<24&&cy<63.8&&a.x-a.r>32)||(cx>56&&cy<63.8&&a.x+a.r<48)))continue
     if(!native26&&a.small&&a.r<5&&a.len<.5&&Math.hypot(a.x-cx,-a.z-cy)>15)continue
    }
    if(!C.groups[a.layer].visible||a.dark&&C.night<.15)continue
    if(native26&&a.small&&Detail26.tiny(pix26,2*a.r))continue
    if(C.deck25&&distant199&&a.small&&(a.len<mm*2.8||a.thin<mm*.8&&a.len<mm*11))continue
    if(a.small&&a.len<mm*1.6||a.small&&a.thin<mm*.47&&a.len<mm*4)continue
    s.center.set(a.x,a.y,a.z);s.radius=a.r
    if(!inv.intersectsSphere(s))continue
    let f=a.far!==undefined&&a.key24<z24,l=f?a.fL:a.L,i=f?a.far:a.start
    if(!f&&a.closed&&(far||span>=13||C.deck25&&camera.isOrthographicCamera)){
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
   // Keep the people budget identical even when the visibility test
   // eliminates geometry from the site batch.
   const originalFaces22=cursor/3
   if(C.floor12===2&&camera.isOrthographicCamera&&cursor>0&&!exterior&&C.slab22){
    // Keep the authored order and test the full bounds, including the near
    // clipping plane. Upper wall vertices may move when a section opens.
    const P=g.attributes.position.array
    const view=C.slab22,dx=eye.x/eye.y,dz=eye.z/eye.y,margin=.02+1.5*mm/Math.max(.1,eye.y)
    const h=C.slabY22
    const near=inv.planes[5],sn=near.normal
    let doFloor=eye.y>.22&&C.slabMesh22.material.depthWrite
    for(let o=C.slabMesh22;o&&o!==C.scene;o=o.parent)doFloor=doFloor&&o.visible
    let L=Infinity,D=Infinity,U=-Infinity,F=-Infinity
    if(doFloor){
     // Viewport footprint at the actual slab height. Clip the coverage
     // query first; an off-screen shaft cannot reveal a hidden entrance.
     const M=mat.elements,det=M[0]*M[9]-M[1]*M[8]
     for(const u of [-1,1])for(const v of [-1,1]){
      const X=u-M[12]-h*M[4],Y=v-M[13]-h*M[5]
      const x=(X*M[9]-Y*M[8])/det,z=(Y*M[0]-X*M[1])/det
      L=Math.min(L,x);D=Math.min(D,z);U=Math.max(U,x);F=Math.max(F,z)
     }
    }
    let k=0
    for(let j=0;j<cursor;j+=3){
     const a=dst[j],b=dst[j+1],c=dst[j+2]
     const i=3*a,l=3*b,r=3*c
     const u=P[i+1],v=P[l+1],w=P[r+1]
     if(doFloor&&Math.max(u,v,w)<h-.02){
       const x0=P[i]+(h-u)*dx,x1=P[l]+(h-v)*dx,x2=P[r]+(h-w)*dx
       const z0=P[i+2]+(h-u)*dz,z1=P[l+2]+(h-v)*dz,z2=P[r+2]+(h-w)*dz
       const xL=Math.max(L,Math.min(x0,x1,x2)),xU=Math.min(U,Math.max(x0,x1,x2))
       const zD=Math.max(D,Math.min(z0,z1,z2)),zF=Math.min(F,Math.max(z0,z1,z2))
       if(xL>xU||zD>zF)continue
       if((sn.x>0?xL:xU)*sn.x+(sn.z>0?zD:zF)*sn.z+h*sn.y+near.constant>margin&&
          view(xL,zD,xU,zF,margin))continue
     }
     dst[k++]=a;dst[k++]=b;dst[k++]=c
    }
    cursor=k
    if(k){g.index.updateRange.offset=0;g.index.updateRange.count=k}
   }
   if(native26&&[2,3,6,7].includes(C.floor12)&&cursor&&camera.isOrthographicCamera&&mesh.name==='R11 solid'){
    cursor=Detail26.opaque(mat.elements,g.attributes.position.array,g.attributes.position.count,dst,cursor,mesh.material.side===0,g.attributes.fvw?.array)
    if(cursor)g.index.updateRange.count=cursor
   }
   mesh.visible=cursor>0;g.setDrawRange(0,cursor);g.index.needsUpdate=true;faces+=originalFaces22
  }
  for(const a of C.chairBatches){
   let mesh=a.mesh,k=0,fm=a.farMesh,q=0
   if(!fm)mesh.geometry=far?a.far:a.near
   a.list.forEach((j,n)=>{s.center.copy(j.position);s.center.y+=.55;s.radius=1.24;if(!inv.intersectsSphere(s))return
    if(fm&&a.key[n]<z24)fm.setMatrixAt(q++,j.matrix);else mesh.setMatrixAt(k++,j.matrix)})
   mesh.count=k;mesh.visible=!!k;mesh.instanceMatrix.needsUpdate=true
   if(fm){fm.count=q;fm.visible=!!q;fm.instanceMatrix.needsUpdate=true}
   const tri=g=>(g.index?.count||g.attributes.position.count)/3
   if(native26&&[2,3].includes(C.floor12))Detail26.rigid(T,mesh,camera)
   if(a.parent.visible)faces+=k*tri(mesh.geometry)+(fm?q*tri(fm.geometry):0)
  }
  C.peopleLimit=Math.max(0,44500-faces)
 }
 C.free=()=>{
  if(Detail26.active(C.floor12))Detail26.release()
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
