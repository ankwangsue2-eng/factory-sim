// 기계 누르기: 주문 기계 · 주차 정산기 · 물품 보관함 · 물 받는 곳 · 분리수거. 기계 하나 = {종류, 자리틀 P(옆, 앞, 높이), 서는 자리, 쓰는 사람}. 한 기계에는 한 사람만.
// 손은 hands.js 로 화면의 진짜 자리를 짚음. 나온 종이·컵·맡긴 가방은 things.js 장부에 적힘.
function createMachines6(o){
 const {S,f,T,H,X,moving,ground:G,F,run,wake,say,done,box,sideTaken,hand}=o,{sin,cos,PI,min,max,hypot,abs}=Math,now=()=>o.now,M=[],lockers=[],api={use:{}},nav=f.nav
 const press={dir:[0,-.10,1],grip:.72},soft={dir:[0,-.25,.97],grip:.5}
 // ───── 기계 찾기
 function frame(g,a){return (u,v,h)=>[g.x+sin(a)*v+cos(a)*u,G+h,g.z+cos(a)*v-sin(a)*u]}
 function clearTo(x,z,a,v,edge){for(let t=.04;t<v-edge-.03;t+=.05)if(!nav.free(x-sin(a)*t,z-cos(a)*t,.012))return false;return true}
 function spot(P,a,u,vs,edge){for(const v of vs){const p=P(u,v,0);if(nav.free(p[0],p[2],.262)&&nav.nearest(p[0],p[2],1.25)>=0&&clearTo(p[0],p[2],a,v,edge))return [p[0],p[2],a+PI,-1]}return null}
 for(const g of F.gear||[]){let a=g.a,q=null
  if(g.kind==='kiosk'){const P=frame(g,a),st=spot(P,a,0,[.74,.8,.86],.33);if(st)q={P,st,front:.325}}
  else if(g.kind==='pay'){const P=frame(g,a),st=spot(P,a,0,[.46,.52,.58],.10);if(st)q={P,st,front:.06}}
  else if(g.kind==='lockpay'){const P=frame(g,a),st=spot(P,a,0,[.62,.66,.72],.17);if(st)q={P,st,front:.13}}
  else if(g.kind==='water'&&/수저/.test(g.label)){a=g.x<300?-PI/2:PI/2;const P=frame(g,a),st=spot(P,a,-.40,[.74,.8,.88],.41);if(st)q={P,st,front:.41}}
  else if(g.kind==='bin'){const P=frame(g,a),st=spot(P,a,.30,[.54,.6,.66],.22);if(st)q={P,st,front:.22}}
  else if(g.kind==='locker'){const P=frame(g,a);for(const i of [0,1]){const x=g.w*(i-.5)*.49,st=spot(P,a,x+.06,[.80,.86,.92],.30);if(st)for(const j of [1,2])lockers.push({type:'cell',P,st,a,x,j,z:.064+j*(g.h-.101)/3,wd:g.w*.477,hd:(g.h-.101)/3-.013,face:g.d/2,own:null,g})}continue}
  if(q)M.push({type:g.kind,g,a,user:null,...q})}
 const pick=(a,type,far=60)=>{let b=null,bd=far;for(const m of M)if(m.type===type&&!m.user){const d=hypot(m.st[0]-a.x,m.st[1]-a.y)+S.random()*5;if(d<bd){bd=d;b=m}}return b}
 function go(a,m,k){if(!m)return false;m.user=a;a.mach7=m;S.go(a,'xMach',[...m.st],a.hasBag?21:10);a.job7=k;return true}
 const free=a=>{for(const s of [-1,1])if(!sideTaken(a,s))return s;return 0}
 // ───── 언제 쓰나
 api.plan=(a,why)=>{
  if(why==='arrive'){a.park6=S.random()<.35;a.paid7=false;a.thirst7=S.random()<.22;a.lockWish=S.random()<.30}
  if(a.s||a.pair||box(a)||a.hand7||a.trip)return false
  const cup=a.carry6?.find(q=>q.how==='cup')
  if(cup&&S.random()<(cup.kind==='M04_cup'?.45:.16)&&go(a,pick(a,'bin',cup.kind==='M04_cup'?70:34),'bin'))return true
  if(a.lockWish&&why==='arrive'){a.lockWish=false;const q=a.carry6?.find(q=>q.how==='hand'&&!q.thing);if(q&&hypot(a.x-268,a.y+23)<48&&go(a,pick(a,'lockpay'),'keep'))return true}
  if(a.todo<=0){
   if(a.lock7)return go(a,pick(a,'lockpay',200),'fetch')||(S.walk(a),true) // 맡긴 것을 찾아야 나감
   if(a.park6&&!a.paid7&&free(a)&&go(a,pick(a,'pay'),'pay'))return true}
  if(a.thirst7&&free(a)&&!cup&&S.random()<.35){a.thirst7=false;if(go(a,pick(a,'water',40),'water'))return true}
  if(!a.ate&&!a.hasBag&&free(a)&&S.random()<.14&&f.shops.some(s=>s.food&&s.wait.some(p=>!p.owner))&&go(a,pick(a,'kiosk',45),'kiosk'))return true
  return false}
 // ───── 손으로 하는 것들
 const near=(m,st)=>({front:max(.02,hypot(st.rx-m.g.x,st.ry-m.g.z)-m.front),top:9})
 function* raise(a,h,d=.35){h.to(now(),d,{at:H.world(a,[h.side*.17,1.18,.30]),...soft});yield d}
 function* tap(a,h,m,L,rest=.35){for(const [u,hh] of L){const p=m.P(u,m.front+.010,hh),q=m.P(u,m.front+.09,hh+.02);h.to(now(),.34,{at:q,...press,tag:'화면'});yield .36;h.to(now(),.13,{at:p,...press,tag:'화면'});yield .17;api.touched=(api.touched||0)+1;m.lit=now();h.to(now(),.13,{at:q,...press});yield .15+S.random()*rest}}
 function* lower(h,d=.5){h.to(now(),d);yield d+.02}
 function* card(a,h,m,u,v,hh){// 카드를 꺼내 대고 도로 넣음
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.98,.10]),dir:[0,-.7,.7],grip:.8});yield .42;const c=moving.add('M03_card',{r:.2});c.hold={h,a,pin:.034,yaw:0,pitch:-.35,up:.022};h.to(now(),.5,{at:m.P(u,v+.03,hh),dir:[0,-.2,.98],grip:.8,tag:'카드'});yield .52+.9
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.98,.10]),dir:[0,-.7,.7],grip:.8});yield .42;moving.drop(c)}
 function* slip(a,h,m,u,v,hh,yaw){// 종이가 나와 집어 넣음
  const s=T.take('slips','slip','slot:'+m.g.id),p=m.P(u,v,hh),q=moving.add('M02_slip',{x:p[0],y:p[1]+.05,z:p[2],yaw,pitch:.25,size:[1,.05,1],r:.2});q.grow={t:now(),d:.7,y:p[1]+.05,to:p[1]-.03};yield .75;q.grow=null;q.size=null
  h.to(now(),.42,{at:[p[0],p[1]-.10,p[2]],dir:[0,-.35,.94],grip:.85,tag:'종이'});yield .44;q.hold={h,a,pin:.045,yaw:0,pitch:-.45,up:.065};T.move(s,'slot:'+m.g.id,'hand:'+a.id)
  h.to(now(),.5,{at:H.world(a,[h.side*.10,1.12,.32]),dir:[-h.side*.3,.35,.88],grip:.85});yield .5+1.1 // 들여다봄
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.95,.10]),dir:[0,-.8,.6],grip:.8});yield .42;moving.drop(q);T.move(s,'hand:'+a.id,'pocket:'+a.id)}
 const count=k=>api.use[k]=(api.use[k]||0)+1
 function leave(a,m){m.user=null;a.mach7=null;done(a)}
 // ① 주문 기계 → 번호표 → 음식 나오기를 기다리는 자리로(그 뒤는 푸드홀 그대로)
 function* kiosk(a,m){const h=hand(a,free(a)||-1);yield .35;yield* raise(a,h);yield* tap(a,h,m,[[-.14,1.30],[.14,1.12],[.15,.90],[.2,.86]].map(([u,q])=>[u,q]),.5)
  yield* card(a,h,m,.0,m.front+.02,.86);yield* slip(a,h,m,-.05,m.front+.05,.60,m.a);yield* lower(h);count('주문 기계');leave(a,m)
  const s=f.shops.filter(s=>s.food&&s.wait.some(p=>!p.owner)).sort((p,q)=>(p.fifo.length+p.waiting.length)-(q.fifo.length+q.waiting.length)+S.random()*2-1)[0]
  if(!s){S.decide(a,'look');return}const w=s.wait.find(p=>!p.owner);a.s=s;a.chain=7;a.ate=true;a.hasBag=false;S.book(a,w);S.go(a,'findBell',w)}
 // ② 주차 정산기: 차 번호 네 자리 → 카드 → 영수증
 function* pay(a,m){const h=hand(a,free(a)||-1);yield .35;yield* raise(a,h);yield* tap(a,h,m,[0,1,2,3].map(()=>[.107+(~~(S.random()*3))*.036,1.355+~~(S.random()*3)*.045]),.15);yield* tap(a,h,m,[[-.06,1.31]],.3)
  yield* card(a,h,m,-.12,.06,1.06);yield* slip(a,h,m,0,.05,.83,m.a);yield* lower(h);a.paid7=true;count('정산기');leave(a,m);S.decide(a,'look')}
 // ③ 보관함: 기계에서 칸을 고르고 → 그 칸 문이 열림 → 넣고 닫음 / 찾을 때는 거꾸로
 function* lockpay(a,m,k){const h=hand(a,free(a)||1);yield .35;yield* raise(a,h);yield* tap(a,h,m,k==='keep'?[[-.08,1.32],[.08,1.20],[0,1.12]]:[[-.09,1.30],[0,1.22],[.09,1.30],[0,1.12]],.3)
  if(k==='keep')yield* card(a,h,m,-.08,m.front+.01,.95);yield* lower(h,.4);leave(a,m)
  if(k==='keep'){const L=lockers.filter(c=>!c.own&&!lockers.some(d=>d!==c&&d.g===c.g&&d.busy)&&(c.j===1||a.stature>1.02)),c=L[~~(S.random()*L.length)];if(!c){S.decide(a,'look');return}c.own=a;a.lock7={c,q:null}}
  const c=a.lock7.c;c.busy=a;S.go(a,'xLock',[...c.st]);a.job7=k}
 const cellAt=(c,u,v,h)=>c.P(c.x+u,c.face+v,c.z+h)
 function* cell(a,k){const c=a.lock7.c,q=k==='keep'?a.carry6?.find(q=>q.how==='hand'&&!q.thing):null,bs=k==='keep'?(q?.side||-1):-1,h=hand(a,-bs);say(a,'xLock');yield .35
  // 열린 자리는 검은 안쪽, 문짝은 왼쪽 경첩으로 돌아 열림
  const w=c.wd,H1=c.hd,yaw=c.a,hin=cellAt(c,-w/2,.006,0),dark=moving.add('M07_slab',{size:[w-.012,H1-.012,.004],yaw,tint:[.012,.014,.018,1],show:false}),door=moving.add('M07_slab',{size:[w,H1,.018],yaw,tint:[.40,.485,.52,1],show:false}),pad=moving.add('M07_slab',{size:[.061,.115,.03],yaw,tint:[.03,.05,.12,1],show:false})
  const D={dark,door,pad,c,t:now(),from:0,to:0,d:.5,hin,w,yaw};;[dark.x,dark.y,dark.z]=cellAt(c,-w/2+.006,.004,.006);c.door=D;const edge=(ang,pull=.045)=>{const u=-w/2+(w*.86)*cos(ang),v=.02+pull+(w*.86)*sin(ang);return cellAt(c,u,v,.32)}
  h.to(now(),.5,{at:edge(0,.03),dir:[0,-.1,1],grip:.7,tag:'보관함 문'});yield .5;dark.show=door.show=pad.show=true;D.t=now();D.from=0;D.to=1.75;D.d=.75;for(let i=1;i<=3;i++){h.to(now(),.25,{at:edge(1.75*i/3*.72),dir:[-.1*h.side,-.1,.99],grip:.7});yield .25}
  h.to(now(),.35);yield .3
  if(k==='keep'&&q){const g=hand2(a,bs),low=X.bagLow(q.kind),mid=cellAt(c,0,.17,low+.06),deep=cellAt(c,0,-.30,low+.03);g.to(now(),.6,{pin:.049,at:mid,dir:[0,-.3,.95],grip:.95,tag:'보관함'});yield .62
   a.carry6=a.carry6.filter(v=>v!==q);const b=moving.add(q.kind,{x:mid[0],y:mid[1],z:mid[2],yaw,tint:q.tint,r:.6});b.slide={t:now(),d:.55,from:mid,to:deep};g.to(now(),.5,{pin:.049,at:cellAt(c,0,-.02,low+.05),dir:[0,-.3,.95],grip:.95});yield .56;moving.drop(b);a.lock7.q=q;count('보관함에 맡김');g.to(now(),.45);yield .45;a.hand8=null}
  else if(a.lock7.q){const q2=a.lock7.q,s=free(a)||-1,g=hand2(a,s),low=X.bagLow(q2.kind),mid=cellAt(c,0,.17,low+.06),deep=cellAt(c,0,-.30,low+.03);g.to(now(),.55,{pin:.049,at:cellAt(c,0,-.02,low+.05),dir:[0,-.3,.95],grip:.95,tag:'보관함'});yield .57
   const b=moving.add(q2.kind,{x:deep[0],y:deep[1],z:deep[2],yaw,tint:q2.tint,r:.6});b.slide={t:now(),d:.5,from:deep,to:mid};g.to(now(),.5,{pin:.049,at:mid,dir:[0,-.3,.95],grip:.95});yield .52;moving.drop(b);a.carry6=(a.carry6||[]).concat({...q2,side:s});g.to(now(),.5);yield .5;a.hand8=null;count('보관함에서 찾음')}
  const h2=hand2(a,-bs);h2.to(now(),.45,{at:edge(1.2),dir:[0,-.1,1],grip:.4});yield .45;D.t=now();D.from=1.75;D.to=0;D.d=.6;for(let i=1;i<=3;i++){h2.to(now(),.2,{at:edge(1.26*(1-i/3),.03),dir:[0,-.1,1],grip:.3});yield .2}
  yield .05;h2.to(now(),.4);yield .15;c.door=null;for(const v of [dark,door,pad])moving.drop(v);yield .25;c.busy=null;if(k!=='keep'){c.own=null;a.lock7=null}else if(!a.lock7.q){c.own=null;a.lock7=null}
  done(a);S.decide(a,'look')}
 function hand2(a,s){return a.hand8=a.hand8&&a.hand8.side===s?a.hand8:H.make(a,s)}
 // 컵을 옆에서 감싸 쥠: 컵 가운데가 p 에 오게. 컵은 손 방향을 따라 같이 옮겨 다님(store6 의 hold.cup 과 같은 셈)
 const CUP={back:.055,side:.044}
 function cupHold(a,s,p,d,tag){const l=hypot(d[0],d[2])||1,n=[-s*d[2]/l*CUP.side,s*d[0]/l*CUP.side],c=cos(a.ra),q=sin(a.ra);return {pin:CUP.back,at:[p[0]-(c*n[0]+q*n[1]),p[1],p[2]-(c*n[1]-q*n[0])],dir:d,grip:.55,tag}}
 // ④ 물: 컵을 하나 집어 받고, 두 모금 마신 뒤 들고 감(다 마시면 분리수거로)
 function* water(a,m){const s=!sideTaken(a,-1)?-1:1,h=hand(a,s);yield .35;const c0=m.P(-.235,.21,1.058),T0=T.take('cups','cup','hand:'+a.id),D0=[-s*.25,-.05,.97],cupTo=(p,d=D0,tag='컵')=>cupHold(a,s,p,d,tag)
  yield* raise(a,h);h.to(now(),.45,cupTo(c0));yield .47;const o6=moving.add('M04_cup',{x:c0[0],y:c0[1],z:c0[2],yaw:a.ra,r:.2});o6.hold={h,a,cup:1}
  const tap0=m.P(-.63,.345,1.02);h.to(now(),.3,cupTo([c0[0],c0[1]+.12,c0[2]]));yield .3;h.to(now(),.5,cupTo(tap0,D0,'물 꼭지'));yield .55
  const w=m.P(-.63,.345,1.115),wj=moving.add('M09_water',{x:w[0],y:w[1],z:w[2],size:[1,.085,1],r:.2});yield 1.7;moving.drop(wj)
  for(let i=0;i<2;i++){h.to(now(),.6,cupTo(H.world(a,[0,1.478,.168]),[-s*.72,.42,.55],'마심'));o6.drink=now();yield .6+.7;h.to(now(),.45,cupTo(H.world(a,[s*.12,1.12,.34])));yield .7}
  moving.drop(o6);a.carry6=(a.carry6||[]).concat({kind:'M04_cup',how:'cup',side:s,cup7:T0});h.to(now(),.25,{at:H.world(a,[s*.165,1.085,.375]),dir:[-s*.24,.10,.96],grip:.5});yield .3;a.hand8=null;a.reach6=null;count('물');leave(a,m);S.decide(a,'look')}
 // ⑤ 분리수거: 든 컵을 구멍 위에서 놓음
 function* bin(a,m){const q=a.carry6?.find(q=>q.how==='cup');yield .35;if(!q){leave(a,m);S.decide(a,'look');return}const s=q.side,h=a.hand8=H.make(a,s,{p:[s*.165,1.085,.375],d:H.K.unit([-s*.24,.10,.96]),g:.5})
  const hole=m.P(.30,.0,1.16),o6=moving.add(q.kind,{yaw:a.ra,r:.2});o6.hold={h,a,cup:1};a.carry6=a.carry6.filter(v=>v!==q);h.to(now(),.7,cupHold(a,s,hole,[-s*.24,-.05,.96],'분리수거'))
  yield .74;o6.hold=null;o6.fall={t:now(),y:o6.y};if(q.cup7)T.move(q.cup7,'hand:'+a.id,'bin:'+m.g.id);else T.shift('컵','버린 컵');h.to(now(),.5);yield .5;moving.drop(o6);yield .05;m.n=(m.n||0)+1;count('분리수거');leave(a,m);S.decide(a,'look')}
 const JOB={kiosk,pay,water,bin}
 api.arrive=(a,k)=>{if(k==='xMach'){const m=a.mach7;say(a,'xMach');a.a=m.st[2];run(a,m.type==='lockpay'?lockpay(a,m,a.job7):JOB[m.type](a,m));return true}if(k==='xLock'){run(a,cell(a,a.job7));return true}return false}
 api.retry=(a,k)=>{if(k==='xMach'){if(a.mach7)a.mach7.user=null;a.mach7=null;S.walk(a);return true}if(k==='xLock'){S.go(a,'xLock',a.goal);return true}return false}
 api.clear=a=>{if(a.mach7)a.mach7.user=null;a.mach7=null;for(const q of a.carry6||[])if(q.cup7){T.put(q.cup7,'hand:'+a.id,'out');q.cup7=null}for(const v of [...T.items.values()])if(v.where==='pocket:'+a.id)T.put(v,v.where,'out')}
 // 움직이는 조각들
 const ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
 api.frame=t=>{
  for(const c of lockers){const D=c.door;if(!D)continue;const ang=D.from+(D.to-D.from)*ez((t-D.t)/D.d),y=D.yaw-ang;D.door.yaw=y;[D.door.x,D.door.y,D.door.z]=D.hin;D.pad.yaw=y;const e=D.w*.72;D.pad.x=D.hin[0]+cos(y)*e;D.pad.z=D.hin[2]-sin(y)*e;D.pad.y=D.hin[1]+.196}
  for(const q of moving.all){
   if(q.slide){const u=ez((t-q.slide.t)/q.slide.d);[q.x,q.y,q.z]=q.slide.from.map((v,i)=>v+(q.slide.to[i]-v)*u)}
   if(q.fall){const u=t-q.fall.t;q.y=q.fall.y-4.9*u*u;if(q.y<G+.6)q.show=false}
   if(q.grow){const u=ez((t-q.grow.t)/q.grow.d);q.size=[1,.05+.95*u,1];q.y=q.grow.y+(q.grow.to-q.grow.y)*u}
   if(q.drink!=null){const u=t-q.drink;q.pitch=u>.45&&u<1.35?-.75*Math.sin(PI*(u-.45)/.9):0}}}
 T.stock('slips',9999);T.stock('cups',9999);T.stock('컵',9999)
 api.list=M;api.lockers=lockers
 return api
}
if(typeof module!=='undefined')module.exports={createMachines6}
