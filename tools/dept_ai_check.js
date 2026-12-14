// AI 움직임 헤드리스 검사(tools/dept_ai_check.js) — 2026-12-14 소장님계정. node tools/dept_ai_check.js [층=B5] [--seeds 20] [--min 30]
// 엔진 속 상태(깃발)를 믿지 않고, 7메서드 어댑터로 '그림에 넘어온 값'(문짝 열림 u·사람 자리)만 받아 따로 셈:
//  ① 두 문 동시 열림 0 ② 전실 정원(1명) 초과 0 ③ 문짝-몸 겹침 0 ④ 몸끼리 겹침 0 ⑤ 몸이 걷는 칸 밖 0
//  ⑥ 전실 머문 시간 ≤ 10 s(무방해 1인) ⑦ 막힘 없이 퇴실: 마지막 3분 새 도착 멈춘 뒤 전부 나감(줄 0·사람 0) ⑧ 두 방향 다 통과
// 실패하면 처음 실패한 틱(시드·초·문)을 찍고 끝 코드 1.
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const AI=require(R+'/dept_ai_core.js');
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const NS=+(opt('--seeds')||20),MIN=+(opt('--min')||30);const n=args[0]||'B5';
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
