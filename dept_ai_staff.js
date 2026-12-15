// 직원(dept_ai_staff.js) — 2026-12-15 본계정(dept:ai, 16차 회의 안 A '직원 먼저'). 새 파일.
// 지금 하는 것: W1 '숫자로 하루' — 직원 명단(근무 자리 표 W0에서) + 하루 근무표 + 몸 없이 24시간 돌림(걷는 시간·화물 EV 줄·탈의실·직원 식당).
//  손님 엔진(dept_ai_bldg.js)과 같은 시계(초)를 씀. 3D(W2 밤·W3 출근)는 이 근무표를 그대로 받아 몸을 붙임(엔진 2개 금지 — 같은 사람 표에 role만 더함).
// 명단(W0 매장 59곳 기준 — 회의 '약 210'은 매장 70곳 가정): 판매 59×2(오픈 A·마감 B) + 계산·안내 6 + 식당·카페 12 + 직원식당 조리 4 + 영화관 4 + 미화 8 + 보안·방재 8 + 주차·발렛 6 + 시설 2 + 하역 4 + 사무 5.
// 길: 걸어오는 사람 = 맵 끝 → 1F 직원 출입구(1F-02) / 차 = 맵 끝 → B1 직원 주차장. 위아래 = 화물 EV(W2 서·E2 동, B2~15F). 앞쪽 직원 탈의·식당 = 14F, 후방(미화·보안·시설·하역·식품관) = B1.
// 시간: 하루 0~86400 s. 영업 10:30~20:00 [흔한 시간 가정]. 밤 근무(보안·미화·시설 당직)는 0시에 이미 안에 있음(어제 출근 — 장부 '처음 안' 으로 셈).
(function(G){'use strict';
const H_=h=>Math.round(h*3600);const hm=s=>{const h=Math.floor(s/3600)%24,m=Math.floor(s%3600/60);return(h<10?'0':'')+h+':'+(m<10?'0':'')+m};
const OPEN=H_(10.5),CLOSE=H_(20);
// ---- 명단 ----
function roster(W0,opt){opt=opt||{};let S_=(opt.seed||1)*2654435761%2147483647||7;const rnd=()=>(S_=S_*48271%2147483647)/2147483647;const U=(a,b)=>a+rnd()*(b-a);
 const P=W0.postsList.filter(p=>p.evs.length||p.f==='1F');/* 갇힌 자리(평면 문제)는 명단에서 뺌 — 보고에 따로 적음 */const R=[];let id=0;
 const add=(o)=>{o.id=id++;o.car=rnd()<(o.carP!=null?o.carP:.3);R.push(o);return o};
 // 판매: 매장마다 A(오픈)·B(마감). A 점심 = 매장 순번 %3 → 11:40·12:30·13:20, A 휴게 15:00~17:00 사이 15분, B 저녁 17:00·17:45, B는 11:20 전 도착
 P.forEach((p,i)=>{const L3=[H_(11+40/60),H_(12.5),H_(13+20/60)][i%3];
  add({role:'판매A',grp:'front',post:p,arr:U(H_(9),H_(9+50/60)),leave:H_(19)+U(0,900)/* 19:00~19:15 나눠 퇴근 */,meals:[[L3+U(0,240),40*60,'14F식당'],[H_(15)+(i%6)*15*60,15*60,'14F휴게']/* 15:00~16:30 — B 저녁(17:00~) 전에 돌아옴 */]});
  add({role:'판매B',grp:'front',post:p,arr:U(H_(10+40/60),H_(11+15/60)),leave:H_(20+40/60)+U(0,600),meals:[[[H_(16+50/60),H_(17.5),H_(18+10/60)][i%3]+U(0,240)/* 한꺼번에 몰리지 않게 0~4분 */,40*60,'14F식당']]/* 저녁 3번에 나눠 — 18:50까지 돌아와 A 퇴근(19:00) 전 */})});
 const fixed=(role,grp,f,x,z,n,a0,a1,l0,meal,carP)=>{for(let k=0;k<n;k++)add({role,grp,post:{f,x:x+k*1.2,z,room:role},arr:U(a0,a1),leave:l0+U(0,300),meals:meal?[[meal+k*40*60%(3*40*60),40*60,grp==='front'?'14F식당':'B1식당']]:[],carP})};
 fixed('계산·안내','front','B1',311,-40,2,H_(9.4),H_(9.7),H_(19.5),H_(11.7));fixed('계산·안내','front','1F',297,8,2,H_(9.4),H_(9.7),H_(19.5),H_(12.5));fixed('계산·안내','front','2F',300,-30,1,H_(9.4),H_(9.7),H_(19.5),H_(13.3));fixed('계산·안내','front','13F',300,-30,1,H_(9.4),H_(9.7),H_(19.5),H_(13.3));
 fixed('식당·카페','back','B1',330,-30,4,H_(8.5),H_(9),H_(20.5),H_(14.5));fixed('식당·카페','front','7F',300,-20,4,H_(9),H_(9.5),H_(20.5),H_(15));fixed('식당·카페','front','16F',300,-20,2,H_(10),H_(10.3),H_(21),H_(15.5));fixed('식당·카페','front','17F',300,-20,2,H_(10),H_(10.3),H_(21),H_(15.5));
 fixed('직원식당 조리','front','14F',300,-53.8,2,H_(8),H_(8.3),H_(17.5),0);fixed('직원식당 조리','back','B1',344,33,2,H_(8),H_(8.3),H_(17.5),0);
 fixed('영화관','front','11F',300,-30,2,H_(9.6),H_(9.9),H_(21),H_(15));fixed('영화관','front','1F',300,5,1,H_(9.6),H_(9.9),H_(21),H_(15.5));fixed('영화관','front','12F',300,-30,1,H_(9.6),H_(9.9),H_(21),H_(16));
 // 미화: 새벽 3(05:20~14:20) · 낮 3(10:00~19:00) · 밤 2(21:00~06:00, 0시에 안에 있음) — 숫자 하루에선 담당 층 '고리'를 자리로 셈
 for(let k=0;k<3;k++)add({role:'미화 새벽',grp:'back',post:{f:['B1','1F','2F'][k],x:300,z:0,room:'청소 고리'},arr:U(H_(5+15/60),H_(5+25/60)),leave:H_(14+20/60)+U(0,300),meals:[[H_(10.5),40*60,'B1식당']],carP:.1});
 for(let k=0;k<3;k++)add({role:'미화 낮',grp:'back',post:{f:['3F','6F','9F'][k],x:300,z:0,room:'청소 고리'},arr:U(H_(9.75),H_(9.95)),leave:H_(19)+U(0,300),meals:[[H_(13.5),40*60,'B1식당']],carP:.1});
 for(let k=0;k<2;k++)add({role:'미화 밤',grp:'back',post:{f:['1F','B1'][k],x:300,z:0,room:'청소 고리'},arr:H_(21)+U(-300,0),leave:H_(6)+U(0,300),night:1,meals:[[H_(2),40*60,'B1휴게']],carP:.1});
 // 보안·방재: 낮 4(07:30~19:40) · 밤 4(19:30~07:40) — 방재실 1F-02·B2-25 각 1, 출입 통제 1F-02 1(낮)·순찰(낮 1·밤 2). 교대 겹침 10분
 const sec=(night,job,f,room,x,z)=>add({role:'보안·방재',job,grp:'back',post:{f,x,z,room},arr:night?H_(19)+U(0,600):H_(7)+U(0,600),/* 07:00~07:10·19:00~19:10 도착 → 교대(07:40·19:40) 전에 자리 — 방재실 빈 시간 0 */leave:night?H_(7+40/60)+U(0,300):H_(19+40/60)+U(0,300),night,meals:job==='방재'?[]:[[night?H_(1):H_(12),40*60,'B1식당']],carP:.4});
 sec(0,'방재','1F','방재센터·보안실·직원 출입구',268.2,-46.7);sec(0,'방재','B2','방재실·주차 관제실',274.7,18);sec(0,'출입 통제','1F','방재센터·보안실·직원 출입구',268.2,-47.9);sec(0,'순찰','1F','순찰',300,0);
 sec(1,'방재','1F','방재센터·보안실·직원 출입구',268.2,-46.7);sec(1,'방재','B2','방재실·주차 관제실',274.7,18);sec(1,'순찰','1F','순찰',268.2,-48.2);sec(1,'순찰','B1','순찰',300,-71);/* 밤 순찰 출발점 = night() PATROLP */
 for(let k=0;k<4;k++)add({role:'주차 안내',grp:'back',post:{f:'B2',x:300+k*1.5,z:-60,room:'주차 램프'},arr:U(H_(9.3),H_(9.6)),leave:H_(20.5)+U(0,300),meals:[[H_(12)+k*40*60,40*60,'B1식당']],stairs:1});
 for(let k=0;k<2;k++)add({role:'발렛',grp:'back',post:{f:'B2',x:316+k*1.5,z:-18,room:'발렛 라운지'},arr:U(H_(9.3),H_(9.6)),leave:H_(20.5)+U(0,300),meals:[[H_(14)+k*40*60,40*60,'B1식당']],stairs:1});
 add({role:'시설',grp:'back',post:{f:'B2',x:256,z:-2,room:'전기실'},arr:U(H_(8.3),H_(8.5)),leave:H_(17.5)+U(0,300),meals:[[H_(12),40*60,'B1식당']]});
 add({role:'시설 당직',grp:'back',post:{f:'B2',x:274,z:44,room:'비상 발전기실'},arr:H_(17+20/60),leave:H_(8+40/60)+U(0,300),night:1,meals:[[H_(22),40*60,'B1식당']]});
 for(let k=0;k<4;k++)add({role:'하역',grp:'back',post:{f:'B1',x:299+k*1.5,z:-71,room:'검수장'}/* 사람마다 1.5 m 떨어진 자리(같은 자리면 뒤 사람이 영영 못 닿음) */,arr:U(H_(6.4),H_(6.6)),leave:H_(15.5)+U(0,300),meals:[[H_(11.5)+k%2*40*60,40*60,'B1식당']],dock:1});
 for(let k=0;k<5;k++)add({role:'사무',grp:'front',post:{f:'15F',x:290+k*3,z:-30,room:'사무'},arr:U(H_(8.3),H_(8.6)),leave:H_(18)+U(0,600),meals:[[H_(12)+(k%2)*40*60,40*60,'14F식당']]});
 return R}
// ---- 숫자 하루 ----
// 층 번호(EV 시간용): B5..B1 = −5..−1, 1F = 0 … 17F = 16
const FN=f=>f[0]==='B'?-(+f.slice(1)):(+f.replace('F',''))-1;
function day(W0,opt){opt=opt||{};const seed=opt.seed||1;let S_=seed*7919%2147483647||3;const rnd=()=>(S_=S_*48271%2147483647)/2147483647;
 const R=roster(W0,{seed});const N=R.length;const DT=opt.dt||5;const CAP=opt.cap||24/* 승강로 3.95×2.6 m → 24인승(검사기 evCap 표) */,EV_START=2,EV_FLOOR=1.5,EV_DOOR=4,BOARD=1.0,WALKV=1.2*0/1+1.2,TORT=1.4;
 const evm=W0.evm,rooms=W0.rooms;const evPos=(f,side)=>{const L=(evm[f]||[]).filter(e=>/화물 EV|비상용 EV/.test(e.id)&&!/하역/.test(e.id));const e=L.find(e=>e.id.startsWith(side+'.'))||L[0];return e?[e.x,e.z]:[300,-45]};
 const ROOMP={'14F식당':['14F',300,-53.8],'14F휴게':['14F',267.8,-46.3],'14F탈의':['14F',300,-34.3],'B1식당':['B1',344.1,33.2],'B1휴게':['B1',358.8,-15.6],'B1탈의':['B1',361,-28.4]};
 const seats=Math.floor(((rooms['14F']||[]).find(r=>/직원 식당/.test(r.n))||{area:158}).area/1.5);
 const walkT=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*TORT/WALKV;
 // 사람 상태
 const ST={OUT:0,WALK:1,QUEUE:2,RIDE:3,STAY:4};const S=new Uint8Array(N),F=new Array(N).fill(null),XZ=new Array(N),T1=new Float64Array(N),PLAN=new Array(N),PI=new Int16Array(N),WHERE=new Array(N).fill('');
 // 할 일 줄 만들기: [곳(층,x,z,이름), 시작 시각, 끝 시각]
 for(let i=0;i<N;i++){const o=R[i];const lock=o.grp==='front'?'14F탈의':'B1탈의';const L=[];const P_=[o.post.f,o.post.x,o.post.z,o.post.room];
  const meals=(o.meals||[]).slice().sort((a,b)=>a[0]-b[0]);
  if(o.night){/* 0시에 안에 있음: 자리 → (밤 식사) → 퇴근 시각에 탈의 → 나감 / 저녁에 다시 출근 */const ml=meals.filter(m=>m[0]<o.leave);L.push({p:P_,until:ml.length?ml[0][0]:o.leave});for(const m of ml){L.push({p:ROOMP[m[2]],until:m[0]+m[1]});L.push({p:P_,until:o.leave})}L.push({p:ROOMP[lock],until:-600/* 탈의 10분 */});L.push({p:'OUT'});L.push({p:'IN',at:o.arr});L.push({p:ROOMP[lock],until:-600});const ml2=meals.filter(m=>m[0]>o.arr);L.push({p:P_,until:ml2.length?ml2[0][0]:86400*2});for(const m of ml2){L.push({p:ROOMP[m[2]],until:m[0]+m[1]});L.push({p:P_,until:86400*2})}S[i]=ST.STAY;F[i]=P_[0];XZ[i]=[P_[1],P_[2]];WHERE[i]=P_[3];T1[i]=L[0].until;PLAN[i]=L;PI[i]=0;continue}
  L.push({p:'IN',at:o.arr});L.push({p:ROOMP[lock],until:-600});let cur=0;for(const m of meals){L.push({p:P_,until:m[0]});L.push({p:ROOMP[m[2]],until:m[0]+m[1]})}L.push({p:P_,until:o.leave});L.push({p:ROOMP[lock],until:-600});L.push({p:'OUT'});
  S[i]=ST.OUT;PLAN[i]=L;PI[i]=0}
 // 화물 EV 2대(서 W2·동 E2)
 /* 직원이 몰리는 때는 비상용 EV A·B도 직원 카드로 씀(회의: 화물 EV 대기 3분 넘으면 — 넘어서 씀) */const RUSH=t=>t>=H_(6+50/60)&&t<H_(10+20/60)||t>=H_(11+20/60)&&t<H_(14+10/60)||t>=H_(14+50/60)&&t<H_(21+10/60);/* 출퇴근·점심·휴게·저녁·교대 때 */
 const CARS=[{side:'W2',w:1,at:0,st:0,t:0,dir:0,ride:[]},{side:'E2',w:0,at:0,st:0,t:0,dir:0,ride:[]},{side:'A',w:1,rush:1,at:0,st:0,t:0,dir:0,ride:[]},{side:'B',w:0,rush:1,at:0,st:0,t:0,dir:0,ride:[]}];const Q=CARS.map(()=>new Map());/* 층 → 기다리는 사람 줄 */
 const WAITS=[];const qPush=(ci,f,i,dest)=>{const k=FN(f);if(!Q[ci].has(k))Q[ci].set(k,[]);Q[ci].get(k).push([i,dest,0])};
 const sideOf=(x,t,f)=>{const w=x<300?1:0;let best=-1,bl=1e9;for(let ci=0;ci<CARS.length;ci++){const c=CARS[ci];if(c.w!==w||(c.rush&&!RUSH(t)))continue;const q=Q[ci].get(FN(f));const l=(q?q.length:0)+c.ride.length*.3+Math.abs(c.at-FN(f))*.2;if(l<bl){bl=l;best=ci}}return best};
 // 하역 대차: 07:00~10:30 15분마다 한 대가 4분 동안 대차 운반(사람 못 태움)
 const cartAt=t=>t>=H_(7)&&t<H_(10.5)&&((t-H_(7))%(15*60))<240?Math.floor((t-H_(7))/(15*60))%2:-1;
 const stat={inMax:0,evWaitMax:0,evWaits:[],emptyShopSec:0,emptyFirst:null,fireEmpty:0,fireFirst:null,canteenMax:0,seats,ledgerBad:0,ledgerFirst:null,spawnBad:0,walkMax:0,carBlocked:0,trips:0,lunchSame:0};
 let ent=0,lef=0;const INIT=(()=>{let n=0;for(let i=0;i<N;i++)if(S[i]!==ST.OUT)n++;return n})();ent=INIT;/* 0시에 안에 있던 사람 = 어제 출근 */
 const startMove=(i,t,from,to)=>{/* from·to = [층,x,z] — 같은 층이면 걷기, 아니면 EV(계단 쓰는 사람은 걷기+층당 25 s) */const o=R[i];
  if(from[0]===to[0]){S[i]=ST.WALK;T1[i]=t+walkT([from[1],from[2]],[to[1],to[2]]);XZ[i]=[to[1],to[2]];F[i]=to[0];return}
  if(o.stairs){S[i]=ST.WALK;T1[i]=t+60+Math.abs(FN(from[0])-FN(to[0]))*25;F[i]=to[0];XZ[i]=[to[1],to[2]];return}
  let ci=sideOf(from[1],t,from[0]);if(cartAt(t)===ci){const sib=CARS.findIndex((d,j)=>j!==ci&&d.w===CARS[ci].w&&(!d.rush||RUSH(t)));if(sib>=0)ci=sib}const ev=evPos(from[0],CARS[ci].side);S[i]=ST.WALK;T1[i]=t+walkT([from[1],from[2]],ev);o._mv={ci,from,to,phase:0};F[i]=from[0]};
 const LED=[];const SHOPS=new Map();for(let i=0;i<N;i++){const o=R[i];if(o.role==='판매A'||o.role==='판매B'){const k=o.post.f+'|'+o.post.room;if(!SHOPS.has(k))SHOPS.set(k,[]);SHOPS.get(k).push(i)}}
 const CNT=new Int32Array(1440);
 for(let t=0;t<86400;t+=DT){
  // 사람
  for(let i=0;i<N;i++){const o=R[i],L=PLAN[i];
   if(S[i]===ST.OUT){const a=L[PI[i]];if(a&&a.p==='IN'&&t>=a.at){/* 맵 끝에서 걸어(차로) 들어옴 */ent++;PI[i]++;const door=o.car?['B1',300,-90]:['1F',267.1,-51.1];/* 차 = B1 직원 주차장(램프 끝), 걸어서 = 1F-02 */S[i]=ST.WALK;T1[i]=t+(o.car?90:120);F[i]=door[0];XZ[i]=[door[1],door[2]];WHERE[i]='들어옴';o._door=door;o._enter=1}continue}
   if(S[i]===ST.WALK&&t>=T1[i]&&o._enter){/* 출입구 안 → 첫 할 일(탈의실)로 */o._enter=0;startMove(i,t,o._door,L[PI[i]].p);continue}
   if(S[i]===ST.WALK&&t>=T1[i]){const mv=o._mv;if(mv&&mv.phase===0){/* EV 홀 도착 → 줄 */S[i]=ST.QUEUE;mv.q0=t;qPush(mv.ci,mv.from[0],i,mv.to);continue}if(mv&&mv.phase===2){o._mv=null}/* 도착 */S[i]=ST.STAY;const a=L[PI[i]];T1[i]=a&&a.until!=null?(a.until<0?t-a.until:a.until):1e9;WHERE[i]=a&&a.p&&a.p[3]?a.p[3]:WHERE[i];continue}
   if(S[i]===ST.STAY&&t>=T1[i]){/* 다음 할 일 */const cur=L[PI[i]];PI[i]++;const nx=L[PI[i]];const here=cur.p;
    if(!nx){S[i]=ST.STAY;T1[i]=1e9;continue}
    if(nx.p==='OUT'){/* 나감: 지금 자리 → 1F-02(또는 B1 주차장) → 맵 끝 */const door=o.car?['B1',300,-90]:['1F',267.1,-51.1];if(here[0]===door[0]){S[i]=ST.WALK;T1[i]=t+walkT([here[1],here[2]],[door[1],door[2]]);o._exit=1;XZ[i]=[door[1],door[2]]}else{startMove(i,t,here,door);o._exit=1}continue}
    if(nx.p==='IN'){S[i]=ST.OUT;continue}
    startMove(i,t,here,nx.p);continue}
   if(o._exit&&S[i]===ST.STAY&&!L[PI[i]]){}
  }
  // 나감 처리: 출구 도착한 사람(나감 할 일 차례)
  for(let i=0;i<N;i++){const o=R[i];if(!o._exit||S[i]!==ST.STAY)continue;const L=PLAN[i];if(L[PI[i]]&&L[PI[i]].p==='OUT'){/* 출입구 → 맵 끝(맵 끝까지 걷는 시간은 장부상 밖) */S[i]=ST.OUT;lef++;o._exit=0;PI[i]++;WHERE[i]='나감'}}
  // EV 줄 고르기 다시: 60 s 넘게 기다리는데 같은 쪽 다른 카가 비어 있으면 그리로(카 하나가 멀리 돌고 있을 때)
  if(t%15===0)for(let ci=0;ci<CARS.length;ci++){for(const [k,v] of Q[ci]){if(!v.length)continue;const old=v.filter(e=>t-R[e[0]]._mv.q0>60);if(!old.length)continue;const sib=CARS.findIndex((d,j)=>j!==ci&&d.w===CARS[ci].w&&(!d.rush||RUSH(t))&&cartAt(t)!==j&&!d.ride.length&&![...Q[j].values()].some(q=>q.length));if(sib<0)continue;if(!Q[sib].has(k))Q[sib].set(k,[]);for(const e of old){Q[sib].get(k).push(e);R[e[0]]._mv.ci=sib;v.splice(v.indexOf(e),1)}}}
  // EV
  for(let ci=0;ci<CARS.length;ci++){const c=CARS[ci];const cart=cartAt(t)===ci;if(cart){c.cartT=(c.cartT||0)+DT;/* 대차 운반 중: 기다리는 사람은 같은 쪽 비상용 EV 줄로 옮김 */const sib=CARS.findIndex((d,j)=>j!==ci&&d.w===c.w&&(!d.rush||RUSH(t)));if(sib>=0)for(const [k,v] of Q[ci]){if(!v.length)continue;if(!Q[sib].has(k))Q[sib].set(k,[]);for(const e of v){Q[sib].get(k).push(e);const mv=R[e[0]]._mv;if(mv)mv.ci=sib}v.length=0}}
   if(c.st===1&&t<c.t)continue;
   if(c.st===1){/* 문 열림 끝 → 다음 */c.st=0}
   // 내릴 사람
   const here=c.at;const out=c.ride.filter(r=>FN(r[1][0])===here);if(out.length){c.ride=c.ride.filter(r=>FN(r[1][0])!==here);for(const r of out){const i=r[0];const mv=R[i]._mv;const ev=evPos(r[1][0],c.side);S[i]=ST.WALK;T1[i]=t+EV_DOOR+walkT(ev,[r[1][1],r[1][2]]);F[i]=r[1][0];XZ[i]=[r[1][1],r[1][2]];if(mv)mv.phase=2}c.st=1;c.t=t+EV_DOOR+out.length*BOARD;stat.trips++}
   // 탈 사람(대차 운반 중엔 안 태움)
   const q=Q[ci].get(here);if(!cart&&q&&q.length&&c.ride.length<CAP){const n=Math.min(q.length,CAP-c.ride.length);const b=q.splice(0,n);for(const [i,dest] of b){const w=t-R[i]._mv.q0;stat.evWaits.push(w);if(w>stat.evWaitMax){stat.evWaitMax=w;stat.evWaitAt=hm(t)+' '+R[i].role}S[i]=ST.RIDE;c.ride.push([i,dest])}c.st=1;c.t=Math.max(c.t,t)+EV_DOOR+n*BOARD;continue}
   if(c.st===1)continue;
   // 갈 층: 같은 방향 가까운 곳(내릴 층·부르는 층), 없으면 반대
   const want=new Set(c.ride.map(r=>FN(r[1][0])));if(c.ride.length<CAP&&!cart)for(const [k,v] of Q[ci])if(v.length)want.add(k);want.delete(here);if(!want.size){c.dir=0;continue}
   if(!c.ride.length)c.dir=0;/* 빈 카는 방향 없이 가장 가까운 부름으로 */let best=null,bd=1e9;for(const k of want){const d=k-here;const pen=c.dir&&Math.sign(d)!==c.dir?100:0;if(Math.abs(d)+pen<bd){bd=Math.abs(d)+pen;best=k}}
   const fl=Math.abs(best-here);c.dir=Math.sign(best-here);/* 한 층씩 감(5 s 틱마다 EV_FLOOR 1.5 s/층 → 틱마다 최대 3층) */const can=Math.max(1,Math.floor(DT/EV_FLOOR));const step=Math.min(fl,can);c.at+=c.dir*step;if(c.at===best){c.st=1;c.t=t+EV_START}}
  // 장부·검사(1분마다)
  if(t%60===0){let inside=0,can=0;for(let i=0;i<N;i++)if(S[i]!==ST.OUT)inside++;CNT[t/60]=inside;if(inside>stat.inMax)stat.inMax=inside;
   if(ent-lef!==inside){stat.ledgerBad++;if(!stat.ledgerFirst)stat.ledgerFirst=`${hm(t)} 들어옴 ${ent} − 나감 ${lef} ≠ 안 ${inside}`}
   for(let i=0;i<N;i++)if(S[i]===ST.STAY&&WHERE[i]==='직원 식당')can++;
   let canteen=0;for(let i=0;i<N;i++){const L=PLAN[i];const a=L[PI[i]];if(S[i]===ST.STAY&&a&&a.p&&a.p[0]==='14F'&&a.p[1]===300&&a.p[2]===-53.8&&R[i].role!=='직원식당 조리')canteen++}if(canteen>stat.canteenMax)stat.canteenMax=canteen;
   LED.push([t,ent,lef,inside])}
  // 빈 매장(영업 중, 5 s마다): 매장 자리에 머무는 판매 직원 ≥ 1
  if(t>=OPEN&&t<CLOSE){for(const [k,L] of SHOPS){let ok=false;for(const i of L){const a=PLAN[i][PI[i]];if(S[i]===ST.STAY&&a&&a.p&&a.p[3]===R[i].post.room&&a.p[0]===R[i].post.f){ok=true;break}}if(!ok){stat.emptyShopSec+=DT;if(!stat.emptyFirst)stat.emptyFirst=`${hm(t)} ${k}`}}}
  // 방재실 사람(늘): 1F-02 또는 B2-25 자리에 '방재' 직무 보안이 머묾
  {let ok=false;for(let i=0;i<N;i++){const o=R[i];if(o.job!=='방재')continue;const a=PLAN[i][PI[i]];if(S[i]===ST.STAY&&a&&a.p&&/방재/.test(a.p[3]||'')){ok=true;break}}if(!ok){stat.fireEmpty+=DT;if(!stat.fireFirst)stat.fireFirst=hm(t)}}
 }
 stat.evWaits.sort((a,b)=>a-b);const pq=q=>stat.evWaits.length?stat.evWaits[Math.floor(stat.evWaits.length*q)]:0;
 return{R,N,stat:Object.assign(stat,{ev99:pq(.99),evMed:pq(.5),evN:stat.evWaits.length,evWaits:undefined,init:INIT,ent,lef}),CNT,LED,hm}}

// ---- W2 밤 빈 건물(3D, 같은 사람 엔진 dept_ai_bldg.js — 직원 모드) ----
// 직원 모드 층: 걷는 칸 = 직원 칸(손님 칸 포함), 출입구 = 바깥 문 전부(덩어리는 직원 덩어리로) — 직원은 exitOK로 1F 직원 출입구(1F-02)만 씀
// 좁은 지름길 빼기: 몸 중심 칸 폭 2칸(0.5 m — 실제 틈 약 1 m) 이하인 곳 중, 빼도 양쪽이 다른 길로 이어지는 곳만 뺌(둘이 마주 오면 서로 못 비켜 영영 멈추던 곳 — 14F 휴게실(서)↔화물 홀 문). 막다른 방으로 가는 유일한 문은 그대로
function pruneNarrow(fl,G){const W=fl.W,H=fl.H,N=W*H,M=new Uint8Array(G);const nar=new Uint8Array(N);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!M[k])continue;let a=i,b=i;while(a>0&&M[k-(i-a)-1])a--;while(b<W-1&&M[k+(b-i)+1])b++;let c=j,d=j;while(c>0&&M[(c-1)*W+i])c--;while(d<H-1&&M[(d+1)*W+i])d++;if(Math.min(b-a+1,d-c+1)<=2)nar[k]=1}
 const comp=new Int32Array(N).fill(-1);let nc=0;const st=[];for(let k=0;k<N;k++){if(!M[k]||nar[k]||comp[k]>=0)continue;comp[k]=nc;st.push(k);while(st.length){const c=st.pop();const i=c%W;for(const n of [i>0?c-1:-1,i<W-1?c+1:-1,c-W,c+W]){if(n<0||n>=N||!M[n]||nar[n]||comp[n]>=0)continue;comp[n]=nc;st.push(n)}}nc++}
 const seen=new Uint8Array(N);let cut=0;for(let k=0;k<N;k++){if(!nar[k]||seen[k])continue;const grp=[k],adj=new Set();seen[k]=1;for(let q=0;q<grp.length;q++){const c=grp[q],i=c%W;for(const n of [i>0?c-1:-1,i<W-1?c+1:-1,c-W,c+W]){if(n<0||n>=N||!M[n])continue;if(nar[n]){if(!seen[n]){seen[n]=1;grp.push(n)}}else adj.add(comp[n])}}
  if(adj.size!==1||grp.length>24)continue;/* 둘레 칸(좁지 않은 칸)이 서로 떨어진 두 무리 이상이어야 지름길(한 무리면 막다른 틈 — 계단 입 등, 그대로) */const bd=[];for(const c of grp){const i=c%W;for(const n of [i>0?c-1:-1,i<W-1?c+1:-1,c-W,c+W])if(n>=0&&n<N&&M[n]&&!nar[n])bd.push(n)}const bs=new Set(bd),lab=new Map();let nl=0;for(const b0 of bs){if(lab.has(b0))continue;const q=[b0];lab.set(b0,nl);while(q.length){const c=q.pop(),i=c%W;for(const dj of [-1,0,1])for(const di of [-1,0,1]){const n=c+dj*W+di;if((di||dj)&&bs.has(n)&&!lab.has(n)&&Math.abs((n%W)-i)<=1){lab.set(n,nl);q.push(n)}}}nl++}
  if(nl>=2){for(const c of grp)M[c]=0;cut+=grp.length}}/* 좁은 토막(24칸 = 1.5 ㎡ 이하)인데 양쪽이 같은 덩어리 = 지름길 → 뺌 */
 return M}
function staffFloor(fl){const o=Object.assign({},fl);o.cust=pruneNarrow(fl,fl.staff);o.LC=fl.LS;o.custC=fl.cust;/* 손님 칸(원래) */{const N=fl.W*fl.H,b=new Uint8Array(N);for(let k=0;k<N;k++)if(o.cust[k]&&!fl.cust[k]&&!(fl.isP&&fl.isP[k]))b[k]=1;o.back=b}/* 뒤쪽 칸 = 직원 칸 − 손님 칸(대차가 다니는 칸 — 사람마다 걷는 칸 1번) */const ex=[];
 for(const d of fl.navDoors||[]){if(d.skip)continue;const room=d.a==='outside'?d.b:d.b==='outside'?d.a:null;if(room==null)continue;const ax=d.dir||[1,0],nx=-ax[1],nz=ax[0];let best=-1;
  for(const s_ of [1,-1]){const k=fl.snap(d.p[0]+nx*s_*1.0,d.p[1]+nz*s_*1.0,fl.staff,.8);if(k<0)continue;const r=fl.reg[k];if(r>=0&&fl.REG[r].id===room){best=k;break}if(best<0)best=k}
  if(best>=0)ex.push({room,name:'',kind:d.kind,main:false,x:+fl.cx(best).toFixed(3),z:+fl.cz(best).toFixed(3),comp:fl.LS.id[best],door:d.p})}
 o.exits=ex;o.nodes=[];return o}
// 밤 근무: 방재 2(1F-02·B2-25 자리), 순찰 2(23·02·04시, 체크 점), 야간 미화 2(21:00 출근 → B1 탈의 → 1F·B1 고리, 02시 휴게, 06:00 퇴근), 시설 당직 1(B2 발전기실, 22·03시 B2 순회)
function night(BL,fls,E,opt){opt=opt||{};const names=opt.floors;const seed=opt.seed||1;let S_=seed*48271%2147483647||5;const rnd=()=>(S_=S_*48271%2147483647)/2147483647;
 const B=BL.create(fls,E,{floors:names,cap:24,seed,staff:true,noEsc:true/* 밤엔 에스컬 멈춤 — EV·계단 */,exitOK:(f,e)=>f==='1F'&&e.room==='1F-02'});const H=B.hook,P=B.P,FI=H.FI;
 const snapS=(f,x,z)=>{const fl=fls[f];const k=fl.snap(x,z,fl.cust,3);return k<0?null:[fl.cx(k),fl.cz(k)]};
 // 체크 점: 층마다 화물·비상용 EV 입(서·동 하나씩, 16·17F는 비상용 A·B) — 직원 덩어리 큰 곳만
 const CP=[];for(const f of names){const fl=fls[f];const big=(()=>{let b=0;for(let c=1;c<fl.LS.sz.length;c++)if(fl.LS.sz[c]>fl.LS.sz[b])b=c;return b})();const seen=new Set();
  for(const m of fl.mouths){if(m.k!=='ev'||!m.ok||!/화물 EV|비상용 EV/.test(m.id)||/하역/.test(m.id))continue;const side=m.x<300?'서':'동';if(seen.has(side))continue;const p=snapS(f,m.x-m.out[0]*-1.2,m.z-m.out[1]*-1.2);if(!p)continue;const k=fl.snap(p[0],p[1],fl.cust,.5);if(k<0||fl.LS.id[k]!==big)continue;seen.add(side);CP.push({f,x:p[0],z:p[1],name:f+' '+side+' '+m.id.split('.')[1]})}}
 const order=['17F','16F','15F','14F','13F','12F','11F','10F','9F','8F','7F','6F','5F','4F','3F','2F','1F','B1','B2'];const cpA=CP.filter(c=>order.indexOf(c.f)<=8).sort((a,b)=>order.indexOf(a.f)-order.indexOf(b.f)),cpB=CP.filter(c=>order.indexOf(c.f)>8).sort((a,b)=>order.indexOf(a.f)-order.indexOf(b.f));
 const post=(f,x,z)=>{const p=snapS(f,x,z);return{f,x:p[0],z:p[1]}};
 const FIRE=[post('1F',268.2,-46.7),post('B2',274.7,18)];const PATROLP=[post('1F',268.2,-48.2),post('B1',300,-71)];const FAC=post('B2',274,44.7);const FACR=[post('B2',256.2,-2),post('B2',318.3,66.5),FAC];
 const LOCK=post('B1',361,-28.4),REST=post('B1',358.8,-15.6);
 const loopPts=f=>{const fl=fls[f];const L=[];const cand=fl.mouths.filter(m=>m.ok&&!m.staff).map(m=>[m.x,m.z]);const pick=[];for(const c of cand){if(pick.every(q=>Math.hypot(q[0]-c[0],q[1]-c[1])>15))pick.push(c);if(pick.length>=6)break}for(const c of pick){const p=snapS(f,c[0]+2,c[1]+2);if(p)L.push({f,x:p[0],z:p[1]})}return L};
 const LOOP={'1F':loopPts('1F'),'B1':loopPts('B1')};
 // 사람
 const W=[];const T0=opt.t0||21*3600-300;const t1=opt.t1||7*3600;/* 20:55 → 다음날 07:00 */
 const mk=(role,g,o)=>{W.push(Object.assign({role,g,st:'post',i:0,t:0,visits:[]},o));};
 const now=()=>T0+H.T[0];
 const arrive=new Map();H.HK.arrive=g=>{const w=W.find(q=>q.g===g);if(w){w.arrived=1;P.ph[g]=H.PH.SHOP}};
 mk('방재',B.hook.placeAt(FI[FIRE[0].f],FIRE[0].x,FIRE[0].z),{post:FIRE[0]});mk('방재',B.hook.placeAt(FI[FIRE[1].f],FIRE[1].x,FIRE[1].z),{post:FIRE[1]});
 mk('순찰',B.hook.placeAt(FI[PATROLP[0].f],PATROLP[0].x,PATROLP[0].z),{post:PATROLP[0],cps:cpA});mk('순찰',B.hook.placeAt(FI[PATROLP[1].f],PATROLP[1].x,PATROLP[1].z),{post:PATROLP[1],cps:cpB});
 mk('시설 당직',B.hook.placeAt(FI[FAC.f],FAC.x,FAC.z),{post:FAC});
 for(const w of W)if(w.g<0)throw new Error('처음 자리 못 놓음 '+w.role);
 const INIT=W.length;const cleaners=[{arr:21*3600-120,floor:'1F'},{arr:21*3600-60,floor:'B1'}];
 const stat={fireEmpty:0,fireFirst:null,cpTot:0,cpHit:0,rounds:[],leak:0,leakFirst:null,planFail:0,init:INIT};
 const go=(w,p)=>{w.arrived=0;if(!H.goTo(w.g,FI[p.f],p.x,p.z)){stat.planFail++;w.arrived=1;return false}return true};
 const custExits=[];for(const f of names){const fl=fls[f];for(const e of (opt.custExits&&opt.custExits[f])||[])custExits.push([f,e.x,e.z])}
 function step(dt){const t=now();B.step(dt);
  // 미화 출근(맵 끝 → 1F-02)
  for(const c of cleaners){if(c.g==null&&t>=c.arr){const g=H.enterAt('1F-02');if(g>=0){c.g=g;mk('야간 미화',g,{st:'lock',loop:LOOP[c.floor],li:0});const w=W[W.length-1];go(w,LOCK);w.t=0}}}
  for(const w of W){if(w.gone)continue;
   if(w.role==='순찰'){const rd=[23*3600,26*3600,28*3600];/* 23·02·04시 */if(w.st==='post'&&w.rn==null)w.rn=0;
    if(w.st==='post'&&w.rn<3&&t>=rd[w.rn]){w.st='round';w.ci=0;w.round={start:t,hit:0};stat.cpTot+=w.cps.length;go(w,w.cps[0])}
    else if(w.st==='round'&&w.arrived){if(!w.dw){w.dw=t+10}else if(t>=w.dw){w.dw=0;w.round.hit++;stat.cpHit++;w.ci++;if(w.ci<w.cps.length)go(w,w.cps[w.ci]);else{w.st='back';go(w,w.post);stat.rounds.push({who:w.post.f,start:w.round.start,end:t,hit:w.round.hit,n:w.cps.length});w.rn++}}}
    else if(w.st==='back'&&w.arrived){w.st='post'}}
   if(w.role==='시설 당직'){const rd=[22*3600,27*3600];if(w.rn==null)w.rn=0;if(w.st==='post'&&w.rn<2&&t>=rd[w.rn]){w.st='round';w.ci=0;go(w,FACR[0])}else if(w.st==='round'&&w.arrived){if(!w.dw)w.dw=t+120;else if(t>=w.dw){w.dw=0;w.ci++;if(w.ci<FACR.length)go(w,FACR[w.ci]);else{w.st='post';w.rn++}}}}
   if(w.role==='야간 미화'){if(w.st==='lock'&&w.arrived){if(!w.dw)w.dw=t+600;else if(t>=w.dw){w.dw=0;w.st='loop';go(w,w.loop[0])}}
    else if(w.st==='loop'&&w.arrived){if(t>=26*3600&&!w.rest){w.rest=1;w.st='rest';go(w,REST)}else if(t>=30*3600-600){w.st='out';go(w,LOCK)}else{if(!w.dw)w.dw=t+90+rnd()*60;else if(t>=w.dw){w.dw=0;w.li=(w.li+1)%w.loop.length;go(w,w.loop[w.li])}}}
    else if(w.st==='rest'&&w.arrived){if(!w.dw)w.dw=t+40*60;else if(t>=w.dw){w.dw=0;w.st='loop';go(w,w.loop[w.li])}}
    else if(w.st==='out'&&w.arrived){if(!w.dw)w.dw=t+600;else if(t>=w.dw){w.dw=0;w.st='gone';H.release(w.g,0);w.gone=1}}}}
  // 방재실 늘 1명 이상(방재 자리 3 m 안)
  let ok=false;for(const w of W){if(w.role!=='방재')continue;const g=w.g;if(P.alive[g]&&P.f[g]===FI[w.post.f]&&Math.hypot(P.x[g]-w.post.x,P.z[g]-w.post.z)<3){ok=true;break}}if(!ok){stat.fireEmpty+=dt;if(!stat.fireFirst)stat.fireFirst=t}
  // 손님 문으로 새는 직원(손님 바깥 문 2 m 안)
  for(const w of W){const g=w.g;if(!P.alive[g])continue;const f=names[P.f[g]];for(const c of custExits)if(c[0]===f&&Math.hypot(P.x[g]-c[1],P.z[g]-c[2])<2){stat.leak++;if(!stat.leakFirst)stat.leakFirst=`${w.role} ${f} ${c[1].toFixed(1)},${c[2].toFixed(1)}`}}}
 return{B,W,CP,step,stat,now,T0,t1,LOOP}}

// ---- W3 아침 출근(3D, 직원 모드) — W1 명단·근무표 그대로: 맵 끝 → 1F 직원 출입구 → 화물 EV → 탈의실(앞쪽 14F·후방 B1, 10분 — 옷은 탈의실 안에서만 바뀜) → 자기 층 → 자리 ----
function morning(BL,fls,E,W0,opt){opt=opt||{};const names=opt.floors;const seed=opt.seed||1;const T0=opt.t0||H_(5+10/60),T1=opt.t1||H_(10+35/60);
 const R=roster(W0,{seed}).map(o=>Object.assign({},o,{car:false}));/* W3 = 걸어서만(차 = B1 직원 주차장은 다음) */
 const B=BL.create(fls,E,{floors:names,cap:Math.max(64,R.length+8),seed,staff:true,grids:(n,fl)=>[fl.cust,fl.back||fl.cust]/* 0 = 직원 칸, 1 = 뒤쪽 칸(대차) */,evBan:/비상용|고객/ /* 직원 출근 = 화물·직원 EV만(14F 비상용 A 홀로 가는 길이 1 m 문 한 칸이라 막히던 것 — 평면 문제로 보고) */,noEsc:true/* 영업 전 에스컬 멈춤 */,exitOK:(f,e)=>f==='1F'&&e.room==='1F-02'});const H=B.hook,P=B.P,FI=H.FI;
 const snapS=(f,x,z,r)=>{const fl=fls[f];if(!fl)return null;let k=fl.snap(x,z,fl.cust,r||3);if(k<0&&(r||3)>=8){/* 대략 적은 자리(층 가운데 등)가 빈 곳(중정 구멍)이면 그 층에서 가장 가까운 손님 포털 입 옆 */let bd=1e9;for(const m of fl.mouths){if(!m.ok||m.staff)continue;const d=Math.hypot(m.x-x,m.z-z);if(d<bd){const kk=fl.snap(m.x+m.out[0]*2,m.z+m.out[1]*2,fl.cust,2);if(kk>=0){bd=d;k=kk}}}}return k<0?null:[fl.cx(k),fl.cz(k)]};
 const LOCK={'14F':[[270.1,-34.3,'여직원 탈의실·사물함'],[329.7,-34.3,'남직원 탈의실·사물함']],'B1':[[361,-28.4,'직원 탈의실(여자)'],[353.2,-2.7,'직원 탈의실(남자)']]};
 // 탈의실 자리: 방 안 걷는 칸(몸 들어감)을 0.9 m 간격으로 — 사람마다 빈자리 하나(같은 점으로 몰려 뒤 사람이 영영 못 닿던 것)
 const LSP={};const lockSpots=(f,name,sp_)=>{sp_=sp_||.9;const key=f+'|'+name+'|'+sp_;if(LSP[key])return LSP[key];const fl=fls[f];const L=[];for(let k=0;k<fl.W*fl.H;k+=2){const r=fl.reg[k];if(r<0||fl.REG[r].n!==name||!fl.cust[k])continue;const x=fl.cx(k),z=fl.cz(k);let ok=true;for(let dz=-.5;dz<=.5&&ok;dz+=.25)for(let dx=-.5;dx<=.5;dx+=.25){const kk=fl.kAt(x+dx,z+dz);if(kk<0||!fl.cust[kk]){ok=false;break}}if(!ok)continue;if(L.some(q=>Math.hypot(q.x-x,q.z-z)<sp_))continue;L.push({x,z,own:-1})}{/* 문에서 먼 자리부터(문 앞에 서서 드나드는 사람을 막지 않게) — 문 1.5 m 안 자리는 뺌 */const ro=fl.REG.find(o=>o.n===name);const ds=(fl.navDoors||[]).filter(d=>!d.skip&&ro&&(d.a===ro.id||d.b===ro.id));const dd=q=>{let m=1e9;for(const d of ds)m=Math.min(m,Math.hypot(d.p[0]-q.x,d.p[1]-q.z));return m};for(let i=L.length-1;i>=0;i--)if(dd(L[i])<1.5)L.splice(i,1);L.sort((a,b)=>dd(b)-dd(a))}LSP[key]=L;return L};
 const takeLock=(w,f,L)=>{const S=lockSpots(f,L[2]);let sp=S.find(q=>q.own<0);if(!sp)sp=S[w.o.id%Math.max(1,S.length)];if(sp)sp.own=w.g;w.lsp=sp;return sp?[sp.x,sp.z]:[L[0],L[1]]};const freeLock=w=>{if(w.lsp&&w.lsp.own===w.g)w.lsp.own=-1;w.lsp=null};
 const now=()=>T0+H.T[0];const W=[];const stat={plan:0,enterWait:0,outfitBad:0,outfitFirst:null,fireEmpty:0,fireFirst:null,walkMax:0,lateOpen:0,lateList:[],init:0,arrived:0,left:0,lockers:0};
 const roomAt=(f,x,z)=>{const fl=fls[f];const k=fl.kAt(x,z);const r=k>=0?fl.reg[k]:-1;return r>=0?fl.REG[r].n||'':''};
 const go=(w,f,x,z)=>{const p=snapS(f,x,z,8);w.arrived=0;if(!p||!H.goTo(w.g,FI[f],p[0],p[1])){stat.plan++;(stat.planList=stat.planList||[]).push(w.o.role+' → '+f+' '+x+','+z+(p?'':' (자리 못 붙임)'));w.arrived=1;w.planBad=(w.planBad||0)+1;return false}w.tgt=[f,p[0],p[1]];return true};
 H.HK.arrive=g=>{const w=W.find(q=>q.g===g&&!q.gone);if(w){w.arrived=1;P.ph[g]=H.PH.SHOP/* 도착 = 서 있음(걷기 아님) */}};
 // 밤 근무(05:10에 이미 안): 보안 4·미화 밤 2·시설 당직 1 — 자리에 놓음
 for(const o of R){if(!o.night)continue;const p=snapS(o.post.f,o.post.x,o.post.z,8);if(!p){(stat.noPost=stat.noPost||[]).push(o.role+' '+o.post.f);continue}const g=H.placeAt(FI[o.post.f],p[0],p[1]);if(g<0)continue;W.push({o,g,st:'post',arrived:1,outfit:1});stat.init++}
 const day=R.filter(o=>!o.night&&o.arr<T1).sort((a,b)=>a.arr-b.arr);let di=0;
 // ---- W4 낮(opt.t1이 10:35 넘을 때): 점심·휴게(식당·휴게실 자리), 미화 카트 고리(손님 칸 넓은 곳), 대차(B1 뒤쪽 칸만, 사람마다 걷는 칸 1번) ----
 const roomP=key=>{const r=ROOMP_[key];if(!r)return null;return{f:r[0],x:r[1],z:r[2],name:roomAt(r[0],r[1],r[2])}};
 const ROOMP_={'14F식당':['14F',300,-53.8],'14F휴게':['14F',267.8,-46.3],'B1식당':['B1',344.1,33.2],'B1휴게':['B1',358.8,-15.6]};
 const span=(fl,G,x,z,ax)=>{let n=0;for(const sg of [1,-1])for(let d=.25;d<=2.5;d+=.25){const k=fl.kAt(x+(ax?sg*d:0),z+(ax?0:sg*d));if(k<0||!G[k])break;n+=.25}return n+.25};
 const narrowAt=(f,x,z)=>{const fl=fls[f];return Math.min(span(fl,fl.cust,x,z,1),span(fl,fl.cust,x,z,0))<1.8};/* 복도 폭 < 1.8 m */
 const clear=(fl,G,k,r)=>{const x=fl.cx(k),z=fl.cz(k);for(let dz=-r;dz<=r;dz+=.25)for(let dx=-r;dx<=r;dx+=.25){if(dx*dx+dz*dz>r*r)continue;const kk=fl.kAt(x+dx,z+dz);if(kk<0||!G[kk])return false}return true};
 const CPT={};const cleanPts=f=>{if(CPT[f])return CPT[f];const fl=fls[f];const C=[];for(let k=0;k<fl.W*fl.H;k+=7){if(!fl.custC[k]||(fl.isP&&fl.isP[k]))continue;if(!clear(fl,fl.custC,k,1.6))continue;const x=fl.cx(k),z=fl.cz(k);if(C.some(q=>Math.hypot(q[0]-x,q[1]-z)<14))continue;C.push([x,z])}
  const cx=C.reduce((a,q)=>a+q[0],0)/Math.max(1,C.length),cz=C.reduce((a,q)=>a+q[1],0)/Math.max(1,C.length);C.sort((a,b)=>Math.atan2(a[1]-cz,a[0]-cx)-Math.atan2(b[1]-cz,b[0]-cx));return CPT[f]=C.filter((q,i)=>i%Math.max(1,Math.floor(C.length/6))===0).slice(0,6)};
 const BPT={};const backPts=f=>{if(BPT[f])return BPT[f];const fl=fls[f];const L=[];for(const nm of ['검수장','상온 창고','냉장·냉동실','직원 식당·주방']){let best=-1,bd=1e9;const ro=fl.REG.findIndex(o=>o.n===nm);if(ro<0)continue;let sx=0,sz=0,n=0;for(let k=0;k<fl.W*fl.H;k++)if(fl.reg[k]===ro){sx+=fl.cx(k);sz+=fl.cz(k);n++}if(!n)continue;sx/=n;sz/=n;for(let k=0;k<fl.W*fl.H;k++){if(fl.reg[k]!==ro||!fl.back[k]||!clear(fl,fl.back,k,.75))continue;const d=Math.hypot(fl.cx(k)-sx,fl.cz(k)-sz);if(d<bd){bd=d;best=k}}if(best>=0)L.push([fl.cx(best),fl.cz(best),nm])}return BPT[f]=L};
 const SEATS_={};const seatIn=(w,f,name)=>{const S=lockSpots(f,name,1.4)/* 식당·휴게: 1.4 m 간격(앉은 사람 사이로 지나갈 틈) */;let sp=S.find(q=>q.own<0);if(!sp)return null;sp.own=w.g;w.seat=sp;return[sp.x,sp.z]};const freeSeat=w=>{if(w.seat&&w.seat.own===w.g)w.seat.own=-1;w.seat=null};
 const W4=T1>H_(11);const OPEN=H_(10.5),CLOSE=H_(20);Object.assign(stat,{meals:0,mealBack:0,cartLoops:0,cartCust:0,cartCustFirst:null,cartNarrow:0,cartNarrowFirst:null,cartNarrowMax:0,emptyShop:0,emptyFirst:null,trolley:0});
 const goG=(w,f,x,z)=>{w.arrived=0;if(!H.goTo(w.g,FI[f],x,z)){stat.plan++;(stat.planList=stat.planList||[]).push(w.o.role+' → '+f+' '+x.toFixed(1)+','+z.toFixed(1));w.arrived=1;return false}w.tgt=[f,x,z];return true};
 const setGm=(w,k)=>{const g=w.g;if(P.gm[g]===k)return true;const fi=P.f[g],x=P.x[g],z=P.z[g];if(fi<0||P.li[g]<0)return false;const fl=fls[names[fi]];const kk=fl.kAt(x,z);if(k===1&&(kk<0||!fl.back[kk]))return false;H.offFloor(g);P.gm[g]=k;if(!H.toFloor(g,fi,x,z,x,z)){P.gm[g]=1-k;H.toFloor(g,fi,x,z,x,z);return false}return true};
 const SHOPW=new Map();
 function w4(w,t,dt){const o=w.o,g=w.g;if(!W4||o.night)return;
  // 점심·휴게: 자리(또는 고리)에 있을 때 시각 되면 식당·휴게실 빈자리로, 끝나면 자리로
  const ms=o.meals||[];w.mi=w.mi||0;while(w.mi<ms.length&&t>=ms[w.mi][0]+ms[w.mi][1])w.mi++;
  if(w.st==='post'&&w.mi<ms.length&&t>=ms[w.mi][0]){const m=ms[w.mi];if(w.cart===2){/* 대차 세워 두고 걸어서 식사 */if(!setGm(w,0))return;w.cart=0}const rp=roomP(m[2]);if(rp){const sp=seatIn(w,rp.f,rp.name);if(sp&&goG(w,rp.f,sp[0],sp[1])){w.st='meal';w.mEnd=m[0]+m[1];stat.meals++;return}}w.mi++}
  if(w.st==='meal'&&t>=w.mEnd){freeSeat(w);w.mi++;stat.mealBack++;w.st='go';go(w,o.post.f,o.post.x,o.post.z);return}
  // 미화(낮·새벽) = 카트 밀며 층 고리: 넓은 곳(둘레 1.6 m 다 걷는 칸) 6곳, 한 곳에 30 s
  if(/^미화/.test(o.role)&&w.st==='post'&&w.arrived){const L=cleanPts(o.post.f);if(L.length){w.cart=1;if(w.cu===-1)w.cu=t+30;/* 고리 점에 닿음 → 30 s 청소 */if(w.cu==null){w.cu=t;w.ci=o.id%L.length}/* 자리(층 가운데 대략)에선 바로 고리로 */else if(t>=w.cu){w.ci=(w.ci+1)%L.length;const q=L[w.ci];if(goG(w,o.post.f,q[0],q[1])){w.st='go';w.cu=-1;stat.cartLoops++}else w.cu=t+10}}}
  if(/^미화/.test(o.role)&&w.st==='go'&&w.arrived&&w.cart===1){w.st='post';w.cu=t+30}
  // 대차(하역, B1 영업 중): 뒤쪽 칸(걷는 칸 1번)으로 검수장 → 창고 → 냉장 → 직원 식당 주방, 한 곳에 60 s
  if(o.role==='하역'&&o.post.f==='B1'&&o.id%2===1/* 대차 2대(4명 중 2명) — 4대면 뒤쪽 좁은 길에서 서로 막음 */&&t>=OPEN&&t<CLOSE&&w.st==='post'&&w.arrived){const L=backPts('B1');if(L.length>1){if(w.cart!==2){if(setGm(w,1)){w.cart=2;if(!w.tr){w.tr=1;w.cu=t+20+stat.trolley*150/* 2.5분 띄워 같은 쪽으로 돎 */;w.ci=0;stat.trolley++}else w.cu=t+20}else return}if(w.cu===-1)w.cu=t+60;if(t>=w.cu){w.ci=(w.ci+1)%L.length;const q=L[w.ci];w.cpt=q;if(goG(w,'B1',q[0],q[1])){w.st='go';w.cu=-1}else w.cu=t+10}}}
  if(w.cart===2&&w.st==='go'&&w.arrived){w.st='post';w.cu=t+60}}
 function w4check(t,dt){if(!W4)return;
  for(const w of W){if(w.gone||!w.cart)continue;const g=w.g;if(!P.alive[g]||P.li[g]<0)continue;const f=names[P.f[g]],fl=fls[f],x=P.x[g],z=P.z[g];
   if(w.cart===2&&t>=OPEN&&t<CLOSE){const k=fl.kAt(x,z);if(k>=0&&fl.custC[k]){stat.cartCust+=dt;if(!stat.cartCustFirst)stat.cartCustFirst=`${hm(t)} ${w.o.role} ${f} ${x.toFixed(1)},${z.toFixed(1)}`}}
   const mv=w.lx==null?1:Math.hypot(x-w.lx,z-w.lz);w.lx=x;w.lz=z;const nar=w.st!=='meal'&&mv<.02&&narrowAt(f,x,z);/* 막음 = 1.8 m 아래 복도에 서 있음(걷는 중·식사 중은 뺌) */if(nar){w.nt=(w.nt||0)+dt;if(w.nt>stat.cartNarrowMax)stat.cartNarrowMax=w.nt;if(w.nt>=10&&w.nt-dt<10){stat.cartNarrow++;if(G.__W4D)console.log('NAR',hm(t),w.o.role,f,x.toFixed(1),z.toFixed(1),w.st,JSON.stringify(w.tgt),P.ph[g]);if(!stat.cartNarrowFirst)stat.cartNarrowFirst=`${hm(t)} ${w.o.role} ${f} ${x.toFixed(1)},${z.toFixed(1)}`}}else w.nt=0}
  // 영업 중 빈 매장: 매장마다 판매 직원 중 자리에 선 사람 0명인 시간
  if(t>=OPEN&&t<CLOSE){if(!SHOPW.size){for(const o of R)if(o.role==='판매A'||o.role==='판매B'){const k=o.post.f+'|'+o.post.room;if(!SHOPW.has(k))SHOPW.set(k,[])}}
   for(const [k,L] of SHOPW)L.length=0;for(const w of W){if(w.gone||(w.o.role!=='판매A'&&w.o.role!=='판매B'))continue;if(w.st==='post'&&w.arrived)SHOPW.get(w.o.post.f+'|'+w.o.post.room).push(w)}
   for(const [k,L] of SHOPW)if(!L.length){stat.emptyShop+=dt;if(!stat.emptyFirst)stat.emptyFirst=`${hm(t)} ${k}`}}}
 function step(dt){const t=now();B.step(dt);
  // 출근: 시각 되면 맵 끝(1F 직원 출입구 바깥)에서 들어옴 — 문 앞이 차 있으면 다음 틱
  while(di<day.length&&t>=day[di].arr){const o=day[di];const g=H.enterAt('1F-02');if(g<0){stat.enterWait++;break}di++;stat.arrived++;const w={o,g,st:'lock',outfit:0,t0:t};W.push(w);const lf=o.grp==='front'?'14F':'B1';const L=LOCK[lf][o.id%2];w.lock=[lf,L[0],L[1],L[2]];const sp=takeLock(w,lf,L);go(w,lf,sp[0],sp[1])}
  for(const w of W){if(w.gone)continue;const o=w.o,g=w.g;
   if(w.st==='lock'&&w.arrived){if(!w.dw){w.dw=t+600}else if(t>=w.dw){/* 옷 바꿈: 탈의실 안에서만 */const rn=roomAt(names[P.f[g]],P.x[g],P.z[g]);if(!/탈의/.test(rn)){stat.outfitBad++;if(!stat.outfitFirst)stat.outfitFirst=`${o.role} ${names[P.f[g]]} ${rn||'방 밖'}`}w.outfit=1-w.outfit;w.dw=0;stat.lockers++;
     freeLock(w);if(w.leaving){w.st='exit';H.release(g,0);w.exitT=t}else{w.st='go';go(w,o.post.f,o.post.x,o.post.z)}}}
   else if(w.st==='go'&&w.arrived){w.st='post';w.atPost=t}
   else if(w.st==='post'&&o.night&&t>=o.leave){/* 밤 근무 퇴근 — 방재는 낮 방재가 자리에 온 뒤에만 */if(o.job==='방재'){const rep=W.find(q=>q!==w&&!q.o.night&&q.o.job==='방재'&&q.o.post.f===o.post.f&&q.st==='post');if(!rep)continue}
    w.leaving=1;w.st='lock';const L=LOCK['B1'][o.id%2];w.lock=['B1',L[0],L[1],L[2]];const sp=takeLock(w,'B1',L);go(w,'B1',sp[0],sp[1])}
   else if(w.st==='exit'&&!P.alive[g]){w.gone=1;stat.left++}
   if(!w.gone)w4(w,t,dt)}
  w4check(t,dt);
  // 방재실(1F-02·B2-25 자리 3 m 안 방재 1명 이상)
  let ok=false;for(const w of W){if(w.gone||w.o.job!=='방재'||w.st!=='post')continue;const g=w.g;const p=snapS(w.o.post.f,w.o.post.x,w.o.post.z);if(P.alive[g]&&names[P.f[g]]===w.o.post.f&&p&&Math.hypot(P.x[g]-p[0],P.z[g]-p[1])<3){ok=true;break}}if(!ok){stat.fireEmpty+=dt;if(!stat.fireFirst)stat.fireFirst=t}
  // 걷는 직원 수(자리·탈의 아닌 사람)
  let wk=0;for(const w of W)if(!w.gone&&!w.cart/* 카트·대차 일(고리)은 출퇴근 걷기 아님 */&&(w.st==='go'||w.st==='exit'||(w.st==='lock'&&!w.arrived)))wk++;if(t<H_(10.6)){if(wk>stat.walkMax)stat.walkMax=wk}else if(wk>(stat.walkMaxDay||0))stat.walkMaxDay=wk;/* ≤ 20 = 출근 때 기준 — 낮(점심)은 따로 셈 */
  // 10:30 개점 — 오픈조 판매가 다 자리에
  if(t>=H_(10.5)&&!stat.openChecked){stat.openChecked=1;for(const w of W)if(w.o.role==='판매A'&&w.st!=='post'){stat.lateOpen++;stat.lateList.push(w.o.post.f+' '+w.o.post.room)}for(const o of day.slice(di))if(o.role==='판매A'){stat.lateOpen++;stat.lateList.push(o.post.f+' '+o.post.room+'(못 들어옴)')}}}
 return{B,W,R,step,stat,now,T0,T1}}

const API={roster,day,hm,H_,staffFloor,night,morning};G.DEPT_AI_STAFF=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
