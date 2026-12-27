/* AN'S · back40 for kw/gpt40. Reuse the current day's booked trips,
   shops and cooks. No second staff, sale, delivery, shift or inventory. */
;(function(G){
'use strict'
if(G.Back40||new URLSearchParams(G.location?.search||'').get('back40')==='0')return
const {min,max,sin,cos,PI}=Math
const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const ink=0x253944,ivory=0xf6f3e6,mint=0x4f9686,steel=0x9baeb4,red=0xc7624c
function record(s,kind,row){
 const log=s.back40.log
 if(log.length>=256)log.splice(0,64)
 log.push({time:s.now,kind,...row})
}
// Opt in only the store ledger. Rewinding creates a fresh ledger and plan.
const days=new WeakSet(),ledgers=new WeakSet()
let installed=false
function prepare(A){
 if(!G.Supply33?.create||days.has(A))return
 days.add(A)
 if(installed)return
 const create=G.Supply33.create
 G.Supply33.create=function(opt,...rest){
  const day=opt?.kitchen33?.day
  if(!day||!days.has(day))return create.call(this,opt,...rest)
  const install=s=>{
   if(ledgers.has(s))return
   ledgers.add(s)
   ;(s.onPlan??=[]).push(()=>bind(day,s))
  }
  return create.call(this,{...opt,plugins:[...(opt.plugins||[]),install]},...rest)
 }
 installed=true
}
function bind(A,s=G.supply33){
 if(!s||s.opt?.kitchen33?.day!==A)return
 if(!s.back40){
  s.back40={closing:[],log:[],linked:0}
  counts(s)
  kitchens(s)
 }
 collections(A,s)
}
// Count each shop once, eight game minutes after its floor's last close.
// The book and the live slot flags are read independently. Never fill a gap here.
function counts(s){
 const levels=new Map()
 for(const shop of s.stores?.shops?.values()||[]){
  let shops=levels.get(shop.f)
  if(!shops)levels.set(shop.f,shops=[])
  shops.push(shop)
 }
 for(const [k,shops] of levels){
  const at=max(s.now,max(...shops.map(q=>q.close))+8)
  s.at(at,'back40 count',()=>{
   for(const q of shops){
    const stock=s.book.count('store:'+q.site)
    let shelf=0,expected=0
    for(const v of q.slots){
     shelf+=s.book.count(v.shelf,v.sku)
     if(v.where==='shelf')expected++
    }
    s.back40.closing.push({at:s.now,k,site:q.site,stock,shelf,variance:shelf-expected})
   }
  })
 }
}
function moveDiscard(s,from,to,note){
 if(!from.startsWith('discard:')||!to.startsWith('discard:')||to===from)return 0
 const b=s.book,legs=Array.from(b.bins.get(from)||[])
 let qty=0
 for(const [id,n] of legs){b.put(from,id,-n);b.put(to,id,n);qty+=n}
 if(qty)b.journal.push([s.now,from,to,note,legs])
 return qty
}
// Use the booked W2 trip. Only the sealed waste ledger moves, never stock.
function collections(A,s){
 const ctx=s.back40,routes=A.night36?.freight?.loads
 if(!routes?.length||!s.cleanup?.rows||ctx.collected)return
 ctx.collected=true
 for(const [k,K] of Object.entries(s.kitchens33||{})){
  if(k==='B1'||!K.by)continue
  const r=routes.find(q=>q.levels.includes(k))
  if(!r)continue
  const from=s.base+r.enter.end,to=s.base+r.exit.end,bin=977+parseInt(k)%8
  const hold='discard:W2/'+k
  function board(){
   let qty=0
   for(const v of K.by.values())qty+=moveDiscard(s,'discard:'+v.site,hold,'음식물 봉인 · W2 화물 승차')
   if(qty)record(s,'sealed',{level:k,qty,trip:r.id})
  }
  function unload(){
   const qty=moveDiscard(s,hold,'discard:cold'+bin,'지하 1층 음식물 냉장 인계')
   if(!qty)return
   // A late direct entry can occur after the original cold-store pickup.
   const departed=s.book.count('discard:carrier')>0
   if(departed){
    moveDiscard(s,'discard:cold'+bin,'discard:carrier','수거차 인계 · 시각 복원')
    s.cleanup.picked=s.book.count('discard:carrier')
   }
   s.cleanup.rows.push({site:k+'/밀봉',at:s.now,bin,meals:0,qty,where:departed?'수거차':'냉장'+bin})
   record(s,'chilled',{level:k,qty,trip:r.id})
  }
  if(s.now<=from)s.at(from,'back40 sealed waste',board)
  else board()
  if(s.now<=to)s.at(to,'back40 cold store',unload)
  else unload()
 }
}
// Only workstations already staffed by Kitchen35 can take these jobs.
// Keep popup stock, generic carts and unscheduled shifts under their original owners.
function kitchens(s){
 const B=s.kitchens33?.B1
 if(!B?.shops||!s.cart34?.proxy)return
 const own=new Map(B.shops.map(m=>[m.id,m])),jobs=new Set()
 for(const j of s.jobs){
  if(j.floor!=='B1'||!['clearMeal','rinse','washFloor','sealWaste'].includes(j.key))continue
  const m=own.get(j.place)
  if(!m||!m.jobs||!m.station)continue
  if(!m.jobs.includes(j)){m.jobs.push(j);s.back40.linked++}
  if(!B.jobs.includes(j))B.jobs.push(j)
  jobs.add(j)
 }
 if(!jobs.size)return
 for(const m of own.values())m.jobs.sort((a,b)=>a.m-b.m)
 const cart=s.cart34,prior=cart.proxy
 const slot=j=>JSON.stringify([j.place,j.key,j.m,j.end])
 const reserved=new Set(Array.from(jobs,slot))
 cart.proxy=Object.create(prior,{frame:{value(k,...a){
  const out=prior.frame(k,...a)
  if(k==='B1')out.work=out.work.filter(j=>!reserved.has(slot(j)))
  return out
 }}})
 const mount=B.mount
 B.mount=function(T,scene){
  const v=mount.call(this,T,scene)
  decorate(T,scene,v,jobs)
  return v
 }
}
function seal(u,h,sex,top){
 const g=G.Supply33.shapes(),{box,bar,ball}=g,d=ease((u-.20)/.39),z=.38-.074*d
 const y=top+.083+.107*d
 const o=pose('carry30',u,h,sex,[-.13,y,z],[.13,y,z],[0,y,z])
 const a=o.hands.R.contact,b=o.hands.L.contact,p=blend(a,b,.5),x=p[0],w=p[2]
 box(0x20554c,x,p[1]-.033,w,.237,.133,.154)
 box(0x52877d,x,p[1]+.042,w,.249,.017,.165)
 for(let i of [-1,1])bar(ink,[x+i*.117,p[1],w],i<0?a:b,.012)
 box(ivory,x,p[1]-.032,w+.078,.112,.063,.003)
 box(red,x,p[1]+.042,w,.039,.020,.171)
 for(let i=0;i<7;i++)box(ink,x-.032+i*.01,p[1]-.032,w+.080,.005,.043,.002)
 return {pose:o,parts:g.list}
}

function pin(at,w=1){return {at,weight:w,grip:.85,reach:.104}}
function pose(clip,u,h,sex,R,L,look=R){
 const M=G.Motions30
 return M.sample(clip,M.info[clip].duration*(.43+.15*u),{height:h,sex,walk:true,targets:{R:pin(R),L:pin(L),look}})
}
function mop(u,h,sex){
 const g=G.Supply33.shapes(),{box,bar}=g
 let R,L,o
  const d=sin(u*PI*4)*.087,dx=sin(u*PI*2)*.089
  R=[-.13+dx,1.141,.287+d];L=[.018+dx,.92,.361+d]
  const end=[.16+dx,.034,.56+d]
  o=pose('mop30',u,h,sex,R,L,end)
  const a=o.hands.R.contact,b=o.hands.L.contact
  bar(steel,a,b,.012);bar(steel,b,end,.012)
  bar(ink,blend(a,b,-.3),blend(a,b,.19),.016)
  box(mint,...end,.318,.033,.104)
  for(let i=-6;i<=6;i++)box(ivory,end[0]+i*.024,.012,end[2],.021,.024,.125)
 return {pose:o,parts:g.list}
}
function wash(u,h,sex,top,n=1){
 const g=G.Supply33.shapes(),{tube,box,ball}=g
 const v=u*3%1,w=sin(v*PI),y=top+.107+.037*w
 const L=[.126,y,.353],R=[-.053+.039*sin(PI*10*u),y+.054,.354+.032*cos(PI*10*u)]
 const o=pose('glass30',u,h,sex,R,L,[0,y,.367])
 const a=o.hands.L.contact,b=o.hands.R.contact
 const x=a[0]-.110,z=a[2]
 tube(ivory,x,a[1]-.008,z,.115,.015);tube(0xc6dfdc,x,a[1]+.001,z,.096,.004)
 tube(0xf7f9f4,x,a[1]+.004,z,.088,.003)
 box(0xe0b847,b[0],b[1]-.018,b[2],.084,.029,.057)
 box(0x337360,b[0],b[1]-.035,b[2],.084,.006,.057)
 for(let j=0;j<7;j++){
  const q=.7*j+u*6,r=.009+.003*sin(4*q)
  ball(0xc9edf0,x+.063*sin(q),a[1]+.01+r/2,z+.057*cos(q),r,r,r)
 }
 for(let i=0;i<min(4,n);i++){
  const f=ease((u-i*.19)/.18)
  tube(0xe7eee8,.225,top+.014+.016*i,.546,.081,.012)
  tube(f>.94?mint:0xbab1a1,.225,top+.021+.016*i,.546,.068,.003)
 }
 return {pose:o,parts:g.list}
}
// The old view still owns the actor and the scene. Replace one utensil only
// for the duration of the closing job. Reuse its body index and the live pose.
function decorate(T,scene,v,jobs){
 const original=v.draw,dispose=v.dispose
 if(!v.work||!original)return
 const props=G.Supply33.view(T,scene)
 v.dispose=function(){props.dispose();return dispose.apply(this,arguments)}
 v.draw=function(batch,people){
  props.start()
  const todo=[]
  if(G.Motions30?.sample&&G.Motions30?.write){
   for(let i=0;i<people.length;i++){
    const a=people[i],w=v.work.get(a.id),kind=w?.job?.key
    if(!w||!jobs.has(w.job)||!['washFloor','rinse','sealWaste'].includes(kind))continue
    const clip=kind==='washFloor'?'mop30':kind==='rinse'?'glass30':'carry30'
    if(!G.Motions30.info?.[clip])continue
    const h=(a.stature||1)*1.7,sex=G.STAFF6_DATA?.models?.[a.body6]?.sex||'M'
    const {p,m,u}=w,top=m.station.top
    const x=kind==='washFloor'?mop(u,h,sex):kind==='rinse'?wash(u,h,sex,top,m.sold):seal(u,h,sex,top)
    todo.push({i,a,w,x,o:[p.x,G.Routes33.floors.B1.ground,p.z],yaw:p.yaw||0})
   }
  }
  for(const e of todo)v.work.delete(e.a.id)
  try{original.apply(this,arguments)}
  finally{for(const e of todo)v.work.set(e.a.id,e.w)}
  for(const {i,a,x,o,yaw} of todo){
   G.Motions30.write(batch,i,x.pose,o,yaw,a,1,!!a.walk)
   props.add(x.parts,o,yaw)
  }
  props.end()
 }
}
G.Back40={prepare,bind}
})(globalThis)
