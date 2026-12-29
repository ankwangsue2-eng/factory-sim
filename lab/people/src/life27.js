// 층을 떠났다 돌아와도 같은 사람이 이어 살게(광수 12/27 20:38 "2층 보다가 3층 보다가 다시 2층 보면 그 500명이 똑같이 움직일 거야").
// 층을 닫을 때 손님마다 '지금 어디서 무엇을 · 몇 초 남았나 · 다음 볼일'을 한 줄로 적고 엔진은 버림. 안 보는 동안은 계산하지 않음.
// 다시 열 때 흐른 초만큼 일을 하나씩 넘긴 뒤(일 하나 = 셈 한 번, 20 Hz 로 돌리지 않음), 새 엔진의 손님을 그 자리에 놓음. 놓는 자리는 벽·겹침·찬 자리를 엔진의 검사로 봄.
// 번호·얼굴·옷·산 물건은 identity36.js 가 그대로 가짐. 기본 켬 — 끄기 &life27=0. 설계·상태·남은 일 docs/사람이어지기_설계.md, 검사 tools/life_check.cjs · life_ride.cjs · life_look.py
const Life27=globalThis.Life27=(()=>{
 const book=new Map(),stats={saved:0,resumed:0,ms:0,last:null},FLOORS=/^(B1|\d+F)$/
 const on=()=>!globalThis.location||!/[?&]life27=0(&|$)/.test(globalThis.location.search||'')/* 화면 없는 시험(node)에서는 늘 켬 */
 let T=0,wired=null
 // 흐른 초 = 그동안 보고 있던 층의 사람들이 걸은 초와 같음(identity36 elapsed 와 같은 규칙): 보통은 화면 시계 차이 그대로, 시계를 늦춰 보여 주는 때(개점·폐점 앞뒤)는 실제 걸은 초.
 // 멈춘 동안은 안 흐르고, 시계를 건너뛰면 그만큼 흐른 것으로 봄
 let last=null
 const tide=(dt=0)=>{const A=globalThis.Day33;if(A?.now==null){T+=dt;return T}const c=civil(),d=last==null?0:Math.max(0,c-last);last=c;T+=A.easy&&A.speed<=1?Math.max(dt,d):d;return T} // 사람이 걸은 초의 시계
 const clock=()=>tide(),since=rec=>clock()-rec.clock
 function wire(){const A=globalThis.Day33;if(!A?.advance||wired===A)return;wired=A;tide();const old=A.advance;A.advance=function(dt){const r=old.call(this,dt);tide(!A.paused&&dt>0?Math.min(dt,1):0);return r}}
 const day=()=>{const A=globalThis.Day33;return A?.now==null?0:Math.floor((A.now-240)/1440)},civil=()=>{const A=globalThis.Day33;return A?.now==null?0:A.now*(A.data?.seconds||600)/1440}
 // 그 층이 문 연 지 15분 뒤부터 닫기 15분 전까지만(식당가·라운지는 백화점보다 늦게까지). 그 밖에는 원래 방식
 const open=key=>{const m=globalThis.Day33?.minute;if(m==null)return true;const h=globalThis.Audit36?.on&&globalThis.Audit36.hours?.(key)||[630,0,1200];return m>=h[0]+15&&m<h[2]-15}
 const kept=a=>!!(a.fam6||a.wheel36||a.kid6),odd=a=>kept(a)||a.swap36,mans=a=>a.role==='guest'||a.role==='employee'
 // 실제로 돌린 층과 줄·출구 붐빔이 같아지게 맞춘 값(tools/life_check.cjs --비율)
 const BUY=()=>+(globalThis.LIFE_BUY??.35),LEAVE=()=>+(globalThis.LIFE_LEAVE??.4)
 const who=a=>a.person34??a.id
 const hyp=Math.hypot
 const gate=(a,q)=>q&&a.role==='guest'?{id:q.id,type:q.type,path:[q.path.at(-1)],who:looks(a)}:null
 const plate=(a,E)=>{const m=a.meal6||a.food8;return m?{dish:m.dish,amt:m.amt,water:m.water??1,shop:m.shop?.s?E.shopAt(m.shop.s):-1}:null}
 function save(key,sim){
  book.delete(key);if(!on())return false;wire();const f=sim?.frames?.[key],E=sim?.life27
  if(!E||!f?.p.auto||!FLOORS.test(key)||!open(key))return false
  newday();for(const a of sim.roster)if(a.identity36!=null)faces.set(a.identity36,looks(a))
  if(dayOn()&&sheet&&sheetDay===day()){const gone=new Set(),I36=id36(),off=(a,q,L=[a])=>{const u=tie.get(a.identity36)||(q?.path&&I36.records.get(a.identity36)?.actor===a?adopt(L,key,minute()):null);if(u&&q?.path&&!gone.has(u)){gone.add(u);reroute(u,key,minute(),q)}} // 타고 가던 중에 층을 닫음: 그 문으로 간 것으로
   for(const a of sim.roster)if(!a.f&&!a.convoy27&&a.ride6?.out)off(a,a.ride6.port)
   for(const C of f.crews27||[])if(C.phase==='out'&&C.list.some(a=>!a.f))off(C.list[0],C.port,C.list)}
  if(dayOn()&&sheet&&sheetDay===day())settle(key,sim,E.random)
  const now=E.time,rows=new Map(),groups=[],room=(x,y)=>{let b=null,d=1e9;for(const v of f.visits){const k=(v.q[0]-x)**2+(v.q[1]-y)**2;if(k<d){d=k;b=v}}return b?.room??null},scene=a=>a.scenePlan?f.p.upper?.choices?.indexOf(a.scenePlan)??-1:a.play6?f.p.upper?.choices?.findIndex(c=>c.name===a.play6.name)??-1:-1
  for(const a of sim.roster){
   if(!mans(a)||a.party29||a.convoy27)continue
   if(odd(a)&&!a.swap36){rows.set(who(a),null);continue}
   const s=a.state,r={act:'walk',go:false,left:1+Math.max(0,Math.min(40,(a.due-now)||0)),x:a.x,y:a.y,a:a.a,to:null,todo:Math.max(0,a.todo||0),trip:a.trip?{room:a.trip.room,left:Math.max(0,a.trip.left||0),buy:!!a.trip.buy}:null,ate:!!a.ate,fed:a.ate&&a.ateAt!=null?now-a.ateAt:0,sold:0,steps:0,crew:a.role==='employee'}
   const left=lo=>Number.isFinite(a.due)?Math.max(lo,a.due-now):8,shop=a.s||(a.meal6?.shop?.s)||a.eatery6
   if(!a.f){r.act='out';r.left=s==='outside'?Math.max(.5,a.due-now):4;r.back=s==='liftIn'||s==='rideIn';if(s==='rideOut')r.exit=gate(a,a.ride6?.port)}
   else if(a.wc33){r.act='walk'}
   else if(a.tap7){r.act='eat';r.v=f.open.indexOf(a.tap7.v);r.left=a.tap7.keep;r.meal=plate(a,E)} // 물 뜨러 간 사람: 자리는 그대로 맡아 둠
   else if(s==='eat'||s==='returnWait'&&a.chair>=0||s==='billWait'){r.act='eat';r.v=f.open.indexOf(a.slot);r.left=s==='eat'?left(.6):.6;r.meal=plate(a,E);if(s!=='eat'&&r.meal)r.meal.amt=0}
   else if(s==='toTable'||s==='menu'){r.act='menu';r.go=s==='toTable';r.v=f.open.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.left=r.go?travel(r,r.to):8}
   else if(s==='toSeat'){r.act='eat';r.go=true;r.v=f.open.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.left=travel(r,r.to);r.meal=plate(a,E)}
   else if(/^(return|rackWait|returnWait|giveBack)$/.test(s)){r.act='tray';const o=a.rack||f.returns[0];if(o)r.to=o.line[0].slice(0,3);r.go=s!=='giveBack';r.left=r.go&&o?travel(r,r.to):1.5;r.meal=plate(a,E)}
   else if(/^(bell|findBell|passWait|collect|pickup)$/.test(s)&&shop){r.act='bell';r.shop=E.shopAt(shop);r.v=a.slot?shop.wait.indexOf(a.slot):-1;r.left=(s==='bell'||s==='pickup'?left(.6):3)+3;r.meal=plate(a,E)}
   else if(a.showEnd&&(s==='sit'||s==='toBench')){r.act='show';r.go=s==='toBench';r.v=f.rests.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.end=a.showEnd-now;r.left=r.go?travel(r,r.to):Math.max(.6,r.end)}
   else if(a.v36||a.o35||/^(browse|look|xSale|hands7|xTake|xTakeCart|xWait|xPark)$/.test(s)||a.serve26){
    r.act='look';r.go=!!a.goal;r.v=f.visits.indexOf(a.slot);r.touch=a.touch7&&!(a.touch7.door>=0)?E.touch.spots.indexOf(a.touch7):-1;r.scene=scene(a)
    if(a.goal)r.to=[a.goal[0],a.goal[1],a.goal[2]||0]
    r.trip??={room:room(a.x,a.y),left:0,buy:!!(a.hand7||a.basket7||a.cart7)};if(a.hand7||a.basket7||a.cart7)r.trip.buy=true
    r.left=r.go?travel(r,r.to):Math.min(r.scene>=0?60:20,Math.max(.6,left(.6)))
   }else if(/^(approach|queue|line|pay|bag|help|order)$/.test(s)&&a.s){
    r.act=a.s.food&&!a.s.table?'food':'till';r.shop=f.shops.indexOf(a.s);r.place=a.s.fifo.indexOf(a);r.left=(s==='pay'||s==='bag'||s==='order'?Math.max(1,a.due-now):6)+9*Math.max(0,r.place<0?a.s.fifo.length:r.place)
    if(s==='approach'){r.go=true;r.to=a.s.queue.at(-1).slice(0,3);r.left=travel(r,r.to)} // 줄까지 아직 걸어가는 중: 먼 데서 갑자기 음식을 들고 있지 않게
   }else if(/^(toBench|sit)$/.test(s)){r.act='sit';r.go=s==='toBench';r.v=f.rests.indexOf(a.slot);r.seat=r.v<0?f.open.indexOf(a.slot):-1;r.scene=scene(a);r.to=a.slot?.q?.slice(0,3);r.left=r.go?travel(r,r.to):left(.6);if(!r.to){r.act='walk';r.go=false}}
   else if(/^(meet|waitPair|chat)$/.test(s)&&a.pair){r.act='chat';r.pair=f.pairs.indexOf(a.pair);r.side=a.pair.list.indexOf(a);r.go=s!=='chat';r.to=a.pair.pair[r.side];r.left=s==='chat'?Math.max(.6,a.due-now):6}
   else if(s==='consult'||s==='fitting'){r.act='consult';r.go=s==='fitting';r.v=f.desks.indexOf(a.slot);r.to=a.slot?.seat;r.left=r.go?travel(r,r.to):left(.6)}
   else if(/^(gate|liftWait|ride)$/.test(s)){r.act='leave';r.go=true;r.port=a.slot?.id;r.to=a.slot?.out?.slice(0,3);r.left=(r.to?travel(r,r.to):3)+(s==='liftWait'?4:0);if(a.slot?.path)r.exit=gate(a,a.slot)}
   else if(a.goal){r.go=true;r.to=[a.goal[0],a.goal[1],a.goal[2]||0];r.left=travel(r,r.to)}
   if(!r.to)r.go=false
   if(a.origin38)r.extra=looks(a) /* 거리에서 정문으로 걸어 들어온 사람: 새로 연 1층 명부에는 없으므로 모습을 같이 적음 */
   r.was=r.act;r.at0=[r.x,r.y];rows.set(who(a),r)
  }
  for(const C of f.crews27||[]){const a=C.g?.lead||C.list.find(a=>a.f),q=C.port,at=a?[a.x,a.y,a.a]:(q?.out||C.q?.into||[0,0,0]),rode=C.phase==='out'&&C.list.some(a=>!a.f);groups.push({ids:C.list.map(who),x:at[0],y:at[1],a:at[2]||0,list:[],speed:C.speed,kind:C.kind,exit:rode?{id:q.id,type:q.type,path:[q.path.at(-1)],who:C.list.map(looks)}:null})}
  for(const g of f.party29?.groups||[])if(!g.crew27)groups.push({kind:g.kind,ids:g.list.map(who),x:g.lead.x,y:g.lead.y,a:g.heading,list:g.list.map(a=>[a.x,a.y,a.a]),speed:g.speed})
  book.set(key,{clock:clock(),day:day(),rows,groups});stats.saved++
  return true
 }
 const SLOW=()=>+(globalThis.LIFE_SLOW??2.8),travel=(r,q)=>q?.6+SLOW()*hyp(q[0]-r.x,q[1]-r.y)/1.02:1 // 돌아가는 길·비켜 서기·매장 입구 기다림까지 친 걸음(엔진을 돌려 잰 값)
 // ── 흐른 초만큼 일을 넘김. 고르는 규칙과 비율은 sim.js plan() 과 같음. seats = 지금 밥자리에 있는 사람 수(모두가 같이 셈)
 function evolve(r,dt,f,E,rnd,did={},seats={n:0}){
  const n=f.nav,part=n.part?(q,s=q[3]??-1)=>{const i=n.nearest(q[0],q[1],1.6,s,s>=0?.18:0);return i<0?-1:n.part[i]}:null,mine=part?part([r.x,r.y]):0
  const near=q=>!part||mine<0||part(q)===mine
  const pick=(L,at)=>{if(!L.length)return null;if(!part)return L[Math.floor(rnd()*L.length)];for(let i=0;i<12;i++){const v=L[Math.floor(rnd()*L.length)];if(near(at?at(v):v))return v}return null}
  const eating=k=>k==='eat'||k==='menu'||k==='food'||k==='bell'
  const send=(act,to,left,x={})=>{seats.n+=eating(act)-eating(r.act);Object.assign(r,{v:-1,touch:-1,shop:-1,port:null,pair:-1,scene:-1,seat:-1,meal:null,place:null},x,{act,to,go:true,fx:r.x,fy:r.y});r.total=r.left=travel(r,to)+(left||0)}
  const good=v=>!v.only&&!v.reserved38&&!n.shut37?.(v.q[0],v.q[1]),up=f.p.upper,A=f.life27||={walk:null,sit:f.rests.filter(v=>!v.hall&&good(v)),foods:null,room:new Map()}
  A.foods||=f.shops.filter(o=>o.food&&!o.shut&&E.order(f,o))
  const looking=room=>{let L=A.room.get(room);if(!L)A.room.set(room,L=f.visits.filter(v=>v.room===room&&v.only!=='X'));const v=pick(L,v=>v.q);if(!v)return false;send('look',v.q,0,{v:f.visits.indexOf(v)});return true}
  const walk=()=>send('walk',pick(f.p.walk)||[r.x,r.y,0])
  const time=()=>-dt // 지금(이어 놓는 때)을 0 으로 본 때
  function show(){const o=up.performance,S=o.schedule37,t=time(),q=S?S.find(z=>t>=z.entry&&t<=z.begin+12):o.live===false?null:{begin:Math.floor(t/o.period)*o.period+o.begin,end:Math.floor(t/o.period)*o.period+o.end};if(!q||t>q.begin+12||r.seen===q.end||rnd()>.86)return false
   const v=pick(f.audience.filter(v=>!v.only),v=>v.q);if(!v)return false;r.seen=q.end;send('show',v.q,0,{v:f.rests.indexOf(v),until:q.end});return true}
  function dine(){const o=pick(A.foods,o=>o.pickup);if(!o)return false
   if(o.table){const v=pick(o.slots.filter(good),v=>v.q);if(!v)return false;send('menu',v.q,0,{v:f.open.indexOf(v),shop:f.shops.indexOf(o)})}else send('food',o.queue.at(-1),0,{shop:f.shops.indexOf(o)})
   r.ate=true;return true}
  function next(){
   r.steps++
   const t=r.trip
   if(t){if(t.left-->0&&looking(t.room))return;r.trip=null
    if(t.buy&&rnd()<BUY()){const L=f.shops.filter(o=>o.retail&&o.room===t.room),s=pick(L,s=>s.queue[0]);if(s){send('till',s.queue.at(-1),0,{shop:f.shops.indexOf(s)});return}}}
   if(r.crew&&f.key==='15F'&&rnd()<.74){const v=pick(E.deskSeats(f),v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(r.todo--<=0&&!r.stay&&rnd()<LEAVE()){const L=f.moves.filter(q=>q.out),q=pick(L,q=>q.out);if(q){send('leave',q.out,3,{port:q.id});return}}
   if(f.audience&&show())return
   if(f.outing&&!r.crew&&rnd()<.11){const v=pick(f.outing.filter(good),v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(up&&rnd()<(f.b?.33:.69)){const L=A.scenes||=up.choices.map((c,i)=>[c,i]).filter(([c])=>!/show|worker/.test(c.flags)&&c.points.length);const e=pick(L,([c])=>{const k=c.points[0];return (k<0?f.rests[-1-k]:f.visits[k])?.q||[0,0]})
    if(e){const P=e[0].points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(v=>v&&good(v)),v=pick(P,v=>v.q);if(v){const sit=v.q[3]>=0;send(sit?'sit':'look',v.q,0,{v:(sit?f.rests:f.visits).indexOf(v),scene:e[1]});return}}}
   const roomy=f.open.length>=60&&seats.n<f.open.length*.45,K=[['food',A.foods.length&&(!r.ate||(r.fed||0)>45&&roomy)&&f.open.length?(seats.n<f.open.length*.56?3.2:.12):0],['shop',f.rooms.length?.46:0],['stall',f.stalls.length?.10:0],['consult',f.desks.length?.12:0],['rest',A.sit.length?(f.rooms.length?.07:.22):0],['walk',f.rooms.length?.13:.24]]
   let k=rnd()*K.reduce((s,q)=>s+q[1],0),name='walk';for(const [q,w] of K)if((k-=w)<0){name=q;break}
   if(name==='food'&&dine())return
   if(name==='stall'){const s=pick(f.stalls.filter(s=>!s.lane7&&s.sequence[0]!=='pay'||f.key!=='1F'),s=>s.queue[0]);if(s){send('till',s.queue.at(-1),0,{shop:f.shops.indexOf(s)});return}}
   if(name==='consult'){const v=pick(f.desks,v=>v.seat);if(v){send('consult',v.seat,0,{v:f.desks.indexOf(v)});return}}
   if(name==='rest'){const v=pick(A.sit,v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(name!=='shop')return walk()
   let sum=f.rooms.reduce((n,q)=>n+(q.width||1),0)*rnd(),q=f.rooms.at(-1);for(const o of f.rooms)if((sum-=o.width||1)<0){q=o;break}
   r.trip={room:q.room,left:Math.floor(rnd()*4),buy:rnd()<.72};if(!looking(q.room))walk()
  }
  // 다 와서 그 일을 하는 동안
  const stay=()=>{const g=E.gTime,s=f.shops[r.shop];switch(r.act){
   case 'look':return r.scene>=0?up.choices[r.scene].seconds+1.6:g('look')
   case 'sit':return r.scene>=0?up.choices[r.scene].seconds+1.6:g('sit')+(r.crew&&f.key==='15F'?180+rnd()*300:f.rests[r.v]?.out8?40+60*rnd():0)
   case 'show':return Math.max(.6,(r.until??0)-time())
   case 'consult':return g('consult')
   case 'till':return 6+g('pay')+(s?.food?0:g('bag'))
   case 'food':return 8+g('order')+g('pay')
   case 'bell':return g('bell')+4+g('pickup')
   case 'menu':return 12+7*rnd()
   case 'eat':return g('eat')+(E.food?.plant?40+90*rnd():0)+(f.open.length>=60&&seats.n<f.open.length*.45?70+130*rnd():0)/* 자리가 넉넉하면 더 앉아 있음(sim.js linger9) */
   case 'tray':return g('giveBack')
   case 'chat':return g('chat')}return g('view')}
  // 한 가지 일에 이어지는 다음 일(주문 → 음식 받기 → 먹기 → 식판 내기·계산). 없으면 새로 고름
  function follow(){const s=f.shops[r.shop];r.go=false
   if(r.act==='food'&&s){seats.n+=0;r.act='bell';r.v=-1;r.steps++;r.left=stay();return true}
   if(r.act==='bell'&&s){const L=(s.slots.length?s.slots:f.open.filter(v=>!v.shop)).filter(good),v=pick(L,v=>v.q);if(!v)return false;r.steps++;send('eat',v.q,0,{v:f.open.indexOf(v),shop:f.shops.indexOf(s)});return true}
   if(r.act==='menu'){r.act='eat';r.meal=null;r.steps++;r.whole=r.left=stay();return true}
   if(r.act==='eat'){const o=f.open[r.v]?.shop;r.ate=true;r.fed=0;if(o?.table){r.steps++;send('till',o.queue.at(-1),0,{shop:f.shops.indexOf(o)});return true}
    if(f.returns.length){r.steps++;let b=null,d=1e9;for(const q of f.returns){const k=hyp(q.q[0]-r.x,q.q[1]-r.y)+8*rnd();if(k<d){d=k;b=q}}send('tray',b.line[0],0);return true}}
   return false}
  for(let i=0;i<600&&dt>0;i++){
   if(r.fed!=null)r.fed+=Math.min(dt,r.left);if(r.left>dt){r.left-=dt;break}
   dt-=r.left
   if(r.go){ // 다 왔음 → 그 일을 함
    r.x=r.to[0];r.y=r.to[1];r.a=r.to[2]||0;r.go=false;did[r.act]=(did[r.act]||0)+1
    if(r.act==='leave'){r.act='out';r.gone=true;r.via=f.moves.find(q=>q.id===r.port&&q.out);r.ago=dt;r.sold=0;r.back=false;r.left=E.gTime('outside');continue}
    r.whole=r.left=stay();continue
   }
   if(r.act==='out'){if(!r.door)r.gone=true;r.sold=0;const q=r.door||pick(f.moves.filter(q=>q.into));if(q){r.x=q.into[0];r.y=q.into[1];r.a=q.into[2]||0}r.door=null;r.todo=1+Math.floor(rnd()*(f.b?2:3));r.trip=null;r.ate=false}
   if(r.act==='till'&&!f.shops[r.shop]?.food)r.sold++
   if(!follow())next()
  }
  if(r.go&&r.fx!=null){const u=Math.max(0,Math.min(1,1-r.left/r.total));r.x=r.fx+(r.to[0]-r.fx)*u;r.y=r.fy+(r.to[1]-r.fy)*u}
  else if(r.go){const d=hyp(r.to[0]-r.x,r.to[1]-r.y),w=Math.min(d,Math.max(0,d-(r.left-.6)*1.02/SLOW())),u=d>1e-6?w/d:0;r.x+=(r.to[0]-r.x)*u;r.y+=(r.to[1]-r.y)*u}
 }
 // ── 볼일이 끝나 나간 사람과 새로 온 사람. 층의 사람 수는 그대로 두고 그 자리의 사람(번호·얼굴·옷·짐)만 바뀜.
 // 나간 사람은 '오가는 사람' 목록에 남음: 어느 문으로 탔는지 → 갈 층(dest)과 닿는 때(at). 그 층을 보면 그 문에서 나오고, 아니면 볼일을 마친 뒤 다른 층의 새 손님으로 나옴. 목록에 맞는 사람이 없으면 밖에서 새 손님이 옴.
 const KEEP='face6 work6 work7 look stature build stride swing speed seed sway bob age29 body6 wear6 paint6'.split(' '),pool=[],level=k=>/^B/.test(k)?1-k.slice(1):+k.slice(0,-1),SHUT=/^(B[2-5]|14F|15F)$/ // 로비·주차장, 직원 층
 let minted=0,poolDay=0;const rides=[] // 최근에 층을 옮긴 사람(시험이 문이 맞는지 봄)
 const id36=()=>globalThis.Identity36?.current,HOP=9 // 타고 가서 내리는 데 드는 초
 // ── 일정표(daybook.js): 누가 몇 시에 어느 층에 있나를 아침에 정해 둠. 무리(unit)는 처음 눈에 띌 때 그 자리 사람의 번호를 가짐(u.ids). 기본 켬(12/30) — 끄기 &day27=0
 const dayOn=()=>on()&&typeof Daybook!=='undefined'&&(globalThis.DAY27??!/[?&]day27=0(&|$)/.test(globalThis.location?.search||''))
 let sheet=null,sheetDay=-1;const cast27=new WeakSet() /* 일정표 사람을 놓은 엔진 */;let faceDay=-1;const tie=new Map(),faces=new Map() // 번호 → 무리 · 안 보이는 동안의 모습
 const minute=()=>globalThis.Day33?.minute??900+T*Daybook.SEC
 const newday=()=>{if(faceDay!==day()){faceDay=day();faces.clear()}} // 모습 장부는 하루치. 첫 층을 보는 동안 떠난 사람의 모습도 남게, 닫을 때가 아니라 그날 처음 쓸 때 비움(닫을 때 비우면 그 사람이 다음 층에 나올 때 오류로 모두 꺼졌음, 12/30)
 function plan(){if(!dayOn())return null;newday();if(sheet&&sheetDay===day())return sheet;sheetDay=day();tie.clear()
  const t0=globalThis.performance?.now?.()||0,g=job?.key===want()?job.g:Daybook.steps(ask());job=null;let r;while(!(r=g.next()).done);sheet=r.value;stats.sheet=Math.round((globalThis.performance?.now?.()||0)-t0);return sheet}
 // 하루 표는 처음 층을 열기 전에 미리, 한 번에 5 ms 씩 나눠 셈해 둠(한꺼번에 셈하면 첫 층이 0.5초 늦게 열림). 덜 됐을 때 층을 열면 남은 만큼만 그때 셈함
 let job=null;const ask=()=>({floors:Daybook.FLOORS.map(f=>({...f,h:globalThis.Audit36?.hours?.(f.k)||f.h})),stay:360,ramp:45/* 끈 판(audit36 entry)과 같이 문 연 뒤 45분에 참 */,seed:((globalThis.Day33?.seed||1)*31+day()*7919)>>>0||1}),want=()=>{const o=ask();return o.seed+'/'+o.floors.map(f=>f.h.join()).join()}
 function warm(n=0){if(!globalThis.document||!dayOn()||sheet&&sheetDay===day())return;if(globalThis.Day33?.now==null){if(n<600)setTimeout(warm,250,n+1);return}
  const k=want();if(job?.key!==k)job={key:k,g:Daybook.steps(ask())};const t=performance.now();while(performance.now()-t<5)if((job.r=job.g.next()).done){sheet=job.r.value;sheetDay=day();tie.clear();job=null;return}
  setTimeout(warm,12)}
 globalThis.setTimeout?.(warm,400)
 const row=(u,k,m)=>u.rows.find(r=>r.k===k&&r.a<=m&&m<r.b)||null
 const bind=(u,ids)=>{u.ids=ids;for(const id of ids)tie.set(id,u)}
 // 이 층에 곧 올(또는 와 있어야 하는데 자리가 없던) n 명 무리
 function due(P,key,n,m,way=null,L=P.rows(key)){let best=null,d=1e9;for(const {u,r} of L){if(r.a>m+18)break;if(u.n!==n||u.gone||u.on===key||u.ids?.some(id=>id36()?.records.get(id)?.actor)||r.b<m+6||r.act!=='stay')continue;const q=(r.a>=m-3?Math.abs(r.a-m-3):20+m-r.a)+(way&&(r.by==='에스컬')!==(way==='escalator')?12:0)/* 나간 문과 같은 종류로 올 무리 먼저: 에스컬레이터로 나간 만큼 승강기로만 들어오면 승강기 앞에 몰림 */;if(q<d){d=q;best={u,r}}}return best}
 const last27=k=>(globalThis.Audit36?.hours?.(k)||[0,0,1200])[2],cut=(u,i)=>{for(const r of u.rows.splice(i))sheet.drop(r)}
 // i 번째 줄부터 d 분 뒤로 밈. 닫을 때가 다 된 층은 그만두고 집으로
 function slide(u,i,d){for(let j=i;j<u.rows.length;j++){const q=u.rows[j];q.a+=d;q.b+=d;const z=last27(q.k);if(q.a>=z-8){cut(u,j);break}q.b=Math.min(q.b,z-1);sheet.move(u,q)}
  if(!u.rows.length){u.gone=true;u.end=minute()}else u.end=Math.max(u.end,u.rows.at(-1).b)}
 // 층을 닫을 때: 본 것이 먼저. 일정으로는 벌써 나갔어야 하는데 아직 여기 있는 무리는 나갈 때를 뒤로 미루고(한 층 머무는 시간 안에 고르게),
 // 일정으로는 와 있어야 하는데 자리가 없어 못 나온 무리는 그 무리가 나가는 때에 오는 것으로 함 → 돌아왔을 때 보던 사람이 까닭 없이 사라지거나 못 보던 사람이 무더기로 서 있지 않고, 사람 수도 그대로
 function settle(key,sim,rnd){if(!cast27.has(sim))return // 일정표 사람을 놓지 않은 층(문 닫는 때 따위): 여기서 맞추면 그 층 무리가 모두 '못 온 무리'로 뒤로 밀려 층이 텅 비었음
  const I=id36(),m=minute(),here=new Set(),late=[];for(const a of sim.roster){const u=tie.get(a.identity36);if(u&&!u.gone&&u.on===key&&I.records.get(a.identity36)?.actor===a)here.add(u)}
  for(const u of here){const i=u.rows.findLastIndex(r=>r.k===key&&r.a<=m+HOP*Daybook.SEC+.05);if(i<0)continue;const r=u.rows[i];if(r.b>m+1)continue
   const b=Math.min(last27(key)-1,m+Daybook.SEC*(4+(r.act==='pass'?25:360)*rnd())),d=b-r.b;if(d<=0)continue;r.b=b;slide(u,i+1,d);u.end=Math.max(u.end,b);late.push(u)}
  for(const {u,r} of sheet.on(key,m).slice()){if(here.has(u)||u.gone||u.on||u.ids?.some(id=>I.records.get(id)?.actor))continue
   const i=u.rows.indexOf(r),j=late.findIndex(v=>v.n===u.n),v=j<0?null:late.splice(j,1)[0],at=v?v.rows.findLast(q=>q.k===key).b+HOP*Daybook.SEC:m+Daybook.SEC*(6+150*rnd()),d=at-r.a,w=u.rows[i-1]
   if(w&&!w.done&&w.k!==key&&w.b+d<last27(w.k)-1){w.b+=d}/* 그동안은 앞 층에 더 있음 */slide(u,i,d)}}
 // 보고 있던 무리가 일정과 다른 때·다른 길로 나감: 본 것이 먼저이므로 뒤 일정을 거기에 맞춤
 function reroute(u,key,m,port,dest=null){
  u.on=null;let i=u.rows.findIndex(r=>r.k===key&&r.a<=m+HOP*Daybook.SEC&&m<=r.b+200&&!r.done)
  // 일정에 없는 층에서 나감(층을 바꾸는 1.5초 사이 두 층 손님이 번호를 맞바꾸면 생김, identity36 pairRooms): 이 층에 있던 줄을 새로 끼움.
  // 전에는 맨 끝 줄(아직 안 온 때)을 '지난 줄'로 적어, 뒤에 그 줄의 때만 바뀌고 층 목록에서는 자리를 안 옮겨 목록 차례가 깨졌음 → 그 뒤 사람을 못 세어 2층이 307명에서 18명으로 비어 보임(12/30)
  if(i<0){i=u.rows.findIndex(r=>r.b>m);if(i<0)i=u.rows.length;const p=u.rows[i];if(p&&p.a<m){p.b=m-.02;p.done=true;i++}u.rows.splice(i,0,{k:key,a:m-.01,b:m,by:'승강기',out:null,act:'stay'})}
  const r=u.rows[i];r.b=Math.max(r.a+.01,m);r.done=true;const next=u.rows[i+1],to=dest||whither(key,port,u.ids?.[0]||u.id)
  if(!to||to==='OUT'){cut(u,u.rows.indexOf(r)+1);u.end=m;u.gone=true;return 'OUT'}
  u.gone=false;u.last={from:key,to,port:port.id,type:port.type,end:port.path?.at(-1)} // 실제로 탄 문: 도착 층에서 이어진 문으로 나오게
  const at=m+HOP*Daybook.SEC,by=port.type==='escalator'?'에스컬':'승강기';r.out=by
  if(next&&next.k===to){const d=at-next.a;for(const q of u.rows.slice(i+1)){q.a+=d;q.b+=d;sheet.move(u,q)}}
  else{const z=(globalThis.Audit36?.hours?.(to)||[0,0,1200])[2],q={k:to,a:at,b:Math.min(z-1,at+Math.max(30,(q=>q?q.b-q.a:0)(next&&u.rows.slice(u.rows.indexOf(next)).find(q=>q.act==='stay')),next?0:60)),by,out:'승강기',act:'stay'};cut(u,u.rows.indexOf(r)+1);u.rows.push(q);u.end=q.b;if(q.b<=q.a){u.rows.pop();u.gone=true;return 'OUT'}}
  sheet.move(u,r);const q=u.rows[i+1];if(q)sheet.move(u,q);return to}
 // 두 층이 겹치는 1.5초 사이 두 층의 손님이 번호를 맞바꿈(identity36 pairRooms): 일정표에도 그 층으로 간 것으로 적음
 function swapped(id,from,to,port){const u=dayOn()&&sheet&&sheetDay===day()&&tie.get(id);if(!u||u.on===to)return;reroute(u,from,minute(),port,to);u.on=to;u.last=null}
 // 일정표에 없던 사람(남는 자리·1층에 걸어 들어온 사람)이 층을 떠남: 그때부터 일정을 가짐
 function adopt(L,key,m){const u={id:sheet.units.length+1,n:L.length,car:false,rows:[],left:0,start:m-30,end:m+90},r={k:key,a:m-30,b:m,by:'승강기',out:null,act:'stay'};u.rows.push(r);sheet.units.push(u);sheet.move(u,r);bind(u,L.map(a=>a.identity36));return u}
 const send=r=>{if(r.actor&&r.actor.identity36===r.id&&!faces.has(r.id))faces.set(r.id,looks(r.actor));r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT'}
 // 적어 둔 모습. 없으면(번호가 맞바뀐 뒤 층이 닫힌 사람) 번호 장부의 얼굴·키 — 없는 채로 입히면 오류로 모두 꺼졌음
 const mien=(id,I)=>{const q=faces.get(id);if(q)return q;const v=I.records.get(id)?.initial,d={};if(v?.face!=null)d.face6=v.face;if(Number.isFinite(v?.height))d.stature=v.height;return {d,own:[]}}
 // 배우 L 의 번호·모습을 무리 u 의 것으로(처음 보이는 무리면 새 번호). 자리 사람이 아직 아무 무리도 아니면(fresh) 그대로 씀
 // idx = 배우 → 장부 자리(cast 가 줌). 번호를 거둔 배우(vac)는 장부에 옛 줄이 남아 있으므로 꼭 새로 입힘
 function wear(L,u,key,I,E,R,idx=null,vac=null){
  const old=L.map(a=>vac?.has(a)?null:I.records.get(a.identity36)),seat=L.map((a,i)=>idx?idx.get(a)??-1:R.people.indexOf(old[i]));if(seat.some(i=>i<0)||u.ids?.some((id,i)=>{const b=I.records.get(id)?.actor;return b&&b!==L[i]}))return null
  if(u.ids&&old.every((r,i)=>r?.id===u.ids[i])){u.on=key;return 'same'}
  if(!u.ids&&old.every(r=>r&&!tie.has(r.id))){bind(u,old.map(r=>r.id));u.on=key;return 'first'}
  L.forEach((a,i)=>{const r=old[i];if(r?.actor===a){faces.set(r.id,looks(a));send(r)}vac?.delete(a)})
  let ids=u.ids,mint=null;if(!ids){ids=L.map(()=>3000000+ ++minted);mint=ids}
  L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],mint?{mint:[ids[i],ids]}:{r:I.records.get(ids[i]),...mien(ids[i],I),row:true}))
  bind(u,L.map(a=>a.identity36));u.on=key;return mint?'mint':'moved'}
 // 층을 열기 전에(game.js open): 그 시각에 층에 있어야 할 손님 수(끈 판과 같은 q.guests)에 일정표를 맞추고, 그만큼 몸을 만듦.
 // 보고 있던 층의 일이 먼저라 뒤 일정을 밀다 보면 안 보는 층이 비거나 넘침 → 아직 아무도 못 본 무리를 빼거나 더해 맞추므로 보던 사람은 안 바뀜
 function crowd(key,q){const P=plan();if(!P||!P.rows(key).length||!open(key)||q.F.closed36||q.F.upper?.staffOnly||!(q.guests>0))return;q.guests=Math.max(4,level27(P,key,minute(),q.guests))}
 let die=1;const roll=()=>((die=(Math.imul(die,1664525)+1013904223)>>>0)/4294967296)
 function level27(P,key,m,want){
  const L=P.on(key,m).filter(q=>!q.u.gone),rec=book.get(key),seen=new Set(rec?.day===day()?[...rec.rows.keys(),...rec.groups.flatMap(g=>g.ids)]:[]),away=seen.size?since(rec):1e9;let n=L.reduce((n,q)=>n+q.u.n,0);const n0=n
  if(n>want){ // 넘침: 아무도 못 본 무리(지나가는 사람부터) → 다른 층에서 본 무리는 늦게 옴 → 곧 나갈 무리가 조금 먼저 나감(떠나 있던 지 1분이 안 되면 5 %까지는 그대로 둠)
   const kind=({u})=>!u.ids?0:!u.ids.some(id=>seen.has(id))?1:2
   for(const {u,r} of L.sort((p,q)=>kind(p)-kind(q)||(q.r.act==='pass')-(p.r.act==='pass')||p.r.b-q.r.b)){if(n<=want)break;if(n-u.n<want-1)continue;const k=kind({u}),i=u.rows.indexOf(r);if(k===2&&(away<10||away<60&&n<=want*1.05))break
    if(!k){u.rows.splice(i,1);P.drop(r);if(!u.rows.length)u.gone=true}else if(k===1)slide(u,i,m+18+40*roll()-r.a);else{const d=m-.01-r.b;r.b=m-.01;r.done=true;slide(u,i+1,d)}
    n-=u.n}
  }
  if(n<want){ // 모자람: 떠나 있던 사이에 들어온 무리를 더함. 크기는 그 층의 일행 비율대로
   const F=P.floors.find(f=>f.k===key),have={};for(const {u} of L)have[u.n]=(have[u.n]||0)+1
   const size=Object.entries(F?.sizes||{}).map(([k,c])=>[+k,c*want/Math.max(1,F.n)]),z=last27(key)
   while(n<want){const S=size.map(([k,c])=>[k,c-(have[k]||0)]).filter(([k,c])=>c>=.5&&n+k<=want).sort((p,q)=>q[1]-p[1])[0],k=S?.[0]||1,a=m-Math.min(100,away*Daybook.SEC)*roll(),b=Math.max(m+1,Math.min(z-1,m+4+110*roll())),u={id:P.units.length+1,n:k,car:true,rows:[],left:0,start:a,end:b},r={k:key,a,b,by:'승강기',out:'승강기',act:'stay'}
    u.rows.push(r);P.units.push(u);P.move(u,r);have[k]=(have[k]||0)+1;n+=k}}
  if(n!==n0){const e=stats.level||={더함:0,뺌:0};if(n>n0)e.더함+=n-n0;else e.뺌+=n0-n}
  return n}
 // 아직 타고 오는 일행: 자리에서 거두어 그 문으로 한 사람씩 들임
 function enterLater(f,E,g,q){const L=f.party29.free(g);for(const a of L)if(a.f){f.nav.remove(a);f.total--;a.f=null}crewEnter(f,E,L,{dest:f.key,at:clock()-q.since,day:q.door},g.kind,g.speed)}
 const portFor=(f,by,from,key)=>{const L=f.moves.filter(q=>q.into&&q.path&&!q.reserve38);if(by==='문')return L.filter(street)
  if(by==='승강기')return L.filter(q=>q.type==='elevator');const up=Math.sign(level(key)-level(from));return L.filter(q=>q.type==='escalator'&&!street(q)&&Math.sign(q.path[0][2])===-up)}
 const cameBy=(f,u,r,key,E)=>{if(u.last?.to===key){const q=door(f,u.last);if(q){for(const id of u.ids||[])rides.push({id,...u.last});if(rides.length>200)rides.splice(0,rides.length-200);u.last=null;return q}}const p=u.rows[u.rows.indexOf(r)-1],L=portFor(f,r.by,p?.k||'1F',key),A=L.length?L:f.moves.filter(q=>q.into&&q.path&&!q.reserve38);return calm27(A,key,E)}
 // 문마다 고르게: 그 문으로 들어오려고 기다리는 사람이 가장 적은 문
 const calm27=(A,key,E)=>{const busy=new Map();for(const {actor:a} of id36()?.rooms.get(key)?.people||[])if(a&&!a.f&&a.transit&&/^(outside|liftIn)$/.test(a.state))busy.set(a.transit.port,(busy.get(a.transit.port)||0)+1);const least=Math.min(...A.map(q=>busy.get(q.id)||0)),B=A.filter(q=>(busy.get(q.id)||0)===least);return B[Math.floor(E.random()*B.length)]||null}
 const way27=(f,port)=>{const A=f.moves.filter(q=>q.into&&q.path&&!q.reserve38),B=A.filter(q=>q.type===port?.type);return B.length?B:A}
 const easy=a=>/^(stroll|browse|view)$/.test(a.state)&&!(a.scenePlan||a.ride6||a.wc33||a.s||a.pair||a.host6||a.chair>=0||a.v36||a.o35) // 지금 자리에서 거두어도 되는 사람
 // 층을 열 때: 지금 있어야 할 무리를 자리에 앉힘. 돌려주는 값 = 방금 온 사람의 줄(배우 → 줄)
 function cast(key,sim,f,E,I,R){
  const P=plan(),m=minute(),come=new Map(),n={있음:0,같음:0,처음:0,옮겨옴:0,새로:0,자리없음:0,남는자리:0,바뀐사람:0};if(!P)return null
  const was=new Map(sim.roster.map(a=>[a,a.identity36])),idx=new Map(R.people.map((r,i)=>[r.actor,i])),vac=new Set()
  // 층을 다시 만들 때 손님 수가 다르면 같은 번호의 키·얼굴이 달라짐 → 떠날 때 적어 둔 모습으로
  for(const a of sim.roster){const q=a.role==='guest'&&!kept(a)&&faces.get(a.identity36);if(q&&(q.d.stature!==a.stature||q.d.face6!==a.face6)){const own=a.carry6;Object.assign(a,q.d);for(const k of ['hand6','hold6','stride6'])a[k]=null;a.k6=0;a.carry6=own;n.모습되돌림=(n.모습되돌림||0)+1}}
  const mine=a=>I.records.get(a.identity36)?.actor===a,okA=a=>a.f&&!a.ride6&&!a.wc33&&!a.v36&&!a.o35&&I.records.get(a.identity36)?.actor===a,groups=new Map([[1,sim.roster.filter(a=>a.role==='guest'&&!kept(a)&&!a.party29&&!a.convoy27&&mine(a)&&I.records.get(a.identity36).party.length===1).map(a=>[a])]])
  for(const g of f.party29?.groups||[]){if(!g.list.every(mine)||g.list.some(kept))continue;const k=g.list.length;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(g.list)}
  const now=P.on(key,m).filter(q=>!q.u.gone),in27=new Set(now.map(q=>q.u)),here=now.concat(P.rows(key).filter(({u,r})=>r.a>m&&r.a<m+HOP*Daybook.SEC+.05&&r.act==='stay'&&!u.gone&&!in27.has(u)));/* 지금 타고 오는 무리까지 */for(const {u} of here)u.on=null
  for(const [k,S] of groups){const free=new Set(S),U=here.filter(q=>q.u.n===k).sort((p,q)=>+!!q.u.ids- +!!p.u.ids),later=[],calm=L=>L.every(a=>vac.has(a)||okA(a))&&(k===1||whole(L)) // 화장실·옷 입어 보기·탈것에 있는 사람은 바꾸지 않음(번호를 갖게 하는 것만)
   const byId=new Map(S.map(L=>[L[0].identity36,L]))
   for(const q of U){const L=q.u.ids&&byId.get(q.u.ids[0]);if(L&&free.has(L)&&L.length===q.u.ids.length&&L.every((a,i)=>a.identity36===q.u.ids[i])&&wear(L,q.u,key,I,E,R,idx)==='same'){free.delete(L);n.같음++}else later.push(q)}
   // 일정에 있는데 이 자리 것이 아닌 번호는 모두 거둠(손님 수가 다르게 열리면 일행이 딴 사람끼리 묶여 있음)
   for(const L of free)if(calm(L))for(const a of L){const r=I.records.get(a.identity36);if(tie.has(r.id)){send(r);vac.add(a)}}
   const own=[...free].filter(L=>L.every(a=>!tie.has(a.identity36))).sort((p,q)=>+calm(p)- +calm(q)),spare=[...free].filter(L=>!own.includes(L)&&calm(L)),swap=()=>{const i=own.findIndex(calm);return i<0?null:own.splice(i,1)[0]}
   later.sort((p,q)=>q.r.a-p.r.a) // 막 온 무리부터: 문에서 나와야 하므로 거두기 쉬운 자리를 줌
   const ease=A=>{const i=A.findIndex(L=>L.every(easy)&&calm(L));return i<0?null:A.splice(i,1)[0]}
   for(const q of later){if(q.u.ids?.some(id=>I.records.get(id)?.actor)){n.자리없음++;continue} // 다른 데(타는 중 따위)에 아직 몸이 있음
    const L=k===1&&m-q.r.a<15*Daybook.SEC&&(ease(spare)||ease(own))||(q.u.ids?spare.shift()||swap():own.shift()||spare.shift());if(!L){n.자리없음++;continue}
    const w=wear(L,q.u,key,I,E,R,idx,vac);if(!w){n.자리없음++;continue}n[w==='first'?'처음':w==='mint'?'새로':'옮겨옴']++;free.delete(L);if(q.r.act==='stay')for(const a of L)come.set(a,{u:q.u,r:q.r,since:(m-q.r.a)/Daybook.SEC,door:cameBy(f,q.u,q.r,key,E)})}
   n.있음+=U.length
   for(const L of free){n.남는자리++;if(L.some(a=>tie.has(a.identity36))&&calm(L)){const seat=L.map(a=>idx.get(a)),ids=L.map(()=>3000000+ ++minted);L.forEach((a,i)=>{if(!vac.delete(a))send(I.records.get(a.identity36));newcomer(a,key,I,E,R,seat[i],{mint:[ids[i],ids]})})}}}
  for(const a of vac)if(idx.has(a)){const id=3000000+ ++minted;newcomer(a,key,I,E,R,idx.get(a),{mint:[id,[id]]})} // 남은 빈 몸
  // 일정에 없는 사람도 이제부터 일정을 가짐(다음에 돌아와도 그 사람)
  for(const a of sim.roster)if(a.role==='guest'&&!kept(a)&&mine(a)&&!tie.has(a.identity36)){const L=a.party29?.list||[a];if(L.every(b=>mine(b)&&!kept(b)&&!tie.has(b.identity36)))enrol(L,key,m,E.random)}
  const had=new Set(was.values());for(const [a] of was)if(!had.has(a.identity36))n.바뀐사람++
  stats.cast=n;cast27.add(sim);return come}
 // 새 엔진이 처음 장면에 잡아 둔 자리·줄·약속·음식을 놓고 층에서 거둠(몸만 남음)
 function strip(L,f,E){const n=f.nav,hall=E.food?.plant?E.food:null
  for(const a of L){if(a.state==='consult'&&a.slot?.agent)E.idleStaff(a.slot.agent);hall?.clear(a);a.food8=a.last8q=null;if(a.play6){globalThis.PLAY6?.stop?.(a);a.play6=null}if(a.touch7||a.pair||a.goal&&/^(approach|queue)$/.test(a.state)){if(a.chair>=0)a.chair=a.exitChair=-1;E.retry(a)}}
  for(const a of L){E.release(a);a.pair=a.trip=a.goal=a.s=a.eatery6=a.scenePlan=null;a.chain=a.showEnd=0;a.preseated=false;a.follows=false;a.sat6=a.pin9=a.stay9=a.shut9=null;a.seatTry9=0;if(a.f){n.remove(a);f.total--;a.f=null}}}
 // 일정에 없는데 층에 있는 사람(남는 몸): 그때부터 일정을 가짐 → 다음에 돌아와도 그 사람
 function enrol(L,key,m,rnd){const b=Math.max(m+1,Math.min(last27(key)-1,m+Daybook.SEC*(20+340*rnd()))),u={id:sheet.units.length+1,n:L.length,car:false,rows:[],left:0,start:m-1,end:b},r={k:key,a:m-1,b,by:'승강기',out:'승강기',act:'stay'};u.rows.push(r);sheet.units.push(u);sheet.move(u,r);bind(u,L.map(a=>a.identity36));u.on=key;return u}
 // 몸 L 을 한 무리로. party.js gather 와 같지만 길은 안 찾음(곧 party() 가 자리를 정함): gather 로 45무리를 묶으면 길 지도를 그때마다 새로 그려 층 여는 데 90 ms 가 더 들었음
 function band(f,E,L,kind,speed,passage){const G=f.party29,g={id:G.groups.reduce((n,g)=>Math.max(n,g.id),0)+1,kind,list:L,lead:L[0],heading:0,across:false,spread:0,wayX:0,wayY:0,aim:null,speed,child:null,childSlot:-1,tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:0,until:0,waiting:0,rest:0,seen:-50,side:1};if(passage)g.passage43=passage
  L.forEach((a,i)=>{Object.assign(a,{party29:g,partyIndex29:i,travel29:0,avoid29:E.random()>.5?1:-1,tray:false,idle29:0,stay9:null,chair:-1,exitChair:-1});a.lane6??=.1;G.members.push(a)});G.groups.push(g);return g}
 // 다시 여는 층: 보던 그 사람들을 빠짐없이 놓음. 새 엔진의 '일행 묶음'은 손님 수가 조금만 달라도 딴 사람끼리 묶여 있어, 예전에는 크기가 맞는 묶음이 모자라면
 // 보던 일행이 통째로 사라지고 새 사람이 섰음(2층 300명 가운데 46명, 12/29) → 묶음을 모두 풀고 몸에 번호를 입힌 뒤 일정표의 무리대로 다시 묶음
 function recast(key,sim,f,E,I,R,rec){
  const P=plan(),m=minute(),come=new Map(),n={있음:0,같음:0,처음:0,옮겨옴:0,새로:0,자리없음:0,남는자리:0,바뀐사람:0},rnd=E.random,g29=f.party29,mine=a=>I.records.get(a.identity36)?.actor===a
  const stuck=a=>a.ride6||a.wc33||a.v36||a.o35||a.convoy27,all=sim.roster.filter(a=>a.role==='guest'&&!kept(a)&&mine(a)),tight=new Set(all.filter(stuck));for(const g of g29?.groups||[])if(g.list.some(a=>stuck(a)||kept(a)||a.role!=='guest'||!mine(a)))for(const a of g.list)tight.add(a) // 막 타고 오는·화장실에 있는 몸은 그대로 둠
  const body=all.filter(a=>!tight.has(a)),was=new Map(all.map(a=>[a,a.identity36])),idx=new Map(R.people.map((r,i)=>[r.actor,i])),native=new Map() // 아직 아무 일정도 없는 새 묶음(번호·옷이 서로 짝): 처음 오는 무리가 그대로 씀
  for(const g of g29?.groups?.slice()||[])if(!tight.has(g.list[0])){const L=g.list.slice();if(L.every(a=>!tie.has(a.identity36))){if(!native.has(L.length))native.set(L.length,[]);native.get(L.length).push([L,g.kind,g.speed])}}
  const passage=g29?.groups.find(g=>g.passage43)?.passage43;strip(body,f,E);for(const g of g29?.groups?.slice()||[])if(!tight.has(g.list[0]))g29.free(g)
  const now=P.on(key,m).filter(q=>!q.u.gone),in27=new Set(now.map(q=>q.u)),U=now.concat(P.rows(key).filter(({u,r})=>r.a>m&&r.a<m+HOP*Daybook.SEC+.05&&r.act==='stay'&&!u.gone&&!in27.has(u)))
  const seen=new Set([...rec.rows.keys(),...rec.groups.flatMap(g=>g.ids)]),rank=q=>!q.u.ids?2:q.u.ids.some(id=>seen.has(id))?0:1;U.sort((p,q)=>rank(p)-rank(q)||p.r.a-q.r.a) // 보던 사람 → 다른 층에서 본 사람 → 처음 오는 사람
  const at=new Map(body.map(a=>[a.identity36,a])),free=new Set(body),wide=new Set(tight);for(const {u} of U)u.on=null
  // 몸 나누기: 제 번호를 가진 몸이 있으면 그 몸
  const plan27=[];let room=body.length
  for(const q of U){const u=q.u;if(u.ids?.some(id=>{const b=I.records.get(id)?.actor;return b&&!at.has(id)})){if(u.ids.every(id=>wide.has(I.records.get(id)?.actor))){u.on=key;n.같음++}else n.자리없음++;continue}
   if(room<u.n){n.자리없음++;const i=u.rows.indexOf(q.r);slide(u,i,m+Daybook.SEC*(6+60*rnd())-q.r.a);continue}room-=u.n;const L=u.ids?.map(id=>{const a=at.get(id);if(a)free.delete(a);return a})||null;plan27.push({q,L})}
  for(const p of plan27)if(!p.L){const N=p.q.u.n===1?null:native.get(p.q.u.n),i=N?N.findIndex(([L])=>L.every(a=>free.has(a))):-1;if(i>=0){const [L,kind,speed]=N.splice(i,1)[0];p.L=L;p.kind=kind;p.speed=speed;p.own=true;for(const a of L)free.delete(a)}else if(p.q.u.n===1){for(const a of free)if(!tie.has(a.identity36)&&I.records.get(a.identity36).party.length===1){p.L=[a];p.own=true;free.delete(a);break}}}
  const spare=[...free].sort((a,b)=>+!tie.has(a.identity36)- +!tie.has(b.identity36));for(const p of plan27){p.L||=p.q.u.ids?[]:Array(p.q.u.n).fill(null);if(!p.L.length)p.L=Array(p.q.u.n).fill(null);p.L=p.L.map(a=>a||(p.fresh=true,spare.shift()))}
  // 번호 입히기: 딴 번호가 될 몸의 번호를 먼저 모두 거둠
  const off=a=>{const r=I.records.get(a.identity36);if(r?.actor===a)send(r)}
  for(const {q,L,own} of plan27)if(!own)L.forEach((a,i)=>{if(a.identity36!==q.u.ids?.[i])off(a)});for(const a of spare)if(tie.has(a.identity36))off(a)
  for(const p of plan27){const {q,L}=p,u=q.u,ids=u.ids||(p.own?L.map(a=>a.identity36):L.map(()=>3000000+ ++minted));if(u.n>1&&g29){p.kind||=u.kind||'friends';p.speed||=u.speed||(p.kind==='couple'?.908:.985)+rnd()*.134;band(f,E,L,p.kind,p.speed,passage);u.kind=p.kind;u.speed=p.speed}
   let w=u.ids?'같음':'처음';L.forEach((a,i)=>{if(I.records.get(ids[i])?.actor===a){const t=faces.get(ids[i]);if(u.ids&&t&&(t.d.stature!==a.stature||t.d.face6!==a.face6)){const own=a.carry6;Object.assign(a,t.d);for(const k of ['hand6','hold6','stride6'])a[k]=null;a.k6=0;a.carry6=own}return}
    if(!u.ids){w='새로';newcomer(a,key,I,E,R,idx.get(a),{mint:[ids[i],ids]})}else{if(!ids.every(id=>seen.has(id)))w='옮겨옴';newcomer(a,key,I,E,R,idx.get(a),{r:I.records.get(ids[i]),...mien(ids[i],I),row:true})}})
   bind(u,L.map(a=>a.identity36));u.on=key;n[w]++;if(!ids.every(id=>seen.has(id))&&q.r.act==='stay')for(const a of L)come.set(a,{u,r:q.r,since:(m-q.r.a)/Daybook.SEC,door:cameBy(f,u,q.r,key,E)})}
  for(const a of spare){n.남는자리++;const r=I.records.get(a.identity36);if(r?.actor!==a||r.party.length>1){if(r?.actor===a)send(r);const id=3000000+ ++minted;newcomer(a,key,I,E,R,idx.get(a),{mint:[id,[id]]})}const u=enrol([a],key,m,rnd);come.set(a,{u,r:u.rows[0],since:4+30*rnd(),door:cameBy(f,u,u.rows[0],key,E)})}
  n.있음=U.length;const had=new Set(was.values());for(const a of all)if(!had.has(a.identity36))n.바뀐사람++
  stats.cast=n;cast27.add(sim);come.body=body;return come}
 // 그 자리에 올 무리는 일정의 그 시각까지(길면 1분) 문밖에서 기다리지 않고 곧 옴: 그만큼 일정을 앞당김.
 // 전에는 나간 자리가 그동안 비어, 한 층을 계속 보고 있으면 손님이 차츰 줄었음(11층 90분에 82 → 56명, 12/30)
 function hurry(u,r,at){const d=at-r.a;if(!(d<0))return;let i=u.rows.indexOf(r);slide(u,i,d);const end=at-HOP*Daybook.SEC
  for(let w;i&&(w=u.rows[i-1])&&!w.done&&w.b>end;){if(w.a<end-.01){w.b=end;break}u.rows.splice(--i,1);sheet.drop(w)}}
 // 보고 있는 층에서 한 사람(또는 일행)이 떠난 뒤 그 자리에 올 무리
 function follow27(L,key,I,E,R,port){
  const P=plan(),m=minute(),f=port.f||L[0].transit&&null,u=tie.get(L[0].identity36)||adopt(L,key,m);for(const a of L)faces.set(a.identity36,looks(a))
  if(u)reroute(u,key,m,port);const q=due(P,key,L.length,m,port.type)
  if(q&&wear(L,q.u,key,I,E,R)){stats.dayIn=(stats.dayIn||0)+1;hurry(q.u,q.r,m+Daybook.SEC*3);return q}
  const old=L.map(a=>I.records.get(a.identity36)),seat=old.map(r=>R.people.indexOf(r)),ids=L.map(()=>3000000+ ++minted);if(seat.some(i=>i<0))return null;for(const r of old)send(r);L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],{mint:[ids[i],ids]}));stats.dayExtra=(stats.dayExtra||0)+1;return null}
 const crews=[],fresh=()=>{if(poolDay!==day()){poolDay=day();pool.length=crews.length=0}} // 날이 바뀌면 번호 장부가 새것이라 목록도 버림
 const looks=a=>{const d={};for(const k of KEEP){const v=a[k];if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))d[k]=v;else if((k==='look'||k==='wear6')&&Array.isArray(v)&&v.every(Number.isFinite))d[k]=v.slice()}if(!d.body6)delete d.wear6;if(Number.isFinite(a.stride6))d.stride=a.stride6/* 쟁반을 든 동안은 보폭이 잠깐 24% 짧음: 그 값을 적으면 다녀올 때마다 또 줄었음 */;return {d,own:(a.carry6||[]).filter(q=>q.how!=='hand').map(q=>({...q}))}}
 // 그린 몸(키·보폭·살빛·머리빛)은 그리는 쪽이 '몇 번째 몸인가'로 정하고, 다시 열 때마다 보폭·품을 한 번 더 곱했음 → 떠날 때 모습을 그대로 돌려줌(가족·휠체어·직원도)
 const redress=(sim,I)=>{for(const a of sim.roster){const q=faces.get(a.identity36);if(!q?.d.body6||I?.records.get(a.identity36)?.actor!==a)continue;Object.assign(a,q.d);a.stride6=null;a.k6=0;if(q.d.wear6)a.wear6=q.d.wear6.slice();a.work7=a.work6}}
 // 그 문으로 가면 몇 층인가: 에스컬레이터는 바로 위·아래, 승강기는 번호로 정한 한 층(문 연 층 가운데)
 function whither(key,port,id){
  const F=globalThis.Identity36?.FLOORS||[],i=F.indexOf(key);if(!port||i<0)return null
  if(/^ESC-20-B\./.test(port.id))return null // 영화관으로 가는 것: 이어진 매장 층이 없음
  if(port.type==='escalator'){const h=port.path?.at(-1)[2]||0;if(!h)return 'OUT' /* 1층 정문·옆문: 귀가 */;return F[i+Math.sign(h)]||null}
  if(port.type!=='elevator')return null
  const L=F.filter(k=>k!==key&&!SHUT.test(k)&&open(k));return L.length?L[(Math.imul(id,2654435761)>>>8)%L.length]:null
 }
 // 도착 층에서 내릴 문: 같은 승강기, 또는 탄 에스컬레이터의 끝과 이어진 쪽
 function door(f,e){const L=f.moves.filter(q=>q.into&&q.path&&!q.reserve38);if(e.type==='elevator')return L.find(q=>q.id===e.port)||null
  if(!e.end)return null;const up=Math.sign(level(f.key)-level(e.from));let b=null,d=5;for(const q of L)if(q.type==='escalator'&&Math.sign(q.path[0][2])===-up){const k=hyp(q.path[0][0]-e.end[0],q.path[0][1]-e.end[1]);if(k<d){d=k;b=q}}
  return b||L.find(q=>q.type==='escalator'&&Math.sign(q.path[0][2])===-up)||null} // 이어진 쪽이 그 층에서 막혀 있으면 같은 방향의 다른 에스컬레이터
 const street=q=>q.type==='escalator'&&q.path&&!q.path[0][2]&&!q.path.at(-1)[2] // 걸어서 드나드는 바깥문
 function away(r,q,key,port,at){pool.push({r,...q,T:clock(),from:key,port:port?.id,type:port?.type,end:port?.path?.at(-1),dest:whither(key,port,r.id),at});r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT';if(pool.length>1200){const i=pool.findIndex(q=>q.dest==='OUT');pool.splice(i<0?0:i,1)}}
 function depart(a,key,I,port=null,at=clock()+HOP){const r=I.records.get(a.identity36);if(r)away(r,looks(a),key,port,at)}
 function minting(a,key,I,E,id=3000000+ ++minted,party=[id]){
  E.renew(a);const W=globalThis.ANS_WARDROBE,d={...W?.actor?.(a,key,id)};let r=null
  // 옷장의 커플 열쇠는 '층/무리 번호' 라 앞사람들이 이미 씀(셋째부터 '커플은 두 사람만' 오류로 사람이 모두 꺼졌음, 12/29) → 새 일행은 새 열쇠
  if(d.커플!=null)d.커플=party.length===2?'새/'+party[0]:null;if(d.보호자!=null)d.보호자=party[0]
  for(const q of [d,{...d,커플:null,보호자:null}])try{r=I.add(id,'new/'+key,party,q,null,a.stature);break}catch(e){if(!q.커플&&!q.보호자&&q!==d)throw e}
  r.initial={face:a.face6,height:a.stature,head:a.work6}
  const h=(a.carry6||[]).filter(q=>q.how==='hand');r.bags=h.map((q,i)=>Object.freeze({token:id+'/'+i,kind:q.kind,color:null,tint:q.tint&&Object.freeze([...q.tint]),how:'hand',side:q.side||-1,n:q.n||0,turn:q.turn||0,at:0,prior:true}));r.firstBags=h.length;stats.fresh=(stats.fresh||0)+1;return r
 }
 function newcomer(a,key,I,E,room,at,e=null){
  const now=clock();let best=1e9
  if(!e)for(const q of pool){if(q.dest==='OUT')continue;if(q.dest===key&&q.at<=now+HOP){e=q;break}if(q.dest&&now<q.at+60||q.from===key&&(minted<900||now-q.T<300))continue;const s=Math.abs(level(q.from)-level(key))*10-Math.min(9,(now-q.T)/60);if(s<best){best=s;e=q}}
  for(const k of ['hand6','hold6','stride6','wear6','body6','paint6','work7','give8','new6'])a[k]=null;a.k6=0
  let r=null
  const own=e?.mint;if(own)e=null
  if(!e){try{r=own?minting(a,key,I,E,...own):minting(a,key,I,E)}catch(err){minted=Math.max(minted,900);stats.worn=(stats.worn||0)+1;e=pool.filter(q=>!q.dest||q.at<=now).sort((p,q)=>p.T-q.T)[0]||pool[0];if(!e)throw err}} // 옷 조합이 모자라면 먼저 나갔던 사람이 다시 옴
  if(e){const i=pool.indexOf(e);if(i>=0)pool.splice(i,1);r=e.r;Object.assign(a,e.d);if(a.body6)a.work7=a.work6;const g=globalThis.PEOPLE_FLOOR?.[key]?.ground||0;a.carry6=e.own.concat(globalThis.Identity36.props(r.bags,g));stats.moved=(stats.moved||0)+1;if(e.dest===key&&!e.row){stats.rode=(stats.rode||0)+1;rides.push({id:r.id,from:e.from,port:e.port,type:e.type,end:e.end,to:key});if(rides.length>200)rides.shift()}}
  a.hasBag=!!r.bags?.length;I.tag(r,a);r.actor=a;r.home=key;r.staff=false;r.own=(a.carry6||[]).filter(q=>q.how!=='hand');r.carry=a.carry6;room.people[at]=r;I.visit(r,key,room.minute||630)
  return e
 }
 const lone=(a,I)=>a.role==='guest'&&!odd(a)&&!a.party29&&I?.records.get(a.identity36)?.party.length===1
 // 보고 있는 층에서 누가 에스컬레이터·승강기를 타고 떠남(문이 닫힌 뒤): 그 사람은 갈 층으로, 이 자리에는 다른 층에서 온 손님
 function moved(a,port,E){
  if(!on())return;const key=port.f?.key,I=id36(),R=I?.rooms.get(key);if(a.convoy27){if(a.convoy27.phase==='out'&&!E.closing(port.f))E.stop(a,'outside',10,1e6);return}
  if(!R||!FLOORS.test(key)||!open(key)||!lone(a,I)||E.closing(port.f)||E.late(port.f))return
  const i=R.people.findIndex(r=>r.actor===a);if(i<0)return;fresh()
  if(plan()){const q=follow27([a],key,I,E,R,port),d=q?cameBy(port.f,q.u,q.r,key,E):calm27(way27(port.f,port),key,E);if(d){a.swap36=d.id;a.transit.type=d.type;a.transit.port=d.id}/* 들어오는 때(a.due)는 엔진이 정한 그대로: 끈 판과 같은 틈으로 한 사람씩 */return}
  depart(a,key,I,port);const e=newcomer(a,key,I,E,R,i),all=port.f.moves.filter(q=>q.into&&q.path&&!q.reserve38),side=all.filter(q=>street(q)===!e),L=side.length?side:all,q=e?.dest===key&&door(port.f,e)||L[Math.floor(E.random()*L.length)]
  if(q){a.swap36=q.id;a.transit.type=q.type;a.transit.port=q.id;if(e?.dest===key)a.due=E.time+Math.max(.2,e.at-clock())}
 }
 const where=id=>{if(dayOn()&&sheet&&tie.has(id)){const u=tie.get(id),k=sheet.where(u,minute());return k==='OUT'?null:{k,act:k==='LIFT'?'lift':'walk'}}const e=pool.find(q=>q.r.id===id)||crews.find(c=>c.list.some(q=>q.r.id===id));return e?.dest&&e.dest!=='OUT'?{k:clock()<e.at-4?'LIFT':e.dest,act:'lift'}:null} // 옮기는 중인 사람이 있는 곳
 // ── 일행이 함께 층을 옮김: 무리를 풀어 같은 에스컬레이터로 → 모두 타면 한 묶음(crews)으로 → 도착 층에서 한 사람씩 내려 다시 한 무리(party.js gather·join). 나간 자리에는 같은 수의 다른 일행이 들어옴
 const GO=globalThis.LIFE_GO||600 // 한 일행이 층을 옮기기까지 평균 초
 const whole=L=>!L.some(a=>a.wc33||a.o35||a.v36||a.kid6||a.wheel36||a.moment17||a.play6||a.age29<18)
 function crewAway(L,key,I,port,at,kind,speed){
  const list=L.map(a=>{const r=I.records.get(a.identity36);return {r,...looks(a)}});for(const {r} of list){r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT'}
  const e={list,kind,speed,n:list.length,T:clock(),from:key,port:port?.id,type:port?.type,end:port?.path?.at(-1),dest:whither(key,port,list[0].r.id),at};crews.push(e);if(crews.length>300)crews.shift();return e}
 // 자리의 배우 L 에게 오는 일행(없으면 밖에서 온 새 일행)의 번호·모습을 입힘
 function crewIn(L,key,I,E,R,e=null){
  const now=clock(),n=L.length
  e||=crews.find(c=>c.n===n&&c.dest===key&&c.at<=now+HOP)||crews.find(c=>c.n===n&&c.dest!=='OUT'&&!(c.dest&&now<c.at+60)&&!(c.from===key&&now-c.T<300&&crews.length<250))||null
  const seat=L.map(a=>R.people.findIndex(r=>r.actor===a||r.id===a.identity36));if(e)crews.splice(crews.indexOf(e),1)
  const ids=e?null:L.map(()=>3000000+ ++minted)
  L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],e?{...e.list[i],from:e.from,port:e.port,type:e.type,end:e.end,dest:e.dest,at:e.at}:{mint:[ids[i],ids]}))
  if(e?.dest===key)stats.crews=(stats.crews||0)+1
  return e}
 // 문밖에 있는 L 을 그 문으로 한 사람씩 들임
 function crewEnter(f,E,L,e,kind,speed,left=null){
  const key=f.key,all=f.moves.filter(q=>q.into&&q.path&&!q.reserve38),side=all.filter(q=>q.type==='escalator'&&street(q)===!e),q=e?.day||e?.dest===key&&door(f,e)||(side.length?side:all)[Math.floor(E.random()*(side.length||all.length))]
  const C={phase:'in',f,list:L.slice(),kind,speed,g:null,got:0,q,t:E.time};left??=e?.dest===key?Math.max(.2,e.at-clock()):3+4*E.random()
  L.forEach((a,i)=>{a.convoy27=C;a.trip=null;outside(a,{door:q,gate:q.id,rode:true,left:left+i*1.9},key,f,E)});(f.crews27||=[]).push(C);return C}
 function landed(a,E){const C=a.convoy27;if(!C)return false
  if(C.phase!=='in'||!a.f?.party29){a.convoy27=null;return false}
  if(C.g&&a.f.party29.groups.includes(C.g)&&hyp(a.x-C.g.lead.x,a.y-C.g.lead.y)>4)return false/* 앞사람이 벌써 멀리 있거나 딴 문에서 내림: 멀리서 묶으면 굳음 → 걸어가 붙음(gatherUp) */
  if(C.g&&a.f.party29.groups.includes(C.g))a.f.party29.join(C.g,a);else{C.g=a.f.party29.gather([a],C.kind,C.speed);C.g.crew27=C}
  if(++C.got>=C.list.length){for(const b of C.list)b.convoy27=null;C.g.crew27=null;C.f.crews27.splice(C.f.crews27.indexOf(C),1)}
  return true}
 // 흩어진 일행: 떨어진 사람이 앞사람 곁으로 걸어가 붙음
 function gatherUp(C,f,E){const g=C.g;if(!g||!f.party29.groups.includes(g))return
  for(const a of C.list){if(!a.f||a.party29||a.ride6||a.wc33)continue;const v=g.lead,d=hyp(a.x-v.x,a.y-v.y)
   if(d<2.4&&f.nav.line(a.x,a.y,v.x,v.y,.2)){E.release(a);if(a.touch7)E.retry(a);a.trip=a.goal=null;landed(a,E);continue}
   if(a.to27&&a.goal===a.to27&&hyp(a.to27[0]-v.x,a.to27[1]-v.y)<3)continue
   let p=null;for(let i=0;i<16&&!p;i++){const t=(i+a.id)*2.399,R=.9+.05*i,x=v.x+R*Math.sin(t),y=v.y+R*Math.cos(t);if(f.nav.free(x,y,.3)&&f.nav.nearest(x,y,1.25)>=0&&f.nav.line(x,y,v.x,v.y,.2))p=[x,y,0,-1]}
   if(p){E.release(a);if(a.touch7)E.retry(a);a.trip=null;E.go(a,'stroll',p,10);a.to27=a.goal}}}
 function tick(f,E){ // 1초에 한 번
  if(!on()||!f.party29)return;const key=f.key,I=id36(),R=I?.rooms.get(key),shut=E.closing(f)
  for(const C of (f.crews27||[]).slice()){if(C.phase!=='out'){if(!shut)gatherUp(C,f,E);continue}
   if(shut){for(const a of C.list){a.convoy27=null;if(!a.f&&a.state==='outside')a.due=E.time+4}f.crews27.splice(f.crews27.indexOf(C),1);continue}
   const gone=a=>!a.f&&!a.ride6&&a.state==='outside'
   if(C.list.every(gone)&&R){f.crews27.splice(f.crews27.indexOf(C),1);fresh();if(plan()){const q=follow27(C.list,key,I,E,R,C.port),d=q&&cameBy(f,q.u,q.r,key,E);crewEnter(f,E,C.list,q?{dest:key,at:clock(),day:d}:null,C.kind,C.speed,3+4*E.random());continue}crewAway(C.list,key,I,C.port,clock()+HOP/2,C.kind,C.speed);const e=crewIn(C.list,key,I,E,R);crewEnter(f,E,C.list,e,C.kind,C.speed);continue}
   const lost=E.time-C.t>80
   for(const a of C.list)if(a.f&&!a.ride6&&!a.wc33&&!(a.slot===C.port&&/^(gate|liftWait)$/.test(a.state))&&!lost){E.release(a);a.trip=null;E.transfer(a,null,C.port)}
   if(lost&&!C.list.some(a=>a.ride6||a.wc33)){ // 붐벼서 못 탐: 남은 사람끼리 다시 모이고, 이미 탄 사람은 되돌아와 붙음
    // 떨어져 있는 채로 묶으면 뒤따르는 사람이 길을 못 찾아 몇 분씩 굳었음(12층) → 앞사람 곁에 있는 사람만 바로 묶고, 먼 사람은 걸어와서 붙음(아래 gatherUp)
    stats.lost27=(stats.lost27||0)+1;const all=C.list.filter(a=>a.f),lead=all[0],here=all.filter(a=>hyp(a.x-lead.x,a.y-lead.y)<2.4);C.phase='in';C.got=here.length
    for(const a of all){E.release(a);if(a.touch7)E.retry(a);a.goal=null;if(!here.includes(a))E.stop(a,'stroll',10,3)/* 문 앞 상태로 남기면 자리 없는 채 문을 물어 오류로 모두 꺼짐 */}
    if(here.length){C.g=f.party29.gather(here,C.kind,C.speed);C.g.crew27=C}
    C.list.filter(a=>!a.f).forEach((a,i)=>{const q=f.moves.find(q=>q.into&&q.path&&q.type==='escalator')||f.moves.find(q=>q.into&&q.path);outside(a,{door:q,gate:q.id,rode:true,left:.5+i*2},key,f,E)})
    if(C.got>=C.list.length){for(const b of C.list)b.convoy27=null;C.g.crew27=null;f.crews27.splice(f.crews27.indexOf(C),1)}}}
  if(shut||E.late(f)||!R||!FLOORS.test(key)||!open(key)||(f.crews27?.length||0)>3||E.random()>f.party29.groups.length/GO)return
  const G=f.party29.groups.filter(g=>!g.crew27&&!g.home36&&whole(g.list)),g=G[Math.floor(E.random()*G.length)];if(!g)return
  const L=g.list,a=g.lead,P=f.moves.filter(q=>q.out&&q.path&&q.type==='escalator'&&!q.stair/* 한 줄로 내려가는 물길 계단은 일행이 다 타기 전에 흩어짐 */&&!q.reserve38&&(q.load||0)+L.length<=5&&(!f.nav.part||f.nav.same(a.x,a.y,q.out))&&goes(key,q)).map(q=>[q,hyp(q.out[0]-a.x,q.out[1]-a.y)+25*E.random()]).sort((p,q)=>p[1]-q[1]);if(!P.length)return
  const C={phase:'out',f,list:L.slice(),kind:g.kind,speed:g.speed,port:P[0][0],t:E.time};f.party29.free(g);(f.crews27||=[]).push(C)
  for(const a of C.list){a.goal=null;a.slot=null;a.chair=a.exitChair=-1;a.trip=null;a.convoy27=C;E.stop(a,'stroll',10,.01);E.transfer(a,null,C.port)}
 }
 const goes=(key,q)=>{const k=whither(key,q,0);return !!k&&(k==='OUT'||!SHUT.test(k)&&open(k))}
 function calledCrews(key,I){
  const now=clock()
  for(const [k,rec] of book){if(k===key||rec.day!==day())continue
   for(const g of rec.groups){if(!g.exit||g.taken)continue;const at=rec.clock+HOP*.8;if(at>now+HOP||whither(k,g.exit,0)!==key)continue
    const list=g.ids.map((id,i)=>({r:I.records.get(id),...g.exit.who[i]}));if(list.some(q=>!q.r||q.r.actor))continue
    g.taken=true;crews.push({list,kind:g.kind,speed:g.speed,n:list.length,T:now,from:k,port:g.exit.id,type:g.exit.type,end:g.exit.path[0],dest:key,at});for(const {r} of list){r.home='OUT';r.k='OUT'}}}
  return crews.filter(c=>c.dest===key&&c.at<=now+HOP)}
 // 다른 층 장부에서 '이 층으로 오는 문을 탄' 사람을 데려옴
 function called(key,I){
  const now=clock()
  for(const [k,rec] of book){if(k===key||rec.day!==day())continue
   for(const [id,r] of rec.rows){if(!r?.exit||r.taken)continue;const at=rec.clock+r.left+(r.act==='out'?0:HOP);if(at>now+HOP||whither(k,r.exit,id)!==key)continue
    const p=I.records.get(id);if(!p||p.actor||p.party.length!==1)continue;r.taken=true;away(p,r.exit.who,k,r.exit,at)}}
  return pool.filter(q=>q.dest===key&&q.at<=now+HOP).sort((a,b)=>b.at-a.at).slice(0,16)
 }
 // 가장 가까운 '서 있을 수 있는' 칸. 벽·물건·사람·화장실·입구 앞을 피함
 function finder(f,E){
  // 칸이 좋은지는 물어볼 때 한 번만 셈(모든 칸을 미리 재면 층 여는 데 25 ms)
  const n=f.nav,quiet=(f.p.keep6||[]),cell=new Map(),S=1.5,ok27=new Uint8Array(n.N),at=(i,j)=>(i+4096)*8192+j+4096
  for(let i=0;i<n.N;i++){if(n.privy[i]||n.sealed?.[i]||n.shut?.[i])continue;const k=at(Math.floor(n.X[i]/S),Math.floor(n.Y[i]/S));let L=cell.get(k);if(!L)cell.set(k,L=[]);L.push(i)}
  const fine=i=>{if(!ok27[i]){const x=n.X[i],y=n.Y[i];ok27[i]=!n.free(x,y,.33)||n.inWC38?.(x,y,.3)||quiet.some(q=>(q[0]-x)**2+(q[1]-y)**2<.85)?2:1}return ok27[i]===1}
  return (x,y,ok,gap=.72,max=30)=>{let best=-1,d=1e9;const cx=Math.floor(x/S),cy=Math.floor(y/S)
   for(let r=0;r<=max;r++){if(best>=0&&(r-1)*S>Math.sqrt(d))break
    for(let i=cx-r;i<=cx+r;i++)for(let j=cy-r;j<=cy+r;j++){if(r&&Math.max(Math.abs(i-cx),Math.abs(j-cy))!==r)continue;const L=cell.get(at(i,j));if(!L)continue
     for(const k of L){const q=(n.X[k]-x)**2+(n.Y[k]-y)**2;if(q<d&&fine(k)&&!n.near(n.X[k],n.Y[k],null,gap)&&(!ok||ok(n.X[k],n.Y[k]))){d=q;best=k}}}}
   return best<0?null:[n.X[best],n.Y[best],Math.sqrt(d)]}
 }
 const has=key=>book.has(key)
 const arrival=(f,e)=>{const q=door(f,e)||f.moves.filter(q=>q.into&&q.path)[e.r.id%Math.max(1,f.moves.filter(q=>q.into&&q.path).length)]||null;return {act:'out',go:false,left:Math.max(0,e.at-clock()),x:q?.into[0]??0,y:q?.into[1]??0,a:q?.into[2]||0,to:null,door:q,gate:q?.id,todo:1,trip:null,sold:0,steps:1,rode:true}}
 // 처음 여는 층: 다른 층에서 이 층으로 오던 사람만 들임. 어슬렁거리던 손님(아직 아무도 못 본 사람)과 자리를 바꿈
 function arrivals(key,sim,f,E){
  const I=id36(),R=I?.rooms.get(key);if(!R||R.sim!==sim||!FLOORS.test(key)||!open(key)||f.p.closed36||E.closing(f)||E.late(f))return null
  fresh();if(plan()){const c=cast(key,sim,f,E,I,R),seat=finder(f,E),done=new Set();let rode=0
   for(const [a,q] of c)if(q.since<15&&q.door&&a.f&&!done.has(a)){ // 막 온 사람은 그 문에서 나오거나 문 가까이
    const g=a.party29;if(g){for(const b of g.list)done.add(b);if(q.since<0&&!g.crew27){enterLater(f,E,g,q);rode+=g.list.length}continue}
    if(!easy(a))continue // 이야기 짝·줄·의자에 묶인 사람은 그대로 둠
    if(a.touch7)E.retry(a);E.release(a);a.trip=a.goal=null;f.nav.remove(a);f.total--;a.f=null;rode++
    outside(a,{door:q.door,gate:q.door.id,rode:true,left:Math.max(.2,-q.since)},key,f,E)
    if(q.since>2){const r=q.door.into,p=seat(r[0]+Math.sin(r[2]||0)*q.since*.6,r[1]+Math.cos(r[2]||0)*q.since*.6,null);if(p){E.spawn(a,f,[p[0],p[1],r[2]||0]);a.floor=key;a.transit=null;a.swap36=null;a.born=0;a.motion4=null;if(a.tile38)a.tile38.live=false;a.todo=2;E.walk(a)}}}
   stats.last={first:true,rode,day:stats.cast};return stats.last}
  const come=called(key,I),rnd=E.random,info={first:true,rode:0,crews:0}
  for(const e of f.party29?calledCrews(key,I):[]){const q=f.party29.groups.find(q=>q.list.length===e.n&&!q.crew27&&whole(q.list)&&q.list.every(a=>a.f));if(!q)continue
   const L=f.party29.free(q);for(const a of L){const old=I.records.get(a.identity36);f.nav.remove(a);f.total--;a.f=null;if(old){old.actor=old.carry=old.own=null;old.home='OUT';old.k='OUT'}}
   crewIn(L,key,I,E,R,e);crewEnter(f,E,L,e,e.kind,e.speed);info.crews++}
  if(!come.length){stats.last=info;return info}
  const L=sim.roster.filter(a=>a.f&&/^(stroll|browse|view)$/.test(a.state)&&!a.scenePlan&&!a.ride6&&!a.wc33&&!a.s&&!a.pair&&!a.host6&&!(a.chair>=0)&&!a.v36&&!a.o35&&lone(a,I)),seat=finder(f,E)
  for(const e of come){const a=L.shift();if(!a)break;const i=R.people.findIndex(r=>r.actor===a);if(i<0)continue
   const old=I.records.get(a.identity36);if(a.touch7)E.retry(a);E.release(a);a.trip=a.goal=null;f.nav.remove(a);f.total--;a.f=null;old.actor=old.carry=old.own=null;old.home='OUT';old.k='OUT'
   newcomer(a,key,I,E,R,i,e);const r=arrival(f,e);outside(a,r,key,f,E);info.rode++
   const ago=clock()-e.at;if(ago>2&&r.door){const p=seat(r.x+Math.sin(r.a)*Math.min(12,ago*.6),r.y+Math.cos(r.a)*Math.min(12,ago*.6),null);if(p){E.spawn(a,f,[p[0],p[1],r.a]);a.floor=key;a.transit=null;a.swap36=null;a.born=0;a.motion4=null;if(a.tile38)a.tile38.live=false;a.todo=1;E.walk(a)}}}
  stats.last=info;return info
 }
 function outside(a,r,key,f,E){const q=r.door||f.moves.find(q=>q.id===r.gate&&q.into)||f.moves.find(q=>q.into)||f.moves[0];a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};a.chair=a.exitChair=-1;if(r.rode&&r.gate)a.swap36=r.gate;E.stop(a,'outside',10,r.back?.2:Math.max(.2,r.left))}
 function resume(key,sim,seconds=null){
  const rec=book.get(key);book.delete(key)
  const f=sim?.frames?.[key],E=sim?.life27;if(!on()||!E||!f)return null
  wire();newday();redress(sim,id36())
  if(!rec)return arrivals(key,sim,f,E)
  fresh()
  const dt=seconds??since(rec)
  if(!open(key)||f.p.closed36||rec.day!==day()||!(dt>=0)||E.closing(f))return null
  const t0=globalThis.performance?.now?.()||0,rnd=E.random,n=f.nav,hall=E.food?.plant?E.food:null
  const mine=[],byId=new Map(),info={dt,people:0,same:0,moved:0,walkers:0,lost:0,groups:0,groupsLost:0,acts:{}}
  const busy=a=>!a.f&&!lift27||odd(a)||a.party29||a.wc33||a.v36||a.o35||a.ride6;let lift27=false /* recast 는 몸을 먼저 층에서 거둠 */
  const I0=id36(),R0=I0?.rooms.get(key),sheet27=R0?.sim===sim&&f.p.upper?.staffOnly!==true&&plan(),come27=sheet27?recast(key,sim,f,E,I0,R0,rec):null
  lift27=!!come27;for(const a of sim.roster)if(mans(a))byId.set(who(a),a)
  // 1. 새 엔진이 잡아 둔 자리·줄·약속·음식을 모두 놓음
  for(const [id,r] of rec.rows){const a=byId.get(id);if(!r||!a||busy(a))continue
   if(come27&&!r.crew){if(come27.has(a))continue;r.stay=true;if(r.act==='leave'||r.act==='out')Object.assign(r,{act:'walk',go:false,left:1,to:null})}mine.push([a,r])}
  if(come27)for(const [a,q] of come27)if(!busy(a)){const d=q.door,r={act:'out',go:false,left:0,x:d?.into[0]??a.x,y:d?.into[1]??a.y,a:d?.into[2]||0,to:null,door:d,gate:d?.id,todo:1+Math.floor(3*rnd()),trip:null,sold:0,steps:1,rode:true,stay:true,since:q.since};if(q.since<0){r.left=-q.since;r.since=0}mine.push([a,r])}
  // 떠난 뒤 다른 층 사람과 자리를 바꾼 사람(identity36 pairRooms): 곧 들어올 새 손님으로 봄
  const known=new Set(rec.groups.flatMap(g=>g.ids));for(const [id,a] of byId)if(!rec.rows.has(id)&&!busy(a)&&!known.has(id)&&!come27?.has(a))mine.push([a,{act:'out',go:false,left:1+9*rnd(),x:a.x,y:a.y,a:0,to:null,todo:1,trip:null,sold:0,steps:1,crew:a.role==='employee'}])
  const teams=[];for(const g of rec.groups){const L=g.ids.map(i=>byId.get(i)),q=L[0]?.party29;if(!q||L.length!==q.list.length||L.some(a=>!a?.f&&!lift27||a.party29!==q||a.v36||a.o35||a.wc33))continue;teams.push([q,g,L])}
  for(const q of f.party29?.groups||[])if(!teams.some(t=>t[0]===q)&&q.list.every(a=>(a.f||lift27)&&!a.ride6&&!a.convoy27&&!a.wc33&&!a.o35&&!a.v36)){const d=f.moves.filter(q=>q.into),c=come27?.get(q.list[0]),p=c?.door?.into||d[Math.floor(rnd()*d.length)]?.into||[q.lead.x,q.lead.y,0];teams.push([q,{ids:q.list.map(who),x:p[0],y:p[1],a:p[2]||0,list:[],speed:q.speed,strange:true,since:c?.since},q.list.slice()])} // 떠난 일행의 자리: 아무도 못 본 새 일행
  if(come27)for(const t of teams.slice()){const q=come27.get(t[2][0]);if(q&&q.since<0&&q.door&&!t[0].crew27){enterLater(f,E,t[0],q);teams.splice(teams.indexOf(t),1)}}
  if(come27){const put=new Set(mine.map(m=>m[0]).concat(teams.flatMap(t=>t[2])));for(const a of come27.body)if(!put.has(a)&&!a.f&&!a.convoy27){const q=f.moves.filter(q=>q.into&&q.path&&!q.reserve38)[0];if(a.party29)f.party29.free(a.party29);mine.push([a,{act:'out',go:false,left:.5+3*rnd(),x:q.into[0],y:q.into[1],a:q.into[2]||0,to:null,door:q,gate:q.id,todo:2,trip:null,sold:0,steps:1,rode:true,stay:true,since:0}])}} // 거둔 몸은 하나도 빠짐없이 놓음
  strip(mine.map(m=>m[0]),f,E)
  for(const [,,L] of teams)for(const a of L)if(a.f){n.remove(a);f.total--;a.f=null}
  for(const p of f.pairs)p.list=p.list.filter(a=>a.f)
  for(const s of f.shops)if(s.tickets.length)s.tickets=s.tickets.filter(t=>t.a.f)
  // 2. 흐른 시간만큼 넘김
  info.did={};const seats={n:mine.reduce((n,[,r])=>n+/^(eat|menu|food|bell)$/.test(r.act),0)};for(const [,r] of mine){if(r.act==='show')r.until=r.end-dt;evolve(r,r.since??dt,f,E,rnd,info.did,seats);if(r.stay)r.gone=false}
  delete f.life27
  const seat=finder(f,E),free=q=>n.free(q[0],q[1],.2,q[3]??-1)&&!n.near(q[0],q[1],null,.56)
  const count=k=>{info.acts[k]=(info.acts[k]||0)+1;info.people++}
  // 나간 사람을 먼저 모두 내보낸 뒤 새 손님을 받음(같은 사람이 되돌아오지 않게). 직원은 늘 그 사람
  const I=id36(),R=I?.rooms.get(key);info.left=sheet27?stats.cast.바뀐사람:0;info.sold=0;if(sheet27)info.day=stats.cast
  if(R?.sim===sim&&!sheet27){const L=mine.filter(([a,r])=>r.gone&&!r.crew&&I.records.get(a.identity36)?.party.length===1).map(([a])=>[a,R.people.findIndex(r=>r.actor===a)]).filter(([,i])=>i>=0),old=pool.length;for(const [a] of L){const r=mine.find(m=>m[0]===a)[1];depart(a,key,I,r.via||r.exit&&f.moves.find(q=>q.id===r.exit.id&&q.out)||null,clock()-(r.ago||0)+HOP)}
   // 이 층으로 오는 에스컬레이터·승강기를 탄 사람: 빈 자리부터, 모자라면 곧 나갈 사람과 바꿈
   for(const [id,r] of rec.rows){const p=r?.extra&&!byId.has(id)&&!r.taken&&I.records.get(id);if(p&&!p.actor&&p.home===key){r.taken=true;away(p,r.extra,key,null,clock());Object.assign(pool.at(-1),{dest:key,row:r})}}
   const come=called(key,I),spare=mine.filter(m=>!m[1].gone&&/^(leave|out)$/.test(m[1].act)&&!m[1].back&&lone(m[0],I)).sort((p,q)=>p[1].left-q[1].left).map(m=>[m[0],R.people.findIndex(r=>r.actor===m[0]),1]).filter(m=>m[1]>=0),room=L.concat(spare);info.rode=0
   for(const e of come){const s=room.shift();if(!s)break;const [a,i,swap]=s,m=mine.find(m=>m[0]===a);if(swap)depart(a,key,I,f.moves.find(q=>q.id===m[1].port&&q.out)||null);else L.shift();newcomer(a,key,I,E,R,i,e);const r=e.row||arrival(f,e);if(r.act==='show')r.until=(r.end??0)-dt;evolve(r,e.row?dt:Math.max(0,clock()-e.at),f,E,rnd,info.did,seats);r.gone=false;m[1]=r;info.rode++}
   for(const [a,i] of L)newcomer(a,key,I,E,R,i);info.left=L.length+info.rode;info.from=old}
  // 일행: 그동안 층을 옮긴 일행을 내보내고, 같은 수의 다른 일행을 들임. 이 층으로 오던 일행이 먼저
  if(R?.sim===sim&&teams.length&&!sheet27){const come=calledCrews(key,I),out=[];info.crews=0
   for(const t of teams)if(t[1].exit||!t[1].strange&&whole(t[2])&&rnd()<1-Math.exp(-dt/GO))out.push(t)
   for(const e of come)if(!out.some(t=>t[2].length===e.n&&!t.for27)){const t=teams.find(t=>!out.includes(t)&&whole(t[2])&&t[2].length===e.n);if(t){t.for27=e;out.push(t)}}else out.find(t=>t[2].length===e.n&&!t.for27).for27=e
   for(const t of out){const [q,g,L]=t,P=f.moves.filter(q=>q.out&&q.path&&q.type==='escalator'&&!q.stair&&goes(key,q)),port=g.exit?f.moves.find(q=>q.id===g.exit.id&&q.out):P[Math.floor(rnd()*P.length)];if(!port&&!t.for27)continue
    if(!g.strange)crewAway(L,key,I,port||null,g.exit?rec.clock+HOP*.8:clock()-rnd()*dt+HOP,q.kind,q.speed)
    const e=crewIn(L,key,I,E,R,t.for27||null);info.crews++;info.left+=L.length
    if(e?.dest===key&&e.at>clock()-2){f.party29.free(q);crewEnter(f,E,L,e,e.kind,e.speed);teams.splice(teams.indexOf(t),1)}
    else{const d=e&&door(f,e)||f.moves.filter(q=>q.into)[0],p=d?.into||[g.x,g.y,0];t[1]={...g,x:p[0],y:p[1],a:p[2]||0,list:[]}}}}
  // 3. 자리가 정해진 사람부터: 앉은 사람 → 보고 있는 사람 → 이야기 → 줄 → 걷는 사람. 일행은 자리를 많이 쓰므로 맨 먼저
  for(const [q,g,L] of teams){if(party(q,g,L,g.list.length?dt:g.since!=null?Math.max(g.since,1.5):Math.max(dt,20),f,E,seat,rnd))info.groups++;else{info.groupsLost++;if(come27)enterLater(f,E,q,{since:0,door:f.moves.find(q=>q.into&&q.path&&!q.reserve38)})/* 설 데를 못 찾은 일행: 문으로 들어옴 */}}
  const rank=r=>r.act==='out'?99:(r.go?60:({sit:0,eat:0,menu:0,show:0,consult:0,bell:5,chat:10,look:20,till:30,food:30}[r.act]??50))+(r.steps?1:0)
  mine.sort((p,q)=>rank(p[1])-rank(q[1])||(p[1].place??99)-(q[1].place??99))
  const pairs=new Map();for(const [a,r] of mine)if(r.act==='chat'&&!r.go&&r.steps===0){let L=pairs.get(r.pair);if(!L)pairs.set(r.pair,L=[]);L.push([a,r])}
  const LIST={sit:f.rests,show:f.rests,eat:f.open,menu:f.open,consult:f.desks,look:f.visits},at=v=>v.q||v.seat
  const good=v=>v&&!v.owner&&!v.reserved38&&!v.off9&&free(at(v))&&!(at(v)[3]>=0&&E.seatBusy(f,at(v)))
  // 그 자리가 찼으면 같은 종류의 다른 빈 자리. 하던 일을 그대로 잇는 사람(steps 0)은 남의 자리로 옮기지 않음
  function slot(a,r){const L=r.seat>=0?f.open:LIST[r.act],v=L?.[r.seat>=0?r.seat:r.v];if(good(v))return v
   if(!L||r.steps===0||r.act==='consult')return null
   const w=r.act==='eat'||r.act==='menu'?(v?.shop?v.shop.slots:f.open.filter(o=>!o.shop)):r.act==='show'?f.audience||[]:r.act==='look'?f.visits.filter(o=>o.room===v?.room):f.rests.filter(o=>!o.hall&&!o.out8)
   for(let i=0,k=Math.floor(rnd()*w.length);i<w.length;i++){const o=w[(i+k)%w.length];if(!o.only&&!o.blockedExit29&&!n.shut37?.(at(o)[0],at(o)[1])&&(!n.part||n.same(r.x,r.y,at(o)))&&good(o))return o}return null}
  const meal=(a,r,where,amt)=>{const m=r.meal;if(hall)hall.plant(a,m||{shop:r.shop},where,amt);else if(where!=='kitchen'&&(m||where==='table')){a.food8=null;a.meal27={dish:m?.dish||null,amt,water:m?.water??.3+.6*amt}}}
  const sitDown=(a,r,v)=>{E.spawn(a,f,at(v));E.book(a,v);a.sat6=-9;const left=Math.max(.6,r.left)
   if(r.act==='consult'){E.timed(a,'consult',11,v.agent);a.due=v.agent.due=E.time+left}
   else if(r.act==='eat'){a.ate=true;a.chain=63;a.s=v.shop?.table?v.shop:null;E.stop(a,'eat',18,left);a.since=-1;const part=r.steps&&r.whole?Math.min(1,Math.max(.05,r.left/r.whole)):r.meal?.amt??.6;meal(a,r,'table',part)}
   else if(r.act==='menu'){a.ate=true;a.chain=1;a.s=v.shop;E.stop(a,'menu',11);a.since=-1;v.shop.tickets.push({a,at:E.time+Math.max(.5,left)})}
   else if(r.act==='show'){a.showEnd=E.time+Math.max(.6,r.until??left);a.lastShow=a.showEnd+9;E.takeShowSeat(a)}
   else if(r.scene>=0)E.eventStart(a,f.p.upper.choices[r.scene],true,true)
   else E.stop(a,'sit',11,left)
   a.preseated=true}
  for(const [a,r] of mine){
   a.todo=Math.max(0,r.todo);a.pair=null;a.ate=!!r.ate;a.ateAt=r.ate?E.time-(r.fed||0):undefined
   if(r.trip&&r.trip.room!=null)a.trip={room:r.trip.room,tills:f.shops.filter(o=>o.retail&&o.room===r.trip.room),left:r.trip.left,buy:r.trip.buy}
   const s0=r.shop>=0?f.shops[r.shop]:null
   if(r.act==='out'){ // 층 밖: 이 층에는 없고 남은 초 뒤에 들어옴
    outside(a,r,key,f,E);sell(a,r,f,E);count('밖');continue
   }
   let ok=false
   if(!r.go){
    if(/^(sit|consult|eat|menu|show)$/.test(r.act)){const v=slot(a,r);if(v&&(r.act!=='menu'||v.shop)){sitDown(a,r,v);ok=true}}
    else if(r.act==='bell'&&s0){const q=[s0.wait[r.v],...s0.wait].find(q=>q&&!q.owner&&free(q));if(q){E.spawn(a,f,[q[0],q[1],q[2],-1]);E.book(a,q);a.s=s0;a.ate=true;a.hasBag=false;a.chain=7;meal(a,r,'kitchen',1);E.timed(a,'bell',19);a.due=E.time+Math.max(.6,r.left-3);ok=true}}
    else if(r.act==='chat'){const L=pairs.get(r.pair),p=f.pairs[r.pair];if(L?.length===2&&p&&p.list.length<2&&L.every(([b])=>b===a||!b.f||b.pair===p)&&free(p.pair[r.side])){E.spawn(a,f,p.pair[r.side]);a.pair=p;p.list.push(a);E.stop(a,'chat',15,r.left);a.record='chat';ok=true}}
    else if(r.act==='look'){const v=slot(a,r);if(v){E.spawn(a,f,v.q);E.book(a,v);if(r.scene>=0)E.eventStart(a,f.p.upper.choices[r.scene],true,true);else E.stop(a,'look',19,r.left);ok=true}
     else if(r.steps===0&&free([r.x,r.y])&&n.nearest(r.x,r.y,1.25)>=0){E.spawn(a,f,[r.x,r.y,r.a]);E.stop(a,'look',19,r.left);ok=true}}
   }
   if(!ok){
    const p=r.steps===0&&dt<.5&&free([r.x,r.y,0,-1])&&n.free(r.x,r.y,.27)&&n.nearest(r.x,r.y,1.25)>=0?[r.x,r.y,0]:seat(r.x,r.y,n.part?(x,y)=>n.same(r.x,r.y,[x,y]):null)
    if(!p){info.lost++;const q=f.moves.find(q=>q.into);a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};E.stop(a,'outside',10,3+5*rnd());continue}
     E.spawn(a,f,[p[0],p[1],r.to?Math.atan2(r.to[0]-p[0],r.to[1]-p[1]):r.a])
    if(r.act==='look'){const v=f.visits[r.v],t=r.touch>=0?E.touch?.spots[r.touch]:null
     if(t&&!(E.can&&t.lift&&!E.can(t))&&n.free(t.x,t.z,.27)&&!n.near(t.x,t.z,a,.62)&&E.touch.reserve(t,a.id)){a.touch7=t;a.act7=null;E.go(a,'browse',[t.x,t.z,t.a,-1]);ok=true}
     else if(good(v)){E.book(a,v);if(r.scene>=0)a.scenePlan=f.p.upper.choices[r.scene];E.go(a,'browse',v.q);ok=true}
     else if(r.trip?.room!=null&&E.look(a,r.trip.room))ok=true}
    else if(/^(sit|show|eat|menu)$/.test(r.act)&&(r.go||r.act!=='show')){const v=slot(a,r);if(v){E.book(a,v);ok=true
      if(r.act==='sit'){if(r.scene>=0)a.scenePlan=f.p.upper.choices[r.scene];E.go(a,'toBench',v.q,a.hasBag?21:10)}
      else if(r.act==='show'){a.showEnd=E.time+(r.until??30);a.lastShow=a.showEnd+9;E.go(a,'toBench',v.q)}
      else if(v.shop?.table){a.s=v.shop;a.chain=1;a.ate=true;E.go(a,'toTable',v.q)}
      else{a.eatery6=f.shops[r.meal?.shop??r.shop]||null;a.chain=31;a.ate=true;a.hasBag=false;meal(a,r,'hand',r.meal?.amt||1);E.go(a,'toSeat',v.q,14)}}}
    else if(r.act==='tray'&&f.returns.length){a.ate=true;a.hasBag=false;a.chain=63;meal(a,r,'hand',Math.min(.3,r.meal?.amt??.1));E.returnTray(a);ok=true}
    else if(s0&&!s0.shut&&(!s0.food||E.order(f,s0))&&(s0.food?s0.fifo.length+s0.approach<s0.queue.length:s0.fifo.length+s0.approach<s0.queue.length-1)&&E.queue(a,s0)){a.ate=a.ate||!!s0.food;ok=true}
    else if(r.act==='leave'&&E.transfer(a,null))ok=true
    if(!ok){if(r.to&&r.act==='walk'&&r.go&&n.nearest(r.to[0],r.to[1],1.25)>=0&&!n.near(r.to[0],r.to[1],null,.56))E.go(a,'stroll',[r.to[0],r.to[1],r.to[2]||0,-1],a.hasBag?21:10);else E.walk(a)}
    info.walkers++
   }
   sell(a,r,f,E)
   count(r.act);if(r.steps===0)info.same++;else info.moved++
  }
  for(const a of mine.map(m=>m[0]).concat(teams.flatMap(t=>t[2]))){a.born=0;a.motion4=null;a.sit4=a.f&&a.chair>=0&&!a.goal?1:0;/* 처음 장면에서 앉아 있던 몸이 남아 걷는 사람이 앉은 채 시작하지 않게 */if(a.tile38)a.tile38.live=false/* 그림 몸이 처음 장면 자리에서 새 자리까지 미끄러져 오지 않게(home38) */}
  const ms=(globalThis.performance?.now?.()||0)-t0;Object.assign(info,{ms});stats.resumed++;stats.ms=ms;stats.last=info
  return info
 }
 // 안 보는 동안 계산을 마친 사람은 봉투를 들고 있음(identity36 영수증까지)
 function sell(a,r,f,E){if(!r.sold)return;stats.last27=(stats.last27||0)+1;const s=a.s;a.s=f.shops.find(o=>o.retail)||null;E.bagged(a);a.s=s}
 function party(q,g,L,dt,f,E,seat,rnd){
  const n=f.nav,pos=[0,1,-1,2],W=(q.kind==='couple'?.61:.685)
  const fits=(x,y,yaw,file)=>{const s=Math.sin(yaw),c=Math.cos(yaw),P=[];for(let i=0;i<L.length;i++){const d=W*pos[i],z=file?-.69*i:0,u=x+s*z+(file?0:c*d),v=y+c*z-(file?0:s*d);if(!clear(u,v)||!n.line(x,y,u,v,.29))return null;P.push([u,v,yaw,-1])}return P}
  const tight=f.party29?.hush,clear=(u,v)=>{const i=n.ids[n.grid(u,v)];return i>=0&&(dt<1||!tight?.(u,v))&&!n.privy[i]&&!n.sealed?.[i]&&!n.privyAt(u,v)&&!n.inWC38?.(u,v,.3)&&n.free(u,v,.323)&&!n.near(u,v,null,.74)}
  let P=dt<1&&g.list.every(([x,y])=>clear(x,y))?g.list.map(([x,y,a])=>[x,y,a,-1]):null,file=false
  // 서서 쉬는 시간까지 쳐서 초당 0.45 m 남짓 감
  const reach=Math.min(45,dt*.45*(g.speed||1)),spots=f.p.walk.concat(f.p.look||[])
  if(!P){const L2=spots.map(p=>[p,Math.abs(hyp(p[0]-g.x,p[1]-g.y)-reach*(.5+.5*rnd()))]).sort((a,b)=>a[1]-b[1]).slice(0,24)
   for(const [p] of [...(reach<2?[[[g.x,g.y,g.a]]]:[]),...L2]){const o=seat(p[0],p[1],null,.9,3);if(!o||!n.free(o[0],o[1],.6)||!clear(o[0],o[1]))continue/* 첫 사람이 설 수 없으면 어느 쪽을 봐도 안 됨 */;for(const k of [0,1])for(let j=0;j<8&&!P;j++){P=fits(o[0],o[1],g.a+j*Math.PI/4,k===1);file=k===1}if(P)break}}
  // 그래도 없으면 있던 데서 가까운 칸부터(예전에는 층 아무 데나 놓아 10초 만에 49 m 옆에 서 있었음, 12/29)
  if(!P){const S=[];for(let i=0;i<n.N;i++){const d=hyp(n.X[i]-g.x,n.Y[i]-g.y);if(d<reach+22)S.push([i,Math.abs(d-reach*.7)])}S.sort((a,b)=>a[1]-b[1]);for(let i=0;i<S.length&&i<6000&&!P;i+=1+(i>>8))if(clear(n.X[S[i][0]],n.Y[S[i][0]]))for(const j of [0,1,2,3]){file=j%2===1;if(P=fits(n.X[S[i][0]],n.Y[S[i][0]],g.a+j*Math.PI/4,file))break}}
  for(let i=0;i<1500&&!P;i++){const k=Math.floor(rnd()*n.N),yaw=rnd()*6.283;file=i%2===1;P=clear(n.X[k],n.Y[k])?fits(n.X[k],n.Y[k],yaw,file):null}
  if(!P)return false
  const [x,y,yaw]=P[0]
  L.forEach((a,i)=>{E.spawn(a,f,P[i]);a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity;a.way29=a.need29=a.bend29=null;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.evade29=0;a.yawAt29=-9;a.look29=null;a.intent29='walk';a.aisle42=null;a.path29=[a.x,a.y,a.a,-1];a.speed=q.speed;a.born=0})
  Object.assign(q,{heading:yaw,across:false,spread:file?0:1,wayX:x,wayY:y,aim:null,tail:0,length:1,next:0,waiting:0,rest:0,until:0,away29:undefined,clearUntil42:0});q.hx[0]=x;q.hy[0]=y
  return true
 }
 return {save,resume,moved,swapped,landed,tick,crews,crowd,where,has,evolve,whither,book,stats,pool,rides,skip(s){T+=s},clear(){sheet=job=null;setTimeout(warm,50);tie.clear();faces.clear();book.clear();pool.length=crews.length=0;minted=0},get clock(){return T},get sheet(){return sheet},tie,get minute(){return minute()}}
})()
