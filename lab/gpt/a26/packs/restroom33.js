/* AN'S · 화장실 33 / classic script r147. 위치 단위 m. 방과 문에는 바깥 방향 법선.
   같은 사람의 예약과 방문 이전 일을 보존한다. 층을 떠나면 dispose한다. */
;(function(G){
'use strict'
const {min,max,abs,sin,cos,atan2,hypot,PI}=Math,cap=x=>min(1,max(0,x)),ease=x=>(x=cap(x),x*x*(3-2*x))
const at=([x,z,n,m],d=0,s=0)=>[x+d*n+s*m,z+d*m-s*n],dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])
const P=a=>[a.x,a.y],angle=(p,q)=>atan2(q[0]-p[0],q[1]-p[1]),aim=p=>atan2(-p[2],-p[3])
const limited=(a,b,s)=>a+max(-s,min(s,atan2(sin(b-a),cos(b-a))))
const regular=r=>r.type==='M'||r.type==='F',keyed=(r,k,i)=>r.id+'/'+k+i
const data=new Map(),cache=new Map(),bases=typeof document==='undefined'?'':new URL('restroom33/',document.currentScript?.src||new URL('packs/restroom33.js',document.baseURI)).href
async function load(key,url){
 if(!/^(B[1-5]|[1-9]F|1[0-7]F)$/.test(key))throw Error('층 '+key)
 if(data.has(key))return data.get(key)
 if(!cache.has(key))cache.set(key,(async()=>{
  const resp=await fetch(url||bases+key+'.json?v=33.18')
  if(!resp.ok)throw Error('화장실 '+key+' '+resp.status)
  const d=await resp.json();if(d.schema!==33||d.floor!==key)throw Error('화장실 층 자료 '+key)
  data.set(key,d);return d
 })().finally(()=>cache.delete(key)))
 return cache.get(key)
}
const doorList=new Map()
function register(d){
 if(d&&Math.abs(d.h-26)<.25&&d.portal195)doorList.set(d.id,d)
 return d
}
function gate33(r){
 if(r.floor==='6F')for(const d of doorList.values())if(hypot(d.x+260-r.entry[0],18-d.y-r.entry[1])<.18)return d
 let C=G.B5?.C,b=[G.Unit21,C?.unit21,C,C?.['unit'+parseInt(r.floor)],G.B5]
 for(let u of b)for(let d of [...(Array.isArray(u?.doors)?u.doors:[]),...(u?.autoWC193||[])]){
  if(typeof d.setOpen==='function'&&hypot(d.x+260-r.entry[0],18-d.y-r.entry[1])<.14)return d
 }
}
function create(spec,opt={}){
 if(!spec||spec.schema!==33)throw Error('화장실 자료를 먼저 읽어 주세요')
 const f=opt.frame,nav=f?.nav,all=opt.active||[],rooms=spec.rooms.map(r=>({...r,floor:spec.floor,queue:[],pending:new Set(),owners:new Map(),lane:null,clean:null,used:0,parts:[]})),jobs=new Set(),doors=new Map(),counter={},events=[]
 let clock=0,next=3,s=opt.seed??3307,busy=false,disposed=false
 const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 const count=k=>counter[k]=(counter[k]||0)+1
 const sex=a=>a.sex33||a.sex||({guest_26:'F',guest_27:'M'})[a.work6]||opt.bodies?.[a.face6]||(a.stature<.947?'F':'M')
 const emit=(j,phase)=>{j.phase=phase;j.t0=clock;count(phase)
  const e={t:+clock.toFixed(3),id:j.a.id,floor:spec.floor,room:j.r.id,phase,x:+j.a.x.toFixed(3),z:+j.a.y.toFixed(3)}
  events.push(e);if(events.length>320)events.shift();opt.onEvent?.(e,j)}
 function door(r,i,p,mode){
  const id=keyed(r,'door',i)
  if(doors.has(id))return doors.get(id)
  const main=i===-1,d={id,r,i,p,mode,main,v:mode==='open'?1:0,locked:false,refs:new Set()}
  doors.set(id,d);return d
 }
 // These corridors cross the public nav boundary. The original nav index is finite.
 // A reservation lives from the first approach until the last child clears the door.
 const access=new Map()
 function doorLink(r,p){
  const id=p.join(',')
  if(!access.has(id))access.set(id,{p,id,open:0,refs:new Set(),native:null})
  const v=access.get(id)
  if(!v.native)v.native=opt.bindLink?.(r,p)||gate33({...r,entry:p})
  return v
 }
 function releaseLink(v,j){
  v.refs.delete(j)
  if(!v.refs.size&&v.native)v.native.rrHold33=null
 }
 function links(j){
  if(!j.links)return true
  let ok=true
  for(const v of j.links){
   const d=min(...[j.a,...j.kids].map(b=>dist(P(b),v.p)))
   if(j.off&&d<1.65)v.refs.add(j)
   else if(!j.off||d>1.96)releaseLink(v,j)
   if(v.refs.has(j)&&d<.87&&(v.open<.999||(v.native?.open??1)<.98))ok=false
  }
  return ok
 }
 function doorsStep(dt){
  for(const v of access.values()){
   if(v.open<=0&&!v.refs.size)continue
   const next=cap(v.open+dt*(v.refs.size?2.5:-1.8))
   if(v.native){
    v.native.rrHold33=v.refs.size?next:null
    if(v.refs.size||!v.native.portal195)v.native.setOpen(next)
   }
   v.open=next
   opt.linkState?.(v.id,next)
  }
 }
 function* connector(j,back){
  const path=j.r.connector.nodes
  if(!back){
   emit(j,'linkStart')
   while(!seek(j.a,path[0],j.dt))yield
   for(const b of [j.a,...j.kids])nav?.remove(b)
   j.off=true
  }
  emit(j,back?'linkBack':'linkWalk')
  const Q=back?path.slice().reverse():path.slice(1)
  for(const target of Q){
   while(!links(j)||!move(j.a,target,j.dt,j.a.speed))yield
  }
  if(back){
   j.off=false;links(j)
   if(nav)nav.insert(j.a)
  }
 }
 for(let r of rooms){
  const head=r.booths?r.booths[0]:r.entry
  r.gate=door(r,-1,head,r.type==='nurse'&&r.door==='open'?'curtain':r.door)
  r.parts=r.stalls.map((p,i)=>door(r,i,p,'swing'))
  r.ok=!r.overlap&&(r.approach==='nav'||!!r.connector||!!opt.canUse?.(r))
  if(r.ok&&nav&&!opt.route&&nav.nearest(...(r.connector?.nodes[0]||r.line[0]),.64)<0)r.ok=false
 }
 const draw=opt.scene&&opt.T?visuals(opt.T,opt.scene,spec,rooms,doors,opt):null
 function set(d,v){
  if(d.mode==='open')return
  if(d.locked&&v>0)return
  d.v=cap(v)
  if(d.main&&!d.native&&!opt.parking)d.native=opt.bindDoor?.(d.r)||gate33(d.r)
  if(d.native){d.native.occupied=d.locked;d.native.rrHold33=d.locked||d.refs.size>0?d.v:null;d.native.setOpen(d.v)}
  opt.setDoor?.(d,d.v,d.locked)
 }
 function lock(d,b){d.locked=b;if(d.native)d.native.occupied=b;set(d,d.v)}
 function passable(d){return d.mode==='open'||!d.locked&&d.v>=.995&&(!d.native||d.native.open==null||d.native.open>=.98)&&opt.clearDoor?.(d)!==false}
 function eligible(a){
  return a&&a.f===f&&!a.wc33&&!a.ride6&&!a.cart7&&!a.hands7&&!a.touch7&&!a.reach6&&!a.row7&&!a.sale7&&!a.tray&&!a.slide7&&(!a.play6||a.fam6&&a.play6.name==='holdHands')&&!a.meal6&&!a.pair&&!a.party&&!a.act7&&!a.order&&!a.lock7&&!a.mach7&&!a.basket7&&!a.hand7&&!a.park7&&!a.kid6&&a.chair<0&&
   (!a.goal||a.fam6||a.party29)&&(!a.state||['view','look','idle','famWalk','famRest','partyWalk','partyRest','break','break33','patrol','ready','rest'].includes(a.state)||!!a.party29)
 }
 function insideZone(r,a){
  const b=r.localZone
  return b&&a.x>=b[0]&&a.y>=b[1]&&a.x<=b[2]&&a.y<=b[3]
 }
 const save=['a','state','goal','pose','due','since','speed','blocked','frozen','target','field','via','best','tryAt','depart','record','chair','exitChair','blend','reach6','hands7','lift6','look29','intent29','still7','route7','pram6','master']
 function reserve(a,j,role){
  const snap=Object.fromEntries(save.map(k=>[k,a[k]]))
  let o=a.wc33={role,j,snap,begin:clock,home:P(a),path:null,hide:false,leg:'rest',yaw:a.a}
  a.state='wc33';a.goal=a.field=a.via=a.target=null;a.due=Infinity;a.pose=10;a.chair=a.exitChair=-1;a.blend=1;a.reach6=null
  a.speed=role==='child'?1.66:j.kids.length?1.52:j.wheel?.9:max(.9,min(1.43,a.speed||1.2))
  if(role==='child')a.master=j.a
  j.members.push(a);return o
 }
 function restore(j){
  for(const a of j.members){
   let o=a.wc33
   if(!o)continue
   const dt=clock-o.begin,angle=a.a
   Object.assign(a,o.snap)
   if(Number.isFinite(a.due))a.due+=dt
   if(Number.isFinite(a.since))a.since+=dt
   a.a=angle;a.field=a.via=null;a.best=Infinity;a.tryAt=a.frozen=a.blocked=0
   a.wc33=null;a.wcAfter33=clock+135+rand()*200;a.wcNeed33=0
   if(a.pram6?.head)nav?.insert(a.pram6.head)
   if(a.fam6&&a.fam6.lead===a){a.fam6.trail=[P(a)];a.fam6.hold=0}
   if(a.party29&&a.party29.wc33===j){a.party29.waiting=0;delete a.party29.wc33}
  }
  j.r.pending.delete(j)
  j.r.queue=j.r.queue.filter(q=>q!==j)
  for(const [k,v] of j.r.owners)if(v===j)j.r.owners.delete(k)
  if(j.r.lane===j)j.r.lane=null
  if(j.r.clean===j)j.r.clean=null
  j.r.gate.refs.delete(j)
  for(const v of j.links||[])releaseLink(v,j)
  opt.resume?.(j);jobs.delete(j)
 }
 function notify(a,event){if(!a)return
  if(event==='drink'||event==='meal'){a.wcNeed33=(event==='drink'?2.7:2.1);a.wcExpiry33=clock+120}
  if(event==='break')a.break33=clock+80
  if(event==='clean')a.clean33=true
 }
 function request(a,o={}){
  if(!a||a.wc33||a.kid6||a.age29<18||a.party29?.child===a||a.ride6||a.f&&a.f!==f||a.hands7||a.touch7||a.sale7||a.tray||a.meal6||a.cart7||a.row7||a.reach6)return false
  const kids=[...new Set([...(o.kids||[]),...(a.fam6?.kids||[]),...(a.party29?.child?[a.party29.child]:[])])],party=a.party29?.list||[],wheel=o.wheel??!!(a.wheelchair||a.wheel33||a.wheel29),clean=!!o.clean
  if(kids.length&&kids.some(b=>!b||b===a||b.wc33||b.f!==a.f||dist(P(a),P(b))>2.25))return false
  const staff=!!(o.staff??(a.role&&a.role!=='guest')),nurse=!!o.nurse,change=!!o.change
  if((nurse||change)&&!kids.length&&!o.baby&&!a.pram6&&!a.fam6?.plan?.belt&&!staff)return false
  if(!clean&&staff&&!o.break&&!(a.break33>=clock)&&!['break','break33','rest'].includes(a.state))return false
  let list=rooms.filter(r=>(r.ok||insideZone(r,a))&&(!o.room||o.room===r.id)&&!r.clean&&r.pending.size<r.line.length-1&&(clean?regular(r)&&!r.pending.size&&!r.queue.length&&!r.lane&&!r.owners.size:
    (!r.staff||staff)&&(staff||!r.staff)&&(nurse?r.type==='nurse':wheel?r.accessible:kids.length||change?r.type==='family':r.type===(o.sex||sex(a)))))
  if(staff&&!clean&&list.some(r=>r.staff))list=list.filter(r=>r.staff)
  if(!list.length)return false
  list.sort((l,r)=>dist(P(a),l.entry)-dist(P(a),r.entry))
  const r=list[0]
  if(staff&&!clean&&!r.staff&&!o.allowShared&&!opt.staffShared)return false
  if(nav&&!opt.route&&!insideZone(r,a)&&nav.nearest(a.x,a.y,.75)<0)return false
  let waiting=o.waiter||party.find(b=>b!==a&&!b.kid6&&!kids.includes(b)&&sex(b)==='M')||party.find(b=>b!==a&&!b.kid6&&!kids.includes(b))
  const extra=[...new Set([...party,...(o.group||[]),waiting].filter(b=>b&&b!==a&&!kids.includes(b)))]
  if(extra.some(b=>b.wc33||b.f!==a.f||b.ride6||b.kid6||b.meal6||b.reach6||b.hands7||b.chair>=0)||waiting&&dist(P(a),P(waiting))>4)return false
  let long=!!(o.long??(rand()<(a.wcNeed33===2.1?.52:.245))),minutes=long?4+4*rand():1+rand()
  if(insideZone(r,a)&&extra.some(b=>!insideZone(r,b)))return false
  const j={local:!!insideZone(r,a),dt:.125,a,kids,waiter:waiting,extra,r,wheel,staff,clean,nurse,change,members:[],long,minutes,ask:o.ask??rand()<.18,phone:o.phone??rand()<.5,
   duration:o.duration??(nurse?28:change?18:minutes*4.5),urinal:!long&&r.type==='M'&&!clean&&(o.urinal??rand()<.8),
   started:clock,phase:'',pram:o.pram||a.pram6,gate:r.gate,sticky:false,errors:[],left:false}
  const group=[a,...kids,...extra];if(new Set(group).size!==group.length)return false
  if(r.connector&&!j.local){
   j.links=r.connector.gates.map(p=>doorLink(r,p))
   if(opt.scene&&j.links.some(v=>!v.native)){count('missingLink');return false}
  }
  if(opt.pause?.(j)===false)return false
  if(a.party29)a.party29.wc33=j
  reserve(a,j,'guest')
  for(const b of kids)reserve(b,j,'child')
  for(const b of extra)reserve(b,j,b===waiting?'waiter':'companion')
  if(j.pram){if(a.pram6?.head)nav?.remove(a.pram6.head);j.pram33={p:at([...P(a),sin(a.a),cos(a.a)],.75),a:a.a,park:false};opt.pram?.(j,'take')}
  r.pending.add(j)
  if(clean)r.clean=j
  jobs.add(j);j.it=visit(j)
  return true
 }
 function face(a,yaw,dt){a.a=limited(a.a,yaw,dt*4.2)}
 function move(a,p,dt,speed=a.speed,inside=true){
  if(hypot(a.x-a.px,a.y-a.py)>.0001)return false
  let d=dist(P(a),p)
  if(d<.001){a.goal=null;return true}
  const t=min(1,dt*speed/d),x=a.x+(p[0]-a.x)*t,z=a.y+(p[1]-a.y)*t
  if(!inside&&nav&&nav.near(x,z,a,.48)&&!a.wc33.j.members.includes(nav.near(x,z,a,.48)))return false
  face(a,angle(P(a),p),dt);a.goal=[p[0],p[1],a.a,-1];a.x=x;a.y=z
  if(nav&&!a.wc33.j.local&&!a.wc33.j.off)nav.insert(a)
  if(t===1){a.goal=null;return true}
  return false
 }
 function seek(a,p,dt){
  if(hypot(a.x-a.px,a.y-a.py)>.0001)return false
  if(a.wc33.j.local||a.wc33.j.off&&a===a.wc33.j.a)return move(a,p,dt,a.speed,true)
  if(opt.route)return opt.route(a,p,dt)
  if(!nav)return move(a,p,dt,a.speed,false)
  if(dist(P(a),p)<.015){a.goal=null;return true}
  let o=a.wc33
  if(o.dest!==p||!a.goal){
   const node=nav.nearest(p[0],p[1],.85)
   if(node<0)return false
   o.dest=p;a.goal=[p[0],p[1],angle(P(a),p),-1];a.goal.node=node;a.via=a.field=null;a.blocked=a.frozen=a.tryAt=0;a.best=Infinity
  }
  if(f.route.move(a)){a.goal=null;return true}
  return false
 }
 function* wait(j,name,duration,yaw=null,apply=null){
  emit(j,name);const start=clock
  for(;;){const t=duration?cap((clock-start)/duration):1
   j.u=t;if(yaw!=null)face(j.a,yaw,j.dt);if(apply)apply(t)
   if(t>=1)break
   yield
  }
 }
 function* follow(j,pts,name='inside',actor=j.a){
  emit(j,name);for(const p of pts){while(!move(actor,p,j.dt,min(actor.speed,1.13)))yield;yield}
 }
 function* across(j,d,pts,name){
  if(!passable(d)){count('blockedCrossing');while(!passable(d)){set(d,1);yield}}
  j.cross=d
  for(let a of [j.a,...j.kids])a.wc33.cross=d
  yield* follow(j,pts,name)
  for(let a of [j.a,...j.kids])a.wc33.cross=null
  j.cross=null
 }
 function* swing(j,d,v,name){
  if(d.mode==='open')return
  if(v&&d.locked&&!j.a.wc33.hide){count('lockedWait');while(d.locked)yield}
  const from=d.v;if(v)lock(d,false)
  if(abs(from-v)<.001){set(d,v);return}
  yield* wait(j,name,d.mode==='swing'?.72:.85,null,u=>set(d,from+(v-from)*ease(u)))
  if(v)while(!passable(d)){set(d,1);yield}
 }
 function* lane(j){while(j.r.lane&&j.r.lane!==j)yield;j.r.lane=j}
 function hide(j,v){for(const a of [j.a,...j.kids])a.wc33.hide=v}
 function available(j){
  const r=j.r
  if(!regular(r))return r.owners.size?null:['private',0]
  if(j.urinal){
   for(let i=0;i<r.urinals.length;i++){
    const p=r.urinals[i];if(p[4]||!r.paths.urinals[i])continue
    if(r.urinals.some((q,k)=>r.owners.has('urinals'+k)&&dist(p,q)<1.31))continue
    return ['urinals',i]
   }
  }
  let i=r.stalls.findIndex((p,i)=>!r.owners.has('stalls'+i)&&r.paths.stalls[i])
  return i<0?null:['stalls',i]
 }
 function* line(j){
  const {a,r}=j
  r.queue.push(j);emit(j,'queue')
  let arrived=0
  for(;;){
   let i=r.queue.indexOf(j),p=r.line[i]
   if(seek(a,p,j.dt)){
    face(a,aim(r.entry),j.dt)
    if(!arrived)arrived=clock
    const choice=available(j)
    if(i===0&&choice&&!r.lane&&clock-arrived>(r.type==='F'?1.55:.52)){
     r.queue.shift();r.lane=j;[j.kind,j.idx]=choice
     r.owners.set(j.kind+j.idx,j);return
    }
   }
   yield
  }
 }
 function* outside(j){
  const {r,a}=j
  if(j.members.length>1||j.ask){
   a.pose=15;const peer=j.waiter||j.kids[0]||j.extra[0]
   yield* wait(j,'tell',1.55,peer?angle(P(a),P(peer)):a.a);a.pose=10
  }
  if(j.ask){a.pose=15;let guide=all.find(b=>b.role==='guide'&&b.f===a.f&&dist(P(a),P(b))<3)
   yield* wait(j,'ask',1.6,angle(P(a),guide?P(guide):r.entry));a.pose=10}
  emit(j,j.kids.length?'hurry':'walk')
  if(j.links)yield* connector(j,false)
  const dest=r.line[min(r.line.length-1,1+r.queue.length)]
  while(!seek(a,dest,j.dt))yield
  if(j.pram){
   j.pram33.park=true;opt.pram?.(j,'park')
   yield* wait(j,'park',1.1,aim(r.entry))
  }
 }
 function* entry(j){
  const g=j.gate,r=j.r,e=r.entry
  if(g.mode==='push'||g.mode==='card')yield* wait(j,'push',.65,aim(e))
  g.refs.add(j)
  if(g.mode!=='curtain'||!r.booths)yield* swing(j,g,1,'openEntry')
  if(!r.booths)yield* across(j,g,[e.slice(0,2),at(e,-.42)],'enter')
  else{
   yield* follow(j,[e.slice(0,2),at(e,-1.88),[331.83,-19.45],[332.69,-22.5],at(g.p,.55)],'enterLobby')
   yield* swing(j,g,1,'openEntry');yield* across(j,g,[at(g.p),at(g.p,-.42)],'enter')
  }
  if(regular(r)){g.refs.delete(j);if(!g.refs.size)yield* swing(j,g,0,'shutEntry')}
 }
 function* exit(j){
  const r=j.r,g=j.gate,e=r.entry
  yield* lane(j);g.refs.add(j);yield* swing(j,g,1,'openExit')
  if(r.booths){
   yield* across(j,g,[at(g.p),at(g.p,.58)],'exitBooth');yield* swing(j,g,0,'shutExit')
   yield* follow(j,[[332.69,-22.5],[331.83,-19.45],at(e,-1.88),at(e),r.line[0]],'exit')
  }else yield* across(j,g,[at(e),at(e,.53,-.29)],'exit')
  g.refs.delete(j);if(!g.refs.size)yield* swing(j,g,0,'shutExit')
  if(j.kids.length){j.trace=[P(j.a)];for(let k of j.kids)k.wc33.placed=false}
  r.lane=null
 }
 function* booth(j){
  const {a,r,idx:i}=j,isU=j.kind==='urinals',path=r.paths[j.kind][i],p=r[j.kind][i]
  j.fixture=p
  yield* follow(j,path.slice(1),'toFixture')
  if(isU){
   yield* wait(j,'turnBack',.74,aim(p))
   j.backOnly=true;r.lane=null
   yield* wait(j,'urinal',j.duration,aim(p))
   yield* wait(j,'flush',.65,aim(p));yield* lane(j);j.backOnly=false
  }else{
   const d=r.parts[i];j.d=d
   yield* wait(j,'handle',1.02,aim(p))
   yield* swing(j,d,1,'openStall')
   yield* across(j,d,[at(p,0,.045),at(p,-min(.56,p[5]*.395),.045)],'enterStall')
   yield* wait(j,'turn',.8,aim(p)+PI)
   yield* swing(j,d,0,'shutStall')
   hide(j,true);lock(d,true);r.lane=null
   yield* wait(j,j.long?'long':'short',j.duration)
   yield* wait(j,'flush',1)
   yield* lane(j)
   yield* swing(j,d,1,'unlock');hide(j,false)
   yield* across(j,d,[at(p,0,.045),path.at(-1)],'leaveStall')
   yield* swing(j,d,0,'closeStall');j.d=null
  }
  r.owners.delete(j.kind+i)
  j.previous=path
 }
 // Two routes sharing a vestibule need only their last common waypoint.
 function* switchPath(j,path,name){
  const p=j.previous||[],q=path||[];let same=0
  while(same<p.length&&same<q.length&&dist(p[same],q[same])<.01)same++
  let back=p.slice(max(0,same-1),-1).reverse(),go=q.slice(same)
  if(back.length||go.length)yield* follow(j,back.concat(go),name)
  j.previous=q
 }
 function* wash(j){
  const r=j.r,i=r.sinks.findIndex((p,i)=>p[4]>.69&&r.paths.sinks[i])
  const idx=i>=0?i:r.paths.sinks.findIndex(Boolean)
  if(idx<0){count('noBasin');yield* switchPath(j,[],'aisle');return}
  j.sink=r.sinks[idx]
  yield* switchPath(j,r.paths.sinks[idx],'toSink')
  yield* wait(j,'faceSink',.75,aim(j.sink))
  yield* washHands(j)
  const ii=r.paths.dryers.findIndex(Boolean)
  if(ii>=0){j.dryer=r.dryers[ii];yield* switchPath(j,r.paths.dryers[ii],'toDryer')
   yield* wait(j,'faceDryer',.75,aim(j.dryer))
   yield* wait(j,'dry',2.7,aim(j.dryer))
   yield* switchPath(j,r.paths.sinks[idx],'backToMirror')
  }else yield* wait(j,'towel',2.1,aim(j.sink))
  yield* wait(j,'mirror',1.84,aim(j.sink))
  yield* switchPath(j,[],'aisle')
 }
 function* washHands(j){
  yield* wait(j,'soap',1.35,aim(j.sink))
  yield* wait(j,'lather',2.1,aim(j.sink))
  yield* wait(j,'rinse',2.6,aim(j.sink))
 }
 function* privateVisit(j){
  const {r,gate:g,a}=j,p=g.p
  // Keep the family together until every child has cleared the closing edge.
  const inside=at(p,-(j.wheel?1.03:.88))
  yield* follow(j,[inside],'familyIn')
  for(let [i,k] of j.kids.entries()){
   const spot=at(p,-1.09,(i%2?-1:1)*(.5+.05*Math.floor(i/2)))
   if((k.x-p[0])*p[2]+(k.y-p[1])*p[3]>-.18){
    while(!move(k,at(p,-.35),j.dt,1.13))yield
   }
   while(!move(k,spot,j.dt,1.22))yield
   k.wc33.placed=true
  }
  yield* swing(j,g,0,'familyClose');hide(j,true);lock(g,true)
  if(j.nurse||j.change){
   yield* wait(j,j.nurse?'nursing':'changing',j.duration)
  }else{
   yield* wait(j,j.wheel?'accessible':j.long?'familyLong':'familyShort',j.duration)
   yield* wait(j,'flush',1)
  }
  // No bodies, baby, herd attachments or carried props during a closed-room visit.
  if(r.sinks[0]){
   j.sink=r.sinks[0]
   if(j.kids.length)yield* wait(j,'childStep',1.25)
   yield* washHands(j);yield* wait(j,'towel',1.9);yield* wait(j,'mirror',1.2)
  }
  yield* swing(j,g,1,'familyOpen')
  a.a=aim(p)+PI;for(let b of j.kids)b.a=a.a
  hide(j,false)
  for(let k of j.kids)k.wc33.placed=false
  // A short hand-washing lesson at the open threshold takes place only after use.
  if(j.kids.length&&r.sinks[0]&&!j.nurse&&!j.change){
   const sink=j.sink,child=j.kids[0],pos=at(sink,max(.37,sink[5]*.5+.14))
   j.lesson=child;child.wc33.placed=true
   const sign=(a.x-pos[0])*sink[3]-(a.y-pos[1])*sink[2]>0?1:-1
   const post=at(sink,max(.37,sink[5]*.5+.14)+.45,sign*.47)
   const inBounds=([x,z])=>x>r.bounds[0]+.21&&x<r.bounds[2]-.21&&z>r.bounds[1]+.21&&z<r.bounds[3]-.21
   const here=P(a),withParent=inBounds(post)&&dist(post,here)<2.45
   emit(j,'toStep')
   for(;;){const b0=move(child,pos,j.dt,1.19),b1=!withParent||move(a,post,j.dt,1.13)
    if(b0&&b1)break
    yield
   }
   face(a,angle(P(a),pos),1)
   face(child,aim(sink),1)
   yield* wait(j,'stepUp',.72,null,u=>{child.lift6=(child.wc33.snap.lift6||0)+.17*ease(u)})
   yield* wait(j,'childWash',2.85)
   yield* wait(j,'stepDown',.72,null,u=>{child.lift6=(child.wc33.snap.lift6||0)+.17*(1-ease(u))})
   j.lesson=null;child.wc33.placed=false
   if(withParent)yield* follow(j,[here],'backToDoor')
  }
  for(let k of j.kids){k.wc33.placed=true
   yield* follow(j,[at(p,-.28),at(p,.5),at(p,.87,j.kids.indexOf(k)%2?.57:-.57)],'familyOut',k)}
  yield* follow(j,[at(p,-.42)],'returnDoor')
  r.owners.delete('private0')
 }
 function* cleanRoom(j){
  const {r,a}=j
  yield* wait(j,'cleanSign',1.6,aim(r.entry));j.sign=true
  yield* wait(j,'wetSign',1.4,aim(r.entry));j.wet=true
  yield* entry(j)
  let i=r.paths.stalls.findIndex(Boolean)
  if(i>=0){
   const p=r.stalls[i],d=r.parts[i];j.d=d;j.fixture=p
   yield* switchPath(j,r.paths.stalls[i],'supplyWalk')
   yield* wait(j,'handle',1.02,aim(p));yield* swing(j,d,1,'openStall')
   yield* across(j,d,[at(p,0,.05),at(p,-.36,.05)],'refillIn')
   yield* wait(j,'refill',2.65,aim(p)+PI/2)
   yield* across(j,d,[at(p,0,.05),r.paths.stalls[i].at(-1)],'refillOut')
   yield* swing(j,d,0,'closeStall');j.d=null
   yield* switchPath(j,[],'aisle')
  }
  yield* wait(j,'mop',5.4,aim(r.entry))
  yield* wait(j,'checklist',2.7,aim(r.entry))
  yield* exit(j)
  yield* wait(j,'collect',1.45);j.wet=j.sign=false;r.clean=null
 }
 function* visit(j){
  let {a,r}=j
  yield* outside(j)
  if(j.clean){
   while(!seek(a,r.line[0],j.dt))yield
   while(r.queue.length||r.owners.size||r.lane||r.parts.some(d=>d.locked))yield
   yield* lane(j);yield* cleanRoom(j)
  }else{
   yield* line(j);yield* entry(j)
   if(regular(r)){yield* booth(j);yield* wash(j)}
   else yield* privateVisit(j)
   yield* exit(j)
  }
  if(j.pram){yield* follow(j,[at([...j.pram33.p,sin(j.pram33.a),cos(j.pram33.a)],-.75)],'pramBack');yield* wait(j,'unpark',.95);j.pram33.park=false;opt.pram?.(j,'resume')}
  if(j.waiter){emit(j,'rejoin');while(dist(P(j.waiter),P(a))>1.32&&clock-j.t0<3)yield}
  r.pending.delete(j);j.left=true
  for(const k of j.kids)k.wc33.placed=false
  if(j.links)yield* connector(j,true)
  emit(j,'return')
  while(!seek(a,a.wc33.home,j.dt))yield
  emit(j,'arrive')
  while(j.members.some(b=>b!==a&&dist(P(b),b.wc33.home)>.06))yield
  yield* wait(j,'resume',.62,a.wc33.snap.a)
  r.used++;count('complete');restore(j)
 }
 function group(j){
  const a=j.a,p=P(a),o=a.wc33
  if(!o)return
  const t=j.trace??=[p]
  if(dist(t.at(-1),p)>.075){t.push(p);if(t.length>55)t.shift()}
  for(const [i,b]of j.kids.entries()){
   let k=b.wc33;if(!k||k.placed||k.hide||j.phase==='familyIn'||j.phase==='familyOut'||j.phase==='returnDoor'||j.phase==='familyClose')continue
   if(j.phase==='arrive'||j.phase==='resume'){move(b,k.home,j.dt,b.speed);continue}
   let wanted=.53+.46*i,q=t.at(-1)
   for(let n=t.length-2;n>=0;n--){if((wanted-=dist(q,t[n]))<=0){q=t[n];break}q=t[n]}
   if(t.length>3&&dist(P(b),q)>.035)move(b,q,j.dt,b.speed);else{b.goal=null;face(b,a.a,j.dt)}
  }
  if(j.pram33&&!j.pram33.park){const b=j.pram33;b.a=limited(b.a,a.a,3*j.dt);let q=at([...p,sin(b.a),cos(b.a)],.75),t=min(1,1.7*j.dt/(dist(q,b.p)||1));b.p=b.p.map((x,i)=>x+t*(q[i]-x))}
  for(const [i,b] of j.extra.entries()){
   const k=b.wc33;if(!k)continue
   if(j.left){seek(b,k.home,j.dt);continue}
   if(b===j.waiter){
    if(j.phase==='tell'){face(b,angle(P(b),p),j.dt);continue}
    const q=j.links?j.r.connector.nodes[0]:j.r.line.at(-1)
    if(seek(b,q,j.dt)){face(b,angle(P(b),j.r.entry),j.dt);k.wait=j.phone?'phone':'bag'}
   }else{face(b,angle(P(b),p),j.dt);b.goal=null}
  }
 }
 function auto(){
  if(!opt.auto||!f||clock<next||f.home36)return
  next=clock+4+rand()*5
  let pool=[],total=0,busy=0,here=0
  for(const a of all)if(a.f===f){here++;if(a.wc33)busy++}
  if(busy>here*.07+2)return // 한꺼번에 몰리지 않게
  for(let a of all){
   if(a.f!==f||a.wc33)continue
   if(a.state==='eat'||a.state==='sip'||a.pose===16)notify(a,a.state==='eat'?'meal':'drink')
   if(a.wcAfter33>clock||!eligible(a))continue
   if(a.role!=='guest'&&!a.clean33&&!(a.break33>clock)&&!a.onBreak&&!['break','rest','break33'].includes(a.state)&&a.role!=='clean'&&a.kind6!=='미화')continue
   const w=a.fam6?8:a.role!=='guest'?4:(a.wcExpiry33>clock?a.wcNeed33:1)*(sex(a)==='F'?1.42:1)
   total+=w;pool.push([total,a])
  }
  for(let n=0;n<min(5,pool.length);n++){
   const mark=total*rand(),a=pool.find(p=>mark<p[0])?.[1]
   if(!a)break
   const baby=!!(a.pram6||a.fam6?.plan?.belt),nurse=baby&&rooms.some(r=>r.type==='nurse'&&!r.staff)&&rand()<.41
   const clean=!!(a.clean33||a.role==='clean'||a.kind6==='미화')
   if(request(a,{nurse,change:baby&&!nurse&&rand()<.54,clean,break:a.onBreak})){a.clean33=false;break}
  }
 }
 function tick(t,stamp){
  if(disposed||t<=clock)return
  let dt=t-clock;clock=t
  doorsStep(min(.125,dt));auto()
  for(let j of jobs){
   j.dt=min(.125,dt);for(let b of j.members){b.px=b.x;b.py=b.y;b.pa=b.a;b.stamp=stamp;b.prevChair=-1}
   if(j.cross&&!passable(j.cross)){count('doorStopped');set(j.cross,1);continue}
   j.it.next();if(!jobs.has(j))continue
   group(j)
   if(j.d?.locked&&!j.a.wc33.hide||j.gate.locked&&j.gate.refs.has(j)&&!j.a.wc33.hide){hide(j,true);count('privacyError')}
   if(clock-j.t0>90&&!j.sticky){j.sticky=true;count('longWait');opt.onWait?.(j)}
  }
 }
 function visible(a,camera){
  const k=a.wc33;if(!k)return true
  if(k.hide)return false
  if(k.j.backOnly&&k.role==='guest'){
   if(!camera)return false
   const p=k.j.fixture,e=camera.matrixWorld?.elements
   let dx=e?e[8]:camera.position.x-a.x,dz=e?e[10]:camera.position.z-a.y
   return (p[2]*dx+p[3]*dz)>.29*hypot(dx,dz)
  }
  return true
 }
 function frame(t){
  for(let j of jobs)for(let a of j.members)if(a.wc33){
   const o=a.wc33
   if(!o.hide){a.rx=a.px+(a.x-a.px)*cap(1+(t-clock)*8);a.ry=a.py+(a.y-a.py)*cap(1+(t-clock)*8)}
   if(!a.goal&&!o.hide)a.ra=a.a
  }
  draw?.update(jobs,t)
 }
 function dispose(){
  if(disposed)return
  disposed=true
  for(let j of jobs)restore(j)
  for(let d of doors.values()){if(opt.parking){d.native?.release();continue}d.refs.clear();lock(d,false);set(d,0)}
  for(const v of access.values())if(v.native){v.native.rrHold33=null;v.native.setOpen(0)}
  access.clear()
  if(spec.floor==='6F')doorList.clear()
  draw?.dispose();if(API.current===api)API.current=null
 }
 const api={access,rooms,jobs,doors,request,notify,tick,frame,visible,dispose,get clock(){return clock},
  report:()=>({floor:spec.floor,clock,events:[...events],counts:{...counter},active:[...jobs].map(j=>[j.a.id,j.r.id,j.phase,+(clock-j.t0).toFixed(1)])}),
  pose(batch,actors,t){for(let i=0;i<actors.length;i++){let a=actors[i];if(a.wc33&&!a.wc33.hide){a.wc33.row=i;pose33(a,batch,t,spec.ground,counter,opt)}}}}
 return api
}
// Local palm targets. Use the stock rig and the same visible row, including after a camera cut.
const clips={mirror:'mirror30',mop:'mop30',tell:'whisper30',ask:'help30',push:'pushPlate30',checklist:'sign30',park:'pramWake30',unpark:'pramWake30',cleanSign:'shelf30',wetSign:'shelf30',collect:'shelf30'}
function bindings(a,t){
 const o=a.wc33,j=o.j,h=a.stature||1,u=j.u||0,m=o.role==='waiter'&&!j.left&&!a.goal?o.wait:o.role==='child'&&j.lesson===a?j.phase:o.role==='guest'?j.phase:''
 if(m==='childWash'&&j.lesson!==a)return null
 let A,B,clip=clips[m],tool=null
 const local=(x,y,z)=>[x*h,y*h,z*h],target=(p,d,s,y)=>{let [x,z]=at(p,d,s),dx=x-a.rx,dz=z-a.ry;return [cos(a.ra)*dx-sin(a.ra)*dz,y-(a.lift6||0),sin(a.ra)*dx+cos(a.ra)*dz]}
 const s=j.sink
 let weight=ease(min(u,1-u)*4.8)
 if(m==='handle'){A=target(j.d.p,.061,j.d.p[4]/2-.084,1.01)}
 else if(m==='soap'){A=target(s,.042,.125,s[4]+.144);B=target(s,.128,.045,s[4]+.08)}
 else if(m==='rinse'||m==='childWash'){
  const bump=.011*sin(t*11)
  A=target(s,m==='rinse'?.067:.096,.032+bump,s[4]+.086)
  B=target(s,m==='rinse'?.08:.116,-.032+bump,s[4]+.066)
 }else if(m==='lather'||m==='towel'){
  let v=.023*sin(t*10);A=local(-.022,.992+v,.316);B=local(.022,1.016-v,.327)
  if(m==='towel')tool='paper'
 }else if(m==='dry'){
  A=target(j.dryer,.156,.048,.94+.012*sin(t*10));B=target(j.dryer,.156,-.048,.94-.012*sin(t*10))
 }else if(m==='refill'){
  A=local(-.07,.808+.06*sin(u*PI),.276);B=local(.09,.825,.286);tool='roll'
 }else if(m==='checklist'){
  A=local(-.014+.035*sin(u*PI*6),1.078-.048*u,.296);B=local(.137,1.086,.338);tool='board'
 }else if(m==='bag'||m==='phone'){
  A=local(-.208,.795,.116);B=m==='phone'?local(.069,1.116,.271):null;weight=ease((t-(o.waitStart??=t))*3);tool=m
 }else if(m==='cleanSign'||m==='wetSign'||m==='collect'){
  A=local(-.072,.755,.253);B=local(.072,.755,.253);tool='placard'
 }else if(m==='push'){A=target(j.r.entry,.038,.19,.99)}
 else if(m==='ask'){A=local(-.165,1.089,.36);B=local(.16,1.023,.279)}
 else if(m==='tell'){A=local(-.14,1.123,.298);B=local(.2,.966,.189)}
 else if(m==='mop')tool='mop'
 if(j.wheel&&o.role==='guest')return {m:'wheel',clip:'sofa30',u:.83,weight:1}
 if(!clip&&!A)return null
 return {m,A,B,clip:clip||'tap30',u,weight,tool}
}
function pose33(a,batch,t,ground,counts,opt){
 const M=G.Motions30,b=bindings(a,t),o=a.wc33
 if(!M||!b||b.weight<=.002||!batch.matrices||o.row*288+288>batch.matrices.length)return
 const i=o.row,scale=a.stature||1,origin=[a.rx,ground+(a.lift6||0),a.ry],param={stature:scale,sex:a.sex||opt.bodies?.[a.face6],build:a.build||1}
 let {A,B,clip,u,weight}=b
 if(b.m==='wheel'){
  param.seatHeight=.507
  origin[0]+=.347*scale*sin(a.ra);origin[2]+=.347*scale*cos(a.ra)
 }
 if(A){
  param.targets={R:{at:A,weight:1,reach:.116},L:{at:B||[.22*scale,.811*scale,.092*scale],weight:1,reach:.116},look:A}
  // Lower counters call for a slight forward bend. The stock mop posture supplies that torso pitch.
  if(A[1]<1.02*scale&&b.m!=='bag'&&b.m!=='phone')clip='mop30'
 }
 const pose=M.sample(clip,(A ? .5 : u)*M.info[clip].duration,param)
 M.write(batch,i,pose,origin,a.ra,a,weight,b.m!=='wheel')
 if(weight>=.999){
  for(let [ix,side] of ['R','L'].entries()){
   const h=pose.hands[side]
   if(h.wrist[1]>h.shoulder[1]+.002)counts.highWrist=(counts.highWrist||0)+1
   const goal=ix?B:A
   if(goal){
    const r=i*288+(ix?14:11)*12,v=[0,1,2].map(k=>batch.matrices[r+k*4+3]+batch.matrices[r+k*4+1]*.116/.137)
    const ref=M.worldPoint(goal,origin,a.ra),err=1000*hypot(...ref.map((x,k)=>x-v[k]))
    counts.contacts=(counts.contacts||0)+1;counts.maxMm=max(counts.maxMm||0,+err.toFixed(2))
    if(err>20){counts.miss=(counts.miss||0)+1;counts.missed??={};counts.missed[b.m]=max(counts.missed[b.m]||0,+err.toFixed(1))}
   }
  }
 }
 opt.onPose?.(a,pose,origin,b)
}
// A single set of hinges, privacy shutters and props per mounted floor. No zoom levels.
function visuals(T,scene,spec,rooms,doors,opt){
 const root=new T.Group(),G0=spec.ground,materials=new Map(),geo=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,18),resources=[geo,cylinder]
 root.name='Restroom33 '+spec.floor;root.position.y=G0;scene.add(root)
 const active=new Map(),gold=0xbf9367,ink=0x263139,cream=0xebe2d2,mint=0x0b7a35,red=0xc01818
 function mat(c){
  if(typeof c==='object')return c
  if(!materials.has(c)){
   const color=new T.Color(c);if(opt.linear===false)color.convertLinearToSRGB()
   materials.set(c,new T.MeshBasicMaterial({color,vertexColors:true}))
  }
  return materials.get(c)
 }
 for(let g of resources){
  let n=g.getAttribute('normal'),col=[]
  for(let i=0;i<n.count;i++){let c=.78+.21*n.getY(i)+.075*n.getX(i)-.025*n.getZ(i);col.push(c,c,c)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 }
 function grp(parent,x=0,y=0,z=0,yaw=0){let a=new T.Group();parent.add(a);a.position.set(x,y,z);a.rotation.y=yaw;return a}
 function part(b,x,y,z,w,h,d,c,shape=geo){
  const o=new T.Mesh(shape,mat(c));b.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 function label(g,txt,w,h,y,z,bg='#ffcb56'){
  if(typeof document==='undefined')return
  const c=document.createElement('canvas');c.width=384;c.height=152
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,384,152);ctx.fillStyle='#282724';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 63px sans-serif';ctx.fillText(txt,192,80,356)
  const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding
  const m=new T.MeshBasicMaterial({map:tex});resources.push(m,tex);part(g,0,y,z,w,h,.007,m)
 }
 function place(b,p,y=0,rev=false){b.position.set(p[0],y,p[1]);b.rotation.y=atan2(p[2],p[3])+(rev?PI:0)}
 function disposeTree(g){g.removeFromParent();g.clear()}
 const bright=0xf0ebdf
 for(let d of doors.values()){
  if(d.r.overlap)continue
  if(d.mode==='open')continue
  const [x,z,n,m,w,depth]=d.p
  const base=d.group=grp(root,x,0,z,atan2(n,m)),h=d.main?2.175:1.884,low=d.main?.012:.106
  d.native=opt.parking?parkGate33(d):d.main&&(opt.bindDoor?.(d.r)||gate33(d.r))
  const swinging=['swing','push','card'].includes(d.mode),offset=swinging?-w/2:0
  const pivot=d.leaf=grp(base,offset,0,0)
  const pale=d.r.source.includes('terrace')?0x535866:d.r.source.includes('parking')?0x87684f:d.main?0x80604e:spec.floor==='17F'?0x8f8578:0xe6ddce
  const x0=-offset
  part(pivot,x0,low+h/2,0,w-.012,h,.037,pale)
  for(let s of [-1,1]){
   part(pivot,x0+s*(w/2-.018),h/2+low,0,.014,h,.04,0xbca98b)
   part(pivot,x0+w/2-.084,1.01,.055*s,.034,.18,.032,gold)
   for(let y of [.94,1.08])part(pivot,x0+w/2-.084,y,.027*s,.02,.023,.046,0x9a7959)
  }
  if(!d.main){
   part(pivot,x0,h+low-.085,.024,w-.065,.012,.01,0xd3c2a9)
   for(let y of [.32,1,1.75])part(pivot,.018,y,0,.041,.088,.041,0x8a7355,cylinder)
  }
  let y=d.main?2.241:2.105
  part(base,0,y,.012,.202,.077,.102,ink)
  d.lamp=part(base,0,y+.017,.027,.147,.057,.096,mint)
  if(!regular(d.r)||!d.main){
   const D=d.main?min(1.91,abs(n)>.7?d.r.bounds[2]-d.r.bounds[0]:d.r.bounds[3]-d.r.bounds[1]):depth
   const W=d.main?min(2.12,w+1):w+.067
   const cap=d.roof=grp(base,0,y-.018,-D+.025)
   part(cap,0,0,D/2,W,.032,D,0xd3c9b8);part(cap,0,.022,D-.017,W,.016,.034,gold)
   cap.visible=false
  }
 }
 for(let r of rooms){
  if(!regular(r)||r.overlap)continue
  for(let p of r.sinks){
   const b=grp(root);place(b,p)
   part(b,.125,p[4]+.057,.042,.058,.102,.053,0x72afa5,cylinder)
   part(b,.125,p[4]+.115,.042,.022,.038,.022,ink,cylinder)
   part(b,.125,p[4]+.14,.056,.028,.013,.061,gold)
  }
 }
 function sign(g,text){
  const b=grp(g)
  for(let s of [-1,1]){
   const l=part(b,0,.302,s*.09,.339,.593,.026,0xf0b843);l.rotation.x=-s*.273
   for(let x of [-1,1])part(b,x*.133,.024,s*.163,.052,.045,.075,ink)
  }
  part(b,0,.613,0,.358,.037,.055,0x544837)
  label(b,text,.318,.13,.39,.096);part(b,0,.187,.14,.246,.024,.024,ink)
  return b
 }
 function accessories(j){
  const g=grp(root),p={g,tools:new Map()}
  if(j.pram33&&!opt.nativePram){
   let b=p.pram=grp(g)
   for(let x of [-.248,.248]){
    for(let z of [-.28,.28]){
     let w=part(b,x,.104,z,.202,.048,.202,ink,cylinder);w.rotation.z=PI/2
     let hub=part(b,x*1.01,.104,z,.094,.052,.094,0xbcb8ae,cylinder);hub.rotation.z=PI/2
    }
    let frame=part(b,x,.548,-.067,.026,1.033,.026,gold);frame.rotation.x=-.68
   }
   part(b,0,.42,0,.54,.13,.71,ink);part(b,0,.571,-.215,.513,.302,.194,0x537265)
   part(b,0,.76,-.14,.554,.097,.49,0x4e695e);part(b,0,.952,-.405,.558,.053,.042,ink)
  }
  if(j.clean){p.clean=sign(g,'청소 중');p.wet=sign(g,'물기 주의')}
  if(j.wheel&&!opt.nativeWheel){
   let b=p.chair=grp(g)
   for(let x of [-.304,.304]){
    for(let z of [-.13,.3]){
     let size=z<0?.579:.167
     let w=part(b,x,size*.5,z,size,.037,size,ink,cylinder);w.rotation.z=PI/2
     let ring=part(b,x*1.01,size*.5,z,size*.78,.04,size*.78,0xb5bcc2,cylinder);ring.rotation.z=PI/2
    }
    part(b,x,.62,-.04,.04,.048,.49,ink)
   }
   part(b,0,.441,0,.56,.068,.447,0x314452);part(b,0,.686,-.225,.57,.51,.06,0x314452)
   part(b,0,.124,.388,.436,.034,.201,ink)
  }
  if(j.kids.length&&j.r.sinks.length){
   const b=p.step=grp(g);place(b,j.r.sinks[0]);const z=max(.37,j.r.sinks[0][5]*.5+.14)
   part(b,0,.081,z,.423,.159,.325,0xd1a766);part(b,0,.162,z,.431,.016,.346,0x508c85)
   for(let i=-2;i<=2;i++)part(b,0,.171,z+.056*i,.385,.005,.012,0x86b9a8)
  }
  if(j.change||j.nurse){
   const b=p.bag=grp(g)
   let mat=j.change&&j.r.changing[0]
   if(mat)place(b,[...at(mat,.06,.28),...mat.slice(2)],.90)
   else place(b,[...at(j.gate.p,-.52,.51),...j.gate.p.slice(2)])
   part(b,0,.141,0,.34,.269,.142,0x946549);part(b,0,.171,.082,.326,.036,.013,gold)
   for(let x of [-1,1])part(b,x*.09,.283,0,.025,.14,.029,0x785640)
   part(b,0,.35,0,.204,.022,.027,0x795540)
  }
  p.stream=part(g,0,0,0,.014,.147,.014,0x8ed9e5,cylinder)
  p.water=part(g,0,0,0,.177,.012,.162,0x95d9de,cylinder)
  return p
 }
 function item(o,id){
  if(o.tools.has(id))return o.tools.get(id)
  const b=grp(o.g);o.tools.set(id,b)
  if(id==='mop'){
   part(b,0,.012,0,.386,.028,.154,0x5b9b99);part(b,0,.04,0,.321,.031,.107,ink)
   const h=b.pole=grp(b,0,.05,0)
   part(h,0,.637,0,.022,1.274,.022,0xb3bdc8,cylinder);part(h,0,1.222,0,.029,.134,.029,ink,cylinder)
  }else if(id==='bag'){
   part(b,0,-.253,0,.3,.307,.146,0x91684e);part(b,0,-.13,0,.304,.021,.151,gold)
   for(let s of [-1,1])part(b,s*.075,-.062,0,.013,.142,.024,0x735541)
   part(b,0,0,0,.158,.015,.022,0x735541)
  }else if(id==='phone'){
   part(b,0,.018,0,.083,.164,.015,ink);part(b,0,.02,-.009,.069,.139,.004,0x9ac1d6)
  }else if(id==='roll'){part(b,0,0,0,.134,.114,.134,bright,cylinder);part(b,0,.06,0,.04,.004,.04,0x806850,cylinder)}
  else if(id==='board'){
   part(b,0,0,0,.251,.011,.29,0x59493f);part(b,0,.008,0,.229,.01,.265,0xfffbed)
   for(let i=-4;i<=4;i++)part(b,0,.015,.026*i,.182,.004,.003,0x677485)
   part(b,.05,.018,.055,.139,.009,.009,0x314c4c)
  }else if(id==='paper')part(b,0,0,0,.096,.036,.128,bright)
  else if(id==='placard'){part(b,0,-.286,0,.344,.544,.048,0xefb339);part(b,0,-.013,0,.323,.03,.05,ink)}
  return b
 }
 function update(jobs,t){
  for(let d of doors.values()){
   const {p,v,leaf}=d
   if(!leaf)continue
   if(opt.parking){
    if(!d.native)d.native=parkGate33(d)
    if(d.native&&d.r.gate.refs.size&&abs(d.native.open-v)>1e-5)d.native.setOpen(v)
   }else if(d.main&&!d.native&&!opt.parking)d.native=opt.bindDoor?.(d.r)||gate33(d.r)
   leaf.visible=!d.native
   if(['swing','push','card'].includes(d.mode))leaf.rotation.y=v*1.546
   else leaf.position.x=v*(p[4]+.053)
   d.lamp.material=mat(d.locked||d.on26?red:mint)
   if(d.roof){
    const use=d.locked||d.main&&d.refs.size>0&&v>0&&[...d.refs].some(j=>j.phase==='familyClose'||j.phase==='familyOpen')||
     !d.main&&[...jobs].some(j=>j.d===d&&(j.phase==='shutStall'||j.phase==='unlock'))
    d.roof.visible=use&&v<.997;d.roof.scale.z=max(.001,1-v)
   }
  }
  for(let [j,o] of active)if(!jobs.has(j)){disposeTree(o.g);active.delete(j)}
  for(let j of jobs){
   const a=j.a,r=j.r;let o=active.get(j)
   if(!o){o=accessories(j);active.set(j,o)}
   for(let g of o.tools.values())g.visible=false
   if(o.pram){const p=j.pram33;o.pram.position.set(p.p[0],0,p.p[1]);o.pram.rotation.y=p.a}
   if(o.chair){o.chair.visible=!a.wc33.hide;o.chair.position.set(a.rx,0,a.ry);o.chair.rotation.y=a.ra}
   if(o.step)o.step.visible=!!j.lesson
   if(o.bag)o.bag.visible=['familyIn','familyClose','changing','nursing','familyOpen','returnDoor'].includes(j.phase)
   if(o.clean){for(let [g,k,s]of [[o.clean,j.sign,1],[o.wet,j.wet,-1]]){g.visible=!!k;g.position.set(...xz(at(r.entry,.52,s*(r.entry[4]/2+.186))));g.rotation.y=atan2(r.entry[2],r.entry[3])}}
   o.stream.visible=o.water.visible=(j.phase==='rinse'||j.phase==='childWash')&&!a.wc33.hide
   if(o.stream.visible){const v=j.sink;let p=at(v,.054);o.stream.position.set(...xz(p,v[4]+.078));o.water.position.set(...xz(p,v[4]+.024));o.water.scale.x=.151+.034*sin(17*t)}
   for(let b of j.members){
    if(b.wc33.hide)continue
    const bind=bindings(b,t)
    if(!bind?.tool)continue
    const {A,B,tool:k,u,weight}=bind,h=b.stature||1
    const set=(id,pt)=>{
     const g=item(o,id);g.visible=true;g.scale.setScalar(max(.001,weight))
     const [x,y,z]=pt;g.position.set(b.rx+x*cos(b.ra)+z*sin(b.ra),y,b.ry+z*cos(b.ra)-x*sin(b.ra));g.rotation.y=b.ra;return g
    }
    if(k==='mop'){
     const q=G.Motions30?.sample('mop30',u*5.8,{stature:h})?.tools?.[0]
     if(q){const b0=set('mop',q.position);b0.rotation.y+=q.rotation[1];b0.pole.rotation.x=q.tilt}
    }else if(k==='bag'||k==='phone'){set('bag',A);if(B)set('phone',B).rotation.x=-.34}
    else if(k==='board'){const g=set(k,[.027*h,1.034*h,.323*h]);g.rotation.x=-.13}
    else if(A&&B)set(k,A.map((x,i)=>(x+B[i])/2))
   }
  }
 }
 const xz=([x,z],y=0)=>[x,y,z]
 return {update,dispose(){disposeTree(root);for(let m of materials.values())m.dispose();for(let o of resources)o.dispose();active.clear()}}
}
// Parking staff and guests live in the car worker. Add a stop to an adult's task
// list, keep the driver's identity and leave the queued lift/car work intact.
function parkingSim(S,PK,spec){
 const f=S.floors.find(f=>f.key===spec.floor)
 if(!f)return null
 const {GX,GZ,CG,NX}=PK,cell=([x,z])=>Math.floor((x-GX)/CG)+NX*Math.floor((z-GZ)/CG)
 const run=create(spec,{frame:f,auto:false,canUse:r=>r.approach==='parking'})
 let current=null,next=S.time+2,check=S.time,stamp=0
 const valid=(p)=>!!f.E[cell(p)]&&f.walk[cell(p)]===4
 // Reserve the walking party before the first traveller vanishes into the lift.
// Their own driver tasks stay in place. Only a connected, protected lobby is used.
 const space=i=>f.E[i]&&f.walk[i]===4
 const mid=i=>[GX+(i%NX+.5)*CG,GZ+(Math.floor(i/NX)+.5)*CG]
 const lobby=run.rooms.find(r=>r.ok&&r.type==='family'&&r.line.every(valid))
 const route=new Map(),root=lobby?cell(lobby.line[1]):-1
 if(lobby){
  const q=[root];route.set(root,root)
  for(let i=0;i<q.length;i++)for(let d of [1,-1,NX,-NX]){
   const n=q[i]+d
   if(!space(n)||route.has(n))continue
   route.set(n,q[i]);q.push(n)
  }
 }
 function safe(p,q){
  const n=Math.ceil(dist(p,q)/.06)
  for(let i=1;i<n;i++)if(!valid([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]))return false
  return true
 }
 function walkLink(home){
  const pts=[home]
  let k=cell(home)
  if(!route.has(k))return
  while(k!==root){pts.push(mid(k));k=route.get(k)}
  pts.push(mid(root),lobby.line[1])
  const out=[home]
  for(let i=0;i<pts.length-1;){
   let j=pts.length-1
   while(j>i+1&&!safe(pts[i],pts[j]))j--
   out.push(pts[j]);i=j
  }
  return out
 }
 let party=null
 function releaseParty(reason){
  const q=party;if(!q)return
  q.ended=true
  for(const v of q.entries){
   const p=v.p
   p.inside=false;p.v=0
   for(const t of [v.walk,v.stop]){const i=p.todo.indexOf(t);if(i>=0)p.todo.splice(i,1)}
   if(!reason)p.wcDone33=true
  }
  q.car.wc33status=reason||'complete';party=null;next=S.time+3
 }
 function together(p){
  if(!lobby||party||current||!p||p.seat!==0||p.role!=='손님'||p.f!==f||p.inside||p.pose!=='walk'||p.wcDone33||p.act||p.bag||p.away_||p.car.wc33status||p.car.valet&&!p.car.keyed)return false
  const crew=p.car.people,child=crew.find(b=>b.seat===2)
  if(!child||!crew.includes(p)||crew.some(b=>b.role!=='손님'||b.f&&b.f!==f||b.bag||b.away_||b.wcDone33))return false
  const task=p.todo[0]
  if(task?.k0!=='walk'||task.k||!route.has(cell([task.x,task.z])))return false
  const target=[task.x,task.z],spots=[]
  // Use local approach points spaced for separate actors. Never reserve a vehicle aisle.
  const candidates=[...route.keys()].map(mid).filter(a=>dist(a,target)<2.8&&dist(a,target)>.78)
  candidates.sort((a,b)=>dist(a,target)-dist(b,target))
  const entries=[]
  for(const b of [p,child,...crew.filter(t=>t!==p&&t!==child)]){
   const walk=b.todo.find(t=>t.k0==='walk'&&!t.k&&dist([t.x,t.z],target)<.41)
   if(!walk)return false
   let pt=candidates.find(a=>spots.every(v=>dist(v,a)>.84)&&(!spots.length||dist(spots[0],a)<(b===child?1.28:2.6))&&(!spots.length||safe(spots[0],a)))
   if(!pt)return false
   entries.push({p:b,task:walk,pt});spots.push(pt)
  }
  const q=party={entries,car:p.car,started:S.time}
  q.car.wc33status='meeting'
  for(const v of entries){
   v.walk={k0:'walk',x:v.pt[0],z:v.pt[1],tol:.17,keep:1}
   v.stop={k0:'until',f:b=>{if(q.ended)return true;v.ready=true;b.v=0;b.inside=true;return false}}
   v.p.todo.splice(v.p.todo.indexOf(v.task),0,v.walk,v.stop)
  }
  return true
 }
 function familyStep(){
  const q=party,[adult,kid]=q.entries
  if(!q.actors){
   check=S.time
   if(S.time-q.started>77||q.entries.some(v=>v.p.f&&v.p.f!==f)){releaseParty('timeout');return}
   if(!q.entries.every(v=>v.ready))return
   const a=[adult,kid].map(({p},i)=>({id:p.id,f,sex:'F',role:'guest',state:'view',chair:-1,kid6:!!i,stature:i?.71:1,speed:p.pace,x:p.x,px:p.x,y:p.z,py:p.z,a:p.yaw,pa:p.yaw}))
   const nodes=walkLink(P(a[0]))
   if(!nodes||!route.has(cell(P(a[1])))||dist(P(a[0]),P(a[1]))>2.2||!safe(P(a[0]),P(a[1]))){releaseParty('unreachable');return}
   lobby.connector={nodes,gates:[]}
   if(!run.request(a[0],{room:lobby.id,kids:[a[1]],long:false,ask:false})){releaseParty('busy');return}
   q.actors=a;q.car.wc33status='visiting'
  }
  while(check+.125<=S.time+1e-7){check+=.125;run.tick((++stamp)*.125,stamp)}
  run.frame(run.clock)
  for(let i=0;i<2;i++){
   const {p}=q.entries[i],a=q.actors[i]
   p.v=hypot(a.x-p.x,a.y-p.z)>.001?a.speed:0;p.x=a.x;p.z=a.y;p.yaw=a.a
  }
  if(!q.actors[0].wc33)releaseParty()
 }

 function offer(p){
  if(p?.car?.people?.length>1)return together(p)
  if(party)return false
  if(current||!p||p.f!==f||p.inside||p.seat!==0||p.role!=='손님'||p.car.people.length!==1||p.car.valet&&!p.car.keyed||p.act||p.bag||p.cw||p.away_||p.wcDone33||p.pose!=='walk'||p.todo[0]?.k0!=='walk'||p.todo[0].k)return false
  const q=[p.x,p.z]
  if(!valid(q))return false
  let seed=(p.car.id*31+7+0x6d2b79f5)|0,n=Math.imul(seed^seed>>>15,1|seed)
  n^=n+Math.imul(n^n>>>7,61|n)
  const sex=((n^n>>>14)>>>0)/4294967296<.58?'M':'F'
  const r=run.rooms.filter(r=>r.ok&&r.type===sex&&r.line.slice(0,2).every(valid)).sort((l,r)=>dist(q,l.line[1])-dist(q,r.line[1]))[0]
  if(!r||dist(q,r.line[1])>17)return false
  const [x,z]=r.line[1],a={id:p.id,role:'guest',sex,state:'view',f,chair:-1,speed:p.pace},j=current={a,p,r,from:S.time}
  p.wcDone33=true
  const until={k0:'until',f:person=>{
   if(!j.taken){
    if(person.f!==f||hypot(x-person.x,z-person.z)>.57){current=null;return true}
    Object.assign(a,{x:person.x,y:person.z,a:person.yaw,px:person.x,py:person.z,pa:person.yaw})
    if(!run.request(a,{room:r.id,sex,ask:false,urinal:false})){current=null;return true}
    j.taken=true;person.v=0;person.inside=true
   }
   if(!a.wc33){person.inside=false;person.v=0;current=null;next=S.time+22;return true}
   return false
  }}
  j.until=until
  p.todo.unshift({k0:'walk',x,z,tol:.16},until)
  return true
 }
 function step(show){
  if(!current&&!party&&show&&S.time>=next){
   next=S.time+.5
   if(!f.peds.some(together))for(const p of f.peds)if(p.seat===0&&p.car.people.length===1&&offer(p))break
  }
  if(party){familyStep();return}
  if(!current){check=S.time;return}
  let {a,p,from,taken,until}=current
  if(!taken&&S.time-from>45){
   const i=p.todo.indexOf(until)
   if(i>0&&p.todo[i-1]?.x===current.r.line[1][0]&&p.todo[i-1]?.z===current.r.line[1][1])p.todo.splice(i-1,2)
   else if(i>=0)p.todo.splice(i,1)
   current=null;return
  }
  if(!a.wc33){check=S.time;return}
  while(check+.125<=S.time+1e-7){check+=.125;run.tick((++stamp)*.125,stamp)}
  run.frame(run.clock)
  p.v=hypot(a.x-p.x,a.y-p.z)>.001?a.speed:0;p.x=a.x;p.z=a.y;p.yaw=a.a
 }
 function snap(){
  const a=party?.actors?.[0]||current?.a,k=a?.wc33
  if(!k)return null
  let j=k.j,r=j.r
  return {id:a.id,lesson:j.lesson?.id,kids:j.kids.map(b=>({id:b.id,hide:b.wc33.hide})),room:r.id,phase:j.phase,u:j.u,hide:k.hide,backOnly:j.backOnly,fixture:j.fixture,sink:j.sink,dryer:j.dryer,d:j.d?.i,doors:[r.gate,...r.parts].map(d=>[d.i,d.v,d.locked])}
 }
 return {offer,step,snap,run,get family(){return party?.car.wc33status||null}}
}
function parkingView(key,T,scene,cam){
 const spec=data.get(key);if(!spec)return null
 const f={key},run=create(spec,{T,scene,auto:false,frame:f,linear:false,canUse:r=>r.approach==='parking',parking:true})
 let actor=null,job=null
 function take(x,list){
  // A snapshot updates the existing party. Keep the step, water and tools until departure.
  const next=x&&list.get(x.id)
  if(job&&(!next||actor!==next||job.r.id!==x.room)){
   for(const a of job.members)a.wc33=null
   for(const d of [job.r.gate,...job.r.parts]){
    d.v=0;d.locked=false;d.refs.clear();d.native?.setOpen(0);d.native?.release?.()
   }
   run.jobs.delete(job);job=null;actor=null
  }
  if(!next)return
  actor=next
  const r=run.rooms.find(r=>r.id===x.room)
  const kids=(x.kids||[]).map(k=>list.get(k.id)).filter(Boolean)
  if(job)for(const b of job.kids)if(!kids.includes(b))b.wc33=null
  job=Object.assign(job||{},x,{r,a:actor,kids,expected:x.kids?.length||0,lesson:x.lesson==null?null:list.get(x.lesson),members:[actor,...kids],gate:r.gate,d:r.parts[x.d]})
  for(const k of kids)k.wc33={j:job,role:'child',hide:x.hide||x.kids.find(c=>list.get(c.id)===k)?.hide}
  actor.wc33={j:job,role:'guest',hide:x.hide}
  for(let [i,v,l]of x.doors){
   const d=i<0?r.gate:r.parts[i]
   if(i<0)d.refs.add(job)
   d.v=v;d.locked=l
  }
  run.jobs.add(job)
 }
 return {take,run,config:{url:new URL('../restroom33.js?v=33.18',bases).href,spec},
  visible:a=>run.visible(a,cam)&&(!a.wc33||a.wc33.j.kids.length===a.wc33.j.expected),
  render(batch,L,t){run.frame(t);run.pose(batch,L,t)},
  dispose(){take(null);run.dispose()}}
}
function parkGate33(d){
 const p=d.p,h=(G.PARKING?.doors||[]).find(h=>h.level===d.r.floor&&(d.main?h.type==='wc'||h.type==='family18':h.type==='cabin')&&hypot(h.x-p[0],h.z-p[1])<.16)
 return h&&{setOpen:v=>h.setOpen(v),get open(){return h.open},release:()=>h.release()}
}
function attach(key,sim,T,scene,batch,bodies,opt={}){
 const spec=data.get(key);if(!spec||!sim.frames[key]||spec.rooms.every(r=>r.approach==='parking'))return null
 let f=sim.frames[key]
 if(f.rr33)return f.rr33
 const api=create(spec,{auto:true,frame:f,active:sim.active,scene,T,bodies,...opt})
 f.rr33=API.current=api
 const before=sim.advance.bind(sim),update=batch.update.bind(batch),dispose=batch.dispose?.bind(batch)
 sim.advance=function(...args){before(...args);api.frame(sim.clock)}
 batch.update=function(ordered,...args){const report=update(ordered,...args);api.pose(batch,ordered,sim.clock);return report}
 batch.dispose=function(){api.dispose();delete f.rr33;return dispose?.()}
 return api
}
function replace(k,x,y){
 if(k==='terrace4'||k==='terrace6')k=k.slice(-1)+'F'
 return !!data.get(k)?.rooms.some(r=>!r.overlap&&r.stalls.some(p=>hypot(p[0]-x-260,p[1]+y-18)<.095))
}
const API=G.Restroom33={register,parkingSim,parkingView,replace,load,create,attach,data,current:null,has:k=>data.has(k),put:d=>data.set(d.floor,d),notify:(a,k)=>API.current?.notify(a,k),request:(a,q)=>API.current?.request(a,q)}
if(typeof module!=='undefined'&&module.exports)module.exports=API
})(globalThis)
