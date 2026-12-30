/* Pavements use the survey coordinates in building.js and commons.js.
   One clock only: passengers are triggered by the road solver, never a timeout. */
window.StreetFoot=(()=>{
 'use strict'
 const T=THREE,{sin,cos,PI,hypot,min,max,atan2,abs}=Math,cap=globalThis.Home38?284:240
 const floor=z=>z<30?.3:z<72.96?.29:z<75.45?.15:z<103.5?0:.15
 function outside6(bodyData,cap){
  const G=window,K=G.People6Kit,{staffBatch,dress,rng32,updateMotion}=K
  const prev=G.PLAY6,config=G.STAFF6_CFG,table=G.STAFF6_DATA
  // Only during the synchronous batch constructor. Keep floor assets untouched.
  let batch
  K.setup(false,0)
  try{
   G.STAFF6_DATA=bodyData
   const street44=!!(G.ANS_FACES38?.layer&&G.ANS_WARDROBE?.attach)
   batch=staffBatch(T,{max:cap,tex:512,far:192,pick:a=>a.skin,street44,
    up:[1e9,1e9,1e9,1e9],down:[0,0,0,0]})
  }finally{
   if(table===undefined)delete G.STAFF6_DATA;else G.STAFF6_DATA=table
   G.PLAY6=prev;G.STAFF6_CFG=config
  }
  return {batch,make(id,skin){
    const random=rng32(id+179),a=K.actor46({id,skin,role:'guest',pose:0,blend:0,state:'idle',since:0,sit4:0})
    dress(a,'guest','A',random);a.speed=1.53
    return a
   },drive(a,c){return globalThis.Cars26?.sit26(K,a,c.key,c)||false},move(a,x,y,z,yaw,dt,t,walking){
    a.px=a.x??x;a.py=a.y??z;a.pa=a.a??yaw;a.x=x;a.y=z;a.a=yaw;a.lift6=y
    a.goal=walking?[x+2*Math.sin(yaw),z+2*Math.cos(yaw)]:null
    a.state=walking?'gate':'line'
    updateMotion(a,x,z,dt,1,t)
   },
   // 건물 G42. 점심·저녁에는 거꾸로: 내림 → 인도의 직원에게 빠른 걸음 → 봉투를 받음 → 뛰어 돌아옴 → 짐통에 넣고 닫음 → 다시 탐. goal = 기사가 설 자리(직원 앞 0.8 m)
   takeBLD(a,c,t,dt,time,goal){
    const e=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
    c.trunk=e((t-6.75)/.55)*(1-e((t-8.35)/.65))
    const S0=Math.sin(c.yaw),C0=Math.cos(c.yaw),dx=goal[0]-c.x,dz=goal[1]-c.z,L=C0*dx-S0*dz,F=S0*dx+C0*dz
    const key=[[.5,0,-.33],[1.6,-.66,-.20],[1.9,-.66,-.62],[3.8,L,F],[4.95,L,F],[6.55,-.66,-.62],[9.1,-.66,-.62],[9.6,-.66,-.20],[10.8,0,-.33]]
    const on=this.deliver(a,c,t,dt,time,key)
    a.speed=on&&t>4.95&&t<6.55?2.45:on&&t>1.9&&t<3.8?2.05:1.53
    return on
   },
   // 배달: 인도 쪽으로 내림 → 짐통 옆에서 뚜껑을 열고 꺼냄 → 닫음 → 인도에서 기다리는 사람에게 건넴 → 다시 탐. t = 선 뒤 초(street.js service 와 같은 시계)
   deliver(a,c,t,dt,time,way){
    const RK=a.kit26||(a.kit26=K.reachKit()),H=a.stature,W=a.build,S0=Math.sin(c.yaw),C0=Math.cos(c.yaw),at=(l,f)=>[c.x+C0*l+S0*f,c.z-S0*l+C0*f],e=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
    const key=way||[[.5,0,-.33],[1.7,-.66,-.20],[2.35,-.66,-.62],[6,-.66,-.62],[7,-1.42,-.62],[8.6,-1.42,-.62],[9.9,-.66,-.20],[11.1,0,-.33]]
    if(t<=key[0][0]||t>=key.at(-1)[0])return false
    let i=0;while(t>key[i+1][0])i++
    const A=key[i],B=key[i+1],v=(t-A[0])/(B[0]-A[0]),z6=key.length-2,u=i===0||i===z6?e(v):v,[x,z]=at(A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u),[ax,az]=at(A[1],A[2]),[bx,bz]=at(B[1],B[2])
    const on=i===0?1-e(v*1.5):i===z6?e(v*1.5-.5):0,face=c.yaw+Math.PI/2,go=B[1]!==A[1]||B[2]!==A[2]
    const back=()=>{const q=at(key[5][1],key[5][2]);return Math.atan2(q[0]-x,q[1]-z)},out=()=>{const p=at(key[2][1],key[2][2]);return Math.atan2(x-p[0],z-p[1])}
    const yaw=on>0||i===0||i===z6?c.yaw:go?Math.atan2(bx-ax,bz-az):way?i===3?t<4.5?out():back():face:i===2?face:face+Math.PI
    a.foot=on>0?null:a.foot;a.four=on>0?null:a.four;a.sit4=on;a.seatH=.475;a.reach6=null;a.down26=1
    this.move(a,x,c.y+floor(z)+on*.325*(i===0||i===z6?1:0),z,yaw,dt,time,go&&on<.05)
    if(on>0)a.sit4=on
    // 손: 왼손으로 뚜껑, 오른손으로 짐
    const lid=c.trunk*1.75,hinge=(l,f,y)=>{const q=at(l,f);return RK.toLocal([q[0],y,q[1]],x,z,face,H)},Q=a.box26||(a.box26={shut:RK.solve({tip:hinge(-.14,-.84,1.25),hand:1,want:[-.1,.1,1],front:.36/H,top:.8,W}),open:RK.solve({tip:hinge(-.14,-.45,1.70),hand:1,want:[-.1,.7,.7],front:.36/H,top:.8,W}),deep:RK.solve({tip:hinge(-.05,-.62,1.10),hand:-1,want:[0,-.8,.6],front:.36/H,top:.8,W})})
    const put=(q,k)=>{const b={drop:q.drop*k,pitch:q.pitch*k,yaw:q.yaw*k},s=q.side,r=RK.pose(b,s,RK.mix([s*(.205*W+.05),.652,.035],q.tip,k),RK.unit(RK.mix([0,-.995,.1],q.dir,k)),W);return {k:Math.min(1,k*4),grip:.7,side:s,...b,back:RK.hipAt(b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,other:null,look:null}}
    const mix=(p,q,k)=>({side:p.side,drop:p.drop+(q.drop-p.drop)*k,pitch:p.pitch+(q.pitch-p.pitch)*k,yaw:p.yaw+(q.yaw-p.yaw)*k,tip:RK.mix(p.tip,q.tip,k),dir:RK.unit(RK.mix(p.dir,q.dir,k))})
    if(way){
     if(i===3){const w=e((t-3.75)/.4)*(1-e((t-4.2)/.3));if(w>0)a.reach6=put({side:-1,drop:0,pitch:.09,yaw:0,tip:[-.10,1.0,.46/H],dir:[.12,.05,1]},w)}
     if(i===5){const w=e((t-6.65)/.3),q=e(lid/1.75)
      if(t<7.45)a.reach6=put(mix(Q.shut,Q.open,q),w*(1-e((t-7.25)/.2)))
      else if(t<8.3)a.reach6=put(Q.deep,e((t-7.45)/.35)*(1-e((t-7.95)/.35)))
      else a.reach6=put(mix(Q.shut,Q.open,q),e((t-8.3)/.15)*(1-e((t-8.9)/.2)))}
     a.hasBag=t>4.2&&t<7.85
     return true
    }
    if(i===2){const w=e((t-2.4)/.35),q=e(lid/1.75)
     if(t<3.65)a.reach6=put(mix(Q.shut,Q.open,q),w*(1-e((t-3.4)/.25)))
     else if(t<4.85)a.reach6=put(Q.deep,e((t-3.65)/.45)*(1-e((t-4.35)/.5)))
     else a.reach6=put(mix(Q.shut,Q.open,q),e((t-4.85)/.25)*(1-e((t-5.75)/.25)))}
    if(i===4){const w=e((t-7.2)/.45)*(1-e((t-8.1)/.4));if(w>0)a.reach6=put({side:-1,drop:0,pitch:.09,yaw:0,tip:[-.10,1.0,.44/H],dir:[.12,.05,1]},w)}
    a.hasBag=t>4.35&&t<7.75
    return true
   },paint(list,t){
    K.setup(false,0)
    return batch.update(list,0,t,0)
   }}
 }
 async function load(){
  const url='packs/streetBody.bin?v='+(globalThis.packV26?.('streetBody.bin')||'27b')
  let data
  if(window.Open45?.active)data=await Open45.json('streetBody',url,true)
  else{
   const req=await fetch(url)
   if(!req.ok)throw Error('거리 손님 '+req.status)
   data=await new Response(req.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }
  const skins=Object.keys(data.models);window.Yard39?.children(data)
  const people=outside6(data,cap)
  await people.batch.loaded
  await window.ANS_FACES38?.layer(T,people.batch,'street',a=>a.skin,a=>'street/'+a.id)
  return {people,skins}
 }
 function mount(D,sim,{people,skins}){
  const batch=people.batch
  D.add(batch.mesh)
  const living=new Set(),missed=new Set(),crossing=new Map(),line={bus:[],taxi:[],bike:[]},waiting=new Map()
  // 건물 G42. 점심(11:30~13:30)·저녁(17:30~19:50)의 배달 오토바이는 식당 직원이 들고 나온 봉투를 받아 감
  const mealBLD=()=>{const m=window.MomBLD&&window.Day33?.minute;return m>=690&&m<810||m>=1050&&m<1190}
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
    moving:false}
   const make=()=>{
    const a=people.make(id,skins[id%skins.length])
    a.hasBag=kind==='leaving'&&id%3!==0
    Object.defineProperty(p,'actor',{configurable:true,enumerable:true,writable:true,value:a})
    return a
   }
   if(window.Open45?.active&&!Open45.painted){
    // An immediate read (motion, audit or visibility) promotes the real actor.
    Object.defineProperty(p,'actor',{configurable:true,enumerable:true,get:make,
     set(a){Object.defineProperty(p,'actor',{configurable:true,enumerable:true,writable:true,value:a})}})
    Open45.later(()=>{if(living.has(p))void p.actor})
   }else make()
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
   path(p,[[lane,67],[lane,49],[303.4,36],[303.4,27.5]],'entering',()=>{if(window.Audit38?.front){if(!window.Audit38.front(p)){p.route=[[p.x,p.z]];return}}else window.Audit36?.entry36?.(p.actor);living.delete(p)})
  }
  const night38=()=>!!window.Cars26?.day38&&!!window.Day33&&!Day33.state().retail
  function leave(z=26){
   // 매장 문을 닫은 뒤(20:00~10:30)에는 야간 문(D3, 동쪽) 하나만 씀
   const p=person(night38()?303.4:296.6,z,0,'leaving')
   return p
  }
  function seatLine(kind,i){
   if(kind==='bike')return [354.62+.9*i,74.92] // 배달 받으러 나온 사람
   return kind==='bus'?[274.9-.84*i,74.68]:[312.14+.92*i,74.57]
  }
  const TAKE=[358.1,74.05] // 오토바이 뒤 인도, 짐통에서 4 m
  function stopQueue(kind,initial=false){
   const row=line[kind],slots=globalThis.Home38?.quiet()?0:kind==='bus'?5:kind==='bike'?1:4
   while(row.length<slots){
    const i=row.length;let [x,z]=seatLine(kind,i)
    const p=initial?person(x,z,0,'waiting'):leave()
    if(kind==='bike'){p.takeBLD=mealBLD();p.actor.hasBag=!!p.takeBLD} // 받으러 나온 사람은 빈손, 봉투를 내줄 사람은 봉투를 듦
    if(p.takeBLD){x=TAKE[0];z=TAKE[1];if(initial){p.x=x;p.z=z}}
    row.push(p)
    if(!initial){
     const west=kind==='bus'
     p.delay=i*.78
     path(p,[[p.x,35],[west?294.3:297.5,51],[west?293.5:298,71.5],[west?292:302,73.56],[x,73.56]],'toStop',()=>{p.kind='waiting'})
    }
   }
  }
  function passenger(e){
   if(globalThis.Home38?.quiet()&&e.type!=='board')return
   const on=e.type==='board',bus=e.station==='bus',kind=e.station,[x,,z]=e.curb
   const sill=bus?75.91:76.23,inside=bus?76.46:76.55,deck=bus?.28:.23
   if(on&&!line[kind].length)return
   totals[kind+(on?'On':'Off')]++
   if(on){
    const row=line[kind]
    const p=row.shift()
    if(e.pickup39)totals.pickup39=(totals.pickup39||0)+1
    if(window.Yard39)p.board39=e.id
    p.delay=0;p.v=bus?1.56:1.64
    // Enter on the rear side of the open taxi leaf. Disappear inside the cabin.
    path(p,[[x,75.25,.15],[x,sill,deck],[x,inside,deck]],'boarding',()=>{
     if(window.Yard39&&!bus)Yard39.seatPassenger(sim,p)
     living.delete(p)})
    stopQueue(kind)
   }else{
    const p=person(x,inside,PI,'alighting');if(window.Yard39)p.board39=e.id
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
  const want=(k,dir)=>globalThis.Home38?.quiet()?0:k===1&&dir<0?5:3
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
  for(const key of ['bus','taxi','bike'])stopQueue(key,true)
  for(let k=0;k<3;k++)for(const s of [1,-1])restock(k,s,true)
  // Initial passengers already on the approaches when the loading screen ends.
  for(let j=0;j<5&&!globalThis.Home38?.quiet();j++){
   const z=34+j*8.4
   const p=person(j%2?302.83:303.72,z+2,PI,'entering')
   path(p,[[303.4,31.8],[303.4,27.5]],'entering',()=>{if(window.Audit38?.front){if(!window.Audit38.front(p)){p.route=[[p.x,p.z]];return}}else window.Audit36?.entry36?.(p.actor);living.delete(p)})
   const o=leave(z-6.2)
   path(o,[[296.6,70],[293,73.55],[263,73.55],[262.1,32],[261,29.5],[258,26.9]],'leaving',()=>living.delete(o))
  }
  const front38=globalThis.Home38?.front(living,person,floor,[west,east],people)
  let quiet38=globalThis.Home38?.quiet()
  function onRoad(){
   if(front38&&quiet38!==globalThis.Home38.quiet()){
    quiet38=globalThis.Home38.quiet()
    if(quiet38){
     for(const r of [...waiting.values(),line.taxi,line.bus])r.length=0
     for(const p of living)if(!p.home38&&!['crossing','boarding','alighting'].includes(p.kind)){
      const z=p.z>90?105.42:73.26
      path(p,[[p.x,z],[p.x>300?east:west,z]],'pavement',()=>living.delete(p))
     }
    }else{
     for(const k of ['bus','taxi'])stopQueue(k)
     for(let k=0;k<3;k++)for(const s of [1,-1])restock(k,s,false)
    }
   }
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
    // 줄 섰던 자리에서 건널 줄로 천천히(걸은 4.5 m에 걸쳐) 옮겨 감. 몸은 실제로 가는 쪽을 봄
    const t=min(1,u.dist/4.5),w=t*t*(3-2*t),f=min(1,(u.dist+u.speed*.5)*.55),ox=p.x,oz=p.z
    p.x=p.origin+(u.x-p.origin)*w;p.z=p.from+(u.z-p.from)*f;p.y=floor(p.z)===.15&&u.dist<.4?.15:u.y;p.moving=u.speed>.06;p.angle=p.moving&&hypot(p.x-ox,p.z-oz)>.008?atan2(p.x-ox,p.z-oz):p.moving?p.angle:u.yaw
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
  window.Outfit36?.windows(person)
  function advance(p,dt){
   if(p.window36)return window.Outfit36.advanceWindow(p,dt,living)
   if(p.kind==='crossing')return
   if(p.delay>0){p.delay-=dt;return}
   if(p.kind==='waiting'){
    const kind=line.bus.includes(p)?'bus':line.bike.includes(p)?'bike':'taxi',i=line[kind].indexOf(p)
    const pos=p.takeBLD?TAKE:seatLine(kind,i)
    if(hypot(p.x-pos[0],p.z-pos[1])>.025)p.route=[pos]
   }
   const goal=p.route[0]
   p.moving=!!goal
   if(!goal){
    if(p.kind==='waiting')p.angle=p.faceBLD??(.1*sin(p.id)-.11)
    if(p.kind==='signal')p.angle=p.z<90?0:PI
    return
   }
   const [x,z,y]=goal,l=hypot(x-p.x,z-p.z),old=p.z
   if(l>.02)p.angle=atan2(x-p.x,z-p.z)
   // 꺾는 곳에서는 몸을 먼저 돌리고 그만큼 걸음을 줄임(옆걸음 막기)
   const off=abs(atan2(sin(p.angle-(p.actor.ra??p.angle)),cos(p.angle-(p.actor.ra??p.angle)))),s=min(1,dt*p.v*(off<.3?1:off<.8?1-(off-.3)*1.7:.15)/max(.001,l))
   if(sim.wait40?.(p,x,z,s)||window.Yard39?.waitAtKerb(p,x,z,s,sim)){p.moving=false;return}
   p.x+=(x-p.x)*s;p.z+=(z-p.z)*s
   p.y=y==null?floor(p.z):p.y+(y-p.y)*s
   if(old>=30&&p.z<30&&abs(p.x-303.4)<.65)totals.in++
   if(old<30&&p.z>=30&&abs(p.x-296.6)<.65)totals.out++
   if(s===1){p.route.shift();if(!p.route.length)p.end?.()}
  }
  // 시간표 여정 사람(Day33)이 앞에 있으면 옆으로 천천히 비켜 지나감. ox,oz = 길에서 비킨 거리
  let out26=null
  function dodge(p,dt){
   const L=out26;p.ox??=0;p.oz??=0;let wx=0,wz=0
   if(L?.length&&p.kind!=='boarding'&&p.kind!=='alighting'){const s=sin(p.angle),c=Math.cos(p.angle);let near=3
    for(const q of L){const dx=q.x-p.x,dz=q.z-p.z,go=dx*s+dz*c,lat=dx*c-dz*s;if(go<-.7||go>2.6||abs(lat)>.66||go>=near)continue;near=go;const m=lat>0?lat-.68:lat+.68;wx=c*m;wz=-s*m}}
   const u=wx-p.ox,v=wz-p.oz,l=hypot(u,v),k=l?min(1,.42*dt/l):0;p.ox+=u*k;p.oz+=v*k;p.sx=u*k/max(dt,.001);p.sz=v*k/max(dt,.001)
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
    if(window.Yard39)for(const g of window.Yard38?.live?.core.yard39?.pending.values()||[])for(const p of g.people)
     if(!p.inside&&abs(p.x-x)<1.26)dist=min(dist,abs(p.z-z))
    for(const p of living)if(!(p.in38&&globalThis.Day33?.minute<630)&&abs((p.actual38?.x??p.x)-x)<1.24)dist=min(dist,abs((p.actual38?.z??p.z)-z))
    const open=Math.round(6*max(0,min(1,(2.68-dist)/1.62)))/6
    const target38=max(open,window.MomBLD&&window.Day33?MomBLD.door(Day33.minute,x,z):0,window.Audit38?.doorDemand?.(d.id,window.Life20?.center6?.poses||[])||0)
    if(target38!==d.open){d.setOpen(target38);if(!(lower&&window.B5?.patch46?.([{x,y:1.4,z,r:4.5}])))dirty=true}/* 층 보기: 정문에 사람이 지날 때마다 바깥을 통째로 다시 그리던 것(깨어난 장의 7~8할) → 문 둘레 네모만 다시 그림(12/27) */
   }
  }
  // 모는 사람: 도로의 차·버스·트럭·택시·오토바이마다 한 명. 오토바이는 안전모
  const riderSkins=skins.filter(k=>/guest_(02|04|08|12|14|18)$/.test(k));if(!riderSkins.length)riderSkins.push(...skins) // 안전모 밖으로 긴 머리가 안 나오는 짧은 머리
  const drivers=new Map(),hats=helmets();D.add(hats)
  function helmets(){
   const g=new T.SphereGeometry(.150,18,10,0,PI*2,0,PI*.64),v=new T.SphereGeometry(.1545,14,5,PI*.17,PI*.66,PI*.36,PI*.17),n=g.attributes.position.count,m=v.attributes.position.count
   const pos=new Float32Array((n+m)*3),nor=new Float32Array((n+m)*3),col=new Float32Array((n+m)*3),ix=[...g.index.array,...[...v.index.array].map(i=>i+n)]
   pos.set(g.attributes.position.array);pos.set(v.attributes.position.array,n*3);nor.set(g.attributes.normal.array);nor.set(v.attributes.normal.array,n*3)
   for(let i=0;i<n+m;i++)col.set(i<n?[.86,.86,.84]:[.03,.035,.045],i*3)
   const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(pos,3));q.setAttribute('normal',new T.BufferAttribute(nor,3));q.setAttribute('color',new T.BufferAttribute(col,3));q.setIndex(ix)
   const o=new T.InstancedMesh(q,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),24);o.count=0;o.frustumCulled=false;o.name='안전모';return o}
  const view39=window.Yard39?.display(T,D,people,skins)
  const M4=new T.Matrix4()
  function driver45(c){
   if(drivers.has(c.id))return drivers.get(c.id)
   const list=c.key==='bike'?riderSkins:skins
   const a=people.make(800000+c.id*13,list[(c.id*7)%list.length])
   a.carry6=null;a.hasBag=false;a.helmet26=c.key==='bike'
   drivers.set(c.id,a)
   return a
  }
  if(window.Open45?.active&&!Open45.painted){
   let i=0
   Open45.later(()=>{
    const c=sim.cars[i++]
    if(c&&!drivers.has(c.id)&&!view39?.rides(c))driver45(c)
    return i>=sim.cars.length
   })
  }
  function wear(actors){let n=0;const X=batch.matrices
   if(X)actors.forEach((a,j)=>{if(!a.helmet26||n>=24)return;const h=j*288+24,s=a.stature/ (hypot(X[h+1],X[h+5],X[h+9])||1),e=X.subarray(h,h+12),u=.105*a.stature,k=hypot(e[1],e[5],e[9])||1,w=-.002
    M4.set(e[0]*s*1.05,e[1]*s*1.13,e[2]*s*1.13,e[3]+e[1]/k*u+e[2]*w,e[4]*s*1.05,e[5]*s*1.13,e[6]*s*1.13,e[7]+e[5]/k*u+e[6]*w,e[8]*s*1.05,e[9]*s*1.13,e[10]*s*1.13,e[11]+e[9]/k*u+e[10]*w,0,0,0,1);hats.setMatrixAt(n++,M4)})
   hats.count=n;hats.visible=n>0;if(n)hats.instanceMatrix.needsUpdate=true;return n}
  // 지하층 보기(B1~B5): 땅을 걷어 낸 자리(지하 판 둘레 = index.html FV.rect) 위의 거리 사람은 안 그림. 큰길 보도·건널목 사람과 1층·바깥 보기는 그대로.
  const pit26=[240.5,-93.9,376.8,73],under26={fr:null,intersectsSphere(s){const c=s.center;return !(c.x>pit26[0]&&c.x<pit26[2]&&c.z>pit26[1]&&c.z<pit26[3])&&this.fr.intersectsSphere(s)}}
  // 건물 G4. 지각할 뻔한 직원 셋(09:26·09:38·09:49). 동쪽 주차장 앞 통로를 곧게 뛰어 동쪽 직원 출입구로 들어감.
  // 길 = yard39.js approach 의 직원 길. 빠르기는 '보통'(1초 = 0.3분)에서 1.95 m/s(발이 따라오는 가장 빠른 걸음, 정문 달리기와 같음), 모퉁이는 반지름 1.2 m 로 돎.
  const lates=[],lateAt=[566,578,589]
  function latePath(d){
   const x=344.38,z=37.57,q=43.87,r=1.2,arc=r*PI/2 // 북으로 43.87 m → 왼쪽으로 돎 → 서쪽 문 안까지 8.88 m
   if(d<q)return [x,z-d,PI]
   if(d<q+arc){const u=(d-q)/r;return [x-r+r*Math.cos(u),z-q-r*sin(u),PI+u]}
   d-=q+arc
   return d<8.88?[x-r-d,z-q-r,-PI/2]:null
  }
  function lateBLD(actors,fr,px,dt){
   const m=window.MomBLD&&window.Day33?.minute
   if(!(m>=lateAt[0]&&m<600))return
   for(let i=0;i<3;i++){
    const d=(m-lateAt[i])/.3*1.95,q=d>=0&&latePath(d)
    if(!q||actors.length>=cap)continue
    sphere.center.set(q[0],1.1,q[1]);if(!fr.intersectsSphere(sphere))continue
    let a=lates[i]
    if(!a){a=lates[i]=people.make(927020+i,skins[(5+i*7)%skins.length]);a.carry6=null;a.hasBag=false;a.speed=1.95}
    a.tier6=0;a.screenHeight=px*a.stature
    if(a.movedBLD!==sim.frame){people.move(a,q[0],.29,q[1],q[2],dt||1/30,sim.time,true);a.movedBLD=sim.frame}
    actors.push(a)
   }
  }
  // G47. Only the second passenger at the real taxi bay hails the car.
  // The boarding solver keeps priority and owns the first passenger's bags.
  function hailBLD(actors){
   const m=window.Day33?.minute,p=line.taxi[1],first=line.taxi[0],M=window.Motions30
   if(!M||!(m>=1140&&m<1200)||!p||first?.kind!=='waiting'||p.kind!=='waiting'||p.moving||p.actual38?.walk)return
   const a=p.actor,j=actors.indexOf(a)
   if(j<0||a.hasBag||a.carry6?.some(r=>!r.off&&r.how==='cup'))return
   const cab=sim.cars.find(c=>c.job==='taxi'&&c.x>=311&&c.x<348&&c.dwell<0)
   if(!cab)return
   const k=a.stature||1,u=Math.abs(cab.x-311),s=MomBLD.smooth((37-u)/8)*MomBLD.smooth(u/5)
   const R=[(-.22+.076*sin(6*sim.time))*k,1.613*k,.275*k]
   const o=M.sample('help30',.45*M.info.help30.duration,{walk:true,stature:k,
    targets:{R:{at:R,weight:1,reach:.1},look:[.46,1.33,.86]}})
   M.write(batch,j,o,[a.rx,a.lift6,a.ry],a.ra,a,s,true)
  }
  // G49. Only the last walker on each real crossing signals to the
  // stopped drivers. Leave the 25 s walk phase and the footsteps untouched.
  function lastBLD(actors){
   const M=window.Motions30
   if(!M||!crossing.size)return
   for(const p of crossing.values()){
    const r=p.u,d=r.dist
    if(d<=24.9||d>=29.14||p.kind!=='crossing'||!p.moving)continue
    const a=p.actor,i=actors.indexOf(a)
    if(i<0||a.hasBag||a.carry6?.some(o=>!o.off))continue
    const end=r.delay+30.56/r.pace
    let clear=true
    for(const v of crossing.values())if(v!==p&&v.u.k===r.k&&
     (v.u.delay+30.56/v.u.pace>end||hypot(v.actor.rx-a.rx,v.actor.ry-a.ry)<.73)){
     clear=false;break
    }
    if(!clear||actors.some(o=>o!==a&&hypot(o.rx-a.rx,o.ry-a.ry)<.71))continue
    const u=MomBLD.smooth((d-24.9)/1.08)*MomBLD.smooth((29.14-d)/1.05),k=a.stature||1
    const o=M.sample('help30',.51*M.info.help30.duration,{walk:true,stature:k,
     targets:{R:{at:[-.235*k,1.622*k,.18*k],weight:1,reach:.1},look:[-.32,1.33,.93]}})
    M.write(batch,i,o,[a.rx,a.lift6,a.ry],a.ra,a,u,true)
   }
  }

  // G51. Follow the survey tangent, 66 cm from W4 and W12. The line
  // starts at the animated palm, never at a fixed point in space.
  let petsBLD
  function dogsBLD(actors,list){
   petsBLD?.start()
   if(window.Supply33)for(const p of list){
    const v=p.window36
    if(!v||v.id!==4&&v.id!==12)continue
    const a=p.actor,n=actors.indexOf(a)
    if(n<0)continue
    const x=a.rx-.66*v.nx,z=a.ry-.66*v.nz,y=p.y
    const t=sim.time,look=!p.moving&&v.delay>0
    const yaw=p.angle,step=p.moving?sin(13*t):0,alert=look?Math.max(0,sin(t*4)):0
    const coat=v.id===4?0xbe834c:0xe7d7c0,cream=0xfaf1dc,ink=0x382c2a
    const g=Supply33.shapes(),{ball,bar}=g
    ball(coat,0,.194,0,.086,.09,.168)
    ball(cream,0,.185,.093,.077,.085,.073)
    for(const side of [-1,1])for(const end of [-1,1]){
     const k=step*side*end,h=.023+.036*max(0,k),d=.098*end+k*.039
     bar(coat,[side*.046,.19,.086*end],[side*.054,h,d],.022)
     ball(cream,side*.054,h,d+.012,.027,.021,.036)
    }
    const top=.288+.027*alert
    ball(coat,0,top,.145,.085,.087,.088)
    for(const side of [-1,1]){
     ball(coat,side*.06,top+.063,.133,.033,.055,.028)
     ball(ink,side*.039,top+.007,.219,.011,.012,.009)
    }
    ball(cream,0,top-.021,.221,.049,.039,.052)
    ball(ink,0,top-.005,.267,.016,.013,.012)
    const tip=[.086*sin(t*(look?14:7)),.285+.014*step,-.205]
    bar(coat,[0,.224,-.113],tip,.025);ball(cream,...tip,.026,.031,.029)
    ball(0x436f78,0,.248,.083,.081,.048,.05)
    if(!petsBLD)petsBLD=Supply33.view(T,D)
    petsBLD.add(g.list,[x,y,z],yaw)
    const B=batch.matrices,i=n*288+(v.nx*cos(yaw)-v.nz*sin(yaw)>0?11:14)*12
    const hand=[0,4,8].map(d=>B[i+d+3]+B[i+d+1]*.59)
    const lead=Supply33.shapes()
    lead.bar(0x49646a,hand,[x+.083*sin(yaw),y+.285,z+.083*cos(yaw)],.005)
    petsBLD.add(lead.list)
   }
   petsBLD?.end()
  }

  const api48={drawn48:null}
  function update(dt,fr,size,target,day,cam){
   const all26=fr;if(/^B\d$/.test(document.body.dataset.floor||'')){under26.fr=fr;fr=under26}
   if(frame!==sim.frame){
    frame=sim.frame
    for(const e of sim.events)if(e.type==='board'||e.type==='alight')passenger(e)
    for(const c of sim.cars)if(c.job==='bike'){
     if(c.dwell>0&&c.dwell<.4&&!c.off26&&line.bike[0]?.kind==='waiting'&&!line.bike[0].route.length){c.off26=true;const p=line.bike[0];c.goalBLD=null;if(p.takeBLD){const X=p.actual38?.x??p.x,Z=p.actual38?.z??p.z,dx=X-c.x+Math.sin(c.yaw)*.62-Math.cos(c.yaw)*-.66,dz=Z-c.z+Math.cos(c.yaw)*.62+Math.sin(c.yaw)*-.66,l=hypot(dx,dz);c.goalBLD=[X-dx/l*.8,Z-dz/l*.8];p.faceBLD=atan2(-dx,-dz)}}
     if(c.off26&&c.goalBLD&&c.dwell>4.2&&line.bike[0]?.takeBLD&&!c.gave26)line.bike[0].actor.hasBag=false
     if(c.off26&&c.dwell>(c.goalBLD?5.4:7.75)){const p=line.bike[0];if(p&&!c.gave26){line.bike.shift();p.actor.hasBag=!c.goalBLD;p.delay=.9;p.v=1.3;path(p,[[p.x,73.4],[306.3,73.4]],'leaving',()=>arrive(p));stopQueue('bike')}c.gave26=true}
     else if(!c.off26)c.gave26=false
    }
    onRoad()
    {const D=globalThis.Day33;if(D?.journey&&size<=120&&frame%3===0)out26=D.journey.visible('OUT',D.minute)}
    for(const p of living)if(!p.home38){advance(p,dt);if(!front38)dodge(p,dt)}
    if(front38&&globalThis.Day33)front38.space(Day33.minute,dt||1/30,Day33.journey?.visible('OUT',Day33.minute)||[])
   }
   doors(size,all26)
   const list=[]
   for(const p of living){
    sphere.center.set(p.actual38?.x??p.x,p.y+.85,p.actual38?.z??p.z)
    if(!fr.intersectsSphere(sphere)||window.RoadPerf36?.personHidden(p))continue
    p.r=hypot(p.x-target.x,p.z-target.z);list.push(p)
   }
   list.sort((a,b)=>a.r-b.r)
   if(list.length>cap)list.length=cap
   const n=list.length,px=1.7*innerHeight/size
   // One tier per view avoids multiple draws for a single body. Reserve space
   // for every car plus contact geometry. No dependence on measured frame time.
   const tier=0
   const actors=[]
   for(const p of list){
    const a=p.actor;a.tier6=p.window36||window.RoadPerf36?0:tier;a.screenHeight=px*a.stature
    if(p.moved!==sim.frame){
     // 비키는 만큼 몸도 그쪽으로 조금 돎(옆으로 미끄러지지 않게)
     const face=p.moving&&p.sx!=null?atan2(p.v*sin(p.angle)+p.sx,p.v*Math.cos(p.angle)+p.sz):p.angle
     const m=p.actual38
    if(m){
     a.homeBody38='OUT'
     people.move(a,m.x,p.y,m.z,m.face,dt||1/30,sim.time,m.walk)
     a.rx=m.x;a.ry=m.z;a.ra=m.face
    }else people.move(a,p.x+(p.ox||0),p.y,p.z+(p.oz||0),face,dt||1/30,sim.time,p.moving)
    p.moved=sim.frame
    }
    actors.push(a)
   }
   view39?.add(actors,fr,px,dt,sim,cap)
   lateBLD(actors,fr,px,dt)
   const now=new Set()
   for(const c of sim.cars){now.add(c.id);sphere.center.set(c.x,c.y+1.2,c.z);sphere.radius=1.12+c.front+(c.off26&&c.dwell>0?4.6:0)/* 내려서 4 m 걸어간 기사도 보이게 */;const see=fr.intersectsSphere(sphere);sphere.radius=1.12
    if(!see||actors.length>=cap||view39?.rides(c))continue
    const a=driver45(c)
    const off=c.off26&&c.dwell>0
    if(off&&a.moved26===sim.frame&&a.off26){}
    else if(off&&(c.goalBLD?people.takeBLD(a,c,c.dwell,dt||1/30,sim.time,c.goalBLD):people.deliver(a,c,c.dwell,dt||1/30,sim.time))){a.off26=true;a.moved26=sim.frame}
    else{a.off26=a.hasBag=false;if(!people.drive(a,c))continue}
    a.tier6=tier;a.screenHeight=px*a.stature;actors.push(a)}
   for(const id of drivers.keys())if(!now.has(id))drivers.delete(id)
   color.value.set(...[[1,1,1],[1,.89,.8],[.68,.73,.84]][day])
   const paint=()=>people.paint(actors,sim.time),q=window.ANS_Crowd34?.around?ANS_Crowd34.around(batch,cam,paint):paint()
   if(window.MomBLD){lastBLD(actors);hailBLD(actors);dogsBLD(actors,list)}
   if(window.RoadPerf36)RoadPerf36.pedestrians(batch,actors,q)
   const hat=wear(actors);view39?.paint(actors,batch.matrices)
   api48.drawn48=actors
   return {calls:q.calls+(hat?1:0),tri:q.triangles+hat*hats.geometry.index.count/3,n:actors.length}
  }
  return Object.assign(api48,{update,totals,living,lates,drivers,actors:batch})
 }
 return {mount,load}
})()
