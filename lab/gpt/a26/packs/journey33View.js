/* Journey-only drawing. Shared Cars25/Cars26 geometry, Work27 city bus, and
   the same Staff6 skeleton as the department store. No image impostors. */
;(function(G){
'use strict'
if(!G.document||new URLSearchParams(location.search).get('people')!=='1')return
const {min,max,abs,PI,sin,cos,hypot}=Math
G.Journey33View=async function(A,T){
 const J=A.journey,C=G.Cars26
 await C.load()
 for(const id of [0,4,9])await C.near33(id)
 const scene=new T.Scene(),fleet=C.stage({S:scene,D:scene,outside:true,detail33:true})
 const work=await C.work27(),bus=work.models.bus
 const bones=new Float32Array(12*16*60),boneTex=work.data(bones,4,60*12),M=new T.Matrix4(),U=new T.Matrix4(),V=new T.Matrix4()
 Object.assign(fleet.mat.uniforms,{workSheet:{value:work.sheet},workColour:{value:work.colour},workBones:{value:boneTex}})
 // Full near meshes already contain four wheel centres. Only the street
 // atlas built from one wheel should replicate that wheel to the other axles.
 fleet.mat.vertexShader=fleet.mat.vertexShader.replace('if(lv==0&&part>1&&part<5){','if(false){')
 fleet.mat.defines.STREET26=1
 const bags=new T.Scene(),bagList=[],gold=new T.MeshBasicMaterial({color:0xd0ae74}),cream=new T.MeshBasicMaterial({color:0xe7cd9b,side:T.DoubleSide}),ink=new T.MeshBasicMaterial({color:0x0f4136}),box=new T.BoxGeometry(1,1,1)
 function parcel(){
  const bag=new T.Group(),make=(m,w,h,d,x,y,z)=>{const q=new T.Mesh(box,m);q.scale.set(w,h,d);q.position.set(x,y,z);bag.add(q)}
  make(ink.clone(),.141,.302,.374,0,-.271,0)
  for(let x of [-1,1]){
   const curve=new T.CatmullRomCurve3([[0,-.14,-.104],[0,-.02,-.055],[0,0,0],[0,-.02,.055],[0,-.14,.104]].map(([i,y,z])=>new T.Vector3(x*.04,y,z)))
   bag.add(new T.Mesh(new T.TubeGeometry(curve,14,.0065,6,false),cream))
   make(gold,.005,.013,.375,.071*x,-.149,0)
   for(let a of [-1,1]){
    const s=new T.Mesh(box,gold);s.scale.set(.006,.098,.013);s.position.set(.073*x,-.26,a*.022);s.rotation.x=a*.42;bag.add(s)
   }
  }
  bags.add(bag);return bag
 }
 const fr=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),8)
 function renderBus(q){
  const l=fleet.live,j=l.k,slot=452+j
  if(slot>511)throw Error('bus slots')
  const lod=bus.levels[0]
  for(let i=0;i<12;i++)M.identity().toArray(bones,(j*12+i)*16)
  for(let i=0;i<bus.parts.length;i++){
   const [name,x,y,z,axis,deg,move,out]=bus.parts[i],u=name.startsWith('door_')?q.door:0
   if(move){const a=out?min(1,u/out):u,b=out?max(0,(u-out)/(1-out)):u;M.makeTranslation(move[0]*a,move[1]*u,move[2]*b)}
   else{const a=name.startsWith('roll_')?q.dist/.48:deg*u*PI/180
    M.makeTranslation(x,y,z).multiply(U['makeRotation'+(name.startsWith('roll_')?'X':axis)](a)).multiply(V.makeTranslation(-x,-y,-z))}
   M.toArray(bones,(j*12+i+1)*16)
  }
  fleet.stream.rec.set([q.x,q.lift+.012,q.z,q.yaw,0,0,q.dist/.48,25,.09,.34,.51,A.state().sky||G.Weather35?.now().wet?3:0,0,0,0,0,0,bus.size[0],bus.size[1],0],slot*20)
  for(let i=0;i<lod.length;i+=2)l.bit.setXYZW(l.n++,lod[i],slot,lod[i+1],4)
  l.idx.setX(l.k++,slot);boneTex.needsUpdate=true
 }
 function vehicles(k,R,camera,t){
  if(C.day38)return // 차는 모두 Cars26·Street26 이 그림. 여정 손님은 걸어서 드나듦
  if(k!=='OUT'&&!/^B[2345]$/.test(k))return
  fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const coaches=[],seen=new Set()
  for(const c of J.cars){
   if(G.Identity36?.current?.claimed(c))continue /* identity36 */
   const q=J.carAt(c,t);if(q?.k!==k)continue
   sphere.center.set(q.x,q.lift+.9,q.z)
   if(!fr.intersectsSphere(sphere))continue
   if(c.key==='bus'){coaches.push(q);continue}
   let v=fleet.cars.get(c.id)
   if(!v)v=fleet.add({id:c.id,type:q.type,paint:q.paint,x:q.x,z:q.z,y:q.lift,yaw:q.yaw,live:true})
   seen.add(c.id)
   Object.assign(v,{x:q.x,z:q.z,y:q.lift+.012,yaw:q.yaw,trunk:q.trunk,roll:q.dist/.327,pitch:0,steer:0,
    lamp:(k!=='OUT'||A.state().sky||G.Weather35?.now().wet&&!q.parked?3:0)|(q.act==='park'?8:0)|(q.act==='queue'?4:0)|(c.public==='taxi'?64:0)})
   const privateBay=!c.public&&c.floor!=='B2'
   v.doors[0]=privateBay?0:q.door;v.doors[1]=privateBay?q.door:0
   v.doors[2]=c.public==='taxi'?q.door:0
   v.doors[3]=privateBay&&J.groups[c.group-1].members.length>1?q.door:0
   fleet.write(v)
  }
  for(let id of fleet.cars.keys())if(!seen.has(id))fleet.remove(id)
  fleet.own.day.value=A.state().sky===2?.26:A.state().sky===1?.67:1
  fr.center26=camera.position;fleet.select(14,fr)
  for(let q of coaches)renderBus(q)
  fleet.stream.flush()
  if(fleet.live.n>=fleet.live.cap)throw Error('car geometry overflow')
  if(fleet.live.n)R.render(scene,camera)
  A.lastCars={floor:k,drawn:seen.size+coaches.length,ids:[...seen],buses:coaches.length,detail:0}
 }
 function held(draw,batch,R,camera,t,h){
  const b=batch.matrices
  let n=0
  for(let i=0;i<draw.length;i++){
   const a=draw[i],q=a.trip33
   if(!q?.bag)continue
   for(const [b36,v36] of (q.bags36||[null]).entries()){
   const obj=bagList[n]??=parcel();n++;obj.children[0].material.color.setHex(v36?.color??0x0f4136)
   const j=i*288+11*12
   const palm=i*288+16*12
   if(q.act!=='load'&&q.act!=='eat'&&Math.abs(b[palm+3]-q.x)<1.2&&Math.abs(b[palm+11]-q.z)<1.2)obj.position.set(b[palm+3],b[palm+7],b[palm+11])
   else obj.position.set(b[j+3]-.04*cos(q.yaw),b[j+7]-.044,b[j+11]+.04*sin(q.yaw))
   if(q.act==='eat'){
    const u=min(1,min(q.u,1-q.u)*18)
    obj.position.lerp(new T.Vector3(q.x+.37*cos(q.yaw),h+.43,q.z-.37*sin(q.yaw)),u)
   }
   if(q.act==='load'){
    const car=J.carAt(q.car,t),u=min(1,max(0,(q.u-.44)/.42))
    if(car){
     obj.position.lerp(new T.Vector3(car.x-1.84*sin(car.yaw),h+car.lift+.87,car.z-1.84*cos(car.yaw)),u)
     obj.position.y+=.18*sin(u*PI)
    }
   }
   if(q.tray33)obj.position.set(q.x+.292*cos(q.yaw),h+.86,q.z-.292*sin(q.yaw))
   obj.position.x+=b36*.145*cos(q.yaw);obj.position.z-=b36*.145*sin(q.yaw)
   obj.rotation.y=q.yaw;obj.visible=true}
  }
  for(let j=n;j<bagList.length;j++)bagList[j].visible=false
  if(n)R.render(bags,camera)
 }
 function collect(k,t,out,camera,C){
  let list=G.Identity36?.current?.collect(k,t)??J.visible(k,t);if(k==='OUT')G.Home38?.street?.correct(list,t);out.push(...list)
  if(k==='B2'){
   for(const c of J.cars)if(c.floor==='B2'){
    const q=J.carAt(c,t);if(!q||q.k!==k)continue
    if(['valetDrop','valetReady','callValet'].includes(q.act))out.push({id:800000+c.group,body:'valet',staff:true,act:'guide',x:q.x+.86,z:q.z-1.56,yaw:0})
   }
  }
  if(k==='1F'||k==='OUT'){
   // 거리에서는 StreetFoot 이 거리 손님과 여정 손님을 함께 보고 정문을 엶
   const doors=k==='1F'?C?.doors:G.Cars26?.day38?G.CINEMA?.street?.doors?.filter(d=>d.id!=='D2'&&d.id!=='D3'):G.CINEMA?.street?.doors
   // D3 and D42 are the street and vestibule leaves of the N1 night
   // passage. Continue sensing across OUT ↔ 1F on the same journey.
   const points=J.sensors('1F',t)
   for(const d of doors||[]){
    if(!['D2','D3','D40','D41','D42'].includes(d.id)||!d.setOpen)continue
    const open=A.state().retail||(['D3','D42'].includes(d.id)&&A.state().nightDoor)
    const distance=points.reduce((m,q)=>min(m,hypot(q.x-d.x,q.y-d.y)),Infinity)
    const first36=t>=630&&t<634&&['D2','D3','D40','D41','D42'].includes(d.id)?min(1,(t-630)*1.6,(634-t)*1.6):0
    const u=open?max(first36,max(0,min(1,(2.32-distance)/.97))):0
    if(abs(d.open-u)>.001){d.setOpen(u);if(k==='OUT')A.redraw?.()}
   }
  }
  if(k==='16F')for(const [id,name] of [['R-IN','16R'],['B-IN','16B'],['C-IN','16C']]){
   const s=A.shop(name,t);C?.deck25?.setDoor?.(id,s.open?1:0)
  }
  A.picking=list.filter(v=>{sphere.center.set(v.x,(A.data.floors[k]?.h||0)+.88+(v.lift||0),v.z);return sphere.center.project(camera).toArray().every(u=>abs(u)<=1)}).map(v=>({id:v.id,x:v.x,y:v.lift+(A.data.floors[k]?.h||0),z:v.z,group:v.group,carId:v.carId,act:v.act,floor:k}))
 }
 G.Follow33={at:(id,m)=>J.follow(id,m),history:id=>J.history(id),get visible(){return A.picking||[]},get featured(){return J.featured},get ledger(){return J.ledger()}}
 return {collect,held,vehicles}
}
})(globalThis)
