#!/usr/bin/env node
/* 층을 떠났다 돌아와도 같은 사람이 이어 사나: node tools/life_check.cjs [층=2F] [보고 있던 초=40] [떠나 있던 초 … = 0 60 300] [--비율]
   게임이 쓰는 엔진 원본(sim·life27)과 번호 장부(identity36)로 층을 열어 돌리다 닫고(적기), 다른 층을 보고, 새로 열어 이어 놓은 뒤(놓기) 60초를 더 돌림.
   Audit·옷장·일행(2~6층)은 이 시험에 없음 → 화면 시험에서 봄.
   합격: 번호 겹침 0, 안 나간 사람은 모두 같은 번호, 처음 장면과 같은 자리 5 % 아래, 놓자마자 겹침·벽 0, 이어 돌린 60초 동안 겹침·벽·순간이동·갇힘 0 */
const {open,E,ledger}=require('./life_lib.cjs'),[key='2F',look='40',...gaps]=process.argv.slice(2).filter(a=>!a.startsWith('--')),other=key==='3F'?'4F':'3F';let bad=0
const guests=o=>o.s.roster.filter(a=>a.role==='guest')
const word=a=>!a.f?'밖':/^(browse|look)$/.test(a.state)?'고르기':/^(approach|queue|line|pay|bag|xSale)$/.test(a.state)?'계산':/^(toBench|sit)$/.test(a.state)?'앉기':/^(gate|liftWait)$/.test(a.state)?'나가기':/^(meet|waitPair|chat)$/.test(a.state)?'이야기':'걷기'
function overlaps(o){let near=0,wall=0;const L=o.s.active.filter(a=>a.f);for(const a of L){if(!o.f.nav.free(a.x,a.y,a.chair>=0?.17:.25,a.chair)){wall++;if(process.env.V)console.log('벽',a.id,a.role,a.state,a.x,a.y,a.chair)}for(const b of L)if(b.id>a.id&&Math.hypot(a.x-b.x,a.y-b.y)<.5){near++;if(process.env.V)console.log('겹침',a.id,a.role,a.state,b.id,b.role,b.state)}}return [near,wall]}
const tally=o=>{const c={};for(const a of guests(o)){const k=word(a);c[k]=(c[k]||0)+1}return JSON.stringify(c)}
const enter=(I,k)=>{const o=open(k);I.register(k,o.s);return o},leave=(I,o)=>{E.Life27.save(o.key,o.s);I.sampleRoom(I.rooms.get(o.key));I.park(o.key,{sim:o.s})}
const settle=()=>new Promise(r=>setTimeout(r,1600)) // identity36 은 떠나는 층을 1.5초 뒤에 놓음
;(async()=>{
 if(process.argv.includes('--비율')){ // 쭉 돌린 층과, 떠났다 온 층의 하는 일 비율·판 수·나간 사람 수를 견줌
for(const [buy,leaveP,slow] of (process.env.T?JSON.parse(process.env.T):[[,]])){if(slow)globalThis.LIFE_SLOW=slow;globalThis.LIFE_BUY=buy;globalThis.LIFE_LEAVE=leaveP;E.Life27.clear();E.Life27.stats.last27=0
   const I=ledger(),A=enter(I,key);A.run(40);E.Life27.save(key,A.s);const n=()=>{const t=A.s.report(),e=t.events;return [t.sales,Object.entries(e).filter(e=>e[0].startsWith('depart')).reduce((n,e)=>n+e[1],0),(e.look||0),(e.sit||0),(e.view||0)]},s0=n()
   if(!process.env.T){A.run(300);console.log('쭉 돌림',tally(A),'판 수·나감·구경·앉음·거닐다 봄',n().map((v,i)=>v-s0[i]).join(' '))}
   leave(I,A);await settle();const B=enter(I,key),r=E.Life27.resume(key,B.s,300);console.log('이어 놓음',buy,leaveP,slow,tally(B),'판 사람',E.Life27.stats.last27,'나감',r.left,'일 넘긴 수',JSON.stringify(r.did))}
  process.exit()}
 for(const gap of (gaps.length?gaps:['0','60','300']).map(Number)){
  E.Life27.clear();const I=ledger(),A=enter(I,key),first=new Map(guests(A).map(a=>[a.id,[a.x,a.y]]));A.run(+look)
  const was=new Map(guests(A).map(a=>[a.person34,{id:a.id,w:word(a),x:a.x,y:a.y,f:!!a.f,face:a.face6,tall:a.stature}])),was2=new Set(was.keys())
  leave(I,A);await settle();const C=enter(I,other);C.run(5);const there=new Set(guests(C).map(a=>a.person34));leave(I,C);await settle()
  const B=enter(I,key),r=E.Life27.resume(key,B.s,gap);if(!r){console.log('✗ 이어 놓기 안 됨');bad++;continue}
  const L=guests(B),[near,wall]=overlaps(B),ids=new Set(L.map(a=>a.person34));let same=0,init=0,act=0,close=0,inn=0,face=0,came=0
  for(const a of L){if(a.f){inn++;const q=first.get(a.id);if(Math.hypot(a.x-q[0],a.y-q[1])<.6)init++}const w=was.get(a.person34);if(!w){if(there.has(a.person34))came++;continue}same++;if(w.face!==a.face6||w.tall!==a.stature)face++;if(a.f&&w.f&&Math.hypot(a.x-w.x,a.y-w.y)<1.2)close++;if(word(a)===w.w)act++}
  const t0=B.s.report(),z0=[t0.wall,t0.touch,t0.swept,t0.jump,t0.invalid],now=tally(B);let err=null
  try{B.run(60)}catch(e){err=e.stack.split('\n').slice(0,3).join(' ')}
  const t=B.s.report(),z=[t.wall,t.touch,t.swept,t.jump,t.invalid].map((v,i)=>v-z0[i]),tot=B.f.total,real=B.s.active.filter(a=>a.f).length,pc=(a,b)=>(100*a/b).toFixed(0)+'%'
  const no=ids.size!==L.length||same+r.left!==L.length||face||init/inn>.05||near||wall||z.some(v=>v)||err||tot!==real;bad+=!!no
  console.log(no?'✗':'○',key,gap+'초 뒤',`손님 ${L.length} = 같은 사람 ${same} + 나가고 새로 온 사람 ${r.left} · 번호 겹침 ${L.length-ids.size} · 얼굴·키 바뀜 ${face} · 같은 사람 가운데 하던 일 그대로 ${pc(act,same)}, 1.2 m 안 ${pc(close,same)} · 처음 장면과 같은 자리 ${pc(init,inn)}`)
  console.log('    놓을 때 겹침',near,'벽',wall,'못 놓음',r.lost,'·',r.ms.toFixed(0),'ms | 이어 60초: 벽',z[0],'겹침',z[1]+z[2],'순간이동',z[3],'갇힘',z[4],'· 사람 수',tot+'/'+real,err||'',now)
 }
 process.exit(bad?1:0)
})()
