// 가족 일곱(주소에 &family=1 일 때만): 아빠·엄마·아이 넷·아기가 한 층에 한 번. 어른은 보통 손님처럼 길을 찾고, 아이는 어른 옆(좁으면 뒤)을 따라 걸음.
// 유모차는 유모차 가운데가 앞장서 길을 찾고 어른이 손잡이 뒤에 매달려 따라감(지하 마트 카트와 같은 셈법) → 벽·매대·남과 겹치는 걸음은 안 디딤.
// 일행으로 매장을 도는 것은 아직 아님: 걷고, 잠깐 서고, 다시 걸음.
const FAMILY6={guest_21:1.10,guest_22:1.20,guest_23:1.39,guest_24:1.39,guest_26:1.609,guest_27:1.736} // 키(m). lab/people/손님모형 치수표와 같음
function createFamily6(f,S){
 const nav=f.nav,{sin,cos,atan2,hypot,PI,min,max,abs}=Math,arcOf=x=>atan2(sin(x),cos(x)),groups=[],api={groups,stat:{wait:0,again:0,pivot:0}}
 // 층마다 번갈아: 유모차를 미는 아빠 / 아기띠를 한 아빠
 const N=parseInt(f.key)||0,plans=N%2||f.key==='B1'?[{lead:'guest_27',belt:true,hand:'guest_22',more:['guest_23'],speed:.80},{lead:'guest_26',hand:'guest_21',more:['guest_24'],speed:.72}]
  :[{lead:'guest_27',pram:true,more:['guest_22','guest_23'],speed:.76},{lead:'guest_26',hand:'guest_21',more:['guest_24'],speed:.72}]
 const ok=(x,z,r=.27)=>nav.free(x,z,r)&&nav.ids[nav.grid(x,z)]>=0
 function person(id,x,z,yaw){const a=S.make(f,'guest',[x,z,yaw,-1]),old=a.stature;a.work6=id;a.stature=FAMILY6[id]/1.70;a.stride*=Math.pow(a.stature/old,-.42);a.carry6=null;a.hasBag=false;a.face6=null;a.lane6=.12;return a}
 // 유모차가 다닐 넓은 길: 폭 1.5 m 넘는 칸끼리 이어진 가장 큰 덩어리
 let broad=null
 function wideCells(){if(broad)return broad;const id=new Int32Array(nav.N).fill(-1),ok=Uint8Array.from({length:nav.N},(_,i)=>nav.free(nav.X[i],nav.Y[i],.76)?1:0);let best=-1,top=0
  for(let s=0;s<nav.N;s++){if(!ok[s]||id[s]>=0)continue;const q=[s];id[s]=s;for(let h=0;h<q.length;h++){const u=q[h];for(let i=u*8,e=i+nav.deg[u];i<e;i++){const v=nav.links[i];if(ok[v]&&id[v]<0){id[v]=s;q.push(v)}}}if(q.length>top){top=q.length;best=s}}
  return broad=(x,z)=>{const c=nav.ids[nav.grid(x,z)];return c>=0&&id[c]===best}}
 globalThis.Audit37?.families(f,plans)
 for(const p of plans){
  const kids=[p.hand,...p.more].filter(Boolean);let at=null
  for(let n=0;n<4000&&!at;n++){const i=~~(S.random()*nav.N),x=nav.X[i],z=nav.Y[i],yaw=S.random()*2*PI,spot=[[x,z]];if(!nav.free(x,z,p.pram?.86:.6)||p.pram&&!wideCells()(x,z)||f.gates.some(g=>hypot(g.x-x,g.z-z)<3))continue
   kids.forEach((k,j)=>{const s=j%2?-1:1;spot.push([x+cos(yaw)*s*.6,z-sin(yaw)*s*.6])});if(p.pram)spot.push([x+sin(yaw)*.82,z+cos(yaw)*.82],[x+sin(yaw)*1.2,z+cos(yaw)*1.2])
   if((!globalThis.People40||People40.start(f,i))&&spot.every(q=>!nav.inWC38?.(...q,.30)&&!nav.privyAt(...q)&&ok(...q,.30)&&nav.line(x,z,...q,.27)&&!nav.near(...q,null,.62)&&!(f.p.keep6||[]).some(([X,Z])=>hypot(q[0]-X,q[1]-Z)<1.5)))at=[x,z,yaw]}
  if(!at)continue // 자리가 없으면 그 무리는 안 나옴
  const [x,z,yaw]=at,g={visit36:0,plan:p,kids:[],trail:[],side:1,wide:true,hold:0,rest:0,room:0},a=g.lead=person(p.lead,x,z,yaw);a.fam6=g;a.speed=p.speed
  kids.forEach((id,j)=>{const s=j%2?-1:1,b=person(id,x+cos(yaw)*s*.6,z-sin(yaw)*s*.6,yaw);b.fam6=g;b.kid6=true;b.jam9=0;b.slot9=[0,0,0,-1];b.speed=p.speed+.35;b.state='famKid';b.due=Infinity;g.kids.push(b)})
  g.trail.push([x,z]);if(p.pram)harness(a,yaw)
  g.next38=()=>next(g);groups.push(g);next(g)}
 // ───── 어른: 갈 곳 고르기. 둘째 무리는 첫째 무리가 가는 곳 가까이로
 function next(g){const a=g.lead,o=groups[0]!==g&&groups[0]?.lead.slot,target36=globalThis.Audit36?.familySpot?.(f,g,wideCells)||[],W=target36.length&&(g.priority37||!(g.visit36++%3))?target36:f.p.walk;S.release(a)
  let best=null,sc=1e9;for(const v of W){if(v.owner||globalThis.People40&&!People40.same(f,a,v[0],v[1])||g.last===v&&!g.bay38)continue;const d=hypot(v[0]-a.x,v[1]-a.y);if(d<((globalThis.Audit36?.drill||g.bay38)&&g.priority37 ? .28 : 3)||g.plan.pram&&!wideCells()(v[0],v[1]))continue;const s=(o?hypot(v[0]-o[0],v[1]-o[1])*1.5:d*.6)+S.random()*(o?5:22);if(s<sc){sc=s;best=v}}
  if(!best){S.stop(a,'famRest',10,2+S.random());return}g.last=best;S.book(a,best);S.go(a,'famWalk',best,10)}
 api.arrive=a=>{globalThis.Audit36?.atFamily?.(a,f,S,harness,wideCells);S.stop(a,'famRest',10,5+8*S.random())}
 api.finished=a=>{if(a.fam6?.bay38&&a.fam6.plan.rent37&&a.fam6.priority37)globalThis.Audit37.loan(a,a.fam6,S,harness,wideCells);next(a.fam6)}
 api.retry=a=>{api.stat.again++;next(a.fam6)}
 // 아이가 많이 떨어지면 어른이 기다림(길어도 20초)
 api.wait=a=>{const g=a.fam6;if(recover42&&!a.pram6&&nav.ids[nav.grid(a.x,a.y)]<0&&a.state==='famWalk'&&
    (g.path42?.length||g.depart42||nav.nearest(a.x,a.y,1.25)<0)&&!(S.time<g.retry42))return true
  if(!g.mouth42)globalThis.People40?.familyTurn(a,g,S);let far=0;for(const b of g.kids)far=max(far,hypot(b.x-a.x,b.y-a.y));if(g.hold){if(far>1.6&&S.time<g.hold)return true;g.hold=0;g.room=S.time+6}else if(far>2.8&&S.time>g.room){g.hold=S.time+20;api.stat.wait++;return true}return false}
 // ───── 유모차. 길은 넓은 데를 고름(좁은 데는 비싸게)
 let wideRoute=null
 function routeWide(){if(wideRoute)return wideRoute;const cost=new Uint8Array(nav.N),cache=new Map(),buckets=Array.from({length:32},()=>[]);for(let i=0;i<nav.N;i++){const x=nav.X[i],z=nav.Y[i];cost[i]=nav.free(x,z,.95)?0:nav.free(x,z,.75)?3:nav.free(x,z,.6)?9:nav.free(x,z,.45)?18:28}
  return wideRoute=routing({...nav,cost,cache,free:(x,y,r,c)=>nav.free(x,y,max(r,.29),c),line:(x,z,y,w,r,id)=>nav.line(x,z,y,w,max(r||0,.29),id),flow(node){let q=cache.get(node);if(q)return q;q=distanceMap(nav.N,nav.links,nav.deg,cost,nav.X,nav.Y,buckets,node,nav.privy);if(cache.size>=24)cache.delete(cache.keys().next().value);cache.set(node,q);return q}})}
 function harness(a,yaw){const L=.39*a.stature+.421,k=a.pram6={L,yaw,bad:0},h=k.head={ghost:1,role:'ghost',master:a,tray:false,seed:a.seed,side:1,stride:1,id:a.id,state:'pram',bin:-1,park:null,born:-1,chair:-1,exitChair:-1,speed:a.speed,x:a.x+sin(yaw)*L,y:a.y+cos(yaw)*L,a:yaw,frozen:0,blocked:0,tryAt:0,best:Infinity,via:null,field:null,lane6:0};h.px=h.x;h.py=h.y;a.master=h;nav.insert(h)
  const rect=(x,z,w)=>{const s=sin(w),c=cos(w);for(const u of [-.2,0,.2])if(!nav.free(x+s*u,z+c*u,.272))return false;for(const u of [-.475,.475])for(const v of [-.26,.26])if(!nav.free(x+s*u+c*v,z+c*u-s*v,.02))return false;return true}
  // 남과 0.52 m 안으로 더 가까워지는 자리는 안 됨
  const hit=(x,z,px,pz,r)=>{const h0=nav.bin(x,z);for(let q=h0-90;q<=h0+90;q+=90)for(let j=q-1;j<=q+1;j++){const B=nav.bins[j];if(B)for(const o of B){if(o===a||o===h||o.master===a)continue;const d=hypot(o.x-x,o.y-z);if(d<r&&d<hypot(o.x-px,o.y-pz)+1e-6)return true}}return false}
  const crowd=(x,z,w,bx,bz)=>hit(x,z,h.x,h.y,.53)||hit(x+sin(w)*.3,z+cos(w)*.3,h.x+sin(k.yaw)*.3,h.y+cos(k.yaw)*.3,.53)||hit(bx,bz,a.x,a.y,.53)
  const set=(x,z,w,bx,bz)=>{h.x=x;h.y=z;h.a=w;nav.insert(h);k.yaw=w;a.x=bx;a.y=bz;a.a=w;nav.insert(a)}
  k.was=yaw;k.ry=yaw;k.still=()=>{h.px=h.x;h.py=h.y;h.stamp=a.stamp}
  a.route7={move(){
   if(h.goal!==a.goal){h.goal=a.goal;h.best=Infinity;h.via=h.field=null;h.blocked=h.frozen=h.tryAt=0}
   const ox=h.x,oz=h.y,fz=h.frozen;h.px=ox;h.py=oz;h.stamp=a.stamp;h.speed=a.speed
   const stay=()=>{h.x=ox;h.y=oz;h.a=k.yaw;nav.insert(h);h.frozen=fz+.125;a.frozen=h.frozen;a.blocked=h.blocked;return false}
   if(globalThis.People40?.backOut(a,S.time,k,rect,crowd,set))return false
   let there;try{there=routeWide().move(h)}catch(e){return stay()}
   const dx=h.x-ox,dz=h.y-oz;if(hypot(dx,dz)<1e-9){h.a=k.yaw;a.frozen=h.frozen;a.blocked=h.blocked;return there}
   const x=h.x,z=h.y,turn=arcOf(atan2(dx,dz)-k.yaw);h.x=ox;h.y=oz
   if(abs(turn)>1.2){ // 돌아설 때: 어른이 거의 제자리에서 유모차를 돌림
    api.stat.pivot++;for(const s of [Math.sign(turn),-Math.sign(turn)]){if(k.spin&&k.spin!==s&&S.time<k.until)continue;for(const w of [.15,.10])for(const back of [0,.05,.1]){const y=arcOf(k.yaw+s*w),bx=a.x-sin(k.yaw)*back,bz=a.y-cos(k.yaw)*back,X=bx+sin(y)*L,Z=bz+cos(y)*L;if(back&&!nav.free(bx,bz,.262)||!nav.free(X,Z,.285)||!rect(X,Z,y)||crowd(X,Z,y,bx,bz))continue;k.spin=s;k.until=S.time+4;set(X,Z,y,bx,bz);h.frozen=a.frozen=0;h.blocked=max(0,h.blocked-.125);a.blocked=(k.turns=(k.turns||0)+1)>30?(k.turns=0,9):h.blocked/* 돌기만 하면 다른 데로 */;return false}}
    return stay()}
   const base=atan2(x-a.x,z-a.y);for(const u of [0,.05,-.05,.1,-.1,.16,-.16,.24,-.24]){const y=arcOf(base+u);if(abs(arcOf(y-k.yaw))>.30)continue;const bx=x-sin(y)*L,bz=z-cos(y)*L;if(hypot(bx-a.x,bz-a.y)>.16||!nav.free(bx,bz,.262)||!nav.free((bx+a.x)/2,(bz+a.y)/2,.258)||!rect(x,z,y)||crowd(x,z,y,bx,bz))continue;set(x,z,y,bx,bz);h.frozen=a.frozen=0;a.blocked=h.blocked;k.turns=max(0,(k.turns||0)-.5);return there}
   return stay()}}}
 api.draw=(a,u)=>{const k=a.pram6;if(k)k.ry=k.was+arcOf(k.yaw-k.was)*u} // 그려지는 유모차 방향
 const recover42=globalThis.People40?.on42??!/(?:^|[?&])people(?:40|42)=0(?:&|$)/.test(globalThis.location?.search||'')
 // An old route can end just beyond the grid around a curved wall.
 // Search short physical steps back to a public cell; never substitute
 // a nearest cell on the other side of a wall for the person's position.
 function rejoin42(g,a){
  if(a.pram6||!['famWalk','famRest'].includes(a.state)||a.ride6||a.stamp===g.joinStamp42||
     a.px!==a.x||a.py!==a.y||nav.ids[nav.grid(a.x,a.y)]>=0||S.time<g.retry42)return
  if(!g.path42?.length){
   if(!g.depart42&&!g.mouth42&&nav.nearest(a.x,a.y,1.25)>=0)return
   const queue=[{u:0,v:0,x:a.x,z:a.y}],seen=new Set([0])
   for(let i=0;i<queue.length&&i<900;i++){
    const p=queue[i],j=nav.ids[nav.grid(p.x,p.z)]
    if(j>=0&&nav.deg[j]&&!nav.privy[j]&&!nav.shut?.[j]&&nav.line(p.x,p.z,nav.X[j],nav.Y[j],.265)){
     const path=[]
     for(let b=p;b.prev;b=b.prev)path.push([b.x,b.z])
     g.path42=path
     // Children already at the mouth move into the public aisle in
     // their current order. Each uses the regular guarded follow step.
     const order=g.kids.slice().sort((b,c)=>hypot(b.x-a.x,b.y-a.y)-hypot(c.x-a.x,c.y-a.y))
     const entrance=[nav.X[j],nav.Y[j]],spots=[],used=new Set([j]),cells=[j]
     for(let h=0;h<cells.length&&h<160;h++){
      const k=cells[h],x=nav.X[k],z=nav.Y[k]
      if(nav.line(...entrance,x,z,.265)&&nav.free(x,z,.272)&&hypot(x-a.x,z-a.y)<3.08){
       const d=hypot(x-entrance[0],z-entrance[1])
       if(d>.70&&d<2.25)spots.push({x,z,d})
      }
      for(let i=8*k;i<8*k+nav.deg[k];i++){
       const m=nav.links[i]
       if(used.has(m)||nav.privy[m]||nav.shut?.[m]||nav.inWC38?.(nav.X[m],nav.Y[m],.27))continue
       used.add(m);cells.push(m)
      }
     }
     for(const b of order){
      let winner,top=-Infinity
      for(const q of spots){
       const score=q.d-.36*hypot(q.x-b.x,q.z-b.y)
       if(score>top&&nav.line(b.x,b.y,q.x,q.z,.264)){top=score;winner=q}
      }
      if(winner){
       b.aside42=winner
       for(let i=spots.length-1;i>=0;i--)if(hypot(spots[i].x-winner.x,spots[i].z-winner.z)<.64)spots.splice(i,1)
      }
     }
     g.mouth42=entrance;break
    }
    for(let u=p.u-1;u<=p.u+1;u++)for(let v=p.v-1;v<=p.v+1;v++){
     const id=u*128+v
     if(abs(u)>49||abs(v)>49||seen.has(id))continue
     const x=a.x+u*.05,z=a.y+v*.05
     if(!nav.free(x,z,.265)||!nav.free((x+p.x)/2,(z+p.z)/2,.265)||nav.privyAt(x,z)||
        nav.inWC38?.(x,z,.27))continue
     seen.add(id);queue.push({u,v,x,z,prev:p})
    }
   }
   if(!g.path42?.length){g.retry42=S.time+.75;return}
  }
  const [x,z]=g.path42.at(-1),dx=x-a.x,dz=z-a.y
  if(nav.near(x,z,a,.53)?.fam6===g)return
  if(f.wayHold?.(a)||hypot(dx,dz)>.071||!nav.free(x,z,.265)||!nav.free(x-dx/2,z-dz/2,.265)||
     nav.shut?.[nav.ids[nav.grid(x,z)]]||nav.near(x,z,a,.53)||!clearStep42(a,x,z)){
   g.path42=null;g.retry42=S.time+.375;return
  }
  const turn=arcOf(atan2(dx,dz)-a.a)
  a.a=arcOf(a.a+max(-.48,min(.48,turn)))
  g.joinStamp42=a.stamp
  if(abs(turn)>.63)return
  a.x=x;a.y=z;nav.insert(a);g.path42.pop()
 }
 // Stay in single file until the adult has also cleared the narrow part.
 function file42(g,a){
  const k=nav.nearest(a.goal[0],a.goal[1],1.25)
  if(k<0||nav.privy[k])return
  const field=nav.flow(k)
  let i=nav.ids[nav.grid(a.x,a.y)]
  if(!(i>=0)||field[i]===65535)return
  if(!g.order42)g.order42=g.kids.slice().sort((u,v)=>field[nav.nearest(u.x,u.y)]-field[nav.nearest(v.x,v.y)])
  const points=[]
  for(let j=0;j<8;j++){
   let next=i
   for(let p=8*i;p<8*i+nav.deg[i];p++){
    const m=nav.links[p]
    if(field[m]<field[next]&&!nav.privy[m]&&!nav.shut?.[m]&&nav.free(nav.X[m],nav.Y[m],.265))next=m
   }
   if(next===i)break
   i=next;points.push({x:nav.X[i],z:nav.Y[i]})
  }
  for(let j=min(3,points.length-1);j>=0;j--){
   const p=points[j]
   if(nav.line(a.x,a.y,p.x,p.z,.265)){g.ahead42=p;break}
  }
  g.order42.forEach((b,j)=>{
   for(let p=points.length-1-j*3;p>=0;p--){
    const q=points[p]
    if(nav.line(b.x,b.y,q.x,q.z,.265)){b.aside42=q;break}
   }
  })
 }
 // ───── 아이 한 걸음
 const TRY=[0,.4,-.4,.82,-.82,1.27,-1.27,1.7,-1.7,2.2,-2.2,2.7,-2.7,PI]
 function safe(b,x,z){const dx=x-b.x,dz=z-b.y;if(!nav.free(x,z,.264)||!nav.free(x-dx/2,z-dz/2,.259)||!(nav.ids[nav.grid(x,z)]>=0))return false
  return clearStep42(b,x,z)}
 function clearStep42(b,x,z){if(nav.legs(x,z,b))return false // 앉은 사람 무릎·발(17층 47번 아이, 12/30)
  const dx=x-b.x,dz=z-b.y
  const h=nav.bin(x,z);for(let q=h-90;q<=h+90;q+=90)for(let j=q-1;j<=q+1;j++){const B=nav.bins[j];if(B)for(const o of B){if(o===b)continue;const u=x-o.x,v=z-o.y,d=u*u+v*v;if(d>1.2)continue
   const same=o.stamp===b.stamp,rx=same?dx-(o.x-o.px):dx,rz=same?dz-(o.y-o.py):dz,s=u*rx+v*rz,t=s>0?min(1,s/(rx*rx+rz*rz)):0,r=o.ghost||o.cart7?.556:.522
   if(hypot(u-t*rx,v-t*rz)<r&&!(d>(dx-u)**2+(dz-v)**2+1e-5&&d>.255))return false
   if(o.tray&&hypot(u-.34*sin(o.a),v-.34*cos(o.a))<.44)return false}}return true}
 function step(b,x,z){if(f.wayHold?.(b)){b.goal=null;return false}let u=x-b.x,w=z-b.y,d=hypot(u,w);if(d<.05&&!(b.flee>S.time)){b.goal=null;return true}
  let want=atan2(u,w),r=min(.155,b.speed*.125,max(.03,d));if(b.flee>S.time){want=b.way;r=.11}
  // 거의 다 왔는데 바로 앞이 막혔으면 옆·뒤로 돌지 않고 섬(전에는 10 cm 를 앞뒤로 오가며 몸이 팽이처럼 돎, 12/29 7층)
  const tries=d<.4&&!(b.flee>S.time)?5:TRY.length
  for(let i=0;i<tries;i++){const y=want+TRY[i]*(b.side||1),q=i<3?r:r*.7,X=b.x+sin(y)*q,Z=b.y+cos(y)*q;if(!safe(b,X,Z))continue
   b.a=arcOf(b.a+max(-.6,min(.6,arcOf(y-b.a))));b.x=X;b.y=Z;nav.insert(b);const g=b.goal=b.slot9;g[0]=x;g[1]=z;g[2]=b.a;return false}
  b.goal=null;return false}
 const line=(p,q,x,z)=>nav.line(p,q,x,z,.262)
 function follow(g,j){const b=g.kids[j],a=g.lead,yaw=a.pram6?a.pram6.yaw:a.a,s=sin(yaw),c=cos(yaw),side=(j?-1:1)*g.side,hand=!j&&g.plan.hand,gap=hand?.53:.62
  b.px=b.x;b.py=b.y;b.pa=b.a;b.prevChair=-1;b.stamp=a.stamp
  // 쪼그려 노는 동안(놀이대 lowShelf 8초)은 그 자리에 있고, 어른이 1.2 m 넘게 떠나면 0.5초에 일어선 뒤 따라감: 쪼그린 채 바닥을 미끄러져 걸었음(6층 204·205, 12/30)
  {const q=b.play6,t=q?S.time-q.t0:0;if(q&&q.name!=='holdHands'&&t<q.T){if(hypot(a.x-b.x,a.y-b.y)>1.2)q.T=min(q.T,max(t,0)+.5);b.goal=null;return}}
  
  if(g.mouth42&&b.aside42&&hypot(b.x-a.x,b.y-a.y)<3.2){
   step(b,b.aside42.x,b.aside42.z);return
  }
  if(globalThis.People40?.releaseChild(b,g,S.time,step))return
  const far=hypot(b.x-a.x,b.y-a.y)
  // 많이 뒤처지면 보통 손님처럼 길을 찾아 따라잡음
  if(far>3.2||b.lost9&&far>1.9){if(!b.lost9||S.time>b.lost9){b.lost9=S.time+3;b.flee=0;S.go(b,'famKid',[a.x,a.y,a.a,-1],10)}b.speed=1.2;if(b.frozen>2){b.lost9=S.time;b.side=-(b.side||1)}
   try{f.route.move(b)}catch(e){b.lost9=0}return}
  b.lost9=0
  let x=a.x+c*side*gap,z=a.y-s*side*gap
  if(b.back9&&!hand){x=a.x+c*side*(gap+.06);z=a.y-s*side*(gap+.06)}
  const room=ok(x,z,.266)&&line(a.x,a.y,x,z);b.back9=!room
  if(!room||far>1.6){ // 옆이 좁거나 뒤처짐: 어른이 지나온 길로 따라감
   const T=g.trail;let left=hand?.63:.95+j*.72,i=T.length-1,px=a.x,pz=a.y;for(;i>0&&left>0;i--){left-=hypot(T[i][0]-px,T[i][1]-pz);[px,pz]=T[i]}
   if(far>1.6||!line(b.x,b.y,px,pz)){let k=T.length-1;while(k>0&&!line(b.x,b.y,T[k][0],T[k][1]))k--;if(k>i||far>1.6)[px,pz]=T[k]}x=px;z=pz}
  const walking=a.goal&&!g.hold;if(!walking&&far<1.15&&hypot(b.x-a.x,b.y-a.y)>.52&&b.jam9>8&&!(b.flee>S.time)){b.goal=null;b.jam9++}
  else{b.speed=min(1.2,g.plan.speed+.12+.5*max(0,hypot(x-b.x,z-b.y)-.15));step(b,x,z)}
  if(hypot(b.x-b.px,b.y-b.py)<.01)b.jam9++;else if(b.goal)b.jam9=max(0,b.jam9-2)
  if(!b.goal){const t=arcOf((walking||hand?yaw:atan2(a.x-b.x,a.y-b.y))-b.a);b.a=arcOf(b.a+max(-.18,min(.18,t)))}
  // 막히면 트인 쪽으로 몇 걸음 비킴. 어른이 꼼짝 못 하고 있으면(아이가 둘러싼 때) 바로 비켜 줌
  const boxed=a.goal&&!a.wait9&&!g.hold&&a.frozen>1&&far<.9
  if((b.jam9>14&&(walking||far>1.3)||boxed)&&!(b.flee>S.time)){let top=0;for(let k=0;k<16;k++){const w=k*PI/8+.1*b.id;if(boxed&&cos(w-atan2(b.x-a.x,b.y-a.y))<.3)continue;const q=[1,2,3,4,5,6].findIndex(n=>!nav.free(b.x+sin(w)*.12*n,b.y+cos(w)*.12*n,.27)||nav.near(b.x+sin(w)*.12*n,b.y+cos(w)*.12*n,b,.53)),n=(q<0?6:q)+S.random();if(n>top){top=n;b.way=w}}if(top>1)b.flee=S.time+.5+S.random()*.5;b.side=S.random()<.5?1:-1;b.jam9=4}}
 api.follow37=follow
 api.step=()=>{for(const g of groups){if(g.lead.wc33||g.lead.owned38)continue;const a=g.lead;if(recover42){
   g.ahead42=null
   if(g.mouth42&&nav.ids[nav.grid(a.x,a.y)]>=0){
    g.path42=null
    if(hypot(a.x-g.mouth42[0],a.y-g.mouth42[1])>2.35&&nav.free(a.x,a.y,.74)&&(!g.depart42||a.goal&&hypot(a.x-a.goal[0],a.y-a.goal[1])<3.2)){
     g.mouth42=null;g.order42=null;for(const b of g.kids)b.aside42=null
    }else if(a.goal)file42(g,a)
   }
   rejoin42(g,a)
  }
  const T=g.trail,l=T[T.length-1],k=a.pram6;if(k){if(k.head.stamp!==a.stamp)k.still();k.was=k.now??k.yaw;k.now=k.yaw}if(hypot(l[0]-a.x,l[1]-a.y)>.22){T.push([a.x,a.y]);if(T.length>140)T.shift()}
  // 손잡은 아이는 자리가 더 넓은 쪽에
  if(S.time>(g.look||0)){g.look=S.time+1.5;const yaw=a.a,w=s=>{let n=0;for(const d of [.55,.75,.95])n+=ok(a.x+cos(yaw)*s*d,a.y-sin(yaw)*s*d,.27)?1:0;return n},l=w(1),r=w(-1);if(l<1&&r>2&&g.side>0)g.side=-1;else if(r<1&&l>2&&g.side<0)g.side=1}
  g.kids.forEach((b,j)=>{follow(g,j);const d=hypot(b.x-a.x,b.y-a.y);api.stat.far=max(api.stat.far||0,d);if(d>3)api.stat.apart=(api.stat.apart||0)+.125})}}
 return api
}
