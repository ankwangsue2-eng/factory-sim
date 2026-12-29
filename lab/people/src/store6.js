// 지하 1층에서 사람과 물건이 주고받는 일: 장바구니·카트에 담기 → 줄 → 계산대(올리고·찍고·담고·카드·봉투) → 바구니·카트 돌려놓기, 계산대 여닫기.
// 움직임(길·줄)은 sim.js 가 하고, 여기는 sim 이 물어보는 곳(X.plan·arrive·finished·retry·sale…)에서 답함. 물건은 things.js 장부로만 옮김.
// 한 사람의 일은 차례대로 적은 대본(function*)이고, yield 초 만큼 기다림. 손은 hands.js.
const STORE6={pull:2.2,open:[4,11],each:.42,cart:.5,buy:.8,pitch:.30,nest:.062,L:PUSH7.back,cartSpeed:.92,
 bag:{'CAVELIAN(와인)':'A06_wine','보드레(과자)':'A02_paper_small','다온(차·건강식품)':'A02_paper_small','CRÉMOLLE(디저트)':'A02_paper_small'},
 low:{A03_grocery:.384,A06_wine:.437,A02_paper_small:.311}}
function createStore6(F,{ground=0,moving=createMoving(),floor='B1'}={}){
 const {sin,cos,PI,min,max,abs,hypot,atan2,ceil,round,floor:fl}=Math,G=ground,H=createHands(G),T=createThings(),names=F.roomNames||[]
 let S=null,f=null,view=null,now=0,cart=null,mach=null,door=null;const scripts=new Map(),lanes=[],stands=[],towers=[],X={},active7=new Set(),cfg=STORE6
 const isMarket=r=>/마켓/.test(names[r]||'')
 // ───── 대본 돌리기
 function run(a,g){stopRun(a);scripts.set(a,{g,at:now})}
 function stopRun(a){scripts.delete(a)}
 function step(a){const q=scripts.get(a);let n=0;while(q&&scripts.get(a)===q&&now>=q.at&&n++<20){const r=q.g.next();if(scripts.get(a)!==q)return;if(r.done){scripts.delete(a);return}q.at=r.value==null?Infinity:max(q.at,now-.05)+r.value}}
 const wake=a=>{const q=scripts.get(a);if(q)q.at=now}
 const say=(a,k,pose=10)=>{S.stop(a,k,pose);a.hands7=true}
 function hand(a,side=-1){if(a.hand8&&a.hand8.side!==side&&a.hand8.out.k>.02)return a.hand8;if(!a.hand8||a.hand8.side!==side)a.hand8=H.make(a,side);return a.hand8}
 const rand=(a,b)=>a+(b-a)*S.random()
 // ───── 계산대 틀: u 옆(+ 나가는 쪽), f 앞(+ 손님 쪽), h 상판에서 위로
 const P=(s,u,v,h)=>{const [x,z,,,a]=s.counter;u+=s.mid7||0;return [x+sin(a)*v+cos(a)*u,G+s.top+h,z+cos(a)*v-sin(a)*u]} // mid7 = 두 사람이 마주 선 자리(모니터 옆 빈 곳)가 가운데에서 얼마나 옆인가
 // ───── 줄: 카트를 밀고 온 사람은 자리를 더 차지함. 줄은 바닥에 그린 줄 자리를 따라가고 뒤로 조금 더 이어짐
 function layLane(s){const q=s.queue,n=f.nav,L=[q[0].slice(0,2),...q.slice(1).map(p=>p.slice(0,2))],e=L.at(-1),p=L.at(-2),d=hypot(e[0]-p[0],e[1]-p[1]),v=[(e[0]-p[0])/d,(e[1]-p[1])/d]
  for(let k=.2;k<=1.4;k+=.2){const o=[e[0]+v[0]*k,e[1]+v[1]*k];if(!n.free(o[0],o[1],.29)||n.nearest(o[0],o[1],1.25)<0)break;if(k>1.39||k>=.99)L[q.length]=o}
  const cum=[0];for(let i=1;i<L.length;i++)cum.push(cum[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]))
  const a=s.counter[4],side=(L[1][0]-L[0][0])*cos(a)-(L[1][1]-L[0][1])*sin(a)>0?-1:1 // 줄이 온 쪽의 반대가 나가는 쪽
  s.lane7={L,cum,len:cum.at(-1),out:[cos(a)*side,-sin(a)*side],side,memo:new Map(),first:cum[1]}}
 function along(s,D,cartGoal,face){const l=s.lane7,d=cartGoal?D-cfg.L:D,k=round(d*40)*4+(cartGoal?1:0)+(face?2:0);let m=l.memo.get(k);if(m)return m
  let x,z,yaw;if(d<=0){x=l.L[0][0]-l.out[0]*d;z=l.L[0][1]-l.out[1]*d;yaw=atan2(l.out[0],l.out[1])}
  else{let i=1;while(i<l.cum.length-1&&l.cum[i]<d)i++;const u=min(1,(d-l.cum[i-1])/(l.cum[i]-l.cum[i-1])),A=l.L[i-1],B=l.L[i];x=A[0]+(B[0]-A[0])*u;z=A[1]+(B[1]-A[1])*u;yaw=atan2(A[0]-B[0],A[1]-B[1])}
  if(d===0&&!cartGoal)yaw=s.queue[0][2]
  l.memo.set(k,m=[x,z,yaw,-1]);return m}
 function depth(s,i,a){let D=0;for(let j=1;j<=i;j++){const w=j<i?s.fifo[j]:a;D+=j===1?max(s.lane7.first,w?.cart7?1.7:0):w?.cart7?1.68:.79}return D}
 X.place=(s,i,a)=>{if(!s.lane7)return null;if(i<0)i=s.fifo.length;return along(s,depth(s,i,a),!!a.cart7)}
 X.full=(s,a)=>{if(!s.lane7)return s.fifo.length+s.approach>=s.queue.length;if(s.shut)return true;let D=depth(s,s.fifo.length,a);if(s.fifo.length+s.approach===0)return false;D+=s.approach*(a.cart7?1.7:1.1);return D>s.lane7.len+.02}
 // ───── 담기
 const box=a=>a.cart7||a.park7||a.basket7||null
 X.fits=(a,s)=>{if(a.role!=='guest')return true;const b=box(a);if(b)return b.items.length<b.cap&&max(s.size[0],s.size[2])<.24&&s.size[1]<.30&&(b.kind!=='cart'||!!cart.parkFor(s));return true}
 // 무엇을 하러 집나: 담기 / 손에 들고 감 / 보고 놓기
 X.want=(a,s)=>{if(a.role!=='guest')return 'feel';const b=box(a);if(b)return b.items.length<b.cap&&S.random()<cfg.buy?'bag':'back'
  if(a.trip?.buy&&!a.hand7&&itemized(a.trip.room)&&(a.trip.left<=0||S.random()<(F.retail?.85:.6))&&oneHand(s,a))return 'carry';return a.carry6?.some(q=>q.how==='hand'&&q.side<0)?'back':null}
 const tiny=s=>F.retail&&Math.max(...s.size)<.07 // 손에 들어도 안 보이는 단추·꼬리표 조각은 안 삼
 const oneHand=(s,a)=>s.lift&&!tiny(s)&&s.size[0]<=.12&&s.size[1]<=(F.retail?.27:.34)&&!gripOf(s.size.map(v=>v/a.stature),1).two&&freeSide(a)
 const sideTaken=(a,s)=>!!a.carry6?.some(q=>q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm'||q.how==='umbrella')||q.strap&&s===q.side)||!!a.hand7&&a.hand7.side===s
 const freeSide=a=>!sideTaken(a,-1)?-1:!sideTaken(a,1)?1:0,cartable=a=>!a.hand7&&!a.carry6?.some(q=>q.how==='cup'||q.how==='forearm'||q.how==='umbrella')&&!((a.carry6||[]).filter(q=>q.how==='hand').length>1),empty=a=>!sideTaken(a,-1)&&!sideTaken(a,1)
 X.pick=(a,s)=>{const b=box(a);if(b&&b.kind==='cart'){const c=b,p=cart.slot(c,c.items.length);return {bag:false,one:false,into:spotOf(c.obj,p[0]*.6,.93,p[2]+.02)}}return b?{bag:true}:null}
 // 바구니(밑이 좁아 안쪽 0.34×0.22)에서는 옆면 밖으로 안 나오게, 이미 담긴 것 위에 얹힘: 네 귀퉁이 가운데 가장 낮은 곳
 const foot=g=>g.spin?[g.size[2]/2,g.size[0]/2]:[g.size[0]/2,g.size[2]/2]
 const lay=(b,g)=>{const [w,h,d]=g.size;g.spin=b.kind==='cart'||max(w,d)<.13?S.random()<.5?0:PI/2:w>=d?0:PI/2;if(b.kind==='cart')return cart.slot(b,b.items.length,g.size)
  const [u,v]=foot(g),X=max(0,.168-u),Z=max(0,.108-v);let best=null;for(let c=0;c<4;c++){const x=(c%2?1:-1)*min(.098,X),z=(c<2?1:-1)*min(.062,Z);let y=-.372;for(const o of b.items){const [p,q]=foot(o);if(abs(o.slot[0]-x)<u+p-.012&&abs(o.slot[2]-z)<v+q-.012)y=max(y,o.slot[1]+o.size[1]/2)}if(!best||y<best[1]-.001)best=[x,y,z]}
  return [best[0],best[1]+h/2,best[2]]}
 // touch.js 가 물건의 주인이 바뀔 때마다 부름(그림 쪽 view.move 보다 먼저)
 X.moved=(s,where,q)=>{const a=q&&S.roster[q.id-1]
  if(where==='hand'){s.g7=T.take('shelf','goods','hand:'+q.id,{size:s.size,name:s.name,spot:s.i,key:{at:s.at.slice(),yaw:s.yaw,size:s.size}})}
  else if(where==='shelf'&&q){if(s.g7)T.put(s.g7,'hand:'+q.id,'shelf');s.g7=null}
  else if(where==='shelf')T.shift('store','shelf')
  else if(where==='bag'){const g=s.g7,b=a&&box(a);s.g7=null;if(!g)return
   if(b){T.move(g,'hand:'+a.id,b.where);g.seen=view?view.loose(s,g.key):true;const r=a.reach6;g.fly={t:now,from:r?.item?.slice()||s.at.slice(),yaw:r?.itemYaw??s.yaw};g.slot=lay(b,g);b.items.push(g)}
   else if(a&&q.end==='carry'){g.seen=view?view.loose(s,g.key):true;a.hand7={g,side:q.side,size:g.size,grip:min(.95,max(.3,1.12-g.size[0]*7))};a.own7=null}
   else T.move(g,'hand:'+q.id,'bag:'+q.id)}}
 // ───── 무엇을 살까
 const itemized=r=>S.touch&&X.rooms7?.has(names[r])
 X.mayBuy=(a,t)=>!itemized(t.room)||!!a.hand7
 X.shop=a=>{// 매장 하나를 고름(sim 의 고르기와 같은 비율)
  if(a.hasBag&&!freeSide(a))return false
  const wt=q=>Math.sqrt(q.n)*(isMarket(q.room)?cfg.pull:1);let sum=f.rooms.reduce((n,q)=>n+wt(q),0)*S.random(),room=f.rooms.at(-1);for(const q of f.rooms)if((sum-=wt(q))<0){room=q;break}
  a.trip={room:room.room,tills:room.tills,left:1+~~(S.random()*4),buy:S.random()<.72}
  if(isMarket(room.room)&&a.trip.buy&&!globalThis.Home38?.shortTrip(a)){const e=empty(a);if((!e||S.random()<cfg.cart)&&cartable(a)&&cart?.fetch(a)){a.trip.left=3+~~(S.random()*4);return true}
   if(e&&fetchBasket(a)){a.trip.left=2+~~(S.random()*3);return true}}
  if(S.look(a,room.room))return true;a.trip=null;return false}
 X.plan=(a,why)=>{
  if(why==='arrive'){a.hand7=null;a.own7=null;a.wait7=0}
  if(a.park7)return cart.back(a)
  if(mach?.plan(a,why))return true
  if(F.retail&&!a.hand7&&a.trip?.buy&&a.trip.left<=0&&a.trip.tills.length&&itemized(a.trip.room)&&!sideTaken(a,1)&&(a.trip.more=(a.trip.more||0)+1)<4){must=true;const ok=S.look(a,a.trip.room);must=false;if(ok)return true}
  const b=box(a);if(!b){if(a.hand7)return buyOne(a);return why!=='arrive'&&S.random()<.06&&!!door?.seek(a)}
  const t=a.trip;if(!t){if(b.items.length)a.trip={room:X.market,tills:lanes,left:0,buy:true};else return giveBack(a)}
  if(globalThis.Audit37?.wantsReturn(a,b)){a.trip=null;return giveBack(a)}
  const n=b.items.length
  if(!globalThis.Home38?.shortTrip(a)&&a.trip.left-->0&&n<b.cap)for(let i=0;i<3;i++){if(S.look(a,a.trip.room)){if(b.kind!=='cart')return true;if(a.touch7){cart.park(a);return true}S.release(a)}}
  if(!n){a.trip=null;return giveBack(a)}
  if(S.queue(a,null,lanes))return true
  a.wait7=(a.wait7||0)+1;if(a.wait7%3===0)a.trip.left=1;X.roam(a);return true}
 function buyOne(a){const tills=(f.rooms.find(r=>r.room===a.trip?.room)?.tills||lanes),list=isMarket(a.trip?.room)?lanes:tills
  if(list.length&&S.queue(a,null,list)){return true}
  // 마감할 때 구매할 물건이 남았으면 같은 층의 문을 연 계산대에서 마지막 결제를 한다.
  if(globalThis.Home38?.finalSale(a,{food:false})&&S.queue(a,null,f.stalls.filter(s=>!s.food&&s.sequence.includes('pay'))))return true
  X.roam(a);return true}
 const giveBack=a=>a.cart7?cart.giveBack(a):toTower(a)
 // 늘어뜨린 손을 상판 위로 뻗거나 거둘 때: 먼저 몸 앞에서 들어 올림(상판·바구니 옆면을 뚫지 않게)
 const lift=(a,h,s,up=.14)=>({at:H.world(a,[h.side*.20,min((s.top+up)/a.stature,1.17),up>.2?.21:.26]),dir:[-h.side*.1,-.1,.99],grip:.2})
 function* over(a,h,s,dur,opt,up){h.to(now,dur*.42,lift(a,h,s,up));yield dur*.42;h.to(now,dur*.58,opt);yield dur*.58+.02}
 function* away(a,h,s,dur=.5,up){h.to(now,dur*.45,lift(a,h,s,up));yield dur*.45;h.to(now,dur*.55)}
 // 카트·바구니·계산 안 한 물건을 든 사람은 마켓 안에서만 거닒(푸드홀이나 다른 매장으로 끌고 가지 않게)
 let roams=null
 X.roam=a=>{if(!box(a)&&!a.hand7||a.hand7&&!isMarket(a.trip?.room))return S.walk(a);const n=f.nav;if(!roams){roams=[];const L=f.visits.filter(v=>isMarket(v.room)).map(v=>v.q),b=[min(...L.map(q=>q[0])),max(...L.map(q=>q[0])),min(...L.map(q=>q[1])),max(...L.map(q=>q[1]))];for(let i=0;i<n.N;i+=7)if(!n.cost[i]&&n.X[i]>b[0]&&n.X[i]<b[1]&&n.Y[i]>b[2]&&n.Y[i]<b[3])roams.push([n.X[i],n.Y[i],0,-1])}
  // 8초 넘게 제자리인 카트는 앞쪽으로만 갈 데를 고름: 뒤로 돌 자리가 없는 통로에서 카트 둘이 서로 돌려다 103초 묶임(보관대 옆 318,-35)
  const held8=a.cart7?.anchor30?S.time-a.cart7.anchor30.t:0,stuck8=held8>8&&~~(held8/8)%2===1/* 앞이 세워 둔 카트로 막혔을 수도 있어 8초씩 번갈아 */
  for(let k=0;k<20;k++){const q=roams[~~(S.random()*roams.length)],d=hypot(q[0]-a.x,q[1]-a.y);if(d<3||d>12||n.near(q[0],q[1],a,.9)||stuck8&&k<16&&Math.cos(Math.atan2(q[0]-a.x,q[1]-a.y)-a.cart7.yaw)<.35)continue;S.go(a,'stroll',[...q],a.hasBag?21:10);return}S.stop(a,'xWait',10,1.5)}
 // ───── 장바구니 탑
 function setTowers(){for(const g of F.gear||[])if(g.kind==='basket'){const spots=[];for(let k=0;k<4;k++)for(const o of [.30,.36,.42,.5]){const a=g.a+k*PI/2,x=g.x+sin(a)*(g.w/2+o),z=g.z+cos(a)*(g.w/2+o);if(f.nav.free(x,z,.27)&&f.nav.nearest(x,z,1.25)>=0&&openTo(x,z,g)){spots.push([x,z,a+PI,-1]);break}}
   if(!spots.length)continue;const t={...g,spots,list:[]};for(let i=0;i<9;i++){const q=T.seed('basket','tower:'+g.id);q.obj=moving.add('M01_flat',{x:g.x,z:g.z,yaw:g.a,y:top(i)});t.list.push(q)}towers.push(t);gone(g.id)}}
 // 서는 자리에서 그 물건까지 사이에 유리벽 같은 것이 없나
 const openTo=(x,z,g)=>{const d=hypot(g.x-x,g.z-z),R=min(g.w,g.d)/2+.05;for(let t=.05;t<d-R;t+=.05)if(!f.nav.free(x+(g.x-x)*t/d,z+(g.z-z)*t/d,.015))return false;return true}
 const top=i=>G+.04+.385+cfg.nest*i,gone=id=>(X.gone||(X.gone=[])).push(id)
 function nearTower(a,back){let best=null,bd=1e9;for(const t of towers)for(const q of t.spots){if(back?t.list.length>=14:t.list.length<2)continue;const d=hypot(q[0]-a.x,q[1]-a.y)+S.random()*4;if(d<bd){bd=d;best=[t,q]}}return best}
 function fetchBasket(a){const q=nearTower(a,false);if(!q)return false;a.goto7=q[0];S.go(a,'xBasket',q[1]);return true}
 function toTower(a){const q=nearTower(a,true);a.goto7=q[0];S.go(a,'xBasketBack',q[1],21);return true}
 const lying={dir:[0,-.92,.38],grip:.95} // 손잡이를 위에서 쥠. 손끝 = 손잡이에서 5 cm 더
 const ahead={dir:[0,-.42,.907],grip:.95} // 앞으로 뻗어 쥠
 function* takeBasket(a){const t=a.goto7;say(a,'xTake');yield .3;const q=t.list.at(-1);if(!q){yield* leave(a);return}
  const h=hand(a),o=q.obj;t.list.pop();h.to(now,.6,{pin:.049,at:[o.x,o.y,o.z],...lying,tag:'탑'});yield .62
  o.kind='M01_basket';moving.drop(o);T.move(q,'tower:'+t.id,'arm:'+a.id);q.obj=null;const b=a.basket7={kind:'basket',cap:8,items:[],where:'basket:'+q.id,q};a.carry6=(a.carry6||[]).concat(b.prop={kind:'M01_basket',how:'hand',side:-1,floor:G,turn:0})
  h.to(now,.6);yield .6;done(a);S.decide(a,'look')}
 function* putBasket(a){const t=a.goto7,b=a.basket7;say(a,'xPut');yield .3;const y=top(t.list.length),h=hand(a);h.to(now,.65,{pin:.049,at:[t.x,y,t.z],...lying,tag:'탑'});yield .66
  a.carry6=a.carry6.filter(q=>q!==b.prop);const o=b.q.obj=moving.add('M01_flat',{x:t.x,z:t.z,yaw:t.a,y});t.list.push(b.q);T.move(b.q,'arm:'+a.id,'tower:'+t.id);a.basket7=null
  h.to(now,.5);yield .5;done(a);a.trip=null;S.decide(a,'sold')}
 function* leave(a){done(a);a.trip=null;S.decide(a,'look')}
 function done(a){a.hands7=false;if(a.hand8&&a.hand8.k>.02&&a.hand8.done(now)===false);}
 // ───── 계산
 const face=(a,s)=>{a.a=atan2(s.staff[0]-a.x,s.staff[1]-a.y)}
 X.sale=(s,a)=>{const b=box(a),goods=b?b.items.slice():a.hand7?[a.hand7.g]:null;if(!goods?.length||s.food)return false
  if(!s.cash||s.cash.away7)return true
  s.order=a;a.sale7={s,b,goods};say(a,'xSale');say(s.cash,'at_xSale');s.cash.a=s.staff[2];if(b?.kind==='cart'){cart.leave(a);a.a=s.queue[0][2]+s.lane7.side*.62}else face(a,s)
  run(a,b?.kind==='cart'?fromCart(a,s):b?fromBasket(a,s):fromHand(a,s));run(s.cash,scan(s,a));return true}
 // 손님 쪽
 function* fromBasket(a,s){const q=a.sale7,b=q.b,h=hand(a);q.belt=[];q.total=q.goods.length;yield .35
  const p=P(s,-.31,.03,.402);h.to(now,.85,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'벨트'});yield .87
  a.carry6=a.carry6.filter(v=>v!==b.prop);b.obj=moving.add('M01_basket',{x:p[0],y:p[1],z:p[2],yaw:a.ra+PI/2*-1});b.obj.roll=0;q.from=b;q.ready=true
  yield* away(a,h,s,.5,.42);yield null}
 function* fromHand(a,s){const q=a.sale7,g=q.goods[0],v=a.hand7;q.belt=[];q.total=1;yield .3
  const tp=[v.side*.05,1.13-g.size[1]*.2/a.stature,.39],h=a.hand8=H.make(a,v.side,{p:tp,d:H.K.unit([-v.side*.42,.14,.9]),g:v.grip}),p=P(s,s.lane7?-.12:.05,s.lane7?.10:.17,g.size[1]/2+.02),o=holdOf(g.size,v.side,a.a);h.to(now,.7,{at:add(p,o.off),dir:o.dir,grip:v.grip,front:.31,top:s.top,tag:'올림'});a.own7=null
  {const tip=H.world(a,[v.side*.05,1.13-g.size[1]*.2/a.stature,.39]);g.hold={a,h,o0:a.palm7?a.palm7.map((x,i)=>tip[i]-x):o.off,off:o.off,t:now,d:.7}};yield .72;a.hand7=null;a.own7=null;if(!a.carry6)a.hold6=null;g.hold=null;g.pos=p;T.move(g,'hand:'+a.id,'belt:'+s.id);q.belt.push({g,u:s.lane7?-.12:.05,ready:true,fixed:!s.lane7});q.ready=true
  yield* away(a,h,s,.5);yield null}
 function* fromCart(a,s){const q=a.sale7,b=q.b;q.belt=[];q.total=q.goods.length;q.ready=true;yield .5
  // 손 하나로 하나씩: 카트에서 집어 벨트 앞쪽에 놓음. 벨트가 차 있으면 기다림
  const sd=s.lane7.side>0?-1:1,h=hand(a,sd);const L=b.items.slice().sort((x,y)=>x.slot[2]-y.slot[2]||y.slot[1]-x.slot[1])
  for(const g of L){while(q.belt.length>=3)yield .2
   const o=holdOf(g.size,sd,a.ra),at=spotOf(b.obj,...g.slot);h.to(now,.42,{at:add(at,o.off),dir:o.dir,grip:o.grip,tag:'카트'});yield .43
   b.items.splice(b.items.indexOf(g),1);T.move(g,b.where,'hand:'+a.id);const bu=max(-.46,min(-.20,(q.belt.at(-1)?.u??0)-.19)),p=P(s,bu,.10,g.size[1]/2+.02);g.hold={a,h,off:o.off};h.to(now,.5,{at:add(p,o.off),dir:o.dir,grip:o.grip,front:.31,top:s.top,tag:'올림'});yield .52
   g.hold=null;g.pos=p;T.move(g,'hand:'+a.id,'belt:'+s.id);q.belt.push({g,u:bu,v:.10,ready:true})}
  h.to(now,.45);yield null}
 // 직원 쪽: 봉투를 펴 놓고, 하나씩 집어 찍고 담음
 function* scan(s,a){const c=s.cash,q=a.sale7,sd=s.bagU>0?1:-1,h=hand(c,sd),kind=cfg.bag[names[s.room]]||(F.retail?'A02_paper_small':'A03_grocery'),low=X.bagLow(kind),wide=!!s.lane7,bu=wide?.31:s.bagU??-.30,bf=wide?-.08:s.bagU!=null?-.10:0,bagAt=P(s,bu,bf,low+.014)
  const bag=T.take('paper','bag','till:'+s.id,{prop:kind});yield .25
  const st=P(s,wide?-.20:sd*.20,-.38,low+.014);h.to(now,.42,{pin:.049,at:st,...ahead,tag:'봉투'});yield .43
  const o=bag.obj=moving.add(kind,{x:st[0],y:st[1],z:st[2],yaw:s.counter[4]+PI/2*0,size:[1,1,.1]});if(wide)o.yaw=s.counter[4]
  o.till38=s;o.low38=low;o.hold={h,a:c,open:now};h.to(now,.6,{pin:.049,at:add(bagAt,[0,.03,0]),...ahead,front:.31,top:s.top,tag:'봉투'});yield .62;o.hold=null;o.size=null;[o.x,o.y,o.z]=bagAt
  while(!q.ready)yield .1
  for(let i=0;i<q.total;i++){let g,at
   if(q.from){g=q.from.items.at(-1);at=spotOf(q.from.obj,...g.slot)}else{while(!q.belt[0]||q.belt[0].u<-.21&&!q.belt[0].fixed)yield .1;g=q.belt[0].g;at=g.pos}
   const k=holdOf(g.size,sd,c.ra);h.to(now,.36,{at:add(at,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'집음'});yield .37
   if(q.from){q.from.items.pop();T.move(g,q.from.where,'hand:'+c.id)}else{q.belt.shift();T.move(g,'belt:'+s.id,'hand:'+c.id)}
   g.hold={a:c,h,off:k.off};const sc=P(s,wide?.11:.10,wide?-.04:.02,g.size[1]/2+.12);h.to(now,.34,{at:add(sc,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'찍음'});yield .36;s.beep7=now;yield .16
   const m=P(s,bu,bf,low-(wide||!F.retail?.02:.07)+min(.07,g.size[1]/2));h.to(now,.34,{at:add(m,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'담음'});yield .35
   const m2=P(s,bu,bf,low-.14);h.to(now,.2,{at:add(m2,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'담음'});yield .2
   g.hold=null;T.move(g,'hand:'+c.id,'bag#'+bag.id);bag.goods=(bag.goods||[]).concat(g);if(g.seen)view?.drop(g.key);g.seen=false}
  yield* away(c,h,s,.5,.3);yield .28
  // 카드: 원래 있던 주고받기 자세. 끝나면 X.finished('pay') 가 이어 줌
  a.hands7=c.hands7=false;q.bag=bag;stopRun(a);face(a,s);q.t0=now;S.timed(a,'pay',13,c)}
 function* takeBag(a,s){const q=a.sale7,b=q.b,bag=q.bag,o=bag.obj;say(a,'xSale');say(s.cash,'at_xSale');a.a=s.queue[0][2];yield .3
  // 직원이 봉투를 손님 앞으로 밀어 줌
  {const c=s.cash,hc=hand(c,s.bagU>0?1:-1),to=P(s,s.lane7?.22:s.bagU!=null?s.bagU*.5:-.22,s.bagU!=null?.04:c.stature<.95?-.013:.14,o.y-G-s.top);yield* over(c,hc,s,.6,{pin:.049,at:[o.x,o.y,o.z],...ahead,front:.31,top:s.top,tag:'봉투'},.34);o.hold={h:hc,a:c};hc.to(now,.45,{pin:.049,at:to,...ahead,front:.31,top:s.top,tag:'봉투'});yield .47;o.hold=null;[o.x,o.y,o.z]=to;q.back=[hc,c]}
  // 빈 바구니를 먼저 오른손에(바구니 든 손님), 봉투는 다른 손에
  let sd=freeSide(a)||-1
  if(b?.kind==='basket'){const h=hand(a,-1),p=[b.obj.x,b.obj.y,b.obj.z];if(q.back){const [v,c]=q.back;v.to(now,.25,lift(c,v,s,.34));q.back=[v,c,1]}yield* over(a,h,s,.7,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'바구니'},.40);moving.drop(b.obj);b.obj=null;a.carry6=(a.carry6||[]).concat(b.prop);if(q.back?.[2]){q.back[0].to(now,.3);q.back=null}yield* away(a,h,s,.55,.40);yield .3;a.hand8=null;sd=1}
  const h=hand(a,sd),p=[o.x,o.y,o.z];if(q.back)q.back[0].to(now,.45);yield* over(a,h,s,.65,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'받음'},.34)
  if(b?.kind==='cart'){// 봉투를 카트에 실음
   T.move(bag,'till:'+s.id,'arm:'+a.id);bag.obj=null;const p={kind:bag.prop,how:'hand',side:-1,floor:G,turn:0,thing:bag},w=spotOf(b.obj,0,1.10,0);o.hold={h,a};h.to(now,.55,{pin:.049,at:w,...ahead,tag:'봉투 실음'});yield .56;o.hold=null;cart.loadBag(b,p,false,o);h.to(now,.45);yield .4}
  else{a.last8={P:[o.x,o.y,o.z],yaw:o.yaw,t:now,station:s}
   moving.drop(o);bag.obj=null;T.move(bag,'till:'+s.id,'arm:'+a.id);a.carry6=(a.carry6||[]).concat({kind:bag.prop,how:'hand',side:sd,floor:G,turn:0,thing:bag,fresh6:true});yield* away(a,h,s,.6,.34);yield .33}
  done(a);a.sale7=null;s.cash.hands7=false;S.idleStaff(s.cash);s.order=null;s.fifo.shift();S.nextInLine(s);a.s=null;a.chain=0;a.hasBag=true;a.trip=null;S.stats.sales++
  X.log?.push(['판매',names[s.room],q.goods.length,now-q.start]);X.sold=(X.sold||0)+q.goods.length
  if(b?.kind==='basket'){toTower(a);return}
  if(b){cart.back(a);return}
  S.decide(a,'sold')}
 const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]
 // ───── 계산대 여닫기: 줄이 길면 매대 앞줄을 맞추던 직원이 와서 염. 한가하면 다시 매대로
 let laneAt=0
 function lanesTick(t){if(t<laneAt||!lanes.length)return;laneAt=t+1
  const on=lanes.filter(s=>!s.shut),load=on.reduce((n,s)=>n+s.fifo.length+s.approach,0),wait=S.active.reduce((n,a)=>n+ +(a.f===f&&a.wait7>0&&!!box(a)),0),want=min(cfg.open[1],lanes.length,max(cfg.open[0],ceil((load+wait)*1.05)+1)),coming=lanes.filter(s=>s.shut&&s.coming7).length
  if(on.length+coming<want){let best=null,bs=-1;for(const s of lanes)if(s.shut&&!s.coming7&&s.cash.away7){const v=lanes.reduce((n,o)=>n+(o.shut?0:(o.fifo.length+o.approach)/(1+abs(o.lane-s.lane))),0);if(v>bs){bs=v;best=s}}if(best)best.coming7=true}
  else if(on.length>want){const s=on.find(s=>!s.fifo.length&&!s.approach&&!s.order&&t-(s.last7||0)>25&&t-(s.open7||-99)>40&&s.cash.state==='ready');if(s){s.shut=true;s.cash.away7=true;door?door.exit(s.cash):tidy(s.cash)}}
  for(const s of on)if(s.fifo.length||s.approach)s.last7=t}
 function tidy(c){// 매대 앞줄 맞추기
  const s=c.station;if(s.coming7)return door?door.enter(c):S.go(c,'xTill',s.staff)
  c.touch7&&S.untouch(c);const q=S.touch?.pick(c.x,c.y,{range:16,room:names[s.room],rnd:S.random,ok:q=>!c.f.nav.privyAt(q.x,q.z)&&q.lift&&q.level>0&&globalThis.Audit38B?.frontRow?.(c,q,ground)!==false&&!(c.flee7&&hypot(q.x-c.flee7[0],q.z-c.flee7[1])<3)&&f.nav.free(q.x,q.z,.27)&&!f.nav.near(q.x,q.z,c,.7)&&f.nav.nearest(q.x,q.z,1.25)>=0})
  if(q&&S.touch.reserve(q,c.id)){c.touch7=q;c.flee7=null;S.go(c,'xTidy',[q.x,q.z,q.a,-1]);return}
  S.stop(c,'xRest',10,2)}
 // ───── sim 이 물어보는 곳
 X.arrive=(a,k)=>{
  if(k==='xBasket'){run(a,takeBasket(a));return true}
  if(k==='xBasketBack'){run(a,putBasket(a));return true}
  if(k==='xTidy'){S.stop(a,'xLook',19,30);a.since7=now;return true}
  if(k==='xTill'){const s=a.station;s.shut=false;s.coming7=false;s.open7=now;s.last7=now;a.away7=false;a.a=s.staff[2];S.idleStaff(a);hop(s);return true}
  if(door?.arrive(a,k))return true
  return mach?.arrive(a,k)||cart?.arrive(a,k)||false}
 function hop(s){for(const o of lanes)if(o!==s&&!o.shut&&o.fifo.length>=3&&abs(o.lane-s.lane)<7){const a=o.fifo.at(-1);if(a.state!=='line'&&a.state!=='queue'||o.order===a)continue;o.fifo.pop();a.s=null;a.chain=0;S.queue(a,s);if(s.fifo.length+s.approach>=2)break}}
 X.finished=(a,k)=>{
  if(a.sale7&&k==='pay'){run(a,takeBag(a,a.sale7.s));return true}
  if(a.role!=='guest'){if(k==='xLook'){if(a.touch7){S.touch.cancel(a.id);S.touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}tidy(a);return true}if(k==='xRest'){tidy(a);return true}return false}
  if(k==='look'&&a.act7?.end==='carry'){S.touch.settle(a.id,S.clock);a.touch7=a.act7=null;a.reach6=null;S.decide(a,'look');return true}
  if(k==='outside')clear(a)
  if(k==='xWait'){S.decide(a,'look');return true}
  return cart?.finished(a,k)||false}
 X.retry=(a,k)=>{
  if(k==='xBasket'){a.trip=null;X.roam(a);return true}
  if(k==='xBasketBack'){X.roam(a);return true}
  if(k==='stroll'&&box(a)&&!a.cart7&&!a.park7){X.roam(a);return true}
  if(k==='xTidy'){S.stop(a,'xRest',10,1);return true}
  if(k==='xTill'){S.go(a,'xTill',a.station.staff);return true}
  if(k==='xGate'||k==='xGateOut'){k==='xGate'?door.enter(a):door.exit(a);return true}
  return mach?.retry(a,k)||cart?.retry(a,k)||false}
 // 건물 밖으로 나감: 산 것도 같이 나감
 function clear(a){mach?.clear(a);const w='bag:'+a.id,bags=new Set((a.carry6||[]).map(q=>q.thing).filter(Boolean));for(const o of [...T.items.values()])if(o.where===w)T.put(o,w,'out');for(const b of bags){for(const g of b.goods||[])T.put(g,'bag#'+b.id,'out');T.put(b,'arm:'+a.id,'out')}for(const q of a.carry6||[])q.thing=null;a.hand7=a.basket7=a.cart7=a.park7=a.trip=null;a.own7=null}
 X.tick=t=>{lanesTick(t)
  for(const s of lanes)if(s.shut&&s.coming7&&s.cash.state==='xLook'&&s.cash.act7&&t<s.cash.act7.T.grab)s.cash.due=t
  cart?.tick(t)
  // 안전장치: 길을 가는 중인데 45초 동안 0.35 m 도 못 움직인 사람은 다른 데로 보냄(카트는 18초, 그 뒤 4초 동안 사람 사이 거리를 조금 덜 따짐(0.435 m). 벽·매대는 그대로 지킴)
  if(t>=guard7){guard7=t+1;for(const a of S.active){if(!a.goal||a.party29||a.role!=='guest'||!a.f||a.s||a.slide7){a.at7=null;continue}const q=a.at7;if(!q||hypot(q[0]-a.x,q[1]-a.y)>.35){a.at7=[a.x,a.y,t];continue}
   if(t-q[2]>(a.cart7?18:45)){a.at7=null;X.freed=(X.freed||0)+1;if(a.cart7){a.cart7.pass7=t+4;a.cart7.back29=16}if(a.touch7)S.untouch(a);S.release(a);if(a.state==='xCartBack'){a.blocked=9;continue}if(a.pair||a.rack||a.park7){a.blocked=9;continue}X.roam(a)}}}}
 let guard7=0
 const scripts31=[]
 X.frame=t=>{now=t
  for(const s of f.shops)if(s.cash?.state==='xLook'){const c=s.cash,q=c.touch7;if(q&&!c.act7&&now-c.since7>.5&&c.due>now+20){c.act7=S.touch.begin(q,c.id,now,{x:c.rx,z:c.ry,a:c.ra,H:c.stature,W:c.build,rnd:S.random,end:'feel',look:3+3*S.random()});c.due=c.act7?1e9:now+1.5}if(c.act7&&now>=c.act7.T.end){c.act7=null;c.due=now}}
  scripts31.length=0;for(const a of scripts.keys())scripts31.push(a)
  for(let i=0;i<scripts31.length;i++)step(scripts31[i])
  for(const s of f.shops){const q=s.order?.sale7;if(q&&q.belt){q.start??=now;let lim=-.10;for(const b of q.belt){if(b.fixed)continue;const dt=min(.1,now-(b.t||now));b.t=now;b.u=min(max(b.u,lim),b.u+.42*dt);if(b.u>lim)b.u=lim;lim=b.u-.17;b.g.pos=P(s,b.u,b.v??.10,b.g.size[1]/2+.02)}}}
  // 손 자세를 관절 계산에 넘김
  for(const a of S.active)if(a.hand8){if(a.act7)continue;const r=a.hand8.sample(now);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.hands7)a.hand8=null}}
  cart?.frame(t);mach?.frame(t);door?.frame(t)
  for(const q of moving.all)if(q.hold){const h=q.hold,p=h.h.tip(h.cup?.055:h.pin??.049);if(p){[q.x,q.y,q.z]=p
   if(q.till38){
    const st=q.till38,[x,z,w,d,a]=st.counter,l=q.x-x,r=q.z-z
    if(abs(cos(a)*l-sin(a)*r)<w*.5+.20&&abs(sin(a)*l+cos(a)*r)<d*.5+.11)
      q.y=max(q.y,G+st.top+q.low38+.014)
    else if(!h.open&&h.a!==st.cash)q.till38=null
   }
   if(h.cup){const d=h.h.out.dir,l=hypot(d[0],d[2])||1,s=h.h.side,u=-s*d[2]/l*.044,w=s*d[0]/l*.044,c=cos(h.a.ra),n=sin(h.a.ra);q.x+=c*u+n*w;q.z+=c*w-n*u;q.yaw=h.a.ra}}if(h.yaw!=null){q.yaw=h.a.ra+h.yaw;q.pitch=h.pitch||0;if(h.up&&p)q.y+=h.up}if(h.open!=null)q.size=[1,1,min(1,.1+(now-h.open)*2.2)]}}
 // 그릴 상품들: [열쇠, 자리, 방향]. slots = 드는 물건의 자리 행렬(손에 든 바구니 안)
 X.goods=(slots,latest)=>{const out=[],mine=latest&&new Set(latest)
  for(const g of T.items.values()){if(g.kind!=='goods'||!g.seen)continue;const k=g.where.split(':')[0];let p=null,yaw=g.key.yaw
   if(g.hold){const h=g.hold;p=h.h.tip();if(!p)continue;const u=h.o0?min(1,(now-h.t)/h.d):1;p=p.map((x,i)=>x-(h.o0?h.o0[i]*(1-u):0)-h.off[i]*u)}
   else if(k==='belt')p=g.pos
   else if(k==='basket'||k==='cart'){const b=g.box||(g.box=find(g));if(!b)continue;let q=null
    if(b.obj){q=spotOf(b.obj,...g.slot);yaw=b.obj.yaw+g.spin}
    else if(b.prop){if(b.prop.slot==null||!slots||b.owner&&!mine.has(b.owner))continue;const o=b.prop.slot*16,m=slots,c=1/(hypot(m[o],m[o+4],m[o+8])||1);q=[0,1,2].map(i=>m[o+i*4]*g.slot[0]+m[o+i*4+1]*g.slot[1]+m[o+i*4+2]*g.slot[2]+m[o+i*4+3]);yaw=atan2(-m[o+8]*c,m[o]*c)+g.spin}
    if(!q)continue;p=q;if(g.fly){const u=(now-g.fly.t)/.28;if(u>=1)g.fly=null;else{const e=u*u*(3-2*u);p=q.map((v,i)=>g.fly.from[i]+(v-g.fly.from[i])*e)}}}
   else if(k==='hand'){const a=S.roster[+g.where.split(':')[1]-1];if(a?.hand7?.g!==g||!a.palm7)continue;p=a.palm7;yaw=a.ra}
   if(p)out.push([g.key,p,yaw])}
  return out}
 function find(g){for(const a of S.active){const b=box(a);if(b&&b.items.includes(g)){b.owner=a;return b}}return null}
 // 손에 든 물건 하나의 자리: 그린 손(관절 행렬)에서
 X.palms=(people,M)=>{for(let j=0;j<people.length;j++){const a=people[j];if(!a.hand7)continue;const s=a.hand7.side,o=j*288+(s>0?14:11)*12,h=a.stature,d=[M[o+1],M[o+5],M[o+9]],l=hypot(...d)||1,x=[cos(a.ra),0,-sin(a.ra)],z=[sin(a.ra),0,cos(a.ra)]
   const lx=(d[0]*x[0]+d[2]*x[2])/l,lz=(d[0]*z[0]+d[2]*z[2])/l,m=hypot(lx,lz)||1,n=[-s*lz/m,s*lx/m],w=a.hand7.size[0]/2+.014,q=[n[0]*w-lx*.052,a.hand7.size[1]*.1-d[1]/l*.052,n[1]*w-lz*.052]
   a.palm7=[0,1,2].map(i=>M[o+i*4+3]+d[i]/l*.137*h+q[0]*x[i]+q[1]*(i===1)+q[2]*z[i])}}
 X.setup=()=>{f=Object.values(S.frames)[0];X.market=names.findIndex(n=>/마켓/.test(n));X.rooms7=new Set(S.touch?S.touch.spots.map(s=>s.room):[])
  T.stock('shelf',S.touch?S.touch.spots.length:0);T.stock('store',20000);T.stock('paper',5000);T.stock('out',0)
  // 걸리는 시간(1 = 1.25초): 식당 주문 3~6초+카드 3~5초, 마켓 카드 4~8초, 그 밖 3~6초
  for(const s of f.shops)if(!s.loan36)s.times=s.food?{order:[2.4,3.4,4.6],pay:[2.4,3.2,4.2]}:s.lane!=null?{pay:[3.4,4.8,6.6]}:{pay:[2.4,3.3,4.6],bag:[1.8,2.6,3.6]}
  for(const s of f.shops)if(s.lane!=null){s.lane=+s.lane;layLane(s);lanes.push(s)}
  if(f.key==='1F')return
  for(const s of f.shops)if(!s.lane7){const [x,z,,,a]=s.counter,u=q=>cos(a)*(q[0]-x)-sin(a)*(q[1]-z);s.mid7=(u(s.queue[0])+u(s.staff))/2}
  if(f.key==='1F')return
  if(F.retail)return retail()
  setTowers();cart=typeof createCarts6==='function'?createCarts6({S,f,T,H,X,cfg,moving,ground:G,F,run,wake,say,done,hand,rand,box,names,lanes,gone,get now(){return now}}):null
  mach=typeof createMachines6==='function'?createMachines6({S,f,T,H,X,moving,ground:G,F,run,wake,say,done,box,sideTaken,hand,get now(){return now}}):null
  door=X.door=typeof createDoors6==='function'?createDoors6({S,f,moving,ground:G,run,hand,sideTaken,lanes,say,tidy,gone,slide:cart?.slide,get now(){return now}}):null}
 // 2~6층 매장: 집은 물건 가운데 한 손에 드는 것은 들고 계산대로 감(카트·바구니·기계·유리문 없음)
 let must=false // 살 사람이 마지막까지 못 골랐으면 한 손에 드는 것 가운데서 고르게 함
 function retail(){const t=S.touch,b=t?.begin,p=t?.pick;if(!b)return;t.pick=(x,z,o)=>p(x,z,must?{...o,ok:s=>s.lift&&!tiny(s)&&s.size[0]<=.12&&s.size[1]<=(F.retail?.27:.34)&&(!o.ok||o.ok(s))}:o);t.begin=(s,id,at,o={})=>{const a=S.roster[id-1];return b(s,id,at,o.end==='back'&&!sideTaken(a,1)&&X.want(a,s)==='carry'?{...o,end:'carry',bag:sideTaken(a,-1),one:true}:o)}}
 X.bagLow=k=>({...cfg.low,A01_paper_large:.406,A04_fold_tote:.462,A05_cake:.277}[k]||.40)
 X.init=()=>{
  lanes.forEach((s,i)=>{if(i%2===0&&i<9)return;s.shut=true;const c=s.cash;c.away7=true
   const v=f.nav.cost;for(let k=0;k<200;k++){const j=~~(S.random()*f.nav.N),x=f.nav.X[j],z=f.nav.Y[j];if(z<-41||z>-27||x<284||x>316||v[j]||f.nav.near(x,z,null,.8))continue;c.x=c.px=c.rx=x;c.y=c.py=c.ry=z;f.nav.insert(c);break}
   tidy(c)})}
 X.cartStat=()=>({...cart?.stat,기계:mach?.use,문:door?.use,누름:mach?.touched})
 const ext=s=>{S=s;return X}
 return {ext,X,things:T,hands:H,moving,lanes,towers,set view(v){view=v;if(v&&globalThis.Unit21?.scene)door?.attach(v,globalThis.Unit21.scene)},get view(){return view},get gone(){return X.gone||[]}}
}
if(typeof module!=='undefined')module.exports={createStore6,STORE6}
