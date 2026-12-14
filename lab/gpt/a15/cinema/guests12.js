// A few of the cinema's original visitors. Resolve every pose against a real
// chair or beanbag. The coordinates below only select a seat, never create one.
function guests12(C,{exterior=false,floor=4}={}){
 const T=C.THREE, root=new T.Group(), guests=C.guests12=[]
 root.name='마당과 카페의 손님'
 C.layer('roof');C.add(root,true)
 const lounge=(C.cafeSeats||[]).filter(s=>s.floor===floor)
 const yard=(C.yardSeats||[]).filter(s=>s.type==='빈백')
 const lawn=[[27.9,19.1],[31,21.6],[36.8,24.4],[39.4,25.6],[29.4,29],[41,31],[26.4,25],[38.4,18]]
 const targets={
  4:[[32.35,46.78],[33.31,45.78],[36.84,48.83],[40.63,48.44],[38,39.1]],
  5:[[31.50,53.29],[34.5,51.70],[37.42,50.39],[37.9,55.9],[26.19,48.9],[35.1,45.04],[27.48,41.66],[42.43,43.18]],
  6:[[37.67,51.43],[36.65,51.43],[42.56,50.15],[42.7,55.5],[32.9,50.15],[35.01,54.29],[28.54,45.66],[41.43,47.18]],
  7:[[33.75,54.50],[35.58,52.83],[38.86,54.5],[41.02,52.8],[44.9,55.3],[26.12,54.05],[31.46,49.66],[43.14,51.18]]
 }
 const roster=[
  [5,0x984535,0xe4c8a0,0x3b2724,-.13],
  [4,0x37495a,0xcab39a,0x211f21,.23],
  [7,0xc9ab88,0x43554e,0x432d21,.20],
  [6,0x4b6256,0xb7a684,0x726a5f,-.16],
  [5,0x607584,0xe3d1b2,0x251b1b,.04],
  [7,0xac6e4d,0xede5cc,0x311d1a,-.21],
  [4,0x91644b,0xd3b98b,0x40251d,.12],
  [6,0x494058,0xc88767,0x685244,-.08]
 ]
 function book(x,y,lawnSeat,pool=lawnSeat?yard:lounge){
  let pick,dist=Infinity
  for(const s of pool){
   const d=Math.hypot(x-s.x,y-s.y)
   if(d>=dist||guests.some(a=>Math.hypot(a.seat.x-s.x,a.seat.y-s.y)<.94))continue
   pick=s;dist=d
  }
  if(!pick)return
  const n=guests.length
  const [id,,,,look]=roster[(n+(exterior?1:floor-4))%roster.length]
  const [,coat,scarf,hair]=roster[(n+(exterior?4:3*(floor-4)))%roster.length]
  // makePerson faces local +Z. Café headings are measured from east.
  const yaw=lawnSeat?pick.yaw-Math.PI:pick.heading+Math.PI/2
  guests.push({seat:pick,lawnSeat,yaw,id,coat,scarf,hair,look,index:guests.length,
   center:new T.Vector3(pick.x,pick.h+.42,-pick.y),visible:false})
 }
 if(!exterior)for(const [x,y] of targets[floor]||[])book(x,y,false)
 if(exterior||floor===4)for(const [x,y] of exterior?lawn:lawn.slice(2,5))book(x,y,true)
 // Two actual gallery benches. Reuse the seated rig and the same index buffer.
 if(exterior||floor===4)for(const i of [1,2]){
  const bench=C.gallerySeats13?.[i]
  if(bench)book(bench.x,bench.y,false,[bench])
 }
 const stats=C.guestMetrics={placed:guests.length,visible:0,triangles:0}
 // Bake the seated rig once. The visible figures share one index buffer,
 // one opaque material and one draw; off-camera poses cost no skinning.
 const positions=[],colors=[],heads=[],indices=[],clock={value:0}
 const p=new T.Vector3(),axis=new T.Vector3(0,1,0)
 for(const a of guests){
  const {seat:s,id,coat,hair,scarf,look,yaw,lawnSeat,index}=a
  const person=makePerson(T,{id,coat,hair,scarf,scale:.961,shadow:false,castShadow:false})
  person.setPose({seated:true,time:index*1.17,look:lawnSeat?.05:look,hold:false})
  person.updateMatrixWorld(true)
  const skin=person.children[0],g=skin.geometry,bones=skin.skeleton.bones
  const attrs=g.attributes,first=positions.length/3,skip=new Set()
  const scale=person.scale.x,offset=s.h-.475,bar=s.type==='bar'
  const lift=bar?0:lawnSeat?.235:Math.max(0,.494-(s.h-(17+(floor-4)*4.5)))
  const head=bones.find(b=>b.name==='head').position.clone().multiplyScalar(scale)
  head.z+=.035;head.applyAxisAngle(axis,yaw)
  const keepParcel=id===5||lawnSeat&&id===4
  for(let j=0;j<attrs.position.count;j++){
   const bone=bones[attrs.skinIndex.getX(j)],name=bone.name
   p.fromBufferAttribute(attrs.position,j)
   // Remove the gift, shopping sack or popcorn when the hands rest on
   // the café table. A phone and the outdoor movie snacks stay in hand.
   if(name==='parcel'&&!keepParcel||id===6&&name==='grip-1'&&p.length()>.063)skip.add(j)
   p.applyMatrix4(bone.matrix).multiplyScalar(scale)
   if(!lawnSeat){
    const arm=/^(wrist|grip|parcel)/.test(name)
    if(arm){
     const k=name.startsWith('wrist')?Math.min(1,Math.max(0,(p.z-.14)*5)):1
     p.y+=k*(id===5?.11:bar?.14:.121)
     if(!keepParcel)p.z-=k*.049
    }
   }
   // Keep the hips on the cushion and the feet on the deck. Low beanbags
   // need the lower legs stretched forwards, unlike a bar stool.
   const foot=Math.max(0,Math.min(1,(.51-p.y)/.394))
   p.y+=lift*foot
   if(lawnSeat)p.z+=.284*foot
   p.z+=.035
   p.applyAxisAngle(axis,yaw)
   positions.push(s.x+p.x,offset+p.y,-s.y+p.z)
   colors.push(attrs.color.getX(j),attrs.color.getY(j),attrs.color.getZ(j))
   heads.push(s.x+head.x,-s.y+head.z,name==='head'?index+1:0)
  }
  a.start=indices.length
  for(let j=0;j<g.index.count;j+=3){
   const u=g.index.array[j],v=g.index.array[j+1],w=g.index.array[j+2]
   if(!skip.has(u)&&!skip.has(v)&&!skip.has(w))indices.push(first+u,first+v,first+w)
  }
  a.end=indices.length
  person.dispose()
 }
 const geo=new T.BufferGeometry(),mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x090807,shininess:19})
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('guestHead',new T.Float32BufferAttribute(heads,3))
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
 const saved=geo.index.array.slice()
 geo.index.setUsage(T.DynamicDrawUsage);geo.setDrawRange(0,0)
 mat.customProgramCacheKey=()=> 'seated-guests-12'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.guestClock=clock
  shader.vertexShader='attribute vec3 guestHead; uniform float guestClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',
   'if(guestHead.z>.5){',
   ' float a=.057*sin(.93*guestClock+guestHead.z*4.27);',
   ' transformed.xz=guestHead.xy+mat2(cos(a),-sin(a),sin(a),cos(a))*(transformed.xz-guestHead.xy);',
   '}'].join('\n'))
 }
 const batch=new T.Mesh(geo,mat);batch.name='착석 손님';batch.receiveShadow=true;root.add(batch)
 const visible=[],world=new T.Vector3(),projected=new T.Vector3()
 let prior=-1
 C.guestView=(camera,span,t=0)=>{
  clock.value=t
  visible.length=0
  const overhead=camera?.isOrthographicCamera&&span>28
  const off=Number.isFinite(C.cutHeight)||!camera||(overhead&&(span>36||floor!==4))
  if(!off){
   C.scene.updateWorldMatrix(true,false)
   for(const a of guests){
    if(overhead&&a.seat.type!=='회랑 벤치')continue
    world.copy(a.center).applyMatrix4(C.scene.matrixWorld)
    projected.copy(world).project(camera)
    const {x,y,z}=projected
    if(z< -1||z>1||Math.abs(x)>1.075||Math.abs(y)>1.12)continue
    const d=camera.isPerspectiveCamera?camera.position.distanceTo(world):0
    if(d>31||camera.isPerspectiveCamera&&d<1.47)continue
    a.score=x*x+y*y+.049*d;visible.push(a)
   }
   visible.sort((a,b)=>a.score-b.score)
  }
  let mask=0
  const limit=camera?.isPerspectiveCamera||span<16?4:2
  for(let i=0;i<Math.min(limit,visible.length);i++)mask|=1<<visible[i].index
  if(mask===prior)return
  prior=mask;let count=0
  for(const a of guests){
   a.visible=!!(mask&(1<<a.index))
   if(!a.visible)continue
   geo.index.array.set(saved.subarray(a.start,a.end),count)
   count+=a.end-a.start
  }
  root.visible=!!count;stats.visible=Math.min(limit,visible.length);stats.triangles=count/3
  geo.setDrawRange(0,count)
  if(count)geo.index.needsUpdate=true
 }
 return root
}
