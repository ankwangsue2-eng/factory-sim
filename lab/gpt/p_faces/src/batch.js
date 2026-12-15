// Three r147. One painted face atlas and one colour mesh per page.
// const pack = makeFaceBatch(people,2); scene.add(pack.root)
// pack.items[i].position.copy(p); pack.items[i].quaternion.copy(q)
// pack.items[i].scale.setScalar(.001); pack.sync(); renderer.render(scene,cam)
// Positions are local to pack.root. Only uniform, positive scale is supported.
// Set item.visible=false before sync to hide it, e.g. for a separate near LOD.
// Use dispose() on exit. No shadow pass or mesh picking on distant heads.
function makeFaceBatch(people,lod=2){
 const iter=faceBatchSteps(people,lod)
 for(;;){const step=iter.next();if(step.done)return step.value}
}
// For mobile: await makeFaceBatchAsync(people,2,6). The budget controls how
// often to yield between heads. A single portrait or page merge can run longer.
async function makeFaceBatchAsync(people,lod=2,budget=6){
 const iter=faceBatchSteps(people,lod)
 let start=performance.now()
 for(;;){
  const step=iter.next()
  if(step.done)return step.value
  if(performance.now()-start>=budget){
   await new Promise(resolve=>requestAnimationFrame(()=>resolve()))
   start=performance.now()
  }
 }
}
function* faceBatchSteps(people,lod){
 if(lod!==2&&lod!==1)throw RangeError('Batch LOD must be 1 or 2')
 const root=new THREE.Group(),pages=[],items=[],nearer=lod===1
 root.name='ANs · portrait batch'
 const cells=nearer?30:48,tw=nearer?288:144,th=nearer?360:180
 const edge=8,dx=tw+edge*2,dy=th+edge*2
 function* build(slice){
  const n=slice.length,cols=Math.min(nearer?6:8,n),rows=Math.ceil(n/cols)
  const canvas=document.createElement('canvas')
  const w=canvas.width=cols*dx,h=canvas.height=rows*dy
  const ctx=canvas.getContext('2d',{alpha:false})
  const rotations=new Float32Array(4*n),offsets=new Float32Array(4*n)
  const sets=[[],[]],controls=[]
  for(let i=0;i<n;i++){
   const s=slice[i],head=portraitHead(s,lod)
   const surface=head.getObjectByName('Complexion'),extras=head.children.find(o=>o.isMesh&&o.material.vertexColors)
   if(!surface||!extras)throw Error('Unexpected portraitHead layout')
   const tex=surface.material.map,src=tex.image,x=(i%cols)*dx,y=Math.floor(i/cols)*dy
   if(src.width!==tw||src.height!==th)throw RangeError('Unexpected portrait resolution')
   // A matching complexion in the gutters avoids a dark edge between tiles.
   ctx.fillStyle='#'+s.skin.toString(16).padStart(6,'0');ctx.fillRect(x,y,dx,dy)
   ctx.drawImage(src,x+edge,y+edge)
   const uv=surface.geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,(x+edge+uv.getX(j)*tw)/w,1-(y+edge+(1-uv.getY(j))*th)/h)
   tex.dispose();surface.material.map=surface.material.emissiveMap=null
   head.remove(surface,extras)
   sets[0].push(surface);sets[1].push(extras)
   head.name=s.code;head.userData.index=items.length
   items.push(head);controls.push(head)
   yield
  }
  const atlas=new THREE.CanvasTexture(canvas)
  atlas.encoding=THREE.sRGBEncoding;atlas.anisotropy=4
  const meshes=[]
  for(let k=0;k<sets.length;k++){
   const list=sets[k],g=new THREE.BufferGeometry(),material=list[0].material
   let verts=0,faces=0
   for(const o of list){verts+=o.geometry.attributes.position.count;faces+=o.geometry.index.count}
   const index=new (verts<65535?Uint16Array:Uint32Array)(faces)
   const ids=new Uint8Array(verts)
   for(const key of ['position','normal',k?'color':'uv']){
    const size=key==='uv'?2:3
    g.setAttribute(key,new THREE.BufferAttribute(new Float32Array(verts*size),size))
   }
   let off=0,j=0
   list.forEach((o,i)=>{
    const a=o.geometry.attributes,ind=o.geometry.index.array
    for(const key of Object.keys(g.attributes))g.attributes[key].array.set(a[key].array,off*a[key].itemSize)
    for(let q=0;q<ind.length;q++)index[j++]=ind[q]+off
    ids.fill(i,off,off+a.position.count);off+=a.position.count
    o.geometry.dispose();if(i)o.material.dispose()
   })
   g.setIndex(new THREE.BufferAttribute(index,1))
   g.setAttribute('headSlot',new THREE.BufferAttribute(ids,1))
   if(!k)material.map=material.emissiveMap=atlas
   const shaderPatch=material.onBeforeCompile.bind(material)
   material.customProgramCacheKey=()=>['headBatch1',k,n].join('-')
   material.onBeforeCompile=(shader,renderer)=>{
    shaderPatch(shader,renderer)
    shader.uniforms.headQ={value:rotations};shader.uniforms.headP={value:offsets}
    const prefix='attribute float headSlot;\nuniform vec4 headQ['+n+'];\nuniform vec4 headP['+n+'];\n'+
     'vec3 turnHead(vec3 p,vec4 q){return p+2.0*cross(q.xyz,cross(q.xyz,p)+q.w*p);}\n'
    shader.vertexShader=prefix+shader.vertexShader
     .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vec4 hq=headQ[int(headSlot)]; objectNormal=turnHead(objectNormal,hq);')
     .replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 hp=headP[int(headSlot)]; transformed=hp.xyz+turnHead(transformed,hq)*hp.w;')
   }
   const mesh=new THREE.Mesh(g,material)
   mesh.name=k?'Hair, ears and eyewear':'Painted faces'
   mesh.frustumCulled=false;mesh.raycast=()=>{}
   root.add(mesh);meshes.push(mesh)
  }
  function sync(){
   let visible=false
   for(let i=0;i<n;i++){
    let o=controls[i],j=4*i
    o.quaternion.toArray(rotations,j);o.position.toArray(offsets,j)
    offsets[j+3]=o.visible?o.scale.x:0
    visible=visible||o.visible
   }
   for(const mesh of meshes)mesh.visible=visible
  }
  function dispose(){
   for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}
   atlas.dispose();canvas.width=canvas.height=1;controls.length=0
  }
  pages.push({count:n,width:w,height:h,triangles:meshes.reduce((t,m)=>t+m.geometry.index.count/3,0),sync,dispose})
  sync()
 }
 for(let i=0;i<people.length;i+=cells)yield* build(people.slice(i,i+cells))
 return {root,items,pages,sync(){for(const page of pages)page.sync()},dispose(){
  root.removeFromParent();for(const page of pages)page.dispose();pages.length=items.length=0
 }}
}
