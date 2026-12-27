// R6 has no fixed spectators on the plot. Walkers use the continuous R4 skin.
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
// Tires, mirrors, paint and contact layers thin out together over the last 20 m of the avenue.
function clipAtBoard(m){
 if(m===carFinish||m.userData.clipped)return
 m.userData.clipped=true
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying float roadAbscissa;\n'+sh.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){roadAbscissa=(modelMatrix*instanceMatrix*vec4(position,1.)).x;')
  sh.fragmentShader='varying float roadAbscissa;\n'+sh.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){if(min(roadAbscissa-190.,425.-roadAbscissa)/20.<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;')
 }
 m.needsUpdate=true
}
function flush(){
 for(const q of batches.values()){
  const n=q.n
  if(!n&&!q.o)continue
  if(!q.o){
   clipAtBoard(q.m)
   const o=q.o=new T.InstancedMesh(q.g,q.m,Math.max(1024,n+200))
   o.frustumCulled=false;o.receiveShadow=o.castShadow=false
   o.name='motion · '+q.layer
   scene.add(o)
  }
  let o=q.o
  if(o.instanceMatrix.count<n)throw Error('Actor instance capacity')
  o.geometry=size>35?(reductions.get(q.g)||q.g):q.g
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
 if(crowd.list.length)throw Error('Unexpected fixed actors')
 rigI=rigN=0;scene=D;floorY=0;stillPose=false
}
function visibleAt(x,z,y,r){
 sphere.center.set(x,y,z);sphere.radius=r;return frustum.intersectsSphere(sphere)
}
let restingMask=-1
function drawWalkers(overview){
 if(globalThis.Model21&&globalThis.Model21.live21){cast.visible=false;restingMask=-1;rigN=rigI=0;return}
 // At pedestrian red all 24 walkers stand at the kerb after their turn.
 // Reuse the exact geometry and instance prefix only while both the pose
 // and the set seen by the camera remain unchanged.
 let mask=0
 for(let i=0;i<traffic.walkers.length;i++){
  const p=traffic.walkers[i]
  if(visibleAt(p.x,p.z,.85,1.35))mask|=1<<i
 }
 const rest=overview&&(traffic.phase==='go'||traffic.phase==='amber')
 if(rest&&restingMask===mask){
  for(const q of batches.values())q.n=q.walkers||0
  return
 }
 restingMask=rest?mask:-1
 rigN=rigI=0
 for(const [i,p] of traffic.walkers.entries()){
  if(!(mask&(1<<i)))continue
  floorY=p.y;stillPose=!p.speed
  const start=rigN
  person(p.x,p.z,p.yaw??(p.dir>0?0:pi),i+1,stillPose?.5:p.dist/strideSpeed+(i*.381966)%1,0,overview)
  footLevel.array.fill(p.y,start,rigN)
 }
 if(rest)for(const q of batches.values())q.walkers=q.n
 stillPose=false;floorY=0
 cast.visible=rigI>0
 pushRig()
 footLevel.updateRange.count=rigN
}
// The avenue has straight lanes. Rigid components keep their rotation.
// A wheel's local X spindle is world -dir * Z after the quarter turn.
const prefabs=[[],[]]
function driveCar(v,i,overview){
 const list=prefabs[+overview]
 let model=list[i]
 if(!model){
  for(const q of batches.values())q.startCar=q.n
  car(0,v.z,v.dir*H,i,0,overview)
  model=list[i]=[]
  for(const q of batches.values()){
   const start=q.startCar||0
   for(let k=start;k<q.n;k++)model.push({q,m:q.ms[k].clone(),col:q.cs[k]})
   q.n=start
  }
 }
 const a=-v.dir*(v.dist/.327),c=cos(a),s=sin(a)
 for(let k=0;k<model.length;k++){
  const {q,m,col}=model[k],n=q.n++
  const M=q.ms[n]??=new T.Matrix4()
  M.copy(m)
  const e=M.elements
  e[12]+=v.x
  if(q.m===wheelFinish)for(let j=0;j<12;j+=4){
   const u=e[j],w=e[j+1];e[j]=c*u-s*w;e[j+1]=s*u+c*w
  }
  q.cs[n]=col
 }
}
function checkFleet(){
 // Compare cached transforms against a fresh build, including rolling tyres.
 let count=0,maxError=0
 for(const overview of [false,true])for(const [i,v] of traffic.cars.entries()){
  const sample={...v,dist:i*10.48+.54}
  car(sample.x,sample.z,sample.dir*H,i,sample.dist,overview)
  for(const q of batches.values()){q.control=q.n}
  driveCar(sample,i,overview)
  for(const q of batches.values()){
   if(q.n!==2*q.control)throw Error('Car components')
   for(let j=0;j<q.control;j++){
    const a=q.ms[j].elements,b=q.ms[j+q.control].elements
    for(let k=0;k<16;k++)maxError=Math.max(maxError,Math.abs(a[k]-b[k]))
    count++
   }
   q.n=0
  }
 }
 if(!(maxError<1e-8))throw Error('Car transform '+maxError)
 return {count,maxError}
}

function drawActors(){
 // Under 9 pixels per metre, the sub-pixel trim and redundant body loops
 // can be dropped. Keep the same poses, wheels, shadows and signal logic.
 const overview=phone&&size>Math.max(140,el.height/9)
 // Even at full phone DPR, 1.75 m is <60 drawing pixels beyond this
 // range. Retain the full near rig as the viewer approaches the kerb.
 drawWalkers(overview||(phone&&size>Math.max(40,el.height/34)))
 cast.material.uniforms.offset.value.set(keyD.position.x/keyD.position.y,keyD.position.z/keyD.position.y)
 cast.material.uniforms.amount.value=.39-.17*state.light
 for(const [i,v] of traffic.cars.entries()){
  if(v.x<190||v.x>425||!visibleAt(v.x,v.z,1,3.5))continue
  driveCar(v,i,overview)
 }
 flush()
}
