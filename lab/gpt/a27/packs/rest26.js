/* AN'S rest26 · 멈추면 안 그리기. 화면에 보이는 것이 하나도 안 움직이면 마지막 그림을 그대로 둔다.
   모양·거리 단계는 건드리지 않음. ?perf=1 이면 속도 숫자를 보여 줌(그림은 같음). */
(function(G){
'use strict'
const {hypot,abs,max,min}=Math
function current(){return typeof activeKey==='string'&&typeof lower!=='undefined'&&lower&&(parseInt(activeKey)>0||activeKey==='B1')}
function region(p,x,y,z,dx,dy,dz){
 const e=p.elements
 for(let i=0;i<3;i++)for(let j=-1;j<2;j+=2){
  const a=e[3]+j*e[i],b=e[7]+j*e[i+4],c=e[11]+j*e[i+8]
  if(a*x+b*y+c*z+e[15]+j*e[12+i]+abs(a)*dx+abs(b)*dy+abs(c)*dz<0)return false
 }
 return true
}
// Read-only frame instrumentation. With no perf parameter WebGL is untouched.
const flags=new URLSearchParams(location.search),probe=flags.get('perf')==='1'
for(const k of (flags.get('off47')||'').split(','))if(/^ANS_\w+47$/.test(k))G[k]=false // 견주기: 주소에 &off47=ANS_LAG47,ANS_BEAT47 …
if(flags.get('lag48')==='0')G.ANS_LAG48=false // 12/30 층 안 끊김 고침 모두 끄기
const poseLock=flags.has('pose')||flags.get('settle')==='1'
function time(){return poseLock&&typeof b5Time==='number'?b5Time*1000:performance.now()}
const live={state:'cold',seq:0,held:0}
let note,record=false,triangles=0,calls=0,previous=0,start=0,lastUpdate=0,level26='',frameNo=0,frameSum=0,lastTri=0,lastCall=0
function meter(renderer){
 if(!probe||note)return
 note=document.createElement('div');note.id='ans-perf-26';note.setAttribute('aria-live','off')
 note.style.cssText='position:fixed;z-index:2147483600;right:max(8px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 54px);pointer-events:none;white-space:pre;text-align:right;font:600 11px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#ebffed;background:rgba(6,22,27,.85);border:1px solid #70888588;border-radius:7px;padding:4px 7px;text-shadow:none;'
 note.textContent='측정 준비';document.body.appendChild(note)
 const gl=renderer.getContext()
 for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
  if(!gl[key])continue
  const fn=gl[key],idx=key.startsWith('drawArrays')?2:1,instanced=key.endsWith('Instanced')
  gl[key]=function(mode){
   const n=arguments[idx],instances=instanced?arguments[arguments.length-1]:1
   if(record&&n&&instances){
    calls++
    if(mode===gl.TRIANGLES)triangles+=Math.floor(n/3)*instances
    else if(mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP)triangles+=max(0,n-2)*instances
   }
   return fn.apply(this,arguments)
  }
 }
}
// 박자(12/29 렉, 광수 "프레임 드랍 없이 쾌적하게"): 넓게 볼 때 걷는 사람은 한 장에 화면 점 하나의 4분의 1쯤만 움직임.
// 그래서 두 장에 걸쳐 가도 화면 점 하나를 못 넘는 거리에서만 '사람 셈·시간표 사람'과 '층 사람 몸'을 한 장씩 번갈아 함. 그림은 매 장 새로 그림(돌리기·확대는 늘 60장).
// 사람 수·모양·거리 단계는 안 건드림. 가까이 가면(점 하나를 넘으면) 저절로 매 장. 팔다리는 전에도 이 거리에서 네 장에 한 번 풀었고(reuse6) 지금도 같음.
// 길의 차·오토바이(한 장에 2점 넘게 감)와 비는 번갈아 하면 뚝뚝 끊겨 보이므로 늘 매 장(12/30 이어 보기로 확인: tools/beat_strip.py). 세 장으로 나누는 것도 다리가 끊겨 뺌.
// 끄기: ANS_LAG47=false, 박자만 끄기: ANS_BEAT47=false 또는 &beat47=0
const beat={n:0,k:1,on:false,live:false/* 화면 고리 안에서 그리는 중(검사 도구가 손으로 그리는 장에는 안 쉼) */,at:0,gap:17,done:Object.create(null),part:{셈:0,하루:0,무리:1}}
function pace(now){
 beat.n++;beat.live=true
 const gap=min(100,max(4,now-beat.at));beat.at=now;beat.gap+=(gap-beat.gap)*.1
 let k=1
 if(!(G.ANS_LAG47===false||G.ANS_BEAT47===false||flags.get('beat47')==='0'||typeof readPose!=='function'||poseLock||G.Day33?.speed>1||typeof activeKey==='string'&&activeKey==='16F'/* 쉬는 장에 식탁 위가 조금 달라져 이 층은 뺌 */||G.B5&&lower&&(G.B5.inside||G.B5.referenceKey||G.B5.lid))){
  const dots=2*1.4*(R.domElement.height/readPose()[5])*beat.gap*.001 // 걷는 사람(1.4 m/s)이 두 장 동안 가는 화면 점
  if(dots<(beat.k>1?1.12:1)&&beat.gap<(beat.k>1?42:38))k=2
 }
 beat.k=k;beat.on=k>1
}
const Lag47=G.Lag47={beat,skip:w=>Flow.on&&w==='하루'?!(Flow.dayDue&&Flow.step>=2):beat.on&&beat.live&&(beat.n&1)!==beat.part[w]&&beat.n-beat.done[w]<2,did(w){beat.done[w]=beat.n;if(w==='하루')Flow.dayDue=false}}
// ── 나눠 셈하고 이어 그리기(12/30 광수 "끊김") ──
// 층을 넓게 볼 때 한 장에 사람 셈 17 + 사람 칠 29 ms 가 몰려 1초 15~23장이었고, 느릴수록 셈할 시간이 밀려 더 느려졌음. 위 박자는 느린 기계에서 오히려 꺼졌음.
// 이제 한 바퀴를 여러 장에 나눔: ① 걸음 셈 → ② 자리 잇기 → ③ 관절 풀기(한 장에 몫만큼) → ④ 옷·물건 놓기. 그 사이 장에는 다 된 두 자세(지난 바퀴 A, 이번 바퀴 B)를 이어서 그림.
// 그래서 사람은 매 장 매끈하게 움직이고(두 바퀴쯤 늦게 보임), 간격이 얼마든 켜짐. 가까이 봐도 같음(12/31): 보이는 사람이 적어 한 바퀴가 네댓 장이고, 화면 밖 사람은 한 바퀴에 한 번만 셈.
// 끄기: 주소에 &lag48=0 또는 ANS_LAG48=false. 재기: Flow48.stats
const WIDE48=Number(flags.get('wide48'))||400,PART48=Number(flags.get('part48'))||5
const Flow=G.Flow48={quick:8,called:-1,work:4,frames:0,slice:6,n:0,seen:-9,real0:0,pad:0,near:false,low:.1,goal:.1,busy:false,whole:false,now:0,lerp:0,LERP:2,dt:.0167,cost:0,ms:0,on:false,pose:false,step:0,real:0,start:0,span:.1,stamp:0,last:0,rate:1,has:'',owe:0,stats:{cycles:0,span:0,frames:0,solved:0},yard:null,dayDue:true,sets:new Map()}
function flow48(){
 const L=G.People6?.live,F=Flow,was=F.on;F.n++
 F.on=!!(F.quick>=3/* 한 장이 0.12초를 넘으면 나누지 않음(아래 sim) */&&F.n-F.seen<3/* 층 사람이 정말 그려지는 동안만: 폐점 뒤에는 시간표 사람만 그려져 바퀴가 안 넘어감 */&&G.ANS_LAG48!==false&&G.ANS_LAG47!==false&&L?.on&&!paused&&!poseLock&&typeof readPose==='function'&&typeof activeKey==='string'&&L.key===activeKey&&typeof lower!=='undefined'&&lower
  &&!(typeof follow!=='undefined'&&follow)&&!(G.Day33?.speed>1)&&!G.Audit38?.run&&!L.control.hide&&!L.control.locked&&!(G.B5&&(G.B5.inside||G.B5.referenceKey||G.B5.lid))
  &&R.domElement.height/readPose()[5]<(was?WIDE48*1.1:WIDE48))
 if(F.on){const h=readPose()[5];F.near=R.domElement.height/h>(F.near?42:46);F.LERP=F.near||F.dt>.04?1:2;F.slice=max(6,min(30,F.dt*250));F.part=max(PART48,min(25,F.dt*220));F.low=F.near?.066:.1;F.pad=min(3,h*.08)}else F.pad=0 // pad: 미는 동안 가장자리 사람이 늦게 나타나지 않게 화면 둘레를 조금 넉넉히
 if(F.on&&(!was||F.live!==L)){F.live=L;F.busy=false/* 걸음을 나누던 층을 떠나면 '하던 중' 표시가 남아 새 층 사람이 모두 멈췄음 */;F.owe=F.lerp=F.ms=0;F.step=0;F.has='';F.k=1;F.dayDue=true;F.sets.clear();restore48(true)}
 if(!F.on&&was)Flow.end()
}
// 나눠 하기를 그만둠: 하다 만 걸음과 못 준 시간을 그 자리에서 마저 셈해, 바로 다음 그림이 지금 자세 그대로가 되게(일시정지·느린 장·손으로 한 장씩 보낼 때 덜 된 자세나 옛 그림이 남았음)
Flow.end=(again=true)=>{
 const F=Flow,L=F.live;F.on=false
 {if(L&&again&&L===G.People6?.live&&L.on){const t=F.owe+(L.owe47||0);F.owe=L.owe47=0;L.api.advance(t)}
 F.live=null;F.yard=null;F.sets.clear();restore48(true);F.pose=false;F.pad=0}
}
// 화면 고리가 아닌 데서 부르거나(검사 도구·한 장씩 보내기) 이번 장에 셈이 안 불렸으면 나눈 자세를 쓰지 않음. 참 = 이번 그림은 온전히
Flow.manual=()=>{const F=Flow;if(!F.on||G.GPU46?.dry||beat.live&&F.called===F.n)return false;F.quick=0;F.end();return true}
// 셈(사람 엔진의 advance). 몫: 0 걸음 셈만, 1 자리 잇기만
Flow.sim=(live,dt)=>{
 const F=Flow;if(!beat.live||dt>.12){F.quick=0;F.end(false);live.owe47=(live.owe47||0)+F.owe;F.owe=0;return 'all'}
 F.called=F.n;F.real+=dt;F.owe+=dt
 // 한 바퀴 길이는 일에 드는 장 수에 맞춤. 뚝 바꾸지 않고 4 % 만 빨리·느리게 감아 다가감
 F.dt+=(min(.1,dt)-F.dt)*.1;if(F.step<3)F.frames++;const goal=F.goal=max(F.low,min(.4,F.dt*(F.work+1.5))) // 요즘 바퀴에 든 장 수(많이 든 쪽을 천천히 잊음)에 한 장 남짓 여유: 일이 조금 늦어도 걷던 사람이 멈칫하지 않게
 F.now=(F.now||0)+dt*(F.span>goal*1.1?1.06:F.span<goal*.93?.96:1);{const s=F.has&&F.sets.get(F.has);F.k=s?k48(s):1}
 F.pose=F.step===3&&(!F.has||F.k>=1-.3*dt/F.span)||!F.has&&F.step>=2
 if(F.step===0){ // 한 바퀴 = 지난 바퀴를 시작한 뒤 흐른 진짜 시간 전부. 걸음이 여럿이거나 무거우면 여러 장에 이어서(sim.js tick48), 그동안 흐른 시간은 다음 바퀴 몫
  if(F.busy)live.api.advance(0,3)
  else{const t=F.owe+(live.owe47||0);F.owe=live.owe47=0;F.real0=F.real;live.api.advance(t,1)}
  if(F.busy)return true
  F.last=F.stamp;F.stamp=F.real0;F.step=1;F.lerp=0;if(F.dt<.04)return true // 느린 화면(1초 25장 아래)에서는 한 장에 두 몫씩: 바퀴가 길어져 사람이 늦지 않게
 }
 if(F.step===1&&live.api.advance(0,2)!==false)F.step=2
 return false
}
// 자세 두 벌: 한 무리(층·시간표·길)마다 하나
function set48(key){let s=Flow.sets.get(key);if(!s)Flow.sets.set(key,s={row:new Map(),n:0,a:new Float32Array(0),b:new Float32Array(0),start:0,span:.1,t:-9});return s}
const k48=s=>max(0,min(1,(Flow.now-s.start)/s.span))
const J48=[0,11,14] // 몸·오른손·왼손: 물건이 따라갈 곳
Flow.capture=(key,list,M,row,n)=>{
 const s=set48(key),size=n*row,old=s.row,A=s.a,B=s.b,k=k48(s),next=new Map(),fresh=Flow.real-s.t>2
 let a=s.a2,b=s.b2;if(!(a?.length>=size))a=new Float32Array(size*1.2|0);if(!(b?.length>=size))b=new Float32Array(size*1.2|0)
 b.set(M.subarray(0,size));a.set(b.subarray(0,size))
 for(let i=0;i<n;i++){
  const p=list[i],j=old.get(p);next.set(p,i);if(j===undefined||fresh)continue
  const o=i*row,q=j*row;if(abs(b[o+3]-B[q+3])+abs(b[o+7]-B[q+7])+abs(b[o+11]-B[q+11])>1.2)continue // 층을 옮기거나 자리를 새로 잡은 사람은 바로
  if(k>=1)for(let c=0;c<row;c++)a[o+c]=B[q+c];else for(let c=0;c<row;c++)a[o+c]=A[q+c]+(B[q+c]-A[q+c])*k
 }
 // 에스컬레이터·승강기에 탄 사람: 발판과 칸은 늦지 않으므로 그만큼 앞당겨 놓음
 s.ride=[];for(let i=0;i<n;i++)if(list[i].ride6)s.ride.push(i)
 s.a2=s.a;s.b2=s.b;s.a=a;s.b=b;s.row=next;s.n=n;s.stride=row;s.span=max(.03,min(1,fresh?.1:Flow.real-s.t));s.start=Flow.now;s.t=Flow.real
 return s
}
// 지금 보일 자세를 표에 적음. t = 관절 그림(three DataTexture), rows = 올리는 함수(쓴 줄만)
Flow.show=(key,t,rows)=>{
 const s=Flow.sets.get(key);if(!s||!s.n)return false
 const k=k48(s)
 const size=s.n*s.stride,A=s.a,B=s.b;let D=t.show48;if(!(D?.length===t.max48))D=t.show48=new Float32Array(t.max48)
 if(k>=1)D.set(B.subarray(0,size));else if(k<=0)D.set(A.subarray(0,size));else for(let i=0;i<size;i++)D[i]=A[i]+(B[i]-A[i])*k
 if(s.ride.length){const u=lead48(s,k);if(u)for(const i of s.ride){const o=i*s.stride,x=(B[o+3]-A[o+3])*u,y=(B[o+7]-A[o+7])*u,z=(B[o+11]-A[o+11])*u;for(let c=o;c<o+s.stride;c+=12){D[c+3]+=x;D[c+7]+=y;D[c+11]+=z}}}
 view48(t,D);rows(t,s.n);return true
}
// 지금 보이는 자세가 진짜 시각보다 얼마나 늦나(바퀴 길이의 몇 배). 사람 셈 시각을 아는 층 사람만
const lead48=(s,k)=>s.at===undefined?0:max(0,min(3,(Flow.real-(s.at-(1-k)*s.span))/s.span))
const view48=Flow.view=(t,D)=>{if(t.full31===D)return;t.full31=D;t.image.data=D.subarray(0,t.image.width*4*(t.height31||t.image.height))}
// 사람 번호와 손에서 이번 장에 덜 간 만큼(우산처럼 장마다 새로 그리는 것)
Flow.lag=(key,i,joint)=>{const s=Flow.on&&Flow.sets.get(key);if(!s||i>=s.n)return null;const u=k48(s)-1;if(!u)return null;const o=i*s.stride+joint*12;return [(s.b[o+3]-s.a[o+3])*u,(s.b[o+7]-s.a[o+7])*u,(s.b[o+11]-s.a[o+11])*u]}
// ── 손에 든 것·끄는 것: 몸과 같은 만큼 늦춰 놓음 ── 바퀴마다 새로 놓인 것(판 번호가 오른 묶음)만 봄
const goods=new Map() // 배열 → {base, d, n}
function restore48(drop){for(const g of goods.values()){if(g.n&&g.w)for(let i=0,o=0;i<g.n;i++,o+=3)if(g.d[o]||g.d[o+1]||g.d[o+2])for(let c=0;c<3;c++){const at=i*g.step+g.off[c];if(g.v[at]===g.w[o+c])g.v[at]=g.p[o+c]}g.w=null}if(drop)goods.clear()}
Flow.restore=()=>restore48(false)
const OFF16=[12,13,14],OFF4=[3,7,11],OFF3=[0,1,2]
function track(id,v,n,step,off,send,mark,key){
 let g=goods.get(id);const seen=!!g;if(!g||g.v!==v)goods.set(id,g={v,step,off,mark:NaN,p:new Float32Array(0),d:new Float32Array(0),n:0})
 g.send=send;if(g.mark===mark&&seen){g.moved=false;if(g.n)g.d.fill(0);return}
 const p=new Float32Array(n*3),d=new Float32Array(n*3),q=g.p,m=g.n,ride=[];g.ride=ride;for(let i=0,o=0;i<n;i++,o+=3){const at=i*step;p[o]=v[at+off[0]];p[o+1]=v[at+off[1]];p[o+2]=v[at+off[2]]}
 g.moved=seen
 if(seen){
  const hop=step===3?3:1,same=new Set();for(let i=0;i<m*3;i+=3*hop)same.add(q[i]*7.31+q[i+1]*131.7+q[i+2]*1.013)
  const s=Flow.sets.get(key),grid=s&&grid48(s);let near=null,px=0,py=0,pz=0
  for(let i=0,o=0;i<n;i++,o+=3){
   if(hop===3&&i%3){d[o]=d[o-3];d[o+1]=d[o-2];d[o+2]=d[o-1];continue} // 세모 하나는 같이
   const x=p[o],y=p[o+1],z=p[o+2]
   if(same.has(x*7.31+y*131.7+z*1.013)){near=null;continue} // 그대로 있는 것(식탁 위·선반)
   if(step!==3&&i<m){const a=x-q[o],b=y-q[o+1],c=z-q[o+2];if(a*a+b*b+c*c<.09){d[o]=a;d[o+1]=b;d[o+2]=c;continue}}
   if(!(step===3&&near&&abs(x-px)+abs(y-py)+abs(z-pz)<.5))near=grid?.(x,y,z) // 점으로 된 묶음은 이어진 점끼리 같은 손
   px=x;py=y;pz=z;if(near){d[o]=near[0];d[o+1]=near[1];d[o+2]=near[2];if(near[6])for(let j=0;j<hop;j++)ride.push(i+j)}
  }
 }
 g.p=p;g.d=d;g.n=n;g.mark=mark
}
function grid48(s){
 if(s.grid)return s.grid
 const G2=new Map(),{a,b,n,stride}=s
 for(let i=0;i<n;i++)for(const j of J48){const o=i*stride+j*12,x=b[o+3],y=b[o+7],z=b[o+11],k=Math.floor(x)+','+Math.floor(z),e=[x-a[o+3],y-a[o+7],z-a[o+11],x,y,z,s.ride.includes(i)];const l=G2.get(k);l?l.push(e):G2.set(k,[e])}
 return s.grid=(x,y,z)=>{let best=1.1,hit=null;const X=Math.floor(x),Z=Math.floor(z);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=G2.get((X+i)+','+(Z+j));if(l)for(const e of l){const u=hypot(x-e[3],(y-e[4])*.6,z-e[5]);if(u<best){best=u;hit=e}}}return hit}
}
Flow.goods=(key,scenes,extra)=>{
 const s=Flow.sets.get(key);if(s)s.grid=null
 const live=new Set()
 for(const [id,v,n,send,mark] of extra){live.add(id);track(id,v,n,16,OFF4,send,mark,key)}
 for(const S of scenes)S.traverseVisible(o=>{
  const g=o.geometry;if(!o.isMesh||!g)return
  if(o.isInstancedMesh){const m=o.instanceMatrix;live.add(m);if(o.count)track(m,m.array,o.count,16,OFF16,()=>{m.needsUpdate=true},(goods.get(m)?.ver48??-1)===m.version?goods.get(m).mark:m.version+.5*Math.random(),key)
   const q=goods.get(m);if(q)q.ver48=m.version;return}
  const p=g.attributes.position;if(!p||p.isInterleavedBufferAttribute||p.usage!==35048&&!p.version||g.isInstancedBufferGeometry)return
  const n=min(p.count,g.drawRange.start+g.drawRange.count);if(n>40000&&!goods.has(p)&&!p.version)return
  live.add(p);const q0=goods.get(p),mark=q0?.ver48===p.version?q0.mark:p.version+.5*Math.random();if(n)track(p,p.array,n,3,OFF3,()=>{p.needsUpdate=true},mark,key);const q=goods.get(p);if(q)q.ver48=p.version
 })
 for(const id of goods.keys())if(!live.has(id))goods.delete(id)
}
Flow.place=k=>{for(const g of goods.values()){
 if(!g.n||!g.moved&&!g.w)continue
 let hit=false;const w=g.w||(g.w=g.p.slice()),u=k-1
 for(let i=0,o=0;i<g.n;i++,o+=3){const x=g.d[o],y=g.d[o+1],z=g.d[o+2];if(!x&&!y&&!z)continue;hit=true;const at=i*g.step;g.v[at+g.off[0]]=g.p[o]+x*u;g.v[at+g.off[1]]=g.p[o+1]+y*u;g.v[at+g.off[2]]=g.p[o+2]+z*u;w[o]=g.v[at+g.off[0]];w[o+1]=g.v[at+g.off[1]];w[o+2]=g.v[at+g.off[2]]}
 if(g.ride?.length){const s=Flow.sets.get(Flow.has),u=s?lead48(s,k):0;for(const i of g.ride){const o=i*3,at=i*g.step;if(o>=w.length)break;for(let c=0;c<3;c++){g.v[at+g.off[c]]+=g.d[o+c]*u;w[o+c]=g.v[at+g.off[c]]}}}
 if(hit)g.send();else g.w=null
}
 for(const [id,g] of goods)if(id.version!==undefined&&id.isBufferAttribute)g.ver48=id.version // 내가 올린 것은 새로 놓인 것으로 안 침
}
// 바퀴 끝(④)이 다 됨
Flow.done=key=>{const F=Flow,s=F.sets.get(key),over=F.has?max(0,min(F.now-F.start-F.span,.05)):0;{const t=F.has?max(.05,min(1,F.stamp-F.last)):.1;F.span=t}F.start=F.now-over;if(s){s.start=F.start;s.span=F.span;s.at=F.stamp;F.k=k48(s)}F.has=key;F.step=0;F.pose=false;F.cost+=(F.ms-F.cost)*.3;F.ms=0;F.did=0;{const w=F.frames+1;F.work=w>F.work?w:F.work+(w-F.work)*.08;F.frames=0}F.dayDue=true;F.stats.cycles++;F.stats.span=F.span}
Flow.part=PART48
// 이 장에 풀 사람 수: 남은 사람을 이번 바퀴에 남은 장으로 나눔(마지막 한 장은 ④ 몫). 느려서 밀리면 9 ms 까지만
Flow.share=n=>Math.ceil(n/max(1,min(Math.ceil(Flow.cost/Flow.part)-Flow.did,Math.floor(Flow.span*(1-Flow.k)/Flow.dt+.2)-1)));Flow.did=0
Flow.solved=()=>{if(Flow.step===2)Flow.step=3}
function begin26(now,key){
 pace(now);flow48();if(Flow.on){beat.on=false;Flow.stats.frames++}
 if(!probe)return
 if(key!==level26){lastTri=lastCall=0;level26=key;start=now;frameNo=frameSum=previous=lastUpdate=0}
 else if(now-start>3000){start=now;frameNo=frameSum=previous=lastUpdate=0}
 triangles=calls=0;record=true
}
function finish26(now){
 beat.live=false
 if(!probe)return
 record=false
 if(calls){
  if(previous&&now>previous&&now-previous<1200)frameSum+=now-previous
  previous=now;frameNo++;lastTri=triangles;lastCall=calls
 }
 if(now-lastUpdate>=420||!lastUpdate){
  const idle=!calls&&(live.state==='hold'||paused||!previous||now-previous>500)
  const fps=idle?0:frameNo*1000/max(now-start,16)
  const dt=frameSum&&frameNo?frameSum/frameNo:0
  if(idle)previous=0
  const read=idle?'정지  0 FPS · 0 ms':(!frameNo||now===start?'측정 중':fps.toFixed(1)+' FPS · '+(dt||1000/max(fps,1)).toFixed(1)+' ms')
  note.textContent=lastCall?read+'\n'+(idle?'마지막 ':'')+lastTri.toLocaleString('en-US')+' △ · '+lastCall+'회':'측정 준비'
  lastUpdate=now
  if(now-start>=900){start=now;frameNo=frameSum=0}
 }
}
// A conservative activity mask in world coordinates. A change to the pose,
// light, frame size, media, doors, simulation or section invalidates reuse.
let epoch=0
for(const event of ['pointerdown','pointerup','keydown','resize','visibilitychange','pageshow','focus','webglcontextrestored','change','click','loadeddata','load'])addEventListener(event,()=>epoch++,true)
const rest26=new WeakMap()
// Lift cars, landing doors and treads that really moved since the last check,
// and only those inside the picture.
const motion26=new WeakMap()
let stale26=true
function moving(rail,pv){
 rail.root.updateWorldMatrix(true,false)
 const e=pv.clone().multiply(rail.root.matrixWorld).elements,wx=hypot(e[0],e[4],e[8]),wy=hypot(e[1],e[5],e[9])
 let seen=stale26;stale26=false
 for(const m of rail.root.children){
  if(!m.isInstancedMesh||!m.instanceMatrix||!m.instanceColor)continue
  // Culling swaps the array while drawing. Compare the authored one only.
  const a=m.userData.authored26||m.instanceMatrix.array,n=a.length/16
  let b=motion26.get(m)
  if(!b||b.n!==n||b.a!==a){/* first look at this batch */b={n,a,v:new Float32Array(n*4)};motion26.set(m,b);seen=true;for(let i=0;i<n;i++)for(let k=0;k<4;k++)b.v[i*4+k]=a[i*16+(k?11+k:0)];continue}
  for(let i=0,j=0,k=0;i<n;i++,j+=16,k+=4){
   const x=a[j+12],y=a[j+13],z=a[j+14]
   if(b.v[k]===a[j]&&b.v[k+1]===x&&b.v[k+2]===y&&b.v[k+3]===z)continue
   const Y=b.v[k+2]
   b.v[k]=a[j];b.v[k+1]=x;b.v[k+2]=y;b.v[k+3]=z
   if(seen||y<-100&&Y<-100)continue
   const h=max(y,-100),r=.6*hypot(a[j],a[j+1],a[j+2],a[j+4],a[j+5],a[j+6],a[j+8],a[j+9],a[j+10])
   if(abs(e[0]*x+e[4]*h+e[8]*z+e[12])<1+r*wx&&abs(e[1]*x+e[5]*h+e[9]*z+e[13])<1+r*wy)seen=true
  }
 }
 return seen
}
// What a material shows: picture, its place, colour, and any number or picture
// that its own program reads. Films and moving signs change one of these.
function look(m){
 let v=(m.opacity??1)*7+(m.color?m.color.r*3+m.color.g*5+m.color.b*11:0),k=1
 const pic=t=>{v+=(t.version+t.offset.x*17+t.offset.y*29+t.repeat.x*37+t.repeat.y*41)*(k+=1.37)}
 if(m.map?.isTexture)pic(m.map)
 if(m.emissiveMap?.isTexture)pic(m.emissiveMap)
 if(m.isShaderMaterial)for(const n in m.uniforms){
  const x=m.uniforms[n]?.value
  if(typeof x==='number')v+=x*(k+=1.37)
  else if(x?.isTexture&&x.offset)pic(x)
 }
 return v
}
// Where a part stands and what it is made of. A swinging leaf, a hidden or
// shown part and a rewritten batch all change one of these numbers.
function place(o){
 const m=o.matrixWorld.elements,g=o.geometry,r=g.drawRange
 let v=m[0]*3.1+m[2]*5.3+m[5]*7.7+m[8]*11.9+m[12]*1.3+m[13]*1.7+m[14]*2.3+(o.visible?1:0)*97
 v+=(g.attributes.position?.version||0)*13.7+(g.index?.version||0)*19.1+(o.instanceMatrix?.version||0)*23.3+(o.isInstancedMesh?o.count:0)*.37
 return v+(r.count<1e9?r.count*.011:0)
}
// Doors kept open are part of the furniture. A door counts while it swings.
const doorSum=list=>{let v=0;if(list)for(let i=0;i<list.length;i++)v+=(i+1)*(list[i].open||0);return v}
function rest(C,cam,span,result,refresh,settle){
 live.state='draw'
 live.why=live.part=null
 const skip=probe&&!lastCall||settle||refresh||poseLock||!cam.isOrthographicCamera||result.referenceKey||result.lid||result.inside||result.wallBusy||C.photoExterior||!current()||typeof dirty!=='undefined'&&dirty
 // While the camera moves there is nothing to decide. Start afresh afterwards.
 if(skip){stale26=true;rest26.delete(C);return false}
 const T=C.THREE,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const rail=C.lifts18,ride=!rail||moving(rail,pv)
 const first=C.floor12===1,unit=first&&G.Unit21,info=unit&&unit.report()
 if(first&&!unit)return false
 const floor=C.section12?.height??0
 const hit=(x,z,dx,dz)=>region(pv,x,floor+1.6,z,dx,2.6,dz)
 const s=C.deck25?.service
 const stamp=[epoch,day,rt.width,rt.height,!!result.high,info?.repack,info?.hWall,doorSum(unit&&unit.doors),doorSum(C.doors),s?.phase,s?.alarm].join(':')
 let b=rest26.get(C)
 if(!b||b.stamp!==stamp||b.cam!==cam){
  // Turntable in the showroom, revolving door at the main entrance.
  let busy=first&&(region(pv,300,2,-53.5,12.8,2.4,7.5)||hit(300,12.1,8.8,5.6))
  const clips=[],seen=new Set();live.reasons=[!!busy]
  const fr=new T.Frustum().setFromProjectionMatrix(pv)
  const parts=[]
  C.scene.updateMatrixWorld()
  ;(C.scene.parent||C.scene).traverseVisible(o=>{
   if(!o.isMesh)return
   const mat=o.material
   if(o.isSkinnedMesh||o.morphTargetInfluences?.length||o.userData?.isAnimated){
    if(!o.frustumCulled||o.isInstancedMesh||fr.intersectsObject(o)){busy=true;live.reasons.push(o.name)}
   }
   if(!mat||!o.frustumCulled&&o.name.startsWith('EV ·')||o.frustumCulled&&!fr.intersectsObject(o))return
   if(o.geometry&&!(rail&&o.parent===rail.root))parts.push([o,place(o)])
   for(const m of Array.isArray(mat)?mat:[mat])if(!seen.has(m)){seen.add(m);clips.push([m,look(m)])}
  })
  b={cam,stamp,busy,clips,parts};rest26.set(C,b)
  return false
 }
 if(b.busy||ride){live.why=ride?'lift':'car';return false}
 const film=b.clips.some(([m,v])=>look(m)!==v)
 C.scene.updateMatrixWorld()
 const part=b.parts.find(([o,v])=>place(o)!==v)
 if(part)live.part=part[0].name+' / '+(part[0].parent?.name||'')
 if(b.busy||ride||film||part||G.Life20?.stats?.()?.visible){
  live.why=[b.busy&&'car',ride&&'lift',film&&'film',part&&'part','people'].find(Boolean)
  if(film||part)rest26.delete(C);return false
 }
 live.state='hold';live.held++;return true
}
// The basement keeps its shop floor as a picture and only adds treads and
// lift cars to it. Without either there is nothing to present again.
function restB1(T,cam,rail,fresh,settle,stairs){
 live.state='draw'
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const ride=rail?moving(rail,pv):false,stamp=[epoch,day,rt?.width,rt?.height].join(':')
 const same=restB1.stamp===stamp&&restB1.cam===cam;restB1.stamp=stamp;restB1.cam=cam
 if(probe&&!lastCall||settle||fresh||!same||poseLock||stairs||ride||typeof dirty!=='undefined'&&dirty||G.Life20?.stats?.()?.visible)return false
 live.state='hold';live.held++;return true
}

G.Rest26={meter,begin26,finish26,live,rest,restB1,time}
})(globalThis)
