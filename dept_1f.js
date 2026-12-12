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
 if(API.STREET.includes(rm.n)&&BR[rm.n]){/* 길가 매장(팀장 12/12 20:34): 공원 쪽 보도에서 들어가는 거리 매장 — 자동문 위 유리 캐노피(차콜 틀 + 샴페인 테, 2.9 m, 기둥 없이 벽에 매닮) + 캐노피 앞 테에 브랜드 금속 글자(S15) */
  const {A,obox}=H;const ex=-ox,ez=-oz,CW=d.w+1.6,CD=1.5,cy=2.9,cc=[d.p[0]+ex*CD/2,d.p[1]+ez*CD/2];const Q=(u,v,y)=>[cc[0]+dx*u+ex*v,y,cc[1]+dz*u+ez*v];
  PK().sheet2(H,A.glassA,[Q(-CW/2,-CD/2,cy),Q(CW/2,-CD/2,cy),Q(CW/2,CD/2,cy),Q(-CW/2,CD/2,cy)],[0,1,0],GLS);
  for(const v of [-CD/2,CD/2]){const p=Q(0,v,0);obox(p[0],p[2],dx,dz,CW,.1,cy-.16,.16,CH,{blk:false});obox(p[0],p[2],dx,dz,CW+.02,.11,cy-.1,.03,CHAMP,{blk:false,noTop:1})}
  for(const u of [-CW/2,CW/2]){const p=Q(u,0,0);obox(p[0],p[2],ex,ez,CD,.1,cy-.16,.16,CH,{blk:false})}
  const b=BR[rm.n],f=Q(0,CD/2+.07,0);H.LABELS.push({t:b.nm,x:f[0],z:f[2],y:cy+.2,w:Math.min(CW*.8,.18*b.nm.length+.2),kind:'wall',nx:ex,nz:ez,fg:CHAMP});
  H.mark('길가 매장 캐노피·간판',cc[0],cy,cc[1],ex,ez)}
 if(!H.OBJS['1층 출입 자동문'])H.mark('1층 출입 자동문',d.p[0],1.3,d.p[1],-ox,-oz);
 return true}

// ---------- 벽: 바깥(방 없는 칸 · 중정 야외 방) ↔ 손님 쪽 벽 = 진열 유리(쇼윈도). 잘린 높이(WALLH)까지: 석재 기단 0.22 + 유리 + 샴페인 위 테 · 1.6 m마다 샴페인 멀리언 ----------
function wall(H,w){const {REG,A,obox,fin}=H;const R=r=>r>=0?REG[r]:null;const a=R(w.rA),b=R(w.rB);const exA=w.rA<0||outdoor(a),exB=w.rB<0||outdoor(b);
 {/* 유리 앞면(자료 gf — 명품 잡화 3곳, 전층 매장 벽 정리 광수 12/12 23:34): 손님 쪽(복도·트인 매장·홀)과 닿는 벽 = 낮은 차콜 받침 + 통유리 + 샴페인 위 테·가는 세로 틀(문 자리는 dept_build가 이미 뺌) */
  const gfR=o=>!!o&&o.t==='room'&&!!o.r&&!!o.r.gf,fr=o=>!!o&&!outdoor(o)&&(o.t==='corr'||!!o.open||(o.t==='core'&&o.k==='hall'));
  if((gfR(a)&&fr(b))||(gfR(b)&&fr(a))){const {mx,mz,dx,dz,L,t}=w,h=w.h||1.2;
   obox(mx,mz,dx,dz,L,t,0,.12,'#3A3633',{top:'#3A3633'});/* 받침(막힘 줄) */
   obox(mx,mz,dx,dz,L,.03,.12,h-.17,GLS,{acc:A.glassA,blk:false,noTop:1});/* 통유리 */
   obox(mx,mz,dx,dz,L,.06,h-.05,.05,CHAMP,{blk:false});
   const n=Math.max(1,Math.round(L/2.4));for(let k=1;k<n;k++){const u=-L/2+k*L/n;obox(mx+dx*u,mz+dz*u,dx,dz,.04,.06,.12,h-.17,CHAMP,{blk:false,noTop:1})}
   if(GFO!==H.WSEG){GFW.length=0;GFO=H.WSEG}GFW.push([mx,mz]);GF1.n++;GF1.L+=L;return true}}
 if(!((exA&&cust(b))||(exB&&cust(a))))return false;
 const {mx,mz,dx,dz,L,t}=w,h=w.h||1.2,nx=-dz,nz=dx;
 obox(mx,mz,dx,dz,L,t,0,.22,fin(GRE,'겉'),{top:GRE,ext:w.ext||0});/* 석재 기단(기준서 2-3 겉 #CFC8BC, 막힘) */
 obox(mx,mz,dx,dz,L,.03,.22,h-.27,GLS,{acc:A.glassA,blk:false,noTop:1});/* 유리 한 장(두께 3 cm, 같은 막힘 줄 안) */
 obox(mx,mz,dx,dz,L,.07,h-.05,.05,fin(CHAMP,'겉'),{blk:false});/* 겉 = 기준서 2-3 '겉' 줄(외벽) *//* 위 테 */
 const n=Math.max(1,Math.round(L/1.6));for(let k=1;k<n;k++){const u=-L/2+k*L/n;obox(mx+dx*u,mz+dz*u,dx,dz,.05,.09,.22,h-.27,CHAMP,{blk:false,noTop:1})}
 W1.n++;W1.L+=L;return true}
const W1={n:0,L:0},GF1={n:0,L:0};

// ---------- 껍데기 마무리: 둘레 보도·중정 바닥·정문 통로·로고 기둥 ----------
/* 천장 방화 셔터(자료 fire_shutter — 중정 카페 x 300 줄): 공용 부품 DEPT_B1FIRE.shutter, 손님 길이라 세운 레일 없이(천장 속) 바닥 가는 줄만 */
function shut1F(H){const FX=G.DEPT_B1FIRE||(typeof require==='function'?(()=>{try{return require('./dept_b1fire.js')}catch(e){return null}})():null);if(!FX||!FX.shutter)return 0;let n=0;
 for(const f of shutLines(H))for(let i=0;i+1<f.pts.length;i++){const a=f.pts[i],b=f.pts[i+1];const ax=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?'x':'z';const s0=ax==='x'?(a[0]<b[0]?a:b):(a[1]<b[1]?a:b);const ln=ax==='x'?Math.abs(b[0]-a[0]):Math.abs(b[1]-a[1]);FX.shutter(H,s0[0],s0[1],ln,ax,{cust:1});n++}return n}
function shell(H){CPDONE=false;shut1F(H);const {REG,A,F,face,paintPoly,paintQ,obox,box,fin,mark,pip}=H;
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
 // 문 칸 잇기: 1층은 문 바깥이 땅(격자 '바닥 밖')이라 문 연결점 칸이 반만 생김 → 문 폭 × 0.6 안의 바닥 밖 칸 = 연결점, 바깥 문 앞 = 보도(문 폭+1.2 m × 2.4 m, 사람 길). 둘레 보도(석재 포장)는 위에서 이미 칠함
 {const {code,C,at,regAt}=H;const set=(x,z,c)=>{const k=at(x,z);if(k>=0&&code[k]===C.NONE)code[k]=c};
  for(const d of H.DOORS){if(d.skip||!d.dir)continue;const ex=d.dir[0],ez=d.dir[1],fx=-ez,fz=ex,hw=d.w/2;
   for(let a=-hw;a<=hw+1e-6;a+=.05)for(let b=-.3;b<=.3+1e-6;b+=.05)set(d.p[0]+ex*a+fx*b,d.p[1]+ez*a+fz*b,C.LINK);
   if(!(d.a==='outside'||d.b==='outside'))continue;const sg=regAt(d.p[0]+fx*.6,d.p[1]+fz*.6)===-2?1:regAt(d.p[0]-fx*.6,d.p[1]-fz*.6)===-2?-1:0;if(!sg)continue;
   for(let a=-hw-.6;a<=hw+.6+1e-6;a+=.05)for(let b=.3;b<=2.4+1e-6;b+=.05)set(d.p[0]+ex*a+fx*b*sg,d.p[1]+ez*a+fz*b*sg,C.WALK)}
  /* 둘레 보도(석재 포장, 위에서 칠한 6 m 띠) 중 바닥판에 붙은 2.6 m = 사람 길 — 피난 출구(공원 쪽)로 나온 사람이 보도를 따라 정문 통로·다른 출입구로 감(검사 ① 12/13). 북쪽 트럭 마당(z < -45)은 빼고 */
  {const {W,H:HH,x0,z0,cs}=H.navGrid||{};if(W){const R=Math.round(2.6/cs),out=k=>code[k]===C.NONE&&H.regAtK(k)===-2;const dist=new Float32Array(W*HH).fill(1e9),q=[];
   for(let k=0;k<W*HH;k++){const r=H.regAtK(k);if(r!==-2){dist[k]=0;q.push(k)}}
   for(let h=0;h<q.length;h++){const k=q[h],i=k%W,j=(k/W)|0;if(dist[k]>=R)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=HH)continue;const nk=nj*W+ni;if(dist[nk]>dist[k]+1){dist[nk]=dist[k]+1;q.push(nk)}}}
   for(let k=0;k<W*HH;k++)if(dist[k]>0&&dist[k]<=R&&out(k)&&z0+((k/W)|0)*cs>-45)code[k]=C.WALK}}}
}
function finishLog(){const r={유리벽:W1.n,유리벽_m:+W1.L.toFixed(1),유리앞면:GF1.n,유리앞면_m:+GF1.L.toFixed(1)};W1.n=0;W1.L=0;GF1.n=0;GF1.L=0;GFW.length=0;return r}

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
 compactor(H);/* 쓰레기 압축기 = 하역장 벽 쪽(검품장은 좁은 띠라 자리 없음, 팀장 12/12) */
 mark('하역장',(b[0]+b[2])/2,.3,zIn+3,0,1);return true}
// 검품장·쓰레기 집하장: 북쪽 반 = 쓰레기(dept_build wasteRoom — 압축기·분리수거통·종이덩이 그대로), 남쪽 반 = 검품대 2·바닥 저울·팔레트 칸(공용 dept_b1store)
// 쓰레기 압축기(벽 쪽 자리, 앞 1.5 m 비움·문 앞 비움) — 검품장에 자리가 없으면 하역장 벽 쪽에(팀장 12/12 '문 앞 말고 다른 자리에'). 층에 하나만
let CPDONE=false;
function compactor(H){if(CPDONE)return false;const {obox,paintQ,mark}=H;for(const [cw,cd] of [[2.4,1.6],[1.7,1.2]]){const cp=wallPick(H,cd,cw,1,.2);if(!cp.length)continue;const q=cp[0],c=[q.x+q.nx*(cd/2+.05),q.z+q.nz*(cd/2+.05)];
  obox(c[0],c[1],q.dx,q.dz,cw-.1,cd-.1,.1,cd>1.4?1.5:1.25,'#4E6B66',{top:'#5b7873'});obox(c[0],c[1],q.dx,q.dz,cw,cd,0,.1,'#3b4046',{blk:false});
  for(const s of [-cw/4,cw/4])paintQ(c[0]+q.dx*s+q.nx*(cd/2+.01),c[1]+q.dz*s+q.nz*(cd/2+.01),q.nx,q.nz,.02,.12,.9,YEL);mark('쓰레기압축기',c[0],1,c[1],q.nx,q.nz);CPDONE=true;return true}return false}
function inspect(H){const {o,I,wasteRoom,paintQ,mark,obox}=H;const ax=I[2]-I[0]>=I[3]-I[1];const Lr=ax?I[2]-I[0]:I[3]-I[1],Dr=ax?I[3]-I[1]:I[2]-I[0];
 // 쓰레기 집하: 큰 네모가 길고 넓을 때만 공용 wasteRoom(압축기·종이 압축기·종이 덩이·분리수거통, 길이 약 10 m 씀). 좁으면(1층 검품장 = 코어 둘레 띠) 벽 쪽 자리에 압축기 1·분리수거통 줄 — 문 앞·화물 EV 앞은 비움(검사 12/12)
 if(Lr>=10.5&&Dr>=2.2){const zm=(I[1]+I[3])/2;wasteRoom([I[0],I[1],I[2],zm-.6]);paintQ((I[0]+I[2])/2,zm,1,0,I[2]-I[0],.1,.013,YEL)}
 else{const R=H.R0?null:null;void R;compactor(H);
  const bc=['#6F8FA8','#4E8C88','#8A6E55','#9b978f'];let k=0;wallPick(H,1.3,.7,4,.12)/* 앞 비움 넉넉히(통 0.75 + 직원 길 1.2 m 넘게 — 검품장 북쪽 좁은 띠에 통이 서서 직원 길 끊김, 12/13) */.forEach(q=>{const c=[q.x+q.nx*.4,q.z+q.nz*.4],col=bc[(k++)%4];obox(c[0],c[1],q.dx,q.dz,.6,.7,.06,.95,col,{top:col});obox(c[0],c[1],q.dx,q.dz,.64,.74,1.01,.05,col,{blk:false});if(k===1)mark('분리수거통',c[0],.6,c[1],q.nx,q.nz)})}
 const S=B1S();if(!S)return true;
 // 검품대 2·바닥 저울: 방 안 빈자리(둘레 1.2 m = 직원 길 폭, 문 앞 비움)
 let nT=0;islands(H,1.8,.8,2,(x,z,ux,uz)=>{S.inspectTable(H,x,z,ux,uz);if(!nT)mark('검품장',x,.3,z,-uz,ux);nT++},1.2);
 islands(H,1.2,1.2,1,(x,z,ux,uz)=>S.floorScale(H,x,z,ux,uz),1.2);
 if(!nT)mark('검품장',(I[0]+I[2])/2,.3,(I[1]+I[3])/2,0,1);return true}
// ---------- 3단계: 매장 기본 꾸밈(브랜드마다 다르게 — RULES 4장 '뼈대는 같이, 모양·색·재질은 브랜드마다') ----------
// 브랜드 이름은 지어낸 이름(실제 상표 아님). 글자 = 기준서 1-3 화장품·명품층 'S15 금속 글자 간판만(판 없음)'.
const BR={
 '화장품 1':{nm:'LUMIÈRE',k:'cos',base:'#F2EEEA',acc:'#B98A78',pan:'#EAD3CC',top:'#F7F4F1',prod:['#E7B9AE','#C98C84','#F3E3DC','#B98A78'],stool:'#E9DCD6'},
 '화장품 2':{nm:'NOIR SÉRÉNITÉ',k:'cos',base:'#1F1F22',acc:'#B8964E',pan:'#2A2A2E',top:'#3A3A3F',prod:['#B8964E','#1F1F22','#E9E2D2','#7A1F2B'],stool:'#2B2B2F'},
 '화장품 3':{nm:'ORBE VERT',k:'cos',base:'#B08B62',acc:'#8FA08A',pan:'#DCE3D6',top:'#E8E1D3',prod:['#8FA08A','#F1ECE0','#5F7A5A','#C9B48E'],stool:'#C9B48E'},
 '명품 잡화 1':{nm:'MAISON BELLE',k:'lux',base:'#5B3F2A',acc:'#A88B5E',pan:'#E8DCC8',top:'#6B4A32',prod:['#8A5530','#2B2D30','#C9A57A','#6E2E2A'],sofa:'#8A5530',rug:'#D9CBB4'},
 '명품 잡화 2':{nm:'NORTÉ',k:'lux',base:'#8E8A84',acc:'#C9CCCF',pan:'#D8D6D2',top:'#A9A6A0',prod:['#2B2D30','#B8B4AE','#6E7378','#8C2F2F'],sofa:'#6E7378',rug:'#C9C6C0'},
 '명품 잡화 3':{nm:'ATELIER LOU',k:'lux',base:'#2B2D30',acc:'#A88B5E',pan:'#EFE9DE',top:'#3A3C40',prod:['#EFE9DE','#A88B5E','#2B2D30','#9C3B2E'],sofa:'#EFE9DE',rug:'#E2DACB'}};
const shd=(h,k)=>{const v=parseInt(h.slice(1),16);const f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return'#'+[f(v>>16),f((v>>8)&255),f(v&255)].map(q=>q.toString(16).padStart(2,'0')).join('')};
let SEATS={};const seat=(n,k)=>{SEATS[n]=(SEATS[n]||0)+k};
// 자리 검사: 상자(가운데 x,z, 긴 쪽 ux,uz, L×W)와 둘레 m 안이 모두 이 방 칸·안 막힘
function fits(H,x,z,ux,uz,L,W,m){const {at,reg,blk,o}=H;const nx=-uz,nz=ux;if(inApron(H,x,z,ux,uz,L,W))return false;if(shutBox(H,x,z,ux,uz,L,W,.7))return false;for(let a=-L/2-m;a<=L/2+m+1e-6;a+=.2)for(let b=-W/2-m;b<=W/2+m+1e-6;b+=.2){const k=at(x+ux*a+nx*b,z+uz*a+nz*b);if(k<0||blk[k])return false;if(H.loose){if(Math.abs(a)<=L/2+.2&&Math.abs(b)<=W/2+.2&&!H.pip(o.r.p[0],x+ux*a+nx*b,z+uz*a+nz*b))return false}else if(reg[k]!==o.ix)return false}return true}/* loose: 트인 로비(격자 방 번호가 홀과 합쳐짐) — 몸통은 방 다각형 안, 둘레는 막힘만 아니면 됨 */
/* 문 앞 비움(문 폭+1.4 m × 안·밖 2.6 m) — 매장 꾸밈이 문 앞 손님 길(1.8 m)을 막지 않게(검사 문→사람 길, 12/12) */const inApron=(H,x,z,ux,uz,L,W)=>{const nx=-uz,nz=ux;for(const d of H.DOORS){if(d.skip||!d.dir)continue;if(Math.hypot(d.p[0]-x,d.p[1]-z)>d.w/2+L+W+4)continue;const ex=d.dir[0],ez=d.dir[1],fx=-ez,fz=ex;for(let a=-L/2-.3;a<=L/2+.3+1e-6;a+=.2)for(let b=-W/2-.3;b<=W/2+.3+1e-6;b+=.2){const px=x+ux*a+nx*b-d.p[0],pz=z+uz*a+nz*b-d.p[1];if(Math.abs(px*ex+pz*ez)<=d.w/2+.7&&Math.abs(px*fx+pz*fz)<=(H.apronN||2.6))return true}}return false}/* H.apronN: 작은 방(수유실·대여 칸)은 문 앞 1.3 m만 비움(팀장 12/12 '문 앞 1.2 m') */;
const underEsc=(H,x,z,r)=>{for(const c of (H.F&&H.F.cores)||[])for(const e of c.parts||[]){if(e.k!=='esc'||!e.p)continue;const g=e.p[0];if(H.pip(g,x,z))return true;for(let a=0;a<6.28;a+=.785)if(H.pip(g,x+Math.cos(a)*r,z+Math.sin(a)*r))return true}return false};/* 에스컬레이터(위 층으로 올라가는 몸통) 밑·곁은 비움 */
const nearDoor=(H,x,z,r)=>H.DOORS.some(d=>!d.skip&&Math.hypot(d.p[0]-x,d.p[1]-z)<d.w/2+r);
/* 트인 매장(전층 매장 벽 정리, 광수 12/12 23:34 허락 — 자료 op·gf·fire_shutter, RULES 4장 '매장은 뻥 뚫린 구조'): 벽 진열은 진짜 벽 앞에만, 셔터 줄 밑은 비움 */
let GFO=null;const GFW=[];/* 유리 앞면으로 그린 벽 조각 — 등 뒤 '진짜 벽'으로 치지 않음 */
const realWall=(H,x,z)=>{const W=H.WSEG;if(!W)return true;for(const w of W){const mx=w[0],mz=w[1],dx=w[2],dz=w[3],L=w[4],t=w[5];const px=x-mx,pz=z-mz;const a=px*dx+pz*dz,b=Math.abs(-px*dz+pz*dx);if(Math.abs(a)<=L/2+.02&&b<=t/2+.08)return GFO!==H.WSEG||!GFW.some(g=>Math.abs(g[0]-mx)<.01&&Math.abs(g[1]-mz)<.01)}return false};
const shutLines=H=>((H.F&&(H.F.features||H.F.feat))||[]).filter(f=>f&&f.type==='fire_shutter'&&f.pts&&f.pts.length>1);
const nearShut=(H,x,z,r)=>{for(const f of shutLines(H))for(let i=0;i+1<f.pts.length;i++){const a=f.pts[i],b=f.pts[i+1];const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;const px=x-a[0],pz=z-a[1];const u=px*dx+pz*dz;if(u<-r||u>L+r)continue;if(Math.abs(-px*dz+pz*dx)<r)return true}return false};
const shutBox=(H,x,z,ux,uz,L,W,r)=>{if(!shutLines(H).length)return false;const nx=-uz,nz=ux;for(let a=-L/2;a<=L/2+1e-6;a+=.25)for(let b=-W/2;b<=W/2+1e-6;b+=.25)if(nearShut(H,x+ux*a+nx*b,z+uz*a+nz*b,r))return true;return false};/* 셔터 내려오는 줄 양옆 r(0.7 m) 안 물건 0 */
// 벽 쪽 자리: 방 다각형의 곧은 변(바깥 진열창 변 빼고)을 따라 0.25 m씩 — 앞 1.5 m 비고 문에서 떨어진 곳(비스듬한 벽도 됨)
const ringOf=o=>o.r.p[0][0];
const polyA=r=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
function wallPick(H,dep,wid,maxN,gap){const {o,at,reg,blk,regAt,REG}=H;const out=[];const rg=ringOf(o);const isOut=k=>k<0||(REG[k]&&REG[k].c==='outdoor');
 const n=rg.length,dev=(a,b,c)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return Math.abs((b[0]-a[0])*(a[1]-c[1])-(a[0]-c[0])*(b[1]-a[1]))/L};const chords=[];
 for(let i=0;i<n;){let j=i+1;while(j<i+n-1){const k=j+1;let ok=true;for(let q=i+1;q<=j;q++)if(dev(rg[i],rg[k%n],rg[q%n])>.05){ok=false;break}if(!ok)break;j=k}chords.push([rg[i],rg[j%n]]);i=j}

 for(let ci=0;ci<chords.length&&out.length<maxN;ci++){const A0=chords[ci][0],B0=chords[ci][1];const L=Math.hypot(B0[0]-A0[0],B0[1]-A0[1]);if(L<wid+.4)continue;const dx=(B0[0]-A0[0])/L,dz=(B0[1]-A0[1])/L;let nx=-dz,nz=dx;
  const mx=(A0[0]+B0[0])/2,mz=(A0[1]+B0[1])/2;if(regAt(mx+nx*.6,mz+nz*.6)!==o.ix){nx=-nx;nz=-nz;if(regAt(mx+nx*.6,mz+nz*.6)!==o.ix)continue}
  if(isOut(regAt(mx-nx*.6,mz-nz*.6)))continue;/* 바깥(진열창) 변 */
  for(let u=wid/2+.2;u<=L-wid/2-.2&&out.length<maxN;u+=.25){const x=A0[0]+dx*u+nx*.13,z=A0[1]+dz*u+nz*.13;if(out.some(q=>Math.hypot(q.x-x,q.z-z)<wid+(gap||.1)))continue;let ok=true;
   for(let a=-wid/2;a<=wid/2+1e-6&&ok;a+=.2)for(let b=.3;b<=dep+(H.frontClr||1.5)+1e-6&&ok;b+=.2){const k=at(x+dx*a+nx*b,z+dz*a+nz*b);if(k<0||reg[k]!==o.ix||blk[k])ok=false}
   if(ok){/* 뒤에 진짜 벽이 있어야(열린 경계·빈 구멍 앞에 서지 않게) */for(const a of [-wid/2+.2,0,wid/2-.2]){let w=false;for(const b of [-.25,-.15,-.05,.05,.15])if(blk[at(x+dx*a+nx*b,z+dz*a+nz*b)]||at(x+dx*a+nx*b,z+dz*a+nz*b)<0)w=true;if(!w){ok=false;break}}}
   if(ok&&H.WSEG){/* 막힌 칸(에스컬레이터 몸통·EV)만 있고 그린 벽은 없는 곳(트인 매장 12/13) · 유리 앞면 → 벽 진열 안 붙임 */for(const a of [-wid/2+.15,-wid/4,0,wid/4,wid/2-.15])if(!realWall(H,x+dx*a-nx*.13,z+dz*a-nz*.13)){ok=false;break}}
   if(ok&&nearShut(H,x+nx*dep/2,z+nz*dep/2,wid/2+.7))ok=false;
   if(!ok||nearDoor(H,x,z,wid/2+1.0)||H.DOORS.some(d=>!d.skip&&/화물/.test(d.a+d.b)&&Math.hypot(d.p[0]-x,d.p[1]-z)<wid/2+4.0)/* 화물 EV 문 ~ 매장 사이 직원 길(1.2 m) 비움 — 명품 잡화 1 좁은 꼭지(12/13) */||inApron(H,x+nx*dep/2,z+nz*dep/2,dx,dz,wid,dep))continue;out.push({x,z,dx,dz,nx,nz})}}return out}
// 벽 진열장 한 칸(뒤판·위 빛줄·선반 4단·상품 묶음) — 화장품(작은 병 줄)·명품(가방·구두 칸) 브랜드 색
function wallBay(H,s,b,wid,first){const {obox,face,A,stamp}=H;const dep=.42,c=[s.x+s.nx*dep/2,s.z+s.nz*dep/2];const ux=s.dx,uz=s.dz;const P=(u,v,y)=>[s.x+ux*u+s.nx*v,y,s.z+uz*u+s.nz*v];
 face(A.solid,[P(-wid/2,.02,0),P(wid/2,.02,0),P(wid/2,.02,2.5),P(-wid/2,.02,2.5)],[s.nx,0,s.nz],b.pan);/* 뒤판 */
 obox(c[0],c[1],ux,uz,wid,dep,0,.18,b.base,{blk:false,top:shd(b.base,1.1)});/* 걸레받이 받침 */
 face(A.glow,[P(-wid/2+.06,.04,2.28),P(wid/2-.06,.04,2.28),P(wid/2-.06,.04,2.34),P(-wid/2+.06,.04,2.34)],[s.nx,0,s.nz],'#FFE8CC');/* 위 간접 빛줄 */
 for(const e of [-1,1])obox(s.x+ux*e*(wid/2-.02)+s.nx*dep/2,s.z+uz*e*(wid/2-.02)+s.nz*dep/2,ux,uz,.04,dep,0,2.4,b.acc,{blk:false,noEnds:1});/* 옆 금속 기둥 */
 const lv=b.k==='cos'?[.62,1.02,1.42,1.82]:[.7,1.3,1.9];
 lv.forEach((y,i)=>{obox(c[0],c[1],ux,uz,wid-.06,dep-.04,y-.025,.025,b.k==='cos'?'#E9EEF0':b.top,{blk:false,acc:b.k==='cos'?A.glassA:A.solid});/* 선반(화장품 = 유리) */
  if(b.k==='cos'){for(let q=0;q<3;q++){const u=-wid/2+.2+q*(wid-.4)/2;const p=P(u,dep*.45,0);obox(p[0],p[2],ux,uz,(wid-.5)/3,.12,y,.12+((q+i)%2)*.05,b.prod[(q+i)%b.prod.length],{blk:false,top:shd(b.prod[(q+i)%b.prod.length],1.15)})}}
  else{const n=wid>1.3?2:1;for(let q=0;q<n;q++){const u=n===1?0:(q?.32:-.32)*wid;const p=P(u,dep*.5,0);const col=b.prod[(q+i*2)%b.prod.length];
   if(i===0){obox(p[0],p[2],ux,uz,.3,.11,y,.09,col,{blk:false});obox(p[0]+ux*.32,p[2]+uz*.32,ux,uz,.3,.11,y,.09,col,{blk:false})}/* 구두 한 켤레 */
   else{obox(p[0],p[2],ux,uz,.34,.14,y,.24,col,{blk:false,top:shd(col,1.15)});obox(p[0],p[2],ux,uz,.2,.012,y+.24,.08,shd(col,.8),{blk:false,noTop:1})}}}});/* 가방 + 손잡이 */
 stamp(c[0],c[1],ux,uz,wid/2,dep/2);
 if(first){H.LABELS.push({t:b.nm,x:s.x+s.nx*.03,z:s.z+s.nz*.03,y:2.62,w:Math.min(wid*.9,.18*b.nm.length+.2),kind:'wall',nx:s.nx,nz:s.nz,fg:b.k==='cos'&&b.base==='#1F1F22'?b.acc:shd(b.acc,.75)});H.mark('브랜드 글자',s.x,2.62,s.z,s.nx,s.nz)}}
// 화장품 섬 판매대(받침·거울 윗판·테스터 줄·작은 거울) + 한쪽 긴 변 메이크업 의자 2
function cosIsland(H,x,z,ux,uz,L,W,b){const {obox,face,A,cylA}=H;const nx=-uz,nz=ux;const P=(u,v,y)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];
 obox(x,z,ux,uz,L,W,0,.08,shd(b.base,.7),{blk:false,noTop:1});obox(x,z,ux,uz,L-.06,W-.06,.08,.8,b.base,{top:b.top});
 obox(x,z,ux,uz,L+.02,W+.02,.88,.03,b.acc,{blk:false,noTop:1});face(A.solid,[P(-L/2,-W/2,.912),P(L/2,-W/2,.912),P(L/2,W/2,.912),P(-L/2,W/2,.912)],[0,1,0],b.top);
 obox(x,z,ux,uz,L*.7,.06,.91,.32,'#DDE6EA',{blk:false,acc:A.glassA});/* 가운데 유리 칸막이 */
 for(const sv of [-1,1])for(let q=0;q<4;q++){const u=-L/2+.3+q*(L-.6)/3;const p=P(u,sv*W*.28,0);const col=b.prod[q%b.prod.length];obox(p[0],p[2],ux,uz,.14,.1,.912,.09+(q%2)*.05,col,{blk:false,acc:A.fine,top:shd(col,1.2)})}
 for(const sv of [-1,1]){const p=P(L/2-.25,sv*.05,0);obox(p[0],p[2],ux,uz,.22,.02,.95,.3,'#EEF3F4',{blk:false,acc:A.metal})}/* 작은 거울 */
 for(const u of [-L/4,L/4]){const p=P(u,W/2+.42,0);cylA(A.solid,[p[0],0,p[2]],[p[0],.62,p[2]],.03,4,'#B9B6B0');obox(p[0],p[2],ux,uz,.38,.38,.62,.06,b.stool,{blk:false,top:shd(b.stool,1.1)});H.stamp(p[0],p[2],ux,uz,.2,.2)}seat(H.o.n,2)}
// 명품 받침대(2단 돌 받침 + 가방 2)
function luxPlinth(H,x,z,ux,uz,b){const {obox}=H;const nx=-uz,nz=ux;obox(x,z,ux,uz,1.3,.8,0,.32,b.top,{top:shd(b.top,1.12)});obox(x,z,ux,uz,1.1,.6,.32,.12,b.acc,{blk:false});
 for(const s of [-1,1]){const p=[x+ux*s*.28,z+uz*s*.28];const col=b.prod[(s+1)/2+1];obox(p[0],p[1],ux,uz,.38,.16,.44,.28,col,{blk:false,top:shd(col,1.15)});obox(p[0],p[1],ux,uz,.24,.014,.72,.1,shd(col,.8),{blk:false,noTop:1})}}
// 소파(받침·등·팔걸이) — fx,fz = 앉은 사람이 보는 쪽
function sofa(H,x,z,fx,fz,L,col){const {obox}=H;const ux=-fz,uz=fx;obox(x,z,ux,uz,L,.8,.1,.32,col,{top:shd(col,1.1)});obox(x-fx*.32,z-fz*.32,ux,uz,L,.16,.42,.4,shd(col,.92),{blk:false});
 for(const e of [-1,1])obox(x+ux*e*(L/2-.08),z+uz*e*(L/2-.08),ux,uz,.16,.8,.42,.2,shd(col,.88),{blk:false});obox(x,z,ux,uz,L-.1,.7,0,.1,'#2B2D30',{blk:false,noTop:1});seat(H.o.n,Math.max(1,Math.floor(L/.62)))}
/* 가운데 소파는 등 맞댄 한 쌍(RULES 4장 '의자·벤치 놓는 법', 광수 12/12 22:42) — (x,z) = 두 등받이가 맞닿는 줄 가운데, u = 소파 길이 방향, 깊이 1.6 m */
function pairSofa(H,x,z,ux,uz,L,col){const nx=-uz,nz=ux;sofa(H,x+nx*.4,z+nz*.4,nx,nz,L,col);sofa(H,x-nx*.4,z-nz*.4,-nx,-nz,L,col)}
// 섬 자리 찾기(방 가장 큰 네모 안, 둘레 1.85 m 비움 = 손님 길 1.8 m, 문 앞 비움)
function islands(H,L,W,maxN,draw,m,fw){const {R0,o}=H;if(!R0)return 0;m=m===undefined?1.5:m;fw=fw||W;const ax=(R0[2]-R0[0])>=(R0[3]-R0[1]);const ux=ax?1:0,uz=ax?0:1;const bb=bbox(o.r.p[0]);let n=0;
 for(let z=bb[1]+.5;z<=bb[3]-.5&&n<maxN;z+=.3)for(let x=bb[0]+.5;x<=bb[2]-.5&&n<maxN;x+=.3){if(nearDoor(H,x,z,2.4))continue;if(!fits(H,x,z,ux,uz,L,fw,m))continue;if(underEsc(H,x,z,Math.max(L,fw)/2+1.2))continue;draw(x,z,ux,uz);n++}return n}
/* 트인 매장 가장자리 줄(전층 매장 벽 정리 12/13 — 지하1층 리모델링 단계 22 방식): 복도·트인 곳으로 열린 변(그린 벽 없음)을 따라 안쪽 0.35 m에 낮은 진열대(0.9 m 아래) — 손님이 멀리까지 봄, 진열대 사이 2.2 m 틈 = 들어가는 길 */
function lowUnit(H,x,z,ux,uz,U,D,b){const {obox,A}=H;const nx=-uz,nz=ux;
 if(b.k==='cos'){obox(x,z,ux,uz,U,D,0,.08,shd(b.base,.7),{noTop:1});obox(x,z,ux,uz,U-.04,D-.04,.08,.74,b.base,{top:b.top,blk:false});obox(x,z,ux,uz,U+.02,D+.02,.82,.03,b.acc,{blk:false,noTop:1});
  obox(x,z,ux,uz,U-.1,D-.16,.85,.06,'#E9EEF0',{blk:false,acc:A.glassA});/* 위 유리 단 */for(const sv of [-1,1])for(let q=0;q<4;q++){const u=-U/2+.22+q*(U-.44)/3;const col=b.prod[(q+(sv>0?1:0))%b.prod.length];obox(x+ux*u+nx*sv*D*.22,z+uz*u+nz*sv*D*.22,ux,uz,.13,.1,.91,.08+(q%2)*.05,col,{blk:false,top:shd(col,1.2)})}}
 else{obox(x,z,ux,uz,U,D,0,.66,b.top,{top:shd(b.top,1.12)});obox(x,z,ux,uz,U+.03,D+.03,.66,.04,b.acc,{blk:false,noTop:1});
  for(const sv of [-1,1]){const col=b.prod[(sv+1)/2+1];const p=[x+ux*sv*U*.24,z+uz*sv*U*.24];obox(p[0],p[1],ux,uz,.36,.15,.7,.26,col,{blk:false,top:shd(col,1.15)});obox(p[0],p[1],ux,uz,.22,.014,.96,.09,shd(col,.8),{blk:false,noTop:1})}}}
function edgeRow(H,b){const {o}=H;if(!o.r||!o.r.op||!H.WSEG)return 0;const rg=ringOf(o),n=rg.length;let cnt=0;const U=b.k==='cos'?1.6:1.4,D=.6,GAP=2.2,INS=.35;
 /* 둘레를 한 줄(호 길이)로 펴서 걸음 — 굽은 복도 변(짧은 조각 여럿)도 유닛 길이 안에서 거의 곧으면(0.12 m 안) 놓음 */
 const cum=[0];for(let k=1;k<=n;k++){const a=rg[k-1],c=rg[k%n];cum.push(cum[k-1]+Math.hypot(c[0]-a[0],c[1]-a[1]))}const P=cum[n];
 const at_=t=>{t=((t%P)+P)%P;let k=1;while(k<n&&cum[k]<t)k++;const a=rg[k-1],c=rg[k%n],f=(t-cum[k-1])/((cum[k]-cum[k-1])||1);return[a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f]};
 let t=0;while(t<P){const p0=at_(t-U/2),p1=at_(t+U/2),L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);if(L<U*.97){t+=.3;continue}const dx=(p1[0]-p0[0])/L,dz=(p1[1]-p0[1])/L;
  let dev=0;for(let q=-U/2;q<=U/2+1e-6;q+=.2){const pq=at_(t+q);dev=Math.max(dev,Math.abs(-(pq[0]-p0[0])*dz+(pq[1]-p0[1])*dx))}if(dev>.12){t+=.3;continue}
  const m=at_(t);let nx=-dz,nz=dx;if(H.regAt(m[0]+nx*.6,m[1]+nz*.6)!==o.ix){nx=-nx;nz=-nz;if(H.regAt(m[0]+nx*.6,m[1]+nz*.6)!==o.ix){t+=.3;continue}}
  const out=H.regAt(m[0]-nx*.6,m[1]-nz*.6);if(out<0||outdoor(H.REG[out])||!(H.REG[out].open||(H.REG[out].t==='core'&&H.REG[out].k==='hall'))){t+=.3;continue}/* 바깥(진열창)·뒤쪽 시설 변은 그대로 */
  if([p0,m,p1].some(q=>realWall(H,q[0],q[1]))){t+=.3;continue}/* 벽 남은 곳은 벽 진열 몫 */
  const x=m[0]+nx*(INS+D/2),z=m[1]+nz*(INS+D/2);if(fits(H,x,z,dx,dz,U,D,.2)&&fits(H,x+nx*(D/2+1.15),z+nz*(D/2+1.15),dx,dz,U,1.9,0)/* 진열대 안쪽 앞 손님 길 1.8 m(좁은 띠 매장 12/13) */&&!nearDoor(H,x,z,U/2+1.0)&&!underEsc(H,x,z,U/2+.9)){lowUnit(H,x,z,dx,dz,U,D,b);cnt++;t+=U+GAP}else t+=.3}
 if(cnt)H.mark('가장자리 낮은 진열대',(H.R0[0]+H.R0[2])/2,.5,(H.R0[1]+H.R0[3])/2,0,1);return cnt}
/* 트인 구역 바닥 경계·매단 간판(지하1층 단계 23 방식 — 같은 모양): 구역 바닥 색 + 복도·트인 곳과 닿는 변 짙은 황동 줄눈 0.08 m + 복도 쪽 가장 긴 변 위 매단 간판(차콜 판·금색 선, 기준서 2판) */
const ZC1F={'화장품 1':'#EADFD8','화장품 2':'#D8D2CA','화장품 3':'#DDE1D4','고객센터·물품보관':'#E3DDD1','유모차·휠체어 대여':'#E3DDD1','정문 로비(동)·컨시어지':'#DED4C4','중정 카페':'#D9CCB7'};
const ZT1F={'고객센터·물품보관':'고객센터'};/* 컨시어지·중정 카페 매단 판은 뺌 — 표지 목록(floor_gate ③ 기준서 17종) 밖 글자판(12/13). 카페는 카운터 글자·컨시어지는 데스크로 알아봄 */
function zone1F(H){const {o}=H;if(!o.r||!o.r.op||!H.paintPoly)return;const base=o.n.replace(/-\d+$/,'');const col=ZC1F[base];if(!col)return;for(const pg of o.r.p)H.paintPoly(pg,.0095,col);
 const t=base===o.n?((BR[base]&&BR[base].nm)||ZT1F[base]):null;let best=null;const runs=[];let run=null;
 for(const pg of o.r.p){const r=pg[0];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let n=[-dz,dx];const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(H.regAt(mx+n[0]*.4,mz+n[1]*.4)!==o.ix)n=[dz,-dx];
  const ri=H.regAt(mx-n[0]*.4,mz-n[1]*.4);if(!(ri>=0&&ri!==o.ix&&H.REG[ri]&&(H.REG[ri].open||(H.REG[ri].t==='core'&&H.REG[ri].k==='hall'))))continue;if(realWall(H,mx,mz))continue;
  H.paintQ(mx+n[0]*.04,mz+n[1]*.04,dx,dz,L,.08,.0115,'#7D6B52');/* 경계 줄눈(짙은 황동) */
  if(H.REG[ri].t==='corr'){const ang=Math.atan2(dz,dx);if(run&&run.k===i-1&&Math.abs(((ang-run.a0+9.42)%6.283)-3.14)<.17){run.k=i;run.b=b;run.L+=L;run.pts.push(b)}else{run={k:i,a:a,b:b,a0:ang,L,n,pts:[a,b]};runs.push(run)}}}}
 for(const r_ of runs){const dx=r_.b[0]-r_.a[0],dz=r_.b[1]-r_.a[1],L=Math.hypot(dx,dz);if(L>=3&&(!best||L>best.L)){let h=r_.L/2,mx=r_.a[0],mz=r_.a[1];for(let q=1;q<r_.pts.length;q++){const a_=r_.pts[q-1],b_=r_.pts[q],l_=Math.hypot(b_[0]-a_[0],b_[1]-a_[1]);if(h<=l_){mx=a_[0]+(b_[0]-a_[0])*h/(l_||1);mz=a_[1]+(b_[1]-a_[1])*h/(l_||1);break}h-=l_}/* 간판 = 굽은 변 가운데(호 위) */let n=[-dz/L,dx/L];if(H.regAt(mx+n[0]*1.0,mz+n[1]*1.0)!==o.ix)n=[-n[0],-n[1]];best={mx,mz,dx:dx/L,dz:dz/L,n,L}}}/* 굽은 복도 변은 이어진 조각(꺾임 10° 안)을 한 줄로 */
 if(best&&t){const w=Math.min(3.2,1.0+t.replace(/ /g,'').length*.22),y=2.75,h=.42;const c=[best.mx+best.n[0]*.6,best.mz+best.n[1]*.6];const nx=-best.n[0],nz=-best.n[1];
  H.obox(c[0],c[1],best.dx,best.dz,w,.06,y-h/2,h,'#2B2A28',{blk:false,top:'#2B2A28'});H.obox(c[0],c[1],best.dx,best.dz,w+.04,.07,y-h/2-.03,.03,'#B89B6A',{blk:false});
  for(const sd of [-1,1]){const q=[c[0]+best.dx*sd*(w/2-.15),c[1]+best.dz*sd*(w/2-.15)];H.cylA(H.A.fine,[q[0],y+h/2,q[1]],[q[0],y+h/2+.9,q[1]],.008,3,'#A6A6A2')}
  for(const sd of [1,-1])H.LABELS.push({t,x:c[0]+nx*.035*sd,z:c[1]+nz*.035*sd,y,w:w-.2,kind:'wall',nx:nx*sd,nz:nz*sd,fg:'#F4F0E8'});
  if(H.hangRec)H.hangRec('구역간판 '+t,c[0],y,c[1],nx,nz,w,h);H.mark('구역간판',c[0],y,c[1],nx,nz)}}
function shopFit(H,b){const {o,mark}=H;const area=polyA(ringOf(o));
 const wid=b.k==='cos'?1.2:1.5;H.frontClr=1.95;/* 벽 진열 앞 손님 길 1.8 m(+0.15) — 좁은 띠 매장(화장품 2-2)에서 벽 진열이 문→복도 길을 끊음(검사 ①, 12/13) */const ws=wallPick(H,.42,wid,Math.round(area/9),.05);H.frontClr=0;
 let far=-1,fi=0;const d0=H.DOORS.find(d=>!d.skip&&(d.a===o.id||d.b===o.id)&&(d.a==='corridor'||d.b==='corridor'))||H.DOORS.find(d=>!d.skip&&(d.a===o.id||d.b===o.id));
 ws.forEach((s,i)=>{const dd=d0?Math.hypot(s.x-d0.p[0],s.z-d0.p[1]):0;if(dd>far){far=dd;fi=i}});ws.forEach((s,i)=>wallBay(H,s,b,wid,i===fi));
 let nI=0;if(b.k==='cos')nI=islands(H,2.4,.9,Math.max(1,Math.floor(area/28)),(x,z,ux,uz)=>{cosIsland(H,x,z,ux,uz,2.4,.9,b);if(!H.__i1)H.__i1=[x,z,-uz,ux]},1.8);/* 섬 둘레 1.8 m = 손님 길 폭(검사 1.8 m) — 섬 사이·벽 사이로 매장 안쪽이 끊기지 않게 */
 else{const R=H.R0;let rugDone=false;nI=islands(H,1.3,.8,Math.max(1,Math.floor(area/22)),(x,z,ux,uz)=>{if(!rugDone){H.paintQ(x,z,ux,uz,3.4,2.4,.012,b.rug);rugDone=true}luxPlinth(H,x,z,ux,uz,b);if(!H.__i1)H.__i1=[x,z,-uz,ux]},1.8);
  const sw=wallPick(H,.8,1.8,1,.1);sw.forEach(q=>sofa(H,q.x+q.nx*.55,q.z+q.nz*.55,q.nx,q.nz,1.8,b.sofa));if(!sw.length&&!islands(H,1.8,1.6,1,(x,z,ux,uz)=>pairSofa(H,x,z,ux,uz,1.8,b.sofa),1.8)){const sw2=wallPick(H,.8,1.4,1,.1);sw2.forEach(q=>sofa(H,q.x+q.nx*.55,q.z+q.nz*.55,q.nx,q.nz,1.4,b.sofa));if(!sw2.length)for(const [L_,m] of [[1.4,1.5],[1.4,1.3],[1.4,1.2],[1.0,1.2]])if(islands(H,L_,1.6,1,(x,z,ux,uz)=>pairSofa(H,x,z,ux,uz,L_,b.sofa),m))break}/* 문 앞 비움 때문에 빠진 소파 → 다른 벽에 작은 소파(팀장 12/12) */void R}
 edgeRow(H,b);
 if(H.__i1)/* 사진 자리 = 매장 첫 판매대(트인 매장 안쪽, 12/13 — 방 가운데는 코어 벽만 찍혔음) */mark(b.k==='cos'?'화장품 매장':'명품 매장',H.__i1[0],.5,H.__i1[1],H.__i1[2],H.__i1[3]);return true}
/* 방 틀(직사각형에 가까운 작은 방): 가장 긴 벽 = u축, 그 벽에서 안쪽 = v. 문이 그 벽 쪽이면 반대 벽을 등으로(flip). P(u,v) = u0부터의 거리 */
function frame(H,noFlip){const rg=ringOf(H.o),n=rg.length;let bi=0,bl=0;for(let i=0;i<n;i++){const a=rg[i],b=rg[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;bi=i}}
 const A=rg[bi],B=rg[(bi+1)%n],dx=(B[0]-A[0])/bl,dz=(B[1]-A[1])/bl;let nx=-dz,nz=dx;if(H.regAt((A[0]+B[0])/2+nx*.6,(A[1]+B[1])/2+nz*.6)!==H.o.ix){nx=-nx;nz=-nz}
 let u0=1e9,u1=-1e9,v1=-1e9;for(const p of rg){const u=(p[0]-A[0])*dx+(p[1]-A[1])*dz,v=(p[0]-A[0])*nx+(p[1]-A[1])*nz;u0=Math.min(u0,u);u1=Math.max(u1,u);v1=Math.max(v1,v)}
 const ds=H.DOORS.filter(q=>!q.skip&&(q.a===H.o.id||q.b===H.o.id)).map(q=>({u:(q.p[0]-A[0])*dx+(q.p[1]-A[1])*dz-u0,v:(q.p[0]-A[0])*nx+(q.p[1]-A[1])*nz,w:q.w}));
 const flip=!noFlip&&ds.length&&ds[0].v<v1/2;if(flip)ds.forEach(q=>q.v=v1-q.v);const sx=flip?-nx:nx,sz=flip?-nz:nz;
 const P=(u,v)=>{const vv=flip?v1-v:v;return [A[0]+dx*(u0+u)+nx*vv,A[1]+dz*(u0+u)+nz*vv]};return {P,L:u1-u0,D:v1,ds,ux:dx,uz:dz,nx:sx,nz:sz}}
// 수유실·기저귀 교환(1F, 팀장 12/12 21:05): 긴 벽 = 수유 칸 2(칸막이 + 커튼 + 1인 의자) + 세워 둔 유모차 · 안쪽 짧은 벽 = 기저귀 교환대 + 젖병 세척 싱크 · 다른 짧은 벽 = 보호자 소파. 문(긴 반대 벽) 앞 1.3 m는 비움
function nursery(H){const {obox,mark}=H;const PANEL='#E2DACB',CUR='#C9B8A6',WOOD='#B08B62';const f=frame(H),e=.14,ux=f.ux,uz=f.uz,nx=f.nx,nz=f.nz;const d0=f.ds[0]||{u:f.L/2,v:f.D,w:1.8};
 const right=d0.u<f.L/2;const U=u=>right?f.L-u:u;const sU=right?-1:1;/* 소파 = 문에서 먼 짧은 벽, 교환대·싱크 = 다른 짧은 벽 */
 const bw=1.4,bd=1.25;for(let i=0;i<2;i++){const uc=e+bw/2+i*(bw+.08);const c=f.P(U(uc),bd/2);for(const s of [-1,1]){const p=f.P(U(uc+s*bw/2),bd/2);obox(p[0],p[1],nx,nz,bd,.05,0,2.0,PANEL,{top:PANEL})}
  const fr=f.P(U(uc+.25),bd);obox(fr[0],fr[1],ux,uz,.8,.03,.15,1.75,CUR,{blk:false,noTop:1});const rl=f.P(U(uc),bd);obox(rl[0],rl[1],ux,uz,bw,.04,1.95,.04,CHAMP,{blk:false});/* 커튼(반쯤 열림) + 위 레일 */
  const s=f.P(U(uc),.5);obox(s[0],s[1],ux,uz,.7,.65,.1,.35,'#D9CBB4',{top:'#E8DCC8'});const sb=f.P(U(uc),.2);obox(sb[0],sb[1],ux,uz,.7,.12,.45,.45,'#D9CBB4',{blk:false});seat(H.o.n,1);/* 1인 수유 의자 */
  if(!i)mark('수유 칸',c[0],1,c[1],nx,nz)}
 const ps=f.P(U(e+2*bw+.08+.45),.5);stroller(H,ps[0],ps[1],nz,-nx);mark('수유실 유모차',ps[0],.6,ps[1],nx,nz);/* 보호자가 세워 둔 유모차 */
 const ct=f.P(U(f.L-e-.35),e+.55);obox(ct[0],ct[1],nx,nz,1.0,.7,0,.85,WOOD,{top:'#ECE8E1'});const cm=f.P(U(f.L-e-.38),e+.55);obox(cm[0],cm[1],nx,nz,.8,.55,.85,.07,'#E9DCD6',{blk:false});const cg=f.P(U(f.L-e-.04),e+.55);obox(cg[0],cg[1],nx,nz,1.0,.04,.92,.12,WOOD,{blk:false});mark('기저귀 교환대',ct[0],.9,ct[1],-ux*sU,-uz*sU);
 const sk=f.P(U(f.L-e-.28),e+1.25+.62);obox(sk[0],sk[1],nx,nz,1.2,.55,0,.85,'#EAE5DC',{top:'#F4F1EA'});const sb2=f.P(U(f.L-e-.3),e+1.87);obox(sb2[0],sb2[1],nx,nz,.45,.35,.86,.02,'#A9ADB0',{blk:false});const tp=f.P(U(f.L-e-.06),e+1.87);obox(tp[0],tp[1],nx,nz,.04,.04,.86,.28,'#A9ADB0',{blk:false});mark('젖병 세척대',sk[0],.9,sk[1],-ux*sU,-uz*sU);
 const sf=f.P(U(e+.48),bd+.3+.8);sofa(H,sf[0],sf[1],ux*sU,uz*sU,1.6,'#B9A58C');mark('수유실 소파',sf[0],.5,sf[1],ux*sU,uz*sU);return true}
// 유모차·휠체어 대여: 벽 따라 유모차 줄 + 휠체어 줄 + 빌려주는 작은 데스크
function stroller(H,x,z,ux,uz){const {obox,cylA,A}=H;const nx=-uz,nz=ux;const C1='#4E6B66',FR='#A9ADB0';obox(x,z,ux,uz,.5,.75,.35,.3,C1,{top:shd(C1,1.1)});/* 앉는 바구니 */obox(x-nx*.3,z-nz*.3,ux,uz,.5,.08,.6,.45,C1,{blk:false});/* 등 */obox(x+nx*.1,z+nz*.1,ux,uz,.5,.5,.95,.06,shd(C1,.8),{blk:false});/* 차양 */
 obox(x-nx*.38,z-nz*.38,ux,uz,.46,.04,1.0,.04,FR,{blk:false});/* 손잡이 */for(const a of [-.22,.22])for(const b of [-.3,.3])cylA(A.solid,[x+ux*a+nx*b,.0,z+uz*a+nz*b],[x+ux*a+nx*b,.12,z+uz*a+nz*b],.07,6,'#2B2D30')}
function wheelchair(H,x,z,ux,uz){const {obox,cylA,A}=H;const nx=-uz,nz=ux;const FR='#6F8FA8';obox(x,z,ux,uz,.48,.45,.45,.06,'#2B2D30',{top:'#2B2D30'});obox(x-nx*.22,z-nz*.22,ux,uz,.48,.05,.5,.45,'#2B2D30',{blk:false});
 for(const a of [-.29,.29]){obox(x+ux*a,z+uz*a,nx,nz,.6,.04,.05,.6,FR,{blk:false})}/* 큰 바퀴(옆판) */obox(x,z,ux,uz,.6,.6,0,.02,FR,{blk:false,noTop:1})}
function rental(H){const {obox,mark,o}=H;const rg=ringOf(o),n=rg.length;let best=null;
 /* 대여 칸(트인 칸, 12/13 다시): 진짜 벽(수유실 쪽) 하나에 유모차 3 + 휠체어 1 줄, 그 앞(직원 자리 1 m 뒤) 데스크 — 나머지(약 3.4 m)는 비워 옆 좁은 띠 매장(화장품 2-2) 바깥 문 → 고객센터·복도 손님 길 1.8 m(검사 ①) */
 for(let i=0;i<n;i++){const a=rg[i],b=rg[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<3)continue;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!realWall(H,m[0],m[1]))continue;if(!best||L>best.L)best={a,b,L}}
 if(!best)return false;const {a,b,L}=best;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let nx=-dz,nz=dx;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(H.regAt(mx+nx*.6,mz+nz*.6)!==o.ix){nx=-nx;nz=-nz}
 const P=(u,v)=>[mx+dx*u+nx*v,mz+dz*u+nz*v];const e=.14;
 [-1.15,-.4,.35].forEach((u,i)=>{const p=P(u,e+.45);stroller(H,p[0],p[1],nz,-nx);if(!i)mark('대여 유모차',p[0],.6,p[1],nx,nz)});
 {const p=P(1.15,e+.35);wheelchair(H,p[0],p[1],nz,-nx);mark('대여 휠체어',p[0],.6,p[1],nx,nz)}
 const stripEnd=sg=>{const q=P(sg*(L/2+.6),1.0),ri=H.regAt(q[0],q[1]);return ri>=0&&ri!==o.ix&&H.REG[ri]&&/화장품/.test(H.REG[ri].n||'')};const far=stripEnd(-1)?1:stripEnd(1)?-1:1;/* 데스크 = 좁은 띠 매장에서 먼 쪽 끝(띠 → 복도 길 비움) */
 const dk=P(far*(L/2-.85),e+.9+.8+.3);obox(dk[0],dk[1],dx,dz,1.4,.6,0,1.0,'#E2DACB',{top:'#F4F1EA'});obox(dk[0],dk[1],dx,dz,1.46,.66,1.0,.04,CHAMP,{blk:false,noTop:1});mark('대여 데스크',dk[0],1,dk[1],nx,nz);
 return true}
// 고객센터·물품보관: 안내 데스크(샴페인 띠·로고 판) + 물품보관함 벽 + 기다리는 소파
function service(H){const {o,obox,face,A,mark}=H;const b={base:'#E2DACB',acc:CHAMP,top:'#ECE8E1'};let did=0;
 islands(H,3.2,.8,1,(x,z,ux,uz)=>{obox(x,z,ux,uz,3.2,.8,0,1.05,b.base,{top:'#F4F1EA'});obox(x,z,ux,uz,3.26,.86,1.05,.04,CHAMP,{blk:false,noTop:1});
  const nx=-uz,nz=ux;for(const e of [-.8,.8]){const p=[x+ux*e-nx*.2,z+uz*e-nz*.2];obox(p[0],p[1],nx,nz,.04,.42,1.09,.3,'#2B3440',{blk:false,acc:A.fine})}/* 화면 2 */
  PK().logoPlate&&PK().logoPlate(H,x+nx*.405,.65,z+nz*.405,nx,nz,.7,false);mark('안내 데스크',x,1,z,nx,nz);did++},1.8);
 if(!did){/* 섬 자리가 없으면(수유실·대여 칸이 생겨 방이 좁아짐) 긴 벽의 두 문 사이에 벽 데스크(직원은 데스크와 벽 사이) — 문 옆 0.6 m·문 앞 1.2 m 비움(팀장 12/12 21:05) */
  const f=frame(H,true),e=.14,dl=2.4,ds=f.ds.filter(q=>q.v<.6).sort((a,b)=>a.u-b.u);const ed=[{u:-1e9,w:0}].concat(ds,[{u:f.L+1e9,w:0}]);let best=null;
  for(let i=0;i+1<ed.length;i++){const a=Math.max(e,ed[i].u+ed[i].w/2+.6),b=Math.min(f.L-e,ed[i+1].u-ed[i+1].w/2-.6);if(b-a>=dl&&(!best||b-a>best[1]-best[0]))best=[a,b]}
  if(best){const uc=(best[0]+best[1])/2,c=f.P(uc,e+.9+.35),ux=f.ux,uz=f.uz,nx=f.nx,nz=f.nz;obox(c[0],c[1],ux,uz,dl,.7,0,1.05,b.base,{top:'#F4F1EA'});obox(c[0],c[1],ux,uz,dl+.06,.76,1.05,.04,CHAMP,{blk:false,noTop:1});
   for(const s_ of [-.6,.6]){const p=f.P(uc+s_,e+.9+.15);obox(p[0],p[1],nx,nz,.04,.42,1.09,.3,'#2B3440',{blk:false,acc:A.fine})}PK().logoPlate&&PK().logoPlate(H,c[0]+nx*.355,.65,c[1]+nz*.355,nx,nz,.7,false);mark('안내 데스크',c[0],1,c[1],nx,nz);did++}}
 const ws=wallPick(H,.5,1.8,2,.05);ws.forEach((s,i)=>{const c=[s.x+s.nx*.25,s.z+s.nz*.25];obox(c[0],c[1],s.dx,s.dz,1.8,.5,0,2.0,'#D9D3C8',{top:'#CFC8BC'});
  for(let q=1;q<4;q++)face(A.solid,[[s.x+s.dx*(-.9+q*.45)+s.nx*.505,0.02,s.z+s.dz*(-.9+q*.45)+s.nz*.505],[s.x+s.dx*(-.9+q*.45+.012)+s.nx*.505,.02,s.z+s.dz*(-.9+q*.45+.012)+s.nz*.505],[s.x+s.dx*(-.9+q*.45+.012)+s.nx*.505,1.98,s.z+s.dz*(-.9+q*.45+.012)+s.nz*.505],[s.x+s.dx*(-.9+q*.45)+s.nx*.505,1.98,s.z+s.dz*(-.9+q*.45)+s.nz*.505]],[s.nx,0,s.nz],'#8E877C');
  for(let r=1;r<4;r++)face(A.solid,[[s.x-s.dx*.9+s.nx*.505,r*.5,s.z-s.dz*.9+s.nz*.505],[s.x+s.dx*.9+s.nx*.505,r*.5,s.z+s.dz*.9+s.nz*.505],[s.x+s.dx*.9+s.nx*.505,r*.5+.012,s.z+s.dz*.9+s.nz*.505],[s.x-s.dx*.9+s.nx*.505,r*.5+.012,s.z-s.dz*.9+s.nz*.505]],[s.nx,0,s.nz],'#8E877C');
  if(!i)mark('물품보관함',c[0],1,c[1],s.nx,s.nz)});
 if(!islands(H,2.0,1.6,1,(x,z,ux,uz)=>pairSofa(H,x,z,ux,uz,2.0,'#8C7B66'),1.8)){const sw=wallPick(H,.8,1.8,2,.4);sw.forEach(q=>sofa(H,q.x+q.nx*.55,q.z+q.nz*.55,q.nx,q.nz,1.8,'#8C7B66'));if(sw.length)mark('기다리는 소파(고객센터)',sw[0].x,.5,sw[0].z,sw[0].nx,sw[0].nz)}/* 섬 자리가 없으면 벽 쪽(팀장 12/12 '문 앞 말고 다른 자리') */return true}
// 정문 로비(동)·컨시어지: 호두나무 데스크 + 소파 묶음(라운지) + 큰 화분
function concierge(H){const {obox,mark,plant}=H;H.loose=true;/* 넓은 로비 — 에스컬레이터 밑(곁 1.2 m)은 피함(눈검사 12/12) */
 const desk=(x,z,ux,uz)=>{obox(x,z,ux,uz,2.6,.8,0,1.0,'#5B3F2A',{top:'#ECE8E1'});obox(x,z,ux,uz,2.66,.86,.08,.06,CHAMP,{blk:false,noTop:1});mark('컨시어지 데스크',x,1,z,-uz,ux);/* 데스크 앞에 따로 뜬 1인 소파는 뺌(RULES 4장 '의자·벤치' — 혼자 뜬 의자 0, 광수 12/12 22:42) → 라운지 등 맞댄 쌍으로 */};
 let nd=0;for(const m of [1.8,1.5,1.3]){nd=islands(H,2.6,.8,1,desk,m);if(nd)break}/* 둘레 1.8 m부터 — 안 되면 조금 줄임(검사로 확인) */
 const n=islands(H,2.6,1.6,3,(x,z,ux,uz)=>{H.paintQ(x,z,ux,uz,3.2,2.4,.012,'#D9CBB4');pairSofa(H,x,z,ux,uz,2.0,'#E2DACB');for(const e of [-1,1])obox(x+ux*e*1.2,z+uz*e*1.2,ux,uz,.4,.4,0,.5,'#5B3F2A',{top:'#ECE8E1'})},1.8,3.0);/* 라운지 = 등 맞댄 소파 한 쌍 + 양 끝 작은 탁자(RULES 4장, 광수 12/12 22:42 — 전엔 마주 보는 둘) */
 let nw=0;if(!n&&!H._cs){const sw=wallPick(H,.8,2.0,3,.6);sw.forEach(q=>sofa(H,q.x+q.nx*.55,q.z+q.nz*.55,q.nx,q.nz,2.0,'#E2DACB'));nw=sw.length;if(!nw)for(const m of [1.5,1.3,1.2]){nw=islands(H,2.0,1.6,1,(x,z,ux,uz)=>{if(!underEsc(H,x,z,1.8))pairSofa(H,x,z,ux,uz,2.0,'#E2DACB')},m);if(nw)break}}/* 라운지 섬이 안 들어가면 벽 쪽 소파(팀장 12/12) */
 if(n||H._cs||nw)mark('기다리는 소파',(H.R0[0]+H.R0[2])/2,.5,(H.R0[1]+H.R0[3])/2,0,1);
 H.loose=false;if(plant)for(const q of wallPick(H,.6,.7,2,3)){plant(q.x+q.nx*.45,q.z+q.nz*.45,{h:1.6,r:.45,trunk:1,seed:3})}return true}
// 중정 카페: 카운터(에스프레소 — 공용 PK.espresso)·빵 진열장 + 식탁 2인·4인(카페 고유 의자: 오크 + 세이지 천)
function cafeChair(H,x,z,fx,fz){const {obox}=H;const ux=-fz,uz=fx;obox(x,z,ux,uz,.44,.44,.44,.05,'#8FA08A',{blk:false,top:'#A3B39E'});obox(x-fx*.2,z-fz*.2,ux,uz,.42,.04,.49,.38,'#B08B62',{blk:false});
 for(const e of [-1,1])obox(x+ux*e*.19,z+uz*e*.19,fx,fz,.4,.03,0,.44,'#8C6C48',{blk:false,noTop:1,noEnds:1})}
function cafeTable(H,x,z,ux,uz,n){const {obox,cylA,A}=H;const L=n===4?1.2:.7,W=.7;obox(x,z,ux,uz,L,W,.72,.04,'#B08B62',{blk:false,top:'#C9A982'});cylA(A.solid,[x,0,z],[x,.72,z],.04,4,'#2B2D30');obox(x,z,ux,uz,.5,.5,0,.02,'#2B2D30',{blk:false});
 const nx=-uz,nz=ux;const us=n===4?[-.3,.3]:[0];for(const u of us)for(const s of [-1,1])cafeChair(H,x+ux*u+nx*s*(W/2+.22),z+uz*u+nz*s*(W/2+.22),-nx*s,-nz*s);H.stamp(x,z,ux,uz,L/2+.05,W/2+.65);seat(H.o.n,n)}
function cafe(H){const {o,obox,A,mark,plant}=H;
 islands(H,4.0,.75,1,(x,z,ux,uz)=>{const nx=-uz,nz=ux;obox(x,z,ux,uz,4.0,.75,0,1.0,'#B08B62',{top:'#ECE8E1'});obox(x,z,ux,uz,4.04,.79,0,.1,'#2B2D30',{blk:false,noTop:1});
  if(PK().espresso)PK().espresso(H,{x:x+ux*1.2-nx*.05,z:z+uz*1.2-nz*.05,fx:-nx,fz:-nz,y0:1.0});obox(x-ux*.9,z-uz*.9,ux,uz,1.4,.6,1.0,.45,'#E9EEF0',{blk:false,acc:A.glassA});
  for(let q=0;q<4;q++)obox(x-ux*(1.4-q*.33),z-uz*(1.4-q*.33),ux,uz,.22,.3,1.02,.06,q%2?'#C98C4E':'#E8C27A',{blk:false,acc:A.fine});mark('카페 카운터',x,1,z,nx,nz)});
 let k=0;islands(H,1.2,.7,80,(x,z,ux,uz)=>{cafeTable(H,x,z,ux,uz,(k++)%3===2?2:4)},.95,2.0);
 if(plant){const R=H.R0;for(const [px,pz] of [[R[0]+.6,R[1]+.6],[R[2]-.6,R[3]-.6]])if(fits(H,px,pz,1,0,.5,.5,.1))plant(px,pz,{h:1.4,r:.45,seed:px})}return true}
// 방재센터·보안실(직원 출입구 겸 통로): 수신반(화재 수신기 + 비상방송 랙) 1벌 + 감시 책상(모니터 3·의자) — 벽 쪽 자리만(앞 1.5 m 비움), 출입구 통로(EV·화장실 사이 좁은 목)는 비움(본계정 12/13 — 공용 commRoom 랙이 목을 막아 직원 길 끊김)
function secRoom(H){const {obox,mark,A}=H;let n=0;
 for(const q of wallPick(H,.7,2.2,1,.3)){const c=[q.x+q.nx*.38,q.z+q.nz*.38];obox(c[0],c[1],q.dx,q.dz,2.2,.6,0,.08,CH,{});obox(c[0],c[1],q.dx,q.dz,2.16,.56,.08,1.82,'#D8D5CD',{top:'#C9C5BC'});
  const P=(u,y,w,h,col,acc)=>obox(c[0]+q.dx*u+q.nx*.29,c[1]+q.dz*u+q.nz*.29,q.dx,q.dz,w,.02,y,h,col,{blk:false,acc});
  P(-.5,1.0,1.0,.62,'#2B3440');P(-.5,1.05,.9,.5,'#3d5566',A.glow);for(let r=0;r<3;r++)for(let k=0;k<5;k++)P(.25+k*.15,1.1+r*.18,.08,.06,r===0&&k===1?'#C9574A':'#5a636e',r===0&&k===1?A.glow:undefined);
  P(.55,.25,.9,.6,'#BFBBB2');P(-.5,.25,.9,.6,'#BFBBB2');mark('수신반',c[0],1,c[1],q.nx,q.nz);n++}
 for(const q of wallPick(H,.8,1.8,1,.3)){const c=[q.x+q.nx*.45,q.z+q.nz*.45];obox(c[0],c[1],q.dx,q.dz,1.8,.75,.72,.04,'#9A9A94',{top:'#B4B2AA'});for(const e of [-.85,.85])obox(c[0]+q.dx*e,c[1]+q.dz*e,q.dx,q.dz,.05,.7,0,.72,CH,{blk:false});
  for(const u of [-.55,0,.55]){const m=[c[0]+q.dx*u-q.nx*.2,c[1]+q.dz*u-q.nz*.2];obox(m[0],m[1],q.dx,q.dz,.52,.04,.95,.32,CH,{blk:false});obox(m[0]+q.nx*.025,m[1]+q.nz*.025,q.dx,q.dz,.48,.01,.97,.28,'#34495a',{blk:false,acc:A.glow});obox(m[0],m[1],q.dx,q.dz,.06,.06,.76,.19,CH,{blk:false})}
  const s=[c[0]+q.nx*.75,c[1]+q.nz*.75];obox(s[0],s[1],q.dx,q.dz,.5,.5,.42,.08,'#2B2D30',{blk:false});obox(s[0]+q.nx*.24,s[1]+q.nz*.24,q.dx,q.dz,.46,.06,.5,.5,'#2B2D30',{blk:false});obox(s[0],s[1],q.dx,q.dz,.08,.08,0,.42,'#5a5d60',{blk:false});
  mark('감시 책상',c[0],.9,c[1],q.nx,q.nz);n++}
 return true}
function room(H){const o=H.o;if(o.c==='staff'&&/방재/.test(o.n))return secRoom(H);if(o.r&&o.r.op)zone1F(H);if(o.c==='dock'){if(/하역장/.test(o.n))return dock(H);if(/검품/.test(o.n))return inspect(H);return false}
 if(!PK()||!PK().wallSpots||!H.R0)return false;const base=o.n.replace(/-\d+$/,'');
 if(o.c==='shop'&&BR[base])return shopFit(H,BR[base]);if(/고객센터/.test(o.n))return service(H);if(/수유실/.test(o.n))return nursery(H);if(/유모차|휠체어 대여/.test(o.n))return rental(H);if(/컨시어지/.test(o.n))return concierge(H);if(o.c==='fnb')return cafe(H);return false}

const API={is,FMAP,door,wall,shell,room,hatch,finishLog,seats:()=>SEATS,resetSeats:()=>{SEATS={}}};
/* 길가 매장(본계정 팀장 12/12 20:34): 피난 부속실 넓이(법 기준)를 지키면 홀과 꼭짓점 한 점만 닿아 안쪽 문을 못 냄 → 공원 쪽 보도로 들어가는 거리 매장. 바깥 문 = 자동문·캐노피·간판, 검사(dept_build check)는 이 두 칸만 '바깥 문으로 이어지면 통과' */API.STREET=['화장품 1','명품 잡화 2'];G.DEPT_1F=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
