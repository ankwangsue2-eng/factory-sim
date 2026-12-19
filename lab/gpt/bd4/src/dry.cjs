// Fast deterministic CPU rehearsal of the shipped walking, games and vehicles.
const fs=require('fs'),T=require('./three.min.js'),plan=require('./plan.json')
let files=['model','street','town','life','profiles','people','transit','rider','motion','space','streetsmart','games','afternoon']
let script=files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n').replace('const drawn=new Image','const drawn={}').replace('function wagon(','function wagon2(')+`
const stats={},expressNo=0,paint=new T.MeshBasicMaterial(),mobileStage=new T.Scene(),wagon=()=>{},distantVehicle=()=>null;
lightCycle=()=>{};seed=3311308543;vehicles();setupVillage();
let vLog=[],mart=[],rows=[],times=[],count=0,after=Number(process.argv[2])||180
for(let j=0;j<=after*20;j++){
 let t=j/20;personFrame(j?.05:0,t)
 for(let a of traffic)for(let s of [.04,.01])moveCar(a,j?s:0,t)
 if(j%2===0)mart.push(traffic.map(a=>[a.pos[0],a.pos[1],a.dir,a.v]))
 if(j%2===0)rows.push(actors.map(a=>[...a.pos.slice(0,2),a.riding?2:a.busStep?1:0,a.walk?1:0]))
 if(j%200===0){
 vLog.push([t,...traffic.map(a=>[a.journeys,a.s,a.v])])
 times.push([t,{...actLog}])
}
}
console.log('CARS',JSON.stringify(traffic.map((a,i)=>[i,a.nodes,a.pos.slice(0,2).map(n=>+n.toFixed(1)),+a.s.toFixed(1),+a.len.toFixed(1),a.zones.map(z=>[z.z.x,traffic.indexOf(z.z.owner),Math.round(z.from),Math.round(z.to)])])))
console.log('PEOPLE',JSON.stringify(actors.filter(a=>a.walk&&a.index>=12&&a.p).map(a=>[a.index,a.task,a.from,a.p[a.next],a.pos.slice(0,2)])))
fs.writeFileSync('/tmp/motion4',JSON.stringify([traffic.map(a=>a.kind),mart]))
fs.writeFileSync('/tmp/cars4',JSON.stringify(vLog))
console.log(actLog,eventCount,traffic.map(b=>[b.journeys,b.v.toFixed(2)]))
console.log(actors.map(a=>[a.index,a.task,a.journeys,a.pos.slice(0,2).map(v=>v.toFixed(2)).join(','),a.stuck?.toFixed(1)]))
console.log('band',bands,'chalk',chalkGame.cell,peek)
fs.writeFileSync('/tmp/rows4',JSON.stringify(rows))
fs.writeFileSync('/tmp/log4',JSON.stringify(times))
`
new Function('THREE','plan','fs','process',script)(T,plan,fs,process)
