// 밀고 가기: 카트(나중에 유모차·휠체어·청소 카트도 같은 부품). 길은 카트 가운데가 앞장서 찾고, 사람은 손잡이 뒤에 매달려 따라옴(끌려가는 점) → 카트가 먼저 돌고 사람이 뒤따라 돎.
// 한 걸음마다 카트 네모와 사람이 벽·매대·남과 겹치지 않는지 보고, 겹치면 그 걸음은 안 디딤. 뒤로 갈 일이면 사람이 제자리에서 카트를 돌림.
function createCarts6(o){
 const {S,f,T,H,X,cfg,moving,ground:G,F,run,wake,say,done,hand,rand,box,names,lanes,gone}=o,now=()=>o.now,nav=f.nav,{sin,cos,PI,min,max,abs,hypot,atan2,round,sign}=Math,L=cfg.L,carts=[],yards=[],api={}
 const arcOf=x=>atan2(sin(x),cos(x)),stat=api.stat={taken:0,back:0,hit:0,pivot:0,stuck:0,retry:{}}
 // The store-only runner can load push.js without the floor packs.
 const flags42=new URLSearchParams(globalThis.location?.search||'')
 const steer42=globalThis.People40?.on42??(flags42.get('people40')!=='0'&&flags42.get('people42')!=='0')
 const axial42=(dx,dz,w)=>abs(dx*cos(w)-dz*sin(w))<=hypot(dx,dz)*.373+1e-9
 // ───── 카트가 다니기 좋은 길: 좁은 데는 비싸게
 const cost=new Uint8Array(nav.N);for(let i=0;i<nav.N;i++){const x=nav.X[i],z=nav.Y[i];cost[i]=nav.free(x,z,.86)?0:nav.free(x,z,.66)?2:nav.free(x,z,.5)?6:nav.free(x,z,.4)?12:nav.free(x,z,.30)?20:28}
 // 안내 직원이 늘 서 있는 자리 옆은 카트가 못 돎(벽과 직원 사이 0.7 m 로 들어가 267초 걸림, 지하 1층 307,-42) → 길값을 올리고, 곧장 가는 줄도 그 옆은 안 씀
 const posts=(f.hosts||[]).filter(h=>h.q&&h.agent!==null).map(h=>h.q);for(let i=0;i<nav.N;i++)if(posts.some(q=>hypot(q[0]-nav.X[i],q[1]-nav.Y[i])<.86))cost[i]=28
 const byPost=(x,z,y,w)=>posts.some(q=>{const u=y-x,v=w-z,t=max(0,min(1,((q[0]-x)*u+(q[1]-z)*v)/(u*u+v*v||1))),d=hypot(x+u*t-q[0],z+v*t-q[1]);return d<.86&&d<hypot(x-q[0],z-q[1])-.02})
 const cache=new Map(),buckets=Array.from({length:32},()=>[])
 const N2={...nav,cost,cache,free:(x,y,r,c)=>nav.free(x,y,max(r,.29),c),line:(x,z,y,w,r,id)=>!byPost(x,z,y,w)&&nav.line(x,z,y,w,max(r||0,.29),id),flow(node){let q=cache.get(node);if(q)return q;q=distanceMap(nav.N,nav.links,nav.deg,cost,nav.X,nav.Y,buckets,node,nav.privy);if(cache.size>=160)cache.delete(cache.keys().next().value);cache.set(node,q);return q}}
 const R=routing(N2)
 // 카트 네모(0.56×0.97)와 사람이 그 자리에 들어가나
 function rect(x,z,yaw,m=0){const s=sin(yaw),c=cos(yaw);for(const u of [-.2,0,.2])if(!nav.free(x+s*u,z+c*u,.272+m))return false;for(const u of [-.475,.475])for(const v of [-.26,.26])if(!nav.free(x+s*u+c*v,z+c*u-s*v,.02+m))return false;return true}
 const bodyOk=(x,z)=>nav.free(x,z,.252)
 const mates=(a,x,z,yaw,bx,bz)=>{const tight=S.time<a.cart7.pass7,lim=tight?.435:.51;const s=sin(yaw),c=cos(yaw),t=(p,q,r,px,pz)=>{const n=nav.near(p,q,a,.57);return n&&(!tight&&(n.ghost||n.cart7)||hypot(n.x-p,n.y-q)<(n.ghost||n.cart7?r:max(r,.506)))&&hypot(n.x-p,n.y-q)<hypot(n.x-px,n.y-pz)+1e-6};const k=a.cart7;return t(x,z,lim,k.x,k.z)||t(x+s*.27,z+c*.27,lim,k.x+sin(k.yaw)*.27,k.z+cos(k.yaw)*.27)||t(x-s*.2,z-c*.2,lim,k.x-sin(k.yaw)*.2,k.z-cos(k.yaw)*.2)||t(bx,bz,.54,k.bx,k.bz)}
 // 남이 피해 갈 자리표: 카트 코·꼬리(와 사람). 임자(master)는 자기 것을 안 봄
 function ghosts(k,a){for(const g of k.g){g.master=a||k.own||k;g.stamp=a?a.stamp:0}
  const s=sin(k.yaw),c=cos(k.yaw),P=a?[[k.x+s*.27,k.z+c*.27],[k.bx,k.bz]]:[[k.x+s*.24,k.z+c*.24],[k.x-s*.24,k.z-c*.24]]
  P.forEach((p,i)=>{const g=k.g[i];g.px=g.x??p[0];g.py=g.y??p[1];g.x=p[0];g.y=p[1];nav.insert(g)})}
 const unghost=k=>{for(const g of k.g){nav.remove(g);g.x=g.y=undefined}}
 const back=(p,yaw,d)=>[p[0]-sin(yaw)*d,p[1]-cos(yaw)*d]
 const ghost=()=>({ghost:1,role:'ghost',tray:false,a:0,bin:-1,park:null,born:-1})
 function make(where,x,z,yaw){const q=T.seed('cart',where),k={kind:'cart',cap:9,items:[],load:[],where:'cart:'+q.id,q,x,z,yaw,px:x,pz:z,pyaw:yaw,bx:0,bz:0,g:[ghost(),ghost()],roll:0};k.obj=moving.add('B01_market_cart',{x,z,y:G,yaw,r:.9});carts.push(k);return k}
 const place=(k,x,z,yaw)=>{k.x=k.px=x;k.z=k.pz=z;k.yaw=k.pyaw=yaw;Object.assign(k.obj,{x,z,yaw,y:G})}
 // ───── 붙잡기·놓기
 function hold(a,k){// 사람이 손잡이 뒤에 서 있음 → 카트를 잡음
  if(globalThis.People40)k.follow40=null
  k.bx=k.bpx=a.x;k.bz=k.bpz=a.y;k.yaw=k.pyaw=atan2(k.x-a.x,k.z-a.y);k.trail30=[];k.anchor30=null;k.undo30=0;k.plan8=null;k.next8=false;k.rest8=k.try8=k.in8=0;k.remain31=k.phase31=0;k.ease=0;k.px=k.x;k.pz=k.z
  // A script may attach the cart after interpolation. Keep the grip and
  // basket in the same pose from the very first frame.
  if(steer42){
   k.steer42=true
   a.ra=a.face38=k.yaw
   if(globalThis.People40)k.follow40={length:L,w:k.yaw,visible:k.yaw,offset:0}
   k.obj.x=a.rx+sin(k.yaw)*L;k.obj.z=a.ry+cos(k.yaw)*L;k.obj.yaw=k.yaw
  }
  a.park7=null;a.cart7=k;k.by=k.own=a;a.x=a.px=k.x;a.y=a.py=k.z;a.a=a.pa=k.yaw;a.route7={move:mover};a.speed7??=a.speed;a.speed=min(a.speed7,cfg.cartSpeed);a.lane7=a.lane6;a.lane6=0;nav.insert(a);ghosts(k,a);a.own7=null;a.field=null}
 api.leave=a=>{const k=a.cart7;if(!k)return;a.cart7=null;a.park7=k;k.by=null;a.x=a.px=k.bx;a.y=a.py=k.bz;a.a=a.pa=k.yaw;a.route7=null;a.speed=a.speed7??a.speed;a.lane6=a.lane7;a.field=null;nav.insert(a);k.px=k.x;k.pz=k.z;k.pyaw=k.yaw;k.ease=now()+.6;ghosts(k,null);a.own7=null;if(a.hold6)a.hold6=null}
 const NUDGE=[[0,0],[-.055,0],[.055,0],[0,.028],[0,-.028],[-.045,.028],[-.045,-.028],[.045,.028],[.045,-.028]] // 옆으로는 조금만(크면 옆걸음)
 // 카트가 22초 동안 같은 반경 안에서 재탐색만 할 때. 기존에 지나온
 // 궤도가 이미 막혔다면 손잡이도 함께 옮길 수 있는 짧은 우회로를 찾는다.
 // 여섯 방향씩 검사한다. 이동 때는 매번 현재 이웃과 다시 대조한다.
 function clear31(a,k,x,z,w){
   const bx=x-sin(w)*L,bz=z-cos(w)*L
   return nav.free(x,z,.271)&&nav.free(bx,bz,steer42?.252:.225)&&rect(x,z,w)&&
     !nav.near(x,z,a,.512)&&!nav.near(bx,bz,a,.515)&&!mates(a,x,z,w,bx,bz)
 }
 function yield31(a,k){
   if(!k.remain31){
     let best=0
     const start=k.phase31||0
     k.phase31=(start+1)%4
     for(let j=start%2;j<24;j++){
       if(steer42&&j%12)continue
       const angle=k.yaw+j*PI/12,dx=.065*sin(angle),dz=.065*cos(angle);if(abs(sin(j*PI/12))>.3)continue
       for(let h=-1;h<=1;h++){
         if((globalThis.People40||steer42)&&h)continue
         const w=arcOf(k.yaw+h*.065)
         if(!clear31(a,k,k.x+dx/2,k.z+dz/2,k.yaw+h*.0325))continue
         for(let m=1;m<=14;m++){
           if(!clear31(a,k,k.x+dx*m,k.z+dz*m,w))break
           const score=m-.2*abs(h)+.09*abs(cos(angle-w))
           if(score>best){best=score;k.dx31=dx;k.dz31=dz;k.w31=w;k.remain31=m}
         }
       }
     }
     if(!best)return false
   }
   const x=k.x+k.dx31,z=k.z+k.dz31,w=k.w31
   if(!clear31(a,k,x,z,w)){k.remain31=0;return false}
   k.how6='비킴31';k.remain31--;k.undo30=0;k.back29=0;k.spin7=0
   k.x=a.x=x;k.z=a.y=z;k.bx=x-sin(w)*L;k.bz=z-cos(w)*L;k.yaw=a.a=w
   nav.insert(a);ghosts(k,a);a.via=null;a.frozen=0
   stat.yield31=(stat.yield31||0)+1
   return true
 }
 // 카트끼리 마주쳤을 때의 규칙 하나(12/29, 자리마다 따로 막던 것 대신):
 //  ① 좁은 데(둘레 1.05 m 가 안 빔)에 먼저 들어온 카트가 우선. 세워 둔 카트는 안 비키므로 늘 이쪽이 양보
 //  ② 양보하는 카트는 5초 막히면 제가 지나온 길을 거꾸로 2.4 m(또는 넓은 데까지) 물러난 뒤 다른 데로 감
 //  ③ 누구든 9초 넘게 제자리면 조금 물러나고 다른 데로 감. 앞쪽·뒤쪽을 번갈아 고름
 const wide8=(x,z)=>nav.free(x,z,1.05)
 function meet8(a,k,held){
  if(wide8(k.x,k.z))k.in8=0;else if(!k.in8)k.in8=S.time
  if(k.undo30||S.time<(k.rest8||0))return
  let other=null,bd=2.1;for(const c of carts){if(c===k||!c.own)continue;const d=hypot(c.x-k.x,c.z-k.z);if(d<bd){bd=d;other=c}}
  const give=other&&(!other.by||!!other.in8&&(!k.in8||other.in8<k.in8||other.in8===k.in8&&other.own.id<a.id))
  if(!(held>=5&&give||held>=9))return
  const L8=k.trail30,far=give?2.4:1.2;let j=L8.length-1
  while(j>0&&hypot(k.x-L8[j].x,k.z-L8[j].z)<far&&!(give&&hypot(k.x-L8[j].x,k.z-L8[j].z)>1&&wide8(L8[j].x,L8[j].z)))j--
  k.undo30=max(0,L8.length-j);k.back29=0;k.rest8=S.time+6;k.turn8=!k.turn8;stat.give8=(stat.give8||0)+1
  k.next8=true;if(!k.undo30)divert8(a,k)
 }
 //  ④ 4초 막히면 먼저 앞뒤로 밀고 손잡이 자리에서 돌리는 차례를 1.2 m 앞까지 미리 풀어 봄(지금 둘레 사람·벽 그대로). 풀리면 그대로 디딤. 안 풀리면 ②③
 const pose8=(a,x,z,w)=>{const X=x+sin(w)*L,Z=z+cos(w)*L;return bodyOk(x,z)&&nav.free(X,Z,.271)&&rect(X,Z,w)&&!mates(a,X,Z,w,x,z)}
 function solve8(a,k){
  const g=a.goal,node=g.node??nav.nearest(g[0],g[1],1.25);if(!(node>=0))return null
  const F8=N2.flow(node),val=(x,z)=>{const i=nav.ids[nav.grid(x,z)];return i>=0?F8[i]:65535},x0=k.x,z0=k.z,v0=val(x0,z0)
  const open=[{x:k.bx,z:k.bz,w:k.yaw,c:0,f:0,p:null,m:0}],seen=new Set()
  for(let n=0;n<900&&open.length;n++){
   let b=0;for(let i=1;i<open.length;i++)if(open[i].f<open[b].f)b=i
   const q=open[b];open[b]=open[open.length-1];open.pop()
   const id=round(q.x/.09)+','+round(q.z/.09)+','+round(arcOf(q.w)/.2);if(seen.has(id))continue;seen.add(id)
   const X=q.x+sin(q.w)*L,Z=q.z+cos(q.w)*L,v=val(X,Z)
   if(q.m===1&&hypot(X-x0,Z-z0)>1.2&&(v<v0||v0===65535)){const out=[];for(let s=q;s.p;s=s.p)out.push([s.x,s.z,s.w],s.mid);return out.reverse()}
   for(const [m,d,t,cost] of [[1,.07,0,1],[2,-.06,0,1.8],[3,0,.1,1.3],[4,0,-.1,1.3]]){
    const w1=q.w+t,mid=[q.x+sin(w1)*d,q.z+cos(w1)*d,w1],w2=q.w+2*t,x=q.x+2*sin(w2)*d,z=q.z+2*cos(w2)*d
    if(hypot(x-k.bx,z-k.bz)>2.6||!pose8(a,...mid)||!pose8(a,x,z,w2))continue
    const c=q.c+cost+(q.m&&q.m!==m?.8:0),V=val(x+sin(w2)*L,z+cos(w2)*L);open.push({x,z,w:w2,c,f:c+(V===65535?40:V-v0)*.9,p:q,m,mid})
   }
  }
  return null
 }
 function divert8(a,k){
  k.next8=false;const st=a.state
  if(st==='xCartBack'){a.tries7=(a.tries7||0)+1;a.rowMissN7=2;a.rowMiss7=a.row7;api.giveBack(a)}
  else if(st==='stroll'||st==='xPark'||st==='browse'){if(a.touch7)S.untouch?.(a);S.release(a);X.roam(a)}
 }
 function mover(a){const k=a.cart7;if(hypot(k.x-a.x,k.z-a.y)>1e-6){stat.off=(stat.off||0)+1;stat.offAt=[a.id,a.state,+(k.x-a.x).toFixed(2),+(k.z-a.y).toFixed(2)];a.x=k.x;a.y=k.z;nav.insert(a)}
if(a.frozen>1.4||a.blocked>3)for(const y of lanes){const c=y.cash;if(c.state==='xLook'&&hypot(c.x-a.x,c.y-a.y)<1.3&&c.act7&&S.time<c.act7.T.end-.6&&c.act7.T.grab<S.time){c.act7.T.end=c.act7.T.drop=S.time;c.flee7=[a.x,a.y]}} // 앞줄 맞추던 직원이 길을 비켜 줌
  const ox=a.x,oy=a.y,oa=a.a,fz=a.frozen;k.t7=S.time;k.px=k.x;k.pz=k.z;k.pyaw=k.yaw;k.bpx=k.bx;k.bpz=k.bz
  // 회전할 곳이 없는 막다른 틈. 최근 통과한 자세를 거꾸로 한 걸음씩 따른다.
  // 장부·목적지·정체 판정에는 손대지 않는다. 뒤에 새로 사람이 들어오면 멈춘다.
  const path=k.trail30,prev=path[path.length-1],anchor=k.anchor30
  if(!anchor||hypot(ox-anchor.x,oy-anchor.z)>.39)k.anchor30={x:ox,z:oy,t:S.time}
  else if(!k.undo30&&S.time-anchor.t>=18&&path.length&&!k.next8){
    let j=path.length-1
    while(j>0&&hypot(ox-path[j].x,oy-path[j].z)<1.08)j--
    k.undo30=path.length-j;k.back29=0
    stat.retrace=(stat.retrace||0)+1
  }
  const held8=k.anchor30?S.time-k.anchor30.t:0
  if(!k.plan8)meet8(a,k,held8);if(a.cart7!==k||!a.goal)return false
  if(k.next8&&!k.undo30){divert8(a,k);return false}
  if(k.plan8){const q=k.plan8[0]
   if(!q||k.wait8>10){k.plan8=null;k.wait8=0}
   else if(pose8(a,...q)){k.plan8.shift();k.wait8=0;k.undo30=0;k.how6='풀이';step(a,k,...q);a.frozen=a.blocked=0;a.via=null;return false}
   else{k.wait8++;a.frozen=fz;return false}}
  if(held8>=4&&!k.undo30&&!(S.time<k.try8)){k.try8=S.time+2.5;const L8=solve8(a,k);stat[L8?'solve8':'fail8']=(stat[L8?'solve8':'fail8']||0)+1;if(L8){k.plan8=L8;k.wait8=0;return false}}
  k.how6='앞으로'
  if((k.remain31||anchor===k.anchor30&&S.time-anchor.t>=22)&&yield31(a,k))return false
  if(k.undo30&&prev){
    const {x,z,yaw,bx,bz}=prev
    if((!steer42||axial42(bx-k.bx,bz-k.bz,k.yaw)&&axial42(bx-k.bx,bz-k.bz,yaw))&&
       (!globalThis.People40||People40.axial(bx-k.bx,bz-k.bz,yaw))&&hypot(ox-x,oy-z)<(globalThis.People40?.166:.18)&&hypot(k.bx-bx,k.bz-bz)<.21&&abs(arcOf(yaw-k.yaw))<.34&&
       nav.free(x,z,.272)&&nav.free(bx,bz,steer42?.252:.225)&&rect(x,z,yaw)&&!mates(a,x,z,yaw,bx,bz)){
      k.how6='되밟기';a.x=k.x=x;a.y=k.z=z;k.bx=bx;k.bz=bz;k.yaw=a.a=yaw;nav.insert(a);ghosts(k,a)
      path.pop();k.undo30--;a.frozen=a.blocked=0;a.via=null;k.spin7=0
      return false
    }
    k.undo30=0;k.back29=16
  }
  if(!prev||hypot(ox-prev.x,oy-prev.z)>.002||abs(arcOf(k.yaw-prev.yaw))>.005){
    // 제자리에서 앞뒤로 되풀이한 부분은 버려 실제 통과한 길을 남긴다.
    let j=path.length-2
    for(;j>=max(0,path.length-32);j--){
      const q=path[j]
      if(abs(q.x-ox)<.012&&abs(q.z-oy)<.012&&abs(arcOf(q.yaw-k.yaw))<.015){path.length=j;break}
    }
    if(path.length>=128)path.shift()
    path.push({x:ox,z:oy,yaw:k.yaw,bx:k.bx,bz:k.bz})
  }
  // 막힌 카트는 충돌 검사를 유지한 채 전후·옆 중 여유가 긴 쪽으로 짧게 비킨다.
  if(k.back29>0){
    if(k.back29===16){
      let best=0
      for(let j=0;j<16;j++){
        const r=k.yaw+PI+j*PI/8,dx=.065*sin(r),dz=.065*cos(r);if(steer42&&j%8||abs(sin(j*PI/8))>.4||globalThis.People40&&!People40.axial(dx,dz,k.yaw))continue // 카트는 옆으로 못 밂: 앞뒤로만(22도까지)
        for(let i=1;i<=16;i++){
          const x=k.x+dx*i,z=k.z+dz*i,bx=k.bx+dx*i,bz=k.bz+dz*i
          if(!nav.free(x,z,.29)||!bodyOk(bx,bz)||!rect(x,z,k.yaw)||mates(a,x,z,k.yaw,bx,bz))break
          if(i>best){best=i;k.dx29=dx;k.dz29=dz}
        }
      }
      k.back29=best
    }
    if(k.back29>0){
      const x=k.x+k.dx29,z=k.z+k.dz29,bx=k.bx+k.dx29,bz=k.bz+k.dz29
      if(nav.free(x,z,.29)&&bodyOk(bx,bz)&&rect(x,z,k.yaw)&&!mates(a,x,z,k.yaw,bx,bz)){
        k.how6='비킴29';k.back29--;step(a,k,bx,bz);a.frozen=0;a.via=null;return false
      }
      k.back29=0
    }
  }
  if(!nav.free(a.x,a.y,.27)&&unstick(a,k)){stat.stuck++;return false}
  let there=false;try{there=R.move(a)}catch(e){// 좁은 데 끼어 길 칸을 못 찾음: 가까운 넓은 자리로 조금씩
   stat.stuck++;if(!unstick(a,k))a.frozen=fz+.125;return false}
  const dx=a.x-ox,dy=a.y-oy,d=hypot(dx,dy);a.a=k.yaw
  if(d<1e-9){for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}return there}
  const undo=()=>{a.x=ox;a.y=oy;nav.insert(a);a.a=k.yaw;for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}}
  const set=(x,z,yaw,bx,bz)=>{a.x=x;a.y=z;nav.insert(a);k.x=x;k.z=z;k.yaw=yaw;k.bx=bx;k.bz=bz;a.a=yaw;ghosts(k,a)}
  const turn=arcOf(atan2(dx,dy)-k.yaw)
  if(abs(turn)>1.25&&d>.03){// 뒤쪽으로 갈 일: 사람이 거의 제자리에서 카트를 휙 돌림(1초에 60~75도)
   // 좁은 데서는 조금씩 앞뒤·옆으로 비키며 돌림. 돌 때마다 남은 각이 줄어드니 제자리에서 맴돌지 않음
   undo();stat.pivot++;const s0=sin(k.yaw),c0=cos(k.yaw)
   if(!(S.time<k.rev6))for(const g of [sign(turn),-sign(turn)]){if(k.spin7&&k.spin7!==g&&S.time<k.spinT)continue
    for(const w of [.155,.10])for(const [u,v] of NUDGE){if((u||v)&&w>.1||(globalThis.People40||steer42)&&v)continue;const yaw=arcOf(k.yaw+g*w),bx=k.bx+s0*u+c0*v,bz=k.bz+c0*u-s0*v,x=bx+sin(yaw)*L,z=bz+cos(yaw)*L
     if((u||v)&&!nav.free(bx,bz,steer42?.252:.225)||hypot(x-ox,z-oy)>.166||!nav.free(x,z,.285)||!rect(x,z,yaw)||mates(a,x,z,yaw,bx,bz))continue
     k.how6='돌림';k.spin7=g;k.spinT=S.time+4;set(x,z,yaw,bx,bz);a.frozen=0;a.blocked=max(0,a.blocked-.125);return false}}
   // 좁은 통로라 돌 수 없으면, 보는 쪽은 그대로 두고 천천히 뒤로 물러나 넓은 데서 돎(전에는 양쪽으로 까딱이며 묶여 있었음)
   if(abs(turn)>1.75&&(fz>.6||S.time<k.rev6))for(const u of [0,.05,-.05,.1,-.1]){const yaw=arcOf(k.yaw+u),s=sin(yaw),c=cos(yaw),bx=k.bx-s*.062,bz=k.bz-c*.062,x=bx+s*L,z=bz+c*L
    if(!nav.free(bx,bz,.252)||!nav.free(x,z,.271)||!rect(x,z,yaw)||mates(a,x,z,yaw,bx,bz))continue
    k.how6='물러남';if(!(S.time<k.rev6))k.rev6=S.time+1.2;set(x,z,yaw,bx,bz);a.frozen=0;a.blocked=max(0,a.blocked-.125);return false}
   a.frozen=fz+.125;return false}
  // 앞으로: 사람은 길이 L 의 막대 끝처럼 끌려옴
  const base=atan2(a.x-k.bx,a.y-k.bz),x=a.x,z=a.y
  // 사람은 늘 카트가 보는 쪽(yaw)으로만 나아감. 전에는 비켜 돌 때 카트 앞을 그대로 두고 손잡이 쪽만 옆으로 휙 옮겨, 사람이 옆으로 미끄러졌음(광수 12/27 옆걸음)
  for(const u of [0,.05,-.05,.1,-.1,.16,-.16,.24,-.24,.34,-.34]){const yaw=arcOf(base+u);if(abs(arcOf(yaw-k.yaw))>.30)continue;const s=sin(yaw),c=cos(yaw),oz=oy,go=u?max(0,(x-s*L-k.bx)*s+(z-c*L-k.bz)*c):0,bx=u?k.bx+s*go:x-s*L,bz=u?k.bz+c*go:z-c*L,X1=bx+s*L,Z1=bz+c*L
   if((!u||nav.free(X1,Z1,.271)&&hypot(X1-ox,Z1-oz)<.163)&&bodyOk(bx,bz)&&rect(X1,Z1,yaw)&&!mates(a,X1,Z1,yaw,bx,bz)){set(X1,Z1,yaw,bx,bz);return there&&!u}}
  // 모퉁이를 일찍 틀어 카트 옆구리가 걸림: 보는 쪽으로 곧게 조금 더 나간 뒤 돎(계산대 사이에서 나오며 44초 되밟기만 함, 지하 1층 314,-18)
  if(fz>.4)for(const u of [0,.1,-.1,.2,-.2]){const yaw=arcOf(k.yaw+u),s=sin(yaw),c=cos(yaw),bx=k.bx+s*.07,bz=k.bz+c*.07,X1=bx+s*L,Z1=bz+c*L
   if(!bodyOk(bx,bz)||!nav.free(X1,Z1,.271)||!rect(X1,Z1,yaw)||mates(a,X1,Z1,yaw,bx,bz)||hypot(X1-ox,Z1-oy)>.166)continue
   k.how6='곧게';set(X1,Z1,yaw,bx,bz);a.frozen=fz;return false}
  undo();a.frozen=fz+.125;stat.hit++;return false}
 function unstick(a,k){
  if(steer42){
   // Back off or steer the nose about the planted handle. Check both
   // the driver and the basket before accepting even a recovery step.
   for(const turn of [0,.08,-.08,.14,-.14])for(const d of (turn?[0,-.05,.05]:[-.05,.05])){
    const w=k.yaw+turn,s=sin(w),c=cos(w),x=k.bx+s*d,z=k.bz+c*d
    if(!bodyOk(x,z)||!clear31(a,k,x+s*L,z+c*L,w)||nav.nearest(x+s*L,z+c*L,.6)<0)continue
    const h=k.yaw+turn*.5
    if(!clear31(a,k,k.bx+sin(h)*(L+d*.5),k.bz+cos(h)*(L+d*.5),h))continue
    k.how6='끼임';step(a,k,x,z,w);return true
   }
   return false
  }
  for(let q=.05;q<=.6;q+=.05)for(let i=0;i<16;i++){const x=a.x+q*sin(i*PI/8),z=a.y+q*cos(i*PI/8);if(!nav.free(x,z,.30)||nav.nearest(x,z,.6)<0)continue;const u=min(1,.05/q);if(k)k.how6='끼임';step(a,k,k.bx+(x-a.x)*u,k.bz+(z-a.y)*u);return true}return false}
 // 그리는 몸: 사람은 손잡이 뒤, 카트는 그려진 사람 앞에 붙임(손과 안 떨어짐)
 X.walk=(a,dt,al,clock)=>{const k=a.cart7,keep=[a.x,a.y,a.px,a.py,a.a,a.pa],lp=(p,q)=>p+(q-p)*al,x=lp(k.bpx,k.bx),z=lp(k.bpz,k.bz),yaw=k.pyaw+arcOf(k.yaw-k.pyaw)*al
  a.x=k.bx;a.y=k.bz;a.px=k.bpx;a.py=k.bpz;a.a=k.yaw;a.pa=k.pyaw;const g=a.goal;if(hypot(a.x-a.px,a.y-a.py)>.049&&cos(atan2(a.x-a.px,a.y-a.py)-k.yaw)<.6)a.goal=null // 물러설 때 돌아서지 않게
  updateMotion(a,x,z,dt,al,clock);a.goal=g;[a.x,a.y,a.px,a.py,a.a,a.pa]=keep
  if(globalThis.People40)return People40.cart(a,k,dt,al,clock,L)
  if(steer42){a.rx=x;a.ry=z;a.ra=a.face38=yaw}
  const q=k.obj,ox=q.x,oz=q.z;q.yaw=yaw+arcOf(a.ra-yaw)*.5;q.x=a.rx+sin(q.yaw)*L;q.z=a.ry+cos(q.yaw)*L;k.roll=(k.roll+((q.x-ox)*sin(q.yaw)+(q.z-oz)*cos(q.yaw))/.061)%(2*PI);q.roll=k.roll||1e-4}
 // ───── 카트에 실은 봉투: 아이 자리(가져온 가방) · 바닥(계산한 봉투). 카트에 붙어 움직임
 const LOW={A01_paper_large:.406,A02_paper_small:.311,A03_grocery:.384,A04_fold_tote:.462,A05_cake:.277,A06_wine:.437}
 const bagSpot=(k,p,seat)=>seat?[0,.70+LOW[p.kind],-.21]:[(k.load.filter(q=>!q.seat).length%2)*.0,.392+LOW[p.kind],.10+.13*k.load.filter(q=>!q.seat).length]
 const reachBag={dir:[0,-.42,.907],grip:.95}
 api.loadBag=(k,p,seat,o=null)=>{const l=bagSpot(k,p,seat),q={p,seat,l,o:o||moving.add(p.kind,{r:.6,tint:p.tint}),at:o?{t:now(),p:[o.x,o.y,o.z],yaw:o.yaw}:null};k.load.push(q);ride(k,q);return q}
 function ride(k,q){const w=spotOf(k.obj,...q.l),yaw=k.obj.yaw;let u=1;if(q.at){u=min(1,(now()-q.at.t)/.3);if(u>=1)q.at=null}if(q.at){const e=u*u*(3-2*u);q.o.x=q.at.p[0]+(w[0]-q.at.p[0])*e;q.o.y=q.at.p[1]+(w[1]-q.at.p[1])*e;q.o.z=q.at.p[2]+(w[2]-q.at.p[2])*e;q.o.yaw=q.at.yaw+arcOf(yaw-q.at.yaw)*e}else{[q.o.x,q.o.y,q.o.z]=w;q.o.yaw=yaw}}
 function* unload(a,k){// 봉투를 다시 손에
  let side=-1;for(const q of k.load.splice(0)){const h=hand(a,side);h.to(now(),.55,{pin:.049,at:[q.o.x,q.o.y,q.o.z],...reachBag,tag:'봉투 꺼냄'});yield .57;moving.drop(q.o);const mine=(a.carry6||[]).filter(v=>v.side===side&&v.how==='hand').length;a.carry6=(a.carry6||[]).concat({...q.p,how:'hand',side,n:mine||undefined});h.to(now(),.45);yield .47;a.hand8=null;side=-side;if(a.carry6.some(v=>v.strap&&v.side===side))side=-1}}
 // ───── 세워 두는 곳. 줄(row) 하나 = 바닥 자리 + 앞으로 겹쳐 넣는 방향
 function yard(g){
  const long=g.d>g.w,rows=[];gone(g.id)
  if(/보관대/.test(g.label)){// 긴 쪽을 따라 한 줄. 막히지 않은 끝으로 드나듦
   for(const s of [1,-1]){const u=long?[sin(g.a)*s,cos(g.a)*s]:[cos(g.a)*s,-sin(g.a)*s],len=max(g.w,g.d),yaw=atan2(-u[0],-u[1]),at=q=>[g.x+u[0]*q,g.z+u[1]*q],e=len/2
    if([.2,.6,1,1.4].every(q=>nav.free(...at(e+q+.1),.285))&&nav.nearest(...at(e+1.1),1.2)>=0){rows.push({u,yaw,len,edge:at(e),root:at(-e+.5),cap:Math.floor((len-.98)/cfg.pitch)+1,list:[],in:true});break}}}
  else{// 짧은 쪽으로 여러 줄(한 줄에 두 대까지)
   const n=max(1,round(max(g.w,g.d)/.7));for(const s of [-1,1]){const u=long?[cos(g.a)*s,-sin(g.a)*s]:[sin(g.a)*s,cos(g.a)*s],v=[u[1],-u[0]],W=max(g.w,g.d),D=min(g.w,g.d),yaw=atan2(-u[0],-u[1]),ok=[]
    for(let i=0;i<n;i++){const w=((i+.5)/n-.5)*W,at=q=>[g.x+v[0]*w+u[0]*q,g.z+v[1]*w+u[1]*q];if([.35,.7,1.05].every(q=>nav.free(...at(D/2+q),.285)))ok.push({u,yaw,len:D,edge:at(D/2),root:at(-D/2+.50),cap:2,list:[],in:false})}
    if(ok.length){rows.push(...ok);break}}}
  if(!rows.length)return;const y={...g,rows,where:'stand:'+g.id};yards.push(y)
  for(const r of rows){r.yard=y;r.g=[ghost(),ghost()];const n=r.in?r.cap-1:0;for(let i=0;i<n;i++)r.list.push(make(y.where,...slotAt(r,i),r.yaw))}}
// 두 대째는 줄 밖으로 조금 나와 있으므로 남이 피해 가게 표시
 const guard=r=>{const g=r.g[0];if(!r.in&&r.list.length>1){const p=back(slotAt(r,1),r.yaw,.34);g.x=g.px=p[0];g.y=g.py=p[1];g.master=null;g.still7=true;nav.insert(g)}else nav.remove(g)}
 const slotAt=(r,i)=>[r.root[0]+r.u[0]*cfg.pitch*i,r.root[1]+r.u[1]*cfg.pitch*i]
  const gate=r=>r.in?[r.edge[0]+r.u[0]*.42,r.edge[1]+r.u[1]*.42]:[r.edge[0]+r.u[0]*.55,r.edge[1]+r.u[1]*.55] // 줄 앞에서 기다리는 자리
 const sum=n=>n.rows.reduce((s,r)=>s+r.list.length,0)
 api.fetch=a=>{let b=null,bd=1e9;for(const y of yards)for(const r of y.rows){if(!r.list.length||r.busy||r.wait7&&r.wait7.row7===r||!r.in)continue;const e=gate(r),d=hypot(e[0]-a.x,e[1]-a.y)+S.random()*6;if(d<bd&&nav.nearest(e[0],e[1],1.25)>=0){bd=d;b=r}}
  if(!b)return false;a.row7=b;b.wait7=a;b.gate??=[...gate(b),b.yaw,-1];S.go(a,'xCart',b.gate);return true}
 // 곧은 줄에서 앞뒤로 움직임(보관대 안은 걷는 칸 밖이라 길찾기를 안 씀). 걸음은 sim 의 박자(api.tick)에 맞춰 디딤
 function auto(a,fn){a.auto7=fn}
 function step(a,k,x,z,yaw=null){if(k){const c=[k.x-k.bx,k.z-k.bz];k.t7=S.time;k.px=k.x;k.pz=k.z;k.bpx=k.bx;k.bpz=k.bz;k.pyaw=k.yaw;k.bx=x;k.bz=z;if(yaw==null){k.x=x+c[0];k.z=z+c[1]}else{k.yaw=yaw;if(globalThis.People40||steer42){k.x=x+L*sin(yaw);k.z=z+L*cos(yaw)}}a.x=k.x;a.y=k.z;a.a=k.yaw;nav.insert(a);ghosts(k,a)}else{a.x=x;a.y=z;nav.insert(a)}}
 function* slide(a,to,v){let n=0;const was=a.slide7;a.slide7=true
  auto(a,()=>{const k=a.cart7,x=k?k.bx:a.x,z=k?k.bz:a.y,d=hypot(to[0]-x,to[1]-z);if(d<1e-4)return true
   const s=min(d,abs(v)*.125),ux=(to[0]-x)/d,uz=(to[1]-z)/d,nx=x+ux*s,nz=z+uz*s,q=k&&v>0?L+.25:.2,who=nav.near(x+ux*q,z+uz*q,a,.50);if(who&&!who.still7&&n++<240)return false
   // 보관대 안에서는 앞코만 보던 탓에, 뒤따르는 손잡이 쪽 사람이
   // 일행의 안전 간격 안으로 들어가 양쪽 모두 다음 걸음을 못 찾았다.
   // 그 한 걸음만 양보하고, 통로가 열린 뒤 같은 속도로 계속 민다.
   if(k&&v>0){
     const o=nav.near(nx,nz,a,.556)
     if(o?.party29&&hypot(o.x-nx,o.y-nz)<hypot(o.x-x,o.y-z)){
       o.escape29=atan2(o.x-nx,o.y-nz);o.evade29=o.stamp+4
       return false
     }
   }
   if(k&&n<240)for(const g of [...k.g,a]){const o=nav.near(g.x+ux*s,g.y+uz*s,a,.525);if(o&&!o.still7&&!o.ghost&&hypot(o.x-g.x-ux*s,o.y-g.y-uz*s)<hypot(o.x-g.x,o.y-g.y)-1e-6){n++;return false}} // 옆에 선 사람이 지나갈 때까지 기다림
   step(a,k,nx,nz);return false});yield null;a.slide7=was}
 function* take(a){const r=a.row7;if(r.busy&&r.busy!==a){a.row7=null;a.trip=null;X.roam(a);return} // 누가 넣고 나오는 중이면 자리를 비켜 줌
  const k=r.list.at(-1);if(!k){a.row7=null;yield* quit(a);return}
  r.busy=a;say(a,'xTakeCart');a.slide7=true;a.a=r.yaw;yield .35
  const c=slotAt(r,r.list.length-1),h=back(c,r.yaw,L);yield* slide(a,h,.8);yield .3
  {const p=a.carry6?.find(q=>q.how==='hand');if(p){const g=hand(a,p.side),w=spotOf(k.obj,...bagSpot(k,p,true));g.to(now(),.6,{pin:.049,at:w,...reachBag,tag:'가방 실음'});yield .6;a.carry6=a.carry6.filter(q=>q!==p);k.seat=true;api.loadBag(k,p,true);yield .05;g.to(now(),.3);yield .2}}
  r.list.pop();T.move(k.q,r.yard.where,'use:'+a.id);k.x=k.px=c[0];k.z=k.pz=c[1];hold(a,k);a.hands7=false;yield .45
  // 뒤로 빼기: 카트 코가 줄 밖으로 나올 때까지
  yield* slide(a,back([r.edge[0]+r.u[0]*.62,r.edge[1]+r.u[1]*.62],r.yaw,L),-.62)
  r.busy=null;a.row7=null;a.slide7=false;stat.taken++;globalThis.Audit36?.cartLog?.(a,'borrow');guard(r);yield .1;S.decide(a,'look')}
 function* quit(a){a.hands7=false;a.trip=null;S.decide(a,'look')}
 // ───── 매대 앞: 카트를 옆에 세움. 서는 자리 s 에서 매대와 나란히, 사람은 손잡이 뒤에서 몸만 돌림
 api.parkFor=s=>{if(s.park7!==undefined)return s.park7;s.park7=null;for(const g of [1,-1])for(const b of [0,.06,.12]){const t=[cos(s.a)*g,-sin(s.a)*g],n=[-sin(s.a)*b,-cos(s.a)*b],yaw=atan2(t[0],t[1]),x=s.x+n[0]+t[0]*L,z=s.z+n[1]+t[1]*L;if(rect(x,z,yaw,.012)&&nav.free(x,z,.29)&&!posts.some(q=>hypot(q[0]-x,q[1]-z)<.95||hypot(q[0]-s.x,q[1]-s.z)<.95)&&nav.nearest(x,z,1.25)>=0&&nav.free(s.x+n[0],s.z+n[1],.262))return s.park7=[x,z,yaw,-1]}return null}
 api.park=a=>{const s=a.touch7,p=api.parkFor(s);S.go(a,'xPark',p)}
 // 카트를 줄 방향에 맞춤: 손잡이 자리에서 제자리 돌기 → 곧게 밀기 → 줄 방향으로 돌기. 줄까지 거리를 가까운 것부터 여럿 봄.
 // 화면은 people40.js 것을, 시험은 거리 하나만 보는 다른 것을 써서 시험에서만 줄 앞에 100초씩 서 있었음(지하 1층 281,-39) → 여기 하나로
 function align42(k,r,L,clear){
  const {yaw:to,edge:e,u}=r
  for(const n of [.56,.66,.79,1,1.22,1.48,1.7,2.1,2.5]){
   let x=k.bx,z=k.bz,w=k.yaw,frames=[]
   const tx=e[0]+u[0]*n-sin(to)*L,tz=e[1]+u[1]*n-cos(to)*L,d=hypot(tx-x,tz-z),h=atan2(tx-x,tz-z)
   const turn=v=>{const m=Math.ceil(abs(v)/.105);for(let j=0;j<m;j++){w=arcOf(w+v/m);if(!clear(x,z,w))return false;frames.push([x,z,w])}return true}
   // 짧은 쪽으로 못 돌면(보관대 옆 벽) 반대쪽으로 크게 돎
   const pivot=yaw=>{const v=arcOf(yaw-w),w0=w,n0=frames.length;if(turn(v))return true;if(abs(v)<1.2)return false;w=w0;frames.length=n0;return turn(v-sign(v)*2*PI)}
   if(!pivot(h))continue
   const count=Math.ceil(d/.073);let ok=true
   for(let j=0;j<count;j++){x=k.bx+(tx-k.bx)*(j+1)/count;z=k.bz+(tz-k.bz)*(j+1)/count;if(!clear(x,z,h)){ok=false;break}frames.push([x,z,h])}
   if(ok&&pivot(to))return frames
  }
  return null
 }
 function* straighten(a,yaw){let n=0;a.slide7=true
  if(globalThis.People40||steer42){
   const k=a.cart7,clear=(x,z,w)=>bodyOk(x,z)&&rect(x+sin(w)*L,z+cos(w)*L,w)&&!mates(a,x+sin(w)*L,z+cos(w)*L,w,x,z)
   let stages=null,j=0,ready=false
   auto(a,()=>{
    if(n++>130)return true
    if(!stages){if(n%6!==1)return false;stages=align42(k,a.row7,L,clear);if(!stages)return false}
    if(j===stages.length){ready=true;return true}
    const [x,z,w]=stages[j]
    if(!clear(x,z,w))return false
    step(a,k,x,z,w);j++
    return false
   })
   yield null;a.slide7=false;return ready
  }
  auto(a,()=>{const k=a.cart7,t=arcOf(yaw-k.yaw);if(abs(t)<.004||n++>70)return true
   const y=arcOf(k.yaw+sign(t)*min(abs(t),.12)),bx=k.x-sin(y)*L,bz=k.z-cos(y)*L;if(!nav.free(bx,bz,.19)||!rect(k.x,k.z,y,-.015)||mates(a,k.x,k.z,y,bx,bz))return false
   step(a,k,bx,bz,y);return false});yield null;a.slide7=false;return abs(arcOf(yaw-a.cart7.yaw))<.02}
 api.back=a=>{const k=a.park7,h=back([k.x,k.z],k.yaw,L);S.go(a,'xGrab',[h[0],h[1],k.yaw,-1]);return true}
 api.giveBack=a=>{if(globalThis.Audit38B?.parkingAsk(a,S))return true;for(const y of yards)for(const r of y.rows)if(r.in&&r.busy&&r.busy!==a&&hypot(r.edge[0]-a.x,r.edge[1]-a.y)<2){X.roam(a);return true}/* 보관대에서 카트를 빼는 사람의 뒷길을 막고 서 있으면 30초 뒤 카트가 몸을 지나갔음(281,-39) → 잠깐 비켰다 옴 */
  const c7=a.cart7,narrow=c7&&(!nav.free(a.x,a.y,.75)||S.time<(c7.rest8||0)),behind=e=>narrow&&cos(atan2(e[0]-a.x,e[1]-a.y)-c7.yaw)<-.2/* 좁은 길에서 등 뒤의 줄을 고르면 카트를 못 돌려 137초 서 있었음(계산대 뒤 288,-18) */;let b=null,bd=1e9;for(const y of yards)for(const r of y.rows){if(r.list.length>=r.cap||r.busy&&r.busy!==a||r.in&&(a.tries7||0)<6)continue;const e=gate(r),d=hypot(e[0]-a.x,e[1]-a.y)+S.random()*3+r.list.length*2+(a.tries7||0)*(r.in?-6:4)+(r===a.rowMiss7&&a.rowMissN7>1?24:0)+(behind(e)?S.time<(c7.rest8||0)?40:16:0)/* 방금 못 넣은 줄은 뒤로: 같은 줄 앞에서 100초 되풀이했음(지하 1층 281,-39) */;if(d<bd){bd=d;b=r}}
  if(!b){S.stop(a,'xWait',10,1.5+S.random());return true}a.row7=b;{const q=b.in?.66:.56;b.aim??=[b.edge[0]+b.u[0]*q,b.edge[1]+b.u[1]*q,b.yaw,-1]};S.go(a,'xCartBack',b.aim);return true}
 function* put(a){const r=a.row7,k=a.cart7;say(a,'xPutCart');a.hands7=false
  if(r.busy||r.list.length>=r.cap){a.tries7=(a.tries7||0)+1;api.giveBack(a);return}
  r.busy=a;if(!(yield* straighten(a,r.yaw))){r.busy=null;a.rowMissN7=a.rowMiss7===r?(a.rowMissN7||0)+1:1;a.rowMiss7=r;a.tries7=(a.tries7||0)+1;api.giveBack(a);return}
  const c=slotAt(r,r.list.length);// 옆으로 조금 어긋난 것은 밀어 넣으며 맞춤
  yield* slide(a,back(c,r.yaw,L),.62);api.leave(a);a.slide7=a.hands7=true;yield* unload(a,k);k.seat=false;a.hands7=false;unghost(k);k.own=null;a.park7=null;place(k,c[0],c[1],r.yaw);r.list.push(k);T.move(k.q,'use:'+a.id,r.yard.where);k.items.length=0;stat.back++;globalThis.Audit36?.cartLog?.(a,'return');guard(r);yield .35
  if(r.in){const e=gate(r);yield* slide(a,e,-.8)}else if(!nav.free(a.x,a.y,.25)||nav.nearest(a.x,a.y,1.25)<0)yield* slide(a,back(r.edge,r.yaw,.8),-.7)
  r.busy=null;a.row7=null;a.slide7=false;a.tries7=0;a.rowMiss7=null;a.trip=null;S.decide(a,'sold')}
 // ───── sim 이 물어보는 곳
 // 카트를 세우는 순간부터는 카트 가운데가 아니라 손잡이 뒤의 몸으로 셈 → 그 자리에 남이 반 미터 안에 있으면 지나갈 때까지 카트를 잡고 기다림
 const leavePark=a=>{const c=a.cart7,o=c&&nav.near(c.bx,c.bz,a,.68);if(o&&!o.ghost&&Math.min(hypot(o.x-c.bx,o.y-c.bz),hypot(o.px-c.bx,o.py-c.bz))<.51&&(a.parkWait=(a.parkWait||0)+1)<24){S.stop(a,'xParkWait',10,.25);return true}a.parkWait=0;const s=a.touch7;api.leave(a);if(!s)S.decide(a,'look');else S.go(a,'browse',[s.x,s.z,s.a,-1]);return true}
 api.arrive=(a,k)=>{
  if(k==='xGarage38'){run(a,globalThis.Audit38B.travel(a,S,api.giveBack));return true}
  if(k==='xCart'){run(a,take(a));return true}
  if(k==='xPark')return leavePark(a)
  if(k==='xGrab'){hold(a,a.park7);S.decide(a,'look');return true}
  if(k==='xCartBack'){run(a,put(a));return true}
  if(a.cart7)a.a=a.cart7.yaw
  return false}
 api.finished=(a,k)=>k==='xParkWait'&&leavePark(a)
 api.retry=(a,k)=>{stat.retry[k]=(stat.retry[k]||0)+1
  if(k==='xGarage38'){globalThis.Audit38B.abortTrip(a);return api.giveBack(a)}
  if(k==='xCart'){a.row7=null;a.trip=null;X.roam(a);return true}
  if(k==='xCartBack'){a.tries7=(a.tries7||0)+1;S.stop(a,'xWait',10,.8+1.6*S.random());return true} // 계산 뒤에는 마켓 안으로 되돌아가지 않음(계산대 길에서 마주 막힘)
  if(k==='xPark'){X.roam(a);return true}
  if(k==='xGrab'){S.go(a,'xGrab',a.goal);return true}
  if(a.park7){S.release(a);return api.back(a)}
  if(a.cart7&&k==='stroll'){X.roam(a);return true}
  return false}
 api.slot=(k,i,size)=>{const h=size?size[1]/2:.06,c=k.seat?2+i%4:i%6,l=(i/(k.seat?4:6)|0)*.12;return [(c%2?1:-1)*.10,(c<2?.695:.392)+l+h,[-.205,-.205,-.01,-.01,.17,.17][c]]}
 api.tick=()=>{for(const a of S.active){
   if(a.state==='xGrab'&&a.goal&&(a.frozen>.2||a.blocked>1)&&hypot(a.goal[0]-a.x,a.goal[1]-a.y)<.14){a.goal=null;a.field=null;a.via=null;hold(a,a.park7);S.decide(a,'look');continue} // 손잡이 바로 뒤가 좁아 몇 cm 못 간 때
   if(a.auto7&&a.auto7()){a.auto7=null;wake(a)}const k=a.cart7;if(k&&k.t7!==S.time){k.t7=S.time;k.px=k.x;k.pz=k.z;k.bpx=k.bx;k.bpz=k.bz;k.pyaw=k.yaw;for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}}}}
 // 세운 카트는 그려진 자리에서 정한 자리로 스르르 맞춤(몇 cm)
 api.frame=t=>{for(const k of carts)for(const q of k.load)ride(k,q);for(const k of carts)if(k.ease&&!k.by){const q=k.obj,u=t>k.ease?1:.14;q.x+=(k.x-q.x)*u;q.z+=(k.z-q.z)*u;q.yaw+=arcOf(k.yaw-q.yaw)*u;if(u===1)k.ease=0}}
 api.slide=slide;api.carts=carts;api.yards=yards
 for(const g of F.gear||[])if(g.kind==='cart')yard(g)
 return api
}
if(typeof module!=='undefined')module.exports={createCarts6}
