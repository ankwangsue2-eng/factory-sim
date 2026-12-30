/* Day33 shares the people engine’s screen height and full35 setting. */
;(function(G){
'use strict'
// 지하 2~5층은 살아 있는 주차장(Cars26)이 차·손님·직원을 다 맡음 → 시간표 쪽은 겹쳐 그리지 않음
const garage=k=>!!G.Cars26?.day38&&/^B[2345]$/.test(k)
const {min,max,abs,PI,sin,cos,hypot}=Math,unit=x=>min(1,max(0,x)),smooth=u=>(u=unit(u),u*u*(3-2*u))
G.Day33Scene=async function(A,hooks){
 const T=THREE,K=G.People6Kit,ids=['guest_01','guest_02','guest_03','guest_04','guest_05','guest_07','guest_09','guest_10','brand','clean','cook','tech','cinema','office','parking','valet','security'].filter(id=>G.STAFF6_DATA.models[id])
 // 현장 인물과 같은 정밀 자료 캐시를 공유한다. 시간표 전용 인물도 같은 스위치를 쓴다.
 const id36=G.Identity36?.current,full=!!G.ANS_HIGH35||!!id36 /* identity36 */
 if(!id36&&G.ANS_FACES38)for(const k of Object.keys(G.STAFF6_DATA.models)){
  if(!ids.includes(k)&&!G.STAFF6_DATA.models[k].kid)ids.push(k)
 }
 const portrait=G.ANS_FACES38
 if(portrait&&!id36)portrait.staffPlan(G.ANS_WARDROBE,A)
 const batch=G.Shared37.lease(T,{only:id36?undefined:ids,max:320,tex:512,near:K.nearBody,
  ...(full?{keep:ids.length,up:[0,0,0,0],down:[0,0,0,0],budget:Infinity}:{budget:15e4})},"DAY",K.staffBatch)
 if(id36)id36.attachBatch(T,batch,"DAY",G.STAFF6_CFG)
 // This same promise is joined by Journey33View before the first street draw.
 if(G.Open45?.active&&A.journey&&G.Journey33View&&G.Cars26)
  G.Cars26.load().then(()=>G.Cars26.everyNear()).catch(()=>{})
 await batch.loaded
 if(full&&!id36){
  await Promise.all(ids.filter(id=>batch.models[id].base).map(K.nearBody))
  await batch.prefetch(ids)
  if(ids.some(i=>batch.models[i].near!==2))throw Error('정밀 인물 불러오기 실패 '+ids.filter(i=>batch.models[i].near!==2))
 }
 if(portrait&&!id36&&!batch.wardrobe34)await portrait.layer(T,batch,'journey',a=>a.body6,a=>{
  const i=a.id-900000
  return i>0&&i<=A.staff.length?portrait.staffId(i):'journey/'+a.id
 })
 const journey=A.journey&&await G.Journey33View?.(A,T)
 const weather35=G.Weather35?.view(A,T);A.weather35=weather35
 const scene=new T.Scene(),bodies=new T.Scene(),actors=new Map(),vp=new T.Matrix4(),fr=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.8)
 if(journey)for(const m of batch.props.material){
  // Keep the built-in grip. A single transferable bag follows the same hand.
  m.vertexShader=m.vertexShader.replace(/bool tote=prop==2\.;/g,'bool tote=false;').replace(/bool tote=prop==2\.\|\|mod\(floor\(garment\.z\/256\.\),2\.\)==1\.;/g,'bool tote=false;')
 }
 // 시간표의 전시 옷과 운반 물품은 매장·현장 인물과 별도 장면이다.
 // Supply33의 표준 재질에 현장 소품과 같은 빛을 준다. 얼굴 셰이더는 그대로 둔다.
 function workLights41(){
  const rig=new T.Group(),sun=new T.DirectionalLight(0xfff4d9,.59)
  sun.position.set(4,8,3)
  rig.name='시간표 · 소품 조명'
  rig.add(new T.HemisphereLight(0xfff6e9,0xdbe4ef,.64),sun)
  return rig
 }
 const freightLights41=workLights41()
 bodies.add(batch.mesh,workLights41())
 const stage362=G.Stage362?.view(A,T,bodies)
 const night=G.Night36Scene?.view(A,T,bodies)
 const pool=new Set(),keep=x=>(pool.add(x),x)
 let key='',h=0,items=[],crew=[],clean=[],lamps=[],ropes=[],veil=null,cover=[],door=[],g=null
 if(journey&&G.AutoDoor26)A.releaseDoorSensors=G.AutoDoor26.people(()=>garage(key)?[]:A.journey.sensors(key))
 const mat=(color,opt={})=>keep(new T.MeshBasicMaterial({color,...opt}))
 const grp=(parent,x,y,z,a=0)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;parent.add(q);return q}
 let cube,cyl
 const mesh=(parent,geo,m,x,y,z,w,u,d)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,u,d);parent.add(o);return o}
 const box=(p,m,...a)=>mesh(p,cube,m,...a)
 let delivery,freight34,ledger35
 function drop(){G.MomentsB2?.release();G.People40?.cancel40();G.Service38A3?.release?.();delivery?.dispose();freight34?.dispose();freight34=delivery=ledger35=null;scene.clear();for(const x of pool)x.dispose();pool.clear();items=[];crew=[];clean=[];lamps=[];ropes=[];cover=[];door=[];key='';veil=null}
 function board(s,at){
  const [x,z,a]=at,food=s.kind==='food',dir=food?1:-1,dx=food?1.07:1.41
  const b=grp(scene,x+dx*cos(a)+dir*.43*sin(a),h,z-dx*sin(a)+dir*.43*cos(a),a+PI)
  const gold=mat(0xb59868),iron=mat(0x303b36)
  box(b,iron,0,.032,0,.68,.055,.46)
  box(b,gold,0,.55,0,.045,1.06,.045)
  const top=grp(b,0,1.28,0);top.rotation.x=-.27
  box(top,gold,0,0,0,1.16,.893,.06)
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480
  const ctx=canvas.getContext('2d'),tex=keep(new T.CanvasTexture(canvas));tex.anisotropy=4
  const paper=mat(0xffffff,{map:tex})
  for(const side of [-1,1]){
   const panel=mesh(top,keep(new T.PlaneGeometry(1,1)),paper,0,0,side*.032,1.12,.85,1)
   if(side<0)panel.rotation.y=PI
  }
  let old=''
  items.push(m=>{
   const v=A.shop(s.id,m)
   if(v.phase===old)return
   old=v.phase
   ctx.fillStyle='#13362f';ctx.fillRect(0,0,640,480)
   ctx.strokeStyle='#c1a77a';ctx.lineWidth=3;ctx.strokeRect(13,13,614,454)
   ctx.textAlign='center';ctx.textBaseline='middle'
   const text=(v,y,size,c)=>{ctx.fillStyle=c;ctx.font='700 '+size+'px Pretendard, sans-serif';ctx.fillText(v,320,y,588)}
   text('A N ’ S     /     '+s.floor,49,27,'#dcc69a')
   text(s.name,115,51,'#fff7e3')
   const both=s.windows.length===2
   s.windows.forEach(([o,l,e],i)=>text(A.hh(o)+' – '+A.hh(e,true),both?189+i*52:211,49,'#ffffff'))
   text('주문 마감  '+s.windows.map(w=>A.hh(w[1])).join(' · '),307,36,'#f4dbac')
   ctx.fillStyle=v.order?'#dae4ca':'#ffc78f';ctx.fillRect(28,354,584,92)
   text(v.phase==='break'?v.sign+'  '+A.hh(v.next)+' 재개':v.sign,403,48,'#142f28')
   tex.needsUpdate=true
  })
 }
 function rope(p,w=1.75){
  const root=grp(scene,p[0],h,p[1],p[2]||0),brass=mat(0xc5a15f),r=mat(0x8c2330)
  for(let x of [-w/2,w/2]){mesh(root,cyl,brass,x,.46,0,.027,.92,.027);mesh(root,cyl,brass,x,.025,0,.153,.05,.153);mesh(root,keep(new T.SphereGeometry(.067,12,8)),brass,x,.962,0,1,1,1)}
  const c=new T.CatmullRomCurve3([[-w/2,.88,0],[0,.64,0],[w/2,.88,0]].map(p=>new T.Vector3(...p)))
  mesh(root,keep(new T.TubeGeometry(c,18,.034,8,false)),r,0,0,0,1,1,1)
  ropes.push(root)
 }
 function service(s){
  // A folding spare chair on the service mat. The built-in seat batch stays untouched.
  const [x,z,a]=s.gate,p=grp(scene,x+sin(a)*1.03-cos(a)*1.46,h,z+cos(a)*1.03+sin(a)*1.46,a)
  const wood=mat(0x8f5c42),linen=mat(0xc79f78),metal=mat(0xb3aba2),head=mat(0x6f9e9a)
  // Stack on the adjacent service table, with the seat resting on its top.
  const table=grp(p,0,0,.639)
  box(table,wood,0,.746,0,.61,.052,.45)
  mesh(table,cyl,metal,0,.362,0,.055,.714,.055)
  mesh(table,cyl,metal,0,.021,0,.217,.042,.217)
  const chair=grp(p,0,.46,0)
  box(chair,linen,0,0,0,.428,.08,.42)
  for(const x of [-.183,.183])for(const z of [-.174,.174])box(chair,wood,x,-.238,z,.037,.436,.037)
  for(const x of [-.183,.183])box(chair,wood,x,.174,-.191,.035,.4,.035)
  box(chair,wood,0,.305,-.19,.42,.166,.044)
  const mop=grp(p,0,0,0);box(mop,head,0,.04,.23,.45,.069,.16)
  const shaft=box(mop,metal,0,.624,0,.024,1.31,.024);shaft.rotation.x=-.36
  const f=s.windows.at(-1)[2]
  items.push(m=>{
   const u=smooth((m-f)/5)*smooth((1660-m)/5)
   chair.position.y=.46+.352*u+.55*sin(PI*u);chair.position.z=.711*u;chair.rotation.x=PI*u
   mop.position.x=.63+.41*sin(m*2);mop.position.z=.32+.24*cos(m*2);mop.rotation.y=sin(m*2)*.54
   mop.visible=m>=f+5&&m<f+24
  })
 }
 function init(k){
  plates40?.dispose();plates40=null
  drop();last47=null;key=k;g=A.data.floors[k]||{h:0};h=g.h
  // 층을 바꾸면 drop()에서 물류 장면만 비워지므로 같은 조명을 다시 붙인다.
  scene.add(freightLights41)
  cube=keep(new T.BoxGeometry(1,1,1));cyl=keep(new T.CylinderGeometry(1,1,1,16))
  if(k==='OUT'||/^B[2345]$/.test(k))return
  const list=g.shops.map(id=>A.shops[id])
  for(const s of list)if(s.gate){board(s,s.gate);if(!A.night36)service(s)}
  const white=mat(0xe2ded3),edge=mat(0xac967a),light=mat(0xffe5a6)
  for(const [id,x,z,w,d,a,top,low=0,lowTop=top] of g.counters){   // low = 오른쪽 끝 낮은 상판 길이, lowTop = 그 높이
   const r=grp(scene,x,h+top+.076,z,a),blanket=grp(r,0,0,0)
   box(blanket,white,0,.026,0,w+.038,.203,d+.04)
   for(let dx of [-1,1])box(blanket,edge,dx*w*.44,.132,0,.022,.011,d+.04)
   const lamp=box(r,light,0,-.148,d/2-.004,w-.05,.02,.02)   // 영업 중 불: 상판 턱 바로 밑 앞면에 붙임(전에는 상판 위 9 cm 공중에 떠서 손님 몸을 가로질렀음, 12/27)
   if(id)items.push(m=>{const v={...A.shop(id,m)};v.cover=G.Home38?.cover(k,x,z,m)??A.night36?.cover(id,m)??v.cover??(v.open?0:1);blanket.visible=v.cover>.001;blanket.scale.x=max(.001,v.cover);blanket.position.x=(1-v.cover)*w/2;lamp.visible=v.open})
  }
  for(const p of g.esc)rope([p[0],p[1],0],1.44)
  if(g.doors.length&&k!=='7F')for(const p of g.doors)rope(p,min(2.1,p[3]||1.8))
  if(!g.esc.length&&!g.doors.length)for(const p of g.ev)rope([p[0],p[1],PI/2])
  const tint=mat(0x051226,{transparent:true,opacity:0,depthWrite:false,depthTest:false})
  // 불 끈 어둠은 건물 안에만. 화면 전체를 덮으면 낮인데 길과 하늘까지 어두워짐(12/27). 볼록한 기둥의 뒷면만 그려 한 번씩만 덮음
  const B=(G.PEOPLE_FLOOR?.[k]?.D.boundary||[]).map(p=>[p[0],p[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=L=>{const H=[];for(const p of L){while(H.length>1&&(H.at(-1)[0]-H.at(-2)[0])*(p[1]-H.at(-2)[1])-(H.at(-1)[1]-H.at(-2)[1])*(p[0]-H.at(-2)[0])<=0)H.pop();H.push(p)}H.pop();return H}
  if(B.length>2){
   const H=[...half(B),...half(B.slice().reverse())],shape=new T.Shape(H.map(p=>new T.Vector2(p[0],-p[1]))),geo=keep(new T.ExtrudeGeometry(shape,{depth:3.2,bevelEnabled:false}))
   tint.side=T.BackSide;veil=new T.Mesh(geo,tint);veil.rotation.x=-PI/2;veil.position.y=h;scene.add(veil);veil.frustumCulled=false;veil.renderOrder=100
  }
 }
 const frVisible=(x,z,y=h)=>{test.center.set(x,y+.8,z);return fr.intersectsSphere(test)}
 function actor(q,t,px){
  let a=actors.get(q.id)
  if(!a){a=K.actor46({id:q.id});K.dress(a,q.staff?'server':'guest','B',K.rng32(q.id+1933));Object.assign(a,{stature:1,build:1,role:q.staff?'staff':'guest',side:1,hand6:[0,0,0,0],due:Infinity,waitPose6:0,blend:1});actors.set(q.id,a)}
  if(G.People40&&q.room40)a.board36=q.board36
  let seated=q.act==='eat'||q.act==='film'||q.act==='sit'
  if(a.body6!==q.body){a.wear6=null;a.paint6=null}
  a.body6=q.body;a.x=a.rx=q.x;a.y=a.ry=q.z;a.a=a.ra=q.yaw||0;a.lift6=q.lift||0
  a.screenHeight=px;a.walk=q.walk?1:0;a.speed=a.walk*1.19;a.sit4=seated?1:q.sitting||0;a.seatH=q.seat35??.46;a.phase=(t*1.06+q.id*.4)%1
  a.bow38=q.salute38||0;a.hasBag=!!q.bag;a.state=seated?'eat':q.staff?'duty':'view';a.pose=seated?11:q.act==='pay'?13:q.act==='mop'?17:q.act==='farewell'?15:q.bag?21:10
  a.target=null;a.slot=null;a.mouth6=null;a.handover=0;a.blend=1
  if(q.act==='eat'){
   const phase=t*.93+q.id*.81
   a.slot={q:[q.x,q.z,q.yaw]}
   a.pose=q.shop==='16B'||q.shop==='16C'||q.shop==='7F-39'||q.shop==='7F-40'?16:18
   a.mouth6={lift:smooth((cos(phase)-.05)/.91),scoop:smooth((-cos(phase)-.25)/.7)}
   a.hasBag=false
  }else if(q.act==='pay'){
   a.state='pay';a.handover=.38;a.blend=smooth(min(q.u,1-q.u)*4)
   a.target=[q.x+.43*sin(q.yaw)+.11*cos(q.yaw),q.z+.43*cos(q.yaw)-.11*sin(q.yaw),.995]
  }else if(q.act==='load'){
   const u=smooth((q.u-.06)/.6)
   a.pose=13;a.state='bag';a.handover=q.u;a.blend=smooth(min(q.u,1-q.u)*4)
   a.target=[q.x+.48*u*sin(q.yaw),q.z+.48*u*cos(q.yaw),.78+.29*u]
  }
  a.trip33=q;id36?.dayActor(key,q,a)
  return a
 }
 function locals(k,m,out,serviceOnly=false,walking){
  if(serviceOnly&&G.Home38?.live?.key===k)return
  if(A.night36)return A.night36.locals(k,m,out,serviceOnly,walking)
  if(!g.walk?.length)return
  const s=g.shops.map(id=>A.shops[id])
  const on=A.staff.filter(v=>A.duty(v,m)===k)
  for(let i=0;i<on.length;i++){
   const a=on[i],q=a.shop&&A.shops[a.shop],v=q&&A.shop(q.id,m)
   let p=g.staff[(a.floor===k?A.staff.filter(b=>b.floor===k).indexOf(a):i)%g.staff.length],act='work'
   if(walking?.has(a.id))continue
   const post=k===a.floor&&G.Service38A3?.post?.(a.id)
   if(post)p=[post[0],post[1],p?.[2]||0]
   if(k==='14F'&&a.floor!==k)act='sit'
   if(q?.gate&&q.floor===k&&['mop','chairs','farewell'].includes(v.action)&&on.find(o=>o.shop===q.id)===a){
    const [x,z,r]=q.gate;act=v.action
    p=[x+sin(r)*.43-cos(r)*1.16,z+cos(r)*.43+sin(r)*1.16,r+(act==='farewell'?PI:0)]
   }
   if(serviceOnly&&(act==='work'||act==='sit'))continue
   out.push({staff:true,id:900000+a.id,x:p[0],z:p[1],yaw:p[2],body:a.job,act})
  }
  if(A.state(m).cleanup&&g.walk.length>=2){
   for(let i=0;i<2;i++){
    const route=s[i%s.length]?.routes?.[0]?.in||g.walk
    const w=(1+sin(m*.033+i*PI))*max(0,route.length-1)*.5
    const n=max(0,min(route.length-2,Math.floor(w))),l=route[n],p=route[n+1]||l,u=w-n
    out.push({staff:true,id:909000+i,x:l[0]+(p[0]-l[0])*u,z:l[1]+(p[1]-l[1])*u,yaw:Math.atan2(p[0]-l[0],p[1]-l[1])+(cos(m*.033+i*PI)<0?PI:0),body:i?'security':'clean',act:i?'patrol':'mop',walk:true})
   }
  }
  if(A.journey)return
  for(const shop of s){
   if(!shop.gate)continue
   const state=A.shop(shop.id,m);if(!state.open)continue
   const [x,z,r]=shop.gate,[o,l,e]=state.window
   for(let j=0;j<min(4,shop.routes.length);j++){
    if(!shop.routes[j].seat)continue
    const [X,Z,yaw]=shop.routes[j].seat
    if(m<o+j*3||m>=e-7-j*4)continue
    out.push({id:31000+A.data.roster.indexOf(shop)*10+j,body:ids[j],act:'eat',x:X,z:Z,yaw})
   }
   if(!state.order){
    const last=m>e-7,u=last?(m-e+7)/7:abs(1-((m-l)%7)/3.5),q=last?u*2.77-.44:.8+u*1.74
    out.push({id:41000+A.data.roster.indexOf(shop),body:ids[6],act:last?'exit':'turn',x:x-sin(r)*q,z:z-cos(r)*q,yaw:r+PI*(last?1:smooth(((m-l)%7-3)/1)),walk:true})
   }
  }
 }
 // 매장 손님은 닫는 시각에 한꺼번에 사라지지 않고, 하던 일을 마치고 에스컬레이터·승강기로 나감. 다 나갈 때까지(늦어도 35분) 그대로 그림
 A.crowd=(k,m=A.minute)=>{if(G.Home38?.local(k,m))return true;if(k==='OUT'||!A.data.floors[k])return false;const F=A.floor(k,m);if(F.retail)return true;const H=G.Audit36?.hours(k)[2]||1200;return m>=1200&&m<H+35&&!(m>=H+6&&!G.People6?.live?.sim?.active?.some(a=>a.role==='guest'))}
 let plates40,last47=null // 두 박자(rest26.js): 쉬는 장에 다시 그릴 것
 function paint(k,R,camera,C){
  if(k!==key)init(k)
  if(garage(k)){
   const m=A.minute,staff=[],mom=k==='B2'&&G.MomentsB2
   /* 지하 2층 로비 손님(People6): 차고 갈래가 먼저 돌아 나가 12/27 04:12 부터 셈만 하고 안 그려졌음 — 다른 층과 같은 조건으로 먼저 그림(끄기 &b2crowd=0) */
   if(k==='B2'&&!G.Home38?.dawn?.(m)&&A.crowd(k,m)&&G.People6?.live?.key===k&&G.People6.live.on&&!/[?&]b2crowd=0(&|$)/.test(location.search))G.Life20.paint(k,R,camera,C)
   G.Service38A3?.collect?.(k,m,staff,C)
   G.People40?.round(k,m,staff,C)
   if(mom){
    camera.updateMatrixWorld();fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    mom.collect(A,m,staff,frVisible)
   }
   const garage41=/^B[345]$/.test(k)&&G.MomB3B5?.frame(k,m,staff,bodies)
   A.picking=[];A.lastFrame={floor:k,m,draw:staff.length,people:staff.length,cars26:true}
   if(!staff.length&&!mom?.hasProps&&!garage41)return
   const draw=staff.map(q=>actor(q,m/2.4,full?1050:420)),clear=R.autoClear
  if(garage41)G.MomB3B5.finish(draw)
   try{
    R.autoClear=false;K.setup(false,h)
    if(mom)for(const a of draw)if(a.trip33.mom)mom.pose(a,a.trip33,m/2.4,K)
    batch.mesh.visible=!!draw.length;if(draw.length){const put=()=>batch.update(draw,draw.length,m/2.4);G.ANS_Crowd34?.around?G.ANS_Crowd34.around(batch,camera,put):put()}
    if(mom)mom.draw(T,bodies,batch,draw,h)
    R.render(bodies,camera)
   }
   finally{R.autoClear=clear}
   return
  }
  const m=A.minute,F=k==='OUT'?null:A.floor(k,m),list=[]
  camera.updateMatrixWorld();fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(let fn of items)fn(m)
  for(let r of ropes)r.visible=F.rope||!F.escalator&&g.esc.length>0&&k==='7F'
  if(F&&G.MomBLD&&k.endsWith('F')){
   const i=parseInt(k),w=G.MomBLD.light(i,m)
   if(m>=555&&m<620)F.lights=.4+.49*w
   if(m>=1200&&m<1325&&!F.allowed)F.lights=Math.max(.115,.62*w)
   if(k==='11F'&&m>=1200&&m<1460)F.lights=Math.max(F.lights,.44*w)
  }
  if(veil){veil.material.opacity=(1-F.lights)*(A.state(m).sky?.6:.5);veil.visible=veil.material.opacity>.002}
  // 매장 영업 중에는 ci/17의 현장 인원과 층별 행동을 유지한다.
  // 추적 방문객은 계속 같은 여정에서 그리며 마감 이후에는 시간표가 인원을 맡는다.
  // 닫혀 있을 때 들어온 층이 문을 열면(또는 그 반대) 그 층 사람을 다시 부름
  const L=G.People6?.live;if(L?.key===k&&L.on&&!L.again&&A.crowd(k,m)&&L.sim?.frames?.[k]?.p.closed36&&!G.People6.off){L.again=true;setTimeout(()=>G.Life20.onFloor(k))}
  const dawn=G.Home38?.dawn?.(m)
  const local=!dawn&&A.crowd(k,m)&&G.People6?.live?.key===k&&G.People6.live.on
  if(local){
   if(plates40&&plates40.scene!==L.scene){plates40.dispose();plates40=null}
   if(!plates40&&['7F','11F','16F'].includes(k))plates40=G.Dining40?.localView(T,L,k)
   if(!plates40||L.holds47?.())G.Life20.paint(k,R,camera,C)
   else {
    const prior=L.scene.onBeforeRender
    L.scene.onBeforeRender=function(...args){prior?.apply(this,args);plates40.before()}
    try{G.Life20.paint(k,R,camera,C)}finally{L.scene.onBeforeRender=prior}
   }
  }
  if(last47&&last47.k===k&&last47.local===!!local&&last47.dawn===!!dawn&&last47.cargo===(local||dawn?null:freight34)&&G.Lag47?.skip('하루')){
   const {draw,cargo,kitchen}=last47,clear=R.autoClear,reset=R.info.autoReset
   R.autoClear=false;R.info.autoReset=false
   try{
    if(!cargo&&(items.length||ropes.length||veil||delivery?.root.visible))R.render(scene,camera)
    if(journey)journey.vehicles(k,R,camera,m)
    if(draw.length||kitchen||cargo||k!=='OUT'){
     if(cargo)R.render(scene,camera)
     if(draw.length){const put=()=>G.Flow48?.on?batch.show48():batch.again47();G.ANS_Crowd34?.around?G.ANS_Crowd34.around(batch,camera,put):put()}
     R.render(bodies,camera)
     journey?.held(draw,batch,R,camera,m,h)
    }
    night?.light(k,m,R,camera,h)
    weather35?.show(k,R,camera)
   }finally{R.autoClear=clear;R.info.autoReset=reset}
   return
  }
  last47=null
  if(dawn){if(k!=='OUT')list.push(...G.Home38.night(k,m))}
  else if(k!=='OUT'){
   if(G.Audit39?.onShift)G.Audit39.onShift(k,m,list,C,locals,local)
   else locals(k,m,list,local,G.Service38A3?.collect?.(k,m,list,C))
   G.People40?.round(k,m,list,C)
  }
  if(!dawn&&k!=='OUT')G.MomBLD?.crew?.(k,m,list,A) // 건물 G8·G9
  if(journey&&!dawn)journey.collect(k,m,list,camera,C)
  if(k==='OUT'&&G.MomBLD?.atFront(m)){
   const doorStaff=G.MomBLD.front(m)
   G.Home38?.street?.correct(doorStaff,m)
   for(const a of doorStaff){
    if(a.walk)a.salute38=0
    list.push(a)
   }
  }
  // One continuous security post, independent of the mobile patrol.
  if(G.MomBLD&&k==='1F'&&A.night36&&G.Supply33&&frVisible(267.725,-51.01))
   list.push({id:927100,x:267.725,z:-51.01,yaw:Math.PI/2,body:'security',staff:true,act:'work',deskBLD:true})
  if(!dawn)stage362?.collect(k,m,list,h,C)
  weather35?.before(k,m,list)
  const kitchen=dawn?null:G.Kitchen33Scene?.(G.supply33,k,T,bodies,list,frVisible,C)
  // 개점 전과 마감 뒤에도 운반 직원은 현장 손님을 부르지 않고 같은 장부를 쓴다.
  // G1. Home38 owns the night shift, not the north dock. The 05:00
  // frozen and 05:27 ambient trips already exist in the supply ledger.
  const showFreight=!local&&(!dawn||!!G.MomBLD&&k==='OUT'&&m>=299&&m<360)
  if(showFreight&&G.supply33&&ledger35!==G.supply33){
   delivery?.dispose();freight34?.dispose()
   ledger35=G.supply33
   freight34=G.Cart34?.mount(T,scene,k,ledger35.opt.cartOptions34?.(k))
   delivery=freight34?null:G.Supply33.view(T,scene)
  }
  if(delivery){
   delivery.root.visible=showFreight
   if(showFreight)delivery.render(G.supply33,k==='OUT'?'outside':k)
  }
  if(freight34)freight34.layer.root.visible=!local&&!dawn
  const px=full?1050:.86*(R.domElement.clientHeight||R.domElement.height/R.getPixelRatio())*camera.projectionMatrix.elements[5]
  // 여정과 식사 명단에 같은 번호가 있을 때 마지막 자세를 한 번만 그린다.
  if(k==='14F'&&list.length){
   const ids38=new Map()
   for(const a of list)if(a.id!=null&&(!ids38.get(a.id)?.phase35||a.phase35))ids38.set(a.id,a)
   let n=0
   for(const a of list)if(a.id==null||ids38.get(a.id)===a){list[n++]=a;ids38.delete(a.id)}
   list.length=n
  }
  const draw=list.filter(a=>frVisible(a.x,a.z,h+(a.lift||0))).map(q=>actor(q,m/2.4,px))
  stage362?.pose(draw,h,m)
  const cargo=local||dawn?null:freight34
  cargo?.before(draw,g,px,K.dress,320)
  const clear=R.autoClear,reset=R.info.autoReset;let snap=false
  R.autoClear=false;R.info.autoReset=false
  try{
   if(!cargo&&(items.length||ropes.length||veil||delivery?.root.visible))R.render(scene,camera)
   if(journey)journey.vehicles(k,R,camera,m)
   if(draw.length||kitchen||cargo||k!=='OUT'){
    K.setup(!/^B/.test(k)&&k!=='OUT',h)
    batch.mesh.visible=draw.length>0
    id36?.pickList(k,draw,camera,h)
    if(draw.length){const put=()=>batch.update(draw,draw.length,m/2.4);/* 층 안에 겹쳐 그리는 시간표 사람도 반 점 규칙(12/27: 여기만 빠져 7F 193만·1F 114만 세모가 늘 온 모양이었음) */G.ANS_Crowd34?.around?G.ANS_Crowd34.around(batch,camera,put):put()}
    if(draw.length)weather35?.build(k,m,draw,batch,camera,R.outputEncoding)
    if(cargo){cargo.draw(batch,draw);R.render(scene,camera)}
    kitchen?.draw(batch,draw)
    night?.draw(k,m,batch,draw,h,frVisible)
    stage362?.draw(k,m,batch,draw,h,frVisible)
    snap=!draw.length||!!batch.again47&&(G.Flow48?.on?batch.capture48()&&batch.show48():!!G.Lag47?.beat.on&&!!batch.keep47())
    R.render(bodies,camera)
    journey?.held(draw,batch,R,camera,m,h)
   }
   night?.light(k,m,R,camera,h)
   if(!draw.length)weather35?.build(k,m,draw,batch,camera,R.outputEncoding)
   weather35?.show(k,R,camera)
   if(snap)last47={k,local:!!local,dawn:!!dawn,draw,cargo,kitchen:!!kitchen}
   if(snap)G.Lag47?.did('하루')
   A.lastFrame={floor:k,m,draw:draw.length,people:list.length,precision:batch.near(),lights:F?.lights,rope:!!ropes.find(v=>v.visible),shops:F?.open}
  }finally{R.autoClear=clear;R.info.autoReset=reset}
 }
 A.redraw=hooks.redraw
 A.owns=k=>k==='OUT'||!A.crowd(k)||G.People6?.live?.key!==k
 let stair=0
 A.stairsTime=t=>{if(A.state().escalator)stair=t;return stair}
 A.elevator=(car,id,k,base,floor)=>{
  if(G.Home38?.car(car,id,k,floor))return
  if(G.Service38A3?.elevator?.(car,id,k,floor,A.minute))return
  if(A.night362?.elevator(k,id,car))return
  if(A.lift35?.apply(id,k,car))return
  if(A.night36?.freight?.elevator(k,id,car,floor))return
  if(!A.data.floors[k]||!/고객 EV/.test(id)||garage(k))return
  const stop=A.journey?.liftAt?.(k,id,A.minute)
  if(stop){car.h=floor;car.open=stop.open;return}
  if(A.state().escalator)return
  if(id!=='A.고객 EV 1'||!A.floor(k).allowed){car.open=0;return}
  const u=(A.minute%18)/18
  car.h=floor*(u<.5?smooth(u*3):smooth((1-u)*3));car.open=unit(min(u-.34,.66-u)*24)
 }
 return {paint,outside:(r,c)=>paint('OUT',r,c),drop}
}
})(globalThis)
