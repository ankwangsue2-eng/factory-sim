// B2 발렛(dept_ai_valet.js) — 2026-12-15 본계정(dept:ai, 14차 회의 단계 표 9번). 새 파일 — 차 엔진(dept_ai_car.js·dept_ai_core.js)은 안 건드림(차 4종 치수만 읽음).
// 무엇: 지하 2층 발렛 8대(기사 2명, 후진 주차, 발렛 장부). 손님 차가 들어오는 램프(IN, 1층 높이 맵 끝)에서 나타나 → B2 남쪽 띠 '맡김 문'(라운지 남문 315.1,−4) 앞에 섬 →
//  손님 내림(운전석 = 왼쪽 문) → 라운지 → EV 홀(포털)로 쇼핑 감 · 기사(대기실 B2-10에서 걸어 나옴)가 타고 → 발렛 칸 지나쳐 멈춘 뒤 후진으로 넣음 → 내려 대기실로 걸어 돌아감.
//  손님이 EV 홀로 돌아와 접수대에서 차 부름(같은 차 두 번 부름은 장부가 거절) → 라운지에서 기다림 · 기사가 걸어가 타고 앞으로 빼서 → 일방통행 고리 → 북쪽 띠 '찾음 문'(라운지 북문 315.1,−32.6) 앞 →
//  기사 내림 · 손님 타고 → 나가는 램프(OUT, 1층 높이 맵 끝)로 나가 사라짐.
// 길: 일방통행(park.oneway: 서쪽 x 299.1 북행 · 북쪽 z −69.5 동행 · 동쪽 x 340.4 남행 · 남쪽 z 49.2 서행)을 따르는 꺾은선 + 모서리 원호(R 5 m, 최소 회전 반경 4.5 m 이상).
//  칸 드나들기 = 칸에서 앞으로 빠지는 길(곧게 → 원호 → 차로)을 거꾸로 = 후진 넣기(지나쳐 선 점 = 꺾이는 점, 0.8 s 섬).
// 서로 안 부딪치는 법: 0.5 m 점유판(칸 가운데가 몸+0.3 m 상자 안이면 그 칸 — 두 몸이 닿으면 겹친 띠 0.6 m > 칸 0.5 m라 꼭 같은 칸을 잡음). 차는 몸(+0.3 m) + 앞으로 갈 길(멈출 거리 + 2 m)을 한꺼번에 잡아야만 감. 칸 드나들기는 통째로(지나쳐 멈출 점 10 m 앞에서 후진 길까지 다).
//  1 s 넘게 못 잡으면 앞 길을 놓음(몸만) — 서로 기다림 풀기. 사람(기사·손님)이 걸리면 차가 섬, 사람은 움직이는 차가 잡은 칸·차 몸에 안 들어감.
// 장부(LEDGER): 표 번호·차·칸·상태(0 들어오는 중 1 맡김 앞 2 주차하러 감 3 보관 4 부름 5 꺼내 옴 6 찾음 앞 7 나감 8 끝)·시각. 같은 차 두 번 부름 = 거절(stat.dupRefused) — 받아 준 부름은 표마다 1번.
// 기사 = 정확히 2명(D0·D1). 기사가 모는 차 ≤ 2(stat.drvMax).
// 그림: flush(carAd, pplAd) — 차 setPose(가운데, 층 높이 기준 y, yaw)·setDrive(부호 속도, 앞바퀴 각)·flush · 사람 setPose·setWalk·flush(어댑터 7메서드, Zero-GC).
// 켜기: 아직 화면에 안 붙임(2차 합치기 때 팀장). 검사: node tools/dept_ai_valet_check.js.
(function(G){'use strict';
const DIMS=(G.CARMODELS&&G.CARMODELS.DIM)||(typeof require==='function'?(()=>{try{return require('./car_models.js').DIM}catch(e){return null}})():null)||[{L:4.75,W:1.85,wb:1.42},{L:4.7,W:1.9,wb:1.4},{L:3.6,W:1.6,wb:1.18},{L:5.1,W:1.95,wb:1.6}];
const R_TURN=5,DS=.1,V_LANE=2.8,V_RAMP=2.8,V_MAN=1.3,V_REV=.9,ACC=1.2,DEC=2.0,ALAT=1.1,CUSP_T=.8,MARG=.3,GC=.5,W_V=1.2,BODY=.25;
const VALET_STALLS=[113,114,115,116,117,118,119,120];/* 북쪽 동행 차로(z −69.5) 아래 한 줄(북쪽으로 열림) — 서쪽 줄(17~20)은 빠져나온 뒤 북행 차로 끝 모서리(−69.5)를 넘어가 되돌아가야 해서 뺌 */
const D_PT=[315.1,-1.6,Math.PI],U_PT=[313.5,-34.8,Math.PI];/* 맡김·찾음 차 가운데·방향(a = 진행 방향각, +x = 0, 서쪽 = π) */
const WAIT_ROOM=[324.35,-21.5],LOUNGE_DOOR_S=[315.11,-4],LOUNGE_DOOR_N=[315.11,-32.6],EV_HALL=[320.5,-9.5]/* 문 가운데 — 나타나는 자리는 −1.3 m(라운지 안) */,DESK=[305,-27.3]/* 접수대(찾음 문 쪽) 앞 */,SEATS=[[308,-13],[310,-13],[312,-13],[308,-9],[310,-9],[312,-9],[306,-22],[306,-24.5]];/* 라운지 기다리는 자리(차마다 하나) */
// ---- 길(가운데 자리 표본 DS 간격): X,Z,A(진행 방향이 아닌 '차 앞 방향'),K(곡률),Y(층 기준 높이),GEAR(+1 앞 −1 뒤) ----
function mkPath(){return{X:[],Z:[],A:[],K:[],Y:[],GR:[],S:[],MAN:[],stops:[]}}
function push(P,x,z,a,k,y,gr,man){const n=P.X.length;if(n){const d=Math.hypot(x-P.X[n-1],z-P.Z[n-1])+Math.abs(y-P.Y[n-1])*0;P.S.push(P.S[n-1]+d)}else P.S.push(0);P.X.push(x);P.Z.push(z);P.A.push(a);P.K.push(k);P.Y.push(y);P.GR.push(gr);P.MAN.push(man?1:0)}
// 꺾은선 + 모서리 원호(반지름 R, 모자라면 줄임) → 앞으로 가는 표본
function fillet(pts,R,out,y,man){const n=pts.length;const seg=[];for(let i=0;i+1<n;i++){const dx=pts[i+1][0]-pts[i][0],dz=pts[i+1][1]-pts[i][1],L=Math.hypot(dx,dz);seg.push([dx/L,dz/L,L])}
 const tr=new Array(n).fill(0),rr=new Array(n).fill(0);for(let i=1;i<n-1;i++){const a=seg[i-1],b=seg[i];const c=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]));const th=Math.acos(c);if(th<1e-3)continue;let r=R;let t=r*Math.tan(th/2);const lim=Math.min(a[2]*(i===1?1:.5),b[2]*(i===n-2?1:.5));if(t>lim){t=lim;r=t/Math.tan(th/2)}tr[i]=t;rr[i]=r}
 let cx=pts[0][0],cz=pts[0][1];const emit=(x,z,a,k)=>push(out,x,z,a,k,y,1,man);
 for(let i=0;i+1<n;i++){const [ux,uz,L]=seg[i];const s0=i===0?0:tr[i],s1=L-tr[i+1];const a=Math.atan2(uz,ux);
  for(let s=s0;s<=s1+1e-9;s+=DS)emit(pts[i][0]+ux*s,pts[i][1]+uz*s,a,0);
  if(i+1<n-1&&tr[i+1]>0){const b=seg[i+1];const r=rr[i+1];const cr=ux*b[1]-uz*b[0];const sg=cr>0?1:-1;/* 왼쪽(+)·오른쪽 */const px=pts[i+1][0]-ux*tr[i+1],pz=pts[i+1][1]-uz*tr[i+1];const ox=px-uz*r*sg*-1,oz=pz+ux*r*sg*-1;
   /* 원 가운데 = 시작점에서 진행 방향 직각(돌아가는 쪽) */const nx=-uz*sg,nz=ux*sg;const ccx=px+nx*r,ccz=pz+nz*r;const a0=Math.atan2(pz-ccz,px-ccx);const th=Math.acos(Math.max(-1,Math.min(1,ux*b[0]+uz*b[1])));const m=Math.max(2,Math.ceil(th*r/DS));
   for(let j=1;j<m;j++){const ang=a0+sg*th*j/m;const x=ccx+Math.cos(ang)*r,z=ccz+Math.sin(ang)*r;emit(x,z,Math.atan2(uz,ux)+sg*th*j/m,sg/r)}}}
 const L=pts[n-1];if(Math.hypot(out.X[out.X.length-1]-L[0],out.Z[out.Z.length-1]-L[1])>1e-3)emit(L[0],L[1],Math.atan2(seg[n-2][1],seg[n-2][0]),0);return out}
function append(P,Q,gear,man){/* Q 표본을 P 뒤에(기어 바꿈 가능) — Q가 거꾸로면 gear −1 */for(let i=0;i<Q.X.length;i++){if(P.X.length&&i===0&&Math.hypot(Q.X[0]-P.X[P.X.length-1],Q.Z[0]-P.Z[P.Z.length-1])<1e-3&&P.GR[P.GR.length-1]===gear)continue;push(P,Q.X[i],Q.Z[i],Q.A[i],Q.K[i],Q.Y[i],gear,man!=null?man:Q.MAN[i])}return P}
function reversed(Q){const R_=mkPath();for(let i=Q.X.length-1;i>=0;i--)push(R_,Q.X[i],Q.Z[i],Q.A[i],-Q.K[i],Q.Y[i],-1,1);return R_}
// ---- 만들기 ----
function create(F,nav,opt){opt=opt||{};const seed=opt.seed||1;let S_=seed*2654435761%2147483647||7;const rnd=()=>(S_=S_*48271%2147483647)/2147483647;
 const P_=F.park,FY=F.y;const {W,H,cs,x0,z0}=nav;const DRV=nav.drive,code=nav.code;
 const dAt=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?0:DRV[j*W+i]};
 const NCAR=opt.cars||8,KIND=[0,1,0,3,2,1,0,1];/* 차 4종 섞음(세단·SUV·경차·큰 차) */
 // 칸
 const ST=VALET_STALLS.map(i=>{const p=P_.stalls[i].p[0];const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);const b=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];const west=b[1]-b[0]>b[3]-b[2];return{i,b,west,car:-1,cx:(b[0]+b[1])/2,cz:(b[2]+b[3])/2}});
 // 램프 표본(3D 점 → 층 기준 y)
 const ramp=id=>{const r=P_.rampList.find(q=>q.id===id);const Q=mkPath();for(let i=0;i<r.pts.length;i++){const p=r.pts[i],q=r.pts[Math.min(i+1,r.pts.length-1)],o=r.pts[Math.max(i-1,0)];const L=Math.hypot(p[0]-q[0],p[1]-q[1])||1e-9;const n=Math.max(1,Math.ceil(L/DS));const a=Math.atan2(q[1]-o[1],q[0]-o[0]);if(i===r.pts.length-1){push(Q,p[0],p[1],a,0,p[2]-FY,1,0);break}for(let j=0;j<n;j++){const u=j/n;push(Q,p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,Math.atan2(q[1]-p[1],q[0]-p[0]),0,p[2]+(q[2]-p[2])*u-FY,1,0)}}return Q};
 const IN=ramp('IN'),OUT=ramp('OUT');
 // 칸 드나들기(차 종류마다 길이가 달라 차마다 만듦): 칸 안 가운데 → 앞으로 빠지는 길
 function exitPath(st,dim){const L2=dim.L/2;const Q=mkPath();
  /* 차 끝이 칸을 거의 다 빠진 뒤(칸 앞선 − 0.8 m) 돌기 시작 — 옆 칸 차로 앞이 휘지 않게. 돌아 나간 차로 = 칸 반대쪽 가장자리(+0.2 m) */
  if(st.west){/* 서쪽 줄: 차 앞 +x(차로 쪽), 뒤 범퍼 = 칸 뒤 + 0.3 m */const cx=st.b[0]+.5+L2/* 칸 뒤 기둥(289.6) 비킴 */,cz=st.cz,xm=303.6-dim.W/2-.2,R=Math.max(4.5,Math.min(R_TURN,xm-(st.b[1]+L2-.8)));fillet([[cx,cz],[xm,cz],[xm,cz-R-2.5]],R,Q,0,1)}
  else{/* 북쪽 차로 아래 줄: 차 앞 −z(북, 차로 쪽) */const cz=st.b[3]-.65-L2/* 칸 뒤 벽 띠(z −60 줄) 비킴 */,cx=st.cx,zm=-74+dim.W/2+.2,R=Math.max(4.5,Math.min(R_TURN,(st.b[2]-L2+.8)-zm));fillet([[cx,cz],[cx,zm],[cx+R+2.5,zm]],R,Q,0,1)}return Q}
 const LOOP_TO_U=[[340.4,-69.5],[340.4,-45],[319,-45],[319,-34.8],[U_PT[0],U_PT[1]]];
 function routeArrive(){const P=mkPath();append(P,IN,1,0);const e=[IN.X[IN.X.length-1],IN.Z[IN.Z.length-1]];append(P,fillet([e,[e[0],-37.5],[340.4,-37.5],[340.4,-1.6],[D_PT[0],D_PT[1]]],R_TURN,mkPath(),0,0),1,0);return P}
 function routePark(st,dim){const P=mkPath();const X=exitPath(st,dim);const cusp=[X.X[X.X.length-1],X.Z[X.Z.length-1]];
  const pts=st.west?[[D_PT[0],D_PT[1]],[299.0,-1.6],cusp]:[[D_PT[0],D_PT[1]],[299.0,-1.6],[299.0,-69.5],cusp];append(P,fillet(pts,R_TURN,mkPath(),0,0),1,0);
  /* 지나쳐 멈출 점 10 m 앞부터 = 칸 드나들기(통째로 잡음) */const n=P.X.length;for(let i=n-1;i>=0&&P.S[n-1]-P.S[i]<10;i--)P.MAN[i]=1;append(P,reversed(X),-1,1);return P}
 function routeFetch(st,dim){const P=mkPath();const X=exitPath(st,dim);append(P,X,1,1);const e=[X.X[X.X.length-1],X.Z[X.Z.length-1]];const pts=st.west?[e,[299.0,-69.5],...LOOP_TO_U]:[e,...LOOP_TO_U];append(P,fillet(pts,R_TURN,mkPath(),0,0),1,0);
  /* 빠져나온 뒤 4 m까지 통째로 */let s0=-1;for(let i=0;i<P.X.length;i++){if(!P.MAN[i]){if(s0<0)s0=P.S[i];if(P.S[i]-s0<4)P.MAN[i]=1}}return P}
 function routeLeave(){const P=mkPath();append(P,fillet([[U_PT[0],U_PT[1]],[299.6,-34.8],[299.6,-85.9],[OUT.X[0],OUT.Z[0]]],R_TURN,mkPath(),0,0),1,0);append(P,OUT,1,0);return P}
 // ---- 길 검사(차 몸이 벽·기둥에 안 닿음 — 층 높이 표본만) ----
 function bodyCells(x,z,a,hl,hw,cb){/* 0.5 m 점유판 칸 — 차 몸 상자(hl·hw) 덮는 칸 */const c=Math.cos(a),s=Math.sin(a);const ex=Math.abs(c)*hl+Math.abs(s)*hw,ez=Math.abs(s)*hl+Math.abs(c)*hw;const i0=Math.floor((x-ex-gx0)/GC),i1=Math.floor((x+ex-gx0)/GC),j0=Math.floor((z-ez-gz0)/GC),j1=Math.floor((z+ez-gz0)/GC);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||j<0||i>=GW||j>=GH)continue;const px=gx0+(i+.5)*GC-x,pz=gz0+(j+.5)*GC-z;const u=px*c+pz*s,v=-px*s+pz*c;if(Math.abs(u)<=hl&&Math.abs(v)<=hw)cb(j*GW+i)}}
 const gx0=x0,gz0=z0,GW=Math.ceil(W*cs/GC),GH=Math.ceil(H*cs/GC);
 function wallHit(x,z,a,hl,hw){const c=Math.cos(a),s=Math.sin(a);for(let u=-hl;u<=hl+1e-6;u+=.2)for(let v=-hw;v<=hw+1e-6;v+=.2){if(dAt(x+c*u-s*v,z+s*u+c*v)===0)return true}return false}
 function checkPath(P,dim,st){let bad=0,first=null;for(let i=0;i<P.X.length;i+=3){if(P.Y[i]>.5)continue;if(wallHit(P.X[i],P.Z[i],P.A[i],dim.L/2,dim.W/2)){bad++;if(!first)first=[P.X[i].toFixed(1),P.Z[i].toFixed(1)]}}return{bad,first}}
 // ---- 점유판 ----
 const OWN=new Int16Array(GW*GH).fill(-1),PPL=new Uint8Array(GW*GH),LOOKG=new Int16Array(GW*GH).fill(-1);
 // ---- 차 ----
 const CAP=NCAR;const C={ph:new Uint8Array(CAP)/* 0 없음 1 있음 */,st:new Uint8Array(CAP)/* 장부 상태 */,kind:new Uint8Array(CAP),stall:new Int8Array(CAP).fill(-1),x:new Float32Array(CAP),z:new Float32Array(CAP),y:new Float32Array(CAP),a:new Float32Array(CAP),v:new Float32Array(CAP),s:new Float32Array(CAP),i:new Int32Array(CAP),gear:new Int8Array(CAP),k:new Float32Array(CAP),pause:new Float32Array(CAP),blk:new Float32Array(CAP),man:new Uint8Array(CAP),drv:new Int8Array(CAP).fill(-1)/* 모는 사람: 0·1 기사, 2 손님, −1 빈 차 */,move:new Uint8Array(CAP),col:new Float32Array(CAP),by:new Int16Array(CAP).fill(-1)/* 막은 것(차 번호, −2 사람) */};
 const ROUTE=new Array(CAP).fill(null),CELLS=[];for(let c=0;c<CAP;c++)CELLS.push(new Int32Array(4096));const NC=new Int32Array(CAP);
 const dimOf=c=>DIMS[C.kind[c]];
 // ---- 사람: 기사 2(0·1) + 손님 차마다 1(2+c) ----
 const NP=2+CAP;const Pp={on:new Uint8Array(NP),x:new Float32Array(NP),z:new Float32Array(NP),yaw:new Float32Array(NP),v:new Float32Array(NP),walk:new Float32Array(NP),pi:new Int32Array(NP),job:new Int8Array(NP)/* 기사: 맡은 차 */,st:new Uint8Array(NP),t:new Float64Array(NP),blk:new Float32Array(NP)};const PATH=new Array(NP).fill(null);
 // 걷는 길: 0.25 m 격자(걷는 칸·직원 칸·차로·칸) BFS + 곧게 보이는 점만(사람 몸 0.25 m 들어가는 칸)
 const WOK=new Uint8Array(W*H);for(let k=0;k<W*H;k++){const c=code[k];WOK[k]=(c===2||c===5||c===6||c===7||c===8||DRV[k]>0)?1:0}
 for(const d of nav.doors||[]){if(d.skip||!d.dir)continue;const ax=d.dir,nx=-ax[1],nz=ax[0],hw=d.w/2-.1;for(let u=-hw;u<=hw;u+=cs/2)for(let v=-.6;v<=.6;v+=cs/2){const x=d.p[0]+ax[0]*u+nx*v,z=d.p[1]+ax[1]*u+nz*v;const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i>=0&&j>=0&&i<W&&j<H&&code[j*W+i]!==1)WOK[j*W+i]=1}}
 for(const st of ST){/* 발렛 칸 안쪽(열린 쪽에서 1.6 m 넘게 깊은 곳)은 걷는 길 아님 — 차 사이 0.8 m 틈으로 깊이 들어가 둘이 마주 막히던 것 */for(let z=st.b[2];z<=st.b[3];z+=cs/2)for(let x=st.b[0];x<=st.b[1];x+=cs/2){const deep=st.west?x<st.b[1]-1.6:z>st.b[2]+1.6;if(!deep)continue;const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i>=0&&j>=0&&i<W&&j<H)WOK[j*W+i]=0}}
 const FIT=new Uint8Array(W*H);for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(!WOK[k])continue;let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!WOK[k+b*W+a]){ok=0;break}FIT[k]=ok}
 const kAt=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};
 function snapW(x,z,lv){/* 걷는 칸(차 몸 밖) 가장 가까운 */let b=-1,bd=1e9;const i0=Math.floor((x-x0)/cs),j0=Math.floor((z-z0)/cs);for(let r=0;r<12&&b<0;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(!FIT[k]||CARB[k])continue;const cx_=x0+(i+.5)*cs,cz_=z0+(j+.5)*cs;const d=Math.hypot(cx_-x,cz_-z);if(d>=bd)continue;if(lv){/* 곧게 가도 벽(걷는 칸 아님)을 안 지나는 칸만 — 얇은 벽 너머 칸에 붙어 벽을 뚫던 것 */let ok=true;for(let u=Math.min(.4,d);u<=d;u+=.05){/* 처음 0.4 m는 봐줌(문틀 위에 선 사람) */const kk=kAt(x+(cx_-x)*u/(d||1),z+(cz_-z)*u/(d||1));if(kk<0||!WOK[kk]){ok=false;break}}if(!ok)continue}bd=d;b=k}return b}
 const PRV=new Int32Array(W*H),QQ=new Int32Array(W*H);
 const CARB=new Uint8Array(W*H);const carbList=[];
 function markCars(me){/* 차 몸(+0.3 m, 칸 가운데 기준) 칸 = 걷는 길에서 뺌 · me ≥ 0이면 다른 사람(반지름 0.6 m)도 뺌 */for(const k of carbList)CARB[k]=0;carbList.length=0;
  const who=me>=0?me:me<=-2?-2-me:-1;
  if(me>=0)for(let q=0;q<NP;q++){if(q===me||!Pp.on[q])continue;for(let z=Pp.z[q]-.6;z<=Pp.z[q]+.6;z+=cs)for(let x=Pp.x[q]-.6;x<=Pp.x[q]+.6;x+=cs){if(Math.hypot(x-Pp.x[q],z-Pp.z[q])>.6)continue;const k=kAt(x,z);if(k>=0&&!CARB[k]){CARB[k]=1;carbList.push(k)}}}const tgt=who<0?-1:who<2?Pp.job[who]:who-2;for(let c=0;c<CAP;c++){if(!C.ph[c]||C.y[c]>.5)continue;const mg=c!==tgt&&(C.move[c]&&(C.v[c]>.05||C.st[c]===0||C.st[c]===5)||c===atD||c===atU)?1.1:c===tgt?(c===atD||c===atU?.3:.27):.27;/* 맡김·찾음 앞 차·움직이는 차 둘레 1.1 m는 그 차 볼일 없는 사람 길에서 뺌(차와 벽 사이 좁은 틈에서 마주 막히던 것) */const d=dimOf(c),ca=Math.cos(C.a[c]),sa=Math.sin(C.a[c]),hl=d.L/2+mg,hw=d.W/2+mg;const ex=Math.abs(ca)*hl+Math.abs(sa)*hw,ez=Math.abs(sa)*hl+Math.abs(ca)*hw;
  for(let z=C.z[c]-ez;z<=C.z[c]+ez;z+=cs)for(let x=C.x[c]-ex;x<=C.x[c]+ex;x+=cs){const px=x-C.x[c],pz=z-C.z[c];if(Math.abs(px*ca+pz*sa)>hl||Math.abs(-px*sa+pz*ca)>hw)continue;const k=kAt(x,z);if(k>=0&&!CARB[k]){CARB[k]=1;carbList.push(k)}}}}
 function carDist(x,z){/* 서 있는 차 몸 상자까지 가장 가까운 거리 */let m=9;for(let c=0;c<CAP;c++){if(!C.ph[c]||C.y[c]>.5)continue;const d=dimOf(c),ca=Math.cos(C.a[c]),sa=Math.sin(C.a[c]);const px=x-C.x[c],pz=z-C.z[c];const r=Math.hypot(Math.max(0,Math.abs(px*ca+pz*sa)-d.L/2),Math.max(0,Math.abs(-px*sa+pz*ca)-d.W/2));if(r<m)m=r}return m}
 function walkPath(ax,az,bx,bz,me){markCars(me==null?-1:me);/* me ≥ 0: 다른 사람도 피함 · me ≤ −2: 사람 −2−me(차 볼일 셈만) */const s=snapW(ax,az,1),g=snapW(bx,bz,0);if(s<0||g<0)return null;PRV.fill(-2);PRV[s]=-1;let h=0,t=0;QQ[t++]=s;let found=false;
  while(h<t){const k=QQ[h++];if(k===g){found=true;break}const i=k%W,j=(k/W)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=H)continue;const n=b*W+a;if(!FIT[n]||CARB[n]||PRV[n]!==-2)continue;if(di&&dj&&(!FIT[j*W+a]||!FIT[b*W+i]||CARB[j*W+a]||CARB[b*W+i]))continue;PRV[n]=k;QQ[t++]=n}}
  if(!found)return null;const cells=[];for(let k=g;k>=0;k=PRV[k])cells.push(k);cells.reverse();const pts=cells.map(k=>[x0+(k%W+.5)*cs,z0+(((k/W)|0)+.5)*cs]);pts[0]=[ax,az];{const kb=kAt(bx,bz);if(kb>=0&&FIT[kb]&&!CARB[kb])pts.push([bx,bz])}/* 끝점이 걷는 칸이 아니면(가구 등) 붙인 칸 가운데에서 멈춤 */
  const vis=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);for(let u=0;u<=L;u+=.1){const x=p[0]+dx/L*u,z=p[1]+dz/L*u;const k=kAt(x,z);if(k<0||!FIT[k]||CARB[k])return false;if(carDist(x,z)<BODY+.03)return false}return true};
  const o=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!vis(pts[i],pts[j]))j--;o.push(pts[j]);i=j}return o}
 // ---- 장부 ----
 const LEDGER=[];const EVT=[];const stat={arrive:0,parked:0,summon:0,dupRefused:0,fetched:0,left:0,drvMax:0,revPark:0,park:0,carBlockMax:0,pplBlockMax:0,pathBad:0,cusps:0};
 const T=new Float64Array(1);
 function log(type,c,extra){EVT.push([+T[0].toFixed(2),type,c,extra==null?null:extra])}
 // 차마다 시간표: 들어옴 시각, 쇼핑 시간
 const SCHED=[];for(let c=0;c<CAP;c++){SCHED.push({tin:(opt.gap||45)*c+rnd()*20,shop:(opt.shopMin||5)*60+rnd()*(opt.shopVar||4)*60,dup:rnd()<.5/* 접수대에서 한 번 더 누름(두 번 부름 시험) */})}
 // ---- 길 따라 가기 ----
 function poseAt(c,idx){const P=ROUTE[c];C.x[c]=P.X[idx];C.z[c]=P.Z[idx];C.a[c]=P.A[idx];C.y[c]=P.Y[idx];C.k[c]=P.K[idx];C.gear[c]=P.GR[idx]}
 function setRoute(c,P){ROUTE[c]=P;C.i[c]=0;C.s[c]=0;C.v[c]=0;C.man[c]=0;C.pause[c]=0;poseAt(c,0)}
 function claimFor(c,i0,i1,bodyOnly){/* 몸(지금) + i0..i1 표본 몸을 잡을 수 있나 → 되면 잡음 */const P=ROUTE[c],d=dimOf(c),hl=d.L/2+MARG,hw=d.W/2+MARG;const tmp=CELLS[c];let n=0,ok=true;
  const add=k=>{if(!ok)return;if(OWN[k]>=0&&OWN[k]!==c){ok=false;BL[0]=OWN[k];return}if(PPL[k]&&C.drv[c]!==-9){ok=false;BL[0]=-2;return}if(n<tmp.length){for(let q=Math.max(0,n-80);q<n;q++)if(tmp[q]===k)return;tmp[n++]=k}};
  if(C.y[c]<.5)bodyCells(C.x[c],C.z[c],C.a[c],hl,hw,add);if(!bodyOnly)for(let i=i0;i<=i1&&ok;i+=4){if(P.Y[i]>.5)continue;bodyCells(P.X[i],P.Z[i],P.A[i],hl,hw,add)}
  if(!ok)return false;for(let q=0;q<NC[c];q++){const k=CL[c][q];if(OWN[k]===c)OWN[k]=-1}for(let q=0;q<n;q++)OWN[tmp[q]]=c;const t=CL[c];CL[c]=tmp;CELLS[c]=t;NC[c]=n;return true}
 const CL=[];for(let c=0;c<CAP;c++)CL.push(new Int32Array(4096));const BL=new Int16Array(1);
 function shrinkBody(c){/* 몸 칸만 남김(검사 없이 — 몸 칸은 늘 이 차 것) */const d=dimOf(c),tmp=CELLS[c];let n=0;if(C.y[c]<.5)bodyCells(C.x[c],C.z[c],C.a[c],d.L/2+MARG,d.W/2+MARG,k=>{if(n<tmp.length&&(OWN[k]===c||OWN[k]<0))tmp[n++]=k});for(let q=0;q<NC[c];q++){const k=CL[c][q];if(OWN[k]===c)OWN[k]=-1}for(let q=0;q<n;q++)OWN[tmp[q]]=c;const t=CL[c];CL[c]=tmp;CELLS[c]=t;NC[c]=n}
 function freeCells(c){for(let q=0;q<NC[c];q++){const k=CL[c][q];if(OWN[k]===c)OWN[k]=-1}NC[c]=0}
 function drive(c,dt){/* 길 따라 한 틱 — 끝에 닿으면 true */const P=ROUTE[c];const n=P.X.length;let i=C.i[c];if(i>=n-1){C.v[c]=0;return true}
  if(C.pause[c]>0){C.pause[c]-=dt;C.v[c]=0;return false}
  // 이번 기어 구간 끝(꺾이는 점·길 끝)까지 거리
  const g=P.GR[i];let j=i;while(j<n-1&&P.GR[j+1]===g)j++;const dEnd=P.S[j]-P.S[i];
  let vmax=P.Y[i]>.5?V_RAMP:g<0?V_REV:P.MAN[i]?V_MAN:V_LANE;{/* 앞 6 m 곡률 */let kk=0;for(let q=i;q<n&&P.S[q]-P.S[i]<6;q+=5)kk=Math.max(kk,Math.abs(P.K[q]));if(kk>1e-3)vmax=Math.min(vmax,Math.sqrt(ALAT/kk))}
  vmax=Math.min(vmax,Math.sqrt(2*DEC*Math.max(0,dEnd))+.05);
  let v=Math.min(vmax,C.v[c]+ACC*dt);if(v<C.v[c]-DEC*dt)v=C.v[c]-DEC*dt;
  // 잡을 길: 멈출 거리 + 2 m · 칸 드나들기면 통째로
  const look=v*v/(2*DEC)+2.0;let i1=i;while(i1<n-1&&P.S[i1]-P.S[i]<look)i1++;
  if(P.MAN[i1]&&!C.man[c]){/* 칸 드나들기 통째로 */let e=i1;while(e<n-1&&P.MAN[e+1])e++;if(e<n-1)while(e<n-1&&P.S[e]-P.S[i1]<2)e++;i1=e}
  if(C.man[c]){let e=i;while(e<n-1&&P.MAN[e+1])e++;if(e<n-1){const se=P.S[e];while(e<n-1&&P.S[e]-se<2)e++}i1=Math.max(i1,e)}/* 드나드는 중엔 처음 잡은 끝(+2 m)까지 계속 잡음 — 꼬리를 놓으면 다른 차가 들어와 서로 막던 것 */
  if(!claimFor(c,i,i1,false)){C.by[c]=BL[0];C.blk[c]+=dt;C.v[c]=0;if(C.blk[c]>stat.carBlockMax){stat.carBlockMax=C.blk[c];stat.carBlockWhy=`차 ${c} 장부 ${C.st[c]} (${C.x[c].toFixed(0)},${C.z[c].toFixed(0)}) 막은 것 ${BL[0]>=0?'차 '+BL[0]+' 장부 '+C.st[BL[0]]:'사람'}`}if(C.blk[c]>1&&!C.man[c])shrinkBody(c);/* 1 s 넘게 막힘: 앞 길 놓고 몸만(몸 칸은 꼭 지님) — 칸 드나들기 중엔 안 놓음(놓으면 다른 차가 그 길에 들어와 서로 막힘) */return false}
  C.blk[c]=0;if(P.MAN[i1]||P.MAN[i])C.man[c]=1;
  const ds=v>0?v*dt:0;const sN=Math.max(C.s[c],P.S[i])+ds;while(i<j&&P.S[i+1]<=sN)i++;C.i[c]=i;C.v[c]=v;C.s[c]=sN;
  if(i>=j){/* 기어 구간 끝 */C.i[c]=j;C.s[c]=P.S[j];poseAt(c,j);C.v[c]=0;if(j<n-1){C.i[c]=j+1;C.s[c]=P.S[j+1];C.pause[c]=CUSP_T;stat.cusps++;return false}return true}
  poseAt(c,i);{/* 표본 사이 메움 */const u=(sN-P.S[i])/((P.S[i+1]-P.S[i])||1);C.x[c]+=(P.X[i+1]-P.X[i])*u;C.z[c]+=(P.Z[i+1]-P.Z[i])*u;C.y[c]+=(P.Y[i+1]-P.Y[i])*u}if(!P.MAN[i])C.man[c]=0;return false}
 // ---- 사람 걷기 ----
 const RTX=new Float32Array(NP*2),RT=new Float32Array(NP).fill(-1);
 function goWalk(p,x,z){const w=walkPath(Pp.x[p],Pp.z[p],x,z,-2-p);if(!w){/* 길 없음(차가 막음 등) — 그 자리에 서서 1 s마다 다시 찾음(벽 뚫고 곧게 가지 않음) */PATH[p]=null;RTX[p*2]=x;RTX[p*2+1]=z;RT[p]=1;stat.walkRetry=(stat.walkRetry||0)+1;return false}RT[p]=-1;PATH[p]=w;Pp.pi[p]=1;return true}
 function walkStep(p,dt){/* 한 틱 — 끝에 닿으면 true */if(RT[p]>=0){Pp.v[p]=0;RT[p]-=dt;if(RT[p]<0)goWalk(p,RTX[p*2],RTX[p*2+1]);return false}const w=PATH[p];if(!w||Pp.pi[p]>=w.length){Pp.v[p]=0;return true}const q=w[Pp.pi[p]];const dx=q[0]-Pp.x[p],dz=q[1]-Pp.z[p],L=Math.hypot(dx,dz);
  if(L<.02){Pp.pi[p]++;return Pp.pi[p]>=w.length}const st=Math.min(L,W_V*dt);const nx=Pp.x[p]+dx/L*st,nz=Pp.z[p]+dz/L*st;
  if(!pplFree(p,nx,nz)){Pp.blk[p]+=dt;Pp.v[p]=0;if(Pp.blk[p]>stat.pplBlockMax)stat.pplBlockMax=Pp.blk[p];if(Pp.blk[p]>3&&escape(p,dt)){const e=w[w.length-1];goWalk(p,e[0],e[1]);return false}if(Pp.blk[p]>1&&Pp.blk[p]-dt<=1||Pp.blk[p]>4&&(Pp.blk[p]%3)<dt){/* 막힘: 다른 사람을 피해 길 다시 */const e=w[w.length-1];const w2=walkPath(Pp.x[p],Pp.z[p],e[0],e[1],p);if(w2){PATH[p]=w2;Pp.pi[p]=1}}return false}
  Pp.blk[p]=0;Pp.x[p]=nx;Pp.z[p]=nz;Pp.yaw[p]=Math.atan2(dx,dz);Pp.v[p]=W_V;Pp.walk[p]=(Pp.walk[p]+st/.7)%1;return false}
 function clear_(p,x,z){/* 이 자리 여유: 차 몸·다른 사람까지 가장 가까운 거리 − 몸 */let m=carDist(x,z)-BODY;for(let q=0;q<NP;q++){if(q===p||!Pp.on[q])continue;const d=Math.hypot(Pp.x[q]-x,Pp.z[q]-z)-2*BODY;if(d<m)m=d}return m}
 function escape(p,dt){/* 3 s 넘게 막힘: 여유가 늘어나는 쪽으로 한 걸음(차·사람과 서로 막힘 풀기) */const c0=clear_(p,Pp.x[p],Pp.z[p]);let bx=0,bz=0,bc=c0+.005;const st=W_V*dt;for(let a=0;a<16;a++){const x=Pp.x[p]+Math.cos(a*Math.PI/8)*st,z=Pp.z[p]+Math.sin(a*Math.PI/8)*st;const k=kAt(x,z);if(k<0||!FIT[k])continue;const c=clear_(p,x,z);if(c>bc&&c>=Math.min(0,c0)-1e-4){bc=c;bx=x;bz=z}}if(!bx)return false;Pp.yaw[p]=Math.atan2(bx-Pp.x[p],bz-Pp.z[p]);Pp.x[p]=bx;Pp.z[p]=bz;Pp.v[p]=W_V;Pp.walk[p]=(Pp.walk[p]+st/.7)%1;stat.escapes=(stat.escapes||0)+1;return true}
 function pplFree(p,x,z){for(let q=0;q<NP;q++){if(q===p||!Pp.on[q])continue;const d=Math.hypot(Pp.x[q]-x,Pp.z[q]-z);if(d<2*BODY+.02&&d<Math.hypot(Pp.x[q]-Pp.x[p],Pp.z[q]-Pp.z[p]))return false}
  for(let c=0;c<CAP;c++){if(!C.ph[c]||C.y[c]>.5)continue;const d=dimOf(c);const ca=Math.cos(C.a[c]),sa=Math.sin(C.a[c]);const px=x-C.x[c],pz=z-C.z[c];const u=px*ca+pz*sa,v=-px*sa+pz*ca;const m=C.move[c]&&C.v[c]>.05?.6:-.02;
   const rd=(uu,vv)=>Math.hypot(Math.max(0,Math.abs(uu)-d.L/2),Math.max(0,Math.abs(vv)-d.W/2));/* 차 몸 상자까지 거리 */
   if(rd(u,v)<(m>0?BODY+m:BODY-.008)){/* 선 차: 몸 반지름에서 0.008 m 봐줌(칸 사이 틈을 따라 걸을 때 비스듬히 0.001 m 다가가 영영 막히던 것) *//* 몸 닿음(움직이는 차면 0.6 m 더) — 이미 그 안이면 멀어지는 쪽만 */const ox=Pp.x[p]-C.x[c],oz=Pp.z[p]-C.z[c];if(rd(u,v)<rd(ox*ca+oz*sa,-ox*sa+oz*ca)+1e-4)return false}}
  const g=Math.floor((x-gx0)/GC)+Math.floor((z-gz0)/GC)*GW;if(g>=0&&g<OWN.length&&OWN[g]>=0&&C.move[OWN[g]]&&LOOKG[g]===OWN[g])return false;/* 움직이는 차가 잡은 앞 길 */return true}
 function doorPt(c,o){/* 운전석 문(왼쪽) 밖 — 차 앞 끝에서 0.7 m 뒤(칸 틈 입구, 칸 폭 2.7 m면 틈 0.8 m뿐), 옆으로 반폭 + 0.4 m */const d=dimOf(c),ca=Math.cos(C.a[c]),sa=Math.sin(C.a[c]);const lx=sa,lz=-ca;/* 왼쪽 = 진행 방향(cos,sin)을 (sin,−cos) */const off=d.W/2+.4;/* 칸 사이 틈(칸 폭 − 차 폭) 가운데쯤, 앞문(차 앞 끝에서 0.7 m) — 칸 틈 깊이 안 들어감 */const fw=d.L/2-.7;o[0]=C.x[c]+ca*fw+lx*off;o[1]=C.z[c]+sa*fw+lz*off;return o}
 const DP=[0,0];
 // ---- 상태 기계 ----
 // 손님 p=2+c 상태: 0 차 안(들어오는 중) 1 내려 라운지로 2 EV 홀로 3 쇼핑(안 보임) 4 돌아와 접수대로 5 자리에서 기다림 6 차로 걸어감 7 차 안(나감) 8 끝
 // 기사 상태: 0 대기실 1 차로 걸어감 2 운전 3 대기실로 걸어감
 Pp.on[0]=Pp.on[1]=1;for(let d=0;d<2;d++){Pp.x[d]=WAIT_ROOM[0]+(d?.0:0);Pp.z[d]=WAIT_ROOM[1]+(d?1.2:-1.2);Pp.job[d]=-1;Pp.st[d]=0}
 const DQ=[];/* 맡김 앞에 선 차(주차 기다림) */const FQ=[];/* 부른 차(꺼내 오기 기다림) */
 let atD=-1,atU=-1;/* 맡김·찾음 앞에 선 차 */
 function spawnCar(c){C.ph[c]=1;C.kind[c]=KIND[c%KIND.length];C.col[c]=rnd();C.drv[c]=2;C.st[c]=0;setRoute(c,routeArrive());const ck=checkPath(ROUTE[c],dimOf(c));if(ck.bad)stat.pathBad++;LEDGER[c]={tk:1001+c,car:c,kind:C.kind[c],stall:-1,st:0,tIn:T[0],tPark:-1,tCall:-1,tOut:-1};log('in',c);stat.arrive++}
 function freeStall(){let best=-1;for(let k=0;k<ST.length;k++)if(ST[k].car<0){best=k;break}return best}
 function summon(c){/* 접수대 부름 — 표마다 받아 주는 것은 1번 */const L=LEDGER[c];if(!L||L.st!==3){stat.dupRefused++;log('summonRefused',c,L?L.st:-1);return false}L.st=4;C.st[c]=4;L.tCall=T[0];FQ.push(c);stat.summon++;log('summon',c);return true}
 function doorFree(c){doorPt(c,DP);for(let q=0;q<NP;q++){if(!Pp.on[q])continue;if(Math.hypot(Pp.x[q]-DP[0],Pp.z[q]-DP[1])<2*BODY+.05)return false}return true}
 function busyNear(d,x,z){/* 다른 기사가 맡은 차(걸어가는 중·모는 중)·그 칸이 8 m 안이면 아직 안 맡음 — 옆 칸에서 한 기사가 빼는 길에 다른 기사가 서서 서로 막던 것 */const o=1-d;const e=Pp.job[o]>=0?Pp.job[o]:(()=>{for(let c=0;c<CAP;c++)if(C.ph[c]&&C.drv[c]===o)return c;return -1})();if(e<0)return false;
  if(Math.hypot(C.x[e]-x,C.z[e]-z)<8)return true;if(C.stall[e]>=0&&LEDGER[e]&&LEDGER[e].st<=2){/* 주차하러 갈 칸(아직 안 탄 것 포함) */const S_=ST[C.stall[e]];if(Math.hypot(S_.cx-x,S_.cz-z)<8)return true}return false}
 function nearMoving(c){for(let e=0;e<CAP;e++){if(e===c||!C.ph[e]||!C.move[e]||C.y[e]>.5)continue;if(Math.hypot(C.x[e]-C.x[c],C.z[e]-C.z[c])<7)return true}return false}
 function driversOn(){let n=0;for(let c=0;c<CAP;c++)if(C.ph[c]&&(C.drv[c]===0||C.drv[c]===1))n++;return n}
 function tick(dt){T[0]+=dt;const now=T[0];
  // 사람 점유판(차가 사람 있는 칸을 안 잡게)
  PPL.fill(0);for(let p=0;p<NP;p++){if(!Pp.on[p])continue;const r=BODY+.35;const i0=Math.floor((Pp.x[p]-r-gx0)/GC),i1=Math.floor((Pp.x[p]+r-gx0)/GC),j0=Math.floor((Pp.z[p]-r-gz0)/GC),j1=Math.floor((Pp.z[p]+r-gz0)/GC);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&j>=0&&i<GW&&j<GH)PPL[j*GW+i]=1}
  // 들어옴
  for(let c=0;c<CAP;c++){if(!C.ph[c]&&!LEDGER[c]&&now>=SCHED[c].tin)spawnCar(c)}
  // 차 움직임
  for(let c=0;c<CAP;c++){if(!C.ph[c])continue;C.move[c]=0;const L=LEDGER[c];
   if(L.st===0){/* 들어오는 중 → 맡김 앞 */C.move[c]=1;if(atD>=0&&atD!==c&&ROUTE[c].S[ROUTE[c].X.length-1]-ROUTE[c].S[C.i[c]]<12){C.v[c]=0;continue}/* 맡김 자리에 다른 차 → 12 m 뒤에서 기다림 */if(drive(c,dt)){if(!doorFree(c)){C.move[c]=0;continue}L.st=1;C.st[c]=1;atD=c;C.move[c]=0;log('atDrop',c);/* 손님 내림 */const p=2+c;doorPt(c,DP);Pp.on[p]=1;Pp.x[p]=DP[0];Pp.z[p]=DP[1];Pp.st[p]=1;C.drv[c]=-1;goWalk(p,LOUNGE_DOOR_S[0],LOUNGE_DOOR_S[1]+.8);log('pplOut',p,c);DQ.push(c)}continue}
   if(L.st===2||L.st===5||L.st===7){C.move[c]=1;if(L.st===5&&atU>=0&&atU!==c&&ROUTE[c].S[ROUTE[c].X.length-1]-ROUTE[c].S[C.i[c]]<12){C.v[c]=0;continue}
    if(drive(c,dt)){C.move[c]=0;C.v[c]=0;
     if((L.st===2||L.st===5)&&!doorFree(c)){stat.doorWait=(stat.doorWait||0)+1;continue}/* 문 밖에 사람 — 비킬 때까지 차 안에서 기다림 */
     if(L.st===2){/* 칸에 넣음 — 마지막 걸음이 후진이면 후진 주차 */L.st=3;C.st[c]=3;L.tPark=now;stat.parked++;stat.park++;if(ROUTE[c].GR[ROUTE[c].X.length-1]<0)stat.revPark++;log('parked',c,ST[C.stall[c]].i);const d=C.drv[c];C.drv[c]=-1;doorPt(c,DP);Pp.on[d]=1;Pp.x[d]=DP[0];Pp.z[d]=DP[1];Pp.st[d]=3;Pp.job[d]=-1;goWalk(d,WAIT_ROOM[0],WAIT_ROOM[1]+(d?1.2:-1.2));log('pplOut',d,c);shrinkBody(c)}
     else if(L.st===5){/* 찾음 앞 — 기사 내림 */L.st=6;C.st[c]=6;atU=c;stat.fetched++;log('atPick',c);const d=C.drv[c];C.drv[c]=-1;doorPt(c,DP);Pp.on[d]=1;Pp.x[d]=DP[0];Pp.z[d]=DP[1];Pp.st[d]=3;Pp.job[d]=-1;goWalk(d,WAIT_ROOM[0],WAIT_ROOM[1]+(d?1.2:-1.2));log('pplOut',d,c)}
     else{/* 나가는 램프 끝(맵 끝) */L.st=8;C.st[c]=8;L.tOut=now;C.ph[c]=0;freeCells(c);stat.left++;log('out',c)}}
    continue}
   if(C.y[c]<.5)shrinkBody(c)/* 선 차는 몸만 */}
  // 기사 일 주기(주차 먼저 — 차로 비우기) · 기사 2명 = 동시에 모는 차 ≤ 2
  for(let d=0;d<2;d++){if(Pp.st[d]!==0&&Pp.st[d]!==3)continue;if(Pp.job[d]>=0)continue;let c=-1;
   if(DQ.length){const k=freeStall();if(k>=0&&!busyNear(d,ST[k].cx,ST[k].cz)){c=DQ.shift();ST[k].car=c;C.stall[c]=k;LEDGER[c].stall=ST[k].i}}
   if(c<0&&FQ.length&&(atU<0)){for(let q=0;q<FQ.length;q++){const e=FQ[q];if(busyNear(d,C.x[e],C.z[e]))continue;c=e;FQ.splice(q,1);break}}
   if(c<0)continue;Pp.job[d]=c;Pp.st[d]=1;doorPt(c,DP);goWalk(d,DP[0],DP[1]);log('drvGo',d,c)}
  // 사람 움직임
  for(let p=0;p<NP;p++){if(!Pp.on[p])continue;
   if(p<2){const st=Pp.st[p];if(st===1){const c=Pp.job[p];doorPt(c,DP);if(nearMoving(c)&&Math.hypot(Pp.x[p]-DP[0],Pp.z[p]-DP[1])>6){Pp.v[p]=0;continue}/* 옆 차(6 m 안)가 드나드는 중이면 6 m 밖에서 기다림 */{const ar=walkStep(p,dt),dd=Math.hypot(Pp.x[p]-DP[0],Pp.z[p]-DP[1]);if(ar&&dd<.8||dd<.8&&Pp.blk[p]>1.5){/* 차에 탐(문 0.8 m 안에서 막히면 거기서 탐) */Pp.on[p]=0;C.drv[c]=p;Pp.st[p]=2;log('pplIn',p,c);const L=LEDGER[c];
       if(L.st===1){L.st=2;C.st[c]=2;if(atD===c)atD=-1;setRoute(c,routePark(ST[C.stall[c]],dimOf(c)));if(checkPath(ROUTE[c],dimOf(c)).bad)stat.pathBad++}
       else if(L.st===4){L.st=5;C.st[c]=5;ST[C.stall[c]].car=-1;setRoute(c,routeFetch(ST[C.stall[c]],dimOf(c)));if(checkPath(ROUTE[c],dimOf(c)).bad)stat.pathBad++}}
      else if(dd>.3&&PATH[p]&&Pp.pi[p]>=PATH[p].length)goWalk(p,DP[0],DP[1])}}
     else if(st===3){if(walkStep(p,dt))Pp.st[p]=0}else if(st===0)Pp.v[p]=0;continue}
   const c=p-2,L=LEDGER[c],st=Pp.st[p];
   if(st===1){if(walkStep(p,dt)){Pp.st[p]=2;goWalk(p,EV_HALL[0]-1.3,EV_HALL[1])}}
   else if(st===2){if(walkStep(p,dt)){/* EV 홀 문(포털)으로 들어감 = 쇼핑 */Pp.on[p]=0;Pp.st[p]=3;Pp.t[p]=now+SCHED[c].shop;log('pplPortal',p,c)}}
   else if(st===4){if(walkStep(p,dt)){Pp.st[p]=5;if(L.st===3){summon(c);if(SCHED[c].dup)summon(c)/* 한 번 더 누름 — 장부가 거절해야 함 */}const s=SEATS[c%SEATS.length];goWalk(p,s[0],s[1])}}
   else if(st===5){walkStep(p,dt);if(L.st===6&&atU===c){/* 차가 찾음 앞에 섬 → 차로 걸어감 */doorPt(c,DP);goWalk(p,DP[0],DP[1]);Pp.st[p]=6}}
   else if(st===6){doorPt(c,DP);const ar=walkStep(p,dt),dd=Math.hypot(Pp.x[p]-DP[0],Pp.z[p]-DP[1]);if(ar&&dd<.8||dd<.8&&Pp.blk[p]>1.5){Pp.on[p]=0;Pp.st[p]=7;C.drv[c]=2;log('pplIn',p,c);L.st=7;C.st[c]=7;atU=-1;setRoute(c,routeLeave());if(checkPath(ROUTE[c],dimOf(c)).bad)stat.pathBad++}
    else if(PATH[p]&&Pp.pi[p]>=PATH[p].length)goWalk(p,DP[0],DP[1])}}
  // 쇼핑 끝 → EV 홀 문에서 나타남(포털)
  for(let c=0;c<CAP;c++){const p=2+c;if(Pp.st[p]===3&&now>=Pp.t[p]){if(!pplFree(p,EV_HALL[0]-1.3,EV_HALL[1]))continue;Pp.on[p]=1;Pp.x[p]=EV_HALL[0]-1.3;Pp.z[p]=EV_HALL[1];Pp.st[p]=4;goWalk(p,DESK[0]+c*.9,DESK[1]);/* 접수대 앞 줄(사람마다 0.9 m 떨어짐) */log('pplPortalOut',p,c)}}
  const dn=driversOn();if(dn>stat.drvMax)stat.drvMax=dn;
  // 움직이는 차 앞 길 표시(사람이 안 들어가게)
  LOOKG.fill(-1);for(let c=0;c<CAP;c++){if(!C.ph[c]||!C.move[c]||C.blk[c]>1)continue;/* 1 s 넘게 선 차 앞 길은 사람이 지나가도 됨(서로 기다림 풀기) */for(let q=0;q<NC[c];q++)LOOKG[CL[c][q]]=c}}
 const TK=.05;let acc=0;function step(dt){acc+=Math.min(dt,.5);while(acc>=TK){acc-=TK;tick(TK)}}
 function flush(cad,pad){if(cad){for(let c=0;c<CAP;c++){if(!C.ph[c])continue;const d=dimOf(c);cad.setPose(c,C.x[c],C.y[c],C.z[c],Math.atan2(Math.cos(C.a[c]),Math.sin(C.a[c])));cad.setDrive(c,C.gear[c]*C.v[c],-Math.atan(2*d.wb*C.k[c])*C.gear[c])}cad.flush()}
  if(pad){for(let p=0;p<NP;p++){if(!Pp.on[p])continue;pad.setPose(p,Pp.x[p],0,Pp.z[p],Pp.yaw[p]);pad.setWalk(p,Pp.v[p],Pp.walk[p])}pad.flush()}}
 function busy(){for(let c=0;c<CAP;c++){const L=LEDGER[c];if(!L||L.st!==8)return true}return false}
 return{tick,step,flush,busy,summon,C,Pp,ST,LEDGER,EVT,stat,CAP,NP,dimOf,ROUTE,exitPath,routeArrive,routePark,routeFetch,routeLeave,checkPath,BL,pplFree,PATH,walkPath,doorPt,get t(){return T[0]},adSpec:{cap:CAP,kinds:DIMS,ty:C.kind,col:C.col},driversOn,D_PT,U_PT}}
const API={create,VALET_STALLS,DIMS};G.DEPT_AI_VALET=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
