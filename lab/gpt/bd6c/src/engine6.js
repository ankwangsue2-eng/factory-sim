// World coordinates are metres. The engine runs without a camera, a GPU or an animation clock.
const ledger6={times:[],paths:[],events:[],people:[],cars:[]}
function post6(t,kind,id,step,dest){
 const a=ledger6.events
 if(a.length>=4096)a.splice(0,1024)
 a.push([+t.toFixed(3),kind,id,step,dest])
}
function engineStep(dt,t){
 if(dt>.0500001){
  for(let d=0;d<dt-1e-8;d+=.05){let h=min(.05,dt-d);engineStep(h,t-dt+d+h)}
  return
 }
 personFrame(dt,t)
 for(let i=0;i<traffic.length;i++){
  const a=traffic[i]
  moveCar(a,min(.04,dt),t)
  if(dt>.04)moveCar(a,dt-.04,t)
  if(ledger6.cars[i]!==a.journeys){ledger6.cars[i]=a.journeys;post6(t,'차량',i,a.journeys,a.nodes?.at(-1))}
 }
 tickGates(dt)
 for(let a of actors){
  if(ledger6.people[a.index]!==a.task){
   ledger6.people[a.index]=a.task
   post6(t,'주민',a.index,a.task,a.p?.at(-1)??a.from)
  }
 }
}
