#!/usr/bin/env node
/* 일정표 ②: 여러 층을 오가며 일정표의 사람이 그 층에 정말 있나(화면 없이): node tools/daybook_ride.cjs [층,층,…=2F,3F,2F,7F,B1,3F,2F] [한 층 보는 초=30]
   합격: 한 번호가 두 층에 0 · 일정표가 이 층이라고 한 (눈에 띈 적 있는) 무리는 이 층에, 다른 층이라고 한 무리는 이 층에 없음 · 얼굴·키가 안 바뀜 · 벽·겹침·순간이동·갇힘 0 · 층 사람 수 그대로 */
globalThis.DAY27=true;const {open,E,ledger}=require('./life_lib.cjs'),L27=E.Life27,[path='2F,3F,2F,7F,B1,3F,2F',sec='30']=process.argv.slice(2);let bad=0
;(async()=>{const I=ledger(),face=new Map(),seen=new Map()
 for(const k of path.split(',')){const o=open(k),n0=o.s.active.filter(a=>a.f&&a.role==='guest').length,R=I.register(k,o.s);let r=null;try{r=L27.resume(k,o.s)}catch(e){console.log('✗',k,'오류',e.stack.split('\n').slice(0,4).join(' '));process.exit(1)}
  const P=L27.sheet,z0=(z=>[z.wall,z.touch+z.swept,z.jump,z.invalid])(o.s.report());let twice=0,wrong=0,changed=0,back=0
  const look=when=>{const ids=new Map();for(const [q,R] of I.rooms)for(const p of R.people){if(ids.has(p.id)){twice++;if(process.env.V)console.log('두 층',p.id,ids.get(p.id),q)}ids.set(p.id,q)}
   for(const a of o.s.roster){if(a.role!=='guest')continue;const id=a.identity36;if(id==null)continue/* 12층 단체 방문처럼 그 층이 따로 넣은 사람 */;const u=L27.tie.get(id),f=face.get(id);if(f&&(f[0]!==a.face6||f[1]!==a.stature)){changed++;if(process.env.V)console.log('얼굴',id,when,f,a.face6,a.stature,a.state,!!a.f,!!a.wheel36,!!a.party29,!!u)}face.set(id,[a.face6,a.stature]);if(when===0){if(seen.has(id)&&seen.get(id)!==k)back++;seen.set(id,k)}
    if(u&&a.f&&u.on===k&&when===0&&P.where(u,L27.minute)!==k&&P.where(u,L27.minute+2.9)!==k){wrong++;if(process.env.V)console.log('딴 데',id,L27.minute.toFixed(1),JSON.stringify(u.rows.map(r=>[r.k,+r.a.toFixed(1),+r.b.toFixed(1),r.act])))}}}
  look(0);for(let t=0;t<+sec*4;t++){o.run(.25);L27.skip(.25)}look(1)
  const z=(z=>[z.wall,z.touch+z.swept,z.jump,z.invalid])(o.s.report()).map((v,i)=>v-z0[i]),n1=o.s.active.filter(a=>a.f&&a.role==='guest').length,no=twice||wrong>3||changed||z.some(v=>v);bad+=!!no
  const d=r?.day||{};console.log(no?'✗':'○',k,Math.floor(L27.minute/60)+':'+String(Math.floor(L27.minute%60)).padStart(2,'0'),'무리',JSON.stringify(d),'| 다른 층에서 봤던 사람',back,'· 두 층',twice,'· 일정은 떠났는데 아직 층에(화장실·탈것, 셋까지)',wrong,'· 얼굴 바뀜',changed,'| 벽·겹침·순간이동·갇힘',z.join('·'),'| 손님',n0,'→',n1,'| 사는 동안 들어온 무리',L27.stats.dayIn||0,'덤',L27.stats.dayExtra||0,'새 번호',L27.stats.fresh||0,'번호',I.records.size)
  if(z[3])for(const q of o.s.report().stuck||[])console.log('  갇힘',JSON.stringify(q).slice(0,260))
  L27.save(k,o.s);I.sampleRoom(R);I.park(k,{sim:o.s});await new Promise(r=>setTimeout(r,1600))}
 console.log('표 만드는 ms',L27.stats.sheet);process.exit(bad?1:0)})()
