// Plan units are metres. The geometry index tests rounded corners of oriented rectangles.
const U=.28, SX=261,SY=-63, nx=282,ny=344,steps=[1,nx,-1,-nx,nx+1,nx-1,-nx-1,1-nx]
const rad=.25,dsq=(x,y)=>x*x+y*y,sq=(a,b)=>dsq(a[0]-b[0],a[1]-b[1])
const V=(x,y)=>({x,y})
function inside(p,x,y){
 let b=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const u=p[i],v=p[j]
  if((u[1]>y)!==(v[1]>y)&&x<((v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]))b=!b
 }
 return b
}
// inside 와 똑같은 답을 여러 점에 빨리(12/29): 같은 가로줄(y)이면 둘레가 그 줄을 지나는 자리를 한 번만 셈
function fence47(p){
 let a=1/0,b=1/0,c=-1/0,d=-1/0,row=NaN,n=0;const X=[]
 for(const q of p){if(q[0]<a)a=q[0];if(q[0]>c)c=q[0];if(q[1]<b)b=q[1];if(q[1]>d)d=q[1]}
 a-=1e-6;b-=1e-6;c+=1e-6;d+=1e-6
 return (x,y)=>{
  if(x<a||x>c||y<b||y>d)return false
  if(y!==row){
   row=y;n=0
   for(let i=0,j=p.length-1;i<p.length;j=i++){const u=p[i],v=p[j];if((u[1]>y)!==(v[1]>y))X[n++]=(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]}
  }
  let o=false;for(let i=0;i<n;i++)if(x<X[i])o=!o
  return o
 }
}
function buildNav(d,key){
 const objects=[],boxes=Array.from({length:90*103},()=>[]),bins=Array.from({length:90*103},()=>[])
 const bin=(x,y)=>Math.floor(x-256)+Math.floor(y+66)*90
 const [x0,y0,x1,y1]=d.limits
 function add(x,y,w,h,a,type,id){
   const c=Math.cos(a),s=Math.sin(a),k={x,y,u:w/2,v:h/2,c,s,type,id}
   objects.push(k)
   const dx=(Math.abs(w*c)+Math.abs(h*s))*.5+.76,dy=(Math.abs(w*s)+Math.abs(h*c))*.5+.76
   for(let j=Math.floor(y-dy);j<=y+dy;j++)for(let i=Math.floor(x-dx);i<=x+dx;i++)boxes[bin(i,j)]?.push(k)
 }
 // 12층 북쪽은 2개 동 사이에 보행판이 없다. 바깥 윤곽은 양쪽을 한꺼번에 감싼다.
 // floor-12F.plate의 안쪽 끝은 x=33.28 / 46.72, 북측 시작은 y=61.75(세계 좌표 260+x,18-y).
 if(key==='12F')add(300,-52.875,13.44,18.25,0,'court38',-1)
 // Retain the 12F fire leaves in both the public and the staff graph.
 // The latter is rebuilt from a list that drops generic door records.
 // No leaf controller means the pictured slab stays shut.
 const lock41=globalThis.ANSArm41&&key==='12F'
 const fire41=lock41?[
  [281.2,-49.8,0],[318.8,-49.8,0],[277.2,-47.6,0],[322.8,-47.6,0],
  [281.2,-47.6,0],[318.8,-47.6,0],[266,-31,0],[334,-31,0],
  [268,-29.5,Math.PI/2],[332,-29.5,Math.PI/2]
 ]:[]
 const isFire=(x,z)=>fire41.some(p=>Math.abs(x-p[0])<.015&&Math.abs(z-p[1])<.015)
 for(let [k,x,y,w,h,a,,id]of d.items){
  if(k==='door'&&lock41&&isFire(x,y))continue
  add(x,y,w,h,a,k,id)
 }
 for(const [x,z,a] of fire41){
  add(x,z,1.4,.14,a,'fire41',-1)
  const p=objects.at(-1)
  p.open41=()=>{
   const h=globalThis.ANSArm41?.leaves?.get(key+'|'+x+'|'+z)
   return !!h&&h.open>=.985
  }
 }
 for(const p of d.cores)for(let j=0;j<p.length;j++){
   let [x,y]=p[j],[a,b]=p[(j+1)%p.length]
   add((x+a)/2,(y+b)/2,Math.hypot(x-a,y-b),.025,Math.atan2(y-b,a-x),'core',null)
 }
 for(let i=0;i<d.chairs.length;i++){
   let [x,y,a,,w=.43,h=.44]=d.chairs[i];add(x,y,w,h,a,'chair',i)
 }
 const chairs=d.chairs.length
 // 건물 둘레 밖은 못 디딤. 벽 물건이 없는 앞면(7층 휜 유리)에서 긴 의자 뒤로 빠져나가 건물 밖에 갇히던 것. 칸마다 0 안 · 1 둘레가 지나감 · 2 밖
 const zone=new Uint8Array(90*103),B=d.boundary,edge47=fence47(B),core47=d.cores.map(fence47);for(let k=0;k<zone.length;k++)zone[k]=edge47(256+k%90+.5,-66+(k/90|0)+.5)?0:2
 for(let i=0;i<B.length;i++){const p=B[i],q=B[(i+1)%B.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.05)||1;for(let j=0;j<=n;j++){const k=bin(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n);if(k>=0&&k<zone.length)zone[k]=1}}
 // bench: 앉은 채 같은 긴 의자 위를 옆으로 옮길 때만 참(seats9.js) — 이어진 앉는 칸끼리는 한 물건으로 봄
 function free(x,y,r=.258,owner=-1,bench=false){
   if(x<x0+r||y<y0+r||x>x1-r||y>y1-r)return false
   const cell=bin(x,y);if(zone[cell]&&(zone[cell]===2||!edge47(x,y)))return false
   let row=boxes[cell]
   for(let i=0;i<row.length;i++){
    const k=row[i];if(k.type==='fire41'&&k.open41())continue
    if(k.type==='chair'&&(k.id===owner||bench&&owner>=0&&d.chairs[k.id][8]&&d.chairs[owner][8]&&dsq(k.x-x,k.y-y)<1.3))continue
    const a=x-k.x,b=y-k.y,l=Math.abs(k.c*a-k.s*b)-k.u,t=Math.abs(k.s*a+k.c*b)-k.v
    if(l>=r||t>=r)continue
    if(l<=0||t<=0||l*l+t*t<r*r)return false
   }
   return true
 }
 function line(x,z,y,w,r=.26,id=-1){
   let n=Math.max(1,Math.ceil(Math.hypot(y-x,w-z)/.099))
   for(let i=1;i<=n;i++)if(!free(x+(y-x)*i/n,z+(w-z)*i/n,r,id))return false
   return true
 }
 const grid=(x,y)=>Math.round((x-SX)/U)+nx*Math.round((y-SY)/U),gx=i=>SX+(i%nx)*U,gy=i=>SY+Math.floor(i/nx)*U
 const total=nx*ny,mask=new Uint8Array(total),ids=new Int32Array(total),queue=new Int32Array(total)
 for(let i=0;i<total;i++){
   let x=gx(i),y=gy(i)
   if(!free(x,y,.279)||!edge47(x,y))continue
   let busy=false;for(let j=0;j<core47.length;j++)if(core47[j](x,y)){busy=true;break}
   if(!busy)mask[i]=1
 }
 // 손님이 다니는 덩어리 = 계산대 앞·문 앞 자리(anchors)가 가장 많이 든 덩어리. 없으면 가장 넓은 것.
 const wish=new Map();for(const [x,y] of d.anchors||[]){const m=grid(x,y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=m+i+j*nx;wish.set(k,(wish.get(k)||0)+1)}}
 let largest=[],regions=[],top=-1;const parts=[]
 for(let k=0;k<total;k++){
   if(mask[k]!==1)continue
   let n=1;queue[0]=k;mask[k]=2
   for(let i=0;i<n;i++){
    let a=queue[i]
    for(let j=0;j<4;j++){
     let b=a+steps[j]
     if(mask[b]===1){mask[b]=2;queue[n++]=b}
    }
   }
   let score=n/total;if(wish.size)for(let i=0;i<n;i++)score+=wish.get(queue[i])||0
   if(score>top){top=score;largest=queue.slice(0,n)}
   if(n>1200&&score>=2)parts.push(queue.slice(0,n))
   if(n>230)regions.push([n,gx(k).toFixed(1),gy(k).toFixed(1)])
 }
 // 가운데가 뚫려 두 쪽으로 나뉜 층(12층): 승강기가 있는 넓은 쪽은 모두 씀. 서로 걸어서 오갈 수는 없으므로 자리를 고를 때 같은 쪽만 고름(same)
 const halves=parts.length>1&&d.halves?parts:null;if(halves){const all=new Int32Array(halves.reduce((n,p)=>n+p.length,0));let at=0;for(const p of halves){all.set(p,at);at+=p.length}largest=all}
 mask.fill(0);ids.fill(-1)
 for(let i=0;i<largest.length;i++){ids[largest[i]]=i;mask[largest[i]]=1}
 const N=largest.length,X=Float32Array.from(largest,gx),Y=Float32Array.from(largest,gy)
 const part=halves?Uint8Array.from({length:N},(_,i)=>{let s=0;for(let k=0;k<halves.length;k++){s+=halves[k].length;if(i<s)return k}return 0}):null
 const links=new Int32Array(N*8),deg=new Uint8Array(N)
 for(let a=0;a<N;a++){
   let i=largest[a]
   for(let j=0;j<8;j++){
    let b=i+steps[j]
    if(!mask[b])continue
    if(j>3&&(!mask[i+steps[j-4]]||!mask[i+steps[(j-3)%4]]))continue
    if(!free((X[a]+gx(b))*.5,(Y[a]+gy(b))*.5,.266))continue
    links[8*a+deg[a]++]=ids[b]
   }
 }
 // 화장실·탈의실·수유실 칸: 거닐거나 비켜 서거나 처음 자리를 정할 때 안 들어감. 값 = 누가 쓰는 곳인가(F 여자 · M 남자 · A 가족 · N 수유실 · S 스크린 앞과 의자 줄 사이: 앉으러 가고 나오는 사람만, 광수 12/29)
 const room47=(d.privy||[]).map(q=>[fence47(q.p),q]),privyAt=(x,y)=>{let r='';for(const [at,q] of room47)if(at(x,y)&&(!r||q.sex!=='A'))r=q.sex;return r},privy=new Uint8Array(N);if(d.privy?.length)for(let i=0;i<N;i++){const w=privyAt(X[i],Y[i]);if(w)privy[i]=' FMANS'.indexOf(w)}
 // body: 의자에 드나들 때는 몸을 옆으로 틀어 .18 m 로 봄(식탁 밑에 밀어 넣은 의자)
 function nearest(x,y,r=.9,chair=-1,body=0){
   const strict=true
   if(x<x0||y<y0||x>x1||y>y1)return -1
   let best=-1,err=r*r,k=grid(x,y),m=Math.ceil(r/U)
   if(ids[k]>=0&&(!strict||line(x,y,X[ids[k]],Y[ids[k]],body||.255,chair)))return ids[k]
   for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
     let a=ids[k+j*nx+i];if(a<0)continue
     let e=dsq(X[a]-x,Y[a]-y);if(e>err)continue
     if(strict&&!line(x,y,X[a],Y[a],body||.257,chair))continue
     err=e;best=a
   }
   return best
 }
 const same=(x,y,p)=>{if(!part||!x&&!y)return true;const a=nearest(x,y,1.6),b=nearest(p[0],p[1],1.25,p[3]??-1,p[3]>=0?.18:0);return a<0||b<0||part[a]===part[b]}
 // Dial buckets keep per-destination flow fields cheap. Leave the half-metre
 // behind the chairs to their occupants. Prefer a through aisle passable both ways.
 const cache=new Map(),cost=new Uint8Array(N),buckets=Array.from({length:32},()=>[])
 // 의자에 앉은 사람의 무릎·발이 놓이는 자리(의자 가운데서 보는 쪽 0.42 m 앞): 길이 되도록 비켜 감. 앉은 사람 몸 가운데에서 0.52 m 만 지키면 바로 앞을 지날 때 무릎을 0.1 m 앞에서 스쳤음(7층 의자 430·11층 의자 88, 12/30)
 const KNEE48=.42,knee48=new Uint8Array(N);for(const c of d.chairs){const x=c[0]+KNEE48*Math.sin(c[2]),y=c[1]+KNEE48*Math.cos(c[2]),k=grid(x,y);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const v=ids[k+j*nx+i];if(v>=0&&dsq(X[v]-x,Y[v]-y)<.1225)knee48[v]=1}}
 for(let i=0;i<N;i++)cost[i]=(free(X[i],Y[i],.665)?0:free(X[i],Y[i],.52)?1:free(X[i],Y[i],.411)?3:8)+(knee48[i]?3:0)+(privy[i]===5?8:0)/* 스크린 앞·의자 줄 사이: 앉았다 나올 때 다른 줄 앞으로 질러가지 않고 가까운 끝으로 나와 돌아감 */
 // 39 · active walkers already own their fields. Cache only a small hot set strongly.
 const cap39=globalThis.ANS_MEMORY39?Math.max(8,globalThis.ANS_NAV47!==true?Math.min(64,Math.floor(2097152/(N*2))):Math.min(320,Math.floor(12582912/(N*2)))/* 12/30: 320장으로 늘리면 셈은 줄지만 일행 옆걸음이 1층 5번·7층 17번 생겨(몸 검사) 꺼 둠 */):420
 const live39=globalThis.ANS_MEMORY39&&typeof WeakRef==='function'?new Map():null
 function remember39(node,field){
    if(cache.size>=cap39)cache.delete(cache.keys().next().value)
    cache.set(node,field)
    if(live39){
      if(live39.size>1024)for(const [k,ref] of live39)if(!ref.deref())live39.delete(k)
      live39.set(node,new WeakRef(field))
    }
    return field
 }
 function flow(node){
    let field=cache.get(node);if(field)return field
    if(node<0)throw Error('destination missing')
    field=live39?.get(node)?.deref()||distanceMap(N,links,deg,cost,X,Y,buckets,node,privy)
    return remember39(node,field)
 }
 // 1m 칸. 주변 9칸의 비어 있지 않은 칸만, 기존과 같은 행·열 순서로 방문한다.
 const busy31=new Uint16Array(bins.length),offs31=new Int16Array([-91,-90,-89,-1,0,1,89,90,91])
 function change31(k,on){
   for(let j=0;j<9;j++){
    const r=k-offs31[j]
    if(on)busy31[r]|=1<<j
    else busy31[r]&=~(1<<j)
   }
 }
 function insert(a){
   const k=bin(a.x,a.y)
   if(a.bin===k&&a.park===bins)return
   remove(a);if(!bins[k].length)change31(k,true);bins[k].push(a);a.bin=k;a.park=bins
 }
 function remove(a){
   if(!a.park)return
   const list=a.park[a.bin],i=list.indexOf(a)
   if(i>=0){list[i]=list[list.length-1];list.pop();if(!list.length)change31(a.bin,false)}
   a.park=null
 }
 function near(x,y,self,range=.54){
   const k=bin(x,y);let best=range*range,out=null
   let m=busy31[k]
   while(m){
    const bit=m&-m,j=k+offs31[31-Math.clz32(bit)],q=bins[j];m^=bit
    for(let i=0;i<q.length;i++){
     const a=q[i]
     if(a===self||self&&a.master===self)continue
     const t=dsq(a.x-x,a.y-y)
     if(t<best){best=t;out=a}
    }
   }
   return out
 }
 // (x,y)에 서면 몸이 앉은 사람의 무릎·발에 닿나. 이미 그 안이면 멀어지는 걸음은 됨. 제 의자에 드나드는 사람·음식 나르는 직원은 몸이 닿지 않는 데까지만(0.25 m)
 // 앉으러 들어가는 중이면 앉을 의자 앞을 미리 비워 둠. 일어나는 중이면 다 일어날 때까지(앉음값 절반) 셈
 function legs(x,y,a,R=a&&(a.chair>=0||a.exitChair>=0||a.role==='server')?.25:.30){
   const h=bin(x,y)
   for(let m=busy31[h];m;m&=m-1){const q=bins[h+offs31[31-Math.clz32(m&-m)]];for(let i=0;i<q.length;i++){const o=q[i]
     if(!(o.chair>=0)||o===a||a&&a.fam6&&a.fam6===o.fam6)continue
     const s9=o.seat9,c=s9?.way==='in'?d.chairs[s9.p.j]:null
     if(!c&&(o.goal||o.exitChair>=0||s9)&&!(o.sit4>.5&&!(o.goal&&!s9)))continue
     const u=(c?c[0]:o.x)+KNEE48*Math.sin(c?c[2]:o.a),v=(c?c[1]:o.y)+KNEE48*Math.cos(c?c[2]:o.a),e=dsq(u-x,v-y);if(e<R*R&&(!a||e<dsq(u-a.x,v-a.y)-1e-6))return o}}
   return null
 }
 // 이 의자에 앉으면 무릎이 앞에 선 사람에게 닿나
 const kneeRoom=(p,a)=>{const o=near(p[0]+KNEE48*Math.sin(p[2]),p[1]+KNEE48*Math.cos(p[2]),a,.31);return !o||!!o.goal||!!o.ghost||o.chair>=0&&dsq(o.x-p[0]-KNEE48*Math.sin(p[2]),o.y-p[1]-KNEE48*Math.cos(p[2]))>.0625/* 마주 붙은 의자: 지하 1층 740·742 는 앞사람 엉덩이까지 0.59 m */}
 // 사람이 아닌 '비켜 갈 것'(짐수레·손수레)을 만들고 옮기는 곳은 여기 하나. 필요한 칸을 모두 채우고, 길 칸 밖(하역장 등)이면 빼 둠(전에는 칸이 없어 그 층 사람이 모두 꺼졌음: 지하 1층)
 function thing7(g,id,x,y,yaw,master){g=g||{id,ghost:1,thing7:true,role:'ghost',state:'thing',tray:false,chair:-1,sit4:0,goal:null,bin:-1,park:null,born:-1,stamp:0,master:master||{stamp:0}}
  if(g.home7&&g.home7!==api7)g.home7.remove(g);g.home7=api7;g.px=g.x??x;g.py=g.y??y;g.x=g.rx=x;g.y=g.ry=y;g.a=yaw;if(Number.isFinite(x+y)&&bins[bin(x,y)]&&x>x0&&x<x1&&y>y0&&y<y1)insert(g);else remove(g);return g}
 // 서로 모르는 사람 사이의 편한 거리: 갈 자리가 남(일행·가족·카트 짝 빼고)에게서 r 안이면서 지금보다 더 가까워지면 참. 딱딱한 몸 크기(0.52~0.54 m)와 따로, 돌아갈 데가 있을 때만 지킴
 const kin=(a,o)=>o.ghost||a.party29&&a.party29===o.party29||a.fam6&&a.fam6===o.fam6||a.pair&&a.pair===o.pair||a.s&&o.s===a.s||o.wc33||o.ride6
 function snug(x,y,a,r=.8,cap=9){const h=bin(x,y);for(let m=busy31[h];m;m&=m-1){const q=bins[h+offs31[31-Math.clz32(m&-m)]];for(let i=0;i<q.length;i++){const o=q[i];if(o===a||o.master===a||o.chair>=0&&!o.goal)continue;const d=dsq(o.x-x,o.y-y),R=Math.min(cap,o.goal&&a.goal?(Math.cos(o.a-a.a)<-.4?1:.95):r);if(d<R*R&&!kin(a,o)&&d<dsq(o.x-a.x,o.y-a.y)-1e-6)return true}}return false}
 // 둘레 r m(3 m 까지) 안에 걷거나 선 남의 수
 function throng(x,y,a,r=1.6){const h=bin(x,y),w=Math.ceil(r);let n=0;for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const q=bins[h+j*90+i];if(q)for(let k=0;k<q.length;k++){const o=q[k];if(o!==a&&!o.ghost&&!(o.chair>=0)&&!(a&&kin(a,o))&&dsq(o.x-x,o.y-y)<r*r)n++}}return n}
 // 직원이 끄는 손수레가 놓인 쪽(arm7). 몸이 돈다고 수레가 휙 따라 돌지 않고, 남에게 닿지 않는 만큼만 따라옴(전에는 제자리에서 돌 때 수레가 곁의 사람을 쓸고 지나감). 닿지 않을 자리가 없으면 null → 그 걸음은 안 디딤
 const ARM7=.44
 function swing7(a,x,y,yaw){
  const cur=a.arm7,ox=a.x+ARM7*Math.cos(cur),oy=a.y-ARM7*Math.sin(cur),was=free(ox,oy,.26),w=arc(yaw-cur),v=Math.max(-.3,Math.min(.3,w));let out=null,rest=9
  for(const d of [v,v/2,0,.15,-.15,.3,-.3]){const e=Math.abs(arc(w-d));if(e>=rest)continue;const X=x+ARM7*Math.cos(cur+d),Y=y-ARM7*Math.sin(cur+d),o=near(X,Y,a,.52);if(o&&dsq(o.x-X,o.y-Y)<=dsq(o.x-ox,o.y-oy)||was&&!free(X,Y,.26))continue;rest=e;out=cur+d}
  return out
 }
 function haul7(a,step){
  if(a.arm7==null||a.armF7!==api7){let s=-9;for(let i=0;i<24;i++){const w=a.a+i*Math.PI/12,X=a.x+ARM7*Math.cos(w),Y=a.y-ARM7*Math.sin(w),o=near(X,Y,a,.6),q=(free(X,Y,.26)?1:0)+(o?0:2)-.02*Math.min(i,24-i);if(q>s){s=q;a.arm7=w}}a.arm7p=a.arm7;a.armF7=api7;a.armS7=step}
  if(a.armS7!==step){a.armS7=step;a.arm7p=a.arm7;let w=swing7(a,a.x,a.y,a.a);if(w==null){let far=-1;for(const d of [0,.2,-.2,.4,-.4,.6,-.6]){const X=a.x+ARM7*Math.cos(a.arm7+d),Y=a.y-ARM7*Math.sin(a.arm7+d),o=near(X,Y,a,.8),e=(o?dsq(o.x-X,o.y-Y):.64)+(free(X,Y,.26)?.1:0);if(e>far){far=e;w=a.arm7+d}}}a.arm7=w}
  a.cart8=thing7(a.cart8,85000+a.id,a.x+ARM7*Math.cos(a.arm7),a.y-ARM7*Math.sin(a.arm7),a.arm7,a)
 }
 // 자기 의자 바로 곁(0.6 m)에서만 몸을 옆으로 틀어 .178 m 로 지나감. 그 밖의 의자 사이는 .212 m
 const tight=(x,y,c,r=.6)=>{const q=d.chairs[c];return !!q&&dsq(x-q[0],y-q[1])<r*r}
 const api7={key,N,part,same,privy,privyAt,tight,regions,objects,boxes,bins,busy31,offs31,bin,insert,remove,near,legs,kneeRoom,snug,throng,thing7,swing7,haul7,free,line,mask,grid,X,Y,ids,links,deg,flow,cache,nearest,cost,cap39,remember39}
 return api7
}

// privy: 화장실·탈의실을 지름길로 쓰지 않음. 그 안에서 나오는 길과 그 안이 갈 곳인 길만 이어 줌
function distanceMap(N,links,deg,cost,X,Y,buckets,node,privy=null){
  const own6=privy?privy[node]:0
  // 한 칸의 가중치는 최대 31. 더 짧은 길을 찾으면 이전 통에서 즉시 꺼낸다.
  // 같은 그래프의 다음 목적지는 작업 배열을 공유한다. 결과 표는 목적지별로 소유한다.
  let w=buckets.work31
  if(!w||w.links!==links){
    const delta=new Uint8Array(links.length)
    for(let k=0;k<N;k++)for(let j=k*8,end=j+deg[k];j<end;j++){
      const a=links[j];delta[j]=(X[a]!==X[k]&&Y[a]!==Y[k])?3:2
    }
    w=buckets.work31={links,delta,head:new Int32Array(32),prev:new Int32Array(N),next:new Int32Array(N)}
  }
  const {head,prev,next,delta}=w,field=new Uint16Array(N)
  head.fill(-1);field.fill(65535);head[0]=node;field[node]=0;next[node]=-1;prev[node]=-1
  let v=0,pending=1
  while(pending){
    const k=head[v&31]
    if(k<0){v++;continue}
    const n=next[k];head[v&31]=n;if(n>=0)prev[n]=-1;pending--
    const base=v+cost[k]
    for(let j=k*8,end=j+deg[k];j<end;j++){
      const a=links[j],val=base+delta[j],old=field[a]
      if(old<=val||privy&&privy[k]&&privy[k]!==own6&&privy[a]!==privy[k])continue
      if(old!==65535){
        const p=prev[a],q=next[a]
        if(p<0)head[old&31]=q;else next[p]=q
        if(q>=0)prev[q]=p
      }else pending++
      const h=head[val&31];next[a]=h;prev[a]=-1
      if(h>=0)prev[h]=a
      head[val&31]=a;field[a]=val
    }
  }
  return field
}
// Optional, local route preparation. Never blocks offline file: use. No external
// worker or assets required. An immediate cache miss uses the very same solver.
function routeWarmup(sim){
  if(typeof Worker==='undefined')return
  const requests=[]
  for(let f of Object.values(sim.frames)){
    let {N,links,deg,cost,X,Y}=f.nav,p=f.p
    let points=[...sim.active.filter(a=>a.f===f&&a.goal).map(a=>a.goal),
      ...f.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.server&&s.home]),
      ...p.portals.flatMap(s=>[s.out]),...f.returns.flatMap(v=>v.line),
      ...p.desks.map(o=>o.seat),...p.walk,...p.pairs.flat(),...p.look,...p.seats]
    let pending=new Set()
    for(let q of points){
      if(!q||q.off6)continue
      // Only prime graph targets. Child, fitting and WC curves may carry a
      // temporary goal outside the public graph when a parked floor resumes.
      // Do not stamp the point with a failed lookup. Real route requests
      // still go through the strict anchor() check in motion.js.
      let node=q.node
      if(node===undefined)node=f.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0)
      if(node>=0&&!f.nav.cache.has(node))pending.add(node)
    }
    requests.push({key:f.key,N,links,deg,cost,X,Y,privy:f.nav.privy,nodes:[...pending]})
  }
  // 한 차례에 최대 두 목적지만 준비. 실제 새 목적지는 미리 읽을 목록보다 우선한다.
  function workerTask(e){
    const maps=e.data,urgent=[]
    for(const p of maps){p.at=0;p.pending=new Set(p.nodes);p.work={}}
    let scheduled=false
    function schedule(){if(!scheduled){scheduled=true;setTimeout(pump,3)}}
    onmessage=e=>{
      const {key,n}=e.data,p=maps.find(q=>q.key===key)
      if(!p)return
      p.pending.delete(n);urgent.push([p,n]);schedule()
    }
    function send(p,n,live){
      const {key,N,links,deg,cost,X,Y,work,privy}=p
      const field=distanceMap(N,links,deg,cost,X,Y,work,n,privy)
      postMessage({key,n,field,live},[field.buffer])
    }
    function pump(){
      scheduled=false
      for(let i=0;i<2;i++){
        if(urgent.length){const q=urgent.shift();send(q[0],q[1],true);continue}
        const p=maps.find(p=>p.at<p.nodes.length)
        if(!p)return
        const n=p.nodes[p.at++]
        if(p.pending.delete(n))send(p,n,false)
      }
      schedule()
    }
    schedule()
  }
  let url,worker,closed=false
  function end(){
    if(closed)return
    closed=true
    if(worker)worker.terminate()
    if(url)URL.revokeObjectURL(url)
    for(const f of Object.values(sim.frames))f.prefetch31=null
  }
  try{
    url=URL.createObjectURL(new Blob([distanceMap.toString(),'\nonmessage=',workerTask.toString()],{type:'text/javascript'}))
    worker=new Worker(url)
    worker.onerror=e=>{e.preventDefault();end()}
    const jobs=new Set()
    worker.onmessage=e=>{
      const {key,n,field,live}=e.data,f=sim.frames[key],m=f.nav.cache
      if(live)jobs.delete(key+':'+n)
      if(closed||m.has(n))return
      if(m.size>=f.nav.cap39&&!live)return
      f.nav.remember39(n,field)
    }
    for(const r of requests){
      const f=sim.frames[r.key]
      // 기동 후 실제로 필요하지 않은 수백 장을 한꺼번에 만들지 않는다.
      r.nodes=r.nodes.slice(0,f.nav.cap39)
      f.prefetch31=p=>{
        if(closed||jobs.size>=24||!p)return
        let n=p.node
        if(n===undefined)n=f.nav.nearest(p[0],p[1],1.25,p[3],p[3]>=0?.18:0)
        if(!(n>=0)||f.nav.cache.has(n))return
        const tag=f.key+':'+n
        if(!jobs.has(tag)){jobs.add(tag);worker.postMessage({key:f.key,n})}
      }
    }
    worker.postMessage(requests)
    return end
  }catch(e){end()}
}
