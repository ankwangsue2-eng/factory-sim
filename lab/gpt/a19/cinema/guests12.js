// A few of the cinema's original visitors. Resolve every pose against a real
// chair or beanbag. The coordinates below only select a seat, never create one.
function guests12(C,{exterior=false,floor=4}={}){
 const T=C.THREE, root=new T.Group(), guests=C.guests12=[]
 root.name='마당과 카페의 손님'
 C.layer('roof');C.add(root,true)
 const lounge=(C.cafeSeats||[]).filter(s=>s.floor===floor)
 const yard=(C.yardSeats||[]).filter(s=>s.type==='빈백')
 const lawn=[[33.8,19.1],[46.2,19.1],[36.8,24.4],[43.2,24.4],[34.9,29],[45.1,29],[38.1,18],[41.9,18]]
 const targets={
  4:[[43.31,48.54],[42.71,49.74],[55.33,47.18],[54.73,48.38],[35.65,39.08]],
  5:[[37,49],[38.44,49],[37,53],[38.44,53],[23.64,47.99],[52.34,48.02],[27.48,41.51],[42.73,43.24]],
  6:[[37.6,51.86],[42.9,50.66],[42.17,54.15],[44.46,54.8],[54.62,43.27],[52.08,50.67],[37.27,45.20],[42.73,45.20]],
  7:[[36.3,53.6],[38.52,54.81],[42.17,55.41],[42.17,57.56],[54.3,57.5],[56.7,57.5],[36,42.5],[44,42.5]]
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
  const off=!camera||(overhead&&(span>36||floor!==4))
  if(!off){
   C.scene.updateWorldMatrix(true,false)
   for(const a of guests){
    if(overhead)continue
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
