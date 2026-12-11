// 차 모델 4종(car_models.js) — 2026-12-11 백화점 지하 주차장용으로 만들고 공용 부품으로 떼어 둠(지금 층에는 안 씀).
// 나중에 맵 끝에서 들어와 주차하는 차(사람처럼 맨 마지막 단계)에 그대로 씀. 지게차 수준 다듬기는 그때.
// 쓰는 법: const m=CARMODELS.make(THREE,'sedan') → {body, dark, matBody, matDark, dim}
//   body = 몸통·지붕(흰색 — InstancedMesh.setColorAt으로 차 색), dark = 유리(앞·뒤 나뉨)·바퀴 4·범퍼·앞등·뒷등·번호판·거울(꼭짓점 색).
//   new THREE.InstancedMesh(m.body,m.matBody,n) + new THREE.InstancedMesh(m.dark,m.matDark,n), 같은 행렬. 로컬 +x = 차 앞, 바닥 y=0. dim = {L 길이, W 폭, …}
//   종류: sedan 승용 4.75 m · suv 4.7 m · compact 경차 3.6 m · van 승합 5.1 m. 모양(geometry)·재질은 THREE마다 한 번 만들어 같이 씀(버리지 말 것).
(function(G){'use strict';
// 세운 차(눈검사 2026-12-11): 차종 ty 0 승용 · 1 SUV · 2 경차 · 3 승합. k 0 = 몸체·지붕(인스턴스 색), 1 = 유리(앞·옆·뒤 나뉨)·바퀴 4(휠)·범퍼·앞등·뒷등·번호판·거울. 로컬 +x = 앞
const CARDIM=[{L:4.75,W:1.85,Hb:.86,Ht:1.45,g0:-1.25,g1:1.0,r0:-1.0,r1:.5,wb:1.42,r:.32},{L:4.7,W:1.9,Hb:1.0,Ht:1.75,g0:-1.85,g1:1.05,r0:-1.75,r1:.7,wb:1.4,r:.36},
 {L:3.6,W:1.6,Hb:.82,Ht:1.5,g0:-1.45,g1:.72,r0:-1.4,r1:.32,wb:1.18,r:.28},{L:5.1,W:1.95,Hb:1.02,Ht:1.95,g0:-2.45,g1:1.75,r0:-2.45,r1:1.42,wb:1.6,r:.34}];
function carGeo(T,ty,k){const C_=T.__deptCar||(T.__deptCar={});const key=ty+'_'+k;if(C_[key])return C_[key];const P=[],Nn=[],Cc=[];const c=new T.Color();const d=CARDIM[ty];const L2=d.L/2,W2=d.W/2;
 const push=(g,h)=>{g=g.index?g.toNonIndexed():g;c.set(h).convertSRGBToLinear();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));Cc.push(c.r,c.g,c.b)}g.dispose()};
 const bx=(x0,y0,z0,x1,y1,z1,h)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);push(g,h)};
 // 사다리꼴 상자(유리 칸): 아래(x a0..a1, 폭 wa) 위(x b0..b1, 폭 wb)
 const hexa=(a0,a1,ya,wa,b0,b1,yb,wb,h)=>{const g=new T.BoxGeometry(1,1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const top=p.getY(i)>0,fx=p.getX(i)>0,fz=p.getZ(i)>0;p.setXYZ(i,top?(fx?b1:b0):(fx?a1:a0),top?yb:ya,(fz?1:-1)*(top?wb:wa))}g.computeVertexNormals();push(g,h)};
 if(k===0){bx(-L2,.3,-W2,L2,d.Hb,W2,'#ffffff');/* 몸통 */bx(-L2+.05,d.Hb-.02,-W2+.04,-L2+.5,d.Hb+.04,W2-.04,'#ffffff');bx(d.r0,d.Ht-.07,-W2+.15,d.r1,d.Ht,W2-.15,'#ffffff');/* 지붕 */
  for(const x of [d.g0+.05,d.r1+.02])bx(x,d.Hb,-W2+.12,x+.08,d.Ht-.06,-W2+.18,'#ffffff'),bx(x,d.Hb,W2-.18,x+.08,d.Ht-.06,W2-.12,'#ffffff')}/* 기둥(A·C) */
 else{hexa(d.g0,d.g1,d.Hb,W2-.07,d.r0,d.r1,d.Ht-.07,W2-.16,'#26313c');/* 유리 */
  for(const x of [(d.r0+d.r1)/2])bx(x-.04,d.Hb+.02,-W2+.06,x+.04,d.Ht-.08,W2-.06,'#1a1d20');/* 가운데 기둥(B) = 앞·뒤 유리 나눔 */
  for(const sx of [-1,1])for(const sz of [-1,1]){const g=new T.CylinderGeometry(d.r,d.r,.24,8);g.rotateX(Math.PI/2);g.translate(sx*d.wb,d.r,sz*(W2-.12));push(g,'#151618');const h=new T.CylinderGeometry(d.r*.58,d.r*.58,.25,6,1,true);h.rotateX(Math.PI/2);h.translate(sx*d.wb,d.r,sz*(W2-.12));push(h,'#9aa0a6')}
  bx(L2-.06,.3,-W2+.05,L2+.03,.52,W2-.05,'#2a2c2f');bx(-L2-.03,.3,-W2+.05,-L2+.06,.52,W2-.05,'#2a2c2f');/* 범퍼 */
  for(const sz of [-1,1]){bx(L2-.02,.62,sz*(W2-.42)-.15,L2+.02,.74,sz*(W2-.42)+.15,'#f2eedc');bx(-L2-.02,.66,sz*(W2-.38)-.15,-L2+.02,.78,sz*(W2-.38)+.15,'#b31818');bx(d.g1-.35,d.Hb+.04,sz*(W2+.02)-.06,d.g1-.2,d.Hb+.16,sz*(W2+.02)+.06,'#1d1f22')}/* 앞등·뒷등·거울 */
  bx(L2+.02,.36,-.24,L2+.045,.48,.24,'#f4f4f0');bx(-L2-.045,.4,-.24,-L2-.02,.52,.24,'#f4f4f0');/* 번호판 */}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.computeBoundingSphere();
 return C_[key]=g}
const KINDS={sedan:0,suv:1,compact:2,van:3};
function make(T,kind){const ty=typeof kind==='number'?kind:KINDS[kind];if(ty===undefined)throw new Error('CARMODELS kind '+kind);
 const M=T.__carM||(T.__carM={b:new T.MeshLambertMaterial({color:0xffffff,fog:false}),d:new T.MeshLambertMaterial({vertexColors:true,fog:false})});
 const g0=carGeo(T,ty,0),g1=carGeo(T,ty,1);g0.userData.shared=g1.userData.shared=true;return{body:g0,dark:g1,matBody:M.b,matDark:M.d,dim:CARDIM[ty]}}
const API={make,KINDS:Object.keys(KINDS),DIM:CARDIM};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.CARMODELS=API;
})(typeof window!=='undefined'?window:globalThis);
