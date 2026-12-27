// 문 열기: 유리 냉장문(손잡이를 당기면 문짝이 손을 따라 돌고, 놓으면 끝까지 열렸다가 저절로 닫힘), 자동문(다가오면 열림), 계산대 옆 막이.
// 문짝 그림은 moving.js(드는 물건과 한 묶음)로 그려 그리기 횟수가 안 늘고, 배경에 굳어 있는 손잡이·유리 반쪽은 열린 동안만 감춤.
const DOOR6={wide:.058,y0:.474,y1:2.02,open:1.6,pull:.62,tint:[.30,.345,.40,1]}
function createDoors6(C){
 const {S,f,moving,ground:G,run,hand,sideTaken}=C,{sin,cos,atan2,hypot,abs,min,max,exp}=Math,cfg=DOOR6,nav=f.nav,now=()=>C.now,use={'유리문':0,'뚜껑':0,'못 엶':0}
 const ghost=(x,y)=>({ghost:1,role:'ghost',still7:true,tray:false,a:0,bin:-1,park:null,born:-1,x,y,px:x,py:y,stamp:0,master:null})
 // ───── 유리 냉장문: u 경첩→손잡이, n 통로 쪽
 const doors=(S.touch?.doors||[]).map(d=>{const u0=[d.at[0]-d.hinge[0],d.at[2]-d.hinge[1]],n=[-sin(d.a),-cos(d.a)],out=u0[0]*n[0]+u0[1]*n[1],r=u0[0]*-n[1]+u0[1]*n[0],s=r<0?-1:1,u=[-n[1]*s,n[0]*s],R=abs(r),P=(k,o)=>[d.hinge[0]+u[0]*k+n[0]*o,d.hinge[1]+u[1]*k+n[1]*o]
  return {d,i:d.i,u,n,R,out,W:R+cfg.wide,th:0,goal:0,user:null,ready:false,grab:null,parts:null,hy:[d.at[1]-.18,d.at[1]+.18],spots:[P(.03,.22),P(.03,.50)],sweep:d.slide?[]:[P(.03,.22),P(.03,.50),P(.36,.36)],g:null}}) // d.slide = 미닫이: 다 열렸을 때 손잡이가 옮겨 간 거리
 const dirs=q=>{const c=cos(q.th),s=sin(q.th);return [[q.u[0]*c+q.n[0]*s,q.u[1]*c+q.n[1]*s],[q.n[0]*c-q.u[0]*s,q.n[1]*c-q.u[1]*s]]}
 const knob=(q,th)=>{if(q.d.slide){const u=th/cfg.open;return q.d.at.map((v,i)=>v+q.d.slide[i]*u)}const c=cos(th),s=sin(th),k=q.R*c-q.out*s,o=q.R*s+q.out*c;return [q.d.hinge[0]+q.u[0]*k+q.n[0]*o,q.d.at[1],q.d.hinge[1]+q.u[1]*k+q.n[1]*o]}
 function draw(q){
  if(q.th<=.002){if(q.parts){for(const p of q.parts)moving.drop(p.o);q.parts=null}return}
  if(!q.parts){const H=cfg.y1-cfg.y0,b=(ox,oy,oz,w,h,t,kind='M07_slab')=>({ox,oy,oz,o:moving.add(kind,{size:[w,h,t],tint:kind==='M07_slab'?cfg.tint:null,r:1.3})}),W=q.W
   q.parts=[b(0,cfg.y0,0,W,H,1,'M08_pane'),b(0,cfg.y0,0,W,.026,.018),b(0,cfg.y1-.026,0,W,.026,.018),b(0,cfg.y0,0,.02,H,.018),b(W-.02,cfg.y0,0,.02,H,.018),b(q.R-.013,q.hy[0],q.out,.026,q.hy[1]-q.hy[0],.022),b(q.R-.009,q.hy[0]+.03,q.out/2,.018,.02,abs(q.out)),b(q.R-.009,q.hy[1]-.05,q.out/2,.018,.02,abs(q.out))]}
  const [e,m]=dirs(q),yaw=atan2(-e[1],e[0]);for(const p of q.parts){const o=p.o;o.x=q.d.hinge[0]+e[0]*p.ox+m[0]*p.oz;o.z=q.d.hinge[1]+e[1]*p.ox+m[1]*p.oz;o.y=p.oy;o.yaw=yaw}}
 const guard=q=>{if(q.g||q.d.slide)return;q.g=q.spots.map(p=>ghost(...p));for(const g of q.g){g.master=q.user;nav.insert(g)}},unguard=q=>{if(q.g)for(const g of q.g)nav.remove(g);q.g=null}
 const blocked=(q,a)=>q.sweep.some(p=>nav.near(p[0],p[1],a,.5))
 const ahead=[0,-.30,.95],above=[0,-.72,.69]
 function* pull(a,q){a.hands7=true;const t0=now();while(blocked(q,a)){if(now()-t0>5){use['못 엶']++;a.hands7=false;q.bad=true;return}yield .3}
  guard(q);const h=hand(a,q.d.hand),side=q.d.hand;h.to(now(),.6,{pin:.05,at:knob(q,0),dir:q.d.slide?above:ahead,grip:.9,tag:'문'});yield .62
  q.grab=h;h.to(now(),.62,{pin:.05,at:knob(q,q.d.slide?cfg.open*.6:cfg.pull),dir:q.d.slide?above:[side*.1,-.22,.97],grip:.9,tag:'문 당김'});yield .60
  q.grab=null;q.goal=cfg.open;use[q.d.slide?'뚜껑':'유리문']++;h.to(now(),.5);yield .5;a.hands7=false;q.ready=true}
 // sim 이 물어보는 곳: 이 자리는 어디 서서 하나 / 문이 열렸나(true = 아직 기다림)
 const at=s=>{const q=doors[s.door];return q&&[q.d.x,q.d.z,q.d.a,-1]}
 const fits=(a,s)=>{const q=doors[s.door];return !!q&&!q.user&&q.th<=.002&&a.role==='guest'&&!sideTaken(a,q.d.hand)&&!a.cart7&&!a.park7&&!nav.near(q.d.x,q.d.z,a,.62)&&reachable(s,q)&&!blocked(q,a)}
 // 문 앞 자리에서 그 물건에 팔이 닿나(물건마다 한 번만)
 const K=reachKit(),memo=new Map();function reachable(s,q){if(memo.has(s))return memo.get(s);let ok=0;for(const H of [.9,1,1.07]){const c=K.toLocal([s.at[0],s.at[1]-G,s.at[2]],q.d.x,q.d.z,q.d.a,H),size=s.size.map(v=>v/H),a=K.toLocal([s.x,0,s.z],q.d.x,q.d.z,q.d.a,H);for(const h of [1,-1]){const g=gripOf(size,h,s.up);if((!s.up||K.solve({tip:K.add(c,[0,g.off[1]+s.up/H,0]),want:UP7,hand:h,front:a[2]+s.front/H,top:s.top/H,W:1}).ok)&&K.solve({tip:K.add(c,g.off),want:g.two?K.unit([-h*.05,-.12,1]):s.up?UP7:null,two:g.two?K.add(c,[-g.off[0],g.off[1],g.off[2]]):null,hand:h,front:a[2]+s.front/H,top:s.top/H,W:1}).ok){ok++;break}}}
  memo.set(s,ok===3);return ok===3}
 const go=(a,s)=>{const q=doors[s.door];q.user=a;q.spot=s;q.ready=q.bad=q.began=false;return at(s)}
 function wait(a,s){const q=doors[s.door];if(q.user!==a||q.bad){S.untouch(a);a.due=S.time;return true}if(q.ready)return false;if(!q.began){q.began=true;run(a,pull(a,q))}return true}
 // 냉장고로 곧장 가는 손님. 한꺼번에 네 명까지
 let near7=null
 function seek(a){if(doors.reduce((n,q)=>n+ +!!q.user,0)>=4)return false;near7??=S.touch.spots.filter(s=>s.door>=0&&(!S.can||S.can(s))&&reachable(s,doors[s.door]));for(let k=0;k<6&&near7.length;k++){const s=near7[~~(S.random()*near7.length)];if(S.touch.free(s)&&fits(a,s)&&S.touch.reserve(s,a.id)){a.touch7=s;a.act7=null;S.go(a,'browse',go(a,s));return true}}return false}
 let last=null
 function frame(t){const dt=last==null?0:min(.1,max(0,t-last));last=t
  gateFrame(dt)
  for(const q of doors){const a=q.user
   if(a){const T=a.act7?.T,e=a.act7?.end,gone=a.touch7!==q.spot
    if(q.ready&&(gone||T&&t>(e==='back'||e==='feel'?T.drop+.45:T.hold+.1))){q.goal=0;q.ready=false;q.shut=true;if(q.g)for(const g of q.g)g.master=q}
    if(gone&&q.th<=.002&&!q.ready){q.user=null;q.shut=false;q.grab=null;q.goal=0;unguard(q)}
    else if(gone&&!q.shut){q.goal=0;q.grab=null;q.shut=true}}
   if(q.grab){const p=q.grab.tip(.05),v=q.d.slide;if(p&&v)q.th=max(q.th,min(cfg.open,cfg.open*v.reduce((n,x,i)=>n+x*(p[i]-q.d.at[i]),0)/v.reduce((n,x)=>n+x*x,0)));else if(p){const x=p[0]-q.d.hinge[0],z=p[2]-q.d.hinge[1],w=atan2(x*q.n[0]+z*q.n[1],x*q.u[0]+z*q.u[1])-atan2(q.out,q.R);q.th=max(q.th,min(1,max(0,w)))}}
   else if(q.goal>q.th)q.th=min(q.goal,q.th+max(.25,(q.goal-q.th)*5)*dt)
   else if(q.goal<q.th)q.th=max(0,q.th-(.35+min(1.5,q.th*2.2))*dt)
   q.d.open=q.th/cfg.open;if(q.d.art){if(q.th<=.002&&q.g&&!q.user)unguard(q);continue} // art = 문짝 그림이 남의 것(open 0~1 을 읽어 그림)
   const show=q.th>.002;if(show!==!!q.hid){q.hid=show;pane?.set(q,show)}
   if(show||q.parts){draw(q);if(!show&&q.g&&!q.user)unguard(q)}}}
 // ───── 계산대 옆 막이: 직원이 계산대를 열러 들어가고 닫고 나올 때 밀고 지나감(양쪽으로 열림, 저절로 닫힘)
 const gates=(C.lanes||[]).map(L=>{const [cx,cz,w]=L.counter,s=L.staff[0]>cx?1:-1,zh=cz-w/2,q={L,cx,s,z:zh-.38,d:{hinge:[cx,zh],at:[cx,G+.95,zh-.46]},u:[0,-1],n:[s,0],R:.46,out:0,th:0,goal:0,grab:null,user:null,parts:null,rest:null};L.gate7=q;return q})
 const inner=q=>[q.cx+q.s*.73,q.z,q.s>0?-Math.PI/2:Math.PI/2,-1],outer=q=>[q.cx-q.s*.73,q.z,q.s>0?Math.PI/2:-Math.PI/2,-1]
 const LIN=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)).concat(1)
 function drawGate(q){
  if(!q.id)return;if(!q.parts){const W=.76,b=(ox,oy,oz,w,h,t,c,fix)=>({ox,oy,oz,fix,o:moving.add('M07_slab',{size:[w,h,t],tint:LIN(c),r:1})})
   q.parts=[b(0,.007,0,.043,.99,.153,'#a9b4ba',1),b(W-.043,.007,0,.043,.99,.153,'#a9b4ba',1),b(.046,.289,0,W-.092,.68,.038,'#604131'),b(.046,.935,0,W-.092,.065,.062,'#ad7952')]
   for(const s of [1,-1])q.parts.push(b(W-.18,.80,s*.045,.083,.036,.05,'#b78d51'))}
  for(const p of q.parts){const [e,m]=dirs(p.fix?{...q,th:0}:q),o=p.o;o.x=q.d.hinge[0]+e[0]*p.ox+m[0]*p.oz;o.z=q.d.hinge[1]+e[1]*p.ox+m[1]*p.oz;o.y=G+p.oy;o.yaw=atan2(-e[1],e[0])}}
 function* pass(a,q,inward,next){const sg=inward?q.s:-q.s,to=inward?inner(q):outer(q);C.say(a,'xPass');a.a=atan2(sg,0);yield .25
  const t0=now();while(q.user||q.th>.01||nav.near(to[0],to[1],a,.55)){if(now()-t0>12)break;yield .3}
  q.user=a;q.n=[sg,0];a.door7=true;yield* C.slide(a,[q.cx-sg*.44,q.z],.7);const h=hand(a,sg>0?-1:1);h.to(now(),.42,{at:[q.cx-sg*.03,G+.95,q.d.hinge[1]-.46],dir:[0,-.25,.97],grip:.15,tag:'막이'});yield .44
  q.grab=h;const p=knob(q,.5);h.to(now(),.42,{at:[p[0]-sg*.03,G+.95,p[2]],dir:[0,-.25,.97],grip:.15,tag:'막이'});yield .42;q.grab=null;q.goal=1.5;h.to(now(),.4);yield .38
  yield* C.slide(a,to,.8);a.door7=false;a.hands7=false;a.slide7=false;use['막이']=(use['막이']||0)+1;q.away=a;next()}
 const enter=c=>S.go(c,'xGate',outer(c.station.gate7)),exit=c=>S.go(c,'xGateOut',inner(c.station.gate7))
 function arrive(a,k){if(k==='xGate'){run(a,pass(a,a.station.gate7,true,()=>S.go(a,'xTill',a.station.staff)));return true}if(k==='xGateOut'){run(a,pass(a,a.station.gate7,false,()=>C.tidy(a)));return true}return false}
 function gateFrame(dt){for(const q of gates){const o=q.th,a=q.user;if(!a&&globalThis.Home38?.live?.snav)q.goal=globalThis.Home38.staffGate(q.cx,q.z)?1:0
   if(q.grab){const p=q.grab.tip(0);if(p)q.th=max(q.th,min(1,atan2((p[0]-q.d.hinge[0])*q.n[0]+.03,-(p[2]-q.d.hinge[1]))))}
   else if(q.goal>q.th)q.th=min(q.goal,q.th+max(.3,(q.goal-q.th)*6)*dt)
   else if(q.goal<q.th)q.th=max(0,q.th-(.5+min(1.8,q.th*2.4))*dt)
   if(q.goal&&q.away===a&&a&&hypot(a.rx-q.d.hinge[0],a.ry-q.d.hinge[1])>.99&&!nav.near(q.cx+q.n[0]*.4,q.z,a,.45))q.goal=0
   if(a&&q.away===a&&!q.goal&&q.th===0)q.user=q.away=null
   if(q.th!==o||!q.parts)drawGate(q)}}
 // ───── 배경에 굳어 있는 문짝 감추기(화면에서만)
 let pane=null
 function attach(view,root){
  const recs=new Map(),find=re=>{let m=null;root.traverse(o=>{if(!m&&o.isMesh&&re.test(o.name)&&!o.geometry.isInstancedBufferGeometry)m=o});return m},stamp=p=>p.isInterleavedBufferAttribute?p.data:p
  function pick(m,test,to){if(!m)return null;const p=m.geometry.attributes.position,d=stamp(p),A=d.array,st=p.isInterleavedBufferAttribute?d.stride:3,of=p.offset||0,o=m.matrixWorld.elements,L=[];for(let i=0,k=of;i<p.count;i++,k+=st){const v=test(A[k]+o[12],A[k+1]+o[13],A[k+2]+o[14]);if(v)L.push([k,A[k],A[k+1],A[k+2],...to(A[k],A[k+1],A[k+2],v)])}return {d,A,st,L}}
  const put=(r,j)=>{if(!r||!r.L.length)return;let lo=1e9,hi=0;for(const q of r.L){r.A[q[0]]=q[j];r.A[q[0]+1]=q[j+1];r.A[q[0]+2]=q[j+2];lo=min(lo,q[0]);hi=max(hi,q[0]+r.st)}const d=r.d;d.updateRange.offset=0;d.updateRange.count=max(hi,d.updateRange.count>0?d.updateRange.count:0);if(d.touch7!==d.version){d.needsUpdate=true;d.touch7=d.version}r.v=d.version}
  const made=q=>{const h=q.d.hinge,loc=(x,z)=>[(x-h[0])*q.u[0]+(z-h[1])*q.u[1],(x-h[0])*q.n[0]+(z-h[1])*q.n[1]],W=q.W+.006
   const bar=pick(find(/fittings/),(x,y,z)=>{if(abs(y-q.d.at[1])>.32)return 0;const [k,o]=loc(x,z);return abs(k-q.R)<.03&&o>-.03&&o<q.out+.05},()=>[0,-9,0])
   const glass=pick(find(/glazing/),(x,y,z)=>{if(y<.3||y>2.3)return 0;const [k,o]=loc(x,z);return abs(k)<.03&&abs(o)<.03},(x,y,z)=>[x+q.u[0]*W,y,z+q.u[1]*W])
   if(bar?.L.length){let a=9,b=0;for(const v of bar.L){a=min(a,v[2]);b=max(b,v[2])}if(b-a>.1&&b-a<.7)q.hy=[a,b]}
   return [bar,glass]}
  const redraw=()=>(globalThis.B5?.inner46||globalThis.B5?.resize)?.()
  pane={recs,set(q,on){if(on){const L=made(q);recs.set(q,L);for(const r of L)put(r,4)}else{for(const r of recs.get(q)||[])if(r&&r.L.every(v=>r.A[v[0]]===Math.fround(v[4])))put(r,1);recs.delete(q)}redraw()}}
  // 화면이 움직여 배경이 새로 채워졌으면 다시 감춤
  for(const q of gates){const o=(globalThis.Unit21?.data?.objs||[]).find(v=>v.kind==='gate'&&v.basis&&hypot(v.basis[0]+260-q.cx,18-v.basis[1]-q.z)<.12);if(o){q.id=o.id;C.gone(o.id)}}
  const old=view.again,end=view.dispose;view.again=()=>{old();for(const [q,L] of recs)if(L.some(r=>r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]+1]!==Math.fround(r.L[0][5])||r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]]!==Math.fround(r.L[0][4]))){const N=made(q);recs.set(q,N);for(const r of N)put(r,4)}}
  view.dispose=()=>{for(const q of [...recs.keys()])pane.set(q,false);pane=null;end()}}
 return {doors,fits,seek,enter,exit,arrive,gates,go,wait,frame,attach,use}
}
// ═════ 층마다 있는 문: 자동문(감지기) · 직원 카드문. 자리·종류는 층 자료(F.doors, tools/people_floor.cjs 가 뽑음)만 보고 돎 → 다른 층도 자료만 있으면 됨.
// 틀: T = 문 길이 쪽, N = 문이 열려 나오는 쪽(+). 여닫이 문짝은 경첩에서 0~1.534 라디안, 미닫이는 0~1.
const WAY6={near:1.5,hold:1.5,open:.62,shut:1.15,turn:1.534,rate:.32}
function createDoorways6({frames,active,riders,random,lift,ground:G=0,clock,stop,go,walk,release,free:clear}){
 const {sin,cos,abs,min,max,hypot,atan2,asin}=Math,cfg=WAY6,H=createHands(G),moving=typeof createMoving==='function'?createMoving():null,scripts=new Map(),stat={'자동문 열림':0,'문 앞 기다림':0,'카드문':0,'당김':0,'밂':0,'어깨':0},all=[]
 let now=0,last=null
 for(const f of Object.values(frames)){f.ways=(f.p.doors||[]).map(d=>({...d,f,v:0,goal:0,seen:-9,th:[0,0],user:null,stuck:0}));f.cards=f.ways.filter(q=>q.kind==='card');f.autos=f.ways.filter(q=>q.kind==='slide'||q.kind==='swing');all.push(...f.ways)}
 const loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]],at=(q,t,n)=>[q.x+q.u[0]*t+q.n[0]*n,q.z+q.u[1]*t+q.n[1]*n]
 const open=q=>q.kind==='held'?1:q.kind==='card'?max(...q.th)/cfg.turn:q.v
 const frameOf=a=>a.f||a.ride6&&frames[a.ride6.key]
 // ───── 감지기: 문 앞 1.5 m(문짝이 나오는 쪽은 문짝 길이만큼 더)에 문 쪽으로 오는 사람, 또는 문턱에 있는 사람
 function sense(q,L,t){let need=false,block=false;const reach=q.kind==='swing'?q.w/q.pair+.05:0
  for(const a of L){const [T,N]=loc(q,a.x,a.y),out=abs(N);if(out>2.7||abs(T)>q.w/2+.45)continue
   const v=(a.wx||0)*q.n[0]+(a.wz||0)*q.n[1],to=N*v<-.25*out&&out<cfg.near+(N>0?reach:0)+.15&&abs(T+((a.wx||0)*q.u[0]+(a.wz||0)*q.u[1])*out/abs(v))<q.w/2+.5
   if(out<.55||to)need=true
   if(reach&&N>.05&&N<reach+.12){if(q.v>.05)need=true;else if(!to&&out<reach)block=true}}
  if(need&&block&&q.v<.05&&q.stuck<3){q.stuck+=.125;need=false}else if(!block)q.stuck=0 // 문짝이 나올 자리에 서 있는 사람이 비킬 때까지
  if(need){if(!q.goal){q.goal=1;stat['자동문 열림']++}q.seen=t}else if(t-q.seen>cfg.hold)q.goal=0}
 // 문이 덜 열렸으면 문짝이 닿지 않는 데서 멈춰 기다림
 function hold(a){const R=a.ride6;if(R?.out&&R.port.type==='elevator'&&R.q>R.l[1]-.25&&R.q<R.l[1]+.12&&lift.open(R.port.id)<.75){lift.call(R.port.id);if(!R.shut7){R.shut7=1;stat['닫힌 승강기 앞 기다림']=(stat['닫힌 승강기 앞 기다림']||0)+1}return true} // 타기 전에 문이 닫혔으면 다시 부르고 문 앞에서 기다림
  const f=frameOf(a);if(!f?.autos.length||a.way7&&a.slide7)return false
  for(const q of f.autos){if(q.v>.84)continue;const [T,N]=loc(q,a.x,a.y),out=abs(N);if(out>1.6||abs(T)>q.w/2+.5)continue
   const h=a.wx||a.wz?[a.wx,a.wz]:[sin(a.a),cos(a.a)],v=h[0]*q.n[0]+h[1]*q.n[1];if(N*v>-.2*out)continue
   const L=q.kind==='swing'&&N>0?q.w/q.pair+.33:.52;if(out>L||out<.12)continue
   const cross=T+(h[0]*q.u[0]+h[1]*q.u[1])*out/abs(v);if(abs(cross)>q.w/2+.2)continue
   if(a.wait9w!==q){a.wait9w=q;stat['문 앞 기다림']++}q.seen=now;q.goal=1;return true}
  a.wait9w=null;return false}
 function tick(t){now=t
  for(const S of [active,riders])for(const a of S){if(a.wqx!=null){const x=a.x-a.wqx,z=a.y-a.wqz,l=hypot(x,z);if(l>.012&&l<.6){a.wx=x/l;a.wz=z/l}else if(l>=.6)a.wx=a.wz=0}a.wqx=a.x;a.wqz=a.y}
  for(const f of Object.values(frames)){if(!f.autos.length)continue;const L=[];for(const a of active)if(a.f===f)L.push(a);for(const a of riders)if(a.ride6?.key===f.key)L.push(a);for(const q of f.autos)sense(q,L,t)}
  // 대본에 따라 걷는 직원
  for(const [a,r] of scripts){const m=r.move;if(!m)continue;const d=hypot(m.to[0]-a.x,m.to[1]-a.y);if(d<1e-3){r.move=null;r.at=0;continue}
   const s=min(d,m.v*.125),x=(m.to[0]-a.x)/d,z=(m.to[1]-a.y)/d,V=a.f.nav,open=(ux,uz)=>{const nx=a.x+ux*s,nz=a.y+uz*s,o=V.near(nx,nz,a,.515);return !V.near(a.x+ux*.3,a.y+uz*.3,a,.46)&&(!o||hypot(o.x-nx,o.y-nz)>hypot(o.x-a.x,o.y-a.y)+1e-6)}
   let ux=x,uz=z;if(!open(x,z)){m.wait+=.125;let ok=false
    if(m.wait>1.5&&m.face==null){const w=atan2(x,z),k=m.side||=random()<.5?1:-1;for(const u of [.5,-.5,.95,-.95,1.4,-1.4]){const p=sin(w+u*k),q=cos(w+u*k);if(V.free(a.x+p*s,a.y+q*s,.265)&&open(p,q)){ux=p;uz=q;ok=true;if(u<0)m.side=-k;break}}}
    if(!ok)continue}
   let k6=1;if(m.face==null){const o=arc(atan2(ux,uz)-a.a);k6=headStep6(o);a.a+=clamp(o,-TURN6,TURN6)}a.x+=ux*s*k6;a.y+=uz*s*k6;V.insert(a)}}
 // ───── 직원 카드문: 카드 → 삑 → 손잡이를 당기거나 밀고 지나감 → 저절로 닫힘
 const hinge=q=>q.hu??q.leaf*(q.w/2-.042)
 const leafAt=(q,th,r,off,y)=>{const c=cos(th),s=sin(th),h=hinge(q),t=h-q.leaf*r*c+q.leaf*off*s,n=r*s+off*c,p=at(q,t,n);return [p[0],G+y,p[1]]}
 const readers=new Map()
 function reader(q,sg){const k=q.i+'/'+sg;if(readers.has(k)||!moving)return readers.get(k);const p=at(q,q.rd,sg*.115),yaw=atan2(q.n[0]*sg,q.n[1]*sg),c=cos(yaw),s=sin(yaw),add=(u,y,o,w,h,d,tint)=>moving.add('M07_slab',{x:p[0]+c*(u-w/2)+s*o,y:G+y,z:p[1]-s*(u-w/2)+c*o,yaw,size:[w,h,d],tint,r:.2})
  const r={p,yaw,box:add(0,1.05,0,.078,.13,.022,[.035,.04,.05,1]),led:add(0,1.145,.012,.05,.012,.004,[.8,.05,.04,1])};readers.set(k,r);return r}
 for(const q of all)if(q.kind==='card')reader(q,q.s)
 const run=(a,g)=>scripts.set(a,{g,at:now,move:null})
 function* walkTo(a,to,v=1.0,face=null){const r=scripts.get(a);r.move={to,v,face,wait:0};if(face!=null)a.a=face;yield Infinity}
 const hand=(a,s)=>a.hand9=H.make(a,s)
 const bothFull=a=>[1,-1].every(s=>a.carry6?.some(c=>c.side===s&&/hand|cup|forearm/.test(c.how)))
 function* cross(a,q,inward){const sg=inward?q.s:-q.s,pull=sg>0,face=atan2(-q.n[0]*sg,-q.n[1]*sg),rh=q.rh??q.lw-.126,hy=q.hy??.93,full=bothFull(a),b=cos(face),c=sin(face)
  const sideOf=p=>{const x=p[0]-a.rx,z=(p[2]??p[1])-a.ry;return cos(a.ra)*x-sin(a.ra)*z>0?1:-1}
  stop(a,'xWay',10);a.hands7=true;a.a=face;yield .45;let h
  if(inward){const r=reader(q,sg);if(r&&!full){h=hand(a,sideOf(r.p));const hip={at:H.world(a,[h.side*.19,.98,.13]),dir:[0,-.6,.8],grip:.8};h.to(clk,.32,hip);yield .34;const card=moving.add('M03_card',{r:.2});card.hold={h,a,pin:.034,pitch:-.35,up:.022}
     h.to(clk,.45,{at:[r.p[0]+q.n[0]*sg*.05,G+1.115,r.p[1]+q.n[1]*sg*.05],dir:[0,-.1,.99],grip:.8,tag:'카드'});yield .62;r.led.tint=[.05,.75,.2,1];q.beep=clk;stat['카드문']++;yield .28;h.to(clk,.30,hip);yield .30;moving.drop(card)}else{q.beep=clk;stat['카드문']++;yield .5}}
  a.slide7=a.door7=true;const j=q.leaf>0?1:0
  if(pull){const p=leafAt(q,0,rh,.085,hy);h=hand(a,sideOf(p));h.to(clk,.45,{pin:.04,at:p,dir:[0,-.15,.98],grip:.9,tag:'손잡이'});yield .47;q.grab={h,rh};h.to(clk,.62,{pin:.04,at:leafAt(q,.62,rh,.085,hy),dir:[0,-.15,.98],grip:.9,tag:'당김'});yield .60;q.grab=null;q.goalT=cfg.turn;stat['당김']++;h.to(clk,.45);yield .55
   while(q.th[j]<1.2)yield .1;yield* walkTo(a,at(q,q.mid,.95),.95);yield* walkTo(a,at(q,q.mid,-.95),1.0)}
  else{const p=leafAt(q,0,rh-.06,-.045,1.02);if(full){stat['어깨']++;a.a=face+(q.leaf*sg>0?.7:-.7)}else{h=hand(a,sideOf(p));h.to(clk,.42,{at:p,dir:[0,.1,.99],grip:.15,tag:'문판'});yield .44}
   q.push={a,sg,h:full?null:h,rh:rh-.06,reach:full?.24:.46};stat['밂']++;yield* walkTo(a,at(q,q.mid,-sg*.95),.78,full?a.a:face);q.push=null;q.goalT=cfg.turn;if(h){h.to(clk,.4);yield .1}}
  q.goalT=0;const r=readers.get(q.i+'/'+q.s);if(r&&inward)r.led.tint=[.8,.05,.04,1]}
 function* trip(a,q){yield* cross(a,q,true);yield* walkTo(a,q.far,.95);globalThis.Audit38?.logged(a,q);stop(a,'xWayIn',10);a.a=atan2(q.n[0]*-q.s,q.n[1]*-q.s);a.hands7=false;yield 9+random()*14
  yield* walkTo(a,q.inn,.9);yield* cross(a,q,false);yield* walkTo(a,q.near,1.0);let n=0;while(!clear(a,q)&&n++<40)yield .25
  a.slide7=a.door7=a.hands7=false;a.way7=null;q.user=null;walk(a)}
 const finished=(a)=>{if(a.role!=='patrol'||a.way7||!a.f?.cards.length||!(a.wayAt==null?(a.wayAt=now+random()*40,0):now>a.wayAt))return false
  let b=null,bd=70;for(const q of a.f.cards)if(!q.user&&!q.busy6/* 영화관·마당 사람 길목 */&&!a.f.nav.near(q.stand[0],q.stand[1],a,.7)){const d=hypot(q.stand[0]-a.x,q.stand[1]-a.y)+random()*25;if(d<bd){bd=d;b=q}}
  b=globalThis.Audit38?.guard?.(a,b)||b;a.wayAt=now+20+random()*50;if(!b)return false;b.user=a;a.way7=b;release(a);go(a,'xWay',[...b.stand,atan2(-b.n[0]*b.s,-b.n[1]*b.s),-1]);return true}
 const arrive=(a,k)=>{if(k!=='xWay')return false;run(a,trip(a,a.way7));return true}
 const retry=(a,k)=>{if(k!=='xWay')return false;a.way7.user=null;a.way7=null;walk(a);return true}
 // ───── 프레임마다
 let clk=0
 function frame(t){clk=t;const dt=last==null?0:min(.1,max(0,t-last));last=t
  for(const [a,r] of [...scripts]){let n=0;while(scripts.get(a)===r&&t>=r.at&&n++<12){const q=r.g.next();if(q.done){scripts.delete(a);break}r.at=q.value===Infinity?Infinity:max(r.at===0?t:r.at,t-.05)+q.value}
   }
  for(const q of all){if(q.kind==='held')continue;if(q.kind!=='card'){const g=q.goal?1:0;if(q.v!==g)q.v=g>q.v?min(1,q.v+dt/cfg.open):max(0,q.v-dt/(q.kind==='swing'?cfg.shut*1.25:cfg.shut));continue}
   const j=q.leaf>0?1:0,o=q.th[j];if(q.home38&&!q.user)q.goalT=q.home38()>0?cfg.turn:0;if(q.grab){const p=q.grab.h.tip(.04);if(p){const h=at(q,hinge(q),0),x=p[0]-h[0],z=p[2]-h[1],T=-(x*q.u[0]+z*q.u[1])*q.leaf,N=x*q.n[0]+z*q.n[1];q.th[j]=max(o,min(1.1,max(0,atan2(N,T)-atan2(.085,q.grab.rh))))}}
   else if(q.push){const {a,sg,h,rh,reach}=q.push,N=loc(q,a.rx,a.ry)[1]*sg,k=(reach-N)/rh;q.th[j]=max(o,k<=0?0:k>=.97?min(cfg.turn,o+dt*2.6):asin(k));if(h&&t>=(q.push.t||0)){q.push.t=t+.1;if(q.th[j]<1.15&&N>-.05)h.to(t,.13,{at:leafAt(q,min(1.3,q.th[j]+.06),rh,-.045,1.02),dir:[0,.1,.99],grip:.15,tag:'문판'});else if(!q.push.off){q.push.off=1;h.to(t,.45)}}}
   else if(q.goalT&&o<cfg.turn)q.th[j]=min(cfg.turn,o+max(.25,(cfg.turn-o)*4.5)*dt)
   else if(!q.goalT&&o>0){// 닫힘 장치: 천천히, 문턱이나 문짝이 도는 자리에 사람이 있으면 멈춤
     let who=null;const c=at(q,q.mid,.25);who=q.f.nav.near(c[0],c[1],null,.62);if(!who)q.th[j]=max(0,o-(cfg.rate+min(.75,o*.7))*dt)}}
  for(const a of active)if(a.hand9){const r=a.hand9.sample(t);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.way7||!a.hands7)a.hand9=null}}
  if(moving)for(const q of moving.all)if(q.hold){const h=q.hold,p=h.h.tip(h.pin);if(p){[q.x,q.y,q.z]=p;q.y+=h.up;q.yaw=h.a.ra;q.pitch=h.pitch}}}
 // ───── 화면: 문짝만 사람 장면으로 옮겨 그림(움직이는 동안만). 배경은 열리기 시작할 때와 다 닫혔을 때 두 번만 다시 그림
 let V=null
 function attach(T,unit,scene,redraw){
  if(!unit?.leaf26||V)return null;const root=new T.Group();root.name='움직이는 문짝';unit.scene.updateWorldMatrix(true,false);root.position.setFromMatrixPosition(unit.scene.matrixWorld);scene.add(root)
  const make=(m,order)=>{const g=new T.BufferGeometry(),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=order;root.add(mesh);let cap=0,buf,b,ix;return {mesh,set(L){let nv=0,ni=0;for(const p of L){nv+=p.V.length/9;ni+=p.I.length}mesh.visible=ni>0;if(!ni)return;const two=m.side!==T.DoubleSide?2:1
    if(nv>cap){cap=Math.ceil(nv*1.4)+200;g.dispose();buf=new Float32Array(cap*9);b=new T.InterleavedBuffer(buf,9).setUsage(T.DynamicDrawUsage);g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));g.setAttribute('uv',new T.InterleavedBufferAttribute(b,2,3));g.setAttribute('finish',new T.InterleavedBufferAttribute(b,4,5));ix=null}
    if(!ix||ix.length<ni*two){ix=new Uint32Array(Math.ceil(ni*two*1.4)+600);g.setIndex(new T.BufferAttribute(ix,1).setUsage(T.DynamicDrawUsage))}
    let v=0,k=0;for(const p of L){buf.set(p.V,v*9);for(let i=0;i<p.I.length;i++)ix[k++]=p.I[i]+v;v+=p.V.length/9}if(two>1){ix.copyWithin(ni,0,ni);for(let j=0;j<ni;j+=3){const a=ix[j+1];ix[j+1]=ix[j+2];ix[j+2]=a}k*=2}
    b.updateRange.count=nv*9;b.needsUpdate=true;g.index.updateRange.count=k;g.index.needsUpdate=true;g.setDrawRange(0,k)},free(){g.dispose()}}}
  const A=make(unit.ink26.solid,0),B=make(unit.ink26.blend,22),find=q=>{let b=-1,bd=.12;unit.doors.forEach((d,i)=>{const e=hypot(d.x+260-q.x,18-d.y-q.z);if(e<bd){bd=e;b=i}});return b}
  let list=all.map(q=>({q,i:find(q),on:false,key:'',parts:null})).filter(o=>o.i>=0),kept=list.filter(o=>o.q.kind==='held');list=list.filter(o=>o.q.kind!=='held')
  for(const o of kept)unit.doors[o.i].setOpen(1) // 평소 열어 두는 방화문은 열린 채로 그림
  V={stats:{calls:0,triangles:0},shows:q=>{const o=list.find(o=>o.q===q);return o?o.on&&o.parts?1:0:-1},update(){let dirty=false,ch=false;for(const o of list){const q=o.q,p=q.kind==='card'?q.th.map(v=>v/cfg.turn):[q.v,q.v],on=p[0]>.001||p[1]>.001;if(on!==o.on){o.on=on;dirty=unit.lift26(o.i,on)||dirty;ch=true}
     const key=on?p.map(v=>v.toFixed(3)).join()+unit.wallHeight:'';if(key!==o.key){o.key=key;o.parts=on?unit.leaf26(o.i,p):null;ch=true}}
    if(ch){const s=[],g=[];for(const o of list)if(o.parts)o.parts.forEach((p,k)=>p&&(k===2?g:s).push(p));A.set(s);B.set(g);V.stats.calls=+(s.length>0)+ +(g.length>0);V.stats.triangles=s.concat(g).reduce((n,p)=>n+p.I.length/3,0)}
    if(dirty)redraw()},
   dispose(){for(const o of kept)unit.doors[o.i].setOpen(0);for(const o of list)if(o.on)unit.lift26(o.i,false);A.free();B.free();scene.remove(root);V=null}}
  return V}
// 위층: 게임이 만든 문을 그대로 여닫음(C.doors·autoWC193 의 setOpen, 2·3층 직원문은 unit.setDoor). 움직이는 동안만 배경을 1초에 16번까지 다시 그림
 function game(key){if(V||!all.some(q=>q.live))return V;/* 지하 1층·1층은 attach 가 맡음: 여기서 빈 것을 만들면 문짝 그림이 안 붙음 */const B=globalThis.B5,C=B?.C;if(!C?.doors||B.level!==key)return null
  const unit=C['unit'+parseInt(key)],list=[];for(const q of all){if(!q.live)continue;if(q.kind==='card'){if(unit?.leaves?.has?.(q.live))list.push({q,v:0,set:v=>unit.setDoor(q.live,v)});continue}
   const d=C.doors.find(d=>d.id===q.live)||C.autoWC193?.find(d=>d.id===q.live);if(d)list.push({q,v:0,d,own:d.portal195,set:v=>d.setOpen(v)});if(d?.portal195)d.portal195=false}
  let at=0,late=false;V={stats:{calls:0,triangles:0},list,shows:q=>{const o=list.find(o=>o.q===q);return o?+(o.v>.02):-1},update(){let ch=false;for(const o of list){const v=o.q.kind==='card'?max(...o.q.th)/(Math.PI/2):o.q.v;if(abs(v-o.v)>.002||v===0&&o.v!==0){o.v=v;o.set(v);ch=true}}if(!ch&&!late)return;const t=performance.now();late=true;if(t-at>60){at=t;late=false;(B.inner46||B.resize)?.()}},
   dispose(){for(const o of list){try{o.set(0)}catch(e){}if(o.d&&o.own)o.d.portal195=true}V=null}}
  return V}
 return {game,hold,tick,frame,finished,arrive,retry,attach,all,open,stat,moving,hands:H,get view(){return V}}
}
if(typeof module!=='undefined')module.exports={createDoors6,createDoorways6}
