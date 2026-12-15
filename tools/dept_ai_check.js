// AI 움직임 헤드리스 검사(tools/dept_ai_check.js) — 2026-12-14 소장님계정. node tools/dept_ai_check.js [층=B5] [--seeds 20] [--min 30]
// 엔진 속 상태(깃발)를 믿지 않고, 7메서드 어댑터로 '그림에 넘어온 값'(문짝 열림 u·사람 자리)만 받아 따로 셈:
//  ① 두 문 동시 열림 0 ② 전실 정원(1명) 초과 0 ③ 문짝-몸 겹침 0 ④ 몸끼리 겹침 0 ⑤ 몸이 걷는 칸 밖 0
//  ⑥ 전실 머문 시간 ≤ 10 s(무방해 1인) ⑦ 막힘 없이 퇴실: 마지막 3분 새 도착 멈춘 뒤 전부 나감(줄 0·사람 0) ⑧ 두 방향 다 통과
// 실패하면 처음 실패한 틱(시드·초·문)을 찍고 끝 코드 1.
// 차 검사(2단계 S1, 14차 회의 안 1 · 12/14 회의 ② S1 — 한결 역할): node tools/dept_ai_check.js B5 --car [--cars 10] [--people 30] [--seeds 10] [--min 10] [--root <엔진 폴더>]
//  차 엔진(dept_ai_car.js)·문 엔진을 같이 돌리고, 기록 어댑터(recorder) 값만으로 따로 셈 — 엔진 깃발·점유판은 진단 로그에만 씀.
//  ⓐ 차-차 접촉 0(틱 + 틱 사이 가운데, 회전 상자·높이 구간) ⓑ 차-사람 접촉 0 ⓒ 칸 이중 점유 0 ⓓ 일방통행 역주행 0 ⓔ 횡단보도 사람 있을 때 차 진입 0
//  ⓕ 15 s 넘게 선 차 진단 로그 ⓖ DEPT_AI.LOT = 실제로 선 차(유령 0·빠짐 0·같은 신호 두 번 0) ⓗ 차 벽 닿음·순간이동·바닥에서 생김/사라짐 0 ⓘ 끝나면 전원 출차·사람 0
//  ⓙ 사람(문 엔진 + 차에서 내린 사람): 몸 겹침·걷는 칸 밖·순간이동·엉뚱한 곳에서 생김/사라짐 0, 문 인터록(두 문 동시 열림·문짝 겹침·전실 1명) 그대로
//  ⓚ 어댑터 계약(S0): 사람 id 한 틀에 두 번 0, 공유 사람 어댑터 flush 틀마다 1번, 비규격 setKind·flush(인자) 0, 앞바퀴 조향 부호 = 실제 도는 쪽
//  ⓛ 왔다 갔다(12/15): 문에 못 가고 차에 다시 탄 횟수가 한 사람에 3번 넘으면 실패(순간이동은 ⓙ가 셈)
//  처음 실패한 틱에서 바로 멈추고 시드·초·불변식·관련 id·좌표·엔진 상태를 찍음(끝 코드 1). 강제 경계사례: 만차·출차 몰림·횡단보도 밀집·램프 교행.
// 사람 검사(14차 안 1 단계 4~7): node tools/dept_ai_check.js --ppl [층…] [--root <사람 엔진 폴더>] [--rec 녹화.jsonl] [--selftest] — 포털 표 유령·빠짐, 23층 도달, 움직임 불변식(파일 끝 pplMain 설명)
//  --lax: 어댑터 계약(ⓚ)을 경고로만(엔진 S0 전 초안 시험용) · --pad split: 문 사람·내린 사람을 다른 기록기로(초안 id 충돌 피해 나머지만 볼 때)
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};const flag=k=>{const i=args.indexOf(k);if(i<0)return false;args.splice(i,1);return true};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const PPLM=flag('--ppl'),SELF=flag('--selftest'),RECF=opt('--rec'),FAULT=opt('--fault');const CARM=flag('--car'),LAX=flag('--lax'),PADM=opt('--pad')||'shared',NCAR=+(opt('--cars')||10),NPPL=+(opt('--people')||30),NOEDGE=flag('--no-edge'),FROM=+(opt('--from')||1);
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const AI=require(R+'/dept_ai_core.js');
const NS=+(opt('--seeds')||(CARM?10:20)),MIN=+(opt('--min')||(CARM?10:30));const n=args[0]||'B5';
if(PPLM){pplMain();return}
eval(fs.readFileSync(R+'/dept/'+n+'.js','utf8'));const F=DEPT_FLOORS[n];const t0=Date.now();const nav=DB.build(T,F,{navOnly:false}).nav;
const S=AI.spec(nav,F);if(!S.pairs.length){console.log(`== ${n}: 이중문 전실 없음 — 검사할 것 없음`);process.exit(0)}
// 검사 쪽 기하(엔진과 따로): 문 쌍 = nav.doors의 _lobby 자료로 직접 셈
const R_=AI.BODY_R,LT=AI.LEAF_T,g=S.grid;const walk=c=>c===2||c===6||c===7||c===8;const codeAt=(x,z)=>{const i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);return(i<0||j<0||i>=g.W||j>=g.H)?0:g.code[j*g.W+i]};
const PG=nav.doors.filter(d=>d.lobby&&d.lobby.two&&!d.skip).map(d=>({key:AI.doorKey(d.p),p:d.p,ax:d.dir,iv:[d.lobby.ix,d.lobby.iz],hw:d.w/2,DV:d.lobby.DV}));
const frame=(q,x,z)=>{const vx=x-q.p[0],vz=z-q.p[1];return[vx*q.ax[0]+vz*q.ax[1],vx*q.iv[0]+vz*q.iv[1]]};/* [lat, dep] */
// 문짝 겹침: 닫힌 문짝 s(±1)은 lat [0,hw]·s, 열리면 바깥으로 u×(hw−0.05) 밀림(dept_park setDoor와 같은 값), 두께 ±LT
const leafHit=(q,D,u,lat,dep)=>{const sh=u*(q.hw-.05);for(const s of [-1,1]){const a=s>0?sh:-(sh+q.hw),b=s>0?sh+q.hw:-sh;const cl=Math.max(a,Math.min(b,lat)),cd=Math.max(D-LT,Math.min(D+LT,dep));const dl=lat-cl,dd=dep-cd;if(dl*dl+dd*dd<(R_-.002)*(R_-.002))return true}return false};
// 기록 어댑터(7메서드)
function recorder(cap){const door=new Map();const X=new Float32Array(cap),Z=new Float32Array(cap),on=new Uint8Array(cap),seen=new Uint8Array(cap);let frames=0;
 return{door,X,Z,on,attach(){},setDoor(id,s,u){let a=door.get(id);if(!a){a=new Float32Array(2);door.set(id,a)}a[s]=u},setPose(id,x,y,z){X[id]=x;Z[id]=z;seen[id]=1},setWalk(){},setDrive(){},flush(){for(let i=0;i<cap;i++){on[i]=seen[i];seen[i]=0}frames++},dispose(){},get frames(){return frames}}}
if(CARM)carMain();
const ROWS=[];let fail=0,first=null;const bad=(seed,t,what)=>{fail++;if(!first)first=`시드 ${seed} · ${t.toFixed(2)} s · ${what}`};
for(let seed=1;seed<=NS;seed++){const E=AI.create(S,{seed,cancelP:.08,rate:seed%4===0?[3,6]:[6,16]});/* 4번마다 붐빔(3~6 s 간격) */const ad=recorder(E.cap);
 const C={both:0,over:0,leaf:0,body:0,wall:0,dwell:0,maxDwell:0,maxIn:0};const inT=new Map();const steps=Math.round(MIN*60/AI.TICK),stopAt=steps-Math.round(180/AI.TICK);
 for(let k=0;k<steps;k++){if(k===stopAt)E.stop();E.tick(AI.TICK);E.flush(ad);const t=E.t;
  for(const q of PG){const u=ad.door.get(q.key)||[0,0];if(u[0]>0&&u[1]>0){C.both++;bad(seed,t,`두 문 동시 열림 ${q.key}`)}let cnt=0;
   for(let i=0;i<E.cap;i++){if(!ad.on[i])continue;const [lat,dep]=frame(q,ad.X[i],ad.Z[i]);if(Math.abs(lat)>q.hw+3||dep<-12||dep>q.DV+12)continue;
    if(leafHit(q,0,u[0],lat,dep)||leafHit(q,q.DV,u[1],lat,dep)){C.leaf++;bad(seed,t,`문짝-몸 겹침 ${q.key} (lat ${lat.toFixed(2)}, dep ${dep.toFixed(2)}, u ${u[0].toFixed(2)}/${u[1].toFixed(2)})`)}
    const inside=dep>LT&&dep<q.DV-LT&&Math.abs(lat)<q.hw+.2;/* 몸 가운데가 두 문 사이 */const key=q.key+'#'+i;
    if(inside){cnt++;if(!inT.has(key))inT.set(key,t)}else if(inT.has(key)){const dw=t-inT.get(key);inT.delete(key);C.maxDwell=Math.max(C.maxDwell,dw);if(dw>10){C.dwell++;bad(seed,t,`전실 ${dw.toFixed(1)} s 머묾 ${q.key}`)}}}
   C.maxIn=Math.max(C.maxIn,cnt);if(cnt>1){C.over++;bad(seed,t,`전실 ${cnt}명 ${q.key}`)}}
  for(let i=0;i<E.cap;i++){if(!ad.on[i])continue;if(!walk(codeAt(ad.X[i],ad.Z[i]))){C.wall++;bad(seed,t,`걷는 칸 밖 (${ad.X[i].toFixed(2)},${ad.Z[i].toFixed(2)})`)}
   for(let j=i+1;j<E.cap;j++){if(!ad.on[j])continue;const a=ad.X[i]-ad.X[j],b=ad.Z[i]-ad.Z[j];if(a*a+b*b<(2*R_-.001)**2){C.body++;bad(seed,t,`몸끼리 겹침 ${i}·${j}`)}}}}
 const info=E.info();const left=E.busy();const pass=info.reduce((a,p)=>[a[0]+p.passes[0],a[1]+p.passes[1]],[0,0]);const twoWay=info.every(p=>!p.ok||(p.passes[0]>0&&p.passes[1]>0));
 if(left)bad(seed,E.t,`끝났는데 사람 남음(줄 ${info.map(p=>p.q.join('/')).join(' ')})`);if(!twoWay)bad(seed,E.t,'한 방향만 통과');
 ROWS.push({seed,pass,cancels:info.reduce((a,p)=>a+p.cancels,0),reopen:E.stat.reopen,refuse:E.stat.refuse,maxWait:Math.max(...info.map(p=>p.maxWait)),...C,left,twoWay,spawned:E.stat.spawned})}
// 강제 경계사례(엔진 안을 직접 만져 만듦 — 판정은 위와 같은 기록 어댑터 값으로)
const EDGE=[];{const chk=(E,ad)=>{let v=0;for(const q of PG){const u=ad.door.get(q.key)||[0,0];if(u[0]>0&&u[1]>0)v++;let c=0;for(let i=0;i<E.cap;i++){if(!ad.on[i])continue;const [l,d]=frame(q,ad.X[i],ad.Z[i]);if(leafHit(q,0,u[0],l,d)||leafHit(q,q.DV,u[1],l,d))v++;if(d>LT&&d<q.DV-LT&&Math.abs(l)<q.hw+.2)c++}if(c>1)v++}return v};
 // ㉠ 양쪽 동시 도착: 두 줄 머리를 같은 틱에 문 앞 자리로 → 직전 반대 방향 먼저, 둘 다 통과
 {const E=AI.create(S,{seed:99});E.stop();const ad=recorder(E.cap);let v=0;const p=E.P.find(p=>p.ok),pi=E.P.indexOf(p);
  const put=(side)=>{const i=side===0?0:1;const L=p.lanes[side][side];E.A.alive[i]=1;E.A.pair[i]=pi;E.A.dir[i]=side;E.A.ph[i]=E.PH.QUEUE;E.A.s[i]=1.0;const P_=L.pts;E.A.lat[i]=P_[0];E.A.dep[i]=side===0?-1:p.q.DV+1;/* 곧은 첫 다리 위 1 m */p.queue[side][p.qn[side]++]=i};
  put(0);put(1);p.last=1;let firstDir=-1;for(let k=0;k<1200&&(E.busy()||firstDir<0);k++){E.tick(AI.TICK);E.flush(ad);v+=chk(E,ad);if(firstDir<0&&p.occ>=0)firstDir=E.A.dir[p.occ]}
  EDGE.push(['㉠ 양쪽 같은 틱 도착 → 직전(로비→주차장) 반대 방향 먼저·둘 다 통과·위반 0',v===0&&firstDir===0&&p.passes[0]===1&&p.passes[1]===1&&!E.busy(),`먼저 ${firstDir===0?'로비로':'주차장으로'} · 통과 ${p.passes[0]}/${p.passes[1]} · 위반 ${v}`])}
 // ㉡ 닫히는 문 띠에 몸: 들어간 사람 뒤 진입문이 닫히는 중에 다른 몸을 문턱에 세움 → 그 문만 다시 열림(반대 문 닫힌 채), 몸 비키면 닫힘
 {const E=AI.create(S,{seed:7});const ad=recorder(E.cap);let v=0,reop=-1,otherOpen=0,closedAfter=false;const p=E.P.find(p=>p.ok),pi=E.P.indexOf(p);let k=0;
  for(;k<20000&&p.st!==E.ST.CLOSE_E;k++){E.tick(AI.TICK);E.flush(ad)}E.stop();
  for(let j=0;j<20&&p.u[p.e]>=.999;j++){E.tick(AI.TICK);E.flush(ad)}/* 닫히기 시작할 때까지 */
  let g=-1;for(let i=0;i<E.cap;i++)if(!E.A.alive[i]){g=i;break}const D=p.e===0?0:p.q.DV;E.A.alive[g]=1;E.A.pair[g]=pi;E.A.ph[g]=E.PH.WAIT;E.A.dir[g]=0;E.A.lat[g]=-1.0;E.A.dep[g]=D+(p.e===0?-.1:.1);/* 문 띠 안(문짝 밖 쪽 끝 근처) */
  const u0=p.u[p.e];for(let j=0;j<60;j++){E.tick(AI.TICK);E.flush(ad);v+=chk(E,ad);if(p.t[p.e]===1&&reop<0)reop=j;if(p.u[1-p.e]>0)otherOpen++}
  E.A.alive[g]=0;for(let j=0;j<200;j++){E.tick(AI.TICK);E.flush(ad);v+=chk(E,ad)}closedAfter=p.st!==E.ST.CLOSE_E||p.u[p.e]===0;
  EDGE.push(['㉡ 닫히는 문에 몸 → 그 문만 다시 엶·반대 문 닫힌 채·비키면 닫힘',reop>=0&&otherOpen===0&&closedAfter&&v===0,`닫히던 u ${u0.toFixed(2)} → ${reop>=0?(reop*AI.TICK).toFixed(2)+' s 뒤 다시 엶':'안 엶'} · 반대 문 열린 틱 ${otherOpen} · 위반 ${v}`])}}
for(const [a,ok] of EDGE)if(!ok){fail++;if(!first)first='강제 경계사례: '+a}
const off=S.pairs.length-AI.create(S,{seed:1}).P.filter(p=>p.ok).length;
console.log(`== ${n} AI 움직임 검사: ${fail?'실패':'통과'}  (전실 ${S.pairs.length}곳${off?` · 못 씀 ${off}`:''}, 시드 ${NS} × ${MIN}분, ${((Date.now()-t0)/1000).toFixed(1)} s)`);
const sum=k=>ROWS.reduce((a,r)=>a+r[k],0),mx=k=>Math.max(...ROWS.map(r=>r[k]));
const L=[['두 문 동시 열림 0',sum('both')===0,sum('both')],['전실 정원(1명) 초과 0',sum('over')===0,`${sum('over')} (가장 많이 ${mx('maxIn')}명)`],['문짝-몸 겹침 0',sum('leaf')===0,sum('leaf')],['몸끼리 겹침 0',sum('body')===0,sum('body')],['걷는 칸 밖 0',sum('wall')===0,sum('wall')],
 ['전실 10 s 안에 나감',sum('dwell')===0,`가장 길게 ${mx('maxDwell').toFixed(1)} s`],['막힘 없이 다 나감(끝에 남은 사람 0)',ROWS.every(r=>!r.left),ROWS.filter(r=>r.left).length+'개 시드 남음'],['두 방향 다 통과',ROWS.every(r=>r.twoWay),`통과 ${ROWS.reduce((a,r)=>a+r.pass[0]+r.pass[1],0)}명(로비로 ${ROWS.reduce((a,r)=>a+r.pass[0],0)} · 주차장으로 ${ROWS.reduce((a,r)=>a+r.pass[1],0)}) · 되돌아감 ${sum('cancels')}`],
 ['인터록 거절(엔진이 잘못 열려 함) 0',sum('refuse')===0,sum('refuse')]];
for(const [a,ok,d] of L)console.log(`  ${ok?'O':'X'} ${a}: ${d}`);
for(const [a,ok,d] of EDGE)console.log(`  ${ok?'O':'X'} ${a}: ${d}`);
console.log(`  참고: 문 다시 엶 ${sum('reopen')} · 줄 가장 오래 기다림 ${mx('maxWait').toFixed(1)} s · 나타난 사람 ${sum('spawned')}`);
if(first)console.log('  처음 실패:',first);process.exit(fail?1:0);

// ======================= 차 검사(2단계) — 한결 역할, 엔진 값 안 믿고 기록 어댑터 값으로 따로 셈 =======================
function carMain(){
 const CP=R+'/dept_ai_car.js';if(!fs.existsSync(CP)){console.log(`== ${n} 차 검사: 차 엔진(dept_ai_car.js) 없음 — 건너뜀 (${R})`);process.exit(0)}
 const CAR=require(CP);if(!S.park||!S.stalls.length){console.log(`== ${n} 차 검사: 주차층 아님 — 건너뜀`);process.exit(0)}
 let DIM=null;try{DIM=require(R+'/car_models.js').DIM}catch(e){}if(!DIM){console.log('car_models.js DIM 없음 — 차 크기를 몰라 검사 못 함');process.exit(1)}/* 차 크기 = 모델 파일(엔진 표 아님) */
 const UP=2.2,BR=AI.BODY_R,TK=AI.TICK,g=S.grid,DRV=S.drive;
 // ---- 정적 기하(층 자료에서 직접) ----
 const STL=S.stalls.map(q=>({c:q.c,a:Math.atan2(q.f[1],q.f[0]),hl:q.depth/2,hw:q.wid/2}));
 const ZB=(S.xw||[]).map(x=>({x:x.x,z:x.z,a:Math.atan2(x.uz,x.ux),hl:x.L/2,hw:x.W/2}));
 const LN=(S.oneway||[]).map(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{a,d:[(b[0]-a[0])/L,(b[1]-a[1])/L],L}});const LHW=1.6;/* 차로 가운데 선 ± 1.6 m */
 // 회전 상자(가운데 cx,cz · 방향각 a(x축 기준) · 반길이 hl · 반폭 hw) 겹침(SAT)
 const sat=(ax,az,aa,al,aw,bx,bz,ba,bl,bw)=>{const ca=Math.cos(aa),sa=Math.sin(aa),cb=Math.cos(ba),sb=Math.sin(ba),dx=bx-ax,dz=bz-az;
  for(let k=0;k<4;k++){const ux=k===0?ca:k===1?-sa:k===2?cb:-sb,uz=k===0?sa:k===1?ca:k===2?sb:cb;
   const ra=al*Math.abs(ca*ux+sa*uz)+aw*Math.abs(-sa*ux+ca*uz),rb=bl*Math.abs(cb*ux+sb*uz)+bw*Math.abs(-sb*ux+cb*uz);if(Math.abs(dx*ux+dz*uz)>=ra+rb)return false}return true};
 const loc=(cx,cz,a,x,z)=>{const c=Math.cos(a),s=Math.sin(a),px=x-cx,pz=z-cz;return[px*c+pz*s,-px*s+pz*c]};
 const circBox=(cx,cz,a,hl,hw,x,z,r)=>{const [u,v]=loc(cx,cz,a,x,z);const qu=Math.max(-hl,Math.min(hl,u)),qv=Math.max(-hw,Math.min(hw,v));return(u-qu)**2+(v-qv)**2<r*r};
 const inRect=(q,x,z,m)=>{const [u,v]=loc(q.c?q.c[0]:q.x,q.c?q.c[1]:q.z,q.a,x,z);return Math.abs(u)<q.hl+m&&Math.abs(v)<q.hw+m};
 const walk=c=>c===2||c===6||c===7||c===8;const cellAt=(A,x,z)=>{const i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);return(i<0||j<0||i>=g.W||j>=g.H)?-1:A[j*g.W+i]};
 // ---- 기록 어댑터: 차(7메서드 + 비규격 감시) · 사람(문 엔진 + 내린 사람 공유) ----
 const CC=256,PC=1024;
 function carRec(){const r={x:new Float64Array(CC),y:new Float64Array(CC),z:new Float64Array(CC),yaw:new Float64Array(CC),v:new Float64Array(CC),st:new Float64Array(CC),kind:new Int8Array(CC).fill(-1),seen:new Uint8Array(CC),flushes:0,bad:[],spec:null,
  attach(sp){r.spec=sp||null},setDoor(){},setWalk(){},dispose(){},
  setKind(id,ty){if(!r.bad.includes('setKind'))r.bad.push('setKind');if(id>=0&&id<CC)r.kind[id]=ty},
  setPose(id,x,y,z,yaw){if(id<0||id>=CC){r.bad.push('차 id 범위 '+id);return}r.x[id]=x;r.y[id]=y;r.z[id]=z;r.yaw[id]=yaw;r.seen[id]=1},
  setDrive(id,v,st){if(id>=0&&id<CC){r.v[id]=v;r.st[id]=st}},
  flush(...a){r.flushes++;if(a.length&&a[0]!==undefined&&!r.bad.includes('flush(인자)'))r.bad.push('flush(인자)')}};return r}
 function pplRec(){const r={x:new Float64Array(PC),z:new Float64Array(PC),seen:new Uint8Array(PC),dup:[],door:new Map(),flushes:0,
  attach(){},setDrive(){},setWalk(){},dispose(){},
  setDoor(id,s,u){let a=r.door.get(id);if(!a){a=new Float32Array(2);r.door.set(id,a)}a[s]=u},
  setPose(id,x,y,z){if(id<0||id>=PC){r.dup.push(['범위',id]);return}if(r.seen[id]&&(Math.abs(r.x[id]-x)>1e-3||Math.abs(r.z[id]-z)>1e-3))r.dup.push([id,r.x[id],r.z[id],x,z]);r.x[id]=x;r.z[id]=z;r.seen[id]=1},
  flush(){r.flushes++}};return r}
 const offs=(rec,base)=>Object.assign(Object.create(rec),{setPose(id,x,y,z,w){rec.setPose(id+base,x,y,z,w)},setDoor:rec.setDoor,setWalk(){},flush(){rec.flush()}});
 // ---- LOT 신호 감시(부르는 것만 적음, 판단 안 바꿈) ----
 const LOT=AI.LOT;const lotEv=[];const park0=LOT.park;LOT.park=function(nn,c,on){const r=LOT.get(nn);let was=-1;if(r){const k=typeof c==='number'?(c>=0&&c<r.ix.length?r.ix[c]:-1):(()=>{let b=-1,bd=.3;for(let j=0;j<r.list.length;j++){const q=r.list[j].c,d=Math.hypot(q[0]-c[0],q[1]-c[1]);if(d<bd){bd=d;b=j}}return b})();if(k>=0)was=r.occ[k]}const k=park0.call(LOT,nn,c,on);lotEv.push([nn,k,on?1:0,was]);return k};
 const lot=LOT.get(n);if(!lot){console.log('DEPT_AI.LOT 층 자료 없음');process.exit(1)}
 const lotStall=lot.list.map(q=>{let b=-1,bd=.6;for(let k=0;k<STL.length;k++){const d=Math.hypot(STL[k].c[0]-q.c[0],STL[k].c[1]-q.c[1]);if(d<bd){bd=d;b=k}}return b});
 const stallLot=new Int32Array(STL.length).fill(-1);lotStall.forEach((k,j)=>{if(k>=0)stallLot[k]=j});
 // ---- 세상 하나(엔진 붙이는 곳 — 엔진 규격이 바뀌면 여기만 고침) ----
 function world(cfg){LOT.reset(n);lotEv.length=0;
  const E=CAR.create(S,Object.assign({seed:cfg.seed,cap:cfg.cars},cfg.carOpt||{}));if(!E)throw new Error('차 엔진 create가 null(층 자료 부족)');
  const D=AI.create(S,Object.assign({seed:cfg.seed,cap:cfg.people,cancelP:.05,ext:E.extForDoors,onDone:E.onDoorDone},cfg.doorOpt||{}));if(E.setDoors)E.setDoors(D);
  const ca=carRec(),pr=pplRec();const padD=PADM==='split'?offs(pr,0):pr,padW=PADM==='split'?offs(pr,512):pr;if(ca.attach)ca.attach(null);
  return{E,D,ca,pr,step(){E.tick(TK);D.tick(TK)},flush(){D.flush(padD);E.flush(ca,padW)},stop(){E.stop();D.stop()},busy(){return E.busy()||D.busy()},
   sinks(){const o=[];for(let pi=0;pi<D.P.length;pi++){if(!D.P[pi].ok)continue;for(const s of [0,1])for(const d of [0,1])o.push(D.spot(pi,s,d))}return o}}}
 // ---- 한 세상 돌리며 검사 ----
 const LOG=[];let stops15=0;
 let CUR=null;
 function run(cfg){const W=world(cfg),E=W.E,ca=W.ca,pr=W.pr;const SINK=W.sinks();const forced=cfg.forced||new Set();
  const pv=new Uint8Array(CC),px=new Float64Array(CC),pz=new Float64Array(CC),pyaw=new Float64Array(CC),py=new Float64Array(CC),still=new Float64Array(CC),stopLog=new Uint8Array(CC),wrongT=new Float64Array(CC),steerBad=new Uint8Array(CC),zt=new Uint8Array(CC*Math.max(1,ZB.length));
  const qv=new Uint8Array(PC),qx=new Float64Array(PC),qz=new Float64Array(PC),BRD=new Uint8Array(PC);const C=CUR={seed:cfg.seed,cc:0,cp:0,ww:0,zeb:0,lot:0,stall:0,maxCars:0,maxPpl:0,parkTicks:0,zebWait:0,rampBoth:0,appear:0,gone:0,lotOn:0,lotOff:0,walkers:0};
  const kindOf=i=>{const k=ca.kind[i]>=0?ca.kind[i]:(E.C&&E.C.ty&&i<E.C.ty.length?E.C.ty[i]:-1);if(!(k>=0&&k<DIM.length))die(`차 ${i} 차종 모름(어댑터로 안 옴)`);return k};/* 차종: 어댑터로 받은 것, 없으면 엔진 표(크기만) */
  const box=i=>{const d=DIM[kindOf(i)],a=Math.atan2(Math.cos(ca.yaw[i]),Math.sin(ca.yaw[i]));/* yaw(+z=0) → x축 기준 각 */return[ca.x[i],ca.z[i],a,d.L/2,d.W/2,ca.y[i],d.Ht]};
  const steps=Math.round(cfg.min*60/TK),stopAt=steps,drainMax=Math.round((cfg.drain||900)/TK);let t=0;
  const die=(what,ids,extra)=>{const diag=(ids||[]).filter(i=>i>=0&&i<(E.cap||0)&&E.C).map(i=>`차${i}[ph ${E.C.ph[i]} 칸 ${E.C.st[i]} 기다림 ${E.C.wait?E.C.wait[i].toFixed(1):'?'} 속도 ${E.C.v?E.C.v[i].toFixed(2):'?'} 자리 ${ca.x[i].toFixed(2)},${ca.z[i].toFixed(2)} y ${ca.y[i].toFixed(2)}]`).join(' ');
   const e=new Error(`시드 ${cfg.seed} · ${t.toFixed(2)} s (틱 ${Math.round(t/TK)}) · ${what}${extra?' · '+extra:''}${diag?' · 진단 '+diag:''}`);e.check=1;throw e};
  const contract=(what)=>{if(LAX){const kk='w'+what.replace(/[-\d.]+/g,'');if(!C[kk]){C[kk]=1;LOG.push(`  (경고·--lax) 어댑터 계약: ${what}`)}}else die('어댑터 계약(S0): '+what)};
  const nearCar=(x,z,m)=>{for(let i=0;i<CC;i++){if(!(ca.seen[i]||pv[i]))continue;const b=ca.seen[i]?box(i):[px[i],pz[i],Math.atan2(Math.cos(pyaw[i]),Math.sin(pyaw[i])),DIM[kindOf(i)].L/2,DIM[kindOf(i)].W/2];if(circBox(b[0],b[1],b[2],b[3],b[4],x,z,m))return true}return false};
  const nearSink=(x,z)=>SINK.some(s=>Math.hypot(s[0]-x,s[1]-z)<1.0);
  for(let k=0;;k++){if(k===stopAt)W.stop();if(k>=stopAt&&!W.busy())break;if(k>=stopAt+drainMax){const left=[];for(let i=0;i<CC;i++)if(E.C&&E.C.ph&&i<E.cap&&E.C.ph[i])left.push(i);const DA=W.D.A,dph={};for(let j=0;j<W.D.cap;j++)if(DA.alive[j])dph[DA.ph[j]]=(dph[DA.ph[j]]||0)+1;const wph={};if(E.C&&E.C.wph)for(let j=0;j<E.cap;j++)if(E.C.wph[j])wph[E.C.wph[j]]=(wph[E.C.wph[j]]||0)+1;
    die(`전원 출차 못 함(멈춘 뒤 ${cfg.drain||900} s) — 남은 차 ${left.length}대 · 문 엔진 사람(단계:명) ${JSON.stringify(dph)} · 내린 사람(wph:명) ${JSON.stringify(wph)}`,left.slice(0,4))}
   W.step();t+=TK;ca.seen.fill(0);pr.seen.fill(0);pr.dup.length=0;ca.flushes=0;pr.flushes=0;W.flush();
   // ⓚ 계약
   if(ca.bad.length){const b=ca.bad.splice(0);for(const w of b)contract(w)}
   if(pr.dup.length){const d=pr.dup[0];contract(`사람 id ${d[0]} 한 틀에 두 번 setPose(${(+d[1]).toFixed?(+d[1]).toFixed(2):d[1]},${d[2]!=null?(+d[2]).toFixed(2):''} → ${d[3]!=null?(+d[3]).toFixed(2):''},${d[4]!=null?(+d[4]).toFixed(2):''}) — 한 사람이 사라짐`)}
   if(pr.flushes!==1)contract(`사람 어댑터 flush ${pr.flushes}번/틀(1번이어야)`);
   // ---- 차 ----
   let nc=0,ramp=0;
   for(let i=0;i<CC;i++){if(!ca.seen[i]){if(pv[i]){C.gone++;if(py[i]<UP)die(`차 ${i} 바닥에서 사라짐(y ${py[i].toFixed(2)})`,[i])}continue}nc++;const [x,z,a,hl,hw,y]=box(i);if(y>.5)ramp++;
    if(!pv[i]){C.appear++;if(y<UP)die(`차 ${i} 바닥에서 갑자기 생김(y ${y.toFixed(2)}) — 램프 위에서 나타나야`,[i]);still[i]=t;stopLog[i]=0;wrongT[i]=0;steerBad[i]=0;for(let q=0;q<ZB.length;q++)zt[i*ZB.length+q]=0}
    else{const jd=Math.hypot(x-px[i],z-pz[i]);if(jd>.5)die(`차 ${i} 순간이동 ${jd.toFixed(2)} m/틱`,[i]);
     if(jd>.01)still[i]=t;
     // 앞바퀴 조향 부호: 앞으로 가며 왼쪽(yaw 늘어남)으로 돌면 steer > 0 (어댑터 바퀴 = yaw + steer), 뒤로 가면 반대
     const dyaw=Math.atan2(Math.sin(ca.yaw[i]-pyaw[i]),Math.cos(ca.yaw[i]-pyaw[i]))/TK,hx=Math.sin(ca.yaw[i]),hz=Math.cos(ca.yaw[i]),fw=(x-px[i])*hx+(z-pz[i])*hz;
     if(Math.abs(dyaw)>.15&&Math.abs(ca.st[i])>.03&&Math.abs(fw)>.01){if(Math.sign(ca.st[i])!==Math.sign(dyaw)*Math.sign(fw)){if(++steerBad[i]>=3)contract(`차 ${i} 앞바퀴 조향 부호 반대(돌기 ${dyaw.toFixed(2)} rad/s, 바퀴 ${ca.st[i].toFixed(2)}, ${fw>0?'앞으로':'뒤로'})`)}else steerBad[i]=0}
     // ⓓ 역주행: 바닥 차로 띠 안에서 차 앞이 차로 반대쪽이고 앞으로 감(1 s 넘게)
     let ww=false;if(y<.3&&fw>.01){for(const L of LN){const vx=x-L.a[0],vz=z-L.a[1],u=vx*L.d[0]+vz*L.d[1],w=Math.abs(-vx*L.d[1]+vz*L.d[0]);if(u<0||u>L.L||w>LHW)continue;if(hx*L.d[0]+hz*L.d[1]<-.7){ww=true;break}}}
     if(ww){wrongT[i]+=TK;if(wrongT[i]>=1)die(`차 ${i} 일방통행 역주행 ${wrongT[i].toFixed(1)} s`,[i])}else wrongT[i]=0}
    // ⓗ 벽: 바닥(램프 아님)에서 차체(0.1 m 안쪽) 점이 차 못 다니는 칸
    if(y<.3&&DRV){const c=Math.cos(a),s=Math.sin(a);for(let u=-hl+.1;u<=hl-.1+1e-6;u+=.3)for(let v=-hw+.1;v<=hw-.1+1e-6;v+=.3){const wx=x+u*c-v*s,wz=z+u*s+v*c;if(cellAt(DRV,wx,wz)<=0)die(`차 ${i} 벽·기둥 닿음(${wx.toFixed(2)},${wz.toFixed(2)})`,[i])}}
   }
   C.maxCars=Math.max(C.maxCars,nc);if(ramp>=2)C.rampBoth++;
   const ids=[];for(let i=0;i<CC;i++)if(ca.seen[i])ids.push(i);
   // ⓐ 차-차(같은 높이 구간), 틱 + 틱 사이 가운데
   for(let p=0;p<ids.length;p++)for(let q=p+1;q<ids.length;q++){const i=ids[p],j=ids[q];const A=box(i),B=box(j);if(A[5]+A[6]<=B[5]||B[5]+B[6]<=A[5])continue;
    if(sat(A[0],A[1],A[2],A[3]-.005,A[4]-.005,B[0],B[1],B[2],B[3]-.005,B[4]-.005))die(`차-차 접촉 ${i}·${j}`,[i,j]);
    if(pv[i]&&pv[j]){const m=(P,b,ii)=>[(P[0]+px[ii])/2,(P[1]+pz[ii])/2,P[2]];const a1=m(A,0,i),b1=m(B,0,j);if(sat(a1[0],a1[1],A[2],A[3]-.005,A[4]-.005,b1[0],b1[1],B[2],B[3]-.005,B[4]-.005))die(`차-차 접촉(틱 사이) ${i}·${j}`,[i,j])}}
   // ---- 사람 ----
   const pp=[];for(let h=0;h<PC;h++)if(pr.seen[h])pp.push(h);C.maxPpl=Math.max(C.maxPpl,pp.length);
   for(const h of pp){const x=pr.x[h],z=pr.z[h];if(!walk(cellAt(g.code,x,z)))die(`사람 ${h} 걷는 칸 밖(${x.toFixed(2)},${z.toFixed(2)})`);
    if(qv[h]){const jd=Math.hypot(x-qx[h],z-qz[h]);if(jd>.3)die(`사람 ${h} 순간이동 ${jd.toFixed(2)} m/틱`)}else if(!nearSink(x,z)&&!nearCar(x,z,1.8))die(`사람 ${h} 엉뚱한 곳에서 생김(${x.toFixed(2)},${z.toFixed(2)}) — 줄 끝·차 옆이 아님`);
    // ⓑ 차-사람(차 높이 구간이 사람 키 안)
    for(const i of ids){const b=box(i);if(b[5]>1.7)continue;if(circBox(b[0],b[1],b[2],b[3],b[4],x,z,BR-.002))die(`차-사람 접촉 차 ${i}·사람 ${h}(${x.toFixed(2)},${z.toFixed(2)})`,[i]);
     if(pv[i]&&qv[h]&&circBox((b[0]+px[i])/2,(b[1]+pz[i])/2,b[2],b[3],b[4],(x+qx[h])/2,(z+qz[h])/2,BR-.002))die(`차-사람 접촉(틱 사이) 차 ${i}·사람 ${h}`,[i])}}
   for(let h=0;h<PC;h++)if(qv[h]&&!pr.seen[h]){if(nearSink(qx[h],qz[h]))BRD[h]=0;else if(nearCar(qx[h],qz[h],1.8)){/* ⓛ 왔다 갔다: 문(사라지는 자리)에 한 번도 못 가고 차에 다시 타는 일이 3번 넘으면 실패 — 다시 타기·온 길로 돌아가기 규칙이 같은 사람을 계속 왔다 갔다 시키지 않게(팀장 12/15) */BRD[h]++;C.brdMax=Math.max(C.brdMax||0,BRD[h]);if(BRD[h]>3)die(`같은 사람 ${h} 문에 못 가고 차에 ${BRD[h]}번 탐(왔다 갔다)`)}else die(`사람 ${h} 엉뚱한 곳에서 사라짐(${qx[h].toFixed(2)},${qz[h].toFixed(2)})`)}
   for(let p=0;p<pp.length;p++)for(let q=p+1;q<pp.length;q++){const a=pr.x[pp[p]]-pr.x[pp[q]],b=pr.z[pp[p]]-pr.z[pp[q]];if(a*a+b*b<(2*BR-.001)**2)die(`사람끼리 겹침 ${pp[p]}·${pp[q]}`)}
   // 문 인터록(1단계 불변식 그대로, 사람 기록기 값)
   for(const q of PG){const u=pr.door.get(q.key)||[0,0];if(u[0]>0&&u[1]>0)die(`두 문 동시 열림 ${q.key}`);let cnt=0;for(const h of pp){const [l,d]=frame(q,pr.x[h],pr.z[h]);if(Math.abs(l)>q.hw+3||d<-12||d>q.DV+12)continue;if(leafHit(q,0,u[0],l,d)||leafHit(q,q.DV,u[1],l,d))die(`문짝-몸 겹침 ${q.key}`);if(d>LT&&d<q.DV-LT&&Math.abs(l)<q.hw+.2)cnt++}if(cnt>1)die(`전실 ${cnt}명 ${q.key}`)}
   // ⓔ 횡단보도: 사람이 올라서 있는데 차가 새로 들어옴
   for(let zq=0;zq<ZB.length;zq++){const Zq=ZB[zq];let ped=0;for(const h of pp)if(inRect(Zq,pr.x[h],pr.z[h],BR))ped++;
    for(const i of ids){const b=box(i);const on=b[5]<.3&&sat(b[0],b[1],b[2],b[3],b[4],Zq.x,Zq.z,Zq.a,Zq.hl,Zq.hw);const was=zt[i*ZB.length+zq];
     if(on&&!was&&pv[i]&&ped)die(`횡단보도 ${zq} 사람 ${ped}명 있는데 차 ${i} 진입`,[i]);zt[i*ZB.length+zq]=on?1:0;
     if(ped&&!on&&b[5]<.3&&t-still[i]>.5&&Math.hypot(b[0]-Zq.x,b[1]-Zq.z)<Zq.hl+b[3]+4)C.zebWait++}}
   // ⓒ 칸 이중 점유 · ⓖ LOT
   const inSt=new Int32Array(STL.length).fill(-1);const ov=new Uint8Array(STL.length);
   for(const i of ids){const b=box(i);if(b[5]>.3)continue;for(let k=0;k<STL.length;k++){const q=STL[k];if(Math.hypot(q.c[0]-b[0],q.c[1]-b[1])>9)continue;if(sat(b[0],b[1],b[2],b[3],b[4],q.c[0],q.c[1],q.a,q.hl,q.hw))ov[k]=1;
     if(inRect(q,b[0],b[1],0)){if(inSt[k]>=0)die(`칸 ${k} 이중 점유 차 ${inSt[k]}·${i}`,[inSt[k],i]);if(forced.has(k))die(`차 ${i}가 (만차로 막아 둔) 칸 ${k}에 들어감`,[i]);inSt[k]=i}}}
   for(let k=0;k<STL.length;k++){const j=stallLot[k];if(j<0)continue;const occ=lot.occ[j];
    if(occ&&!ov[k]&&!forced.has(k))die(`유도등 유령: LOT 칸 ${j}(층 칸 ${k}) 찼는데 그 칸에 차 없음`);
    const i=inSt[k];if(i>=0&&t-still[i]>=1.0&&!occ)die(`세운 차 ${i}(칸 ${k}, ${(t-still[i]).toFixed(1)} s 멈춤) — LOT은 빈칸`,[i]);if(i>=0&&t-still[i]>=1)C.parkTicks++}
   {let s=0;for(let j=0;j<lot.occ.length;j++)s+=lot.occ[j];if(s!==lot.filled||LOT.free(n)!==lot.list.length-s)die(`LOT 숫자 어긋남(찬 칸 ${s}, filled ${lot.filled}, 남은 ${LOT.free(n)})`)}
   for(const ev of lotEv.splice(0)){if(ev[1]<0)die(`LOT 신호가 칸을 못 찾음(${ev[2]?'세움':'뺌'})`);if(ev[3]===ev[2])die(`LOT 같은 신호 두 번(칸 ${ev[1]} ${ev[2]?'세움':'뺌'})`);ev[2]?C.lotOn++:C.lotOff++}
   // ⓕ 15 s 넘게 선 차(칸 밖) 진단 로그
   for(const i of ids){const b=box(i);let inS=false;for(let k=0;k<STL.length&&!inS;k++)if(inSt[k]===i)inS=true;if(inS||t-still[i]<15||stopLog[i])continue;stopLog[i]=1;stops15++;
    if(LOG.length<40){let nb=-1,nd=1e9;for(const j of ids){if(j===i)continue;const d=Math.hypot(ca.x[j]-b[0],ca.z[j]-b[1]);if(d<nd){nd=d;nb=j}}let np=0;for(const h of pp)if(Math.hypot(pr.x[h]-b[0],pr.z[h]-b[1])<6)np++;
     LOG.push(`  [정지 15s] 시드 ${cfg.seed} · ${t.toFixed(1)} s · 차 ${i} (${b[0].toFixed(1)},${b[1].toFixed(1)} y ${b[5].toFixed(2)}) · 가까운 차 ${nb}(${nd.toFixed(1)} m) · 6 m 안 사람 ${np} · 엔진 ph ${E.C?E.C.ph[i]:'?'} 기다림 ${E.C&&E.C.wait?E.C.wait[i].toFixed(1):'?'} 양보 ${E.C&&E.C.hasPrio?E.C.hasPrio[i]:'?'}`)}}
   for(let i=0;i<CC;i++){if(ca.seen[i]&&stopLog[i]&&t-still[i]<1)stopLog[i]=0;pv[i]=ca.seen[i];if(ca.seen[i]){px[i]=ca.x[i];pz[i]=ca.z[i];pyaw[i]=ca.yaw[i];py[i]=ca.y[i]}}
   for(let h=0;h<PC;h++){qv[h]=pr.seen[h];if(pr.seen[h]){qx[h]=pr.x[h];qz[h]=pr.z[h]}}}
  // 끝: 다 나갔으면 LOT = 막아 둔 칸만
  if(lot.filled!==forced.size)die(`다 나갔는데 LOT 찬 칸 ${lot.filled}(막아 둔 칸 ${forced.size})`);
  if(C.appear!==C.gone)die(`나타난 차 ${C.appear} ≠ 나간 차 ${C.gone}`);
  const st=E.info?E.info():{};return Object.assign(C,{t,spawned:st.spawned,parked:st.parked,exited:st.exited,cycles:st.cycles,noStall:st.noStall})}
 // ---- 돌리기: 시드 → 강제 경계사례, 처음 실패에서 멈춤 ----
 const t1=Date.now();const ROWS=[];const EDGE=[];let err=null;const edge=(a,ok,d)=>{EDGE.push([a,ok,d]);if(!ok){const e=new Error(`강제 경계사례 조건 못 만듦: ${a} (${d})`);e.check=1;throw e}};
 const T0=Date.now();
 try{for(let seed=FROM;seed<FROM+NS;seed++){const r=run({seed,cars:NCAR,people:NPPL,min:MIN,carOpt:{},doorOpt:{}});ROWS.push(r);process.stdout.write(`  시드 ${seed}: 차 ${r.appear}대 나타남·${r.gone}대 나감 · LOT 세움 ${r.lotOn}/뺌 ${r.lotOff} · 최대 ${r.maxCars}대·사람 ${r.maxPpl}명 · 다시 탐 최대 ${r.brdMax||0}번 · ${((Date.now()-t1)/1000).toFixed(0)} s\n`)}
  if(!NOEDGE){
   // ㉢ 만차: 칸을 거의 다 막아 둠(엔진 ST.occ + LOT 둘 다, 막아 둔 칸은 유령 검사 뺌) → 남은 3칸만 쓰고 나머지는 기다렸다 감, 막아 둔 칸에 들어가면 실패
   {const keep=3;const forced=new Set();const cfg={seed:101,cars:Math.min(NCAR,8),people:NPPL,min:Math.min(MIN,8),drain:900,forced,carOpt:{rate:[2,4],dwell:[20,40]}};
    const W0=CAR.create;let free=[];CAR.create=(Sx,o)=>{const E=W0(Sx,o);if(E&&E.ST){const order=E.ST.map((s,k)=>k).filter(k=>E.ST[k].lane);free=[];for(const k of order){if(free.length>=keep)break;if(!E.validate||E.validate(k)>0)free.push(k)}for(const k of order.filter(k=>!free.includes(k))){E.ST[k].occ=999;forced.add(k);LOT.park(n,E.ST[k].c,true)}lotEv.length=0}return E};
    try{const r=run(cfg);edge('㉢ 만차(빈칸 3개만) — 막아 둔 칸 안 들어감·전원 출차·위반 0',r.appear>=3&&r.noStall>0,`차 ${r.appear}대 · 빈칸 없어 기다림 ${r.noStall}번 · LOT 세움 ${r.lotOn}`)}finally{CAR.create=W0}}
   // ㉣ 출차 몰림: 빨리 들어오고 짧게 머묾 → 거의 같이 나감
   {const r=run({seed:102,cars:NCAR,people:NPPL,min:Math.min(MIN,8),carOpt:{rate:[.5,1.5],dwell:[8,15]}});edge('㉣ 출차 몰림(짧게 머묾) — 위반 0·전원 출차',r.gone>=NCAR,`차 ${r.appear}대 나감 ${r.gone} · 최대 동시 ${r.maxCars}대`)}
   // ㉤ 횡단보도 밀집: 문 사람 빨리·많이 → 사람 있는 건널목 앞에서 차가 기다리는 틱이 있어야(빈 시험 아님)
   {const r=run({seed:103,cars:NCAR,people:Math.max(NPPL,48),min:Math.min(MIN,8),carOpt:{rate:[1,3]},doorOpt:{rate:[1,2]}});edge('㉤ 횡단보도 밀집 — 사람 있으면 차 안 들어감(위반 0)·차가 기다린 틱 있음',r.zebWait>0,`사람 최대 ${r.maxPpl}명 · 건널목 앞 기다린 틱 ${r.zebWait}`)}
   // ㉥ 램프 교행: 들어오는 차·나가는 차가 램프에 같이 있는 틱이 있어야
   {const r=run({seed:104,cars:NCAR,people:NPPL,min:Math.min(MIN,10),carOpt:{rate:[1,2],dwell:[5,10]}});edge('㉥ 램프 교행 — 두 램프 동시에 차·위반 0',r.rampBoth>0,`램프 위 차 2대↑ 틱 ${r.rampBoth}`)}
  }}
 catch(e){if(!e.check)throw e;err=e.message;if(CUR&&!ROWS.includes(CUR))ROWS.push(Object.assign({},CUR,{failed:1}))}
 const sum=k=>ROWS.reduce((a,r)=>a+(r[k]||0),0),mx=k=>ROWS.length?Math.max(...ROWS.map(r=>r[k]||0)):0;
 console.log(`== ${n} 차 검사: ${err?'실패':'통과'}  (차 ${NCAR}대 · 문 사람 ${NPPL}명 × 시드 ${NS} × ${MIN}분 + 다 나갈 때까지 · 사람 기록기 ${PADM}${LAX?' · 계약 경고만':''} · ${((Date.now()-T0)/1000).toFixed(1)} s · 엔진 ${path.relative(process.cwd(),R)||'.'})`);
 console.log(`  돌린 시드 ${ROWS.filter(r=>!r.failed&&r.seed<FROM+NS&&r.seed>=FROM).length}/${NS}${ROWS.some(r=>r.failed)?' (실패한 판 숫자 포함)':''} · 차 나타남 ${sum('appear')} · 나감 ${sum('gone')} · LOT 세움 ${sum('lotOn')}/뺌 ${sum('lotOff')} · 세운 차 틱 ${sum('parkTicks')} · 가장 많이 동시 ${mx('maxCars')}대 · 사람 ${mx('maxPpl')}명 · 건널목 앞 기다림 틱 ${sum('zebWait')}`);
 for(const [a,ok,d] of EDGE)console.log(`  ${ok?'O':'X'} ${a}: ${d}`);
 console.log(`  15 s 넘게 선 차(칸 밖) ${stops15}번`);for(const l of LOG)console.log(l);
 if(err)console.log('  처음 실패:',err);process.exit(err?1:0)}

// ======================= 사람 검사(14차 안 1 단계 4~7 합격 기준) — 엔진 값 안 믿고 층 자료·기록 값으로 따로 셈 =======================
// node tools/dept_ai_check.js --ppl [층…] [--root <사람 엔진 폴더>] [--rec 녹화.jsonl] [--selftest]
//  ⑴ 포털 표 일치: 층 자료(F.cores 계단·EV·에스컬 + nav.links 서는 층)로 '있어야 할 포털'을 따로 뽑아 엔진 포털 표(dept_ai_portal.js floor·link)와 맞춤 — 유령(엔진에만)·빠짐(자료에만)·입 자리(걷는 칸 밖·포털에서 멂)·층 사이 선(계단 이웃 층만·EV 서는 층끼리·에스컬 한 방향) 0
//  ⑵ 23층 도달: 검사 쪽 걷는 칸(몸 0.25 m)·덩어리·포털 이음을 따로 만들어 거꾸로 BFS — 손님 걷는 곳 어디서든 1F 정문·B5 큰 덩어리 둘 다 100 %(2 ㎡ 미만 부스러기·카드 문 뒤는 따로 셈해 보여 줌)
//  ⑶ 움직임(기록 값만): 사람-사람 겹침·벽 뚫음·순간이동·바닥에서 생김/사라짐·15 s 멈춤·에스컬 역주행·EV 정원 초과·층 넘을 때 사라짐·손님 장부(들어온 = 나간 + 안) 매 초
//  아직 엔진에 없는 기능은 '대기'(실패 아님). --selftest: 일부러 넣은 고장마다 맞는 항목이 잡는지.
function pplMain(){
 const t0=Date.now();const ORDER=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
 const names=args.filter(a=>ORDER.includes(a));const FLS=names.length?names:SELF?['1F','2F']:ORDER;
 const ITEMS=[];const item=(grp,name,st,d)=>ITEMS.push({grp,name,st,d});/* st: O · X · 대기 */
 const VLK=new Map();
 try{require(R+'/dept_b1back.js')}catch(e){}
 const PK={stair:1,ev:1,esc:1},STF=/직원|화물|비상|하역/,WK=c=>c===2||c===6||c===7||c===8;
 // ---- 층 하나: 검사 쪽 걷는 칸·덩어리·포털·출입구(엔진 코드 안 씀) ----
 function mine(nm,nav,F){const {W,H,cs,x0,z0,code,reg,REG}=nav,N=W*H;const raw=new Uint8Array(N);
  for(let k=0;k<N;k++){const r=reg[k];const o=r>=0?REG[r]:null;if(o&&o.t==='core'&&PK[o.k])continue;if(WK(code[k]))raw[k]=1}
  /* 문 자리: 문 폭 × 깊이 ±0.5 m는 사람이 지나가는 곳 — 바닥판 끝 문에서 바닥 밖(0) 칸이 끼어 있으면 걷는 칸으로(막힘 1은 그대로) */
  for(const d of nav.doors||[]){if(d.skip||d.a==='outside'||d.b==='outside'||!d.dir)continue;const ax=d.dir,nx=-ax[1],nz=ax[0],hw=d.w/2-.1;
   for(let u=-hw;u<=hw;u+=cs/2)for(let v=-.5;v<=.5;v+=cs/2){const x=d.p[0]+ax[0]*u+nx*v,z=d.p[1]+ax[1]*u+nz*v;const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;const r=reg[k],o=r>=0?REG[r]:null;if(code[k]===0&&!(o&&o.t==='core'&&PK[o.k]))raw[k]=1}}
  const rr=Math.max(1,Math.ceil((AI.BODY_R-1e-6)/cs));const fit=new Uint8Array(N);/* 몸(반지름 0.25 m)이 들어가는 칸 */
  for(let j=rr;j<H-rr;j++)for(let i=rr;i<W-rr;i++){const k=j*W+i;if(!raw[k])continue;let ok=1;for(let b=-rr;b<=rr&&ok;b++)for(let a=-rr;a<=rr;a++)if(!raw[k+b*W+a]){ok=0;break}fit[k]=ok}
  const lab=(m)=>{const id=new Int32Array(N).fill(-1),sz=[];const st=new Int32Array(N);for(let k=0;k<N;k++){if(!m[k]||id[k]>=0)continue;const c=sz.length;let n=0,t=0;st[t++]=k;id[k]=c;
   while(t){const q=st[--t];n++;const i=q%W,j=(q/W)|0;for(const nb of [i>0?q-1:-1,i<W-1?q+1:-1,j>0?q-W:-1,j<H-1?q+W:-1])if(nb>=0&&m[nb]&&id[nb]<0){id[nb]=c;st[t++]=nb}}sz.push(n)}return{id,sz}};
  const {id,sz}=lab(fit);
  /* 직원 길(직원 전용 코드 5 + 손님 칸) — 손님 못 가는 덩어리가 직원 길로 손님 도달 곳과 이어졌나(카드 문 뒤) 볼 때만 씀 */
  const rawS=new Uint8Array(N);for(let k=0;k<N;k++)rawS[k]=raw[k]||(code[k]===5&&!(reg[k]>=0&&REG[reg[k]]&&REG[reg[k]].t==='core'&&PK[REG[reg[k]].k]))?1:0;
  const fitS=new Uint8Array(N);for(let j=rr;j<H-rr;j++)for(let i=rr;i<W-rr;i++){const k=j*W+i;if(!rawS[k])continue;let ok=1;for(let b=-rr;b<=rr&&ok;b++)for(let a=-rr;a<=rr;a++)if(!rawS[k+b*W+a]){ok=0;break}fitS[k]=ok}
  const idS=lab(fitS).id;
  const kAt=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};const cx=k=>x0+(k%W+.5)*cs,cz=k=>z0+(((k/W)|0)+.5)*cs;
  const near=(x,z,R_)=>{const o=new Set();const i0=Math.floor((x-x0)/cs),j0=Math.floor((z-z0)/cs),r=Math.ceil(R_/cs);for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(id[k]>=0&&Math.hypot(cx(k)-x,cz(k)-z)<=R_)o.add(id[k])}return o};
  const LK=new Map((nav.links||[]).filter(L=>PK[L.k]).map(L=>[L.id,L]));const P=[];/* 서는 층 = 23층 nav.links 어디서든 나온 vl(서지 않는 층엔 links에 안 나옴) */
  for(const c of F.cores||[])for(const q of c.parts||[]){if(!PK[q.k])continue;const pid=c.id+'.'+q.n,L=LK.get(pid)||VLK.get(pid);if(!L)continue;/* 23층 어디 links에도 없음 = 이 층엔 안 섬 */const vl=L.vl||null;if(vl&&!vl.includes(nm))continue;
   const staff=q.k==='ev'&&(!!L.card||STF.test(q.n+' '+(q.sv||L.sv||'')));const doors=(nav.doors||[]).filter(d=>!d.skip&&(d.a===pid||d.b===pid));P.push({key:q.k+':'+pid,k:q.k,id:pid,staff,vl,doors,esc:q.esc||null})}
  const RN=new Map(REG.map(o=>[o.id,o]));const exits=[];for(const d of nav.doors||[]){if(d.skip)continue;const o=d.a==='outside'?d.b:d.b==='outside'?d.a:null;if(o==null)continue;const rm=RN.get(o);exits.push({room:o,main:!!(rm&&/정문/.test(rm.n||'')),p:d.p,dir:d.dir})}
  const cards=(nav.doors||[]).filter(d=>!d.skip&&(d.card||d.kind==='card'));
  return{nm,W,H,cs,x0,z0,raw,fit,id,sz,idS,kAt,cx,cz,near,P,exits,cards,nav,y:nav.y,F}}
 // 포털이 닿는 덩어리: 계단·EV = 그 포털 문 양쪽 0.8 m(포털 몸 칸은 걷는 칸 아님 → 바깥 쪽만 잡힘), 에스컬 = 끝 밖 0.9 m + 차선 옆 1 m
 const escPt=(E,lo,lane)=>{const e=E.ends[lo],m=[(E.ends[0][0]+E.ends[1][0])/2,(E.ends[0][1]+E.ends[1][1])/2];let a=e[0]-m[0],b=e[1]-m[1];const l=Math.hypot(a,b)||1;a/=l;b/=l;const of=E.lanes&&E.lanes[lane]?E.lanes[lane].off:[0,0];return[e[0]+a*.9+of[0],e[1]+b*.9+of[1]]};
 const doorSide=(f,d)=>{const o=new Set();const ax=d.dir||[1,0],nx=-ax[1],nz=ax[0];for(const s of [1,-1])for(const c of f.near(d.p[0]+nx*s*.8,d.p[1]+nz*s*.8,1.0))o.add(c);return o};
 // ---- 층 읽기 ----
 const FL={},NAV={},FD={};let PT=null;const PTP=R+'/dept_ai_portal.js';if(fs.existsSync(PTP))PT=require(PTP);
 for(const nm of FLS){const fp=path.join(R,'dept',nm+'.js');if(!fs.existsSync(fp))continue;eval(fs.readFileSync(fp,'utf8'));const F=DEPT_FLOORS[nm];FD[nm]=F;NAV[nm]=DB.build(T,F,{navOnly:true}).nav;for(const L of NAV[nm].links||[])if(PK[L.k]&&L.vl&&!VLK.has(L.id))VLK.set(L.id,L)}
 for(const nm in NAV)FL[nm]=mine(nm,NAV[nm],FD[nm]);
 const tLoad=(Date.now()-t0)/1000;
 if(FAULT==='reach'&&FL['2F']){FL['2F'].P=[];if(FL['1F'])FL['1F'].P=FL['1F'].P.filter(p=>p.k!=='esc')}/* 자체 시험 고장: 2F 포털 다 떼고 1F→2F 에스컬도 뗌 → 2F 못 감 */
 // ---- ⑵ 도달(검사 쪽 그래프) ----
 const G=new Map();const edge=(a,b)=>{if(!G.has(b))G.set(b,new Set());G.get(b).add(a)};/* 거꾸로: b에 닿는 a */
 const touch={};for(const nm in FL){const f=FL[nm];touch[nm]={};for(const p of f.P){if(p.k==='esc')continue;const s=new Set();for(const d of p.doors)for(const c of doorSide(f,d))s.add(c);touch[nm][p.key]=s;
   /* 같은 층 다른 문(계단참 지나): 그 덩어리끼리 이음 */const L=[...s];for(const a of L)for(const b of L)if(a!==b)edge(nm+'#'+a,nm+'#'+b)}}
 const nmIn=FLS.filter(n=>FL[n]);const iOf=n=>ORDER.indexOf(n);
 for(const a of nmIn)for(const b of nmIn){if(a===b)continue;const da=Math.abs(iOf(a)-iOf(b));for(const p of FL[a].P){if(p.k==='esc'||(p.k==='ev'&&p.staff))continue;if(p.k==='stair'&&da!==1)continue;const ta=touch[a][p.key],tb=touch[b][p.key];if(!ta||!tb)continue;for(const x of ta)for(const y of tb)edge(a+'#'+x,b+'#'+y)}}
 const escExp=[];/* 있어야 할 에스컬 선: [아래층, 위층, id, 'up'|'down', 아래 끝 lo, 차선] */
 for(const a of nmIn)for(const p of FL[a].P){if(p.k!=='esc'||!p.esc||!p.esc.well||!p.esc.well.to)continue;const WL=p.esc.well,b=WL.to;if(!FL[b])continue;
  if(WL.up){escExp.push([a,b,p.id,'up',WL.up.lo,WL.up.lane]);const s=FL[a].near(...escPt(p.esc,WL.up.lo,WL.up.lane),1.5),t=FL[b].near(...escPt(p.esc,1-WL.up.lo,WL.up.lane),1.5);for(const x of s)for(const y of t)edge(a+'#'+x,b+'#'+y)}
  if(WL.down){escExp.push([a,b,p.id,'down',WL.down.lo,WL.down.lane]);const s=FL[b].near(...escPt(p.esc,1-WL.down.lo,WL.down.lane),1.5),t=FL[a].near(...escPt(p.esc,WL.down.lo,WL.down.lane),1.5);for(const x of s)for(const y of t)edge(b+'#'+x,a+'#'+y)}}
 const back=(T0)=>{const seen=new Set(T0),q=[...T0];while(q.length){const v=q.pop();for(const u of G.get(v)||[])if(!seen.has(u)){seen.add(u);q.push(u)}}return seen};
 let reachOK=null;const reachRows=[];const badZ=[],cardZ=[],closedZ=[];let Acl=0;const roomAt=(f,k)=>{const r=f.nav.reg[k];return r>=0&&f.nav.REG[r]?f.nav.REG[r].n||f.nav.REG[r].id:'바깥'};
 if(FL['1F']&&FL.B5){const f1=FL['1F'],mainX=f1.exits.filter(e=>e.main);const T1=new Set();for(const e of mainX){const ax=e.dir||[1,0];for(const s of [1,-1])for(const c of f1.near(e.p[0]-ax[1]*s*1.0,e.p[1]+ax[0]*s*1.0,.8))T1.add('1F#'+c)}
  const b5=FL.B5;let big=-1;for(let c=0;c<b5.sz.length;c++)if(big<0||b5.sz[c]>b5.sz[big])big=c;const r1=back([...T1]),r2=back(['B5#'+big]);
  let A=0,Aok=0,Asm=0,Acard=0,Abad=0;
  for(const nm of nmIn){const f=FL[nm],a=f.cs*f.cs;const first=new Int32Array(f.sz.length).fill(-1);for(let k=0;k<f.id.length;k++){const c=f.id[k];if(c>=0&&first[c]<0)first[c]=k}
   /* 카드 문 뒤 = 손님 길로는 못 가도 직원 길(직원 전용 칸 포함)로 손님 도달 덩어리와 이어진 덩어리 — 층이 통째로 끊긴 건 여기 안 들어감 */
   const cardC=new Set();{const okS=new Set();for(let k=0;k<f.id.length;k++){const c=f.id[k];if(c>=0&&f.idS[k]>=0&&r1.has(nm+'#'+c)&&r2.has(nm+'#'+c))okS.add(f.idS[k])}for(let k=0;k<f.id.length;k++){const c=f.id[k];if(c>=0&&f.idS[k]>=0&&okS.has(f.idS[k]))cardC.add(c)}}const doorC=new Set();for(const d of f.nav.doors||[])if(!d.skip&&d.dir)for(const c of doorSide(f,d))doorC.add(c);for(const p of f.P)for(const c of touch[nm][p.key]||[])doorC.add(c);let fa=0,fok=0,fsm=0,fcd=0,fb=0;
   for(let c=0;c<f.sz.length;c++){const ar=f.sz[c]*a;fa+=ar;const key=nm+'#'+c;if(r1.has(key)&&r2.has(key)){fok+=ar;continue}const k=first[c];const w=`${nm} ${ar.toFixed(1)}㎡@${f.cx(k).toFixed(1)},${f.cz(k).toFixed(1)}${r1.has(key)?'':' 정문X'}${r2.has(key)?'':' B5X'}`;
    if(ar<2){fsm+=ar;continue}if(cardC.has(c)){fcd+=ar;cardZ.push(w+" "+roomAt(f,k));continue}if(!doorC.has(c)&&!f.exits.some(e=>{const ax=e.dir||[1,0];return[1,-1].some(s_=>f.near(e.p[0]-ax[1]*s_,e.p[1]+ax[0]*s_,1.0).has(c))})){Acl+=ar;closedZ.push(w+' '+roomAt(f,k));continue}fb+=ar;badZ.push(w+' '+roomAt(f,k))}
   A+=fa;Aok+=fok;Asm+=fsm;Acard+=fcd;Abad+=fb;reachRows.push(`${nm} ${fa?(100*fok/Math.max(1e-9,fa-fsm-fcd)).toFixed(1):'-'}%`)}
  reachOK=Abad===0&&mainX.length>0;
  item('⑵ 도달','23층 손님 걷는 곳 → 1F 정문·B5 둘 다 100 %',reachOK?'O':'X',`${(Math.floor(1e4*Aok/Math.max(1e-9,A-Asm-Acard-Acl))/100).toFixed(2)} % (층 ${nmIn.length}개 · 정문 ${mainX.length}곳 · 못 가는 곳 ${Abad.toFixed(1)} ㎡ ${badZ.length}덩어리 · 따로 셈: 2 ㎡ 미만 ${Asm.toFixed(1)} ㎡ · 카드 문 뒤 ${Acard.toFixed(1)} ㎡ ${cardZ.length}덩어리 · 문 없는 막힌 안쪽 ${Acl.toFixed(1)} ㎡ ${closedZ.length}덩어리)`)}
 else item('⑵ 도달','23층 손님 걷는 곳 → 1F 정문·B5 둘 다 100 %','대기','1F·B5 층을 같이 넣어야 셈');
 // ---- ⑴ 포털 표 일치(엔진 dept_ai_portal.js 값 ↔ 검사 쪽 자료) ----
 if(!PT){item('⑴ 포털 표','유령·빠짐 0','대기',`엔진 ${path.relative(process.cwd(),PTP)} 없음`)}
 else{const fe={};for(const nm of nmIn){fe[nm]=PT.floor(NAV[nm],FD[nm])}
  /* 자체 시험 고장(--fault): 엔진 표를 일부러 망가뜨림 */if(FAULT&&fe['1F']){const M=fe['1F'].mouths;
   if(FAULT==='ghost')M.push(Object.assign({},M[0],{key:'stair:유령.계단',id:'유령.계단'}));
   if(FAULT==='miss'){const k=M.find(m=>m.k==='stair').key;fe['1F'].mouths=M.filter(m=>m.key!==k)}
   if(FAULT==='spot'){const m=M.find(m=>m.k==='ev'&&!m.staff);const f=FL['1F'];for(let k=0;k<f.raw.length;k+=11)if(NAV['1F'].code[k]===1){m.x=f.cx(k);m.z=f.cz(k);break}}}
  const EE=PT.link(fe);if(FAULT==='link'){const e=EE.find(e=>e.k==='esc'&&e.dir==='up');const a=e.from;e.from=e.to;e.to=a}/* 오름 선을 거꾸로 */
  const ghost=[],miss=[],staffX=[],spot=[],lnk=[];
  for(const nm of nmIn){const f=FL[nm],ex=new Map(f.P.map(p=>[p.key,p]));const em=fe[nm].mouths;const ek=new Set(em.map(m=>m.key));
   for(const k of ek)if(!ex.has(k))ghost.push(`${nm} ${k}`);
   for(const [k,p] of ex){const ms=em.filter(m=>m.key===k);if(!ms.length){miss.push(`${nm} ${k} (엔진 표에 없음)`);continue}
    const okm=ms.filter(m=>m.ok&&(p.k!=='esc'||m.dir==='end'));if(!okm.length){miss.push(`${nm} ${k} (입 못 놓음)`);continue}
    if(p.k==='ev'&&ms.some(m=>!!m.staff!==p.staff))staffX.push(`${nm} ${k} 엔진 ${ms[0].staff?'직원':'손님'} ↔ 자료 ${p.staff?'직원':'손님'}`);
    for(const m of ms){if(!m.ok)continue;const kk=f.kAt(m.x,m.z);let far;
     if(p.k==='esc'){far=Math.min(...p.esc.ends.map(e=>Math.hypot(e[0]-m.x,e[1]-m.z)))>3.5}else far=!p.doors.some(d=>Math.hypot(d.p[0]-m.x,d.p[1]-m.z)<3.0);
     if(kk<0||!(m.staff?NAV[nm].code[kk]!==1:f.fit[kk])||far)spot.push(`${nm} ${k}${m.dir==='end'?'@'+m.lo+'/'+m.lane:''} (${m.x},${m.z})${far?' 포털에서 멂':' 걷는 칸 밖'}`)}}}
  // 층 사이 선
  const M=(e,s)=>fe[e[s].f].mouths[e[s].mi];
  for(const e of EE){const a=e.from.f,b=e.to.f,da=Math.abs(iOf(a)-iOf(b));
   if(e.k==='stair'&&e.floors&&da!==1)lnk.push(`계단 ${e.id} ${a}→${b} 이웃 층 아님`);
   if(e.k==='ev'){const p=FL[a].P.find(p=>p.id===e.id);if(!p||(p.vl&&(!p.vl.includes(a)||!p.vl.includes(b))))lnk.push(`EV ${e.id} ${a}→${b} 서는 층 아님`);if(p&&!!e.staff!==p.staff)lnk.push(`EV ${e.id} 직원/손님 다름`)}
   if(e.k==='esc'){const lo=e.dir==='up'?a:b,hi=e.dir==='up'?b:a;const x=escExp.find(x=>x[0]===lo&&x[1]===hi&&x[2]===e.id&&x[3]===e.dir);if(!x){lnk.push(`에스컬 ${e.id} ${a}→${b} ${e.dir} — 자료에 없는 방향(역주행 선)`);continue}
    const p=FL[x[0]].P.find(p=>p.id===e.id),fa=M(e,'from'),ta=M(e,'to');const pa=e.dir==='up'?escPt(p.esc,x[4],x[5]):escPt(p.esc,1-x[4],x[5]),pb=e.dir==='up'?escPt(p.esc,1-x[4],x[5]):escPt(p.esc,x[4],x[5]);
    if(Math.hypot(fa.x-pa[0],fa.z-pa[1])>2.5||Math.hypot(ta.x-pb[0],ta.z-pb[1])>2.5)lnk.push(`에스컬 ${e.id} ${a}→${b} ${e.dir} 타는/내리는 끝이 뒤바뀜`)}}
  for(const x of escExp){const ok=EE.some(e=>e.k==='esc'&&e.id===x[2]&&e.dir===x[3]&&(x[3]==='up'?e.from.f===x[0]&&e.to.f===x[1]:e.from.f===x[1]&&e.to.f===x[0]));if(!ok)lnk.push(`에스컬 ${x[2]} ${x[0]}↔${x[1]} ${x[3]} 선 빠짐`)}
  /* EV: 서는 층 쌍 수 = 엔진 선 수 */for(const a of nmIn)for(const p of FL[a].P){if(p.k!=='ev')continue;const st=nmIn.filter(b=>FL[b].P.some(q=>q.key===p.key));if(a!==st[0])continue;const want=st.length*(st.length-1),got=EE.filter(e=>e.k==='ev'&&e.id===p.id).length;if(got!==want)lnk.push(`EV ${p.id} 선 ${got} (서는 층 ${st.length}개 → ${want})`)}
  /* 계단: 이웃 층 쌍마다 양방향 하나 이상 */for(let i=0;i+1<nmIn.length;i++){const a=nmIn[i],b=nmIn[i+1];if(Math.abs(iOf(a)-iOf(b))!==1)continue;for(const p of FL[a].P){if(p.k!=='stair'||!FL[b].P.some(q=>q.key===p.key))continue;for(const [u,v] of [[a,b],[b,a]])if(!EE.some(e=>e.k==='stair'&&e.id===p.id&&e.from.f===u&&e.to.f===v))lnk.push(`계단 ${p.id} ${u}→${v} 선 빠짐`)}}
  const nEx=nmIn.reduce((s,n)=>s+FL[n].P.length,0);
  item('⑴ 포털 표','유령 0(엔진 표에만 있는 포털)',ghost.length?'X':'O',`${ghost.length}${ghost.length?' — '+ghost.slice(0,4).join(' · '):''} (자료 포털 ${nEx}개·층별)`);
  item('⑴ 포털 표','빠짐 0(자료에 있는데 엔진에 없거나 입 못 놓음)',miss.length?'X':'O',`${miss.length}${miss.length?' — '+miss.slice(0,4).join(' · '):''}`);
  item('⑴ 포털 표','입 자리(걷는 칸 안·포털 3 m 안)·직원/손님 구분',spot.length||staffX.length?'X':'O',`자리 ${spot.length} · 구분 ${staffX.length}${spot.length?' — '+spot.slice(0,3).join(' · '):''}${staffX.length?' — '+staffX.slice(0,2).join(' · '):''}`);
  item('⑴ 포털 표','층 사이 선(계단 이웃 층·EV 서는 층·에스컬 한 방향 끝 맞음·빠짐 0)',lnk.length?'X':'O',`엔진 선 ${EE.length}개 · 어긋남 ${lnk.length}${lnk.length?' — '+lnk.slice(0,4).join(' · '):''}`);
  pplMain.ENG={fe,EE}}
 if(SELF){pplMain.FL=FL;return pplSelf(FL,t0)}
 pplMain.FL=FL;pplMain.badZ=badZ;pplMain.cardZ=cardZ;pplMain.reachRows=reachRows;pplMain.tLoad=tLoad;
 pplMove(ITEMS,item);
 // ---- 출력 ----
 const X=ITEMS.filter(i=>i.st==='X').length,Wt=ITEMS.filter(i=>i.st==='대기').length;
 console.log(`== 사람 검사: ${X?'실패':'통과'}${Wt?` (대기 ${Wt})`:''}  (층 ${nmIn.length}개 · 층 읽기 ${tLoad.toFixed(1)} s · 전체 ${((Date.now()-t0)/1000).toFixed(1)} s · 엔진 ${path.relative(process.cwd(),R)||'.'})`);
 for(const i of ITEMS)console.log(`  ${i.st==='대기'?'…':i.st} [${i.grp}] ${i.name}${i.st==='대기'?' — 대기':''}: ${i.d}`);
 if(badZ.length)console.log('  못 가는 곳:\n'+badZ.map(s=>'    '+s).join('\n'));
 if(closedZ.length)console.log('  문 없는 막힌 안쪽(손님이 들어갈 길 자체가 없음 — 평면 확인 거리):\n'+closedZ.map(s=>'    '+s).join('\n'));
 if(cardZ.length)console.log('  카드 문 뒤(손님 길로는 못 가고 직원 길로만 이어짐 — 따로 셈):\n'+cardZ.map(s=>'    '+s).join('\n'));
 process.exit(X?1:0)}
// ---- ⑶ 움직임 검사 틀: 한 틀마다 사람 목록 {id,f(층),x,y,z,ph?,gx?,gz?}만 받아 따로 셈(엔진 깃발 안 봄) ----
//  녹화 파일(--rec, 줄마다 JSON): {"t":초,"p":[[id,"층",x,y,z,"ph"?],…]} · 장부 {"t":초,"ledger":{"in":n,"out":n,"inside":n,"hidden":{"층":n}}}
//  ph(할 일): walk(걷기)·queue(줄)·ride(EV·에스컬 탐)·sit(앉음)·shop(구경) — 15 s 멈춤은 walk일 때만 셈(목표 gx,gz 있으면 목표 1 m 안 뺌)
function pplItems(){return [['ov','사람-사람 겹침 0'],['wall','벽 뚫음 0(몸 가운데·틱 사이 선)'],['tele','순간이동 0'],['spawn','바닥에서 생김/사라짐 0'],['stall','15 s 멈춤 0'],['esc','에스컬 역주행 0'],['ev','EV 정원 초과 0'],['xfer','층 넘을 때 사라짐 0'],['ledger','손님 장부 매 초 일치(들어온 = 나간 + 안)'],['crowd','붐빔 E~F 0(걷는 사람끼리, 줄·구경·탐 제외)'],['sw','층 전환 때 순간이동·겹침·칸 밖·생김 0'],['close','폐점 30분 뒤 0명(폐점 뒤 새 손님 0)']]}
function evCap(poly){/* 승강로 크기 → 들어가는 가장 큰 표준 카(엘리베이터 전문가.md 표) */let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of poly){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}const w=Math.max(b-a,d-c),h=Math.min(b-a,d-c);
 return w>=2.75-1e-6&&h>=2.6-1e-6?24:w>=2.4-1e-6&&h>=2.4-1e-6?18:15}
function inPoly(P,x,z){let o=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])o=!o}return o}
// 층 세상(검사 쪽): 걷는 곳 = 사람 길 코드 + 포털 몸(계단·EV·에스컬) + 문 자리, 나갈 곳(바깥 출입구), 포털 입, 에스컬 띠, 손님 EV 승강로
function pplWorld(FL){const W={};for(const nm in FL){const f=FL[nm],nav=f.nav;const pb=(x,z)=>{const k=f.kAt(x,z);if(k<0)return null;const r=nav.reg[k];const o=r>=0?nav.REG[r]:null;return o&&o.t==='core'&&(o.k==='stair'||o.k==='ev'||o.k==='esc')?o.id:null};
  const esc=[],ev=[];for(const c of f.F.cores||[])for(const q of c.parts||[]){const pid=c.id+'.'+q.n;
   if(q.k==='esc'&&q.esc&&q.esc.ends&&q.esc.well){const E=q.esc,m=[(E.ends[0][0]+E.ends[1][0])/2,(E.ends[0][1]+E.ends[1][1])/2];let ax=[E.ends[1][0]-E.ends[0][0],E.ends[1][1]-E.ends[0][1]];const L=Math.hypot(...ax);ax=[ax[0]/L,ax[1]/L];esc.push({id:pid,m,ax,hl:L/2+.3,hw:(E.w||4)/2,E,lo:nm,hi:E.well.to})}
   if(q.k==='ev'&&q.p&&q.p[0]&&q.p[0][0]&&!STF_(q.n+' '+(q.sv||'')))ev.push({id:pid,poly:q.p[0][0],cap:evCap(q.p[0][0])})}
  const sinks=f.exits.map(e=>({x:e.p[0],z:e.p[1],r:2.5,kind:'exit'}));const mouths=f.P.map(p=>p);
  W[nm]={nm,y:f.y,xp:[],area:(x,z)=>{const k=f.kAt(x,z);return k>=0&&(f.fit[k]===1||pb(x,z)!==null)},walk:(x,z)=>{const k=f.kAt(x,z);return k>=0&&(f.raw[k]===1||pb(x,z)!==null)},portal:(x,z)=>{if(pb(x,z))return true;if(W[nm].xp.some(e=>Math.hypot(e[0]-x,e[1]-z)<3.5))return true;for(const p of mouths){if(p.k==='esc'){const E=p.esc;if(E&&E.ends.some(e=>Math.hypot(e[0]-x,e[1]-z)<3.5))return true;continue}if(p.doors.some(d=>Math.hypot(d.p[0]-x,d.p[1]-z)<2.0))return true}return false},sinks,esc,ev}}
 /* 아래층 에스컬이 닿는 위층 끝(위층 자료엔 그 에스컬이 없을 수 있음) */for(const nm in W)for(const e of W[nm].esc)if(W[e.hi])W[e.hi].xp.push(...e.E.ends);
 return W}
function STF_(s){return /직원|화물|비상|하역/.test(s)}
function moveChecker(WD,o){o=o||{};const VMAX=o.vmax||2.5,R_=AI.BODY_R,ST=o.stall||15,XS=o.transit||180;const C={},F1={},USE={esc:0,ev:0,xfer:0,ledger:0,stall:0,sw:0,close:0,crowd:0};for(const [k] of pplItems()){C[k]=0;F1[k]=null}
 const CLOSE=o.close!=null?o.close:null;/* 폐점 시각(초) */let SWT=-1e9,swN=0,lastFl=null,lastCrowd=-1e9,hiddenSeen=false,emptyAt=null,inAtClose=null,lastG=null,mIn=0,mOut=0,mIn0=0,mOut0=0;const EVT={show:new Set(),hide:new Set()},hidden=new Map();
 const bad=(k,t,w)=>{C[k]++;if(!F1[k])F1[k]=`${t.toFixed(2)} s · ${w}`;if((k==='ov'||k==='tele'||k==='wall'||k==='spawn')&&t-SWT<=2){C.sw++;if(!F1.sw)F1.sw=`${t.toFixed(2)} s(전환 ${(t-SWT).toFixed(2)} s 뒤) · ${w}`}};
 const prev=new Map(),anc=new Map(),pend=new Map(),rev=new Map();let t0=null,lt=null,myIn=0,myOut=0,vis=0;
 const atSink=(w,x,z)=>w&&w.sinks.some(s=>Math.hypot(s.x-x,s.z-z)<s.r);
 const onEsc=(p)=>{const w=WD[p.f];if(!w)return null;for(const nm in WD)for(const e of WD[nm].esc){const lo=WD[e.lo],hi=WD[e.hi];if(!lo||!hi)continue;if(!(p.y>lo.y+.05&&p.y<hi.y-.05))continue;const vx=p.x-e.m[0],vz=p.z-e.m[1],u=vx*e.ax[0]+vz*e.ax[1],v=-vx*e.ax[1]+vz*e.ax[0];if(Math.abs(u)<e.hl&&Math.abs(v)<e.hw)return{e,v}}return null};
 function frame(t,L){if(t0===null){t0=t;for(const p of L){myIn++}}const dt=lt===null?0:t-lt;const now=new Map();for(const p of L)now.set(p.id,p);vis=L.length;
  {const fs_=new Set(L.map(p=>p.f));if(lastFl&&lastFl.size&&fs_.size&&[...fs_].every(f=>!lastFl.has(f))){SWT=t;swN++}if(fs_.size)lastFl=fs_}
  if(CLOSE!=null&&t>=CLOSE+1800&&L.length){USE.close++;bad('close',t,`폐점 ${((t-CLOSE)/60).toFixed(1)}분 뒤 아직 ${L.length}명 보임`)}
  for(const p of L){const w=WD[p.f];if(!w){bad('wall',t,`사람 ${p.id} 모르는 층 ${p.f}`);continue}
   if(!w.walk(p.x,p.z))bad('wall',t,`사람 ${p.id} ${p.f} (${p.x.toFixed(2)},${p.z.toFixed(2)}) 걷는 곳 밖`);
   const q=prev.get(p.id);
   if(!q){if(t>t0&&EVT.show.has(p.id)){/* 층 전환으로 나타남 = 생김 아님(걷는 칸·겹침은 위·아래에서 그대로 셈) */USE.sw++;pend.delete(p.id);hidden.delete(p.id)}
    else if(t>t0){hidden.delete(p.id);const pd=pend.get(p.id);if(pd){pend.delete(p.id);if(pd.f===p.f&&!w.portal(p.x,p.z)){bad('spawn',t,`사람 ${p.id} ${p.f} 사라졌다 같은 층 (${p.x.toFixed(2)},${p.z.toFixed(2)})에 다시 생김`)}else if(!w.portal(p.x,p.z))bad('xfer',t,`사람 ${p.id} ${pd.f}→${p.f} 다른 층 포털 밖 (${p.x.toFixed(2)},${p.z.toFixed(2)})에 나타남`);else USE.xfer++}
      else if(atSink(w,p.x,p.z)){myIn++;mIn++}else bad('spawn',t,`사람 ${p.id} ${p.f} (${p.x.toFixed(2)},${p.z.toFixed(2)}) 바닥에서 갑자기 생김 — 출입구·포털 아님`)}
    anc.set(p.id,[t,p.x,p.z])}
   else{if(q.f!==p.f){if(!WD[q.f]||!WD[q.f].portal(q.x,q.z)||!w.portal(p.x,p.z))bad('xfer',t,`사람 ${p.id} ${q.f}→${p.f} 포털 밖에서 층 바뀜 (${q.x.toFixed(2)},${q.z.toFixed(2)})→(${p.x.toFixed(2)},${p.z.toFixed(2)})`);else USE.xfer++;anc.set(p.id,[t,p.x,p.z])}
    const jd=Math.hypot(p.x-q.x,p.z-q.z);if(jd>VMAX*dt+.02)bad('tele',t,`사람 ${p.id} ${jd.toFixed(2)} m / ${dt.toFixed(2)} s`);
    if(Math.abs(p.y-q.y)>Math.max(4*dt,.05)+.02&&q.f===p.f)bad('tele',t,`사람 ${p.id} 높이 ${(p.y-q.y).toFixed(2)} m 뜀`);
    if(q.f===p.f&&jd>.05){const n=Math.ceil(jd/.1);for(let s_=1;s_<n;s_++){const x=q.x+(p.x-q.x)*s_/n,z=q.z+(p.z-q.z)*s_/n;if(!w.walk(x,z)){bad('wall',t,`사람 ${p.id} 틱 사이 벽 지남 (${x.toFixed(2)},${z.toFixed(2)})`);break}}}
    // 15 s 멈춤: walk일 때 0.5 m 넘게 움직이면 닻 새로
    const a=anc.get(p.id);const walking=(p.ph||'walk')==='walk'&&!(p.gx!=null&&Math.hypot(p.gx-p.x,p.gz-p.z)<1.0);
    if(!walking||Math.hypot(p.x-a[1],p.z-a[2])>.5)anc.set(p.id,[t,p.x,p.z]);else if(t-a[0]>=ST){bad('stall',t,`사람 ${p.id} ${p.f} (${p.x.toFixed(2)},${p.z.toFixed(2)}) ${ST} s 동안 0.5 m도 못 감`);anc.set(p.id,[t,p.x,p.z])}
    // 에스컬: 차선(옆 쪽) 방향과 오르내림 부호
    const es=onEsc(p),eq=onEsc(q);if(es&&eq&&es.e===eq.e&&dt>0){USE.esc++;const e=es.e,WL=e.E.well,lane0=(e.E.lanes&&e.E.lanes[0])?e.E.lanes[0].off:[1,0];const lat=(p.x-e.m[0])*lane0[0]+(p.z-e.m[1])*lane0[1];const lane=lat>=0?0:1;
     const up=WL.up&&WL.up.lane===lane?true:WL.down&&WL.down.lane===lane?false:null;const dy=p.y-q.y;let r=rev.get(p.id)||0;
     if(up!==null&&Math.abs(dy)>1e-4&&((up&&dy<0)||(!up&&dy>0)))r+=dt;else r=0;rev.set(p.id,r);if(r>=.5){bad('esc',t,`사람 ${p.id} ${e.id} ${up?'오름':'내림'} 차선에서 거꾸로 ${r.toFixed(1)} s`);rev.set(p.id,-1e9)}}}
   prev.set(p.id,p)}
  // 겹침(같은 높이 구간)
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.abs(a.y-b.y)>1.0)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<2*R_-.001)bad('ov',t,`사람 ${a.id}·${b.id} ${d.toFixed(3)} m (${a.f} ${a.x.toFixed(2)},${a.z.toFixed(2)})`)}
  // 붐빔(Fruin 걷는 길 E~F): 걷는 사람 둘레 1.5 m 원 안 걷는 사람 4명↑이면 원 안 몸 들어가는 칸 넓이 ÷ 사람 수 < 0.93 ㎡ — 0.5 s마다
  if(!o.noCrowd&&t-lastCrowd>=.5-1e-6){/* 붐빔 = 회의 7번(영업 장면)만 — 합성 복도(단계 5 혹독한 시험)는 뺌 */lastCrowd=t;for(const p of L){if((p.ph||'walk')!=='walk')continue;let n=1;for(const q of L)if(q!==p&&q.f===p.f&&(q.ph||'walk')==='walk'&&Math.abs(q.y-p.y)<1&&Math.hypot(q.x-p.x,q.z-p.z)<1.5)n++;if(n<4)continue;USE.crowd++;
   const w=WD[p.f];let a=0;for(let dz=-1.5;dz<=1.5+1e-9;dz+=.25)for(let dx=-1.5;dx<=1.5+1e-9;dx+=.25){if(dx*dx+dz*dz>2.25)continue;if(w&&w.area(p.x+dx,p.z+dz))a+=.0625}if(a/n<.93)bad('crowd',t,`사람 ${p.id} ${p.f} (${p.x.toFixed(2)},${p.z.toFixed(2)}) 걷는 ${n}명 ${(a/n).toFixed(2)} ㎡/인`)}}
  // EV 정원(승강로 안 사람 = 카 안, 층 상관없이 — 카는 하나)
  const evs=new Map();for(const p of L){const w=WD[p.f];if(!w)continue;for(const e of w.ev)if(inPoly(e.poly,p.x,p.z)){const k=e.id;const c=evs.get(k)||[0,e.cap];c[0]++;evs.set(k,c);break}}
  for(const [k,[n_,cap]] of evs){USE.ev++;if(n_>cap)bad('ev',t,`${k} ${n_}명 > ${cap}인승`)}
  // 사라짐
  for(const [id,q] of prev){if(now.has(id))continue;prev.delete(id);anc.delete(id);if(EVT.hide.has(id)){hidden.set(id,t);continue}/* 안 보이는 층으로 감 = 사라짐 아님 */const w=WD[q.f];if(atSink(w,q.x,q.z)){myOut++;mOut++;continue}if(w&&w.portal(q.x,q.z)){pend.set(id,{t,f:q.f});continue}bad('spawn',t,`사람 ${id} ${q.f} (${q.x.toFixed(2)},${q.z.toFixed(2)}) 바닥에서 사라짐 — 출입구·포털 아님`)}
  for(const [id,pd] of pend)if(t-pd.t>XS){bad('xfer',t,`사람 ${id} ${pd.f} 포털에서 사라지고 ${XS} s 동안 다른 층에 안 나타남`);pend.delete(id)}
  EVT.show.clear();EVT.hide.clear();lt=t}
 /* 층 전환 줄 {"t","show":[[id,층]],"hide":[[id,층]]} — 다음 틀(같은 t)에 씀. hide가 늦게 오면(포털로 사라진 뒤) 층 넘는 중에서 뺌 */
 let lastHid=null,lastHidT=-1e9,hidDiff=0,lastIn=null,closeUnk=null;
 function events(t,show,hide){hiddenSeen=hiddenSeen||!!(hide&&hide.length);
  /* 층 전환 맞춤: 숫자로만 있던 층이 보이게 되면 그 층에 나타난 사람 수 ≈ 바로 전 장부의 그 층 숫자. 엔진 20시드에서 차이 −7~+5(빈 칸 없어 늦게 나타남·1 s 사이 드나듦으로 보임 [추측]) → 10명 넘게 다르면 X(크게 틀린 것만) */
  if(show&&show.length>=3&&lastHid&&t-lastHidT<=1.5){const f=show[0][1];if(show.every(a=>a[1]===f)&&!(hide||[]).some(a=>a[1]===f)){const want=lastHid[f]||0,d=Math.abs(show.length-want);hidDiff=Math.max(hidDiff,d);if(d>10)bad('ledger',t,`${f}이 보이게 됐는데 나타난 ${show.length}명 ≠ 바로 전 장부 ${f} ${want}명`)}}for(const [id] of show||[])EVT.show.add(id);for(const [id] of hide||[]){EVT.hide.add(id);if(pend.has(id)){pend.delete(id);USE.xfer++;hidden.set(id,t)}}}
 function ledger(t,G){USE.ledger++;const hid=Object.values(G.hidden||{}).reduce((a,b)=>a+b,0);if(hid)hiddenSeen=true;lastHid=G.hidden||{};lastHidT=t;
  if(lastG&&(G.in<lastG.in||G.out<lastG.out))bad('ledger',t,`장부 줄어듦(들어옴 ${lastG.in}→${G.in}, 나감 ${lastG.out}→${G.out})`);
  if(lastG&&(G.in-lastG.in<mIn-mIn0||G.out-lastG.out<mOut-mOut0))bad('ledger',t,`보이는 출입구로 들어옴 ${mIn-mIn0}·나감 ${mOut-mOut0}인데 장부는 ${G.in-lastG.in}·${G.out-lastG.out}만 늘어남`);
  if(CLOSE!=null&&t>=CLOSE){if(inAtClose==null)inAtClose=G.in;else if(G.in>inAtClose)bad('close',t,`폐점 뒤 새 손님 ${G.in-inAtClose}명`);USE.close++;if(G.inside===0&&emptyAt==null)emptyAt=t;if(G.inside>0)emptyAt=null}
  lastG={in:G.in,out:G.out};lastIn=G.inside;mIn0=mIn;mOut0=mOut;
  if(G.in!==G.out+G.inside)bad('ledger',t,`엔진 장부 들어옴 ${G.in} ≠ 나감 ${G.out} + 안 ${G.inside}`);
  else if(hiddenSeen){/* 안 보이는 층이 있으면 '층 넘는 중'에 숫자 층끼리 넘는 사람도 있어 검사 쪽이 다 못 셈 — 안 ≥ 보임 + 숫자 층 + 보이는 층에서 포털로 사라진 사람 */if(G.inside<vis+hid+pend.size)bad('ledger',t,`엔진 '안' ${G.inside} < 보이는 ${vis} + 안 보이는 층 ${hid} + 보이는 층에서 넘는 중 ${pend.size}`)}
  else if(G.inside!==vis+hid+pend.size)bad('ledger',t,`엔진 '안' ${G.inside} ≠ 보이는 ${vis} + 안 보이는 층 ${hid} + 층 넘는 중 ${pend.size}`);
  else if(!hiddenSeen&&myIn-myOut!==vis+hid+pend.size)bad('ledger',t,`검사 셈 들어옴 ${myIn} − 나감 ${myOut} ≠ 보이는 ${vis} + 안 보이는 층 ${hid} + 층 넘는 중 ${pend.size}`)}
 function end(t){for(const [id,pd] of pend)bad('xfer',t,`사람 ${id} ${pd.f} 포털에서 사라지고 끝까지 안 나타남`);pend.clear();
  if(CLOSE!=null){USE.close++;if(t<CLOSE)bad('close',t,`녹화가 폐점(${(CLOSE/60).toFixed(1)}분) 전에 끝남`);else if(emptyAt==null){if(t-CLOSE>=1799)bad('close',t,`폐점 ${((t-CLOSE)/60).toFixed(1)}분 뒤 녹화 끝까지 0명 안 됨`);else{USE.closeUnk=(USE.closeUnk||0)+1;closeUnk=`폐점 ${((t-CLOSE)/60).toFixed(1)}분 뒤 녹화가 끝났는데 마지막 장부가 ${lastIn}명 — 0명 장부 줄이 없어 확인 못 함`}}else if(emptyAt-CLOSE>1800)bad('close',t,`폐점 ${((emptyAt-CLOSE)/60).toFixed(1)}분 뒤에야 0명`)}}
 return{events,get closeUnk(){return closeUnk},get hidDiff(){return hidDiff},get swN(){return swN},get emptyAt(){return emptyAt},frame,ledger,end,C,F1,USE,get io(){return[myIn,myOut]}}}
// 엔진 붙이기(평지 사람 dept_ai_people.js) — 엔진 규격이 바뀌면 여기만 고침
function pplMove(ITEMS,item){const FL=pplMain.FL;if(args.includes('--nomove')){for(const [,nm] of pplItems())item('⑶ 움직임',nm,'대기','--nomove');return}const out={};const note=(k,st,d)=>{out[k]={st,d}};
 const PEP=R+'/dept_ai_people.js';const runs=[];
 if(RECF){/* 녹화 파일(쉼표로 여러 개 · 폴더면 안의 *.jsonl 전부 — 시드마다 하나) · --close 분 = 폐점 시각 */const ci=args.indexOf('--close'),CL=ci>=0?+args[ci+1]*60:null;const WD=pplWorld(FL);
  const files=[];for(const f of RECF.split(',')){if(fs.existsSync(f)&&fs.statSync(f).isDirectory())files.push(...fs.readdirSync(f).filter(x=>x.endsWith('.jsonl')).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(x=>path.join(f,x)));else files.push(f)}
  for(const fp of files){const K=moveChecker(WD,{close:CL});let nf=0,lastT=0;for(const ln of fs.readFileSync(fp,'utf8').split('\n')){if(!ln.trim())continue;const J=JSON.parse(ln);lastT=J.t;if(J.show||J.hide)K.events(J.t,J.show,J.hide);if(J.ledger)K.ledger(J.t,J.ledger);if(J.p){nf++;K.frame(J.t,J.p.map(a=>({id:a[0],f:a[1],x:a[2],y:a[3],z:a[4],ph:a[5]})))}}K.end(lastT);
   runs.push([`녹화 ${path.basename(fp)} ${nf}틀 · ${lastT.toFixed(0)} s · 층 전환 ${K.swN}번(나타남 ${K.USE.sw}명, 장부와 차이 최대 ${K.hidDiff})${CL!=null?` · 폐점 뒤 0명 ${K.emptyAt!=null?((K.emptyAt-CL)/60).toFixed(1)+'분':K.closeUnk?'확인 못 함(0명 장부 줄 없음)':'안 됨'}`:''} · X ${pplItems().filter(([k])=>K.C[k]).map(([k])=>k).join(',')||'없음'}`,K])}}
 else if(fs.existsSync(PEP)){let PE;try{PE=require(PEP)}catch(e){PE=null;note('*','대기','사람 엔진 읽기 실패: '+e.message)}
  if(PE&&PE.create){const NSD=+(args[args.indexOf('--pseeds')+1])||3,MN=+(args[args.indexOf('--pmin')+1])||3;
   // 장면 A: 1.8 m × 40 m 복도, 양 끝 10×10 m 방, 양방향 25명씩 = 50명이 계속 오감(검사 쪽에서 따로 만든 격자)
   const corr=(()=>{const cs=.25,Wm=62,Hm=12,W=Wm/cs,H=Hm/cs,raw=new Uint8Array(W*H);const put=(a,b,c,d)=>{for(let j=Math.round(b/cs);j<Math.round(d/cs);j++)for(let i=Math.round(a/cs);i<Math.round(c/cs);i++)raw[j*W+i]=1};put(1,1,11,11);put(51,1,61,11);put(11,5.1,51,6.9);
    const cust=new Uint8Array(W*H);for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!raw[(j+b)*W+i+a]){ok=0;break}cust[j*W+i]=ok}
    return{fl:{W,H,cs,x0:0,z0:0,cust,n:'복도',nodes:[],cells:[]},wd:{'복도':{nm:'복도',y:0,walk:(x,z)=>{const i=Math.floor(x/cs),j=Math.floor(z/cs);return i>=0&&j>=0&&i<W&&j<H&&raw[j*W+i]===1},portal:()=>false,sinks:[],esc:[],ev:[],area:(x,z)=>{const i=Math.floor(x/cs),j=Math.floor(z/cs);return i>=0&&j>=0&&i<W&&j<H&&cust[j*W+i]===1}}}}})();
   const sc=[['복도 1.8 m 양방향 50명',corr.fl,corr.wd,'복도',50]];
   if(FL['3F']&&PT_()){const f3=PT_().floor(FL['3F'].nav,FL['3F'].F);const WD=pplWorld({'3F':FL['3F']});sc.push(['3F 100명',f3,WD,'3F',100])}
   for(const [nm,fl,WD,fn,NP] of sc)for(let seed=1;seed<=NSD;seed++){let S=seed*7919+13;const rnd=()=>(S=(S*1103515245+12345)%2147483648)/2147483648;
    const ok=(x,z)=>{const i=Math.floor((x-fl.x0)/fl.cs),j=Math.floor((z-fl.z0)/fl.cs);return i>=0&&j>=0&&i<fl.W&&j<fl.H&&fl.cust[j*fl.W+i]};
    const pick=(a,b,c,d)=>{for(let k=0;k<400;k++){const x=a+rnd()*(c-a),z=b+rnd()*(d-b);if(ok(x,z))return[x,z]}return null};
    const nodes=(fl.nodes||[]).filter(q=>ok(q.x,q.z));const side=new Uint8Array(NP),goal=new Float32Array(NP*2).fill(NaN);
    const goalFor=i=>{if(fn==='복도'){const g=side[i]?pick(2,2,10,10):pick(52,2,60,10);side[i]^=1;return g}const q=nodes[Math.floor(rnd()*nodes.length)];return[q.x,q.z]};
    let E=null;E=PE.create(fl,{cap:NP,seed,onArrive:i=>{const g=goalFor(i);if(g){goal[i*2]=g[0];goal[i*2+1]=g[1];E.setGoal(i,g[0],g[1])}}});
    let n_=0;for(let tr=0;n_<NP&&tr<20000;tr++){let p;if(fn==='복도'){side[n_]=n_%2;p=side[n_]?pick(51.5,1.5,60.5,10.5):pick(1.5,1.5,10.5,10.5)}else{const q=nodes[Math.floor(rnd()*nodes.length)];p=pick(q.x-6,q.z-6,q.x+6,q.z+6)}if(!p)continue;const g=goalFor(n_);if(!g)continue;const id=E.add(p[0],p[1],g[0],g[1]);if(id>=0){goal[id*2]=g[0];goal[id*2+1]=g[1];n_++}}
    const K=moveChecker(WD,{noCrowd:true});/* 엔진 직접 장면(복도·3F 평지) = 단계 5 시험 — 붐빔은 영업 녹화(--rec)만 */const buf=[];const ad={attach(){},setDoor(){},setDrive(){},setWalk(){},dispose(){},flush(){},setPose(id,x,y,z){buf.push({id,f:fn,x,y:+y||0,z,gx:goal[id*2],gz:goal[id*2+1]})}};
    const TK_=PE.TICK||.05;let t=0,ms=0,msMax=0;for(;t<MN*60;){const a=process.hrtime.bigint();E.tick(TK_);const b=Number(process.hrtime.bigint()-a)/1e6;ms+=b;if(t>1&&b>msMax)msMax=b;t+=TK_;buf.length=0;E.flush(ad);K.frame(t,buf.slice())}K.end(t);
    runs.push([`${nm} 시드 ${seed} · ${MN}분 · ${n_}명 ·${fn==='복도'?' 복도 장면 붐빔 제외(단계 5 시험) ·':' 평지 장면 붐빔 제외(단계 5 시험) ·'} 엔진 틱 평균 ${(ms/(MN*60/TK_)).toFixed(2)} ms 최대 ${msMax.toFixed(1)} ms`,K])}}}
 else note('*','대기',`사람 엔진 ${path.relative(process.cwd(),PEP)} 없음`);
 for(const [k,nm] of pplItems()){if(out['*']){item('⑶ 움직임',nm,'대기',out['*'].d);continue}
  if(!runs.length){item('⑶ 움직임',nm,'대기','돌린 것 없음');continue}
  const tot=runs.reduce((a,[,K])=>a+K.C[k],0),f1=runs.find(([,K])=>K.F1[k]);const use=runs.reduce((a,[,K])=>a+(K.USE[k]||0),0);
  const needUse={esc:1,ev:1,xfer:1,ledger:1,sw:1,close:1}[k];
  const unk=k==='close'?runs.filter(([,K])=>K.closeUnk&&!K.C.close):[];
  if(!tot&&unk.length)item('⑶ 움직임',nm,'X',`위반 0, 확인 못 함 ${unk.length}/${runs.length}시드 — ${unk[0][1].closeUnk} (엔진 녹화 끝에 마지막 틀·장부 한 줄 필요)`);else
  if(tot)item('⑶ 움직임',nm,'X',`${tot}번 — 처음: ${f1[0]} · ${f1[1].F1[k]}`);
  else if(k==='crowd'&&!RECF)item('⑶ 움직임',nm,'대기','복도 장면 붐빔 제외(단계 5 시험) — 붐빔은 영업 녹화(--rec --view·폐점)에서만 셈');
  else if(needUse&&!use)item('⑶ 움직임',nm,'대기',k==='close'?'폐점 시각 안 줌(--close 분)·폐점 없는 장면':'엔진에 아직 이 기능 없음(돌린 장면에서 한 번도 안 일어남 — 검사 항목만 준비)');
  else item('⑶ 움직임',nm,'O',`0${needUse||k==='crowd'?` (${k==='ledger'?'장부 '+use+'번 맞춤':k==='xfer'?'층 넘김 '+use+'번':k==='ev'?'카 안 사람 있는 틀 '+use:k==='sw'?'층 전환 '+runs.reduce((a,[,K])=>a+(K.swN||0),0)+'번 · 나타난 사람 '+use:k==='close'?'폐점 뒤 장부 '+use+'번 봄 · 시드 '+runs.length:k==='crowd'?'4명↑ 모인 걷는 사람 '+use+'번 셈':'에스컬 위 틀 '+use})`:''}`)}
 for(const [d] of runs)item('⑶ 돌린 것','',' ',d)}
function PT_(){const p=R+'/dept_ai_portal.js';return fs.existsSync(p)?require(p):null}
// ---- --selftest: 깨끗한 녹화(1F·2F — 정문으로 들어와 에스컬 타고 2F, EV 타고 2F, 정문으로 나감, 2F 걷기, 매 초 장부)는 통과해야 하고,
//      일부러 넣은 고장 하나마다 맞는 항목이 X로 잡아야 함(다른 항목까지 X면 '같이 잡힘'으로 적음). 엔진 안 씀 — 검사기 자체 시험.
function pplSelf(FL,t0){const f1=FL['1F'],f2=FL['2F'];if(!f1||!f2){console.log('selftest: 1F·2F 층 자료 없음');process.exit(1)}
 const DT=.05,WD0=()=>pplWorld({'1F':f1,'2F':f2});
 const snap=(f,x,z)=>{let b=-1,bd=1e9;const i0=Math.floor((x-f.x0)/f.cs),j0=Math.floor((z-f.z0)/f.cs);for(let r=0;r<40&&b<0;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=f.W||j>=f.H)continue;const k=j*f.W+i;if(!f.fit[k])continue;const d=Math.hypot(f.cx(k)-x,f.cz(k)-z);if(d<bd){bd=d;b=k}}return b};
 const route=(f,a,b)=>{const s=snap(f,a[0],a[1]),g=snap(f,b[0],b[1]);const N=f.W*f.H,pr=new Int32Array(N).fill(-2);pr[s]=-1;const q=[s];let h=0;
  while(h<q.length){const k=q[h++];if(k===g)break;const i=k%f.W,j=(k/f.W)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a_=i+di,b_=j+dj;if(a_<0||b_<0||a_>=f.W||b_>=f.H)continue;const n=b_*f.W+a_;if(!f.fit[n]||pr[n]!==-2)continue;if(di&&dj&&(!f.fit[j*f.W+a_]||!f.fit[b_*f.W+i]))continue;pr[n]=k;q.push(n)}}
  if(pr[g]===-2)throw new Error('selftest 길 없음');const P=[];for(let k=g;k>=0;k=pr[k])P.push([f.cx(k),f.cz(k)]);P.push([a[0],a[1]]);P.reverse();return P};/* 처음 자리부터(붙인 칸까지 잇기) */
 const sp=(f,p)=>{const k_=snap(f,p[0],p[1]);return[f.cx(k_),f.cz(k_)]};/* 걷는 칸 가운데로 */
 const along=(P,v)=>{/* 꺾은선을 v m/s로 틱마다 */const o=[P[0]];let seg=0,u=0;for(;;){let st=v*DT;while(st>0&&seg<P.length-1){const a=P[seg],b=P[seg+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(u+st<L){u+=st;st=0}else{st-=L-u;u=0;seg++}}if(seg>=P.length-1){o.push(P[P.length-1]);return o}const a=P[seg],b=P[seg+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*u/L,a[1]+(b[1]-a[1])*u/L])}};
 // 사람 줄거리 → 틀마다 [id,f,x,y,z,ph]
 const TR=new Map();const put=(id,k,f,x,y,z,ph)=>{if(!TR.has(id))TR.set(id,[]);TR.get(id)[k]=[id,f,x,y,z,ph||'walk']};
 const main=f1.exits.find(e=>e.main),ax=main.dir||[1,0];const inD=[[1,-1].map(s=>[main.p[0]-ax[1]*s*1.2,main.p[1]+ax[0]*s*1.2]).find(p=>f1.fit[f1.kAt(p[0],p[1])])||main.p][0];
 const esc=WD0()['1F'].esc.find(e=>e.E.well.to==='2F'&&e.E.well.up);const E=esc.E,UL=E.well.up;
 const ePt=(lo,lane,d)=>{const e=E.ends[lo],m=esc.m;let a=e[0]-m[0],b=e[1]-m[1];const l=Math.hypot(a,b);a/=l;b/=l;const of=E.lanes[lane].off;return[e[0]+a*d+of[0],e[1]+b*d+of[1]]};
 const y1=f1.y,y2=f2.y;let k=0;
 // A(1): 2 s에 정문에서 들어옴 → 에스컬 오름 차선 앞 → 탐(0.5 m/s, 높이 고르게) → 2F 내림 → 조금 걸음 → 구경
 {let t=Math.round(2/DT);const w=along(route(f1,inD,ePt(UL.lo,UL.lane,1.2)),1.2);for(const p of w)put(1,t++,'1F',p[0],y1,p[1]);
  const a=ePt(UL.lo,UL.lane,1.2),b=ePt(1-UL.lo,UL.lane,1.2),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.5/DT);for(let i=1;i<=n;i++){const u=i/n;const s_=Math.min(1,Math.max(0,(u*L-1.2)/(L-2.4)));put(1,t++,u<1?'1F':'2F',a[0]+(b[0]-a[0])*u,y1+(y2-y1)*s_,a[1]+(b[1]-a[1])*u,'ride')}
  const w2=along(route(f2,b,[b[0]+(b[0]-esc.m[0])*.6,b[1]+(b[1]-esc.m[1])*.6]),1.0);for(const p of w2)put(1,t++,'2F',p[0],y2,p[1]);const last=w2[w2.length-1];for(let i=0;i<200;i++)put(1,t++,'2F',last[0],y2,last[1],'shop');k=Math.max(k,t)}
 // B(2): 처음부터 1F EV 홀 → A.고객 EV 1 카 안 → 10 s 타고 2F → 홀로 나옴
 const evp=WD0()['1F'].ev.find(e=>e.id==='A.고객 EV 1'),evd=f1.P.find(p=>p.id==='A.고객 EV 1').doors[0];const cIn=evp.poly.reduce((a,q)=>[a[0]+q[0]/evp.poly.length,a[1]+q[1]/evp.poly.length],[0,0]);
 const dn=[evd.p[0]+(evd.p[0]-cIn[0])*.0,evd.p[1]];const hall=(()=>{const v=[evd.p[0]-cIn[0],evd.p[1]-cIn[1]],l=Math.hypot(...v);return[evd.p[0]+v[0]/l*2.0,evd.p[1]+v[1]/l*2.0]})();
 {let t=0;const st=sp(f1,[hall[0]+3,hall[1]]);const w=along(route(f1,st,hall),1.0);for(const p of w)put(2,t++,'1F',p[0],y1,p[1]);const w2=along([w[w.length-1],[evd.p[0],evd.p[1]],cIn],.8);for(const p of w2)put(2,t++,'1F',p[0],y1,p[1]);
  const n=Math.round(10/DT);for(let i=1;i<=n;i++)put(2,t++,i<n?'1F':'2F',cIn[0],y1+(y2-y1)*i/n,cIn[1],'ride');const w3=along([cIn,[evd.p[0],evd.p[1]],hall],.8);for(const p of w3)put(2,t++,'2F',p[0],y2,p[1]);for(let i=0;i<100;i++)put(2,t++,'2F',hall[0],y2,hall[1],'shop');k=Math.max(k,t)}
 // C(3): 처음부터 1F 안쪽 → 정문으로 나감 · D(4): 2F 이리저리 걷기
 {let t=0;const st=sp(f1,[inD[0],inD[1]-14]);const w=along(route(f1,st,main.p),1.1);for(const p of w)put(3,t++,'1F',p[0],y1,p[1]);k=Math.max(k,t)}
 const d0=sp(f2,[cIn[0]+10,cIn[1]+14]);const D=along(route(f2,d0,[d0[0]+20,d0[1]+6]),1.0);{let t=0;for(const p of D)put(4,t++,'2F',p[0],y2,p[1]);for(const p of D.slice().reverse())put(4,t++,'2F',p[0],y2,p[1]);k=Math.max(k,t)}
 const NK=k+40;for(const [id,arr] of TR){if(id===3)continue;let l=null;for(let t=0;t<NK;t++){if(arr[t])l=arr[t];else if(l)arr[t]=[id,l[1],l[2],l[3],l[4],'shop']}}/* 나가는 C 말고는 끝까지 그 자리에 서 있음 */
 // 틀 만들기(사람 줄거리 → 틀 목록) + 장부(검사 쪽과 같은 셈: 처음 있는 사람 + 정문으로 들어온 − 나간)
 function frames(TRm,opt){opt=opt||{};const out=[];let inn=0,outn=0;const vis=new Set();
  for(let t=0;t<NK;t++){const L=[];for(const [id,arr] of TRm){const r=arr[t];if(r)L.push(r)}const now=new Set(L.map(r=>r[0]));
   if(t===0)inn=L.length;else{for(const id of now)if(!vis.has(id))inn++;for(const id of vis)if(!now.has(id))outn++}vis.clear();for(const id of now)vis.add(id);
   out.push({t:t*DT,p:L.map(r=>r.slice())});if(t%Math.round(1/DT)===0)out.push({t:t*DT,ledger:{in:inn,out:outn,inside:L.length,hidden:{}}})}
  return out}
 const runRec=(REC)=>{const K=moveChecker(WD0());let lt=0;for(const J of REC){lt=J.t;if(J.ledger)K.ledger(J.t,J.ledger);if(J.p)K.frame(J.t,J.p.map(a=>({id:a[0],f:a[1],x:a[2],y:a[3],z:a[4],ph:a[5]})))}K.end(lt);return K};
 const clone=()=>new Map([...TR].map(([id,a])=>[id,a.map(r=>r&&r.slice())]));
 const ITEMS=pplItems(),rows=[];let fails=0;
 const base=runRec(frames(TR));const bx=ITEMS.filter(([k])=>base.C[k]).map(([k])=>k);const unused=['esc','ev','xfer','ledger'].filter(k=>!base.USE[k]);
 rows.push(['깨끗한 녹화(고장 없음) → 9항목 모두 O, 에스컬·EV·층 넘김·장부 실제로 일어남',!bx.length&&!unused.length,bx.length?'X: '+bx.map(k=>k+' '+base.F1[k]).join(' / '):unused.length?'안 일어남: '+unused.join(','):`O (에스컬 위 틀 ${base.USE.esc} · EV 카 틀 ${base.USE.ev} · 층 넘김 ${base.USE.xfer} · 장부 ${base.USE.ledger}번)`]);
 if(bx.length||unused.length)fails++;
 const A1=TR.get(1),rideK=A1.findIndex(r=>r&&r[5]==='ride'),D4=TR.get(4);
 const F=[
  ['ov','겹침: 2F에 처음부터 서 있는 사람을 D가 걷는 길 위에',M=>{const p=D[Math.floor(D.length/2)];const a=[];for(let t=0;t<NK;t++)a[t]=[50,'2F',p[0]+.2,y2,p[1],'shop'];M.set(50,a)}],
  ['wall','벽 뚫음: 처음부터 1F 벽(막힌 칸) 안에 서 있는 사람',M=>{let p=null;for(let kk=0;kk<f1.raw.length&&!p;kk+=37)if(f1.nav.code[kk]===1&&!WD0()['1F'].walk(f1.cx(kk),f1.cz(kk)))p=[f1.cx(kk),f1.cz(kk)];const a=[];for(let t=0;t<NK;t++)a[t]=[51,'1F',p[0],y1,p[1],'shop'];M.set(51,a)}],
  ['wall','벽 뚫음(틱 사이): D가 한 틀에 벽 건너편 칸으로 0.1 m씩 넘어감',M=>{const d=M.get(4);/* D 걷는 길 옆 막힌 칸 찾기 → 그쪽으로 0.1 m 틀마다 들어가 2 s 머물다 돌아옴(순간이동 없이) */const t0_=60;const p=d[t0_];let dir=null;for(const v of [[1,0],[-1,0],[0,1],[0,-1]]){for(let s_=.25;s_<3;s_+=.05)if(!WD0()['2F'].walk(p[2]+v[0]*s_,p[4]+v[1]*s_)){dir=[v,s_];break}if(dir)break}
   const [v,s0]=dir;const seq=[];for(let s_=0;s_<=s0+.6;s_+=.1)seq.push(s_);const back=seq.slice().reverse();const ins=[...seq,...back].map(s_=>[4,'2F',p[2]+v[0]*s_,y2,p[4]+v[1]*s_,'walk']);d.splice(t0_,0,...ins);d.length=Math.min(d.length,NK)}],
  ['tele','순간이동: D가 한 틀에 3 m 앞으로',M=>{const d=M.get(4);for(let t=80;t<d.length;t++)if(d[t]){const s_=d[t+60]||d[d.length-1];if(t<120&&s_){d[t]=s_.slice();d[t][0]=4}}}],
  ['spawn','바닥에서 생김: 10 s에 2F 한가운데 새 사람',M=>{const a=[];for(let t=200;t<NK;t++)a[t]=[52,'2F',D[0][0]-6,y2,D[0][1],'shop'];M.set(52,a)}],
  ['spawn','바닥에서 사라짐: D가 20 s에 걷다 없어짐',M=>{const d=M.get(4);d.length=400}],
  ['stall','15 s 멈춤: D가 걷는 중(walk)인데 20 s 제자리',M=>{const d=M.get(4);const p=d[100];const ins=[];for(let i=0;i<400;i++)ins.push(p.slice());d.splice(100,0,...ins)}],
  ['esc','에스컬 역주행: A가 오름 차선에서 내려감(높이 거꾸로)',M=>{const a=M.get(1);const seg=[];for(let t=rideK;a[t]&&a[t][5]==='ride';t++)seg.push(t);const ys=seg.map(t=>a[t][3]);const m=Math.floor(seg.length/2);for(let i=0;i<40;i++){const t=seg[m+i];a[t][3]=ys[m]-(ys[m+i]-ys[m])}}],
  ['ev','EV 정원: A.고객 EV 2 카 안에 처음부터 정원 + 2명(몸 겹침 없게)',M=>{const e=WD0()['1F'].ev.find(e=>e.id==='A.고객 EV 2');let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of e.poly){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}let n=0;for(let x=a+.3;x<b-.25&&n<e.cap+2;x+=.52)for(let z=c+.3;z<d-.25&&n<e.cap+2;z+=.52){const arr=[];for(let t=0;t<NK;t++)arr[t]=[60+n,'1F',x,y1,z,'ride'];M.set(60+n,arr);n++}}],
  ['xfer','층 넘을 때 사라짐: B가 EV에서 없어지고 다른 층에 안 나타남',M=>{const b=M.get(2);const i=b.findIndex(r=>r&&r[5]==='ride');b.length=i+20}],
  ['xfer','층 바뀜이 포털 밖: C가 1F 걷다가 그 자리에서 2F로',M=>{const c=M.get(3);const W_=WD0();let t1=c.findIndex((r,t)=>r&&t>20&&!W_['1F'].portal(r[2],r[4])&&!W_['2F'].portal(r[2],r[4]));for(let t=t1;t<c.length;t++)if(c[t])c[t][1]='2F'}],
  ['ledger','장부: 엔진 장부 \'들어옴\'이 1 많음(10 s부터)',null,R=>{for(const J of R)if(J.ledger&&J.t>=10)J.ledger.in++}],
  ['ledger','장부: 엔진 \'안\'이 맞게 1 적고 나감이 1 많음(합은 맞음 — 보이는 사람 수와 어긋남)',null,R=>{for(const J of R)if(J.ledger&&J.t>=10){J.ledger.inside--;J.ledger.out++}}]];
 for(const [want,nm,mod,recMod] of F){const M=clone();if(mod)mod(M);const R_=frames(M);if(recMod)recMod(R_);const K=runRec(R_);const got=ITEMS.filter(([k])=>K.C[k]).map(([k])=>k);const ok=got.includes(want);if(!ok)fails++;
  rows.push([`고장 ${nm} → ${want} 잡음`,ok,(ok?'잡음':'못 잡음')+(got.length?` · X 항목 ${got.join(',')}`:' · X 없음')+(K.F1[want]?` · ${K.F1[want]}`:'')])}
 // ⑴·⑵ 고장: 따로 프로세스로(B5~2F 7층) 엔진 포털 표·층 자료를 일부러 망가뜨려 돌림
 const cp=require('child_process');const FL7=['B5','B4','B3','B2','B1','1F','2F'];const PF=[[null,'고장 없음 → ⑴·⑵ 모두 O',null],['reach','2F 포털·1F 에스컬 다 뗌 → ⑵ 도달 X','손님 걷는 곳'],['ghost','엔진 1F 표에 없는 계단 넣음 → 유령 X','유령'],['miss','엔진 1F 표에서 계단 하나 뺌 → 빠짐 X','빠짐'],['spot','엔진 1F 손님 EV 입을 벽 안으로 → 입 자리 X','입 자리'],['link','엔진 에스컬 오름 선을 거꾸로 → 층 사이 선 X','층 사이 선']];
 for(const [fl,nm,want] of PF){let o='';try{o=cp.execFileSync(process.execPath,[__filename,'--ppl',...FL7,'--root',R,...(fl?['--fault',fl]:[]),'--nomove'],{encoding:'utf8',stdio:['ignore','pipe','pipe']})}catch(e){o=String(e.stdout||'')}
  const L=o.split('\n').filter(l=>/\[⑴|\[⑵/.test(l));const xs=L.filter(l=>/^\s+X /.test(l));let ok,d;
  /* 항목별 숫자(⑴ = ': n', ⑵ = '못 가는 곳 n ㎡') — 엔진이 지금 가진 X(예: 못 쓰는 에스컬)는 기준으로 두고 고장 넣은 판에서 늘었는지로 셈 */
  const num=l=>{let m=/자리 (\d+) · 구분 (\d+)/.exec(l);if(m)return +m[1]+ +m[2];m=/못 가는 곳 ([\d.]+) ㎡/.exec(l)||/: (\d+)/.exec(l)||/어긋남 (\d+)/.exec(l);return m?+m[1]:0};const cnt=Lx=>Object.fromEntries(Lx.map(l=>[l.replace(/^\s+[OX…] /,'').split(':')[0],/^\s+X /.test(l)?num(l):0]));
  if(!want){PF.base=cnt(L);ok=L.length>=5;d=(xs.length?'엔진 지금 X(기준으로 둠): '+xs.map(l=>l.trim().slice(0,90)).join(' / '):'⑴ 4·⑵ 1 모두 O')}
  else{const c=cnt(L),b=PF.base||{};const up=Object.keys(c).filter(k=>c[k]>(b[k]||0));const hit=up.find(k=>k.includes(want));ok=!!hit;d=(hit?'잡음 · ':'못 잡음 · ')+'늘어난 항목: '+(up.map(k=>k.replace(/^\[[^\]]*\] /,'').slice(0,40)+` ${b[k]||0}→${c[k]}`).join(' / ')||'없음')}
  if(!ok)fails++;rows.push([`${fl?'고장 ':''}${nm}`,ok,d])}
 // 층 전환·폐점 고장: 엔진이 뽑은 진짜 녹화(--rec, --close 분)를 일부러 망가뜨림 — 고장 안 넣은 판보다 그 항목 X가 늘어야 '잡음'
 let NB=0;if(RECF){const ci=args.indexOf('--close'),CL=ci>=0?+args[ci+1]*60:null;const LN=fs.readFileSync(RECF.split(',')[0],'utf8').split('\n').filter(l=>l.trim()).map(l=>JSON.parse(l));const WDx=pplWorld(FL);
  const run=(L)=>{const K=moveChecker(WDx,{close:CL});let lt=0;for(const J of L){lt=J.t;if(J.show||J.hide)K.events(J.t,J.show,J.hide);if(J.ledger)K.ledger(J.t,J.ledger);if(J.p)K.frame(J.t,J.p.map(a=>({id:a[0],f:a[1],x:a[2],y:a[3],z:a[4],ph:a[5]})))}K.end(lt);return K};
  const cp_=()=>JSON.parse(JSON.stringify(LN));const B0=run(LN);const bxs=ITEMS.filter(([k])=>B0.C[k]).map(([k])=>k+' '+B0.C[k]);
  rows.push([`진짜 녹화 ${path.basename(RECF.split(',')[0])}(고장 없음) — 기준`,true,`X ${bxs.join(', ')||'없음'} · 층 전환 ${B0.swN}번 · 나타남 ${B0.USE.sw}명${CL!=null?` · 폐점 뒤 0명 ${B0.emptyAt!=null?((B0.emptyAt-CL)/60).toFixed(1)+'분':'안 됨'}`:''}`]);
  const big=L=>L.findIndex(J=>J.show&&J.show.length>=3&&J.hide&&J.hide.length>=3);/* 층 전환 줄 */
  const frAt=(L,i)=>{for(let j=i+1;j<L.length;j++)if(L[j].p)return j;return -1};
  const wallPt=(f)=>{const F_=FL[f],W_=WDx[f];for(let k=0;k<F_.raw.length;k+=13)if(F_.nav.code[k]===1&&!W_.walk(F_.cx(k),F_.cz(k)))return[F_.cx(k),F_.cz(k)]};
  const BF=[
   ['sw','층 전환으로 나타난 사람을 벽 안에',L=>{const i=big(L),j=frAt(L,i),id=L[i].show[0][0];const q=L[j].p.find(a=>a[0]===id);const w=wallPt(q[1]);q[2]=w[0];q[4]=w[1]}],
   ['sw','층 전환으로 나타난 사람을 다른 사람 위에(0.2 m)',L=>{const i=big(L),j=frAt(L,i),id=L[i].show[0][0];const q=L[j].p.find(a=>a[0]===id),o=L[j].p.find(a=>a[0]!==id&&a[1]===q[1]);q[2]=o[2]+.2;q[4]=o[4];q[3]=o[3]}],
   ['sw','층 전환 다음 틀에 3 m 순간이동',L=>{const i=big(L),j=frAt(L,i),k=frAt(L,j),id=L[i].show[0][0];const q=L[k].p.find(a=>a[0]===id);q[2]+=3}],
   ['spawn','show 줄에서 한 명 뺌(층 전환 아닌데 나타남)',L=>{const i=big(L);L[i].show.shift()}],
   ['spawn','hide 줄에서 한 명 뺌(층 전환 아닌데 사라짐)',L=>{const i=big(L);const j0=(()=>{for(let j=i-1;j>=0;j--)if(L[j].p)return j})();const W_=WDx;const h=L[i].hide.findIndex(([id])=>{const q=L[j0].p.find(a=>a[0]===id);return q&&!W_[q[1]].portal(q[2],q[4])&&!W_[q[1]].sinks.some(s_=>Math.hypot(s_.x-q[2],s_.z-q[4])<s_.r)});L[i].hide.splice(h,1)}],
   ['ledger','장부 들어옴 +1(30 s부터)',L=>{for(const J of L)if(J.ledger&&J.t>=30)J.ledger.in++}],
   ['ledger','장부 숫자 층 사람 수를 20 크게(안·들어옴도 같이 — 합은 맞음), 그 층 전환 때 나타난 수와 어긋남',L=>{const i=big(L);const f=L[i].show[0][1];for(const J of L)if(J.ledger&&J.t<L[i].t&&J.t>L[i].t-30&&J.ledger.hidden[f]!=null){J.ledger.hidden[f]+=20;J.ledger.inside+=20;J.ledger.in+=20}}],
   ['crowd','걷는 사람 둘레에 8명을 0.55 m 간격으로 2 s(겹침 없이)',L=>{const i=L.findIndex(J=>J.p&&J.t>40&&J.p.some(a=>a[5]==='walk'));const q=L[i].p.find(a=>a[5]==='walk');let n=0;for(let j=i;j<L.length&&L[j].t<L[i].t+2;j++)if(L[j].p){n=0;for(const [dx,dz] of [[.55,0],[-.55,0],[0,.55],[0,-.55],[.55,.55],[-.55,.55],[.55,-.55],[-.55,-.55]])L[j].p.push([900+n++,q[1],q[2]+dx,q[3],q[4]+dz,'walk'])}}],
   ['close','폐점 1분 뒤에서 녹화를 끊음(0명 못 봄)',L=>{const k=L.findIndex(J=>J.t>CL+60);L.length=k}],
   ['close','폐점 뒤 새 손님(장부 들어옴·안 +1)',L=>{for(const J of L)if(J.ledger&&J.t>CL+10){J.ledger.in++;J.ledger.inside++}}],
   ['close','폐점 31분 뒤 한 명이 남아 보임',L=>{const lt=L[L.length-1].t;const j=L.map(J=>!!J.p).lastIndexOf(true);const f=L[j].p.length?L[j].p[0][1]:'1F';const w=WDx[f],F_=FL[f];let pt=null;for(let k=0;k<F_.fit.length&&!pt;k+=7)if(F_.fit[k])pt=[F_.cx(k),F_.cz(k)];for(let t=Math.max(lt,CL+1800)+.1,c=0;c<20;c++,t+=.1)L.push({t:+t.toFixed(2),p:[[950,f,pt[0],w.y,pt[1],'shop']]})}]];
  for(const [want,nm,mod] of BF){if(want==='close'&&CL==null){rows.push([`고장 ${nm}`,false,'--close 분 없음']);fails++;continue}const L=cp_();mod(L);const K=run(L);const ok=K.C[want]>B0.C[want]||(want==='close'&&!!K.closeUnk&&!B0.closeUnk);/* 녹화가 0명 전에 끊기면 '확인 못 함'으로 잡힘 */if(!ok)fails++;NB++;
   rows.push([`고장(진짜 녹화) ${nm} → ${want} 잡음`,ok,(ok?'잡음':'못 잡음')+(K.closeUnk&&want==='close'?' · 확인 못 함: '+K.closeUnk:'')+` · X 늘어난 항목 ${ITEMS.filter(([k])=>K.C[k]>B0.C[k]).map(([k])=>k).join(',')||'없음'}${K.F1[want]&&ok?' · '+K.F1[want]:''}`])}}
 console.log(`== 사람 검사기 자체 시험(--selftest): ${fails?'실패':'통과'}  (1F·2F 녹화 ${NK}틀 × ${DT} s · 고장 ${F.length+PF.length-1+NB}가지(움직임 ${F.length} · 포털·도달 ${PF.length-1} · 층 전환·폐점 ${NB}) · ${((Date.now()-t0)/1000).toFixed(1)} s)`);
 for(const [a,ok,d] of rows)console.log(`  ${ok?'O':'X'} ${a}: ${d}`);
 const RO=args.indexOf('--recout')>=0?args[args.indexOf('--recout')+1]:null;if(RO){const R0=frames(TR);fs.writeFileSync(RO,R0.map(J=>JSON.stringify(J)).join('\n')+'\n');console.log('  깨끗한 녹화 씀:',RO)}
 process.exit(fails?1:0)}
