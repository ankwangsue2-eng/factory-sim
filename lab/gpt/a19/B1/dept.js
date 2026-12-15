// 백화점 층 보기(dept.js) — 2026-12-11. 이웃 사옥(jyp.js, JYP 말굽 고리)을 백화점으로 보고 지하 5층~옥상 23개 층을 공장처럼 층별로 봄.
// 층 자료: dept/<층>.js(tools/dept_pack.js가 /home/claude/ws/JYP/평면/floors.json에서 만듦) — 고른 층만 그때 불러옴.
// 만들기: dept_build.js(3D + 길찾기 격자 0.25 m를 같은 함수로). 검사: node tools/dept_check.js(층마다 통과해야 올림).
// 층 보기: 공용 FLOORVIEW.register(복지관과 같은 버튼). 사옥 가까이(줌 0.55 이상)에서만 버튼. 다른 층으로 바꾸거나 나가면 앞 층 3D는 버림(dispose). 길찾기 격자는 DEPT.nav[층]에 남김.
// 지하 시점: 고른 층이 지하면 사옥 겉(jyp 전부)과 그 자리 땅을 숨기고, 부지 둘레를 네모로 파낸 구덩이(흙 벽 + 바닥)를 보여 줌 — 위에서 비스듬히 봐도 지하층이 땅에 안 가림.
//   카메라 중심 높이를 그 층 바닥으로 천천히 옮김(index.html 화면 끌기 제한이 window.__tyFix를 따름) → 지하로 내려가도 화면 가운데 그대로.
// 아직 안 만든 층 버튼은 흐리게(누르면 안 됨). 완성된 층: READY.
(function(){'use strict';
const READY=new Set(['B5','B2','B3','B4','B1','1F']);/* B4 공개(광수 12/12 11:55 '그냥 원래 사이트에 다 올려. 부족한 게 있으면 수정하면 되잖아')  · B1 공개(같은 지시) · 1F 공개(광수 12/13 05:37 '내말은 1층이 선택목록에 없다는거야', 06:38 '1층 빨리 구현해서')*/
// 미리보기(광수 폰 확인용): 주소 끝에 ?try=B1 처럼 붙이면 아직 검사 전인 층도 층 보기에 켬 — 완성 표시(READY 목록)는 그대로라 층 완료 검사와 무관
try{const _t=new URLSearchParams(location.search).get('try');if(_t)_t.split(',').forEach(n=>{if(/^(B[1-5]|[1-9]F|1[0-7]F)$/.test(n))READY.add(n)})}catch(e){}
const WALLV=new Set(['B5','B4','B3','B2']);/* 12/14 광수 11:25 '네 말에 따를게': 주차층(B5~B2)만 켬, 매장층은 낮게 — 작은 방이 붙어 높은 벽이 뒤 가게를 가림 *//* 벽 보기 심즈식(FLOORVIEW.walls, 2026-12-11): 카메라 쪽 벽만 1.2 m, 뒤쪽은 제 높이 — 켠 층 */
const NAMES=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
const LAB=n=>n==='RF'?'옥상':n[0]==='B'?'지하'+n[1]:n.replace('F','층');
const DEPT=window.DEPT={NAMES,READY,WALLV,nav:{},stat:{},cur:null};
const boot=()=>{if(/[?&](nojyp|nodept)\b/.test(location.search))return;const S=window.SIM;if(!S||!S.scene||!S.cam||!S.ctl||!window.FLOORVIEW||!window.JYP||!JYP.root||!window.DEPT_BUILD){setTimeout(boot,300);return}try{init(S)}catch(e){console.warn('dept',e)}};boot();
function init(S){
const T=S.THREE,scene=S.scene,cam=S.cam,ctl=S.ctl;
// ---------- 층 자료 불러오기(스크립트 한 개) ----------
const LOADING=new Map();function load(n){const D=window.DEPT_FLOORS;if(D&&D[n])return Promise.resolve(D[n]);if(LOADING.has(n))return LOADING.get(n);
 const p=new Promise((res,rej)=>{const s=document.createElement('script');s.src=window.__js?window.__js('dept/'+n+'.js'):'dept/'+n+'.js?v='+(window.__V||0)/* 버전표(ver.js) — 팀장 12/12 */;s.onload=()=>{const F=window.DEPT_FLOORS[n];if(!F)return res(F);/* 층마다 더 부를 모듈: 식품관·주차층 = dept_food.js(Duet2 — 주차층은 대차실 롤테이너·평대차 공용, 12/12), 식품관 = dept_b1fire.js(방화구획, 12/12 공용 물건 직원 B) */const need=[];if((F.kind==='식품관'||F.park)&&!window.DEPT_FOOD)need.push('dept_food.js');if(F.kind==='식품관'&&!window.DEPT_B1FIRE)need.push('dept_b1fire.js');if(F.kind==='식품관'&&!window.DEPT_B1BACK)need.push('dept_b1back.js');if(n==='1F'&&!window.DEPT_1F)need.push('dept_1f.js');/* 지상 1층 꾸밈(Duet2 12/12) *//* 지하1층 뒤 마감(지나가는 램프 등) */const nx=()=>{const f=need.shift();if(!f)return res(F);const q=document.createElement('script');q.src=window.__js?window.__js(f):f+'?v='+(window.__V||0);q.onload=q.onerror=nx;document.head.appendChild(q)};nx()};s.onerror=()=>{LOADING.delete(n);rej(new Error('dept load '+n))};document.head.appendChild(s)});LOADING.set(n,p);return p}
// ---------- 글씨판(아틀라스 1장 1024×2048, 칸 256×64 = 128칸 — 층 하나 그리기 1번) ----------
// 종류(kind): sign = 바닥에 눕혀 카메라 쪽으로 돌림(방 이름) · paint = 바닥에 칠한 글씨(rot 고정) · wall = 세운 판(nx,nz 쪽을 봄, 고정) · up = 세워서 카메라 쪽으로 돌림
// g:1 = 글자 하나씩(칸 번호·기둥 번호처럼 종류가 많은 짧은 글 — 글자 칸만 씀), h = 글자 높이(m). '@wheel'·'@ev' = 휠체어·전기차 그림
const AW=2048,AH=2048,SW=512,SH=128;/* 칸 512×128(64칸) — 글씨 깨짐 줄이려 해상도 2배(광수 2026-12-11), 밉맵·이방성 8 */
const ATL=(()=>{const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;const g=cv.getContext('2d');const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
 const mat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4});let n=0;const cache=new Map();
 function reset(){g.clearRect(0,0,AW,AH);n=0;cx=0;cy=0;over=0;cache.clear();t.needsUpdate=true}let over=0;
 function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.fill()}
 // 그림(가운데 128×128 안): 휠체어·전기차·남·여·진입 금지
 function pict(k,x,y,fg){const cx=x+SW/2,cy=y+SH/2;g.save();g.translate(cx,cy);g.scale(2,2);g.strokeStyle=fg;g.fillStyle=fg;g.lineCap='round';g.lineJoin='round';
  if(k==='@wheel'){g.lineWidth=5;g.beginPath();g.arc(-2,10,15,0,Math.PI*2);g.stroke();g.beginPath();g.arc(-6,-24,5,0,7);g.fill();g.lineWidth=6;g.beginPath();g.moveTo(-7,-15);g.lineTo(-5,2);g.lineTo(12,2);g.lineTo(18,20);g.stroke();g.beginPath();g.moveTo(-6,-8);g.lineTo(8,-8);g.stroke()}
  else if(k==='@ev'){rr(-14,-26,28,40,5);g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(3,-20);g.lineTo(-8,-2);g.lineTo(0,-2);g.lineTo(-4,12);g.lineTo(9,-6);g.lineTo(1,-6);g.closePath();g.fill();g.globalCompositeOperation='source-over';g.font='700 15px sans-serif';g.textAlign='center';g.fillText('EV',0,30)}
  else if(k==='@man'||k==='@woman'){g.beginPath();g.arc(0,-21,6,0,7);g.fill();if(k==='@man'){g.fillRect(-9,-13,18,18);g.fillRect(-8,5,7,23);g.fillRect(1,5,7,23)}else{g.beginPath();g.moveTo(-6,-13);g.lineTo(6,-13);g.lineTo(13,10);g.lineTo(-13,10);g.closePath();g.fill();g.fillRect(-7,10,5,18);g.fillRect(2,10,5,18)}}
  else if(k==='@run'){g.lineWidth=6;g.beginPath();g.arc(4,-24,6,0,7);g.fill();g.beginPath();g.moveTo(0,-14);g.lineTo(-6,6);g.lineTo(6,16);g.lineTo(2,30);g.moveTo(-6,6);g.lineTo(-18,24);g.moveTo(-1,-10);g.lineTo(14,-2);g.moveTo(-1,-10);g.lineTo(-16,-6);g.stroke()}
  else if(k==='@baby'){/* 수유실: 젖병(광수 12/13 ⑤⑱) */g.lineWidth=5;rr(-10,-8,20,34,6);g.fillRect(-12,-14,24,6);g.beginPath();g.moveTo(-6,-14);g.quadraticCurveTo(0,-34,6,-14);g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-6,2,12,3);g.fillRect(-6,10,12,3);g.globalCompositeOperation='source-over'}
  else if(k==='@noentry'){g.beginPath();g.arc(0,0,28,0,7);g.fill();g.fillStyle='#ffffff';g.fillRect(-20,-6,40,12)}
  g.restore()}
 /* 칸 채우기(2026-12-11 5차): 줄마다 왼쪽부터 — 글자 하나·그림은 좁은 칸 160, 나머지 512. 넘치면 null(그 글씨는 안 그림 + DEPT.stat.atlasOverflow) — 전엔 64칸 넘으면 첫 칸을 돌려줘 엉뚱한 글자(칸 번호 자리에 '냉동기')가 찍혔음 */
 let cx=0,cy=0;function slot(text,bg,fg){const k=text+'|'+bg+'|'+fg;if(cache.has(k))return cache.get(k);const one=text[0]==='@'||([...text].length<=2&&!bg);const sw=one?160:SW;if(cx+sw>AW){cx=0;cy+=SH}if(cy+SH>AH){over++;return null}const x=cx,y=cy;cx+=sw;n++;
  if(bg){g.fillStyle=bg;rr(x+4,y+4,SW-8,SH-8,18)}
  if(text[0]==='@')pict(text,x+(sw-SW)/2,y,fg||'#fff');else{const one=[...text].length<=2&&!bg;let fs=one?104:68;const F_=f=>`600 ${f}px Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;g.font=F_(fs);while(g.measureText(text).width>sw-24&&fs>20){fs-=2;g.font=F_(fs)}g.fillStyle=fg||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x+sw/2,y+SH/2+4)}t.needsUpdate=true;
  const r={u0:x/AW,u1:(x+sw)/AW,v0:1-(y+SH)/AH,v1:1-y/AH,text}
  if(!bg&&fg==='#F4F1EA'&&text[0]!=='@'){
   const m=g.measureText(text)
   r.ink195=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||60
   r.offset195=4+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)*.5||0
  }
  cache.set(k,r);return r}
 return{slot,reset,mat,tex:t,get over(){return over},get used(){return n}}})();
// 글자 하나씩(g:1) → 글자마다 판 하나(칸 가운데 1/4에 글자) — 오른쪽 방향으로 off만큼 밀어 놓음
function expand(list){const out=[];for(const L of list){if(!L.g){out.push(L);continue}const h=L.h||.3;
  if(L.t[0]==='@'){out.push(Object.assign({},L,{w:h*4,h,g:0}));continue}const ch=[...L.t];const adv=L.adv||h*.62;/* adv = 글자 간격(m) — 한글 바닥 글씨는 넓게(광수 12/12 22:47 '일정하게 띄어쓰기') */ch.forEach((c,i)=>{if(c===' ')return;out.push(Object.assign({},L,{t:c,w:h*4,h,g:0,off:(i-(ch.length-1)/2)*adv}))})}return out}
let WALLS=null;function labelMesh(list0,keep){list0=list0.filter(L=>!L.dbg||DEPT.debugLabels);/* 떠 있는 방 이름은 디버그 때만 */if(!list0.length)return null;if(!keep)ATL.reset();const list=expand(list0);const n=list.length;const pos=new Float32Array(n*12),uv=new Float32Array(n*8),idx=[];
 list.forEach((L,i)=>{const bg=L.bg?(L.kind==='sign'?L.bg+'e6':L.bg):(L.kind==='sign'?'rgba(20,24,28,.72)':null);const r=ATL.slot(L.t,bg,L.fg||'#fff')||{u0:0,u1:0,v0:0,v1:0,text:null,miss:1};if(r.miss){L.w=0;L.h=0}else if(r.text!==L.t)console.warn('dept atlas mismatch',L.t,r.text);L.uv=r;if(L.off===undefined&&!(L.t[0]==='@'))L.h=L.w/4
 if(r.ink195&&L.kind==='wall'&&L.small&&[2,2.55,2.95].includes(L.baseY195??L.y)&&!r.miss&&L.off===undefined){
  L.shopMark195=true;L.h=.15*SH/r.ink195;L.baseY195??=L.y;L.y=L.baseY195+r.offset195*.15/r.ink195;L.w=Math.min(L.w,L.h*(r.u1-r.u0)*AW/SH)
 }
 let u0=r.u0,u1=r.u1;if(!r.miss&&(L.off!==undefined||L.t[0]==='@')){const c=(r.u0+r.u1)/2,hw=(L.t[0]==='@'?72:61)/AW;u0=c-hw;u1=c+hw;L.w=L.h*(L.t[0]==='@'?1.28:1.04)}/* 글자 하나·그림: 칸 가운데만 잘라 씀(빈 투명 면 줄임) */uv.set([u0,r.v0,u1,r.v0,u1,r.v1,u0,r.v1],i*8);idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);
 /* 벽 보기: 벽에 붙은 글씨(세운 판)는 그 벽 묶음과 같이 숨음/보임 */if(WALLS){const fw=new Float32Array(n*4);let hit=0;list.forEach((L,i)=>{if(L.kind!=='wall')return;const v=FLOORVIEW.wallAt(WALLS,L.x,L.y,L.z,DEPT_BUILD.WALLH);if(v){fw.fill(v,i*4,i*4+4);hit++}});if(hit)g.setAttribute('fvw',new T.BufferAttribute(fw,1));DEPT.stat.fvLabels=(DEPT.stat.fvLabels||0)+hit}
 DEPT.stat.atlas={used:ATL.used,overflow:ATL.over};const m=new T.Mesh(g,ATL.mat);m.renderOrder=3;m.frustumCulled=false;m.userData.list=list;m.userData.az=null;orientLabels(m,0,true);return m}
// 방향: paint = rot 고정 눕힘, sign = 카메라 쪽 눕힘, wall = 고정 세움, up = 카메라 쪽 세움. 고정된 것(paint·wall)은 처음 한 번만
function orientLabels(m,az,all){const list=m.userData.list,P=m.geometry.attributes.position;list.forEach((L,i)=>{const fixed=L.kind==='paint'||L.kind==='wall';if(fixed&&!all)return;
  const w=L.w/2,h=L.h/2,o=L.off||0;if(L.kind==='wall'||L.kind==='up'){const rx=L.kind==='wall'?L.nz:Math.cos(az),rz=L.kind==='wall'?-L.nx:-Math.sin(az);
   [[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([u,v],q)=>P.setXYZ(i*4+q,L.x+rx*(u+o),L.y+v,L.z+rz*(u+o)))}
  else{const a=L.kind==='paint'?L.rot:az;const rx=Math.cos(a),rz=-Math.sin(a),fx=-Math.sin(a),fz=-Math.cos(a);[[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([u,v],q)=>P.setXYZ(i*4+q,L.x+rx*(u+o)+fx*v,L.y,L.z+rz*(u+o)+fz*v))}});P.needsUpdate=true}
// ---------- 땅 바꾸기(지하층 볼 때): 잘라 낸 흙 상자(디오라마) ----------
// 지하층을 고르면 넓은 풀밭(1600 m 판)·사옥 겉을 숨기고, 부지 둘레를 네모로 파낸 흙 상자만 남김. 흙 벽은 안쪽 면만 그려서(한쪽 면)
// 카메라 쪽 벽은 안 보이고(속이 보임) 건너편 벽만 배경처럼 보임 → 어느 방향으로 돌려도 땅이 지하층을 가리지 않음. 둘레 밖은 하늘색 배경.
const big=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===1600);
const PIT=[240.5,-93.9,376.8,73];/* 넓힌 지하 판(x 242.5~374.8 · z −91.9~71)보다 2 m 넓게 — 옛 건물 크기(252.5~347.5)로 남아 주차장 한가운데 검은 벽이 섰던 것 고침(눈검사 #1) */
let pit=null,pitY=null;
function makePit(y,dep){const key=y+'|'+(dep||0);if(pit&&pitY===key)return;if(pit){scene.remove(pit);pit.geometry.dispose();pit=null}pitY=key;const a={p:[],n:[],c:[]};const col=h=>new T.Color(h).convertSRGBToLinear();
 const F=(pts,nr,h)=>{const c=col(h);const e1=pts[1].map((v,i)=>v-pts[0][i]),e2=pts[2].map((v,i)=>v-pts[0][i]);const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const ord=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]<0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const q of ord){const p=pts[q];a.p.push(...p);a.n.push(...nr);a.c.push(c.r,c.g,c.b)}};
 // 3차(광수 2026-12-11): 갈색 흙 상자 대신 짧은 어두운 단면 — 층 바닥 밑 0.35 m부터 한 층 높이(5 m)까지만, 짙은 회색(땅을 자른 면)
 const [x0,z0,x1,z1]=PIT,yb=Math.min(y-.35,y+(dep||0)-.05),/* 광수 12/13 06:42 '램프 띠 안 큰 검은 칸': 내려가는 램프(바닥판 구멍)가 층 밑으로 들어가는데 어두운 단면이 바닥 밑 0.35 m에 깔려 램프를 가렸음 → 그 층 3D에서 가장 깊은 곳(램프 끝) 밑까지 내림 */top=Math.max(y+5,0);/* 흙 벽은 땅 높이까지(안쪽 면만 — 카메라 쪽은 안 보임) */const ys=[top,yb];
 for(let k=0;k+1<ys.length;k++){const yy=ys[k],ya=ys[k+1],h='#535b67';
  F([[x0,ya,z0],[x1,ya,z0],[x1,yy,z0],[x0,yy,z0]],[0,0,1],h);F([[x1,ya,z1],[x0,ya,z1],[x0,yy,z1],[x1,yy,z1]],[0,0,-1],h);
  F([[x0,ya,z1],[x0,ya,z0],[x0,yy,z0],[x0,yy,z1]],[1,0,0],h);F([[x1,ya,z0],[x1,ya,z1],[x1,yy,z1],[x1,yy,z0]],[-1,0,0],h)}
 F([[x0,yb,z1],[x1,yb,z1],[x1,yb,z0],[x0,yb,z0]],[0,1,0],'#323842');/* 구덩이 바닥(지하 판 바로 밑 — 차분한 그림자 대비) */
 {const E=400,yy=yb-.02;F([[x0-E,yy,z1+E],[x1+E,yy,z1+E],[x1+E,yy,z0-E],[x0-E,yy,z0-E]],[0,1,0],'#4b5360')}/* 2단계: 시커먼 검은 허공 대신 차분한 건축 도면 슬레이트 배경 톤 */
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();
 pit=new T.Mesh(g,PITM);pit.name='dept_pit';pit.matrixAutoUpdate=false;pit.updateMatrix();scene.add(pit)}
const PITM=new T.MeshLambertMaterial({vertexColors:true,fog:false});
let HIDW=null;function hideWest(on){/* 지하층 볼 때 서쪽 공장 땅 물건(풀밭·철망·가로등·도로 등 전부 x < 238)은 숨김 — 낮게 보면 지하층 위에 겹쳐 그려졌음(눈검사 #6). 백화점 밖으로 나가면 되돌림 */
 if(on){if(HIDW)return;HIDW=[];const B=new T.Box3();for(const o of scene.children){if(!o.visible||/^dept/.test(o.name||'')||o.isLight||o.isCamera)continue;B.setFromObject(o);if(!B.isEmpty()&&B.max.x<238){o.visible=false;HIDW.push(o)}}}
 else if(HIDW){for(const o of HIDW)o.visible=true;HIDW=null}}
function ground(under,y,dep){hideWest(!!under);if(big)big.visible=!under;if(JYP.link)JYP.link.visible=!under&&!JYP.off;if(under)makePit(y,dep);else if(pit){scene.remove(pit);pit.geometry.dispose();pit=null;pitY=null}JYP.hide=under}
// ---------- 층 만들기 / 버리기 ----------
let live=null,want=null,ty=0,tT=0;
let ENV_PM=null,ENV_CRT=null,ENV_PCRT=null;
function disposeEnv(){
 const M=T.__deptM;
 if(M&&M.glass){M.glass.envMap=null}
 if(M&&M.metal){M.metal.envMap=null}
 if(ENV_PM){try{ENV_PM.dispose()}catch(e){} ENV_PM=null}
 if(ENV_CRT){try{ENV_CRT.dispose()}catch(e){} ENV_CRT=null}
 if(ENV_PCRT){try{ENV_PCRT.dispose()}catch(e){} ENV_PCRT=null}
 if(window.DEPT_MAT&&DEPT_MAT.setEnv)DEPT_MAT.setEnv(T,null);
}
function dispose(){if(!live)return;scene.remove(live.root);live.root.traverse(o=>{if(o.isInstancedMesh){o.dispose();return}/* 차 모양은 층끼리 같이 씀 — 인스턴스 버퍼만 버림 */if(o.geometry)o.geometry.dispose()});live=null;DEPT.cur=null;disposeEnv()}
// 실제 3D 층 씬 CubeCamera + PMREM 반사 1회 굽기(곡선 사옥 3D 방식 — 붙인 그림·사인파 0, 매 프레임 촬영 금지)
function lobbyCenter(F){
 let best=null,bestA=0;
 for(const r of (F.rooms||[])){
  if(r.c!=='lobby'||!r.p||!r.p[0]||!r.p[0][0])continue;
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  for(const p of r.p[0][0]){x0=Math.min(x0,p[0]);z0=Math.min(z0,p[1]);x1=Math.max(x1,p[0]);z1=Math.max(z1,p[1])}
  const cx=(x0+x1)/2,cz=(z0+z1)/2,a=(x1-x0)*(z1-z0);
  // 서측 메인 로비(x<290, z>-38 && z<-5) 우선 선택 — 유리벽·에스컬레이터·화분·주차장 경계 360도 반사 명당
  const score=a*(cx<290&&cz>-38&&cz<-5?3.0:1.0);
  if(score>bestA){bestA=score;best=[cx,F.y+1.85,cz]}
 }
 return best||[300,F.y+1.85,-15];
}
function parkCenter(F){
 // 주차장 중앙 차로(기둥·줄조명·표지·주차면이 360도로 펼쳐진 구역)
 return [300,F.y+1.85,10];
}
function bakeRealEnv(F,root){
 const M=T.__deptM;if(!M||!S.R)return;
 try{
  const pos=lobbyCenter(F),ppos=parkCenter(F);
  const hid=[];
  root.traverse(o=>{if(o.isMesh&&(o.name==='glass'||o.name==='metal')){hid.push([o,o.visible]);o.visible=false}});
  // 지하층 촬영 순간(1프레임)만 실제 높이 천장 슬래브+HDR 선형 조명 띠를 덮어 파란 하늘 비침 방지 → 실제 실내 천장·조명이 유리/바닥에 자연 반사
  const tmp=new T.Group();
  const yC=F.y+F.h-0.05;
  const addP=(w,d,x,y,z,col,hdr)=>{
   const c=new T.Color(col);if(hdr)c.multiplyScalar(hdr);
   const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false,toneMapped:false}));
   m.rotation.x=Math.PI/2;m.position.set(x,y,z);tmp.add(m);
  };
  addP(140,170,308,yC,-10,0x585d66);
  // 로비 구역 따뜻한 석재 천장 + HDR 선형 간접등 띠(로비 유리·대리석 반사 선명도 확보)
  addP(20,48,272,yC-0.02,-24,0xb8a892);
  for(let z=-42;z<=-6;z+=4.8)addP(11.0,0.42,272.0,yC-0.05,z,0xfff2d8,2.1);
  // 주차장 차로 실제 백색 LED 줄조명 띠(256px HDR 큐브맵 — 주차 에폭시 바닥에 은은하고 자연스러운 천장 조명 반사)
  for(let z=-62;z<=52;z+=11.5)addP(84,0.58,306,yC-0.06,z,0xedf4ff,1.42);
  for(let x=268;x<=344;x+=19.0)addP(0.54,112,x,yC-0.07,-5,0xf0f5ff,1.28);
  scene.add(tmp);

  const prevFog=scene.fog,prevBg=scene.background,prevShadow=S.R.shadowMap.autoUpdate;
  if(window.DEPT_MAT&&DEPT_MAT.setEnv)DEPT_MAT.setEnv(T,null);
  scene.fog=null;scene.background=new T.Color(0x464c56);S.R.shadowMap.autoUpdate=false;
  const mkRT=sz=>new T.WebGLCubeRenderTarget(sz,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const crt=mkRT(256),pcrt=mkRT(128);
  const cc=new T.CubeCamera(0.35,160,crt);
  cc.position.set(pos[0],pos[1],pos[2]);
  scene.add(cc);cc.update(S.R,scene);scene.remove(cc);
  const pcc=new T.CubeCamera(0.35,160,pcrt);
  pcc.position.set(ppos[0],ppos[1],ppos[2]);
  scene.add(pcc);pcc.update(S.R,scene);scene.remove(pcc);

  scene.remove(tmp);
  tmp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
  for(const [o,v] of hid)o.visible=v;
  scene.fog=prevFog;scene.background=prevBg;S.R.shadowMap.autoUpdate=prevShadow;

  const pm=new T.PMREMGenerator(S.R);
  const pmTex=pm.fromCubemap(crt.texture).texture;
  pm.dispose();

  disposeEnv();
  ENV_CRT=crt;ENV_PCRT=pcrt;ENV_PM=pmTex;
  if(M.glass){M.glass.envMap=pmTex;M.glass.needsUpdate=true}
  if(M.metal){M.metal.envMap=pmTex;M.metal.needsUpdate=true}
  if(window.DEPT_MAT&&DEPT_MAT.setEnv)DEPT_MAT.setEnv(T,crt.texture,pos,F.y,F.h,pcrt.texture,ppos);
 }catch(e){console.warn('dept real env',e)}
}
// 글꼴: Pretendard(index.html 웹폰트 링크) — 다 받은 뒤 그려야 안 깨짐(기준서 1-6). 못 받으면 대체 글꼴
const FONTS=(()=>{if(!document.fonts||!document.fonts.load)return null;const o={done:false};const chars='엘리베이터나가는길주차장진입금지높이층안내위치확인소화전비상구계단빈자리기계실저수조발전기펌프창고입주매장지하냉동보일러집수정배수WENSB0123456789-·↑→ m.';
 o.p=Promise.race([Promise.all(['500','600','700'].map(w=>document.fonts.load(w+' 64px Pretendard',chars))),new Promise(r=>setTimeout(r,4000))]).then(()=>{o.done=true});return o})();
function show(n){const F=window.DEPT_FLOORS[n];const t0=performance.now();const r=DEPT_BUILD.build(T,F,Object.assign({walls:WALLV.has(n)},DEPT.buildOpt||{}));if(r.fvw&&T.__deptM){const M=T.__deptM;DEPT.walls=FLOORVIEW.walls(FV,{mats:[M.solid,M.glow,M.metal,M.mep,ATL.mat],y0:DEPT_BUILD.WALLH,far:.55})}WALLS=r.fvw;DEPT.stat.fvLabels=0;const root=new T.Group();root.name='dept';root.add(r.group);r.group.position.y=F.y;
 // 글씨 판 두 묶음(기준서 1-5): 큰 것(매단 판·층 숫자) / 작은 것(칸 번호·실명판·기둥 층 글자) — 멀리(줌 작음)에선 작은 것부터 숨김
 const mkL=()=>{const big=labelMesh(r.labels.filter(L=>!L.small)),sm=labelMesh(r.labels.filter(L=>L.small),true);for(const m of [big,sm])if(m){m.position.y=F.y;m.updateMatrix();root.add(m)}return{big,sm}};
 let L2=mkL();root.matrixAutoUpdate=false;root.updateMatrix();r.group.updateMatrix();scene.add(root);
 live={n,F,root,lm:L2.big,sm:L2.sm};
 // 글꼴(Pretendard)이 늦게 오면 받은 뒤 글씨판만 다시 그림
 if(FONTS&&!FONTS.done)FONTS.p.then(()=>{if(!live||live.n!==n)return;for(const m of [live.lm,live.sm])if(m){root.remove(m);m.geometry.dispose()}const L3=mkL();live.lm=L3.big;live.sm=L3.sm});DEPT.cur=n;DEPT.nav[n]=r.nav;DEPT.stat[n]=Object.assign({},r.stat,{totalMs:+(performance.now()-t0).toFixed(1)});ground(F.y<0,F.y,F.y<0?Math.min(0,new T.Box3().setFromObject(r.group).min.y-F.y):0);if(JYP.cut)JYP.cut(F.y<0?null:F.y+.02);/* 지상층: 고른 층과 그 위 겉 숨김(광수 12/13 05:34) */
 // 실제 3D 층 씬 CubeCamera+PMREM 1회 굽기 + 실사진 텍스처 로딩 완료 시 1회 갱신
 bakeRealEnv(F,root);
 if(window.DEPT_MAT&&DEPT_MAT.onTexReady){DEPT_MAT.onTexReady(()=>{if(live&&live.n===n)bakeRealEnv(F,root)})}}
function select(k){const n=k==null?null:NAMES[k];if(n===want)return;want=n;dispose();if(JYP.cut)JYP.cut(null);if(!n){ground(false);return}
 load(n).then(()=>{if(want!==n||live)return;try{show(n)}catch(e){console.warn('dept build',e)}}).catch(e=>console.warn(e))}
// ---------- 층 보기 등록 ----------
/* 층 보기 범위(2026-12-11 램프 나선): 지하층은 넓힌 지하(대지 경계 2 m 안 + 서쪽 도로 입구) 전체 — 화면 묶음·나침반 가운데·줌 아웃 한계가 층 전체를 덮게. 지상층·안 고름 = 옛 건물 범위 */
const RECT_UP=[254,-61,346,31],RECT_B=[240,-93,376,72];let fitK;
function homeZoom(r){const H=(typeof HOME!=='undefined')?HOME:null;const dx=H?H.p.x-H.t.x:46,dy=H?H.p.y-H.t.y:50,dz=H?H.p.z-H.t.z:48;const L=Math.hypot(dx,dy,dz),d=[dx/L,dy/L,dz/L];const h=Math.hypot(d[0],d[2]),rt=[d[2]/h,0,-d[0]/h];const up=[d[1]*rt[2]-d[2]*rt[1],d[2]*rt[0]-d[0]*rt[2],d[0]*rt[1]-d[1]*rt[0]];
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const x of [r[0],r[2]])for(const z of [r[1],r[3]]){const u=x*rt[0]+z*rt[2],v=x*up[0]+z*up[2];u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
 return .94*Math.min((cam.right-cam.left)/(u1-u0),(cam.top-cam.bottom)/(v1-v0))}
function fitRect(k){const bas=k!=null&&/^B/.test(NAMES[k]);const key=bas?'B'+innerWidth+'x'+innerHeight:'U';if(key===fitK)return;fitK=key;
 if(bas){const z=homeZoom(RECT_B);FV.rect=RECT_B;FV.minZoom=Math.min(.4,z);FV.homeZoom=z;if(ctl.minZoom>z){FV._ctlMin=FV._ctlMin||ctl.minZoom;ctl.minZoom=z}}
 else{FV.rect=RECT_UP;FV.minZoom=.4;delete FV.homeZoom;if(FV._ctlMin){ctl.minZoom=FV._ctlMin;FV._ctlMin=0}}}
const FV=FLOORVIEW.register({id:'dept',name:'백화점',rect:[254,-61,346,31],near:6,minZoom:.4,floors:NAMES.map(LAB),cols:3,ready:k=>READY.has(NAMES[k]),
 apply:k=>{if(k!=null&&!READY.has(NAMES[k]))k=null;select(k);fitRect(k);
  // 카메라 중심 높이: 고른 층 바닥으로 천천히(전체 보기면 0으로 돌아오고 끝나면 손 뗌)
  const now=performance.now(),dt=Math.min(.2,(now-(tT||now))/1000);tT=now;const tv=live?live.F.y:0;const d=tv-ty;if(Math.abs(d)<.02){ty=tv;window.__tyFix=live?ty:null}else{ty+=d*Math.max(.08,1-Math.exp(-dt*7));window.__tyFix=ty}
  if(live){const z=cam.zoom;if(live.sm)live.sm.visible=z>=1.3;if(live.lm)live.lm.visible=z>=.75;if(!live.fine){live.fine=[];live.root.traverse(o=>{if(o.name==='fine')live.fine.push(o)})}const fv=z>=1.4&&!(DEPT.aq&&DEPT.aq.low);
   /* 12/12 폰 렉 ③: 구역 메시(dept_build 2×2 나눔)는 상자(Box3)로 화면 안팎을 따져 밖이면 안 그림 — three.js 기본(둘레 구)보다 꼭 맞음. 줌 1.4 밑(층 전체가 보일 때)은 셈 안 함 */
   if(!live.cull){live.cull=[];live.root.updateMatrixWorld(true);/* 층 높이(F.y)가 들어간 실제 자리로 — 안 하면 지하층 상자가 땅 위로 잡혀 낮은 각도에서 엉뚱하게 숨음(㉚) */live.root.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.position.count>3000){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone();b.applyMatrix4(o.matrixWorld);live.cull.push([o,b])}})}
   let inV=null;if(z>=1.4&&live.cull.length){cam.updateMatrixWorld();if(!live.fru)live.fru=new T.Frustum();if(!live.pm)live.pm=new T.Matrix4();live.fru.setFromProjectionMatrix(live.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));inV=new Map(live.cull.map(([o,b])=>[o,live.fru.intersectsBox(b)]))}
   for(const o of live.fine)o.visible=fv&&(!inV||inV.get(o)!==false);for(const [o] of live.cull){if(o.name==='fine')continue;const out=!!inV&&inV.get(o)===false;if(out&&o.visible){o.visible=false;o.userData.cullHid=1}else if(!out&&o.userData.cullHid){o.visible=true;o.userData.cullHid=0}}}/* 내가 숨긴 것만 되살림 — 다른 도구(각도 검사·벽 보기)가 숨긴 메시는 건드리지 않음 *//* 자동 품질 낮음이면 작은 소품도 숨김 *//* 멀리선 작은 부품(fine 묶음)도 숨김 — 2단계(폰 속도) *//* 멀리선 글자 숨김(판 색만 남음) */
  if(live&&live.lm){const az=Math.atan2(cam.position.x-ctl.target.x,cam.position.z-ctl.target.z);const q=live.lm.userData;if(q.az==null||Math.abs(Math.atan2(Math.sin(az-q.az),Math.cos(az-q.az)))>.03){q.az=az;orientLabels(live.lm,az)}}},
 floorOf:()=>-1});
DEPT.view=FV;DEPT.select=k=>{FLOORVIEW.sel=k};DEPT.load=load;DEPT.count=()=>{if(!live)return null;let calls=0,tris=0;live.root.traverse(o=>{if(!o.isMesh||!o.visible)return;calls++;const g=o.geometry;const c=(g.index?g.index.count:g.attributes.position.count)/3;tris+=o.isInstancedMesh?c*o.count:c});return{calls,tris:Math.round(tris)}};
DEPT.check=n=>DEPT_BUILD.checkFloor(T,window.DEPT_FLOORS[n]);
DEPT.debugLabels=false;/* 시험용: true로 두고 층을 다시 고르면 떠 있는 방 이름이 보임 */
// 자동 품질(광수 12/12 17:45 '늘리고 폰 렉 안 걸리는 방법을 찾아' — 팀장): 백화점 층 보기 중 화면 FPS가 30 밑으로 2초 넘게 떨어지면
//  ① 화면 해상도(pixelRatio)를 0.65배(최소 1)로 ② 작은 소품 묶음(fine·식품 상품 그림·철망 그림 메시)을 숨김. 45 넘게 4초 이어지면 되돌림. 층 보기 밖에선 늘 원래대로(공장 화면 변화 0).
//  잴 때는 실제 시각(performance.now) — 시뮬 시계(SIM.now)가 아니라 그림 그리는 속도를 재는 것이라 실제 시각이 맞음. 시험: DEPT.aq(상태), DEPT.aqForce(true/false/null)
const AQ={low:false,bad:0,good:0,fps:0,n:0,t:performance.now(),pr0:null,force:null};DEPT.aq=AQ;DEPT.aqForce=v=>{AQ.force=v;aqSet(v===null?false:v)};
const AQ_SMALL=/^$/;/* 12/12: 상품 그림(food_goods)·철망·의자 그림(food_wire)은 숨기지 않음 — 진열대 앞면이 비어 보였음(후방방 직원 보고). 작은 소품은 fine 묶음만(줌 LOD 줄) *//* fine 묶음은 위 줌 LOD 줄이 AQ.low를 같이 봄 */
function aqSet(v){if(AQ.low===v)return;AQ.low=v;const R=S.R;if(R&&R.setPixelRatio){if(AQ.pr0==null)AQ.pr0=R.getPixelRatio();R.setPixelRatio(v?Math.max(1,AQ.pr0*.65):AQ.pr0)}if(live)live.root.traverse(o=>{if(o.isMesh&&AQ_SMALL.test(o.name||''))o.visible=!v})}
function aqTick(){if(navigator.webdriver)return;/* 시험 도구(헤드리스 — 늘 30 FPS 밑)에서는 자동 품질 안 씀: 사진·검사가 폰 평소 모습 그대로 */requestAnimationFrame(aqTick);AQ.n++;const now=performance.now(),dt=now-AQ.t;if(dt<500)return;AQ.fps=AQ.n*1000/dt;AQ.n=0;AQ.t=now;if(AQ.force!==null)return;
 const on=!!live&&FLOORVIEW.sel!=null;if(!on){AQ.bad=AQ.good=0;aqSet(false);return}
 if(AQ.fps<30){AQ.bad+=dt/1000;AQ.good=0}else if(AQ.fps>45){AQ.good+=dt/1000;AQ.bad=0}else{AQ.bad=0;AQ.good=0}
 if(!AQ.low&&AQ.bad>=2)aqSet(true);else if(AQ.low&&AQ.good>=4)aqSet(false)}
requestAnimationFrame(aqTick);

}
})();
