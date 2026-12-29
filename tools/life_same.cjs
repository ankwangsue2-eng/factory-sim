#!/usr/bin/env node
/* 층을 떠날 때와 돌아왔을 때 한 사람 한 사람을 바로 견줌(화면 없이, 진짜 엔진·번호 장부·옷장):
     DAY27=1 node tools/life_same.cjs 2F:20,3F:60,2F:20,B1:20,7F:60,B1:20      (층:보는 초)
   이어지기가 스스로 세는 값(stats)은 안 믿고, 떠날 때 적어 둔 번호·얼굴·키·옷·봉투·자리·일행을 돌아온 뒤 명부와 견줌.
   합격(0 이어야 함): 잘못 사라짐(일정·목록으로는 이 층에 있어야 하는데 없음) · 얼굴·키·옷 바뀜 · 봉투 잃음 · 너무 멀리 감(흐른 초 × 1.5 m + 3 m 밖) · 두 층에 한 번호 · 일행이 갈라짐 · 이어 돌리는 동안 벽·겹침·순간이동·갇힘
   덤으로 적음: 나간 사람 수(흐른 초로 나올 만한 수와 견줌) · 여는 순간 놓는 데 든 ms. V=1 이면 걸린 사람을 적음. OFF=1 이면 끈 것(층마다 새로) */
const {open,E,ledger}=require('./life_lib.cjs'),L=E.Life27,OFF=process.env.OFF==='1',V=process.env.V==='1',path=(process.argv[2]||'2F:20,3F:60,2F:20').split(',').map(s=>s.split(':')).map(([k,s])=>[k,+(s||20)]);let bad=0
const nm=v=>v.toFixed(0),hyp=Math.hypot
;(async()=>{const I=ledger(true),left=new Map(),face=new Map();let T=0
 for(const [k,sec] of path){
  let o,ms=0,open0=0;try{let t=performance.now();o=open(k,{crowd:!OFF&&globalThis.DAY27});open0=performance.now()-t;I.register(k,o.s);t=performance.now();if(!OFF)L.resume(k,o.s);ms=performance.now()-t}catch(e){console.log('✗',k,'오류(사람이 모두 꺼짐)',e.stack.split('\n').slice(0,5).join(' ← '));process.exit(1)}
  const roster=o.s.roster.filter(a=>a.role==='guest'&&a.identity36!=null),now=new Map(roster.map(a=>[a.identity36,a])),was=left.get(k),kin=a=>!!(a.fam6||a.wheel36||a.kid6),out={}
  const rec=a=>I.records.get(a.identity36),clothes=a=>JSON.stringify(rec(a)?.look??null),where=id=>{const u=L.tie.get(id);if(u&&globalThis.DAY27)return L.sheet.where(u,L.minute);const p=L.where(id);if(p)return p.k;for(const [f,b] of L.book)if(b.rows.has(id))return f;return 'OUT'}
  let twice=0;const at=new Map();for(const [f,R] of I.rooms)for(const p of R.people){if(at.has(p.id))twice++;at.set(p.id,f)}
  let change=[0,0,0];for(const a of roster){const v=[a.face6,a.stature,clothes(a)],w=face.get(a.identity36);if(w)v.forEach((x,i)=>{if(x!==w[i]){change[i]++;if(V)console.log('  바뀜',['얼굴','키','옷'][i],a.identity36,w[i],x,a.state,!!a.party29,kin(a))}});face.set(a.identity36,v)}
  if(was){const dt=T-was.T,n={같은사람:0,나감:0,잘못사라짐:0,멀리감:0,봉투잃음:0,갈라짐:0,가족:0};let far=0,sum=0,cnt=0
   for(const [id,w] of was.rows){const a=now.get(id);if(w.kin){n.가족++;continue}
    if(!a){const q=where(id);if(q===k&&!OFF){n.잘못사라짐++;if(V)console.log('  사라짐',id,w.state,w.f?'층에 있었음':'문밖',JSON.stringify((L.tie.get(id)?.rows||[]).map(r=>[r.k,+r.a.toFixed(1),+r.b.toFixed(1),r.act])),'지금',L.minute.toFixed(1))}else{n.나감++;if(V)console.log('  나감',id,q,w.state,JSON.stringify((L.tie.get(id)?.rows||[]).map(r=>[r.k,+r.a.toFixed(1),+r.b.toFixed(1),r.act,!!r.done])),'떠날 때',was.m.toFixed(1))}continue}
    n.같은사람++;if(w.f&&a.f){const d=hyp(a.x-w.x,a.y-w.y);sum+=d;cnt++;far=Math.max(far,d);if(d>dt*1.5+3){n.멀리감++;if(V)console.log('  멀리',id,d.toFixed(1),w.state,a.state,'일행',w.team?.join(),'몸',a.id)}}
    if(w.bags>(rec(a)?.bags.length||0)){n.봉투잃음++}
    if(w.team&&w.team.every(i=>now.has(i))){const g=a.party29||a.convoy27;if(!g||w.team.some(i=>(now.get(i).party29||now.get(i).convoy27)!==g)){n.갈라짐++;if(V)console.log('  갈라짐',id,w.team.join())}}}
   const all=n.같은사람+n.나감+n.잘못사라짐,fresh=[...now.values()].filter(a=>!was.rows.has(a.identity36)&&!kin(a)).length
   const no=!OFF&&(n.잘못사라짐||n.멀리감||n.봉투잃음||n.갈라짐);bad+=!!no
   console.log(OFF?'·':no?'✗':'○',k,nm(dt)+'초 만에 돌아옴',`떠날 때 ${all}명 → 같은 사람 ${n.같은사람} · 일정대로 나감 ${n.나감} · 잘못 사라짐 ${n.잘못사라짐} | 새 얼굴 ${fresh} | 옮긴 거리 평균 ${cnt?(sum/cnt).toFixed(1):0} m(가장 멀리 ${far.toFixed(1)}) · 너무 멀리 ${n.멀리감} · 봉투 잃음 ${n.봉투잃음} · 갈라진 일행 ${n.갈라짐} · 가족·휠체어(따로) ${n.가족}`)}
  const no=twice||change.some(v=>v);bad+=!!no;const r0=o.s.report(),z0=[r0.wall,r0.touch+r0.swept,r0.jump,r0.invalid];let err=''
  try{for(let t=0;t<sec;t+=.25){o.run(.25);L.skip(.25);T+=.25}}catch(e){err=e.stack.split('\n').slice(0,3).join(' ← ')}
  const r1=o.s.report(),z=[r1.wall,r1.touch+r1.swept,r1.jump,r1.invalid].map((v,i)=>v-z0[i]);bad+=!!(z.some(v=>v)||err)
  console.log(no||z.some(v=>v)||err?'✗':'○',' ',k,'손님',roster.length,'· 두 층에 한 번호',twice,'· 얼굴·키·옷 바뀜',change.join('·'),`· ${sec}초 돌리며 벽·겹침·순간이동·갇힘`,z.join('·'),'· 새 엔진',nm(open0),'ms 놓기',nm(ms),'ms',JSON.stringify(L.stats.cast||{}),err)
  if(z[3]&&V)for(const q of r1.stuck||[])console.log('  갇힘',JSON.stringify(q).slice(0,300))
  left.set(k,{T,m:L.minute,rows:new Map(o.s.roster.filter(a=>a.role==='guest'&&a.identity36!=null).map(a=>[a.identity36,{x:a.x,y:a.y,f:!!a.f,state:a.state,kin:kin(a),bags:rec(a)?.bags.length||0,team:a.party29?.list?.map(b=>b.identity36)||null}]))})
  if(!OFF)L.save(k,o.s);I.sampleRoom(I.rooms.get(k));I.park(k,{sim:o.s});await new Promise(r=>setTimeout(r,1600))}
 console.log(bad?'✗ 걸린 곳 '+bad:'○ 모두 0');process.exit(bad?1:0)})()
