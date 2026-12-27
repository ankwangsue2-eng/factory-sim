/* AN'S · ci/17 supply33_D plug-in. Distances are metres. No changes to the navigation engine. */
;(function(G){
'use strict'
const {abs,min,max,hypot,PI,sin,cos,atan2,acos,floor,sqrt}=Math
const cap=v=>min(1,max(0,v)),ease=t=>(t=cap(t),t*t*(3-2*t)),gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
const turn=(a,b)=>atan2(sin(b-a),cos(b-a)),mix=(a,b,u)=>a+(b-a)*u,lerp=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))
const spec={},dock=[300.1,-71.5]
function line(level,stop,via,door,mode='store'){
 const ev=level==='16F'?[334.75,-47.6,1.1]:[332,-46.1,1.8]
 return spec[level]={level,stop,via,mode,doors:level==='B1'?[]:[ev,...(door?[door]:[])]}
}
// The tail lift in 33D ends in the 120 cm gap, not inside a pallet.
line('B1','하역 수직 인계 → 검수 작업대 583',[dock,[300.1,-69.99,.53],[298.06,-68.82,.75],[298.06,-67.06,.65],[297.04,-67.06]],null,'dock')
const upper=[333.43,-46.1]
line('1F','전시 준비·반입 창고',[upper,[331.5,-46.1,.76],[331.5,-48.67]],[331.5,-47.6,.9])
for(let i=2;i<=10;i++){
 const d=i<=7?328.246:328.79
 if(i===8||i===9){
  const v=line(i+'F','직원 뒷방 · 2중문 안 선반',[upper,[d,-46.10,.79],[d,-44.59,.71],[328.15,-43.20,.48],[328.15,-42.66]],[d,-44.6,.9])
  v.doors.push([328.15,-43.2,.9]);continue
 }
 line(i+'F','동측 창고 선반 · 직원 뒷방',[upper,[d,-46.1,.88],[d,-42.91]],[d,-44.6,.9])
}
for(let i of [11,12]){
 const z=i===11?-43.55:-44.1
 line(i+'F','직원 EV 홀(동) 인계',[upper,[330.74,-46.1,.88],[330.74,z,.76],[i===11?333.64:332.61,z]],[332,z,i===11?1:.9],'relay')
}
for(let i of [13,14,15]){
 const z=i===14?-44.6:-44.9
 line(i+'F','직원 EV 홀(동) 인계',[upper,[331.5,-46.1,.82],[331.5,-43.34]],[331.5,z,.9],'relay')
}
line('16F','식당 창고·직원 휴게(동)',[[334.75,-46.1],[334.75,-48.49]])
// Tangent circular bends. A common arc parameter drives wheels and staff feet.
function course(way){
 const pieces=[]
 let length=0,at=way[0].slice(0,2)
 function append(n,get){if(n>1e-8){pieces.push({s:length,n,get});length+=n}}
 function straight(to){
  const a=at,y=atan2(to[0]-a[0],to[1]-a[1])
  append(gap(a,to),u=>[mix(a[0],to[0],u),mix(a[1],to[1],u),y]);at=to
 }
 for(let i=1;i<way.length-1;i++){
  const p=way[i],q=way[i+1],a=atan2(p[0]-at[0],p[1]-at[1]),b=atan2(q[0]-p[0],q[1]-p[1])
  const d=turn(a,b),sg=Math.sign(d),tan=Math.tan(abs(d)*.5)
  if(abs(d)<1e-6){straight(p);continue}
  const r=min(p[2]||.62,.96*gap(p,at)/tan,.90*gap(q,p)/tan)
  const t=r*tan,x=p[0]-t*sin(a),z=p[1]-t*cos(a)
  straight([x,z])
  const arc=u=>[x+sg*r*(cos(a)-cos(a+d*u)),z+sg*r*(sin(a+d*u)-sin(a)),a+d*u]
  append(abs(d*r),arc);at=arc(1)
 }
 straight(way.at(-1))
 function point(s){
  const p=pieces.find(p=>s<=p.s+p.n)||pieces.at(-1)
  let [x,z,yaw]=p.get(cap((s-p.s)/p.n))
  return {x,z,yaw,wx:x-.59*sin(yaw),wz:z-.59*cos(yaw)}
 }
 const track=[];let m=0,old
 for(let i=0,n=Math.ceil(length/.012);i<=n;i++){
  let s=length*i/n,p=point(s)
  if(old)m+=hypot(p.wx-old.wx,p.wz-old.wz)
  track.push(m);old=p
 }
 function atWalk(u){
  let d=m*cap(u),a=0,b=track.length-1
  while(a+1<b){const i=a+b>>1;if(track[i]<d)a=i;else b=i}
  let s=length*(a+(d-track[a])/(track[b]-track[a]))/(track.length-1)
  return {...point(s),s,d}
 }
 return {length,m,point,atWalk}
}
for(let v of Object.values(spec))v.route=course(v.via)

// The host clock is in minutes. At default speed 2.4 min = 1 s.
const sec=2.4
// Constant cruise with finite acceleration and braking and a 0.22 s start.
function progress(t,total){
 const ramp=min(.22,total*.14),a=cap(t/total)*total
 const start=x=>x*x/(2*ramp*(total-ramp))
 return a<ramp?start(a):a>total-ramp?1-start(total-a):(a-ramp*.5)/(total-ramp)
}
function trip(f,key,beg,arr,back,home,colour,ref){
 const s=spec[f],route=s.route
 const doors=s.doors.map(([x,z,w],i)=>({x,z,w,ev:!i,level:f,key}))
 function read(tm){
  const out=tm<=back,go=out?progress((tm-beg)/sec,(arr-beg)/sec):1-progress((tm-back)/sec,(home-back)/sec)
  let p=route.atWalk(go),z=p.z
  const hold=tm>=arr&&tm<=back
  let load=f==='B1'?tm>=beg&&tm<arr+1.72:tm<back
  let stage=hold?'handoff':tm<beg?'ready':out?'push':tm<home?'withdraw':'park'
  const gates=doors.map(v=>{
   // Start opening before the leading corner, and let the rear foot clear.
   const dd=min(hypot(v.x-p.x,v.z-z),hypot(v.x-p.wx,v.z-p.wz))
   let open=ease((1.72-dd)/.81)
   if(v.ev)open*=min(ease((tm-beg+1.22)/1.1),ease((home+1.22-tm)/1.1))
   return {...v,open}
  })
  return {...p,stage,load,tm,colour,level:f,go,key,owner:key,id:'cart34:'+f,route,gates,ref,arr,beg,back,home}
 }
 return {key,level:f,beg,arr,back,home,doors,read,colour}
}
function install(a){
 if(a.cart34||a.plan)throw Error('use Cart34.install once in the supply33_D plugins list')
 const rows=[],asked=[],book=a.book
 function plan(){
  // Move planned callbacks, never manufacture a second receipt or a second sale.
  const map=new Map(a.plan.map(e=>[e.kind+'/'+e.t.toFixed(5),e]))
  function defer(kind,t,time){
   let e=map.get(kind+'/'+t.toFixed(5))
   if(!e)throw Error('supply33_D schedule missing '+kind+' '+t)
   e.t=time
  }
  const feed=a.trips.filter(t=>!t.collect)
  for(let i=0;i<feed.length;i++){
   const r=feed[i],t=r.time,end=t+43.6
   const start=t+21.6,arr=t+34.24,back=arr+1.91,home=(feed[i+1]?.time??t+27)+21.36
   if(home-back<10.45)throw Error('two inbound trucks too close')
   rows.push(trip('B1',r.id,start,arr,back,home,r.colour,r))
   // Closed-loop hand-off at actual inspection bench 583. Inbound inspection
   // and the old route to the cold store no longer occupy the same strip.
   const t0=back
   for(const [k,type] of ['probe','count','seal'].entries()){
    const j=a.jobs.find(j=>j.id===r.id&&j.key===type)
    j.m=t0+(end-t0-1.4)*k/3;j.end=t0+(end-t0-1.4)*(k+1)/3
    j.station={x:295.91,z:-67.896,top:.90,yaw:0}
    defer(type,t+26.9+5.3*k,j.end)
   }
   defer('signed',t+37.5,end);defer('rack',t+46,end+8.5)
   const shift=end-(t+37.5)
   for(const j of a.jobs)if(j.id===r.id&&j.key==='rack'){j.m+=shift;j.end+=shift}
   for(const j of a.tours)if(j.owner===r.id){
    j.m+=shift;j.end+=shift
    const old=j.path.out
    j.path=G.Supply33.line([[296,-66.03],[298.12,-66.2]],old.slice(4))
   }
  }
  // Match the first picking tour to the returned warehouse cart.
  const dock2=[296,-66.03]
  for(let j of a.tours)if(!feed.some(r=>r.id===j.owner)){
   const old=j.path.out
   if(gap(old[0],dock)<.01)j.path=G.Supply33.line([dock2,[298.12,-66.2]],old.slice(4))
   else if(gap(old.at(-1),dock)<.01)j.path=G.Supply33.line(old.slice(0,-4),[[298.12,-66.2],dock2])
  }
  for(let d of a.dispatch){
   const f=d.level,r=spec[f]
   if(!r){asked.push({level:f,reason:'화물 승강기 경로 없음',from:d.from});continue}
   const beg=d.to+.96,minutes=(r.route.m/1.11+.28)*sec,arr=beg+minutes,back=arr+2.28,home=back+minutes
   defer('warehouse',d.to+2,back)
   rows.push(trip(f,'E2:'+f,beg,arr,back,home,0xb9834d,d))
   a.ready=max(a.ready,back)
   a.at(beg,'porter34',()=>a.emit('push34',{level:f,n:book.count('porter:'+f),stop:r.stop}))
  }
 }
 // Install at creation. Supply33 sorts its agenda immediately after onPlan.
 ;(a.onPlan??=[]).unshift(plan)
 function frame(f,tm=a.now){
  let j
  if(f==='B1'){
   j=rows.find(t=>t.level===f&&tm<t.home) || rows.filter(t=>t.level===f).at(-1)
  }else j=rows.find(t=>t.level===f&&tm>=t.beg-1.25&&tm<t.home+1.25)
  if(!j)return null
  const p=j.read(tm)
  if(f==='B1'){
   if(p.stage==='park'||tm<j.beg)p.load=false
   for(const r of rows){
    if(r.level!=='B1'||tm<r.arr||tm>=r.beg+22)continue
    const v=r.read(r.arr)
    const end=r.beg+22,t=tm-r.arr,up=ease(t/.77),slide=ease((t-.52)/1.18),last=ease((tm-end+1.4)/1.4)
    // One sealed carton, using existing adjustable transfer plate to raise it
    // to the bench, then slide it onto the warehouse trolley.
    let x=mix(v.x,296,slide),z=mix(v.z,-67.44,slide),h=mix(.383,1.038,up)
    x=mix(x,296,last);z=mix(z,-66.03,last)
    h=mix(h,.383,ease((tm-end+.71)/.71))
    p.receipt={x,z,h,id:r.key,colour:v.colour,angle:mix(v.yaw,PI/2,slide),slide,last}
    if(r===j)p.load=false
   }
  }
  return p
 }
 // Use this view adapter only while drawing. Non-visible floors only run the ledger.
 function sceneFrame(f,tm=a.now){
  let b=a.frame(f,tm)
  if(f==='B1'){
   b.lift=b.lift.filter(l=>!rows.some(j=>j.key===l.id&&tm>=j.beg-1e-7))
   for(const lift of b.lift)if(rows.some(j=>j.key===lift.id)){
    // The bottom of the load meets the trolley platform at 25.1 cm.
    lift.y-=.049*ease((.65-lift.y)/.32)
   }
   for(const c of b.carts)if(c.load&&!c.waste){
    const source=rows.find(j=>j.level==='B1'&&j.key===c.owner)
    if(source){c.carton34=source.colour;c.load=false}
   }
   for(let c of b.carts)if(c.park&&gap([c.x,c.z],dock)<.03){c.x=296;c.z=-66.03;c.yaw=PI/2}
   // Shared inspection operator and tools. The worktop and carton already exist.
   // Keep job keys for the moments17_06 row lookup. render() only drops redundant props.
  }
  return b
 }
 const proxy=Object.create(a)
 Object.defineProperty(proxy,'frame',{value:sceneFrame})
 a.cart34={rows,asked,frame,proxy}
}


// Single stance -> consecutive planted steps -> double stance. Anchors are
// sampled in world space, not rotated around the hip at a bend.
const diff=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,m=1)=>a.map((v,i)=>v+m*b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0)
const unit=a=>{let s=hypot(...a)||1;return a.map(v=>v/s)}
const across=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const norm=(a,n)=>unit(add(a,n,-dot(a,n)))
function limb(a,b){
 const y=unit(diff(b,a)),x=norm([1,0,0],y)
 return [x,y,across(y,x)]
}
function pose(p,opt={}){
 const M=G.Motions30
 const height=opt.height??(opt.stature||1)*1.70,k=height/1.70
 const N=Math.ceil(p.route.m/(.382*k))+1,t=p.go*N,step=min(N-1,floor(t)),u=t-step
 const base=[p.wx,0,p.wz]
 function foot(j,i){
  const w=p.route.atWalk((j-.5)/N),r=(i?1:-1)*.103*k
  return [w.wx+r*cos(w.yaw),.087*k,w.wz-r*sin(w.yaw),w.yaw]
 }
 function ankle(i){
  let j=step+((step-i)&1),s=foot(j,i),e=foot(j+2,i)
  const swing=j===step,v=swing?ease(u):0,point=lerp(s.slice(0,3),e.slice(0,3),v)
  point[1]+=.056*k*sin(PI*v)
  const yaw=turn(p.yaw,s[3])+turn(s[3],e[3])*v
  return {planted:!swing||v<.000001||v>.999999,world:point,at:M.localPoint(point,base,p.yaw),yaw}
 }
 const feet=[ankle(0),ankle(1)]
 // Keep a little flexion in the supporting knee. Adjust the hand IK in
 // the same frame before lowering the torso. Never move a planted foot.
 const sx=(opt.sex==='F'?.146:.17)*.505*k
 let drop=.012*k
 for(let i=0;i<2;i++){
  let f=feet[i].at,x=f[0]-(i?1:-1)*sx
  drop=max(drop,.925*k-f[1]-sqrt(max(.01,(.837*k)**2-x*x-f[2]**2)))
 }
 const pin=x=>({at:[x,1.006+drop,.298],reach:.104,weight:1,grip:.91,item:'trolley'})
 const t0=p.route.atWalk(cap(p.go+.62/p.route.m)),face=turn(p.yaw,t0.yaw)
 const a=M.sample('carry',2.86,{height,walk:true,sex:opt.sex||'M',
  targets:{R:pin(-.179),L:pin(.179),look:[.7*sin(face),1.14*k,1.63]}})
 a.tools=[];a.root.position=[0,-drop,0]
 for(let i=0;i<2;i++){
  const j=3+i*3,start=a.joints[j].position,f=feet[i],q=add(f.at,[0,1,0],drop)
  const axis=diff(q,start),l=hypot(...axis),n=unit(axis),up=.432*k,lo=.412*k
  const v=(up*up-lo*lo+l*l)/(2*l)
  const pole=norm([sin(f.yaw)+(i?1:-1)*.094,0,cos(f.yaw)],n)
  const knee=add(add(start,n,v),pole,sqrt(max(0,up*up-v*v)))
  a.joints[j].axes=limb(start,knee)
  a.joints[j+1]={position:knee,axes:limb(knee,q)}
  const c=cos(f.yaw),s=sin(f.yaw)
  a.joints[j+2]={position:q,axes:[[c,0,-s],[0,1,0],[s,0,c]]}
  a.feet[i?'L':'R']={...f,knee,ankle:q,reachError:max(0,l-up-lo)}
 }
 return a
}
function doorAdapter(handles,redraw=()=>{}){
 const owned=new Map()
 function set(a){
  const h=handles.find(h=>hypot((h.x??1e5)-a.x,(h.z??h.y??1e5)-a.z)<.06&&typeof h.setOpen==='function')
  if(!h)return false
  const prev=owned.get(h)
  if(!prev&&a.open<=0)return true
  const orig=prev&&abs(h.open-prev.last)<.001?prev.orig:h.open||0
  let v=max(orig,a.open)
  if(h.open!==v){h.setOpen(v);redraw()}
  if(a.open>0)owned.set(h,{orig,last:v});else owned.delete(h)
  return true
 }
 function dispose(){
  for(let [h,x]of owned)if(abs(x.last-h.open)<.001)h.setOpen(x.orig)
  owned.clear()
 }
 return {set,dispose}
}
// Optional service staff member, not added to the customer roster. One stable
// employee per route. The owner can instead pass an already reserved worker.
function makePorter(f,dress){
 const id=734000+(parseInt(f)||0)
 const a={id,todo:1,role:'staff',pose:10,blend:1,state:'idle',due:Infinity,side:1,target:null,goal:null,task:null,seatH:.451,
  floor:f,born:-999,chair:-1,exitChair:-1,foot:null,four:null,lock:null,pull4:null,motion4:null,actor4:null,
  frozen:0,blocked:0,walk:0,stash34:true,work6:'tech',work7:'tech',body6:'tech',sex17:'M',sit4:0,lift6:0}
 let key=id
 dress(a,'staff','A',()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296))
 a.stature=1.01
 return a
}
function present(p,a,here,px=300){
 Object.assign(a,{f:here,x:p.wx,px:p.wx,rx:p.wx,y:p.wz,py:p.wz,ry:p.wz,a:p.yaw,ra:p.yaw,pa:p.yaw,
  state:'idle',screenHeight:px,tier:px>255?2:px>42?1:0})
 return a
}
function paint(batch,row,p,a){
 const h=G.Routes33.floors[p.level].ground
 return G.Motions30.write(batch,row,pose(p,{stature:a.stature,sex:a.sex17}),[p.wx,h,p.wz],p.yaw,a,1,false)
}
function bind(api,T,scene,level,options={}){
 const s=api.cart34,S=G.Supply33
 if(!s)throw Error('Create supply with Cart34.install in plugins')
 const layer=S.view(T,scene)
 const doors=doorAdapter(options.handles||[],options.redraw)
 const missing=new Set(),silent=new Set()
 const empty=S.shapes();S.trolley(empty,0,0,0)
 // A stillage straddles the trolley bed. At unloading the tray is lifted
 // 64 mm and the wheels back out. Keep the delivery on its stand.
 const inbound=s.rows.find(r=>r.level===level&&level!=='B1')
 const arrival=inbound?.read(inbound.arr)
 function stillage(t,h){
  if(!arrival||t<inbound.beg-1.25)return
  const up=ease((t-inbound.arr)/2.26),g=S.shapes()
  const q=t<inbound.arr?p:arrival
  if(!q||t<inbound.arr&&(!ready||hidden))return
  const lift=.064*up
  for(const side of [-1,1]){
   const y=.269+lift,len=.035+(y-.035)*up
   g.box(0x83949e,.296*side,y-len*.5,0,.022,len,.266)
   g.box(0x425867,.296*side,y-len+.007,0,.026,.014,.281)
  }
  g.box(0x697983,0,.265+lift,0,.618,.025,.351)
  S.crate(g,[0,.408+lift,0],q.colour)
  S.crate(g,[0,.672+lift,0],q.colour)
  layer.add(g.list,[q.x,h,q.z],q.yaw)
 }
 const crateCount=(()=>{const g=S.shapes();S.crate(g,[0,0,0]);return g.list.length})()
 let p,actor,ready,hidden=false
 function scan(){
  p=s.frame(level)
  ready=true
  if(p)for(const g of p.gates){
   let ok=options.door?.(g)??doors.set(g)
   if(!ok&&g.open>.001){
    const id=[level,g.x,g.z].join('/')
    if(!missing.has(id)){missing.add(id);options.blocked?.(id,'door')}
    ready=false
   }
  }
  if(!p)doors.dispose()
  if(p&&options.free?.(p)===false)ready=false
  if(!ready)hidden=true
  if(!p||p.stage==='park'||p.stage==='ready')hidden=false
  return ready&&!hidden?p:null
 }
 // Call after moments.paint, before batch.update. Reserve one slot if the
 // engine culls by capacity. Never move an actor already owned by a shop.
 function before(ordered,here,px,dress,limit=Infinity,tiers){
  const v=scan()
  if(!v||!here||ordered.length>=limit)return false
  actor??=options.staff||makePorter(level,dress)
  if(ordered.includes(actor))return false
  present(v,actor,here,px)
  const group=2-actor.tier
  let i=ordered.findIndex(a=>a.tier<actor.tier)
  if(i<0)i=ordered.length
  ordered.splice(i,0,actor)
  if(tiers)tiers[group]++
  return true
 }
 function draw(batch,ordered,hooks={}){
  const f=api.now
  if(p?.tm!==f)scan()
  const i=actor?ordered.indexOf(actor):-1
  const q=layer.render(s.proxy,level,{...hooks,actor(j,o,...rest){
   if(j.place==='inspection')o.parts.splice(0,5+(j.key==='seal'?0:crateCount))
   return hooks.actor?.(j.carton34?{...j,load:true}:j,o,...rest)
  }})
  let changes=false
  for(const c of q.carts)if(c.carton34){
   const g=S.shapes();S.crate(g,[0,.383,0],c.carton34)
   layer.add(g.list,[c.x,G.Routes33.floors[level].ground,c.z],c.yaw)
   c.load=true;changes=true
  }
  if(p&&ready&&!hidden&&i>=0){
   paint(batch,i,p,actor)
   const h=G.Routes33.floors[level].ground
   layer.add(empty.list,[p.x,h,p.z],p.yaw)
   if(level==='B1'&&(p.load||p.receipt)){
    const g=S.shapes(),r=p.receipt
    if(r){
     S.crate(g,[0,0,0],r.colour)
     layer.add(g.list,[r.x,h+r.h,r.z],r.angle)
     // Transfer saddle stays under the carton until it meets the table.
     if(r.slide<1||r.last>0){
      const b=S.shapes();b.box(0x637b85,0,0,0,.436,.014,.333)
      layer.add(b.list,[r.x,h+r.h-.138,r.z],r.angle)
     }
    }else if(p.load){
     S.crate(g,[0,.383,0],p.colour)
     layer.add(g.list,[p.x,h,p.z],p.yaw)
    }
   }
  }
  if(inbound&&(i>=0||f>=inbound.arr))stillage(f,G.Routes33.floors[level].ground)
  if(changes||i>=0||inbound&&f>=inbound.arr)layer.end()
  return q
 }
 return {before,draw,scan,get worker(){return actor},get movement(){return p},get missing(){return [...missing]},layer,dispose(){doors.dispose();layer.dispose();actor=p=null}}
}

// ci/17 integration. One reference per live C; handles are released with the floor.
const levels=new Map
let active=null
function use(api){
 if(api&&(!api.cart34||typeof api.cart34.frame!=='function'))throw TypeError('Cart34.install required')
 active=api||null
}
function rec(C,f){
 const key=typeof f==='string'?f:f+'F'
 let v=levels.get(key)
 if(!v||v.C!==C)levels.set(key,v={C,handles:[],f:key})
 return v
}
function release(C){
 for(const [f,v] of levels)if(v.C===C)levels.delete(f)
}
function enabled(){
 return !!active&&(!G.location||new URLSearchParams(G.location.search).get('people')==='1')
}
function addLeaf(C,f,x,z,w,move){
 const v=rec(C,f)
 let d={x,z,w,open:0,kind:'staff',setOpen(n){
  n=cap(n);if(abs(n-d.open)<.000001)return
  d.open=n;move(n)
 }}
 v.handles.push(d);return d
}
// Called while creating slice meshes, before pack11. Retain the original
// vertices, material, pull and upper cap. The wall, sign and jambs stay fixed.
function card(C,f,x,y,a,children){
 if(!enabled())return
 const v=spec[f+'F'],X=260+x,Z=18-y
 const door=v?.doors.slice(1).find(d=>hypot(X-d[0],Z-d[1])<.012)
 if(!door||abs(X-328.15)<.01)return
 const w=door[2],u=cos(a),t=-sin(a),parts=[]
 for(const m of children){
  if(!m.isMesh||!m.userData.block)continue
  const ox=m.position.x,oz=m.position.z,dx=ox-x,dz=oz+y
  if(abs(u*dx+t*dz)>=w*.5-.043||abs(-t*dx+u*dz)>.114||m.scale.x>w-.002)continue
  if(m.scale.y<.1&&m.scale.x<w*.5)continue
  m.userData.live11=true
  parts.push({m,ox,oz})
 }
 if(!parts.length)return
 const sign=(abs(u)>.5?u:t)>0?1:-1
 return addLeaf(C,f,X,Z,w,q=>{
  for(const {m,ox,oz}of parts){
   m.position.x=ox+sign*(w+.04)*u*q;m.position.z=oz+sign*(w+.04)*t*q
   m.updateMatrix();m.userData.rewrite?.()
  }
 })
}
// 8/9F secondary panel belongs to unit*.solid, not C.doors. Change the two
// instance transforms in-place. Invalidate the instance writer's slot cache.
function slide(C,f,q,solid){
 if(!enabled()||abs(q.x-68.15)>.01||abs(q.y-61.2)>.01||!q.slide)return
 const parts=[solid.at(-4),solid.at(-2)]
 if(!parts.every(o=>o?.m?.elements&&o.ctr))return
 const where=parts.map(o=>o.m.elements[12])
 return addLeaf(C,f,260+q.x,18-q.y,q.w,t=>{
  parts.forEach((o,i)=>{
   o.m.elements[12]=o.ctr.x=where[i]+(q.w+.04)*t;o.last=-1
  })
 })
}
// Before lift18 computes its existing bay/rig/slides. Use the existing E2 car.
// Fade from/to its unloaded timetable while its landing doors are closed.
function freight(f,id,car,h){
 if(G.Day33?.lift35?.deliveries&&id==='E2.화물 EV'){const ctx=levels.get(f)||rec(null,f);if(ctx)ctx.car=car;return}
 if(!enabled()||id!=='E2.화물 EV'||!spec[f]||f==='B1')return
 const r=active.cart34.rows.find(q=>q.level===f)
 if(!r)return
 const tm=active.now,lead=sec*19
 if(tm<r.beg-lead-1.25||tm>r.home+1.25+lead)return
 const q=min(ease((tm-r.beg+lead+1.25)/lead),ease((r.home+1.25+lead-tm)/lead))
 const ctx=levels.get(f)||rec(null,f)
 if(ctx)ctx.car=car
 if(q<1){
  car.open*=1-ease(q/.05)
  car.h=mix(car.h,h,ease((q-.05)/.95))
 }else{
  car.h=h;car.open=r.read(tm).gates[0].open
 }
}
function stage(C,level){
 if(!enabled())return false
 const v=levels.get(level)
 if(v&&!v.C)v.C=C
 if(!v||v.C!==C)return false
 const p=active.cart34.frame(level)
 let redraw=false
 for(const d of v.handles){
  const angle=p?.gates.find(g=>!g.ev&&hypot(d.x-g.x,d.z-g.z)<.02)?.open||0
  if(abs(d.open-angle)>.000001){d.setOpen(angle);redraw=true}
 }
 if(p)v.active=true
 else if(v.active){v.active=false;redraw=true}
 return redraw||!!p
}
function mount(T,scene,f,opt={}){
 if(!enabled()||!spec[f])return null
 const request=g=>{
  const v=levels.get(f)
  if(g.ev)return !!v?.car&&v.car.open+.025>=g.open
  return !!v?.handles.find(d=>hypot(d.x-g.x,d.z-g.z)<.02&&d.open+.025>=g.open)
 }
 return bind(active,T,scene,f,{door:request,...opt})
}
function running(f){return enabled()&&active.cart34.rows.some(q=>q.level===f&&active.now>=q.beg-1.25)}
G.Cart34={running,spec,course,install,pose,bind,doorAdapter,makePorter,present,paint,trip,use,stage,freight,card,slide,release,mount,
 get api(){return active}}
})(globalThis)
