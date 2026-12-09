// 복지 신관 (welfare.js) — 마스터플랜 2단계 2번: 3층 복지동(1층 식당 80석+주방, 2층 탈의실·사물함·샤워·화장실, 3층 보건실·교육장·여성 휴게실·수유실)
// 자리: 출입동(1공장 남쪽 붙은 동) 바로 남쪽 x -31~-14.6, z 35.4~45.4 (보행자 출입문 옆). 1공장 본동 벽(z 23)에서 12 m, 출입동과는 붙어 있어
//  북쪽 벽(출입동·1공장 쪽)과 서쪽 벽(사무동 3 m)은 창 없는 내화벽, 출입동 로비와는 방화문(링크)으로 이어짐.
// 마스터플랜 그림의 자리(정문 동쪽, x 14~29)는 지금 1공장 입출고 트럭이 돌아 나가는 마당이라(트럭 경로 index.html TRK) 3단계 전에는 못 씀 → 이 자리로.
// 하는 일: 1) 건물(철골 기둥·보·슬래브·외벽 패널·창·문·계단·난간·소화기·비상구 표지·바닥선) — 층마다 묶어서(그리기 횟수 줄임)
//          2) 층 보기(FLOORVIEW): 카메라가 신관 가까이 오면 [1층][2층][3층] 버튼 — 고른 층 위는 거의 투명, 그 층 사람은 흐리게(지우지 않음)
//          3) 걷기: 2·3층 목표는 계단으로 걸어 오르내림(순간이동 없음). 1층은 원래 길찾기 격자(장애물 찍음)
//          4) FAC.cafe(점심)·FAC.locker/lockerF/shower/showerF(출퇴근 탈의)를 신관으로 바꿈 — life.js·kitchen.js는 FAC만 읽으므로 그대로 따라옴
// 공용: window.FLOORVIEW(여러 층 건물 재사용), window.WELFARE(좌표·층·도우미)
(function(){
const S=window.SIM,FAC=window.FAC;if(!S||!FAC||!FAC.kit)return;
const THREE=S.THREE,PI=Math.PI,scene=S.scene,G=S.G,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const K=FAC.kit,M=K.M,F=K.F,WT=K.WT,std=K.std,FY=K.FY;
const L=-PI/2,R=PI/2,N=PI,SO=0;// 바라보는 방향(face 기준): L=-x, R=+x, N=-z, SO=+z
const X0=-31.0,X1=-14.6,Z0=35.4,Z1=45.4;// 바깥 치수(벽 바깥면)
const FH=3.6,LV=[FY,FY+FH,FY+2*FH],RT=FY+3*FH;// 층 바닥 윗면 높이, 지붕 슬래브 윗면
const WALLH=FH-.3,CUTH=1.2;const SEP=.64;// 2·3층 사람끼리 최소 간격(어깨 너비 + 여유)// 층마다 벽 높이(슬래브 밑까지), 층 보기에서 이 높이 위는 반투명
const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
const H=(x,y,z,f)=>{const v=new THREE.Vector3(x,y,z);if(f!==undefined)v.f=f;return v};

// ================= 층(묶음) =================
// 층마다 base(바닥·기둥·가구·벽 1.2 m 아래)와 up(벽 1.2 m 위·창·천장등), 지붕 roof. 층 보기에서 묶음별로 투명도를 바꿈.
const LAYS=[];const LAY={};
function layer(key,f,kind){const g=new THREE.Group();g.name='wf_'+key;g.position.y=(f>=0?LV[f]:RT)-FY;const o={key,f,kind,root:g,mats:[],meshes:[],dyn:[],cur:1,target:1};LAY[key]=o;LAYS.push(o);return o}
for(let f=0;f<3;f++){layer('b'+f,f,'base');layer('u'+f,f,'up')}
layer('roof',-1,'roof');
const bg=f=>LAY['b'+f].root,ug=f=>LAY['u'+f].root,rg=()=>LAY.roof.root;

// ================= 재질 =================
const tex=K.tex;
const PANEL=(()=>{const t=tex(256,256,(g,W,Hh)=>{g.fillStyle='#d6d4cd';g.fillRect(0,0,W,Hh);for(let y=0;y<Hh;y+=64){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y,W,3);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y+3,W,2)}for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.03})`;g.fillRect(Math.random()*W,Math.random()*Hh,2,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/2,1/2);return new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.15})})();
const MAT={panel:PANEL,paint:M.paint,paintW:M.paintW,tile:WT.wallTile,
 steel:std('#3c4a57',.45,.6),steelL:std('#8d99a4',.4,.6),band:std('#2b4e7e',.45,.4),conc:std('#a9a8a2',.92),roofM:std('#6e7a72',.85),cope:std('#9aa3aa',.4,.6),
 alu:M.alu,glass:M.glass,frost:M.frost,lamp:std('#ffffff',.4,0,{emissive:'#fff7e6',emissiveIntensity:.55}),
 yel:std('#f2c230',.6),red:M.red,green:std('#2e9d4f',.7),white:M.white,dark:M.dark,wood:M.wood,woodL:M.woodL,greyL:M.greyL,grey:M.grey,
 locker:std('#7f98ac',.5,.3),lockerD:std('#6b8296',.5,.3),fab:std('#5b7a99',.95),fabP:std('#c98a9b',.95),chair:std('#c98d4a',.6),stool:std('#3e6e9e',.55),
 stainless:std('#c8cdd2',.3,.75),rubber:M.rubber,stallM:M.stallM,stallF:M.stallF,doorL:M.doorL,doorS:std('#8e9aa4',.45,.4),fire:std('#b71c1c',.5,.2)};

// ================= 만들기 도우미 =================
const B=(w,h,d,m,x,y,z,p,ry)=>K.B(w,h,d,m,x,y,z,p,ry);
const BX=(x0,y0,z0,x1,y1,z1,m,p)=>K.BX(x0,y0,z0,x1,y1,z1,m,p);
const C=(rt,rb,h,m,x,y,z,p,seg)=>K.C(rt,rb,h,m,x,y,z,p,seg||12);
const RB=(w,h,d,r,m,x,y,z,p,ry)=>K.RB(w,h,d,r,m,x,y,z,p,ry);
const GR=(x,z,ry,p,y)=>K.G(x,z,ry,p,y);
const PL=(w,h,m,x,y,z,p,ry,rx)=>K.plane(w,h,m,x,y,z,p,ry,rx);
// 세로 조각: y0~y1(층 바닥 기준)을 1.2 m에서 나눠 base/up에 넣음
function vbox(f,x0,z0,x1,z1,y0,y1,m){if(y1<=y0+1e-4)return;if(y0<CUTH&&y1>CUTH){BX(x0,FY+y0,z0,x1,FY+CUTH,z1,m,bg(f));BX(x0,FY+CUTH,z0,x1,FY+y1,z1,m,ug(f))}else BX(x0,FY+y0,z0,x1,FY+y1,z1,m,y1<=CUTH+1e-4?bg(f):ug(f))}
// 벽 한 줄: ax 'x'(z 고정, x a→b) 또는 'z'. gaps [[a,b,y0,y1]] (y0=0이면 문). m 하나 또는 [안쪽,바깥쪽] + 바깥 두께
function wallRun(f,ax,fixed,a,b,t,m,gaps,opt){opt=opt||{};const h=opt.h||WALLH;const segs=[];let s=a;(gaps||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(g=>{if(g[0]>s)segs.push([s,g[0],0,h]);if(g[2]>0)segs.push([g[0],g[1],0,g[2]]);if(g[3]<h)segs.push([g[0],g[1],g[3],h]);s=g[1]});if(b>s)segs.push([s,b,0,h]);
 const box=(u0,u1,y0,y1,t0,t1,mm)=>ax==='x'?vbox(f,u0,fixed+t0,u1,fixed+t1,y0,y1,mm):vbox(f,fixed+t0,u0,fixed+t1,u1,y0,y1,mm);
 segs.forEach(([u0,u1,y0,y1])=>{if(Array.isArray(m)){const to=opt.out||1;/* 바깥쪽 부호 */const sk=.06;if(to>0){box(u0,u1,y0,y1,-t/2,t/2-sk,m[0]);box(u0,u1,y0,y1,t/2-sk,t/2,m[1])}else{box(u0,u1,y0,y1,-t/2+sk,t/2,m[0]);box(u0,u1,y0,y1,-t/2,-t/2+sk,m[1])}}else box(u0,u1,y0,y1,-t/2,t/2,m)});
 // 창(유리·틀·창턱)과 문틀
 ;(gaps||[]).forEach(g=>{const [u0,u1,y0,y1]=g;const fr=MAT.alu;if(y0>0){// 창
   const gl=(p0,p1,q0,q1,yy0,yy1,mm,grp)=>ax==='x'?BX(p0,FY+yy0,fixed+q0,p1,FY+yy1,fixed+q1,mm,grp):BX(fixed+q0,FY+yy0,p0,fixed+q1,FY+yy1,p1,mm,grp);
   gl(u0,u1,-.012,.012,y0,y1,g[4]==='frost'?MAT.frost:MAT.glass,ug(f));
   gl(u0,u1,-t/2-.02,t/2+.02,y0-.04,y0,fr,y0<=CUTH?bg(f):ug(f));gl(u0,u1,-.04,.04,y1,y1+.05,fr,ug(f));gl(u0-.04,u0,-.04,.04,y0,y1,fr,ug(f));gl(u1,u1+.04,-.04,.04,y0,y1,fr,ug(f));
   const n=Math.max(1,Math.round((u1-u0)/1.2));for(let k=1;k<n;k++){const u=u0+(u1-u0)*k/n;gl(u-.025,u+.025,-.035,.035,y0,y1,fr,ug(f))}}
  else if(!opt.noFrame){const ff=(p0,p1,yy0,yy1)=>ax==='x'?vbox(f,p0,fixed-t/2-.015,p1,fixed+t/2+.015,yy0,yy1,MAT.doorS):vbox(f,fixed-t/2-.015,p0,fixed+t/2+.015,p1,yy0,yy1,MAT.doorS);ff(u0-.05,u0,0,y1);ff(u1,u1+.05,0,y1);ff(u0-.05,u1+.05,y1,y1+.06)}})}
// 장애물(층별): 0층은 길찾기 격자·crowd 사각형, 1·2층은 이 파일의 층 격자
const OBF=[[],[],[]];const ob=(f,x0,z0,x1,z1,soft)=>{const r=[Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)];if(soft)r.soft=1;OBF[f].push(r)};// soft: 길찾기만 피함(앉는 긴 의자 등 — 사람이 그 위에 앉음)
// 벽 장애물(틈 뺀 조각)
function wallOb(f,ax,fixed,a,b,t,gaps){let s=a;const doors=(gaps||[]).filter(g=>g[2]===0).sort((p,q)=>p[0]-q[0]);doors.forEach(g=>{if(g[0]>s)ax==='x'?ob(f,s,fixed-t/2,g[0],fixed+t/2):ob(f,fixed-t/2,s,fixed+t/2,g[0]);s=g[1]});if(b>s)ax==='x'?ob(f,s,fixed-t/2,b,fixed+t/2):ob(f,fixed-t/2,s,fixed+t/2,b)}
function wallO(f,ax,fixed,a,b,t,m,gaps,opt){wallRun(f,ax,fixed,a,b,t,m,gaps,opt);wallOb(f,ax,fixed,a,b,t,gaps)}
const flr=(f,x0,z0,x1,z1,m)=>BX(x0,FY-.012,z0,x1,FY+.003,z1,m,bg(f));
// 표지판(판 + 글씨)
function sign(p,mat,w,h,x,y,z,ry,dbl){const g=GR(x,z,ry||0,p,y);B(w+.04,h+.04,.03,MAT.dark,0,0,0,g);PL(w,h,mat,0,0,.017,g);if(dbl)PL(w,h,mat,0,0,-.017,g,PI);return g}
const plate=(t,bg_,fg)=>K.plateSign(t,bg_||'#2b4e7e',fg||'#fff',360,100);
const EXITM=K.signMat('wfExit',256,96,(g,W,Hh)=>{g.fillStyle='#16a34a';g.fillRect(0,0,W,Hh);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineCap='round';g.lineWidth=7;const x=70;g.beginPath();g.arc(x,22,8,0,7);g.fill();g.beginPath();g.moveTo(x-3,32);g.lineTo(x-8,58);g.lineTo(x+6,72);g.moveTo(x-8,58);g.lineTo(x-22,78);g.moveTo(x-3,38);g.lineTo(x+12,48);g.moveTo(x-3,38);g.lineTo(x-18,44);g.stroke();g.lineWidth=5;g.strokeRect(120,10,60,76);K.txt(g,'비상구',W-38,Hh/2,22,'#fff',900)},false,.6);
function exitSign(p,x,y,z,ry){const g=GR(x,z,ry,p,y);B(.95,.4,.07,MAT.white,0,0,0,g);PL(.88,.33,EXITM,0,0,.037,g);PL(.88,.33,EXITM,0,0,-.037,g,PI)}
function extg(p,x,z,ry){const g=GR(x,z,ry||0,p);B(.44,.08,.36,MAT.grey,0,FY+.04,0,g);C(.11,.11,.5,MAT.red,0,FY+.33,0,g);C(.045,.05,.08,MAT.dark,0,FY+.62,0,g);B(.12,.03,.05,MAT.dark,0,FY+.67,-.03,g);const hs=C(.018,.018,.36,MAT.dark,.1,FY+.42,.06,g,6);hs.rotation.z=.25;
 PL(.3,.36,K.signMat('wfExtS',128,154,(c,W,Hh)=>{c.fillStyle='#c62828';c.fillRect(0,0,W,Hh);K.txt(c,'소화기',W/2,Hh/2,34,'#fff',900)}),0,FY+1.35,-.17,g)}
// 옥내소화전함(층마다 복도)
function hydrant(p,x,z,ry){const g=GR(x,z,ry,p);B(.75,1.05,.2,MAT.fire,0,FY+1.0,0,g);PL(.6,.25,K.signMat('wfHyd',256,100,(c,W,Hh)=>{c.fillStyle='#b71c1c';c.fillRect(0,0,W,Hh);K.txt(c,'소화전',W/2,Hh/2,46,'#fff',900)}),0,FY+1.3,.101,g);PL(.6,.42,K.signMat('wfHydD',128,90,(c,W,Hh)=>{c.fillStyle='#d32f2f';c.fillRect(0,0,W,Hh);c.strokeStyle='#7f0000';c.lineWidth=4;c.strokeRect(6,6,W-12,Hh-12);c.fillStyle='#ffcdd2';c.fillRect(W-24,Hh/2-8,10,16)}),0,FY+.85,.101,g);
 C(.035,.035,.05,std('#ffeb3b',.3,0,{emissive:'#ff5252',emissiveIntensity:.8}),.25,FY+1.62,.1,g,10).rotation.x=PI/2}
// 강철 H기둥(층 하나 높이)
function hcol(f,x,z,rot){const g=GR(x,z,rot?PI/2:0,bg(f));const h=FH;B(.3,h,.022,MAT.steel,0,FY-.3+h/2,-.139,g);B(.3,h,.022,MAT.steel,0,FY-.3+h/2,.139,g);B(.014,h,.26,MAT.steel,0,FY-.3+h/2,0,g);B(.36,.04,.36,MAT.steel,0,FY+.02,0,g)}

// ================= 1층 =================
// 칸: 주방 x -30.8~-26.56 | 배식대 벽 x -26.5 | 배식 통로 x -26.44~-25.1 | 식당 식탁 3줄(x -24.1·-21.6·-19.1) | 계단실 x -17.3~-14.8(z 35.6~40.34) | 창가 바(z 40.6~43.3) | 바람막이(z 43.6~45.2)
const COLS=[-24.1,-21.6,-19.1];
const COLPTS=[[-30.9,35.5],[-26.5,35.5],[-21.2,35.5],[-14.7,35.5],[-30.9,40.4],[-26.5,40.4],[-17.3,40.4],[-14.7,40.4],[-30.9,45.3],[-26.5,45.3],[-17.3,45.3],[-14.7,45.3]];// 철골 기둥(벽 중심선)
const SEATS=[],TABLES=[];
{const f=0,b=bg(0),u=ug(0);
 // 바닥(콘크리트 판 + 마감)
 BX(X0-.05,-.15,Z0,X1+.05,FY-.012,Z1+.05,MAT.conc,b);
 flr(0,-30.8,35.6,-26.44,45.2,F.kit);flr(0,-26.44,35.6,-14.8,45.2,F.dine);
 BX(-21.0,-.15,35.2,-18.6,FY+.002,35.6,F.corr,b);// 출입동 로비 문턱(두 건물 사이 틈)
 // 바깥벽: 북(내화벽, 링크 문) · 서(내화벽, 주방 뒷문) · 남(창·정문) · 동(창·옆문·계단창)
 const OUT=[MAT.paint,MAT.panel];
 wallO(f,'x',35.5,X0,X1,.2,OUT,[[-21.0,-18.6,0,2.4]],{out:-1});
 wallO(f,'z',-30.9,35.6,45.2,.2,OUT,[[43.2,44.4,0,2.15]],{out:-1});
 wallO(f,'x',45.3,X0,X1,.2,OUT,[[-30.2,-28.8,1.3,2.5],[-26.0,-24.0,.85,2.6],[-23.4,-20.6,.85,2.6],[-20.1,-17.7,.85,2.6],[-16.6,-15.0,0,2.4]],{out:1});
 wallO(f,'z',-14.7,35.6,45.2,.2,OUT,[[36.2,39.0,.9,3.0],[40.7,42.75,1.0,2.6],[43.0,45.1,0,2.4]],{out:1});/* 옆문: 2.1 m 양여닫이(벽 따라 북쪽에서 오는 사람이 문틀 모서리에 걸리지 않게)(전엔 1.4 m 외여닫이 — 길찾기 칸이 1칸뿐이라 문 앞에서 사람이 막힘) */
 // 주방 벽(배식대 구멍·직원 통문·퇴식구)
 wallO(f,'z',-26.5,35.6,45.2,.12,MAT.tile,[[35.8,36.9,.9,1.8],[37.3,41.3,.9,2.0],[41.85,43.15,0,2.1]]);
 ob(0,-26.56,37.3,-26.44,41.3);ob(0,-26.56,35.8,-26.44,36.9);// 배식대·퇴식구 턱(사람 못 지나감)
 // 계단실 벽(서·남) — 남쪽 문
 wallO(f,'z',-17.3,35.6,40.34,.12,MAT.paint,[]);wallO(f,'x',40.4,-17.36,-14.8,.12,MAT.paint,[[-17.15,-15.55,0,2.1]]);
 ob(0,-17.24,35.6,-14.8,38.4);// 계단 밑(1층 사람이 계단 아래로 안 들어감)
 // 기둥(벽 속 + 홀 안 1개)
 COLPTS.forEach(([x,z])=>hcol(0,x,z,Math.abs(z-40.4)<.01&&(x<-30||x>-15)));
 // ---- 주방 ----
 // 서쪽 벽 조리 라인(높이: 국솥 위 .99, 가스레인지 .96, 취반기 1.45, 싱크 1.0 — kitchen.js 김·불꽃·물 높이와 맞춤)
 {
  // 회전솥·국솥 받침(z 36.4~38.0)
  BX(-30.8,FY,36.4,-30.0,FY+.12,38.05,MAT.stainless,b);[36.65,37.75].forEach(z=>{C(.39,.33,.62,MAT.stainless,-30.42,FY+.47,z,b,20);C(.4,.4,.04,MAT.stainless,-30.42,FY+.8,z,b,20);C(.36,.36,.012,std('#8a3a1c',.6),-30.42,FY+.83,z,b,20);const hw=C(.02,.02,.5,MAT.stainless,-29.98,FY+.6,z,b,6);hw.rotation.z=PI/2})
  // 가스레인지 2구(z 38.1~39.7)
  BX(-30.8,FY,38.1,-30.0,FY+.78,39.7,MAT.stainless,b);BX(-30.8,FY+.78,38.1,-30.0,FY+.81,39.7,MAT.dark,b);[38.6,39.15].forEach(z=>C(.17,.17,.015,MAT.dark,-30.45,FY+.82,z,b,14));for(let k=0;k<4;k++)C(.025,.025,.04,MAT.dark,-29.99,FY+.6,38.3+k*.35,b,8).rotation.z=PI/2;
  // 취반기(가스 밥솥 3단, z 39.75~41.45)
  BX(-30.8,FY,39.75,-30.0,FY+1.3,41.45,MAT.stainless,b);for(let k=0;k<3;k++){BX(-30.02,FY+.3+k*.33,39.85,-29.99,FY+.32+k*.33,41.35,MAT.dark,b);B(.03,.04,.5,MAT.dark,-29.97,FY+.46+k*.33,40.6,b)}
  // 싱크 2조(z 41.5~43.1)
  BX(-30.8,FY,41.5,-30.0,FY+.82,43.1,MAT.stainless,b);BX(-30.7,FY+.82,41.6,-30.1,FY+.86,43.0,MAT.stainless,b);[41.95,42.65].forEach(z=>{BX(-30.6,FY+.83,z-.3,-30.15,FY+.85,z+.3,MAT.dark,b);C(.015,.015,.3,MAT.stainless,-30.72,FY+1.0,z,b,6)});
  // 배기 후드(위)
  BX(-30.8,FY+2.0,36.3,-29.75,FY+2.35,41.6,MAT.stainless,ug(0));BX(-30.8,FY+2.35,36.6,-30.2,FY+3.3,37.2,MAT.stainless,ug(0));
  ob(0,-30.8,36.4,-30.0,43.1)}
 // 냉장고 2대(북벽) · 영양사 책상
 ;[-30.1,-28.9].forEach(x=>{B(1.15,1.95,.7,MAT.stainless,x,FY+.975,35.95,b);B(.01,1.8,.01,MAT.dark,x,FY+.98,36.31,b);[-.08,.08].forEach(d=>B(.03,.32,.04,MAT.stainless,x+d,FY+1.15,36.32,b))});ob(0,-30.7,35.6,-28.3,36.33);
 {const tg=GR(-27.7,44.85,PI,b);B(1.2,.04,.6,MAT.white,0,FY+.74,0,tg);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>B(.04,.72,.04,MAT.grey,a*.54,FY+.37,c*.24,tg));B(.5,.32,.03,MAT.dark,0,FY+1.0,-.18,tg);ob(0,-28.3,44.54,-27.1,45.18)}
 // 작업대(남벽) · 식기세척기
 BX(-30.6,FY,44.5,-28.6,FY+.86,45.15,MAT.stainless,b);BX(-30.6,FY+.3,44.55,-28.6,FY+.32,45.1,MAT.dark,b);ob(0,-30.6,44.5,-28.6,45.15);
 ob(0,-29.0,36.5,-28.5,36.94);ob(0,-28.8,41.5,-28.0,42.1);// kitchen.js 물 빠짐 선반·식판 카트 자리
 BX(-28.4,FY,35.62,-27.6,FY+1.45,36.3,MAT.stainless,b);BX(-28.35,FY+.3,36.3,-27.65,FY+1.1,36.32,MAT.dark,b);BX(-27.6,FY,35.62,-26.92,FY+.86,36.3,MAT.stainless,b);BX(-27.58,FY+.86,35.64,-26.94,FY+.88,36.28,MAT.dark,b);ob(0,-28.4,35.62,-26.92,36.35);// 도어형 식기세척기 + 애벌 헹굼대(kitchen.js 세척 랙·호스가 위에 놓임)
 // 배식대(벽 구멍에 걸침): 위 .94, 김 가림 유리
 BX(-26.9,FY,37.3,-26.1,FY+.9,41.3,MAT.stainless,b);BX(-26.92,FY+.9,37.28,-26.08,FY+.94,41.32,MAT.stainless,b);
 for(let z=37.6;z<41.2;z+=.62)BX(-26.85,FY+.92,z,-26.35,FY+.95,z+.5,MAT.dark,b);
 BX(-26.12,FY+1.38,37.3,-25.95,FY+1.40,41.3,MAT.glass,ug(0));for(let z=37.35;z<=41.3;z+=1.3)C(.012,.012,.46,MAT.stainless,-26.05,FY+1.16,z,b,6);
 for(const dx of [.1,.2,.3])BX(-26.1+dx-.01,FY+.8,37.3,-26.1+dx+.01,FY+.82,41.3,MAT.stainless,b);// 식판 미는 레일
 ob(0,-26.92,37.28,-25.92,41.32);
 // 퇴식구 창턱(북쪽 끝)
 BX(-26.9,FY+.88,35.8,-26.1,FY+.92,36.9,MAT.stainless,b);
 // 식판·수저 선반(배식대 남쪽 끝 바로 옆 — 줄 맨 앞에서 식판 들고 바로 첫 배식 칸으로) + 메뉴판
 {const g=GR(-26.23,41.58,R,b);B(.42,.8,.36,MAT.stainless,0,FY+.4,0,g);for(let k=0;k<14;k++)B(.3,.022,.42,k%2?std('#3f8f6a',.55):std('#d9c9a3',.55),0,FY+.82+k*.024,0,g);C(.06,.06,.16,std('#2f6db0',.5),0,FY+.8,.25,g,10);ob(0,-26.44,41.36,-26.04,41.8)}
 sign(b,K.signMat('menu',360,240,(g,W,Hh)=>{g.fillStyle='#1f3b2f';g.fillRect(0,0,W,Hh);K.txt(g,'오늘의 메뉴',W/2,30,30,'#ffe082',900);['쌀밥 · 육개장','제육볶음','계란말이','배추김치 · 나물'].forEach((t,i)=>K.txt(g,t,W/2,82+i*40,26,'#fff',700));K.txt(g,'점심 12:00 ~ 13:00',W/2,Hh-18,16,'#b2dfdb',700)}),1.2,.8,-24.3,FY+1.75,35.62,0);
 sign(b,plate('퇴식구 · 식판 반납','#1d6d3b'),1.2,.28,-25.6,FY+2.35,35.62,0);sign(u,plate('식판 · 수저','#1d6d3b'),.8,.24,-26.43,FY+1.75,41.58,R);
 sign(u,plate('주방 · 위생구역','#c62828'),1.1,.3,-26.44,FY+2.3,39.3,R);
 // ---- 식당 식탁·의자(80석) ----
 // 식탁 줄(남북 방향): 서쪽 줄은 12석(퇴식구 앞 줄 자리 비움), 나머지 13석, 창가 바 4석
 const tbl=(cx,z0,z1)=>{const g=GR(cx,(z0+z1)/2,0,b);const Lz=z1-z0;B(.7,.04,Lz,std('#d8c3a0',.5),0,FY+.72,0,g);B(.66,.03,Lz-.04,MAT.white,0,FY+.69,0,g);for(let z=-Lz/2+.15;z<=Lz/2-.1;z+=Math.max(.9,(Lz-.3)/Math.round((Lz-.3)/1.2))){B(.05,.68,.05,MAT.stainless,-.28,FY+.35,z,g);B(.05,.68,.05,MAT.stainless,.28,FY+.35,z,g);B(.6,.03,.05,MAT.stainless,0,FY+.08,z,g)}ob(0,cx-.35,z0,cx+.35,z1)};
 const chair=(x,z,ry)=>{const g=GR(x,z,ry,b);RB(.42,.05,.42,.04,MAT.chair,0,FY+.45,0,g);RB(.42,.36,.04,.03,MAT.chair,0,FY+.72,-.2,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>C(.012,.012,.44,MAT.stainless,a*.18,FY+.22,c*.18,g,5))};
 COLS.forEach((cx,ci)=>{const n=ci===0?12:13;const z0=37.45,z1=37.7+(n-1)*.55+.3;tbl(cx,z0,z1);
  for(let k=0;k<n;k++){const z=37.7+k*.55;[[-.6,R],[.6,L]].forEach(([dx,ry])=>{const s=P(cx+dx,z,ry);SEATS.push(s);chair(cx+dx-(ry===R?.06:-.06),z,ry)})}
  ;[38.0,40.4,42.8].forEach(zc=>TABLES.push(P(cx,zc)))});
 // 창가 바(동쪽 창 아래) 4석
 BX(-15.1,FY+1.0,40.6,-14.8,FY+1.04,43.3,std('#d8c3a0',.5),b);[41.0,42.9].forEach(z=>BX(-15.0,FY,z-.03,-14.94,FY+1.0,z+.03,MAT.stainless,b));ob(0,-15.12,40.6,-14.8,43.3);
 ;[41.0,41.65,42.3,42.95].forEach(z=>{SEATS.push(P(-15.45,z,R));const g=GR(-15.5,z,0,b);C(.17,.17,.04,MAT.stool,0,FY+.74,0,g,14);C(.025,.025,.72,MAT.stainless,0,FY+.37,0,g,6);C(.16,.18,.02,MAT.stainless,0,FY+.01,0,g,12);const rr=C(.13,.13,.015,MAT.stainless,0,FY+.3,0,g,12)});
 // 정수기·손소독제·쓰레기통 자리(바 옆)
 RB(.36,1.25,.36,.05,MAT.white,-17.0,FY+.625,35.85,b);B(.02,.3,.3,MAT.alu,-17.0,FY+.95,36.04,b);ob(0,-17.18,35.66,-16.82,36.04);
 // 바닥선: 줄 서는 곳(노란 점선) · 주방 위생선(빨강) · 비상구 방향(초록 화살)
 for(let x=-25.0;x<-23.0;x+=.5)BX(x,FY+.003,44.25,x+.28,FY+.006,44.31,MAT.yel,b);for(let z=41.9;z<44.3;z+=.5)BX(-25.05,FY+.003,z,-25.0,FY+.006,z+.28,MAT.yel,b);for(let z=36.7;z<44.3;z+=.5)BX(-22.47,FY+.003,z,-22.42,FY+.006,z+.28,MAT.yel,b);
 BX(-27.3,FY+.003,41.85,-27.24,FY+.006,43.15,MAT.red,b);
 PL(1.4,.32,K.signMat('wfQ',512,116,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);K.txt(g,'줄 서는 곳 ↓',W/2,Hh/2,70,'rgba(242,194,48,.95)',900)},false),-22.85,FY+.007,36.55,b,0,-PI/2).material.transparent=true;
 // 소화기(홀 2·주방 K급 1) · 비상구 표지 · 실내 표지
 extg(b,-17.6,44.9,PI);extg(b,-24.5,45.0,PI);extg(b,-29.2,36.6,0);
 exitSign(u,-15.8,FY+2.65,45.18,PI);exitSign(u,-14.82,FY+2.65,44.4,L);exitSign(u,-19.8,FY+2.65,35.62,0);exitSign(u,-30.82,FY+2.45,43.8,R);exitSign(u,-16.4,FY+2.4,40.48,0);
 sign(u,plate('계단 · 2층 탈의실 · 3층 교육장','#2b4e7e'),1.6,.3,-16.4,FY+2.85,40.5,0);
 sign(u,plate('식당 → 출입동 · 1공장','#2b4e7e'),1.4,.3,-19.8,FY+2.95,35.62,0);
 // 천장등
 for(const x of [-24.1,-21.6,-19.1])for(const z of [37.6,40.4,43.2])B(1.2,.04,.6,MAT.lamp,x,FY+WALLH-.03,z,u);for(const z of [37.6,40.4,43.2])B(1.2,.04,.6,MAT.lamp,-28.6,FY+WALLH-.03,z,u);
}

// ================= 계단(층 f → f+1, 되돌림 계단 — 중간 계단참 높이 +1.8) =================
const SX0=-17.24,SX1=-14.8,SXM=-16.0,SZL=36.85,SZT=39.09;// 계단실 안쪽 x, 두 단 사이 x, 계단참 끝 z, 계단 시작 z
const FW=[-16.62,-15.37];// 두 단 가운데 x
function stairs(f){const b=bg(f),T=9,run=.28,rise=.2;const tr=std('#8d969e',.55,.3),nose=MAT.yel;
 for(let i=0;i<T-1;i++){// 첫 단(서쪽, 북쪽으로 오름)
  const z1=SZT-i*run,z0=z1-run,y=(i+1)*rise;BX(SX0+.04,FY+y-.05,z0,SXM-.05,FY+y,z1,tr,b);BX(SX0+.04,FY+y-rise,z1-.02,SXM-.05,FY+y-.05,z1,tr,b);BX(SX0+.04,FY+y-.006,z1-.05,SXM-.05,FY+y+.002,z1-.01,nose,b);
  // 둘째 단(동쪽, 남쪽으로 오름)
  const w0=SZL+i*run,w1=w0+run,y2=1.8+(i+1)*rise;BX(SXM+.05,FY+y2-.05,w0,SX1,FY+y2,w1,tr,b);BX(SXM+.05,FY+y2-rise,w0,SX1,FY+y2-.05,w0+.02,tr,b);BX(SXM+.05,FY+y2-.006,w0+.01,SX1,FY+y2+.002,w0+.05,nose,b)}
 // 마지막 단(9번째 오름)은 계단참·위층 바닥으로
 BX(SX0,FY+1.6,35.6,SX1,FY+1.8,SZL,MAT.conc,b);BX(SX0,FY+1.795,35.6,SX1,FY+1.802,SZL,F.corr,b);
 // 옆판(기울어진 보) — 바깥쪽·가운데
 const strg=(x,za,ya,zb,yb)=>{const Lz=Math.hypot(zb-za,yb-ya);const m=new THREE.Mesh(new THREE.BoxGeometry(.06,.28,Lz),MAT.steel);m.position.set(x,FY+(ya+yb)/2-.12,(za+zb)/2);m.rotation.x=Math.atan2(yb-ya,za-zb);b.add(m)};
 strg(SX0+.02,SZT,0,SZL,1.8);strg(SXM-.03,SZT,0,SZL,1.8);strg(SXM+.03,SZL,1.8,SZT,3.6);strg(SX1-.02,SZL,1.8,SZT,3.6);
 // 난간: 두 단 사이 손잡이(높이 .9) + 살 · 벽 쪽 손잡이
 const rail=(x,za,ya,zb,yb,posts)=>{const a0=new THREE.Vector3(x,FY+ya+.9,za),c0=new THREE.Vector3(x,FY+yb+.9,zb);const d=c0.clone().sub(a0);const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,d.length(),8),MAT.steelL);m.position.copy(a0).add(c0).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());b.add(m);
  if(posts)for(let k=0;k<=posts;k++){const t=k/posts;const z=za+(zb-za)*t,y=ya+(yb-ya)*t;BX(x-.012,FY+y,z-.012,x+.012,FY+y+.9,z+.012,MAT.steelL,b)}};
 rail(SXM,SZT,.2,SZL,1.8,8);rail(SXM,SZL,1.8,SZT,3.6,8);rail(SX0+.08,SZT,.2,SZL,1.8,0);rail(SX1-.08,SZL,1.8,SZT,3.6,0);
 BX(SX0+.06,FY+2.68,35.68,SX1-.06,FY+2.72,35.72,MAT.steelL,b);// 계단참 벽 손잡이
 // 층 표시판(계단참에서 보이게)
 sign(ug(f),K.signMat('wfFl'+(f+2),200,120,(g,W,Hh)=>{g.fillStyle='#2b4e7e';g.fillRect(0,0,W,Hh);K.txt(g,(f+2)+'F ↑',W/2,Hh/2,70,'#fff',900)}),.5,.3,-15.37,FY+2.0,35.62,0)}
stairs(0);stairs(1);

// ================= 2층 · 3층 공통(바닥 슬래브·바깥벽·복도·계단실) =================
// 띠: 북쪽 방 z 35.6~40.34 | 복도 z 40.46~42.14(폭 1.68, 양쪽 방) | 남쪽 방 z 42.26~45.2
for(const f of [1,2]){const b=bg(f),u=ug(f);
 // 슬래브(계단 구멍 x -17.24~-14.8, z 35.6~39.09 뺌) + 보(밑에서 보이는 H형 보는 바깥 띠로 대신)
 BX(X0,FY-.3,Z0,X1,FY-.012,35.6,MAT.conc,b);BX(X0,FY-.3,SZT,X1,FY-.012,Z1,MAT.conc,b);BX(X0,FY-.3,35.6,SX0,FY-.012,SZT,MAT.conc,b);
 for(const x of [-26.5,-17.3])BX(x-.15,FY-.62,Z0,x+.15,FY-.3,Z1,MAT.steel,b);BX(X0,FY-.62,40.25,X1,FY-.3,40.55,MAT.steel,b);
 const OUT=[MAT.paint,MAT.panel];
 wallO(f,'x',35.5,X0,X1,.2,OUT,[],{out:-1});wallO(f,'z',-30.9,35.6,45.2,.2,OUT,[],{out:-1});
 // 복도 벽
  // 계단실 서벽·남벽(문)
 wallO(f,'z',-17.3,35.6,40.34,.12,MAT.paint,[]);wallO(f,'x',40.4,-17.36,-14.8,.12,MAT.paint,[[-17.15,-15.55,0,2.1]]);
 COLPTS.forEach(([x,z])=>hcol(f,x,z,Math.abs(z-40.4)<.01&&(x<-30||x>-15)));
 // 계단 구멍 둘레(위층 바닥 끝) — 막힘
 ob(f,SX0,35.6,SX1,SZT);
 // 복도 바닥 + 비상구 방향 초록 화살·소화기·소화전·비상구 표지
 flr(f,-30.8,40.46,-14.8,42.14,F.corr);flr(f,SX0,SZT,SX1,40.34,F.corr);
 for(let x=-29.5;x<-17.5;x+=2.5){BX(x,FY+.003,41.24,x+.9,FY+.007,41.36,MAT.green,b);const tri=new THREE.Mesh(new THREE.CircleGeometry(.16,3),MAT.green);tri.rotation.set(-PI/2,0,0);tri.position.set(x+1.0,FY+.006,41.3);b.add(tri)}
 extg(b,-17.75,41.92,N);extg(b,-30.55,41.92,N);hydrant(b,-24.2,42.03,N);ob(f,-24.6,41.92,-23.8,42.2);
 exitSign(u,-16.4,FY+2.4,40.48,0);exitSign(u,-16.4,FY+2.4,40.32,PI);
 for(let x=-29;x<-15;x+=3)B(1.2,.04,.3,MAT.lamp,x,FY+WALLH-.03,41.3,u);
}
// 계단(3층 도착): 계단 구멍 가장자리 난간(서쪽 단 위)
{const b=bg(2);BX(SX0,FY+.98,SZT-.03,SXM+.05,FY+1.02,SZT+.03,MAT.steelL,b);for(let x=SX0+.05;x<=SXM;x+=.3)BX(x-.012,FY,SZT-.012,x+.012,FY+1.0,SZT+.012,MAT.steelL,b);ob(2,SX0,SZT-.05,SXM+.05,SZT+.05)}
// 남·동 바깥벽(층마다 창 다름)
wallO(1,'x',45.3,X0,X1,.2,[MAT.paint,MAT.panel],[[-30.2,-28.8,1.6,2.4,'frost'],[-26.0,-24.6,1.6,2.4,'frost'],[-22.6,-19.4,.9,2.4],[-18.4,-15.6,.9,2.4]],{out:1});
wallO(2,'x',45.3,X0,X1,.2,[MAT.paint,MAT.panel],[[-30.0,-26.4,.9,2.4],[-24.6,-22.6,.9,2.4,'frost'],[-21.6,-19.6,1.6,2.4,'frost'],[-18.6,-15.8,.9,2.4]],{out:1});
for(const f of [1,2])wallO(f,'z',-14.7,35.6,45.2,.2,[MAT.paint,MAT.panel],[[36.2,39.0,.6,2.9],[40.7,42.0,.9,2.4],[42.7,44.6,.9,2.4]],{out:1});

// ================= 2층: 탈의실·사물함·샤워·화장실 =================
// 남자 탈의실 A x -30.8~-25.06 | 남자 샤워실 x -24.94~-22.06(탈의실 안 문) | 여자 탈의실·샤워 x -21.94~-17.36 | (복도) | 남자 화장실 | 여자 화장실 | 남자 탈의실 B(증설)
const LOCKERS={M:[],F:[]};
const LKM=(()=>{const t=tex(256,256,(g,W,Hh)=>{const w=W/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*w,y=j*Hh/4;g.fillStyle='#8ea6b8';g.fillRect(x,y,w,Hh/4);g.fillStyle='#a3b8c8';g.fillRect(x+3,y+3,w-6,Hh/4-6);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y,2,Hh/4);g.fillRect(x,y,w,2);for(let k=0;k<3;k++){g.fillStyle='#62788a';g.fillRect(x+12,y+10+k*5,w-24,2)}g.fillStyle='#f5f5f0';g.fillRect(x+14,y+30,w-28,10);g.fillStyle='#333';g.fillRect(x+w-14,y+38,5,12)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({map:t,roughness:.5,metalness:.25})})();
// 4단 사물함 줄(지역 x 방향 n칸 .36 m, 뒤를 벽에) — 앞면 무늬는 길이에 맞춰 반복
const LKMC={};function lkMat(n){if(LKMC[n])return LKMC[n];const m=LKM.clone();m.map=LKM.map.clone();m.map.needsUpdate=true;m.map.repeat.set(n/4,1);return LKMC[n]=m}
function lockerRow(f,x,z,ry,n,sex,spare){const g=GR(x,z,ry,bg(f));const Lw=n*.36;B(Lw,1.85,.48,MAT.locker,0,FY+.925,0,g);B(Lw,.05,.5,MAT.lockerD,0,FY+1.875,0,g);B(Lw,.08,.46,MAT.dark,0,FY+.04,.0,g);PL(Lw,1.8,lkMat(n),0,FY+.95,.241,g);
 const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<n*4;i++){const lx=-Lw/2+(i/4|0)*.36+.18;LOCKERS[sex].push(H(x+c*lx,LV[f],z-s*lx))}
 const hw=Lw/2,hd=.25;const xs=[x+c*hw+s*hd,x-c*hw-s*hd,x+c*hw-s*hd,x-c*hw+s*hd],zs=[z-s*hw+c*hd,z+s*hw-c*hd,z-s*hw-c*hd,z+s*hw+c*hd];ob(f,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));return g}
function benchW(f,x,z,ry,Lb){const g=GR(x,z,ry,bg(f));for(let k=0;k<3;k++)B(Lb,.03,.1,MAT.woodL,0,FY+.42,-.12+k*.12,g);[-Lb/2+.15,Lb/2-.15].forEach(xx=>{B(.05,.4,.05,MAT.stainless,xx,FY+.2,-.12,g);B(.05,.4,.05,MAT.stainless,xx,FY+.2,.12,g)});const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry));ob(f,x-(c*Lb/2+s*.18),z-(s*Lb/2+c*.18),x+(c*Lb/2+s*.18),z+(s*Lb/2+c*.18),1)}
// 샤워 칸: 칸막이(타일 벽) + 반투명 문, 칸 안 샤워기. along 'x' 또는 'z', 뒤쪽 벽에서 앞(dir)으로 depth
/* 샤워 칸 앞 가림막: 층 보기(위쪽 반투명)에서도 늘 보이게 전체 높이를 아래층 묶음(bg)에 두고 거의 불투명한 젖빛 */
const SHF=MAT.frost.clone();SHF.opacity=.93;
function showers(f,ax,a,b2,back,dir,n,boothIn){const bgp=bg(f),ugp=ug(f);const w=(b2-a)/n,D=1.05;const front=back+dir*D;
 for(let i=0;i<=n;i++){const u=a+i*w;ax==='x'?BX(u-.03,FY,Math.min(back,front),u+.03,FY+2.05,Math.max(back,front),MAT.tile,bgp):BX(Math.min(back,front),FY,u-.03,Math.max(back,front),FY+2.05,u+.03,MAT.tile,bgp)}
 for(let i=0;i<n;i++){const u0=a+i*w+.03,u1=a+(i+1)*w-.03,um=(u0+u1)/2;const bx=back+dir*.55;
  if(ax==='x'){BX(u0,FY,Math.min(back,front)+.03,u1,FY+.03,Math.max(back,front)-.03,F.tileG,bgp);C(.015,.015,1.9,MAT.stainless,um+.2,FY+1.05,back+dir*.06,bgp,6);C(.09,.07,.04,MAT.stainless,um+.2,FY+2.0,back+dir*.2,bgp,12);BX(u0+.05,FY+.12,front-.012,u1-.05,FY+1.95,front+.012,SHF,bgp);boothIn.push(H(um,LV[f],bx))}
  else{BX(Math.min(back,front)+.03,FY,u0,Math.max(back,front)-.03,FY+.03,u1,F.tileG,bgp);C(.015,.015,1.9,MAT.stainless,back+dir*.06,FY+1.05,um+.2,bgp,6);C(.09,.07,.04,MAT.stainless,back+dir*.2,FY+2.0,um+.2,bgp,12);BX(front-.012,FY+.12,u0+.05,front+.012,FY+1.95,u1-.05,SHF,bgp);boothIn.push(H(bx,LV[f],um))}}
 ax==='x'?ob(f,a,Math.min(back,front),b2,Math.max(back,front)):ob(f,Math.min(back,front),a,Math.max(back,front),b2)}
function wcStalls(f,x0,x1,zb,n,mat){// 남쪽 벽을 등진 칸(문은 북쪽 z zb-1.5)
 const ROOT=K.ROOT;const n0=ROOT.children.length;const st=K.stalls(0,x1-x0,0,1.5,n,PI,mat,x0+(x1-x0),zb);for(const c of ROOT.children.slice(n0)){ROOT.remove(c);bg(f).add(c)}
 const w=(x1-x0)/n;for(let i=0;i<n;i++)BX(x1-(i+.5)*w-.28,FY,zb-1.5-.02,x1-(i+.5)*w+.28,FY+1.85,zb-1.5+.02,mat,ug(f));// 칸 문(닫힘)
 ob(f,x0,zb-1.52,x1,zb)}
function grabK(f,fn){const ROOT=K.ROOT;const n0=ROOT.children.length;fn();for(const c of ROOT.children.slice(n0)){ROOT.remove(c);bg(f).add(c)}}
const BOOTH={M:[],F:[]};
{const f=1,b=bg(1),u=ug(1);
 // 방 바닥
 flr(f,-30.8,35.6,-25.06,40.34,F.vinyl);flr(f,-24.94,35.6,-22.06,40.34,F.tileG);flr(f,-21.94,35.6,-17.36,40.34,F.vinyl);flr(f,-21.94,35.6,-19.2,36.75,F.tileG);
 flr(f,-30.8,42.26,-26.66,45.2,F.tileG);flr(f,-26.54,42.26,-23.46,45.2,F.tileG);flr(f,-23.34,42.26,-14.8,45.2,F.vinyl);
 // 칸막이: 복도 북벽(문: 남 탈의 A, 여 탈의), 복도 남벽(문: 남 화장실, 여 화장실, 탈의 B)
 wallO(f,'x',40.4,-30.8,-17.36,.12,MAT.paint,[[-28.4,-27.2,0,2.1],[-19.9,-18.8,0,2.1],[-29.6,-28.9,1.5,2.3,'frost']]);
 wallO(f,'x',42.2,-30.8,-14.8,.12,MAT.paint,[[-28.2,-27.2,0,2.1],[-25.4,-24.4,0,2.1],[-22.6,-21.4,0,2.1]]);
 wallO(f,'z',-25.0,35.6,40.34,.12,MAT.tile,[[38.95,39.95,0,2.1]]);wallO(f,'z',-22.0,35.6,40.34,.12,MAT.tile,[]);
 wallO(f,'z',-26.6,42.26,45.2,.12,MAT.tile,[]);wallO(f,'z',-23.4,42.26,45.2,.12,MAT.tile,[]);
 // 남자 탈의실 A: 4단 사물함(북벽 15칸·서벽 7칸·가운데 두 줄 9칸씩) + 긴 의자
 lockerRow(f,-27.9,35.85,0,15,'M');lockerRow(f,-30.55,37.6,R,7,'M');lockerRow(f,-27.6,37.75,N,9,'M');lockerRow(f,-27.6,38.25,0,9,'M');
 benchW(f,-26.4,39.6,0,1.2);
 sign(u,plate('남자 탈의실','#2b4e7e'),1.0,.28,-26.6,FY+2.3,40.47,0);sign(b,K.signMat('wfMirM',64,128,(c,W,Hh)=>{const gr=c.createLinearGradient(0,0,W,Hh);gr.addColorStop(0,'#dfe8ee');gr.addColorStop(.5,'#9fb1bd');gr.addColorStop(1,'#c8d4dc');c.fillStyle=gr;c.fillRect(0,0,W,Hh)}),.6,1.2,-25.13,FY+1.35,37.6,L);
 // 남자 샤워실(탈의실 안 문으로만): 칸 6개(서쪽 3·동쪽 3), 가운데 통로 .68
 showers(f,'z',35.7,38.4,-24.94,1,3,BOOTH.M);showers(f,'z',35.7,38.4,-22.06,-1,3,BOOTH.M);
 benchW(f,-23.5,39.6,0,1.0);sign(u,plate('샤워실','#2b4e7e'),.7,.22,-25.07,FY+2.3,39.45,L);
 // 여자 탈의실·샤워: 샤워 3칸(북벽) + 사물함(서벽·동벽·북동) + 긴 의자
 showers(f,'x',-21.9,-19.2,35.6,1,3,BOOTH.F);BX(-19.2,FY,35.6,-19.14,FY+2.05,36.65,MAT.tile,b);
 lockerRow(f,-21.69,38.55,R,8,'F');lockerRow(f,-17.61,38.5,L,8,'F');lockerRow(f,-18.27,35.85,0,4,'F');
 benchW(f,-19.65,38.4,R,1.5);
 sign(u,plate('여자 탈의실','#8e2f4f'),1.0,.28,-20.95,FY+2.3,40.47,0);
 // 남자 화장실: 칸 3 + 소변기 3(서벽) + 세면대 2(동벽)
 wcStalls(f,-30.75,-28.0,45.2,3,MAT.stallM);
 grabK(f,()=>{[42.75,43.35].forEach(z=>K.urinal(-30.78,z,R))});ob(f,-30.8,42.5,-30.45,43.6);
 grabK(f,()=>K.sinkRow(-26.66,42.5,-26.66,43.6,2,L));ob(f,-27.25,42.5,-26.66,43.6);
 sign(u,K.wcSign(0),.32,.42,-27.7,FY+2.25,42.13,PI);
 // 여자 화장실: 칸 3 + 세면대 2
 wcStalls(f,-26.5,-23.5,45.2,3,MAT.stallF);grabK(f,()=>K.sinkRow(-23.46,42.4,-23.46,43.5,2,L));ob(f,-24.05,42.4,-23.46,43.5);
 sign(u,K.wcSign(1),.32,.42,-24.9,FY+2.25,42.13,PI);
 // 남자 탈의실 B(증설 — 2교대 대비, 마스터플랜 사물함 230개): 남벽 22칸 + 가운데 한 줄
 lockerRow(f,-19.1,44.95,N,22,'M');lockerRow(f,-19.1,43.4,N,14,'M');
 sign(u,plate('남자 탈의실 B','#2b4e7e'),1.0,.28,-20.4,FY+2.3,42.13,PI);
 sign(u,K.signMat('wf2F',200,120,(g,W,Hh)=>{g.fillStyle='#2b4e7e';g.fillRect(0,0,W,Hh);K.txt(g,'2F 탈의실',W/2,Hh/2,46,'#fff',900)}),.6,.36,-15.37,FY+2.45,40.48,0);
 for(const [x,z] of [[-27.9,38.0],[-23.5,37.0],[-19.6,38.0],[-28.7,43.7],[-25.0,43.7],[-19.0,42.9],[-19.0,44.2]])B(1.2,.04,.6,MAT.lamp,x,FY+WALLH-.03,z,u);
}
// ================= 3층: 교육장·보건실·여성 휴게실·수유실·장애인 화장실·비품실 =================
{const f=2,b=bg(2),u=ug(2);
 flr(f,-30.8,35.6,-21.06,40.34,F.carpet);flr(f,-20.94,35.6,-17.36,40.34,F.vinylB);flr(f,-30.8,42.26,-25.26,45.2,F.wood);flr(f,-25.14,42.26,-22.06,45.2,F.wood);flr(f,-21.94,42.26,-19.26,45.2,F.tileG);flr(f,-19.14,42.26,-14.8,45.2,F.vinyl);
 wallO(f,'x',40.4,-30.8,-17.36,.12,MAT.paint,[[-28.0,-26.9,0,2.1],[-22.6,-21.5,0,2.1],[-19.9,-18.8,0,2.1],[-24.8,-23.2,1.0,2.2]]);
 wallO(f,'x',42.2,-30.8,-14.8,.12,MAT.paint,[[-28.6,-27.6,0,2.1],[-24.2,-23.2,0,2.1],[-21.3,-20.1,0,2.1],[-17.6,-16.6,0,2.1]]);
 wallO(f,'z',-21.0,35.6,40.34,.12,MAT.paint,[]);wallO(f,'z',-25.2,42.26,45.2,.12,MAT.paint,[]);wallO(f,'z',-22.0,42.26,45.2,.12,MAT.paint,[]);wallO(f,'z',-19.2,42.26,45.2,.12,MAT.tile,[]);
 // 교육장: 스크린(서벽)·교탁·책상 10개(20석)
 PL(2.6,1.45,K.signMat('wfScr',512,286,(g,W,Hh)=>{g.fillStyle='#f7f7f7';g.fillRect(0,0,W,Hh);g.fillStyle='#1d6d3b';g.fillRect(0,0,W,46);K.txt(g,'정기 안전보건교육',W/2,24,30,'#fff',900);['① 지게차·보행자 분리','② 프레스 방호장치','③ 비상대피로·집결지'].forEach((t,i)=>K.txt(g,t,40,92+i*58,32,'#263238',800,'left'))}),-30.78,FY+1.75,38.0,u,R);
 BX(-30.8,FY+1.0,36.6,-30.76,FY+1.05,39.4,MAT.alu,b);
 {const g=GR(-29.7,36.4,R,b);B(.55,1.05,.42,MAT.wood,0,FY+.52,0,g);B(.6,.04,.48,MAT.woodL,0,FY+1.07,0,g)}ob(2,-29.95,36.1,-29.45,36.7);
 const desk=(x,z)=>{const g=GR(x,z,L,b);B(1.5,.04,.5,MAT.white,0,FY+.72,0,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>B(.04,.7,.04,MAT.grey,a*.7,FY+.35,c*.2,g));[-.38,.38].forEach(dx=>{const cg=GR(dx,-.55,0,g);RB(.42,.05,.42,.04,MAT.stool,0,FY+.45,0,cg);RB(.42,.36,.04,.03,MAT.stool,0,FY+.72,-.2,cg)});ob(2,x-.25,z-.75,x+.25,z+.75)};
 for(const x of [-28.3,-26.6,-24.9,-23.2,-21.6])for(const z of [36.6,38.7])desk(x,z);
 sign(u,plate('교육장','#1d6d3b'),.9,.26,-26.45,FY+2.3,40.47,0);
 // 보건실: 침대(북벽)·칸막이 커튼·책상·약장·세면대·체중계
 {const g=GR(-19.2,36.1,0,b);B(1.95,.45,.86,MAT.white,0,FY+.3,0,g);B(1.95,.14,.86,std('#eef3f6',.9),0,FY+.6,0,g);RB(.4,.1,.6,.04,MAT.white,-.75,FY+.72,0,g);RB(1.2,.06,.88,.03,std('#8fb6d6',.95),.3,FY+.69,0,g);ob(2,-20.2,35.6,-18.2,36.55)}
 BX(-20.9,FY+2.1,36.75,-17.4,FY+2.13,36.78,MAT.alu,u);BX(-20.0,FY+.15,36.74,-18.2,FY+2.05,36.79,std('#9fc7b0',.9),u);
 {const g=GR(-18.0,39.6,L,b);B(1.2,.04,.6,MAT.white,0,FY+.74,0,g);B(.5,.32,.03,MAT.dark,0,FY+1.0,-.2,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>B(.04,.72,.04,MAT.grey,a*.54,FY+.37,c*.24,g));ob(2,-18.3,39.0,-17.4,40.2)}
 B(.4,1.8,.9,std('#e8eef2',.5),-20.65,FY+.9,38.6,b);for(let k=0;k<4;k++)B(.36,.02,.86,MAT.alu,-20.63,FY+.3+k*.42,38.6,b);PL(.12,.12,K.signMat('wfCross',64,64,(c,W,Hh)=>{c.fillStyle='#fff';c.fillRect(0,0,W,Hh);c.fillStyle='#2e9d4f';c.fillRect(24,8,16,48);c.fillRect(8,24,48,16)}),-20.44,FY+1.6,38.6,b,R);ob(2,-20.94,38.1,-20.4,39.1);
 grabK(2,()=>K.sinkRow(-20.94,37.2,-20.94,37.9,1,R,false));ob(2,-20.94,37.2,-20.35,37.9);
 sign(u,K.signMat('wfClinic',360,100,(g,W,Hh)=>{g.fillStyle='#2e9d4f';g.fillRect(0,0,W,Hh);K.txt(g,'+ 보건실',W/2,Hh/2,52,'#fff',900)}),.9,.26,-18.25,FY+2.3,40.47,0);
 // 여성 휴게실: 소파·리클라이너·탁자·거울·정수기
 {const g=GR(-28.0,44.7,PI,b);RB(2.2,.24,.82,.05,MAT.fabP,0,FY+.24,0,g);for(let i=0;i<3;i++)RB(.7,.14,.62,.05,std('#e3b7c3',.95),-.73+i*.73,FY+.43,.07,g);RB(2.2,.5,.2,.06,MAT.fabP,0,FY+.6,-.31,g);ob(2,-29.1,44.29,-26.9,45.15)}
 {const g=GR(-30.2,43.2,R,b);RB(.7,.45,.9,.12,std('#6d4c3d',.6),0,FY+.28,.05,g);RB(.66,.95,.3,.15,std('#6d4c3d',.6),0,FY+.85,-.32,g);ob(2,-30.7,42.75,-29.75,43.7)}
 {const g=GR(-28.0,43.4,0,b);B(1.0,.04,.6,MAT.woodL,0,FY+.45,0,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>B(.04,.43,.04,MAT.grey,a*.45,FY+.22,c*.25,g));ob(2,-28.5,43.1,-27.5,43.7)}
 RB(.36,1.25,.36,.05,MAT.white,-25.55,FY+.625,42.65,b);ob(2,-25.75,42.45,-25.3,42.85);
 sign(u,plate('여성 휴게실','#8e2f4f'),1.0,.28,-29.6,FY+2.3,42.13,PI);
 // 수유실: 수유 의자·냉장고·세면대·기저귀 교환대·커튼
 {const g=GR(-23.6,44.6,PI,b);RB(.8,.45,.8,.12,std('#7aa6c4',.9),0,FY+.28,.05,g);RB(.76,.8,.25,.12,std('#7aa6c4',.9),0,FY+.8,-.3,g);ob(2,-24.05,44.15,-23.15,45.1)}
 B(.55,.85,.55,MAT.white,-22.4,FY+.425,44.85,b);ob(2,-22.7,44.55,-22.06,45.15);
 B(.6,.85,.9,MAT.woodL,-24.8,FY+.425,43.2,b);B(.56,.05,.86,std('#f8bbd0',.8),-24.8,FY+.88,43.2,b);ob(2,-25.14,42.75,-24.5,43.65);
 sign(u,K.signMat('wfNurse',360,100,(g,W,Hh)=>{g.fillStyle='#f06292';g.fillRect(0,0,W,Hh);K.txt(g,'수유실',W/2,Hh/2,54,'#fff',900)}),.8,.24,-22.8,FY+2.3,42.13,PI);
 // 장애인 화장실(남녀 공용): 변기·손잡이·세면대
 grabK(2,()=>K.toilet(-20.6,44.85,PI));ob(2,-20.9,44.4,-20.3,45.2);BX(-21.3,FY+.7,44.95,-19.9,FY+.74,45.0,MAT.stainless,b);BX(-21.0,FY+.7,43.8,-20.96,FY+.74,45.0,MAT.stainless,b);
 grabK(2,()=>K.sinkRow(-21.94,42.7,-21.94,43.3,1,R,false));ob(2,-21.94,42.7,-21.4,43.3);
 sign(u,K.signMat('wfAcc',360,100,(g,W,Hh)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,W,Hh);K.txt(g,'장애인 화장실',W/2,Hh/2,46,'#fff',900)}),.9,.24,-20.6,FY+2.3,42.13,PI);
 // 비품실: 선반
 ;[-18.8,-17.2,-15.6].forEach(x=>{BX(x-.7,FY,44.7,x+.7,FY+1.8,45.15,MAT.steelL,b);for(let k=0;k<4;k++){BX(x-.7,FY+.2+k*.48,44.7,x+.7,FY+.23+k*.48,45.15,MAT.alu,b);for(let j=0;j<3;j++)B(.36,.26,.32,[std('#c9a06a',.8),MAT.white,std('#1e5aa8',.6)][(j+k)%3],x-.42+j*.42,FY+.37+k*.48,44.93,b)}});ob(2,-19.5,44.7,-14.9,45.15);
 sign(u,plate('비품실','#37474f'),.7,.24,-17.1,FY+2.3,42.13,PI);
 sign(u,K.signMat('wf3F',200,120,(g,W,Hh)=>{g.fillStyle='#2b4e7e';g.fillRect(0,0,W,Hh);K.txt(g,'3F 교육·보건',W/2,Hh/2,40,'#fff',900)}),.6,.36,-15.37,FY+2.45,40.48,0);
 for(const [x,z] of [[-28.3,37.6],[-24.9,37.6],[-22.4,37.6],[-19.2,38.4],[-28.0,43.5],[-23.6,43.5],[-20.6,43.5],[-17.0,43.5]])B(1.2,.04,.6,MAT.lamp,x,FY+WALLH-.03,z,u);
}
// ================= 지붕·바깥 띠·정문 차양·간판 =================
{const r=rg();
 BX(X0,FY-.3,Z0,X1,FY,Z1,MAT.roofM,r);// 지붕 슬래브(방수)
 const pt=.2,ph=1.0;BX(X0,FY,Z0,X1,FY+ph,Z0+pt,MAT.panel,r);BX(X0,FY,Z1-pt,X1,FY+ph,Z1,MAT.panel,r);BX(X0,FY,Z0+pt,X0+pt,FY+ph,Z1-pt,MAT.panel,r);BX(X1-pt,FY,Z0+pt,X1,FY+ph,Z1-pt,MAT.panel,r);
 BX(X0-.04,FY+ph,Z0-.04,X1+.04,FY+ph+.06,Z0+pt+.04,MAT.cope,r);BX(X0-.04,FY+ph,Z1-pt-.04,X1+.04,FY+ph+.06,Z1+.04,MAT.cope,r);BX(X0-.04,FY+ph,Z0,X0+pt+.04,FY+ph+.06,Z1,MAT.cope,r);BX(X1-pt-.04,FY+ph,Z0,X1+.04,FY+ph+.06,Z1,MAT.cope,r);
 // 실외기 3대·배수구·옥상 출입 해치
 ;[-28.5,-26.4,-24.3].forEach(x=>{B(1.6,1.0,.7,std('#e8ebee',.5,.2),x,FY+.5,44.5,r);C(.34,.34,.03,MAT.dark,x,FY+.5,44.86,r,18).rotation.x=PI/2;B(1.7,.08,.8,MAT.steel,x,FY+.04,44.5,r)});
 C(.08,.08,.04,MAT.dark,-30.5,FY+.02,44.9,r,10);B(1.0,.5,1.0,MAT.steelL,-16.3,FY+.25,36.6,r);B(.4,.04,1.0,MAT.steel,-16.3,FY+.5,36.6,r);
}
// 바깥 철골 띠(층 바닥 높이마다 보 덮개) · 모서리 기둥 덮개 · 정문 차양 · 간판 — 1층 묶음(외관은 1층 보기에서도 그대로)
{for(let f=1;f<=3;f++){const y=(f<3?LV[f]:RT)-FY,p=f<3?bg(f):rg();const yy=FY-.42,hh=.42;BX(X0-.05,yy,Z1-.02,X1+.05,yy+hh,Z1+.05,MAT.band,p);BX(X1-.02,yy,Z0-.05,X1+.05,yy+hh,Z1+.05,MAT.band,p);BX(X0-.05,yy,Z0-.05,X0+.02,yy+hh,Z1+.05,MAT.band,p);BX(X0-.05,yy,Z0-.05,X1+.05,yy+hh,Z0+.02,MAT.band,p)}
 const b=bg(0);
 // 정문 차양(남쪽 바람막이 문 위) + 옆문 차양
 BX(-17.1,FY+2.62,45.4,-14.5,FY+2.75,45.95,MAT.steelL,b);[-17.0,-14.6].forEach(x=>BX(x-.03,FY+2.5,45.4,x+.03,FY+2.62,45.9,MAT.steel,b));
 BX(-14.6,FY+2.62,42.9,-14.15,FY+2.75,45.2,MAT.steelL,b);
 // 간판: 남쪽 2층 띠 위, 동쪽 1층 위
 sign(ug(1),K.signMat('wfName',512,128,(g,W,Hh)=>{g.fillStyle='#1d6d3b';g.fillRect(0,0,W,Hh);K.txt(g,'복지관 · 구내식당',W/2,Hh/2+2,62,'#fff',900)}),3.6,.9,-22.8,FY+2.75,45.46,0);
 sign(ug(0),K.signMat('wfCafeS',360,100,(g,W,Hh)=>{g.fillStyle='#1d6d3b';g.fillRect(0,0,W,Hh);K.txt(g,'구내식당 입구',W/2,Hh/2,50,'#fff',900)}),1.5,.42,-15.8,FY+3.05,45.46,0);
 sign(ug(0),K.signMat('wfSideS',360,100,(g,W,Hh)=>{g.fillStyle='#2b4e7e';g.fillRect(0,0,W,Hh);K.txt(g,'복지관 옆문',W/2,Hh/2,52,'#fff',900)}),1.2,.34,-14.52,FY+2.95,44.4,R);
 // 출입 발판(정문·옆문)
 BX(-16.6,FY-.01,45.4,-15.0,FY+.012,45.9,std('#3b3f44',.95),b);
}

// ================= 문(가까이 오면 열림 — 층 높이까지 봄) =================
const DOORS=[];
function door(f,hx,hz,w,th0,th1,mat,opt){opt=opt||{};const Ly=LAY['b'+f];const pv=new THREE.Group();pv.position.set(hx,LV[f]+(opt.lift||0),hz);pv.rotation.y=th0;scene.add(pv);const h=opt.h||2.05;
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.045),lm(Ly,mat));m.position.set(w/2,h/2,0);m.castShadow=m.receiveShadow=true;pv.add(m);const hd=new THREE.Mesh(new THREE.BoxGeometry(.03,.14,.06),lm(Ly,M.chrome));hd.position.set(w-.08,1.0,0);pv.add(hd);
 if(opt.push){const pb=new THREE.Mesh(new THREE.BoxGeometry(w*.7,.05,.08),lm(Ly,M.chrome));pb.position.set(w/2,1.0,0);pv.add(pb)}
 const c=Math.cos(th0),s=Math.sin(th0);const d={pv,th0,th1,cx:hx+c*w/2,cz:hz-s*w/2,y:LV[f],r:opt.r||1.2,t:0};DOORS.push(d);Ly.dyn.push(pv);return d}
const LMC=new Map();function lm(Ly,m){const k=Ly.key+'|'+m.uuid;let c=LMC.get(k);if(!c){c=m.clone();c.userData.op0=m.transparent?m.opacity:1;c.userData.dw0=m.depthWrite;c.transparent=m.transparent;LMC.set(k,c);Ly.mats.push(c)}return c}
// 1층: 정문(양여닫이 유리, 밖으로), 옆문(유리), 링크 방화문(출입동 로비 쪽은 출입동 유리문), 주방 뒷문, 주방 통문, 계단실 방화문
door(0,-16.58,45.3,.78,0,-1.45,M.glass,{r:1.5,push:1});door(0,-15.02,45.3,.78,PI,PI+1.45,M.glass,{r:1.5,push:1});
door(0,-14.7,43.02,1.03,-PI/2,-PI/2+2.95,M.glass,{r:1.6,push:1});door(0,-14.7,45.08,1.03,PI/2,PI/2-2.95,M.glass,{r:1.6,push:1});/* 밖으로 거의 끝까지(170°) 열려 벽에 붙음 — 90°로 열린 문짝이 벽 따라 오는 사람 길을 막던 문제 */
door(0,-30.9,43.22,1.16,-PI/2,-PI/2-1.45,MAT.doorS,{r:1.3});door(0,-26.5,41.87,1.26,-PI/2,-PI/2-1.4,MAT.doorS,{r:1.2,push:1});
const fireDoor=std('#a33b2f',.5,.3);
for(let f=0;f<3;f++){door(f,-17.13,40.4,.78,0,1.4,fireDoor,{r:1.3,push:1});door(f,-15.57,40.4,.78,PI,PI-1.4,fireDoor,{r:1.3,push:1})}
// 2층 문
door(1,-28.38,40.4,1.16,0,1.4,M.doorL,{r:1.2});door(1,-19.88,40.4,1.06,0,1.4,M.doorL,{r:1.2});door(1,-25.0,38.97,.96,-PI/2,-PI/2+1.4,M.frost,{r:1.0});
door(1,-28.18,42.2,.96,0,-1.4,M.doorL,{r:1.1});door(1,-25.38,42.2,.96,0,-1.4,M.doorL,{r:1.1});door(1,-22.58,42.2,1.16,0,-1.4,M.doorL,{r:1.2});
// 3층 문
door(2,-27.98,40.4,1.06,0,1.4,M.doorL,{r:1.2});door(2,-22.58,40.4,1.06,0,1.4,M.doorL,{r:1.2});door(2,-19.88,40.4,1.06,0,1.4,M.doorL,{r:1.2});
door(2,-28.58,42.2,.96,0,-1.4,M.doorL,{r:1.1});door(2,-24.18,42.2,.96,0,-1.4,M.doorL,{r:1.1});door(2,-21.28,42.2,1.16,0,-1.4,M.doorL,{r:1.2});door(2,-17.58,42.2,.96,0,-1.4,M.doorL,{r:1.1});
const PPL=[];function people(){PPL.length=0;for(const a of [S.W,S.extras,S.OFF,FAC.people])if(a)for(const o of a)if(o&&o.root&&o.root.visible&&o.root.parent===scene)PPL.push(o);return PPL}
let dfr=0;function doorStep(){if((dfr++&1))return;for(const d of DOORS){let near=false;for(const o of PPL){const q=o.root.position;if(Math.abs(q.y-d.y)>1.4)continue;const dx=q.x-d.cx,dz=q.z-d.cz;if(dx*dx+dz*dz<d.r*d.r){near=true;break}}d.t+=((near?1:0)-d.t)*.22;if(Math.abs(d.t-(near?1:0))<.002)d.t=near?1:0;d.pv.rotation.y=d.th0+(d.th1-d.th0)*d.t}}

// ================= 묶기(층·재질별 합치기) =================
const OUTG=new THREE.Group();OUTG.name='welfare';scene.add(OUTG);
function mergeLayer(Ly){const root=Ly.root;root.updateMatrixWorld(true);const bk=new Map();const v=new THREE.Vector3(),sc=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh)return;const mt=o.material;const em=mt.emissive&&mt.emissive.getHex()!==0;const vc=!mt.map&&!mt.transparent&&mt.isMeshStandardMaterial&&!em&&!mt.flatShading;
  let k,rq=0,mq=0;if(vc){rq=Math.round(mt.roughness*4)/4;mq=mt.metalness>=.4?1:0;k='vc'+rq+'_'+mq}else k=mt.uuid;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(v);o.getWorldScale(sc);const big=Math.max(s.x*sc.x,s.y*sc.y,s.z*sc.z)>=.6&&!mt.transparent&&!o.userData.noShadow;
  let e=bk.get(k);if(!e){e={vc,src:mt,rq,mq,list:[],sh:false};bk.set(k,e)}if(big)e.sh=true;e.list.push(o)});
 bk.forEach(e=>{let n=0;const gs=e.list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
  const Pp=new Float32Array(n*3),Nn=new Float32Array(n*3),U=new Float32Array(n*2),CO=e.vc?new Float32Array(n*3):null;let i=0;
  gs.forEach((g,gi)=>{const c=g.attributes.position.count;Pp.set(g.attributes.position.array,i*3);if(g.attributes.normal)Nn.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);if(CO){const col=e.list[gi].material.color;for(let q=0;q<c;q++){CO[(i+q)*3]=col.r;CO[(i+q)*3+1]=col.g;CO[(i+q)*3+2]=col.b}}i+=c;g.dispose()});
  const bgm=new THREE.BufferGeometry();bgm.setAttribute('position',new THREE.BufferAttribute(Pp,3));bgm.setAttribute('normal',new THREE.BufferAttribute(Nn,3));bgm.setAttribute('uv',new THREE.BufferAttribute(U,2));if(CO)bgm.setAttribute('color',new THREE.BufferAttribute(CO,3));bgm.computeBoundingSphere();
  let m;if(e.vc){m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:e.rq,metalness:e.mq?.6:0});m.userData.op0=1;m.userData.dw0=true}else{m=e.src.clone();m.userData.op0=e.src.transparent?e.src.opacity:1;m.userData.dw0=e.src.depthWrite}
  Ly.mats.push(m);const me=new THREE.Mesh(bgm,m);me.castShadow=e.sh;me.receiveShadow=!e.src.transparent;me.matrixAutoUpdate=false;me.userData.sh0=e.sh;OUTG.add(me);Ly.meshes.push(me)});
 // 다 쓴 원본은 버림(기하 캐시는 facilities와 같이 쓰므로 dispose 안 함)
 root.clear()}
LAYS.forEach(mergeLayer);

// ================= 길찾기: 1층(공용 격자) · 2·3층(이 파일 격자) =================
// 1층 장애물 → facilities OBS(=FAC.obstacles, crowd 사각형) + 공용 격자에 찍음
{const OBS=FAC.obstacles;for(const r of OBF[0])OBS.push(r);
 const stampG=()=>{const g=S.gridP;if(!g)return false;const GW=168,GH=g.length/GW|0,GX0=-42,GZ0=-27,CS=.5,INF=.35;
  for(const r of OBF[0]){const i0=Math.max(0,Math.ceil((r[0]-INF-GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-GZ0)/CS+1e-6));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=1}}
  // 계단실 안(층계참)은 공용 격자에서 막음 — 계단은 이 파일이 걸림
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>SX0-.3&&x<SX1+.3&&z>35.3&&z<40.3)g[j*GW+i]=1}
  return true};
 if(!(FAC.navReady&&stampG())){const iv=setInterval(()=>{if(FAC.navReady&&stampG())clearInterval(iv)},16)}}
// 2·3층 격자(0.25 m)
const GX=-30.8,GZ=35.6,GC=.25,GWn=Math.round((-14.8-GX)/GC)+1,GHn=Math.round((45.2-GZ)/GC)+1;
const NG=[null,new Uint8Array(GWn*GHn),new Uint8Array(GWn*GHn)],NGT=[null,new Uint8Array(GWn*GHn),new Uint8Array(GWn*GHn)];// NG: 0.28 부풀림(길찾기), NGT: 0.1(밀림 막기)
for(const f of [1,2])for(let j=0;j<GHn;j++)for(let i=0;i<GWn;i++){const x=GX+i*GC,z=GZ+j*GC;let a=0,t=0;for(const r of OBF[f]){if(x>r[0]-.28&&x<r[2]+.28&&z>r[1]-.28&&z<r[3]+.28){a=1;if(!r.soft&&x>r[0]-.1&&x<r[2]+.1&&z>r[1]-.1&&z<r[3]+.1){t=1;break}}}
 if(x<GX+.2||x>-14.8-.2||z<GZ+.2||z>45.2-.2)a=1;NG[f][j*GWn+i]=a;NGT[f][j*GWn+i]=t}
const gcell=(x,z)=>[Math.max(0,Math.min(GWn-1,Math.round((x-GX)/GC))),Math.max(0,Math.min(GHn-1,Math.round((z-GZ)/GC)))];
let GDENY=null;// 출입 구역(access.js): 이 사람이 못 들어가는 칸이면 true
function gfree(f,i,j){return i>=0&&j>=0&&i<GWn&&j<GHn&&!NG[f][j*GWn+i]&&!(GDENY&&GDENY(f,GX+i*GC,GZ+j*GC))}
function gnear(f,i,j){if(gfree(f,i,j))return[i,j];for(let r=1;r<10;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]])if(gfree(f,i+di,j+dj))return[i+di,j+dj];return[i,j]}
const AG={g:new Float32Array(GWn*GHn),c:new Int32Array(GWn*GHn),cl:new Uint8Array(GWn*GHn)};
const NB8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function glos(f,a,b){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*2;for(let s=0;s<=n;s++){const i=Math.round(a[0]+(b[0]-a[0])*s/(n||1)),j=Math.round(a[1]+(b[1]-a[1])*s/(n||1));if(!gfree(f,i,j))return false}return true}
function gpath(f,from,to){const s=gnear(f,...gcell(from.x,from.z)),e=gnear(f,...gcell(to.x,to.z));const si=s[1]*GWn+s[0],ei=e[1]*GWn+e[0];
 AG.g.fill(1e9);AG.c.fill(-1);AG.cl.fill(0);AG.g[si]=0;const hp=[[0,si]];const h=k=>{const i=k%GWn,j=k/GWn|0;const dx=Math.abs(i-e[0]),dz=Math.abs(j-e[1]);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const push=(f2,k)=>{hp.push([f2,k]);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
 let found=false,it=0;while(hp.length&&it++<20000){const [,k]=pop();if(AG.cl[k])continue;AG.cl[k]=1;if(k===ei){found=true;break}const i=k%GWn,j=k/GWn|0;
  for(const [di,dj,c] of NB8){const ni=i+di,nj=j+dj;if(!gfree(f,ni,nj))continue;if(di&&dj&&(!gfree(f,i+di,j)||!gfree(f,i,j+dj)))continue;const nk=nj*GWn+ni;const ng=AG.g[k]+c;if(ng<AG.g[nk]){AG.g[nk]=ng;AG.c[nk]=k;push(ng+h(nk),nk)}}}
 if(!found)return null;const cells=[];for(let k=ei;k!==-1;k=AG.c[k])cells.push([k%GWn,k/GWn|0]);cells.reverse();
 const sm=[cells[0]];let a=0;for(let b=2;b<cells.length;b++){if(!glos(f,cells[a],cells[b])){sm.push(cells[b-1]);a=b-1}}sm.push(cells[cells.length-1]);
 const pts=sm.slice(1).map(([i,j])=>V(GX+i*GC,LV[f],GZ+j*GC));pts.push(V(to.x,LV[f],to.z));return pts}

// ================= 계단 걷기 점(오르는 사람·내려가는 사람 서로 오른쪽 길) =================
// 층 f 계단실 문 밖: 들어가는 길 DI, 나오는 길 DO. 계단참(문 안 z 39.8): 오르러 감 EUd, 아래서 올라옴 EUa, 내려가러 감 EDd, 위에서 내려옴 EDa
const DI=[0,1,2].map(f=>V(-16.75,LV[f],f?41.25:41.05)),DO=[0,1,2].map(f=>V(-15.95,LV[f],f?41.25:41.05));
const EUd=f=>V(-16.45,LV[f],39.8),EUa=f=>V(-15.75,LV[f],39.8),EDd=f=>V(-15.25,LV[f],39.8),EDa=f=>V(-16.95,LV[f],39.8);
const UP1=-16.34,UP2=-15.65,DN1=-16.9,DN2=-15.09;// 단마다 오르기·내리기 x
function upLeg(f){const y=LV[f];return[V(UP1,y,SZT),V(UP1,y+1.8,SZL),V(UP1,y+1.8,36.5),V(UP2,y+1.8,36.5),V(UP2,y+1.8,SZL),V(UP2,y+3.6,SZT)]}
function dnLeg(f){const y=LV[f];return[V(DN2,y+3.6,SZT),V(DN2,y+1.8,SZL),V(DN2,y+1.8,36.0),V(DN1,y+1.8,36.0),V(DN1,y+1.8,SZL),V(DN1,y,SZT)]}
// a층 계단참 → b층 계단참(문 안) 점들
const JIT=p=>(((p&&p.root?p.root.id:0)*7)%7-3)*.09;// 사람마다 문 앞 서는 자리 좌우로 조금씩(한 점에 몰리지 않게)
const jx=(v,p,k)=>V(v.x+JIT(p)*(k||1),v.y,v.z);
function stairPath(a,b){const pts=[];if(b>a){pts.push(EUd(a));for(let f=a;f<b;f++){pts.push(...upLeg(f));pts.push(f+1<b?EUd(f+1):EUa(b))}}else if(b<a){pts.push(EDd(a));for(let f=a-1;f>=b;f--){pts.push(...dnLeg(f));pts.push(f>b?EDd(f):EDa(b))}}return pts}
const inA=(x,z,m)=>x>X0-(m||0)&&x<X1+(m||0)&&z>Z0-(m||0)&&z<Z1+(m||0);
const inStairBox=(x,z)=>x>SX0-.05&&x<SX1+.05&&z>35.55&&z<40.4;
// 층 번호: 0 = 1층·바깥, 1·2 = 2·3층, 's' = 계단 위
function levelOf(v){const y=v.y||0;if(!inA(v.x,v.z,y>2.2?1.5:.3))return 0;/* 2·3층 높이면 바깥으로 조금 밀려나 있어도 그 층으로 봄(공용 걷기가 엉뚱한 보행교 계단으로 데려가지 않게) */if(inStairBox(v.x,v.z)&&y>.3&&y<LV[2]-.2&&Math.abs(y-LV[1])>.2)return 's';if(y<2)return 0;return y>LV[2]-1.2?2:1}
// ================= 움직이기(직선 구간들 — 계단은 높이까지) =================
// 앞 0.7 m 안(같은 층)에 사람이 있으면: 잠깐 기다림 → 오른쪽으로 비켜 지나감 → 그래도 막히면(5초) 살짝 스쳐 지나감(좁은 계단·문)
function blockerAhead(p,pos,ux,uz){let best=null,ba=9;for(const o of PPL){if(o===p||o._hid)continue;const q=o.root.position;if(Math.abs(q.y-pos.y)>.8)continue;const ox=q.x-pos.x,oz=q.z-pos.z;const al=ox*ux+oz*uz;if(al<=.05||al>.7)continue;const lat=ox*uz-oz*ux;if(Math.abs(lat)>.48)continue;if(al<ba){ba=al;best=o}}return best}
function* moveSeq(p,pts,run,stair,cont){const pos=p.root.position;let wait=0;for(let pi=0;pi<pts.length;pi++){const pt=pts[pi];const last=pi===pts.length-1&&!cont;/* cont: 다음 걷기가 바로 이어짐 — 끝점에서 멈추지 않고 속도 유지(계단 끝·문에서 멈칫하던 문제) */let bestD=1e9,bestT=G.simT;
  while(true){while(G.stop&&!p.exempt){p.v=0;S.play(p,p.carry?'Walk_Carry':'Idle');yield}
   if(stair?!inA(pos.x,pos.z,.4):Math.abs(pos.y-pt.y)>.6){p.v=0;p.lastMove=0;return false}// 다른 코드가 이 사람을 다른 층·건물 밖으로 옮김 → 이 걷기는 그만(높이를 억지로 맞추지 않음)
   const dx=pt.x-pos.x,dz=pt.z-pos.z,dy=pt.y-pos.y;const hl=Math.hypot(dx,dz),Ld=Math.hypot(hl,stair?dy:0);
   if(Ld<.05){pos.x=pt.x;pos.z=pt.z;pos.y=pt.y;break}if(!last&&Ld<.22)break;
   if(Ld<bestD-.2){bestD=Ld;bestT=G.simT}const ns=G.simT-bestT;if(ns>3){if(!last)break;if(Ld<1.2||ns>8)break}// 3초 동안 가까워지지 않으면(사람에 막힘) 다음 점으로·목표 근처면 도착
   let vT=(p.spd||1.4)*(run?2.0:1)*(stair?.62:1);if(last)vT=Math.min(vT,Math.max(.35,Math.sqrt(6*Ld)));
   let ux=hl>1e-5?dx/hl:0,uz=hl>1e-5?dz/hl:0,side=0;
   if(hl>1e-5){const bl=blockerAhead(p,pos,ux,uz);if(bl){wait+=G.dt;if(wait<.7)vT=0;else if(wait<5){side=1;vT*=.5}}else wait=Math.max(0,wait-G.dt*2)}
   const acc=vT>p.v?2.6:5.5;p.v=Math.max(0,p.v+Math.max(-acc*G.dt,Math.min(acc*G.dt,vT-p.v)));S.gaitAnim(p,run,p.v);
   const s=Math.min(Ld,p.v*G.dt);if(Ld>1e-6){const f=hl/Ld;let mx=ux,mz=uz;if(side){mx=ux-uz*.9;mz=uz+ux*.9;const m=Math.hypot(mx,mz);mx/=m;mz/=m}/* 오른쪽 = (-uz, ux) */
    let nx=pos.x+mx*s*f,nz=pos.z+mz*s*f;if(!stair){const lv=levelOf(pos);if((lv===1||lv===2)&&okUp(lv,pos.x,pos.z)&&!okUp(lv,nx,nz)){nx=pos.x+ux*s*f;nz=pos.z+uz*s*f;if(!okUp(lv,nx,nz)){if(okUp(lv,nx,pos.z))nz=pos.z;else if(okUp(lv,pos.x,nz))nx=pos.x;else{nx=pos.x;nz=pos.z;p.v=0}}}}/* 2·3층: 벽·가구 안으로는 한 걸음도 안 들어감(비켜 가기 취소 → 축 따라 미끄러짐 → 멈춤) */
    pos.x=nx;pos.z=nz;pos.y+=stair?dy/Ld*s:0}if(!stair)pos.y=pt.y;
   if(s>1e-5&&hl>.08){const a=Math.atan2(dx,dz);let df=a-p.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));const mx2=G.dt*4.5;p.root.rotation.y+=Math.max(-mx2,Math.min(mx2,df*Math.min(1,G.dt*8)))}
   p.lastMove=s;yield}}
 if(!cont)p.v=0;p.lastMove=0;const e=pts[pts.length-1];return !e||Math.hypot(e.x-pos.x,e.z-pos.z)<(stair?.6:1.2)&&Math.abs(e.y-pos.y)<.5}// 끝점에 닿았나(막혀서 포기했으면 false)
function* floorWalk(p,f,to,run){const q=p.root.position;const from=!okUp(f,q.x,q.z)&&p._wfOk?p._wfOk:q;const AC=window.ACCESS;let pts;if(AC){const sk=AC.skipUp(p,f,from,to);GDENY=(ff,x,z)=>AC.denyUp(p,ff,x,z,sk)}try{pts=gpath(f,from,to)}finally{GDENY=null}if(!pts)return false;return yield* moveSeq(p,pts,run,false)}
const W_PREV=S.walk;
function* walkWF(p,to,run){if(!to){yield* W_PREV(p,to,run);return}
 const q=p.root.position;const lf=levelOf(q),lt=levelOf(to);
 if(lf===0&&lt===0){yield* W_PREV(p,to,run);return}
 p._wf=true;
 try{const tf=lt==='s'?1:lt;let pts;
  if(lf==='s'){// 계단 중간(걷다 끊김): 지금 단 쌍(f0)에서 가야 할 쪽으로 남은 점부터
   const f0=q.y<LV[1]-.05?0:1;const up=tf>f0;const leg=up?upLeg(f0):dnLeg(f0);let bi=0,bd=1e9;leg.forEach((v,i)=>{const d=v.distanceToSquared(q);if(d<bd){bd=d;bi=i}});pts=leg.slice(bi);
   if(up){if(tf>f0+1)pts.push(...stairPath(f0+1,tf));else pts.push(EUa(tf))}else{if(tf<f0)pts.push(...stairPath(f0,tf));else pts.push(EDa(tf))}}
  else if(lf===0){const d0=jx(DI[0],p);yield* W_PREV(p,d0,run);if(q.distanceTo(d0)>1.5){yield* W_PREV(p,d0,run);if(q.distanceTo(d0)>1.5)return}pts=stairPath(0,tf)}
  else{if(lt===lf){yield* floorWalk(p,lf,to,run);return}const di=jx(DI[lf],p);if(!(yield* floorWalk(p,lf,di,run))||Math.hypot(q.x-di.x,q.z-di.z)>1.0)return;pts=stairPath(lf,tf)}
  if(!(yield* moveSeq(p,pts,run,true,true)))return;// 계단에서 막혀 끝까지 못 가면 여기서 멈춤(다음 걷기가 계단 중간부터 이어 감) — 벽 통과·높이 튐 없음
  yield* moveSeq(p,[jx(DO[tf],p,1.5)],run,false,!(tf===0&&lt!==0));
  if(tf===0){if(lt===0)yield* W_PREV(p,to,run)}
  else yield* floorWalk(p,tf,to,run)}
 finally{p._wf=false;p.v=0;S.play(p,p.carry?'Walk_Carry':'Idle')}}
S.walk=walkWF;
// 2·3층·계단 사람: crowd.js 겹침 풀기는 1층·공장 2층 기준이라(벽 모름) 여기서는 빼고, 같은 층끼리 살살 떼어 놓기 + 벽·가구 안으로 못 들어가게
const UPP=[],FIXLOG=[];// FIXLOG: 2·3층에서 벽 안으로 들어간 걸 되돌린 기록(점검용, 40개까지)
function okUp(lv,x,z){const c=gcell(x,z);return !NGT[lv][c[1]*GWn+c[0]]&&x>GX+.15&&x<-14.95&&z>GZ+.15&&z<45.05}
function clampStep(){UPP.length=0;const C=window.CROWD;
 for(const o of PPL){const q=o.root.position;const inside=q.y>2.2?inA(q.x,q.z,1.5):inStairBox(q.x,q.z)&&q.y>.3;
  if(inside){if(!o._wfEx&&C&&C.exempt&&!C.isExempt(o)){C.exempt(o,true);o._wfEx=true}UPP.push(o)}else{if(o._wfEx&&C){C.exempt(o,false);o._wfEx=false}o._wfOk=null}}
 // 같은 층(계단 밖) 사람끼리 0.55 m 안이면 조금씩 떼어 놓음(갈 곳이 벽이면 안 밂)
 for(let a=0;a<UPP.length;a++){const A=UPP[a],qa=A.root.position;if(A._hid||A.pin||inStairBox(qa.x,qa.z))continue;const la=levelOf(qa);if(la!==1&&la!==2)continue;
  for(let b=a+1;b<UPP.length;b++){const Bo=UPP[b],qb=Bo.root.position;if(Bo._hid||Bo.pin||Math.abs(qa.y-qb.y)>.5||inStairBox(qb.x,qb.z))continue;let dx=qb.x-qa.x,dz=qb.z-qa.z;const d=Math.hypot(dx,dz);if(d>=SEP)continue;
   if(d<1e-4){dx=1;dz=0}else{dx/=d;dz/=d}const g=Math.min(.04,(SEP-d)/2);const sa=A.cur==='SitDown'?0:1,sb=Bo.cur==='SitDown'?0:1;
   if(sa&&okUp(la,qa.x-dx*g,qa.z-dz*g)){qa.x-=dx*g;qa.z-=dz*g}if(sb&&okUp(la,qb.x+dx*g,qb.z+dz*g)){qb.x+=dx*g;qb.z+=dz*g}}}
 for(const o of UPP){const q=o.root.position;
  if(o.pin||o._hid||o.cur==='SitDown'||o.cur==='StandUp'){continue}const lv=levelOf(q);if(lv==='s'||inStairBox(q.x,q.z)&&q.y>.3){q.x=Math.max(SX0+.18,Math.min(SX1-.18,q.x));q.z=Math.max(35.75,Math.min(40.3,q.z));o._wfOk=null;continue}
  if(lv!==1&&lv!==2)continue;const bad=!okUp(lv,q.x,q.z);
  if(bad&&(o._fixT||0)<G.simT-2){o._fixT=G.simT;if(FIXLOG.length>=40)FIXLOG.shift();FIXLOG.push((o.name||'?')+' '+q.x.toFixed(1)+','+q.y.toFixed(1)+','+q.z.toFixed(1)+(o._wfOk?' ok '+o._wfOk.x.toFixed(1)+','+o._wfOk.z.toFixed(1):' -')+' t'+(G.t|0)+' '+(o.cur||'')+' '+(o._wf?'wf':'')+' '+(o.override?'ov':''))}
  if(bad){if(o._wfOk){if(okUp(lv,q.x,o._wfOk.z))q.z=o._wfOk.z;else if(okUp(lv,o._wfOk.x,q.z))q.x=o._wfOk.x;else{q.x=o._wfOk.x;q.z=o._wfOk.z}}else{let bx=null,bz=0;for(let r=.1;r<=1.0&&bx===null;r+=.1)for(let k=0;k<12;k++){const a=k/12*PI*2,x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r;if(okUp(lv,x,z)){bx=x;bz=z;break}}if(bx!==null){const dx=bx-q.x,dz=bz-q.z,d=Math.hypot(dx,dz),st=Math.min(d,G.dt+.02);q.x+=dx/d*st;q.z+=dz/d*st}}}
  if(okUp(lv,q.x,q.z))(o._wfOk||(o._wfOk=new THREE.Vector3())).copy(q)}}

// ================= 층 보기(FLOORVIEW) — 여러 층 건물 공용 =================
// register({id,name,rect:[x0,z0,x1,z1],near:m,floors:['1층',..],apply(k|null),floorOf(person)→층|-1, behind:[x0,z0,x1,z1]?})
//  - 카메라 중심이 rect+near 안에 오면 버튼 표시, 고른 층 k(없으면 null=바깥 모습). 사람이 k층보다 위에 있으면 흐리게.
//  - behind: 카메라 중심이 이 안(건물 뒤)이면 버튼 안 눌러도 1층 보기처럼 위층을 비움(건물에 가려지지 않게)
const FLOORVIEW=window.FLOORVIEW=(function(){const B_=[];let act=null,sel=null,el=null;
 const css=document.createElement('style');css.textContent='.fv{position:fixed;right:10px;top:168px;display:none;flex-direction:column;gap:6px;z-index:3}.fv button{min-width:52px}.fv .fvn{font-size:11px;opacity:.75;text-align:center;background:#0d1116aa;border-radius:6px;padding:2px 4px}';document.head.appendChild(css);
 function ui(b){if(!el){el=document.createElement('div');el.className='fv';document.body.appendChild(el)}el.innerHTML='';const nm=document.createElement('div');nm.className='fvn';nm.textContent=b.name;el.appendChild(nm);
  for(let k=b.floors.length-1;k>=0;k--){const bt=document.createElement('button');bt.textContent=b.floors[k];bt.dataset.k=k;bt.onclick=e=>{e.stopPropagation();sel=sel===k?null:k;mark()};el.appendChild(bt)}mark()}
 function mark(){if(!el)return;el.querySelectorAll('button').forEach(bt=>bt.classList.toggle('on',+bt.dataset.k===sel))}
 /* 고른 층보다 위층 사람: 거의 안 보이게(0.05) — 0.22로 흐리게만 하면 위층 사람이 1층 위에 떠 있는 것처럼 보였음. 몸은 시뮬에 그대로(root.visible 안 건드림) */
 const GH=new Map();function ghostMat(m){let g=GH.get(m);if(!g){g=m.clone();g.transparent=true;g.opacity=.05;g.depthWrite=false;g.depthTest=true;GH.set(m,g)}return g}
 function ghost(o,on){if(!on&&!o._fvG)return;if(on&&o._fvG&&(o._fvN=(o._fvN||0)+1)%15)return;/* 흐린 사람도 15번에 한 번은 다시 훑음 — 나중에 붙은 안전모·손에 든 물건까지 흐리게(몸 없는 안전모만 떠 보이던 문제) */o._fvG=on;o.root.traverse(c=>{if(!c.isMesh)return;if(on){if(!c.userData._fvM){c.userData._fvM=c.material;c.material=Array.isArray(c.material)?c.material.map(ghostMat):ghostMat(c.material)}}else if(c.userData._fvM){c.material=c.userData._fvM;c.userData._fvM=null}})}
 function step(ctl,cam,ppl){let best=null;if(ctl){const t=ctl.target;for(const b of B_){const r=b.rect,m=b.near||8;const dx=Math.max(r[0]-t.x,0,t.x-r[2]),dz=Math.max(r[1]-t.z,0,t.z-r[3]);if(dx*dx+dz*dz<m*m&&(!cam||cam.zoom>=(b.minZoom||.9))){best=b;break}}}
  if(best!==act){act=best;sel=null;if(act)ui(act);if(el)el.style.display=act?'flex':'none'}
  for(const b of B_){let k=b===act?sel:null;if(k==null&&b.behind&&ctl){const t=ctl.target,r=b.behind;if(t.x>r[0]&&t.x<r[2]&&t.z>r[1]&&t.z<r[3])k=0}b.k=k;b.apply(k)
   for(const o of ppl){const f=b.floorOf(o);const dim=k!=null&&f>k;if(dim||o._fvG&&o._fvB===b){o._fvB=b;ghost(o,dim)}}}}
 return{register(b){B_.push(b);return b},step,get active(){return act},get sel(){return sel},set sel(v){sel=v;mark()},list:B_,ghost}})();
// 신관 등록: 층 k를 고르면 k보다 위층 묶음은 0.06, k층 윗벽(1.2 m 위)은 0.12, 지붕은 0.04
const GHOST=.04,UPOP=.12;
function applyK(k){for(const Ly of LAYS){let t=1;if(k!=null){if(Ly.kind==='roof')t=.04;else if(Ly.f>k)t=GHOST;else if(Ly.f===k&&Ly.kind==='up')t=UPOP}Ly.target=t}}
const WF=FLOORVIEW.register({id:'welfare',name:'복지관',rect:[X0,Z0,X1,Z1],near:9,floors:['1층','2층','3층'],apply:applyK,behind:[-33.5,22.5,-8,35.3],
 floorOf:o=>{const q=o.root.position;if(!inA(q.x,q.z,.2))return -1;if(q.y<1.9)return 0;return q.y>LV[2]-1.5?2:1}});
let fT=performance.now();function fadeStep(){const now=performance.now(),k=Math.min(1,(now-fT)/1000*7);fT=now;for(const Ly of LAYS){const d=Ly.target-Ly.cur;if(Math.abs(d)<.004){if(Ly.cur===Ly.target)continue;Ly.cur=Ly.target}else Ly.cur+=d*Math.max(k,.04);const c=Ly.cur,solid=c>.985;
  for(const m of Ly.mats){m.opacity=m.userData.op0*c;const tr=!solid||m.userData.op0<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.depthWrite=solid?m.userData.dw0:false}
  for(const me of Ly.meshes){me.visible=c>.01;me.castShadow=solid&&me.userData.sh0}for(const d2 of Ly.dyn)d2.visible=c>.01}}

// ================= 매 프레임(그리기 직전) =================
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{people();doorStep();clampStep();FLOORVIEW.step(S.ctl,S.cam,PPL);fadeStep()}catch(e){if(!sc._wfE){sc._wfE=1;console.warn('welfare',e)}}}}

// ================= 시설 위치(FAC) 바꾸기: 점심 → 신관 1층, 탈의·샤워 → 신관 2층 =================
// 줄: 맨 앞 = 첫 배식 칸 바로 남쪽 식판 선반 앞 → 배식 통로 남쪽으로 → 남쪽 벽 따라 동쪽 → 식탁 사이 통로(x -22.85) 북쪽으로 → 북쪽 입구 쪽이 꼬리(새로 온 사람이 바로 붙음)
const QPTS=[P(-25.5,41.6,L),P(-25.5,42.4),P(-25.5,43.2),P(-25.5,44.0),...[-24.9,-24.1,-23.3].map(x=>P(x,44.65)),...[44.0,43.25,42.5,41.75,41.0,40.25,39.5,38.75,38.0].map(z=>P(-22.85,z))];/* 줄 끝은 식탁 북쪽 끝(z 38) — 북쪽 통로(z 35.6~37.45)는 늘 비워 둠: 다 먹은 사람이 줄을 가로지르지 않고 이 통로로 퇴식구·출입문에 감. 줄이 차면 동쪽 대기 자리(FAC.cafe.stage)에서 기다림(life.js) */
for(let i=1;i<QPTS.length;i++){const a=QPTS[i],b=QPTS[i-1];a.f=Math.atan2(b.x-a.x,b.z-a.z)}
const OLD=FAC.cafe||{};
FAC.cafe={door:P(-19.8,35.6),queue:QPTS,tray:QPTS[0],serve:[40.8,39.8,38.8,37.8].map(z=>P(-25.5,z,L)),/* x -25.5: 길찾기 칸 가운데(배식대에서 0.4 m) */seats:SEATS,tables:TABLES,trayReturn:P(-25.5,36.4,L),
 kitchen:[...[40.8,39.8,38.8,37.8].map(z=>P(-27.25,z,R)),P(-29.6,37.2,L),P(-29.6,38.9,L),P(-29.6,40.6,L),P(-29.6,42.3,L),P(-29.6,43.95,SO),P(-27.6,36.95,N)],
 // 식자재 트럭(kitchen.js)·음식물 수거차(collect.js)는 옛 주방 뒷문(지금 식자재 입고·보관실)으로 그대로 옴
 kitchenDoor:OLD.kitchenDoor||P(-8.5,31.55),kitchenOut:OLD.kitchenOut||P(-7.6,31.55),foodWaste:OLD.foodWaste||P(-7.35,29.8,L),
 passDoor:P(-26.5,42.5),passIn:P(-27.1,42.5),passOut:P(-25.8,42.5),nutri:P(-27.7,44.1,SO),water:P(-17.0,36.4,N),
 welfare:true,stage:P(-17.8,38.8)};// stage: 점심 오면 먼저 서는 곳(life.js) — 링크 문 앞에 몰리지 않게
const LK1=LV[1];
FAC.locker={door:H(-27.8,LK1,40.4,N),doorOut:H(-27.8,LK1,41.1),doorIn:H(-27.8,LK1,39.8),
 spots:[H(-30.0,LK1,36.8,N),H(-28.8,LK1,36.8,N),H(-27.6,LK1,36.8,N),H(-26.4,LK1,36.8,N),H(-29.0,LK1,39.0,N),H(-27.8,LK1,39.0,N),H(-26.6,LK1,39.0,N),H(-29.8,LK1,38.2,L)],
 bench:[H(-26.7,LK1,39.6,N),H(-26.1,LK1,39.6,N)],lockers:LOCKERS.M};
FAC.lockerF={door:H(-19.35,LK1,40.4,N),doorOut:H(-19.35,LK1,41.1),doorIn:H(-19.35,LK1,39.8),
 spots:[H(-21.05,LK1,37.6,R),H(-21.05,LK1,38.6,R),H(-21.05,LK1,39.6,R),H(-18.2,LK1,37.4,L),H(-18.2,LK1,38.5,L)],
 bench:[H(-19.65,LK1,38.0,L),H(-19.65,LK1,38.8,L)],lockers:LOCKERS.F};
/* 신관 화장실을 FAC.toilets에 등록(2층 남·여) — 근로자 화장실 고르기(life.js)·화장지(kitchen.js paperTick)·청소원 청소가 같이 씀. 3층 장애인 화장실(남녀 공용)은 FAC.toiletAcc(청소원만 목록으로) */
{const T2=(sx,label,dx,st,ur,sk)=>({sex:sx,label,door:H(dx,LK1,42.2),doorOut:H(dx,LK1,41.55),doorIn:H(dx,LK1,42.85),stalls:st.map(x=>H(x,LK1,43.25,SO)),stallIn:st.map(x=>H(x,LK1,44.45,N)),urinals:ur,sinks:sk});
 FAC.toiletWM=T2('M','복지 신관 2층',-27.7,[-30.29,-29.38,-28.46],[42.75,43.35].map(z=>H(-30.4,LK1,z,L)),[42.78,43.32].map(z=>H(-27.1,LK1,z,R)));
 FAC.toiletWF=T2('F','복지 신관 2층',-24.9,[-26.0,-25.0,-24.0],[],[42.67,43.22].map(z=>H(-23.9,LK1,z,R)));
 const L3=LV[2];FAC.toiletAcc={sex:'M',id:'acc',label:'복지 신관 3층 장애인',door:H(-20.7,L3,42.2),doorOut:H(-20.7,L3,41.55),doorIn:H(-20.7,L3,42.85),stalls:[H(-20.6,L3,44.0,SO)],stallIn:[H(-20.6,L3,44.4,N)],urinals:[],sinks:[H(-21.5,L3,43.0,L)]};
 if(Array.isArray(FAC.toilets)){if(FAC.toilets.indexOf(FAC.toiletWM)<0)FAC.toilets.push(FAC.toiletWM,FAC.toiletWF)}else FAC.toilets=[FAC.toiletWM,FAC.toiletWF];
 /* (조리원 출근은 그대로 옛 주방 뒷문 = 식자재 보관실에서 검수 후 신관으로 — 신관 주방 서쪽 뒷문 밖은 울타리로 막힌 칸이라 쓰지 않음) */}
FAC.shower={door:H(-25.0,LK1,39.45,R),booths:BOOTH.M.map(v=>v.clone()),boothIn:BOOTH.M};
FAC.showerF={door:H(-20.55,LK1,37.3,N),booths:BOOTH.F.map(v=>v.clone()),boothIn:BOOTH.F};
FAC.locker.F=FAC.lockerF;FAC.shower.F=FAC.showerF;
// 정기 안전보건교육(edu.js) → 신관 3층 교육장(계단으로 올라감). 의자 = 책상 동쪽, 스크린(서벽) 쪽을 봄
{const L2=LV[2],seats=[];for(const x of [-28.3,-26.6,-24.9,-23.2,-21.6])for(const z of [36.6,38.7])for(const dz of [-.38,.38])seats.push(H(x+.55,L2,z+dz,L));
 FAC.meeting={door:H(-27.45,L2,40.4,N),doorOut:H(-27.45,L2,41.05),doorIn:H(-27.45,L2,39.85),seats,speaker:H(-29.9,L2,38.0,R),aud:H(-25.0,L2,37.65),screen:H(-30.78,L2,38.0),welfare:true}}
// 보행자 출입문 → 신관 옆 보행로(청소원 쓸기 길)
FAC.walk=[P(-13.6,45.0),P(-13.6,38.0),P(-13.6,36.2)];
// ================= 공개 =================
window.WELFARE={fixLog:FIXLOG,rect:[X0,Z0,X1,Z1],LV,levelOf,gpath,stairPath,DI,DO,LAYS,DOORS,view:WF,seats:SEATS.length,lockers:{M:LOCKERS.M.length,F:LOCKERS.F.length},
 area:{floor:(X1-X0)*(Z1-Z0),total:(X1-X0)*(Z1-Z0)*3}};
})();
