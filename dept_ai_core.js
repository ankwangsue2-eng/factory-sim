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
 const EXT=opt.ext||null,DONE=opt.onDone||null;let deferF=false;const LANE=.45,Q0=1.0,QS=.8,SEP=2*BODY_R+.1,NEED=Q0+QS+SEP+.4,MAXL=9.5;/* 9.5: 문 바로 앞 건널목(5.4 m)을 건너 나타날 자리까지(2단계) */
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
  const qmax=[Math.max(1,Math.floor((spn[0]-Q0-SEP)/QS)+1),Math.max(1,Math.floor((spn[1]-Q0-SEP)/QS)+1)];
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

// ---------- 브라우저: ?ai=1이면 보고 있는 층에 붙임(층 바꾸면 그림 버리고 새로) ----------
if(ON&&typeof requestAnimationFrame==='function'){let root=null,eng=null,ad=null,car=null,cad=null;
 const loop=()=>{requestAnimationFrame(loop);const S=G.SIM,D=G.DEPT;if(!S||!S.scene||!D)return;const r=S.scene.getObjectByName('dept');
  if(r!==root){if(ad)ad.dispose();if(cad)cad.dispose();ad=null;cad=null;eng=null;car=null;AI.cur=null;root=r;if(r&&D.cur&&D.nav[D.cur]){try{const F=(G.DEPT_FLOORS||{})[D.cur];const sp=spec(D.nav[D.cur],F);if(sp.pairs.length){const T3=S.THREE||G.THREE;
    /* 차(S3): dept_ai_car.js가 있고 주차층이면 차 엔진 + 문 엔진을 이어 붙임(내린 사람 = 문 엔진 사람 어댑터 id 뒤쪽, flush는 차 엔진이 틀마다 1번) */
    try{if(AI.car&&sp.park&&sp.stalls&&sp.stalls.length)car=AI.car.create(sp,{seed:1,cap:20})}catch(e){console.warn('dept_ai car',e);car=null}
    eng=create(sp,car?{seed:1,cancelP:.05,ext:car.extForDoors,onDone:car.onDoorDone}:{seed:1,cancelP:.05});if(car)car.setDoors(eng);
    let fg=null;r.traverse(o=>{if(!fg&&o.name==='ai_door_leaf')fg=o.parent});ad=dummyAdapter(T3,eng.cap+(car?car.cap:0));ad.attach(fg||r.children[0]||r);
    if(car){cad=AI.car.dummyCarAdapter(T3,car.cap);cad.attach(fg||r.children[0]||r,car.adSpec)}AI.cur={n:D.cur,eng,ad,car,cad}}}catch(e){console.warn('dept_ai',e)}}}
  if(eng){const t0=performance.now();const dt=S.G&&S.G.dt||0;eng.step(dt);if(car){car.step(dt);eng.flush(ad);car.flush(cad,ad)}else eng.flush(ad);const ms=performance.now()-t0,pf=AI.perf;pf[0]=ms;pf[1]+=ms;pf[2]++;if(ms>pf[3])pf[3]=ms}};requestAnimationFrame(loop)}
})(typeof window!=='undefined'?window:globalThis);
