// Fast deterministic CPU rehearsal of the shipped walking, games and vehicles.
const fs=require('fs'),T=require('./three.min.js'),plan=require('./plan.json')
let files=['model','street','town','life','profiles','people','transit','rider','motion','space','streetsmart','games','afternoon']
let script=files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n').replace('const drawn=new Image','const drawn={}').replace('function wagon(','function wagon2(')+`
const stats={},expressNo=0,paint=new T.MeshBasicMaterial(),mobileStage=new T.Scene(),wagon=()=>{},distantVehicle=()=>null;
lightCycle=()=>{};seed=+(process.argv[3]||3311308543);vehicles();setupVillage();
let last=traffic.map(a=>a.s),idle=last.map(x=>0),stops=last.map(x=>0),logg=[],old=actors.map(a=>a.journeys),waypoints=new Set(),ends=new Set()
let vLog=[],mart=[],rows=[],times=[],count=0,after=Number(process.argv[2])||180
for(let j=0;j<=after*20;j++){
 let t=j/20;personFrame(j?.05:0,t)
 for(let a of traffic)for(let s of [.04,.01])moveCar(a,j?s:0,t)
 if(j%10===0){
 for(let i=0;i<traffic.length;i++){
  const a=traffic[i];idle[i]=abs(a.s-last[i])<.015?idle[i]+.5:0;last[i]=a.s;
  if(stops[i]<idle[i])stops[i]=idle[i]
  if(idle[i]===85)console.log('HELD',t,i,a.pos,a.nodes,a.zones.map(r=>[r.z.x,traffic.indexOf(r.z.owner),r.from,a.s,r.to]),traffic.map((b,l)=>[l,b.pos[0].toFixed(1),b.pos[1].toFixed(1),b.v.toFixed(1)]).filter(z=>dist(a.pos,z.slice(1,3))<20),actors.filter(b=>!b.riding&&dist(a.pos,b.pos)<15).map(b=>[b.index,b.pos,b.from,b.p?.[b.next]]))
 }
 for(let a of actors)if(!a.riding&&a.from!=null){waypoints.add(a.from);if(a.journeys!==old[a.index]){old[a.index]=a.journeys;ends.add(a.from)}}
 if(j%12000===0&&j)console.log('progress',t,stops,traffic.map(a=>a.journeys),waypoints.size,homes4.filter(i=>waypoints.has(i)).length)
 }
 if(j%2===0)mart.push(traffic.map(a=>[a.pos[0],a.pos[1],a.dir,a.v]))
 if(j%2===0)rows.push(actors.map(a=>[...a.pos.slice(0,2),a.riding?2:a.busStep?1:0,a.walk?1:0]))
 if(j%200===0){
 vLog.push([t,...traffic.map(a=>[a.journeys,a.s,a.v])])
 times.push([t,{...actLog}])
}
}
console.log('SUMMARY',JSON.stringify({stops,journeys:traffic.map(a=>a.journeys),idle,visited:waypoints.size,houses:homes4.filter(i=>waypoints.has(i)).length,last:actors.map(a=>[a.index,a.task,a.journeys,a.pos.slice(0,2).map(x=>x.toFixed(1)),a.from]),events:eventCount,actLog}))
let stub=process.argv[4]||'/tmp/extended'
fs.writeFileSync(stub+'-m',JSON.stringify([traffic.map(a=>a.kind),mart]))
fs.writeFileSync(stub+'-p',JSON.stringify(rows))
fs.writeFileSync(stub+'-s',JSON.stringify({stops,journeys:traffic.map(a=>a.journeys),idle,visited:waypoints.size,houses:homes4.filter(i=>waypoints.has(i)).length,events:eventCount,actLog}))
`
new Function('THREE','plan','fs','process',script)(T,plan,fs,process)
