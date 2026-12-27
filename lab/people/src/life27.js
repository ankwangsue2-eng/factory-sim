// 층을 떠났다 돌아와도 같은 사람이 이어 살게(광수 12/27 20:38 "2층 보다가 3층 보다가 다시 2층 보면 그 500명이 똑같이 움직일 거야").
// 층을 닫을 때 손님마다 '지금 어디서 무엇을 · 몇 초 남았나 · 다음 볼일'을 한 줄로 적고 엔진은 버림. 안 보는 동안은 계산하지 않음.
// 다시 열 때 흐른 초만큼 일을 하나씩 넘긴 뒤(일 하나 = 셈 한 번, 20 Hz 로 돌리지 않음), 새 엔진의 손님을 그 자리에 놓음. 놓는 자리는 벽·겹침·찬 자리를 엔진의 검사로 봄.
// 번호·얼굴·옷·산 물건은 identity36.js 가 그대로 가짐. 기본 끔(첫 단계, 화면 확인 전) — 켜기 &life27=1. 설계·남은 일 docs/사람이어지기_설계.md, 검사 tools/life_check.cjs
const Life27=globalThis.Life27=(()=>{
 const book=new Map(),stats={saved:0,resumed:0,ms:0,last:null},FLOORS=/^[2-6]F$/
 const on=()=>!globalThis.location||/[?&]life27=1(&|$)/.test(globalThis.location.search||'')/* 화면 없는 시험(node)에서는 늘 켬 */
 let T=0,wired=null
 // 흐른 초 = 그동안 보고 있던 층의 사람들이 걸은 초와 같음(identity36 elapsed 와 같은 규칙): 보통은 화면 시계 차이 그대로, 시계를 늦춰 보여 주는 때(개점·폐점 앞뒤)는 실제 걸은 초.
 // 멈춘 동안은 안 흐르고, 시계를 건너뛰면 그만큼 흐른 것으로 봄
 const since=rec=>{const A=globalThis.Day33,c=civil()-rec.civil;return A?.now==null?T-rec.T:A.easy&&A.speed<=1?Math.max(T-rec.T,c):c}
 function wire(){const A=globalThis.Day33;if(!A?.advance||wired===A)return;wired=A;const old=A.advance;A.advance=function(dt){if(!A.paused&&dt>0)T+=Math.min(dt,1);return old.call(this,dt)}}
 const day=()=>{const A=globalThis.Day33;return A?.now==null?0:Math.floor((A.now-240)/1440)},civil=()=>{const A=globalThis.Day33;return A?.now==null?0:A.now*(A.data?.seconds||600)/1440}
 const open=()=>{const m=globalThis.Day33?.minute;return m==null||m>=645&&m<1185}
 const odd=a=>a.fam6||a.wheel36||a.kid6||a.cart7||a.park7||a.swap36||a.origin38
 // 실제로 돌린 층과 줄·출구 붐빔이 같아지게 맞춘 값(tools/life_check.cjs --비율)
 const BUY=()=>+(globalThis.LIFE_BUY??.35),LEAVE=()=>+(globalThis.LIFE_LEAVE??.4)
 const who=a=>a.person34??a.id
 const hyp=Math.hypot
 function save(key,sim){
  book.delete(key);if(!on())return false;wire();const f=sim?.frames?.[key],E=sim?.life27
  if(!E||!f?.p.auto||!FLOORS.test(key)||!open())return false
  const now=E.time,rows=new Map(),groups=[],room=(x,y)=>{let b=null,d=1e9;for(const v of f.visits){const k=(v.q[0]-x)**2+(v.q[1]-y)**2;if(k<d){d=k;b=v}}return b?.room??null}
  for(const a of sim.roster){
   if(a.role!=='guest'||a.party29)continue
   if(odd(a)&&!a.swap36){rows.set(who(a),null);continue}
   const s=a.state,r={act:'walk',go:false,left:1+Math.max(0,Math.min(40,(a.due-now)||0)),x:a.x,y:a.y,a:a.a,to:null,todo:Math.max(0,a.todo||0),trip:a.trip?{room:a.trip.room,left:Math.max(0,a.trip.left||0),buy:!!a.trip.buy}:null,sold:0,steps:0}
   if(!a.f){r.act='out';r.left=s==='outside'?Math.max(.5,a.due-now):4;r.back=s==='liftIn'||s==='rideIn'}
   else if(a.wc33){r.act='walk'}
   else if(a.v36||a.o35||/^(browse|look|xSale|hands7)$/.test(s)||a.serve26){
    r.act='look';r.go=!!a.goal;r.v=f.visits.indexOf(a.slot);r.touch=a.touch7&&!(a.touch7.door>=0)?E.touch.spots.indexOf(a.touch7):-1
    if(a.goal)r.to=[a.goal[0],a.goal[1],a.goal[2]||0]
    r.trip??={room:room(a.x,a.y),left:0,buy:!!(a.hand7||a.basket7)};if(a.hand7||a.basket7)r.trip.buy=true
    r.left=r.go?travel(r,r.to):Math.min(20,Math.max(.6,a.due-now))
   }else if(/^(approach|queue|line|pay|bag|help|order)$/.test(s)&&a.s&&!a.s.food){
    r.act='till';r.shop=f.shops.indexOf(a.s);r.place=a.s.fifo.indexOf(a);r.left=(s==='pay'||s==='bag'?Math.max(1,a.due-now):6)+9*Math.max(0,r.place<0?a.s.fifo.length:r.place)
   }else if(/^(toBench|sit)$/.test(s)){r.act='sit';r.go=s==='toBench';r.v=f.rests.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.left=r.go?travel(r,r.to):Math.max(.6,a.due-now)}
   else if(/^(meet|waitPair|chat)$/.test(s)&&a.pair){r.act='chat';r.pair=f.pairs.indexOf(a.pair);r.side=a.pair.list.indexOf(a);r.go=s!=='chat';r.to=a.pair.pair[r.side];r.left=s==='chat'?Math.max(.6,a.due-now):6}
   else if(s==='consult'||s==='fitting'){r.act='consult';r.go=s==='fitting';r.v=f.desks.indexOf(a.slot);r.to=a.slot?.seat;r.left=r.go?travel(r,r.to):Math.max(.6,a.due-now)}
   else if(/^(gate|liftWait|ride)$/.test(s)){r.act='leave';r.go=true;r.port=a.slot?.id;r.to=a.slot?.out?.slice(0,3);r.left=(r.to?travel(r,r.to):3)+(s==='liftWait'?4:0)}
   else if(a.goal){r.go=true;r.to=[a.goal[0],a.goal[1],a.goal[2]||0];r.left=travel(r,r.to)}
   if(!r.to)r.go=false
   r.was=r.act;r.at0=[r.x,r.y];rows.set(who(a),r)
  }
  for(const g of f.party29?.groups||[])groups.push({ids:g.list.map(who),x:g.lead.x,y:g.lead.y,a:g.heading,list:g.list.map(a=>[a.x,a.y,a.a]),speed:g.speed})
  book.set(key,{T,civil:civil(),day:day(),rows,groups});stats.saved++
  return true
 }
 const SLOW=()=>+(globalThis.LIFE_SLOW??2.8),travel=(r,q)=>q?.6+SLOW()*hyp(q[0]-r.x,q[1]-r.y)/1.02:1 // 돌아가는 길·비켜 서기·매장 입구 기다림까지 친 걸음(엔진을 돌려 잰 값)
 // ── 흐른 초만큼 일을 넘김. 고르는 규칙과 비율은 sim.js plan() 과 같음
 function evolve(r,dt,f,E,rnd,did={}){
  const pick=L=>L.length?L[Math.floor(rnd()*L.length)]:null
  const send=(act,to,left,x={})=>{Object.assign(r,{v:-1,touch:-1,shop:-1,port:null,pair:-1},x,{act,to,go:true,fx:r.x,fy:r.y});r.total=r.left=travel(r,to)+(left||0)}
  const looking=room=>{const L=f.visits.filter(v=>v.room===room&&v.only!=='X'),v=pick(L);if(!v)return false;send('look',v.q,0,{v:f.visits.indexOf(v)});return true}
  const walk=()=>send('walk',pick(f.p.walk)||[r.x,r.y,0])
  function next(){
   r.steps++
   const t=r.trip
   if(t){if(t.left-->0&&looking(t.room))return;r.trip=null
    if(t.buy&&rnd()<BUY()){const L=f.shops.filter(o=>o.retail&&o.room===t.room),s=pick(L);if(s){send('till',s.queue.at(-1),0,{shop:f.shops.indexOf(s)});return}}}
   if(r.todo--<=0&&rnd()<LEAVE()){const L=f.moves.filter(q=>q.out),q=pick(L);if(q){send('leave',q.out,3,{port:q.id});return}}
   let k=rnd()*.81
   if((k-=f.desks.length?.12:0)<0&&f.desks.length){const v=pick(f.desks);send('consult',v.seat,0,{v:f.desks.indexOf(v)});return}
   if((k-=.07)<0){const L=f.rests.filter(v=>!v.hall&&!v.only&&!v.out8&&!v.reserved38),v=pick(L);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if((k-=.12)<0||!f.rooms.length)return walk()
   let sum=f.rooms.reduce((n,q)=>n+(q.width||1),0)*rnd(),q=f.rooms.at(-1);for(const o of f.rooms)if((sum-=o.width||1)<0){q=o;break}
   r.trip={room:q.room,left:Math.floor(rnd()*4),buy:rnd()<.72};if(!looking(q.room))walk()
  }
  for(let i=0;i<400&&dt>0;i++){
   if(r.left>dt){r.left-=dt;break}
   dt-=r.left
   if(r.go){ // 다 왔음 → 그 일을 함
    r.x=r.to[0];r.y=r.to[1];r.a=r.to[2]||0;r.go=false;did[r.act]=(did[r.act]||0)+1
    if(r.act==='leave'){r.act='out';r.gone=true;r.sold=0;r.back=false;r.left=E.gTime('outside');continue}
    r.left=r.act==='look'?E.gTime('look'):r.act==='sit'?E.gTime('sit'):r.act==='consult'?E.gTime('consult'):r.act==='till'?6+E.gTime('pay')+E.gTime('bag'):r.act==='chat'?E.gTime('chat'):E.gTime('view');continue
   }
   if(r.act==='out'){r.gone=true;r.sold=0;const q=pick(f.moves.filter(q=>q.into));if(q){r.x=q.into[0];r.y=q.into[1];r.a=q.into[2]||0}r.todo=1+Math.floor(rnd()*3);r.trip=null}
   if(r.act==='till')r.sold++
   next()
  }
  if(r.go&&r.fx!=null){const u=Math.max(0,Math.min(1,1-r.left/r.total));r.x=r.fx+(r.to[0]-r.fx)*u;r.y=r.fy+(r.to[1]-r.fy)*u}
  else if(r.go){const d=hyp(r.to[0]-r.x,r.to[1]-r.y),w=Math.min(d,Math.max(0,d-(r.left-.6)*1.02/SLOW())),u=d>1e-6?w/d:0;r.x+=(r.to[0]-r.x)*u;r.y+=(r.to[1]-r.y)*u}
 }
 // ── 볼일이 끝나 나간 사람과 새로 온 사람. 층의 사람 수는 그대로 두고 그 자리의 사람(번호·얼굴·옷·짐)만 바뀜.
 // 나간 사람은 '오가는 사람' 목록에 남아, 다른 층을 열 때 그 층의 새 손님으로 먼저 나옴(에스컬레이터·승강기로 옮긴 셈). 목록에 맞는 사람이 없으면 밖에서 새 손님이 옴.
 const KEEP='face6 work6 look stature build stride swing speed seed sway bob age29 body6'.split(' '),pool=[],level=k=>/^B/.test(k)?-+k.slice(1):+k.slice(0,-1)
 let minted=0
 const id36=()=>globalThis.Identity36?.current
 function depart(a,key,I){
  const r=I.records.get(a.identity36);if(!r)return
  const d={};for(const k of KEEP){const v=a[k];if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))d[k]=v;else if(k==='look'&&Array.isArray(v)&&v.every(Number.isFinite))d.look=v.slice()}
  pool.push({r,d,T,from:key,own:(a.carry6||[]).filter(q=>q.how!=='hand').map(q=>({...q}))});r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT'
 }
 function newcomer(a,key,I,E,room,at){
  let e=null,best=1e9;for(const q of pool){if(q.from===key&&(minted<900||T-q.T<300))continue;const s=Math.abs(level(q.from)-level(key))*10-Math.min(9,(T-q.T)/60);if(s<best){best=s;e=q}}
  let r
  for(const k of ['hand6','hold6','stride6','wear6','body6','give8','new6'])a[k]=null;a.k6=0
  if(e){pool.splice(pool.indexOf(e),1);r=e.r;Object.assign(a,e.d);const g=globalThis.PEOPLE_FLOOR?.[key]?.ground||0;a.carry6=e.own.concat(globalThis.Identity36.props(r.bags,g));stats.moved=(stats.moved||0)+1}
  else{E.renew(a);const id=3000000+ ++minted,W=globalThis.ANS_WARDROBE,d=W?.actor?.(a,key,id)||{};r=I.add(id,'new/'+key,[id],d,null,a.stature);r.initial={face:a.face6,height:a.stature,head:a.work6}
   const h=(a.carry6||[]).filter(q=>q.how==='hand');r.bags=h.map((q,i)=>Object.freeze({token:id+'/'+i,kind:q.kind,color:null,tint:q.tint&&Object.freeze([...q.tint]),how:'hand',side:q.side||-1,n:q.n||0,turn:q.turn||0,at:0,prior:true}));r.firstBags=h.length;stats.fresh=(stats.fresh||0)+1}
  a.hasBag=!!r.bags?.length;I.tag(r,a);r.actor=a;r.home=key;r.staff=false;r.own=(a.carry6||[]).filter(q=>q.how!=='hand');r.carry=a.carry6;room.people[at]=r;I.visit(r,key,room.minute||630)
 }
 // 가장 가까운 '서 있을 수 있는' 칸. 벽·물건·사람·화장실·입구 앞을 피함
 function finder(f,E){
  const n=f.nav,quiet=(f.p.keep6||[]),cell=new Map(),S=1.5,bad=new Uint8Array(n.N)
  for(let i=0;i<n.N;i++){const x=n.X[i],y=n.Y[i];if(n.privy[i]||n.sealed?.[i]||n.shut?.[i]||n.inWC38?.(x,y,.3)||!n.free(x,y,.33)||quiet.some(q=>(q[0]-x)**2+(q[1]-y)**2<.85)){bad[i]=1;continue}const k=Math.floor(x/S)+'/'+Math.floor(y/S);let L=cell.get(k);if(!L)cell.set(k,L=[]);L.push(i)}
  return (x,y,ok,gap=.72,max=30)=>{let best=-1,d=1e9;const cx=Math.floor(x/S),cy=Math.floor(y/S)
   for(let r=0;r<=max;r++){if(best>=0&&(r-1)*S>Math.sqrt(d))break
    for(let i=cx-r;i<=cx+r;i++)for(let j=cy-r;j<=cy+r;j++){if(r&&Math.max(Math.abs(i-cx),Math.abs(j-cy))!==r)continue;const L=cell.get(i+'/'+j);if(!L)continue
     for(const k of L){const q=(n.X[k]-x)**2+(n.Y[k]-y)**2;if(q<d&&!n.near(n.X[k],n.Y[k],null,gap)&&(!ok||ok(n.X[k],n.Y[k]))){d=q;best=k}}}}
   return best<0?null:[n.X[best],n.Y[best],Math.sqrt(d)]}
 }
 const has=key=>book.has(key)
 function resume(key,sim,seconds=null){
  const rec=book.get(key);book.delete(key)
  const f=sim?.frames?.[key],E=sim?.life27;if(!on()||!rec||!E||!f)return null
  const dt=seconds??since(rec)
  if(!open()||rec.day!==day()||!(dt>=0)||E.closing(f))return null
  const t0=globalThis.performance?.now?.()||0,rnd=E.random,n=f.nav
  const mine=[],byId=new Map(),info={dt,people:0,same:0,moved:0,walkers:0,lost:0,groups:0,groupsLost:0,acts:{}}
  for(const a of sim.roster)if(a.role==='guest')byId.set(who(a),a)
  // 1. 새 엔진이 잡아 둔 자리·줄·약속을 모두 놓음
  for(const [id,r] of rec.rows){const a=byId.get(id);if(!r||!a||!a.f||odd(a)||a.party29||a.wc33||a.v36||a.o35||a.ride6||a.scenePlan)continue;mine.push([a,r])}
  // 떠난 뒤 다른 층 사람과 자리를 바꾼 사람(identity36 pairRooms): 곧 들어올 새 손님으로 봄
  for(const [id,a] of byId)if(!rec.rows.has(id)&&a.f&&!odd(a)&&!a.party29&&!a.wc33&&!a.v36&&!a.o35&&!a.ride6&&!a.scenePlan&&!rec.groups.some(g=>g.ids.includes(id)))mine.push([a,{act:'out',go:false,left:1+9*rnd(),x:a.x,y:a.y,a:0,to:null,todo:1,trip:null,sold:0,steps:1}])
  const teams=[];for(const g of rec.groups){const L=g.ids.map(i=>byId.get(i)),q=L[0]?.party29;if(!q||L.length!==q.list.length||L.some(a=>!a?.f||a.party29!==q||a.v36||a.o35||a.wc33))continue;teams.push([q,g,L])}
  for(const [a] of mine){if(a.state==='consult'&&a.slot?.agent)E.idleStaff(a.slot.agent);if(a.chair>=0){a.chair=a.exitChair=-1}E.retry(a)}
  for(const [a] of mine){E.release(a);a.pair=null;a.trip=null;a.goal=null;a.preseated=false;n.remove(a);f.total--;a.f=null}
  for(const [,,L] of teams)for(const a of L){n.remove(a);f.total--;a.f=null}
  for(const p of f.pairs)p.list=p.list.filter(a=>a.f)
  // 2. 흐른 시간만큼 넘김
  info.did={};for(const [,r] of mine)evolve(r,dt,f,E,rnd,info.did)
  const seat=finder(f,E),free=q=>n.free(q[0],q[1],.2,q[3]??-1)&&!n.near(q[0],q[1],null,.56)
  const count=k=>{info.acts[k]=(info.acts[k]||0)+1;info.people++}
  // 나간 사람을 먼저 모두 내보낸 뒤 새 손님을 받음(같은 사람이 되돌아오지 않게)
  const I=id36(),R=I?.rooms.get(key);info.left=0;info.sold=0
  if(R?.sim===sim){const L=mine.filter(([a,r])=>r.gone&&I.records.get(a.identity36)?.party.length===1).map(([a])=>[a,R.people.findIndex(r=>r.actor===a)]).filter(([,i])=>i>=0),old=pool.length;for(const [a] of L)depart(a,key,I);for(const [a,i] of L)newcomer(a,key,I,E,R,i);info.left=L.length;info.from=old}
  // 3. 자리가 정해진 사람부터: 앉은 사람 → 보고 있는 사람 → 이야기 → 줄 → 걷는 사람. 일행은 자리를 많이 쓰므로 맨 먼저
  for(const [q,g,L] of teams){if(party(q,g,L,dt,f,E,seat,rnd))info.groups++;else info.groupsLost++}
  const rank=r=>r.act==='out'?9:r.go?6:{sit:0,consult:0,chat:1,look:2,till:3}[r.act]??5
  mine.sort((p,q)=>rank(p[1])-rank(q[1]))
  const pairs=new Map();for(const [a,r] of mine)if(r.act==='chat'&&!r.go&&r.steps===0){let L=pairs.get(r.pair);if(!L)pairs.set(r.pair,L=[]);L.push([a,r])}
  for(const [a,r] of mine){
   a.todo=Math.max(0,r.todo);a.pair=null
   if(r.trip&&r.trip.room!=null)a.trip={room:r.trip.room,tills:f.shops.filter(o=>o.retail&&o.room===r.trip.room),left:r.trip.left,buy:r.trip.buy}
   const s0=r.act==='till'?f.shops[r.shop]:null
   if(r.act==='out'){ // 층 밖: 이 층에는 없고 남은 초 뒤에 들어옴
    const q=f.moves.find(q=>q.into)||f.moves[0];a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};a.chair=a.exitChair=-1
    E.stop(a,'outside',10,r.back?.2:Math.max(.2,r.left));sell(a,r,f,E);count('밖');continue
   }
   let ok=false
   if(!r.go){
    if(r.act==='sit'||r.act==='consult'){const list=r.act==='sit'?f.rests:f.desks,v=list[r.v],q=v&&(v.q||v.seat)
     if(v&&!v.owner&&free(q)){E.spawn(a,f,q);E.book(a,v);if(r.act==='sit')E.stop(a,'sit',11,r.left);else{E.timed(a,'consult',11,v.agent);a.due=v.agent.due=E.time+r.left}a.preseated=true;ok=true}}
    else if(r.act==='chat'){const L=pairs.get(r.pair),p=f.pairs[r.pair];if(L?.length===2&&p&&p.list.length<2&&L.every(([b])=>b===a||!b.f||b.pair===p)&&free(p.pair[r.side])){E.spawn(a,f,p.pair[r.side]);a.pair=p;p.list.push(a);E.stop(a,'chat',15,r.left);a.record='chat';ok=true}}
    else if(r.act==='look'){const v=f.visits[r.v];if(v&&!v.owner&&free(v.q)){E.spawn(a,f,v.q);E.book(a,v);E.stop(a,'look',19,r.left);ok=true}
     else if(r.steps===0&&free([r.x,r.y])&&n.nearest(r.x,r.y,1.25)>=0){E.spawn(a,f,[r.x,r.y,r.a]);E.stop(a,'look',19,r.left);ok=true}}
   }
   if(!ok){
    const p=r.steps===0&&dt<.5&&free([r.x,r.y,0,-1])&&n.free(r.x,r.y,.27)&&n.nearest(r.x,r.y,1.25)>=0?[r.x,r.y,0]:seat(r.x,r.y,null)
    if(!p){info.lost++;const q=f.moves.find(q=>q.into);a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};E.stop(a,'outside',10,3+5*rnd());continue}
    E.spawn(a,f,[p[0],p[1],r.to?Math.atan2(r.to[0]-p[0],r.to[1]-p[1]):r.a])
    if(r.act==='look'){const v=f.visits[r.v],t=r.touch>=0?E.touch?.spots[r.touch]:null
     if(t&&!(E.can&&t.lift&&!E.can(t))&&n.free(t.x,t.z,.27)&&!n.near(t.x,t.z,a,.62)&&E.touch.reserve(t,a.id)){a.touch7=t;a.act7=null;E.go(a,'browse',[t.x,t.z,t.a,-1]);ok=true}
     else if(v&&!v.owner){E.book(a,v);E.go(a,'browse',v.q);ok=true}
     else if(r.trip?.room!=null&&E.look(a,r.trip.room))ok=true}
    else if(r.act==='sit'){let v=f.rests[r.v];if(!v||v.owner)v=null;if(v){E.book(a,v);E.go(a,'toBench',v.q,a.hasBag?21:10);ok=true}}
    else if(s0&&!s0.shut&&s0.fifo.length+s0.approach<s0.queue.length-1&&E.queue(a,s0))ok=true
    else if(r.act==='leave'&&E.transfer(a,null))ok=true
    if(!ok){if(r.to&&r.act==='walk'&&r.go&&n.nearest(r.to[0],r.to[1],1.25)>=0&&!n.near(r.to[0],r.to[1],null,.56))E.go(a,'stroll',[r.to[0],r.to[1],r.to[2]||0,-1],a.hasBag?21:10);else E.walk(a)}
    info.walkers++
   }
   sell(a,r,f,E)
   count(r.act);if(r.steps===0)info.same++;else info.moved++
  }
  for(const [a] of mine){a.born=0;a.motion4=null}
  const ms=(globalThis.performance?.now?.()||0)-t0;Object.assign(info,{ms});stats.resumed++;stats.ms=ms;stats.last=info
  return info
 }
 // 안 보는 동안 계산을 마친 사람은 봉투를 들고 있음(identity36 영수증까지)
 function sell(a,r,f,E){if(!r.sold)return;stats.last27=(stats.last27||0)+1;const s=a.s;a.s=f.shops.find(o=>o.retail)||null;E.bagged(a);a.s=s}
 function party(q,g,L,dt,f,E,seat,rnd){
  const n=f.nav,pos=[0,1,-1,2],W=(q.kind==='couple'?.61:.685)
  const fits=(x,y,yaw,file)=>{const s=Math.sin(yaw),c=Math.cos(yaw),P=[];for(let i=0;i<L.length;i++){const d=W*pos[i],z=file?-.69*i:0,u=x+s*z+(file?0:c*d),v=y+c*z-(file?0:s*d);if(!clear(u,v)||!n.line(x,y,u,v,.29))return null;P.push([u,v,yaw,-1])}return P}
  const clear=(u,v)=>{const i=n.ids[n.grid(u,v)];return i>=0&&!n.privy[i]&&!n.sealed?.[i]&&!n.privyAt(u,v)&&!n.inWC38?.(u,v,.3)&&n.free(u,v,.323)&&!n.near(u,v,null,.74)}
  let P=dt<1&&g.list.every(([x,y])=>clear(x,y))?g.list.map(([x,y,a])=>[x,y,a,-1]):null,file=false
  // 서서 쉬는 시간까지 쳐서 초당 0.45 m 남짓 감
  const reach=Math.min(45,dt*.45*(g.speed||1)),spots=f.p.walk.concat(f.p.look||[])
  if(!P){const L2=spots.map(p=>[p,Math.abs(hyp(p[0]-g.x,p[1]-g.y)-reach*(.5+.5*rnd()))]).sort((a,b)=>a[1]-b[1]).slice(0,24)
   for(const [p] of [...(reach<2?[[[g.x,g.y,g.a]]]:[]),...L2]){const o=seat(p[0],p[1],null,.9,3);if(!o)continue;for(const k of [0,1])for(let j=0;j<8&&!P;j++){P=fits(o[0],o[1],g.a+j*Math.PI/4,k===1);file=k===1}if(P)break}}
  for(let i=0;i<1500&&!P;i++){const k=Math.floor(rnd()*n.N),yaw=rnd()*6.283;file=i%2===1;P=fits(n.X[k],n.Y[k],yaw,file)}
  if(!P)return false
  const [x,y,yaw]=P[0]
  L.forEach((a,i)=>{E.spawn(a,f,P[i]);a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity;a.way29=a.need29=a.bend29=null;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.evade29=0;a.yawAt29=-9;a.look29=null;a.intent29='walk';a.aisle42=null;a.path29=[a.x,a.y,a.a,-1];a.speed=q.speed;a.born=0})
  Object.assign(q,{heading:yaw,across:false,spread:file?0:1,wayX:x,wayY:y,aim:null,tail:0,length:1,next:0,waiting:0,rest:0,until:0,away29:undefined,clearUntil42:0});q.hx[0]=x;q.hy[0]=y
  return true
 }
 return {save,resume,has,evolve,book,stats,pool,clear(){book.clear();pool.length=0},get clock(){return T}}
})()
