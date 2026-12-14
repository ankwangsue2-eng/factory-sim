// 포털 표 자동 추출 + 23층 도달 검사(14차 회의 안 1 단계 ④ P0) — node tools/dept_ai_portals.js [--md 파일] [--json 파일] [--root 폴더]
// 층마다 dept_build nav → dept_ai_portal.floor()(포털 입·바깥 출입구·길 마디) → link()(층 사이 이음) → reach()(덩어리 그래프 거꾸로 BFS).
// 합격: 23층 손님 걷는 곳(몸 들어가는 칸, 덩어리 넓이 기준) 어디서든 1F 정문 + B5 큰 덩어리까지 감 100%. 길 마디 0인 층 = 0.
//  덩어리가 작아 못 가는 곳(0.5 ㎡ 미만 조각)은 따로 셈해 보여 줌(숨기지 않음).
const fs=require('fs'),path=require('path');global.window=global;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const R=path.resolve(opt('--root')||path.join(__dirname,'..'));const MD=opt('--md'),JS=opt('--json');
const T=require(R+'/vendor/three.min.js');const DB=require(R+'/dept_build.js');const PT=require(R+'/dept_ai_portal.js');try{require(R+'/dept_b1back.js')}catch(e){}
const names=args.length?args:PT.ORDER;const fls={},t0=Date.now();
for(const n of names){eval(fs.readFileSync(path.join(R,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];const nav=DB.build(T,F,{navOnly:true}).nav;fls[n]=PT.floor(nav,F);fls[n].edges=PT.nodeEdges(fls[n])}
const E=PT.link(fls);
// 목표: 1F 정문 덩어리 · B5 가장 큰 손님 덩어리
const main=fls['1F']?fls['1F'].exits.find(e=>e.main):null;const big=f=>{const s=fls[f].LC.sz;let b=-1;for(let c=0;c<s.length;c++)if(b<0||s[c]>s[b])b=c;return b};
const T1=main?['1F#'+main.comp]:[],T2=fls.B5?['B5#'+big('B5')]:[];
const r1=PT.reach(fls,E,T1),r2=PT.reach(fls,E,T2);
const MIN=2;/* ㎡ — 가구·기구 사이 몸이 겨우 끼는 부스러기 */const rows=[];let A=0,Aok=0,Asmall=0,Abad=0,Astaff=0,Aclosed=0;const bad=[],staffZ=[],closedZ=[];
// 직원 쪽(카드 문 뒤): 손님으론 못 가도 직원 걷는 칸(직원 전용 포함)으로 손님 도달 덩어리와 이어진 곳 — 주방 안·계산대 뒤·직원층 화물 홀. 숨기지 않고 따로 적음
for(const n of names){const f=fls[n],a=f.cs*f.cs;let fa=0,fok=0,fsm=0,fb=0,fst=0,fcl=0;const fbad=[];
 const okS=new Set();for(let k=0;k<f.LC.id.length;k++){const c=f.LC.id[k];if(c>=0&&r1.has(n+'#'+c)&&r2.has(n+'#'+c)&&f.LS.id[k]>=0)okS.add(f.LS.id[k])}
 /* 문 닿는 직원 덩어리(문 하나라도 닿으면 '들어갈 길 있음') */const doorS=new Set();for(const d of f.navDoors){if(d.skip)continue;const k=f.snap(d.p[0],d.p[1],f.staff,1.0);if(k>=0&&f.LS.id[k]>=0)doorS.add(f.LS.id[k])}
 const first=new Int32Array(f.LC.sz.length).fill(-1);for(let k=0;k<f.LC.id.length;k++){const c=f.LC.id[k];if(c>=0&&first[c]<0)first[c]=k}
 for(let c=0;c<f.LC.sz.length;c++){const ar=f.LC.sz[c]*a;fa+=ar;const ok=r1.has(n+'#'+c)&&r2.has(n+'#'+c);const k=first[c];const where=`${ar.toFixed(1)}㎡@${f.cx(k).toFixed(1)},${f.cz(k).toFixed(1)}`;
  if(ok){fok+=ar;continue}
  const ks=f.LS.id[k];const rn=(()=>{const r=f.reg?f.reg[k]:-1;return r>=0?f.REG[r].n:'바깥'})();
  if(ks>=0&&okS.has(ks)){fst+=ar;staffZ.push(`${n} ${where} ${rn}`);continue}
  if(ar<MIN){fsm+=ar;continue}
  if(ks<0||!doorS.has(ks)){Aclosed+=ar;fcl+=ar;closedZ.push(`${n} ${where} ${rn}`);continue}/* 문이 하나도 안 닿는 막힌 안쪽(가구·기구로 둘러싸임) — 평면 확인 거리로 따로 적음 */
  fb+=ar;fbad.push(`${where} ${rn}${r1.has(n+'#'+c)?'':' 정문X'}${r2.has(n+'#'+c)?'':' B5X'}`)}
 A+=fa;Aok+=fok;Asmall+=fsm;Abad+=fb;Astaff+=fst;bad.push(...fbad.map(s=>n+' '+s));
 const cnt=k=>new Set(f.mouths.filter(m=>m.k===k&&m.ok).map(m=>m.id)).size;const out=E.filter(e=>e.from.f===n&&!e.staff).length;
 rows.push({n,nodes:f.nodes.length,edges:f.edges.length,stair:cnt('stair'),ev:new Set(f.mouths.filter(m=>m.k==='ev'&&m.ok&&!m.staff).map(m=>m.id)).size,evS:new Set(f.mouths.filter(m=>m.k==='ev'&&m.staff).map(m=>m.id)).size,esc:cnt('esc'),miss:f.mouths.filter(m=>!m.ok).length,exits:f.exits.length,out,comps:f.LC.sz.length,pct:fa?100*fok/Math.max(1e-9,fa-fsm-fst-fcl):100,st:fst,big:fb,fbad})}
const pct=100*Aok/(A-Asmall-Astaff-Aclosed),pctAll=100*Aok/A;const zero=rows.filter(r=>!r.nodes).map(r=>r.n);
const H='| 층 | 길 마디 | 마디 선 | 계단 | 손님 EV | 직원 EV | 에스컬 | 못 놓은 입 | 바깥 출입구 | 나가는 포털 선 | 덩어리 | 도달(손님 ㎡ %) | 직원 쪽 ㎡ | 못 가는 곳 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
const L=rows.map(r=>`| ${r.n} | ${r.nodes} | ${r.edges} | ${r.stair} | ${r.ev} | ${r.evS} | ${r.esc} | ${r.miss} | ${r.exits} | ${r.out} | ${r.comps} | ${r.pct.toFixed(2)} | ${r.st.toFixed(1)} | ${r.fbad.length?r.fbad.slice(0,4).join(' · '):'없음'} |`);
const sum=`포털 선 ${E.length}개(손님 ${E.filter(e=>!e.staff).length}) · 계단 ${E.filter(e=>e.k==='stair'&&e.floors).length} · EV ${E.filter(e=>e.k==='ev').length} · 에스컬 ${E.filter(e=>e.k==='esc').length}(오름 ${E.filter(e=>e.dir==='up').length}/내림 ${E.filter(e=>e.dir==='down').length})\n`+
 `목표: 1F 정문 ${main?main.x+','+main.z:'없음'} · B5 큰 덩어리\n도달(1F 정문 + B5 둘 다): ${pct.toFixed(2)} %· 전부 넣으면 ${pctAll.toFixed(2)} % · 못 가는 곳 ${Abad.toFixed(1)} ㎡\n길 마디 0인 층: ${zero.length?zero.join(','):'없음'} · 걸린 시간 ${((Date.now()-t0)/1000).toFixed(1)} s`;
const out=`${H}\n${L.join('\n')}\n\n${sum}`;console.log(out);if(bad.length)console.log('\n못 가는 곳:\n'+bad.join('\n'));console.log('\n직원 쪽(카드 문 뒤, 손님 도달에서 뺌):\n'+staffZ.join('\n'));console.log('\n문 없는 막힌 안쪽(평면 확인):\n'+(closedZ.join('\n')||'없음'));
// 여정 표본: 층마다 정문에서 가장 먼(덩어리 안 아무 칸) 곳 몇 개 → 1F 정문 · B5 큰 덩어리 가운데까지 plan()
const cache=new Map();const samp=[];let planFail=0;const b5c=(()=>{const f=fls.B5;if(!f)return null;const c=big('B5');let sx=0,sz=0,n=0;for(let k=0;k<f.LC.id.length;k+=7)if(f.LC.id[k]===c){sx+=f.cx(k);sz+=f.cz(k);n++}const k=f.snap(sx/n,sz/n,f.cust,30);return{f:'B5',x:f.cx(k),z:f.cz(k)}})();
for(const n of names){const f=fls[n];const okc=[];for(let c=0;c<f.LC.sz.length;c++)if(r1.has(n+'#'+c)&&r2.has(n+'#'+c))okc.push(c);if(!okc.length)continue;
 let SEED=7;const rnd=()=>(SEED=(SEED*1103515245+12345)%2147483648)/2147483648;const cells=[];for(let k=0;k<f.LC.id.length;k++)if(okc.includes(f.LC.id[k]))cells.push(k);
 for(let t=0;t<3;t++){const k=cells[Math.floor(rnd()*cells.length)];const a={f:n,x:f.cx(k),z:f.cz(k)};
  for(const [nm,g] of [['정문',main&&{f:'1F',x:main.x,z:main.z}],['B5',b5c]]){if(!g)continue;const r=PT.plan(fls,E,a,g,{cache});if(!r){planFail++;samp.push(`${n} (${a.x.toFixed(1)},${a.z.toFixed(1)}) → ${nm}: 길 없음`);continue}
   if(t===0)samp.push(`${n} (${a.x.toFixed(1)},${a.z.toFixed(1)}) → ${nm}: ${r.cost.toFixed(0)} m어치 · ${r.legs.map(l=>l.k+(l.dir!=='both'?l.dir:'')+' '+l.from+'→'+l.to).join(', ')||'같은 층'}`)}}
 if(cache.size>400)cache.clear()}
const blk=E.filter(e=>e.blocked).map(e=>`${e.k} ${e.id} ${e.from.f}→${e.to.f} ${e.dir||''}: ${e.blocked}`);console.log('\n못 쓰는 포털 선(평면 확인):\n'+(blk.join('\n')||'없음'));
console.log(`\n여정 표본(층마다 3곳 × 정문·B5, 실패 ${planFail}):\n`+samp.join('\n'));
const pass=!!main&&Abad===0&&!zero.length&&planFail===0;console.log(pass?'\n합격':'\n불합격');
if(JS){const J={made:new Date().toISOString().slice(0,16),order:PT.ORDER,cost:PT.COST,main:main&&{x:main.x,z:main.z},
  floors:Object.fromEntries(names.map(n=>{const f=fls[n];return[n,{y:f.y,h:f.h,mouths:f.mouths.map(m=>({key:m.key,k:m.k,id:m.id,staff:m.staff,dir:m.dir,role:m.role,lo:m.lo,lane:m.lane,to:m.to,x:m.x,z:m.z,out:m.out,ok:m.ok,comp:m.comp})),exits:f.exits,nodes:f.nodes.map(q=>({x:q.x,z:q.z,c:q.c,t:q.t,ref:q.ref})),edges:f.edges}]})),
  links:E.filter(e=>e.k!=='ev').map(e=>({k:e.k,id:e.id,staff:e.staff,blocked:e.blocked||undefined,dir:e.dir||'both',from:e.from,to:e.to,floors:e.floors,cost:+e.cost.toFixed(1)})),
  ev:(()=>{const o={};for(const n of names)fls[n].mouths.forEach((m,i)=>{if(m.k!=='ev')return;(o[m.id]=o[m.id]||{id:m.id,staff:m.staff,stops:[]}).stops.push({f:n,mi:i})});return Object.values(o)})()/* EV = 서는 층끼리 아무 층(선 = stops 쌍, cost = COST.ev×1.2 + 층 수×3) */};fs.mkdirSync(path.dirname(JS),{recursive:true});fs.writeFileSync(JS,JSON.stringify(J));console.log('썼음:',JS)}
if(MD){fs.mkdirSync(path.dirname(MD),{recursive:true});fs.writeFileSync(MD,`# 사람 길 포털 표·23층 도달 (자동 — node tools/dept_ai_portals.js --md 이 파일)\n\n만든 때: ${new Date().toISOString().slice(0,16)} · ${pass?'합격':'불합격'}\n\n- 포털 = 계단·EV·에스컬레이터의 층별 입(줄 서는 문 하나). 이중문 전실은 dept_ai_core pairs.\n- 길 마디 = 포털 입 + 문 + 바깥 출입구(같은 덩어리끼리 격자 최단 거리 선). 손님 걷는 칸 = 몸(0.25 m) 들어가는 칸, 포털 몸 칸 뺌.\n- 도달 = 1F 정문과 B5 큰 덩어리 둘 다 갈 수 있는 손님 걷는 곳 넓이 비율(직원 EV·카드 문 안 씀).\n\n${out}\n\n## 여정 표본\n\n${samp.map(x=>'- '+x).join('\n')}\n\n## 직원 쪽(카드 문 뒤 — 손님 도달에서 뺌)\n\n${staffZ.map(x=>'- '+x).join('\n')}\n\n## 못 쓰는 포털 선(평면 확인)\n\n${blk.map(x=>'- '+x).join('\n')||'없음'}\n\n## 문 없는 막힌 안쪽(평면 확인)\n\n${closedZ.map(x=>'- '+x).join('\n')||'없음'}\n`);console.log('썼음:',MD)}
process.exit(pass?0:1);
