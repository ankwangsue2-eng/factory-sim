// 마스터플랜 2단계 — 2동(조립·출하동) 1단계: 땅·건물 껍데기·연결 복도·지붕 보행로·바깥 길·트럭 마당 (stage2.js, 2026-12-10)
// 도면: docs/masterplan/6_stage2_site_draft.png · STAGE2.md 5장. 좌표는 시뮬 그대로(x 동쪽, z 남쪽, m).
// - 새 땅 x 43~152, z -40~47.6(울타리 안 x 43~152, z -40~46). 2동 x 54~114, z -26~40(60×66 m), 복지동(동쪽 벽 x 41.35)과 12.65 m(방화 10 m+).
// - 1공장↔2동 1층 연결 복도: 복지동 동쪽 벽 → 2동 서쪽 벽, z -4.7~-1.7(폭 3.0 m), 지붕 보행로와 만나는 곳 4×4 m, 양 끝 방화문(평소 열림·화재 때 닫힘), 초록 아치 지붕.
// - 지붕 보행로(x 46~48.4, 폭 2.4 m): 큰길 보도(울타리 문) → 2동 서쪽 문 북·남(가지 2.4 m). 차 길과 만나지 않음.
// - 북쪽 공장 안 도로 8 m(z -34~-26, 견인차·소방차), 남쪽 소방차 길 6 m(x 80~114), 동쪽 트럭 마당 35 m(x 114~150, 도크 6), 북쪽 트럭 대기·계근대, 트럭 전용문(x 136~150).
// - 이 단계는 껍데기만: 사람·차는 아직 2동에 안 감(설비·라인·인원·생산은 2단계). 화장실·휴게실·기사 대기실·배터리 충전실은 방(벽·문·표지)만.
// - 1공장 벽(북·서) 같은 방식: 북·서 벽은 높게(8 m, 카메라가 그쪽이면 흐려짐 — SIM.XR), 남·동 벽은 허리 높이로 잘라 안을 들여다봄.
(function(){
const S=window.SIM,FAC=window.FAC;if(!S||!FAC||!FAC.kit)return;
const K=FAC.kit,THREE=S.THREE,PI=Math.PI,scene=S.scene;const M=K.M,F=K.F,WT=K.WT,FY=K.FY,BX=K.BX,B=K.B,C=K.C,G=K.G;const std=(c,r=.7,m=0,o={})=>K.std(c,r,m,o);
const n0=K.ROOT.children.length;const ob0=(FAC.obstacles||[]).length;
const STG=window.STAGE2={B:{x0:54,x1:114,z0:-26,z1:40},LAND:{x0:43,x1:152,z0:-40,z1:47.6},built:false};
const mat=(c,r=.8,m=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const R=K.ROOT;
// ---------- 0) 나무 치우기(새 땅 안) · 바닥 잔디 넓힘 · 큰길 동쪽 연장 ----------
for(const o of scene.children.slice()){if(!o.isGroup)continue;const p=o.position;if(p.x>41&&p.x<156&&p.z>-46&&p.z<47.5&&o.children.some(c=>c.geometry&&c.geometry.type==='IcosahedronGeometry'))scene.remove(o)}
{const gT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#78925a';g.fillRect(0,0,256,256);for(let i=0;i<3000;i++){g.fillStyle=`hsl(${85+Math.random()*25},${30+Math.random()*20}%,${30+Math.random()*18}%)`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,24);t.encoding=THREE.sRGBEncoding;return t})();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(40,160),new THREE.MeshStandardMaterial({map:gT,roughness:1}));m.rotation.x=-PI/2;m.position.set(160,-.05,0);m.receiveShadow=true;scene.add(m)}
BX(110,0,47,166,.05,57,F.asph);for(let x=114;x<166;x+=8)BX(x,.05,51.85,x+4,.07,52.15,M.line);
// ---------- 1) 바닥: 2동 바닥판·트럭 마당·도로 ----------
const Bd=STG.B;BX(Bd.x0-.3,-.15,Bd.z0-.3,Bd.x1+.3,FY,Bd.z1+.3,M.conc);
BX(114.3,0,-40,150,.06,46,F.asph);BX(136,0,46,150,.06,47.2,F.asph);// 트럭 마당 + 트럭 전용문 진입
BX(30,0,-34,114.3,.06,-26.3,F.asph);// 북쪽 공장 안 도로 8 m
BX(80,0,40.3,114.3,.06,46,F.asph);// 남쪽 소방차 길 6 m
for(let x=34;x<112;x+=6)BX(x,.06,-30.15,x+3,.075,-29.85,M.line);// 도로 가운데 선
// 도크 앞 주차 칸(노란 선) · 진입 화살표 · 바퀴 고정 자리
const DOCKS=[-14,-5,4,13,22,31];STG.docks=DOCKS.map((z,i)=>({i,z,door:new THREE.Vector3(114,0,z)}));
DOCKS.forEach((z,i)=>{BX(114.3,.06,z-1.85,130,.075,z-1.7,M.lineY);BX(114.3,.06,z+1.7,130,.075,z+1.85,M.lineY);BX(118,.06,z-.9,118.6,.08,z-.6,M.yellow);BX(118,.06,z+.6,118.6,.08,z+.9,M.yellow)});
// 북쪽 트럭 대기 3칸 + 계근대(트럭 저울)
[[-25,-21],[-19,-15],[-13,-9]].forEach(([a,b])=>{BX(140,.06,a,150,.075,a+.15,M.line);BX(140,.06,b-.15,150,.075,b,M.line)});K.signBoard(K.plateSign('트럭 대기','#37474f'),1.1,.3,145,2.6,-25.4,0,true);
BX(122,.06,-37.3,142,.32,-33.9,M.steel);BX(119.5,.06,-37.3,122,.18,-33.9,M.conc);BX(142,.06,-37.3,144.5,.18,-33.9,M.conc);[124,128,132,136,140].forEach(x=>BX(x,.32,-37.3,x+.06,.33,-33.9,M.dark));
{const g=G(146.6,-31.8,0);B(2.6,2.6,2.2,M.paintW,0,1.45,0,g);B(2.8,.15,2.4,M.cap,0,2.82,0,g);B(1.4,.9,.04,M.glass,0,1.7,-1.11,g);B(.9,2,.04,M.doorL,.6,1.15,1.11,g);K.ob(145.2,-32.9,148,-30.7)}
K.signBoard(K.plateSign('계근대(트럭 저울)','#37474f'),1.6,.3,132,2.3,-38.2,0,true);
// ---------- 2) 울타리(새 땅 둘레) · 트럭 전용문 · 보행로 문 ----------
{const posts=[],pm=mat('#7d8a96',.5,.5),meshT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='rgba(150,160,170,.9)';g.lineWidth=2;for(let i=-64;i<128;i+=10){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();g.beginPath();g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);const n=Math.max(1,Math.ceil(L/2.5));for(let k=0;k<=n;k++)posts.push([x0+(x1-x0)*k/n,z0+(z1-z0)*k/n]);
  const t=meshT.clone();t.needsUpdate=true;t.repeat.set(L/1.2,1.6);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,1.75),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.6,metalness:.4}));
  m.position.set((x0+x1)/2,1.0,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);scene.add(m);const r=new THREE.Mesh(new THREE.BoxGeometry(L,.05,.05),pm);r.position.set((x0+x1)/2,1.9,(z0+z1)/2);r.rotation.y=m.rotation.y;scene.add(r);
  K.ob(Math.min(x0,x1)-.05,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,Math.max(z0,z1)+.05)};
 run(42,46,45.6,46);/* 보행자 문(x 45.7~48.7): 2단계 2-b2에 출입카드 양문으로 엶(아래 5)) */run(48.8,46,132.0,46);run(133.45,46,136,46);/* x 132.05~133.4 = 트럭문 초소 경비 쪽문(출입카드, 아래) */run(150,46,152,46);run(152,-40,152,46);run(30,-40,152,-40);run(30,-40,30,-34.3);
 const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,2.0,8),pm,posts.length);posts.forEach(([x,z],i)=>{const o=new THREE.Object3D();o.position.set(x,1.0,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;scene.add(im);
 // 트럭 전용문: 미닫이 문짝(낮엔 동쪽으로 열어 둠) + 문기둥 + 표지
 [136,150].forEach(x=>{B(.3,5.4,.3,M.dark,x,2.7,46,R)});B(14.3,.3,.3,M.dark,143,5.25,46,R);// 문틀 위 가로대 5 m(트럭 높이 4 m보다 높게)
 const gate=new THREE.Group();gate.position.set(150.2,0,46.4);scene.add(gate);for(let k=0;k<2;k++){const gx=k*.15;const fr=new THREE.Mesh(new THREE.BoxGeometry(14,.08,.06),pm);fr.position.set(7+gx,.3+k*1.5,0);gate.add(fr)}{const p=new THREE.Mesh(new THREE.PlaneGeometry(14,1.5),new THREE.MeshStandardMaterial({map:meshT,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));p.material.map=meshT.clone();p.material.map.needsUpdate=true;p.material.map.repeat.set(12,1.3);p.position.set(7,1.05,0);gate.add(p)}
 STG.truckGate=gate;K.ob(136.2,45.95,149.8,46.05);/* 트럭 전용문은 사람 길이 아님(사람 격자만 막음 — 트럭은 격자 안 씀) */K.signBoard(K.plateSign('보행자 통행 금지','#b71c1c'),1.1,.26,137.2,1.6,46.25,PI,true);K.signBoard(K.plateSign('트럭 전용문 · 2동 입출고','#1d3557'),2.6,.45,143,4.75,46.2,PI,true);
 // 트럭문 초소(2단계에 경비 배치): 작은 집 + 창 + 차단봉
 // 트럭문 초소(2-b2 2026-12-10 경비 배치): 속이 빈 작은 집 — 벽 0.1 m·사방 창(허리 위)·남쪽 문(쪽문과 마주 봄)·안에 책상·의자·CCTV 모니터·출입 일지·난로. 사람 격자는 벽만 막음(경비원은 문으로 걸어 들어감)
 {const g=G(133.2,44,0);const X0=-1.2,X1=1.2,Z0=-1.0,Z1=1.0,H=2.5;BX(132.0,.0,43.0,134.4,.12,45.0,M.cap);
  B(.1,H,2.0,M.paintW,X0+.05,H/2+.1,0,g);B(.1,.95,2.0,M.paintW,X1-.05,.55,0,g);B(.1,.45,2.0,M.paintW,X1-.05,H-.12,0,g);B(.04,1.0,1.8,M.glass,X1-.05,1.55,0,g);/* 동쪽(트럭 길) 큰 창 */
  B(2.4,.95,.1,M.paintW,0,.55,Z0+.05,g);B(2.4,.45,.1,M.paintW,0,H-.12,Z0+.05,g);B(2.2,1.0,.04,M.glass,0,1.55,Z0+.05,g);/* 북쪽 창 */
  B(1.3,H,.1,M.paintW,.55,H/2+.1,Z1-.05,g);B(1.0,.4,.1,M.paintW,-.7,H-.1,Z1-.05,g);B(.06,2.05,.9,M.doorL,-1.17,1.12,Z1+.42,g);/* 남쪽 문(열어 둠, 서쪽 벽에 붙임) */
  B(2.6,.15,2.2,M.cap,0,2.72,0,g);
  B(.6,.05,1.6,std('#b98d5f',.6),X1-.42,.85,0,g);[[-.7],[.7]].forEach(([z])=>B(.05,.8,.5,M.dark,X1-.42,.45,z,g));B(.06,.32,.5,std('#263238',.4),X1-.62,1.08,-.35,g);B(.02,.27,.45,std('#4fc3f7',.3,0,{emissive:'#4fc3f7',emissiveIntensity:.45}),X1-.66,1.08,-.35,g);B(.3,.02,.22,M.white,X1-.4,.885,.35,g);/* 책상·CCTV 모니터·출입 일지 */
  B(.45,.06,.45,std('#37474f',.8),.15,.48,0,g);B(.06,.45,.45,std('#37474f',.8),-.07,.75,0,g);B(.05,.45,.05,M.dark,.15,.23,0,g);/* 의자(동쪽을 봄) */
  B(.3,.45,.18,std('#c62828',.5),X0+.3,.33,-.75,g);/* 난로 */
  [[131.95,42.95,132.1,45.05],[134.3,42.95,134.45,45.05],[131.95,42.95,134.45,43.1],[133.25,44.9,134.45,45.05],[133.6,44.1,134.3,44.9]].forEach(r=>K.ob(...r));
  K.signBoard(K.plateSign('트럭문 초소','#2b4e7e'),1.2,.3,133.2,2.95,45.12,PI,true);STG.booth={seat:new THREE.Vector3(133.35,0,44.0),seatF:PI/2,door:new THREE.Vector3(132.75,0,44.6),doorOut:new THREE.Vector3(132.75,0,45.5),wicketIn:new THREE.Vector3(132.75,0,45.55),wicketOut:new THREE.Vector3(132.75,0,46.55),walk:new THREE.Vector3(132.75,0,47.15)}}
 // 경비 쪽문(x 132.05~133.4, 문짝 1.25 m, 출입카드) — 경비원만 씀
 {[132.0,133.45].forEach(x=>B(.1,2.3,.1,M.dark,x,1.15,46,R));B(1.55,.08,.08,M.dark,132.72,2.28,46,R);K.door(132.08,46,1.25,0,-1.45,2.05,M.doorL,{r:1.2});B(.12,.18,.06,std('#263238',.4),131.85,1.2,46.12,R);B(.05,.03,.01,std('#00e676',.3,0,{emissive:'#00e676',emissiveIntensity:.8}),131.85,1.28,46.155,R);K.signBoard(K.plateSign('경비 전용 · 출입카드','#2b4e7e'),1.0,.2,132.72,2.05,46.1,PI,true)}
 // 초소까지 사람 길: 2동 남쪽 소방차 길(x 114) → 남쪽 울타리 안쪽 보행로(z 44.2~45.95, 폭 1.75 m)·노란 가드레일(트럭 마당과 나눔) → 초소 문
 {const yl=std('#f2c230',.6);BX(114.2,.02,44.25,131.9,.03,45.9,std('#3f8f4a',.85));for(let x=114.4;x<=131.8;x+=1.45){B(.08,1.1,.08,yl,x,.55,44.15,R)}BX(114.4,1.02,44.12,131.8,1.08,44.18,yl);BX(114.4,.52,44.12,131.8,.58,44.18,yl);K.ob(114.3,44.1,131.85,44.2);
  K.signBoard(K.plateSign('보행로 · 초소 방향 →','#1d6d3b'),1.4,.24,115.6,1.35,44.1,0,true)}
 // 지붕 보행로 문(큰길 보도 쪽) — 늘 열림, 기둥·표지
 // 지붕 보행로 문(큰길 보도 쪽) — 2-b2: 출입카드 자동 양문(문짝 1.0 m × 2, 사람이 오면 열림), 안팎 카드 단말기
 [45.6,48.8].forEach(x=>B(.16,2.5,.16,M.green,x,1.25,46,R));BX(45.7,2.3,45.96,48.7,2.42,46.04,M.green);BX(45.7,.0,45.96,46.2,.2,46.04,M.green);BX(48.2,.0,45.96,48.7,.2,46.04,M.green);
 K.door(46.2,46,1.0,0,1.45,2.1,M.glass,{r:1.6});K.door(48.2,46,1.0,PI,PI-1.45,2.1,M.glass,{r:1.6});
 [[45.32,46.35,PI],[49.08,45.65,0]].forEach(([x,z,ry])=>{B(.08,1.15,.08,M.dark,x,.58,z,R);const t=G(x,z,ry);B(.14,.2,.06,std('#263238',.4),0,1.22,0,t);B(.08,.04,.01,std('#00e676',.3,0,{emissive:'#00e676',emissiveIntensity:.8}),0,1.3,.035,t)});
 K.signBoard(K.plateSign('2동 보행자 출입 · 출입카드','#1d6d3b'),2.2,.34,47.2,2.68,46.1,PI,true);STG.pedGate={x:47.2,z:46,open:true}}
// ---------- 3) 2동 건물 ----------
const WALLH=8,CUT=1.2,T=.3;
// 높은 벽(북·서): 흐림(XR)용으로 합치지 않고 따로 — 1공장 북·서 벽과 같은 패널 무늬
const panelT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#d9dde0';g.fillRect(0,0,512,256);for(let x=0;x<512;x+=16){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,0,6,256);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+6,0,2,256)}g.fillStyle='#2e7d4f';g.fillRect(0,226,512,30);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t})();
const tallM=()=>{const t=panelT.clone();t.needsUpdate=true;return new THREE.MeshStandardMaterial({map:t,roughness:.7,metalness:.2,transparent:true})};
function tall(axis,fixed,a,b,y0,y1,grp){if(b-a<.05)return;const L=b-a,h=y1-y0;const m=tallM();m.map.repeat.set(L/11,h/8);const o=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?L:T,h,axis==='x'?T:L),m);o.position.set(axis==='x'?(a+b)/2:fixed,y0+h/2,axis==='x'?fixed:(a+b)/2);o.castShadow=true;o.receiveShadow=true;scene.add(o);if(grp)grp.push(o);
 if(y0<.5)K.ob(axis==='x'?a:fixed-T/2,axis==='x'?fixed-T/2:a,axis==='x'?b:fixed+T/2,axis==='x'?fixed+T/2:b);return o}
function tallGaps(axis,fixed,from,to,gaps,grp,gh){let s=from;gaps.slice().sort((p,q)=>p[0]-q[0]).forEach(([a,b])=>{tall(axis,fixed,s,a,0,WALLH,grp);tall(axis,fixed,a,b,gh||2.4,WALLH,grp);s=b});tall(axis,fixed,s,to,0,WALLH,grp)}
const XR=S.XR||{back:[],left:[]};
const WG={N:[-15.9,-14.1],C:[-4.7,-1.7],S:[29.1,30.9]};STG.doors={west:[{z:-15,w:1.8},{z:-3.2,w:3.0,corridor:true},{z:30,w:1.8}],south:{x:77,w:1.8},tow:{x:60,w:4}};
tallGaps('z',Bd.x0,Bd.z0,Bd.z1,[WG.N,WG.C,WG.S],XR.left);// 서쪽 벽(문 3: 북 양문 1.8 · 연결 복도 3.0 · 남 양문 1.8)
tallGaps('x',Bd.z0,Bd.x0,Bd.x1,[[58,62]],XR.back,4.2);// 북쪽 벽(견인차 입고구 4 m)
// 높은 벽 창(띠창) — 1공장과 같게
const winM=mat('#9fc3dd',.15,.4,{transparent:true});for(let z=-22;z<=36;z+=8){if(Math.abs(z+3.2)<3)continue;const o=new THREE.Mesh(new THREE.BoxGeometry(.1,1.6,4),winM.clone());o.position.set(Bd.x0-.2,6.4,z);scene.add(o);XR.left.push(o)}
for(let x=66;x<=110;x+=8){const o=new THREE.Mesh(new THREE.BoxGeometry(4,1.6,.1),winM.clone());o.position.set(x,6.4,Bd.z0+.2);scene.add(o);XR.back.push(o)}
// 낮은 벽(남·동, 1.2 m): 남쪽 비상문(집결지③ 쪽), 동쪽 도크 6 + 기사 대기실 문
const capM=M.cap;
K.wallGaps(Bd.z1,Bd.x0,Bd.x1,[[76.1,77.9]],'x',CUT,WT.panel,T);
K.wallGaps(Bd.x1,Bd.z0,Bd.z1,[...DOCKS.map(z=>[z-1.6,z+1.6]),[36.2,37.8]],'z',CUT,WT.panel,T);
// 기둥(6 m 간격) + 처마 보
const colM=mat('#3f6c96',.45,.55);
for(let x=Bd.x0;x<=Bd.x1;x+=6)[Bd.z0,Bd.z1].forEach(z=>{if(z===Bd.z0&&x>57&&x<63)return;if(z===Bd.z1&&x>75.5&&x<78.5)return;B(.32,WALLH,.32,colM,x,WALLH/2,z+(z===Bd.z0?.32:-.32),R);K.ob(x-.16,z-.5,x+.16,z+.5)});
for(let z=Bd.z0+6;z<Bd.z1;z+=6)[Bd.x0,Bd.x1].forEach(x=>{if(x===Bd.x1&&DOCKS.some(d=>Math.abs(d-z)<2))return;if(x===Bd.x0&&(Object.values(WG).some(([a,b])=>z>a-.5&&z<b+.5)))return;B(.32,WALLH,.32,colM,x+(x===Bd.x0?.32:-.32),WALLH/2,z,R);K.ob(x-.5,z-.16,x+.5,z+.16)});
B(Bd.x1-Bd.x0,.4,.25,colM,(Bd.x0+Bd.x1)/2,WALLH-.2,Bd.z1-.3,R);B(.25,.4,Bd.z1-Bd.z0,colM,Bd.x1-.3,WALLH-.2,(Bd.z0+Bd.z1)/2,R);
// 지붕 트러스 자리 표시(보만, 지붕판은 없음 — 1공장처럼 위에서 들여다봄)
for(let x=Bd.x0+12;x<Bd.x1;x+=12){B(.18,.5,Bd.z1-Bd.z0,colM,x,WALLH-.25,(Bd.z0+Bd.z1)/2,R)}
// 문틀·문(서쪽 양문 2 + 남쪽 비상문) — 1.8 m 양문, 평소 닫힘(사람이 오면 열림: facilities 문 동작)
K.frame('z',Bd.x0,WG.N[0],WG.N[1],2.3);K.frame('z',Bd.x0,WG.S[0],WG.S[1],2.3);K.frame('x',Bd.z1,76.1,77.9,2.3);
const dGlass=M.glass;
[[WG.N],[WG.S]].forEach(([g])=>{K.door(Bd.x0,g[0]+.02,.88,-PI/2,-PI/2+1.45,2.2,dGlass,{r:1.4});K.door(Bd.x0,g[1]-.02,.88,PI/2,PI/2-1.45,2.2,dGlass,{r:1.4})});
K.door(76.12,Bd.z1,.88,0,1.45,2.2,M.doorL,{r:1.4});K.door(77.88,Bd.z1,.88,PI,PI-1.45,2.2,M.doorL,{r:1.4});
// 비상구 표지(초록) 문 위
const exitT=K.signMat('exit2',256,96,(g,W,H)=>{g.fillStyle='#1b8a3a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='900 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('비상구 →',W/2,H/2+2)},true);
const exitS=(x,y,z,ry)=>{const g=G(x,z,ry,R,y);B(.9,.36,.06,M.white,0,0,0,g);K.plane(.84,.3,exitT,0,0,.032,g)};
exitS(Bd.x0+.2,2.6,-15,PI/2);exitS(Bd.x0+.2,2.6,30,PI/2);exitS(77,2.6,Bd.z1-.2,PI);exitS(Bd.x0+.2,2.6,-3.2,PI/2);
// 건물 이름판(서쪽 벽 밖)
{const t=K.signMat('b2name',1024,160,(g,W,H)=>{g.fillStyle='#1d3557';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='900 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('2동 · 조립·출하동',W/2,H/2+4)});const o=new THREE.Mesh(new THREE.PlaneGeometry(9,1.4),t);o.position.set(Bd.x0-.2,5.0,12);o.rotation.y=-PI/2;scene.add(o);XR.left.push(o)}
// 견인차 입고구(북쪽 벽 4 m): 셔터 말림통·안내 레일 + 안쪽 받는 자리 표시
B(4.4,.45,.45,M.grey,60,4.45,Bd.z0+.05,R);[58,62].forEach(x=>B(.12,4.2,.16,M.grey,x,2.1,Bd.z0+.05,R));
K.signBoard(K.plateSign('견인차 입고구 · 1공장 → 2동','#37474f'),2.2,.36,60,4.95,Bd.z0-.2,PI,true);
BX(56.5,FY,-25.8,63.5,FY+.012,-19.5,M.conc);[[56.5,-25.8,63.5,-25.65],[56.5,-19.65,63.5,-19.5],[56.5,-25.8,56.65,-19.5],[63.35,-25.8,63.5,-19.5]].forEach(r=>BX(r[0],FY+.012,r[1],r[2],FY+.02,r[3],M.lineY));
// 도크 6: 바깥 고무 범퍼·실(검정)·도크등, 안쪽 도크 레벨러 판, 셔터 말림통·레일(올려 둠), 번호판
DOCKS.forEach((z,i)=>{const x=Bd.x1;K.ob(x-.15,z-1.6,x+.45,z+1.6);/* 도크 문(레벨러·셔터 자리)은 사람 통행 금지 — 트럭 기사는 옆 기사 문으로 */BX(x-1.6,FY,z-1.5,x+.15,FY+.04,z+1.5,M.steel);BX(x-1.6,FY+.04,z-1.5,x-1.4,FY+.05,z+1.5,M.lineY);
 [-1.35,1.35].forEach(d=>{B(.25,.45,.22,M.rubber,x+.3,.95,z+d,R);B(.18,3.4,.35,M.dark,x+.2,1.9,z+(d>0?1.75:-1.75),R)});B(.25,.4,3.8,M.dark,x+.2,3.75,z,R);
 B(.5,.5,3.5,M.grey,x-.05,4.25,z,R);[-1.62,1.62].forEach(d=>B(.12,4.1,.12,M.grey,x,2.05,z+d,R));
 const n=K.signMat('dock'+i,128,128,(g,W,H)=>{g.fillStyle='#1d3557';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='900 80px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),W/2,H/2+4)});const o=K.plane(.55,.55,n,x+.12,4.9,z,R,PI/2);
 const lt=G(x+.3,z-2.1,PI/2,R,2.9);B(.08,.08,.6,M.dark,0,0,.3,lt);B(.14,.14,.14,M.yellow,0,0,.62,lt)});
K.signBoard(K.plateSign('도크 1~6 · 바퀴 고정 후 상하차','#1d3557'),2.6,.36,Bd.x1+.4,5.6,8.5,PI/2,true);
// 방(허리 높이 벽): 남서 화장실(남·여)·휴게실, 남동 기사 대기실(마당 쪽 문만), 북동 배터리 충전실
const RW=(x0,z0,x1,z1)=>K.wall(x0,z0,x1,z1,CUT);
// 화장실·휴게실 줄(z 33~40): 문은 북쪽(통로 쪽) 1.8 m — 구석 아님
K.wallGaps(33,56.9,75.2,[[57.9,59.7],[62.4,64.2],[69.5,71.3]],'x',CUT,M.paint,.14);RW(56.9,33,56.9,40);RW(61.4,33,61.4,40);RW(66,33,66,40);RW(75.2,33,75.2,40);
[[58.8,'M'],[63.3,'F']].forEach(([x,s])=>{const g=G(x,32.88,PI,R,1.9);B(.02,.3,.02,M.frame,0,.15,0,g);const sg=K.wcSign(s==='F'?1:0);K.plane(.42,.42,sg,0,0,.012,g)});
K.signBoard(K.plateSign('휴게실','#5d4037'),.9,.24,70.4,1.95,32.88,PI);
// 기사 대기실(x 106~114, z 34~40): 작업 구역과 막음(안쪽 문 없음), 마당 쪽 문(x 114, z 36.2~37.8)
RW(106,34,106,40);RW(106,34,114,34);K.signBoard(K.plateSign('트럭 기사 대기실 · 작업 구역 출입 금지','#6d4c41'),2.2,.3,Bd.x1+.35,2.5,37,PI/2,true);
// 배터리 충전실(x 106~114, z -26~-19): 지게차 들어가는 넓은 문(남쪽 3.6 m), 환기구·긴급 세안기·화기엄금
K.wallGaps(-19,106,114,[[107.4,111]],'x',CUT,M.paint,.14);RW(106,-26,106,-19);
K.signBoard(K.plateSign('배터리 충전실 · 화기엄금 · 환기','#c62828'),2.0,.3,109.2,2.3,-18.88,PI,true);
{const g=G(113.6,-21,-PI/2,R);B(.35,.8,.25,M.green,0,1.1,0,g);C(.12,.12,.06,M.yellow,0,1.55,0,g)}// 긴급 세안기
[[108,-25.5],[112,-25.5]].forEach(([x,z])=>{B(.9,.5,.12,M.grey,x,6.5,z,R)});// 위쪽 환기 루버(북쪽 벽)
// 바닥 표시: 서쪽 주 보행통로 2.4 m(초록) · TBM 구역(8×6 m) · 견인차·지게차 구역 노란 테두리(2단계 라인 자리)
const green=K.std('#3f8f5a',.9);BX(Bd.x0+.2,FY,-25.6,Bd.x0+2.6,FY+.01,32.8,green);
[[-25.6,32.8]].forEach(()=>{BX(Bd.x0+2.6,FY+.01,-25.6,Bd.x0+2.72,FY+.018,32.8,M.lineY)});
{const x0=57.5,x1=65.5,z0=6,z1=12;[[x0,z0,x1,z0+.12],[x0,z1-.12,x1,z1],[x0,z0,x0+.12,z1],[x1-.12,z0,x1,z1]].forEach(r=>BX(r[0],FY+.01,r[1],r[2],FY+.02,r[3],M.line));
 const t=K.signMat('tbm2',512,128,(g,W,H)=>{g.fillStyle='rgba(0,0,0,0)';g.clearRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.85)';g.font='900 80px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TBM',W/2,H/2)},true);const o=K.plane(3,.75,t,61.5,FY+.025,9,R,0,-PI/2);o.material.transparent=true}
// 소화기: 걸어서 20 m 안(벽 따라 약 15 m 간격 + 안쪽 받침대 + 연결 복도 + 마당)
const EXT=[[54.5,-22,PI/2],[54.5,-8,PI/2],[54.5,8,PI/2],[54.5,22,PI/2],[68,-25.5,0],[84,-25.5,0],[100,-25.5,0],[113.5,-18,-PI/2],[113.5,0,-PI/2],[113.5,17.5,-PI/2],[96,39.5,PI],[82,39.5,PI],[67,32.6,PI],[84,-10,0],[84,8,0],[84,24,0],[100,8,0],[70,-10,0],[47.2,-5.6,0],[119,-40.2,0],[119,46-.3,PI],[146,-26,0]];
const extStand=(x,z,ry)=>{K.ext(x,z,ry);const g=G(x,z,ry,R);B(.06,1.1,.06,M.red,-.32,.7,0,g);B(.36,.18,.03,M.red,-.32,1.35,.02,g);K.ob(x-.3,z-.3,x+.3,z+.3)};
EXT.forEach(([x,z,ry])=>extStand(x,z,ry));STG.ext=EXT.map(([x,z])=>new THREE.Vector3(x,0,z));
// ---------- 4) 1층 연결 복도(복지동 동쪽 벽 x 41.35 → 2동 서쪽 벽 x 54, z -4.7~-1.7, 폭 3.0 m) ----------
const CZ0=-4.7,CZ1=-1.7,CX0=41.35,CX1=Bd.x0,JX0=45.2,JX1=49.2,JZ0=-5.2,JZ1=-1.2;
BX(CX0,-.15,CZ0,CX1,FY,CZ1,M.conc);BX(CX0,FY,CZ0,CX1,FY+.008,CZ1,F.corr);BX(JX0,-.15,JZ0,JX1,FY,JZ1,M.conc);BX(JX0,FY,JZ0,JX1,FY+.008,JZ1,F.corr);
BX(CX0,FY+.008,(CZ0+CZ1)/2-.04,CX1,FY+.014,(CZ0+CZ1)/2+.04,M.lineY);// 가운데 우측통행 선
// 옆벽: 허리 0.9 m 콘크리트 + 위 투명 막이(만나는 곳 4×4는 보행로 쪽으로 열림)
const side=(z,a,b)=>{if(b-a<.05)return;BX(a,FY,z-.08,b,FY+.9,z+.08,M.paintW);BX(a,FY+.9,z-.02,b,FY+2.4,z+.02,M.glass);BX(a,FY+2.4,z-.06,b,FY+2.48,z+.06,M.frame);K.ob(a,z-.1,b,z+.1)};
side(CZ0,CX0,JX0);side(CZ0,JX1,CX1);side(CZ1,CX0,JX0);side(CZ1,JX1,CX1);
// 지붕 보행로와 만나는 마당의 모서리 막이(보행로 쪽만 열림)
// 초록 아치 지붕(폴리카보네이트) + 갈비 아치 2 m 간격 + 기둥
const polyG=new THREE.MeshStandardMaterial({color:'#5fae6e',roughness:.3,metalness:0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
const ribM=mat('#2e6b3a',.5,.4);
// 아치 지붕: axis='x'면 x 방향으로 길게(a~b), c = z 가운데 / axis='z'면 z 방향, c = x 가운데. h0 = 아치가 시작하는 높이(기둥 위)
function archRoof(axis,a,b,c,w,h0){const L=b-a,r=w/2+.08;
 const g=new THREE.CylinderGeometry(r,r,L,20,1,true,axis==='x'?0:PI/2,PI);const o=new THREE.Mesh(g,polyG);
 if(axis==='x'){o.rotation.z=PI/2;o.position.set((a+b)/2,h0,c)}else{o.rotation.x=PI/2;o.position.set(c,h0,(a+b)/2)}scene.add(o);
 for(let s=a;s<=b+.01;s+=2){const q=Math.min(s,b);const t=new THREE.Mesh(new THREE.TorusGeometry(r,.035,6,18,PI),ribM);if(axis==='x'){t.position.set(q,h0,c);t.rotation.y=PI/2}else t.position.set(c,h0,q);scene.add(t);
  const ends=axis==='x'?[[q,c-r],[q,c+r]]:[[c-r,q],[c+r,q]];ends.forEach(([x,z])=>{const pl=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,h0-FY,8),ribM);pl.position.set(x,(h0+FY)/2,z);scene.add(pl)})}}
archRoof('x',CX0,JX0,(CZ0+CZ1)/2,3.0,2.5);archRoof('x',JX1,CX1,(CZ0+CZ1)/2,3.0,2.5);
{const o=new THREE.Mesh(new THREE.BoxGeometry(4.2,.04,4.2),polyG);o.position.set((JX0+JX1)/2,3.1,(JZ0+JZ1)/2);scene.add(o);[[JX0,JZ0],[JX1,JZ0],[JX0,JZ1],[JX1,JZ1]].forEach(([x,z])=>{const pl=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.0,8),ribM);pl.position.set(x,1.6,z);scene.add(pl);K.ob(x-.1,z-.1,x+.1,z+.1)})}
// 방화문(양 끝): 평소 열어 둠(자석 고정) — 양쪽 문짝을 옆벽에 붙여 둠, 위에 '방화문' 표지
const fireDoorM=K.std('#b0412e',.55,.2);
[[CX0,1],[CX1,-1]].forEach(([x,s])=>{[CZ0+.1,CZ1-.1].forEach(z=>{const lf=B(.06,2.2,1.4,fireDoorM,x+s*.86,FY+1.1,z,R);lf.rotation.y=PI/2});/* 문짝 2장: 옆벽에 붙여 열어 둠 */
 BX(x-.08,FY,CZ0,x+.08,FY+2.3,CZ0+.06,M.frame);BX(x-.08,FY,CZ1-.06,x+.08,FY+2.3,CZ1,M.frame);BX(x-.08,FY+2.3,CZ0,x+.08,FY+2.45,CZ1,M.frame);
 K.signBoard(K.plateSign('방화문 · 화재 때 자동 닫힘','#b0412e'),1.4,.22,x+s*.1,2.75,(CZ0+CZ1)/2,s>0?PI/2:-PI/2)});
// ---------- 5) 지붕 보행로(x 46~48.4, 폭 2.4 m): 큰길 문 → 2동 서쪽 문 북·남 ----------
const WX0=46,WX1=48.4,WZ0=-16.2,WZ1=46;
const pave=K.std('#7f9f86',.9);
const walkSeg=(x0,z0,x1,z1)=>{BX(x0,0,z0,x1,.1,z1,pave);};
walkSeg(WX0,WZ0,WX1,JZ0);walkSeg(WX0,JZ1,WX1,WZ1);walkSeg(WX1,-16.2,Bd.x0,-13.8);walkSeg(WX1,28.8,Bd.x0,31.2);walkSeg(CX0,CZ0,CX1,CZ1);
BX(Bd.x0-1.2,.1,-16.2,Bd.x0,FY,-13.8,K.std('#8a8f93',.9));BX(Bd.x0-1.2,.1,28.8,Bd.x0,FY,31.2,K.std('#8a8f93',.9));// 문 앞 경사(턱 없음)
BX((WX0+WX1)/2-.04,.1,WZ0,(WX0+WX1)/2+.04,.106,WZ1,M.line);
archRoof('z',WZ0,JZ0,(WX0+WX1)/2,2.4,2.4);archRoof('z',JZ1,WZ1-.4,(WX0+WX1)/2,2.4,2.4);archRoof('x',WX1+.2,Bd.x0-.2,-15,2.4,2.4);archRoof('x',WX1+.2,Bd.x0-.2,30,2.4,2.4);
// 갈림길 안내
K.signBoard(K.plateSign('↑ 2동 북문 · ↓ 큰길 · → 2동 남문','#1d6d3b'),1.8,.26,WX0-.08,1.9,22,-PI/2,true);
K.signBoard(K.plateSign('← 1공장(복지동) · → 2동','#1d6d3b'),1.6,.26,(JX0+JX1)/2,2.75,JZ1+.05,0,true);
// ---------- 6) 집결지③(2동 남서쪽 잔디, 벽에서 1.5 m+ · 트럭 길 밖) ----------
{[[56,41.5,80,41.62],[56,45.38,80,45.5],[56,41.5,56.12,45.5],[79.88,41.5,80,45.5]].forEach(r=>BX(r[0],0,r[1],r[2],.03,r[3],K.std('#2e7d32',.8)));
 const g=G(60,43.5,PI,R);B(.1,2.4,.1,M.dark,0,1.2,0,g);const t=K.signMat('asm3',256,256,(c,W,H)=>{c.fillStyle='#2e7d32';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 60px sans-serif';c.textAlign='center';c.fillText('집결지',W/2,96);c.font='900 110px sans-serif';c.fillText('③',W/2,210)});B(.9,.9,.05,M.white,0,2.6,0,g);K.plane(.84,.84,t,0,2.6,.03,g)}
STG.assembly=new THREE.Vector3(68,0,43.5);
// ---------- 7) 밤 조명: 트럭 마당 가로등 · 2동 벽등 ----------
if(window.NIGHTL){const NL=window.NIGHTL;[[120,-28],[120,-4],[120,20],[120,44],[146,-6],[146,20]].forEach(([x,z])=>NL.street(x,z,1));
 [[-15],[30],[10]].forEach(([z])=>NL.wallpack(Bd.x0-.25,4.2,z,-1,0,4));[66,90].forEach(x=>NL.wallpack(x,4.2,Bd.z1+.2,0,1,4.5))}
// ---------- 마무리: 합치기(움직이지 않는 것) ----------
const OG=new THREE.Group();const mine=K.ROOT.children.slice(n0);mine.forEach(o=>OG.add(o));const out=K.mergeStatic(OG);out.name='stage2';STG.group=out;
// ---------- 길찾기 격자: 2동 벽·물건 찍기 ----------
// facilities.js는 격자가 생기자마자 한 번 찍고 끝 → 이 파일 것(벽·울타리·초소·소화기…)은 여기서 따로 찍고, 격자가 다시 만들어지면 다시 찍음
const MYOB=(FAC.obstacles||[]).slice(ob0);STG.obstacles=MYOB;
const NV=window.NAVG,INF=.35;
function setRect(g,r){const GW=NV.GW,GH=g.length/GW|0,CS=NV.CS;const i0=Math.max(0,Math.ceil((r[0]-INF-NV.GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-NV.GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-NV.GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-NV.GZ0)/CS+1e-6));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=NV.GX0+i*CS,z=NV.GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=1}}
const PROBE=[Bd.x1,-20];// 동쪽 벽 한 칸 — 막혀 있으면 찍힌 것
function okG(){const g=S.gridP;if(!g)return false;const c=S.cell(PROBE[0],PROBE[1]);return !!g[c[1]*NV.GW+c[0]]}
function stampS2(){const g=S.gridP;if(!g||!FAC.navReady)return false;MYOB.forEach(r=>setRect(g,r));STG.navOK=true;return true}
setInterval(()=>{if(FAC.navReady&&S.gridP&&!okG())stampS2()},1000);
STG.built=true;
})();
