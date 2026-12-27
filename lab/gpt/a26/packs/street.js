/* AN'S | a26 surface traffic. Classic script, pure SI calculations.
   Coordinates in the site's X/Z frame. yaw is rotation around +Y from +Z.
   Road and portal measurements: a26 main 4d6b1fa9. mix25 and hourly demand
   are estimates for staging. No renderer, timers, I/O or basement simulation. */
(function (host) {
'use strict'
const {max,min,abs,sin,cos,atan,atan2,sqrt,PI,floor}=Math
const H=PI/2, Hz=30, dt=1/Hz, clamp=v=>v<0?0:v>1?1:v
const X0=190,X1=425, curb=77.125
const lanes=[curb,80.375,83.625,86.875,92.125,95.375,98.625,101.875]
const cross=[238.75,300,370.9]
const phases=['go','amber','allred','walk','allred'],seconds=[24,4,1.5,25,1.5]
const phaseTicks=seconds.map(x=>x*Hz)
const streetMap={
  bounds:[218,-112,397,111],ends:[X0,X1],lanes,cross,road:[75.5,103.5],
  median:[88.5,90.5],barNear:4.7,barFar:4.3,zebraHalf:2.25,
  inRamp:[240.5,275.5,-91.35,-80.45],outRamp:[242.5,253.4,40,73],
  staffRamp:[350,374.8,64.5,71],gate:[300,28],westRoad:[226,235,-112,73],
  freightYard:[290,310,-75,-60],
  // Stop references along the north curb and the unmarked north service access.
  proposed:{taxi:[311,curb],bus:[279,curb],bike:[354,curb],
            dock:[296.5,-72.8],truckEntry:[280.5,-112],truckExit:[296.5,-112]},
  ports:{guestIn:[[275.5,-3.73,-83.175],[275.5,-3.73,-88.625]],
         guestOut:[245.45,-3.73,40],staffIn:[350,-2.58,66.125]}
}
// Per-hour demand. Time, each through lane, curb through, visitors in, visitors out,
// staff, buses, taxis, couriers, freight. Linear interpolation across local midnight.
const daily=[
  [0,52,8,0,8,2,2,5,4,1],[4,26,5,0,1,3,0,2,2,3],
  [6,90,13,0,2,16,5,5,7,15],[8,202,16,6,3,73,11,14,12,29],
  [9.5,220,16,34,5,82,14,23,14,24],[10.5,241,20,122,20,15,16,44,17,12],
  [12.5,269,22,113,73,7,17,56,24,7],[15,225,24,91,93,6,14,50,18,6],
  [17,274,22,110,98,4,17,58,22,5],[18.5,350,24,122,128,4,19,73,28,4],
  [19.75,314,22,74,161,3,17,68,26,3],[20.5,247,17,15,175,2,14,61,17,3],
  [21.5,174,16,1,101,2,11,35,12,2],[23,87,10,0,24,2,6,13,8,1],
  [24,52,8,0,8,2,2,5,4,1]
]
const rateNames=['hour','lane','curb','guestIn','guestOut','staff','bus','taxi','bike','freight']
function hour24(n){return ((n%24)+24)%24}
function rates(hour,result={}){
  if(!Number.isFinite(hour))throw RangeError('hour')
  hour=hour24(hour)
  let i=1
  while(daily[i][0]<hour)i++
  const a=daily[i-1],b=daily[i],t=(hour-a[0])/(b[0]-a[0])
  result.hour=hour;result.estimate=true
  for(let j=1;j<a.length;j++)result[rateNames[j]]=a[j]+t*(b[j]-a[j])
  return result
}
// front, rear, width including mirrors, wheelbase, radius, weight / 1000, colours / 100
const fleet=
{
  sorento:[2.429,2.423,2.081,2.815,0.369,109,[["SWP",43],["BN4",4],["CGE",5],["AGT",28],["ABP",20]]],
  grandeur:[2.533,2.533,2.226,2.895,0.352,101,[["W6H",32],["R9S",7],["NY9",5],["T2G",23],["NGM",3],["A2B",30]]],
  carnival:[2.593,2.593,2.269,3.09,0.36434,86,[["D2U",5],["SWP",42],["4SS",10],["P2M",21],["ABP",20],["C7R",2]]],
  santafe:[2.43,2.43,2.221,2.815,0.375,73,[["RN2",5],["WW2",39],["RS2",5],["M2F",26],["A2B",23],["ZGE",2]]],
  avante:[2.37,2.37,2.121,2.72,0.3172,64,[["SAW",41],["C5G",19],["A5G",9],["YP5",7],["R2P",4],["A2B",15],["PM2",5]]],
  sonata:[2.443,2.443,2.041,2.805,0.33435,64,[["N9V",13],["WC9",35],["NB9",21],["PG9",23],["NU9",6],["S9C",2]]],
  palisade:[2.545,2.597,2.312,2.97,0.386,53,[["WC9",36],["R2T",7],["PE2",24],["CRP",3],["GMP",2],["A2B",25],["R8N",3]]],
  k5:[2.468,2.468,2.146,2.85,0.335,53,[["KLG",15],["SWP",39],["AGT",24],["ABP",22]]],
  tucson:[2.253,2.253,2.111,2.67,0.35235,50,[["S5W",4],["PKW",35],["U5S",13],["Z5G",26],["TCM",16],["R5U",6]]],
  seltos:[2.21,2.21,1.941,2.63,0.3342,45,[["PLU",6],["KDG",25],["BU3",7],["SWP",44],["FSB",18]]],
  w213:[2.477,2.477,2.088,2.939,0.337,40,[["775",12],["149",35],["197",31],["890",5],["992",17]]],
  bmw5:[2.469,2.469,2.11,2.968,0.341,34,[["A83",10],["A89",7],["300",35],["475",29],["A90",19]]],
  ray:[1.813,1.813,1.947,2.52,0.278,33,[["AEQ",8],["M9Y",17],["UD",42],["A2G",5],["M7G",18],["ABP",10]]],
  ev6:[2.363,2.363,2.061,2.9,0.364,25,[["CR5",6],["SWP",39],["ABP",17],["KLM",26],["DU3",12]]],
  morning:[1.813,1.813,1.822,2.4,0.287,24,[["UD",39],["M9Y",16],["A2G",6],["KCS",19],["BEG",9],["ABP",11]]],
  qm6:[2.353,2.353,1.978,2.705,0.36505,22,[["CLOUD",42],["URBAN",28],["PURPLE",5],["BLACK",25]]],
  w205:[2.358,2.359,2.022,2.84,0.32985,20,[["775",14],["149",33],["197",27],["755",20],["792",6]]],
  a6:[2.482,2.482,2.094,2.912,0.341,17,[["LX5R",8],["LY9C",32],["LY9T",28],["LZ7G",13],["LY1P",19]]],
  tivoli:[2.143,2.143,1.942,2.6,0.3366,15,[["EBL",9],["WAA",40],["ADE",26],["BAS",8],["LAK",17]]],
  bmw3:[2.327,2.327,2.039,2.81,0.332,15,[["A75",5],["300",37],["475",30],["A83",15],["A89",13]]],
  spark:[1.813,1.813,1.859,2.385,0.292,13,[["GAN",18],["GAZ",39],["GK2",18],["GB0",10],["GG2",8],["GZ0",7]]],
  sm6:[2.443,2.443,1.962,2.81,0.3393,12,[["KAD",22],["QXD",35],["KQA",13],["GXA",21],["NPN",4],["GNG",5]]],
  rexton:[2.44,2.44,2.104,2.865,0.3815,12,[["SAF",12],["WAA",28],["ACY",27],["BAU",6],["LAK",27]]],
  malibu:[2.478,2.482,1.989,2.83,0.3393,11,[["GAN",13],["GAZ",24],["G7Q",25],["GPJ",5],["GB8",19],["G1W",14]]],
  a4:[2.378,2.378,2.03,2.82,0.333,9,[["LY3U",5],["LY9C",36],["LY9T",24],["LZ7G",18],["LX5R",12],["LY8S",5]]],
  bus:[5.18,5.9,3.106,5.48,0.473,0,[["#1364bd",100]]],
  taxi:[2.373,2.485,2.03,2.805,0.33435,0,[["#df8a32",100]]],
  parcel:[2.45,2.85,2.21,2.72,0.32,0,[["#eef0e7",100]]],
  wing:[4.07,5.125,2.73,5.1,0.461,0,[["#1c5164",100]]],
  reefer:[2.58,3.03,2.21,2.9,0.325,0,[["#e2e8ee",100]]],
  bike:[0.97,1.06,0.858,1.392,0.271,0,[["#c64427",100]]],
  ambulance:[2.77,3.09,2.522,3.41,0.362,0,[["#ecede9",100]]]
}
const customerKeys=Object.keys(fleet).filter(k=>fleet[k][5])
const special=['reefer','parcel','wing','ambulance','bike','taxi']
const endS=X1-X0, stations=streetMap.proposed
const turnS=X1-(232.55+4.35), staffS=X1-(377.25+4.35)
const exitX=245.45,exitR=4.95,exitB=curb-exitR,exitHold=68.5
const mergeEnd=X1-exitX+exitR, mergeStart=mergeEnd-exitR*H
const mergeHold=mergeStart-(exitB-exitHold)
const stopPoints=[cross.slice().reverse().map(x=>X1-x),cross.map(x=>x-X0)]
function steerAngle(k,wb){return max(-.59,min(.59,atan(wb*k)))}
function door(t,start,open,until,close=open){
  return clamp(min((t-start)/open,(until+close-t)/close))
}
function create(opt={}){
  let seed=(opt.seed??1226)>>>0
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const pick=n=>floor(random()*n)
  function model(){
    let n=pick(1000)
    for(const k of customerKeys)if((n-=fleet[k][5])<0)return k
  }
  function colour(key){
    let r=pick(100)
    for(const p of fleet[key][6])if((r-=p[1])<0)return p[0]
  }
  let capacity=opt.maxCars??60
  const full=capacity, scale=opt.rate??1, auto=opt.autoExits!==false
  if(!Number.isInteger(capacity)||capacity<1||capacity>512||!Number.isFinite(scale)||scale<0)throw RangeError('capacity/rate')
  let set=false,origin=opt.hour??12, demand=rates(origin),night=false
  let tick=0,carry=0,time=0,stage=0,stageTime=0,serial=0,pid=0,holdUntil=0
  const cars=[], walkers=[], events=[], requested=[], handoffs=[], yardQueue=[], lines=Array.from({length:11},()=>new Array(capacity).fill(null))
  const lengths=new Int32Array(11),increments=new Float64Array(16)
  const history={entered:0,left:0,roadIn:0,roadOut:0,guestIn:0,guestOut:0,staffIn:0,
    laneChanges:0,pedestrians:0,walkCycles:0,merged:0,board:0,alight:0,stops:{bus:0,taxi:0,bike:0,reefer:0,parcel:0,wing:0},
    types:{},peak:0}
  let dockCar=null,releaseCar=null,mergeLock=false,frIndex=pick(3),ticket=0
  const pending=new Float64Array(16),targets=new Float64Array(16)
  // Demand clocks count vehicles rather than seconds. A full map throttles arrivals upstream.
  for(let i=0;i<16;i++){pending[i]=random()*.9;targets[i]=1}
  const curbJobs=['through','guest','employee','bus','taxi','bike']
  const byJob=['curb','guestIn','staff','bus','taxi','bike','freight','guestOut']
  let taxiPair=0,cursor=0,curb39=0
  function post(type,c,extra){
    const e={type,time,hour:hour24(origin+time/3600),id:c.id,key:c.key,paint:c.paint,
      token:c.token,x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,speed:c.speed,dist:c.dist}
    if(extra)Object.assign(e,extra)
    events.push(e)
    if(type==='guestIn'||type==='staffIn'||type==='guestOut'||type==='yardIn')handoffs.push(e)
    return e
  }
  function vehicle(key,job,lane,s,v,req){
    const a=fleet[key],dir=lane<4?-1:1
    const c={id:++serial,birth:tick,token:req?.token??null,key,paint:req?.paint??colour(key),
      family:a[5]?'cars25':'work27',job,lane,dir,s:NaN,x:NaN,y:NaN,z:NaN,yaw:dir*H,pitch:NaN,
      front:a[0],rear:a[1],length:a[0]+a[1],width:a[2],wb:a[3],radius:a[4],
      dist:NaN,roll:NaN,steer:NaN,speed:NaN,gear:1,alpha:NaN,action:'cruise',
      cruise:lane===0?8.4+random()*1.7:10+random()*3.25,
      accel:a[0]>3?1.72:2+random()*.64,headway:1.02+random()*.27,rest:1.22+random()*.62,
      to:-1,fromS:NaN,wish:0,tryAt:NaN,branch:0,branchS:Infinity,sub:0,served:false,
      stopS:Infinity,dwell:NaN,duration:NaN,boarding:0,alighting:0,aboard:0,exitCount:0,
      doors:{FR:NaN,MR:NaN,RR:NaN,rear_L:NaN,rear_R:NaN,side_R:NaN},trunk:NaN,wing_L:NaN,wing_R:NaN,
      kneel:NaN,lift:NaN,platform:NaN,lights:{head:night,tail:night,brake:false,reverse:false,
      left:false,right:false,hazard:false,taxi:key==='taxi',beacon:false},
      committed:-1,ci:0,ds:NaN,prior:null,gap:Infinity,refSpeed:NaN,waitReason:'',
      servedAt:NaN,gatePass:false,zone:'avenue',route:'',turnLane:0,turnAt:NaN,destZ:NaN,radius2:NaN,
      delta:NaN,pause:NaN,fitEnd:NaN}
    // Initialize all fractional fields together, even for straight-through cars.
    c.s=s;c.speed=v;c.dist=req?.dist??0;c.alpha=1;c.dwell=-1
    c.x=c.y=c.z=c.pitch=c.roll=c.steer=c.fromS=c.tryAt=c.duration=c.ds=c.refSpeed=0
    c.servedAt=c.turnAt=c.destZ=c.radius2=c.delta=c.pause=c.fitEnd=0
    c.trunk=c.kneel=c.lift=c.platform=c.wing_L=c.wing_R=0
    c.doors.FR=c.doors.RR=c.doors.MR=c.doors.rear_L=c.doors.rear_R=c.doors.side_R=0
    if(job==='guest'||job==='employee'){
      c.branch=job==='guest'?1:2
      c.branchS=c.branch===1?turnS:staffS
      c.turnLane=pick(2)
      c.destZ=streetMap.ports.guestIn[c.turnLane][2];c.radius2=7.8
      c.turnAt=turnS+4.35*H+curb-4.35-c.destZ-c.radius2
      c.fitEnd=c.branch===1?c.turnAt+c.radius2*H+275.5-232.55-c.radius2:
                 staffS+4.35*H+2.60+4.05*H+373.2-350
    }
    // 옥외 주차장으로 꺾어 들어가는 차(yard38.js): x = req.ex 인 차로로
    if(job==='yard'&&req?.ex){
      c.branch=3;c.ex=req.ex;c.branchS=X1-(req.ex+4.35);c.fitEnd=c.branchS+4.35*H+curb-4.35-66
    }
    if(job==='through'&&lane>0&&a[5]&&random()<.42){
      c.wish=lane===1||lane===4?1:lane===3||lane===7?-1:pick(2)?1:-1
      c.tryAt=time+1+random()*4
    }
    if(job==='bus'||job==='taxi'||job==='bike'){
      c.stopS=X1-stations[job][0]
      if(job==='bus'){c.route=pick(2)?'207  중앙역  백화점':'503  시청  백화점'
        c.boarding=1+pick(5);c.alighting=1+pick(4);c.duration=11.5+max(c.boarding,c.alighting)*.9}
      if(job==='taxi'){c.boarding=1+pick(2);c.alighting=1+pick(2);c.duration=5.6+(c.boarding+c.alighting)*.88;c.lights.taxi=false}
      if(job==='bike'){c.duration=12.4+random()*1.5;c.off26=false}
    }
    if(key==='ambulance'){c.lights.beacon=random()<.38;c.cruise=12.3}
    if(key==='wing'||key==='reefer')c.cruise=min(c.cruise,10.4)
    cars.push(c);history.entered++;history.peak=max(history.peak,cars.length)
    history.types[key]=(history.types[key]||0)+1
    if(job!=='exit')history.roadIn++
    return c
  }
  function setHour(n){
    if(!Number.isFinite(n))throw RangeError('hour')
    origin=hour24(n)-time/3600;set=true;refresh()
  }
  function refresh(){
    rates(origin+time/3600,demand)
    if(set&&(demand.hour>=21.5||demand.hour<6))demand.lane*=.77 // 밤 큰길은 한낮의 30% 안팎(광수 12/27)
    night=demand.hour<6.6||demand.hour>=18.2
    for(let i=1;i<8;i++)increments[i]=demand.lane*scale*dt/3600
    for(let i=0;i<8;i++)increments[8+i]=demand[byJob[i]]*scale*dt/3600
  }
  // 백화점 문 닫는 때(19:55~21:20)는 나오는 차가 많아 차 신호를 길게. &cars38=0 이면 setHour 를 안 불러 그대로
  const hold=()=>set&&demand.hour>=19.9&&demand.hour<21.35?46:seconds[0],ticks=()=>stage===0?hold()*Hz:phaseTicks[stage]
  refresh()
  function enqueueExit(info={}){
    if(info.key!=null&&(!Object.hasOwn(fleet,info.key)||!fleet[info.key][5]))throw RangeError('exit key')
    if(!Number.isFinite(info.at??time)||!Number.isFinite(info.dist??0))throw RangeError('exit time/distance')
    const row={at:max(time,info.at??time),token:info.token??('exit-'+(++ticket)),key:info.key,paint:info.paint,dist:info.dist}
    let j=requested.length
    while(j&&requested[j-1].at>row.at)j--
    requested.splice(j,0,row);return row.token
  }
  // Arrays are reused. Entries run downstream to upstream, including both
  // occupied lanes until a complete lateral transition has finished.
  function insert(l,c){
    const q=lines[l];let i=lengths[l]++
    while(i&&q[i-1].s<c.s){q[i]=q[i-1];i--}
    q[i]=c
  }
  function order(){
    lengths.fill(0)
    for(let j=0;j<cars.length;j++){
      const c=cars[j]
      if(c.lane<0)continue
      if(c.s<c.branchS+8.7)insert(c.lane,c)
      if(c.to>=0)insert(c.to,c)
      if(c.branch)insert(c.branch+7,c)
    }
  }
  function enough(l,space){
    const n=lengths[l]
    if(!n)return true
    const last=lines[l][n-1]
    return last.s-last.rear>space
  }
  function resetDemand(i){
    pending[i]=0;targets[i]=.72+.56*random()
  }
  function arrivals(){
    for(let i=1;i<16;i++)pending[i]+=increments[i]
    if(cars.length>=capacity)return
    const req=requested.length&&requested[0].at<=time?requested[0]:null
    if(!releaseCar&&(req||auto&&pending[15]>=targets[15])){
      if(req)requested.shift()
      resetDemand(15)
      const c=releaseCar=vehicle(req?.key??model(),'exit',-1,mergeHold-(exitHold-40),3.3,req)
      c.zone='exit';c.dir=-1;c.ci=2;c.cruise=9.15
      pose(c);history.guestOut++;post('guestOut',c)
    }
    if(!globalThis.supply33Active&&!dockCar&&cars.length<capacity&&pending[14]>=targets[14]){
      resetDemand(14)
      const k=['reefer','wing','parcel'][frIndex++%3],c=dockCar=vehicle(k,'freight',-2,0,3.65)
      c.zone='yard';c.dir=0;c.duration=k==='reefer'?29:k==='wing'?26:21
      c.fitEnd=stations.dock[1]-c.rear
      freightPose(c)
    }
    if(yardQueue.length&&cars.length<capacity&&enough(0,20)){
      const c=vehicle(yardQueue[0].key,'yard',0,0,7.8,yardQueue.shift())
      insert(0,c);insert(10,c)
    }
    if(cars.length<capacity&&enough(0,20)){
      let best=-1,f=1
      for(let i=8;i<14;i++){
        const r=pending[i]/targets[i]
        if(r>=f){best=i;f=r}
      }
      if(taxiPair>0&&time>=taxiPair)best=12
      if(best>=0){
        const job=curbJobs[best-8]
        let key=best<11?model():job
        if(best===8&&random()<.23)key=special[pick(special.length)]
        const pickup=!!globalThis.Yard39&&best===12&&++curb39%2===0
        const c=vehicle(pickup?(curb39%4?'sorento':'sonata'):key,job,0,0,7.8)
        if(pickup){c.pickup39=true;c.boarding=1;c.alighting=0;c.duration=7.5}
        if(best===12)taxiPair=taxiPair?0:(random()<.49?time+2.8:0)
        insert(0,c)
        if(c.branch)insert(c.branch+7,c)
        resetDemand(best)
      }
    }
    cursor=cursor%7+1
    for(let n=0;n<7&&cars.length<capacity;n++){
      const i=1+(n+cursor-1)%7
      if(pending[i]<targets[i]||!enough(i,22))continue
      const key=random()<.086?special[pick(special.length)]:model()
      const c=vehicle(key,'through',i,0,9.3)
      insert(i,c);resetDemand(i)
    }
  }
  const yieldS=X1-262.0
  // 옥외 주차장에서 나가는 차(중심 x = q.ex, z = 68.5 에 서 있음)를 맨 바깥 차로에 끼움. 자리가 없으면 null
  function yardExit(q){
    if(cars.length>=full||mergeLock&&(!globalThis.Yard39||q.ex<300)||!fleet[q.key])return null
    const end=X1-q.ex+exitR,s=end-exitR*H-(exitB-q.z),a=fleet[q.key]
    for(const c of cars){
      if(c.lane!==0&&c.to!==0||c.branch&&c.s>=c.branchS+8.7)continue
      const d=c.s-s
      if(d>=0?d-c.rear-a[0]<9:-d-c.front-a[1]<c.speed*c.speed/5+c.speed*1.1+3)return null
    }
    const c=vehicle(q.key,'yard',0,s,0,{paint:q.paint,dist:q.dist})
    c.zone='exit';c.ex=q.ex;c.mEnd=end;c.cruise=8.8
    c.ci=stopPoints[0].findIndex(p=>p>end);if(c.ci<0)c.ci=3
    pose(c);return c
  }
  const yardIn=q=>{yardQueue.push(q)}
  // 시계로 시각을 건너뛰면 큰길도 그 시각만큼만 남김. 지나가는 차만 덜어 냄
  function thin(){
    if(out40)return // Let through traffic drain at the road ends after a clock change.
    const goal=max(5,floor(44*demand.lane/225))
    for(let i=cars.length-1;i>=0&&cars.length>goal;i--)if(cars[i].job==='through'&&cars[i].to<0&&cars[i].committed<0){cars.splice(i,1);history.left++}
  }
  // Driveways cross the pavement before joining the carriageway. The kerb
  // queue belongs to StreetFoot, separately from the signal's walkers.
  const out40=!/[?&]out40=0(?:&|$)/.test(globalThis.location?.search||'')
  const pedestrians40=()=>globalThis.Street26?.sim===api&&globalThis.Street26.people?.living
  // G49. The same conflict area controls both sides of each pavement.
  // People already inside ALWAYS drain first. A waiting driver requests a
  // short gap from new arrivals, never from someone already crossing.
  const bld=out40&&!/[?&]momBLD=0(?:&|$)/.test(globalThis.location?.search||'')
  const aprons=[[240.8,249.4],[228.8,235.32],[373.6,381.8]]
  const grants=[false,false,false],onRoad=[]
  function scanBLD(){
    grants.fill(false);onRoad.length=0
    const people=pedestrians40()
    if(!people)return
    const canGo=stage===0&&stageTime<=(hold()-7)*Hz
    const soon=stage>=3&&(stage===4||seconds[3]-stageTime*dt<6)
    for(const c of cars){
      const exit=c.zone==='exit'&&!c.mEnd
      if(!exit&&c.branch!==1&&c.branch!==2)continue
      if(!exit&&c.z+c.rear<69.5)continue
      const west=c.branch===1
      const d=exit?mergeHold-c.s:(west?stopPoints[0][2]-5.22:c.branchS-.85)-c.front-c.s
      if(d<0||d<max(3,c.speed*2.2)&&(!west&&!exit||canGo||soon))grants[exit?0:c.branch]=true
    }
    // StreetFoot may still be clearing the kerb after the 25 s walk phase.
    // Include the corrected, drawn position rather than the nominal waypoint.
    for(const p of people){
      const q=p.actual38||p
      if(q.z<=75.46||q.z>=103.56||p.kind==='alighting'||p.kind==='boarding')continue
      onRoad.push(q)
    }
  }
  function clearBLD(){
    for(const p of onRoad)for(const x of cross)if(abs(p.x-x)<3.1)return false
    return true
  }
  function holdBLD(x,nx){
    for(let i=0;i<3;i++)if(grants[i]){
      const [lo,hi]=aprons[i]
      if(x<=lo&&nx>lo||x>=hi&&nx<hi)return true
    }
    return false
  }
  function occupied40(x0,x1){
    const people=pedestrians40()
    if(people)for(const p of people){
      const x=p.actual38?.x??p.x+(p.ox||0),z=p.actual38?.z??p.z+(p.oz||0)
      if(z>70.4&&z<75.92&&x>x0&&x<x1)return true
    }
    return false
  }
  function limit40(c){
    if(c.zone==='exit'&&!c.mEnd){
      if(c.s<mergeHold+.8&&occupied40(240.8,249.4))
        return max(0,mergeHold-c.s)
    }else if(c.branch===1||c.branch===2){
      // Hold turning traffic upstream. Do not stop on the west zebra.
      const west=c.branch===1,stop=west?stopPoints[0][2]-5.22:c.branchS-.85
      const d=stop-c.front-c.s
      if(d>=-1e-6&&d<36&&occupied40(west?228.8:373.6,west?235.32:381.8))return max(0,d)
    }
    return Infinity
  }
  function wait40(p,x,z,u){
    if(!out40||p.z<69||p.z>75.65||p.kind==='boarding'||p.kind==='alighting')return false
    const nx=p.x+(x-p.x)*u,nz=p.z+(z-p.z)*u
    if(bld)return holdBLD(p.x,nx)
    for(const c of cars){
      if(c.z<63||c.z>78.9||abs(c.x-nx)>17)continue
      const west=c.branch===1,staff=c.branch===2,leaving=c.zone==='exit'&&!c.mEnd
      if(!west&&!staff&&!leaving)continue
      // A driver already in the turn must be able to clear the path.
      const start=leaving?mergeHold:west?stopPoints[0][2]-5.22-c.front:c.branchS-.85-c.front
      const centre=leaving?exitX:west?232.55:377.25
      if(c.s>start+.001&&(leaving||c.z+c.rear>nz-.45)&&nx>centre-(leaving?3.75:1.93)&&nx<centre+(leaving?1.83:3.3)
        &&(nx-p.x)*(centre-p.x)>0&&abs(p.x-centre)>1.78)return true
      const dx=nx-c.x,dz=nz-c.z,a=sin(c.yaw),b=cos(c.yaw),along=dx*a+dz*b
      if(abs(dx*b-dz*a)<c.width*.5+.41&&along> -c.rear-.41&&along<c.front+.41
        &&(p.x-nx)*dx+(p.z-nz)*dz>0)return true
    }
    return false
  }
  function allowMerge(){
    const c=releaseCar
    if(!c||c.lane!==-1)return
    if(!mergeLock&&c.s>=mergeHold-14){
      mergeLock=true
      for(let i=0;i<lengths[0];i++){
        const v=lines[0][i]
        v.gatePass=yieldS-v.s-v.front<v.speed*v.speed/6.4+v.speed*.28+1
      }
    }
    if(c.s<mergeHold-1e-6||stage!==0||stageTime>(hold()-7)*Hz)return
    if(out40&&occupied40(240.8,249.4))return
    // The exit has priority after a full stop. Drain vehicles already past
    // the upstream yield point before inserting a reservation into lane 0.
    for(let i=0;i<lengths[0];i++){
      const v=lines[0][i]
      if(v.s+v.front>=yieldS+.02&&v.s-v.rear<X1-244.0)return
    }
    c.lane=0;mergeLock=false;insert(0,c)
    for(let i=0;i<lengths[0];i++)lines[0][i].gatePass=false
  }
  const span=32
  function laneChange(c){
    const l=c.lane
    if(c.speed<6.5||stage!==0||stageTime>(hold()-7)*Hz||c.to>=0||c.s+span>endS-6)return
    const target=l+c.wish
    c.tryAt=time+.65
    const bars=stopPoints[+(l>=4)]
    for(let i=0;i<3;i++)if(c.s<bars[i]+6&&c.s+span>bars[i]-8)return
    const q=lines[target]
    for(let j=0;j<lengths[target];j++){
      const a=q[j],d=a.s-c.s
      if(d>0){
        if(d-c.front-a.rear<max(9,c.speed*1.16+(c.speed-a.speed)*2.6))return
      }else if(-d-c.rear-a.front<max(9,a.speed*1.2+(a.speed-c.speed)*2.6))return
    }
    // A second vehicle changing toward the same lane must see this claim now.
    c.to=target;c.wish=0;c.fromS=c.s;insert(target,c)
  }
  function link(){
    for(let i=0;i<cars.length;i++){
      const c=cars[i];c.gap=Infinity;c.prior=null;c.refSpeed=0
      if(c.wish&&time>=c.tryAt)laneChange(c)
    }
    for(let i=0;i<11;i++){
      const q=lines[i]
      for(let j=1;j<lengths[i];j++){
        const v=q[j],u=q[j-1]
        const d=u.s-u.rear-v.s-v.front
        if(d<v.gap){v.prior=u;v.gap=d;v.refSpeed=u.speed}
      }
    }
  }
  function newWalk(){
    history.walkCycles++
    const maxN=demand.hour<6?1:demand.lane<145?2:4
    for(let k=0;k<3;k++){
      const n=1+pick(maxN)
      for(let i=0;i<n;i++){
        const dir=((i+history.walkCycles+k)&1)?1:-1
        walkers.push({id:++pid,k,dir,x:cross[k]+(i-(n-1)*.5)*.83,z:dir>0?74.22:104.78,
          yaw:dir>0?0:PI,y:.142,speed:0,dist:0,pace:1.385+random()*.28,delay:random()*1.1})
        history.pedestrians++
      }
    }
  }
  function walk(){
    if(stage!==3)return
    const sec=stageTime*dt
    for(let i=0;i<walkers.length;i++){
      const p=walkers[i],u=max(0,sec-p.delay),T=30.56/p.pace+.52,tail=max(0,T-u)
      p.dist=u<.52?p.pace*u*u/1.04:tail<.52?30.56-p.pace*tail*tail/1.04:p.pace*(u-.26)
      p.speed=p.pace*clamp(min(u,tail)/.52)
      p.z=(p.dir>0?74.22:104.78)+p.dir*p.dist
      p.y=.15*clamp(max(75.5-p.z,p.z-103.5)/1.35)
    }
  }
  function crossBusy(){
    for(let i=0;i<cars.length;i++){
      const c=cars[i]
      if(c.z<70||c.z>109)continue
      for(let j=0;j<3;j++){
        const x=cross[j],d=c.dir*(c.x-x)
        if(d> -c.front-4.7&&d<c.rear+2.55&&c.z>72.6)return true
      }
    }
    return false
  }
  function lightTick(){
    if(++stageTime<ticks())return
    if(stage===1){
      for(let i=0;i<cars.length;i++)if(cars[i].committed>=0)return
    }
    if(stage===2&&crossBusy()||stage===4&&(time<holdUntil||bld&&!clearBLD()))return
    stageTime=0;stage=(stage+1)%5
    if(stage===1){
      for(let i=0;i<cars.length;i++){
        const c=cars[i]
        if(c.zone!=='avenue'||c.ci>=3||c.branch===2)continue
        const p=stopPoints[+(c.lane>=4)][c.ci]
        const d=p-4.7-c.s-c.front
        if(c.prior){c.gap=c.prior.s-c.prior.rear-c.s-c.front;c.refSpeed=c.prior.speed}
        if(d>=0&&d<c.speed*c.speed/6.6+.18*c.speed+.49&&c.speed>.04&&
            receiving(c,p))c.committed=c.ci
      }
    }
    if(stage===3)newWalk()
    if(stage===0)walkers.length=0
  }
  function extendWalk(sec){
    if(!Number.isFinite(sec)||sec<0)throw RangeError('seconds')
    if(stage!==3&&stage!==4)return false
    holdUntil=max(holdUntil,time+sec);return true
  }
  // A bounded approach velocity solves d = v*t + v²/(2b).
  function braking(d,b=3.35){return d<=0?0:sqrt(2*b*d+b*b*dt*dt)-b*dt}
  // Reserve only the portion of the leader's braking distance it cannot
  // reclaim. Use exactly the same test when deciding at amber onset.
  function receiving(c,p){
    return !c.prior||c.s+c.front+c.gap+min(6,c.refSpeed*c.refSpeed/10)>p+2.9+c.length+c.rest
  }
  function advance(c,wanted,limit,reason){
    const u=c.speed, v=min(wanted,u+c.accel*dt)
    const next=max(0,v,u-3.9*dt),ds=max(0,min(limit,(next+u)*dt*.5))
    c.speed=ds>=limit-1e-8&&(c.branch?c.s+ds<c.fitEnd-1e-5:c.s+ds<endS-1e-5)?0:next
    c.ds=ds;c.s+=ds
    let arc=ds
    if(c.to>=0){
      const t=clamp((c.s-.5*ds-c.fromS)/span),slope=6*3.25*t*(1-t)/span
      arc*=sqrt(1+slope*slope)
    }
    if(c.pitch)arc/=cos(c.pitch)
    c.dist+=arc*c.gear
    c.lights.brake=c.speed<.12||c.speed<u-.32*dt
    c.waitReason=reason
  }
  function plan(c){
    if(c.dwell>=0){service(c);return}
    const u=c.s,a=c.prior
    let want=c.cruise,hard=Infinity,reason=''
    if(c.zone==='exit'){
      if(c.lane<0){hard=mergeHold-u;reason='yield'}
      want=min(4.05,c.lane<0?braking(hard,2.15):5)
    }
    if(c.branch){
      const left=c.branchS-u
      if(left>0)want=min(want,sqrt(3.45*3.45+4.4*left))
      else if(left> -4.35*H)want=3.45
      else if(c.branch===1){
        const rem=c.turnAt-u
        want=rem>0?min(9.4,sqrt(4*4+4.1*rem)):rem> -c.radius2*H?4:4.6
      }else want=c.branch===3?min(4.2,sqrt(2.4*2.4+3*max(0,c.fitEnd-u))):3.03
    }
    if(c.zone==='avenue'&&c.branch!==2&&c.ci<3){
      const p=stopPoints[+(c.lane>=4)][c.ci]
      const d=p-4.7-u-c.front
      // Reserve receiving space for the whole vehicle beyond the zebra.
      const room=receiving(c,p)
      if(c.committed!==c.ci&&(stage!==0||!room)){
        const stop=max(0,d-.49)
        if(stop<hard){hard=stop;reason=room?'signal':'box'}
        want=min(want,braking(stop))
      }
    }
    if(mergeLock&&c.lane===0&&c.zone==='avenue'&&!c.gatePass&&c.branch!==2){
      const stop=yieldS-c.front-u
      if(stop>=0&&stop<hard){hard=stop;want=min(want,braking(stop));reason='yield'}
    }
    if(!c.served&&c.stopS<Infinity){
      const stop=c.stopS-u
      if(stop<hard){hard=stop;want=min(want,braking(stop,2.28));reason='stop'}
    }
    if(a){
      // The following car remains behind both leaders throughout a lane change.
      const b=3.35,t=b*c.headway
      const d=max(0,c.gap-c.rest)
      const safe=sqrt(t*t+c.refSpeed*c.refSpeed+2*b*d)-t
      if(safe<want){want=safe;reason='queue'}
      hard=min(hard,d)
    }
    if(out40&&(c.branch||c.zone==='exit')){
      const clear=limit40(c)
      if(clear<hard){hard=clear;want=min(want,braking(clear));reason='pedestrian'}
    }
    if(bld&&c.zone==='avenue'&&onRoad.length){
      for(const p of onRoad){
        const gap=c.dir*(p.x-c.x)-c.front-.62
        if(gap<-.61||gap>=hard||gap>38)continue
        const side=abs(p.z-c.z)
        if(side>c.width*.5+.55)continue
        hard=max(0,gap);want=min(want,braking(hard));reason='pedestrian'
      }
    }
    if(globalThis.Yard39){
     const next=globalThis.Yard39.streetStop(c,hard)
     if(next<hard){hard=next;want=min(want,braking(hard));reason='yield'}
    }
    advance(c,want,min(hard,c.branch?c.fitEnd-c.s:endS-c.s),reason)
    if(!c.served&&c.stopS-c.s<1e-6){
      c.dwell=0;c.speed=0;c.servedAt=time;c.served=true
      roadPose(c);history.stops[c.job]++;post('stop',c,{station:c.job})
    }
    if(c.zone==='avenue'&&c.ci<3&&c.branch!==2){
      const p=stopPoints[+(c.lane>=4)][c.ci]
      if(c.s+c.front>p-4.7){c.ci++;c.committed=-1}
    }
    if(c.branch&&c.s>=c.branchS)c.zone=c.branch===1?'west':c.branch===3?'yardIn':'staff'
    if(c.zone==='exit'&&c.s>=(c.mEnd||mergeEnd)){
      c.zone='avenue';history.merged++;if(c.mEnd){c.wish=1;c.tryAt=time;c.cruise=10.5};if(c===releaseCar)releaseCar=null;roadPose(c);post('merge',c)
    }
    if(c.to>=0&&c.s>=c.fromS+span){
      c.lane=c.to;c.to=-1;history.laneChanges++
    }
  }
  function passenger(c,boarding,doorKey){
    const type=boarding?'board':'alight'
    history[type]++
    if(boarding)c.aboard++
    else c.exitCount++
    // The renderer may refine this curb point using the moving GLB step node.
    const dx=c.job==='bus'?(boarding?4.098:.107):-.874509
    post(type,c,{pickup39:c.pickup39,station:c.job,door:doorKey,step:'step_'+doorKey,person:++pid,
      stepXYZ:[c.x-dx,0,c.z-(c.job==='bus'?1.642:1.3485)],
      curb:[c.x-dx,.135,74.32],number:boarding?c.aboard:c.exitCount})
  }
  function service(c){
    const t=c.dwell+=dt,u=c.duration,d=c.doors
    c.ds=0;c.lights.brake=true;c.speed=0
    if(c.job==='bus'){
      c.kneel=door(t,0,1.65,u-1.65)
      d.FR=door(t,1.65,1.32,u-1.65-1.32)
      d.MR=door(t,1.65,1.55,u-1.65-1.55)
      if(c.exitCount<c.alighting&&t>=3.38+c.exitCount*1.02)passenger(c,false,'MR')
      if(c.aboard<c.boarding&&t>=3.75+c.aboard*1.13)passenger(c,true,'FR')
      c.action=t<1.65?'kneel':t<3.2?'open':t<u-3.2?'exchange':t<u-1.65?'close':'level'
    }else if(c.job==='taxi'){
      d.RR=door(t,.22,1.07,u-1.33)
      if(c.exitCount<c.alighting&&t>=1.52+c.exitCount*1.08)passenger(c,false,'RR')
      if(c.aboard<c.boarding&&t>=2.15+(c.alighting+c.aboard)*1.08)passenger(c,true,'RR')
      c.lights.taxi=!c.pickup39&&c.exitCount===c.alighting&&c.aboard===0
      c.action=t<1.29?'open':t>u-1.33?'close':c.exitCount<c.alighting?'alight':'board'
    }else if(c.job==='bike'){
      // 짐통 뚜껑은 탄 사람이 내려서 짐통 옆에 섰을 때만(off26 = streetFoot.js 가 받을 사람이 있어 내린다고 알림). 전에는 앉은 채로 혼자 열리고 닫혔음
      c.trunk=c.off26?door(t,2.75,.8,5.1):0;c.action='deliver'
    }else{
      const cold=c.key==='reefer',w=c.key==='wing'
      c.platform=cold?door(t,.4,1.47,u-1.87):0
      const lead=cold?2.12:.45
      c.trunk=d.rear_L=d.rear_R=door(t,lead,1.67,u-lead-1.67)
      c.lift=cold?door(t,4.1,2.55,u-6.65):0
      c.wing_L=c.wing_R=w?door(t,1.1,4.8,u-5.9):0
      d.side_R=w?0:door(t,2,cold?1.4:1.54,u-3.65)
      const wtime=cold?6.65:w?5.9:3.65
      c.action=t<wtime?'open':t<u-wtime?'unload':'close'
      if(t>=wtime&&c.exitCount===0){
        c.exitCount++;post('unload',c,{anchor:'trunk_load',platform:cold?'lift_load':null})
      }
    }
    if(t>=u){
      c.dwell=-1;c.action='depart'
      d.FR=d.MR=d.RR=d.rear_L=d.rear_R=d.side_R=0
      c.trunk=c.wing_L=c.wing_R=c.lift=c.kneel=c.platform=0
      if(c.job==='freight'){c.sub=4;c.gear=1}
      post('depart',c,{boarding:c.aboard,alighting:c.job==='freight'?0:c.exitCount})
    }
  }
  // Ramp pitch uses both axle heights, keeping the pitch continuous across
  // the curb transition. The transfer pose is at the portal centre plane.
  function guestY(x){
    return x<=235?.01:x<240.5?.01+.16*(x-235)/5.5:.17-3.9*(x-240.5)/35
  }
  function exitY(z){
    return z<=73?.17-3.9*(73-z)/33:.17*clamp((75.5-z)/2.5)
  }
  function staffY(x,z){
    if(z>73)return .17*clamp((75.5-z)/2.5)
    return .17-2.75*max(0,374.8-x)/24.8
  }
  function roadPose(c){
    const l=c.lane,d=c.dir
    c.x=d<0?X1-c.s:X0+c.s;c.z=lanes[l];c.y=0;c.yaw=d*H;c.steer=0;c.pitch=0
    if(c.to>=0){
      const u=clamp((c.s-c.fromS)/span),h=lanes[c.to]-lanes[l]
      const m=h*6*u*(1-u)/span
      c.z+=h*u*u*(3-2*u);c.yaw=atan2(d,m)
      c.steer=steerAngle(-d*h*6*(1-2*u)/(span*span*(1+m*m)*sqrt(1+m*m)),c.wb)
    }
    c.alpha=clamp(min(c.s,endS-c.s)/20)
  }
  function rampPose(c){
    const u=c.s-c.branchS,a=c.wb*.5,r=4.35,e=u-r*H
    let x,z,yaw,k=0
    if(e<0){
      const t=u/r
      x=X1-c.branchS-r*sin(t);z=curb-r*(1-cos(t));yaw=-H-t;k=-1/r
    }else if(c.branch===1){
      const v=c.s-c.turnAt,t=min(H,max(0,v/c.radius2))
      x=232.55+c.radius2*(1-cos(t))+max(0,v-c.radius2*H)
      z=c.destZ+c.radius2*(1-sin(t))+max(0,-v)
      yaw=-PI-t;k=v>=0&&t<H?-1/c.radius2:0
    }else if(c.branch===3){
      x=c.ex;z=curb-r-e;yaw=-PI
    }else{
      const t=min(H,max(0,(e-2.60)/4.05))
      x=377.25-4.05*(1-cos(t))-max(0,e-2.60-4.05*H)
      z=curb-r-min(e,2.60)-4.05*sin(t)
      yaw=-PI+t;k=e>=2.60&&t<H?1/4.05:0
    }
    c.x=x;c.z=z;c.yaw=yaw;c.steer=steerAngle(k,c.wb)
    const dx=sin(yaw)*a,dz=cos(yaw)*a
    let front,back
    if(c.branch===1){
      front=guestY(x+dx)*clamp((75.5-z-dz)/2.5)
      back=guestY(x-dx)*clamp((75.5-z+dz)/2.5)
      if(z>70){front=.01*clamp((75.5-z-dz)/2.5);back=.01*clamp((75.5-z+dz)/2.5)}
    }else if(c.branch===3){
      front=.17*clamp((75.5-z-dz)/2.5);back=.17*clamp((75.5-z+dz)/2.5)
    }else{
      front=staffY(x+dx,z+dz);back=staffY(x-dx,z-dz)
    }
    c.y=(front+back)*.5;c.pitch=-atan((front-back)/c.wb)
    c.alpha=1
  }
  function exitPose(c){
    const t0=c.mEnd?c.mEnd-exitR*H:mergeStart,t=max(0,(c.s-t0)/exitR)
    c.x=(c.ex||exitX)-exitR*(1-cos(t))
    c.z=exitB+min(0,c.s-t0)+exitR*sin(t);c.yaw=-t
    const dz=c.wb*.5*cos(t),yard=z=>.17*clamp((75.5-z)/2.5),a=c.mEnd?yard(c.z+dz):exitY(c.z+dz),b=c.mEnd?yard(c.z-dz):exitY(c.z-dz)
    c.y=(a+b)*.5;c.pitch=-atan((a-b)/c.wb)
    c.steer=t?steerAngle(-1/exitR,c.wb):0
  }
  function pose(c){
    const l=c.lights
    if(c.zone==='avenue')roadPose(c)
    else if(c.zone==='exit')exitPose(c)
    else if(c.zone!=='yard')rampPose(c)
    if(c.dwell<0&&c.zone!=='yard'){
      if(c.speed<.14)c.action=c.waitReason==='signal'?'signal':c.waitReason==='yield'?'yield':
        c.job==='taxi'&&!c.served&&c.x<351&&c.waitReason==='queue'?'taxiQueue':'queue'
      else c.action=c.zone==='exit'?'merge':c.zone==='west'?(c.x>=240.5?'descend':'westRoad'):
        c.zone==='staff'?'staffRamp':c.to>=0?'change':!c.served&&c.stopS-c.s<15?'approach':'cruise'
    }
    l.head=night||c.y<-.15||c.key==='bike';l.tail=l.head
    l.hazard=c.dwell>=0&&c.job!=='bus'||c.job==='freight'&&(c.sub===1||c.gear<0)
    l.reverse=c.gear<0
    l.left=c.to>=0&&(c.to-c.lane)*c.dir<0||c.zone==='staff'&&c.z<72
    l.right=c.zone==='exit'||c.branch!==0&&c.s>=c.branchS-18&&c.s<c.branchS+7.2||
      c.zone==='west'&&c.s>=c.turnAt-14&&c.s<c.turnAt+c.radius2*H||
      c.to>=0&&(c.to-c.lane)*c.dir>0||!c.served&&c.stopS-c.s<13
    c.roll=c.dist/c.radius
  }
  // Northern surface service yard. One berth. The turn, shift and backing
  // manoeuvre are separate legs. There is no change of yaw at a gear shift.
  const bendEnd=20+8*PI
  function freightPose(c){
    const t=clamp((c.s-20)/(8*PI))*PI
    c.yaw=t;c.x=280.5+8*(1-cos(t))
    c.z=-112+min(c.s,20)+8*sin(t)+c.delta
    c.steer=steerAngle(t>0&&t<PI?1/8:0,c.wb)
    const wheel=c.wb*.5*cos(t)
    const nose=clamp((c.z+wheel+77.9)/1.8), tail=clamp((c.z-wheel+77.9)/1.8)
    const y1=.34*nose*nose*(3-2*nose), y2=.34*tail*tail*(3-2*tail)
    c.y=-.05+(y1+y2)*.5;c.pitch=-atan((y1-y2)/c.wb)
    c.alpha=clamp((c.z+112)/5)
  }
  function freight(c){
    if(c.dwell>=0)service(c)
    else if(c.sub===1){
      c.pause+=dt;c.action='shift';c.lights.brake=true;c.ds=0
      if(c.pause>=1.4){c.sub=2;c.gear=-1}
    }else{
      const turn=c.sub===0,back=c.sub===2
      const left=turn?bendEnd-c.s:back?c.fitEnd+92-c.delta:20+c.delta
      const goal=turn?3.65:back?1.56:5.1
      const v=min(goal,c.speed+1.55*dt,turn||back?braking(left,1.86):goal)
      const ds=min(left,(v+c.speed)*dt*.5)
      c.lights.brake=v<c.speed-.003||v<.05
      c.speed=v;c.ds=ds;c.dist+=ds*c.gear/cos(c.pitch)
      if(turn)c.s+=ds
      else c.delta-=c.gear*ds
      c.action=turn?'dockApproach':back?'reverse':'leaveDock'
      if(left-ds<1e-6){
        c.speed=0
        if(turn){c.s=bendEnd;c.sub=1}
        else if(back){c.sub=3;c.dwell=0;c.gear=0;c.served=true;c.servedAt=time
          history.stops[c.key]++;freightPose(c);post('dock',c,{station:c.key})}
        else c.sub=5
      }
    }
    freightPose(c)
  }
  function remove(c){
    history.left++
    if(c.branch===1){history.guestIn++;post('guestIn',c,{portalLane:c.turnLane})}
    else if(c.branch===2){history.staffIn++;post('staffIn',c)}
    else if(c.branch===3)post('yardIn',c)
    else history.roadOut++
    if(c===dockCar)dockCar=null
  }
  function one(){
    time=(++tick)/Hz
    if(tick%Hz===0)refresh()
    order();arrivals();if(bld)scanBLD();allowMerge();link()
    // Leader speed and distance were captured before any vehicle was advanced.
    for(let i=0;i<cars.length;i++){
      const c=cars[i]
      if(c.birth===tick)continue
      if(c.job==='freight')freight(c)
      else plan(c)
    }
    let write=0
    for(let i=0;i<cars.length;i++){
      const c=cars[i]
      pose(c)
      if(c.job==='freight'?c.sub===5:c.s>=(c.branch?c.fitEnd:endS)-1e-7)remove(c)
      else cars[write++]=c
    }
    cars.length=write
    lightTick();walk()
  }
  function step(elapsed){
    if(!Number.isFinite(elapsed)||elapsed<0)throw RangeError('dt in seconds')
    events.length=0;handoffs.length=0
    carry+=elapsed*Hz
    const n=floor(carry+1e-8);carry-=n
    for(let i=0;i<n;i++)one()
    return api
  }
  function signals(){
    return {phase:phases[stage],drive:stage===0,walk:stage===3,
      clearance:stage===2||stage===4,elapsed:stageTime/Hz,
      minimumRemaining:max(0,(ticks()-stageTime)/Hz,stage===4?holdUntil-time:0)}
  }
  function audit(){
    const errors=[]
    if(history.entered!==history.left+cars.length)errors.push('balance')
    if(cars.length>capacity)errors.push('capacity')
    for(const c of cars)if(!Number.isFinite(c.x+c.y+c.z+c.yaw+c.steer+c.roll))errors.push('pose '+c.id)
    return {errors,vehicles:cars.length,walkers:walkers.length,phase:phases[stage],...history}
  }
  const api={step,wait40,holdBLD:bld?holdBLD:null,tick:step,setHour,signals,enqueueExit,yardExit,yardIn,thin,reserve(n){capacity=max(1,full-n)},extendWalk,events,handoffs,cars,
    vehicles:()=>cars,getCar:id=>cars.find(c=>c.id===id),walkers,stats:history,audit,
    get phase(){return phases[stage]},get hour(){return hour24(origin+time/3600)},
    get time(){return time},get frame(){return tick},get pendingExits(){return requested.length}}
  return api
}
// Metadata is shared by all simulations and kept immutable.
function freeze(x){
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){
    for(const k of Object.keys(x))freeze(x[k])
    Object.freeze(x)
  }
  return x
}
const API=freeze({create,rates,map:streetMap,fleet,hz:Hz,profile:daily,columns:rateNames})
host.ANSStreet=API
if(typeof module==='object'&&module.exports)module.exports=API
})(typeof window==='object'?window:globalThis)
