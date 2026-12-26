const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const P=__dirname+'/../lab/gpt/a26/packs/',S=require(P+'day33.js'),J=require(P+'journey33.js')
const data=require(P+'day33.json'),D=require(P+'journey33.json')
for(const search of ['','?people=0','?cars=1','?people=10']){
 const ctx={document:{},location:{search},URLSearchParams}
 vm.createContext(ctx)
 for(const n of ['day33','journey33','journey33View'])vm.runInContext(fs.readFileSync(P+n+'.js','utf8'),ctx)
 assert.equal(ctx.Day33Boot,undefined);assert.equal(ctx.Journey33,undefined);assert.equal(ctx.Journey33View,undefined)
}
console.log('people=1 외의 주소 4개에서 시계·여정 시작 0')
for(const seed of [1286,2251,3907]){
 const a=S.create(data,{seed}),j=J.create(a,D);a.connect(j)
 let lifts=0,pre=0,after=0,sensors=0,cases=0
 assert.deepEqual(j.follow(10,'15:00'),j.follow(10,900))
 assert.deepEqual(j.ledger('00:30'),j.ledger(1470))
 for(const v of j.rides){
  const m=(v.a+v.b)/2,door=j.liftAt(v.floor,v.id,m)
  assert.equal(door.open,1)
  if(m>=1200||m<630)assert.equal(v.id,D.service)
  lifts++
 }
 for(const g of j.groups){
  const r=g.track
  for(const s of r.list){
   if(s.k==='1F'&&s.z!==s.Z&&min(s.z,s.Z)<=30&&max(s.z,s.Z)>30){
    const t=s.a+(30-s.z)/(s.Z-s.z)*(s.b-s.a),x=s.x+(s.X-s.x)*(t-s.a)/(s.b-s.a)
    if(t<630||t>=1200){assert(Math.abs(x-303.4)<.95,'야간 출입구 '+g.id+' '+x+' '+t);after++}else pre++
    const check=j.sensors('1F',t-.92).filter(v=>v.agent===g.number)
    if(!check.some(q=>Math.hypot(q.x+260-x,q.y+12)<1.39))throw Error('감지 누락 '+g.id+' '+t)
    sensors++
   }
   if(s.act==='turn'){const q=a.shop(s.shop,(s.a+s.b)/2);assert(q.open&&!q.order);cases++}
  }
 }
 assert(cases&&sensors&&after&&pre&&lifts)
 for(let t=1200;t<1470;t++){
  assert.equal(a.state(t).escalator,t<1235) // 20:35 까지는 나가는 손님을 태움
  for(const s of data.roster)if(s.kind==='retail'||s.floor==='B1'||s.floor==='13F')assert(!a.admit(s.id,t).ok)
 }
 const g=j.groups[0]
 assert.deepEqual(g.visits,['2F','7F-03'])
 assert.equal(g.slot,'B3/N-51')
 assert.deepEqual(g.members.map(p=>p.id),[10,11])
 for(const step of ['pay','receive','eat','load','enterCar']){
  const s=g.track.list.find(q=>q.act===step),t=(s.a+s.b)/2
  const p=j.follow(10,t)
  assert.equal(p.bag,['receive','eat','load'].includes(step))
  assert.equal(p.carId,'C1')
  assert.deepEqual(p.party,[10,11]);assert.equal(p.body,'guest_02')
  assert.equal(j.follow(11,t).body,'guest_09')
  assert.equal(j.visible(p.floor,t).filter(v=>v.group===p.group).length,2)
 }
 console.log(seed,'승강기 문',lifts,'정문 경로',pre,'야간 경로',after,'통과 전 감지',sensors,'마감 회차',cases)
}
function min(a,b){return Math.min(a,b)}
function max(a,b){return Math.max(a,b)}
