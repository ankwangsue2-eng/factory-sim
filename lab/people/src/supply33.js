/* AN'S | additive, no engine or clock patches. metres, radians, absolute game minutes. */
(function(G){
'use strict'
const {PI,sin,cos,min,max,abs,hypot,floor}=Math, cap=x=>min(1,max(0,x)),smooth=x=>(x=cap(x),x*x*(3-2*x)),lerp=(a,b,f)=>a+(b-a)*f,
 mix=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f)), dist=(a,b)=>hypot(...a.map((v,i)=>v-b[i])), clock=m=>String(floor(m/60)%24).padStart(2,0)+':'+String(floor(m%60)).padStart(2,0)
const routes=G.Routes33
if(!routes)throw Error('load floors/routes33.js before supply33')
const slots={freeze:1986,cold:2023,dry:2149,market:1940,waste:977}
const runs=[
 ['F',300,'냉동탑차','freeze',-19,0x386fa5],['A',327,'상온차','dry',18,0xb17540],
 ['C',360,'냉장차','cold',3,0x328879],['G',387,'의류 납품','dry',19,0x454763],['B',414,'화장품 납품','dry',18,0x995864],
 ['P',441,'생활·매장 납품','dry',18,0x61645a],
 ['R',1320,'빈 상자 수거','returns',null,0x2a7989],['W',1350,'폐지 수거','returns',null,0x926647],
 ['X',1494,'음식물 수거','waste',3,0x4b765a]]
const bay=[296.5,-72.8],gate=[300.1,-71.5],slot=routes.paths.dock[0]
function truck(r,time){
 const t=time-r.time
 if(t<0||t>=24)return null
 // rear loading edge at z=-72.8, nose points toward the access road.
 let s=0,back=0,phase='approach',v=0
 if(t<6){s=(20+PI*8)*smooth(t/6);v=s}
 else{const end=20+PI*8;s=end;phase='shift'
  if(t>=6.55){phase='reverse';back=16.3*smooth((t-6.55)/3.75)}
  if(t>=10.3)phase=t<11.6?'open':t<18.3?(r.collect?'collect':'unload'):t<19.6?'close':'leave'
  if(t>=19.6)back-=36.3*smooth((t-19.6)/4.4)
  v=end-back
 }
 const yaw=PI*cap((s-20)/(PI*8)),x=280.5+8*(1-cos(yaw)),z=-112+min(s,20)+8*sin(yaw)+back
 const yn=.34*smooth((z+1.64*cos(yaw)+77.9)/1.8),yt=.34*smooth((z-1.64*cos(yaw)+77.9)/1.8)
 return {id:r.id,phase,x,z,y:-.05+(yn+yt)/2,yaw,pitch:-Math.atan((yn-yt)/3.28),wheel:v/.375,
  open:smooth((t-10.3)/1.3)-smooth((t-18.3)/1.3),colour:r.colour,tail:r.collect?smooth((t-11.9)/5.9):1-smooth((t-11.9)/5.9),t}
}
function line(...parts){
 const out=[]
 for(let k of parts){
  let seq=typeof k==='string'?k[0]==='-'?routes.paths[k.slice(1)].slice().reverse():routes.paths[k]:k
  for(let p of seq)if(!out.length||dist(out.at(-1),p)>1e-6)out.push(p)
 }
 let n=0;const ds=out.map((a,i)=>i?n+=dist(a,out[i-1]):0)
 function get(x){let i=1;while(i+1<ds.length&&x>ds[i])i++
  return mix(out[i-1],out[i],cap((x-ds[i-1])/(ds[i]-ds[i-1])))}
 return {out,n,point(x){x=cap(x)*n;let a=get(x-.33),b=get(x+.33),[X,Z]=get(x)
  return {x:X,z:Z,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}}}
}
const liftPath=line('evA','ev'),D=routes.paths,axis=D.ev.at(-1)
const spine=k=>k==='dry'?['aisle','east','dry']:['aisle',k]
const fromStore=k=>k==='dry'?['-dry']:['-'+k,'east']
class Book{
 constructor(){this.lots=new Map;this.bins=new Map;this.index=new Map;this.received=0;this.journal=[];this.token=0}
 add(place,sku,n,id,meta){
  if(!(Number.isSafeInteger(n)&&n>0)||this.lots.has(id))throw Error('invalid receipt '+id)
  const lot={id,sku,n,...meta};this.lots.set(id,lot);this.put(place,id,n);this.received+=n;return lot
 }
 put(place,id,n){let bin=this.bins.get(place);if(!bin)this.bins.set(place,bin=new Map)
  const v=(bin.get(id)||0)+n;if(v<0)throw Error('negative '+place+' '+id)
  if(v)bin.set(id,v);else bin.delete(id)
  const key=place+'\x1f'+this.lots.get(id).sku
  if(v){if(!this.index.has(key))this.index.set(key,new Set);this.index.get(key).add(id)}
  else{const group=this.index.get(key);group?.delete(id);if(!group?.size)this.index.delete(key)}
 }
 count(place,sku){let n=0,b=this.bins.get(place);if(!b)return 0
  if(sku){for(let id of this.index.get(place+'\x1f'+sku)||[])n+=b.get(id)}
  else for(const v of b.values())n+=v;return n}
 // Validate the whole bill before subtracting any part. FIFO by receipt sequence.
 take(at,from,to,items,reason){
  if(from===to||/^(sold|discard):/.test(from))throw Error('terminal/repeat')
  const legs=[],rest={...items}
  for(let s in rest)if(!Number.isSafeInteger(rest[s])||rest[s]<0)throw Error('quantity')
  for(let s in rest)for(let id of this.index.get(from+'\x1f'+s)||[]){const v=this.bins.get(from).get(id)
   if(rest[s]>0){const n=min(rest[s],v);rest[s]-=n;legs.push([id,n])}}
  if(Object.values(rest).some(v=>v))return false
  if(!legs.length)return true
  for(let [id,n] of legs){this.put(from,id,-n);this.put(to,id,n)}
  this.journal.push([at,from,to,reason,legs]);return true
 }
 all(at,from,to,reason,filter=()=>true){
  if(from===to||/^(sold|discard):/.test(from))throw Error('source')
  let items=Object.create(null),legs=[]
  for(let [id,n] of this.bins.get(from)||[]){let l=this.lots.get(id);if(filter(l)){items[l.sku]=(items[l.sku]||0)+n;legs.push([id,n])}}
  for(let [id,n] of legs){this.put(from,id,-n);this.put(to,id,n)}
  if(legs.length)this.journal.push([at,from,to,reason,legs])
  return items}
 audit(){
  let byId=new Map,totals={in:this.received,warehouse:0,shop:0,sold:0,discard:0},bad=0
  for(let [name,b] of this.bins){let t=name.split(':')[0];let group=['sold','discard'].includes(t)?t:/^(shelf|fridge|pot|prep|ready|floorwork)$/.test(t)?'shop':'warehouse'
   for(let [id,n] of b){if(!this.lots.has(id)||!Number.isSafeInteger(n)||n<0)bad++;totals[group]+=n;byId.set(id,(byId.get(id)||0)+n)}}
  for(let [id,l] of this.lots)if(l.n!==byId.get(id))bad++
  totals.diff=totals.in-totals.shop-totals.warehouse-totals.discard-totals.sold
  return {...totals,bad}
 }
 rows(){let v=[];for(let [place,b]of this.bins)for(let [id,qty]of b)v.push({...this.lots.get(id),place,qty});return v}
}
// Public kitchen contract. Nothing runs until create(). One ID per leg, safe to retry.
function front(api){
 const b=api.book,done=new Map
 function place(v){
  if(typeof v!=='string'||!v.trim()||/^(discard|sold):/.test(v))throw Error('stock33 자리')
  const t=v.split('/')
  if(t.length<3)return v
  if(!routes.floors[t[0]])throw Error('stock33 층 '+t[0])
  const k=({'창고':'store','냉장고':'fridge','냉동고':'fridge','조리대':'prep','준비':'ready','매대':'shelf'})[t[2]]||'floorwork'
  return k+':'+t[0]+'/'+t[1]+((t.length>3||k==='floorwork'||t[2]==='냉동고')?'/'+t.slice(2).join('/'):'')
 }
 function change(method,from,to,item,n,id){
  if(!Number.isSafeInteger(n)||n<=0||!item||typeof item!=='string'||typeof id!=='string'||!id.trim())return false
  let key=JSON.stringify([method,from,to,item,n])
  if(done.has(id))return done.get(id)===key
  if(from===to)return false
  if(method==='add'){
   let [level,site]=to.slice(to.indexOf(':')+1).split('/')
   b.add(to,item,n,'manual/'+id,{level,site,external:true});b.journal.push([api.now,'납품',to,id,[['manual/'+id,n]]])
  }else if(!b.take(api.now,from,to,{[item]:n},id))return false
  done.set(id,key);api.emit('stock33',{method,from,to,item,n,id});return true
 }
 return Object.freeze({
  count:(p,item)=>b.count(place(p),item),
  add:(p,item,n,id)=>change('add',null,place(p),item,n,id),
  move:(from,to,item,n,id)=>change('move',place(from),place(to),item,n,id),
  take(p,item,n,id,why='판매'){
   if(!['판매','폐기'].includes(why))return false
   return change('take',place(p),(why==='판매'?'sold:':'discard:')+p.split('/').slice(0,2).join('/'),item,n,id)
  },audit:()=>b.audit(),rows:()=>b.rows(),place
 })
}

function create(opt={}){
 let seed=opt.seed??1286,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const start=opt.start??300,base=1440*floor((start-240)/1440)
 let now=base+240,idx=0,serial=0,events=[],started=false
 const jobs=[],log=[],book=new Book,manifest=[],tours=[],trips=[],consumed=new Set,errors=[]
 function at(t,kind,fn){if(t<now-1e-7)throw Error('past event '+kind)
  const a={t,kind,fn,n:serial++};if(!started||!events.length||events.at(-1).t<=t)events.push(a)
  else{let l=idx,h=events.length;while(l<h){let m=(l+h)>>1;if(events[m].t<=t)l=m+1;else h=m}events.splice(l,0,a)}}
 function emit(kind,x={}){const e={time:now,kind,...x};log.push(e);opt.event?.(e);return e}
 function job(key,floor,place,m,mins=6,extra={}){const x={key,floor,place,m,end:m+mins,...extra};jobs.push(x);return x}
 function reserve(tr,site,level,sku,n){
  if(!Number.isSafeInteger(n)||n<1||!routes.floors[level])throw Error('load '+level+site)
  manifest.push({tr,site,level,sku,n})
 }
 const api={opt,book,jobs,tours,trips,events:log,errors,rand,at,emit,reserve,job,manifest,base,
  get now(){return now},get seconds(){return (now-base-240)/2.4},advance(dt){return seek(now+dt*2.4)},sync:seek,frame}
 function run(fn,e){if(fn)fn(api,e)}
 function seek(m){
  if(!Number.isFinite(m)||m<now-1e-6)throw Error('forward absolute minutes only')
  while(idx<events.length&&events[idx].t<=m+1e-8){const e=events[idx++];now=e.t;run(e.fn,e)
   if(opt.check){const a=book.audit();if(a.bad||a.diff)throw Error(JSON.stringify([e.t,e.kind,a]))}}
  now=m;return api
 }
 function cart(m,end,path,owner,load,reverse=false){
  const j={m,end,path,owner,load,reverse};tours.push(j);return j
 }
 function frame(f,tm=now){
  let trucks=[],carts=[],work=[],lift=[],racks=[],ship=[]
  if(f==='outside'||f==='1F'||f==='B1'){
   for(const r of trips){
    if(f!=='B1'){const car=truck(r,tm);if(car)trucks.push(car)}
    const t=tm-r.time,u=r.collect?29.6-t:t
    if(u>=11.6&&u<=21.6){
     const x=lerp(bay[0],gate[0],smooth((u-14.6)/2.8)),z=lerp(-73.19,gate[1],smooth((u-11.6)/3))
     const v=smooth((u-17.4)/4.2)
     if((f==='B1'&&v>.49)||(f!=='B1'&&v<=.49))lift.push({x,z,y:(f==='B1'?4.5:0)+lerp(1.26,-4.178,v),id:r.id,colour:r.colour})
    }
   }
   if(f==='B1'){
    for(const j of tours)if(tm>=j.m&&tm<j.end){
     let u=(tm-j.m)/(j.end-j.m),k=j.reverse?1-u:u,pt=j.path.point(k)
     carts.push({...pt,owner:j.owner,load:j.load&&tm<(j.until??Infinity),back:j.reverse,waste:!!j.waste})
    }
    if(!carts.length){
     let prev=null;for(let j of tours)if(j.end<=tm&&(!prev||j.end>prev.end))prev=j
     const pt=prev?prev.path.point(prev.reverse?0:1):tours[0].path.point(0)
     carts.push({...pt,park:true,owner:prev?.owner||'bay',load:false})
    }
    for(const [key,id] of Object.entries(slots)){
     const [x,z]=routes.markers[id],n=book.count('rack:'+id)
     if(n)racks.push({x,z,n,id,key})}
   }
  }
  for(const j of jobs)if(j.floor===f&&tm>=j.m&&tm<j.end)work.push({...j,u:(tm-j.m)/(j.end-j.m)})
  for(const t of api.dispatch||[])if(t.from<=tm&&tm<t.to&&[t.level,'B1'].includes(f))ship.push({...t,u:(tm-t.from)/(t.to-t.from)})
  return {time:tm,trucks,carts,work,lift,racks,ship,stock:api.stores?.frame(f,tm)||[],kitchens:api.kitchen?.frame(f,tm)||[]}
 }
 api.stock=front(api);if(opt.bind!==false)G.stock33=api.stock
 for(const plugin of (opt.plugins||[]))plugin(api)
 if((!manifest.length&&!opt.opening)||opt.demo===true){
  for(let [tr,k,n,l] of [['F','수산',36,'B1'],['F','정육',42,'7F'],['F','냉동',24,'14F'],['C','우유',72,'16F'],['C','채소',90,'B1'],['A','과자',64,'B1'],['A','음료',96,'7F'],['G','옷 M',36,'4F'],['B','화장품',40,'1F'],['P','생활용품',48,'8F']])
   reserve(tr,'test-'+k,l,k,n)
 }
 const target=manifest.map(x=>({...x}));api.target=target
 if(opt.opening){
   let carried=new Map,ii=0
   for(const x of opt.opening.carry){
    const id=x.site+'|'+x.sku
    book.add('store:'+x.site,x.sku,x.n,'carry/'+base+'/'+ii++,{site:x.site,level:x.level,tr:x.tr,carry:true})
    carried.set(id,(carried.get(id)||0)+x.n)
   }
   for(const x of manifest){
    const id=x.site+'|'+x.sku,delta=min(x.n,carried.get(id)||0)
    x.n-=delta;carried.set(id,(carried.get(id)||0)-delta)
   }
   for(let i=manifest.length-1;i>=0;i--)if(!manifest[i].n)manifest.splice(i,1)
 }
 let packages=0
 for(const [key,t,title,store,temp,colour] of runs){
  const rows=manifest.filter(a=>a.tr===key),id=key+'-'+(1+floor(base/1440)),collect=t>=1320
  let m=base+t+(key==='F'?0:rand()*1.6*(key==='C'?0:1)),qty=rows.reduce((n,a)=>n+a.n,0)
  if(!collect&&!qty)continue
  const r={key,id,time:m,title,store,temp:temp==null?null:Math.round((temp+rand()-.5)*10)/10,colour,qty,rows,collect,cartons:Math.ceil(qty/24)}
  trips.push(r)
  at(m,'arrival',()=>{
   if(collect){r.qty=api.collect?.(key,r)??(key==='R'?packages:key==='W'?Math.ceil(packages/4):0)}
   emit('arrival',{id,qty:r.qty,temperature:r.temp})
  })
  if(collect){at(m+17.9,'pickup',()=>emit('collection',{id,qty:r.qty}));continue}
  // Until signed, inventory is a manifest on the carrier, not paid stock.
  let tag='check:'+id,b='cart:'+id,dest='rack:'+slots[store]
  for(let [i,what]of ['probe','count','seal'].entries()){
   job(what,'B1','inspection',m+21.6+i*5.3,5.3,{id,qty,temp:r.temp})
   at(m+26.9+i*5.3,what,()=>emit(what,{id,temp:r.temp,qty}))
  }
  at(m+37.5,'signed',()=>{
   if(opt.accept&&!opt.accept(r)){r.refused=true;emit('refused',{id});return}
   for(let [j,row]of rows.entries())book.add(tag,row.sku,row.n,id+'/'+j,row)
   packages+=r.cartons;book.all(now,tag,b,'검수 도장');emit('signed',{id,qty})
  })
  const path=line('dock',...spine(store));cart(m+37.5,m+46,path,id,true)
  at(m+46,'rack',()=>{book.all(now,b,dest,'검수장 → '+store);emit('rack',{id,dest})})
  job('rack','B1',store,m+46,4.9,{id});cart(m+50.9,m+59.4,path,id,false,true)
 }

 // Same trolley for the entire dock. Reuse the picking lane, one trip at a time.
 api.dispatch=[]
 let m=base+496
 for(const k of ['freeze','cold','dry']){
  const dest='rack:'+slots[k],pick='pick:'+k
  const path=line('dock',...spine(k)),out=line(...fromStore(k),'evA','ev')
  cart(m,m+4,path,pick,false);m+=4
  at(m,'pick',()=>book.all(now,dest,pick,'냉장 구분별 피킹'))
  cart(m,m+5,out,pick,true);m+=5
  at(m,'stage',()=>{
   for(const level of new Set(manifest.map(a=>a.level)))book.all(now,pick,'ev:'+level,'화물용 EV 대기',a=>a.level===level)
  })
  cart(m,m+4,out,pick,false,true);cart(m+4,m+8,path,pick,false,true);m+=8
 }
 const local=line('dock','aisle','east','evA','ev'),back=line('-ev','-evA','-east','-aisle','market')
 m+=1
 cart(m,m+5,local,'B1',false);m+=5
 at(m,'local',()=>book.all(now,'ev:B1','move:B1','지하층 분기'))
 cart(m,m+5,back,'B1',true);m+=5
 const ring=line('-market','ring','-evA','-east','-aisle','-dock')
 const localTrip=cart(m,m+17.6,ring,'B1 구내배달',true)
 api.portFor=site=>{
  let name=site.split('/')[1]
  if(name==='물비늘')name='수산 손질실'
  if(name==='오늘찬')name='반찬 조리실'
  if(api.kitchen?.shops.get(site)?.popup||name==='푸른장 정육')name='마켓 보충 창고'
  return routes.ports?.find(p=>p.title.startsWith(name))||routes.ports?.find(p=>p.title==='마켓 보충 창고')
 }
 api.nearPath=(path,p)=>{
   let a=0,b=0,d=Infinity
   for(let [i,x]of path.out.entries())if(i){
    const y=path.out[i-1],l=dist(x,y),t=cap(((p[0]-y[0])*(x[0]-y[0])+(p[1]-y[1])*(x[1]-y[1]))/(l*l))
    const gap=dist(p,mix(y,x,t));if(gap<d){d=gap;b=a+l*t}a+=l
   }
   return {u:b/a,d,point:path.point(b/a)}
 }
 api.handoffs=[]
 for(let site of new Set(manifest.filter(v=>v.level==='B1').map(a=>a.site))){
  const port=api.portFor(site),p=api.nearPath(ring,port?.at||D.market.at(-1))
  const t=m+17.6*p.u
  api.handoffs.push({site,port,...p,time:t})
  at(t,'local stock',()=>{const parts=book.all(now,'move:B1','store:'+site,'직원 후문 인계',a=>a.site===site)
   emit('stored',{site,port,parts,level:'B1'})})
 }
 localTrip.until=max(m,...api.handoffs.map(x=>x.time))
 function deposit(level,src){
  const sites=new Set(manifest.filter(a=>a.level===level).map(a=>a.site))
  for(let site of sites){let parts=book.all(now,src,'store:'+site,'직원 인계 '+level,a=>a.site===site)
   emit('stored',{site,parts,level})}
 }
 m+=3
 for(const level of [...new Set(manifest.map(a=>a.level))].filter(x=>x!=='B1').sort((a,b)=>parseInt(a)-parseInt(b))){
  let dur=1.05+routes.floors[level].ground/100,from=m,to=m+dur
  api.dispatch.push({from,to,level,axis,kind:'E2'})
  at(from,'lift',()=>{book.all(now,'ev:'+level,'cabin:'+level,'E2');emit('lift',{level,axis})})
  at(to,'staff',()=>book.all(now,'cabin:'+level,'porter:'+level,'인수'))
  at(to+2,'warehouse',()=>deposit(level,'porter:'+level))
  m=to+dur+.36
 }
 api.ready=m+2
 api.plan=events;api.deliver=deposit;api.once=(key,fn)=>{if(consumed.has(key))return false;const ok=fn();if(ok)consumed.add(key);return ok}
 api.cart=cart
 if(api.ready>=base+626)throw Error('dock slots full')
 for(const fn of api.onPlan||[])fn(api)
 events.sort((a,b)=>a.t-b.t||a.n-b.n);started=true;seek(start);return api
}
// A command is an oriented primitive in a metric work-cell. It is also used by
// the near camera, so there is no screen-dependent geometry or material switch.
function shapes(){
 let list=[]
 function part(type,c,p,s,rot=[0,0,0],extra={}){const a={type,c,p,s,rot,...extra};list.push(a);return a}
 const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part('box',c,[x,y,z],[w,h,d],[rx,ry,rz])
 const tube=(c,x,y,z,r,h,rx=0,rz=0)=>part('tube',c,[x,y,z],[r,h,r],[rx,0,rz])
 const ball=(c,x,y,z,w,h,d)=>part('ball',c,[x,y,z],[w,h,d])
 const bar=(c,a,b,r)=>part('tube',c,mix(a,b,.5),[r,dist(a,b),r],undefined,{ends:[a,b]})
 return {list,part,box,tube,ball,bar}
}
function crate(g,p,c=0xb88049,w=.416,h=.26,d=.32){
 const [x,y,z]=p,{box}=g
 box(c,x,y,z,w,h,d)
 for(let s of [-1,1]){
  box(0xf2ddad,x,y,z+s*(d/2+.001),.048,h,.003)
  box(0x855535,x+s*(w/2+.001),y+.042,z,.003,.022,.108)
  box(0xf9f3de,x+w*.273,y+.01,z+s*(d/2+.002),.092,.077,.004)
  for(let i=0;i<6;i++)box(0x374047,x+w*.202+.011*i,y+.012,z+s*(d/2+.005),i%2?.006:.003,.045,.002)
 }
 box(0xf1d9a1,x,y+h/2+.001,z,.048,.003,d)
}
const metal=0x9aa8b1,dark=0x30383d,white=0xf4f0e8
function trolley(g,x=0,z=.59,n=2,colour=0xb37d4d){
 const {box,bar,tube}=g
 box(0x305665,x,.194,z,.54,.068,.64);box(metal,x,.24,z,.51,.025,.613)
 for(let a of [-1,1]){
  for(let b of [-1,1]){tube(dark,x+a*.21,.071,z+b*.23,.071,.053,0,PI/2);box(metal,x+a*.21,.139,z+b*.23,.028,.095,.051)}
  bar(metal,[x+a*.216,.21,z-.292],[x+a*.216,1.003,z-.292],.015)
 }
 box(0x3d5352,x,1.006,z-.292,.472,.043,.043)
 for(let i=0;i<n;i++)crate(g,[x,.383+i*.263,z+.015],colour)
}
function vehicle(r){
 const g=shapes(),{tube,box,bar,ball}=g,c=r.colour,steel=0xc8d0d1
 box(dark,0,.61,0,1.94,.27,5.27)
 box(c,0,1.27,1.924,2.025,1.49,1.772)
 box(c,0,2.087,1.814,2.02,.19,1.58)
 box(0x355063,0,1.696,2.772,1.9,.71,.074,-.147)
 box(0x273741,0,.997,2.822,1.095,.388,.1)
 for(let i=0;i<5;i++)box(metal,0,.875+.066*i,2.881,1,.022,.02)
 box(steel,0,.67,2.83,2.07,.175,.1)
 for(let s of [-1,1]){
  box(0xfbf0cd,s*.805,1.018,2.835,.357,.216,.08);box(0xd58439,s*.805,.838,2.836,.267,.076,.08)
  box(0x324f5c,s*1.018,1.71,1.936,.02,.577,1.28)
  box(dark,s*1.058,1.245,1.463,.047,.05,.238)
  bar(dark,[s,1.74,2.51],[s*1.182,1.67,2.56],.024);box(dark,s*1.176,1.649,2.558,.1,.333,.145)
  for(const z of [-1.604,1.82]){
   tube(0x262b2d,s*.937,.375,z,.375,.269,0,PI/2)
   tube(0x7a8589,s*1.076,.375,z,.239,.031,0,PI/2)
   tube(0xdce0dc,s*1.092,.375,z,.156,.03,0,PI/2)
   for(let i=0;i<5;i++)tube(dark,s*1.114,.375+.099*sin(i*1.257+r.wheel),z+.099*cos(i*1.257+r.wheel),.024,.024,0,PI/2)
  }
  box(white,s*1.047,1.986,-.958,.077,2.112,3.88)
  for(let yy of [.95,1.113,3.041])box(metal,s*1.08,yy,-.948,.055,.034,3.96)
  for(let j=0;j<7;j++)box(steel,s*1.092,2.036,-2.64+j*.523,.012,1.804,.023)
  box(c,s*1.1,1.262,-.963,.016,.114,3.76)
  box(0xc34131,s*.802,.702,-2.909,.242,.123,.051)
  let a=-s*r.open*PI*.511
  function leaf(x,y,z,w,h,d,c){box(c,s*.99+x*cos(a)+z*sin(a),y,-2.916-x*sin(a)+z*cos(a),w,h,d,0,a)}
  leaf(-s*.493,1.982,-.015,.983,2.033,.065,white)
  leaf(-s*.741,1.987,-.071,.029,1.961,.04,metal)
  leaf(-s*.65,1.682,-.105,.215,.052,.04,dark)
 }
 box(steel,0,.904,-.95,2.157,.1,3.9);box(white,0,3.067,-.95,2.166,.089,3.96)
 box(0xc6cbcb,0,1.96,.941,2.08,2,.11)
 if('FCX'.includes(r.id[0])){box(white,0,2.73,1.235,1.53,.549,.52);for(let i=0;i<7;i++)box(dark,0,2.58+i*.042,1.501,1.188,.021,.021)}
 return g.list
}
const names={probe:'온도 측정',count:'수량 대조',seal:'검수 도장',rack:'선반 인계',push:'대차 운반',reverse:'후진 접차',open:'적재함 열기',unload:'상자 내리기',ev:'화물 승강기'}
function work(key,t,opt={}){
 const g=shapes(),{box,tube,ball,bar}=g,height=opt.height||1.7,k=height/1.7,u=cap(t/2.2),a=sin(PI*u),w=smooth(u*2),s=sin(u*PI*2)
 const y=opt.top??.896,x=0,z=.405
 let R=[-.148,y+.161,.366],L=[.147,y+.135,.374],look=[0,y+.04,.411],mode='tablet',grip=.82
 const bench=()=>{if(opt.live&&key!=='seal'&&key!=='count'&&key!=='probe')return;box(0x89999d,0,y-.028,.522,1.006,.056,.534);for(let side of [-1,1])for(let v of [.312,.717])box(dark,.445*side,(y-.056)/2,v,.039,y-.056,.044)}
 if(key==='push'||key==='ev'){
  trolley(g);R=[-.179,1.005,.298];L=[.179,1.005,.298];look=[0,1.25,2];mode='carry'
  if(key==='ev'){
   for(let side of [-1,1]){box(0x7f8e96,side*(.427+.876*w),1.127,1.172,.846,2.254,.035);box(metal,side*.967,1.135,1.168,.114,2.27,.125)}
   box(metal,0,.016,1.175,1.928,.032,.161)
  }
 }else if(key==='rack'){
  let f=smooth((u-.13)/.72),p=[0,y+.131+.101*a,.245+.247*f]
  if(!opt.live){box(0x425d67,0,y-.016,.675,1.42,.032,.538);box(metal,0,.199,.675,1.42,.045,.538)
  for(let b of [-1,1]){box(metal,b*.671,.784,.439,.056,1.568,.067);crate(g,[b*.435,y+.132,.619],0x9b7560,.37)}}
  crate(g,p);R=[-.208,p[1]+.04,p[2]];L=[.208,p[1]+.04,p[2]];mode='carry'
 }else if(key==='seal'){
  bench();box(0x404445,0,y+.016,.385,.41,.023,.237);box(white,0,y+.03,.385,.376,.006,.216)
  for(let i=0;i<6;i++)box(0x717678,-.054,y+.034,.315+i*.021,.202,.001,.004)
  L=[.138,y+.041,.372];let d=smooth((u-.2)/.28)-smooth((u-.61)/.29)
  R=[-.124+.074*d,y+.206-.095*d,.411];tube(0xa43227,R[0],R[1],.411,.026,.085);ball(0xae482e,R[0],R[1]+.039,.411,.033,.021,.033);tube(dark,R[0],R[1]-.059,.411,.039,.035)
  tube(0xab3325,-.05,y+.035,.411,.03*d+.03*smooth((u-.55)/.1)*(1-d),.003)
 }else{
  bench();crate(g,[.092,y+.116,.457],key==='probe'?0x6b9b98:0xc39765,.38,.231,.31)
  L=[.226,y+.233,.418]
  if(key==='probe'){
   let f=smooth((u-.09)/.378)-smooth((u-.7)/.28)
   R=[-.222+.087*f,y+.259-.071*f,.362+.035*f]
   box(0x184958,...R,.058,.094,.058);box(0xe6b849,R[0],R[1]+.052,R[2],.063,.048,.12)
   bar(0xd8dcdc,[R[0]+.025,R[1],R[2]], [R[0]+.111,R[1]-.069,R[2]],.006);box(0x87e097,R[0],R[1]+.049,R[2]-.063,.047,.031,.005)
  }else{
   R=[-.219,y+.184+.027*s,.355+.065*s]
   box(0x2b393f,...R,.125,.185,.024,-.404);box(0xb8e2dd,R[0],R[1],R[2]-.013,.105,.149,.012,-.404)
   for(let i=0;i<3;i++)box(0x388482,R[0],R[1]+.038-i*.029,R[2]-.033+i*.013,.078,.009,.006,-.404)
  }
 }
 function pin(P){return {at:P,weight:1,grip,reach:.104,item:key}}
 const pose=G.Motions30.sample(mode,mode==='tablet'?2.47+u*.51:2.86,{height,walk:true,sex:opt.sex||'M',targets:{R:pin(R),L:pin(L),look}})
 pose.tools=[]
 return {key,pose,parts:g.list,R,L,look}
}

// One reusable instance buffer per shape, three draw calls even for a bank of stations.
function view(T,scene){
 let pools={},root=new T.Group;scene.add(root)
 // 원기둥 16각의 점은 그대로 두고 차례만 네 벌(16각 64·8각 32·4각 16·세모기둥 6). 이 벌 모두에서 가장 굵은 것의 오차가 반의반 점 아래일 때만 고름.
 // 가는 획(반지름 6 mm 까지: '품절' 표 글씨)은 따로 모아 굵은 바퀴에 끌려가지 않게 함. 끄기 &fine45=0
 const cut=[[0,192,0],[192,96,.0762],[288,48,.293],[336,18,1]]
 function tube45(){
  const g=new T.CylinderGeometry(1,1,1,16),side=(a,b)=>[a,a+17,b,a+17,b+17,b],ix=Array.from(g.index.array)
  for(const step of [2,4]){for(let i=0;i<16;i+=step)ix.push(...side(i,i+step))
   for(let i=0;i<16;i+=step)ix.push(50+i,50+i+step,34+i,83+i+step,83+i,67+i)}
  for(const [a,b] of [[0,5],[5,11],[11,16]])ix.push(...side(a,b))
  g.setIndex(ix);g.clearGroups();g.setDrawRange(0,192);return g
 }
 function fit45(renderer,scene,camera){
  let k=0;const px=camera.isOrthographicCamera&&G.Fine45?.on&&G.innerHeight?Math.abs(camera.projectionMatrix.elements[5])*.5*G.innerHeight*Math.max(G.devicePixelRatio||1,renderer.getPixelRatio()):0
  if(px)while(k<3&&cut[k+1][2]*this.r45*px<.25/* 글씨 획이라 두 배 엄하게 */)k++
  this.geometry.setDrawRange(cut[k][0],cut[k][1])
 }
 const O=new T.Object3D,up=new T.Vector3(0,1,0),v=new T.Vector3,A=new T.Matrix4,B=new T.Matrix4,col=new T.Color
 function pool(k,n=128){
  const old=pools[k],m=new T.InstancedMesh(old?.geometry||(k==='tube'||k==='line'?tube45():k==='ball'?new T.SphereGeometry(1,16,10):new T.BoxGeometry),old?.material||new T.MeshStandardMaterial({roughness:.64}),n)
  m.name='현장 소품 '+k;m.r45=old?.r45||0;if(k==='tube'||k==='line')m.onBeforeRender=fit45
  m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(old){for(let i=0;i<old.count;i++){old.getMatrixAt(i,B);old.getColorAt(i,col);m.setMatrixAt(i,B);m.setColorAt(i,col)}m.count=old.count;root.remove(old);old.dispose?.()}
  root.add(m);pools[k]=m;return m
 }
 function add(parts,pos=[0,0,0],yaw=0,pitch=0){
  A.makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ'));A.setPosition(...pos)
  for(let a of parts){
   const thick=a.type==='tube'?max(a.s[0],a.s[2]):0,type=a.type==='tube'&&thick<=.006?'line':a.type
   let m=pools[type]||pool(type);if(m.count>=m.instanceMatrix.count)m=pool(type,m.count*2)
   if(thick>m.r45)m.r45=thick
   O.position.set(...a.p);O.scale.set(...a.s)
   if(a.ends){let [x,y]=a.ends;O.quaternion.setFromUnitVectors(up,v.set(y[0]-x[0],y[1]-x[1],y[2]-x[2]).normalize())}
   else O.rotation.set(...a.rot,'YXZ')
   O.updateMatrix();B.multiplyMatrices(A,O.matrix);m.setMatrixAt(m.count,B);m.setColorAt(m.count++,col.set(a.c))
  }
 }
 const start=()=>{for(let m of Object.values(pools))m.count=m.r45=0}
 const end=()=>{for(let m of Object.values(pools)){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 function render(api,f,hooks={}){
  start();let b=api.frame(f),floor=routes.floors[f]?.ground||0
  for(let a of b.trucks){
   add(vehicle(a),[a.x,a.y,a.z],a.yaw,a.pitch)
   for(let v of freight(a))add(v.parts,v.pos,v.yaw)
  }
  for(let a of b.lift){
   const g=shapes();platform(g,a.x,a.y,a.z,a.colour,f==='B1'||a.y<1.255);add(g.list)
  }
  for(let c of b.carts){
   const g=shapes();trolley(g,0,0,c.load&&!c.waste?2:0)
   if(c.waste&&c.load){
    g.box(0x23544d,0,.484,0,.443,.465,.456);g.box(0x3c7c6e,0,.734,0,.47,.052,.476)
    g.box(0x244543,0,.784,0,.133,.038,.037)
   }
   add(g.list,[c.x,floor,c.z],c.yaw)
   const pos=[c.x-sin(c.yaw)*.59,floor,c.z-cos(c.yaw)*.59]
   if(!c.park)hooks.actor?.(c,work('push',1.1,hooks.body?.(c)),pos,c.yaw,true)
  }
  for(let r of b.racks){const g=shapes();for(let i=0;i<min(3,Math.ceil(r.n/12));i++)crate(g,[0,.287+.362*i,0],r.key==='cold'?0x64a5a5:0xb48559)
   if(!hooks.rack?.(r))add(g.list,[r.x,floor,r.z])}
  if(f==='B1'&&api.cleanup)for(let {id,n} of api.cleanup.coldBins()){
   const [x,z]=routes.markers[id],g=shapes()
   g.box(0x254942,0,.888,0,.38,.175,.371)
   g.box(0x51928c,0,.989,0,.405,.036,.394);g.box(0xe0dac5,0,.914,.188,.119,.043,.008)
   for(let i=0;i<min(5,Math.ceil(n/12));i++)g.box(0xbd7e30,.148,.815+.025*i,.19,.027,.012,.01)
   add(g.list,[x,floor,z])
  }
  for(let s of b.ship)hooks.freightEV?.(s)
  for(let a of b.work){
   const loc=hooks.place?.(a)||a.station||station(a)
   if(!loc)continue
   const pose=action(a.key,a.u*2.2,{...a,...hooks.body?.(a),top:loc.top,live:true})
   const pos=[loc.x,loc.y??floor,loc.z]
   if(!hooks.actor||hooks.actor(a,pose,pos,loc.yaw||0,false)!==false)add(pose.parts,pos,loc.yaw||0)
  }
  for(let s of b.stock)(hooks.stock||G.Stores33?.display)?.(s,add)
  for(let s of b.kitchens)hooks.kitchen?.(s,add)
  end();return b
 }
 return {start,add,end,render,root,dispose(){scene.remove(root);for(let m of Object.values(pools)){m.geometry.dispose();m.material.dispose();m.dispose?.()}pools={}}}
}
function platform(g,x,y,z,c,inside=false){
 const {box,bar,tube}=g
 box(0x526673,x,y-.052,z,.856,.1,.796);box(0xaebac0,x,y-.003,z,.842,.009,.776)
 crate(g,[x,y+.132,z],c)
 if(!inside){
  const base=.288
  for(let s of [-1,1]){
   box(0x22323c,x+s*.319,base+.057,z,.087,.105,.679)
   const high=Math.max(base+.095,y-.1)
   for(let i of [-1,1])bar(0xe3973c,[x+s*.31,base+.078,z+i*.298],[x+s*.31,high,z-i*.298],.026)
   for(let d of [-1,1])tube(0x253340,x+s*.315,base+.067,z+d*.254,.067,.08,0,PI/2)
  }
 }
}
function stride(t,opt={}){
 let a=work('push',t,opt),p={height:opt.height||1.7,sex:opt.sex||'M'}
 let z=G.Motions30.sample('carry',t,p).pelvis.position[2]
 p.targets={};for(let k of ['R','L']){let at=a[k].slice();at[2]+=z;p.targets[k]={at,weight:1,reach:.104}}
 a.pose=G.Motions30.sample('carry',t,p);a.pose.root.position=[0,0,-z];a.pose.tools=[]
 a.advance=z
 return a
}
function station(a){
 if(a.place==='inspection')return {x:300.1,z:-71.92,yaw:0,top:.896}
 const p=D[a.place]?.at(-1),q=routes.markers[slots[a.place]]
 if(p&&q)return {x:p[0],z:p[1],yaw:Math.atan2(q[0]-p[0],q[1]-p[1])}
}
function freight(r){
 let out=[]
 const u=r.t,inv='RWX'.includes(r.id[0]),v=inv?29.6-u:u
 // Sealed roll cage travels from the load bay to the tail. The hoist takes over at t=11.6.
 if(v<11.6){
  const g=shapes(),z=lerp(1.424,2.51,smooth((v-10.65)/.95))
  crate(g,[0,lerp(1.095,1.1,smooth((v-10.65)/.95)),0],r.colour)
  out.push({parts:g.list,pos:[r.x-sin(r.yaw)*z,r.y,r.z-cos(r.yaw)*z],yaw:r.yaw})
 }
 return out
}
const extensions={}
function action(name,t,opt={}){return (extensions[name]||work)(name,t,opt)}
// moments17 release 06. Register rows once BEFORE attach; arm only the relevant
// address before batch.update. The spatial bins keep the original point records.
const tools33={probe:'probe',count:'tablet',seal:'seal',rack:'carton',push:'trolley',ev:'trolley'}
function rowKey(j){return [j.floor,j.place,j.key].join('|')}
function program(api,floor,start=3300){
 const actions=new Map,places={},settings={places},lines=[]
 for(let j of [...api.templates||[],...api.jobs]){
  if(j.floor!==floor||actions.has(rowKey(j)))continue
  const loc=j.station||station(j)
  if(!loc)continue
  const rank=start+lines.length,spot=j.place+'·'+(SLabel(j.key)),clip=j.clip||(/push|rack|restock|load|stock|crate/.test(j.key)?'carry30':/clean|mop/.test(j.key)?'mop30':/stick|seal|mark/.test(j.key)?'sign30':'tablet30')
  if(rank>4096)throw Error('moments17 순번 범위')
  let prop=j.prop||tools33[j.key]||j.key
  const q=[loc.x+.21*sin(loc.yaw),loc.z+.21*cos(loc.yaw),0,0]
  const shop=api.stores?.shops.get(j.place)
  places[spot]=[q]
  if(shop){
   // Cache the permanent, spatially indexed positions once. No walking through a room.
   const keys=new Set([q[0]+':'+q[1]])
   for(let slot of shop.slots){
    const p=slot.station,x=p.x+.21*sin(p.yaw),z=p.z+.21*cos(p.yaw)
    if(keys.has(x+':'+z))continue;keys.add(x+':'+z)
    places[spot].push([x,z,0,0])
   }
  }
  lines.push([rank,spot,clip,prop,'-'].join('|'))
  settings[rank]={mode:j.walk?'EW':'E',r:.55,style:'flow',title:spot,stage:{prop,tools:false,items:[],seconds:min(2.2,(j.end-j.m)/2.4||2.2),priority:24,native:false}}
  actions.set(rowKey(j),{j,q,rank,spot,loc,clip})
 }
 return {floor,actions,lines:lines.join('\n'),settings}
}
const SLabel=k=>G.Supply33.names[k]||k
function bind06(api,floor,start){
 const M=G.Moments17;if(!M||M.version!==6||!G.Motions30)throw Error('moments17 06 + motions30 E required')
 const d=(G.MOMENTS17_DATA||={})[floor]||={rows:[],models:{}}
 let spec=program(api,floor,start)
 if(!spec.lines)return {lines:'',before(){},actor(){return false},events:[]}
 const owned=new Map,live=new Map,byRank=new Map
 for(let [id,a] of spec.actions){
  let old=d.rows.find(r=>r.rank===a.rank)
  if(old&&old.supplyKey!==id)throw Error('moments17 rank '+a.rank+' already registered')
  let cfg=spec.settings[a.rank],R=[],L=[]
  if(!G.Motions30.info[a.clip])throw Error('missing clip '+a.clip)
  for(let i=0;i<=16;i++){
   let o=action(a.j.key,i*2.2/16,{...a.j,top:a.loc.top,height:1.7,live:true})
   for(let k of ['R','L'])(k==='R'?R:L).push((o[k]||o.pose.hands[k].position).map(x=>Math.round(x*1e4)*.01))
  }
  Object.assign(cfg.stage,{R,L});cfg.supplyKey=id
 }
 const rows=M.append(floor,spec.lines,spec.settings)
 for(let [id,x]of spec.actions){
  x.row=d.rows.find(v=>v.rank===x.rank);x.spots=spec.settings.places[x.spot];x.row.points=x.spots.map(p=>p.slice());x.current=-2
  owned.set(id,x);byRank.set(x.rank,id)
 }
 // Use after attach. Never change a navigation point, room, door, actor or booking here.
 function before(){
  live.clear()
  for(const j of api.jobs)if(j.floor===floor&&j.m<=api.now&&api.now<j.end)live.set(rowKey(j),j)
  for(let [id,x]of owned){
   let j=live.get(id),loc=j?.station
   if(x.current===-2)for(let p of x.row.points)p[0]=-1e6
   if(!j&&x.current===-1)continue
   const pick=!j?-1:loc?x.spots.findIndex(p=>hypot(p[0]-loc.x-.21*sin(loc.yaw),p[1]-loc.z-.21*cos(loc.yaw))<.001):0
   if(x.current!==pick){
    if(x.current>=0)x.row.points[x.current][0]=-1e6
    if(pick>=0)x.row.points[pick][0]=x.spots[pick][0]
    x.current=pick
   }
  }
 }
 function participants(list){
  const IDs=new Map(list.map((a,i)=>[a.id,[a,i]])),busy=new Map
  if(M.current?.key===floor)for(let v of M.current.report().now){
   const k=byRank.get(v.rank),p=IDs.get(v.actor);if(k&&live.has(k)&&p)busy.set(k,p)
  }
  return busy
 }
 // Call after the original batch.update; use only staff actually chosen by 06.
 function renderer(batch,list,opt={}){
  const winners=participants(list)
  return {...opt,body(j){
    const actor=winners.get(rowKey(j))?.[0]
    return {height:(actor?.stature||1)*1.7,sex:actor?.sex17||'M',...opt.body?.(j)}
   },
   actor(j,o,pos,yaw,walk){
    if(walk)return opt.pusher?.(j,o,pos,yaw)
    const who=winners.get(rowKey(j));if(!who)return false
    const [a,i]=who
    if(a.role==='guest'||hypot(a.rx-pos[0],a.ry-pos[2])>.44)return false
    // The pedestrian owns its feet. Translate item pins to the actual stance.
    const base=[a.rx,pos[1]+(a.lift6||0),a.ry]
    const targets={}
    for(let k of ['R','L'])if(o[k])targets[k]={at:G.Motions30.localPoint(G.Motions30.worldPoint(o[k],pos,yaw),base,yaw),weight:1,reach:.097,grip:.8}
    targets.look=targets.R?.at||[0,1,.4]
    const clip=owned.get(rowKey(j)).clip
    let p=G.Motions30.sample(clip,G.Motions30.info[clip].duration*(.44+.12*j.u),{stature:a.stature||1,sex:a.sex17,targets,walk:true})
    if(['R','L'].some(k=>targets[k]&&(p.hands[k].error>.02||p.hands[k].wrist[1]>p.hands[k].shoulder[1]+.0001)))return false
    G.Motions30.write(batch,i,p,base,yaw,a,1,true);return true
   }}
 }
 return {lines:spec.lines,settings:spec.settings,events:rows,before,renderer,participants,
   dispose(){for(let x of owned.values()){x.row.points=x.spots.map(p=>p.slice());x.current=-2}live.clear()}}
}

G.Supply33={program,bind06,stride,platform,create,Book,line,slots,names,truck,shapes,view,vehicle,freight,action,extensions,station,crate,trolley,clock,cap,mix,lerp,smooth,routes,runs}
if(typeof module!=='undefined')module.exports=G.Supply33
})(globalThis)

;/* ci/15. Stock carries the real touch index; display-only merchandise is not detached. */
(function(G){
'use strict'
const S=G.Supply33,{min,max,abs,sin,cos,PI,hypot,floor}=Math
const label={shelfFill:'빈칸 보충',countSize:'창고에서 사이즈 찾기',otherShop:'다른 점 조회',discount:'마감 스티커',soldout:'품절판 놓기',morning:'개점 진열'}
Object.assign(S.names,label)
function setup(s){
 const locations=new Map,shops=new Map,links=new Map,receipts=new Map,reservations=new Map,needs=new Set,dirty=new Map
 const book=s.book,day=s.base,skuKey=(f,i)=>f+':'+i
 const sizeTrips=[]
 function put(f,i,title,name,form,fixture,p,at,type){
  let id=skuKey(f,i),site=f+'/'+title.split('(')[0],what=site,shop=shops.get(site)
  const clothes=form==='옷'||form==='신발',goods=(form==='옷'?['S','M','L']:['230','240','250']),size=clothes?goods[i%3]:''
  const sku=name+(size?' ['+size+']':''),sushi=/초밥/.test(name),hot=f==='B1'&&sushi
  let family=f==='B1'?/냉동|만두|아이스|냉장고|동태/.test(name)?'F':/과일|우유|야채|요거|초밥|당근|양파|상추|채소|두부|달걀|생선|치즈|버터|고기|양상추/.test(name)||form==='과일·채소'?'C':'A':f==='1F'&&/화장품|병|단지/.test(form)?'B':clothes||['2F','3F','4F','5F','6F'].includes(f)?'G':'P'
  const status=s.opt.hours?.(f,site)||{}
  if(!shop){
   let open=day+(status.open??630),close=day+(status.close??1200)
   shop={site,f,title,open,close,slots:[],stock:new Map,lines:[],changes:[],requested:0,other:0,sold:0,fills:0,miss:0,ordered:0,spent:0,busy:0,mark:0,changed:new Set}
   shops.set(site,shop)
  }
  const station={x:p[0],z:p[1],yaw:p[2],top:.914}
  let slot={id,i,f,site,shop,name,form,sku,fixture,station,at,type,size,clothes,discount:hot?30:0,where:'unopened',sale:0,sign:false,marked:false,warehouse:'store:'+site,shelf:'shelf:'+id,hand:'floorwork:'+id}
  locations.set(id,slot);shop.slots.push(slot)
  if(!shop.stock.has(sku))shop.stock.set(sku,{sku,qty:0,truck:family,facings:[]})
  let group=shop.stock.get(sku);group.facings.push(slot);group.qty++
  return slot
 }
 for(let [f,d] of Object.entries(G.Sites33)){
  d.spots.forEach(([room,n,k,fx,x,z,yaw,X,Y,Z,kind],i)=>{
   if(!kind)return
   put(f,i,d.rooms[room],d.names[n],d.kinds[k],fx,[x,z,yaw],[X,Y,Z],kind)
  })
 }
 function signal(v,why){
  const visible=v.where==='shelf'
  v.shop.changed.add(v.id)
  let bind=links.get(v.f)
  if(bind)bind.change(v,why)
  s.opt.shelf?.(v,visible,why)
 }
 function act(shop,step,v,t=s.now,dur=5.28,extra={}){
  const m=max(shop.busy,t)
  if(m+dur>shop.close+1)return
  let job=s.job(step,shop.f,shop.site,m,dur,{station:v.station,item:v.name,slot:v.id,prop:step==='otherShop'?'tablet':'stock',...extra})
  shop.busy=job.end;return job
 }
 function mark(v){if(v.sign)return
  v.sign=true;v.shop.miss++;signal(v,'soldout');act(v.shop,'soldout',v);s.emit('empty',{id:v.id,name:v.name})}
 function canFill(v){return v&&v.where==='gap'&&book.count(v.warehouse,v.sku)>0}
 function fill(v){
  if(!canFill(v))return false
  if(!book.take(s.now,v.warehouse,v.shelf,{[v.sku]:1},'직원 보충'))return false
  v.where='shelf';v.sign=false;v.planned=false;needs.delete(v.id);v.shop.fills++
  signal(v,'fill');s.emit('fill',{id:v.id,name:v.name});return true
 }
 function planFill(v){
  if(v.planned)return
  const group=v.shop.stock.get(v.sku)
  if(!canFill(v)){
   if(!group.facings.some(q=>q.where==='shelf'))for(let z of group.facings)if(z.where==='gap')mark(z)
   return
  }
  needs.add(v.id)
  const a=act(v.shop,'shelfFill',v,s.now+1+s.rand()*.65)
  if(a){v.planned=true;s.emit('restockRequested',{slot:v.id,at:a.m,location:v.station})
   s.at(a.end,'refill',()=>{
    v.planned=false
    if(!canFill(v)){if(v.where==='gap'){needs.delete(v.id);planFill(v)}return}
    const bind=links.get(v.f)
    if(!bind||s.opt.simulate||s.opt.staffReady?.(v))confirm(v.f,v.i)
    // If a floor has real staff, wait for its own fill callback.
   })}
 }
 function touch(f,i,where,actor=''){
  const v=locations.get(skuKey(f,i));if(!v)return false
  if(where==='hand'){
   if(v.where!=='shelf'||s.now<v.shop.open||s.now>=v.shop.close)return false
   if(!book.take(s.now,v.shelf,v.hand,{[v.sku]:1},'집기'))return false
   v.where='hand';v.actor=actor
  }else if(where==='bag'){
   if(v.where!=='hand'||(actor!==''&&v.actor!==''&&actor!==v.actor))return false
   v.where='bag'
  }else if(where==='shelf'){
   if(v.where==='gap')return fill(v)
   if(!['hand','bag'].includes(v.where)||actor!==''&&v.actor!==''&&actor!==v.actor)return false
   if(!book.take(s.now,v.hand,v.shelf,{[v.sku]:1},'취소·되놓기'))return false
   v.where='shelf';v.actor=null
  }else return false
  signal(v,where);return true
 }
 function pay(f,indices,receipt,actor=''){
  if(!receipt||!indices.length||new Set(indices).size!==indices.length)return false
  const signature=JSON.stringify([f,indices,actor])
  if(receipts.has(receipt))return receipts.get(receipt)===signature
  let slots=indices.map(i=>locations.get(skuKey(f,i)))
  if(slots.some(v=>!v||!['hand','bag','shelf'].includes(v.where)||v.where==='shelf'&&(s.now<v.shop.open||s.now>=v.shop.close)||
    actor!==''&&v.actor!=null&&v.actor!==''&&actor!==v.actor||!book.count(v.where==='shelf'?v.shelf:v.hand,v.sku)))return false
  receipts.set(receipt,signature)
  for(let v of slots){
   book.take(s.now,v.where==='shelf'?v.shelf:v.hand,'sold:'+v.site,{[v.sku]:1},receipt)
   v.where='gap';v.actor=null;v.shop.sold++;v.sale++;signal(v,'sale')
   s.emit('sale',{slot:v.id,receipt,sku:v.sku,off:v.marked?v.discount:0});planFill(v)
  }
  return true
 }
 function request(f,i,size,id){
  let v=locations.get(skuKey(f,i))
  if(!v?.clothes||!id||s.now<v.shop.open||s.now>=v.shop.close)return false
  if(reservations.has(id)){let q=reservations.get(id);return q.slot===v.id&&q.size===size?q:false}
  let store=v.shop,sku=v.name+' ['+size+']',qty=book.count(v.warehouse,sku)
  let found=!!qty,job=act(store,'countSize',v,s.now,8,{size,trip:'store:'+v.site})
  if(!job||job.end+6>store.close)return false
  let x={slot:v.id,sku,size,at:job.m,id,found,status:'request',station:v.station,store:v.warehouse,owner:'floorwork:hold/'+id}
  reservations.set(id,x);store.requested++
  sizeTrips.push(s.emit('staffTrip',{site:store.site,id,from:v.station,to:x.store,back:v.station,start:job.m,end:job.end}))
  if(found)book.take(s.now,x.store,x.owner,{[sku]:1},'사이즈 예약')
  else{store.other++;act(store,'otherShop',v,job.end,5.28,{size})}
  s.at(job.end,'size',()=>{
   if(x.status!=='request')return
   x.status=found?'held':'lookup'
   if(!found)x.remote=s.opt.otherShop?.(v.name,size)??null
   s.emit('size',{...x})
  })
  if(found)s.at(job.end+16,'expire',()=>{if(x.status==='held')settle(id,false)})
  return x
 }
 function settle(id,buy=false){
  const q=reservations.get(id);if(!q||q.status!=='held')return false
  const v=locations.get(q.slot)
  let ok=book.take(s.now,q.owner,buy?'sold:'+v.site:q.store,{[q.sku]:1},buy?'사이즈 판매':'예약 반납')
  if(ok){q.status=buy?'sold':'returned';if(buy)v.shop.sold++}return ok
 }
 function salePrice(f,i,price){let v=locations.get(skuKey(f,i));return v?.marked?Math.round(price*(100-v.discount)/100):price}
 s.templates||=[]
 function template(shop,key,v){
  s.templates.push({floor:shop.f,place:shop.site,key,station:v.station,m:0,end:5.28,prop:key==='otherShop'?'tablet':'stock'})
 }
 const counters=new Map
 for(const shop of shops.values()){
  const no=counters.get(shop.f)||0;counters.set(shop.f,no+1)
  const keys=shop.slots,wear=keys.find(v=>v.clothes),lead=wear||keys[0]
  const stock=shop.stock
  for(let g of stock.values()){
   const q=g.qty+min(4,g.qty+1)
   s.reserve(g.truck,shop.site,shop.f,g.sku,q);shop.ordered+=q
  }
  if(wear){
   for(let alt of (wear.form==='옷'?['S','M','L']:['230','240','250'])){
    const item=wear.name+' ['+alt+']';if(!stock.has(item)){s.reserve('G',shop.site,shop.f,item,1);shop.ordered++}
   }
   template(shop,'countSize',wear);template(shop,'otherShop',wear)
  }
  for(let k of ['morning','shelfFill','soldout'])template(shop,k,lead)
  const start=shop.open-19+no*.537
  const first=act(shop,'morning',lead,start,7.5)
  s.at(first.end,'stock',()=>{
   for(let v of keys){
    if(!book.take(s.now,v.warehouse,v.shelf,{[v.sku]:1},'개점 진열')){v.where='gap';mark(v);continue}
    v.where='shelf';if(links.has(v.f))signal(v,'open')
   }
   s.emit('morning',{site:shop.site,count:keys.length})
  })
  if(s.opt.simulate){
   let times=[1.2,9.3,19.7,126,258,392,482]
   if(wear)for(let j=0;j<2;j++)s.at(shop.open+23+27*j,'request',()=>request(shop.f,wear.i,j?'XXL':wear.size,shop.site+'-size'+j))
   times.forEach((delta,n)=>{
    if(shop.open+delta>=shop.close)return
    let sku=n<3?lead:keys[floor(s.rand()*keys.length)]
    s.at(shop.open+delta+s.rand()*.4,'sale',()=>pay(shop.f,[sku.i],shop.site+'-sale'+n))
   })
  }
 }
 // Prepared food on display is still the same recipe stock, never a second delivery.
 const perishables=[]
 for(let [site,fx,x,z] of [['B1/오늘찬',2728,329.53,-41.43],['B1/밀결',2757,318.17,19.65]]){
  let kitchen=s.kitchen?.shops.get(site);if(!kitchen)continue
  let q={f:'B1',site,fixture:fx,at:[x,1.034,z],marked:false,station:kitchen.station,meal:kitchen}
  perishables.push(q)
  const t=kitchen.close-60+(fx===2757?7:0)
  s.job('discount','B1',site+'-마감',t,5.2,{station:kitchen.station,prop:'discountTag'})
  s.at(t+4,'discount',()=>{if(kitchen.ready){q.marked=true;kitchen.discount=30;s.emit('markdown',{site,fx,percent:30})}})
 }
 for(let shop of shops.values()){
  const sushi=shop.slots.filter(v=>v.discount)
  if(sushi.length){
   const t=shop.close-51
   s.job('discount',shop.f,shop.site,t,5.28,{station:sushi[0].station,prop:'discountTag'})
   s.at(t+4,'markdown',()=>{for(let v of sushi)if(v.where==='shelf'){v.marked=true;signal(v,'discount');shop.mark++}})
  }
 }
 function frame(f){
  let rows=[]
  for(let a of shops.values())if(a.f===f)for(let k of a.changed){
    const x=locations.get(k)
    if(x.sign||x.marked||x.where!=='shelf')rows.push(x)
  }
  return rows.concat(perishables.filter(q=>f===q.f&&q.marked&&q.meal.ready))
 }
 // Mirror the game's own shelf. Do not draw a second copy in an actor's hands.
 function connect(f,touchEngine,visual){
  const old=links.get(f);if(old)old.dispose()
  const bus={
   complete(i){let spot=touchEngine?.spots[i];return !!(spot&&touchEngine.fill?.(spot))},
   after(p,where){
    // Call after the normal view.move. retailView6 normally restores on bag.
    const v=locations.get(skuKey(f,p.i));if(!v||v.type!==1||!visual)return
    if(where==='shelf'&&v.where==='shelf'){visual.move?.(p,'shelf');visual.show?.(p);return}
    if(v.where!=='bag'&&v.where!=='gap'&&v.where!=='unopened')return
    if(visual.hide){visual.hide(p);return}
    if(!visual.held?.has(p))visual.move?.(p,'hand')
    const part=visual.held?.get(p);if(part?.mesh)part.mesh.visible=false
   },
   change(v,why){
   const p=touchEngine?.spots?.[v.i];if(!p||v.type!==1)return
   if(why==='open'||why==='fill'||why==='restore'||why==='sale'){
    if(v.where==='shelf'){p.where='shelf';visual?.move?.(p,'shelf');visual?.show?.(p)}
    else if(v.where==='gap'||v.where==='bag'||v.where==='unopened'){p.where='bag';bus.after(p,'bag')}
   }
  },dispose(){if(links.get(f)===bus)links.delete(f)}}
  links.set(f,bus);for(let v of locations.values())if(v.f===f&&v.where!=='shelf')bus.change(v,'restore')
  return bus
 }
 function confirm(f,i){
  let v=locations.get(skuKey(f,i));if(!v||!canFill(v))return false
  const bus=links.get(f)
  if(bus&&bus.complete?.(i))return true
  return fill(v)
 }
 const report=()=>[...shops.values()].map(x=>[x.f,x.title,x.slots.length,x.ordered,x.sold,x.fills,x.miss,x.requested,x.other,x.mark,book.count('store:'+x.site),x.slots.filter(v=>v.where==='shelf').length])
 s.stores={shops,confirm,sizeTrips,locations,pay,touch,request,settle,frame,report,connect,needs,canFill:(f,i)=>canFill(locations.get(skuKey(f,i))),price:salePrice,perishables,
  columns:['층','매장','진열 칸','입고 요청','판매','보충','품절 칸','사이즈 요청','타점 조회','할인','창고','매대']}
}

// Original line lettering, no font or bitmap downloads.
function tag(g,p,discount=false){
 const {box,bar,ball}=g,[x,y,z]=p,ink=0xffffeb
 box(discount?0xd67b22:0x91283e,x,y,z,.138,.073,.004)
 function stroke(x1,y1,x2,y2){bar(ink,[x+x1*.001,y+y1*.001,z+.003],[x+x2*.001,y+y2*.001,z+.003],.002)}
 if(discount){
  for(let k of [-23,8]){
   for(let j of [-21,21])stroke(k-10,j,k+10,j)
   stroke(k+10,-21,k+10,21)
   if(k<0)stroke(k-10,0,k+10,0);else stroke(k-10,-21,k-10,21)
  }
  stroke(-58,0,-44,0);stroke(32,-19,54,19)
  for(let s of [-1,1])ball(ink,x+.043+s*.009,y-.012*s,z+.004,.0047,.0047,.002)
 }else{
  for(let v of [[-48,25,-15,25],[-48,12,-15,12],[-41,25,-41,12],[-22,25,-22,12],[-53,5,-10,5],[-31,5,-31,-4],[-47,-6,-15,-6],[-47,-23,-15,-23],[-47,-6,-47,-23],[-15,-6,-15,-23],
   [10,24,35,24],[23,24,10,5],[23,24,35,5],[49,26,49,4],[37,14,49,14],[13,-3,49,-3],[49,-3,49,-13],[49,-13,13,-13],[13,-13,13,-23],[13,-23,49,-23]])stroke(...v)
 }
}
function display(v,add){
 if(!(v.sign||v.marked)||v.where==='bag'||v.where==='hand')return
 const g=S.shapes(),a=v.station.yaw,p=v.at
 tag(g,[0,.045,0],!v.sign);add(g.list,[p[0]-.07*sin(a),p[1],p[2]-.07*cos(a)],a+PI)
}
function restock(key,t,opt={}){

 const g=S.shapes(),{box,bar,tube}=g,y=opt.top??.905,u=S.cap(t/2.2),a=S.smooth((u-.15)/.74),k=sin(PI*u),z=.279+.202*a
 let R,L
 if(key==='otherShop'){
  L=[.107,y+.157,.364];R=[-.11+.092*a,y+.188-.026*k,.322]
  box(0x23394a,0,y+.177,.372,.269,.173,.019,-.351)
  box(0x9ecfdb,0,y+.177,.362,.245,.148,.009,-.351)
  for(let j=0;j<3;j++)box(0x31757d,0,y+.139+j*.034,.368-j*.012,.181,.008,.01,-.351)
 }else if(key==='soldout'||key==='discount'){
  R=[-.151+.069*a,y+.136-.06*a,z];L=[.15,y+.041,.389]
  tag(g,[R[0]+.053,R[1]-.021,R[2]],key==='discount');bar(0x5a5555,R,[R[0]+.038,R[1]-.026,R[2]],.006)
  box(0xccac79,.137,y+.028,.39,.139,.051,.158)
 }else if(key==='countSize'){
  R=[-.194,y+.062+.073*k,.479-.165*a];L=[.194,R[1],R[2]]
  for(let j=0;j<3;j++){
   const d=j*.013;box([0x4d576a,0x89989d,0xe8dbc3][j],0,R[1]-.04+.035*j,R[2],.385-d,.033,.192-d)
  }
  box(0xf9f4de,.112,R[1]+.041,R[2]-.079,.038,.005,.031)
 }else{
  let pos=[0,y+.113+.046*k,z]
  box(key==='morning'?0x315668:0xa47648,...pos,.286,.217,.157)
  box(0xe8d4ae,0,pos[1]+.107,z,.287,.015,.159);box(0xece5d3,.061,pos[1],z-.08,.106,.06,.007)
  R=[-.142,pos[1],z];L=[.142,pos[1],z]
 }
 if(!opt.live)box(0x7d6759,0,y-.03,.594,.961,.06,.36)
 let pin=at=>({at,weight:1,grip:.84,reach:.097})
 const pose=G.Motions30.sample('carry',2.6,{height:opt.height||1.7,walk:true,sex:opt.sex||'M',targets:{R:pin(R),L:pin(L),look:[0,y,.42]}})
 pose.tools=[];return {R,L,pose,parts:g.list}
}
for(const k in label)S.extensions[k]=restock
G.Stores33={install:setup,restock,display}
})(globalThis)

;/* End of trading day. All container moves are changes of custody, never another disposal. */
(function(G){
'use strict'
const S=G.Supply33,{sin,cos,min,max,floor,PI}=Math
const names={clearMeal:'남은 음식 밀봉',rinse:'그릇 씻기',washFloor:'바닥 물청소',sealWaste:'음식물 통 잠그기',binIn:'냉장 칸 넣기',recycle:'상자 접고 묶기',reorder:'다음 날 발주'}
Object.assign(S.names,names)
function install(s){
 const b=s.book,day=s.base,rows=[],holds=[],recycling={boxes:0,paper:0},C='discard:cold977',X='discard:carrier',cart='discard:caddy'
 const info=s.cleanup={rows,holds,recycling,next:null,columns:['위치','인수','음식 잔량 인분','버린 재료 단위','냉장 칸','마지막 위치'],report:()=>rows.map(q=>[q.site,S.clock(q.at),q.meals,q.qty,q.bin,q.where])}
 info.coldBins=()=>Array.from({length:8},(_,i)=>({id:977+i,n:b.count('discard:cold'+(977+i))})).filter(x=>x.n)
 function retag(from,to,note,accept=()=>true){
  if(![from,to].every(x=>x.startsWith('discard:'))||from===to)throw Error('폐기 인수')
  const legs=[...(b.bins.get(from)||[])].filter(([id])=>accept(b.lots.get(id)))
  for(let [id,n] of legs){b.put(from,id,-n);b.put(to,id,n)}
  if(legs.length)b.journal.push([s.now,from,to,note,legs])
 }
 function bag(site,meals,qty){
  if(!qty)return
  const q={site,at:s.now,meals,qty,bin:977+(rows.length%8),where:site}
  rows.push(q);s.emit('sealed',{...q})
 }
 function closeKitchen(m){
  m.closed=true
  const slot='discard:'+m.id,p=m.id+'/'
  const leftover=m.ready
  const before=b.count(slot)
  b.all(s.now,s.stock.place(p+'준비'),slot,'남은 완성 음식 밀봉')
  b.all(s.now,s.stock.place(p+'조리대'),slot,'조리대 정리')
  // Unopened material returns to its own store. No waste is sent back to edible stock.
  b.all(s.now,s.stock.place(p+'냉장고'),s.stock.place(p+'창고'),'미개봉 이월')
  bag(m.id,leftover,b.count(slot)-before)
  m.ready=0;m.waste+=leftover
 }
 function orders(){
  const totals=new Map
  for(let q of s.target){
   const k=q.site+'|'+q.sku
   if(!totals.has(k))totals.set(k,{...q,n:0,carry:0})
   totals.get(k).n+=q.n
  }
  for(let x of b.rows())if(!/^(discard|sold):/.test(x.place)){
   let q=totals.get(x.site+'|'+x.sku);if(q)q.carry+=x.qty
  }
  const lines=[],carry=[]
  for(let q of totals.values()){
   let n=max(0,q.n-q.carry)
   if(n)lines.push({...q,n})
   if(q.carry)carry.push({tr:q.tr,site:q.site,level:q.level,sku:q.sku,n:q.carry})
  }
  info.next={date:day/1440+1,lines,carry};s.emit('orderNext',{count:lines.length,units:lines.reduce((n,q)=>n+q.n,0)})
  s.opt.purchase?.(info.next)
 }
 function schedule(){
  const k=s.kitchen?.shops||new Map
  let end=day+1200
  for(const [site,m] of k){
   const t=m.closing+.4+(m.station.id%6)*.61;end=max(end,t+24)
   for(let [i,key]of ['clearMeal','rinse','washFloor','sealWaste'].entries()){
    s.job(key,'B1',site,t+i*5.4,5.32,{station:m.station,prop:key,cook:key!=='washFloor',dish:m.dish,clip:key==='washFloor'?'mop30':'tablet30'})
   }
   s.at(t+5.28,'close meal',()=>closeKitchen(m))
   s.at(t+10.5,'wash',()=>s.emit('dishes',{site,qty:m.sold}))
   s.at(t+15.95,'water',()=>s.emit('floorDry',{site}))
  }
  if(s.stores)for(const x of s.stores.shops.values()){
   s.at(x.close+6,'balance',()=>{
    let n=0
    for(let v of x.slots){
     if(v.where==='bag'||v.where==='hand'){
      if(v.actor!=null)s.emit('unsettled',{spot:v.id})
      s.stores.touch(v.f,v.i,'shelf',v.actor)
     }
     if(v.discount&&v.where==='shelf'){
      const ok=b.take(s.now,v.shelf,'discard:'+x.site,{[v.sku]:1},'미판매 즉석식품')
      if(ok){v.where='expired';v.marked=false;n++;s.opt.shelf?.(v,false,'expired')}
     }
    }
    bag(x.site,n,n)
   })
  }
  const p=S.routes.paths,bin={x:354.9,z:-39.91,yaw:PI/2,top:.88},dock={x:300.1,z:-71.92,yaw:0,top:.896}
  const loop=S.line('dock',p.ring.slice(0,-1),p.branch.slice(1))
  const start=max(day+1233,end+2),arrive=start+21
  if(arrive>=day+1312)throw Error('회의 시간표 밖의 냉장 인계 시각')
  const trip=s.cart(start,arrive,loop,'위생 회수',true);trip.waste=true
  for(let q of s.handoffs){
   let spot=s.nearPath(loop,q.port.at)
   let t=start+21*spot.u
   holds.push({site:q.site,port:q.port,at:t,point:spot.point})
   s.at(t,'sealed handover',()=>{
    retag('discard:'+q.site,cart,'후문 수거')
    for(let row of rows)if(row.site===q.site)row.where='회수 대차'
   })
  }
  s.job('binIn','B1','음식물 냉장 칸',arrive,5.4,{station:bin,prop:'wasteBin'})
  s.at(arrive+5.25,'chilled',()=>{
   for(let q of rows)if(q.where==='회수 대차'){
    retag(cart,'discard:cold'+q.bin,'냉장 구획 '+q.bin,lot=>lot.site===q.site);q.where='냉장'+q.bin
   }
   if(b.count(cart)>0)s.errors.push('분류되지 않은 폐기 로트')
   s.emit('cold',{count:rows.reduce((n,q)=>n+q.qty,0),bins:[977,978,979,980,981,982,983,984]})
  })
  const ret=s.cart(arrive+6,arrive+22,loop,'회수 대차 세척',false,true)
  const pickers=s.trips.filter(x=>x.collect),food=pickers.find(r=>r.key==='X')
  for(let [i,key] of ['recycle'].entries()){
   let t=day+1280+i*10
   s.job(key,'B1','검수 마감',t,5.35,{station:dock,prop:key})
  }
  s.at(day+1284,'fold',()=>{
   let n=s.trips.filter(q=>!q.collect&&!q.refused).reduce((v,q)=>v+q.cartons,0)
   recycling.paper=floor(n*.36);recycling.boxes=n-recycling.paper
  })
  // Reuse the service corridor after the last goods run. Food containers and stock never share a run.
  let out=S.line('dock','aisle','east','evA','waste')
  if(food){
   const t=food.time
   s.cart(t-14,t-5,out,'빈 회수함 인수',false)
   s.at(t-4.95,'toDock',()=>{for(let i=977;i<=984;i++)retag('discard:cold'+i,cart,'식품과 다른 회차');for(let r of rows)if(r.where.startsWith('냉장'))r.where='수거차 이송'})
   const j=s.cart(t-4.95,t+7.75,out,'밀폐 이송',true,true);j.waste=true
   s.at(t+7.75,'lift',()=>retag(cart,'discard:hoist','수거 승강판'))
   s.at(t+17.9,'coldPickup',()=>{
    retag('discard:hoist',X,'수거차 인계')
    for(let q of rows)if(q.where==='수거차 이송')q.where='수거차'
    info.picked=b.count(X)
   })
  }
  // Midnight is minute 1440. External restaurant plugins have time to post their final usage.
  s.job('reorder','B1','검수 마감',day+1472,5.35,{station:dock,prop:'reorder'})
  s.at(day+1477,'purchase',orders)
 }
 s.collect=(key)=>key==='R'?recycling.boxes:key==='W'?recycling.paper:b.count(cart)+b.count(C)
 ;(s.onPlan||=[]).push(schedule)
}
function clean(key,t,opt={}){
 const {box,bar,ball,tube,list}=S.shapes(),u=S.cap(t/2.2),m=S.smooth((u-.12)/.74),v=sin(u*PI),h=opt.top||.91,z=.411
 const glass=0xa6d2dc,ink=0x233d44,wood=0xac834f
 let R=[-.15,h+.133,z],L=[.15,h+.135,z]
 if(key==='clearMeal'){
  R=[-.197,h+.209-.083*m,z];L=[.197,R[1],z]
  box(0xf6e5c6,0,h+.064,z,.374,.123,.231)
  for(let i=0;i<6;i++)ball([0x9b6932,0x658833,0xb14422][i%3],-.134+.054*i,h+.094,z,.024,.019,.04)
  box(0x486c63,0,R[1]+.004,z,.409,.023,.25)
 }else if(key==='rinse'){
  let a=sin(u*PI*3)
  box(0x66757b,0,h+.036,z,.407,.073,.296)
  box(glass,0,h+.075,z,.366,.012,.264)
  bar(0x9cabb1,[0,h+.075,.54],[0,h+.237,.54],.015);bar(0x9cabb1,[0,h+.237,.54],[0,h+.237,.411],.015)
  bar(glass,[0,h+.23,.411],[.009*a,h+.088,.411],.009)
  L=[.112,h+.11,z];R=[-.036+.061*a,h+.141,z+.028*sin(u*PI*6)]
  tube(0xf8f2dc,0,h+.102,z,.128,.022)
  box(0xd4ae42,...R,.069,.033,.057)
  for(let i=0;i<9;i++)ball(0xe4f0ec,.033*sin(i)+R[0],h+.118,z+.051*cos(i),.013,.009,.011)
 }else if(key==='washFloor'){
  const x=.25*sin(2*PI*u),s=.51+.156*v
  const foot=[x,.051,s],top=[-.076,max(1.149,(opt.height||1.7)*.728),.231]
  R=S.mix(foot,top,.914);L=S.mix(foot,top,.677)
  bar(0x829da7,foot,top,.015);box(ink,x,.041,s,.374,.048,.117)
  for(let j=0;j<16;j++)box(0x7bb6b3,x-.168+.022*j,.017,s,.021,.024,.13+.017*cos(j))
  for(let i=0;i<5;i++)ball(0x9cbcc0,(i-2)*.129,.006,.609+.037*cos(i),.109*(1-.74*m),.003,.056)
 }else if(key==='recycle'){
  R=[-.206+.126*m,h+.076+.047*v,z];L=[.206-.126*m,R[1],z]
  for(let i=0;i<4;i++)box(wood,0,h+.01+.016*i,z,.42,.013,.286)
  const axis=.196-.117*m
  for(let d of [-1,1]){
   bar(0xe2b460,[.202*d,h+.073,z],[d*axis,h+.077+.047*v,z],.018)
   box(0xe3dcc9,d*.108,h+.074,z,.016,.01,.29)
  }
 }else if(key==='reorder'){
  R=[-.086+.069*m,h+.181-.016*v,.343];L=[.121,h+.16,.373]
  box(ink,0,h+.17,.37,.26,.17,.021,-.23)
  box(0xd2e6dc,0,h+.17,.358,.238,.144,.007,-.23)
  for(let i=0;i<5;i++)box(i===4?0x366659:0x6e8894,(i-2)*.036,h+.154,.36,.024,.03+.048*Math.abs(sin(i+1)),.011,-.23)
 }else{
  const bin=key==='binIn'
  let at=bin?.263+.193*m:.415
  R=[-.181,h+.165-.053*m,at];L=[.181,R[1],at]
  box(0x356458,0,h+.015,at,.354,.18,.235);box(ink,0,R[1]-.003,at,.374,.029,.25)
  box(0xcedbbd,0,h+.029,at-.12,.122,.056,.007);box(ink,0,R[1]+.028,at,.108,.034,.035)
 }
 const pin=at=>({at,weight:1,grip:.83,reach:.096})
 const pose=G.Motions30.sample('tablet',2.56,{height:opt.height||1.7,sex:opt.sex||'M',walk:true,targets:{R:pin(R),L:pin(L),look:[0,h,.46]}})
 pose.tools=[]
 if(opt.cook)for(let q of Object.values(pose.hands))bar(0xeeefea,q.wrist,q.position,.036)
 return {R,L,pose,parts:list}
}
for(let key in names)S.extensions[key]=clean
G.Close33={install,clean}
})(globalThis)
