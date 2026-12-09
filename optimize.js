// 그리기 최적화(optimize.js) — 2026-12-10, STAGE2.md 3장 1번. 모양은 그대로, 그리는 횟수만 줄임.
// 1) 움직이지 않는 1단계 설비 묶음(index.html P1G — 처음부터 '나중에 재질별로 합침'으로 만든 그룹)을 재질별로 한 덩어리로 합침.
//    움직이는 것(리프트 테이블 가위 팔 등)은 P1G에 넣지 않음. 합친 뒤 원래 조각은 지움(같은 자리·같은 재질 → 보이는 모습 같음).
// 2) 픽셀 비율 상한 1.5(폰 고해상도에서 픽셀 수 약 2.25배 → 1배 아래로). 글씨·모서리가 아주 조금 덜 날카로움.
(function(){
'use strict';
const boot=()=>{if(/noopt(?!2)/.test(location.search))return;/* 시험: ?noopt 면 안 함(전·후 비교) */const S=window.SIM;if(!S||!S.R||!S.scene||!S.W||S.W.length<13||!window.PERF){setTimeout(boot,500);return}setTimeout(()=>{try{run(S)}catch(e){console.warn('optimize',e)}},1500)};boot();
function mergeGroup(THREE,grp,cell){/* cell: 구역(m)별로 나눠 합침 — 화면 밖 구역은 그리기에서 빠지게 */grp.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(grp.matrixWorld).invert();const buckets=new Map();const kill=[];
 for(const o of grp.children){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||o.userData.keep||!o.visible)continue;const g=o.geometry;if(!g||!g.attributes.position||!g.attributes.normal)continue;
  const uv=!!g.attributes.uv;let ck='';if(cell){const p=new THREE.Vector3();o.getWorldPosition(p);ck='|'+Math.floor(p.x/cell)+','+Math.floor(p.z/cell)}const key=o.material.uuid+'|'+uv+'|'+o.castShadow+'|'+o.receiveShadow+ck;let b=buckets.get(key);if(!b){b={mat:o.material,uv,cast:o.castShadow,recv:o.receiveShadow,list:[]};buckets.set(key,b)}b.list.push(o)}
 let made=0,removed=0;const m=new THREE.Matrix4(),nm=new THREE.Matrix3();
 for(const b of buckets.values()){if(b.list.length<2)continue;let n=0;const parts=b.list.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;n+=g.attributes.position.count;return [o,g]});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=b.uv?new Float32Array(n*2):null;let k=0;const v=new THREE.Vector3();
  for(const [o,g] of parts){o.updateMatrixWorld(true);m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;
   for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);P[(k+i)*3]=v.x;P[(k+i)*3+1]=v.y;P[(k+i)*3+2]=v.z;v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[(k+i)*3]=v.x;N[(k+i)*3+1]=v.y;N[(k+i)*3+2]=v.z;if(U){U[(k+i)*2]=ua.getX(i);U[(k+i)*2+1]=ua.getY(i)}}
   k+=pa.count;if(g!==o.geometry)g.dispose()}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();bg.computeBoundingBox();
  const mm=new THREE.Mesh(bg,b.mat);mm.castShadow=b.cast;mm.receiveShadow=b.recv;mm.userData.merged=b.list.length;mm.name='merged';grp.add(mm);made++;
  for(const o of b.list){grp.remove(o);removed++;kill.push(o)}}
 return {made,removed}}
function run(S){const THREE=S.THREE;const R={};
 if(S.P1G){R.p1g=mergeGroup(THREE,S.P1G)}
 const pr0=S.R.getPixelRatio();if(pr0>1.5){S.R.setPixelRatio(1.5);const c=S.R.domElement;S.R.setSize(c.clientWidth,c.clientHeight,false)}R.pr=[pr0,S.R.getPixelRatio()];
 window.OPT=R;S.R.shadowMap.needsUpdate=true;
 if(/noopt2/.test(location.search))return;/* 시험: ?noopt2 면 2차(그림자·낱개 합치기)만 끔 */nearShadow(S,R);setTimeout(()=>{try{staticMerge(S,R)}catch(e){console.warn('optimize static',e)}},200)}
// 3) 그림자는 보는 곳 근처만(2026-12-10 2차): 해 그림자 카메라를 화면 가운데(ctl.target)로 옮기고 화면 크기에 맞게 좁힘(18~60m).
//    같은 2048 그림자 지도를 좁은 곳에 쓰니 가까이 볼 때 그림자가 더 또렷해지고, 화면 밖 물건은 그림자 그리기에서 빠짐. 1m 단위로 움직여 떨림 방지.
function nearShadow(S,R){const sun=S.sun;if(!sun)return;const cam=S.cam,ctl=S.ctl;if(!sun.target.parent)S.scene.add(sun.target);const off=sun.position.clone().sub(sun.target.position);let last='';R.shadow={off:off.toArray()};
 (function step(){requestAnimationFrame(step);try{const hw=(cam.right-cam.left)/2/cam.zoom,hh=(cam.top-cam.bottom)/2/cam.zoom;const half=Math.max(18,Math.min(60,Math.ceil(Math.hypot(hw,hh)*1.25/4)*4));
  const cx=Math.round(ctl.target.x),cz=Math.round(ctl.target.z);const key=cx+','+cz+','+half;if(key===last)return;last=key;
  sun.target.position.set(cx,0,cz);sun.target.updateMatrixWorld();sun.position.set(cx+off.x,off.y,cz+off.z);const c=sun.shadow.camera;c.left=-half;c.right=half;c.top=half;c.bottom=-half;c.updateProjectionMatrix();S.R.shadowMap.needsUpdate=true;R.shadow.half=half}catch(e){}})()}
// 4) 움직이지 않는 낱개 조각 합치기(2차): 장면에 바로 붙은 불투명 조각 가운데 같은 재질을 쓰는 것끼리. 빼는 것: 투명·빛나는 재질(등·표시등),
//    엑스레이로 흐려지는 벽(XR), 여러 층 건물 층 보기(FLOORVIEW) 구역 안, 숨겨진 것, keep 표시, 20초 동안 한 번이라도 움직이거나 보였다 숨은 것.
function staticMerge(S,R){const THREE=S.THREE,scene=S.scene;const XR=new Set([...(S.XR?S.XR.back:[]),...(S.XR?S.XR.left:[])]);
 const FV=(window.FLOORVIEW&&FLOORVIEW.list)||[];const inFV=p=>FV.some(b=>b.rect&&p.x>b.rect[0]-1&&p.x<b.rect[2]+1&&p.z>b.rect[1]-1&&p.z<b.rect[3]+1);
 const ok=o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible||o.userData.keep||XR.has(o))return false;const m=o.material;if(!m||Array.isArray(m)||m.transparent||m.opacity<1)return false;
  if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.02)return false;const g=o.geometry;if(!g||!g.attributes.position||!g.attributes.normal||g.morphAttributes&&Object.keys(g.morphAttributes).length)return false;
  const p=new THREE.Vector3();o.getWorldPosition(p);return !inFV(p)};
 const cand=scene.children.filter(ok).map(o=>({o,m:o.matrixWorld.clone(),mat:o.material}));R.static={cand:cand.length};
 setTimeout(()=>{try{const still=cand.filter(c=>c.o.parent===scene&&c.o.visible&&c.o.material===c.mat&&c.o.matrixWorld.equals(c.m)&&ok(c.o)).map(c=>c.o);
  const holder=new THREE.Group();holder.name='staticMerged';scene.add(holder);
  // mergeGroup는 그룹 자식만 합치므로, 장면 좌표 그대로 holder로 옮겨 담음(holder는 원점·회전 없음 → 위치 그대로)
  const byMat=new Map();for(const o of still){const k=o.material.uuid;(byMat.get(k)||byMat.set(k,[]).get(k)).push(o)}
  let moved=0;for(const [k,l] of byMat){if(l.length<2)continue;for(const o of l){holder.attach(o);moved++}}
  const r=mergeGroup(THREE,holder,12);R.static.merged=r;R.static.moved=moved;S.R.shadowMap.needsUpdate=true}catch(e){console.warn('static merge',e)}},20000)}
})();
