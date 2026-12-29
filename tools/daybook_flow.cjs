#!/usr/bin/env node
/* 일정표대로 사람이 나가면 진짜 걷기가 버티나: node tools/daybook_flow.cjs <층> <머무는 분> [걷는 초=240]
   게임 엔진(life_lib)으로 층을 열고, 일정표가 정한 1분당 나감(에스컬 위·아래·승강기)만큼 혼자 온 손님을 그 문으로 보냄(엔진이 스스로 내보내는 사람은 뺌). 들어오는 사람은 엔진이 나간 만큼 다시 들임.
   승강기는 게임처럼 문마다 LIFT(65)초에 한 번, 그 층 손님이 부를 수 있는 문만. 엔진은 지금 한 번에 한 명만 태우므로 승강기 줄은 지금 게임의 한계로 읽을 것 */
const D=require('../lab/people/src/daybook.js'),{floors}=require('./daybook_check.cjs'),[k,st='6',sec='240']=process.argv.slice(2),F=floors(),B=D.make({floors:F,stay:+st*60,seed:7}),{open}=require('./life_lib.cjs')
const f0=F.find(f=>f.k===k),need={up:0,down:0,lift:0,door:0};for(const {u,r} of B.rows(k))if(r.b>=780&&r.b<1080){const w=u.rows[u.rows.indexOf(r)+1];need[r.out==='문'?'door':r.out==='승강기'?'lift':w.k===f0.up?'up':'down']+=u.n/300*D.SEC}
// lift35.js permit 과 같은 때: 문마다 65초에 한 번 서고, 먼저 한 명 내리고 32초 뒤 한 명 탐
const DOORS={'8F':['W1','B','E1'],'9F':['W1','B','E1'],'10F':['W1','B','E1'],'11F':['B'],'12F':['B'],'13F':['B'],'16F':['B'],'17F':['B']}[k]||['W1','B','E1','S'],cage={},T=()=>o?.s.clock||0
let o=null;if(process.env.LIFT!=='0')globalThis.LIFT27={accept:id=>DOORS.includes(id.split('.')[0])&&(/ 2$/.test(id)||/^S\./.test(id)),open:id=>{const u=(T()+(id.charCodeAt(0)*7+id.charCodeAt(id.length-1)*13)%65)%65;return u<50?1:0},call(){},
 pass(q,enter){if(q.rider)return false;const t=T()+(q.id.charCodeAt(0)*7+q.id.charCodeAt(q.id.length-1)*13)%65,n=Math.floor(t/65),u=t%65,c=cage[q.id]??={},w=enter?'in':'out';if(enter?u>4.5:u<32||u>36.5)return false;if(c[w]===n)return false;c[w]=n;return true}}
o=open(k);const E=o.s.life27,f=o.f,go={up:0,down:0,lift:0,door:0},owed={up:0,down:0,lift:0,door:0},sent=new Map(),wait=[],P={up:[],down:[],lift:[],door:[]};let left=0,maxQ=0,lost=0,short=0,half=null
for(const q of f.moves.filter(q=>q.out&&q.path&&!q.reserve38&&!/^ESC-20/.test(q.id)))P[q.type==='elevator'?'lift':!q.path.at(-1)[2]?'door':q.path.at(-1)[2]>0?'up':'down'].push(q)
o.run(20);const z=()=>{const t=o.s.report();return [t.wall,t.touch+t.swept,t.jump,t.invalid]},z0=z(),n0=o.s.active.filter(a=>a.f===f&&a.role==='guest').length
const kind=q=>Object.keys(P).find(k=>P[k].includes(q)),was=new Map()
for(let i=0;i<+sec;i++){o.run(1);if(i===60){half={...go};wait.length=0;maxQ=0;lost=0}
 for(const a of o.s.roster){const q=a.ride6?.out&&a.ride6.port,p=was.get(a);if(q&&p!==q){const w=kind(q);if(w){go[w]++;left++}if(sent.has(a)){wait.push(i-sent.get(a));sent.delete(a)}}was.set(a,q||null);if(sent.has(a)&&a.f&&!/^(gate|liftWait)$/.test(a.state)&&i-sent.get(a)>3){lost++;sent.delete(a)}}
 for(const w in P){if(!P[w].length)continue;owed[w]+=need[w];const queued=[...sent.keys()].filter(a=>kind(a.slot)===w).length
  while(owed[w]>=1+go[w]+queued+0&&owed[w]-go[w]-[...sent.keys()].filter(a=>kind(a.slot)===w).length>=1){const L=o.s.active.filter(a=>a.role==='guest'&&a.f===f&&!a.party29&&!a.s&&!a.pair&&!(a.chair>=0)&&!a.wc33&&!a.fam6&&!a.wheel36&&!sent.has(a)&&/^(stroll|browse|look|view)$/.test(a.state));if(!L.length){short++;break}
   const a=L[Math.floor(Math.random()*L.length)],q=P[w].slice().sort((p,q)=>Math.hypot(p.out[0]-a.x,p.out[1]-a.y)+6*(p.load||0)-Math.hypot(q.out[0]-a.x,q.out[1]-a.y)-6*(q.load||0))[0];E.release(a);a.trip=null;a.goal=null;if(!E.transfer(a,null,q)){E.walk(a);short++;break}sent.set(a,i)}}
 maxQ=Math.max(maxQ,...f.moves.map(q=>o.s.active.filter(a=>a.slot===q&&/^(gate|liftWait)$/.test(a.state)&&Math.hypot(a.x-q.out?.[0],a.y-q.out?.[1])<4).length))}
const v=z().map((x,i)=>x-z0[i]),m=(+sec-60)/60,n1=o.s.active.filter(a=>a.f===f&&a.role==='guest').length;wait.sort((a,b)=>a-b)
console.log(`${k} ${st}분 · 1분에 나간 사람(일정표): `+Object.keys(P).filter(w=>P[w].length).map(w=>`${{up:'에스컬 위',down:'에스컬 아래',lift:'승강기',door:'바깥문'}[w]} ${((go[w]-half[w])/m).toFixed(0)}(${(need[w]*60).toFixed(0)})`).join(' · ')+` | 마음먹고 탈 때까지 가운데 ${wait[wait.length>>1]}초·95% ${wait[Math.floor(wait.length*.95)]}초 · 문 앞 가장 긴 줄 ${maxQ} · 못 타고 돌아섬 ${lost} | 벽 ${v[0]} 겹침 ${v[1]} 순간이동 ${v[2]} 갇힘 ${v[3]} | 손님 ${n0} → ${n1}`);process.exit()
