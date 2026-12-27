/* Private benchmark copy. Original same33 cars, pedestrians and road renderer.
   Keep the highest available model in both arms. No pack files are overwritten. */
;(()=>{
// Conservative depth test from perf34. Only reject fully enclosed moving cars.
function makeWall36(){
 const T=THREE,stats={tests:0,maps:0,hidden:0}
 let enabled=false
 let lastTarget=null,stable=0,cache=null,pending=null,depthScene,mini,shader,depthCam
 const matrix=new T.Matrix4(),pv=new T.Matrix4()
 function capture(renderer,target,camera,changed){
  if(!enabled||!target?.depthTexture||!camera.isOrthographicCamera)return
  const gl=renderer.getContext()
  pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(changed||lastTarget!==target||!matrix.equals(pv)||gl.isContextLost()){
   matrix.copy(pv);cache=null;lastTarget=target;stable=0
   if(pending){gl.deleteSync(pending);pending=null}
   return
  }
  if(cache||stable<0||++stable<3||!gl.fenceSync)return
  const w=Math.ceil(target.width/8),h=Math.ceil(target.height/8)
  try{
   if(pending){
    const state=gl.clientWaitSync(pending,0,0)
    if(state===gl.TIMEOUT_EXPIRED)return
    gl.deleteSync(pending);pending=null
    if(state===gl.WAIT_FAILED){stable=-1;return}
    const data=new Uint8Array(4*w*h)
    renderer.readRenderTargetPixels(mini,0,0,w,h,data)
    if(data[3]!==255||data[data.length-1]!==255){stable=-1;return}
    cache={data,w,h,width:target.width,height:target.height}
    stats.maps=(stats.maps||0)+1;return
   }
   if(!depthScene){
    depthScene=new T.Scene();depthCam=new T.Camera()
    shader=new T.ShaderMaterial({
     uniforms:{z34:{value:null}},depthWrite:false,depthTest:false,
     vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:[
      'uniform highp sampler2D z34;void main(){',
      'ivec2 a=ivec2(gl_FragCoord.xy)*8,s=textureSize(z34,0)-1;float d=0.;',
      'for(int y=0;y<8;y++)for(int x=0;x<8;x++)d=max(d,texelFetch(z34,min(a+ivec2(x,y),s),0).x);',
      'float v=ceil(d*65535.);gl_FragColor=vec4(floor(v/256.)/255.,mod(v,256.)/255.,0.,1.);}'
     ].join('\n')
    })
    const m=new T.Mesh(new T.PlaneGeometry(2,2),shader);m.frustumCulled=false;depthScene.add(m)
    mini=new T.WebGLRenderTarget(w,h,{depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
   }
   mini.setSize(w,h);shader.uniforms.z34.value=target.depthTexture
   const old=renderer.getRenderTarget()
   try{renderer.setRenderTarget(mini);renderer.render(depthScene,depthCam)}
   finally{renderer.setRenderTarget(old)}
   pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   if(!pending)stable=-1
  }catch(e){cache=null;stable=-1;stats.depthError=String(e)}
 }
 function hidden(x,y,z,r){
  if(!enabled||!cache)return false
  const {width,height,w,h,data}=cache,e=matrix.elements
  const cx=(e[0]*x+e[4]*y+e[8]*z+e[12]+1)*.5,cy=(e[1]*x+e[5]*y+e[9]*z+e[13]+1)*.5
  const dx=r*.5*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8])),dy=r*.5*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))
  const near=(e[2]*x+e[6]*y+e[10]*z+e[14]+1-r*(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10])))*.5
  if(!(near>0&&near<1&&cx>dx&&cy>dy&&cx+dx<1&&cy+dy<1))return false
  const left=Math.max(0,Math.floor(((cx-dx)*width-3)/8)),right=Math.min(w-1,Math.floor(((cx+dx)*width+3)/8))
  const bottom=Math.max(0,Math.floor(((cy-dy)*height-3)/8)),top=Math.min(h-1,Math.floor(((cy+dy)*height+3)/8))
  for(let j=bottom;j<=top;j++)for(let i=left;i<=right;i++){
   let o=(j*w+i)*4
   if(data[o+3]!==255||data[o]*256+data[o+1]+16>=near*65535)return false
  }
  stats.hidden++;return true
 }

 return {capture,hidden,stats,get active(){return enabled},enable(on){
  enabled=on
  if(!on){cache=null;lastTarget=null;stable=0}
 }}
}

;// 25종 원본의 같은 정점과 부위 번호를 유지한다. 정차·주행은 같은 표를 공유한다.
window.SameCars33=(()=>{
 'use strict'
 const T=THREE,W=2048,N=96,box=new T.Sphere(new T.Vector3(),4.8)
 let ready,atlas,lists,largest
 async function read(key){
  const file='cars26/near-'+key+'.bin'
  const r=await fetch('packs/'+file+'?v='+(globalThis.packV26?.(file)||5))
  if(!r.ok)throw Error(file+' '+r.status)
  const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const n=new DataView(data).getUint32(0,true)
  const {near,nearN}=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))
  return {near,nearN,b:new Uint8Array(data,n+4)}
 }
 async function build(){
  await Cars26.load()
  const all=[],keys=Cars26.head.cars
  let next=0
  async function run(){while(next<keys.length){const i=next++;all[i]=await read(keys[i].key)}}
  await Promise.all(Array.from({length:4},run))
  let count=0
  for(const q of all)for(const [,n] of q.nearN)count+=Math.ceil(n/N)
  if(count>65535)throw Error('차 조각 번호 초과')
  const rows=Math.ceil(count*N/W),out=new Uint32Array(rows*W*2)
  let id=0
  lists=all.map(({near,nearN,b})=>{
   let at=0
   const a=[]
   for(let k=0;k<near.length;k++){
    const [n,m]=nearN[k],v=new Uint8Array(n*8),words=new Uint32Array(v.buffer)
    for(let j=0;j<8;j++){
     let sum=0
     for(let i=j;i<v.length;i+=8)v[i]=sum=(sum+b[at++])&255
    }
    let p=0,d=id*N*2
    for(let i=0;i<m;i++){
     const z=b[at+i]|(b[at+i+m]<<8)
     p+=(z>>>1)^-(z&1)
     if(p<0||p>=n)throw Error('차 정점 번호 오류')
     out[d++]=words[p*2];out[d++]=words[p*2+1]
    }
    at+=2*m
    for(let j=0;j<m;j+=N)a.push(id++,near[k])
   }
   if(at!==b.length)throw Error('차 자료 길이 오류')
   return new Uint16Array(a)
  })
  largest=Math.max(...lists.map(a=>a.length/2))
  atlas=new T.DataTexture(out,W,rows,T.RGIntegerFormat,T.UnsignedIntType)
  atlas.internalFormat='RG32UI';atlas.minFilter=atlas.magFilter=T.NearestFilter
  atlas.generateMipmaps=false;atlas.unpackAlignment=4;atlas.needsUpdate=true
 }
 function load(){return ready??=build().catch(e=>{ready=null;throw e})}
 function reserve(q,cap){
  q.cap=Math.max(cap,1)
  q.bit=new T.InstancedBufferAttribute(new Uint16Array(q.cap*4),4,false).setUsage(T.DynamicDrawUsage)
  q.m.geometry.setAttribute('bit',q.bit)
 }
 function install(st,moving=0){
  if(!atlas)throw Error('정밀 차량 준비 전')
  // 전용 슬롯 1을 사용해, 앞바퀴를 복제하는 도로용 셰이더 분기를 통과하지 않는다.
  st.mat.uniforms.m1={value:atlas}
  const fixed=moving?[...st.cars.values()].reduce((s,c)=>s+lists[c.type].length/2,0):512*largest
  reserve(st.still,fixed)
  if(st.live!==st.still)reserve(st.live,moving||512*largest)
 }
 function flush(q){
  q.m.geometry.instanceCount=q.n;q.s.geometry.instanceCount=q.k
  q.m.visible=q.s.visible=q.n>0
  if(!q.n)return
  q.bit.updateRange.count=q.n*4;q.bit.needsUpdate=true
  q.idx.updateRange.count=q.k;q.idx.needsUpdate=true
 }
 function select(st,fr,only){
  const {still,live,stats}=st,road=!!st.stream
  const qs=road?[still]:live===still||only==='live'?[live]:[still,live]
  for(const q of qs)q.n=q.k=q.tri=0
  for(const c of st.cars.values()){
   const q=c.live?live:still
   if(!qs.includes(q)||!c.show)continue
   box.center.set(c.x,c.y+1,c.z)
   if(fr&&!fr.intersectsSphere(box))continue
   const a=lists[c.type]
   if(q.n+a.length/2>q.cap)throw Error('정차 조각 용량 초과')
   for(let i=0;i<a.length;i+=2)q.bit.setXYZW(q.n++,a[i],c.slot,a[i+1],1)
   q.idx.setX(q.k++,c.slot)
  }
  for(const q of qs){q.tri=q.n*32+2*q.k;flush(q)}
  const more=!road&&live!==still
  stats.cars=still.k+(more?live.k:0);stats.tri=still.tri+(more?live.tri:0)
  stats.draws=(still.n?2:0)+(more&&live.n?2:0);stats.level=0
  return stats
 }
 return {load,install,select,get lists(){return lists},get largest(){return largest}}
})()

;/* Pavements use the survey coordinates in building.js and commons.js.
   One clock only: passengers are triggered by the road solver, never a timeout. */
window.StreetFoot=(()=>{
 'use strict'
 const T=THREE,{sin,cos,PI,hypot,min,max,atan2,abs}=Math,cap=256
 const floor=z=>z<30?.3:z<72.96?.29:z<75.45?.15:z<103.5?0:.15
 function outside6(bodyData,cap){
  const G=window,K=G.People6Kit,{staffBatch,dress,rng32,updateMotion}=K
  const prev=G.PLAY6,config=G.STAFF6_CFG,table=G.STAFF6_DATA
  // Only during the synchronous batch constructor. Keep floor assets untouched.
  let batch
  K.setup(false,0)
  try{
   G.STAFF6_DATA=bodyData
   batch=staffBatch(T,{max:cap,tex:512,far:192,pick:a=>a.skin,
    up:[0,0,0,0],down:[0,0,0,0],budget:Infinity})
  }finally{
   if(table===undefined)delete G.STAFF6_DATA;else G.STAFF6_DATA=table
   G.PLAY6=prev;G.STAFF6_CFG=config
  }
  return {batch,make(id,skin){
    const random=rng32(id+179),a={id,skin,role:'guest',pose:0,blend:0,state:'idle',since:0,sit4:0}
    dress(a,'guest','A',random);a.speed=1.53
    return a
   },move(a,x,y,z,yaw,dt,t,walking){
    a.px=a.x??x;a.py=a.y??z;a.pa=a.a??yaw;a.x=x;a.y=z;a.a=yaw;a.lift6=y
    a.goal=walking?[x+2*Math.sin(yaw),z+2*Math.cos(yaw)]:null
    a.state=walking?'gate':'line'
    updateMotion(a,x,z,dt,1,t)
   },paint(list,t){
    K.setup(false,0)
    return batch.update(list,0,t,0)
   }}
 }
 async function load(){
  const req=await fetch('packs/streetBody.bin?v='+(globalThis.packV26?.('streetBody.bin')||'27b'))
  if(!req.ok)throw Error('거리 손님 '+req.status)
  const data=await new Response(req.body.pipeThrough(new DecompressionStream('gzip'))).json()
  const people=outside6(data,cap)
  await people.batch.loaded
  return {people,skins:Object.keys(data.models)}
 }
 function mount(D,sim,{people,skins}){
  const batch=people.batch
  D.add(batch.mesh)
  const living=new Set(),crossing=new Map(),line={bus:[],taxi:[]},waiting=new Map()
  const totals={busOn:0,busOff:0,taxiOn:0,taxiOff:0,cross:0,in:0,out:0}
  const sphere=new T.Sphere(new T.Vector3(),1.12),cross=ANSStreet.map.cross
  let next=710000,frame=-1
  const color={value:new T.Vector3(1,1,1)}
  for(const m of batch.mesh.children){
   if(!m.name.startsWith('guest_')&&!/^far[34]$/.test(m.name))continue
   for(const mat of [].concat(m.material)){
    mat.uniforms.streetTone={...color}
    mat.fragmentShader='uniform vec3 streetTone;\n'+mat.fragmentShader.replace(/}\s*$/,'gl_FragColor.rgb*=streetTone;\n}')
   }
  }
  function person(x,z,angle,kind){
   const id=next++,p={id,x,z,y:floor(z),angle,kind,route:[],v:1.19+(id*31%19)*.012,
    actor:people.make(id,skins[id%skins.length]),moving:false}
   p.actor.hasBag=kind==='leaving'&&id%3!==0
   living.add(p)
   return p
  }
  function path(p,points,kind,onEnd){
   p.route=points;p.kind=kind;p.end=onEnd
   return p
  }
  // Walk behind each vestibule before releasing the exterior representation.
  function arrive(p){
   const lane=p.x<300?301.7:304.4
   path(p,[[lane,67],[lane,49],[303.4,36],[303.4,27.6],[304.8,25.6]],'entering',()=>living.delete(p))
  }
  function leave(z=26){
   const p=person(296.6,z,0,'leaving')
   return p
  }
  function seatLine(kind,i){
   return kind==='bus'?[274.9-.84*i,74.68]:[312.14+.92*i,74.57]
  }
  function stopQueue(kind,initial=false){
   const row=line[kind],slots=kind==='bus'?5:4
   while(row.length<slots){
    const i=row.length,[x,z]=seatLine(kind,i)
    const p=initial?person(x,z,0,'waiting'):leave()
    row.push(p)
    if(!initial){
     const west=kind==='bus'
     p.delay=i*.78
     path(p,[[296.6,35],[west?294.3:297.5,51],[west?293.5:298,71.5],[west?292:302,73.56],[x,73.56]],'toStop',()=>{p.kind='waiting'})
    }
   }
  }
  function passenger(e){
   const on=e.type==='board',bus=e.station==='bus',kind=e.station,[x,,z]=e.curb
   const sill=bus?75.91:76.23,inside=bus?76.46:76.55,deck=bus?.28:.23
   totals[kind+(on?'On':'Off')]++
   if(on){
    const row=line[kind]
    const p=row.shift()||person(x,z,0,'waiting')
    p.delay=0;p.v=bus?1.56:1.64
    // Enter on the rear side of the open taxi leaf. Disappear inside the cabin.
    path(p,[[x,75.25,.15],[x,sill,deck],[x,inside,deck]],'boarding',()=>living.delete(p))
    stopQueue(kind)
   }else{
    const p=person(x,inside,PI,'alighting')
    p.v=1.4
    path(p,[[x,sill,deck],[x,75.30,.15],[x,73.59],[bus?293:306.3,73.59]],'alighting',()=>arrive(p))
   }
  }
  function queue(k,dir){
   const id=10*k+dir
   if(!waiting.has(id))waiting.set(id,[])
   return waiting.get(id)
  }
  function kerb(k,dir,i){return [cross[k]+(i?1.17:-.55),dir>0?74.19:104.8]}
  function restock(k,dir,initial){
   const row=queue(k,dir)
   while(row.length<2){
    const [x,z]=kerb(k,dir,row.length)
    const side=dir===1,door=k===1&&side
    let p
    if(initial)p=person(x,z,side?0:PI,'signal')
    else if(door){
     p=leave();p.delay=row.length*1.37
     path(p,[[296.6,35],[297.7+row.length,56],[x,72],[x,z]],'toCross',()=>{p.kind='signal'})
    }else{
     const s=k===2?1:-1
     p=person(x+s*(5+row.length*2.4),side?73.52:105.77,-s*PI/2,'toCross')
     path(p,[[x,p.z],[x,z]],'toCross',()=>{p.kind='signal'})
    }
    row.push(p)
   }
  }
  for(const key of ['bus','taxi'])stopQueue(key,true)
  for(let k=0;k<3;k++)for(const s of [1,-1])restock(k,s,true)
  // Initial passengers already on the approaches when the loading screen ends.
  for(let j=0;j<5;j++){
   const z=34+j*8.4
   const p=person(j%2?302.83:303.72,z+2,PI,'entering')
   path(p,[[303.4,31.8],[303.4,27.5],[305,25]],'entering',()=>living.delete(p))
   const o=leave(z-6.2)
   path(o,[[296.6,70],[293,73.55],[263,73.55],[262.1,32],[261,29.5],[258,26.9]],'leaving',()=>living.delete(o))
  }
  function onRoad(){
   for(const u of sim.walkers){
    let p=crossing.get(u.id)
    if(!p){
     const row=queue(u.k,u.dir)
     row.sort((a,b)=>abs(a.x-u.x)-abs(b.x-u.x))
     p=row.shift()||person(u.x,u.z,u.yaw,'crossing')
     p.origin=p.x;p.u=u;p.route=[];p.delay=0;p.kind='crossing'
     crossing.set(u.id,p);totals.cross++
    }
    const w=min(1,(u.dist+u.speed*.5)*.55)
    p.x=p.origin+(u.x-p.origin)*w;p.z=u.z;p.y=u.y;p.angle=u.yaw;p.moving=u.speed>.06
   }
   if(!sim.walkers.length&&crossing.size){
    for(const p of crossing.values()){
     const {dir,k}=p.u
     if(k===1&&dir<0)arrive(p)
     else{
      const side=k===2?1:-1,z=dir>0?106.3:73.5
      path(p,[[p.x,z],[p.x+side*12,z]],'pavement',()=>living.delete(p))
     }
    }
    crossing.clear()
    for(let k=0;k<3;k++)for(const s of [1,-1])restock(k,s,false)
   }
  }
  function advance(p,dt){
   if(p.kind==='crossing')return
   if(p.delay>0){p.delay-=dt;return}
   if(p.kind==='waiting'){
    const kind=line.bus.includes(p)?'bus':'taxi',i=line[kind].indexOf(p)
    const pos=seatLine(kind,i)
    if(hypot(p.x-pos[0],p.z-pos[1])>.025)p.route=[pos]
   }
   const goal=p.route[0]
   p.moving=!!goal
   if(!goal){
    if(p.kind==='waiting')p.angle=.1*sin(p.id)-.11
    if(p.kind==='signal')p.angle=p.z<90?0:PI
    return
   }
   const [x,z,y]=goal,l=hypot(x-p.x,z-p.z),s=min(1,dt*p.v/max(.001,l)),old=p.z
   if(l>.02)p.angle=atan2(x-p.x,z-p.z)
   p.x+=(x-p.x)*s;p.z+=(z-p.z)*s
   p.y=y==null?floor(p.z):p.y+(y-p.y)*s
   if(old>=30&&p.z<30&&abs(p.x-303.4)<.65)totals.in++
   if(old<30&&p.z>=30&&abs(p.x-296.6)<.65)totals.out++
   if(s===1){p.route.shift();if(!p.route.length)p.end?.()}
  }
  function doors(size,fr){
   const gates=window.CINEMA?.street?.doors
   if(!gates)return
   for(const d of gates){
    if(d.id!=='D2'&&d.id!=='D3')continue
    const x=260+d.x,z=18-d.y
    sphere.center.set(x,1.4,z)
    if(!fr.intersectsSphere(sphere))continue
    let dist=4
    for(const p of living)if(abs(p.x-x)<1.24)dist=min(dist,abs(p.z-z))
    const open=Math.round(6*max(0,min(1,(2.68-dist)/1.62)))/6
    if(open!==d.open){d.setOpen(open);dirty=true}
   }
  }
  function update(dt,fr,size,target,day){
   if(frame!==sim.frame){
    frame=sim.frame
    for(const e of sim.events)if(e.type==='board'||e.type==='alight')passenger(e)
    onRoad()
    for(const p of living)advance(p,dt)
   }
   doors(size,fr)
   const list=[]
   for(const p of living){
    sphere.center.set(p.x,p.y+.85,p.z)
    if(!fr.intersectsSphere(sphere))continue
    list.push(p)
   }
   if(list.length>cap)throw Error('거리 사람 표 초과')
   const n=list.length,px=1.7*innerHeight/size
   const actors=[]
   for(const p of list){
    const a=p.actor;a.tier6=0;a.screenHeight=px*a.stature
    if(p.moved!==sim.frame){
     people.move(a,p.x,p.y,p.z,p.angle,dt||1/30,sim.time,p.moving);p.moved=sim.frame
    }
    actors.push(a)
   }
   color.value.set(...[[1,1,1],[1,.89,.8],[.68,.73,.84]][day])
   const q=people.paint(actors,sim.time)
   return {calls:q.calls,tri:q.triangles,n}
  }
  return {update,totals,living,actors:batch}
 }
 return {mount,load}
})()

;/* a26 exterior, classic r147 script. Source models: trunk25 (cars26) & Work27.
   All geometry including the immediate LOD shares the existing Cars26 pass.
   No independent animation loop. Floor entry stops both the sim and uploads. */
window.Street26=(()=>{
 'use strict'
 const T=THREE,MAX=60,mat=new T.Matrix4(),a=new T.Matrix4(),b=new T.Matrix4(),kneel=new T.Matrix4()
 const cars=new Map(),bones=new Float32Array(MAX*12*16),box=new T.Sphere(new T.Vector3())
 const {min,max,hypot,sin,cos,PI}=Math,rad=PI/180
 const stats={visible:0,near:0,mid:0,tiny:0,tri:0,calls:0,lights:0,seen:{},batches:0}
 let st,sim,work,tx,beam,foot,last=-1
 const timer=()=>new Promise(resolve=>setTimeout(resolve,0))
 async function start(){
  sim=ANSStreet.create({seed:1286,hour:18,rate:1.2,maxCars:MAX})
  // Start with an occupied road. Give the loader time between small fixed-tick batches.
  while(sim.frame<79*30){
   const stop=performance.now()+1.8
   do{sim.step(1/3)}while(sim.frame<79*30&&performance.now()<stop)
   stats.batches++;await timer()
  }
 }
 async function init(D){
  const q=await Promise.all([start(),SameCars33.load(),Cars26.work27(),window.StreetFoot?.load()])
  work=q[2]
  for(const [i,t] of Cars26.head.cars.entries())cars.set(t.key,{i,t,paint:new Map(t.paints.map((p,j)=>[p[1],t.rgb[j]]))})
  for(const [key,t]of Object.entries(work.models)){
   const hex=ANSStreet.fleet[key][6][0][0]
   t.rgb=new T.Color(hex).convertSRGBToLinear().toArray()
  }
  beam=lights(D)
  if(window.StreetFoot)foot=StreetFoot.mount(D,sim,q[3])
  last=sim.time
 }
 // Cars26.outdoor keeps the surveyed stalls in its static layer. The
 // last 60 records in the same table are reserved for the moving road.
 function connect(stage){
  st=stage
  if(st.cars.size>452)throw Error('옥외 주차 차량 표 초과')
  tx=work.data(bones,4,MAX*12)
  Object.assign(st.mat.uniforms,{workSheet:{value:work.sheet},workColour:{value:work.colour},workBones:{value:tx}})
  st.mat.defines.STREET26=1
  const maxParts=Math.max(SameCars33.largest,...Object.values(work.models).map(t=>t.levels[0].length/2))
  SameCars33.install(st,MAX*maxParts)
  st.select=(width,f)=>SameCars33.select(st,f)
  window.wall36=makeWall36()
 }
 function pivot(out,R,x,y,z){out.makeTranslation(x,y,z).multiply(R).multiply(b.makeTranslation(-x,-y,-z))}
 function articulate(slot,c,t){
  const d=c.doors,at=192*slot,bus=c.key==='bus'
  if(bus)pivot(kneel,a.makeRotationZ(c.kneel*1.85*rad),1.04,.332,2.74)
  else kneel.identity()
  kneel.toArray(bones,at)
  for(let i=0;i<t.parts.length;i++){
   const [name,x,y,z,axis,deg,move,out]=t.parts[i]
   if(name.startsWith('roll_')){
    a.makeRotationX(c.roll)
    if(name[5]==='F')a.premultiply(b.makeRotationY(c.steer))
    pivot(mat,a,x,y,z)
   }else{
    let u=name.startsWith('door_')?d[bus?name.slice(5,7):name.slice(5)]||0:c[name]||0
    if(move){
     const f=out?min(1,u/out):u,g=out?max(0,(u-out)/(1-out)):u
     mat.makeTranslation(move[0]*f,move[1]*u,move[2]*g)
    }else{
     a['makeRotation'+axis](deg*rad*u);pivot(mat,a,x,y,z)
     if(name==='platform')mat.elements[13]-=.706*c.lift
    }
    if(bus)mat.premultiply(kneel)
   }
   mat.toArray(bones,at+16*(i+1))
  }
 }
 // 노면 등화도 모든 거리에서 같은 방식으로 처리한다.
 function lights(scene){
  const g=new T.InstancedBufferGeometry(),buf=new T.InstancedBufferAttribute(new Float32Array(MAX*8*4),4).setUsage(T.DynamicDrawUsage)
  const pose=new T.InstancedBufferAttribute(new Float32Array(MAX*8*4),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2])
  g.setAttribute('base26',buf);g.setAttribute('glow26',pose)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
   vertexShader:`attribute vec4 base26,glow26;varying vec2 uvB;varying vec2 lampB;
    void main(){float s=sin(base26.w),c=cos(base26.w);vec2 p=position.xz*glow26.xy;
     vec3 w=base26.xyz+vec3(p.x*c+p.y*s,0.,p.y*c-p.x*s);
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);uvB=position.xz;lampB=glow26.zw;}`,
   fragmentShader:`varying vec2 uvB,lampB;void main(){
    float u=max(0.,1.-dot(uvB,uvB));
    vec3 hue=lampB.x>0.?vec3(1.,.94,.81):vec3(1.,.045,.018);
    gl_FragColor=vec4(hue,u*u*lampB.y);
   }`})
  const mesh=new T.Mesh(g,m);scene.add(mesh);mesh.name='street26.lights';mesh.frustumCulled=false;mesh.renderOrder=1
  let n=0
  function patch(c,x,z,y,w,h,sign,power){
   const s=sin(c.yaw),k=cos(c.yaw)
   buf.setXYZW(n,c.x+k*x+s*z,c.y+y,c.z+k*z-s*x,c.yaw)
   pose.setXYZW(n++,w,h,sign,power)
  }
  return {begin(){n=0},add(c,day){
    if(!day||c.y<-.1||Math.abs(c.pitch)>.025)return
    const w=c.width*.29, intensity=day===2?.32:.17
    for(const s of [-1,1]){
     patch(c,w*s,c.front+1.74,.037,.95,2.7,1,intensity)
     patch(c,w*s,-c.rear-.29,.036,.51,.91,-1,c.lights.brake?.35:.17)

    }
   },end(){mesh.visible=n>0;g.instanceCount=n
    if(n){buf.updateRange.count=pose.updateRange.count=n*4;buf.needsUpdate=pose.needsUpdate=true}
    return n*2}}
 }
 function draw(size,fr,target,day,cam){
  const dt=sim.time-last;last=sim.time
  const fp=foot?.update(dt,fr,size,target,day,cam)||{calls:0,tri:0,n:0}
  const q=st.live,stream=st.stream
  q.n=q.k=q.tri=0;beam.begin()
  stats.near=stats.mid=stats.tiny=stats.lights=0
  const blink=(sim.time%.78)<.39,flash=(sim.time%.4)<.2
  for(const c of sim.cars){
   const t=work.models[c.key],v=cars.get(c.key),w=!!t,slot=q.k+452,l=c.lights
   box.center.set(c.x,c.y+(w?1.55:.8),c.z);box.radius=c.length*.65+2.8
   if(!fr.intersectsSphere(box))continue
   if(wall36.active){
    wall36.stats.tests++
    if(wall36.hidden(c.x,c.y+1,c.z,w?9:5))continue
   }
   const lod=w?t.levels[0]:SameCars33.lists[v.i]
   if(q.k>=MAX||q.n+lod.length/2>q.cap)throw Error('주행 차 표 초과')
   stats.near++
   const lights=(day||c.y<-.15||c.key==='bike'?3:0)|(l.brake?4:0)|(l.reverse?8:0)|
    (blink&&(l.left||l.hazard)?16:0)|(blink&&(l.right||l.hazard)?32:0)|(l.taxi?64:0)|(l.beacon?(flash?128:256):0)
   if(lights&1)stats.lights++
   const rgb=w?t.rgb:v.paint.get(c.paint)||v.t.rgb[0],sz=w?t.size:v.t.size
   if(w)articulate(q.k,c,t)
   stream.rec.set([c.x,c.y+.012,c.z,c.yaw,c.pitch,c.steer,c.roll,w?25:v.i,
    rgb[0],rgb[1],rgb[2],lights,0,0,0,0,c.trunk,sz[0],sz[w?1:2],0],slot*20)
   for(let i=0;i<lod.length;i+=2)q.bit.setXYZW(q.n++,lod[i],slot,lod[i+1],w?4:1)
   q.idx.setX(q.k++,slot);beam.add(c,day)
   stats.seen[c.key]=1
  }
  const extra=beam.end()
  tx.needsUpdate=true;stream.flush()
  stats.visible=q.k;stats.people=fp.n;stats.phase=sim.phase
  stats.tri=q.n*32+q.k*2+extra+fp.tri;stats.calls=(q.n?2:0)+(extra?1:0)+fp.calls
 }
 return {init,connect,draw,stats,get sim(){return sim},get people(){return foot}}
})()

})();
