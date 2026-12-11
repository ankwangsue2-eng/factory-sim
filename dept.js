// 백화점 층 보기(dept.js) — 2026-12-11. 이웃 사옥(jyp.js, JYP 말굽 고리)을 백화점으로 보고 지하 5층~옥상 23개 층을 공장처럼 층별로 봄.
// 층 자료: dept/<층>.js(tools/dept_pack.js가 /home/claude/ws/JYP/평면/floors.json에서 만듦) — 고른 층만 그때 불러옴.
// 만들기: dept_build.js(3D + 길찾기 격자 0.25 m를 같은 함수로). 검사: node tools/dept_check.js(층마다 통과해야 올림).
// 층 보기: 공용 FLOORVIEW.register(복지관과 같은 버튼). 사옥 가까이(줌 0.55 이상)에서만 버튼. 다른 층으로 바꾸거나 나가면 앞 층 3D는 버림(dispose). 길찾기 격자는 DEPT.nav[층]에 남김.
// 지하 시점: 고른 층이 지하면 사옥 겉(jyp 전부)과 그 자리 땅을 숨기고, 부지 둘레를 네모로 파낸 구덩이(흙 벽 + 바닥)를 보여 줌 — 위에서 비스듬히 봐도 지하층이 땅에 안 가림.
//   카메라 중심 높이를 그 층 바닥으로 천천히 옮김(index.html 화면 끌기 제한이 window.__tyFix를 따름) → 지하로 내려가도 화면 가운데 그대로.
// 아직 안 만든 층 버튼은 흐리게(누르면 안 됨). 완성된 층: READY.
(function(){'use strict';
const READY=new Set(['B5']);
const NAMES=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
const LAB=n=>n==='RF'?'옥상':n[0]==='B'?'지하'+n[1]:n.replace('F','층');
const DEPT=window.DEPT={NAMES,READY,nav:{},stat:{},cur:null};
const boot=()=>{if(/[?&](nojyp|nodept)\b/.test(location.search))return;const S=window.SIM;if(!S||!S.scene||!S.cam||!S.ctl||!window.FLOORVIEW||!window.JYP||!JYP.root||!window.DEPT_BUILD){setTimeout(boot,300);return}try{init(S)}catch(e){console.warn('dept',e)}};boot();
function init(S){
const T=S.THREE,scene=S.scene,cam=S.cam,ctl=S.ctl;
// ---------- 층 자료 불러오기(스크립트 한 개) ----------
const LOADING=new Map();function load(n){const D=window.DEPT_FLOORS;if(D&&D[n])return Promise.resolve(D[n]);if(LOADING.has(n))return LOADING.get(n);
 const p=new Promise((res,rej)=>{const s=document.createElement('script');s.src='dept/'+n+'.js';s.onload=()=>res(window.DEPT_FLOORS[n]);s.onerror=()=>{LOADING.delete(n);rej(new Error('dept load '+n))};document.head.appendChild(s)});LOADING.set(n,p);return p}
// ---------- 글씨판(아틀라스 1장 1024×2048, 칸 256×64 = 128칸 — 층 하나 그리기 1번) ----------
// 종류(kind): sign = 바닥에 눕혀 카메라 쪽으로 돌림(방 이름) · paint = 바닥에 칠한 글씨(rot 고정) · wall = 세운 판(nx,nz 쪽을 봄, 고정) · up = 세워서 카메라 쪽으로 돌림
// g:1 = 글자 하나씩(칸 번호·기둥 번호처럼 종류가 많은 짧은 글 — 글자 칸만 씀), h = 글자 높이(m). '@wheel'·'@ev' = 휠체어·전기차 그림
const AW=1024,AH=2048;
const ATL=(()=>{const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;const g=cv.getContext('2d');const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false});let n=0;const cache=new Map();
 function reset(){g.clearRect(0,0,AW,AH);n=0;cache.clear();t.needsUpdate=true}
 function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.fill()}
 function pict(k,x,y,fg){const cx=x+128,cy=y+32;g.save();g.strokeStyle=fg;g.fillStyle=fg;g.lineCap='round';g.lineJoin='round';
  if(k==='@wheel'){g.lineWidth=5;g.beginPath();g.arc(cx-2,cy+10,15,0,Math.PI*2);g.stroke();g.beginPath();g.arc(cx-6,cy-24,5,0,7);g.fill();g.lineWidth=6;g.beginPath();g.moveTo(cx-7,cy-15);g.lineTo(cx-5,cy+2);g.lineTo(cx+12,cy+2);g.lineTo(cx+18,cy+20);g.stroke();g.beginPath();g.moveTo(cx-6,cy-8);g.lineTo(cx+8,cy-8);g.stroke()}
  else if(k==='@ev'){g.lineWidth=4;rr(cx-14,cy-26,28,40,5);g.fillStyle='rgba(0,0,0,0)';g.fillStyle=fg;g.beginPath();g.moveTo(cx+3,cy-20);g.lineTo(cx-8,cy-2);g.lineTo(cx,cy-2);g.lineTo(cx-4,cy+12);g.lineTo(cx+9,cy-6);g.lineTo(cx+1,cy-6);g.closePath();g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';g.font='900 15px sans-serif';g.textAlign='center';g.fillText('EV',cx,cy+30)}
  g.restore()}
 function slot(text,bg,fg){const k=text+'|'+bg+'|'+fg;if(cache.has(k))return cache.get(k);const i=n++;if(i>=128)return cache.get(cache.keys().next().value);const x=(i%4)*256,y=(i/4|0)*64;
  if(bg){g.fillStyle=bg;rr(x+2,y+2,252,60,18)}
  if(text[0]==='@')pict(text,x,y,fg||'#fff');else{let fs=text.length<=2&&!bg?54:38;g.font=`900 ${fs}px "Noto Sans KR",sans-serif`;while(g.measureText(text).width>232&&fs>14){fs--;g.font=`900 ${fs}px "Noto Sans KR",sans-serif`}g.fillStyle=fg||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x+128,y+34)}t.needsUpdate=true;
  const r={u0:x/AW,u1:(x+256)/AW,v0:1-(y+64)/AH,v1:1-y/AH};cache.set(k,r);return r}
 return{slot,reset,mat,tex:t}})();
// 글자 하나씩(g:1) → 글자마다 판 하나(칸 가운데 1/4에 글자) — 오른쪽 방향으로 off만큼 밀어 놓음
function expand(list){const out=[];for(const L of list){if(!L.g){out.push(L);continue}const h=L.h||.3;
  if(L.t[0]==='@'){out.push(Object.assign({},L,{w:h*4,h,g:0}));continue}const ch=[...L.t];const adv=h*.62;ch.forEach((c,i)=>{if(c===' ')return;out.push(Object.assign({},L,{t:c,w:h*4,h,g:0,off:(i-(ch.length-1)/2)*adv}))})}return out}
function labelMesh(list0){if(!list0.length)return null;ATL.reset();const list=expand(list0);const n=list.length;const pos=new Float32Array(n*12),uv=new Float32Array(n*8),idx=[];
 list.forEach((L,i)=>{const bg=L.bg?(L.kind==='sign'?L.bg+'e6':L.bg):(L.kind==='sign'?'rgba(20,24,28,.72)':null);const r=ATL.slot(L.t,bg,L.fg||'#fff');L.uv=r;if(L.off===undefined&&!(L.t[0]==='@'))L.h=L.w/4;let u0=r.u0,u1=r.u1;if(L.off!==undefined||L.t[0]==='@'){const c=(r.u0+r.u1)/2,hw=(r.u1-r.u0)*(L.t[0]==='@'?.16:.13);u0=c-hw;u1=c+hw;L.w=L.h*(L.t[0]==='@'?1.28:1.04)}/* 글자 하나·그림: 칸 가운데만 잘라 씀(빈 투명 면 줄임) */uv.set([u0,r.v0,u1,r.v0,u1,r.v1,u0,r.v1],i*8);idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);
 const m=new T.Mesh(g,ATL.mat);m.renderOrder=3;m.frustumCulled=false;m.userData.list=list;m.userData.az=null;orientLabels(m,0,true);return m}
// 방향: paint = rot 고정 눕힘, sign = 카메라 쪽 눕힘, wall = 고정 세움, up = 카메라 쪽 세움. 고정된 것(paint·wall)은 처음 한 번만
function orientLabels(m,az,all){const list=m.userData.list,P=m.geometry.attributes.position;list.forEach((L,i)=>{const fixed=L.kind==='paint'||L.kind==='wall';if(fixed&&!all)return;
  const w=L.w/2,h=L.h/2,o=L.off||0;if(L.kind==='wall'||L.kind==='up'){const rx=L.kind==='wall'?L.nz:Math.cos(az),rz=L.kind==='wall'?-L.nx:-Math.sin(az);
   [[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([u,v],q)=>P.setXYZ(i*4+q,L.x+rx*(u+o),L.y+v,L.z+rz*(u+o)))}
  else{const a=L.kind==='paint'?L.rot:az;const rx=Math.cos(a),rz=-Math.sin(a),fx=-Math.sin(a),fz=-Math.cos(a);[[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([u,v],q)=>P.setXYZ(i*4+q,L.x+rx*(u+o)+fx*v,L.y,L.z+rz*(u+o)+fz*v))}});P.needsUpdate=true}
// ---------- 땅 바꾸기(지하층 볼 때): 잘라 낸 흙 상자(디오라마) ----------
// 지하층을 고르면 넓은 풀밭(1600 m 판)·사옥 겉을 숨기고, 부지 둘레를 네모로 파낸 흙 상자만 남김. 흙 벽은 안쪽 면만 그려서(한쪽 면)
// 카메라 쪽 벽은 안 보이고(속이 보임) 건너편 벽만 배경처럼 보임 → 어느 방향으로 돌려도 땅이 지하층을 가리지 않음. 둘레 밖은 하늘색 배경.
const big=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===1600);
const PIT=[250.5,-64,349.5,34];/* 바닥판(x 254.5~345.5 · z -60~30)보다 4 m 넓게 */
let pit=null,pitY=null;
function makePit(y){if(pit&&pitY===y)return;if(pit){scene.remove(pit);pit.geometry.dispose();pit=null}pitY=y;const a={p:[],n:[],c:[]};const col=h=>new T.Color(h).convertSRGBToLinear();
 const F=(pts,nr,h)=>{const c=col(h);const e1=pts[1].map((v,i)=>v-pts[0][i]),e2=pts[2].map((v,i)=>v-pts[0][i]);const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const ord=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]<0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const q of ord){const p=pts[q];a.p.push(...p);a.n.push(...nr);a.c.push(c.r,c.g,c.b)}};
 const [x0,z0,x1,z1]=PIT,yb=y-.35,top=-.12;const BAND=['#6f8f4e','#7a5a3c','#6e5036','#86664a','#6a4c33'];
 // 흙 벽 네 면(안쪽을 봄) — 맨 위 0.4 m 풀·겉흙, 아래로 지층 띠
 const ys=[top,top-.4];for(let yy=top-.4;yy>yb;){yy=Math.max(yb,yy-1.8);ys.push(yy)}
 for(let k=0;k+1<ys.length;k++){const yy=ys[k],ya=ys[k+1],h=k===0?BAND[0]:BAND[1+(k-1)%4];
  F([[x0,ya,z0],[x1,ya,z0],[x1,yy,z0],[x0,yy,z0]],[0,0,1],h);F([[x1,ya,z1],[x0,ya,z1],[x0,yy,z1],[x1,yy,z1]],[0,0,-1],h);
  F([[x0,ya,z1],[x0,ya,z0],[x0,yy,z0],[x0,yy,z1]],[1,0,0],h);F([[x1,ya,z0],[x1,ya,z1],[x1,yy,z1],[x1,yy,z0]],[-1,0,0],h)}
 F([[x0,yb,z1],[x1,yb,z1],[x1,yb,z0],[x0,yb,z0]],[0,1,0],'#5a4430');/* 구덩이 바닥(바닥판 밑) */
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();
 pit=new T.Mesh(g,PITM);pit.name='dept_pit';pit.matrixAutoUpdate=false;pit.updateMatrix();scene.add(pit)}
const PITM=new T.MeshLambertMaterial({vertexColors:true,fog:false});
function ground(under,y){if(big)big.visible=!under;if(JYP.link)JYP.link.visible=!under&&!JYP.off;if(under)makePit(y);else if(pit){scene.remove(pit);pit.geometry.dispose();pit=null;pitY=null}JYP.hide=under}
// ---------- 층 만들기 / 버리기 ----------
let live=null,want=null,ty=0,tT=0;
function dispose(){if(!live)return;scene.remove(live.root);live.root.traverse(o=>{if(o.isInstancedMesh){o.dispose();return}/* 차 모양은 층끼리 같이 씀 — 인스턴스 버퍼만 버림 */if(o.geometry)o.geometry.dispose()});live=null;DEPT.cur=null}
function show(n){const F=window.DEPT_FLOORS[n];const t0=performance.now();const r=DEPT_BUILD.build(T,F,{});const root=new T.Group();root.name='dept';root.add(r.group);r.group.position.y=F.y;
 const lm=labelMesh(r.labels);if(lm){lm.position.y=F.y;root.add(lm)}root.matrixAutoUpdate=false;root.updateMatrix();r.group.updateMatrix();if(lm)lm.updateMatrix();scene.add(root);
 live={n,F,root,lm};DEPT.cur=n;DEPT.nav[n]=r.nav;DEPT.stat[n]=Object.assign({},r.stat,{totalMs:+(performance.now()-t0).toFixed(1)});ground(F.y<0,F.y)}
function select(k){const n=k==null?null:NAMES[k];if(n===want)return;want=n;dispose();if(!n){ground(false);return}
 load(n).then(()=>{if(want!==n||live)return;try{show(n)}catch(e){console.warn('dept build',e)}}).catch(e=>console.warn(e))}
// ---------- 층 보기 등록 ----------
const FV=FLOORVIEW.register({id:'dept',name:'백화점',rect:[254,-61,346,31],near:6,minZoom:.4,floors:NAMES.map(LAB),cols:3,ready:k=>READY.has(NAMES[k]),
 apply:k=>{if(k!=null&&!READY.has(NAMES[k]))k=null;select(k);
  // 카메라 중심 높이: 고른 층 바닥으로 천천히(전체 보기면 0으로 돌아오고 끝나면 손 뗌)
  const now=performance.now(),dt=Math.min(.2,(now-(tT||now))/1000);tT=now;const tv=live?live.F.y:0;const d=tv-ty;if(Math.abs(d)<.02){ty=tv;window.__tyFix=live?ty:null}else{ty+=d*Math.max(.08,1-Math.exp(-dt*7));window.__tyFix=ty}
  if(live&&live.lm){const az=Math.atan2(cam.position.x-ctl.target.x,cam.position.z-ctl.target.z);const q=live.lm.userData;if(q.az==null||Math.abs(Math.atan2(Math.sin(az-q.az),Math.cos(az-q.az)))>.03){q.az=az;orientLabels(live.lm,az)}}},
 floorOf:()=>-1});
DEPT.view=FV;DEPT.select=k=>{FLOORVIEW.sel=k};DEPT.load=load;DEPT.count=()=>{if(!live)return null;let calls=0,tris=0;live.root.traverse(o=>{if(!o.isMesh||!o.visible)return;calls++;const g=o.geometry;const c=(g.index?g.index.count:g.attributes.position.count)/3;tris+=o.isInstancedMesh?c*o.count:c});return{calls,tris:Math.round(tris)}};
DEPT.check=n=>DEPT_BUILD.checkFloor(T,window.DEPT_FLOORS[n]);
}
})();
