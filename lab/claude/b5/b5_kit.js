// 클로드 B5 — 공용 도구(엔진 쪽). 평면 격자, 빛 굽기 계산, 상자 묶음, 사람 걸음새.
// 나중에 dept_build.js 에 붙일 수 있게 THREE 말고는 아무 것도 기대지 않음.
(function(){
'use strict';
const K={};
K.clamp=(v,a,b)=>v<a?a:v>b?b:v;
K.lerp=(a,b,t)=>a+(b-a)*t;
K.smooth=(a,b,v)=>{const t=K.clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
K.hex=h=>{const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
K.mul=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
K.scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
K.mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// 씨앗 있는 난수(매번 같은 그림)
K.rng=seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
K.pip=(ring,x,z)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
K.bbox=ring=>{let b=[1e9,1e9,-1e9,-1e9];for(const p of ring){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])}return b};

// ── 격자: 0.1m 칸마다 구역 번호 ──
// 1 주차, 2 로비, 3 직원 통로, 4 막힌 방(코어·설비)
K.Grid=function(X0,Z0,W,D,cell){
  const g={X0,Z0,cell,nx:Math.round(W/cell),nz:Math.round(D/cell)};
  g.z=new Uint8Array(g.nx*g.nz).fill(1);g.kind=new Uint8Array(g.nx*g.nz);
  g.at=(i,j)=>i<0||j<0||i>=g.nx||j>=g.nz?0:g.z[j*g.nx+i];
  g.cx=i=>X0+(i+.5)*cell;g.cz=j=>Z0+(j+.5)*cell;
  g.fill=(ring,zone,kind)=>{const b=K.bbox(ring);const i0=Math.max(0,Math.floor((b[0]-X0)/cell)),i1=Math.min(g.nx-1,Math.ceil((b[2]-X0)/cell)),j0=Math.max(0,Math.floor((b[1]-Z0)/cell)),j1=Math.min(g.nz-1,Math.ceil((b[3]-Z0)/cell));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(K.pip(ring,g.cx(i),g.cz(j))){g.z[j*g.nx+i]=zone;g.kind[j*g.nx+i]=kind||0}};
  g.zoneAt=(x,z)=>g.at(Math.floor((x-X0)/cell),Math.floor((z-Z0)/cell));
  return g;
};
// 막힌 칸까지 거리(m) — 두 번 훑는 거리 변환
K.distField=(nx,nz,cell,isSolid)=>{const INF=1e9,d=new Float32Array(nx*nz);for(let k=0;k<nx*nz;k++)d[k]=isSolid(k)?0:INF;
  const a=1,b=1.4142;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;let v=d[k];if(i>0)v=Math.min(v,d[k-1]+a);if(j>0){v=Math.min(v,d[k-nx]+a);if(i>0)v=Math.min(v,d[k-nx-1]+b);if(i<nx-1)v=Math.min(v,d[k-nx+1]+b)}d[k]=v}
  for(let j=nz-1;j>=0;j--)for(let i=nx-1;i>=0;i--){const k=j*nx+i;let v=d[k];if(i<nx-1)v=Math.min(v,d[k+1]+a);if(j<nz-1){v=Math.min(v,d[k+nx]+a);if(i<nx-1)v=Math.min(v,d[k+nx+1]+b);if(i>0)v=Math.min(v,d[k+nx-1]+b)}d[k]=v}
  for(let k=0;k<nx*nz;k++)d[k]*=cell;return d};
// 긴 줄조명이 바닥을 비추는 세기(닫힌 꼴 적분). r: 줄에서 옆 거리, h: 높이, s1..s2: 줄 위 구간(점 기준)
K.lineE=(r,h,s1,s2)=>{const a2=r*r+h*h,a=Math.sqrt(a2);const F=s=>s/(2*a2*(a2+s*s))+Math.atan(s/a)/(2*a2*a);return h*h*(F(s2)-F(s1))};
K.pointE=(r2,h)=>{const q=r2+h*h;return h*h/(q*q)};
// 겹선형 표본
K.sample=(arr,nx,nz,u,v,ch,stride)=>{stride=stride||1;u=K.clamp(u,0,nx-1.001);v=K.clamp(v,0,nz-1.001);const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  const g=(ii,jj)=>arr[(jj*nx+ii)*stride+(ch||0)];
  return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv};

// ── 상자 묶음: 작은 상자를 한 번에(InstancedMesh). 남산처럼 상자마다 색 ──
K.Boxes=function(){const L=[];return{
  add(x,y,z,sx,sy,sz,col,ry){L.push([x,y,z,sx,sy,sz,col,ry||0]);},
  count:()=>L.length,
  build(THREE,mat,geo){if(!L.length)return null;geo=geo||new THREE.BoxGeometry(1,1,1);const m=new THREE.InstancedMesh(geo,mat,L.length);const o=new THREE.Object3D();const c=new THREE.Color();
    L.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.rotation.set(0,b[7],0);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix);c.setRGB(b[6][0],b[6][1],b[6][2]);m.setColorAt(i,c)});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m}}};

// 모서리 둥근 상자(남산 bevel 느낌)
K.roundBox=(THREE,r,seg)=>{const g=new THREE.BoxGeometry(1,1,1,seg||3,seg||3,seg||3);const p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const s=[Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)],a=[Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)];
    const inner=a.map(q=>Math.min(q,.5-r));const d=[a[0]-inner[0],a[1]-inner[1],a[2]-inner[2]];const l=Math.hypot(...d);
    if(l>1e-6){const k=r/l;v.set(s[0]*(inner[0]+d[0]*k),s[1]*(inner[1]+d[1]*k),s[2]*(inner[2]+d[2]*k))}p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g};

// ── 걸음새: lab/gpt/c13 과 같은 10점 발 자세 + 엉덩이 높이(다리 0.914m) ──
const GK=[0,.10,.20,.36,.50,.60,.70,.80,.90,.96,1],GP=[[.348,.075,.20],[.232,.075,0],[.116,.075,0],[-.0696,.075,0],[-.232,.075,0],[-.348,.075,-.35],[-.25,.19,-.65],[0,.26,0],[.25,.17,.20],[.32,.10,.20],[.348,.075,.20]];
K.gaitFoot=f=>{const u=((f%1)+1)%1;let i=0;while(i<GK.length-2&&u>GK[i+1])i++;const t=(u-GK[i])/(GK[i+1]-GK[i]),a=GP[i],b=GP[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
K.gaitHip=f=>Math.min(.980,...[K.gaitFoot(f),K.gaitFoot(f+.5)].map(a=>a[1]+Math.sqrt(Math.max(0,.914*.914-a[0]*a[0]))));
K.STRIDE=1.16;
// 두 마디 IK: 엉덩이 h, 발목 a, 넓적다리 l1, 정강이 l2, 무릎이 앞으로(fw) 굽음
K.ik2=(h,a,l1,l2,fw)=>{const dx=a[0]-h[0],dy=a[1]-h[1],dz=a[2]-h[2];let d=Math.hypot(dx,dy,dz);d=Math.min(d,l1+l2-1e-4);const ux=dx/d,uy=dy/d,uz=dz/d;
  const x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x));
  // 굽는 쪽: fw 에서 다리 방향 성분 뺀 것
  let px=fw[0]-ux*(fw[0]*ux+fw[1]*uy+fw[2]*uz),py=fw[1]-uy*(fw[0]*ux+fw[1]*uy+fw[2]*uz),pz=fw[2]-uz*(fw[0]*ux+fw[1]*uy+fw[2]*uz);const pl=Math.hypot(px,py,pz)||1;px/=pl;py/=pl;pz/=pl;
  return [h[0]+ux*x+px*y,h[1]+uy*x+py*y,h[2]+uz*x+pz*y]};

window.B5K=K;
})();
