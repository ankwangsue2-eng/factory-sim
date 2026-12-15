// Rigid clusters share one draw per surface finish. Keep the painted face, ink and embroidery separate.
function batchRigid(root){
 root.updateMatrixWorld(true)
 let groups=new Map
 root.traverse(o=>{
  let m=o.material
  if(!o.isMesh||o.children.length||o.userData.ink||m.map||m.transparent||!m.color||m.isShaderMaterial)return
  let tag=(m.isMeshBasicMaterial?'flat':m.metalness>.15?'metal':m.roughness>.78?'cloth':'satin')+'_'+m.side
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(o)
 })
 for(let [tag,list] of groups){
  if(list.length<2)continue
  let g=collect(root,list,false),m=list[0].material.clone()
  m.color.set(0xffffff);m.vertexColors=true
  for(let o of list)o.removeFromParent()
  add(root,g,m,tag)
 }
}
function collect(root,list,dynamic){
 const accum=[],idx=[],rgb=[],uv=[],norm=[],v=V(),inv=new T.Matrix4,normal=new T.Matrix3,matrix=new T.Matrix4
 let entries=[]
 for(let o of list){
  let a=o.geometry.attributes,ic=o.geometry.index,base=accum.length/3
  entries.push([o,a,base])
  for(let i=0;i<(ic?ic.count:a.position.count);i++)idx.push(base+(ic?ic.getX(i):i))
  let c=o.material.color||col(0xffffff)
  for(let i=0;i<a.position.count;i++){
   accum.push(0,0,0);norm.push(0,0,0)
   if(a.color&&o.material.vertexColors)rgb.push(a.color.getX(i)*c.r,a.color.getY(i)*c.g,a.color.getZ(i)*c.b)
   else rgb.push(c.r,c.g,c.b)
   if(dynamic)uv.push(...(o.material.map?[a.uv.getX(i),a.uv.getY(i)]:[.014,.013]))
  }
 }
 let g=geo(accum,idx,uv,rgb),a=g.attributes
 function refresh(){
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  for(let [o,src,base] of entries){
   matrix.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(matrix)
   for(let i=0;i<src.position.count;i++){
    v.fromBufferAttribute(src.position,i).applyMatrix4(matrix);a.position.setXYZ(base+i,v.x,v.y,v.z)
    v.fromBufferAttribute(src.normal,i).applyMatrix3(normal).normalize();a.normal.setXYZ(base+i,v.x,v.y,v.z)
   }
  }
  a.position.needsUpdate=a.normal.needsUpdate=true
 }
 refresh()
 if(dynamic){a.position.setUsage(T.DynamicDrawUsage);a.normal.setUsage(T.DynamicDrawUsage);g.userData.refresh=refresh}
 return g
}
// One material for a whole remote figure. Geometry can be copied once per shared crowd pose.
