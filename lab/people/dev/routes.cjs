// Two independent maps and two independent event queues. Compare every 125 ms decision.
const assert=require('node:assert/strict'),fs=require('fs')
const [a,b]=[5,6].map(x=>require('./load.cjs')(x).build())
const result={seed:121921,actors:a.active.length,ticks:14400,checks:0,mismatches:0,fields:['id','x','y','floor','state','due','a','speed','since','role','shop'],maxPositionDelta:0}
for(let i=0;i<result.ticks;i++){
 const f=i%480<240?'B1':'1F'
 a.advance(.125,f,true);b.advance(.125,f,true)
 for(let j=0;j<a.active.length;j++){
  let l=a.active[j],r=b.active[j]
  result.checks++
  let diff=Math.hypot(l.x-r.x,l.y-r.y)
  if(Number.isFinite(diff))result.maxPositionDelta=Math.max(result.maxPositionDelta,diff)
  if(result.fields.some(k=>!Object.is(l[k],r[k]))||String(l.goal)!==String(r.goal)){
   result.mismatches++
   result.first??={time:i*.125,id:l.id,fields:result.fields.filter(k=>!Object.is(l[k],r[k])),from:l.state,to:r.state}
  }
 }
}
const A=a.report(),B=b.report()
result.eventsEqual=JSON.stringify(A.events)===JSON.stringify(B.events)
result.countsEqual=JSON.stringify(A.ledger)===JSON.stringify(B.ledger)
result.reportsEqual=JSON.stringify(A)===JSON.stringify(B)
console.log(result)
fs.writeFileSync('qa/routes.json',JSON.stringify(result,null,1))
assert.equal(result.mismatches,0);assert.ok(result.reportsEqual)
