/* AN'S 36 · 35의 실제 옷장, 상점 줄, 사람 번호와 접점 예약을 그대로 사용 */
;(function(G){
'use strict'
const O=G.Outfit35,D=G.O36_DATA,W=G.ANS_WARDROBE
if(!O||!D||G.Outfit36)return
for(const r of D.extra)if(!O.rows.some(x=>x[0]===r[0]&&x[2]===r[2]))O.rows.push(r)
const {hypot,atan2,sin,cos,PI,max,min,abs}=Math,point=a=>[a.x,a.y],dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,t)=>a+(b-a)*t
const ease=x=>{x=min(max(x,0),1);return x*x*(3-2*x)}
// 골반과 등, 머리, 다리에 같은 회전을 적용한다. 하체가 먼저 걸터앉은 뒤 어깨가 내려간다.
function bedPose(a,m,j){
 const {bed:[x,z,yaw,top],k}=a.bed36
 const ang=-PI*.5*ease((k-.16)/.84),r=sin(ang),c=cos(ang),dx=sin(yaw),dz=cos(yaw)
 const y=.88*a.stature,dy=lerp(y,top+.117,ease((k-.11)/.89))
 for(let b=j;b<j+288;b+=12)for(let t=0;t<4;t++){
  const i=b+t,h=t===3,X=m[i]-(h?a.rx:0),Z=m[i+8]-(h?a.ry:0),Y=m[i+4]-(h?y:0),v=X*dx+Z*dz
  const offset=v*(c-1)+r*Y
  m[i]=X+dx*offset+(h?lerp(a.rx,x,k):0)
  m[i+8]=Z+dz*offset+(h?lerp(a.ry,z,k):0)
  m[i+4]=Y*c-r*v+(h?dy:0)
 }
}
function makeFloor({f,make,active,go,stop,decide,release,book,leaveChair,touch,outfit35:o,hands}){
 const key=f.key,rows=D.rooms.filter(x=>x[0]===key),nav=f.nav
 if(!rows.length)return
 const rooms=new Map(rows.map(r=>[r[1],{r,key,room:r[1],open:null,staff:null,stock:[],round:0,next:0}]))
 const log=[],stock=new Map(),sales=[],guests=new Set(),owners=new Map(),jobs=new Set(),nearby=new Set()
 let now=0,next=.24,seq=0,view=null
 const note=(u,stage,extra={})=>{
  const p=u.a.party29
  log.push({t:+now.toFixed(3),stage,shop:u.shop?.room,kind:u.kind,visitor:u.a.id,group:p?.id,pair:p?.kind,child:p?.child?.id,
   staff:u.shop?.staff?.id,serial:u.serial36,sku:u.sku?.id,color:u.sku?.색,...extra})
  if(log.length>4096)log.splice(0,1024)
 }
 function valid(v,a,d=.61){
  return v&&nav.free(v[0],v[1],.27)&&nav.nearest(v[0],v[1],1.09)>=0&&!nav.near(v[0],v[1],a,d)
 }
 function side(p,a,sign=1,r=.95){
  let [x,z,yaw]=p
  for(const t of [r,r+.28,r+.52,r+.8])for(const b of [1,-1])for(const k of [-.2,-.58,.18]){
    let s=b*sign*t,X=x+cos(yaw)*s+sin(yaw)*k,Z=z-sin(yaw)*s+cos(yaw)*k,v=[X,Z,atan2(x-X,z-Z)]
    if(valid(v,a,.62)&&nav.line(x,z,X,Z,.21))return v
  }
 }
 function staff(){
  for(const m of rooms.values()){
   const r=m.r
   let p=[r[9],...r[10]].find(x=>valid(x,null,.8)&&dist(x,r[4])>.81)||side(r[4],null,-1,1.36)
   if(!p)continue
   p=[...p.slice(0,3),-1]
   let a=m.staff=make(f,'patrol',p)
   a.assistant=true;a.kind6='판매';a.store36=m.room;m.home=p
   stop(a,'salesReady36')
   for(let v of f.visits)if(dist(v.q,p)<.55&&!v.owner){v.owner=a;m.stand=v;break}
  }
 }
 // 실제 party29만 허용한다. 선두의 길찾기는 원래 엔진이 맡고 가족은 보호자를 따라간다.
 function regroup(a){
  const g=a.party29
  if(!g)return false
  stop(a,'partyWalk');g.until=g.rest=g.waiting=0;g.heading=a.a;g.next=0;g.spread=0
  for(const b of g.list){b.jam29=b.evade29=0;b.intent29='walk';b.nod35=0;b.look29=null}
  return true
 }
 function guard(g){return g.list.find((a,i)=>i>0&&a!==g.child)||g.lead}
 function leash(a,x,z){
  const g=a.party29
  if(!g?.child)return false
  const adult=guard(g),other=a===g.child?adult:a===adult?g.child:null
  if(!other)return false
  const d=hypot(x-other.x,z-other.y)
  return d>1.6&&d>hypot(a.x-other.x,a.y-other.y)+.00001
 }
 function follow(g,frame,{watch,trail,follow,drift}){
  const a=g.lead,u=a.o35?.u||a.v36?.u
  if(!u)return false
  const looking=!a.goal&&!(a.o35?.hidden||u.native),b=guard(g)
  g.heading=a.a;g.spread=0;trail(g)
  for(let i=1;i<g.list.length;i++){
   const m=g.list[i],d=hypot(a.x-m.x,a.y-m.y)
   if(m===g.child&&b!==a){
    let gap=hypot(b.x-m.x,b.y-m.y)
    if(gap>.9)drift(m,b.x,b.y,1.1,.68);else watch(m,b,'guardian')
   }else if(looking&&d<2.22){
    if(d<.78)drift(m,2*m.x-a.x,2*m.y-a.y,.79,.01)
    watch(m,a,'browse')
    if(!u.nodded&&m===b&&['비춰 보기','체험','착용','색 비교'].includes(u.phase)){
      u.nodded=now;note(u,'일행 끄덕임',{member:b.id})
    }
    m.nod35=u.nodded&&now-u.nodded<1.2?.15*Math.sin(PI*(now-u.nodded)/.6):0
   }else if(d>2.3&&nav.line(m.x,m.y,a.x,a.y,.24))drift(m,a.x,a.y,1.21,.8)
   else follow(g,i)
  }
  return true
 }
 function mismatch(s,p){
  const it=stock.get(s.i)
  return it&&it.season===W.season()&&it.who!==p.누구
 }
 function pick(r,p,s){
  const it=stock.get(s.i)
  if(it&&it.season===W.season()&&it.who===p.누구)return it.sku
  return O.pick(p,r[1],key+'_'+s.fixture+'_'+s.i)
 }
 function allow(r){
  const shop=rooms.get(r[3])
  return !!shop&&!shop.open&&!shop.stock.length&&shop.next<=now&&(!api.only||api.only.has(r[2]))
 }
 function pool(list,r,v){
  const store=stock.get(r[2])
  let score=a=>dist(point(a),v)-(a.party29?8:0)+(store?.who&&a.look34&&store.who!==a.look34.누구?8:0)
  return list.filter(a=>!a.wc33&&!a.errand36&&!a.moment17&&!a.o35&&!a.store36&&!a.age29&&!a.v36&&!a.give6&&!a.host6&&!a.pair&&(!a.party29||a.party29.lead===a)).sort((a,b)=>score(a)-score(b))
 }
 function item(u){
  const i=u.s.i,prev=stock.get(i)
  const serial=prev?.season===W.season()&&prev.sku.id===u.sku.id&&prev.who===u.p.누구?prev.serial:key+'-'+i+'-'+(++seq)
  u.serial36=serial
  const rec={serial,sku:u.sku,p:u.p,who:u.p.누구,season:W.season(),kind:u.kind,s:u.s,place:'shelf',u}
  stock.set(i,rec);u.unit36=rec
 }
 function move(u,place){
  const it=u.unit36
  if(!it||it.place===place)return
  it.place=place;note(u,place,{spot:u.s.i})
 }
 function begin(u){
  const shop=u.shop=rooms.get(u.r[3]);shop.open=u;shop.round++;guests.add(u)
  item(u);note(u,'진열',{spot:u.s.i})
  u.size36=u.kind==='신발'?Math.round(u.a.stature*50)+(u.p.누구==='여'?195:215):u.a.stature<.94?'S':u.a.stature<1.01?'M':'L'
  u.shade36=O.pick(u.p,u.kind,key+'_'+u.s.fixture+'_'+u.s.i,1)
  if(u.kind==='반지')u.shade36={...u.shade36,색:0xd0d4d9}
  request(shop,u)
 }
 function finish(u,how){
  if(!u.shop)return
  if(how!=='구매')move(u,'shelf')
  note(u,how);releaseVisit(u)
 }
 function sold(u,restore){
  if(!u.shop||!u.unit36)return false
  const it=u.unit36
  move(u,'bag');const sale={serial:it.serial,id:it.sku.id,color:it.sku.색,owner:u.a.id,bag:o.transactions.at(-1)?.bag,time:now}
  sales.push(sale);(u.a.bagContents36??=[]).push(sale);u.a.packed36={serial:it.serial,p:it.p,sku:it.sku,kind:it.kind};u.a.carry6=null;u.a.bag35=null;u.a.hasBag=true
  u.shop.stock.push({u,restore});return true
 }
 function releaseVisit(u){
  u.done=true;guests.delete(u);u.shop.open=null;u.shop.next=now+3
  if(u.unit36)u.unit36.u=null
 }
 function compare(u){
  const m=u.shop
  return !!(m?.staff?.v36&&m.staff.v36.u===u&&!u.compared&&now-u.start<12)
 }
 function reach(a,w,delay=.7,open=false){
  const task=a.v36
  if(!task.grip)task.grip=hands.make(a,-1)
  task.grip.to(now,delay,w?{at:w,dir:[.15,-.36,.74],look:w,tag:'매장 체험',grip:open?.14:.58}:{})
 }
 function beside(m,p,a,r){
  // 스카프 쇼윈도는 반대편 끝에 직원문이 있어 그 앞을 응대 자리로 쓰지 않는다.
  if(m.room==='2F-09')for(const dx of [1.03,1.22,.86,1.41]){
   const v=[p[0]-dx,p[1]-.23,atan2(dx,.23)]
   if(valid(v,a,.56)&&nav.line(p[0],p[1],v[0],v[1],.19))return v
  }
  const v=side(p,a,-1,r)
  if(v)return v
  // 소파 자리는 좌석의 통행 금지 영역 안에 있다. 해당 좌석 한 개만 시선 검사에서 뺀다.
  const chair=m.r[7]>=0?f.rests[m.r[7]]?.q?.[3]:-1
  for(const d of [.85,1.08,1.28,1.55,1.74])for(const extra of [0,1,-1,2,-2,3,-3,4]){
   const yaw=p[2]+extra*PI/4,x=p[0]+d*sin(yaw),z=p[1]+d*cos(yaw)
   const q=[x,z,yaw+PI]
   if(valid(q,a,.56)&&nav.line(p[0],p[1],x,z,.16,chair))return q
  }
 }
 function request(m,u){
  if(!m?.staff||m.staff.v36)return
  const aim=u.s?[u.s.x,u.s.z,u.s.a]:u.shop.r[4]
  let goal=beside(m,aim,m.staff,1.03)
  if(!goal)return
  assign(m.staff,u,'인사하러',goal,true)
 }
 function assign(a,u,step,p,employee=false){
  let v=a.v36={u,employee,tries:0};jobs.add(a)
  target(a,step,p);return v
 }
 function target(a,step,p){
  const v=a.v36;v.task=step;v.point=p;v.from=now;v.until=Infinity;v.tries=0
  if(!v.employee)v.u.phase=step
  go(a,'visit36',[...p.slice(0,3),p[3]??-1])
 }
 function wait(a,step,duration,pose=10){
  const v=a.v36;v.from=now;v.task=step;v.until=now+duration
  if(!v.employee)v.u.phase=step
  stop(a,'visit36',pose)
 }
 function salesEnd(a){
  const m=rooms.get(a.store36)
  if(m&&dist(m.home,point(a))>.21&&valid(m.home,a,.53)){a.v36.carry=null;target(a,'매장으로',m.home)}
  else idle(a)
 }
 function idle(a){
  a.nod35=a.bow36=0;a.reach6=null;a.v36=null;jobs.delete(a);stop(a,'salesReady36')
 }
 function arrive(a){
  const v=a.v36,{u,task}=v,m=u.shop
  if(v.employee&&u.done&&!v.fill&&task!=='매장으로')return salesEnd(a)
  switch(task){
   case '인사하러':
    wait(a,'인사',1.21);note(u,'직원 인사');break
   case '치수 찾으러':
    wait(a,'치수',1.3);reach(a,hands.world(a,[-.12,1.07,.416]));note(u,'치수 확인',{size:u.size36||m.r[2]});break
   case '색상 전달':
    wait(a,'색 비교',2.2);u.compared=true;note(u,'다른 색 제시',{shade:v.carry?.색});break
   case '보충 출발':
    wait(a,'보충 꺼내기',1.1);reach(a,hands.world(a,[-.14,1.15,.37]));break
   case '보충 이동':
    wait(a,'직원 진열',1.44);reach(a,u.s.at,1.04);note(u,'직원 진열 시작');break
   case '매장으로':idle(a);break
   case '다른 색 원위치':wait(a,'정리',1.05);reach(a,hands.world(a,[-.1,1.04,.38]));break
   case '체험하러':
    wait(a,'체험',m.r[3]==='bed'?9.6:6.2,m.r[3]==='sit'?11:10)
    if(m.r[3]==='sit'){a.sat6=now;stop(a,'sit',11)}
    else if(m.r[3]==='touch')reach(a,m.r[5],1.1,true)
    note(u,'체험',{fixture:m.r[6]});break
  }
 }
 function retry(a){
  const v=a.v36;if(!v)return
  const {u,point:p}=v
  if(v.tries++<2){
    let d=v.employee&&v.task!=='보충 이동'?side(p,a,1,.72):null
    go(a,'visit36',d?[...d,-1]:[...p.slice(0,3),p[3]??-1]);return
  }
  if(v.employee){
   if(v.fill){v.fill.assigned=false;v.fill.later=now+2;note(u,'직원 보충 재배정')}
   idle(a)
  }else{note(u,'체험 경로 재배정');finishExtra(a)}
 }
 function finishExtra(a){
  const v=a.v36,u=v.u
  if(u.seat){leaveChair(a);release(a)}
  a.bed36=null;a.bow36=0;a.reach6=null;a.v36=null;a.lastFit35=now
  jobs.delete(a);releaseVisit(u)
  if(!regroup(a))decide(a,'look')
 }
 function replenish(v){
  const {u,fill}=v,m=u.shop,rec=u.unit36
  fill.restore()
  m.stock.splice(m.stock.indexOf(fill),1)
  const original=rec.serial
  rec.serial=key+'-'+u.s.i+'-'+(++seq);rec.place='shelf';rec.u=null
  note(u,'직원 보충 완료',{previous:original,replacement:rec.serial,spot:u.s.i})
 }
 function progress(a){
  const v=a.v36,{task,u}=v,m=u.shop
  if(v.employee&&u.done&&!v.fill&&task!=='매장으로'&&task!=='정리')return salesEnd(a)
  switch(task){
   case '인사':target(a,'치수 찾으러',m.home);break
   case '치수':{
    const p=u.s&&u.front||m.r[4],d=beside(m,p,a,.97)
    if(!d)return salesEnd(a)
    v.carry=u.shade36;reach(a,hands.world(a,[-.15,1.15,.35]),.46);target(a,'색상 전달',d);break
   }
   case '색 비교':target(a,'다른 색 원위치',m.home);break
   case '정리':v.carry=null;idle(a);break
   case '보충 꺼내기':
    v.carry=u.sku;reach(a,hands.world(a,[-.14,1.2,.32]),.56);target(a,'보충 이동',[u.s.x,u.s.z,u.s.a]);note(u,'직원 보충 운반');break
   case '직원 진열':replenish(v);v.fill=null;v.carry=null;reach(a,null);salesEnd(a);break
   case '체험':
    if(v.grip)reach(a,null);wait(a,'체험 마침',1.21);note(u,'체험 마침');break
   case '체험 마침':
    if(!u.compared&&m.staff?.v36?.u===u&&now-v.from<12){v.until=now+.32;break}
    finishExtra(a);break
  }
 }
 function tryExtra(){
  if(api.only)return
  let n=0
  for(const m of Array.from(rooms.values()).sort((a,b)=>a.round-b.round)){
   if(m.open||m.next>now||m.stock.length||m.r[12]&&o)continue
   const r=m.r,goal=r[4],seat=r[7]===-1?null:f.rests[r[7]]
   // 이미 이 소파를 고른 손님이 있으면 그 자리에서 응대한다. 새 손님을 겹쳐 앉히지 않는다.
   if(seat?.owner){
    const a=seat.owner
    if(a===m.lastSeated||a.role!=='guest'||a.state!=='sit'||a.wc33||a.errand36||a.moment17||a.v36||a.o35||a.kid6||a.ride6||a.party29||dist(point(a),goal)>.24)continue
    const u={a,kind:r[2],shop:m,observed:seat,phase:'체험',front:goal,n:++seq,shade36:{id:'매장 견본',색:O.ink(r[1],1)}}
    m.open=u;m.round++;m.lastSeated=a;guests.add(u);note(u,'체험 시작');note(u,'체험',{fixture:r[6],occupied:true,seat:r[7]})
    request(m,u);if(++n===3)break
    continue
   }
   if(seat?.blockedExit29)continue
   const choices=active.filter(a=>a.f===f&&!a.wc33&&!a.moment17&&!a.errand36&&!a.duty36&&a.role==='guest'&&!a.o35&&!a.v36&&!a.ride6&&!a.touch7&&!a.act7&&!a.hand7&&!a.hasBag&&!a.fam6&&!a.pair&&!a.s&&!a.kid6&&!a.age29&&!a.play6&&!a.cart7&&!(a.chair>=0)&&(!a.party29||a.party29.lead===a)&&(!a.lastFit35||now-a.lastFit35>32)&&['look','partyWalk','stroll','view'].includes(a.state))
   const cost=a=>dist(point(a),goal)-(a.party29?.kind==='family'&&key==='6F'?12:0)
   const a=choices.filter(a=>dist(point(a),goal)<(m.round?15:26)).sort((a,b)=>cost(a)-cost(b))[0]
   if(!a||nav.near(goal[0],goal[1],a,.53))continue
   release(a)
   const u={a,kind:r[2],shop:m,n:++seq,seat,front:goal,shade36:{id:'매장 견본',색:O.ink(r[1],1)}}
   m.open=u;m.round++;guests.add(u);note(u,'체험 시작');if(seat)book(a,seat)
   assign(a,u,'체험하러',seat?.q||goal);request(m,u)
   if(++n===3)break
  }
 }
 function tick(t){
  now=t
  for(const u of guests){
   if(u.observed){
    if(u.observed.owner!==u.a||u.a.state!=='sit'){note(u,'체험 마침');releaseVisit(u)}
    continue
   }
   if(!u.unit36)continue
   const where=u.native&&u.a.state==='bag'?'packing':u.native&&u.a.state==='pay'?'counter':u.worn?'worn':u.held?'hand':u.a.o35?.hidden?'changing':'shelf'
   move(u,where)
   if(where==='worn'&&u.sku.칸&&['옷','신발','가방'].includes(u.kind)&&u.a.look34?.[u.sku.칸]?.id!==u.sku.id)note(u,'착용 불일치')
  }
  for(const m of rooms.values()){
   const job=m.stock[0],a=m.staff
   if(a&&job&&!a.wc33&&!a.errand36&&!a.moment17&&!a.o35&&!a.v36&&!job.assigned&&(!job.later||job.later<=now)){
    const v=assign(a,job.u,'보충 출발',m.home,true);v.fill=job;job.assigned=true
    if(dist(point(a),m.home)<.2)arrive(a)
   }
   if(m.open&&a&&!a.wc33&&!a.errand36&&!a.moment17&&!a.o35&&!a.v36&&!m.open.compared&&now>(m.remind||0)){
    m.remind=now+3.2;request(m,m.open)
   }
  }
  for(const a of jobs){
   const v=a.v36
   if(a.goal&&v.employee&&v.u.shop.room==='2F-09'&&!v.u.done&&['인사하러','색상 전달'].includes(v.task)){
    const b=v.u.a,gap=hypot(a.x-b.x,a.y-b.y)
    if(!b.goal&&gap<1.39&&nav.line(a.x,a.y,b.x,b.y,.2)){
     a.a=atan2(b.x-a.x,b.y-a.y);arrive(a);continue
    }
   }
   if(a.goal&&now-v.from>44){v.from=now;retry(a)}
   else if(v.until<=now)progress(a)
  }
  if(now>=next){tryExtra();next=now+3.25}
 }
 function frame(t){
  // 게임의 몸 보간이 모퉁이에서 서로 반대쪽으로 지연될 때는 마지막 유효 보행 구간 안에서 간격을 맞춘다.
  for(const g of f.party29?.groups||[]){
   const a=g.child
   if(!a)continue
   const b=guard(g),gap=hypot(a.rx-b.rx,a.ry-b.ry)
   if(gap<=1.61)continue
   for(const [u,v] of [[a,b],[b,a]]){
    const d=hypot(u.rx-v.rx,u.ry-v.ry),k=min(.065,max(0,d-1.6))/d
    const x=lerp(u.rx,v.rx,k),y=lerp(u.ry,v.ry,k)
    if(k>0&&nav.line(u.rx,u.ry,x,y,.205)&&!nav.near(x,y,u,.411)){const put=globalThis.People6Kit?.shift6;if(put)put(u,x,y);else{u.rx=x;u.ry=y}}
   }
  }
  for(const a of jobs){
   const v=a.v36,u=v.u,r=u.shop.r,z=t-v.from
   a.bow36=v.task==='인사'?.23*Math.sin(PI*min(1,z/1.21)):0
   if(v.task==='체험'){
    if(r[3]==='bed'){
     const k=ease(min(z,9.6-z)/2.54)
     a.bed36={bed:r[8],k};a.ra+=atan2(sin(r[8][2]-a.ra),cos(r[8][2]-a.ra))*ease(k*2.5)
     a.sit4=.62*sin(PI*k);a.walk=0
    }else if(r[3]==='touch'&&z>1&&z<5.5&&(!v.at||t-v.at>.39)){
     const p=r[5].slice(),wave=sin(z*3.6)
     if(/넘기기|털결|펜|원단|촉감|흔들기|크림|발색/.test(r[2])){
      p[0]+=cos(a.ra)*.061*wave;p[2]-=sin(a.ra)*.061*wave
     }else if(/조절|음량/.test(r[2])){
      p[0]+=cos(a.ra)*.026*wave;p[2]-=sin(a.ra)*.026*wave;p[1]+=.026*cos(z*3.6)
     }else p[1]+=.046*wave
     v.at=t;reach(a,p,.4,true)
    }
   }
   if(v.task==='체험 마침')a.bed36=null
   if(v.grip)a.reach6=v.grip.sample(t)
  }
 }
 const api={key,rows,rooms,guests,jobs,stock,sales,log,staff,begin,mismatch,pick,pool,sold,finish,follow,leash,regroup,compare,allow,arrive,retry,tick,frame,
  paint(ctx,list,t){if(G.Outfit36View){if(!view)view=G.Outfit36View.mount(api,ctx);view.paint(ctx,list,t)}},
  dispose(){view?.dispose();if(O.frames.get(key+'-36')===api)O.frames.delete(key+'-36')}}
 return api
}
// 쇼윈도는 35가 옷을 입힌 열한 칸만 연결한다. 외곽선 위의 해당 칸에서 실외 보도 방향을 얻는다.
function windows(person){
 const pts=G.JYP_DATA?.outer
 if(!pts)return
 for(const b of G.ANS_BAYS14||[]){
  if(b.store===6||b.id===15)continue
  let best=Infinity,tx,tz
  for(let i=0;i<pts.length;i++){
   const [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length],l=hypot(u-x,y-v)
   if(l<1e-5)continue
   const dx=(u-x)/l,dz=(y-v)/l,X=b.X-260-x,Z=b.Z-18+y,d=max(0,min(l,X*dx+Z*dz)),gap=hypot(X-dx*d,Z-dz*d)
   if(gap<best){best=gap;tx=dx;tz=dz}
  }
  if(!Number.isFinite(best))continue
  let nx=-tz,nz=tx
  if(nx*(b.X-300)+nz*(b.Z+15)<0){nx=-nx;nz=-nz}
  const width=min(.86,b.w*.24),x=b.X+nx*1.32,z=b.Z+nz*1.32
  const p=person(x-tx*width,z-tz*width,atan2(tx,tz),'window36')
  p.window36={id:b.id,x,z,tx,tz,nx,nz,width,phase:0,delay:b.id%5*.52,goal:1}
 }
}
function advanceWindow(p,dt,living){
 const v=p.window36,{x,z,tx,tz,width}=v
 const residual=v.goal*width-((p.x-x)*tx+(p.z-z)*tz)
 p.moving=false
 if(v.delay>0)v.delay-=dt
 else if(abs(residual)<.008){v.delay=3.3+v.id%4*.77;v.goal*=-1;v.phase++}
 else{
  const d=Math.sign(residual)*min(abs(residual),.65*dt),X=p.x+d*tx,Z=p.z+d*tz
  let safe=true
  for(const other of living)if(other!==p&&hypot(X-other.x,Z-other.z)<.62){safe=false;break}
  if(safe){p.x=X;p.z=Z;p.moving=true}
 }
 const a=p.moving?atan2(v.goal*tx,v.goal*tz):atan2(x-v.nx*1.32-p.x,z-v.nz*1.32-p.z)
 p.angle+=atan2(sin(a-p.angle),cos(a-p.angle))*min(1,dt*6)
}
// 반올림 오차 1/255도 세계 좌표 330 m에서는 허리선이 1.29 m 튄다.
function normalize(w,b){
 const r=255-(w[b]+w[b+1]+w[b+2]+w[b+3])
 if(!r)return
 let j=b
 for(let i=b+1;i<b+4;i++)if(w[i]>w[j])j=i
 w[j]=max(0,min(255,w[j]+r))
}
// 손목 축을 중심으로 시계 문자판과 반지 보석을 위쪽으로 돌린다.
function dial(T,b,axis,yaw){
 const Y=axis(1),n=new T.Vector3(.17*sin(yaw),1,.17*cos(yaw))
 const Z=n.addScaledVector(Y,-Y.dot(n))
 if(Z.lengthSq()<.04)return
 Z.normalize()
 b.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y,Z),Y,Z))
}
G.Outfit36={make:makeFloor,bedPose,windows,advanceWindow,normalize,dial}
})(window)
