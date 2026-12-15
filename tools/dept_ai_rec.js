// 차 녹화 파일(14차 회의 안 1 단계 3 · S4) — 2026-12-15 본계정. 엔진(dept_ai_car.js + 문 엔진)을 돌려 차 움직임을 CSV로 남기고, 다시 읽어 재생한 위치가 엔진과 맞는지 잼.
//  node tools/dept_ai_rec.js [층=B5] [--seed 1] [--min 3] [--hz 20(= 엔진 틱, 10 Hz는 굽은 길에서 0.017 m 벌어져 기준 넘음)] [--cars 20] [--people 100] [--out docs/dept/ai/rec/B5_s1.csv] [--root <엔진 폴더>]
//  CSV 칸: id,t,x,y,z,yaw,speed,steer,phase,kind,color — id = 차 번호(같은 번호가 나갔다 다시 쓰일 수 있음: 줄 사이 시간이 1.5/hz 넘게 벌면 따로 된 차),
//   t 초 · x,y,z 차 가운데(층 안 좌표, y = 층 바닥에서 높이) · yaw = 어댑터 setPose 값(+z = 0) · speed = 부호 있는 m/s(뒤로 −) · steer = 앞바퀴 각(rad)
//   phase 1 들어옴 · 2 세움 · 3 나감 · kind = car_models.js 차종 번호 · color = 색 번호(adSpec.col). 맨 위 '#' 줄 = 엔진 판(sha1)·설정.
//  재생 검사: 파일을 다시 읽어 DEPT_AI_CAR.replay로 모든 엔진 틱(녹화 안 한 틱 포함) 위치를 다시 만들고 엔진 값과 비교 — 가장 큰 차 ≤ 0.01 m여야 통과(끝 코드 0).
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');global.window=global;
const A=process.argv.slice(2);const arg=(k,d)=>{const i=A.indexOf(k);if(i<0)return d;const v=A[i+1];A.splice(i,2);return v};
const R=path.resolve(arg('--root',path.join(__dirname,'..'))),SEED=+arg('--seed',1),MIN=+arg('--min',3),HZ=+arg('--hz',20),NC=+arg('--cars',20),NP=+arg('--people',100);
const n=A[0]||'B5';const OUT=path.resolve(arg('--out',path.join(R,'docs/dept/ai/rec',`${n}_s${SEED}.csv`)));
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const AI=require(R+'/dept_ai_core.js');const CAR=require(R+'/dept_ai_car.js');
eval(fs.readFileSync(R+'/dept/'+n+'.js','utf8'));const F=DEPT_FLOORS[n];const nav=DB.build(T,F,{navOnly:false}).nav;const S=AI.spec(nav,F);
const E=CAR.create(S,{seed:SEED,cap:NC});if(!E){console.log(n,'차 자료 없음');process.exit(1)}
const D=AI.create(S,{seed:SEED,cap:NP,cancelP:.05,ext:E.extForDoors,onDone:E.onDoorDone});E.setDoors(D);
const sha=f=>crypto.createHash('sha1').update(fs.readFileSync(R+'/'+f)).digest('hex').slice(0,10);
// 기록 어댑터: 틀마다 차 자세·운전 값
const cur=new Map();const ad={attach(){},setDoor(){},setWalk(){},dispose(){},setPose(id,x,y,z,yaw){cur.set(id,[x,y,z,yaw,0,0])},setDrive(id,v,st){const c=cur.get(id);if(c){c[4]=v;c[5]=st}},flush(){}};
const nul={attach(){},setDoor(){},setPose(){},setWalk(){},setDrive(){},flush(){},dispose(){}};
const TK=AI.TICK,N=Math.round(MIN*60/TK),EVERY=Math.max(1,Math.round(1/(HZ*TK)));const f6=v=>+v.toFixed(4);
const lines=[`# 엔진 dept_ai_car.js ${sha('dept_ai_car.js')} · dept_ai_core.js ${sha('dept_ai_core.js')} · 층 ${n} · 시드 ${SEED} · 차 ${NC} · 문 사람 ${NP} · ${MIN}분 · ${HZ} Hz · 틱 ${TK} s`,'id,t,x,y,z,yaw,speed,steer,phase,kind,color'];
const live=[];/* 모든 틱 [t, Map] — 재생 검사용 */
for(let k=1;k<=N;k++){E.tick(TK);D.tick(TK);D.flush(nul);cur.clear();E.flush(ad,nul);const t=+(k*TK).toFixed(4);const snap=new Map();
 for(const [id,c] of cur){snap.set(id,c.slice());if(k%EVERY===0)lines.push([id,t,f6(c[0]),f6(c[1]),f6(c[2]),f6(c[3]),f6(c[4]),f6(c[5]),E.C.ph[id],E.adSpec.ty[id],E.adSpec.col[id]].join(','))}live.push([t,snap])}
fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,lines.join('\n')+'\n');
// 재생 검사: 파일만 읽어 모든 틱 다시 만듦
const RP=CAR.replay(fs.readFileSync(OUT,'utf8'));let maxE=0,cnt=0,miss=0,ghost=0,worst=null;const got=new Map();const rad={setPose(id,x,y,z){got.set(id,[x,y,z])},setDrive(){},flush(){}};
for(const [t,snap] of live){if(t<RP.t0||t>RP.t1)continue;got.clear();RP.at(t,rad);
 for(const [id,c] of snap){const g=got.get(id);if(!g){miss++;continue}const e=Math.hypot(g[0]-c[0],g[1]-c[1],g[2]-c[2]);cnt++;if(e>maxE){maxE=e;worst=`차 ${id} ${t} s`}}
 for(const id of got.keys())if(!snap.has(id))ghost++}
const ok=maxE<=.01&&miss===0&&ghost===0;const kb=(fs.statSync(OUT).size/1024).toFixed(0);
console.log(`== 녹화 ${path.relative(process.cwd(),OUT)}: 줄 ${lines.length-2} · ${kb} KB · 차 최대 ${E.stat.maxCars}대 · 재생 검사 ${ok?'통과':'실패'} — 위치 차 최대 ${maxE.toFixed(4)} m(${worst||'-'}) · 비교 ${cnt} · 빠짐 ${miss} · 유령 ${ghost}`);
process.exit(ok?0:1);
