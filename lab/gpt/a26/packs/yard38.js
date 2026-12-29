/* AN'S · 옥외 주차장에서 차가 나가고 들어옴(광수 12/27 "8시 되면 손님들 나가고, 차 타고 나가고").
   세워 둔 차는 Cars26 의 고정 묶음, 움직이는 동안만 Street26 이 큰길 차와 같은 그림으로 그림.
   길은 뒤축을 따라가는 진짜 운전(가장 작은 원 4.4 m), 칸·기둥·다른 차에 안 닿는 길만 씀. 길 나가는 곳은 street.js yardExit 가 이어받음.
   시험(화면 없음) = node tools/yard38_check.cjs */
;(function(G){
'use strict'
const {sin,cos,abs,min,max,hypot,atan2,sqrt,floor,round,PI}=Math,wrap=a=>atan2(sin(a),cos(a))
const GUEST=[[240,.02],[480,.02],[540,.03],[630,.18],[720,1],[1080,1],[1170,.8],[1200,.78],[1250,.3],[1290,.15],[1380,.1],[1500,.02],[1680,.02]]
const STAFF=[[240,.04],[480,.08],[540,.19],[630,.45],[720,1],[1200,1],[1250,.62],[1290,.35],[1380,.14],[1500,.06],[1680,.04]]
const at=(L,m)=>{let i=1;while(i<L.length-1&&L[i][0]<m)i++;const [a,p]=L[i-1],[b,q]=L[i];return p+(q-p)*min(1,max(0,(m-a)/(b-a)))}
const Y=.17,HOLD=68.5,WEST=255.75,EAST=337.75
// 두 네모가 닿나: [x,z,yaw,반길이,반너비]
function touch(a,b){const dx=b[0]-a[0],dz=b[1]-a[1];if(hypot(dx,dz)>a[3]+b[3]+a[4]+b[4])return false
 const s=sin(a[2]),c=cos(a[2]),S=sin(b[2]),C=cos(b[2])
 for(const [u,v]of [[s,c],[c,-s],[S,C],[C,-S]])if(abs(dx*u+dz*v)>a[3]*abs(s*u+c*v)+a[4]*abs(c*u-s*v)+b[3]*abs(S*u+C*v)+b[4]*abs(C*u-S*v))return false
 return true}
function create({L,home,size,street,seed=1227,walkers=()=>[]}){
 let ext=null
 const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const parked=new Map(),moving=[],rank=new Map(),stats={out:0,in:0,blocked:0}
 // 층수처럼 늘 같은 차례로 채움: 같은 시각이면 같은 차가 서 있음
 for(const who of ['손님','직원']){const l=home.filter(c=>c.stall.who===who).map(c=>[R(),c]).sort((a,b)=>a[0]-b[0]);l.forEach(([,c],i)=>rank.set(c.id,(i+.5)/l.length))}
 const total={손님:home.filter(c=>c.stall.who==='손님').length,직원:home.filter(c=>c.stall.who==='직원').length}
 const row=s=>L.ROWS.findIndex(r=>s.x0>=r[0]-.01&&s.x1<=r[1]+.01&&s.z0>=r[2]-.01&&s.z1<=r[3]+.01)
 // 줄마다: 나갈 때 통로에서 갈 쪽과 길, 들어올 때(손님 줄만) 길
 const W=[[244.2,36.4],[255.9,36.4],[255.9,HOLD+4]],E1=[[320.3,63.1],[337.05,63.1],[337.05,75]],E2=[[373.7,48.1],[373.7,57.8],[338.1,57.8],[338.1,64],[337.5,68],[337.5,75]],
  S2=[[372.2,34.4],[361,34.2],[355,33.2],[338.5,33.2],[338.4,48],[337.5,56],[337.5,75]],S1=[[354.3,-59],[371,-59],[371,20],[372.2,27],...S2] // 앞 통로 두 줄은 차단기 섬이 가까워 바로 못 꺾음 → 북쪽으로 한 바퀴 돌아 나감
 const w={x:244.2,t:[0,1],p:W},e1={x:320.3,t:[0,1],p:E1,hold:70.4},e2={z:48.1,t:[1,0],p:E2},s1={x:354.3,t:[0,-1],p:S1},s2={x:371.4,t:[0,1],p:S2},OUT=[w,w,e1,e1,e2,e2,s1,s1,s2,s2]
 const iw={x:247.2,t:[0,-1],p:[[259.25,66],[259.25,36.6],[247.2,36.6]],ex:259.25},ie={z:48.1,t:[1,0],p:[[341.25,66],[341.25,48.1]],ex:341.25},IN=[iw,iw,,,ie,ie]
 const post=[...L.LAMPS.map(p=>[p[0],p[1],0,.2,.2]),...L.GATES.map(g=>g.ax==='z'?[g.x,g.z,0,g.L/2,.5]:[g.x,g.z,PI/2,g.L/2,.5]),...(L.BOLLS||[]).map(p=>[p[0],p[1],0,.09,.09])]
 const body=(c,g=0)=>[c.x,c.z,c.yaw,size[c.type].l/2+g,size[c.type].w/2+g]
 const floorOk=q=>{const s=sin(q[2]),c=cos(q[2]);for(const a of [-1,1])for(const b of [-1,1]){const x=q[0]+s*a*q[3]+c*b*q[4],z=q[1]+c*a*q[3]-s*b*q[4];if(!L.LANES.some(r=>x>r.x0-.05&&x<r.x1+.05&&z>r.z0-.05&&z<r.z1+.05)&&!L.STALLS.some(r=>x>r.x0-.05&&x<r.x1+.05&&z>r.z0-.05&&z<r.z1+.05))return false}return true}
 // 꺾인 길을 둥글게
 function round2(P,r=5){const o=[P[0]];for(let i=1;i<P.length-1;i++){const [a,b,c]=[P[i-1],P[i],P[i+1]],l=hypot(a[0]-b[0],a[1]-b[1]),m=hypot(c[0]-b[0],c[1]-b[1]),e=min(r,l*.49,m*.49),u=[b[0]+(a[0]-b[0])/l*e,b[1]+(a[1]-b[1])/l*e],v=[b[0]+(c[0]-b[0])/m*e,b[1]+(c[1]-b[1])/m*e]
   for(let k=0;k<=12;k++){const t=k/12;o.push([(1-t)**2*u[0]+2*t*(1-t)*b[0]+t*t*v[0],(1-t)**2*u[1]+2*t*(1-t)*b[1]+t*t*v[1]])}}o.push(P.at(-1));return o}
 // 뒤축이 길을 따라감(앞 2.3 m 를 보고 핸들을 돌림)
 function follow(p,P,stop){const Q=round2(P),o=[],ds=.2;let [x,z,h]=p,i=0,k0=0;for(let n=0;n<1500;n++){
   let t=null;for(;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1e-9,u=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l/l;if(u<1)break}
   {let left=2.3,j=min(i,Q.length-2),a=Q[j],b=Q[j+1],l=hypot(b[0]-a[0],b[1]-a[1])||1e-9,u=max(0,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l),q=u;for(;;){if(l-q>=left||j===Q.length-2){t=[a[0]+(b[0]-a[0])*(q+left)/l,a[1]+(b[1]-a[1])*(q+left)/l];break}left-=l-q;q=0;j++;a=Q[j];b=Q[j+1];l=hypot(b[0]-a[0],b[1]-a[1])||1e-9}}
   const d=max(.5,hypot(t[0]-x,t[1]-z)),e=wrap(atan2(t[0]-x,t[1]-z)-h);let k=max(-1/4.4,min(1/4.4,2*sin(e)/d));k=k0+max(-.05,min(.05,k-k0));k0=k
   h+=k*ds;x+=sin(h-k*ds/2)*ds;z+=cos(h-k*ds/2)*ds;o.push([x,z,h,k,1]);if(stop(x,z))return o}return null}
 // 칸에서 통로로: g=1 앞으로 나옴, -1 뒤로 나옴. d 곧게, r 둥글게 90°
 // th < 90° 이면 뒤로 그만큼 꺾은 뒤 앞으로 나가며 마저 꺾음(두 번에 나눠 빼기)
 function leaveStall(x,z,yaw,g,t,d,r,th=PI/2){const o=[],n=max(1,round(d/.2)),m=[sin(yaw)*g,cos(yaw)*g];for(let i=0;i<=n;i++)o.push([x+m[0]*d*i/n,z+m[1]*d*i/n,yaw,0,g]);let h=yaw,[X,Z]=o.at(-1)
  const turn=wrap(atan2(t[0],t[1])-yaw),sg=Math.sign(turn);const arc=(a,g)=>{const N=max(1,round(a*r/.2)),dh=sg*a/N,l=a*r/N;for(let i=0;i<N;i++){h+=dh;X+=sin(h-dh/2)*g*l;Z+=cos(h-dh/2)*g*l;o.push([X,Z,h,dh/l*g,g])}}
  const all=abs(turn);if(g>0||th>=all-.01)arc(all,g);else{arc(th,g);arc(all-th,1)}return o}
 let pool=[];const standing=()=>[...parked.values(),...entering.map(e=>e.c),...moving.filter(q=>!q.out).map(q=>q.c)],near=(q,r)=>pool.filter(c=>abs(c.x-q[0])<r&&abs(c.z-q[1])<r)
 // 길 전체를 차 네모로 훑어 세운 차·기둥·바닥 밖에 안 닿는지
 function clear(P,c,skip,say){const s=size[c.type];for(let i=0;i<P.length;i+=2){const p=P[i],q=[p[0]+sin(p[2])*s.a,p[1]+cos(p[2])*s.a,p[2],s.l/2+.06,s.w/2+.08]
   for(const o of near(q,7))if(o.id!==skip&&touch(q,body(o))){say?.('차',i,q);return false}
   if(i>3)for(const o of post)if(abs(o[0]-q[0])<6&&abs(o[1]-q[1])<6&&touch(q,o)){say?.('기둥',i,q,o);return false}
   if(i>12&&!floorOk([q[0],q[1],q[2],s.l/2-.1,s.w/2-.05])){say?.('바닥',i,q);return false}}return true}
 function route(c,st,plan,g){const s=size[c.type],x=c.x-sin(c.yaw)*s.a,z=c.z-cos(c.yaw)*s.a,list=[]
  for(const th of g>0?[PI/2]:[PI/2,1.25,1.05,.85,.65])for(const r of [4.45,5,5.6])for(let d=.2;d<5.4;d+=.3){const M=leaveStall(x,z,c.yaw,g,plan.t,d,r,th),e=M.at(-1),off=plan.x!==undefined?e[0]-plan.x:e[1]-plan.z;if(abs(off)<3.2)list.push([abs(off)+(r-4.5)*.1+(PI/2-th)*.6,M])}
  list.sort((a,b)=>a[0]-b[0]);for(const [,M]of list)if(clear(M,c,c.id))return M;return null}
 function goOut(c){if(ext?.has(c))return ext.out(c);pool=standing();const st=c.stall,plan=OUT[row(st)],g=c.nose?1:-1,M=route(c,st,plan,g);if(!M)return null;const e=M.at(-1),s=size[c.type],a=plan.x!==undefined?[plan.x,e[1]+.5]:[e[0]+.5,plan.z]
  const F=follow(e,[a,...plan.p],(x,z)=>z+s.a>=(plan.hold||HOLD));if(!F||!clear(F,c,c.id))return null;return {P:M.concat(F),man:M.length}}
 function goIn(c){pool=standing();const st=c.stall,plan=IN[row(st)],M=route(c,st,plan,1);if(!M)return null;const e=M.at(-1),a=plan.p[0],last=plan.x!==undefined?[plan.x,e[1]]:[e[0],plan.z],s=size[c.type]
  const F=follow([a[0],a[1]+s.a,PI],[[a[0],a[1]+s.a],...plan.p.slice(1),last],(x,z)=>plan.x!==undefined?z<=e[1]:x>=e[0]);if(!F)return null
  // 통로 끝 자리가 거꾸로 댈 시작 자리와 몇 cm 어긋난 만큼 앞길에 고르게 나눠 맞춤
  const f=F.at(-1),dx=e[0]-f[0],dz=e[1]-f[1],dh=wrap(e[2]-f[2]);if(hypot(dx,dz)>.9||abs(dh)>.12)return null
  const n=min(F.length,30);for(let i=0;i<n;i++){const u=(i+1)/n,k=u*u*(3-2*u),q=F[F.length-n+i];q[0]+=dx*k;q[1]+=dz*k;q[2]+=dh*k}
  const back=M.slice().reverse().map(q=>[q[0],q[1],q[2],q[3],-1]);if(!clear(F,c,c.id))return null
  const P=F.concat(back);return {P,man:P.length,from:max(0,F.length-22)}}
 function finish(P){const S=new Float32Array(P.length);for(let i=1;i<P.length;i++)S[i]=S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return S}
 function pose(q){let i=q.i;while(i<q.P.length-2&&q.S[i+1]<=q.s)i++;q.i=i;const a=q.P[i],b=q.P[i+1]||a,u=q.S[i+1]>q.S[i]?min(1,max(0,(q.s-q.S[i])/(q.S[i+1]-q.S[i]))):0,h=a[2]+wrap(b[2]-a[2])*u,s=size[q.type]
  q.yaw=h;q.x=a[0]+(b[0]-a[0])*u+sin(h)*s.a;q.z=a[1]+(b[1]-a[1])*u+cos(h)*s.a;q.k=b[3];q.g=b[4]}
 const boxAt=(q,i,g)=>{const p=q.P[i],s=size[q.type];return [p[0]+sin(p[2])*s.a,p[1]+cos(p[2])*s.a,p[2],s.l/2+g,s.w/2+g]}
 // 길이 엇갈리는 두 곳은 한 번에 한 대만: 동쪽 나가는 줄 끝, 들어오는 줄과 만나는 곳
 const ZONES=[[335.8,339.45,54.5,71.5],[339.45,343.4,55.8,62.6],[242.5,257.2,33.2,42]],zoneOf=b=>ZONES.map(z=>touch(b,[(z[0]+z[1])/2,(z[2]+z[3])/2,0,(z[3]-z[2])/2,(z[1]-z[0])/2]))
 const held=[null,null,null]
 const front=q=>q.g
 function step(q,dt){
  if(q.skip39>0){const n=min(q.skip39,dt);q.skip39-=n;dt-=n;if(dt<1e-8)return}
  if(q.wait>0){q.wait-=dt;q.v=0;return}
  const n=q.P.length,sw=q.i<n-1&&q.P[min(n-1,q.i+1)][4]!==q.g0;if(sw){q.g0=q.P[min(n-1,q.i+1)][4];if(q.s>.3){q.wait=.9;q.v=0;return}}
  // 다음에 앞뒤를 바꾸는 곳 또는 길 끝까지
  if(ext){if(q.i>=q.cut){let i=q.i+1;while(i<n&&q.P[i][4]===q.g0)i++;q.cut=i-1}}else if(q.i>=q.cut)q.cut=q.P.findIndex((p,i)=>i>q.i+1&&p[4]!==q.g0),q.cut=q.cut<0?n-1:q.cut
  if(q.S[q.cut]-q.s<.03&&q.cut<n-1){q.s=q.S[q.cut]+1e-4;q.v=0;pose(q);q.b=body(q);return}
  let stop=q.S[q.cut]-q.s,why=''
  const back=q.P[min(n-1,q.i+1)][4]<0,top=back?.95:abs(q.k)>.1?2.2:3.1,look=q.v*q.v/3+q.v*.5+1.9
  const others=moving.filter(o=>o!==q&&hypot(o.x-q.x,o.z-q.z)<24),folk=ext?ext.near(q):walkers()
  for(let i=q.i+1;i<n&&q.S[i]-q.s<look;i+=2){const b=boxAt(q,i,.24),d=max(0,q.S[i]-q.s-.55);if(d>=stop)break;let bad=''
   for(const o of others)if(touch(b,o.b)||(o.inMan&&!(q.inMan&&q.n<o.n)||!o.out&&o.n<q.n)&&o.sweep.some(w=>touch(b,w))&&!o.sweep.some(w=>touch(q.b,w))){bad='차';q.by=o.id;break}
   if(!bad)for(const p of folk)if(abs(p.x-b[0])<5&&abs(p.z-b[1])<5&&[0,.7,1.4].some(t=>touch(b,[p.x+p.vx*t,p.z+p.vz*t,0,.3,.3]))){bad='사람';break}
   if(bad){if(ext&&bad==='사람')ext.yieldTo(q);stop=d;why=bad;break}
   // 나가는 차가 들어오는 줄을 가로지를 때는 건너편 자리까지 함께 비어야 들어섬
   const z=zoneOf(b);if(z[1]&&q.out&&held[1]!==q&&q.c.stall.z0>32)z[0]=true
   if(z.some((v,j)=>v&&held[j]&&held[j]!==q)){stop=d;why='차례';break}
   z.forEach((v,j)=>{if(v)held[j]=q})}
  const v=min(q.v+1.1*dt,top,sqrt(2*1.5*max(0,stop)));q.brake=v<q.v-.01||v<.05;q.v=v<.03?0:v;const ds=min(q.v*dt,stop);q.s+=ds;q.dist+=ds*q.g0;q.why=why;q.stuck=ds<.001?q.stuck+dt:0;pose(q);q.b=body(q)
  q.inMan=q.i<q.man&&q.i>=q.from;if(!q.inMan&&q.i>=q.man)q.sweep=[]
  const z=zoneOf(q.b);z.forEach((v,j)=>{if(held[j]===q&&!v&&!q.near(j))held[j]=null})}
 function launch(c,r,extra){const q={n:++born,id:c.id,type:c.type,paint:c.paint,c,P:r.P,S:finish(r.P),man:r.man,from:r.from||0,s:0,i:0,v:0,dist:0,cut:0,g0:r.P[1][4],stuck:0,wait:0,...extra};pose(q);q.b=body(q);q.sweep=[];for(let i=q.from;i<q.man;i+=4)q.sweep.push(boxAt(q,i,.1))
  q.inMan=q.from===0;q.near=j=>{for(let i=q.i;i<q.P.length&&q.S[i]-q.s<9;i++)if(zoneOf(boxAt(q,i,.3))[j])return true;return false};moving.push(q);return q}
 // 새로 빼기 전에 다른 차가 그 둘레로 오고 있지 않은지
 const free=(r,c)=>{for(let i=0;i<r.man;i+=4){const s=size[c.type],p=r.P[i],b=[p[0]+sin(p[2])*s.a,p[1]+cos(p[2])*s.a,p[2],s.l/2+.5,s.w/2+.5];for(const o of moving){if(touch(b,o.b)||o.inMan&&o.sweep.some(w=>touch(b,w)))return false;const to=o.inMan?o.S[o.man-1]+10:o.s+10;for(let j=o.i;j<o.P.length&&o.S[j]<to;j+=3)if(touch(b,boxAt(o,j,.1)))return false}}return true}
 const goal=(who,m)=>round(total[who]*at(who==='손님'?GUEST:STAFF,m)),count=who=>{let n=0;for(const c of parked.values())if(c.stall.who===who)n++;return n}
 let minute=900,next=0,clock=0,born=0
 const events=[],tried=new Map()
 function put(c){parked.set(c.id,c);events.push(['add',c])}
 function take(c){parked.delete(c.id);events.push(['remove',c])}
 function jump(m){minute=m;for(const q of moving)events.push(['gone',q]);moving.length=0;held.fill(null);tried.clear();entering.length=0
  for(const c of [...parked.values()])if(!base.has(c.id)||rank.get(c.id)>at(c.stall.who==='손님'?GUEST:STAFF,m))take(c)
  for(const c of home)if(!parked.has(c.id)&&rank.get(c.id)<=at(c.stall.who==='손님'?GUEST:STAFF,m))put(c)
  ext?.reset(m)}
 const base=new Map(home.map(c=>[c.id,c])),entering=[]
 const room=()=>60-street.cars.length-moving.length
 const shut=m=>m>=1200&&m<1250||m>=1425||m<480
 function manage(hidden){
  if(ext)return ext.schedule(minute)
  for(const who of ['손님','직원']){const over=count(who)-goal(who,minute),mine=moving.filter(q=>q.out&&q.c.stall.who===who).length
   const list=[...parked.values()].filter(c=>c.stall.who===who&&!((tried.get(c.id)||0)>clock))
   if(over>0){const rush=over>5;if(mine<(rush?6:2)&&room()>3)for(let n=0;n<1&&list.length;n++){const c=list.splice(floor(R()*list.length),1)[0],r=goOut(c);if(!r){tried.set(c.id,clock+40);stats.blocked++;continue}if(!free(r,c)){tried.set(c.id,clock+3);continue}
      take(c);launch(c,r,{out:true,wait:2.2+R()*2});break}
    // 화면 밖에 선 차만 조용히 덜어 냄
    if(over>4&&hidden){const c=list.find(hidden);if(c)take(c)}}
   else if(over<-1){
    if(hidden){const c=home.find(c=>c.stall.who===who&&!parked.has(c.id)&&open(c.stall)&&hidden(c));if(c)put(c)}
    if(who==='손님'&&!shut(minute)&&-over>entering.length+moving.filter(q=>!q.out).length&&entering.length+moving.filter(q=>!q.out).length<5&&room()>4&&street.yardIn){
     const l=L.STALLS.filter(s=>s.who===who&&!s.t&&IN[row(s)]&&open(s));for(let n=0;n<1&&l.length;n++){const s=l.splice(floor(R()*l.length),1)[0],c=dress(s);if(!c)continue;const r=goIn(c);if(!r)continue
      const token='yard'+(++serial);street.yardIn({ex:IN[row(s)].ex,key:c.key,paint:c.code,token});entering.push({token,c,r,t:clock});break}}}}}
 let serial=0,dress=()=>null
 const open=s=>{for(const c of parked.values())if(c.stall===s)return false;for(const q of moving)if(q.c.stall===s)return false;return !entering.some(e=>e.c.stall===s)}
 function tick(dt,hidden){clock+=dt
  for(const e of street.handoffs)if(e.type==='yardIn'){const i=entering.findIndex(v=>v.token===e.token);if(i<0)continue;const [v]=entering.splice(i,1),r=ext?v.r:goIn(v.c)||v.r;const q=launch(v.c,r,{v:e.speed||2.4,dist:e.dist||0});ext?.receive(q,v,e,dt)}
  if(clock>next){next=clock+.3;manage(hidden)}
  const n=max(1,Math.ceil(dt/.05));for(let k=0;k<n;k++){ext?.walk(dt/n);for(const q of moving.slice()){step(q,dt/n)
   if(q.out&&q.s>=q.S.at(-1)-.06){const P=walkers().some(p=>p.z>70.5&&p.z<76.4&&abs(p.x-(q.x-1.6))<4.6);const road=!P&&street.yardExit({ex:q.x,key:q.c.key,paint:q.c.code,dist:q.dist,z:q.z});if(road){ext?.send(q,road);moving.splice(moving.indexOf(q),1);held.forEach((h,j)=>{if(h===q)held[j]=null});stats.out++}}
   else if(!q.out&&q.s>=q.S.at(-1)-.02){moving.splice(moving.indexOf(q),1);held.forEach((h,j)=>{if(h===q)held[j]=null});put(q.c);ext?.arrive(q);stats.in++}}}
  street.reserve?.(moving.length)}
 const api={clear,route,follow,leaveStall,OUT,row,parked,moving,stats,events,tick,jump,goOut,goIn,touch,body,goal,count,total,held,entering,set minute(m){minute=m},get minute(){return minute},set dress(f){dress=f}}
 if(G.Yard39)api.yard39=ext=G.Yard39.attach({A:api,L,home,size,street,walkers,free,launch,take,pose,open,room,rank})
 return api}
const core={create,touch,at,GUEST,STAFF,Y}
if(typeof module==='object'&&module.exports)module.exports=core
if(!G.document)return
// ── 화면에 붙이기 ──
G.Yard38={core,
 make({st,home,L,head,paint,pick,vac,dirty}){
  const T=THREE,size=head.cars.map(c=>({l:c.size[2],w:c.size[0],a:-c.rz})),street=G.Street26.sim
  const code=c=>Object.assign(c,{key:head.cars[c.type].key,code:head.cars[c.type].paints[c.paint][1]});home.forEach(code)
  const folk=[];let fN=0
  const walkers=()=>{if(fN===street.frame)return folk;fN=street.frame;folk.length=0;for(const p of G.Street26.people?.living||[])if(p.x<376)folk.push({x:p.x,z:p.z,vx:p.moving?sin(p.angle)*(p.v||1.2):0,vz:p.moving?cos(p.angle)*(p.v||1.2):0});return folk}
  const Y1=create({L,home,size,street,walkers});let id=0
  // 들어오는 차: 칸에 맞는 차종, 뒤로 댐(앞이 통로 쪽)
  Y1.dress=s=>{for(let n=0;n<8;n++){const type=pick(),q=head.cars[type],l=q.size[2],gap=max(.86-(l/2-abs(q.rz)-q.radius),.36);if(gap+l>5.2)continue;const o=2.65-gap-l/2;return code({id:'n'+(++id),type,paint:paint(type),x:s.cx+s.hx*o,y:Y,z:s.cz+s.hz*o,yaw:atan2(-s.hx,-s.hz),live:false,stall:s,nose:true})}return null}
  // 차단기 팔 여섯: 차가 앞에 오면 올라감(예전엔 붙박이라 차가 뚫게 됨)
  const arms=[],white=new T.Color('#f2f0e8').convertSRGBToLinear(),red=new T.Color('#d23b2f').convertSRGBToLinear()
  for(const g of L.GATES){const ux=g.ax==='z'?0:1,uz=g.ax==='z'?1:0;for(const d of [1,-1]){const hx=ux*g.tin*d,hz=uz*g.tin*d,rx=-hz,rz=hx,a=g.L/2-1.1;arms.push({x:g.x+hx*a+rx*.25,z:g.z+hz*a+rz*.25,rx,rz,u:0,cx:g.x+hx*a+rx*1.75,cz:g.z+hz*a+rz*1.75,hx,hz})}}
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xffffff}),arms.length*5);mesh.name='yard38.arms';mesh.frustumCulled=false
  const M=new T.Matrix4(),B=new T.Matrix4(),X=new T.Vector3(),U=new T.Vector3(),Z=new T.Vector3()
  function armDraw(){arms.forEach((a,i)=>{const t=a.u*1.4,c=cos(t),s=sin(t);X.set(a.rx*c,s,a.rz*c);U.set(-a.rx*s,c,-a.rz*s);Z.set(-a.rz,0,a.rx);for(let k=0;k<5;k++){const l=k?.36:3,o=k?.5+(k-1)*.78:1.65,w=k?.083:.08,p=k?.08:.07;M.makeBasis(X.clone().multiplyScalar(l),U.clone().multiplyScalar(w),Z.clone().multiplyScalar(p)).setPosition(a.x+X.x*o,Y+1+X.y*o,a.z+X.z*o);mesh.setMatrixAt(i*5+k,M);mesh.setColorAt(i*5+k,k?red:white)}});mesh.instanceMatrix.needsUpdate=true}
  armDraw();G.Cars26.scene38.add(mesh)
  let last='',lastDraw=0
  function flush(){let hit=false;const at46=[],from46=st.revision38;for(const [k,c]of Y1.events){if(k==='add'){c.y=Y;c.live=false;if(!st.cars.has(c.id))st.add(c)}else if(k==='remove')st.remove(c.id);else continue;hit=true;at46.push({x:c.x,y:1,z:c.z,r:4.5})}Y1.events.length=0
   if(hit){const f=[0,0];for(const s of L.STALLS)if(s.who==='손님')f[s.x1<260?0:1]++;for(const c of Y1.parked.values())if(c.stall.who==='손님')f[c.stall.x1<260?0:1]--;const k=f.join();if(k!==last){last=k;vac?.(f);const V=vac?.at46;if(vac&&!V)at46.length=0;else if(V)at46.push(...V)}dirty(at46.length?at46:null,from46,st.revision38)}}
  // 큰길 차와 같은 틀로 건넴
  const view=q=>{const f=ANSStreet.fleet[q.c.key],o=q.seen38??={id:'y'+q.id,key:q.c.key,paint:q.c.code,front:f[0],rear:f[1],length:f[0]+f[1],width:f[2],trunk:0,pitch:0,doors:{},lights:{}},blink=q.wait>0&&q.s<.3
   Object.assign(o,{x:q.x,y:Y,z:q.z,yaw:q.yaw,steer:Math.atan((q.k||0)*f[3]),roll:q.dist/f[4]});Object.assign(o.lights,{run:!!Y1.yard39,brake:q.brake,reverse:q.g0<0&&q.v>0,left:blink||q.k>.12,right:blink||q.k<-.12||q.out&&q.z>60,hazard:false});return o}
  const api={core:Y1,get moving(){return Y1.moving.map(view)},
   tick(dt,fr){const m=G.Day33?.minute??900,now=performance.now();if(!Y1.yard39&&now-lastDraw>15000&&lastDraw)api.jump(m);lastDraw=now;Y1.minute=m
    const S=fr&&(c=>c.x!==undefined&&!fr.intersectsSphere(new T.Sphere(new T.Vector3(c.x,1,c.z),3.4)))
    if(dt>0)Y1.tick(min(dt,.4),S);flush();Y1.yard39?.write(st,dirty,fr)
    let moved=false;for(const a of arms){const near=[...Y1.moving,...street.cars].some(q=>{const dx=q.x-a.cx,dz=q.z-a.cz,u=dx*a.hx+dz*a.hz,v=abs(dx*a.hz-dz*a.hx);return v<1.6&&u>-7.5&&u<3.4}),u=max(0,min(1,a.u+(near?dt/.9:-dt/1.2)));if(u!==a.u){a.u=u;moved=true}}if(moved)armDraw()},
   jump(m){Y1.jump(m);flush()}}
  st.home38=home;Y1.jump(G.Day33?.minute??900);flush();G.Cars26.onClock((h,j)=>{if(j)api.jump(h.m)});Y1.yard39?.write(st,dirty)
  G.Yard38.live=api;return api}}
})(typeof window==='object'?window:globalThis)
