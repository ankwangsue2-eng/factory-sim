/* AN’S · absolute-minute itineraries. Half-open intervals. Simulation and
   drawing use the same immutable tracks. No dormant floor scene or timer. */
;(function(G){
'use strict'
const {sin,cos,atan2,hypot,PI,min,max,abs,floor}=Math,half=PI/2
const unit=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u,turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const length=points=>points.slice(1).reduce((n,p,i)=>n+hypot(p[0]-points[i][0],p[1]-points[i][1]),0)
const lookup=(v,t)=>{let i=0,j=v.length;while(i<j){let h=i+j>>1;if(v[h].b<=t)i=h+1;else j=h}return v[i]?.a<=t?v[i]:null}
const lerp=(s,t)=>{const u=unit((t-s.a)/(s.b-s.a));return [mix(s.x,s.X,u),mix(s.z,s.Z,u),mix(s.h,s.H,u)]}
const angle=(p,q)=>atan2(q[0]-p[0],q[1]-p[1])
class Track{
 constructor(t,p,k='OUT'){this.t=this.start=t;this.p=p;this.k=k;this.list=[];this.yaw=-half;this.bag=false;this.dist=0}
 add(q,d,act,yaw=angle(this.p,q),more={}){
  if(!(d>1e-8))return this
  const [x,z,h=0]=this.p,[X,Z,H=0]=q,len=hypot(x-X,z-Z)
  const s={a:this.t,b:this.t+d,x,z,h,X,Z,H,k:this.k,yaw,act,len,dist:this.dist,bag:this.bag,...more}
  this.list.push(s);this.t=s.b;this.dist+=len;this.yaw=yaw;this.p=q
  return this
 }
 wait(t,act,yaw=this.yaw,opt){return this.add(this.p,t,act,yaw,opt)}
 go(p,v=4,act='walk',opt={}){let d=hypot(this.p[0]-p[0],this.p[1]-p[1]);return this.add(p,d/v,act,angle(this.p,p)+(opt.reverse?PI:0),opt)}
 path(P,v,act,opt){for(let p of P)this.go(p,v,act,opt);return this}
 shift(dt){this.start+=dt;this.t+=dt;for(let s of this.list){s.a+=dt;s.b+=dt}return this}
 // Round without changing the two portal endpoints.
 drive(P,speed=15){
  const pt=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u),mix(p[2]||0,q[2]||0,u)]
  for(let i=0;i<P.length;i++){
   const a=this.p,b=P[i],c=P[i+1]
   if(!c){this.go(b,speed,'drive');continue}
   const l=length([a,b]),r=length([b,c]);if(!l||!r)continue
   const e=min(l*.46,r*.46,4.3),u=pt(b,a,e/l),v=pt(b,c,e/r)
   this.go(u,speed,'drive')
   for(let j=1;j<=6;j++){let f=j/6;this.go(pt(pt(u,b,f),pt(b,v,f),f),speed*.69,'drive')}
  }return this
 }
}
function sample(track,t){
 const a=lookup(track.list,t);if(!a)return null
 const [x,z,lift]=lerp(a,t),u=unit((t-a.a)/(a.b-a.a))
 let yaw=a.yaw
 if(a.yawEnd!=null)yaw+=turn(yaw,a.yawEnd)*u
 return {x,z,lift,k:a.k,act:a.act,walk:a.len>.01,bag:a.bag,yaw,u,dist:a.dist+u*a.len,shop:a.shop,via:a.via,inside:a.inside,area:a.area,car:a.car}
}
// Positions are linear on each stored leg. Minimise relative squared distance
// over the common time interval. Circumdisks include both bumpers at every yaw.
function gap(s,r){
 const a=max(s.a,r.a),b=min(s.b,r.b)
 if(s.k!==r.k||b<=a)return Infinity
 let dx=(s.X-s.x)/(s.b-s.a),dz=(s.Z-s.z)/(s.b-s.a),ex=(r.X-r.x)/(r.b-r.a),ez=(r.Z-r.z)/(r.b-r.a)
 let x=s.x+dx*(a-s.a)-r.x-ex*(a-r.a),z=s.z+dz*(a-s.a)-r.z-ez*(a-r.a)
 dx-=ex;dz-=ez
 const t=max(0,min(b-a,-(x*dx+z*dz)/(dx*dx+dz*dz||1)))
 return hypot(x+dx*t,z+dz*t)
}
function conflict(v,w,margin=.09){
 if(v.t<=w.start||w.t<=v.start)return false
 const L=v.list,M=w.list,r=v.radius+w.radius+margin
 let i=0,j=0
 while(i<L.length&&j<M.length){
  const a=L[i],b=M[j]
  if(a.k===b.k&&a.a<b.b&&b.a<a.b&&gap(a,b)<r)return true
  if(a.b<=b.b)i++;else j++
 }return false
}
function create(A,D){
 const rainTrip=globalThis.Weather35?.diary()
 const L35=globalThis.Lift35?.setup(A,D)
 let seed=A.seed>>>0
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pick=a=>a[floor(a.length*rnd())]
 const groups=[],cars=[],people=new Map(),used=new Map(),rides=[],seats=new Map(),retail=Object.keys(A.shops).filter(s=>A.shops[s].kind==='retail'),venues=A.data.roster.filter(s=>s.gate)
 let lastExit=0,tried=0
 const timeValue=x=>{if(typeof x==='string'&&x.includes(':')){const [h,m]=x.split(':').map(Number);x=h*60+m}
  x=Number(x);if(!Number.isFinite(x))throw TypeError('시각');return x<240?x+1440:x}
 const bodies=['guest_01','guest_02','guest_03','guest_04','guest_05','guest_07','guest_09','guest_10']
 const gov=A.data.floors,ev=D.service
 function car(id,model,paint,t,pos,group,bus=false){
  const c=new Track(t,pos);Object.assign(c,{id,group,key:bus?'bus':model.key,type:model.type,paint,radius:bus?6.45:hypot(model.size[0],model.size[2])*.5,length:bus?12:model.size[2]})
  return c
 }
 function buildCar(id,mode,slot,model,paint){
  const c=car('C'+id,model,paint,0,[D.east,77.125],id),[num,x,z]=slot
  c.slot=mode+'/'+num;c.floor=mode
  if(mode==='OUT'){
   c.drive([[338,77.125],[338,48.1,.17],[x-3.6,48.1,.17],[x,48.1,.17]],17)
   c.go([x,z,.17],3,'park',{reverse:true})
  }else{
   c.drive([[232.55,77.125],[232.55,-83.175,.17],[240.5,-83.175,.17],D.portals.in],24)
   c.k='RAMP';c.drive([[347,-83.175,-7],[355,-76,-9]],17)
   c.wait((Number(mode[1])-2)*3.2,'ramp')
   c.go([350.5,-69.5,0],9,'ramp')
   c.k=mode
   if(mode==='B2'){
    c.drive([[340.45,-69.5],[340.45,-46.8],[306.9,-46.8]],13)
    c.wait(4,'valetDrop');c.drive([[299,-47],[299,-69.5],[x,-69.5]],11)
   }else c.drive([[x,-69.5]],13)
   c.go([x,z],3.2,'park',{reverse:true})
  }
  c.park=c.t;c.wait(2.3,'unload')
  return c
 }
 function depart(c,until){
  let k=c.floor,[x,z]=c.p;c.wait(until-c.t,'parked')
  if(k==='B2'){
   c.drive([[x,-69.5],[299,-69.5],[299,-45.9],[306.9,-45.9]],11)
   c.wait(1.2,'valetReady')
  }
  c.pickup=c.t;c.wait(3,'load');c.wait(2.2,'board')

  c.release=c.t
  if(k==='OUT'){
   if(c.rank!=null){
    c.drive([[x,48.1,.17],[374,48.1,.17],[374,59.2,.17],[345+c.rank*6.45,59.2,.17]],10)
    c.wait(1163+c.rank*1.32-c.t,'queue')
    c.drive([[341,59.2,.17],[341,77.125],[D.west,77.125]],14)
   }else c.drive([[x,48.1,.17],[374,48.1,.17],[374,59.2,.17],[341,59.2,.17],[341,77.125],[D.west,77.125]],17)
  }else{
   if(k==='B2')c.drive([[341,-45.9],[341,49],[354,49]],12)
   else c.drive([[x,-69.5],[251.9,-69.5],[251.9,46],[244,46]],14)
   c.k='RAMP';c.wait((Number(k[1])-2)*3.2,'ramp')
   c.go(D.portals.out,14,'ramp')
   c.k='OUT';c.drive([[245.45,73,.17],[245.45,77.125],[D.west,77.125]],16)
  }
 }
 function shuttle(id,mode,t,dir){
  let stop=mode==='bus'?279:311,c=car((dir?'U':'D')+id,D.cars[0],0,t,[D.east,77.125],id,mode==='bus')
  c.public=mode;c.drive([[stop,77.125]],18);c.wait(2.8,dir?'boarding':'alighting');c.drive([[D.west,77.125]],18)
  c.shift(t-c.list[1].a);return c
 }
 function lift(r,key,from,more={}){
  const o=key==='B2'?null:gov[key],P=o?.cabin||[[287.04,-50.12],[286.65,-49.375],[285.25,-49.075]]
  const id=o?.lift||ev,at=r.t
  r.k=key;r.path(from?[...P].reverse():P,2,from?'alight':'liftIn',{via:id,...more})
  r.stops.push({floor:key,id,a:at-.8,b:r.t+.8})
 }
 function transfer(r,to,options={}){
  if(L35)return L35.pass(r,to,options,r.purpose35)
  const key=r.k
  lift(r,key,false,options)
  let p=(to!=='B2'&&gov[to]?.cabin?.at(-1))||[285.25,-49.075]
  r.k='LIFT';r.add(p,3.4+abs((gov[to]?.h||0)-(gov[key]?.h||0))*.035,'lift',0,{via:ev,from:key,to})
  lift(r,to,true,options)
 }
 function visit(r,o,duration,id,forced=null){
  const s=A.shops[o],w=s.windows.find(a=>a[0]<=r.t&&r.t<a[1])
  if(!w||!A.admit(o,r.t).ok)return false
  let route=forced??pick(s.routes)
  if(!route)return false
  const end=min(r.t+max(duration,G.Kitchen33Floors?.[s.floor]?.dwell?.(o,route)||0),w[2]-2.75)
  const food=!!route.seat,shop={shop:o,area:'inside'},v=5.3
  const checkout=length(route.via)/v,back=length(route.out)/v
  r.path(route.in,v,'browse',shop)
  if(r.t>=w[1]||r.t+checkout+back+7>end)return false
  if(food){
   r.wait(2.7,'order',route.angle,shop).path(route.via,3.75,'toTable',shop)
   let seat=s.floor+'@'+route.seat[3],finish=end-back
   if(finish-r.t<3||(seats.get(seat)||[]).some(a=>a.b>r.t&&a.a<finish))return false
   r.chairs.push({seat,a:r.t,b:finish})
   r.wait(finish-r.t,'eat',route.seat[2],shop)
  }else{
   let free=end-back-checkout-r.t-4
   if(s.kind==='retail'&&free>32&&route.in.length>2){
    const path=[route.in.at(-1)]
    for(const p of route.in.slice(0,-1).reverse()){
     if(length([...path,p])>10.5)break
     path.push(p)
    }
    const move=length(path)/3.5
    if(move>.18){
     // Return along the already checked aisle to compare another display.
     const stay=(free-move*2)*.36
     r.wait(stay,'look',route.face,shop).path(path,3.5,'compare',shop)
     r.wait(stay,'inspect',(route.face||0)+PI*.65,shop).path(path.reverse(),3.5,'choose',shop)
     free=end-back-checkout-r.t-4
    }
   }
   r.wait(free,s.kind==='course'||s.kind==='show'?'lesson':'look',route.face,shop)
   r.path(route.via,v,'choose',shop)
   if(s.kind==='retail'&&!['11F','12F','17F'].includes(o)){
    r.wait(2,'pay',route.angle,shop);r.bag=true;r.wait(2,'receive',route.angle,shop)
   }else r.wait(4,'view',route.angle,shop)
  }
  r.path(route.out,v,'toLift',shop)
  r.visits.push(o);return r.t<=w[2]-2.7
 }
 function rejected(r,s){
  if(!s?.gate)return false
  const [x,z,a]=s.gate,walk=s.routes[0].in
  let j=0;for(let i=1;i<walk.length;i++)if(hypot(x-walk[i][0],z-walk[i][1])<hypot(x-walk[j][0],z-walk[j][1]))j=i
  const p=walk.slice(0,max(1,j));p.push([x-sin(a)*1.6,z-cos(a)*1.6])
  const v=A.shop(s.id,r.t+length(p)/6)
  if(!v.open||v.order||r.t+2*length(p)/6+5>v.window[2])return false
  const opt={shop:s.id,area:'foyer'};r.path(p,6,'checkSign',opt).wait(2,'turn',a,{...opt,yawEnd:a+PI}).path(p.slice().reverse(),6,'return',opt)
  r.visits.push(s.id);return true
 }
 function plan(start,mode,first,second=null,opts={}){
  tried++
  if(G.Cars26?.day38&&(mode==='bus'||mode==='taxi'||mode==='OUT'))mode='walk' // 옥외·버스·택시 차는 Street26 이 맡으므로, 그때 차가 없는 여정 손님은 맵 끝에서 걸어옴
  const id=groups.length+1,group='G'+id,bus=mode==='bus'||mode==='taxi',motor=!!D.slots[mode],film=first==='cinema'
  const qty=opts.qty|| (film?1:rnd()<.36?2:1)
  let vehicle,drop,pickup,origin=mode,slot
  const model=opts.hero?D.cars[0]:pick(D.cars)
  const local=[]
  if(motor){
   const free=D.slots[mode].filter(v=>(used.get(mode+'/'+v[0])||0)<start-32)
   if(!free.length)return
   slot=opts.hero?free.find(v=>v[0]==='N-51')||free[0]:pick(free)
   if(opts.rank!=null){slot=free.find(v=>v[0]===['SE-11','SE-8','SE-5'][opts.rank]);if(!slot)return}
   vehicle=buildCar(id,mode,slot,model,opts.hero?0:floor(rnd()*model.choices))
   vehicle.rank=opts.rank
   vehicle.shift(start-(mode==='B2'?vehicle.list.find(s=>s.act==='valetDrop').a:vehicle.park))
   vehicle.park+=vehicle.start;local.push(vehicle)
  }else if(bus){drop=shuttle(id,mode,start,false);local.push(drop)}
  const curb=mode==='bus'?279:311
  const P=motor?mode==='B2'?[306.9,-45.55]:[slot[1]-1.21,slot[2]+.49,mode==='OUT'?.17:0]:bus?[curb,74.94,.29]:[rnd()<.5?218:397,74.25,.29]
  const r=new Track(start,P,motor?mode:'OUT');Object.assign(r,{visits:[],stops:[],chairs:[],mode})
  L35?.begin(r,group,qty)
  if(motor||bus)r.wait(1.65,bus?'stepOff':mode==='B2'?'handKey':'stepOut',0,{car:local[0].id})
  const front=!motor||mode==='OUT',link=[]
  if(front){
   if(mode==='OUT')link.push([P[0],38.9,.29],[335,38.9,.29],[335,35.6,.29],[310,35.6,.29],[310,32,.29])
   else link.push([302.95,74.25,.29],[302.95,48,.29])
   link.push([302.95,33,.29]);if(rainTrip){if(mode==='OUT')link.splice(-2,1);rainTrip.enter(r,id,qty,link)}else r.path(link,5.6)
  }else{
   if(mode==='B2')link.push([305.4,-44.2],[299,-44.2],[288,-45.5])
   else link.push([P[0],-73.4],[287.5,-73.4],[287.5,-59.8],[287.5,-52])
   link.push(D.portals.lobby);r.path(link,5.6)
  }
  if(film){
   const paths=D.cinema[opts.chair||0],end=opts.end,show=opts.show
   if(r.t<540||r.t>show+10)return
   r.k='1F';r.path(paths.in,5.2,'movieIn',{shop:first})
   if(r.t>=end-18)return
   const night=end>=1200
   const exit=night?[...paths.out.slice(0,-4),[302.16,25.2],[303.28,28.84],[303.4,30],[303.4,33,.29]]:paths.out
   r.wait(end-3-length(exit)/5.2-r.t,'film',-half,{shop:first})
   r.path(exit,5.2,'movieExit',{shop:first,via:night?'N1':'D2'})
   if(r.t>end)return
   r.visits.push(first);r.k='OUT'
  }else{
   if(front){r.k='1F';r.path([[303.4,30,.03],...D.entry[0]],5.8,'entry',{area:'transit',via:r.t<630||r.t>=1200?'N1':'D3'})}
   function next(name,dur){
    r.purpose35=name
    const s=A.shops[name]
    if(s.floor!==r.k)transfer(r,s.floor,{area:'transit'})
    if(r.no35)return false
    if(opts.turn)return rejected(r,s)
    return visit(r,name,dur,id,opts.hero?s.routes[name===first?2:0]:null)
   }
   if(!next(first,opts.duration||52+rnd()*48))return
   if(second&&second!==first&&!next(second,opts.more||46+rnd()*24))return
   const dest=front?'1F':mode
   if(r.k!==dest)transfer(r,dest,{area:'transit'})
   if(r.no35)return
   if(front){
    // Keep the vestibule clear before the last door closes, including
    // the link from the lift, the sill and the companion's walking delay.
    const normal=[...D.entry[1]].reverse()
    const clearAt=r.t+length([r.p,...normal,[296.6,30],[296.6,33]])/5.8+.2
    const night=clearAt>=1200
    r.path([...D.entry[night?0:1].slice().reverse(),[night?303.4:296.6,30],[night?303.4:296.6,33,.29]],5.8,'exit',{area:'transit',via:night?'N1':'D2'})
    r.k='OUT'
   }
  }
  if(front&&rainTrip&&!rainTrip.exit(r))return
  if(motor){
   const x=slot[1],z=slot[2],top=mode==='OUT'?.17:0
   r.path([...link].reverse().slice(1),5.6,'returnCar')
   if(mode==='B2'){
    r.go([306.9,-44.5],4,'callValet').wait(1.6,'callValet')
    depart(vehicle,r.t)
    r.wait(vehicle.pickup-r.t,'waitValet')
    r.go([309.85,-45.9],3,'returnCar')
   }else{
    // Load from the left rear corner, clear of the end wall. The
    // adjacent empty bay gives the passenger and driver room to stand.
    const rear=min(2.37,vehicle.length*.49)
    const stop=[x-1.175,z-rear,top],corner=[x-1.28,z+.6,top]
    r.go(corner,3.6,'returnCar').add(stop,(3.35+hypot(1.28,.03))/3.6,'returnCar')
    depart(vehicle,r.t)
   }
   r.wait(max(.2,vehicle.pickup+2.8-r.t),'load',mode==='B2'?-half:1.25,{car:vehicle.id})
   r.bag=false
   if(mode!=='B2')r.add([x-1.28,z+.53,top],(3.32+hypot(1.28,.01))/3.7,'closeTrunk')
   else r.go([306.9,-44.6],4,'closeTrunk')
   r.wait(vehicle.release-r.t,'enterCar',mode==='B2'?PI:half,{car:vehicle.id})
  }else{
   r.path([[299,48,.29],[299,74.33,.29]],5.6,'walkHome')
   if(bus){r.go([curb,74.94,.29],5.3,'toStop');pickup=shuttle(id,mode,r.t,true);local.push(pickup);r.wait(2.15,'stepOn',0,{car:pickup.id})}
   else r.go([P[0]===218?397:218,74.33,.29],5.6,'walkHome')
  }
  if(local.some(v=>v.start<480||cars.some(w=>conflict(v,w))))return
  if(r.list.some(v=>v.k==='1F'&&v.area==='inside'&&v.b>(opts.close?1212:1200)))return
  // Alighting and queuing also have to fit the public floor window.
  for(const v of r.list)if(v.k!=='1F'&&v.k!=='OUT'&&v.k!=='LIFT'&&!/^B[2345]$/.test(v.k)){
   if(!gov[v.k].shops.some(id=>A.shops[id].windows.some(w=>w[0]<=v.a&&v.b<=w[2]+(opts.close?10:0))))return
  }
  const enter=vehicle?.start??drop?.start??r.start,leave=vehicle?.t??pickup?.t??r.t
  if(leave>1580)return
  if(motor)used.set(vehicle.slot,vehicle.t)
  for(let q of r.chairs){if(!seats.has(q.seat))seats.set(q.seat,[]);seats.get(q.seat).push(q)}
  lastExit=max(lastExit,leave)
  const g={id:group,number:id,enter,leave,mode,vehicle,drop,pickup,track:r,members:[],visits:r.visits,slot:vehicle?.slot}
  for(let j=0;j<qty;j++){
   const p={id:id*10+j,group,body:opts.hero?bodies[j?6:1]:pick(bodies),index:j,carId:vehicle?.id||null,wear:id*10+j}
   g.members.push(p);people.set(p.id,{g,p})
  }
  L35?.finish(r)
  rainTrip?.commit(r,g)
  groups.push(g);cars.push(...local);rides.push(...r.stops)
  return g
 }
 // Same first booking on every seed gives the host a reproducible follow target.
 const featured=plan(865,'B3','2F','7F-03',{hero:true,qty:2,duration:155,more:63})||plan(835,'B3','2F','7F-01',{hero:true,qty:2,duration:95,more:60})
 if(!featured)throw Error('첫 여정')
 for(let rank=0;rank<3;rank++){
  for(let t=995+rank*5;t<1044;t+=2){
   if(plan(t,'OUT','3F',null,{qty:1,rank,duration:65}))break
  }
 }
 for(const [j,[show,end]] of A.data.cinema.entries()){
  for(let u=0;u<4;u++)plan((j?show-37:525)+u*2.55,'walk','cinema',null,{show,end,chair:u})
 }
 // Include a rejected walk-up and late seatings on both dining floors.
 for(const [t,f] of [[1157,'7F-01'],[1192,'7F-02'],[1253,'7F-39'],[1339,'16B']]){
  for(let i=0;i<40;i+=2)if(plan(t+i,'walk',f,null,{turn:true,qty:1}))break
 }
 for(const [t,id,mode,duration] of [[565,'course','walk',63],[806,'show','walk',66],[1046,'show','walk',71],[1091,'course','walk',89],[1155,'16B','walk',86],[1260,'16B','walk',117],[1352,'16B','walk',67],[1150,'7F-34','walk',98],[1191,'7F-35','walk',67]])plan(t,mode,id,null,{duration})
 for(const [a,b,n] of D.peak){
  for(let j=0;j<n;j++){
   const t=a+(j+.1+.78*rnd())*(b-a)/n
   const m=t+39
   if(m<600)continue
   const mode=pick(D.modes),food=venues.filter(s=>A.admit(s.id,m).ok&&A.shop(s.id,m).window[2]-m>28)
   let f,other
   if(m<630)f='course'
   else if(m<1170&&rnd()<(m>685&&m<799?.42:.76)){
    f=pick(retail)
    if(m<1090&&rnd()<.53){const more=venues.filter(s=>A.admit(s.id,m+90).ok);other=more.length&&rnd()<.68?pick(more).id:pick(retail)}
   }else f=food.length?pick(food).id:m<1170?'B1':null
   if(!f)continue
   const dur=t>1010&&t<1107&&f!=='16B'&&retail.includes(f)?max(36,1160-m+18*rnd()):undefined
   if(plan(t,mode,f,other,{duration:dur}))continue
   if(plan(t+1.4,mode,f,null,{duration:47+rnd()*24}))continue
   if(plan(t+2.8,'walk',f,null,{duration:56}))continue
   if(m<1152)plan(t,'walk',pick(retail),null,{duration:52})
  }
 }
 // 문 닫는 때 돌아가는 손님(광수 12/27 "일정 시간이 되면 사람들이 나가는 거, 귀가하는 것까지 다"): 19:48~20:12 에 문을 나서 걸어서·버스로·차로 집에 감
 let homeward=0
 for(let i=0;i<150&&homeward<64;i++){
  const t=1112+34*rnd(),mode=['walk','walk','bus','walk','B3','B4','OUT','B2'][i%8]
  if(plan(t,mode,pick(retail),null,{close:true,qty:rnd()<.45?2:rnd()<.3?3:1,duration:max(18,1172+24*rnd()-t-16)}))homeward++
 }
 function follow(id,x=A.minute){
  const pair=people.get(Number(id));if(!pair)return null
  const {g,p}=pair,t=timeValue(x)
  if(t<g.enter||t>=g.leave)return null
  const v=t<g.track.start?g.vehicle||g.drop:t>=g.track.t?g.vehicle||g.pickup:null
  let q=sample(v||g.track,t)
  if(!q)return null
  if(v){q.car=v.id;q.inside=true;q.act='ride';q.bag=!!g.pickup&&g.track.bag}
  if(!v&&p.index){
   const other=sample(g.track,max(g.track.start,t-.17))
   if(q.act==='stepOut'||q.act==='enterCar'){q.z-=1.085}
   else if(q.act==='load'&&g.mode!=='B2'){q.x-=.53;q.z+=.57}
   else if(other&&other.k===q.k&&other.walk&&q.walk){q.x=other.x;q.z=other.z}
   else{q.x+=.67*cos(q.yaw);q.z-=.67*sin(q.yaw)}
   for(const s of g.track.list)if(s.nextSeat&&t>s.a-.64&&t<s.b+.64){
    const u=unit(min((t-s.a+.64)/.64,(s.b+.64-t)/.64)),[x,z,y]=s.nextSeat
    q.x=mix(q.x,x,u);q.z=mix(q.z,z,u);q.yaw+=turn(q.yaw,y)*u
   }
   q.bag=false
  }
  if(!v&&(q.act==='stepOut'||q.act==='enterCar')&&g.vehicle){
   const exit=q.act==='stepOut',u=exit?q.u:1-q.u,delta=unit((u-.18)/.66)
   const hu=delta*delta*(3-2*delta),c=sample(g.vehicle,t)
   q.x=mix(c.x-.465,q.x,hu);q.z-=.408*(1-unit((u-.83)/.17))
   q.sitting=1-hu;q.yaw=exit?-half*(1-hu):half*hu
  }
  if(!v&&q.act==='pay'&&p.index)q.act='waitForParty'
  if(!v&&lanes42.has(p))for(const r of lanes42.get(p)){
   if(t<r.start||t>=r.end||q.k!==r.k)continue
   const into=t<r.arrive,out=t>=r.leave
   if(into||out){
    let a=r.pos,b=r.to,u=(t-r.leave)/(r.end-r.leave)
    if(into){
     const d=r.dist.at(-1)*(t-r.start)/(r.arrive-r.start)
     let i=1
     while(i<r.dist.length-1&&r.dist[i]<d)i++
     a=r.path[i-1];b=r.path[i];u=(d-r.dist[i-1])/(r.dist[i]-r.dist[i-1]||1)
    }
    q.x=mix(a[0],b[0],u);q.z=mix(a[1],b[1],u);q.yaw=angle(a,b)
   }else [q.x,q.z]=r.pos
   break
  }
  const actor={...q,...p,floor:q.k,mode:g.mode,slot:g.slot,party:g.members.map(m=>m.id),minute:t}
  G.Audit38?.member(g,p,actor)
  return G.supply33?.kitchens33?.[q.k]?.trace?.(actor)||actor
 }
 function carAt(c,x=A.minute){
  if(typeof c==='string')c=cars.find(v=>v.id===c)
  if(!c)return null
  const t=timeValue(x),q=sample(c,t);if(!q)return null
  const door=['unload','board','valetDrop','alighting','boarding'].includes(q.act)?unit(min(q.u,1-q.u)*5):0
  return {...q,id:c.id,key:c.key,paint:c.paint,type:c.type,group:c.group,slot:c.slot,door,trunk:q.act==='load'?unit(min(q.u,1-q.u)*5):0,parked:q.act==='parked'||q.act==='unload'||c.floor!=='B2'&&['load','board'].includes(q.act)}
 }
 function ledger(x=A.minute){
  const t=timeValue(x),v={minute:t,in:0,inside:0,out:0,vehicles:{in:0,inside:0,out:0,parked:0},floors:{},shops:{},carOccupants:0,byLot:{},onSiteGuests:0}
  for(let g of groups){
   if(t<g.enter)continue
   v.in+=g.members.length
   if(t>=g.leave){v.out+=g.members.length;continue}
   const n=g.members.length,r=g.track,car=t<r.start?g.vehicle||g.drop:t>=r.t?g.vehicle||g.pickup:null
   const p=lookup((car||r).list,t)
   if(!p)continue
   v.inside+=n;v.floors[p.k]=(v.floors[p.k]||0)+n
   if(car)v.carOccupants+=n
   if(p.area==='inside'||p.shop==='cinema'){v.shops[p.shop]=(v.shops[p.shop]||0)+n;v.onSiteGuests+=n}
  }
  let h=v.vehicles
  for(const c of cars){
   if(t<c.start)continue
   h.in++;if(t>=c.t){h.out++;continue}
   const q=lookup(c.list,t);if(!q)continue
   h.inside++
   if(q.act==='parked'||q.act==='unload'||c.floor!=='B2'&&['load','board'].includes(q.act)){h.parked++;v.byLot[q.k]=(v.byLot[q.k]||0)+1}
  }
  return v
 }
 function liftAt(k,id,t){
  if(L35)return L35.door(k,id,t)
  if(id!==ev)return null
  let v=0
  for(const s of rides)if(s.id===id&&s.floor===k&&t>=s.a&&t<=s.b)v=max(v,unit(min(t-s.a,s.b-t)*2))
  return v>0?{open:v}:null
 }
 for(const c of cars)for(let i=0;i<c.list.length;i++){
   const r=c.list[i],v=c.list[i+1];if(v&&r.len>.01&&v.len>.01&&r.k===v.k)r.yawEnd=v.yaw
  }
 const cells=new Map()
 for(const g of groups)for(let j=floor(g.enter/10);j<=floor(g.leave/10);j++){if(!cells.has(j))cells.set(j,[]);cells.get(j).push(g)}
 // Reserve a real second chair before publishing a party. When no pair
 // is available the booking belongs to a solo visitor from the map edge.
 for(const g of groups)if(g.members.length>1){
  const holds=[]
  for(const s of g.track.list)if(s.act==='eat'){
   const pts=A.shops[s.shop].pairs||A.shops[s.shop].routes.map(v=>v.seat)
   const dist=p=>hypot(p[0]-s.x,p[1]-s.z)
   const candidates=pts.filter(p=>p&&dist(p)>.5&&dist(p)<2.25).sort((p,q)=>dist(p)-dist(q))
   const seat=candidates.find(p=>!(seats.get(s.k+'@'+p[3])||[]).some(a=>a.b>s.a&&a.a<s.b))
   if(!seat){people.delete(g.members.pop().id);break}
   holds.push([s,seat])
  }
  if(g.members.length>1)for(const [s,seat] of holds){
   s.nextSeat=seat
   const id=s.k+'@'+seat[3];if(!seats.has(id))seats.set(id,[]);seats.get(id).push(s)
  }
 }
 // Trigger the optical sensors along the measured route, ahead of the
 // leading foot. 1.42 game minutes give the 0.5 s door motor time to slide.
 function sensors(k,x=A.minute){
  if(!k||k==='OUT'||k==='LIFT')return []
  const t=timeValue(x),a=t-.28,b=t+1.44,o=[],h=gov[k]?.h||0
  const groupsHere=new Set([...(cells.get(floor(a/10))||[]),...(cells.get(floor(b/10))||[])])
  for(const g of groupsHere){
   const r=g.track
   if(r.t<=a||r.start>b)continue
   const first=lookup(r.list,max(r.start,a))
   if(!first)continue
   const put=p=>o.push({x:p[0]-260,y:18-p[1],h,agent:g.number})
   for(let n=first.n;n<r.list.length;n++){
    const s=r.list[n];if(s.a>b)break
    if(s.k!==k)continue
    const l=max(a,s.a),e=min(b,s.b)
    put(lerp(s,l))
    if(s.len>.01)for(let q=l+.21;q<e+.21;q+=.21)put(lerp(s,min(q,e)))
   }
  }
  return o
 }
 for(const g of groups)g.track.list.forEach((s,i)=>s.n=i)
 // 대기 위치는 탑승 순번과 다르다. 같은 문에 다음 회차가 먼저 줄을 설 수도 있다.
 // 일행까지 한 명씩 예약한다. 승차 시각·문턱·차내 경로는 기존 배차 그대로다.
 const lanes42=new Map()
 if(L35){
  const waits=[],occupied=[]
  for(const g of groups)for(const s of g.track.list){
   if(s.act!=='liftQueue'||!['12F','13F','16F'].includes(s.k))continue
   const face=G.Lift35.survey.items[s.via]?.faces[s.k],cross=g.track.list[s.n+1]
   if(face&&cross?.act==='liftIn')waits.push({g,s,face,cross})
  }
  waits.sort((a,b)=>a.s.a-b.s.a)
  for(const {g,s,face:[x,z,sign],cross} of waits){
   const side=s.z<z?-1:1,slots=[]
   // 12층 양 끝 승강기에는 돌출 벽이 있어 뒤쪽에서만 두 번째 줄을 연다.
   const edge=/^[WE]2\./.test(s.via)
   for(const d of edge?[.85,1.53,2.21,2.89]:[.85,1.53]){
    for(const u of [.79,1.47])for(const dir of [side,-side]){
     if(edge&&dir>0&&(d<2.2||u>1))continue
     slots.push([x+sign*d,z+dir*u])
    }
   }
   for(const p of g.members){
    const pos=slots.find(([X,Z])=>occupied.every(o=>o.k!==s.k||o.until<=s.a||hypot(o.x-X,o.z-Z)>=.62))
    if(!pos)continue
    // 이 층의 표시장·벽체 모서리를 돌아간다. 접근 구간 안에서만 경로를 나눈다.
    const west=s.via.startsWith('W2.'),east=s.via.startsWith('B.')
    const turns=edge?(west?[[277.48,-30.48],[276.95,-30.21],[271.02,-30.21],[271.02,-28.52],[272.28,-27.33]]:
                           [[322.28,-30.48],[322.9,-30.21],[326.26,-30.21],[326.55,-27.02]]):
      east?(s.k==='13F'?[[308.38,-45],[311.24,-45],[311.92,-47.04],[311.92,-48.5]]:
                         [[311.92,-47.04],[311.92,-48.5]]):[]
    const start=edge?g.track.list[s.n-1].a-.69:s.a-(east?(s.k==='13F'?1.78:.69):.48)
    const end=min(cross.b+(p.index?.17:0),g.track.list[s.n+2].b-.001)
    const a=follow(p.id,start),b=follow(p.id,end)
    if(a?.k!==s.k||b?.k!==s.k)continue
    occupied.push({k:s.k,x:pos[0],z:pos[1],until:s.b+.12})
    if(!lanes42.has(p))lanes42.set(p,[])
    if(s.k==='16F'&&s.via==='A.고객 EV 1'&&a.x>288.28&&a.z>-47.7)turns.push([288.08,-47.5])
    const path=[[a.x,a.z],...turns,pos],dist=[0]
    for(let i=1;i<path.length;i++)dist[i]=dist[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
    lanes42.get(p).push({k:s.k,start,end,arrive:s.a,leave:s.b,path,dist,pos,to:[b.x,b.z]})
   }
  }
 }
 const api={rainTrip,groups,cars,rides,people,sensors,featured:featured.members[0].id,lastExit,follow,carAt,ledger,liftAt,tried,
  history(id){const a=people.get(Number(id));if(!a)return null
   const {g,p}=a;return {...p,enter:g.enter,leave:g.leave,party:g.members.map(m=>m.id),mode:g.mode,slot:g.slot,visits:g.visits,steps:g.track.list,vehicle:g.vehicle?.list,drop:g.drop?.list,pickup:g.pickup?.list}},
  visible(k,t=A.minute){t=timeValue(t);const out=[];for(const g of cells.get(floor(t/10))||[])for(const p of g.members){const q=follow(p.id,t);if(q&&!q.inside&&q.k===k)out.push(q)}return out}}
 return api
}
const API={create,conflict,gap,sample}
if(typeof module==='object'&&module.exports)module.exports=API
if(G.document&&new URLSearchParams(location.search).get('people')==='1')G.Journey33=API
})(globalThis)
