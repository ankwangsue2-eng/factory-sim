// 하루 일정표(광수 12/29 "일정표 방식으로"): 누가 몇 시에 어느 층 어느 길로 들고 나는지를 아침에 한 번 셈해 둠. 화면·엔진을 모름(숫자만). 설계 docs/사람이어지기_설계.md, 검사 tools/daybook_check.cjs
// 때 = 시계의 분(day33 과 같음, 6시 = 360). 보통 빠르기에서 1분 = 걷는 3⅓초. 모두 같은 날(seed)이면 늘 같은 표.
// 무리(unit) = 혼자·일행. 줄(row) = {k 층, a 들어온 때, b 나가는 때, by 들어온 길, out 나가는 길, act 'stay'|'pass'}. 줄과 줄 사이는 옮기는 중.
const Daybook=globalThis.Daybook=(()=>{
 const SEC=.3,HOP=9*SEC,ORDER=['B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','16F','17F']
 // quiet = 식당이 쉬는 때(그동안 층을 열면 손님이 그만큼만 나옴, 게임 화면에서 10분마다 잰 값)
 // 층 자료(손님 수·일행 수·이어진 에스컬레이터). 엔진에서 뽑음: node tools/daybook_check.cjs --새로 가 다르면 알려 줌
 const FLOORS=[
  {"k":"B1","n":320,"h":[630,1200,1200],"sizes":{"2":27,"3":14,"4":12},"up":"1F"},
  {"k":"1F","n":160,"h":[630,1200,1200],"sizes":{"2":14,"3":4,"4":8},"up":"2F","down":"B1"},
  {"k":"2F","n":310,"h":[630,1200,1200],"sizes":{"2":21,"3":14,"4":14},"up":"3F","down":"1F"},
  {"k":"3F","n":310,"h":[630,1200,1200],"sizes":{"2":20,"3":12,"4":16},"up":"4F","down":"2F"},
  {"k":"4F","n":310,"h":[630,1200,1200],"sizes":{"2":24,"3":16,"4":11},"up":"5F","down":"3F"},
  {"k":"5F","n":310,"h":[630,1200,1200],"sizes":{"2":21,"3":14,"4":14},"up":"6F","down":"4F"},
  {"k":"6F","n":170,"h":[630,1200,1200],"sizes":{"2":14,"3":7,"4":7},"up":"7F","down":"5F"},
  {"k":"7F","n":330,"quiet":[[900,1020,0.785]],"h":[630,1290,1320],"sizes":{"2":23,"3":17,"4":13},"up":"8F","down":"6F"},
  {"k":"8F","n":104,"h":[630,1200,1200],"sizes":{"2":9,"3":3,"4":5},"up":"9F","down":"7F"},
  {"k":"9F","n":119,"h":[630,1200,1200],"sizes":{"2":10,"3":6,"4":4},"up":"10F","down":"8F"},
  {"k":"10F","n":123,"h":[630,1200,1200],"sizes":{"2":9,"3":7,"4":4},"up":"11F","down":"9F"},
  {"k":"11F","n":80,"h":[630,1170,1200],"sizes":{"2":7,"3":2,"4":4},"down":"10F"},
  {"k":"12F","n":69,"h":[630,1170,1200],"sizes":{"2":7,"3":3,"4":2}},
  {"k":"13F","n":112,"h":[600,1230,1230],"sizes":{"2":9,"3":4,"4":5}},
  {"k":"16F","n":93,"quiet":[[630,700,0.48],[700,900,0.89],[900,1020,0.48],[1020,1050,0.58]],"h":[630,1350,1380],"sizes":{"2":4,"3":2,"4":7}},
  {"k":"17F","n":33,"h":[630,1200,1200],"sizes":{"2":4,"3":1,"4":1}}]
 // 층마다 그 시각에 있을 손님 비율. audit36/01-hours.js entry() 가 층을 여는 순간 쓰는 셈과 같음
 function crowd(k,m,h,ramp=120,quiet=null){const [a,,z]=h,rest=quiet?.find(q=>m>=q[0]&&m<q[1]);if(rest)return rest[2]*crowd(k,m,h,ramp)
  if(m<a||m>=z)return 0
  if(k==='16F'&&m>=1230)return Math.max(.15,1-.85*(m-1230)/90) // 지금 셈은 22시에 93명 → 14명으로 뚝 끊겼다가 23시에 93명으로 돌아감. 일정표에서는 20:30부터 22시까지 천천히 줄어 닫을 때까지 14명
  if(m>=z-50)return .5+.5*(z-m)/50
  if(m<a+ramp)return (m-a+4)/(ramp+4)
  if(k==='7F'&&m>=1230)return Math.min(.65,(1320-m)/150)
  if(k==='B1'&&m>=1170)return (1200-m)/45
  return 1}
 // floors: [{k,n 손님 수,h [여는,마지막 주문,닫는],sizes {2:무리 수,…},up,down 에스컬레이터로 이어진 층(없으면 빠짐)}] · stay = 한 층에 머무는 가운데 값(걷는 초)
 // 지나가는 사람(문 ↔ 승강기, 에스컬레이터 갈아타기)도 그 층 손님 수에 듦: 그만큼 덜 둠. 다 정한 뒤에야 알므로 네 번 되풀이해 맞춤
 // 한 번에 셈하면 0.4초쯤 화면이 멎으므로 steps() 로 조금씩 나눠 셈할 수 있음(life27.js warm). make() 는 한 번에
 function* steps(o){let q=null;for(let i=0;i<4;i++){const b=yield* once(o,q);if(i===3)return b;q=q?q.map((L,f)=>L.map((v,j)=>(v+b.lobby[f][j])/2)):b.lobby}}
 const make=o=>{const g=steps(o);let r;while(!(r=g.next()).done);return r.value}
 function* once({floors,stay=360,seed=1,trips=[2,3,3,4,5],car=.6,pass=50,slack=.02,ramp=120,long={'12F':2,'13F':2.5,'16F':2.5,'17F':2},climb=3,step=25},before){
  let s=seed>>>0||1;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  const F=new Map(floors.map((f,i)=>[f.k,{...f,i,here:new Int32Array(9),n1:0,h0:f.h[0],h5:f.h[1]-5}])),units=[],STEP=.25,T0=600,T1=1470,N=Math.ceil((T1-T0)/STEP)+1
  const ends=Array.from({length:N+1},()=>[]),near=(a,b)=>F.get(a)?.up===b||F.get(a)?.down===b
  const slot=m=>Math.min(N,Math.max(0,Math.ceil((m-T0)/STEP-1e-9))),i0=m=>Math.min(N-1,Math.max(0,Math.round((m-T0)/STEP)))
  for(const f of F.values()){const party=Object.entries(f.sizes).reduce((q,[n,c])=>q+n*c,0);f.all=new Float64Array(9);for(const [n,c] of Object.entries(f.sizes))f.all[n]=c;f.all[1]=Math.max(0,f.n-party);f.full=new Float32Array(N);f.free=new Float32Array(N);for(let i=0;i<N;i++){const c=f.full[i]=crowd(f.k,T0+i*STEP,f.h,ramp,f.quiet);f.free[i]=before&&c?c*Math.max(0,1-before[f.i][i]/Math.max(1,f.n*c)):c}}
  const room=(f,n,m)=>f.all[n]*f.free[i0(m)],held=(f,n,d)=>{f.here[n]+=d;f.n1+=n*d} // 그 무리 크기가 그 층에 몇 무리 있어야 하나(지나는 사람 몫은 뺌)
  const add=(u,row)=>{u.rows.push(row);return row},want=(f,m)=>{const z=f.h[2],mid=stay*SEC*(long[f.k]||1)*(.5+rnd());let b=Math.min(m+mid,z-.5-rnd()*8);const u=rnd()*f.full[i0(m)];for(let t=m;t<b;t+=6)if(f.full[i0(t)]<u){b=Math.max(m+1,Math.min(b,t+6*rnd()));break}return b} // 저녁·식당 쉬는 때에 손님이 줄어드는 만큼 일찍 일어남
  // 걸어온 무리는 지하 1층~2층부터, 차로 온 무리는 주차장 승강기로 위층부터
  const list=[...F.values()],L=F.get('1F'),low=f=>f===L||f.k===L?.up||f.k===L?.down,size=[1,...new Set(floors.flatMap(f=>Object.keys(f.sizes).map(Number)))].filter((n,i,a)=>a.indexOf(n)===i)
  const settle=(u,k,m,by)=>{const f=F.get(k),row=add(u,{k,a:m,b:want(f,m),by,out:null,act:'stay'});held(f,u.n,1);ends[Math.max(slot(m)+1,slot(row.b))].push(u);u.left--;u.wait=5;return row}
  const go=(u,m)=>{const r=u.rows.at(-1),f=F.get(r.k);if(r.act==='stay')held(f,u.n,-1)}
  // 에스컬레이터로 몇 층을 이어 감: 사이 층은 지나는 줄(pass)로 남김. 이어지지 않거나 climb 층보다 멀면 승강기. 돌려주는 값 = 닿는 때
  const chain=(a,b)=>{for(const way of ['up','down']){const L=[];let k=a;while(L.length<climb&&(k=F.get(k)?.[way])){if(k===b)return L;L.push(k)}}return null}
  const move=(u,m,to,m1=1e9)=>{const r=u.rows.at(-1),L=rnd()<.92&&chain(r.k,to);if(!L){r.out='승강기';return [Math.min(m+HOP,m1),'승강기']}
   r.out='에스컬';let t=m+HOP;if(t+L.length*(step*SEC+HOP)>=m1){r.out='승강기';return [m1,'승강기']}
   for(const k of L){add(u,{k,a:t,b:t+step*SEC,by:'에스컬',out:'에스컬',act:'pass'});t+=step*SEC+HOP}return [t,'에스컬']}
  // 집으로: 차로 온 무리는 승강기로 주차장, 걸어온 무리는 1층을 지나 문으로
  const home=(u,m)=>{const r=u.rows.at(-1);u.end=m;if(r.k==='1F'){r.out=u.car?'승강기':'문';return}
   if(u.car)r.out='승강기';else{const [a,by]=move(u,m,'1F'),q=add(u,{k:'1F',a,b:a+pass*SEC,by,out:'문',act:'pass'});u.end=q.b}}
  // 그 층에 n 명 무리가 모자란 수(음수 = 넘침)
  const lack=(f,n,m)=>m>=f.h5||m<f.h0?-99:room(f,n,m)-f.here[n]
  // 한 층을 마친 무리가 갈 층: 이어진 에스컬레이터 층을 먼저, 넘쳐도 slack(5 %)까지는 받음. 안 가 본 층만
  function choose(u,m){const r=u.rows.at(-1);let best=null,top=0;for(const q of floors){const f=F.get(q.k),all=room(f,u.n,m),gap=lack(f,u.n,m);if(all<.5||gap<=-99||gap<=0&&(gap<-Math.max(1,all*.15)||f.n1+u.n>f.n*f.free[i0(m)]*(1+slack))||u.rows.some(q=>q.k===f.k&&q.act==='stay'))continue;const v=(near(r.k,f.k)?14:chain(r.k,f.k)?5:1)*(.2+rnd())*Math.sqrt(all)*(gap>0?1.6:.7);if(v>top){top=v;best=f}}return best}
  for(let i=0;i<N;i++){const m=T0+i*STEP;if(i%60===59)yield
   const free=[];for(const u of ends[i]){u.rows.at(-1).b=m;go(u,m);if(u.left>0&&m<1195)free.push(u);else home(u,m)}
   const f0=(u,d)=>held(F.get(u.rows.at(-1).k),u.n,d)
   for(const u of free){const f=choose(u,m);if(!f){if(u.wait-->0){const j=i+4;u.rows.at(-1).b=T0+j*STEP;f0(u,1);ends[Math.min(N,j)].push(u)}else home(u,m);continue}const [a,by]=move(u,m,f.k,f.h[2]-1);settle(u,f.k,a,by)}
   for(const n of size)for(let j=0;j<list.length;j++){const f=list[(j*7+i)%list.length];if(m>=f.h5||m<f.h0)continue;const full=f.all[n]*f.free[i]
    for(let gap=Math.floor(full-f.here[n]-full*slack*.5+.5);gap>0;gap--){ // 빈 자리는 새로 온 무리. 2 %는 옮겨 올 사람 몫으로 비워 둠
     const u={id:units.length+1,n,car:rnd()<(low(f)?car*.4:Math.min(1,car*1.35)),rows:[],left:trips[Math.floor(rnd()*trips.length)],start:m,end:0};units.push(u)
     if(f===L)settle(u,'1F',m,u.car?'승강기':'문')
     else if(u.car)settle(u,f.k,m,'승강기')
     else{const a=m-pass*SEC-HOP,by=(f.k===L.up||f.k===L.down)&&rnd()<.85?'에스컬':'승강기';u.start=a;add(u,{k:'1F',a,b:m-HOP,by:'문',out:by,act:'pass'});settle(u,f.k,m,by)}}}}
  const b=book(units,floors);b.lobby=list.map(f=>{const A=new Float32Array(N);for(const {u,r} of b.rows(f.k))if(r.act==='pass')for(let i=i0(r.a);i<i0(r.b);i++)A[i]+=u.n;
   const C=new Float32Array(N+1),W=80;for(let i=0;i<N;i++)C[i+1]=C[i]+A[i];return A.map((v,i)=>{const a=Math.max(0,i-W),z=Math.min(N,i+W+1);return (C[z]-C[a])/(z-a)})}) // 앞뒤 20분 평균: 되풀이마다 물결 자리가 바뀌므로 고른 값에 맞춤
  return b}
 function book(units,floors){
  const by=new Map(floors.map(f=>[f.k,[]]));for(const u of units)for(const r of u.rows)by.get(r.k)?.push({u,r});for(const L of by.values())L.sort((a,b)=>a.r.a-b.r.a)
  return {units,floors,on(k,m){const L=by.get(k)||[],out=[];for(const q of L){if(q.r.a>m)break;if(m<q.r.b)out.push(q)}return out},where(u,m){const r=u.rows.find(r=>r.a<=m&&m<r.b);return r?r.k:m<u.start||m>=u.end?'OUT':'LIFT'},rows:k=>by.get(k)||[],drop(r){for(const L of by.values()){const i=L.findIndex(q=>q.r===r);if(i>=0){L.splice(i,1);return}}},/* 줄의 때나 층이 바뀜: 그 층 목록에서 자리를 다시 잡음 */move(u,r){this.drop(r);const L=by.get(r.k);if(!L)return;let i=L.length;while(i&&L[i-1].r.a>r.a)i--;L.splice(i,0,{u,r})},people:units.reduce((n,u)=>n+u.n,0)}}
 return {make,steps,crowd,FLOORS,SEC,HOP,ORDER}
})()
if(typeof module!=='undefined')module.exports=Daybook
