// Independent end-effector test. Track a spoon through the food and then to the lips.
// Ignore cups, controller phases, hand gestures and incomplete first/last intervals.
const fs=require('fs'),m=require('./load.cjs')(6),s=m.build(),solve=m.createRig()
const o=new Float32Array(m.ROW),st=new Float32Array(20)
const tip=(n,x=0,y=0,z=0)=>[0,4,8].map(k=>{let j=12*n+k;return o[j+3]+o[j]*x+o[j+1]*y+o[j+2]*z})
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const avg=v=>v.reduce((a,b)=>a+b,0)/v.length,cv=v=>100*Math.sqrt(avg(v.map(x=>(x-avg(v))**2)))/avg(v)
let all=[],per=new Map(),byMeal=new Map(),events=0
const secs=150
for(let n=0;n<30*secs;n++){
 s.advance(1/30,'B1')
 for(let a of s.active){
  if(a.f!==s.frames.B1||a.role!=='guest'||a.state!=='eat')continue
  solve(a,s.clock,o,0,st)
  if((Math.floor(st[18]*.5)%8)!==6||a.sit4<.98)continue
  let q=byMeal.get(a.id)
  if(!q||q.start!==a.since){q={start:a.since,ready:false,prior:null};byMeal.set(a.id,q)}
  const p=tip(18)
  if(distance(p,tip(19,0,.043,0))<=.05)q.ready=true
  if(q.ready&&distance(p,tip(2,0,.056,.102))<=.03){
    q.ready=false;events++
    if(q.prior!==null){
     const delta=(n-q.prior)/30
     if(!per.has(a.id))per.set(a.id,[])
     per.get(a.id).push(delta);all.push(delta)
    }
    q.prior=n
  }
 }
}
const rr=[...per.values()].filter(x=>x.length>=4),cvs=rr.map(cv)
console.log({events,n:all.length,mean:avg(all),cv:avg(cvs),people:rr.length})
const result={secs,events,intervals:all.length,meanSec:avg(all),medianSec:all.sort((x,y)=>x-y)[all.length>>1],minSec:all[0],maxSec:all.at(-1),people:rr.length,cvMean:avg(cvs),summary:rr.map(x=>[x.length,avg(x),cv(x)]),source:'B1, spoon tip enters 5 cm of food and then 3 cm of mouth. Cups excluded.'}
fs.writeFileSync('qa/bites.json',JSON.stringify(result,(k,x)=>typeof x==='number'?+x.toFixed(4):x,1))
