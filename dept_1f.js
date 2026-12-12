// 지상 1층(1F) — 정문·화장품·명품 잡화·하역장 층 전용 꾸밈(dept_1f.js) — 2026-12-12 Duet2(dept:1F).
// dept_build.js가 F.n==='1F'일 때만 부름. 공용 함수(dept_park.js 자동문·로고·에스컬레이터)를 가져다 쓰고 같은 물건을 두 번 만들지 않음.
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

const API={is,FMAP,door,wall,shell,finishLog};
G.DEPT_1F=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
