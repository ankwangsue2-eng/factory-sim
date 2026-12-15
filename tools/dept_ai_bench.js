// 차 엔진 시간(tools/dept_ai_bench.js, 14차 안 1 단계 2 '엔진 ≤ 2 ms(폰)'): node tools/dept_ai_bench.js <저장소> [시드 1] [분 30] — B5 차 20·문 사람 100, 틱마다 E.tick+D.tick+flush(빈 어댑터) ms. 앞 10% 뺌. 폰 ≈ PC × 4(회의 결론)
global.window=global;const R=process.argv[2],seed=+(process.argv[3]||1),MIN=+(process.argv[4]||30);const fs=require('fs');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const AI=require(R+'/dept_ai_core.js');const CAR=require(R+'/dept_ai_car.js');
eval(fs.readFileSync(R+'/dept/B5.js','utf8'));const F=DEPT_FLOORS.B5;const nav=DB.build(T,F,{navOnly:false}).nav;const S=AI.spec(nav,F);
const E=CAR.create(S,{seed,cap:20});const D=AI.create(S,{seed,cap:100,cancelP:.05,ext:E.extForDoors,onDone:E.onDoorDone});E.setDoors(D);
const nul={attach(){},setDoor(){},setPose(){},setWalk(){},setDrive(){},flush(){},dispose(){}};
const TK=AI.TICK,N=Math.round(MIN*60/TK);const ms=new Float64Array(N);const {performance}=require('perf_hooks');
for(let k=0;k<N;k++){const t0=performance.now();E.tick(TK);D.tick(TK);D.flush(nul);E.flush(nul,nul);ms[k]=performance.now()-t0}
const a=Array.from(ms.slice(Math.round(N*.1))).sort((x,y)=>x-y);const q=p=>a[Math.min(a.length-1,Math.floor(a.length*p))];
const mean=a.reduce((x,y)=>x+y,0)/a.length;console.log(JSON.stringify({seed,tick:TK,ticks:a.length,mean:+mean.toFixed(3),p50:+q(.5).toFixed(3),p99:+q(.99).toFixed(3),max:+a[a.length-1].toFixed(3),over5:a.filter(x=>x>5).length,over16:a.filter(x=>x>16).length,maxCars:E.stat.maxCars,replan:E.stat.replan,detour:E.stat.detour,outFail:E.stat.outFail}))
