// 복지 신관 (welfare.js) — 2026-12-10 새로 지음(옛 신관은 archive/welfare_v1_옛신관.js). 도면: docs/masterplan/7_welfare_v2.png
// 자리(x 동, z 남, m): 동쪽 몸통 3층 x -31~-14.6, z 35.4~45.4 · 2층은 서쪽으로 x -64까지(사무동·진입로 위) + 사무동 위 구간은 북쪽 z 28.4까지(x -52~-31)
//   · 서쪽 받침 1층 x -64~-52 · 3층은 동쪽 몸통 + 서쪽 7 m(x -38까지) · 짐 승강기 앞 검수 통로(1층) x -14.6~-10.6, z 35.4~37.6
// 층별: 1층 동쪽 = 남·여 탈의실·사물함·샤워(아침에 계단 안 올라감)·안전모 걸이·링크 로비·정문 / 1층 서쪽 = 서쪽 계단·승강기·비 올 때 출입구·화장실·탈의실 늘림분
//       2층 = 주방(한 방향: 짐 승강기 → 검수·냉장 → 전처리 → 조리 → 배식 준비 → 배식대, 퇴식구 → 세척 → 소독 → 보관) + 식당 150석 + 배식 줄 칸
//       3층 = 교육장·여성 휴게실(수유실)·보건실(침대 2)·상담실·장애인 화장실
// 통로(광수 최우선 '무조건 넓게'): 계단 한 줄 2.4 m ×2(오르는 쪽·내려가는 쪽 오른쪽 통행), 계단참 2.4, 복도·주 통로 2.4, N-S 통로 2.6, 식탁 사이 2.1(앉은 사람 등 뒤 1.2), 가로 통로 1.8
// 공용: window.FLOORVIEW(여러 층 건물 재사용), window.WELFARE(좌표·층·도우미)
(function(){
const S=window.SIM,FAC=window.FAC;if(!S||!FAC||!FAC.kit)return;
const THREE=S.THREE,PI=Math.PI,scene=S.scene,G=S.G,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const K=FAC.kit,M=K.M,F=K.F,WT=K.WT,std=K.std,FY=K.FY;
const L=-PI/2,R=PI/2,N=PI,SO=0;// 바라보는 방향(face): L=-x(서), R=+x(동), N=-z(북), SO=+z(남)
const FH=3.6,LV=[FY,FY+FH,FY+2*FH],RT=FY+3*FH;
const WALLH=FH-.3,CUTH=1.2;const SEP=.64;
const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
const H=(x,y,z,f)=>{const v=new THREE.Vector3(x,y,z);if(f!==undefined)v.f=f;return v};
// 층 바닥 모양(바깥 치수)
const FP=[[[-31,35.4,-14.6,45.4],[-64,35.4,-52,45.4],[-14.6,35.4,-10.6,37.6]],
          [[-64,35.4,-14.6,45.4],[-52,28.4,-31,35.4]],
          [[-36,35.4,-14.6,45.4]]];
const BB=[-64,28.4,-14.6,45.4];// 전체 둘레
// 계단: 바닥 계단참(복도) z zF~zF+2.4 → 첫 단(서쪽 반, 북쪽으로 오름) → 중간 계단참 zL0~zL1(+1.8) → 둘째 단(동쪽 반, 남쪽으로 오름)
const STAIRS=[{id:'E',name:'동쪽 계단',x0:-19.8,x1:-14.8,zL0:38.2,zL1:40.6,zF:43.0,top:2},{id:'W',name:'서쪽 계단',x0:-63.8,x1:-58.8,zL0:35.6,zL1:38.0,zF:40.4,top:1}];
STAIRS.forEach(s=>{s.xm=(s.x0+s.x1)/2});

// ================= 층(묶음) =================
const LAYS=[];const LAY={};
function layer(key,f,kind){const g=new THREE.Group();g.name='wf_'+key;g.position.y=f>=0?LV[f]-FY:0;/* 지붕 묶음은 절대 높이 */const o={key,f,kind,root:g,mats:[],meshes:[],dyn:[],cur:1,target:1};LAY[key]=o;LAYS.push(o);return o}
for(let f=0;f<3;f++){layer('b'+f,f,'base');layer('u'+f,f,'up');layer('n'+f,f,'lab')}
layer('roof',-1,'roof');
const bg=f=>LAY['b'+f].root,ug=f=>LAY['u'+f].root,rg=()=>LAY.roof.root,ng=f=>LAY['n'+f].root;/* ng = 방 이름 표지 묶음(층 보기에서도 남음) */

// ================= 재질 =================
const tex=K.tex;
const PANEL=(()=>{const t=tex(256,256,(g,W,Hh)=>{g.fillStyle='#d6d4cd';g.fillRect(0,0,W,Hh);for(let y=0;y<Hh;y+=64){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y,W,3);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y+3,W,2)}for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.03})`;g.fillRect(Math.random()*W,Math.random()*Hh,2,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/2,1/2);return new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.15})})();
const MAT={panel:PANEL,paint:M.paint,paintW:M.paintW,tile:WT.wallTile,
 steel:std('#3c4a57',.45,.6),steelL:std('#8d99a4',.4,.6),band:std('#2b4e7e',.45,.4),conc:std('#a9a8a2',.92),roofM:std('#6e7a72',.85),cope:std('#9aa3aa',.4,.6),
 alu:M.alu,glass:M.glass,frost:M.frost,lamp:std('#ffffff',.4,0,{emissive:'#fff7e6',emissiveIntensity:.55}),
 yel:std('#f2c230',.6),red:M.red,green:std('#2e9d4f',.7),white:M.white,dark:M.dark,wood:M.wood,woodL:M.woodL,greyL:M.greyL,grey:M.grey,
 locker:std('#7f98ac',.5,.3),lockerD:std('#6b8296',.5,.3),lockerF:std('#b48a99',.5,.3),chair:std('#c98d4a',.6),stool:std('#3e6e9e',.55),table:std('#d8c3a0',.5),
 stainless:std('#c8cdd2',.3,.75),rubber:M.rubber,stallM:M.stallM,stallF:M.stallF,doorL:M.doorL,doorS:std('#8e9aa4',.45,.4),fire:std('#b71c1c',.5,.2),
 shaft:std('#b9b6ae',.9),elev:std('#aeb6bd',.25,.8),epoxy:std('#7f9c8a',.35,.05),rail:std('#c9a227',.5,.3),blue:std('#1e5aa8',.6)};
const B=(w,h,d,m,x,y,z,p,ry)=>K.B(w,h,d,m,x,y,z,p,ry);
const BX=(x0,y0,z0,x1,y1,z1,m,p)=>K.BX(Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1),m,p);
const C=(rt,rb,h,m,x,y,z,p,seg)=>K.C(rt,rb,h,m,x,y,z,p,seg||12);
const RB=(w,h,d,r,m,x,y,z,p,ry)=>K.RB(w,h,d,r,m,x,y,z,p,ry);
const GR=(x,z,ry,p,y)=>K.G(x,z,ry,p,y);
const PL=(w,h,m,x,y,z,p,ry,rx)=>K.plane(w,h,m,x,y,z,p,ry,rx);
// 디테일 부품(wfprops.js, C_patch8) — 주방 기계·사물함·가구
const PR=window.WFPROPS({THREE,K,MAT,M,std,FY,B,C,RB,PL,GR});
// 기계 목록(C_patch9): PR 부품으로 만든 물건 묶음은 모두 MACH에 — 표지판 겹침 검사·내용물 기준점(anc)에 씀(새 부품도 자동)
const MACH=[];{const skip=new Set(['legs4','knob','hbar','vbar','torus','anc','showerBits','lockerFront','rug']);for(const k of Object.keys(PR)){const f0=PR[k];if(typeof f0!=='function'||skip.has(k))continue;PR[k]=function(g){const r=f0.apply(this,arguments);if(g&&g.isObject3D&&!MACH.includes(g)){g.userData.mach=k;MACH.push(g)}return r}}}
// 배식대 반찬통 자리(배식 줄 손님이 서는 4곳 x — 동 → 서: 밥 · 반찬 · 반찬·김치 · 국). 반찬통은 이 x 양옆 ±0.27(두 통씩)
const SV=[-31.85,-32.95,-34.05,-35.15];
let KT1,KT2,TPN,RNG,RCK,SVL,DWG,SNK;// 내용물 기준점을 읽을 기계 묶음
// 방마다 바닥(C_patch8 부장 평가 ④): 식당 밝은 나무·탈의실 연회색 비닐·샤워 물기 타일(반짝)·보건실 연두·교육장 파랑 카펫·상담실 나무
const FLW=(()=>{const mk=(draw,size,r,m)=>{const t=tex(256,256,draw);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/size,1/size);return new THREE.MeshStandardMaterial({map:t,roughness:r,metalness:m||0})};
 const tl=(base,grout,n,v)=>(g,W,Hh)=>{g.fillStyle=grout;g.fillRect(0,0,W,Hh);const s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=(Math.random()-.5)*v;g.fillStyle=base;g.fillRect(i*s+1.5,j*s+1.5,s-3,s-3);g.fillStyle=`rgba(${k>0?255:0},${k>0?255:0},${k>0?255:0},${Math.abs(k)/120})`;g.fillRect(i*s+1.5,j*s+1.5,s-3,s-3)}};
 return{wood:mk((g,W,Hh)=>{for(let j=0;j<8;j++){g.fillStyle=`hsl(34,${40+Math.random()*10}%,${68+Math.random()*8}%)`;g.fillRect(0,j*32,W,32);g.fillStyle='rgba(90,60,30,.3)';g.fillRect(0,j*32,W,1.5);const x=Math.random()*W;g.fillRect(x,j*32,1.5,32);for(let k=0;k<6;k++){g.fillStyle='rgba(120,80,40,.08)';g.fillRect(Math.random()*W,j*32+4+Math.random()*24,40+Math.random()*60,1)}}},1.6,.55),
  lock:mk(tl('#d5d8da','#b7bcbf',2,6),1.0,.7),
  wet:mk(tl('#b9c8d0','#7f9099',8,10),.6,.12,.15),
  mint:mk(tl('#cfe8c8','#a9c9a2',2,6),1.0,.6),
  carpet:mk((g,W,Hh)=>{g.fillStyle='#35507a';g.fillRect(0,0,W,Hh);for(let k=0;k<5000;k++){const v=Math.random();g.fillStyle=v>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.1)';g.fillRect(Math.random()*W,Math.random()*Hh,1.5,1.5)}g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;g.strokeRect(0,0,W,Hh)},.5,.95),
  band:std('#a8d8b4',.75),line:std('#f4f4ee',.75)}})();
// 방 이름 표지(문 위): 글씨판 하나(아틀라스 1024×1024, 칸 256×64)에 모아 그려 한 재질 → 층마다 그리기 1번. 'lab' 묶음(ng)이라 층 보기에서도 남음
const ATL=(()=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const g=cv.getContext('2d');const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const mat=new THREE.MeshStandardMaterial({map:t,roughness:.6});let n=0;const cache=new Map();
 function slot(text,bgc,fg){const k=text+'|'+bgc;if(cache.has(k))return cache.get(k);const i=n++;const x=(i%4)*256,y=(i/4|0)*64;g.fillStyle=bgc;g.fillRect(x,y,256,64);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x,y,256,3);
  let fs=34;g.font=`900 ${fs}px "Noto Sans KR",sans-serif`;while(g.measureText(text).width>236&&fs>14){fs--;g.font=`900 ${fs}px "Noto Sans KR",sans-serif`}g.fillStyle=fg||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x+128,y+33);t.needsUpdate=true;
  const r={u0:x/1024,u1:(x+256)/1024,v0:1-(y+64)/1024,v1:1-y/1024};cache.set(k,r);return r}
 function plane(text,bgc,w,h,fg){const r=slot(text,bgc,fg);const pg=new THREE.PlaneGeometry(w,h);const uv=pg.attributes.uv;uv.setXY(0,r.u0,r.v1);uv.setXY(1,r.u1,r.v1);uv.setXY(2,r.u0,r.v0);uv.setXY(3,r.u1,r.v0);const m=new THREE.Mesh(pg,mat);m.userData.noShadow=true;return m}
 return{slot,plane,mat}})();
// rsign: 방 이름판(양면, 문 위). f층, w 너비(높이 = w/4)
function rsign(f,text,bgc,w,x,y,z,ry){const h=w/4;const g=GR(x,z,ry||0,ng(f),y);B(w+.04,h+.04,.03,MAT.dark,0,0,0,g);const a=ATL.plane(text,bgc,w,h);a.position.z=.017;g.add(a);const b2=ATL.plane(text,bgc,w,h);b2.position.z=-.017;b2.rotation.y=PI;g.add(b2);return g}
// 바닥 글씨(복도 방향 표지): 바닥에 눕힌 글씨판(bg — 층 보기에서도 보임)
function fsign(f,text,bgc,w,x,z,ry){const a=ATL.plane(text,bgc,w,w/4);a.rotation.set(-PI/2,0,ry||0,'YXZ');a.rotation.order='YXZ';a.rotation.y=ry||0;a.rotation.x=-PI/2;a.position.set(x,FY+.0085,z);bg(f).add(a);return a}
function vbox(f,x0,z0,x1,z1,y0,y1,m){if(y1<=y0+1e-4)return;if(y0<CUTH&&y1>CUTH){BX(x0,FY+y0,z0,x1,FY+CUTH,z1,m,bg(f));BX(x0,FY+CUTH,z0,x1,FY+y1,z1,m,ug(f))}else BX(x0,FY+y0,z0,x1,FY+y1,z1,m,y1<=CUTH+1e-4?bg(f):ug(f))}
// 벽 한 줄: ax 'x'(z 고정 fixed, x a→b) 또는 'z'(x 고정). gaps [[a,b,y0,y1,'frost'?]] (y0=0이면 문). m 하나 또는 [안,바깥]+opt.out(바깥 부호)
function wallRun(f,ax,fixed,a,b,t,m,gaps,opt){opt=opt||{};const h=opt.h||WALLH;const segs=[];let s=a;(gaps||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(g=>{if(g[0]>s)segs.push([s,g[0],0,h]);if(g[2]>0)segs.push([g[0],g[1],0,g[2]]);if(g[3]<h)segs.push([g[0],g[1],g[3],h]);s=g[1]});if(b>s)segs.push([s,b,0,h]);
 const box=(u0,u1,y0,y1,t0,t1,mm)=>ax==='x'?vbox(f,u0,fixed+t0,u1,fixed+t1,y0,y1,mm):vbox(f,fixed+t0,u0,fixed+t1,u1,y0,y1,mm);
 segs.forEach(([u0,u1,y0,y1])=>{if(Array.isArray(m)){const to=opt.out||1;const sk=.06;if(to>0){box(u0,u1,y0,y1,-t/2,t/2-sk,m[0]);box(u0,u1,y0,y1,t/2-sk,t/2,m[1])}else{box(u0,u1,y0,y1,-t/2+sk,t/2,m[0]);box(u0,u1,y0,y1,-t/2,-t/2+sk,m[1])}}else box(u0,u1,y0,y1,-t/2,t/2,m)});
 ;(gaps||[]).forEach(g=>{const [u0,u1,y0,y1]=g;const fr=MAT.alu;if(y0>0){
   const gl=(p0,p1,q0,q1,yy0,yy1,mm,grp)=>ax==='x'?BX(p0,FY+yy0,fixed+q0,p1,FY+yy1,fixed+q1,mm,grp):BX(fixed+q0,FY+yy0,p0,fixed+q1,FY+yy1,p1,mm,grp);
   if(g[4]!=='open')gl(u0,u1,-.012,.012,y0,y1,g[4]==='frost'?MAT.frost:MAT.glass,ug(f));
   gl(u0,u1,-t/2-.02,t/2+.02,y0-.04,y0,fr,y0<=CUTH?bg(f):ug(f));gl(u0,u1,-.04,.04,y1,y1+.05,fr,ug(f));gl(u0-.04,u0,-.04,.04,y0,y1,fr,ug(f));gl(u1,u1+.04,-.04,.04,y0,y1,fr,ug(f));
   const n=Math.max(1,Math.round((u1-u0)/1.2));for(let k=1;k<n;k++){const u=u0+(u1-u0)*k/n;gl(u-.025,u+.025,-.035,.035,y0,y1,fr,ug(f))}}
  else if(!opt.noFrame&&!g[4]){const ff=(p0,p1,yy0,yy1)=>ax==='x'?vbox(f,p0,fixed-t/2-.015,p1,fixed+t/2+.015,yy0,yy1,MAT.doorS):vbox(f,fixed-t/2-.015,p0,fixed+t/2+.015,p1,yy0,yy1,MAT.doorS);ff(u0-.05,u0,0,y1);ff(u1,u1+.05,0,y1);ff(u0-.05,u1+.05,y1,y1+.06)}})}
// 장애물(층별): 0층 = 공용 길찾기 격자·crowd 사각형, 1·2층 = 이 파일 격자. soft = 길찾기만 피함(앉는 의자 등)
const OBF=[[],[],[]];const ob=(f,x0,z0,x1,z1,soft)=>{const r=[Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)];if(soft)r.soft=1;OBF[f].push(r);return r};
function wallOb(f,ax,fixed,a,b,t,gaps){let s=a;const doors=(gaps||[]).filter(g=>g[2]===0).sort((p,q)=>p[0]-q[0]);doors.forEach(g=>{if(g[0]>s)ax==='x'?ob(f,s,fixed-t/2,g[0],fixed+t/2):ob(f,fixed-t/2,s,fixed+t/2,g[0]);s=g[1]});if(b>s)ax==='x'?ob(f,s,fixed-t/2,b,fixed+t/2):ob(f,fixed-t/2,s,fixed+t/2,b)}
const WALLL=[];/* 벽 줄 전체(문 위 벽 포함) — 표지 '벽에 붙음' 판정용 */
function wallO(f,ax,fixed,a,b,t,m,gaps,opt){wallRun(f,ax,fixed,a,b,t,m,gaps,opt);wallOb(f,ax,fixed,a,b,t,gaps);WALLL.push(ax==='x'?[Math.min(a,b),fixed-t/2,Math.max(a,b),fixed+t/2,f]:[fixed-t/2,Math.min(a,b),fixed+t/2,Math.max(a,b),f])}
const flr=(f,x0,z0,x1,z1,m)=>BX(x0,FY-.012,z0,x1,FY+.003,z1,m,bg(f));
// 표지는 모두 'lab' 묶음(층 보기로 벽이 잘려도 남음)·양면(어느 쪽 카메라에서도 읽힘) — 기존 건물 방식(어두운 테두리 + 색 판 + 흰 글씨, 화장실은 남/여 그림)과 같게(C_patch8)
const labOf=p=>{for(let f=0;f<3;f++)if(p===ug(f))return ng(f);return null};
function sign(p,mat,w,h,x,y,z,ry,dbl){const lp=labOf(p);if(lp){p=lp;dbl=true}const g=GR(x,z,ry||0,p,y);B(w+.04,h+.04,.03,MAT.dark,0,0,0,g);PL(w,h,mat,0,0,.017,g);if(dbl)PL(w,h,mat,0,0,-.017,g,PI);return g}
const plate=(t,bg_,fg)=>K.plateSign(t,bg_||'#2b4e7e',fg||'#fff',360,100);
const sm=(key,t,bgc,w,fs)=>K.signMat('wf_'+key,w||360,100,(g,W,Hh)=>{g.fillStyle=bgc;g.fillRect(0,0,W,Hh);K.txt(g,t,W/2,Hh/2,fs||46,'#fff',900)});
const EXITM=K.signMat('wfExit',256,96,(g,W,Hh)=>{g.fillStyle='#16a34a';g.fillRect(0,0,W,Hh);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineCap='round';g.lineWidth=7;const x=70;g.beginPath();g.arc(x,22,8,0,7);g.fill();g.beginPath();g.moveTo(x-3,32);g.lineTo(x-8,58);g.lineTo(x+6,72);g.moveTo(x-8,58);g.lineTo(x-22,78);g.moveTo(x-3,38);g.lineTo(x+12,48);g.moveTo(x-3,38);g.lineTo(x-18,44);g.stroke();g.lineWidth=5;g.strokeRect(120,10,60,76);K.txt(g,'비상구',W-38,Hh/2,22,'#fff',900)},false,.6);
function exitSign(p,x,y,z,ry){p=labOf(p)||p;const g=GR(x,z,ry,p,y);B(.95,.4,.07,MAT.white,0,0,0,g);PL(.88,.33,EXITM,0,0,.037,g);PL(.88,.33,EXITM,0,0,-.037,g,PI)}
function extg(p,x,z,ry,kcls){const g=GR(x,z,ry||0,p);B(.44,.08,.36,MAT.grey,0,FY+.04,0,g);C(.11,.11,.5,kcls?MAT.stainless:MAT.red,0,FY+.33,0,g);C(.045,.05,.08,MAT.dark,0,FY+.62,0,g);B(.12,.03,.05,MAT.dark,0,FY+.67,-.03,g);const hs=C(.018,.018,.36,MAT.dark,.1,FY+.42,.06,g,6);hs.rotation.z=.25;
 PL(.3,.36,K.signMat(kcls?'wfExtK':'wfExtS',128,154,(c,W,Hh)=>{c.fillStyle=kcls?'#37474f':'#c62828';c.fillRect(0,0,W,Hh);K.txt(c,kcls?'K급':'소화기',W/2,Hh/2-(kcls?14:0),34,'#fff',900);if(kcls)K.txt(c,'주방용',W/2,Hh/2+26,24,'#ffeb3b',900)}),0,FY+1.35,-.17,g)}
function hydrant(p,x,z,ry){const g=GR(x,z,ry,p);B(.75,1.05,.2,MAT.fire,0,FY+1.0,0,g);PL(.6,.25,K.signMat('wfHyd',256,100,(c,W,Hh)=>{c.fillStyle='#b71c1c';c.fillRect(0,0,W,Hh);K.txt(c,'소화전',W/2,Hh/2,46,'#fff',900)}),0,FY+1.3,.101,g);PL(.6,.42,K.signMat('wfHydD',128,90,(c,W,Hh)=>{c.fillStyle='#d32f2f';c.fillRect(0,0,W,Hh);c.strokeStyle='#7f0000';c.lineWidth=4;c.strokeRect(6,6,W-12,Hh-12);c.fillStyle='#ffcdd2';c.fillRect(W-24,Hh/2-8,10,16)}),0,FY+.85,.101,g);
 C(.035,.035,.05,std('#ffeb3b',.3,0,{emissive:'#ff5252',emissiveIntensity:.8}),.25,FY+1.62,.1,g,10).rotation.x=PI/2}
function hcol(f,x,z,rot,h){const g=GR(x,z,rot?PI/2:0,bg(f));h=h||FH;B(.3,h,.022,MAT.steel,0,FY-.3+h/2,-.139,g);B(.3,h,.022,MAT.steel,0,FY-.3+h/2,.139,g);B(.014,h,.26,MAT.steel,0,FY-.3+h/2,0,g);B(.36,.04,.36,MAT.steel,0,FY+.02,0,g)}
function grabK(f,fn){const ROOT=K.ROOT;const n0=ROOT.children.length;fn();for(const c of ROOT.children.slice(n0)){ROOT.remove(c);bg(f).add(c)}}
function lamps(f,x0,z0,x1,z1,dx,dz){for(let x=x0;x<=x1+1e-6;x+=dx)for(let z=z0;z<=z1+1e-6;z+=dz)B(1.2,.04,.3,MAT.lamp,x,FY+WALLH-.03,z,ug(f))}
// 바닥 초록 화살(대피 방향)
function arrows(f,x0,x1,z,dir){for(let x=x0;dir>0?x<x1:x>x1;x+=dir*2.5){BX(x,FY+.003,z-.06,x+dir*.9,FY+.007,z+.06,MAT.green,bg(f));const tri=new THREE.Mesh(new THREE.CircleGeometry(.16,3),MAT.green);tri.rotation.set(-PI/2,0,dir>0?0:PI);tri.position.set(x+dir*1.0,FY+.006,z);bg(f).add(tri)}}

// ================= 뼈대: 바닥 슬래브·보·기둥 =================
const OUT=[MAT.paint,MAT.panel];
// 1층 바닥(동쪽 몸통·서쪽 받침·검수 통로)
for(const r of FP[0])BX(r[0]-.05,-.15,r[1],r[2]+.05,FY-.012,r[3]+.05,MAT.conc,bg(0));
// 2·3층 슬래브(계단 구멍 뺌) + 밑 보(H형) — 슬래브 윗면 = 층 바닥, 밑면 -0.3, 보 -0.3~-0.9(진입로 위 밑 높이 3.3 m 지킴: 보는 진입로 양옆 기둥 줄에만)
function slabRect(f,x0,z0,x1,z1){const holes=STAIRS.filter(s=>f<=s.top&&f>0).map(s=>[s.x0,s.zL0,s.x1,s.zF]).filter(h=>h[0]<x1&&h[2]>x0&&h[1]<z1&&h[3]>z0);
 if(!holes.length){BX(x0,FY-.3,z0,x1,FY-.012,z1,MAT.conc,bg(f));return}const h=holes[0];
 if(h[1]>z0)BX(x0,FY-.3,z0,x1,FY-.012,h[1],MAT.conc,bg(f));if(h[3]<z1)BX(x0,FY-.3,h[3],x1,FY-.012,z1,MAT.conc,bg(f));
 if(h[0]>x0)BX(x0,FY-.3,h[1],h[0],FY-.012,h[3],MAT.conc,bg(f));if(h[2]<x1)BX(h[2],FY-.3,h[1],x1,FY-.012,h[3],MAT.conc,bg(f))}
for(let f=1;f<3;f++)for(const r of FP[f])slabRect(f,r[0],r[1],r[2],r[3]);
// 2층 밑 보: 기둥 줄(x -52·-46.3·-33.85·-31) 따라 남북, z 28.4·35.4·45.4 따라 동서(사무동 위 긴 보 12.45 m = 트러스 높이 0.6)
{const b=bg(1);const hb=(x0,z0,x1,z1,d)=>{d=d||.5;BX(x0,FY-.3-d,z0,x1,FY-.3,z1,MAT.steel,b)};
 for(const z of [28.5,35.4,45.3])hb(-52,z-.15,-31,z+.15,z===35.4?.55:.45);hb(-64,35.25,-52,35.55,.45);hb(-64,45.15,-52,45.45,.45);
 for(const x of [-52,-46.3,-33.85,-31.15])hb(x-.15,28.4,x+.15,x===-31.15?35.4:45.4,.45)}
// 노출 기둥(2층 받침) — 사무동 안 0개, 진입로 양옆(차단기 z 41·횡단보도 z 41.6~43.4 피함), 사무동 동벽 밖·출입동 서벽 밖
const COL1=[[-52,28.4],[-52,31.9],[-46.3,28.4],[-46.3,31.9],[-46.3,35.4],[-46.3,45.3],[-33.85,31.9],[-33.85,35.4],[-33.85,45.3],[-31.15,28.4],[-31.15,31.9]];
COL1.forEach(([x,z])=>{hcol(0,x,z,false,FH);ob(0,x-.2,z-.2,x+.2,z+.2);B(.5,.12,.5,MAT.conc,x,FY+.06,z,bg(0))});
// 벽 속 기둥(층마다)
const COLW=[[[-31,35.5],[-25,35.5],[-19.8,35.5],[-14.7,35.5],[-30.9,45.3],[-25,45.3],[-19.8,45.3],[-14.7,45.3],[-14.7,40.4],[-63.9,35.5],[-58,35.5],[-52.1,35.5],[-63.9,45.3],[-58,45.3],[-52.1,45.3],[-63.9,40.4],[-52.1,40.4]],
 [[-31,35.5],[-25,35.5],[-19.8,35.5],[-14.7,35.5],[-25,45.3],[-19.8,45.3],[-14.7,45.3],[-14.7,40.4],[-63.9,35.5],[-58,35.5],[-63.9,45.3],[-58,45.3],[-52,45.3],[-46.3,45.3],[-40,45.3],[-33.85,45.3],[-31,45.3],[-51.9,28.5],[-46.3,28.5],[-38.6,28.5],[-31.15,28.5],[-63.9,40.4]],
 [[-35.9,35.5],[-31,35.5],[-25,35.5],[-19.8,35.5],[-14.7,35.5],[-35.9,45.3],[-31,45.3],[-25,45.3],[-19.8,45.3],[-14.7,45.3],[-14.7,40.4],[-35.9,40.4]]];
COLW.forEach((a,f)=>a.forEach(([x,z])=>hcol(f,x,z,Math.abs(z-40.4)<.01)));
// ================= 바깥벽 =================
// 1층 동쪽 몸통: 북(출입동과 붙음, 링크 문) · 서(내화벽, 높은 젖빛 창) · 남(정문·창) · 동(짐 승강기 문·계단 창)
wallO(0,'x',35.5,-31,-14.6,.2,OUT,[[-21.0,-18.6,0,2.4]],{out:-1});
wallO(0,'z',-30.9,35.6,45.2,.2,OUT,[[36.4,40.2,1.7,2.5,'frost'],[42.4,44.6,1.7,2.5,'frost']],{out:-1});
wallO(0,'x',45.3,-31,-14.6,.2,OUT,[[-30.2,-26.6,1.7,2.5,'frost'],[-24.4,-18.4,.9,2.5],[-17.6,-15.2,0,2.5]],{out:1});
wallO(0,'z',-14.7,35.6,45.2,.2,OUT,[[35.9,37.5,0,2.2],[38.8,42.6,1.2,3.0],[43.4,44.9,.9,2.5]],{out:1});
// 1층 서쪽 받침: 북(창) · 서(계단 창) · 남(비 올 때 출입구·화장실 젖빛 창) · 동(옆문 → 횡단보도)
wallO(0,'x',35.5,-64,-52,.2,OUT,[[-57.6,-53.0,1.0,2.5]],{out:-1});
wallO(0,'z',-63.9,35.6,45.2,.2,OUT,[[36.2,39.6,1.2,3.0]],{out:-1});
wallO(0,'x',45.3,-64,-52,.2,OUT,[[-60.6,-58.6,0,2.4],[-57.6,-55.8,1.7,2.4,'frost'],[-54.6,-52.8,1.7,2.4,'frost']],{out:1});
wallO(0,'z',-52.1,35.6,40.4,.2,OUT,[[36.4,39.8,1.0,2.5]],{out:1});wallO(0,'z',-52.1,43.0,45.2,.2,OUT,[],{out:1});/* 옆문은 1.5 m 들여 x -53.5(진입로 가장자리에서 떨어짐) */wallO(0,'x',40.5,-53.5,-52,.2,OUT,[],{out:-1});wallO(0,'x',42.9,-53.5,-52,.2,OUT,[],{out:1});wallO(0,'z',-53.5,40.6,42.8,.2,OUT,[[40.6,42.8,0,2.4]],{out:1});flr(0,-53.5,40.6,-51.9,42.8,F.pave);
// 검수 통로(1층, 지붕 3.0 m): 남(창) · 동(막힘, 밖에 가스 계량기) · 북 = 출입동 남벽(식자재 보관실 문)
{const h={h:2.85};wallO(0,'x',37.5,-14.6,-10.6,.2,OUT,[[-13.6,-11.6,1.1,2.2]],Object.assign({out:1},h));wallO(0,'z',-10.7,35.4,37.6,.2,OUT,[[35.77,37.23,0,2.2]],Object.assign({out:1},h));/* 동쪽 문(1.46) — 전엔 문만 그려지고 벽에 구멍이 없어 조리원·영양사가 문 밖에서 멈춤 */
 flr(0,-14.6,35.4,-10.8,37.4,F.tileG);BX(-14.7,FY+2.85,35.3,-10.5,FY+3.0,37.7,MAT.roofM,rg());BX(-14.7,FY+2.95,37.6,-10.5,FY+3.05,37.75,MAT.cope,rg())}
// 2층 바깥벽(창 많이 — 식당은 남쪽 큰 창)
{const f=1;
 wallO(f,'x',45.3,-64,-14.6,.2,OUT,[[-63.2,-61.4,1.6,2.4,'frost'],[-60.2,-58.8,.9,2.6],...[-56.4,-52.6].map(x=>[x,x+3.0,1.6,2.4,'frost']),...[-49.6,-45.2,-40.8,-36.4].map(x=>[x,x+3.6,.8,2.7]),[-32.4,-29.2,.8,2.7],[-28.4,-25.6,1.6,2.4,'frost'],[-24.4,-15.4,.9,2.6]],{out:1});
 wallO(f,'z',-63.9,35.6,45.2,.2,OUT,[[36.2,39.6,1.2,3.0],[41.0,42.8,.9,2.6]],{out:-1});
 wallO(f,'x',35.5,-64,-51.9,.2,OUT,[[-57.6,-55.0,1.2,2.6]],{out:-1});
 wallO(f,'z',-51.9,28.6,35.4,.2,OUT,[[29.4,34.6,.8,2.7]],{out:-1});
 wallO(f,'x',28.5,-52,-31.0,.2,OUT,[...[-50.8,-46.4,-42.0,-37.6].map(x=>[x,x+3.6,.8,2.7]),[-33.4,-31.8,1.2,2.5]],{out:-1});
 wallO(f,'z',-31.1,28.6,35.4,.2,OUT,[[29.2,30.8,1.2,2.5]],{out:1});
 wallO(f,'x',35.5,-31,-14.6,.2,OUT,[[-24.6,-22.8,1.5,2.4],[-19.4,-17.4,1.5,2.4]],{out:-1});
 wallO(f,'z',-14.7,35.6,45.2,.2,OUT,[[38.8,42.6,1.2,3.0],[43.4,44.9,.9,2.5]],{out:1})}
// 3층 바깥벽
{const f=2;
 wallO(f,'x',45.3,-36,-14.6,.2,OUT,[[-35.4,-31.6,.9,2.6],[-28.6,-25.6,1.6,2.4,'frost'],[-24.4,-15.4,.9,2.6]],{out:1});
 wallO(f,'z',-35.9,35.6,45.2,.2,OUT,[[37.0,40.0,1.2,2.6],[43.4,44.9,.9,2.5]],{out:-1});
 wallO(f,'x',35.5,-36,-14.6,.2,OUT,[[-35.4,-32.0,.9,2.6],[-30.0,-28.0,1.5,2.4,'frost'],[-24.6,-22.8,1.5,2.4],[-19.4,-17.6,1.5,2.4,'frost'],[-16.8,-15.2,1.5,2.4,'frost']],{out:-1});
 wallO(f,'z',-14.7,35.6,45.2,.2,OUT,[[38.8,42.6,1.2,3.0],[43.4,44.9,.9,2.5]],{out:1})}
// 바깥 철골 띠(층 바닥 높이마다)·지붕
{const band=(f,x0,z0,x1,z1)=>{const p=f<3?bg(f):rg(),yb=f<3?LV[f]:RT;const y0=yb-.42,y1=yb;
  BX(x0-.05,y0,z1-.02,x1+.05,y1,z1+.05,MAT.band,p);BX(x0-.05,y0,z0-.05,x1+.05,y1,z0+.02,MAT.band,p);BX(x0-.05,y0,z0,x0+.02,y1,z1,MAT.band,p);BX(x1-.02,y0,z0,x1+.05,y1,z1,MAT.band,p)};
 // 띠는 층 묶음 원점(층 높이) 기준이 아니라 FY 기준 높이로 넣어야 함 → 묶음 높이를 빼서 넣음
 const bandF=(f,x0,z0,x1,z1)=>{const g=new THREE.Group();g.position.y=-(f<3?LV[f]-FY:0);(f<3?bg(f):rg()).add(g);const yb=(f<3?LV[f]:RT);const y0=yb-.42;
  BX(x0-.05,y0,z1-.02,x1+.05,yb,z1+.05,MAT.band,g);BX(x0-.05,y0,z0-.05,x1+.05,yb,z0+.02,MAT.band,g);BX(x0-.05,y0,z0,x0+.02,yb,z1,MAT.band,g);BX(x1-.02,y0,z0,x1+.05,yb,z1,MAT.band,g)};
 bandF(1,-64,35.4,-14.6,45.4);bandF(1,-52,28.4,-31,35.4);bandF(2,-36,35.4,-14.6,45.4);
 // 2층 지붕(3층 없는 곳): 서쪽 x -64~-38, 북쪽 넓힌 곳 — 지붕 묶음(높이 = 3층 바닥)
 const r=rg();const roof=(x0,z0,x1,z1)=>{BX(x0,LV[2]-.3,z0,x1,LV[2],z1,MAT.roofM,r)};roof(-64,35.4,-36,45.4);roof(-52,28.4,-31,35.4);
 const par=(x0,z0,x1,z1,y)=>{BX(x0,y,z0,x1,y+.9,z1,MAT.panel,r);BX(x0-.03,y+.9,z0-.03,x1+.03,y+.96,z1+.03,MAT.cope,r)};
 const y2=LV[2];par(-64,35.4,-36,35.6,y2);par(-64,45.2,-36,45.4,y2);par(-64,35.6,-63.8,45.2,y2);par(-52,28.4,-31,28.6,y2);par(-52,28.6,-51.8,35.4,y2);par(-31.2,28.6,-31,35.4,y2);
 // 3층 지붕
 BX(-36,RT-.3,35.4,-14.6,RT,45.4,MAT.roofM,r);par(-36,35.4,-14.6,35.6,RT);par(-36,45.2,-14.6,45.4,RT);par(-36,35.6,-35.8,45.2,RT);par(-14.8,35.6,-14.6,45.2,RT);
 // 주방 배기 덕트(3층 샤프트 → 지붕 배기팬 2대) · 실외기 · 옥상 출입 해치 · 승강기 기계실 위 덮개
 BX(-30.8,RT,35.6,-30.0,RT+1.2,36.4,MAT.stainless,r);for(const x of [-29.0,-27.6]){C(.38,.42,.55,MAT.stainless,x,RT+.3,36.6,r,16);C(.44,.44,.06,MAT.dark,x,RT+.6,36.6,r,16)}BX(-30.0,RT+.95,36.45,-27.4,RT+1.05,36.75,MAT.stainless,r);
 ;[-26.0,-24.0,-22.0,-50,-47,-44].forEach((x,i)=>{const y=i<3?RT:LV[2];B(1.6,1.0,.7,std('#e8ebee',.5,.2),x,y+.5,44.4,r);C(.34,.34,.03,MAT.dark,x,y+.5,44.76,r,18).rotation.x=PI/2;B(1.7,.08,.8,MAT.steel,x,y+.04,44.4,r)});
 B(1.0,.5,1.0,MAT.steelL,-21.0,RT+.25,37.0,r);B(2.4,.4,2.9,MAT.shaft,-15.6,RT+.2,36.75,r);B(2.8,.4,2.6,MAT.shaft,-23.7,RT+.2,41.7,r);B(2.8,.4,2.6,MAT.shaft,-62.5,LV[2]+.2,44.2,r);
 // 간판
 sign(ug(1),K.signMat('wfName',512,128,(g,W,Hh)=>{g.fillStyle='#1d6d3b';g.fillRect(0,0,W,Hh);K.txt(g,'복지관 · 구내식당',W/2,Hh/2+2,62,'#fff',900)}),3.6,.9,-44.0,FY+2.95,45.47,0);
 sign(ug(0),K.signMat('wfMain',360,100,(g,W,Hh)=>{g.fillStyle='#1d6d3b';g.fillRect(0,0,W,Hh);K.txt(g,'복지관 정문',W/2,Hh/2,52,'#fff',900)}),1.6,.44,-16.4,FY+2.95,45.47,0);
 sign(ug(0),sm('rainS','비 올 때 출입구','#2b4e7e'),1.6,.44,-59.6,FY+2.95,45.47,0);
 // 정문 차양·발판 / 서쪽 출입 차양
 BX(-18.0,FY+2.62,45.4,-14.8,FY+2.75,46.2,MAT.steelL,bg(0));[-17.9,-14.9].forEach(x=>BX(x-.03,FY+2.5,45.4,x+.03,FY+2.62,46.1,MAT.steel,bg(0)));BX(-17.6,FY-.01,45.4,-15.2,FY+.012,46.0,std('#3b3f44',.95),bg(0));
 BX(-61.0,FY+2.62,45.4,-58.2,FY+2.75,46.2,MAT.steelL,bg(0));BX(-60.6,FY-.01,45.4,-58.6,FY+.012,46.0,std('#3b3f44',.95),bg(0))}

// ================= 공용 부품 =================
// 칸막이(화장실·탈의실 눈가림): 판 + 위 알루미늄 띠 + 크롬 발 2 + 옷걸이 고리 — C_patch8
function stallP(x0,y0,z0,x1,y1,z1,m,p){BX(x0,y0+.12,z0,x1,y1,z1,m,p);const ax=Math.abs(x1-x0)>Math.abs(z1-z0);const e=.012;BX(x0-e,y1,z0-e,x1+e,y1+.03,z1+e,MAT.alu,p);
 const L=ax?x1-x0:z1-z0;for(const t of [.12,L-.12]){const cx=ax?x0+t:(x0+x1)/2,cz=ax?(z0+z1)/2:z0+t;C(.02,.02,.12,M.chrome,cx,y0+.06,cz,p,6)}
 if(L>.5){const cx=(x0+x1)/2,cz=(z0+z1)/2;B(ax?.04:.06,.04,ax?.06:.04,M.chrome,cx,y1-.25,cz,p)}}

const LOCKERS={M:[],F:[]};
function lkTex(tiers,col){return tex(256,256,(g,W,Hh)=>{const w=W/4,h=Hh/tiers;for(let i=0;i<4;i++)for(let j=0;j<tiers;j++){const x=i*w,y=j*h;g.fillStyle=col[0];g.fillRect(x,y,w,h);g.fillStyle=col[1];g.fillRect(x+3,y+3,w-6,h-6);
 g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+3,y+3,w-6,2);g.fillRect(x+3,y+3,2,h-6);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y,2,h);g.fillRect(x,y,w,2);/* 문 틈 */
 for(let k=0;k<4;k++){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x+14,y+8+k*5,w-28,2.5)}/* 환기 구멍 */g.fillStyle='#fbfbf7';g.fillRect(x+10,y+30,w-26,12);g.strokeStyle='#555';g.lineWidth=1;g.strokeRect(x+10,y+30,w-26,12);g.fillStyle='#8a8a8a';g.fillRect(x+13,y+34,w-34,2);g.fillRect(x+13,y+38,(w-34)*.6,2);/* 이름표 */
 g.fillStyle='#222';g.fillRect(x+w-14,y+h*.5,5,14);g.beginPath();g.arc(x+w-11.5,y+h*.5+20,2.2,0,7);g.fill()/* 손잡이 홈·열쇠 구멍 */}})}
const LKT={M:lkTex(3,['#8ea6b8','#a3b8c8','#62788a']),F:lkTex(3,['#c9a5b2','#d8b9c4','#9c7584']),T:lkTex(1,['#8ea6b8','#a3b8c8','#62788a'])};
const LKMC={};function lkMat(n,k){const key=k+n;if(LKMC[key])return LKMC[key];const t=LKT[k].clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n/4,1);t.needsUpdate=true;return LKMC[key]=new THREE.MeshStandardMaterial({map:t,roughness:.5,metalness:.25})}
// 사물함 줄: (x,z) 가운데, ry 앞면 방향(0 = +z), n칸(0.36 m), tiers 단, d 깊이
function lockerRow(f,x,z,ry,n,sex,tiers,d,tall){d=d||.48;tiers=tiers||3;const g=GR(x,z,ry,bg(f));const Lw=n*.36;const body=sex==='F'?MAT.lockerF:MAT.locker;
 B(Lw,1.85,d,body,0,FY+.925,0,g);B(Lw,.05,d+.02,MAT.lockerD,0,FY+1.875,0,g);B(Lw,.08,d-.02,MAT.dark,0,FY+.04,0,g);PL(Lw,1.8,lkMat(n,tall?'T':sex),0,FY+.95,d/2+.001,g);PR.lockerFront(g,n,tall?1:tiers,d,body);
 const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<n*tiers;i++){const lx=-Lw/2+(i/tiers|0)*.36+.18;LOCKERS[sex].push(H(x+c*lx+s*(d/2+.35),LV[f],z-s*lx+c*(d/2+.35)))}
 const hw=Lw/2,hd=d/2;const xs=[x+c*hw+s*hd,x-c*hw-s*hd,x+c*hw-s*hd,x-c*hw+s*hd],zs=[z-s*hw+c*hd,z+s*hw-c*hd,z-s*hw-c*hd,z+s*hw+c*hd];ob(f,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));return n*tiers}
function benchW(f,x,z,ry,Lb){const g=GR(x,z,ry,bg(f));for(let k=0;k<3;k++)B(Lb,.03,.1,MAT.woodL,0,FY+.42,-.12+k*.12,g);[-Lb/2+.15,Lb/2-.15].forEach(xx=>{B(.05,.4,.05,MAT.stainless,xx,FY+.2,-.12,g);B(.05,.4,.05,MAT.stainless,xx,FY+.2,.12,g)});const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry));ob(f,x-(c*Lb/2+s*.18),z-(s*Lb/2+c*.18),x+(c*Lb/2+s*.18),z+(s*Lb/2+c*.18),1)}
const SHF=MAT.frost.clone();SHF.opacity=.93;
// 샤워 칸: ax 'x'면 칸이 x로 늘어섬(뒷벽 z back, 앞 dir 쪽 D)
function showers(f,ax,a,b2,back,dir,n,boothIn){const bgp=bg(f);const w=(b2-a)/n,D=1.05;const front=back+dir*D;
 for(let i=0;i<=n;i++){const u=a+i*w;ax==='x'?BX(u-.03,FY,Math.min(back,front),u+.03,FY+2.05,Math.max(back,front),MAT.tile,bgp):BX(Math.min(back,front),FY,u-.03,Math.max(back,front),FY+2.05,u+.03,MAT.tile,bgp)}
 for(let i=0;i<n;i++){const u0=a+i*w+.03,u1=a+(i+1)*w-.03,um=(u0+u1)/2;const bx=back+dir*.55;
  if(ax==='x'){BX(u0,FY,Math.min(back,front)+.03,u1,FY+.03,Math.max(back,front)-.03,FLW.wet,bgp);PR.showerBits(GR(um,back+dir*.55,dir>0?0:PI,bgp));C(.015,.015,1.9,MAT.stainless,um+.2,FY+1.05,back+dir*.06,bgp,6);C(.09,.07,.04,MAT.stainless,um+.2,FY+2.0,back+dir*.2,bgp,12);BX(u0+.05,FY+.12,front-.012,u1-.05,FY+1.95,front+.012,SHF,bgp);boothIn.push(H(um,LV[f],bx))}
  else{BX(Math.min(back,front)+.03,FY,u0,Math.max(back,front)-.03,FY+.03,u1,FLW.wet,bgp);PR.showerBits(GR(back+dir*.55,um,dir>0?R:L,bgp));C(.015,.015,1.9,MAT.stainless,back+dir*.06,FY+1.05,um+.2,bgp,6);C(.09,.07,.04,MAT.stainless,back+dir*.2,FY+2.0,um+.2,bgp,12);BX(front-.012,FY+.12,u0+.05,front+.012,FY+1.95,u1-.05,SHF,bgp);boothIn.push(H(bx,LV[f],um))}}
 ax==='x'?ob(f,a,Math.min(back,front),b2,Math.max(back,front)):ob(f,Math.min(back,front),a,Math.max(back,front),b2)}
// 승강기 샤프트(콘크리트 벽 0.2) + 층마다 문(스테인리스 양쪽 열림, 문 위 층 표시·호출 버튼). side: 'N'|'S'|'E'|'W' 문 쪽, floors: 문 있는 층
const ELEV=[];
function elevator(id,name,x0,z0,x1,z1,floors,doorSide,cw){const top=floors[floors.length-1];cw=cw||1.3;
 for(let f=0;f<=top;f++){const g=[];const has=floors.includes(f)?(doorSide[f]||doorSide.d):null;
  const mid=(a,b)=>(a+b)/2;const gx=[mid(x0,x1)-cw/2,mid(x0,x1)+cw/2],gz=[mid(z0,z1)-cw/2,mid(z0,z1)+cw/2];
  wallO(f,'x',z0+.1,x0,x1,.2,MAT.shaft,has==='N'?[[gx[0],gx[1],0,2.2,'e']]:[],{noFrame:1});wallO(f,'x',z1-.1,x0,x1,.2,MAT.shaft,has==='S'?[[gx[0],gx[1],0,2.2,'e']]:[],{noFrame:1});
  wallO(f,'z',x0+.1,z0+.2,z1-.2,.2,MAT.shaft,has==='W'?[[gz[0],gz[1],0,2.2,'e']]:[],{noFrame:1});wallO(f,'z',x1-.1,z0+.2,z1-.2,.2,MAT.shaft,has==='E'?[[gz[0],gz[1],0,2.2,'e']]:[],{noFrame:1});
  ob(f,x0,z0,x1,z1);
  if(has){const b=bg(f),u=ug(f);const ax=(has==='N'||has==='S')?'x':'z';const out=has==='N'?-1:has==='S'?1:has==='W'?-1:1;const fx=has==='W'?x0-.012:has==='E'?x1+.012:0,fz=has==='N'?z0-.012:has==='S'?z1+.012:0;
   const cen=ax==='x'?mid(x0,x1):mid(z0,z1);
   for(const sd of [-1,1]){if(ax==='x')BX(cen+sd*.005,FY,fz-.03,cen+sd*cw/2,FY+2.1,fz+.03,MAT.elev,b);else BX(fx-.03,FY,cen+sd*.005,fx+.03,FY+2.1,cen+sd*cw/2,MAT.elev,b)}
   if(ax==='x'){BX(cen-cw/2-.08,FY,fz-.04,cen-cw/2,FY+2.2,fz+.04,MAT.stainless,b);BX(cen+cw/2,FY,fz-.04,cen+cw/2+.08,FY+2.2,fz+.04,MAT.stainless,b);BX(cen-cw/2-.08,FY+2.2,fz-.04,cen+cw/2+.08,FY+2.3,fz+.04,MAT.stainless,u)}
   else{BX(fx-.04,FY,cen-cw/2-.08,fx+.04,FY+2.2,cen-cw/2,MAT.stainless,b);BX(fx-.04,FY,cen+cw/2,fx+.04,FY+2.2,cen+cw/2+.08,MAT.stainless,b);BX(fx-.04,FY+2.2,cen-cw/2-.08,fx+.04,FY+2.3,cen+cw/2+.08,MAT.stainless,u)}
   const ry=has==='N'?PI:has==='S'?0:has==='W'?L:R;const px=ax==='x'?cen+cw/2+.3:fx+out*.03,pz=ax==='x'?fz+out*.03:cen+cw/2+.3;
   const pg=GR(px,pz,ry,b);B(.12,.26,.02,MAT.stainless,0,FY+1.15,0,pg);C(.025,.025,.015,std('#ffffff',.3,0,{emissive:'#ffcc66',emissiveIntensity:.6}),0,FY+1.2,.012,pg,10).rotation.x=PI/2;C(.025,.025,.015,MAT.dark,0,FY+1.1,.012,pg,10).rotation.x=PI/2;
   const ig=GR(ax==='x'?cen:fx+out*.03,ax==='x'?fz+out*.03:cen,ry,u);PL(.36,.16,K.signMat('wfEl'+id+f,128,56,(c,W,Hh)=>{c.fillStyle='#111';c.fillRect(0,0,W,Hh);K.txt(c,(f+1)+'F',W/2,Hh/2,40,'#ff7043',900)}),0,FY+2.45,.002,ig);
   sign(u,sm('el'+id,name,'#37474f',420,40),1.1,.26,ax==='x'?cen:fx+out*.035,FY+2.75,ax==='x'?fz+out*.035:cen,ry)}}
 // 승강기 칸(맨 아래층에 서 있음) — 안은 보이지 않게 어둡게
 BX(x0+.25,FY+.02,z0+.25,x1-.25,FY+.1,z1-.25,MAT.elev,bg(floors[0]));
 ELEV.push({id,name,x0,z0,x1,z1,floors})}
// 계단 한 층(f → f+1): 첫 단(서쪽 반) 북쪽으로, 중간 계단참, 둘째 단(동쪽 반) 남쪽으로. 한 단 높이 0.2 × 9
function stairFlight(s,f){const b=bg(f),T=9,rise=.2,run=(s.zF-s.zL1)/T;const tr=std('#8d969e',.55,.3),nose=MAT.yel;const {x0,x1,xm,zL0,zL1,zF}=s;
 for(let i=0;i<T;i++){const z1=zF-i*run,z0=z1-run,y=(i+1)*rise;BX(x0+.04,FY+y-.05,z0,xm-.06,FY+y,z1,tr,b);BX(x0+.04,FY+y-rise,z1-.02,xm-.06,FY+y-.05,z1,tr,b);BX(x0+.04,FY+y-.006,z1-.05,xm-.06,FY+y+.002,z1-.01,nose,b);
  const w0=zL1+i*run,w1=w0+run,y2=1.8+(i+1)*rise;if(i<T-1){BX(xm+.06,FY+y2-.05,w0,x1-.04,FY+y2,w1,tr,b);BX(xm+.06,FY+y2-rise,w0,x1-.04,FY+y2-.05,w0+.02,tr,b);BX(xm+.06,FY+y2-.006,w0+.01,x1-.04,FY+y2+.002,w0+.05,nose,b)}}
 BX(x0,FY+1.6,zL0,x1,FY+1.8,zL1,MAT.conc,b);BX(x0,FY+1.795,zL0,x1,FY+1.802,zL1,F.corr,b);
 const strg=(x,za,ya,zb,yb)=>{const Lz=Math.hypot(zb-za,yb-ya);const m=new THREE.Mesh(new THREE.BoxGeometry(.06,.28,Lz),MAT.steel);m.position.set(x,FY+(ya+yb)/2-.12,(za+zb)/2);m.rotation.x=Math.atan2(yb-ya,za-zb);b.add(m)};
 strg(x0+.02,zF,0,zL1,1.8);strg(xm-.03,zF,0,zL1,1.8);strg(xm+.03,zL1,1.8,zF,3.6);strg(x1-.02,zL1,1.8,zF,3.6);
 const rail=(x,za,ya,zb,yb,posts)=>{const a0=new THREE.Vector3(x,FY+ya+.9,za),c0=new THREE.Vector3(x,FY+yb+.9,zb);const d=c0.clone().sub(a0);const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,d.length(),8),MAT.steelL);m.position.copy(a0).add(c0).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());b.add(m);
  if(posts)for(let k=0;k<=posts;k++){const t=k/posts;const z=za+(zb-za)*t,y=ya+(yb-ya)*t;BX(x-.012,FY+y,z-.012,x+.012,FY+y+.9,z+.012,MAT.steelL,b)}};
 // 가운데 난간(두 단 사이) + 각 단 가운데 손잡이(오르는 줄·내려가는 줄 나눔) + 벽 손잡이
 rail(xm,zF,.2,zL1,1.8,8);rail(xm,zL1,1.8,zF,3.6,8);rail((x0+xm)/2,zF-.3,.2,zL1+.2,1.75,2);rail((xm+x1)/2,zL1+.2,1.85,zF-.3,3.4,2);rail(x0+.08,zF,.2,zL1,1.8,0);rail(x1-.08,zL1,1.8,zF,3.6,0);
 BX(x0+.06,FY+2.68,zL0+.08,x1-.06,FY+2.72,zL0+.12,MAT.steelL,b);
 // 바닥 화살(오른쪽 통행): 오르는 줄은 각 단 동쪽, 내려가는 줄은 서쪽
 sign(ug(f),K.signMat('wfFl'+s.id+(f+2),200,120,(g,W,Hh)=>{g.fillStyle='#2b4e7e';g.fillRect(0,0,W,Hh);K.txt(g,(f+2)+'F ↑',W/2,Hh/2,70,'#fff',900)}),.5,.3,xm+1.2,FY+2.0,zL0+.02,0)}
// 계단실 벽(층마다): 서·북 벽, 남쪽은 복도로 열림(위에 방화셔터 상자 — 평소 올라가 있음)
function stairWalls(s,f){const {x0,x1,zL0,zF}=s;if(s.id==='E'){wallO(f,'z',x0-.06,zL0-.05,zF,.12,MAT.paint,[]);wallO(f,'x',zL0-.06,x0-.06,x1+.1,.12,MAT.paint,[])}
 else wallO(f,'z',x1+.06,zL0-.2,zF,.12,MAT.paint,[]);
 BX(x0,FY+WALLH-.45,zF-.15,x1,FY+WALLH-.05,zF+.15,std('#9e3b2f',.5,.3),ug(f));BX(x0-.08,FY,zF-.1,x0,FY+WALLH-.45,zF+.1,MAT.steel,bg(f));BX(x1,FY,zF-.1,x1+.08,FY+WALLH-.45,zF+.1,MAT.steel,bg(f));
 sign(ug(f),plate('방화셔터 — 평소 열림 · 밑에 물건 금지','#b71c1c'),1.6,.24,(x0+x1)/2,FY+WALLH-.6,zF+.16,0);
 // 계단 구멍(이 층 바닥에서 사람 못 들어감 — 계단은 걷기 코드가 따로)
 ob(f,x0,zL0,x1,zF-.35)}
for(const s of STAIRS){for(let f=0;f<s.top;f++)stairFlight(s,f);for(let f=0;f<=s.top;f++)stairWalls(s,f)}
// 3층(꼭대기) 계단 구멍 둘레 난간: 첫 단 위(빈 곳) 남쪽 끝 + 북쪽 계단참 위
{const s=STAIRS[0],b=bg(2);BX(s.x0,FY+.98,s.zF-.03,s.xm+.05,FY+1.02,s.zF+.03,MAT.steelL,b);for(let x=s.x0+.05;x<=s.xm;x+=.3)BX(x-.012,FY,s.zF-.012,x+.012,FY+1.0,s.zF+.012,MAT.steelL,b)}
{const s=STAIRS[1],b=bg(1);BX(s.x0,FY+.98,s.zF-.03,s.xm+.05,FY+1.02,s.zF+.03,MAT.steelL,b);for(let x=s.x0+.05;x<=s.xm;x+=.3)BX(x-.012,FY,s.zF-.012,x+.012,FY+1.0,s.zF+.012,MAT.steelL,b)}
// 승강기 3대: 동쪽 들것·휠체어(1~3층, 문 남쪽 → 복도) · 서쪽(1~2층, 문 북쪽 → 계단 앞 홀) · 짐(1~2층, 1층 문 동쪽 → 검수 통로 / 2층 문 서쪽 → 주방)
elevator('E','들것·휠체어 승강기',-25,39.9,-22.4,43.0,[0,1,2],{d:'S'},1.3);
elevator('W','승강기',-63.8,43.0,-61.2,45.2,[0,1],{d:'N'},1.1);
elevator('F','짐 승강기',-17.2,35.6,-14.8,38.1,[0,1],{0:'E',1:'W'},1.2);

// ================= 1층 동쪽: 탈의실·링크 로비·안전모 걸이·정문 복도 =================
const BOOTH={M:[],F:[]};const HOOKS=[];
{const f=0,b=bg(0),u=ug(0);
 flr(0,-30.8,35.6,-22.46,39.84,FLW.lock);flr(0,-30.8,39.84,-25.0,41.69,FLW.wet);flr(0,-30.8,41.81,-25.0,45.2,FLW.lock);/* C_patch8: 탈의실 연회색 비닐·샤워 앞 물기 타일 */
 flr(0,-22.4,35.6,-17.2,38.1,F.corr);flr(0,-22.4,38.1,-19.86,43.0,F.corr);flr(0,-25.0,43.0,-14.8,45.2,F.corr);
 // 벽: 남자 탈의실 동벽(문 1.8 양문) · 남/여 사이 벽 · 여자 문은 엘리베이터 남쪽 복도 끝(2.2)
 wallO(f,'z',-22.4,35.6,39.9,.12,MAT.paint,[[38.0,39.8,0,2.2]]);
 wallO(f,'x',41.75,-30.8,-25.0,.12,MAT.tile,[]);
 wallO(f,'z',-25.0,43.0,45.2,.12,MAT.paint,[[43.1,45.1,0,2.2]]);
 // 눈가림 칸막이(문 안쪽): 남자 x -24.0, z 38.3~39.9 / 여자 x -27.4, z 44.0~45.2
 stallP(-24.05,FY,38.3,-23.95,FY+2.0,39.84,MAT.stallM,b);ob(0,-24.1,38.3,-23.9,39.84);
 stallP(-27.45,FY,44.0,-27.35,FY+2.0,45.2,MAT.stallF,b);ob(0,-27.5,44.0,-27.3,45.2);
 // 남자: 북쪽 벽 줄 22칸 + 가운데 섬(등 맞댄 두 줄, z 37.85~38.65) 15칸씩 — 3단, 줄 사이 1.75~2.0 m
 let nM=0;nM+=lockerRow(0,-26.64,35.84,0,22,'M',3);nM+=lockerRow(0,-27.3,38.05,PI,15,'M',3,.4);nM+=lockerRow(0,-27.3,38.45,0,15,'M',3,.4);
 // 남자 샤워 6칸(남쪽 칸막이 벽 등짐, 앞이 북쪽) · 긴 의자(서쪽 벽)
 showers(0,'x',-30.8,-25.1,41.69,-1,6,BOOTH.M);benchW(0,-30.45,39.6,PI/2,1.4);
 // 여자: 북쪽 줄 15칸 3단 + 서쪽 세로 사물함 4칸×3 = 57 · 샤워 3칸(서남 구석) · 긴 의자
 let nF=0;nF+=lockerRow(0,-28.0,42.05,0,15,'F',3);nF+=lockerRow(0,-30.56,43.12,R,4,'F',3,.48,true);
 showers(0,'x',-30.8,-27.8,45.2,-1,3,BOOTH.F);benchW(0,-29.0,43.35,0,1.6);
 rsign(0,'남자 탈의실 · 샤워','#1e5aa8',1.4,-22.33,FY+2.45,38.9,R);rsign(0,'여자 탈의실 · 샤워','#ad1457',1.4,-25.07,FY+2.45,44.1,R);
 // 링크 로비: 출입동 로비 문(2.4) — 안전모 걸이 3곳(서벽·북벽 양옆·짐 승강기 벽) 3단 · 심장 충격기 · 출입 기록 안내
 const hook=(x,z,ry,y)=>{const g=GR(x,z,ry,b);C(.012,.012,.16,M.chrome,0,FY+y-.06,.08,g,6).rotation.x=PI/2;B(.05,.03,.02,M.chrome,0,FY+y-.06,.0,g);const v=H(x+Math.sin(ry)*.16,.15+y,z+Math.cos(ry)*.16,ry+PI);v.no=HOOKS.length+1;v.stand=P(x+Math.sin(ry)*.62,z+Math.cos(ry)*.62,ry+PI);HOOKS.push(v)};
 const rackW=(x0,z0,x1,z1,ry)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.27);const cx=(x0+x1)/2,cz=(z0+z1)/2;const g=GR(cx,cz,ry,b);B(L,1.25,.03,MAT.woodL,0,FY+1.32,0,g);B(L,.04,.05,MAT.steelL,0,FY+.73,.02,g);
  for(const y of [.95,1.35,1.75])for(let i=0;i<n;i++){const t=(i+.5)/n;hook(x0+(x1-x0)*t,z0+(z1-z0)*t,ry,y)}};
 rackW(-22.32,35.75,-22.32,37.95,R);rackW(-22.2,35.62,-21.15,35.62,SO);rackW(-18.45,35.62,-17.35,35.62,SO);rackW(-17.28,35.75,-17.28,37.95,L);
 sign(u,plate('안전모 걸이 — 이름표 자리','#f57f17'),1.6,.3,-22.33,FY+2.3,36.85,R);sign(u,plate('안전모 걸이','#f57f17'),1.4,.3,-17.27,FY+2.3,36.85,L);
 {const g=GR(-19.0,38.02,PI,b);B(.42,.55,.16,std('#e8f5e9',.5),0,FY+1.35,0,g);PL(.36,.18,K.signMat('wfAED',256,128,(c,W,Hh)=>{c.fillStyle='#2e7d32';c.fillRect(0,0,W,Hh);K.txt(c,'AED 심장충격기',W/2,Hh/2,30,'#fff',900)}),0,FY+1.5,.081,g);B(.2,.24,.08,std('#ffeb3b',.5),0,FY+1.22,.06,g)}
 sign(u,plate('계단 · 2층 식당 · 3층 교육장','#2b4e7e'),2.0,.3,-17.3,FY+2.75,43.05,0);sign(u,plate('출입동 · 1공장 →','#2b4e7e'),1.4,.3,-19.8,FY+2.75,35.62,0);
 // 정문 복도: 비상구 표지·소화기·소화전·바닥 화살
 exitSign(u,-16.4,FY+2.65,45.18,PI);exitSign(u,-19.8,FY+2.65,35.62,0);extg(b,-24.6,44.95,PI);extg(b,-22.0,38.4,R);hydrant(b,-21.0,45.1,PI);ob(0,-21.4,44.98,-20.6,45.2);
 arrows(0,-24.0,-17.0,44.3,1);
 // 정문 매트·우산 꽂이
 BX(-17.6,FY,44.0,-15.2,FY+.015,45.15,std('#3b3f44',.95),b);{const g=GR(-14.95,44.6,L,b);B(.5,.6,.25,MAT.steelL,0,FY+.3,0,g);for(let i=0;i<5;i++)C(.025,.025,.8,[MAT.blue,MAT.red,MAT.dark][i%3],-.18+i*.09,FY+.5,.03,g,6)}ob(0,-15.1,44.3,-14.8,44.9);
 lamps(0,-29.5,36.6,-23.5,40.6,3,2);lamps(0,-29.5,43.3,-26.5,43.3,3,2);lamps(0,-21.1,36.6,-17.6,36.6,3.5,2);lamps(0,-24,44.2,-15.5,44.2,3,2);
}
// ================= 1층 서쪽 받침: 서쪽 계단·승강기·비 올 때 출입구·화장실·탈의실 늘림분·온수 기계실 =================
{const f=0,b=bg(0),u=ug(0);
 flr(0,-63.8,40.4,-53.5,43.0,F.corr);flr(0,-61.0,43.0,-58.4,45.2,F.pave);flr(0,-58.3,43.05,-52.2,45.2,F.tileW);flr(0,-58.8,35.6,-52.2,40.3,F.corr);
 wallO(f,'x',40.4,-58.8,-52.2,.12,MAT.paint,[[-58.0,-56.4,0,2.2],[-55.0,-53.8,0,2.2]]);wallO(f,'z',-55.6,35.6,40.34,.12,MAT.paint,[]);
 wallO(f,'z',-58.4,43.0,45.2,.12,MAT.paint,[]);wallO(f,'x',43.0,-58.4,-52.2,.12,MAT.tile,[[-57.9,-56.6,0,2.2],[-54.0,-52.7,0,2.2]]);wallO(f,'z',-55.25,43.06,45.2,.12,MAT.tile,[]);
 // 비 올 때 출입구: 우산 꽂이·우산 비닐·신발 털이 매트
 BX(-60.6,FY,43.2,-58.6,FY+.02,45.15,std('#3b3f44',.95),b);{const g=GR(-58.6,43.6,L,b);B(.5,.6,.25,MAT.steelL,0,FY+.3,0,g);for(let i=0;i<5;i++)C(.025,.025,.8,[MAT.blue,MAT.red,MAT.dark][i%3],-.18+i*.09,FY+.5,.03,g,6)}ob(0,-58.75,43.3,-58.45,43.9);
 {const g=GR(-60.75,44.0,R,b);B(.35,1.1,.25,MAT.white,0,FY+.55,0,g);PL(.3,.2,plate('우산 비닐','#1e5aa8'),0,FY+1.2,.13,g)}ob(0,-60.95,43.8,-60.55,44.2);
 // 화장실(남: 칸 1·소변기 2·세면대 / 여: 칸 2·세면대)
 grabK(0,()=>{K.toilet(-57.7,44.85,PI);K.urinal(-56.6,45.12,PI);K.urinal(-55.95,45.12,PI);K.sinkRow(-58.3,43.6,-58.3,44.2,1,R,true);K.toilet(-54.6,44.85,PI);K.toilet(-53.3,44.85,PI);K.sinkRow(-52.2,43.4,-52.2,44.0,1,L,true)});
 stallP(-58.3,FY,44.3,-57.1,FY+1.9,44.33,MAT.stallM,b);stallP(-54.0,FY,44.3,-53.95,FY+1.9,45.2,MAT.stallF,b);
 ob(0,-58.3,44.4,-55.6,45.2);ob(0,-55.2,44.4,-52.2,45.2);ob(0,-58.3,43.5,-57.75,44.3);ob(0,-52.75,43.3,-52.2,44.1);
 sign(u,K.wcSign(false),.45,.58,-57.25,FY+2.3,42.98,PI);sign(u,K.wcSign(true),.45,.58,-53.35,FY+2.3,42.98,PI);
 // 탈의실 늘림분(3단계 — 지금은 비품 창고: 선반) · 온수 기계실(보일러·저탕조·배관)
 ;[-58.0,-56.6].forEach(x=>{BX(x-.6,FY,35.7,x+.6,FY+1.8,36.15,MAT.steelL,b);for(let k=0;k<4;k++){BX(x-.6,FY+.2+k*.48,35.7,x+.6,FY+.23+k*.48,36.15,MAT.alu,b);for(let j=0;j<2;j++)B(.4,.26,.32,[std('#c9a06a',.8),MAT.white][(j+k)%2],x-.25+j*.5,FY+.37+k*.48,35.93,b)}});ob(0,-58.65,35.65,-55.95,36.2);
 rsign(0,'탈의실 늘림분(3단계) · 지금은 창고','#37474f',1.8,-57.2,FY+2.4,40.47,PI);
 C(.45,.45,1.7,std('#e0e3e6',.4,.4),-53.2,FY+.85,36.4,b,20);C(.3,.3,1.2,MAT.white,-54.7,FY+.6,36.2,b,16);B(.7,1.1,.4,std('#c62828',.5),-54.6,FY+.55,38.9,b);
 for(const z of [36.2,36.6,37.0])C(.04,.04,2.6,M.chrome,-55.4,FY+1.6,z,b,6);B(2.2,.08,.08,std('#c62828',.5),-54.3,FY+2.4,36.2,b);ob(0,-53.7,35.9,-52.7,36.9);ob(0,-55.05,35.85,-54.35,36.55);ob(0,-54.95,38.65,-54.25,39.15);
 rsign(0,'온수 기계실 · 관계자 외','#c62828',1.3,-54.4,FY+2.4,40.47,PI);
 exitSign(u,-59.6,FY+2.65,45.18,PI);exitSign(u,-53.6,FY+2.65,41.7,R);extg(b,-58.9,40.7,L);hydrant(b,-63.75,42.0,R);ob(0,-63.8,41.6,-63.55,42.4);
 sign(u,plate('계단 · 2층 식당','#2b4e7e'),1.6,.3,-61.3,FY+2.75,40.45,0);
 lamps(0,-62,41.7,-55,41.7,3.5,2);lamps(0,-57.5,37.5,-53.5,37.5,4,2);
}
// 진입로 가장자리(x -51.75) 말뚝·난간 — 횡단보도(z 41.6~43.4)만 열어 둠(2층 밑이라도 사람이 차 길로 바로 나가지 않게)
{const b=bg(0);const rl=(z0,z1)=>{for(let z=z0;z<=z1+1e-6;z+=1.2){C(.05,.05,1.0,std('#f2c230',.6),-51.75,FY+.5,z,b,8);C(.055,.055,.12,MAT.dark,-51.75,FY+.8,z,b,8)}BX(-51.79,FY+.95,z0,-51.71,FY+1.0,z1,std('#f2c230',.6),b);BX(-51.79,FY+.5,z0,-51.71,FY+.54,z1,std('#f2c230',.6),b);ob(0,-51.9,z0,-51.6,z1)};rl(28.6,41.2);rl(43.8,45.8)}
// 검수 통로(1층): 짐 승강기 문 ↔ 식자재 보관실 문 ↔ 동쪽 바깥문(쓰레기 바로 밖) · 검수대 · 그리스 트랩 · 가스 계량기·차단 밸브(바깥벽)
{const f=0,b=bg(0),u=ug(0);
 wallO(0,'z',-10.7,35.6,37.4,.01,MAT.paint,[[35.75,37.25,0,2.2]],{h:2.85,noFrame:1});
 BX(-13.4,FY,35.6,-12.0,FY+.85,36.2,MAT.stainless,b);BX(-13.35,FY+.85,35.62,-12.05,FY+.88,36.18,MAT.stainless,b);ob(0,-13.4,35.6,-12.0,36.2);// 검수대(온도계·저울)
 B(.32,.1,.32,MAT.white,-12.4,FY+.93,35.9,b);B(.6,.02,.6,MAT.steel,-13.0,FY+.01,36.95,b);sign(b,plate('그리스 트랩','#5d4037'),.6,.16,-13.0,FY+.03,36.95,0).rotation.x=-PI/2;
 {const g=GR(-10.45,36.5,R,b);B(.36,.5,.22,std('#d6d6d0',.5),0,FY+1.5,0,g);C(.03,.03,1.2,std('#e2b62c',.5),0,FY+.6,.05,g,8);B(.18,.06,.06,std('#c62828',.5),0,FY+1.0,.12,g);PL(.34,.14,plate('가스 차단 밸브','#c62828'),0,FY+1.85,.12,g)}
 rsign(0,'검수 통로 · 직원만','#558b2f',1.4,-12.6,FY+2.4,37.38,PI);
 // 분리수거 칸(바깥, 검수 통로 동쪽): 울타리 + 음식물·일반·재활용 통
 {const g=bg(0);BX(-10.5,FY,38.3,-7.6,FY+1.2,38.35,MAT.steelL,g);BX(-10.5,FY-.01,35.6,-7.6,FY+.01,38.3,F.pad,g);ob(0,-10.5,38.28,-7.6,38.37);
  [[-9.9,'#3b8b4a','음식물'],[-9.0,'#2f6db0','재활용'],[-8.1,'#55606a','일반']].forEach(([x,c,t])=>{RB(.6,.95,.7,.05,std(c,.55),x,FY+.48,37.7,g);PL(.5,.16,plate(t,c),x,FY+.8,37.34,g,PI)});ob(0,-10.3,37.3,-7.75,38.1)}
}

// ================= 2층: 주방(동쪽 몸통 + 서쪽 5 m) =================
const SEATS=[],TABLES=[];
{const f=1,b=bg(1),u=ug(1);const KF=F.kit;
 flr(1,-31,35.6,-14.8,40.4,KF);flr(1,-36,35.6,-31,40.4,KF);flr(1,-31,40.4,-25,43.0,F.vinyl);flr(1,-22.4,40.4,-19.86,43.0,KF);
 // 배수 홈(바닥 줄, 스테인리스 덮개)
 for(const [x0,z0,x1,z1] of [[-30.8,36.9,-25.2,37.05],[-35.8,40.0,-31.2,40.15],[-24.8,38.2,-20.0,38.35]])BX(x0,FY+.002,z0,x1,FY+.006,z1,MAT.stainless,b);
 // --- 벽 ---
 wallO(f,'z',-36.0,35.4,40.4,.14,MAT.tile,[[35.6,36.2,.9,1.4,'frost']]);// 서벽(도시락 내주는 작은 창)
 wallO(f,'x',37.7,-36,-31.06,.12,MAT.tile,[[-34.0,-32.5,0,2.2]]);// 배식 준비 ↔ 세척실(깨끗한 쪽) 문
 wallO(f,'x',40.4,-36,-31.06,.14,MAT.tile,[[-35.6,-33.9,.85,1.7,'open'],[-33.4,-31.6,0,2.2]]);// 퇴식구 창 + 주방 비상구(1.8)
 BX(-35.6,FY+.85,40.33,-33.9,FY+1.7,40.47,MAT.dark,u);// (퇴식구 창 틀 안쪽 어둡게)
 wallO(f,'z',-31.0,37.7,40.4,.14,MAT.tile,[]);wallO(f,'z',-31.0,40.4,43.0,.14,MAT.paint,[]);// x -31: 조리 ↔ 배식 준비는 열림(z 35.6~37.7), 세척실 쪽은 막힘
 wallO(f,'x',40.45,-31,-25.0,.12,MAT.tile,[[-30.6,-29.4,0,2.2]]);// 조리 ↔ 위생 전실 문
 wallO(f,'z',-29.0,40.5,43.0,.12,MAT.paint,[[41.4,42.4,0,2.2]]);// 위생 전실 ↔ 조리원 탈의
 wallO(f,'x',43.0,-31,-25.0,.14,MAT.paint,[[-29.0,-27.2,0,2.2]]);// 조리원 탈의 ← 복도 문(직원만)
 wallO(f,'x',38.0,-25,-22.4,.1,MAT.paint,[[-24.8,-24.0,.9,2.2],[-23.9,-23.0,0,2.1]]);wallO(f,'z',-25.0,35.6,38.0,.1,MAT.paint,[[36.0,37.6,.9,2.2]]);// 영양사실(주방 보이는 창)
 wallO(f,'z',-22.4,35.6,38.0,.14,MAT.tile,[]);// 영양사실 동벽 — 그 동쪽은 냉장·냉동 칸(북벽) + 짐 승강기 앞 홀로 가는 통로(1.6)
 wallO(f,'x',40.45,-22.4,-19.86,.12,MAT.tile,[[-22.3,-21.0,0,2.2]]);wallO(f,'x',43.0,-22.4,-19.86,.14,MAT.paint,[[-22.3,-20.5,0,2.2]]);// 조리원 화장실 겸 비상구 앞(비상구 1.8)
 stallP(-20.95,FY,40.5,-20.9,FY+2.0,41.9,MAT.stallF,b);stallP(-20.95,FY,41.88,-19.86,FY+2.0,41.92,MAT.stallF,b);grabK(1,()=>K.toilet(-20.4,40.85,0));ob(1,-20.95,40.5,-19.86,41.95);
 // --- 배식대(북쪽 벽 = 식당 쪽 줄 칸과 맞닿음): 위 .9 스테인리스, 김 가림 유리, 위 벽 1.95 m부터 ---
 SVL=GR(-33.5,35.425,0,b);PR.servingLine(SVL,4.6,.55,{bins:SV.flatMap(x=>[x+33.5-.27,x+33.5+.27])});/* C_patch8: 반찬통 7·국자·김 가림 유리·주방 쪽 문 */
 for(const dz of [.0,.08,.16])BX(-35.8,FY+.8,35.02+dz,-31.2,FY+.82,35.04+dz,MAT.stainless,b);// 식판 미는 레일(손님 쪽)
 
 BX(-36,FY+1.95,35.32,-31.06,FY+WALLH,35.48,MAT.tile,u);BX(-36,FY,35.6,-35.82,FY+1.95,35.7,MAT.tile,b);ob(1,-35.82,35.1,-31.18,35.72);
 sign(u,K.signMat('menu2',360,240,(g,W,Hh)=>{g.fillStyle='#1f3b2f';g.fillRect(0,0,W,Hh);K.txt(g,'오늘의 메뉴',W/2,30,30,'#ffe082',900);['쌀밥 · 육개장','제육볶음','계란말이','배추김치 · 나물'].forEach((t,i)=>K.txt(g,t,W/2,82+i*40,26,'#fff',700));K.txt(g,'1부 12:00 · 2부 12:20 · 늦은 배식 13:00',W/2,Hh-18,15,'#b2dfdb',700)}),1.3,.86,-33.5,FY+2.5,35.3,PI);
 sign(u,plate('배식대 — 밥 · 반찬 · 국 · 후식','#1d6d3b'),2.2,.3,-33.5,FY+2.05,35.3,PI);sign(u,plate('늦은 배식 · 도시락 받는 곳','#1d6d3b'),1.5,.26,-36.05,FY+1.6,35.9,L);
 // --- 배식 준비(보온고·배식 카트 자리) ---
 PR.warmCab(GR(-35.1,37.41,PI,b),1.6,.42,1.5);ob(1,-35.9,37.15,-34.3,37.65);
 // --- 세척실: 남쪽 = 더러운 쪽(퇴식구 선반 → 애벌 싱크), 가운데 도어형 식기세척기, 북쪽 = 깨끗한 쪽(소독고 → 식기 보관) ---
 PR.returnShelf(GR(-34.75,40.09,0,b),1.7,.48);ob(1,-35.6,39.85,-33.9,40.33);// 퇴식구 선반(안쪽)
 PR.preRinse(GR(-35.56,39.15,R,b),1.3,.72);ob(1,-35.92,38.5,-35.2,39.8);// 애벌 싱크·호스
 DWG=GR(-34.8,38.35,0,b);PR.dishwasher(DWG,.8,.7);ob(1,-35.2,38.0,-34.4,38.72);// 식기세척기
 PR.sterilizer(GR(-31.725,38.125,0,b),1.15,.65,1.75);ob(1,-32.3,37.8,-31.15,38.5);// 식기 소독고
 /* 식기 보관은 소독 보관고 안(깨끗한 쪽 문 앞은 비움) */
 BX(-35.9,FY,39.85,-35.6,FY+.6,40.3,std('#3b8b4a',.6),b);// 잔반통(안쪽)
 rsign(1,'세척실 — 더러운 쪽','#6d4c41',1.2,-35.0,FY+2.3,40.34,PI);rsign(1,'깨끗한 쪽 — 소독·보관','#1d6d3b',1.4,-32.5,FY+2.3,37.78,0);
 // --- 조리(북쪽 벽 한 줄, 후드 밑): 국솥 2 · 회전솥 · 가스 화구 2구 · 취반기(밥솥 3단) · 스팀 오븐 ---
 // C_patch8: 국솥 2(기울임 손바퀴·뚜껑·물 꼭지·가스관) · 회전솥 · 가스 화구 2구(삼발이·손잡이) · 취반기 3단(서랍·창) · 스팀 오븐(유리문·조작판)
 KT1=GR(-30.4,36.15,0,b);KT2=GR(-29.45,36.15,0,b);TPN=GR(-28.4,36.15,0,b);RNG=GR(-27.2,36.15,0,b);RCK=GR(-26.1,36.15,0,b);PR.soupKettle(KT1);PR.soupKettle(KT2,PR.FOOD.tofu);PR.tiltPan(TPN);PR.range2(RNG,1.2,.9);PR.riceCooker(RCK,.8,.9,1.3);PR.combiOven(GR(-25.385,36.1,0,b),.53,.8);
 ob(1,-30.85,35.7,-25.1,36.62);
 // 후드(자동 소화 노즐) · 덕트(서북 구석 → 3층 샤프트 → 지붕)
 BX(-30.9,FY+2.0,35.65,-25.1,FY+2.35,36.95,MAT.stainless,u);for(let x=-30.4;x<-25.3;x+=1.0)C(.03,.02,.12,std('#d32f2f',.5),x,FY+1.95,36.4,u,8);BX(-30.85,FY+2.35,35.65,-30.05,FY+WALLH,36.4,MAT.stainless,u);
 sign(u,plate('후드 자동 소화 · 가스 누설 경보','#c62828'),1.8,.24,-28.0,FY+2.52,36.96,0);
 {const g=GR(-25.2,37.2,L,u);B(.24,.3,.08,MAT.white,0,FY+1.7,0,g);C(.03,.03,.02,std('#ff1744',.3,0,{emissive:'#ff1744',emissiveIntensity:.7}),.05,FY+1.75,.045,g,8).rotation.x=PI/2}// 가스 누설 경보기
 {const g=GR(-30.88,37.2,R,b);C(.03,.03,1.6,std('#e2b62c',.5),0,FY+1.3,.05,g,8);B(.2,.06,.06,std('#c62828',.5),0,FY+1.3,.1,g);PL(.4,.14,plate('가스 차단 밸브','#c62828'),0,FY+1.6,.08,g)}
 extg(b,-30.6,37.4,R,true);extg(b,-26.9,40.1,PI,true);extg(b,-35.7,36.9,R);
 // 작업대(섬) · 싱크 2조(전처리 쪽) · 냉장고 2(조리 쪽 남벽)
 PR.workTable(GR(-28.0,38.25,0,b),3.2,.7,true);ob(1,-29.6,37.9,-26.4,38.6);
 ;[-30.2,-29.0].forEach((x,i)=>PR.reachIn(GR(x,40.0,PI,b),1.1,.7,1.95,2,i?'frz':''));ob(1,-30.8,39.62,-28.42,40.36);
 SNK=GR(-23.95,39.63,PI,b);PR.sink2(SNK,1.9,.46);ob(1,-24.9,39.4,-23.0,39.86);
 PR.workTable(GR(-22.0,39.25,R,b),2.1,.6,true);ob(1,-22.3,38.2,-21.7,40.3);// 전처리 도마대
 // 영양사실: 책상·모니터·서류장
 {const tg=GR(-23.6,36.0,0,b);B(1.2,.04,.6,MAT.white,0,FY+.74,0,tg);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>B(.04,.72,.04,MAT.grey,a*.54,FY+.37,c*.24,tg));B(.5,.32,.03,MAT.dark,0,FY+1.0,-.18,tg);ob(1,-24.2,35.65,-23.0,36.3)}
 B(.5,1.6,.4,MAT.grey,-22.75,FY+.8,35.85,b);ob(1,-23.0,35.62,-22.5,36.1);rsign(1,'영양사실','#5d4037',.9,-23.45,FY+2.3,38.06,0);PR.chair(GR(-23.6,36.8,PI,b),std('#4c6f8f',.9));ob(1,-23.82,36.58,-23.38,37.02,1);/* 책상 의자(C_patch9 광수 '영양사실에 의자가 없다') — 영양사가 앉아 식단·발주 서류 봄 */
 // 냉장·냉동 창고(워크인 2칸 + 선반) · 짐 승강기 앞 홀(음식물 냉장 칸 1.5×1.2)
 for(const [x0,x1,t] of [[-22.3,-21.15,'냉장'],[-21.1,-19.95,'냉동']]){PR.walkIn(GR((x0+x1)/2,(35.62+36.35)/2,0,b),x1-x0,2.1,.73,t==='냉동');rsign(1,t+(t==='냉동'?' −18℃':' 3℃'),'#0277bd',.9,(x0+x1)/2,FY+2.2,36.5,0)}ob(1,-22.3,35.62,-19.95,36.5);
 PR.reachIn(GR(-18.95,37.475,PI,b),1.5,1.15,1.3,2);ob(1,-19.7,36.85,-18.2,38.05);sign(u,plate('음식물 냉장 보관','#3b8b4a'),.9,.2,-18.95,FY+1.62,36.82,PI);
 sign(u,plate('짐 승강기 — 식재료 ↑ · 음식물 ↓','#6d4c41'),1.6,.24,-17.25,FY+2.5,36.85,L);
 // 위생 전실(손 씻기·장화·위생복) · 조리원 탈의·휴게(사물함·식탁)
 grabK(1,()=>K.sinkRow(-31.0+.07,41.0,-31.0+.07,41.9,2,R,true));ob(1,-30.93,41.0,-30.4,41.9);
 BX(-30.9,FY,42.3,-30.0,FY+.5,42.9,MAT.steelL,b);for(let i=0;i<4;i++)C(.06,.07,.35,std('#f4f4f1',.5),-30.7+i*.2,FY+.7,42.6,b,8);ob(1,-30.95,42.25,-29.95,42.95);
 rsign(1,'위생 전실 — 손 씻기 · 장화 · 위생모','#2e7d32',1.6,-29.08,FY+2.3,41.9,R);
 lockerRow(1,-27.0,40.75,0,8,'F',2,.45);benchW(1,-26.6,42.35,0,1.6);rsign(1,'조리원 탈의 · 휴게','#5d4037',1.2,-28.1,FY+2.3,43.08,0);
 lamps(1,-30,37.2,-26,39.2,2,2);lamps(1,-35,36.5,-32,39.2,3,2.7);lamps(1,-23.6,36.6,-21,39.2,2.6,2.6)}
// ================= 2층: 식당(150석 자리 중 140석 사용) · 배식 줄 칸 · 손 씻는 곳 · 화장실 =================
{const f=1,b=bg(1),u=ug(1);
 flr(1,-58.6,35.6,-36.0,39.9,FLW.wood);flr(1,-52.2,39.9,-36.0,43.0,FLW.wood);/* x -36 동쪽은 주방 바닥(전엔 식당 바닥이 주방 밑까지 깔려 겹쳐 줄무늬가 보였음) */flr(1,-51.8,28.6,-31.2,35.6,FLW.wood);/* C_patch8: 식당 밝은 나무 */flr(1,-61.2,43.0,-14.8,45.2,F.corr);flr(1,-63.8,40.4,-58.6,43.0,F.corr);flr(1,-36,40.4,-31.07,43.0,FLW.wood);
 flr(1,-58.4,39.9,-52.2,43.0,F.tileW);
 // 식탁(10인, 2.75 m)·의자 — 줄 x -49.85·-46.95·-44.05·-41.15·-38.25(앉은 사람 등 뒤 1.2), 식탁 z 30.4~33.15 · 34.95~37.7 · 39.5~42.25(가로 통로 1.8)
 const tbl=(cx,z0,z1)=>{const g=GR(cx,(z0+z1)/2,0,b);const Lz=z1-z0;B(.8,.04,Lz,MAT.table,0,FY+.72,0,g);B(.76,.03,Lz-.04,MAT.white,0,FY+.69,0,g);B(.16,.1,.08,PR.SSB,0,FY+.79,0,g);C(.025,.025,.12,std('#c62828',.5),0,FY+.8,.15,g,8);C(.025,.025,.12,std('#fbc02d',.5),0,FY+.8,-.15,g,8);/* 수저통·양념 */for(const z of [-Lz/2+.2,0,Lz/2-.2]){B(.05,.68,.05,MAT.stainless,-.32,FY+.35,z,g);B(.05,.68,.05,MAT.stainless,.32,FY+.35,z,g);B(.7,.03,.05,MAT.stainless,0,FY+.08,z,g)}ob(1,cx-.4,z0,cx+.4,z1)};
 const chair=(x,z,ry)=>{const g=GR(x,z,ry,b);RB(.42,.05,.42,.04,MAT.chair,0,FY+.45,0,g);RB(.42,.36,.04,.03,MAT.chair,0,FY+.72,-.2,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>C(.012,.012,.44,MAT.stainless,a*.18,FY+.22,c*.18,g,5));ob(1,x-.22,z-.22,x+.22,z+.22,1)};
 const ROWS=[-49.85,-46.95,-44.05,-41.15,-38.25],SEGS=[[30.4,33.15],[34.95,37.7],[39.5,42.25]];
 ROWS.forEach((cx,ri)=>SEGS.forEach(([z0,z1],si)=>{if(ri===4&&si===1)return;/* 배식대 서쪽 끝(주방 벽 앞)은 통로로 비움 */tbl(cx,z0,z1);TABLES.push(H(cx,LV[1],(z0+z1)/2));
  for(let k=0;k<5;k++){const z=z0+.275+k*.55;[[-.62,R],[.62,L]].forEach(([dx,ry])=>{const s=H(cx+dx,LV[1],z,ry);s.tableY=LV[1]+.745;SEATS.push(s);chair(cx+dx,z,ry)/* 자리 점 = 의자 한가운데(앉기 보정은 index.html sitFix) */})}}));
 // 배식 줄 칸(통로와 따로): x -35.5~-31.2, z 28.7~33.5 — 줄 세 칸(1.8·1.5·1.5) ㄹ자, 차단봉 띠 / 받는 줄 z 33.9~35.1(동 → 서)
 const post=(x,z)=>{C(.03,.03,.95,MAT.stainless,x,FY+.475,z,b,8);C(.16,.18,.03,MAT.stainless,x,FY+.015,z,b,14);C(.04,.04,.04,MAT.stainless,x,FY+.97,z,b,8)};
 const belt=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.5));for(let i=0;i<=n;i++)post(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);BX(x0,FY+.86,z0-.02,x1,FY+.92,z1+.02,std('#c62828',.5),b);/* 길찾기에선 두껍게(밀려 뚫림 막기) */ob(1,Math.min(x0,x1)-.05,Math.min(z0,z1)-.1,Math.max(x0,x1)+.05,Math.max(z0,z1)+.1)};
 belt(-35.5,30.5,-32.5,30.5);belt(-34.2,32.0,-31.2,32.0);belt(-35.5,33.5,-33.4,33.5);belt(-35.5,30.5,-35.5,33.5);
 // 바닥 화살(들어가는 길 = 파랑, 나오는 길 = 초록) · 줄 끝 표지
 const farr=(x0,z0,x1,z1,mat)=>{const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(let t=.3;t<L-.3;t+=1.0){const x=x0+dx*t,z=z0+dz*t;const tri=new THREE.Mesh(new THREE.CircleGeometry(.18,3),mat);tri.rotation.set(-PI/2,0,Math.atan2(dz,dx));tri.position.set(x,FY+.006,z);b.add(tri)}};
 const BLU=std('#1e88e5',.6),GRN=MAT.green;farr(-35.3,29.6,-32.6,29.6,BLU);farr(-32.0,31.25,-34.8,31.25,BLU);farr(-34.8,32.75,-32.4,32.75,BLU);farr(-31.6,34.5,-35.6,34.5,BLU);farr(-36.6,34.5,-36.6,38.6,GRN);farr(-37.0,29.6,-35.7,29.6,BLU);
 sign(u,plate('줄 서는 곳 →','#1e5aa8'),1.2,.28,-35.55,FY+1.6,29.6,L);sign(u,plate('배식 줄 · 한 줄로','#1e5aa8'),1.4,.28,-33.4,FY+2.3,28.62,0);
 // 식판·수저 선반(받는 줄 동쪽 끝)
 {const g=GR(-31.5,33.75,PI,b);B(.6,.8,.36,MAT.stainless,0,FY+.4,0,g);for(let k=0;k<14;k++)B(.42,.022,.3,k%2?std('#3f8f6a',.55):std('#d9c9a3',.55),0,FY+.82+k*.024,0,g);C(.06,.06,.16,std('#2f6db0',.5),.22,FY+.8,.05,g,10);ob(1,-31.85,33.55,-31.15,33.95)}
 sign(u,plate('식판 · 수저','#1d6d3b'),.8,.24,-31.22,FY+1.75,33.75,L);
 // 손 씻는 곳: 줄 입구(북쪽 벽, 4명 + 정수기) · 퇴식 쪽(x -31 벽, 4명) · 서쪽 끝(5명 + 정수기 2)
 grabK(1,()=>{K.sinkRow(-38.4,28.6,-36.0,28.6,4,0,true);K.sinkRow(-31.07,40.7,-31.07,42.7,4,L,true);K.sinkRow(-58.3,35.6,-55.5,35.6,5,0,true)});ob(1,-38.4,28.6,-36.0,29.15);ob(1,-31.6,40.7,-31.07,42.7);ob(1,-58.3,35.6,-55.5,36.15);
 const water=(x,z,ry)=>{const g=GR(x,z,ry,b);RB(.36,1.25,.36,.05,MAT.white,0,FY+.625,0,g);B(.3,.3,.02,MAT.alu,0,FY+.95,.19,g);C(.12,.12,.35,std('#81d4fa',.1,0,{transparent:true,opacity:.6}),0,FY+1.42,0,g,14)};
 water(-35.7,28.85,0);ob(1,-35.9,28.65,-35.5,29.05);water(-55.0,35.85,0);water(-54.4,35.85,0);ob(1,-55.2,35.65,-54.2,36.05);
 sign(u,plate('손 씻는 곳','#00838f'),1.0,.24,-37.2,FY+2.2,28.62,0);sign(u,plate('손 씻는 곳','#00838f'),1.0,.24,-31.15,FY+2.2,41.7,L);
 // 퇴식 공간: 잔반 버리는 통·수저 통(퇴식구 앞)
 ob(1,-33.45,40.5,-32.95,41.0);/* 잔반통은 kitchen.js(조리원이 들고 나감) */
 {const g=GR(-35.9,41.2,R,b);B(.4,.9,.4,MAT.stainless,0,FY+.45,0,g)}ob(1,-36.0,41.0,-35.7,41.4);
 sign(u,plate('퇴식구 · 식판 반납','#1d6d3b'),1.6,.28,-34.75,FY+2.2,40.48,0);
 // 2층 화장실(서쪽): 남 칸 2·소변기 3·세면대 / 여 칸 3·세면대
 wallO(f,'x',39.85,-58.6,-52.2,.12,MAT.tile,[]);wallO(f,'z',-58.6,39.9,43.0,.12,MAT.tile,[]);wallO(f,'z',-55.4,39.9,43.0,.12,MAT.tile,[]);wallO(f,'z',-52.2,39.9,43.0,.12,MAT.tile,[]);
 wallO(f,'x',43.0,-58.6,-52.2,.12,MAT.tile,[[-57.6,-56.2,0,2.2],[-54.0,-52.6,0,2.2]]);
 grabK(1,()=>{K.toilet(-58.0,40.35,0);K.toilet(-57.0,40.35,0);[-56.4,-55.9].forEach(x=>K.urinal(x,40.0,0));K.sinkRow(-58.5,41.4,-58.5,42.4,2,R,true);K.toilet(-55.0,40.35,0);K.toilet(-54.0,40.35,0);K.toilet(-53.0,40.35,0);K.sinkRow(-52.3,41.4,-52.3,42.4,2,L,true)});
 stallP(-57.5,FY,39.95,-57.47,FY+1.9,40.9,MAT.stallM,b);stallP(-54.5,FY,39.95,-54.47,FY+1.9,40.9,MAT.stallF,b);stallP(-53.5,FY,39.95,-53.47,FY+1.9,40.9,MAT.stallF,b);
 ob(1,-58.6,39.9,-55.6,40.95);ob(1,-55.4,39.9,-52.2,40.95);ob(1,-58.55,41.4,-58.0,42.4);ob(1,-52.8,41.4,-52.25,42.4);
 sign(u,K.wcSign(false),.45,.58,-56.9,FY+2.3,43.07,0);sign(u,K.wcSign(true),.45,.58,-53.3,FY+2.3,43.07,0);
 // 세제·청소도구 방(주방 밖, 2층 서쪽)
 wallO(f,'x',37.8,-54.2,-52.2,.12,MAT.paint,[[-53.8,-52.8,0,2.1]]);wallO(f,'z',-54.2,35.6,37.8,.12,MAT.paint,[]);BX(-54.1,FY,35.65,-52.3,FY+1.6,36.1,MAT.steelL,b);ob(1,-54.2,35.6,-52.2,37.8);
 rsign(1,'세제 · 청소도구','#37474f',1.0,-53.2,FY+2.3,37.88,0);
 // 소방: 소화기·소화전·비상구 표지·스프링클러 머리·연기 감지기 · 바닥 화살(가까운 계단 쪽)
 for(const [x,z,r] of [[-60.8,42.7,0],[-50.5,44.9,PI],[-40.5,44.9,PI],[-32.5,44.9,PI],[-24.0,44.9,PI],[-46.0,28.95,0]])extg(b,x,z,r);
 hydrant(b,-45.0,45.18,PI);ob(1,-45.4,45.05,-44.6,45.2);hydrant(b,-30.0,45.18,PI);ob(1,-30.4,45.05,-29.6,45.2);
 for(const [x,z,r] of [[-61.3,40.48,0],[-17.3,42.95,0],[-40,43.05,0],[-25,43.05,0],[-51.5,32,R]])exitSign(u,x,FY+2.65,z,r);
 for(let x=-56;x<=-16;x+=4)for(const z of [37.0,41.0,44.2]){if(x>-31&&z<43)continue;C(.04,.03,.06,MAT.stainless,x,FY+WALLH-.03,z,u,8)}for(let x=-49;x<=-33;x+=4)C(.04,.03,.06,MAT.stainless,x,FY+WALLH-.03,31.5,u,8);
 arrows(1,-45,-58,44.2,-1);arrows(1,-34,-20,44.2,1);
 lamps(1,-50,30.5,-33,33.5,3.4,3);lamps(1,-50,36.5,-38,41.5,3.4,2.5);lamps(1,-58,44.2,-16,44.2,3.5,2)}
// ================= 3층: 교육장·상담실·화장실(남·여, 장애인 겸용 크기)·보건실·여성 휴게실·수유실 =================
const MEET={seats:[]};
{const f=2,b=bg(2),u=ug(2);
 flr(2,-35.8,35.6,-30.86,43.0,FLW.carpet);flr(2,-30.8,35.6,-27.26,38.0,FLW.wood);flr(2,-30.8,38.0,-27.26,43.0,F.tileW);/* C_patch8: 교육장 파랑 카펫·상담실 나무 */flr(2,-27.2,35.6,-25.0,43.0,F.corr);flr(2,-22.46,35.6,-19.8,43.0,F.corr);flr(2,-27.2,43.0,-14.8,45.2,F.corr);/* 방·승강기·계단 구멍 밑은 비움(전엔 한 장이 보건실·휴게실 바닥과 겹쳤음) */flr(2,-35.8,43.0,-27.2,45.2,F.corr);flr(2,-25,35.6,-22.46,39.84,FLW.mint);/* 보건실 연두 */flr(2,-19.8,35.6,-14.8,38.1,F.vinyl);
 // 벽
 wallO(f,'x',43.0,-35.9,-30.8,.14,MAT.paint,[[-33.6,-31.8,0,2.2]]);wallO(f,'z',-30.8,35.6,43.0,.14,MAT.paint,[]);
 wallO(f,'z',-27.2,35.6,43.0,.12,MAT.paint,[[36.3,37.5,0,2.1],[38.5,39.9,0,2.1],[41.0,42.4,0,2.1]]);
 wallO(f,'x',38.0,-30.8,-27.2,.12,MAT.tile,[]);wallO(f,'x',40.5,-30.8,-27.2,.12,MAT.tile,[]);wallO(f,'x',43.0,-30.8,-27.2,.14,MAT.paint,[]);
 wallO(f,'z',-25.0,35.6,39.9,.12,MAT.paint,[[37.4,38.8,0,2.2]]);wallO(f,'x',39.9,-25,-22.4,.1,MAT.paint,[]);wallO(f,'z',-22.4,35.6,39.9,.12,MAT.paint,[]);
 wallO(f,'z',-19.8,35.6,38.1,.12,MAT.paint,[[36.2,37.4,0,2.1]]);wallO(f,'z',-17.2,35.6,38.1,.12,MAT.paint,[[36.4,37.4,0,2.1]]);
 // 교육장: 스크린(서벽)·강사 자리·책상 10개(20석, 서쪽을 봄, 등 뒤 1.2)
 BX(-35.86,FY+.9,37.4,-35.82,FY+2.4,40.4,MAT.white,u);PL(2.9,1.4,K.signMat('wfScr',512,256,(g,W,Hh)=>{g.fillStyle='#f7f7f7';g.fillRect(0,0,W,Hh);K.txt(g,'정기 안전보건교육',W/2,60,40,'#1e5aa8',900);K.txt(g,'밀폐공간 · 지게차 · 끼임',W/2,140,30,'#263238',700)}),-35.8,FY+1.65,38.9,u,R);
 {const g=GR(-35.0,38.9,R,b);B(.5,1.0,.4,MAT.woodL,0,FY+.5,0,g);const t=B(.56,.03,.46,PR.WOODD,0,FY+1.04,0,g);t.rotation.x=.15;C(.008,.008,.3,PR.BLK,.15,FY+1.2,-.1,g,5).rotation.x=.4;B(.3,.04,.02,PR.SSD,0,FY+.7,.21,g)}ob(2,-35.25,38.65,-34.75,39.15);
 for(const x of [-33.9,-31.75])for(let k=0;k<5;k++){const z=36.2+k*1.35;PR.desk(GR(x,z,R,b),1.2,.5);/* C_patch8: 나무 윗판·옆 다리판·가림판·서랍 */ob(2,x-.25,z-.6,x+.25,z+.6);
  for(const dz of [-.3,.3]){const cg=GR(x+.55,z+dz,L,b);PR.chair(cg,MAT.stool);MEET.seats.push(H(x+.55,LV[2],z+dz,L))}}
 rsign(2,'교육장','#6a1b9a',1.0,-32.7,FY+2.4,43.08,0);
 {const g=GR(-35.1,35.85,0,b);B(1.0,.9,.4,PR.WOOD,0,FY+.45,0,g);for(const s2 of [-1,1]){B(.48,.8,.01,PR.WOODD,s2*.25,FY+.45,.205,g);B(.08,.015,.02,PR.SSD,s2*.05,FY+.6,.215,g)}PR.plant(GR(.0,0,0,g,.9),.6);ob(2,-35.6,35.62,-34.6,36.08)}
 B(.4,.12,.32,MAT.white,-33.0,FY+2.85,38.9,u);C(.04,.04,.03,PR.BLK,-33.2,FY+2.85,38.9,u,10).rotation.z=PI/2;B(.03,.3,.03,MAT.grey,-33.0,FY+3.05,38.9,u);/* 천장 프로젝터 */
 BX(-35.85,FY+.95,35.66,-32.4,FY+2.1,35.7,MAT.white,u);BX(-35.85,FY+.93,35.66,-32.4,FY+.96,35.78,MAT.alu,u);/* 북벽 화이트보드 */
 // 상담실(덕트 샤프트 구석) · 화장실(여·남)
 BX(-30.8,FY,35.6,-30.0,FY+WALLH,36.4,MAT.shaft,b);ob(2,-30.8,35.6,-30.0,36.4);
 {const tg=GR(-28.6,36.8,0,b);C(.45,.45,.04,MAT.woodL,0,FY+.72,0,tg,18);C(.05,.05,.7,MAT.grey,0,FY+.36,0,tg,8);C(.25,.28,.03,MAT.grey,0,FY+.015,0,tg,12);B(.2,.08,.11,MAT.white,.1,FY+.78,0,tg);C(.04,.03,.1,std('#90caf9',.3),-.15,FY+.79,.05,tg,8);PR.rug(tg,2.2,1.3,std('#b9a58a',.95));ob(2,-29.1,36.3,-28.1,37.3)}for(const [x,z,r] of [[-29.5,36.8,R],[-27.7,36.8,L]]){const g=GR(x,z,r,b);PR.armChair(g,std('#7aa6c4',.9),.55);ob(2,x-.25,z-.25,x+.25,z+.25,1)}
 {PR.shelf(GR(-29.9,37.78,PI,b),.9,1.0,.3,3);ob(2,-30.35,37.6,-29.45,37.95);PR.plant(GR(-30.5,36.7,0,b),.9);ob(2,-30.7,36.5,-30.3,36.9)}
 rsign(2,'상담실','#1565c0',.8,-27.15,FY+2.3,36.9,R);
 grabK(2,()=>{K.toilet(-30.3,39.2,R);K.sinkRow(-28.2,38.06,-27.6,38.06,1,0,true);K.toilet(-30.3,41.8,R);K.urinal(-28.8,42.95,PI);K.sinkRow(-28.2,40.56,-27.6,40.56,1,0,true)});
 BX(-30.8,FY+.7,40.0,-30.0,FY+.74,40.05,MAT.stainless,b);BX(-30.8,FY+.7,42.55,-30.0,FY+.74,42.6,MAT.stainless,b);ob(2,-30.8,38.7,-29.8,39.7);ob(2,-30.8,41.3,-29.8,42.3);ob(2,-29.0,42.6,-28.6,42.95);
 sign(u,K.wcSign(true),.4,.52,-27.14,FY+2.3,39.2,R);sign(u,K.wcSign(false),.4,.52,-27.14,FY+2.3,41.7,R);sign(u,sm('acc3','장애인 겸용','#1f5fbf',300,44),.8,.2,-27.14,FY+1.9,40.45,R);
 // 보건실: 침대 2(커튼)·약품장·세면대·심장 충격기
 for(const z of [36.1,37.5]){const g=GR(-23.9,z,PI,b);PR.bed(g,1.95,.9);/* C_patch8: 바퀴·머리판·난간·베개·이불(머리 동쪽 = 옛 베개 자리) */ob(2,-24.9,z-.45,-22.9,z+.45,1)}
 BX(-24.95,FY+2.2,36.8,-22.5,FY+2.22,36.82,MAT.steelL,u);BX(-24.9,FY+.3,36.79,-23.2,FY+2.2,36.81,std('#b2dfdb',.9),b);
 PR.medCab(GR(-24.4,39.62,PI,b),.9,1.6,.35);ob(2,-24.9,39.4,-23.9,39.84);PR.desk(GR(-23.25,39.55,PI,b),.75,.5,true);ob(2,-23.65,39.28,-22.85,39.84);PR.chair(GR(-23.25,38.9,0,b),std('#4c6f8f',.9));ob(2,-23.47,38.68,-23.03,39.12,1);{const g=GR(-22.65,38.05,0,b);B(.24,.32,.24,PR.RED,0,FY+.16,0,g);B(.26,.02,.26,PR.WHT,0,FY+.33,0,g);ob(2,-22.8,37.9,-22.5,38.2)}{const g=GR(-22.5,38.6,L,b);B(.42,.55,.16,std('#e8f5e9',.5),0,FY+1.35,0,g);PL(.36,.18,K.signMat('wfAED',256,128,(c,W,Hh)=>{c.fillStyle='#2e7d32';c.fillRect(0,0,W,Hh);K.txt(c,'AED 심장충격기',W/2,Hh/2,30,'#fff',900)}),0,FY+1.5,.081,g)}
 rsign(2,'보건실','#2e7d32',.8,-25.08,FY+2.3,38.1,L);
 // 여성 휴게실(소파·탁자) · 수유실(수유 의자·냉장고·세면대·기저귀 교환대)
 {const g=GR(-18.5,36.0,0,b);PR.sofa(g,1.8,std('#c98a9b',.9));ob(2,-19.4,35.6,-17.6,36.4,1)}{const g=GR(-18.5,36.95,0,b);PR.rug(g,1.9,1.1,std('#efe3d3',.95));B(.8,.03,.4,PR.WOOD,0,FY+.4,0,g);for(const a of [-1,1])for(const c2 of [-1,1])C(.015,.015,.38,PR.WOODD,a*.35,FY+.19,c2*.16,g,5);C(.04,.035,.08,std('#ffffff',.3),.2,FY+.455,0,g,8);ob(2,-18.9,36.75,-18.1,37.15,1)}PR.lamp(GR(-17.45,37.85,0,b));ob(2,-17.6,37.7,-17.3,38.0);PR.plant(GR(-19.55,37.85,0,b),.8);ob(2,-19.72,37.68,-19.38,38.02);
 rsign(2,'여성 휴게실','#8e2f4f',1.0,-19.86,FY+2.3,36.8,L);
 {const g=GR(-15.8,37.6,PI,b);PR.armChair(g,std('#7aa6c4',.9),.8);B(.6,.35,.08,std('#7aa6c4',.9),0,FY+1.0,-.3,g);ob(2,-16.2,37.2,-15.4,38.05,1)}
 {const g=GR(-15.15,35.9,0,b);B(.55,.85,.55,MAT.white,0,FY+.425,0,g);B(.004,.8,.004,PR.BLK,0,FY+.43,.276,g);B(.5,.004,.004,PR.BLK,0,FY+.6,.277,g);PR.vbar(g,.18,.2,FY+.72,.26);PR.vbar(g,.25,.2,FY+.35,.26);B(.04,.025,.005,PR.LEDG,-.18,FY+.8,.278,g)}ob(2,-15.45,35.62,-14.85,36.2);{const g=GR(-16.6,35.95,0,b);B(.6,.85,.9,MAT.woodL,0,FY+.425,0,g);for(let k=0;k<3;k++){B(.5,.004,.004,PR.WOODD,0,FY+.25+k*.2,.452,g);B(.1,.02,.02,PR.SSD,0,FY+.33+k*.2,.46,g)}B(.55,.06,.8,std('#9fd3e6',.6),0,FY+.88,0,g);B(.02,.12,.86,MAT.woodL,-.29,FY+.92,0,g);B(.02,.12,.86,MAT.woodL,.29,FY+.92,0,g);B(.15,.08,.1,MAT.white,.15,FY+.95,-.35,g)}ob(2,-16.95,35.62,-16.25,36.4);
 rsign(2,'수유실','#f06292',.9,-17.27,FY+2.3,36.0,L);
 // 소방·표지
 extg(b,-35.5,44.9,PI);extg(b,-20.5,44.9,PI);hydrant(b,-28.0,45.18,PI);ob(2,-28.4,45.05,-27.6,45.2);exitSign(u,-17.3,FY+2.65,42.95,0);exitSign(u,-30.0,FY+2.65,43.1,0);arrows(2,-34,-20,44.2,1);
 sign(u,plate('3층 — 교육장 · 보건실 · 여성 휴게실','#2b4e7e'),2.2,.3,-21.1,FY+2.75,43.05,0);
 lamps(2,-34.5,37,-32.5,41.5,2,2.2);lamps(2,-34,44.2,-16,44.2,3,2);lamps(2,-21.1,36.6,-21.1,41.6,2,2.5);lamps(2,-23.7,37.5,-23.7,37.5,2,2);lamps(2,-29,37,-29,41.6,2,2.3)}

// ================= 방 색(C_patch8 부장 평가 ④): 벽 아래 0.85 m 색 판 + 띠 · 복도 초록 띠·바닥 방향 글씨 · 방 이름 표지 더 =================
// 벽은 장애물 목록(OBF — 벽만 얇게 들어 있음, 문 자리는 비어 있음)에서 찾아서 문 자리는 자동으로 건너뜀. 1.2 m 아래라 층 보기에서도 보임
function roomSkin(f,x0,z0,x1,z1,col,band,h){h=h||.85;const mt=col.isMaterial?col:std(col,.8),bm=band.isMaterial?band:std(band,.6);const e=.004,t=.012;
 for(const [ax,fx,dir] of [['x',z0,1],['x',z1,-1],['z',x0,1],['z',x1,-1]]){for(const r of OBF[f]){if(r.soft)continue;let a,b2,c0,c1;if(ax==='x'){a=r[0];b2=r[2];c0=r[1];c1=r[3]}else{a=r[1];b2=r[3];c0=r[0];c1=r[2]}
  if(c1-c0>.26||b2-a<.25||fx<c0-.12||fx>c1+.12)continue;const lo=Math.max(a,ax==='x'?x0:z0),hi=Math.min(b2,ax==='x'?x1:z1);if(hi-lo<.2)continue;
  const p0=dir>0?c1+e:c0-e-t,p1=p0+t;if(ax==='x'){BX(lo,FY,p0,hi,FY+h,p1,mt,bg(f));BX(lo,FY+h,p0-dir*.004,hi,FY+h+.05,p1+dir*.004,bm,bg(f))}else{BX(p0,FY,lo,p1,FY+h,hi,mt,bg(f));BX(p0-dir*.004,FY+h,lo,p1+dir*.004,FY+h+.05,hi,bm,bg(f))}}}}
{const GRN='#2e9d4f',GREY='#cfd8d2';
 roomSkin(0,-30.8,35.6,-22.46,39.84,'#bccbd8','#1e5aa8');roomSkin(0,-30.8,41.81,-25.0,45.2,'#efd6dd','#ad1457');roomSkin(0,-25,43,-14.8,45.2,GREY,GRN);
 roomSkin(1,-58.6,35.6,-36.0,43.0,MAT.woodL,PR.WOODD,.8);roomSkin(1,-36,40.4,-31.0,43.0,MAT.woodL,PR.WOODD,.8);roomSkin(1,-51.8,28.6,-31.2,35.6,MAT.woodL,PR.WOODD,.8);roomSkin(1,-61.2,43,-14.8,45.2,GREY,GRN);roomSkin(1,-31,40.4,-25,43,'#e9e0cf','#5d4037');
 roomSkin(2,-35.8,35.6,-30.86,43,PR.WOOD,PR.WOODD);roomSkin(2,-25,35.6,-22.46,39.84,'#d4ecd9','#2e7d32');roomSkin(2,-19.8,35.6,-17.2,38.1,'#e6d8ef','#8e2f4f');roomSkin(2,-17.2,35.6,-14.8,38.1,'#f7d9e2','#f06292');
 roomSkin(2,-30.8,35.6,-27.2,38.0,'#efe3cf','#1565c0');roomSkin(2,-35.8,43,-14.8,45.2,GREY,GRN);
 // 복도 초록 띠(사람 길) + 흰 가장자리 줄
 const band=(f,x0,x1,z0,z1)=>{BX(x0,FY+.003,z0,x1,FY+.0055,z1,FLW.band,bg(f));BX(x0,FY+.003,z0-.05,x1,FY+.0055,z0,FLW.line,bg(f));BX(x0,FY+.003,z1,x1,FY+.0055,z1+.05,FLW.line,bg(f))};/* 바닥 위 2.5 mm(겹침 깜빡임 없게) */
 band(0,-24.8,-15.2,43.75,44.85);band(1,-61.0,-15.0,43.65,44.75);band(2,-35.6,-15.0,43.65,44.75);
 fsign(0,'← 여자 탈의실 · 정문 →','#2e7d32',1.6,-21.5,43.85);fsign(1,'← 서쪽 계단 · 화장실','#2e7d32',1.6,-48,43.85);fsign(1,'동쪽 계단 · 3층 →','#2e7d32',1.6,-27,43.85);fsign(1,'← 식당 · 배식 줄','#1e5aa8',1.4,-38,43.85);
 fsign(2,'← 교육장 · 화장실','#2e7d32',1.6,-30,43.85);fsign(2,'보건실 · 휴게실 ↑','#2e7d32',1.4,-21.1,41.6,PI/2);
 rsign(1,'구내식당 · 140석','#1d6d3b',1.6,-45.0,FY+2.6,43.05,0);rsign(1,'주방 — 관계자 외','#c62828',1.4,-32.5,FY+2.4,40.52,0);rsign(1,'조리실','#c62828',1.0,-29.0,FY+2.45,40.38,0);rsign(1,'배식 준비','#1d6d3b',1.0,-35.92,FY+2.3,36.55,R)/* 서벽에 붙임(전엔 통로 위에 떠서 층 보기에서 국솥을 뚫은 것처럼 보임) */;rsign(1,'조리원 화장실 · 비상구','#5d4037',1.4,-21.4,FY+2.45,43.1,0);}

// ================= 문(가까이 오면 열림 — 층 높이까지 봄) =================
const DOORS=[];
const LMC=new Map();function lm(Ly,m){const k=Ly.key+'|'+m.uuid;let c=LMC.get(k);if(!c){c=m.clone();c.userData.op0=m.transparent?m.opacity:1;c.userData.dw0=m.depthWrite;c.transparent=m.transparent;LMC.set(k,c);Ly.mats.push(c)}return c}
function door(f,hx,hz,w,th0,th1,mat,opt){opt=opt||{};const Ly=LAY['b'+f];const pv=new THREE.Group();pv.position.set(hx,LV[f]+(opt.lift||0),hz);pv.rotation.y=th0;scene.add(pv);const h=opt.h||2.05;
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.045),lm(Ly,mat));m.position.set(w/2,h/2,0);m.castShadow=m.receiveShadow=true;pv.add(m);const hd=new THREE.Mesh(new THREE.BoxGeometry(.03,.14,.06),lm(Ly,M.chrome));hd.position.set(w-.08,1.0,0);pv.add(hd);
 if(opt.push){const pb=new THREE.Mesh(new THREE.BoxGeometry(w*.7,.05,.08),lm(Ly,M.chrome));pb.position.set(w/2,1.0,0);pv.add(pb)}
 const c=Math.cos(th0),s=Math.sin(th0);const d={pv,th0,th1,cx:hx+c*w/2,cz:hz-s*w/2,y:LV[f],r:opt.r||1.2,t:0};DOORS.push(d);Ly.dyn.push(pv);return d}
const dbl=(f,ax,fixed,a,b,mat,sw,opt)=>{const w=(b-a)/2-.02;if(ax==='x'){door(f,a+.01,fixed,w,0,sw,mat,opt);door(f,b-.01,fixed,w,PI,PI-sw,mat,opt)}else{door(f,fixed,a+.01,w,-PI/2,-PI/2-sw,mat,opt);door(f,fixed,b-.01,w,PI/2,PI/2+sw,mat,opt)}};
const fireDoor=std('#a33b2f',.5,.3);
// 1층: 정문(유리 양문, 밖으로) · 남자·여자 탈의실(양문, 안으로) · 서쪽 비 올 때 출입구·옆문 · 화장실 · 창고 · 검수 통로 동쪽 문
dbl(0,'x',45.3,-17.6,-15.2,M.glass,-1.45,{r:1.7,push:1});
dbl(0,'z',-22.4,38.0,39.8,M.doorL,1.45,{r:1.4});dbl(0,'z',-25.0,43.1,45.1,M.doorL,1.45,{r:1.4});
dbl(0,'x',45.3,-60.6,-58.6,M.glass,-1.45,{r:1.6,push:1});dbl(0,'z',-53.5,40.6,42.8,M.glass,-1.45,{r:1.6,push:1});
door(0,-57.88,43.0,1.26,0,-1.4,M.doorL,{r:1.1});door(0,-53.98,43.0,1.26,0,-1.4,M.doorL,{r:1.1});door(0,-57.98,40.4,1.56,0,1.4,M.doorL,{r:1.1});door(0,-54.98,40.4,1.16,0,1.4,MAT.doorS,{r:1.0});
door(0,-10.7,35.77,1.46,-PI/2,-PI/2+1.45,MAT.doorS,{r:1.3,push:1});
// 2층: 주방 비상구(양문 1.8, 식당 쪽으로) · 깨끗한 쪽 문 · 위생 전실 · 조리원 탈의(복도) · 영양사실 · 조리원 화장실·비상구(양문 1.8) · 화장실 · 세제방
dbl(1,'x',40.4,-33.4,-31.6,MAT.doorS,-1.45,{r:1.4,push:1});door(1,-33.98,37.7,1.46,0,1.4,MAT.doorS,{r:1.2});
door(1,-30.58,40.45,1.16,0,-1.4,MAT.doorS,{r:1.1});door(1,-29,41.42,.96,-PI/2,-PI/2-1.4,MAT.doorS,{r:1.0});dbl(1,'x',43.0,-29.0,-27.2,M.doorL,1.4,{r:1.3});
door(1,-23.88,38.0,.86,0,1.4,M.frost,{r:1.0});dbl(1,'x',43.0,-22.3,-20.5,fireDoor,-1.45,{r:1.4,push:1});door(1,-22.28,40.45,1.26,0,-1.4,MAT.doorS,{r:1.1});
door(1,-57.58,43.0,1.36,0,1.4,M.doorL,{r:1.1});door(1,-53.98,43.0,1.36,0,1.4,M.doorL,{r:1.1});door(1,-53.78,37.8,.96,0,1.4,MAT.doorS,{r:1.0});
// 3층: 교육장(양문) · 상담실 · 화장실 2 · 보건실 · 여성 휴게실 · 수유실
dbl(2,'x',43.0,-33.6,-31.8,M.doorL,1.4,{r:1.3});door(2,-27.2,36.32,1.16,-PI/2,-PI/2-1.4,M.doorL,{r:1.1});door(2,-27.2,38.52,1.36,-PI/2,-PI/2-1.4,M.doorL,{r:1.1});door(2,-27.2,41.02,1.36,-PI/2,-PI/2-1.4,M.doorL,{r:1.1});
door(2,-25,37.42,1.36,-PI/2,-PI/2+1.4,M.doorL,{r:1.2});door(2,-19.8,36.22,1.16,-PI/2,-PI/2+1.4,M.doorL,{r:1.1});door(2,-17.2,36.42,.96,-PI/2,-PI/2+1.4,M.doorL,{r:1.0});
const PPL=[];function people(){PPL.length=0;for(const a of [S.W,S.extras,S.OFF,FAC.people])if(a)for(const o of a)if(o&&o.root&&o.root.visible&&o.root.parent===scene)PPL.push(o);return PPL}
let dfr=0;function doorStep(){if((dfr++&1))return;const fo=!!(window.FIREOPEN&&FIREOPEN.on);/* 불: 모든 문 열린 채(fireopen.js) */for(const d of DOORS){let near=fo;if(!near)for(const o of PPL){const q=o.root.position;if(Math.abs(q.y-d.y)>1.4)continue;const dx=q.x-d.cx,dz=q.z-d.cz;if(dx*dx+dz*dz<d.r*d.r){near=true;break}}d.t+=((near?1:0)-d.t)*.22;if(Math.abs(d.t-(near?1:0))<.002)d.t=near?1:0;d.pv.rotation.y=d.th0+(d.th1-d.th0)*d.t}}

// ================= 묶기(층·재질별 합치기) =================
const OUTG=new THREE.Group();OUTG.name='welfare';scene.add(OUTG);
function mergeLayer(Ly){const root=Ly.root;scene.add(root);root.updateMatrixWorld(true);const bk=new Map();const v=new THREE.Vector3(),sc=new THREE.Vector3();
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
 root.clear();scene.remove(root)}
// ================= 기준점·표지판 겹침 검사(C_patch9, 합치기 전에 — 물건 묶음이 아직 살아 있을 때) =================
for(const Ly of LAYS)Ly.root.updateMatrixWorld(true);
// 기계 기준점(anc)을 월드 좌표로: c(가운데) · rim · wx/dz(월드 x·z 크기) · tap · out(앞 방향)
function ancW(g,k){const a=g&&g.userData.anc&&g.userData.anc[k];if(!a)return null;const mw=g.matrixWorld,e=mw.elements;const cx=Math.abs(e[0]),sx=Math.abs(e[2]);
 const one=o=>{const r={shape:o.shape,r:o.r};const c=new THREE.Vector3(...o.c).applyMatrix4(mw);r.c=c;r.rim=o.rim!=null?c.y+(o.rim-o.c[1]):c.y;if(o.w!=null){r.wx=cx*o.w+sx*o.d;r.dz=sx*o.w+cx*o.d}if(o.tap)r.tap=new THREE.Vector3(...o.tap).applyMatrix4(mw);if(o.out!=null){r.out=o.out;r.fwd=new THREE.Vector3(0,0,1).transformDirection(mw)}return r};
 return Array.isArray(a)?a.map(one):one(a)}
const ANC={soup:ancW(KT1,'well'),soup2:ancW(KT2,'well'),fry:ancW(TPN,'well'),pot:ancW(RNG,'pot'),pan:ancW(RNG,'pan'),rice:ancW(RCK,'drawer'),basins:ancW(SNK,'basins'),dish:ancW(DWG,'top'),bins:ancW(SVL,'bins')};
// 표지판 겹침 검사: 'lab' 묶음(방 이름·안내판·비상구 표지)의 각 표지 상자를 기계 상자와 비교 — 바닥에서 본 자리(xz)가 겹치면 겹침.
//  층 보기에선 1.2 m 위 벽·후드가 잘려 표지만 떠 보이므로, 높이가 달라도 기계 위에 걸린 표지는 '기계를 뚫은 것'처럼 보임 → xz로 봄.
//  단, 벽에 붙은 표지(onWall: 표지 뒤 0.15 m 안에 벽이 있음)는 뺌. 결과: WELFARE.signHits (시험에서 0인지 셈), 있으면 콘솔 경고.
const WALLB=[[ -36,35.32,-31.06,35.48,1]];/* 배식대 위 벽(1.95 m부터) */for(const w of WALLL)WALLB.push(w);
const _bx=new THREE.Box3(),_by=new THREE.Box3();const SIGNHITS=[];
for(let f=0;f<3;f++){const mb=MACH.filter(g=>{let p=g.parent;return p===bg(f)||p===ug(f)}).map(g=>({g,b:new THREE.Box3().setFromObject(g)}));
 for(const sg of ng(f).children){_bx.setFromObject(sg);if(_bx.isEmpty())continue;const cxx=(_bx.min.x+_bx.max.x)/2,czz=(_bx.min.z+_bx.max.z)/2;
  const onWall=WALLB.some(w=>w[4]===f&&cxx>w[0]-.15&&cxx<w[2]+.15&&czz>w[1]-.15&&czz<w[3]+.15);if(onWall)continue;
  for(const m of mb){/* 떠 있는 표지는 기본 카메라(서남쪽 위)에서 기계 윗면 위로 비쳐 보이는 자리까지 봄: 높이 h만큼 (+0.25h, −0.4h) 밀림 */const h=Math.max(0,_bx.min.y-m.b.max.y),ox=.25*h,oz=-.4*h;
   const hit=(dx,dz)=>_bx.min.x+dx<m.b.max.x-.01&&_bx.max.x+dx>m.b.min.x+.01&&_bx.min.z+dz<m.b.max.z-.01&&_bx.max.z+dz>m.b.min.z+.01;if(hit(0,0)||hit(ox,oz)){SIGNHITS.push((f+1)+'층 표지('+cxx.toFixed(2)+','+_bx.min.y.toFixed(2)+','+czz.toFixed(2)+') ↔ '+m.g.userData.mach+'('+((m.b.min.x+m.b.max.x)/2).toFixed(2)+','+((m.b.min.z+m.b.max.z)/2).toFixed(2)+')')}}}}
if(SIGNHITS.length)console.warn('welfare 표지판-기계 겹침',SIGNHITS);
LAYS.forEach(mergeLayer);

// ================= 길찾기: 1층(공용 격자) · 2·3층(이 파일 격자 0.25 m) =================
const GRD=()=>window.NAVG;
{const OBS=FAC.obstacles;for(const r of OBF[0])OBS.push(r);
 const stampG=()=>{const g=S.gridP;if(!g)return false;const D=GRD(),GW=D.GW,GH=g.length/GW|0,GX0=D.GX0,GZ0=D.GZ0,CS=D.CS,INF=.35;
  const st=(r,inf)=>{const i0=Math.max(0,Math.ceil((r[0]-inf-GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+inf-GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-inf-GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+inf-GZ0)/CS+1e-6));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>r[0]-inf&&x<r[2]+inf&&z>r[1]-inf&&z<r[3]+inf)g[j*GW+i]=1}};
  for(const r of OBF[0])st(r,INF);
  // 계단실 안(계단 밑·층계참)은 공용 격자에서 막음 — 계단은 이 파일이 걸림
  for(const s of STAIRS)st([s.x0,s.zL0,s.x1,s.zF-.3],.0);
  return true};
 if(!(FAC.navReady&&stampG())){const iv=setInterval(()=>{if(FAC.navReady&&stampG())clearInterval(iv)},16)}}
const GX=-64.2,GZ=28.2,GC=.25,GWn=Math.round((-14.4-GX)/GC)+1,GHn=Math.round((45.6-GZ)/GC)+1;
const NG=[null,new Uint8Array(GWn*GHn),new Uint8Array(GWn*GHn)],NGT=[null,new Uint8Array(GWn*GHn),new Uint8Array(GWn*GHn)];// NG: 0.28 부풀림(길찾기), NGT: 0.1(벽 안으로 밀림 막기)
const inFP=(f,x,z,m)=>{m=m||0;for(const r of FP[f])if(x>=r[0]-m&&x<=r[2]+m&&z>=r[1]-m&&z<=r[3]+m)return true;return false};
const inside2=(f,x,z,e)=>inFP(f,x-e,z-e)&&inFP(f,x+e,z-e)&&inFP(f,x-e,z+e)&&inFP(f,x+e,z+e);// 겹친 사각형 이음매도 안쪽으로 봄
for(const f of [1,2])for(let j=0;j<GHn;j++)for(let i=0;i<GWn;i++){const x=GX+i*GC,z=GZ+j*GC;let a=inside2(f,x,z,.42)?0:1,t=inside2(f,x,z,.22)?0:1;
 if(!a||!t)for(const r of OBF[f]){if(x>r[0]-.28&&x<r[2]+.28&&z>r[1]-.28&&z<r[3]+.28){a=1;if(!r.soft&&x>r[0]-.1&&x<r[2]+.1&&z>r[1]-.1&&z<r[3]+.1){t=1;break}}}
 NG[f][j*GWn+i]=a;NGT[f][j*GWn+i]=t}
const gcell=(x,z)=>[Math.max(0,Math.min(GWn-1,Math.round((x-GX)/GC))),Math.max(0,Math.min(GHn-1,Math.round((z-GZ)/GC)))];
let GDENY=null;// 출입 구역(access.js): 이 사람이 못 들어가는 칸이면 true
function gfree(f,i,j){return !!NG[f]&&i>=0&&j>=0&&i<GWn&&j<GHn&&!NG[f][j*GWn+i]&&!(GDENY&&GDENY(f,GX+i*GC,GZ+j*GC))}
function gnear(f,i,j){if(gfree(f,i,j))return[i,j];for(let r=1;r<14;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]])if(gfree(f,i+di,j+dj))return[i+di,j+dj];return[i,j]}
const AG={g:new Float32Array(GWn*GHn),c:new Int32Array(GWn*GHn),cl:new Uint8Array(GWn*GHn)};
const NB8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function glos(f,a,b){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*2;for(let s=0;s<=n;s++){const i=Math.round(a[0]+(b[0]-a[0])*s/(n||1)),j=Math.round(a[1]+(b[1]-a[1])*s/(n||1));if(!gfree(f,i,j))return false}return true}
function gpath(f,from,to){const s=gnear(f,...gcell(from.x,from.z)),e=gnear(f,...gcell(to.x,to.z));const si=s[1]*GWn+s[0],ei=e[1]*GWn+e[0];
 AG.g.fill(1e9);AG.c.fill(-1);AG.cl.fill(0);AG.g[si]=0;const hp=[[0,si]];const h=k=>{const i=k%GWn,j=k/GWn|0;const dx=Math.abs(i-e[0]),dz=Math.abs(j-e[1]);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const push=(f2,k)=>{hp.push([f2,k]);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
 let found=false,it=0;while(hp.length&&it++<60000){const [,k]=pop();if(AG.cl[k])continue;AG.cl[k]=1;if(k===ei){found=true;break}const i=k%GWn,j=k/GWn|0;
  for(const [di,dj,c] of NB8){const ni=i+di,nj=j+dj;if(!gfree(f,ni,nj))continue;if(di&&dj&&(!gfree(f,i+di,j)||!gfree(f,i,j+dj)))continue;const nk=nj*GWn+ni;const ng=AG.g[k]+c;if(ng<AG.g[nk]){AG.g[nk]=ng;AG.c[nk]=k;push(ng+h(nk),nk)}}}
 if(!found)return null;const cells=[];for(let k=ei;k!==-1;k=AG.c[k])cells.push([k%GWn,k/GWn|0]);cells.reverse();
 const smp=[cells[0]];let a=0;for(let b=2;b<cells.length;b++){if(!glos(f,cells[a],cells[b])){smp.push(cells[b-1]);a=b-1}}smp.push(cells[cells.length-1]);
 const pts=smp.slice(1).map(([i,j])=>V(GX+i*GC,LV[f],GZ+j*GC));pts.push(V(to.x,LV[f],to.z));return pts}

// ================= 계단 걷기 점(오른쪽 통행: 오르는 줄·내려가는 줄 1.2 m 떨어짐) =================
const U0=s=>s.x0+1.8,D0=s=>s.x0+.6,U1=s=>s.xm+.6,D1=s=>s.xm+1.8;
function upLeg(s,f){const y=LV[f];return[V(U0(s),y,s.zF),V(U0(s),y+1.8,s.zL1),V(U0(s),y+1.8,s.zL1-.7),V(U1(s),y+1.8,s.zL1-.7),V(U1(s),y+1.8,s.zL1),V(U1(s),y+3.6,s.zF)]}
function dnLeg(s,f){const y=LV[f];return[V(D1(s),y+3.6,s.zF),V(D1(s),y+1.8,s.zL1),V(D1(s),y+1.8,s.zL0+.6),V(D0(s),y+1.8,s.zL0+.6),V(D0(s),y+1.8,s.zL1),V(D0(s),y,s.zF)]}
const DIu=(s,f)=>V(U0(s),LV[f],s.zF+.6),DId=(s,f)=>V(D1(s),LV[f],s.zF+.6),DOu=(s,f)=>V(U1(s),LV[f],s.zF+.8),DOd=(s,f)=>V(D0(s),LV[f],s.zF+.8);
function stairPath(s,a,b){const pts=[];if(b>a){for(let f=a;f<b;f++){pts.push(...upLeg(s,f));if(f+1<b)pts.push(V(U1(s),LV[f+1],s.zF+.35),V(U0(s),LV[f+1],s.zF+.35))}}
 else if(b<a){for(let f=a-1;f>=b;f--){pts.push(...dnLeg(s,f));if(f>b)pts.push(V(D0(s),LV[f],s.zF+1.1),V(D1(s),LV[f],s.zF+1.1))}}return pts}
const JIT=p=>(((p&&p.root?p.root.id:0)*7)%7-3)*.09;
const jx=(v,p,k)=>V(v.x+JIT(p)*(k||1),v.y,v.z+(((p&&p.root?p.root.id:0)*3)%4)*.25*(k||1));/* 사람마다 계단 앞 서는 점을 옆·앞뒤로 흩음(한 점에 몰리지 않게) */
const stairAt=(x,z,m)=>{m=m||.05;for(const s of STAIRS)if(x>s.x0-m&&x<s.x1+m&&z>s.zL0-m&&z<s.zF+m)return s;return null};
const inStairBox=(x,z)=>!!stairAt(x,z);
const inBld=(x,z,m)=>x>BB[0]-(m||0)&&x<BB[2]+(m||0)&&z>BB[1]-(m||0)&&z<BB[3]+(m||0);
// 층 번호: 0 = 1층·바깥, 1·2 = 2·3층, 's' = 계단 위(층 사이)
function levelOf(v){const y=v.y||0;const s=stairAt(v.x,v.z);if(s&&y>.3&&LV.every(l=>Math.abs(y-l)>.06))return 's';if(y<2)return 0;
 if(y>LV[2]-1.2)return inFP(2,v.x,v.z,1.5)?2:0;return inFP(1,v.x,v.z,1.5)?1:0}
function pickStair(lf,tf,from,to){let best=null,bs=1e9;const hi=Math.max(lf,tf);for(const s of STAIRS){if(s.top<hi)continue;const up=tf>lf;const a=up?DIu(s,lf):DId(s,lf),b=up?DOu(s,tf):DOd(s,tf);const sc=Math.hypot(a.x-from.x,a.z-from.z)+Math.hypot(b.x-to.x,b.z-to.z);if(sc<bs){bs=sc;best=s}}return best||STAIRS[0]}
// ================= 움직이기(직선 구간들 — 계단은 높이까지) =================
function blockerAhead(p,pos,ux,uz){let best=null,ba=9;for(const o of PPL){if(o===p||o._hid)continue;const q=o.root.position;if(Math.abs(q.y-pos.y)>.8)continue;const ox=q.x-pos.x,oz=q.z-pos.z;const al=ox*ux+oz*uz;if(ox*ox+oz*oz<.09&&o.root.id<p.root.id){ba=0;best=o;continue}/* 0.3 m 안에 겹치면 번호 큰 쪽이 기다림 */if(al<=.05||al>.7)continue;const lat=ox*uz-oz*ux;if(Math.abs(lat)>.48)continue;if(al<ba){ba=al;best=o}}return best}
function* moveSeq(p,pts,run,stair,cont){const pos=p.root.position;let wait=0;for(let pi=0;pi<pts.length;pi++){const pt=pts[pi];const last=pi===pts.length-1&&!cont;let bestD=1e9,bestT=G.simT;
  while(true){while(G.stop&&!p.exempt){p.v=0;S.play(p,p.carry?'Walk_Carry':'Idle');yield}
   if(stair?!STAIRS.some(t=>pos.x>t.x0-.9&&pos.x<t.x1+.9&&pos.z>t.zL0-.9&&pos.z<t.zF+1.7):Math.abs(pos.y-pt.y)>.6){p.v=0;p.lastMove=0;return false}/* 계단 걷기는 계단실 둘레 안에서만(밖이면 그만 — 엉뚱한 곳에서 높이만 바뀌지 않게) */
   const dx=pt.x-pos.x,dz=pt.z-pos.z,dy=pt.y-pos.y;const hl=Math.hypot(dx,dz),Ld=Math.hypot(hl,stair?dy:0);
   if(Ld<.05){pos.x=pt.x;pos.z=pt.z;pos.y=pt.y;break}if(!last&&Ld<.22)break;
   if(Ld<bestD-.2){bestD=Ld;bestT=G.simT}const ns=G.simT-bestT;if(ns>(stair?12:3)){if(!last)break;if(Ld<1.2||ns>8)break}
   let hard=false;let vT=(p.spd||1.4)*(run?2.0:1)*(stair?.62:1);if(last)vT=Math.min(vT,Math.max(.35,Math.sqrt(6*Ld)));

   let ux=hl>1e-5?dx/hl:0,uz=hl>1e-5?dz/hl:0,side=0;
   if(hl>1e-5){const bl=blockerAhead(p,pos,ux,uz);if(bl){wait+=G.dt;if(stair?wait<6:wait<.7)vT=0;else if(wait<(stair?10:5)){side=1;vT*=.5}}else wait=Math.max(0,wait-G.dt*2)}
   const acc=vT>p.v?2.6:5.5;p.v=Math.max(0,p.v+Math.max(-acc*G.dt,Math.min(acc*G.dt,vT-p.v)));S.gaitAnim(p,run,p.v);
   const s=Math.min(Ld,p.v*G.dt);if(Ld>1e-6){const f=hl/Ld;let mx=ux,mz=uz;if(side){mx=ux-uz*.9;mz=uz+ux*.9;const m=Math.hypot(mx,mz);mx/=m;mz/=m}
    let nx=pos.x+mx*s*f,nz=pos.z+mz*s*f;if(!stair){const lv=levelOf(pos);if((lv===1||lv===2)&&okUpP(p,lv,pos.x,pos.z)&&!okUpP(p,lv,nx,nz)){nx=pos.x+ux*s*f;nz=pos.z+uz*s*f;if(!okUpP(p,lv,nx,nz)){if(okUpP(p,lv,nx,pos.z))nz=pos.z;else if(okUpP(p,lv,pos.x,nz))nx=pos.x;else{nx=pos.x;nz=pos.z;p.v=0;hard=true}}}}
    else if(side){const st=stairAt(pos.x,pos.z,.3);if(st){nx=Math.max(st.x0+.2,Math.min(st.x1-.2,nx))}}
    pos.x=nx;pos.z=nz;pos.y+=stair?dy/Ld*s:0}if(!stair)pos.y=pt.y;
   if(s>1e-5&&hl>.08){const a=Math.atan2(dx,dz);let df=a-p.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));const mx2=G.dt*4.5;p.root.rotation.y+=Math.max(-mx2,Math.min(mx2,df*Math.min(1,G.dt*8)))}
   /* 2026-12-10 바(광수 '검수 일용직이 천천히 걷고 길막'): 다음 걸음이 벽·못 들어가는 칸에 완전히 막히면 예전엔 매 프레임 조금 가속(걷기 모양) → 0으로 되돌림을 끝없이 되풀이해
      2층 식당·배식 줄에서 '제자리 걷기'로 수십 분 서 있었음(일용직 검수 48분, 사장 2.7분, 포장 3분+). → 막힌 동안은 서 있는 모양, 2초 넘게 막히면 이 점을 그만두고 부른 쪽이 길을 다시 찾게 */
   if(hard){p._wfBlk=(p._wfBlk||0)+G.dt;S.play(p,p.carry?'Walk_Carry':'Idle');if(p._wfBlk>2){p._wfBlk=0;p.v=0;if(!last)break;p.lastMove=0;return false}}else p._wfBlk=0;
   p.lastMove=s;p._wfT=G.simT;yield}}
 if(!cont)p.v=0;p.lastMove=0;const e=pts[pts.length-1];return !e||Math.hypot(e.x-pos.x,e.z-pos.z)<(stair?.6:1.2)&&Math.abs(e.y-pos.y)<.5}
function* floorWalk(p,f,to,run){if(!NG[f])return false;const q=p.root.position;const from=!okUp(f,q.x,q.z)&&p._wfOk?p._wfOk:q;const AC=window.ACCESS;let pts;if(AC&&AC.skipUp){const sk=AC.skipUp(p,f,from,to);GDENY=(ff,x,z)=>AC.denyUp(p,ff,x,z,sk)}try{pts=gpath(f,from,to)}finally{GDENY=null}if(!pts)return false;return yield* moveSeq(p,pts,run,false)}
const W_PREV=S.walk;
function* walkWF(p,to,run){if(!to){yield* W_PREV(p,to,run);return}
 const q=p.root.position;const lf=levelOf(q);let lt=levelOf(to);
 if(lf===0&&lt===0){yield* W_PREV(p,to,run);return}
 if(lt==='s'){let bi=0,bd=9;LV.forEach((l,i)=>{const d=Math.abs((to.y||0)-l);if(d<bd){bd=d;bi=i}});lt=bi;to=V(to.x,LV[bi],to.z)}
 p._wf=true;
 try{const tf=lt;let pts,s,f0=lf,upw;
  if(lf==='s'){s=stairAt(q.x,q.z,.3)||STAIRS[0];f0=q.y<LV[1]-.05?0:1;const up=tf>f0;upw=up;const leg=up?upLeg(s,f0):dnLeg(s,f0);let bi=0,bd=1e9;leg.forEach((v,i)=>{const d=v.distanceToSquared(q);if(d<bd){bd=d;bi=i}});pts=leg.slice(bi);
   if(up){if(tf>f0+1)pts.push(V(U1(s),LV[f0+1],s.zF+.35),V(U0(s),LV[f0+1],s.zF+.35),...stairPath(s,f0+1,tf))}else{if(tf<f0)pts.push(V(D0(s),LV[f0],s.zF+1.1),V(D1(s),LV[f0],s.zF+1.1),...stairPath(s,f0,tf))}}
  else{if(lt===lf){yield* floorWalk(p,lf,to,run);return}
   s=pickStair(lf,tf,q,to);upw=tf>lf;const di=jx(upw?DIu(s,lf):DId(s,lf),p,.6);
   if(lf===0){yield* W_PREV(p,di,run);if(Math.hypot(q.x-di.x,q.z-di.z)>1.5||q.y>1){yield* W_PREV(p,di,run);if(Math.hypot(q.x-di.x,q.z-di.z)>1.5||q.y>1)return}}
   else if(!(yield* floorWalk(p,lf,di,run))||Math.hypot(q.x-di.x,q.z-di.z)>1.0)return;
   pts=stairPath(s,lf,tf)}
  if(!(yield* moveSeq(p,pts,run,true,true)))return;
  yield* moveSeq(p,[jx(upw?DOu(s,tf):DOd(s,tf),p,.6)],run,false,!(tf===0&&lt!==0));
  if(tf===0){if(lt===0)yield* W_PREV(p,to,run)}
  else yield* floorWalk(p,tf,to,run)}
 finally{p._wf=false;p.v=0;S.play(p,p.carry?'Walk_Carry':'Idle')}}
S.walk=walkWF;
// 2·3층·계단 사람: crowd.js 겹침 풀기는 1층 기준이라 여기서는 빼고, 같은 층끼리 살살 떼어 놓기 + 벽·가구 안으로 못 들어가게
const UPP=[],FIXLOG=[];
/* 허락 안 된 구역(주방·탈의실·화장실 등) 문간으로 비켜 들어가지 않게: 지금 밖이면 안으로 한 걸음도 안 들어감 */
function okUpP(p,lv,x,z){if(!okUp(lv,x,z))return false;const AC=window.ACCESS;if(!AC||!AC.denyUp)return true;return !AC.denyUp(p,lv,x,z)||AC.denyUp(p,lv,p.root.position.x,p.root.position.z)}
function okUp(lv,x,z){if(x<GX+.15||x>-14.6||z<GZ+.15||z>45.45)return false;const c=gcell(x,z);return !!NGT[lv]&&!NGT[lv][c[1]*GWn+c[0]]}/* 층 격자가 없는 층(1층 등)으로 불리면 false(2-b2: 오류 2건) */
// 계단 마무리: 다른 일이 걷기를 끊어 계단 중간에 선 채 1.5초가 지나면(걷기 중 아님) 가까운 층 계단참까지 계단을 따라 마저 걸어 내려가거나 올라감(순간이동 없음)
const SFIN=new Map();
function stairFinish(o,s){const q=o.root.position;const f0=q.y<LV[1]-.05?0:1;const down=(q.y-LV[f0])<(LV[f0+1]-q.y);const leg=down?dnLeg(s,f0):upLeg(s,f0);let bi=0,bd=1e9;leg.forEach((v,i)=>{const d=v.distanceToSquared(q);if(d<bd){bd=d;bi=i}});
 const pts=leg.slice(bi);const tf=down?f0:f0+1;pts.push(down?DOd(s,tf):DOu(s,tf));return{pts,i:0}}
function stairFinStep(o){let e=SFIN.get(o);const q=o.root.position;const s=stairAt(q.x,q.z,.3);
 if(o._wf&&G.simT-(o._wfT||0)<2||o.pin||o._hid||o.cur==='SitDown'){if(e)SFIN.delete(o);o._sIdle=0;return}/* _wf가 남아 있어도(버려진 걷기) 2초 넘게 안 움직였으면 마무리 */
 if(levelOf(q)!=='s'||!s){if(e){SFIN.delete(o);S.play(o,'Idle')}o._sIdle=0;return}
 if(!e){if((o.lastMove||0)>1e-4&&o._sIdleP&&Math.hypot(q.x-o._sIdleP.x,q.z-o._sIdleP.z)>.01){o._sIdle=0}o._sIdleP=q.clone();o._sIdle=(o._sIdle||0)+G.dt;if(o._sIdle<1.5)return;e=stairFinish(o,s);SFIN.set(o,e)}
 const t=e.pts[e.i];if(!t){SFIN.delete(o);S.play(o,'Idle');return}const dx=t.x-q.x,dy=t.y-q.y,dz=t.z-q.z,L=Math.hypot(dx,dy,dz);const st=Math.min(L,.85*G.dt);
 if(L<.04){e.i++;return}q.x+=dx/L*st;q.y+=dy/L*st;q.z+=dz/L*st;o.v=.85;S.gaitAnim(o,false,.85);const a=Math.atan2(dx,dz);let df=a-o.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));o.root.rotation.y+=df*Math.min(1,G.dt*6)}
// 층 사이 높이 지킴: 건물 안(계단실 둘레 밖)인데 높이가 어느 층 바닥(앉은 높이 0.6까지 포함)도 아니면 — 다른 코드(1층 의자에 앉기 등)가 2층 사람 높이를 서서히 내리는 경우 — 마지막 바른 층 높이로 둠(아래층으로 빠지지 않게)
const nearStair=(x,z)=>STAIRS.some(t=>x>t.x0-1&&x<t.x1+1&&z>t.zL0-1&&z<t.zF+1.8);const HOLD=[];
function floorHold(o){const q=o.root.position;if(q.y<.5||!inBld(q.x,q.z,.3)||nearStair(q.x,q.z)){o._lgY=null;return}
 const ok=LV.some(l=>q.y>l-.06&&q.y<l+.62);if(ok){let k=0;for(let i=0;i<3;i++)if(q.y>LV[i]-.06)k=i;o._lgY=LV[k];return}
 if(o._lgY!=null&&o._lgY>q.y){if(HOLD.length<30)HOLD.push((o.name||'?')+' '+q.x.toFixed(1)+','+q.y.toFixed(2)+','+q.z.toFixed(1)+' t'+(G.t|0));q.y=o._lgY}}
function clampStep(){UPP.length=0;const CR=window.CROWD;for(const o of PPL)floorHold(o);
 for(const o of PPL){const q=o.root.position;const inside=q.y>2.2?inBld(q.x,q.z,1.5):inStairBox(q.x,q.z)&&q.y>.3;
  if(inside){if(!o._wfEx&&CR&&CR.exempt&&!CR.isExempt(o)){CR.exempt(o,true);o._wfEx=true}UPP.push(o)}else{if(o._wfEx&&CR){CR.exempt(o,false);o._wfEx=false}o._wfOk=null}}
 // 벽 건너뛰기 막기: 2·3층에서 한 프레임에 벽(막힌 칸)이나 허락 안 된 구역 문턱을 건너면(다른 코드가 1층 길로 옮김 등) 바로 전 자리로 되돌림
 const AC=window.ACCESS;
 for(const o of UPP){const q=o.root.position;const lv=levelOf(q);if((lv!==1&&lv!==2)||o._hid||o.pin||o.cur==='SitDown'||nearStair(q.x,q.z)){o._lp=null;continue}/* 의자에 앉으러 들어가는 마지막 한 걸음(pin)은 빼고 */const lp=o._lp;
  if(lp&&lp.f===lv&&(Math.abs(lp.x-q.x)>.02||Math.abs(lp.z-q.z)>.02)){const d=Math.hypot(q.x-lp.x,q.z-lp.z),n=Math.ceil(d/.1);let bad=false;
   for(let k=1;k<=n&&!bad;k++){const x=lp.x+(q.x-lp.x)*k/n,z=lp.z+(q.z-lp.z)*k/n;if(!okUp(lv,x,z)&&okUp(lv,lp.x,lp.z))bad=true}
   if(!bad&&AC&&AC.denyUp&&AC.denyUp(o,lv,q.x,q.z)&&!AC.denyUp(o,lv,lp.x,lp.z))bad=true;
   if(bad){if(HOLD.length<30)HOLD.push('벽 '+(o.name||'?')+' '+q.x.toFixed(1)+','+q.z.toFixed(1)+' t'+(G.t|0));q.x=lp.x;q.z=lp.z}}
  o._lp={x:q.x,z:q.z,f:lv}}
 for(let a=0;a<UPP.length;a++){const A=UPP[a],qa=A.root.position;if(A._hid||A.pin||inStairBox(qa.x,qa.z))continue;const la=levelOf(qa);if(la!==1&&la!==2)continue;
  for(let b=a+1;b<UPP.length;b++){const Bo=UPP[b],qb=Bo.root.position;if(Bo._hid||Bo.pin||Math.abs(qa.y-qb.y)>.5||inStairBox(qb.x,qb.z))continue;let dx=qb.x-qa.x,dz=qb.z-qa.z;const d=Math.hypot(dx,dz);if(d>=SEP)continue;
   if(d<1e-4){dx=1;dz=0}else{dx/=d;dz/=d}const g=Math.min(.04,(SEP-d)/2);const sa=A.cur==='SitDown'?0:1,sb=Bo.cur==='SitDown'?0:1;
   if(sa&&okUpP(A,la,qa.x-dx*g,qa.z-dz*g)){qa.x-=dx*g;qa.z-=dz*g}if(sb&&okUpP(Bo,la,qb.x+dx*g,qb.z+dz*g)){qb.x+=dx*g;qb.z+=dz*g}}}
 for(const o of UPP){const q=o.root.position;
  if(o.pin||o._hid||o.cur==='SitDown'||o.cur==='StandUp')continue;const lv=levelOf(q);const st=stairAt(q.x,q.z);
  if(lv==='s'&&st){stairFinStep(o);q.x=Math.max(st.x0+.18,Math.min(st.x1-.18,q.x));q.z=Math.max(st.zL0+.15,Math.min(st.zF+.3,q.z));o._wfOk=null;continue}else if(SFIN.has(o))stairFinStep(o);
  if(lv!==1&&lv!==2)continue;const bad=!okUp(lv,q.x,q.z);
  if(bad&&(o._fixT||0)<G.simT-2){o._fixT=G.simT;if(FIXLOG.length>=40)FIXLOG.shift();FIXLOG.push((o.name||'?')+' '+q.x.toFixed(1)+','+q.y.toFixed(1)+','+q.z.toFixed(1)+(o._wfOk?' ok '+o._wfOk.x.toFixed(1)+','+o._wfOk.z.toFixed(1):' -')+' t'+(G.t|0)+' '+(o.cur||'')+' '+(o._wf?'wf':'')+' '+(o.override?'ov':''))}
  if(bad){if(o._wfOk){if(okUp(lv,q.x,o._wfOk.z))q.z=o._wfOk.z;else if(okUp(lv,o._wfOk.x,q.z))q.x=o._wfOk.x;else{q.x=o._wfOk.x;q.z=o._wfOk.z}}else{let bx=null,bz=0;for(let r=.1;r<=1.0&&bx===null;r+=.1)for(let k=0;k<12;k++){const a=k/12*PI*2,x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r;if(okUp(lv,x,z)){bx=x;bz=z;break}}if(bx!==null){const dx=bx-q.x,dz=bz-q.z,d=Math.hypot(dx,dz),stp=Math.min(d,G.dt+.02);q.x+=dx/d*stp;q.z+=dz/d*stp}}}
  if(okUp(lv,q.x,q.z))(o._wfOk||(o._wfOk=new THREE.Vector3())).copy(q)}}

// ================= 층 보기: 공용 floorview.js(window.FLOORVIEW)에 등록 =================
const FLOORVIEW=window.FLOORVIEW;
// 2026-12-10 C_patch8(부장 평가 ①): 고른 층보다 위층은 완전히 숨김(전엔 4%로 남아 뿌옇게 겹침), 고른 층의 1.2 m 위 벽·유리·등은 잘라 냄(전엔 12%).
//   방 이름 표지('lab' 묶음)는 고른 층에서도 남음 — 잘린 벽 위에서도 방 구분. 전체(null) = 지붕만 숨김(맨 위층 안이 보임, 그대로).
const GHOST=0,UPOP=0;
function applyK(k){for(const Ly of LAYS){let t=1;if(Ly.kind==='roof')t=0;/* 지붕은 늘 안 보임(광수 2026-12-10: 1공장·사무동처럼 위에서 안이 보이게) */else if(k!=null){if(Ly.f>k)t=GHOST;else if(Ly.f===k&&Ly.kind==='up')t=UPOP}Ly.target=t}}
// 위층 물건 숨기기(공통, C_patch8): 다른 파일이 복지관 위층에 둔 모든 물건(kitchen.js 국·국자·도마·채소·식판, 앞으로 새로 만드는 물건도)을
//  층 그룹에 따로 등록하지 않아도 '높이'로 판정해 숨김. 장면 전체를 60프레임마다 훑어 복지관 안(xz) 그릴 것(메시·점·선·스프라이트)의 실제 가운데 높이를 보고,
//  고른 층 천장(층 바닥 + 3.3 m)보다 위면 숨김 → 5프레임마다 다시 적용(다른 코드가 다시 보이게 해도 곧 숨음). 사람(층 보기가 따로)·빛·카메라·복지관 묶음·문은 뺌.
//  넓게 퍼진 것(반지름 6 m 넘는 공용 입자 묶음 등)은 판정하지 않음.
const EXH=new Map();let exF=0,exK=-9;const _wp=new THREE.Vector3();const DOORPV=new Set();const CAND=[];const HIDEM=1<<31;/* 숨김 = 그리기 층(layers)을 31번으로 — 다른 코드가 visible을 매 프레임 켜도(식판 카트 등) 안 그려짐 */
const hideO=o=>{if(!EXH.has(o)){EXH.set(o,o.layers.mask);o.layers.mask=HIDEM}},showO=o=>{const m=EXH.get(o);if(m!==undefined){o.layers.mask=m;EXH.delete(o)}};
function extraHide(k){exF++;if(k==null){if(EXH.size)for(const o of [...EXH.keys()])showO(o);exK=-9;return}
 let reb=false;if(exK!==k||exF%60===0){reb=true;exK=k;if(!DOORPV.size)DOORS.forEach(d=>DOORPV.add(d.pv));const pp=new Set(PPL.map(o=>o.root));CAND.length=0;
  const walk=o=>{if(o===OUTG||pp.has(o)||DOORPV.has(o)||o.isLight||o.isCamera||o.userData.fvKeep)return;
   if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&!o.isInstancedMesh){const g=o.geometry;let r=0;if(g){if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;_wp.copy(bs.center).applyMatrix4(o.matrixWorld);r=bs.radius}else o.getWorldPosition(_wp);
    if(r<6&&inBld(_wp.x,_wp.z,.3)&&_wp.y>1.2)CAND.push(o)}for(const c of o.children)walk(c)};scene.updateMatrixWorld();for(const c of scene.children)walk(c);
  const cs=new Set(CAND);for(const o of [...EXH.keys()])if(!cs.has(o))showO(o)}
 if(exF%5&&!reb)return;const yl=LV[k]+FH-.3;
 for(const o of CAND){const g=o.geometry;if(g&&g.boundingSphere)_wp.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);else o.getWorldPosition(_wp);if(_wp.y>yl&&inBld(_wp.x,_wp.z,.3))hideO(o);else showO(o)}}
const WF=FLOORVIEW.register({id:'welfare',name:'복지관',rect:BB,near:9,floors:['1층','2층','3층'],apply:k=>{applyK(k);try{extraHide(k)}catch(e){if(!extraHide._e){extraHide._e=1;console.warn('extraHide',e)}}},behind:[-33.5,22.5,-8,35.3],
 floorOf:o=>{const q=o.root.position;if(!inBld(q.x,q.z,.2))return -1;if(q.y<1.9)return 0;return q.y>LV[2]-1.5?2:1}});
let fT=performance.now();function fadeStep(){const now=performance.now(),k=Math.min(1,(now-fT)/1000*7);fT=now;for(const Ly of LAYS){const d=Ly.target-Ly.cur;if(Math.abs(d)<.004){if(Ly.cur===Ly.target)continue;Ly.cur=Ly.target}else Ly.cur+=d*Math.max(k,.04);const c=Ly.cur,solid=c>.985;
  for(const m of Ly.mats){m.opacity=m.userData.op0*c;const tr=!solid||m.userData.op0<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.depthWrite=solid?m.userData.dw0:false}
  for(const me of Ly.meshes){me.visible=c>.01;me.castShadow=solid&&me.userData.sh0}for(const d2 of Ly.dyn)d2.visible=c>.01}}
// ================= 매 프레임(그리기 직전) =================
{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);try{people();doorStep();clampStep();fadeStep()}catch(e){if(!sc._wfE){sc._wfE=1;console.warn('welfare',e)}}}}

// ================= 시설 위치(FAC): 점심 → 2층 식당, 탈의·샤워 → 1층, 교육 → 3층 =================
const L1=LV[1],L2=LV[2];
// 줄: 맨 앞 = 셋째 칸 동쪽 끝(식판 선반 앞으로 나가는 틈 옆) → 셋째 칸 서쪽 → 둘째 칸 동쪽으로 → 첫째 칸 서쪽 끝(꼬리, 서쪽 입구)
const QPTS=[H(-32.4,L1,32.75),...[-33.1,-33.8,-34.5].map(x=>H(x,L1,32.75)),...[-34.8,-34.1,-33.4,-32.7,-32.0].map(x=>H(x,L1,31.25)),...[-32.0,-32.7,-33.4,-34.1,-34.8].map(x=>H(x,L1,29.6))];
for(let i=1;i<QPTS.length;i++){const a=QPTS[i],b=QPTS[i-1];a.f=Math.atan2(b.x-a.x,b.z-a.z)}QPTS[0].f=PI/2;
const OLD=FAC.cafe||{};
FAC.cafe={anc:ANC,door:H(-56.4,L1,38.4),/* '식당 문' 자리 = 밥 먹고 잡담하는 곳(서쪽 정수기 앞 빈 곳) — 주 통로를 막지 않게 */queue:QPTS,tray:H(-31.75,L1,34.35,N),serve:SV.map(x=>H(x,L1,34.5,SO)),seats:SEATS,tables:TABLES,trayReturn:H(-34.75,L1,41.0,N),
 kitchen:[...SV.map(x=>H(x,L1,36.15,N)),H(-29.9,L1,37.1,N),H(-27.2,L1,37.1,N),H(-26.1,L1,37.1,N),H(-23.95,L1,38.95,SO),H(-28.0,L1,39.15,N),H(-34.8,L1,39.3,N)],
 // 식자재 냉장차(kitchen.js)·음식물 수거차(collect.js)는 출입동 식자재 보관실(옛 주방) 문으로 그대로 옴 — 2층 주방과는 짐 승강기·검수 통로로 이어짐
 kitchenDoor:OLD.kitchenDoor||P(-8.5,31.55),kitchenOut:OLD.kitchenOut||P(-7.6,31.55),foodWaste:OLD.foodWaste||P(-7.35,29.8,L),
 passDoor:H(-22.4,L1,42.0),passIn:H(-21.6,L1,39.6),passOut:H(-21.4,L1,43.8),nutri:H(-23.6,L1,36.75,N),water:H(-35.7,L1,29.4,N),
 trayLanes:[{front:H(-35.1,L1,41.0),dir:V(1,0,0)},{front:H(-35.1,L1,41.85),dir:V(1,0,0)}],cookRoom:[H(-27.9,L1,41.6,N),H(-26.9,L1,41.6,N),H(-25.9,L1,41.6,N),H(-25.6,L1,42.5,L)],hygiene:H(-30.2,L1,41.5,L),nutriSeat:H(-23.6,L1,36.8,N),cookBench:[-27.05,-26.6,-26.15].map(x=>H(x,L1,42.35,N)),/* 앉는 자리(의자·긴 의자 한가운데, 바라보는 쪽) */
 freight:{f2:H(-18.1,L1,36.3,R),f1:H(-13.9,0,36.85,L),car:ELEV[2]},slopBox:H(-18.95,L1,36.35,SO),
 welfare:true,floor:1,stage:H(-40.6,L1,33.9)};
FAC.locker={door:P(-22.4,38.9,L),doorOut:P(-21.6,38.9),doorIn:P(-23.2,38.9),
 spots:[...[-30.2,-29.3,-28.4,-27.5,-26.6,-25.7,-24.8,-23.9,-23.0].map(x=>P(x,36.55,N)),...[-29.6,-28.7,-27.8,-26.9,-26.0,-25.1].map(x=>P(x,37.42,SO)),...[-29.6,-28.7,-27.8,-26.9,-26.0,-25.1].map(x=>P(x,39.1,N))],
 bench:[P(-30.45,39.25,R),P(-30.45,39.95,R)],lockers:LOCKERS.M};
FAC.lockerF={door:P(-25.0,44.1,L),doorOut:P(-24.3,44.1),doorIn:P(-25.7,44.1),
 spots:[...[-29.3,-28.4,-27.5,-26.6,-25.7].map(x=>P(x,42.75,N)),P(-29.9,43.5,L)],
 bench:[P(-29.4,43.35,SO),P(-28.6,43.35,SO)],lockers:LOCKERS.F};
FAC.shower={door:P(-27.9,39.9,SO),booths:BOOTH.M.map(v=>v.clone()),boothIn:BOOTH.M};
FAC.showerF={door:P(-29.3,43.8,SO),booths:BOOTH.F.map(v=>v.clone()),boothIn:BOOTH.F};
FAC.locker.F=FAC.lockerF;FAC.shower.F=FAC.showerF;
// 화장실(FAC.toilets): 1층 서쪽 받침 남·여, 2층 서쪽 남·여, 3층 남·여(장애인 겸용) — 1층 동쪽은 링크 문 너머 출입동 화장실(약 10 m)
{const T=(sx,label,dx,y,dz,dOut,dIn,st,stIn,ur,sk,extra)=>Object.assign({sex:sx,label,door:H(dx,y,dz),doorOut:H(dOut[0],y,dOut[1]),doorIn:H(dIn[0],y,dIn[1]),stalls:st,stallIn:stIn,urinals:ur,sinks:sk},extra||{});
 FAC.toiletW1M=T('M','복지관 1층 서쪽',-57.25,0,43.0,[-57.25,42.3],[-57.25,43.6],[H(-57.7,0,44.2,SO)],[H(-57.7,0,44.75,N)],[H(-56.6,0,44.7,SO),H(-55.95,0,44.7,SO)],[H(-57.8,0,43.9,L)]);
 FAC.toiletW1F=T('F','복지관 1층 서쪽',-53.35,0,43.0,[-53.35,42.3],[-53.35,43.6],[H(-54.6,0,44.2,SO),H(-53.3,0,44.2,SO)],[H(-54.6,0,44.75,N),H(-53.3,0,44.75,N)],[],[H(-52.75,0,43.7,R)]);
 FAC.toiletW2M=T('M','복지관 2층',-56.9,L1,43.0,[-56.9,43.7],[-56.9,42.3],[H(-58.0,L1,41.1,N),H(-57.0,L1,41.1,N)],[H(-58.0,L1,40.6,SO),H(-57.0,L1,40.6,SO)],[H(-56.4,L1,40.5,N),H(-55.9,L1,40.5,N)],[H(-57.95,L1,41.9,L)]);
 FAC.toiletW2F=T('F','복지관 2층',-53.3,L1,43.0,[-53.3,43.7],[-53.3,42.3],[-55.0,-54.0,-53.0].map(x=>H(x,L1,41.1,N)),[-55.0,-54.0,-53.0].map(x=>H(x,L1,40.6,SO)),[],[H(-52.85,L1,41.9,R)]);
 FAC.toiletW3F=T('F','복지관 3층(장애인 겸용)',-27.2,L2,39.2,[-26.4,39.2],[-27.9,39.2],[H(-29.6,L2,39.2,L)],[H(-30.0,L2,39.2,R)],[],[H(-27.9,L2,38.5,N)],{id:'acc'});
 FAC.toiletW3M=T('M','복지관 3층(장애인 겸용)',-27.2,L2,41.7,[-26.4,41.7],[-27.9,41.7],[H(-29.6,L2,41.8,L)],[H(-30.0,L2,41.8,R)],[H(-28.8,L2,42.5,SO)],[H(-27.9,L2,41.0,N)]);
 FAC.toiletAcc=FAC.toiletW3F;FAC.toiletWM=FAC.toiletW2M;FAC.toiletWF=FAC.toiletW2F;/* 청소원 일정(kitchen.js)이 부르는 이름 */
 const ADD=[FAC.toiletW1M,FAC.toiletW1F,FAC.toiletW2M,FAC.toiletW2F,FAC.toiletW3M,FAC.toiletW3F];
 if(Array.isArray(FAC.toilets)){for(const t of ADD)if(FAC.toilets.indexOf(t)<0)FAC.toilets.push(t)}else FAC.toilets=ADD.slice()}
// 정기 안전보건교육(edu.js) → 3층 교육장
FAC.meeting={door:H(-32.7,L2,43.0,N),doorOut:H(-32.7,L2,43.7),doorIn:H(-32.7,L2,42.3),seats:MEET.seats,speaker:H(-35.35,L2,40.2,R),aud:H(-32.8,L2,39.0),screen:H(-35.8,L2,38.9),welfare:true};
// 보행자 출입문 → 신관 동쪽 보행로(청소원 쓸기 길)
FAC.walk=[P(-13.6,45.0),P(-13.6,40.0),P(-13.3,38.3)];
// 안전모 걸이: 1층 링크 로비(3단) — 출근: 탈의실 → 링크 로비 걸이에서 안전모 → 출입동 → TBM
if(FAC.ppe){FAC.ppe.helmetHooks.length=0;HOOKS.slice(0,72).forEach((h,i)=>{h.no=i+1;FAC.ppe.helmetHooks.push(h)})}
// ================= 공개 =================
window.WELFARE={floorBase:q=>{if(!inBld(q.x,q.z,.3))return 0;for(let i=2;i>=1;i--)if(q.y>LV[i]-.3)return LV[i];return 0},signHits:SIGNHITS,anc:ANC,fixLog:FIXLOG,holdLog:HOLD,rect:BB,FP,LV,STAIRS,ELEV,levelOf,gpath,stairPath,DIu,DId,DOu,DOd,inFP,okUp,NG,NGT,grid:{GX,GZ,GC,GWn,GHn},LAYS,DOORS,view:WF,
 seats:SEATS.length,lockers:{M:LOCKERS.M.length,F:LOCKERS.F.length},hooks:HOOKS.length,meetingSeats:MEET.seats.length,
 DI:[DIu(STAIRS[0],0),DIu(STAIRS[0],1),DIu(STAIRS[0],2)],
 area:{f1:FP[0].reduce((a,r)=>a+(r[2]-r[0])*(r[3]-r[1]),0),f2:FP[1].reduce((a,r)=>a+(r[2]-r[0])*(r[3]-r[1]),0),f3:FP[2].reduce((a,r)=>a+(r[2]-r[0])*(r[3]-r[1]),0)}};
})();
