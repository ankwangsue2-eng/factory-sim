const m=require('./load.cjs')(5),sim=m.build(),fs=require('fs')
const seats=[],chat=[],move=[],shop=[],serve=[],orders=[],pa=[]
for(let i=0;i<480;i++){
 sim.advance(.125,'B1',false)
 for(let a of sim.active){
  if(!a.f)continue
  let q=[a.id,+(i/8).toFixed(3),a.state,+a.x.toFixed(2),+a.y.toFixed(2),+a.a.toFixed(2),+a.due.toFixed(2)]
  if(a.since===(i+1)/8||i===0){
    if(a.state==='eat')seats.push(q)
    if(a.state==='chat'&&a.pair?.list[0]===a)chat.push(q.concat(a.pair.list[1]?.id,a.floor))
    if(a.state==='serve')serve.push(q.concat(a.job?.for))
    if(a.state==='order')orders.push(q)
    if(a.state==='look')shop.push(q.concat(+!!a.hasBag))
  }
  if(a.goal&&a.floor==='1F'&&a.role==='guest')move.push(q)
 }
}
fs.writeFileSync('.work/scout.json',JSON.stringify({seats,chat,move,shop,serve,orders}))
for(let l of [seats,chat,move,shop,serve,orders])console.log(l.length,l.slice(0,2))
