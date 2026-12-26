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
 function gateFrame(dt){for(const q of gates){const o=q.th,a=q.user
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
  const redraw=()=>globalThis.B5?.resize?.()
  pane={recs,set(q,on){if(on){const L=made(q);recs.set(q,L);for(const r of L)put(r,4)}else{for(const r of recs.get(q)||[])if(r&&r.L.every(v=>r.A[v[0]]===Math.fround(v[4])))put(r,1);recs.delete(q)}redraw()}}
  // 화면이 움직여 배경이 새로 채워졌으면 다시 감춤
  for(const q of gates){const o=(globalThis.Unit21?.data?.objs||[]).find(v=>v.kind==='gate'&&v.basis&&hypot(v.basis[0]+260-q.cx,18-v.basis[1]-q.z)<.12);if(o){q.id=o.id;C.gone(o.id)}}
  const old=view.again,end=view.dispose;view.again=()=>{old();for(const [q,L] of recs)if(L.some(r=>r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]+1]!==Math.fround(r.L[0][5])||r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]]!==Math.fround(r.L[0][4]))){const N=made(q);recs.set(q,N);for(const r of N)put(r,4)}}
  // 자동문: 가까이 온 사람만 알려 줌(평면 좌표)
  const autos=(globalThis.Unit21?.doors||[]).filter(d=>d.auto),stop=autos.length&&globalThis.AutoDoor26?.people(()=>{const L=[];for(const a of S.active)if(a.f===f)for(const d of autos){const x=a.rx-260,y=18-a.ry;if(abs(x-d.x)<2.6&&abs(y-d.y)<2.6)L.push({x,y,h:0})}return L})
  view.dispose=()=>{for(const q of [...recs.keys()])pane.set(q,false);stop?.();pane=null;end()}}
 return {doors,fits,seek,enter,exit,arrive,gates,go,wait,frame,attach,use}
}
if(typeof module!=='undefined')module.exports={createDoors6}
