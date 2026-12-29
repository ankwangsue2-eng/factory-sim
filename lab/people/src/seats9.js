// 앉기·일어나기 대본: 의자에 닿기 전에 서서 → 등받이를 잡고 뒤로 빼고 → 옆으로 돌아 의자 앞에 섬 → 앉으면서 의자를 당겨 들어감. 일어날 때는 거꾸로 하고 의자를 밀어 넣음.
// 붙박이(소파·벤치·객석·부스)는 앞에서 돌아서서 앉고, 식탁이 바짝 붙은 부스는 빈 앞에서 앉은 채 옆으로 옮겨 앉음.
// 자리마다 길을 한 번 찾아(plan9) 두고(층 자료 F.sit9 에 구워 둠, 없으면 그때 찾음), 걷는 계산(sim.js)이 그 길을 8분의 1초마다 디딤 → 그림과 벽·겹침 검사가 같은 자리를 봄.
// 의자 틀: 가운데가 0, v = 앞(앉아 보는 쪽), u = 앉은 사람 왼쪽. 의자 자세 = [u, v, 돈 각].
const SEAT9={body:.165,edge:.13,near:.502,step:.0577,span:48}
// kind 0 붙박이 · 1 움직이는 의자 · 2 등 없는 높은 의자 · 3 바퀴 의자.  others = 앉을 수 있는 다른 자리 [x,z] (그 사람과 0.5 m 는 떨어져 지나감)
// stand = 직원이 늘 서 있는 자리(그 곁 0.5 m 는 못 지나감)
function planner9(nav,chairs,others=[],stand=[]){
 const {sin,cos,hypot,abs,max,min,PI,sqrt,atan2}=Math,S=SEAT9.step,M=SEAT9.span,W=2*M+1,C=M*W+M,INF=1e9
 const heapN=new Int32Array(W*W*8),heapD=new Float64Array(W*W*8)
 // 네모(의자)까지 거리: p = [u,v,yaw], w·d = 폭·깊이
 const gap=(u,v,p,w,d)=>{const x=u-p[0],z=v-p[1],c=cos(p[2]),s=sin(p[2]),a=abs(c*x-s*z)-w/2,b=abs(s*x+c*z)-d/2;return a<0&&b<0?max(a,b):hypot(max(0,a),max(0,b))}
 // 의자를 뺄 데가 없으면 앞으로 걸어 들어가 앉고, 앞이 막힌 큰 의자는 뒤로 빼고 앉음
 return function plan(j,q,kind=1,deep=true){for(const [hard,far] of [[true,.45],[true,1.7]]){ // 옆자리가 비어야만 지나는 길은 안 씀(둘이 서로 못 나와 굳음)
  const p=(!kind||far<1&&far!==.13||!hard&&far===.13?seek(j,q,kind,deep,hard,far):null)||(kind?seek(j,q,0,deep,hard,far):chairs[j][8]?null:seek(j,q,1,deep,hard,far));if(p){if(!hard)p.soft=1;return p}}return null}
 // hard = 옆자리 사람 0.5 m 안으로는 안 지나는 길만. 그런 길이 없으면 옆자리가 비었을 때만 지나는 길(soft)
 function seek(j,q,kind,deep,hard,far){
  const ch=chairs[j],[X,Z,A]=ch,w=ch[4]??.43,d=ch[5]??.44,c=cos(A),s=sin(A),at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const qu=c*(q[0]-X)-s*(q[1]-Z),qv=s*(q[0]-X)+c*(q[1]-Z)
  const crowd=others.filter(o=>hypot(o[0]-q[0],o[1]-q[1])>.12&&hypot(o[0]-X,o[1]-Z)<2.6).map(o=>[c*(o[0]-X)-s*(o[1]-Z),s*(o[0]-X)+c*(o[1]-Z)])
  const base=new Uint8Array(W*W).fill(2),fixed=stand.filter(o=>hypot(o[0]-X,o[1]-Z)<3.5)
  // 옆 사람 자리에서 0.5 m 안인가
  const press=(u,v)=>{for(const o of crowd)if(hypot(o[0]-u,o[1]-v)<SEAT9.near)return true;return false}
  const open=(u,v)=>{const [x,z]=at(u,v);if(!nav.free(x,z,hypot(x-X,z-Z)<.6?.182:.222,j))return false;for(const o of fixed)if(hypot(o[0]-x,o[1]-z)<.52)return false;return !hard||!press(u,v)}
  const U=i=>(i%W-M)*S,V=i=>((i/W|0)-M)*S,free=i=>base[i]===2?(base[i]=open(U(i),V(i))?1:0):base[i]
  // 길까지 0.3 m 넘게 떨어져 있으면 그 사이가 정말 지나갈 만한가: 몸통 0.262 m 가 촘촘히 다 지나고, 옆자리에 누가 앉아 있어도 0.56 m 는 떨어질 것. 전에는 0.1 m 마다만 봐서 식탁·의자·벽에 싸인 구석으로 일어나 2분씩 갇혔음(7층 327.6,2.9)
  const leave=(x,z,X,Y)=>{const D=hypot(X-x,Y-z);if(D<=.3)return true;for(let t=0;t<=D;t+=.02)if(!nav.free(x+(X-x)*t/D,z+(Y-z)*t/D,.262,-1))return false
   if(hard)for(const o of others){if(hypot(o[0]-q[0],o[1]-q[1])<=.12)continue;const t=max(0,min(1,((o[0]-x)*(X-x)+(o[1]-z)*(Y-z))/(D*D)));if(hypot(x+(X-x)*t-o[0],z+(Y-z)*t-o[1])<.56)return false}return true}
  // 서 있는 자리에서 걷는 길(엔진 격자)로 바로 나갈 수 있나
  const door=new Int8Array(W*W).fill(-1),exit=i=>{if(door[i]<0){const [x,z]=at(U(i),V(i));const g=nav.free(x,z,.272,-1)?nav.nearest(x,z,1.25):-1;door[i]=g>=0&&!nav.sealed?.[g]&&leave(x,z,nav.X[g],nav.Y[g])?1:0}return door[i]===1}
  const DI=[1,-1,W,-W,W+1,W-1,-W+1,-W-1],DL=[1,1,1,1,1.4142,1.4142,1.4142,1.4142]
  function flood(from,pose,r,limit=INF,stop=null){ // from = [[칸, 처음 값]…] → 거리표·온 칸
   const D=new Float64Array(W*W).fill(INF),P=new Int32Array(W*W).fill(-1);let n=0
   const push=(i,v)=>{let k=n++;while(k){const p=(k-1)>>1;if(heapD[p]<=v)break;heapD[k]=heapD[p];heapN[k]=heapN[p];k=p}heapD[k]=v;heapN[k]=i}
   const pop=()=>{const i=heapN[0],v=heapD[--n],m=heapN[n];let k=0;for(;;){let e=2*k+1;if(e>=n)break;if(e+1<n&&heapD[e+1]<heapD[e])e++;if(heapD[e]>=v)break;heapD[k]=heapD[e];heapN[k]=heapN[e];k=e}heapD[k]=v;heapN[k]=m;return i}
   const clear=i=>free(i)&&(!pose||gap(U(i),V(i),pose,w,d)>=r)
   for(const [i,v] of from)if(clear(i)&&v<D[i]){D[i]=v;push(i,v)}
   while(n){const dv=heapD[0],i=pop();if(dv>D[i]+1e-9||dv>limit)continue
    if(stop&&stop(i))return {D,P,clear,hit:i}
    const cx=i%W,cy=i/W|0;if(!cx||!cy||cx===W-1||cy===W-1)continue
    for(let k=0;k<8;k++){const e=i+DI[k];if(D[e]<INF&&D[e]<=dv||!clear(e))continue
     const g=pose?gap(U(e),V(e),pose,w,d):1,v=dv+DL[k]*S*(1+(g<r+.05?.5:0)+(press(U(e),V(e))?2.5:0));if(v<D[e]-1e-9){D[e]=v;P[e]=i;push(e,v)}}}
   return {D,P,clear}}
  // 칸 길을 곧은 줄 몇 개로 줄임
  const trail=(F,i)=>{const L=[];for(let k=i;k>=0;k=F.P[k])L.push(k);return L}
  const line=(a,b,pose,r)=>{const n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.04));for(let i=1;i<n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;if(!open(u,v)||pose&&gap(u,v,pose,w,d)<r)return false}return true}
  const pull=(L,pose,r)=>{const o=[L[0]];let i=0;while(i<L.length-1){let k=L.length-1;while(k>i+1&&!line(L[i],L[k],pose,r))k--;o.push(L[k]);i=k}return o}
  const cell=(u,v)=>{const a=Math.round(u/S)+M,b=Math.round(v/S)+M;return a>=0&&b>=0&&a<W&&b<W?b*W+a:-1}
  const r3=v=>Math.round(v*1000)/1000,out=(o)=>{for(const k of ['pre','go'])o[k]=o[k].flatMap(p=>p.map(r3));o.q=[r3(qu),r3(qv)];return o}
  // 앉은 채 옮길 때 엉덩이 밑에 이어진 의자가 있나(줄 끝 통로 위 허공에 앉지 않게)
  const over=(x,z)=>{if(gap(c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z),[0,0,0],max(w,ch[8]||0),d)<.18)return true;if(ch[8])for(const b of chairs)if(b[8]&&abs(b[0]-x)<1&&abs(b[1]-z)<1){const k=cos(b[2]),n=sin(b[2]);if(gap(k*(x-b[0])-n*(z-b[1]),n*(x-b[0])+k*(z-b[1]),[0,0,0],max(b[4],b[8]),b[5])<.18)return true}return false}
  if(!kind){ // 붙박이: 앞에 서서 돌아 앉음. 앞이 막혔으면 옆칸 앞에서 앉아 미끄러져 옴
   const front=[];for(const u of [0,...(deep?[.12,-.12,.25,-.25,.34,-.34,.4,-.4,.5,-.5,.6,-.6,.8,-.8,1.05,-1.05,1.3,-1.3,1.37,-1.37,1.6,-1.6]:[])])for(const g of [.23,.2,.17,.14,.12,.105])front.push([qu+u,d/2+g])
   let best=null
   for(const [u,v] of front){if(abs(u-qu)>far+.01)break;if(best&&!best.over&&(best.slide===0||abs(u-qu)>abs(best.slide)+.13))break;if(!open(u,v))continue
    // 앞이 막힌 부스: 의자 끝에 서서 비스듬히 엉덩이를 걸치고(sl) 앉은 채 제자리로 옮김
    let sl=u-qu;if(sl){let t=0,m=0;for(t=.05;t<=abs(sl)+1e-6;t+=.05){const [x,z]=at(qu+Math.sign(sl)*t,qv);if(!nav.free(x,z,.178,j,true)||!over(x,z))break;m=t}if(abs(sl)-m>.24)continue;sl=Math.sign(sl)*min(abs(sl),m)}
    {let ok=true;for(let t=.1;t<.95;t+=.1){const [x,z]=at(qu+sl+(u-qu-sl)*t,qv+(v-qv)*t);if(!nav.free(x,z,.176,j,true)){ok=false;break}}if(!ok)continue} // 선 자리에서 앉는 자리까지 비스듬히 가는 길
    const i=cell(u,v),near=[i,...DI.map(k=>i+k)].filter(k=>k>=0&&k<W*W&&free(k)&&gap(U(k),V(k),[0,0,0],w,d)>=SEAT9.edge-.02).map(k=>[k,hypot(U(k)-u,V(k)-v)]);if(!near.length)continue
    const F=flood(near,[0,0,0],SEAT9.edge-.02,9,exit),e=F.hit??-1
    if(e<0)continue;const L=trail(F,e).map(k=>[U(k),V(k)]);L.push([u,v]);let over9=0;for(let t=.2;t<1.01;t+=.2)if(press(qu+sl*t,qv))over9=6 // 옆자리 위로 지나는 길은 다른 길이 없을 때만
    const score=F.D[e]+(abs(u-qu)>.13?3:0)+abs(u-qu)*2.5+over9;if(!best||score<best.score)best={score,over:over9,slide:sl,k:0,pre:[],go:pull(L,[0,0,0],SEAT9.edge-.025)}}
   if(!best)return null;delete best.score;delete best.over;best.slide=r3(best.slide);return out(best)}
  // 움직이는 의자
  const objects=nav.objects,fits=p=>{const cc=cos(p[2]),ss=sin(p[2]);for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){if(a&&b&&a<4&&b<4&&(a+b)%2)continue;const x=(a/4-.5)*(w-.03),z=(b/4-.5)*(d-.03),[u,v]=at(p[0]+cc*x+ss*z,p[1]-ss*x+cc*z);if(!nav.free(u,v,.012,j))return false}return true}
  // 의자 앞에 설 자리: 식탁 쪽으로 가장 붙은 데
  let front=null;for(let v=.42;v>=-.3;v-=.03)if(open(qu,v)){front=v;break}
  if(front==null)return null
  const R=SEAT9.body,home=flood([],null,0),pre=(()=>{const L=[];for(let i=0;i<W*W;i++)if(hypot(U(i),V(i))<1.75&&free(i)&&gap(U(i),V(i),[0,0,0],w,d)>=.262/* 자기 의자에서도 걸을 만큼 떨어진 데서 끝남(14층 2·9번) */&&exit(i))L.push([i,0]);return flood(L,[0,0,0],R,1.4)})()
  const hold=kind===2?.02:-d/2+.03,grip=(p,x)=>{const cc=cos(p[2]),ss=sin(p[2]);return [p[0]+cc*x+ss*(-d/2+.03),p[1]-ss*x+cc*(-d/2+.03)]}
  let best=null
  for(const D of deep?[.4,.33,.45,.5,.56,.62,.7,.78,.88]:[.45,.6,.8]){
   if(best)break
   for(const yaw of deep?[0,.35,-.35,.7,-.7]:[0,.5,-.5])for(const side of yaw?[-Math.sign(yaw)*.08]:[0,.12,-.12]){
    const pose=[side,-D,yaw];if(!fits(pose)||!fits([side*.5,-D*.5,yaw*.5]))continue
    const v0=min(front,.3),dS=max(.10,d/2+.105-v0);if(dS>D+.02)continue
    if([.35,.7,1].some(t=>{const [x,z]=at(qu,v0+(qv-dS-v0)*t);return !nav.free(x,z,.175,j)||fixed.some(o=>hypot(o[0]-x,o[1]-z)<.545)/* 바로 뒤에 늘 선 직원(16층 45번) */}))continue // 뺀 의자에 엉덩이를 내릴 자리(16층 170번: 뒤 물건에 몸이 닿던 것)
    const i0=cell(qu,v0),near=[i0,...DI.map(k=>i0+k)].filter(k=>k>=0&&k<W*W&&free(k)).map(k=>[k,hypot(U(k)-qu,V(k)-v0)])
    const F=flood(near,pose,R-.02,2.6);if(!near.length)continue
    for(let i=0;i<W*W;i++){if(!(F.D[i]<2.4))continue
     const u=U(i),v=V(i);if(v>-d/2+.06||v<-1.15)continue
     // 두 손이 닿는 곳: 뺄 때 처음과 끝의 등받이
     const a=grip([0,0,0],Math.sign(u)*min(.13,abs(u))),b=grip(pose,Math.sign(u)*min(.13,abs(u)));let k=0,A1=i
     if(!(pre.D[i]<INF))continue
     const l0=hypot(a[0]-u,a[1]-v),l1=hypot(b[0]-u,b[1]-v);if(l0>.60||l0<.24||l1>.58||l1<.16)continue
     let ok=true;for(const t of [.25,.5,.75,1])if(gap(u,v,[pose[0]*t,pose[1]*t,pose[2]*t],w,d)<R){ok=false;break}if(!ok)continue
     const score=F.D[i]+pre.D[i]*.6+abs(yaw)*.5+D+abs(l0-.42)*.8+abs(l1-.34)*.5;if(!best||score<best.score)best={score,i,F,pose,v0,dS,D}}
    // 옆이 막힌 자리: 등받이 바로 뒤에서 잡고 뒷걸음으로 뺌
    if(!best)for(const g of [.30,.34,.38]){const A0=[side*0,-d/2-g],B=[pose[0],-D-d/2-g];if(yaw||!open(...A0)||!open(...B)||!line(A0,B,null,0))continue
     const i=cell(...B),e=cell(...A0);if(!(F.D[i]<INF)||!(pre.D[e]<INF)&&!exit(e))continue
     const score=F.D[i]+D*2+1;if(!best||score<best.score)best={score,i,F,pose,v0,dS,D,back:[A0,B],e}}
   }}
  if(!best)return null
  const {i,F,pose,v0,dS}=best,P1=best.back?best.back[1]:[U(i),V(i)],P0=best.back?best.back[0]:P1
  const go=trail(F,i).map(k=>[U(k),V(k)]);go[0]=P1;go.push([qu,v0])
  const e=best.e??i,L=trail(pre,e).map(k=>[U(k),V(k)]).reverse();L[L.length-1]=P0
  return out({k:kind,pre:pull(L,[0,0,0],R-.02),go:pull(go,pose,R-.035),chair:pose.map(r3),sit:r3(dS),hold:best.back?1:0})
 }
}
// 엉덩이 밑에 정말 자기 의자가 있나(그려진 의자 자리로 봄: 뒤로 뺀 만큼·돈 만큼 포함). 휠체어·계산대 붙박이 의자·침대·화장실은 다른 부품이 받침을 그림
function seated9(a){
 if(a.wheel36||a.stool||a.bed36||a.wc33)return true
 const f=a.f,j=a.chair>=0?a.chair:a.exitChair??-1;if(!f||!(j>=0))return false
 const C=f.src.chairs,x=a.rx,z=a.ry,gap=(c,p)=>{const k=Math.cos(c[2]),n=Math.sin(c[2]),w=c[2]+p[2],u=x-c[0]-k*p[0]-n*p[1],v=z-c[1]+n*p[0]-k*p[1],q=Math.cos(w),s=Math.sin(w);return Math.hypot(Math.max(0,Math.abs(q*u-s*v)-Math.max(c[4]??.43,c[8]||0)/2),Math.max(0,Math.abs(s*u+q*v)-(c[5]??.44)/2))}
 if(!C[j])return false
 const lim=a.seat9||!a.goal||Math.hypot(a.x-a.px,a.y-a.py)<.004?.35:.12 // 대본 없이 걷는 사람은 의자 판 바로 곁에서만
 if(gap(C[j],f.nine9?f.nine9.chair(f,j):[0,0,0])<=lim)return true
 if(a.slide9&&C[j][8])for(const c of C)if(c[8]&&Math.abs(c[0]-x)<1.2&&Math.abs(c[1]-z)<1.2&&gap(c,[0,0,0])<=.35)return true
 return false
}
// 의자 자리에 있을 때만 앉은 자세, 아니면 무조건 선 자세(손님·직원·가족 모두). 고친 횟수는 a.f.air9 에 세어 시험에서 0 이어야 함
function stand9(a){
 // 대본대로 막 앉기 시작하거나 거의 다 일어난 때(12 % 까지, 엉덩이 몇 cm)는 아직 의자 앞에 선 몸이라 그대로 둠: 여기서 0 으로 고치면 오히려 몸이 튐(14층 11번)
 if(!(a.sit4>(a.seat9?.12:.02))||seated9(a))return false
 a.sit4=0;a.fold5=a.free5=a.back5=a.exit5=0;a.lift5=false;if(a.pose===11)a.pose=10;if(a.f)a.f.air9=(a.f.air9||0)+1
 return true
}
// 대본 실행: sim.js 가 걸음(0.125초)마다 tick(a) 를 부르고, 참이면 그 사람은 대본대로 움직인 것
function createSeats9({frames,active,arrive,retry,ground=0,rest=null}){
 const {sin,cos,hypot,abs,max,min,PI,atan2,sign}=Math,ez=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t,mix=(p,q,t)=>[ln(p[0],q[0],t),ln(p[1],q[1],t),ln(p[2],q[2],t)]
 const support43=!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 const H=createHands(ground),live=new Set(),stat={in:0,out:0,wait:0,turn:0,none:0,longest:0},Z3=[0,0,0]
 for(const f of Object.values(frames)){const C=f.src.chairs,q=[...f.p.seats||[],...f.p.rests||[],...(f.p.desks||[]).map(d=>d.seat)].filter(q=>q&&q[3]>=0)
  f.stand9=[...(f.p.counters||[]).flatMap(o=>[o.staff,o.chef,o.home,o.home2]),...(f.p.desks||[]).map(o=>o.staff),...(f.p.hosts||[]).map(o=>o.q)].filter(Boolean)
  f.seat9={plan:new Map(),user:new Map(),pose:new Map(),find:null,q}}
 // 자리 하나의 길. 구워 둔 것이 있으면 그것을 씀
 function plan(f,q){const j=q?.[3];if(!(j>=0)||f.nine===false)return null
  const S=f.seat9,k=j+':'+Math.round(q[0]*50)+':'+Math.round(q[1]*50);let p=S.plan.get(k);if(p!==undefined)return p
  const ch=f.src.chairs[j],b=f.p.sit9?.[j];p=null
  if(b&&b!==1&&hypot(...local(ch,q[0],q[1]).map((v,i)=>v-b.q[i]))<.03)p={...b}
  else if(b!==1){S.find??=planner9(f.nav,f.src.chairs,S.q,f.stand9);p=S.find(j,q,ch[6]||0,false)}
  if(p){p.j=j;p.q0=q;p.pre2=pts(ch,p.pre);p.go2=pts(ch,p.go);p.body=local(ch,q[0],q[1]);p.at=[...(p.pre2[0]||p.go2[0]),0,-1];const n=p.pre2[1]||p.go2[1]||q;p.at[2]=atan2(n[0]-p.at[0],n[1]-p.at[1])
   // 1인용은 옆에서 접근해도 좌판이 시작되는 곳까지는 선 채로 비킨다.
   // 이어 붙인 벤치의 옆칸은 앉은 채 이동할 수 있다. 구워 둔 경로도 같은 기준으로 읽는다.
   if(support43&&!p.k&&p.slide&&!ch[8]){
    const edge=(ch[4]??.43)*.5-sign(p.slide)*p.body[0]
    if(edge>0&&edge<abs(p.slide)){
     p.edge43=edge
     p.walk43=ch[2]+atan2(p.body[0]+p.slide-p.go.at(-2),p.body[1]-p.go.at(-1))
    }
   }
   const c=p.chair&&world(ch,p.chair[0],p.chair[1]);p.zone=[...p.pre2,...p.go2,...(c?[c]:[])];p.side=[];if(abs(p.slide||0)>.13)for(let t=.2;t<1.01;t+=.2)p.side.push(world(ch,p.body[0]+p.slide*t,p.body[1]))
   for(const L of [p.pre2,p.go2])for(let i=1;i<L.length;i++){const d=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);for(let t=.3;t<d;t+=.3)p.zone.push([ln(L[i-1][0],L[i][0],t/d),ln(L[i-1][1],L[i][1],t/d)])}}
  else stat.none++
  S.plan.set(k,p);return p}
 const world=(ch,u,v)=>{const c=cos(ch[2]),s=sin(ch[2]);return [ch[0]+c*u+s*v,ch[1]-s*u+c*v]},local=(ch,x,z)=>{const c=cos(ch[2]),s=sin(ch[2]),a=x-ch[0],b=z-ch[1];return [c*a-s*b,s*a+c*b]}
 const pts=(ch,L)=>{const o=[];for(let i=0;i<L.length;i+=2)o.push(world(ch,L[i],L[i+1]));return o}
 const home=(f,j)=>rest?rest(f,j)||Z3:Z3
 // 의자 뒤로 뺀 자리를 다른 사람이 비켜 가게 점 하나를 둠
 function ghost(a,x,z){const k={ghost:1,still7:1,role:'ghost',master:a,tray:false,seed:a.seed,side:1,stride:1,id:a.id,state:'chair',bin:-1,park:null,born:-1,chair:-1,exitChair:-1,speed:0,x,y:z,px:x,py:z,a:0,stamp:a.stamp,f:a.f};a.f.nav.insert(k);return k}
 const bare=(s,on)=>{const f=s.f;if(on&&s.p.chair&&!s.ghost){const c=world(s.ch,s.p.chair[0],s.p.chair[1]);if(!f.nav.near(c[0],c[1],s.a,.52))s.ghost=ghost(s.a,...c)}else if(!on&&s.ghost){f.nav.remove(s.ghost);s.ghost=null}}
 const leaving=new Set(),sideTaken=(a,p,f)=>p.side.some(z=>f.nav.near(z[0],z[1],a,.4998))
 // 길 위에 남이 없나, 남의 대본과 안 겹치나
 function clear(a,p,f,r=.5){for(const z of p.zone){const o=f.nav.near(z[0],z[1],a,r);if(o&&!(o.chair===p.j))return false}
  {const o=f.nav.near(p.q0[0],p.q0[1],a,r);if(o&&!(o.chair>=0))return false}
  for(const b of active)if(b!==a&&b.f===f&&b.chair>=0&&(b.chair===p.j&&(b.sat9===p.j||b.sit4>.3)||hypot(b.x-p.q0[0],b.y-p.q0[1])<.42&&!b.goal))return false // 이미 앉은 사람이 있는 자리에는 안 앉음(다 돌아가면 다른 자리를 고름)
  if(sideTaken(a,p,f))return false
  if(!(a.sit4>.5)&&!f.nav.kneeRoom([p.q0[0],p.q0[1],f.src.chairs[p.j][2]],a))return false // 무릎이 놓일 자리에 누가 서 있으면 기다렸다 앉음
  // 안쪽 자리 사람이 나오려고 기다리면 그 길 위 자리에 새로 앉지 않음
  if(a.chair<0)for(const o of leaving)if(o!==a&&o.f===f&&o.rising9&&!o.seat9&&o.goal){const w=o.plan9||null;if(w)for(const u of [...w.side,...w.zone])if(hypot(u[0]-p.q0[0],u[1]-p.q0[1])<.499)return false}
  for(const s of live)if(s.f===f&&s.a!==a&&hypot(s.p.q0[0]-p.q0[0],s.p.q0[1]-p.q0[1])<4.5)for(const u of [...s.p.zone,...s.p.side,s.p.q0])for(const v of [...p.zone,...p.side])if(hypot(u[0]-v[0],u[1]-v[1])<.52)return false
  return true}
 // 이 대본을 안 쓰는 사람: 화장실·승강기·가족·일행·카트·휠체어·밖으로 나가는 중(다른 부품이 몸을 맡음)
 const off=a=>!!(a.wc33||a.ride6||a.fam6||a.kid6||a.party29||a.cart7||a.wheel36||a.owned38||a.homeBody38)
 const tray=a=>a.pose===14||!!a.tray
 function begin(a,p,f,way){const ch=f.src.chairs[p.j],s={a,p,f,ch,way,n:0,t:0,i:1,sit0:way==='in'?0:1,sit1:way==='in'?0:1,wait:0,pose:home(f,p.j).slice(),prev:null,free:0,since:a.stamp}
  s.prev=s.pose;a.seat9=s;live.add(s);a.chair=p.j;f.seat9.user.set(p.j,a);f.seat9.pose.set(p.j,s);stat[way]++
  s.list=way==='in'?(p.k?['pre','face','pull','go','turn','sit','scoot']:['go','turn','sit',...(p.slide?['slide']:[])]):(p.k?['back','rise','og','hand','push','erp']:[...(p.slide?['slide']:[]),'rise','og']);a.exitChair=way==='in'?-1:p.j;return s}
 function end(s){const a=s.a,f=s.f;bare(s,false);live.delete(s);a.seat9=null;a.slide9=0;s.pose=s.prev=s.way==='in'?Z3:home(f,s.p.j);if(s.hand)s.hand.to(clk,.22)
  if(s.way==='out'){a.chair=a.exitChair=-1;a.sat9=-1;f.seat9.user.delete(s.p.j);f.seat9.pose.delete(s.p.j);a.field=a.via=null;a.best=Infinity;a.frozen=a.blocked=0;a.pivotX=null}else{a.sat9=s.p.j;a.plan9=s.p}}
 const face=(a,w,k=1)=>{const o=arc(w-a.a);a.a+=clamp(o,-TURN6*k,TURN6*k);return abs(arc(w-a.a))}
 // 그 자리로 가면 너무 가까워지는 사람. 가장 가까운 한 사람만 보면, 그 사람에게서 멀어지면서 둘째 사람에게 붙는 걸음을 놓침(16층: 둘이 48 cm 로 굳어 겹침이 쌓이던 것) → 둘레 모두 봄
 function tooNear(a,n,x,z,sitR,upR){const h=n.bin(x,z);for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const L=n.bins[j];if(L)for(const o of L){if(o===a||o.master===a||o.ghost&&!o.cart7&&o.state==='chair')continue
   const d=hypot(o.x-x,o.y-z);if(d<(o.chair>=0?o.seat9?max(sitR,.5):sitR:upR)&&d<hypot(o.x-a.x,o.y-a.y)-1e-6)return o
   // 끝 자리만 보면 같은 걸음에 엇갈리는 도중 0.5 m 안으로 스침(13층 객석) → 지나는 선 전체로도 봄
   const now=o.stamp===a.stamp,u=a.x-(now?o.px:o.x),v=a.y-(now?o.py:o.y),dx=x-o.x-u,dz=z-o.y-v,t=clamp(-(u*dx+v*dz)/max(1e-9,dx*dx+dz*dz));if(t>0&&!o.ghost&&hypot(u+t*dx,v+t*dz)<min(.4998,hypot(u,v)-1e-6))return o}}return null}
 // 한 걸음 디딤. 남이 앞에 있으면 기다림
 function put(s,x,z,ask=true){const a=s.a,n=s.f.nav;if(ask){if(tooNear(a,n,x,z,.4998,.54)){s.wait+=STEP;stat.wait++;stat.longest=max(stat.longest,s.wait);return false}}s.wait=0;a.x=x;a.y=z;n.insert(a);return true}
 function walk(s,L,last=null){const a=s.a,to=L[s.i];if(!to)return true
  // 나가는 길에 누가 막고 섰는데 여기서도 걷는 길로 나갈 수 있으면 대본을 끝내고 돌아서 감
  if(s.wait>1.5&&s.list[s.n]==='erp'&&s.f.nav.free(a.x,a.y,.272,-1)&&s.f.nav.nearest(a.x,a.y,1.25)>=0){s.n=s.list.length;return false}
 const d=hypot(to[0]-a.x,to[1]-a.y);if(s.wait>1.5&&d<.13&&s.i===L.length-1&&s.list[s.n]==='og'&&s.f.nav.free(a.x,a.y,.262,-1)&&s.f.nav.nearest(a.x,a.y,1.25)>=0){s.wait=0;return true}
  if(d<.004){s.i++;return s.i>=L.length}
  const w=atan2(to[0]-a.x,to[1]-a.y),off=arc(w-a.a),end=s.i===L.length-1,short=d<.10&&abs(off)>1.2;if(!short){a.a+=clamp(off,-TURN6,TURN6)}
  const lag=a.seen6?headStep6(max(0,abs(arc(w-a.ra))-.75)+TURN6):1,h=min(d,short?.028:min(a.speed,.92)*STEP*min(headStep6(off),lag)*(end?max(.35,min(1,d/.22)):1))
  if(put(s,a.x+sin(w)*h,a.y+cos(w)*h)&&h>=d-1e-6)s.i++;return s.i>=L.length}
 const at=(s,u,v)=>world(s.ch,u,v)
 // 손: 등받이 위 모서리(등받이 없는 의자는 앉는 판 모서리)
 const top=s=>{const h=s.ch[7]||.85;return min(.92,max(.42,h-.012))}
 function grips(s,P){const d=s.ch[5]??.44,w=min(.17,(s.ch[4]??.43)*.36),c=cos(P[2]),n=sin(P[2]),v=-d/2+.02;return [1,-1].map(k=>{const [x,z]=at(s,P[0]+c*k*w+n*v,P[1]-n*k*w+c*v);return [x,ground+top(s),z]})}
 function reach(s,P,dt){const a=s.a,G=grips(s,P),loc=G.map(g=>{const x=g[0]-a.rx,z=g[2]-a.ry;return [cos(a.ra)*x-sin(a.ra)*z,sin(a.ra)*x+cos(a.ra)*z,hypot(x,z)]}),two=!tray(a)&&!full(a)&&loc.every(l=>l[2]<.62&&l[1]>.05)
  const near=loc[0][2]<loc[1][2]?0:1,m=s.side??=two?1:loc[near][0]>0?1:-1;if(!s.hand)s.hand=a.hand10=H.make(a,m)
  if(two){const L=loc[0][0]>loc[1][0]?0:1;s.hand.to(clk,dt,{at:G[m>0?L:1-L],dir:[-m*.1,-.45,.88],grip:.55,other:{at:G[m>0?1-L:L],dir:[m*.1,-.45,.88],grip:.55}})}
  else{const held=a.meal6?.loc==='hand';s.tray=held?m:0 // 푸드홀 쟁반: 다른 손으로 받쳐 옆으로 비켜 듦(foodhall.js 가 쟁반을 그 손에 그림)
   s.hand.to(clk,dt,{at:G[near],dir:[-m*.12,-.4,.9],grip:.55,other:held?{at:H.world(a,[-m*.30,1.0,.37]),dir:[m*.12,.12,.98],grip:.45}:null})}}
 const full=a=>{const L=a.carry6;return !!L&&[1,-1].every(k=>L.some(c=>!c.off&&c.side===k&&/hand|cup|forearm/.test(c.how)))}
 let clk=0
 const TIME={face:.35,pull:.95,sit:1.15,scoot:.55,slide:.5,back:.55,rise:1.1,hand:.35,push:.9}
 function step(s){const a=s.a,p=s.p,f=s.f,name=s.list[s.n],yaw=s.ch[2],T=TIME[name],R=home(f,p.j),q=p.body,next=()=>{s.n++;s.t=0;s.i=1;s.from=null};s.prev=s.pose;s.sit0=s.sit1
  if(T){s.t+=STEP}
  const u=T?min(1,s.t/T):0,done=T&&s.t>=T-1e-6
  // 앉는 쪽으로 가는 도중 마음이 바뀜(갈 곳이 달라짐): 온 길로 되돌아 나감
  if(s.way==='in'&&!s.back9&&(a.goal?.[3]!==p.j||s.wait>5&&/^(pre|face|go|turn)$/.test(name))){s.back9=1;s.fail=a.goal?.[3]===p.j;s.wait=0;stat.turn++
   if(name==='go'||name==='turn'){s.way='out';s.list=p.k?['og','hand','push','erp']:['og'];s.n=0;s.t=0;const L=p.go2.slice().reverse(),k=name==='turn'?1:max(1,p.go2.length-s.i);s.i=k;a.exitChair=p.j;return step(s)}
   if(name==='pre'){s.way='out';s.list=['erp'];s.n=0;s.i=max(1,p.pre2.length-s.i);return step(s)}
   if(name==='face'||name==='pull'){s.way='out';s.list=['push','erp'];s.n=0;s.t=0;s.i=1;s.from=s.pose.slice();return step(s)}}
  // 5초 넘게 막히면 서로 마주 버티지 않게 온 길로 되돌아감: 앉던 사람은 도로 나가고, 나가던 사람은 도로 앉았다가 길이 비면 다시 나감
  if(s.wait>5){const T0={slide:max(.4,abs(p.slide||0)/.32),rise:TIME.rise,sit:TIME.sit,back:TIME.back,scoot:TIME.scoot},flip={slide:'slide',rise:'sit',sit:'rise',back:'scoot',scoot:'back',og:'go'}[name]
   if(flip&&!(name==='og'&&s.way==='in')){const all=s.way==='in'?(p.k?['back','rise','og','hand','push','erp']:[...(p.slide?['slide']:[]),'rise','og']):(p.k?['go','turn','sit','scoot']:['go','turn','sit',...(p.slide?['slide']:[])])
    if(name==='og')s.i=max(1,p.go2.length-s.i);else{const D=T0[name],E9=T0[flip];s.t=max(0,(1-min(1,s.t/D))*E9)}
    s.wait=0;stat.turn++;s.fail=s.way==='in';s.way=s.way==='in'?'out':'in';s.back9=1;s.list=all.slice(all.indexOf(flip));s.n=0;s.from=null;a.exitChair=s.way==='out'?p.j:-1;return null}}
  switch(name){
   case 'pre':if(p.pre2.length<2||walk(s,p.pre2)){next();bare(s,true)}break
   case 'face':case 'hand':{const P=name==='face'?R:p.chair,c=at(s,P[0]-sin(P[2])*.15,P[1]-cos(P[2])*.15),w=atan2(c[0]-a.x,c[1]-a.y),o=face(a,w);if(s.t>STEP*1.5&&o<.5)reach(s,P,.3);if(done&&o<.12&&abs(arc(a.a-a.ra))<.35||s.t>1.6){next()}break}
   case 'pull':case 'push':{const A=name==='pull'?R:s.from||p.chair,B=name==='pull'?p.chair:R,e=ez(u),P=mix(A,B,e);let ok=true
    if(p.hold){const L=p.go2[0],z=p.pre2.at(-1),k=name==='pull'?e:1-e;ok=put(s,ln(z[0],L[0],k),ln(z[1],L[1],k))}
    if(!ok){s.t-=STEP;break}s.pose=P;const c=at(s,P[0]-sin(P[2])*.15,P[1]-cos(P[2])*.15);if(!p.hold)face(a,atan2(c[0]-a.x,c[1]-a.y),.5);reach(s,mix(A,B,ez((s.t+STEP)/T)),STEP*1.02)
    if(done){s.hand.to(clk,.32);s.off=clk+.32;next();if(name==='push')bare(s,false)}break}
   case 'go':if(p.go2.length<2||walk(s,p.go2))next();break
   case 'turn':{const w=p.walk43??yaw,o=face(a,w);if(o<.06&&abs(arc(a.ra-w))<.22||(s.t+=STEP)>1.5)next();break}
   case 'sit':case 'rise':{const e=name==='sit'?u:1-u,g=at(s,p.go.at(-2)+0,p.go.at(-1)),back=p.k?p.sit:0,Q=at(s,q[0]+(p.slide||0),q[1]-back)
    // 엉덩이가 먼저 뒤로 가고, 몸은 그만큼 낮아짐
    const high=p.k===2,m=high?ez((e-.06)/.9):ez((e-.02)/.80),h=high?ez(e/.7):ez((e-.06)/.94);if(!put(s,ln(g[0],Q[0],m),ln(g[1],Q[1],m))){s.t-=STEP;break}
    if(p.edge43){
     // 좌판 옆을 걸을 때는 진행 방향을 보고, 발을 멈추며 안쪽으로 돈다.
     const inward=yaw-sign(p.slide)*PI/2
     face(a,name==='rise'?p.walk43+PI:e<.78?p.walk43:inward)
     s.sit1=0;s.fold=.28*ez(e);if(done)next();break
    }
    face(a,yaw,.6);s.sit1=h;a.slide9=p.slide?1:0;if(p.k){const k=ez((e-.0)/.5);s.pose=mix(p.chair,[0,-p.sit-.02,0],k)}
    s.fold=ez(e/.5)*ez((1.06-e)/.5);if(done){s.sit1=name==='sit'?1:0;s.fold=0;next()}break}
   case 'scoot':case 'back':{const R=Z3,e=name==='scoot'?1-ez(u):ez(u),Q=at(s,q[0],q[1]-p.sit*e);if(!put(s,Q[0],Q[1])){s.t-=STEP;break}s.sit1=1;s.pose=mix(R,[0,-p.sit-.02,0],e);if(done)next();break}
   case 'slide':{const L=abs(p.slide),D=max(.4,L/.32),e=ez(min(1,s.t/D)),k=s.way==='in'?1-e:e,Q=at(s,q[0]+p.slide*k,q[1])
    if(!p.edge43){s.sit1=1;a.slide9=1}
    if(tooNear(a,f.nav,Q[0],Q[1],.4998,.56)){s.t-=STEP;s.wait+=STEP;break}
    put(s,Q[0],Q[1],false)
    if(p.edge43){
     // 들어올 때와 나갈 때 모두 실제 좌판 위에 들어온 거리로 무릎과 허리를 굽힌다.
     const h=ez(1-L*k/p.edge43)
     const side=(s.way==='in'?-1:1)*sign(p.slide)*PI/2
     face(a,s.way==='out'&&k>.9?p.walk43+PI:yaw+side*(1-ez(h/.65)))
     s.sit1=h;s.fold=(1-h)*(.28+1.6*h)
    }
    if(s.t>=D){next();if(s.way==='in')a.slide9=2}break}
   case 'og':{s.rev??=p.go2.slice().reverse();if(p.go2.length<2||walk(s,s.rev))next();break}
   case 'erp':{s.rep??=p.pre2.slice().reverse();if(p.pre2.length<2||walk(s,s.rep))next();break}
  }
  if(s.n>=s.list.length){const out=s.way==='out';if(out&&s.fail&&a.goal){end(s);retry(a);return 'out'}if(!out){a.x=p.q0[0];a.y=p.q0[1];f.nav.insert(a)}end(s);return out?'out':'in'}
  return null}
 function tick(a){
  const f=a.f;let s=a.seat9;if(!f||!s&&off(a))return false
  if(s){a.chair=s.p.j;if(s.way==='out')a.exitChair=s.p.j;const r=step(s);if(r==='in'){if(a.goal?.[3]===s.p.j)arrive(a);return true} // 앉는 사이 갈 곳이 바뀌었으면 다음 걸음에 일어나는 대본이 시작됨
   return true}
  if(!a.goal)return false
  const j=a.goal[3]
  if(a.sat9>=0&&a.chair<0)a.chair=a.sat9
  // 앉아 있던(또는 처음부터 앉은) 사람이 갈 곳이 생김 → 일어남
  if(a.chair>=0){const q=f.seat9.q.find(q=>q[3]===a.chair&&hypot(q[0]-a.x,q[1]-a.y)<.12);const p=q&&plan(f,q)||a.plan9?.j===a.chair&&a.plan9
   // 일어나는 길을 못 찾은 자리: 앉은 표시를 그대로 둔 채 걸어가 1 m 까지 '의자 없이 앉은 몸'으로 미끄러졌음(7층 12/28) → 그 자리에서 1초 동안 일어선 뒤 걸음
   if(!p){if(a.sat9>=0||a.sit4>.3&&!(a.up9>0)&&hypot(a.x-a.px,a.y-a.py)<.03){a.sat9=-1;a.up9=9}if(a.up9>0){a.up9--;a.frozen=a.blocked=0;return true}return false}
   if(j===a.chair&&hypot(a.goal[0]-a.x,a.goal[1]-a.y)<.12){a.exitChair=-1;a.sat9=a.chair;arrive(a);return true}
   if(!clear(a,p,f,.47)&&((a.hold9=(a.hold9||0)+STEP)<14||sideTaken(a,p,f))){a.exitChair=a.chair;a.frozen=a.blocked=0;a.rising9=1;a.plan9=p;leaving.add(a);return true}
   a.hold9=0;a.rising9=0;leaving.delete(a);begin(a,p,f,'out');bare(a.seat9,true);step(a.seat9);return true}
  if(!(j>=0))return false
  const p=plan(f,a.goal);if(!p)return false
  const d=hypot(p.at[0]-a.x,p.at[1]-a.y);let who=f.seat9.user.get(j);if(who&&(who.f!==f||who.chair!==j||!who.seat9&&hypot(who.x-p.q0[0],who.y-p.q0[1])>1)){f.seat9.user.delete(j);who=null}
  if(who&&who!==a&&d<2.1&&d>.9){a.frozen=a.blocked=0;if((a.hold9=(a.hold9||0)+STEP)>12){a.hold9=0;retry(a)}return true} // 앞사람이 다 일어나 나갈 때까지 조금 떨어져 기다림
  if(d<.03&&(!who||who===a)){if(clear(a,p,f)){a.hold9=0;begin(a,p,f,'in');step(a.seat9);return true}
   a.hold9=(a.hold9||0)+STEP;a.frozen=0;face(a,p.at[2]);if(a.hold9>9){a.hold9=0;retry(a)}return true}
  return false}
 // 앉아 있는 사람의 의자 번호를 다른 부품이 지웠으면 되돌림(일어나는 대본을 거쳐야 의자를 떠남). 멀리 옮겨졌으면 앉은 표시를 지움
 // 벤치에 앉은 사람의 발 앞(의자 가운데에서 0.38 m)에 점 하나를 둠: 지나거나 기다리는 사람이 무릎에 붙어 서지 않게(광수 12/27 7층 벤치). 앞이 1 m 넘게 트인 벤치만
 const toes=new Map(),footOff=a=>{const k=toes.get(a);if(k){k.f.nav.remove(k);toes.delete(a)}}
 function feet(){
  for(const [a,k] of toes)if(!(a.sat9>=0)||a.seat9||a.goal||a.f!==k.f||a.rising9||a.state!=='sit')footOff(a)
  for(const a of active){if(!(a.sat9>=0)||a.seat9||a.goal||toes.has(a)||a.state!=='sit'||!a.f)continue
   const f=a.f,c=f.src.chairs[a.sat9];if(!c||!c[8]||c[6]||c[7]>=.6&&!f.p.toe9)continue
   if(c.toe9===undefined){c.toe9=[.75,1.05,1.35].every(v=>{const q=world(c,0,v);return f.nav.free(q[0],q[1],.25)})?world(c,0,.38):null}
   if(!c.toe9||f.nav.near(c.toe9[0],c.toe9[1],a,.56))continue
   const k=ghost(a,...c.toe9);k.f=f;toes.set(a,k)}
 }
 const keep=()=>{for(const a of active)if(a.sat9>=0&&a.f&&!a.seat9){if(off(a)){a.sat9=-1;continue}const c=a.f.src.chairs[a.sat9];if(!c||hypot(c[0]-a.x,c[1]-a.y)>1.1||a.goal&&!a.rising9&&hypot(c[0]-a.x,c[1]-a.y)>.3&&hypot(a.x-a.px,a.y-a.py)>.004/* 대본 없이 걷기 시작했으면 앉은 몸이 아님 */)a.sat9=-1;else if(a.chair<0)a.chair=a.sat9}}
 // 걷는 계산이 갈 곳: 의자가 아니라 의자 앞 첫 자리
 const target=a=>{const p=a.goal&&a.goal[3]>=0&&!off(a)&&plan(a.f,a.goal);return p&&!(a.chair>=0)?p.at:null}
 function frame(t){clk=t;for(const s of [...live])if(s.a.f!==s.f||s.a.owned38||s.a.ride6)drop(s.a);for(const a of active)if(a.hand10){const r=a.hand10.sample(t);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.seat9)a.hand10=null}}}
 // 그릴 의자 자세 [u,v,각]
 const chair=(f,j,alpha=api.alpha)=>{const s=f.seat9.pose.get(j);return s?mix(s.prev,s.pose,alpha):home(f,j)}
 function drop(a){const s=a.seat9;if(s){bare(s,false);live.delete(s);s.f.seat9.user.delete(s.p.j);s.f.seat9.pose.delete(s.p.j);a.seat9=null}a.sat9=-1;a.hand10=null;a.rising9=0;leaving.delete(a)}
 // 앉은 채 더 있기: 나갈 길에 앉아 있는 사람이 비킬 때까지(길어도 40초 더)
 const stay=a=>{if(!(a.sat9>=0)||a.seat9||a.chair!==a.sat9||!/^(sit|eat|consult)$/.test(a.state)||a.showEnd)return false;const f=a.f,q=f.seat9.q.find(q=>q[3]===a.chair&&hypot(q[0]-a.x,q[1]-a.y)<.12),p=q&&plan(f,q);if(!p||clear(a,p,f,.47)){a.stay9=0;return false}return (a.stay9=(a.stay9||0)+1)<(p.soft||p.side.length?600:40)}
 const api={alpha:1,keep,feet,off,stay,tick,plan,target,frame,chair,stat,live,drop,seat(a){if(a.chair>=0&&a.f&&!off(a)&&plan(a.f,[a.x,a.y,a.a,a.chair])){a.f.seat9.user.set(a.chair,a);a.sat9=a.chair}}}
 for(const f of Object.values(frames))f.nine9=api
 return api
}
if(typeof module!=='undefined')module.exports={planner9,createSeats9}
