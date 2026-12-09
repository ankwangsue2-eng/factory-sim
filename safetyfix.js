// 추락·개구부 안전시설 보완 (safetyfix.js) — facilities.js 다음에 불러옴
// 산업안전보건기준에 관한 규칙 제13조(안전난간: 상부 난간대 90cm 이상·중간 난간대·발끝막이판 10cm 이상·난간기둥),
// 제43조(개구부 방호: 난간·덮개, 작업상 난간 해체 시 추락방호 조치), 제44조(안전대 부착설비), 제30조(계단 난간) 기준으로 빈 곳을 채움.
// 밖으로 내보내는 것: window.ANCHORS = [{pos:THREE.Vector3, zone:'mezzanine-edge'}, ...] (ppe.js 안전대 고리용) — 그 외 전역 없음.
(function(){
const S=window.SIM;if(!S)return;
const THREE=S.THREE,scene=S.scene,MZ=S.MZ,PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);

// ---------- 공용 재질(전부 공유) ----------
const MAT={
 rail:new THREE.MeshStandardMaterial({color:'#f2c230',roughness:.45,metalness:.55}),
 steel:new THREE.MeshStandardMaterial({color:'#7d8790',roughness:.45,metalness:.6}),
 wire:new THREE.MeshStandardMaterial({color:'#2a2d30',roughness:.4,metalness:.7}),
 red:new THREE.MeshStandardMaterial({color:'#d32f2f',roughness:.6}),
 lens:new THREE.MeshStandardMaterial({color:'#ff3b30',emissive:'#ff1a10',emissiveIntensity:.7,roughness:.4}),
 dark:new THREE.MeshStandardMaterial({color:'#263238',roughness:.6})};
function stripeTex(a,b){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,64,64);g.fillStyle=b;
 for(let i=-64;i<128;i+=32){g.beginPath();g.moveTo(i,64);g.lineTo(i+16,64);g.lineTo(i+80,0);g.lineTo(i+64,0);g.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
MAT.hatch=new THREE.MeshStandardMaterial({map:stripeTex('#f2c230','#1b1f24'),roughness:.6,metalness:.2});

// 미터 단위 UV 상자(줄무늬가 늘어나지 않게) — 같은 치수는 공유
const GC={};
function boxG(w,h,d){const k=w+'_'+h+'_'+d;if(GC[k])return GC[k];const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;const sc=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let q=0;q<4;q++){const i=f*4+q;uv.setXY(i,uv.getX(i)*sc[f][0]*3,uv.getY(i)*sc[f][1]*3)}return GC[k]=g}
function cylG(r,h,s=8){const k='c'+r+'_'+h+'_'+s;return GC[k]||(GC[k]=new THREE.CylinderGeometry(r,r,h,s))}

// ---------- 정적 물건은 임시 그룹에 모았다가 재질별로 하나로 합침 ----------
const TMP=new THREE.Group();
function B(w,h,d,m,x,y,z,p=TMP,rz=0,ry=0){const o=new THREE.Mesh(boxG(w,h,d),m);o.position.set(x,y,z);if(rz)o.rotation.z=rz;if(ry)o.rotation.y=ry;p.add(o);return o}
function CY(r,h,m,x,y,z,p=TMP){const o=new THREE.Mesh(cylG(r,h),m);o.position.set(x,y,z);p.add(o);return o}
// 두 점을 잇는 막대(사각 단면)
function bar(a,b,t,m,p=TMP){const d=b.clone().sub(a),L=d.length();const o=new THREE.Mesh(boxG(t,t,+L.toFixed(3)),m);o.position.copy(a).add(b).multiplyScalar(.5);o.lookAt(o.position.clone().add(d));p.add(o);return o}
function wire(a,b,r,m,p=TMP){const d=b.clone().sub(a),L=d.length();const o=new THREE.Mesh(cylG(r,+L.toFixed(3),6),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());p.add(o);return o}
function mergeGroup(src,parent,shadow=true){src.updateMatrixWorld(true);const bk=new Map();
 src.traverse(o=>{if(!o.isMesh)return;if(!bk.has(o.material))bk.set(o.material,[]);bk.get(o.material).push(o)});
 const out=[];bk.forEach((list,m)=>{let n=0;const gs=list.map(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
  gs.forEach(g=>{P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);i+=g.attributes.position.count;g.dispose()});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const me=new THREE.Mesh(bg,m);me.castShadow=shadow;me.receiveShadow=true;parent.add(me);out.push(me)});return out}

// ---------- 안전난간 한 구간 (제13조) ----------
// base=바닥 윗면 높이. 상부 난간대 1.05m, 중간 난간대 0.53m(상부와 바닥의 중간), 발끝막이판 0.12m, 기둥 간격 1.5m 이하
const TOP=1.05,MID=.53,TOE=.12,PT=.06;
function guard(x1,z1,x2,z2,base,o={}){const a=V(x1,0,z1),b=V(x2,0,z2),L=a.distanceTo(b);const p=o.p||TMP;
 [TOP,MID].forEach(h=>bar(V(x1,base+h,z1),V(x2,base+h,z2),PT,o.m||MAT.rail,p));
 if(o.toe!==false){const t=bar(V(x1,base+TOE/2,z1),V(x2,base+TOE/2,z2),.025,MAT.hatch,p);t.scale.set(1,TOE/.025,1)}
 const n=Math.max(1,Math.ceil(L/1.5-1e-6));for(let k=0;k<=n;k++){if((k===0&&o.noStart)||(k===n&&o.noEnd))continue;const t=k/n;B(.07,TOP+.03,.07,o.m||MAT.rail,x1+(x2-x1)*t,base+(TOP+.03)/2,z1+(z2-z1)*t,p)}}

const DM=MZ+.195; // 중층 바닥 윗면
const DL=MZ+.15;  // 계단참 윗면

// =========================================================
// 1) 2층 계단 — 새로 만듦 (제28조: 높이 3m 넘는 계단은 3m 이내마다 길이 1.2m 이상 계단참)
// =========================================================
// 되돌림(U자) 계단. 윗계단: 2층 계단참(x 1.0~2.2, 윗면 4.15) → 동쪽으로 내려가 중간 계단참(윗면 1.9, 깊이 1.3m)
// 아랫계단: 중간 계단참 → 서쪽으로 내려와 x 2.74에서 바닥. 디딤판 너비 0.27m, 챌판 높이 0.1875/0.175m → 경사 약 35°/33°
// 사람 걷는 점은 index.html stairPts와 맞춤. 높이 2m 미만인 중간 계단참은 다른 코드의 "2층(y>2)" 판정에 안 걸림
const SG=.27,STM=new THREE.MeshStandardMaterial({color:'#5d6873',roughness:.5,metalness:.55}),TRD=new THREE.MeshStandardMaterial({color:'#78838c',roughness:.75,metalness:.4});
// 경사 막대: 계단 진행 방향(x)으로 기울어진 상자
function slope(xa,ya,xb,yb,z,w,h,m,dy=0){const L=Math.hypot(xb-xa,yb-ya);const o=new THREE.Mesh(boxG(+L.toFixed(3),h,w),m);o.position.set((xa+xb)/2,(ya+yb)/2+dy,z);o.rotation.z=Math.atan2(yb-ya,xb-xa);TMP.add(o);return o}
function flight(xT,yT,dir,nT,r,z0,z1){
 for(let k=1;k<=nT;k++){const top=yT-k*r,xa=xT+dir*(k-1)*SG,xb=xT+dir*k*SG;B(SG+.02,.05,z1-z0,TRD,(xa+xb)/2,top-.025,(z0+z1)/2);B(.05,.052,z1-z0,MAT.rail,xb-dir*.03,top-.024,(z0+z1)/2)} // 디딤판 + 미끄럼방지 노란 코
 const xA=xT,yA=yT,xB=xT+dir*nT*SG,yB=yT-nT*r; // 디딤판 앞끝 선
 [z0-.04,z1+.04].forEach(z=>{slope(xA,yA,xB,yB,z,.06,.3,STM,-.03); // 옆판(디딤판 위 12cm 올라와 발끝막이 역할)
  slope(xA,yA+TOP-.05,xB,yB+TOP-.05,z,PT,PT,MAT.rail);slope(xA,yA+.5,xB,yB+.5,z,PT,PT,MAT.rail); // 상부 1.0m·중간 0.5m 난간대
  const n=Math.ceil(Math.abs(xB-xA)/1.4);for(let k=0;k<=n;k++){const t=k/n,x=xA+(xB-xA)*t,y=yA+(yB-yA)*t;B(.07,TOP,.07,MAT.rail,x,y+TOP/2-.05,z)}})}
// 윗계단·중간 계단참·아랫계단: index.html walkway로 한 줄에 만듦(디딤판 끝·계단참이 틈 없이 맞닿고, 옆판 끝 수직, 난간·발끝막이가 돌아가는 곳에서 이어짐)
if(S.walkway)S.walkway([V(2.2,DL,2.3),V(5.17,1.9,2.3),V(5.82,1.9,2.3),V(5.82,1.9,1.1),V(5.17,1.9,1.1),V(2.74,.16,1.1)],.57,{frameM:STM,stepM:TRD,colOb:false,cols:[[5.23,.59,1.75],[6.33,.59,1.75],[5.23,2.81,1.75],[6.33,2.81,1.75]]});
else{flight(2.2,DL,1,11,.1875,1.8,2.8);flight(5.17,1.9,-1,9,.175,.6,1.6)}
// 2층 계단참(x 1.0~2.2, z 1.7~2.9) 양옆 난간 + 받침 기둥 2개
guard(1.0,1.73,2.2,1.73,DL);guard(1.0,2.87,2.2,2.87,DL);
[1.76,2.84].forEach(z=>{B(.12,DL-.3,.12,STM,2.14,(DL-.3)/2,z);B(.26,.02,.26,MAT.steel,2.14,.16,z)});
// 계단 입구(아래) 표지
B(.05,1.5,.05,MAT.steel,1.15,.9,.35);S.label('계단 — 난간 잡고 한 칸씩',1.5,.26,'#2e7d32','#fff',1.15,1.55,.38,0);

// =========================================================
// 2) 2층 자재 반입구(x -4~1, z 3) — 들어올림식 안전난간 문 + 수평 구명줄
// =========================================================
const GZ=3.1,GX0=-4,GX1=1,LEAF=(GX1-GX0)/2-.03;
// 경첩 기둥(고정)
[GX0,GX1].forEach(x=>{B(.1,TOP+.15,.1,MAT.rail,x,DM+(TOP+.15)/2-.05,GZ);B(.22,.04,.22,MAT.steel,x,DM-.02,GZ-.05)});
// 들어올리는 문짝 2개(각 2.47m, 상부·중간 난간대·발끝막이판, 노랑·검정 줄무늬)
const DYN=new THREE.Group();DYN.name='safetyfix_dyn';scene.add(DYN);
function leaf(hx,dir){const piv=new THREE.Group();piv.position.set(hx,DM,GZ);DYN.add(piv);const tmp=new THREE.Group();
 const e=dir*LEAF;bar(V(dir*.06,TOP,0),V(e,TOP,0),.07,MAT.hatch,tmp);bar(V(dir*.06,MID,0),V(e,MID,0),.06,MAT.hatch,tmp);
 const t=bar(V(dir*.06,TOE/2+.01,0),V(e,TOE/2+.01,0),.025,MAT.hatch,tmp);t.scale.set(1,TOE/.025,1);
 B(.07,TOP+.02,.07,MAT.rail,e,(TOP+.02)/2,0,tmp);B(.05,TOP-.1,.05,MAT.rail,dir*LEAF/2,TOP/2+.04,0,tmp);
 B(.06,.12,.1,MAT.red,e-dir*.02,TOP,.0,tmp); // 걸쇠
 mergeGroup(tmp,piv);return piv}
const leaves=[leaf(GX0,1),leaf(GX1,-1)];
// 문짝 표지(앞=+z 바깥, 아래에서도 보이게)
// 양면 표지: 뒷면이 거울글씨로 보이던 것(DoubleSide) → 앞판 + 뒤로 돌린 같은 글씨 판 2장(2026-12-10)
const twin=s=>{s.material.side=THREE.FrontSide;const b=new THREE.Mesh(s.geometry,s.material);b.position.copy(s.position);b.rotation.copy(s.rotation);b.rotation.y+=PI;const ry=s.rotation.y;b.position.x-=Math.sin(ry)*.01;b.position.z-=Math.cos(ry)*.01;s.parent.add(b);return b};
leaves.forEach((p,i)=>{const s=S.label('개방 시 안전대 체결',1.3,.22,'#c62828','#fff',(i?-1:1)*LEAF*.55,.8,.05,0,p);twin(s)});

// 수평 구명줄(안전대 부착설비, 제44조) — 반입구 1.5~2.7m 뒤, 바닥 위 2.1m. 지주 2개 + 와이어 + 완충기 + 셔틀링
const LZ=.4,LY=DM+2.1,LXa=-4.5,LXb=.85;
[LXa,LXb].forEach(x=>{B(.14,2.3,.14,MAT.rail,x,DM+1.15,LZ);B(.36,.03,.36,MAT.steel,x,DM+.015,LZ);[-1,1].forEach(s=>{CY(.02,.05,MAT.steel,x+s*.13,DM+.04,LZ+.13);CY(.02,.05,MAT.steel,x+s*.13,DM+.04,LZ-.13)});
 B(.18,.08,.18,MAT.steel,x,LY+.06,LZ)});
wire(V(LXa+.07,LY,LZ),V(LXb-.07,LY,LZ),.012,MAT.wire);
B(.28,.07,.07,MAT.red,LXb-.3,LY,LZ);B(.16,.05,.05,MAT.steel,LXa+.25,LY,LZ); // 완충기(빨강)·턴버클
{const rg=new THREE.TorusGeometry(.035,.009,5,10);[-3.4,-2.2,-1,.1].forEach(x=>{const r=new THREE.Mesh(rg,MAT.steel);r.position.set(x,LY,LZ);r.rotation.y=PI/2;TMP.add(r)})}
{const s=S.label('수평 구명줄 — 안전대 고리 거는 곳',2.4,.26,'#1565c0','#fff',(LXa+LXb)/2,LY-.3,LZ+.01,0);twin(s)}
// 고리 걸 수 있는 점(구명줄 위 1m 간격)
const ANCHORS=[];for(let x=-4;x<=.51;x+=1)ANCHORS.push({pos:V(+x.toFixed(2),LY,LZ),zone:'mezzanine-edge'});
window.ANCHORS=ANCHORS;

// 기존 빨간 테이프(난간 대신 쳐 있던 것) 숨김 — 문으로 바꿈
scene.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===5&&o.geometry.parameters.height===.05&&Math.abs(o.position.x+1.5)<.01&&Math.abs(o.position.z-3.05)<.01)o.visible=false});

// =========================================================
// 3) 그 밖의 빈 곳(표지·방호)
// =========================================================
// 중층 바깥 난간: 추락주의·적재하중 표지(남쪽 고정 난간 바깥면)
{const a=S.label('추락주의',1.0,.32,'#f2c230','#1b1f24',-8.5,DM+.8,3.06,0);const b=S.label('바닥 적재하중 500kg/㎡',1.7,.26,'#ffffff','#c62828',-11.2,DM+.8,3.06,0);
 const c=S.label('추락주의',1.0,.32,'#f2c230','#1b1f24',1.06,DM+.8,-2,PI/2)}
// 크레인 인양구역(짐 아래 통행금지) — 반입구 아래~자재 적치 지점 바닥 테두리
{const x0=-5.4,x1=-.95,z0=3.3,z1=8.1,w=.14,y=.175;const mk=(cx,cz,lx,lz)=>{const m=new THREE.Mesh(boxG(+lx.toFixed(3),.02,+lz.toFixed(3)),MAT.hatch);m.position.set(cx,y,cz);m.castShadow=false;TMP.add(m)};
 mk((x0+x1)/2,z0,x1-x0,w);mk((x0+x1)/2,z1,x1-x0,w);mk(x0,(z0+z1)/2,w,z1-z0);mk(x1,(z0+z1)/2,w,z1-z0);
 const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d');g.font='900 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(242,194,48,.95)';g.fillText('인양구역 — 짐 아래 통행금지',512,84);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.47),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.set(-PI/2,0,0);m.position.set(-3.55,.172,4.0);scene.add(m)/* 2026-12-10: 끝이 녹색 보행통로(x -1.6~) 밑으로 잘리던 것 — 줄여서 테두리 안(x -5.05~-2.05)에 */}
// 로봇 셀 남쪽 열린 면(파렛트 꺼내는 곳) — 광커튼 기둥 2개 + 출입금지 표지 (울타리 끝 기둥 자리, 길 막지 않음)
[[14.6,1],[19.4,-1]].forEach(([x,s])=>{B(.12,1.9,.12,MAT.rail,x,.95+.15,-10.25);B(.03,1.5,.05,MAT.lens,x+s*.075,1.05+.15,-10.25);B(.2,.03,.2,MAT.dark,x,.165,-10.25)});
S.label('로봇 작동 중 출입금지 · 광커튼 연동',2.0,.24,'#c62828','#fff',19.46,1.25,-11.4,PI/2);
// 신호등(적·황·녹) — 동쪽 광커튼 기둥 위, 상태에 따라 켜짐(합치지 않음)
const LAMP=['#ff2a1a','#ffb300','#2ecc40'].map((c,i)=>{const m=new THREE.Mesh(boxG(.13,.13,.13),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.4}));m.position.set(19.4,2.18+(2-i)*.14,-10.25);m.userData.c=c;scene.add(m);return m});
B(.05,.1,.05,MAT.dark,19.4,2.07,-10.25);

mergeGroup(TMP,scene);

// ---------- 로봇 셀 광커튼 ----------
// 셀 안(x 14.7~19.3, z -17.5~-10.25)에 사람이 있으면 window.ROBOT_HOLD=true → index.html robotBrain이 그 자리에서 멈춤.
// 사람이 나가고 2초 지나면 리셋·재가동. 정비(maintenance.js S.MAINT.ACT에 로봇 작업이 있을 때)는 LOTO 중이라 광커튼 무효(뮤팅) — 정비 쪽 로봇 조작과 다투지 않음.
const RC={x0:14.7,x1:19.3,z0:-17.5,z1:-10.25};let lcTrip=false,lcClear=0,lcMute=false;window.ROBOT_HOLD=false;
function inCell(o){if(!o||!o.root||!o.root.visible||o.root.parent!==scene)return false;if(o.role==='지게차 운전')return false;const p=o.root.position;return p.y<2&&p.x>RC.x0&&p.x<RC.x1&&p.z>RC.z0&&p.z<RC.z1}
function lamp(i){LAMP.forEach((m,k)=>m.material.emissiveIntensity=k===i?1.4:0)}lamp(2);
function curtain(dt){const MT=S.MAINT;const mute=!!(MT&&MT.ACT&&MT.ACT.some(j=>j.m&&j.m.id==='robot'&&!j.done));
 if(mute!==lcMute){lcMute=mute;if(mute){lcTrip=false;window.ROBOT_HOLD=false;S.log('로봇 정비 중 — 광커튼 뮤팅(정비 LOTO 우선)','flow')}}
 if(mute){lamp(1);return}
 let hit=false;for(const a of [S.W,S.extras,S.OFF,window.FAC&&window.FAC.people])if(a)for(const o of a)if(inCell(o)){hit=true;break}
 if(hit){lcClear=0;if(!lcTrip){lcTrip=true;window.ROBOT_HOLD=true;S.log('광커튼 감지 — 로봇 비상정지','minor');if(window.HUD&&HUD.toast)HUD.toast('광커튼 감지 — 로봇 비상정지','danger',3000)}}
 else if(lcTrip){lcClear+=dt;if(lcClear>2){lcTrip=false;window.ROBOT_HOLD=false;S.log('광커튼 해제 — 사람 나감 확인, 리셋 후 로봇 재가동','flow')}}
 lamp(lcTrip?0:2)}
// ---------- 반입구 문 열고 닫기 ----------
// 크레인이 짐을 달고 반입구 쪽으로 올 때·내려놓는 동안 열고, 끝나면 닫음. 추락 사고 진행 중엔 열린 채(문 열린 반입구에서 안전대 없이 짐 잡다 떨어짐)
const kids=S.crane.children.filter(c=>c.isMesh);const hook=kids[3];
let ang=0,last=performance.now(),openState=false;
function wantOpen(){const G=S.G;if(G.ev&&G.ev.T&&G.ev.T.k==='추락')return true;const h=S.hookT,d=Math.hypot(h.x-S.mezDrop.x,h.z-S.mezDrop.z);
 const carrying=hook&&hook.children.some(c=>!c.userData.isModel);return (carrying&&d<3.5)||(d<.5&&h.y<6.35)}
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;try{
 const w=wantOpen();if(w!==openState){openState=w}
 curtain(S.G.dt);const tg=openState?1.35:0;if(ang!==tg){const st=dt*1.6;ang=Math.abs(tg-ang)<=st?tg:ang+Math.sign(tg-ang)*st;leaves[0].rotation.z=ang;leaves[1].rotation.z=-ang}
}catch(e){console.warn('safetyfix',e)}})(last);
})();
