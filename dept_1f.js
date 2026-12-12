// 지상 1층(1F) — 정문·화장품·명품 잡화·하역장 층 전용 꾸밈(dept_1f.js) — 2026-12-12 Duet2(dept:1F).
// dept_build.js가 F.n==='1F'일 때만 부름. 공용 함수(dept_park.js 자동문·로고·에스컬레이터)를 가져다 쓰고 같은 물건을 두 번 만들지 않음.
// 2단계: 하역장 트럭 4칸 도크(셔터·도크 실·범퍼·레벨러·바퀴 멈춤턱·트럭 마당) · 화물 EV 2대 앞 노랑 빗금 · 검품장(검품대·바닥 저울)·쓰레기 집하장.
// 1단계(껍데기): 명품 마감(기준.json 종류.명품) · 바깥 손님 출입구 = 유리 자동문 · 바깥(땅·중정) 쪽 손님 벽 = 진열 유리(돌 받침 + 샴페인 멀리언) · 중정 잔디·야외 무대·정문 통로 바닥 · 둘레 보도.
// H = dept_build.js가 넘기는 도구 묶음(HX).
(function(G){'use strict';
const MARBLE='#ECE8E1',CREAM='#E2DACB',BRONZE='#6E5A45',CH='#2B2D30',CHAMP='#A88B5E',GLS='#BCC6C4',DST='#46423E',PAVE='#D6D0C5',PAVE2='#C6BFB3',LAWN='#7F9A62',LAWN2='#748F58',DECK='#8A6B50',GRE='#CFC8BC';
// 명품 마감 바꾸기(기준.json 종류.명품 — 흰 대리석 바닥 · 크림 돌 벽 · 브론즈 문틀). 후방(바닥(후방))은 그대로.
const FMAP={'바닥|#CFCBC2':MARBLE,'바닥|#CFC8BC':'#E8E3DA','바닥|#DCD7CE':'#E8E3DA','바닥|#3A3E44':DST,'바닥(후방)|#B9B4A8':'#9FA19E','바닥(후방)|#B8B3A9':'#9FA19E','벽|#EAE5DC':CREAM,'벽|#E4E0D8':CREAM,'벽|#D9D1C3':CREAM,'문|#CFC8BC':BRONZE,'문|#EAE5DC':BRONZE};/* 화장실·계단·부속실 바닥 = M3, 승강기 바닥 = M4, 후방 = 회색 에폭시(직원후방) */
const CUST=new Set(['shop','service','fnb']);
const is=F=>!!F&&F.n==='1F';
const cust=o=>!!o&&((o.t==='room'&&CUST.has(o.c))||o.t==='corr'||(o.t==='core'&&o.k==='hall'));
const outdoor=o=>!!o&&o.t==='room'&&o.c==='outdoor';
const bbox=pg=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of pg[0]){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}return[a,b,c,d]};
const PK=()=>G.DEPT_PARK;

// ---------- 문: 바깥 ↔ 손님 방 = 유리 자동문(dept_park.js autoDoor 그대로). 정문 로비는 바깥으로 나온 바람막이 유리 상자(2겹) + 유리 캐노피 ----------
function door(H,d,dx,dz,ox,oz,A_,B_){if(!(d.a==='outside'||d.b==='outside'))return false;const rm=[A_,B_].find(o=>o&&o.t==='room');if(!rm||!CUST.has(rm.c)||!PK()||!PK().autoDoor)return false;
 // ox,oz = 보는 쪽(방 안). 바깥 = -ox
 PK().autoDoor(H,d,dx,dz,ox,oz,0);
 const main=/정문/.test(rm.n);if(main){const {A,obox,face,paintQ,fin,stamp}=H;const hw=d.w/2,DV=2.6,HD=2.3,ex=-ox,ez=-oz;PK().autoDoor(H,d,dx,dz,ox,oz,DV);
  for(const s of [-1,1]){const sx=d.p[0]+dx*(hw+.2)*s,sz=d.p[1]+dz*(hw+.2)*s;const P=(t,y)=>[sx+ex*t,y,sz+ez*t];PK().sheet2(H,A.glassA,[P(.1,.05),P(DV-.1,.05),P(DV-.1,HD+.3),P(.1,HD+.3)],[dx*s,0,dz*s],GLS);
   const m=[sx+ex*DV/2,sz+ez*DV/2];obox(m[0],m[1],ex,ez,DV,.06,0,.08,fin(CHAMP,'문'),{blk:false});obox(m[0],m[1],ex,ez,DV,.06,HD+.3,.06,CHAMP,{blk:false})}
  const mc=[d.p[0]+ex*DV/2,d.p[1]+ez*DV/2];paintQ(mc[0],mc[1],dx,dz,d.w+.3,DV-.3,.011,fin('#E8E3DA','바닥'));paintQ(mc[0],mc[1],dx,dz,d.w-.1,DV-.7,.012,'#BDB5A9');/* 전실 바닥 돌 + 매트 */
  // 유리 캐노피(차콜 틀 + 샴페인 테 + 유리 지붕, 3.4 m — 기준서 2-3 겉 '정문 캐노피 차콜 + M6 테') — 위에서 봐도 문이 비침
  const CW=d.w+4.4,CD=DV+2.6,cy=3.4,cc=[d.p[0]+ex*CD/2,d.p[1]+ez*CD/2];const Q=(u,v,y)=>[cc[0]+dx*u+ex*v,y,cc[1]+dz*u+ez*v];
  PK().sheet2(H,A.glassA,[Q(-CW/2,-CD/2,cy),Q(CW/2,-CD/2,cy),Q(CW/2,CD/2,cy),Q(-CW/2,CD/2,cy)],[0,1,0],GLS);
  for(const v of [-CD/2,CD/2]){const p=Q(0,v,0);obox(p[0],p[2],dx,dz,CW,.12,cy-.18,.18,CH,{blk:false});obox(p[0],p[2],dx,dz,CW+.02,.13,cy-.12,.03,CHAMP,{blk:false,noTop:1})}
  for(const u of [-CW/2,CW/2]){const p=Q(u,0,0);obox(p[0],p[2],ex,ez,CD,.12,cy-.18,.18,CH,{blk:false});const q=Q(u,CD/2-.15,0);obox(q[0],q[2],dx,dz,.16,.16,0,cy-.18,CH,{blk:false})}
  H.mark('정문 캐노피',cc[0],cy,cc[1],ex,ez)}
 if(!H.OBJS['1층 출입 자동문'])H.mark('1층 출입 자동문',d.p[0],1.3,d.p[1],-ox,-oz);
 return true}

// ---------- 벽: 바깥(방 없는 칸 · 중정 야외 방) ↔ 손님 쪽 벽 = 진열 유리(쇼윈도). 잘린 높이(WALLH)까지: 석재 기단 0.22 + 유리 + 샴페인 위 테 · 1.6 m마다 샴페인 멀리언 ----------
function wall(H,w){const {REG,A,obox,fin}=H;const R=r=>r>=0?REG[r]:null;const a=R(w.rA),b=R(w.rB);const exA=w.rA<0||outdoor(a),exB=w.rB<0||outdoor(b);
 if(!((exA&&cust(b))||(exB&&cust(a))))return false;
 const {mx,mz,dx,dz,L,t}=w,h=w.h||1.2,nx=-dz,nz=dx;
 obox(mx,mz,dx,dz,L,t,0,.22,fin(GRE,'겉'),{top:GRE,ext:w.ext||0});/* 석재 기단(기준서 2-3 겉 #CFC8BC, 막힘) */
 obox(mx,mz,dx,dz,L,.03,.22,h-.27,GLS,{acc:A.glassA,blk:false,noTop:1});/* 유리 한 장(두께 3 cm, 같은 막힘 줄 안) */
 obox(mx,mz,dx,dz,L,.07,h-.05,.05,fin(CHAMP,'겉'),{blk:false});/* 겉 = 기준서 2-3 '겉' 줄(외벽) *//* 위 테 */
 const n=Math.max(1,Math.round(L/1.6));for(let k=1;k<n;k++){const u=-L/2+k*L/n;obox(mx+dx*u,mz+dz*u,dx,dz,.05,.09,.22,h-.27,CHAMP,{blk:false,noTop:1})}
 W1.n++;W1.L+=L;return true}
const W1={n:0,L:0};

// ---------- 껍데기 마무리: 둘레 보도·중정 바닥·정문 통로·로고 기둥 ----------
function shell(H){const {REG,A,F,face,paintPoly,paintQ,obox,box,fin,mark,pip}=H;
 // 둘레 보도(석재 포장) — 바닥판 바깥 6 m 띠(바닥판보다 2 cm 낮게, 바닥판 옆면이 계단처럼 보임)
 {let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const pg of F.plate)for(const p of pg[0]){x0=Math.min(x0,p[0]);z0=Math.min(z0,p[1]);x1=Math.max(x1,p[0]);z1=Math.max(z1,p[1])}
  const g=6;const P=(x,z)=>[x,-.02,z];face(A.paint,[P(x0-g,z0-g),P(x1+g,z0-g),P(x1+g,z1+g),P(x0-g,z1+g)],[0,1,0],PAVE);
  // 포장 줄눈(3 m 띠) — 칠 몇 줄만
  for(let x=Math.ceil((x0-g)/3)*3;x<x1+g;x+=3)paintQ(x,(z0+z1)/2,0,1,z1-z0+2*g,.04,-.015,PAVE2);}
 // 중정·야외 방 바닥
 for(const o of REG){if(!outdoor(o))continue;const nm=o.n||'';for(const pg of o.r.p){
   if(/잔디/.test(nm)){paintPoly(pg,.004,LAWN,A.paint);const b=bbox(pg);for(let x=Math.ceil(b[0]/2.4)*2.4;x<b[2];x+=4.8){const st=[];for(let z=b[1];z<=b[3];z+=.3)if(pip(pg,x,z))st.push(z);if(st.length>3)paintQ(x+1.2,(st[0]+st[st.length-1])/2,0,1,st[st.length-1]-st[0],2.4,.006,LAWN2)}}/* 잔디 깎은 줄무늬 */
   else if(/무대/.test(nm))paintPoly(pg,.004,DECK,A.paint);
   else paintPoly(pg,.004,fin(GRE,'겉'),A.paint)}}/* 정문 통로 = 바깥 석재 포장(겉) */
 // 정문 통로 로고 기둥(돌 기둥 + 양면 AN'S 로고, 실제 건물식 표지 — 떠 있는 글자 아님)
 const gate=REG.find(o=>outdoor(o)&&/정문 통로/.test(o.n||''));if(gate&&PK()){const b=bbox(gate.r.p[0]);const x=b[0]+1.0,z=b[3]-3.2;
  obox(x,z,0,1,1.4,.5,0,2.8,'#D6CFC2',{top:'#CFC8BC'});H.stamp&&H.stamp(x,z,0,1,.7,.25,0);for(const s of [-1,1]){PK().logo(H,x+s*.252,2.2,z,s,0,1.2,true)}mark('정문 로고 기둥',x,1.4,z,1,0)}
}
function finishLog(){const r={유리벽:W1.n,유리벽_m:+W1.L.toFixed(1)};W1.n=0;W1.L=0;return r}

// ================= 2단계: 하역장(트럭 4칸 도크) · 검품장 · 쓰레기 집하장 =================
const STEEL='#8A8D8F',SLAT='#7A7D80',RUB='#222325',YEL='#D9B23A',ASP='#6A6966',LEV='#8E9398',WHT='#ECEAE4';
const B1S=()=>G.DEPT_B1STORE||(typeof require==='function'?(()=>{try{return require('./dept_b1store.js')}catch(e){return null}})():null);
// 노랑 빗금 네모(가운데 x,z · 축 ax,az · 길이 L(축 방향) · 폭 W): 테두리 + 45° 줄(0.1 m, 0.4 m 간격) — 바닥 칠
function hatch(H,x,z,ax,az,L,W,y){const {paintQ,A}=H;y=y||.013;const nx=-az,nz=ax;const hl=L/2,hw=W/2;
 for(const s of [-1,1]){paintQ(x+nx*s*(hw-.05),z+nz*s*(hw-.05),ax,az,L,.1,y,YEL);paintQ(x+ax*s*(hl-.05),z+az*s*(hl-.05),nx,nz,W,.1,y,YEL)}
 const d=[(ax+nx)/Math.SQRT2,(az+nz)/Math.SQRT2];/* 줄 방향(u+v) */
 for(let c=-(hl+hw)+.4;c<hl+hw-.2;c+=.4){/* u - v = c 인 선 → u+v 방향 */let t0=-1e9,t1=1e9;/* u=(c+t)/2, v=(t-c)/2, |u|<=hl-.1, |v|<=hw-.1 */
  const lim=(k,off,h)=>{/* |(k*t+off)/2|<=h */const a=(-2*h-off)/k,b=(2*h-off)/k;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b))};lim(1,c,hl-.1);lim(1,-c,hw-.1);if(t1-t0<.15)continue;
  const tm=(t0+t1)/2,u=(c+tm)/2,v=(tm-c)/2;const len=(t1-t0)/Math.SQRT2;paintQ(x+ax*u+nx*v,z+az*u+nz*v,d[0],d[1],len,.1,y,YEL)}}
// 벽 하나 찾기(점 가까이, 방향 같은 WSEG): [mx,mz,dx,dz,L,t]
const segAt=(H,x,z,dx,dz)=>H.WSEG.find(w=>Math.abs(w[2]*dz-w[3]*dx)<.05&&Math.abs((x-w[0])*w[2]+(z-w[1])*w[3])<=w[4]/2+.01&&Math.abs(-(x-w[0])*w[3]+(z-w[1])*w[2])<w[5]/2+.25);
// 도크 한 칸: 바깥 벽면 셔터(철 미늘) + 도크 실(검정 테) + 고무 범퍼 2 + 안쪽 도크 레벨러(철판 + 노랑·검정 끝 띠) + 바깥 바퀴 멈춤턱 2
function dockBay(H,bx,zIn,zOut,k){const {obox,paintQ,mark,fin,A}=H;const out=zOut<zIn?-1:1;/* 바깥 쪽 z 부호 */const WALLH=1.2,SW=2.6;
 obox(bx,zOut+out*.08,1,0,SW,.06,0,WALLH+.02,STEEL,{blk:false,top:SLAT});for(let y=.15;y<WALLH;y+=.15)obox(bx,zOut+out*.115,1,0,SW-.06,.01,y,.012,SLAT,{blk:false,noTop:1,noEnds:1});/* 셔터 + 미늘 줄 */
 for(const s of [-1,1]){obox(bx+s*(SW/2+.13),zOut+out*.25,0,1,.34,.26,0,WALLH+.4,RUB,{blk:false});obox(bx+s*(SW/2-.25),zOut+out*.48,1,0,.25,.16,.9,.35,RUB,{blk:false})}/* 도크 실 기둥 + 범퍼 */
 obox(bx,zOut+out*.25,1,0,SW+.52,.3,WALLH+.4,.25,RUB,{blk:false});/* 실 윗 테 */
 const lz=zIn-out*1.25;paintQ(bx,lz,1,0,2.0,2.4,.013,LEV);for(let z=lz-1.1;z<=lz+1.1;z+=.3)paintQ(bx,z,1,0,1.9,.02,.015,'#7E8388');/* 레벨러 철판 + 줄무늬 */
 for(const s of [-1,1])for(let q=0;q<6;q++){const z=lz-1.2+q*.4+.1;paintQ(bx+s*1.06,z,0,1,.2,.12,.016,q%2?RUB:YEL)}/* 양 끝 노랑·검정 띠 */
 for(const s of [-1,1])obox(bx+s*.85,zOut+out*1.7,1,0,.5,.18,0,.12,YEL,{blk:false});/* 바퀴 멈춤턱 */
 if(!k)mark('도크',bx,.6,zOut+out*.3,0,out)}
function dock(H){const {o,REG,F,paintQ,face,A,obox,mark}=H;const b=bbox(o.r.p[0]);const zN=b[1];/* 북쪽 바깥 벽 */
 const w=segAt(H,(b[0]+b[2])/2+3,zN,1,0)||segAt(H,(b[0]+b[2])/2-3,zN,1,0);const t=w?w[5]:.35,wz=w?w[1]:zN;const zIn=wz+t/2,zOut=wz-t/2;
 // 바깥 트럭 마당(아스팔트 + 흰 칸 선) — 둘레 보도 위
 const AX0=b[0]-2,AX1=b[2]+2,AL=18;face(A.paint,[[AX0,-.012,zOut-AL],[AX1,-.012,zOut-AL],[AX1,-.012,zOut],[AX0,-.012,zOut]],[0,1,0],ASP);
 const BX=[b[0]+2.0,b[0]+5.2,b[2]-5.2,b[2]-2.0];/* 가운데 2.4 m 사람·짐 문(300) 비움 — 칸 간격 3.2 m */
 const edges=[BX[0]-1.6,(BX[0]+BX[1])/2,(BX[1]+BX[2])/2-1.0,(BX[1]+BX[2])/2+1.0,(BX[2]+BX[3])/2,BX[3]+1.6];for(const x of edges)paintQ(x,zOut-AL/2-1,0,1,AL-2,.12,-.008,WHT);
 BX.forEach((x,k)=>dockBay(H,x,zIn,zOut,k));
 // 화물 EV 앞 노랑 빗금(문 앞 2.6×2.0)
 const evs=H.DOORS.filter(d=>/하역 화물 EV/.test(d.a+d.b)&&(d.a===o.id||d.b===o.id));for(const d of evs){const into=Math.sign(((b[1]+b[3])/2)-d.p[1])||-1;hatch(H,d.p[0],d.p[1]+into*1.05,1,0,2.6,2.0,.019)}
 // 짐 내리는 칸 선(레벨러 끝 노랑 줄) + 팔레트 짐 · 핸드팔레트(공용 dept_b1store)
 paintQ((b[0]+b[2])/2,zIn+2.7,1,0,b[2]-b[0]-.6,.1,.013,YEL);
 const S=B1S();if(S){S.pallet(H,b[2]-1.2,zIn+4.2,1,0,.9,3);S.pallet(H,b[2]-1.2,zIn+5.5,1,0,.6,4);S.pallet(H,b[0]+1.2,zIn+4.2,1,0,1.1,5);S.palletJack(H,b[0]+2.8,zIn+4.6,0,-1)}
 mark('하역장',(b[0]+b[2])/2,.3,zIn+3,0,1);return true}
// 검품장·쓰레기 집하장: 북쪽 반 = 쓰레기(dept_build wasteRoom — 압축기·분리수거통·종이덩이 그대로), 남쪽 반 = 검품대 2·바닥 저울·팔레트 칸(공용 dept_b1store)
function inspect(H){const {o,I,wasteRoom,paintQ,mark}=H;const zm=(I[1]+I[3])/2;wasteRoom([I[0],I[1],I[2],zm-.6]);
 const S=B1S();if(!S)return true;const x0=I[0],x1=I[2],z0=zm+.6,z1=I[3];const cx=(x0+x1)/2;
 S.inspectTable(H,cx-1.1,z0+.9,1,0);S.inspectTable(H,cx-1.1,z0+3.3,1,0);/* 검품대 2(사이 1.6 m 길) */
 if(x1-cx>2.4)S.floorScale(H,x1-1.0,z0+1.0,0,1);
 paintQ((x0+x1)/2,zm,1,0,x1-x0,.1,.013,YEL);/* 쓰레기 · 검품 나눔 노랑 줄 */
 mark('검품장',cx,.3,z0+2,0,1);return true}
function room(H){const o=H.o;if(o.c!=='dock')return false;if(/하역장/.test(o.n))return dock(H);if(/검품/.test(o.n))return inspect(H);return false}

const API={is,FMAP,door,wall,shell,room,hatch,finishLog};
G.DEPT_1F=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
