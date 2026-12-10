// 밤 조명 (nightlights.js) — 2026-12-10, 광수 "밤에도 나오게(낮과 같은 빠르기)"에 맞춘 밤 볼거리
// 폰 성능: 진짜 빛(PointLight·SpotLight)·그림자 없음. 등 머리는 발광 재질, 땅에 비친 빛은 덧셈 섞기 원판(빛 웅덩이) 1장씩 → 그리기 몇 번만 늘어남.
// 밝기는 낮 0 → 퇴근(16:00~) 약간 → 밤 1. index.html 하늘 밝기(dl)와 같은 기준(SIM.PH).
// 놓는 곳(사람·차 길을 막지 않는 곳만 — 새 기둥은 길 밖, 울타리 기둥 자리는 그 기둥을 높인 것):
//  ① 가로등: 큰길 남쪽 가장자리(z 57.6) — 버스베이·승강장(x -42~-18)·횡단보도(x -17~-13)는 비움
//  ② 공장 외등: 1공장 남쪽 벽(z 23) 위 벽등 — 출입구·입출고장 셔터 양옆
//  ③ 정문 울타리 등주: 울타리 기둥 자리(z 46)
//  ④ 경비실(정문) 앞 처마 밑 벽등
// 새 등은 L 목록에 한 줄 추가(종류, 자리, 빛 웅덩이 반지름).
(function(){
const S=window.SIM;if(!S||!S.THREE)return;const THREE=S.THREE,scene=S.scene,G=S.G;
const M={pole:new THREE.MeshStandardMaterial({color:'#4b555e',roughness:.5,metalness:.6}),
 head:new THREE.MeshStandardMaterial({color:'#2f363c',roughness:.5,metalness:.5}),
 lens:new THREE.MeshStandardMaterial({color:'#fff3d6',emissive:'#000000',emissiveIntensity:1.6,roughness:.3})};
// 빛 웅덩이(가운데 밝고 가장자리 0) — 캔버스 한 장을 모두 같이 씀
const pt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'rgba(255,226,170,1)');r.addColorStop(.35,'rgba(255,214,150,.55)');r.addColorStop(.75,'rgba(255,200,130,.14)');r.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
const poolM=new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const poolG=new THREE.CircleGeometry(1,28);poolG.rotateX(-Math.PI/2);
const BG=new THREE.BoxGeometry(1,1,1),CG=new THREE.CylinderGeometry(1,1,1,10);
function box(w,h,d,m,x,y,z,p){const o=new THREE.Mesh(BG,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=false;p.add(o);return o}
function cyl(r,h,m,x,y,z,p){const o=new THREE.Mesh(CG,m);o.scale.set(r,h,r);o.position.set(x,y,z);o.castShadow=false;p.add(o);return o}
const ROOT=new THREE.Group();ROOT.name='nightlights';scene.add(ROOT);
const POOLS=[];
function pool(x,z,r,y){const o=new THREE.Mesh(poolG,poolM);o.scale.set(r,1,r);o.position.set(x,y,z);o.renderOrder=2;o.frustumCulled=true;ROOT.add(o);POOLS.push(o);return o}
// 가로등: 기둥 8 m, 길 쪽(북쪽, -z)으로 팔 1.8 m, 등 머리 아래 발광판
function street(x,z,dir){const g=new THREE.Group();g.position.set(x,0,z);ROOT.add(g);cyl(.09,8,M.pole,0,4,0,g);cyl(.16,.5,M.pole,0,.25,0,g);
 const a=box(.08,.08,1.9,M.pole,0,7.95,dir*.95,g);box(.36,.14,.7,M.head,0,7.95,dir*1.75,g);box(.3,.03,.6,M.lens,0,7.87,dir*1.75,g);pool(x,z+dir*2.4,7.5,.07)}
// 벽등: 벽에 붙은 작은 등(밖을 향함 — out = 벽에서 나오는 방향 +z/-z/+x/-x)
function wallpack(x,y,z,ox,oz,r,gy){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(ox,oz);ROOT.add(g);box(.36,.28,.18,M.head,0,0,.09,g);box(.3,.03,.14,M.lens,0,-.15,.11,g);pool(x+ox*2.2,z+oz*2.2,r,gy==null?.18:gy)}
// 울타리 등주: 기둥 6 m + 등 머리 둘(안·밖)
function fencePole(x,z){const g=new THREE.Group();g.position.set(x,0,z);ROOT.add(g);cyl(.07,6,M.pole,0,3,0,g);for(const s of [-1,1]){box(.06,.06,.7,M.pole,0,5.95,s*.35,g);box(.3,.12,.4,M.head,0,5.95,s*.7,g);box(.26,.03,.34,M.lens,0,5.88,s*.7,g)}pool(x,z-2,5.5,.18);pool(x,z+2.2,5,.08)}
// ---- 목록 ----
for(const x of [-96,-72,-50,-6,18,42,66,90])street(x,57.6,-1);
for(const x of [-20,-11,11,26])wallpack(x,5.2,23.12,0,1,5.5);// 1공장 남쪽 벽(출입구 셔터 x -7.9~7.9 · 입출고장 셔터 x 16.1~23.9 양옆)
for(const x of [-36,-24,9])fencePole(x,46);// 울타리 기둥 자리(index.html 기둥 x -42~-9·6·9, 3 m 간격)
wallpack(8,2.6,43.6,0,1,3.6,.16);// 경비실(정문) 앞 처마 밑
// ---- 매 프레임 ----
let cur=-1;
(function loop(){requestAnimationFrame(loop);const ph=S.PH();const n=ph==='밤'?1:ph==='퇴근'?Math.min(.45,Math.max(0,(G.t-16*60-20)/30)*.45):0;
 if(Math.abs(n-cur)<.002)return;cur=n;poolM.opacity=n*.75;M.lens.emissive.setRGB(n,n*.93,n*.8);M.lens.emissiveIntensity=.3+1.4*n;for(const o of POOLS)o.visible=n>.01})();
window.NIGHTL={ROOT,POOLS,street,wallpack,fencePole};
})();
