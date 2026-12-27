#!/usr/bin/env node
// ci/30 · 원자료로 다시 조립. node tools/yard39_check.cjs [paths|walks|900|1215|600] [초] [seed]
'use strict'
const fs=require('fs'),path=require('path'),zlib=require('zlib')
const P=path.resolve(__dirname,'../lab/gpt/a26/packs'),read=f=>fs.readFileSync(P+'/'+f,'utf8'),cars=read('cars26.js'),bld=read('building.js')
const b=zlib.gunzipSync(fs.readFileSync(P+'/cars26/base.bin')),n0=b.readUInt32LE(0),head=JSON.parse(b.slice(4,4+n0))
const L=new Function('window',bld.slice(bld.indexOf('// ---------- 1. 배치(자료) ----------'),bld.indexOf('const API=W.DEPT_YARD={L'))+';return L')({})
const mk=cars.slice(cars.indexOf(' let q=1226;const R='),cars.indexOf(' yard?.vac26'))
const {create,touch}=require(P+'/yard38.js'),S=require(P+'/street.js'),size=head.cars.map(c=>({l:c.size[2],w:c.size[0],a:-c.rz}))
const code=c=>Object.assign(c,{key:head.cars[c.type].key,code:head.cars[c.type].paints[c.paint][1]})
const ext=require(P+'/yard39.js')
function make(real){
const conf=cars.slice(cars.indexOf('const KIND='),cars.indexOf('// 시각마다 세워')),carsOf={};head.cars.forEach((c,i)=>{carsOf[c.key]=i;if(real){c.cat=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=Math.max(...q),d=v-Math.min(...q);c.cat[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)})}else c.cat=[c.paints.map((_,i)=>i),[],[],[]]})
const home=new Function('yard','head','carsOf','st','floor','min','max','abs','PI','day38','window',conf+mk+';return home')({L},head,carsOf,{add(){}},Math.floor,Math.min,Math.max,Math.abs,Math.PI,true,{Yard38:1,Street26:{sim:1}})
home.forEach(code);return home}
const {cos,sin,abs,hypot,atan2,max,min,PI}=Math
const fail=new Map(),events=[]
function bad(kind,info){if(!fail.has(kind))events.push([kind,info]);fail.set(kind,(fail.get(kind)||0)+1)}
const post=[...L.LAMPS.map(([x,z])=>[x,z,0,.28,.28]),...L.GATES.map(g=>[g.x,g.z,g.ax==='z'?0:PI/2,g.L/2,.50]),...L.BOLLS.map(([x,z])=>[x,z,0,.09,.09])]
// 각 선분은 뒷차축의 직선 보간과 최단각 회전이다. 차체 각 점은 중간 자세에서
// |직선|/2 + (뒤차축에서 가장 먼 모서리까지 거리)×|회전각|/2 안에 있다.
// 이만큼 확장한 중간 직사각형이 겹칠 때만 다시 둘로 나눈다.
// 허용 오차까지 확정하지 못한 구간은 통과로 처리하지 않는다.
function segmentOK(a,b,s,nearby,skip,pad=.01){
 const dx=b[0]-a[0],dz=b[1]-a[1],dh=atan2(sin(b[2]-a[2]),cos(b[2]-a[2]))
 const travel=hypot(dx,dz)+abs(dh)*hypot(s.l/2+abs(s.a),s.w/2)
 function slice(lo,hi){
  const v=(lo+hi)/2,y=a[2]+v*dh,x=a[0]+v*dx+sin(y)*s.a,z=a[1]+v*dz+cos(y)*s.a
  const r=travel*(hi-lo)*.5,box=[x,z,y,s.l/2+pad+r,s.w/2+pad+r]
  for(const other of nearby){
   if(other[5]===skip||abs(other[0]-x)>6+r||abs(other[1]-z)>6+r||!touch(box,other))continue
   if(r<.0004||touch([x,z,y,s.l/2+pad,s.w/2+pad],other))return false
   return slice(lo,v)&&slice(v,hi)
  }
  return true
 }
 return slice(0,1)
}

function audit(real){
 const home=make(real),street=S.create({seed:1286,hour:15,rate:1.2,maxCars:60})
 const ext0=globalThis.Yard39
 delete globalThis.Yard39
 const old=create({L,home,size,street});old.jump(900)
 const was=home.filter(c=>!old.goOut(c)).map(c=>c.id)
 const a=new Map(home.map(c=>[c.id,c.nose]))
 globalThis.Yard39=ext0
 const Y=create({L,home,size,street:{cars:[],handoffs:[]}});Y.jump(900)
 const all=home.map(c=>[...Y.body(c),c.id]).concat(post),grid=new Map()
 const bin=(x,z)=>Math.floor(x/7)*100+Math.floor(z/7)
 for(const o of all)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){let v=bin(...o)+i*100+j
  if(!grid.has(v))grid.set(v,[]);grid.get(v).push(o)}
 const floor=(x,z)=>L.LANES.some(r=>x>=r.x0-.0001&&x<=r.x1+.0001&&z>=r.z0-.0001&&z<=r.z1+.0001)||L.STALLS.some(r=>x>=r.x0-.0001&&x<=r.x1+.0001&&z>=r.z0-.0001&&z<=r.z1+.0001)
 let segments=0,samples=0,reversing=0,exits=0
 const missed=[]
 for(const c of home){
  const r=Y.goOut(c),s=size[c.type]
  if(!r){bad('no path',c.id);continue}
  let ok=true
  const P=r.P
  if(P.some((p,i)=>i>0&&p[4]!==P[i-1][4]))reversing++
  for(let i=0;i<P.length;i++){
   const p=P[i],b=P[max(0,i-1)],d=atan2(sin(p[2]-b[2]),cos(p[2]-b[2]))
   if(i){
    const mid=b[2]+d*.5,k=bin((p[0]+b[0])*.5+s.a*sin(mid),(p[1]+b[1])*.5+s.a*cos(mid))
    const span=hypot(p[0]-b[0],p[1]-b[1])+abs(d)*hypot(s.l/2+abs(s.a),s.w/2)
    segments++
    if(!segmentOK(b,p,s,span>1.5?all:grid.get(k)||[],c.id,.01)){ok=false;bad('swept path',[c.id,i])}
   }
   const n=max(1,Math.ceil((hypot(p[0]-b[0],p[1]-b[1])+abs(d)*4.25)/.075))
   for(let j=1;j<=n;j++){
    const t=j/n,h=b[2]+d*t,u=sin(h),v=cos(h),x=b[0]+(p[0]-b[0])*t+s.a*u,z=b[1]+(p[1]-b[1])*t+s.a*v
    samples++
    const box=[x,z,h,s.l/2,s.w/2]
    if(i===0&&hypot(c.x-x,c.z-z)>.0001)bad('start',c.id)
    for(const o of grid.get(bin(x,z))||[])if(o[5]!==c.id&&abs(o[0]-x)<6&&abs(o[1]-z)<6&&touch(box,o)){ok=false;bad('path-hit',[c.id,i,o])}
    for(let k=-1;k<=1;k+=2)for(let b=-1;b<=1;b+=2)
      if(!floor(x+k*u*s.l/2+b*v*s.w/2,z+k*v*s.l/2-b*u*s.w/2)){bad('floor',[c.id,i,x,z]);ok=false}
   }
  }
  const e=P.at(-1)
  if(e[1]+s.a*cos(e[2])<68.49||cos(e[2])<.998){bad('gate',c.id);ok=false}
  if(ok)exits++;else missed.push(c.id)
 }
 if(exits!==185||Y.parked.size!==185)bad('missing',exits)
 return {real,before:was.length,after:missed,exits,turns:reversing,aligned:home.filter(c=>a.get(c.id)!==c.nose).map(c=>c.id),samples,segments,margin:.01}
}
function overlap(x,z,r,b){
 const u=x-b[0],v=z-b[1]
 if(abs(u)>6||abs(v)>6)return false
 const si=sin(b[2]),co=cos(b[2])
 return hypot(max(0,abs(si*u+co*v)-b[3]),max(0,abs(co*u-si*v)-b[4]))<=r
}
function run(m,seconds,seed){
 delete globalThis.Street26;delete globalThis.Yard38
 const home=make(true)
 const street=S.create({seed,hour:18,rate:1.2,maxCars:60})
 while(street.frame<79*30)street.step(1/3)
 street.setHour(m/60)
 const T=require(P+'/../B5/src/three.js')
 globalThis.THREE=T;globalThis.window=globalThis;globalThis.innerHeight=844
 globalThis.Day33={minute:m,state:()=>({retail:Day33.minute>=630&&Day33.minute<1200})}
 globalThis.Cars26={day38:true};globalThis.People6Kit={reachKit:()=>({})}
 require(P+'/streetFoot.js')
 // 배경 보행자는 실제 StreetFoot 경로와 신호를 사용. CPU 점검에서는 그리기만 제외.
 const foot=StreetFoot.mount(new T.Scene(),street,{people:{make:()=>({}),batch:{mesh:new T.Group()},paint:()=>({calls:0,triangles:0})},skins:['guest_01']})
 globalThis.Street26={sim:street,people:foot}
 const walkers=()=>Array.from(foot.living,p=>({x:p.x,z:p.z,vx:p.moving?sin(p.angle)*p.v:0,vz:p.moving?cos(p.angle)*p.v:0}))
 const Y=create({L,home,size,street,walkers})
 globalThis.Yard38={live:{core:Y}}
 Y.jump(m)
 const E=Y.yard39
 const old=new Map(),fr={intersectsSphere:()=>false}
 let curb=0,insideCabs=0,checks=0,maxStep=0,maxCar=0,walk=0,footN=0,stop=0,sum=0,count=0,sceneMin=999,peak=0,last=0
 const phase=new Set(),past=new Set(),board=new Set(),frames=[],distribution={}
 function inspect(i){
  const vehicles=[],ident=new Set(),live=new Set()
  for(const c of Y.parked.values())vehicles.push([c,Y.body(c),0])
  const register=(c,id)=>{
   if(ident.has(id))bad('double car',id);ident.add(id)
   const b=old.get(id)
   const d=b?hypot(b[0]-c.x,b[1]-c.z):0
   maxCar=max(maxCar,d)
   // 차도 틱 1~2회, 통로에서는 3.1m/s + 차축 회전. 인계 오차는 별도로 기록.
   const cap=c.job?(max(c.speed||0,b?.[2]||0)+.3)*(street.frame-last)/30+.018:.284
   if(d>cap)bad('car jump',[i,id,d,cap])
   old.set(id,[c.x,c.z,c.speed??c.v??0])
  }
  for(const [c]of vehicles)register(c,c.id)
  for(const q of Y.moving){register(q,q.id);vehicles.push([q,Y.body(q),1])
   if(q.out&&q.crew?.family&&q.crew.belt<.99)bad('no belt',q.id)}
  const portals=[]
  for(const c of street.cars){
   if(c.job!=='yard'&&!(c.z>=68&&c.z<77.2&&(abs(c.x-257)<8||abs(c.x-340)<8)))continue
   const b=[c.x+(c.front-c.rear)*.5*sin(c.yaw),c.z+(c.front-c.rear)*.5*cos(c.yaw),c.yaw,c.length/2,c.width/2]
   if(c.job==='yard'&&c.z<76.5)portals.push([c,b,2])
  }
  for(const [g,c]of E.riding())if(c.job)register(c,g.c.id)
  for(const [q,b,t]of vehicles)if(t){
   for(const [c,a]of vehicles)if(q!==c&&abs(q.x-c.x)<6&&abs(q.z-c.z)<6&&touch(b,a))bad('body',[i,q.id,c.id])
   for(const [c,a]of portals)if(touch(b,a))bad('merge',[i,q.id,c.id,q.x,q.z,c.x,c.z])
   if(q.why==='사람'&&q.v<.08)stop++
  }
  const all=[...vehicles,...portals]
  for(const c of street.cars){
   if(abs(c.x-311)>13||c.z<70||c.z>81)continue
   const b=[c.x+(c.front-c.rear)*.5*sin(c.yaw),c.z+(c.front-c.rear)*.5*cos(c.yaw),c.yaw,c.length/2,c.width/2]
   for(const p of foot.living){
    if(abs(p.x-311)>7||p.z<72||p.z>78||abs(c.x-p.x)>6)continue
    if(c.id===p.board39&&c.doors.RR>.01&&c.speed<.05){insideCabs++;continue}
    curb++
    if(overlap(p.x,p.z,.212,b))bad('curb',[i,p.kind,p.x,p.z,p.board39,c.id,c.x,c.z])
   }
  }
  let bays=0
  for(const g of E.pending.values()){
   phase.add(g.stage)
   if(g.stage!=='차로'&&g.stage!=='정문으로'&&!g.ready)bays++
   for(const p of g.people){
    const b=old.get(p.id)
    if(b){
     const d=hypot(b[0]-p.x,b[1]-p.z)
     maxStep=max(maxStep,d)
     if(d>.15)bad('person jump',[i,g.c.id,b.slice(0,2),p.x,p.z,g.stage])
     if(d>.002&&p.mode==='walk'&&b[2]==='walk'){
      walk++
      if(((p.x-b[0])*sin(p.angle)+(p.z-b[1])*cos(p.angle))/d<.95)bad('sideways',[i,g.c.id,p.x,p.z])
     }
    }else if(i&&p.sit<.99&&!(p.z<25.1||p.x<334.5&&p.z===-7.5))bad('pop-in',[i,p.id,p.x,p.z])
    old.set(p.id,[p.x,p.z,p.mode,p.inside])
    if(live.has(p.id))bad("double person",[i,p.id]);live.add(p.id)
    if(p.inside)continue
    for(const [c,box]of all){
     if(abs(c.x-p.x)>7||abs(c.z-p.z)>7)continue
     if(c===g.c&&p.mode==='board'&&g.doors[p.child?2:0]>.01)continue
     checks++
     if(overlap(p.x,p.z,p.r,box))bad('yard pedestrian',[i,g.stage,g.c.id,c.id,p.x,p.z,c.x,c.z])
    }
   }
  }
  for(const [g,c] of E.riding())for(const p of g.people){
   if(live.has(p.id))bad("double rider",[i,p.id]);live.add(p.id);old.delete(p.id)
  }
  for(const id of past)if(!live.has(id)&&old.has(id)){const [x,z,mode,seat]=old.get(id);if(!seat&&z>25.1)bad('pop-out',[i,id,x,z])}
  past.clear();for(const id of live)past.add(id)
  // 길 위로 넘어간 월경차와 주차장 근처의 기존 횡단보도·인도 사람도 확인
  for(const p of foot.living)for(const [q,b,k] of all){
   if(abs(q.x-p.x)>7||abs(q.z-p.z)>7)continue
   footN++
   if(overlap(p.x,p.z,.212,b))bad('sidewalk',[i,p.kind,p.x,p.z,q.id,q.x,q.z])
  }
  for(const e of street.events)if(e.type==='board'&&e.station==='taxi'&&process.env.PROFILE)console.error('TAXI',i/20,e.id,e.pickup39)
  for(const e of street.events)if(e.type==='board'&&e.station==='taxi')board.add((e.pickup39?'pickup ':'taxi ')+e.id)
  last=street.frame
  if(i%200===0&&process.env.TIME39)console.error(i/20,'bays',bays,'road',street.cars.length,'in',Y.entering.map(a=>a.c.id).join(),Y.stats.out,'out',Y.moving.map(q=>q.id+(q.out?'↑':'↓')+Math.round(q.z)+q.why+(q.why==='차'?q.by:'')+':'+Math.round(q.stuck)).join(), 'active', [...E.pending.values()].filter(g=>!g.ready).length,'ready',[...E.pending.values()].filter(g=>g.ready).length)
  if(i%20===0&&process.env.PROFILE)console.error(i/20,bays,[...E.pending.values()].filter(g=>!g.ready&&g.stage!=="차로"&&g.stage!=="정문으로").map(g=>g.c.id).join(" "))
  if(i%20===0){frames.push(bays);distribution[bays]=(distribution[bays]||0)+1;sum+=bays;count++;sceneMin=min(sceneMin,bays);peak=max(peak,bays)}
 }
 inspect(0)
 for(let i=1;i<=seconds*20;i++){
  Y.minute=Day33.minute=m+i*.3/20
  if(i%10===0)street.setHour(Y.minute/60)
  const before=street.time
  street.step(.06)
  const dt=process.argv.includes('--draw')?street.time-before:.06
  Y.tick(dt);foot.update(dt,fr,64,{x:300,z:40},m>=1100?2:0)
  inspect(i)
  if(i%400===0)Y.events.length=0
 }
 if(E.stats.maxJoin>.02||E.stats.maxAngle>.01)bad('road discontinuity',E.stats)
 return {m,seconds,seed,curb,insideCabs,checks,footN,walk,stop,maxStep,maxCar,bays:[sceneMin,sum/count,peak],stats:E.stats,out:Y.stats.out,in:Y.stats.in,board:[...board],phase:[...phase],clock:process.argv.includes('--draw')?'street.time':'fixed',distribution,frames}
}
function walks(real){
 const home=make(real),Y=create({L,home,size,street:{cars:[],handoffs:[]}})
 Y.jump(900)
 const E=Y.yard39,park=home.map(c=>[c,Y.body(c)])
 const grid=new Map(),cell=(x,z)=>Math.floor(x/6)*100+Math.floor(z/6)
 for(const pair of park)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const k=cell(pair[0].x,pair[0].z)+i*100+j
   if(!grid.has(k))grid.set(k,[]);grid.get(k).push(pair)
 }
 let checks=0,walkers=0,parties=0,contacts=0
 const errors=[]
 for(const c of home)for(const back of [false,true]){
  if(back&&![0,1,4,5].includes(Y.row(c.stall)))continue
  const g=E.party(c,back,true)
  walkers+=g.people.length;parties++
  const failures=new Set()
  for(let t=0;t<g.end;t+=.06){
   g.sample(t)
   for(const p of g.people){
    if(p.inside)continue
    for(const [o,b]of grid.get(cell(p.x,p.z))||[]){
     if(c===o&&p.mode==='board'&&g.doors[p.child?2:0]>.01)continue
     checks++
     if(overlap(p.x,p.z,p.r,b)){
      if(!failures.has(o.id)){errors.push([c.id,o.id,g.stage,p.x,p.z]);failures.add(o.id)}
      contacts++
     }
    }
   }
  }
 }
 if(contacts)bad('approach',[contacts,errors.slice(0,25)])
 return {real,checks,parties,walkers,contacts}
}

const mode=process.argv[2]
if(mode&&!['walks','paths'].includes(mode)&&(!Number.isFinite(+mode)||!Number.isInteger(+(process.argv[3]||60))||+(process.argv[3]||60)<1||!Number.isInteger(+(process.argv[4]||1286))))throw Error('node tools/yard39_check.cjs [paths|walks|900|1215|600] [seconds] [seed] [--draw]')
const report=mode==='walks'?[walks(false),walks(true)]:mode==='paths'?[audit(false),audit(true)]:mode?[run(+mode,+(process.argv[3]||60),+(process.argv[4]||1286))] :[audit(false),audit(true),walks(false),walks(true),...[600,900,1215].map(m=>run(m,60,1286))]
console.log(JSON.stringify({report,failures:Object.fromEntries(fail),events},null,2))
if(fail.size)process.exitCode=1
