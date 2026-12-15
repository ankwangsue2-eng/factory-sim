'use strict'
const buildModel=async(text)=>{
 const bytes=(Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0))),dv=new DataView(bytes.buffer),jl=dv.getUint32(12,true),gl=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jl)))
 function acc(i){
  const a=gl.accessors[i],v=gl.bufferViews[a.bufferView],off=28+jl+(v.byteOffset||0)+(a.byteOffset||0)
  const type={5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],d={VEC3:3,VEC2:2,VEC4:4,SCALAR:1,MAT4:16}[a.type]
  return new T.BufferAttribute(new type(bytes.buffer,off,d*a.count),d,!!a.normalized)
 }
 const n=gl.meshes[0].primitives[0],g=new T.BufferGeometry()
 for(const [k,v] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}))g.setAttribute(v,acc(n.attributes[k]))
 g.setIndex(acc(n.indices))
 const img=gl.bufferViews[gl.images[0].bufferView],start=28+jl+(img.byteOffset||0),url=URL.createObjectURL(new Blob([bytes.subarray(start,start+img.byteLength)],{type:gl.images[0].mimeType}))
 const map=await new T.TextureLoader().loadAsync(url);URL.revokeObjectURL(url);map.flipY=false;map.encoding=T.sRGBEncoding;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12})
 const m=new T.SkinnedMesh(g,mat),s=gl.skins[0],data=acc(s.inverseBindMatrices).array,bs=[],dict={}
 for(const i of s.joints){
  const b=new T.Bone(),q=gl.nodes[i];b.name=q.name;b.position.fromArray(q.translation);dict[b.name]=b;bs[i]=b
 }
 for(const i of s.joints)for(const kid of gl.nodes[i].children||[])bs[i].add(bs[kid])
 m.add(bs[s.skeleton]);m.updateMatrixWorld(true)
 const sk=new T.Skeleton(s.joints.map(i=>bs[i]),s.joints.map((_,j)=>new T.Matrix4().fromArray(data,j*16)))
 m.bind(sk,new T.Matrix4());m.frustumCulled=false;g.computeBoundingBox()
 return {m,dict,height:g.boundingBox.max.y}
}

function movePose({m:mesh,dict:bones,height:ht},mode,phase){
 for(const b of Object.values(bones))b.rotation.set(0,0,0)
 if(phase>=0&&mode==='idle'){
  const t=2*Math.PI*phase
  bones.Chest.rotation.x=-.012*Math.sin(t);bones.Neck.rotation.x=.01*Math.sin(t)
  bones.Head.rotation.y=.07*Math.sin(t);bones.Spine.rotation.z=.016*Math.cos(t)
 }else if(phase>=0&&mode==='bow'){
  const u=Math.min(1,Math.max(0,Math.min((phase-.08)*5,(.72-phase)*3.8))),f=u*u*(3-2*u)
  bones.Pelvis.rotation.x=.204*f;bones.Spine.rotation.x=.038*f;bones.Neck.rotation.x=.02*f
  for(const [s,i] of [['L',1],['R',-1]]){
   bones['Thigh_'+s].rotation.x=-.204*f
   bones['UpperArm_'+s].rotation.x=-.088*f
   bones['Forearm_'+s].rotation.x=-.28*f
   bones['Forearm_'+s].rotation.z=-.18*f*f*i; bones['UpperArm_'+s].rotation.z=.018*f*i
  }
 }else if(phase>=0&&mode==='walk'){
  const t=2*Math.PI*phase,sw=Math.cos(t)
  bones.Pelvis.rotation.y=.033*sw;bones.Chest.rotation.y=-.075*sw
  for(const [s,i] of [['L',1],['R',-1]]){
   const p=sw*i,lift=Math.max(0,-Math.sin(t)*i)
   bones['Thigh_'+s].rotation.x=-.24*p-.15*lift
   bones['Shin_'+s].rotation.x=.35*lift+.037
   bones['Foot_'+s].rotation.x=.235*p-.14*lift
   bones['UpperArm_'+s].rotation.x=.194*p; bones['UpperArm_'+s].rotation.z=.012*i
   bones['Forearm_'+s].rotation.x=-.076-.03*p
  }
 }
 if(phase>=0&&mode==="walk")mesh.position.y=-ht*(.003+.009*Math.cos(4*Math.PI*phase));else mesh.position.y=0

}
