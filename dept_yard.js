// 야외 주차장(dept_yard.js) — 2026-12-13 본계정, 광수 05:37 '2로하고'(허락 docs/dept/승인/평면_2026-12-13_야외주차장_2안.md).
// 사옥 둘레 땅: 동쪽 = 직원 128칸(카드 차단기 뒤), 남동 = 손님 40칸, 서쪽 띠 = 손님 80칸(밑이 손님 램프 굴 → 콘크리트 덮개 판) — 손님 합 120.
// 남쪽 새 길(입구 2곳: 서 x 257~264, 동 x 336~343), 차로 7 m(소방차 길 겸), 손님 보도 → 건물 남쪽 가장자리 → 정문, 주차장 가로등·조경 띠.
// 비움: 하역 트럭 마당(북)·손님 램프 땅 입구(북서·남서)·직원 램프 트인 끝(남동)·건물 비상구 앞(차로 쪽 보행 띠).
// 그리기: 사옥 '가까이' 단계(JYP.LOD.near)가 보일 때만 보임 → 공장 기본 화면·중간/멀리 단계 그리기 수 그대로.
//   조경 띠(풀)·나무는 JYP_DATA에 더해 jyp.js가 원래 그리는 덩어리로 같이 그림(그리기 +0). 칸 자리에 있던 화단·나무·가로등·서 있는 사람은 걷어 냄.
// 차: 시간대 비율로 세워 둠(주차 안내 dept_pguide.js와 같은 곡선 — 손님 = 정문 가까운 칸부터, 직원 = 근무 시간 곡선·직원 문 가까운 칸부터). 시계 SIM.now().
// 좌표 = 시뮬 X(동)·Z(남). jyp 자료(x 동·y 북) = (X−260, 18−Z).
(function(){'use strict';
const W=typeof window!=='undefined'?window:{};
// ---------- 1. 배치(자료) ----------
const Y0=.17;/* 주차장 판 윗면(사옥 보도 0.15 위) */
const SW=2.7,SDP=5.3,DIS=3.3;
const R=(x0,x1,z0,z1)=>({x0,x1,z0,z1});
// 차로(아스팔트)
const LANES=[
 R(240.5,376.8,73,80),/* 남쪽 새 길 */
 R(257.1,264,-80,73),/* 서쪽 큰 차로(소방차 길 겸, 입구 서) */
 R(240.5,257.1,-80,-74),/* 서쪽 북 이음 */
 R(245.8,251.8,-74,34),/* 서쪽 칸 사이 차로 */
 R(240.5,257.1,34,38.2),/* 서쪽 남 이음 */
 R(336,343,-62,73),/* 동쪽 큰 차로(입구 동) */
 R(343,376.8,-62,-56),/* 직원 북 이음 */
 R(348.3,354.3,-56,32),R(364.9,370.9,-56,32),/* 직원 칸 사이 차로 */
 R(343,376.8,32,38),/* 직원 남 이음(안쪽, 서쪽 끝 막음) */
 R(343,376.8,45.1,51.1),R(370.6,376.8,51.1,56.4),R(343,376.8,56.4,62),/* 남동 손님 고리 */
 R(312,336,30.5,34.5),R(317.3,323.3,34.5,62),R(312,343,62,68),/* 남동2 손님 고리 */
];
// 칸 줄: [x0,x1,z0,z1, 칸이 늘어선 축('z'|'x'), 머리 쪽(+1/−1, 깊이 축), 누구, 종류 목록(앞에서부터), 시작 끝('lo'|'hi')]
const ROWS=[
 [240.5,245.8,-74,34,'z',-1,'손님',{n:40,t:{경차:[0,6]}}],
 [251.8,257.1,-74,34,'z',+1,'손님',{n:40,t:{경차:[0,6]}}],
 [312,317.3,36.5,62,'z',-1,'손님',{n:9,t:{장애인:[0,2]}}],
 [323.3,328.6,36.5,62,'z',+1,'손님',{n:9,t:{장애인:[0,2],전기차:[3,9]}}],
 [343,376.8,39.8,45.1,'x',-1,'손님',{n:12,t:{}}],
 [343,370.6,51.1,56.4,'x',+1,'손님',{n:10,t:{}}],
 [343,348.3,-56,32,'z',-1,'직원',{n:32,t:{장애인:[13,15]}}],
 [354.3,359.6,-56,32,'z',+1,'직원',{n:32,t:{장애인:[13,15]}}],
 [359.6,364.9,-56,32,'z',-1,'직원',{n:32,t:{경차:[0,13]}}],
 [370.9,376.2,-56,32,'z',+1,'직원',{n:32,t:{전기차:[13,19]}}],
];
const STALLS=[];
for(const [x0,x1,z0,z1,ax,hd,who,sp] of ROWS){
 const ty=i=>{for(const k in sp.t){const [a,b]=sp.t[k];if(i>=a&&i<b)return k}return''};
 const ws=[];for(let i=0;i<sp.n;i++)ws.push(ty(i)==='장애인'?DIS:SW);
 let u=ax==='z'?z0:x0;
 for(let i=0;i<sp.n;i++){const w=ws[i];const s={who,t:ty(i),i:STALLS.length};
  if(ax==='z'){s.x0=x0;s.x1=x1;s.z0=u;s.z1=u+w;s.hx=hd;s.hz=0}else{s.z0=z0;s.z1=z1;s.x0=u;s.x1=u+w;s.hx=0;s.hz=hd}
  s.cx=(s.x0+s.x1)/2;s.cz=(s.z0+s.z1)/2;u+=w;STALLS.push(s)}}
// 보도(손님 → 정문) · 차로 위 보행 띠 · 건널목
const WALKS=[
 R(240.5,257.1,38.2,40),/* 서쪽 칸 남쪽 보도 */
 R(264,265.8,30.5,40),/* 서쪽 → 건물 남쪽 보도 잇기 */
 R(264,292,28,30.5),/* 건물 남쪽 가장자리 보도 → 정문 */
 R(292,308,46,73),/* 정문 보행 입구(남쪽 새 길 ↔ 정문) */
 R(308,312,30.5,62),/* 남동2 칸 머리 보도 → 정문 */
 R(312,317.3,34.5,36.5),R(323.3,334.2,34.5,36.5),/* 남동 → 정문(가운데 = 차로 건널목) */
 R(334.2,336,34.5,39.8),/* 건널목 잇기 */
 R(343,376.8,38,39.8),/* 남동 손님 칸 머리 보도(직원 울타리 옆) */
];
const XWALKS=[/* [x0,x1,z0,z1, 줄 방향 'x'(흰 줄이 x로 늘어섬)|'z'] */
 [257.1,264,38.2,40,'x'],[336,343,38,39.8,'x'],[317.3,323.3,34.5,36.5,'z'],
 [337.7,343,-19.4,-17.6,'x'],[337.7,343,5.5,7.3,'x'],/* 직원: 칸 → 동쪽 직원 문 */
];
const PEDBAND=[R(262.3,264,-30.5,30.5),R(336,337.7,-52.5,7.3)];/* 큰 차로 건물 쪽 보행 띠(비상구·직원 문 앞) */
const GREEN=[/* 조경 띠(jyp 풀 덩어리로 그림): 높이 0.4, 테두리 돌 */
 R(253.6,257.1,40,73),R(328.6,334.2,39.8,62),R(343,376.8,62,64.3),R(312,334,68,73),R(264,292,68,73),R(343,376.8,-66,-62),R(376.2,377.2,-56,32),R(265.8,292,30.5,40),
];
const DECK=R(240.5,257.1,-80,40);/* 서쪽 덮개 판(밑 = 손님 램프 굴) */
const GATE={x:336,z:27,len:4};/* 직원 카드 차단기(동쪽 큰 차로 z 25~29, 섬 x 339.1~340.1) */
const ENTR=[{x:260.55,z:73},{x:339.5,z:73}];
// 비울 곳(검사용 — 칸·차로가 들어가면 안 됨)
const KEEP=[R(290,310,-75,-60)/* 하역 트럭 마당 */,R(240.5,275.5,-91.35,-80.45)/* 손님 들어감 램프 */,R(242.5,253.4,40,73)/* 손님 나감 램프 */,R(355,376.8,64.5,71)/* 직원 램프 트인 끝 */];
const L={Y0,LANES,ROWS,STALLS,WALKS,XWALKS,PEDBAND,GREEN,DECK,GATE,ENTR,KEEP,
 count(){const c={};for(const s of STALLS){const k=s.who;c[k]=c[k]||{n:0};c[k].n++;if(s.t)c[k][s.t]=(c[k][s.t]||0)+1}return c}};
const API=W.DEPT_YARD={L,stat:{}};
if(typeof module!=='undefined'){module.exports=API;return}
// ---------- 2. jyp 자료 정리(jyp.js가 만들기 전에) ----------
const inR=(X,Z,r,m=0)=>X>r.x0-m&&X<r.x1+m&&Z>r.z0-m&&Z<r.z1+m;
const PAVED=[...LANES,...STALLS,...WALKS,DECK];
const isPaved=(X,Z,m)=>PAVED.some(r=>inR(X,Z,r,m));
function fixJyp(){const D=W.JYP_DATA;if(!D||D.__yard)return;D.__yard=1;
 const loc=(X,Z)=>[X-260,18-Z],wld=(x,y)=>[x+260,18-y];
 const bb=p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of p.o){const [X,Z]=wld(v[0],v[1]);x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z)}return{x0,x1,z0,z1}};
 // 칸·차로에 걸린 화단 띠(둘레 U자·남쪽 비스듬한 화단 2)를 걷고, 남는 조각만 네모로 다시
 const ring=[];D.prisms=D.prisms.filter(p=>{if(p.z1>1||!(p.m==='planter'||p.m==='grass2'))return true;const b=bb(p);
  if(b.x1-b.x0>80&&b.z1-b.z0>80){ring.push(p.m);return false}/* 둘레 U자 띠 */
  if(b.z0>12&&b.z1<36&&b.x1-b.x0<15)return false;/* 남쪽 비스듬한 화단(서·동) — 차로·보도가 지나감 */
  return true});
 const sub=(a,b)=>{if(b.x0>=a.x1||b.x1<=a.x0||b.z0>=a.z1||b.z1<=a.z0)return[a];const o=[];if(b.x0>a.x0)o.push(R(a.x0,b.x0,a.z0,a.z1));if(b.x1<a.x1)o.push(R(b.x1,a.x1,a.z0,a.z1));const x0=Math.max(a.x0,b.x0),x1=Math.min(a.x1,b.x1);if(b.z0>a.z0)o.push(R(x0,x1,a.z0,b.z0));if(b.z1<a.z1)o.push(R(x0,x1,b.z1,a.z1));return o};
 let band=[R(252.8,256.8,-71,42),R(343.3,347.3,-71,42),R(256.8,343.3,-71,-67),R(256.8,288,38,42),R(312,343.3,38,42)];
 for(const c of [...PAVED,...GREEN]){band=band.flatMap(a=>sub(a,c))}band=band.filter(a=>a.x1-a.x0>.6&&a.z1-a.z0>.6);
 const rp=(r,m,z0,z1,ins)=>({m,o:[loc(r.x0+ins,r.z0+ins),loc(r.x1-ins,r.z0+ins),loc(r.x1-ins,r.z1-ins),loc(r.x0+ins,r.z1-ins)],h:[],z0,z1,curb:m==='grass2'});
 for(const r of band){D.prisms.push(rp(r,'planter',-.4,.35,0));D.prisms.push(rp(r,'grass2',.35,.4,.15))}
 for(const r of GREEN){D.prisms.push(rp(r,'planter',-.4,.35,0));D.prisms.push(rp(r,'grass2',.35,.4,.15))}
 // 나무·가로등·서 있는 사람: 칸·차로·보도 위면 걷음
 const off=t=>{const [X,Z]=wld(t[0],t[1]);return isPaved(X,Z,.9)};
 const n0=D.trees.length;D.trees=D.trees.filter(t=>!off(t));const l0=D.lamps.length;D.lamps=D.lamps.filter(t=>!off(t));const p0=D.people.length;D.people=D.people.filter(t=>!off(t));
 // 조경 띠 나무(큰 나무 띠 4곳 + 키 작은 나무 줄)
 const RG=rng(1213);let add=0;
 for(const r of GREEN){const w=r.x1-r.x0,d=r.z1-r.z0,long=Math.max(w,d),big=Math.min(w,d)>=3;const n=Math.floor(long/(big?6.5:2.2));
  for(let k=0;k<n;k++){const f=(k+.5)/n,X=w>d?r.x0+w*f:(r.x0+r.x1)/2,Z=w>d?(r.z0+r.z1)/2:r.z0+d*f;const [x,y]=loc(X+(RG()-.5)*.3,Z+(RG()-.5)*.3);
   D.trees.push(big?[x,y,.4,.8+RG()*.25,0]:[x,y,.4,.7+RG()*.3,1]);add++}}
 API.stat.jyp={trees:[n0,D.trees.length,add],lamps:[l0,D.lamps.length],people:[p0,D.people.length],ring,band:band.length}}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
try{fixJyp()}catch(e){console.warn('yard jyp',e)}
// ---------- 3. 3D ----------
const boot=()=>{if(/[?&](nojyp|noyard)/.test(location.search))return;const S=W.SIM;if(!S||!S.scene||!W.JYP||!W.JYP.root||!W.CARMODELS){setTimeout(boot,500);return}try{init(S)}catch(e){console.warn('yard',e)}};setTimeout(boot,300);
function init(S){
const T=S.THREE;const C=new T.Color();
const col=h=>C.set(h).convertSRGBToLinear();
function Acc(){return{p:[],n:[],c:[],u:[]}}
function tri(a,A,B,Cc,n,h,uv){const c=col(h);for(const v of [A,B,Cc]){a.p.push(v[0],v[1],v[2]);a.n.push(n[0],n[1],n[2]);a.c.push(c.r,c.g,c.b);if(uv)a.u.push(v[3]||0,v[4]||0)}}
// 면(점 4개, 반시계로 볼 쪽에서) — 법선 n
function q4(a,A,B,Cc,D,n,h,uv){tri(a,A,B,Cc,n,h,uv);tri(a,A,Cc,D,n,h,uv)}
const UP=[0,1,0];
// 땅에 눕힌 네모(위에서 반시계): uv = 시뮬 좌표 × s
function flat(a,x0,x1,z0,z1,y,h,s){const u=s||0;q4(a,[x0,y,z0,x0*u,-z0*u],[x0,y,z1,x0*u,-z1*u],[x1,y,z1,x1*u,-z1*u],[x1,y,z0,x1*u,-z0*u],UP,h,!!s)}
// 방향 있는 띠(가운데 cx,cz, 길이 방향 ux,uz, 반길이 hl, 반폭 hw)
function band(a,cx,cz,ux,uz,hl,hw,y,h){const vx=-uz,vz=ux;const P=(s,t)=>[cx+ux*s+vx*t,y,cz+uz*s+vz*t];const A=P(-hl,-hw),B=P(hl,-hw),Cc=P(hl,hw),D=P(-hl,hw);
 // 위에서 보이게 감김 맞춤
 const cr=(B[0]-A[0])*(D[2]-A[2])-(B[2]-A[2])*(D[0]-A[0]);if(cr>0)q4(a,A,D,Cc,B,UP,h);else q4(a,A,B,Cc,D,UP,h)}
function box(a,x0,x1,y0,y1,z0,z1,h,top,noBot=true){const t=top||h;
 q4(a,[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],UP,t);
 q4(a,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],h);q4(a,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],h);
 q4(a,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],h);q4(a,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],h)}
// 돌린 상자(가운데 cx,cz, 길이 방향 ux,uz)
function rbox(a,cx,cz,ux,uz,L2,W2,y0,y1,h,top){const vx=-uz,vz=ux;const P=(s,t,y)=>[cx+ux*s+vx*t,y,cz+uz*s+vz*t];const t=top||h;
 const c=[P(-L2,-W2,0),P(L2,-W2,0),P(L2,W2,0),P(-L2,W2,0)];const Y=(p,y)=>[p[0],y,p[2]];
 const cr=(c[1][0]-c[0][0])*(c[3][2]-c[0][2])-(c[1][2]-c[0][2])*(c[3][0]-c[0][0]);const o=cr>0?[0,3,2,1]:[0,1,2,3];const k=o.map(i=>c[i]);
 q4(a,Y(k[0],y1),Y(k[1],y1),Y(k[2],y1),Y(k[3],y1),UP,t);
 for(let i=0;i<4;i++){const p=k[i],q=k[(i+1)%4];const ex=q[0]-p[0],ez=q[2]-p[2],l=Math.hypot(ex,ez)||1;const n=[ez/l,0,-ex/l];q4(a,Y(q,y0),Y(p,y0),Y(p,y1),Y(q,y1),n,h)}}
function cyl(a,x,z,r,y0,y1,seg,h,top){const c=col(h);for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;const P=(an,y)=>[x+Math.cos(an)*r,y,z+Math.sin(an)*r];const n0=[Math.cos((a0+a1)/2),0,Math.sin((a0+a1)/2)];q4(a,P(a0,y0),P(a0,y1),P(a1,y1),P(a1,y0),n0,h);if(top)tri(a,[x,y1,z],P(a1,y1),P(a0,y1),UP,top)}}
function geo(a){if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));if(a.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(a.u,2));g.computeBoundingSphere();return g}
const cvT=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
// 재질
const asphT=cvT(256,256,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<5200;i++){const v=170+r()*85|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5)}for(let i=0;i<14;i++){g.fillStyle=`rgba(120,120,120,${.05+r()*.08})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*30,5+r()*16,r()*3,0,7);g.fill()}});asphT.wrapS=asphT.wrapT=T.RepeatWrapping;
const pavT=cvT(128,128,(g,w,h)=>{g.fillStyle='#8c877f';g.fillRect(0,0,w,h);const r=rng(9);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=205+r()*30|0;g.fillStyle=`rgb(${v},${v-6},${v-14})`;const o=(j%2)*32;g.fillRect((i*64+o)%128+1,j*32+1,62,30);if(o)g.fillRect(-64+o+1,j*32+1,62,30)}for(let i=0;i<900;i++){const v=150+r()*80|0;g.fillStyle=`rgba(${v},${v},${v},.25)`;g.fillRect(r()*w,r()*h,1.5,1.5)}});pavT.wrapS=pavT.wrapT=T.RepeatWrapping;
const MAT={
 asph:new T.MeshLambertMaterial({map:asphT,vertexColors:true,fog:false}),
 pav:new T.MeshLambertMaterial({map:pavT,vertexColors:true,fog:false}),
 paint:new T.MeshLambertMaterial({vertexColors:true,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),
 solid:new T.MeshLambertMaterial({vertexColors:true,fog:false}),
 lamp:new T.MeshLambertMaterial({color:'#f4f1e6',emissive:'#fff2d0',emissiveIntensity:0,fog:false}),
};
const A={asph:Acc(),pav:Acc(),paint:Acc(),solid:Acc(),lamp:Acc(),deco:Acc()};
const COL={asph:'#5b5e63',road:'#55585d',deck:'#a6a39c',deckJ:'#7d7a73',line:'#f2f0e8',yel:'#e8b828',blue:'#2f63b8',green:'#3f8f5f',walk:'#ffffff',curb:'#c9c5bc',ped:'#7fa7c9',hatch:'#e8b828'};
// --- 바닥 판: 차로·칸(아스팔트), 서쪽 덮개(콘크리트), 보도(블록) ---
const YP=Y0+.004,YD=Y0+.008;
const as=.25;
const inDeck=r=>r.x0>=DECK.x0-.01&&r.x1<=DECK.x1+.01&&r.z0>=DECK.z0-.01&&r.z1<=DECK.z1+.01;
for(const r of LANES)if(!inDeck(r))flat(A.asph,r.x0,r.x1,r.z0,r.z1,Y0,r.z0>=73?COL.road:COL.asph,as);
for(const s of STALLS){if(s.x0<257.2&&s.x1<=257.2)continue;flat(A.asph,s.x0,s.x1,s.z0,s.z1,Y0,COL.asph,as)}
{const d=DECK;flat(A.asph,d.x0,d.x1,d.z0,d.z1,Y0,COL.deck,as);/* 서쪽 덮개 판: 콘크리트 + 이음 줄(8.1 m마다 가로, 줄눈) + 신축 이음(27 m마다 굵은 철판 줄) */
 for(let z=d.z0+8.1;z<d.z1-1;z+=8.1)band(A.paint,(d.x0+d.x1)/2,z,1,0,(d.x1-d.x0)/2,.02,YP,COL.deckJ);
 for(const z of [-47,-20,7])band(A.paint,(d.x0+d.x1)/2,z,1,0,(d.x1-d.x0)/2,.16,YP,'#6d6f72');
 // 환기구 덮개(차가 지나가는 쇠살 판, 서쪽 칸 사이 차로 가운데 4곳) + 배수 홈(동쪽 가장자리)
 for(const z of [-60,-33,-6,21]){flat(A.paint,247.6,250,z-2.5,z+2.5,YP,'#3d4044');for(let k=0;k<24;k++)band(A.paint,248.8,z-2.4+k*.2,1,0,1.15,.04,YD,'#6c7075');band(A.paint,247.6,z,0,1,2.5,.05,YD,'#8a8d90');band(A.paint,250,z,0,1,2.5,.05,YD,'#8a8d90')}
 flat(A.paint,256.9,257.1,d.z0,d.z1,YP,'#3b3d40')}
for(const r of WALKS)flat(A.pav,r.x0,r.x1,r.z0,r.z1,Y0+.12,'#ffffff',1);
// 보도 옆면(연석 0.12) — 차로·칸 쪽 4면
for(const r of WALKS)box(A.solid,r.x0,r.x1,Y0,Y0+.12,r.z0,r.z1,COL.curb,null);
// 판 옆면(풀밭 쪽으로 내려가는 면) — 바깥 테두리만 보이면 됨: 네모마다 4면(안쪽 면은 이웃 판에 가려짐)
for(const r of [...LANES,DECK,R(343,376.8,-56,32),R(343,376.8,38,62),R(312,336,34.5,62)])box(A.solid,r.x0,r.x1,-.06,Y0-.002,r.z0,r.z1,'#6b6e72',null);
// 입구 남쪽 새 길 ↔ 서쪽 도로(높이 0.01) 잇는 경사
q4(A.asph,[240.5,Y0,73,240.5*as,-73*as],[239.6,.012,73,239.6*as,-73*as],[239.6,.012,80,239.6*as,-80*as],[240.5,Y0,80,240.5*as,-80*as],UP,COL.road,true);
// --- 칠: 칸 선·종류·멈춤턱 ---
const LW=.06;
for(const s of STALLS){const zx=s.hx!==0;/* 칸이 z로 늘어섬(깊이 x) */
 const lc=s.t==='장애인'?COL.blue:s.t==='경차'?'#7fb2e5':COL.line;
 if(s.t==='전기차')flat(A.paint,s.x0+.08,s.x1-.08,s.z0+.08,s.z1-.08,YP,'#4f9a6c');
 if(s.t==='장애인'){/* 파란 테두리 + 파란 칸 바닥 일부 */}
 if(zx){band(A.paint,s.cx,s.z0,1,0,(s.x1-s.x0)/2,LW,YD,lc);band(A.paint,s.cx,s.z1,1,0,(s.x1-s.x0)/2,LW,YD,lc);const hx=s.hx>0?s.x1:s.x0;band(A.paint,hx-s.hx*LW,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc)}
 else{band(A.paint,s.x0,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc);band(A.paint,s.x1,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc);const hz=s.hz>0?s.z1:s.z0;band(A.paint,s.cx,hz-s.hz*LW,1,0,(s.x1-s.x0)/2,LW,YD,lc)}
 // 멈춤턱(머리에서 0.75 m, 폭 1.6 m, 높이 0.1, 노란 띠)
 const hx=s.hx?(s.hx>0?s.x1-.75:s.x0+.75):s.cx,hz=s.hz?(s.hz>0?s.z1-.75:s.z0+.75):s.cz;const ux=s.hx?0:1,uz=s.hx?1:0;
 rbox(A.solid,hx,hz,ux,uz,.8,.09,Y0,Y0+.1,'#3a3c3f','#3a3c3f');band(A.paint,hx+ux*-.45,hz+uz*-.45,ux,uz,.2,.092,Y0+.102,COL.yel);band(A.paint,hx+ux*.45,hz+uz*.45,ux,uz,.2,.092,Y0+.102,COL.yel)}
// 장애인 칸 옆 빗금(이웃 칸과 사이 — 칸 폭 3.3 안 오른쪽 0.6) 는 생략: 3.3 m 칸 자체가 기준(주차장법)
// --- 차로 칠: 가운데 선·정지선·화살표·건널목·보행 띠 ---
function arrow(cx,cz,ux,uz,len,h){const hl=len*.32;band(A.paint,cx-ux*hl*.6,cz-uz*hl*.6,ux,uz,len*.5-hl*.3,.15,YD,h);const tx=cx+ux*(len*.5-hl),tz=cz+uz*(len*.5-hl),vx=-uz,vz=ux;
 const P=[[tx+vx*.5,YD,tz+vz*.5],[tx+ux*hl,YD,tz+uz*hl],[tx-vx*.5,YD,tz-vz*.5]];const cr=(P[1][0]-P[0][0])*(P[2][2]-P[0][2])-(P[1][2]-P[0][2])*(P[2][0]-P[0][0]);if(cr>0)tri(A.paint,P[0],P[2],P[1],UP,h);else tri(A.paint,P[0],P[1],P[2],UP,h)}
// 남쪽 새 길: 노란 가운데 두 줄 + 가장자리 흰 선
for(const o of [-.12,.12])band(A.paint,(240.5+376.8)/2,76.5+o,1,0,(376.8-240.5)/2,.06,YD,COL.yel);
for(const z of [73.3,79.7])for(let x=241;x<376;x+=1){if((x>256&&x<265)||(x>335&&x<344))continue;band(A.paint,x+.5,z,1,0,.5,.05,YD,COL.line)}
// 큰 차로 두 곳: 흰 점선 가운데(양방향), 화살표
for(const [x0,x1,z0,z1] of [[257.1,264,-74,73],[336,343,30,73]]){const cx=(x0+x1)/2;for(let z=z0+1;z<z1-1;z+=6)band(A.paint,cx,z+1.5,0,1,1.5,.06,YD,COL.line);for(let z=z0+8;z<z1-6;z+=22){arrow(cx-1.6,z,0,-1,3.2,COL.line);arrow(cx+1.6,z+6,0,1,3.2,COL.line)}}
{const cx=339.5;for(let z=-60;z<24;z+=6)band(A.paint,cx+.85,z+1.5,0,1,1.5,.06,YD,COL.line);for(let z=-52;z<20;z+=22){arrow(cx-.9,z,0,-1,3,COL.line);arrow(cx+2.3,z+6,0,1,3,COL.line)}}
// 고리 차로 한 방향 화살표
arrow(248.8,-66,0,1,3.4,COL.line);arrow(248.8,-30,0,1,3.4,COL.line);arrow(248.8,6,0,1,3.4,COL.line);arrow(250,-77,-1,0,3.4,COL.line);arrow(250,36,1,0,3,COL.line);
arrow(360,48.1,1,0,3.4,COL.line);arrow(373.7,53.5,0,1,3,COL.line);arrow(360,59.2,-1,0,3.4,COL.line);arrow(326,32.5,-1,0,3,COL.line);arrow(320.3,48,0,1,3.4,COL.line);arrow(326,65,1,0,3.4,COL.line);
for(const x of [351.3,367.9]){arrow(x-1.5,-30,0,-1,3,COL.line);arrow(x+1.5,-10,0,1,3,COL.line)}arrow(360,-59,1,0,3.4,COL.line);arrow(360,35,-1,0,3.4,COL.line);
// 정지선(남쪽 새 길로 나가는 곳·보도 건너기 전)
band(A.paint,262.3,72.4,1,0,1.7,.2,YD,COL.line);band(A.paint,341.3,72.4,1,0,1.7,.2,YD,COL.line);
// 건널목 흰 줄
for(const [x0,x1,z0,z1,d] of XWALKS){if(d==='x'){for(let x=x0+.3;x<x1-.2;x+=1)flat(A.paint,x,x+.5,z0+.1,z1-.1,YD,COL.walk)}else{for(let z=z0+.25;z<z1-.2;z+=.9)flat(A.paint,x0+.2,x1-.2,z,z+.45,YD,COL.walk)}}
// 큰 차로 건물 쪽 보행 띠(하늘색 + 흰 테)
for(const r of PEDBAND){flat(A.paint,r.x0,r.x1,r.z0,r.z1,YP,COL.ped);const ix=r.x0<300?r.x0:r.x1;band(A.paint,ix+(r.x0<300?.06:-.06),(r.z0+r.z1)/2,0,1,(r.z1-r.z0)/2,.06,YD,COL.walk)}
// 서쪽 남 이음 보도 쪽·동쪽 직원 남 이음 끝 빗금(차 들어가지 않음)
function hatch(r){flat(A.paint,r.x0,r.x1,r.z0,r.z1,YP,'#4d5055');const w=r.x1-r.x0,d=r.z1-r.z0;const n=Math.ceil((w+d)/.9);for(let k=0;k<n;k++){/* 45도 줄을 네모 안으로 자름 */const s=k*.9;const p0=[r.x0+Math.min(s,w),r.z0+Math.max(0,s-w)],p1=[r.x0+Math.max(0,s-d),r.z0+Math.min(s,d)];const cx=(p0[0]+p1[0])/2,cz=(p0[1]+p1[1])/2,l=Math.hypot(p0[0]-p1[0],p0[1]-p1[1])/2;if(l>.1)band(A.paint,cx,cz,(p0[0]-p1[0])/(2*l),(p0[1]-p1[1])/(2*l),l,.07,YD,COL.hatch)}}
hatch(R(343,345,32,38));/* 직원 남 이음 서쪽 끝(울타리로 막음) */
// --- 서 있는 것: 울타리·난간·차단기·가로등·충전기·표지 ---
const SOL=A.solid;
function fence(x0,z0,x1,z1,h,c){const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,n=Math.max(1,Math.round(l/2.4));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;rbox(SOL,x,z,ux,uz,.04,.04,Y0,Y0+h,c,c)}
 for(const y of [h*.35,h*.68,h-.04])rbox(SOL,(x0+x1)/2,(z0+z1)/2,ux,uz,l/2,.025,Y0+y-.025,Y0+y+.025,c,c)}
fence(343,38,376.8,38,1.2,'#3f6b4f');/* 직원 남 이음 ↔ 손님 보도 울타리 */fence(343.1,32,343.1,38,1.2,'#3f6b4f');
// 서쪽 덮개 가장자리: 콘크리트 턱 + 난간, 나감 램프 땅 입구 둘레 난간
box(SOL,240.1,240.5,Y0,Y0+.55,-80,40,'#bdb9b1','#cfcac1');fence(240.3,-80,240.3,40,1.1,'#7c8288');
box(SOL,242.5,253.4,Y0,Y0+.55,40,40.35,'#bdb9b1','#cfcac1');fence(242.5,40.2,253.4,40.2,1.1,'#7c8288');
box(SOL,240.5,275.5,Y0,Y0+.55,-80.45,-80.1,'#bdb9b1','#cfcac1');fence(240.5,-80.3,275.5,-80.3,1.1,'#7c8288');/* 손님 들어감 램프 땅 입구 쪽 */
// 카드 차단기(동쪽 큰 차로, z 25~29): 가운데 섬 + 들어감(동쪽 차선, 북쪽으로)·나감(서쪽 차선) 함·팔·카드 읽개·부스
{const z0=GATE.z-2,z1=GATE.z+2,ix0=339.05,ix1=340.05;box(SOL,ix0,ix1,Y0,Y0+.18,z0-1.2,z1+1.2,'#cfcbc2','#d9d5cc');
 for(let k=0;k<6;k++)band(A.paint,(ix0+ix1)/2,z0-1.2+k*.2,1,0,.5,.1,Y0+.182,k%2?'#2b2b2b':COL.yel);/* 섬 끝 노랑·검정 */
 // 들어감 함(섬 동쪽 끝, 남쪽 z1 쪽) + 팔(동쪽 차선 위로) / 나감 함(섬 서쪽, 북쪽 z0 쪽) + 팔(서쪽 차선 위로)
 for(const [bx,bz,dir] of [[ix1-.2,z1+.6,1],[ix0+.2,z0-.6,-1]]){box(SOL,bx-.2,bx+.2,Y0+.18,Y0+1.15,bz-.15,bz+.15,'#e0a526','#2e3033');rbox(SOL,bx+dir*1.55,bz,1,0,1.45,.04,Y0+.98,Y0+1.06,'#f2f0e8','#f2f0e8');
  for(let k=0;k<4;k++)rbox(SOL,bx+dir*(.45+k*.75),bz,1,0,.18,.045,Y0+.979,Y0+1.062,'#d23b2f','#d23b2f');/* 팔 빨간 띠 */
  // 카드 읽개(함 앞 1.5 m, 차 쪽): 기둥 + 머리
  const rz=bz+dir*1.6;box(SOL,bx-.06,bx+.06,Y0+.18,Y0+1.05,rz-.06,rz+.06,'#55595e');box(SOL,bx-.14,bx+.14,Y0+1.0,Y0+1.32,rz-.1,rz+.1,'#2e3033','#2e3033')}
 // 부스(섬 위 작은 관리 부스는 넣지 않음 — 무인 카드식) · '직원 전용' 표지판(섬 남쪽 끝)
}
const inG=(x,z)=>GREEN.some(r=>inR(x,z,r));const inW=(x,z)=>WALKS.some(r=>inR(x,z,r));
// 가로등(주차장 LED, 8 m 기둥 + 팔 1~2): 자리
const LAMPS=[];
for(let z=-72;z<=36;z+=27)LAMPS.push([240.6,z,1,0,1]);/* 서쪽 덮개 가장자리 → 동쪽으로 팔 */
for(const z of [-46,-19,8])LAMPS.push([257,z,1,0,2]);/* 서쪽 칸 머리·큰 차로 사이 양팔 */
for(const z of [-50,-24,2,28])LAMPS.push([359.6,z,1,0,2],[376.6,z,-1,0,1]);/* 직원: 등 맞댄 줄 사이 양팔 · 동쪽 끝 */
for(const x of [350,366])LAMPS.push([x,38.35,0,1,2]);/* 남동 손님 보도 */
for(const z of [44,56])LAMPS.push([331.4,z,-1,0,2]);for(const z of [40,56])LAMPS.push([310,z,1,0,1]);
for(const x of [270,284,318,330])LAMPS.push([x,71,0,-1,1]);for(const x of [350,366])LAMPS.push([x,63.2,0,-1,2]);/* 남쪽 새 길 북쪽 조경 띠 */
LAMPS.push([255.35,48,1,0,1],[255.35,64,1,0,1]);
for(const [x,z,ux,uz,n] of LAMPS){const y=inG(x,z)?.4:Y0;/* 조경 띠 위면 풀 높이 */
 cyl(SOL,x,z,.28,y,y+.45,8,'#a9a59d','#bdb9b1');/* 콘크리트 받침 */cyl(SOL,x,z,.09,y+.45,y+8,6,'#6f757b');
 for(const s of (n===2?[1,-1]:[1])){const ex=ux*s,ez=uz*s;rbox(SOL,x+ex*.7,z+ez*.7,ex,ez,.7,.035,y+7.9,y+7.98,'#6f757b');
  rbox(SOL,x+ex*1.35,z+ez*1.35,ex,ez,.38,.16,y+7.82,y+7.96,'#3c4146','#3c4146');/* 등 몸통 */
  const lx=x+ex*1.35,lz=z+ez*1.35;const vx=-ez,vz=ex;const P=(a,b)=>[lx+ex*a+vx*b,y+7.815,lz+ez*a+vz*b];q4(A.lamp,P(-.33,.12),P(.33,.12),P(.33,-.12),P(-.33,-.12),[0,-1,0],'#ffffff')}}
// 전기차 충전기(칸 머리 너머: 남동2 동쪽 줄 → 조경 띠 가장자리, 직원 동쪽 줄 → 동쪽 끝 띠)
let nCh=0;for(const s of STALLS){if(s.t!=='전기차')continue;const hx=s.hx?(s.hx>0?s.x1+.35:s.x0-.35):s.cx,hz=s.hz?(s.hz>0?s.z1+.35:s.z0-.35):s.cz;const ux=s.hx?0:1,uz=s.hx?1:0;const y=.4;
 rbox(SOL,hx,hz,ux,uz,.3,.18,y,y+.12,'#9a968e','#a8a49c');/* 받침 */rbox(SOL,hx,hz,ux,uz,.24,.13,y+.12,y+1.55,'#f1f2f0','#3f8f5f');/* 몸통(흰) + 초록 지붕 */
 const fx=-s.hx||0,fz=-s.hz||0;rbox(SOL,hx+fx*.135,hz+fz*.135,ux,uz,.15,.006,y+1.05,y+1.35,'#1d2a33','#1d2a33');/* 화면 */
 rbox(SOL,hx+fx*.135,hz+fz*.135,ux,uz,.2,.008,y+1.4,y+1.5,'#3f8f5f','#3f8f5f');/* 초록 띠 */
 rbox(SOL,hx+fx*.14+ux*.17,hz+fz*.14+uz*.17,ux,uz,.05,.05,y+.75,y+.95,'#2b2d30');/* 충전 손잡이 */
 for(const o of [-.45,.45])cyl(SOL,hx+fx*.55+ux*o,hz+fz*.55+uz*o,.07,Y0,Y0+.85,6,COL.yel,'#2b2b2b');/* 보호 기둥 */nCh++}
// 표지판(기둥 + 판, 판 면은 아래 글씨 판에서)
const SIGNS=[];/* [x,z,nx,nz(보는 쪽),w,h,y,글씨] */
const BOARD=[];/* 땅 칠 글씨(눕힌 판): [cx,cz,ux,uz(글씨 위쪽 방향),w,h,글씨] */
function sign(x,z,nx,nz,w,h,y,key,pole=true){if(pole)cyl(SOL,x-nx*.06,z-nz*.06,.045,Y0,y+h,6,'#8a9096');SIGNS.push([x,z,nx,nz,w,h,y,key])}
sign(256.2,72,0,1,.9,.9,1.9,'P');sign(256.2,72,0,1,1.4,.38,1.45,'입구서',false);/* 서 입구 */
sign(344,72,0,1,.9,.9,1.9,'P');sign(344,72,0,1,1.4,.38,1.45,'입구동',false);/* 동 입구 */
sign(339.55,GATE.z+3.4,0,1,.7,.7,1.6,'속도10',false);box(SOL,339.5,339.6,Y0+.18,Y0+2.3,GATE.z+3.3,GATE.z+3.4,'#8a9096');
sign(339.55,GATE.z+3.38,0,1,1.0,.36,1.2,'직원',false);
for(const s of STALLS){if(s.t!=='장애인')continue;const hx=s.hx?(s.hx>0?s.x1+.3:s.x0-.3):s.cx,hz=s.hz?(s.hz>0?s.z1+.3:s.z0-.3):s.cz;if(inG(hx,hz)||inW(hx,hz))sign(hx,hz,-(s.hx||0),-(s.hz||0),.42,.55,1.5,'장애판')}
// 땅 칠 글씨: 장애인 그림·전기차 그림·경차·직원 전용·천천히
for(const s of STALLS){if(!s.t)continue;const fx=-(s.hx||0),fz=-(s.hz||0);/* 글씨 위쪽 = 차로 쪽에서 들어오며 읽게 → 머리 쪽 */const ux=-fx,uz=-fz;
 const d=SDP/2-1.6;const cx=s.cx+ux*d*.2,cz=s.cz+uz*d*.2;
 if(s.t==='장애인')BOARD.push([cx,cz,ux,uz,1.5,1.5,'휠체어']);else if(s.t==='전기차'){BOARD.push([cx,cz,ux,uz,1.3,1.3,'플러그']);BOARD.push([cx-ux*1.5,cz-uz*1.5,ux,uz,1.6,.55,'전기차'])}else if(s.t==='경차')BOARD.push([cx,cz,ux,uz,1.6,.6,'경차'])}
BOARD.push([339.5,21,0,-1,4.2,1.1,'직원전용']);BOARD.push([260.55,66,0,-1,4.2,1.1,'천천히']);BOARD.push([339.5,66,0,-1,4.2,1.1,'천천히']);
// 글씨 그림판 한 장(256 칸 4×4)
const KEYS=['P','입구서','입구동','속도10','직원','장애판','휠체어','플러그','전기차','경차','직원전용','천천히'];
const atlas=cvT(1024,1024,(g)=>{g.clearRect(0,0,1024,1024);const cell=(k,f)=>{const i=KEYS.indexOf(k);g.save();g.translate((i%4)*256,Math.floor(i/4)*256);f(g);g.restore()};
 const txt=(t,x,y,s,c,wt=900)=>{g.fillStyle=c;g.font=`${wt} ${s}px "Noto Sans KR","Malgun Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';let fs=s;while(g.measureText(t).width>236&&fs>12){fs--;g.font=`${wt} ${fs}px "Noto Sans KR",sans-serif`}g.fillText(t,x,y)};
 const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
 cell('P',g=>{rr(4,4,248,248,26,'#1f4fa3');rr(14,14,228,228,18,'#2a62c4');txt('P',128,124,210,'#fff')});
 const ent=t=>g=>{rr(2,64,252,128,10,'#1f4fa3');txt(t,128,128,62,'#fff',800)};cell('입구서',ent('주차장 입구'));cell('입구동',ent('주차장 입구'));
 cell('속도10',g=>{g.fillStyle='#fff';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.strokeStyle='#d0261c';g.lineWidth=26;g.beginPath();g.arc(128,128,108,0,7);g.stroke();txt('10',128,134,120,'#111')});
 cell('직원',g=>{rr(2,70,252,116,10,'#2f6a4a');txt('직원 전용',128,128,64,'#fff',800)});
 cell('장애판',g=>{rr(20,4,216,248,12,'#ffffff');rr(30,14,196,150,8,'#1f4fa3');wheel(g,128,92,1.05,'#fff');txt('장애인 전용',128,206,40,'#1f4fa3',900)});
 cell('휠체어',g=>{rr(6,6,244,244,14,'#2f63b8');wheel(g,128,128,1.9,'#fff')});
 cell('플러그',g=>{g.fillStyle='#fff';g.beginPath();g.arc(128,128,112,0,7);g.lineWidth=14;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.fillRect(96,62,16,44);g.fillRect(144,62,16,44);rr(78,100,100,64,14,'#fff');g.fillRect(118,160,20,40);g.beginPath();g.moveTo(140,112);g.lineTo(116,138);g.lineTo(130,138);g.lineTo(114,162);g.lineTo(142,132);g.lineTo(128,132);g.closePath();g.fillStyle='#4f9a6c';g.fill()});
 cell('전기차',g=>txt('전기차',128,128,92,'#fff'));cell('경차',g=>txt('경차',128,128,110,'#fff'));
 cell('직원전용',g=>txt('직원 전용',128,128,74,'#fff'));cell('천천히',g=>txt('천 천 히',128,128,74,'#fff'));
 function wheel(g,x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.strokeStyle=c;g.beginPath();g.arc(-8,-44,11,0,7);g.fill();g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(-10,-28);g.lineTo(-12,8);g.lineTo(18,8);g.lineTo(30,34);g.stroke();g.beginPath();g.moveTo(-12,-12);g.lineTo(14,-12);g.stroke();g.lineWidth=8;g.beginPath();g.arc(-10,20,26,-0.6,3.6);g.stroke();g.restore()}
});
const MTX=new T.MeshLambertMaterial({map:atlas,transparent:true,alphaTest:.35,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,side:T.DoubleSide});
const TX=Acc();
const uvOf=(k)=>{const i=KEYS.indexOf(k),u0=(i%4)/4,v1=1-Math.floor(i/4)/4;return[u0,v1-.25,u0+.25,v1]};
const cropH={입구서:[64,192],입구동:[64,192],직원:[70,186]};
for(const [x,z,nx,nz,w,h,y,k] of SIGNS){let [u0,v0,u1,v1]=uvOf(k);if(cropH[k]){const c=cropH[k];v0=v1-c[1]/1024;v1=v1-c[0]/1024}
 const vx=nz,vz=-nx;/* 보는 사람 기준 오른쪽 */const P=(s,t)=>[x+vx*s,y+t,z+vz*s];const n=[nx,0,nz];const A1=P(-w/2,0),B1=P(w/2,0),C1=P(w/2,h),D1=P(-w/2,h);
 q4(TX,[...A1,u0,v0],[...B1,u1,v0],[...C1,u1,v1],[...D1,u0,v1],n,'#ffffff',true);
 // 판 뒷면(회색 철판)
 q4(SOL,[B1[0]-nx*.02,B1[1],B1[2]-nz*.02],[A1[0]-nx*.02,A1[1],A1[2]-nz*.02],[D1[0]-nx*.02,D1[1],D1[2]-nz*.02],[C1[0]-nx*.02,C1[1],C1[2]-nz*.02],[-nx,0,-nz],'#9aa0a6')}
for(const [cx,cz,ux,uz,w,h,k] of BOARD){const [u0,v0,u1,v1]=uvOf(k);const vx=-uz,vz=ux;/* 오른쪽 = 위쪽을 왼쪽으로 90도 */const rx=-uz,rz=ux;/* 읽는 사람 오른쪽(위쪽 기준 시계 90도) */const P=(s,t)=>[cx+rx*s+ux*t,YD+.002,cz+rz*s+uz*t];
 const A1=P(-w/2,-h/2),B1=P(w/2,-h/2),C1=P(w/2,h/2),D1=P(-w/2,h/2);const cr=(B1[0]-A1[0])*(D1[2]-A1[2])-(B1[2]-A1[2])*(D1[0]-A1[0]);
 const vy=(k==='전기차'||k==='경차'||k==='직원전용'||k==='천천히')?[.32,.68]:[0,1];const V0=v0+.25*vy[0],V1=v0+.25*vy[1];
 if(cr<0)q4(TX,[...A1,u0,V0],[...B1,u1,V0],[...C1,u1,V1],[...D1,u0,V1],UP,'#ffffff',true);else q4(TX,[...A1,u0,V0],[...D1,u0,V1],[...C1,u1,V1],[...B1,u1,V0],UP,'#ffffff',true)}
// ---------- 묶음 ----------
const G=new T.Group();G.name='dept_yard';G.visible=false;G.matrixAutoUpdate=false;S.scene.add(G);
const mk=(acc,m,ro)=>{const g=geo(acc);if(!g)return null;const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.receiveShadow=false;o.castShadow=false;if(ro)o.renderOrder=ro;G.add(o);return o};
mk(A.asph,MAT.asph);mk(A.pav,MAT.pav);mk(A.paint,MAT.paint,1);mk(SOL,MAT.solid);mk(A.lamp,MAT.lamp);mk(TX,MTX,2);
// ---------- 차(시간대 비율) ----------
const CM=W.CARMODELS;const CARS=[];
// 차 스위치(광수 12/13 06:37 '야외 주차장 차 다 빼, 차 구현은 아직이야'): 기본 꺼 둠 — 켜려면 CARS_ON=true 또는 주소 ?yardcars
const CARS_ON=/[?&]yardcars/.test(location.search);
if(CM&&CARS_ON){const DIM=CM.DIM;
 // 가벼운 차 모양(야외용 — 바퀴 6각·면 줄임, 차 한 대 약 130 삼각형): 몸통 흰(차 색 = 인스턴스 색), 유리·바퀴·범퍼는 어두운 색(인스턴스 색이 곱해져도 어두움)
 const carGeo=ty=>{const d=DIM[ty],a=Acc(),L2=d.L/2,W2=d.W/2;
  box(a,-L2,L2,.3,d.Hb,-W2,W2,'#ffffff');
  // 유리 칸(사다리꼴): 아래 g0~g1, 위 r0~r1
  const yb=d.Hb,yt=d.Ht-.07,wa=W2-.07,wb=W2-.18;const P=[[d.g0,yb,-wa],[d.g1,yb,-wa],[d.g1,yb,wa],[d.g0,yb,wa],[d.r0,yt,-wb],[d.r1,yt,-wb],[d.r1,yt,wb],[d.r0,yt,wb]];const gc='#28323b';
  const nrm=(A1,B1,C1)=>{const ux=B1[0]-A1[0],uy=B1[1]-A1[1],uz=B1[2]-A1[2],vx=C1[0]-A1[0],vy=C1[1]-A1[1],vz=C1[2]-A1[2];const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;return n.map(v=>v/l)};
  const F4=(i,j,k,l)=>{const n=nrm(P[i],P[j],P[k]);q4(a,P[i],P[j],P[k],P[l],n,gc)};
  F4(1,2,6,5);/* 앞 유리 */F4(3,0,4,7);/* 뒤 */F4(0,1,5,4);/* 옆(−z) */F4(2,3,7,6);/* 옆(+z) */
  box(a,d.r0,d.r1,yt,d.Ht,-W2+.15,W2-.15,'#ffffff');/* 지붕 */
  for(const sx of [-1,1])for(const sz of [-1,1]){const cx=sx*d.wb,cz=sz*(W2-.1);for(let i=0;i<6;i++){const a0=i/6*Math.PI*2,a1=(i+1)/6*Math.PI*2;const Q=(an,z)=>[cx+Math.cos(an)*d.r,d.r+Math.sin(an)*d.r,z];const z0=cz-.12,z1=cz+.12;const n=[Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0];q4(a,Q(a0,z1),Q(a0,z0),Q(a1,z0),Q(a1,z1),n,'#141517');tri(a,[cx,d.r,cz+sz*.12],sz>0?Q(a0,cz+.12):Q(a1,cz-.12),sz>0?Q(a1,cz+.12):Q(a0,cz-.12),[0,0,sz],'#8d9399')}}
  box(a,L2-.04,L2+.04,.3,.52,-W2+.05,W2-.05,'#2a2c2f');box(a,-L2-.04,-L2+.04,.3,.52,-W2+.05,W2-.05,'#2a2c2f');
  for(const sz of [-1,1]){q4(a,[L2+.005,.62,sz*(W2-.42)-.16],[L2+.005,.62,sz*(W2-.42)+.16],[L2+.005,.75,sz*(W2-.42)+.16],[L2+.005,.75,sz*(W2-.42)-.16],[1,0,0],'#f4f0de');q4(a,[-L2-.005,.66,sz*(W2-.38)+.16],[-L2-.005,.66,sz*(W2-.38)-.16],[-L2-.005,.79,sz*(W2-.38)-.16],[-L2-.005,.79,sz*(W2-.38)+.16],[-1,0,0],'#c41c1c')}
  q4(a,[L2+.045,.36,-.24],[L2+.045,.36,.24],[L2+.045,.48,.24],[L2+.045,.48,-.24],[1,0,0],'#f4f4f0');q4(a,[-L2-.045,.4,.24],[-L2-.045,.4,-.24],[-L2-.045,.52,-.24],[-L2-.045,.52,.24],[-1,0,0],'#f4f4f0');
  return geo(a)};
 const matC=new T.MeshLambertMaterial({vertexColors:true,fog:false});
 // 칸마다 차종·색·앞뒤(씨앗 고정)
 const RC=rng(4242);const PAL=['#f2f2ef','#f2f2ef','#ecebe6','#f4f4f2','#9aa0a6','#b8bcc0','#6c7176','#1c1d20','#202226','#2a2d31','#3a4a6a','#7a2a2a','#5d6b5a','#c9c2b0'];
 const ent=[300,40],door=[336,-18.5];
 for(const s of STALLS){const r=RC();s.ty=s.t==='경차'?2:r<.5?0:r<.84?1:r<.92?2:3;if(s.t==='전기차'&&s.ty===3)s.ty=0;s.col=PAL[Math.floor(RC()*PAL.length)];s.back=RC()<.62;s.jx=(RC()-.5)*.25;s.jr=(RC()-.5)*.05;
  const tg=s.who==='직원'?door:ent;s.pr=Math.hypot(s.cx-tg[0],s.cz-tg[1])+RC()*25+(s.t==='장애인'?60+RC()*80:s.t==='전기차'?20+RC()*40:0)}
 const ORD={손님:STALLS.filter(s=>s.who==='손님').sort((a,b)=>a.pr-b.pr),직원:STALLS.filter(s=>s.who==='직원').sort((a,b)=>a.pr-b.pr)};
 const IM=[0,1,2,3].map(ty=>{const n=STALLS.filter(s=>s.ty===ty).length;if(!n)return null;const m=new T.InstancedMesh(carGeo(ty),matC,n);m.count=0;m.frustumCulled=false;m.matrixAutoUpdate=false;G.add(m);return m});
 // 시간대 비율
 const CUR={손님:[[0,0],[600,0],[630,.12],[840,.88],[930,.97],[1020,.92],[1200,.7],[1290,.05],[1440,0]],/* 주차 안내와 같은 곡선(야외가 먼저 차서 조금 높게) */
  직원:[[0,.06],[360,.08],[420,.3],[540,.86],[600,.92],[1080,.88],[1200,.62],[1320,.22],[1380,.08],[1440,.06]]};/* 직원: 교대(오전 9시 출근·밤 10시 퇴근 매장, 관리·보안 밤 일부) */
 const fr=(c,m)=>{m=((m%1440)+1440)%1440;for(let i=1;i<c.length;i++){const [a,fa]=c[i-1],[b,fb]=c[i];if(m<=b)return fa+(fb-fa)*(m-a)/(b-a)}return 0};
 const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(1,1,1),cc=new T.Color();
 let last='';
 const place=()=>{const t=S.now?S.now():(G2().day||1)*1440+(G2().t||600);const day=Math.floor(t/1440);const jit=k=>(rng(day*7+(k==='직원'?3:1))()-.5)*.06;
  const want={};for(const k of ['손님','직원']){const f=fr(CUR[k],t);want[k]=Math.round(Math.max(0,Math.min(1,f+(f>.02?jit(k):0)))*ORD[k].length)}
  const key=want.손님+'/'+want.직원;if(key===last)return;last=key;const cnt=[0,0,0,0];
  for(const k of ['손님','직원'])for(let i=0;i<want[k];i++){const s=ORD[k][i];const m=IM[s.ty];if(!m)continue;const d=DIM[s.ty];
   const hx=s.hx,hz=s.hz;const head=hx?(hx>0?s.x1:s.x0):(hz>0?s.z1:s.z0);const cen=head-(hx||hz)*(d.L/2+.3);const X=hx?cen:s.cx+s.jx,Z=hx?s.cz+s.jx:cen;
   const fx=s.back?-(hx):hx,fz=s.back?-(hz):hz;/* 앞 방향: 뒤로 세움 = 차로 쪽을 봄 */const ang=Math.atan2(-fz,fx)+s.jr;
   e.set(0,ang,0);q.setFromEuler(e);v.set(X,Y0,Z);m4.compose(v,q,sc);m.setMatrixAt(cnt[s.ty],m4);m.setColorAt(cnt[s.ty],cc.set(s.col).convertSRGBToLinear());cnt[s.ty]++}
  IM.forEach((m,i)=>{if(!m)return;m.count=cnt[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
  API.stat.cars={손님:want.손님,직원:want.직원,합:cnt.reduce((a,b)=>a+b,0)}};
 const G2=()=>S.G||{};
 API.place=place;API.force=t=>{last='';const o=S.now;S.now=()=>t;place();S.now=o};
 CARS.push(...IM.filter(Boolean))}
// ---------- 보이기: 사옥 가까이 단계일 때만 ----------
const J=W.JYP;let lastN=-1,tk=0;
(function loop(){requestAnimationFrame(loop);try{const on=!!(J.root.visible&&J.LOD&&J.LOD.near&&J.LOD.near.visible&&!J.hide&&!J.off);if(G.visible!==on)G.visible=on;
 if(on&&API.place&&(tk++%30===0))API.place();
 const ph=S.PH?S.PH():'',g=S.G||{};const n=ph==='밤'?1:ph==='퇴근'?Math.min(.6,Math.max(0,((g.t||0)-16*60-20)/30)*.6):0;if(Math.abs(n-lastN)>.01){lastN=n;MAT.lamp.emissiveIntensity=1.6*n}}catch(e){}})();
const triN=()=>{let n=0;G.traverse(o=>{if(!o.geometry)return;const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;n+=o.isInstancedMesh?c*o.count:c});return Math.round(n)};
API.G=G;API.count=()=>({calls:G.children.filter(o=>o.isMesh&&(!o.isInstancedMesh||o.count>0)).length,tris:triN(),stalls:L.count(),chargers:nCh,lamps:LAMPS.length});
}
})();
