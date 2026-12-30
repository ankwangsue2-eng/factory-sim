/* AN'S identity36. Classic script, no I/O. Ownership is in the world, not a draw list. */
;(function(G){
'use strict'
const FLOORS=['B2','B1',...Array.from({length:17},(_,i)=>i+1+'F')]
const nativeId=(k,j)=>1000000+(FLOORS.indexOf(k)+1)*10000+j
const number=(v,n=0)=>Number.isFinite(v)?v:n
const label=k=>({B1:'식품관',B2:'로비','1F':'화장품','2F':'잡화','3F':'여성복','4F':'의류','5F':'스포츠','6F':'아동용품','7F':'식사','8F':'생활용품','9F':'가전','10F':'서점·취미','11F':'전시','12F':'전시','13F':'문화홀','16F':'식사','17F':'라운지'})[k]||k
const tints=[0x0f4136,0x25375a,0x6e1f2c,0xdcb9b6,0xb38d55,0x56426a,0xe0cfae,0x31503f]
const linear=c=>[...([16,8,0].map(j=>Math.pow((c>>j&255)/255,2.2))),0]
const tintOf=q=>q.tint? q.tint.slice(0,3).reduce((c,x)=>c*256+Math.round(255*Math.pow(Math.max(0,x),1/2.2)),0):null
const asBag=(q,id,i)=>Object.freeze({token:id+'/'+i,kind:q.kind,color:tintOf(q),tint:q.tint&&Object.freeze([...q.tint]),how:'hand',side:q.side||-1,n:q.n||0,turn:q.turn||0})
const hands=a=>(a.carry6||[]).filter(v=>v.how==='hand'&&!v.off)
function props(bags,ground=0){return bags.map(q=>({...q,tint:q.tint&&[...q.tint],floor:ground}))}
function create(A,{W=G.ANS_WARDROBE,J=A?.journey,seed=A?.seed||36,trips=null}={}){
 // The stock staff palette has just 16 x 16 combinations per job.
 // Expand only when all original trim combinations for this uniform have already been tried.
 if(W&&!W.partner?.identity36){
  const choose=W.partner
  const partner=function(p,n){
   choose?.call(W,p,n)
   if(p.직원&&p.신발&&n>=256){
    const step=Math.min(5,n>>8)
    p.신발.배색=(p.신발.배색+step*0x030504)&0xffffff
   }
  }
  partner.identity36=true;W.partner=partner
 }
 const records=new Map(),rooms=new Map(),parked=new Map(),jobs=new Map(),cars=new Map(),events=[],sources=new Map()
 const saved39=new Map()
 const epoch=()=>A?Math.floor((A.now-240)/1440):0
 const spares=new WeakMap()
 let spare=0,generation=epoch(),t0=A?.minute??630,off=null,selected=0,pending=null,active=true
 const now=()=>A?.minute??630
 const localTime=(m=now())=>Math.max(0,Math.min(1050,m-630))*(A?.data?.seconds||600)/1440
 const event=(type,r,x)=>{events.push({m:now(),type,id:r?.id,...x})}
 // 옷장은 커플 열쇠 하나에 두 사람만 받음(셋째면 오류 → 사람이 모두 꺼짐). 배우가 주는 열쇠는 '층/무리 차례' 라, 손님 수가 다르게 열려 무리 차례가 밀리면
 // 딴 두 사람이 앞 두 사람의 열쇠를 또 씀(3F/43, 12/29). 열쇠의 임자는 무리(번호 가운데 가장 작은 것)로 보고, 임자가 다르면 그 무리의 새 열쇠를 줌
 const pairs27=new Map()
 function pair27(id,party,key){
  if(key==null||key==='')return key
  const mine=party.length===2?Math.min(...party):null
  for(const k of [String(key),'새/'+mine,'새/'+mine+'/'+id]){
   if(mine==null)return null
   let q=pairs27.get(k);if(!q)pairs27.set(k,q={mine,ids:new Set()})
   if(q.mine===mine&&(q.ids.has(id)||q.ids.size<2)){q.ids.add(id);return k}
  }
  return null
 }
 function add(id,source,party,desc={},body,stature=1){
  if(!Number.isSafeInteger(id)||id<1)throw Error('번호 '+id)
  const old=records.get(id)
  if(old){if(old.source!==source)throw Error('번호 충돌 '+old.source+' / '+source+' #'+id);return old}
  if(desc.커플!=null)desc={...desc,커플:pair27(id,party,desc.커플)}
  const look=W?.world.person(id,desc)
  const p={id,source,party:Object.freeze([...party]),body:body||look?.몸,get look(){return W?.world.person(id)},stature,visits:[],buys:[],bags:[],receipts:new Set(),at:null}
  records.set(id,p)
  return p
 }
 function tag(r,a){
  a.person34=a.identity36=r.id;a.look34=r.look;a.party36=r.party
  return a
 }
 function visit(r,name,m){
  if(name&&r.visits.at(-1)?.name!==name)r.visits.push({at:m,name})
 }
 function sale(r,token,item,m,q){
  if(r.receipts.has(token))return false
  r.receipts.add(token);r.buys.push({at:m,item,token})
  if(q)r.bags.push(Object.freeze({...asBag(q,r.id,r.bags.length),at:m}))
  return true
 }
 function onboard(k,sim,m=now()){
  if(!FLOORS.includes(k))throw Error('현장 층 '+k)
  // 가족은 손님 뒤에 붙으므로 손님 수가 다르게 열리면 번호가 밀려, 아까 본 어른이 아이가 되었음(12/29) → 가족끼리 따로 셈
  // 휠체어 손님도 손님 수에 따라 몇 번째 사람인지가 바뀌어, 걷던 손님이 휠체어를 탄 사람이 되어 60 m 옆에 나타났음(12/29) → 가족 뒤에 이어 셈
  const kin=sim.roster.filter(a=>a.fam6).concat(sim.roster.filter(a=>!a.fam6&&a.wheel36)),own27=new Map()
  // 가족 두 무리 가운데 하나가 설 자리를 못 찾아 안 나온 날에는 차례가 밀려 엄마가 아빠가 됨 → 차례가 아니라 그 몸(guest_21~27)으로 번호를 매김
  {const used=new Set();kin.forEach((a,i)=>{const m=a.fam6&&/^guest_(\d+)$/.exec(a.work6||'');let j=9000+(m?+m[1]:a.fam6?100+i:200+i-kin.findIndex(b=>!b.fam6));while(used.has(j))j++;used.add(j);own27.set(a,j)})}
  // 직원은 손님 뒤에 붙으므로 손님 수가 다르게 열리면 번호가 밀려 손님 번호를 직원이 가짐(지하 1층 1020238, 12/29) → 직원끼리 따로 셈
  let crew27=8000;for(const a of sim.roster)if(a.role!=='guest'&&a.role!=='employee'&&!own27.has(a))own27.set(a,crew27++)
  const num=a=>nativeId(k,own27.get(a)??a.id)
  let room=rooms.get(k)
  if(room?.sim===sim)return room
  if(room&&room.sim!==sim)throw Error('같은 층 두 번 가동 '+k)
  room={k,sim,sec:0,last:0,people:[],day:generation,num}
  rooms.set(k,room)
  const saved=saved39.get(k)||null
  saved39.delete(k)
  for(const a of sim.roster){
   const row=saved?.get(num(a)),r0=row?.role===a.role&&records.get(row.id)
   if(r0&&!r0.actor&&r0.home===k){
    Object.assign(a,row.data);if(row.data.body6)a.work7=a.work6
    r0.actor=tag(r0,a)
    a.carry6=(a.carry6||[]).filter(q=>q.how!=='hand').concat(props(r0.bags,G.PEOPLE_FLOOR?.[k]?.ground||0))
    a.hasBag=!!r0.bags.length
    const f=a.f,n=f?.nav,o=row.at
    if(o&&f?.key===k&&a.state==='stroll'&&a.chair<0&&!a.s&&!a.station&&!a.cart7&&!a.party29&&!a.fam6&&
       G.Audit37?.free?.(f,[o.x,o.z],.41)&&!n.near(o.x,o.z,a,.83)){
     n.remove(a);a.x=a.rx=a.px=o.x;a.y=a.ry=a.py=o.z;a.a=a.pa=a.ra=o.yaw;n.insert(a)
     a.field=a.via=null;a.best=Infinity
    }
    room.people.push(r0)
    continue
   }
   // 이 층 사람이 다른 층으로 옮겨 가 있으면(life27) 그 번호를 뺏지 않고 새 번호를 줌
   const f=a.fam6,g=a.party29?.list||(f?.lead?[f.lead,...f.kids]:[a]),lost=x=>{const own=records.get(num(x));return !!own&&(own.actor?own.actor!==x:own.home!==k||!!saved&&!saved.has(num(x))/* 전전번에 본 사람(지난번에는 손님이 적어 명부에 없었음): 그 번호에 딴 얼굴·키의 몸을 입히지 않음, 12/29 */)}
   if(!f&&!spares.has(a)&&g.some(lost))for(const x of g)spares.set(x,2500000+ ++spare)
   const id=spares.get(a)||num(a),members=[...new Set(g.map(x=>spares.get(x)||num(x)))]
   if(!members.includes(id))members.push(id)
   const d=W?.actor(a,k,id)||{}
   if(d.보호자)d.보호자=spares.has(a)?members[0]:f?.lead?num(f.lead):nativeId(k,d.보호자)
   const r=add(id,'local/'+k,members,d,null,a.stature)
   r.actor=tag(r,a);r.home=k;r.staff=a.role!=='guest'||!!sim.frames[k]?.p.upper?.staffOnly
   r.bags=hands(a).map((q,i)=>Object.freeze({...asBag(q,id,i),at:630,prior:true}))
   r.firstBags=r.bags.length
   r.initial={face:a.face6,height:a.stature,head:a.work6}
   r.own=(a.carry6||[]).filter(q=>q.how!=='hand')
   room.people.push(r)
  }
  sampleRoom(room,m)
  return room
 }
 function payment(a,m,s){
  const r=records.get(a.identity36);if(!r)return
  const q=hands(a),last=a.carry6?.at(-1)
  const item=s?.title||s?.name||a.lastShop36||label(r.home)
  const token=last?.how==='hand'?'bag/'+q.length:'till/'+(a.since??m)+'/'+item
  if(sale(r,token,item,m,last?.how==='hand'?last:null))visit(r,item,m)
 }
 function syncOne(r,m){
  const a=r.actor
  if(a.identity36!==r.id)throw Error('번호 바뀜 '+r.id)
  if(a.carry6!==r.carry){
   r.carry=a.carry6
   const q=hands(a)
   for(let i=r.bags.length;i<q.length;i++)sale(r,'bag/'+(i+1),a.s?.title||a.lastShop36||label(r.home),m,q[i])
  }
  let k=a.f?.key||a.ride6?.key||(a.transit?.type==='main'?'OUT':'LIFT')
  if(a.ride6&&a.ride6.key!==r.home&&!a.f)k=a.ride6.key||'LIFT'
  if(k!==r.k){r.k=k;if(k===r.home)visit(r,k,m)}
  const name=a.wc33?'화장실':a.state==='eat'?'식당':a.s?.title||a.s?.name||a.room?.title
  if(name){a.lastShop36=name;visit(r,name,m)}
  r.at=m
 }
 function sampleRoom(room,m=now()){for(const r of room.people)syncOne(r,m);room.last=m}
 function local(r,m){
  const a=r.actor
  if(m<630||m>=1200)return null
  return {id:r.id,k:r.k,floor:r.k,x:a.ride6?number(a.rx,a.x):a.x,z:a.ride6?number(a.ry,a.y):a.y,
    yaw:a.ra??a.a,lift:a.lift6||0,act:a.wc33?'restroom':a.state,body:r.body,party:r.party,staff:r.staff,
    via:a.transit?.type||a.ride6?.type||a.transit?.port,bag:r.bags.length>0,bags:r.bags,person34:r.id,look34:r.look}
 }
 // Keep civil identities, purchases and free walking positions. No floor, nav or actor in a saved row.
 function release39(k){
  const p=parked.get(k),room=rooms.get(k)
  if(!p||!room)return
  clearTimeout(p.until39)
  const rows=new Map()
  for(const r of room.people){
   const a=r.actor,data={}
   for(const key of attributes){
    const v=a[key]
    if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))data[key]=v
    else if((key==='look'||key==='wear6')&&Array.isArray(v)&&v.every(n=>Number.isFinite(n)))data[key]=v.slice()
   }
   if(Number.isFinite(a.stride6))data.stride=a.stride6 // 쟁반을 든 동안 짧아진 보폭이 아니라 본디 보폭
   const at=a.f?.key===k&&a.state==='stroll'&&a.chair<0&&!a.s&&!a.station&&!a.cart7&&!a.hand7&&!a.party29&&!a.fam6?
    {x:a.x,z:a.y,yaw:a.a}:null
   rows.set(room.num(a),{id:r.id,role:a.role,data,at})
   const m=now(),v=local(r,m)
   r.lastSeen=v&&{...v,minute:m}
   r.actor=r.carry=r.own=null
  }
  saved39.set(k,rows)
  rooms.delete(k);parked.delete(k);p.rr?.dispose?.()
 }
 function park(k,state){
  if(!active||!state.sim||rooms.get(k)?.sim!==state.sim)return false
  for(const id of parked.keys())release39(id)
  const room=rooms.get(k);sampleRoom(room)
  parked.set(k,state)
  // Only keep a departing link until the next room can accept a passenger, at most 1.5 s.
  if(room.people.some(canMove))state.until39=setTimeout(()=>release39(k),1500)
  else release39(k)
  return true
 }
 function take(k){const q=parked.get(k);if(q)clearTimeout(q.until39);parked.delete(k);return q}
 // CPU state survives GPU disposal. Cold floors catch up to the single civil clock on demand.
 function step(k,sim,delta,draw,side,civil=false){
  const room=rooms.get(k)
  if(!room||room.sim!==sim||!(delta>=0))return
  // 나눠 셈하기(rest26.js Flow48): 한 장에 걸음 하나(0.125초)만. 남은 것은 room.sec 가 덜 간 채라 다음 장에 이어짐
  const F=G.Flow48;if(F&&!draw&&F.on&&F.step===0){F.left=Math.max(0,delta-.125);delta=Math.min(delta,.125)}
  let n=delta
  do{
   const dt=Math.min(n,.25)
   if(civil){room.sec=localTime();room.minute=now()}
   else{room.sec+=dt;room.minute=630+room.sec*1440/(A?.data?.seconds||600)}
   sim.advance(dt,k,!!draw&&n<=.25);side?.(sim.clock)
   n-=dt
  }while(n>1e-7)
  sampleRoom(room,room.minute);exchange(room)
 }
 function register(k,sim){
  const room=onboard(k,sim)
  if(!room.started){room.started=true;room.sec=0}
  return room
 }
 function elapsed(k,sim,dt,draw=true,side){
  const r=register(k,sim)
  if(A&&!sim.home38&&now()>=1200&&!sim.frames[k]?.rr33?.jobs.size&&!A.floor?.(k)?.retail){r.sec=localTime();return}
  // The slow clock changes shop hours, not walking speed. Keep civil timestamps on the ledger.
  if(A&&sim.home38&&A.easy&&A.speed<=1){
   if(!A.paused&&A.speed>0)step(k,sim,dt,draw,side,true)
   return
  }
  step(k,sim,A?Math.max(0,localTime()-r.sec):dt,draw,side)
 }
 function receipt(a,s){const r=records.get(a.identity36);if(r)payment(a,rooms.get(r.home).minute||now(),s)}
 function forHour(k){return rooms.get(k)?.minute??now()}
 function reset(){
  stop()
  for(const j of jobs.values())if(!j.returned&&!j.left&&j.up.size===j.people.length)back(j)
  for(const p of parked.values()){clearTimeout(p.until39);p.rr?.dispose?.()}
  saved39.clear();parked.clear();rooms.clear();calendar.clear();workers.clear()
  events.length=0;jobs.clear();cars.clear();sources.clear();records.clear()
  G.Life27?.clear?.() // 번호 장부가 새것이 되므로 이어지기 장부도 같이 버림(시계를 같은 날 앞으로 돌리면 날짜가 그대로라 옛 장부를 새 사람에게 놓다가 오류로 모두 꺼졌음, 12/29)
  generation=epoch();last=A.now;credit=0
  indexDay();indexStaff()
  api.ready=start()
 }

 // The physical worker injects no new store customers. Claim a pre-existing motor itinerary.
 const calendar=new Map()
 function indexDay(){
  if(!J)return
  for(const g of J.groups){
   const ids=g.members.map(p=>p.id),list=g.track.list
   const first=list.find(s=>s.k==='LIFT'),last=list.findLast(s=>s.k==='LIFT')
   if(/^B[345]$/.test(g.mode)&&first&&last&&first!==last)
    calendar.set(g.id,{g,first:first.a,last:last.b,lift:first.via})
   for(const p of g.members){
    const r=add(p.id,'journey',ids,{얼굴:p.body},p.body)
    r.g=g;r.seat=p.index;r.stature=r.look?.누구==='여'?.949:1.004
    let load=Infinity
    for(const s of list){
     if(s.act==='load'||s.act==='enterCar')load=Math.min(load,s.b)
     if(s.k==='LIFT'||s.k==='OUT')continue
     if(s.shop&&s.act!=='toLift'){
      const shop=A.shops[s.shop]
      visit(r,shop?.name||s.shop,s.a)
     }else if(s.act==='alight'||s.act==='entry'||s.act==='stepOut')visit(r,s.k,s.a)
     if(s.act==='film')visit(r,'영화관',s.a)
     if(p.index===0&&s.act==='receive'){
      const n=r.bags.length,c=tints[(p.id*29+n*5+seed)%tints.length]
      sale(r,'bill/'+g.id+'/'+s.n,label(s.k),s.a,{kind:n%2?'A02_paper_small':'A01_paper_large',tint:linear(c),side:n%2?1:-1,n:n>>1})
     }
     if(!p.index&&s.act==='eat')sale(r,'meal/'+g.id+'/'+s.shop,A.shops[s.shop]?.name||'식사',s.a)
    }
    r.load=load
   }
  }
 }
 indexDay()
 const seatsOf=g=>g.members.map(p=>{
  const r=records.get(p.id)
  return {body:r.body,stature:r.stature,person34:r.id,party36:r.party,index:p.index}
 })
 function onTrip(e){
  const job=cars.get(e.car)
  if(!job)return
  const {g,up,down}=job
  const id=g.members[e.seat]?.id,r=records.get(id)
  const m=now()
  if(e.type==='up'||e.type==='down'){
   if(!r)return
   const set=e.type==='up'?up:down
   if(set.has(e.seat)||e.type==='down'&&!up.has(e.seat))return
   set.set(e.seat,m)
   if(e.lift)job.lift=e.lift
   if(e.type==='up'&&up.size===g.members.length)job.shift=Math.max(0,m-job.first)
  }else if(!['parked','leaving','left'].includes(e.type)||job[e.type]!=null)return
  else job[e.type]=m
  event(e.type,r,{car:e.car,group:g.id,seat:e.seat,t:e.t,bag:e.bag,lift:e.lift})
 }
 if(trips)off=trips.on(onTrip)
 async function reserve(group,{hold=null,key='k5'}={}){
  const slot=calendar.get(group)
  if(!trips||!slot)return {ok:false,why:'직접 주차하는 여정 필요'}
  if(jobs.has(group)||sources.has(group))return {ok:false,why:'이미 맡은 여정'}
  const {g}=slot,people=seatsOf(g)
  if(hold&&(hold.held||hold.n!==people.length||hold.floor!==g.mode||cars.has(hold.car)))return {ok:false,why:'차량 인원·층·예약 확인'}
  sources.set(group,true)
  let q
  try{q=hold?await trips.hold(hold.car,people):await trips.book({floor:g.mode,key,trunk:true,people})}
  finally{sources.delete(group)}
  if(!q.ok)return q
  if(!active||generation!==epoch()||q.floor!==g.mode||q.n!==people.length){
   await trips.back(q.car,{people,bags:people.map(()=>0)})
   return {ok:false,why:'운영일·층·좌석 불일치'}
  }
  const job={...slot,...q,people,arrived:hold?g.enter:now(),up:new Map(),down:new Map(),shift:0,returnAt:Infinity,retry:0}
  if(hold){job.parked=now();people.forEach((p,i)=>job.up.set(i,now()));job.shift=0}
  jobs.set(group,job);cars.set(q.car,job)
  event(hold?'hold':'book',null,{group,car:q.car,stall:q.stall,floor:q.floor,people:people.map(p=>p.person34)})
  return q
 }
 async function start({all=true}={}){
  if(!trips||!J)return []
  const results=[],hero=J.people.get(J.featured)?.g.id
  const candidate=[...calendar.values()].filter(s=>now()<s.last-1).sort((a,b)=>a.first-b.first)
  const actual=candidate.find(s=>s.g.id===hero&&s.first-now()>175)||candidate.find(s=>s.first-now()>215&&s.last<1280)
  if(actual)results.push(await reserve(actual.g.id))
  const slots=await trips.list()
  for(const {g} of candidate){
   if(jobs.has(g.id))continue
   const hold=slots.filter(c=>c.state==='away'&&!c.held&&!c.valet&&c.n===g.members.length&&c.floor===g.mode&&!cars.has(c.car))
   for(const c of hold.slice(0,5)){
    const q=await reserve(g.id,{hold:c})
    if(q.ok){results.push(q);break}
   }
   if(!all&&results.some(q=>q.ok&&q.state==='away'))break
  }
  return results
 }
 async function back(job){
  if(job.pending||job.returned||job.left!=null||job.up.size!==job.people.length)return
  job.pending=true
  const bags=job.people.map(p=>records.get(p.person34).bags.length)
  try{
   const q=await trips.back(job.car,{people:job.people,bags,lift:job.lift,after:0})
   if(q.ok){
    job.bags=bags;job.returned=true;job.returnAt=now()
    event('back',null,{car:job.car,group:job.g.id,bags})
   }else{
    job.retry=now()+1.2
    event('retry',null,{car:job.car,why:q.why})
   }
  }finally{job.pending=false}
 }
 let credit=0
 function pulse(dt){
  if(!trips||!active||!jobs.size||[...jobs.values()].every(j=>j.left!=null))return
  if(dt>0){
   credit+=dt*(now()>=1230?12:4)
   while(credit>=.5){const n=Math.min(20,Math.floor(credit*2)/2);credit-=n;trips.tick(n)}
  }
  const waits=[]
  for(const j of jobs.values())if(!j.pending&&!j.returned&&j.up.size===j.people.length&&now()>=Math.max(j.retry,j.last+j.shift))waits.push(back(j))
  if(waits.length)return Promise.all(waits)
 }
 function decorate(q,r,t){
  const paid=r.bags.filter(b=>b.at<=t)
  q.person34=r.id;q.party=r.party;q.look34=r.look;q.bags=paid
  q.bag=paid.length>0&&t<r.load&&!q.inside
  q.bags36=q.bag?paid:[]
  return q
 }
 function journey(r,m){
  const j=jobs.get(r.g.id)
  if(!j){const q=J.follow(r.id,m);return q&&decorate(q,r,m)}
  const i=r.seat,up=j.up.get(i),down=j.down.get(i),t=m-j.shift
  if(m<j.arrived||j.left<=m)return null
  if(up!=null&&m>=up&&j.up.size===r.party.length&&t>=j.first&&t<j.last){
   const q=J.follow(r.id,t)
   if(q){q.carId=j.car;q.slot=j.stall;return decorate(q,r,t)}
  }
  const inbound=up==null||m<up,outbound=down!=null&&m>=down
  const inside=inbound?(j.parked==null||j.parked>m):j.leaving<=m
  const k=inside||inbound||outbound?j.floor:'LIFT'
  const q={k,floor:k,id:r.id,body:r.body,carId:j.car,slot:j.stall,mode:j.floor,inside,via:j.lift,
   act:inside?'ride':k==='LIFT'?'lift':inbound?'toLift':'returnCar',minute:m}
  if(k===j.floor&&r.here&&r.here.car===j.car&&r.here.outbound===outbound)Object.assign(q,r.here)
  decorate(q,r,outbound?Math.min(j.last,t):inbound?j.first-1:t)
  if(k===j.floor&&!outbound){q.bag=false;q.bags36=[]}
  return q
 }
 function collect(k,m){
  const out=[]
  for(const q of J.visible(k,m)){
   const r=records.get(q.id)
   if(!jobs.has(r.g.id))out.push(decorate(q,r,m))
  }
  for(const j of jobs.values())if(m-j.shift>=j.first&&m-j.shift<j.last&&j.up.size===j.people.length){
   for(const p of j.g.members){
    const q=journey(records.get(p.id),m)
    if(q&&q.k===k&&k!=='LIFT'&&!q.inside)out.push(q)
   }
  }
  return out
 }
 function claimed(c){return jobs.has('G'+c.group)||jobs.has(c.group)}
 function garage(a,car,i,bag,x,z){
  const job=cars.get(car)
  if(!job)return true
  const p=job.people[i],r=p&&records.get(p.person34)
  if(!r)return false
  const outbound=job.down.has(i)
  if(job.up.has(i)&&!outbound)return false
  r.here={x,z,yaw:a.ra??a.a,car,outbound}
  tag(r,a);a.body26=r.body;a.stature=r.stature
  // Worker carries a boolean. Seat ownership, number, tint and hand come from the receipts.
  if(!a.put26&&a.returning36!==outbound){
   a.returning36=outbound
   a.carry6=outbound?props(r.bags):[]
  }
  a.bag26=bag
  return true
 }
 // Attendance comes from Day33. The same employee can eat on 14F instead of working upstairs.
 const workers=new Map()
 function indexStaff(){
  // 어느 때 어느 층에 있나는 '그 분에 모두가 어디 있나' 를 통째로 셈한 뒤 한 사람만 꺼내 씀 → 같은 분끼리 모아 물어 한 번씩만 셈함(12/30: 직원 수×다섯 번 → 다른 분의 수만큼). 답은 같음
  const at=s=>[s.arrive,s.meal,s.meal+26,s.dinner,s.dinner+22].sort((a,b)=>a-b),where=new Map()
  for(const [m,s] of (A?.staff||[]).flatMap(s=>at(s).map(m=>[m,s])).sort((a,b)=>a[0]-b[0]))where.set(s.id+'/'+m,A.duty(s,m))
  for(const s of A?.staff||[]){
   const id=900000+s.id,r=add(id,'shift',[id],{제복:s.job},s.job)
   r.staff=true;r.shift=s;workers.set(id,s)
   for(const m of at(s)){
    const k=where.get(s.id+'/'+m);if(k)visit(r,k,m)
   }
  }
 }
 indexStaff()
 function shift(r,m){
  const s=r.shift,k=A.duty(s,m)
  if(!k)return null
  const q=A.night36?.at?.(s.id,m)
  if(q&&Number.isFinite(q.x+q.z))return {...q,floor:q.k,id:r.id,person34:r.id,party:r.party,look34:r.look,bags:[]}
  if(r.lastSeen?.k===k&&Math.abs(r.lastSeen.minute-m)<.20)return r.lastSeen
  const seats=A.data.floors[k].staff
  const i=A.staff.filter(a=>a.floor===k&&s.floor===k||s.floor!==k&&A.duty(a,m)===k).indexOf(s)
  const [x,z,yaw]=seats[i%seats.length]||[]
  return {k,floor:k,id:r.id,person34:r.id,body:r.body,party:r.party,x,z,yaw,staff:true,look34:r.look,bags:[],act:k!==s.floor?'eat':'work'}
 }
 function dayActor(k,q,a){
  const uid=q.person34||((q.id===909000||q.id===909001)?920000+(Object.keys(A.data.floors).indexOf(k)+1)*2+q.id-909000:q.id)
  if(!Number.isSafeInteger(uid)||uid<=0)return a
  const r=records.get(uid)||add(uid,'aux/'+k,[uid],q.staff?{제복:q.body}:{얼굴:q.body},q.body)
  r.lastSeen={...q,id:uid,k,floor:k,minute:now()}
  if(!r.g&&!r.shift)visit(r,k,now())
  a.stature=r.stature
  return tag(r,a)
 }
 function at(id,m=now()){
  const r=records.get(+id)
  if(!r)return null
  if(r.g)return journey(r,m)
  if(r.shift)return shift(r,m)
  if(r.actor){
   const room=rooms.get(r.home)
   if(parked.has(r.home)&&Math.abs(m-now())<1e-5&&room.sec<localTime(m))warm(r.home,localTime(m))
   return local(r,m)
  }
  const ride=G.Life27?.where?.(r.id);if(ride)return {...ride,floor:ride.k,id:r.id,body:r.body,party:r.party,bags:r.bags,person34:r.id,look34:r.look} // 층을 옮기는 중(life27): 따라가던 화면도 그 층으로
  return r.lastSeen&&Math.abs(r.lastSeen.minute-m)<.3?r.lastSeen:null
 }
 function history(id,m=now()){
  const r=records.get(+id);if(!r)return null
  const j=r.g&&jobs.get(r.g.id),t=m-(j?.shift||0)
  const visits=r.visits.filter(v=>v.at<=t),receipts=r.buys.filter(b=>b.at<=t),bags=r.bags.filter(b=>b.at<=t)
  return {...(r.g?J.history(id):null),id:r.id,party:r.party,person34:r.id,body:r.body,look34:r.look,
    car:j?.car||r.g?.vehicle?.id,slot:j?.stall||r.g?.slot,seat:r.seat,
    visits:visits.map(v=>v.name),timeline:visits,receipts,bags,now:at(id,m)}
 }
 function today(id,m=now()){
  const h=history(id,m);if(!h)return ''
  const q=h.now,s=h.slot&&String(h.slot),v=[...h.visits]
  if(q?.act==='restroom'&&v.at(-1)!=='화장실')v.push('화장실')
  const places=v.filter((n,i)=>n!==v[i-1]).join(' → ')
  const purchased=h.receipts.map(v=>v.item).join('·')
  const where=({lift:'승강기',returnCar:'내 차로',ride:'차 안',film:'영화 관람',eat:'식사',toLift:'승강기로'})[q?.act]
  return ['이 사람의 오늘',s&&'주차 '+s,places||q?.k||'이동 중',where,purchased&&'구매 '+purchased,
    h.bags.length?'봉투 '+h.bags.length+'개':''].filter(Boolean).join('  ·  ')
 }
 function ledger(m=now()){
  const floors={},native={},schedule={},duty={}
  let enter=0,exit=0,moving=0,parking=0
  function count(k,box){floors[k]=(floors[k]||0)+1;box[k]=(box[k]||0)+1}
  for(const r of records.values()){
   if(r.g){
    const j=jobs.get(r.g.id)
    if(m<(j?j.arrived:r.g.enter))continue
    enter++
    if(m>=(j?(j.left??Infinity):r.g.leave)){exit++;continue}
    const q=journey(r,m);if(!q)continue
    count(q.k,schedule)
    moving+=+(q.k==='LIFT'||q.k==='RAMP')
    parking+=+!!q.inside
   }else if(r.shift){
    if(m<r.shift.arrive)continue
    enter++
    const k=A.duty(r.shift,m);if(k)count(k,duty);else exit++
   }
  }
  const retail=m>=630&&m<1200
  for(const k of FLOORS){
   const n=rooms.get(k)?.people.length??G.Identity36?.counts?.[k]??0
   if(m>=630)enter+=n
   if(m>=1200)exit+=n
   if(retail){floors[k]=(floors[k]||0)+n;native[k]=n}
  }
  const inside=Object.values(floors).reduce((x,y)=>x+y,0)
  return {minute:m,enter,exit,inside,moving,parking,floors,native,schedule,duty,balance:enter-exit-inside}
 }
 // Swap *only* two free local simulation slots while both passengers are inside the link.
 // A person keeps all appearance / belongings. There is no frame with two owners of one ID.
 const attributes='person34 identity36 look34 party36 face6 work6 look stature build stride swing speed seed lift sway bob carry6 hasBag buys6 lastShop36 age29 body6 work7 wear6 paint6'.split(' ') // 그린 몸(body6…)도 같이: 빼면 다시 그릴 때 키를 몸 차례로 새로 정하고 보폭을 한 번 더 곱함(아이 보폭이 올 때마다 줄었음, 12/29)
 function canMove(r){
  const a=r.actor,t=a.transit
  return !r.staff&&r.party.length===1&&!a.f&&t&&a.state==='outside'&&!a.ride6&&!a.swap36&&
    !a.wc33&&!a.cart7&&!a.new6&&!a.host6&&!a.party29&&!a.fam6&&!a.kid6&&
    (t.type==='elevator'||t.type==='escalator')
 }
 function landing(pass,from,to){
  const t=pass.actor.transit
  const src=from.sim.frames[from.k].moves.find(q=>q.id===t.port&&q.out)
  if(!src?.path)return null
  const dst=to.sim.frames[to.k].moves
  if(t.type==='elevator')return dst.find(q=>q.id===t.port&&q.into&&q.path&&!q.booked&&!q.rider&&!q.owner)
  const dir=FLOORS.indexOf(to.k)-FLOORS.indexOf(from.k)
  if(Math.sign(src.path.at(-1)[2])!==dir)return null
  const p=src.path.at(-1)
  return dst.filter(v=>v.type===t.type&&v.into&&v.path&&Math.sign(v.path[0][2])===-dir&&!v.booked&&!v.rider&&!v.owner)
   .map(v=>[v,Math.hypot(v.path[0][0]-p[0],v.path[0][1]-p[1])]).sort((a,b)=>a[1]-b[1]).find(v=>v[1]<4)?.[0]
 }
 function pairRooms(left,right){
  if(!left||!right||left===right||Math.abs(left.sec-right.sec)>.501)return 0
  const m=left.minute||now()
  if(m<630||m>=1200)return 0
  const L=left.people.filter(canMove),R=right.people.filter(canMove)
  if(!L.length||!R.length)return 0
  for(const p of L){
   const dst=landing(p,left,right)
   if(!dst)continue
   for(const q of R){
    const src=landing(q,right,left)
    if(!src)continue
    const a=p.actor,b=q.actor,ap=left.people.indexOf(p),bp=right.people.indexOf(q)
    for(const v of [a,b])if(Number.isFinite(v.stride6))v.stride=v.stride6
    for(const key of attributes){const v=a[key];a[key]=b[key];b[key]=v}
    for(const [r,actor,room,at,door] of [[p,b,right,bp,dst],[q,a,left,ap,src]]){
     room.people[at]=r;r.actor=actor;r.home=room.k;r.k='LIFT'
     actor.swap36=door.id;actor.stride6=actor.hand6=actor.hold6=null;if(actor.body6)actor.work7=actor.work6
     actor.k6=0;actor.hasBag=!!r.bags.length;actor.transit.type=door.type;actor.transit.port=door.id
     const ground=G.PEOPLE_FLOOR?.[room.k]?.ground??A.data.floors?.[room.k]?.h??0
     for(const v of actor.carry6||[])if(v.how==='hand')v.floor=ground
     event('transfer',r,{to:room.k,via:door.id,kind:door.type,bags:r.bags.length})
     G.Life27?.swapped?.(r.id,(room===left?right:left).k,room.k,door)
    }
    return 2
   }
  }
  return 0
 }
 function exchange(room){
  if(rooms.size<2||room.sec-(room.exchange??-1)<.24)return
  room.exchange=room.sec
  for(const other of rooms.values())if(pairRooms(room,other))break
 }

 // A room stores the CPU-owned objects, never a renderer, mesh or texture. Unopened rooms are materialised lazily.
 function warm(k,sec,side){
  const room=rooms.get(k),p=parked.get(k)
  if(!room||sec<=room.sec)return
  step(k,room.sim,sec-room.sec,false,side||p?.clock)
 }
 function bridge(k){
  const cell={k,open:null,view:null,store:null,play:null,paused:false}
  cell.moved=(s,w,q)=>{cell.store?.X.moved(s,w,q);cell.view?.move(s,w,q)}
  cell.can=s=>!cell.view||cell.view.can(s)
  cell.actions={start:(...v)=>cell.play?.start(...v)}
  const calls=new Map()
  cell.lift={call(id){
    if(!cell.paused)return cell.open?.call(id)
    const t=rooms.get(k)?.sec||0;if(!calls.has(id)||t-calls.get(id)>6)calls.set(id,t+4)
   },open(id){
    if(!cell.paused)return cell.open?.open(id)||0
    const d=(rooms.get(k)?.sec||0)-calls.get(id);return d>=0&&d<4.6?Math.min(1,d/.8+.05):0
   }}
  cell.lift.accept=id=>cell.open?.accept?.(id)??true
  Object.defineProperty(cell.lift,'pass',{get(){
   if(!cell.paused&&cell.open?.pass)return (door,arriving)=>cell.open.pass(door,arriving)
  }})
  return cell
 }
 async function revive(k,sim,cell,side){
  const cold=!rooms.has(k),room=register(k,sim)
  if(cold)room.sec=localTime()
  cell.paused=true;room.cell=cell
  try{
   const target=localTime()
   let start=performance.now()
   while(room.sec+1e-6<target){
    warm(k,Math.min(room.sec+2,target),side)
    if(performance.now()-start>10){await new Promise(done=>setTimeout(done,0));start=performance.now()}
   }
   for(const a of sim.active)if(a.f&&!a.ride6&&!a.wc33&&a.goal){
    a.cold29=true;a.coldStep31=-1;a.rx=a.px;a.ry=a.py
   }
   sim.advance(0,k)
   sampleRoom(room)
   if(parked.size){exchange(room);for(const key of parked.keys())if(key!==k)release39(key)}
  }finally{if(!parked.has(k))cell.paused=false}
 }
 let next=0
 function age(){
  if(!parked.size)return
  const keys=[...parked.keys()],k=keys[(next++)%keys.length],room=rooms.get(k)
  if(room&&now()>=1200&&!room.sim.frames[k]?.rr33?.jobs.size&&!A?.floor?.(k)?.retail)room.sec=localTime()
  else if(room&&localTime()-room.sec>=.25)warm(k,Math.min(room.sec+.25,localTime()))
 }
 function attachBatch(T,batch,key,cfg){
  if(batch?.shared37)return batch.wardrobe34
  if(!batch?.prefetch||!W?.attach)return
  cfg.budget=Infinity
  return W.attach(T,batch,key,{cfg,book:W.world,id:a=>a.person34??key+'/'+a.id})
 }
 let following=null,picks=[],currentFloor=null,ui=null,down=null,blocked=false,closing=false
 function pickList(k,actors,camera,h=0){
  if(!G.THREE||!camera)return
  const vec=new G.THREE.Vector3(),w=G.innerWidth,H=G.innerHeight
  for(const a of actors){
   const id=a.identity36
   if(!id||a.wc33?.hide)continue
   const x=a.rx??a.x,z=a.ry??a.y,y=h+(a.lift6||0)
   vec.set(x,y+.92,z).project(camera)
   if(!Number.isFinite(vec.x+vec.y)||Math.max(Math.abs(vec.x),Math.abs(vec.y),Math.abs(vec.z))>1.05)continue
   const sx=(vec.x+1)*w*.5,sy=(1-vec.y)*H*.5,depth=vec.z
   vec.set(x,y+1.7,z).project(camera)
   const radius=Math.max(8,Math.abs((1-vec.y)*H*.5-sy))
   picks.push({id,k,x,z,y,sx,sy,depth,radius})
  }
 }
 function choose(px,py){
  let first=null,best=Infinity
  for(const q of picks){
   const score=((q.sx-px)/Math.max(10,.47*q.radius))**2+((q.sy-py)/Math.max(14,1.25*q.radius))**2
   if(score<=1&&score+q.depth*.07<best){best=score+q.depth*.07;first=q}
  }
  return first?.id
 }
 function follow(id){
  if(!records.has(+id))return false
  selected=+id;following=null;closing=false
  if(ui){ui.hidden=false;ui.textContent=today(id)+'   ×'}
  return true
 }
 function stop(){selected=0;following=null;if(ui)ui.hidden=true}
 function listen(){
  const d=G.document
  ui=d.createElement('button');ui.type='button';ui.hidden=true
  ui.setAttribute('aria-label','이 사람의 오늘, 누르면 따라가기 종료')
  ui.style.cssText='position:fixed;z-index:2147483600;left:50%;transform:translateX(-50%);bottom:calc(54px + env(safe-area-inset-bottom));max-width:95vw;white-space:nowrap;overflow-x:auto;background:rgba(19,34,34,.92);color:white;font:13px sans-serif;border:1px solid #adbdaf;border-radius:16px;padding:10px 14px;touch-action:pan-x'
  d.body.append(ui);ui.onclick=stop
  const onDown=e=>{down=e.target?.nodeName==='CANVAS'&&e.isPrimary!==false?{x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}:null}
  const onUp=e=>{
   const q=down;down=null
   if(!q||q.id!==e.pointerId||e.timeStamp-q.t>450||Math.hypot(q.x-e.clientX,q.y-e.clientY)>8)return
   const id=choose(e.clientX,e.clientY);if(id)follow(id)
  }
  const key=e=>{if(e.key==='Escape')stop()}
  d.addEventListener('pointerdown',onDown,true);d.addEventListener('pointerup',onUp,true);d.addEventListener('keydown',key)
  return ()=>{ui.remove();d.removeEventListener('pointerdown',onDown,true);d.removeEventListener('pointerup',onUp,true);d.removeEventListener('keydown',key)}
 }
 function drive(view){
  if(!selected)return
  const q=at(selected)
  if(!q){
   if(ui&&!closing){closing=true;ui.textContent=today(selected)+'   ·   일정 종료   ×'}
   return
  }
  if(ui){const text=today(selected)+'   ×';if(ui.textContent!==text)ui.textContent=text}
  if(blocked||view.loading||q.k==='LIFT'||q.k==='RAMP'||q.inside&&!Number.isFinite(q.x))return
  if(view.k!==q.k){
   if(q.k!=='OUT'&&!A.data.floors[q.k])return
   blocked=true
   Promise.resolve().then(()=>view.go(q.k)).catch(e=>{console.warn('[동행36]',e);stop()}).finally(()=>{blocked=false;following=null})
   return
  }
  if(!Number.isFinite(q.x+q.z))return
  const p=view.read(),h=number(A.data.floors[q.k]?.h)+number(q.lift)+.87
  const x=q.x,z=q.z,pitch=Math.max(.41,Math.min(1.23,p[4])),span=Math.min(13,Math.max(3.8,p[5]))
  if(!following||Math.hypot(x-following[0],z-following[2])>5)following=[x,h,z]
  else for(const [i,target] of [x,h,z].entries())following[i]+=(target-following[i])*.38
  view.pose([...following,p[3],pitch,span])
 }
 const cleanup=[]
 let last=A?.now
 function frame(view){
  const d=A.now-last
  if(d<0||epoch()!==generation){
   stop();event('clock-reset',null,{from:last,to:A.now})
   if(view.reset)view.reset()
   return
  }
  last=A.now
  if(d>0){
   const v=pulse(d*A.data.seconds/1440)
   v?.catch(err=>console.warn('[주차36]',err))
   age()
  }
  drive(view);currentFloor=view.k;picks=[]
 }
 function connect(){
  const prev=G.Follow33||{}
  const follow33=Object.create(prev)
  Object.defineProperties(follow33,{at:{value:at},history:{value:history},today:{value:today},follow:{value:follow},stop:{value:stop},selected:{get:()=>selected},visible:{get:()=>picks.slice()},balance36:{get:()=>ledger()}})
  G.Follow33=follow33
  cleanup.push(()=>{if(G.Follow33===follow33)G.Follow33=prev})
  if(G.document)cleanup.push(listen())
  return follow33
 }
 function dispose(){
  active=false;off?.();for(const f of cleanup)f()
  for(const state of parked.values()){clearTimeout(state.until39);state.rr?.dispose?.()}
  saved39.clear();parked.clear();rooms.clear()
 }

 function dress40(){
  if(!W?.world)return
  for(const room of rooms.values())for(const r of room.people){
   const a=r.actor
   if(a?.look34)a.look34=W.actor40(a)
  }
 }
 const api={dress40,calendar,cars,jobs,reserve,onTrip,start,back,pulse,journey,collect,claimed,garage,add,tag,visit,sale,records,rooms,park,take,step,register,elapsed,sampleRoom,onboard,receipt,localTime,local,events,sources,forHour,
  warm,revive,bridge,attachBatch,pairRooms,reset,side:(h,t)=>clock=>{h?.hands(clock);t?.advance(clock)},at,ledger,history,today,dayActor,pickList,choose,follow,stop,frame,dispose,connect,get selected(){return selected},get picked(){return picks.slice()}}
 return api
}
const I=G.Identity36={create,nativeId,FLOORS,hands,props,tintOf,counts:{B2:50,B1:387,'1F':196,'2F':193,'3F':198,'4F':197,'5F':199,'6F':193,'7F':371,'8F':124,'9F':140,'10F':140,'11F':95,'12F':75,'13F':126,'14F':80,'15F':54,'16F':114,'17F':40},
 prepare(A){
  if(I.current||G.ANS_IDENTITY36===false)return I.current
  if(!G.ANS_WARDROBE?.world||!A?.journey)throw Error('identity36 · Day33, Journey33, wardrobe34-plan 필요')
  return I.current=create(A,{trips:G.Cars26?.trips})
 },
 reset(A){
  const k=G.People6?.live?.key
  G.Life20?.outside?.()
  I.current?.reset()
  if(k)G.Life20?.onFloor?.(k)
 },
 boot(A){
  const u=I.prepare(A)
  if(!u||u.ready)return u
  u.connect()
  u.ready=u.start().catch(e=>{console.warn('[주차36] 예약 확인 필요',e);return []})
  return u
 }}
if(typeof module!=='undefined'&&module.exports)module.exports=I
})(globalThis)
