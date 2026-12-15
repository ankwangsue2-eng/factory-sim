// 직원 W1 '숫자로 하루' 검사(tools/dept_ai_staff_day.js) — 2026-12-15 본계정(dept:ai, 16차 안 A).
// node tools/dept_ai_staff_day.js <W0 json(tools/dept_ai_staff_w0.js --json)> [--seeds 10] [--csv 폴더]
// 합격: 영업 중 빈 매장 0초 · 방재실 늘 사람 · 장부(들어옴 − 나감 = 안) 매 분 맞음 · 갑자기 생김 0(맵 끝에서만 들어옴 — 숫자 하루는 구조상) · 화물 EV 대기 ≤ 3분 · 14F 직원 식당 정원 안
const fs=require('fs'),path=require('path');const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);if(i<0)return null;const v=args[i+1];args.splice(i,2);return v};
const NS=+(opt('--seeds')||10),CSV=opt('--csv');const W0=JSON.parse(fs.readFileSync(args[0],'utf8'));const S=require(path.join(__dirname,'..','dept_ai_staff.js'));
let bad=0;const rows=[];
for(let seed=1;seed<=NS;seed++){const r=S.day(W0,{seed});const st=r.stat;const roles={};for(const o of r.R)roles[o.role]=(roles[o.role]||0)+1;
 if(seed===1)console.log(`명단 ${r.N}명: `+Object.entries(roles).map(([k,v])=>k+' '+v).join(' · '));
 const X=[];if(st.emptyShopSec)X.push(`빈 매장 ${st.emptyShopSec} s(처음 ${st.emptyFirst})`);if(st.fireEmpty)X.push(`방재실 빔 ${st.fireEmpty} s(처음 ${st.fireFirst})`);if(st.ledgerBad)X.push(`장부 ${st.ledgerBad}번(${st.ledgerFirst})`);if(st.evWaitMax>180)X.push(`화물 EV 대기 최대 ${(st.evWaitMax/60).toFixed(1)}분(${st.evWaitAt})`);if(st.canteenMax>st.seats)X.push(`직원 식당 ${st.canteenMax} > ${st.seats}석`);
 if(X.length)bad++;rows.push(`시드 ${seed}: 0시 안 ${st.init} · 들어옴 ${st.ent} 나감 ${st.lef} · 가장 많을 때 ${st.inMax}명 · 화물 EV ${st.evN}번 탐 대기 중간 ${st.evMed.toFixed(0)} s·99 % ${st.ev99.toFixed(0)} s·최대 ${st.evWaitMax.toFixed(0)} s(${st.evWaitAt}) · 직원 식당 최대 ${st.canteenMax}/${st.seats}석 · ${X.length?'X '+X.join(' / '):'합격'}`);
 if(CSV&&seed===1){fs.writeFileSync(path.join(CSV,'staff_day_s1.csv'),'분,안\n'+Array.from(r.CNT).map((v,i)=>i+','+v).join('\n'))}}
for(const r of rows)console.log('  '+r);console.log(bad?`불합격 ${bad}/${NS}`:'합격');process.exit(bad?1:0);
