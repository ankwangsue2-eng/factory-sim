// node opposition.cjs
// Isolate the two opposing cars at the eastern S-bend. long6.cjs separately
// exercises all nine vehicles, pedestrians and passengers in the full town.
const fs=require('node:fs'),path=require('node:path')
const input=['model','street','town','life','profiles','people','transit','rider','motion','space','streetsmart','games','afternoon','engine6']
const source=input.map(k=>fs.readFileSync(path.join(__dirname,k+'.js'),'utf8')).join('\n')
 .replace('const drawn=new Image','const drawn={}').replace('function wagon(','function wagon2(')
function trial(){
 seed=3311308543
 vehicles()
 const east=traffic[2],west=traffic[5]
 const eastbound=plan.routes.filter(r=>r.includes(16)),westbound=plan.routes.filter(r=>r.includes(17))
 const bend=a=>a.zones.find(r=>r.z.x===214)
 let passed=0,attempts=0,maxSeconds=0
 if(eastbound.length!==2||westbound.length!==4)throw Error('동쪽 굽은 길 차로 조합 변경')
 for(const e of eastbound)for(const w of westbound){
  for(let shift=-4;shift<=4;shift++)for(let reverse=0;reverse<2;reverse++){
   attempts++
   const context=JSON.stringify({e,w,shift,reverse})
   for(const z of junctions)z.owner=null
   traffic.length=0
   traffic.push(...(reverse?[west,east]:[east,west]))
   for(const a of traffic){
    setRoute(a,a===east?e:w)
    const z=bend(a)
    if(!z)throw Error('통행권 구간 누락 '+context)
    // Independently require both reservation limits to include the whole
    // curve, not only the short junction near (214,179) used in 5-D.
    const outer=placeCar(a,a===east?z.to:z.from)[0],inner=placeCar(a,a===east?z.from:z.to)[0]
    if(outer[0]<240||outer[1]>154||inner[0]>207)throw Error('굽은 길 통행권 범위 부족 '+context)
    a.s=z.from-3-(a===east?max(0,shift):max(0,-shift))*1.65
    a.v=a.speed
    ;[a.pos,a.dir]=placeCar(a,a.s)
   }
   let elapsed=0
   for(let i=1;i<=800;i++){
    for(const a of traffic){
     // End the test leg on the exit straight before a new trip can start.
     if(a.s>bend(a).to+10)continue
     for(const dt of [.04,.01]){
      moveCar(a,dt,i*.05)
      if(carTouch(a.pos,a.dir,a,a===east?west:east))throw Error('차체 충돌 '+context)
      if(traffic.every(b=>b.s>bend(b).from&&b.s<bend(b).to))throw Error('양방향 동시 진입 '+context)
     }
    }
    if(traffic.every(a=>a.s>bend(a).to)){elapsed=i*.05;break}
   }
   if(!elapsed)throw Error('40초 내 통과 실패 '+context)
   passed++;maxSeconds=max(maxSeconds,elapsed)
  }
 }
 console.log(JSON.stringify({attempts,passed,maxSeconds}))
}
const body=source+'\nconst stats={},expressNo=0,paint=new T.MeshBasicMaterial(),mobileStage=new T.Scene(),wagon=()=>{},distantVehicle=()=>null;('+trial.toString()+')();'
new Function('THREE','plan',body)(require('./three.min.js'),require('./plan.json'))
