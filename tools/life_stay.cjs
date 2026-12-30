#!/usr/bin/env node
/* 한 층을 그대로 보고 있어도 손님 수가 끈 판과 같은가(화면 없이): node tools/life_stay.cjs [층,층…|전층] [시작 시각,…=11:00,14:00,16:40] [머무는 분=180]
     켠 판과 끈 판을 같은 시각에 열어 30·60·90·180분 뒤(걷는 1초 = 0.3분) 그 층에 있는 손님(에스컬레이터·승강기에 탄 사람까지)을 셈. 한순간 값은 출렁이므로 앞뒤 10분 평균.
   합격: 차이 8 %(작은 층은 네 명) 안 · 벽·겹침·순간이동 0. 덤: 나감/들어옴 수, 문마다 1분(걷는 10초)에 가장 몰린 수(켬/끔), 밖에서 기다리는 사람. V=1 자세히 · OUT=파일 이면 줄마다 적음 */
const {open,E,ledger}=require('./life_lib.cjs'),L=E.Life27,PK=__dirname+'/../lab/gpt/a26/packs/',CORE=require(PK+'day33.js'),DATA=require(PK+'day33.json'),D=require('../lab/people/src/daybook.js')
const A=process.argv.slice(2),K=!A[0]||A[0]==='전층'?D.ORDER:A[0].split(','),T=(A[1]||'11:00,14:00,16:40').split(',').map(s=>+s.split(':')[0]*60+ +s.split(':')[1]),LONG=+(A[2]||180),MARK=[30,60,90,180].filter(m=>m<=LONG),V=process.env.V==='1',SEED=+(process.env.SEED||1286),hm=m=>`${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`
let bad=0
function stay(k,m0,on){globalThis.DAY27=on;globalThis.location.search=`?people=1&clock36=.3&life27=${on?1:0}`
 const Day=globalThis.Day33=CORE.create(DATA,{start:m0,seed:SEED});Day.easy=true;Day.speed=.125;L.clear();globalThis.Audit36.clock(0);const I=ledger(true),o=open(k,{crowd:true});I.register(k,o.s);if(on)L.resume(k,o.s)
 const G=()=>o.s.roster.filter(a=>a.role==='guest'),seen=[],was=new Map(),n={나감:0,들어옴:0},rush={},ports=new Map()
 const r0=o.s.report()
 for(let t=0;t<LONG/D.SEC+33;t+=.5){Day.advance(.5);o.run(.5);let c=0,wait=0;for(const a of G()){const r=a.ride6;if(a.f||r)c++;else if(a.state==='liftIn')wait++
   const w=was.get(a),q=r?(r.out?'out':'in'):null;if(q&&w!==q){n[q==='out'?'나감':'들어옴']++;const p=r.port.id+q,x=ports.get(p)||[];x.push(t);ports.set(p,x)}was.set(a,q)}
  seen.push([t*D.SEC,c,wait])}
 for(const [p,x] of ports){let m=0;for(let i=0,j=0;i<x.length;i++){while(x[i]-x[j]>10)j++;m=Math.max(m,i-j+1)}rush[p]=m}
 const at=m=>{const S=seen.filter(q=>Math.abs(q[0]-m)<=10);return S.reduce((s,q)=>s+q[1],0)/S.length},r=o.s.report()
 return {n0:seen[0][1],at:MARK.map(at),wait:MARK.map(m=>{const S=seen.filter(q=>Math.abs(q[0]-m)<=10);return S.reduce((s,q)=>s+q[2],0)/S.length}),...n,rush:Math.max(0,...Object.values(rush)),flaw:[r.wall-r0.wall,r.touch+r.swept-r0.touch-r0.swept,r.jump-r0.jump,r.invalid-r0.invalid],state:G().filter(a=>!a.f&&!a.ride6).reduce((o,a)=>(o[a.state]=(o[a.state]||0)+1,o),{}),stats:JSON.stringify(L.stats)}}
for(const k of K)for(const m0 of T){const h=globalThis.Audit36.hours?.(k);const x=stay(k,m0,true),y=stay(k,m0,false),d=MARK.map((m,i)=>x.at[i]-y.at[i]),far=MARK.some((m,i)=>Math.abs(d[i])>Math.max(4,.08*y.at[i])),no=far||x.flaw.some(Boolean);bad+=!!no
 console.log(`${no?'✗':'○'} ${k.padEnd(3)} ${hm(m0)} 열 때 ${x.n0}/${y.n0} | `+MARK.map((m,i)=>`${m}분 ${x.at[i].toFixed(0)}/${y.at[i].toFixed(0)} (${(100*d[i]/Math.max(1,y.at[i])).toFixed(0)}%)`).join(' · ')+` | 나감 ${x.나감}/${y.나감} 들어옴 ${x.들어옴}/${y.들어옴} | 한 문 1분에 가장 몰림 ${x.rush}/${y.rush} | 문 앞 밖에서 기다림 ${x.wait.map(v=>v.toFixed(0)).join('·')}/${y.wait.map(v=>v.toFixed(0)).join('·')} | 벽·겹침·순간이동·갇힘 ${x.flaw.join('·')}/${y.flaw.join('·')}`)
 if(V)console.log('   끝 층 밖 켬',JSON.stringify(x.state),'끔',JSON.stringify(y.state),x.stats.slice(0,300))}
console.log(bad?`✗ ${bad}곳 어긋남`:'○ 모두 합격');process.exit(bad?1:0)
