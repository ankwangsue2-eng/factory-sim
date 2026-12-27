#!/usr/bin/env node
// node tools/people_party_check.cjs B1 26 600 340 [--bench|--kids|--trace]
// 한 층에 처음 들어가는 직원과 손님을 합친 인원. 원본 층·카트·식사 자료 그대로 사용.
const fs=require('fs'),path=require('path'),base=path.resolve(__dirname,'..'),load=n=>fs.readFileSync(path.join(base,n),'utf8')
const [key='B1',seed='26',seconds='600',population='340']=process.argv.slice(2),bench=process.argv.includes('--bench'),trace=process.argv.includes('--trace')
const code=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foods6','foodhall','props6','nav','motion','seats9','family6','party','sim','people']
.filter(n=>fs.existsSync(path.join(base,'lab/people/src/'+n+'.js'))).map(n=>load('lab/people/src/'+n+'.js').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
// 작은 몸짓(moments)은 따로 넣는 것이라 여기서는 안 잼
const G=()=>({paint(){},tallies:null})
const E=new Function(code+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const q=JSON.parse(load('lab/people/floors/'+key+'.json')),w={}
new Function('window',load('lab/gpt/a26/packs/people-body.js'))(w)
const female=Object.values(w.STAFF6_DATA.models).filter(m=>m.sex&&!m.kid).map(m=>m.sex)
if(key!=='7F')new Function('window',load('lab/gpt/a26/packs/people-touch-'+key+'.js'))(w)
const sf=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length+(q.F.hosts?.length||0)+(q.F.patrol?.length||0)
const D={[key]:q.D},P={...q.P,floors:{[key]:q.F}},tic=performance.now()
function start(N){
 const store=q.F.gear?E.createStore6(q.F,{ground:q.ground,floor:key}):null,X=store?.X
 const tc=w.PEOPLE_TOUCH?E.createTouch(w.PEOPLE_TOUCH[key],{onMove:(...v)=>X?.moved(...v)}):null
 const food=key==='B1'?E.createFoodhall(D,P,{ground:q.ground,female:a=>female[a.face6]==='F'}):null
 const sim=E.simulation(D,P,N,Number(seed),bench?false:trace?2:true,null,female,{touch:tc,carry:(a,bag)=>E.carry6(a,{floor:key,bag,female:female[a.face6]==='F',ground:q.ground}),ext:store?E.serve26(store,{ground:q.ground}):undefined,food,kids:process.argv.includes('--kids')})
 return {sim,store,tc,X,food}
}
let guests=Number(population)-sf-(key==='B1'?4:0)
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
 focus(i)
 costs.push(performance.now()-t)
 if(bench){const u=process.cpuUsage(usage);cpu+=(u.user+u.system)/1000}
 if(!bench){if(X?.watch)X.watch(s);inspect(i)}
 if(i%800===0)console.error(key,seed,i/8,s.stats.wall,s.stats.touch,s.stats.swept,s.stats.invalid,s.stats.jump,R.split,R.partyStalls,R.stockErrors,R.mealErrors,(performance.now()-tic).toFixed(1))
}
const z=s.report()
Object.assign(R,{moments:moments.tallies,visible:sampleCount/costs.length,bench,wall:z.wall,touch:z.touch,swept:z.swept,jump:z.jump,invalid:z.invalid,ids:z.badId,peakWait:z.peakWait,sales:z.sales,meals:z.done,food:food?.check(),things:store?.things.audit(),cart:X?.cartStat?.(),freed:X?.freed||0,summary:e?.stats})
const sort=costs.slice().sort((a,b)=>a-b),avg=arr=>arr.reduce((x,y)=>x+y,0)/arr.length
R.ms={cpu:bench?cpu/costs.length:undefined,average:avg(costs),warm:avg(costs.slice(Math.min(400,costs.length>>1))),p50:sort[sort.length>>1],p95:sort[Math.floor(sort.length*.95)],max:sort.at(-1)}
console.log(JSON.stringify(R))
