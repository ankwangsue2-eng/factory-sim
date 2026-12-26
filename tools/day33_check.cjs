const fs=require('fs'),assert=require('node:assert/strict'),P=__dirname+'/../lab/gpt/a26/packs/',day=require(P+'day33.js'),d=require(P+'day33.json')
const rows=[['층','구역','지점','영업 시작','주문·접수 마감','영업 종료','준비 시간','종료 뒤']]
const A=day.create(d),time=t=>day.hh(t,true)
let tests=0
for(const shop of d.roster){
 let id=shop.id
 for(const [j,[o,l,e]]of shop.windows.entries()){
  assert(o<l&&l<=e)
  assert(!A.shop(id,o-.001).open&&A.shop(id,o).order)
  assert(A.shop(id,l-.001).order&&!A.shop(id,l).order)
  assert(A.shop(id,e-.001).open&&!A.shop(id,e).open)
  if(j>0)assert.equal(A.shop(id,o-.1).phase,'break')
  if(shop.floor==='7F')assert(e-l>=30&&e-l<=60)
  rows.push([shop.floor,shop.name,id,time(o),l===e?'—':time(l),time(e),shop.windows[j+1]?time(e)+'~'+time(shop.windows[j+1][0]):'—',A.shop(id,e).sign])
  tests+=3
 }
}
assert.equal(A.staff.length,241)
for(const t of [1235,1260,1320,1440,1469]){
 assert(!A.floor('2F',t).allowed&&A.floor('2F',t).rope&&!A.state(t).escalator)
 assert(!A.admit('2F',t).ok)
 assert(A.state(t).nightDoor&&A.state(t).parking&&A.state(t).valet)
}
assert(A.floor('1F',5).open.includes('cinema')&&!A.shop('1F',5).open)
assert(!A.shop('cinema',30).open&&A.shop('cinema',29.99).open)
assert.deepEqual(A.floor('16F',1320).open,['16B'])
assert(A.shop('16R',900).phase==='break'&&!A.shop('16R',1049).open)
assert(!A.admit('course',1210).ok&&A.admit('course',1210,true).ok)
for(const seed of [1286,2251,3907]){
 const a=day.create(d,{seed,start:240})
 let arrive=new Set(),leave=new Set(),prev=new Set()
 for(let i=0;i<=18000;i++){
  const m=240+i*.08
  assert(Math.abs(a.now-m)<1e-6)
  if(i%10===0){
   const cur=new Set()
   for(let r of a.staff)if(a.duty(r,m)){cur.add(r.id);if(!prev.has(r.id))arrive.add(r.id)}
   for(let id of prev)if(!cur.has(id))leave.add(id)
   prev=cur
   for(let s of d.roster){
    const v=a.shop(s.id,m),w=s.windows.find(w=>m>=w[0]&&m<w[2])
    assert.equal(v.open,!!w);assert.equal(v.order,!!w&&m<w[1]);tests+=2
   }
  }
  if(i<18000)a.advance(1/30)
 }
 assert.equal(arrive.size,241);assert.equal(leave.size,241)
 console.log(seed,'600 s · 직원 출근',arrive.size,'퇴근',leave.size,'잔류',prev.size)
}
console.log('창구',d.roster.length,'구간',rows.length-1,'영업·주문 경계 및 상태 확인',tests)
if(process.argv.includes('--csv'))fs.writeFileSync(__dirname+'/../day33/hours.csv','\ufeff'+rows.map(r=>r.join(',')).join('\r\n'))
