#!/usr/bin/env node
/* 하루 일정표(lab/people/src/daybook.js) 셈 검사, 화면 없이: node tools/daybook_check.cjs [머무는 분 …=4 6 8] [--씨앗 3]
   층 자료(손님 수·일행·문·여닫는 때)는 게임이 쓰는 엔진에서 읽음(life_lib). 한 번 읽으면 /tmp 에 적어 둠(--새로 = 다시 읽음).
   합격: 한 번호가 한때 두 곳 0 · 줄 순서 어긋남 0 · 문 닫은 층에 사람 0 · 층마다 사람 수가 지금 셈과 5 % 안(개점 45분 뒤 ~ 닫기 50분 전) · 못 가는 길 0 · 같은 씨앗은 같은 표
   붐빔: 에스컬레이터 한 대는 2.9초에 한 사람(엔진: 앞사람이 1.25 m 간 뒤, 초속 0.427 m), 승강기는 문 하나가 LIFT 초마다(기본 65 = lift35 의 부름 한 번) 열려 BATCH 명까지(기본 10. 지금 게임은 1명). 고른 대기는 어림 → 진짜 걷기는 tools/daybook_flow.cjs */
const fs=require('fs'),os=require('os'),path=require('path'),D=require('../lab/people/src/daybook.js'),A=process.argv.slice(2),FILE=path.join(os.tmpdir(),'daybook_floors.json')
function floors(){if(!A.includes('--새로')&&fs.existsSync(FILE))return JSON.parse(fs.readFileSync(FILE))
 const {open}=require('./life_lib.cjs'),out=[];for(const k of D.ORDER){const o=open(k),f=o.f,M=f.moves.filter(q=>q.path&&!q.reserve38),up=q=>Math.sign(q.path.at(-1)[2]),down=q=>-Math.sign(q.path[0][2]),esc=q=>q.type==='escalator'
  const n=(L,d,v)=>L.filter(q=>esc(q)&&d(q)===v&&!/^ESC-20/.test(q.id)).length,O=M.filter(q=>q.out),I=M.filter(q=>q.into)
  out.push({k,n:o.s.active.filter(a=>a.role==='guest').length,h:globalThis.Audit36.hours(k),sizes:(f.party29?.groups||[]).reduce((n,g)=>(n[g.list.length]=(n[g.list.length]||0)+1,n),{}),
   esc:{upOut:n(O,up,1),downOut:n(O,up,-1),fromBelow:n(I,down,1),fromAbove:n(I,down,-1)},doors:O.filter(q=>esc(q)&&!up(q)).length,lifts:new Set(M.filter(q=>q.type==='elevator').map(q=>q.id)).size})}
 const at=new Map(out.map(f=>[f.k,f]));out.forEach((f,i)=>{const u=out[i+1],d=out[i-1],step=(a,b)=>Math.abs((/^B/.test(a)?1-a.slice(1):parseInt(a))-(/^B/.test(b)?1-b.slice(1):parseInt(b)))===1;if(u&&step(f.k,u.k)&&f.esc.upOut&&u.esc.fromBelow)f.up=u.k;if(d&&step(f.k,d.k)&&f.esc.downOut&&d.esc.fromAbove)f.down=d.k})
 fs.writeFileSync(FILE,JSON.stringify(out));return out}
// 게임에서 그 층 손님이 실제로 부르는 승강기(lift35.js localPort: 여정 손님·식당가·화물 칸은 빠짐)
const LIFTS={'8F':3,'9F':3,'10F':3,'11F':1,'12F':1,'13F':1,'16F':1,'17F':1},BATCH=+(process.env.BATCH||10)
module.exports={floors};if(require.main!==module)return
const F=D.FLOORS.map(f=>({...floors().find(q=>q.k===f.k),...f})),stays=A.filter(a=>/^[\d.]+$/.test(a)).map(Number),LIFT=+(process.env.LIFT||65);let bad=0
if(A.includes('-v'))for(const f of F)console.log(f.k,'손님',f.n,'위',f.up||'-','아래',f.down||'-','승강기',(LIFTS[f.k]||5)+'/'+f.lifts,'바깥문',f.doors,f.h.join('/'))
for(const st of stays.length?stays:[4,6,8]){const O={floors:F,stay:st*60,seed:7,ramp:+(process.env.RAMP||45)},t0=performance.now(),B=D.make(O),ms=performance.now()-t0,same=JSON.stringify(D.make(O).units)===JSON.stringify(B.units)
 let twice=0,order=0,shut=0,noway=0;const at=new Map(F.map(f=>[f.k,f]))
 for(const u of B.units){let t=-1;for(const [i,r] of u.rows.entries()){if(r.a<t-1e-6)twice++;if(r.b<=r.a)order++;t=r.b;const f=at.get(r.k);if(r.act==='stay'&&(r.a<f.h[0]-1e-6||r.b>f.h[2]+1e-6))shut++;const w=u.rows[i+1];if(w&&w.by!==r.out)order++;if(w&&r.out==='에스컬'&&f.up!==w.k&&f.down!==w.k)noway++}if(u.rows.at(-1).out==null)order++}
 // 층마다 사람 수
 const off={};let worst=0,wk='';for(const f of F){let e=0,n=0;for(let m=f.h[0]+O.ramp;m<f.h[2]-50;m+=5){const now=B.on(f.k,m).reduce((n,q)=>n+q.u.n,0),aim=f.n*D.crowd(f.k,m,f.h,O.ramp,f.quiet);if(aim<1||f.quiet?.some(q=>q.slice(0,2).some(t=>m>=t&&m<t+45)))continue;/* 쉬는 때가 바뀐 뒤 45분은 남은 손님이 나가고 채워지는 중 */e+=now-aim;n+=aim;if(Math.abs(now-aim)/f.n>Math.abs(worst)){worst=(now-aim)/f.n;wk=f.k+' '+Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}}off[f.k]=e/n}
 const trip=B.units.reduce((n,u)=>n+u.n*u.rows.filter(r=>r.act==='stay').length,0)/B.people,long=B.units.reduce((n,u)=>n+u.n*(u.end-u.start),0)/B.people/D.SEC/60
 const far=Object.entries(off).filter(([k,v])=>Math.abs(v)*at.get(k).n>Math.max(at.get(k).quiet?8:5.5/* 낮에 쉬는 식당 층은 바뀌는 때 앞뒤로 조금 더 어긋남. 층을 여는 순간 life27 level27 이 끈 판의 수에 맞춤 → tools/life_count.cjs */,at.get(k).n*.05)),fail=twice||order||shut||noway||!same||far.length;bad+=!!fail
 console.log(`${fail?'✗':'○'} 한 층 ${st}분: 사람 ${B.people} · 무리 ${B.units.length} · 줄 ${B.units.reduce((n,u)=>n+u.rows.length,0)} · 셈 ${ms.toFixed(0)} ms | 두 곳 ${twice} · 순서 ${order} · 닫은 층 ${shut} · 없는 길 ${noway} · 같은 씨앗 ${same?'같음':'다름'} | 층 사람 수 어긋남 ${far.map(([k,v])=>k+' '+(v*100).toFixed(0)+'%').join(', ')||'5%(작은 층은 여섯 명) 안'}(한때 가장 크게 ${(worst*100).toFixed(0)}% ${wk}) | 한 사람 평균 ${trip.toFixed(1)}개 층, 건물 안 ${long.toFixed(0)}분`)
 // 붐빔: 걷는 1분에 지나는 사람, 줄 셈
 const opening=process.env.OPEN,lines=[],MIN=60*D.SEC,serve=(ev,c,gap,batch,lo,hi)=>{ev.sort((a,b)=>a[0]-b[0]);const free=Array(c).fill(-1e9),W=[];for(const [t,n] of ev)for(let i=0;i<n;i++){let j=0;for(let q=1;q<c;q++)if(free[q]<free[j])j=q;const go=Math.max(t,free[j]);free[j]=go+gap/batch;if(t>=lo&&t<hi)W.push((go-t)/D.SEC)}W.sort((a,b)=>a-b);return W}
 for(const f of F){const R=B.rows(f.k),E={'에스컬 위':[], '에스컬 아래':[], '승강기 타기':[], '승강기 내리기':[], '바깥문':[]}
  for(const {u,r} of R){const i=u.rows.indexOf(r),w=u.rows[i+1];if(r.out==='에스컬')E[w.k===f.up?'에스컬 위':'에스컬 아래'].push([r.b,u.n]);if(r.out==='승강기')E['승강기 타기'].push([r.b,u.n]);if(r.by==='승강기')E['승강기 내리기'].push([r.a,u.n]);if(r.by==='문')E['바깥문'].push([r.a,u.n]);if(r.out==='문')E['바깥문'].push([r.b,u.n])}
  const T=(f.h[2]-f.h[0]-95)/MIN,rate=e=>e.filter(q=>q[0]>=f.h[0]+45&&q[0]<f.h[2]-50).reduce((n,q)=>n+q[1],0)/T,cell=(name,c,gap,b)=>{const e=E[name];if(!e.length||!c)return '';const W=serve(e,c,gap,b||1,opening?f.h[0]-20:f.h[0]+150,opening?f.h[0]+150:f.h[2]-50);if(!W.length)return '';const p=W[Math.floor(W.length*.95)]||0;return `${name} ${rate(e).toFixed(0)}명/분(${opening?'문 연 뒤':'낮'} 대기 95% ${p.toFixed(0)}초·최대 ${W.at(-1).toFixed(0)})`}
  const pass=R.filter(q=>q.r.act==='pass'&&q.r.a<900&&q.r.b>900).reduce((n,q)=>n+q.u.n,0)
  lines.push('   '+[f.k.padEnd(3),cell('에스컬 위',f.esc.upOut,2.9*D.SEC),cell('에스컬 아래',f.esc.downOut,2.9*D.SEC),cell('승강기 타기',LIFTS[f.k]||5,LIFT*D.SEC,BATCH),E['승강기 내리기'].length?`내리기 ${rate(E['승강기 내리기']).toFixed(0)}명/분`:'',E['바깥문'].length?`바깥문 ${rate(E['바깥문']).toFixed(0)}명/분`:'',pass?`오후 3시 지나는 사람 ${pass}`:''].filter(Boolean).join(' · '))}
 console.log(lines.join('\n'))
}
process.exit(bad?1:0)
