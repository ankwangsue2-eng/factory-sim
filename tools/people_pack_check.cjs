#!/usr/bin/env node
// 몸이 닿게 뭉친 사람 재기: node tools/people_pack_check.cjs <층> <시작값> <초> [인원]
// 같은 일행·가족·마주한 직원을 뺀, 서로 모르는 서 있거나 걷는 사람 사이가 0.6 m(줄은 0.5 m) 아래인 짝과, 0.75 m 아래로 이어진 5명 넘는 덩어리(줄 빼고)를 1초마다 셈.
// 한도(넘으면 불합격): 0.6 m 아래 짝 = 사람 100명당 한 순간 2쌍, 덩어리 = 한 순간 0.5개
const fs=require('fs'),path=require('path'),base=path.resolve(__dirname,'..'),load=n=>fs.readFileSync(path.join(base,n),'utf8')
const [key='B1',seed='26',seconds='600',population='0']=process.argv.slice(2),bench=process.argv.includes('--bench'),trace=process.argv.includes('--trace')
const code=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foods6','foodhall','props6','nav','motion','seats9','family6','party','sim','people']
.filter(n=>fs.existsSync(path.join(base,'lab/people/src/'+n+'.js'))).map(n=>load('lab/people/src/'+n+'.js').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
// 작은 몸짓(moments)은 따로 넣는 것이라 여기서는 안 잼
const G=()=>({paint(){},tallies:null})
const E=new Function(code+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const q=JSON.parse(load('lab/people/floors/'+key+'.json')),w={}
new Function('window',load('lab/gpt/a26/packs/people-body.js'))(w)
const female=Object.values(w.STAFF6_DATA.models).filter(m=>m.sex&&!m.kid).map(m=>m.sex)
if(/^(B1|[1-6]F)$/.test(key))new Function('window',load('lab/gpt/a26/packs/people-touch-'+key+'.js'))(w)
const sf=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length+(q.F.hosts?.length||0)+(q.F.patrol?.length||0)
const D={[key]:q.D},P={...q.P,floors:{[key]:q.F}},tic=performance.now()
function start(N){
 const store=q.F.gear?E.createStore6(q.F,{ground:q.ground,floor:key}):null,X=store?.X
 const tc=w.PEOPLE_TOUCH?E.createTouch(w.PEOPLE_TOUCH[key],{onMove:(...v)=>X?.moved(...v)}):null
 const food=key==='B1'?E.createFoodhall(D,P,{ground:q.ground,female:a=>female[a.face6]==='F'}):null
 const sim=E.simulation(D,P,N,Number(seed),bench?false:trace?2:true,null,female,{touch:tc,carry:(a,bag)=>E.carry6(a,{floor:key,bag,female:female[a.face6]==='F',ground:q.ground}),ext:store?E.serve26(store,{ground:q.ground}):undefined,food,kids:process.argv.includes('--kids')})
 return {sim,store,tc,X,food}
}
let guests=Number(population)?Number(population)-sf-(key==='B1'?4:0):q.guests/* 안 적으면 게임에 든 수 그대로 */
let {sim:s,store,tc,X,food}=start(guests)
const f=s.frames[key],e=f.party29,groups=e?.groups||[],size=groups.reduce((n,g)=>n+g.list.length,0)
console.error('start',key,seed,s.roster.length,guests,s.roles,groups.length,size,(performance.now()-tic).toFixed(0))
const R={key,seed:+seed,seconds:+seconds,start:s.roster.length,guests,groups:groups.length,grouped:size,kids:groups.filter(g=>g.child).length,split:0,gap:0,gapTime:0,stockErrors:0,mealErrors:0,partyStalls:0,maxStay:0,minOnFloor:s.roster.length,details:[]}
const held=new Map(),costs=[],remain=groups.map(()=>0)
function inspect(i){
 R.minOnFloor=Math.min(R.minOnFloor,f.total)
 for(let k=0;k<groups.length;k++){
   const g=groups[k],L=g.list;let d=0
   for(let j=0;j<L.length;j++){
     const a=L[j];let o=held.get(a)
     if(!o||(a.x-o.x)**2+(a.y-o.y)**2>.15){o={x:a.x,y:a.y,i};held.set(a,o)}
     R.maxStay=Math.max(R.maxStay,(i-o.i)*.125)
     if(i-o.i===241){if(trace)console.error('still',i/8,g.id,a.id,a.x,a.y,a.intent29);R.partyStalls++;if(R.details.length<10)R.details.push([i/8,g.id,a.id,a.x,a.y])}
     for(let h=0;h<j;h++)d=Math.max(d,(a.x-L[h].x)**2+(a.y-L[h].y)**2)
   }
   R.gap=Math.max(R.gap,Math.sqrt(d))
   const count=remain[k]=d>36?remain[k]+1:0
   R.gapTime=Math.max(R.gapTime,count/8);if(count===80){R.split++;if(R.details.length<10)R.details.push(['split',i/8,g.id])}
 }
 if(store&&i%8===0&&!store.things.audit().ok)R.stockErrors++
 if(food&&i%80===0&&!food.check().ok)R.mealErrors++
}
// 390×844, 세로 16 m, 30초마다 다른 통로를 내려다본다. 화면 밖도 판정은 매 틱.
const moments=G(f,+seed)
const visible=[],desk=f.p.walk
let sampleCount=0,cpu=0
function focus(i){
 const p=desk[Math.floor(i/240)*7%desk.length]
 visible.length=0
 for(const a of s.active)if(a.f===f&&Math.abs(a.rx-p[0])<4.95&&Math.abs(a.ry-p[1])<11)visible.push(a)
 s.focus29?.(f,visible);moments.paint(visible,s.clock);sampleCount+=visible.length
}
const P7={n:0,pair:0,tight:0,big:0,max:0,up:0,at:new Map(),who:{}}
const LINE7=/^(line|queue|returnWait|passWait|rackWait|pay|menu)$/
const SPOT7=(()=>{const m=new Map();for(const q of [...(f.p.rests||[]),...f.p.walk]){const p=q.q||q.seat||q;const k=Math.round(p[0]/9)*9+','+Math.round(p[1]/9)*9;if(!m.has(k))m.set(k,{p,n:0,miss:0})}return m})()
const LAND7=(f.moves||[]).filter(m=>m.type==='escalator').flatMap(m=>[m.into,m.out]).filter(Boolean)
function pack(){P7.n++
 {const S=s.active.filter(a=>a.f===f&&!a.goal&&!a.ride6&&!a.wc33&&!(a.sit4>.3)&&!(a.chair>=0)&&a.role==='guest'&&!LINE7.test(a.state));// 멈춰 선 손님
  for(const a of S){if(!a.party29&&LAND7.some(p=>Math.hypot(p[0]-a.rx,p[1]-a.ry)<2.5))P7.land=(P7.land||0)+1
   const m=S.filter(b=>Math.hypot(b.rx-a.rx,b.ry-a.ry)<1.6).length;if(m>4)P7.four=(P7.four||0)+1/m}}
 for(const c of s.active)if(c.f===f&&c.role==='patrol'&&(c.kind6==='시설'||c.kind6==='배송')){P7.cart=(P7.cart||0)+1;const w=c.armr7??c.ra,x=c.rx+.44*Math.cos(w),y=c.ry-.44*Math.sin(w);for(const b of s.active)if(b!==c&&b.f===f&&!b.ride6&&Math.hypot(b.rx-x,b.ry-y)<.4)P7.hit=(P7.hit||0)+1}
 for(const v of SPOT7.values())if(!s.active.some(a=>a.f===f&&Math.hypot(a.x-v.p[0],a.y-v.p[1])<6))v.miss++
 const L=s.active.filter(a=>a.f===f&&!a.ride6&&!a.wc33&&!(a.sit4>.3)&&!(a.chair>=0&&!a.goal)),up=L.map((_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};P7.up+=L.length
 for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],dx=a.rx-b.rx,dy=a.ry-b.ry;if(Math.abs(dx)>.75||Math.abs(dy)>.75)continue;const d=Math.hypot(dx,dy);if(d>=.75)continue
  const kin=a.fam6&&a.fam6===b.fam6||a.party29&&a.party29===b.party29||a.pair&&a.pair===b.pair||a.s&&(a.s===b.s||a.s.cash===b||b.s?.cash===a),wait=LINE7.test(a.state)&&LINE7.test(b.state);if(d<(wait?.5:.6)&&!kin){P7.pair++;if(!a.goal&&!b.goal&&!(a.party29||b.party29))P7.still=(P7.still||0)+1;{const g=Math.round(((a.rx+b.rx)/2)/2)*2+','+Math.round(((a.ry+b.ry)/2)/2)*2;(P7.pl??={})[g]=(P7.pl[g]||0)+1}if(d<.54)P7.tight++;const k=[a,b].map(v=>(v.party29?'일행/'+(v.party29===a.party29&&v.party29===b.party29?'같은':'딴')+(v.intent29||''):v.role+'/'+v.state)).sort().join(' + ');P7.who[k]=(P7.who[k]||0)+1}
  if(!wait)up[root(i)]=root(j)}
 const C=new Map();L.forEach((a,i)=>{const r=root(i);if(!C.has(r))C.set(r,[]);C.get(r).push(a)})
 for(const g of C.values())if(g.length>=5){P7.big++;P7.max=Math.max(P7.max,g.length);const x=g.reduce((n,a)=>n+a.rx,0)/g.length,y=g.reduce((n,a)=>n+a.ry,0)/g.length,k=Math.round(x/3)*3+','+Math.round(y/3)*3,v=P7.at.get(k)||{t:0,max:0,st:{}};v.t++;v.max=Math.max(v.max,g.length);for(const a of g){const q=a.party29?'일행':a.role+'/'+a.state;v.st[q]=(v.st[q]||0)+1};P7.at.set(k,v)}}
{let n=0;for(const c of s.active)if(c.role==='patrol'&&n++<3)c.kind6='시설'}// 화면에서는 audit36 이 시설·배송 직원을 넣음 → 도는 직원 셋을 손수레 직원으로 침
s.advance(0,key,true);focus(0)
for(let i=1;i<=+seconds*8;i++){
 let usage=bench?process.cpuUsage():null,t=performance.now()
 s.advance(.125,key,true)
 if(food)food.hands(s.clock)
 if(tc){
  tc.advance(s.clock)
  for(const [id,q] of tc.acts){const a=s.roster[id-1];a.reach6=q.sample(s.clock,a.reach6||{})}
  if(i%80===0)for(const q of tc.needs(s.clock,45))tc.fill(q)
 }
 focus(i);if(i>480&&i%8===0)pack()
 costs.push(performance.now()-t)
 if(bench){const u=process.cpuUsage(usage);cpu+=(u.user+u.system)/1000}
 if(!bench){if(X?.watch)X.watch(s);inspect(i)}
}
const z=s.report();const T=P7.n||1;const top=[...P7.at].sort((a,b)=>b[1].t-a[1].t).slice(0,8).map(([k,v])=>[k,v.t,v.max,Object.entries(v.st).sort((a,b)=>b[1]-a[1]).slice(0,4).map(q=>q.join(':')).join(' ')]);R.pack={'늘빈곳':[...SPOT7].filter(([,v])=>v.miss>P7.n*.9).map(q=>q[0]).join(' '),'빈비율':+([...SPOT7.values()].reduce((n,v)=>n+v.miss,0)/P7.n/SPOT7.size).toFixed(2),'에스컬앞선':+((P7.land||0)/T).toFixed(2),'4명넘은자리':+((P7.four||0)/T).toFixed(2),'손수레 잰 수':P7.cart||0,'손수레 뚫음':P7.hit||0,'서로0.6아래짝/순간':+(P7.pair/T).toFixed(2),'100명당':+(P7.pair/P7.up*100).toFixed(2),'둘다선짝':+((P7.still||0)/T).toFixed(2),짝자리:Object.entries(P7.pl||{}).sort((a,b)=>b[1]-a[1]).slice(0,8).map(q=>q.join(':')).join(' '),'0.54아래':+(P7.tight/T).toFixed(2),'덩어리/순간':+(P7.big/T).toFixed(2),'가장큰':P7.max,'서있는사람':+(P7.up/T).toFixed(0),자리:top,짝:Object.entries(P7.who).sort((a,b)=>b[1]-a[1]).slice(0,8)}
Object.assign(R,{moments:moments.tallies,visible:sampleCount/costs.length,bench,wall:z.wall,touch:z.touch,swept:z.swept,jump:z.jump,invalid:z.invalid,ids:z.badId,peakWait:z.peakWait,sales:z.sales,meals:z.done,food:food?.check(),things:store?.things.audit(),cart:X?.cartStat?.(),freed:X?.freed||0,summary:e?.stats})
const sort=costs.slice().sort((a,b)=>a-b),avg=arr=>arr.reduce((x,y)=>x+y,0)/arr.length
R.ms={cpu:bench?cpu/costs.length:undefined,average:avg(costs),warm:avg(costs.slice(Math.min(400,costs.length>>1))),p50:sort[sort.length>>1],p95:sort[Math.floor(sort.length*.95)],max:sort.at(-1)}
const q7=R.pack,bad=q7['100명당']>2||q7['덩어리/순간']>.5;console.log((bad?'불합격 ':'합격 ')+key,JSON.stringify({...q7,wall:R.wall,touch:R.touch,갇힘:R.invalid,일행멈춤:R.partyStalls,갈라짐:R.split,판매:R.sales,식사:R.meals,ms:+R.ms.average.toFixed(2)}));process.exitCode=bad?1:0