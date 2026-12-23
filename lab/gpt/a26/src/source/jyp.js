// 이웃 사옥(jyp.js) — 2026-12-10. JYP 말굽 곡선 사옥(shape.json v3 허가안) 겉모양만, 공장 동쪽 약 300 m 이웃 부지.
// 안 들어감(사람·차 길 없음). 공장 길찾기 격자(NAVG x -66~160)·큰길(x 166까지)·2동 트럭 생성 자리(x 166~180)·마스터플랜(동쪽 끝 x 152) 밖.
// 모양 자료: jyp_data.js(tools/jyp_pack.js가 /home/claude/ws/JYP/render/model.js에서 사옥 부지만 골라 줄인 것, 약 60KB).
// 만드는 법은 JYP/render/scene.js를 옮겨 왔고, 폰 속도 때문에 바꾼 것:
//  - 층 줄·창은 건물 높이 전체를 한 장에 그린 작은 캔버스 텍스처(층 높이가 달라도 줄이 층에 맞음) → 벽 한 칸 = 네모 1개.
//  - 재질별로 한 덩어리(직접 합침), 나무·사람·기둥·가로등은 InstancedMesh. 그림자 안 만들고 안 받음, 진짜 빛·반사 없음.
//  - 거리 단계 3개(LOD): 가까이(전부) · 중간(합친 가벼운 판 + 단순 나무) · 멀리(껍데기 + 바닥만). 화면 밖·카메라 뒤면 통째로 숨김.
//  - 가까이 단계는 처음 쓸 때(또는 열고 8초 뒤 한가할 때) 만듦 → 처음 로딩 거의 그대로.
//  - 안개 안 씀(fog:false, 광수 '또렷하게'). 낮밤은 시뮬 해·하늘빛이 그대로 비추고, 밤엔 창 몇 층·로비·가로등만 은은히(발광 텍스처).
// 옥상(2026-12-11, JYP/옥상_검토.md): 경사 테 = 진짜 경사 금속 지붕. 북쪽 평평한 꼭대기만 옥상(바닥 1.2 m 낮춤, 테가 난간 벽) — 헬기 인명구조공간·계단실 탑·냉각탑·공조기·난간·항공장애등(roofParts).
// 자리: 부지 원점(자료 0,0) = 시뮬 (OX, OZ). 자료 좌표 x 동·y 북·z 위 → 시뮬 X = x+OX, Y = z, Z = -y+OZ.
(function(){
'use strict';
const OX=260,OZ=18,HT=80;/* 건물 중심(자료 40,33) = 시뮬 (300, -15) — 1공장 가운데에서 약 300 m */
window.JYP={OX,OZ,center:{x:OX+40,z:OZ-33},stat:{}};
const boot=()=>{if(/[?&]nojyp/.test(location.search))return;/* 시험: ?nojyp 면 안 만듦(전·후 비교) */const S=window.SIM;if(!S||!S.scene||!S.cam||!S.ctl||!window.JYP_DATA){setTimeout(boot,300);return}try{init(S)}catch(e){console.warn('jyp',e)}};boot();
function init(S){
const T=S.THREE,D=window.JYP_DATA,ST=JYP.stat;const t0=performance.now();
// ---------- 작은 도구 ----------
const rng=seed=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const cvT=(w,h,draw,rep,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return t};
const LV=D.levels;
// 건물 높이 전체(0~HT m)를 세로 한 장에: 층마다 칸 색·띠. u = 둘레 24 m(1.5 m 칸 16개), v = z/HT
function facade(W,H,seed,floorFn){return cvT(W,H,(g,w,h)=>{const r=rng(seed);const py=z=>h-z/HT*h;g.fillStyle='#000';g.fillRect(0,0,w,h);
 for(let f=0;f<LV.length;f++){const z0=LV[f],z1=f<LV.length-1?LV[f+1]:HT;floorFn(g,w,py(z1),py(z0)-py(z1),r,f)}})}
const TX={};
// 바깥 겉(광수 2026-12-13 '외피 매끈 베이지' — 승인 docs/dept/승인/외피_2026-12-13_매끈베이지_중정4안.md): 작은 창 줄·짙은 금속·가운데 띠 없앰.
// 1층 = 밝은 돌(쇼윈도·문은 facadeShop이 따로) · 7·11·16·17층 = 틀 없는 통유리 띠 · 나머지 = 밝은 베이지 큰 돌판(#D8CBB4), 층 경계에 아주 옅은 줄 하나만
const GLASS_F=new Set([6,10,15,16]);/* LV 번호: 0=1층 … 6=7층(식당가) · 10=11층 · 15·16=16~17층(전망) */
const GLR=[...GLASS_F].sort((a,b)=>a-b).map(f=>[LV[f],f<LV.length-1?LV[f+1]:HT]),GLZ=GLR.flat(),isGlz=z=>GLR.some(r=>z>r[0]&&z<r[1]);const LEDGE=GLZ.filter(z=>GLZ.filter(v=>Math.abs(v-z)<1e-6).length===1&&z<HT-.01);/* 띠 끝(두 띠가 맞닿은 72.5는 뺌) *//* 통유리 층 높이 구간 */
const glassFill=(g,w,y,fh)=>{const gr=g.createLinearGradient(0,y,0,y+fh);gr.addColorStop(0,'rgb(200,216,226)');gr.addColorStop(.55,'rgb(170,192,206)');gr.addColorStop(1,'rgb(150,172,188)');g.fillStyle=gr;g.fillRect(0,y,w,fh)};
/* 외벽 돌판 새로(2026-12-13 Duet2 외피 2단계, 광수 '돌판 이음새·깊이'): 승인된 매끈 베이지(#D8CBB4)는 그대로, 실제 큰 돌판 마감처럼 —
   판 3.0 m(가로) × 층 반(약 2.1 m, 세로) · 이음새 = 1px 그늘 줄 + 바로 아래 1px 빛 받는 턱(멀리선 거의 안 보이고 가까이서만 판이 읽힘) · 판마다 색 ±1.5% · 낮은 주파수 돌결.
   1층 = 더 밝은 돌(판 1.5 m 간격), 아래 짙은 화강석 걸레받이 0.6 m · 땅 쪽 3 m 옅은 그늘. 256×2048(가로 24 m = 판 8장) */
TX.out=facade(256,2048,51,(g,w,y,fh,r,f)=>{const pm=fh/((f<LV.length-1?LV[f+1]:HT)-LV[f]),pw=w/8,J=(yy,a)=>{g.fillStyle=`rgba(118,100,74,${a})`;g.fillRect(0,yy,w,1);g.fillStyle=`rgba(255,251,242,${a*.9})`;g.fillRect(0,yy+1,w,1)},V=(xx,y0,h,a)=>{g.fillStyle=`rgba(118,100,74,${a})`;g.fillRect(xx,y0,1,h);g.fillStyle=`rgba(255,251,242,${a*.8})`;g.fillRect(xx+1,y0,1,h)};
 if(GLASS_F.has(f)){glassFill(g,w,y,fh);return}
 if(f===0){const n=16;for(let i=0;i<n;i++){const k=(r()-.5)*5;g.fillStyle=`rgb(${228+k|0},${218+k|0},${203+k|0})`;g.fillRect(i*w/n,y,w/n,fh)}for(let i=0;i<n;i++)V(i*w/n,y,fh-.6*pm,.09);J(y+fh*.5,.07);
  const ao=g.createLinearGradient(0,y+fh-3*pm,0,y+fh);ao.addColorStop(0,'rgba(120,100,70,0)');ao.addColorStop(1,'rgba(120,100,70,.2)');g.fillStyle=ao;g.fillRect(0,y+fh-3*pm,w,3*pm);
  g.fillStyle='rgb(146,136,124)';g.fillRect(0,y+fh-.6*pm,w,.6*pm);g.fillStyle='rgb(178,168,154)';g.fillRect(0,y+fh-.6*pm,w,Math.max(1,.05*pm));g.fillStyle='rgb(184,155,106)';g.fillRect(0,y,w,Math.max(2,fh*.012));return}
 const rows=fh/pm>3.5?2:1,rh=fh/rows;
 for(let j=0;j<rows;j++)for(let i=0;i<8;i++){const off=(j+f)%2?pw*.5:0,k=(r()-.5)*7;g.fillStyle=`rgb(${216+k|0},${203+k|0},${180+k*.9|0})`;for(const ox of [0,-w])g.fillRect(i*pw+off+ox,y+j*rh,pw,rh)}/* 판마다 아주 옅은 색 차 · 줄마다 반 칸 엇갈림(돌쌓기처럼 — 격자 아님) */
 for(let k=0;k<4;k++){const cx=r()*w,cy=y+r()*fh,rr=fh*(.5+r()*.7),gr=g.createRadialGradient(cx,cy,0,cx,cy,rr),dv=r()<.5?'255,250,240':'160,140,110';gr.addColorStop(0,`rgba(${dv},.06)`);gr.addColorStop(1,`rgba(${dv},0)`);g.fillStyle=gr;for(const ox of [-w,0,w]){g.save();g.translate(ox,0);g.fillRect(-ox,y,w,fh);g.restore()}}/* 돌결 */
 for(let j=0;j<rows;j++){const off=(j+f)%2?pw*.5:0;for(let i=0;i<8;i++)V((i*pw+off)%w,y+j*rh,rh,.09);if(j)J(y+j*rh,.08)}
 J(y+fh-2,.2)});/* 층 경계 = 조금 더 진한 이음새(밖에서 층이 읽히는 정도) */
/* 커튼월(통유리 띠) — 실제 유닛 커튼월: 1.5 m 모듈 세로 멀리언(샴페인 알루미늄 0.09 m, 빛 받는 왼쪽 밝게·오른쪽 그늘), 층 아래 스팬드럴 판 0.45 m + 위 가로대, 유리 너머 매장 안(천장 조명 줄·진열 실루엣 옅게).
   텍스처 4모듈(6 m) 폭 × 건물 높이 — u 반복 4(24 m당), 반사는 하늘 환경맵(CUBE, 보는 각도 따라 바뀜), 금속은 반사 안 함(specularMap). 밤 = 안쪽 불빛(emissiveMap) */
const CWM=16,CWW=512,CWH=1024;/* 2026-12-13 Duet2: 한 장 = 24 m(1.5 m 칸 16개, 반복 1) — 밤 불빛 칸이 6 m마다 똑같이 되풀이되지 않게. 세 장(색·금속·밤빛) 512×1024 = 전 256×2048과 같은 메모리 */
/* 커튼월 새로(2026-12-13 Duet2 외피 2단계 — 목표 그림 19 '유리 외벽'): 전엔 유리 속이 짙어(52~118) 멀리서 검은 줄로 보였음 →
   유리 = 하늘을 비추는 밝은 청회색 반사 유리(금속 .38·거칠기 .1, 색은 옅은 청회색 틴트), 층마다 흰 스팬드럴 띠(0.55 m, 위 빛 턱·아래 그늘) + 가는 흰 멀리언(1.5 m, 0.07 m).
   유리 너머 매장은 아주 옅게(천장 줄만). 밤(e) = 안쪽 불빛은 3단계에서 */
const cwDraw=(mode)=>{const M=CWM;return cvT(CWW,CWH,(g,w,h)=>{const r=rng(91),py=z=>h-z/HT*h,mw=w/M,px=mw/1.5;g.fillStyle=mode==='c'?'rgb(214,210,200)':mode==='m'?'rgb(0,150,30)':'#000';g.fillRect(0,0,w,h);
 for(const [z0,z1] of GLR){const yT=py(z1),yB=py(z0),pm=(yB-yT)/(z1-z0),sp=.55*pm,tr=.1*pm;
  const fl=[];for(let z=z0;z<z1-.5;){const zn=LV.find(v=>v>z+.5&&v<=z1)||z1;fl.push([z,zn]);z=zn}/* 띠 안 층마다(16~17층 두 층 띠도 층마다 스팬드럴) */
  for(const [fa,fb] of fl){const t=py(fb),bt=py(fa),gy0=t+tr,gy1=bt-sp;
   if(mode==='c'){const gr=g.createLinearGradient(0,gy0,0,gy1);gr.addColorStop(0,'rgb(166,194,216)');gr.addColorStop(.5,'rgb(130,164,192)');gr.addColorStop(1,'rgb(106,140,170)');g.fillStyle=gr;g.fillRect(0,gy0,w,gy1-gy0);
    g.fillStyle='rgba(250,248,240,.22)';for(let x=0;x<w;x+=mw*.5)g.fillRect(x+mw*.08,gy0+.3*pm,mw*.3,Math.max(1,.05*pm));/* 천장 조명 줄(옅게) */
    g.fillStyle='rgb(232,228,218)';g.fillRect(0,gy1,w,sp);g.fillStyle='rgb(250,248,242)';g.fillRect(0,gy1,w,Math.max(1,.06*pm));g.fillStyle='rgb(184,178,166)';g.fillRect(0,bt-Math.max(1,.05*pm),w,Math.max(1,.05*pm));/* 흰 스팬드럴: 위 빛 턱·아래 그늘 */
    g.fillStyle='rgb(226,222,212)';g.fillRect(0,t,w,tr)}
   else if(mode==='m'){g.fillStyle='rgb(0,26,96)';g.fillRect(0,gy0,w,gy1-gy0)}/* G=거칠기 .1, B=금속 .38(유리 = 옅은 틴트 + 비침 — 위에서 내려다보면 거울 유리는 땅을 비춰 검게 보여서 반만) · 판·틀 = 거칠기 .6, 금속 .12 */
   else{/* 밤 창(2026-12-13 Duet2 외피 3단계 — 목표 그림 13·15 '따뜻한 불·흰 불·꺼진 칸 섞임'): 1.5 m 칸마다 층마다 따로 — 따뜻한 불 58% · 흰 불 22% · 어둑 20%, 위(천장 등)가 밝고 아래로 옅어짐 */
    for(let i=0;i<M;i++){const q=r(),c=q<.58?[255,204,146]:q<.8?[236,240,250]:[64,54,44],x0=i*mw,gr=g.createLinearGradient(0,gy0,0,gy1);gr.addColorStop(0,`rgb(${c[0]},${c[1]},${c[2]})`);gr.addColorStop(1,`rgb(${c[0]*.55|0},${c[1]*.5|0},${c[2]*.45|0})`);g.fillStyle=gr;g.fillRect(x0,gy0,mw,gy1-gy0);
     if(q<.8){g.fillStyle='rgb(255,250,236)';g.fillRect(x0+mw*.12,gy0+.3*pm,mw*.76,Math.max(2,.07*pm))}}}}}
 const mu=Math.max(2,Math.round(.07*px));for(let i=0;i<M;i++){const x=i*mw;g.fillStyle=mode==='c'?'rgb(236,232,224)':mode==='m'?'rgb(0,150,30)':'#000';g.fillRect(x,0,mu,h);if(mode==='c'){g.fillStyle='rgb(252,250,244)';g.fillRect(x,0,1,h);g.fillStyle='rgb(170,164,152)';g.fillRect(x+mu-1,0,1,h)}}},[24/1.5/M,1])};
TX.cw=cwDraw('c');TX.cwM=cwDraw('m');TX.cwE=cwDraw('e');TX.cwM.encoding=T.LinearEncoding;
/* 하늘 환경맵(작은 정육면체 6장 128): 위 = 맑은 하늘·구름, 옆 = 하늘 → 지평선 옅은 도시 실루엣 → 땅. 커튼월 유리만 씀 */
const CUBE=(()=>{const N=128,r=rng(7);const side=()=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,N);gr.addColorStop(0,'rgb(126,168,206)');gr.addColorStop(.46,'rgb(214,228,238)');gr.addColorStop(.5,'rgb(232,238,240)');gr.addColorStop(.52,'rgb(150,156,150)');gr.addColorStop(1,'rgb(96,104,94)');g.fillStyle=gr;g.fillRect(0,0,N,N);
  for(let k=0;k<5;k++){const x=r()*N,y=N*(.12+r()*.28),rr=8+r()*16,cg=g.createRadialGradient(x,y,0,x,y,rr);cg.addColorStop(0,'rgba(255,255,255,.6)');cg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=cg;g.fillRect(x-rr*2,y-rr,rr*4,rr*2)}
  for(let x=0;x<N;){const ww=3+r()*9,hh=2+r()*9;g.fillStyle=`rgb(${150+r()*30|0},${158+r()*30|0},${166+r()*30|0})`;g.fillRect(x,N*.5-hh,ww,hh);x+=ww+r()*4}return c};
 const top=()=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='rgb(118,160,202)';g.fillRect(0,0,N,N);for(let k=0;k<6;k++){const x=r()*N,y=r()*N,rr=10+r()*20,cg=g.createRadialGradient(x,y,0,x,y,rr);cg.addColorStop(0,'rgba(255,255,255,.5)');cg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=cg;g.fillRect(0,0,N,N)}return c};
 const bot=()=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='rgb(92,100,90)';g.fillRect(0,0,N,N);return c};
 const t=new T.CubeTexture([side(),side(),top(),bot(),side(),side()]);t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t})();
// 안쪽(중정 쪽) 유리 면·아치 안쪽(광수 2026-12-13 중정 4안): 아이보리 한 색, 줄·격자 없이 매끈(위가 아주 조금 밝게)
TX.inn=cvT(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgb(246,242,234)');gr.addColorStop(1,'rgb(232,226,214)');g.fillStyle=gr;g.fillRect(0,0,w,h)});TX.inn.wrapT=T.ClampToEdgeWrapping;
// 밤 불빛: 바깥 = 통유리 띠(7·11·16·17층)만 고르게 켜짐, 안쪽(중정 유리) = 층마다 고르게 은은히 — 칸 무늬 없음(매끈)
/* 중정 쪽 유리 면 밤 불빛 새로(2026-12-13 Duet2 외피 3단계): 낮엔 승인된 아이보리 매끈 그대로(밤에만 켜지는 빛 텍스처) — 목표 그림 13처럼 3 m 칸·층마다 따뜻한 불/흰 불/어둑이 섞이고 칸 사이·층 사이 어두운 틀 */
TX.em=facade(128,1024,47,(g,w,y,fh,r,f)=>{if(f<1||f>=LV.length-1)return;const n=8,bw=w/n,sl=Math.max(2,fh*.14);for(let i=0;i<n;i++){const q=r(),c=q<.6?[230,196,146]:q<.8?[214,218,226]:[58,50,42],gr=g.createLinearGradient(0,y,0,y+fh-sl);gr.addColorStop(0,`rgb(${c[0]},${c[1]},${c[2]})`);gr.addColorStop(1,`rgb(${c[0]*.6|0},${c[1]*.55|0},${c[2]*.5|0})`);g.fillStyle=gr;g.fillRect(i*bw+1,y,bw-2,fh-sl)}});
/* 밤 외벽 조명(실제 백화점 방식): 1층 땅에서 올려 비추는 업라이트(6 m까지 옅어짐) + 통유리 띠 바로 아래 턱에서 내려 비추는 빛(2 m) — 돌판 자체는 안 켜짐 */
TX.emO=facade(16,512,48,(g,w,y,fh,r,f)=>{const pm=g.canvas.height/HT;if(f===0){const yb=y+fh,gr=g.createLinearGradient(0,yb-7*pm,0,yb);gr.addColorStop(0,'rgba(255,214,160,0)');gr.addColorStop(1,'rgba(255,214,160,.55)');g.fillStyle=gr;g.fillRect(0,yb-7*pm,w,7*pm)}
 if(GLASS_F.has(f+1)&&!GLASS_F.has(f)){const gr=g.createLinearGradient(0,y,0,y+2.2*pm);gr.addColorStop(0,'rgba(255,220,170,.4)');gr.addColorStop(1,'rgba(255,220,170,0)');g.fillStyle=gr;g.fillRect(0,y,w,2.2*pm)}});
TX.em.repeat.set(1,1);TX.emO.repeat.set(1,1);
// 지붕 둥근 테(광수 2026-12-13 중정 4안 — 테 = 바깥과 같은 베이지): 띠를 가로질러 가장자리 조금 어둡고 가운데 밝게, 매끈
// 위 60줄 = 테 금속 명암(v .53~1, RV()로 옮김), 아래 = 북쪽 평지붕 옥상 바닥(옅은 회색 방수 마감, v .25) — 같은 재질이라 그리기 횟수 그대로
TX.rimG=cvT(4,128,(g,w,h0)=>{g.fillStyle='rgb(176,163,140)';g.fillRect(0,60,w,8);g.fillStyle='rgb(134,138,140)';g.fillRect(0,68,w,60);const h=60;const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgb(184,171,148)');gr.addColorStop(.25,'rgb(206,193,170)');gr.addColorStop(.5,'rgb(222,210,188)');gr.addColorStop(.75,'rgb(206,193,170)');gr.addColorStop(1,'rgb(184,171,148)');g.fillStyle=gr;g.fillRect(0,0,w,h)});const RV=v=>1-(1-v)*.46875,DECKV=.25;TX.rimG.wrapT=T.ClampToEdgeWrapping;
TX.lobby=cvT(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgb(255,214,150)');gr.addColorStop(1,'rgb(170,120,72)');g.fillStyle=gr;g.fillRect(0,0,w,h);const r=rng(83);for(let i=0;i<8;i++)if(i%3!==1)for(let k=0;k<10;k++){const c=120+r()*30;g.fillStyle=`rgb(${c+18|0},${c-14|0},${c-52|0})`;g.fillRect(i*w/8+k*w/80,0,w/80-1,h)}g.fillStyle='rgb(118,86,56)';for(let i=0;i<8;i++)g.fillRect(i*w/8,0,w/8*.06,h);g.fillRect(0,0,w,h*.05);g.fillRect(0,h*.95,w,h*.05)});
TX.wood=cvT(64,64,(g,w,h)=>{const r=rng(21),n=8;for(let i=0;i<n;i++){const k=r()*24;g.fillStyle=`rgb(${158+k|0},${128+k*.85|0},${100+k*.6|0})`;g.fillRect(0,i*h/n,w,h/n-1)}g.fillStyle='rgba(60,40,25,.6)';for(let i=0;i<n;i++)g.fillRect(0,(i+1)*h/n-1,w,1)},[1/2.4,1/2.4]);
TX.plaza=cvT(128,128,(g,w,h)=>{const r=rng(17),n=4;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=205+r()*22|0;g.fillStyle=`rgb(${k},${k-6},${k-14})`;g.fillRect(i*w/n,j*h/n,w/n,h/n)}g.strokeStyle='rgba(120,110,100,.5)';g.lineWidth=1;for(let j=0;j<=n;j++){g.beginPath();g.moveTo(0,j*h/n);g.lineTo(w,j*h/n);g.stroke();g.beginPath();g.moveTo(j*w/n,0);g.lineTo(j*w/n,h);g.stroke()}},[1/4.8,1/4.8]);
// 중정 카페 건물(테라스동) 벽(광수 2026-12-13 중정 4안): 아이보리 벽 + 큰 통유리 + 세이지 그린 차양·틀(줄무늬 없음)
TX.tb=cvT(128,96,(g,w,h)=>{g.fillStyle='rgb(244,239,228)';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,h*.24,0,h*.94);gr.addColorStop(0,'rgb(214,226,231)');gr.addColorStop(1,'rgb(176,194,204)');g.fillStyle=gr;g.fillRect(w*.03,h*.24,w*.94,h*.7);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(w*.03,h*.24,w*.3,h*.7);g.fillStyle='rgb(126,146,112)';g.fillRect(0,h*.1,w,h*.1);g.fillRect(w*.03,h*.22,w*.94,2);g.fillRect(w*.495,h*.24,2,h*.7);g.fillStyle='rgb(98,116,88)';g.fillRect(0,h*.19,w,1)},[1/6,1/4.5]);
TX.tbE=cvT(64,48,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='rgb(255,206,150)';g.fillRect(w*.03,h*.24,w*.94,h*.7)},[1/6,1/4.5]);
TX.grass=cvT(128,128,(g,w,h)=>{g.fillStyle='#78925a';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<900;i++){g.fillStyle=`hsl(${85+r()*25},${30+r()*20}%,${30+r()*18}%)`;g.fillRect(r()*w,r()*h,2,2)}},[1/8,1/8]);
TX.road=cvT(64,64,(g,w,h)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,w,h);const r=rng(9);for(let i=0;i<300;i++){const v=60+r()*30|0;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(r()*w,r()*h,1.5,1.5)}g.fillStyle='rgba(240,240,235,.9)';g.fillRect(w/2-1,0,2,h*.55)},[1,1/6]);
// 재질: 안개 안 씀(fog:false). 그림자 안 만들고 안 받음. 유리 바깥만 Phong(해 반짝임), 나머지 Lambert
const L=o=>new T.MeshLambertMaterial(Object.assign({fog:false},o)),P=o=>new T.MeshPhongMaterial(Object.assign({fog:false},o));
const MAT={
 out:P({map:TX.out,specular:0x1e1c1a,shininess:14,emissive:0xffffff,emissiveMap:TX.emO,emissiveIntensity:0}),
 cw:new T.MeshStandardMaterial({fog:false,map:TX.cw,metalnessMap:TX.cwM,roughnessMap:TX.cwM,metalness:1,roughness:1,envMap:CUBE,envMapIntensity:1.35,emissive:0xffffff,emissiveMap:TX.cwE,emissiveIntensity:0}),/* 커튼월 = 물리 재질(유리만 반사) — 처음엔 그린 하늘(CUBE), 사옥이 보이면 진짜 주변을 찍은 반사(ENV)로 바꿈 */
 inn:L({map:TX.inn,emissive:0xffffff,emissiveMap:TX.em,emissiveIntensity:0}),
 lin:L({map:TX.inn,side:T.DoubleSide,emissive:0xffffff,emissiveMap:TX.em,emissiveIntensity:0}),
 rim:P({map:TX.rimG,specular:0x262420,shininess:16}),
 lobby:L({map:TX.lobby,emissive:0xffc080,emissiveMap:TX.lobby,emissiveIntensity:.15}),
 wood:L({map:TX.wood,color:0xd6c3a6,emissive:0xb07038,emissiveIntensity:0}),
 col:L({color:0x7a5636}),plaza:L({map:TX.plaza,color:0xd8d4cc}),tb:L({map:TX.tb,emissive:0xffffff,emissiveMap:TX.tbE,emissiveIntensity:0}),
 vc:L({vertexColors:true}),grass:L({map:TX.grass}),road:L({map:TX.road}),
 leaf:L({vertexColors:true}),bark:L({color:0x5d4636}),body:L({color:0xffffff}),head:L({color:0x4a3426}),
 pole:L({color:0x3a3d40}),avl:L({color:0x9a1a1a,emissive:0xff2a1a,emissiveIntensity:0}),lampH:L({color:0x333333,emissive:0xffd9a0,emissiveIntensity:0}),
 railG:L({color:0xcfe6ee,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}),railH:L({color:0xe0e0e0}),
};
/* 외피 빛 새로(2026-12-13 Duet2 2단계 '빛·그림자 약함'): 공장과 같은 해·하늘 빛을 쓰되 사옥 돌판·테만 하늘빛(간접) 0.66배·해빛(직접) 1.15배
   → 해 받는 남동 면은 그대로 밝고 북서 면은 한 단계 그늘(목표 그림처럼 면마다 밝기가 갈림). 셰이더 몇 줄 · 그리기 0 */
for(const [m,ka,kd] of [[MAT.out,.66,1.15],[MAT.rim,.74,1.1]])m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','irradiance*='+ka.toFixed(2)+';\n#include <lights_fragment_end>\nreflectedLight.directDiffuse*='+kd.toFixed(2)+';')};
ST.texKB=Object.values(TX).reduce((a,t)=>a+t.image.width*t.image.height*4/1024,0)|0;
// ---------- 기하 모으기(재질별 한 덩어리) ----------
function Acc(){return{p:[],n:[],u:[],c:[]}}
function toGeo(a){if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));if(a.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(a.u,2));if(a.c.length)g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();return g}
function addGeo(a,g,col,keepUv){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));if(keepUv&&U)a.u.push(U.getX(i),U.getY(i));if(col)a.c.push(col.r,col.g,col.b)}}
// 네모(바깥 법선 NA·NB 쪽이 앞면)
function quad(a,A,B,C,Dd,NA,NB,uA,uB,vA,vB){const e1x=B[0]-A[0],e1z=B[2]-A[2];const ok=(-e1z*NA[0]+e1x*NA[2])>0;
 const V=ok?[[A,NA,uA,vA],[B,NB,uB,vA],[C,NB,uB,vB],[A,NA,uA,vA],[C,NB,uB,vB],[Dd,NA,uA,vB]]:[[A,NA,uA,vA],[C,NB,uB,vB],[B,NB,uB,vA],[A,NA,uA,vA],[Dd,NA,uA,vB],[C,NB,uB,vB]];
 for(const [p,n,u,v] of V){a.p.push(p[0],p[1],p[2]);a.n.push(n[0],n[1],n[2]);if(uA!==undefined)a.u.push(u,v)}}
const mesh=(g,m,par)=>{if(!g)return null;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.matrixAutoUpdate=false;o.updateMatrix();par.add(o);return o};
function inst(geo,mat,list,setM,par,colFn){if(!list.length)return null;const im=new T.InstancedMesh(geo,mat,list.length);const m4=new T.Matrix4(),c=new T.Color();let bx=new T.Box3();
 list.forEach((t,i)=>{setM(m4,t,i);im.setMatrixAt(i,m4);bx.expandByPoint(new T.Vector3().setFromMatrixPosition(m4));if(colFn){colFn(c,t,i);im.setColorAt(i,c)}});
 geo.computeBoundingSphere();const s=new T.Sphere();bx.getBoundingSphere(s);s.radius+=geo.boundingSphere.radius*2.5+2;geo.boundingSphere=s;/* r147 InstancedMesh는 기본 모양 구만 보고 잘라내므로 모든 개체를 덮게 */
 im.castShadow=im.receiveShadow=false;im.matrixAutoUpdate=false;im.updateMatrix();par.add(im);return im}
// ---------- 말굽 고리 껍데기 ----------
const RIM=D.rim,RR=D.rimR,AR=D.arch,PS=D.passage;
const ap=AR.prof;const archZ=x=>{if(x<=AR.x0||x>=AR.x1)return null;let lo=1e9,hi=-1e9;for(let i=0;i<ap.length;i++){const a=ap[i],b=ap[(i+1)%ap.length];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);lo=Math.min(lo,z);hi=Math.max(hi,z)}}return lo<hi?[lo,hi]:null};
const cuts=(x,y)=>{const c=[];if(y>AR.ymin){const a=archZ(x);if(a)c.push(a)}if(y<PS.ymax&&x>PS.x0&&x<PS.x1)c.push([-1,PS.h]);return c};
const ROOF_TOP=Math.max(...D.outer.map(p=>p[2])),ROOF_FT=1.2,ROOF_ZD=ROOF_TOP-1.2;/* 옥상 바닥 = 테 꼭대기 1.2 m 아래(테가 곧 1.2 m 난간 벽 — 건축법 시행령 40조 1항) */
const isLobby=()=>false,LOBBY_H=6,REC=3;/* 2026-12-13 외피: 1층 들인 로비(나무 처마·기둥) 없앰 → 1층도 바깥 선의 밝은 돌 벽 + 명품 쇼윈도 11칸·문(facadeShop). 옛: y<14||(x>56&&y<34) */
const pick=(arr,k)=>arr.filter((_,i)=>i%k===0);
function nrm2(pts){const n=pts.length,r=[];for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],c=pts[(i+1)%n];let nx=c[1]-a[1],ny=-(c[0]-a[0]);const l=Math.hypot(nx,ny)||1;r.push([nx/l,ny/l])}return r}
// 벽 하나(바깥 또는 안쪽): 유리(층 줄 텍스처) + 꼭대기 테두리 띠. 가까이 단계면 1층 들인 로비·나무 처마·기둥
function wall(pts,glass,rim,topOff,det,gl){const n=pts.length,nr=nrm2(pts);let s=0,prevL=null,colAcc=0;const W0=glass;
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],na=nr[i],nb=nr[(i+1)%n];const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]);const NA=[na[0],0,-na[1]],NB=[nb[0],0,-nb[1]];
  const zt=Math.min(a[2],b[2])-RIM,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;const cs=cuts(mx,my);
  const lob=det&&det.lobby&&isLobby(mx,my),inPass=my<PS.ymax&&mx>PS.x0&&mx<PS.x1;
  let zz=[lob?LOBBY_H:0,zt];for(const c of cs)for(const v of c)if(v>zz[0]&&v<zt)zz.push(v);if(det)for(const h of holes())zz.push(h[2],h[3]);if(gl)for(const v of GLZ)if(v>zz[0]&&v<zt)zz.push(v);zz=[...new Set(zz)].sort((p,q)=>p-q);
  for(let k=0;k<zz.length-1;k++){const za=zz[k],zb=zz[k+1],zm=(za+zb)/2;if(cs.some(c=>zm>c[0]&&zm<c[1]))continue;glass=gl&&isGlz(zm)?gl:W0;/* 통유리 띠(7·11·16·17층)는 따로 모아 커튼월 재질(멀리언·하늘 반사·밤 안쪽 불빛) */
   if(det&&holes().some(h=>zm>h[2]&&zm<h[3])){/* 가까이 단계 바깥 벽 구멍: 쇼윈도(광수 12/13 05:40) + 1층 바깥문(광수 12/13 10:00 '벽 줄 안에 유리 자동문') — 구멍 너머 진열 칸·바람막이 */const W=holes().filter(h=>zm>h[2]&&zm<h[3]),br=[0,1];for(const w of W)for(const e of [w[0],w[1]]){const t=(e-s)/Ls;if(t>0&&t<1)br.push(t)}br.sort((p,q)=>p-q);
    for(let j=0;j<br.length-1;j++){const t0=br[j],t1=br[j+1];if(t1-t0<1e-4)continue;const sm=s+Ls*(t0+t1)/2;if(W.some(w=>sm>w[0]&&sm<w[1]))continue;const P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],N=t=>[NA[0]+(NB[0]-NA[0])*t,0,NA[2]+(NB[2]-NA[2])*t],p0=P(t0),p1=P(t1);
     quad(glass,[p0[0],za,-p0[1]],[p1[0],za,-p1[1]],[p1[0],zb,-p1[1]],[p0[0],zb,-p0[1]],N(t0),N(t1),(s+Ls*t0)/24,(s+Ls*t1)/24,za/HT,zb/HT)}continue}
   quad(glass,[a[0],za,-a[1]],[b[0],za,-b[1]],[b[0],zb,-b[1]],[a[0],zb,-a[1]],NA,NB,s/24,(s+Ls)/24,za/HT,zb/HT);
   if(zb===zt){/* 맨 위 유리: 꼭대기를 점마다 자기 높이(비탈 따라)로 → 테 옆면과 딱 붙고 계단 톱니 없음 */const P=glass.p,U=glass.u;for(let q=P.length-18;q<P.length;q+=3)if(P[q+1]===zb){const isA=P[q]===a[0]&&P[q+2]===-a[1],zz=(isA?a[2]:b[2])-RIM;P[q+1]=zz;U[(q/3)*2+1]=zz/HT}}}
  if(det&&det.lobby){const lobNow=lob&&!inPass;
   if(lobNow){const A2=[a[0]-na[0]*REC,a[1]-na[1]*REC],B2=[b[0]-nb[0]*REC,b[1]-nb[1]*REC],H=LOBBY_H;
    quad(det.lobby,[A2[0],0,-A2[1]],[B2[0],0,-B2[1]],[B2[0],H,-B2[1]],[A2[0],H,-A2[1]],NA,NB,s/12,(s+Ls)/12,0,1);
    quad(det.wood,[a[0],H-.8,-a[1]],[b[0],H-.8,-b[1]],[b[0],H,-b[1]],[a[0],H,-a[1]],NA,NB,s,s+Ls,0,.8);/* 나무 처마 앞면 */
    const dn=[0,-1,0];for(const p of [[a[0],H-.8,-a[1]],[B2[0],H-.8,-B2[1]],[b[0],H-.8,-b[1]],[a[0],H-.8,-a[1]],[A2[0],H-.8,-A2[1]],[B2[0],H-.8,-B2[1]]]){det.wood.p.push(...p);det.wood.n.push(...dn);det.wood.u.push(p[0],p[2])}/* 처마 밑(천장) */
    colAcc+=Ls;if(colAcc>7.5){colAcc=0;det.cols.push([a[0],a[1]])}}
   if(prevL!==null&&prevL!==lobNow){/* 로비가 시작·끝나는 곳: 들인 깊이만큼 옆벽(속 빈 고리 안이 안 보이게) */const A2=[a[0]-na[0]*REC,a[1]-na[1]*REC],sd=lobNow?1:-1,tn=[-(b[0]-a[0])/Ls*sd,0,(b[1]-a[1])/Ls*sd];
    quad(det.wood,[a[0],0,-a[1]],[A2[0],0,-A2[1]],[A2[0],LOBBY_H,-A2[1]],[a[0],LOBBY_H,-a[1]],tn,tn,0,REC,0,LOBBY_H)}
   prevL=lobNow}
  glass=W0;if(gl)for(const z of LEDGE){if(z>zt-.5||cs.some(c=>c[0]<z+.3&&c[1]>z-.3))continue;/* 통유리 띠 위·아래 턱(실제 커튼월 끝 마감 캡): 0.22 m 내밀고 0.28 m 높이 — 앞면·윗면·밑면, 테 재질(같은 베이지)에 합쳐 그리기 0 추가 */
   const d=.22,h0=z-.14,h1=z+.14,A=[a[0]+na[0]*d,a[1]+na[1]*d],B=[b[0]+nb[0]*d,b[1]+nb[1]*d],up=[0,1,0],dn=[0,-1,0],vt=RV(.45),vb=RV(.02),vf=RV(.3);
   quad(rim,[A[0],h0,-A[1]],[B[0],h0,-B[1]],[B[0],h1,-B[1]],[A[0],h1,-A[1]],NA,NB,s/20,(s+Ls)/20,vf,vf);
   for(const [y,n,v] of [[h1,up,vt],[h0,dn,vb]]){const P4=[[a[0],y,-a[1]],[b[0],y,-b[1]],[B[0],y,-B[1]],[A[0],y,-A[1]]];for(const t of [[0,1,2],[0,2,3]]){const p0=P4[t[0]],p1=P4[t[1]],p2=P4[t[2]],cy=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2]);const tt=cy*n[1]>=0?t:[t[0],t[2],t[1]];
     for(const q of tt){rim.p.push(...P4[q]);rim.n.push(...n);rim.u.push(P4[q][0]/20,v)}}}}
  {const rv=RV(topOff>=RR?.01:.99);/* 테 옆면(금속 명암 텍스처의 가장자리 어두운 색) — 바닥은 맨 위 유리 꼭대기와 같은 비탈 */
  if(topOff>=RR){/* 바깥 테(2026-12-13 Duet2 외피 2단계 '지붕 테두리 단순'): 테 띠를 벽에서 0.35 m 내밀어 처마처럼 — 밑면(아래 보는 면 = 하늘빛 덜 받아 그늘 띠) · 앞면 · 윗턱(둥근 테 시작 아래 0.35 m 빛 받는 줄). 테 재질에 합쳐 그리기 0 */
   const d=.35,A=[a[0]+na[0]*d,a[1]+na[1]*d],B=[b[0]+nb[0]*d,b[1]+nb[1]*d],za0=a[2]-RIM,zb0=b[2]-RIM,za1=a[2]-topOff,zb1=b[2]-topOff,up=[0,1,0],dn=[0,-1,0];
   quad(rim,[A[0],za0,-A[1]],[B[0],zb0,-B[1]],[B[0],zb1,-B[1]],[A[0],za1,-A[1]],NA,NB,s/20,(s+Ls)/20,rv,RV(.06));
   for(const [za,zb,n,v] of [[za0,zb0,dn,RV(0)],[za1,zb1,up,RV(.5)]]){const P4=[[a[0],za,-a[1]],[b[0],zb,-b[1]],[B[0],zb,-B[1]],[A[0],za,-A[1]]];for(const t of [[0,1,2],[0,2,3]]){const p0=P4[t[0]],p1=P4[t[1]],p2=P4[t[2]],cy=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2]);const tt=cy*n[1]>=0?t:[t[0],t[2],t[1]];for(const q of tt){rim.p.push(...P4[q]);rim.n.push(...n);rim.u.push(P4[q][0]/20,v)}}}}
  else quad(rim,[a[0],a[2]-RIM,-a[1]],[b[0],b[2]-RIM,-b[1]],[b[0],b[2]-topOff,-b[1]],[a[0],a[2]-topOff,-a[1]],NA,NB,s/20,(s+Ls)/20,rv,rv)}
  s+=Ls}}
// 지붕 띠(바깥 둥근 가장자리 R 2.5 + 평평한 윗면 + 안쪽 둥근 가장자리 R 1.0) — 바깥선·안쪽선을 각자 자기 법선으로 띠 쪽으로 밀고,
// 윗면은 두 선 사이를 '짧은 대각선 먼저'로 이어 메움(바깥점이 안쪽 한 점에 몰리는 부채꼴 없음). 법선은 직접(윗면=면 평균, 가장자리=원호), uv는 v=띠를 가로지르는 위치(금속 명암 텍스처).
function cap(op,ip,rim,st){const R1=RR,R2=1.0;const Ia=ip.slice().reverse();/* 안쪽선은 시계 방향 → 바깥과 같은 반시계로 */
 const W=(p,b,d,h)=>[p[0]+b[0]*d,h,-(p[1]+b[1]*d)];/* 자료(x,y)+띠쪽 b*d → 시뮬 좌표 */
 const bO=nrm2(op).map(v=>[-v[0],-v[1]]),bI=nrm2(Ia);/* 반시계 선의 nrm2 = 바깥쪽 → 바깥선은 반대가 띠 쪽, 안쪽선은 그대로가 띠 쪽 */
 const O=op.map((p,i)=>W(p,bO[i],R1,p[2])),I=Ia.map((p,i)=>W(p,bI[i],R2,p[2]));
 const No=O.length,Ni=I.length;let j0=0,bd=1e18;const d2=(a,b)=>(a[0]-b[0])**2+(a[2]-b[2])**2;for(let j=0;j<Ni;j++){const d=d2(I[j],O[0]);if(d<bd){bd=d;j0=j}}
 const tris=[];let i=0,j=0;
 while(i<No||j<Ni){const oi=i%No,oj=(j0+j)%Ni,on=(i+1)%No,jn=(j0+j+1)%Ni;
  if(j>=Ni||(i<No&&d2(O[on],I[oj])<=d2(O[oi],I[jn]))){tris.push([0,oi],[0,on],[1,oj]);i++}else{tris.push([0,oi],[1,jn],[1,oj]);j++}}
 const cr=(A,B,C)=>{const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];return[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]};
 const un=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
 // 윗면 감기: 위로 향하게 맞춤
 const NO=O.map(()=>[0,0,0]),NI=I.map(()=>[0,0,0]);const V=t=>t[0]?I[t[1]]:O[t[1]],NN=t=>t[0]?NI[t[1]]:NO[t[1]];
 for(let k=0;k<tris.length;k+=3){let n=cr(V(tris[k]),V(tris[k+1]),V(tris[k+2]));if(n[1]<0){const t=tris[k+1];tris[k+1]=tris[k+2];tris[k+2]=t;n=n.map(x=>-x)}}
 /* 법선은 삼각형 모양과 상관없이 선마다 매끈하게: 선 방향(비탈 포함) × 띠 가로 방향 → 위쪽. (삼각형 평균이면 안쪽 모서리 가는 삼각형들 때문에 줄무늬가 남음) */
 const smoothN=(P,bb,out)=>{const n=P.length;for(let k=0;k<n;k++){const a=P[(k-1+n)%n],c=P[(k+1)%n],t=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],b=[bb[k][0],0,-bb[k][1]];let v=[t[1]*b[2]-t[2]*b[1],t[2]*b[0]-t[0]*b[2],t[0]*b[1]-t[1]*b[0]];if(v[1]<0)v=v.map(x=>-x);out[k]=un(v)}};
 smoothN(O,bO,NO);smoothN(I,bI,NI);
 const VO=.4,VI=.6;/* 띠를 가로지르는 위치(v): 바깥 가장자리 0~.4, 윗면 .4~.6(거의 한 색 — 모서리 삼각형 모양이 안 드러나게), 안쪽 가장자리 .6~1 */
 const put=(p,n,u,v)=>{rim.p.push(p[0],p[1],p[2]);rim.n.push(n[0],n[1],n[2]);rim.u.push(u,RV(v))};
 // 북쪽 평지붕(옥상): 꼭대기(ZTOP)에서 FT 안쪽인 점 셋으로 된 윗면 삼각형은 ZD(=ZTOP-1.2)로 내려 평평한 옥상 바닥(회색)으로.
 // 테 둥근 가장자리는 그대로 → 바깥에서 보면 테 모양 같고, 위에서 보면 테(난간 벽) 안에 낮은 옥상 바닥이 보임. 바닥 가장자리마다 테 높이까지 안쪽 벽.
 const isF=t=>V(t)[1]>=ROOF_TOP-ROOF_FT,key=t=>t[0]+':'+t[1],deck=[],ecount=new Map(),up=[0,1,0];
 for(let k=0;k<tris.length;k+=3){const a=tris[k],b=tris[k+1],c=tris[k+2];
  if(isF(a)&&isF(b)&&isF(c)){deck.push([a,b,c]);for(const [p,q] of [[a,b],[b,c],[c,a]]){const e=[key(p),key(q)].sort().join('|');ecount.set(e,(ecount.get(e)||0)+1)}
   for(const t of [a,b,c]){const P=V(t);rim.p.push(P[0],ROOF_ZD,P[2]);rim.n.push(0,1,0);rim.u.push(P[0]/20,DECKV)}}
  else for(const t of [a,b,c])put(V(t),NN(t),V(t)[0]/20,t[0]?VI:VO)}
 const edges=[];/* 옥상 바닥 둘레(다른 바닥 삼각형과 안 나누는 변): 바닥(ZD)~테 높이 벽, 법선은 바닥 안쪽(셋째 점 쪽) */
 for(const [a,b,c] of deck)for(const [p,q,r] of [[a,b,c],[b,c,a],[c,a,b]]){const e=[key(p),key(q)].sort().join('|');if(ecount.get(e)!==1)continue;
  const A=V(p),B=V(q),C=V(r);let nx=-(B[2]-A[2]),nz=B[0]-A[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(nx*(C[0]-A[0])+nz*(C[2]-A[2])<0){nx=-nx;nz=-nz}
  edges.push([A[0],A[2],B[0],B[2],A[1]-ROOF_ZD,B[1]-ROOF_ZD,nx,nz]);if(A[1]-ROOF_ZD<.02&&B[1]-ROOF_ZD<.02)continue;const N=[nx,0,nz];
  const w=[[A[0],ROOF_ZD,A[2]],[B[0],ROOF_ZD,B[2]],[B[0],B[1],B[2]],[A[0],ROOF_ZD,A[2]],[B[0],B[1],B[2]],[A[0],A[1],A[2]]];
  const f=cr(w[0],w[1],w[2]);const ok=f[0]*nx+f[2]*nz>0;for(const v of ok?w:[w[0],w[2],w[1],w[3],w[5],w[4]]){rim.p.push(...v);rim.n.push(...N);rim.u.push(v[0]/20,RV(.2))}}
 // 둥근 가장자리: 선을 따라(원호 st칸). 맨 윗줄은 윗면 점·법선과 똑같음 → 이음새 틈·꺾임 없음
 const edge=(pts,bb,R,TN,v0,v1)=>{const n=pts.length;const row=(i,k)=>{const q=i%n,p=pts[q],b=bb[q],a=k/st*Math.PI/2,c=Math.cos(a),s=Math.sin(a),tn=TN[q];
   return[W(p,b,R*(1-c),p[2]-R+R*s),un([-b[0]*c+tn[0]*s,tn[1]*s,b[1]*c+tn[2]*s]),p[0]/20,v0+(v1-v0)*k/st]};
  for(let i=0;i<n;i++)for(let k=0;k<st;k++){const A=row(i,k),B=row(i+1,k),C=row(i+1,k+1),Dd=row(i,k+1);const f=cr(A[0],B[0],C[0]),m=A[1];
   for(const q of (f[0]*m[0]+f[1]*m[1]+f[2]*m[2]>0)?[A,B,C,A,C,Dd]:[A,C,B,A,Dd,C])put(...q)}};
 edge(op,bO,R1,NO,0,VO);edge(Ia,bI,R2,NI,1,VI);return edges}
// 아치 안쪽 면(남→북 관통 구멍의 안벽)
function lining(acc){const Ln=D.lining,cx=D.archc[0],cz=D.archc[1];for(let i=0;i<Ln.length-1;i++){const a=Ln[i],b=Ln[i+1];const nA=[cx-a[0],cz-a[1]],nB=[cx-b[0],cz-b[1]];const la=Math.hypot(...nA)||1,lb=Math.hypot(...nB)||1;const NA=[nA[0]/la,nA[1]/la,0],NB=[nB[0]/lb,nB[1]/lb,0];
 const A0=[a[0],a[1],-a[2]],A1=[a[0],a[1],-a[3]],B0=[b[0],b[1],-b[2]],B1=[b[0],b[1],-b[3]];for(const[p,n,u,v]of[[A0,NA,a[2]/24,a[1]/HT],[B0,NB,b[2]/24,b[1]/HT],[B1,NB,b[3]/24,b[1]/HT],[A0,NA,a[2]/24,a[1]/HT],[B1,NB,b[3]/24,b[1]/HT],[A1,NA,a[3]/24,a[1]/HT]]){acc.p.push(...p);acc.n.push(...n);acc.u.push(u,v)}}}
// 남쪽 1층 통로(공원→중정) 양 옆벽: 바깥 선과 안쪽 선 사이
function passSides(acc){const cross=(pts,x)=>{let best=null;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(a[1]>PS.ymax||b[1]>PS.ymax)continue;if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){const y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(best===null||y<best)best=y}}return best};
 for(const [x,s] of [[PS.x0,1],[PS.x1,-1]]){const yo=cross(D.outer,x),yi=cross(D.inner,x);if(yo===null||yi===null)continue;const N=[s,0,0];quad(acc,[x,0,-yo],[x,0,-yi],[x,PS.h,-yi],[x,PS.h,-yo],N,N,yo,yi,0,PS.h)}}
const ROOF={edges:null};
function shell(par,k,st,det){const G={o:Acc(),i:Acc(),r:Acc(),l:Acc(),g:Acc()};
 const ko=pick(D.outer.map((p,i)=>i),k);const op=ko.map(i=>D.outer[i]);
 wall(op,G.o,G.r,RR,det,G.g);if(det)passSides(det.wood);else{const n0=G.r.u.length;passSides(G.r);for(let q=n0+1;q<G.r.u.length;q+=2)G.r.u[q]=RV(.01)}const ipk=pick(D.inner,k);wall(ipk,G.i,G.r,1.0,null);ROOF.edges=cap(op,ipk,G.r,st);lining(G.l);
 const ms=[mesh(toGeo(G.o),MAT.out,par),mesh(toGeo(G.i),MAT.inn,par),mesh(toGeo(G.r),MAT.rim,par),mesh(toGeo(G.l),MAT.lin,par),mesh(toGeo(G.g),MAT.cw,par)];return ms}
// ---------- 중정 테라스동·광장·화단(기둥꼴) ----------
const PCOL={tbwall:'#F1ECE1',tbslab:'#f3e9d6',orange:'#EDE8DC',planter:'#d9d4ca',wood:'#8a6a4c',woodceil:'#8a6a4c',grass2:'#7fa35a',plaza:'#d2cec6',walk:'#c4bcb0'};
// 중정(직원 휴게 정원): 원래 지그재그 길 대신 단순·대칭 — 가운데 곧은 길(폭 3.2 m, x 38.4~41.6)·벽 둘레 1 m 길·테라스동 앞 가로 길, 잔디 두 판은 모서리 둥글게 + 돌 경계석(잔디 판 둘레 비스듬한 턱)
const CY={x0:38.4,x1:41.6,ytop:38.6,gap:1.0};
{const clip=(P,f,ix)=>{const r=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=f(a),ib=f(b);if(ia)r.push(a);if(ia!==ib)r.push(ix(a,b))}return r};
 const nI=nrm2(D.inner);const ring=D.inner.map((p,i)=>[p[0]+nI[i][0]*CY.gap,p[1]+nI[i][1]*CY.gap]).filter((_,i)=>i%2===0);/* 점 1.8 m 간격(큰 곡선이라 충분, 삼각형 아낌) *//* 안쪽선(시계 방향)의 nrm2 = 중정 쪽 */
 const atX=(x)=>(a,b)=>{const t=(x-a[0])/(b[0]-a[0]);return[x,a[1]+(b[1]-a[1])*t]},atY=y=>(a,b)=>{const t=(y-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,y]};
 const round=(P,cx,cy,rr,sx,sy)=>{const k=P.findIndex(v=>Math.abs(v[0]-cx)<1e-6&&Math.abs(v[1]-cy)<1e-6);if(k<0)return P;const arc=[];for(let q=0;q<=4;q++){const a=q/4*Math.PI/2;arc.push([cx-sx*rr+sx*rr*Math.sin(a),cy-sy*rr+sy*rr*Math.cos(a)])}
   const prev=P[(k-1+P.length)%P.length];if(Math.abs(prev[0]-cx)<1e-6)arc.reverse();/* 세로 변에서 들어오면 아래 점부터 */return[...P.slice(0,k),...arc,...P.slice(k+1)]};
 let L=clip(ring,v=>v[1]<=CY.ytop,atY(CY.ytop));let R=L;L=clip(L,v=>v[0]<=CY.x0,atX(CY.x0));R=clip(R,v=>v[0]>=CY.x1,atX(CY.x1));
 L=round(L,CY.x0,CY.ytop,1.2,1,1);R=round(R,CY.x1,CY.ytop,1.2,-1,1);
 const inC=p=>p.o.every(v=>v[0]>19&&v[0]<61&&v[1]>3&&v[1]<42);D.prisms=D.prisms.filter(p=>!(p.m==='grass2'&&inC(p)));
 for(const o of [L,R])D.prisms.push({m:'grass2',o,h:[],z0:.12,z1:.3,curb:true});
 const onPath=t=>t[1]>3&&t[1]<62&&t[0]>19&&t[0]<61&&((t[0]>CY.x0-.4&&t[0]<CY.x1+.4&&t[1]<CY.ytop+1)||(t[1]>CY.ytop-.4&&t[1]<40.2));D.trees=D.trees.filter(t=>!(t[2]<1&&onPath(t)))}
const shapeOf=p=>{const sh=new T.Shape(p.o.map(v=>new T.Vector2(v[0],v[1])));for(const h of p.h)sh.holes.push(new T.Path(h.map(v=>new T.Vector2(v[0],v[1]))));return sh};
const prismGeo=(p,full)=>{const z0=Math.max(p.z0,-.05);const g=new T.ExtrudeGeometry(shapeOf(p),p.curb&&full?{depth:p.z1-z0-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.3,bevelOffset:-.3,bevelSegments:1,curveSegments:2}:{depth:Math.max(.02,p.z1-z0),bevelEnabled:false,curveSegments:2});if(p.curb&&full)g.translate(0,0,.03);/* 경계석 턱은 가까이 단계만 */g.rotateX(-Math.PI/2);g.translate(0,z0,0);return g};
// 테라스 바닥(tbslab)·화단(planter)은 윗면과 옆면을 나눠 칠함(그리기 횟수·삼각형 그대로): 테라스 윗면(바닥판·주황 계단실 윗면) = 나무 깔판(전부 같은 나무), 계단실 옆면은 차분한 테라코타, 옆면 = 밝은 슬래브 끝선 / 화단 윗면 = 흙·풀 초록, 옆면 = 밝은 돌
const TOPC={tbslab:PCOL.wood,orange:PCOL.wood,planter:'#6f8c4a',grass2:PCOL.grass2},SIDEC={tbslab:'#F4EFE4',orange:'#E9E3D6',planter:PCOL.planter,grass2:'#e2ddd2'};/* 잔디 옆면·경계석 = 밝은 돌 */
function addR(a,g,col,keepUv,gr){const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=gr.start;i<gr.start+gr.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));if(keepUv&&U)a.u.push(U.getX(i),U.getY(i));if(col)a.c.push(col.r,col.g,col.b)}}
/* 꼭짓점 색은 선형으로 넣어야 화면(sRGB 출력)에서 적은 색 그대로 보임 — 전엔 바래서 잔디·화단이 크림색으로 보였음 */
function prisms(par,full,extraWood,extraVc){const A={tb:Acc(),wood:extraWood||Acc(),plaza:Acc(),vc:extraVc||Acc()};const c=new T.Color(),c2=new T.Color();
 for(const p of D.prisms){let g=prismGeo(p,full);if(g.index)g=g.toNonIndexed();c.set(PCOL[p.m]||'#ccc').convertSRGBToLinear();
  if(TOPC[p.m]&&g.groups.length>=2){const gt=g.groups[0],gs=g.groups[1];c2.set(SIDEC[p.m]).convertSRGBToLinear();addR(A.vc,g,c2,false,gs);
   if(full&&(p.m==='tbslab'||p.m==='orange'))addR(A.wood,g,null,true,gt);else{c.set(TOPC[p.m]).convertSRGBToLinear();addR(A.vc,g,c,false,gt)}}
  else if(!full)addGeo(A.vc,g,c,false);else if(p.m==='tbwall')addGeo(A.tb,g,null,true);else if(p.m==='wood'||p.m==='woodceil')addGeo(A.wood,g,null,true);else if(p.m==='plaza'||p.m==='walk')addGeo(A.plaza,g,null,true);else addGeo(A.vc,g,c,false);g.dispose()}
 if(full){mesh(toGeo(A.tb),MAT.tb,par);mesh(toGeo(A.wood),MAT.wood,par);mesh(toGeo(A.plaza),MAT.plaza,par)}mesh(toGeo(A.vc),MAT.vc,par)}
// ---------- 옥상(북쪽 평지붕 위) — 옥상_검토.md 결론 ----------
// 경사진 테 = 진짜 경사 금속 지붕(그대로). 꼭대기 북쪽 평평한 곳(약 35×12.6 m, 바닥 +75.5 m)만 옥상: 가운데 헬기 인명구조공간(지름 10 m 원·H),
// 서쪽 냉각탑 칸(가림벽), 동쪽 공조기·실외기 칸, 양 끝 계단실 탑 2개(특별피난계단+비상용 EV, 코어 A·B 위), 피뢰침, 비상발전기 배기통, 낮은 테 구간 난간, 빨간 항공장애등.
// 모두 꼭짓점 색으로 중정 화단 덩어리(MAT.vc)에 합침 → 그리기 횟수 그대로. 항공장애등만 따로(밤에 빨갛게 켜짐).
// 자리는 자료 좌표(x 동, y 북, z 위) → 시뮬 (x, z, -y).
const RZ=ROOF_ZD;
function vcPush(a,g,colOf){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));const c=colOf(N.getY(i));a.c.push(c.r,c.g,c.b)}}
const LC=h=>new T.Color(h).convertSRGBToLinear();
// 상자: 가운데(x,y)·바닥 z0, 크기(가로 sx 동서, 깊이 sy 남북, 높이 h), 옆색·윗색
function rbox(a,x,y,z0,sx,sy,h,side,top){const g=new T.BoxGeometry(sx,h,sy);g.translate(x,z0+h/2,-y);const cs=LC(side),ct=LC(top||side);vcPush(a,g,ny=>ny>.5?ct:cs);g.dispose()}
function rcyl(a,x,y,z0,r,h,seg,side,top){const g=new T.CylinderGeometry(r,r,h,seg,1,false);g.translate(x,z0+h/2,-y);const cs=LC(side),ct=LC(top||side);vcPush(a,g,ny=>ny>.5?ct:cs);g.dispose()}
// 바닥에 붙은 납작한 고리·원(헬기 표시): 위만 보이는 얇은 판
function rring(a,x,y,z,r0,r1,seg,col){const g=r0>0?new T.RingGeometry(r0,r1,seg,1):new T.CircleGeometry(r1,seg);g.rotateX(-Math.PI/2);g.translate(x,z,-y);const c=LC(col);vcPush(a,g,()=>c);g.dispose()}
function rflat(a,x,y,z,sx,sy,col){const g=new T.PlaneGeometry(sx,sy);g.rotateX(-Math.PI/2);g.translate(x,z,-y);const c=LC(col);vcPush(a,g,()=>c);g.dispose()}
// 두 점 사이 가는 막대(난간): 시뮬 좌표(ax,az)-(bx,bz), 높이 y0~y1, 두께 w
function rbeam(a,ax,az,bx,bz,y0,y1,w,col){const l=Math.hypot(bx-ax,bz-az);if(l<.01)return;const g=new T.BoxGeometry(l,y1-y0,w);g.rotateY(-Math.atan2(bz-az,bx-ax));g.translate((ax+bx)/2,(y0+y1)/2,(az+bz)/2);const c=LC(col);vcPush(a,g,()=>c);g.dispose()}
const RC={deckD:'#5d6369',white:'#f4f4f0',ph:'#5f6a77',phTop:'#4a535d',scr:'#6f7a86',scrTop:'#3a4148',band:'#4b545e',fan:'#2b3035',fanR:'#9aa2aa',ahu:'#c7cbcf',ahuTop:'#aeb3b8',door:'#2a3038',rail:'#c9ced3',stack:'#8b8f93'};
const HELI={x:40,y:69.2},PH=[{x:22.2,y:68.4,door:1},{x:57.8,y:68.4,door:-1}],CT={x:29.4,y:68.6,sx:7.6,sy:8.4,h:2.6},AH={x:50.6,y:68.6,sx:7.6,sy:8.4,h:2.2};
function roofParts(a,lvl,av){const near=lvl==='near',seg=near?40:lvl==='mid'?20:12;
 // 헬기 인명구조공간(피난·방화규칙 13조 2항: 지름 10 m 이상, 표시는 헬리포트 기준 준용 — 둘레선 흰색 38 cm, 가운데 지름 8 m 원(선 60 cm) 안 H(선 38 cm))
 rring(a,HELI.x,HELI.y,RZ+.02,0,5,seg,RC.deckD);
 if(lvl!=='far'){rring(a,HELI.x,HELI.y,RZ+.04,4.62,5,seg,RC.white);rring(a,HELI.x,HELI.y,RZ+.04,3.4,4,seg,RC.white);
  rflat(a,HELI.x-1.05,HELI.y,RZ+.04,.38,3.2,RC.white);rflat(a,HELI.x+1.05,HELI.y,RZ+.04,.38,3.2,RC.white);rflat(a,HELI.x,HELI.y,RZ+.05,1.72,.38,RC.white)}
 // 계단실 탑 2개(코어 A·B 위, 바닥 위 3.4 m): 특별피난계단 + 비상용 승강기 승강로 꼭대기. 옥상 쪽으로 문
 for(const p of PH){rbox(a,p.x,p.y,RZ-4,6,8,7.4,RC.ph,RC.phTop)/* 밑은 경사 지붕 속까지 내려 비탈 쪽에 뜬 데 없게 */;if(near){rbox(a,p.x+p.door*3.02,p.y-1.6,RZ,.06,1.8,2.2,RC.door);rbox(a,p.x,p.y,RZ+3.4,6.3,8.3,.25,RC.band);/* 문·지붕 처마 */
   rcyl(a,p.x-p.door*1.8,p.y+2.6,RZ+3.65,.05,2.6,4,RC.stack);/* 피뢰침 */}
  if(av)for(const dy of [-3.6,3.6])rbox(av,p.x-p.door*2.6,p.y+dy,RZ+3.65,.35,.35,.35,'#a01818')}
 // 냉각탑 칸: 금속 루버 가림벽(테와 같은 짙은 청회색) 안 냉각탑 2대 — 위에서 둥근 팬 2개
 rbox(a,CT.x,CT.y,RZ,CT.sx,CT.sy,CT.h,RC.scr,RC.scrTop);
 if(lvl!=='far')for(const dy of [-2,2])rcyl(a,CT.x,CT.y+dy,RZ+CT.h,1.55,.3,near?16:8,RC.fanR,RC.fan);
 if(near){for(const z of [.55,1.15,1.75,2.35])rbox(a,CT.x,CT.y,RZ+z,CT.sx+.08,CT.sy+.08,.12,RC.band);/* 루버 줄 */
  for(const dy of [-2,2])rcyl(a,CT.x,CT.y+dy,RZ+CT.h+.3,.35,.25,8,RC.fanR,'#1d2125');/* 팬 축 */
  rcyl(a,CT.x+4.6,CT.y+4.9,RZ,.38,3.6,10,RC.stack,'#2a2a2a')}/* 비상발전기 배기통(지하 발전기실에서 샤프트로 올라옴) */
 // 공조기·실외기 칸: 밝은 회색 공조기 2대 + 실외기 줄(작은 팬 6개)
 rbox(a,AH.x,AH.y,RZ,AH.sx,AH.sy,AH.h,RC.ahu,RC.ahuTop);
 if(near){for(const dx of [-2,0,2])for(const dy of [-2.2,2.2])rcyl(a,AH.x+dx,AH.y+dy,RZ+AH.h,.62,.12,10,RC.fanR,RC.fan);
  rbox(a,AH.x,AH.y,RZ+AH.h-.5,AH.sx+.06,AH.sy+.06,.1,RC.band);}
 // 난간: 테(난간 벽)가 1.1 m보다 낮은 옥상 가장자리(안쪽 끝 쪽)에 1.2 m 금속 난간(윗대·중간대·기둥) — 시행령 40조 1항
 if(near&&ROOF.edges)for(const e of ROOF.edges){if(Math.min(e[4],e[5])>=1.1)continue;const ax=e[0]+e[6]*.25,az=e[1]+e[7]*.25,bx=e[2]+e[6]*.25,bz=e[3]+e[7]*.25;
  rbeam(a,ax,az,bx,bz,RZ+1.14,RZ+1.2,.06,RC.rail);rbeam(a,ax,az,bx,bz,RZ+.58,RZ+.62,.04,RC.rail);rbeam(a,ax,az,ax+.05,az,RZ,RZ+1.14,.05,RC.rail)}}
// ---------- 나무·관목·꽃(InstancedMesh) ----------
const shadeY=(g,lo,hi,dark,base)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=[];const b=new T.Color(base||'#ffffff');for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,(p.getY(i)-lo)/(hi-lo)));const k=dark+(1-dark)*t;c.push(b.r*k,b.g*k,b.b*k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
function mergeSimple(list){const a=Acc();for(const g of list){const gg=g.index?g.toNonIndexed():g;const C=gg.attributes.color;const P=gg.attributes.position,N=gg.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));if(C)a.c.push(C.getX(i),C.getY(i),C.getZ(i));else a.c.push(1,1,1)}}return toGeo(a)}
const TR=D.trees,trees0=TR.filter(t=>t[4]===0||t[4]===2),shrubs=TR.filter(t=>t[4]===1),flowers=TR.filter(t=>t[4]===3);
const leafC=(c,t,i)=>{const r=rng(i*7+3);const pal=[[.27,.45,.15],[.31,.40,.12],[.23,.42,.18]][Math.floor(r()*3)];c.setHSL(pal[0]+(r()-.5)*.04,pal[1]+r()*.1,pal[2]+r()*.05+.12)};
const treeM=(m,t,i,sy)=>{const r=rng(i*13+1);const k=t[3]*(.75+r()*.5);m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r()*6.28),new T.Vector3(k,k*(sy||1)*(.9+r()*.25),k))};
function treesNear(par){const R=rng(3);const jit=(g,amt)=>{g=g.toNonIndexed();const p=g.attributes.position,key=new Map();for(let i=0;i<p.count;i++){const kk=p.getX(i).toFixed(3)+','+p.getY(i).toFixed(3)+','+p.getZ(i).toFixed(3);if(!key.has(kk))key.set(kk,1+(R()-.5)*amt);const f=key.get(kk);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)}g.computeVertexNormals();return g};
 const parts=[];for(let i=0;i<5;i++){const g=jit(new T.IcosahedronGeometry(.8+R()*.6,0),.45);const a=R()*6.28,rr=i?.5+R()*1.4:0;g.translate(Math.cos(a)*rr,3.4+R()*2.4,Math.sin(a)*rr);parts.push(g)}
 const crown=shadeY(mergeSimple(parts),2.6,6.8,.4);const trunk=new T.CylinderGeometry(.12,.24,4.2,6,1,true);trunk.translate(0,2.1,0);
 inst(crown,MAT.leaf,trees0,(m,t,i)=>treeM(m,t,i),par,leafC);inst(trunk,MAT.bark,trees0,(m,t,i)=>treeM(m,t,i),par);
 const sp=[];for(let i=0;i<2;i++){const s=new T.IcosahedronGeometry(1.0+R()*.3,0);const a=R()*6.28;s.scale(1.15,.75,1.15);s.translate(Math.cos(a)*.6*(i?1:0),.7,Math.sin(a)*.6*(i?1:0));sp.push(s)}/* 관목 덩어리 2개(삼각형 40) — 575그루라 4개면 4만 6천 */
 const shrub=shadeY(mergeSimple(sp),0,1.5,.5);const FC=[0xe85a8a,0xf2c94c,0xb57be0,0xf08a3c,0xffffff];const sf=[...shrubs,...flowers];
 inst(shrub,MAT.leaf,sf,(m,t,i)=>{const k=t[3];if(t[4]===3)m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion(),new T.Vector3(k,k*.6,k));else treeM(m,t,i)},par,(c,t,i)=>{if(t[4]===3)c.set(FC[i%FC.length]);else{const r=rng(i*5+9);c.setHSL(.24+(r()-.5)*.03,.42+r()*.1,.3+r()*.06)}})}
function treesMid(par){const g=new T.IcosahedronGeometry(2.2,0);g.translate(0,4.6,0);const tr=new T.CylinderGeometry(.18,.24,3.6,4,1,true);tr.translate(0,1.8,0);
 const one=mergeSimple([shadeY(g,2.6,6.8,.45,'#ffffff'),shadeY(tr,0,4,1,'#4a3a2c')]);/* 줄기 색은 진하게 — 개체 색(초록)과 곱해져 짙은 갈색 */inst(one,MAT.leaf,trees0,(m,t,i)=>treeM(m,t,i),par,leafC)}
// ---------- 사람(움직이지 않는 구경꾼)·가로등·난간·기둥 ----------
// 휴게 가구(가까이 단계만, InstancedMesh 2개): 테라스 나무 깔판마다 야외 탁자+의자 2세트, 중정 가운데 길 양옆 벤치
function furniture(par){const box=(w,h,d,x,y,z,col)=>{const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,y,z);const c=new T.Color(col).convertSRGBToLinear(),a=[];for(let i=0;i<g.attributes.position.count;i++)a.push(c.r,c.g,c.b);g.setAttribute('color',new T.Float32BufferAttribute(a,3));g.deleteAttribute('uv');return g};
 const tset=mergeSimple([box(1.0,.06,1.0,0,.74,0,'#f2efe8'),box(.12,.72,.12,0,.36,0,'#55575a'),box(.42,.45,.42,-.95,.225,0,'#c98a4b'),box(.42,.45,.42,.95,.225,0,'#c98a4b'),box(.42,.45,.42,0,.225,.95,'#5d7f9c'),box(.42,.45,.42,0,.225,-.95,'#5d7f9c')]);
 const bench=mergeSimple([box(.45,.08,1.8,0,.45,0,'#b48a5e'),box(.4,.42,.1,0,.21,.75,'#6b6e72'),box(.4,.42,.1,0,.21,-.75,'#6b6e72')]);
 const sets=[];for(const p of D.prisms){if(p.m!=='wood'||p.z0<1)continue;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of p.o){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1])}if(y1>62.5)continue;/* 고리 건물 안 깔판 제외 */
  const cy=(y0+y1)/2,z=p.z1;for(const f of [.3,.7])sets.push([x0+(x1-x0)*f,cy,z,(sets.length%3)*.5])}
 inst(tset,MAT.vc,sets,(m,t)=>m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),t[3]),new T.Vector3(1,1,1)),par);
 const bs=[];for(const y of [11,19,27])for(const x of [CY.x0-.6,CY.x1+.6])bs.push([x,y,.3]);for(const x of [28,52])bs.push([x,CY.ytop-.6,.3,1]);
 inst(bench,MAT.vc,bs,(m,t)=>m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),t[3]?Math.PI/2:0),new T.Vector3(1,1,1)),par)}
function smallNear(par,det){
 /* 서 있는 구경꾼(원기둥+공머리)은 없앰(광수 12/13 05:40 '기둥 사람 전부 없앰') — 사람은 맨 마지막에 진짜 캐릭터로(RULES 4장) */
 const pole=new T.CylinderGeometry(.07,.1,6,5,1,true);pole.translate(0,3,0);const hd=new T.BoxGeometry(.9,.15,.3);hd.translate(.35,6,0);const lm=(m,l)=>m.makeTranslation(l[0],0,-l[1]);
 inst(pole,MAT.pole,D.lamps,lm,par);inst(hd,MAT.lampH,D.lamps,lm,par);
 const cg=new T.CylinderGeometry(.4,.4,LOBBY_H-.8,10,1,true);cg.translate(0,(LOBBY_H-.8)/2,0);inst(cg,MAT.col,det.cols,(m,c)=>m.makeTranslation(c[0],0,-c[1]),par);
 const G=Acc(),H=Acc();for(const r of D.rails){const p=r.p;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,N=[dy/l,0,dx/l];
  quad(G,[a[0],r.z,-a[1]],[b[0],r.z,-b[1]],[b[0],r.z+1.1,-b[1]],[a[0],r.z+1.1,-a[1]],N,N);quad(H,[a[0],r.z+1.1,-a[1]],[b[0],r.z+1.1,-b[1]],[b[0],r.z+1.18,-b[1]],[a[0],r.z+1.18,-a[1]],N,N);
  const up=[0,1,0];quad(H,[a[0],r.z+1.18,-a[1]],[b[0],r.z+1.18,-b[1]],[b[0]+N[0]*.06,r.z+1.18,-b[1]+N[2]*.06],[a[0]+N[0]*.06,r.z+1.18,-a[1]+N[2]*.06],up,up)}}
 furniture(par);
 const gm=mesh(toGeo(G),MAT.railG,par);if(gm)gm.renderOrder=2;mesh(toGeo(H),MAT.railH,par)}
// ---------- 땅(안개 없음): 부지 둘레 풀밭 + 서쪽 짧은 길 + 건물 밑 옅은 그림자 판 ----------
const uvS=(g,sx,sy)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*sx,u.getY(i)*sy);return g};
const root=new T.Group();root.name='jyp';root.position.set(OX,0,OZ);root.matrixAutoUpdate=false;root.updateMatrix();S.scene.add(root);
const common=new T.Group();common.matrixAutoUpdate=false;root.add(common);
{const gx0=-40,gx1=130,gy0=-62,gy1=130;const g=uvS(new T.PlaneGeometry(gx1-gx0,gy1-gy0),gx1-gx0,gy1-gy0);g.rotateX(-Math.PI/2);g.translate((gx0+gx1)/2,-.05,-(gy0+gy1)/2);mesh(g,MAT.grass,common);
 const r=uvS(new T.PlaneGeometry(9,gy1-gy0),1,gy1-gy0);r.rotateX(-Math.PI/2);r.translate(-29.5,.01,-(gy0+gy1)/2);mesh(r,MAT.road,common);/* 서쪽 길 x 226~235(12/13 야외 주차 바깥으로 밂 — dept_yard ROADX) */
 /* 공장 땅 동쪽 끝(x 180)~사옥 풀밭 사이: 공장과 같은 안개 풀밭(멀리 보면 공장 땅과 똑같이 흐려짐) */const c=uvS(new T.PlaneGeometry(OX+gx0-180+.5,160),OX+gx0-180+.5,160);c.rotateX(-Math.PI/2);const lm=new T.MeshLambertMaterial({map:TX.grass});lm.onBeforeCompile=sh=>{/* 서쪽 끝(x 180)은 공장 땅처럼 안개, 동쪽(사옥 풀밭 x 220)으로 갈수록 안개 0 → 이음매 없음 */
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vWX;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWX=(modelMatrix*vec4(transformed,1.0)).x;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWX;').replace('#include <fog_fragment>','#ifdef USE_FOG\nfloat fogF=smoothstep(fogNear,fogFar,vFogDepth)*(1.0-smoothstep(182.0,'+(OX+gx0-2).toFixed(1)+',vWX));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogF);\n#endif')};
 const cm=new T.Mesh(c,lm);cm.position.set((180+OX+gx0)/2,-.06,0);cm.matrixAutoUpdate=false;cm.updateMatrix();S.scene.add(cm);JYP.link=cm;
 const pad=14;let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const v of D.outer){bx0=Math.min(bx0,v[0]);by0=Math.min(by0,v[1]);bx1=Math.max(bx1,v[0]);by1=Math.max(by1,v[1])}bx0-=pad;by0-=pad;bx1+=pad;by1+=pad;
 /* 땅 그늘 새로(2026-12-13 Duet2 외피 1단계, 곡선사옥 ②⑦): 한 장(1024²) · 그리기 1 · 삼각형 2.
    G = 해 그림자: 해 방향이 고정(index.html sun (35,70,25))이라 벽마다(점마다 제 지붕 높이) 해 반대쪽으로 늘인 그림자 + 비탈 지붕 그림자 = 땅에 지는 실제 그림자(중정 바닥 포함). 가장자리 0.3 m 정도만 흐림(목표 그림 21처럼 또렷).
    중정 바닥은 실제론 거의 다 그늘이지만 승인된 밝은 중정을 지키려 40%만. R = 접지 그늘(벽 밑 1.6 m 옅어짐). 둘 다 건물 자리는 지움. 해 그림자만 낮 밝기(dl)에 따라 옅어짐 — 밤엔 0.
    흐림은 ctx.filter 대신 shadowBlur(아이폰 사파리에서도 됨). 높이 0.31 = 사람 돌판(0.29) 바로 위. */
 const SUN=[35,70,25],su=[-SUN[0]/SUN[1],SUN[2]/SUN[1]],sh=[su[0]*HT,su[1]*HT];/* 높이 1 m당 그림자 밀림(자료 좌표 x 동·y 북: 시뮬 −X = 자료 −x, 시뮬 −Z = 자료 +y). 지붕이 남 34.7 m → 북 76.7 m로 비탈이라 점마다 제 높이로 */
 bx0=Math.min(bx0,bx0+sh[0]);bx1=Math.max(bx1,bx1+sh[0]);by0=Math.min(by0,by0+sh[1]);by1=Math.max(by1,by1+sh[1]);
 const SC=1024,W=bx1-bx0,H=by1-by0,px=v=>[(v[0]-bx0)/W*SC,(1-(v[1]-by0)/H)*SC],path=(gg,pts,ox,oy)=>{pts.forEach((v,i)=>{const q=px([v[0]+ox,v[1]+oy]);i?gg.lineTo(q[0],q[1]):gg.moveTo(q[0],q[1])});gg.closePath()},
  ring=(gg,ox=0,oy=0)=>{gg.beginPath();path(gg,D.outer,ox,oy);path(gg,D.inner,ox,oy);gg.fill('evenodd')},
  layer=(blur,draw)=>{const c=document.createElement('canvas');c.width=c.height=SC;const g=c.getContext('2d');g.fillStyle='#fff';/* 흐린 모양 = 화면 밖에 그린 도형의 그림자만 */g.shadowColor='#fff';g.shadowBlur=blur;g.shadowOffsetX=SC*4;g.translate(-SC*4,0);draw(g);return g.getImageData(0,0,SC,SC).data},
  pr=v=>[v[0]+su[0]*v[2],v[1]+su[1]*v[2]],cast=layer(3,g=>{/* 벽마다 그림자 네모(밑변 → 꼭대기 그림자) + 지붕 그림자(바깥 꼭대기 그림자 − 중정 꼭대기 그림자) */for(const P of [D.outer,D.inner])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],q=[a,b,pr(b),pr(a)].map(px);g.beginPath();q.forEach((v,j)=>j?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill()}
   g.beginPath();for(const P of [D.outer,D.inner]){P.forEach((v,j)=>{const q=px(pr(v));j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath()}g.fill('evenodd')}),ao=layer(12,g=>ring(g)),foot=layer(0,g=>ring(g)),inn=layer(6,g=>{g.beginPath();path(g,D.inner,0,0);g.fill()});
 const st=cvT(SC,SC,(gg,w,h)=>{const im=gg.createImageData(w,h),d=im.data;for(let i=0;i<d.length;i+=4){const k=foot[i+3]>127?0:1;d[i]=ao[i+3]*k;d[i+1]=cast[i+3]*k*(1-inn[i+3]/255*.6);/* 중정 바닥은 승인된 밝은 아이보리 — 그늘 40%만 */d[i+2]=0;d[i+3]=255}gg.putImageData(im,0,0)},null,false);st.wrapS=st.wrapT=T.ClampToEdgeWrapping;st.generateMipmaps=true;
 const sm=new T.ShaderMaterial({uniforms:{map:{value:st},uDay:{value:1},uSh:{value:new T.Color('#1d2a44')},uAo:{value:new T.Color('#000000')}},transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform sampler2D map;uniform float uDay;uniform vec3 uSh,uAo;varying vec2 vU;void main(){vec4 t=texture2D(map,vU);float c=t.g*.55*uDay,a=t.r*.5*(1.0-t.g*uDay*.7);float A=c+a*(1.0-c);gl_FragColor=vec4(A>0.001?(uSh*c+uAo*a*(1.0-c))/A:vec3(0.0),A);}'});
 const sp=new T.PlaneGeometry(W,H);sp.rotateX(-Math.PI/2);sp.translate((bx0+bx1)/2,.31,-(by0+by1)/2);const so=mesh(sp,sm,common);so.renderOrder=1;so.name='groundShade';JYP.shade=sm}
// ---------- 외피 부품(2026-12-13 광수 '외피 매끈 베이지' 승인): 1층 명품 쇼윈도 11칸·바깥문, AN'S 로고, 남동 큰 화면 ----------
// 자리는 바깥 선(D.outer, 반시계) 둘레 길이 s로 잡음 → 곡면을 따라 0.5 m마다 꺾어 붙임(벽에 안 묻히고 안 뜸). 시뮬 좌표 자리 = docs/dept/floors.json 1F 바깥문·쇼윈도(research/facade 회의.md).
const RING=(()=>{const P=D.outer.map(v=>[v[0],v[1]]);const S=[0];for(let i=1;i<=P.length;i++){const a=P[i-1],b=P[i%P.length];S.push(S[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}return{P,S,L:S[P.length]}})();
const ringAt=s=>{const {P,S,L}=RING;s=((s%L)+L)%L;let i=1;while(S[i]<s)i++;const a=P[i-1],b=P[i%P.length],l=S[i]-S[i-1]||1,t=(s-S[i-1])/l,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,dy,-dx]};/* [x,y,바깥 법선 nx,ny] */
const ringS=(x,y)=>{const {P,S}=RING;let best=[1e9,0];for(let i=1;i<=P.length;i++){const a=P[i-1],b=P[i%P.length],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l2)),d=Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);if(d<best[0])best=[d,S[i-1]+t*Math.sqrt(l2)]}return best[1]};
/* 둘레 s0~s1, 높이 y0~y1, 바깥으로 off 띄운 곡면 띠(u 0→1 = 밖에서 볼 때 왼→오) */
function ringStrip(acc,s0,s1,y0,y1,off,u0=0,u1=1,v0=0,v1=1){const n=Math.max(1,Math.ceil((s1-s0)/.5));const R=[];for(let k=0;k<=n;k++){const q=ringAt(s0+(s1-s0)*k/n);R.push([q[0]+q[2]*off,q[1]+q[3]*off,q[2],q[3]])}
 for(let k=0;k<n;k++){const a=R[k],b=R[k+1],ua=u0+(u1-u0)*k/n,ub=u0+(u1-u0)*(k+1)/n;/* 반시계 선 + 바깥 법선: 밖에서 보면 s가 커지는 쪽 = 오른쪽 → u 그대로 */
  quad(acc,[a[0],y0,-a[1]],[b[0],y0,-b[1]],[b[0],y1,-b[1]],[a[0],y1,-a[1]],[a[2],0,-a[3]],[b[2],0,-b[3]],ua,ub,v0,v1)}}
const SIM2D=(X,Z)=>[X-OX,OZ-Z];
const SHOP_WIN=[[336,-37.8],[336,-25.16],[336,-12.9],[335.8,-2.2],[324.2,20.6],[311.01,28.26],[264.21,-2.18],[276.5,21.3],[267.8,10.2],[264,-12.9],[264,-35.1]];/* 쇼윈도 가운데(시뮬 X,Z) 11칸 — 폭 6.0·높이 4.7 m(바닥 0.5~5.2). 1층 바깥문 1안(12/13): 정문 서쪽 문 자리에 걸린 칸(285.5,27) → 서쪽 벽 (264.21,−2.18)(동 335.8,−2.2와 x 300 대칭), 넓힌 문 옆 두 칸은 문 구멍과 0.1 m 넘게 띄우려 조금 밂(312.1,27.9 → 311.01,28.26 · 336,−24.1 → 336,−25.16) */
const WIN_Y0=.5,WIN_Y1=5.2,WIN_W=6,WIN_D=1.2;let WS=null;const winS=()=>WS||(WS=SHOP_WIN.map(c=>{const m=ringS(...SIM2D(...c));return[m-WIN_W/2,m+WIN_W/2]}));/* 쇼윈도 둘레 구간(바깥 벽 구멍·진열 칸 같은 값) */
/* 1층 바깥문 = docs/dept/floors.json 1F 'outside' 문 자리·폭 그대로 [X,Z,폭,종류] — 손님문(1F-xx) = 유리 자동문, 부속실·피난 출구 = 철제 방화문(실제 건물처럼).
   비상문(부속실·피난 출구·중정 비상 출구) = 겉 벽색으로 칠한 철제 양문(1안 12/13 — 눈에 덜 띄게, 유도등은 그대로). */
/* 북쪽 뒷면 1층 손님 문 [300,-60,2.4,'g'] 없앰 — 하역장이 지하로 내려가 뒷문 필요 없음, 벽만(광수 12/13 19:44 '북쪽 셔터도 없애') */
const SHOP_DOOR=[[266.29,-51.84,2.4,'g'],[264,-19.5,3.6,'g'],[283.33,25.89,4.8,'g'],[316.67,25.89,4.8,'g'],[336,-19.5,3.6,'g'],[333.69,-51.87,2.4,'g'],
 [290.64,28.75,1.8,'x'],[264.05,-7.5,1.8,'x'],[335.95,-7.5,1.8,'x'],[264.05,-29.5,1.8,'x'],[335.95,-29.5,1.8,'x'],[270.52,14.64,1.8,'x'],[329.48,14.64,1.8,'x']];/* 1층 바깥문 1안(광수 12/13 13:11 '문을 4개 하고 문을 충분히 넓히면'): 손님 유리문 4 = 서·동 가운데 3.6 m + 정문 양옆 4.8 m(x 300 대칭), 직원·하역 3 그대로, 비상 7 = 벽색 철문(W2 부속실도 이제 따로 — 붙어 있던 1F-03 손님문 없앰) */
const DOOR_FY=.29,DOOR_GW=1.2,DOOR_GH=3.2,DOOR_XH=2.4,DOOR_D=2.0,DOOR_DH=2.5;/* 바닥 = 야외 돌판 높이(0.29) · 유리문 = 문 폭 + 양옆 고정 유리 0.6씩, 구멍 높이 3.2(문 2.5 + 위 가로대) · 바람막이 깊이 2.0(벽 안쪽) · 철문 구멍 = 폭+0.1, 높이 2.4 */
let DS=null;const doorS=()=>DS||(DS=SHOP_DOOR.filter(d=>d[3]!=='m').map(([X,Z,w,k])=>{const m=ringS(...SIM2D(X,Z)),W=k==='g'?w+DOOR_GW:w+.1;return{s0:m-W/2,s1:m+W/2,m,w,k,top:k==='g'?DOOR_GH:DOOR_XH}}));
let HS=null;const holes=()=>HS||(HS=[...winS().map(([a,b])=>[a,b,WIN_Y0,WIN_Y1]),...doorS().map(d=>[d.s0,d.s1,0,d.top])]);/* [s0,s1,y0,y1] 바깥 벽 구멍 */
const doorTex=cvT(160,128,(g,W,h)=>{g.fillStyle='#B89B6A';g.fillRect(128,0,32,h);const w=128;g.fillStyle='#2B2A28';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d6c76');gr.addColorStop(1,'#2f3a42');g.fillStyle=gr;g.fillRect(6,8,w-12,h-8);g.fillStyle='rgba(255,226,180,.28)';g.fillRect(10,14,w-20,h-20);g.fillStyle='#B89B6A';g.fillRect(w/2-1,8,2,h);g.fillRect(4,5,w-8,4);g.fillRect(w/2-9,h*.45,3,22);g.fillRect(w/2+6,h*.45,3,22)});
/* 외벽 대형 광고(광수 14:15 '포스터 사실적으로' — 그림 = 광수가 받은 사진풍 향수병 assets/img/onyvere_billboard.jpg, 1층 화장품 2 가상 브랜드 ONYVÈRE): 그림 위에 캔버스로 글씨만(위계: 시즌 → 큰 캠페인 → 한 줄 → 브랜드·제품명 → 매장 안내).
   글씨는 왼쪽 빈 자리(병과 안 겹침) 폭 안에 맞춰 줄임(잘림 0). 실제 크기 31.5×23.9 m → 1024×786(약 32 px/m). */
const PW=1024,PHh=786,posterCv=document.createElement('canvas');posterCv.width=PW;posterCv.height=PHh;const posterTex=new T.CanvasTexture(posterCv);posterTex.encoding=T.sRGBEncoding;posterTex.anisotropy=4;
const posterText=g=>{const sp=(t,x,y,ls)=>{let xx=x;for(const ch of t){g.fillText(ch,xx,y);xx+=g.measureText(ch).width+ls}return xx-x-ls},spW=(t,ls)=>{let w=0;for(const ch of t)w+=g.measureText(ch).width+ls;return w-ls};
 const fit=(t,tpl,size,maxW,ls=0)=>{let z=size;for(;z>8;z-=2){g.font=tpl.replace('#',z);if(spW(t,ls*z)<=maxW)break}return z};const X=72,MW=470;
 g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;
 let z=fit('HOLIDAY 2026','500 #px Georgia, serif',26,MW,.35);g.fillStyle='#D9C08E';sp('HOLIDAY 2026',X+4,170,z*.35);
 z=fit('WINTER','600 #px Georgia, "Times New Roman", serif',124,MW,.06);g.fillStyle='#F4F0E8';sp('WINTER',X,290,z*.06);
 z=fit('겨울밤, 황금빛 한 방울','500 #px sans-serif',34,MW);g.fillStyle='#EDE6DA';g.fillText('겨울밤, 황금빛 한 방울',X+4,348);
 g.shadowBlur=0;g.fillStyle='#C9AE7C';g.fillRect(X+4,384,110,3);
 {const cx=X+26,cy=560,R=22;g.strokeStyle='#C9A85E';g.lineWidth=3;g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;g.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a))}g.closePath();g.stroke();g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;g.lineTo(cx+R*.5*Math.cos(a),cy+R*.5*Math.sin(a))}g.closePath();g.stroke()}/* 육각 보석 표(브랜드 계획) */
 g.shadowBlur=8;z=fit('ONYVÈRE','700 #px Georgia, serif',66,MW-70,.12);g.fillStyle='#D2B26A';sp('ONYVÈRE',X+66,582,z*.12);
 z=fit('EAU DE PARFUM','500 #px sans-serif',20,MW-70,.4);g.fillStyle='#E8DFCF';sp('EAU DE PARFUM',X+70,616,z*.4);
 g.shadowBlur=0;g.fillStyle='rgba(244,240,232,.8)';z=fit("AN'S 백화점 1층 ONYVÈRE",'400 #px sans-serif',19,MW);g.fillText("AN'S 백화점 1층 ONYVÈRE",X+4,736)};
{const g=posterCv.getContext('2d');const gr=g.createLinearGradient(0,0,PW,PHh);gr.addColorStop(0,'#3a1f3e');gr.addColorStop(1,'#1d2340');g.fillStyle=gr;g.fillRect(0,0,PW,PHh);posterText(g);posterTex.needsUpdate=true;
 const im=new Image();im.onload=()=>{g.drawImage(im,0,0,PW,PHh);posterText(g);posterTex.needsUpdate=true;JYP.stat.poster='ok'};im.onerror=()=>{JYP.stat.poster='err'};im.src='assets/img/onyvere_billboard.jpg'}
/* AN'S 채널 글자(실제 간판처럼 벽에서 띄운 입체 글자): 위 반 = 글자 앞면, 아래 반 = 같은 글자 흐린 그림자(벽에 떨어진 그늘) — 앞면은 벽에서 0.33 m, 그림자는 0.27 m에 조금 아래로 */
const logoDraw=(g,w,fg,au,sub)=>{g.font='600 232px Georgia, "Times New Roman", serif';g.textBaseline='alphabetic';g.textAlign='left';const parts=['A','N','’','S'],sp=40,ws=parts.map(c=>g.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0)+sp*3;let x=(w-tot)/2;
  parts.forEach((c,i)=>{g.fillStyle=c==='’'?au:fg;g.fillText(c,x,180);x+=ws[i]+sp});g.fillStyle=au;g.fillRect(w*.3,204,w*.4,4);g.fillStyle=sub;g.textAlign='center';g.font='500 54px sans-serif';g.fillText('백화점',w/2,250)};
const logoTex=cvT(1024,512,(G0,w)=>{G0.clearRect(0,0,1024,512);const draw=(g,fg,au,sub)=>logoDraw(g,w,fg,au,sub);
 draw(G0,'#2B2A28','#B89B6A','#2B2A28');G0.save();G0.translate(0,256);G0.filter='blur(6px)';draw(G0,'rgba(60,48,30,.55)','rgba(60,48,30,.55)','rgba(60,48,30,.4)');G0.restore()});
/* 밤 로고(2026-12-13 Duet2 외피 3단계): 실제 채널 간판처럼 밤엔 글자 속이 따뜻한 흰빛 + 벽에 번지는 금빛 후광(shadowBlur — 사파리도 됨). 밤 단계에서 map만 바꿔 끼움(그리기 0) */
const logoTexN=cvT(1024,512,(G0,w)=>{G0.clearRect(0,0,1024,512);G0.shadowColor='rgba(255,196,120,.9)';G0.shadowBlur=26;logoDraw(G0,w,'#FFF3DC','#F2CC84','#FFEBCB');G0.shadowBlur=10;logoDraw(G0,w,'#FFF6E6','#F6D490','#FFF0D6');G0.save();G0.translate(0,256);G0.shadowColor='rgba(255,190,110,.55)';G0.shadowBlur=30;logoDraw(G0,w,'rgba(255,200,130,.22)','rgba(255,200,130,.22)','rgba(255,200,130,.16)');G0.restore()});logoTexN.wrapS=logoTexN.wrapT=T.ClampToEdgeWrapping;logoTexN.anisotropy=4;
logoTex.wrapS=logoTex.wrapT=T.ClampToEdgeWrapping;logoTex.anisotropy=4;
const FMAT={box:L({vertexColors:true,side:T.DoubleSide}),lamp:new T.MeshBasicMaterial({color:0xfff1d6,fog:false}),glass:new T.MeshBasicMaterial({color:0xe4eef2,transparent:true,opacity:.16,depthWrite:false,fog:false}),door:L({map:doorTex}),logo:new T.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,fog:false}),poster:L({map:posterTex,emissive:0xffffff,emissiveMap:posterTex,emissiveIntensity:.3})};
doorTex.wrapS=doorTex.wrapT=T.ClampToEdgeWrapping;
/* 쇼윈도(광수 12/13 05:40 '겉에 붙은 그림 → 안쪽 진열, 유리 너머로'): 바깥 벽(wall)엔 구멍 + 투명 유리만, 그 안 1.2 m 깊이 진짜 진열 칸(뒷벽·바닥·천장·옆벽·천장 조명 줄)에 마네킹·가방·받침대 3D.
   1층 층 보기 땐 겉이 잘려(JYP.cut) 안 보이므로 dept 1층 매장 물건과 같이 그려지지 않음. 그리기: 진열 칸+물건 1 · 조명 1 · 유리 1 · 문·테 1 */
const VC=h=>new T.Color(h).convertSRGBToLinear();
function vcPush(a,n0,colFn){for(let q=n0;q<a.p.length;q+=3){const c=colFn(a.p[q+1]);a.c.push(c.r,c.g,c.b)}}
function vcGeo(a,g,col,x,y,z,yaw){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(new T.Matrix4().makeRotationY(yaw));g.translate(x,y,z);addGeo(a,g,VC(col))}
function mannequin(a,x,y,z,yaw,dress){const C=T.CylinderGeometry,S=T.SphereGeometry,sk='#eee6da';const P=(g,c,dx,dy,dz)=>{g.translate(dx,dy,dz);vcGeo(a,g,c,x,y,z,yaw)};
 P(new C(.24,.26,.04,14),'#2B2A28',0,.02,0);P(new C(.018,.018,.5,6),'#B89B6A',0,.29,0);P(new C(.05,.045,.75,8),sk,-.07,.62,0);P(new C(.05,.045,.75,8),sk,.07,.62,0);
 P(new C(.16,.27,.62,14),dress,0,1.2,0);P(new C(.15,.16,.48,14),dress,0,1.73,0);P(new S(.16,10,6,0,Math.PI*2,0,Math.PI/2),dress,0,1.96,0);
 P(new C(.04,.035,.62,6),dress,-.2,1.62,.02);P(new C(.04,.035,.62,6),dress,.2,1.62,.02);P(new C(.045,.045,.1,6),sk,0,2.05,0);P(new S(.105,12,8),sk,0,2.2,0)}
function bag(a,x,y,z,yaw,col){const g=new T.BoxGeometry(.42,.3,.16);g.translate(0,.15,0);vcGeo(a,g,col,x,y,z,yaw);const h=new T.TorusGeometry(.12,.013,5,12,Math.PI);h.translate(0,.3,0);vcGeo(a,h,col,x,y,z,yaw);
 const c=new T.BoxGeometry(.08,.04,.17);c.translate(0,.22,0);vcGeo(a,c,'#C9AE7C',x,y,z,yaw)}
function plinth(a,x,y,z,yaw,h){const g=new T.BoxGeometry(.6,h,.6);g.translate(0,h/2,0);vcGeo(a,g,'#F4EFE6',x,y,z,yaw);const t=new T.BoxGeometry(.62,.025,.62);t.translate(0,h+.012,0);vcGeo(a,t,'#B89B6A',x,y,z,yaw)}
/* 1층 바깥 출입구(광수 2026-12-13 10:00 '벽 밖에 붙인 상자 없애고 원래 벽 줄 안에 유리 자동문'): 바깥 벽에 구멍(holes) → 벽 줄 안쪽으로 바람막이(깊이 2.0 m).
   바깥 문(벽 줄 0.2 m 안)·안쪽 문(2.0 m 안) = 가운데 미닫이 2짝 + 양옆 고정 유리, 위 가로대·센서, 충돌 방지 띠 1.4 m · 바닥 매트 · 천장 등 · 옆벽 · 맨 안쪽 = 매장 빛(doorTex).
   모든 점은 벽 곡선(ringAt) 위에서 잡음 → 곡면 따라, 밖으로 0 m. 피난 출구·부속실 = 벽 안 철제 양문 + 유도등(실제 크기 0.36×0.13). 그리기 0 추가(진열 칸·유리·문 메시에 합침) */
const dP=(s,d,y)=>{const q=ringAt(s);return[q[0]-q[2]*d,y,-(q[1]-q[3]*d)]};
function f4(acc,A,B,C,Dd,col){const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=Dd[0]-A[0],vy=Dd[1]-A[1],vz=Dd[2]-A[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 for(const v of [A,B,C,A,C,Dd]){acc.p.push(v[0],v[1],v[2]);acc.n.push(nx,ny,nz);if(col==='u')acc.u.push(0,0);else if(col)acc.c.push(col.r,col.g,col.b)}}
function sbox(acc,sA,sB,dA,dB,y0,y1,hex){const c=VC(hex),P=(s,d,y)=>dP(s,d,y);const a0=P(sA,dA,y0),b0=P(sB,dA,y0),b1=P(sB,dB,y0),a1=P(sA,dB,y0),A0=P(sA,dA,y1),B0=P(sB,dA,y1),B1=P(sB,dB,y1),A1=P(sA,dB,y1);
 f4(acc,A0,B0,B1,A1,c);f4(acc,a0,a1,b1,b0,c);f4(acc,a0,b0,B0,A0,c);f4(acc,b1,a1,A1,B1,c);f4(acc,a1,a0,A0,A1,c);f4(acc,b0,b1,B1,B0,c)}
function glassPane(Gl,sA,sB,d,y0,y1){const A=dP(sA,d,y0),B=dP(sB,d,y0),C=dP(sB,d,y1),Dd=dP(sA,d,y1);f4(Gl,A,B,C,Dd,'u');f4(Gl,A,Dd,C,B,'u')}/* 두 쪽 감김(앞·뒤에서 다 보임) */
function doorSetIn(B,Gl,d0,m,w,s0,s1,FY,top){const FR='#3b3833',DH=FY+DOOR_DH,o=w/2;
 sbox(B,s0,s1,d0-.06,d0+.06,DH,top,FR);sbox(B,m-.22,m+.22,d0-.1,d0-.06,DH-.1,DH,'#2b2a28');sbox(B,m-.08,m+.08,d0-.105,d0-.1,DH-.07,DH-.03,'#c94a3a');/* 위 가로대(레일·센서 함) + 센서 */
 sbox(B,s0,s0+.06,d0-.05,d0+.05,FY,DH,FR);sbox(B,s1-.06,s1,d0-.05,d0+.05,FY,DH,FR);/* 문틀 양옆 */
 for(const [a0,a1,f] of [[s0+.06,m-o,0],[m-o,m,1],[m,m+o,1],[m+o,s1-.06,0]]){if(a1-a0<.05)continue;const bb=d0+(f?.07:0);glassPane(Gl,a0+.03,a1-.03,bb,FY+.06,DH-.02);
  sbox(B,a0,a0+.04,bb-.025,bb+.025,FY+.03,DH,FR);sbox(B,a1-.04,a1,bb-.025,bb+.025,FY+.03,DH,FR);sbox(B,a0,a1,bb-.025,bb+.025,FY+.03,FY+.12,FR);sbox(B,a0,a1,bb-.025,bb+.025,DH-.05,DH,FR);
  sbox(B,a0+.08,a1-.08,bb-.018,bb-.012,FY+1.36,FY+1.42,'#e8e2d6')}}/* 고정 유리(양옆)·미닫이 짝(가운데 2, 0.07 안쪽 레일) + 충돌 방지 띠 */
function doorGlass(B,Lp,Gl,Dr,D){const {s0,s1,m,w,top}=D,FY=DOOR_FY,DD=DOOR_D,n=Math.max(2,Math.ceil((s1-s0)/.4));
 for(let k=0;k<n;k++){const a=s0+(s1-s0)*k/n,b=s0+(s1-s0)*(k+1)/n;
  sbox(B,a,b,0,DD+.3,FY-.3,FY,'#E6DFD3');/* 바람막이 바닥(야외 돌판과 같은 높이 0.29 — 턱 없음) */
  f4(B,dP(a,DD+.3,top),dP(b,DD+.3,top),dP(b,0,top),dP(a,0,top),VC('#F7F2EA'));/* 천장 */
  f4(Lp,dP(a,.7,top-.01),dP(b,.7,top-.01),dP(b,1.5,top-.01),dP(a,1.5,top-.01),null)}/* 천장 등 줄 */
 sbox(B,s0+.3,s1-.3,.35,DD-.25,FY,FY+.012,'#4a4540');/* 바닥 매트 */
 for(const e of [s0,s1]){const sg=e===s0?1:-1;sbox(B,e,e+sg*.02,0,DD+.3,FY,top,'#E9E1D2')}/* 옆벽(벽 두께 안 바람막이 벽) */
 sbox(B,s0,s0+.1,0,.08,FY,top,'#3b3833');sbox(B,s1-.1,s1,0,.08,FY,top,'#3b3833');sbox(B,s0,s1,0,.08,top-.12,top,'#3b3833');sbox(B,s0,s1,0,.01,top-.16,top-.12,'#B89B6A');/* 벽 줄 안 문틀(밖으로 0) + 금색 가는 선 */
 doorSetIn(B,Gl,.2,m,w,s0+.02,s1-.02,FY,top);doorSetIn(B,Gl,DD,m,w,s0+.02,s1-.02,FY,top);
 ringStrip(Dr,s0,s1,FY,top,-(DD+.3),0,.8)}/* 맨 안쪽 = 유리 너머 매장 빛 */
function doorSteel(B,D,Gl){const {s0,s1,m,top,k}=D,FY=DOOR_FY,ST=k==='s',FR=ST?'#3B3833':'#C4B79F',LF=ST?'#8F8A82':'#D2C5AE',dd=.14;/* 비상문 = 바깥 벽 베이지(#D8CBB4)에 맞춘 칠(1안 12/13 '벽색 철문') · 직원·하역문('s') = 차콜 문틀 + 회색 철문 + 작은 창(광수 14:01 '상자처럼 덧붙은 문 구리다') — 둘 다 벽 줄 안 */
 for(const e of [s0,s1]){const sg=e===s0?1:-1;sbox(B,e,e+sg*.02,0,dd+.06,FY,top,'#E9E1D2')}sbox(B,s0,s1,0,dd+.06,top-.02,top,'#E9E1D2');/* 구멍 옆·위 벽 두께 */
 sbox(B,s0,s0+.06,dd-.03,dd+.03,FY,top,FR);sbox(B,s1-.06,s1,dd-.03,dd+.03,FY,top,FR);sbox(B,s0,s1,dd-.03,dd+.03,top-.06,top,FR);/* 문틀 */
 for(const [a0,a1] of [[s0+.06,m-.005],[m+.005,s1-.06]]){sbox(B,a0,a1,dd-.02,dd+.02,FY+.01,top-.06,LF);sbox(B,a0+.12,a1-.12,dd-.05,dd-.02,FY+.98,FY+1.04,'#c7cbd0');
  if(ST){const c=(a0+a1)/2,hw=Math.min(.18,(a1-a0)/2-.15),y0=FY+1.35,y1=FY+1.95;sbox(B,c-hw-.04,c+hw+.04,dd-.035,dd-.02,y0-.04,y1+.04,FR);if(Gl)glassPane(Gl,c-hw,c+hw,dd-.04,y0,y1);else sbox(B,c-hw,c+hw,dd-.04,dd-.03,y0,y1,'#5d6c76');sbox(B,a0+.04,a1-.04,dd-.035,dd-.02,FY+.01,FY+.2,'#6b6760')}}/* 직원문: 작은 세로 창(0.36×0.6, 테) + 아래 차는 판 *//* 철문 양문 + 누름 손잡이(패닉 바) */
 if(ST){sbox(B,s1+.12,s1+.22,-.03,0,FY+1.15,FY+1.3,'#2B2A28');sbox(B,s1+.14,s1+.2,-.032,-.03,FY+1.24,FY+1.27,'#7FC79A')}/* 직원문: 카드 단말기(문 옆 벽) */
 else{sbox(B,m-.18,m+.18,-.04,0,top+.12,top+.25,'#2f9e5a');sbox(B,m-.12,m+.12,-.042,-.04,top+.15,top+.22,'#f4f4f0')}}/* 비상문: 피난구 유도등(벽에 붙음 0.36×0.13) */
/* 문 겹침 검사(광수 규칙 — 문·쇼윈도 구멍끼리 겹침 0, 사이 0.1 m 이상): JYP.doorCheck() → 겹친 쌍 목록(비면 통과) */
JYP.doorCheck=()=>{const H=holes().map((h,i)=>({i,s0:h[0],s1:h[1],k:i<winS().length?'창':'문'})),bad=[];for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++){const a=H[i],b=H[j];if(a.s0<b.s1+.1&&b.s0<a.s1+.1)bad.push(a.k+i+'×'+b.k+j+' '+a.s0.toFixed(1)+'~'+a.s1.toFixed(1)+' / '+b.s0.toFixed(1)+'~'+b.s1.toFixed(1))}return bad};
function facadeShop(par){const B=Acc(),Lp=Acc(),Gl=Acc(),Dr=Acc();const y0=WIN_Y0,y1=WIN_Y1,Dp=WIN_D;
 const wallC=[VC('#d8c7aa'),VC('#f3e9d6')],sideC=y=>{const t=(y-y0)/(y1-y0);return wallC[0].clone().lerp(wallC[1],t)};
 const ACC=['#B9A283','#7E5F4E','#6F7D74'],DRESS=[['#2B2A28','#C9AE7C','#8a5a6a'],['#3b4a5a','#efe7da','#7a3b2e'],['#5d4a3c','#2B2A28','#a88b5e']],BAGS=['#7a3b2e','#2B2A28','#a88b5e','#8a5a6a','#3b4a5a'];
 const at=(s,d)=>{const q=ringAt(s);return[q[0]-q[2]*d,q[1]-q[3]*d,Math.atan2(q[2],-q[3])]};/* 자료 좌표 자리 + 바깥 보는 회전 */
 winS().forEach(([s0,s1],i)=>{const n=Math.ceil((s1-s0)/.5);const R=[];for(let k=0;k<=n;k++)R.push(ringAt(s0+(s1-s0)*k/n));
  for(let k=0;k<n;k++){const a=R[k],b=R[k+1];const ai=[a[0]-a[2]*Dp,a[1]-a[3]*Dp],bi=[b[0]-b[2]*Dp,b[1]-b[3]*Dp],NA=[-a[2],0,a[3]],NB=[-b[2],0,b[3]],up=[0,1,0],dn=[0,-1,0];
   let m=B.p.length;quad(B,[ai[0],y0,-ai[1]],[bi[0],y0,-bi[1]],[bi[0],y1,-bi[1]],[ai[0],y1,-ai[1]],NA,NB);vcPush(B,m,sideC);/* 뒷벽 */
   m=B.p.length;quad(B,[a[0],y0,-a[1]],[b[0],y0,-b[1]],[bi[0],y0,-bi[1]],[ai[0],y0,-ai[1]],up,up);vcPush(B,m,()=>VC('#EFE9DE'));/* 바닥 */
   m=B.p.length;quad(B,[a[0],y1,-a[1]],[b[0],y1,-b[1]],[bi[0],y1,-bi[1]],[ai[0],y1,-ai[1]],dn,dn);vcPush(B,m,()=>VC('#F7F2EA'));/* 천장 */
   const f1=[a[0]-a[2]*.2,a[1]-a[3]*.2],g1=[b[0]-b[2]*.2,b[1]-b[3]*.2],f2=[a[0]-a[2]*.38,a[1]-a[3]*.38],g2=[b[0]-b[2]*.38,b[1]-b[3]*.38];quad(Lp,[f1[0],y1-.01,-f1[1]],[g1[0],y1-.01,-g1[1]],[g2[0],y1-.01,-g2[1]],[f2[0],y1-.01,-f2[1]],dn,dn)}/* 천장 조명 줄 */
  for(const e of [R[0],R[n]]){const ei=[e[0]-e[2]*Dp,e[1]-e[3]*Dp],tn=[e[3],0,e[2]];const m=B.p.length;quad(B,[e[0],y0,-e[1]],[ei[0],y0,-ei[1]],[ei[0],y1,-ei[1]],[e[0],y1,-e[1]],tn,tn);vcPush(B,m,sideC)}/* 옆벽 */
  {const sm=(s0+s1)/2,d=Dp-.03,c=VC(ACC[i%3]);for(let k=0;k<8;k++){const A=ringAt(sm-1.6+.4*k),Bq=ringAt(sm-1.2+.4*k),pa=[A[0]-A[2]*d,A[1]-A[3]*d],pb=[Bq[0]-Bq[2]*d,Bq[1]-Bq[3]*d],m=B.p.length;quad(B,[pa[0],1.5,-pa[1]],[pb[0],1.5,-pb[1]],[pb[0],4.3,-pb[1]],[pa[0],4.3,-pa[1]],[-A[2],0,A[3]],[-Bq[2],0,Bq[3]]);vcPush(B,m,()=>c)}}/* 뒷벽 색 판 */
  const q=i%3,sm=(s0+s1)/2,DR=DRESS[(i>>1)%3];
  if(q===0){[-1.8,0,1.8].forEach((o,j)=>{const [x,y,yw]=at(sm+o,.62);mannequin(B,x,y0,-y,yw,DR[j])})}
  else if(q===1){[[-1.7,.95],[-.55,1.25],[.6,.75],[1.75,1.05]].forEach(([o,h],j)=>{const [x,y,yw]=at(sm+o,.6);plinth(B,x,y0,-y,yw,h);bag(B,x,y0+h+.025,-y,yw+(j-1.5)*.25,BAGS[(i+j)%BAGS.length])})}
  else{{const [x,y,yw]=at(sm,.68);mannequin(B,x,y0,-y,yw,DR[0])}[[-1.6,.85],[1.6,1.1]].forEach(([o,h],j)=>{const [x,y,yw]=at(sm+o,.55);plinth(B,x,y0,-y,yw,h);bag(B,x,y0+h+.025,-y,yw+(j?-.3:.3),BAGS[(i+j+2)%BAGS.length])})}
  ringStrip(Gl,s0,s1,y0,y1,.03);ringStrip(Dr,s0-.08,s1+.08,y1,y1+.12,.18,.85,1);ringStrip(Dr,s0-.08,s1+.08,y0-.1,y0,.18,.85,1)});
 doorS().forEach(D=>D.k==='g'?doorGlass(B,Lp,Gl,Dr,D):doorSteel(B,D,Gl));
 /* 입구 둘레 새로(2026-12-13 Duet2 외피 2단계 '1층 입구 둘레 단순'): 명품관 입구처럼 — 손님 유리문 = 밝은 돌 문틀(양옆·위 0.45 m, 벽에서 0.3 m 내밂) + 짙은 청동 차양(깊이 1.6 m, 두께 0.2) + 금색 앞선 + 차양 밑 등 2줄.
    쇼윈도 = 같은 돌로 테(양옆·위·아래 0.25 m, 0.1 m 내밂). 곡면 따라 1 m씩 끊어 붙임(벽에 안 묻힘) · 진열 칸 메시에 합쳐 그리기 0 */
 const SR=(sA,sB,dA,dB,y0,y1,hx)=>{const n=Math.max(1,Math.ceil((sB-sA)/1));for(let k=0;k<n;k++)sbox(B,sA+(sB-sA)*k/n,sA+(sB-sA)*(k+1)/n,dA,dB,y0,y1,hx)},STN='#EEE6D8',BRZ='#3b352e',AU='#B89B6A';
 doorS().forEach(D=>{if(D.k!=='g')return;const {s0,s1,top}=D,FY=DOOR_FY,jw=.45,cd=1.6,cy=top+.45;
  SR(s0-jw,s0,-.3,.02,FY,cy,STN);SR(s1,s1+jw,-.3,.02,FY,cy,STN);SR(s0-jw,s1+jw,-.3,.02,top,cy,STN);/* 돌 문틀 */
  SR(s0-jw-.5,s1+jw+.5,-cd,-.3,cy,cy+.2,BRZ);SR(s0-jw-.5,s1+jw+.5,-cd-.012,-cd,cy+.04,cy+.16,AU);/* 청동 차양 + 금색 앞선 */
  for(const dd of [-.75,-1.25]){const n=Math.max(1,Math.ceil((s1-s0)/1));for(let k=0;k<n;k++){const a=s0+(s1-s0)*k/n,b=s0+(s1-s0)*(k+1)/n;f4(Lp,dP(a,dd-.06,cy-.005),dP(b,dd-.06,cy-.005),dP(b,dd+.06,cy-.005),dP(a,dd+.06,cy-.005),null)}}});/* 차양 밑 등 */
 winS().forEach(([s0,s1])=>{const fw=.25,y0=WIN_Y0,y1=WIN_Y1;SR(s0-fw,s0-.08,-.1,.02,y0-.35,y1+.4,STN);SR(s1+.08,s1+fw,-.1,.02,y0-.35,y1+.4,STN);SR(s0-fw,s1+fw,-.1,.02,y1+.12,y1+.4,STN);SR(s0-fw,s1+fw,-.1,.02,y0-.35,y0-.1,STN)});
 mesh(toGeo(B),FMAT.box,par);mesh(toGeo(Lp),FMAT.lamp,par);const g=mesh(toGeo(Gl),FMAT.glass,par);if(g)g.renderOrder=2;mesh(toGeo(Dr),FMAT.door,par)}
function facadeSigns(par){/* 모든 단계(멀리서도 보임): 남동 곡면 2~6층 대형 광고(틀·투광등) + AN'S 채널 글자 3곳(서·동 13~14층 폭 20 m, 남 정문 옆 2층 폭 10 m) */
 const cx=40,cy=33;const angOf=s=>{const q=ringAt(s);return Math.atan2(cy-q[1],q[0]-cx)*180/Math.PI};
 let a0=null,a1=null;for(let s=0;s<RING.L;s+=.5){const a=angOf(s);if(a>18&&a<62){if(a0===null)a0=s;a1=s}}
 const Pg=Acc(),Lg=Acc(),Fb=Acc();
 if(a0!==null){const Y0=6.3,Y1=30.2,FW=.45,FD=.5;ringStrip(Pg,a0,a1,Y0,Y1,.32,0,1,0,1);JYP.stat.media={w:+(a1-a0).toFixed(1),h:23.9};
  /* 광고 틀(짙은 샴페인 금속 0.45 m 테, 벽에서 0.5 m — 그림은 테 안 0.18 m 들어감) + 틀 옆면 */const FR='#4a4640',FRi='#6d675e',n=Math.ceil((a1-a0)/1);
  for(let k=0;k<n;k++){const sa=a0+(a1-a0)*k/n,sb=a0+(a1-a0)*(k+1)/n;sbox(Fb,sa,sb,-FD,-.02,Y1,Y1+FW,FR);sbox(Fb,sa,sb,-FD,-.02,Y0-FW,Y0,FR);sbox(Fb,sa,sb,-FD,-.3,Y1-.08,Y1,FRi);sbox(Fb,sa,sb,-FD,-.3,Y0,Y0+.08,FRi)}
  sbox(Fb,a0-FW,a0,-FD,-.02,Y0-FW,Y1+FW,FR);sbox(Fb,a1,a1+FW,-FD,-.02,Y0-FW,Y1+FW,FR);
  /* 투광등(실제 대형 광고처럼 위에서 내려 비춤): 3 m마다 팔 1.6 m + 등기구 */for(let s=a0+1.5;s<a1-1;s+=3){sbox(Fb,s-.05,s+.05,-1.75,-FD,Y1+FW+.18,Y1+FW+.28,'#3a3733');sbox(Fb,s-.22,s+.22,-2.05,-1.6,Y1+FW+.02,Y1+FW+.3,'#2e2c29');sbox(Fb,s-.18,s+.18,-2.0,-1.65,Y1+FW,Y1+FW+.02,'#fff3d8')}}
 const put=(X,Z,y,w)=>{const [x,yy]=SIM2D(X,Z),s=ringS(x,yy),hh=w*.125;ringStrip(Lg,s-w/2+.08,s+w/2+.08,y-hh-.12,y+hh-.12,.03,0,1,0,.5);ringStrip(Lg,s-w/2,s+w/2,y-hh,y+hh,.06,0,1,.5,1)};/* 벽에서 6 cm(옛 33 cm는 층 보기에서 굽은 벽 밖 허공에 떠 보임) *//* 그림자 먼저(아래 반), 앞면(위 반) */
 put(264,-42,57,20);put(336,-42,57,20);{const s=ringS(...SIM2D(300,30));const q=ringAt(s-14);put(q[0]+OX,OZ-q[1],9.2,10)}
 const pm=mesh(toGeo(Pg),FMAT.poster,par);if(pm)pm.name='poster';mesh(toGeo(Fb),FMAT.box,par);const lm=mesh(toGeo(Lg),FMAT.logo,par);if(lm)lm.renderOrder=2}
facadeSigns(common);
// ---------- 단계 만들기 ----------
const LOD={far:new T.Group(),mid:new T.Group(),near:null};
for(const k of ['far','mid']){const g=LOD[k];g.matrixAutoUpdate=false;g.visible=false;root.add(g)}
const roofLod=(g,lvl,full,det)=>{const vc=Acc(),av=lvl==='far'?null:Acc();roofParts(vc,lvl,av);prisms(g,full,det&&det.wood,vc);if(av){const m=mesh(toGeo(av),MAT.avl,g);if(m)m.name='avl'}};
shell(LOD.far,4,2,null);roofLod(LOD.far,'far',false);
shell(LOD.mid,2,3,null);roofLod(LOD.mid,'mid',false);treesMid(LOD.mid);
ST.buildMs=+(performance.now()-t0).toFixed(1);
function buildNear(){if(LOD.near)return;const t1=performance.now();const g=new T.Group();g.matrixAutoUpdate=false;g.visible=false;
 const det={lobby:Acc(),wood:Acc(),cols:[]};shell(g,1,4,det);mesh(toGeo(det.lobby),MAT.lobby,g);roofLod(g,'near',true,det);facadeShop(g);treesNear(g);smallNear(g,det);root.add(g);LOD.near=g;ST.nearMs=+(performance.now()-t1).toFixed(1)}
const tri=g=>{let n=0;g.traverse(o=>{if(!o.geometry)return;const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;n+=o.isInstancedMesh?c*o.count:c});return Math.round(n)};
const calls=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n++});return n};
// 처음 열고 8초 뒤 한가할 때 가까이 단계 미리 만듦(그 전에 가까이 가면 그때 만듦)
setTimeout(()=>{const f=()=>{try{buildNear();ST.tris={far:tri(LOD.far),mid:tri(LOD.mid),near:tri(LOD.near),common:tri(common)};ST.calls={far:calls(LOD.far),mid:calls(LOD.mid),near:calls(LOD.near),common:calls(common)}}catch(e){console.warn('jyp near',e)}};window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):f()},8000);
// 카메라: 사옥 끝(약 x 340)까지 깊이가 닿게 far만 늘림(직교 카메라라 깊이 정밀도는 거리와 같이 고름 — near -300 그대로)
const cam=S.cam;if(cam.far<700){cam.far=700;cam.updateProjectionMatrix()}
// ---------- 매 프레임: 보이는지·단계·밤 불빛 ----------
/* ③ 외벽 유리 진짜 반사(광수 14:15): 사옥 가운데에서 주변(공장·하늘·땅)을 정육면체 6장(128)으로 한 번 찍어 → PMREM(흐림 단계 미리 계산) → 커튼월 envMap.
   다시 찍는 때 = 시간대(출근·작업·퇴근·밤 등 S.PH())가 바뀌고 사옥이 화면에 있을 때 한 번만 — 매 프레임 비용 0. 찍는 동안 사옥 겉은 숨김(자기 자신이 비치지 않게) */
const ENV={rt:new T.WebGLCubeRenderTarget(128),key:null,pm:null,cur:null,n:0};ENV.rt.texture.encoding=T.sRGBEncoding;ENV.cc=new T.CubeCamera(1,900,ENV.rt);ENV.cc.position.set(OX+40,22,OZ-33);
function envUpdate(key){const R=S.R;if(!R)return;const t0=performance.now();try{const rv=root.visible;root.visible=false;ENV.cc.updateMatrixWorld();ENV.cc.update(R,S.scene);root.visible=rv;
 ENV.pm=ENV.pm||new T.PMREMGenerator(R);const out=ENV.pm.fromCubemap(ENV.rt.texture);if(ENV.cur)ENV.cur.dispose();ENV.cur=out;MAT.cw.envMap=out.texture;MAT.cw.needsUpdate=true;ENV.key=key;ENV.n++;ST.env={n:ENV.n,key,ms:+(performance.now()-t0).toFixed(1)}}catch(e){ENV.key=key;console.warn('jyp env',e)}}
JYP.envUpdate=()=>envUpdate('수동');
const ctr=new T.Vector3(OX+40,30,OZ-33),box=new T.Box3(new T.Vector3(OX-45,-1,OZ-135),new T.Vector3(OX+135,80,OZ+65));
const fr=new T.Frustum(),pm=new T.Matrix4(),fw=new T.Vector3();let cur='',lastN=-1;
function lodStep(){const ctl=S.ctl;cam.updateMatrixWorld();pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);cam.getWorldDirection(fw);
 const behind=ctr.clone().sub(cam.position).dot(fw)<0;/* 직교 카메라는 near가 음수라 카메라 뒤 것도 그려짐 — 사옥이 카메라 뒤면 숨김(앞의 공장 위에 겹쳐 보이지 않게) */
 const on=!JYP.off&&!JYP.hide&&!behind&&fr.intersectsBox(box);/* JYP.off = 시험용 끄기, JYP.hide = 백화점 지하층 볼 때(dept.js) 겉 숨김 */if(JYP.link&&!JYP.hide)JYP.link.visible=!JYP.off;let want='off';
 if(on){const d=Math.hypot(ctl.target.x-ctr.x,ctl.target.z-ctr.z);const h=cur==='near'?10:cur==='far'?-10:0;want=d<120+h?'near':d<230+(cur==='far'?-10:cur==='mid'?10:0)?'mid':'far'}
 if(on&&JYP.force)want=JYP.force;/* 시험용: 거리 단계 고정 */
 if(want==='near'&&!LOD.near)buildNear();
 if(want!=='off'&&JYP.cutY==null){const k=S.PH(),nw=performance.now();if(k!==ENV.key&&!(nw-(ENV.t||-1e9)<15000)){ENV.t=nw;envUpdate(k)}}/* 빠르게 돌릴 때도 15초에 한 번까지만 */
 if(want!==cur){cur=want;root.visible=want!=='off';LOD.far.visible=want==='far';LOD.mid.visible=want==='mid';if(LOD.near)LOD.near.visible=want==='near';ST.lod=want}
 // 밤 불빛(nightlights.js와 같은 기준): 밤 1, 퇴근 뒤 서서히, 낮 0
 const ph=S.PH(),G=S.G;if(JYP.shade)JYP.shade.uniforms.uDay.value=ph==='밤'?0:ph==='퇴근'?.55:1;/* 해 그림자 = index.html 해 밝기(dl)와 같은 기준 */const n=ph==='밤'?1:ph==='퇴근'?Math.min(.45,Math.max(0,(G.t-16*60-20)/30)*.45):0;
 if(Math.abs(n-lastN)>.01){lastN=n;MAT.out.emissiveIntensity=.6*n;MAT.cw.emissiveIntensity=.85*n;MAT.cw.envMapIntensity=1.35-.95*n;FMAT.poster.emissiveIntensity=.3+.55*n;{const lm=n>.2?logoTexN:logoTex;if(FMAT.logo.map!==lm){FMAT.logo.map=lm;FMAT.logo.needsUpdate=true}}MAT.inn.emissiveIntensity=MAT.lin.emissiveIntensity=.5*n;MAT.tb.emissiveIntensity=.8*n;MAT.lobby.emissiveIntensity=.15+.7*n;MAT.wood.emissiveIntensity=.35*n;MAT.lampH.emissiveIntensity=1.4*n;MAT.avl.emissiveIntensity=1.6*n;ST.night=n}}
(function loop(){requestAnimationFrame(loop);try{lodStep()}catch(e){}})();
// 지상층 층 보기(광수 2026-12-13 05:34 '1층이 안 보여'): 고른 층 바닥(y)부터 위 겉은 잘라 숨김 — 사옥 땅 범위 상자 안만(나무·땅은 그대로). 메시·그리기 수는 그대로, 끄면(null) 재질도 원래대로(공장 기본 화면 변화 0)
const CUTP=[new T.Plane(new T.Vector3(0,-1,0),0),new T.Plane(new T.Vector3(-1,0,0),262),new T.Plane(new T.Vector3(1,0,0),-338),new T.Plane(new T.Vector3(0,0,-1),-62),new T.Plane(new T.Vector3(0,0,1),-32)];
function cutMats(){const M=new Set();root.traverse(o=>{if(!o.material)return;for(const m of [].concat(o.material))M.add(m)});const on=JYP.cutY!=null;for(const m of M){const has=!!(m.clippingPlanes&&m.clippingPlanes.length);if(on&&!has){m.clippingPlanes=CUTP;m.clipIntersection=true;m.needsUpdate=true}else if(!on&&has){m.clippingPlanes=null;m.clipIntersection=false;m.needsUpdate=true}}}
JYP.cutY=null;JYP.cut=y=>{y=y==null?null:+y;if(y===JYP.cutY)return;const R=S.R;if(y!=null){if(JYP._lc==null)JYP._lc=!!R.localClippingEnabled;R.localClippingEnabled=true;CUTP[0].constant=y}JYP.cutY=y;cutMats();if(y==null&&JYP._lc!=null){R.localClippingEnabled=JYP._lc;JYP._lc=null}};
{const bn=buildNear;buildNear=function(){const had=!!LOD.near;bn();if(!had&&JYP.cutY!=null)cutMats()}}
JYP.ROOF=ROOF;JYP.LOD=LOD;JYP.root=root;JYP.buildNear=buildNear;JYP.count=()=>({tris:{far:tri(LOD.far),mid:tri(LOD.mid),near:LOD.near&&tri(LOD.near),common:tri(common)},calls:{far:calls(LOD.far),mid:calls(LOD.mid),near:LOD.near&&calls(LOD.near),common:calls(common)}});
}
})();
