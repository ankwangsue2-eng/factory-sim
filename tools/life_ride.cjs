#!/usr/bin/env node
/* --거리 를 붙이면: 거리에서 정문으로 걸어 들어온 사람이 1층 → 다른 층 → 1층으로 와도 같은 번호인가
   에스컬레이터·승강기를 탄 손님이 도착 층의 그 문에서 같은 사람으로 나오나(이어지기 2단계): node tools/life_ride.cjs [층=2F] [갈 층=3F] [보고 있던 초=60]
   화면 없이: 앞 층을 보다가 뒤 층을 열고 30초, 다시 앞 층 30초, 다시 뒤 층. 번호 장부(identity36)를 그대로 씀.
   합격: 앞 층에서 그 층으로 간 사람이 적어도 하나 나오고, 모두 이어진 문으로 나오고, 얼굴·키가 같고, 한 번호가 두 곳에 있지 않고, 두 층 모두 벽·겹침·순간이동·갇힘 0 */
if(process.argv.includes('--일행'))globalThis.LIFE_GO=60 // 일행이 열 배 자주 옮기게(시험을 짧게)
if(process.argv.includes('--일정표'))globalThis.DAY27=true;const {open,E,ledger}=require('./life_lib.cjs'),[A='2F',B='3F',look='60']=process.argv.slice(2).filter(a=>!a.startsWith('--'));let bad=0
const rest=()=>new Promise(r=>setTimeout(r,1600)),L27=E.Life27
;(async()=>{
 const I=ledger(),seen=new Map(),from=new Map()
 const unique=()=>{const h=new Map();let twice=0;for(const [k,R] of I.rooms)for(const r of R.people){if(h.has(r.id)){twice++;console.log('  두 곳에',r.id,h.get(r.id),k)}h.set(r.id,k);if(r.actor&&r.actor.identity36!==r.id)twice++}for(const c of L27.crews)for(const q of c.list)if(h.has(q.r.id)){twice++;console.log('  층에도 일행 목록에도',q.r.id)}for(const q of L27.pool)if(h.has(q.r.id)){twice++;console.log('  층에도 목록에도',q.r.id)}return twice}
 const crews=(o,c0)=>{const G=o.f.party29?.groups||[],wide=G.filter(g=>!g.crew27&&!g.list.some(a=>a.wc33)&&g.list.some(a=>Math.hypot(a.x-g.lead.x,a.y-g.lead.y)>6)).length,mixed=G.filter(g=>!g.crew27&&g.list.some(a=>{const r=I.records.get(a.person34);return !r||r.party.length!==g.list.length||!g.list.every(b=>r.party.includes(b.person34))})).length;if(mixed)bad++;return `· 일행 ${G.length}(옮겨 온 ${(L27.stats.crews||0)-c0}, 지금 타는 중 ${(o.f.crews27||[]).length}, 6 m 넘게 떨어진 ${wide}, 남이 섞인 ${mixed})`}
 async function visit(k,sec){const c0=L27.stats.crews||0
  const o=open(k),R=I.register(k,o.s),n0=L27.rides.length,r=L27.resume(k,o.s),z=o.s.report(),z0=[z.wall,z.touch+z.swept,z.jump,z.invalid];let ok=0,wrong=0,changed=0,near=0
  const met=new Set();const scan=()=>{const mine=L27.rides.slice(n0);for(const a of o.s.roster){if(a.role!=='guest')continue;const id=a.person34,p=seen.get(id);if(p&&(p.face!==a.face6||p.tall!==a.stature))changed++;seen.set(id,{face:a.face6,tall:a.stature})
     const m=mine.find(m=>m.id===id);if(!m||met.has(id))continue
     if(a.ride6&&!a.ride6.out){met.add(id);const q=a.ride6.port,good=m.type==='elevator'?q.id===m.port:Math.hypot(q.path[0][0]-m.end[0],q.path[0][1]-m.end[1])<5;if(good)ok++;else{wrong++;console.log('  문 틀림',JSON.stringify(m),q.id)}}
     else if(a.f){met.add(id);near++}}}
  scan();for(let t=0;t<sec*4;t++){o.run(.25);L27.skip(.25);scan()}const twice=unique(),came=L27.rides.length-n0,e=o.s.report(),v=[e.wall,e.touch+e.swept,e.jump,e.invalid].map((x,i)=>x-z0[i]),no=twice||changed||wrong||v.some(x=>x);bad+=!!no
  console.log(no?'✗':'○',k,'이 층으로 옮겨 온 사람',came,'= 맞는 문에서 나옴',ok,'· 열기 전에 이미 내려 걷는 중',near,'· 아직 타는 중',came-ok-near-wrong,'· 문 틀림',wrong,'· 얼굴 바뀜',changed,'· 두 곳에 있는 번호',twice,'· 벽·겹침·순간이동·갇힘',v.join('·'),crews(o,c0),'· 오가는 사람',L27.pool.length,'새 번호',L27.stats.fresh||0)
  if(v[3])for(const q of e.stuck)console.log('  갇힘',JSON.stringify(q).slice(0,300))
  L27.save(k,o.s);I.sampleRoom(R);I.park(k,{sim:o.s});await rest();return ok}
 if(process.argv.includes('--거리')){
  const o=open('1F'),R=I.register('1F',o.s),A38=[];o.run(5);L27.skip(5)
  for(let i=0;i<12;i++){const a=o.s.admit38({id:900+i,x:303.4,z:27.5,angle:Math.PI,actor:{face6:i%8,stature:.9+.01*i,seed:.1*i,build:1,stride:1,speed:1.1,carry6:[],hasBag:false}});if(a){const id=48000900+i,r=I.add(id,'street38',[id],{},null,a.stature);r.actor=I.tag(r,a);r.home='1F';r.staff=false;r.own=[];R.people.push(r);A38.push([id,a.face6,a.stature])}o.run(4);L27.skip(4)}
  const find=k=>A38.filter(([id,f,h])=>[...I.rooms.values()].some(R=>R.people.some(r=>r.id===id&&r.actor.identity36===id&&r.actor.face6===f&&r.actor.stature===h))).length,pool=()=>A38.filter(([id])=>L27.pool.some(q=>q.r.id===id)).length
  const close=async o=>{L27.save(o.key,o.s);I.sampleRoom(I.rooms.get(o.key));I.park(o.key,{sim:o.s});await rest()},step=async k=>{const o=open(k);I.register(k,o.s);L27.resume(k,o.s);o.run(15);L27.skip(15);return o}
  console.log('거리에서 들어온 사람',A38.length,'· 1층에 있는',find(),'· 옮기는 중',pool());await close(o);const u=await step('2F');console.log('2층을 보는 동안: 2층에 온',find(),'· 옮기는 중',pool());await close(u)
  const v=await step('1F'),n=find(),m=pool(),t=unique(),e=v.s.report();console.log(n+m===A38.length&&!t&&!e.wall&&!e.touch&&!e.jump?'○':'✗','1층에 다시: 1층에 있는',n,'+ 옮기는 중',m,'=',n+m,'/',A38.length,'· 두 곳에 있는 번호',t,'· 벽·겹침·순간이동',e.wall,e.touch+e.swept,e.jump);process.exit(n+m===A38.length&&!t?0:1)}
 let n=0;await visit(A,+look);n+=await visit(B,30);n+=await visit(A,30);n+=await visit(B,30);if(!n){bad++;console.log('✗ 옮겨 온 사람이 하나도 없음')}
 process.exit(bad?1:0)
})()
