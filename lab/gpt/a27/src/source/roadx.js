// 큰길 버스 정류장·횡단보도 (roadx.js)
// - 정류장은 방향마다 하나(한국 도로처럼): 북쪽(공장 쪽, 서쪽 방향 차로) = 아침 출근 버스가 내려 주는 곳 / 남쪽(길 건너, 동쪽 방향 차로) = 저녁 퇴근 버스가 태우는 곳
//   · 북쪽: 보행자 출입문 서쪽 보도(넓힘)에 정류장 — 문 앞을 막지 않음. 버스는 횡단보도를 지나 보도 쪽에 붙어 섬(index.html busBrain)
//   · 남쪽: 버스베이(차로 밖으로 들어간 정차 칸) + 승강장 + 정류장 — 횡단보도 바로 앞, 북쪽 정류장 맞은편. 버스는 베이에서 태우고 나와 횡단보도를 지나감
// - 횡단보도: 보행자 출입문 바로 앞, 아스팔트 위에만 칠함(폭 4m). 정지선은 양쪽 차로에
// - 사람: 길(차도)은 횡단보도로만 건넘(길찾기 칸 막음). 건너기 전 연석 앞에서 차가 오면 잠깐 기다림(S.walk 감쌈)
// - 차: 횡단보도 위·막 들어서는 사람이 있으면 정지선 앞에서 멈춤(위치를 읽어 움직이는 차는 매 프레임 되돌림, 곡선 따라 가는 차는 ROADX.hold()로 물어봄)
(function(){
const S=window.SIM;if(!S)return;
const THREE=S.THREE,scene=S.scene,G=S.G,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const XW={x0:-17,x1:-13,z0:47.95,z1:57.0};// 횡단보도(차도 부분)
const NSW={x0:-31,x1:-9.4,z0:46.2,z1:47.95};// 북쪽 보도(넓힘)
const BAY={x0:-42,x1:-18,z0:57.0,z1:58.65};// 남쪽 버스베이(아스팔트) — 횡단보도 바로 앞(서쪽), 북쪽 정류장 맞은편
const PLAT={x0:-42,x1:-18,z0:58.65,z1:60.6};// 남쪽 승강장
const SSW=[[-18,57.0,-12,60.6]];// 남쪽 보도(횡단보도 도착 쪽)

// ---------- 재질 ----------
function cvTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
// 보도블록(콘크리트 사각 블록, 0.5m 칸)
const paverC=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#9d9890';g.fillRect(0,0,128,128);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle=`hsl(35,${5+Math.random()*5}%,${60+Math.random()*7}%)`;g.fillRect(i*64+2,j*64+2,60,60);for(let k=0;k<160;k++){const v=150+Math.random()*50|0;g.fillStyle=`rgba(${v},${v},${v-4},.35)`;g.fillRect(i*64+2+Math.random()*58,j*64+2+Math.random()*58,2,2)}}return c})();
function paverMat(w,d){const t=new THREE.CanvasTexture(paverC);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w,d);t.anisotropy=4;return new THREE.MeshStandardMaterial({map:t,roughness:.92})}
const asphT=cvTex(256,256,(g,W,H)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,W,H);for(let i=0;i<2500;i++){const v=60+Math.random()*30;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}},[3,1]);
const M_asph=new THREE.MeshStandardMaterial({map:asphT,roughness:.95});
const M_curb=new THREE.MeshStandardMaterial({color:'#c9c6bf',roughness:.8});
const M_white=new THREE.MeshStandardMaterial({color:'#f2f0e8',roughness:.7});
const M_yel=new THREE.MeshStandardMaterial({color:'#f2c230',roughness:.7});
const M_frame=new THREE.MeshStandardMaterial({color:'#3b4650',roughness:.45,metalness:.6});
const M_roof=new THREE.MeshStandardMaterial({color:'#2f3a44',roughness:.6,metalness:.3});
const M_glass=new THREE.MeshStandardMaterial({color:'#bfe0f0',roughness:.1,metalness:.1,transparent:true,opacity:.32,depthWrite:false});
const M_bench=new THREE.MeshStandardMaterial({color:'#8d6e4f',roughness:.7});
const ROOT=new THREE.Group();ROOT.name='roadx';scene.add(ROOT);
function bx(x0,y0,z0,x1,y1,z1,m,p=ROOT){const me=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);me.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);me.receiveShadow=true;p.add(me);return me}
function bc(w,h,d,m,x,y,z,p){const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;p.add(me);return me}
function slab(x0,z0,x1,z1,top=.12){const m=bx(x0,0,z0,x1,top,z1,paverMat((x1-x0)/1,(z1-z0)/1));return m}
function textPlate(lines,w,h,bg,fg,W=512){const H=Math.round(W*h/w);const t=cvTex(W,H,(g,cw,ch)=>{g.fillStyle=bg;g.fillRect(0,0,cw,ch);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const n=lines.length;lines.forEach((s,i)=>{g.font=`${i?700:900} ${Math.round(ch/(n+.6)*(i?.62:.78))}px sans-serif`;g.fillText(s,cw/2,ch*(i+.8)/(n+.6))})});
 return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}))}
function floorText(txt,w,h,col,x,z,rot){const t=cvTex(512,Math.round(512*h/w),(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle=col;g.font=`900 ${Math.round(H*.8)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+2)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.set(-PI/2,0,rot);m.position.set(x,.064,z);ROOT.add(m);return m}

// ---------- 보도·버스베이·승강장 ----------
slab(NSW.x0,NSW.z0,NSW.x1,NSW.z1);bx(NSW.x0,0,NSW.z1-.16,NSW.x1,.125,NSW.z1,M_curb);// 북쪽 보도 + 연석
bx(BAY.x0,0,BAY.z0-.02,BAY.x1,.05,BAY.z1,M_asph);// 베이(차도와 같은 높이)
slab(PLAT.x0,PLAT.z0,PLAT.x1,PLAT.z1);bx(PLAT.x0,0,PLAT.z0,PLAT.x1,.125,PLAT.z0+.16,M_curb);
SSW.forEach(([x0,z0,x1,z1])=>{slab(x0,z0,x1,z1);bx(x0,0,z0,x1,.125,z0+.16,M_curb)});
bx(BAY.x0-.16,0,BAY.z0,BAY.x0,.125,BAY.z1,M_curb);bx(BAY.x1,0,BAY.z0,BAY.x1+.16,.125,BAY.z1+.01,M_curb);// 베이 양 끝 연석

// ---------- 노면 표시(아스팔트 위에만) ----------
// 횡단보도: 차가 다니는 방향(x)으로 긴 흰 막대, 걷는 방향(z)으로 0.45m 칠하고 0.45m 띄움 — 북쪽 연석 ~ 남쪽 연석
for(let z=XW.z0+.25;z+.45<=XW.z1-.15;z+=.9)bx(XW.x0+.05,.05,z,XW.x1-.05,.062,z+.45,M_white);
// 정지선(횡단보도 2m 앞): 서쪽 방향 차로는 동쪽에, 동쪽 방향 차로는 서쪽에
bx(XW.x1+2.0,.05,48.1,XW.x1+2.4,.062,51.85,M_white);bx(XW.x0-2.4,.05,52.15,XW.x0-2.0,.062,56.85,M_white);
// 가운데 차선 점선이 횡단보도에 걸치는 것(x -19~-15)은 지우고 횡단보도 앞까지만
{const d=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===4&&Math.abs(o.geometry.parameters.depth-.3)<.01&&Math.abs(o.position.x+17)<.01&&Math.abs(o.position.z-52)<.01);if(d)d.visible=false}
// 버스 정차 칸 표시(노란 점선 + '버스' 글씨)
for(let x=-30.5;x<-18.6;x+=1.4)bx(x,.05,50.75,x+.8,.062,50.9,M_yel);floorText('버스',2.6,1.1,'#f2c230',-24,49.1,PI/2)/* 글씨 위쪽 = 차 가는 쪽(서쪽) */;
for(let x=BAY.x0+.4;x<BAY.x1-.4;x+=1.4)bx(x,.05,57.0,x+.8,.062,57.15,M_yel);floorText('버스',2.6,1.1,'#f2c230',-29,57.9,-PI/2);

// ---------- 정류장(쉘터) ----------
// faceZ: +1이면 +z(길) 쪽으로 열림(북쪽 정류장), -1이면 -z 쪽(남쪽). zb = 뒤 유리 벽 자리
const OBS=[];
function shelter(x0,x1,zb,faceZ,title,sub){const W=x1-x0,D=1.4,g=new THREE.Group();g.position.set((x0+x1)/2,0,zb);g.rotation.y=faceZ>0?0:PI;ROOT.add(g);g.userData.roadStatic=true;
 const top=.12;[[-W/2,.05],[W/2,.05],[-W/2,D-.12],[W/2,D-.12]].forEach(([x,z])=>bc(.08,2.45,.08,M_frame,x,top+1.22,z,g));
 bc(W,.04,.06,M_frame,0,top+2.42,.05,g);bc(W,.05,.06,M_frame,0,top+.25,.05,g);
 const gl=bc(W-.1,1.95,.03,M_glass,0,top+1.28,.05,g);gl.castShadow=false;// 뒤 유리
 const sg=bc(.03,1.75,D-.3,M_glass,-W/2,top+1.3,(D-.12)/2,g);sg.castShadow=false;// 옆 유리(한쪽)
 const rf=bc(W+.3,.09,D+.25,M_roof,0,top+2.5,D/2-.05,g);rf.rotation.x=faceZ>0?.04:.04;
 bc(W-.7,.05,.36,M_bench,0,top+.46,.3,g);[-W/2+.6,W/2-.6].forEach(x=>bc(.06,.42,.3,M_frame,x,top+.23,.3,g));// 벤치
 const hd=textPlate([title,sub],W*.82,.42,'#1d5fa8','#ffffff');hd.position.set(0,top+2.24,D-.1);g.add(hd);// 앞 머리 간판
 const mp=textPlate(['통근버스 노선','공장 앞 ↔ 시내'],.9,.62,'#f4f6f8','#1d3550',256);mp.position.set(W/2-.75,top+1.45,.08);g.add(mp);// 안쪽 노선도
 // 막는 칸: 뒤 벽 + 벤치(앞은 열려 있어 사람이 안에 들어가 섬)
 const za=zb,zc=zb+faceZ*.85;OBS.push([x0,Math.min(za,zc),x1,Math.max(za,zc)]);return g}
shelter(-27.6,-24.1,46.32,1,'통근버스 정류장','출근 · 공장 앞 (하차)');
shelter(-31.6,-28.1,60.42,-1,'통근버스 정류장','퇴근 · 시내 방면 (승차)');
// 정류장 표지 기둥(파란 표지)
function pole(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;ROOT.add(g);g.userData.roadStatic=true;bc(.08,2.6,.08,M_frame,0,1.42,0,g);const p=textPlate(['버스','통근버스'],.55,.55,'#1d5fa8','#fff',256);p.position.set(0,2.45,.05);g.add(p);
 const p2=p.clone();p2.rotation.y=PI;p2.position.z=-.05;g.add(p2);OBS.push([x-.1,z-.1,x+.1,z+.1])}
pole(-30.2,47.3,0);pole(-22.4,59.45,PI);
OBS.forEach(r=>S.OB.push(r));

// ---------- 초록 보행로 → 보도블록은 facilities.js에서 ----------

// ---------- 길찾기 칸: 차도는 횡단보도로만 건넘 ----------
const GX0=window.NAVG.GX0,GZ0=-27,CS=.5,GW=window.NAVG.GW,INF=.35;
function stampOne(g){if(!g)return;const GH=g.length/GW|0;
 for(let j=0;j<GH;j++){const z=GZ0+j*CS;for(let i=0;i<GW;i++){const x=GX0+i*CS;const k=j*GW+i;
  const inXW=x>=XW.x0-1e-6&&x<=XW.x1+1e-6;
  if(z>=XW.z0+.05-1e-6&&z<=XW.z1+1e-6&&!inXW)g[k]=1;// 차도(북쪽 보도 끝 ~ 남쪽 연석)
  else if(z>XW.z1&&z<=BAY.z1&&x>=BAY.x0-.3&&x<BAY.x1-1e-6)g[k]=1;// 버스베이
  else if(z>=46.75&&z<XW.z0+.05&&(x<NSW.x0-1e-6||x>NSW.x1+1e-6))g[k]=1;// 북쪽 보도 밖 차도 가장자리(보도 없는 곳) — 사람은 보도·출입문으로
  for(const r of OBS){if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF){g[k]=1;break}}}}}
function stamp(){if(!S.gridP||!(window.FAC&&FAC.navReady))return false;stampOne(S.gridP);stampOne(S.gridS);return true}
if(!stamp()){const iv=setInterval(()=>{if(stamp())clearInterval(iv)},50)}

// ---------- 차(길 위 움직이는 것) ----------
const PPL=new Set();let pplT=-1;
function isPerson(o){if(G.simT-pplT>2||pplT<0){pplT=G.simT;PPL.clear();for(const L of [S.W,S.OFF,S.extras])for(const p of (L||[]))if(p&&p.root)PPL.add(p.root)}return PPL.has(o)}
const EXT=new WeakMap();
function extOf(o){let e=EXT.get(o);if(e!==undefined)return e;const p=o.position.clone(),r=o.rotation.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true);const b=new THREE.Box3();
 o.traverse(m=>{if(!m.isMesh||m.isSprite)return;const mb=new THREE.Box3().setFromObject(m);if(mb.min.y>3.4)return;b.expandByObject(m)});o.position.copy(p);o.rotation.copy(r);o.updateMatrixWorld(true);
 e=b.isEmpty()?null:{hl:Math.max(b.max.x-b.min.x,b.max.z-b.min.z)/2,hw:Math.min(b.max.x-b.min.x,b.max.z-b.min.z)/2};if(e&&e.hl<.7)e=null;EXT.set(o,e);return e}
const XC=(XW.x0+XW.x1)/2;
// 차 앞부분에서 횡단보도 가까운 끝까지 거리(움직이는 방향 기준, 음수면 이미 들어섬)
function dFront(x,hl,sx){return sx<0?(x-hl)-XW.x1:XW.x0-(x+hl)}
const VEH=[];const LAST=new WeakMap();let FR=0;
function onRoad(o){const z=o.position.z;return z>47.2&&z<58.8&&Math.abs(o.position.x)<170}
function scan(){VEH.length=0;FR++;for(const o of scene.children){if(!o.visible||o.isMesh||o.isLight||o===ROOT)continue;if(!(o.isGroup||o.type==='Object3D'))continue;if(o.userData&&o.userData.roadStatic)continue;if(!onRoad(o)){LAST.delete(o);continue}
  if(isPerson(o))continue;const e=extOf(o);if(!e)continue;const p=o.position;let L=LAST.get(o);
  if(!L){L={x:p.x,z:p.z,ry:o.rotation.y,sx:0,mv:0,mt:-9};LAST.set(o,L)}
  const dx=p.x-L.x,dz=p.z-L.z,m=Math.hypot(dx,dz);
  if(m>4){L.x=p.x;L.z=p.z;L.ry=o.rotation.y;L.mv=0;continue}// 순간이동(나타남)
  const sx=Math.abs(dx)>1e-4&&Math.abs(dx)>Math.abs(dz)*.25?Math.sign(dx):0;
  VEH.push({o,e,L,dx,dz,m,sx})}}
// 횡단보도 위·막 들어서는 사람
let GOAT=-9;// 마지막으로 누가 연석에서 내려선 시각
const _q=V(XC,.15,52.5);
function pedsOnXW(){const ps=S.peopleNear(_q,7);for(const p of ps){const q=p.root.position;if(q.y>1)continue;if(q.x>XW.x0-.25&&q.x<XW.x1+.25&&q.z>XW.z0-.1&&q.z<XW.z1+.1)return true}return G.simT-GOAT<.6}
function overXW(x,z,hl,hw){return Math.abs(x-XC)<hl+(XW.x1-XW.x0)/2&&z>XW.z0-hw&&z<XW.z1+hw}
// 곡선 따라 가는 차(collect.js·kitchen.js)가 매 걸음 물어봄: 지금 멈춰야 하나
function hold(o,rev){if(!o||!onRoad(o))return false;o.userData._rxSelf=FR;const e=extOf(o);if(!e)return false;const ry=o.rotation.y;let sx=Math.sign(Math.sin(ry))*(rev?-1:1);if(Math.abs(Math.sin(ry))<.5)return false;
 const d=dFront(o.position.x,e.hl,sx);if(d>3.2||d<-1)return false;return pedsOnXW()}
// 매 프레임: 사람이 건너는 중이면 횡단보도 앞에 온 차를 정지선 앞에 세움(이번 프레임 움직임 되돌림)
let holdLog=-1;
function vehTick(){scan();const occ=pedsOnXW();
 for(const v of VEH){const {o,e,L}=v;const p=o.position;
  const self=o.userData._rxSelf!==undefined&&FR-o.userData._rxSelf<4;// 스스로 물어보는 차(곡선 주행)는 되돌리지 않음
  if(occ&&v.m>1e-4&&v.sx&&!self){const dN=dFront(p.x,e.hl,v.sx),dO=dFront(L.x,e.hl,v.sx);
   if(dN<2.2&&dN>-1&&dN<=dO+1e-3&&Math.abs(p.z-52.4)<5.2){p.x=L.x;p.z=L.z;o.rotation.y=L.ry;v.m=0;if(!(o.userData._rxHeld>G.simT-.5))o.userData._rxH0=G.simT;o.userData._rxHeld=G.simT;
    if(holdLog!==G.day&&o===S.bus){holdLog=G.day;S.log('통근버스 — 횡단보도 건너는 사람 있어 정지선 앞에서 멈춤','life')}}}
  if(v.m>1e-4){L.mt=G.simT;L.sx=v.sx||L.sx}L.x=p.x;L.z=p.z;L.ry=o.rotation.y}}
// 보행자가 건너도 되나: 다가오는(움직이는) 차가 가까우면 기다림, 차가 횡단보도 위에 있으면 기다림
function threat(waited){const lim=waited<5?24:8;let best=null,bd=1e9;
 for(const v of VEH){const {o,e,L}=v;const p=o.position;if(overXW(p.x,p.z,e.hl,e.hw)&&Math.abs(p.z-52.4)<5.4)return o;
  if(o.userData._rxHeld>G.simT-.4&&G.simT-(o.userData._rxH0||G.simT)>3&&dFront(p.x,e.hl,L.sx||1)<4)return o;// 오래 서 있던 차가 있으면 연석의 사람은 기다려 줌(차가 지나갈 틈)
  const moving=G.simT-L.mt<.4&&!(o.userData._rxHeld>G.simT-.4);if(!moving||!L.sx)continue;const d=dFront(p.x,e.hl,L.sx);if(d>-1&&d<lim&&d<bd){bd=d;best=o}}return best}

// ---------- 보행자: 연석 앞에서 차 오면 기다림 ----------
function inBand(q,to){if(q.x<XW.x0-.3||q.x>XW.x1+.3)return 0;if(q.z>=46.8&&q.z<XW.z0+.05&&to.z>XW.z1)return 1;if(q.z>XW.z1-.05&&q.z<=58.2&&to.z<XW.z0)return -1;return 0}
let waitLog=-1;
const W1=S.walk;
S.walk=function*(p,to,run){let g=W1(p,to,run),waited=0,said=false,redo=0;const wall=!(to&&forbidden(to.x,to.z));try{while(true){
  const q=p.root.position;
  if(to&&q.y<1&&!G.ev&&!G.fire&&!(G.stop&&!p.exempt)){const b=inBand(q,to);if(b){const t=threat(waited);if(t){waited+=G.dt;p.v=0;if(p.cur!=='Idle'&&!p.carry)S.play(p,'Idle');S.lookAtP(p,t.position);
     if(!said&&waitLog!==G.day&&waited>.5){said=true;waitLog=G.day;S.log(`${p.name||'보행자'} — 횡단보도 앞, 차 지나갈 때까지 기다렸다 건넘`,'life')}yield;continue}
    GOAT=G.simT}else waited=0}
  const px=q.x,pz=q.z,was=forbidden(px,pz);const r=g.next();if(r.done)return;
  // 차도에 발 들이는 걸음(세밀 길·막힘 풀기 등 격자 밖 걸음)은 취소하고 길을 다시 찾음 → 횡단보도로
  if(wall&&redo<30&&!was&&!G.ev&&!G.fire&&forbidden(q.x,q.z)){q.x=px;q.z=pz;try{g.return()}catch(e){}g=W1(p,to,run);redo++}
  yield}}finally{try{g.return()}catch(e){}}};
// 사람이 들어가면 안 되는 차도 부분(횡단보도 밖 차도·버스베이·보도 없는 차도 가장자리)
function forbidden(x,z){if(z>XW.z0+.1&&z<XW.z1-.1)return x<XW.x0-.4||x>XW.x1+.4;if(z>=XW.z1-.1&&z<BAY.z1-.15)return x>BAY.x0&&x<BAY.x1-.15;if(z>46.85&&z<=XW.z0+.1)return x<NSW.x0-.2||x>NSW.x1+.2;return false}
// index.html walk()가 SIM.walk로 넘기는 조건(SIM.walk0===walk0)은 그대로

// ---------- 차끼리 안 박기: 앞(후진이면 뒤)에 다른 차가 있나 ----------
// 모든 차의 회전 상자(보이는 부품만, 원점에서 잰 로컬 상자)를 갖고, 내 상자를 진행 방향으로 gap만큼 늘린 띠에 다른 차 상자가 닿으면 그 차를 돌려줌.
// 이미 서로 겹쳐 있는 차·내 뒤쪽 차는 무시(서로 끼어 둘 다 못 움직이는 일 방지). 곡선 따라 가는 차(collect.js·kitchen.js)는 매 걸음 물어보고, 통근버스는 아래 vehTick이 되돌림
const LB=new WeakMap();
function lbox(o){let b=LB.get(o);if(b)return b;const inv=new THREE.Matrix4();o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();const bb=new THREE.Box3(),tb=new THREE.Box3(),m=new THREE.Matrix4();let any=false;
 o.traverse(c=>{if(!c.isMesh||c.isSkinnedMesh||c.isSprite||!c.geometry)return;for(let q=c;q&&q!==o;q=q.parent){if(!q.visible)return;if(q.userData&&q.userData.__person)return}if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();m.multiplyMatrices(inv,c.matrixWorld);tb.copy(c.geometry.boundingBox).applyMatrix4(m);if(tb.max.y<.15||tb.min.y>3.2)return;bb.union(tb);any=true});
 if(!any)return null;const s=o.scale;b={x0:bb.min.x*s.x,x1:bb.max.x*s.x,z0:bb.min.z*s.z,z1:bb.max.z*s.z};if(o.visible)LB.set(o,b);return b}
function allCars(){const L=[S.truck,S.bus,S.amb,S.pol,S.insp,...(S.SITE_VEHICLES||[]),...(S.MOVERS||[]),...(S.PARKED||[])];if(S.FIRE&&S.FIRE.truck)L.push(S.FIRE.truck);const C=window.COMMUTE;if(C){for(const c of C.cars)L.push(c.g);for(const b of C.bikes)if(!b.docked)L.push(b.g)}
 if(S.fk&&S.fk.position.z>23.4)L.push(S.fk);return L.filter((o,i)=>o&&o.visible&&o.parent===scene&&L.indexOf(o)===i)}
function quad(o,b,ex0,ex1,ez0,ez1){const c=Math.cos(o.rotation.y),s=Math.sin(o.rotation.y),px=o.position.x,pz=o.position.z;const W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];const x0=b.x0-ex0,x1=b.x1+ex1,z0=b.z0-ez0,z1=b.z1+ez1;return [W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)]}
function prj(P,a,b){let n=1e9,x=-1e9;for(const p of P){const v=p[0]*a+p[1]*b;if(v<n)n=v;if(v>x)x=v}return [n,x]}
function sat(A,B){for(const C of [A,B])for(let i=0;i<2;i++){const a=-(C[i+1][1]-C[i][1]),b=C[i+1][0]-C[i][0];const [n1,x1]=prj(A,a,b),[n2,x2]=prj(B,a,b);if(x1<n2||x2<n1)return false}return true}
function ahead(o,rev,gap){const b=lbox(o);if(!b)return null;gap=gap==null?1.6:gap;const me=quad(o,b,-.02,-.02,-.02,-.02);const band=rev?quad(o,b,-.12,-.12,gap,-.3):quad(o,b,-.12,-.12,-.3,gap);
 const f=rev?-1:1,fx=Math.sin(o.rotation.y)*f,fz=Math.cos(o.rotation.y)*f;
 for(const q of allCars()){if(q===o)continue;const qb=lbox(q);if(!qb)continue;if(q.userData&&q.userData.__rider===o)continue;const Q=quad(q,qb,0,0,0,0);if(!sat(band,Q))continue;if(sat(me,Q))continue;
  // 뒤에 있는 차(앞 끝이 내 가운데보다 뒤)는 무시
  let mx=-1e9;for(const p of Q){const a=(p[0]-o.position.x)*fx+(p[1]-o.position.z)*fz;if(a>mx)mx=a}if(mx<.3)continue;return q}return null}
// 곡선 따라 가는 차가 쓰는 대기 도우미: 막히면 true. 서로가 서로를 40초 넘게 기다리면(마주 봄) id 작은 쪽만 false
function waitCar(o,rev,gap){const q=ahead(o,rev,gap);const u=o.userData;if(!q){u._rxW=0;u._rxWo=null;return false}if(u._rxWo!==q){u._rxWo=q;u._rxW=0}u._rxW=(u._rxW||0)+(G.dt||0);if(u._rxW>40&&q.userData&&q.userData._rxWo===o&&o.id<q.id){CST.give=(CST.give||0)+1;return false}/* 서로 마주 보고 막힌 경우만 한쪽이 먼저 감 — 서 있는 차는 끝까지 기다림(40초 뒤 밀고 지나가던 문제) */CST.wait=(CST.wait||0)+(G.dt||0);return true}
const CST={};
// 통근버스(매 프레임 지금 자리에서 다시 계산하는 차): 앞에 차가 있으면 이번 프레임 움직임 되돌림
const BL={};
function busHold(){const o=S.bus;if(!o||!o.visible||o.parent!==scene){BL.o=null;return}const p=o.position;if(BL.o!==o||BL.d!==G.day&&false){BL.o=o;BL.x=p.x;BL.z=p.z;BL.ry=o.rotation.y;return}
 const m=Math.hypot(p.x-BL.x,p.z-BL.z);if(m>1e-4&&m<4){const fwd=(p.x-BL.x)*Math.sin(BL.ry)+(p.z-BL.z)*Math.cos(BL.ry)>=0;const nx=p.x,nz=p.z,nr=o.rotation.y;
   if(waitCar(o,!fwd,1.8)){p.x=BL.x;p.z=BL.z;o.rotation.y=BL.ry;if(!(o.userData._bhLog===G.day)&&o.userData._rxW>2){o.userData._bhLog=G.day;S.log('통근버스 — 앞에 차가 있어 거리 두고 멈춤','life')}}}
 BL.x=p.x;BL.z=p.z;BL.ry=o.rotation.y}
(function L(){requestAnimationFrame(L);try{vehTick();busHold()}catch(e){console.error('roadx',e&&e.stack||e)}})();
window.ROADX={XW,BAY,PLAT,NSW,hold,threat:()=>threat(0),pedsOnXW,VEH,ahead,waitCar,allCars,lbox,CST};
})();
