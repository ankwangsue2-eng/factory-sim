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
// 나머지 층도 사람은 같은 간격(0.82 m = 휠체어 0.7×1.1 m 의 앞 모서리 + 몸)으로 비켜 감. 벽 여유만 예전 값
const wheelAll={radius:.391,gap:.82}
A.wheel43=f=>!f?null:f.key==='12F'||f.key==='17F'?wheel43:wheelAll
A.assign=(f,active)=>{
 if(f.p.upper?.staffOnly||f.p.closed36||f.key==='B2')return
 const free=active.filter(a=>a.role==='guest'&&a.f===f&&!a.s&&!a.pair&&!a.fam6&&!a.party29&&!a.trip&&!a.cart7&&!a.basket7&&!a.hand7&&a.state==='stroll'&&f.nav.free(a.x,a.y,.45))
 const room=A.wheel43(f)
 // 휠체어 손님은 탈 수 있는 승강기와 이어진 쪽에서만 고름(12층은 동·서가 갈라져 있고 서쪽에는 손님 승강기가 안 서서, 문 닫은 뒤에도 못 나가고 남았음)
 const out43=a=>!f.nav.part||f.moves.some(q=>q.out&&q.type==='elevator'&&q.id.includes('고객')&&f.nav.same(a.x,a.y,q.out))
 let j=0
 if(room){
   // 이미 다른 사람·가구에 가까운 손님 대신, 처음 길까지 열려 있는 손님을 먼저 고른다.
   const open=a=>out43(a)&&f.nav.free(a.x,a.y,room.radius)&&!f.nav.near(a.x,a.y,a,room.gap)
   j=free.findIndex(a=>open(a)&&(!a.goal||f.nav.line(a.x,a.y,a.goal[0],a.goal[1],room.radius)))
   if(j<0)j=free.findIndex(open)
 }
 if(j>=0&&free[j]&&!out43(free[j]))j=-1
 if(j>=0&&free.length){
   // 일행은 일반 보행과 다른 이동 후보를 고른다. 기존 일행 제약을 그대로 이어서 확인한다.
   if(room&&f.party29&&G.Audit37?.wheelStep43){
    // 가짜 visit36 을 만들면 옷 입어 보기(outfit35)가 없는 함수를 불러 그 층 사람이 모두 꺼짐(지하 1층) → 따로 둠
    f.wheelLeash38=(person,x,z)=>!G.Audit37.wheelStep43(person,x,z,room)
   }
   const a=free.splice(j,1)[0];a.wheel36=a.wheelchair=true;a.carry6=null;tidy36(a);a.speed=.71;a.hasBag=false;a.pose=11;a.sit4=1
 }
 for(let a of free.slice(0,2)){a.cane36=true;a.speed=.69;a.stride*=.86;a.carry6=(a.carry6||[]).filter(p=>p.side!==-1)}
}
A.service=(f,a,t,s)=>{
 if(!a||a.goal||a.dutyAt36>t||a.state!=='ready'||a.role!=='host'||a.station?.guest||!s)return false
 return Math.hypot(a.x-s.x,a.y-s.z)<25&&f.nav.free(s.x,s.z,.27)
}
const layers=new WeakMap()
// 휠체어 손님: 손에 들던 가방·우산은 빼고 작은 가방 하나만 무릎 위에(휠체어와 같이 그림)
function tidy36(a){
 const strip=v=>v&&(v.가방||v.소품&&!/^(모자|안경)$/.test(v.소품.형))?{...v,가방:null,소품:v.소품&&/^(모자|안경)$/.test(v.소품.형)?v.소품:null,상태:v.상태==='팔걸이'?'착용':v.상태}:v
 let look=strip(a.look34)
 const none=[];Object.defineProperty(a,'carry6',{configurable:true,enumerable:true,get:()=>none,set(){}})
 Object.defineProperty(a,'look34',{configurable:true,enumerable:true,get:()=>look,set:v=>{look=strip(v)}})
}
// 스스로 밀기: 두 손이 바퀴 손잡이 테를 앞으로 밀고(반 바퀴 못 되게) 들어서 돌아옴. 서 있으면 팔걸이에 얹음. 발은 발판에, 윗몸은 앞을 봄.
const len36=v=>Math.hypot(v[0],v[1],v[2]),uni36=v=>{const l=len36(v)||1;return [v[0]/l,v[1]/l,v[2]/l]},add36=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot36=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross36=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const roll36=new WeakMap()
function ride36(a,I,M,ground,t){
 const H=a.stature||1,s=Math.sin(a.ra),c=Math.cos(a.ra),R=[c,0,-s],F=[s,0,c],get=(k,q=3)=>[M[I+k*12+q],M[I+k*12+4+q],M[I+k*12+8+q]],set=(k,v,q=3)=>{for(let i=0;i<3;i++)M[I+k*12+i*4+q]=v[i]}
 const W=(x,y,z)=>[a.rx+R[0]*x+F[0]*z,ground+(a.lift6||0)+y,a.ry+R[2]*x+F[2]*z]
 const r=roll36.get(a)||{x:a.rx,z:a.ry,run:0,k:0,t};roll36.set(a,r)
 const d=Math.hypot(a.rx-r.x,a.ry-r.z),dt=Math.min(.2,Math.max(0,t-r.t));if(d<.6)r.run+=d;if(dt>0)r.k=Math.min(1,Math.max(0,r.k+(d/dt>.12?2.6:-1.8)*dt));r.x=a.rx;r.z=a.ry;r.t=t
 // 윗몸을 휠체어 앞쪽으로(가슴 방향의 틀어짐을 골반 둘레로 되돌림)
 const o=get(0),z=get(1,2),turn=a.ra-Math.atan2(z[0],z[2]),q=Math.atan2(Math.sin(turn),Math.cos(turn))
 if(Math.abs(q)>.02){const S=Math.sin(q),C=Math.cos(q),rot=v=>[v[0]*C+v[2]*S,v[1],v[2]*C-v[0]*S]
  for(const k of [1,2,9,10,11,12,13,14,21,22,23]){set(k,add36(o,rot(add36(get(k),o,-1))));for(const e of [0,1,2])set(k,rot(get(k,e)),e)}}
 // 엉덩이를 등받이 쪽으로 7 cm, 등은 곧게 세워 살짝(3도) 기댐. 이미 옮긴 표에 다시 불려도 더 안 움직이게 지금 값에서 모자란 만큼만
 {const o=get(0),d=(o[0]-a.rx)*F[0]+(o[2]-a.ry)*F[2]+.07;if(Math.abs(d)>.001)for(let k=0;k<24;k++)set(k,add36(get(k),F,-d))
  const p=get(0),v=add36(get(2),p,-1),now=Math.atan2(dot36(v,F),v[1]),g=now+.052;if(Math.abs(g)>.004&&Math.abs(g)<.9){const S=Math.sin(-g),C=Math.cos(g),rot=v=>{const f=dot36(v,F),y=v[1];return add36(add36(v,F,f*C+y*S-f),[0,1,0],y*C-f*S-y)};for(const k of [1,2,9,10,11,12,13,14,21,22,23]){set(k,add36(p,rot(add36(get(k),p,-1))));for(const e of [0,1,2])set(k,rot(get(k,e)),e)}}}
 const line=(k,A,B)=>{const v=add36(B,A,-1),y=uni36(v);let g=cross36(y,R),e=len36(g)<.04?[-F[0],0,-F[2]]:uni36(g);const x=uni36(cross36(e,y));const w=len36(get(k,0))||H;set(k,A);set(k,x.map(n=>n*w),0);set(k,v,1);set(k,e.map(n=>n*w),2)}
 const joint=(A,B,l1,l2,pole)=>{const v=add36(B,A,-1),n=Math.min(l1+l2-.002,Math.max(.09,len36(v))),u=uni36(v),m=(l1*l1-l2*l2+n*n)/(2*n),p=uni36(add36(pole,u,-dot36(pole,u)));return [add36(add36(A,u,m),p,Math.sqrt(Math.max(0,l1*l1-m*m))),add36(A,u,n)]}
 // 다리: 발판 위
 for(const [k,e]of [[3,-1],[6,1]]){const A=get(k),l1=len36(add36(get(k+1),A,-1)),l2=len36(add36(get(k+2),get(k+1),-1)),ay=.1+.081*H,hy=A[1]-ground-(a.lift6||0),hz=(A[0]-a.rx)*F[0]+(A[2]-a.ry)*F[2],dy=Math.min(l2-.01,hy+.025-ay),az=Math.min(.68,hz+l1+Math.sqrt(Math.max(0,l2*l2-dy*dy)))/* 무릎이 엉덩이와 거의 같은 높이가 되는 발 자리 */,[K,B]=joint(A,W(e*.105,ay,az),l1,l2,add36(F,[0,1,0],.55));a.plate36=az;const f=get(k+2);line(k,A,K);line(k+1,K,B);set(k+2,B);void f
  const w=len36(get(k+2,0))||H,h=len36(get(k+2,1))||H,g=len36(get(k+2,2))||H,sg=Math.sign(get(k+2,1)[1])||1;set(k+2,R.map(n=>n*w),0);set(k+2,[0,sg*h,0],1);set(k+2,F.map(n=>n*g*sg),2)}
 // 팔: 0~.55 = 밀기(뒤 위 → 앞), 나머지 = 들어서 돌아오기
 const u=r.run/.82%1,push=u<.55,v=push?u/.55:1-(u-.55)/.45,e0=v*v*(3-2*v),th=-.38+1.5*e0,rad=.255+(push?0:.075*Math.sin(Math.PI*(1-v)))
 for(const [k,e,sh]of [[9,-1,22],[12,1,23]]){const A=get(sh),l1=.293*H,l2=.256*H
  const rim=W(e*.335,.31+rad*Math.cos(th),-.062+rad*Math.sin(th)),rest=W(e*.245,.665,.10),m=r.k*r.k*(3-2*r.k),P=[0,1,2].map(i=>rest[i]+(rim[i]-rest[i])*m)
  const dir=uni36([0,1,2].map(i=>(1-m)*(F[i]*.98+(i===1?-.12:0))+m*(F[i]*.45+R[i]*-e*.1+(i===1?-.9:0)))),wr=add36(P,dir,-.075*H),[E,B]=joint(A,wr,l1,l2,add36([R[0]*e*.35,-.35,R[2]*e*.35],F,-1)/* 팔꿈치는 옆이 아니라 뒤로 굽음 */)
  line(k,A,E);line(k+1,E,B)
  const side=uni36(add36([R[0]*e*(m*.9),1-m*.9,R[2]*e*(m*.9)],dir,-dot36([R[0]*e*(m*.9),1-m*.9,R[2]*e*(m*.9)],dir))),X=uni36(cross36(dir,side)),sx=-1
  set(k+2,B);set(k+2,X.map(n=>n*H*-sx),0);set(k+2,dir.map(n=>n*.137*H),1);set(k+2,uni36(cross36(X.map(n=>-n*sx),dir)).map(n=>n*H),2)}
}
A.accessibility=(T,scene,list,ground)=>{
 let d=layers.get(scene)
 if(!d){
  const group=new T.Group(),tire=new T.MeshStandardMaterial({color:0x222b35}),metal=new T.MeshStandardMaterial({color:0xa2b1b5,roughness:.55,metalness:.42}),fabric=new T.MeshStandardMaterial({color:0x214764})
  const box=(x,y,z,w,h,b,m,r=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,b),m);q.position.set(x,y,z);q.rotation.x=r;group.add(q)}
  const rings=[],bars=[],plates=[]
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
   box(side*.201,.28,.266,.023,1,.024,metal,-.4);bars.push(group.children.at(-1))
   box(side*.12,.084,.404,.184,.024,.2,tire);plates.push(group.children.at(-1))
  }
  // 무릎 위에 낮게 얹은 작은 가방
  const soft=new T.MeshStandardMaterial({color:0x7d5a40}),strap=new T.MeshStandardMaterial({color:0x4c3424});box(0,.675,.17,.25,.085,.15,soft);box(0,.722,.17,.254,.012,.154,strap);box(0,.735,.17,.10,.014,.02,strap)
  group.name='수동 휠체어';scene.add(group);d={group,rings,bars,plates};layers.set(scene,d)
 }
 const a=list.find(a=>a.wheel36);d.group.visible=!!a
 if(a){
  d.group.position.set(a.rx,ground,a.ry);d.group.rotation.y=a.ra
  if(d.last){const delta=Math.hypot(a.rx-d.last[0],a.ry-d.last[1]);if(delta<.6)for(const w of d.rings)w.rotation.x+=delta/.31}
  d.last=[a.rx,a.ry]
  // 발판은 그 사람 발 밑으로(다리 길이마다 다름), 받침대는 의자 앞에서 발판까지
  const z=(a.plate36||.36)+.055;for(const q of d.plates)q.position.z=z;for(const q of d.bars){const y0=.45,z0=.19,y1=.09,z1=z-.03,l=Math.hypot(y0-y1,z1-z0);q.position.y=(y0+y1)/2;q.position.z=(z0+z1)/2;q.scale.y=l;q.rotation.x=-Math.atan2(z1-z0,y0-y1)}
 }
}
A.releaseAccess=s=>{const d=layers.get(s);if(!d)return;d.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});d.group.removeFromParent();layers.delete(s)}
A.props36=(a,j,M,part,y,n,t)=>{
 if(a.wheel36)ride36(a,j*n,M,y,t)
 if(a.cane36&&!a.sit4&&!a.target){
  y+=a.lift6||0 // 지팡이 끝은 그 사람이 선 디딤판까지: 에스컬레이터를 타고 있으면 층 바닥까지 4 m 로 늘어났음(12/30)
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
