#!/usr/bin/env node
/* 오래 오가도 층마다 사람 수가 이어지기를 끈 판과 같은가(화면 없이, 진짜 엔진·번호 장부):
     node tools/life_count.cjs [몇 번=40] [씨앗 …=1 2 3]     SEC=<층마다 진짜로 돌리는 초=6>  V=1 방문마다 한 줄  PATHS=6F,B1,7F,2F,1F(life_soak 와 같은 차례로 오감)  START=885(시작하는 분)  GO=60(일행이 층을 옮기는 평균 초)
   10:45 ~ 19:45 를 고르게 나눠 아무 층이나 오가며(최근 본 층에 자주 돌아옴), 방문할 때마다 (1) 그 층에 실제로 나온 손님 수, (2) 일정표로 센 전 층(안 보는 층도) 손님 수를 끈 판(audit36 entry)과 견줌.
   합격: 층 목록이 때 순서대로임 · 층마다 하루 평균 어긋남 5 %(작은 층은 여섯 명) 안 · 한때도 텅 비거나 넘치지 않음(20 %·열 명 안) */
globalThis.DAY27=true;if(process.env.GO)globalThis.LIFE_GO=+process.env.GO
const {open,E,ledger}=require('./life_lib.cjs'),L=E.Life27,A=process.argv.slice(2).map(Number),N=A[0]||40,seeds=A.length>1?A.slice(1):[1,2,3],SEC=+(process.env.SEC||6),V=process.env.V==='1',START=+(process.env.START||645),PATHS=process.env.PATHS?.split(','),path=require('path'),fs=require('fs')
const CORE=require('../lab/gpt/a26/packs/day33.js'),DATA=require('../lab/gpt/a26/packs/day33.json'),D=require('../lab/people/src/daybook.js'),KEYS=D.ORDER,BASE=Object.fromEntries(D.FLOORS.map(f=>[f.k,f]))
// 끈 판의 손님 수: 게임이 층을 여는 순간 쓰는 entry() 그대로
const raw={},off=(k,m)=>{const w=raw[k]??=(()=>{const w={};new Function('window',fs.readFileSync(path.join(__dirname,'../lab/gpt/a26/packs/people-'+k+'.js'),'utf8'))(w);return w.PEOPLE_FLOOR[k]})(),q={F:{...w.F},guests:w.guests,P:w.P,D:w.D};globalThis.Audit36.entry(k,q);return q.F.closed36?0:q.guests}
let bad=0
;(async()=>{for(const seed of seeds){let s=seed*7919>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const Day=globalThis.Day33=CORE.create(DATA,{start:START,seed:1285+seed});Day.easy=true;Day.speed=.125;L.stats.cast={};L.clear();const I=ledger(true),recent=[],sum={},hist={};let n=0,worst=0,where='',stop=false,low=[]
 const go=m=>{let left=m/D.SEC;while(left>0){Day.advance(Math.min(1,left));left--}};globalThis.Audit36.clock(0)
 const scan=tag=>{const P=L.sheet,m=Day.minute;for(const k of KEYS){const R=P.rows(k);for(let i=1;i<R.length;i++)if(!(R[i-1].r.a<=R[i].r.a)){bad++;console.log(`  ✗ ${k} 목록 차례 어긋남 ${i}/${R.length}`,R[i-1].r.a,R[i].r.a,tag);stop=true;break}
   const c=P.on(k,m).reduce((n,q)=>n+(q.u.gone?0:q.u.n),0),o=BASE[k].n*D.crowd(k,m,globalThis.Audit36.hours(k),120,BASE[k].quiet);const h=hist[k]??={now:0,off:0};h.now+=c;h.off+=o;const e=(c-o)/Math.max(BASE[k].n,50);if(Math.abs(e)>Math.abs(worst)){worst=e;where=`${k} ${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')} ${c}/${o.toFixed(0)} ${tag}`}if(Math.abs(c-o)>Math.max(10,.2*BASE[k].n))low.push(`${k}@${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')} ${c}/${o.toFixed(0)}`)}}
 while(n<N&&!stop){let k;if(PATHS)k=n<PATHS.length?PATHS[n]:PATHS[(n*3+Math.floor(n/PATHS.length))%PATHS.length];else do k=recent.length>2&&rnd()<.6?recent[Math.floor(rnd()*recent.length)]:KEYS[Math.floor(rnd()*KEYS.length)];while(k===recent.at(-1));recent.push(k);if(recent.length>5)recent.shift();n++
  globalThis.Audit36.clock(0);const m=Day.minute,F=off(k,m),o=open(k,{crowd:true});I.register(k,o.s);let err='';try{L.resume(k,o.s);const T0=L.minute;for(let t=0;t<SEC;t+=.25){Day.advance(.25);o.run(.25)}}catch(e){err=e.stack.split('\n').slice(0,4).join(' ← ');bad++;stop=true}
  const g=o.s.roster.filter(a=>a.role==='guest').length;const h=sum[k]??={now:0,off:0};h.now+=g;h.off+=F
  if(V||err||Math.abs(g-F)>Math.max(12,.25*F))console.log(`  ${n} ${k} ${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')} 손님 ${g} / 끈 판 ${F}`,JSON.stringify(L.stats.cast||{}),err)
  scan('방문 '+n);const left=(1185-START)/N-SEC*D.SEC,x=Math.max(0,left);go(x*.8*(.4+1.2*rnd()));L.save(k,o.s);I.sampleRoom(I.rooms.get(k));I.park(k,{sim:o.s});scan('닫고 '+n);go(x*.2);await new Promise(r=>setTimeout(r,5))
  if(Day.minute>1185)break}
 const far=Object.entries(hist).filter(([k,h])=>Math.abs(h.now-h.off)>Math.max(6*2*n,.05*h.off)).map(([k,h])=>`${k} ${((h.now/h.off-1)*100).toFixed(0)}%`);bad+=!!far.length+!!low.length
 console.log(`${far.length||low.length||stop?'✗':'○'} 씨앗 ${seed}: ${n}번 오감 | 층 평균 어긋남 ${far.join(', ')||'모두 5% 안'} | 한때 크게 벗어남 ${low.length}번 ${low.slice(0,6).join(', ')} | 가장 크게 ${(worst*100).toFixed(0)}% ${where} | 층별 `+KEYS.map(k=>`${k} ${((hist[k].now/hist[k].off-1)*100).toFixed(1)}`).join(' '))}
 console.log(bad?'✗ 걸림':'○ 모두 합격');process.exit(bad?1:0)})()
