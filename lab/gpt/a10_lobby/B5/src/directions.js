// Approved sign face UVs in the supplied 1940 × 700 sheet.
// Placement has no default X/Z, facing, or arrow. No rows means no scene objects.
const DirectionBoards=(()=>{
 const table=__EXIT_ROWS__
 const area={left:[20,70,900,300],right:[990,70,900,300]}
 const dims={width:2.7,height:.9,y:2.2,depth:.048}
 let texture=null
 function validate(row){
  const {x,z,fx,fz,arrow,w=dims.width,h=dims.height,y=dims.y}=row
  if(![x,z,fx,fz,w,h,y].every(Number.isFinite)||Math.abs(Math.hypot(fx,fz)-1)>.001||
     w<=0||h<=0||!Object.hasOwn(area,arrow))throw Error(LEVEL+' 출구방향표지 좌표·법선·화살표 누락')
  return {x,z,fx,fz,arrow,w,h,y}
 }
 async function loadSheet(){
  if(texture)return texture
  const img=new Image()
  img.src='data:image/jpeg;base64,__EXIT_IMAGE__'
  await img.decode()
  if(img.width!==1940||img.height!==700)throw Error('승인 표지 규격 변경')
  texture=new T.Texture(img)
  texture.encoding=T.sRGBEncoding
  texture.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
  texture.needsUpdate=true
  return texture
 }
 // Use one atlas for both arrows. Draw only the panel itself, avoiding all sheet annotations.
 function card(arrow,w=dims.width,h=dims.height){
  if(!Object.hasOwn(area,arrow))throw Error('출구 화살표')
  const [x,y,pw,ph]=area[arrow]
  const g=new T.PlaneGeometry(w,h)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+(pw-2)*uv.getX(i))/1940,1-(y+1+(ph-2)*(1-uv.getY(i)))/700)
  return g
 }
 function build(rows,atlas){
  const out=new T.Group()
  out.name=LEVEL+'.direction'
  const face=new T.MeshBasicMaterial({map:atlas,toneMapped:false})
  const edge=new T.MeshStandardMaterial({color:0x1d1d20,roughness:.56,metalness:.22})
  const geometries=new Map()
  function merge(name,mat,g,matrix){
   const k=name+mat.uuid
   let q=geometries.get(k)
   if(!q){q={pos:[],nor:[],uv:[],index:[],mat,name};geometries.set(k,q)}
   const o=q.pos.length/3;g.applyMatrix4(matrix)
   q.pos.push(...g.attributes.position.array);q.nor.push(...g.attributes.normal.array)
   q.uv.push(...g.attributes.uv.array)
   q.index.push(...Array.from(g.index.array,i=>o+i));g.dispose()
  }
  for(const row of rows){
   const {w,h,x,y,z,fx,fz,arrow}=row
   const rotation=new T.Matrix4().makeRotationY(Math.atan2(fx,fz))
   // The face centre in the table is exact. Only the metal backing extends behind it.
   merge('back',edge,new T.BoxGeometry(w,h,dims.depth),rotation.clone().setPosition(x-fx*(dims.depth/2+.001),y,z-fz*(dims.depth/2+.001)))
   merge('front',face,card(arrow,w,h),rotation.clone().setPosition(x,y,z))
  }
  for(let q of geometries.values()){
   const g=new T.BufferGeometry()
   for(const [k,v,n] of [['position',q.pos,3],['normal',q.nor,3],['uv',q.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(q.index)
   const mesh=new T.Mesh(g,q.mat);mesh.name=out.name+'.'+q.name
   out.add(mesh)
  }
  return out
 }
 async function fit(){
  const q=window.b5Quality,rows=table[LEVEL].map(validate)
  const report=q.exitBoards={state:rows.length?'반영':'자리 대기',rows,count:rows.length,atlas:area,errors:[]}
  const unique=new Set()
  for(let r of rows){
   const id=[r.x,r.y,r.z,r.fx,r.fz].join('/')
   if(unique.has(id))report.errors.push('출구판 중복 '+id)
   unique.add(id)
  }
  if(rows.length){
   const group=build(rows,await loadSheet())
   S.add(group)
   const front=group.children.find(o=>o.name.endsWith('.front')).geometry.attributes
   if(front.position.count!==rows.length*4)report.errors.push('출구판 수량')
   rows.forEach(({x,y,z,fx,fz,arrow},i)=>{
    const mid=new T.Vector3()
    for(let j=0;j<4;j++)mid.add(new T.Vector3().fromBufferAttribute(front.position,4*i+j))
    if(mid.multiplyScalar(.25).distanceTo(new T.Vector3(x,y,z))>.00004)report.errors.push('출구판 위치 '+i)
    if(Math.abs(fx-front.normal.getX(4*i))+Math.abs(fz-front.normal.getZ(4*i))>.002)report.errors.push('출구판 방향 '+i)
    if((front.uv.getX(4*i)<.5)!==(arrow==='left'))report.errors.push('출구판 화살표 '+i)
   })
  }
  report.pass=!report.errors.length
  q.errors.push(...report.errors);q.pass=q.pass&&report.pass
 }
 return {fit,validate,card}
})()
