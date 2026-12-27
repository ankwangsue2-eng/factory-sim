/* ci/33 검증. 브라우저 없이 배포 묶음과 실제 층 자료에서 최초 배치, 인물별 성별과 화장실 배정을 검사한다.
   node tools/eyefix38_check.cjs [시작값 ...] */
const path=require('path'),fs=require('fs'),vm=require('vm'),dir=path.resolve(__dirname,'../lab/gpt/a26/packs')
const get=file=>require(path.join(dir,file))
const wc=get('restroom33.js')
globalThis.window=globalThis;globalThis.THREE={};globalThis.location={search:'?people=1'}
const code=fs.readFileSync(path.join(dir,'people6.js'),'utf8')
vm.runInThisContext(code.replace('function simulation(D,','globalThis.testSim=simulation;function simulation(D,'),{filename:'people6.js'})
for(const file of ['people-body','people-family','people-upper','wardrobe34','wardrobe34-catalog','wardrobe34-plan','wardrobe34-W','wardrobe34-M','wardrobe34-K','wardrobe34-collections'])get(file+'.js')
const models={...STAFF6_DATA.models,...STAFF6_FAMILY.models}
const bodies=Object.values(models).filter(m=>m.sex&&!m.kid).map(m=>m.sex)
const bad=[],rows=[],arg=process.argv.slice(2).map(Number),seeds=arg.length?arg:[121921]
for(const floor of ['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')])wc.put(get('restroom33/'+floor+'.json'))
const kitchen=require('../lab/people/src/kitchen33-14F.js'),D={staff:[],canteen35:{slots:new Map()}},bites=[]
for(let i=0;i<24;i++){
 D.staff.push({id:i,job:'office'});D.canteen35.slots.set(i,[{key:'wave'}])
 bites.push(kitchen.seat35({id:'wave',index:i>>3,people:Array(8).fill(i),t:70},i%8,D,0))
}
for(const seed of seeds)for(const key of ['17F','14F','15F','B1','B2',...Array.from({length:13},(_,i)=>(i+1)+'F'),'16F']){
 get('people-'+key+'.js')
 const q=structuredClone(PEOPLE_FLOOR[key]),spec=wc.data.get(key)
 const staff=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length+(q.F.hosts?.length||0)+(q.F.patrol?.length||0)
 const kin=!q.F.closed36&&!q.F.upper?.staffOnly&&key!=='B2',guests=q.F.closed36?0:Math.max(1,Math.min(400-staff-(kin?6:0),q.guests||320))
 globalThis.Upper26?.select(q.F.upper)
 globalThis.supply33={kitchens33:{'14F':{bites}}}
 const sim=testSim({[key]:q.D},{...q.P,floors:{[key]:q.F}},guests,seed,false,null,bodies,{family:kin}),f=sim.frames[key]
 if(key==='12F'){
   if(f.nav.free(302,-51,.17)||sim.roster.some(a=>a.x>293.28&&a.x<306.72&&a.y< -43.75))bad.push([key,'북쪽 빈 공간',seed])
 }
 if(key==='14F'){
  const seats=new Set(bites.map(a=>a.seat))
  if(seats.size!==24||sim.roster.some(a=>seats.has(a.chair))||f.open.some(q=>seats.has(q.q[3])))bad.push(['예약석',seed])
  for(const b of bites)for(let i=0;i<b.pre.time;i+=.03){
   const p=b.pre.at(i);if(!f.nav.free(p.x,p.z,.18)){bad.push(['배식 입구',seed,p]);break}
  }
  for(const sh of f.shops.filter(s=>s.id==='28-직원 식당'))for(const [x,z] of sh.queue)if(!f.nav.free(x,z,.18))bad.push(['계산 줄',seed,x,z])
 }
 const deck=ANS_WARDROBE.book(),keys=sim.roster.map(a=>ANS_WARDROBE.actor(a,key))
 const first=deck.plan(keys),again=deck.plan(keys.slice().reverse()).reverse()
 if(first.some((v,i)=>v!==again[i]))bad.push([key,'인물 순서에 따른 계획 변경'])
 let result={seed,key,N:sim.roster.length,kin:0,staff:0,diff:0,wcDiff:0,inside:0}
 const room=(x,z)=>spec.rooms.find(({bounds:[l,t,r,b],type,overlap})=>!overlap&&type!=='nurse'&&x>l&&x<r&&z>t&&z<b)
 for(const a of sim.roster){
  const hit=room(a.x,a.y)
  if(hit){result.inside++;bad.push([key,seed,a.id,a.role,hit.id,a.x,a.y])}
  if(a.fam6)result.kin++
  if(a.role!=='employee')continue
  result.staff++
  const s=sim.sexOf(a),m=first[sim.roster.indexOf(a)].누구
  if(!s||m!==(s==='F'?'여':'남'))result.diff++
  // 원래의 위치·키·명단을 유지하고, 휴게 상태만 별도로 가정.
  const frame={key},api=wc.create(spec,{frame,auto:false,bodies,sexOf:sim.sexOf})
  const b={id:a.id,role:a.role,f:frame,x:a.x,y:a.y,px:a.x,py:a.y,stature:a.stature,sex:a.sex,sex33:a.sex33,a:0,pa:0,chair:-1,state:'break',speed:1.2}
  if(!api.request(b,{break:true,ask:false,urinal:false,long:true})||b.wc33.j.r.type!==s)result.wcDiff++
  api.dispose()
 }
 if(kin&&result.kin!==6)bad.push(['가족 누락',key,seed,result.kin])
 if(result.diff||result.wcDiff)bad.push(['성별',result])
 console.log(JSON.stringify(result));rows.push(result)
}
console.log(JSON.stringify({total:rows.reduce((u,r)=>{for(const k of ['N','kin','staff','diff','wcDiff','inside'])u[k]=(u[k]||0)+r[k];return u},{}),bad:bad.slice(0,24)}))
// 지하 2~5층 주차장은 별도 일꾼으로 실제 차와 보행자를 초기화한다.
const vehicle=fs.readFileSync(path.join(__dirname,'cars38_check.cjs'),'utf8')
const init=vehicle.slice(0,vehicle.indexOf('function box(c)')).replace(/^#![^\n]*/,'')
if(!init.includes('const S=W.S()'))throw Error('주차장 검사 접점 변경')
const garage38=new Function('require','__dirname',init+';return {models:head.cars,source:src,walk:S.floors.find(f=>f.key==="B3").walk,PK:W.PK(),people:I.peds.filter(q=>q.f&&!q.inside).map(q=>[q.f.key,q.id,q.x,q.z])}')(require,__dirname)
const pedestrians=garage38.people
const {GX,GZ,NX,CG}=garage38.PK
const at=(x,z)=>garage38.walk[Math.floor((x-GX)/CG)+NX*Math.floor((z-GZ)/CG)]
// merge40은 원래 B3 건널목의 양쪽 통행 칸을 유지한다.
if(!at(336.125,5.5)||!at(337.375,5.5)||at(336.8,5.5)!==2)bad.push(['B3 원래 통행 칸',at(336.125,5.5),at(336.8,5.5),at(337.375,5.5)])
const J=garage38.source
const limit=new Function('const {cos,sin,min,max,abs}=Math;'+J.slice(J.indexOf('function doorLimit38('),J.indexOf('async function mount({LEVEL'))+';return doorLimit38')()
for(const [i,m] of garage38.models.entries()){
 const car={type:i,x:0,y:0,z:0,yaw:0,doors:[1,1,1,1]},other={...car,x:m.size[0]+.62}
 limit(car,[car,other],garage38.models)
 if(!(car.doors[0]>.05&&car.doors[0]<1&&car.doors[1]===1))bad.push(['문각',m.key,car.doors])
}
const nByFloor=Object.fromEntries(['B2','B3','B4','B5'].map(k=>[k,0]))
let nBad=0
for(const [key,id,x,z]of pedestrians){
 if(!wc.data.has(key)||!Number.isFinite(x+z))throw Error('주차장 보행자 위치 자료 오류 '+key)
 nByFloor[key]++
 for(const {bounds:[x0,z0,x1,z1],type,overlap} of wc.data.get(key).rooms){
  if(!overlap&&type!=='nurse'&&x>x0&&x<x1&&z>z0&&z<z1){nBad++;bad.push([key,id,x,z])}
 }
}
console.log(JSON.stringify({parking:nByFloor,inside:nBad,bad:bad.slice(0,10)}))
if(bad.length)process.exitCode=1
