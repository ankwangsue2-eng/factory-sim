// Deform the R4 skin once for the 148 surveyed figures. Moving people share a second live buffer.
const reductions=new Map([[box,new T.BoxGeometry()],[orb,new T.SphereGeometry(.5,7,5)],[cyl,new T.CylinderGeometry(.5,.5,1,7)],[tireMesh,tireSmall]])
carShells.forEach((g,i)=>reductions.set(g,carSmalls[i]))
// A single instanced draw for footprints of moving vehicles, one for pedestrians.
// The pedestrian projection uses exactly the skinned vertices of the active frame.
const footLevel=new T.BufferAttribute(new Float32Array(rigPos.length/3),1).setUsage(T.DynamicDrawUsage)
rigGeo.setAttribute('floorY',footLevel)
const cast=new T.Mesh(rigGeo,new T.ShaderMaterial({
 transparent:true,depthFunc:T.LessDepth,depthWrite:true,side:T.FrontSide,
 uniforms:{offset:{value:new T.Vector2},amount:{value:.38}},
 vertexShader:`attribute float floorY;uniform vec2 offset;
 void main(){vec3 p=position;p.xz-=offset*(p.y-floorY);p.y=floorY+.012;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float amount; void main(){gl_FragColor=vec4(.053,.09,.17,amount);}`
}))
cast.renderOrder=-3;cast.frustumCulled=false;D.add(cast)
// Cut tires, mirrors, paint and contact layers at the same two board edges.
function clipAtBoard(m){
 if(m===carFinish||m.userData.clipped)return
 m.userData.clipped=true
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying float roadAbscissa;\n'+sh.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){roadAbscissa=(modelMatrix*instanceMatrix*vec4(position,1.)).x;')
  sh.fragmentShader='varying float roadAbscissa;\n'+sh.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){if(roadAbscissa<218.||roadAbscissa>397.)discard;')
 }
 m.needsUpdate=true
}
function flush(still=false){
 for(const q of batches.values()){
  const n=q.n
  if(!n&&!q.o)continue
  if(!q.o){
   clipAtBoard(q.m)
   const o=q.o=new T.InstancedMesh(q.g,q.m,still?n:Math.max(1024,n+200))
   o.frustumCulled=false;o.receiveShadow=still&&!q.m.transparent;o.castShadow=false
   o.name=still?'visitors · accessories':'motion · '+q.layer
   scene.add(o)
  }
  let o=q.o
  if(o.instanceMatrix.count<n)throw Error('Actor instance capacity')
  o.geometry=still||size>35?(reductions.get(q.g)||q.g):q.g
  o.count=n;o.visible=!!n
  for(let j=0;j<n;j++){
   o.setMatrixAt(j,q.ms[j])
   let col=q.cs[j]
   o.setColorAt(j,typeof col==='number'?walkColor(col):col)
  }
  if(n){
   o.instanceMatrix.updateRange.count=n*16;o.instanceMatrix.needsUpdate=true
   o.instanceColor.updateRange.count=n*3;o.instanceColor.needsUpdate=true
  }
  q.n=0
 }
}
async function buildVisitors(){
 scene=S;stillPose=true
 for(let [i,v] of crowd.list.entries()){
  if(i%24===23)await boot.frame()
  floorY=v.y
  person(v.x,v.z,v.r,v.id,v.phase)
 }
 pushRig()
 let g=new T.BufferGeometry
 for(let [k,a] of Object.entries(rigGeo.attributes))if(k!=='floorY')g.setAttribute(k,new T.BufferAttribute(a.array.slice(0,rigN*3),3))
 g.setIndex(new T.BufferAttribute(rigIdx.slice(0,rigI),1))
 let m=new T.Mesh(g,rigMesh.material);m.castShadow=true;m.receiveShadow=true;m.name='visitors · 148';S.add(m)
 flush(true);batches.clear()
 rigI=rigN=0;scene=D;floorY=0;stillPose=false
}
function visibleAt(x,z,y,r){
 sphere.center.set(x,y,z);sphere.radius=r;return frustum.intersectsSphere(sphere)
}
function drawActors(){
 rigN=rigI=0
 for(const [i,p] of traffic.walkers.entries()){
  if(!visibleAt(p.x,p.z,.85,1.35))continue
  floorY=p.y;stillPose=!p.speed
  const start=rigN
  person(p.x,p.z,p.yaw??(p.dir>0?0:pi),i+1,stillPose?.5:p.dist/strideSpeed+(i*.381966)%1)
  footLevel.array.fill(p.y,start,rigN)
 }
 stillPose=false;floorY=0
 cast.visible=rigI>0
 cast.material.uniforms.offset.value.set(keyD.position.x/keyD.position.y,keyD.position.z/keyD.position.y)
 cast.material.uniforms.amount.value=.39-.17*state.light
 pushRig()
 footLevel.updateRange.count=rigN
 for(const [i,v] of traffic.cars.entries()){
  if(v.x<214||v.x>401||!visibleAt(v.x,v.z,1,3.5))continue
  car(v.x,v.z,v.dir*H,i,v.dist)
 }
 flush()
}
