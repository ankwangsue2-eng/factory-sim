// The integration step is 125 ms. Reuse a bounded local search when a pedestrian
// blocks the descending direction. Navigation and drawing never use screen pixels.
const SQ7=1.6,CAP7=.74 // 둘째 바퀴에서 기다리는 초·지키는 거리
const STEP=.125,bufferRadius=.537
function routing(n){
 const {ids,X,Y,grid,deg,links,near,free,line,nearest,busy31,offs31}=n
 const small31=[0,.50,-.50],wide31=[0,.46,-.52,.92,-.99,1.43,-1.43,1.86,-1.92,2.33,-2.35,2.83,-2.86,3.14],radii31=[.16,.1,.04]
 const mark=new Uint32Array(n.N),parent=new Int32Array(n.N),stack=new Int32Array(1984)
 let stamp=0
 function anchor(p){
  if(p.node===undefined){
   p.node=nearest(p[0],p[1],1.25,p[3],p[3]>=0?.18:0)
   if(p.node<0&&globalThis.Audit38)p.node=nearest(p[0],p[1],2.15,p[3],.19)
   // 딱 맞게 닿는 길이 없으면 가장 가까운 길까지만 감. 전에는 여기서 멈춰 그 층 사람이 모두 꺼졌음(지하 1층)
   if(p.node<0){n.lost=(n.lost||0)+1;let e=1e9;for(let i=0;i<n.N;i++){const d=dsq(X[i]-p[0],Y[i]-p[1]);if(d<e){e=d;p.node=i}}}
   if(p.node<0)throw Error('No approach '+p)
  }
  return p.node
 }
 function detour(a,start,f){
  const goal=a.goal,own6=n.privy[anchor(goal)],base=f[start],radius= a.blocked>1.35?25:11
  let end=start,head=0,tail=1,best=Infinity,escape=start,open=-10000
  stack[0]=start;mark[start]=++stamp;parent[start]=-1
  while(head<tail&&tail<1960){
   let u=stack[head++]
   for(let i=u*8,e=i+deg[u];i<e;i++){
    let v=links[i];if(mark[v]===stamp||f.bar&&f.bar[v]&&!f.bar[u]&&f[v]>0||n.shut&&n.shut[v]||n.privy[v]&&!n.privy[start]&&n.privy[v]!==own6)continue
    mark[v]=stamp
    let x=X[v],y=Y[v],dd=dsq(x-a.x,y-a.y)
    if(dd>radius*radius*.08||dd<24&&(near(x,y,a,.555)||n.legs(x,y,a)))continue
    if(u===start&&!line(a.x,a.y,x,y,a.chair>=0?.212:.264,a.chair))continue
    parent[v]=u;stack[tail++]=v
    let score=f[v]+Math.sqrt(dsq(x-goal[0],y-goal[1]))*.25
    let exitScore=Math.min(dd,7)-n.cost[v]*.9-(near(x,y,a,.81)?2:0)+.3*Math.sin((x+y)*5+a.seed)
    if(exitScore>open){escape=v;open=exitScore}
    if(score<best){best=score;end=v}
   }
   if((best<base-8&&head>65)||f[end]===0)break
  }
  if(a.blocked>=1.5&&best>base-1&&f[end]>0)end=escape
  if(end===start)return null
  let nodes=a.detour31||(a.detour31=[]);nodes.length=0
  for(let j=end;j!==start;j=parent[j])nodes.push(j)
  return nodes
 }
 const work44={}
 function around44(a,goal,was){
  const L=[],h=n.bin(a.x,a.y);for(let k=h-360;k<=h+360;k+=90)for(let j=k-4;j<=k+4;j++){const q=n.bins[j];if(q)for(const o of q)if(o!==a&&o.master!==a&&!(a.party29&&o.party29===a.party29)&&(!o.goal||o.chair>=0&&!(o.exitChair>=0)&&!o.goal)&&!o.cart7)L.push(o)}
  if(!L.length)return null
  const bar=Uint8Array.from(was||n.privy);let m=0
  for(const o of L)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=ids[grid(o.x,o.y)+y*nx+x];if(i>=0&&i!==goal&&!bar[i]&&(dsq(X[i]-o.x,Y[i]-o.y)<.27||o.chair>=0&&dsq(X[i]-o.x-.42*Math.sin(o.a),Y[i]-o.y-.42*Math.cos(o.a))<.09/* 무릎·발 */)){bar[i]=9;m++}}
  if(!m)return null
  const w=distanceMap(n.N,links,deg,n.cost,X,Y,work44,goal,bar);w.bar=bar;return w
 }
 // 같은 걸음 안에서 먼저 움직인 사람과 엇갈리는 순간의 거리까지 봄(지나치며 스치는 것 막기)
 function passing(a,x,y){
  const h=n.bin(a.x,a.y)
  for(let bits=busy31[h];bits;bits&=bits-1){
   const q=n.bins[h+offs31[31-Math.clz32(bits&-bits)]]
   for(let ix=0;ix<q.length;ix++){const o=q[ix]
   if(o===a||o.master===a||dsq(o.x-x,o.y-y)>1)continue
   const now=o.stamp===a.stamp,u=a.x-(now?o.px:o.x),v=a.y-(now?o.py:o.y),dx=x-o.x-u,dy=y-o.y-v,t=clamp(-(u*dx+v*dy)/Math.max(1e-9,dx*dx+dy*dy))
   // Only an outward step from an already narrow gap. The derivative
   // of squared separation is nonnegative for the entire swept segment.
   // Begin outside 50 cm and end outside the normal 53.7 cm envelope.
   if(route42&&(a.frozen>.25||a.blocked>1)&&!o.ghost&&!a.cart7&&!o.cart7&&dsq(u,v)>=.25&&dsq(u,v)<.2626&&
      u*dx+v*dy>=0&&dsq(x-o.x,y-o.y)>=bufferRadius*bufferRadius)continue
   if(dsq(u+t*dx,v+t*dy)<.2626&&!((o.ghost||o.cart7||a.cart7)&&dsq(o.x-x,o.y-y)>dsq(u,v)))return o
  }}
  return null
 }
 // 이미 너무 가까우면(카트가 옆에 서거나 돌 때) 멀어지는 걸음은 디딜 수 있음
 function crowd(a,x,y){const leg=n.legs(x,y,a);if(leg)return leg;const o=near(x,y,a,bufferRadius),soft=o=>o.ghost||o.seat9||o.cart7||a.cart7||o.party29||a.party29/* 일행은 0.52 m 까지 붙어 걸으므로, 그 옆에 선 사람이 멀어지는 걸음은 디딜 수 있어야 함 */;if(!o||!soft(o))return o;const away=o=>soft(o)&&dsq(o.x-x,o.y-y)>dsq(o.x-a.x,o.y-a.y)+1e-5
  if(!away(o))return o;const h=n.bin(x,y) // 카트는 앞뒤 두 점이라, 한 점에서 멀어지며 다른 점에 다가가는 걸음도 막음
  for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const q=n.bins[j];if(q)for(const v of q)if(v!==o&&v!==a&&v.master!==a&&dsq(v.x-x,v.y-y)<bufferRadius*bufferRadius&&!away(v))return v}
  return null}
 // 쟁반 든 사람은 앞으로 0.34 m 더 나와 있음: 내 쟁반이 남에게, 내 몸이 남의 쟁반에 더 가까워지는 걸음은 안 디딤
 const REACH=.34,TRAY=.42*.42
 const carry43=(n.key==='7F'||n.key==='14F')&&!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 // 회전할 때는 마지막 방향까지 한 걸음에 못 돈다. 그 걸음에 실제로
 // 지나는 쟁반 중심과 상대의 이동 선분을 같은 시각에 비교한다.
 function crossing43(a,o,x,y,w){
   const turn=arc(w-a.a),end=a.a+clamp(turn,-TURN6,TURN6)
   const k=headStep6(turn),same=o.stamp===a.stamp
   const u=a.x+.40*Math.sin(a.a)-(same?o.px:o.x),v=a.y+.40*Math.cos(a.a)-(same?o.py:o.y)
   const dx=a.x+(x-a.x)*k+.40*Math.sin(end)-o.x-u,dy=a.y+(y-a.y)*k+.40*Math.cos(end)-o.y-v
   const t=clamp(-(u*dx+v*dy)/Math.max(1e-9,dx*dx+dy*dy))
   return t>0&&dsq(u+t*dx,v+t*dy)<.345*.345
 }
 function trays(a,x,y,w){
  const h=n.bin(x,y),sx=Math.sin(w)*REACH,sy=Math.cos(w)*REACH,ox=Math.sin(a.a)*REACH,oy=Math.cos(a.a)*REACH
  for(let bits=busy31[h];bits;bits&=bits-1){
   const q=n.bins[h+offs31[31-Math.clz32(bits&-bits)]]
   for(let ix=0;ix<q.length;ix++){const o=q[ix]
   if(o===a||o.master===a||!a.tray&&!o.tray||dsq(o.x-x,o.y-y)>1.4)continue
   if(a.tray){const d=dsq(x+sx-o.x,y+sy-o.y);if(d<TRAY&&d<dsq(a.x+ox-o.x,a.y+oy-o.y))return o}
   if(carry43&&a.tray&&!o.ghost&&!(o.chair>=0)&&crossing43(a,o,x,y,w))return o
   if(o.tray){const tx=o.x+Math.sin(o.a)*REACH,ty=o.y+Math.cos(o.a)*REACH,d=dsq(x-tx,y-ty);if(d<TRAY&&d<dsq(a.x-tx,a.y-ty))return o}
  }}
  return null
 }
 // 일어서서 옆 의자 뒤의 막힌 홈에 들어가면 같은 길을 계속 다시 찾게 된다.
 // 출발 의자 80 cm 밖에서, 통로까지 닿던 선이 끊기는 한 걸음만 막는다.
 const route42=globalThis.People40?.on42??!/(?:^|[?&])people(?:40|42)=0(?:&|$)/.test(globalThis.location?.search||'')
 function blind31(a,x,y){
   if(a.party29?.passage43&&!a.party29.passage43(a,x,y))return true
   // Family routes need a visible connection to the grid. Use that
   // boundary on detours to keep the way back accessible.
   // 가족만 지키던 것을 모두에게: 길이 하나도 안 보이는 홈으로 한 걸음 들어가면 되나올 길을 못 찾아 끝까지 갇혔음(13층 옷걸이 뒤 586초)
   if(route42&&(a.fam6||!(a.exitChair>=0))&&a.chair<0&&!(ids[grid(x,y)]>=0)&&nearest(x,y,1.25)<0&&nearest(a.x,a.y,1.25)>=0)return true
   // 비켜 서다 길이 안 놓인 구석으로 들어가지 않음: 가장 가까운 길 칸에서 0.45 m 넘게 더 멀어지는 걸음은 안 디딤(갈 자리가 바로 거기인 사람은 빼고).
   // 13층 순찰 직원이 60 cm 틈으로 비켜 들어갔다가 되나올 각이 안 맞아 90초 갇혔음(292,-58, 12/30)
   if(route42&&a.chair<0&&!(a.exitChair>=0)&&!a.door7&&!(ids[grid(x,y)]>=0)&&!(a.goal&&!(a.yielding>0)&&dsq(a.goal[0]-x,a.goal[1]-y)<1.8)){
     const k=nearest(x,y,1.25),d=k<0?9:dsq(X[k]-x,Y[k]-y)
     if(d>.2025){const c=nearest(a.x,a.y,1.25);if(c>=0&&d>dsq(X[c]-a.x,Y[c]-a.y)+1e-6)return true}
   }
   const seat=a.exitChair
   if(!(seat>=0)||n.tight(x,y,seat,.8)||ids[grid(x,y)]>=0||free(x,y,.265))return false
   return nearest(x,y,1.25,seat,.21)<0&&nearest(a.x,a.y,1.25,seat,.21)>=0
 }
 // Doorway priority. If the straight path is blocked for a full second,
 // search behind as well as ahead and commit to a short sidestep.
 // 영화관·마당 사람(packs/cinema6.js)은 정해진 때에 정해진 길로 옴: 그 앞길(1.6초 앞까지, path6)에 걸리면 먼저 옆으로 비켜 줌
 function giveWay(a){
   let L=null;const h=n.bin(a.x,a.y)
   for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const q=n.bins[j];if(q)for(const o of q)if(o.way6&&dsq(o.x-o.px,o.y-o.py)>.000025&&dsq(o.x-a.x,o.y-a.y)<.36)(L||=[]).push(o)}
   if(!L)return false
   // 오는 길에서 옆으로 0.5 m 넘게 비켜 있으면 지나갈 때까지 그대로 섬. 아니면 길과 직각인 쪽으로 비킴(앞서 달아나면 계속 밀려감)
   let near6=L[0],lat=9;for(const o of L){lat=Math.min(lat,Math.abs((a.x-o.x)*Math.cos(o.a)-(a.y-o.y)*Math.sin(o.a)));if(dsq(o.x-a.x,o.y-a.y)<dsq(near6.x-a.x,near6.y-a.y))near6=o}
   if(lat>=.5)return false // allow crowd(), passing() and trays() to check this path
   let best=0,w=0
   for(let i=0;i<16;i++){
     const u=i*TAU/16,s=Math.sin(u),c=Math.cos(u);let room=0
     for(let j=1;j<=5;j++){const x=a.x+s*.13*j,y=a.y+c*.13*j;if(!free(x,y,.265,-1))break
       let m=.5;for(const o of L)m=Math.min(m,dsq(o.x-x,o.y-y));room+=m
       if(j===1&&(crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,u)||a.party29?.passage43&&!a.party29.passage43(a,x,y))){room=0;break}}
     if(room>0)room+=1.2*Math.abs(Math.sin(u-near6.a))
     if(room>0&&a.gave6!=null&&Math.cos(u-a.gave6)>.9)room+=.3
     if(room>best){best=room;w=u}
   }
   if(!best)return false
   a.gave6=w;{const o=arc(w-a.a),k=.13*headStep6(o);a.a+=clamp(o,-TURN6,TURN6);a.x+=k*Math.sin(w);a.y+=k*Math.cos(w)};n.insert(a);a.frozen=0;a.via=null
   return true
 }
 // 두 손님 사이로 정면 진입하면 쟁반 끝이 먼저 닿는다. 같은 서빙 지점에
 // 비스듬히 들어갈 마지막 두 직선만 찾는다. 걸음과 회전은 원래 속도를 지킨다.
 const serve43=carry43&&n.key==='14F'
 function serveLeg43(a,x,z,u,v){
   const d=Math.hypot(u-x,v-z)
   if(d<.001)return true
   const dx=(u-x)*REACH/d,dz=(v-z)*REACH/d,m=Math.ceil(d/.045)
   for(let i=0;i<=m;i++){
     const X=x+(u-x)*i/m,Z=z+(v-z)*i/m
     if(!free(X,Z,.265)||near(X,Z,a,bufferRadius+.001)||near(X+dx,Z+dz,a,.422))return false
   }
   return true
 }
 function serveTurn43(a,x,z,start,end){
   const short=arc(end-start)
   for(const turn of [short,short>0?short-TAU:short+TAU]){
     let clear=true
     const count=Math.ceil(Math.abs(turn)/.12)
     for(let i=1;i<=count;i++){
       const w=start+turn*i/count
       if(near(x+REACH*Math.sin(w),z+REACH*Math.cos(w),a,.422)){clear=false;break}
     }
     if(clear)return turn
   }
   return null
 }
 function servePath43(a,g){
   let point=a.serve43
   if(point?.goal!==g)point=a.serve43=null
   if(point&&dsq(a.x-point.x,a.y-point.z)<1e-9)point=a.serve43={x:g[0],z:g[1],goal:g}
   if(point&&!serveLeg43(a,a.x,a.y,point.x,point.z))point=a.serve43=null
   if(point||serveLeg43(a,a.x,a.y,g[0],g[1])||near(g[0],g[1],a,bufferRadius))return point
   let best=Infinity
   for(let i=0;i<72;i++){
     const w=i*TAU/72,dx=Math.sin(w),dz=Math.cos(w)
     if(near(g[0]+REACH*dx,g[1]+REACH*dz,a,.422))continue
     for(const r of [.12,.22,.32,.40]){
       const x=g[0]-r*dx,z=g[1]-r*dz,h=Math.atan2(x-a.x,z-a.y)
       const cost=r+Math.hypot(x-a.x,z-a.y)
       if(cost>=best||!serveLeg43(a,x,z,g[0],g[1])||!serveLeg43(a,a.x,a.y,x,z))continue
       const t=serveTurn43(a,a.x,a.y,a.a,h),s=serveTurn43(a,x,z,h,w)
       if(t==null||s==null)continue
       const score=cost+.16*(Math.abs(t)+Math.abs(s))
       if(score<best){best=score;point={x,z,goal:g}}
     }
   }
   return a.serve43=point
 }
 function move(a){
   if(n.path6&&!a.cart7&&(!(a.chair>=0)||!(a.exitChair>=0)&&dsq(a.goal[0]-a.x,a.goal[1]-a.y)>1.2)&&giveWay(a))return false
   if(a.pivotX==null||dsq(a.x-a.pivotX,a.y-a.pivotY)>.49){
     a.pivotX=a.x;a.pivotY=a.y;a.jam=0;a.yielding=0
   }else a.jam=(a.jam||0)+STEP
   if(a.jam>1.25&&a.yielding<=0&&((a.id*13+Math.floor(8*a.jam))%11===0)){
      let best=-1e4,bearing=0
      const out47=!a.out47&&a.goal&&n.privyAt(a.x,a.y)!=='S'&&n.privyAt(a.goal[0],a.goal[1])!=='S' // 스크린 앞이 가장 트였다고 그리로 비켜서려다 모서리에 갇히던 것
      for(let i=0;i<28;i++){
        let w=TAU*(i/28)+.07*a.seed,x=a.x,y=a.y,score=0
        for(let j=0;j<14;j++){
          x+=.09*Math.sin(w);y+=.09*Math.cos(w)
          if(!free(x,y,.265,a.chair)||near(x,y,a,bufferRadius)||out47&&n.privyAt(x,y)==='S')break
          score+=1
          if(free(x,y,.45))score+=.58
          if(!near(x,y,a,.67))score+=.58
        }
        score+=Math.sin(i*123.3+a.seed*2.12)*.18
        if(score>best){best=score;bearing=w}
      }
      if(best>.50){a.yielding=5+(a.id%4);a.bearing=bearing}
   }

   let g=a.goal,dx=g[0]-a.x,dy=g[1]-a.y,dist=Math.hypot(dx,dy),goal=anchor(g)
   if(goal<0){
     globalThis.Audit38.log('replan',{floor:a.f?.key,id:a.id,goal:g.slice(0,2),state:a.state})
     a.blocked=7;return false
   }
   const edge47=(x,y)=>[[.2,0],[-.2,0],[0,.2],[0,-.2]].some(q=>n.privyAt(x+q[0],y+q[1])!=='S')
   let chair=a.chair,field=a.field||(a.field=n.flow(goal))
   let c=ids[grid(a.x,a.y)];const off6=!(c>=0)&&!(chair>=0)
   // 의자 옆 0.9 m 안에서는 몸을 틀어 좁게 지나감
   const slim=chair>=0&&(a.exitChair>=0||dist<.9||!free(a.x,a.y,.262,chair)),tight9=slim&&n.tight(a.x,a.y,chair,.5);let R1=tight9?.178:slim?.212:.265,R2=tight9?.176:slim?.21:.261
   // 물건에서 몇 mm 모자라게 선 때(의자에서 막 나옴 등): 그만큼 몸을 틀어 빠져나옴. 전에는 어느 쪽으로도 못 디뎌 그대로 굳었음
   if(!slim&&!free(a.x,a.y,.265,chair)){R1=.252;R2=.251;if(!free(a.x,a.y,.252,chair)){R1=.215;R2=.213}}
   if(off6&&!slim&&R1>.252){R1=.254;R2=.252}
   if(slim&&!tight9&&!free(a.x,a.y,.212,chair)){const near6=n.tight(a.x,a.y,chair);R1=near6?.178:.206;R2=near6?.176:.206}
   if(!(c>=0))c=nearest(a.x,a.y,1.25,chair,slim?R2:0)
   if(c<0)for(const r of radii31)if(c<0)c=nearest(a.x,a.y,1.6,chair,r)
   // 격자 밖 작은 홈에 들어가 가장 가까운 길까지 곧은 줄이 막힌 때: 걸어 들어온 쪽으로 되돌아 나옴(자리를 옮겨 놓지 않음). 전에는 여기서 멈춰 그 층 사람이 모두 꺼졌음
   let reverse=false
   if(c<0){n.strays=(n.strays||0)+1;c=a.edge29??-1;if(c<0){let e=1e9;for(let i=0;i<n.N;i++){const d=dsq(X[i]-a.x,Y[i]-a.y);if(d<e){e=d;c=i}}}if(c<0){a.frozen+=STEP;a.blocked+=STEP;return false}reverse=true}else a.edge29=c
   // 스크린 앞·의자 줄 사이(5)의 가장자리에 걸친 사람은 바로 옆 바깥 칸에서 길을 셈: 안으로 질러가려다 모서리에 갇히지 않게
   // 그 안의 의자에서 막 일어난 사람(out47)은 밖에 나올 때까지 가까운 쪽으로 그대로 나감
   const was47=n.privy[c]===5&&n.privy[goal]!==5;if(chair>=0&&n.privy[c]===5)a.out47=true;else if(a.out47&&n.privyAt(a.x,a.y)!=='S')a.out47=false;if(was47&&!a.out47&&(n.privyAt(a.x,a.y)!=='S'||edge47(a.x,a.y))){let e=.5,q=-1;for(let i=c*8,z=i+deg[c];i<z;i++){const v=links[i],m=dsq(X[v]-a.x,Y[v]-a.y);if(n.privy[v]!==5&&m<e&&line(a.x,a.y,X[v],Y[v],R2,chair)){e=m;q=v}}if(q>=0)c=q}
   let d=field[c]+Math.min(1,dist)
   if(d<a.best-.30){a.best=d;a.blocked=0}
   else a.blocked+=STEP
   // 좁은 좌석에서 나가는 한 걸음도 도착점에서 다시 설 수 있어야 한다.
   const standingRadius=(x,y)=>R1<.2&&!n.tight(x,y,chair)?a.f.p.upper?.212:.207:R1
   // 2.5초 넘게 못 나아감: 앉아 있거나 가만히 선 사람이 길목을 막은 것 → 그 사람들 둘레를 막은 것으로 치고 다른 길을 셈(12/27: 7층에서 뒤 의자 손님이 막은 틈으로 77초 동안 되풀이해 들어감. 전에는 길이 사람을 몰라 늘 같은 틈으로 이끎)
   if(a.blocked>2.5&&dist>.8&&!a.cart7&&(!a.party29||n.key==='7F'/* 일행까지 돌아가는 것은 식당층만: 다른 층(15층)에서는 되레 막혔음 */)&&!a.fam6&&!((a.wait44=(a.wait44||0)-STEP)>0)){a.wait44=4;const w=around44(a,goal,field.bar);if(w&&w[c]<65535){a.field=field=w;a.best=Infinity;a.blocked=0;a.via=null;a.yielding=0;n.around44=(n.around44||0)+1}}
   let b=0,high=Math.min(dist,a.speed*STEP),doDirect=dist<1.35&&line(a.x,a.y,g[0],g[1],tight9?.177:slim?.211:.258,chair)
   if(dist<.00001)return true
   if(a.blocked>=.5&&!a.via&&a.tryAt<=0&&dist>.215){
     a.via=detour(a,c,field);a.tryAt=a.via?Math.min(6,.38*a.via.length+.25):.3
   }
   a.tryAt-=STEP
   if(a.via){
    while(a.via.length&&dsq(a.x-X[a.via.at(-1)],a.y-Y[a.via.at(-1)])<.026)a.via.pop()
    if(!a.via.length||a.tryAt<0||a.frozen>1.125){a.via=null;a.tryAt=0}
   }
   if(!doDirect||a.via&&dist>.28){
    let u=c
    if(a.via){u=a.via.at(-1);if(u>=0)high=Math.min(high,Math.max(.055,Math.hypot(X[u]-a.x,Y[u]-a.y)))}
    else if(field[c]>0){
     for(let step=0;step<4;step++){
      let dest=-1,score=Infinity
      for(let i=u*8,e=i+deg[u];i<e;i++){
        let v=links[i]
        if(field[v]>=field[u]||n.shut&&n.shut[v]||field.bar&&field.bar[v]&&!field.bar[u]&&v!==goal)continue // 막은 칸은 안에 있는 사람이 나올 때만 씀. 전에는 값이 낮다고 그리로 끌려가 어귀에서 몇 분씩 서 있었음(7층 490초)
        let l=field[v]+n.cost[v]+.035*Math.hypot(X[v]-g[0],Y[v]-g[1])+.2*dsq(a.x-X[v],a.y-Y[v])
        if(l<score){score=l;dest=v}
      }
      // 걷는 칸 밖(좁은 틈)에 들어가 있으면 다음 칸이 아니라 가장 가까운 칸으로 곧게 되돌아 나옴. 전에는 비스듬히 가려다 틈 벽에 막혀 몇십 초씩 굳었음
      if(step===0&&off6&&dest>=0&&!line(a.x,a.y,X[dest],Y[dest],R2,chair))break
      if(dest<0||step>0&&!line(a.x,a.y,X[dest],Y[dest],tight9?.18:slim?.215:.272,chair))break
      u=dest
     }
    }
    dx=X[u]-a.x;dy=Y[u]-a.y;doDirect=false
   }
   if(reverse){dx=X[c]-a.x;dy=Y[c]-a.y;doDirect=false;a.yielding=0}
   b=Math.atan2(dx,dy)
   // 넓은 길에서는 사람마다 다르게 조금씩 오른쪽으로 비켜 걸음(한 줄로 행진하지 않고, 마주 오는 사람과 갈라짐)
   if(!doDirect&&!a.via&&dist>2.2&&a.lane6){const lane=a.door9?Math.max(.3,a.lane6):n.count7>200?Math.max(.34,a.lane6):a.lane6/* 입구에서는 모두 오른쪽으로 비켜 걸음 */;const w=b,ox=a.x-Math.cos(w)*lane+Math.sin(w)*1.1,oy=a.y+Math.sin(w)*lane+Math.cos(w)*1.1;if(free(ox,oy,.42)&&line(a.x,a.y,ox,oy,.3,chair))b=Math.atan2(ox-a.x,oy-a.y)}
   // 앞 1.3 m 에 사람이 몰려 있으면 같은 통로의 빈 쪽으로 돌아감(모두 가장 짧은 한 줄로만 다녀 넓은 복도에서도 뭉치던 것). 고른 쪽은 1초 지킴
   if(!doDirect&&!a.via&&!reverse&&dist>2.4&&chair<0&&!a.cart7&&!(a.yielding>0)){
     if(a.wide7&&(a.wide7.n-->0))b+=a.wide7.o
     else{a.wide7=null
       const see=o=>{const x=a.x+1.3*Math.sin(b+o),y=a.y+1.3*Math.cos(b+o),k=ids[grid(x,y)];return !(k>=0)||n.shut&&n.shut[k]||n.privy[k]||!free(x,y,.4)||o&&!line(a.x,a.y,x,y,.29)?99:n.throng(x,y,a,1.15)+Math.abs(o)*.7+Math.max(0,field[k]-field[c])*.12}
       const s0=see(0);if(s0>1.5&&s0<99){let best=s0-.6,q=0;for(const o of [.5,-.5,.95,-.95,1.35,-1.35]){const s=see(o);if(s<best){best=s;q=o}}if(q){a.wide7={o:q,n:8};b+=q}}}
   }
   // 비켜 서다가 남의 화장실 입구로 들어서지 않음
   let in6=null;const own6=n.privy[goal],shy6=(x,y)=>{const k=ids[grid(x,y)];if(in6??=!!n.privyAt(a.x,a.y))return own6!==5&&!a.out47&&a.blocked<6&&n.privyAt(a.x,a.y)==='S'&&n.privyAt(x,y)==='S'&&edge47(a.x,a.y)&&!edge47(x,y)/* 스크린 앞 가장자리에 걸친 사람은 더 안쪽으로는 안 비킴 */;if(k>=0&&n.privy[k]===5)return own6!==5&&(!was47||n.privyAt(x,y)==='S'/* 선 칸은 걸쳤어도 몸은 아직 밖: 안으로는 안 디딤 */);if(n.privyAt(x,y)==='S')return false/* 스크린 앞·의자 줄 사이는 칸으로만 봄(선과 칸이 어긋난 모서리에 40초 갇힘) */;if(k>=0&&n.privy[k]>0&&n.privy[k]!==own6&&!(n.privy[k]===n.privy[c]/* 문턱에 이미 서 있으면 나오는 걸음은 디딤: 점검 마친 직원이 1층 화장실 문턱(314,18)에서 223초 서 있었음 */))return true;const w=n.privyAt(x,y);return !!w&&' FMANS'.indexOf(w)!==own6}
   let nextX=a.x,nextY=a.y,scale=high
   let side=a.side;{const o=arc(a.a-b);if(Math.abs(o)>.3&&Math.abs(o)<2.6)side=o<0?-1:1}// 이미 튼 쪽으로 마저 비켜 감(좌우로 까딱거리지 않게)
   if(a.yielding>0){a.yielding--;b=a.bearing;high=a.speed*STEP*.77;doDirect=false}
   // While stepping out of an unmapped recess, follow the first visible
   // bend of the family's shared route instead of turning back into it.
   const guide42=a.fam6?.ahead42
   if(guide42&&a===a.fam6.lead&&a.state==='famWalk'&&line(a.x,a.y,guide42.x,guide42.z,.265)){
     b=Math.atan2(guide42.x-a.x,guide42.z-a.y);doDirect=false
   }
   // 직원층 좁은 카드문에서 정면이 막히면 비켜 설 수 있는 통로 쪽으로 먼저 향한다.
   if(n.key==='14F'&&route42&&a.role==='employee'&&chair<0&&
      !a.cart7&&!a.party29&&!a.door7&&a.jam>10&&dist>1.2&&Math.abs(a.x-268.47)<.65&&Math.abs(a.y+47.60)<.68){
     let best=-1,heading
     for(let i=0;i<32;i++){
       const w=i*TAU/32,vx=Math.sin(w),vy=Math.cos(w)
       let score=0
       for(let j=1;j<=16;j++){
         const x=a.x+j*.075*vx,y=a.y+j*.075*vy
         if(!free(x,y,.265)||shy6(x,y)||near(x,y,a,bufferRadius))break
         const k=ids[grid(x,y)]
         if(k>=0&&field[k]<field[c])score=j+Math.min(8,.45*(field[c]-field[k]))
       }
       if(score>best){best=score;heading=w}
     }
     if(best>3){b=heading;a.yielding=0}
   }
   if(serve43&&a.tray&&a.role==='server'&&a.state==='bring'&&chair<0&&dist<.65){
     const p=servePath43(a,g)
     if(p){
       const h=Math.atan2(p.x-a.x,p.z-a.y),turn=serveTurn43(a,a.x,a.y,a.a,h)
       if(turn==null)a.serve43=null
       else{
         if(Math.abs(turn)>TURN6){a.a+=Math.sign(turn)*TURN6;return false}
         b=h;scale=Math.min(a.speed*STEP,Math.hypot(p.x-a.x,p.z-a.y))
         a.yielding=0;doDirect=true
       }
     }
   }
   const offsets=doDirect&&dist<.45?small31:wide31
   // 첫 바퀴는 남에게서 0.74 m 떨어지는 걸음만(앞쪽 ±82도), 없으면 둘째 바퀴에서 예전처럼 몸 크기만 지킴
   const roomy=(free(a.x,a.y,.42)||a.blocked<.75)/* 한 줄 통로에서는 서로 기다리다 굳으므로(15층 책상 사이 40초) 넓은 데서만 */&&!(chair>=0)&&!a.cart7&&!a.wheel36&&a.blocked<1.5&&a.frozen<.4&&!a.yielding&&offsets===wide31,turns=roomy?offsets.length+7:offsets.length
   for(let k=roomy?-7:0;k<turns-(roomy?7:0);k++){
     const i=k<0?k+7:k
     let ang=b+offsets[i]*side,v=i<3?scale:scale*.91,x=a.x+v*Math.sin(ang),y=a.y+v*Math.cos(ang)
     if(a.wheel36&&globalThis.Audit37?.inBounds(a,x,y)===false||!free(x,y,standingRadius(x,y),chair)||!free((a.x+x)*.5,(a.y+y)*.5,R2<.2&&!n.tight((a.x+x)*.5,(a.y+y)*.5,chair)?.2065:R2/* 의자에서 나오는 걸음의 가운데도 끝점과 같은 여유로(9층 소파 앞 탁자 모서리를 2 mm 스치던 것) */,chair))continue
     if(globalThis.Audit38?.queueStep?.(a,x,y)===false)continue
     if(a.role==="server"&&a.state==="serverWalk"&&globalThis.Audit37?.clearQueue(a.f,x,y,a.x,a.y)===false&&globalThis.Audit37.clearQueue(a.f,a.x,a.y))continue
     if(shy6(x,y)||k<0&&n.snug(x,y,a)||k>=0&&roomy&&a.blocked<SQ7&&n.snug(x,y,a,CAP7,CAP7))continue // 둘째 바퀴도 1.6초 동안은 0.74 m 를 지키고 기다림(붐비는 목에서 비집고 들어가 뭉치던 것)
     if(a.trolley7&&a.arm7!=null&&n.swing7(a,x,y,a.a+clamp(arc(ang-a.a),-TURN6,TURN6))==null)continue // 끌고 가는 손수레가 남에게 닿는 쪽은 안 디딤
     let other=crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,ang)
     if(other){
       if(i===0&&!a.via){
        // Yield on the right for oncoming traffic. Never push a seated customer.
        let cross=(other.x-a.x)*Math.cos(ang)-(other.y-a.y)*Math.sin(ang)
        if(Math.abs(cross)>.09)side=cross<0?1:-1
       }
       continue
     }
     if(blind31(a,x,y))continue
     nextX=x;nextY=y;break
   }
   if(nextX===a.x&&nextY===a.y&&a.frozen>.25){
     for(let i=0;i<18;i++){
       let w=b+TAU*i/18,x=a.x+.041*Math.sin(w),y=a.y+.041*Math.cos(w)
       if(free(x,y,standingRadius(x,y),chair)&&!shy6(x,y)&&!crowd(a,x,y)&&!passing(a,x,y)&&!trays(a,x,y,w)&&!blind31(a,x,y)){nextX=x;nextY=y;break}
     }
   }
   // 의자에서 나오는 도중 반경 50 cm 경계에 걸리면, 원래 허용된
   // 60 cm 범위 안에서만 몸을 틀어 반 발 물러나 통로를 다시 찾는다.
   if(nextX===a.x&&nextY===a.y&&a.frozen>=2&&a.exitChair>=0&&chair>=0&&
      !tight9&&n.tight(a.x,a.y,chair)&&!free(a.x,a.y,.21,chair)){
     let best=-1e6
     for(let j=0;j<32;j++){
       const w=j*TAU/32,x=a.x+.083*Math.sin(w),y=a.y+.083*Math.cos(w)
       const mx=(a.x+x)*.5,my=(a.y+y)*.5
       if(!free(x,y,n.tight(x,y,chair)?.18:.213,chair)||!free(mx,my,n.tight(mx,my,chair)?.178:.21,chair))continue
       if(crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,w))continue
       const score=(free(x,y,.222,chair)?4:0)+(n.tight(x,y,chair,.49)?2:0)+Math.cos(b-w)
       if(score>best){best=score;nextX=x;nextY=y}
     }
   }
   if(a.wheel36&&globalThis.Audit37?.inBounds(a,nextX,nextY)===false){a.frozen+=STEP;return false}
   if(globalThis.Audit38?.queueStep?.(a,nextX,nextY)===false){nextX=a.x;nextY=a.y}
   let delta=dsq(nextX-a.x,nextY-a.y)
   if(delta>1e-10){
     const to6=Math.atan2(nextX-a.x,nextY-a.y),off=arc(to6-a.a)
     // 그려진 몸이 아직 덜 돌았으면(서 있다 돌아서는 때) 그만큼 더 기다렸다 디딤
     // 카트는 앞머리가 갈 곳만 정하고, 돌면서 나아가는 것은 push.js 가 맡음(여기서도 줄이면 카트가 돌 만큼 못 움직여 제자리에 묶임)
     const k6=a.cart7?1:Math.min(headStep6(off),a.seen6?headStep6(Math.max(0,Math.abs(arc(to6-a.ra))-.75)+TURN6):1)
     if(k6<1){// 돌면서 짧게 디딤. 짧은 걸음도 남과 부딪히지 않을 때만
       const x=a.x+(nextX-a.x)*k6,y=a.y+(nextY-a.y)*k6
       if(free(x,y,standingRadius(x,y),chair)&&!crowd(a,x,y)&&!passing(a,x,y)&&!trays(a,x,y,a.a+off)&&!blind31(a,x,y)){nextX=x;nextY=y}
       else{
         if(carry43&&a.tray&&trays(a,a.x,a.y,a.a+clamp(off,-TURN6,TURN6))){a.frozen+=STEP;return false}
         a.a+=clamp(off,-TURN6,TURN6);return false
       }// 짧게도 못 디디면 제자리에서 몸만 돌림
     }
     a.a+=clamp(off,-TURN6,TURN6)
     if(a.trolley7&&a.arm7!=null){const w=n.swing7(a,nextX,nextY,a.a);if(w==null){a.frozen+=STEP;return false}a.armS7=a.stamp;a.arm7p=a.arm7;a.arm7=w}
     a.x=nextX;a.y=nextY;n.insert(a)
     if(a.trolley7)n.haul7(a,a.stamp)
     a.frozen=0
     if(a.exitChair>=0&&free(a.x,a.y,.273,-1)&&(ids[grid(a.x,a.y)]>=0||nearest(a.x,a.y,1.25,-1,.25)>=0)/* 의자 등 뒤 틈처럼 몸은 들어가도 길이 끊긴 데서는 아직 '의자에서 나오는 중' */){a.exitChair=-1;a.chair=a.goal?.[3]??-1/* 다음 갈 곳도 의자면 그 의자로 */}
   }else a.frozen+=STEP
   return dsq(a.x-g[0],a.y-g[1])<1e-9
 }
 return {move,anchor}
}
