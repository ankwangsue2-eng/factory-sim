// 백화점 사람·차 움직임 공통 엔진(dept_ai_core.js) — 2026-12-14 소장님계정(AI 움직임 담당), 설계 근거 = 도안팀 회의 1214(회의결과.md ②).
// 원칙: 엔진 하나가 모든 층을 자료(FloorSpec)만 보고 돌림 — 층 이름으로 나누는 줄 0. 시계 = 받은 dt만(브라우저는 SIM.G.dt, 시각 기록은 SIM.now()), 판단은 20 Hz 고정 걸음.
//  Zero-GC: 만들 때 한 번 잡은 배열(Float32Array 등)만 고쳐 씀 — step·flush 안에서 새 객체 0.
// 지금 범위(1단계): ① FloorSpec 뽑기(dept_build nav → 층 ID·원점·보행 격자·문 쌍(d._lobby 전실)·차로·칸·횡단보도·램프) ② 이중 자동문 전실 1인 하드 인터록 + 더미 사람 양방향 통과.
//  두 문 동시 열림 0: 문 목표를 열 때마다 반대 문이 '실제로 닫힘(u=0)·목표 0'인지 봄(아니면 거절, 셈). 타임아웃으로 통행권을 바꾸는 줄 없음(기다림 시간은 기록만).
//  차(목표칸 선점·일방통행 예약·DEPT_PGUIDE.park)는 2단계, 사람 100명(nav.nodes + 1.0 m 흐름장 + 0.25 m 국소 충돌)은 3단계.
// 켜기: 주소에 ?ai=1 일 때만(기본 꺼짐 — 폰 게임에 안 보임). 그림은 7메서드 어댑터(docs/dept/ai/어댑터_규격.md) — 지금은 더미(원기둥+머리 상자 InstancedMesh 1개).
// 검사: node tools/dept_ai_check.js (고정 시드 20 × 가속 30분) · 자료 점검표: node tools/dept_ai_spec.js
(function(G){'use strict';
const ON=(()=>{try{return typeof location!=='undefined'&&/[?&]ai=1(&|$)/.test(location.search||'')}catch(e){return false}})();
const C={NONE:0,BLK:1,WALK:2,LANE:3,STALL:4,STAFF:5,LINK:6,BAND:7,XWALK:8};
const walkC=c=>c===C.WALK||c===C.LINK||c===C.BAND||c===C.XWALK;/* 손님이 걷는 칸(직원 전용 5 뺌) */
const BODY_R=.25,LEAF_T=.03,TICK=.05;/* 몸 반지름(어깨 0.5 m) · 문짝 반두께 · 판단 걸음 20 Hz */
const doorKey=p=>p[0].toFixed(2)+','+p[1].toFixed(2);/* dept_park.js doorKey와 같음 */

// ---------- ① FloorSpec: dept_build nav(+층 자료 F)에서 자동 추출 ----------
function spec(nav,F){F=F||{};const pk=F.park||null;
 const doors=(nav.doors||[]).filter(d=>!d.skip).map(d=>({id:doorKey(d.p),a:d.a,b:d.b,p:d.p,w:d.w,axis:d.dir,kind:d.kind,lobby:d.lobby||null}));
 const pairs=[];for(const d of doors){const L=d.lobby;if(!L||!L.two||!d.axis)continue;/* 이중문 = 바람막이 전실(dept_park autoDoor 2겹): 문 A = 주차장 쪽(d.p), 문 B = 안쪽(d.p + 안쪽 × DV) */
  pairs.push({id:d.id,room:L.room,p0:d.p.slice(),p1:[d.p[0]+L.ix*L.DV,d.p[1]+L.iz*L.DV],inV:[L.ix,L.iz],ax:d.axis.slice(),w:d.w,hw:d.w/2,DV:L.DV,side:[d.id+'|0',d.id+'|1']})}
 return{id:nav.F||F.n,y:nav.y!=null?nav.y:F.y,h:nav.h!=null?nav.h:F.h,origin:[nav.x0,nav.z0],
  grid:{x0:nav.x0,z0:nav.z0,cs:nav.cs,W:nav.W,H:nav.H,code:nav.code},C,
  nodes:nav.nodes||[],links:nav.links||[],doors,pairs,
  lobbyDoors:doors.filter(d=>d.lobby).length,
  stalls:nav.stalls||[],xw:nav.xw||[],zebras:nav.zebras||[],drive:nav.drive||null,
  oneway:pk&&pk.oneway||[],ramps:{x:nav.rampX||[],list:pk&&pk.rampList||[],poly:pk&&pk.ramps||{}},park:!!pk}}
// 자료 점검(23개 층): 빠진 것 목록 — 주차층이면 차로·칸·횡단보도·램프·일방통행도 있어야
function audit(S){const miss=[];const g=S.grid;if(!g||!g.code||!g.W)miss.push('보행 격자');else{let w=0;for(let k=0;k<g.code.length;k++)if(walkC(g.code[k]))w++;if(!w)miss.push('걷는 칸 0')}
 if(!S.nodes.length)miss.push('nav.nodes(길 마디)');if(!S.doors.length)miss.push('문');
 if(S.park){if(!S.stalls.length)miss.push('주차 칸');if(!S.oneway.length)miss.push('일방통행 차로');if(!S.xw.length)miss.push('횡단보도');if(!S.ramps.x.length&&!S.ramps.list.length)miss.push('램프');if(!S.drive)miss.push('차 격자(drive)');if(!S.lobbyDoors)miss.push('로비 자동문(_lobby)')}
 return miss}

// ---------- ② 엔진 ----------
// opt: seed, cap(사람 최대), rate([최소,최대] 평균 도착 간격 s), cancelP(전실 안에서 되돌아갈 확률), openT·closeT(문 열고 닫는 데 s), speed(m/s)
// 문 밖 길(줄·나가는 길)은 문 앞에서 곧게, 막히면 한 번 꺾어(ㄱ자) 격자로 찾음 — 오른쪽 통행: 들어가는 줄 lat +0.45 / 나오는 길 −0.45(진행 방향 기준 서로 안 겹침).
//  꺾일 땐 두 길이 도로 차선처럼 나란히(안쪽 길이 먼저 꺾음). 길 위 사람은 길이 s(문에서 잰 거리)로 1차원 이동 → 줄 = 앞사람 뒤.
function create(S,opt){opt=opt||{};const cap=opt.cap||48,speed=opt.speed||1.2,openT=opt.openT||1.2,closeT=opt.closeT||1.5,cancelP=opt.cancelP==null?0:opt.cancelP;
 const SD=new Uint32Array([(opt.seed>>>0)||1]);const rnd=()=>{SD[0]=Math.imul(SD[0],1664525)+1013904223;return SD[0]/4294967296};/* 씨앗도 배열에(큰 정수 상자 안 생김) */
 const g=S.grid;const codeAt=(x,z)=>{const i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);return(i<0||j<0||i>=g.W||j>=g.H)?0:g.code[j*g.W+i]};
 const EXT=opt.ext||null,DONE=opt.onDone||null;let deferF=false;const LANE=.45,Q0=1.0,QS=.8,SEP=2*BODY_R+.1,NEED=opt.singleFile?Q0+SEP+.26:Q0+QS+SEP+.4,MAXL=9.5;/* 9.5: 문 바로 앞 건널목(5.4 m)을 건너 나타날 자리까지(2단계) */
 const P=[];for(const q of S.pairs){const wx=(lat,dep)=>q.p0[0]+q.inV[0]*dep+q.ax[0]*lat,wz=(lat,dep)=>q.p0[1]+q.inV[1]*dep+q.ax[1]*lat;
  const ok2=(lat,dep)=>walkC(codeAt(wx(lat,dep),wz(lat,dep)));
  const inside=(()=>{for(let t=.3;t<=q.DV-.3;t+=.25)for(const lat of [-LANE,0,LANE])if(!ok2(lat,t))return false;return true})();
  // 한 쪽(side 0 = 주차장 쪽 문 A 밖, 1 = 로비 쪽 문 B 밖)의 길 찾기: w = 문에서 바깥으로 잰 거리
  const dOf=(side,w)=>side===0?-w:q.DV+w;
  const segOK=(side,l0,w0,l1,w1)=>{const L=Math.hypot(l1-l0,w1-w0)||1e-9,ul=(l1-l0)/L,uw=(w1-w0)/L;for(let t=0;t<=L+1e-6;t+=.2){const l=l0+ul*t,w=w0+uw*t;for(const o of [-BODY_R,0,BODY_R])if(!ok2(l-uw*o,dOf(side,w+ul*o)))return false}return true};
  function laneFor(side){let best=null;
   {let W=0;for(let w=.5;w<=MAXL+1e-6;w+=.25){if(!segOK(side,LANE,.3,LANE,w)||!segOK(side,-LANE,.3,-LANE,w))break;W=w}if(W>=Math.min(5,MAXL))return{sig:0,Wc:W,Le:0,len:W};best={sig:0,Wc:W,Le:0,len:W}}
   for(const sig of [1,-1])for(let Wc=1.2;Wc<=4.01;Wc+=.1){let okL=true;for(const o of [LANE,-LANE]){if(!segOK(side,o,.3,o,Wc-sig*o)){okL=false;break}}if(!okL)break;
    let Le=0;for(let e=1;e<=8.01;e+=.25){let ok=true;for(const o of [LANE,-LANE])if(!segOK(side,o,Wc-sig*o,sig*e,Wc-sig*o)){ok=false;break}if(!ok)break;Le=e}
    const len=Wc+Le;if(Le>=2&&(!best||len>best.len))best={sig,Wc,Le,len}}
   return best}
  const LS=[laneFor(0),laneFor(1)];
  // 길 = 꺾인 선(lat,dep 점 2~3개) + 누적 길이. lanes[side][o: 0 = lat +0.45, 1 = −0.45]
  const mk=(side,oi)=>{const c=LS[side];const o=oi===0?LANE:-LANE;const pts=[o,dOf(side,0)];if(!c)return null;if(c.sig===0)pts.push(o,dOf(side,Math.min(c.Wc,MAXL)));else{const wc=c.Wc-c.sig*o;pts.push(o,dOf(side,wc),c.sig*c.Le,dOf(side,wc))}
   const n=pts.length/2,cum=new Float32Array(n);for(let k=1;k<n;k++)cum[k]=cum[k-1]+Math.hypot(pts[2*k]-pts[2*k-2],pts[2*k+1]-pts[2*k-1]);return{pts:new Float32Array(pts),cum,len:cum[n-1]}};
  const lanes=[[mk(0,0),mk(0,1)],[mk(1,0),mk(1,1)]];
  const okA=!!(LS[0]&&LS[0].len>=NEED),okB=!!(LS[1]&&LS[1].len>=NEED);const ok=inside&&okA&&okB;
  const spn=[ok?Math.min(lanes[0][0].len,lanes[0][1].len)-.25:0,ok?Math.min(lanes[1][0].len,lanes[1][1].len)-.25:0];/* 나타나는·사라지는 자리(길 끝) — 맵 끝 출근은 3단계(지금 더미) */
  const qmax=opt.singleFile?[1,1]:[Math.max(1,Math.floor((spn[0]-Q0-SEP)/QS)+1),Math.max(1,Math.floor((spn[1]-Q0-SEP)/QS)+1)];
  P.push({gf:new Float64Array([q.p0[0],q.p0[1],q.inV[0],q.inV[1],q.ax[0],q.ax[1]])/* 문 틀 좌표(배열 — 매 걸음 함수 호출·숫자 상자 없이 셈) */,q,ok,why:ok?'':(!inside?'전실 안 막힘':'문 앞 걷는 길 짧음 '+(LS[0]?LS[0].len:0).toFixed(1)+'/'+(LS[1]?LS[1].len:0).toFixed(1)),wx,wz,spn,qmax,lanes,LS,
   u:new Float32Array(2),t:new Float32Array(2),st:0,e:-1,x:-1,occ:-1,last:1,refuse:0,reopen:0,passes:new Int32Array(2),cancels:0,
   queue:[new Int16Array(cap),new Int16Array(cap)],qn:new Int16Array(2),next:new Float32Array(2),gap:new Float32Array(2),m:new Float32Array(3)/* 줄 가장 오래 기다림 · 전실 가장 오래 · 들여보낼 자리 기다린 합 */})}
 const ST={IDLE:0,OPEN_E:1,ENTERING:2,CLOSE_E:3,OPEN_X:4,EXITING:5,CLOSE_X:6};
 const PH={FREE:0,QUEUE:1,GRANT:2,ENTER:3,WAIT:4,EXIT:5,LEAVE:6};
 const A={alive:new Uint8Array(cap),pair:new Int16Array(cap),dir:new Uint8Array(cap),ph:new Uint8Array(cap),lat:new Float32Array(cap),dep:new Float32Array(cap),s:new Float32Array(cap),
  yaw:new Float32Array(cap),v:new Float32Array(cap),walk:new Float32Array(cap),t0:new Float32Array(cap),tv:new Float32Array(cap),cancel:new Uint8Array(cap),uid:new Int32Array(cap),tag:new Int32Array(cap).fill(-1)};/* tag = 차 엔진이 넘긴 사람(차 번호, 2단계) — 없으면 −1 */
 const K=new Float64Array(4);/* 0 시각 T · 1 남은 dt · 2·3 길 위 점(lat,dep) — 숫자를 배열에 둬 매 틱 숫자 상자(힙) 안 생김 */let uidN=0,spawnOn=true;const stat={spawned:0,done:0,refuse:0,reopen:0,blockedSpawn:0};
 const laneLat=d=>d===0?LANE:-LANE;/* 0 = 주차장→로비(+dep), 1 = 로비→주차장 */
 const oIdx=d=>d===0?0:1;/* 방향 d의 길(줄도, 나가는 길도 같은 lat) */
 const sgn=d=>d===0?1:-1;
 const doorDep=(p,k)=>k===0?0:p.q.DV;
 // 줄 서는 자리는 횡단보도 밖에만(2단계 S0 — 줄이 건널목에 서 있으면 차가 영영 못 지나감): 문에서 세어 처음 건널목에 닿는 자리 앞까지만 줄(최소 1명).
 {const ZB=(S.xw||[]).map(x=>({x:x.x,z:x.z,c:x.ux/Math.hypot(x.ux,x.uz),s:x.uz/Math.hypot(x.ux,x.uz),hl:x.L/2,hw:x.W/2}));if(ZB.length)for(const p of P){if(!p.ok)continue;for(let side=0;side<2;side++){const L=p.lanes[side][oIdx(side)];
   /* 나타나고 사라지는 자리(길 끝)도 건널목 밖으로: 문에서 길 따라 가다 처음 건널목에 닿기 0.3 m 앞까지(문 앞 Q0+SEP보다 짧아지면 그대로 둠) */
   {const inZ=(x,z)=>ZB.some(q=>{const dx=x-q.x,dz=z-q.z,u=dx*q.c+dz*q.s,v=-dx*q.s+dz*q.c;return Math.abs(u)<q.hl+BODY_R+.1&&Math.abs(v)<q.hw+BODY_R+.1});
    for(let sv=Q0;sv<=p.spn[side];sv+=.1){let hit=false;for(const oi of [0,1]){const L2=p.lanes[side][oi];pt(L2,sv);if(inZ(p.wx(K[2],K[3]),p.wz(K[2],K[3]))){hit=true;break}}
     if(hit){const ns=sv-.3;if(ns>=Q0+SEP){p.spn[side]=ns;p.qmax[side]=Math.max(1,Math.min(p.qmax[side],Math.floor((ns-Q0-SEP)/QS)+1))}
      else{/* 건널목이 문 바로 앞: 건널목을 다 건넌 뒤 0.3 m(길이 되면)에서 나타나고 사라짐 */const LL=Math.min(p.lanes[side][0].len,p.lanes[side][1].len)-.05;for(let s2=sv;s2<=LL;s2+=.1){let in2=false;for(const oi of [0,1]){pt(p.lanes[side][oi],s2);if(inZ(p.wx(K[2],K[3]),p.wz(K[2],K[3]))){in2=true;break}}if(!in2){if(s2+.3<=LL)p.spn[side]=Math.max(p.spn[side],s2+.3);break}}}
      break}}}
   for(let k=0;k<p.qmax[side];k++){pt(L,Q0+QS*k);const x=p.wx(K[2],K[3]),z=p.wz(K[2],K[3]);if(ZB.some(q=>{const dx=x-q.x,dz=z-q.z,u=dx*q.c+dz*q.s,v=-dx*q.s+dz*q.c;return Math.abs(u)<q.hl+BODY_R&&Math.abs(v)<q.hw+BODY_R})){p.qmax[side]=Math.max(1,k);break}}}}}
 
 function pt(L,s){const n=L.cum.length;if(s<=0){K[2]=L.pts[0];K[3]=L.pts[1];return}for(let k=1;k<n;k++){if(s<=L.cum[k]||k===n-1){const a=L.cum[k-1],b=L.cum[k],t=b>a?Math.min(1,(s-a)/(b-a)):1;K[2]=L.pts[2*k-2]+(L.pts[2*k]-L.pts[2*k-2])*t;K[3]=L.pts[2*k-1]+(L.pts[2*k+1]-L.pts[2*k-1])*t;return}}}
 function setT(p,k,v){if(v>0){const o=1-k;if(p.u[o]>0||p.t[o]>0){p.refuse++;stat.refuse++;return false}}p.t[k]=v;return true}/* 하드 인터록 */
 function band(pi,k){const p=P[pi],D=doorDep(p,k),lim=BODY_R+LEAF_T+.02,lw=p.q.hw+BODY_R;for(let i=0;i<cap;i++){if(!A.alive[i]||A.pair[i]!==pi)continue;if(Math.abs(A.dep[i]-D)<lim&&Math.abs(A.lat[i])<lw)return true}return false}
 function freeAt(pi,lat,dep,r,self){for(let i=0;i<cap;i++){if(i===self||!A.alive[i]||A.pair[i]!==pi)continue;const a=A.lat[i]-lat,b=A.dep[i]-dep;if(a*a+b*b<r*r)return false}return true}
 const past=(i,D,sg)=>(A.dep[i]-D)*sg>BODY_R+LEAF_T+.05;
 // 한 걸음을 (nl,nd)로: 다른 사람과 SEP 안으로 더 가까워지면 안 감, 걷는 칸 밖이면 안 감
 function tryTo(i,dt){const nl=K[2],nd=K[3],pi=A.pair[i],p=P[pi];/* 갈 자리는 K[2]·K[3]으로 받음(소수를 인자로 넘기면 매번 숫자 상자가 생김) */
  for(let j=0;j<cap;j++){if(j===i||!A.alive[j]||A.pair[j]!==pi)continue;const a0=A.lat[j]-A.lat[i],b0=A.dep[j]-A.dep[i],a1=A.lat[j]-nl,b1=A.dep[j]-nd;const d1=a1*a1+b1*b1;if(d1<SEP*SEP&&d1<a0*a0+b0*b0){A.v[i]=0;return false}}
  const f=p.gf,gx=f[0]+f[2]*nd+f[4]*nl,gz=f[1]+f[3]*nd+f[5]*nl,ci=Math.floor((gx-g.x0)/g.cs),cj=Math.floor((gz-g.z0)/g.cs);if(ci<0||cj<0||ci>=g.W||cj>=g.H||!walkC(g.code[cj*g.W+ci])){A.v[i]=0;return false}
  if(EXT&&EXT(gx,gz,i)){A.v[i]=0;return false}/* 2단계: 차 엔진 쪽 막힘(차가 잡은 자리·건널목·차에서 내린 사람) */
  const dl=nl-A.lat[i],dd=nd-A.dep[i],s=Math.sqrt(dl*dl+dd*dd);if(s>1e-5)A.yaw[i]=Math.atan2(f[2]*dd+f[4]*dl,f[3]*dd+f[5]*dl);
  A.lat[i]=nl;A.dep[i]=nd;A.v[i]=s/dt;A.walk[i]=(A.walk[i]+s/.7)%1;/* 보폭 0.7 m — 걸은 거리로 발 위상(미끄러짐 0) */return true}
 function move(i,tl,td,dt){const dl=tl-A.lat[i],dd=td-A.dep[i],L=Math.sqrt(dl*dl+dd*dd);if(L<1e-4){A.v[i]=0;return true}const s=Math.min(L,speed*dt);K[2]=A.lat[i]+dl/L*s;K[3]=A.dep[i]+dd/L*s;return tryTo(i,dt)&&s>=L-1e-6}
 // 길 위로: s를 목표 sT 쪽으로
 function moveS(i,L,sT,dt){const d=sT-A.s[i];if(Math.abs(d)<1e-4){A.v[i]=0;return true}const ns=A.s[i]+Math.sign(d)*Math.min(Math.abs(d),speed*dt);pt(L,ns);if(tryTo(i,dt)){A.s[i]=ns;return Math.abs(sT-ns)<1e-4}return false}
 function spawn(pi,side,tag){const p=P[pi];if(p.qn[side]>=p.qmax[side]){stat.blockedSpawn++;return false}const d=side;const L=p.lanes[side][oIdx(d)];pt(L,p.spn[side]);const lat=K[2],dep=K[3];
  if(!freeAt(pi,lat,dep,SEP+.05,-1)){stat.blockedSpawn++;return false}
  if(EXT&&EXT(p.wx(lat,dep),p.wz(lat,dep),-1,tag==null?-1:tag)){stat.blockedSpawn++;return false}/* 차 엔진 쪽(차 칸·내린 사람)도 비었나 */
  let i=-1;for(let k=0;k<cap;k++)if(!A.alive[k]){i=k;break}if(i<0){stat.blockedSpawn++;return false}
  A.alive[i]=1;A.pair[i]=pi;A.dir[i]=d;A.ph[i]=PH.QUEUE;A.lat[i]=lat;A.dep[i]=dep;A.s[i]=p.spn[side];A.v[i]=0;A.walk[i]=0;A.t0[i]=K[0];A.tv[i]=-1;A.cancel[i]=rnd()<cancelP?1:0;A.uid[i]=++uidN;A.yaw[i]=0;A.tag[i]=tag==null?-1:tag;if(A.tag[i]>=0)A.cancel[i]=0;
  p.queue[side][p.qn[side]++]=i;stat.spawned++;return true}
 function ready(h){return h>=0&&Math.abs(A.s[h]-Q0)<.06}/* 줄 머리가 문 앞 자리에 섰나 */
 function qShift(p,side){const Q=p.queue[side];for(let k=1;k<p.qn[side];k++)Q[k-1]=Q[k];p.qn[side]--}
 const landFree=(pi,d,self)=>{const p=P[pi],side=d===0?1:0;pt(p.lanes[side][oIdx(d)],Q0);return freeAt(pi,K[2],K[3],SEP+.2,self)};/* 건너편 도착 자리(나가는 길 첫 자리) */
 function tick(dt){K[0]+=dt;
  for(let pi=0;pi<P.length;pi++){const p=P[pi];if(!p.ok)continue;
   if(spawnOn)for(let s=0;s<2;s++){if(p.gap[s]===0)p.gap[s]=(opt.rate?opt.rate[0]+rnd()*(opt.rate[1]-opt.rate[0]):8+rnd()*10);if(K[0]>=p.next[s]){spawn(pi,s);p.next[s]=K[0]+p.gap[s]*(.4+rnd()*1.2)}}
   for(let k=0;k<2;k++){const r=p.t[k]>p.u[k]?dt/openT:-dt/closeT;if(p.u[k]!==p.t[k]){let u=p.u[k]+r;if((r>0&&u>=p.t[k])||(r<0&&u<=p.t[k]))u=p.t[k];p.u[k]=u}}/* 문 실제 위치 u → 목표 t */
   const o=p.occ;
   switch(p.st){
    case ST.IDLE:{let pick=-1;const h0=p.qn[0]?p.queue[0][0]:-1,h1=p.qn[1]?p.queue[1][0]:-1;
     const r0=ready(h0),r1=ready(h1);
     if(r0&&r1)pick=p.last===0?1:0;/* 동시 도착 = 직전 통과의 반대 방향 먼저 */else if(r0)pick=0;else if(r1)pick=1;
     if(pick>=0){const h=pick===0?h0:h1,d=A.dir[h];
      if(landFree(pi,d,h)&&!band(pi,0)&&!band(pi,1)&&setT(p,d===0?0:1,1)){qShift(p,pick);p.occ=h;p.e=d===0?0:1;A.ph[h]=PH.GRANT;p.m[0]=Math.max(p.m[0],K[0]-A.t0[h]);p.st=ST.OPEN_E}else p.m[2]+=dt}
     break}
    case ST.OPEN_E:if(p.u[p.e]>=1){A.ph[o]=PH.ENTER;p.st=ST.ENTERING}break;
    case ST.ENTERING:if(past(o,doorDep(p,p.e),sgn(A.dir[o]))){p.st=ST.CLOSE_E;A.tv[o]=K[0]}break;
    case ST.CLOSE_E:{const k=p.e;if(band(pi,k)){if(p.t[k]===0&&p.u[k]>0){if(setT(p,k,1)){p.reopen++;stat.reopen++}}}else p.t[k]=0;/* 닫히는 중 문짝 자리에 몸이 걸치면 그 문만 다시 엶 */
     if(p.u[k]===0&&p.t[k]===0&&A.ph[o]===PH.WAIT){let d=A.dir[o];if(A.cancel[o]){const rd=1-d;if(landFree(pi,rd,o)){A.dir[o]=rd;d=rd;A.cancel[o]=0;p.cancels++}}/* 전실 안에서 되돌아감: 원래 입구 쪽 자리 확보 뒤 같은 인터록으로 */
      const x=d===0?1:0;if(landFree(pi,d,o)&&setT(p,x,1)){p.x=x;p.st=ST.OPEN_X}}/* 나갈 자리가 차 있으면 전실 안에서 기다림 — 시간 넘었다고 문을 바꾸지 않음 */
     break}
    case ST.OPEN_X:if(p.u[p.x]>=1){A.ph[o]=PH.EXIT;p.st=ST.EXITING}break;
    case ST.EXITING:if(past(o,doorDep(p,p.x),sgn(A.dir[o]))){p.st=ST.CLOSE_X;p.m[1]=Math.max(p.m[1],K[0]-A.tv[o]);p.passes[A.dir[o]]++}break;
    case ST.CLOSE_X:{const k=p.x;if(band(pi,k)){if(p.t[k]===0&&p.u[k]>0){if(setT(p,k,1)){p.reopen++;stat.reopen++}}}else p.t[k]=0;
     if(p.u[k]===0&&p.t[k]===0){p.last=A.dir[o];p.occ=-1;p.e=p.x=-1;p.st=ST.IDLE}break}}
   for(let s=0;s<2;s++){const Q=p.queue[s];for(let k=0;k<p.qn[s];k++){const i=Q[k];moveS(i,p.lanes[s][oIdx(A.dir[i])],Q0+QS*k,dt)}}/* 줄: 자기 번호 자리로 */
  }
  for(let i=0;i<cap;i++){if(!A.alive[i])continue;const p=P[A.pair[i]],ph=A.ph[i],d=A.dir[i];
   if(ph===PH.ENTER){if(move(i,0,p.q.DV/2,dt))A.ph[i]=PH.WAIT}
   else if(ph===PH.EXIT){const side=d===0?1:0,L=p.lanes[side][oIdx(d)];pt(L,Q0);if(move(i,K[2],K[3],dt)){A.ph[i]=PH.LEAVE;A.s[i]=Q0}}/* 문 지나 나가는 길 첫 자리까지 */
   else if(ph===PH.LEAVE){const side=d===0?1:0,L=p.lanes[side][oIdx(d)];if(moveS(i,L,p.spn[side],dt)||(A.v[i]===0&&p.spn[side]-A.s[i]<.9)){/* 길 끝 0.9 m 안에서 막히면(끝에 다른 사람이 서 있음) 거기서 나감 — 사라지는 자리 근처 */A.alive[i]=0;A.ph[i]=PH.FREE;stat.done++;if(A.tag[i]>=0&&DONE){const tg=A.tag[i];A.tag[i]=-1;DONE(tg,d,p.wx(A.lat[i],A.dep[i]),p.wz(A.lat[i],A.dep[i]),A.pair[i])}}}
   else if(ph===PH.WAIT||ph===PH.GRANT)A.v[i]=0}}
 function step(dt){if(!(dt>0))return;K[1]+=Math.min(dt,1);while(K[1]>=TICK){K[1]-=TICK;tick(TICK)}}
 function flush(ad){if(!ad)return;for(let pi=0;pi<P.length;pi++){const p=P[pi];if(!p.ok)continue;ad.setDoor(p.q.id,0,p.u[0]);ad.setDoor(p.q.id,1,p.u[1])}
  for(let i=0;i<cap;i++){if(!A.alive[i])continue;const p=P[A.pair[i]];ad.setPose(i,p.wx(A.lat[i],A.dep[i]),0,p.wz(A.lat[i],A.dep[i]),A.yaw[i]);ad.setWalk(i,A.v[i],A.walk[i])}if(!deferF)ad.flush()}/* deferF: 같은 사람 어댑터를 차 엔진도 쓰면 flush는 차 엔진이 틀마다 1번(S0 ①) */
 function busy(){for(let i=0;i<cap;i++)if(A.alive[i])return true;return false}
 return{S,P,A,ST,PH,stat,step,tick,flush,busy,cap,stop(){spawnOn=false},
  deferFlush(on){deferF=!!on},/* 차 엔진 setDoors가 켬 — 사람 id는 문 사람 0..cap−1, 내린 사람 cap..(차 엔진이 더함) */
  spawnTagged:(pi,side,tag)=>!!P[pi]&&P[pi].ok&&spawn(pi,side,tag),/* 차에서 내린 사람을 줄에 넣음(줄이 차거나 자리가 차 있으면 false — 다음 틱에 다시) */
  spot:(pi,side,d)=>{const p=P[pi];pt(p.lanes[side][oIdx(d)],p.spn[side]);return[p.wx(K[2],K[3]),p.wz(K[2],K[3])]},/* 줄 시작(나타나는) 자리 — 차 엔진 걷는 길 목표 */
  pos:(i,o)=>{const p=P[A.pair[i]];o[0]=p.wx(A.lat[i],A.dep[i]);o[1]=p.wz(A.lat[i],A.dep[i]);return o},get t(){return K[0]},BODY_R,LEAF_T,
  info(){return P.map(p=>({id:p.q.id,room:p.q.room,ok:p.ok,why:p.why,lane:p.LS.map(c=>c?(c.sig?`ㄱ자 ${c.Wc}+${c.Le}`:`곧게 ${c.Wc}`):'없음'),st:p.st,u:[p.u[0],p.u[1]],passes:[p.passes[0],p.passes[1]],refuse:p.refuse,reopen:p.reopen,cancels:p.cancels,maxWait:+p.m[0].toFixed(1),maxDwell:+p.m[1].toFixed(1),q:[p.qn[0],p.qn[1]]}))}}}

// ---------- ③ 더미 그림 어댑터(7메서드) — 원기둥 몸 + 머리 상자 InstancedMesh 1개(그리기 1번). 문짝 = DEPT_PARK.setDoor ----------
function dummyAdapter(T3,cap){cap=cap||48;let im=null,grp=null;const seen=new Uint8Array(cap),M=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),V=new T3.Vector3(),SC=new T3.Vector3(1,1,1),Z=new T3.Matrix4().makeScale(0,0,0);const bob=new Float32Array(cap);
 const geo=(()=>{const a=new T3.CylinderGeometry(.2,.22,1.4,10).toNonIndexed();a.translate(0,.7,0);const b=new T3.BoxGeometry(.24,.26,.24).toNonIndexed();b.translate(0,1.56,0);const c=new T3.BoxGeometry(.12,.08,.1).toNonIndexed();c.translate(0,1.52,.14);/* 코(보는 쪽 표시) */
  const n=a.attributes.position.count+b.attributes.position.count+c.attributes.position.count;const p=new Float32Array(n*3),nr=new Float32Array(n*3);let o=0;for(const q of [a,b,c]){p.set(q.attributes.position.array,o*3);nr.set(q.attributes.normal.array,o*3);o+=q.attributes.position.count;q.dispose()}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(nr,3));g.computeBoundingSphere();return g})();
 const mat=new T3.MeshLambertMaterial({color:0xffffff});
 return{
  attach(floorGroup){grp=floorGroup;im=new T3.InstancedMesh(geo,mat,cap);im.name='ai_people';im.frustumCulled=false;const c=new T3.Color();for(let i=0;i<cap;i++){im.setMatrixAt(i,Z);im.setColorAt(i,c.set(i%2?'#D9824A':'#3F8F8A'))}im.instanceMatrix.needsUpdate=true;grp.add(im)},
  setDoor(id,side,u){const PK=G.DEPT_PARK;if(PK&&PK.setDoor)PK.setDoor(id,side,u)},
  setPose(id,x,y,z,yaw){if(!im||id<0||id>=cap)return;seen[id]=1;E.set(0,yaw,0);Q.setFromEuler(E);V.set(x,y+bob[id],z);M.compose(V,Q,SC);im.setMatrixAt(id,M)},
  setWalk(id,v,ph){if(id<0||id>=cap)return;bob[id]=v>.05?Math.abs(Math.sin(ph*Math.PI*2))*.04:0},
  setDrive(){},
  flush(){if(!im)return;for(let i=0;i<cap;i++){if(!seen[i])im.setMatrixAt(i,Z);seen[i]=0}im.instanceMatrix.needsUpdate=true},
  dispose(){if(im){if(grp)grp.remove(im);im.dispose();im=null}grp=null}}}

// ---------- ④ 층별 주차 점유 저장소(단일 원천) — 2단계(광수 12/14 11:21·11:25 '남은 대수 판 전부가 실제 차와 같은 원천') ----------
// 층 이름 → 칸 목록(층 자료 F에서 셈 — 손 숫자 없음) + 칸마다 차 있음(0/1). 보는 층이 아니어도 그대로 남음(층 바꿔도 안 지워짐).
//  손님 주차층(F.park): F.park.stalls 중 발렛 아닌 칸(다 발렛이면 발렛 칸) = dept_build가 DEPT_PGUIDE.setStalls에 넘기는 칸과 같은 것(칸 번호 i = F.park.stalls 순서).
//  지하1층 직원 주차(B1): dept_b1back.spStalls(F) 중 빗금(dead) 아닌 칸.
//  차를 세우고 빼는 곳은 차 엔진 하나(DEPT_PGUIDE.park → LOT.park). 판(DEPT_PGUIDE 층 판·구역 판·유도등, dept_yard 램프 입구 판·직원 판)은 전부 여기를 읽음.
//  AI 꺼짐(?ai=1 없음)이면 아무도 안 세움 → 남은 대수 = 실제 칸 수.
const LOT=(()=>{const R={};let ver=1;const want=new Set();
 const ctr=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return[(a+c)/2,(b+d)/2]};
 function make(n){const F=(G.DEPT_FLOORS||{})[n];if(!F)return null;let L=null;
  if(F.park&&F.park.stalls){const all=F.park.stalls.map((s,i)=>({i,t:s.t||'',c:ctr(s.p[0])}));const cu=all.filter(q=>q.t!=='발렛');L=cu.length?cu:all}
  else if(F.kind==='식품관'){const B=G.DEPT_B1BACK||(typeof require==='function'?(()=>{try{return require('./dept_b1back.js')}catch(e){return null}})():null);if(!B||!B.spStalls)return null;
   L=B.spStalls(F).filter(q=>!q.dead).map((q,i)=>({i,t:q.t||'',c:[(q.x0+q.x1)/2,(q.z0+q.z1)/2]}))}
  if(!L)return null;const ix=new Int32Array(L.reduce((m,q)=>Math.max(m,q.i+1),0)).fill(-1);L.forEach((q,k)=>{ix[q.i]=k});
  return{n,list:L,ix,occ:new Uint8Array(L.length),filled:0}}
 function get(n){let r=R[n];if(r)return r;r=make(n);if(r){R[n]=r;ver++;return r}
  if(!want.has(n)&&G.DEPT&&G.DEPT.load){want.add(n);try{G.DEPT.load(n).then(()=>{want.delete(n);if(get(n))ver++}).catch(()=>want.delete(n))}catch(e){want.delete(n)}}return null}/* 층 자료가 아직 안 왔으면 불러 옴(그동안 null) */
 const find=(r,c)=>{let b=-1,bd=.3;for(let k=0;k<r.list.length;k++){const q=r.list[k].c,d=Math.hypot(q[0]-c[0],q[1]-c[1]);if(d<bd){bd=d;b=k}}return b};
 return{get,
  cap:n=>{const r=get(n);return r?r.list.length:null},
  filled:n=>{const r=get(n);return r?r.filled:null},
  free:n=>{const r=get(n);return r?r.list.length-r.filled:null},
  /* i = F.park.stalls 번호(직원 주차는 목록 번호) */isOcc:(n,i)=>{const r=get(n);if(!r||i<0||i>=r.ix.length)return false;const k=r.ix[i];return k>=0&&!!r.occ[k]},
  /* c = 칸 가운데 [x,z](0.3 m 안 가장 가까운 칸) 또는 칸 번호 i. 바뀌면 ver +1. 돌려줌: 목록 번호(없으면 −1) */
  park(n,c,on){const r=get(n);if(!r)return -1;const k=typeof c==='number'?(c>=0&&c<r.ix.length?r.ix[c]:-1):find(r,c);if(k<0)return -1;const v=on?1:0;if(r.occ[k]!==v){r.occ[k]=v;r.filled+=v?1:-1;ver++}return k},
  reset(n){const r=R[n];if(r){r.occ.fill(0);r.filled=0;ver++}},
  get ver(){return ver},_R:R}})();

const AI={on:ON,LOT,C,BODY_R,LEAF_T,TICK,doorKey,spec,audit,create,dummyAdapter,cur:null,
 /* 성능 자(tools/dept_fps.js)가 읽는 엔진 시간: 0 지난 틀 ms · 1 합 · 2 틀 수 · 3 가장 긴 ms — perfReset()으로 0 */perf:new Float64Array(4),perfReset(){AI.perf.fill(0)}};
G.DEPT_AI=AI;if(typeof module!=='undefined'&&module.exports)module.exports=AI;

})(globalThis);
;(function(G){
'use strict'
// R21 · all colours sRGB. Atlas row order and IDs are stable across level hand-offs.
// Hair, knit or coat, sleeve, leg/skirt, shirt, shoes, proportions. Units in mm.
const wardrobe=[
 ['미화','apron','bun',0xc9b99f,0xdcd8d0,0x353536],
 ['발렛','vest','wave',0x38363a,0xfff5e4,0x302f30,1],
 ['방재','rescue','bun',0x74523e,0x674e3d,0x2c2e37],
 ['보안','tie','bun',0x35353e,0x383940,0x35343c],
 ['사무','office','wave',0xbdbab4,0xbab8b1,0x917962,1],
 ['시설','tool','crop',0x684c38,0x674936,0x293348,1],
 ['안내데스크 바지','silk','bun',0xf6e9d5,0xffeedb,0x353238],
 ['안내데스크 치마','silk','bun',0xffefdd,0xffefdd,0x39363a,0,1],
 ['영화관','pop','pony',0x37373b,0x39383a,0x313137],
 ['조리','chef','cook',0xf9f7f2,0xfcfcfa,0x28282b],
 ['주차안내','traffic','cap',0x30313a,0x30303a,0x292930,1],
 ['판매 브랜드 바지','knit','bun',0x252429,0x242328,0x282729],
 ['판매 브랜드 치마','knit','bun',0x252429,0x232327,0x282828,0,1],
 ['판매 직영 바지','business','bun',0x3f3f46,0x43434a,0x35353f],
 ['판매 직영 치마','business','bun',0x3d3d44,0x414148,0x414145,0,1]
]
const looks=[
 ['long','zip','c7a47e/34516b/fff1da'],['crop','zip','27364d/9c896c/c4c4c2',1],['curl','coat','777351/39362f/ffe9cd'],['silver','puff','303849/84705b/8ca8bc',1],
 ['bob','coat','cebca3/212637/ffffef'],['crop','zip','4b4641/8d775e/f9f4e7',1],['bun','coat','986866/322c28/e2b59b'],['crop','puff','263449/2d4153/9f958b',1],
 ['wave','zip','1e2e47/283b54/dfdbd5',1],['pony','zip','dfcab3/95aabc/ffffff'],['crop','puff','393a30/897760/9bb0c2',1],['grey','coat','a57571/302e2e/edcbb4'],
 ['long','card','b19a83/f5e2c5/f9ebd1',0,1],['crop','check','234044/25252b/333b3f',1],['bun','knit','bf916a/393330/d3a071'],['silver','longcoat','776e62/484133/313037',1],
 ['bob','zip','d6bea2/1f293c/26334b',0,1],['crop','puff','515239/3e3933/343331',1],['bob','longcoat','bf8a5c/31302d/ffedda'],['silver','card','651c27/342d28/afbdcc',1],
 ['wave','hood','a4a39d/222224/888789',1],['bob','longcoat','c3aa91/38536b/535735'],['crop','knit','1c2a48/b19776/cad5e7',1],['grey','puff','3a4540/2e2d28/c48e87'],
 ['fringe','zip','53718d/b4684f/fbe9cf',0,1],['wave','zip','cfb696/222839/353130',1],['long','check','232937/58504e/ffead7'],['silver','coat','594235/433e2e/92847a',1],
 ['buzz','zip','50573b/2e2c29/f4e9ce',1],['wave','vest','c89e73/ece1c9/fff2da',0,1],['crop','vest','2b3848/82684c/bdbbb2',1],['grey','longcoat','65202a/37312a/efd3b2']
]
function dressed(face,outfit=face,hair=face){
 const staff=face<15,ent=staff?wardrobe[face]:looks[outfit-15]
 let [name,cut,haircut,coat,sleeve,leg,male=0,skirt=0]=ent,inner=0xfff4e4
 if(!staff){
  const a=looks[face-15];male=a[3]||0;name='손님 '+(face-14);haircut=looks[hair-15][0];skirt=ent[4]||0
  ;[coat,leg,inner]=ent[2].split('/').map(v=>parseInt(v,16));sleeve=cut==='vest'?inner:coat
 }
 const hairCol=['grey','silver'].includes(haircut)?[0xa19d96,0xc1bfbc,0x8c857e][face%3]:[0x45322b,0x29201b,0x4d3427,0x352825,0x382b29][face%5]
 const shoe=face===8||[0,4,8,9,20,24,28].includes(outfit-15)?0xf4ecdc:face===4||(!staff&&face%3===0)?0x643820:0x272529
 return {face,name,cut,haircut,coat,sleeve,leg,male,skirt,inner,hairCol,shoe,staff,
  height:(male?1.748:1.631)+(staff?((face*7)%4)*.012:((face*7)%9-4)*.015),width:(male?1.126:1)+(!staff?(face%4-1)*.027:0)}
}
const IMG=new Image(),atlasReady=new Promise((yes,no)=>{IMG.onload=()=>yes(true);IMG.onerror=()=>no(Error('21 · face atlas'))})
// The plaza can animate distant silhouettes before loading any face images.
let request21,painted21=false
function ready21(){
 if(!request21)request21=G.Loader18.run('인물 얼굴',['faces21']).then(()=>atlasReady).catch(e=>{request21=null;throw e})
 return request21
}
function feed21(data){IMG.src=data}
// Uniform IDs remain stable for hand-off, badges and props. Only the portrait
// and the hair are personalised. Slots 15..46 are the eight reference sheets.
const profiles22=[[15,19,'bun',0x352620],[24,29,'bob',0x49342a],[31,36,'fringe',0x2f2627],[41,41,'long',0x492b20],[44,44,'curl',0x251e20]]
const staffLooks22=new Map()
function profile22(st,id){
 if(!st.staff||st.male)return st
 const v=(id+2*Math.floor(id/5)+st.face*2)%5, key=st.face*5+v
 if(staffLooks22.has(key))return staffLooks22.get(key)
 const [portrait,blend22,haircut,hairCol]=profiles22[v]
 const u={...st,portrait,blend22,haircut:['pony','cook','cap'].includes(st.haircut)?st.haircut:haircut,hairCol,style22:v}
 staffLooks22.set(key,u);return u
}
function gloves22(st){return st.glove22??(st.face===0?0xffd32d:st.face===1?0xfffdf6:0)}
function figure(st,level){
 const glove22=gloves22(st),portrait=st.portrait??st.face
 const old=THREE.ColorManagement.legacyMode
 try{
const T=THREE, V=(...a)=>new T.Vector3(...a), Q=()=>new T.Quaternion(), col=c=>new T.Color(c), vec=p=>p.isVector3?p:V(...p), X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1), negY=V(0,-1,0)
const {sin,cos,sqrt,abs,exp,pow,max,min,atan2,PI}=Math, tau=PI*2
const sat=x=>max(0,min(1,x)),ease=u=>(u=sat(u),u*u*(3-2*u)),smooth=(a,b,t)=>ease((t-a)/(b-a)),bell=(x,w)=>exp(-(x*x)/(w*w)),mix=(a,b,u)=>a+(b-a)*u
T.ColorManagement.legacyMode=false
function group(p,name){let g=new T.Group;g.name=name||'';if(p)p.add(g);return g}
function mat(c,r=.8,m=0,extra={}){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra})}
function unlit(c,extra={}){return new T.MeshBasicMaterial({color:c,...extra})}
function add(p,g,m,n=''){let o=new T.Mesh(g,m);o.name=n;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function sphere(p,m,x,y,z,rx,ry,rz,n=16,k=10){
 let o=add(p,new T.SphereGeometry(1,n,k),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);return o}
function cube(p,m,x,y,z,w,h,d){let o=add(p,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cylinder(p,m,x,y,z,a,b,h,n=24){let o=add(p,new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);return o}
function geo(arr,idx,uv,colors){
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(idx)
 if(uv?.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors?.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();return g}
function grid(p,m,n,w,cb,closed=false,reverse=false,name=''){
 let a=[],ix=[],uv=[],cs=[],s=closed?n:n+1
 for(let i=0;i<=w;i++)for(let j=0;j<s;j++){
   let v=cb(j/n,i/w,i,j)
   a.push(v[0],v[1],v[2]);if(v[3]!=null)uv.push(v[3],v[4]);if(v[5]!=null){const c=v[5];if(typeof c==='number')cs.push(c,c,c);else cs.push(c.r,c.g,c.b)}
   if(i<w&&j<n){let k=i*s+j,t=i*s+(j+1)%s;ix.push(k,k+s,t,t,k+s,t+s)}
 }
 if(reverse)ix.reverse()
 if(cs.length)m.vertexColors=true
 return add(p,geo(a,ix,uv,cs),m,name)
}
// Section rows use the original drawing's vertical scale. Z is forward.
function loft(p,m,rows,n,adjust,ox=0,oy=1680,oz=0){
 return grid(p,m,n,rows.length-1,(u,v,i)=>{
  let a=u*tau,[y,rx,f,b,dx=0]=rows[i],x=sin(a)*rx+dx,z=mix(b,f,(1+cos(a))/2)
  let point=[x+ox,oy-y,z+oz]
  if(adjust)adjust(point,a,i,y,x,z)
  return point
 },true)
}
function section(rows,y){
 if(y<=rows[0][0])return rows[0]
 let i=1;for(;i<rows.length;i++)if(rows[i][0]>=y)break
 if(i>=rows.length)return rows.at(-1)
 let r=rows[i],s=rows[i-1],u=(y-s[0])/(r[0]-s[0])
 return r.map((v,j)=>mix(s[j]||0,v,u))
}
function sample(rows,step){let r=[];for(let i=0;i<rows.length;i++)if(!i||i===rows.length-1||i%step===0)r.push(rows[i]);return r}
function rope(p,m,points,r=1,n=16,k=5,closed=false){
 let c=new T.CatmullRomCurve3(points.map(vec),closed)
 return add(p,new T.TubeGeometry(c,n,r,k,closed),m)
}
function texture(w,h,draw,srgb=true){
 let cn=document.createElement('canvas');cn.width=w;cn.height=h;draw(cn.getContext('2d'),w,h)
 let t=new T.CanvasTexture(cn);t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=4;return t
}
function textTex(str,w,h,font,color){
 return texture(w,h,(c,w,h)=>{c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,w/2,h*.53,w*.97)})
}
function plane(p,m,x,y,z,w,h){let o=add(p,new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);return o}
function basis(x,y,z){return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function countTriangles(o){let n=0;o.traverse(k=>{if(k.isMesh&&!k.userData.ink)n+=(k.geometry.index?.count||k.geometry.attributes.position.count)/3});return Math.round(n)}
function place(o,p){o.position.copy(vec(p));return o}
function lookAlong(a,b,aux){let y=a.clone().sub(b).normalize(),x=y.clone().cross(aux).normalize(),z=x.clone().cross(y);return basis(x,y,z)}
function darkOutline(p,width,color){
 let m=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:width},c:{value:col(color)}},
 vertexShader:'uniform float w; void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*(w*.001); gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform vec3 c; void main(){gl_FragColor=vec4(c,1.); \n#include <encodings_fragment>\n}'})
 let o=add(p,p.geometry,m);o.castShadow=o.receiveShadow=false;o.userData.ink=true;o.frustumCulled=false;return o
}
const ink=unlit(0x292328),warmInk=unlit(0x643c30),shadowCloth=mat(0x25242a),cream=mat(0xfff6e5),skin=mat(0xf6cbb1),metal=mat(0xd7b475,.35,.38),black=mat(0x202025)
const refImage=IMG


// Rigid clusters share one draw per surface finish. Keep the painted face, ink and embroidery separate.
function batchRigid(root){
 root.updateMatrixWorld(true)
 let groups=new Map
 root.traverse(o=>{
  let m=o.material
  if(!o.isMesh||o.children.length||o.userData.ink||m.map||m.transparent||!m.color||m.isShaderMaterial)return
  let tag=(m.isMeshBasicMaterial?'flat':m.metalness>.15?'metal':m.roughness>.78?'cloth':'satin')+'_'+m.side
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(o)
 })
 for(let [tag,list] of groups){
  if(list.length<2)continue
  let g=collect(root,list,false),m=list[0].material.clone()
  m.color.set(0xffffff);m.vertexColors=true
  for(let o of list)o.removeFromParent()
  add(root,g,m,tag)
 }
}
function collect(root,list,dynamic){
 const accum=[],idx=[],rgb=[],uv=[],norm=[],v=V(),inv=new T.Matrix4,normal=new T.Matrix3,matrix=new T.Matrix4
 let entries=[]
 for(let o of list){
  let a=o.geometry.attributes,ic=o.geometry.index,base=accum.length/3
  entries.push([o,a,base])
  for(let i=0;i<(ic?ic.count:a.position.count);i++)idx.push(base+(ic?ic.getX(i):i))
  let c=o.material.color||col(0xffffff)
  for(let i=0;i<a.position.count;i++){
   accum.push(0,0,0);norm.push(0,0,0)
   if(a.color&&o.material.vertexColors)rgb.push(a.color.getX(i)*c.r,a.color.getY(i)*c.g,a.color.getZ(i)*c.b)
   else rgb.push(c.r,c.g,c.b)
   if(dynamic)uv.push(...(o.material.map?[a.uv.getX(i),a.uv.getY(i)]:[.014,.013]))
  }
 }
 let g=geo(accum,idx,uv,rgb),a=g.attributes
 function refresh(){
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  for(let [o,src,base] of entries){
   matrix.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(matrix)
   for(let i=0;i<src.position.count;i++){
    v.fromBufferAttribute(src.position,i).applyMatrix4(matrix);a.position.setXYZ(base+i,v.x,v.y,v.z)
    v.fromBufferAttribute(src.normal,i).applyMatrix3(normal).normalize();a.normal.setXYZ(base+i,v.x,v.y,v.z)
   }
  }
  a.position.needsUpdate=a.normal.needsUpdate=true
 }
 refresh()
 if(dynamic){a.position.setUsage(T.DynamicDrawUsage);a.normal.setUsage(T.DynamicDrawUsage);g.userData.refresh=refresh}
 return g
}
// One material for a whole remote figure. Geometry can be copied once per shared crowd pose.
function compactFigure(rig){
 let list=[],map
 rig.traverse(o=>{if(o.isMesh&&!o.userData.ink){list.push(o);if(o.material.map)map=o.material.map}})
 let g=collect(rig,list,true)
 let c=map.image.getContext('2d');c.fillStyle='white';c.fillRect(0,442,18,22);map.needsUpdate=true
 let obj=group(null,'AN’S · distant')
 let mesh=add(obj,g,mat(0xffffff,.89,0,{side:T.DoubleSide,vertexColors:true,map}));mesh.frustumCulled=false
 obj.userData={...rig.userData,update(mode,time){
  rig.userData.manner21=obj.userData.manner21 // a24 D: 가까이·중간·멀리 같은 손·팔 자세(manner) 공유
  let p=rig.userData.update(mode,time);g.userData.refresh();obj.userData.parts=p;return p
 }}
 return obj
}
function farSuit(p){
 loft(p,skin,[[255,42,48,-53],[390,47,44,-54]],5,null,0,834)
 loft(p,mat(st.coat),[0,4,10,14,22].map(i=>bodyRows[i]),8,null,0,834)
 grid(p,cream,2,2,(u,t,j)=>suitPoint((u-.5)*[91,84,1][j],[353,490,628][j],19).toArray())
 plane(p,metal,-94,346,106,72,24).rotation.y=-.49
 return p
}
function farHand(s){
 let h=group(null,'hand')
 loft(h,glove22?mat(glove22):skin,[[2,22,17,-14],[72,35,11,-14],[137,17,3,-6]],4,null,0,0)
 h.userData.pose=c=>{h.children[0].rotation.x=c*.46};return h
}
function farShoe(){
 let h=group(null,'shoe')
 loft(h,black,[[6,29,42,-49],[51,45,163,-58],[95,43,164,-58]],6,null,0,0);return h
}

// Wrist origin. The nail side is +Z. In a firm grip a cylinder along local X
// with radius 27.5 fits between fingers and opposing thumb at (0,-55,-39).
function makeHand(T,side,lod=0){
  const h=new T.Group(), geo=new T.BufferGeometry(), high=lod===0, far=lod>1
  const mir=side<0?-1:1, PI=Math.PI, V=T.Vector3, unit=(x,y,z)=>new V(x,y,z)
  const P=[], C=[], I=[], skin=new T.Color(0xf8d3b9), tint=new T.Color(0xe4927c)
  const nail=new T.Color(0xf5bfae), nailTip=new T.Color(0xffe9d9)
  if(glove22){
   skin.setHex(glove22);tint.copy(skin).multiplyScalar(.76)
   nail.copy(skin);nailTip.copy(skin)
  }
  const def=[], clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t
  function put(x,y,z,rouge=0,light=1,a=skin,b=tint){
    P.push(x*mir,y,z)
    C.push(light*mix(a.r,b.r,rouge),light*mix(a.g,b.g,rouge),light*mix(a.b,b.b,rouge))
  }
  function tri(i,j,k){if(mir>0)I.push(i,j,k);else I.push(i,k,j)}
  function rings(k,n,m,start=true,finish=true){
    for(let l=0;l<m-1;l++)for(let i=0;i<n;i++){
      const a=k+l*n+i,b=k+l*n+(i+1)%n
      tri(a,b,a+n);tri(b,b+n,a+n)
    }
    for(let i=1;i<n-1;i++){
      if(start)tri(k,k+i+1,k+i)
      if(finish){const j=k+(m-1)*n;tri(j,j+i,j+i+1)}
    }
  }
  const palm=high?[[11,23,15.6,0],[0,24,16,0],[-8,25,15,-.6],[-20,29,15,-1.3],[-34,32,14.4,-.6],[-46,32.4,12.8,0],[-59,32.7,11,.3],[-68,32.4,10.2,0],[-72,31.2,8,0],[-74,28,5,-.8]]:far?[[8,24,15,0],[-33,32,13,0],[-66,32,11,0],[-104,28,9,0],[-137,17,4,0]]:[[8,24,16,0],[-30,32,14,0],[-62,32,11,0],[-73,29,7,0]]
  const n=high?20:far?4:8
  const shaped=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k)
  for(const [y,width,height,cz] of palm)for(let i=0;i<n;i++){
    const u=PI*2*(i+(far?.5:0))/n, c=shaped(Math.cos(u),far?.47:.81),s=shaped(Math.sin(u),far?.48:.68)
    const outer=c*c,dist=clamp((-y-26)/40)
    let yt=y+dist*outer*(5+3.5*c), z=cz+s*height-dist*outer*2
    if(high){
      z+=y<-45 && s>0 ? Math.sin(4*PI*c-PI/2)*.42*s:0
      if(s<0)z-=Math.exp(-((c+.55)**2)*6-((y+28)**2)/220)*2.8
    }
    if(s<0)z=Math.max(z,Math.sqrt(Math.max(0,28.05**2-(yt+55)**2))-39)
    if(lod===1&&s<0&&y<-20)z+=.8
    put(c*width,yt,z,.04+dist*(s<0?.14:.02)+.05*outer,.99-.035*outer)
    if(far&&y<-66)def.push([P.length-3,yt,z])
  }
  rings(0,n,palm.length)
  const fingers=[
    // x, metacarpal start, back profile, length, radius, drift, splay
    [-23.1,-65,.2,68.5,8.35,1.0,-.245],
    [-6.95,-67,1.2,75.5,8.5,-.5,-.033],
    [9.35,-66,.15,70.2,8.06,-2.7,.128],
    [24.0,-60,-1.8,55.2,7.03,-2.1,.285],
    [-21,-21,-3,62,10,0,0]
  ]
  const rows=high?[[-.12,.99],[0,1.04],[.115,1],[.315,.906],[.39,.904],[.44,.93],[.5,.855],[.60,.815],[.681,.802],[.714,.827],[.76,.754],[.82,.759],[.90,.698],[.95,.57],[.979,.41],[1,.115]]:far?[[0,1.03],[.56,.8],[1,.42]]:[[-.075,1.04],[.45,.90],[.76,.77],[.982,.57]]
  const digits=far?[4]:[0,1,2,3,4],sec=high?10:far?3:4
  const descriptors=[]
  for(const f of digits){
    const [x,y,z,len,r,drift,fan]=fingers[f], thumb=f===4, first=P.length/3
    const tube=[]
    for(const [t,thick] of rows){
      const R=r*thick*(thumb&&t<.6?1.03+.52*clamp(1-t*2):1)
      const pts=[], L=high?1:1.13
      const ring={t,pts};tube.push(ring)
      for(let i=0;i<sec;i++){
        const a=(i+(high?0:.5))*PI*2/sec,cos=Math.cos(a),sin=Math.sin(a)
        const rouge=.105+.17*clamp((t-.6)*3)+.081*Math.max(0,-sin)+.06*Math.abs(cos)
        const crease=Math.exp(-((t-.435)**2)*1000)+Math.exp(-((t-.717)**2)*1300)
        const ao=1-.069*Math.abs(cos)-.044*crease-.063*clamp((.19-t)*6)
        pts.push([P.length,cos*R*L,sin*R*L*(sin<0?1.13:1.02)])
        put(0,0,0,rouge,ao)
      }
    }
    rings(first,sec,rows.length,false)
    if(high){
      const b=P.length/3
      for(let j=0;j<5;j++){
        const slot=tube[10+j],R=rows[10+j][1]*r
        for(let i=0;i<5;i++){
          const a=(i-2)*[.205,.356,.412,.404,.19][j]
          const rad=R*1.025+.15
          slot.pts.push([P.length,rad*Math.sin(a),rad*Math.cos(a)])
          put(0,0,0,[.02,.13,.27,.4,.94][j],i===2?1:.974,nail,nailTip)
          if(j&&i){let k=b+j*5+i;tri(k-6,k-1,k-5);tri(k-1,k,k-5)}
        }
      }
    }
    descriptors.push({x,y,z,len,r,drift,fan,thumb,tube})
  }
  const attrs=new T.Float32BufferAttribute(P,3), xyz=attrs.array
  attrs.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attrs);geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
  geo.boundingSphere=new T.Sphere(unit(0,-62,-10),104)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const skinMesh=new T.Mesh(geo,material)
  h.name=side>0?'left hand':'right hand';skinMesh.name='palm, phalanges and nails'
  skinMesh.castShadow=true;skinMesh.receiveShadow=true;h.add(skinMesh)
  let lastC=-99,lastS=-99
  function pose(curl=0,spread=0){
    const c=clamp(curl),s=clamp(spread)
    if(Math.abs(c-lastC)<.0015&&Math.abs(s-lastS)<.0015)return
    lastC=c;lastS=s
    function arc(y,z){
      const u=.328+(-67-y)/37.5
      return [-55-(48+z)*Math.sin(u),-39+(48+z)*Math.cos(u)]
    }
    if(far)for(const [idx,y,z] of def){
      const [yy,zz]=arc(y,z)
      xyz[idx+1]=mix(y,yy,c);xyz[idx+2]=mix(z,zz,c)
    }
    for(const d of descriptors){
      const {x,y,z,len,r,drift,fan,thumb,tube}=d
      const spread=d.fan*s*(1-c)
      const loose=p=>unit(x+drift*p+Math.sin(spread)*p*len,y-len*p*Math.cos(spread),z-(2+Math.max(0,x)*.109)*p*p)
      // Open the thumb first, then oppose it around the top of the jar.
      const ab=clamp(c/.37), oppose=clamp((c-.37)/.63)
      const th=(p,m,q)=>p.lerp(m,ab*(2-ab)).lerp(q,oppose)
      const thumbArc=thumb?new T.CatmullRomCurve3([
        unit(-13,-12,-2),
        unit(-18,-23,-5),
        th(unit(-26-4*s,-38,-8),unit(-25,-19,-15),unit(-23,-21,-16)),
        th(unit(-32-9*s,-51,-10),unit(-29,-12,-28),unit(-24,-15,-29)),
        th(unit(-34-15*s,-65,-12),unit(-30,-7,-43),unit(-21,-16,-44)),
        th(unit(-34-19*s,-79,-14),unit(-27,-5,-56),unit(-17,-21,-57)),
        th(unit(-33-21*s,-85,-15),unit(-24,-5,-65),unit(-13,-27,-66))
      ],false,'catmullrom',.45):null
      const point=thumb?(p)=>thumbArc.getPoint((p+.2)/1.2):(p)=>{
        if(c<.00001)return loose(p)
        // Integrate a bending finger along constant arc length.
        const a0=Math.asin((-55-y)/38), r=38-c*(.48*p+(x>20?1.5:0))+(lod===1?2.7:0)
        const angle0=a0*c, angle=angle0+p*len*Math.cos(spread)*c/r
        const yy=mix(y,-55-r*Math.sin(a0),c)+r/c*(Math.sin(angle0)-Math.sin(angle))
        const zz=mix(z,-39+r*Math.cos(a0),c)+r/c*(Math.cos(angle)-Math.cos(angle0))
        return unit(x+drift*p*(1-.49*c)+Math.sin(spread)*p*len,yy,
                   zz-(1-c)*(2+Math.max(0,x)*.109)*p*p)
      }
      for(const {t,pts} of tube){
        const mid=point(t),v=point(t+.002).sub(point(t-.002)).normalize()
        const front=thumb?unit(-.83+.59*c,.31+.6*c,.61-1.05*c):unit(.006*x,0,1)
        const w=unit(0,0,0).crossVectors(front,v).normalize()
        const b=unit(0,0,0).crossVectors(v,w)
        for(const [k,u,vv] of pts){
          xyz[k]=mir*(mid.x+u*w.x+vv*b.x)
          xyz[k+1]=mid.y+u*w.y+vv*b.y
          xyz[k+2]=mid.z+u*w.z+vv*b.z
        }
      }
    }
    attrs.needsUpdate=true;geo.computeVertexNormals()
  }
  h.userData.pose=pose
  pose()
  return h
}

// Local ankle origin. Y up, Z forward, one unit per reference pixel.
function makeShoe(T,side,lod=0){
 const g=new T.Group(),pos=[],col=[],idx=[],palette=new Map(),fine=lod===0
 const mx=(a,b,t)=>a+(b-a)*t
 function vert(p,c){
   if(!palette.has(c))palette.set(c,new T.Color((p[1]>-62&&c!==0x17161a)?st.shoe:c).toArray())
   col.push(...palette.get(c));pos.push(...p);return pos.length/3-1
 }
 function grid(rows,loop=false,flip=false){
   const n=rows[0].length
   for(let j=1;j<rows.length;j++)for(let i=0;i<n-(loop?0:1);i++){
     const k=(i+1)%n,a=rows[j-1][i],b=rows[j][i],c=rows[j-1][k],d=rows[j][k]
     if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
   }
 }
 function cap(points,color,up=false){
   const ids=points.map(p=>vert(p,color))
   // Join opposite edges of the footprint, retaining the curved shank.
   const n=ids.length
   for(let j=0;j<n/2;j++){
     let i=ids[(n-j)%n],k=ids[j],l=ids[j+1],m=ids[n-1-j]
     if(i!==k)up?idx.push(i,l,k):idx.push(i,k,l)
     if(l!==m)up?idx.push(i,m,l):idx.push(i,l,m)
   }
 }
 function around(a){return a.map(q=>[q,1]).concat(a.slice(1,-1).reverse().map(q=>[q,-1]))}
 // z, width, outsole height, seam height, top-panel half width, vamp height, lateral offset.
 const table=[
  [-59,0,-74,-3,0,-3,0],[-56,14,-74,-4,11,-3,0],
  [-46,26,-73,-7,21,-4,0],[-29,32,-72,-13,28,-3,0],
  [-5,33,-71,-21,29,0,0],[17,32,-73,-28,28,-2,1],
  [39,33,-79,-36,27,-5,2],[54,35,-85,-39,27,-4,2],
  [72,38,-91,-44,29,-17,2],[95,40,-95,-51,31,-33,1],
  [116,40,-95,-58,30,-44,0],[134,37,-94,-62,27,-49,-1],
  [147,30,-92,-65,21,-53,-3],[155,21,-90,-67,12,-59,-5],
  [159,12,-88,-67,5,-64,-6],[161,0,-87,-67,0,-67,-6]]
 if(lod===2){
   const a=around([[-58,0,-73,-4],[-28,31,-72,-13],[19,32,-74,-31],
                   [70,37,-91,-41],[126,39,-95,-57],[158,0,-88,-63]])
   const outsole=a.map(([[z,w,b],s])=>[s*w,b,z])
   const edge=a.map(([[z,w,b,h],s])=>[s*w*.91,h,z])
   grid([outsole.map(p=>vert(p,0x17161a)),edge.map(p=>vert(p,0x333237))],true)
   cap(outsole,0x151417);cap(edge,0x34343a,true)
   grid([-47,8].map(y=>Array.from({length:5},(_,i)=>{
     const a=i*2*Math.PI/5;return vert([Math.cos(a)*(y>0?22:26),y,Math.sin(a)*(y>0?26:41)+(y>0?0:10)],y>0?0xf6cbb1:0xca987f)
   })),true)
   const crest=[[33,21,-27],[56,29,-7],[120,31,-41],[146,13,-59]]
   grid(crest.map(([z,x,y])=>[vert([-x,Math.max(-72,y-36),z],0x242329),vert([0,y,z],0x414044),vert([x,Math.max(-72,y-36),z],0x242329)]))
   const h=[[-21,-52],[21,-52],[27,7],[-27,7]]
   grid([-95,-69].map(y=>h.map(([x,z])=>vert([x,y,z],0x1b1a1e))),true)
   cap(h.map(([x,z])=>[x,-95,z]),0x131317)
 }else{
   const ids=fine?table.map((_,i)=>i):[0,2,4,6,7,9,11,13,15]
   const outline=around(ids.map(i=>table[i]))
   const at=(q,x,y,s=0)=>[q[6]*side+x,y,q[0]+s]
   const bands=fine?[[.96,0,0x171619],[1.018,1.7,0x111014],[1.019,6.8,0x353437],[1.007,8.7,0x504f50],[.968,10,0x171619]]:[[1,0,0x121116],[1,9,0x2e2d30]]
   const rings=bands.map(([k,y,c])=>outline.map(([q,s])=>vert(at(q,q[1]*s*k,q[2]+y,(q[0]-52)*(k-1)*.43),c)))
   cap(outline.map(([q,s])=>at(q,q[1]*s*bands[0][0],q[2],(q[0]-52)*(bands[0][0]-1)*.43)),0x151419)
   grid(rings,true)
   // Heel block and separate outsole with a low arch above the ground.
   const heel=around(fine?[[-58,0],[-55,14],[-46,25],[-30,29],[-9,30],[7,29],[11,25],[11.5,0]]:[[-56,0],[-35,28],[8,27],[9,0]])
   const hr=(fine?[[.92,-95,0x100f13],[.966,-92,0x18171a],[.967,-90,0x343337],[1,-73,0x28272a],[.99,-69,0x151517]]:[[.94,-95,0x17161a],[.98,-68,0x2a2a2d]])
   grid(hr.map(([k,y,c])=>heel.map(([[z,w],s])=>vert([s*w*k,y,z],c))),true)
   cap(heel.map(([[z,w],s])=>[s*w*hr[0][0],-95,z]),0x151419)
   // Stocking and vamp share the same boundary with the upper.
   const upper=(fine?[[0,.968,0x1b1a1b],[.16,.981,0x242428],[.52,1.028,0x343337],[.84,1.055,0x373639],[.96,1.02,0x222126],[1,1,0x161519]]:[[0,1,0x19191b],[.62,1.07,0x343437],[1,1,0x262529]])
   grid(upper.map(([u,k,c])=>outline.map(([q,s])=>{
     const [z,w,b,h,r]=q,bottom=b+bands.at(-1)[1]
     return vert(at(q,s*mx(w,r,Math.pow(u,2.6))*k,mx(bottom,h,u),(z-52)*(bands.at(-1)[0]-1)*.43*(1-u)),c)
   })),true)
   const rear=ids.filter(i=>i<7), fore=ids.filter(i=>i>=7)
   const top=(q,t,raise=0)=>at(q,q[4]*t,q[3]+(q[5]-q[3])*Math.pow(Math.max(0,1-t*t),.72)+raise)
   const parts=fine?[-1,-.95,-.82,-.59,-.33,0,.33,.59,.82,.95,1]:[-1,-.58,0,.58,1]
   const rowAt=(i)=>parts.map(t=>top(table[i],t))
   const collar=rear.map(i=>top(table[i],1)).concat(rowAt(7).reverse(),rear.slice(1).reverse().map(i=>top(table[i],-1)))
   grid(fore.map(i=>parts.map(t=>vert(top(table[i],t),Math.abs(t)>.94?0x1a191c:Math.abs(t)>.8?0x464548:0x353539))))
   // Narrow edge binding. Curved ankle aperture lofts to the base of the leg.
   const cuff=(fine?[[0,0x18171b],[.12,0xaa735e],[.35,0xeabca4],[.75,0xf4ccb2],[1,0xf6cbb1]]:[[0,0xcb9982],[1,0xf6cbb1]])
   grid(cuff.map(([u,c])=>collar.map(([x,y,z])=>{
     let a=Math.atan2(x/28,z/41),xx=Math.sin(a)*23,zz=Math.cos(a)*27
     return vert([mx(x,xx,u),mx(y,10,u),mx(z,zz,u)],c)
   })),true)
   if(fine){
     // Welt piping around the front of the moccasin.
     grid([[1,0,0x151418],[.99,1,0x37373c],[.976,1.7,0x635f5f],[.96,-.55,0x1f1e23]].map(([k,r,c])=>outline.map(([q,s])=>vert(top(q,k*s,r),c))),true)
     // Folded edge along tongue returns into both quarters.
     grid([[-4,-6,0x161518],[-2,-.7,0x29292d],[0,1.6,0x5e5b5b],[2,0,0x222226]].map(([z,dy,c])=>parts.map(t=>{
       const p=top(table[7],t,dy);p[2]+=z;return vert(p,c)
     })))
     // Short quarter seams over the heel counter.
     for(const s of [-1,1]){
       const q=table[3]
       grid(upper.map(([u,k,c])=>[-.86,.86].map((d,j)=>vert(at(q,s*(mx(q[1],q[4],u**2.6)*k+.57),mx(q[2]+10,q[3],u),d),j?0x464344:0x17171b))),false,s===-1)
     }
   }
   // Curved saddle over the vamp, folded edges, recessed penny slot.
   function saddle(z,t,y){
     const j=z>=95?9:z>=72?8:7,a=table[j],b=table[j+1],q=a.map((v,i)=>mx(v,b[i],(z-a[0])/(b[0]-a[0])))
     const x=Math.min(1,Math.abs(t))
     let p=top(q,Math.sign(t)*x,y)
     if(Math.abs(t)>1){p[0]+=Math.sign(t)*6.5;p[1]-=8}
     return p
   }
   const strap=fine?[-1.22,-1,-.89,-.7,-.44,-.22,0,.22,.44,.7,.89,1,1.22]:[-1.18,-.85,-.48,0,.48,.85,1.18]
   const straps=fine?[[70,-4,0x151418],[70,2.8,0x17171a],[72,4,0x47464a],[81,4,0x3c3b40],[89,4,0x434246],[95,4,0x414044],[97,3,0x1c1a1f],[97,-3,0x19181a]]:[[71,-3,0x17171a],[71,3.4,0x404044],[97,3,0x29282c],[97,-3,0x1e1e20]]
   grid(straps.map(([z,y,c])=>strap.map(t=>vert(saddle(z,t,y),c))))
   if(fine)grid([81,83,86,87].map((z,i)=>[-.45,-.25,0,.25,.45].map(t=>vert(saddle(z,t,5.25),[0x19191b,0x0b0b0d,0x141418,0x686461][i]))))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 // The two ends of the loft meet at a single point.
 const tris=[]
 for(let i=0;i<idx.length;i+=3){
   const a=new T.Vector3().fromArray(pos,3*idx[i]),b=new T.Vector3().fromArray(pos,3*idx[i+1]),c=new T.Vector3().fromArray(pos,3*idx[i+2])
   if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-9)tris.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setIndex(tris);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.015,side:T.DoubleSide})
 const m=new T.Mesh(geo,mat)
 m.name='Loafer';m.castShadow=m.receiveShadow=true;g.add(m);g.name='loafer-'+(side>0?'L':'R')
 return g
}

// The neutral face is sculpted from changing cross sections. The front portrait
// supplies skin pigment, eyebrow and lip colour; it is never a camera plane.
function makeHead(lod){
 let p=group(null,'head'),hi=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod],y0=296,z0=8
 let faceRows=[[126,1,6,4],[132,30,53,-45],[143,48,73,-63],[154,58,83,-71],[173,67,94,-80],[190,72,99,-84],[208,73,99,-83],[217,73,96,-82],[224,73,94,-80],[231,73,93,-78],[238,72.7,93,-76],[245,72,94,-73],[254,70,95,-69],[262,68,95,-63],[267,66,94,-59],[272,64.7,93,-55],[276,63.4,93,-50],[280,62,93,-47],[287,60,93,-42],[293,57.5,92,-35],[297,55,91,-32],[301,52.8,90,-28],[307,49,88,-21],[314,42,85,-12],[322,32,84,10],[330,22,83,29],[337,12,80,52],[340,5,76,62],[340.6,.1,71,70]]
 function surf(x,y){
   let [,rx,f,b]=section(faceRows,y)
   let t=sqrt(max(0,1-(x/rx)**2)),h=abs(x),w=bell(y-241,43)
   // Broad cheekbones, two shallow sockets and a projecting nasal bridge.
   return b+(f-b)*.5*(1+pow(t,.78))+
   (4.3*bell(h-39,19)*bell(y-258,20)-4.9*bell(h-33,17)*bell(y-231,10)+
   13*bell(x,9)*bell(y-255,24)+9.5*bell(x,11)*bell(y-268,8)+
   4.2*bell(h-10,6)*bell(y-274,5)+4*bell(x,20)*bell(y-295,3.8)+
   2.9*bell(x,18)*bell(y-302,4)-2.8*bell(x,21)*bell(y-311,4))*smooth(.1,.66,t)
 }
 // Each section maps the painted skin once onto its anatomical front.
 const albedo=texture(360,464,(c,w,h)=>{
  // Keep the line art in the brows, eyes, nose and mouth. Roll the pigment
  // off before the original ink contour and let the actual curved jaw catch light.
  if(!painted21){c.fillStyle="#f7cfb1";c.fillRect(0,0,w,h);return}
  const portrait22=i=>c.drawImage(refImage,i%8*180,Math.floor(i/8)*232,180,232,0,0,w,h)
  portrait22(portrait)
  if(st.blend22!=null&&st.blend22!==portrait){c.save();c.globalAlpha=.15;portrait22(st.blend22);c.restore()}
  let raster=c.getImageData(0,0,w,h),d=raster.data
  for(let j=0;j<h;j++){
   const y=120+j/2,r=section(faceRows,y)[1]
   for(let i=0;i<w;i++){
    const x=abs(i*.5-90),k=4*(j*w+i)
    const skinTone=smooth(12,80,x),flush=bell(x-43,24)*bell(y-261,17)
    const tone=[255-10*skinTone,224-20*skinTone-6*flush,201-22*skinTone-3*flush]
    let edge=1-smooth(r-25,r-8,x)
    const feature=max(smooth(187,204,y)*(1-smooth(240,253,y))*(1-smooth(54,64,x)),smooth(31,15,x)*bell(y-266,24),smooth(283,293,y)*smooth(318,303,y)*smooth(34,26,x))
    const paint=edge*mix(1,.18,smooth(238,264,y))*smooth(68,55,x)
    let f=max(paint,feature*smooth(r-3,r-9,x),portrait>=15?edge*.81:0)
    for(let l=0;l<3;l++)d[k+l]=mix(tone[l],d[k+l],f)
   }
  }
  c.putImageData(raster,0,0)
 })
 let fmat=mat(0xffffff,1,0,{map:albedo,emissiveMap:albedo,emissive:0xffffff,emissiveIntensity:.34})
 fmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=0.68;')}
 let face=loft(p,fmat,hi?faceRows:mid?sample(faceRows,3):[1,6,16,24,28].map(i=>faceRows[i]),L(48,16,8),(q,a,i,y,x)=>{
   if(cos(a)>0)q[2]=surf(x,y)+z0
   let xx=cos(a)>0?x:Math.sign(x)*88
   q[3]=(90+xx)/180;q[4]=1-(y-120)/232
 },0,y0,z0)
 face.receiveShadow=false
 if(hi)darkOutline(face,1.48,0x714536)
 const sil=mat(st.hairCol,.56),deep=mat(st.hairCol,.6),strand=mat(st.hairCol,.48);deep.color.multiplyScalar(.6);strand.color.multiplyScalar(1.39)
 for(let s of [-1,1]){
   if(lod===2)continue
   let ear=sphere(p,skin,71*s,45,-14+z0,12,26,15,L(12,7,5),L(8,5,3));ear.rotation.z=-.24*s;ear.rotation.x=.34
   if(hi){
    let path=[[78,233,-1],[81,226,-13],[84,231,-22],[85,240,-24],[85,250,-20],[81,259,-14],[79,262,-8]]
    rope(p,mat(0xba765e),path.map(([x,y,z])=>[s*x,y0-y,z+z0]),1.6,12)
    sphere(p,mat(0xd5927a),s*82,52,-11+z0,3.4,11,8,9,6)
    rope(p,skin,[[s*83,46,-13+z0],[s*84,52,-15+z0],[s*82,59,-9+z0],[s*80,59,-4+z0]],1.76,10)
   }
 }
 // Scalp sweep with an offset part and brushed strands. Angle measured toward the ear.
 function hair(a,t){
  a=atan2(sin(a),cos(a))
  let v=abs(a-.105), end=154+73*smooth(.102,1.31,v)+60*smooth(1.68,2.65,abs(a))+14*smooth(2.65,3.13,abs(a))
  end+=3.4*bell(a-.18,.066)
  let theta=Math.acos(max(-1,min(1,(214-end)/110)))*t, b=sin(theta)
  let r=(1+.017*sin(8*a+3*t)+.012*cos(13*a-8*t)),e=cos(a)
  return V((87*r*sin(a))*b+mix(-3,0,t), y0-214+110*cos(theta)+2.6*cos(3*a)*b*b-2.4*bell(a+.29,.4)*b, z0-4+e*b*(e>0?111:99)*r)
 }
 const scalp=grid(p,mat(0xffffff,.48),L(58,24,8),L(20,8,3),(u,v,i,j)=>{
  let a=u*tau,t=min(1,v*1.09),pt=hair(a,t)
  if(v>1/1.09){pt.x*=.87;pt.z*=.85;pt.y+=1}
  let h=.67+.09*sin(a*21+t*6)+.14*cos(a*10-5*t)+.12*cos(a*6+6*t)+.26*bell(t-.45,.17)+(.68+.26*cos(a*18+t*5))*bell(t-.56-.068*cos(3*a),.113)*(.7-.3*sin(a))
  return [...pt.toArray(),0,0,col(st.hairCol).multiplyScalar(h)]
 },true)
 if(hi)darkOutline(scalp,1.55,0x251817)
 // Comb close to the cap along swept paths. Separate, tapered flyaways near the ear.
 function lock(m,points,w,n=18){
   let curve=new T.CatmullRomCurve3(points.map(vec)),prev=V(0,0,1)
   let o=grid(p,m,4,n,(u,t)=>{
    let a=curve.getPoint(t),d=curve.getTangent(t),out=V(a.x,a.y-85,a.z-7).normalize(),side=d.clone().cross(out).normalize()
    let width=w*(.03+.97*pow(sin(PI*t),.48))
    return a.addScaledVector(out,width*.44*cos(u*tau)).addScaledVector(side,width*sin(u*tau)).toArray()
   },true)
   o.material.side=T.DoubleSide;return o
 }
 if(hi||mid){
  const colors=[0x35241f,0x523a30,0x715245,0x443127,0x291c19,0x62483c,0x3b2923].map((c,i)=>{let m=mat(st.hairCol,.56);m.color.multiplyScalar(.61+.201*i);return m})
  for(let s of [-1,1]){
    for(let i=0;i<L(18,2,0);i++){
     let k=(i+.42*sin(2.05*i+s*.1))/L(18,2,1),a0=.185-.175*k+.094*sin(PI*k),pts=[]
     for(let j=0;j<=22;j++){
      let u=j/22,aa=a0+s*(u*2.68+.095*sin(PI*u)),t=(.994-.91*k)*(1-u)+.98*u-(.066+.023*sin(i*1.68))*sin(PI*u)
      let h=hair(aa,t);h.addScaledVector(h.clone().sub(V(0,80,5)).normalize(),.65);pts.push(h)
     }
     lock(colors[(i+(s>0?1:0))%7],pts,i%3===0?1.52:.78,L(20,9,5))
    }
    if(hi&&!st.male){
     let curve=[[63,196,60],[72,225,29],[73,246,17],[77,272,15],[75,290,22],[67,304,32]]
     for(let i=0;i<2;i++)lock(i?strand:sil,curve.map(([x,y,z],j)=>[s*(x+i*2+sin(j*2+i)*2),y0-y-2*i,z+z0-i*4]),i?1.12:2.35)
    }
  }
  if(hi&&!st.male)lock(mat(0x9b7564),[hair(.18,.995),hair(.206,.85),hair(.31,.58),hair(.49,.37),hair(.91,.24),hair(1.4,.14)],1.44)
 }
 if(st.haircut==='bun'){
  let bun=sphere(p,sil,0,36,-88+z0,47,47,33,L(18,10,5),L(11,6,3))
 if(hi||mid){
  for(let i=0;i<L(7,3,0);i++){
    let a=tau*i/L(7,3,1),q=sphere(p,i%2?deep:sil,23*sin(a),37+21*cos(a),-96+z0,21,25,30,L(12,7,6),L(8,5,4))
    q.rotation.set(a*.22,.45*sin(a),-a+.4)
  }
  if(hi)for(let i=0;i<12;i++){
   let a=tau*i/12;lock(i%2?sil:strand,Array.from({length:8},(_,j)=>{let t=j/7,b=a+t*.6;return [48*cos(b)*sin(t*PI*.7+.02),37+46*sin(b)*sin(t*PI*.7+.02),z0-96-30*cos(t*PI*.7+.02)]}),1.8,12)
  }
  let bar=cube(p,black,0,54,z0-92,104,8,8);bar.rotation.set(-.5,.02,-.16)
  for(let s of [-1,1]){
   let end=cylinder(p,black,s*42,54,z0-92,3,4,69,9);end.rotation.x=-.45
  }
 }

 }else{
  const type=st.haircut,cap=type==='cap'||type==='pony'&&st.staff||type==='cook',hh=st.hairCol
  if(cap){
   const hat=mat(type==='cook'?0xfffdf8:0x383942,.86)
   loft(p,hat,[[83,24,20,-16],[94,65,73,-68],[118,88,95,-89],[168,96,118,-99],[181,94,114,-96]],L(32,15,7),null,0,296,10)
   if(type!=='cook') {
    const bill=sphere(p,hat,0,114,105,92,7,75,L(24,12,6),L(6,5,3));bill.rotation.x=.073
    if(lod===0&&type==='cap')plane(p,mat(0xe5c694,.82,0,{map:textTex("AN’S",174,66,"bold 49px serif","#ffe7b0"),alphaTest:.3}),0,147,126,68,27)
   }else{
    sphere(p,mat(0xf5f6f6),0,-5,86,73,45,27,L(16,10,6),L(9,6,4))
    for(const s of [-1,1])rope(p,cream,[[s*48,15,101],[s*74,32,48],[s*82,55,4]],2,6)
   }
  }
  if(type==='long'||type==='bob'||type==='fringe'||type==='pony'){
   const len=type==='long'?316:type==='pony'?210:163
   const z=type==='pony'?-114:-65
   sphere(p,sil,0,45-len*.44,z,type==='pony'?43:98,len*.65,50,L(18,11,6),L(11,7,4))
   if(type!=='pony')for(const side of [-1,1]){
    let lock=sphere(p,sil,side*83,60-len*.4,-4,23,len*.61,62,L(14,9,5),L(10,6,3));lock.rotation.z=side*.062
    if(hi)for(let j=0;j<7;j++)rope(p,j%3===0?deep:strand,[[side*(66+j),136,33],[side*(74+j),37,54-j],[side*(73+j*3),12-len*.33,42-j],[side*(88+j),41-len*.89,18-j]],1.2,11)
   }
  }
  if(type==='grey'||type==='curl'){
   for(let side of [-1,1])for(let i=0;i<4;i++){
    let n=sphere(p,i%2?sil:strand,side*(71+12*sin(i)),125-45*i,-8,34,51,77,L(15,9,5),L(9,6,4));n.rotation.z=side*(.6-i*.29)
   }
  }
  if(type==='buzz'){
   sphere(p,sil,0,131,1,85,58,98,L(16,9,5),L(9,6,3))
  }
  if(type==='wave'||type==='fringe'||type==='crop'||type==='silver'){
   const gray=type==='silver'
   for(let j=-3;j<=3&&lod<2;j++){
    let h=sphere(p,j%2===0?sil:strand,j*15,141+7*sin(j*1.7),74,28,21,44,L(12,7,5),L(8,5,3))
    h.rotation.set(.26,.5,-.43-j*.075)
    if(hi)rope(p,j%2===0?sil:strand,[[j*15,173,80],[j*15+19,159,96],[j*16+14,146,111],[j*17+8,gray?122:111,109]],2.7,9)
   }
  }
  if(!cap&&type!=='buzz'&&type!=='long'&&type!=='bob'){
   const k=type==='wave'||type==='fringe'
   for(let s of [-1,1])for(let j=0;j<(lod===2?1:4);j++){
    const q=sphere(p,j%3===2?strand:sil,s*(24+j*9),k?147-j*10:153-j*7,63-j*5,46,26,51,L(14,9,4),L(8,6,3))
    q.rotation.z=-s*(k?.75:.31)
   }
  }
  if([20,34,36,45].includes(st.face)&&lod<2){
   const spec=mat(st.face===36?0x92704c:0x352a24,.54,.25)
   for(let s of [-1,1]){
    let ring=add(p,new T.TorusGeometry(29,2,5,22),spec);ring.position.set(s*35,64,109);ring.scale.y=.85
    rope(p,spec,[[s*63,68,105],[s*78,71,60],[s*78,61,-10]],2.4,9)
   }
   rope(p,spec,[[-7,67,111],[0,70,114],[7,67,111]],2.3,5)
  }
 }
 return p
}

// Shape of the jacket measured independently in front and side elevation.
const bodyRows=[[340,48,13,-60],[352,61,39,-70],[368,94,58,-81],[384,130,70,-89],[402,163,80,-96],[419,164,91,-103],[444,157,103,-110],[466,152,111,-113],[494,148,123,-115],[525,143,132,-115],[551,138,136,-112],[580,133,134,-105],[609,128,129,-97],[641,123,125,-91],[665,122,124,-87],[698,125,125,-86],[731,134,128,-90],[760,142,129,-96],[801,156,132,-107],[850,167,135,-116],[890,175,137,-120],[922,178,139,-124],[943,180,140,-126]]
function suitPoint(x,y,d=0){
 let [,r,f,b]=section(bodyRows,y),t=sqrt(max(0,1-(x/r)**2))
 return V(x,834-y,(f+b)/2+(f-b)/2*(t**.77)+d)
}
// Clothing cut on the same chest cross sections as the underlying figure.
function tailor(p,lod){
 const k=st.cut, hi=lod===0,step=hi?10:5
 const accent=mat(st.inner,.94),trim=mat(0xb59460,.56,.2),dark=mat(0x282529,.84)
 function panel(material,rows,offset=9){
  if(k==='puff'||k==='check'){
   let refined=[rows[0]]
   for(let j=1;j<rows.length;j++){
    const lo=rows[j-1],hi=rows[j],n=Math.ceil((hi[0]-lo[0])/30)
    for(let m=1;m<=n;m++)refined.push(hi.map((v,k)=>mix(lo[k],v,m/n)))
   }
   rows=refined
  }
  const obj=grid(p,material,step,rows.length-1,(u,v,i)=>{
   let [y,l,r]=rows[i],x=mix(l,r,u),q=suitPoint(x,y,offset+2*sin(PI*u))
   return q.toArray()
  })
  material.side=T.DoubleSide;return obj
 }
 function band(m,y,w,h,d=12){return panel(m,[[y,-w,w],[y+h,-w,w]],d)}
 function patch(m,x,y,w,h,d=15){return panel(m,[[y,x-w,x+w],[y+h,x-w,x+w]],d)}
 const plain=['business','silk','tie','coat','longcoat','card','vest'].includes(k)
 if(['tie','vest'].includes(k)&&st.staff){
  const tie=mat(0x614130)
  panel(tie,[[385,-20,20],[411,-12,12],[486,-17,17],[573,-20,20],[607,0,1]],27)
  band(metal,513,18,5,34)
 }
 if(k==='silk'){
  const m=mat(0xbc855a,.52),gold=mat(0xf7ddb3,.5)
  for(let i=0;i<3;i++)rope(p,i%2?gold:m,[[-49,478-i*6,-10],[-57,462-i*9,39],[-23,443-i*6,91],[36,451-i*7,100],[56,470-i*6,51],[47,484-i*5,-23]],9,hi?20:9)
  sphere(p,m,42,442,100,24,21,16,10,7)
  panel(gold,[[386,34,50],[416,44,71],[466,65,114],[496,88,106]],32)
  panel(m,[[390,31,47],[442,19,49],[525,31,57],[543,40,53]],33)
 }
 if(k==='office'||k==='vest'&&!st.staff){
  panel(accent,[[340,-46,46],[376,-61,61],[456,-3,3]],17)
  if(k==='office'){
   for(let s of [-1,1])rope(p,dark,[[45*s,477,32],[53*s,429,96],[26*s,292,143],[0,227,141]],3.2,9)
   cube(p,dark,0,202,148,56,74,5);cube(p,cream,0,206,152,47,54,4)
  }
 }
 if(['apron','pop','chef'].includes(k)){
  const bib=mat(k==='chef'?0x684735:k==='apron'?0x7e6252:0x876044,.92)
  if(k==='chef'){
   for(const s of [-1,1])rope(p,bib,[[s*55,487,-52],[s*77,449,5],[s*84,407,94],[s*87,322,139]],9,10)
   panel(bib,[[486,-91,91],[551,-95,95],[620,-111,111],[728,-139,139]],21)
  }
  band(bib,699,127,39,24)
  let apron=loft(p,bib,[[703,158,142,-133],[792,171,150,-142],[924,181,158,-143],[1065,183,161,-135],[k==='chef'?1240:1124,191,169,-137]],hi?25:14,null,0,834)
  apron.material.side=T.DoubleSide
  cube(p,bib,50,-102,156,117,105,7);cube(p,trim,50,-52,161,117,5,6)
  if(k==='apron')for(let j=0;j<4;j++)cube(p,mat(0xe2af31),133+j*8,-92,117,10,74,8)
 }
 if(k==='rescue'||k==='tool'||k==='traffic'){
  const patchCol=mat(st.coat,.88)
  for(let s of [-1,1]){
   patch(patchCol,s*80,500,43,85,16);patch(dark,s*80,499,43,7,22)
   cube(p,dark,s*121,56,87,72,93,38)
  }
  if(k!=='tool')for(let y of [486,656])band(mat(0xe2e1ce,.43,.37),y,134,25,22)
  band(dark,717,133,37,19)
  patch(metal,0,719,25,29,29)
  cube(p,dark,119,383,93,48,83,26);cube(p,dark,132,442,91,5,56,5)
 }
 if(k==='tie'||k==='silk'){
  rope(p,dark,[[76,614,6],[83,590,1],[87,546,-1],[86,520,-9],[93,505,-25],[92,465,-35],[96,444,-50]],2.8,14)
 }
 if(k==='hood'){
  sphere(p,mat(st.coat),0,412,-87,156,98,78,12,6)
  for(let s of [-1,1])rope(p,cream,[[s*36,458,62],[s*31,394,123],[s*33,298,142]],2.9,8)
 }
 if(['zip','puff','check'].includes(k)){
  if(k!=='puff')panel(accent,[[352,-42,42],[420,-57,57],[557,-50,50],[696,-51,51],[817,-54,54],[910,-62,62]],13)
  if(k==='check'){
   const denim=mat(st.coat),line=mat(0xbba782)
   for(let side of [-1,1]){
    panel(denim,[[355,side*40,side*70],[390,side*51,side*86],[468,side*58,side*71]],26)
    panel(denim,[[406,side*52,side*62],[638,side*47,side*57],[897,side*56,side*66]],21)
    patch(line,side*95,538,26,5,23)
   }
   for(let h=454;h<870;h+=64){const q=suitPoint(54,h,24);sphere(p,trim,q.x,q.y,q.z,4,4,3,6,4)}
  }
  if(k==='zip'){
   const seam=mat(st.coat,.94);seam.color.multiplyScalar(.65)
   for(let side of [-1,1]){
    panel(seam,[[394,side*49,side*57],[557,side*46,side*55],[697,side*47,side*56],[866,side*52,side*61]],17)
    const line=[[side*89,834-714,96],[side*121,834-651,63]]
    rope(p,seam,line,5,7)
    panel(seam,[[352,side*45,side*54],[380,side*39,side*79],[443,side*56,side*91],[478,side*59,side*62]],19)
   }
  }
  if(k==='puff'){
   const edge=mat(st.coat,.61);edge.color.multiplyScalar(1.21)
   for(let side of [-1,1]){
    sphere(p,edge,side*70,434,-1,53,61,109,hi?16:9,8).rotation.z=side*.27
   }
   if(st.face===38){
    const hem=mat(0xffffff,.94);hem.side=T.DoubleSide
    grid(p,hem,hi?32:14,18,(u,t,i)=>{
     const a=.31+u*(tau-.62),puff=Math.abs(sin(t*PI*3)),l=10+14*puff
     return [(158+19*t+l)*sin(a),-254*t-34,9+(124+l+12*t)*cos(a),0,0,col(st.coat).multiplyScalar(.54+.53*puff)]
    })
   }
  }
 }
 if(k==='card'&&st.skirt){
  panel(accent,[[350,-31,31],[405,-61,61],[585,-56,56],[703,-66,66],[881,-76,76]],19)
  const wool=mat(0xffffff,.99);wool.side=T.DoubleSide
  const rim=mat(st.coat);rim.color.multiplyScalar(1.52)
  // Split knit hem, taper at the waist, extra ease over the hips.
  const hem=(u,t)=>{
   const a=.385+u*(tau-.77),w=148+92*t+12*sin(t*PI),z=135+t*62
   const f=1+.016*cos(a*17)
   return [f*w*sin(a),175-558*t-9*cos(a*4)*t,z*f*cos(a)+10]
  }
  grid(p,wool,hi?48:24,10,(u,t,i,j)=>[...hem(u,t),0,0,col(st.coat).multiplyScalar((i>8?1.31:1)*(.82+.17*(j%2)))])
  for(let side of [-1,1]){
   panel(rim,[[361,side*43,side*68],[476,side*38,side*65],[650,side*43,side*71],[710,side*52,side*77]],28)
   const mirror=u=>side>0?u:1-u
   grid(p,rim,3,7,(u,t)=>{const q=hem(mirror(.001+.021*u),t);q[2]+=6;return q},false,side<0)
   grid(p,rim,5,3,(u,t)=>{const q=hem(mirror(.039+.097*u),.38+t*.221);q[2]+=7;return q},false,side<0)
  }
 }
 if(k==='longcoat'){
  let m=mat(st.coat,.97);m.side=T.DoubleSide
  grid(p,m,hi?22:12,4,(u,t,j)=>{let a=.38+u*(tau-.76);return [(158+t*53)*sin(a),-t*488+31,cos(a)*(148+t*37)]})
 }
 if(!plain&&st.staff&&k!=='office'){
  const v=suitPoint(-89,486,23);place(cube(p,metal,0,0,0,73,23,5),v).rotation.y=-.41
 }
}

function plaid22(c,x,y){
 const d=u=>Math.abs(u-Math.round(u))
 const a=d(x),b=d(y)
 if(a<.045||b<.045)return c.lerp(col(0xf8e7c4),a<.045&&b<.045?.91:.56)
 if(a<.185||b<.17)return c.multiplyScalar(.46)
 if(((Math.floor(x)+Math.floor(y))&1)===1)c.lerp(col(0x668589),.36)
 return c
}
function makeSuit(lod){
 const p=group(null,'jacket'),high=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod]
 if(lod===2)return farSuit(p)
 let neck=loft(p,skin,[[249,43,47,-57],[295,43,46,-54],[330,42,43,-50],[354,45,43,-54],[380,52,48,-58],[402,55,48,-59]],L(21,12,7),null,0,834)
 if(lod<2){
  loft(p,cream,[[328,45,38,-61],[341,50,37,-68],[367,55,43,-71]],lod===0?22:10,null,0,834)
 }
 let coatMat=mat(0xffffff,.96,0,{side:T.DoubleSide})
 const cloth22=st.cut==='check',quilt22=st.cut==='puff'
 let rows22=high?bodyRows:sample(bodyRows,2)
 if(cloth22||quilt22){
  const n=cloth22?(high?80:40):(high?48:32)
  rows22=Array.from({length:n+1},(_,i)=>section(bodyRows,340+603*i/n))
 }
 let body=loft(p,coatMat,rows22,cloth22?(high?80:40):L(48,20,10),(q,a,i,y,x)=>{
  let c=cos(a),s=sin(a),k=smooth(785,943,y)
  let hem=(29*abs(s)**2+51*bell(x,27)*max(0,c))*k
  if(['apron','pop','chef'].includes(st.cut)){q[0]*=1-smooth(668,830,y)*.23;q[1]+=k*36}
  q[1]+=hem
  if(c>0) q[2]=suitPoint(x,y).z
  let fold=sin(a*12+sin(y*.015))*1.9*bell(y-780,182)+2.4*sin(a*15)*bell(y-640,38)
  q[2]+=c*fold;q[0]+=s*fold;if(["apron","pop","chef"].includes(st.cut))q[2]*=1-smooth(675,830,y)*.22
  q[5]=col(st.coat).multiplyScalar((.85+.08*c+.086*cos(a*9)+.036*fold)*(1-.29*bell(y-651,40)*bell(x,55)))
  if(cloth22)q[5]=plaid22(q[5],a/tau*10,i/(high?8:4))
  if(quilt22){
   const v=i/(high?6:4),puff=Math.pow(abs(sin(PI*v)),.68)
   const depth=(7+23*puff)*smooth(344,445,y)*smooth(952,906,y)*(c>0?.40+.60*smooth(32,78,abs(x)):1)
   q[0]+=s*depth;q[2]+=c*depth
   q[5].multiplyScalar(.52+.74*puff-.13*sin(2*PI*v))
   if(c>0){
    const da=Math.min(a,tau-a),edge=high?3*tau/48:tau/20
    if(da<edge-.01){q[5]=col(st.inner).multiplyScalar(.89+.038*sin(y*.074));q[2]=suitPoint(x,y,3).z}
    else if(da<=edge+.01)q[5]=col(st.coat).multiplyScalar(.49)
   }
  }
 },0,834)
 if(high)darkOutline(body,2.0,0x211f25)
 function curve(rows,d=0){return rows.map(([x,y,h])=>suitPoint(x,y,d+(h||0)))}
 function edge(points,m=ink,r=1.23,seg=14){return rope(p,m,points,r,seg,4)}
 function sheet(m,rows,s,thick,undulation=0,n=4){
  // horizontal rows [y, xLeft, xRight, zLeftCorrection, zRightCorrection]
  let g=grid(p,m,n,rows.length-1,(u,v,i)=>{
   let [y,l,r,a=0,b=0]=rows[i]
   let pt=suitPoint(s*mix(l,r,u),y,thick+mix(a,b,u)+undulation*sin(PI*u))
   return pt.toArray()
  },false,s<0)
  g.material.side=T.DoubleSide;return g
 }
 tailor(p,lod)
 if(st.cut==='card'&&st.skirt||!['business','silk','tie','coat','longcoat','card','vest'].includes(st.cut))return p
 let blouse=mat(st.inner,.9),lap=mat(st.coat,.94),shade=mat(st.coat,.89),seam=mat(st.coat,.92)
 lap.color.multiplyScalar(1.13);shade.color.multiplyScalar(.89);seam.color.multiplyScalar(.68)
 let shirt=[[350,-42,42],[370,-53,53],[405,-49,49],[438,-49,49],[467,-46,46],[513,-38,38],[550,-30,30],[595,-11,11],[621,-1,1]]
 sheet(blouse,shirt,1,5,2,L(7,4,2))
 sheet(mat(0xf7c8a7),[[340,-38,38],[356,-43,43],[372,-35,35],[389,-26,26],[407,-18,18],[424,-14,14],[455,-.4,.4]],1,10,2,5)
 for(let s of [-1,1]){
   let rows=[[343,40,43],[360,31,51],[380,21,53],[397,15,51],[411,19,49],[429,43,46]]
   sheet(blouse,rows,s,13,4,L(5,2,1))
   if(high){
    edge(curve([[39*s,344],[40*s,358],[31*s,379],[16*s,402],[22*s,396],[32*s,398],[45*s,428]],17),mat(0x8d7564),1.02,15)
    edge(curve([[16*s,405],[15*s,422],[0,456]],13),mat(0x9a7564),.94,8)
    edge(curve([[37*s,430],[20*s,456],[14*s,480]],10),mat(0xe9d7c3),1.5,6)
   }
   let collar=[[338,41,46],[351,48,60],[370,52,79],[390,53,92],[406,53,102],[417,51,78],[426,51,61]]
   let lapel=[[388,55,56],[399,54,63],[416,52,78],[434,49,104],[455,45,96],[492,38,79],[530,28,62],[566,18,42],[605,5,17],[621,0,4]]
   sheet(lap,collar,s,12,3,L(5,3,1))
   sheet(shade,lapel,s,11,4,L(5,3,1))
   if(high||mid){
    // Turn the lapel edges back into the jacket. At grazing angles this covers
    // the air gap left by an unattached strip of fabric.
    for(let section of [collar,lapel])for(let k of [1,2]){
      grid(p,shade,1,section.length-1,(t,v,i)=>{
       const r=section[i],a=suitPoint(r[k]*s,r[0],(section===collar?12:11)-t*16)
       return a.toArray()
      }).material.side=T.DoubleSide
    }
    let inner=curve([[44*s,340],[51*s,380],[51*s,420],[44*s,464],[28*s,531],[17*s,571],[.3*s,619]],14)
    edge(inner,ink,1.45,L(22,10,5))
    edge(curve([[44*s,340],[75*s,368],[101*s,406]],14),ink,1.35,7)
    edge(curve([[102*s,406],[79*s,416],[58*s,398]],15),ink,1.3,7)
    edge(curve([[79*s,416],[104*s,434]],14),ink,1.43,3)
    edge(curve([[104*s,434],[79*s,493],[45*s,563],[3*s,627]],15),ink,1.45,L(17,8,5))
    if(high){
     edge(curve([[85*s,563],[82*s,617],[81*s,677],[84*s,729],[96*s,810],[113*s,908]],3),seam,.82,20)
     edge(curve([[87*s,578],[83*s,618],[82*s,678],[85*s,730]],3),mat(0x494950),.6,10)
     edge(curve([[79*s,369],[109*s,383],[133*s,396],[152*s,408]],2),seam,1,10)
    }
    let pts=[[728,73,123],[733,74,124],[762,78,130],[766,82,128]]
    sheet(lap,pts,s,5,1,4)
    let aft=curve([[74*s,727],[100*s,723],[123*s,719],[129*s,753],[124*s,761],[80*s,766],[74*s,727]],6)
    edge(aft,seam,1.54,18)
    edge(curve([[74*s,730],[100*s,726],[123*s,722]],7),lap,.95,5)
    let hem=[]
    for(let i=0;i<18;i++){let a=i/17*PI*.49,x=180*sin(a),y=942-29*sin(a)**2-51*bell(x,27)*cos(a)
     hem.push(V(s*x,834-y,9+131*cos(a)**.77+1))}
    edge(hem,ink,1.7,20)
   }
 }
 if(high||mid){
  edge(curve([[0,611],[10,642],[11,719],[9,789],[7,860],[0,899]],5),ink,1.7,19)
  edge(curve([[0,455],[7,481],[7,535],[1,582]],9),mat(0xbca992),.9,13)
  if(high)edge(curve([[-12,442],[-9,482],[-9,543],[-5,578]],9),mat(0xe6d6c5),1.18,11)
 }
 for(let h of [484,542,654,740]){
  let sm=h<600,q=suitPoint(sm?-2:-4,h,sm?10:7),r=sm?3.8:8
  if(high||!sm)sphere(p,sm?blouse:metal,q.x,q.y,q.z,r,r+1,sm?2:4,L(14,7,5),L(6,4,3))
  if(high){
   if(!sm)edge(curve([[-21,h],[-5,h]],5),ink,1.8,4)
   let ring=add(p,new T.TorusGeometry(r-.7,.95,4,17),sm?mat(0xcab298):mat(0xe0ca9d,.5,.44));ring.position.copy(q);ring.position.z+=2
  }
 }
 if(!st.staff)return p
 let name=place(group(p,'nameplate'),suitPoint(-88,500,18));name.rotation.order='YXZ';name.rotation.y=-.39;name.rotation.z=.046;name.rotation.x=.19
 cube(name,metal,0,0,0,78,28,5)
 if(lod<2){cube(name,black,0,0,3.45,73,23,2);cube(name,shadowCloth,0,-1,-8,80,30,14)}
 if(high||mid){
  if(high){let gold=textTex("AN’S",210,90,"bold 70px Georgia,serif","#e5c996")
  let logo=place(plane(p,mat(0xffffff,.68,.07,{map:gold,alphaTest:.16,side:T.DoubleSide}),0,0,0,44,19),suitPoint(101,507,6))
  logo.rotation.set(.18,.57,-.07,'YXZ')}
  // Back shaping seams meet the collar and the centre vent.
  if(high)for(let s of [-1,0,1]){
   let path=bodyRows.slice(s?3:1).map(([y,r,f,b])=>[s*r*.60,834-y+10*s*s*smooth(785,943,y),b+(f-b)*(s?.1:0)-3])
   rope(p,seam,path,1,21,4)
  }
 }
 return p
}
function makeSkirt(lod){
 let g=group(null,'skirt'),rows=[[819,151,124,-110],[876,157,128,-113],[925,162,128,-116],[970,165,130,-117],[1045,171,135,-122],[1110,180,141,-126],[1184,192,149,-131],[1214,196,152,-133],[1220,196,152,-133]]
 let mesh=loft(g,mat(0xffffff,.96,0,{side:T.DoubleSide}),lod===0?rows:lod===1?sample(rows,2):[rows[0],rows[3],rows.at(-1)],[48,18,8][lod],(q,a,i,y,x,z)=>{
  let k=smooth(865,1220,y),e=cos(a),f=(sin(10*a+.3)*3+cos(7*a+.4)*4.2+sin(16*a)*1.5)*k
  if(!st.staff){q[0]*=1+.17*k;q[1]-=k*196;q[2]*=1+.112*k}q[0]+=f*sin(a);q[1]+=k*(sin(a)**4*25+cos(7*a)*2.3);q[2]+=f*e
  q[5]=col(st.leg).multiplyScalar((.88+.054*e+.049*f-.22*bell(y-940,54))*(y===1220?.6:1))
 },0,834)
 if(!lod)darkOutline(mesh,1.9,0x252228)
 let pos=mesh.geometry.attributes.position,raw=pos.array.slice()
 g.userData.fit=(knees,walk)=>{
   if(!walk)return
   let front=Math.max(knees[0].z,knees[1].z)
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>-37||z<0) continue
    let b=smooth(0,40,z)
    let cz=0
    for(let k of knees){
      let r=(x-k.x)/95
      let target=(k.z+74-13*r*r)*smooth(1.55,.74,Math.abs(r))
      cz=max(cz,target)
    }
    let deform=max(0,cz-123)
    pos.setZ(i,z+deform*b*smooth(52,322,-y))
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
 }
 mesh.frustumCulled=false
 g.userData.move=(advance,bounce,turn)=>{
  let k=abs(advance)
  for(let i=0;i<pos.count;i++){
   let x=raw[i*3],y=raw[i*3+1],z=raw[i*3+2],a=smooth(0,385,-y),side=x/202,ending=smooth(125,385,-y)
   const w=advance*side*ending
   pos.setXYZ(i,x*(1+.052*k*a)+turn*a*6,y+ending*(w*14+10*k+6*bounce),z*(1+k*ending*.095)+w*22+turn*a*8)
  }
  pos.needsUpdate=true
 }
 return g
}

function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
const sleeveProfile=[
 [-.198,1,1],[-.18,21,28],[-.135,28,47],[-.07,33,53],[0,36,55],[.13,39,59],[.32,38,56],[.56,38,53],[.73,41,53],[.83,41,49],[.89,43,49],[.95,41,48],[1,44,49],[1.05,44,50],[1.14,43,48],[1.25,42,46],[1.47,39,43],[1.7,36,40],[1.9,35,39],[1.98,35,39],[2,35,39],[2,24,25],[2,.2,.2]]
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
function limb(parent,lod,side,arm){
 let near=!lod,middle=lod===1,N=arm?[18,10,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D:(arm?(middle?[0,2,4,6,9,11,12,15,17,20,22]:[1,6,12,20]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 if(!arm&&!st.skirt)rows=rows.map(([t,x,z])=>[t,max(x,54.4),max(z,59)])
 if(arm&&st.cut==='pop')rows=rows.map(([t,x,z])=>[t,t<.8?x:x*.84,t<.8?z:z*.84])
 if(arm&&lod<2&&['check','puff'].includes(st.cut)){
  const steps=st.cut==='check'?(near?56:28):(near?35:21)
  rows=Array.from({length:steps+1},(_,j)=>{
   const t=D[0][0]+(D.at(-1)[0]-D[0][0])*j/steps,[,w,h]=section(D,t)
   const loft=st.cut==='puff'?(6+13*Math.pow(Math.abs(sin(PI*t*3.5)),.65))*smooth(.04,.31,t)*smooth(2,1.85,t):1
   return [t,w+loft,h+loft]
  })
  if(st.cut==='check')N=near?36:24
 }
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   let val=.855+.103*cos(3*a+sin(t*3))+.032*sin(6*a+2*t)+.065*sin(4*a-6*t)-.15*bell(t-.95,.04)-.13*bell(t-1.15,.09)
   let fold=t+.09*sin(a+.15)+.024*cos(2*a)
   val+=bell(t-1,.34)*(.21*sin(fold*29)-.18*cos(fold*36)-.12*cos(fold*10))
   val*=1-.34*bell(t-1.94,.13)
   c=col(st.cut==="pop"&&t>.74?0xf9ceb2:st.cut==="rescue"&&t>.43&&t<.74&&side>0?0xae322a:st.cut==="traffic"&&t>.6&&t<.83?0xebead8:st.sleeve).multiplyScalar(t===2&&r<35?.33:val)
   if(glove22&&t>=(st.face===0?1.57:1.86))c=col(glove22).multiplyScalar(.91+.075*cos(2*a))
   if(st.cut==='check'&&lod<2)c=plaid22(c,u*6,t*7)
   if(st.cut==='puff'&&lod<2)c.multiplyScalar(.74+.31*Math.abs(sin(PI*t*3.5)))
  }else{
   c=!st.skirt?col(st.leg).multiplyScalar(.89+.084*cos(a*7)-.14*bell(t-1,.156)):col(0xf4c9b2).lerp(col(0xffe2c9),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(near)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position
 let cuff
 if(arm&&lod<2&&st.cut!=='pop'){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,glove22?mat(glove22):cream,0,1,0,glove22?35:30,glove22?34:30,glove22?25:14,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;!glove22&&i<3;i++){
    let b=sphere(cuff,shadowCloth,side*(34+i),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
  }
 }
 return function(a,b,c){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   let bend=1-u.dot(v)
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    // Move the inner banks off the angle bisector to keep the elbow seamless.
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     if(t<0)center.copy(a).addScaledVector(u,-221*t).addScaledVector(X,-side*13*smooth(0,-.2,t))
     center.addScaledVector(u,13*bend*bell(t-1,.11)).addScaledVector(v,-13*bend*bell(t-1,.11))
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dr=arm?bell(t-1,.32)*(.6+.45*bend)*(sin(28*t+2.8*ca+1.1*sa)*3.9+sin(40*t+3.8*sa)*1.75):0
     let dx=(r+dr)*sa,dz=(h+dr)*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(!arm&&st.skirt&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.77).add(V(39*sa,6,41*ca)),blend)
     }
     if(arm)q.addScaledVector(ax,3*sin(an*2+3*t)*bell(t-1,.35))
     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }
   att.needsUpdate=true;mesh.geometry.computeVertexNormals()
 }
}
function makePerson(lod=0){
 const person=group(null,'AN’S · sales'),upper=group(person,'spine'),coat=makeSuit(lod),skirt=makeSkirt(lod),head=makeHead(lod)
 if(lod<2){batchRigid(head);batchRigid(coat)}
 upper.add(coat,head);if(st.skirt)person.add(skirt)
 else {
  const belt=loft(coat,mat(st.leg,.96),[[802,144,118,-107],[889,155,129,-117],[950,151,112,-110],[1002,133,79,-83],[1022,16,21,-21]],lod===2?8:20,null,0,834)
  belt.material.side=T.DoubleSide
 }
 head.scale.x=st.male?.987:1
 let arms=[],legs=[]
 for(let s of [-1,1]){
  let hand=lod===2?farHand(s):makeHand(T,s,lod),shoe=lod===2?farShoe():makeShoe(T,s,lod)
  person.add(hand,shoe)
  arms.push({s,hand,move:limb(person,lod,s,true)})
  const sole=[]
  shoe.traverse(o=>{
   if(!o.isMesh)return
   let pos=o.geometry.attributes.position
   for(let j=0;j<pos.count;j++)if(pos.getY(j)<-61)sole.push([pos.getY(j),pos.getZ(j)])
  })
  legs.push({s,shoe,sole,move:limb(person,lod,s,false)})
 }
 let shoulder=L=>V(L*156,388,-27),neutral={x:0,y:846,z:0}
 function update(mode,time){
  const manner=person.userData.manner21||0
  let walk=mode==='walk',bow=mode==='bow',guide=mode==='guide',stock=mode==='stock'
  let t=time%sizes[mode],cycle=Math.floor(time/sizes[mode]),breathe=sin(tau*time/4.6)
  let bend=bow?smooth(.5,1.66,t)*(1-smooth(2.43,3.9,t)):0
  let greet=guide?smooth(.42,1.98,t)*(1-smooth(3.48,5.12,t)):0
  let attend=guide?smooth(.12,1.15,t)*(1-smooth(3.35,4.63,t)):0
  let reach=stock?smooth(.18,1.64,t)*(1-smooth(4.85,6.18,t)):0
  let track=stock?smooth(.35,1.43,t)*(1-smooth(4.58,5.63,t)):0
  let grasp=stock?smooth(1.86,2.2,t)*(1-smooth(4.23,4.55,t)):0
  let close=stock?smooth(1.48,1.89,t)*(1-smooth(4.56,4.94,t)):0
  let lift=stock?smooth(2.22,2.9,t)*(1-smooth(3.54,4.22,t)):0
  let shift=stock?smooth(2.68,3.68,t):0
  let back=!!(cycle%2)
  const jar=V(mix(-275,-424,back?1-shift:shift),973+lift*108,289-24*lift)
  // Ground contact lasts 58 percent of a stride, with two short double-support intervals.
  let q=walk?(time/1.14)%1:0,sw=walk?cos(q*tau):0,stride=walk?sin(q*tau):0
  let transfer=walk?22*sin(tau*(q-.035)):mode==='idle'?11*sin(tau*t/6.4):0
  let sitting=mode==="sit";let hipY=sitting?529:walk?844-18*sw*sw:846-abs(transfer)*.14
  let hip=V(transfer+10*greet-17*reach,hipY,-16*bend)
  upper.position.copy(hip)
  upper.rotation.order='YXZ'
  upper.rotation.set(.006+.51*bend+.128*track+.045*(+walk)+breathe*.004,.09*sw+.215*greet-.35*track,-.002*transfer-.057*greet+.046*reach,'YXZ')
  coat.scale.set(1+.0013*breathe,1+.0033*breathe,1+.008*breathe)
  head.position.set(0,538+1.95*breathe,-8)
  head.rotation.set(.01+.176*bend+.19*track+.021*sin(time*2.4),-.095*sw+.44*attend-.34*track+sin(time*1.2)*.019,.0019*transfer+.042*greet,'YXZ')
  if(manner&&mode==='idle'){
   head.rotation.y+=.19*sin(.83*time+manner)
   head.rotation.x+=.095+.073*cos(1.135*time+manner)
   if(!st.staff)upper.rotation.z+=.025*sin(time*.6+manner)
  }
  skirt.position.copy(hip);skirt.rotation.y=-.055*sw+.034*greet-.082*reach
  if(st.skirt)skirt.userData.move(sw,abs(stride),.35*stride+track*.4)
  let knees=[]
  let parts={jar,grasp,lift,shift,reach,close,bend,greet,hips:hip,wrists:[],feet:[],elbows:[]}
  for(let {s,shoe,sole,move} of legs){
   let f=walk?(q+(s===1?0:.5))%1:0
   let d=walk?f<.58?1-2*f/.58:-1+2*smooth(.58,1,f):0
   let air=walk&&f>.58?sin(PI*(f-.58)/.42):0
   let kick=walk?(.31*smooth(.43,.62,f)*(1-smooth(.65,.86,f))-.07*bell(f-.91,.05)):0
   let shoeZ=sitting?366:walk?d*152:-11-s*24
   let heel=95
   if(walk&&abs(kick)>.00001){
    heel=0
    for(let [y,z] of sole)heel=max(heel,sin(kick)*z-cos(kick)*y)
    shoeZ+=95*sin(kick)+(kick>0?132:-41)*(1-cos(kick))
   }
   shoe.position.set(s*(walk?54:49),heel+air*32,shoeZ)
   shoe.rotation.set(kick,(walk?.055:.119)*s,0,'YXZ')
   let h=hip.clone().add(V(s*72,-3,-s*sw*13)),b=shoe.position
   let knee=sitting?V(s*83,512,396):chain(h,b,399,347,V(.024*s,0,1));knees.push(knee.clone().sub(hip))
   move(h,knee,b);parts.feet.push(b.toArray())
  }
  let W=(x,y,z)=>V(x,y,z).applyQuaternion(upper.quaternion).add(hip)
  if(st.skirt)skirt.userData.fit(knees,walk);parts.knees=knees
  for(let {s,hand,move} of arms){
   let a=W(s*151,388,-27)
   let target=W(s*68,30+(s<0?-3:3),s===1?211:172)
   let Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(s===1?.025:-.105,-s*.025,-s*.895,'ZXY')))
   let curl=s===1?.215:.073,spread=0,pole=V(.72*s,-1,-.55)
   if(walk){
    let l=-sw*s
    target=W(200*s,-69+22*abs(l),26+154*l)
    Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.38*l-.1,s*1.37,.03*s,'XYZ')))
    pole=V(.23*s,-.24,-1)
    curl=.085
   }else if(guide&&s===1){
    let r=V(565,1198+26*sin(t*2.35),132)
    let v=V(1,.22,.14).normalize(),n=V(-.19,.85,.48).normalize(),x=v.clone().cross(n).normalize()
    let goal=basis(x,v.clone().negate(),x.clone().cross(v).negate())
    target.lerpVectors(target,r,greet).add(V(0,59,138).multiplyScalar(sin(PI*greet)))
    Qw.slerp(goal,greet);spread=.26*greet;curl=mix(curl,.017,greet)
    pole=V(.15,-1,-.58)
   }else if(stock&&s===-1){
    // Align palm, wrist and independent thumb with a 55-unit cylinder.
    let rot=basis(Y,V(0,0,-1),V(-1,0,0))
    let pos=jar.clone().sub(V(0,-55,-39).applyQuaternion(rot)).add(V(-50*(1-close),0,-8*(1-close)))
    target.lerp(pos,reach).addScaledVector(V(-88,96,38),sin(PI*reach))
    Qw.slerp(rot,reach)
    curl=mix(curl,.374+.626*grasp,reach)
    pole=V(-.58,-.81,-.3)
   }else if((stock&&s===1)||(guide&&s===-1)){
    let factor=stock?reach:greet;curl=mix(curl,.035,factor)
    target.lerp(W(s*93,9,154),factor);Qw.slerp(upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.08,-s*.3,-s*.55,'YXZ'))),factor)
   }
   if(sitting)target=W(107*s,109,307)
   if(!walk&&!sitting&&!st.staff){
    target=W(203*s,-85,32+sin(time)*9)
    Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(.035,-s*.14,-s*.035,'ZXY')))
   }
   if(mode==='idle'&&manner){
     if(!st.staff&&manner===3){
      target=W(s*61,39+12*breathe,s>0?215:173)
      Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.05,-s*.032,-s*.88,'ZXY')))
     }else if(manner===2&&s===-1||manner===1&&s===1){
      const reach=.5+.5*sin(time*1.12+s*1.35)
      target=W(s*(87+42*reach),st.staff?176-40*reach:124+72*reach,st.staff?238+90*reach:226+55*reach)
      Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-1.18,-s*.28,-s*.48,'ZXY')))
      curl=.18+.13*reach
     }
   }
   if(!walk&&!guide&&!stock)target.y+=breathe*1.1
   let joint=chain(a,target,248,240,pole)
   move(a,joint,target)
   hand.position.copy(target);hand.quaternion.copy(Qw);hand.userData.pose(curl,spread)
   parts.wrists.push(target.toArray());parts.elbows.push(joint.toArray())
   if(s===-1)parts.hold=target.clone().add(V(0,-55,-39).applyQuaternion(Qw)).distanceTo(jar)
  }
  person.userData.parts=parts;return parts
 }
 person.userData={update,lod,head,upper,arms,legs};update('idle',0)
 return lod?compactFigure(person):person
}
const sizes={sit:5.9,idle:6.4,walk:1.14,bow:4.6,stock:6.5,guide:5.7}


let root=makePerson(level)
 root.name=st.name;root.userData.style=st
 root.scale.set(st.width*.001,st.height/1577,.001)
 return root
 }finally{THREE.ColorManagement.legacyMode=old}
}

// Dynamic pass. A garment belongs to a persistent person ID, never to a frame.
const T=THREE,world=new T.Scene(),cache=new Map(),poses=new Map(),pool=new Map()
const plane=new T.Frustum(),matrix=new T.Matrix4(),pos=new T.Vector3(),eye=new T.Vector3(),sph=new T.Sphere(new T.Vector3(),1.164),dummy=new T.Object3D()
const atlas=new T.Texture(IMG)
const tint21=new T.DataTexture(new Uint8Array([243,192,159,255]),1,1)
tint21.encoding=atlas.encoding=T.sRGBEncoding;tint21.needsUpdate=true
atlasReady.then(()=>{painted21=true;atlas.needsUpdate=true;coatMat.uniforms.atlas.value=atlas;tint21.dispose()})
const ambient=new T.HemisphereLight(0xfff9f4,0xf9ecdf,.62);world.add(ambient)
for(const [c,k,x,y,z] of [[0xfff9f1,.56,-2,3.84,2.45],[0xf4f4ff,.22,2.8,1.85,2],[0xffead7,.63,1.3,2.56,-1.92]]){
 const key=new T.DirectionalLight(c,k);key.position.set(x,y,z);world.add(key)
}
const contact=new T.InstancedMesh(new T.CircleGeometry(1,10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x170f09,transparent:true,depthWrite:false,opacity:.202,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),300)
contact.frustumCulled=false;contact.count=0;world.add(contact)
const coatMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{atlas:{value:tint21}},
 vertexShader:`attribute vec3 color;
 attribute vec4 coat21;
 attribute vec4 sl21;
 attribute vec4 leg21;
 attribute vec4 head21;
 varying vec3 albedo;
 varying vec3 sample21;
 void main(){
  vec3 c=color;
  float m=0.;
  if(c.r>c.g*3.&&c.r>c.b*3.) c=coat21.rgb*c.r;
  else if(c.b>c.r*3.&&c.b>c.g*3.) c=head21.rgb*c.b;
  else if(c.g>c.r*3.&&c.g>c.b*3.) c=leg21.rgb*c.g;
  else if(c.g<.05&&c.r>.1&&c.b>.1)c=sl21.rgb*c.b;
  else if(length(uv-vec2(.014,.013))>.001)m=1.;
  sample21=vec3((vec2(coat21.w,sl21.w)+vec2(uv.x,1.-uv.y))/vec2(8.,6.),m);
  sample21.y=1.-sample21.y;
  albedo=c*(.82+.36*max(0.,dot(normal,normalize(vec3(.2,1.,.6)))));
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`uniform sampler2D atlas; varying vec3 sample21;varying vec3 albedo;
 void main(){
  gl_FragColor=vec4(sample21.z>.5?texture2D(atlas,sample21.xy).rgb:albedo,1.);
  #include <encodings_fragment>
 }`})
function far(a){
 let mode=a.mode,ph=a.time
 const skirt=a.st.skirt?1:0,hair=a.st.haircut
 const type=hair==='long'||hair==='bob'||hair==='fringe'?'bob':hair==='cap'||hair==='pony'&&a.st.staff?'cap':hair==='cook'?'cook':a.st.male?'none':'bun'
 // a24 D: 먼 모양도 가까운 모양과 같은 규칙(직원/손님 팔 자세·manner)으로 자세를 뽑음 — 확대할 때 손이 갑자기 바뀌지 않게.
 const staff24=a.st.staff?1:0,man24=mode==='idle'?a.id%4:0,steps24=a.px<22?6:12
 const n=mode==='walk'?Math.floor(ph*steps24/1.14)%steps24*(12/steps24):mode==='sit'?0:mode==='idle'?Math.floor((ph%6.4)/.8)%8:Math.floor(ph*2)%12
 const glove22=gloves22(a.st),key22=type+skirt+':'+glove22+':'+staff24,code=key22+mode+n+':'+man24
 let mesh=poses.get(code)
 if(!mesh){
  let shape=pool.get(key22)
  if(!shape){
   shape=figure({...dressed(14),staff:!!staff24,glove22,haircut:type,coat:0xff0000,leg:0x00ff00,hairCol:0x0000ff,sleeve:0xff00ff,skirt},2)
   pool.set(key22,shape)
  }
  shape.userData.manner21=man24
  shape.userData.update(mode,mode==='walk'?n*1.14/12:mode==='idle'?n*.8:n*.5)
  const g=shape.children[0].geometry.clone()
  g.userData={}
  for(const key of ['coat21','sl21','leg21','head21'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(4*140),4))
  mesh=new T.InstancedMesh(g,coatMat,140);mesh.frustumCulled=false;mesh.count=0;mesh.name='공유 자세 · '+code
  poses.set(code,mesh);world.add(mesh)
 }
 let j=mesh.count++
 const comp=mesh.geometry.attributes,c=new T.Color(),s=a.st
 function write(at,val,w){c.setHex(val);if(T.ColorManagement.legacyMode)c.convertSRGBToLinear();at.setXYZW(j,c.r,c.g,c.b,w);at.needsUpdate=true}
 write(comp.coat21,s.coat,(s.portrait??s.face)%8);write(comp.sl21,s.sleeve,Math.floor((s.portrait??s.face)/8));write(comp.leg21,s.leg,0);write(comp.head21,s.hairCol,0)
 dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(0,a.yaw,0);dummy.scale.set(s.width*.001,s.height/1577,.001);dummy.updateMatrix()
 mesh.setMatrixAt(j,dummy.matrix);mesh.instanceMatrix.needsUpdate=true;mesh.visible=true
}
function drop(o){
 o.removeFromParent()
 const materials=new Set(),geometry=new Set()
 o.traverse(m=>{if(m.isMesh){geometry.add(m.geometry);materials.add(m.material)}})
 for(let g of geometry)g.dispose()
 for(let m of materials){m.map?.dispose();m.dispose()}
}
let tick=0
function near(a,lod){
 const s=a.st,k=lod+':'+a.id+':'+s.face+':'+s.cut+':'+(s.portrait??s.face)
 let o=cache.get(k)
 if(!o){
  o=figure(s,lod);cache.set(k,o);world.add(o)
 }
 o.visible=true;o.position.set(a.x,a.y,a.z);o.rotation.y=a.yaw
 const at=o.userData;at.manner21=a.id%4
 const frame=Math.floor((a.time||0)*(a.mode==='idle'?12:lod===0?40:25))
 if(at.mode21!==a.mode||at.frame21!==frame){
  at.update(a.mode,a.time);at.mode21=a.mode;at.frame21=frame
 }
 at.tick21=tick
}
const guestMap=new Map()
function guest(id){
 if(guestMap.has(id))return guestMap.get(id)
 const n=(id*13+7)%32,i=15+n,sex=looks[n][3]||0
 const options=looks.map((r,j)=>[j,r]).filter(([j,r])=>(r[3]||0)===sex)
 const hair=options.filter(([j,r])=>['silver','grey'].includes(r[0])===['silver','grey'].includes(looks[n][0]))
 const shuff=Math.floor(id/32),idx=shuff%3===0?n:options[(id*7+shuff)%options.length][0]
 let h=shuff%3===0?n:hair[(id+shuff*5)%hair.length][0]
 const chosen22=({765:28,766:27,767:38,768:41,769:25})[id]
 const s=chosen22?dressed(chosen22):dressed(i,15+idx,15+h)
 guestMap.set(id,s);return s
}
const staff=wardrobe.map((_,i)=>dressed(i))
function person(id,r){
 if(r.role==='valet')return staff[1]
 if(r.role==='service'){
  const f=parseInt(r.level)
  if(f===14||f===15)return staff[[4,5,2,3,0,4][id%6]]
  if(f===16||f===17||r.level==='B1')return staff[id%2?9:0]
  if(f===1)return staff[3]
  return staff[[13,0,14,11,12,5][id%6]]
 }
 return guest(id)
}
const audit={rows:[],counts:[],staff:[],total:0},lodWas24=new Map()
function paint(actors,R,camera){
 tick++
 for(let o of cache.values())o.visible=false
 for(let o of poses.values()){o.count=0;o.visible=false}
 camera.updateMatrixWorld();plane.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const height=R.getRenderTarget()?.height||R.domElement.height
 const vertical=1/Math.abs(camera.projectionMatrix.elements[5])
 const list=[]
 for(let a of actors){
  if(!Number.isFinite(a.x+a.y+a.z+a.yaw+a.time))continue
  if(a.st.staff)a.st=profile22(a.st,a.id)
  sph.center.set(a.x,a.y+.83,a.z)
  if(!plane.intersectsSphere(sph))continue
  if(camera.isPerspectiveCamera&&camera.position.distanceTo(sph.center)<.66)continue
  eye.copy(sph.center).applyMatrix4(camera.matrixWorldInverse)
  pos.copy(sph.center).project(camera)
  const scale=vertical*(camera.isPerspectiveCamera?Math.max(.5,-eye.z):1)
  // Orthographic overhead shots shorten the torso on screen.
  const tilt=camera.isOrthographicCamera?Math.abs(camera.matrixWorld.elements[9]):0
  a.px=height*a.st.height/(2*scale)*Math.min(1,Math.sqrt(Math.max(0,1-tilt*tilt))+.32*tilt)
  a.score=pos.x*pos.x+pos.y*pos.y+(a.px>108?Math.abs(eye.z)*.0004:0)
  list.push(a)
 }
 list.sort((a,b)=>a.score-b.score)
 let high=0,mid=0,low=0
 contact.count=0
 for(const a of list){
  // a24 D: 단계 경계에서 왔다 갔다 하지 않게 조금 겹쳐 둠(이미 가까운 단계면 10% 작아져도 유지).
  const was24=lodWas24.get(a.id)??2
  let lod=!painted21?2:a.px>=(was24===0?150:165)&&high<2&&a.score<1.35?0:a.px>=(was24<2?52:58)&&mid<6?1:2
  lodWas24.set(a.id,lod)
  if(lod===2){far(a);low++}
  else{near(a,lod);if(lod)mid++;else high++}
  a.lod=lod
  if(a.mode!=='sit'){
   dummy.rotation.set(0,a.yaw,0);dummy.scale.set(.217,1,a.mode==='walk'?.247:.18);dummy.position.set(a.x,a.y+.009,a.z);dummy.updateMatrix()
   contact.setMatrixAt(contact.count++,dummy.matrix)
  }
 }
 contact.visible=contact.count>0;contact.instanceMatrix.needsUpdate=true
 if(cache.size>15){
  for(const [k,o]of [...cache].sort((a,b)=>a[1].userData.tick21-b[1].userData.tick21)){
   if(cache.size<=14||o.visible)break
   drop(o);cache.delete(k)
  }
 }
 audit.counts=[high,mid,low];audit.total=list.length
 audit.rows=list.map(a=>[a.id,a.st.name,a.lod,+a.x.toFixed(2),+a.y.toFixed(2),+a.z.toFixed(2),+a.yaw.toFixed(3),a.mode])
 audit.staff=actors.filter(a=>a.st.staff).map(a=>[a.id,a.st.face,a.x,a.y,a.z,a.yaw])
 if(list.length)R.render(world,camera)
}
G.Model21={profile22,gloves22,profiles22,live21:true,feed21,ready21,figure,dressed,atlasReady,person,staff,guest,audit,paint,world,poses}
})(globalThis)

;(()=>{
;(function(G,T){
'use strict'
const {cos,sin,atan2,min,max,hypot,PI}=Math,AI=G.DEPT_AI
const lanes={"1F":[0,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[299.041,-44.467],[310.041,-44.467]]],["customer",[[327.997,-6.615],[326.876,-13.585]]],["customer",[[272.017,-6.615],[272.017,-13.585]]]]],"2F":[6,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[274.838,12.263],[274.838,1.263]]],["customer",[[292.353,23.633],[303.353,23.633]]],["customer",[[270.773,-31.415],[270.773,-41.133]]],["service",[[298.202,-58.679],[309.073,-58.679]]]]],"3F":[12,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[334.317,-25.173],[329.637,-15.496]]],["customer",[[298.165,-58.506],[309.073,-58.506]]],["customer",[[272.839,-31.415],[272.839,-40.728]]],["service",[[275.187,15.198],[275.187,6.048]]]]],"4F":[17,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[298.134,-58.92],[307.132,-58.92]]],["customer",[[272.73,-31.415],[272.73,-40.728]]],["customer",[[300.866,29.09],[300.866,19.901]]]]],"5F":[21.5,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[274.615,15.704],[274.615,6.251]]],["customer",[[298.926,29.095],[298.926,19.876]]],["customer",[[327.504,-31.415],[327.504,-40.883]]]]],"6F":[26,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[272.807,-31.415],[272.807,-40.728]]],["customer",[[272.597,13.794],[266.907,4.38]]],["customer",[[292.369,27.769],[303.369,27.769]]]]],"7F":[30.5,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[325.474,-0.366],[334.939,-0.366]]],["customer",[[335.585,-23.027],[328.415,-20.231]]],["customer",[[269.121,8.568],[277.849,8.568]]],["service",[[264.415,-20.898],[267.712,-20.898]]],["customer",[[266.317,-0.413],[274.518,-0.413]]],["customer",[[274.175,17.819],[276.99,17.819]]],["service",[[323.565,12.343],[328.286,12.343]]]]],"8F":[34.7,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[269.814,11.073],[268.52,1.231]]],["customer",[[321.414,-1.21],[332.413,-1.348]]],["customer",[[270.346,-31.415],[270.346,-41.133]]]]],"9F":[38.9,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[321.141,-3.707],[332.141,-3.707]]],["customer",[[264.623,-4.543],[274.463,-4.543]]],["customer",[[308.425,-47.815],[308.425,-58.03]]]]],"10F":[43.1,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[270.374,-31.415],[270.374,-41.133]]],["customer",[[329.477,-31.415],[329.477,-41.133]]],["customer",[[309.742,-47.815],[309.742,-55.992]]]]],"11F":[47.3,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[328.415,-20.892],[335.408,-20.892]]],["customer",[[264.883,-22.192],[268.871,-22.192]]],["customer",[[335.448,-25.224],[332.467,-26.117]]],["service",[[292.0,-56.5],[292.0,-58.8]]],["customer",[[264.902,-18.921],[268.402,-19.141]]],["customer",[[276.533,-35.057],[268.442,-40.959]]],["service",[[333.58,-21.845],[335.408,-21.845]]]]],"12F":[51.5,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[265.447,-18.776],[265.447,-27.533]]],["customer",[[308.407,-48.033],[308.407,-59.033]]],["customer",[[324.82,-31.467],[324.82,-42.033]]]]],"13F":[55.7,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[325.967,-41.707],[330.671,-41.707]]],["customer",[[306.722,-48.22],[306.722,-59.22]]],["customer",[[269.998,-31.405],[269.998,-38.533]]]]],"14F":[59.9,[["transfer",[[267.05,-42.25],[267.05,-43.4],[268.5,-43.9],[268.5,-45.3],[271.0,-45.7],[273.0,-45.7]]],["service",[[301.481,-48.318],[301.481,-59.318]]],["service",[[266.751,-48.067],[268.359,-53.618]]],["service",[[333.385,-48.402],[331.442,-53.544]]]]],"15F":[64.1,[["transfer",[[267.05,-42.25],[267.05,-43.4],[268.5,-43.9],[268.5,-45.3],[271.0,-45.7],[273.0,-45.7]]],["service",[[303.875,-50.508],[303.875,-59.507]]],["service",[[267.914,-48.067],[267.914,-53.179]]],["service",[[332.105,-53.158],[332.166,-48.067]]]]],"16F":[68.3,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[304.573,-48.246],[304.573,-59.246]]],["customer",[[265.3,-42.7],[267.6,-42.7]]],["customer",[[332.4,-42.95],[333.7,-42.95]]],["service",[[289.799,-48.046],[289.799,-56.746]]],["customer",[[299.249,-57.421],[299.249,-59.573]]],["customer",[[333.9,-42.85],[334.7,-42.85]]],["service",[[296.831,-57.63],[296.831,-59.536]]]]],"17F":[72.5,[["transfer",[[286.88,-49.375],[288.32,-49.375],[288.68,-47.275]]],["service",[[294.519,-59.328],[305.519,-59.328]]],["customer",[[334.382,-47.415],[334.382,-49.847]]],["customer",[[292.982,-48.205],[292.982,-59.205]]],["service",[[310.203,-50.642],[310.203,-59.097]]],["customer",[[309.177,-50.642],[306.974,-59.354]]],["customer",[[332.338,-45.015],[332.338,-46.703]]],["service",[[333.349,-45.015],[333.349,-47.026]]]]],"B1":[0.012,[["service",[[280.602,6.721],[280.602,-4.279]]],["customer",[[288.532,-27.91],[288.532,-38.91]]],["customer",[[313.112,-48.015],[313.112,-58.703]]],["service",[[287.013,-48.015],[287.013,-58.727]]]]],"B2":[0.025,[["valet",[[323.4,-36.415],[323.11,-36.13]]],["valet",[[329.6,-36.415],[329.89,-36.13]]]]]}
const bank=new Map(),journeys=[],portals=[],drive=new Float32Array(128),roster=[],pairInfo={},transferQueue=[]
let now=0,rest=0,body=null,live=null,boarding=0,passes=0,missed=0,period=0
// a24 D: 판단은 20 Hz 그대로, 그림은 매 프레임 두 판단 사이를 이어서(보간) 그림 — 사람이 3프레임마다 툭툭 움직이던 버벅임 없앰.
// 화면 시각 = 마지막 판단보다 한 걸음(0.05초) 늦은 시각 + 남은 시간. 계산식으로 움직이는 사람도 같은 시각(tR)을 씀.
let stepN=0,alpha=0,tR=0
const cur24=new Float32Array(600),prv24=new Float32Array(600),stampP=new Int32Array(100).fill(-9),stampW=new Int32Array(100).fill(-9)
const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d))
for(const floor in lanes){
 const [height,tracks]=lanes[floor]
 for(const [role,p] of tracks){
  let d=0,s=[0]
  for(let i=1;i<p.length;i++){d+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);s.push(d)}
  const id=roster.length,r={id,role,mode:'walk',level:floor,d,dist:d*((id*.471+.25)%1),sign:1,v:0,s,p,phase:id*.1%1,x:0,z:0,h:height,yaw:0,wait:0,visits:0,pace:.85+(id*3%7)*.073,at:0}
  if(role==='transfer'){portals.push(r);r.dist=d*.63;r.visits=0;r.wait=(portals.length%4)*.72}
  roster.push(r)
 }
}
const N=roster.length
for(let i=N;i<100;i++)roster.push({id:i,role:'garage',level:'B'+(2+Math.floor((i-N)/2)),mode:'arrive',visits:0})
function leg(r){
 let i=1;while(i<r.s.length-1&&r.s[i]<r.dist)i++
 const a=r.p[i-1],b=r.p[i],u=(r.dist-r.s[i-1])/(r.s[i]-r.s[i-1])
 r.x=a[0]+(b[0]-a[0])*u;r.z=a[1]+(b[1]-a[1])*u
 let yaw=atan2((b[0]-a[0])*r.sign,(b[1]-a[1])*r.sign)
 if(r.level==='B2'&&r.role==='valet'){
  const slot=r.p[0][0],cycle=(now+(slot<326?0:5.8))%17
  const k=Math.min(1,Math.max(0,(cycle-9)/1.35),Math.max(0,(14.5-cycle)/1.35))
  const k2=k*k*(3-2*k),sgn=slot<326?1:-1
  r.x=slot;r.z=-36.415
  r.yaw=PI-.23*sgn+.085*sin(now*.69+r.id)-.49*k2*sgn
  r.v=0;r.phase=0;r.mode=cycle>9.5&&cycle<13.4?'guide':'idle'
  return
 }
 if(r.t==null){r.yaw=yaw;r.t=0}
 r.yaw+=min(.32,max(-.32,atan2(sin(yaw-r.yaw),cos(yaw-r.yaw))))
}
for(let i=0;i<N;i++)leg(roster[i])
function handoff(){
 // The A lift has one reserved landing space per level. Exchange boarding passes
 // only after everybody in a circuit has returned to their own threshold.
 for(const group of [portals.filter(p=>p.level!=='14F'&&p.level!=='15F'),portals.filter(p=>p.level==='14F'||p.level==='15F')]){
  if(!group.length||group.some(p=>p.mode!=='lift'||p.wait>0))continue
  let last=group[group.length-1].id
  for(const r of group){
   const old=r.id;r.id=last;r.mode='walk';r.sign=1;r.dist=0;r.wait=0;r.phase=0;last=old
   boarding++
  }
 }
}
function step(){
 const dt=.05;now+=dt;stepN++
 for(let i=0;i<N;i++){
  const r=roster[i]
  if(r.level==='B2'&&r.role==='valet'){leg(r);continue}
  if(r.wait>0||r.mode==='lift'){r.wait-=dt;r.v=0;leg(r);continue}
  r.mode='walk'
  const d=r.sign>0?r.d-r.dist:r.dist
  r.v=min(r.v+dt*2.7,r.pace,Math.sqrt(4.6*max(0,d)))
  const w=min(d,r.v*dt)
  r.dist+=w*r.sign;r.phase=(r.phase+w/1.08)%1
  if(d-w<.00001){
   r.sign*=-1;r.visits++;r.v=0;r.at=now
   if(r.role==='transfer'&&r.sign===1){r.mode='lift';r.wait=2.5}
   else if(r.role==='service'||r.role==='valet'){
    r.mode=r.role==='valet'?'guide':['guide','bow','stock'][(r.visits+r.id)%3]
    r.wait=r.mode==='guide'?5.7:r.mode==='bow'?4.6:6.5
   }else{r.mode='idle';r.wait=r.role==='transfer'?1.92:1.1+((r.visits*5+r.id)%13)*.279}
  }
  leg(r)
 }
 if(++period%4===0)handoff()
 for(const B of browse24.values())if(B)browseStep24(B,dt)
 for(const z of bank.values()){
  if(z.ok.length&&z.next<=now){
   const k=z.serial%2
   if(z.engine.spawnTagged(z.ok[z.serial%z.ok.length],k,z.offset+k)){z.next=now+12.4;z.serial++}else z.next=now+1
  }
  z.engine.step(dt)
 }
}
function advance(dt){
 rest+=min(1,max(0,dt))
 while(rest>=.049999){step();rest-=.05}
 alpha=min(1,max(0,rest/.05));tR=max(0,now-.05+rest)
}
function garage(k,nav,F,parked){
 let z=bank.get(k)
 if(z)return
 const offset=N+(Number(k[1])-2)*2
 const spec=AI.spec(nav,F)
 const engine=AI.create(spec,{seed:363+offset,singleFile:true,cap:2,onDone:(...a)=>{passes++}})
 engine.stop();engine.deferFlush(true)
 const L=AI.LOT.get(k)
 if(L){AI.LOT.reset(k);let set=new Set(parked)
  for(let s of nav.stalls)if(set.has(s.num))AI.LOT.park(k,s.c,true)}
 const ok=[],doors=Object.create(null)
 engine.P.forEach((p,i)=>{if(p.ok){ok.push(i);doors[p.q.id]=[0,0]}})
 z={engine,offset,ok,doors,next:now+6.42,serial:1}
 bank.set(k,z);pairInfo[k]=z
 if(ok.length){engine.spawnTagged(ok[0],0,offset);for(let j=0;j<42;j++)engine.step(.05)}
}
const byFloor21={"2F":[[-1,269.45,6.024,-19.306,269.45,-20.066,-1.570793,"2F-34"],[-1,267.7347,6.024,-22.5922,267.7347,-22.5922,1.208,"2F-34"],[-1,270.1796,6.024,-22.4,270.1796,-22.4,3.141593,"2F-34"],[-1,265.204,6.024,-19.9597,265.204,-19.9597,-1.570793,"2F-34"],[-1,270.4071,6.024,-16.5484,270.4071,-16.5484,-1.783593,"2F-34"],[-1,328.9145,6.024,4.5716,328.6629,5.2888,-1.9082,"2F-04"],[-1,324.6302,6.024,5.4284,324.6302,5.4284,1.233393,"2F-04"],[-1,333.7156,6.024,2.7815,333.7156,2.7815,2.957293,"2F-04"],[-1,327.3241,6.024,9.1753,327.3241,9.1753,-2.2182,"2F-04"],[-1,321.5108,6.024,11.6026,321.5108,11.6026,-0.737693,"2F-04"],[-1,299.5273,6.024,-52.65,300.0973,-52.65,3.141593,"2F-20"],[-1,302.87,6.024,-49.5,302.87,-49.5,0.0,"2F-20"],[-1,297.928,6.024,-56.325,297.928,-56.325,0.0,"2F-20"],[-1,309.51,6.024,-53.0604,309.51,-53.0604,1.570793,"2F-20"],[-1,293.2659,6.024,-58.6808,293.2659,-58.6808,-3.080593,"2F-20"]],"11F":[[9,291.99,47.324,-55.06,291.99,-55.06,-0.721,"11F-33"],[13,308.235,47.324,-52.429,308.235,-52.429,2.421,"11F-34"]],"13F":[[6,332.005,55.724000000000004,-42.78,332.005,-42.78,3.992,"13F-07"]],"14F":[[9,302.92,59.924,-52.349,302.92,-52.349,-0.721,"14F-07"]],"16F":[[9,335.25,68.324,-43.95,335.25,-43.95,-1.5708,"16F-02"],[13,298.298,68.324,-48.07,298.298,-48.07,3.992,"16F-07"],[13,275.82,68.324,-41.45,275.82,-41.45,1.5708,"16F-12"]],"17F":[[7,297.52,72.524,-49.395,297.52,-49.395,0,"17F-05"],[9,331.64,72.524,-46.66,331.64,-46.66,2.421,"17F-08"]]}
// a24 D: 매장 손님 둘러보기 — 손님이 한 자리에 뭉쳐 서 있지 않고, 매장 자료(retail20 집기·매장 영역)로 만든 걷기 격자 위에서
// 진열대 앞 자리로 걸어가 몸을 돌려 상품을 보고(5~14초), 다른 빈 자리로 옮김. 집기 관통 0(격자), 손님끼리 0.6 m 안 겹침(서로 비켜 기다림).
// 집기 자리가 바뀌어도(매장 담당이 고쳐도) 층 자료를 그때그때 읽어 맞춤. 판단은 20 Hz(step), 그림은 보간.
const browse24=new Map()
function rnd24(a,b){const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
function inPoly24(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function storeGrid24(F,L){
 const zi=F.zoneIDs?.indexOf(L),row=(F.retail20||[]).find(r=>r.id===L)
 if(zi==null||zi<0||!row)return null
 const rings=F.zones[zi][2].map(r=>r.map(([x,y])=>[260+x,18-y]))
 const P=rings[0];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
 for(const [x,z] of P){x0=min(x0,x);z0=min(z0,z);x1=max(x1,x);z1=max(z1,z)}
 const cs=.2,W=Math.ceil((x1-x0)/cs)+1,H=Math.ceil((z1-z0)/cs)+1,g=new Uint8Array(W*H)
 const inside=(x,z)=>inPoly24(P,x,z)&&!rings.slice(1).some(h=>inPoly24(h,x,z))
 const fx=row.fixtures.map(([id,kind,x,y,r,w,d,h,sku,n])=>({id,kind,cx:260+x,cz:18-y,ux:cos(r),uz:-sin(r),vx:sin(r),vz:cos(r),hw:w/2,hd:d/2,n}))
 const hit=(x,z,m)=>fx.some(f=>{const dx=x-f.cx,dz=z-f.cz;return Math.abs(dx*f.ux+dz*f.uz)<f.hw+m&&Math.abs(dx*f.vx+dz*f.vz)<f.hd+m})
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=x0+i*cs,z=z0+j*cs
  if(!inside(x,z))continue
  if(!inside(x+.3,z)||!inside(x-.3,z)||!inside(x,z+.3)||!inside(x,z-.3))continue
  if(hit(x,z,.3))continue
  g[j*W+i]=1
 }
 const G0={x0,z0,cs,W,H,g,fx}
 const cell=(x,z)=>{const i=Math.round((x-x0)/cs),j=Math.round((z-z0)/cs);return i<0||j<0||i>=W||j>=H?-1:j*W+i}
 G0.cell=cell;G0.ok=(x,z)=>{const c=cell(x,z);return c>=0&&g[c]===1}
 // 진열대마다 앞(손님 쪽) 자리: 집기 앞면에서 0.5 m. 걸을 수 있는 쪽만.
 const spots=[]
 for(const f of fx){
  if(/계산대|창고|받침$/.test(f.kind)&&!/마네킹/.test(f.kind))continue
  for(const s of [-1,1]){
   const x=f.cx+f.vx*s*(f.hd+.5),z=f.cz+f.vz*s*(f.hd+.5)
   if(G0.ok(x,z))spots.push({x,z,yaw:atan2(f.cx-x,f.cz-z),f:f.id})
  }
  if(f.hw>.9)for(const s of [-1,1]){/* 넓은 섬 진열대는 양 끝에서도 봄 */
   const x=f.cx+f.ux*s*(f.hw+.5),z=f.cz+f.uz*s*(f.hw+.5)
   if(f.hd>.45&&G0.ok(x,z))spots.push({x,z,yaw:atan2(f.cx-x,f.cz-z),f:f.id})
  }
 }
 G0.spots=spots
 return G0
}
function path24(G0,ax,az,bx,bz){
 const {W,H,g,cs,x0,z0}=G0,s=G0.cell(ax,az),t=G0.cell(bx,bz)
 if(s<0||t<0||!g[t])return null
 const prev=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H);let h=0,e=0
 // 출발 칸이 집기 가장자리에 걸려도 가장 가까운 걸을 수 있는 칸에서 시작
 let s0=s;if(!g[s0]){let best=-1,bd=1e9;for(let dj=-4;dj<=4;dj++)for(let di=-4;di<=4;di++){const c=s+dj*W+di;if(c>=0&&c<W*H&&g[c]&&di*di+dj*dj<bd){bd=di*di+dj*dj;best=c}}if(best<0)return null;s0=best}
 q[e++]=s0;prev[s0]=s0
 while(h<e){const c=q[h++];if(c===t)break;const i=c%W,j=(c-i)/W
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+di,J=j+dj;if(I<0||J<0||I>=W||J>=H)continue;const n=J*W+I
   if(!g[n]||prev[n]>=0)continue;if(di&&dj&&(!g[j*W+I]||!g[J*W+i]))continue;prev[n]=c;q[e++]=n}}
 if(prev[t]<0)return null
 const cells=[];for(let c=t;;c=prev[c]){cells.push(c);if(c===s0)break}
 cells.reverse()
 const pt=c=>[x0+(c%W)*cs,z0+Math.floor(c/W)*cs]
 const clear=(a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/(cs*.5));for(let k=1;k<n;k++){if(!G0.ok(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false}return true}
 const out=[[ax,az]];let anchor=[ax,az]
 for(let k=1;k<cells.length;k++){const p=pt(cells[k]);if(!clear(anchor,p)){anchor=pt(cells[k-1]);out.push(anchor)}}
 out.push([bx,bz]);return out
}
function browseSetup24(k){
 if(browse24.has(k))return browse24.get(k)
 const F=G.sectionFloors12?.[parseInt(k)-1],rows=(byFloor21[k]||[])
 let B=null
 if(F&&F.retail20){
  const agents=[],grids=new Map()
  for(const [j,r] of rows.entries()){
   if(r[0]>=0)continue
   const L=r[7];if(!grids.has(L))grids.set(L,storeGrid24(F,L))
   const G0=grids.get(L);if(!G0||G0.spots.length<3)continue
   agents.push({j,L,G0,x:0,z:0,yaw:0,px:0,pz:0,pyaw:0,mode:'look',spot:-1,wait:0,path:null,seg:1,v:0,phase:0,pphase:0,stuck:0,y:r[3],n:0})
  }
  // 처음 자리: 같은 매장 손님끼리 서로 떨어진 진열대 앞
  for(const a of agents){
   const mates=agents.filter(b=>b.L===a.L&&b.spot>=0)
   let best=0,bd=-1
   a.G0.spots.forEach((s,i)=>{const d=mates.length?Math.min(...mates.map(b=>hypot(a.G0.spots[b.spot].x-s.x,a.G0.spots[b.spot].z-s.z))):rnd24(a.j,i);if(d>bd){bd=d;best=i}})
   const s=a.G0.spots[best];a.spot=best;a.x=a.px=s.x;a.z=a.pz=s.z;a.yaw=a.pyaw=s.yaw;a.wait=2+rnd24(a.j,1)*9
  }
  if(agents.length)B={agents}
 }
 browse24.set(k,B);return B
}
function browseStep24(B,dt){
 const A=B.agents
 for(const a of A){
  a.px=a.x;a.pz=a.z;a.pyaw=a.yaw;a.pphase=a.phase
  if(a.mode==='look'){
   const s=a.G0.spots[a.spot];a.yaw+=min(.18,max(-.18,wrapA(s.yaw-a.yaw)))
   if((a.wait-=dt)>0)continue
   // 다른 손님이 서 있거나 가는 자리에서 1 m 넘게 떨어진 자리 중 하나(가까운 곳 위주)
   const busy=A.filter(b=>b!==a&&b.L===a.L).map(b=>a.G0.spots[b.spot])
   const cand=[];a.G0.spots.forEach((t,i)=>{if(i===a.spot)return;if(busy.some(b=>hypot(b.x-t.x,b.z-t.z)<1.1))return;const d=hypot(t.x-a.x,t.z-a.z);if(d<1.2)return;cand.push([d+4*rnd24(a.j*7+a.n,i),i])})
   a.n++
   if(!cand.length){a.wait=3;continue}
   cand.sort((p,q)=>p[0]-q[0])
   const pick=cand[Math.floor(rnd24(a.j,a.n)*Math.min(4,cand.length))][1],t=a.G0.spots[pick]
   const P=path24(a.G0,a.x,a.z,t.x,t.z)
   if(!P){a.wait=2;continue}
   a.spot=pick;a.path=P;a.seg=1;a.mode='walk';a.stuck=0
  }else{
   const P=a.path,goal=P[a.seg],dx=goal[0]-a.x,dz=goal[1]-a.z,d=hypot(dx,dz)
   // 앞에 다른 손님이 0.75 m 안이면 멈춰 비켜 기다림(겹침 0)
   const fx=sin(a.yaw),fz=cos(a.yaw)
   let block=false
   for(const b of A){if(b===a||b.L!==a.L)continue;const ox=b.x-a.x,oz=b.z-a.z,od=hypot(ox,oz);const ahead=ox*fx+oz*fz;if(od<.8&&ahead>.05||od<.62&&ahead>-.02){block=true;break}}
   const want=block?0:min(.85,1.6*(d+(a.seg<P.length-1?1:0)))
   a.v+=min(dt*1.6,max(-dt*3,want-a.v))
   if(block){if((a.stuck+=dt)>4){a.mode='look';a.wait=1.5+rnd24(a.j,a.n);a.path=null;a.v=0;
     /* 막혔으면 가장 가까운 자리로 다시 정함 */let bi=a.spot,bd=1e9;a.G0.spots.forEach((t,i)=>{const e=hypot(t.x-a.x,t.z-a.z);if(e<bd){bd=e;bi=i}});a.spot=bi}
    continue}
   a.stuck=0
   const want_yaw=atan2(dx,dz);a.yaw+=min(.22,max(-.22,wrapA(want_yaw-a.yaw)))
   const w=min(d,a.v*dt)
   if(d>1e-4){a.x+=dx/d*w;a.z+=dz/d*w}
   a.phase=(a.phase+w/1.08)%1
   if(d-w<.02){a.seg++;if(a.seg>=P.length){a.mode='look';a.wait=5+rnd24(a.j,a.n*3)*9;a.v=0;a.path=null}}
  }
 }
}
function browsePaint24(k,B){
 const u=alpha
 for(const a of B.agents){
  const x=a.px+(a.x-a.px)*u,z=a.pz+(a.z-a.pz)*u,yaw=a.pyaw+wrapA(a.yaw-a.pyaw)*u
  let ph=a.phase-a.pphase;ph-=Math.floor(ph+.5)
  const walk=a.mode==='walk'&&a.v>.04,id=760+a.j
  actors21.push({id,st:G.Model21.guest(id),x,y:a.y,z,yaw,mode:walk?'walk':'idle',time:walk?(((a.pphase+ph*u)%1)+1)%1*1.14:tR+1.45*a.j,location:a.L})
 }
}
function floorGuests21(k){
 const B=browseSetup24(k),taken=new Set(B?B.agents.map(a=>a.j):[])
 if(B)browsePaint24(k,B)
 for(let [j,[role,x,y,z,X,Z,dir,location]] of (byFloor21[k]||[]).entries()){
  if(taken.has(j))continue
  const len=hypot(X-x,Z-z),u=tR*.66+(j*.917)%2
  let t=0,walk=false,angle=dir
  if(k==='2F'&&role<0){
   // The two endpoints share the same showcase. Walk along it, then turn
   // back towards the merchandise and inspect it before the next step.
   const pass=tR+j*1.91
   if(len>0){
    const d=len/.51,period=d+6.75,q=pass%period,rev=Math.floor(pass/period)%2
    const phase=Math.min(1,q/d)
    t=rev?1-phase:phase
    walk=q<d
    const bearing=atan2((X-x)*(rev?-1:1),(Z-z)*(rev?-1:1))
    const rot=atan2(sin(bearing-dir),cos(bearing-dir))
    angle=dir+rot*Math.max(0,Math.min(1,(q+.04)*4,(d+.32-q)*3.125))
   }
   if(!walk)angle+=.058*sin(pass*.55)
  }else if(len>0){
   const loop=u%(2*len+2.4),q=loop%(len+1.2),back=loop>=len+1.2
   walk=q<len;t=min(1,q/len);if(back)t=1-t
   angle+=PI*((back?1:0)+min(1,max(0,(q-len-.3)*1.4)))
  }else angle+=.088*sin(tR*.54+j)
  const id=760+j,st=role<0?G.Model21.guest(id):G.Model21.staff[role]
  actors21.push({id,st,x:x+(X-x)*t,y,z:z+(Z-z)*t,yaw:angle,mode:walk?'walk':'idle',time:walk?u*1.18:tR+1.45*j,location})
 }
}
const skinReady=G.Model21.atlasReady.then(()=>{body=true})
const vpos=new Float32Array(600),styles=new Int16Array(100),seen=new Uint8Array(100)
let active=null,slot=0,touched=0,parent=null,actors21=[]
function attach(group){parent=group}
function setDoor(id,side,u){const e=active?.doors[id];if(e)e[side]=u}
function setPose(i,x,y,z,yaw){
 const id=i+slot,j=6*id
 if(stampP[id]!==stepN){
  const jump=hypot(x-cur24[j],z-cur24[j+2])>2.5||Math.abs(y-cur24[j+1])>1
  if(stampP[id]===stepN-1&&!jump){prv24[j]=cur24[j];prv24[j+1]=cur24[j+1];prv24[j+2]=cur24[j+2];prv24[j+3]=cur24[j+3]}
  else{prv24[j]=x;prv24[j+1]=y;prv24[j+2]=z;prv24[j+3]=yaw}
  cur24[j]=x;cur24[j+1]=y;cur24[j+2]=z;cur24[j+3]=yaw;stampP[id]=stepN
 }
 const u=alpha
 vpos[j]=prv24[j]+(cur24[j]-prv24[j])*u;vpos[j+1]=prv24[j+1]+(cur24[j+1]-prv24[j+1])*u+.035;vpos[j+2]=prv24[j+2]+(cur24[j+2]-prv24[j+2])*u
 vpos[j+3]=prv24[j+3]+wrapA(cur24[j+3]-prv24[j+3])*u;seen[id]=1;touched++
}
function setWalk(i,speed,phase){
 const id=i+slot,j=6*id
 if(stampW[id]!==stepN){
  if(stampW[id]===stepN-1){prv24[j+4]=cur24[j+4];prv24[j+5]=cur24[j+5]}else{prv24[j+4]=speed;prv24[j+5]=phase}
  cur24[j+4]=speed;cur24[j+5]=phase;stampW[id]=stepN
 }
 let d=cur24[j+5]-prv24[j+5];d-=Math.round(d)
 vpos[j+4]=prv24[j+4]+(cur24[j+4]-prv24[j+4])*alpha;vpos[j+5]=prv24[j+5]+d*alpha
}
function setDrive(id,mps,steer){let k=(id&63)*2;drive[k]=mps;drive[k+1]=steer;return drive}

function flush(){
 const M=G.Model21
 for(let id=0;id<seen.length;id++){
  if(!seen[id])continue
  const j=id*6,r=roster[styles[id]],x=vpos[j],y=vpos[j+1],z=vpos[j+2],yaw=vpos[j+3]
  const walk=vpos[j+4]>.015,mode=walk?'walk':['guide','stock','bow'].includes(r.mode)?r.mode:'idle'
  const time=walk?((vpos[j+5]%1)+1)%1*1.14:mode==='idle'?tR+id*.71:Math.max(0,tR-(r.at||0))
  actors21.push({id,x,y,z,yaw,mode,time,st:M.person(id,r)})
 }
 seen.fill(0);touched=0
}
function dispose(){parent=null;actors21.length=0;seen.fill(0)}
const adapter={attach,setDoor,setPose,setWalk,setDrive,flush,dispose},scene=G.Model21.world
attach(scene)
function prepare(k,external=false){
 actors21.length=0;active=bank.get(k);slot=0
 for(let i=0;i<N;i++){
  const r=roster[i]
  if((external?!(r.level==='1F'||r.level==='7F'||r.level==='11F'||r.level==='16F'||r.level==='17F'):r.level!==k)||r.mode==='lift')continue
  styles[r.id]=i;setPose(r.id,r.x,r.h,r.z,r.yaw);setWalk(r.id,r.v,r.phase)
 }
 if(active){
  slot=active.offset;styles[slot]=slot;styles[slot+1]=slot+1
  active.engine.flush(adapter);slot=0
 }
 flush()
}

function addRoom(C){
 if(!C)return
 const M=G.Model21
 for(let [j,t]of (C.staff21||[]).entries()){
  actors21.push({id:110+j,...t,st:M.staff[t.role],time:tR+j*1.942,mode:'idle'})
 }
 for(const [j,r]of (C.staff12||[]).entries()){
  if(!r.used21)continue
  actors21.push({id:350+j,st:M.staff[8],x:260+r.x,y:r.h+.025,z:18-r.y,yaw:r.yaw,time:tR+j*.37,mode:r.speed21>.018?'walk':'idle'})
 }
 for(const [j,r] of (C.nav?.actors||[]).entries()){
  const st=r.state==='C8'?M.staff[8]:M.guest(310+j)
  const sit=r.sit>.45,w=r.speed>.01
  actors21.push({id:310+j,st,x:260+r.x,y:(r.h||0)+.02,z:18-r.y,yaw:r.angle||0,time:w?(r.distance||0)/1.03:tR+j*.26,mode:sit?'sit':w?'walk':'idle'})
 }
 addSeats(C)
}
function addSeats(C){
 const M=G.Model21
 for(const r of C?.guests12||[]){
  if(!r.visible)continue
  const s=r.seat,id=600+r.index,look=M.guest(id),st=look.skirt?{...look,skirt:0}:look
  actors21.push({id,st,x:260+s.x,y:(C.scene?.position?.y||0)+s.h-st.height*435/1577,z:18-s.y,yaw:r.yaw,time:tR+id*.73,mode:'sit'})
 }
}
function paint(k,R,camera,C){
 prepare(k);addRoom(C);floorGuests21(k)
 if(k==='1F')addCrew21()
 if(body)G.Model21.paint(actors21,R,camera)
}
function addCrew21(){
 for(const [i,a] of (G.shift21||[]).entries())if(a?.open)actors21.push({id:860+i,st:G.Model21.staff[5],x:a.x,y:a.y,z:a.z,yaw:a.yaw,time:tR+i,mode:a.walk?'walk':'idle'})
}
function outside(R,cam,walkers,deck,plazaOnly=false){
 if(plazaOnly)actors21.length=0;else prepare(null,true)
 if(walkers)for(let [j,r]of walkers.entries())actors21.push({id:470+j,st:G.Model21.guest(470+j),x:r.x,y:r.y,z:r.z,yaw:r.yaw??(r.dir>0?0:PI),time:r.speed?r.dist/1.04:tR+j*.71,mode:r.speed?'walk':'idle'})
 if(!plazaOnly){addSeats(deck);addCrew21()}
 G.Model21.paint(actors21,R,cam)
}
function stats(){
 const rooms={},doors={}
 for(const r of roster)rooms[r.level]=(rooms[r.level]||0)+1
 for(const [k,z] of bank)doors[k]={ok:z.ok.length,total:z.engine.P.length,done:z.engine.stat.done,live:Array.from(z.engine.A.alive),parked:AI.LOT.filled(k),capacity:AI.LOT.cap(k)}
 return {time:now,rooms,doors,boarding,passes,visible:G.Model21.audit.total,methods:Object.keys(adapter),total:roster.length,ready:!!body}
}
G.Life20={pair:k=>bank.get(k)?.engine,get ready(){return G.Model21.ready21().then(()=>skinReady)},advance,garage,roster,adapter,stats,paint,outside,prepare,scene,door:(k,id)=>pairInfo[k]?.doors[id],onFloor(){dispose();attach(scene)}}
})(globalThis,THREE)
})();
