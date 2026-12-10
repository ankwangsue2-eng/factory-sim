// 사무동 화장실 (officewc.js) — facilities.js 다음, life.js 앞에 불러옴
// 사무동(x -46~-34, z 25~39) 남쪽에 화장실동을 덧붙임: x -41.5~-34, z 39~43.6
//  · 사장실 동쪽을 1.5m 떼어 복도(x -41.5~-40, z 33~39) → 사무실에서 복도로 들어가 화장실동 홀(z 39~42.6)로
//  · 남자(z 39~41.3): 칸 2·소변기 2·세면대 2(거울)·핸드드라이어·종이타월 / 여자(z 41.3~43.6): 칸 2(위생용품함)·세면대 2(거울)·핸드드라이어
//  · 청소용구함(홀 남쪽 끝, x -41.5~-40, z 42.6~43.6)
// FAC.toilets에 남(toiletM3)·여(toiletF3) 추가(.sex, .office, .label) → life.js pickToilet(FAC.nearestToilet)로 사무직이 씀
(function(){
const S=window.SIM,FAC=window.FAC;if(!S||!FAC||!FAC.kit)return;
const K=FAC.kit,THREE=S.THREE,PI=Math.PI,scene=S.scene;
const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
const L=-PI/2,R=PI/2,N=PI,Sth=0;

// ================= 위치 =================
const X0=-41.5,X1=-34,Z0=39,Z1=43.6,XP=-40.0,ZP=41.3,ZC=42.6; // XP: 홀|화장실 칸막이, ZP: 남|여 칸막이, ZC: 청소용구함 벽
const DM=[39.15,40.35],DF=[41.55,42.75]; // 화장실 문틈(x=-40 벽)
const mSt=[39.625,40.695],fSt=[41.91,42.99];// 칸 가운데 z
FAC.toiletM3={door:P(XP,39.5),doorOut:P(-40.75,39.5),doorIn:P(-39.4,39.6),
 stalls:mSt.map(z=>P(-36.0,z,R)),stallIn:mSt.map(z=>P(-34.75,z,L)),
 urinals:[P(-37.8,39.9,N),P(-37.05,39.9,N)],
 sinks:[P(-39.35,40.15,Sth),P(-38.65,40.15,Sth)],
 sex:'M',office:true,label:'사무동'};
FAC.toiletF3={door:P(XP,42.0),doorOut:P(-40.75,41.9),doorIn:P(-39.4,42.2),
 stalls:fSt.map(z=>P(-36.0,z,R)),stallIn:fSt.map(z=>P(-34.75,z,L)),
 urinals:[],
 sinks:[P(-38.25,42.42,N),P(-37.55,42.42,N)],
 sex:'F',office:true,label:'사무동'};
FAC.officeWC={x0:X0,x1:X1,z0:Z0,z1:Z1,corridor:[P(-40.75,32.4),P(-40.75,33.0),P(-40.75,36.0),P(-40.75,39.0)],closet:P(-40.75,42.1,Sth)};
if(Array.isArray(FAC.toilets)&&FAC.toilets.indexOf(FAC.toiletM3)<0)FAC.toilets.push(FAC.toiletM3,FAC.toiletF3);
// 가장 가까운 화장실: 사무동 화장실은 사무동 밖에서는 사무동 출입문을 거쳐 가는 거리로 셈(공장·흡연장 사람이 담 너머로 고르지 않게)
{const OB={x0:-46.2,x1:-33.8,z0:24.8,z1:43.8},ENT=P(-33.4,29.2);const inOff=p=>p.x>OB.x0&&p.x<OB.x1&&p.z>OB.z0&&p.z<OB.z1;
 const dd=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 FAC.nearestToilet=(pos,sex)=>{let best=null,bd=1e9;for(const t of FAC.toilets){if(sex&&t.sex!==sex)continue;const d=t.office&&!inOff(pos)?dd(pos,ENT)+dd(ENT,t.door):dd(pos,t.door);if(d<bd){bd=d;best=t}}return best}}

// ================= 사무동 안: 사장실 동쪽 복도 + 벽 고치기 =================
const wallC='#eceff1',wallM=S.M(wallC);
// 옛 벽 숨김: z=33 가운데 벽(x -42.8~-37.8), z=39 바깥벽(x -46~-34)
function findBox(w,h,x,y,z){return scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.geometry.parameters.width-w)<.01&&Math.abs(o.geometry.parameters.height-h)<.01&&Math.abs(o.position.x-x)<.05&&Math.abs(o.position.z-z)<.05&&Math.abs(o.position.y-y)<.05)}
{const a=findBox(5,1.2,-40.3,.8,33);if(a)a.visible=false;const b=findBox(12,2.4,-40,1.4,39);if(b){b.visible=false;b.userData.wcHidden=true}}
// 새 벽(사무동 벽과 같은 모양: 두께 .18, 높이 1.2 잘린 벽)
function owall(x1,z1,x2,z2,h=1.2){const Lw=Math.hypot(x2-x1,z2-z1);const b=S.box(Lw,h,.18,0,(x1+x2)/2,h/2+.2,(z1+z2)/2,scene,wallM);b.rotation.y=-Math.atan2(z2-z1,x2-x1);b.castShadow=true;b.receiveShadow=true;
 K.ob(Math.min(x1,x2)-(z1===z2?0:.09),Math.min(z1,z2)-(z1===z2?.09:0),Math.max(x1,x2)+(z1===z2?0:.09),Math.max(z1,z2)+(z1===z2?.09:0));return b}
owall(-42.8,33,-41.5,33);owall(-40.0,33,-37.8,33);// 복도 입구(x -41.4~-40.1)
owall(X0,33,X0,39);// 복도 서쪽 벽(사장실 쪽)
owall(-46,39,X0,39);owall(XP,39,-34,39);// z=39 벽(복도 끝은 화장실동 홀로 열림)
// 사무실 칸막이: 책상 4개 아래 회색 타일 카펫(x -45.8~-38.6, z 25.2~32.8)의 출입문 쪽 끝(x -38.6)을 따라 — 출입문에서 책상이 안 보이게
// 아래 1.2m 벽 + 위 반투명(불투명 유리) 띠(1.4~2.0m). 남쪽 끝(z 31.5~32.9)은 들어가는 통로로 비움(책상·사장실·화장실 복도로)
const PART={x:-38.6,z0:25.09,z1:31.5};
{owall(PART.x,PART.z0,PART.x,PART.z1);const fr=new THREE.MeshStandardMaterial({color:'#e3edf1',roughness:.3,transparent:true,opacity:.72});
 const L2=PART.z1-PART.z0,zc=(PART.z0+PART.z1)/2;S.box(.05,.6,L2,0,PART.x,1.7,zc,scene,fr);
 const alu=S.M('#b9c1c8',{metalness:.6,roughness:.35});S.box(.08,.04,L2,0,PART.x,2.02,zc,scene,alu);S.box(.08,.8,.06,0,PART.x,1.6,PART.z1-.03,scene,alu)}

// ================= 화장실동 모형 =================
const n0=K.ROOT.children.length;const M=K.M,F=K.F,WT=K.WT,FY=K.FY,BX=K.BX,B=K.B,C=K.C,G=K.G;
const CUT=1.2,TH=.14,outM=K.std(wallC,.8,.05),tileW=WT.wallTile;
// 벽(덮개 없이 사무동처럼). m2: 안쪽 면 타일(바깥벽용)
function wl(x0,z0,x1,z1,m,noOb){let a,b;if(Math.abs(z1-z0)<1e-6){a=[Math.min(x0,x1),z0-TH/2];b=[Math.max(x0,x1),z0+TH/2]}else{a=[x0-TH/2,Math.min(z0,z1)];b=[x0+TH/2,Math.max(z0,z1)]}
 BX(a[0],FY,a[1],b[0],FY+CUT,b[1],m);if(!noOb)K.ob(a[0],a[1],b[0],b[1])}
function wlGaps(axis,fixed,from,to,gaps,m){let s=from;gaps.forEach(([a,b])=>{if(a>s)axis==='x'?wl(s,fixed,a,fixed,m):wl(fixed,s,fixed,a,m);s=b});if(to>s)axis==='x'?wl(s,fixed,to,fixed,m):wl(fixed,s,fixed,to,m)}
// 기초·바닥
BX(X0-.1,-.2,Z0,X1+.1,FY,Z1+.1,M.conc);
BX(XP+.07,FY,Z0+.09,X1-.07,FY+.008,Z1-.07,F.tileG);// 남·여 화장실 바닥 타일
BX(X0+.07,FY,Z0+.09,XP-.07,FY+.008,ZC-.07,F.corr);// 홀
BX(X0+.07,FY,ZC+.07,XP-.07,FY+.008,Z1-.07,F.tileG);// 청소용구함
// 바깥벽(서·남·동) + 안쪽 타일 면
wl(X0,Z0,X0,Z1+.07,outM);wl(X0-.07,Z1,X1+.07,Z1,outM);wl(X1,Z0,X1,Z1+.07,outM);
BX(XP+.07,FY,Z1-.09,X1-.07,FY+CUT,Z1-.07,tileW);BX(X1-.09,FY,Z0+.09,X1-.07,FY+CUT,Z1-.07,tileW);// 화장실 안쪽 면
BX(XP+.07,FY,Z0+.09,X1-.07,FY+CUT,Z0+.11,tileW);// z=39 벽 안쪽(남자 화장실) 타일
// 칸막이: 홀|화장실(문 2), 남|여, 청소용구함
wlGaps('z',XP,Z0+.09,Z1-.07,[DM,DF],tileW);
wl(XP+.07,ZP,X1-.07,ZP,tileW);
wlGaps('x',ZC,X0+.07,XP-.07,[[-41.25,-40.3]],outM);K.ob(-41.25,ZC-.07,-40.3,ZC+.07);// 청소용구함 문틈(닫힌 문)
// 문틀·문
K.frame('z',XP,DM[0],DM[1]);K.frame('z',XP,DF[0],DF[1]);K.frame('x',ZC,-41.25,-40.3);
const dyn=[];
dyn.push(K.door(XP,DM[0]+.02,+(DM[1]-DM[0]-.04).toFixed(3),-PI/2,-PI/2+1.45,2.05,M.doorL,{sign:K.wcSign(0),sw:.24,signSide:-1,r:1.1}));
dyn.push(K.door(XP,DF[0]+.02,+(DF[1]-DF[0]-.04).toFixed(3),-PI/2,-PI/2+1.45,2.05,M.doorL,{sign:K.wcSign(1),sw:.24,signSide:-1,r:1.1}));
// 청소용구함 문(늘 닫힘 — 움직이지 않음)
{const g=G(-40.775,ZC,0);B(.9,2.0,.04,M.doorL,0,FY+1.0,0,g);B(.03,.14,.05,M.chrome,.36,FY+1.0,-.03,g);
 const pm=K.plateSign('청소용구함','#546e7a','#fff',320,90);K.plane(.4,.11,pm,0,FY+1.55,-.025,g,PI)}
// 문 옆 돌출 표지(홀에서 보임, 양면)
[[DM,0],[DF,1]].forEach(([d,fem])=>{const g=G(XP-.07,d[1]+.12,0,K.ROOT,FY+1.2);B(.02,.3,.02,M.frame,0,.15,0,g);const m=K.wcSign(fem);
 K.plane(.3,.39,m,-.17,.3,.006,g,0);K.plane(.3,.39,m,-.17,.3,-.006,g,PI)});
// 남자 화장실 -----
{const st=K.stalls(0,ZP-.07-(Z0+.09),0,1.45,2,-PI/2,M.stallM,X1-.07,Z0+.09);
 st.res.forEach(r=>dyn.push(K.door(X1-.07-1.45,Z0+.09+r.a,+r.dw.toFixed(3),-PI/2,-PI/2+1.35,1.75,M.stallM,{lift:.12,r:.85})));K.ob(X1-.07-1.47,Z0+.09,X1-.07,ZP-.07);
 [-37.8,-37.05].forEach(x=>{K.urinal(x,Z0+.09,0);K.ob(x-.19,Z0+.09,x+.19,Z0+.45)});K.urinalDiv(-37.425,Z0+.09,0);
 K.sinkRow(-39.7,ZP-.07,-38.3,ZP-.07,2,PI);K.ob(-39.7,ZP-.62,-38.3,ZP-.07);
 B(.28,.32,.2,M.white,-37.6,FY+1.2,ZP-.17);B(.18,.04,.06,M.dark,-37.6,FY+1.03,ZP-.23);// 핸드드라이어
 B(.3,.38,.12,M.greyL,-38.08,FY+1.32,ZP-.13);B(.2,.02,.02,M.white,-38.08,FY+1.12,ZP-.2);// 종이타월
 C(.16,.14,.45,M.greyL,-38.08,FY+.23,ZP-.25);K.ob(-38.26,ZP-.43,-37.9,ZP-.07);// 휴지통
 K.plane(.2,.2,M.dark,-38.5,FY+.012,39.75,K.ROOT,0,-PI/2)}// 바닥 배수구
// 여자 화장실 -----
{const st=K.stalls(0,Z1-.07-(ZP+.07),0,1.45,2,-PI/2,M.stallF,X1-.07,ZP+.07);
 st.res.forEach(r=>dyn.push(K.door(X1-.07-1.45,ZP+.07+r.a,+r.dw.toFixed(3),-PI/2,-PI/2+1.35,1.75,M.stallF,{lift:.12,r:.85})));K.ob(X1-.07-1.47,ZP+.07,X1-.07,Z1-.07);
 fSt.forEach(z=>C(.1,.1,.3,M.white,-34.35,FY+.15,z+.33));// 위생용품 수거함
 K.sinkRow(-38.6,ZP+.07,-37.2,ZP+.07,2,0);K.ob(-38.6,ZP+.07,-37.2,ZP+.62);
 B(.28,.32,.2,M.white,-38.7,FY+1.2,Z1-.17);B(.18,.04,.06,M.dark,-38.7,FY+1.03,Z1-.23);// 핸드드라이어
 B(.3,.38,.12,M.greyL,-38.2,FY+1.32,Z1-.13);B(.2,.02,.02,M.white,-38.2,FY+1.12,Z1-.2);// 종이타월
 C(.16,.14,.45,M.greyL,-38.2,FY+.23,Z1-.27);K.ob(-38.38,Z1-.45,-38.02,Z1-.07);// 휴지통
 B(.5,.03,.16,K.std('#e9e4dc',.35),-37.0,FY+1.05,Z1-.15);// 화장대 선반
 K.plane(.2,.2,M.dark,-37.4,FY+.012,42.9,K.ROOT,0,-PI/2)}
// 청소용구함 안: 청소 싱크, 대걸레·양동이, 선반
{BX(X0+.08,FY,Z1-.62,X0+.68,FY+.45,Z1-.08,M.porc);BX(X0+.14,FY+.3,Z1-.56,X0+.62,FY+.452,Z1-.14,M.greyL);C(.015,.015,.3,M.chrome,X0+.38,FY+.7,Z1-.1,K.ROOT,6);
 C(.17,.14,.32,M.yellow,-40.45,FY+.16,43.25);[[-40.3,43.42],[-40.2,43.4]].forEach(([x,z])=>{const s=C(.012,.012,1.3,M.woodL,x,FY+.68,z,K.ROOT,5);s.rotation.x=-.12});
 BX(XP-.42,FY+.9,ZC+.12,XP-.08,FY+.92,Z1-.4,M.white);[0,1,2].forEach(i=>C(.04,.04,.18,[M.blue,M.plastG,M.orange][i],XP-.25,FY+1.01,ZC+.22+i*.13,K.ROOT,8));
 K.ob(X0+.07,ZC+.07,XP-.07,Z1-.07)}
// 사무실 쪽 안내 표지: 복도 입구 위(양면), 화장실 그림
{const m=K.signMat('wcBoth',320,140,(g,W,H)=>{g.fillStyle='#f6f6f4';K.rr(g,3,3,W-6,H-6,14);g.fill();g.strokeStyle='#9aa3aa';g.lineWidth=4;g.stroke();K.person(g,46,18,104,'#1e5aa8',false);K.person(g,104,18,104,'#d32f2f',true);K.txt(g,'화장실',214,72,52,'#263238',900)});
 K.signBoard(m,.7,.31,-40.75,FY+2.02,33.0,PI,true);B(.02,.3,.02,M.frame,-40.75,FY+2.33,33.0)}
// 묶어서 그리기 횟수 줄이기 (사무동 바닥 높이 .2에 맞춤: facilities FY .15 + .05)
const OG=new THREE.Group();OG.position.y=.05;const mine=K.ROOT.children.slice(n0);mine.forEach(o=>OG.add(o));
const out=K.mergeStatic(OG);out.name='officeWC';FAC.officeWC.group=out;
dyn.forEach(d=>{d.pv.position.y+=.05});FAC.officeWC.doors=dyn;

// ================= 길찾기 격자: 문틈 열기 =================
// 사무동 옛 벽(index.html OB)이 막던 칸: 복도 입구(z 33)·화장실동 홀 입구(z 39). 나머지 새 벽·물건은 FAC.obstacles(facilities stamp)로 들어감
const OPEN=[[-41.0,33.0],[-40.5,33.0],[-41.0,39.0],[-40.5,39.0]];
const GX0=window.NAVG.GX0,GZ0=-27,CS=.5,GW=window.NAVG.GW,INF=.35;
function setRect(g,r){const GH=g.length/GW|0;const i0=Math.max(0,Math.ceil((r[0]-INF-GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-GZ0)/CS+1e-6));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=1}}
function stampWC(){const g=S.gridP;if(!g||!FAC.navReady)return false;
 setRect(g,[PART.x-.09,PART.z0,PART.x+.09,PART.z1]);
 // 혹시 격자가 새로 만들어졌으면 새 벽도 다시 넣음(facilities 것과 같은 계산)
 (FAC.obstacles||[]).forEach(r=>{if(r[0]>=X0-.2&&r[2]<=X1+.2&&r[1]>=32.8&&r[3]<=Z1+.2)setRect(g,r)});
 OPEN.forEach(([x,z])=>{const c=S.cell(x,z);g[c[1]*GW+c[0]]=0});FAC.officeWC.navOK=true;return true}
function ok(){const g=S.gridP;if(!g)return false;return !!g[S.cell(-38.5,29)[1]*GW+S.cell(-38.5,29)[0]]&&OPEN.every(([x,z])=>{const c=S.cell(x,z);return !g[c[1]*GW+c[0]]})}
// 다른 파일이 격자를 다시 찍을 수 있어서 가끔 확인
setInterval(()=>{if(FAC.navReady&&S.gridP&&!ok())stampWC()},1000);
})();
