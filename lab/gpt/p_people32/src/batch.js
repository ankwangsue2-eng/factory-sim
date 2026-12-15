// Freeze visitors only after their pose and world transform have been set.
// No reference to an input model, canvas or material survives add().
function makeBatch32(){
 const W=1024,H=512, tile=128, w=120, h=96, canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 const ids=[],counts=[],vp=new THREE.Vector3(),vn=new THREE.Vector3(),nm=new THREE.Matrix3()
 const fresh=()=>({xyz:[],normal:[],rgb:[],uv:[],idx:[]})
 let clothes=fresh(),heads=fresh(),done=false,decalCount=0
 function convert(model){
  if(done||ids.length===32)throw Error('완성된 모음에는 더 넣을 수 없습니다.')
  const id=model.userData.personId??ids.length+1,hh=model.userData.head
  if(ids.includes(id))throw Error('이미 등록한 인물 번호 '+id)
  if(!hh)throw Error('머리 모형이 없습니다. '+id)
  const x=(ids.length%8)*tile+4,y=(ids.length>>3)*tile+16
  const surfaces=new Set()
  hh.traverseVisible(o=>{if(o.isMesh&&o.material.map)surfaces.add(o)})
  if(surfaces.size!==1)throw Error('한 사람당 원화 표면은 하나여야 합니다. '+id)
  const face=surfaces.values().next().value
  ctx.drawImage(face.material.map.image,x,y,w,h)
  const pre=clothes.idx.length,preH=heads.idx.length
  model.updateWorldMatrix(true,true)
  model.traverseVisible(o=>{
   if(!o.isMesh||o.userData.ink)return
   const m=o.material,g=o.geometry,head=o===face,b=head?heads:clothes
   if(!m.visible||!m.color||m.opacity===0)return
   const p=g.attributes.position,n=g.attributes.normal,c=m.vertexColors&&g.attributes.color,u=g.attributes.uv
   const offset=b.xyz.length/3,world=o.matrixWorld,invert=(world.determinant()<0)!==(m.side===THREE.BackSide)
   nm.getNormalMatrix(world)
   // No clothing maps in the current distant uniforms. If tiny badges are
   // added later, pick their tint from the same item's own local texture.
   let dr=1,dg=1,db=1
   if(!head&&m.map){
    const cc=document.createElement('canvas');cc.width=cc.height=1
    const dc=cc.getContext('2d')
    dc.drawImage(m.map.image,0,0,1,1)
    const data=dc.getImageData(0,0,1,1).data
    const tint=new THREE.Color().setRGB(data[0]/255,data[1]/255,data[2]/255)
    if(m.map.encoding===THREE.sRGBEncoding)tint.convertSRGBToLinear()
    dr=tint.r;dg=tint.g;db=tint.b;decalCount++
   }
   for(let i=0;i<p.count;i++){
    vp.fromBufferAttribute(p,i).applyMatrix4(world)
    vn.fromBufferAttribute(n,i).applyNormalMatrix(nm)
    if(m.side===THREE.BackSide)vn.negate()
    b.xyz.push(vp.x,vp.y,vp.z);b.normal.push(vn.x,vn.y,vn.z)
    if(head){
     const su=Math.min(1,Math.max(0,u.getX(i))),sv=Math.min(1,Math.max(0,u.getY(i)))
     // Half-texel inset. Neither side of a bilinear lookup can cross tiles.
     b.uv.push((x+.5+(w-1)*su)/W,1-(y+.5+(h-1)*(m.map.flipY?1-sv:sv))/H)
    }else{
     b.rgb.push(dr*m.color.r*(c?c.getX(i):1),dg*m.color.g*(c?c.getY(i):1),db*m.color.b*(c?c.getZ(i):1))
    }
   }
   const index=g.index?.array,lo=g.drawRange.start,hi=Math.min(lo+g.drawRange.count,index?index.length:p.count)
   for(let i=lo;i+2<hi;i+=3){
    const a=(index?index[i]:i)+offset,b1=(index?index[i+1]:i+1)+offset,c1=(index?index[i+2]:i+2)+offset
    b.idx.push(a,invert?c1:b1,invert?b1:c1)
   }
  })
  ids.push(id)
  counts.push({id,job:model.userData.id,face:(heads.idx.length-preH)/3,bodyAndEars:(clothes.idx.length-pre)/3,tile:[x,y,w,h]})
 }
 function finish(){
  if(done||!ids.length)throw Error('아직 추가한 사람이 없거나 이미 완성한 모음입니다.')
  done=true
  const root=new THREE.Group(),map=new THREE.CanvasTexture(canvas)
  map.name='32 independent portraits';map.encoding=THREE.sRGBEncoding
  map.generateMipmaps=false;map.minFilter=map.magFilter=THREE.LinearFilter
  const spec=root.userData={people:ids.length,ids,counts,triangles:0,drawCalls:0,vertices:0,geometryBytes:0,
   textureBytes:W*H*4,atlas:[W,H],tilePixels:[w,h],decalCount,animated:false,units:'mm'}
  function mesh(b,m,name){
   if(!b.idx.length)return
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(b.xyz,3))
   // Normalized 16-bit normals retain rounded tailoring at distant scales.
   const packed=Int16Array.from(b.normal,v=>Math.round(32767*v))
   g.setAttribute('normal',new THREE.BufferAttribute(packed,3,true))
   if(b.rgb.length)g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3))
   if(b.uv.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2))
   g.setIndex(b.idx);g.computeBoundingSphere()
   spec.triangles+=g.index.count/3;spec.vertices+=g.attributes.position.count;spec.drawCalls++
   spec.geometryBytes+=g.index.array.byteLength
   for(const a of Object.values(g.attributes))spec.geometryBytes+=a.array.byteLength
   const o=new THREE.Mesh(g,m);o.name=name;root.add(o)
  }
  mesh(clothes,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.93}),'Uniforms and ears')
  mesh(heads,new THREE.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.2,roughness:.93}),'Original portraits')
  clothes=heads=null
  return root
 }
 return {add:convert,finish}
}
