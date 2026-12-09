// 그리기 최적화(optimize.js) — 2026-12-10, STAGE2.md 3장 1번. 모양은 그대로, 그리는 횟수만 줄임.
// 1) 움직이지 않는 1단계 설비 묶음(index.html P1G — 처음부터 '나중에 재질별로 합침'으로 만든 그룹)을 재질별로 한 덩어리로 합침.
//    움직이는 것(리프트 테이블 가위 팔 등)은 P1G에 넣지 않음. 합친 뒤 원래 조각은 지움(같은 자리·같은 재질 → 보이는 모습 같음).
// 2) 픽셀 비율 상한 1.5(폰 고해상도에서 픽셀 수 약 2.25배 → 1배 아래로). 글씨·모서리가 아주 조금 덜 날카로움.
(function(){
'use strict';
const boot=()=>{if(/noopt/.test(location.search))return;/* 시험: ?noopt 면 안 함(전·후 비교) */const S=window.SIM;if(!S||!S.R||!S.scene||!S.W||S.W.length<13||!window.PERF){setTimeout(boot,500);return}setTimeout(()=>{try{run(S)}catch(e){console.warn('optimize',e)}},1500)};boot();
function mergeGroup(THREE,grp){grp.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(grp.matrixWorld).invert();const buckets=new Map();const kill=[];
 for(const o of grp.children){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||o.userData.keep||!o.visible)continue;const g=o.geometry;if(!g||!g.attributes.position||!g.attributes.normal)continue;
  const uv=!!g.attributes.uv;const key=o.material.uuid+'|'+uv+'|'+o.castShadow+'|'+o.receiveShadow;let b=buckets.get(key);if(!b){b={mat:o.material,uv,cast:o.castShadow,recv:o.receiveShadow,list:[]};buckets.set(key,b)}b.list.push(o)}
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
 window.OPT=R;S.R.shadowMap.needsUpdate=true}
})();
