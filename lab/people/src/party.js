// Party29의 보행 부분. 바퀴, 쟁반, 매장 재고는 기존 push / foodhall / store6가 소유한다.
// 같은 층의 이동 격자와 점유 칸을 쓴다. a.party는 식사 예약용이므로 건드리지 않는다.
function partyCount29(n){const k=Math.round(n*.45);return k>=2?k:0}
function createParty29(f,count,make,seed,kids=false){
 const n=f.nav,{X,Y,N,free,line,bin,bins,insert,near}=n
 const {sin,cos,atan2,sqrt,abs,min,max,floor,PI}=Math
 const groups=[],members=[],stats={abreast:0,file:0,wait:0,nearPlans:0,farPlans:0,visits:0}
 let state=(seed^0x73622b^f.key.charCodeAt(0))>>>0,frame=0,view=0
 function random(){state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 const arc=x=>x>PI?x-2*PI:x< -PI?x+2*PI:x,limit=(x,v)=>x>v?v:x< -v?-v:x
 const sq=(x,y)=>x*x+y*y
 const angles=[0,.40,-.40,.82,-.82,1.27,-1.27,1.66,-1.66,2.12,-2.12,2.68,-2.68,PI]
 const positions=[0,1,-1,2],styles=['couple','friends','family','friends','couple','family','friends']
 const anchors=f.p.look||[],dest=f.p.walk||[]
 // 한 사람 폭의 막다른 틈(벽과 식탁 의자 사이 등): 일행이 어슬렁 들어가 서면 안쪽 자리에서 나오는 사람이 갇힘(7층 30초 갇힘) → 일행은 안 들어감
 const dead=new Uint8Array(N);{
  const near6=new Uint8Array(N),stack=[],seen=new Uint8Array(N)
  for(let i=0;i<N;i++)if(free(X[i],Y[i],.5)){near6[i]=1;stack.push(i)}
  // 두 사람이 비킬 수 있는 넓은 칸 바로 옆 칸은 어귀로 봄
  let L=stack.slice();for(let k=0;k<1;k++){const next=[];for(const u of L)for(let e=u*8;e<u*8+n.deg[u];e++){const v=n.links[e];if(!near6[v]){near6[v]=2;next.push(v)}}L=next}
  for(let i=0;i<N;i++){if(near6[i]||seen[i])continue
   const part=[i],mouth=[];seen[i]=1
   for(let h=0;h<part.length;h++)for(let e=part[h]*8;e<part[h]*8+n.deg[part[h]];e++){const v=n.links[e];if(near6[v])mouth.push(v);else if(!seen[v]){seen[v]=1;part.push(v)}}
   // 끝이 트였어도 1.6 m 넘게 이어지는 한 사람 폭 길에서는 마주 온 두 일행이 서로 못 비킴(7층 서쪽 벽 옆 0.8 m × 15 m)
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of part){x0=min(x0,X[v]);x1=max(x1,X[v]);y0=min(y0,Y[v]);y1=max(y1,Y[v])}
   if(max(x1-x0,y1-y0)>1.6||mouth.every(v=>sq(X[v]-X[mouth[0]],Y[v]-Y[mouth[0]])<1.7))for(const v of part)dead[v]=1}
 }
 // 화장실 안과 문턱 0.3 m: 일행이 서성이지 않음
 const lobby6=new Uint8Array(N);for(let i=0;i<N;i++)if(n.sealed?.[i]||n.privy[i]||[[.3,0],[-.3,0],[0,.3],[0,-.3]].some(q=>n.privyAt(X[i]+q[0],Y[i]+q[1])))lobby6[i]=1
 // 계산대 뒤·식당 직원이 서 있는 자리 사이: 직원이 서면 나갈 길이 0.62 m 도 안 남는 구석은 일행이 안 들어감(12/27: 1층 계산대 뒤 31초, 7층 직원 둘 사이 39초 갇힘). 혼자 온 손님은 sim.js 의 sealed 가 맡음
 if(f.p.portals?.length){
  const S6=[...(f.p.counters||[]).flatMap(o=>[o.staff,o.chef,o.home,o.home2]),...(f.p.desks||[]).map(o=>o.staff)].filter(Boolean),wall=new Uint8Array(N),far=new Uint8Array(N).fill(1),q=[]
  for(const o of S6)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=n.ids[n.grid(o[0],o[1])+y*nx+x];if(i>=0&&sq(X[i]-o[0],Y[i]-o[1])<.62*.62)wall[i]=1}
  for(const o of f.p.portals)for(const z of [o.into,o.out]){const i=z?n.nearest(z[0],z[1],1.25):-1;if(i>=0&&far[i]){far[i]=0;q.push(i)}}
  for(let h=0;h<q.length;h++)for(let e=q[h]*8;e<q[h]*8+n.deg[q[h]];e++){const v=n.links[e];if(far[v]&&!wall[v]){far[v]=0;q.push(v)}}
  let m=0;for(let i=0;i<N;i++)m+=far[i]
  if(q.length&&m<N*.2){for(let i=0;i<N;i++)if(far[i])lobby6[i]=1;stats.staff44=m}
 }
 const quiet=f.p.quiet6,hush=(x,y)=>dead[n.ids[n.grid(x,y)]]===1||lobby6[n.ids[n.grid(x,y)]]===1||!!quiet&&quiet.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])
 // 일반 걸음과 우회 걸음 모두 공개 통로 위에 둔다. 벽과 의자 사이의
 // 격자 밖 홈으로는 들어가지 않고, 이미 홈에 있는 사람은 나올 수 있다.
 const aisle43=f.key==='7F'&&!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 function passage43(a,x,y){
   // 화장실 방문 등 별도 동선은 그 담당이 검사한다.
   if(a.wc33||a.v36||a.o35)return true
   const k=n.ids[n.grid(x,y)]
   if(!(k>=0))return !(n.ids[n.grid(a.x,a.y)]>=0)&&free(x,y,.265)
   if((n.shut?.[k]||n.sealed?.[k])&&k!==n.ids[n.grid(a.x,a.y)])return false
   if(lobby6[k]&&!lobby6[n.ids[n.grid(a.x,a.y)]])return false
   return !hush(x,y)||hush(a.x,a.y)&&(!n.privy[k]||n.privyAt(a.x,a.y))
 }
 // passage43 이 안 들여보내는 외길로 길찾기가 이끌면 그 어귀에서 40초씩 서 있었음(7층 북쪽 외길) → 일행의 길은 처음부터 그 칸들을 지나지 않게 셈. 안에 있는 사람은 나올 수 있음
 const bar43=/* 12/27 전 층: 7층만 피하면 다른 층 일행이 계산대 뒤·막다른 틈으로 이끌려 갇힘(1층 64초) */N?Uint8Array.from({length:N},(_,i)=>hush(X[i],Y[i])?9:0):null,work43={},maps43=new Map()
 function map43(k){let q=maps43.get(k);if(!q){if(maps43.size>23)maps43.delete(maps43.keys().next().value);maps43.set(k,q=distanceMap(N,n.links,n.deg,n.cost,X,Y,work43,k,bar43));q.bar=bar43}return q}
 // 전원이 한쪽 벽에 몰리지 않게 최대 4자리의 가로와 세로를 모두 시도한다.
 function spawn(size,kind){
   const id=groups.length+1
   for(let attempt=0;attempt<2600;attempt++){
     const j=floor(random()*N),x=X[j],y=Y[j],yaw=random()*2*PI-PI
     if(!free(x,y,attempt<550?.64:.35)||near(x,y,null,.78)||attempt<2000&&(f.gates||[]).some(q=>sq(q.x-x,q.z-y)<12.3)||attempt<1200&&packed(x,y,null)>1)continue
     const s=sin(yaw),c=cos(yaw),file=attempt>150&&attempt%2
     let ok=true,points=[]
     for(let k=0;k<size;k++){
       const d=(kind==='couple'?.61:.685)*positions[k],z=file?-.69*k:0
       const u=x+s*z+(file?0:c*d),v=y+c*z-(file?0:s*d)
       if(n.inWC38?.(u,v,.30)||!free(u,v,.323)||hush(u,v)||f.p.quiet6?.some(q=>u>q[0]-.3&&u<q[2]+.3&&v>q[1]-.3&&v<q[3]+.3)||f.p.keep6?.some(q=>sq(q[0]-u,q[1]-v)<.85)||near(u,v,null,.75)||!line(x,y,u,v,.29)||!(n.ids[n.grid(u,v)]>=0)){ok=false;break}
       points.push([u,v,yaw,-1])
     }
     if(!ok)continue
     const g={id,kind,list:[],heading:yaw,across:false,spread:file?0:1,wayX:x,wayY:y,aim:null,
       speed:(kind==='couple'?.908:kind==='family'?.943:.985)+random()*.134,child:null,childSlot:kind==='family'?1:-1,
       tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:0,waiting:0,rest:0,seen:-50,side:1}
     if(aisle43)g.passage43=passage43
     g.hx[0]=x;g.hy[0]=y
     for(let i=0;i<points.length;i++){
       const a=make(f,'guest',points[i])
       a.party29=g;a.partyIndex29=i;a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity
       a.intent29='walk';a.look29=null;a.travel29=0;a.avoid29=random()>.5?1:-1
       a.yawAt29=-9;a.way29=a.need29=null;a.tray=false;a.lane6??=.1;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.idle29=0;a.evade29=0;a.path29=[a.x,a.y,a.a,-1]
       a.speed=g.speed;a.chair=a.exitChair=-1
       if(kids&&i===g.childSlot){
         // 가족 몸 파일 없이 쓸 수 있는 시험용 키와 보폭. 기본판엔 어른만 만든다.
         g.child=a;a.age29=10;a.familyBody29=23;a.stature=1.42/1.70;a.stride*=1.09
         a.carry6=null;g.speed=min(.93,g.speed)
       }
       members.push(a);g.list.push(a)
     }
     g.lead=g.list[0];groups.push(g);return true
   }
   return false
 }
 for(let left=count;left>=2;){
   let kind=styles[groups.length%styles.length],size=min(left,kind==='couple'?2:kind==='family'?3+(groups.length%2):2+floor(random()*3))
   if(left-size===1)size=left<=4?left:left-2
   if(size!==2&&kind==='couple')kind='friends'
   if(!spawn(size,kind))throw Error('일행 출발 공간 부족 '+f.key)
   left-=size
 }
 // 벽, 움직이는 의자, 가구 틈. 매대 양쪽의 다른 통로를 지름길로 쓰지 않는다.
 function surface(x,y,r){return !hush(x,y)&&n.ids[n.grid(x,y)]>=0&&free(x,y,r)}
 function safe(a,x,y,dx,dy){
   // 이미 좁은 틈·문턱에 들어선 사람은 거기서 걸어 나올 수 있음
   // 앞사람이 좁은 길목(dead)을 지나가 버렸으면 뒤처진 사람도 그 길목을 지나 따라감: 전에는 길목 앞에서 혼자 30초 넘게 서 있었음(지하 1층 와인 줄 34초, 1층 31초)
   if(!surface(x,y,.264)&&!(!aisle43&&a!==a.party29?.lead&&a.party29?.waiting&&n.ids[n.grid(x,y)]>=0&&!lobby6[n.ids[n.grid(x,y)]]&&free(x,y,.264))&&!(hush(a.x,a.y)&&n.ids[n.grid(x,y)]>=0&&free(x,y,.264)&&(!n.privy[n.ids[n.grid(x,y)]]&&!n.privyAt(x,y)||n.privyAt(a.x,a.y)))||!free(x-.5*dx,y-.5*dy,.259))return false
   if(aisle43){
     const k=n.ids[n.grid(x,y)]
     if((n.shut?.[k]||lobby6[k])&&!passage43(a,x,y))return false
   }
   if(n.legs(x,y,a))return false // 앉은 사람 무릎 앞
   const h=bin(x,y)
   for(let bits=n.busy31[h];bits;bits&=bits-1){
     const row=bins[h+n.offs31[31-Math.clz32(bits&-bits)]]
     for(let j=0;j<row.length;j++){
       const o=row[j];if(o===a)continue
       let u=x-o.x,v=y-o.y,d=u*u+v*v
       if(d>1.16)continue
       const same=o.stamp===frame
       const rx=same?dx-(o.x-o.px):dx,ry=same?dy-(o.y-o.py):dy
       const s=u*rx+v*ry,t=s>0?min(1,s/(rx*rx+ry*ry)):0
       const r=(o.ghost||o.cart7) ? .556 : o.basket7 ? .548 : .520
       if(sq(u-t*rx,v-t*ry)<r*r){
         // A visitor stalled in a doorway asks for space. Only a step
         // that is strictly separating for its entire length may yield.
         if(o.wc33?.yield37&&s>rx*rx+ry*ry+1e-6)continue
         if(o.path6&&d>sq(u-rx,v-ry)+1e-5)continue // 정해진 길로 오는 사람(영화관·마당)에게서 멀어지는 걸음
         // 카트가 옆에 세워져 완충 간격 안에서 시작한 경우. 오래 막혔을 때만
         // 실제 접촉은 없고 선분 전체에서 거리가 계속 증가하는 한 걸음을 허용.
         if(a.jam29<=24||!(o.ghost||o.cart7)||s<=rx*rx+ry*ry||
            sq(u-rx,v-ry)<(o.ghost?(o.still7?.16:.185):.25))return false
       }
       if(o.tray&&sq(u-.34*sin(o.a),v-.34*cos(o.a))<.44*.44)return false
     }
   }
   return true
 }
 function turn(a,yaw,rate=TURN6){a.a=arc(a.a+limit(arc(yaw-a.a),rate))}
 function watch(a,b,k){
   a.goal=null;a.look29=b;a.intent29=k
   if(b)turn(a,atan2(b.x-a.x,b.y-a.y),.34)
 }
 // 막혔을 때 가는 길: 다른 손님과 같은 길찾기(nav.js 길 + motion.js 비켜 걷기). 전에는 눈앞만 보고 방향을 이리저리 바꿔 모퉁이에서 몇 분씩 제자리였음(12/27)
 // 한자리에 있은 틀 수: jam29 는 앞사람이 바뀔 때마다 0 이 되어 오래 굳은 것을 못 봄(6층 143초)
 const still9=a=>{const q=a.stay9;if(q&&frame-q.f<=1&&sq(a.x-q.x,a.y-q.y)<.16){q.f=frame;return frame-q.t}a.stay9={x:a.x,y:a.y,t:frame,f:frame};return 0}
 function begin(a,x,y,long=0,raw=false){
   const k=n.nearest(x,y,1.25);a.need29=null
   if(k<0||n.privy[k]||n.part&&!n.same(a.x,a.y,[X[k],Y[k],0,-1]))return a.way29=null
   let map=null;if(bar43&&!raw){const c=n.nearest(a.x,a.y,1.25);if(bar43[k]||c<0||(map=map43(k))[c]===65535)return a.way29=null}
   const q=[X[k],Y[k],0,-1];q.node=k
   a.best=Infinity;a.blocked=a.frozen=a.tryAt=a.jam=a.yielding=0;a.via=a.pivotX=null;a.field=map;a.bend29=null
   stats.routes=(stats.routes||0)+1
   return a.way29={q,x,y,long,until:frame+(long?240:96)}
 }
 function route(a,x,y,v){
   let w=a.way29
   if(!w.long&&sq(x-w.x,y-w.y)>2.2&&!(w=begin(a,x,y)))return false
   const d=sq(a.x-w.q[0],a.y-w.q[1])
   const joined=!aisle43||n.ids[n.grid(a.x,a.y)]>=0
   if(frame>w.until||a.blocked>5||joined&&(d<.09||!w.long&&d<1.7&&line(a.x,a.y,x,y,.29)&&!near((a.x+x)/2,(a.y+y)/2,a,.5))){a.way29=null;return false}
   a.goal=w.q;a.speed=v
   // 길찾기 걸음은 좁은 데 서 있으면 몸을 틀어 더 좁은 데도 디딤 → 비스듬한 두 벽 사이 25 cm 틈으로 한 걸음씩 파고들어 굳었음(7층 북쪽 79초). 일행은 온몸이 서는 데서 못 서는 데로는 안 디딤
   const ox=a.x,oy=a.y,room=free(ox,oy,.255)
   const done=f.route.move(a)
   if(room&&!free(a.x,a.y,still9(a)>160?.235:.255)){a.x=ox;a.y=oy;insert(a);a.way29=null;return false}
   if(done)a.way29=null
   return true
 }
 function drift(a,x,y,v,tol){
   if(a.gave29===frame)return true// 이번 걸음은 이미 비켜 줌
   const give=frame<a.evade29
   if(f.wayHold?.(a)){a.jam29=0;a.need29=null;return false}// 자동문이 덜 열렸으면 문 앞에서 기다림(문 담당의 doors.js)
   if(a.way29&&!give&&route(a,x,y,v))return true
   let u=x-a.x,w=y-a.y,d=sqrt(u*u+w*w)
   if(d<=tol&&!give){a.need29=null;return false}
   // 가까워지고 있나: 3초 동안 25 cm 도 안 가까워졌거나 1.5초 동안 30 cm 도 못 움직였으면 길찾기로(제자리를 왔다 갔다 하는 것도 막힌 것)
   const q=a.need29
   if(!q)a.need29={x:a.x,y:a.y,t:frame,gx:x,gy:y,best:d,b:frame}
   else{
     if(sq(q.gx-x,q.gy-y)>1){q.gx=x;q.gy=y;q.best=d;q.b=frame}// 앞사람이 움직였으면 가까워진 정도만 다시 잼(못 움직인 시간은 이어서 셈)
     if(sq(q.x-a.x,q.y-a.y)>.09){q.x=a.x;q.y=a.y;q.t=frame}
     if(d<q.best-.25){q.best=d;q.b=frame}
     if(!give&&d>.5&&(frame-q.t>12||frame-q.b>24)&&begin(a,x,y)&&route(a,x,y,v))return true
   }
   let desired=atan2(u,w),stride=min(.163,v*.125,d)
   if(give){desired=a.escape29;stride=.118}
   const L=a.party29.list,last=frame-a.yawAt29<4?a.yaw29:null,C=[]
   // 갈 쪽에 가깝고, 지금 몸이 보는 쪽·방금 고른 쪽에 가까운 걸음부터. 걸음마다 다른 쪽을 고르면 몸만 뱅뱅 돎
   for(let j=0;j<(give?14:9);j++){const yaw=desired+a.avoid29*angles[j];C.push([abs(angles[j])+(j&&!(j%2)?.03:0)+.3*abs(arc(yaw-a.a))-(last!=null&&abs(arc(yaw-last))<.3?.4:0),yaw,stride*(j<3?1:j<7?.88:.63)])}
   C.sort((p,q)=>p[0]-q[0])
   for(let near7=give||a.jam29>12?2:a.jam29>6?1:0;near7<(a.jam29>4||give?3:2);near7++)for(const [,yaw,full] of C){
     if(!near7&&abs(arc(yaw-desired))>1.45)continue// 첫 바퀴: 모르는 사람에게서 0.74 m 떨어지는 걸음만
     const r=full*headStep6(arc(yaw-a.a)),dx=r*sin(yaw),dy=r*cos(yaw),X=a.x+dx,Y=a.y+dy
     let close=true
     for(let q=0;q<L.length;q++)if(L[q]!==a&&sq(X-L[q].x,Y-L[q].y)>max(5.46**2,sq(a.x-L[q].x,a.y-L[q].y))){close=false;break}
     if(!close||near7<2&&n.snug(X,Y,a,near7?.7:.8,near7?.7:9)||!safe(a,X,Y,dx,dy)||f.visit36?.leash?.(a,X,Y)||f.wheelLeash38?.(a,X,Y)||r<full*.5&&!safe(a,a.x+full*sin(yaw),a.y+full*cos(yaw),full*sin(yaw),full*cos(yaw)))continue// 몸을 돌리는 동안에도 다 돌고 나서 디딜 자리가 있는 쪽만
     a.yaw29=yaw;a.yawAt29=frame
     turn(a,yaw);a.x=X;a.y=Y;insert(a);a.travel29+=r;a.speed=v
     const goal=a.goal=a.path29;goal[0]=X+dx*3;goal[1]=Y+dy*3;goal[2]=a.a
     return true
   }
   return false
 }
 // 갈 자리 p 에 길로 가까운 차례로 다시 줄 섬(맨 앞이 앞사람). 길을 못 재면 flip 일 때만 순서를 뒤집음
 function lineup(g,p,flip=false){
   const L=g.list,to=p&&bar43?n.nearest(p[0],p[1],1.25):-1,map=to>=0&&!bar43[to]?map43(to):null
   if(map){const far=new Map(L.map(b=>{const c=n.nearest(b.x,b.y,1.25);return [b,c<0?65535:map[c]]}));L.sort((p,q)=>far.get(p)-far.get(q))}else if(flip)L.reverse()
   g.lead=L[0]
   L.forEach((b,i)=>{b.partyIndex29=i;b.jam29=0;b.way29=b.need29=b.bend29=null;const k=L.length-1-i;g.hx[k]=b.x;g.hy[k]=b.y});g.tail=L.length-1;g.length=L.length
   return g.lead
 }
 // 둘레가 막힌 일행: 6~16 m 떨어진 구경·거닐기 자리 하나로 길을 찾아 걸어 나감
 // 앞사람이 구석에 들어가면 뒤따르던 사람이 입구를 막고 있음 → 돌아서서 맨 뒷사람이 앞장섬
 function away(g){
   // 새 앞사람 = 갈 자리에 길로 가장 가까운 사람, 나머지도 가까운 차례. 순서만 뒤집으면 가운데 섰던 사람이 앞장서 제 일행과 서로 마주 막았음(7층 식탁 사이 셋이 36초)
   const L=g.list,o=g.lead;let best=null,k=-9
   for(let i=0;i<24;i++){const L=random()<.5&&anchors.length||!dest.length?anchors:dest,p=L[floor(random()*L.length)];if(!p||p.off6)continue
     const d=sqrt(sq(p[0]-o.x,p[1]-o.y));if(d<5||d>17||!surface(p[0],p[1],.277))continue
     const c=random()*3-packed(p[0],p[1],g)-.1*d;if(c>k){k=c;best=p}}
   const a=lineup(g,best,true);stats.about=(stats.about||0)+1
   g.rest=g.waiting=0;g.spread=0;g.across=false;g.next=frame+10
   if(!best||!begin(a,best[0],best[1],1))return false
   g.wayX=best[0];g.wayY=best[1];g.aim=null;g.until=frame+240;return true
 }
 // 그 둘레 3 m 에 걷거나 선 사람 수(자기 일행·앉은 사람 빼고). 많은 데는 덜 고름: 식당 안·매장 입구에 몰리던 것
 function packed(x,y,g){let m=0;const h=bin(x,y);for(let k=h-270;k<=h+270;k+=90)for(let b=k-3;b<=k+3;b++){const row=bins[b];if(row)for(const o of row)if(o.party29!==g&&!o.ghost&&!(o.chair>=0)&&sq(o.x-x,o.y-y)<9)m++}return max(0,m-1)}
 // 매장 입구 앞뒤가 이미 찼으면(셋 넘음) 그 문으로는 안 가고 돌아섬. 사람 수는 sim.js countGates 가 셈
 function full(g){if(g.away>frame)return false;const a=g.lead;for(const q of f.gates||[]){if(q.n<2)continue;const u=q.x-a.x,v=q.z-a.y,d=sq(u,v);if(d<5.3||d>16)continue;const x=g.wayX-a.x,y=g.wayY-a.y,l=sqrt(sq(x,y));if(l>.3&&u*x+v*y>.75*l*sqrt(d)&&u*x+v*y>.4*d){g.shut=q;return true}}return false}
 function plan(g){
   const a=g.lead,s=sin(g.heading),c=cos(g.heading)
   const choose=anchors.length&&random()<.64?anchors:dest
   let x=a.x,y=a.y,score=-Infinity,target=null
   // 통로를 따라 시야에 들어온 매대 / 보행 지점과 짧은 우회 후보를 비교한다.
   for(let i=0;i<min(16,choose.length);i++){
     const p=choose[floor(random()*choose.length)],u=p[0]-a.x,v=p[1]-a.y,d=sq(u,v)
     if(d>81||d<3.4||f.landing7?.(p[0],p[1])||!surface(p[0],p[1],.277))continue
     const cost=4.8+.29*sqrt(d)+.37*(s*u+c*v)-2.8*packed(p[0],p[1],g)
     if(cost>score&&line(a.x,a.y,p[0],p[1],.298)){score=cost;x=p[0];y=p[1];target=p}
   }
   const angle=g.heading
   for(let k=0;k<7;k++){
     const q=angle+angles[k]*a.avoid29+.34*(random()-.5),u=sin(q),v=cos(q)
     let i=1
     for(;i<=19;i++){
       const X=a.x+i*.29*u,Y=a.y+i*.29*v
       if(!surface(X,Y,.342))break
     }
     if(i<=5)continue // 1.4 m 도 안 되는 짧은 걸음은 안 고름(30 cm 씩 옮겨 서며 한자리에 30초 넘게 있던 것). 갈 데가 없으면 아래에서 길을 찾아 나감
     let cost=.29*(i-1)+1.2*cos(q-angle)+.67*random()-2.4*packed(a.x+(i-1)*.29*u,a.y+(i-1)*.29*v,g)
     if(f.landing7?.(a.x+(i-1)*.29*u,a.y+(i-1)*.29*v))cost-=4
     if(cost>score){score=cost;x=a.x+(i-1)*.29*u;y=a.y+(i-1)*.29*v;target=null}
   }
   if(!isFinite(score)){if(away(g))return;x=a.x-s;y=a.y-c}
   g.wayX=x;g.wayY=y;if(target){const v=g.aim31||(g.aim31={});v.x=target[0]+.6*sin(target[2]||0);v.y=target[1]+.6*cos(target[2]||0);g.aim=v}else g.aim=null;g.until=frame+48+floor(24*random())
 }
 function formation(g){
   const a=g.lead,s=sin(g.heading),c=cos(g.heading)
   let l=0,r=0
   for(let j=1;j<=14;j++){
     if(l===j-1&&surface(a.x-.196*j*c,a.y+.196*j*s,.272))l=j
     if(r===j-1&&surface(a.x+.196*j*c,a.y-.196*j*s,.272))r=j
     if(l<j&&r<j||l>=7&&r>=7)break
   }
   const width=(l+r)*.196+.544
   const wide=width>3&&max(l,r)>= (g.list.length===4?7:4)&&(g.list.length===2||min(l,r)>=4)
   if(wide!==g.across){stats[wide?'abreast':'file']++;g.across=wide;if(wide)g.side=l>r?-1:1}
   g.aisle=width
 }
 function trail(g){
   let i=g.tail,a=g.lead
   if(sq(a.x-g.hx[i],a.y-g.hy[i])<.0025)return
   i=g.tail=(i+1)&63;g.length=min(g.length+1,64);g.hx[i]=a.x;g.hy[i]=a.y
 }
 function follow(g,i){
   const b=g.list[i],a=g.lead,spread=g.spread,s=sin(g.heading),c=cos(g.heading)
   let x=a.x,y=a.y,d=.69*i
   if(spread<.995){
     let p=g.tail
     for(let h=1;h<g.length&&d>.001;h++){
       p=(p+63)&63
       const u=g.hx[p]-x,v=g.hy[p]-y,t=sqrt(u*u+v*v)
       if(t<1e-6)continue
       const k=min(1,d/t);x+=k*u;y+=k*v;d-=k*t
     }
     if(d>0){x-=s*d;y-=c*d}
   }
   let w=spread*g.side*positions[i]*(g.kind==='couple'?.61:b===g.child?.538:.659)
   let gx=x+(a.x-x)*spread+c*w,gy=y+(a.y-y)*spread-s*w
   const gap=sq(b.x-a.x,b.y-a.y)
   if(gap>6.25||!surface(gx,gy,.269)){gx=a.x;gy=a.y}
   if((frame+i+g.id)%4===0||gap>4){
     b.bend29=null
     if(!line(b.x,b.y,gx,gy,.261)){
       for(let j=0;j<g.length;j+=2){
         const p=(g.tail-j)&63
         if(line(b.x,b.y,g.hx[p],g.hy[p],.266)){b.bend29=p;break}
       }
     }
   }
   if(b.bend29!=null){gx=g.hx[b.bend29];gy=g.hy[b.bend29]}
   // 뒤처진 채 6초째 제자리: 앞사람까지, 안 되면 앞사람이 지나온 자리까지 길을 찾아 나옴. 전에는 앞사람이 천천히 움직이는 동안 혼자 35초 서 있었음(4층 계산대 뒤 276,18)
   if(gap>4&&still9(b)>48&&!b.way29&&(frame+i)%16===0){let ok=begin(b,a.x,a.y,1);for(let j=0;j<g.length&&!ok;j+=4){const p=(g.tail-j)&63;ok=begin(b,g.hx[p],g.hy[p],1)}if(!ok&&still9(b)>120)begin(b,a.x,a.y,1,true)}
   // 얇은 유리나 매대를 사이에 두고 가까운 경우도 통로로 돌아와야 한다.
   if(gap<.54&&gx===a.x&&gy===a.y&&b.evade29<=frame&&
      (!aisle43||n.ids[n.grid(b.x,b.y)]>=0&&line(b.x,b.y,a.x,a.y,.261))){watch(b,a,'follow');return}
   const speed=b===g.child?1.05:min(1.297,g.speed+.11+.20*sqrt(sq(gx-b.x,gy-b.y)))
   if(!drift(b,gx,gy,speed,.085))watch(b,g.rest>frame?g.aim:a,'follow')
 }
 function run(g){
   const a=g.lead,L=g.list
   if(f.visit36?.follow(g,frame,{trail,follow,watch,drift}))return
   let far=0,last=null
   for(let i=1;i<L.length;i++){
     const b=L[i],d=sq(b.x-a.x,b.y-a.y)
     if(d>far){far=d;last=b}
   }
   const here=g.seen>=frame-8||!view&&g.id%5===0
   if(frame>=g.next){
     formation(g);g.next=frame+(here?3:10)
     stats[here?'nearPlans':'farPlans']++
   }
   const dest37=globalThis.Audit37?.partyGoal(g);if(dest37){g.wayX=dest37[0];g.wayY=dest37[1];g.rest=0;g.until=frame+2}
   if(far>12.25&&!g.waiting){g.waiting=frame;stats.wait++}
   if(far<7.56)g.waiting=0
   g.spread+=limit((g.across&&!g.waiting?1:0)-g.spread,.11)
   if(g.waiting){
     // 뒤처진 사람을 15초 넘게 못 만나고 앞사람도 9초째 제자리(서로 길이 막힘): 갈 자리에 길로 가까운 사람이 앞장서 넓은 데로 나감(3층 넷이 51초)
     if(still9(a)>72&&frame-(g.away29??-999)>120){g.away29=frame;away(g);return}
     if(frame-g.waiting<11)watch(a,last,'wait')
     else{drift(a,last.x,last.y,.86,.78);a.look29=last;a.intent29='wait';g.until=0}
   }else if(g.rest>frame+3&&(frame+g.id)%8===0&&frame>(g.shift7||0)&&(packed(a.x,a.y,g)>2||f.landing7?.(a.x,a.y))){g.shift7=frame+200;g.rest=0;g.until=0;if(!away(g))plan(g);return// 쉬는데 둘레가 붐비면 자리를 옮김
   }else if(g.rest>frame&&a.evade29<=frame){
     g.knot=null
     a.way29=a.need29=null;a.jam29=0
     if(g.rest-frame>31)watch(a,last,'pause')
     else watch(a,g.aim||last,'browse')
   }
   else{
     // 앞사람이 1.5초 제자리인데 바로 곁(0.8 m)에 제 일행이 있음: 갈 자리에 길로 더 가까운 사람이 있으면 그 사람이 앞장서고, 아니면 곁의 일행이 한 걸음씩 물러나 자리를 내줌(7층 36초·77초)
     if(a.jam29>12&&frame>(g.swap9||0)&&g.until>frame&&L.some(b=>b!==a&&sq(b.x-a.x,b.y-a.y)<.64)){
       g.swap9=frame+32
       if(lineup(g,[g.wayX,g.wayY])!==a){g.spread=0;g.across=false;g.next=frame+10;begin(g.lead,g.wayX,g.wayY,1);return}
       begin(a,g.wayX,g.wayY,1);for(const b of L)if(b!==a&&sq(b.x-a.x,b.y-a.y)<.64){b.escape29=atan2(b.x-a.x,b.y-a.y);b.evade29=frame+9}}
     // 14초 동안 앞사람 자리가 0.9 m 도 안 바뀌고 쉬는 것도 아니면 한데 엉킨 것: 모두 가운데에서 바깥으로 1.5초 흩어졌다가 새로 줄 서서 딴 데로(7층 식당 통로 32초)
     if(!(g.knot&&sq(a.x-g.knot.x,a.y-g.knot.y)<.81))g.knot={x:a.x,y:a.y,t:frame}
     else if(frame-g.knot.t>112){
       let x=0,y=0;for(const b of L){x+=b.x/L.length;y+=b.y/L.length}
       g.knot=null;away(g);g.swap9=g.away29=frame+40
       for(const b of L)if(b!==g.lead){b.escape29=atan2(b.x-x,b.y-y);b.evade29=frame+12}
       return}
     // 3초 동안 0.4 m 도 못 갔으면 눈앞 자리 말고 길을 찾아 딴 데로
     if((!a.way29||aisle43&&a.jam29>48/* 길은 있는데 6초째 제자리: 뒤따르는 제 일행이 나갈 쪽을 막은 것 → 돌아서서 맨 뒷사람부터 나감(7층 211초) */)&&a.jam29>24&&frame-(g.away29??-99)>32){g.away29=frame;if(!away(g))plan(g);return}
     else if(!a.way29&&(!g.until||g.until<=frame))plan(g)
     if(g.lead!==a)return // 방금 앞사람이 바뀜: 이번 걸음은 돌아서기만
     if(sq(g.wayX-a.x,g.wayY-a.y)<.16){
       g.until=0;g.rest=frame+((g.aim||g.id%4===1)&&a.jam29<9?44:3)+floor(random()*10);stats.visits++
       watch(a,last,'pause')
     }else if(full(g)){g.heading=arc(atan2(a.x-g.shut.x,a.y-g.shut.z)+(random()-.5));g.away=frame+40;plan(g);if(g.lead!==a)return}
     else drift(a,g.wayX,g.wayY,g.speed*(far>8?.52:1),.05)
   }
   if(a.goal)g.heading=arc(g.heading+limit(arc(a.a-g.heading)*.5,.285))
   trail(g)
   for(let i=1;i<L.length;i++)follow(g,i)
 }
 // 영화관·마당 사람(packs/cinema6.js)은 정해진 때에 정해진 길로 옴. 그 앞길(1.6초 앞까지, path6)에 서 있으면 옆으로 비켜 줌
 function giveWay(a){
   let L=null;const h=bin(a.x,a.y)
   for(let b=h-90;b<=h+90;b+=90)for(let k=b-1;k<=b+1;k++){const row=bins[k];if(row)for(const o of row)if((o.way6||o.wc33?.yield37)&&sq(o.x-a.x,o.y-a.y)<.42)(L||=[]).push(o)}
   if(!L)return
   let near6=L[0],lat=9;for(const o of L){lat=min(lat,abs((a.x-o.x)*cos(o.a)-(a.y-o.y)*sin(o.a)));if(sq(o.x-a.x,o.y-a.y)<sq(near6.x-a.x,near6.y-a.y))near6=o}
   if(lat>=.5){a.gave29=frame;return}// 옆으로 비켜 있으면 지나갈 때까지 섬
   let best=-1,w=0
   for(let k=0;k<16;k++){
     const q=k*PI/8,s=sin(q),c=cos(q);let room=0
     for(let j=1;j<=5;j++){const x=a.x+s*.15*j,y=a.y+c*.15*j;if(!surface(x,y,.265))break;let m=.5;for(const o of L)m=min(m,sq(o.x-x,o.y-y));room+=m;if(j===1&&!safe(a,x,y,s*.15,c*.15)){room=-1;break}}
     if(room>0)room+=1.2*abs(sin(q-near6.a))
     if(room>0&&a.gave29>frame-6&&cos(q-a.escape29)>.9)room+=.3// 비키던 쪽으로 마저
     if(room>best){best=room;w=q}
   }
   if(best>0){a.escape29=w;a.evade29=frame+1;stats.giveWay=(stats.giveWay||0)+1;if(drift(a,a.x+sin(w),a.y+cos(w),1.25,0))a.gave29=frame}
 }
 function step(stamp){
   frame=stamp
   for(let i=0;i<members.length;i++){
     const a=members[i]
     if(a.wc33||a.o35||a.v36)continue
     still9(a);a.px=a.x;a.py=a.y;a.pa=a.a;a.stamp=frame;a.prevChair=-1;a.goal=null;a.look29=null;a.intent29='walk'
   }
   for(let i=0;i<members.length;i++)if(!members[i].wc33&&!members[i].o35&&!members[i].v36)giveWay(members[i])
   for(let j=0;j<groups.length;j++){
     const g=groups[(frame+j)%groups.length]
     if(g.list.some(a=>a.wc33))continue
     run(g)
     if(g.lead.o35||g.lead.v36)continue
     for(let i=0;i<g.list.length;i++){
       const a=g.list[i]
       if(sq(a.x-a.ox29,a.y-a.oy29)>.15){a.jam29=0;a.ox29=a.x;a.oy29=a.y}
       else a.jam29++
     }
   }
 }
 function visible(actors){view=1;for(let i=0;i<actors.length;i++){const g=actors[i].party29;if(g)g.seen=frame}}
 // 문 닫을 때: 무리를 풀어 한 사람씩 나가게
 function release(g){const L=g.list.slice();groups.splice(groups.indexOf(g),1);for(const a of L){members.splice(members.indexOf(a),1);a.party29=null;a.look29=null;a.intent29=null}return L}
 // 층을 옮겨 온 일행(life27.js): 먼저 내린 사람으로 무리를 만들고, 뒤에 내리는 사람은 한 사람씩 붙음. 앞사람은 내리는 곳에서 비켜서서 기다림
 function join(g,a){
   a.party29=g;a.partyIndex29=g.list.length;a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity;a.intent29='walk';a.look29=null;a.travel29=0;a.avoid29=random()>.5?1:-1
   a.yawAt29=-9;a.way29=a.need29=a.bend29=null;a.tray=false;a.lane6??=.1;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.idle29=0;a.evade29=0;a.stay9=null;a.path29=[a.x,a.y,a.a,-1];a.speed=g.speed;a.chair=a.exitChair=-1
   members.push(a);g.list.push(a);if(!g.lead)g.lead=a;else begin(a,g.lead.x,g.lead.y,1)
 }
 function gather(L,kind,speed){
   const a=L[0],g={id:groups.reduce((n,g)=>max(n,g.id),0)+1,kind,list:[],lead:null,heading:a.a,across:false,spread:0,wayX:a.x,wayY:a.y,aim:null,speed,child:null,childSlot:-1,
     tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:frame+10,until:0,waiting:0,rest:0,seen:-50,side:1}
   if(aisle43)g.passage43=passage43
   g.hx[0]=a.x;g.hy[0]=a.y;groups.push(g);for(const b of L)join(g,b);away(g);return g
 }
 return {groups,members,stats,step,visible,free:release,gather,join,hush/* 일행이 못 들어가는 좁은 틈·구석(life27.js 가 놓을 때 봄) */}
}
