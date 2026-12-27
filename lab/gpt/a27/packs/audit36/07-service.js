;(function(G){
const A=G.Audit36;if(!A?.on)return
// Keep separate engine state per recently visited floor. Never cache before/after an explicit time jump.
A.generation=0
const seek=A.seek
A.seek=(t,reset=true)=>{if(reset)A.generation++;return seek(t,reset)}
// 상층 승강기 문 한가운데의 구경·산책 지점을 비운다. 행동이 참조하는 자리 번호는 유지한다.
function clearLanding42(key,f){
 for(const door of f.portals){
  if(door.type!=='elevator'||!door.into)continue
  const [x,z]=door.into
  for(const p of f.look){
   if(f.roomNames[p[4]]!=='EV'||Math.hypot(x-p[0],z-p[1])>.8)continue
   // 두 문이 만나는 중간은 피하고 양 끝으로. 12층 W2·E2는 통로가 넓은 쪽만 쓴다.
   p[1]=z+(door.id.endsWith(' 1')?2.24:-2.24)
   p[2]=Math.atan2(door.path[0][0]-p[0],z-p[1])
  }
 }
 // 대기 줄과 겹치던 지점만 층별로 확인한 빈 격자로 이동. 대화하는 두 명은 함께 옮긴다.
 const move=(points,x,z,u,v)=>{
  if(points?.[0]?.[0]!==x||points[0][1]!==z)return
  for(const p of points){p[0]+=u-x;p[1]+=v-z}
 }
 const walk=(i,...xy)=>move([f.walk[i]],...xy)
 if(key==='12F'){
  move(f.pairs[6],287.88,-51.8,288.16,-55.16)
  walk(12,287.88,-51.8,288.72,-49.84)
  walk(34,311.96,-49.56,311.4,-49.56)
  walk(41,328.76,-26.88,327.08,-26.88)
 }else if(key==='13F'){
  walk(13,287.32,-54.6,287.32,-55.16)
  walk(16,287.6,-51.24,288.72,-50.4)
  walk(17,312.24,-49.56,311.4,-49.28)
  walk(51,312.8,-52.92,311.4,-52.92)
 }else{
  move(f.pairs[1],312.24,-53.2,311.96,-55.16)
  move(f.pairs[6],287.6,-55.72,287.88,-56.28)
  move([f.patrol?.[0]?.q],312.24,-53.2,311.68,-52.64)
  walk(4,312.24,-53.2,312.8,-56.56)
  walk(8,287.88,-51.8,288.44,-47.32)
  walk(15,312.52,-47.6,311.96,-46.76)
  walk(24,287.6,-47.88,287.6,-46.76)
 }
}
A.plans.push((key,q)=>{
 if(q.F.closed36)return
 let f=q.F,hosts=f.hosts??=[]
 if(key==='12F'||key==='13F'||key==='16F')clearLanding42(key,f)
 const pick=(x,z,duty,kind='guide')=>{
   const v=f.walk.filter(v=>![...hosts,...(f.patrol||[])].some(h=>Math.hypot(h.q[0]-v[0],h.q[1]-v[1])<1.2)&&!(f.keep6||[]).some(h=>Math.hypot(h[0]-v[0],h[1]-v[1])<1.25))
   v.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))
   if(!v.length)return
   const [X,Z,r]=v[0]
   hosts.push({q:[X,Z,r,-1],kind,duty36:duty,to:[X+.81*Math.sin(r),Z+.81*Math.cos(r),r+Math.PI,-1],room:-21})
 }
 if(key==='1F'){pick(296,-49,'쇼룸 상담');pick(304,-50,'쇼룸 안내');pick(310,9,'영화표 발권');pick(286,-5,'상영관 안내')}
 if(key==='B1'){pick(327,-38,'입고 안내','serve');pick(334,-33,'창고 확인','serve')}
})
// 수동 휠체어 발판의 바깥 모서리 (0.212, 0.4885)는 회전할 때 중심에서 53.26 cm.
// 사람과의 간격은 반지름 26.5 cm와 여유를 합쳐 82 cm로 둔다.
const wheel43={radius:.545,gap:.82}
A.wheel43=f=>f?.key==='12F'||f?.key==='17F'?wheel43:null
A.assign=(f,active)=>{
 if(f.p.upper?.staffOnly||f.p.closed36||f.key==='B2')return
 const free=active.filter(a=>a.role==='guest'&&a.f===f&&!a.s&&!a.pair&&!a.fam6&&!a.party29&&!a.trip&&!a.cart7&&!a.basket7&&!a.hand7&&a.state==='stroll'&&f.nav.free(a.x,a.y,.45))
 const room=A.wheel43(f)
 let j=0
 if(room){
   // 이미 다른 사람·가구에 가까운 손님 대신, 처음 길까지 열려 있는 손님을 먼저 고른다.
   const open=a=>f.nav.free(a.x,a.y,room.radius)&&!f.nav.near(a.x,a.y,a,room.gap)
   j=free.findIndex(a=>open(a)&&(!a.goal||f.nav.line(a.x,a.y,a.goal[0],a.goal[1],room.radius)))
   if(j<0)j=free.findIndex(open)
 }
 if(j>=0&&free.length){
   // 일행은 일반 보행과 다른 이동 후보를 고른다. 기존 일행 제약을 그대로 이어서 확인한다.
   if(room&&f.party29&&G.Audit37?.wheelStep43){
    const visits=f.visit36??={follow(){},regroup(){},tick(){},frame(){},paint(){},dispose(){}}
    const leash=visits.leash
    visits.leash=function(person,x,z){
     return leash?.call(this,person,x,z)||!G.Audit37.wheelStep43(person,x,z,room)
    }
   }
   const a=free.splice(j,1)[0];a.wheel36=a.wheelchair=true;a.speed=.71;a.hasBag=false;a.carry6=[];a.pose=11;a.sit4=1
 }
 for(let a of free.slice(0,2)){a.cane36=true;a.speed=.69;a.stride*=.86;a.carry6=(a.carry6||[]).filter(p=>p.side!==-1)}
}
A.service=(f,a,t,s)=>{
 if(!a||a.goal||a.dutyAt36>t||a.state!=='ready'||a.role!=='host'||a.station?.guest||!s)return false
 return Math.hypot(a.x-s.x,a.y-s.z)<25&&f.nav.free(s.x,s.z,.27)
}
const layers=new WeakMap()
A.accessibility=(T,scene,list,ground)=>{
 let d=layers.get(scene)
 if(!d){
  const group=new T.Group(),tire=new T.MeshStandardMaterial({color:0x222b35}),metal=new T.MeshStandardMaterial({color:0xa2b1b5,roughness:.55,metalness:.42}),fabric=new T.MeshStandardMaterial({color:0x214764})
  const box=(x,y,z,w,h,b,m,r=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,b),m);q.position.set(x,y,z);q.rotation.x=r;group.add(q)}
  const rings=[]
  box(0,.448,-.012,.47,.052,.42,fabric);box(0,.668,-.193,.465,.429,.05,fabric,-.12)
  for(let side of [-1,1]){
   const circle=(x,y,z,r,b,m)=>{
    const w=new T.Mesh(new T.TorusGeometry(r,b,7,28),m);w.position.set(x,y,z);w.rotation.y=Math.PI/2;group.add(w)
   }
   circle(side*.305,.31,-.062,.289,.021,tire)
   circle(side*.326,.31,-.062,.242,.008,metal)
   circle(side*.206,.087,.331,.069,.017,tire)
   const axle=new T.Group()
   axle.position.set(.30*side,.31,-.062);group.add(axle);rings.push(axle)
   for(let i=0;i<8;i++){let spoke=new T.Mesh(new T.BoxGeometry(.004,.568,.004),metal);spoke.rotation.x=i*Math.PI/8;axle.add(spoke)}
   box(side*.245,.48,-.03,.023,.31,.028,metal)
   box(side*.245,.623,-.006,.055,.036,.364,tire)
   box(side*.245,.622,-.209,.028,.652,.028,metal,-.13)
   box(side*.245,.946,-.323,.036,.04,.157,tire)
   box(side*.201,.28,.266,.023,.40,.024,metal,-.4)
   box(side*.12,.084,.404,.184,.024,.169,tire)
  }
  group.name='수동 휠체어';scene.add(group);d={group,rings};layers.set(scene,d)
 }
 const a=list.find(a=>a.wheel36);d.group.visible=!!a
 if(a){
  d.group.position.set(a.rx,ground,a.ry);d.group.rotation.y=a.ra
  if(d.last){const delta=Math.hypot(a.rx-d.last[0],a.ry-d.last[1]);if(delta<.6)for(const w of d.rings)w.rotation.x+=delta/.31}
  d.last=[a.rx,a.ry]
 }
}
A.releaseAccess=s=>{const d=layers.get(s);if(!d)return;d.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});d.group.removeFromParent();layers.delete(s)}
A.props36=(a,j,M,part,y,n,t)=>{
 if(a.cane36&&!a.sit4&&!a.target){
  let h=j*n+11*12,X=M[h+3]+.65*M[h+1],Y=M[h+7]+.65*M[h+5],Z=M[h+11]+.65*M[h+9]
  if(Y>y+.28){
   part(X,(Y+y)/2,Z,.022,Y-y,.022,a.ra,0x74432c)
   part(X,Y-.019,Z,.03,.034,.115,a.ra,0x433222)
   part(X,y+.023,Z,.032,.044,.032,a.ra,0x333433)
  }
 }
 if(a.restock36&&!G.Audit38B){
  let h=j*n+11*12
  part(M[h+3],M[h+7]-.094,M[h+11],.195,.158,.174,a.ra,0xb58b60)
 }
 if(a.f?.key==='7F'&&a.state==='eat'&&a.slot?.q){
  const [x,z,r]=a.slot.q
  const q=Math.min(1,Math.max(0,(t-a.since-.24)/.58))
  if(q>.01)part(x+Math.sin(r)*.451,y+.81+.14*(1-q),z+Math.cos(r)*.451,.215,.012,.134,r,0xf2ecda)
 }
}
})(globalThis)
