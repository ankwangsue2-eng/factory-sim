// 푸드홀 살림: 주문 → 조리·담기 → 내주기 → 먹기(줄어듦) → 반납대에 쌓임 → 직원이 치움, 그리고 의자 하나하나.
// 손님·직원의 움직임은 sim.js 가 정하고, 여기는 그 상태를 매 걸음(tick) 읽어 물건을 옮김. 물건은 늘 어느 한 자리에만 있음: 주방·담는 곳·내주는 곳·손·식탁·반납대·치우는 손·설거지 통.
// 숫자(비율·초)는 HALL6 한 곳. 전부 어림값(제미나이 12/26).
const HALL6={
 menu:{무쇠솥:['gomtang','gomtang','bibimbap'],면가락:['kalguksu','kalguksu','jjamppong'],도롱:['tteokbokki','gimbap','skewers'],유즈나미:['ramen'],붉은등:['jajang','jjamppong','jajang'],사테라:['pho','pho','grill'],BUN:['burger']},
 plate:2.3,           // 담는 데 걸리는 초
 leftover:.35,        // 음식을 남기는 손님
 push:{women:.48,men:.32,full:.36}, // 의자를 넣는 비율(여·남), 넣는 사람 가운데 끝까지 넣는 몫 → 전체의 15% 아래
 party:.5,            // 둘이 온 몫(한 사람은 자리, 한 사람은 주문)
 water:.32,           // 빈 컵으로 받아 앉은 뒤 물 뜨러 가는 몫(나머지는 물이 찬 컵)
 mess:.6,             // 떠난 자리에 구긴 휴지·물 얼룩이 남는 몫 → 닦을 때까지 그 자리는 안 줌
 full:-.33,part:[-.265,-.135],leave:[.06,.30],pull:[.20,.30], // 앉는 자리 기준 앞뒤(m). - 가 식탁 밑. part = 식탁 밖으로 15~30 cm
 pile:5}              // 반납대 한 더미
function createFoodhall(D,P,{ground=0,female=()=>false,seed=7}={}){
 const {sin,cos,min,max,abs,hypot,PI,floor}=Math,A6=(u)=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t
 let rs=seed*7919+13;const rnd=()=>((rs=Math.imul(rs,1664525)+1013904223>>>0)>>>8)/16777216
 const L={ordered:0,served:0,returned:0,washed:0,seeded:0},meals=new Set(),chairs=new Map(),shops=new Map(),racks=[],tubs=[],crew=[],mess=new Map(),taps=[];let F=null,S=null,now=0,last=null,events=[]
 const log=(k,o)=>{if(api.trace)events.push([+now.toFixed(2),k,o])}
 // 3×4 행렬: 자리와 도는 각, 또는 뼈 행렬에서 크기만 뺀 것
 const at=(x,y,z,a=0,o=new Float32Array(12))=>{const c=cos(a),s=sin(a);o[0]=c;o[1]=0;o[2]=s;o[3]=x;o[4]=0;o[5]=1;o[6]=0;o[7]=y;o[8]=-s;o[9]=0;o[10]=c;o[11]=z;return o}
 const bone=(M,k,p,o=new Float32Array(12))=>{for(let c=0;c<3;c++){const l=hypot(M[k+c],M[k+4+c],M[k+8+c])||1;for(let r=0;r<3;r++)o[r*4+c]=M[k+r*4+c]/l}for(let r=0;r<3;r++)o[r*4+3]=M[k+r*4+3]+o[r*4]*p[0]+o[r*4+1]*p[1]+o[r*4+2]*p[2];return o}
 const off=(M,p,o=new Float32Array(12))=>{o.set(M);for(let r=0;r<3;r++)o[r*4+3]=M[r*4+3]+M[r*4]*p[0]+M[r*4+1]*p[1]+M[r*4+2]*p[2];return o}
 const blend=(A,B,t,lift=0)=>{if(t<=0)return A;if(t>=1)return B;const o=new Float32Array(12);for(let i=0;i<12;i++)o[i]=ln(A[i],B[i],t);for(let c=0;c<3;c++){const l=hypot(o[c],o[4+c],o[8+c])||1;o[c]/=l;o[4+c]/=l;o[8+c]/=l}o[7]+=lift*sin(PI*t);return o}
 const api={mess,crew,ledger:L,meals,chairs,racks,shops,tubs,events,trace:false}
 // ───── 처음 한 번: sim 의 층·사람을 받음
 api.rest9=(f,j)=>{const c=chairs.get(j);return c?[0,-c.rest,0]:null}
 api.start=o=>{S=o;F=Object.values(o.frames).find(f=>f.shops.some(s=>s.food));if(!F)return
  const G=ground
  for(const s of F.shops)if(s.food){const [x,z,,,a]=s.counter,r=[cos(a),-sin(a)],f=[sin(a),cos(a)],key=Object.keys(HALL6.menu).find(k=>s.title.includes(k)),p=(u,v)=>[x+r[0]*u+f[0]*v,z+r[1]*u+f[1]*v]
   const y=(s.top??.95)+G+.004,m=(v,h=0)=>{const q=p(.105,v);return at(q[0]-f[0]*-.086,y+h,q[1]-f[1]*-.086,a+PI)} // 쟁반 앞쪽(손 닿는 쪽)이 손님을 봄
   const side=Math.sign((s.pickup[0]-x)*r[0]+(s.pickup[1]-z)*r[1])||1,g=p(-side*0+side*1.815,-.62)
   const q={s,menu:HALL6.menu[key]||['kalguksu'],plateM:m(-.17),passM:m(key==='도롱'?-.17:.13),stack:{x:p(0,-.66)[0],z:p(0,-.66)[1],a:a+PI/2,n:12},passAt:[...p(.105,key==='도롱'?-.05:.13),y+.03],board:{x:p(-.30,.20)[0],y:y-.004,z:p(-.30,.20)[1],a},plate:null,pass:null,tub:{x:g[0],z:g[1],a,list:[],door:p(side*1.815,.74)}};shops.set(s,q);tubs.push(q.tub)}
  // 반납대: 앞쪽 자리만(뒤쪽은 판으로 막혀 있음). 칸 두 개, 칸마다 두 더미
  const bays=new Map();F.returns=F.returns.filter(o=>{const [x,z,a]=o.q;if(cos(a)>-.5&&F.returns.some(v=>cos(v.q[2])<-.5))return false;return true})
  for(const o of F.returns){const [x,z,a]=o.q,cx=F.returns.filter(v=>abs(v.q[1]-z)<.1&&abs(v.q[0]-x)<2).reduce((n,v,i,l)=>n+v.q[0]/l.length,0),bx=cx+Math.sign(x-cx||1)*.578;const r={o,cx,x:bx,z:z-.75,a:0,y:.823+G+.004,piles:[-.235,.235].map(u=>({x:bx+u,list:[],who:null}))};racks.push(r);o.food6=r
   // 줄은 바깥쪽으로 비스듬히: 가운데는 미화 직원과 통 자리
   const e=Math.sign(x-cx)||1,L6=[o.q];for(let j=1;j<6;j++){const px=x+e*.60*j,pz=z+.46*j,b=L6[j-1];if(!F.nav.free(px,pz,.285)||!F.nav.line(b[0],b[1],px,pz,.269))break;L6.push([px,pz,Math.atan2(b[0]-px,b[1]-pz),-1])}if(L6.length>1)o.line=L6}
  // 반납대마다 미화 직원 한 명과 바퀴 달린 통 하나. 통이 차면 가까운 주방으로 밀고 가서 비움
  for(const cx of new Set(racks.map(r=>r.cx))){const R=racks.filter(r=>r.cx===cx),z=R[0].o.q[1],base=[cx,z+.02,PI,-1]
   // 문 열기 전(첫 화면 전)에 그 자리에 서 있던 손님은 빈 데로 옮겨 세움
   for(const [px,pz] of [[cx,z],[cx,z+.95]])for(const b of S.active)if(b.f===F&&(b.role==='guest'||b.role==='patrol')&&b.chair<0&&hypot(b.x-px,b.y-pz)<.85)for(let i=0;i<400;i++){const k=floor(rnd()*F.nav.N),x=F.nav.X[k],y=F.nav.Y[k];if(hypot(x-b.x,y-b.y)>9||hypot(x-px,y-pz)<1.6||!F.nav.free(x,y,.39)||F.nav.near(x,y,b,.8))continue;b.x=b.px=b.rx=x;b.y=b.py=b.ry=y;b.field=null;F.nav.insert(b);break}
   const a=S.make(F,'server',base,{id:'미화',home:base});a.hall=1;S.stop(a,'idle',10)
   const door=[...shops.values()].map(q=>q.tub).filter(t=>F.nav.free(t.door[0],t.door[1],.27)&&F.nav.nearest(t.door[0],t.door[1],1.25)>=0).sort((p,q)=>hypot(p.door[0]-cx,p.door[1]-z)-hypot(q.door[0]-cx,q.door[1]-z))[0]
   const b2=[cx+(cx<300?3:-3),z+4.5];{const k=F.nav.nearest(b2[0],b2[1],1.6);if(k>=0){const q=[F.nav.X[k],F.nav.Y[k],0,-1];if(!F.nav.near(q[0],q[1],null,.7)){const h2=S.make(F,'server',q,{id:'홀',home:q});h2.due=1+2*rnd()}}} // 식탁 닦고 의자 넣는 직원 한 명 더
   crew.push({a,R,base,spot:[cx,z+.02,PI,-1],cart:{x:cx,z:z+.95,a:0,list:[]},door,phase:'idle',t:0,hold:[],block:{x:cx,y:z+.95,px:cx,py:z+.95,a:0,stamp:0,born:-1,id:-1,f:F}});F.nav.insert(crew.at(-1).block)}
  for(const [x,z] of [[281.4,4.8],[318.6,4.8]])for(const [u,v,a] of [[0,1.22,PI],[-.76,.35,PI/2],[-.76,-.35,PI/2],[.76,.35,-PI/2],[.76,-.35,-PI/2]])if(F.nav.free(x+u,z+v,.27)&&F.nav.nearest(x+u,z+v,1.25)>=0)taps.push({q:[x+u,z+v,a,-1],who:null,x,z})
  // 의자: 좌석표에 있는 것만. 처음에는 누군가 넣어 둔 모습 그대로 섞음
  const obj=new Map();for(const k of F.nav.objects)if(k.type==='chair')obj.set(k.id,k)
  for(const {q} of F.open){const i=q[3],[x,z,a,,w=.43,d=.44]=F.src.chairs[i],u=rnd(),c={i,x,z,a,w,d,k:obj.get(i),rest:0,shift:0,cx:0,cz:0,yaw:0,ty:0,user:null,cap:HALL6.pull[1],mode:'rest',since:0}
   c.rest=S.nine?-.02-.08*u:u<.35?HALL6.full+.05*rnd():u<.86?ln(...HALL6.part,rnd()):.02;c.back=[-sin(a),-cos(a)];chairs.set(i,c)}
  F.jobs.push=function(j){const q=j.q;if(q&&q.node===undefined){const k=F.nav.ids[F.nav.grid(q[0],q[1])];if(k>=0)q.node=k}return Array.prototype.push.call(this,j)}
  room()
  // 갈 곳의 길 칸은 의자가 움직이기 전에 정해 둠(나온 의자에 가려 못 찾는 일 막기)
  const pin=q=>{if(q&&q.node===undefined){const k=F.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0);if(k>=0)q.node=k}};for(const q of [...F.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.home]),...F.p.walk,...F.p.look,...F.p.pairs.flat(),...F.p.seats,...(F.p.rests||[]),...F.returns.flatMap(r=>r.line),...F.moves.map(m=>m.out),...taps.map(t=>t.q),...crew.flatMap(h=>[h.base,h.spot,h.door.door])])pin(q)
  for(const c of chairs.values()){if(c.rest>0)c.rest=min(c.rest,c.cap);place(c);c.off=c.rest;c.yaw=c.ty=c.rest>0?.05:0}
  for(const a of S.active)if(a.f===F&&a.role==='guest'&&a.state==='eat'){const s=[...shops.keys()][floor(rnd()*shops.size)],m=make(a,s);L.seeded++;m.loc='table';a.due=now+(a.due-now)*1.5;m.start=now;m.from=.35+.65*rnd();m.amt=m.from;m.water=.3+.6*rnd();m.dry=false;m.seat=a.slot.q;seat(a)}
 }
 // 의자가 얼마나 나와도 되나: 모두 한꺼번에 나와도 길이 안 끊기고 다른 것과 안 겹치는 만큼만
 function room(){const n=F.nav,list=[...chairs.values()],hit=(c,v)=>{const x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;for(const k of n.objects){if(k===c.k||abs(k.x-x)>3&&k.u<1&&k.v<1)continue;const o=chairs.get(k.id),far=k.type==='chair'&&o?o.cap:0,kx=k.x+(far?o.back[0]*far:0),kz=k.y+(far?o.back[1]*far:0);if(sat(x,z,c.a,c.w/2,c.d/2,kx,kz,k))return true}return false}
  for(const c of list)while(c.cap>0&&hit(c,c.cap))c.cap=max(0,c.cap-.05)
  const goals=F.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup]).concat(F.returns.map(r=>r.q),F.p.walk,F.p.look).filter(Boolean),keep=()=>{// 막힌 칸을 빼고도 목적지가 다 이어지나
   for(const c of list){c.k.x=c.x+c.back[0]*c.cap;c.k.y=c.z+c.back[1]*c.cap}
   const ok=new Uint8Array(n.N);for(let i=0;i<n.N;i++)ok[i]=+n.free(n.X[i],n.Y[i],.27);let best=0,seen=null
   const start=n.nearest(goals[0][0],goals[0][1],1.25);const q=[start];seen=new Uint8Array(n.N);seen[start]=1;for(let h=0;h<q.length;h++){const v=q[h];for(let j=v*8,e=j+n.deg[v];j<e;j++){const w=n.links[j];if(!seen[w]&&ok[w]){seen[w]=1;q.push(w)}}}
   for(const c of list){c.k.x=c.x;c.k.y=c.z}
   const cut=[];for(let i=0;i<n.N;i++)if(ok[i]&&!seen[i])cut.push(i);return cut}
  for(let t=0;t<6;t++){const cut=keep();if(!cut.length)break;let any=0;for(const c of list)if(c.cap>0&&cut.some(i=>hypot(n.X[i]-c.x,n.Y[i]-c.z)<1.1)){c.cap=max(0,c.cap-.1);any=1}if(!any)break}
  n.shut=new Uint8Array(n.N)
 }
 function sat(x,z,a,u,v,X,Z,k,gap=0){const c=cos(a),s=sin(a),dx=X-x,dz=Z-z,ax=[[c,-s,u,v,1],[s,c,u,v,2],[k.c,-k.s,0,0,3],[k.s,k.c,0,0,4]];for(const q of ax){const ra=abs(q[0]*c-q[1]*s)*u+abs(q[0]*s+q[1]*c)*v,rb=abs(q[0]*k.c-q[1]*k.s)*k.u+abs(q[0]*k.s+q[1]*k.c)*k.v;if(abs(dx*q[0]+dz*q[1])>=ra+rb+gap-1e-4)return false}return true}
 // 길 찾기에 알림: 뒤로 나온 의자는 그 자리의 네모를 옮기고, 둘레 칸을 막힌 칸으로 표시
 const late=new Set();function place(c,who=c.user){const v=max(0,c.rest);if(abs(v-c.shift)<1e-4){late.delete(c);return}if(v>c.shift&&!clearAt(c,v,who)){late.add(c);return}late.delete(c);const n=F.nav;c.shift=v;c.k.x=c.x+c.back[0]*v;c.k.y=c.z+c.back[1]*v
  const g=n.grid(c.x,c.z);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const k=n.ids[g+i+j*nx];if(k>=0)n.shut[k]=+!n.free(n.X[k],n.Y[k],.262)}}
 const clearAt=(c,v,who)=>{const x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;for(const b of S.active)if(b!==who&&b.f===F&&hypot(b.x-x,b.y-z)<.60)return false;return true}
 function make(a,s){const q=shops.get(s),dry=rnd()<HALL6.water*1.4&&!a.carry6?.some(q=>q.how==='hand'||q.how==='cup'||q.how==='forearm'),m={id:++L.ordered,a,dry,shop:q,dish:q.menu[floor(rnd()*q.menu.length)],amt:0,water:dry?0:1,loc:'kitchen',born:now,start:0,from:1,left:rnd()<HALL6.leftover?.12+.22*rnd():0,rate:1+1.1*rnd()**2,fin:0};a.meal6=m;meals.add(m);return m}
 function seat(a){const c=chairs.get(a.chair);if(c){c.user=a;c.mode='seat';c.rest=0;place(c)}}
 // ───── 층을 떠났다 돌아온 손님(life27.js): 처음 장면의 음식을 거두고(clear), 먹던 그 음식을 먹던 만큼 다시 놓음(plant). where = table 식탁 · hand 든 쟁반 · kitchen 아직 주방
 api.clear=a=>{if(!F)return;if(a.meal6){meals.delete(a.meal6);a.meal6=null}const c=a.chair6||chairs.get(a.chair);if(c&&c.user===a){c.user=null;c.mode='rest';if(!(c.rest<0))c.rest=-.02-.08*rnd();place(c)}a.chair6=null;a.party=null}
 api.plant=(a,q,where,amt=1)=>{if(!F)return null;const s=shops.has(F.shops[q.shop])?F.shops[q.shop]:[...shops.keys()][floor(rnd()*shops.size)],m=make(a,s);if(q.dish)m.dish=q.dish
  if(where==='kitchen')return m;m.loc=where;m.start=now;m.dry=false;m.from=m.amt=min(1,max(where==='table'?.08:0,amt));m.water=q.water??.3+.6*m.amt
  if(where==='table'){m.seat=a.slot.q;seat(a)}else if(m.amt<.35){m.fin=1;m.lift=now}return m}
 // ───── 매 걸음
 api.tick=time=>{if(!F)return;now=time
  for(const a of S.active){if(a.f!==F){if(a.meal6)L.lost=(L.lost||0)+1;continue}
   if(a.role==='server'){server(a);continue}
   if(a.role!=='guest')continue
   let m=a.meal6
   if(!m&&a.state==='findBell'&&shops.has(a.s)){m=make(a,a.s);log('주문',[m.id,a.id,m.dish])}
   if(m){
    if(a.state==='pickup'){const q=m.shop
     if(m.loc==='kitchen'||m.loc==='plate'||m.loc==='pass'&&!m.t1){if(m.loc==='pass'&&now-m.set>.35){m.t1=now;const k=q.s.cook;a.since=k.since=now;a.due=k.due=now+2.0;if(globalThis.Audit38B)globalThis.Audit38B.release(a,k,m,now,q.passAt);else a.target=k.target=q.passAt.slice()}else{a.due=q.s.cook.due=now+.6}}
     else if(m.t1&&m.loc==='pass'&&now>=m.t1+1.0){m.loc='hand';q.pass=null;L.served++;log('내줌',[m.id])}
    }else if(m.loc==='pass'&&m.t1&&a.state!=='pickup'){m.loc='hand';m.shop.pass=null;L.served++}
    if(a.state==='eat'){if(m.loc==='hand'||m.back){m.loc='table';m.back=0;m.start=now;m.from=m.amt;m.w0=m.water;m.seat=a.slot.q;a.due+=40+90*rnd();log('앉음',[m.id])}
     if(a.party)together(a,m);if(m.dry&&now-m.start>2.6&&!(a.party&&a.party.b.meal6!==m&&!a.party.done))fetchWater(a,m);else if(!m.wait)eat(m,a)}
    else if(m.loc==='table'&&!a.tap7){m.loc='hand';m.fin=1;m.lift=now;if(rnd()<HALL6.mess){const v=F.open.find(v=>v.q===m.seat);if(v&&(!v.owner||v.owner===a))dirty(v,a)}}
    if(a.tap7)tap(a,m)
    if(a.state==='giveBack'&&m.loc==='hand'){const r=a.rack?.food6,u=now-a.since
     if(r&&!m.pile){const p=r.piles.filter(p=>p.list.length<HALL6.pile&&!(p.who?.id)).sort((x,y)=>x.list.length-y.list.length)[0];if(p){m.pile=p;m.level=p.list.length;p.list.push(m);m.t2=now;a.due=now+1.5}else a.due=max(a.due,now+.5)}
     if(m.pile&&now>=m.t2+.75){m.loc='rack';m.a=null;a.meal6=null;a.tray=false;a.pose=10;L.returned++;log('반납',[m.id,m.level+1])}}
   }
   if(a.party||!m&&a.state==='approach'&&shops.has(a.s))party(a)
   chair(a)
  }
  for(const q of shops.values())kitchen(q)
  for(const r of racks){const f=r.o.fifo;let any=false;for(let i=1;i<f.length;i++){const a=f[i-1],b=f[i],d=v=>hypot(v.x-r.o.q[0],v.y-r.o.q[1]);if(a.state==='return'&&b.state!=='giveBack'&&d(a)>d(b)+.6){f[i-1]=b;f[i]=a;any=true}}if(any)S.rackLine(r.o)}
  for(const h of crew)hall(h)
  for(const c of late)place(c)
  bagTick();grill()
  tidy()
  for(const j of F.jobs)if(j.kind==='clean'&&!j.pile&&!j.six){j.six=1;aim(j)}
 }
 // 물 뜨러 다녀오기: 쟁반은 식탁에 두고 컵만 들고 감
 function fetchWater(a,m){const t=taps.filter(t=>!t.who).sort((p,q)=>hypot(p.q[0]-a.x,p.q[1]-a.y)-hypot(q.q[0]-a.x,q.q[1]-a.y))[0];m.dry=false;if(!t||hypot(t.q[0]-a.x,t.q[1]-a.y)>26){m.nowater=1;return}
  t.who=a;const v=a.slot;v.owner=m;a.slot=null;a.tap7={t,v,t0:now,phase:'go',keep:max(20,a.due-now)};S.leaveChair(a);S.go(a,'browse',t.q,10);log('물 뜨러',[m.id]);L.taps=(L.taps||0)+1}
 function tap(a,m){const w=a.tap7,end=()=>{w.t.who=null;w.v.owner=a;a.slot=w.v;w.phase='back';if(a.chair!==w.v.q[3])a.chair=a.exitChair=-1;S.go(a,'toSeat',w.v.q,10)}
  if(w.phase==='go'){if(a.state==='look'){w.phase='fill';w.at=now;a.due=now+30;a.target=null}else if(a.state!=='browse'){if(a.slot){a.slot.owner=null;a.slot=null}S.go(a,'browse',w.t.q,10);if((w.tries=(w.tries||0)+1)>3)end()}}
  if(w.phase==='fill'){m.water=min(1,max(0,(now-w.at-.7)/1.6));if(now-w.at>2.9)end()}
  else if(w.phase==='back'){if(a.state==='eat'){m.back=1;a.due=now+w.keep;a.tap7=null;L.tapsBack=(L.tapsBack||0)+1}
   else if(a.state!=='toSeat'){if(a.slot&&a.slot!==w.v)a.slot.owner=null;w.v.owner=a;a.slot=w.v;a.chair=a.exitChair=-1;S.go(a,'toSeat',w.v.q,10)}
   else if(a.slot!==w.v){if(a.slot)a.slot.owner=null;w.v.owner=a;a.slot=w.v;S.go(a,'toSeat',w.v.q,10)}}}
 // 떠난 자리: 닦을 때까지 임자를 '치울 자리'로 둠
 function dirty(v,a){if(mess.has(v))return;const s=v.q,o={v,t:now,x:s[0]+.40*sin(s[2]),z:s[1]+.40*cos(s[2]),a:s[2]+rnd()*6,tissue:rnd()<.7,stain:rnd()<.55,wipe:0,asked:0};mess.set(v,o)}
 function tidy(){for(const [v,o] of mess){if(!v.owner)v.owner=o;if(o.wipe>=1){mess.delete(v);if(v.owner===o)v.owner=null;L.wiped=(L.wiped||0)+1;continue}
   if(v.owner===o&&!o.by&&!F.jobs.some(j=>j.seat===v.q)&&F.jobs.length<22&&!S.active.some(a=>a.role==='server'&&a.job?.seat===v.q&&(a.state==='serverWalk'||a.state==='clean'))){const j={q:v.q,seat:v.q,kind:'clean',for:0,deadline:now+120};F.jobs.unshift(j)}}}
 // 둘이 옴: 하나(b)는 자리를 맡고 외투를 옆 의자에 걸어 둠, 하나(a)는 주문. a 가 오면 손을 흔들고, 이어서 b 가 주문하러 감. 먼저 받은 사람은 기다렸다 같이 먹음
 const bagOf=b=>b.carry6?.find(q=>q.kind==='A11_shoulder'||q.kind==='A12_backpack')
 const bags=new Set() // 의자에 올려 둔 가방: 그 사람 어깨에서 내려 빈 의자 → 일행이 오면 바닥으로 → 일어날 때 다시 멤
 function bagTick(){for(const g of bags){const b=g.b;if(b.f!==F||!(b.state==='sit'||b.state==='eat'||b.party&&b.party===g.P)){globalThis.Audit38B?.collectBag?.(g,now);g.q.off=false;bags.delete(g);continue}if(!g.t1&&(g.P.a.state==='toSeat'&&hypot(g.P.a.x-g.c.x,g.P.a.y-g.c.z)<1.9||g.P.a.state==='eat'&&g.P.a.slot===g.P.va||b.party!==g.P))g.t1=now}}
 function party(a){const P=a.party
  if(!P){if(a.asked6===a.s&&now-a.askT<30)return;a.asked6=a.s;a.askT=now;if(rnd()>HALL6.party)return
   const b=S.active.filter(b=>b.f===F&&b!==a&&b.role==='guest'&&!b.party&&!b.party29&&!b.hands7&&!b.sale7&&!b.slide7&&!b.row7&&!b.meal6&&!b.pair&&!(b.cart7||b.park7||b.basket7||b.hand7||b.mach7||b.lock7?.c.busy)&&(b.state==='stroll'||b.state==='view'||b.state==='browse'&&!b.touch7)&&b.face6!==a.face6&&hypot(b.x-a.x,b.y-a.y)<22).sort((p,q)=>hypot(p.x-a.x,p.y-a.y)-hypot(q.x-a.x,q.y-a.y)+(bagOf(q)?9:0)-(bagOf(p)?9:0))[0];if(!b)return
   let best=null,err=1e9;for(const v of F.open)if(!v.owner&&!v.shop&&!mess.has(v))for(const w of F.open)if(w!==v&&!w.owner&&!w.shop&&!mess.has(w)){const d=hypot(v.q[0]-w.q[0],v.q[1]-w.q[1]);if(d<1.40&&d>.5){const e=hypot(v.q[0]-b.x,v.q[1]-b.y)+(d>1?0:2)+rnd()*4;if(e<err&&!F.nav.near(v.q[0],v.q[1],b,.56)){err=e;best=[v,w]}}}
   if(!best)return;const p={a,b,va:best[1],vb:best[0],phase:'hold',t:now};S.release(b);b.record=null;p.vb.owner=b;b.slot=p.vb;p.va.owner=p;a.party=b.party=p;L.parties=(L.parties||0)+1;S.go(b,'toBench',p.vb.q,10);log('일행',[a.id,b.id]);return}
  if(P.a!==a)return partner(P,a)
  const m=a.meal6;P.live=now
  if(!m&&a.s==null){return split6(P)}                         // 주문을 그만둠
  if(a.state==='toSeat'&&m&&a.slot!==P.va&&!a.tap7){if(a.slot)a.slot.owner=null;P.va.owner=a;a.slot=P.va;a.chair=a.exitChair=-1;a.chair6&&(a.chair6.user=null,a.chair6=null);S.go(a,'toSeat',P.va.q,14)}
  if(!m&&P.phase!=='hold'&&a.state!=='eat')split6(P)}
 function partner(P,b){const a=P.a
  if(P.phase==='hold'){if(b.state==='sit'){b.due=now+30;if(!P.sat){P.sat=now;const q=bagOf(b),c=chairs.get(P.va.q[3]);if(q&&c&&!c.user){const entry38={b,P,q,c,t0:now+.9,own:chairs.get(P.vb.q[3])};q.off=!globalThis.Audit38B?.reserve?.(entry38);c.rest=max(c.rest,.0);bags.add(entry38)}}if(a.state==='eat'&&a.party===P&&now-a.since>2.5&&!b.meal6){ // 이제 내 차례
      const v=b.slot;S.leaveChair(b);b.slot=null;v.owner=P;P.phase='order';if(!S.queue(b,null,F.shops.filter(s=>shops.has(s)))){b.slot=v;v.owner=b;P.phase='hold';b.exitChair=-1;return split6(P)}}}
   else if(b.state!=='toBench'){return split6(P)}}
  else if(P.phase==='order'){const m=b.meal6;if(!m&&b.s==null)return split6(P)
   if(b.state==='toSeat'&&m&&b.slot!==P.vb&&!b.tap7){if(b.slot)b.slot.owner=null;P.vb.owner=b;b.slot=P.vb;b.chair=b.exitChair=-1;b.chair6&&(b.chair6.user=null,b.chair6=null);S.go(b,'toSeat',P.vb.q,14)}
   if(b.state==='eat'){P.done=1;P.phase='eat'}}}
 function together(a,m){const P=a.party;if(P.a===a&&!P.done&&P.phase!=='eat'){m.wait=1;m.start=now;m.from=m.amt;a.due=now+30;if(now-(P.w0??(P.w0=now))>150){m.wait=0;P.done=1}return}
  if(P.done){m.wait=0;const b=P.a===a?P.b:P.a,n=b.meal6;if(n&&n.loc==='table'&&m.loc==='table'){n.wait=0;const end=now+100+80*rnd();for(const [x,y] of [[a,m],[b,n]]){x.due=end+rnd()*2;y.start=now;y.from=y.amt;x.party=null}L.together=(L.together||0)+1}else if(!n)a.party=null}}
 function split6(P){for(const x of [P.a,P.b])if(x.party===P){x.party=null;if(x.meal6)x.meal6.wait=0;if(x===P.b&&x.state==='sit')x.due=now+1;if(x.state==='eat'&&x.due-now<40)x.due=now+90}for(const v of [P.va,P.vb])if(v.owner===P)v.owner=null}
 // 다 먹은 자리를 치우러 가는 자리: 의자 뒤에서 손이 닿는 빈 칸
 function aim(j){const c=chairs.get(j.seat[3]);if(!c)return;j.chair=c;let k;const n=F.nav,v=max(0,c.rest)+c.d/2+.36;for(const [b,s] of [[v,0],[v+.08,.22],[v+.08,-.22],[v+.2,0]]){const x=c.x+c.back[0]*b+cos(c.a)*s,z=c.z+c.back[1]*b-sin(c.a)*s;if(n.free(x,z,.27)&&(k=n.nearest(x,z,1.25))>=0){j.q=[x,z,Math.atan2(c.x-x,c.z-z),-1];j.q.node=k;return}}}
 function eat(m,a){if(!isFinite(a.due))return;const u=min(1,max(0,(now-m.start-1.2)*m.rate/max(1,a.due-5-m.start))) /* 먹는 빠르기는 사람마다: 먼저 다 먹은 사람은 물을 마시며 기다림 */,t=ln(m.from,m.left,u);m.goal=t;m.wet=ln(m.w0??(m.w0=m.water),.16,min(1,u*1.05))
  if(!a.mouth6||a.mouth6.lift>.4||a.screenHeight<60||t<m.amt-.12){m.amt=min(m.amt,t);m.water=min(m.water,m.wet)}if(u>=1&&a.due-now<6){m.fin=1}if(u>=1)m.amt=m.left}
 // 담기: 다음에 나갈 한 그릇만. 주방 아래에서 쟁반을 꺼내 담고, 앞이 비면 앞으로 밂
 function kitchen(q){const s=q.s
  if(!q.plate){let best=null;for(const a of [s.pass,...s.ready,...s.wait.map(w=>w.owner)])if(a?.meal6?.loc==='kitchen'&&(a.state!=='bell'||a.due-now<HALL6.plate+1.4)&&a.state!=='findBell'&&(!best||(a===s.pass?-1:a.due===Infinity?a.since:a.due+1e3)<(best===s.pass?-1:best.due===Infinity?best.since:best.due+1e3)))best=a
   if(best){const m=q.plate=best.meal6;m.loc='plate';m.set=now;log('담기',[m.id,m.dish])}}
  if(q.plate){const m=q.plate;m.amt=min(1,max(0,(now-m.set-.55)/(HALL6.plate-.75)));if(now-m.set>=HALL6.plate&&!q.pass){m.loc='pass';m.amt=1;m.set=now;q.pass=m;q.plate=null}}
  const t=q.tub;if(t.list.length>=8||t.list.length&&now-t.t>70){for(const m of t.list){m.loc='washed';meals.delete(m);L.washed++}t.list=[]}}
 // ───── 의자: 앉을 때 빠지고, 일어나면 넣는 사람·덜 넣는 사람·그냥 가는 사람
 function chair(a){const i=a.chair;let c=a.chair6
  if(S.nine){// 의자는 앉고 일어나는 대본(seats9.js)이 움직임. 여기는 누가 쓰는지만 적음
   if(i>=0&&chairs.has(i)&&(!c||c.i!==i)){if(c){c.user=null;c.mode='rest';place(c)}c=a.chair6=chairs.get(i);c.user=a;c.mode='in'}
   if(!c)return
   if((a.state==='eat'||a.state==='sit')&&c.mode==='in'&&!a.seat9)seat(a)
   if(a.seat9?.way==='out'&&c.mode!=='out'){c.mode='out';c.rest=-.02-.08*rnd()}
   if(a.chair<0){a.chair6=null;c.user=null;c.mode='rest';c.since=now;place(c);L.in9=(L.in9||0)+1}
   return}
  if(i>=0&&chairs.has(i)&&(!c||c.i!==i)){c=a.chair6=chairs.get(i);c.user=a;c.mode='in';c.was=c.rest;c.pull=min(c.cap+.02,ln(...HALL6.pull,rnd()))}
  if(!c)return
  if((a.state==='eat'||a.state==='sit')&&c.mode!=='seat')seat(a)
  if(c.mode==='seat'&&a.exitChair>=0){// 일어나 나감: 뒤로 뺀 만큼 길에도 알림
   c.pull=min(c.cap,ln(...HALL6.pull,rnd()));if(clearAt(c,c.pull,a)){c.mode='out';c.rest=c.pull;place(c)}else c.pull=min(c.pull,.04)}
  if(a.chair<0){// 몸이 다 빠짐
   a.chair6=null;c.user=null;const w=female(a),p=HALL6.push[w?'women':'men'],u=a.tap7||a.party?1:rnd();c.mode='rest';c.since=now
   if(a.state==='toSeat'||a.state==='seatWait'||a.state==='toBench'){c.rest=min(c.cap,c.off??c.was??c.rest);place(c);return}
   if(u<p){c.next=u<p*HALL6.push.full?HALL6.full:ln(...HALL6.part,rnd());const k=u<p*HALL6.push.full?'full':'part';c.rest=max(c.rest,.02);a.tuck6=c.tk={c,k,t0:now,from:c.rest};L[k]=(L[k]||0)+1}
   else{L.leave=(L.leave||0)+1;c.ty=(rnd()-.5)*.30;place(c)}
   log('의자',[c.i,u<p?(c.next).toFixed(2):'그대로',a.id])}}
 // 참이면 그 사람은 이번 걸음에 서 있음(의자 넣는 중, 쟁반 더미 드는 중)
 api.hold=(a,time)=>{const t=a.tuck6
  if(t){const c=t.c,n=F.nav,face=w=>{const o=arc(w-a.a);a.a+=max(-TURN6,min(TURN6,o));return min(headStep6(o),a.seen6?headStep6(max(0,abs(arc(w-a.ra))-.35)+TURN6):1)}
   if(t.go)face(Math.atan2(c.x-a.x,c.z-a.y))
   // 그리는 몸이 아직 뒤따라오는 중이면 다 오고 나서 의자 쪽으로 돎
   if(!t.go&&a.seen6&&hypot(a.rx-a.x,a.ry-a.y)>.07&&time-t.t0<1.6)return true
   if(!t.go){const v=max(.52,t.from+c.d/2+.33),x=c.x+c.back[0]*v,z=c.z+c.back[1]*v,d=hypot(x-a.x,z-a.y),far=d>.17,k6=face(far?Math.atan2(x-a.x,z-a.y):Math.atan2(c.x-a.x,c.z-a.y)),h=min(d,far?.12*k6:.03) // 멀면 몸을 돌려 걸어가고, 다 와서는 의자를 보며 반걸음씩
    if(d<.02){t.go=time;return true}
    let X=a.x+(x-a.x)/d*h,Z=a.y+(z-a.y)/d*h;if(!n.free(X,Z,.256)){X=a.x+c.back[0]*.03;Z=a.y+c.back[1]*.03} // 모서리에 걸리면 먼저 뒤로 한 발
    if(time-t.t0>3.4||n.near(X,Z,a,.545)||!n.free(X,Z,.256)||!n.free((X+a.x)/2,(Z+a.y)/2,.254)){a.tuck6=null;L[t.k]--;if(t.done)a.due=time+30;else L.leave=(L.leave||0)+1;c.rest=t.from;c.ty=.1;place(c);return false}
    a.x=X;a.y=Z;n.insert(a);return true}
   const u=A6((time-t.go-.4)/.85),want=ln(t.from,c.next,u),e=max(c.d/2+.27,want+c.d/2+.36),x=c.x+c.back[0]*e,z=c.z+c.back[1]*e,d=hypot(x-a.x,z-a.y),h=min(d,.09);c.rest=want;place(c)
   if(d>.01){const X=a.x+(x-a.x)/d*h,Z=a.y+(z-a.y)/d*h;if(!n.near(X,Z,a,.545)&&n.free(X,Z,.256)){a.x=X;a.y=Z;n.insert(a)}}
   if(time-t.go>=1.55){c.rest=c.next;c.ty=0;place(c);a.tuck6=null;a.reach6=null;a.frozen=a.blocked=0;if(t.done)a.due=time+30}return true}
  // 일을 고르기 바로 전: 가까운 일을 맨 앞으로(치울 자리가 먼저)
  if(a.role==='server'&&!a.hall&&!a.goal&&a.due<=time&&F.jobs.length>1){let k=0,e=1e9;F.jobs.forEach((j,i)=>{const d=hypot(j.seat[0]-a.x,j.seat[1]-a.y)-(j.for===0?9:0)-(j.old??(j.old=0));if(d<e){e=d;k=i}});if(k)F.jobs.unshift(...F.jobs.splice(k,1));for(const j of F.jobs)j.old+=2}
  if(a.hall){const h=crew.find(h=>h.a===a);if(a.goal){if(a.state!=='home')S.go(a,'home',h.to,h.hold.length||h.push?14:10);return false}return true}
  return false}
 function server(a){if(a.hall)return;const j=a.job
  // 닦기: 의자를 두 손으로 넣으며 다가섬 → 몸을 숙여 행주로 식탁을 문지름(휴지는 행주와 함께 쥐어 감)
  if(a.state==='clean'&&j&&j.chair){const c=j.chair,o=[...mess.values()].find(o=>o.v.q===j.seat)
   if(!j.on){j.on=now;a.due=now+30;j.push=!c.user&&c.rest>(S.nine?.03:-.1);if(!c.user&&hypot(a.x-c.x-c.back[0]*max(0,c.rest),a.y-c.z-c.back[1]*max(0,c.rest))<.95){const from=j.push?max(c.rest,.02):c.rest;c.rest=from;c.next=j.push?ln(HALL6.full,HALL6.part[1],rnd()):from;a.tuck6=c.tk={c,k:'tidy',t0:now,from,done:1};if(j.push)L.tidy=(L.tidy||0)+1}else{j.wipe=now;a.due=now+4.4}}
   else if(!a.tuck6&&!j.wipe){j.wipe=now;a.due=now+4.4}
   if(j.wipe||a.tuck6)a.a+=max(-.4,min(.4,arc(j.seat[2]-a.a)))
   if(j.wipe&&o){o.by=a;o.job=j;o.wipe=min(1,max(.001,(now-j.wipe-.5)/3.2));if(now>=a.due-.3)o.wipe=1}
  }
 }
 // 미화 직원 한 바퀴: 더미 들기 → 통에 넣기 → 차면 주방으로 밀고 가기 → 돌아오기
 function hall(h){const a=h.a,c=h.cart,there=q=>hypot(a.x-q[0],a.y-q[1])<.02,to=(q,ph,pose=10)=>{h.to=q;h.phase=ph;h.t=now;if(there(q)){S.stop(a,'idle',pose);a.a=q[2]}else S.go(a,'home',q,pose)}
  // 빈 카트 복귀. 자리를 떠나는 손님의 발이 마지막 한 걸음까지
  // 빠져나간 뒤에만 그 자리에 카트를 세운다.
  if(h.wait&&!F.nav.near(h.block.x,h.block.y,a,.56)){
    const p=h.block
    let free=true
    for(const b of S.active){
      if(b===a||b.f!==F||Math.abs(b.x-p.x)>1||Math.abs(b.y-p.y)>1)continue
      const x=b.px-p.x,z=b.py-p.y,dx=b.x-b.px,dz=b.y-b.py
      const t=max(0,min(1,-(x*dx+z*dz)/max(1e-9,dx*dx+dz*dz)))
      if((x+t*dx)**2+(z+t*dz)**2<.505**2){free=false;break}
    }
    if(free){h.wait=0;c.x=p.x;c.z=p.y;c.a=0;p.born=a.stamp;F.nav.insert(p)}
  }
  if(a.goal)return;const u=now-h.t
  if(a.state!=='idle'&&a.state!=='clean')S.stop(a,'idle',10)
  if(['toPile','toCart','toDoor','back'].includes(h.phase)&&!there(h.to))return to(h.to,h.phase,h.hold.length||h.push?14:10)
  switch(h.phase){
   case 'idle':{const p=h.R.flatMap(r=>r.piles).filter(p=>p.list.length&&p.list.every(m=>m.loc==='rack')).sort((x,y)=>y.list.length-x.list.length)[0]
    if(c.list.length>=14||c.list.length>7&&!p&&now-c.t>30){h.push=1;F.nav.remove(h.block);const q=[...h.door.door,Math.atan2(h.door.x-h.door.door[0],h.door.z-h.door.door[1]),-1];q.node=h.door.door.node;return to(q,'toDoor',14)}
    if(p&&p.list.length>=2){h.p=p;return to(h.spot,'toPile')}
    if(!there(h.base))to(h.base,'idle');break}
   case 'toPile':h.phase='take';h.t=now;S.stop(a,'clean',14);a.a=PI;h.p.who=a;h.n=0;break
   case 'take':if(u>.3+h.n*.42){const m=h.p.list.at(-1);if(m?.loc==='rack'&&h.n<HALL6.pile){h.p.list.pop();m.loc='pile';m.t3=now;m.k=h.n++;m.h=h;h.hold.push(m)}else if(u>h.n*.42+.9){h.p.who=null;to(h.base,'toCart',14)}}break
   case 'toCart':h.phase='drop';h.t=now;S.stop(a,'clean',14);a.a=0;for(const m of h.hold){m.loc='cart';m.t4=now;m.n=c.list.length;c.list.push(m)}c.t=now;break
   case 'drop':if(u>.8){h.hold=[];h.phase='idle';S.stop(a,'idle',10)}break
   case 'toDoor':h.phase='empty';h.t=now;S.stop(a,'clean',14);for(const m of c.list){m.loc='tub';m.t4=now;m.from6=[c.x,c.z,c.a];m.n=h.door.list.length;m.tub=h.door;h.door.list.push(m)}h.door.t=now;c.list=[];log('주방으로',[h.door.list.length]);break
   case 'empty':if(u>1.6)to(h.base,'back',14);break
   case 'back':h.push=0;h.phase='idle';S.stop(a,'idle',10);c.x=h.base[0];c.z=h.base[1]+.93;c.a=0;h.wait=1;break
  }}
 // ───── 그리기: 엔진이 관절을 푼 뒤 부름. R = createFoods6, people = 그린 사람 차례, M = 그 관절 행렬
 let stock=null;const DISH=(k,amt=1)=>{const n='dish_'+k;if(!stock[n].stages)return n;const s=amt>.83?0:amt>.5?1:amt>.16?2:3;return s?n+'_'+s:n},D6=[-.043,.019,.074]
 api.draw=(R,people,M,clock,ROW6=288)=>{if(!F||!R.ready)return R.end();api.last=R.stats;stock=R.items;const G=ground,I=R.items,dt=last==null?0:min(.2,max(0,clock-last));last=clock
  const diners38=[]
  for(const m of meals)if(m.seat&&m.loc==='table')diners38.push({q:m.seat,id:m.id,tray:true})
  globalThis.Audit38?.arrange?.(diners38,.415)
  const idx=new Map();for(let j=0;j<people.length;j++)idx.set(people[j],j)
  const size=.43
  function full(m,B,cup=null,spoon=null){const l=R.lod(m,size),d=I[DISH(m.dish)];R.put(['tray',DISH(m.dish,m.amt)],l,B,m.amt,d.deep||0,d.narrow||1,m.fin);R.put(['cup'],l,cup||off(B,I.cup.at),1,0,1,m.water);R.put(['spoon'],l,spoon||off(B,I.spoon.at))
   const hot=m.loc==='table'?1-(clock-(m.hot??(m.hot=m.loc==='table'&&m.id<=L.seeded?clock-50*(m.id%3):clock)))/110:1;if(l<2&&hot>.05&&m.amt>.3&&(d.deep||m.dish==='tteokbokki'))for(let i=0;i<3;i++){const f=(clock*.38+i*.333+m.id*.37)%1,X=off(B,[D6[0]+.02*sin(f*5+m.id+i*3),D6[1]+.05+f*.12,D6[2]]),y=R.right,z=.8+f*1.0,o=at(X[3],X[7],X[11],y);for(const c of [0,4,8,1,5,9])o[c]*=z;R.put(['steam'],l,o,.95*sin(PI*f)*hot)}}
  for(const m of meals){let B=null,a=m.a,j=a?idx.get(a):null,q=m.shop,cup=null,spoon=null
   if(m.loc==='kitchen'||m.loc==='washed')continue
   if(m.loc==='plate')B=blend(at(q.stack.x+.086*-sin(q.stack.a),.845+G+q.stack.n*.0135,q.stack.z-.086*cos(q.stack.a),q.stack.a),q.plateM,A6((clock-m.set)/.55),.10)
   else if(m.loc==='pass')B=blend(q.plateM,q.passM,A6((clock-m.set)/.4))
   if(m.loc==='rack'||m.pile&&m.loc==='hand'){const r=racks.find(r=>r.piles.includes(m.pile)),p=m.pile;B=at(p.x,r.y+m.level*.113,r.z+.086,PI)}
   if(m.loc==='hand'||m.loc==='table'||m.loc==='pass'&&m.t1){
    if(j==null){if(m.loc==='pass'){}else if(m.loc==='rack'){}else if(m.seat&&m.loc==='table'){const s=m.seat,x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]);B=at(x,.762+G+.004-.002,z,s[2])}else continue}
    else{const k=j*ROW6;let H=bone(M,k+16*12,[0,-.008,-.086]);if(a.tray8)H=blend(H,a.tray8.M,a.tray8.k);let E=H
     if(m.loc==='table'&&(a.state!=='eat'||m.back)){const s=m.seat,x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]);E=at(x,.740+G+.004,z,s[2]);if(a.tap7){const h=k+14*12,D0=[M[h+1],M[h+5],M[h+9]],l=hypot(...D0),bx=[M[h],M[h+4],M[h+8]],n=hypot(...bx);cup=blend(off(E,I.cup.at),at(M[h+3]+D0[0]/l*.085-bx[0]/n*.045,M[h+7]+D0[1]/l*.085-.045,M[h+11]+D0[2]/l*.085-bx[2]/n*.045,a.ra),A6((clock-a.tap7.t0)/.5))}}
     if(m.loc==='table'&&a.state==='eat'&&!m.back){const s=m.seat;if(s){const x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]),W=at(x,.740+G+.004,z,s[2]);E=blend(H,W,A6((clock-m.start)/.35)*(a.due-clock<1.9?A6((a.due-clock-1.2)/.6):1))}
      const pr=a.draw?.prop;if(pr===5||pr===6){const w=A6((clock-(m.pt??(m.pt=clock)))/.3);cup=bone(M,k+17*12,[0,0,0]);const rest=off(E,I.cup.at);cup=pr===5?cup:blend(rest,cup,0);if(pr===6){const u=bone(M,k+18*12,[0,0,0]),o=new Float32Array(12);for(let r=0;r<3;r++){o[r*4]=u[r*4+2];o[r*4+1]=u[r*4+1];o[r*4+2]=-u[r*4];o[r*4+3]=u[r*4+3]-u[r*4+2]*.144}spoon=o}}else m.pt=null}
     if(m.loc==='pass')B=blend(B,E,A6((clock-m.t1-.62)/.38));else if(m.pile)B=blend(E,B,A6((clock-m.t2-.15)/.6),.05);else{B=E;if(m.t1&&clock-m.t1<1.02)B=blend(q.passM,E,A6((clock-m.t1-.62)/.38))}}}
   if(m.loc==='pile'){const h=m.h,s=idx.get(h.a);if(s==null)continue;const p=m.pile,r=racks.find(r=>r.piles.includes(p)),A=at(p.x,r.y+m.level*.113,r.z+.086,PI),T=bone(M,s*ROW6+16*12,[0,-.008,-.086]);stack(m,A6((clock-m.t3)/.55),A,T,m.k,h.hold.length,1);continue}
   if(m.loc==='cart'||m.loc==='tub'){const h=m.h,c=m.loc==='cart'?h.cart:m.tub,s=idx.get(h.a),T=off(at(c.x,.475+G,c.z,c.a),[0,0,-.086]);if(!R.sees(c.x,.7,c.z,1))continue
    const A=m.loc==='tub'?off(at(m.from6[0],.475+G,m.from6[1],m.from6[2]),[0,0,-.086]):s==null?T:bone(M,s*ROW6+16*12,[0,-.008,-.086]);stack(m,A6((clock-m.t4-(m.k||0)*.05)/.6),A,T,m.n,m.loc==='tub'?m.tub.list.length:c.list.length,2);continue}
   if(!B||!R.sees(B[3],B[7],B[11])&&!(cup&&R.sees(cup[3],cup[7],cup[11])))continue
   full(m,B,cup,spoon)}
  // 겹쳐 든 더미: 쟁반은 쟁반끼리, 그릇은 그릇끼리, 컵은 컵끼리
  function stack(m,u,A,T,k,N,cols){const l=R.lod(m,size),d=I[DISH(m.dish)],lift=.18*(u<1);R.put(['board'],l,blend(A,off(T,[0,k*.0135,0]),u,lift));const c=k%cols,h=floor(k/cols),X=off(T,[cols>1?c*.215-.065:0,N*.0135-.0135+h*.030,0])
   R.put([DISH(m.dish,0)],l,blend(A,X,u,lift),min(m.amt,.04),d.deep||0,d.narrow||1,0);R.put(['cup'],l,blend(off(A,I.cup.at),off(T,[I.cup.at[0]-c*.0,N*.0135-.0135+.019+k*.026,c*.09]),u,lift),1,0,1,0)}
  for(const q of shops.values()){const t=q.stack;if(!R.sees(t.x,.9,t.z))continue;const l=R.lod(t,size),B=off(at(t.x,.822+G,t.z,t.a),[0,0,-.086]);R.put(['stand'],l,at(t.x,G,t.z,t.a));for(let i=l===2?t.n-1:0;i<t.n;i++)R.put(['board'],l,off(B,[0,i*.0135,0]))}
  for(const g of bags){if(g.stable38)continue;const c=g.c,o=g.own,A=at(c.x+c.back[0]*(c.off??0),G-.022+(1-A6((clock-g.t0)/.6))*.35,c.z+c.back[1]*(c.off??0),c.a+c.yaw),s=(c.x-o.x)*cos(o.a)-(c.z-o.z)*sin(o.a)>.1?-1:1,B=at(o.x+cos(o.a)*s*.30-o.back[0]*.16,G-.43,o.z-sin(o.a)*s*.30-o.back[1]*.16,o.a);if(clock<g.t0||!R.sees(A[3],.6,A[11]))continue
   const t=g.q.tint||[.2,.15,.12];R.put([g.q.kind==='A12_backpack'?'pack':'bag'],R.lod(g,.4),g.t1?blend(A,B,A6((clock-g.t1)/.9),.10):A,t[0]*1.6,t[1]*1.6,t[2]*1.6)}
  // 진동벨: 계산하고 받아 손에 쥠 → 울리면 빨간 불이 깜빡임 → 받을 때 카운터에 돌려놓음
  for(const m of meals)if(m.a&&(m.loc==='kitchen'||m.loc==='plate'||m.loc==='pass')){const a=m.a,j=idx.get(a);if(j==null)continue;const r=a.bellSide===1?14:11,h=j*ROW6+r*12,D0=[M[h+1],M[h+5],M[h+9]],n=hypot(...D0),bx=[M[h],M[h+4],M[h+8]],e=hypot(...bx),w=r===11?1:-1,ring=a.state==='passWait'||a.state==='collect',f=ring&&(clock*3+m.id)%1<.55?1:0
   const H=at(M[h+3]+D0[0]/n*.10+w*bx[0]/e*.028,M[h+7]+D0[1]/n*.10+w*bx[1]/e*.028,M[h+11]+D0[2]/n*.10+w*bx[2]/e*.028,a.ra),p=m.shop.passAt,s=m.shop.s,C=at(p[0]+(s.staff[0]-s.chef[0])*.34,p[2]-.03,p[1]+(s.staff[1]-s.chef[1])*.34,0)
   const B=m.t1?blend(H,C,A6((clock-m.t1)/.45),.04):blend(C,H,A6((clock-m.born-.05)/.5),.04);if(R.sees(B[3],B[7],B[11]))R.put(['bell'],R.lod(m,.12,'lodB'),B,.25+f*3,.03+f*.1,.03+f*.08)}
  for(const o of mess.values())if(R.sees(o.x,.75,o.z)){const u=1-o.wipe,l=R.lod(o,.12),y=.7425+G+.002;if(o.stain&&u>.05){const B=at(o.x,y,o.z,o.a);for(const i of [0,2,4,6,8,10])B[i]*=u;R.put([o.a%1<.5?'ring':'stain'],l,B)}if(o.tissue){const T=at(o.x+.1*cos(o.a),y,o.z+.1*sin(o.a),o.a),j=o.by?idx.get(o.by):null;let B=T;if(o.wipe>.18&&j!=null){const h=j*ROW6+11*12;B=blend(T,at(M[h+3]+M[h+1]*.95,M[h+7]+M[h+5]*.95+.012,M[h+11]+M[h+9]*.95,o.a),A6((o.wipe-.18)/.08))}if(o.wipe<.97)R.put(['tissue'+(1+floor(o.a*7)%3)],l,B)}}
  for(const t of tubs)if(R.sees(t.x,.5,t.z))R.put(['tub'],R.lod(t,.5),at(t.x,G,t.z,t.a+PI/2))
  for(const h of crew){const a=h.a,c=h.cart,j=idx.get(a);if(h.push||h.wait){const x=a.rx??a.x,z=a.ry??a.y,y=a.ra??a.a,near=h.phase==='toDoor'&&!a.goal?1:0;c.x=x+sin(y)*.60;c.z=z+cos(y)*.60;c.a=y}
   if(R.sees(c.x,.5,c.z))R.put(['tub'],R.lod(h,.5),at(c.x,G,c.z,c.a))}
  for(const a of people){const q=a.carry6?.find(q=>q.kind==='A13_overcoat'),c=a.chair6;if(!q)continue;const on=c&&a.state==='eat'&&clock-a.since>.7&&a.due-clock>1.7;if(!on){if(a.coat6){q.off=false;a.coat6=0}continue}
   if(!a.coat6){a.coat6=a.since<0?clock-9:clock;q.off=true}const v=c.off??0,x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;if(!R.sees(x,.7,z))continue;const t=q.tint||[.3,.2,.12],B=at(x,G+.22*(1-A6((clock-a.coat6)/.45)),z,c.a+c.yaw);R.put([a.id%3?'coat':'puffer'],R.lod(q,.6,'lodC'),B,t[0]*1.5,t[1]*1.5,t[2]*1.5)}
  // 번호판: 다 된 음식이 앞에 나오면 그 번호가 켜짐. 정리 중 표지: 닦는 동안만 식탁에 세움
  for(const q of shops.values()){const b=q.board,m=q.pass;if(!R.sees(b.x,1.1,b.z))continue;const l=R.lod(b,.33),B=at(b.x,b.y,b.z,b.a);R.put(['call'],l,B);if(m){const n=m.id%100;R.put(['nt'+floor(n/10),'no'+n%10],l,B)}}
  for(const o of mess.values())if(o.by&&o.wipe>0&&o.wipe<1&&R.sees(o.x,.8,o.z)){const s=o.v.q,f=o.wipe<.5?A6(o.wipe/.15):A6((1-o.wipe)/.12),j=idx.get(o.by),T=at(s[0]+cos(s[2])*.20+sin(s[2])*.36,.7425+G+.002,s[1]-sin(s[2])*.20+cos(s[2])*.36,s[2]+PI);let B=T;if(j!=null){const h=j*ROW6+14*12;B=blend(at(M[h+3]+M[h+1]*.9,M[h+7]+M[h+5]*.9-.08,M[h+11]+M[h+9]*.9,s[2]+PI),T,f,.06)}R.put(['sign'],R.lod(o,.16,'lodS'),B)}
  for(const a of people)if(a.role==='server'&&!a.hall&&(a.state==='clean'||a.state==='serverWalk'&&a.job?.kind==='clean')){const h=idx.get(a)*ROW6+11*12,f=a.state==='clean'?(a.wipe8||0):0;if(!R.sees(M[h+3],M[h+7],M[h+11]))continue;if(a.state!=='clean'||!globalThis.Audit38B)R.put(['cloth'],R.lod(a,.19,'lodW'),blend(at(M[h+3]+M[h+1]*.72,M[h+7]+M[h+5]*.72-.03,M[h+11]+M[h+9]*.72,a.ra),at(M[h+3]+M[h+1]*.9,max(.7425+G,M[h+7]+M[h+5]*.95-.028),M[h+11]+M[h+9]*.9,a.ra),f))}
  tools(R,people,M,ROW6)
  // 의자 312개: 앉고 서는 만큼 앞뒤로
  if(S.nine)for(const c of chairs.values()){const P=S.nine.chair(F,c.i),k=cos(c.a),n=sin(c.a),x=c.x+k*P[0]+n*P[1],z=c.z-n*P[0]+k*P[1];c.off=-P[1];c.yaw=P[2];if(R.sees(x,.5,z))R.put(['chair'],R.lod(c,.85),at(x,0,z,c.a+P[2]))}
  else for(const c of chairs.values()){const a=c.user;let v=c.rest,y=c.ty
   if(a){const s=a.sit4||0,d=hypot((a.rx??a.x)-c.x,(a.ry??a.y)-c.z);if(c.mode==='in')v=ln(max(c.was,ln(c.was,c.pull,A6((1.05-d)/.4))),.02,A6(s/.8));else if(c.mode==='seat')v=.02+(c.pull??.28)*(1-A6((s-.1)/.75));else v=c.rest;y=0;a.seatPull6=v}
   if(c.tk){if(c.tk.go){v=slide(c.tk,clock);c.off=v;if(clock>c.tk.go+1.6)c.tk=null}else if(clock>c.tk.t0+3)c.tk=null}
   if(c.off==null)c.off=v;const w=a?2.2:9;c.off+=max(-w*dt,min(w*dt,v-c.off));c.yaw+=max(-.6*dt,min(.6*dt,y-c.yaw))
   const x=c.x+c.back[0]*c.off,z=c.z+c.back[1]*c.off;if(!R.sees(x,.5,z))continue;R.put(['chair'],R.lod(c,.85),at(x,0,z,c.a+c.yaw))}
  return R.end()}
 const slide=(t,clock)=>t.go?ln(t.from,t.c.next,A6((clock-t.go-.4)/.85)):t.from
 // 의자를 미는 손: 등받이 위쪽 모서리를 짚음(엔진의 물건 집기와 같은 규격 a.reach6)
 let K=null
 api.hands=(clock)=>{if(!F)return;K??=reachKit();for(const a of S.active){if(a.f!==F)continue;let c=null,k=0
   if(a.tuck6){c=a.tuck6.c;const g=a.tuck6.go;k=g?A6((clock-g+.05)/.38)*A6((g+1.55-clock)/.25):0}
   const Q=a.party;if(Q&&Q.b===a&&a.state==='sit'&&a.sit4>.95&&Q.a.state==='toSeat'){const d=hypot(Q.a.rx-a.rx,Q.a.ry-a.ry);if(d<6&&d>1.4&&!(a.wave6&&clock-a.wave6.t>2.6)){const w=a.wave6||(a.wave6={t:clock}),u=A6((clock-w.t)/.45)*A6((d-1.4)/.8)*A6((w.t+2.6-clock)/.5)/* 가까이 왔을 때 잠깐만. 전에는 먼 데서부터 내내 손을 들고 있었음 */,H=1,b={drop:.44,pitch:.02,yaw:0},s=-1,r=K.pose(b,s,[s*(.30+.09*sin((clock-w.t)*7.5)),1.38,.10],[s*.12+.22*sin((clock-w.t)*7.5+.5),1,.05],a.build||1),z=-K.hipAt(b)[2],m=v=>[v[0],v[1],v[2]+z]
    a.reach6=Object.assign(a.reach6||{},{k:u,grip:.05,side:s,...b,yaw:0,back:0,tip:m(r.tip),dir:r.dir,wrist:m(r.wrist),elbow:m(r.elbow),cut:0,bend:r.bend,other:{k:0},look:[Q.a.rx,1.5,Q.a.ry]});a.push6={wave:1};continue}}else if(a.wave6)a.wave6=null
   const wj=a.role==='server'&&!a.tuck6&&a.state==='clean'&&a.job?.wipe?a.job:null
   if(wj){const u=clock-wj.wipe,f=A6((u-.05)/.55)*A6((4.25-u)/.55),s=wj.seat,fx=sin(s[2]),fz=cos(s[2]),z=sin((u-.6)*5.2)*A6((u-.6)/.3)*A6((3.7-u)/.3),P=a.push6||(a.push6={}),e=.36+.035*sin(u*2.1),tip=K.toLocal([s[0]+fx*e+fz*z*.15,.762,s[1]+fz*e-fx*z*.15],a.rx,a.ry,a.ra,a.stature)
    if(f<=.01){a.push6=null;a.reach6=null;a.wipe8=0;continue}if(!P.w||clock-P.t>.05){const r=K.solve({tip,hand:-1,W:a.build||1,want:[0,-.55,.83]});P.w=1;P.b={drop:r.drop,pitch:r.pitch,yaw:r.yaw};P.d=r.dir;P.t=clock}
    const r=K.pose(P.b,-1,tip,P.d,a.build||1),o=K.pose(P.b,1,[.17,.875,.36],[0,-.4,.9],a.build||1);a.wipe8=f;a.cut8=r.cut;a.reach6=Object.assign(a.reach6||{},{k:f,grip:.2,side:-1,...P.b,back:K.hipAt(P.b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:r.cut,bend:r.bend,other:{k:f,side:1,grip:.3,tip:o.tip,dir:o.dir,wrist:o.wrist,elbow:o.elbow},look:[s[0]+fx*.45,.76,s[1]+fz*.45]});continue}
   const W7=a.tap7&&(a.state==='browse'||a.state==='look'||a.state==='toSeat');if((a.state==='bell'||a.state==='passWait'||W7)&&a.meal6){const f=s=>!a.carry6?.some(q=>!q.off&&q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm')),s=W7?1:f(-1)?-1:f(1)?1:0;if(s){const e=a.hold7||(a.hold7={t:clock}),b={drop:0,pitch:.03,yaw:0},r=K.pose(b,s,[s*.05,1.04+.006*sin(clock*1.3),.36],[-s*.42,.10,.9],a.build||1);a.bellSide=s
     a.reach6=Object.assign(a.reach6||{},{k:A6((clock-e.t)/.6),grip:.25,side:s,...b,back:K.hipAt(b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:0,bend:r.bend,other:{k:0},look:a.state==='passWait'||(clock+a.id)%7<2?K.toWorld(r.tip,a.rx,a.ry,a.ra,a.stature):null});a.push6={bell:1};continue}}else a.hold7=null
   if(a.seat9?.tray&&a.meal6?.loc==='hand'&&a.reach6?.k>.01){const w=a.seat9.tray,t=K.toWorld([-w*.30,1.0,.33],a.rx,a.ry,a.ra,a.stature);a.tray8={k:a.reach6.k,M:off(at(t[0],t[1]+ground+.022,t[2],a.ra),[0,0,-.086])};continue}
   if(!c||k<=.01){a.tray8=null;if(a.push6){a.push6=null;a.reach6=null}continue}
   const H=a.stature,v=slide(a.tuck6,clock),P=a.push6||(a.push6={}),bx=c.x+c.back[0]*(v+.165),bz=c.z+c.back[1]*(v+.165),rx=cos(c.a),rz=-sin(c.a),two=!a.meal6||a.meal6.loc!=='hand',w=a.push6?.s||-1,tilt=cos(a.ra-c.a)<0?-1:1,T=s=>K.toLocal([bx+rx*s*.15*tilt,.853,bz+rz*s*.15*tilt],a.rx,a.ry,a.ra,H),tip=T(w)
   if(!P.b||clock-P.t>.04){const r=K.solve({tip,hand:w,W:a.build||1,want:[0,-.35,.94],two:two?T(-w):null});P.b={drop:min(.05,r.drop),pitch:min(two?.44:.40,r.pitch),yaw:two?0:max(-.3,min(.3,r.yaw))};P.s=r.side;P.d=r.dir;P.t=clock}
   const r=K.pose(P.b,P.s,tip,P.d,a.build||1),o=two?K.pose(P.b,-P.s,T(-w),[-P.d[0],P.d[1],P.d[2]],a.build||1):K.pose(P.b,-P.s,[-P.s*.30,1.0,.37],[P.s*.12,.12,.98],a.build||1);if(!two){const t=K.toWorld([-P.s*.30,1.0,.33],a.rx,a.ry,a.ra,H);a.tray8={k,M:off(at(t[0],t[1]+ground+.022,t[2],a.ra),[0,0,-.086])}} // 쟁반은 다른 손으로 받쳐 옆으로 비켜 듦(미는 팔이 쟁반을 안 뚫게)
   a.reach6=Object.assign(a.reach6||{},{k,grip:.45,side:P.s,...P.b,back:K.hipAt(P.b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:r.cut,bend:r.bend,other:o?{k,side:-P.s,grip:.45,tip:o.tip,dir:o.dir,wrist:o.wrist,elbow:o.elbow}:{k:0},look:k>.5?[bx,.85,bz]:null})}}
 // 포장마차에서 굽는 직원: 손님이 없을 때 철판 위로 몸을 숙이고 도구로 뒤집음(전에는 빈손으로 서 있음)
 const GRILL6=/노을 마당|해돋이 마당/,toolOf=s=>({2573:'pick',2567:'ladle',2585:'ladle',2609:'ladle',2612:'ladle'})[s.id]||'tongs'/* 타코야끼 송곳 · 떡볶이·아이스크림·음료 국자 · 나머지 집게 */
 function grill(){for(const s of F.shops){const c=s.cash;if(!c||s.food||!GRILL6.test(s.title))continue;const on=c.state==='ready'&&!c.goal&&!c.hands7&&!s.fifo.length;c.tool6=on?toolOf(s):null;if(c.state==='ready'&&!c.goal){const p=on?17:10;if(c.pose!==p)c.pose=p}}}
 function tools(R,people,M,ROW6){for(let j=0;j<people.length;j++){const a=people[j];if(!a.tool6){a.toolK=0;continue}const k=j*ROW6+11*12;if(!R.sees(M[k+3],M[k+7],M[k+11]))continue
   const D=[M[k+1],M[k+5],M[k+9]],e=hypot(...D)||1,y=[D[0]/e,D[1]/e-.75,D[2]/e],l=hypot(...y);for(let i=0;i<3;i++){y[i]/=l;D[i]/=e}let x=[cos(a.ra),0,-sin(a.ra)],d=x[0]*y[0]+x[2]*y[2];x=x.map((v,i)=>v-d*y[i]);const n=hypot(...x)||1;x=x.map(v=>v/n);const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],o=new Float32Array(12);for(let r=0;r<3;r++){o[r*4]=x[r];o[r*4+1]=y[r];o[r*4+2]=z[r];o[r*4+3]=M[k+r*4+3]+D[r]*.095*(a.stature||1)+y[r]*.03-(r===1?.018:0)}
   R.put([a.tool6],R.lod(a,.25,'lodT'),o)}}
 // ───── 셈 맞추기: 주문 = 주방 + 나간 것, 나간 것 = 먹는 중 + 반납
 api.check=()=>{const n={kitchen:0,plate:0,pass:0,hand:0,table:0,rack:0,pile:0,cart:0,tub:0};for(const m of meals)n[m.loc]++;const out=n.hand+n.table,back=n.rack+n.pile+n.cart+n.tub+L.washed
  let clash=0,held=0;for(const a of S.active)if(a.meal6){held++;if(a.meal6.a!==a)clash++}
  const list=[...chairs.values()];let over=0,deep=0;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const p=list[i],q=list[j],f=(c)=>c.off??c.rest,x=p.x+p.back[0]*f(p),z=p.z+p.back[1]*f(p),X=q.x+q.back[0]*f(q),Z=q.z+q.back[1]*f(q);if(hypot(x-X,z-Z)>.7)continue;if(sat(x,z,p.a+p.yaw,p.w/2,p.d/2,X,Z,{c:cos(q.a+q.yaw),s:sin(q.a+q.yaw),u:q.w/2,v:q.d/2}))over++}
  return {...n,...L,out,back,ok:L.ordered===n.kitchen+n.plate+n.pass+L.served+L.seeded&&L.served+L.seeded===out+L.returned&&L.returned===back&&!clash&&!L.lost,chairOver:over}}
 return api
}
if(typeof module!=='undefined')module.exports={createFoodhall,HALL6}
