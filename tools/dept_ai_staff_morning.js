// 직원 W3 아침 출근 검사(tools/dept_ai_staff_morning.js) — 2026-12-15 본계정(dept:ai, 16차 안 A).
// node tools/dept_ai_staff_morning.js <W0 json> [--seed 1] [--until 시(기본 10.6)] [--rec 녹화.jsonl]
// 같은 사람 엔진(dept_ai_bldg.js) 직원 모드로 05:10 ~ 10:35: W1 명단·근무표 그대로 출근(걸어서), 밤 근무 퇴근(방재는 낮 방재가 자리에 온 뒤).
// 합격: 갑자기 생김 0 · 옷은 탈의실 안에서만 바뀜 · 걷는 직원 동시 ≤ 20 · 15 s 멈춤 0 · 방재실 빈 시간 0 · 10:30 오픈조 다 자리 · 겹침·벽·순간이동 0 · 장부 매 분 맞음
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const SEED=+(opt('--seed')||1),UNTIL=+(opt('--until')||10.6),REC=opt('--rec');const W0=JSON.parse(fs.readFileSync(args[0],'utf8'));
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');try{require(R+'/dept_b1back.js')}catch(e){}
const PT=require(R+'/dept_ai_portal.js');const PE=require(R+'/dept_ai_people.js');global.DEPT_AI_PEOPLE=PE;global.DEPT_AI_PORTAL=PT;const BL=require(R+'/dept_ai_bldg.js');const ST=require(R+'/dept_ai_staff.js');
const FL=['B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F'];const t0=Date.now();
const fo={},fs_={};for(const n of FL){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));fo[n]=PT.floor(DB.build(T,DEPT_FLOORS[n],{navOnly:true}).nav,DEPT_FLOORS[n]);fs_[n]=ST.staffFloor(fo[n])}
const E=PT.link(fo);const custExits={};for(const n of FL)custExits[n]=fo[n].exits.filter(e=>e.kind!=='card'&&e.kind!=='fire');
const N=ST.morning(BL,fs_,E,W0,{floors:FL,seed:SEED});const B=N.B;console.log(`층 ${FL.length}개 읽기 ${((Date.now()-t0)/1000).toFixed(1)} s · 명단 ${N.R.length} · 처음 안 ${N.stat.init}명(밤 근무)`);const anc=new Map();let stall=0,stallF='';
const VIEWS=['1F','B1','14F','1F','14F','3F'];let vi=0;const VFIX=process.env.MVIEW?process.env.MVIEW.split(','):null;/* 녹화용: 여러 층 늘 보임 */B.setVisible(VFIX||[VIEWS[0]]);
const out=REC?fs.openSync(REC,'w'):null;const C={ov:0,wall:0,tele:0,spawn:0,ledger:0},F1={};const bad=(k,t,w)=>{C[k]++;if(!F1[k])F1[k]=`${ST.hm(t)} ${w}`};
const prev=new Map();const TK=.05;let ticks=0,ms=0,msMax=0;const TMS=[];const ent=fs_['1F'].exits.filter(e=>e.room==='1F-02');
const walkOK=(f,x,z)=>{const fl=fo[f];const k=fl.kAt(x,z);const c=k>=0?fl.code[k]:0;return k>=0&&(fl.staff[k]||fl.cust[k]||fl.isP[k]||fl.dfill[k]||c===2||c===5||c===6||c===7||c===8)};/* 손님 검사기와 같은 걷는 곳 + 직원 칸(5) */
const nearPortal=(f,x,z)=>{const fl=fo[f];const k=fl.kAt(x,z);if(k>=0&&fl.isP[k])return true;/* 포털 몸(EV 카 안·계단) */return fl.mouths.some(m=>Math.hypot(m.x-x,m.z-z)<3.5)};
for(;N.now()<UNTIL*3600;){const t=N.now();if(!VFIX&&vi<VIEWS.length-1&&t>=N.T0+(vi+1)*3600){vi++;B.setVisible([VIEWS[vi]])}
 const a=performance.now();N.step(TK);const d=performance.now()-a;ms+=d;ticks++;if(ticks>40){TMS.push(d);if(d>msMax)msMax=d}
 const EV=B.events.splice(0);const SHOW=new Set(EV.filter(e=>e[0]==='show').map(e=>e[1])),HIDE=new Set(EV.filter(e=>e[0]==='hide').map(e=>e[1]));
 const L=[];B.visible((g,f,x,y,z,ph)=>L.push([g,f,x,y,z,ph]));const now=new Set();
 for(const p of L){now.add(p[0]);if(!walkOK(p[1],p[2],p[4]))bad('wall',t,`${p[0]} ${p[1]} ${p[2].toFixed(2)},${p[4].toFixed(2)}`);const q=prev.get(p[0]);
  if(q){const jd=Math.hypot(p[2]-q[2],p[4]-q[4]);if(q[1]===p[1]&&jd>2.5*TK+.02)bad('tele',t,`${p[0]} ${jd.toFixed(2)} m`)}
  else if(ticks>1&&!SHOW.has(p[0])&&!nearPortal(p[1],p[2],p[4])&&!ent.some(e=>p[1]==='1F'&&Math.hypot(e.x-p[2],e.z-p[4])<2.5))bad('spawn',t,`${p[0]} ${p[1]} ${p[2].toFixed(2)},${p[4].toFixed(2)} 생김`)}
 for(const [id,q] of prev)if(!now.has(id)&&!HIDE.has(id)&&!nearPortal(q[1],q[2],q[4])&&!ent.some(e=>q[1]==='1F'&&Math.hypot(e.x-q[2],e.z-q[4])<2.5))bad('spawn',t,`${id} ${q[1]} ${q[2].toFixed(2)},${q[4].toFixed(2)} 사라짐`);
 for(const p of L){const a=anc.get(p[0]);if(p[5]!=='walk'||!a||Math.hypot(p[2]-a[1],p[4]-a[2])>.5||a[3]!==p[1])anc.set(p[0],[t,p[2],p[4],p[1]]);else if(t-a[0]>=15){stall++;if(!stallF)stallF=`${ST.hm(t)} ${p[0]} ${p[1]} ${p[2].toFixed(1)},${p[4].toFixed(1)}`;anc.set(p[0],[t,p[2],p[4],p[1]])}}
 prev.clear();for(const p of L)prev.set(p[0],p);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],Bq=L[j];if(A[1]!==Bq[1]||Math.abs(A[3]-Bq[3])>1)continue;const dd=Math.hypot(A[2]-Bq[2],A[4]-Bq[4]);if(dd<.5-1e-3)bad('ov',t,`${A[0]}·${Bq[0]} ${dd.toFixed(3)}`)}
 if(ticks%1200===0){const G=B.ledger();if(G.in!==G.out+G.inside)bad('ledger',t,`${G.in}≠${G.out}+${G.inside}`)}
 if(out&&(ticks%2===0||EV.length))fs.writeSync(out,JSON.stringify({t:+t.toFixed(2),p:L.map(p=>[p[0],p[1],+p[2].toFixed(3),+p[3].toFixed(3),+p[4].toFixed(3),p[5]]),show:[...SHOW],hide:[...HIDE]})+'\n')}
if(out)fs.closeSync(out);
if(process.env.NDBG)for(const w of N.W)if(w.o.night)console.log('밤',w.o.role,w.o.job||'',ST.hm(w.o.leave),w.st,w.gone?'나감':'');
const s=N.stat;TMS.sort((a,b)=>a-b);const G=B.ledger();
console.log(`${ST.hm(N.T0)} → ${ST.hm(N.now())} · 장부 들어옴 ${G.in} 나감 ${G.out} 안 ${G.inside} · 출근 ${s.arrived}명(문 앞 기다림 ${s.enterWait}틱) · 밤 근무 퇴근 ${s.left} · 탈의 ${s.lockers}번 · 걷는 직원 동시 최대 ${s.walkMax} · 길 못 짬 ${s.plan} · 틱 평균 ${(ms/ticks).toFixed(3)} ms 99 % ${TMS[Math.floor(TMS.length*.99)].toFixed(2)} ms`);
const items=[['갑자기 생김/사라짐 0',!C.spawn,F1.spawn||''],['옷은 탈의실 안에서만',s.outfitBad===0,s.outfitBad?`${s.outfitBad} — ${s.outfitFirst}`:''],['걷는 직원 동시 ≤ 20',s.walkMax<=20,`${s.walkMax}`],['15 s 멈춤 0',stall===0,stall?`${stall} — ${stallF}`:''],['방재실 빈 시간 0초',s.fireEmpty===0,s.fireEmpty?`${s.fireEmpty.toFixed(0)} s(처음 ${ST.hm(s.fireFirst)})`:''],['10:30 오픈조 다 자리',s.lateOpen===0,s.lateOpen?`${s.lateOpen} — ${s.lateList.slice(0,4).join(', ')}`:''],['길 못 짬 0',s.plan===0,''+s.plan+(s.planList?' — '+s.planList.slice(0,3).join(' · '):'')],['밤 근무 자리 다 놓음',!s.noPost,(s.noPost||[]).join(', ')],['겹침 0',!C.ov,F1.ov||''],['벽 뚫기 0',!C.wall,F1.wall||''],['순간이동 0',!C.tele,F1.tele||''],['장부 매 분 맞음',!C.ledger,F1.ledger||'']];
for(const [n,ok,d] of items)console.log(`${ok?'O':'X'} ${n} ${d}`);console.log(items.every(i=>i[1])?'합격':'불합격');process.exit(items.every(i=>i[1])?0:1);
