function Home38Game(G){
'use strict'
const A=G.Audit36
if(!A?.on||A.flags.get('home38')==='0')return
const {max,min,abs,sin,cos,floor,hypot,atan2,PI}=Math,clamp=v=>min(1,max(0,v)),now=()=>A.now
const closing=k=>({'7F':1320,'13F':1290,'14F':1410,'15F':1410,'16F':1380})[k]||1200
const localTime=(k,m)=>m<1080?m:m-closing(k)+1200
const managed=k=>/^(B[12]|[1-9]F|1[0-7]F)$/.test(k)
const local=(k,m)=>managed(k)&&m>=600&&(m<closing(k)+112||/^[123]F$/.test(k)&&m<1550||H.live?.key===k&&m<1590&&H.live.pending?.())
const hours=A.hours,leave=A.leave
A.hours=(k,s)=>k==='16F'&&!s?[630,1350,1380]:hours.call(A,k,s)
A.leave=f=>f?.p?.home38?now()>=closing(f.key)-8:leave.call(A,f)
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),pos=a=>[a.x,a.y]
const prev=A.entry
A.entry=function(k,q){
 const cap=q.guests||320;prev.call(this,k,q)
 // 주차장 원도면(cars26/drive.bin)의 W1·W2 출입구 폭 1.8 m.
 if(k==='B2')for(const z of [-11,-15,-25.8])for(const item of [...q.D.items]){
  if(item[0]!=='wall'||abs(item[1]-270.5)>.002||abs(item[5])<1.56)continue
  const lo=item[2]-item[3]/2,hi=item[2]+item[3]/2
  if(z-.9<lo||z+.9>hi)continue
  const duplicate=item.slice()
  item[2]=(lo+z-.9)/2;item[3]=z-.9-lo
  duplicate[2]=(hi+z+.9)/2;duplicate[3]=hi-z-.9
  q.D.items.push(duplicate,['door',270.5,z,1.8,.12,1.5708,2.4,-1])
 }
 if(k==='4F')q.F.portals=q.F.portals.filter(o=>o.id!=='EV-C2') // 닫힌 유리 패널이 있는 4층은 옆 승강장으로
 if(k==='1F'){
  for(const list of Object.values(q.F))if(Array.isArray(list))for(const d of list)if(d?.kind==='info'){
   d.q[0]=300+Math.sign(d.q[0]-300)*.381
   d.q[1]=15.627
  }
  for(const c of q.D.chairs){
   if(abs(abs(c[0]-300)-.3)<.005&&c[1]===15){
    c[0]=300+Math.sign(c[0]-300)*.516;c[1]=15.03;c[4]=.392;c[5]=.412
   }
   if(abs(c[0]-319.627)<.01&&abs(c[1]-14.655)<.01){c[0]-=.46;c[1]+=.38}
  }
 }
 if(k==='B1'){
  for(const c of q.D.chairs)if(abs(abs(c[0]-300)-3.45)<.01&&abs(c[1]+49.035)<.01)c[1]=-50.245
  for(const c of q.F.counters)if([402,434].includes(+c.id)&&abs(c.staff[0]-300)<4)c.staff[1]=-49.44
 }
 if(local(k,now())){
  const p=q.F;p.closed36=false
  const clock=localTime(k,now())
  p.home38={start:clock,cap,empty:clock<630||clock>=1224}
  if(p.home38.empty)q.guests=cap
 }
 return q
}
// 마지막 손님이 늦은 경우 배속만 줄인다. 실제 보행 속도와 직원 승강기 운행 간격은 유지한다.
function lateShift(m){
 const v=H.live
 return v&&closing(v.key)===1200&&v.last>1241&&m>=v.last+1.65&&m<1270
}
function stools(d){
 if(d?.key!=='B1')return
 for(const o of d.objs||[])if([403,435].includes(+o.id)&&o.kind==='chair'&&abs(o.basis[1]-67.035)<.01){
  o.basis[1]+=1.21
  if(o.box?.length===4){o.box[1]+=1.21;o.box[3]+=1.21}
  if(o.poly)for(const p of o.poly)p[1]+=1.21
 }
}
const H=G.Home38={stage:5,lateShift,slow:m=>m>=1269||m<360,closing,localTime,managed,local,stools,attach,
 empty:f=>f.p.home38?.empty,opening:f=>f.p.home38&&now()<630,
 reserve:(f,p)=>f.p.home38&&localTime(f.key,now())>=1188&&(/^[WE][12]\.고객 EV( 1)?$/.test(p.id)||/^1[67]F$/.test(f.key)&&/^[AB]\./.test(p.id)),
 meal:f=>f.key==='B1'&&f.p.home38&&now()>=1170?.66*clamp(1-(now()-1170)/20):undefined,
 returning:a=>a.role==='guest'&&a.f?.p.home38&&localTime(a.f.key,now())>=1192&&!a.hand7&&!a.cart7&&!a.basket7&&!a.park7&&!a.s&&!a.tap7&&!a.fam6&&!a.hands7,
 shortTrip:a=>!!a.f?.p.home38&&localTime(a.f.key,now())>=1185,
 finalSale:(a,o)=>!!(a.f?.p.home38&&localTime(a.f.key,now())>=1200&&!o.food&&(a.hand7||a.basket7||a.cart7)),
 car(c,id,k,h){if(H.live?.key!==k||G.People6?.live?.key!==k)return false
  const u=H.live.cars.get(id);if(u==null)return false
  c.h=h;c.open=u;return true},
 staffGate(x,z){return H.live?.crew.some(a=>a.homeBody38&&a.state==='commute38'&&hypot(x-a.x,z-a.y)<1.96)},
 cover(k,x,z,m){if(!local(k,m)||H.live?.key!==k)return
  m=localTime(k,m)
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
// 직원용 여닫이판의 경첩을 중심으로 든다. 문설주와 고정 칸막이는 그대로 둔다.
const groundLeaves=new Set()
;(G.Left46??=[]).push(k=>{if(k==='1F')groundLeaves.clear()})// 문짝이 1층 장면 전체를 붙잡고 있던 것(12/28)
H.swingDoor=function(T,U,key,x,z,angle,w,ground=false){
 if(!U?.root)return false
 const p=new T.Group(),s=x<300?1:-1
 p.position.set(x-(ground?0:260)-s*cos(angle)*w/2,ground?.035:0,z-(ground?0:18)+s*sin(angle)*w/2)
 const pivot=new T.Group()
 p.rotation.y=angle;p.add(pivot)
 for(const [y,h,d,c]of [[.53,.8,.04,0x7b6047],[.956,.05,.06,0xb49354]]){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}))
  o.position.set(s*w/2,y,0);pivot.add(o)
 }
 U.root.add(p)
 const leaf={x,z,p,set:t=>pivot.rotation.y=t*s*PI/2}
 if(ground){groundLeaves.clear();groundLeaves.add(leaf)}
 else (U.leaves38??=[]).push(leaf)
 return true
}
H.swing=function(v){
 const C=G.B5?.C,k=v.key,U=C?.['unit'+parseInt(k)]
 if(k==='1F'){
  const up=H.staffGate(315.36,-5.69)
  C?.setSnackHatch1910?.(clamp((v.up38||0)+(up?.19:-.15)))
  v.up38=clamp((v.up38||0)+(up?.19:-.15))
 }
 if(!U&&k!=='1F')return
 if(k==='2F'&&!U.leaves38&&U.setDoor&&G.sectionFloors12?.[1]?.unit2){
  const p=G.sectionFloors12[1].unit2
  U.leaves38=p.items.filter(([,q])=>q.kind==='swing').map(([i,q])=>({x:q.x+260,z:18-q.y,set:t=>U.setDoor(i,t)}))
 }
 let changed=false
 for(const leaf of k==='1F'?groundLeaves:U.leaves38||[]){
  const t=leaf.t||0,next=clamp(t+(H.staffGate(leaf.x,leaf.z)?.19:-.13))
  if(t===next)continue
  leaf.t=next;leaf.set(next);changed=true
 }
 if(changed&&C){C.wakeWC193?.(true);if('dirty' in C)C.dirty=true}
}

function attach(S){
 const f=Object.values(S.frames)[0],P=f.p.home38
 if(!P)return
 const key=f.key,n=f.nav,crew=S.active.filter(a=>a.role!=='guest'),family=f.family6?.groups||[]
 const v=H.live={key,cars:new Map(),notes:[],crew,family,arrived:0,left:0,tick,face}
 v.pending=()=>S.active.some(a=>a.f===f||a.ride6||a.homeBody38||a.wc33)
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
 // 같은 프레임에서 보간하는 손님, 탑승객, 가족, 근무자가 모두 같은 바닥을 쓴다.
 // 지난 프레임의 발판을 먼저 예약한다. 앞사람이 움직이기 전에는 그 자리를 빼앗지 않는다.
 const cells=new Map(),actors=[],newcomers=[]
 const code=(x,z)=>floor(x)+floor(z)*1024
 function keep(b){
  const k=code(b.x,b.z)
  let bin=cells.get(k);if(!bin)cells.set(k,bin=[])
  bin.push(b)
 }
 function apart(a,x,z,y){
  const k=code(x,z)
  for(let i=k-1024;i<=k+1024;i+=1024)for(let j=i-1;j<=i+1;j++){
   const bin=cells.get(j);if(!bin)continue
   for(let t=0;t<bin.length;t++){
    const b=bin[t]
    if(a!==b&&abs(b.y-y)<.85&&(x-b.x)**2+(z-b.z)**2<.5001**2)return false
   }
  }
  return true
 }
 function delta(a,x,z){
  const dx=x-a.rx,dz=z-a.ry
  if(!dx&&!dz)return
  if(a.foot)for(const p of a.foot){p.x+=dx;p.y+=dz}
  if(a.four){a.four.sx+=dx;a.four.tx+=dx;a.four.sz+=dz;a.four.tz+=dz}
  a.rx=x;a.ry=z
 }
 function resetPose(){
  for(const b of actors)if(b.live)delta(b.a,b.rx,b.rz)
 }
 v.resetPose=resetPose
 // 문·계단은 닫힌 코어 지도의 일부다. 운행 중에만 해당 문턱과 계단 자체를 허용한다.
 function channel(a,X,Z,r,chair,nav){
  if(nav.free(X,Z,r,chair))return true
  const q=a.ride6?.port,car=a.staff38?.port||a.fam6?.car38
  const ramp=q?.type==='escalator'&&!q.door
  if(q?.stair&&(Z-q.path[0][1])*(Z-q.path.at(-1)[1])<=0)return abs(X-q.path[1][0])<.2 // 안 계단: 층이 다른 난간·바닥이 도면에서 겹쳐도 제 줄 안은 길(11·12층 물길 계단)
  if(!q&&!car&&!a.door7&&!a.slide7)return false
  const anchor=q?.path?.[1]||car?.end
  const near=anchor&&hypot(X-anchor[0],Z-anchor[1])<2.87
  if(!near&&!ramp&&!q?.door&&!a.door7&&!a.slide7)return false
  for(const o of nav.boxes[nav.bin(X,Z)]||[]){
   if(o.type==='chair'&&o.id===chair)continue
   const u=X-o.x,w=Z-o.y
   const dx=max(0,abs(o.c*u-o.s*w)-o.u),dz=max(0,abs(o.s*u+o.c*w)-o.v)
   if(dx*dx+dz*dz>=r*r)continue
   if(o.type==='door'&&(near||q?.door||a.door7))continue
   if(o.type==='core'&&(near||ramp||q?.door))continue
   // 14·15·17층은 닫힌 문판을 같은 중심과 길이의 wall과 door로 두 번 기록한다.
   if(o.type==='wall'&&near&&min(o.u,o.v)<=.016&&
    n.boxes[n.bin(X,Z)].some(d=>d.type==='door'&&abs(d.x-o.x)<.008&&abs(d.y-o.y)<.008&&
     abs(max(d.u,d.v)-max(o.u,o.v))<.008&&abs(d.c*o.c+d.s*o.s)>.999))continue
   if(o.type==='solid'&&ramp&&max(o.u,o.v)>=.75&&min(o.u,o.v)>=.44){
    const step=q.path.concat(q.path.slice(1).map((p,i)=>[(p[0]+q.path[i][0])/2,(p[1]+q.path[i][1])/2])).some(([x,z])=>abs(o.c*(x-o.x)-o.s*(z-o.y))<=o.u+.04&&abs(o.s*(x-o.x)+o.c*(z-o.y))<=o.v+.04)
    if(step)continue
   }
   if(a.slide7&&o.type==='solid'){
    // The stored carts share one solid navigation rectangle. Its own
    // entrance is usable while walking up to the exposed handle too.
    if(G.People40?.on42){
     const row=a.row7,rack=row?.yard
     if(rack&&row.busy===a&&abs(rack.x-o.x)<.001&&abs(rack.z-o.y)<.001&&
       abs(rack.w-2*o.u)<.001&&abs(rack.d-2*o.v)<.001&&
       abs((X-row.edge[0])*row.u[1]-(Z-row.edge[1])*row.u[0])<.21)continue
    }else if(a.cart7)continue
   }
   return false
  }
  return true
 }
 v.channel=channel
 // 2층 E1은 매대 사이 진입폭이 좁아 앞 승객이 문턱을 모두 벗어난 다음 순번을 부른다.
 v.canRide=q=>{
  if(key!=='2F'||!q.id.startsWith('E1.'))return true
  for(const a of S.riders)if(a.ride6?.port===q)return false
  return true
 }
 v.carPath=(a,q,pts,slot)=>{
  if(q.type!=='elevator')return pts
  const [,b,c]=q.path,dx=c[0]-b[0],dz=c[1]-b[1]
  const x=abs(dx)>abs(dz)?Math.sign(dx):0,z=x?0:Math.sign(dz)
  const at=(d,w=0)=>[b[0]+x*d+z*w,b[1]+z*d-x*w,0]
  // 앞·뒤 두 열. 문설주를 완전히 지난 뒤에만 선다.
  const i=slot||0,w=[0,-.55,.55,0,-.55,.55][i]||0
  return [[a.x,a.y,0],at(-.17),at(.71),at(i<3?1.72:1.095,w)]
 }
 // 계단의 높이는 예약한 보행 목표가 아니라 발이 실제로 도달한 디딤판에서 읽는다.
 function stepHeight(r,x,z){
  let best=Infinity,height=0
  for(let j=1;j<r.pts.length;j++){
   const p=r.pts[j-1],q=r.pts[j],u=q[0]-p[0],v=q[1]-p[1]
   const t=clamp(((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1))
   const d=(x-p[0]-t*u)**2+(z-p[1]-t*v)**2
   if(d<best){best=d;height=p[2]+(q[2]-p[2])*t}
  }
  return height
 }
 function collect(list,dt){
  cells.clear();actors.length=newcomers.length=0
  for(const a of list){
   if(!(a.f===f||a.ride6?.key===key||a.homeBody38)){if(a.tile38)a.tile38.live=false;continue}
   const b=a.tile38??={a,live:false}
   if(b.live){keep(b);actors.push(b)}
   else newcomers.push(b)
  }
  const cap=min(.258,max(.001,dt*2.03))
  for(const b of newcomers)actors.push(b)
  for(const b of actors){
   const a=b.a,first=!b.live
   let x=b.rx=a.rx,z=b.rz=a.ry,y=a.lift6||0
   // 의자를 빼고 앉고 일어나는 대본(seats9.js)과 앉아 있는 사람: 자리와 몸 방향을 그대로 둠(움직인 쪽으로 몸을 돌리면 등받이를 보고 앉음)
   if(a.seat9||a.sat9>=0&&a.chair===a.sat9){if(first||code(x,z)!==code(b.x,b.z)){b.x=x;b.z=z;keep(b)}b.x=x;b.z=z;b.y=y;b.seat=a.chair;b.angle=null;b.live=true;continue}
   const nav=a.homeBody38&&a.role!=='guest'?v.snav:n
   let chair=a.chair>=0?a.chair:a.prevChair
   // 앉았던 자리는 골반이 의자 밖에 나간 뒤에만 반납한다.
   if(!first&&b.seat>=0&&b.seat!==chair&&!nav.free(b.x,b.z,.25,chair))chair=b.seat
   b.seat=chair
   const r=chair>=0?(nav.tight(a.x,a.y,chair)?.17:.205):.25
   const ride=!!a.ride6||!!a.homeBody38||a.door7||a.slide7
   const free=(X,Z)=>ride?
    channel(a,X,Z,r,chair,nav)&&(first||channel(a,(X+b.x)*.5,(Z+b.z)*.5,r,chair,nav)):
    nav.free(X,Z,r,chair)&&(first||nav.line(b.x,b.z,X,Z,r,chair))
   if(!free(x,z)){
    if(free(a.px,a.py)){x=a.px;z=a.py}
    else if(free(a.x,a.y)){x=a.x;z=a.y}
   }
   const dx=first?0:x-b.x,dz=first?0:z-b.z,d=hypot(dx,dz)
   if(d>cap){x=b.x+dx/d*cap;z=b.z+dz/d*cap}
   if(!apart(b,x,z,y)||!free(x,z)){
    let found=false
    if(first){
     for(let j=1;j<=14&&!found;j++)for(let i=0;i<24;i++){
      const X=x+.072*j*sin(i*PI/12),Z=z+.072*j*cos(i*PI/12)
      if(apart(b,X,Z,y)&&free(X,Z)){x=X;z=Z;found=true;break}
     }
    }else{
     // 비켜 가는 걸음은 갈 자리에 정말 가까워지는 것만, 지난번 비킨 쪽부터(12/30). 전에는 옆으로 77도까지 내디뎌
     // 되레 멀어졌다가 다음 장에 반대쪽으로 돌아와, 앞사람 뒤에서 몸이 좌우로 20 cm 씩 떨고 고개가 휙휙 돌았음(10층 일행 115 '옆걸음').
     // 이미 남과 너무 붙어 있으면(둘이 엇갈려 그려짐) 어느 쪽으로든 벌어지게 둠
     const face=atan2(dx,dz),close=!apart(b,b.x,b.z,y)
     const L=min(cap,max(.045,d)),s=b.side38||1
     for(const l of [L,L*.54,L*.22,.006]){
      for(let t of [0,.32,-.32,.65,-.65,.99,-.99,1.29,-1.29,1.57,-1.57,1.91,-1.91]){
       t*=s
       const X=b.x+l*sin(face+t),Z=b.z+l*cos(face+t)
       if(!close&&hypot(b.rx-X,b.rz-Z)>d-.15*l)continue
       if(apart(b,X,Z,y)&&free(X,Z)){
        x=X;z=Z;found=true;if(t)b.side38=t<0?-1:1;break
       }
      }
      if(found)break
     }
     if(!found){x=b.x;z=b.z}
    }
   }
   if(globalThis.People40&&a.cart7?.follow40&&!first){[x,z]=People40.follow(a,b,x,z,free,(X,Z)=>apart(b,X,Z,y),nav,cap)}
   const ramp=a.ride6
   if(ramp?.out&&ramp.port.type==='escalator'&&!ramp.port.door){
    const h=stepHeight(ramp,x,z)
    y=first?h:b.y+max(-cap*.68,min(cap*.68,h-b.y))
    if(!first&&!apart(b,x,z,y)){x=b.x;z=b.z;y=b.y}
    a.lift6=y
   }
   delta(a,x,z)
   // 걷는 만큼 옮겨 갔을 때만 몸이 그쪽을 봄(22도까지는 셈이 정한 방향 그대로). 전에는 몇 mm 밀려도 몸이 그쪽으로 홱 돌았음(12/30)
   let angle=null;const gone=first?0:hypot(x-b.x,z-b.z)
   if(gone>max(1e-6,.3*dt)){const h=atan2(x-b.x,z-b.z),r=atan2(sin(a.ra-h),cos(a.ra-h));angle=a.ra=h+max(-PI/8,min(PI/8,r));b.hold48=.3}
   // 막 걷다 선 0.3초 동안은 몸이 천천히 돎(손잡고 걷는 아이가 한 박자 선 사이 홱 돌아 옆걸음처럼 보임, 7층 377)
   else if(!first&&b.hold48>0&&b.w48!=null){b.hold48-=dt;const r=atan2(sin(a.ra-b.w48),cos(a.ra-b.w48));angle=a.ra=b.w48+max(-2*dt,min(2*dt,r))}
   b.w48=a.ra
   if(first||code(x,z)!==code(b.x,b.z)){b.x=x;b.z=z;keep(b)}
   b.x=x;b.z=z;b.y=y;b.angle=angle;b.live=true
  }
 }
 function face(list,focus,dt,whole=dt){ // whole = 지난 그림 뒤 흐른 시간. 한 장이 0.25초를 넘어 나눠 불릴 때 마지막 조각만으로 재면 몸이 뒤처짐
  if(focus){
   for(const a of list){
    const b=a.tile38
    if(!b?.live)continue
    if(globalThis.People40&&a.cart7?.follow40){a.ra=a.cart7.follow40.w;continue}
    delta(a,b.x,b.z);if(b.angle!=null)a.ra=b.angle
   }
   return
  }
  for(const a of list)if(a.homeBody38){
   const u=a.p38=clamp((a.p38||0)+(dt||0)*8)
   const x=a.px+(a.x-a.px)*u,z=a.py+(a.y-a.py)*u
   S.updateMotion(a,x,z,dt||0,1,S.time);a.rx=x;a.ry=z;a.ra=a.a
  }
  collect(list,whole)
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
    const bend=(/^1[67]F$/.test(key)||globalThis.People40&&key==="12F"&&/^[AB]\./.test(q.id))?(q.id.endsWith('2')?-1:1):0
    const T=r=>{
     if(!bend||r<=1.05)return [b[0]+x*(r-.35),b[1]+z*(r-.35)]
     const h=r-1.05,R=.755,u=min(PI/2,h/R)
     return [b[0]+x*(.7+R*sin(u)),b[1]+bend*(R*(1-cos(u))+h-R*u)]
    },yaw=atan2(x,z)
    let r=.50;while(r<8.1&&free(T(r),ph?.36:.31))r+=.10
    if(r<(ph?2.66:2.21)||n.nearest(...T(1.45),.94)<0)continue
    if(globalThis.People40&&!fresh&&!People40.same(f,a,...T(min(2.1,r-1.45))))continue
    const cost=(fresh?-min(6,r):dist(pos(a),T(2.5)))+(/^[AB]\./.test(q.id)?0:1.7)+((index===1)===/^B\./.test(q.id)?0:.1)
    options.push({q,T,yaw,reach:r-.21,cost})
   }
   trip=options.sort((a,b)=>a.cost-b.cost)[0]
   if(!trip)return false
   for(const q of f.moves)if(q.id===trip.q.id)q.reserve38=g
   g.car38={end:trip.q.path[1]};g.landing38=trip.q.id;return true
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
   if(globalThis.People40)return People40.gather(from,d,safe)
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
   // 유모차는 손님 목록과 별개다. 대기 중에는 앞바퀴도 직전 이동 구간을 반납한다.
   if(ph?.cell38&&a.owned38){
    ph.cell38.px=ph.px=ph.x;ph.cell38.py=ph.py=ph.y
   }
   if(inside){
    if(t<tail+.9){v.cars.set(trip.q.id,clamp(1-(t-tail)/.85));return}
    unlock();inside=false;trip=null;init=false;begin=open=tail=0
   }
   const enter=P.start<630&&g.in38==null
   if(enter?m<start+.6+index*2.3:m<1192+index*3)return
   if(!init){
    if(!enter&&globalThis.People40?.on42)g.depart42=true
    if(!trip&&!pick(false)){
     // Another family may still have the only public lift. Approach
     // a free waiting point without taking its lift or entrance lane.
     if(!enter&&globalThis.People40?.on42&&!ph&&a.f===f&&!a.owned38&&!a.wc33){
      if(!g.foyer42){
       let best=Infinity
       for(const q of f.moves){
        if(!q.reserve38||!q.out||!q.path?.[1]||q.type!=='elevator'||!q.id.includes('고객'))continue
        for(const p of f.p.walk){
         const d=dist(p,q.path[1])
         if(d<4||d>9||d>=best||p.owner||!free([p[0],p[1]],.65)||!People40.same(f,a,p[0],p[1]))continue
         g.foyer42=p;best=d
        }
       }
      }
      const p=g.foyer42
      if(p&&dist(pos(a),p)>1.1&&(!a.goal||dist(a.goal,p)>.05)){
       S.release(a);S.go(a,'famWalk',[p[0],p[1],p[2],-1],10)
      }
     }
     return
    }
    g.foyer42=null
    if(!enter){
     const target=min(2.1,trip.reach-1.24),dest=trip.T(target)
     if(dist(pos(a),dest)>1.30||!n.line(a.x,a.y,...dest,.25)||who.some(b=>dist(pos(a),pos(b))>1.95)){
      if(a.state!=='famWalk'||!a.goal||dist(a.goal,dest)>.05){S.release(a);S.go(a,'famWalk',[...dest,trip.yaw+PI,-1],10)}
      return
     }
     if(globalThis.People40&&who.length===3)People40.lineUp(who,lane,target,trip,!!ph)
     else if(dist(pos(who[2]),dest)<dist(pos(who[1]),dest)){
      ;[who[1],who[2]]=[who[2],who[1]]
      if(ph)[lane[1],lane[2]]=[who[1],who[2]]
     }
     guide=who.map((b,i)=>[b,trip.T(target+i*.6)]);detach();s=target
    }
    init=true
   }
   if(guide){
    let ready=true,progress=false
    for(const [b,d] of guide){
     const len=dist(pos(b),d),p=gather(b,d)
     if(dist(pos(b),p)>.0001)progress=true
     if(len>.001)ready=false
     point(b,p,trip.yaw+PI)
     const cell=b.cell38??={lane38:g,role:b.role,id:b.id,state:b.state}
     Object.assign(cell,{x:b.x,y:b.y,px:b.px,py:b.py,stamp:b.stamp});n.insert(cell)
    }
    if(!ready){
     // After rounding a corner a child may now be ahead of the adult.
     // Reassign the three queue places if nobody can take the next step.
     // Body positions and the existing lift booking remain untouched.
     if(!progress&&!ph&&who.length===3&&globalThis.People40?.on42){
      People40.lineUp(who,lane,s,trip,false)
      if(guide.every(([b],i)=>b===who[i])){
       const missing=[]
       guide.forEach(([b,d],i)=>{if(dist(pos(b),d)>.001)missing.push(i)})
       if(missing.length>1){
        const [i,j]=missing
        ;[who[i],who[j]]=[who[j],who[i]]
        lane[i]=who[i];lane[j]=who[j]
       }
      }
      guide=who.map((b,i)=>[b,trip.T(s+i*.6)])
     }
     return
    }
    guide=null;who.forEach(b=>n.remove(b));place(s,true,false)
   }
   const id=trip.q.id
   if(!begin){begin=t;S.lift.call(id);v.cars.set(id,0);log('call',a.id,id)}
   if(t-begin<1.8)return
   if(!open){if(enter&&!place(-.726,false,true))return;open=t}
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
  const hatches=key==='10F'?[[271.35,-31.85],[270.9,-23.225],[326.55,-31.875],[329.1,-23.225],[268.8,-23.1],[331.2,-23.1]]:
   key==='11F'?[[291.5,-52.15],[308.075,-54.15]]:
   key==='1F'?[[315.375,-5.775]]:
   key==='8F'||key==='9F'?[[267.65,-4.65],[332.35,-4.65],[289.9,-56.35],[310.1,-56.35],[271.05,-31.5],[272.95,-31.5],[327.05,-31.5],[328.95,-31.5],[268.65,-23.05],[331.35,-23.05],[277.25,-1.4],[279.75,-1.35],[320.25,-1.35],[322.75,-1.35]]:[]
  const items=f.src.items.filter(i=>{
   if(i[0]==='door')return false
   if(i[0]==='solid'&&hatches.some(t=>t[0]===i[1]&&t[1]===i[2])&&(min(i[3],i[4])<=.101||key==='1F'&&i[3]===.75&&i[4]===1.15)){wings.push(i);return false}
   if(i[0]==='solid'&&i[6]===1&&((i[4]===.05&&i[3]>=.78&&i[3]<=1.25)||(B&&(i[3]===.89||i[3]===.78)))){wings.push(i);return false}
   return true
  })
  const nav=S.buildNav({...f.src,items},key),ports=[-1,1].map(s=>{
   const x=B?300+s*35.95:300+s*32.95,z=B?-40.3:-41.6,u=B?s:0,w=B?0:-1
   const at=(d,l=0)=>[x+u*d+w*l,z+w*d-u*l]
   const end=at(.61),j=nav.nearest(...end,1.6)
   return j<0||key==='16F'?null:{id:(s<0?'W3':'E3')+'.직원 EV',end,j,at,field:nav.flow(j),trips:[]}
  }).filter(Boolean)
  // B2·17F 도면에는 3호 직원 승강장이 없다. 도면에 실제 있는 승강기만 배차한다.
  if(!ports.length)for(const q of f.moves){
   if(q.type!=='elevator'||!q.out||!q.path)continue
   const [,b,c]=q.path,dx=b[0]-c[0],dz=b[1]-c[1],u=abs(dx)>abs(dz)?Math.sign(dx):0,w=u?0:Math.sign(dz)
   const at=(d,l=0)=>[b[0]+u*(d-.35)+w*l,b[1]+w*(d-.35)-u*l]
   const end=at(.78),j=nav.nearest(...end,1.8)
   if(j>=0)ports.push({id:q.id,end,j,at,field:nav.flow(j),trips:[]})
  }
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
     const x=o.x+dx,y=o.y+dy,k=x+512*y
     if(abs(x)>96||abs(y)>96||seen.has(k))continue
     seen.add(k)
     const p=[a.x+x*.055,a.y+y*.055]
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
  const brisk=v.last!=null&&(key==='B1'||key==='1F'||v.last>1241)
  const bank=[],jobs=[],stay=[],seen=new Set(),close=(p,r)=>(p[0]-r[0])**2+(p[1]-r[1])**2<.513**2
  for(const p of mesh.ports)p.trips=[]
  for(const a of crew){
   // 14·15층 일부 교대 인원은 자체 일정으로 이미 승강기 이동을 마쳤다.
   if(!a.f&&a.state==='outside'){log('prior-exit',a.id,a.transit?.port);continue}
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
    return samples([...q.pts,P.at(.06),P.at(-.47,l*.81),P.at(s<2?-1.59:-.89,l)],brisk?.197:.158)
   })
   for(let b=0;b<44;b++){
    const first=(brisk?37:65)+b*(brisk?43:47),until=first+32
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
  jobs.sort((a,b)=>key==='1F'?b.len-a.len:a.len-b.len).forEach(add)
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
    a.staff38=q;q.yaw=a.a;q.home=[a.x,a.y,a.a,a.chair]
    q.save={state:a.state,pose:a.pose,due:a.due,goal:a.goal,chair:a.chair,slot:a.slot,field:a.field}
    if(a.way7?.user===a){a.way7.user=null;a.way7=null}
    take(a);if(!inbound)point(a,q.home,q.yaw,true)
   }
   for(const q of f.cards||[])q.home38=()=>crew.some(a=>a.homeBody38&&hypot(q.x-a.x,q.z-a.y)<2.6)
   base=inbound?max(728,span+4):max(1235,v.last+1.65)
  }
  const stepRate=closing(key)===1200&&v.last>1241?.1872:.3
  let k=max(0,Math.round(inbound?base-(m-600)*8/.3:(m-base)*8/stepRate))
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
 if(P.start>=1224)tick(0)
 function tick(t){
  const m=localTime(key,now())
  if(G.MomBLD&&key.endsWith('F')&&(v.tempoBLD?.size||m>=1190&&m<1210))G.MomBLD.lastCall(v,f,S.active,m)
  if(v.snav)H.swing(v)
  for(const a of S.active)if(a.homeBody38){a.p38=0;a.px=a.x;a.py=a.y;if(a.cell38){a.cell38.px=a.x;a.cell38.py=a.y}}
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
    if(m>=1200&&a.f===f&&a.state==='stroll'&&a.hand7&&!a.s&&!a.sale7&&!a.cart7&&!a.basket7&&t>=(a.cash38||0)){
     a.cash38=t+3
     const checkout=f.shops.filter(o=>!o.food&&!o.shut&&o.sequence.includes('pay')&&o.queue?.length)
     if(checkout.length){S.release(a);if(!S.queue(a,null,checkout))S.walk(a)}
    }
    if(a.state==='eat'&&a.meal6){a.meal6.dry=false;if(a.end38&&a.due>t+16)a.due=t+12}
    if((a.state==='eat'||a.state==='sit'||a.state==='rest'||a.state==='chat')&&!a.end38&&Number.isFinite(a.due)){a.end38=true;a.due=min(a.due,t+3+(a.id*271%128)/10)}
   }
   if(m>=1197&&f.p.upper?.staffOnly){
    // 식사·상담 중에는 앉은 의자부터 정상적으로 빠져나온다.
    for(const a of crew)if(a.f===f){
     if(a.chair>=0&&!a.exit38){a.exit38=true;S.release(a);a.exitChair=a.chair;a.sat6=a.s=a.pair=null;S.walk(a)}
     if(a.chair>=0||a.exitChair>=0||!n.free(a.x,a.y,.25))count++
     else if(!a.held38){S.release(a);S.stop(a,'tidy38',10,Infinity);a.held38=true}
    }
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
// 지하 주차 보행. 차량 경로와 문·짐칸·좌석 애니메이션은 원래 시계를 쓴다.
// 먼저 선 자리와 직전 위치를 동시에 예약하고, 정산대·기둥 쪽으로는 비키지 않는다.
H.spaceGarage=(list,fixed,dt,t)=>{
 const v=[],step=min(.265,max(.001,dt*2.1))
 for(const a of list){
  if(a.mode26===1||a.mode26===2){a.pad38=null;continue}
  const p=a.pad38,b=p&&t-p.t<=max(.27,dt+.01)&&hypot(p.x-a.rx,p.z-a.ry)<1.8?p:null
  v.push({a,b,x:b?.x,z:b?.z})
 }
 // 기존 보행자를 먼저 이동시킨 뒤 새로 내린 사람을 놓는다.
 v.sort((i,j)=>Number(!i.b)-Number(!j.b))
 for(const s of v){
  const {a,b}=s,X=a.rx,Z=a.ry,l=b?hypot(X-b.x,Z-b.z):0
  let x=X,z=Z
  if(l>step){x=b.x+(X-b.x)*step/l;z=b.z+(Z-b.z)*step/l}
  const near=[]
  for(const o of v)if(s!==o&&abs(o.x-x)<1.6&&abs(o.z-z)<1.6)near.push(o)
  function clear(u,w,margin){
   for(const o of near)if((u-o.x)**2+(w-o.z)**2<.501**2)return false
   if(!fixed)return true
   for(let j=0;j<fixed.length;j++){
    const q=fixed[j]
    if(u>q[0]-margin&&w>q[1]-margin&&u<q[2]+margin&&w<q[3]+margin)return false
    if(b&&u+b.x>2*q[0]&&w+b.z>2*q[1]&&u+b.x<2*q[2]&&w+b.z<2*q[3])return false
   }
   return true
  }
  if(!clear(x,z,0)){
   if(b){
    const angle=atan2(X-b.x,Z-b.z)
    let best=(b.x-X)**2+(b.z-Z)**2+.001
    x=b.x;z=b.z
    for(const d of [step,step*.5,step*.2])for(const k of [0,.32,-.32,.65,-.65,1,-1,1.4,-1.4,1.62,-1.62]){
     const u=b.x+d*sin(angle+k),w=b.z+d*cos(angle+k),score=(u-X)**2+(w-Z)**2
     if(score<best&&clear(u,w,.035)){x=u;z=w;best=score}
    }
   }else{
    search:for(let i=1;i<13;i++)for(let j=0;j<24;j++){
     const u=X+i*.065*sin(j*PI/12),w=Z+i*.065*cos(j*PI/12)
     if(clear(u,w,.08)){x=u;z=w;break search}
    }
   }
  }
  s.x=x;s.z=z
  if(b&&hypot(x-b.x,z-b.z)>.00001)a.ra=atan2(x-b.x,z-b.z)
  if(a.foot)for(const f of a.foot){f.x+=x-X;f.y+=z-Z}
  a.rx=x;a.ry=z;a.pad38={x,z,t}
 }
}

// 심야 인원. 같은 경로를 정방향·역방향으로 걷고 양쪽 점검점에서 잠시 멈춘다.
H.dawn=m=>m>=1550||m<360
const garage38={"B2": [[[304.125, -34.625], [320.375, -34.625]], [[304.125, -28.875], [320.375, -28.875]]], "B3": [[[321.875, -43.875], [321.875, -28.625]], [[278.125, -43.875], [278.125, -28.625]]], "B4": [[[321.875, -43.875], [321.875, -28.625]], [[278.125, -43.875], [278.125, -28.625]]], "B5": [[[321.875, -43.875], [321.875, -28.625]], [[278.125, -43.875], [278.125, -28.625]]]}
const backup38={"B1":[[[281.1600036621094,-18.200000762939453],[297.1600036621094,-18.200000762939453]],[[301.6000061035156,-24.920000076293945],[317.6000061035156,-24.920000076293945]]],"1F":[[[281.7200012207031,-28],[281.7200012207031,-12]],[[309.44000244140625,-24.920000076293945],[309.44000244140625,-8.920000076293945]]],"2F":[[[273.0400085449219,-29.959999084472656],[273.0400085449219,-13.959999084472656]],[[326.79998779296875,-28.84000015258789],[326.79998779296875,-12.84000015258789]]],"3F":[[[272.760009765625,-29.959999084472656],[272.760009765625,-13.959999084472656]],[[320.6400146484375,-26.31999969482422],[320.6400146484375,-10.319999694824219]]],"4F":[[[288.1600036621094,-21.559999465942383],[288.1600036621094,-5.559999465942383]],[[318.3999938964844,-27.15999984741211],[318.3999938964844,-11.15999984741211]]],"5F":[[[273.0400085449219,-26.31999969482422],[273.0400085449219,-10.319999694824219]],[[320.6400146484375,-27.15999984741211],[320.6400146484375,-11.15999984741211]]],"6F":[[[278.0799865722656,-12.600000381469727],[278.0799865722656,3.3999996185302734]],[[320.6400146484375,-25.200000762939453],[320.6400146484375,-9.200000762939453]]],"7F":[[[279.4800109863281,-27.440000534057617],[279.4800109863281,-11.440000534057617]],[[325.67999267578125,-27.15999984741211],[325.67999267578125,-11.15999984741211]]],"8F":[[[273.0400085449219,-26.8799991607666],[273.0400085449219,-10.879999160766602]],[[320.3599853515625,-31.079999923706055],[320.3599853515625,-15.079999923706055]]],"9F":[[[279.4800109863281,-26.600000381469727],[279.4800109863281,-10.600000381469727]],[[320.6400146484375,-29.68000030517578],[320.6400146484375,-13.680000305175781]]],"10F":[[[279.4800109863281,-29.1200008392334],[279.4800109863281,-13.120000839233398]],[[325.67999267578125,-29.68000030517578],[325.67999267578125,-13.680000305175781]]],"11F":[[[278.3599853515625,-45.63999938964844],[278.3599853515625,-29.639999389648438]],[[322.0400085449219,-46.20000076293945],[322.0400085449219,-30.200000762939453]]],"12F":[[[278.3599853515625,-44.79999923706055],[278.3599853515625,-28.799999237060547]],[[321.4800109863281,-46.7599983215332],[321.4800109863281,-30.759998321533203]]],"13F":[[[277.239990234375,-44.2400016784668],[277.239990234375,-28.240001678466797]],[[321.760009765625,-44.52000045776367],[321.760009765625,-28.520000457763672]]],"14F":[[[273.0400085449219,-45.36000061035156],[289.0400085449219,-45.36000061035156]],[[308.32000732421875,-45.08000183105469],[324.32000732421875,-45.08000183105469]]],"15F":[[[276.9599914550781,-45.08000183105469],[292.9599914550781,-45.08000183105469]],[[306.0799865722656,-45.08000183105469],[322.0799865722656,-45.08000183105469]]],"16F":[[[269.9599914550781,-46.20000076293945],[285.9599914550781,-46.20000076293945]],[[304.67999267578125,-46.7599983215332],[320.67999267578125,-46.7599983215332]]],"17F":[[[282.8399963378906,-44.52000045776367],[298.8399963378906,-44.52000045776367]],[[302.44000244140625,-44.52000045776367],[318.44000244140625,-44.52000045776367]]]}
const routes38=new Map()
function rounds38(k,n){
 if(garage38[k])return garage38[k]
 if(routes38.has(k))return routes38.get(k)
 if(!n)return backup38[k]||[]
 const lines=[]
 for(let j=0;j<2;j++){
  const wish=j?311:289
  let best=-Infinity,chosen
  for(let i=0;i<n.N;i+=41){
   if(n.privy[i])continue
   const x=n.X[i],z=n.Y[i]
   if((x-300)*(j?1:-1)<1.05||!n.free(x,z,.33))continue
   for(const [u,w] of [[1,0],[0,1],[.7071,.7071],[.7071,-.7071]]){
    let d=0
    for(let t=1;t<=16;t++){
     const X=x+u*t,Z=z+w*t
     if((X-300)*(j?1:-1)<1.05||n.ids[n.grid(X,Z)]<0||n.privy[n.ids[n.grid(X,Z)]]||!n.line(x+u*d,z+w*d,X,Z,.33))break
     d=t
    }
    const score=d-.115*hypot(x+.5*u*d-wish,z+.5*w*d+20)
    if(d>=1&&score>best){best=score;chosen=[[x,z],[x+d*u,z+d*w]]}
   }
  }
  if(chosen)lines.push(chosen)
 }
 routes38.set(k,lines)
 return lines
}
H.rounds38=rounds38
H.night=(k,m,n=G.People6?.live?.sim?.frames?.[k]?.nav)=>{
 const sec=(m>=1550?m-1550:m+1440-1550)/.3
 return rounds38(k,n).map(([[x,z],[X,Z]],j)=>{
  const dx=X-x,dz=Z-z,length=hypot(dx,dz),time=length/(j?.78:1.1)
  const half=time+1.8,at=(sec+12.4*j)%(2*half),t=at%half
  const back=at>=half,u=clamp(t/time),dir=back?1-u:u
  return {staff:true,id:909000+j,x:x+dx*dir,z:z+dz*dir,yaw:atan2(dx,dz)+(back?PI:0),body:j?'clean':'security',act:j?'mop':'patrol',walk:t<time}
 })
}


// 00시 30분 막회 종료. 매점·검표·청소 인원도 영업 중 쓰던 번호로 같은 출구까지 걷는다.
// Cinema6의 좌석, 통로, 층간 계단, 빈 통 수거대, D2 출구가 한 좌표계다.
H.movie=function(w,T,helper,calculate){
 const {Route,shift,heading,locate,ease}=T,{toSeat,out,downstairs,pinch}=helper
 const end=G.Day33?.data?.cinema?.at(-1)?.[1]||1470
 const clock=()=>G.Day33?.minute??A.now, movieSeconds=()=>(clock()-end)/.12
 const holds={"7026":0.0,"7027":6.25,"6030":0.0,"5526":0.0,"7029":11.5,"6526":0.0,"7030":17.75,"5527":2.5,"6029":0.0,"7031":24.0,"6527":2.25,"6027":0.0,"5529":3.5,"6058":0.0,"6026":0.0,"5530":6.0,"6529":5.25,"31":15.5,"11":16.0,"21":6.0,"6530":14.25,"40":27.25,"10":29.75,"20":10.75,"30":23.75,"7052":35.0,"5552":34.5,"6055":0.0,"6552":28.5,"5533":30.75,"7054":42.5,"6054":18.25,"5534":33.75,"7055":48.75,"5554":43.75,"7056":55.0,"6554":31.25,"5555":46.25,"5573":56.25,"6573":40.75,"6052":31.0,"5536":47.0,"6555":37.75,"6051":34.25,"6574":48.0,"13":63.75,"41":66.25,"23":44.5,"5537":56.0,"12":72.0,"22":53.5,"32":50.25,"7076":73.25,"5558":71.25,"5576":82.0,"7077":79.5,"6576":55.25,"5559":78.25,"7078":85.75,"5577":89.0,"6558":52.25,"6577":61.75,"6077":55.5,"7080":91.0,"5561":84.0,"6076":62.5,"5562":86.75,"6106":0.5,"5580":97.0,"6598":70.5,"15":104.25,"6105":75.5,"5563":99.75,"5581":110.0,"6580":67.5,"42":95.75,"6074":72.5,"14":117.5,"6599":79.0,"6073":75.5,"7101":102.75,"6581":76.0,"5565":111.5,"5583":122.0,"7102":109.0,"5601":129.25,"6102":86.25,"5566":123.0,"5584":133.75,"7103":115.25,"6601":84.25,"5602":140.5,"6101":88.5,"6602":89.0,"5621":149.0,"6621":98.5,"6130":97.25,"6099":100.5,"17":151.5,"43":120.0,"5587":146.5,"5605":153.25,"7123":127.75,"6098":95.25,"16":163.25,"6128":109.5,"36":99.75,"5588":158.75,"7124":134.0,"5606":165.5,"5624":175.5,"6127":112.75,"6605":98.5,"6624":108.75,"6606":107.25,"5590":168.0,"5608":174.75,"7127":138.25,"7128":144.5,"5609":177.25,"5627":187.25,"5645":197.25,"6645":121.0,"6124":112.75,"5628":193.5,"6627":118.0,"6123":154.0,"6646":129.75,"5646":203.5,"6153":148.0,"6628":126.75,"44":148.75,"6152":186.5,"5612":193.5,"7148":156.5,"5630":203.5,"6121":187.5,"5648":214.0,"7149":162.75,"6648":137.0,"5613":204.0,"5631":214.0,"7150":169.0,"5649":224.0,"6630":136.0,"6649":148.75,"6149":206.0,"7152":174.25,"6148":206.0,"5634":219.25,"5652":229.25,"45":180.25,"5635":225.5,"5653":235.5,"6652":148.75,"7171":188.0,"6146":219.25,"5670":245.25,"6145":222.25,"6653":153.0,"5637":235.25,"5671":252.0,"5655":249.0,"7174":192.25,"5638":245.25,"5656":255.25,"7175":198.5,"5674":263.25,"5675":265.75,"5659":262.75,"46":201.75,"5660":265.25,"7196":209.5,"5677":274.5,"7197":215.75,"5678":277.0,"5662":274.0,"7199":221.0,"7200":227.25,"5681":280.5,"47":232.75,"5682":283.0,"7220":240.25,"7221":246.5,"7222":252.75,"7224":258.0,"7242":264.25,"7243":270.5,"7244":276.75,"7246":282.0,"7247":288.25,"7265":300.0,"7267":305.25,"7268":311.5,"7269":317.75,"7271":323.0,"7272":329.25,"7289":342.0,"7290":348.25,"7291":354.5,"7293":359.75,"7294":366.0,"7296":371.25,"201":324.0,"202":256.0,"203":188.0,"204":399.0,"100":511.0,"101":513.0,"102":515.0,"103":517.0,"104":519.0,"7902":521.0},queue=[]
 const guests=w.people.filter(a=>a.role==='guest'&&a.chair)
 const crew=w.people.filter(a=>a.role!=='guest')
 function tag(r,src){
  r.exit='D2';r.profile=src.profile;r.src38=src
  for(const step of r.steps)if(step.walk>0)step.yaw=heading(step.p,step.q)
  r.stamp();queue.push(r)
 }
 function walkout(r){
  r.via([47.13,12.11],[43.36,12.02],[41.54,11.83],[41.42,7.25],[37.91,6.11])
  r.mark('D2').via([37.25,3.42],[37.45,-3.35],[37.5,-8],[37.05,-11],[37.05,-15])
 }
 for(const src of guests){
  const g=src.group,[row,x,y,h]=src.chair,p=[x-(g===4?0:.049),y+(g===4?.044:0),h]
  const r=new Route(src.id,'guest',p,g)
  r.chair=src.chair;r.v=1.37
  if(!src.sitting36)r.pick('set')
  r.stay(1.2,'credits',g===4?T.N:T.W)
  toSeat(r,g,src.chair,true)
  out(r,g,false)
  // 빈손인 관객은 수거대 앞에 멈추지 않는다.
  if(src.sitting36){
   const d=r.steps.filter(s=>['release','drop'].includes(s.k))
   const at=d[0].a
   r.steps=r.steps.filter(s=>!d.includes(s))
   shift(r.steps.filter(s=>s.a>at),-1.73)
  }
  tag(r,src)
 }
 for(const src of crew){
  const g=src.group,r=new Route(src.id,src.role,src.steps[0].p,g);r.v=1.32
  if(src.id===7902){
   // 2관 안경 반납대에서 마지막 회차를 마치고 2관 수거대 옆 출구 통로를 쓴다.
   r.via([21.46,47.28],[21.44,14.04],[22.72,11.72],[26.02,9.11],[29.44,7.41],[34.4,6.65],[37.16,5.93])
   r.mark('D2').via([37.25,3.42],[37.45,-3.35],[37.5,-8],[37.05,-11],[37.05,-15])
  }else if(src.role==='cleaner'){
   r.pick('broom')
   const list=src.steps.slice(0,src.steps.findIndex(s=>s.k==='drop'))
   // 순찰하고 내려오는 지점까지 기존 궤적을 쓰고 빈 통 수거대 이후도 이어 간다.
   const m=T.H.halls[g-1],last=g===4?[m.aisle,32.29,7.014]:[m.first-1.56,m.aisle,m.base]
   let j=list.findLastIndex(s=>T.dist(s.q,last)<.02)
   if(j<0)throw Error('cleaner aisle '+g)
   r.steps=list.slice(0,j+1).map(s=>({...s}));shift(r.steps,-r.steps[0].a)
   r.p=r.steps.at(-1).q;r.t=r.steps.at(-1).b
   out(r,g,true)
  }else{
   if(src.role==='seller')r.via([56.34,23.69],[54.15,23.69],[52.13,23.69],[52.13,15.52],[48.2,15.52],[47.15,14.33])
   else if(src.id===103)pinch(r.via([42.04,55.94],[46.05,54.53],[46.05,49.15],[46.83,40.35],[47.15,26.04]),false)
   else if(src.id===104){
    r.via([48.12,15.75],[47.34,15.49],[47.33,14.24],[47.33,6.49],[50.23,6.49])
    helper.gate(r,false);pinch(r.via([49.96,25.63],[49.96,26.48],[47.13,26.48]),false)
   }
   else r.go(47.15,14.33)
   walkout(r)
  }
  tag(r,src)
 }
 if(calculate)return calculate(queue)
 for(const r of queue){
  const delay=holds[r.id]
  if(delay==null)throw Error('cinema seat '+r.id)
  shift(r.steps,delay);r.begin=delay;r.end=r.steps.at(-1).b
 }
 const old=w.at.bind(w),oldLight=w.light.bind(w)
 const stop=max(...queue.map(r=>r.end))
 w.light=(id,t)=>clock()<1340?oldLight(id,t):movieSeconds()<0?.053:.053+.347*ease(movieSeconds()/2)
 const locked=new Set()
 w.last38=queue
 w.at=t=>{
  const m=clock(),u=movieSeconds()
  if(m<1340){w.ran38=true;return old(t)}
  if(u>stop)return []
  const flow=w.ran38&&locked.size<guests.length?new Map(old(t).map(o=>[o.id,o])):null
  const result=[]
  for(const r of queue){
   if(u>=r.end)continue
   const guest=r.role==='guest',clean=r.role==='cleaner'
   if(u<r.begin&&clean)continue
   if(guest&&flow&&!locked.has(r.id)){
    const v=flow.get(r.id)
    if(!v||!v.sit||!['watch','settle','whisper','laugh','sip','credits'].includes(v.k)){
     if(v)result.push(v)
     continue
    }
    locked.add(r.id);r.profile=v.r.profile
   }
   const o=locate(r,max(u,r.begin),86400)
   if(!o)continue
   if(u<r.begin){
    o.k=guest?u<0?'watch':'credits':r.role==='seller'?'serve':'guide'
    o.speed=0;o.walk=0;o.yaw=guest?(r.group===4?T.N:T.W):r.src38.steps[0].yaw
   }else if(o.speed>0)o.yaw=o.q.yaw
   o.seatH=.475;o.sit=o.k==='stand'?1-ease(o.u):o.k==='credits'||o.k==='watch'?1:0
   const prev=r.frame38
   if(prev&&u>prev.u&&u-prev.u<.5&&hypot(o.x-prev.x,o.y-prev.y)>.0001)o.yaw=atan2(o.x-prev.x,prev.y-o.y)
   r.frame38={x:o.x,y:o.y,u}
   o.level=o.h>4.9?2:1;result.push(o)
  }
  return result
 }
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
   const quick=G.MomBLD&&am&&id%100<15
   const d=am?stop+max(0,min(626,618+(id%100)*.16)-m)*4.05-max(0,m-release)*(quick?4.44:4.05):(m-start)*q.speed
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
  // 정문 앞 우산 거치대 6개(weather35.js docks, 폭 1.12 m): 길 자료에 없어 일행이 옆으로 서면 그대로 뚫고 지나갔음. 우산을 꽂고 뽑는 자리는 0.455 m 앞뒤라 걸리지 않음
  if(z>33.66&&z<34.44&&G.Weather35?.docks)for(const d of G.Weather35.docks)if(abs(x-d)<.74)return false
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
  // Project the same morning greeters as Day33Scene into the spacing grid.
  if(G.MomBLD?.atFront(m))for(const q of G.MomBLD.front(m)){
   let a=last.get(q.id);if(!a){a={};last.set(q.id,a)}
   a.seen=m;visitors.push({id:q.id,x:q.x,z:q.z,angle:q.yaw,moving:q.walk,actual38:a,q})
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
    const dx=x-a.x,dz=z-a.z,delta=hypot(dx,dz),step=min(delta,max(.001,dt)*(p.q?2.05:G.MomBLD&&p.in38&&p.home38%100<15&&m>=630?1.89:1.72))
    if(delta>step){x=a.x+step*dx/delta;z=a.z+step*dz/delta}
   }
   if(old&&z>69&&z<75.66&&G.Street26?.sim?.holdBLD?.(a.x,x))x=a.x
   if(!safe(x,z,null,.539)){
    let ok=false
    if(old){
     const dir=atan2(X-a.x,Z-a.z),L=dt*1.62
     for(const f of [1,.57,0]){for(const ang of taps){
      const u=a.x+L*f*sin(dir+ang),v=a.z+L*f*cos(dir+ang)
      if(!(v>69&&v<75.66&&G.Street26?.sim?.holdBLD?.(a.x,u))&&safe(u,v,null,f===0?.515:.528)){x=u;z=v;ok=true;break}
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
