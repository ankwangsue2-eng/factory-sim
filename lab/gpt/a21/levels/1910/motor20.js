// Cars25 display bodies and wheels. Constructor and resources belong to this parking view.
async function launch20(){
 const sim=trips20(roads20),raw=Uint8Array.from(atob(carsZip20),c=>c.charCodeAt(0))
 const bytes=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const v=new DataView(bytes),specs=[],live=new Map(),pool=new Map()
 const shadowGeo=new T.PlaneGeometry(1,1),sm=new T.MeshBasicMaterial({color:0x17191c,transparent:true,opacity:.48,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const lampGeo=new T.BoxGeometry(1,1,1)
 const lamps=[0xb02918,0xff4332,0xffbf46,0xfff7db].map(color=>new T.MeshBasicMaterial({color}))
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.13,side:T.DoubleSide})
 let offset=0
 for(const [name,nodes]of carsIndex20){
  let pieces=[],tire=[],limits=[0,0,0]
  for(const [name,xyz,parts]of nodes){
   const wheel=name.includes('Wheel'),mats=[]
   for(const [type,num,L]of parts){
    const points=[],colors=[],idx=[]
    for(let j=0;j<num*3;j++){const p=v.getInt16(offset,true)*.001;offset+=2;points.push(p+(wheel?0:xyz[j%3]));limits[j%3]=Math.max(limits[j%3],Math.abs(p+xyz[j%3]))}
    for(let j=0;j<num*3;j++){const c=v.getUint8(offset++)/255;colors.push(c)}
    for(let j=0;j<L;j++){idx.push(v.getUint16(offset,true));offset+=2}
    ;(wheel?mats:pieces).push([points,colors,idx,type])
   }
   if(wheel)tire.push([xyz,mats])
  }
  specs.push({name,pieces,tire,limits})
 }
 function mesh(pieces){
  const geo=new T.BufferGeometry(),p=[],c=[],idx=[]
  for(let [points,cols,ix]of pieces){let n=p.length/3;for(const a of ix)idx.push(n+a);p.push(...points);c.push(...cols)}
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return new T.Mesh(geo,mat)
 }
 function build(j){
  const model=specs[j],root=new T.Group(),[w,h,l]=model.limits
  const scale=Math.min(1,2.56/l,1.085/w)
  root.name='Cars25 '+model.name;root.scale.setScalar(scale)
  const body=mesh(model.pieces);root.add(body)
  const wheels=[]
  for(let [xyz,pieces]of model.tire){
   const m=mesh(pieces);m.position.set(...xyz);m.rotation.order='YXZ';root.add(m);wheels.push(m)
  }
  const shadow=new T.Mesh(shadowGeo,sm)
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.045;shadow.scale.set(w*1.86,l*1.86,1);root.add(shadow)
  const pair=[]
  for(let sign of [-1,1])for(let side of [-1,1]){
   let m=new T.Mesh(lampGeo,lamps[sign<0?0:3]);m.scale.set(.293,.067,.09)
   m.position.set(side*w*.596,h*(sign<0?.474:.405),sign*(l-.097));root.add(m)
   pair.push(m)
  }

  return {root,wheels,pair}
 }
 // One dynamic batch for moving bodies, wheels and lamps, with a separate contact pass.
 const batchGeo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*50000),3),norm=new T.BufferAttribute(new Float32Array(3*50000),3)
 const col=new T.BufferAttribute(new Float32Array(3*50000),3),index=new T.BufferAttribute(new Uint16Array(16*7200),1)
 for(let a of [pos,norm,col,index])a.setUsage(T.DynamicDrawUsage)
 batchGeo.setAttribute('position',pos);batchGeo.setAttribute('normal',norm);batchGeo.setAttribute('color',col);batchGeo.setIndex(index)
 const combined=new T.Mesh(batchGeo,mat);combined.frustumCulled=false;combined.name='Cars25 • road'
 const contacts=new T.InstancedMesh(shadowGeo,sm,16);contacts.frustumCulled=false;contacts.count=0
 D.add(combined,contacts)
 let vertex=0,idx=0
 const normal=new T.Matrix3()
 function batch(m){
  m.root.updateMatrixWorld(true)
  for(let mesh of m.root.children){
   if(mesh.geometry===shadowGeo){contacts.setMatrixAt(contacts.count++,mesh.matrixWorld);continue}
   const e=mesh.matrixWorld.elements,attr=mesh.geometry.attributes,n=attr.position.count,xyz=attr.position.array,nn=attr.normal.array,rgb=attr.color?.array,ink=mesh.material.color
   if(vertex+n>pos.count)throw Error('Cars25 vertex limit')
   const N=normal.getNormalMatrix(mesh.matrixWorld).elements
   for(let j=0,i=0;j<n;j++,i+=3){
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2],u=nn[i],v=nn[i+1],w=nn[i+2]
    pos.setXYZ(vertex+j,x*e[0]+y*e[4]+z*e[8]+e[12],x*e[1]+y*e[5]+z*e[9]+e[13],x*e[2]+y*e[6]+z*e[10]+e[14])
    norm.setXYZ(vertex+j,u*N[0]+v*N[3]+w*N[6],u*N[1]+v*N[4]+w*N[7],u*N[2]+v*N[5]+w*N[8])
    if(rgb)col.setXYZ(vertex+j,rgb[i],rgb[i+1],rgb[i+2]);else col.setXYZ(vertex+j,2*ink.r,2*ink.g,2*ink.b)
   }
   const list=mesh.geometry.index.array
   for(let j=0;j<list.length;j++)index.array[idx++]=vertex+list[j]
   vertex+=n
  }
 }
 function commit(){
  for(let a of [pos,norm,col,index]){
   a.updateRange.offset=0;a.updateRange.count=a===index?idx:vertex*3
   if(a.updateRange.count)a.needsUpdate=true
  }
  batchGeo.setDrawRange(0,idx);combined.visible=idx>0
  if(contacts.count)contacts.instanceMatrix.needsUpdate=true
 }
 const cut=new T.Sphere(new T.Vector3(),3.42)
 const api={sim,models:specs.map(q=>q.name),count:0,vehicles:[],time:0,
  step(t,show){
   api.time=t;api.vehicles=show?sim.active(t+61).filter(q=>sim.here(q,LEVEL)):[]
   api.count=api.vehicles.length
   for(let m of pool.values())m.root.visible=false
   vertex=idx=contacts.count=0
   for(const a of api.vehicles){
    const k=(a.id&63)*2,cmd=globalThis.Life20?.adapter.setDrive(a.id,a.v,a.steer)
    if(cmd){a.steer=cmd[k+1];a.v=cmd[k]}
    const y=a.y-plan.y
    cut.center.set(a.x,y+.81,a.z)
    if(!frustum.intersectsSphere(cut))continue
    let m=pool.get(a.model)
    if(!m){m=build(a.model);pool.set(a.model,m)}
    const {root,wheels,pair}=m;root.visible=true
    root.position.set(a.x,y+.056,a.z);root.rotation.set(a.pitch,a.yaw,0,'YXZ')
    for(const w of wheels){w.rotation.y=w.position.z>0?a.steer:0;w.rotation.x=a.s/Math.max(.20,w.position.y)*(a.reverse?-1:1)}
    for(let j=0;j<4;j++){
     const blink=(a.waiting&&a.k<8||(a.steer*(j%2?1:-1)>.15))&&t%1<.47
     pair[j].material=lamps[blink?2:j>=2||a.reverse?3:a.brake?1:0]
    }
    batch(m)
   }
   commit()
  },
  release(){for(const m of pool.values())m.root.traverse(q=>q.geometry?.dispose());for(const q of lamps)q.dispose();pool.clear();live.clear();specs.length=0}
 }
 return api
}
