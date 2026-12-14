// 사람 100명 평지 자체 점검(14차 안 1 단계 ⑤) — node tools/dept_ai_people_check.js [--seeds 5] [--min 5] [--floor 3F] [--n 100] [--only corr|floor]
// 엔진 깃발을 믿지 않고 7메서드 어댑터(기록기)로 받은 자리만으로 셈:
//  ① 몸끼리 겹침 0(가운데 거리 < 0.5 m) ② 걷는 칸 밖 0 ③ 순간이동 0(틱당 1.6 m/s × 0.05 s 넘게) ④ 15 s 멈춤 0(목표 못 가고 15 s 동안 0.5 m도 못 감 — 독립 셈)
//  ⑤ 엔진 시간(틱 평균·최대 ms) ⑥ 흐름장 캐시(맞음·새로·밀어냄) ⑦ Zero-GC(틱 안 힙 증가 — --expose-gc일 때)
// 장면 A '복도': 1.8 m × 40 m 복도 양 끝 방(10×10 m), 양방향 25명씩 = 50명이 계속 오감(도착하면 반대 방으로).
// 장면 B '층': 실제 층(dept_build nav → dept_ai_portal.floor) 손님 칸에 100명, 목표 = 길 마디(문·포털 입·출입구) 아무 곳, 도착하면 새 목표.
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const RULES=(()=>{const i=args.indexOf('--rules');if(i<0)return undefined;const v=+args[i+1];args.splice(i,2);return v})();const LOPN=(()=>{const i=args.indexOf('--lopn');if(i<0)return undefined;const v=+args[i+1];args.splice(i,2);return v})();const ONCE=args.includes('--once')?(args.splice(args.indexOf('--once'),1),true):false;const TRC=(()=>{const i=args.indexOf('--trace');if(i<0)return null;const v=args[i+1].split(',').map(Number);args.splice(i,2);return v})();/* id,t0,t1 */const HARD=args.includes('--hard')?(args.splice(args.indexOf('--hard'),1),true):false;/* 검사기(wt-ai14chk --ppl)와 같은 센 장면: 한꺼번에 50명·도착 즉시 되돌아감·목표 방 전체 */const DUMP=args.includes('--dump')?(args.splice(args.indexOf('--dump'),1),true):false;const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const NSEED=+(opt('--seeds')||5),MIN=+(opt('--min')||5),FLN0=opt('--floor')||'3F',NP=+(opt('--n')||100),ONLY=opt('--only');
const PE=require(R+'/dept_ai_people.js');
const TK=PE.TICK,VMAX=1.6;
function erode(W,H,raw){const e=new Uint8Array(W*H);for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(!raw[k])continue;let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!raw[k+b*W+a]){ok=0;break}e[k]=ok}return e}
function corridor(){const cs=.25,Wm=62,Hm=12,W=Wm/cs,H=Hm/cs,raw=new Uint8Array(W*H);const put=(x0,z0,x1,z1)=>{for(let j=Math.round(z0/cs);j<Math.round(z1/cs);j++)for(let i=Math.round(x0/cs);i<Math.round(x1/cs);i++)raw[j*W+i]=1};
 put(1,1,11,11);put(51,1,61,11);put(11,5.1,51,6.9);/* 복도 폭 1.8 m */return{W,H,cs,x0:0,z0:0,cust:erode(W,H,raw),n:'복도'}}
function recorder(cap){const P=new Float32Array(cap*3);const seen=new Uint8Array(cap);let dup=0;return{P,seen,get dup(){return dup},setPose(id,x,y,z){if(seen[id])dup++;seen[id]=1;P[id*3]=x;P[id*3+1]=z;P[id*3+2]=1},setWalk(){},setDoor(){},setDrive(){},flush(){seen.fill(0)},attach(){},dispose(){}}}
function dump(fl,E,id){const A=E.A,X0=A.x[id]-7,Z0=A.z[id]-5;const g=[];for(let z=Z0;z<Z0+10;z+=.25){let row=[];for(let x=X0;x<X0+14;x+=.25){const i=Math.floor((x-fl.x0)/fl.cs),j=Math.floor((z-fl.z0)/fl.cs);row.push(i>=0&&j>=0&&i<fl.W&&j<fl.H&&fl.cust[j*fl.W+i]?'.':'#')}g.push(row)}
 for(let i=0;i<E.cap;i++){if(!A.alive[i])continue;const c=Math.floor((A.x[i]-X0)/.25),r=Math.floor((A.z[i]-Z0)/.25);if(r<0||c<0||r>=g.length||c>=g[0].length)continue;const dx=A.gx[i]-A.x[i],dz=A.gz[i]-A.z[i];g[r][c]=i===id?'@':A.arrived[i]?'A':A.yt[i]>0?'Y':Math.abs(dx)>Math.abs(dz)?(dx>0?'>':'<'):(dz>0?'v':'^')}
 console.log(`-- 멈춤 사람 ${id} @${A.x[id].toFixed(2)},${A.z[id].toFixed(2)} 목표 ${A.gx[id].toFixed(2)},${A.gz[id].toFixed(2)} (위 = −z, 칸 0.25 m)\n`+g.map(r=>r.join('')).join('\n'))}
function run(fl,sc,seed){let S=seed*7919+13;const rnd=()=>(S=(S*1103515245+12345)%2147483648)/2147483648;
 const pickIn=(x0,z0,x1,z1)=>{for(let t=0;t<200;t++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);const i=Math.floor((x-fl.x0)/fl.cs),j=Math.floor((z-fl.z0)/fl.cs);if(i>=0&&j>=0&&i<fl.W&&j<fl.H&&fl.cust[j*fl.W+i])return[x,z]}return null};
 let E;const side=new Uint8Array(NP);
 const goalFor=i=>{if(sc==='corr'){const g=side[i]?(HARD?pickIn(2,2,10,10):pickIn(2,2,8.5,10)):(HARD?pickIn(52,2,60,10):pickIn(53.5,2,60,10));/* 머무는 자리는 복도 입구에서 2 m 넘게(문 앞에 서서 구경하지 않음) */side[i]^=1;return g}const nd=fl.nodes[Math.floor(rnd()*fl.nodes.length)];return[nd.x,nd.z]};
 const wake=new Float32Array(NP).fill(-1);let tNow=0;/* 도착하면 2~6 s 머문 뒤(구경) 새 목표 */
 E=PE.create(fl,{cap:NP,seed,rules:RULES,lopn:LOPN,nyp:+process.env.NYP||undefined,onArrive:i=>{if(ONCE&&sc==='corr')return;if(HARD){const g=goalFor(i);if(g)E.setGoal(i,g[0],g[1])}else wake[i]=tNow+2+rnd()*4}});
 // 사람 넣기
 const n=sc==='corr'?50:NP;let tries=0,added=0;const gap=HARD?0:sc==='corr'?.6:.25;/* 처음 넣기도 시간 두고(복도: 0.6 s마다 양쪽 번갈아 = 15 s에 50명, 층: 0.25 s마다) */
 const addOne=k=>{for(let q=0;q<60;q++){let p,g;if(sc==='corr'){const w=k%2===0;p=w?pickIn(1.5,1.5,10.5,10.5):pickIn(51.5,1.5,60.5,10.5);side[k]=w?0:1;g=goalFor(k)}
  else{const c=fl.cells[Math.floor(rnd()*fl.cells.length)];p=[fl.cx(c),fl.cz(c)];g=goalFor(k)}if(p&&g&&E.add(p[0],p[1],g[0],g[1])>=0)return true}return false};
 const cap=E.cap,rec=recorder(cap),gbest=new Float32Array(cap).fill(1e9),gT=new Float32Array(cap),gid=new Int32Array(cap).fill(-1),last=new Float32Array(cap*2).fill(NaN),anc=new Float32Array(cap*2),ancT=new Float32Array(cap);
 const MSL=new Float32Array(Math.ceil(MIN*60/TK)+10);let overlap=0,minD=9,off=0,tele=0,stall=0,spin=0,maxStill=0,ticks=0,msSum=0,msMax=0,first=null,arr0=E.stat.arrivals;const T=MIN*60;
 const gc=typeof global.gc==='function';let heap0=0,heapMax=0;
 for(let t=0;t<T;t+=TK){tNow=t;while(added<n&&t>=added*gap){addOne(added);added++;if(gap>0)break}
  for(let i=0;i<NP;i++)if(wake[i]>=0&&t>=wake[i]){wake[i]=-1;const g=goalFor(i);E.setGoal(i,g[0],g[1])}if(gc&&ticks===200){global.gc();heap0=process.memoryUsage().heapUsed}
  const t0=process.hrtime.bigint();E.tick(TK);E.flush(rec);const ms=Number(process.hrtime.bigint()-t0)/1e6;rec.flush();MSL[ticks]=ms;msSum+=ms;if(ms>msMax&&ticks>20)msMax=ms;ticks++;
  if(gc&&ticks>200){const h=process.memoryUsage().heapUsed-heap0;if(h>heapMax)heapMax=h}
  const A=E.A;if(TRC&&t>=TRC[1]&&t<=TRC[2]&&Math.round(t*20)%5===0){const i=TRC[0];console.log(`${t.toFixed(2)} @${A.x[i].toFixed(2)},${A.z[i].toFixed(2)} v${A.v[i].toFixed(2)} md${A.md[i]} →${A.tx[i].toFixed(2)},${A.tz[i].toFixed(2)} yt${A.yt[i].toFixed(1)} bk${A.bk[i]} g${A.gx[i].toFixed(1)},${A.gz[i].toFixed(1)}`)}
  for(let i=0;i<cap;i++){if(!A.alive[i])continue;const x=rec.P[i*3],z=rec.P[i*3+1];
   if(!E.fOK(x,z)){off++;first=first||`t=${t.toFixed(1)} ${i} 걷는 칸 밖 ${x.toFixed(2)},${z.toFixed(2)}`}
   if(!isNaN(last[i*2])){const d=Math.hypot(x-last[i*2],z-last[i*2+1]);if(d>VMAX*TK+1e-4){tele++;first=first||`t=${t.toFixed(1)} ${i} 순간이동 ${d.toFixed(3)}`}}
   last[i*2]=x;last[i*2+1]=z;
   if(A.arrived[i]||t<.01||Math.hypot(x-anc[i*2],z-anc[i*2+1])>.5){anc[i*2]=x;anc[i*2+1]=z;ancT[i]=t}else{const s=t-ancT[i];if(s>maxStill)maxStill=s;if(s>15&&s-TK<=15){stall++;if(DUMP&&!first)dump(fl,E,i);first=first||`t=${t.toFixed(1)} ${i} 15 s 멈춤 @${x.toFixed(2)},${z.toFixed(2)} 목표 ${A.gx[i].toFixed(1)},${A.gz[i].toFixed(1)}`}}
   /* 헛돎: 같은 목표로 45 s 동안 목표까지 곧은 거리 1 m도 못 줄임 */{const gk=Math.round(A.gx[i]*100)*100003+Math.round(A.gz[i]*100);const dg=Math.hypot(A.gx[i]-x,A.gz[i]-z);if(gid[i]!==gk||A.arrived[i]){gid[i]=gk;gbest[i]=dg;gT[i]=t}else if(dg<gbest[i]-1){gbest[i]=dg;gT[i]=t}else if(t-gT[i]>45&&t-TK-gT[i]<=45){spin++;if(DUMP&&!first)dump(fl,E,i);first=first||`t=${t.toFixed(1)} ${i} 45 s 헛돎 @${x.toFixed(2)},${z.toFixed(2)}`}}
   for(let j=i+1;j<cap;j++){if(!A.alive[j])continue;const d=Math.hypot(x-rec.P[j*3],z-rec.P[j*3+1]);if(d<minD)minD=d;if(d<2*PE.BODY_R-1e-4){overlap++;first=first||`t=${t.toFixed(1)} 겹침 ${i}·${j} ${d.toFixed(3)}`}}}}
 const ms99=(()=>{const a=Array.from(MSL.subarray(20,ticks)).sort((p,q)=>p-q);return a[Math.floor(a.length*.99)]||0})();const over2=(()=>{let c=0;for(let k=20;k<ticks;k++)if(MSL[k]>2)c++;return c/(ticks-20)})();
 return{ms99,over2,n:E.count(),overlap,minD,off,tele,stall,spin,maxStill,arr:E.stat.arrivals-arr0,ms:msSum/ticks,msMax,st:E.stat,dup:rec.dup,heapMax,gc,first}}
function floorScene(){global.window=global;const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const PT=require(R+'/dept_ai_portal.js');try{require(R+'/dept_b1back.js')}catch(e){}
 eval(fs.readFileSync(path.join(R,'dept',FLN+'.js'),'utf8'));const F=DEPT_FLOORS[FLN];const nav=DB.build(T,F,{navOnly:true}).nav;const fl=PT.floor(nav,F);
 let big=0;for(let c=1;c<fl.LC.sz.length;c++)if(fl.LC.sz[c]>fl.LC.sz[big])big=c;fl.cells=[];for(let k=0;k<fl.LC.id.length;k++)if(fl.LC.id[k]===big)fl.cells.push(k);fl.nodes=fl.nodes.filter(q=>q.c===big);return fl}
let bad=0;const out=[];
let FLN=FLN0;const SCN=['corr'].concat(FLN0.split(',').map(f=>'floor:'+f));
for(const sc0 of SCN){const sc=sc0.startsWith('floor')?'floor':'corr';if(ONLY&&ONLY!==sc)continue;if(sc==='floor')FLN=sc0.slice(6);const fl=sc==='corr'?corridor():floorScene();
 for(let s=1;s<=NSEED;s++){const r=run(fl,sc,s);const ok=!r.overlap&&!r.off&&!r.tele&&!r.stall&&!r.spin&&!r.dup;if(!ok)bad++;
  out.push(`${sc==='corr'?'복도 1.8 m':FLN} 시드 ${s}: ${r.n}명 ${MIN}분 · 겹침 ${r.overlap}(가장 가까움 ${r.minD.toFixed(3)} m) · 칸 밖 ${r.off} · 순간이동 ${r.tele} · 15 s 멈춤 ${r.stall}(가장 오래 ${r.maxStill.toFixed(1)} s) · 45 s 헛돎 ${r.spin} · 비켜 주기 ${r.st.yields} · 도착 ${r.arr} · 틱 평균 ${r.ms.toFixed(3)} ms·99% ${r.ms99.toFixed(2)} ms·최대 ${r.msMax.toFixed(2)} ms(2 ms 넘는 틱 ${(r.over2*100).toFixed(2)} %) · 흐름장 씀 ${r.st.hits} 만듦 ${r.st.builds} 바꿈 ${r.st.evicts} · A* ${r.st.astar} 몫 기다림 ${r.st.planWait}`+(r.gc?` · 힙 증가 ${(r.heapMax/1024).toFixed(0)} KB`:'')+(ok?' O':' X '+r.first))
  console.log(out[out.length-1])}}
console.log(bad?`불합격 ${bad}`:'합격');process.exit(bad?1:0);
