function Home38Game(G){
'use strict'
const A=G.Audit36
if(!A?.on||A.flags.get('home38')==='0')return
const {max,min,abs,sin,cos,floor,hypot,atan2,PI}=Math,clamp=v=>min(1,max(0,v)),now=()=>A.now
const managed=k=>/^(B1|[1-6]F|[89]F|1[012]F)$/.test(k),local=(k,m)=>managed(k)&&m>=600&&m<1320
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),pos=a=>[a.x,a.y]
const prev=A.entry
A.entry=function(k,q){
 const cap=q.guests||320;prev.call(this,k,q)
 if(k==='B1'){
  for(const c of q.D.chairs)if(abs(abs(c[0]-300)-3.45)<.01&&abs(c[1]+49.035)<.01)c[1]=-50.245
  for(const c of q.F.counters)if([402,434].includes(+c.id)&&abs(c.staff[0]-300)<4)c.staff[1]=-49.44
 }
 if(local(k,now())){
  const p=q.F;p.closed36=false
  p.home38={start:now(),cap,empty:now()<630||now()>=1224}
  if(p.home38.empty)q.guests=cap
 }
 return q
}
function stools(d){
 if(d?.key!=='B1')return
 for(const o of d.objs||[])if([403,435].includes(+o.id)&&o.kind==='chair'&&abs(o.basis[1]-67.035)<.01){
  o.basis[1]+=1.21
  if(o.box?.length===4){o.box[1]+=1.21;o.box[3]+=1.21}
  if(o.poly)for(const p of o.poly)p[1]+=1.21
 }
}
const H=G.Home38={stage:4,managed,local,stools,attach,
 empty:f=>f.p.home38?.empty,opening:f=>f.p.home38&&now()<630,
 reserve:(f,p)=>f.p.home38&&now()>=1188&&/^[WE][12]\.고객 EV( 1)?$/.test(p.id),
 meal:f=>f.key==='B1'&&f.p.home38&&now()>=1170?.66*clamp(1-(now()-1170)/20):undefined,
 returning:a=>a.f?.key==='B1'&&a.role==='guest'&&a.f?.p.home38&&now()>=1192&&!a.hand7&&!a.cart7&&!a.basket7&&!a.park7&&!a.s&&!a.tap7&&!a.fam6&&!a.hands7,
 shortTrip:a=>!!a.f?.p.home38&&now()>=1185,
 finalSale:(a,o)=>!!(a.f?.p.home38&&now()>=1200&&!o.food&&(a.hand7||a.basket7||a.cart7)),
 car(c,id,k,h){if(H.live?.key!==k||G.People6?.live?.key!==k)return false
  const u=H.live.cars.get(id);if(u==null)return false
  c.h=h;c.open=u;return true},
 staffGate(x,z){return H.live?.crew.some(a=>a.homeBody38&&a.state==='commute38'&&hypot(x-a.x,z-a.y)<1.96)},
 cover(k,x,z,m){if(!local(k,m)||H.live?.key!==k)return
  const u=abs((x*23+z*31)%1)
  if(m<630)return 1-clamp((m-624-2*u)/2.6)
  return H.live.last==null?0:clamp((m-H.live.last-2*u)/1.6)}
}
// 2층 원래 매대의 양쪽 날개를 돌린다. 8층은 고정 묶음 속 두 개의 쪽문을 같은 크기로 분리한다.
H.leaf8=function(T,U,root,x,y,w,d){
 const sign=x<40?1:-1,pivot=new T.Group()
 pivot.position.set(x-sign*w/2,0,-y)
 function piece(cx,cy,cz,a,b,c,color){
  const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshLambertMaterial({color}))
  m.position.set(cx,cy,cz);pivot.add(m)
 }
 piece(sign*w*.5,.5165,0,w,.967,d,0x756255)
 piece(sign*w*.91,.813,0,.055,.126,.086,0xb3945f)
 root.add(pivot)
 ;(U.leaves38??=[]).push({x:x+260,z:18-y,set:t=>pivot.rotation.y=-sign*PI*.5*t})
 return true
}
H.swing=function(v){
 const C=G.B5?.C,k=v.key,U=C?.['unit'+parseInt(k)]
 if(!U||k!=='2F'&&k!=='8F')return
 if(k==='2F'&&!U.leaves38&&U.setDoor&&G.sectionFloors12?.[1]?.unit2){
  const p=G.sectionFloors12[1].unit2
  U.leaves38=p.items.filter(([,q])=>q.kind==='swing').map(([i,q])=>({x:q.x+260,z:18-q.y,set:t=>U.setDoor(i,t)}))
 }
 let changed=false
 for(const leaf of U.leaves38||[]){
  const t=leaf.t||0,next=clamp(t+(H.staffGate(leaf.x,leaf.z)?.19:-.13))
  if(t===next)continue
  leaf.t=next;leaf.set(next);changed=true
 }
 if(changed){C.wakeWC193?.(true);if('dirty' in C)C.dirty=true}
}

function attach(S){
 const f=Object.values(S.frames)[0],P=f.p.home38
 if(!P)return
 const key=f.key,n=f.nav,crew=S.active.filter(a=>a.role!=='guest'),family=f.family6?.groups||[]
 const v=H.live={key,cars:new Map(),notes:[],crew,family,arrived:0,left:0,tick,face}
 const log=(type,id,r)=>v.notes.push([+now().toFixed(3),type,id,r])
 function take(a){
  if(a.f===f){n.remove(a);f.total--;a.f=null}
  S.release(a);a.owned38=true;a.homeBody38=null;a.target=a.goal=null;a.chair=a.prevChair=-1;a.due=Infinity
  a.pose=10;a.state='home38';a.sit4=a.fold5=a.exit5=a.free5=0;a.tray=false;a.motion4=a.four=a.foot=a.actor4=null
 }
 function put(a,p,yaw){a.owned38=false;a.homeBody38=null;S.spawn(a,f,[p[0],p[1],yaw,-1]);a.state='idle'}
 function point(a,p,yaw,first=false){
  const dx=p[0]-a.x,dz=p[1]-a.y,walk=!first&&hypot(dx,dz)>1e-6
  a.px=first?p[0]:a.x;a.py=first?p[1]:a.y;a.x=p[0];a.y=p[1];a.pa=a.a=walk?atan2(dx,dz):yaw
  if(first){a.rx=a.x;a.ry=a.y;a.ra=a.a;a.walk=0}
  a.goal=walk?[a.x+1.15*sin(a.a),a.y+1.15*cos(a.a),a.a,-1]:null;a.homeBody38=key
 }
 function face(list,focus,dt){
  for(const a of list){
   if(!focus&&a.homeBody38){
    const u=a.p38=clamp((a.p38||0)+(dt||0)*8)
    const x=a.px+(a.x-a.px)*u,z=a.py+(a.y-a.py)*u
    S.updateMotion(a,x,z,dt||0,1,S.time);a.rx=x;a.ry=z;a.ra=a.a
   }
   if(!focus){
    const dx=a.rx-a.lastX38,dz=a.ry-a.lastZ38
    a.lastX38=a.rx;a.lastZ38=a.ry
    a.face38=hypot(dx,dz)>1e-6?atan2(dx,dz):null
   }
   if(a.face38!=null)a.ra=a.face38
  }
 }
 // 같은 계단에 탄 앞사람까지의 남은 길이로 간격을 잰다. 시작점은 사람마다 다르다.
 function followRamp(a,r,x){
  const q=r.port
  if(!r.out||q.type!=='escalator'||!q.id.startsWith('ESC'))return x
  const end=r.l.at(-1)
  for(const other of S.riders){
   if(other===a)break
   const t=other.ride6
   if(t?.port!==q||t.done)continue
   const limit=end-(t.l.at(-1)-t.q)-.68
   x=min(x,max(r.q,limit))
  }
  return x
 }
 v.followRamp=followRamp
 const start=630+(parseInt(key)||0)*.45,ports=f.moves.filter(p=>p.into&&p.path)
 const ends=ports.filter(q=>key==='1F'?q.path[0][1]>31:q.type==='escalator'&&(key==='B1'?1:-1)*q.path[0][2]>0)
 const routes=ends.length?ends:ports.filter(q=>q.type==='elevator')
 let added=S.active.filter(a=>a.role==='guest'&&!a.fam6).length,nextAt=start,seq=0
 function arrive(m,t){
  if(P.start>=675||m<nextAt||m>690||added>=floor(clamp((m-start+.12)/44)*P.cap))return
  for(let i=0;i<routes.length;i++){
   const q=routes[seq++%routes.length]
   if(q.reserve38||q.rider||q.booked||q.free38>t||n.near(q.into[0],q.into[1],null,.77))continue
   const a=S.make(f,'guest',q.into)
   n.remove(a);f.total--;a.f=null;a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id}
   if(q.type==='elevator'){q.booked=a;a.port6=q;S.stop(a,'liftIn',10);a.due=t+45;S.lift.call(q.id)}
   else S.board(a,q,false)
   q.free38=t+(q.type==='escalator'?1.68:1.06);nextAt=m+.105;added++;v.arrived++;break
  }
 }
 function household(g,index){
  const a=g.lead,k=a.pram6,who=[a,...g.kids],ph=k?.head,lane=ph?[...who,ph]:who
  let trip,done=false,s=0,begin=0,open=0,tail=0,init=false,inside=false,guide
  function free(p,r=.28){if(!n.free(...p,r))return false;const h=n.bin(...p);for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++)for(const b of n.bins[j]||[])if(!lane.includes(b)&&b.lane38!==g&&dist(p,pos(b))<(laneCells.length?.512:.585))return false;return true}
  function pick(fresh){
   const options=[]
   for(const q of f.moves){
    if(!q.out||q.type!=='elevator'||!q.path||!q.id.includes('고객')||q.reserve38||q.load||q.rider)continue
    const [,b,c]=q.path,x=abs(b[0]-c[0])>abs(b[1]-c[1])?Math.sign(b[0]-c[0]):0,z=x?0:Math.sign(b[1]-c[1])
    const T=r=>[b[0]+x*(r-.35),b[1]+z*(r-.35)],yaw=atan2(x,z)
    let r=.50;while(r<8.1&&free(T(r),ph?.36:.31))r+=.10
    if(r<(ph?2.66:2.21)||n.nearest(...T(1.45),.94)<0)continue
    const cost=(fresh?-min(6,r):dist(pos(a),T(2.5)))+(/^[AB]\./.test(q.id)?0:1.7)+((index===1)===/^B\./.test(q.id)?0:.1)
    options.push({q,T,yaw,reach:r-.21,cost})
   }
   trip=options.sort((a,b)=>a.cost-b.cost)[0]
   if(!trip)return false
   for(const q of f.moves)if(q.id===trip.q.id)q.reserve38=g
   g.landing38=trip.q.id;return true
  }
  // 이미 매장 안을 걷던 가족은 각자의 현재 위치에서 차례대로 선다.
  // 앞사람의 몸을 직선으로 가로지르는 대신, 비어 있는 옆 칸으로 돌아 들어간다.
  function gather(b,d){
   const from=pos(b),stride=.102
   if(dist(from,d)<.001)return d
   function safe(p){
    if(!free(p,.25))return false
    for(const o of who)if(o!==b&&dist(p,pos(o))<min(.514,dist(from,pos(o))-.0001))return false
    return true
   }
   const direct=(p,a,r)=>[p[0]+sin(a)*r,p[1]+cos(a)*r]
   let a=atan2(d[0]-b.x,d[1]-b.y),l=dist(from,d)
   const q=direct(from,a,min(stride,l))
   if(safe(q))return q
   const open=[{x:0,y:0,p:from}],used=new Set([0])
   for(let i=0;i<open.length&&i<520;i++){
    const o=open[i]
    for(let [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
     const x=o.x+dx,y=o.y+dy,j=x+100*y
     if(abs(x)>20||abs(y)>20||used.has(j))continue
     used.add(j)
     const p=[from[0]+x*.078,from[1]+y*.078]
     if(!safe(p))continue
     const first=o.first||p
     if(dist(p,d)<l-.038||dist(p,d)<.067)return first
     open.push({x,y,p,first})
    }
   }
   return from
  }
  const laneCells=[]
  function clear(){for(const b of laneCells)n.remove(b);laneCells.length=0}
  function occupy(){
   clear();const stop=min(trip.reach,max(1.9,s+1.23))
   for(let d=.35;d<=stop+.2;d+=.35){const [x,y]=trip.T(d),b={x,y,px:x,py:y,role:'guest',state:'familyLane',lane38:g,id:-a.id,speed:0,chair:-1};n.insert(b);laneCells.push(b)}
  }
  function unlock(){clear();for(const q of f.moves)if(q.reserve38===g)q.reserve38=null;v.cars.delete(trip.q.id)}
  function detach(){if(ph)n.remove(ph);who.forEach(take)}
  function place(d,out,first){
   const yaw=trip.yaw+(out?PI:0),r=out?1:-1,L=[d,d+r*.60,d+r*1.20]
   if(ph)L.push(d-r*k.L)
   for(const h of L)if(!first&&h>.38&&!free(trip.T(h),.269))return false
   lane.forEach((b,i)=>{
    const p=trip.T(L[i])
    if(b!==ph)point(b,p,yaw,first)
    else{b.px=b.x;b.py=b.y;b.x=p[0];b.y=p[1];k.yaw=k.now=k.ry=k.was=yaw}
    if(L[i]>.22){const cell=b.cell38??={lane38:g,role:b.role,id:b.id,state:b.state};Object.assign(cell,{x:b.x,y:b.y,px:first?b.x:b.px,py:first?b.y:b.py,stamp:b.stamp});n.insert(cell)}else if(b.cell38)n.remove(b.cell38)
   });s=d;return true
  }
  if(P.start>=1224){detach();done=true}
  else if(P.start<630||P.start>=1188){
   if(pick(true)){detach();if(P.start>=630){place(min(5,trip.reach-1.25),true,true);occupy()}init=true}
   else{log('no-landing',a.id,key);if(P.start<630)detach()}
  }
  return (m,t)=>{
   if(done)return
   if(inside){
    if(t<tail+.9){v.cars.set(trip.q.id,clamp(1-(t-tail)/.85));return}
    unlock();inside=false;trip=null;init=false;begin=open=tail=0
   }
   const enter=P.start<630&&g.in38==null
   if(enter?m<start+.6+index*2.3:m<1192+index*3)return
   if(!init){
    if(!trip&&!pick(false))return
    if(!enter){
     const target=min(2.1,trip.reach-1.24),dest=trip.T(target)
     if(dist(pos(a),dest)>1.30||!n.line(a.x,a.y,...dest,.25)||who.some(b=>dist(pos(a),pos(b))>1.95)){
      if(a.state!=='famWalk'||!a.goal||dist(a.goal,dest)>.05){S.release(a);S.go(a,'famWalk',[...dest,trip.yaw+PI,-1],10)}
      return
     }
     if(dist(pos(who[2]),dest)<dist(pos(who[1]),dest)){
      ;[who[1],who[2]]=[who[2],who[1]]
      if(ph)[lane[1],lane[2]]=[who[1],who[2]]
     }
     guide=who.map((b,i)=>[b,trip.T(target+i*.6)]);detach();s=target
    }
    init=true
   }
   if(guide){
    let ready=true
    for(const [b,d] of guide){
     const len=dist(pos(b),d),p=gather(b,d)
     if(len>.001)ready=false
     point(b,p,trip.yaw+PI)
     const cell=b.cell38??={lane38:g,role:b.role,id:b.id,state:b.state}
     Object.assign(cell,{x:b.x,y:b.y,px:b.px,py:b.py,stamp:b.stamp});n.insert(cell)
    }
    if(!ready)return
    guide=null;who.forEach(b=>n.remove(b));place(s,true,false)
   }
   const id=trip.q.id
   if(!begin){begin=t;S.lift.call(id);v.cars.set(id,0);log('call',a.id,id)}
   if(t-begin<1.8)return
   if(!open){if(enter&&!place(-1.03,false,true))return;open=t}
   if(tail){
    const u=clamp((t-tail)/.85);v.cars.set(id,1-u)
    if(u>=1){
     for(const b of lane){n.remove(b);if(b.cell38)n.remove(b.cell38);b.homeBody38=null}
     v.left+=who.length;g.done38=m;log('family-out',a.id,id);unlock();done=true
    }
    return
   }
   const u=clamp((t-open)/.9);v.cars.set(id,u)
   if(u<1)return
   const goal=enter?min(3.7,trip.reach-(ph?k.L:.03)):-1.59
   if(place(s+max(-.115,min(.115,goal-s)),!enter,false)&&abs(s-goal)<.001){
    tail=t
    if(enter){
     for(const b of lane)if(b.cell38)n.remove(b.cell38)
     for(const b of who)put(b,pos(b),trip.yaw)
     for(const b of g.kids){b.state='famKid';b.due=Infinity}
     if(ph){n.insert(ph);ph.stamp=a.stamp}
     g.trail=who.slice().reverse().map(pos);g.next38();g.in38=m;log('family-in',a.id,id);inside=true
    }
   }
  }
 }

 // 직원 전용 출입구와 카운터의 여닫이판만 통로로 쓴다.
 let mesh,work,mode,lastTick=null,base=0
 const length=p=>p.slice(1).reduce((r,b,i)=>r+dist(b,p[i]),0)
 function samples(p,step){
  const len=length(p),cnt=max(1,Math.ceil(len/step)),out=[p[0]]
  let i=0,s=0
  for(let k=1;k<cnt;k++){
   const d=len*k/cnt
   while(i<p.length-2&&d>s+dist(p[i],p[i+1])){s+=dist(p[i],p[i+1]);i++}
   const a=p[i],b=p[i+1],u=clamp((d-s)/max(1e-9,dist(a,b)))
   out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])
  }
  out.push(p[p.length-1]);return out
 }
 function graph(){
  const B=key==='B1',wings=[]
  // 8층 도면에서 여닫이판은 10cm 두께의 축 정렬 상자로 기록된다.
  const hatches=key==='8F'?[[289.9,-56.35],[310.1,-56.35],[271.05,-31.5],[272.95,-31.5],[327.05,-31.5],[328.95,-31.5],[268.65,-23.05],[331.35,-23.05],[277.25,-1.4],[279.75,-1.35],[320.25,-1.35],[322.75,-1.35]]:[]
  const items=f.src.items.filter(i=>{
   if(i[0]==='door')return false
   if(i[0]==='solid'&&hatches.some(t=>t[0]===i[1]&&t[1]===i[2])&&min(i[3],i[4])<=.101){wings.push(i);return false}
   if(i[0]==='solid'&&i[6]===1&&((i[4]===.05&&i[3]>=.78&&i[3]<=1.25)||(B&&(i[3]===.89||i[3]===.78)))){wings.push(i);return false}
   return true
  })
  const nav=S.buildNav({...f.src,items},key),ports=[-1,1].map(s=>{
   const x=B?300+s*35.95:300+s*32.95,z=B?-40.3:-41.6,u=B?s:0,w=B?0:-1
   const at=(d,l=0)=>[x+u*d+w*l,z+w*d-u*l]
   const end=at(.61),j=nav.nearest(...end,1.6)
   return j<0?null:{id:(s<0?'W3':'E3')+'.직원 EV',end,j,at,field:nav.flow(j),trips:[]}
  }).filter(Boolean)
  return {nav,ports,wings}
 }
 function pathTo(a,{nav,ports}){
  const pts=[pos(a)]
  let id=nav.nearest(...pts[0],1.4,-1,.252)
  if(id<0){
   const list=[{x:0,y:0}],seen=new Set([0])
   for(let i=0;i<list.length&&id<0;i++){
    const o=list[i]
    for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
     const x=o.x+dx,y=o.y+dy,k=x+100*y
     if(abs(x)>38||abs(y)>38||seen.has(k))continue
     seen.add(k)
     const p=[a.x+x*.09,a.y+y*.09]
     if(!nav.free(...p,.255))continue
     const b={x,y,p,prev:o};list.push(b)
     id=nav.nearest(...p,.6,-1,.252)
     if(id>=0){for(let b0=b;b0.p;b0=b0.prev)pts.splice(1,0,b0.p);break}
    }
   }
  }
  if(id<0||!ports.length)return null
  const port=ports.reduce((a,b)=>a.field[id]<=b.field[id]?a:b)
  for(let h=id;;){
   pts.push([nav.X[h],nav.Y[h]])
   if(h===port.j)break
   let j=h
   for(let i=8*h;i<8*h+nav.deg[h];i++){
    const r=nav.links[i];if(port.field[r]<port.field[j])j=r
   }
   if(j===h)return null
   h=j
  }
  pts.push(port.end)
  const out=[pts[0]]
  for(let i=0;i<pts.length-1;){
   let j=min(pts.length-1,i+36)
   while(j>i&&!nav.line(...pts[i],...pts[j],.252))j--
   if(j===i)return null
   out.push(pts[j]);i=j
  }
  return {a,port,pts:out,len:length(out)}
 }
 // 같은 칸은 4명까지, 문턱은 한 명씩. 줄이 겹치면 다음 편까지 일하던 자리에서 기다린다.
 function schedule(mesh){
  const brisk=v.last!=null&&v.last>1246
  const bank=[],jobs=[],stay=[],seen=new Set(),close=(p,r)=>(p[0]-r[0])**2+(p[1]-r[1])**2<.538**2
  for(const p of mesh.ports)p.trips=[]
  for(const a of crew){
   const q=pathTo(a,mesh)
   if(q)jobs.push(q)
   else{stay.push(a);log('no-route',a.id,[a.x,a.y,a.state])}
  }
  const at=(p,j)=>p[max(0,min(j,p.length-1))]
  function add(q){
   if(seen.has(q))return
   seen.add(q)
   const r=samples(q.pts,.29)
   for(const t of jobs)if(!seen.has(t)&&r.some(p=>close(p,pos(t.a))))add(t)
   const P=q.port
   const opts=[0,1,2,3].map(s=>{
    const l=(s%2?1:-1)*.345
    return samples([...q.pts,P.at(.06),P.at(-.47,l*.81),P.at(s<2?-1.59:-.89,l)],brisk?.187:.158)
   })
   for(let b=0;b<32;b++){
    const first=(brisk?37:65)+b*47,until=first+32
    slot:for(let s=0;s<4;s++){
     const slot=b*4+s
     if(P.trips[slot])continue
     const p=opts[s],end=first+[0,8,13,21][s],start=end-p.length+1
     if(start<0)continue
     for(let j=0;j<=until;j++)if(bank[j]){
      const x=at(p,j-start)
      for(const other of bank[j])if(close(other,x))continue slot
     }
     Object.assign(q,{path:p,start,end,until,open:first-24,slot})
     P.trips[slot]=q
     for(let j=0;j<=until;j++)(bank[j]??=[]).push(at(p,j-start))
     return
    }
   }
   stay.push(q.a);log('no-slot',q.a.id,q.len)
  }
  jobs.sort((a,b)=>a.len-b.len).forEach(add)
  return {jobs:jobs.filter(q=>q.path),stay}
 }
 function shifts(m,inbound){
  if(!mode){
   mesh??=graph()
   v.schedule=work=schedule(mesh);v.snav=mesh.nav;v.wings=mesh.wings
   mode=inbound?'in':'out'
   const span=max(0,...work.jobs.map(q=>q.until))
   log('staff-'+mode,work.jobs.length,span/8)
   for(const q of work.jobs){
    const a=q.a
    q.yaw=a.a;q.home=[a.x,a.y,a.a,a.chair]
    q.save={state:a.state,pose:a.pose,due:a.due,goal:a.goal,chair:a.chair,slot:a.slot,field:a.field}
    if(a.way7?.user===a){a.way7.user=null;a.way7=null}
    take(a);if(!inbound)point(a,q.home,q.yaw,true)
   }
   for(const q of f.cards||[])q.home38=()=>crew.some(a=>a.homeBody38&&hypot(q.x-a.x,q.z-a.y)<2.6)
   base=inbound?max(728,span+4):max(1235,v.last+2.4)
  }
  let k=max(0,Math.round(inbound?base-(m-600)*8/.3:(m-base)*8/.3))
  if(lastTick!=null)k=inbound?max(k,lastTick-1):min(k,lastTick+1)
  for(const p of mesh.ports)v.cars.delete(p.id)
  for(const q of work.jobs){
   const a=q.a
   if(k>q.until){a.homeBody38=null;continue}
   const i=max(0,min(k-q.start,q.path.length-1))
   point(a,q.path[i],i===0?q.yaw:a.a,!a.homeBody38||lastTick==null)
   a.state=i===0?(inbound?'prepare38':'tidy38'):i===q.path.length-1?'staffCar38':'commute38'
   a.pose=i===0&&(inbound?m>622:m-v.last<4)?17:10
   a.target=a.pose===17?[a.x+.36*sin(q.yaw),a.y+.36*cos(q.yaw),1.02]:null
   if(k>=q.open&&k<=q.until)v.cars.set(q.port.id,clamp(min((k-q.open)/7,(q.until-k)/8)))
  }
  lastTick=k;return true
 }
 function restore(){
  for(const q of work.jobs){
   put(q.a,q.home,q.yaw);Object.assign(q.a,q.save);q.a.target=null
   if(q.a.slot)q.a.slot.owner=q.a
  }
  v.morning=work.jobs.map(q=>[q.a.id,q.port.id,q.start,q.until,q.pts])
  mode=null;work=null;lastTick=null
 }
 const groups=family.map(household)
 if(H.stage>=2&&P.start<630)shifts(P.start,true)
 function tick(t){
  const m=now()
  if(v.snav)H.swing(v)
  for(const a of S.active)if(a.homeBody38){a.p38=0;a.px=a.x;a.py=a.y}
  if(H.stage>=2){
   if(m<630||mode==='in'&&lastTick>0)return shifts(m,true)
   if(mode==='in')restore()
  }
  for(const g of groups)g(m,t)
  if(H.stage>=3)arrive(m,t)
  if(m>=1192&&H.stage>=2){
   let count=0
   for(const a of S.active){
    if(a.role!=='guest'||!(a.f||a.ride6||a.homeBody38||a.wc33))continue
    count++
    if(a.state==='eat'&&a.meal6){a.meal6.dry=false;if(a.end38&&a.due>t+16)a.due=t+12}
    if((a.state==='eat'||a.state==='sit'||a.state==='rest'||a.state==='chat')&&!a.end38&&Number.isFinite(a.due)){a.end38=true;a.due=min(a.due,t+3+(a.id*271%128)/10)}
   }
   if(!count&&m>=1200){
    if(v.last==null){v.last=P.start>=1224?1223:m;log('last',0,'closed')}
    return shifts(m,false)
   }
  }
  return false
 }
 return v
}
// StreetFoot 한 곳에서 횡단보도·승차 대기·입장 줄·귀가 행렬의 몸을 함께 그린다.
// 경로 양 끝은 출입문 안쪽과 도로 모형의 실제 경계이다.
H.quiet=()=>G.Day33&&(G.Day33.minute>=1300||G.Day33.minute<540)
H.front=function(living,person,ground,edges,actors){
 const paths=[],live=new Map()
 function route(side,x,i=-1){
  // 정문 앞 돌바닥에서 보폭, 걷는 속도, 보도의 합류 지점을 다르게 잡는다.
  // 잔디 경계 x292..308, z73을 넘긴 뒤에만 동서로 꺾는다.
  const corner=side<0?294.88:305.12,z=73.13
  const pts=[[x,26.1],[x,34.7],[corner,48.2],[corner,71.82],[corner+side*.35,72.76],[corner+side*1.22,z],[edges[+(side>0)],z]]
  if(i>=0){
   const t=i+(side>0?121:0),mix=j=>((t*17+j*29+t*t*7)%53)/52
   const A=1.02+5.98*mix(1),B=max(1.08,min(7.26,A+(mix(5)-.5)*3.2))
   const curb=73.41+1.25*mix(6)
   pts[1]=[x+(.5-mix(3))*.51,32.4+2.1*mix(4)]
   pts[2]=[300+side*A,43+6*mix(2)]
   pts[3]=[300+side*B,70+1.4*mix(7)]
   pts[4]=[300+side*(B+.22),72.96]
   pts[5]=[300+side*(B+.93),curb]
   pts[6]=[edges[+(side>0)],curb]
  }
  const len=[0]
  for(let j=1;j<pts.length;j++)len.push(len[j-1]+dist(pts[j],pts[j-1]))
  return {pts,len,L:len.at(-1)}
 }
 function sample(path,d){
  const {pts,len}=path
  let i=1
  while(d>len[i]&&i<len.length-1)i++
  let a=pts[i-1],b=pts[i],u=clamp((d-len[i-1])/(len[i]-len[i-1]))
  return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),atan2(b[0]-a[0],b[1]-a[1])]
 }
 for(const side of [-1,1]){
  const path=route(side,300+side*3.4)
  let start=1191.03+(side>0?.09:0)
  for(let i=0;i<80;i++){
   paths.push({id:730000+1000*(side+1)+i,path:route(side,300+side*3.4,i),speed:3.77+.54*((i*19+5)%31)/30,start,side,am:false})
   start+=i<42?.180+.012*((i*7)%4):.73+.084*((i*13)%5)
  }
  for(let i=0;i<50;i++){
   const stop=7.8+i*(i<24?1.04:1.1)
   paths.push({id:740000+1000*(side+1)+i,path,stop,release:630.02+(side===1?.13:0)+i*.084,side,am:true})
  }
 }
 function sideGap(q,p){return q.side*(q.path.pts.at(-1)[0]-p.actual38.x)}
 function move(m){
  for(const q of paths){
   const {am,id,path,stop,release,start}=q
   // 아침 맨 앞은 문 바깥 3.9m. 앞사람이 걸음을 뗀 다음 뒤에서 차례대로 좁힌다.
   const d=am?stop+max(0,min(626,618+(id%100)*.16)-m)*4.05-max(0,m-release)*4.05:(m-start)*q.speed
   let p=live.get(id)
   const linger=p&&p.actual38&&abs(p.actual38.t-m)<.8&&
    (am&&d<0&&p.actual38.z>26.8||!am&&d>path.L&&sideGap(q,p)>.18)
   if(!linger&&(d<0||d>path.L)){
    if(p){if(am&&d<0)A.entry36?.(p.actor);live.delete(id);living.delete(p)}
    continue
   }
   const [x,z,yaw]=sample(path,d)
   if(!p){
    p=person(x,z,am?yaw+PI:yaw,am?'opening38':'home38')
    p.home38=id;p.in38=am;p.actor.hasBag=!am&&id%5!==0
    live.set(id,p)
   }
   p.moving=abs(x-p.x)+abs(z-p.z)>1e-6
   p.x=x+(linger&&!am?q.side*1.25:0);p.z=z;p.y=ground(z);p.angle=am?yaw+PI:yaw
  }
 }
 const banks=new Map(),occupied=[],key=(x,z)=>floor(x)*256+floor(z)
 function put(a){
  const k=key(a.x,a.z);let bucket=banks.get(k)
  if(!bucket)banks.set(k,bucket=[])
  bucket.push(a);occupied.push(a)
 }
 // 실제 길 위의 위치를 기준으로 제동한다. 도로 신호를 따라 움직이는 보행자와 버스 손님 우선.
 function safe(x,z,me,r=.535){
  // 피할 때도 낮은 화단이나 등 뒤 유리로 밀려나지 않게 한다.
  if(z>67.75&&z<73.31&&(x>263.74&&x<292.27||x>311.73&&x<336.26))return false
  if(z>28.3&&z<30.27&&x>293&&x<307&&abs(abs(x-300)-3.4)>.705)return false
  const k=key(x,z)
  for(let u=-256;u<=256;u+=256)for(let w=-1;w<=1;w++){
   const list=banks.get(k+u+w)
   if(list)for(const a of list)if(a!==me&&(x-a.x)**2+(z-a.z)**2<r*r)return false
  }
  return true
 }
 const taps=[0,.33,-.33,.61,-.61,.87,-.87,1.18,-1.18,1.54,-1.54,1.99,-1.99,2.48,-2.48,PI]
 function space(m,dt,journey){
  move(m);banks.clear();occupied.length=0
  const visitors=[]
  for(const q of journey){
   let a=last.get(q.id);if(!a){a={};last.set(q.id,a)}
   a.seen=m
   visitors.push({id:q.id,x:q.x,z:q.z,angle:q.yaw,moving:q.walk,kind:q.act,actual38:a,q})
  }
  const order=[...visitors,...living]
  for(const [id,a]of last)if(a.seen!==m)last.delete(id)
  for(const p of order)if(p.actual38?.x!=null&&abs(p.actual38.t-m)<.8)put(p.actual38)
  let failed=0
  for(const p of order){
   const a=p.actual38??={},X=p.x,Z=p.z,old=a.x!=null&&abs(a.t-m)<.8
   if(old){const b=banks.get(key(a.x,a.z));b.splice(b.indexOf(a),1)}
   let x=X,z=Z
   if(old){
    const dx=x-a.x,dz=z-a.z,delta=hypot(dx,dz),step=min(delta,max(.001,dt)*(p.q?2.05:1.72))
    if(delta>step){x=a.x+step*dx/delta;z=a.z+step*dz/delta}
   }
   if(!safe(x,z,null,.539)){
    let ok=false
    if(old){
     const dir=atan2(X-a.x,Z-a.z),L=dt*1.62
     for(const f of [1,.57,0]){for(const ang of taps){
      const u=a.x+L*f*sin(dir+ang),v=a.z+L*f*cos(dir+ang)
      if(safe(u,v,null,f===0?.515:.528)){x=u;z=v;ok=true;break}
     }if(ok)break}
    }
    if(!ok){
     find:for(let r=.18;r<=8.4;r+=.10){
      const count=Math.ceil(PI*2*r/.15)
      for(let j=0;j<count;j++){const yaw=2*PI*j/count+p.id*.57,u=(old?a.x:X)+sin(yaw)*r,v=(old?a.z:Z)+cos(yaw)*r
       if(safe(u,v,null,.518)){x=u;z=v;ok=true;break find}
      }
     }
    }
    if(!ok)failed++
   }
   const dx=x-a.x,dz=z-a.z,walk=old&&hypot(dx,dz)>1e-5
   a.face=walk?atan2(dx,dz):p.angle;a.walk=old?walk:p.moving
   a.x=x;a.z=z;a.t=m;put(a)
  }
  return failed
 }
 const last=new Map()
 const stream={live,space,correct(list,t){
  for(const q of list){
   const a=last.get(q.id)
   if(!a||abs(a.t-t)>.12)continue
   q.x=a.x;q.z=a.z;q.yaw=a.face;q.walk=a.walk
  }
  return list
 }}
 H.street=stream
 return stream
}
}
Home38Game(globalThis)
