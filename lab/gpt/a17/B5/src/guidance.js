// Each level owns its lamps, boards, vehicles and one-way circuit.
// The game explicitly omits individual lamps, sensors and zone signs on B2.
// Parking state comes from actual car model matrices, never a timer or a
// percentage. The clock only advances the trajectories of the cars.
const B5Guide=(()=>{
 const blue='#4D8DFF',green='#3BFF7A',red='#FF3B30'
 const spots=MARKS.stalls,pg=DEPT_PGUIDE
 const base=[],moving=[],binding=new Map()
 const cycle=[],timeline=[],loop=drive.length,axle=1.31,radius=3.32,speed=2.4
 const valet=LEVEL==='B2'
 const cameras={accessible:[283.4,1.85,-24.1,-.82,.51,10.3],standard:[315.5,1.8,LEVEL==='B3'?-31.52:-11.72,2.18,.49,11]}
 if(valet)cameras.accessible=cameras.standard=[344.1,1.8,-23.86,-.82,.51,10.3]
 const phases=[0,.325,.625],ids=[8,3,16]
 const lanes=manoeuvres.map((name,i)=>{
  const q=spots.find(s=>s.num===name),s=i?-1:1
  if(!q||q.face[0]!==-s||q.face[1]!==0||q.type!==(valet?'발렛':i?'':'장애인'))throw Error(LEVEL+' 주차 동선 '+name)
  const origin=drive.sample(i*loop/2)
  const stop=i*loop/2+(q.c[1]-origin[1])*s+radius+axle
  const len=(q.c[0]-origin[0])*s-radius+axle+radius*H
  return {name,c:q.c,start:origin[0],s,stop,len,yaw:i*pi,zone:name[0]}
 })
 let epoch=0,lastTime=0,period=0,hidden=false,st,sensors
 const round=x=>+x.toFixed(4)
 // The rear axle follows a quarter circle then straightens. The body
 // centre is kept 1.31 m ahead of the axle in both directions of travel.
 function parkingPose(a,u){
  const t=Math.min(H,u/radius),extra=Math.max(0,u-radius*H)
  const x=a.start+a.s*(radius*(1-cos(t))-axle*sin(t)+extra)
  const z=a.c[1]+a.s*(radius*(1-sin(t))+axle*cos(t))
  return [x,z,a.yaw-t,a.stop-u]
 }
 function easing(t,d,a){
  return (t<a?.5*t*t/a:t>d-a?d-a-.5*(d-t)*(d-t)/a:t-a*.5)/(d-a)
 }
 // Every event starts and ends at rest. Joining the circuit uses the
 // same pose as the beginning of reversing, so no car teleports.
 for(let i=0;i<lanes.length;i++){
  const park=lanes[i],next=lanes[1-i]
  const lane=(next.stop-park.stop+loop)%loop,enter=park.len/1.64+1.06,hold=8.8
  const wait=.48,leave=enter+hold,road=leave+enter+wait,transit=lane/speed+1.78
  cycle.push({...park,begin:period,enter,leave,road,lane,transit})
  timeline.push({name:park.name,reverse:round(period+enter*.35),parked:round(period+enter+3.1),depart:round(period+leave+enter*.65)})
  period+=road+transit
 }
 function pose(t,k){
  const u=((t+period*phases[k])%period+period)%period
  const a=cycle[+(u>=cycle[1].begin)]
  const s=u-a.begin
  if(s<a.enter)return parkingPose(a,a.len*easing(s,a.enter,1.06))
  if(s<a.leave)return parkingPose(a,a.len)
  if(s<a.road)return parkingPose(a,a.len*(1-easing(Math.min(a.enter,s-a.leave),a.enter,1.06)))
  const dist=a.stop+a.lane*easing(s-a.road,a.transit,1.78)
  return [...drive.sample(dist),dist]
 }
 const near=(p,c)=>Math.hypot(p[0]-c[0],p[1]-c[1])<.3
 function bodyPose(matrix){
  const m=matrix.elements
  return [m[12],m[14],Math.atan2(m[8],m[10])]
 }
 function matrices(collection,stat){
  const list=[]
  for(const q of collection.values())if(q.m===carFinish){
   const n=stat?(q.total??q.n):q.n
   for(let i=0;i<n;i++)list.push(bodyPose(q.ms[i]))
  }
  return list
 }
 function refresh(){
  if(st.dirty){st.smesh.onBeforeRender();epoch++}
 }
 function sync(vis,force){
  // The parked fleet is immutable between camera changes. Only the
  // two manoeuvring spaces can change during ordinary animation.
  if(force||vis===hidden){
   hidden=!vis
   for(const q of st.stalls)pg.park(q.c,vis&&base.some(p=>near(p,q.c)))
  }
  for(const {c} of lanes){
   const full=vis&&moving.some(p=>near(p,c))
   const q=binding.get(c)
   if(q&&q.occ!==full)pg.park(c,full)
  }
  refresh()
 }
 function setup(){
  st=pg._S()
  sensors=game.group.getObjectByName('pguide_sensors')
  if(!st?.smesh||st.F.n!==LEVEL||st.stalls?.length!==spots.length)throw Error(LEVEL+' 전광판·칸 불일치')
  if(valet){
   if(st.mesh||sensors||st.lights.length||st.stalls.some(q=>q.t!=='발렛'))throw Error(LEVEL+' 발렛층 유도 설비 불일치')
  }else if(!st.mesh||!sensors)throw Error(LEVEL+' 유도등·감지기가 없습니다')
  // Both drawings use the same world coordinates as the separate car pass.
  if(st.mesh)D.add(st.mesh)
  D.add(st.smesh)
  base.push(...matrices(batches,true))
  if(valet)base.push(...valetFleet14.matrices().map(bodyPose))
  for(const q of lanes)binding.set(q.c,st.stalls.find(v=>near(v.c,q.c)))
  for(const q of st.signs)if(q.kind==='floor'||(!cameras.zone&&q.zone==='N')){
   cameras[q.kind]=[q.x,q.y,q.z,Math.atan2(q.nx,q.nz)-(q.kind==='zone'?.45:0),.39,q.kind==='zone'?5.2:7.5]
  }
  for(let k=0;k<ids.length;k++)moving.push(pose(0,k))
  sync(true,true)
 }
 function draw(t,show=true){
  lastTime=t
  moving.length=0
  if(show){
   for(let k=0;k<ids.length;k++){
    const [x,z,r,d]=pose(t,k)
    // Keep wheel spin continuous when the last leg meets the first one.
    car(x,z,r,ids[k],d+loop*Math.floor(t/period+phases[k]),boot.mobile&&size>49)
    origin(x,z,r)
    for(let s of [-1,1])for(let j of [-1,1])place(flat,s*.91,.022,1.31*j,.84,1.26,1,0xffffff,0,-H,0,shadow)
    place(flat,0,.02,0,4.12,7.5,1,0xffffff,0,-H,0,shadow)
    origin()
   }
   // Read scaled body transforms before the frustum cull. An off-screen
   // vehicle still occupies its space. Mirrors and wheels don't count.
   moving.push(...matrices(batches,false))
  }
  sync(show,false)
 }
 function inspect(){
  // During startup only the static batch exists. After the first draw,
  // re-read all submitted body matrices instead of trusting sync's cache.
  const submitted=typeof staticBatches!=='undefined'&&staticBatches?raw():null
  const cars=submitted?submitted.moving.map(bodyPose):moving
  const errors=[],vehicles=hidden?[]:(submitted?submitted.parked.map(bodyPose):base).concat(cars)
  if(!hidden&&(vehicles.length!==base.length+ids.length||cars.length!==ids.length))errors.push('차량 본체 수')
  const lights=[],faces=[],zones={},seen=new Set(),nums=new Set()
  const counts={red:0,blue:0,green:0}
  const matrix=new T.Matrix4(),tint=new T.Color()
  let free=0
  const ink=word=>String(word).toUpperCase()
  for(const [i,l] of (valet?st.stalls:st.lights).entries()){
   const q=spots.find(s=>near(l.c,s.c))
   if(!q||seen.has(q.num)){errors.push('칸 연결 '+i);continue}
   seen.add(q.num)
   const actual=vehicles.filter(v=>near(v,q.c)),occ=!!actual.length
   const color=occ?red:q.type==='장애인'?blue:green
   if(actual.length>1)errors.push('중복 주차 '+q.num)
   const zone=q.num.split('-')[0]
   if(!occ){zones[zone]=(zones[zone]||0)+1;free++}
   if(valet){
    if(l.zone!==zone||l.t!=='발렛'||q.type!=='발렛'||l.occ!==occ)errors.push('발렛 칸 점유 '+q.num)
    continue
   }
   st.mesh.getMatrixAt(i,matrix);st.mesh.getColorAt(i,tint)
   const at=[matrix.elements[12],matrix.elements[13],matrix.elements[14]]
   const expected=[q.c[0]+q.face[0]*(q.depth/2-.35),plan.h-.47,q.c[1]+q.face[1]*(q.depth/2-.35)]
   const actualColor='#'+tint.getHexString().toUpperCase()
   const err=Math.hypot(...at.map((v,k)=>v-expected[k]))
   if(err>.001)errors.push('감지기 위치 '+q.num+' '+round(err))
   if(l.q?.zone!==zone||l.q?.occ!==occ||actualColor!==color)errors.push('감지기 색·점유 '+q.num)
   counts[color===blue?'blue':color===red?'red':'green']++
   lights.push({num:q.num,occ,type:q.type,at:at.map(round),color:actualColor})
  }
  if(seen.size!==spots.length)errors.push('주차칸 연결 수')
  if(valet?(!!st.mesh||st.lights.length||!!sensors):(st.mesh.count!==spots.length||!st.mesh.visible||st.mesh.parent!==D))errors.push('유도등 수·표시')
  const nFaces=valet?1:49
  if(st.smesh.parent!==D||!st.smesh.visible||st.signs.length!==nFaces||st.smesh.geometry.attributes.position.count!==6*nFaces)errors.push('전광판 수·표시')
  const {width,height}=st.cv
  if(width>2048||height>2048)errors.push('전광판 캔버스 크기')
  const stats=pg.state()
  if(stats.n!==LEVEL||stats.free!==free||stats.cap!==spots.length||stats.filled!==spots.length-free||(!valet&&stats.filled!==counts.red))errors.push('층 잔여 대수')
  for(const k of ['N','S','E','W'])if((stats.zones[k]||0)!==(zones[k]||0))errors.push('구역 잔여 대수 '+k)
  const checkFace=(sg,i)=>{
   const floor=sg.kind==='floor',left=floor?free:(zones[sg.zone]||0)
   const expected=left?(floor?String(left):'빈자리 '+left):'만차'
   const stamps=sg.ink||[],value=stamps.at(-1)
   const matches=floor?(stamps.length===(valet?3:2)&&stamps[0].text===LEVEL&&!!sg.valet===valet&&
     (!valet||(stamps[1].text==='발렛'&&ink(stamps[1].color)==='#C9AE7C'))):stamps.length===1
   if(!matches||value?.text!==expected||ink(value?.color)!==(left?green:red))errors.push('전광판 글자·색 '+i)
   const ref=PRINT.hangs.find(h=>h.n===(floor?'층남은대수판':'빈자리판')&&Math.hypot(h.x-sg.x,h.y-sg.y,h.z-sg.z)<.001&&abs(h.nx*sg.nx+h.nz*sg.nz)>.999)
   const token=PRINT.hangs.indexOf(ref)+'/'+sg.nx+'/'+sg.nz
   if(!ref||nums.has(token))errors.push('전광판 자리 '+i)
   nums.add(token)
   const p=st.smesh.geometry.attributes.position,uv=st.smesh.geometry.attributes.uv
   const [X,Y,W,K]=sg.slot
   for(let j=0;j<6;j++){
    const k=6*i+j,u=[0,1,1,0,1,0][j],v=[0,0,1,0,1,1][j],dx=(u-.5)*sg.w
    if(Math.hypot(p.getX(k)-sg.x-.04*sg.nx-dx*sg.nz,p.getY(k)-sg.y-(v-.5)*sg.h,p.getZ(k)-sg.z-.04*sg.nz+dx*sg.nx)>.0001||
       Math.hypot(uv.getX(k)-(X+W*u)/width,uv.getY(k)-(1-(Y+K*(1-v))/height))>.0001){errors.push('전광판 형상 '+i);break}
   }
   faces.push({i,kind:sg.kind,zone:sg.zone,front:[sg.nx,sg.nz],at:[sg.x,sg.y,sg.z],text:stamps.map(o=>o.text),color:value?.color})
  }
  st.signs.forEach(checkFace)
  if(faces.filter(f=>f.kind==='floor').length!==1)errors.push('층 안내판')
  return {errors,time:round(lastTime),epoch,free,occupied:spots.length-free,zones,counts,lights,faces,vehicles:vehicles.map(p=>p.map(round)),moving:cars.map(p=>p.map(round)),atlas:[width,height]}
 }
 function audit(){
  const info=inspect(),errors=info.errors
  if(valet){
   const geometry=pathAudit()
   errors.push(...geometry.errors)
   return {...info,period:round(period),timeline,geometry,sensorVertices:0}
  }
  const attrib=sensors.geometry.attributes.position
  if(!sensors.visible||!sensors.parent||attrib.count%spots.length)errors.push('레일·감지기')
  const per=attrib.count/spots.length
  if(Number.isInteger(per))for(let i=0;i<st.lights.length;i++){
   const p=st.lights[i],q=spots.find(s=>near(p.c,s.c))
   let low=Infinity,high=-Infinity,width=0
   for(let k=i*per;k<(i+1)*per;k++){
    const x=attrib.getX(k)-p.x,y=attrib.getY(k)-p.y,z=attrib.getZ(k)-p.z
    low=Math.min(low,y);high=Math.max(high,y)
    width=Math.max(width,2*abs(x*q.face[1]-z*q.face[0]))
   }
   if(abs(width-q.width)>.001||abs(low-.05)>.001||abs(high-.2)>.001)errors.push('레일 검사 '+q.num)
  }
  const geometry=pathAudit()
  errors.push(...geometry.errors)
  return {...info,period:round(period),timeline,geometry,sensorVertices:attrib.count}
 }
 // SAT with vehicle envelopes including both wing mirrors. The grid prunes
 // only obstacles whose AABB is outside a 1.6 m safety margin. Walks use
 // swept rectangles instead of the pedestrian position at just one instant.
 function pathAudit(){
  const errors=new Set(),colliders=new Map(),minima={},counters={pairs:0,navProbes:0}
  const width=2.13,length=4.4,hz=24,frames=Math.ceil(period*hz)
  const fixture=(kind,x,z,a,b,u,v)=>{
   const key=(i,j)=>i*1024+j,
    X=a*abs(u)+b*abs(v),Z=a*abs(v)+b*abs(u)
   return {kind,x,z,a,b,u,v,X,Z,key}
  }
  const vehicle=(p,k)=>{
   const actual=k==='parked'&&valetFleet14?.find(p[0],p[1])
   return fixture(k,p[0],p[1],actual?actual.L:length/2,actual?actual.radius:width/2,sin(p[2]),cos(p[2]))
  }
  const index=(q)=>{
   const margin=1.6
   for(let i=Math.floor((q.x-q.X-margin)/8);i<=Math.floor((q.x+q.X+margin)/8);i++)
    for(let j=Math.floor((q.z-q.Z-margin)/8);j<=Math.floor((q.z+q.Z+margin)/8);j++){
     const k=q.key(i,j)
     if(!colliders.has(k))colliders.set(k,[])
     colliders.get(k).push(q)
    }
  }
  for(const w of SPEC.walls)index(fixture('wall',w.cx,w.cz,w.length_m/2,w.thick_m/2,w.dx,w.dz))
  for(const p of plan.park.cols){
   const [x,z,w,d]=dims(p)
   index(fixture('column',x,z,w/2,d/2,1,0))
  }
  for(const p of routes){
   const u=sin(p.r),v=cos(p.r)
   index(fixture('walk',p.x+u*p.len/2,p.z+v*p.len/2,p.len/2+.33,.33,u,v))
  }
  function check(p,q){
   const key=p.kind+'-'+q.kind,x=p.x-q.x,z=p.z-q.z
   const u=abs(p.u*q.u+p.v*q.v),v=abs(p.u*q.v-p.v*q.u)
   const clearance=Math.max(abs(x*q.u+z*q.v)-q.a-p.a*u-p.b*v,
    abs(x*q.v-z*q.u)-q.b-p.a*v-p.b*u,
    abs(x*p.u+z*p.v)-p.a-q.a*u-q.b*v,
    abs(x*p.v-z*p.u)-p.b-q.a*v-q.b*u)
   counters.pairs++
   if(clearance<=1.6||q.kind==='active')minima[key]=Math.min(minima[key]??Infinity,clearance)
   if(clearance<0)errors.add(key+' collision')
  }
  let tick=0
  const survey=(p)=>{
   tick++
   for(let i=Math.floor((p.x-p.X)/8);i<=Math.floor((p.x+p.X)/8);i++)
    for(let j=Math.floor((p.z-p.Z)/8);j<=Math.floor((p.z+p.Z)/8);j++){
     const bank=colliders.get(p.key(i,j))
     if(bank)for(const q of bank)if(q.tested!==tick){q.tested=tick;check(p,q)}
    }
  }
  for(const p of base){
   const q=vehicle(p,'parked')
   survey(q);index(q)
  }
  const inBay=[false,false],transitions=[[],[]],seen=[0,0]
  const nav=game.nav,xProbe=[-width*.5,-.91,0,.91,width*.5],zProbe=[-length*.5,-axle,0,axle,length*.5]
  function checkSurface(q){
   for(const z of zProbe)for(const x of xProbe){
    const col=Math.floor((q.x+q.u*z+q.v*x-nav.x0)/nav.cs)
    const row=Math.floor((q.z+q.v*z-q.u*x-nav.z0)/nav.cs)
    const k=row*nav.W+col
    counters.navProbes++
    if(nav.code[k]===0||nav.code[k]===1||!nav.drive[k])errors.add('vehicle outside drive grid')
   }
  }
  let maxStep=0,prev
  for(let f=0;f<=frames;f++){
   const t=f*period/frames,list=ids.map((id,k)=>vehicle(pose(t,k),'active'))
   for(let i=0;i<list.length;i++){
    const q=list[i]
    survey(q);checkSurface(q)
    if(prev)maxStep=Math.max(maxStep,Math.hypot(q.x-prev[i].x,q.z-prev[i].z))
    for(let j=0;j<i;j++)check(q,list[j])
   }
   for(let i=0;i<lanes.length;i++){
    const full=list.some(p=>Math.hypot(p.x-lanes[i].c[0],p.z-lanes[i].c[1])<.3)
    if(f&&full!==inBay[i])transitions[i].push({time:round(t),parked:full})
    inBay[i]=full
    if(full)seen[i]++
   }
   prev=list
  }
  if(transitions.some(t=>t.length!==2*ids.length)||seen.some(n=>!n))errors.add('parking cycle')
  if(maxStep>.106)errors.add('discontinuous path')
  // Between samples each corner can travel at most this far from its
  // nearest sample. The two reversing turns use a lower axle speed.
  const cornerBound=(speed+Math.hypot(length,width)/2*speed/radius)*period/(2*frames)
  for(const k of Object.keys(minima)){
   if(k.startsWith('active-')&&minima[k]<=cornerBound*(k==='active-active'?2:1))errors.add('clearance '+k)
   minima[k]=round(minima[k])
  }
  return {errors:[...errors],frames:frames+1,period:round(period),hz,poses:(frames+1)*ids.length,transitions,
    parked:base.length,active:ids.length,vehicleSize:[length,width],maxStep:round(maxStep),cornerBound:round(cornerBound),...counters,minima}
 }
 // QA reads the original pre-cull car transforms and the actual GPU input
 // buffers. This does not depend on the computed occupancy or camera.
 function raw(){
  const bodies=bank=>[...bank.values()].filter(q=>q.m===carFinish)
    .flatMap(q=>q.ms.slice(0,q.total??q.ms.length))
  return {state:st,stalls:spots,parked:hidden?[]:bodies(staticBatches).concat(valetFleet14?.matrices()||[]),
   moving:hidden?[]:bodies(batches),sensors}
 }
 function updateValet(){
  if(!valet)return
  base.splice(base.length-valetFleet14.matrices().length,valetFleet14.matrices().length,...valetFleet14.matrices().map(bodyPose))
  sync(!hidden,true)
 }
 return {setup,draw,inspect,audit,updateValet,rolling:()=>moving,views:cameras,timeline,period,pose,raw}
})()
