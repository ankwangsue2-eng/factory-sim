// 백화점 여러 층 사람(dept_ai_bldg.js) — 2026-12-15 본계정(dept:ai, 14차 회의 안 1 단계 ⑥ 계단·에스컬·EV 줄 서기).
// 층마다 평지 엔진(dept_ai_people) 하나 + 포털(계단·에스컬·EV) 입마다 줄 하나 + 타는 사람(에스컬 위·EV 카 안·계단 속).
//  여정 = 포털 표(dept_ai_portal link) 위 최단 길(입끼리 격자 거리 표 + 층 사이 선 cost). 손님은 직원 포털 안 씀. 못 쓰는 선(blocked) 안 씀.
//  줄: 입 자리에서 바깥(out)으로 0.75 m 간격 자리. 줄 선 사람 ph = queue(멈춤 셈 안 함). 머리가 입 자리에 서면 차례대로 탐.
//  계단: 한 사람씩 0.8 s 간격으로 들어감 → 계단 속(안 보임) 한 층 10 s → 도착 층 입에 나타남(자리가 비면).
//  에스컬: 줄 머리 → 입 → 끝 → 차선 따라 0.5 m/s(디딤판, 앞사람과 0.8 m) → 반대 끝 → 도착 입. 오름 차선은 y가 늘기만, 내림은 줄기만(역주행 0).
//   타는 동안 위치 y = 층 높이 사이(평지 엔진엔 '바깥 몸'으로 알려 겹침 0).
//  EV: 승강로마다 카 1대 — 문 열림 4 s·닫힘 1.5 s·층당 1.5 s+출발 2 s. 카 자리(몸 0.5 m 간격, 승강로 안) 수 = 정원(표준 인승보다 많지 않음). 탈 사람은 줄 머리부터 빈자리만큼.
//   카가 서 있는 층에선 카 안 사람이 그 층 승강로 안에 보임, 움직이는 동안은 안 보임(층 넘는 중).
//  장부: 들어옴 = 나감 + 안(보이는 + 층 넘는 중). 나타남·사라짐은 바깥 출입구·포털에서만.
//  Zero-GC 아님(여정 짤 때·줄 바뀔 때 배열을 만듦) — 틱 안 고정 걸음은 평지 엔진이 함. 시험·녹화용(화면 연결은 2차 합치기 때).
(function(G){'use strict';
const PE=(typeof require==='function'&&typeof window!=='undefined'&&!window.DEPT_AI_PEOPLE)?require('./dept_ai_people.js'):(G.DEPT_AI_PEOPLE||require('./dept_ai_people.js'));
const PT=G.DEPT_AI_PORTAL||require('./dept_ai_portal.js');
const PH={WALK:0,QUEUE:1,ESC:2,EV:3,STAIR:4,SHOP:5,ENTER:6,SIT:7};const PHN=['walk','queue','ride','ride','ride','shop','walk','sit'];
// 여정표 7동작: ① 들어옴(바깥 출입구) ② 걷기 ③ 줄(포털 앞 모여 기다림) ④ 탐(계단·에스컬·EV) ⑤ 구경(매장 문 앞 5~20 s) ⑥ 쉼(앉음·화장실 20~90 s) ⑦ 나감. 들어올 때 들를 곳 1~4개를 정함(정한 수만큼 들르고 나감).
const ACT={LOOK:0,SHOP:1,SIT:2,WC:3};
const QS=.75,STAIR_T=10,STAIR_GAP=.8,ESC_V=.5,ESC_GAP=.8,WALK_V=1.0,EV_OPEN=4,EV_CLOSE=1.5,EV_START=2,EV_FLOOR=1.5;
function create(fls,E,opt){opt=opt||{};const names=opt.floors||Object.keys(fls),CAP=opt.cap||100,seed=opt.seed||1;
 const SD=new Uint32Array([seed>>>0||1]);const rnd=()=>{SD[0]=Math.imul(SD[0],1664525)+1013904223;return SD[0]/4294967296};
 const FI={};names.forEach((n,i)=>FI[n]=i);const NF=names.length;
 const LK=E.filter(e=>!e.staff&&!e.blocked&&FI[e.from.f]!=null&&FI[e.to.f]!=null);
 // ---- 층 엔진 ----
 const P={alive:new Uint8Array(CAP),f:new Int16Array(CAP).fill(-1),li:new Int16Array(CAP).fill(-1),ph:new Uint8Array(CAP),x:new Float32Array(CAP),y:new Float32Array(CAP),z:new Float32Array(CAP),
  t:new Float32Array(CAP)/* 할 일 시각 */,leg:new Int16Array(CAP),nleg:new Int16Array(CAP),gf:new Int16Array(CAP),gx:new Float32Array(CAP),gz:new Float32Array(CAP),leave:new Uint8Array(CAP),
  q:new Int32Array(CAP).fill(-1)/* 선 줄 */,stops:new Uint8Array(CAP)/* 남은 들를 곳 */,hd:new Uint8Array(CAP)/* 안 보이는 층(숫자로만) */,ns:new Uint8Array(CAP)/* 숫자 상태 0 걷기 1 머묾 2 포털 기다림 3 탐 */,t0:new Float64Array(CAP),keepT:new Uint8Array(CAP),act:new Uint8Array(CAP),exitW:new Uint8Array(CAP)/* 폐점 — 타는 중이면 내린 뒤 나감 */,s:new Float32Array(CAP)/* 타는 거리 */,car:new Int16Array(CAP).fill(-1),slot:new Int16Array(CAP).fill(-1),wait:new Uint8Array(CAP)/* 내려서 자리 기다림 */,s0:new Float32Array(CAP),sx:new Float32Array(CAP),sz:new Float32Array(CAP)/* 타기 시작한 자리(줄 머리 자리 — 순간이동 0) */,ax:new Float32Array(CAP),az:new Float32Array(CAP)/* EV 내려 설 자리 */};
 const LEGS=new Int32Array(CAP*12);
 const ENG=names.map((n,fi)=>{const map=new Int16Array(CAP).fill(-1);const e=PE.create(fls[n],{cap:CAP,seed:seed*31+fi,onArrive:li=>arrive(fi,map[li])});e.map=map;return e});
 const fy=fi=>fls[names[fi]].y;
 const stat={entered:0,left:0,stairs:0,esc:0,ev:0,evTrips:0,evMax:0,plans:0,planFail:0,spawnWait:0,escRev:0,queueMax:0};
 // ---- 입 표: 쓰는 입(선 끝)만 — 같은 층 입끼리 격자 거리 ----
 const MK=new Map();/* 'f|mi' → {fi,mi,m,id,dist:Map('f|mi'→m)} */const mk=(f,mi)=>{const k=f+'|'+mi;let o=MK.get(k);if(!o){o={k,fi:FI[f],f,mi,m:fls[f].mouths[mi],q:[],next:0};MK.set(k,o)}return o};
 for(const e of LK){mk(e.from.f,e.from.mi);mk(e.to.f,e.to.mi)}
 const byF=names.map(()=>[]);for(const o of MK.values())byF[o.fi].push(o);
 for(let fi=0;fi<NF;fi++){const fl=fls[names[fi]];const L=byF[fi];for(const a of L){a.k0=fl.snap(a.m.x,a.m.z,fl.cust,1.5);a.dist=new Map()}
  for(const a of L){if(a.k0<0)continue;const d=PT.gridDist(fl,fl.cust,a.k0);for(const b of L)if(b.k0>=0&&d[b.k0]<1e8)a.dist.set(b.k,d[b.k0])}}
 // 줄 자리: 입에서 바깥으로 0.75 m씩(걷는 칸인 동안, 최대 16) — 입이 ㄱ자로 막히면 거기까지
 const open_=(fl,x,z)=>{/* 둘레 1.2 m 원 안 걷는 칸 비율 */let n=0,c=0;for(let dz=-1.2;dz<=1.2;dz+=.3)for(let dx=-1.2;dx<=1.2;dx+=.3){if(dx*dx+dz*dz>1.44)continue;n++;const k=fl.kAt(x+dx,z+dz);if(k>=0&&fl.cust[k])c++}return n?c/n:0};
 // 기다리는 자리(줄 대신 '모여 기다림' — EV 홀·에스컬 앞처럼): 입 앞 반원 3.6 m 안 0.75 m 격자 점(걷는 칸·입에서 곧게 보임), 입에서 가까운 순. 0번 = 입(차례 온 사람만)
 for(const o of MK.values()){const fl=fls[o.f],ox=o.m.out[0],oz=o.m.out[1],sx=-oz,sz=ox;const vis=(x,z)=>{const dx=x-o.m.x,dz=z-o.m.z,L=Math.hypot(dx,dz);for(let t=0;t<=L;t+=.1){const k=fl.kAt(o.m.x+dx/L*t,o.m.z+dz/L*t);if(k<0||!fl.cust[k])return false}return true};
  const S=[[o.m.x,o.m.z,0]];for(let i=0;i<=5;i++)for(let j=-4;j<=4;j++){if(!i&&!j)continue;const x=o.m.x+ox*QS*i+sx*QS*j,z=o.m.z+oz*QS*i+sz*QS*j,d=Math.hypot(x-o.m.x,z-o.m.z);if(d>3.6||i===0&&Math.abs(j)<2)continue;if(o.m.k==='ev'&&Math.abs(j)*QS<.7&&i*QS<1.6)continue;/* EV: 문 앞 길(폭 1.4 m·깊이 1.6 m)은 비움 — 내리는 사람 먼저 */const k=fl.kAt(x,z);if(k<0||!fl.cust[k]||fl.isP[k]||!vis(x,z))continue;if(open_(fl,x,z)<.7)continue;/* 좁은 길(복도·EV 앞 좁은 통로) 위에선 안 기다림 — 지나가는 사람 길 막지 않게 */S.push([x,z,d])}
  S.sort((a,b)=>a[2]-b[2]);o.spots=S.map(q=>[q[0],q[1]]);o.own=new Int16Array(o.spots.length).fill(-1)}
 const out=new Map();for(let i=0;i<LK.length;i++){const e=LK[i];const k=e.from.f+'|'+e.from.mi;if(!out.has(k))out.set(k,[]);out.get(k).push(i)}
 // ---- 여정: (층,x,z) → (층,x,z) 입 Dijkstra(같은 층 시작·끝은 곧은 거리×1.3 + 같은 덩어리) ----
 function plan(fa,ax,az,fb,bx,bz){stat.plans++;const A_=fls[names[fa]],B_=fls[names[fb]];const ka=A_.snap(ax,az,A_.cust,1.5),kb=B_.snap(bx,bz,B_.cust,1.5);if(ka<0||kb<0){stat.planFail++;stat.pfSnap=(stat.pfSnap||0)+1;return null}
  const ca=A_.LC.id[ka],cb=B_.LC.id[kb];const D=new Map(),PR=new Map(),Q=[];const push=(k,d,p)=>{if(!D.has(k)||d<D.get(k)){D.set(k,d);PR.set(k,p);Q.push([d,k])}};
  for(const o of byF[fa])if(o.k0>=0&&A_.LC.id[o.k0]===ca)push(o.k,Math.hypot(o.m.x-ax,o.m.z-az)*1.3,null);
  if(fa===fb&&ca===cb){const r=[];r.cost=Math.hypot(bx-ax,bz-az)*1.3;return r}
  let best=-1,bestK=null;const done=new Set();
  while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const [d,k]=Q.splice(bi,1)[0];if(done.has(k))continue;done.add(k);const o=MK.get(k);
   if(o.fi===fb&&o.k0>=0&&B_.LC.id[o.k0]===cb){const dd=d+Math.hypot(o.m.x-bx,o.m.z-bz)*1.3;if(best<0||dd<best){best=dd;bestK=k}}
   for(const ei of out.get(k)||[]){const e=LK[ei];const tk=e.to.f+'|'+e.to.mi;const nd=d+e.cost;const T=MK.get(tk);
    if(!D.has(tk+'@')||nd<D.get(tk+'@')){D.set(tk+'@',nd);PR.set(tk+'@',{ei,from:k})}
    for(const [k2,dd] of T.dist){if(k2===tk)continue;push(k2,nd+dd,{via:tk+'@'})}
    if(T.fi===fb&&T.k0>=0&&B_.LC.id[T.k0]===cb){const dd=nd+Math.hypot(T.m.x-bx,T.m.z-bz)*1.3;if(best<0||dd<best){best=dd;bestK=tk+'@'}}}}
  if(!bestK){stat.planFail++;stat.pfNo=(stat.pfNo||0)+1;if(!stat.pfEx)stat.pfEx=[names[fa],ax.toFixed(1),az.toFixed(1),'#'+ca,'→',names[fb],bx.toFixed(1),bz.toFixed(1),'#'+cb].join(' ');return null}
  const legs=[];let k=bestK;if(!k.endsWith('@')){const p=PR.get(k);k=p?p.via:null}
  while(k){const p=PR.get(k);if(!p)break;legs.push(p.ei);const q=PR.get(p.from);k=q&&q.via?q.via:null}
  const r=legs.reverse();r.cost=best;return r}
 // ---- 사람 넣기·빼기 ----
 const BIGC=names.map(n=>{const s_=fls[n].LC.sz;let b=0;for(let c=1;c<s_.length;c++)if(s_[c]>s_[b])b=c;return b});const bigC=fi=>BIGC[fi];
 const GY=Math.min(...names.map(n=>Math.abs(fls[n].y)));const exitsOf=fi=>Math.abs(fls[names[fi]].y)===GY?fls[names[fi]].exits.filter(e=>e.comp===BIGC[fi]&&e.kind!=='card'&&e.kind!=='fire'):[];/* 손님 문(카드·피난 문 뺌), 큰 덩어리 *//* 들고 나는 곳 = 땅 높이 층(y 0) 바깥 출입구 */
 function freeGid(){for(let g=0;g<CAP;g++)if(!P.alive[g])return g;return -1}
 // 도착 자리(계단·EV): 입 자리는 줄 머리 자리라, 입에서 옆(오른쪽 먼저)으로 0.9·1.5 m — 걷는 칸이고 비었으면
 function arriveAt(g,fi,m){const fl=fls[names[fi]],e=ENG[fi];const sx=-m.out[1],sz=m.out[0];for(const d of [.9,-.9,1.5,-1.5,.6,-.6]){for(const o of [.2,.7]){const x=m.x+sx*d+m.out[0]*o,z=m.z+sz*d+m.out[1]*o;const k=fl.kAt(x,z);if(k<0||!fl.cust[k])continue;if(toFloor(g,fi,x,z,x,z))return true}}return false}
 function freeSide(fi,m){const fl=fls[names[fi]],e=ENG[fi];const sx=-m.out[1],sz=m.out[0];for(const d of [.9,-.9,1.5,-1.5,.6,-.6])for(const o of [.2,.7]){const x=m.x+sx*d+m.out[0]*o,z=m.z+sz*d+m.out[1]*o;const k=fl.kAt(x,z);if(k<0||!fl.cust[k])continue;if(e.freeFor(-1,x,z))return[x,z]}return null}
 // 바깥 몸(에스컬 위·EV 카 안·내려서 기다리는 사람)끼리 0.5 m(+0.01) — 같은 층 바닥 높이 가까이만
 function extFree(g,fi,x,z,R2){R2=R2||.2601;const y0=fy(fi);for(let h=0;h<CAP;h++){if(h===g||!P.alive[h]||P.hd[h]||P.li[h]>=0||P.f[h]!==fi)continue;const ph=P.ph[h];if(ph===PH.STAIR||(ph===PH.EV&&P.carObj&&P.carObj[h]&&P.carObj[h].st===3))continue;if(Math.abs(P.y[h]-y0)>.9)continue;const dx=P.x[h]-x,dz=P.z[h]-z;if(dx*dx+dz*dz<R2)return false}return true}
 function toFloor(g,fi,x,z,gx,gz){const e=ENG[fi];if(!extFree(g,fi,x,z,.2525))return false;/* 지금 서 있는 자리에서 걷기로 바뀜 — 이미 0.5 m 지킨 사이는 그대로 */const li=e.add(x,z,gx,gz,undefined,undefined,true);if(li<0)return false;e.map[li]=g;P.f[g]=fi;P.li[g]=li;P.x[g]=x;P.z[g]=z;P.y[g]=fy(fi);return true}
 function offFloor(g){if(P.li[g]>=0){ENG[P.f[g]].map[P.li[g]]=-1;ENG[P.f[g]].remove(P.li[g])}P.li[g]=-1}
 const NODES=[];
 function setDest(g){/* 새 목표: 아무 층 손님 길 마디(문·포털 입) */for(let t=0;t<20;t++){const fi=Math.floor(rnd()*NF),fl=fls[names[fi]];const ns=(NODES[fi]||(NODES[fi]=fl.nodes.filter(q=>q.t==='door'&&q.c===bigC(fi)&&!byF[fi].some(o=>Math.hypot(o.m.x-q.x,o.m.z-q.z)<4)&&open_(fl,q.x,q.z)>=.7)));/* 머무는 곳은 넓은 곳만(좁은 길에 서서 구경하면 지나가는 사람이 막힘) *//* 목표 = 문(포털 입·줄 4 m 안 문은 뺌 — 줄 자리에 서서 구경하지 않음) */if(!ns.length)continue;const n=ns[Math.floor(rnd()*ns.length)];
   const lg=plan(P.f[g],P.x[g],P.z[g],fi,n.x,n.z);if(!lg)continue;P.gf[g]=fi;P.gx[g]=n.x;P.gz[g]=n.z;P.leave[g]=0;if(P.stops[g]>0)P.stops[g]--;const r=rnd();P.act[g]=r<.6?ACT.SHOP:r<.75?ACT.LOOK:r<.9?ACT.SIT:ACT.WC;setLegs(g,lg);return true}return false}
 function setExit(g){/* 나갈 문: 길 값이 가장 작은 손님 출입구(값 ±20 % 흔들어 한 문에 몰리지 않게) */let best=null,bc=1e18;for(let fi=0;fi<NF;fi++)for(const x of exitsOf(fi)){const lg=plan(P.f[g],P.x[g],P.z[g],fi,x.x,x.z);if(!lg)continue;const c=(lg.cost||0)*(.8+rnd()*.4);if(c<bc){bc=c;best=[fi,x,lg]}}
  if(!best)return false;const [fi,x,lg]=best;P.gf[g]=fi;P.gx[g]=x.x;P.gz[g]=x.z;P.leave[g]=1;setLegs(g,lg);return true}
 function setLegs(g,lg){P.nleg[g]=Math.min(12,lg.length);for(let k=0;k<P.nleg[g];k++)LEGS[g*12+k]=lg[k];P.leg[g]=0;nextTarget(g)}
 function nextTarget(g){if(P.exitW[g]){P.exitW[g]=0;if(!P.leave[g]){setExit(g);return}}if(P.hd[g]){numNext(g);return}const fi=P.f[g],e=ENG[fi],li=P.li[g];if(li<0)return;
  if(P.leg[g]<P.nleg[g]){const ed=LK[LEGS[g*12+P.leg[g]]];const o=MK.get(ed.from.f+'|'+ed.from.mi);joinQ(g,o)}
  else{P.ph[g]=PH.WALK;e.setGoal(li,P.gx[g],P.gz[g])}}
 // 줄: 맨 뒤 자리로 걸어감(줄에 들어간 것은 입 4 m 안에 왔을 때 — 그 전엔 걷기)
 function joinQ(g,o){P.q[g]=-2;P.ph[g]=PH.WALK;P.qo=P.qo||[];P.qo[g]=o;P.qs=P.qs||new Int16Array(CAP).fill(-1);P.qs[g]=-1;ENG[P.f[g]].setGoal(P.li[g],o.m.x,o.m.z)}
 function takeSpot(g,o,k){if(P.qs[g]>=0&&o.own[P.qs[g]]===g)o.own[P.qs[g]]=-1;o.own[k]=g;P.qs[g]=k;const sp=o.spots[k];ENG[P.f[g]].setGoal(P.li[g],sp[0],sp[1])}
 function inQ(g,o){/* 기다리는 무리에 듦: 비어 있는 가장 가까운 자리(0번은 차례 온 사람) — 없으면 입 쪽으로 계속 붙음 */let best=-1,bd=1e9;for(let k=1;k<o.spots.length;k++){if(o.own[k]>=0)continue;const d=Math.hypot(o.spots[k][0]-P.x[g],o.spots[k][1]-P.z[g]);if(d<bd){bd=d;best=k}}
  P.q[g]=1;P.ph[g]=PH.QUEUE;o.q.push(g);if(o.q.length>stat.queueMax)stat.queueMax=o.q.length;if(best>=0)takeSpot(g,o,best)}
 function arrive(fi,g){if(g<0)return;const o=P.qo&&P.qo[g];
  if(P.q[g]===-2&&o){inQ(g,o);return}
  if(P.q[g]===1)return;/* 줄 자리 도착(머리면 tick에서 탐) */
  if(P.leave[g]&&P.f[g]===P.gf[g]){/* 출입구 도착 → 나감 */offFloor(g);P.alive[g]=0;stat.left++;return}
  if(P.keepT[g]){P.keepT[g]=0;P.ph[g]=P.act[g]===ACT.SIT||P.act[g]===ACT.WC?PH.SIT:PH.SHOP;return}
  const a=P.act[g];if(a===ACT.SIT||a===ACT.WC){P.ph[g]=PH.SIT;P.t[g]=T[0]+(a===ACT.SIT?20+rnd()*40:30+rnd()*60)}else{P.ph[g]=PH.SHOP;P.t[g]=T[0]+(a===ACT.LOOK?3+rnd()*5:5+rnd()*15)}}
 const T=new Float64Array(1);
 // ---- 에스컬 길: 입 → 끝(차선) → 반대 끝(차선) → 도착 입 ----
 const ESCG=new Map();function escGeom(ed){let g=ESCG.get(ed);if(g)return g;const lo=ed.dir==='up'?ed.from.f:ed.to.f;const F=fls[lo].Fdata;let Es=null;for(const c of F.cores||[])for(const q of c.parts||[])if(q.k==='esc'&&(c.id+'.'+q.n)===ed.id)Es=q.esc;
  const A_=fls[ed.from.f].mouths[ed.from.mi],B_=fls[ed.to.f].mouths[ed.to.mi];const lane=ed.dir==='up'?Es.well.up.lane:Es.well.down.lane;const of=Es.lanes[lane].off;
  const near=(m)=>{let b=0,bd=1e9;for(let k=0;k<2;k++){const d=Math.hypot(Es.ends[k][0]-m.x,Es.ends[k][1]-m.z);if(d<bd){bd=d;b=k}}return Es.ends[b]};
  const e0=near(A_),e1=near(B_);const ux=e1[0]-e0[0],uz=e1[1]-e0[1],ul=Math.hypot(ux,uz)||1,IN=.4,LO=.9;/* 끝에서 안쪽 0.4 m·차선 가운데 0.9 m(몸이 승강로 칸 안) */
  const flA=fls[ed.from.f],flB=fls[ed.to.f];
  const P1=[e0[0]+ux/ul*IN+of[0]*LO,e0[1]+uz/ul*IN+of[1]*LO],P2=[e1[0]-ux/ul*IN+of[0]*LO,e1[1]-uz/ul*IN+of[1]*LO];
  const a=wpath(flA,[A_.x,A_.z],P1),b=wpath(flB,P2,[B_.x,B_.z]);/* 입 ↔ 디딤판: 0.25 m 격자(걷는 칸·포털 칸)로 이은 꺾인 길 — 모서리 벽 안 지남 */
  const p=a.concat(b);const i1=a.length-1,i2=a.length;const cum=[0];for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));
  const yA=fls[ed.from.f].y,yB=fls[ed.to.f].y;g={p,cum,yA,yB,L:cum[cum.length-1],L1:cum[i1],L2:cum[i2],riders:[],last:-1e9,fiA:FI[ed.from.f],fiB:FI[ed.to.f]};ESCG.set(ed,g);return g}
 function escPos(g,s,o,who){if(s<0&&who>=0){/* 줄 머리 자리 → 입 */const L=-P.s0[who]||1e-6,t=1-(-s)/L;o[0]=P.sx[who]+(g.p[0][0]-P.sx[who])*t;o[1]=P.sz[who]+(g.p[0][1]-P.sz[who])*t;o[2]=g.yA;return o}if(s<0)s=0;const p=g.p,c=g.cum,n=p.length;let k=1;while(k<n-1&&s>c[k])k++;const t=Math.max(0,Math.min(1,(s-c[k-1])/((c[k]-c[k-1])||1)));o[0]=p[k-1][0]+(p[k][0]-p[k-1][0])*t;o[1]=p[k-1][1]+(p[k][1]-p[k-1][1])*t;
  /* 높이: 끝 쪽 2.2 m 평평 → 30° 경사 → 2.2 m 평평 */const u=s-g.L1,Lr=g.L2-g.L1,a=2.2,b=Lr-2.2;const r=u<=a?0:u>=b?1:(u-a)/(b-a);o[2]=g.yA+(g.yB-g.yA)*r;return o}
 const TMP=[0,0,0];
 // 잔 격자 길(걷는 칸·포털 몸 칸, 8방향) — 곧게 보이는 점만 남김. 못 찾으면 곧은 선
 function wpath(fl,A0,B0){const ok=k=>k>=0&&(fl.cust[k]===1||fl.isP[k]===1);const ka=fl.kAt(A0[0],A0[1]),kb=fl.kAt(B0[0],B0[1]);if(!ok(ka)||!ok(kb))return[A0,B0];
  const W=fl.W,prv=new Map([[ka,-1]]);const q=[ka];let h=0,found=false;while(h<q.length&&q.length<40000){const k=q[h++];if(k===kb){found=true;break}const i=k%W,j=(k/W)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const n=(j+dj)*W+(i+di);if(prv.has(n)||!ok(n))continue;if(di&&dj&&(!ok(j*W+i+di)||!ok((j+dj)*W+i)))continue;prv.set(n,k);q.push(n)}}
  if(!found)return[A0,B0];const cells=[];for(let k=kb;k>=0;k=prv.get(k))cells.push(k);cells.reverse();const pts=cells.map(k=>[fl.cx(k),fl.cz(k)]);pts[0]=A0;pts[pts.length-1]=B0;
  const vis=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);for(let t=0;t<=L;t+=.05)if(!ok(fl.kAt(a[0]+dx/L*t,a[1]+dz/L*t)))return false;return true};
  const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!vis(pts[i],pts[j]))j--;out.push(pts[j]);i=j}return out}
 // ---- EV 카 ----
 const CARS=new Map();function carOf(ed){let c=CARS.get(ed.id);if(c)return c;
  const stops=new Set();for(const e of LK)if(e.k==='ev'&&e.id===ed.id){stops.add(FI[e.from.f]);stops.add(FI[e.to.f])}
  // 카 자리: 서는 층마다 그 층 승강로 칸으로 셈(층마다 승강로 칸이 다를 수 있음) — 자리 수 = 층마다 센 것 중 가장 적은 것과 표준 인승 중 작은 것
  const mkSlots=(fi)=>{const fl=fls[names[fi]];const cells=[];for(let k=0;k<fl.W*fl.H;k++){if(!fl.isP[k])continue;const r=fl.reg[k];if(r<0||fl.REG[r].id!==ed.id)continue;cells.push(k)}
   const inR=(x,z)=>{const k=fl.kAt(x,z);if(k<0||!fl.isP[k])return false;const r=fl.reg[k];return r>=0&&fl.REG[r].id===ed.id};
   const e_=LK.find(e=>e.k==='ev'&&e.id===ed.id&&(FI[e.from.f]===fi||FI[e.to.f]===fi));const m=e_?(FI[e_.from.f]===fi?fls[e_.from.f].mouths[e_.from.mi]:fls[e_.to.f].mouths[e_.to.mi]):null;
   const door=m?[m.x-m.out[0]*.8,m.z-m.out[1]*.8]:[0,0];let mx=0,mz=0;for(const k of cells){mx+=fl.cx(k);mz+=fl.cz(k)}mx/=cells.length||1;mz/=cells.length||1;
   const edgeD=(x,z)=>{let d=9;for(let a=0;a<16;a++){const ux=Math.cos(a*Math.PI/8),uz=Math.sin(a*Math.PI/8);for(let r=.05;r<1.5;r+=.05)if(!inR(x+ux*r,z+uz*r)){if(r<d)d=r;break}}return d};
   /* 자리마다 문까지 곧은 길이 다른 자리와 0.52 m 넘게 떨어지게(서 있는 사람 사이로 드나듦) — 문에서 먼 자리부터 고름 */
   const segD=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1e-9;let t=((px-ax)*vx+(pz-az)*vz)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(ax+vx*t-px,az+vz*t-pz)};
   const cand=[];for(const k of cells){const x=fl.cx(k),z=fl.cz(k);if(edgeD(x,z)<.3)continue;if(Math.hypot(x-door[0],z-door[1])<.7)continue;let ok=true;for(let t=0;t<=1;t+=.05)if(!inR(x+(door[0]-x)*t,z+(door[1]-z)*t)&&Math.hypot(x+(door[0]-x)*t-door[0],z+(door[1]-z)*t-door[1])>.3){ok=false;break}if(ok)cand.push([x,z,Math.hypot(x-door[0],z-door[1])])}
   cand.sort((a,b)=>b[2]-a[2]);const sl=[];for(const c_ of cand){const [x,z]=c_;if(!sl.every(q=>Math.hypot(q[0]-x,q[1]-z)>=.62))continue;if(!sl.every(q=>segD(q[0],q[1],x,z,door[0],door[1])>=.52&&segD(x,z,q[0],q[1],door[0],door[1])>=.52))continue;sl.push([x,z])}
   let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;for(const k of cells){const x=fl.cx(k),z=fl.cz(k);bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}const sw=Math.max(bx1-bx0,bz1-bz0)+fl.cs,sh=Math.min(bx1-bx0,bz1-bz0)+fl.cs;
   const std=sw>=2.75-1e-6&&sh>=2.6-1e-6?24:sw>=2.4-1e-6&&sh>=2.4-1e-6?18:15;/* 승강로 크기 → 표준 인승(검사기 evCap과 같음) */return{sl,mid:[mx,mz],std}};
  const SF={};let ncap=1e9,std=24;for(const fi of stops){SF[fi]=mkSlots(fi);ncap=Math.min(ncap,SF[fi].sl.length);std=Math.min(std,SF[fi].std)}
  const fi0=[...stops][0];
  c={id:ed.id,stops:[...stops].sort((a,b)=>a-b),SF,get slots(){return this.SF[this.at].sl},get mid(){return this.SF[this.at].mid},cap:Math.max(0,Math.min(ncap,std)),std,at:fi0,st:0,t:0,to:-1,dir:0,occ:new Int16Array(Math.max(1,ncap)).fill(-1)};CARS.set(ed.id,c);return c}
 // ---- 틱 ----
 function step(dt){T[0]+=dt;const now=T[0];numAcc+=dt;if(numAcc>=1){numAcc-=1;numStep(now)}if(PEND.length)showPending();
  // 1) 평지 엔진에 '바깥 몸'(에스컬 위 바닥 가까운 사람·EV 카 안 사람) 알림 → 평지 엔진 틱
  for(let fi=0;fi<NF;fi++){const xs=[],zs=[];for(let g=0;g<CAP;g++){if(!P.alive[g]||P.hd[g]||P.li[g]>=0)continue;if((P.ph[g]===PH.ESC||P.ph[g]===PH.EV||P.wait[g])&&P.f[g]===fi&&Math.abs(P.y[g]-fy(fi))<.9){xs.push(P.x[g]);zs.push(P.z[g])}}ENG[fi].obs(xs.length,xs,zs);ENG[fi].tick(dt)}
  for(let g=0;g<CAP;g++){if(!P.alive[g]||P.li[g]<0)continue;const A=ENG[P.f[g]].A,li=P.li[g];P.x[g]=A.x[li];P.z[g]=A.z[li];P.y[g]=fy(P.f[g])}
  // 2) 구경 끝 → 다음 목표 / 나가기
  for(let g=0;g<CAP;g++){if(!P.alive[g]||P.hd[g]||(P.ph[g]!==PH.SHOP&&P.ph[g]!==PH.SIT)||now<P.t[g])continue;if(CL[0]||P.stops[g]===0||!setDest(g))setExit(g)}
  // 2.5) 기다리러 오는 사람: 입 3.6 m 안이면 무리에 듦 · 자리 없던 사람은 빈자리 생기면 감 · 차례(맨 앞)면 0번(입) 자리로
  for(let g=0;g<CAP;g++){if(!P.alive[g]||P.q[g]!==-2||P.li[g]<0)continue;const o=P.qo[g];if(Math.hypot(P.x[g]-o.m.x,P.z[g]-o.m.z)<5.0)inQ(g,o)}
  for(const o of MK.values()){if(!o.q.length)continue;const h=o.q[0];let go=true;
   if(o.m.k==='ev'&&P.li[h]>=0){/* EV: 카가 이 층에 문 열고 서 있고, 드나드는 사람이 없고, 자리가 있을 때만 문 앞으로 */const ed=LK[LEGS[h*12+P.leg[h]]];const c=carOf(ed);go=c.at===o.fi&&c.st===1&&!carBusy(c);if(go){let n=0;for(const q of c.occ)if(q>=0)n++;go=n<c.cap}}
   if(go&&P.li[h]>=0&&P.qs[h]!==0&&o.own[0]<0)takeSpot(h,o,0);
   /* 차례 온 사람이 입 자리에 3 s 넘게 못 감(앞이 막힘): 입 자리·가는 길 가운데 0.8 m 안 사람에게 비켜 달라고 */
   if(P.li[h]>=0&&P.qs[h]===0){const sp=o.spots[0],d=Math.hypot(P.x[h]-sp[0],P.z[h]-sp[1]);P.hw=P.hw||new Float32Array(CAP);if(d>.45){P.hw[h]+=dt;if(P.hw[h]>3){const e=ENG[o.fi];e.nudge(sp[0],sp[1],.8);e.nudge((sp[0]+P.x[h])/2,(sp[1]+P.z[h])/2,.8);P.hw[h]=1.5}}else P.hw[h]=0}
   for(let k=1;k<o.q.length;k++){const g=o.q[k];if(P.qs[g]>=0||P.li[g]<0)continue;for(let s_=1;s_<o.spots.length;s_++)if(o.own[s_]<0){takeSpot(g,o,s_);break}}}
  // 3) 줄: 머리가 입 자리에 섰으면 탐
  for(const o of MK.values()){if(!o.q.length)continue;const g=o.q[0];if(P.li[g]<0||P.qs[g]!==0)continue;const sp=o.spots[0];if(Math.hypot(P.x[g]-sp[0],P.z[g]-sp[1])>.45)continue;
   const ed=LK[LEGS[g*12+P.leg[g]]];
   if(ed.k==='stair'){if(now<o.next)continue;o.next=now+STAIR_GAP;popQ(o);offFloor(g);P.q[g]=-1;P.ph[g]=PH.STAIR;P.t[g]=now+STAIR_T*Math.max(1,ed.floors);stat.stairs++}
   else if(ed.k==='esc'){const G_=escGeom(ed);if(now-G_.last<ESC_GAP/WALK_V+.2)continue;let ok=true;for(const r of G_.riders)if(P.s[r]<ESC_GAP+.1)ok=false;if(!ok)continue;
    G_.last=now;P.sx[g]=P.x[g];P.sz[g]=P.z[g];popQ(o);offFloor(g);P.q[g]=-1;P.ph[g]=PH.ESC;P.s[g]=-Math.hypot(P.x[g]-G_.p[0][0],P.z[g]-G_.p[0][1]);P.s0[g]=P.s[g];G_.riders.push(g);P.car[g]=-1;stat.esc++}
   else if(ed.k==='ev'){const c=carOf(ed);if(c.at!==o.fi||c.st!==1)continue;{/* 문으로는 한 사람씩: 누가 드나드는 중이거나 내릴 사람이 남았으면 아직 안 탐(줄에서 기다림) */let busy=false;for(const q of c.occ){if(q<0)continue;if(P.s[q]>0&&P.s[q]<1)busy=true;else if(FI[LK[LEGS[q*12+P.leg[q]]].to.f]===c.at&&P.s[q]<1)busy=true}if(busy)continue}let nin=0;for(const q of c.occ)if(q>=0)nin++;const free=nin<c.cap?c.occ.indexOf(-1):-1;if(free<0)continue;/* 이 카가 이 사람 갈 층에 서나 */if(!c.stops.includes(FI[ed.to.f]))continue;
    P.sx[g]=P.x[g];P.sz[g]=P.z[g];popQ(o);offFloor(g);P.q[g]=-1;c.occ[free]=g;P.slot[g]=free;P.car[g]=c.stops.length;P.ph[g]=PH.EV;P.s[g]=.001;P.carObj=P.carObj||[];P.carObj[g]=c;c.t=Math.max(c.t,now+1.5);stat.ev++}}
  // 4) 계단 속 → 도착
  for(let g=0;g<CAP;g++){if(!P.alive[g]||P.hd[g]||P.ph[g]!==PH.STAIR||now<P.t[g])continue;const ed=LK[LEGS[g*12+P.leg[g]]];const m=fls[ed.to.f].mouths[ed.to.mi];const fi=FI[ed.to.f];
   if(!HV[fi]){numArrive(g,fi,m.x,m.z);continue}
   if(arriveAt(g,fi,m)){P.leg[g]++;nextTarget(g)}else{stat.spawnWait++;stat.wStair=(stat.wStair||0)+1}}
  // 5) 에스컬 탄 사람
  for(const [ed,G_] of ESCG){for(let k=0;k<G_.riders.length;k++){const g=G_.riders[k];const v=P.s[g]<G_.L1||P.s[g]>G_.L2?WALK_V:ESC_V;let ns=P.s[g]+v*dt;
    if(k>0){const ah=G_.riders[k-1];if(ns>P.s[ah]-ESC_GAP)ns=Math.max(P.s[g],P.s[ah]-ESC_GAP)}/* 앞사람과 0.8 m(디딤판 위에선 같은 속도라 안 줄어듦) */
    if(ns>=G_.L){ns=G_.L;escPos(G_,ns,TMP,g);if(toFloor(g,G_.fiB,TMP[0],TMP[1],TMP[0],TMP[1])){G_.riders.splice(k,1);k--;P.leg[g]++;P.wait[g]=0;nextTarget(g);continue}P.wait[g]=1;stat.spawnWait++;stat.wEscEnd=(stat.wEscEnd||0)+1}
    if((ns<G_.L1||ns>G_.L2)&&ns>P.s[g]){escPos(G_,ns,TMP,g);const fiH=ns<G_.L1?G_.fiA:G_.fiB;if(!ENG[fiH].freeWalk(TMP[0],TMP[1])||!extFree(g,fiH,TMP[0],TMP[1])){P.wait[g]=1;P.wt=P.wt||new Float32Array(CAP);P.wt[g]+=dt;if(P.wt[g]>.8)ENG[fiH].nudge(TMP[0],TMP[1],.8);continue}if(P.wt)P.wt[g]=0;P.wait[g]=0;}/* 평평한 끝(바닥)에선 걷는 사람과 겹치지 않을 때만 */
    const y0=P.y[g];P.s[g]=ns;escPos(G_,ns,TMP,g);P.x[g]=TMP[0];P.z[g]=TMP[1];P.y[g]=TMP[2];if(ed.dir==='up'?P.y[g]<y0-1e-6:P.y[g]>y0+1e-6)stat.escRev++;
    P.f[g]=ns<(G_.L1+G_.L2)/2?G_.fiA:G_.fiB;
    if(!HV[P.f[g]]){/* 안 보이는 층 쪽 절반으로 넘어감 → 숫자로(남은 거리 / 0.5 m/s 뒤 도착) */G_.riders.splice(k,1);k--;P.hd[g]=1;P.ns[g]=3;P.t[g]=now+(G_.L-ns)/ESC_V;ev_('hide',g);continue}
    if(!HV[G_.fiA]&&!HV[G_.fiB]){G_.riders.splice(k,1);k--;P.hd[g]=1;P.ns[g]=3;P.t[g]=now+(G_.L-ns)/ESC_V;ev_('hide',g);continue}}}
  // 6) EV 카
  for(const c of CARS.values()){
   const inCar=[];for(let s=0;s<c.occ.length;s++)if(c.occ[s]>=0)inCar.push(c.occ[s]);if(inCar.length>stat.evMax)stat.evMax=inCar.length;
   if(c.st===0){/* 섬: 내릴 사람 있거나 이 층 줄에 사람이 있으면 문 엶, 아니면 갈 층 고름 */const here=reqAt(c,c.at);const off=inCar.some(g=>FI[LK[LEGS[g*12+P.leg[g]]].to.f]===c.at);
    if(here||off){c.st=1;c.t=now+EV_OPEN}
    else{const tgt=pickStop(c,inCar);if(tgt>=0){c.st=3;c.to=tgt;c.t=now+EV_START+EV_FLOOR*Math.abs(c.stops.indexOf(tgt)-c.stops.indexOf(c.at));c.dir=Math.sign(tgt-c.at);stat.evTrips++}}}
   else if(c.st===1){/* 문 열림: 문으로는 한 번에 한 사람(내릴 사람 먼저) — 자리 ↔ 문 ↔ 줄 머리 자리/내려 설 자리, 걸음 1.2 m/s 남짓 */
     let mover=-1;for(const g of inCar)if(P.s[g]>0&&P.s[g]<1){mover=g;break}
     if(mover<0){for(const g of inCar){const ed=LK[LEGS[g*12+P.leg[g]]];if(FI[ed.to.f]!==c.at||P.s[g]>=1)continue;/* 내릴 사람: 설 자리 먼저 찾음(옆 0.6~1.5 m 빈 걷는 칸) */const m=fls[ed.to.f].mouths[ed.to.mi];const sp=[m.x,m.z];/* 내려서 문 앞 길 끝(입 자리)까지 — 기다리는 사람은 옆에 있음 */P.ax[g]=sp[0];P.az[g]=sp[1];P.s[g]=.001;mover=g;break}}
     if(mover<0){for(const g of inCar){const ed=LK[LEGS[g*12+P.leg[g]]];if(FI[ed.to.f]===c.at||P.s[g]>=1)continue;P.s[g]=.001;mover=g;break}}
     if(mover>=0){const g=mover;const ed=LK[LEGS[g*12+P.leg[g]]];const off=FI[ed.to.f]===c.at;const m=off?fls[ed.to.f].mouths[ed.to.mi]:fls[ed.from.f].mouths[ed.from.mi];const sl=c.slots[P.slot[g]],dr=[m.x-m.out[0]*.8,m.z-m.out[1]*.8];
      const W_=off?[sl,dr,[P.ax[g],P.az[g]]]:[[P.sx[g],P.sz[g]],dr,sl];/* 자리 ↔ 문 곧게(다른 자리와 0.52 m 넘게 떨어진 길만 자리로 골랐음) */const NW=W_.length,Ls=[0];for(let k=1;k<NW;k++)Ls.push(Ls[k-1]+Math.hypot(W_[k][0]-W_[k-1][0],W_[k][1]-W_[k-1][1]));const L=Ls[NW-1]||1;
      const d=Math.min(L,P.s[g]*L+1.1*dt);let k=1;while(k<NW-1&&d>Ls[k])k++;const u=(d-Ls[k-1])/((Ls[k]-Ls[k-1])||1);const nx=W_[k-1][0]+(W_[k][0]-W_[k-1][0])*u,nz=W_[k-1][1]+(W_[k][1]-W_[k-1][1])*u;
      const fl_=fls[names[c.at]],kk=fl_.kAt(nx,nz);const outside=kk>=0&&!fl_.isP[kk];let hitIn=false;for(const q of inCar)if(q!==g&&Math.hypot(P.x[q]-nx,P.z[q]-nz)<.5&&Math.hypot(P.x[q]-nx,P.z[q]-nz)<Math.hypot(P.x[q]-P.x[g],P.z[q]-P.z[g]))hitIn=true;
      if(hitIn||(outside&&(!ENG[c.at].freeWalk(nx,nz)||!extFree(g,c.at,nx,nz)))){c.t=Math.max(c.t,now+.6);c.blk=(c.blk||0)+dt;/* 카 안 다른 사람·문 밖 걷는 사람과 겹치면 기다림 */if(c.blk>.8&&outside)ENG[c.at].nudge(nx,nz,.8);/* 문 밖에 서 있는 사람(줄·구경)에게 비켜 달라고 */
       /* 내리는 사람이 문 밖에서 1 s 넘게 막힘: 지금 자리(걷는 칸이면)에서 바로 걷기로 — 줄 맨 앞 사람과 서로 기다리지 않게 */
       if(off&&c.blk>1){const k0=fl_.kAt(P.x[g],P.z[g]);if(k0>=0&&!fl_.isP[k0]&&Math.hypot(P.x[g]-dr[0],P.z[g]-dr[1])>.75&&toFloor(g,c.at,P.x[g],P.z[g],P.x[g],P.z[g])){c.occ[P.slot[g]]=-1;P.slot[g]=-1;P.leg[g]++;P.wait[g]=0;P.s[g]=0;c.blk=0;nextTarget(g)}}}
      else{P.s[g]=d/L;P.x[g]=nx;P.z[g]=nz;c.t=Math.max(c.t,now+.6);c.blk=0}
      if(P.s[g]>=1&&off){if(toFloor(g,c.at,P.x[g],P.z[g],P.x[g],P.z[g])){c.occ[P.slot[g]]=-1;P.slot[g]=-1;P.leg[g]++;P.wait[g]=0;P.s[g]=0;nextTarget(g)}else{P.s[g]=.999;P.wait[g]=1;stat.spawnWait++;stat.wEvEnd=(stat.wEvEnd||0)+1}}}
     if(now>=c.t&&mover<0&&!reqAt(c,c.at,true)){c.st=2;c.t=now+EV_CLOSE}}
   else if(c.st===2){if(now>=c.t){c.st=0;const tgt=pickStop(c,inCar);if(tgt>=0&&tgt!==c.at){c.st=3;c.to=tgt;c.t=now+EV_START+EV_FLOOR*Math.abs(c.stops.indexOf(tgt)-c.stops.indexOf(c.at));stat.evTrips++}}}
   else if(c.st===3){/* 감: 안 사람 안 보임 — 닿으면 그 층 카 자리에(안 보이는 층이면 내릴 사람은 숫자로) */if(now>=c.t){c.at=c.to;c.st=0;if(!HV[c.at]){for(const g of inCar){const ed=LK[LEGS[g*12+P.leg[g]]];if(FI[ed.to.f]===c.at){c.occ[P.slot[g]]=-1;P.slot[g]=-1;const m=fls[ed.to.f].mouths[ed.to.mi];numArrive(g,c.at,m.x,m.z)}}continue}for(const g of inCar){P.s[g]=FI[LK[LEGS[g*12+P.leg[g]]].to.f]===c.at?0:1;/* 여기서 내릴 사람만 0(문까지 걸음 다시), 계속 탈 사람은 1 */P.f[g]=c.at;P.y[g]=fy(c.at);const s_=c.slots[P.slot[g]];P.x[g]=s_[0];P.z[g]=s_[1]}}}}}
 function carBusy(c){for(const q of c.occ){if(q<0)continue;if(P.s[q]>0&&P.s[q]<1)return true;if(FI[LK[LEGS[q*12+P.leg[q]]].to.f]===c.at&&P.s[q]<1)return true}return false}
 function reqAt(c,fi,boardOnly){const n=names[fi];for(const o of MK.values()){if(o.fi!==fi||!o.q.length)continue;const g=o.q[0];const ed=LK[LEGS[g*12+P.leg[g]]];if(ed.k==='ev'&&ed.id===c.id&&c.stops.includes(FI[ed.to.f])){if(!boardOnly)return true;const sp=o.spots[0];let nin=0;for(const q of c.occ)if(q>=0)nin++;if(nin<c.cap&&P.q[g]===1&&P.li[g]>=0&&Math.hypot(P.x[g]-sp[0],P.z[g]-sp[1])<2.5)return true}}return false}
 function pickStop(c,inCar){/* 같은 방향 가까운 층 먼저(내릴 곳·부르는 곳) */const want=new Set();for(const g of inCar)want.add(FI[LK[LEGS[g*12+P.leg[g]]].to.f]);for(const fi of c.stops)if(fi!==c.at&&reqAt(c,fi))want.add(fi);if(!want.size)return -1;
  let best=-1,bd=1e9;for(const fi of want){const d=fi-c.at;const pen=c.dir&&Math.sign(d)!==c.dir?100:0;if(Math.abs(d)+pen<bd){bd=Math.abs(d)+pen;best=fi}}return best}
 function popQ(o){const g=o.q.shift();if(P.qs[g]>=0&&o.own[P.qs[g]]===g)o.own[P.qs[g]]=-1;P.qs[g]=-1}
 // ---- 손님 들어오기(1F 등 바깥 출입구에서) ----
 function enter(){if(CL[0])return false;const g=freeGid();if(g<0)return false;const L=[];for(let fi=0;fi<NF;fi++)for(const x of exitsOf(fi))L.push([fi,x]);if(!L.length)return false;const [fi,x]=L[Math.floor(rnd()*L.length)];
  P.alive[g]=1;P.leg[g]=0;P.nleg[g]=0;P.q[g]=-1;P.wait[g]=0;P.car[g]=-1;P.slot[g]=-1;P.hd[g]=0;P.ns[g]=0;P.keepT[g]=0;if(!HV[fi]){/* 안 보이는 층 출입구로 들어옴 = 숫자로 */P.hd[g]=1;P.f[g]=fi;P.x[g]=x.x;P.z[g]=x.z;P.y[g]=fy(fi)}else if(!toFloor(g,fi,x.x,x.z,x.x,x.z)){P.alive[g]=0;return false}stat.entered++;P.stops[g]=1+Math.floor(rnd()*4);P.exitW[g]=0;if(!setDest(g))setExit(g);return true}
 function seed0(n){/* 처음 장면: 층마다 손님 걷는 곳 아무 데(시험용 — t0 장면은 생김 검사 안 함) */let k=0;for(let t=0;t<n*20&&k<n;t++){const fi=Math.floor(rnd()*NF),fl=fls[names[fi]];let big=0;for(let c=1;c<fl.LC.sz.length;c++)if(fl.LC.sz[c]>fl.LC.sz[big])big=c;
   const c=Math.floor(rnd()*fl.W*fl.H);if(fl.LC.id[c]!==big)continue;const g=freeGid();if(g<0)break;P.alive[g]=1;P.q[g]=-1;P.car[g]=-1;P.slot[g]=-1;P.hd[g]=0;P.ns[g]=0;P.keepT[g]=0;if(!HV[fi]){P.hd[g]=1;P.f[g]=fi;P.x[g]=fl.cx(c);P.z[g]=fl.cz(c);P.y[g]=fy(fi)}else if(!toFloor(g,fi,fl.cx(c),fl.cz(c),fl.cx(c),fl.cz(c))){P.alive[g]=0;continue}stat.entered++;P.stops[g]=1+Math.floor(rnd()*4);P.exitW[g]=0;if(!setDest(g))setExit(g);k++}return k}
 // ---- 보이는 사람(녹화·그림): cb(gid, 층이름, x, y, z, ph) ----
 // ---- 안 보이는 층(숫자 장부, 1 Hz) — 보는 층만 몸으로 돌리고 나머지 층 사람은 시계로만 ----
 const HV=new Uint8Array(NF).fill(1);const EVQ=[];const ev_=(k,g)=>EVQ.push([k,g,names[P.f[g]]]);let numAcc=0;
 const WSPD=1.15,waitT=ed=>ed.k==='ev'?12+rnd()*10:ed.k==='esc'?3:1,rideT=ed=>ed.k==='stair'?STAIR_T*Math.max(1,ed.floors):ed.k==='esc'?(ESCG.has(ed)?ESCG.get(ed).L/ESC_V:34):EV_START+EV_FLOOR*Math.max(1,ed.floors)+EV_OPEN;
 function numWalk(g,tx,tz){P.ns[g]=0;P.sx[g]=P.x[g];P.sz[g]=P.z[g];P.ax[g]=tx;P.az[g]=tz;P.t0[g]=T[0];P.t[g]=T[0]+Math.hypot(tx-P.x[g],tz-P.z[g])*1.3/WSPD;P.ph[g]=PH.WALK}
 function numNext(g){/* 숫자 걷기 시작: 다음 포털 입 또는 마지막 목표 */if(P.leg[g]<P.nleg[g]){const ed=LK[LEGS[g*12+P.leg[g]]];const m=fls[ed.from.f].mouths[ed.from.mi];numWalk(g,m.x,m.z)}else numWalk(g,P.gx[g],P.gz[g])}
 function numArrive(g,fi,x,z){/* 포털로 (안 보이는) 층 fi 도착 */if(!P.hd[g])ev_('hide',g);P.hd[g]=1;P.f[g]=fi;P.x[g]=x;P.z[g]=z;P.y[g]=fy(fi);P.leg[g]++;P.wait[g]=0;nextTarget(g)}
 function numStep(now){for(let g=0;g<CAP;g++){if(!P.alive[g]||!P.hd[g])continue;
   if(P.ns[g]===0&&now>=P.t[g]){P.x[g]=P.ax[g];P.z[g]=P.az[g];if(P.leg[g]<P.nleg[g]){const ed=LK[LEGS[g*12+P.leg[g]]];P.ns[g]=2;P.ph[g]=PH.QUEUE;P.t[g]=now+waitT(ed)}
    else if(P.leave[g]&&P.f[g]===P.gf[g]){P.alive[g]=0;P.hd[g]=0;stat.left++}else{P.ns[g]=1;const a=P.act[g];P.ph[g]=a===ACT.SIT||a===ACT.WC?PH.SIT:PH.SHOP;P.t[g]=now+(a===ACT.SIT?20+rnd()*40:a===ACT.WC?30+rnd()*60:a===ACT.LOOK?3+rnd()*5:5+rnd()*15)}}
   else if(P.ns[g]===1&&now>=P.t[g]){if(CL[0]||P.stops[g]===0||!setDest(g))setExit(g)}
   else if(P.ns[g]===2&&now>=P.t[g]){const ed=LK[LEGS[g*12+P.leg[g]]];P.ns[g]=3;P.ph[g]=ed.k==='stair'?PH.STAIR:ed.k==='esc'?PH.ESC:PH.EV;P.t[g]=now+rideT(ed)}
   else if(P.ns[g]===3&&now>=P.t[g]){const ed=LK[LEGS[g*12+P.leg[g]]];const fi=FI[ed.to.f],m=fls[ed.to.f].mouths[ed.to.mi];
    if(!HV[fi]){numArrive(g,fi,m.x,m.z);continue}
    /* 보이는 층으로 도착: 몸으로 — 계단·EV는 입 옆, 에스컬은 내리는 끝(입) */let ok=false;if(ed.k==='esc'){ok=toFloor(g,fi,m.x,m.z,m.x,m.z)}else ok=arriveAt(g,fi,m);
    if(ok){P.hd[g]=0;P.ns[g]=0;ev_('show',g);P.leg[g]++;nextTarget(g)}else stat.spawnWait++}}}
 // 사람을 숫자로(보던 층을 안 보게 될 때)
 function toHidden(g){const now=T[0];const ph=P.ph[g];
  if(ph===PH.ESC){for(const G_ of ESCG.values()){const k=G_.riders.indexOf(g);if(k>=0){G_.riders.splice(k,1);P.hd[g]=1;P.ns[g]=3;P.t[g]=now+Math.max(0,G_.L-P.s[g])/ESC_V}}ev_('hide',g);return}
  if(ph===PH.EV){const c=P.carObj[g];if(c){const ed=LK[LEGS[g*12+P.leg[g]]];if(P.slot[g]>=0&&c.occ[P.slot[g]]===g)c.occ[P.slot[g]]=-1;P.slot[g]=-1;if(FI[ed.to.f]===c.at&&c.st!==3){P.hd[g]=1;P.ns[g]=0;const m=fls[ed.to.f].mouths[ed.to.mi];P.x[g]=m.x;P.z[g]=m.z;P.leg[g]++;numNext(g)}else{P.hd[g]=1;P.ns[g]=3;P.t[g]=now+(c.st===3?Math.max(1,c.t-now):0)+EV_START+EV_FLOOR*Math.abs(FI[ed.to.f]-c.at)+EV_OPEN}}ev_('hide',g);P.s[g]=0;return}
  if(ph===PH.STAIR){return}/* 계단 속은 원래 안 보임 — 도착할 때 층을 봄 */
  if(P.li[g]<0)return;ev_('hide',g);const wasQ=P.q[g];const o=P.qo&&P.qo[g];if(wasQ!==-1)leaveQ(g);offFloor(g);P.hd[g]=1;
  if(ph===PH.SHOP||ph===PH.SIT){P.ns[g]=1;return}/* 머무는 시각 그대로 */
  if(wasQ===1&&o){const ed=LK[LEGS[g*12+P.leg[g]]];P.ns[g]=2;P.ph[g]=PH.QUEUE;P.t[g]=now+waitT(ed);return}
  numNext(g)}
 // 숫자 → 몸(안 보던 층을 보게 될 때 '자리 맞춤'): 걷던 사람은 출발점→목표 사이 진행만큼, 머물던 사람은 목표 옆, 기다리던 사람은 기다림 자리. 둘레 3 m 안 빈 칸(겹침 0)
 function freeNear(fi,x,z){const fl=fls[names[fi]],e=ENG[fi];for(let r=0;r<=3.01;r+=.25){const n=r?Math.max(6,Math.round(r*12)):1;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;const kk=fl.kAt(px,pz);if(kk<0||!fl.cust[kk]||fl.LC.id[kk]!==BIGC[fi])continue;if(e.freeFor(-1,px,pz)&&extFree(-1,fi,px,pz,.2525))return[px,pz]}}return null}
 function toShown(g){const fi=P.f[g],now=T[0];if(P.ns[g]===3)return false;/* 타는 중이면 내릴 때 */
  let tx,tz;if(P.ns[g]===0){const u=Math.max(0,Math.min(1,(now-P.t0[g])/Math.max(.1,P.t[g]-P.t0[g])));tx=P.sx[g]+(P.ax[g]-P.sx[g])*u;tz=P.sz[g]+(P.az[g]-P.sz[g])*u}else if(P.ns[g]===1){tx=P.gx[g];tz=P.gz[g]}else{tx=P.x[g];tz=P.z[g]}
  const sp=freeNear(fi,tx,tz);if(!sp)return false;if(!toFloor(g,fi,sp[0],sp[1],sp[0],sp[1]))return false;P.hd[g]=0;ev_('show',g);
  if(P.ns[g]===1){P.keepT[g]=1;ENG[fi].setGoal(P.li[g],sp[0],sp[1]);return true}
  if(P.ns[g]===2){const ed=LK[LEGS[g*12+P.leg[g]]];const o=MK.get(ed.from.f+'|'+ed.from.mi);joinQ(g,o);inQ(g,o);return true}
  nextTarget(g);return true}
 function setVisible(list){const want=new Uint8Array(NF);for(const n of list)if(FI[n]!=null)want[FI[n]]=1;
  for(let fi=0;fi<NF;fi++){if(HV[fi]&&!want[fi]){HV[fi]=0;{const k=PEND.indexOf(fi);if(k>=0)PEND.splice(k,1)}for(let g=0;g<CAP;g++)if(P.alive[g]&&!P.hd[g]&&P.f[g]===fi)toHidden(g)}}
  for(let fi=0;fi<NF;fi++){if(!HV[fi]&&want[fi]){HV[fi]=1;PEND.push(fi)}}}
 const PEND=[];/* 보이게 된 층: 자리 맞춤은 틱마다(빈자리 없으면 다음 틱) */
 function showPending(){for(let k=0;k<PEND.length;k++){const fi=PEND[k];if(!HV[fi]){PEND.splice(k,1);k--;continue}let left=0;for(let g=0;g<CAP;g++)if(P.alive[g]&&P.hd[g]&&P.f[g]===fi&&P.ns[g]!==3){if(!toShown(g))left++}if(!left){PEND.splice(k,1);k--}}}
 // ---- 폐점: 새 손님 안 받음, 모두 나가기(타는 중·줄 선 사람은 이번 포털을 마치거나 줄에서 빠져 바로) ----
 const CL=new Uint8Array(1);
 function leaveQ(g){const o=P.qo&&P.qo[g];if(!o)return;const k=o.q.indexOf(g);if(k>=0)o.q.splice(k,1);if(P.qs&&P.qs[g]>=0&&o.own[P.qs[g]]===g)o.own[P.qs[g]]=-1;if(P.qs)P.qs[g]=-1;P.q[g]=-1}
 function close(){/* 폐점 안내 방송: 새 손님 없음, 남은 들를 곳 0 — 지금 하던 것(가던 곳·구경·줄·탐)은 마치고 나감. 구경 중이면 남은 시간 0~60 s로 줄임(한꺼번에 몰려 나가지 않게) */
  CL[0]=1;for(let g=0;g<CAP;g++){if(!P.alive[g])continue;P.stops[g]=0;if((P.ph[g]===PH.SHOP||P.ph[g]===PH.SIT)&&P.t[g]>T[0]+60)P.t[g]=T[0]+rnd()*60}}
 function visible(cb){for(let g=0;g<CAP;g++){if(!P.alive[g]||P.hd[g]||!HV[P.f[g]])continue;const ph=P.ph[g];if(ph===PH.STAIR)continue;if(ph===PH.EV){const c=P.carObj[g];if(c.st===3)continue}
   cb(g,names[P.f[g]],P.x[g],P.y[g],P.z[g],P.wait[g]?'ride':PHN[ph])}}
 function inTr(g){return P.hd[g]?(P.ns[g]===3||P.ph[g]===PH.STAIR):(P.ph[g]===PH.STAIR||(P.ph[g]===PH.EV&&P.carObj&&P.carObj[g]&&P.carObj[g].st===3))}/* 층 넘는 중(계단 속·가는 EV·숫자로 타는 중) */
 function ledger(){let inside=0;const hidden={};for(let g=0;g<CAP;g++){if(!P.alive[g])continue;inside++;if(inTr(g))continue;if(P.hd[g]||!HV[P.f[g]]){const n=names[P.f[g]];hidden[n]=(hidden[n]||0)+1}}return{in:stat.entered,out:stat.left,inside,hidden}}/* 안 보이는 층 = 숫자로만 있는 사람(타는 중은 '층 넘는 중') */
 return{P,ENG,CARS,ESCG,MK,LK,stat,extFree,setVisible,events:EVQ,get visibleFloors(){return names.filter((n,i)=>HV[i])},step,enter,seed0,visible,ledger,names,close,get closed(){return !!CL[0]},get t(){return T[0]}}}
const API={create,PH};G.DEPT_AI_BLDG=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
