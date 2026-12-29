#!/usr/bin/env node
/* 오래 오가도 층을 여는 때마다 손님 수가 이어지기를 끈 판과 같은가(화면 없이, 진짜 엔진·번호 장부·하루 시계):
     node tools/life_count.cjs [몇 번=40] [씨앗 …=1 2 3]     SEC=<층마다 진짜로 돌리는 초=6>  V=1 방문마다 한 줄  PATHS=6F,B1,7F,2F,1F(life_soak 와 같은 차례)  START=645(시작하는 분)  GO=60(일행이 층을 옮기는 평균 초)
     node tools/life_count.cjs 훑기 [씨앗 …=1 2]             10:45 ~ 19:43 을 30분마다 전 층을 차례로 엶(한 씨앗에 304번)
   합격: 나온 손님 수가 끈 판(audit36 entry)과 5 %(작은 층은 두 명) 안 · 본 사람이 말없이 사라짐 0 · 일정표 층 목록이 때 순서대로임 · 오류 0. 덤: 여는 순간 놓는 데 든 ms, 안 보는 층 일정표의 가장 큰 어긋남(여는 순간 맞추므로 참고만) */
globalThis.DAY27=true;if(process.env.GO)globalThis.LIFE_GO=+process.env.GO
const {open,E,ledger}=require('./life_lib.cjs'),L=E.Life27,path=require('path'),fs=require('fs'),PK=path.join(__dirname,'../lab/gpt/a26/packs/')
const CORE=require(PK+'day33.js'),DATA=require(PK+'day33.json'),D=require('../lab/people/src/daybook.js'),KEYS=D.ORDER,A=process.argv.slice(2),SWEEP=A[0]==='훑기',nums=(SWEEP?A.slice(1):A).map(Number)
const V=process.env.V==='1',SWAP=+(process.env.SWAP??3),START=+(process.env.START||645),END=1183,PATHS=process.env.PATHS?.split(','),N=SWEEP?19*KEYS.length:nums[0]||40,seeds=SWEEP?(nums.length?nums:[1,2]):nums.length>1?nums.slice(1):[1,2,3],SEC=+(process.env.SEC||(SWEEP?1:6))
const hm=m=>`${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`,copy={},off=k=>{const w=copy[k]??=(()=>{const w={};new Function('window',fs.readFileSync(PK+'people-'+k+'.js','utf8'))(w);return w.PEOPLE_FLOOR[k]})(),q={F:structuredClone(w.F),guests:w.guests,P:w.P,D:w.D};globalThis.Audit36.entry(k,q);return q.F.closed36?0:q.guests}
let bad=0
;(async()=>{for(const seed of seeds){let s=seed*7919>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const Day=globalThis.Day33=CORE.create(DATA,{start:START,seed:1285+seed});Day.easy=true;Day.speed=.125;L.stats.cast={};delete L.stats.level;L.clear();globalThis.Audit36.clock(0);const I=ledger(true),recent=[],left=new Map(),sum={},ms=[];let n=0,far=0,worst=0,where='',lost=0,swaps=0,prev=null,last=null,sheet=0,sw='',err=''
 const go=m=>{for(let x=m/D.SEC;x>0;x--)Day.advance(Math.min(1,x));globalThis.Audit36.clock(0)}
 const scan=()=>{const P=L.sheet,m=Day.minute;for(const k of KEYS){const R=P.rows(k);for(let i=1;i<R.length;i++)if(!(R[i-1].r.a<=R[i].r.a)){err=`${k} 목록 차례 어긋남 ${R[i-1].r.a} ${R[i].r.a}`;return}
   const c=P.on(k,m).reduce((n,q)=>n+(q.u.gone?0:q.u.n),0),o=off(k);if(Math.abs(c-o)>Math.abs(sheet)){sheet=c-o;sw=`${k} ${hm(m)} ${c}/${o}`}}}
 while(n<N&&!err&&Day.minute<=END+1){let k;if(SWEEP)k=KEYS[n%KEYS.length];else if(PATHS)k=n<PATHS.length?PATHS[n]:PATHS[(n*3+Math.floor(n/PATHS.length))%PATHS.length];else do k=recent.length>2&&rnd()<.6?recent[Math.floor(rnd()*recent.length)]:KEYS[Math.floor(rnd()*KEYS.length)];while(k===recent.at(-1));recent.push(k);if(recent.length>5)recent.shift();n++
  const m=Day.minute,F=off(k);let o,g=0
  try{o=open(k,{crowd:true});I.register(k,o.s);const t=performance.now();L.resume(k,o.s);ms.push(performance.now()-t)
   // 게임에서는 앞 층이 1.5초 더 살아 있어 두 층의 혼자 온 손님이 번호를 맞바꾸는 일이 드물게 있음(identity36 pairRooms) → 여기서는 방문마다 셋씩 억지로: 일정표에 없는 층에 서게 된 사람이 있어도 표가 안 깨져야 함
   if(prev&&I.rooms.get(prev)){const A=I.rooms.get(prev),B=I.rooms.get(k),lone=R=>R.people.filter(r=>r.actor&&r.party.length===1&&r.actor.role==='guest'&&!r.actor.party29&&!r.actor.convoy27&&!r.actor.fam6&&!r.actor.kid6&&!r.actor.wheel36&&r.k!=='x'),X=lone(A),Y=lone(B)
    for(let i=0;i<SWAP&&X.length&&Y.length;i++){const p=X.splice(Math.floor(rnd()*X.length),1)[0],q=Y.splice(Math.floor(rnd()*Y.length),1)[0],a=p.actor,b=q.actor,ai=A.people.indexOf(p),bi=B.people.indexOf(q);for(const key of ['identity36','person34','face6','stature','stride','look34','carry6','hasBag']){const v=a[key];a[key]=b[key];b[key]=v}
     A.people[ai]=q;q.actor=a;q.home=prev;B.people[bi]=p;p.actor=b;p.home=k;swaps++;if(process.env.TELL!=='0'){const d=o.f.moves.find(m=>m.type==='elevator'&&m.path);L.swapped?.(p.id,prev,k,d);L.swapped?.(q.id,k,prev,d)}}}last?.();last=null;prev=k
   const G=o.s.roster.filter(a=>a.role==='guest'),now=new Set(G.map(a=>a.identity36));g=G.length
   for(const id of left.get(k)||[])if(!now.has(id)){const u=L.tie.get(id);if(u&&L.sheet.where(u,m)===k&&!u.gone){lost++;if(V)console.log('  말없이 사라짐',k,id,JSON.stringify(u.rows.map(r=>[r.k,+r.a.toFixed(1),+r.b.toFixed(1),r.act])))}}
   for(let t=0;t<SEC;t+=.25){Day.advance(.25);o.run(.25)}
   const e=g-F,h=sum[k]??={now:0,off:0};h.now+=g;h.off+=F;if(Math.abs(e)>Math.max(2,.05*F))far++;if(Math.abs(e)/Math.max(F,40)>Math.abs(worst)){worst=e/Math.max(F,40);where=`${k} ${hm(m)} ${g}/${F}`}
   if(V)console.log(`  ${n} ${k} ${hm(m)} 손님 ${g} / 끈 판 ${F} · 놓기 ${ms.at(-1).toFixed(0)} ms`,JSON.stringify(L.stats.cast||{}),JSON.stringify(L.stats.level||{}))
   if(!SWEEP||n%KEYS.length===0)scan();const x=Math.max(0,(END-Day.minute)/Math.max(1,N-n));go(x*.8*(SWEEP?1:.4+1.2*rnd()));left.set(k,o.s.roster.filter(a=>a.role==='guest'&&a.identity36!=null&&!(a.fam6||a.wheel36||a.kid6)).map(a=>a.identity36))
   L.save(k,o.s);I.sampleRoom(I.rooms.get(k));const bye=()=>I.park(k,{sim:o.s});if(SWAP)last=bye;else bye();go(x*.2);await new Promise(r=>setTimeout(r,SWEEP?1:5))
  }catch(e){err=e.stack.split('\n').slice(0,9).join(' ← ')}}
 const no=far||lost||err;bad+=!!no;ms.sort((a,b)=>a-b)
 console.log(`${no?'✗':'○'} 씨앗 ${seed}: ${n}번 엶(${hm(START)}~${hm(Day.minute)}) | 끈 판과 5% 넘게 다름 ${far}번, 가장 크게 ${(worst*100).toFixed(1)}% ${where} | 맞바꾼 사람 ${swaps} | 말없이 사라짐 ${lost} | 놓기 가운데 ${ms[ms.length>>1]?.toFixed(0)} ms·가장 오래 ${ms.at(-1)?.toFixed(0)} | 안 보는 층 표 가장 크게 ${sheet} (${sw}) | 맞춤 ${JSON.stringify(L.stats.level||{})} ${err}`)}
 console.log(bad?'✗ 걸림':'○ 모두 합격');process.exit(bad?1:0)})()
