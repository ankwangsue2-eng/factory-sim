// 층 자료(P.floors[층], D[층])만 보고 돈다. 층 이름으로 갈라지는 줄은 없음.
// The service station owns its FIFO, pager slots, staff and pass.
// A transfer removes an ID from the source grid before it can enter the other.
function simulation(D,P,count=420,seed=121921,audit=false,lift=null,bodies=null,{food=null,touch=null,can=null,carry=null,ext=null,play=null,family=false,kids=false,parties=true}={}){
 const random=rng32(seed),any=v=>v[Math.floor(random()*v.length)]
 const A36=globalThis.Audit36?.on?globalThis.Audit36:null
 const frames={},active=[],roster=[],stats={done:0,customers:new Set(),sales:0,face:0,offers:0,times:{},events:{},recent:[],transfer:{},swept:0,maxPhase:{},offices:{},passports:0,sample:[],replans:{},freeze:0,jump:0,wall:0,touch:0,over1:0,stall:0,peakWait:0,invalid:0,stuck:[],peakBodies:0,peakStep:0,held:0,pending:0,badId:0,visits:0}
 let time=0,acc=0,step=0,roles=0,clock=0,X=null // X = 바깥 부품(b1.js): 아래 X?. 줄에서 먼저 물어봄. 없으면 그대로
 const minute=P.minutesPerSecond,inc=(dict,key)=>dict[key]=(dict[key]||0)+1
 const gTime=(k,s=null)=>{
  let [l,m,h]=s?.times?.[k]||P.times[k],r=random()
  return (r<(m-l)/(h-l)?l+Math.sqrt(r*(h-l)*(m-l)):h-Math.sqrt((1-r)*(h-l)*(h-m)))/minute
 }
 function record(k,dt){
  let slot=stats.times[k]||(stats.times[k]={n:0,total:0,lo:Infinity,hi:0})
  slot.n++;slot.total+=dt*minute;slot.lo=Math.min(slot.lo,dt*minute);slot.hi=Math.max(slot.hi,dt*minute)
 }
 for(let key of Object.keys(P.floors).filter(k=>D[k])){
   let p=P.floors[key],d=D[key],src={...d,items:d.items.concat(p.extras||[]),chairs:d.chairs.concat(p.chairs||[])}
   // 직원 식당의 배식 예약과 일반 손님용 의자는 같은 실물이다.
   // 시간표 미사용 판에서는 원래 70석과 한 줄을 그대로 둔다.
   const meals38=key==='14F'&&globalThis.supply33?.kitchens33?.[key]?.bites
   const booked38=meals38?.length?new Set(meals38.map(b=>b.seat)):null
   if(booked38)p={...p,counters:p.counters.map(c=>({...c}))}
   if(booked38)for(const c of p.counters)if(c.id==='28-직원 식당'&&c.queue.length===3){
     c.queue=c.queue.map((q,i)=>[i===1?301.27:i===2?300.45:q[0],...q.slice(1)])
   }
   let nav=buildNav(src,key)
   if(p.retail||p.upper){
    // 일반 계산 줄의 중심 간격은 원래 약 79 cm. 줄을 통로로 늘리지 않고 마지막 대기 칸 수를 줄인다.
    const spread38=(L,step)=>{
      const out=[L[0]]
      let d=0
      for(let i=1;i<L.length;i++){
       const a=L[i-1],b=L[i],l=Math.hypot(a[0]-b[0],a[1]-b[1])
       if(l<=1e-5)continue
       for(;d+l>=step;d-=step){
        const t=(step-d)/l,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)
        if(Math.hypot(x-out.at(-1)[0],y-out.at(-1)[1])>=.978&&nav.free(x,y,.245)&&nav.line(out.at(-1)[0],out.at(-1)[1],x,y,.18))
          out.push([x,y,...b.slice(2)])
       }
       d+=l
      }
      return out
    }
    p={...p,counters:p.counters.map(o=>{
     if(o.queue.length<3||o.food||o.sequence[0]!=='pay'||o.lane!=null)return o
     const q=spread38(o.queue,1.035)
     return q.length>1?{...o,queue:q}:o
    })}
   }
   // 최초 위치만 검사한다. 실제 이용·청소 동선과 수유실 안의 대여 직원은 그대로 둔다.
   const wc38=globalThis.Restroom33?.data?.get(key)?.rooms.filter(r=>r.type!=='nurse'&&!r.overlap)||[]
   nav.inWC38=(x,z,m=0)=>wc38.length?wc38.some(({bounds:[l,t,r,b]})=>x>l-m&&x<r+m&&z>t-m&&z<b+m):
     ['F','M','A'].includes(nav.privyAt(x,z))
   let f=frames[key]={key,nav,src,p,b:!!p.counters.some(c=>c.food??c.sequence.includes('bell')),route:routing(nav),total:0,dirty:[],moves:[],jobs:[],pairs:[],line:[],shops:[],desks:[],open:[],returns:[],visits:[]}
   for(let q of p.counters.flatMap(v=>[...v.queue,...v.wait,v.pickup,v.staff,v.home,v.home2]).filter(Boolean).concat(p.desks.map(v=>v.staff))){
     if(!q)continue
     const j=nav.grid(q[0],q[1])
     for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
       let i=nav.ids[j+y*nx+x];if(i<0)continue
       const dd=dsq(nav.X[i]-q[0],nav.Y[i]-q[1])
       if(dd<.3721)nav.cost[i]=Math.max(nav.cost[i],dd<.21?10:5)
     }
   }
   nav.f7=f;f.landing7=(x,y)=>landing7(f,x,y);nav.count7=count // 손님이 많은 층은 모두 오른쪽으로 비켜 걸음(motion.js)
   f.shops=p.counters.map(o=>({...o,f,food:o.food??o.sequence.includes('bell'),retail:!(o.food??o.sequence.includes('bell')),fifo:[],approach:0,waiting:[],ready:[],order:null,pass:null,tickets:[]}))
   f.desks=p.desks.map(o=>({...o,f}))
   if(booked38)for(let i=0;i<nav.N;i++){
    // 고정 배식 동선의 비용을 높여 서빙 직원이 지름길로 택하지 않게 한다.
    if(nav.X[i]>301.8&&nav.X[i]<302.81&&nav.Y[i]>-58.54&&nav.Y[i]<-49.2)nav.cost[i]=Math.max(18,nav.cost[i])
   }
   f.pairs=p.pairs.map(pair=>({pair,list:[]}))
   f.hosts=(p.hosts||[]).map(o=>({...o,f}));globalThis.Audit38?.repair?.(f,f.hosts);f.acts=new Set()
   nav.shut37=A36?.shutAt?(x,y)=>A36.shutAt(key,x,y):null/* 영업표로 문 닫은 식당·바 안의 자리는 새로 고르지 않음(12/27 장부 37). 이미 앉은 사람은 마저 먹고 나감 */;f.open=p.seats.map(q=>({q,reserved38:!!booked38?.has(q[3])||p.sit9?.[q[3]]===1/* 물건을 안 뚫고는 앉을 수 없는 자리 */}));for(const s of f.shops)s.slots=(s.tables||[]).map(i=>{f.open[i].shop=s;return f.open[i]});f.returns=p.returns.map(q=>{
     let line=[q]
     for(let j=1;j<P.returnCapacity;j++){
        let z=q[1]-.82*j*Math.cos(q[2])/* 0.76 이면 뒷사람 식판(0.34 m 앞)이 앞자리와 꼭 0.42 m 라 앞자리에 마저 못 들어감 */
        if(!nav.free(q[0],z,.285)||!nav.line(q[0],q[1],q[0],z,.269))break
        line.push([q[0],z,q[2],-1])
     }
     return {q,fifo:[],line}
   })
   // 놀이 자리(moments17)는 그려진 물건을 모르고 찍은 점이라 물건 속일 수 있음: 가장 가까운 빈 곳으로 0.7 m 까지 옮기고, 없으면 그 놀이를 뺌
   if(key==='15F')for(const q of p.rests||[]){
    if(q[3]<0)continue
    const si=Math.sin(q[2]),co=Math.cos(q[2])
    for(const side of [-.11,.11]){
     const x=q[0]+si*.51+co*side,z=q[1]+co*.51-si*side
     // 책상(counter)은 밑이 비어 무릎이 들어감 → 막힌 것으로 안 침. 전에는 책상 앞 의자 18개가 모두 빠져 사무실에 앉은 직원이 없었음
     if(nav.objects.some(o=>{if(o.type==='counter'||o.type==='chair'&&o.id===q[3]||Math.abs(o.x-x)>4||Math.abs(o.y-z)>4)return false;for(const k of [.5,1]){const X=q[0]+(x-q[0])*k-o.x,Y=q[1]+(z-q[1])*k-o.y,l=Math.abs(o.c*X-o.s*Y)-o.u,t=Math.abs(o.s*X+o.c*Y)-o.v;if(l<.075&&t<.075&&(l<=0||t<=0||l*l+t*t<.0056))return true}return false}))q.off6=1
    }
   }
   if(p.upper)for(const q of p.rests||[])if(q[3]>=0&&nav.nearest(q[0],q[1],1.25,q[3],.18)<0)q.off6=1
   if(p.upper?.choices){const ok=(x,y)=>nav.free(x,y,.285)&&nav.nearest(x,y,1.2)>=0;p.upper.choices=p.upper.choices.filter(c=>c.points.every(k=>{const q=k>=0&&p.look[k];if(!q)return !p.rests[-1-k]?.off6;if(nav.free(q[0],q[1],.262)&&nav.nearest(q[0],q[1],1.25)>=0)return true
     for(let r=.08;r<=.72;r+=.08)for(let j=0;j<24;j++){const x=q[0]+r*Math.sin(j*TAU/24),y=q[1]+r*Math.cos(j*TAU/24);if(ok(x,y)){q[0]=x;q[1]=y;return true}}
     q.off6=1;return false}))}
   f.visits=p.look.map((q,i)=>({q,room:q[4],only:q.off6?'X':p.only?.look?.[i]}));// 직원이 홀 대기 위치에 복귀했을 때 벤치에서 빠져나올 1보가 막히는 자리 제외.
   const homes=f.shops.flatMap(s=>[s.home,s.home2]).filter(Boolean)
   f.rests=(p.rests||[]).map((q,i)=>{
     const [x,y,yaw]=q
     return {q,only:q.off6?'X':p.only?.rests?.[i],blockedExit29:homes.some(h=>dsq(x+.58*Math.sin(yaw)-h[0],y+.58*Math.cos(yaw)-h[1])<.51**2)}
   })
   if(booked38){
    for(const v of f.rests)if(booked38.has(v.q[3]))v.reserved38=true
    for(const o of f.shops)o.slots=o.slots.filter(v=>!v.reserved38)
    f.open=f.open.filter(v=>!v.reserved38)
   }
   // 영상·샘을 보는 자리(미디어아트관 11·12층): 문 연 동안 늘 want 명이 앉거나 앉으러 오고, near 명이 서서 봄
   if(p.film){const seats=f.rests.filter(v=>p.linger?.includes(v.q[3])),stand=p.film.stand.map(i=>f.visits[i]).filter(Boolean);for(const v of [...seats,...stand])v.film=true;f.film={want:p.film.want,near:p.film.near,seats,stand}}
   f.outing=p.outing?.length?p.outing.map(i=>f.rests[i]):null;for(const v of f.outing||[])v.out8=true // 매장 밖 쉼터(8층 하늘 마당): 멀어도 일부러 걸어가 앉음
   f.rooms=[...new Set(f.visits.map(v=>v.room))].filter(r=>r!=null).map(room=>({room,n:f.visits.filter(v=>v.room===room).length,tills:f.shops.filter(o=>o.retail&&o.room===room)}))
   if(p.retail)for(const room of f.rooms){
     room.width=p.entrance[room.room]||1
     room.places=f.visits.filter(v=>v.room===room.room)
   }
   f.stalls=f.shops.filter(o=>o.retail&&!f.rooms.some(r=>r.room===o.room))
   if(p.upper?.performance){
     const o=p.upper.performance
     f.audience=o.audience.map(i=>f.rests[i]);for(const v of f.audience)v.hall=true
   }
   // 거닐 자리가 70곳뿐이라 손님 320명이면 가까운 자리는 늘 임자가 있어 건물 끝에서 끝으로 걸었음 → 넓은 통로에 3.2 m 넘게 떨어뜨려 손님 수의 반까지 더 놓음
   if(!p.more7&&(p.retail||p.upper||p.auto)&&!p.closed36&&!p.upper?.staffOnly&&key!=='B2'){
     const eats7=[...(p.seats||[]),...(p.upper?.performance?.audience||[]).map(i=>p.rests[i]).filter(Boolean)]
     p.more7=true;const base=p.walk.length,want=Math.min(170,Math.round(count*.5)),keep=[...f.shops.flatMap(s=>[...(s.queue||[]),s.pickup,s.home,s.home2].filter(Boolean)),...p.portals.flatMap(o=>[o.into,o.out].filter(Boolean)),...(p.gates||[]).map(g=>[g.x,g.z])]
     for(let k=0,i=7919%nav.N;k<nav.N&&p.walk.length<want;k++,i=(i+7919)%nav.N){const x=nav.X[i],y=nav.Y[i]
       if(nav.privy[i]||nav.sealed?.[i]||!nav.free(x,y,1.05)||nav.inWC38?.(x,y,.6)||p.walk.some(q=>dsq(q[0]-x,q[1]-y)<10.2)||keep.some(q=>dsq(q[0]-x,q[1]-y)<3.6)||eats7.some(q=>dsq(q[0]-x,q[1]-y)<9)||p.quiet6?.some(q=>x>q[0]-.4&&x<q[2]+.4&&y>q[1]-.4&&y<q[3]+.4))continue
       p.walk.push([x,y,((i*2654435761>>>0)%6283)/1000,-1])}
     f.walkMore=p.walk.length-base}
   f.moves=p.portals.filter(o=>o.type!=='elevator'||!lift?.accept||lift.accept(o.id)).map(o=>({...o,f}))
   // 늘 한자리에 서 있는 직원(계산대·상담·안내) 뒤로만 드나들 수 있는 구석: 손님이 들어가거나 거기서 시작하면 못 나옴(1층 상담 자리 뒤에서 10분 내내 갇힘)
   // → 직원 둘레 0.53 m 를 막고 드나드는 곳에서 걸어 닿는 칸만 씀
   {const fixed=[...p.counters.flatMap(o=>[o.staff,o.chef]),...p.desks.map(o=>o.staff),...(p.hosts||[]).map(o=>o.q)].filter(Boolean),wall=new Uint8Array(nav.N),far=new Uint8Array(nav.N).fill(1),q=[]
    for(const o of fixed){const j=nav.grid(o[0],o[1]);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const i=nav.ids[j+y*nx+x];if(i>=0&&dsq(nav.X[i]-o[0],nav.Y[i]-o[1])<.53*.53)wall[i]=1}}
    for(const o of p.portals)for(const z of [o.into,o.out]){const i=z?nav.nearest(z[0],z[1],1.25):-1;if(i>=0&&far[i]){far[i]=0;q.push(i)}}
    for(let h=0;h<q.length;h++)for(let e=q[h]*8,end=e+nav.deg[q[h]];e<end;e++){const v=nav.links[e];if(far[v]&&!wall[v]){far[v]=0;q.push(v)}}
    let n=0;for(let i=0;i<nav.N;i++)n+=far[i]
    if(q.length&&n<nav.N*.2){nav.sealed=far;const bad=z=>{const i=nav.nearest(z[0],z[1],1.25,z[3]??-1,z[3]>=0?.18:0);return i>=0&&far[i]===1};let k=0;for(const v of [...f.visits,...f.rests,...f.open,...p.walk])if(v.q?bad(v.q):bad(v)){v.only='X';k++}f.sealed6=[n,k]}
   }
   f.gates=(p.gates||[]).map(([x,z,a,w])=>({x,z,w,n:0}))
   register6(f)
 }
 // 새 손님: 옷·키·몸을 다시 고름(그림 쪽이 기억해 둔 것도 지움)
 // 몸(얼굴·머리)은 bodies(=['F','M',…])에서 고르고 키를 거기에 맞춤. 가까이 앉거나 이야기하는 둘은 되도록 다른 몸(same6)
 const looks=bodies||['F','F','M']
 function person(a,f=null,x=0,z=0){
  // 둘레 9 m 에 가장 드문 얼굴을 고름(가까울수록 무겁게). 같은 값이면 아무나
  const w=looks.map(()=>random()*.8);if(f)for(const b of active)if(b!==a&&b.f===f&&b.face6!=null){const d=Math.sqrt(dsq(b.x-x,b.y-z));if(d<9)w[b.face6]+=d<3?9:d<6?3:1-(d-6)/3}
  const k=w.indexOf(Math.min(...w));a.face6=k;const old=a.stature;a.stature=looks[k]==='M'?.965+.105*random():.895+.095*random();a.stride*=Math.pow(a.stature/old,-.42);a.speed=Math.min(1.32,a.speed*(.95+.1*random()));a.lane6=.04+.34*random()}
 const same6=(a,x,y,r,f)=>{let n=0;for(const b of active)if(b!==a&&b.f===f&&b.face6===a.face6&&b.face6!=null&&dsq(b.x-x,b.y-y)<r*r)n++;return n}
 function renew(a,f,p){if(a.identity36)return;if(A36?.keep?.(a,f,p))return;a.packed36=a.bagContents36=null;dress(a,a.role,'A',random);if(a.role==='guest')person(a,f,p[0],p[1]);a.carry6=null;if(carry&&a.role==='guest')a.carry6=carry(a,false);a.body6=a.wear6=a.stride6=a.hand6=null;a.k6=0}
 function spawn(a,f,p){
   S9?.drop(a)
   a.floor=f.key;a.f=f;f.total++;a.a=a.pa=a.ra=p[2];a.x=a.px=a.rx=p[0];a.y=a.py=a.ry=p[1]
   a.born=step;a.chair=p[3]??-1;a.exitChair=-1;a.foot=null;a.four=null;a.lock=null;a.pull4=null;a.motion4=null;a.actor4=null;a.goal=null;a.frozen=a.blocked=0;a.walk=0
   f.nav.insert(a);S9?.seat(a)
 }
 function make(f,role,q,s){
   let a=actor46({id:roster.length+1,todo:1,role,shop:s?.id,station:s,pose:10,blend:1,state:'idle',due:Infinity,side:1,target:null,goal:null,task:null,seatH:.451})
   dress(a,role,role==='chef'?'C':role==='server'?'B':'A',random);if(role==='guest'){person(a,f,q[0],q[1]);if(carry)a.carry6=carry(a,false)}
   if(role==='employee'){
     a.uniform38=['office','desk','brand','tech'][a.id%4]
     a.sex33=a.sex||STAFF_SEX[a.uniform38]
   }
   spawn(a,f,q)
   active.push(a);roster.push(a)
   return a
 }
 function go(a,to,p,pose=10){
   if(a.role==='server'&&to==='serverWalk'&&A36?.outOfQueue?.(a,p)){
    const u=a.f.p.walk.filter(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1.35&&!A36.outOfQueue(a,q)&&a.f.nav.free(q[0],q[1],.33))
    if(u.length&&!a.job&&!a.ticket)p=u[0]
   }
   if(!p)throw Error(to+' missing')
   if(!a.cart7&&a.f?.prefetch31)a.f.prefetch31(p)
   a.state=to;a.goal=p;a.due=Infinity;a.pose=pose;a.tray=pose===14;a.target=null;a.best=Infinity;a.via=null;a.field=null
   a.frozen=a.blocked=a.tryAt=0;a.depart=time;a.blend=1
   if(a.chair<0&&p[3]>=0&&!(S9&&!S9.off(a)&&S9.plan(a.f,p)))a.chair=p[3] // 의자 앞에 설 때까지는 그 의자도 막힌 물건(seats9.js)
 }
 function stop(a,k,pose=10,dt=null){
   if(pose===17)pose=10 // 일하는 자세(두 팔 앞으로)는 손에 든 것이 그려질 때만: 조리·서빙 물건은 주방 부품이 손을 따로 맡음(hold6). 빈손으로 두 팔 뻗고 서 있었음(광수 12/27)
   a.state=k;a.pose=pose;a.tray=pose===14;a.target=null;a.blend=1;a.goal=null;a.field=null;a.since=time
   a.due=dt===null?Infinity:time+dt
 }
 function timed(a,k,pose,staff){
   if(staff&&['pay','bag','pickup'].includes(k))A36?.freeHand?.(a)
   if(a.tour36&&k==='consult')A36?.notify?.(a.id,a.f.key,'visitor',A36.visitorMessage[a.locale36])
   let s=gTime(k,a.s||(k==='consult'?a.slot:null))
   if(a.role==='guest'&&a.f?.p.retail&&count>200&&/^(look|view|rest|chat)$/.test(k))s*=2.2 // 옷 매장 층: 한자리에서 더 오래 봐서 복도를 오가는 사람이 줄어듦
   stop(a,k,pose,s);a.record=k
   if(staff){
     inc(stats.offices,staff.shop+'/'+k)
     a.a=Math.atan2(staff.x-a.x,staff.y-a.y);staff.a=a.a+PI
     let mid=[(a.x+staff.x)*.5,(a.y+staff.y)*.5,1.105]
     if(k==='order')A36?.pointMenu?.(a,a.s)
     let hand=['pay','bag','pickup'].includes(k)
     const cup=k==='pickup'&&!!a.s?.takeout;a.cup6=staff.cup6=cup;if(carry&&(k==='bag'||cup)){a.new6=carry(a,'next');a.new6.H=a.stature;staff.new6=a.new6}
     if(k==='bag'&&a.new6){
       const it=globalThis.PROPS6_DATA?.items?.[a.new6.kind]
       const top=a.s?.top??staff.station?.top??.95
       mid[2]=Math.max(mid[2],top-(it?.min?.[1]??-.32)*a.stature+.014-.105)
     }
     stop(staff,'at_'+k,hand?(k==='pay'?20:12):15,s)
     if(hand){
      if(a.f?.key==='B1'&&a.s?.counter&&!a.s.lane&&k==='bag'){
        const [x,z,w,d,r]=a.s.counter
        const u=Math.min(.23,w*.24)*Math.sign((a.x-x)*Math.cos(r)-(a.y-z)*Math.sin(r)||1)
        mid=[x+u*Math.cos(r)+.09*Math.sin(r),z-u*Math.sin(r)+.09*Math.cos(r),Math.max(1.105,a.s.top+.22)]
      }
      staff.target=a.target=globalThis.Audit37?.exchange(a,staff,k,mid)||mid
      let x=staff.x-a.x,y=staff.y-a.y
      stats.offers++
      if(Math.cos(a.a-staff.a)<-.98&&(Math.sin(a.a)*x+Math.cos(a.a)*y)>.48&&Math.hypot(x,y)<1.76)stats.face++
     }
   }
   globalThis.Audit38B?.timed(a,k,time,s,staff)
 }
 function idleStaff(a){
  stop(a,a.role==='chef'?'cook':'ready',a.role==='chef'?17:10)
 }
 // 남·여가 정해진 자리(탈의실·화장실·수유실)는 그 사람만 고름. who6 = 지금 자리를 고르는 사람
 let who6=null
 const STAFF_SEX={office:'F',desk:'F',brand:'F',tech:'M'},sexOf=a=>a.kid6||a.familyBody29?null:
   a.sex33||a.sex||({guest_26:'F',guest_27:'M'})[a.work6]||(a.role==='guest'?looks[a.face6]:null)
 const lonely=(nav,p)=>{for(const a of active)if(a.f?.nav===nav&&(dsq(a.x-p[0],a.y-p[1])<36||a.goal&&dsq(a.goal[0]-p[0],a.goal[1]-p[1])<36))return false;return true}
 // 멈춰 서면 안 되는 자리: 에스컬레이터 타고 내리는 곳 2.5 m, 승강기·매장 문 앞 1.2 m
 const landing7=(f,x,y)=>{const L=f.land7??=[...(f.p.portals||[]).filter(o=>o.type==='escalator').flatMap(o=>[o.into,o.out]).filter(Boolean).map(p=>[p[0],p[1],6.25]),...(f.p.gates||[]).map(g=>[g.x,g.z,1.44])];for(const q of L)if(dsq(q[0]-x,q[1]-y)<q[2])return true;return false}
 // 그 자리 1.7 m 안에 서 있거나 그리로 가는 남이 넷이면 찬 곳
 // 사무실 바퀴 의자(긴 의자·쉼터 의자 말고)
 const deskSeats=f=>f.desk15??=f.rests.filter(v=>{const c=v.q[3]>=0&&D[f.key].chairs[v.q[3]];return c&&!c[8]&&c[4]>=.58&&c[4]<=.66&&!v.only&&!v.q.off6})
 // 의자 한 자리에 한 사람: 같은 의자를 다른 목록(쉬는 자리·장면·나들이)이 따로 예약해 둘이 앉던 것을 여기 하나로 막음(장부 25, 5·12층). 앉아 있거나, 그리로 가는 중이거나, 예약한 사람이 있으면 참
 function seatBusy(f,p,self=null){
   if(!f||!(p?.[3]>=0))return false
   for(const b of active){if(b===self||b.f!==f)continue
     const g=b.goal,q=b.slot&&(b.slot.q||b.slot.seat)
     if(b.chair===p[3]&&!(b.exitChair>=0&&!b.seat9)||g?.[3]===p[3]||q?.[3]===p[3])return true
     if(b.chair>=0&&(b.x-p[0])**2+(b.y-p[1])**2<.2025||g?.[3]>=0&&(g[0]-p[0])**2+(g[1]-p[1])**2<.2025)return true
   }
   return false
 }
 const full7=(f,x,y,a)=>{let n=0;for(const b of active)if(b!==a&&b.f===f&&!(b.chair>=0)&&!(a?.party29&&b.party29===a.party29)&&(b.goal?dsq(b.goal[0]-x,b.goal[1]-y):dsq(b.x-x,b.y-y))<2.9&&++n>3)return true;return false}
 // 붐빔 표(5 m 칸, 5초쯤 뒤따름): 갈 곳을 고를 때 거기까지의 길목이 붐비면 덜 고름
 function heat7(f){const H=f.heat7||(f.heat7=new Float32Array(20*22));for(let i=0;i<H.length;i++)H[i]*=.8;for(const a of active)if(a.f===f&&!(a.chair>=0)){const i=((a.x-256)/5|0)+20*((a.y+66)/5|0);if(H[i]!==undefined)H[i]+=.2}}
 const jam7=(f,x,y,u,v)=>{const H=f?.heat7;if(!H)return 0;const d=Math.hypot(u-x,v-y),n=Math.max(1,Math.ceil(d/5));let s=0;for(let i=1;i<=n;i++){const h=H[((x+(u-x)*i/n-256)/5|0)+20*((y+(v-y)*i/n+66)/5|0)]||0;s+=Math.max(0,h-3)}return s}
 // full7 과 같은 답. 자리 수백 곳을 이어 물을 때는 사람들이 가는 곳을 한 번만 모아 둠(자리마다 전원을 다시 훑지 않게)
 const spots7=(f,a)=>{const L=[];for(const b of active)if(b!==a&&b.f===f&&!(b.chair>=0)&&!(a?.party29&&b.party29===a.party29))b.goal?L.push(b.goal[0],b.goal[1]):L.push(b.x,b.y);return L}
 const thick7=(L,x,y)=>{let n=0;for(let i=0;i<L.length;i+=2){const u=L[i]-x,v=L[i+1]-y;if(u*u+v*v<2.9&&++n>3)return true}return false}
 function freeSlot(arr,nav,x,y,range=0,filter=null){
   if(!arr.length)return null
   let at7=null
   let start=Math.floor(random()*arr.length),best=null,score=1e9
   for(let i=0;i<arr.length;i++){
     let v=arr[(start+i)%arr.length],p=v.q||v.seat||v
     if(v.reserved38||v.courtBusy38||v.owner||nav.shut37?.(p[0],p[1])||v.only&&(!who6||v.only!==sexOf(who6))||filter&&!filter(v)||nav.part&&!nav.same(x,y,p)||nav.near(p[0],p[1],null,range?.74:.56)||(p[3]>=0?!nav.kneeRoom(p,null)||nav.legs(p[0],p[1],null,.25):nav.legs(p[0],p[1],null))||!(p[3]>=0)&&nav.f7&&(landing7(nav.f7,p[0],p[1])||range&&thick7(at7||=spots7(nav.f7,who6),p[0],p[1]))||p[3]>=0&&seatBusy(frames[nav.key],p,who6))continue
     if(!range){if(!v.blockedExit29&&!nav.inWC38(p[0],p[1]))return v;continue}
     // 대기 위치와 겹치는 벤치만 건너뛴다. 다른 자리의 추첨 순서는 유지한다.
     let s=dsq(p[0]-x,p[1]-y)+random()*range
     if(range&&s-420<score&&nav.count7>100)s+=120*jam7(nav.f7,x,y,p[0],p[1])/* 14 → 120, 칸(5 m)에 4명 → 3명부터: 5층 기둥 앞 통로에 6명 넘게 붙는 사람 9.9 → 5.2 % (12/29) */
     if(s-420<score&&lonely(nav,p))s-=420 // 둘레 6 m 에 아무도 없고 가는 사람도 없는 자리는 20 m 밖에서도 찾아감(남쪽 휴게실·마당이 늘 비던 것)
     if(!v.blockedExit29&&s<score){best=v;score=s}
   }
   return best
 }
 // 에스컬레이터는 여럿이 줄지어 타므로 임자 대신 가는 사람 수(load)만 셈
 function book(a,v){a.slot=v;if(v.type==='escalator')v.load=(v.load||0)+1;else if(v.type==='elevator'&&a.home36!=null&&A36?.leave(a.f)){v.load=(v.load||0)+1;a.car36=true}else v.owner=a}
 function release(a){const v=a.slot;if(v){
   // 체험 자리 예약을 풀면 그 자리의 동작과 동행 약속도 함께 끝낸다.
   if(flow42&&a.scenePlan){a.scenePlan=null;a.follows=false}
   a.line9=0;if(v.type==='escalator')v.load--;else if(a.car36){v.load--;a.car36=false}else v.owner=null;a.slot=null}}
 function leaveChair(a){
   a.sat6=null;if(a.chair>=0){a.exitChair=a.chair}
 }
 function walk(a){
   who6=a
   const to36=A36?.inspection?.(a,time)
   if(to36&&a.f.nav.privyAt(to36[0],to36[1])!=='S')return go(a,'stroll',to36) // 상영 중인 스크린 앞·의자 줄 사이로는 점검하러 안 들어감
   if(a.wheel36&&a.f.p.wheels&&random()<.35){const w=freeSlot(a.f.p.wheels,a.f.nav,a.x,a.y);if(w){book(a,w);go(a,'stroll',w,10);return}} // 보는 자리로 그려 둔 휠체어 칸(12층 샘 둘레)
   let v=freeSlot(a.f.p.walk,a.f.nav,a.x,a.y,115, q=>dsq(q[0]-a.x,q[1]-a.y)>10&&(!a.wheel36||a.f.nav.free(q[0],q[1],.51)))
   if(a.wheel36&&globalThis.Audit37)v=globalThis.Audit37.wideWalk(a,v)
   if(!v){stop(a,'rest',10,.75+random());return}
   book(a,v);go(a,'stroll',v,a.hasBag?21:10)
 }
 // 물건 하나를 골라 그 앞으로 감. 서는 자리가 남과 겹치거나 길이 안 닿으면 안 고름
 function reachFor(a,room){
   const nav=a.f.nav,name=room==null?null:a.f.p.roomNames?.[room]??null,busy=a.carry6?.some(q=>q.how==='hand') // 짐이 있으면 한 손에 쥘 만한 것만
   if(room!=null&&name==null)return false
   const s=touch.pick(a.x,a.y,{range:14,room:name,rnd:random,doors:!!X?.door,ok:s=>!nav.privyAt(s.x,s.z)&&!nav.sealed?.[nav.ids[nav.grid(s.x,s.z)]]&&(s.door<0||X.door.fits(a,s))&&(!can||!s.lift||can(s))&&(!X||X.fits(a,s))&&!(busy&&s.lift&&gripOf(s.size,1,s.up).two)&&dsq(s.x-a.x,s.z-a.y)>.8&&nav.free(s.x,s.z,.27)&&!nav.near(s.x,s.z,a,.74)&&!landing7(a.f,s.x,s.z)&&!full7(a.f,s.x,s.z,a)&&nav.nearest(s.x,s.z,1.25)>=0&&!a.f.visits.some(v=>v.owner&&dsq(v.q[0]-s.x,v.q[1]-s.z)<.4)&&!same6(a,s.x,s.z,2.6,a.f)})
   if(!s||!touch.reserve(s,a.id))return false
   a.touch7=s;a.act7=null;go(a,'browse',s.door<0?[s.x,s.z,s.a,-1]:X.door.go(a,s));return true
 }
 function untouch(a){if(!a.touch7)return;if(a.act7)touch.cancel(a.id);touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}
 // 다 와서 몸이 매대를 향하면 손을 뻗기 시작. 팔이 안 닿으면 그냥 보기
 function touchTick(a){
   if(a.act7){if(time>=a.act7.T.end)a.due=time;return}
   const s=a.touch7,wait=time-a.since
   if(wait<.4||wait<2&&(Math.abs(arc(a.ra-s.a))>.06||a.walk>.02||dsq(a.rx-a.x,a.ry-a.y)>.0004))return
   if(s.door>=0&&X.door.wait(a,s))return // 유리문이 열릴 때까지
   // 옷은 대보고, 맨 아래 칸은 쪼그려 봄
   if(play&&!(s.door>=0)&&(s.kind==='옷'&&(!a.f.p.retail||!s.lift||random()<.2)||s.level===0&&random()<.6)&&roomy(a)&&act(a,s.kind==='옷'?'showClothes':'lowShelf',''))return
   const bags=a.carry6?.filter(q=>q.how==='hand')||[],right=bags.some(q=>q.side<0),full=a.carry6?.some(q=>q.side<0&&q.how!=='back')&&a.carry6.some(q=>q.side>0&&q.how!=='back'&&q.how!=='shoulder')
   const q=full?null:touch.begin(s,a.id,clock,{x:a.rx,z:a.ry,a:a.ra,H:a.stature,W:a.build,rnd:random,bag:right,one:bags.length>0,look:(1.8+2.6*random())*(a.f.p.retail&&count>200?1.9:1),...X?.pick(a,s),end:a.f.p.retail?'back':can&&!can(s)?'feel':X?.want(a,s)||(right&&random()<.45?'bag':'back')})
   if(!q){touch.release(s,a.id);a.touch7=null;a.due=time+gTime('look');return}
   a.act7=q;a.due=time+60;inc(stats.events,'만짐 '+q.end)
 }
 function look(a,room=null){
  if(touch&&random()<.85&&reachFor(a,room))return true
  let v=freeSlot(a.f.visits,a.f.nav,a.x,a.y,room==null?100:26,q=>(room==null||q.room===room)&&dsq(q.q[0]-a.x,q.q[1]-a.y)>1.7)
  if(!v)return false
  book(a,v);go(a,'browse',v.q);return true
 }
 function consult(a){
   let v=freeSlot(a.f.desks,a.f.nav,a.x,a.y,260)
   if(!v)return false
   book(a,v);go(a,'fitting',v.seat);return true
 }
 function chat(a){
   let f=a.f
   let s=f.pairs.find(t=>t.list.length===1&&t.list[0]!==a&&(!f.nav.part||f.nav.same(a.x,a.y,t.pair[1]))&&t.list[0].face6!==a.face6&&dsq(t.pair[1][0]-a.x,t.pair[1][1]-a.y)<310)
   if(!s)s=f.pairs.find(t=>!t.list.length&&(!f.nav.part||f.nav.same(a.x,a.y,t.pair[0]))&&dsq(t.pair[0][0]-a.x,t.pair[0][1]-a.y)<260)
   if(!s)return false
   a.pair=s;go(a,'meet',s.pair[s.list.length]);s.list.push(a)
   if(f.p.auto&&s.list.length===1){// 가까이서 거니는 사람을 불러 둘이 이야기
     const b=active.find(b=>b.f===f&&b!==a&&b.role==='guest'&&(b.state==='stroll'||b.state==='view')&&(!f.nav.part||f.nav.same(b.x,b.y,s.pair[1]))&&!(b.cart7||b.park7||b.basket7||b.hand7)&&b.face6!==a.face6&&!b.pair&&dsq(b.x-s.pair[1][0],b.y-s.pair[1][1])<200)
     if(b){release(b);b.record=null;b.pair=s;go(b,'meet',s.pair[1]);s.list.push(b)}
   }
   return true
 }
 // ── 가끔 하는 동작(play = PLAY6): 사진 찍기·손 흔들기·옷 대보기·신발·아래 칸 보기·시식·인사·안내·쇼핑백 건네기.
 // 둘레 9 m 안에 이미 둘이 하고 있으면 안 함 → 한 화면에 두세 명
 function roomy(a){let n=0;for(const b of a.f.acts){if(b.f!==a.f||b.state!=='act'){a.f.acts.delete(b);continue}if(dsq(b.x-a.x,b.y-a.y)<81)n++}return n<2}
 function act(who,name,after,face=null){
   if(!play)return false
   const L=Array.isArray(who)?who:[who];let T
   if(L.some(a=>a.hands7||a.cart7||a.park7||a.basket7||a.hand7||a.sale7))return false // 카트·장바구니·계산대 손을 쓰는 중
   if(name==='showClothes'&&L.some(a=>a.chair>=0||a.sit4>.04||a.carry6?.some(q=>['cup','hand','phone','umbrella'].includes(q.how))))return false
   try{T=play.start(who,name,clock+.45)}catch(e){return false}
   for(const a of L){stop(a,'act',10,T+.5);a.after6=after;if(face!=null&&L.length===1)a.a=face;a.f.acts.add(a)}
   inc(stats.events,'동작 '+name);return true
 }
 function gesture(a){// 거닐다 멈춘 손님
   if(!play||a.f.b&&random()<.5||random()>.24||!roomy(a))return false
   if(random()<.55)return act(a,'camera','')
   const b=active.find(b=>b!==a&&b.f===a.f&&b.role==='guest'&&(A36?.waveNear?A36.waveNear(a,b):dsq(b.x-a.x,b.y-a.y)>9&&dsq(b.x-a.x,b.y-a.y)<100));if(!b)return false
   return act(a,'wave','',Math.atan2(b.x-a.x,b.y-a.y))
 }
 // 매장에 나와 서 있는 직원: 지나는 손님에게 인사 · 시식 권하기 · 길 안내 · 쇼핑백 건네기
 function hostTick(a){
   const h=a.station,f=a.f
   if(dsq(a.x-h.q[0],a.y-h.q[1])>.01)return go(a,'home',h.q)
   if(h.guest){if(h.guest.state!=='hostTo'||h.guest.host6!==h)h.guest=null;else return stop(a,'ready',10,1)}
   a.a=h.q[2]
   if(h.duty36==='고객센터'&&globalThis.Wallet38?.reserve(h,time,active,go,stop,release))return
   if(play&&h.kind!=='serve'&&roomy(a)){
     const near=active.filter(b=>b.f===f&&b.role==='guest'&&!b.s&&!b.pair&&!b.cart7&&!b.wheel36&&b.state==='stroll'&&dsq(b.x-a.x,b.y-a.y)<64)
     if(near.length&&random()<.75){const b=near[~~(random()*near.length)];if(!(b.hostMiss9>time)&&!f.nav.near(h.to[0],h.to[1],b,.6)){release(b);b.record=null;b.host6=h;h.guest=b;h.does=h.kind==='taste'&&random()<.75?'taste':'guide';go(b,'hostTo',h.to);return stop(a,'ready',10,1.5)}}
     if(active.some(b=>b.f===f&&b.role==='guest'&&b.goal&&dsq(b.x-a.x,b.y-a.y)<6.5))if(random()<.35&&act(a,'bow',''))return
   }
   stop(a,'ready',10,4+6*random())
 }
 function meetHost(b){// 손님이 직원 앞에 섬
   const h=b.host6,a=h.agent;h.guest=null
   if(a.state!=='ready'||dsq(a.x-h.q[0],a.y-h.q[1])>.01){b.host6=null;return stop(b,'view',10,1)}
   if(globalThis.Wallet38?.meet(h,b,time,stop))return
   if(h.does==='guide'){if(act(a,'guide',''))return stop(b,'view',10,6.2)}
   else if(act([a,b],h.does,h.does))return
   if(h.does==='giveBag')bagged(b);b.host6=null;stop(b,'view',10,1)
 }
 function bagged(a){a.hasBag=true;if(carry)a.carry6=carry(a,true);if(a.identity36)globalThis.Identity36?.current?.receipt(a,a.s)}
 // ── 앉아서 주문하는 식당(자료의 table): 빈자리에 앉음 → 직원이 주방에서 받아 식탁에 놓아 줌 → 먹고 → 계산대에서 계산
 function dine(a){
   let s=null,best=1e9
   for(const o of a.f.shops)if(o.table&&(!A36||A36.order(a.f,o))){const n=o.slots.reduce((n,v)=>n+ +!!v.owner,0);if(n>=o.slots.length*.92)continue
     const k=Math.hypot(o.pickup[0]-a.x,o.pickup[1]-a.y)*.5+30*n/o.slots.length+26*random();if(k<best){best=k;s=o}}
   if(!s)return false
   const v=seatIn(a,s.slots);if(!v)return false
   book(a,v);a.s=s;a.chain=1;go(a,'toTable',v.q);return true
 }
 // 두 점 사이에 벽이 있나(유리벽 너머 복도에 서지 않게)
 function walled(f,x,z,X,Z){
   const L=f.walls||(f.walls=f.nav.objects.filter(o=>o.type==='wall'||o.type==='door'||o.type==='core'))
   for(const o of L){if(Math.abs(o.x-x)>o.u+2.5||Math.abs(o.y-z)>o.u+2.5)continue
     for(let t=0;t<=1;t+=.06){const a=x+(X-x)*t-o.x,b=z+(Z-z)*t-o.y;if(Math.abs(o.c*a-o.s*b)<o.u+.02&&Math.abs(o.s*a+o.c*b)<o.v+.07)return true}}
   return false
 }
 function beside(f,seat,a){// 앉은 손님 옆에 직원이 설 자리
   const n=f.nav,U=.125;let best=null,err=9
   for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){const k=n.ids[n.grid(seat[0]+i*U,seat[1]+j*U)];if(!(k>=0))continue
     const x=n.X[k],z=n.Y[k],d=Math.hypot(x-seat[0],z-seat[1]),cost38=d+(globalThis.Audit38B?.seatCost?.(seat,x,z)||0);if(d<.58||d>1.7||cost38>=err||globalThis.Audit37?.clearQueue(f,x,z)===false||walled(f,seat[0],seat[1],x,z)||!n.free(x,z,.27)||n.near(x,z,a,.56))continue
     err=cost38;best=[x,z,Math.atan2(seat[0]+.387*Math.sin(seat[2])-x,seat[1]+.387*Math.cos(seat[2])-z),-1]}
   return best
 }
 function waiterTick(a){// 할 일이 있으면 참
   const s=a.station,f=a.f;let t=a.ticket
   if(t&&(t.a.state!=='menu'||t.a.s!==s))t=a.ticket=null
   if(t&&a.state==='serve'){
     globalThis.Audit37?.serve(a,time)
     for(const o of [t,...t.more])if(o.a.state==='menu'&&o.a.s===s){timed(o.a,'eat',18);linger9(o.a);o.a.chain=63}
     a.ticket=null;return waiterTick(a)
   }
   if(t&&a.state!=='fetch'){// 주방에서 받았거나 길이 막혀 다시: 식탁 옆으로
     const q=beside(f,t.a.slot.q,a);if(!q){stop(a,'idle',14,.8);return true}
     go(a,'bring',q,14);return true
   }
   if(!t){t=s.tickets.find(t=>time>=t.at);if(!t)return false
     s.tickets.splice(s.tickets.indexOf(t),1);t.more=globalThis.Audit38B?[]:s.tickets.filter(o=>time>=o.at-3&&dsq(o.a.x-t.a.x,o.a.y-t.a.y)<3.6).slice(0,1)
     for(const o of t.more)s.tickets.splice(s.tickets.indexOf(o),1);a.ticket=t}
   go(a,'fetch',s.pass6||s.pickup);return true
 }
 function settleUp(a){// 다 먹음: 계산 줄에 자리가 날 때까지 앉아 있다가 일어남
   const s=a.s;if(s.fifo.length+s.approach>=s.queue.length)return stop(a,'billWait',11,2+2*random())
   if(random()<.7)requestService(a,'clean')
   leaveChair(a);release(a);queue(a,s)
 }
 function queue(a,force,list=a.f.shops){
   if(P.schedule==='day'&&((P.open+time*minute)%1440<P.open||(P.open+time*minute)%1440>=P.last))return false
   let s=force,best=1e6
   if(!s)for(let o of list){
     if(A36&&(!A36.order(a.f,o)&&!globalThis.Home38?.finalSale(a,o)||a.f.key==='1F'&&!o.food&&o.sequence[0]==='pay'&&!a.hand7)||o.shut||(X?X.full(o,a):o.fifo.length+o.approach>=o.queue.length))continue
     let p=o.queue[Math.min(o.fifo.length,o.queue.length-1)],q=Math.hypot(p[0]-a.x,p[1]-a.y)+(o.fifo.length+o.approach)*3.2+random()*14
     if(q<best){s=o;best=q}
   }
   if(!s)return false
   a.s=s;a.phaseJob=0;if(s.food&&!s.table)a.hasBag=false;a.chain=1
   s.approach++;go(a,'approach',X?.place(s,-1,a)||s.queue.at(-1))
   return true
 }
 function nextInLine(s){
   for(let i=0;i<s.fifo.length;i++){
    let a=s.fifo[i];if(a===s.order)continue
    let v=X?.place(s,i,a)||s.queue[i]
    if(a.goal===v||dsq(v[0]-a.x,v[1]-a.y)<1e-9&&a.state==='line')continue
    go(a,'queue',v)
   }
 }
 function lineTick(s){
   let a=s.fifo[0]
   if(A36&&!s.order&&a?.state==='line'&&s.food&&!s.table&&!A36.order(s.f,s)){
     s.fifo.shift();a.s=null;a.chain=0;nextInLine(s);decide(a,'cutoff');return
   }
   if(!s.order&&a?.state==='line'&&globalThis.Audit37?.ready(a,s,s.sequence[0])!==false&&!X?.sale(s,a)&&(!s.food||s.table||s.wait.some(p=>!p.owner))){
     s.order=a
     let k=s.sequence[0]
     timed(a,k,k==='pay'?13:15,s.cash)
   }
   if(!s.pass&&s.ready.length){
     let a=s.pass=s.ready.shift()
     release(a);go(a,'collect',s.pickup)
   }
 }
 function checkOut(a){
   let s=a.s
   s.order=null;s.fifo.shift();nextInLine(s)
   if(s.table){stats.sales++;stats.done++;stats.customers.add(a.id);a.s=null;a.chain=0;return decide(a,'meal')}
   if(!s.food){
    A36?.loan?.(a,s)
    const h=a.give6;a.give6=null;const got=a.state==='bag'||!!h;a.hasBag=got||a.hasBag&&!!carry;if(h&&carry){a.new6=carry(a,'next');a.new6.H=a.stature;h.agent.new6=a.new6}
    if(got){stats.sales++;if(!h)bagged(a);if(a.o35)outfit35.paid(a)}
    a.s=null;a.chain=0
    if(h){a.hasBag=false;a.host6=h;h.guest=a;h.does='giveBag';return go(a,'hostTo',h.to)}
    return decide(a,'sold')
   }
   a.chain|=4
   let q=s.wait.find(p=>!p.owner)
   if(!q)throw Error('reserved pager lost')
   book(a,q);go(a,'findBell',q)
 }
 // 자리 열 곳을 골라 보고, 둘레 6 m 에 같은 몸이 가장 적은 곳에 앉음
 function seatIn(a,list,ok=null){
  let v=null,few=99;for(let i=0;i<10&&few;i++){const o=freeSlot(list,a.f.nav,a.x,a.y,380,ok);if(!o)break;const n=same6(a,o.q[0],o.q[1],3,a.f)*3+same6(a,o.q[0],o.q[1],6,a.f);if(n<few){few=n;v=o}}
  return v
 }
 function findSeat(a){
  const o=a.eatery6,own=!!o?.slots.length,skip=a.avoidSeat29
  const v=seatIn(a,own?o.slots:a.f.open,slot=>slot!==skip&&(own||!slot.shop))
  a.avoidSeat29=null
  // 좌석이 적은 전시층 카페는 만석이면 포장해 간다. 다음 손님에게 픽업 면을 내준다.
  // 다른 층도 20초 넘게 자리가 안 나면 포장(쟁반을 든 채 받는 곳에 43초 넘게 서 있었음, 7층 314,24)
  a.seatTry9=v?0:(a.seatTry9||0)+1
  if(!v&&(a.f.p.upper||a.seatTry9>14)&&!o?.table){
    a.seatTry9=0;a.chain=0;a.eatery6=null;inc(stats.events,'takeout')
    if(carry&&!a.identity36)a.carry6=carry(a,false)
    return walk(a)
  }
  if(!v){stop(a,'seatWait',14,1);return}
  book(a,v);go(a,'toSeat',v.q,14)
 }
 function rackLine(o){
  o.fifo.forEach((a,i)=>{
    if(a.state==='giveBack')return
    let q=o.line[i]
    if(a.goal===q||i>0&&a.state==='rackWait'&&dsq(a.x-q[0],a.y-q[1])<1e-8)return
    go(a,'return',q,14)
  })
 }
 function returnTray(a){
   let inSeat=a.chair>=0&&a.exitChair<0
   stop(a,'returnWait',inSeat?11:14)
   a.rackAt36=time;a.bump9=0;a.f.dirty.push(a)
 }
 function dispatch(f){
  // Wait at the reserved seat until an actual tray-return position is free.
  // FIFO prevents one customer losing out on repeated random retries.
  // 식판을 들고 서 있는 사람 먼저, 그다음 앉아 기다리는 사람을 먼저 다 먹은 차례로(전에는 돌아가며 아무나 집혀 선 사람이 50초 넘게 기다림)
  if(f.dirty.length>1)f.dirty.sort((a,b)=>(a.chair>=0)-(b.chair>=0)||(a.rackAt36||0)-(b.rackAt36||0))
  let budget37=f.dirty.length
  while(f.dirty.length&&budget37-->0){
   let a=f.dirty[0],best=1e6,rack=null
   // 식판을 든 채 반납대 코앞에 선 사람이 줄에 없으면 줄 전체가 그 사람에 막힘(지하 1층: 반납대 바로 앞에 183초) → 가까이 선 사람은 바로 그 줄에, 거리 차례로. 줄이 찼으면 가장 멀리서 오는 사람이 양보
   if(a.chair<0){
    let o=null,d0=2.6;for(const r of f.returns){const d=Math.hypot(r.q[0]-a.x,r.q[1]-a.y);if(d<d0){d0=d;o=r}}
    if(o){
     const far=v=>Math.hypot(v.x-o.q[0],v.y-o.q[1])
     if(o.fifo.length>=o.line.length){let w=null;for(const v of o.fifo)if(v.state==='return'&&!v.bump9/* 한 번 양보한 사람은 다시 안 밀림(식판 든 채 50초씩 서 있었음) */&&far(v)>d0+1&&(!w||far(v)>far(w)))w=v
      if(w){o.fifo.splice(o.fifo.indexOf(w),1);w.rack=null;stop(w,'returnWait',14);w.bump9=1;f.dirty.push(w)}}
     if(o.fifo.length<o.line.length){f.dirty.splice(f.dirty.indexOf(a),1);let k=o.fifo.length;while(k>0&&o.fifo[k-1].state==='return'&&far(o.fifo[k-1])>d0)k--
      a.rack=o;o.fifo.splice(k,0,a);rackLine(o);continue}
    }
   }
   for(let o of f.returns){
    if(o.fifo.length>=o.line.length)continue
    let q=o.line[o.fifo.length]
    if(A36&&globalThis.Audit37?.blocked(a,o,q,time))continue
    let score=Math.hypot(q[0]-a.x,q[1]-a.y)+2.8*o.fifo.length+(o===a.skipRack36&&a.skipUntil36>time?1000:0)
    if(globalThis.People40&&f.key==='B1')score+=People40.rackCost(f,a,o,q,time)
    if(score<best){best=score;rack=o}
   }
   if(!rack){f.dirty.push(f.dirty.shift());continue}
   f.dirty.shift()
   if(a.slot){
    if(random()<.8)requestService(a,'clean')
    leaveChair(a);release(a)
   }
   a.rack=rack;rack.fifo.push(a);rackLine(rack)
  }
 }
 function requestService(a,kind){
   let f=a.f,seat=a.slot.q
   let node=f.route.anchor(seat),q=[f.nav.X[node],f.nav.Y[node],0,-1]
   if(kind==='clean'&&globalThis.Audit38B&&f.key!=='B1'){
     const X=seat[0]+.37*Math.sin(seat[2]),Z=seat[1]+.37*Math.cos(seat[2])
     let best=Infinity
     for(let i=0;i<f.nav.N;i++){
       const x=f.nav.X[i],z=f.nav.Y[i]
       if(Math.abs(x-X)>1.05||Math.abs(z-Z)>1.05)continue
       const cost=Math.abs(Math.hypot(x-X,z-Z)-.555)
       if(cost<best&&Math.hypot(x-seat[0],z-seat[1])>=.56&&f.nav.free(x,z,.29)&&!f.nav.near(x,z,a,.5)){q=[x,z,0,-1];best=cost}
     }
   }
   if(sq(q,seat)<.55**2)return
   q[2]=Math.atan2(seat[0]-q[0],seat[1]-q[1])
   if(f.jobs.length<24)f.jobs.push({q,seat,kind,for:a.id,deadline:time+(kind==='clean'?66:32)})
 }
 // A waiter returning to a station beside an aisle must not keep a
 // departing guest boxed in. Keep the order and the station unchanged.
 const flags42=new URLSearchParams(globalThis.location?.search||'')
 const flow42=globalThis.People40?.on42??(flags42.get('people40')!=='0'&&flags42.get('people42')!=='0')
 function yieldStation42(a,home){
   const f=a.f,n=f.nav,[x,z]=home,i=n.bin(x,z)
   let b=a.waitingFor42
   if(!b||b.f!==f||!b.goal||dsq(b.x-x,b.y-z)>1.35**2){
     a.waitingFor42=null
     if(dsq(a.x-x,a.y-z)>.15)return false
     b=null
     for(let v=i-90;v<=i+90;v+=90)for(let j=v-1;j<=v+1;j++)for(const o of n.bins[j]||[]){
       if(o.role==='guest'&&o.goal&&!o.ghost&&o.f===f&&dsq(o.x-x,o.y-z)<.82**2&&
           time-o.depart>2&&!(o.wait9||o.owned38||o.wc33||o.ride6))b=o
     }
     if(!b)return false
     a.waitingFor42=b
   }
   if(dsq(a.x-x,a.y-z)>.35&&dsq(a.x-b.x,a.y-b.y)>1.1**2){
     stop(a,'idle',17,1+random()*2);return true
   }
   const heading=Math.atan2(x-b.x,z-b.y)
   let best,score=0
   for(const offset of [0,.48,-.48,.95,-.95,1.41,-1.41])for(const r of [.86,1.16]){
     const w=heading+offset,X=x+r*Math.sin(w),Z=z+r*Math.cos(w)
     if(dsq(X-b.x,Z-b.y)<1.1**2||n.near(X,Z,a,.66)||!n.free(X,Z,.33)||!n.line(a.x,a.y,X,Z,.27)||
        n.privyAt(X,Z)||n.inWC38?.(X,Z,.28)||n.nearest(X,Z,.54)<0||f.gates.some(q=>dsq(q.x-X,q.z-Z)<1.21)||
        a.station.queue?.some(q=>dsq(q[0]-X,q[1]-Z)<.49)||globalThis.Audit37?.clearQueue(f,X,Z)===false)continue
     const value=2+Math.cos(offset)-r*.31+(n.free(X,Z,.48)?.35:0)
     if(value>score){score=value;best=[X,Z,home[2],-1]}
   }
   if(!best)return false
   go(a,'home',best);return true
 }
 function serverTick(a){
   let f=a.f,s=a.station
   if(s.patrol){
     // 계산 중인 직원은 자리를 지키고, 안내 직원은 자기 매장의 진열대와 계산대 옆을 오간다.
     release(a)
     const room=f.rooms.find(r=>r.room===s.room)
     const place=room&&freeSlot(room.places,f.nav,a.x,a.y,70,v=>dsq(v.q[0]-a.x,v.q[1]-a.y)>1.25)
     if(!a.returning&&place){book(a,place);a.returning=true;go(a,'inspect',place.q);return}
     a.returning=false
     if(!f.nav.near(s.home[0],s.home[1],a,.61)&&dsq(a.x-s.home[0],a.y-s.home[1])>.2)go(a,'home',s.home)
     else stop(a,'idle',10,1+random()*2)
     return
   }
   if(s.table&&waiterTick(a))return
   while(f.jobs.length){
     let j=f.jobs.shift()
     if(time>j.deadline||j.kind==='serve'&&roster[j.for-1].state!=='eat')continue
     if(f.nav.near(j.q[0],j.q[1],a,.55)||globalThis.Audit37?.clearQueue(f,j.q[0],j.q[1])===false)continue
     a.job=j;go(a,'serverWalk',j.q,j.kind==='serve'?14:10);return
   }
   const home=a.home7||s.home
   if(flow42&&s.table&&yieldStation42(a,home))return
   if(dsq(a.x-home[0],a.y-home[1])>.1)go(a,'home',home)
   else stop(a,'idle',17,1+random()*2)
 }
 // 문 닫는 때(광수 12/27 "일정 시간이 되면 사람들이 나가는 거, 귀가하는 것까지 다"): 둘러보던 손님부터 한 사람씩 하던 일을 놓고 내려가는 에스컬레이터·승강기로. 계산·식사 중이면 끝내고 나감
 const HOME36=new Set(['browse','stroll','look','view','rest','toBench','sit','chat','meet'])
 function goHome(f){
  if(globalThis.Home38?.opening(f)||!A36?.leave(f)){f.home36=0;return}
  f.home36||=time
  for(const g of f.party29?.groups||[])if(!g.home36&&time-f.home36>(g.id*7)%(f.p.home38?27:42)&&!g.list.some(a=>a.wc33||a.kid6)){// 일행은 흩어지지 않고 같은 문으로
   g.home36=time;const list=f.party29.free(g);let port=null
   for(const a of list){a.goal=null;a.slot=null;stop(a,'stroll',10,.01);a.home36=time;a.chair=a.exitChair=-1;if(transfer(a,null,port))port=a.slot?.type==='escalator'?a.slot:null}
  }
  for(const a of active){
   if(a.f!==f||a.role!=='guest'||a.party29||a.wc33||a.ride6||a.kid6||a.fam6)continue
   a.home36??=a.wheel36?time:time+(a.id*2654435761>>>0)%4096/4096*(f.p.home38?18:48)
   if(time<a.home36||!HOME36.has(a.state)||a.hand7||a.cart7||a.basket7||a.pair||a.hands7||a.host6||a.s)continue
   a.home36=time+3
   if(a.state==='sit'||a.state==='rest'&&a.chair>=0){leaveChair(a)}
   if(a.play6&&a.play6.T<20)continue
   release(a);a.trip=null;a.scenePlan=null;a.follows=false;a.showEnd=0;if(!transfer(a,null)&&a.goal==null)walk(a)
  }
 }
 // 승강기 앞에 여럿이 서서 기다림: 문 앞 자리 둘레의 빈 곳
 function standBy(a,v){
  const [x,z]=v.out,n=a.f.nav,k=v.load-1;if(!k)return v.out
  for(let r=.8;r<3.4;r+=.42)for(let i=0;i<12;i++){const t=(i+k*5)*PI/6,u=x+Math.sin(t)*r,w=z+Math.cos(t)*r;if(n.free(u,w,.3)&&n.ids[n.grid(u,w)]>=0&&n.line(x,z,u,w,.2)&&!active.some(b=>b!==a&&b.f===a.f&&b.goal&&dsq(b.goal[0]-u,b.goal[1]-w)<.42)&&!n.near(u,w,a,.6))return [u,w,Math.atan2(x-u,z-w),-1]}
  return v.out
 }
 const LOAD36=f=>A36?.leave(f)?70:5
 function transfer(a,main,port){
   // A wheelchair can leave by passenger lift or a level street exit, never by escalator.
   if(a.ticket36||a.wheel36&&!(a.f?.p.home38&&A36?.leave(a.f))||a.errand36||A36?.drill)return false
  let f=a.f,out36=A36?.leave(f),up36=/^B/.test(f.key),opts=f.moves.filter(q=>q.out&&!q.reserve38&&!(q.stair&&!out36&&f.film?.start&&f.total-f.staff<f.film.start*.88)/* 안 계단이 생겨 층이 더 빨리 비지 않게: 처음 손님의 88 % 아래면 계단으로는 안 나감 */&&!(f.p.home38&&out36&&q.type==='escalator'&&q.path?.length&&(up36?-1:1)*q.path.at(-1)[2]>.8)&&(!a.wheel36||q.type==='main'||q.type==='elevator'&&q.id.includes('고객'))&&(!A36?.orderEsc||q.type!=='escalator'||q.stair||A36.orderEsc(f.key))&&(main==null||(q.type==='main')===main)&&(!f.nav.part||f.nav.same(a.x,a.y,q.out))&& !q.owner&&!(q.load>=(q.type==='elevator'?(out36&&f.p.home38?(a.wheel36?11:10):5):q.line?(out36?q.line.length:3)/* 안 계단 위 끝은 좁아 셋까지만, 문 닫는 때는 줄 자리만큼 */:LOAD36(f)))&&!(!a.wheel36&&a.noCar36&&q.type==='elevator'&&f.moves.some(o=>o.out&&o.type==='escalator'&&(!o.stair||!f.nav.part||f.nav.same(a.x,a.y,o.out)))/* 12층 동쪽에서는 서쪽 계단에 못 감 */)&&!(out36&&q.type==='escalator'&&/\.[UD]$/.test(q.id)&&/\.U$/.test(q.id)!==up36))
  let best=Infinity,v=port
  if(!v)for(let q of opts){
    let k=dsq(a.x-q.out[0],a.y-q.out[1])+(a.wheel36?0:240*random())+(q.load||0)*(out36?(f.p.home38&&q.type==='escalator'?45:24):90)
    if(k<best){best=k;v=q}
  }
  if(!v||v.owner)return false
  book(a,v);go(a,'gate',a.car36?standBy(a,v):v.out,a.hasBag?21:10);return true
 }
 function ride(a){
   let f=a.f,q=a.slot,to=q.type!=='main'&&Object.keys(frames).find(k=>k!==f.key),main=!to
   a.transit={from:f.key,port:q.id,type:q.type,to:to||f.key,id:a.id}
   release(a);f.nav.remove(a);f.total--;a.floor=main?'OUT':'MOVE';a.f=null
   stop(a,main?'outside':'ride',10,gTime(main?'outside':'ride'))
   inc(stats.events,'depart_'+q.type)
 }
 function enter(a){
   let t=a.transit,f=frames[t.to],q=f.moves.find(q=>q.id===t.port)
   // 나간 사람은 다른 입구로 새 손님이 되어 들어온다.
   if((!A36&&t.to===t.from)||!q?.into){let k=f.moves.filter(q=>q.into);q=k[~~(random()*k.length)]}
   let p=q.into
   if(f.nav.near(p[0],p[1],null,.705)){a.due=time+STEP;return}
   if(t.to===t.from)renew(a,f,p)
   if(t.id!==a.id||a.park)stats.badId++
   spawn(a,f,p)
   inc(stats.transfer,t.from+'>'+t.to+' '+t.type)
   stats.recent.unshift([a.id,t.port,t.from,t.to,time]);stats.recent.length=Math.min(stats.recent.length,12)
   if(stats.sample.length<30)stats.sample.push([a.id,t.port,t.from,t.to,time])
   a.transit=null;a.chain=0;a.hasBag=!!a.carry6?.some(b=>b.how==="hand")
   if(f.p.auto)return decide(a,'arrive')
   if(f.b&&queue(a))return
   walk(a)
 }
 // 자동으로 뽑은 층: 들어옴 → 할 일 1~3가지(밥 · 한 매장 둘러보고 계산 · 간식 가판 · 긴 의자 · 이야기 · 거닐기) → 나감
 // 식탁 절반이 찰 때까지는 온 손님이 밥부터 먹음(줄 선 사람까지 셈)
 // 밥 먹은 뒤 45초(가게 시계로 13분)가 지났고 그 층 자리가 45 % 도 안 차 있으면 또 먹거나 마실 수 있음. 전에는 한 번 먹은 손님이 층을 나갔다 올 때까지 안 먹어, 처음 앉혀 둔 사람이 다 일어나면 푸드홀·16층이 비었음(8분에 134 → 15명, 12/29)
 const idle9=f=>f.open.length>=60&&f.open.reduce((n,v)=>n+ +!!v.owner,0)<f.open.length*.45
 // 자리가 넉넉하면 더 오래 앉아 있음(붐빌 때는 그대로)
 const linger9=a=>{if(idle9(a.f))a.due+=70+130*random()}
 const again9=a=>!a.ate||time-(a.ateAt??time)>45&&idle9(a.f)
 const hungry=f=>{const n=f.open.reduce((n,v)=>n+ +!!v.owner,0)+f.shops.reduce((n,o)=>n+(o.food?o.fifo.length+o.approach+o.waiting.length:0),0);return n<f.open.length*.56?3.2:.12}
 // 매장까지 거리: 가까운 매장을 먼저(25 m 마다 무게가 1/e). 전에는 건물 반대쪽 매장을 똑같이 골라 온 층이 같은 모퉁이로 오갔음(2층 동쪽 모퉁이에 스무 명)
 const farRoom=(q,a)=>{if(!a)return 1;q.hub??=(()=>{const L=a.f.visits.filter(v=>v.room===q.room).map(v=>v.q);return L.length?[L.reduce((n,p)=>n+p[0],0)/L.length,L.reduce((n,p)=>n+p[1],0)/L.length]:[a.x,a.y]})();return (.06+Math.exp(-Math.hypot(q.hub[0]-a.x,q.hub[1]-a.y)/25))/(1+.25*jam7(a.f,a.x,a.y,q.hub[0],q.hub[1]))}
 function pickRoom(f,a=null){
   // 이미 그 매장을 도는 손님이 많을수록 덜 고름(한 문으로 몰리지 않게)
   const load=new Map();if(f.p.retail)for(const b of active)if(b.f===f&&b.trip)load.set(b.trip.room,(load.get(b.trip.room)||0)+1)
   const weight=q=>(q.width||Math.sqrt(q.n))/(1+2.5*(load.get(q.room)||0)/q.n)*farRoom(q,a)
   let sum=f.rooms.reduce((n,q)=>n+weight(q),0)*random()
   for(const q of f.rooms)if((sum-=weight(q))<0)return q
   return f.rooms.at(-1)
 }
 // 매장 입구 앞뒤 2 m 안에는 지나는 사람을 서넛까지만: 3.8 m 밖에서 들어갈 차례를 받고(받은 사람도 셈), 차면 그 자리에서 잠깐 섬(나오는 사람이 먼저 빠짐). 길어도 14초.
 // 이미 셋이 기다리면 구경·거닐기 손님은 다른 데로 감
 const GATE9=3,passing6=a=>a.role==='guest'&&(a.goal&&!a.wait9||a.state==='view'||a.state==='rest'||a.state==='chat')
 function countGates(f){
   if(!f.gates.length)return
   for(const g of f.gates)g.n=g.wait=0
   for(const a of active)if(a.f===f){
     if(a.wait9)a.wait9.wait++
     if(!passing6(a))continue
     for(const g of f.gates){const d=dsq(a.x-g.x,a.y-g.z);if(d<4){g.n++;if(a.pass9===g)a.pass9t=0}else if(a.pass9===g&&time<a.pass9t&&d<16)g.n++}
   }
 }
 function holdAtGate(a){
   const f=a.f;a.door9=false;if(!f.gates.length||a.role!=='guest')return false
   for(const g of f.gates){const dx=g.x-a.x,dz=g.z-a.y,d=dx*dx+dz*dz;if(d<12)a.door9=true;if(d<5.3||d>14.4)continue
     if(a.wait9===g){if(g.n>=GATE9&&time<a.wait9t||g.n>GATE9&&time<a.wait9t+5)return true;a.wait9=null;a.pass9=g;a.pass9t=time+11/* 한 번 기다린 사람은 곧바로 또 기다리지 않음 */;g.n++;return false}
     if(a.pass9===g&&time<a.pass9t)continue
     const vx=a.x-a.lx9,vz=a.y-a.ly9,v=Math.hypot(vx,vz);if(!(v>.02&&vx*dx+vz*dz>.8*v*Math.sqrt(d)))continue
     const gx=a.goal[0]-a.x,gz=a.goal[1]-a.y;if(gx*dx+gz*dz<.25*d)continue
     if(g.n<GATE9){a.pass9=g;a.pass9t=time+5;g.n++;continue}
     if(g.wait>=3&&(a.state==='browse'||a.state==='stroll')&&!(time<a.turn9)){a.turn9=time+12;release(a);a.trip=null;inc(stats.events,'붐벼서 다른 데로');walk(a);return false}
     a.wait9=g;g.wait++;a.wait9t=time+3+6*random();inc(stats.events,'입구에서 비켜 기다림');return true}
   a.wait9=null;return false
 }
 // 자리는 일반 휴식·구경과 같은 owner를 쓴다. 시뮬레이션과 화면의 점유 시간은 같다.
 // 공연 시계는 층을 연 뒤의 경과 초. 이동이 늦어도 좌석으로 순간 이동하지 않는다.
 function hallTrip(a){
   const f=a.f,show=f.p.upper.performance,sessions=show.schedule37
   const o=sessions?sessions.find(z=>time>=z.entry&&time<=z.begin&&time+7<z.end):show
   if(!o)return false
   const t=sessions?time:time%o.period
   if(o.live===false&&time<o.begin-250||t>o.begin+12||a.lastShow>time||random()>.86)return false
   const v=freeSlot(f.audience,f.nav,a.x,a.y,45)
   if(!v)return false
   a.showEnd=time-t+o.end;a.lastShow=a.showEnd+9
   book(a,v);go(a,'toBench',v.q);return true
 }
 function takeShowSeat(a){
   if(a.showEnd<=time+(a.f.p.upper.performance.schedule37 ? .12 : 7)){a.showEnd=0;return timed(a,'sit',11)}
   stop(a,'sit',11,a.showEnd-time+(a.id%7)*.12);inc(stats.events,'audience')
   if(a.id%4===0){
     const c=a.f.p.upper.choices[0]
     play?.start(a,c.name,Math.max(time+1,a.showEnd-39+a.id%18),{upperScene:true,seat:true,item:c.item})
     inc(stats.events,'scene1')
   }else if(a.id%3===0){
     play?.start(a,'makeRoom',time+.68,{upperScene:true,seat:true});inc(stats.events,'scene5')
   }
 }
 function eventSpot(f,worker=false,x=0,z=0,start=false){
   const u=f.p.upper,events=u.choices
   for(let i=0;i<events.length;i++){
     const key=worker?'assistantIndex':'customerIndex',j=f[key]||0,c=events[j]
     f[key]=(j+1)%events.length
     if(c.flags.includes('show')||!c.points.length||worker!==c.flags.includes('worker'))continue
     const list=c.points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(v=>v&&!(v.film&&v.q[3]>=0))
     let v=freeSlot(list,f.nav,x,z,start?0:108)
     if(v)return {c,v}
   }
 }
 function eventTrip(a,worker=false){
   who6=a;const m=eventSpot(a.f,worker,a.x,a.y)
   if(!m)return false
   const {c,v}=m;a.scenePlan=c;book(a,v);go(a,v.q[3]>=0?'toBench':'browse',v.q)
   return true
 }
 function eventStart(a,c,start=false,follow=false){
   const f=a.f,sit=a.slot.q[3]>=0
   a.scenePlan=null
   stop(a,sit?'sit':'look',sit?11:10,c.seconds+(start?.45:1.6))
   if(sit&&start)a.preseated=true
   if(!sit&&c.flags.includes('floor'))a.a+=.35
   play?.start(a,c.name,time+(start?.05:sit?.98:.34),{upperScene:true,seat:sit,item:c.item,flags:c.flags})
   inc(stats.events,'scene'+c.rank)
   if(c.flags.includes('group')&&!follow){
     // 가까운 두 번째 판매대나 같은 소파의 옆칸만 사용한다.
     const alt=c.points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(b=>b&&b!==a.slot&&!b.only&&sq(b.q,a.slot.q)<(sit?1:2.9))
     const v=freeSlot(alt,f.nav,a.x,a.y,.08)
     const b=v&&active.find(b=>b!==a&&b.f===f&&(b.role==='guest'||b.role==='employee')&&b.state==='stroll'&&!b.s&&!b.pair&&dsq(b.x-v.q[0],b.y-v.q[1])<12)
     if(b){release(b);b.scenePlan=c;b.follows=true;book(b,v);go(b,sit?'toBench':'browse',v.q);inc(stats.events,'group'+c.rank)}
   }
 }
 // 빈자리가 나면 가까이서 거닐거나 구경하던 손님 한 사람이 보러 옴(1초마다 봄). 곧 일어날 사람은 빼고 셈: 걸어오는 동안 자리가 안 비게
 const FILM9=new Set(['stroll','view','look','browse','rest'])
 const film9ok=b=>!(b.role!=='guest'||b.slot?.film||b.chair>=0||time<(b.film9||0)||b.wheel36||b.kid6||b.fam6||b.party29||b.wc33||b.scenePlan||b.play6||b.act7||b.touch7||b.pair||b.s||b.hand7||b.cart7||b.home36!=null)
 function fillFilm(f,me=null){ // me = 막 층에 왔거나 다음 일을 고르는 손님
   const q=f.film;if(!q||A36?.leave(f)||me&&!film9ok(me))return false
   for(const [l,n,state] of [[q.seats,q.want,'toBench'],[q.stand,q.near,'browse']]){
     if(n-l.reduce((n,v)=>n+ +!!(v.owner&&!(v.owner.due-time<32&&(v.owner.state==='sit'||v.owner.state==='look'))),0)<=0||l.reduce((n,v)=>n+ +!v.owner,0)<2)continue
     let a=me,near=1600
     if(!me)for(const b of active){if(b.f!==f||!FILM9.has(b.state)||!film9ok(b))continue;const d=dsq(b.x-q.seats[0].q[0],b.y-q.seats[0].q[1]);if(d<near){near=d;a=b}}
     if(!a)continue
     who6=a;const v=freeSlot(l,f.nav,a.x,a.y);if(!v)continue
     release(a);a.trip=null;a.film9=time+100;book(a,v);go(a,state,v.q,a.hasBag&&state==='toBench'?21:10);return true
   }
   return false
 }
 function plan(a,why){
   let f=a.f;who6=a// 남의 차례에 불려도 자리는 이 사람 성별로 고름
   if(why==='arrive'){a.todo=1+~~(random()*(f.b?2:3));a.trip=null;a.ate=false}
   if(globalThis.Home38?.returning(a)){
     a.trip=null
     if(!transfer(a,null))stop(a,'stroll',10,.65)
     return
   }
   if(X?.plan(a,why))return
   if(A36?.leave(f)&&!a.hand7&&!a.cart7&&transfer(a,null))return
   if(a.trip){
     let t=a.trip
     if(t.left-->0&&look(a,t.room))return
     a.trip=null
     if(t.buy&&(!A36||a.f.key!=='1F'||!!a.hand7)&&t.tills.length&&(!X||X.mayBuy(a,t))&&queue(a,null,t.tills))return
   }
   if(a.role==='employee'&&a.f.key==='15F'&&f.rests.length&&random()<.74){const v=freeSlot(deskSeats(f),f.nav,a.x,a.y,400,v=>dsq(v.q[0]-a.x,v.q[1]-a.y)<900);if(v){book(a,v);go(a,'toBench',v.q);return}}
   if(a.todo--<=0&&transfer(a,null))return
   if(f.film&&fillFilm(f,a))return
   if(f.audience&&hallTrip(a))return
   if(f.outing&&a.role==='guest'&&random()<.11&&f.outing.reduce((n,v)=>n+(v.owner?1:0),0)<f.outing.length*.45){const v=freeSlot(f.outing,f.nav,0,0);if(v){book(a,v);go(a,'toBench',v.q,a.hasBag?21:10);return}}
   if(f.p.upper&&random()<(f.b?.33:.69)&&eventTrip(a))return
   let food=f.shops.filter(o=>o.food),kinds=[['food',food.length&&!a.hasBag&&again9(a)?hungry(f):0],['shop',f.rooms.length?.46:0],['stall',f.stalls.length?.10:0],['consult',f.desks.length?.12:0],['rest',f.rests.length?(f.rooms.length?.07:.22):0],['chat',f.pairs.length?.08:0],['walk',f.rooms.length?.05:.16]]
   for(let tries=0;tries<4;tries++){
     let r=random()*kinds.reduce((n,k)=>n+k[1],0),k='walk'
     for(const [n,w] of kinds){if((r-=w)<0){k=n;break}}
     if(k==='food'&&(dine(a)||queue(a,null,food.filter(o=>!o.table)))){a.ate=true;return}
     if(k==='stall'&&queue(a,null,A36&&f.key==='1F'?f.stalls.filter(s=>s.sequence[0]!=='pay'||a.hand7):f.stalls))return
     if(k==='chat'&&chat(a))return
     if(k==='consult'&&consult(a))return
     if(k==='rest'&&play&&f.shoes===undefined){const S=touch?touch.spots.filter(s=>s.kind==='신발'):[];f.shoes=f.rests.filter(v=>S.some(s=>dsq(s.x-v.q[0],s.z-v.q[1])<200))}
     if(k==='rest'&&play&&f.shoes.length&&random()<.4&&roomy(a)){const v=freeSlot(f.shoes,f.nav,a.x,a.y,200);if(v){const q=v.q,p=[q[0]+Math.sin(q[2])*.39,q[1]+Math.cos(q[2])*.39,q[2],q[3]];for(const g of [.39,.43,.48]){const x=q[0]+Math.sin(q[2])*g,z=q[1]+Math.cos(q[2])*g;if(f.nav.free(x,z,.262)&&f.nav.nearest(x,z,1.25)>=0){p[0]=x;p[1]=z;p[3]=-1;break}}/* 의자를 뚫지 않고 앞으로 걸어감. 설 데가 없는 의자는 신발 신어 보기를 안 함 */if(p[3]<0){book(a,v);go(a,'shoes',p);return}}}
     if(k==='rest'){let v=freeSlot(f.rests,f.nav,a.x,a.y,200,v=>!v.hall&&!v.film);if(v){book(a,v);go(a,'toBench',v.q,a.hasBag?21:10);return}}
     if(k==='shop'&&X?.shop(a))return
     if(k==='shop'){
       const room=pickRoom(f,a)
       a.trip={room:room.room,tills:room.tills,left:1+~~(random()*4),buy:random()<.72}
       if(look(a,room.room))return
       a.trip=null
     }
     if(k==='walk')break
   }
   walk(a)
 }
 // ── 승강기·에스컬레이터 타고 내리기. 자리표의 path = 걷는 점들 [x,z,높이], still = 그 점부터 서서 실려 감.
 // 승강기는 게임의 진짜 칸(lift.open/call)이 문을 열었을 때만 탄다. 화면 없는 검사에서는 4초 뒤 열리는 칸으로 대신함.
 const demo={},riders=new Set()
 lift=lift||{open:id=>time>=demo[id]&&time<demo[id]+4.6?Math.min(1,(time-demo[id])/.8+.05):0,call:id=>{if(!(demo[id]>time-6))demo[id]=time+4}}
 function doorway(q){// 방금 열린 문인가
   if(lift.pass)return lift.pass(q,false)
   const o=lift.open(q.id)
   if(o>.95){if(q.openAt==null)q.openAt=time}else q.openAt=null
   if(!(o>0)&&!(q.callAt>time-9)){q.callAt=time;lift.call(q.id)}
   return q.openAt!=null&&time-q.openAt<1.2&&!q.rider
 }
 // 들어오는 손님은 문이 열리기 시작할 때 이미 칸 안에 서 있음
 // 문 닫는 때는 한 칸에 여섯까지 차례로 탐
 function boarding(q){
  const o=lift.open(q.id);if(o>.95){if(q.open36==null){q.open36=time;q.n36=0;q.next36=0}}else if(!(o>0))q.open36=null
  if(!(o>0)&&!(q.callAt>time-(q.f?.p.home38?3:9))){q.callAt=time;lift.call(q.id)}
  return q.open36!=null&&o>.95&&time-q.open36<(q.f?.p.home38?4.85:4.2)&&q.n36<6&&time>=q.next36&&!q.rider
 }
 function arriving(q){if(lift.pass)return lift.pass(q,true);const o=lift.open(q.id),was=q.was??1;q.was=o;if(!(o>0)&&!(q.callAt>time-9)){q.callAt=time;lift.call(q.id)}return o>was&&o<.95&&!q.rider}
 function waitRide(a){stop(a,'liftWait',a.hasBag?21:10);a.due=time+(a.car36&&!a.wheel36&&a.f.moves.some(q=>q.out&&q.type==='escalator'&&(!q.stair||!a.f.nav.part||a.f.nav.same(a.x,a.y,q.out)))?22:60)}
 function path6(pts){let l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]));return l}
 function board(a,q,out){
   let pts=out&&(q.type==='escalator'||a.car36)?[[a.x,a.y,0],...q.path.slice(q.stair?0:1)]:q.path;if(out&&a.car36){const n=q.n36++,e=pts.at(-1),d=pts.at(-2),L=Math.hypot(e[0]-d[0],e[1]-d[1])||1,s=(e[0]-d[0])/L,c=(e[1]-d[1])/L,w=(home38?[0,-.548,.548,0,-.548,.548]:[0,-.48,.48,0,-.48,.48])[n],h=n<3?.28:-.3;q.next36=time+.55;pts=[...pts.slice(0,-1),[e[0]+c*w+s*h,e[1]-s*w+c*h,e[2]]]}
  if(home38&&out)pts=home38.carPath(a,q,pts,a.car36?q.n36-1:0)
  const l=path6(pts)
   a.ride6={key:a.f?a.f.key:q.f.key,q:0,pts,l,still:q.still??99,port:q,out}
   if(out){release(a);a.f.nav.remove(a);a.f.total--;a.floor='OUT';a.transit={from:a.f.key,to:a.f.key,port:q.id,type:q.type,id:a.id};a.f=null;inc(stats.events,'depart_'+q.type)}
   else{const p=pts[0],h=Math.atan2(pts[1][0]-p[0],pts[1][1]-p[1]);a.x=a.px=a.rx=p[0];a.y=a.py=a.ry=p[1];a.a=a.pa=a.ra=h;a.motion4=null;a.foot=a.four=a.actor4=null;a.walk=0;a.pose=10}
   a.lift6=pts[0][2];a.state=out?'rideOut':'rideIn';a.goal=null;a.due=Infinity;a.sit4=0;a.free5=a.fold5=a.exit5=a.back5=a.turn5=a.offer5=0;a.target=null;a.blend=1
   q.rider=a;riders.add(a)
 }
 function comeIn(a){// 다음 손님: 승강기나 에스컬레이터로 들어옴
   const f=frames[a.transit.to];if(A36?.leave(f)||A36?.late?.(f)){a.due=time+4;return}a.home36=undefined;a.noCar36=false;let k=f.moves.filter(q=>q.into&&!q.reserve38&&(!A36?.orderEsc||q.type!=='escalator'||A36.orderEsc(f.key))&&q.path&&!q.rider&&!q.booked&&!(q.pair&&f.moves.some(o=>o.id===q.id&&o.owner)))
   if(!k.length){a.due=time+1;return}
   let q=globalThis.Audit38?.port?globalThis.Audit38.port(a,k,f):a.swap36?k.find(o=>o.id===a.swap36):(A36&&k.find(v=>v.id===a.transit.port))||(A36&&k.find(v=>v.type===a.transit.type))||k[~~(random()*k.length)];
   // 나갈 때 탄 문이 나가기만 하는 문(되돌아오는 짝 없음)이면 영영 못 돌아와 층 손님이 줄었음(지하 1층 10분에 30명, 12/29). 20초 기다린 뒤에는 같은 종류, 없으면 아무 문으로
   if(!q&&a.swap36==null&&time-(a.shut9??=time)>20){const same=k.filter(o=>o.type===a.transit.type);q=(same.length?same:k)[~~(random()*(same.length||k.length))]}
   // 들어올 문이 정해진 손님(다른 층에서 옴): 그 문이 계속 붐비면 같은 종류의 빈 문으로, 20초 넘으면 아무 문으로. 전에는 그 문만 바라보다 승강기 하나에 열몇이 묶여 몇 분씩 못 들어왔음(12층, 12/30)
   if(!q&&a.swap36!=null){const w=time-(a.shut9??=time),same=w>(a.convoy27?25:5)/* 같이 오는 일행은 되도록 같은 문으로 */?k.filter(o=>o.type===a.transit.type):[],L=same.length?same:w>30?k:[];if(L.length)q=L[~~(random()*L.length)]}
   if(!q){a.due=time+1;return}a.shut9=null;a.swap36=null;q.booked=a;a.port6=q
   renew(a,f,q.into);a.hasBag=!!a.carry6?.some(b=>b.how==="hand");a.chain=0
   stop(a,'liftIn',10);a.due=time+45
 }
 // 안 계단 앞의 줄(자리표 line): 먼저 온 차례로 서고 앞이 비면 한 자리씩 당김. 멀리서 오는 사람은 줄 끝으로. 전에는 모두 첫 자리 한 점으로 몰려 폐점 때 굳었음
 let turn9=0
 function lineUp(q){
   const L=active.filter(a=>a.slot===q&&(a.state==='gate'||a.state==='liftWait'));q.head9=null;if(!L.length)return
   const n=L.filter(a=>a.line9).length,tail=q.line[Math.min(n,q.line.length-1)]
   for(const a of L)if(!a.line9&&(dsq(a.x-tail[0],a.y-tail[1])<3||dsq(a.x-q.line[0][0],a.y-q.line[0][1])<1))a.line9=++turn9
   const row=L.filter(a=>a.line9).sort((a,b)=>a.line9-b.line9);q.head9=row[0]||null
   for(const a of L){const i=row.indexOf(a),p=q.line[Math.min(i<0?row.length:i,q.line.length-1)]
     if(a.state==='liftWait'){a.due=time+60;if(dsq(a.x-p[0],a.y-p[1])>.12)go(a,'gate',p,a.pose)}
     else if(a.goal!==p){a.goal=p;a.field=null;a.via=null;a.best=Infinity;a.blocked=0}}
 }
 function rideTick(a){
   if(a.state==='liftWait'){const q=a.slot;if(a.car36){if(boarding(q)&&(!home38||home38.canRide(q)))board(a,q,true)}else if(q.type==='elevator'?doorway(q):!q.rider&&(!q.line||q.head9===a))board(a,q,true)}
   else if(a.state==='liftIn'){const q=a.port6;if(q.type==='elevator'?arriving(q):!q.rider){q.booked=null;board(a,q,false)}}
 }
 // 계단(자리표 stair): 몸은 비스듬한 선을 따라 오르내리고, 두 발은 저마다 제 단의 윗면에. 올라갈 때는 발을 먼저 들고, 내려갈 때는 늦게 내림
 const treads=new Map()
 function treadOf(s){let t=treads.get(s);if(!t){const at=z=>{if(z<=s.end[0])return [s.end[1],null];for(let i=s.run.length;i--;){const [z0,h]=s.run[i];if(z<=z0){const j=Math.floor((z0-z)/s.go+1e-6);return j<s.n-1?[h+s.top+s.rise*(j+1),z0-(j+.5)*s.go]:[h+s.top+s.rise*s.n,null]}}return [0,null]};treads.set(s,t={h:z=>s.base+at(z)[0],go:s.go,snap:(z,c)=>{const m=at(z)[1];return m==null?z:m-c*.05/* 발 기준점은 뒤꿈치 쪽 */}})}return t}
 function stepFeet(a){const t=a.tread9,F=a.foot,q=a.four,H=a.stature;if(!F||!q)return
   for(let i=0;i<2;i++){const f=F[i],v=f.swing;let y
     if(v>=0){const s=t.h(q.sz),e=t.h(q.tz),k=clamp(e>s?v*1.9:(v-.42)/.58);y=s+(e-s)*k*k*(3-2*k)}else y=t.h(f.y)
     f.h+=(y-a.lift6)/H}}
 function rideStep(a,dt){
   const r=a.ride6,n=r.pts.length;let i=0;while(i<n-2&&r.q>=r.l[i+1])i++
   const last=r.l[n-1]
   const walking=r.out?i<r.still:i>=(r.port.stillIn??0)
   const ahead=r.port.pace&&[...riders].some(o=>o!==a&&o.ride6.port===r.port&&o.ride6.q>r.q&&o.ride6.q-r.q<.85) // 계단: 앞사람과 세 단 넘게 떨어져 같은 빠르기로
   const lag=r.port.stair&&home38&&a.tile38?.live&&Math.hypot(a.x-a.tile38.x,a.y-a.tile38.z)>.35 // 계단: 그려진 몸이 붐벼 못 따라오면 기다림(폐점 때 몸만 위에 남아 열다섯이 굳었음)
   const v=W6?.hold(a)||ahead||lag?0:walking?Math.min(r.port.pace??1.12,a.speed):.427,q0=r.q
   if(!r.done&&!(!r.out&&r.q===0&&r.port.type==='elevator'&&lift.open(r.port.id)<(lift.pass?1:.9)))r.q=home38?home38.followRamp(a,r,Math.min(last,r.q+v*dt)):Math.min(last,r.q+v*dt)
   i=0;while(i<n-2&&r.q>r.l[i+1])i++
   const u=(r.q-r.l[i])/Math.max(1e-6,r.l[i+1]-r.l[i]),A=r.pts[i],B=r.pts[i+1],x=lerp(A[0],B[0],u),z=lerp(A[1],B[1],u),face=Math.atan2(B[0]-A[0],B[1]-A[1])+(r.done&&r.out&&r.port.type==='elevator'?PI:0)
   a.lift6=lerp(A[2],B[2],u)
   a.pa=a.a=face
   if(walking&&r.q>q0){const s=v*STEP;a.px=x-Math.sin(face)*s;a.py=z-Math.cos(face)*s;a.x=x;a.y=z;a.goal=[B[0],B[1],face,-1]
     a.tread9=r.port.stair?treadOf(r.port.stair):null;updateMotion(a,x,z,dt,1,clock);if(a.tread9)stepFeet(a)}
   else{// 실려 감: 발까지 통째로 옮김
     const dx=x-a.x,dz=z-a.y;a.x=a.px=x;a.y=a.py=z;a.rx+=dx;a.ry+=dz;a.goal=null
     if(a.foot)for(const f of a.foot){f.x+=dx;f.y+=dz}
     if(a.four){a.four.sx+=dx;a.four.tx+=dx;a.four.sz+=dz;a.four.tz+=dz}
     updateMotion(a,x,z,dt,1,clock)
   }
   if(r.port.rider===a&&r.q>(home38&&r.out&&home38.key!=="B1"&&r.port.id.startsWith("ESC")?Math.max(.95,r.l[1]+.25):1.25))r.port.rider=null
   if(r.q>=last-1e-6)r.done=true
 }
 function rideDone(a){
   const r=a.ride6,q=r.port
   // 그림 몸(tile38)이 내리는 점까지 못 갔으면 기다림. 단, 올라온 사람끼리 한 점을 두고 서로 막아 내리는 곳에 뭉쳐 굳었으므로(5층 서쪽), 1초 넘게 못 가면 지금 선 자리에서 바로 걸어 나감
   const b9=home38&&a.tile38?.live?a.tile38:null,far9=b9?Math.hypot(a.x-b9.x,a.y-b9.z):0;let p9=null
   if(!r.out&&b9&&q.type==='escalator'){r.wait9??=time;const n=q.f.nav,i=q.into;if(time-r.wait9>1&&far9<1.3&&n.free(b9.x,b9.z,.27)&&n.line(b9.x,b9.z,i[0],i[1],.25))p9=[b9.x,b9.z,i[2]]}
   if(far9>.2&&!p9)return
   if(r.out&&q.type==='elevator'){r.end??=time;if(lift.open(q.id)>.02&&time-r.end<9)return}// 문이 닫힐 때까지 칸 안에 서 있음
   if(r.out){riders.delete(a);if(q.rider===a)q.rider=null;a.ride6=a.tread9=null;a.lift6=0;a.goal=null;stop(a,'outside',10,gTime('outside'));globalThis.Life27?.moved(a,q,life27)/* 층을 옮긴 손님은 그 층으로, 이 자리에는 다른 층에서 온 손님(life27.js) */;return}
   const f=q.f,p=p9||q.into
   if(f.nav.near(p[0],p[1],null,q.type==='elevator'?.78:p9?.45:.62))return
   riders.delete(a);if(q.rider===a)q.rider=null;a.ride6=a.tread9=null;a.lift6=0;a.goal=null
   const keep=[a.rx,a.ry,a.ra,a.motion4,a.foot,a.four,a.actor4,a.walk]
   spawn(a,f,p);[a.rx,a.ry,a.ra,a.motion4,a.foot,a.four,a.actor4,a.walk]=keep;a.a=a.pa=p[2]
   inc(stats.transfer,'in '+q.type);a.transit=null;if(globalThis.Life27?.landed(a,life27))return/* 같이 옮겨 온 일행 */;decide(a,'arrive')
 }
 function decide(a,why){
   if(!a.f)return // 이미 이 층을 떠난 사람
   if(a.party29&&a.f.visit36?.regroup(a))return
   release(a)
   if(why==='meal')a.ateAt=time
   if(A36?.nextDuty?.(a,time,go))return
   if(a.f?.p.lastEntry37&&a.role==="guest"&&!a.fam6&&!a.party29&&!a.s&&a.chair<0)return transfer(a,false)||walk(a)
   if(a.wheel36)return walk(a)
   if(a.f.p.auto)return plan(a,why)
   let f=a.f,r=random(),quota=(f.total-f.staff)/count,rate=clamp(.17+(quota-.5)*1.2,.02,.55)
   if(why!=='arrive'&&r<rate&&transfer(a,false))return
   if(!f.b&&random()<(why==='sold'?.25:.08)&&transfer(a,true))return
   if(random()<.15&&chat(a))return
   if(f.b){
     if(why!=='meal'&&random()<.64&&queue(a))return
   }else{
     if(random()<.19&&consult(a))return
     if(why!=='sold'&&random()<(why==='look'?.63:.30)&&queue(a))return
     if(random()<.74&&look(a))return
   }
   walk(a)
 }
 function arrive(a){
   let last=a.state
   if(a.state==='toSeat')a.seatLast31=null
   a.land6=a.stamp;a.a=a.goal[2];a.goal=null;a.field=null;a.via=null;a.blocked=a.frozen=0;a.pivotX=null;a.yielding=0
   if(court38?.arrive(a,last))return
   if(a.v36)return a.f.visit36.arrive(a)
   if(a.o35&&(!a.o35.u.native||a.o35.friend))return outfit35.arrive(a)
   if(a.fam6){a.f.family6.arrive(a);return}
   let s=a.s
   if(last==='toDuty36')return A36.accept(a,time,stop)
   if(a.stock38&&last==='source38')return globalThis.Audit38B.dispatch(a,time,go,stop)
   if(a.stock38&&last==='stock36')return globalThis.Audit38B.restock(a,touch,stop)
   if(a.restock36&&a.state==='stock36'){
     const s=a.restock36;s.runner36=null;a.restock36=null
     if(Math.hypot(a.x-s.x,a.y-s.z)<.39){if(!globalThis.Audit37?touch.fill(s):globalThis.Audit37.consume(a,s,touch))A36.emit('stock',a)}
     return stop(a,'ready',17,1.4)
   }
   if(W6?.arrive(a,last)||X?.arrive(a,last))return
   if(last==='toBench'&&a.showEnd)return takeShowSeat(a)
   if(a.scenePlan&&(last==='toBench'||last==='browse')){
     const partner=a.follows;a.follows=false
     return eventStart(a,a.scenePlan,false,partner)
   }
   switch(last){
    case 'approach':
      s.approach--;s.fifo.push(a);go(a,'queue',X?.place(s,s.fifo.length-1,a)||s.queue[s.fifo.length-1]);break
    case 'queue':stop(a,'line');break
    case 'findBell':if(a.back48){const q=a.back48;a.back48=null;go(a,'findBell',q);break}/* 길을 내주려 물러났던 자리: 거기서 벨을 기다리지 않고 제 기다리는 자리로 다시 감 */a.bell48=false;timed(a,'bell',19);break
    case 'collect':timed(a,'pickup',20,s.cook);break
    case 'toTable':stop(a,'menu',11);a.sat6=time;s.tickets.push({a,at:time+3+7*random()});break
    case 'fetch':timed(a,'pickup',20,a.station.cook);break
    case 'bring':timed(a,'serve',12);a.target=[a.ticket.a.x,a.ticket.a.y,.94];break
    case 'toSeat':
     timed(a,'eat',18);linger9(a);a.chain|=32
     if(random()<.34)requestService(a,'serve');break
    case 'return':if(a.rack.fifo[0]===a)timed(a,'giveBack',14);else stop(a,'rackWait',14);break
    case 'meet':
     stop(a,'waitPair',10,a.f.p.auto?30:11)
     if(a.pair.list.length===2&&a.pair.list.every(v=>v.state==='waitPair')){
       let [u,v]=a.pair.list,dt=gTime('chat')
       for(let m of [u,v]){stop(m,'chat',15,dt);m.record='chat'}
     }
     break
    case 'browse':timed(a,'look',19);if(a.touch7)a.due=time+60;else if(a.slot?.film){a.due+=12+random()*30;a.film9=a.due+40}break
    case 'toBench':timed(a,'sit',11);if(a.role==='guest'&&a.f.p.linger?.includes(a.slot?.q?.[3])){a.due+=90+random()*120;a.film9=a.due+40} // 영상·샘을 보러 앉은 사람은 더 오래 앉음
     if(a.role==='employee'&&a.f.key==='15F')a.due+=180+random()*300;if(a.slot?.out8&&!globalThis.Home38?.shortTrip(a))a.due+=40+random()*60;break
    case 'fitting':timed(a,'consult',11,a.slot.agent);break
    case 'stroll':if(!a.wheel36&&a.role==='guest'&&gesture(a))break;timed(a,'view',10);break
    case 'hostTo':meetHost(a);break
    case 'shoes':if(!act(a,'tryShoes','shoes'))stop(a,'view',10,2);break
    case 'gate':if(a.slot.path)waitRide(a);else ride(a);break
    case 'serverWalk':{
     let k=a.job.kind
     if(k==='serve'&&roster[a.job.for-1].state!=='eat')return serverTick(a)
     if(k==='clean'&&a.f.nav.near(a.job.seat[0],a.job.seat[1],a,.44))return serverTick(a)
     timed(a,k,k==='serve'?12:17)
     if(k==='serve')a.target=[a.job.seat[0],a.job.seat[1],.94]
     break
    }
    case 'inspect':stop(a,'stockCheck',19,3+random()*5);break
    case 'home':if(a.station?.patrol)stop(a,'idle',10,2+random()*4);else stop(a,'idle',17,.4+random());break
    default:throw Error('unknown destination '+last)
   }
 }
 function split(a){
  if(!a.pair)return
  let pair=a.pair;pair.list=pair.list.filter(b=>b!==a);a.pair=null
  let b=pair.list[0]
  if(b&&b.state!=='chat'){b.pair=null;pair.list=[];walk(b)}
 }
 function finished(a){
   if(a.fam6){a.f.family6.finished(a);return}
   let s=a.s,k=a.state
   if(k==='take38'&&a.stock38)return globalThis.Audit38B.dispatch(a,time,go,stop)
   if(k==='inspect36'&&a.wc38)globalThis.Audit38B.endWC(a,time)
   globalThis.Audit38B?.waste(a,time,k)
   if(globalThis.Audit37?.waiting(a,time))return
   if(k==="duty36"){A36.endDuty(a,time);return decide(a,'errand')}
   if(k==='sit'&&a.showEnd){
     a.showEnd=0;leaveChair(a);stop(a,'applause',10,8.4)
     play?.start(a,'standingOvation',time+.58,{upperScene:true})
     inc(stats.events,'clap');return
   }
   if(k==='applause'){
     release(a);inc(stats.events,'showExit');a.todo=0
     if(!transfer(a,null))walk(a)
     return
   }
   if(a.record===k){record(k,time-a.since);a.record=null}
   inc(stats.events,k)
   if(W6?.finished(a)||X?.finished(a,k))return
   if(k==='outside'&&frames[a.transit.to].moves.some(q=>q.path))return comeIn(a)
   if(k==='ride'||k==='outside')return enter(a)
   if(k==='liftWait'){
     inc(stats.replans,'승강기 안 옴')
     if(a.home36!=null&&!a.wheel36)a.noCar36=true
     release(a)
     if(a.f.p.home38&&a.home36!=null&&A36?.leave(a.f)&&transfer(a,null))return
     return walk(a)
    }
   if(k==='liftIn'){inc(stats.replans,'승강기 안 옴');a.port6.booked=null;return comeIn(a)}
   if(a.role==='server')return serverTick(a)
   if(a.role==='host')return hostTick(a)
   if(a.role==='patrol'){
     if(k!=='sit'&&k!=='inspect36'&&A36?.staffAction?.(a,time,stop,play))return
     if(k==='sit')leaveChair(a)
     release(a)
     if(a.assistant&&random()<.65&&eventTrip(a,true))return
     return walk(a)
   }
   if(a.role!=='guest'&&a.role!=='employee')return idleStaff(a)
   switch(k){
    case 'order':a.chain|=2;return timed(a,s.sequence[1],13,s.cash)
    case 'pay':if(s.table)return checkOut(a);if(!s.food){a.give6=play&&s.sequence[1]==='bag'&&a.f.hosts.find(h=>h.kind==='sell'&&!h.guest&&h.agent.state==='ready'&&dsq(h.q[0]-a.x,h.q[1]-a.y)<200)||null/* 매장 앞 직원이 건네줌: 계산대에서는 봉투를 안 줌(두 번 받던 것) */;return a.give6?checkOut(a):timed(a,s.sequence[1],20,s.cash)}
    case 'bag':case 'help':return checkOut(a)
    case 'bell':a.chain|=8;s.ready.push(a);return stop(a,'passWait',19)
    case 'pickup':a.chain|=16;s.pass=null;if(s.takeout){if(carry)a.carry6=carry(a,true);stats.done++;stats.customers.add(a.id);a.s=null;a.chain=0;return decide(a,'meal')}a.s=null;a.eatery6=s;return findSeat(a)
    case 'seatWait':return findSeat(a)
    case 'billWait':return settleUp(a)
    case 'eat':if(a.s?.table)return settleUp(a);if(!a.f.returns.length){leaveChair(a);if(a.chain&32){stats.done++;stats.customers.add(a.id)}a.chain=0;return decide(a,'meal')}return returnTray(a)
    case 'giveBack':a.rack.fifo.shift();rackLine(a.rack);a.rack=null;if(a.chain===63){stats.done++;stats.customers.add(a.id)}
       a.chain=0;return decide(a,'meal')
    case 'act':{const w=a.after6;a.after6=null;if(w==='giveBag')bagged(a);if(w==='shoes')leaveChair(a);if(a.touch7){touch.release(a.touch7,a.id);a.touch7=null}a.host6=null;return decide(a,w==='giveBag'?'sold':'look')}
    case 'consult':case 'sit':leaveChair(a);break
    case 'waitPair':case 'chat':split(a);break
    case 'look':if(a.touch7){touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}break
   }
   decide(a,k)
 }
 // 서 있어도 남이 옆으로 지나갈 수 있는(둘레 0.8 m 가 빈) 가까운 칸. 이미 그런 데면 null
 // from: 이 사람(쟁반 든 손님)에게서 물러나 길을 내줄 자리 — 그 사람 곁을 지나지 않고 1.9 m 넘게 떨어진 가까운 빈 칸
 function aside48(a,from=null){
   const n=a.f.nav,ok=from?(x,y)=>n.free(x,y,.42)&&dsq(x-from.x,y-from.y)>3.6:(x,y)=>n.free(x,y,.8)&&!a.f.src.chairs.some(c=>dsq(c[0]-x,c[1]-y)<1.2)/* 의자 곁 1.1 m 는 드나드는 길: 거기 서서 음식을 기다리면 앉은 사람이 189초 못 나옴(11층 79, 12/30) */;if(!from&&ok(a.x,a.y))return null
   const c=n.nearest(a.x,a.y,1.25);if(c<0)return null
   const seen=new Set([c]),q=[c]
   for(let h=0;h<q.length&&h<700;h++){const u=q[h]
     if(h&&ok(n.X[u],n.Y[u])&&!n.near(n.X[u],n.Y[u],a,from?.6:.8)&&!n.legs(n.X[u],n.Y[u],null)&&!a.f.shops.some(s=>s.queue.some(p=>dsq(p[0]-n.X[u],p[1]-n.Y[u])<.5)))return [n.X[u],n.Y[u],a.a,-1]
     for(let e=u*8;e<u*8+n.deg[u];e++){const v=n.links[e];if(!seen.has(v)&&!n.privy[v]&&!n.shut?.[v]&&!n.sealed?.[v]&&!(from&&dsq(n.X[v]-from.x,n.Y[v]-from.y)<.6)){seen.add(v);q.push(v)}}}
   return null
 }
 // A changed intention releases its resources. Log these separately from stalls.
 function retry(a){
   if(court38?.retry(a))return
   if(a.v36)return a.f.visit36.retry(a)
   if(a.o35)return outfit35.retry(a)
   let k=a.state,s=a.s
   if(k==='toDuty36'){A36.endDuty(a,time);return walk(a)}
   a.scenePlan=null;a.follows=false
   if(a.showEnd){a.showEnd=0;a.lastShow=0}
   if(a.stock38){globalThis.Audit38B.cancelStock(a);return stop(a,'ready',10,1)}
   if(a.restock36){a.restock36.runner36=null;a.restock36=null}
   inc(stats.replans,k);if(a.fam6){a.f.family6.retry(a);return}if(audit===2)console.log('다시 정함',k,a.goal.slice(0,2),a.x.toFixed(2),a.y.toFixed(2),a.chair,a.slot?.id||'',a.blocked,a.frozen)
   // 쟁반 들고 나오는 사람·음식 받으러 가는 사람을 줄 선 손님이 막으면 줄도 음식도 못 나가 206초 굳었음(7층 313,23) → 같은 자리에서 세 번째면 곁의 줄 손님 하나가 줄을 떠나 비켜 줌
   if(k==='toSeat'&&a.tray||k==='collect'){const q=a.pin9;if(q&&dsq(a.x-q.x,a.y-q.y)<.16)q.n++;else a.pin9={x:a.x,y:a.y,n:1}
     if(a.pin9.n>1/* 세 번째까지 기다리면 33초: 11층 카페처럼 줄 옆이 한 사람 폭인 데서 쟁반 든 손님이 갇힘(12/30) */){const b=active.filter(b=>b.f===a.f&&b.state==='line'&&b.s&&b.s.order!==b&&dsq(b.x-a.x,b.y-a.y)<.81).sort((p,q)=>q.s.fifo.indexOf(q)-p.s.fifo.indexOf(p))[0]
       if(b){const o=b.s;o.fifo=o.fifo.filter(c=>c!==b);b.s=null;b.chain=0;b.ate=false;nextInLine(o);release(b);walk(b);a.pin9=null}}
     // 한 사람 폭 통로에서 쟁반 든 손님과 빈손으로 나오던 사람이 마주 보고 33초씩 서 있었음(11층 카페 60·17·82, 12/30) → 빈손인 쪽이 돌아서서 넓은 데로 물러나 길을 내줌
     if(a.tray)for(const b of active)if(b.f===a.f&&b!==a&&b.goal&&!b.tray&&/^(stroll|browse|findBell|gate)$/.test(b.state)&&/^(guest|patrol)$/.test(b.role)&&!b.party29&&!b.fam6&&!b.kid6&&!b.cart7&&!b.wheel36&&!b.trolley7&&!b.pair&&!b.touch7&&!b.v36&&!b.o35&&b.home36==null&&dsq(b.x-a.x,b.y-a.y)<2.9&&(a.x-b.x)*(b.goal[0]-b.x)+(a.y-b.y)*(b.goal[1]-b.y)>0){
       const p=aside48(b,a);if(!p)continue;inc(stats.events,'쟁반에 길을 내줌')
       if(b.state==='findBell'){b.back48??=b.goal;go(b,'findBell',p)}else{release(b);b.trip=null;go(b,'stroll',p,b.hasBag?21:10)}}}
   if(a.touch7)untouch(a)
   if(W6?.retry(a,k)||X?.retry(a,k))return
   if(k==='approach'){s.approach--;a.s=null;a.chain=0}
   if(k==='queue'){s.fifo=s.fifo.filter(b=>b!==a);nextInLine(s);a.s=null;a.chain=0}
   if(k==='meet')split(a)
   if(k==='fitting'||k==='toSeat'||k==='toBench'||k==='toTable')leaveChair(a)
   if(k==='toTable'){a.s=null;a.chain=0;a.ate=false}
   if(k==='hostTo'){const h=a.host6;h.guest=null;a.host6=null;a.hostMiss9=time+90/* 막혀 못 간 손님을 같은 직원이 바로 다시 불러 1분씩 서 있었음(지하 1층 297,22) */;if(h.does==='giveBag')bagged(a)}
   if(k==='shoes')leaveChair(a)
   if(k==='collect'){return go(a,'collect',s.pickup)}
   // 기다릴 자리까지 못 가면 그 자리에서 진동벨을 기다림. 그런데 한 사람 폭 길목이면 1분 넘게 마개가 되어 뒤의 두 일행이 30초씩 갇혔음(7층 317,18, 12/30) → 옆으로 남이 지나갈 만한 가까운 데로 비켜 가서 기다림
   if(k==='findBell'){a.back48=null;if(a.f.film&&a.slot&&(a.bell9=(a.bell9||0)+1)%4)return go(a,'findBell',a.slot)/* 11층 카페: 막힌 자리(한 사람 폭 통로)에서 그대로 기다려 길을 막던 것 → 기다리는 자리까지 다시 감 */;const p=a.bell48?null:aside48(a);if(p){a.bell48=true;return go(a,'findBell',p)}a.bell48=false;return timed(a,'bell',19)}
   // 푸드홀 외의 개별 좌석. 제자리에서 벗어나도 같은 의자 앞을 돌며
   // 같은 경로를 반복해서 버리는 경우가 있다. 세 번 실패하면 다음 추첨만 건너뛴다.
   if(!food&&k==='toSeat'&&a.slot&&a.f.nav.free(a.x,a.y,.26)){
     a.seatMiss31=a.seatLast31===a.slot?a.seatMiss31+1:1
     a.seatLast31=a.slot
     if(a.seatMiss31>=3){a.avoidSeat29=a.slot;a.seatLast31=null}
   }
   release(a)
   if(k==='return'){globalThis.Audit37?.skip(a,a.rack,time);a.skipRack36=a.rack;a.skipUntil36=time+12;let o=a.rack,place=o.fifo.indexOf(a);o.fifo.splice(place,1);rackLine(o);a.rack=null}
   if(k==='return'){stop(a,'returnWait',14);if(!a.f.dirty.includes(a))a.f.dirty.push(a);return}
   if(k==='toSeat'){
     if(a.chair>=0&&a.f.nav.free(a.x,a.y,.26)){a.chair=a.exitChair=-1}
     if(a.chair<0)return findSeat(a)
   }
   if(a.role==='server')return serverTick(a)
   if(a.role==='host')return hostTick(a)
   walk(a)
 }
 const outfit35=globalThis.Outfit35?.connect({frames,active,go,stop,release,decide,touch,book,leaveChair,queue,nextInLine,hands:createHands(GROUND6)})
 // An ordinary party step must end on the grid. At a recess, ask
 // the existing route solver for a short path to a visible public cell.
 // The front member changes only in the walking order, never in position.
 function leadOut42(g,n){
   let best=0,who,goal
   for(const a of g.list){
     if(a===g.child||step-a.aisle42.t<20||a.evade29>step)continue
     const edge=n.ids[n.grid(a.x,a.y)]<0
     for(let j=0;j<32;j++){
       const w=j*Math.PI/16,u=Math.sin(w),v=Math.cos(w)
       for(let i=1;i<=16;i++){
         const x=a.x+u*i*.11,y=a.y+v*i*.11,k=n.ids[n.grid(x,y)]
         if(!n.free(x,y,.266)||n.privyAt(x,y)||n.near(x,y,a,.53)||n.inWC38?.(x,y,.27)||n.shut?.[k])break
         if(!(k>=0)||i<6||n.privy[k]||n.sealed?.[k])continue
         const X=n.X[k],Y=n.Y[k],score=i+(n.free(X,Y,.46)?2:0)+(edge?5:0)
         if(score<=best||g.passage43&&!g.passage43(a,X,Y)||n.near(X,Y,a,.55)||n.inWC38?.(X,Y,.27)||!n.line(a.x,a.y,X,Y,.265))continue
         best=score;who=a;goal=[X,Y,0,-1];goal.node=k
       }
     }
   }
   if(!who)return false
   // Change walking order only. Keep the same people and reservations.
   if(g.lead!==who){
     const j=g.list.indexOf(who)
     g.list[j]=g.lead;g.lead.partyIndex29=j
     g.list[0]=g.lead=who;who.partyIndex29=0
     g.tail=0;g.length=1;g.hx[0]=who.x;g.hy[0]=who.y
     g.spread=0;g.next=step+10
     for(const b of g.list)b.way29=b.bend29=b.need29=null
   }
   g.wayX=goal[0];g.wayY=goal[1];g.until=step+32
   who.way29={q:goal,x:goal[0],y:goal[1],long:1,until:step+32}
   who.field=who.via=who.pivotX=null;who.best=Infinity
   who.blocked=who.yielding=0
   return true
 }
 // Let a member clear the mouth of a narrow passage first. Request
 // a bearing only. The group's usual step checks neighbours and doors.
 function openPath42(f){
   const n=f.nav
   for(const g of f.party29.groups){
     if(g.home36||g.rest>step||step<g.clearUntil42||g.list.some(a=>a.wc33||a.ride6||a.o35||a.v36||a.owned38))continue
     // Changing leaders clears jam29. Track travel independently of rank.
     let pinned=false,edge=false
     for(const a of g.list){
       const q=a.aisle42
       if(!q||dsq(a.x-q.x,a.y-q.y)>.16)a.aisle42={x:a.x,y:a.y,t:step}
       else{
         if(step-q.t>=88)pinned=true
         // 빈 통로에서도 일행끼리 서로 길을 막고 있으면 앞장설 사람을 다시 찾는다.
         if(g.passage43&&step-q.t>=152)edge=true
         // 격자 밖에서 4.5초, 폭이 좁은 칸에서 16초 넘게 막힌 일행만 길을 다시 찾는다.
         if(f.key==='7F'&&step-q.t>=36&&
            (n.ids[n.grid(a.x,a.y)]<0||step-q.t>=128&&!n.free(a.x,a.y,.46)))edge=true
       }
     }
     if(edge&&leadOut42(g,n)){g.clearUntil42=step+12;continue}
     if(!pinned)continue
     g.clearUntil42=step+12
     let best=0,who,yaw
     for(const a of g.list){
       if(step-a.aisle42.t<20||n.ids[n.grid(a.x,a.y)]<0||a.evade29>step)continue
       for(let j=0;j<24;j++){
         const w=j*Math.PI/12,u=Math.sin(w),v=Math.cos(w)
         for(let i=1;i<=13;i++){
           const x=a.x+u*i*.118,y=a.y+v*i*.118
           if(!(n.ids[n.grid(x,y)]>=0)||!n.free(x,y,.275)||n.privyAt(x,y)||n.near(x,y,a,.54)||n.inWC38?.(x,y,.27))break
           const score=i+(n.free(x,y,.46)?1:0)+(a.goal?0:1)
           if(i>=5&&score>best&&n.line(a.x,a.y,x,y,.268)){best=score;who=a;yaw=w}
         }
       }
     }
     if(who){who.escape29=yaw;who.evade29=step+12}
   }
 }
 // 1.6 m 안에 남이 다섯 넘으면(1.5초마다 봄) 그 무리의 반대쪽 한산한 자리로 발길을 돌림. 줄·계산·자리로 가는 사람은 그대로
 function crowded7(a){
   if(a.role!=='guest'||a.fam6||a.pair||a.wheel36||a.cart7||a.hand7||a.act7||a.chair>=0||a.home36!=null||a.errand36||!/^(stroll|browse|view|look)$/.test(a.state)||a.turn7>time||a.slot?.type)return false
   const n=a.f.nav;const stop7=!a.goal&&landing7(a.f,a.x,a.y);if(!stop7&&n.throng(a.x,a.y,a)<4)return false
   let cx=0,cy=0,m=0;for(const b of active)if(b!==a&&b.f===a.f&&dsq(b.x-a.x,b.y-a.y)<4){cx+=b.x-a.x;cy+=b.y-a.y;m++}
   const l=Math.hypot(cx,cy)||1;let best=-1e9,q=null
   const L=a.f.p.walk;for(let i=0;i<L.length;i++){const p=L[i];if(p.owner||n.part&&!n.same(a.x,a.y,p))continue;const u=p[0]-a.x,v=p[1]-a.y,d=Math.hypot(u,v);if(d<4||d>34)continue;if(landing7(a.f,p[0],p[1])||full7(a.f,p[0],p[1],a))continue;const s=-(u*cx+v*cy)/(l*d)*4-n.throng(p[0],p[1],a,2.5)*1.5-d*.08+random()*2;if(s>best&&!n.near(p[0],p[1],null,.74)){best=s;q=p}}
   a.turn7=time+20;if(!q)return false
   if(a.touch7)untouch(a);release(a);book(a,q);go(a,'stroll',q,a.hasBag?21:10);return true
 }
 // 시설·배송 직원이 오른쪽에 끌고 다니는 손수레(audit36/10-duties 가 그림): 길찾기에 없어 남이 뚫고 지나갔음 → 비켜 갈 것으로 올림
 // 물건 속에 놓인 사람 꺼내기: 14층을 열었을 때 직원 손님 하나가 주방 조리대 한가운데 놓여 2분 내내 제자리걸음함(걸음마다 막혀 스스로 못 나옴). 1초에 한 번 봐서 두 번 이어지면 가장 가까운 길로 옮김
 function dig9(){for(const a of active){if(!a.f||a.role!=='guest'&&a.role!=='employee'||a.ride6||a.wc33||a.wheel36||a.sit4>.02||a.seat9||a.chair>=0||a.slide7||a.door7||a.f.nav.free(a.x,a.y,.1,a.prevChair??-1)){a.in9=0;continue}
   if((a.in9=(a.in9||0)+1)<2)continue;const n=a.f.nav;let best=1e9,k=-1;for(let i=0;i<n.N;i++){const q=dsq(n.X[i]-a.x,n.Y[i]-a.y);if(q<best&&!n.near(n.X[i],n.Y[i],a,.6)){best=q;k=i}}
   if(k<0)continue;n.remove(a);a.x=a.px=a.rx=n.X[k];a.y=a.py=a.ry=n.Y[k];n.insert(a);a.motion4=a.foot=a.four=a.actor4=null;a.field=a.via=null;a.in9=0;if(a.tile38)a.tile38.live=false;inc(stats.events,'dig9')}}
 const carts7=new Set(),bows9=new Map()
 function trolleys7(){
   for(const a of active){
     const on=a.role==='patrol'&&(a.kind6==='시설'||a.kind6==='배송')&&a.f&&!a.ride6&&!a.wc33
     if(on){a.trolley7=true;carts7.add(a);a.f.nav.haul7(a,step)}
     else if(carts7.has(a)){a.cart8?.home7?.remove(a.cart8);carts7.delete(a);a.trolley7=false;a.arm7=null}
     // 깊이 숙여 집는 사람은 머리·팔이 몸 가운데보다 0.4 m 넘게 앞에 있음: 앞이 트인 바닥이면 그 자리도 비켜 갈 것으로 올림
     const r=a.reach6,low=a.f&&!a.ride6&&!a.wc33&&!a.goal&&!(a.sit4>.1)&&r&&(r.drop>.15||r.pitch>.55);let g=bows9.get(a)
     if(low){const n=a.f.nav,x=a.x+.42*Math.sin(a.a),y=a.y+.42*Math.cos(a.a);if(n.free(x,y,.2)&&(g?.park||!n.near(x,y,a,.5)))bows9.set(a,n.thing7(g,86000+a.id,x,y,a.a,a))}
     else if(g){g.home7?.remove(g);bows9.delete(a)}
   }
   for(const [a,g] of bows9)if(!active.includes(a)){g.home7?.remove(g);bows9.delete(a)}
 }
 // 걸음 하나(0.125초)를 여러 장에 나눔(rest26.js Flow48): 사람 사이에서만 끊음. tick() 은 전처럼 한 번에
 let gen48=null
 const tick=()=>{for(const _ of tick48());}
 function* tick48(){
   let at48=performance.now();const late48=()=>performance.now()-at48>(globalThis.Flow48?.slice||6)
   time=(++step)*STEP;if(step%8===0)for(const f of Object.values(frames))heat7(f)
   if(step%Math.round(1/STEP)===0)dig9()
   globalThis.Audit39?.service?.(frames,time)
   if(home38?.tick(time,step)){if(audit)check();return}
   for(const f of Object.values(frames))f.rr33?.tick(time,step)
   court38?.tick()
   for(const f of Object.values(frames))countGates(f)
   if(step%8===0&&globalThis.Life27?.tick)for(const f of Object.values(frames))Life27.tick(f,life27)
   if(A36&&step%12===0)for(const f of Object.values(frames))goHome(f)
  if(step%20===0)for(const f of Object.values(frames))if(f.film)fillFilm(f)
  if(step%4===0)for(const f of Object.values(frames))if(f.film)for(const q of f.moves)if(q.line)lineUp(q)
   if(step%8===0)for(const f of Object.values(frames))if(f.wait38?.count)f.wait38.feed()
   for(const f of Object.values(frames)){
     globalThis.People40?.yieldGroup(f,step)
     if(flow42&&f.party29&&step%4===0)openPath42(f)
     f.party29?.step(step)
   }
   for(let a of active){
    if(late48()){yield;at48=performance.now()}
    if(a.owned38||a.wc33||a.ride6||a.kid6||a.party29&&!a.o35&&!a.v36)continue
    a.px=a.x;a.py=a.y;a.pa=a.a;a.prevChair=a.chair;a.stamp=step;who6=a;a.seen6=!!a.motion4&&clock-a.motion4.t<(globalThis.Flow48?.on?1.2:.3)/* 나눠 셈할 때는 한 바퀴에 한 번만 이어짐: 화면에 있는 사람을 없는 사람으로 보고 딴 자리로 옮겼음 */// 화면에 그려지고 있는 사람
    if(!a.v36&&!a.o35&&(globalThis.Audit37?.redirect(a,time,go,release,stop)||globalThis.Audit37?.detour?.(a,time,go,retry)))continue
    if(a.state==='return'&&a.rack&&a.goal){
      const q=a.rackWatch36
      if(!q||dsq(a.x-q[0],a.y-q[1])>.10)a.rackWatch36=[a.x,a.y,time]
      else if(time-q[2]>8){a.rackWatch36=null;retry(a);continue}
    }else a.rackWatch36=null
    if(food?.hold(a,time))continue
    if(S9?.tick(a))continue // 의자 빼고 앉기·일어나 밀어 넣기 대본
    // 개별 좌석을 찾는 손님. 식당에서 두 좌석을 예약한 팀은 푸드홀이 관리한다.
    if(a.state==='toSeat'&&a.goal&&!food){
      const p=a.seatStart29
      if(!p||dsq(a.x-p[0],a.y-p[1])>.15)a.seatStart29=[a.x,a.y,time]
      else if(time-p[2]>16&&a.slot&&a.f.nav.free(a.x,a.y,.26)){
        // 같은 잔여 좌석이 계속 뽑혀도 접근 못 한 자리를 한 번 건너뛴다.
        a.avoidSeat29=a.slot;a.seatStart29=null;retry(a);continue
      }
    }else if(a.seatStart29)a.seatStart29=null
    if(a.state==='gate'&&a.car36&&a.f.p.home38&&a.slot.path){
     const q=a.slot,d=dsq(a.x-a.goal[0],a.y-a.goal[1])
     // Summon the next cabin on approach. Only the actual open door grants boarding.
     if(d<10&&!(lift.open(q.id)>0)&&!(q.callAt>time-3)){q.callAt=time;lift.call(q.id)}
     if(d<.32&&a.f.nav.line(a.x,a.y,a.goal[0],a.goal[1],.24)){waitRide(a);continue}
    }
    if(a.state==='gate'&&(!a.f.p.retail&&!a.f.p.upper||a.home36)&&a.slot.type==='escalator'&&a.slot.path&&!a.slot.rider&&(!a.slot.line||a.slot.head9===a)&&dsq(a.x-a.goal[0],a.y-a.goal[1])<(a.slot.stair?.16:a.home36?4.4:1.7)&&a.f.nav.line(a.x,a.y,a.goal[0],a.goal[1],a.slot.stair?.27:.2)){board(a,a.slot,true);continue}
    if(a.goal&&(holdAtGate(a)||W6?.hold(a)||a.fam6&&a.f.family6.wait(a))){a.blocked=a.frozen=0;continue}
    // 아래 칸을 집느라 깊이 숙인 채로는 안 걸음: 1.5초까지 몸을 편 뒤 떠남(지하 1층 직원이 쪼그린 채 0.4 m 씩 미끄러짐)
    if(a.goal&&!a.ride6&&a.reach6?.drop>.12&&(a.low9=(a.low9||0)+STEP)<1.5){a.px=a.x;a.py=a.y;a.pa=a.a;a.blocked=a.frozen=0;continue}
    if(!(a.reach6?.drop>.12))a.low9=0
    if((step+a.id)%12===0&&crowded7(a))continue
    globalThis.People40?.reroute(a,time,release,(a,p)=>a.f.nav.privyAt?.(p[0],p[1])==='S'?walk(a)/* 스크린 앞으로는 안 돌아감 */:go(a,'stroll',p,10))
    a.lx9=a.x;a.ly9=a.y
    if(a.goal){
      const to9=S9?.target(a)
      if(to9){const g=a.goal;a.goal=to9;(a.route7||a.f.route).move(a);a.goal=g;if(a.frozen>stats.freeze)stats.freeze=a.frozen;if(a.frozen===10)stats.stall++;if(a.blocked>6.75||a.frozen>3.25)retry(a);continue}
      if(a.state==='findBell'&&a.blocked>.375&&dsq(a.x-a.goal[0],a.y-a.goal[1])<.1225||(a.state==='return'||a.state==='xCartBack'/* 마지막 몇 cm 는 카트 줄에 넣으며 맞춤(push.js put). 0.2 m 로는 0.201 m 앞에서 자기 카트에 걸려 100초 서 있었음(지하 1층 12/29) */)&&a.blocked>.5&&dsq(a.x-a.goal[0],a.y-a.goal[1])<(a.state==='xCartBack'?.09:.04)||a.state==='approach'&&dsq(a.x-a.goal[0],a.y-a.goal[1])<7.84||(a.route7||a.f.route).move(a))arrive(a)
      else{
        if(a.frozen>stats.freeze)stats.freeze=a.frozen
        if(a.frozen===10)stats.stall++
        if(a.blocked>6.75||a.frozen>3.25)retry(a)
      }
    }else if(a.due<=time){if(S9?.stay(a))a.due=time+1;else finished(a)}
    else if(a.state==='look'&&a.touch7)touchTick(a)
    else if(a.state==='liftWait'||a.state==='liftIn')rideTick(a)
   }
   if(late48()){yield;at48=performance.now()}
   trolleys7()
   for(const f of Object.values(frames))f.family6?.step()
   for(const a of riders)if(a.ride6.done)rideDone(a)
   for(let f of Object.values(frames)){
    if(f.key==='1F')globalThis.Wallet38?.expire(time,f)
    for(let o of f.shops)lineTick(o)
    if(f.returns.length)dispatch(f)
    stats.peakBodies=Math.max(stats.peakBodies,f.total)
   }
   X?.tick(time);outfit35?.tick(time);for(const f of Object.values(frames))f.visit36?.tick(time)
   W6?.tick(time)
   food?.tick(time)
   S9?.keep();S9?.feet()
   if(audit)check()
 }
 function check(){
   let seen={};for(const k in frames)seen[k]=0
   for(let a of active){
     if(!a.f){if(a.park)stats.badId++;continue}
     stats.visits++
     seen[a.f.key]++
     let n=a.f.nav
     if(a.slide7)continue // 카트 보관대 안에서 밀고 당기는 중
     let delta=Math.hypot(a.px-a.x,a.py-a.y)
     stats.peakStep=Math.max(delta,stats.peakStep)
     if(!Number.isFinite(delta)||delta>.168){stats.jump++;if(audit===2)console.log('튐',time,a.id,a.role,a.state,!!a.cart7,delta.toFixed(3),a.px.toFixed(2),a.py.toFixed(2),a.x.toFixed(2),a.y.toFixed(2))}
     const own=a.chair>=0?a.chair:a.prevChair,slim=own>=0?(n.tight(a.x,a.y,own)||n.tight(a.px,a.py,own)?.17:.205):.25;if(!a.door7&&(!n.free(a.x,a.y,slim,a.chair,!!a.slide9)||!n.free((a.px+a.x)/2,(a.py+a.y)/2,slim,a.prevChair>=0?a.prevChair:a.chair,!!a.slide9))){if(stats.wall<(audit===2?30:3))console.log("wall",a.seat9?.way,a.seat9?.list[a.seat9.n],a.id,a.state,a.chair,a.prevChair,a.x,a.y,a.px,a.py);stats.wall++}
     if(delta>0){
       let h=n.bin(a.x,a.y)
       for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){
         let bin=n.bins[j]
         for(let o of bin){
          if(a===o||o.ghost||a.born===step||o.born===step||dsq(a.x-o.x,a.y-o.y)>.67)continue
          const x=a.px-o.px,y=a.py-o.py,dx=a.x-o.x-x,dy=a.y-o.y-y
          let t=clamp(-(x*dx+y*dy)/Math.max(1e-9,dx*dx+dy*dy))
          if(dsq(x+t*dx,y+t*dy)<.2495){if(stats.swept<2)audit===2&&console.log('sweep',a.id,o.id,a.state,o.state,a.px,a.py,a.x,a.y,o.px,o.py,o.x,o.y,active.indexOf(a),active.indexOf(o),Math.hypot(x,y),Math.hypot(a.x-o.x,a.y-o.y));stats.swept++}
         }
       }
     }
     const hit=n.near(a.x,a.y,a,.5);if(hit&&(!hit.ghost||dsq(hit.x-a.x,hit.y-a.y)<(hit.still7?.16:.185))){// 카트: 반폭 .28 + 몸통 반두께 .15 = .43 m 안이면 진짜 닿은 것
     stats.touch++;if(audit===2&&(stats.touch<16||stats.touch%20===1))console.log('겹침',a.seat9?.way,a.seat9?.list[a.seat9.n],hit.seat9?.way,hit.seat9?.list[hit.seat9.n],a.id,a.state,!!a.cart7,a.role,hit.ghost?'카트':hit.id+' '+hit.state+' '+!!hit.cart7,a.x.toFixed(2),a.y.toFixed(2),Math.hypot(hit.x-a.x,hit.y-a.y).toFixed(3));a.hit=(a.hit||0)+1;if(a.hit===9)stats.over1++}else a.hit=0
     if(a.role==='guest'){
       if(a.waitMode!==a.state){a.waitMode=a.state;a.waitClock=time}
       stats.maxPhase[a.state]=Math.max(stats.maxPhase[a.state]||0,time-a.waitClock)
       if(!a.origin||a.origin[2]!==a.floor||dsq(a.x-a.origin[0],a.y-a.origin[1])>.07)a.origin=[a.x,a.y,a.floor,time]
       if(time-a.origin[3]>stats.held){stats.held=time-a.origin[3];stats.heldReason=[a.id,a.state,a.floor]}
       if(['returnWait','passWait','rackWait','line','menu'].includes(a.state)){
         if(!a.waiting)a.waiting=time
         if(time-a.waiting>stats.pending){stats.pending=time-a.waiting;stats.pendingReason=[a.id,a.state,a.floor]}
       }else a.waiting=0
     }
     // 갇힘: 갈 일이 있는데 최근 30초 동안 다닌 자리가 0.55 m 네모 안. 전에는 다시 정할 때(retry)마다 시계가 0이 되어 몇 분씩 제자리인 사람을 놓쳤음(지하 1층 일행 448초).
     // 도착해서 3초 넘게 무언가 하면(보기·앉기·줄 서기) 처음부터 다시 셈. 일행은 쉬는 시간이 7초를 안 넘으므로 자리만 봄
     const busy6=!a.goal&&!a.party29&&!/^(returnWait|seatWait)$/.test(a.state)||a.state==='returnWait'&&a.chair>=0||a.ride6||a.wc33||a.kid6||a.wait9/* 붐비는 입구 앞에서 차례를 기다리며 비켜 섬(14초까지) */
     a.did6=busy6?(a.did6||0)+STEP:0
     if(a.did6>3||a.ride6||a.wc33||a.lock&&a.lock.f!==a.f)a.lock=null
     else if(step%8===0){
       const q6=a.lock||(a.lock={f:a.f,p:[],log:null}),p=q6.p;p.push(a.x,a.y);if(p.length>62)p.splice(0,2)
       let k=p.length-2,u=a.x,U=a.x,w=a.y,W=a.y;for(;k>=0;k-=2){u=Math.min(u,p[k]);U=Math.max(U,p[k]);w=Math.min(w,p[k+1]);W=Math.max(W,p[k+1]);if(U-u>.55||W-w>.55)break}
       const t=q6.log&&k<0?time-q6.log.from:(p.length-4-k)/2;stats.peakWait=Math.max(stats.peakWait,t)
       if(k>=0)q6.log=null
       else if(p.length===62){let q=q6.log;if(!q){stats.invalid++;q=q6.log={from:time-30,id:a.id,role:a.role+(a.party29?' 일행':''),at:+time.toFixed(0),x:+a.x.toFixed(2),z:+a.y.toFixed(2),state:a.state,goal:a.goal&&[+a.goal[0].toFixed(2),+a.goal[1].toFixed(2)],chair:a.chair,exit:a.exitChair,칸:n.ids[n.grid(a.x,a.y)],near:[-91,-90,-89,-1,0,1,89,90,91].flatMap(k=>n.bins[n.bin(a.x,a.y)+k]).filter(o=>o!==a&&dsq(o.x-a.x,o.y-a.y)<.8).map(o=>(o.ghost?'카트'+(o.master?.id||''):o.id+' '+o.role+' '+o.state)+' '+(o.x-a.x).toFixed(2)+','+(o.y-a.y).toFixed(2)).join(' | ')};stats.stuck.push(q);if(audit===2)console.log('갇힘',JSON.stringify(q))}q.sec=Math.round(t)}
     }
   }
   for(const k in frames)if(seen[k]!==frames[k].total)stats.badId++
 }
 const ledger={get total(){return roster.length}}
 function init(){
   for(let f of Object.values(frames)){
    for(let s of f.shops){
      s.cash=make(f,s.id==='INFO'?'guide':'cash',s.staff,s);idleStaff(s.cash)
      if(s.chef){s.cook=make(f,'chef',s.chef,s);idleStaff(s.cook)}
      if(s.server!==false&&s.home){s.server=make(f,'server',s.home,s);s.server.due=2+random()*5}
      if(s.home2){const b=make(f,'server',s.home2,s);b.home7=s.home2;b.due=3+random()*5}
    }
    for(let s of f.desks){s.agent=make(f,'beauty',s.staff,s);idleStaff(s.agent)}
    for(const h of f.hosts){h.agent=make(f,'host',h.q,h);h.agent.kind6=h.kind;stop(h.agent,'ready',10,3+9*random())}
    for(const w of f.p.patrol||[]){
     const blocked=p=>f.nav.near(p[0],p[1],null,.62)||(f.p.keep6||[]).some(h=>Math.hypot(h[0]-p[0],h[1]-p[1])<1)
     let origin=w.q
     if(A36&&blocked(origin)){
      const score=p=>dsq(p[0]-w.q[0],p[1]-w.q[1])
      origin=f.p.walk.filter(p=>!blocked(p)).sort((a,b)=>score(a)-score(b))[0]||origin
     }
     const a=make(f,'patrol',origin);a.kind6=w.kind;a.assistant=w.assistant;if(!a.assistant||!eventTrip(a,true))walk(a)}
    f.visit36?.staff()
    f.staff=f.total
   }
   roles=active.length
   for(let f of Object.values(frames)){
    const many=Object.keys(frames).length>1,target=globalThis.Home38?.empty(f)?0:!many?count:f.b?Math.round(count*.53):count-Math.round(count*.53)
    f.partyCount29=parties&&f.p.auto&&typeof createParty29==='function'&&(f.visit36||['B1','1F','7F'].includes(f.key))?partyCount29(target):0
    if(A36&&parties)f.partyCount29=A36.groups(f,target,f.partyCount29)
    let left=target-f.partyCount29,guest=(q)=>{left--;return make(f,f.p.upper?.staffOnly?'employee':'guest',q)}
    // 15층 사무실: 책상 의자마다 한 사람씩 앉아서 시작(전체 인원의 셋에 하나까지, 사람 수는 그대로)
    if(f.key==='15F'&&f.p.upper?.staffOnly&&!many){let n=Math.min(deskSeats(f).length,Math.round(left*.36));for(const v of deskSeats(f)){if(n<=0||left<=0)break;if(v.owner||f.nav.near(v.q[0],v.q[1],null,.5))continue;const a=guest(v.q);book(a,v);stop(a,'sit',11,60+random()*420);n--}}
    if(f.p.auto)for(const s of f.desks)if(random()<.7&&left>0){const a=guest(s.seat);book(a,s);timed(a,'consult',11,s.agent);a.preseated=true;a.todo=1}
    if(f.p.auto){// 문 연 뒤 한창때 모습에서 시작: 앉아 먹는 사람 · 둘러보는 사람 · 걷는 사람
     for(let j=f.b?Math.floor(Math.min(target*(globalThis.Home38?.meal(f)??(f.p.meal36?.80:.66)),f.open.length*(f.p.meal36?.84:.5))):0;j>0&&left>0;j--){let v=freeSlot(f.open,f.nav,0,0);if(!v)break;let a=guest(v.q);book(a,v);if(v.shop?.table)a.s=v.shop;a.ate=true;a.chain=63;stop(a,'eat',18,3+random()*gTime('eat')*(f.open.length>=60?2.4:1)/* 처음 앉혀 둔 사람이 한꺼번에 일어나지 않게 넓게 */);a.since=-1}
     if(f.audience&&f.p.upper.performance.live!==false)for(let i=Math.floor(f.audience.length*(f.p.upper.performance.live?.68:.41));i>0&&left>0;i--){
       const v=freeSlot(f.audience,f.nav,0,0);if(!v)break
       const a=guest(v.q);book(a,v);a.showEnd=f.p.upper.performance.end;a.lastShow=a.showEnd+9
       a.preseated=true;takeShowSeat(a)
     }
     if(f.film)f.film.start=target
     if(f.film&&!A36?.leave(f)){who6=null
      const sit=(l,n,fn)=>{for(let i=0;i<n&&left>0;i++){const v=freeSlot(l,f.nav,0,0);if(!v)break;const a=guest(v.q);book(a,v);fn(a);a.film9=a.due+40}}
      sit(f.film.seats,f.film.want-1,a=>{stop(a,'sit',11,10+random()*200);a.preseated=true});sit(f.film.stand,f.film.near,a=>stop(a,'look',19,4+random()*40))}
     if(f.outing)for(let i=Math.floor(f.outing.length*.27);i>0&&left>0;i--){const v=freeSlot(f.outing,f.nav,0,0);if(!v)break;const a=guest(v.q);book(a,v);stop(a,'sit',11,6+random()*70);a.preseated=true}
     if(f.p.upper){
       const available=Math.floor(left*.50)
       for(let j=0;j<available;j++){
         const e=eventSpot(f,false,0,0,true);if(!e)break
         const a=guest(e.v.q);book(a,e.v);eventStart(a,e.c,true)
       }
     }
     for(let j=Math.floor(left*(f.p.upper?.21:.55));j>0&&left>0;j--){
       let v=(f.p.retail&&freeSlot(pickRoom(f).places,f.nav,0,0))||freeSlot(f.visits,f.nav,0,0);if(!v)break;let a=guest(v.q),q=f.rooms.find(r=>r.room===v.room);book(a,v);a.trip={room:v.room,tills:q.tills,left:~~(random()*3),buy:random()<.72};stop(a,'look',19,.25+random()*gTime('look'))}
    }else
    for(let s of f.shops){
     let k=(count<100?+(s===f.shops[0])*2+1:f.b?3+~~(random()*3):s.id==='B5'?5:1+~~(random()*4))
     for(let i=0;i<Math.min(s.queue.length,k)&&left>0;i++){
      let a=guest(s.queue[i]);a.s=s;s.fifo.push(a);a.chain=1;stop(a,'line')
     }
     lineTick(s)
    }
    if(count>=100&&!f.p.auto){
     for(let s of f.desks){
      let a=guest(s.seat);book(a,s);timed(a,'consult',11,s.agent);a.preseated=true
     }
     for(let o of f.pairs.slice(0,f.b?7:12)){
      let dt=.1+gTime('chat')
      for(let p of o.pair){let a=guest(p);o.list.push(a);a.pair=o;stop(a,'chat',15,dt)}
     }
     let full=f.b?f.open:f.visits,slots=Math.floor(target*(f.b?.42:.35))
     for(let j=0;j<slots&&left>0;j++){
       let v=freeSlot(full,f.nav,0,0);if(!v)break
       let a=guest(v.q);book(a,v)
       if(f.b){stop(a,'eat',18,3+random()*gTime('eat')*(f.open.length>=60?2.4:1)/* 처음 앉혀 둔 사람이 한꺼번에 일어나지 않게 넓게 */);a.since=-1}
       else stop(a,'look',19,.25+random()*gTime('look'))
     }
    }
    for(let portal of f.moves){
      if(left<=0)break
      if(globalThis.Home38?.reserve(f,portal)||!portal.into||f.nav.inWC38(...portal.into.slice(0,2))||f.nav.near(portal.into[0],portal.into[1],null,f.p.retail?.76:.84))continue // 먼저 선 사람 위에 겹쳐 세우지 않음
      let a=guest(portal.into);walk(a)
    }
    while(left>0){
      let spot=A36?.origin?.(f,left,random);if(spot&&f.nav.nearest(spot[0],spot[1],.3)<0)spot=null/* 비어 있어도 길에 안 이어진 칸이면 안 됨: 10층 손님 100이 막힌 틈(267,-17)에서 태어나 10분 내내 갇힘 */;spot||=globalThis.Audit37?.startCell(f,left)
      if(spot&&!f.nav.inWC38(spot[0],spot[1])){const next=guest(spot);decide(next,'arrive');continue}
      if(globalThis.Audit38B){
        f.wait38={count:left,feed(){
          const spot=globalThis.Audit38B.queueCell(f,left)
          if(!spot||f.nav.inWC38(spot[0],spot[1]))return
          const next=guest(spot);decide(next,'arrive');this.count=left
        }}
        break
      }
      let i=~~(random()*f.nav.N),x=f.nav.X[i],y=f.nav.Y[i]
      if(f.nav.privy[i]||f.nav.sealed?.[i]||f.nav.inWC38(x,y)||!f.nav.free(x,y,.39)||f.nav.near(x,y,null,.84))continue
      let a=guest([x,y,random()*TAU]);decide(a,'arrive')
    }
   }
 }
 // 가려진 사람도 자리·의자·계산·물건 시각은 계속 따라간다.
 // 화면에 들어온 첫 프레임에는 배치가 뼈를 읽기 전에 그 사람만 바로 푼다.
 let focusStamp=0,lastAlpha=0
 function focus29(f,list){
   focusStamp++
   for(let i=0;i<list.length;i++){
     const a=list[i]
     if(a.f!==f)continue
     a.focus29=focusStamp
     if(a.cold29){interpolatePerson(f,a,0,lastAlpha);globalThis.Audit39?.reface?.(a,clock)}
   }
   f.party29?.visible(list)
   home38?.face(list,true)
 }
 // part(나눠 셈하기, rest26.js Flow48): 몇 장에 걸쳐 사람을 나눠 잇고, 서로 견주는 셈은 마지막 몫에
 function interpolate(f,dt,alpha,part=null){
   lastAlpha=alpha;if(S9)S9.alpha=alpha
   const from=part?Math.floor(active.length*part.i/part.of):0,to=part&&part.i<part.of-1?Math.floor(active.length*(part.i+1)/part.of):active.length
   // 논리 좌표·예약은 8 Hz 그대로. 화면 밖의 정지 자세는 걸음당 한 번만,
   // 이동 중에는 두 좌표만 보간한다. 새로 보이는 사람은 focus29에서 즉시 푼다.
   for(let i=from;i<to;i++){
     const a=active[i]
     if(a.f!==f)continue
     if(a.trolley7)a.armr7=a.arm7p+arc(a.arm7-a.arm7p)*alpha
     if(!focusStamp||a.focus29===focusStamp||a.cart7||a.act7||a.hand8||a.tuck6||a.target||a.seat9){
       interpolatePerson(f,a,dt,alpha)
       continue
     }
     if(a.cold29&&a.coldStep31===step&&a.coldGoal31===a.goal&&a.ra===a.a&&a.coldSeat31===a.chair){
       if(a.px!==a.x||a.py!==a.y||a.rx!==a.x||a.ry!==a.y){
         a.rx=lerp(a.px,a.x,alpha);a.ry=lerp(a.py,a.y,alpha)
       }
       continue
     }
     a.rx=lerp(a.px,a.x,alpha);a.ry=lerp(a.py,a.y,alpha);a.ra=a.a
     a.cold29=true;a.coldStep31=step;a.coldGoal31=a.goal;a.coldSeat31=a.chair
     a.sit4=a.chair>=0&&(!a.goal||a.sat9===a.chair)?1:0;stand9(a)
     a.walk=a.goal?1:0
   }
   if(to<active.length)return
   // 보간 중 운반자의 몸만 늦게 돌면 쟁반이 옆 사람을 스친다.
   // 모두의 표시 위치가 나온 뒤, 몸을 틀 수 있는 가장 가까운 각도를 택한다.
   // 의자를 돌아 나오며 옆으로 비켜 그린 두 사람이 서로 파고들면, 둘 다 계산한 자리(서로 0.5 m 밖)로 되돌림
   if(f.p.retail||f.p.upper)for(const a of active){
     if(a.f!==f||a.sit4>.3||!(a.chair>=0||a.pull4))continue
     for(const b of active)if(b!==a&&b.f===f&&dsq(b.rx-a.rx,b.ry-a.ry)<.1764)for(const q of [a,b]){const x=lerp(q.px,q.x,alpha),y=lerp(q.py,q.y,alpha);if(f.nav.free(x,y,f.nav.tight(x,y,q.chair)?.165:.19,q.chair)){q.rx=x;q.ry=y}}
   }
   if(f.p.upper||f.key==='7F')for(const a of active){
     if(a.f!==f||!a.tray||a.sit4>=.3)continue
     const near=[]
     for(const b of active)if(b.f===f&&a!==b&&b.sit4<.3&&dsq(b.rx-a.rx,b.ry-a.ry)<.81)near.push(b)
     if(!near.length)continue
     const free=t=>{
       const x=a.rx+.4*Math.sin(t),z=a.ry+.4*Math.cos(t)
       for(const b of near)if(dsq(x-b.rx,z-b.ry)<.31*.31)return false
       return true
     }
     const base=a.ra,mv=!!a.goal
     if(free(base))continue
     for(let i=1;i<=(mv?9:72);i++){// 걷는 중에는 22도까지만 틂(더 틀면 옆걸음이 됨)
       const r=i*PI/72
       if(mv&&Math.abs(arc(base+r-a.a))>.4&&Math.abs(arc(base-r-a.a))>.4)break
       if(free(base+r)&&(!mv||Math.abs(arc(base+r-a.a))<=.4)){a.ra=base+r;break}
       if(free(base-r)&&(!mv||Math.abs(arc(base-r-a.a))<=.4)){a.ra=base-r;break}
     }
   }
 }
 function interpolatePerson(f,a,dt,alpha){
    if(a.cold29){a.motion4=null;a.cold29=false}
    let x=lerp(a.px,a.x,alpha),y=lerp(a.py,a.y,alpha)
    // The logical timetable is untouched. Begin rising before the reservation
    // expires. No incoming queue state can zero a partly seated pose.
    const s9=a.seat9,on9=!!s9||!a.stool&&a.sat9>=0&&a.chair===a.sat9 // 대본대로 앉고 일어남
    const seated=on9||a.state==='eat'||a.state==='consult'||a.state==='sit'||a.state==='menu'||a.state==='billWait'
    // Two independent timelines: flex the spine before loading/unloading the seat.
    // One timer drives both feet, hip, arms, head and the visual chair offset.
    const arrival=seated?(a.since<0||a.preseated&&a.since===0||a.stool?99:Math.max(0,clock-(a.sat6??a.since))):99 // sat6 = 앉아서 주문하는 식당: 음식이 와도 앉은 채 이어짐
    const stay=a.state==='menu'||a.s?.table&&seated&&a.s.fifo.length+a.s.approach>=a.s.queue.length // 음식 기다림·계산 줄이 참: 안 일어남
    const leftSeat=a.stool||stay?99:seated?Math.max(0,a.due-clock):99
    const down=ramp4((arrival-.043)/1.12),up=ramp4((leftSeat-.126)/1.37)
    const sit=s9?lerp(s9.sit0,s9.sit1,alpha):on9||a.stool?1:seated?Math.min(down,up):0
    const foldDown=ease4(arrival/.55)*ease4((1.18-arrival)/.55)
    const foldUp=ease4((1.64-leftSeat)/.535)*ease4((leftSeat-.06)/1.022)
    a.fold5=seated?Math.max(foldDown,foldUp):0
    a.free5=seated?Math.max(ease4((1.31-arrival)/.42),ease4((1.88-leftSeat)/.38)):0
    a.left6=leftSeat;a.lift5=seated&&leftSeat<1.65
    a.exit5=seated?foldUp:0
    a.back5=seated?foldDown:0
    if(on9){const k=s9?.fold||0,up9=s9?.way==='out';a.fold5=k*.8;a.free5=s9?1:Math.max(0,1-(clock-(a.freeAt9??-9))/.4);if(s9)a.freeAt9=clock;a.lift5=false;a.left6=99;a.exit5=up9?k:0;a.back5=0}
    if(on9||!a.motion4||dt>GAP6||clock-a.motion4.t>GAP6)a.sit4=sit
    else a.sit4+=clamp(sit-a.sit4,-1.14*dt,1.10*dt)
    if(a.wheel36){a.sit4=1;a.pose=11;a.walk=0;a.seatH=.47}
    if(a.state==='returnWait'&&a.sit4<.01)a.pose=14
    // A physical chair cannot share the standing footprint. Only the visual
    // path ducks around its edge. The booked anchor and business clock stay put.
    let j=a.chair>=0?a.chair:a.pull4?.index
    if(on9){a.pull4=null;if(f.p.upper)a.seatH=f.p.upper.chairs[a.chair]||.45;else if(f.p.seatH&&!a.stool)a.seatH=f.p.seatH[a.chair]||.451}
    else if(j>=0){
       if(f.p.upper)a.seatH=f.p.upper.chairs[j]||.45
       else if(f.p.seatH&&!a.stool)a.seatH=f.p.seatH[j]||.451
       let q=f.src.chairs[j],si=Math.sin(q[2]),co=Math.cos(q[2])
       let dx=x-q[0],dz=y-q[1],edge=dx*co-dz*si,back=-dx*si-dz*co
       let distance=Math.hypot(dx,dz)
       if(distance<1.01){
         if(!a.pull4||a.pull4.index!==j)a.pull4={index:j,side:edge<0?-1:1}
         const o=a.pull4,s=a.sit4
         if(seated&&s>.95)o.side=0
         if(f.p.upper&&!a.stool){
          const pos=(u,v)=>[q[0]+co*u+si*v,q[1]-si*u+co*v]
          const valid=(u,v)=>{
           const [l,r]=pos(u,v)
           return f.nav.free(l,r,.18,j)&&!f.nav.inWC38(l,r)&&!f.nav.near(l,r,a,.42)&&
             f.nav.line(q[0],q[1],l,r,.16,j)
          }
          if(s>.95)o.stand38=null
          if(!o.stand38&&(seated||distance<.7)){
           const k=edge<0?-1:1
           const opts=[[0,.50],[k*.18,.48],[-k*.18,.48],[k*.45,.26],[-k*.45,.26],[k*.51,.06],[-k*.51,.06]]
           o.stand38=opts.find(v=>valid(...v))
          }
          if(o.stand38){
           const [u,v]=o.stand38
           const w=ease4((1.01-distance)/.54)*ease4((.92-s)/.80)
           const [l,r]=pos(u,v),tx=lerp(x,l,w),tz=lerp(y,r,w)
           if(f.nav.free(tx,tz,.163,j)&&!f.nav.near(tx,tz,a,.393)&&f.nav.line(x,y,tx,tz,.16,j)){x=tx;y=tz}
          }
         }
         if(!o.side&&!seated&&a.goal)o.side=(a.goal[0]-x)*co-(a.goal[1]-y)*si<0?-1:1
         const away=ease4((1.01-distance)/.33)
         const side=o.side*away*ease4((.74-s)/.68)
         const lateral=-side*.115
         const depth=away*(.032+.36*ease4((.91-s)/.68))
         o.dx=co*lateral-si*depth;o.dz=-si*lateral-co*depth
         const around=f.b&&!f.p.upper?side*ease4((back-.067)/.25)*Math.max(0,.19-Math.abs(edge))*ease4((edge*o.side+.12)/.12):0
         x+=co*around;y-=si*around
       }else a.pull4=null
    }
    if(a.cart7)X.walk(a,dt,alpha,clock);else updateMotion(a,x,y,dt,alpha,clock)
    if(on9&&a.foot&&(a.seatH||0)>.58)for(const v of a.foot)v.h=(a.seatH-.45)*.35*a.sit4 // 높은 의자: 발을 발걸이에 올림(전에는 바닥까지 뻗은 허벅지가 앉는 판을 뚫음)
    if(!globalThis.People40||!a.cart7)globalThis.Audit38B?.checkoutPose(a,clock)
    if(a.pram6&&!a.wc33)f.family6.draw(a,alpha)
    if(f.p.retail||f.p.upper||f.key==='1F'){
      // 렌더 보간이 급회전 때 벽 안쪽으로 지름길을 만들거나 뒤 손님과 겹치지 않게 제한.
      const dx=a.rx-x,dz=a.ry-y,d=Math.hypot(dx,dz),r=f.nav.tight(x,y,j)?.165:.19
      const gain=d>.045?.045/d:1
      if(f.nav.free(x+dx*gain,y+dz*gain,r,j,!!a.slide9)){a.rx=x+dx*gain;a.ry=y+dz*gain}
      else {a.rx=x;a.ry=y}
      // 앉을 자리를 바꾸는 한 걸음에는 이전·다음 의자의 경계가 바뀐다.
      // 보간을 끝낸 위치에서 다시 확인하고, 남은 공간 안으로만 보정한다.
      const owner=a.chair>=0?a.chair:a.pull4?a.pull4.index:-1
      const clear=(u,v)=>f.nav.free(u,v,f.nav.tight(u,v,owner)?.165:.19,owner,!!a.slide9)
      if((f.key==='2F'||f.key==='1F')&&a.goal&&a.walk>.15&&owner<0&&!a.seat9&&!a.cart7&&!a.wc33){
       const n=f.nav,u=Math.cos(a.ra),v=-Math.sin(a.ra)
       const free=(x,y)=>n.free(x,y,.195)&&n.free(x+u*.196,y+v*.196,.071)&&n.free(x-u*.196,y-v*.196,.071)
       if(!free(a.rx,a.ry))for(const k of [.026,-.026,.052,-.052,.079,-.079]){
        const xx=x+u*k,zz=y+v*k
        if(free(xx,zz)&&n.line(x,y,xx,zz,.17)&&!n.near(xx,zz,a,.487)){a.rx=xx;a.ry=zz;break}
       }
      }
      if(!clear(a.rx,a.ry)){
        let found=false
        for(const radius of [0,.01,.02,.03,.04,.048]){
          for(let k=0;k<16;k++){
            const u=x+radius*Math.cos(k*PI/8),v=y+radius*Math.sin(k*PI/8)
            if(clear(u,v)){a.rx=u;a.ry=v;found=true;break}
          }
          if(found)break
        }
        // 소유권이 넘어가거나 의자를 돌아나갈 때도 실제 이동 선분 안에서만 전진.
        if(!found&&(f.p.upper||f.key==='1F'))for(let k=1;k<=20;k++){
          const u=lerp(x,a.x,k/20),v=lerp(y,a.y,k/20)
          if(clear(u,v)&&!f.nav.near(u,v,a,.446)){a.rx=u;a.ry=v;break}
        }
      }
    }
    if(a.foot&&!a.homeBody38)holdFeet(a) // 자리를 고쳐 잡은 뒤에도
    // 바닥이 조금 높은 곳(8층 하늘 마당의 비탈·쉼터): 선 자리의 바닥 높이만큼 몸을 올림. 비탈은 서쪽·동쪽 높이 사이를 고르게
    if(f.p.rise){a.lift6=0;for(const [x0,z0,x1,z1,h0,h1] of f.p.rise)if(a.rx>=x0&&a.rx<=x1&&a.ry>=z0&&a.ry<=z1){a.lift6=lerp(h0,h1,(a.rx-x0)/(x1-x0));break}}
    const c=a.motion4
    const mode=beat6(a,clock)
    if(a.state==='serve'&&a.job){
       const guest=roster[a.job.for-1]
       if(!guest.service6||guest.service6.start!==a.since)
         guest.service6={start:a.since,end:a.due+.35,who:a}
    }
    if(c.mode!==mode){
      c.poseStart=clock
      c.duration=mode===22||mode===19?.25:mode===18||mode===16?.4:.30
      if(!c.channels){
        c.channels=Float64Array.from(poses[mode].flat())
        c.from=c.channels.slice()
      }else c.from.set(c.channels)
      c.mode=mode
    }
    a.pose=mode
    const t=ease4((clock-c.poseStart)/c.duration)
    if(c.lastMix!==1||t!==1){
      const p=poses[mode]
      for(let j=4;j<16;j++)c.channels[j]=lerp(c.from[j],p[j>>2][j&3],t)
    }
    c.lastMix=t
    if(a.target){
       const dur=Math.max(.01,a.due-a.since),t=clamp(clock-a.since,0,dur),u=t/dur
       const get=mode===20, transfer=a.state==='serve'?.81:.50
       const meet=dur*transfer
       const cue=clock-a.since+.104
       const ready=Math.min(.18,(meet+.104)*.29)
       if(!get){
         a.release5=a.since+meet
         a.both5=a.state.includes('pickup')
         a.parcel5=a.state.includes('bag')
       }
       const hold=mode===20||a.state==='serve'?.035:.006
       const exit=Math.max(.19,Math.min(get?.51:.46,dur-meet-hold-.015))
       // The trunk starts first. The object stays put through the shared frame.
       a.turn5=ease4(cue/Math.min(.30,meet*.64))*ease4((meet+Math.min(.55,dur-meet)-t)/Math.min(.46,dur-meet))
       const enter=ease4((cue-ready)/Math.max(.085,Math.min(.69,meet+.104-.107)-ready))
       const retract=ease4((t-meet-hold)/exit)
       a.offer5=enter*(1-retract)
       a.blend=enter*(1-ease4((t-meet-.026)/exit))
       a.handover=u
    }else{
       a.turn5=a.offer5=0
       a.handover=0;a.blend=seated?a.sit4*(1-a.free5):1
    }
    stand9(a) // 의자 밖에서는 무조건 선 자세(seats9.js)
 }
 const cut48=()=>!!globalThis.Flow48?.busy&&!gen48
 let owed=0,drawn=0,held48=0
 function advance(dt,key='B1',draw=true){
   if(!(dt>=0)||!isFinite(dt))return
   const part=draw&&draw.of?draw:null
   if(!(part?.i>0))home38?.resetPose()
   acc+=dt;held48+=dt
   {const F=globalThis.Flow48,cut=draw===false&&!!F?.on&&F.step===0&&!F.whole
    while(gen48||acc>=STEP){
     if(cut){F.busy=false;gen48||=tick48();if(!gen48.next().done){F.busy=true;return}gen48=null}
     else if(gen48){while(!gen48.next().done);gen48=null;if(F)F.busy=false}
     else tick()
     acc-=STEP
     if(cut&&acc>=STEP){F.busy=true;return} // 걸음이 남았으면 다음 장에
    }}
   if(cut48())globalThis.Flow48.busy=false
   dt=held48;held48=0 // 걸음을 나누는 동안 못 준 시간도 탈것·몸에게
   clock=Math.max(0,time+acc-STEP)
   if(riders.size||riders.length)for(const a of riders)rideStep(a,dt)
   owed+=dt // 안 그리고 보낸 시간도 몸·발에게 줌: 게임은 한 장이 0.25초를 넘으면 나눠 부르고 마지막 조각만 그려서, 발이 그 조각만큼만 가고 몸만 앞서 나가던 것(광수 12/27)
   if(part){if(!part.i){drawn=owed;owed=0}if(part.i<part.of-1){if(frames[key])interpolate(frames[key],drawn,acc/STEP,part);return}}
   if(draw&&frames[key]){if(!part){drawn=owed;owed=0}interpolate(frames[key],drawn,acc/STEP,part);globalThis.Audit39?.heading?.(active,frames[key],clock)}
   S9?.frame(clock)
   X?.frame(clock)
   W6?.frame(clock);outfit35?.frame(clock);for(const f of Object.values(frames))f.visit36?.frame(clock)
   home38?.face(active,false,dt,draw?drawn:dt)
   if(draw&&frames[key]){globalThis.People40?.finish(active,frames[key],clock,drawn);globalThis.Audit39?.calm?.(active,frames[key],clock)}
   if(draw)W6?.drawn() // 문이 '그려진 몸'을 보게(doors.js)
 }
 function report(){
   return {...stats,customers:stats.customers.size,clock:time,roles,count,ledger,all:roster.length,distinct:new Set(roster.map(a=>a.id)).size}
 }
 const S9=typeof createSeats9==='function'&&globalThis.NO9!==1?createSeats9({frames,active,arrive,retry,ground:GROUND6,rest:food?.rest9||null}):null // 앉고 일어나는 대본(seats9.js)
 X=ext?ext({D,P,frames,active,roster,stats,random,seed,go,stop,timed,decide,release,book,queue,nextInLine,checkOut,transfer,walk,look,untouch,idleStaff,freeSlot,inc,touch,can,gTime,get time(){return time},get clock(){return clock}}):null
 const W6=typeof createDoorways6==='function'&&Object.values(frames).some(f=>f.p.doors?.length)?createDoorways6({frames,active,riders,random,lift,ground:GROUND6,stop,go,walk,release,free:(a,q)=>a.f.nav.nearest(a.x,a.y,1.25)>=0&&!a.f.nav.near(a.x,a.y,a,.5)}):null // 문(doors.js)
 if(W6)for(const f of Object.values(frames))f.wayHold=W6.hold
 for(const f of Object.values(frames))f.visit36=globalThis.Outfit36?.make({f,active,go,make,stop,release,decide,book,leaveChair,touch,outfit35,hands:createHands(GROUND6)})
 const court38=globalThis.CourtRain38?.link?.({frames,active,sexOf,go,stop,walk,book,release,leaveChair,untouch,decide,get time(){return time},closing:f=>!!A36?.leave(f)})
 X?.setup();init();X?.init()
 if(A36?.consume)for(const a of active)if(a.f&&a.state==='stroll'&&a.y>12)A36.consume(a,a.f)
 food?.start({nine:S9,frames,active,roster,go,stop,make,rackLine,queue,release,leaveChair})
 // 출입구 손님과 미화 직원·반납대 카트가 차지한 자리를 먼저 비운다.
 for(const f of Object.values(frames))if(f.partyCount29)f.party29=createParty29(f,f.partyCount29,make,seed,kids)
 if(A36?.assign)for(const f of Object.values(frames))A36.assign(f,active)
 if(family)for(const f of Object.values(frames))f.family6=createFamily6(f,{make,go,stop,book,release,random,get time(){return time}})
 // 배치 자료에 남은 고정 지점까지 검사. 자리가 유효한 사람은 난수와 좌표 모두 유지.
 for(const a of active){
   const f=a.f,n=f?.nav
   const void38=f?.key==='12F'&&a.x>293.28&&a.x<306.72&&a.y< -43.75
   if(!n||a.wc33||(!void38&&!n.inWC38(a.x,a.y)))continue
   let d=Infinity,k=-1
   for(let i=0;i<n.N;i++){
     const x=n.X[i],z=n.Y[i],q=dsq(x-a.x,z-a.y)
     if(q>=d||n.privy[i]||n.inWC38(x,z,.3)||!n.free(x,z,.39)||n.near(x,z,a,.84))continue
     k=i;d=q
   }
   if(k<0)throw Error('첫 배치 가능 위치 없음 '+f.key+' '+a.id)
   n.remove(a);release(a);a.x=a.rx=a.px=n.X[k];a.y=a.ry=a.py=n.Y[k]
   a.chair=a.exitChair=-1;a.preseated=false;n.insert(a)
   if(a.role==='guest'||a.role==='employee')stop(a,'stroll',10,.1)
 }
 function refill36(s){
  if(!s||s.runner36||!A36?.service)return
  const a=active.find(a=>a.f&&A36.service(a.f,a,time,s)&&!a.restock36)
  if(a&&globalThis.Audit38B)return globalThis.Audit38B.pickStock(a,s,go)
  if(a){s.runner36=a;a.restock36=s;go(a,'stock36',[s.x,s.z,s.a,-1])}
 }
 function admit38(p){
   const f=frames['1F'],x=p.x,z=p.z,src=p.actor
   if(!f||!src||!Number.isFinite(x+z+p.angle)||!f.nav.free(x,z,.25)||f.nav.near(x,z,null,.57)||f.nav.nearest(x,z,.45)<0)return null
   if(roster.filter(a=>a.origin38).length>=32)return null
   const a=make(f,'guest',[x,z,p.angle,-1])
   for(const k of 'face6 sex stature seed build stride speed skin coat top bottom hair tint wear6 carry6 hasBag style work6 look34'.split(' '))if(src[k]!==undefined)a[k]=src[k]
   a.body6=src.body6||src.skin;a.origin38=p.id;a.origin37='street-'+p.id;a.name36=a.origin37
   a.hand6=null;a.k6=0;walk(a)
   return a
 }
 const home38=globalThis.Home38?.attach({frames,active,make,go,stop,board,queue,release,spawn,decide,walk,lift,updateMotion,buildNav,stats,riders,get time(){return time}})
 /* 층을 떠났다 돌아올 때 사람을 이어 놓는 부품(life27.js)이 쓰는 함수 */const life27={renew:a=>{const keep=a.identity36;a.identity36=null;a.packed36=a.bagContents36=null;dress(a,a.role,'A',random);person(a);a.carry6=carry?carry(a,false):null;a.identity36=keep},go,stop,timed,book,release,retry,spawn,walk,look,queue,transfer,bagged,idleStaff,returnTray,takeShowSeat,eventStart,seatBusy,deskSeats,idle9,food,shopAt:s=>s.f.shops.indexOf(s),order:(f,o)=>!A36||A36.order(f,o),gTime,random,touch,can,closing:f=>!!A36?.leave(f),late:f=>!!A36?.late?.(f),frames,get time(){return time}}
 return {life27,seats9:S9,home38,sexOf,admit38,outfit35,refill36,focus29,ext:X,ways:W6,frames,roster,active,advance,stats,ledger,get clock(){return clock},report,roles}
}
