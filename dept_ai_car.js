// 백화점 차 움직임(dept_ai_car.js) — 2026-12-14 소장님계정(AI 움직임 2단계), 설계 근거 = 도안팀 회의 1214(회의결과.md ②-3 · ③ 2단계 · ⑤ 차량 검사).
// 공통 엔진(dept_ai_core.js)의 차 부분 — 층 이름으로 나누는 줄 0. 자료(FloorSpec: 차 격자 drive·칸·일방통행·건널목·램프 3D 점)만 보고 돌림. 시계 = 받은 dt(20 Hz 고정 걸음).
// 흐름: 들어오는 램프 맨 위에서 나타남 → 빈 칸을 먼저 찜(목표칸 선점, 한 칸 한 대) → 일방통행 차로를 따라 구간 예약하며 감 → 칸 앞을 지나 후진으로 들어감(안 되면 앞으로) → 주차 끝 틱에 DEPT_PGUIDE.park(칸,true,층) 1회
//  → 사람 내림(걸어서 로비 이중문 줄에 들어감 — dept_ai_core 문 엔진에 넘김) → 쇼핑 → 문으로 나와 걸어서 차로 → 출차(앞으로 빠짐/후진으로 빠짐) → 차체가 칸을 다 벗어난 틱에 park(false) 1회 → 나가는 램프 끝에서 사라짐.
// 예약(서로 안 부딪치는 법): 0.5 m 칸 '점유판'(높이 2층 — 램프 위/바닥). 차는 '멈춰도 되는 자리(대기점)'에서 다음 대기점까지 차체가 훑는 칸 전부를 한꺼번에 잡아야만 감(못 잡으면 대기점에 섬).
//  대기점 = 차체가 교차로(두 흐름이 겹치는 칸)·건널목 정지선 안·후진/칸 드나들기 중이 아닌 자리. 그래서 합류·횡단·후진 직전엔 '훑을 공간 + 그 너머 대기 공간'을 함께 확보.
//  꼬리가 지나간 칸은 바로 돌려줌. 8초 넘게 못 잡으면 양보 토큰(그 칸을 다른 차가 새로 못 잡음 — 이미 그 안에 서 있는 차가 빠지는 건 허용).
//  건널목: 사람과 차가 배타 통행권(정지선 안 칸을 차가 하나라도 잡고 있으면 사람이 안 들어가고, 사람이 건널목 위에 있으면 차가 못 잡음). 오래 기다린 쪽이 먼저(사람 6 s · 차 8 s).
// 길: 일방통행 선(park.oneway)을 이어 만든 차로 그래프 + 교차로 회전 원호(최소 회전 반경 이상, 벽 닿으면 작게 — 4.5 m까지) + 램프↔차로 이음은 Dubins 곡선(원호·직선)을 차 격자 위에서 벽 안 닿는 것 중 짧은 것.
// Zero-GC: 매 틱(step·flush) 안 새 객체 0 — 차·사람 상태는 만들 때 잡은 큰 배열. 길 만들기(차가 나타날 때·나갈 때)도 미리 잡은 배열에 씀.
// 켜기: ?ai=1 일 때만(dept_ai_core.js 브라우저 연결이 부름). 검사: node tools/dept_ai_check.js B5 (차 부분 = '차' 표).
(function(G){'use strict';
const AI=G.DEPT_AI||(typeof require==='function'?require('./dept_ai_core.js'):null);
const DIM=(G.CARMODELS&&G.CARMODELS.DIM)||(typeof require==='function'?(()=>{try{return require('./car_models.js').DIM}catch(e){return null}})():null);
const PGm=()=>G.DEPT_PGUIDE||(typeof require==='function'?(()=>{try{return require('./dept_pguide.js')}catch(e){return null}})():null);
const TAU=Math.PI*2,md=a=>{a%=TAU;return a<0?a+TAU:a},wrap=a=>{a=md(a);return a>Math.PI?a-TAU:a};
const PN_T=2.5,V_BK=.5,YIELD_T=4,CS=.5,DS=.1,MARG=.25,DEC=2.0,ACC=1.2,V_LANE=3.0,V_REV=.9,V_MAN=1.3,ALAT=1.1,CHUNK=4.0,CUSP_T=.8,PRIO_T=8,PED_T=6,UPPER=2.2,STOPD=1.0,NMAX=9000,WPM=320;
// 차 4종(car_models.js) — 바퀴 축 반거리 wb: 뒤축 = 가운데 − 앞 × wb. 길은 뒤축이 따라감(자전거 모형: 조향 = atan(2wb × 곡률))
const KD=(DIM||[{L:4.75,W:1.85,wb:1.42,Ht:1.45},{L:4.7,W:1.9,wb:1.4,Ht:1.75},{L:3.6,W:1.6,wb:1.18,Ht:1.5},{L:5.1,W:1.95,wb:1.6,Ht:1.95}]).map(d=>({L:d.L,W:d.W,wb:d.wb,Ht:d.Ht,r:d.r||.33,f:d.wb+d.L/2,b:d.L/2-d.wb,hw:d.W/2}));
const ENV={f:Math.max(...KD.map(d=>d.f)),b:Math.max(...KD.map(d=>d.b)),hw:Math.max(...KD.map(d=>d.hw))};/* 모든 차를 감싸는 겉 상자(뒤축 기준) — 길·칸 드나들기 검사 */
const ENVC={f:KD[2].f,b:KD[2].b,hw:KD[2].hw};/* 경차 칸 = 경차만 */
const PMAX={L:Math.max(...KD.map(d=>d.L)),W:Math.max(...KD.map(d=>d.W))};
// 상자 겹침(가운데·방향·반길이·반폭)
function obb(ax,az,aa,al,aw,bx,bz,ba,bl,bw){const ca=Math.cos(aa),sa=Math.sin(aa),cb=Math.cos(ba),sb=Math.sin(ba),dx=bx-ax,dz=bz-az;
 for(let k=0;k<4;k++){const ux=k===0?ca:k===1?-sa:k===2?cb:-sb,uz=k===0?sa:k===1?ca:k===2?sb:cb;
  const ra=al*Math.abs(ca*ux+sa*uz)+aw*Math.abs(-sa*ux+ca*uz),rb=bl*Math.abs(cb*ux+sb*uz)+bw*Math.abs(-sb*ux+cb*uz);if(Math.abs(dx*ux+dz*uz)>ra+rb)return false}return true}
// Dubins(원호 R·직선): 6가지 꼴. out[k*4..] = [꼴, t, p, q](R로 나눈 값). 끝 자세를 적분해 맞는 것만(공식 실수 막음)
const DW=[[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],[-1,1,-1],[1,-1,1]];/* L=+1(방향각 늘어남) R=−1 S=0 — 꼴 4·5는 가운데도 원호 */
function dubEnd(x,z,a,w,t,p,q,R,o){const W=DW[w];for(let k=0;k<3;k++){const v=k===0?t:k===1?p:q,c=W[k];
  if(c===0){x+=v*R*Math.cos(a);z+=v*R*Math.sin(a)}else if(c===1){x+=R*(Math.sin(a+v)-Math.sin(a));z+=R*(-Math.cos(a+v)+Math.cos(a));a+=v}else{x+=R*(-Math.sin(a-v)+Math.sin(a));z+=R*(Math.cos(a-v)-Math.cos(a));a-=v}}o[0]=x;o[1]=z;o[2]=a;return o}
const DE=new Float64Array(3);
function dubins(x0,z0,a0,x1,z1,a1,R,out){const dx=x1-x0,dy=z1-z0,D=Math.hypot(dx,dy),d=D/R,th=md(Math.atan2(dy,dx)),al=md(a0-th),be=md(a1-th);
 const sa=Math.sin(al),sb=Math.sin(be),ca=Math.cos(al),cb=Math.cos(be),cab=Math.cos(al-be);let n=0;
 const put=(w,t,p,q)=>{if(!(t>=0&&p>=0&&q>=0))return;dubEnd(x0,z0,a0,w,t,p,q,R,DE);if(Math.hypot(DE[0]-x1,DE[1]-z1)>1e-3||Math.abs(wrap(DE[2]-a1))>1e-4)return;out[n*4]=w;out[n*4+1]=t;out[n*4+2]=p;out[n*4+3]=q;n++};
 {const t0=d+sa-sb,ps=2+d*d-2*cab+2*d*(sa-sb);if(ps>=0){const t1=Math.atan2(cb-ca,t0);put(0,md(-al+t1),Math.sqrt(ps),md(be-t1))}}
 {const t0=d-sa+sb,ps=2+d*d-2*cab+2*d*(sb-sa);if(ps>=0){const t1=Math.atan2(ca-cb,t0);put(1,md(al-t1),Math.sqrt(ps),md(-be+t1))}}
 {const ps=-2+d*d+2*cab+2*d*(sa+sb);if(ps>=0){const p=Math.sqrt(ps),t2=Math.atan2(-ca-cb,d+sa+sb)-Math.atan2(-2,p);put(2,md(-al+t2),p,md(-md(be)+t2))}}
 {const ps=d*d-2+2*cab-2*d*(sa+sb);if(ps>=0){const p=Math.sqrt(ps),t2=Math.atan2(ca+cb,d-sa-sb)-Math.atan2(2,p);put(3,md(al-t2),p,md(be-t2))}}
 {const tm=(6-d*d+2*cab+2*d*(sa-sb))/8;if(Math.abs(tm)<=1){const p=md(TAU-Math.acos(tm)),t=md(al-Math.atan2(ca-cb,d-sa+sb)+md(p/2));put(4,t,p,md(al-be-t+md(p)))}}
 {const tm=(6-d*d+2*cab+2*d*(sb-sa))/8;if(Math.abs(tm)<=1){const p=md(TAU-Math.acos(tm)),t=md(-al-Math.atan2(ca-cb,d+sa-sb)+p/2);put(5,t,p,md(md(be)-al-t+md(p)))}}
 return n}

function create(S,opt){opt=opt||{};const cap=opt.cap||20,floor=S.id;const NC=cap+1;/* 차 cap대 + 길 검사용 1칸 */
 const SD=new Uint32Array([((opt.seed>>>0)||1)*2654435761>>>0||7]);const rnd=()=>{SD[0]=Math.imul(SD[0],1664525)+1013904223;return SD[0]/4294967296};
 const g=S.grid,DRV=S.drive;if(!DRV||!S.oneway.length||!S.stalls.length)return null;
 const dAt=(x,z)=>{const i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);return(i<0||j<0||i>=g.W||j>=g.H)?0:DRV[j*g.W+i]};
 const walkC=c=>c===2||c===6||c===7||c===8;
 // ---------- 램프(3D 점) ----------
 const RP=[];for(const r of (S.ramps.list||[])){const arr=(r.way==='down'&&r.lo===floor)||(r.way==='up'&&r.hi===floor),dep=(r.way==='down'&&r.hi===floor)||(r.way==='up'&&r.lo===floor);if(!arr&&!dep)continue;
  let P=r.pts.map(p=>[p[0],p[1],p[2]-S.y]);/* 층 묶음 높이 */if(arr&&Math.abs(P[P.length-1][2])>Math.abs(P[0][2]))P.reverse();if(dep&&Math.abs(P[0][2])>Math.abs(P[P.length-1][2]))P.reverse();
  const n=P.length,X=new Float64Array(n),Z=new Float64Array(n),Y=new Float64Array(n),Sc=new Float64Array(n);P.forEach((p,k)=>{X[k]=p[0];Z[k]=p[1];Y[k]=p[2];if(k)Sc[k]=Sc[k-1]+Math.hypot(X[k]-X[k-1],Z[k]-Z[k-1])});
  RP.push({id:r.id,arr,dep,X,Z,Y,S:Sc,L:Sc[n-1],w:r.w||10,poly:(S.ramps.poly||{})[r.id]||null})}
 const RAMPQ=new Float64Array(4);
 function rampAt(R,s,o){s=Math.max(0,Math.min(R.L,s));let k=1;while(k<R.S.length-1&&R.S[k]<s)k++;const t=(s-R.S[k-1])/((R.S[k]-R.S[k-1])||1);o[0]=R.X[k-1]+(R.X[k]-R.X[k-1])*t;o[1]=R.Z[k-1]+(R.Z[k]-R.Z[k-1])*t;o[3]=R.Y[k-1]+(R.Y[k]-R.Y[k-1])*t;
  /* 방향 = 앞뒤 0.75 m 점을 잇는 선(꼭짓점에서 꺾이지 않게) */const s0=Math.max(0,s-.75),s1=Math.min(R.L,s+.75);let a=0,b=0;{let k0=1;while(k0<R.S.length-1&&R.S[k0]<s0)k0++;const t0=(s0-R.S[k0-1])/((R.S[k0]-R.S[k0-1])||1);a=R.X[k0-1]+(R.X[k0]-R.X[k0-1])*t0;b=R.Z[k0-1]+(R.Z[k0]-R.Z[k0-1])*t0}
  let c=0,d=0;{let k1=1;while(k1<R.S.length-1&&R.S[k1]<s1)k1++;const t1=(s1-R.S[k1-1])/((R.S[k1]-R.S[k1-1])||1);c=R.X[k1-1]+(R.X[k1]-R.X[k1-1])*t1;d=R.Z[k1-1]+(R.Z[k1]-R.Z[k1-1])*t1}o[2]=Math.atan2(d-b,c-a);return o}
 const pip=(pg,x,z)=>{let ins=false;for(const ring of pg){const r=ring[0]&&ring[0].length===2&&typeof ring[0][0]==='number'?ring:ring[0];for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}}return ins};
 // 높이(램프 길이 아닌 점 — 차로·Dubins 이음): 램프 가운데 선 중 바닥 가까운 부분(두 끝 높이 < UPPER)에서 반폭 안이면 그 높이, 아니면 바닥 0.
//  램프 위를 따라가는 점(pRamp)은 램프 높이를 그대로 받음(S0 검사 ③ — 예전엔 다각형 밖이면 0이 돼 램프 맨 위 차가 바닥에서 생김).
 for(const R of RP){let a=1e9,b=1e9,c=-1e9,d=-1e9;const m=R.w/2+.3;for(let k=0;k<R.X.length;k++){if(R.Y[k]>=UPPER&&(k===0||R.Y[k-1]>=UPPER)&&(k===R.X.length-1||R.Y[k+1]>=UPPER))continue;a=Math.min(a,R.X[k]-m);b=Math.min(b,R.Z[k]-m);c=Math.max(c,R.X[k]+m);d=Math.max(d,R.Z[k]+m)}R.bb=[a,b,c,d]}/* 바닥 가까운 램프 부분 겉 네모(빨리 거르기) */
 function yAt(x,z){let best=1e9,y=0;for(const R of RP){const bb=R.bb;if(x<bb[0]||z<bb[1]||x>bb[2]||z>bb[3])continue;const hw2=(R.w/2+.3)*(R.w/2+.3);for(let k=1;k<R.X.length;k++){if(R.Y[k-1]>=UPPER&&R.Y[k]>=UPPER)continue;const ax=R.X[k-1],az=R.Z[k-1],bx=R.X[k],bz=R.Z[k],vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1;let t=((x-ax)*vx+(z-az)*vz)/L2;t=Math.max(0,Math.min(1,t));const px=ax+vx*t,pz=az+vz*t,dd=(x-px)**2+(z-pz)**2;if(dd<hw2&&dd<best){best=dd;y=R.Y[k-1]+(R.Y[k]-R.Y[k-1])*t}}}return Math.max(0,Math.min(UPPER,y))}
 // ---------- 벽(차 격자 0) 닿음: 뒤축 자세 x,z,a + 겉 상자 e(f·b·hw) + 여유 m ----------
 // 벽까지 거리(m, 차 격자 0 칸까지 — 3·4 챔퍼, 실제보다 조금 크게 나올 수 있어 여유 1칸 더 둠): 넓은 곳 자세는 바로 통과(초기화 빠르게)
 const DTW=new Float32Array(g.W*g.H);{const W=g.W,H=g.H,BIG=1e9;for(let k=0;k<W*H;k++)DTW[k]=DRV[k]?BIG:0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let v=DTW[k];if(!v)continue;if(i>0)v=Math.min(v,DTW[k-1]+3);if(j>0){v=Math.min(v,DTW[k-W]+3);if(i>0)v=Math.min(v,DTW[k-W-1]+4);if(i<W-1)v=Math.min(v,DTW[k-W+1]+4)}if(i===0||j===0||i===W-1||j===H-1)v=Math.min(v,3);DTW[k]=v}
  for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;let v=DTW[k];if(!v)continue;if(i<W-1)v=Math.min(v,DTW[k+1]+3);if(j<H-1){v=Math.min(v,DTW[k+W]+3);if(i<W-1)v=Math.min(v,DTW[k+W+1]+4);if(i>0)v=Math.min(v,DTW[k+W-1]+4)}DTW[k]=v}
  for(let k=0;k<W*H;k++)DTW[k]=DTW[k]/3*g.cs}
 function hitWall(x,z,a,e,m){const c=Math.cos(a),s=Math.sin(a),f=e.f+m,b=e.b+m,hw=e.hw+m;
  {const cx=x+c*(f-b)/2,cz=z+s*(f-b)/2,ii=Math.floor((cx-g.x0)/g.cs),jj=Math.floor((cz-g.z0)/g.cs);if(ii>=0&&jj>=0&&ii<g.W&&jj<g.H&&DTW[jj*g.W+ii]>Math.hypot((f+b)/2,hw)+2*g.cs)return false}const xs=[x+c*f-s*hw,x+c*f+s*hw,x-c*b-s*hw,x-c*b+s*hw],zs=[z+s*f+c*hw,z+s*f-c*hw,z-s*b+c*hw,z-s*b-c*hw];
  const i0=Math.max(0,Math.floor((Math.min(...xs)-g.x0)/g.cs)),i1=Math.min(g.W-1,Math.floor((Math.max(...xs)-g.x0)/g.cs)),j0=Math.max(0,Math.floor((Math.min(...zs)-g.z0)/g.cs)),j1=Math.min(g.H-1,Math.floor((Math.max(...zs)-g.z0)/g.cs));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(DRV[j*g.W+i])continue;const px=g.x0+(i+.5)*g.cs-x,pz=g.z0+(j+.5)*g.cs-z,u=px*c+pz*s,v=-px*s+pz*c;if(u<=f&&u>=-b&&Math.abs(v)<=hw)return true}return false}
 // ---------- 점유판(0.5 m, 2층) ----------
 const OW=Math.ceil(g.W*g.cs/CS),OH=Math.ceil(g.H*g.cs/CS),ON=OW*OH;
 const own=new Int16Array(2*ON).fill(-1),oIx=new Int32Array(2*ON).fill(-1),prio=new Int16Array(2*ON).fill(-1),conf=new Int16Array(2*ON).fill(-1)/* −1 없음 · 흐름 번호 · −2 겹침 */,zOf=new Int16Array(ON).fill(-1),pedC=new Uint8Array(ON);
 const STAMP=new Uint32Array(2*ON);let stampN=1;const SC=new Int32Array(40000);let scN=0;/* 이번 계산에서 모은 칸(겹치지 않게 도장) */
 // 사각형(가운데 기준) 칸 모으기 — 칸 네모가 조금이라도 닿으면 넣음(보수적)
 function rast(cx,cz,a,hl,hw,m,layer){const c=Math.cos(a),s=Math.sin(a),L=hl+m+CS*.7072,W=hw+m+CS*.7072,ex=Math.abs(c)*L+Math.abs(s)*W,ez=Math.abs(s)*L+Math.abs(c)*W;
  const i0=Math.max(0,Math.floor((cx-ex-g.x0)/CS)),i1=Math.min(OW-1,Math.floor((cx+ex-g.x0)/CS)),j0=Math.max(0,Math.floor((cz-ez-g.z0)/CS)),j1=Math.min(OH-1,Math.floor((cz+ez-g.z0)/CS)),off=layer?ON:0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=g.x0+(i+.5)*CS-cx,pz=g.z0+(j+.5)*CS-cz,u=px*c+pz*s,v=-px*s+pz*c;if(Math.abs(u)>L||Math.abs(v)>W)continue;const k=off+j*OW+i;if(STAMP[k]===stampN)continue;STAMP[k]=stampN;if(scN<SC.length)SC[scN++]=k}}
 // 높이로 층 고르기(S2): 경계 UPPER ± 1.0 m 안이면 두 층 다 잡음 — 램프 위 2.13 m·2.30 m 두 차가 다른 층 칸이라 서로 못 보고 부딪치던 일(S2 시드 1)
 const rastPoseY=(x,z,a,e,m,y)=>{if(y<UPPER+1)rastPose(x,z,a,e,m,0);if(y>UPPER-1)rastPose(x,z,a,e,m,1)};
 const rastPose=(x,z,a,e,m,layer)=>rast(x+Math.cos(a)*(e.f-e.b)/2,z+Math.sin(a)*(e.f-e.b)/2,a,(e.f+e.b)/2,e.hw,m,layer);
 // ---------- 건널목: 네모 + 정지선(1.0 m) 구역 ----------
 const ZB=(S.xw||[]).map(x=>({x:x.x,z:x.z,a:Math.atan2(x.uz,x.ux),hl:x.L/2,hw:x.W/2}));let NZ=ZB.length;const NZ0=NZ,NZX=NZ+8;/* +문 앞 사람 구역(setDoors) */
 const zc=new Int32Array(NZX),zp=new Int32Array(NZX),zwant=new Int8Array(NZX),zwP=new Float32Array(NZX).fill(-1),zwC=new Float32Array(NZX).fill(-1),zreqP=new Float32Array(NZX),zreqC=new Float32Array(NZX);
 ZB.forEach((q,k)=>{stampN++;scN=0;rast(q.x,q.z,q.a,q.hl,q.hw+STOPD,0,0);for(let n=0;n<scN;n++)if(zOf[SC[n]]<0)zOf[SC[n]]=k});
 const inZebra=(q,x,z,r)=>{const c=Math.cos(q.a),s=Math.sin(q.a),px=x-q.x,pz=z-q.z,u=px*c+pz*s,v=-px*s+pz*c;return Math.abs(u)<q.hl+r&&Math.abs(v)<q.hw+r};
 // ---------- 차로 그래프(일방통행 선 + 교차로) ----------
 const LN=S.oneway.map(([a,b],k)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{k,a,d:[(b[0]-a[0])/L,(b[1]-a[1])/L],L,lo:0,hi:L,ang:Math.atan2(b[1]-a[1],b[0]-a[0]),nodes:[]}});
 const NODES=[];for(const s of LN)for(const t of LN){if(s.k>=t.k)continue;const den=s.d[0]*t.d[1]-s.d[1]*t.d[0];if(Math.abs(den)<.5)continue;const dx=t.a[0]-s.a[0],dz=t.a[1]-s.a[1],u=(dx*t.d[1]-dz*t.d[0])/den,v=(dx*s.d[1]-dz*s.d[0])/den;
  if(u>-10.5&&u<s.L+10.5&&v>-10.5&&v<t.L+10.5){const N={x:s.a[0]+s.d[0]*u,z:s.a[1]+s.d[1]*u,on:[[s.k,u],[t.k,v]]};NODES.push(N);s.lo=Math.min(s.lo,u);s.hi=Math.max(s.hi,u);t.lo=Math.min(t.lo,v);t.hi=Math.max(t.hi,v);s.nodes.push([u,N]);t.nodes.push([v,N])}}
 const lanePose=(k,u,o)=>{const s=LN[k];o[0]=s.a[0]+s.d[0]*u;o[1]=s.a[1]+s.d[1]*u;o[2]=s.ang;return o};
 // 회전(교차로): 들어오는 선 k1 → 나가는 선 k2, 반지름 R(벽 닿으면 줄임)
 const TURN=[];const Q=new Float64Array(4);
 function arcOK(x,z,a,R,dh,e,m){const n=Math.max(4,Math.ceil(Math.abs(dh)*R/.2));for(let k=0;k<=n;k++){const t=dh*k/n;const cx=x-Math.sin(a)*R*Math.sign(dh),cz=z+Math.cos(a)*R*Math.sign(dh);/* 원 가운데 */
   const ang=a+t;const px=cx+Math.sin(ang)*R*Math.sign(dh),pz=cz-Math.cos(ang)*R*Math.sign(dh);if(hitWall(px,pz,ang,e,m))return false}return true}
 for(const N of NODES){const [[k1,u1],[k2,u2]]=N.on;for(const [ka,ua,kb,ub] of [[k1,u1,k2,u2],[k2,u2,k1,u1]]){const A=LN[ka],B=LN[kb];const dh=wrap(B.ang-A.ang);
   for(const R of [8,7,6,5.5,5,4.5]){if(ua-R<A.lo-1e-6||ub+R>B.hi+1e-6)continue;lanePose(ka,ua-R,Q);if(!arcOK(Q[0],Q[1],Q[2],R,dh,ENV,.15))continue;TURN.push({k1:ka,u1:ua-R,k2:kb,u2:ub+R,R,dh,len:R*Math.abs(dh),N});break}}}
 // ---------- 램프 ↔ 차로 이음(Dubins, 벽 안 닿는 짧은 것) ----------
 const DB=new Float64Array(24),DP=new Float64Array(3);
 function dubOK(x,z,a,w,t,p,q,R,e,m){return dubOK1(x,z,a,w,t,p,q,R,e,m,1.0)&&dubOK1(x,z,a,w,t,p,q,R,e,m,.25)}/* 1 m 걸음으로 먼저 거름(대부분 여기서 떨어짐) → 0.25 m로 확인 */
 function dubOK1(x,z,a,w,t,p,q,R,e,m,STP){const W=DW[w],sg=[t,p,q];for(let k=0;k<3;k++){const c=W[k],len=sg[k]*R,n=Math.max(1,Math.ceil(len/STP));for(let j=1;j<=n;j++){const v=sg[k]/n;if(c===0){x+=v*R*Math.cos(a);z+=v*R*Math.sin(a)}else if(c===1){x+=R*(Math.sin(a+v)-Math.sin(a));z+=R*(-Math.cos(a+v)+Math.cos(a));a+=v}else{x+=R*(-Math.sin(a-v)+Math.sin(a));z+=R*(Math.cos(a-v)-Math.cos(a));a-=v}
   if(yAt(x,z)<UPPER&&hitWall(x,z,a,e,m))return false}}return true}
 // 이음 찾기(S0 초기화 <150 ms): 예전엔 (램프 점 × 차로 점 × 반지름) 후보 수만 개를 다 Dubins로 풀고 객체로 정렬 → 0.5 s.
 //  지금 = 같은 답을 '아래 한계(곧은 거리 + 램프 몫 + 반지름 몫) 순'으로 풀어 가며, 푼 것 중 가장 싼 값 ≤ 다음 아래 한계일 때만 벽 검사(가장 싼 것부터) — 같은 첫 합격 후보, 계산은 앞쪽 조금만.
 //  층 자료(S)마다 답을 기억(S._carConn) — 같은 층 차 엔진을 다시 만들면 바로.
 function connect(R0,isArr){const key=R0.id+(isArr?'|in':'|out');const CCh=S._carConn||(S._carConn={});if(key in CCh)return CCh[key];
  const end=isArr?rampAt(R0,R0.L,RAMPQ).slice(0,2):rampAt(R0,0,RAMPQ).slice(0,2);
  const rs=[];for(let s=isArr?Math.max(0,R0.L-40):0;isArr?s<=R0.L+1e-6:s<=Math.min(R0.L,30);s+=1){const r=rampAt(R0,s,new Float64Array(4));if(r[3]<=1.2)rs.push(r,s)}/* 바닥 가까이에서만 갈라짐 */
  const lp=[];for(const L of LN)for(let u=Math.ceil(L.lo);u<=L.hi;u+=1){lanePose(L.k,u,Q);if(Math.hypot(Q[0]-end[0],Q[1]-end[1])<48)lp.push([L.k,u,Q[0],Q[1],Q[2]])}
  const RR=[7,6,5.5,5,4.5],NT=(rs.length/2)*lp.length*RR.length,LB=new Float64Array(NT),OR=new Uint32Array(NT);let nt=0;
  for(let a=0;a<rs.length;a+=2){const r=rs[a],sv=rs[a+1];for(let b=0;b<lp.length;b++){const d=Math.hypot(lp[b][2]-r[0],lp[b][3]-r[1]),dh=Math.abs(wrap(lp[b][4]-r[2]));for(let c=0;c<RR.length;c++){LB[nt]=Math.max(d,RR[c]*dh)/* 곡률 제한 길 ≥ 곧은 거리, ≥ R × 방향 바뀜 */+(isArr?(R0.L-sv):sv)*.3+(7-RR[c])*2.5;OR[nt]=((a/2)*lp.length+b)*RR.length+c;nt++}}}
  const KY=new Float64Array(nt);for(let k=0;k<nt;k++)KY[k]=Math.round(LB[k]*100)*262144+k;KY.sort();const ix=new Uint32Array(nt);for(let k=0;k<nt;k++)ix[k]=KY[k]%262144;/* 숫자 배열 정렬(빠름) — 0.01 m 단위 */
  const pool=[];let tried=0,res=null;/* 가장 싼 것이 위인 힙 */const hpush=c=>{pool.push(c);let k=pool.length-1;while(k>0){const p=(k-1)>>1;if(pool[p].cost<=pool[k].cost)break;const t=pool[p];pool[p]=pool[k];pool[k]=t;k=p}};
  const take=()=>{const top=pool[0],last=pool.pop();if(pool.length){pool[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<pool.length&&pool[l].cost<pool[m].cost)m=l;if(r<pool.length&&pool[r].cost<pool[m].cost)m=r;if(m===k)break;const t=pool[m];pool[m]=pool[k];pool[k]=t;k=m}}return top};
  const test=c=>{tried++;return isArr?dubOK(c.r0[0],c.r0[1],c.r0[2],c.w,c.t,c.p,c.q,c.R,ENV,.15):dubOK(c.x,c.z,c.a,c.w,c.t,c.p,c.q,c.R,ENV,.15)};
  for(let q=0;q<=nt&&!res&&tried<4000;q++){const nextLB=q<nt?LB[ix[q]]:1e18;
   while(pool.length&&tried<4000){if(pool[0].cost>nextLB)break;const c=take();if(test(c)){res=c;break}}
   if(res||q===nt)break;const id=OR[ix[q]],c0=id%RR.length,ab=(id-c0)/RR.length,b=ab%lp.length,a=(ab-b)/lp.length;const r=rs[2*a],sv=rs[2*a+1],R=RR[c0],[k,u,x,z,an]=lp[b];
   const n=isArr?dubins(r[0],r[1],r[2],x,z,an,R,DB):dubins(x,z,an,r[0],r[1],r[2],R,DB);
   for(let j=0;j<n;j++){const len=(DB[j*4+1]+DB[j*4+2]+DB[j*4+3])*R;hpush({s:sv,k,u,R,w:DB[j*4],t:DB[j*4+1],p:DB[j*4+2],q:DB[j*4+3],r0:r,x,z,a:an,cost:len+(isArr?(R0.L-sv):sv)*.3+(7-R)*2.5})}}
  CCh[key]=res;return res}
 const ARR=RP.filter(r=>r.arr).map(r=>({R:r,c:connect(r,true)})).filter(o=>o.c),DEP=RP.filter(r=>r.dep).map(r=>({R:r,c:connect(r,false)})).filter(o=>o.c);
 // ---------- 칸 → 앞 차로(칸 앞 방향 f와 직각인 선, 칸 앞에서 0.5~7 m) ----------
 const ST=S.stalls.map(q=>{const fr=[q.c[0]+q.f[0]*q.depth/2,q.c[1]+q.f[1]*q.depth/2];let best=null;
  for(const L of LN){if(Math.abs(L.d[0]*q.f[0]+L.d[1]*q.f[1])>.1)continue;const av=(L.a[0]-fr[0])*q.f[0]+(L.a[1]-fr[1])*q.f[1];if(av<.5||av>7)continue;const uA=(q.c[0]-L.a[0])*L.d[0]+(q.c[1]-L.a[1])*L.d[1];if(uA<L.lo-1||uA>L.hi+1)continue;if(!best||av<best.av)best={k:L.k,uA,av}}
  return{q,i:q.i,c:q.c,f:q.f,fa:Math.atan2(q.f[1],q.f[0]),dep:q.depth,wid:q.wid,kc:q.t==='경차',lane:best,man:-1/* −1 아직 · 0 못 씀 · 1 후진 · 2 앞으로 */,R:0,res:-1,occ:-1}});
 // ---------- 길 버퍼(차마다) ----------
 const BX=new Float64Array(NC*NMAX),BZ=new Float64Array(NC*NMAX),BA=new Float64Array(NC*NMAX),BY=new Float32Array(NC*NMAX),BS=new Float64Array(NC*NMAX),BV=new Float32Array(NC*NMAX),BK=new Float32Array(NC*NMAX),BD=new Int8Array(NC*NMAX),BF=new Uint8Array(NC*NMAX);
 const BN=new Int32Array(NC);/* 점 수 */const F_NOH=1,F_HOLD=2,F_MAN=4,F_CUSP=8,F_RAMP=16;
 const PB=new Float64Array(4);/* 지금 x,z,a,y(램프 위 점만 — 아니면 NaN) */let PBc=0,PBf=0;
 function pStart(c,x,z,a,flag,y){PBc=c;BN[c]=0;PV[c]++;PB[0]=x;PB[1]=z;PB[2]=a;PB[3]=y==null?NaN:y;PBf=flag||0;push(1,0);PB[3]=NaN}
 function push(dir,k){const c=PBc,n=BN[c];if(n>=NMAX)return false;const o=c*NMAX+n;BX[o]=PB[0];BZ[o]=PB[1];BA[o]=PB[2];BD[o]=dir;BK[o]=k;BF[o]=PBf;BY[o]=PB[3];BS[o]=n?BS[o-1]+Math.hypot(PB[0]-BX[o-1],PB[1]-BZ[o-1]):0;BN[c]=n+1;return true}
 function pLine(len,dir){if(len<=1e-6)return;const m=Math.max(1,Math.ceil(len/DS)),st=len/m;for(let j=0;j<m;j++){PB[0]+=dir*Math.cos(PB[2])*st;PB[1]+=dir*Math.sin(PB[2])*st;push(dir,0)}}
 function pArc(R,dh,dir){const L=R*Math.abs(dh);if(L<=1e-6)return;const m=Math.max(2,Math.ceil(L/DS)),dl=dh/m,ch=2*R*Math.sin(Math.abs(dl)/2),k=dh/L*dir;/* k = 조향 곡률(앞으로 갈 때 기준) */for(let j=0;j<m;j++){const am=PB[2]+dl/2;PB[0]+=dir*Math.cos(am)*ch;PB[1]+=dir*Math.sin(am)*ch;PB[2]+=dl;push(dir,k)}}
 function pDub(w,t,p,q,R){const W=DW[w];for(let k=0;k<3;k++){const c=W[k],v=k===0?t:k===1?p:q;if(c===0)pLine(v*R,1);else pArc(R,c*v,1)}}
 function pRamp(R0,s0,s1){const m=Math.max(1,Math.ceil((s1-s0)/DS));const f0=PBf;PBf|=F_RAMP;for(let j=1;j<=m;j++){rampAt(R0,s0+(s1-s0)*j/m,RAMPQ);PB[0]=RAMPQ[0];PB[1]=RAMPQ[1];PB[2]=RAMPQ[2];PB[3]=Math.max(0,RAMPQ[3]);push(1,0)}PB[3]=NaN;PBf=f0}
 function pLane(k,u0,u1){if(u1-u0<1e-6)return;pLine(u1-u0,1)}
 // 차로 길 찾기: (k0,u0) → (k1,u1) — 회전들 위 다익스트라(회전 몇십 개)
 const NT=TURN.length,TD=new Float64Array(NT),TP=new Int32Array(NT),TV=new Uint8Array(NT),ROUTE=new Int32Array(64);let routeN=0;
 function route(k0,u0,k1,u1){routeN=0;if(k0===k1&&u1>=u0-1e-6)return 0;/* 그대로 앞으로 */TD.fill(1e18);TP.fill(-1);TV.fill(0);
  for(let t=0;t<NT;t++){const T=TURN[t];if(T.k1===k0&&T.u1>=u0-1e-6)TD[t]=T.u1-u0+T.len}
  let best=-1,bc=1e18;for(;;){let t=-1,m=1e18;for(let j=0;j<NT;j++)if(!TV[j]&&TD[j]<m){m=TD[j];t=j}if(t<0||m>=bc)break;TV[t]=1;const T=TURN[t];
   if(T.k2===k1&&u1>=T.u2-1e-6&&m+u1-T.u2<bc){bc=m+u1-T.u2;best=t}
   for(let j=0;j<NT;j++){const U=TURN[j];if(U.k1!==T.k2||U.u1<T.u2-1e-6||TV[j])continue;const c=m+U.u1-T.u2+U.len;if(c<TD[j]){TD[j]=c;TP[j]=t}}}
  if(best<0)return -1;let t=best;const tmp=[];while(t>=0){tmp.push(t);t=TP[t]}for(let j=tmp.length-1;j>=0;j--)ROUTE[routeN++]=tmp[j];return bc}
 function pRoute(k0,u0,k1,u1){if(route(k0,u0,k1,u1)<0)return false;let k=k0,u=u0;for(let j=0;j<routeN;j++){const T=TURN[ROUTE[j]];pLane(k,u,T.u1);pArc(T.R,T.dh,1);k=T.k2;u=T.u2}pLane(k,u,u1);return true}
 // ---------- 칸 드나들기(칸마다 처음 고를 때 1번 정해 기억) ----------
 // 뒤축 길은 차 종류와 상관없이 같음: 세운 자리 뒤축 = 칸 가운데 − 앞×(승합 wb) → 차마다 가운데가 조금씩 다르지만 모두 칸 안(경차 칸은 경차 wb).
 // 후진 주차(1): '칸에서 앞으로 빠져나오는 길'(세운 자리 → 곧게 ℓ → Dubins → 차로 (k,u))을 하나 찾음. 들어갈 땐 차로를 따라 (k,u)까지 가서 멈춘 뒤 그 길을 거꾸로 후진, 나갈 땐 그대로 앞으로.
 // 앞으로 주차(2, 후진 길이 없을 때): 차로 (k,u) → Dubins → 칸 앞 ℓ → 곧게 들어감. 나갈 땐 그 길을 거꾸로 후진해 차로로.
 // 검사: 0.2 m마다 겉 상자(+0.1)가 벽(차 격자 0)·옆 칸에 세운 큰 차(전부 차 있다고 침)에 안 닿음.
 const NB=ST.map(()=>null);
 function nbOf(k){if(NB[k])return NB[k];const a=ST[k],o=[];for(let j=0;j<ST.length;j++){if(j===k)continue;const b=ST[j];if(Math.hypot(b.c[0]-a.c[0],b.c[1]-a.c[1])<13)o.push(j)}NB[k]=o;return o}
 const DBG={on:false,why:''};
 function sweepOK(c,i0,e,k){const nb=DBG.noNb?[]:nbOf(k);for(let i=i0;i<BN[c];i+=2){const o=c*NMAX+i,x=BX[o],z=BZ[o],a=BA[o];if(!DBG.noWall&&hitWall(x,z,a,e,.1)){if(DBG.on)DBG.why='wall@'+(BN[c]-i)+' '+x.toFixed(2)+','+z.toFixed(2);return false}
   const cx=x+Math.cos(a)*(e.f-e.b)/2,cz=z+Math.sin(a)*(e.f-e.b)/2;
   for(const j of nb){const b=ST[j];stSh(b);const m=b.shM;if(obb(cx,cz,a,(e.f+e.b)/2+.1,e.hw+.1,b.c[0]+b.f[0]*m/2,b.c[1]+b.f[1]*m/2,b.fa,(b.kc?KD[2].L:PMAX.L)/2+m/2,(b.kc?KD[2].W:PMAX.W)/2)){if(DBG.on)DBG.why='nb@'+(BN[c]-i)+' '+b.c.join(',');return false}}}return true}
 const stWb=st=>st.kc?KD[2].wb:KD[3].wb;
 // 세운 자리 앞으로 밀기(S1.6 ②): 칸 뒤쪽에 벽·구조물(차 격자 0, 예: 칸 뒤 0.5 m 턱)이 들어와 큰 차(+0.1 m)가 닿는 칸 — 칸 앞쪽으로 0.1 m씩 최대 0.7 m 당겨 세움(차 앞이 칸 선 밖 차로 쪽으로 조금 나옴).
 //  옆 칸 드나들기 검사도 이 당긴 몸(칸 상자를 앞으로 늘림)으로 함. 예전 = 칸 265개 중 58.5%만 드나듦(대부분 이 턱 때문)
 function stSh(st){if(st.shB!==undefined)return;const wb=stWb(st),e=st.kc?ENVC:ENV;const f=sg=>{for(let sh=0;sh<=.7+1e-9;sh+=.1){const px=st.c[0]+st.f[0]*(sg*wb+sh),pz=st.c[1]+st.f[1]*(sg*wb+sh);if(!hitWall(px,pz,sg<0?st.fa:st.fa+Math.PI,e,.1))return Math.round(sh*10)/10}return 0};st.shB=f(-1);st.shF=f(1);st.shM=Math.max(st.shB,st.shF)}
 // 칸 앞뒤 길(앞으로 가는 쪽)을 슬롯 c에 그림
 function stallFwd(c,st){const wb=stWb(st),sh=st.sh||0;if(st.man===1){const px=st.c[0]-st.f[0]*(wb-sh),pz=st.c[1]-st.f[1]*(wb-sh);pStart(c,px,pz,st.fa,F_MAN|F_NOH);pLine(st.ell,1);pDub(st.w,st.t,st.p,st.q,st.R)}
  else{lanePose(st.lane.k,st.u,Q);pStart(c,Q[0],Q[1],Q[2],F_MAN|F_NOH);pDub(st.w,st.t,st.p,st.q,st.R);pLine(st.ell,1)}}
 // 칸 드나들기 답은 층 자료(S)에 기억(S._carStall) — 같은 층 엔진을 다시 만들어도(시드마다·층 다시 볼 때) 다시 안 셈
 const SCa=S._carStall||(S._carStall=[]);
 function validate(k){const st=ST[k];if(st.man>=0)return st.man;const cc=SCa[k];if(cc){st.man=cc[0];st.ell=cc[1];st.u=cc[2];st.R=cc[3];st.sh=cc[8]||0;st.w=cc[4];st.t=cc[5];st.p=cc[6];st.q=cc[7];return st.man}const r=validate0(k);SCa[k]=[st.man,st.ell,st.u,st.R,st.w,st.t,st.p,st.q,st.sh||0];return r}
const ELLS=G.__ELLS||[0,.5,1,1.5,2,3],US=G.__US||1,TRYMAX=G.__TRY||3000;
 function validate0(k){const st=ST[k];st.man=0;if(!st.lane)return 0;const L=LN[st.lane.k],e=st.kc?ENVC:ENV,wb=stWb(st),scr=cap,uA=st.lane.uA;
  // 세운 차가 칸 안에 다 들어가나(종류마다)
  const cand=[];
  stSh(st);const shB=st.shB,shF=st.shF;
  {const px=st.c[0]-st.f[0]*(wb-shB),pz=st.c[1]-st.f[1]*(wb-shB);for(const ell of ELLS)for(let u=Math.ceil(uA-3);u<=uA+22;u+=US){if(u<L.lo||u>L.hi)continue;lanePose(st.lane.k,u,Q);const x0=px+st.f[0]*ell,z0=pz+st.f[1]*ell;
    for(const R of [5.5,5,4.6,4.3,4.0]){const n=dubins(x0,z0,st.fa,Q[0],Q[1],Q[2],R,DB);for(let j=0;j<n;j++){const len=(DB[j*4+1]+DB[j*4+2]+DB[j*4+3])*R;if(len>40)continue;cand.push([len+ell*.3+(5.5-R)*.6,1,ell,u,R,DB[j*4],DB[j*4+1],DB[j*4+2],DB[j*4+3]])}}}}
  {const px=st.c[0]+st.f[0]*(wb+shF),pz=st.c[1]+st.f[1]*(wb+shF),fa=st.fa+Math.PI;for(const ell of ELLS)for(let u=Math.ceil(uA-22);u<=uA+3;u+=US){if(u<L.lo||u>L.hi)continue;lanePose(st.lane.k,u,Q);const x1=px+st.f[0]*ell,z1=pz+st.f[1]*ell;
    for(const R of [5.5,5,4.6,4.3,4.0]){const n=dubins(Q[0],Q[1],Q[2],x1,z1,fa,R,DB);for(let j=0;j<n;j++){const len=(DB[j*4+1]+DB[j*4+2]+DB[j*4+3])*R;if(len>40)continue;cand.push([len+ell*.3+(5.5-R)*.6+8,2,ell,u,R,DB[j*4],DB[j*4+1],DB[j*4+2],DB[j*4+3]])}}}}
  cand.sort((a,b)=>a[0]-b[0]);let tries=0;for(const cd of cand){if(!laneOK(st.lane.k,cd[3]))continue;/* 이 차로 자리(u)로 들어올 길·나갈 길이 다 있어야(S1.6 ② — 차로 끝 모퉁이 지나서 합류하면 나갈 회전이 없어 칸에 갇히던 26칸) */if(++tries>TRYMAX)break;st.man=cd[1];st.sh=cd[1]===1?shB:shF;st.ell=cd[2];st.u=cd[3];st.R=cd[4];st.w=cd[5];st.t=cd[6];st.p=cd[7];st.q=cd[8];stallFwd(scr,st);if(BN[scr]>=NMAX-1){st.man=0;continue}
   if(wrongWay(scr)){st.man=0;continue}if(sweepOK(scr,0,e,k))return st.man;st.man=0}return 0}
 // 칸 드나들기 길이 앞으로 가며 일방통행 차로 띠(가운데 ±1.6 m)를 거꾸로 0.8 m 넘게 달리나(S1.6 ② — 차로 끝 칸에서 한 바퀴 돌아 합류하던 길 빼기)
 function wrongWay(c){const o=c*NMAX;let run=0;for(let p=1;p<BN[c];p++){const a=BA[o+p];let w=false;if(BD[o+p]>0)for(const wbq of [0,1.18,1.6]){const x=BX[o+p]+Math.cos(a)*wbq,z=BZ[o+p]+Math.sin(a)*wbq;/* 뒤축·차 가운데(차종별) 다 봄 */const hx=Math.cos(a),hz=Math.sin(a);for(const L of LN){const vx=x-L.a[0],vz=z-L.a[1],u=vx*L.d[0]+vz*L.d[1],ww=Math.abs(-vx*L.d[1]+vz*L.d[0]);if(u<0||u>L.L||ww>1.6)continue;if(hx*L.d[0]+hz*L.d[1]<-.7){w=true;break}}if(w)break}run=w?run+(BS[o+p]-BS[o+p-1]):0;if(run>.8)return true}return false}
 const LOK=new Map();function laneOK(k,u){const key=k*100000+Math.round(u*10);let v=LOK.get(key);if(v!==undefined)return v;v=false;
  if(ARR.length&&DEP.length){let inn=false;for(const A of ARR)if(route(A.c.k,A.c.u,k,u)>=0){inn=true;break}if(inn)for(const D of DEP)if(route(k,u,D.c.k,D.c.u)>=0){v=true;break}}LOK.set(key,v);return v}
 // 슬롯 src 길을 지금 펜(PBc) 뒤에 붙임: rev면 거꾸로(후진)
 function appendPath(src,rev,flag){const o=src*NMAX,n=BN[src];const f0=PBf;PBf=f0|flag;if(!rev){for(let p=1;p<n;p++){PB[0]=BX[o+p];PB[1]=BZ[o+p];PB[2]=BA[o+p];PB[3]=BY[o+p];push(BD[o+p],BK[o+p])}}
  else{for(let p=n-2;p>=0;p--){PB[0]=BX[o+p];PB[1]=BZ[o+p];PB[2]=BA[o+p];PB[3]=BY[o+p];push(-BD[o+p+1],BK[o+p+1])}}PB[3]=NaN;PBf=f0}

 // ---------- 차 상태 ----------
 const PH={NONE:0,IN:1,PARK:2,OUT:3};const WP={NONE:0,GO:1,DOOR:2,SHOP:3,BACK:4,HOME:5};
 const C={ph:new Uint8Array(cap),ty:new Uint8Array(cap),st:new Int16Array(cap).fill(-1),s:new Float64Array(cap),v:new Float64Array(cap),ix:new Int32Array(cap),tg:new Int32Array(cap)/* 잡은 칸 끝(대기점 점 번호) */,cu:new Int32Array(cap)/* 다음 꺾임(멈춤) 점 */,
  wait:new Float32Array(cap),cuspT:new Float32Array(cap),hasPrio:new Uint8Array(cap),inStall:new Uint8Array(cap),stallT:new Float32Array(cap),style:new Uint8Array(cap),exitR:new Int8Array(cap),
  x:new Float64Array(cap),z:new Float64Array(cap),a:new Float64Array(cap),y:new Float64Array(cap),k:new Float64Array(cap),moved:new Float64Array(cap),uid:new Int32Array(cap),col:new Uint8Array(cap),t0:new Float64Array(cap),cycle:new Uint8Array(cap),
  wph:new Uint8Array(cap),wx:new Float64Array(cap),wz:new Float64Array(cap),wyaw:new Float32Array(cap),wv:new Float32Array(cap),wwalk:new Float32Array(cap),wt:new Float64Array(cap),wlo:new Float32Array(cap),wn:new Int16Array(cap),wdoor:new Int8Array(cap),wwait:new Float32Array(cap),shopT:new Float64Array(cap),wseg:new Int16Array(cap),wdgT:new Float32Array(cap),wdgS:new Int8Array(cap).fill(1),wret:new Float32Array(cap),wstk:new Float32Array(cap),rpT:new Float64Array(cap).fill(-1e9),wrpT:new Float64Array(cap).fill(-1e9),wax:new Float64Array(cap),waz:new Float64Array(cap),pnT:new Float32Array(cap),bk:new Float64Array(cap),bkT:new Float32Array(cap),bkg:new Uint8Array(cap),dw:new Int32Array(cap).fill(-1)};
 const WPX=new Float32Array(cap*WPM),WPZ=new Float32Array(cap*WPM);/* 사람 걷는 길(꺾인 선) */
 const OL=new Int32Array(cap*6000),OLs=new Float64Array(cap*6000),ON_=new Int32Array(cap);/* 차마다 잡은 칸 목록 + 그 칸을 마지막으로 쓰는 길 거리 */
 const PL=new Int32Array(cap*3000),PN=new Int32Array(cap);/* 양보 토큰 칸 */
 const K=new Float64Array(4);let uidN=0,spawnOn=true,nextSpawn=0;
 const stat={spawned:0,parked:0,exited:0,maxCars:0,cycles:0,prio:0,noStall:0,spawnWait:0,shopDone:0,walkBlock:0,outFail:0,replan:0,cycleYield:0,cycleReplan:0,backOff:0,detour:0,walkReplan:0,walkOrbit:0,reboard:0,walkGiveUp:0,walkYieldDoor:0,walkRetreat:0,noWalk:0};
 const LOT=AI&&AI.LOT;const doorsRef={d:null};
 // ---------- 칸 잡기·돌려주기 ----------
 function release(i,force){const o=i*6000;let n=ON_[i];const lim=C.s[i]-.3;for(let j=0;j<n;){const cel=OL[o+j];if(force||OLs[o+j]<lim){if(own[cel]===i){own[cel]=-1;oIx[cel]=-1;if(cel<ON&&zOf[cel]>=0)zc[zOf[cel]]--}n--;OL[o+j]=OL[o+n];OLs[o+j]=OLs[o+n];if(j<n)oIx[OL[o+j]]=j}else j++}ON_[i]=n}
 function addCell(i,cel,sv){const o=i*6000;if(own[cel]===i){const j=oIx[cel];if(OLs[o+j]<sv)OLs[o+j]=sv;return}if(ON_[i]>=6000)return;own[cel]=i;oIx[cel]=ON_[i];OL[o+ON_[i]]=cel;OLs[o+ON_[i]]=sv;ON_[i]++;if(cel<ON&&zOf[cel]>=0)zc[zOf[cel]]++}
 // 점 i0..i1 길의 차체(여유 MARG) 칸을 모음 — 칸마다 마지막으로 쓰는 거리는 SCs
 const SCs=new Float64Array(40000);
 // 모은 칸 기억(튀는 틱 잡기, v9 전 준비): 기다리는 차는 틱마다 같은 덩이(수십 m)를 다시 칸으로 바꿔 왔음(30분에 6.8 s, 한 틱 최대 150 ms). 길이 안 바뀌면(PV 판·끝점·점 수·차종 같으면) 지난 결과를 그대로 씀 — 결과는 똑같음
 const PV=new Uint32Array(NC),CKa=new Int32Array(NC).fill(-1),CKb=new Int32Array(NC),CKv=new Uint32Array(NC),CKt=new Int8Array(NC),CKn=new Int32Array(NC),CKf=new Float64Array(NC*4),CKc=new Array(NC),CKs=new Array(NC);
 function collect(i,i0,i1,slot){/* 뒤에서부터 0.25 m마다 — 칸이 처음 찍힐 때의 거리 = 그 칸을 마지막으로 쓰는 거리 (slot = 다른 길 버퍼, 기본 = 내 길) */const d=KD[C.ty[i]];stampN++;scN=0;const q=slot===undefined?i:slot,o=q*NMAX;
  if(CKa[q]===i0&&CKb[q]===i1&&CKv[q]===PV[q]&&CKt[q]===C.ty[i]&&CKn[q]===BN[q]&&CKf[4*q]===BX[o+i0]&&CKf[4*q+1]===BZ[o+i0]&&CKf[4*q+2]===BX[o+i1]&&CKf[4*q+3]===BZ[o+i1]){const cc=CKc[q],cs=CKs[q],m=cc.length;for(let n=0;n<m;n++){const k=cc[n];STAMP[k]=stampN;SC[n]=k;SCs[n]=cs[n]}scN=m;return}
  let lastS=1e18;
  for(let p=i1;p>=i0;p--){const sp=BS[o+p];if(p!==i0&&p!==i1&&lastS-sp<.25)continue;lastS=sp;const n0=scN;rastPoseY(BX[o+p],BZ[o+p],BA[o+p],d,MARG,BY[o+p]);for(let n=n0;n<scN;n++)SCs[n]=sp}
  if(i1-i0>8){CKa[q]=i0;CKb[q]=i1;CKv[q]=PV[q];CKt[q]=C.ty[i];CKn[q]=BN[q];CKf[4*q]=BX[o+i0];CKf[4*q+1]=BZ[o+i0];CKf[4*q+2]=BX[o+i1];CKf[4*q+3]=BZ[o+i1];CKc[q]=SC.slice(0,scN);CKs[q]=SCs.slice(0,scN)}else CKa[q]=-1}

 // 잡기 시도: 칸 모두 비었거나 내 것 + 사람 없음 + 건널목 비움 + 양보 토큰(남의 것) 없음 → 한꺼번에 잡음
 const why=new Int32Array(4);const LW=new Int8Array(cap),LWO=new Int16Array(cap);/* 진단: 마지막 잡기 실패 까닭(1 남의 칸 · 2 사람 · 3 양보 토큰 · 4 건널목)·상대 */
 function tryAcq(i,i0,i1){collect(i,i0,i1);let vac=-1;/* 내가 서 있는 칸 중 남의 토큰 칸 */for(let n=0;n<scN;n++){const c=SC[n];const pp=prio[c];if(pp>=0&&pp!==i&&own[c]===i){vac=pp;break}}
  let bad=0;SOFT.fill(0);for(let n=0;n<scN;n++){const c=SC[n],ow=own[c];if(ow>=0&&ow!==i){if(C.ph[ow]===PH.PARK||OLs[ow*6000+oIx[c]]<0){/* 세운 차 몸 칸(보수적 0.5 m 칸)은 '부드러운' 칸: 실제 차체끼리 닿을 때만 막힘(칸 드나들기는 옆 칸 큰 차 기준으로 이미 검사됨 — 양옆 다 찬 칸도 들어감) */if(!SOFT[ow])SOFT[ow]=softHit(i,i0,i1,ow)?2:1;if(SOFT[ow]===1)continue}why[0]=ow;bad=1;break}if(c<ON&&pedC[c]){bad=2;break}const pp=prio[c];if(pp>=0&&pp!==i&&ow!==i&&pp!==vac){why[0]=pp;bad=3;break}
   if(c<ON&&zOf[c]>=0&&ow!==i){const z=zOf[c];if(zp[z]>0||zwant[z]===1){why[1]=z;bad=4;break}}}
  if(bad){if(bad===4)zreqC[why[1]]=K[0];return bad}
  for(let n=0;n<scN;n++){const ow=own[SC[n]];if(ow>=0&&ow!==i)continue;addCell(i,SC[n],SCs[n])}return 0}
 // 내 길(점 i0..i1)의 실제 차체(+0.1 m)가 세운 차 j 몸에 닿나 — 0.2 m마다(칸 드나들기 검사 sweepOK와 같은 걸음·여유)
 const SOFT=new Uint8Array(cap);
 function softHit(i,i0,i1,j,slot){const d=KD[C.ty[i]],e=KD[C.ty[j]],o=(slot===undefined?i:slot)*NMAX;for(let p=i0;p<=i1;p+=(p+2>i1&&p!==i1)?(i1-p):2){if(BY[o+p]>UPPER)continue;const a=BA[o+p],cx=BX[o+p]+Math.cos(a)*d.wb,cz=BZ[o+p]+Math.sin(a)*d.wb;
   if(Math.hypot(cx-C.x[j],cz-C.z[j])>d.L/2+e.L/2+1)continue;if(obb(cx,cz,a,d.L/2+.1,d.hw+.1,C.x[j],C.z[j],C.a[j],e.L/2,e.hw))return true;if(p===i1)break}return false}
 function nextHold(i,from){const o=i*NMAX,n=BN[i];const s0=BS[o+from];for(let p=from+1;p<n;p++){if((BF[o+p]&F_HOLD)&&BS[o+p]-s0>=CHUNK)return p}return n-1}
 function setPrio(i){if(C.hasPrio[i])return;const o=i*3000;let n=0;for(let k=0;k<scN&&n<3000;k++){const c=SC[k];if(prio[c]<0){prio[c]=i;PL[o+n++]=c}}PN[i]=n;C.hasPrio[i]=1;stat.prio++}
 function clearPrio(i){if(!C.hasPrio[i])return;const o=i*3000;for(let k=0;k<PN[i];k++){const c=PL[o+k];if(prio[c]===i)prio[c]=-1}PN[i]=0;C.hasPrio[i]=0}
 // ---------- 길 마무리: 높이·속도·꺾임·대기점 ----------
 function finish(c){PV[c]++;const o=c*NMAX,n=BN[c];for(let p=0;p<n;p++){if(BY[o+p]!==BY[o+p])BY[o+p]=yAt(BX[o+p],BZ[o+p])}/* NaN = 램프 밖 점만 셈 */
  for(let p=0;p<n;p++){let v=BD[o+p]<0?V_REV:(BF[o+p]&F_MAN)?V_MAN:V_LANE;const k=Math.abs(BK[o+p]);if(k>1e-6)v=Math.min(v,Math.sqrt(ALAT/k));BV[o+p]=v;
   if(p>0&&BD[o+p]!==BD[o+p-1]){BF[o+p-1]|=F_CUSP;}}
  BV[o+n-1]=0;for(let p=0;p<n;p++)if(BF[o+p]&F_CUSP)BV[o+p]=0;for(let p=n-2;p>=0;p--){const dsv=BS[o+p+1]-BS[o+p];BV[o+p]=Math.min(BV[o+p],Math.sqrt(BV[o+p+1]*BV[o+p+1]+2*DEC*dsv))}
  // 대기점: 0.5 m마다, 꺾임·드나들기 아님, 차체(겉 상자+여유)가 겹침 칸·정지선 구역에 안 닿음
  const e=ENV;let last=-1e9;for(let p=0;p<n;p++){BF[o+p]&=~F_HOLD;if(BF[o+p]&F_NOH)continue;if(BS[o+p]-last<.5&&p!==n-1)continue;last=BS[o+p];
   stampN++;scN=0;rastPoseY(BX[o+p],BZ[o+p],BA[o+p],e,MARG,BY[o+p]);let ok=true;for(let q=0;q<scN;q++){const cc=SC[q];if(conf[cc]===-2||(cc<ON&&zOf[cc]>=0)){ok=false;break}}if(ok)BF[o+p]|=F_HOLD}
  BF[o]|=F_HOLD;BF[o+n-1]|=F_HOLD}
 // ---------- 겹침 칸(두 흐름이 지나는 칸) ----------
 {const fl=(id,c)=>{const o=c*NMAX;for(let p=0;p<BN[c];p+=2){const yy=BY[o+p]===BY[o+p]?BY[o+p]:yAt(BX[o+p],BZ[o+p]);stampN++;scN=0;rastPoseY(BX[o+p],BZ[o+p],BA[o+p],ENV,MARG,yy);for(let q=0;q<scN;q++){const cc=SC[q],v=conf[cc];if(v===-1)conf[cc]=id;else if(v!==id)conf[cc]=-2}}};
  let id=0;const scr=cap;for(const L of LN){lanePose(L.k,L.lo,Q);pStart(scr,Q[0],Q[1],Q[2]);pLine(L.hi-L.lo,1);fl(id++,scr)}
  for(const T of TURN){lanePose(T.k1,T.u1,Q);pStart(scr,Q[0],Q[1],Q[2]);pArc(T.R,T.dh,1);fl(id++,scr)}
  for(const A of ARR){const c=A.c;rampAt(A.R,0,RAMPQ);pStart(scr,RAMPQ[0],RAMPQ[1],RAMPQ[2],0,Math.max(0,RAMPQ[3]));pRamp(A.R,0,c.s);pDub(c.w,c.t,c.p,c.q,c.R);fl(id++,scr)}
  for(const D of DEP){const c=D.c;pStart(scr,c.x,c.z,c.a);pDub(c.w,c.t,c.p,c.q,c.R);pRamp(D.R,c.s,D.R.L);fl(id++,scr)}}
 // ---------- 걷는 길(사람): 문 엔진 줄 시작 자리까지 흐름장(0.25 m, 처음 1번) ----------
 const GW=g.W,GH=g.H,GN=GW*GH;const ERO=new Uint8Array(GN);for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){const k=j*GW+i;if(!walkC(g.code[k]))continue;let ok=1;for(let dj=-1;dj<=1&&ok;dj++)for(let di=-1;di<=1;di++)if(!walkC(g.code[k+dj*GW+di])){ok=0;break}ERO[k]=ok}
 // 걷는 길 흐름장(S0 ⑤): 1.0 m 굵은 칸(고운 칸 4×4)으로 — 예전 0.25 m(층 35만 칸 × 문마다)보다 16배 작음. 굵은 칸 대표점 = 그 안에서 가운데에 가장 가까운 '벽에서 떨어진(ERO)' 고운 칸,
 //  이웃 이음 = 두 대표점 사이가 곧게 보임(losOK) — 처음 문을 붙일 때 1번만 셈. 길 = 대표점을 따라 내려간 뒤 줄 당기기(고운 칸으로 보이는 곳까지 곧게).
 const CB=4,CW=Math.ceil(GW/CB),CH=Math.ceil(GH/CB),CN=CW*CH;const CRX=new Float32Array(CN),CRZ=new Float32Array(CN),CRo=new Uint8Array(CN),CE=new Uint8Array(CN);let ceDone=false;
 const NB8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 const losOK=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/.1));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n,i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);if(i<0||j<0||i>=GW||j>=GH||!ERO[j*GW+i])return false;if(dzFar(x,z))return false}return true};
 // 내린 사람 길은 문 앞 사람 구역(문 사람 1차원 길)을 지나가지 않음 — 줄 끝·사라지는 자리 1.3 m 안만 됨(S2 시드 4: 내린 사람이 두 문 길 사이에 끼어 서로 막음)
 function dzFar(x,z){for(let k=NZ0;k<NZ;k++){const q=ZB[k];if(!inZebra(q.wr,x,z,0))continue;let near=false;for(const sp of q.sp)if(Math.hypot(sp[0]-x,sp[1]-z)<1.5){near=true;break}if(!near)return true}return false}
 function coarse(){if(ceDone)return;ceDone=true;for(let cj=0;cj<CH;cj++)for(let ci=0;ci<CW;ci++){const c=cj*CW+ci;let bd=1e9;for(let dj=0;dj<CB;dj++)for(let di=0;di<CB;di++){const i=ci*CB+di,j=cj*CB+dj;if(i>=GW||j>=GH||!ERO[j*GW+i])continue;const d=(di-1.5)**2+(dj-1.5)**2;if(d<bd){bd=d;CRX[c]=g.x0+(i+.5)*g.cs;CRZ[c]=g.z0+(j+.5)*g.cs;CRo[c]=1}}}
  for(let cj=0;cj<CH;cj++)for(let ci=0;ci<CW;ci++){const c=cj*CW+ci;if(!CRo[c])continue;for(let e=0;e<4;e++){const i2=ci+NB8[e][0],j2=cj+NB8[e][1];if(i2<0||j2<0||i2>=CW||j2>=CH)continue;const c2=j2*CW+i2;if(!CRo[c2])continue;if(losOK(CRX[c],CRZ[c],CRX[c2],CRZ[c2])){CE[c]|=1<<e;CE[c2]|=1<<(e+4)}}}}
 const FF=[];const QB=new Int32Array(CN);
 function flowTo(x,z){coarse();const D=new Uint16Array(CN).fill(65535);let gi=-1,bd=1e9;const ci=Math.floor((x-g.x0)/(g.cs*CB)),cj=Math.floor((z-g.z0)/(g.cs*CB));
  for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=CW||j>=CH)continue;const c=j*CW+i;if(!CRo[c])continue;const d=(CRX[c]-x)**2+(CRZ[c]-z)**2;if(d<bd&&losOK(CRX[c],CRZ[c],x,z)){bd=d;gi=c}}if(gi<0)return null;
  let h=0,t=0;QB[t++]=gi;D[gi]=0;while(h<t){const c=QB[h++],i=c%CW,j=(c-i)/CW,dv=D[c]+1,e8=CE[c];for(let e=0;e<8;e++){if(!(e8&(1<<e)))continue;const c2=(j+NB8[e][1])*CW+i+NB8[e][0];if(D[c2]<=dv)continue;D[c2]=dv;QB[t++]=c2}}return{D,gx:x,gz:z}}
 function setDoors(d){doorsRef.d=d;FF.length=0;POFF[0]=d?d.cap:0;if(!d)return;doorZones(d);if(d.deferFlush)d.deferFlush(true);for(let pi=0;pi<d.P.length;pi++){const p=d.P[pi];if(!p.ok){FF.push(null);continue}const sp=d.spot(pi,0,0);const f=flowTo(sp[0],sp[1]);if(f){f.pi=pi;f.sp=sp;f.sk=d.spot(pi,0,1)/* 주차장 쪽으로 나와 사라지는 자리 */}FF.push(f)}}
 // 문 앞 사람 구역(S2): 이중문 주차장 쪽 문 앞 1.4 m ~ 줄 끝 자리 0.7 m 뒤까지(두 문 길 ± 0.6 m) = 건널목처럼 — 사람 있으면 차가 새로 안 들어가고, 차가 쥐고 있으면 사람이 새로 안 들어감.
 //  (줄 끝 자리 0.7 m 뒤까지) 문에서 나온 사람·문 줄 사람이 다니는 1차원 길을 차가 칸 드나들기(후진 주차)로 가로질러 서로 막던 맞물림(S2 시드 1·4·8, 문 W 앞 칸 119)
 let dzDone=false;function doorZones(d){if(dzDone)return;dzDone=true;const SQ=S.pairs;for(let pi=0;pi<d.P.length&&NZ<NZX;pi++){if(!d.P[pi].ok)continue;const q=SQ[pi];if(!q)continue;const ux=-q.inV[0],uz=-q.inV[1],ax=q.ax[0],az=q.ax[1];let dmax=0,l0=1e9,l1=-1e9;
   for(const dd of [0,1]){const sp=d.spot(pi,0,dd),vx=sp[0]-q.p0[0],vz=sp[1]-q.p0[1],du=vx*ux+vz*uz,la=vx*ax+vz*az;dmax=Math.max(dmax,du);l0=Math.min(l0,la);l1=Math.max(l1,la)}
   const a0=1.4,a1=dmax+.7;/* 문 앞 1.4 m부터: 문에서 나온 사람이 문 띠·나가는 길 첫 자리(1.0 m)까지는 구역 밖 — 그 앞에서 기다려도 문이 닫힘 *//* 줄 끝 자리·나와서 사라지는 자리까지 덮음 */const cu=(a0+a1)/2,cl=(l0+l1)/2;const Z={x:q.p0[0]+ux*cu+ax*cl,z:q.p0[1]+uz*cu+az*cl,a:Math.atan2(uz,ux),hl:(a1-a0)/2,hw:(l1-l0)/2+.6,door:pi,sp:[d.spot(pi,0,0),d.spot(pi,0,1)]};{const w0=-.1,w1=dmax+.7,m0=Math.min(l0,-q.hw)-.3,m1=Math.max(l1,q.hw)+.3,wu=(w0+w1)/2,wl=(m0+m1)/2;Z.wr={x:q.p0[0]+ux*wu+ax*wl,z:q.p0[1]+uz*wu+az*wl,a:Z.a,hl:(w1-w0)/2,hw:(m1-m0)/2}}/* 내린 사람이 피할 넓이 = 문 바로 앞(문짝 띠)까지 */const k=NZ;ZB.push(Z);NZ++;
   stampN++;scN=0;rast(Z.x,Z.z,Z.a,Z.hl,Z.hw,0,0);for(let n=0;n<scN;n++)if(zOf[SC[n]]<0)zOf[SC[n]]=k}}
 function doorLoad(pi,self){let n=0;for(let j=0;j<cap;j++)if(j!==self&&C.wdoor[j]===pi&&(C.wph[j]===WP.GO||C.wph[j]===WP.DOOR))n++;const d=doorsRef.d;if(d&&d.P[pi])n+=d.P[pi].qn[0];return n}
 const CP=new Float32Array(4000);
 // 걷는 길 만들기: (x,z) → 흐름장 내려가기 → 줄 시작 자리, 줄 당기기(보이는 곳까지 곧게)
 function walkPath(i,x,z){let bf=null,bd=1e9,bk=-1;const ci=Math.floor((x-g.x0)/(g.cs*CB)),cj=Math.floor((z-g.z0)/(g.cs*CB));
  for(const f of FF){if(!f)continue;const ld=doorLoad(f.pi,i)*8;/* 붐비는 문은 덜 고름(문으로 가는·줄 선 사람 1명 = 8 m 더) — 한 문에 십수 명 몰려 문 앞이 막히던 일(S2 시드 5·18) */for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=ci+di,jj=cj+dj;if(ii<0||jj<0||ii>=CW||jj>=CH)continue;const c=jj*CW+ii;if(f.D[c]<65535&&f.D[c]+ld<bd&&losOK(x,z,CRX[c],CRZ[c])){bd=f.D[c]+ld;bf=f;bk=c}}}
  if(!bf||bk<0)return false;let n=0;CP[n++]=x;CP[n++]=z;let k=bk;CP[n++]=CRX[k];CP[n++]=CRZ[k];let guard=0;while(bf.D[k]>0&&guard++<1900){const i0=k%CW,j0=(k-i0)/CW,e8=CE[k];let nk=k;for(let e=0;e<8;e++){if(!(e8&(1<<e)))continue;const k2=(j0+NB8[e][1])*CW+i0+NB8[e][0];if(bf.D[k2]<bf.D[nk])nk=k2}if(nk===k)break;k=nk;CP[n++]=CRX[k];CP[n++]=CRZ[k];if(n>=3996)break}
  CP[n++]=bf.sp[0];CP[n++]=bf.sp[1];const m=n/2;const o=i*WPM;let w=0;WPX[o]=CP[0];WPZ[o]=CP[1];w=1;let a=0;
  while(a<m-1&&w<WPM-1){let b=m-1;while(b>a+1&&!losOK(CP[2*a],CP[2*a+1],CP[2*b],CP[2*b+1]))b--;WPX[o+w]=CP[2*b];WPZ[o+w]=CP[2*b+1];w++;a=b}
  C.wn[i]=w;C.wdoor[i]=bf.pi;return true}
 // ---------- 사람(차에서 내린 사람) 걷기 ----------
 const PR=.25,SEP=2*PR+.08;
 const PX=new Float64Array(2);
 const PY=new Float64Array(2);
 function personBlocked(x,z,ox,oz,self,selfDoor){/* 다른 사람(내린 사람 + 문 엔진 사람)과 SEP 안으로 더 가까워지면 막힘(멀어지는 건 됨) */const near=(px,pz)=>{const a=px-x,b=pz-z,d1=a*a+b*b;if(d1>=SEP*SEP)return false;const c=px-ox,e=pz-oz;return d1<c*c+e*e+1e-9};
  for(let j=0;j<cap;j++){if(j===self||(C.wph[j]!==WP.GO&&C.wph[j]!==WP.BACK&&C.wph[j]!==WP.DOOR))continue;if(near(C.wx[j],C.wz[j]))return true}
  const d=doorsRef.d;if(d){const A=d.A;for(let j=0;j<d.cap;j++){if(!A.alive[j]||j===selfDoor)continue;d.pos(j,PY);if(near(PY[0],PY[1]))return true}}return false}
 function carCellsAt(x,z,r,exceptCar,movingOnly){const i0=Math.max(0,Math.floor((x-r-g.x0)/CS)),i1=Math.min(OW-1,Math.floor((x+r-g.x0)/CS)),j0=Math.max(0,Math.floor((z-r-g.z0)/CS)),j1=Math.min(OH-1,Math.floor((z+r-g.z0)/CS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*OW+i,ow=own[c];if(ow<0||ow===exceptCar)continue;if(movingOnly&&C.v[ow]<.05&&C.cuspT[ow]<=0&&!bodyHitAny(x,z,PR+.4,-1))continue;/* 서 있는 차가 잡아 둔 앞길은 걸어서 지나가도 됨(차 몸 0.4 m 밖) — 차가 사람을 기다리고 사람이 차 칸을 기다리는 교착 막기. 차가 움직일 땐 비상정지가 지킴 */const cx=Math.max(g.x0+i*CS,Math.min(g.x0+(i+1)*CS,x)),cz=Math.max(g.z0+j*CS,Math.min(g.z0+(j+1)*CS,z));if((cx-x)**2+(cz-z)**2<r*r)return true}return false}
 // 건널목: 새로 올라서는 사람은 차가 정지선 안 칸을 하나도 안 잡았을 때만(차 우선 깃발이면 못 감)
 function zebraBlock(x,z,ox,oz,wt,noPrio){for(let k=0;k<NZ;k++){const q=ZB[k];if(!inZebra(q,x,z,PR))continue;if(inZebra(q,ox,oz,PR))continue;if((zc[k]>0&&zoneHeld(k))||(!noPrio&&zwant[k]===2&&!(zwC[k]>=0&&zwC[k]<cap&&C.bkT[zwC[k]]>0))){zreqP[k]=K[0];if(zwP[k]<0)zwP[k]=K[0];return true}}return false}
 // 비켜 주는 차(S1.6): 사람 때문에 물러나 서 있는 중(bkT) 또는 건널목 때문에 못 잡고 서 있음 — 몸 칸만 쥐고 앞길은 안 쥠 → 사람이 건널목에 올라서도 됨(몸 곁은 bodyCloser가 지킴)
 const yielding=j=>j>=0&&j<cap&&C.ph[j]!==PH.NONE&&C.ph[j]!==PH.PARK&&!C.bkg[j]&&(C.bkT[j]>0||(LW[j]===4&&C.v[j]<.05));
 function zoneHeld(k){const dz=ZB[k].door!==undefined;for(let j=0;j<cap;j++){if(!C.ph[j]||C.ph[j]===PH.PARK||(!dz&&yielding(j)))continue;/* 문 앞 구역은 비켜 주는 차도 사람을 막음(사람이 들어와 차 몸에 막히면 안 풀림) */const o=j*6000;for(let q=0;q<ON_[j];q++){const c=OL[o+q];if(c<ON&&zOf[c]===k&&OLs[o+q]>=0)return true}}return false}/* 세운 차·아직 길 못 잡은 출차 차 몸 칸은 사람을 안 막음 */
 // 걷는 칸 점수: 몸 가운데 + 사방 PR 점 중 걷는 칸 밖 개수(가운데 밖 = 9). 0이어야 감 — 이미 0이 아니면(모서리에 몰림) 나빠지지 않는 쪽으로는 감(빠져나오기)
 function gridBad(x,z){const i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);if(i<0||j<0||i>=GW||j>=GH||!walkC(g.code[j*GW+i]))return 9;let b=0;
  const q=PR*.5;/* 길(굵은 칸 대표점 + 줄 당기기)은 벽에서 0.25 m 떨어진 칸 가운데를 이음 — 그 사이 점에서도 막히지 않게 사방 0.12 m만 봄(검사 기준 = 몸 가운데가 걷는 칸) */for(let a=0;a<4;a++){const xx=x+(a===0?q:a===1?-q:0),zz=z+(a===2?q:a===3?-q:0);const ii=Math.floor((xx-g.x0)/g.cs),jj=Math.floor((zz-g.z0)/g.cs);if(ii<0||jj<0||ii>=GW||jj>=GH||!walkC(g.code[jj*GW+ii]))b++}return b}
 function walkOK(x,z,ox,oz,self,ownCar){const gb=gridBad(x,z);if(gb&&(gb>=9||(gb>gridBad(ox,oz)&&!(self>=0&&self<cap&&C.wstk[self]>2))))return false;/* 2 s 넘게 못 가면(벽 모서리에 옆으로 붙어 갇힘) 몸 가운데가 걷는 칸이기만 하면 감 — S1.6 */
  if(carBlock(x,z,ox,oz,ownCar))return false;if(ownCar>=0&&ownCar<cap&&C.ph[ownCar]){/* 내 차 몸도 뚫지 않음 — 내 차는 칸 막힘에서만 빼 줌(타고 내리는 자리), 몸은 0.03 m 밖(S2 시드 48·60: 물러서기·새 길이 자기 차 몸을 지나가 차-사람 접촉) */const dd=KD[C.ty[ownCar]],g1=boxGap(C.x[ownCar],C.z[ownCar],C.a[ownCar],dd.L/2,dd.hw,x,z);if(g1<PR+.03&&g1<boxGap(C.x[ownCar],C.z[ownCar],C.a[ownCar],dd.L/2,dd.hw,ox,oz))return false}if(personBlocked(x,z,ox,oz,self,-1)){WB[0]=1;return false}if(zebraBlock(x,z,ox,oz))return false;return true}
 const WB=new Uint8Array(1);/* 이번 걸음에서 사람 때문에 막혔나(비키기는 사람 때문일 때만) */
 // 차 칸 막힘(S0 ④ 안전 배출): 차가 잡은 칸으로 새로 들어가면 막힘. 이미 그 칸 안에 있는 사람(차가 비상정지로 선 경우)은 차 몸에 안 닿는 한 움직여 빠져나감
 function carBlock(x,z,ox,oz,ex){if(!carCellsAt(x,z,PR+.02,ex,true))return false;if(!carCellsAt(ox,oz,PR+.02,ex))return true;return bodyCloser(x,z,ox,oz,ex)}
 // 이미 차 칸 안에 있는 사람: 몸 사이 0.08 m 안 · 또는 0.15 m 안에서 더 다가가는 걸음만 막음(차 몸을 따라 나란히·멀어지는 건 됨 — 차 쪽 규칙 personNearCar와 짝, S1.6)
 function bodyCloser(x,z,ox,oz,ex){for(let j=0;j<cap;j++){if(!C.ph[j]||j===ex)continue;const d=KD[C.ty[j]],g1=boxGap(C.x[j],C.z[j],C.a[j],d.L/2,d.hw,x,z);if(g1>=PR+.15)continue;if(g1<PR+.08)return true;if(g1<boxGap(C.x[j],C.z[j],C.a[j],d.L/2,d.hw,ox,oz)-1e-4)return true}return false}
 function bodyHitAny(x,z,r,ex){for(let j=0;j<cap;j++){if(!C.ph[j]||j===ex)continue;const d=KD[C.ty[j]];if(circHit(C.x[j],C.z[j],C.a[j],d.L/2,d.hw,x,z,r))return true}return false}
 // 걷기(S0 검사 ⑤): 꺾인 선 위 목표점(t + 옆 lo)으로 한 틱에 최대 1.5×걸음만 감 — 옆 바꾸기·모퉁이에서 순간이동 0. 옆 lo는 틱마다 0.04 m씩만 바뀜.
 //  막히면(⑥ 교착 풀기) 그 자리에서 옆으로 비켜섬(t 그대로) — 문 앞 줄·나오는 사람(1차원 길)과 마주쳐도 내린 사람이 비켜 줌.
 const WQ=new Float64Array(4),LOT8=new Float32Array([0,.35,-.35,.7,-.7,.95,-.95,0]);
 function wpAt(i,tt,lo,out){const o=i*WPM,n=C.wn[i];let k=Math.min(Math.max(0,Math.floor(tt)),Math.max(0,n-2));const f=n<2?0:Math.min(1,Math.max(0,tt-k));
  const ax=WPX[o+k],az=WPZ[o+k],bx=n<2?ax:WPX[o+k+1],bz=n<2?az:WPZ[o+k+1];let dx=bx-ax,dz=bz-az;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;out[0]=ax+(bx-ax)*f-dz*lo;out[1]=az+(bz-az)*f+dx*lo;return out}
 function advT(i,t,rem,dirSign){const o=i*WPM,n=C.wn[i];let tt=t;while(rem>1e-6){if(dirSign>0){if(tt>=n-1)break;const k=Math.floor(tt),L=Math.hypot(WPX[o+k+1]-WPX[o+k],WPZ[o+k+1]-WPZ[o+k])||1e-6,f=tt-k,left=(1-f)*L;if(rem<left){tt+=rem/L;rem=0}else{rem-=left;tt=k+1}}
   else{if(tt<=0)break;let k=Math.ceil(tt)-1;if(k<0)k=0;const L=Math.hypot(WPX[o+k+1]-WPX[o+k],WPZ[o+k+1]-WPZ[o+k])||1e-6,f=tt-k,left=f*L;if(rem<left){tt-=rem/L;rem=0}else{rem-=left;tt=k}}}return Math.max(0,Math.min(n-1,tt))}
 function walkStep0(i,dt,dirSign,noDg){const n=C.wn[i],t=C.wt[i],sp=1.2*dt,maxS=sp*1.5,end=dirSign>0?n-1:0;const ox=C.wx[i],oz=C.wz[i];
  const tN=advT(i,t,sp,dirSign),nearEnd=Math.abs(tN-end)<1e-6;let moved=false;const eo=i*WPM+end,nearDoor=dirSign>0&&Math.hypot(WPX[eo]-ox,WPZ[eo]-oz)<3;/* 문 줄 3 m 안: 옆으로 안 비키고 앞사람 뒤에서 기다림(나오는 길을 안 막음) */if(nearDoor||noDg)C.wdgT[i]=0;const dg=C.wdgT[i]>0;if(dg)C.wdgT[i]-=dt;WB[0]=0;
  /* 비키기: 앞으로 못 가면 2.5 s 동안 진행 방향 한쪽(+0.9 m, 마주 오는 사람은 반대편으로 비킴)으로 붙어 감 */
  const sd=C.wdgS[i]||1;
  for(let pass=0;pass<2&&!moved;pass++){const tt=pass===0?tN:t;const nc=pass===0?(dg?2:(nearEnd||nearDoor||noDg)?1:5):(dg?3:1);/* 제자리 옆걸음: 비킬 땐 3안, 아니면 가운데(0)로 돌아오기 */
   for(let c=0;c<nc;c++){const want=dg?(c===0?.9*sd:c===1?0:-.9*sd):pass===1?0:(c===0?((nearEnd||nearDoor||noDg)?0:C.wlo[i]*.9):LOT8[c]);
    const lo=C.wlo[i]+Math.max(-.04,Math.min(.04,want-C.wlo[i]));wpAt(i,tt,lo,WQ);let dx=WQ[0]-ox,dz=WQ[1]-oz;const d=Math.hypot(dx,dz);if(d>maxS){dx*=maxS/d;dz*=maxS/d}
    const x=ox+dx,z=oz+dz;if(d<=1e-6){if(pass===0&&nearEnd){C.wt[i]=tt;C.wlo[i]=lo;C.wv[i]=0;moved=true;break}continue}/* 제자리는 '움직임' 아님(끝점 도착만 예외) */if(!walkOK(x,z,ox,oz,i,i))continue;const m=Math.hypot(dx,dz);
    if(m>1e-5)C.wyaw[i]=Math.atan2(dx,dz);C.wwalk[i]=(C.wwalk[i]+m/.7)%1;C.wv[i]=m/dt;C.wx[i]=x;C.wz[i]=z;C.wlo[i]=lo;
    if(Math.hypot(WQ[0]-x,WQ[1]-z)<.3)C.wt[i]=tt;/* 목표점이 너무 앞서 나가지 않게 */moved=true;break}
   if(pass===0&&!moved&&!dg&&WB[0]&&!nearDoor&&!noDg){C.wdgT[i]=2.5}}
  if(!moved&&C.wstk[i]>3){/* 사람끼리 마주 보고 막힘(S2 시드 7): 가장 가까운 사람 둘레를 옆으로 돌아 감 — 거리가 줄지 않는 쪽 걸음이라 겹침 없음, 가는 쪽(목표)으로 기운 방향 */
   let bx=0,bz=0,bd=1e9,bj=-1;for(let j=0;j<cap;j++)if(j!==i&&(C.wph[j]===WP.GO||C.wph[j]===WP.BACK)){const d=Math.hypot(C.wx[j]-ox,C.wz[j]-oz);if(d<bd){bd=d;bx=C.wx[j];bz=C.wz[j];bj=j}}{const d=doorsRef.d;if(d){const A=d.A;for(let j=0;j<d.cap;j++){if(!A.alive[j])continue;d.pos(j,PY);if(Math.hypot(PY[0]-ox,PY[1]-oz)<bd){bj=-1;bd=0}}}}/* 문 사람이 더 가까우면 안 돎 */
   if(bj>=0&&C.wph[bj]!==C.wph[i]&&C.wstk[bj]>3&&bd<SEP+.3){/* 마주 오는(GO↔BACK) 내린 사람끼리 둘 다 3 s 넘게 막혔을 때만 */wpAt(i,advT(i,t,1,dirSign),0,WQ);const gx=WQ[0]-ox,gz=WQ[1]-oz;const ux=(ox-bx)/bd,uz=(oz-bz)/bd;for(const sg of [1,-1]){let tx=-uz*sg,tz=ux*sg;if(tx*gx+tz*gz<0&&sg===1)continue;const x=ox+(tx+ux*.15)*sp,z=oz+(tz+uz*.15)*sp;if(walkOK(x,z,ox,oz,i,i)){C.wx[i]=x;C.wz[i]=z;C.wv[i]=sp/dt;C.wyaw[i]=Math.atan2(x-ox,z-oz);moved=true;stat.walkOrbit++;break}}}}
  if(dg&&!moved)C.wdgS[i]=-sd;/* 비키는 쪽도 막히면 반대쪽으로 */
  if(!moved){C.wv[i]=0;C.wwait[i]+=dt;stat.walkBlock++}else C.wwait[i]=0;
  return Math.abs(C.wt[i]-end)<1e-6&&Math.abs(C.wlo[i])<.05&&Math.hypot(C.wx[i]-WQ[0],C.wz[i]-WQ[1])<.05}
 // 걷는 길 새로 짜기(S1.6 ②): 서 있는 차 몸(+0.15 m)에 막혀 2.5 s 넘게 못 가면, 지금 자리 → 목표(문 줄 끝 또는 내 차 옆 처음 자리)를 굵은 칸(1 m) 넓이 우선 탐색으로 다시 — 차 몸 곁 굵은 칸은 뺌, 줄 당기기는 벽·차 몸 둘 다 봄
 const RQ=new Int32Array(CN),RD=new Int32Array(CN),WRP=new Float32Array(2*WPM);
 const segClear=(x0,z0,x1,z1,M)=>{{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/.1));for(let k=0;k<=n;k++){if(k*L/n<.35)continue;/* 시작 0.35 m는 걷는 칸이기만 하면(벽에서 떨어진 칸 아니어도) — 벽·차 곁에 몰린 사람도 빠져나옴 */const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n,i=Math.floor((x-g.x0)/g.cs),j=Math.floor((z-g.z0)/g.cs);if(i<0||j<0||i>=GW||j>=GH||!ERO[j*GW+i])return false}if(gridBad(x0,z0)>=9)return false}const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/.2));for(let k=1;k<=n;k++){if(bodyHitAny(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,PR+M-.05,-1))return false}return true};/* 시작점(지금 자리 — 이미 차 곁일 수 있음)은 안 봄 */
 function walkReplan(i,dirSign,M){M=M||.15;coarse();const o=i*WPM,n=C.wn[i];if(n<2)return false;const tx=dirSign>0?WPX[o+n-1]:C.wax[i],tz=dirSign>0?WPZ[o+n-1]:C.waz[i],/* 돌아갈 땐 내린 자리(차 옆)로 — 길 0번은 앞선 새로 짜기에서 바뀌었을 수 있음 */x=C.wx[i],z=C.wz[i];
  const near=(px,pz,clr)=>{const ci=Math.floor((px-g.x0)/(g.cs*CB)),cj=Math.floor((pz-g.z0)/(g.cs*CB));let b=-1,bd=1e9;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=ci+di,jj=cj+dj;if(ii<0||jj<0||ii>=CW||jj>=CH)continue;const c=jj*CW+ii;if(!CRo[c]||bodyHitAny(CRX[c],CRZ[c],PR+M,-1))continue;const d=(CRX[c]-px)**2+(CRZ[c]-pz)**2;if(d<bd&&(clr?segClear(px,pz,CRX[c],CRZ[c],M):losOK(px,pz,CRX[c],CRZ[c]))){bd=d;b=c}}return b};
  const sc=near(x,z,true),gc=near(tx,tz,false);DBG.wr=sc<0?'start':gc<0?'goal':'';if(sc<0||gc<0)return false;RD.fill(-1);let h=0,t=0;RQ[t++]=gc;RD[gc]=gc;
  while(h<t&&RD[sc]<0){const c=RQ[h++],ci=c%CW,cj=(c-ci)/CW,e8=CE[c];for(let e=0;e<8;e++){if(!(e8&(1<<e)))continue;const c2=(cj+NB8[e][1])*CW+ci+NB8[e][0];if(RD[c2]>=0)continue;if(bodyHitAny(CRX[c2],CRZ[c2],PR+M,-1))continue;if(!segClear(CRX[c],CRZ[c],CRX[c2],CRZ[c2],M))continue;RD[c2]=c;RQ[t++]=c2}}
  if(RD[sc]<0){DBG.wr='nopath';return false}let m=0;WRP[m++]=x;WRP[m++]=z;let c=sc,guard=0;while(guard++<CN){WRP[m++]=CRX[c];WRP[m++]=CRZ[c];if(c===gc||m>=2*WPM-4)break;c=RD[c]}WRP[m++]=tx;WRP[m++]=tz;const np=m/2;
  // 줄 당기기 → 진행 방향(dirSign)으로 놓기: 앞으로 = 지금 자리가 0번, 거꾸로 = 목표가 0번
  const keep=[0];let a=0;while(a<np-1){let b=np-1;while(b>a+1&&!segClear(WRP[2*a],WRP[2*a+1],WRP[2*b],WRP[2*b+1],M))b--;keep.push(b);a=b}if(keep.length>WPM)return false;
  const w=keep.length;if(dirSign>0&&w+1<=WPM&&Math.hypot(C.wax[i]-x,C.waz[i]-z)>.05&&segClear(C.wax[i],C.waz[i],x,z,.05)){/* 갈 때 새로 짠 길 앞에 내린 자리를 붙여 둠 — 돌아올 때(거꾸로) 차 옆에서 끝남 */WPX[o]=C.wax[i];WPZ[o]=C.waz[i];for(let k=0;k<w;k++){const q=keep[k];WPX[o+k+1]=WRP[2*q];WPZ[o+k+1]=WRP[2*q+1]}C.wn[i]=w+1;C.wt[i]=1;C.wlo[i]=0;C.wdgT[i]=0;return true}
  for(let k=0;k<w;k++){const q=dirSign>0?keep[k]:keep[w-1-k];WPX[o+k]=WRP[2*q];WPZ[o+k]=WRP[2*q+1]}C.wn[i]=w;C.wt[i]=dirSign>0?0:w-1;C.wlo[i]=0;C.wdgT[i]=0;return true}
 // 물러서기(좁은 길에서 마주 보고 4 s 넘게 못 나아감 = 교착): 문 사람(1차원 길)과 막히면 내린 사람이, 내린 사람끼리면 번호 큰 쪽이 2.5 s 왔던 길로 물러섬
 const canRet=k=>Math.abs(C.wt[k]-(C.wph[k]===WP.BACK?C.wn[k]-1:0))>.3;/* 물러설 길이 남았나(막 출발했으면 못 물러섬) */
 function walkStep(i,dt,dirSign){const t0=C.wt[i];let r=false;
  if(C.wret[i]>0){C.wret[i]-=dt;walkStep0(i,dt,-dirSign,true)}else r=walkStep0(i,dt,dirSign,false);
  if((C.wt[i]-t0)*dirSign>1e-3)C.wstk[i]=0;else C.wstk[i]+=dt;
  if(C.wret[i]<=0&&C.wstk[i]>2.5&&K[0]-C.wrpT[i]>3&&(bodyHitAny(C.wx[i],C.wz[i],PR+.5,-1)||gridBad(C.wx[i],C.wz[i])>0/* 벽 모서리에 옆으로 붙어 갇힘 */)){C.wrpT[i]=K[0];if(walkReplan(i,dirSign,.45)||walkReplan(i,dirSign,.15)){C.wstk[i]=0;stat.walkReplan++;return false}}
  if(C.wret[i]<=0&&C.wstk[i]>4){const x=C.wx[i],z=C.wz[i];let back=false;
   for(let j=0;j<cap&&!back;j++){if(j===i||(C.wph[j]!==WP.GO&&C.wph[j]!==WP.BACK&&C.wph[j]!==WP.DOOR))continue;if(Math.hypot(C.wx[j]-x,C.wz[j]-z)>=1.2||C.wret[j]>0)continue;
    /* 돌아가는 사람(BACK)이 먼저: 문으로 가는 사람(GO)이 막으면 GO가 물러섬(S2 시드 5·18: 문 앞에 GO가 몰려 BACK이 못 빠져나감) */if(C.wph[i]===WP.BACK&&C.wph[j]===WP.GO){if(canRet(j)){C.wret[j]=2.5;stat.walkRetreat++}else if(canRet(i))back=true/* GO가 막 내려 물러설 길이 없으면 BACK이 물러섬 */;continue}if(C.wph[i]===WP.GO&&C.wph[j]===WP.BACK){if(canRet(i))back=true;continue}
    if(canRet(i)&&(C.wph[j]===WP.DOOR||!canRet(j)||rnd()<.5))back=true}/* 누가 물러설지 반반(같은 쪽만 계속 물러서다 막히는 일 없게) */
   const d=doorsRef.d;if(!back&&d){const A=d.A;for(let j=0;j<d.cap&&!back;j++){if(!A.alive[j])continue;d.pos(j,PY);if(Math.hypot(PY[0]-x,PY[1]-z)<1.2)back=true}}
   if(back){C.wret[i]=2.5;stat.walkRetreat++}C.wstk[i]=0}
  return r}
 // ---------- 차 고르기·길 ----------
 function pickStall(ty){/* 빈 칸 + 아직 아무도 안 찜 + 드나들기 됨. 로비 문 가까운 칸을 더 자주(무게 1/(1+거리/25)) */const dd=doorsRef.d;let tot=0;const W8=WT;
  for(let k=0;k<ST.length;k++){W8[k]=0;const st=ST[k];if(st.res!==-1||st.occ>=0||!st.lane||EXq[k]===0||DZq[k]===1)continue;if(st.kc&&ty!==2)continue;let dmin=60;for(const f of FF)if(f)dmin=Math.min(dmin,Math.hypot(st.c[0]-f.gx,st.c[1]-f.gz));W8[k]=1/(1+dmin/25);tot+=W8[k]}
  for(let tries=0;tries<12&&tot>0;tries++){let r=rnd()*tot,k=0;for(;k<ST.length;k++){r-=W8[k];if(r<=0&&W8[k]>0)break}if(k>=ST.length)k=ST.length-1;if(W8[k]<=0)continue;if(validate(k)>0&&exitOK(k)&&!doorStall(k))return k;tot-=W8[k];W8[k]=0}return -1}
 const WT=new Float64Array(ST.length);
 // 문 앞 칸 안 씀(S2): 칸 드나들기 길(차 몸)이 이중문 앞 사람 구역(문 띠~줄 끝 자리, 내린 사람 피하는 넓이 wr)에 걸치면 손님 차에 안 줌 — 실제로도 문 앞은 주차 금지.
 //  문 W·B5-04 앞 칸(119·240~242 등)에서 후진 주차가 문 사람 줄·줄 끝 자리를 쓸고 지나가 사람·차가 서로 막던 맞물림(S2 시드 3·6·…)
 const DZq=new Int8Array(ST.length).fill(-1);function doorStall(k){if(DZq[k]>=0)return DZq[k]===1;if(NZ===NZ0){return false}/* 문 구역 아직 없음(문 엔진 붙기 전) — 판정 미룸 */const st=ST[k];let hit=0;if(validate(k)>0){stallFwd(cap,st);const o=cap*NMAX,e=st.kc?ENVC:ENV;
   for(let p=0;p<BN[cap]&&!hit;p+=3){const a=BA[o+p],cx=BX[o+p]+Math.cos(a)*(e.f-e.b)/2,cz=BZ[o+p]+Math.sin(a)*(e.f-e.b)/2;for(let z=NZ0;z<NZ;z++){const w=ZB[z].wr;if(obb(cx,cz,a,(e.f+e.b)/2,e.hw,w.x,w.z,w.a,w.hl,w.hw)){hit=1;break}}}}DZq[k]=hit;return hit===1}
 // 칸에서 나가는 램프까지 차로 길이 있나(칸마다 1번 셈 — S0 ④: 나갈 길 없는 칸에 세워 영영 못 나가는 일 막음)
 const EXq=new Int8Array(ST.length).fill(-1);function exitOK(k){if(EXq[k]>=0)return EXq[k]===1;const st=ST[k];let ok=0;if(st.lane&&validate(k)>0)for(const D of DEP){const u=st.u;/* 드나들기 정한 뒤 그 자리(st.u)에서 */if(route(st.lane.k,Math.max(LN[st.lane.k].lo,Math.min(LN[st.lane.k].hi,u)),D.c.k,D.c.u)>=0){ok=1;break}}EXq[k]=ok;return ok===1}
 function buildIn(i,A,k){const st=ST[k],c=A.c,scr=cap;stallFwd(scr,st);rampAt(A.R,0,RAMPQ);pStart(i,RAMPQ[0],RAMPQ[1],RAMPQ[2],0,Math.max(0,RAMPQ[3]));pRamp(A.R,0,c.s);pDub(c.w,c.t,c.p,c.q,c.R);
  const ku=st.man===1?st.u:st.u;if(!pRoute(c.k,c.u,st.lane.k,ku))return false;const n0=BN[i];appendPath(scr,st.man===1,F_MAN|F_NOH);if(BN[i]>=NMAX-1)return false;
  const o=i*NMAX;const sA=BS[o+n0-1];for(let p=n0-1;p>=0&&sA-BS[o+p]<ENV.f+ENV.b+2.5;p--)BF[o+p]|=F_NOH;/* 드나들기 직전 차 길이+2.5 m는 대기 안 함 → 들어가기 전 대기점에서 '훑을 공간 + 칸 안'을 한꺼번에 잡음 */finish(i);return true}
 // 길 새로 짜기(들어오는 차, 차로 위에 곧게 서 있을 때만): 뒤축 자리 → 같은 차로 위 (k,u) → 다른 빈 칸. 되면 예약 거리 0부터 다시(지금 몸 칸은 새 길 첫 덩이에서 다시 잡힘)
 function replan(i){const d=KD[C.ty[i]],a=C.a[i],rx=C.x[i]-Math.cos(a)*d.wb,rz=C.z[i]-Math.sin(a)*d.wb;let lk=-1,lu=0;
  for(const L of LN){if(Math.cos(a-L.ang)<.995)continue;const vx=rx-L.a[0],vz=rz-L.a[1],u=vx*L.d[0]+vz*L.d[1],w=Math.abs(-vx*L.d[1]+vz*L.d[0]);if(w<.3&&u>=L.lo&&u<=L.hi){lk=L.k;lu=u;break}}if(lk<0)return false;
  const old=C.st[i];ST[old].res=-2;/* 고르는 동안 옛 칸 빼기 */let k2=-1;for(let tries=0;tries<6&&k2<0;tries++){const k=pickStall(C.ty[i]);if(k<0)break;if(route(lk,lu,ST[k].lane.k,ST[k].u)>=0)k2=k;else ST[k].res=-3}
  for(const q of ST)if(q.res===-3)q.res=-1;if(k2<0){ST[old].res=i;return false}
  const st=ST[k2],scr=cap;stallFwd(scr,st);pStart(i,rx,rz,a);if(!pRoute(lk,lu,st.lane.k,st.u)){ST[old].res=i;return false}const n0=BN[i];appendPath(scr,st.man===1,F_MAN|F_NOH);
  const o=i*NMAX;const sA=BS[o+n0-1];for(let p=n0-1;p>=0&&sA-BS[o+p]<ENV.f+ENV.b+2.5;p--)BF[o+p]|=F_NOH;BF[o]&=~F_NOH;finish(i);
  ST[old].res=-1;ST[k2].res=i;C.st[i]=k2;C.style[i]=st.man;C.s[i]=0;C.ix[i]=0;C.v[i]=0;C.tg[i]=0;C.cuspT[i]=0;C.wait[i]=0;clearPrio(i);let cu=0;while(cu<BN[i]-1&&!(BF[o+cu]&F_CUSP))cu++;C.cu[i]=cu;C.dw[i]=-1;
  const oo=i*6000;for(let q=0;q<ON_[i];q++)OLs[oo+q]=0;poseAt(i);stat.replan++;return true}
 function buildOut(i,D){const k=C.st[i],st=ST[k],c=D.c,scr=cap;stallFwd(scr,st);const o=i*NMAX,so=scr*NMAX;const x0=st.man===1?BX[so]:BX[so+BN[scr]-1],z0=st.man===1?BZ[so]:BZ[so+BN[scr]-1],a0=st.man===1?BA[so]:BA[so+BN[scr]-1];
  pStart(i,x0,z0,a0,F_MAN|F_NOH);appendPath(scr,st.man!==1,F_MAN|F_NOH);PBf=0;const n1=BN[i];if(!pRoute(st.lane.k,st.u,c.k,c.u))return false;pDub(c.w,c.t,c.p,c.q,c.R);pRamp(D.R,c.s,D.R.L);if(BN[i]>=NMAX-1)return false;
  const s1=BS[o+n1-1];for(let p=n1;p<BN[i]&&BS[o+p]-s1<ENV.f+ENV.b+1;p++)BF[o+p]|=F_NOH;finish(i);return true}
 // ---------- 자세(뒤축 → 가운데) ----------
 function poseAt(i){const o=i*NMAX,n=BN[i];let p=C.ix[i];const s=C.s[i];while(p>0&&BS[o+p]>s)p--;/* 물러서기(뒤로) */while(p<n-2&&BS[o+p+1]<=s)p++;C.ix[i]=p;const a=BS[o+p],b=BS[o+p+1]||a,t=b>a?Math.min(1,Math.max(0,(s-a)/(b-a))):0;
  const x=BX[o+p]+(BX[o+p+1]-BX[o+p])*t,z=BZ[o+p]+(BZ[o+p+1]-BZ[o+p])*t,an=BA[o+p]+wrap(BA[o+p+1]-BA[o+p])*t;const wb=KD[C.ty[i]].wb;C.x[i]=x+Math.cos(an)*wb;C.z[i]=z+Math.sin(an)*wb;C.a[i]=an;C.y[i]=BY[o+p]+(BY[o+p+1]-BY[o+p])*t;C.k[i]=BK[o+p]}
 const bodyHits=(i,cx,cz,a,hl,hw)=>{const d=KD[C.ty[i]];return obb(C.x[i],C.z[i],C.a[i],d.L/2,d.hw,cx,cz,a,hl,hw)};
 function inStallNow(i,k){const st=ST[k];return bodyHits(i,st.c[0],st.c[1],st.fa,st.dep/2,st.wid/2)}
 // ---------- 한 틱 ----------
 function spawnTry(){if(!spawnOn||K[0]<nextSpawn||!ARR.length)return;let n=0;for(let i=0;i<cap;i++)if(C.ph[i])n++;if(n>=cap)return;let i=-1;for(let j=0;j<cap;j++)if(!C.ph[j]&&C.wph[j]===WP.NONE){i=j;break}if(i<0)return;
  const r=rnd();C.ty[i]=r<.42?0:r<.74?1:r<.9?2:3;const A=ARR[Math.floor(rnd()*ARR.length)];const k=pickStall(C.ty[i]);if(k<0){stat.noStall++;nextSpawn=K[0]+3;return}
  if(!buildIn(i,A,k)){ST[k].man=0;nextSpawn=K[0]+1;return}
  C.s[i]=0;C.ix[i]=0;C.v[i]=0;C.tg[i]=0;C.cuspT[i]=0;C.wait[i]=0;ON_[i]=0;const o=i*NMAX;let cu=0;while(cu<BN[i]-1&&!(BF[o+cu]&F_CUSP))cu++;C.cu[i]=cu;C.dw[i]=-1;
  // 처음 자리 + 첫 대기점까지 한꺼번에 — 안 되면 다음에(램프 위가 막힘)
  const h=nextHold(i,0);if(tryAcq(i,0,h)){stat.spawnWait++;nextSpawn=K[0]+1.5;ON_[i]=0;return}
  C.tg[i]=h;C.ph[i]=PH.IN;C.st[i]=k;ST[k].res=i;C.style[i]=ST[k].man;C.uid[i]=++uidN;C.col[i]=Math.floor(rnd()*8);C.t0[i]=K[0];C.inStall[i]=0;C.cycle[i]=0;poseAt(i);C.moved[i]=K[0];
  stat.spawned++;nextSpawn=K[0]+(opt.rate?opt.rate[0]+rnd()*(opt.rate[1]-opt.rate[0]):6+rnd()*12);
}
 // 순환 대기 풀기(S0 교착): 기다림 그래프(i → 막는 차 LWO, 까닭 1 남의 칸·3 양보 토큰)를 따라가 i로 돌아오면 교착.
 //  고리 안에서 양보 토큰을 쥔 차 중 가장 덜 기다린 차(같으면 번호 큰 차)가 토큰을 내려놓고 기다림 0부터 → 오래 기다린 차가 먼저 감.
 //  토큰 쥔 차가 없으면(모두 남의 칸 때문) 고리 안 들어오는 차(IN)가 다른 칸으로 길을 새로 짬.
 const CYC=new Int16Array(64),CYM=new Uint8Array(cap);
 function cycleFix(i){let n=0,j=i;CYM.fill(0);while(n<64){if(!(j>=0&&j<cap)||!C.ph[j]||CYM[j])break;const w=LW[j];if(w!==1&&w!==3)return;CYM[j]=1;CYC[n++]=j;j=LWO[j];if(j===i)break}
  if(j!==i||n<2)return;let v=-1;for(let k=0;k<n;k++){const c=CYC[k];if(!C.hasPrio[c])continue;if(v<0||C.wait[c]<C.wait[v]||(C.wait[c]===C.wait[v]&&c>v))v=c}
  if(v>=0){clearPrio(v);C.wait[v]=0;stat.cycleYield++;return}
  for(let k=0;k<n;k++){const c=CYC[k];if(C.ph[c]===PH.IN&&K[0]-C.rpT[c]>5){C.rpT[c]=K[0];if(replan(c)){stat.cycleReplan++;return}}}}
 function driveTick(i,dt){const o=i*NMAX,n=BN[i];
  if(C.cuspT[i]>0){C.cuspT[i]-=dt;C.v[i]=0;return}
  if(C.bkT[i]>0){/* 사람 맞물림 풀기: 온 길로 천천히 물러난 뒤 잠깐 기다림(그동안 사람이 지나감) */if(C.bkg[i]){const s0=C.s[i],ox=C.x[i],oz=C.z[i],oa=C.a[i];C.s[i]=Math.max(C.bk[i],s0-V_BK*dt);poseAt(i);
    if(personNearCar(i,ox,oz,oa)){C.s[i]=s0;poseAt(i);C.bkg[i]=0;C.v[i]=0}else{C.v[i]=(s0-C.s[i])/dt;if(C.s[i]<=C.bk[i]+1e-9){C.bkg[i]=0;C.v[i]=0}}}else{C.v[i]=0;C.bkT[i]-=dt;if(C.bkT[i]<=0){if(personStuck(i))backOff(i);else if(zoneBusy(i))C.bkT[i]=.5/* 내 앞길 건널목에 사람이 있으면 더 비켜 줌 — 사람 있는 건널목으로 새로 들어가지 않음 */}}return}
  // 다음 덩이 잡기(대기점 가까우면)
  const sT=BS[o+C.tg[i]];if(C.tg[i]<n-1&&C.s[i]>=sT-(C.v[i]*C.v[i]/(2*DEC)+3)){const h=nextHold(i,C.tg[i]);const r=tryAcq(i,C.tg[i],h);LW[i]=r;LWO[i]=r===4?why[1]:why[0];if(!r){C.tg[i]=h;C.wait[i]=0;clearPrio(i);
    if(C.hasPrio[i]===0)for(let z=0;z<NZ;z++)if(zwant[z]===2&&zwC[z]===i)zwant[z]=0}
   else{if(C.s[i]>=sT-.05){C.wait[i]+=dt;if(C.wait[i]>PRIO_T){if(r===4){const z=why[1];if(zwant[z]===0){zwant[z]=2;zwC[z]=i}}else setPrio(i)}
     /* 교착 풀기(S0): 들어오는 차가 서로 기다리는 차(또는 칸에서 나가려는 차)와 2×PRIO_T 넘게 막히면, 지금 차로에서 다른 빈 칸으로 길을 새로 짬(20 s에 한 번) */
     /* 순환 대기(교착) 알아채기: cycleFix */
     if(C.wait[i]>PRIO_T+1)cycleFix(i);
     const j=LWO[i];if(C.ph[i]===PH.IN&&r===1&&C.wait[i]>2*PRIO_T&&K[0]-C.rpT[i]>20&&j>=0&&j<cap&&C.ph[j]&&((LW[j]===1&&LWO[j]===i)||C.inStall[j])){C.rpT[i]=K[0];if(replan(i))return}}}}
  const sStop=Math.min(BS[o+C.tg[i]],BS[o+C.cu[i]]);const ixp=C.ix[i];let vt=Math.min(Math.max(BV[o+ixp],ixp<n-1?BV[o+ixp+1]:0),Math.sqrt(2*DEC*Math.max(0,sStop-C.s[i])));/* 꺾임 점(BV 0)에 선 차도 다음 점 속도로 출발(S0 검사 ④) — 멈출 곳은 sStop이 지킴 */let v=C.v[i];v=Math.min(v+ACC*dt,vt);if(v<0)v=0;let ds=v*dt;if(C.s[i]+ds>sStop){ds=Math.max(0,sStop-C.s[i]);v=0}
  if(ds>0){/* 사람 몸이 차체 앞에 있으면 섬(점유판이 막아 주지만 한 번 더) */const s0=C.s[i],ox=C.x[i],oz=C.z[i],oa=C.a[i];C.s[i]+=ds;poseAt(i);if(personNearCar(i,ox,oz,oa)){C.s[i]=s0;poseAt(i);v=0;ds=0;C.pnT[i]+=dt;if(C.pnT[i]>PN_T&&backOff(i))return}}
  C.v[i]=v;if(ds>1e-4){C.moved[i]=K[0];C.pnT[i]=0}
  if(C.s[i]>=BS[o+C.cu[i]]-1e-6&&C.cu[i]<n-1){C.cuspT[i]=CUSP_T;C.v[i]=0;if(C.dw[i]===C.cu[i]){C.dw[i]=-1;C.bkT[i]=YIELD_T/* 빠진 자리에서 비켜 줌 */}let cu=C.cu[i]+1;while(cu<n-1&&!(BF[o+cu]&F_CUSP))cu++;C.cu[i]=cu}
  release(i,false)}
 // 사람 맞물림 알아채고 풀기(S1.6): 차가 사람 때문에 PN_T(2.5 s) 넘게 한 걸음도 못 가면 = 사람이 차 몸에 막혀 못 지나가는 맞물림(1차원 문 줄 길이 차 앞을 가로지름).
 //  → 같은 방향으로 온 길(마지막 꺾임 뒤)을 따라 2.0/1.5/1.0/0.6 m 물러남(그 길 칸이 비었거나 내 것 — 세운 차는 실제 몸으로 판정, 사람 있는 건널목 칸은 안 됨) → 4 s 섬(내 칸 건널목에 사람 있으면 더).
 //  비켜 주는 동안 내 예약 칸은 그대로 쥠(뒤차가 못 들어옴 — 차끼리 새 고리 안 생김), 대신 내 건널목 칸이 사람 진입을 안 막음(yielding).
 const BLK=new Float64Array(16);let blkN=0;
 const clears=(cx,cz,a,d)=>{for(let k=0;k<blkN;k++)if(boxGap(cx,cz,a,d.L/2,d.hw,BLK[2*k],BLK[2*k+1])<PR+.3)return false;return true};
 // 길 버퍼(slot) 점 i0..i1 칸 검사: 비었거나 내 것(세운 차는 실제 몸), 사람 있는 건널목 칸 새로 안 들어감
 function cellsFree(i,i0,i1,slot){collect(i,i0,i1,slot);SOFT.fill(0);for(let n=0;n<scN;n++){const c=SC[n],ow=own[c];if(ow>=0&&ow!==i){if(C.ph[ow]===PH.PARK||OLs[ow*6000+oIx[c]]<0){if(!SOFT[ow])SOFT[ow]=softHit(i,i0,i1,ow,slot)?2:1;if(SOFT[ow]===1)continue}return false}if(ow!==i&&c<ON&&zOf[c]>=0&&(zp[zOf[c]]>0||zwant[zOf[c]]===1)&&!onZebra(i,zOf[c]))return false}return true}
 const onZebra=(i,k)=>{const d=KD[C.ty[i]],q=ZB[k];return obb(C.x[i],C.z[i],C.a[i],d.L/2,d.hw,q.x,q.z,q.a,q.hl,q.hw)};/* 이미 건널목 위에 걸친 차가 그 안에서 물러나는 건 '새로 들어감' 아님 */
 const takeCells=i=>{for(let n=0;n<scN;n++){const ow=own[SC[n]];if(ow>=0&&ow!==i)continue;addCell(i,SC[n],SCs[n])}};
 function backOff(i){const o=i*NMAX,p=C.ix[i],d0=BD[o+p],d=KD[C.ty[i]];let q=p;while(q>0&&BD[o+q-1]===d0)q--;const lim=BS[o+q],s=C.s[i];C.pnT[i]=0;stat.backOff++;
  // 막는 사람(몸 +0.12 m 안) — 물러난 자리에서 이 사람들과 0.2 m 넘게 떨어져야 '비켜 줌'
  blkN=0;const add=(x,z)=>{if(blkN<8&&boxGap(C.x[i],C.z[i],C.a[i],d.L/2,d.hw,x,z)<PR+.22){BLK[2*blkN]=x;BLK[2*blkN+1]=z;blkN++}};
  for(let j=0;j<cap;j++)if(C.wph[j]===WP.GO||C.wph[j]===WP.BACK||C.wph[j]===WP.DOOR)add(C.wx[j],C.wz[j]);{const dd=doorsRef.d;if(dd){const A=dd.A;for(let j=0;j<dd.cap;j++){if(!A.alive[j])continue;dd.pos(j,PX);add(PX[0],PX[1])}}}
  // ㉮ 온 길(마지막 꺾임 뒤)로 물러남 — 사람이 비는 가장 짧은 거리, 없으면 되는 가장 긴 거리
  let best=-1,far=-1;for(const back of [.6,1,1.5,2,2.5,3,3.5]){const sb=Math.max(lim,s-back);if(s-sb<.3)continue;let pb=p;while(pb>0&&BS[o+pb]>sb)pb--;if(!cellsFree(i,pb,Math.min(BN[i]-1,p+1)))break;far=sb;
   const a=BA[o+pb];if(clears(BX[o+pb]+Math.cos(a)*d.wb,BZ[o+pb]+Math.sin(a)*d.wb,a,d)){best=sb;break}if(sb<=lim+1e-9)break}
  if(best<0&&C.y[i]<.3&&blkN){/* ㉯ 꺾임 바로 뒤라 물러날 길이 짧으면: 꺾임 자리까지 돌아가 그 전 방향으로 곧게 더 빠졌다(L) 되돌아옴 — 사람처럼 '앞으로 조금 빼 줌'. 꺾임이 없으면 지금 자리에서 */
   const qq=q>0?q-1:p;const a=q>0?BA[o+qq]:C.a[i],rx=q>0?BX[o+qq]:C.x[i]-Math.cos(a)*d.wb,rz=q>0?BZ[o+qq]:C.z[i]-Math.sin(a)*d.wb,dd=-d0||1,scr=cap;
   for(const L of [1,1.5,2,2.5,3,3.5,4,4.5,5]){const ex=rx+dd*Math.cos(a)*L,ez=rz+dd*Math.sin(a)*L;if(!clears(ex+Math.cos(a)*d.wb,ez+Math.sin(a)*d.wb,a,d))continue;
    pStart(scr,rx,rz,a,F_NOH|F_MAN);pLine(L,dd);let ok=true;const so=scr*NMAX;for(let k=0;k<BN[scr]&&ok;k+=2)if(hitWall(BX[so+k],BZ[so+k],a,d,.1))ok=false;if(!ok)break;if(!cellsFree(i,0,BN[scr]-1,scr))break;
    if(detour(i,L,dd,qq))return true;break}}
  if(best<0)best=far;if(best>=0){let pb=p;while(pb>0&&BS[o+pb]>best)pb--;collect(i,pb,Math.min(BN[i]-1,p+1));takeCells(i);C.bk[i]=best;C.bkg[i]=1;C.bkT[i]=YIELD_T;return true}
  /* 물러날 길이 없으면 그 자리에서 비켜 줌 */C.bk[i]=s;C.bkg[i]=0;C.bkT[i]=YIELD_T;return true}
 // 곧게 빠졌다 오는 길(L)을 지금 자리에 끼움: 새 길 = 지금 자세 → L 곧게(dd) → 되돌아옴 → 옛 길 나머지(깃발 그대로). 잡은 칸 거리는 새 길 기준으로 옮김
 // 빠졌다 오는 길(L)을 끼움: 새 길 = 지금 자세 → (꺾임 자리 qq까지 온 길 거꾸로) → L 곧게(dd) → 되돌아옴 → 옛 길 qq 뒤 나머지(깃발 그대로). 잡은 칸 거리는 새 길 기준으로 옮김
 function detour(i,L,dd,qq){const o=i*NMAX,p=C.ix[i],n=BN[i],s=C.s[i],scr=cap,so=scr*NMAX,d=KD[C.ty[i]];if(n-qq+(s-BS[o+qq])/DS+2*L/DS+20>=NMAX)return false;
  let m=0;for(let k=qq+1;k<n;k++,m++){BX[so+m]=BX[o+k];BZ[so+m]=BZ[o+k];BA[so+m]=BA[o+k];BY[so+m]=BY[o+k];BD[so+m]=BD[o+k];BK[so+m]=BK[o+k];BF[so+m]=BF[o+k]&~(F_HOLD|F_CUSP)}
  const BKP=DTB;let bn=0;for(let k=p;k>qq;k--){if(bn>=DTB.length/5)return false;BKP[bn*5]=BX[o+k];BKP[bn*5+1]=BZ[o+k];BKP[bn*5+2]=BA[o+k];BKP[bn*5+3]=BD[o+k];BKP[bn*5+4]=BK[o+k];bn++}
  const oldTg=C.tg[i],sq=BS[o+qq],qx=BX[o+qq],qz=BZ[o+qq],qa=BA[o+qq],a=C.a[i];
  pStart(i,C.x[i]-Math.cos(a)*d.wb,C.z[i]-Math.sin(a)*d.wb,a,F_NOH|F_MAN);for(let k=1;k<bn;k++){PB[0]=BKP[k*5];PB[1]=BKP[k*5+1];PB[2]=BKP[k*5+2];push(-BKP[(k-1)*5+3],BKP[(k-1)*5+4])}
  if(bn>0){PB[0]=qx;PB[1]=qz;PB[2]=qa;push(-BKP[(bn-1)*5+3],BKP[(bn-1)*5+4])}else{PB[0]=qx;PB[1]=qz;PB[2]=qa}
  pLine(L,dd);pLine(L,-dd);const base=BN[i];
  for(let k=0;k<m;k++){const t=BN[i],q=o+t;BX[q]=BX[so+k];BZ[q]=BZ[so+k];BA[q]=BA[so+k];BY[q]=BY[so+k];BD[q]=BD[so+k];BK[q]=BK[so+k];BF[q]=BF[so+k];BS[q]=BS[q-1]+Math.hypot(BX[q]-BX[q-1],BZ[q]-BZ[q-1]);BN[i]=t+1}
  BF[o+base-1]|=F_NOH;finish(i);const shift=BS[o+base-1]-sq;const oo=i*6000;for(let k=0;k<ON_[i];k++)if(OLs[oo+k]<1e8)OLs[oo+k]=Math.max(OLs[oo+k]+shift,0);
  collect(i,0,base-1);takeCells(i);C.s[i]=0;C.ix[i]=0;C.v[i]=0;C.tg[i]=Math.max(base,oldTg-(qq+1)+base);let cu=0;while(cu<BN[i]-1&&!(BF[o+cu]&F_CUSP))cu++;C.cu[i]=cu;
  /* 빠진 끝(되돌아오기 전 꺾임)에서 비켜 줌 */let ce=cu;while(ce<base-1&&!(BF[o+ce]&F_CUSP&&Math.abs(BS[o+ce]-(BS[o+base-1]-L))<.15))ce++;C.dw[i]=ce;C.bkg[i]=0;C.bkT[i]=0;poseAt(i);stat.detour++;return true}
 const DTB=new Float64Array(5*600);
 // 비켜 준 뒤에도 사람이 몸 곁(+0.13 m)에 그대로 붙어 있나 → 한 번 더(더 멀리·빠졌다 오기) 비켜 줌
 function personStuck(i){const d=KD[C.ty[i]];const nr=(x,z)=>boxGap(C.x[i],C.z[i],C.a[i],d.L/2,d.hw,x,z)<PR+.22;for(let j=0;j<cap;j++)if((C.wph[j]===WP.GO||C.wph[j]===WP.BACK||C.wph[j]===WP.DOOR)&&nr(C.wx[j],C.wz[j]))return true;const dd=doorsRef.d;if(dd){const A=dd.A;for(let j=0;j<dd.cap;j++){if(!A.alive[j])continue;dd.pos(j,PX);if(nr(PX[0],PX[1]))return true}}return false}
 // 내가 쥔 칸 중 사람이 올라서 있는 건널목이 있나(비켜 준 뒤 다시 갈 때 — 예약은 다른 차에 안 넘김, 사람만 먼저 보냄)
 function zoneBusy(i){const o=i*6000;for(let q=0;q<ON_[i];q++){const c=OL[o+q];if(c<ON&&zOf[c]>=0&&zp[zOf[c]]>0&&!onZebra(i,zOf[c]))return true}return false}/* 이미 건널목 위에 걸친 차는 '새로 들어감'이 아니라 계속 감(사람 곁은 personNearCar가 지킴) — 건널목 위에 선 채 사람을 기다리고 사람은 차 몸에 막히던 맞물림(S2 시드 1) */
 // 차가 움직여 사람에게 다가가나(S1.6): 새 자세에서 몸 +0.12 m 안에 사람이 있고, 옛 자세보다 더 가까워질 때만 막힘(멀어지거나 나란히 지나가는 건 됨) — 늘 몸 사이 0.08 m는 지킴.
 //  예전 = 가까우면 무조건 섬 → 차 옆에 붙은 사람(1차원 문 줄 길)이 차 몸에 막혀 못 가고 차도 사람 때문에 못 가는 맞물림(㉣ 시드 102).

 function personNearCar(i,ox,oz,oa){const d=KD[C.ty[i]],hl=d.L/2,hw=d.hw,M=.12;const chk=(px,pz)=>{const g1=boxGap(C.x[i],C.z[i],C.a[i],hl,hw,px,pz);if(g1>=PR+M)return false;if(g1<PR+.08)return true;return ox===undefined||g1<boxGap(ox,oz,oa,hl,hw,px,pz)-1e-4};
  for(let j=0;j<cap;j++){if(C.wph[j]!==WP.GO&&C.wph[j]!==WP.BACK&&C.wph[j]!==WP.DOOR)continue;if(chk(C.wx[j],C.wz[j]))return true}
  const dd=doorsRef.d;if(dd){const A=dd.A;for(let j=0;j<dd.cap;j++){if(!A.alive[j])continue;dd.pos(j,PX);if(chk(PX[0],PX[1]))return true}}return false}
 const boxGap=(cx,cz,a,hl,hw,px,pz)=>{const c=Math.cos(a),s=Math.sin(a),dx=px-cx,dz=pz-cz,u=dx*c+dz*s,v=-dx*s+dz*c;const qu=Math.max(-hl,Math.min(hl,u)),qv=Math.max(-hw,Math.min(hw,v));return Math.hypot(u-qu,v-qv)};
 const circHit=(cx,cz,a,hl,hw,px,pz,r)=>{const c=Math.cos(a),s=Math.sin(a),dx=px-cx,dz=pz-cz,u=dx*c+dz*s,v=-dx*s+dz*c;const qu=Math.max(-hl,Math.min(hl,u)),qv=Math.max(-hw,Math.min(hw,v));return (u-qu)**2+(v-qv)**2<r*r};
 function park(i,on){const k=C.st[i];const PG=PGm();if(PG&&PG.park)PG.park(ST[k].c,on,floor);else if(LOT)LOT.park(floor,ST[k].c,on)}
 function carTick(i,dt){const ph=C.ph[i];if(!ph)return;const o=i*NMAX,n=BN[i];
  if(ph===PH.IN){driveTick(i,dt);if(C.s[i]>=BS[o+n-1]-1e-6){/* 주차 끝 틱 */C.ph[i]=PH.PARK;C.v[i]=0;const k=C.st[i];ST[k].occ=i;C.inStall[i]=1;park(i,true);stat.parked++;
    // 잡은 칸 = 차체(+0.1)만 남김
    release(i,true);stampN++;scN=0;const d=KD[C.ty[i]];rast(C.x[i],C.z[i],C.a[i],d.L/2,d.hw,.1,0);for(let q=0;q<scN;q++){if(own[SC[q]]<0)addCell(i,SC[q],1e9)}C.stallT[i]=K[0];C.wph[i]=WP.HOME;C.shopT[i]=K[0]+1.5;RB[i]=0}}
  else if(ph===PH.PARK){/* 사람 내림 → 다녀옴 → 출차 */const w=C.wph[i];
   if(w===WP.HOME&&K[0]>=C.shopT[i]){if(C.cycle[i]===0){if(spawnWalker(i))C.cycle[i]=1;else if(K[0]-C.stallT[i]>30){C.cycle[i]=2;C.shopT[i]=K[0]+5;stat.noWalk++}/* 30 s 동안 내릴 자리가 없으면 안 내리고 떠남(영영 안 나가는 일 없게) */}else if(K[0]>=C.shopT[i]){/* 돌아옴 → 1.5 s 뒤 출차. 나가는 램프는 고른 것부터 차례로 다 해 봄(S0 ④ — 한 번 실패로 영영 고착 안 됨), 다 안 되면 2 s 뒤 다시 */let D=null;if(DEP.length){const j0=Math.floor(rnd()*DEP.length);for(let j=0;j<DEP.length;j++){const Dj=DEP[(j0+j)%DEP.length];if(buildOut(i,Dj)){D=Dj;break}}}
     if(!D){stat.outFail++;C.shopT[i]=K[0]+2}else{C.ph[i]=PH.OUT;C.s[i]=0;C.ix[i]=0;C.v[i]=0;C.tg[i]=0;C.cuspT[i]=CUSP_T;C.wait[i]=0;
      let cu=0;while(cu<BN[i]-1&&!(BF[o+cu]&F_CUSP))cu++;C.cu[i]=cu;C.dw[i]=-1;/* 잡은 칸의 거리 다시(새 길 0부터) — 아직 길을 못 잡은 몸 칸은 음수 표시(=세운 차처럼 부드러운 칸, 칸 드나들기끼리 맞물림 막음 S1.6 ㉥) */const oo=i*6000;for(let q=0;q<ON_[i];q++)OLs[oo+q]=-1e-6;C.wph[i]=WP.NONE;C.moved[i]=K[0]}}}}
  else if(ph===PH.OUT){driveTick(i,dt);const k=C.st[i];if(C.inStall[i]&&!inStallNow(i,k)){C.inStall[i]=0;park(i,false);ST[k].occ=-1;ST[k].res=-1;C.st[i]=-1}
   if(C.s[i]>=BS[o+n-1]-1e-6){release(i,true);clearPrio(i);C.ph[i]=PH.NONE;stat.exited++;if(C.cycle[i]===2)stat.cycles++}}}
 function spawnWalker(i){if(!doorsRef.d||!FF.some(Boolean)){C.cycle[i]=2;C.shopT[i]=K[0]+(opt.dwell?opt.dwell[0]:60);C.wph[i]=WP.HOME;return false}
  const k=C.st[i],st=ST[k],d=KD[C.ty[i]];const hx=Math.cos(C.a[i]),hz=Math.sin(C.a[i]);
  for(const side of [1,-1])for(const fwd of [.45,.75,1.05]){const lx=hz*side,lz=-hx*side;/* 옆 — 차 앞(실제 차 길이 기준)에서 내림: 칸이 길어도 차에서 멀리 안 생김 */const fo=Math.min(st.dep/2,d.L/2+.1)+fwd,x=C.x[i]+st.f[0]*fo+lx*(st.wid/2-.45),z=C.z[i]+st.f[1]*fo+lz*(st.wid/2-.45);
   if(circHit(C.x[i],C.z[i],C.a[i],d.L/2+.05,d.hw+.05,x,z,PR+.05))continue;if(!walkOK(x,z,x,z,i,i))continue;if(!walkPath(i,x,z))continue;C.wx[i]=x;C.wz[i]=z;C.wax[i]=x;C.waz[i]=z;C.wt[i]=0;C.wlo[i]=0;C.wdgT[i]=0;C.wret[i]=0;C.wstk[i]=0;C.wph[i]=WP.GO;GOB[i]=0;GOT[i]=K[0];C.wwait[i]=0;C.wyaw[i]=Math.atan2(st.f[0],st.f[1]);return true}
  return false}
 // 문 앞 기다림: 문 줄이 차 있거나 다른 내린 사람이 이미 줄 자리(길 끝)에서 기다리면, 길 끝 1.6 m 앞에서 섬(길 끝 옆 '나오는 길' 끝을 막지 않게)
 function inPrioZone(x,z){for(let k=0;k<NZ;k++)if(zwant[k]===2&&inZebra(ZB[k],x,z,PR))return true;return false}
 function doorBusy(i){const d=doorsRef.d,pi=C.wdoor[i];if(!d||pi<0)return false;const p=d.P[pi];if(p&&p.qn[0]>=p.qmax[0])return true;for(let j=0;j<cap;j++)if(j!==i&&C.wph[j]===WP.DOOR&&C.wdoor[j]===pi)return true;return false}
 // 문에서 나오는 사람(문 엔진 EXIT·LEAVE — 한 줄 길이라 못 비킴)이 내 곁(SEP+0.35 m)에서 1 s 넘게 막혀 있으면 내가 비킴(물러서기, 안 되면 옆으로 새 길) — 문 A 앞에서 내린 사람과 나오는 사람이 마주 서서 문 줄·건널목·차까지 다 멈추던 것(S2 시드 23·27)
 const YT=new Float32Array(cap);
 function yieldDoor(i,dt){const d=doorsRef.d;if(!d||C.wret[i]>0){YT[i]=0;return false}const A=d.A;let hit=false;for(let j=0;j<d.cap;j++){if(!A.alive[j]||(A.ph[j]!==5&&A.ph[j]!==6)||A.v[j]>.01)continue;d.pos(j,PY);if(Math.hypot(PY[0]-C.wx[i],PY[1]-C.wz[i])<SEP+.35){hit=true;break}}
  if(!hit){YT[i]=0;return false}YT[i]+=dt;if(YT[i]<1)return false;YT[i]=0;if(C.wph[i]===WP.GO&&canRet(i)){C.wret[i]=2.5;stat.walkYieldDoor++;return true}if(walkReplan(i,C.wph[i]===WP.BACK?-1:1,.45)){stat.walkYieldDoor++;return true}return false}
 const GOB=new Float64Array(cap),GOT=new Float64Array(cap),RB=new Uint8Array(cap);
 // 문 쪽으로 오래 못 나아가는 내린 사람(GO): 10 s 넘게 한 걸음(0.5 m)도 못 가고 내 차 몸 1.7 m 안이면 다시 차에 탐(나중에 다시 내림) · 25 s 넘으면 온 길로 차에 돌아감 — 세운 차 둘 사이에 끼어 못 나오는 사람 때문에 옆 칸 출차 차가 영영 못 떠나던 것(S2 시드 35). 문 앞 줄 기다림(길 끝 2.5 m 안)은 뺌
 function goStuck(i){if(C.wt[i]>GOB[i]+.5||K[0]<GOT[i]){GOB[i]=C.wt[i];GOT[i]=K[0];return false}const st=K[0]-GOT[i];if(st<10)return false;const e=i*WPM+C.wn[i]-1;if(Math.hypot(WPX[e]-C.wx[i],WPZ[e]-C.wz[i])<2.5)return false;
  const dd=KD[C.ty[i]];if(boxGap(C.x[i],C.z[i],C.a[i],dd.L/2,dd.hw,C.wx[i],C.wz[i])<1.7){C.wph[i]=WP.HOME;C.cycle[i]=++RB[i]>=2?2:0;/* 두 번째 다시 타면 쇼핑 포기하고 떠남(같은 사람 왔다 갔다 막기 — 검사 ⓛ, S2 시드 40) */C.shopT[i]=K[0]+8;C.wstk[i]=0;GOT[i]=K[0]+8;stat.reboard++;return true}
  if(st>25){C.wph[i]=WP.BACK;C.wret[i]=0;C.wstk[i]=0;stat.walkGiveUp++;return true}return false}
 function walkerTick(i,dt){const w=C.wph[i];if(w===WP.GO&&goStuck(i))return;if((w===WP.GO||w===WP.BACK)&&yieldDoor(i,dt)&&w===WP.GO){walkStep(i,dt,1);return}
  if(w===WP.GO&&C.wt[i]<.5&&C.wstk[i]>2&&C.wret[i]<=0){/* 막 내린 사람이 돌아오는 사람(BACK)과 차 옆에서 마주 막힘(㉢ 만차 시드101: 옆 칸 둘) → 다시 차에 탔다가 3 s 뒤 다시 내림(차 몸 1.7 m 안에서만 — 엉뚱한 곳에서 사라지지 않게) */
   let bk=false;for(let j=0;j<cap;j++)if(j!==i&&C.wph[j]===WP.BACK&&Math.hypot(C.wx[j]-C.wx[i],C.wz[j]-C.wz[i])<SEP+.3){bk=true;break}
   const dd=KD[C.ty[i]];if(bk&&boxGap(C.x[i],C.z[i],C.a[i],dd.L/2,dd.hw,C.wx[i],C.wz[i])<1.7){C.wph[i]=WP.HOME;C.cycle[i]=++RB[i]>=2?2:0;/* 두 번째 다시 타면 쇼핑 포기하고 떠남(같은 사람 왔다 갔다 막기 — 검사 ⓛ, S2 시드 40) */C.shopT[i]=K[0]+3;C.wstk[i]=0;stat.reboard++;return}}if(w===WP.GO&&C.wret[i]>0){walkStep(i,dt,1);return}/* 물러서는 중이면 문 기다림보다 먼저 */if(w===WP.GO){const e=i*WPM+C.wn[i]-1,de=Math.hypot(WPX[e]-C.wx[i],WPZ[e]-C.wz[i]);if(de>.05&&doorBusy(i)){const f=FF[C.wdoor[i]],ds=f&&f.sk?Math.hypot(f.sk[0]-C.wx[i],f.sk[1]-C.wz[i]):9;const ip=inPrioZone(C.wx[i],C.wz[i]);if(de<1.6||ds<1.4||ip){if((de<1.5||ds<1.3||ip)&&C.wt[i]>.01)walkStep0(i,dt,-1,true);else C.wv[i]=0;return}}/* 문 기다리는 사람이 '차 우선 깃발' 건널목 위에 서 있으면 뒤로 물러서서 밖에서 기다림(S2 시드 31) *//* 문 줄이 차 있으면 줄 끝 1.5 m·나오는 사람 사라지는 자리 1.3 m 밖으로 물러서서 기다림(S2 시드 1: 기다리는 사람이 나오는 사람 끝자리를 막던 맞물림) *//* 문 줄이 차 있으면 줄 끝 1.5 m 밖으로 물러서서 기다림 — 줄 머리(문 사람)가 가는 길을 비움(S1.6, 시드 18) */if(walkStep(i,dt,1)){C.wph[i]=WP.DOOR}}
  else if(w===WP.DOOR){C.wv[i]=0;const d=doorsRef.d;if(d&&d.spawnTagged(C.wdoor[i],0,i)){C.wph[i]=WP.SHOP;C.shopT[i]=-1}}
  else if(w===WP.SHOP){if(C.shopT[i]>0&&K[0]>=C.shopT[i]){const d=doorsRef.d;if(d&&d.spawnTagged(C.wdoor[i],1,i)){C.shopT[i]=-2}}}
  else if(w===WP.BACK){if(walkStep(i,dt,-1)&&!(Math.hypot(C.wx[i]-C.wax[i],C.wz[i]-C.waz[i])>1&&walkReplan(i,-1,.15))/* 길 끝이 차 옆이 아니면 차 옆까지 다시 */){C.wph[i]=WP.HOME;C.cycle[i]=2;C.shopT[i]=K[0]+1.5;stat.shopDone++}}}
 // 문 엔진이 부름: 태그 사람이 줄 끝(나타났다 사라지는 자리)에 닿음. d 0 = 로비 안으로 들어감 → 쇼핑, d 1 = 주차장으로 나옴 → 걸어서 차로
 function onDoorDone(tag,d,x,z){const i=tag;if(i<0||i>=cap)return;if(d===0){C.shopT[i]=K[0]+(opt.dwell?opt.dwell[0]+rnd()*(opt.dwell[1]-opt.dwell[0]):90+rnd()*150)}
  else{const o=i*WPM,n=C.wn[i];/* 끝점(줄 서던 자리)을 나온 자리로 바꿔 거꾸로 걸음 — 줄 자리를 다시 지나가지 않음(들어오는 사람과 안 엉킴) */if(n>=2){WPX[o+n-1]=x;WPZ[o+n-1]=z}else if(n<WPM){WPX[o+n]=x;WPZ[o+n]=z;C.wn[i]=n+1}C.wt[i]=C.wn[i]-1;C.wx[i]=x;C.wz[i]=z;C.wlo[i]=0;C.wdgT[i]=0;C.wret[i]=0;C.wstk[i]=0;C.wph[i]=WP.BACK}}
 // 문 엔진 사람 막기(문 엔진 tryTo가 부름): 차가 잡은 칸·차에서 내린 사람·건널목 차 통행권
 function extForDoors(x,z,self,ex){const d=doorsRef.d;if(!d)return carCellsAt(x,z,PR+.02,-1);let ox=x,oz=z;if(self>=0){d.pos(self,PX);ox=PX[0];oz=PX[1]}
  if(self<0?(spawnCarBlock(x,z)||(ex<0&&spawnZoneBlock(x,z))/* 이미 줄 끝에 서 있는 내린 사람이 문 사람으로 바뀌는 건 막지 않음 */):carBlock(x,z,ox,oz,-1))return true;/* self < 0 = 줄 끝에 새로 나타날 자리(ex = 그 사람이 될 내린 사람) */
  for(let j=0;j<cap;j++){if(j===ex||(C.wph[j]!==WP.GO&&C.wph[j]!==WP.BACK&&C.wph[j]!==WP.DOOR))continue;if(self<0){const a=C.wx[j]-x,b=C.wz[j]-z;if(a*a+b*b<(2*PR+.04)*(2*PR+.04))return true;continue}/* 새로 나타날 자리: 몸이 안 겹치면 됨(0.54 m) */const a=C.wx[j]-x,b=C.wz[j]-z,d1=a*a+b*b;if(d1<SEP*SEP&&d1<(C.wx[j]-ox)**2+(C.wz[j]-oz)**2+1e-9)return true}
  if(self>=0&&zebraBlock(x,z,ox,oz,0,d.A.ph[self]===5||d.A.ph[self]===6/* 문에서 나오는 사람은 '차 우선 깃발'로는 안 막음(문을 비워야 문 줄이 돎 — 깃발 세운 차는 건널목 위에 기다리는 사람이 비키길 기다리고, 그 사람은 문을 기다리고, 문은 나오는 사람을 기다리던 고리, S2 시드 31). 차가 실제로 쥔 칸은 그대로 막음 */))return true;return false}
 // 문 앞 구역을 차가 쥐고 있으면 그 안에 새로 안 나타남(나타나자마자 차 길 위 — S2)
 function spawnZoneBlock(x,z){for(let k=0;k<NZ;k++){const q=ZB[k];if(q.door===undefined||!inZebra(q,x,z,PR))continue;if((zc[k]>0&&zoneHeld(k))||(zwant[k]===2&&!(zwC[k]>=0&&zwC[k]<cap&&C.bkT[zwC[k]]>0)))return true}return false}/* 차 우선 깃발이면 새로 안 나타남(줄 끝 자리에 사람이 늘 서 있어 차가 영영 못 지나가던 일 — S2 시드 14) */
 // 문 줄 끝에 새로 나타날 자리: 움직이는 차가 잡은 칸이면 안 됨, 세운 차(PARK) 칸이면 실제 몸에서 0.1 m 떨어지면 됨(S1.6 — 문 앞 칸에 세운 차가 자기 사람을 영영 못 들여보내던 일)
 function spawnCarBlock(x,z){const r=PR+.05,i0=Math.max(0,Math.floor((x-r-g.x0)/CS)),i1=Math.min(OW-1,Math.floor((x+r-g.x0)/CS)),j0=Math.max(0,Math.floor((z-r-g.z0)/CS)),j1=Math.min(OH-1,Math.floor((z+r-g.z0)/CS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*OW+i,ow=own[c];if(ow<0)continue;const cx=Math.max(g.x0+i*CS,Math.min(g.x0+(i+1)*CS,x)),cz=Math.max(g.z0+j*CS,Math.min(g.z0+(j+1)*CS,z));if((cx-x)**2+(cz-z)**2>=r*r)continue;
   if(C.ph[ow]===PH.PARK||(yielding(ow)&&C.bkT[ow]>0)){const d=KD[C.ty[ow]];if(boxGap(C.x[ow],C.z[ow],C.a[ow],d.L/2,d.hw,x,z)>=PR+.1)continue}return true}return false}/* 비켜 주며 선 차 칸도 같음 */
 // 사람 자리 → 사람 칸(pedC)·건널목 위 사람 수(zp)
 const PCL=new Int32Array(4096);let pcN=0;
 function pedCells(){for(let k=0;k<pcN;k++)pedC[PCL[k]]=0;pcN=0;zp.fill(0);const add=(x,z)=>{const r=PR+.05;const i0=Math.max(0,Math.floor((x-r-g.x0)/CS)),i1=Math.min(OW-1,Math.floor((x+r-g.x0)/CS)),j0=Math.max(0,Math.floor((z-r-g.z0)/CS)),j1=Math.min(OH-1,Math.floor((z+r-g.z0)/CS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*OW+i;if(!pedC[c]&&pcN<PCL.length)PCL[pcN++]=c;pedC[c]=1}for(let k=0;k<NZ;k++)if(inZebra(ZB[k],x,z,PR))zp[k]++};
  for(let j=0;j<cap;j++)if(C.wph[j]===WP.GO||C.wph[j]===WP.BACK||C.wph[j]===WP.DOOR)add(C.wx[j],C.wz[j]);const d=doorsRef.d;if(d){const A=d.A;for(let j=0;j<d.cap;j++){if(!A.alive[j])continue;d.pos(j,PX);add(PX[0],PX[1])}}}
 // 칸 드나들기 미리 셈(warm): 처음 고르는 칸의 validate0(드나들기 길 찾기)이 차가 나타나는 틱에 몰려 한 틱 85~150 ms 튀었음 → 틱마다 남는 시간 0.5 ms 안에서 칸 하나씩 미리(결과는 칸마다 한 번 셈이라 같음)
 let warmK=0;const NOW=typeof performance!=='undefined'?()=>performance.now():()=>Date.now();
 function warm(){if(warmK>=ST.length)return;const t0=NOW();while(warmK<ST.length&&NOW()-t0<.5){const k=warmK++;if(ST[k].lane&&ST[k].man<0)validate(k)}}
 function tick(dt){K[0]+=dt;warm();pedCells();
  for(let z=0;z<NZ;z++){/* 오래 기다린 깃발: 요청이 1 s 끊기면 풂 */if(zwant[z]===1&&(zp[z]>0||K[0]-zreqP[z]>1))zwant[z]=0;if(zwant[z]===2&&K[0]-zreqC[z]>1)zwant[z]=0;/* 차 우선 깃발은 차 요청이 1 s 끊기면 풂(그 뒤엔 잡은 칸 zoneHeld가 사람을 막음) — 예전엔 다른 차가 칸을 쥐고 있으면 영영 안 풀림(S1.6) */
   if(zwP[z]>=0&&K[0]-zreqP[z]>.5)zwP[z]=-1;if(zwP[z]>=0&&K[0]-zwP[z]>PED_T&&zwant[z]===0)zwant[z]=1}
  spawnTry();for(let i=0;i<cap;i++)carTick(i,dt);for(let i=0;i<cap;i++)walkerTick(i,dt);
  let n=0;for(let i=0;i<cap;i++)if(C.ph[i])n++;if(n>stat.maxCars)stat.maxCars=n}
 const KT=new Float64Array(1);
 function step(dt){if(!(dt>0))return;KT[0]+=Math.min(dt,1);while(KT[0]>=AI.TICK){KT[0]-=AI.TICK;tick(AI.TICK)}}
 // 그림(어댑터 7메서드만 — S0 ②): 차 = setPose(가운데, 높이) · setDrive(부호 있는 속도, 앞바퀴 각) · flush() 인자 없음. 차종·색은 attach(층 묶음, adSpec)로 넘긴 표(adSpec.ty·col — 엔진이 고쳐 쓰는 배열)를 어댑터가 읽음.
//  앞바퀴 각(S0 ③): yaw(+z = 0)는 a(x축 기준)와 거꾸로 돎 → 바퀴 = −atan(2·wb·k)(wb = 바퀴 축 반거리, k = 앞으로 갈 때 곡률). 뒤로 갈 때도 같은 바퀴 각(차가 반대로 돎).
//  사람(S0 ①): 내린 사람 id = 문 엔진 정원(POFF) + 차 번호 → 문 사람 0..POFF−1과 안 겹침. 공유 사람 어댑터 flush는 여기서 틀마다 1번(setDoors가 문 엔진 flush를 미룸).
 function flush(ad,pad){if(ad){for(let i=0;i<cap;i++){if(!C.ph[i])continue;ad.setPose(i,C.x[i],C.y[i],C.z[i],Math.atan2(Math.cos(C.a[i]),Math.sin(C.a[i])));
   const o=i*NMAX,dir=(BD[o+C.ix[i]]||1)*(C.bkg[i]?-1:1);ad.setDrive(i,dir*C.v[i],-Math.atan(2*KD[C.ty[i]].wb*C.k[i]))}ad.flush()}
  if(pad){const off=POFF[0];for(let i=0;i<cap;i++){const w=C.wph[i];if(w!==WP.GO&&w!==WP.BACK&&w!==WP.DOOR)continue;pad.setPose(off+i,C.wx[i],0,C.wz[i],C.wyaw[i]);pad.setWalk(off+i,C.wv[i],C.wwalk[i])}pad.flush()}}
 const POFF=new Int32Array(1);const adSpec={cap,kinds:KD,ty:C.ty,col:C.col};
 function busy(){for(let i=0;i<cap;i++)if(C.ph[i])return true;return false}
 // 전 칸 점검(S0 합격 출력 — 차가 하나도 없을 때만): 칸마다 드나들기(후진/앞으로)·나가는 길·내린 사람이 로비 문 줄까지 걸어갈 수 있나
 function validateAll(){if(busy())return null;const t0=Date.now();let man1=0,man2=0,no=0,exit=0,walk=0,walkTry=0,doorN=0;const bad=[];
  for(let k=0;k<ST.length;k++){const m=validate(k);if(m===1)man1++;else if(m===2)man2++;else{no++;if(bad.length<12)bad.push(k);continue}if(doorStall(k)){doorN++;continue}if(exitOK(k))exit++;
   if(FF.some(Boolean)){walkTry++;const st=ST[k];let ok=false;for(const side of [1,-1]){if(ok)break;const lx=st.f[1]*side,lz=-st.f[0]*side;for(const fwd of [.45,.75,1.05]){const x=st.c[0]+st.f[0]*(st.dep/2+fwd)+lx*(st.wid/2-.45),z=st.c[1]+st.f[1]*(st.dep/2+fwd)+lz*(st.wid/2-.45);
     const ii=Math.floor((x-g.x0)/g.cs),jj=Math.floor((z-g.z0)/g.cs);if(ii<0||jj<0||ii>=GW||jj>=GH||!walkC(g.code[jj*GW+ii]))continue;if(walkPath(0,x,z)){ok=true;break}}}C.wn[0]=0;if(ok)walk++}}
  return{doorN,stalls:ST.length,withLane:ST.filter(q=>q.lane).length,ok:man1+man2,back:man1,fwd:man2,none:no,badStalls:bad,exitRoute:exit,walkTry,walkReach:walk,ms:Date.now()-t0}}
 return{_dbg:{walkReplan,zwant,zwC,zreqC,yielding,zoneHeld,walkStep0,gridBad,buildOut,route,exitOK,walkOK,carCellsAt,carBlock,personBlocked,zebraBlock,wpAt,advT,bodyHitAny},lastWhy:LW,lastWho:LWO,validateAll,DBG,S,C,ST,KD,LN,TURN,ARR,DEP,ZB,PH,WP,stat,tick,step,flush,busy,cap,adSpec,get pplOffset(){return POFF[0]},setDoors,onDoorDone,extForDoors,validate,
  own,OW,OH,CS,conf,zOf,zc,zp,BX,BZ,BN,BF,BS,NMAX,F:{NOH:F_NOH,HOLD:F_HOLD,MAN:F_MAN,CUSP:F_CUSP},
  stop(){spawnOn=false},get t(){return K[0]},get spawnOn(){return spawnOn},
  info(){let ph=[0,0,0,0];for(let i=0;i<cap;i++)ph[C.ph[i]]++;return{t:+K[0].toFixed(1),cars:ph[1]+ph[2]+ph[3],in:ph[1],park:ph[2],out:ph[3],...stat,turns:TURN.length,arr:ARR.length,dep:DEP.length,stalls:ST.length,lanes:ST.filter(s=>s.lane).length}}}}

// ---------- 더미 차 그림(7메서드): 몸통 상자(1번) + 바퀴(1번) — 그리기 2. 차종·색 = attach(층, spec)의 spec.ty·spec.col(엔진 배열을 읽기만) ----------
function dummyCarAdapter(T3,cap){cap=cap||20;let body=null,wh=null,grp=null,SP=null;const TT=new Float64Array(1);const seen=new Uint8Array(cap),M=new T3.Matrix4(),M2=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),V=new T3.Vector3(),SC=new T3.Vector3(),Z=new T3.Matrix4().makeScale(0,0,0),CC=new T3.Color();
 const kind=new Int8Array(cap).fill(-1),colr=new Int8Array(cap).fill(-1),roll=new Float32Array(cap),steer=new Float32Array(cap),spd=new Float32Array(cap);const PX=new Float32Array(cap*4);
 const PAL=['#e9e7e2','#c9ccd0','#8d9399','#2a2d31','#1c1d20','#3a4a6a','#7a2a2a','#5d6b5a'];
 const geo=(()=>{/* 단위 상자 두 개(아래 몸통·위 유리칸) — x 폭 1, z 길이 1, 높이 = 1(차 높이 비율) */const a=new T3.BoxGeometry(1,.52,1).toNonIndexed();a.translate(0,.42,0);const b=new T3.BoxGeometry(.86,.4,.55).toNonIndexed();b.translate(0,.86,-.04);
  const n=a.attributes.position.count+b.attributes.position.count;const p=new Float32Array(n*3),nr=new Float32Array(n*3),cl=new Float32Array(n*3);let o=0;for(const [q,c] of [[a,1],[b,.35]]){p.set(q.attributes.position.array,o*3);nr.set(q.attributes.normal.array,o*3);for(let k=0;k<q.attributes.position.count;k++){cl[(o+k)*3]=cl[(o+k)*3+1]=cl[(o+k)*3+2]=c}o+=q.attributes.position.count;q.dispose()}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(nr,3));g.setAttribute('color',new T3.BufferAttribute(cl,3));g.computeBoundingSphere();return g})();
 const wgeo=new T3.BoxGeometry(.22,1,1);/* 바퀴: 폭 0.22, 지름 1(크기로 맞춤) */
 const mat=new T3.MeshLambertMaterial({color:0xffffff,vertexColors:true}),wmat=new T3.MeshLambertMaterial({color:0x17181a});
 const KD=[[4.75,1.85,1.45,1.42,.32],[4.7,1.9,1.75,1.4,.36],[3.6,1.6,1.5,1.18,.28],[5.1,1.95,1.95,1.6,.34]];
 return{
  attach(floorGroup,spec){grp=floorGroup;SP=spec||null;body=new T3.InstancedMesh(geo,mat,cap);body.name='ai_cars';body.frustumCulled=false;wh=new T3.InstancedMesh(wgeo,wmat,cap*4);wh.name='ai_wheels';wh.frustumCulled=false;
   for(let i=0;i<cap;i++){body.setMatrixAt(i,Z);body.setColorAt(i,CC.set('#ffffff'));for(let k=0;k<4;k++)wh.setMatrixAt(i*4+k,Z)}body.instanceMatrix.needsUpdate=true;wh.instanceMatrix.needsUpdate=true;grp.add(body);grp.add(wh)},
  setDoor(){},setWalk(){},
  setPose(id,x,y,z,yaw){if(!body||id<0||id>=cap)return;seen[id]=1;PX[id*4]=x;PX[id*4+1]=y;PX[id*4+2]=z;PX[id*4+3]=yaw},
  setDrive(id,mps,st){if(id<0||id>=cap)return;spd[id]=mps;steer[id]=st},
  flush(){if(!body)return;const now=(typeof performance!=='undefined'?performance.now():Date.now())/1000,dt=TT[0]?Math.min(.1,now-TT[0]):1/60;TT[0]=now;let recol=false;
   for(let i=0;i<cap;i++){if(!seen[i]){body.setMatrixAt(i,Z);for(let k=0;k<4;k++)wh.setMatrixAt(i*4+k,Z);continue}seen[i]=0;
    if(SP){const ty=SP.ty[i],col=SP.col[i];if(kind[i]!==ty||colr[i]!==col){kind[i]=ty;colr[i]=col;body.setColorAt(i,CC.set(PAL[col%PAL.length]));recol=true}}const d=KD[Math.max(0,kind[i])];
    const x=PX[i*4],y=PX[i*4+1],z=PX[i*4+2],yaw=PX[i*4+3];E.set(0,yaw,0);Q.setFromEuler(E);V.set(x,y+.02,z);SC.set(d[1],d[2],d[0]);M.compose(V,Q,SC);body.setMatrixAt(i,M);
    roll[i]+=spd[i]*dt/d[4];for(let k=0;k<4;k++){const fr=k<2?1:-1,sd=k%2?1:-1;const lx=sd*(d[1]/2-.12),lz=fr*d[3];/* 차 안 좌표 */const c=Math.cos(yaw),s=Math.sin(yaw);V.set(x+lx*c+lz*s,y+d[4],z-lx*s+lz*c);E.set(roll[i],yaw+(fr>0?steer[i]:0),0,'YXZ');Q.setFromEuler(E);SC.set(1,d[4]*2,d[4]*2);M2.compose(V,Q,SC);wh.setMatrixAt(i*4+k,M2)}}
   if(recol)body.instanceColor.needsUpdate=true;body.instanceMatrix.needsUpdate=true;wh.instanceMatrix.needsUpdate=true},
  dispose(){for(const o of [body,wh])if(o){if(grp)grp.remove(o);o.dispose()}body=wh=null;grp=null}}}

// 녹화 재생(S4): tools/dept_ai_rec.js가 쓴 CSV(id,t,x,y,z,yaw,speed,steer,phase,kind,color)를 읽어 아무 시각 t의 차를 어댑터로 넘김(엔진 없이 그림 시험 — ChatGPT 판).
//  rp = DEPT_AI_CAR.replay(글) → rp.at(t, 어댑터): 그 시각에 있는 차마다 setPose(가운데)·setDrive(속도, 앞바퀴) 뒤 flush(). 앞뒤 줄 사이는 곧게 이음(yaw는 짧은 쪽으로), 줄 사이가 1.5칸 넘게 비면 따로 된 차(그 사이엔 없음).
//  rp.t0·rp.t1 = 처음·끝 시각, rp.kind(id)·rp.color(id) = 마지막 본 차종·색.
function replay(txt){const tr=new Map();let t0=1e18,t1=-1e18,dtMin=1e9;
 for(const ln of txt.split('\n')){if(!ln||ln[0]==='#'||ln[0]==='i')continue;const v=ln.split(',').map(Number);const id=v[0];let a=tr.get(id);if(!a){a=[];tr.set(id,a)}if(a.length){const d=v[1]-a[a.length-1][1];if(d>1e-9&&d<dtMin)dtMin=d}a.push(v);if(v[1]<t0)t0=v[1];if(v[1]>t1)t1=v[1]}
 const gap=1.5*(dtMin<1e9?dtMin:.1);const W=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
 return{t0,t1,ids:[...tr.keys()],kind:id=>{const a=tr.get(id);return a?a[a.length-1][9]:-1},color:id=>{const a=tr.get(id);return a?a[a.length-1][10]:0},
  at(t,ad){for(const [id,a] of tr){let lo=0,hi=a.length-1;if(t<a[0][1]-1e-6||t>a[hi][1]+1e-6)continue;while(hi-lo>1){const m=(lo+hi)>>1;if(a[m][1]<=t)lo=m;else hi=m}
    let p=a[lo],q=a[hi];if(t<=p[1]+1e-6)q=p;else if(t>=q[1]-1e-6)p=q;else if(q[1]-p[1]>gap)continue;const u=q===p?0:(t-p[1])/(q[1]-p[1]);
    ad.setPose(id,p[2]+(q[2]-p[2])*u,p[3]+(q[3]-p[3])*u,p[4]+(q[4]-p[4])*u,p[5]+W(q[5]-p[5])*u);if(ad.setDrive)ad.setDrive(id,p[6]+(q[6]-p[6])*u,p[7]+(q[7]-p[7])*u)}if(ad.flush)ad.flush()}}}
const API={create,dubins,obb,dummyCarAdapter,replay,KD,ENV};
if(AI)AI.car=API;G.DEPT_AI_CAR=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
// 직접 돌리면 점검표: node dept_ai_car.js [층=B5] — 초기화 ms(차 엔진·문 엔진·흐름장) + 전 칸 드나들기 성공률·나가는 길·보행 도달
if(typeof require==='function'&&typeof module!=='undefined'&&require.main===module){const fs=require('fs'),path=require('path');global.window=global;const R0=__dirname;const T=require(R0+'/vendor/three.min.js');const DB=require(R0+'/dept_build.js');
 const n=process.argv[2]||'B5';eval(fs.readFileSync(R0+'/dept/'+n+'.js','utf8'));const F=G.DEPT_FLOORS[n];const nav=DB.build(T,F,{navOnly:false}).nav;const S=AI.spec(nav,F);
 const t0=Date.now();const E=create(S,{seed:1,cap:20});const t1=Date.now();if(!E){console.log(n,'차 자료 없음');process.exit(1)}const D=AI.create(S,{seed:1,cap:48,ext:E.extForDoors,onDone:E.onDoorDone});const t2=Date.now();E.setDoors(D);const t3=Date.now();
 const v=E.validateAll();const ini=t3-t0;
 console.log(`== ${n} 차 엔진 점검: 흐름장 초기화 ${t3-t2} ms ${t3-t2<150?'O':'X'}(<150 ms) · 전체 첫 생성 ${ini} ms (차 ${t1-t0} · 문 ${t2-t1} · 흐름장 ${t3-t2}) · 회전 ${E.TURN.length} · 들어오는 램프 ${E.ARR.length} · 나가는 램프 ${E.DEP.length}`);
 console.log(`  칸 ${v.stalls}(앞 차로 있음 ${v.withLane}) · 드나들기 됨 ${v.ok} (${(100*v.ok/v.stalls).toFixed(1)}%: 후진 ${v.back} · 앞으로 ${v.fwd}) · 안 됨 ${v.none}${v.badStalls.length?' 예: '+v.badStalls.join(','):''} · 점검 ${v.ms} ms`);
 console.log(`  문 앞 칸(손님 차 안 줌) ${v.doorN}`);console.log(`  나가는 길 있음 ${v.exitRoute}/${v.ok-v.doorN} · 내린 사람 로비 문 줄까지 감 ${v.walkReach}/${v.walkTry} (${v.walkTry?(100*v.walkReach/v.walkTry).toFixed(1):0}%)`)}
})(typeof window!=='undefined'?window:globalThis);
