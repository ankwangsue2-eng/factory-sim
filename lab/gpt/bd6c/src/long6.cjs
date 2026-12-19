/*
 * Headless, deterministic test of the shipped pedestrian and traffic decisions.
 * Usage: node long6.cjs 10800 33 /tmp/run33
 * BENCH6=1 separately times just the update, excluding the audit and rendering.
 * Snapshots are cumulative, one at 3600s plus one at the requested duration.
 * No result is extrapolated from a shorter trial. No file is modified inside the project.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sourceDir=process.env.VILLAGE_SRC || __dirname;
const text=n=>fs.readFileSync(path.join(sourceDir,n),'utf8');
const planData=text('plan.json');
const inputs=['model','street','town','life','profiles','people','transit','rider','motion','space','streetsmart','games','afternoon'];
if(fs.existsSync(path.join(sourceDir,'engine6.js')))inputs.push('engine6');
const code=inputs.map(n=>text(n+'.js')).join('\n');
const signature=crypto.createHash('sha256').update(code).update(planData).digest('hex');
const benchmark=process.env.BENCH6==='1';
const seconds=+(process.argv[2]||3600),initialSeed=+(process.argv[3]||3311308543),target=process.argv[4];
if(!Number.isInteger(seconds)||seconds<1||!Number.isInteger(initialSeed))throw Error('정수 초와 정수 난수가 필요합니다.');
function save(data) {
 const r={signature,source:inputs,step:0.05,seed:initialSeed,...data};
 if(target){
  const filename=target+'-'+r.seconds+'.json';
  fs.writeFileSync(filename+'.tmp',JSON.stringify(r));fs.renameSync(filename+'.tmp',filename)
 }else console.log(JSON.stringify(r));
 const summary={seconds:r.seconds,seed:r.seed,cars:r.longCars,people:r.longWalkers,carHold:Math.max(...r.carHold),
  walkHold:Math.max(...r.walkHold),streets:r.alleyHits,total:r.alleyTotal,houses:r.houses,
  collisions:r.collisions,roving:r.roving,ledgerErrors:r.ledgerErrors,slow:r.slowWalkers};
 console.error(JSON.stringify(summary))
}
function trial(){

 lightCycle=()=>{};seed=initialSeed;vehicles();setupVillage();
 const timings=benchmark?new Float64Array(seconds*20):null;
 function benchmarkAt(t){
  if(!timings)return null
  const ignore=t>40?400:0,ms=timings.slice(ignore,20*t).sort(),n=ms.length,p=q=>+ms[Math.ceil(q*n)-1].toFixed(4)
  return {node:process.version,warmupSeconds:ignore/20,samples:n,meanMS:+(ms.reduce((x,y)=>x+y,0)/n).toFixed(4),
    medianMS:p(.5),p95MS:p(.95),p99MS:p(.99),maxMS:p(1),over2ms:ms.filter(x=>x>2).length}
 }
 const useEngine=typeof engineStep==='function';
 function rawStep(dt,t){
  if(useEngine){engineStep(dt,t);return}
  personFrame(dt,t);if(typeof tickGates==='function')tickGates(dt);
  for(const a of traffic){moveCar(a,dt ? .04 : 0,t);moveCar(a,dt ? .01 : 0,t)}
 }
 const short=v=>Math.round(v*100)/100,xy=a=>[short(a.pos[0]),short(a.pos[1])],homeSet=new Set(homes4),houseVisits=new Set();
 const alleys=plan.w.alleys||[],ending=new Map(),first=new Map(),touches=new Set(),alleyEdges=new Map();
 const key=(a,b)=>Math.min(a,b)*nodes.length+Math.max(a,b);
 let maxRun=2;
 for(let {id,route:r} of alleys){
  if(!r||r.length<2)throw Error('두 점 이상인 통행 구간 필요 '+id);
  maxRun=Math.max(maxRun,r.length);
  for(let line of [r,[...r].reverse()]){
   const last=line.at(-1);if(!ending.has(last))ending.set(last,[]);
   ending.get(last).push([id,line])
  }
  for(let j=1;j<r.length;j++){
   if(!paths[r[j-1]].some(q=>q[0]===r[j]))throw Error('도보선 단절 '+id+' '+r[j-1]+' → '+r[j]);
   const k=key(r[j-1],r[j]);if(!alleyEdges.has(k))alleyEdges.set(k,[]);
   alleyEdges.get(k).push(id)
  }
 }
 // Test the realised sequence, never an intended itinerary or a proximity hit on an adjacent street.
 const navNodes=typeof serviceLane==='function'?nodes.map(p=>serviceLane(p)):nodes;
 const ps=actors.map(a=>({id:a.index,path:[],last:null,prev:a.pos,walking:false,
  distance:0,seen:new Set(),task:null,tasks:0,startCount:0,reached:0,nodes:0,
  anchor:null,since:0,dwell:0,hold:0,minutes:[],minX:1e9,maxX:-1e9,minY:1e9,maxY:-1e9,minuteWalk:0,minuteGuest:0,
  ride:0,boarding:0,peakRide:0,peakBoard:0,minutesOnStreet:0,busBoard:0,eastStarts:0,prevBus:!!a.riding}));
 const cs=traffic.map(a=>({s:a.s,hold:0,elapsed:0,peak:0,length:0,minute:0,prevDistance:0}));
 const startedInBus=actors.filter(a=>a.riding).length;
 let ledgerErrors=0,peopleInBus=startedInBus;
 const witnesses=[],examples={},collisions={pairs:0,pedCar:0,carPair:0},extents=[];
 const maxSample=24;
 function problem(k,t,a,b){
  if(!collisions[k]) examples[k]={t,a,b,pos:xy(k==='carPair'?traffic[a]:actors[a]),posB:xy(k==='pairs'?actors[b]:traffic[b])};
  collisions[k]++
 }
 for(let a of traffic)extents.push({w:a.kind===3?1.225:a.kind===2?.855:.84,h:a.kind===3?5.255:a.kind===2?2.31:2.21,x:0,y:0,u:0,v:0});
 // Independent oriented rectangle overlap and Euclidean distance to rectangle.
 // Thresholds equal inspect/hour.py. Boarding and alighting passengers are assigned to the bus.
 function collisionStep(t){
  for(let i=0;i<traffic.length;i++){
   const a=traffic[i],c=extents[i];
   c.x=a.pos[0];c.y=a.pos[1];c.u=cos(a.dir);c.v=sin(a.dir);
   for(let j=0;j<i;j++){
    const z=extents[j],x=c.x-z.x,y=c.y-z.y;
    if(abs(x)>12||abs(y)>12)continue;
    let u=abs(c.u*z.u+c.v*z.v),v=abs(c.u*z.v-c.v*z.u);
    if(abs(x*c.u+y*c.v)>c.h+z.h*u+z.w*v||abs(y*c.u-x*c.v)>c.w+z.w*u+z.h*v||
       abs(x*z.u+y*z.v)>z.h+c.h*u+c.w*v||abs(y*z.u-x*z.v)>z.w+c.w*u+c.h*v)continue;
    problem('carPair',t,i,j)
   }
  }
  for(let i=0;i<actors.length;i++){
   const a=actors[i];
   if(a.riding||a.busStep)continue;
   let x=a.pos[0],y=a.pos[1];
   for(let j=0;j<i;j++){
    let b=actors[j],dx=x-b.pos[0];if(abs(dx)>=.35||b.riding||b.busStep)continue;
    let dy=y-b.pos[1];if(dx*dx+dy*dy<.35*.35)problem('pairs',t,i,j)
   }
   for(let j=0;j<extents.length;j++){
    const b=extents[j];let dx=x-b.x,dy=y-b.y;if(abs(dx)>6||abs(dy)>6)continue;
    let l=max(0,abs(dx*b.u+dy*b.v)-b.h),w=max(0,abs(dy*b.u-dx*b.v)-b.w);
    if(l*l+w*w<=.284*.284)problem('pedCar',t,i,j)
   }
  }
 }
 function arrived(p,a,t){
  const j=a.from;
  if(a.riding||a.busStep||j==null){p.path.length=0;p.last=null;return}
  if(p.last===j)return;
  const n=navNodes[j];if(!n||abs(a.pos[0]-n[0])>.67||abs(a.pos[1]-n[1])>.67||dist(a.pos,n)>.67)return;
  if(homeSet.has(j))houseVisits.add(j);
  p.nodes++;p.reached+=Number(j===a.goal);
  if(p.last!=null){
   const hits=alleyEdges.get(key(j,p.last));
   if(hits)for(const id of hits){p.seen.add(id);touches.add(id)}
  }
  p.last=j;p.path.push(j);if(p.path.length>maxRun)p.path.shift();
  if(!ending.has(j))return;
  for(const [id,line]of ending.get(j)){
   if(first.has(id)||p.path.length<line.length)continue;
   let n=p.path.length-line.length,i=0;while(i<line.length&&line[i]===p.path[n+i])i++;
   if(i===line.length)first.set(id,[t,p.id,line[0],j])
  }
 }
 function sample(t){
  let present=0,busCount=0;
  for(let i=0;i<traffic.length;i++){
   const a=traffic[i],r=cs[i],delta=abs(a.s-r.s);
   if(!Number.isFinite(delta)||!Number.isFinite(a.pos[0]+a.pos[1]))throw Error('invalid vehicle '+i+' '+t);
   if(t){
    r.elapsed=delta<.015?r.elapsed+.5:0;
    if(a.s>=r.s)r.length+=a.s-r.s;
    if(r.elapsed>r.hold){r.hold=r.elapsed;r.peak=t;r.loc=xy(a)}
   }
   r.s=a.s;
   if(t&&t%60===0){r.minute=r.length-r.prevDistance;r.prevDistance=r.length}
  }
  for(let i=0;i<actors.length;i++){
   const a=actors[i],p=ps[i],q=a.pos,x=q[0],y=q[1];
   if(!Number.isFinite(x+y)||a.index!==i)throw Error('invalid person '+i+' '+t);
   if(a.riding||a.busStep?.exit)busCount++;else present++;
   if(!p.prevBus&&a.riding)p.busBoard++;p.prevBus=!!a.riding;
   if(t){
    p.ride=a.riding?p.ride+.5:0;p.boarding=a.busStep?p.boarding+.5:0;
    p.peakRide=max(p.peakRide,p.ride);p.peakBoard=max(p.peakBoard,p.boarding)
   }
   const active=!(a.game||a.shop||a.sit||a.riding||a.busStep);
   if(a.task!==p.task){p.tasks++;p.task=a.task}
   if(!p.walking&&a.walk&&active){p.startCount++;if(nodes[a.goal]?.[0]>150)p.eastStarts++}
   p.walking=a.walk&&active;
   if(active&&p.active){
    const len=dist(q,p.prev);p.distance+=len;p.minuteWalk+=len;
    if(len>1.75&&witnesses.length<maxSample)witnesses.push([t,i,short(len),xy(a)])
   }
   if(active){
    p.minuteGuest+=t ? .5 : 0;
    p.minX=min(x,p.minX);p.minY=min(y,p.minY);p.maxX=max(x,p.maxX);p.maxY=max(y,p.maxY);
    if(!p.anchor||dist(q,p.anchor)>1){p.since=t;p.anchor=q}
    p.dwell=t-p.since;
    if(p.dwell>p.hold){p.hold=p.dwell;p.peak=t;p.loc=xy(a);p.reason=a.task;p.at=a.from;p.to=a.p?.[a.next]?.slice(0,2).map(short)}
   }else {p.anchor=null;p.dwell=0}
   p.prev=q;p.active=active;
   if(t&&t%60===0){
    p.minutes.push([short(p.minuteWalk),short(p.minuteGuest),p.minuteGuest?short(hypot(p.maxX-p.minX,p.maxY-p.minY)):0]);
    if(p.minuteGuest>=30)p.minutesOnStreet++;
    p.minuteWalk=p.minuteGuest=0;p.minX=p.minY=1e9;p.maxX=p.maxY=-1e9
   }
  }
  peopleInBus=busCount;
  if(t%1===0&&(actors.length!==38||traffic.length!==9||present+busCount!==38||startedInBus+eventCount.rides-eventCount.alights!==busCount))ledgerErrors++
 }
 function snapshot(t){
  let summary=ps.map(p=>{
   const last=p.minutes.at(-1),recent=p.minutes.slice(floor(p.minutes.length/2)),travel=recent.filter(v=>v[1]>=30);
   let slow=travel.filter(v=>v[0]<5||v[2]<2).length;
   return {id:p.id,choices:p.startCount,arrivals:p.reached,steps:p.nodes,alleyCount:p.seen.size,
    walked:short(p.distance),taskChanges:p.tasks,walkingMinutes:p.minutesOnStreet,eastStarts:p.eastStarts,
    backHalfSlow:slow,backHalfActive:travel.length,since:p.hold?p.peak-p.hold:null,peak:p.hold,where:p.loc,
    peakRide:p.peakRide,peakBoard:p.peakBoard,
    reason:p.reason,from:p.at,to:p.to,still:p.dwell,boarded:p.busBoard,task:p.task,
    finalMinute:last||[],x:short(actors[p.id].pos[0]),y:short(actors[p.id].pos[1])}
  });
  let roving=summary.filter(p=>p.walked>300&&p.alleyCount>=2).map(p=>p.id);
  let longWalkers=summary.filter(p=>p.peak>=90).map(p=>p.id);
  const longRiders=summary.filter(p=>p.peakRide>=300||p.peakBoard>8).map(p=>p.id);
  let slowWalkers=summary.filter(p=>p.backHalfActive>=5&&p.backHalfSlow*2>=p.backHalfActive).map(p=>p.id);
  let longCars=cs.map((c,i)=>c.hold>=180?i:-1).filter(i=>i>=0);
  let lostCars=cs.map((c,i)=>c.elapsed>=120?i:-1).filter(i=>i>=0);
  let carSummary=cs.map((c,i)=>({id:i,completed:traffic[i].journeys,peak:c.hold,at:c.peak,where:c.loc,still:c.elapsed,travel:short(c.length),lastMinute:short(c.minute)}));
  let missing=alleys.filter(z=>!first.has(z.id)).map(z=>z.id);
  let pass=useEngine&&!longCars.length&&!lostCars.length&&!longWalkers.length&&!slowWalkers.length&&!longRiders.length&&!ledgerErrors&&
   !Object.values(collisions).some(v=>v)&&!witnesses.length&&carSummary.every(v=>v.completed>0)&&alleys.length>0&&!missing.length;
  save({seconds:t,timing:benchmarkAt(t),useEngine,pass,ledgerErrors,ledgerSamples:floor(t)+1,peopleInBus,startedInBus,
    collisionSamples:10*t+1,collisions,examples,jumps:witnesses,district:typeof districtLog==='object'?{...districtLog}:null,events:{...eventCount},counts:{...actLog},summary,carSummary,
    roving,longCars,lostCars,longWalkers,slowWalkers,longRiders,walkHold:ps.map(p=>p.hold),carHold:cs.map(c=>c.hold),
    houses:houseVisits.size,homes:homeSet.size,alleyTotal:alleys.length,alleyHits:first.size,missing,
    alleyAnyEdge:touches.size,alleyVisit:Object.fromEntries(first)})
 }
 for(let j=0;j<=seconds*20;j++){
  let t=j/20;
  const start=timings?performance.now():0;
  rawStep(j ? .05 : 0,t);
  if(timings&&j)timings[j-1]=performance.now()-start;
  for(let i=0;i<actors.length;i++)arrived(ps[i],actors[i],t);
  if(j%2===0)collisionStep(t);
  if(j%10===0)sample(t);
  if(j===seconds*20||j===72000)snapshot(t)
 }
}
const body=code.replace('const drawn=new Image','const drawn={}').replace('function wagon(','function wagon2(')+'\nconst stats={},expressNo=0,paint=new T.MeshBasicMaterial(),mobileStage=new T.Scene(),wagon=()=>{},distantVehicle=()=>null;('+trial.toString()+')();';
new Function('THREE','plan','seconds','initialSeed','save','benchmark',body)(require('./three.min.js'),JSON.parse(planData),seconds,initialSeed,save,benchmark)
