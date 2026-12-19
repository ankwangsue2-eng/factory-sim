let valetFleet14=null
const assembleFleet18=()=>LEVEL==='B2'?(()=>{
 const kit=makeValet14(T),{fleet}=kit,spaces=new Map(fleet.map(c=>[c.bay,c]))
 const group=new T.Group();group.name='B2.valet17';S.add(group)
 // A single soft shadow material per car in the same transform as its wheels.
 function contact(c){
  let p=[],uv=[],ii=[]
  const patch=(x,z,w,d,y)=>{
   const k=p.length/3
   for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
    p.push(x+(u-.5)*w,y,z+(v-.5)*d);uv.push(u,v)
   }
   ii.push(k,k+1,k+2,k+2,k+3,k)
  }
  for(const [x,y,z,r] of c.spec.wheels)patch(x,z,r*2.6,r*3.1,.026)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ii)
  const soft=new T.Mesh(flat,underCar);soft.rotation.x=-Math.PI/2;soft.position.y=.023;soft.scale.set(c.radius*3.12,c.L*2.69,1)
  c.node.add(soft,new T.Mesh(g,shadow))
 }
 function park(c,x,z,r){
  const node=c.node=new T.Group()
  node.name=c.bay+' '+c.name;node.position.set(x,0,z);node.rotation.y=r;node.updateMatrix()
  node.matrixAutoUpdate=false;group.add(node);contact(c)
 }
 function fetchLOD(c,lod){
   if(c.levels[lod])return c.levels[lod]
   const a=c.levels[lod]=kit.meshes(c,lod)
   for(const m of a){m.visible=false;c.node.add(m)}
   return a
 }
 let guard,api,now=0
 function wake(c){
  c.awake=now+1.25
  if(c.node.parent!==D){D.add(c.node);dirty=true}
 }
 function moved(c){
  c.sphere.center.copy(c.node.position).setY(c.H*.5)
  if(!c.node.visible)dirty=true
  B5Guide.updateValet()
 }
 async function finish(){
   kit.common.ceilingLight.value=carFinish.uniforms.overhead.value
   const fixed=makeObstacles17(SPEC,plan,dims,parked,fleet,MARKS)
   guard=makeSafety17(T,fleet,()=>fixed.concat(B5Guide.rolling().map(([x,z,yaw])=>({x,z,yaw,width:2.13,length:4.4}))))
   for(const c of fleet){
    if(!c.node)throw Error('발렛 칸 없음 '+c.bay)
    c.levels=[];c.lod=2
    await kit.prepare(c)
    c.sphere=new T.Sphere(c.node.position.clone().setY(c.H/2),Math.hypot(c.radius,c.L,c.H/2)+.55)
    c.rig=kit.rig(c,guard,wake,moved)
    for(let o of fetchLOD(c,2))o.visible=true
    if(boot.mobile||c.id%2)await boot.frame()
   }
   api={cars:fleet.map(c=>c.rig),get:bay=>spaces.get(bay)?.rig,inspect,
     focus(bay){const c=spaces.get(bay);if(c)globalThis.dispatchEvent(new CustomEvent('focusValet17',{detail:bay}))}}
   globalThis.Valet17=api
 }
 function tick(t){
  now=t
  for(const c of fleet){
   if(c.node.parent!==D)continue
   c.rig.tick(t)
   if(c.awake>=now)continue
   const q=c.rig.state().lights
   if(q.left||q.right||q.hazard)continue
   group.add(c.node);dirty=true
  }
 }
 function dispose(){
  if(globalThis.Valet17===api)globalThis.Valet17=null
  for(const c of fleet)c.rig?.dispose()
 }
 function select(span,hide,frustum){
  let triangles=0
  const visible=fleet.filter(c=>c.node.visible=!hide&&(!frustum||frustum.intersectsSphere(c.sphere)))
  const score=c=>{
   const p=c.sphere.center,f=frustum&&frustum.planes
   if(f&&f.length>=4){
    const dx=f[0].distanceToPoint(p)-f[1].distanceToPoint(p)
    const dy=f[2].distanceToPoint(p)-f[3].distanceToPoint(p)
    return dx*dx+dy*dy
   }
   return p.distanceToSquared(target)
  }
  const close=span<12||span<22&&span*innerWidth/innerHeight<9.3
  if(close)visible.sort((a,b)=>score(a)-score(b))
  visible.forEach((c,i)=>{
   const lod=span>=29?(c.rig?.canDrive()?2:1):(close&&i<2?0:1)
   if(c.lod!==lod){
    for(let obj of c.levels[c.lod])obj.visible=false
    for(let obj of fetchLOD(c,lod))obj.visible=true
    c.lod=lod
   }
   triangles+=c.tris[lod]
  })
  return {visible:visible.length,triangles,near:!hide&&close}
 }
 function inspect(){
   return fleet.map(c=>({bay:c.bay,name:c.name,paint:c.finish,position:c.node.position.toArray(),
   yaw:c.node.rotation.y,near:c.tris[0],mid:c.tris[1],far:c.tris[2],visible:c.node.visible,
   detail:c.node.visible&&c.lod===0,lod:c.lod,capabilities:c.rig?.capabilities}))
 }
 return {spaces,park,finish,select,inspect,tick,dispose,matrices:()=>fleet.map(c=>c.node.matrix),
  find:(x,z)=>fleet.find(c=>abs(c.node.position.x-x)<.002&&abs(c.node.position.z-z)<.002)}
})():null
