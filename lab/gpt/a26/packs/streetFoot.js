/* Pavements use the survey coordinates in building.js and commons.js.
   One clock only: passengers are triggered by the road solver, never a timeout. */
window.StreetFoot=(()=>{
 'use strict'
 const T=THREE,{sin,cos,PI,hypot,min,max,atan2,abs}=Math,cap=64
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
    up:[1e9,1e9,1e9,1e9],down:[0,0,0,0]})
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
  const living=new Set(),missed=new Set(),crossing=new Map(),line={bus:[],taxi:[]},waiting=new Map()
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
   path(p,[[lane,67],[lane,49],[303.4,36],[303.4,27.6],[304.8,25.6]],'entering',()=>{window.Audit36?.entry36?.(p.actor);living.delete(p)})
  }
  const night38=()=>!!window.Cars26?.day38&&!!window.Day33&&!Day33.state().retail
  function leave(z=26){
   // 매장 문을 닫은 뒤(20:00~10:30)에는 야간 문(D3, 동쪽) 하나만 씀
   const p=person(night38()?303.4:296.6,z,0,'leaving')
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
     path(p,[[p.x,35],[west?294.3:297.5,51],[west?293.5:298,71.5],[west?292:302,73.56],[x,73.56]],'toStop',()=>{p.kind='waiting'})
    }
   }
  }
  function passenger(e){
   const on=e.type==='board',bus=e.station==='bus',kind=e.station,[x,,z]=e.curb
   const sill=bus?75.91:76.23,inside=bus?76.46:76.55,deck=bus?.28:.23
   if(on&&!line[kind].length)return
   totals[kind+(on?'On':'Off')]++
   if(on){
    const row=line[kind]
    const p=row.shift()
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
  // 인도 끝(맵 끝). 길을 건널 사람은 여기서 걸어 들어오고, 건넌 사람은 여기까지 걸어 나감 — 화면 한가운데서 생기거나 사라지지 않게
  const [west,east]=ANSStreet.map.ends // 차가 들고 나는 길 끝과 같은 곳
  const edge=(k,id)=>k===2?east:k===0?west:id%2?east:west
  // 이 횡단보도 쪽에 둘 사람 수: 가운데 건너편은 끝까지 멀어서 오는 중인 사람을 더 둠
  const want=(k,dir)=>k===1&&dir<0?5:3
  function settle(p,row,k,dir){// 다 와서 줄 자리에 섬
   const taken=new Set(row.filter(q=>q.kind==='signal').map(q=>q.spot));let i=0;while(taken.has(i))i++
   p.spot=i;p.kind='signal';p.end=null;const [x,z]=kerb(k,dir,i);if(hypot(p.x-x,p.z-z)>.05)p.route=[[x,z]]
  }
  function kerb(k,dir,i){return [cross[k]+[-.55,1.17,.31,-1.4,1.95][i%5],dir>0?74.19-(i>1?.62:0):104.8+(i>1?.62:0)]}
  function restock(k,dir,initial){
   const row=queue(k,dir)
   const n=want(k,dir)
   while(row.length<n){
    const i=row.length,side=dir===1,z=side?73.22:105.42
    if(initial&&i<2){const [x,z]=kerb(k,dir,i),p=person(x,z,side?0:PI,'signal');p.spot=i;row.push(p);continue}
    let p
    const done=()=>settle(p,row,k,dir)
    if(k===1&&side){
     p=leave();p.delay=i*1.37
     path(p,[[p.x,35],[297.7+(i%2),56],[cross[k],72]],'toCross',done)
    }else{
     const far=edge(k,next),d=Math.sign(far-cross[k])
     // 처음 화면에서는 걸어오는 길 위에 이미 흩어져 있음
     p=person(initial?cross[k]+d*abs(far-cross[k])*(i-1)/n:far,z,-d*PI/2,'toCross')
     if(!initial)p.delay=(i%3)*2.6+(p.id%7)*.5
     path(p,[[cross[k]+d*2.2,z]],'toCross',done)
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
   path(p,[[303.4,31.8],[303.4,27.5],[305,25]],'entering',()=>{window.Audit36?.entry36?.(p.actor);living.delete(p)})
   const o=leave(z-6.2)
   path(o,[[296.6,70],[293,73.55],[263,73.55],[262.1,32],[261,29.5],[258,26.9]],'leaving',()=>living.delete(o))
  }
  function onRoad(){
   for(const u of sim.walkers){
    if(missed.has(u.id))continue
    let p=crossing.get(u.id)
    if(!p){
     const row=queue(u.k,u.dir)
     // 와서 기다리던 사람만 건넘. 아직 아무도 안 왔으면 이번 초록불에는 그 자리가 빔
     p=row.filter(q=>q.kind==='signal'&&!q.route.length).sort((a,b)=>abs(a.x-u.x)-abs(b.x-u.x))[0]
     if(!p){missed.add(u.id);continue}
     row.splice(row.indexOf(p),1)
     p.origin=p.x;p.u=u;p.from=p.z;p.route=[];p.delay=0;p.kind='crossing'
     crossing.set(u.id,p);totals.cross++
    }
    const w=min(1,(u.dist+u.speed*.5)*.55)
    p.x=p.origin+(u.x-p.origin)*w;p.z=p.from+(u.z-p.from)*w;p.y=floor(p.z)===.15&&u.dist<.4?.15:u.y;p.angle=u.yaw;p.moving=u.speed>.06
   }
   if(!sim.walkers.length&&(crossing.size||missed.size)){
    missed.clear()
    for(const p of crossing.values()){
     const {dir,k}=p.u
     if(k===1&&dir<0)arrive(p)
     else{
      const z=dir>0?106.3:73.86,far=edge(k,p.id>>1)
      path(p,[[p.x+Math.sign(far-p.x)*.8,z],[far,z]],'pavement',()=>living.delete(p))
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
   const guests=window.Cars26?.day38&&size<=120&&window.Day33?.journey?.sensors('1F')||[]
   for(const d of gates){
    if(d.id!=='D2'&&d.id!=='D3')continue
    const x=260+d.x,z=18-d.y
    sphere.center.set(x,1.4,z)
    if(size>120||!fr.intersectsSphere(sphere))continue
    let dist=4
    for(const p of guests)dist=min(dist,hypot(p.x-d.x,p.y-d.y))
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
    p.r=hypot(p.x-target.x,p.z-target.z);list.push(p)
   }
   list.sort((a,b)=>a.r-b.r)
   if(list.length>cap)list.length=cap
   const n=list.length,px=1.7*innerHeight/size
   // One tier per view avoids multiple draws for a single body. Reserve space
   // for every car plus contact geometry. No dependence on measured frame time.
   const tier=px>550&&n<=1?0:px>210&&n<=4?1:px>93&&n<=13?2:px>38&&n<=35?3:4
   const actors=[]
   for(const p of list){
    const a=p.actor;a.tier6=tier;a.screenHeight=px*a.stature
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
