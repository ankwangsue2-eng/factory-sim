// 백화점 층 만들기(dept_build.js) — 2026-12-11. 이웃 사옥(jyp.js) 안을 층별로 보는 백화점(dept.js가 부름).
// 순수 함수: DEPT_BUILD.build(THREE, 층자료) → {group, nav, labels, stat}. 브라우저·node(tools/dept_check.js) 둘 다 씀.
// 원칙(광수 2026-12-11): 3D와 길찾기 지도를 **같은 자료·같은 함수**에서 한 번에 만듦.
//  - 3D 부품을 넣는 함수(box·cyl·wall …)는 넣는 순간 길찾기 격자에 '막힘'을 자동으로 찍음(blk 끄는 건 바닥 칠·문 판처럼 밟는 것만).
//  - 격자 0.25 m, 칸 종류(NAV.C): 0 바닥 밖 · 1 막힘 · 2 사람 길 · 3 차로(차만) · 4 주차 칸 · 5 직원 전용(카드 문) · 6 연결점(문·계단·EV·에스컬레이터·다리) · 7 보행 띠 · 8 건널목
//  - 주차층: 차로(복도) 가장자리 1.8 m = 초록 보행 띠(모든 주차 칸 앞에 닿음), 가운데 = 차만. 사람은 건널목으로만 차로를 건넘(건널목은 문 앞 + 끊긴 보행 띠를 잇게 자동 배치).
//    띠·건널목은 바닥에 칠한 것(물리 막힘 아님) — nav.drive(1 차로 전체 6 m·램프, 2 주차 칸)로 차는 돌 때 띠 위도 지남(사람 우선).
//  - 검사 DEPT_BUILD.check(nav): 문마다 사람 길로 이어짐(손님 1.8 m·직원 1.2 m 폭), 서는 곳이 막힘 위 아님, 주차 칸마다 보행 띠에 닿음, 걷는 곳이 한 덩어리.
// 화면 자르기: 고른 층 벽은 1.2 m에서 자름(복지관 층 보기와 같음, 잘린 윗면은 짙은 색). 설비·계단은 제 높이.
(function(G){'use strict';
const WALLH=1.2,TW=.2,TWO=.35;
const C={NONE:0,BLK:1,WALK:2,LANE:3,STALL:4,STAFF:5,LINK:6,BAND:7,XWALK:8};
const STAFF_CAT=new Set(['mech','store','staff','dock']);
// 색표 = 디자인 기준서 2판(docs/dept/디자인_기준서.md 2장, 광수 승인 2026-12-11) — 공통 재질 M1~M8·L1·G1만으로 칠함. 기계 검사 docs/dept/기준.json + tools/floor_gate.py
const PAL={ivory:'#F4F1EA',m1:'#EDE8DF',greige:'#CFC8BC',marble:'#E8E3DA',dstone:'#46423E',walnut:'#5B4636',champ:'#A88B5E',steel:'#A6A6A2',charcoal:'#2B2D30',warm:'#FFE6C7',glass:'#BCC6C4',
 top:'#6A645C'/* 잘린 벽·기둥 윗면(검정 금지) */,lamp:'#F4E6CF'/* 층 표시·버튼·키오스크 빛(원색 불 금지) */,ceil:'#E4E1DB',ceil2:'#D6D3CC',green:'#1E9E55',red:'#B23A2E',yellow:'#D9B23A',guard:'#5E5953'};
const FLOORC={B5:'#6B5470'/* 플럼(자두) */,B4:'#A3624A'/* 테라코타 */,B3:'#6E8A6A'/* 세이지 */,B2:'#A8843A'/* 겨자 */,B1:'#8A6E55','1F':'#A88B5E'/* 화장품·명품 = 샴페인(기준.json 층색, Duet2 12/12) */};/* 층 색(기준서 2판 2-2) */
const COL={slab:'#CFCBC2',slabSide:'#a9a59d',lane:'#ECE9E3'/* 주차장 바닥 전부 흰 한 색(광수 12/12 06:34 '그 바닥은 전부 하얀색') */,band:'#A9CBE3'/* 보행로 = 연한 하늘색 면 + 흰 테두리(광수 12/12 06:39 '신세계는 하늘색') */,bandLine:'#F4F1EA',stall:'#ECE9E3',line:'#9C988F'/* 흰 바닥 위 칸 선·글자 = 회색 */,dis:'#3A5F8F',ev:'#5E8F76',arrow:'#1E9E55'/* 일방통행 화살표 = 초록 속 꽉 찬 곧은 화살표(광수 12/12 13:08 '그냥 초록색으로 하되 간격을 내가 맞추라고' — 06:58 흰색을 바꿈) */,arrowEdge:'#0F5A30'/* 짙은 초록 테두리 */,zebra:'#A9CBE3'/* 건널목 = 보행로와 같은 하늘색 */,
 wall:'#EAE5DC',wallTop:'#6A645C',wallO:'#E4E0D8',door:'#2B2D30',fire:'#5b5f63',steel:'#A6A6A2',
 mech:'#9FA19E',store:'#b9b4a8',wc:'#CFC8BC'/* 화장실 바닥 = 그리지 돌 M2(눈검사 7차: 월넛+짙은 바닥이 너무 어두움) */,hall:'#E8E3DA',vest:'#DCD7CE',stair:'#CFC8BC',stairStep:'#CFC8BC',evPit:'#3a3e44',evCar:'#d9d4c8',shaft:'#B8B3A9',
 col:'#EDE8DF',colBand:'#6B5470',colBand2:'#2B2D30',ramp:'#A9A7A0',rampWall:'#E4E0D8',curb:'#CFC8BC',vip:'#ECE9E3'};
const rng=seed=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const WCSTAT={};/* 화장실 칸 수 기록(방 id → 여/남·칸·소변기·세면대) — tools/dept_wc_table.js 전후 표(12/13) */
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};

function build(T,F,opt){if(F.kind==="식품관"&&G.DEPT_FOOD)G.DEPT_FOOD.mirrors12=[];opt=opt||{};for(const k in WCSTAT)delete WCSTAT[k];const CS=opt.cs||.25;const t0=(typeof performance!=='undefined'?performance:Date).now();
 const LC=h=>{const c=new T.Color(h);return c.convertSRGBToLinear?c.convertSRGBToLinear():c};const CC=new Map();/* 색 쓰임 기록(검사 floor_gate ⑧·⑬: 구역별 어떤 색을 썼나) */let CUR=new Set();const SECC={};const col=h=>{CUR.add(h);let c=CC.get(h);if(!c){c=LC(h);CC.set(h,c)}return c};
 // 지하 분위기(눈검사 2026-12-11): 빛 받는 면은 조금 어둡게(DK), 조명·표시등(glow)만 제 색 그대로 빛남
 const DK=opt.dk||.8/* 눈검사 7차: 0.80이 나음(월넛이 나무로 읽힘) *//* 손님 마감이 칙칙한 원인인지는 비교 사진만(단정 안 함) — DEPT.buildOpt={dk:.8}로 바꿔 볼 수 있음 */,PDK=.5/* Standard 재질 + 해·하늘빛 + 환경 반사에서 하얗게 날아가지 않게 */,CD=new Map(),CP=new Map();const colD=h=>{CUR.add(h);let c=CD.get(h);if(!c){c=col(h).clone().multiplyScalar(DK);CD.set(h,c)}return c};const MARK=new Set(['#F2F0EA','#F4F1EA','#CFC8BC','#1E9E55']);/* 바닥 흰 선·화살표·줄눈은 덜 어둡게(바닥과 대비) */const colP=h=>{CUR.add(h);let c=CP.get(h);if(!c){c=col(h).clone().multiplyScalar(MARK.has(h)?Math.min(1,PDK*1.7):PDK);CP.set(h,c)}return c};/* 바닥 칠은 빛 안 받는 재질(MeshBasic) — 색 그대로 어둡게 */
 const R=rng(hash(F.n));const park=!!F.park;const PK=G.DEPT_PARK||(typeof require==='function'?(()=>{try{return require('./dept_park.js')}catch(e){return null}})():null);const SP=park&&!!(PK&&PK.is(F));const FD=G.DEPT_FOOD||(typeof require==='function'?(()=>{try{return require('./dept_food.js')}catch(e){return null}})():null);/* 식품관 매장 안(dept_food.js) */if(!G.DEPT_B1BACK&&typeof require==='function'){try{require('./dept_b1back.js')}catch(e){}}/* 지하1층 뒤 마감 — ring 대차 화살표도 이것을 씀(브라우저는 dept.js가 먼저 불러옴) */const PKU=park&&!!PK;const L1=G.DEPT_1F||(typeof require==='function'?(()=>{try{return require('./dept_1f.js')}catch(e){return null}})():null);const IS1F=!!L1&&L1.is(F);/* 지상 1층 꾸밈(dept_1f.js, Duet2 12/12) *//* 주차 칸·천장 틀은 발렛층(B2)도 같이 씀(Duet 2026-12-11) */const ESCF=!PKU&&!!PK&&(F.kind==='식품관'||IS1F);/* 식품관(B1)도 같은 교차형 에스컬레이터(본계정 B1 12/12) */if(PKU||ESCF)PK.begin({F});const PG=park?(G.DEPT_PGUIDE||(typeof require==='function'?(()=>{try{return require('./dept_pguide.js')}catch(e){return null}})():null)):null;if(PG)PG.begin(F);/* 주차 안내(칸 유도등·층 남은 대수 판·구역 빈자리) = dept_pguide.js(본계정 12/12 23:34 광수 허락) */if(FD&&FD.begin)FD.begin(!opt.navOnly);/* 식품관 상품 줄 그림(dept_food.js, Duet2 12/12) *//* 손님 직접 주차층(B3~B5) 공통 틀 = dept_park.js(본계정 2026-12-11) */
 const walkC=c=>c===C.WALK||c===C.STAFF||c===C.LINK||c===C.BAND||c===C.XWALK;
 // ---------- 격자 ----------
 let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;for(const pg of F.plate)for(const p of pg[0]){bx0=Math.min(bx0,p[0]);bz0=Math.min(bz0,p[1]);bx1=Math.max(bx1,p[0]);bz1=Math.max(bz1,p[1])}
 const GM=IS1F?3:1;/* 1층: 바닥판 밖 3 m까지 격자(둘레 보도 = 바깥 문끼리 잇는 사람 길, dept_1f.js — 본계정 12/13) */const gx0=Math.floor(bx0)-GM,gz0=Math.floor(bz0)-GM,W=Math.ceil((bx1+GM-gx0)/CS),H=Math.ceil((bz1+GM-gz0)/CS),N=W*H;
 const reg=new Int16Array(N).fill(-2),code=new Uint8Array(N),blk=new Uint8Array(N),sid=new Int16Array(N),ramp=new Uint8Array(N);
 const cx=i=>gx0+(i+.5)*CS,cz=j=>gz0+(j+.5)*CS,ci=x=>Math.floor((x-gx0)/CS),cj=z=>Math.floor((z-gz0)/CS);
 const at=(x,z)=>{const i=ci(x),j=cj(z);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 // 다각형 채우기(짝홀 규칙, 칸 가운데 기준): rings = [바깥, 구멍…]
 function fill(rings,fn){let z0=1e9,z1=-1e9;for(const r of rings)for(const p of r){z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  const j0=Math.max(0,cj(z0)-1),j1=Math.min(H-1,cj(z1)+1);const xs=[];
  for(let j=j0;j<=j1;j++){const z=cz(j);xs.length=0;for(const r of rings)for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];if((a[1]<=z)!==(b[1]<=z))xs.push(a[0]+(z-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){const i0=Math.max(0,Math.ceil((xs[k]-gx0)/CS-.5)),i1=Math.min(W-1,Math.floor((xs[k+1]-gx0)/CS-.5));for(let i=i0;i<=i1;i++)fn(j*W+i)}}}
 const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};
 // ---------- 구역(방·코어·복도) ----------
 const REG=[{t:'corr',n:'복도',open:true}];
 for(const pg of F.plate)fill(pg,k=>reg[k]=-1);
 for(const pg of F.corr.p)fill(pg,k=>reg[k]=0);
 const ROOM=new Map(),PART=new Map();
 for(const r of F.rooms){const ix=REG.length;const o={t:'room',id:r.id,n:r.n,c:r.c,open:(park&&r.c==='parking')||!!r.op/* 자료 op = 트인 매장(식품관 리모델링 12/12 — 복도·다른 트인 방과 사이 벽·문 없음) */,staff:STAFF_CAT.has(r.c),r,ix};REG.push(o);ROOM.set(r.id,o);for(const pg of r.p)fill(pg,k=>reg[k]=ix)}
 for(const c of F.cores)for(const q of c.parts){const ix=REG.length;const o={t:'core',id:c.id+'.'+q.n,core:c.id,n:q.n,k:q.k,sv:q.sv,open:!!q.op/* 통로로 트인 홀(자료 op, S 홀 — EV 넓히기 12/12) */||(F.kind==='식품관'&&q.k==='hall'&&!/화장실/.test(q.n||''))/* 식품관(트인 매장) 안 승강기 홀 = 매장·복도와 트임 — 한쪽 유리 자동문·한쪽 문틀 섞임 없앰(광수 12/13 00:27 ⑩, 실제 백화점 식품관: 매장 안 EV 홀은 트이고 자동문은 바깥·주차 쪽만) */,staff:q.k==='vest'&&/직원 구역/.test(q.sv||'')/* 직원 구역 안 피난계단 부속실(지하 SW 계단 B2·B1, 12/12) */,q,ix};REG.push(o);PART.set(o.id,o);for(const pg of q.p)fill(pg,k=>reg[k]=ix)}
 /* 방 다각형 사이 바늘구멍(한 칸, 둘레 8칸이 모두 방·복도) = 이웃 방으로 메움 — 다각형 경계가 칸 가운데를 지나 어느 방에도 안 든 칸이 막힘(1칸 기둥)이 돼 사람 길 1.8 m를 끊었음(1층 화장품 2-2 ↔ 대여 칸, 본계정 12/13) */
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(reg[k]!==-1)continue;const cnt=new Map();let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const r=reg[k+b*W+a];if(r<0){ok=false;break}cnt.set(r,(cnt.get(r)||0)+1)}if(!ok)continue;let br=-1,bn=0;for(const [r,n] of cnt)if(n>bn){bn=n;br=r}reg[k]=br}
 const regAt=(x,z)=>{const k=at(x,z);return k<0?-2:reg[k]};
 /* 화장실·수유실 가림(광수 12/13 05:44 ⑤ '프라이버시는 개 줬나? 문은 어디?'): 낮은 벽 층(벽 보기 안 켠 층)도 화장실·화장실 앞·수유실 둘레 벽은 천장 쪽 2.7 m까지 — 길에서 안이 안 보이게. 벽 보기 켠 층은 원래 제 높이 */
 // R10 · SE 부속실과 식당 사이 벽만 지하 2~5층 부속실의 벽 중심선과 잘림 높이를 따른다.
 const seDining=(a,b)=>F.n==='B1'&&a>=0&&b>=0&&(
  REG[a].id==='B1-26'&&REG[b].id==='SE.부속실'||
  REG[b].id==='B1-26'&&REG[a].id==='SE.부속실');
 const PRIV=o=>!!o&&(F.n==='B1'&&/^직원 화장실\(/.test(o.n||'')||o.k==='wc'||(o.k==='hall'&&/화장실/.test(o.n||''))||(o.t==='room'&&(o.c==='wc'||/^수유실/.test(o.n||'')||/손질실|반찬 조리실/.test(o.n||'')||(F.kind==='식품관'&&/^직원 (탈의실|휴게실|샤워|세면)/.test(o.n||''))/* 지하1층 직원 탈의·휴게 2안(광수 12/13 10:57): 나누는 벽 천장까지(화장실 벽과 같은 높이) *//* 정육·수산 손질실 = 위생 구역(막힌 방) — 벽 작업대 뒤 턱·벽 선반(1.62 m)이 1.2 m 낮은 벽 위로 솟아 둘레 복도에서 밝은/어두운 칸이 번갈아 보였음(광수 12/13 ⑥) */))),PRIVH=2.7,BACKW=w=>{/* 식품관(B1): 손님 매장 ↔ 직원 뒤 구역(둘레 고리·창고·사무) 사이 벽도 2.7 m — 가게 벽 선반(약 2 m)이 1.2 m 낮은 벽 위로 솟아 직원 복도에서 밝은/어두운 칸이 번갈아 보였음(광수 12/13 05:46 ⑥ '이건 뭐야?'). 실제도 매장 뒤 직원 통로 벽은 막힌 벽 */if(F.kind!=='식품관'||w.rA<0||w.rB<0)return false;const a=REG[w.rA],b=REG[w.rB];const cu=o=>o.t==='room'&&!o.staff&&o.c!=='parking';return (a.staff&&cu(b))||(b.staff&&cu(a))},privW=w=>!seDining(w.rA,w.rB)&&([w.rA,w.rB].some(r=>r>=0&&PRIV(REG[r]))||BACKW(w));
 const isOpen=r=>r>=0&&REG[r].open;
 /* 에스컬레이터가 닿는 홀 ↔ 로비도 트임(광수 12/11 — 내리자마자 벽이 막았음) */const ESCH=new Set();for(const d of F.doors){for(const [x,y] of [[d.a,d.b],[d.b,d.a]]){const o=PART.get(x);if(o&&o.k==='esc'&&PART.get(y)&&PART.get(y).k==='hall')ESCH.add(PART.get(y).ix);/* 직접 주차층: 로비와 닿은 엘리베이터 홀도 로비 안에 트임(광수 12/11 19:37 '없애고' — 회의 로비문 결론 ③) */if(SP&&o&&o.k==='hall'&&!/화장실/.test(o.n||'')){const r_=ROOM.get(y);if(r_&&r_.c==='lobby')ESCH.add(o.ix)}}}
 const escHallLobby=(rA,rB)=>{if(rA<0||rB<0)return false;const a=REG[rA],b=REG[rB];return (ESCH.has(rA)&&b.t==='room'&&b.c==='lobby')||(ESCH.has(rB)&&a.t==='room'&&a.c==='lobby')};
 /* 에스컬레이터 타는 끝(긴 쪽에 직각인 변)과 홀·복도 사이는 벽·문 없이 트임(광수 12/11 — 타는 곳 앞을 막지 않음, 방화셔터는 천장 속) */const escEnd=(rA,rB,dx,dz)=>{if(rA<0||rB<0)return false;let e=REG[rA],o=REG[rB];if(e.k!=='esc'){const t=e;e=o;o=t}if(e.k!=='esc'||!(o.t==='corr'||o.open||(o.t==='core'&&o.k==='hall')))return false;const b=e._bb||(e._bb=(()=>{let a=[1e9,1e9,-1e9,-1e9];for(const p of e.q.p[0][0]){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}return a})());const alongZ=(b[3]-b[1])>(b[2]-b[0]);return alongZ?Math.abs(dx)>.9:Math.abs(dz)>.9};
 /* 에스컬레이터 긴 옆면 ↔ 복도·트인 매장(식품관): 벽 대신 낮은 유리 난간(광수 12/13 00:23 ③ '에스컬레이터 끝을 벽이 감쌈' · ⑦ 에스컬 밑 문틀 — 트인 매장 규칙 RULES 4장) */const escSide=(rA,rB,dx,dz)=>{if(F.kind!=='식품관'||rA<0||rB<0)return false;let e=REG[rA],o=REG[rB];if(e.k!=='esc'){const t=e;e=o;o=t}if(!(e.k==='esc'&&(o.t==='corr'||!!o.open)))return false;const ax=e._ax||(e._ax=(()=>{const r=e.q.p[0][0];let b=[1,0],bl=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>bl){bl=l;b=[(q[0]-p[0])/l,(q[1]-p[1])/l]}}return b})());return Math.abs(ax[0]*dx+ax[1]*dz)<.5?'end':'side'};/* 'end' = 타고 내리는 짧은 끝(비스듬한 에스컬도 — 긴 변 방향으로 셈) → 벽·난간 없이 트임 */const ESCRAIL=[];
 // 벽을 어느 쪽에 세울지: 걷는 곳(복도·홀·부속실·화장실·손님 방)은 평면 넓이 그대로 두고, 벽 두께는 승강기·계단·샤프트·직원 방 쪽으로(평면 폭 = 실제 걷는 폭). 걷는 곳끼리는 얇은 칸막이 0.1 m 가운데
 const prio=r=>{if(r<0)return 0;const o=REG[r];if(o.open)return 3;if(o.t==='core')return ({hall:2,vest:2,wc:2})[o.k]||0;return o.staff?1:2};
 const islM=new Uint8Array(N);if(park){F.park.stalls.forEach((s,i)=>fill(s.p,k=>sid[k]=i+1));(F.park.islands||[]).forEach(pg=>fill(pg,k=>islM[k]=1))/* 노란 빗금 섬(차·사람 안 감) — 그쪽으로 난 문은 안 뚫음 */;for(const k in F.park.ramps)fill(F.park.ramps[k],q=>ramp[q]=1)}
 // ---------- 3D 모으개(재질별 한 덩어리, 꼭짓점 색 + 실사진 재질 tid/tuv) ----------
 const ACC=()=>({p:[],n:[],c:[],ti:[],u:[]});const A={glassA:ACC(),solid:ACC(),paint:ACC(),glow:ACC(),mep:ACC(),fine:ACC(),fineG:ACC(),metal:ACC()};/* metal = 샴페인·스테인리스(기준서 2판 5-3 ②) — opt.metal===false면 안 나눔 */
 const METALC=new Set([PAL.champ,PAL.steel]),MET=opt.metal!==false;const GLOWC=new Set();const toM=(a,h)=>MET&&(a===A.solid||a===A.fine)&&METALC.has(h)?A.metal:a;/* fine·fineG = 작은 부품(0.6 m 미만·가는 봉) — 멀리서는 숨김(dept.js, 줌 기준 2단계) */
 const FINE=(a,m)=>m<.6&&(a===A.solid||a===A.glow)?(a===A.glow?A.fineG:A.fine):a;const isG=a=>a===A.glow||a===A.fineG;const AO={p:[],c:[]},PO={p:[],c:[]};/* AO: 벽·기둥 밑 어두운 띠(접지감) · PO: 조명 아래 빛 웅덩이(가운데 밝고 가장자리로 흐려짐) */
 const aoQ=(x,z,dx,dz,L,wd,a0)=>{if(!nav3d)return;const nx=-dz,nz=dx;const y=.02,k=a0!=null?a0:.34;const P0=[x-dx*L/2,z-dz*L/2],P1=[x+dx*L/2,z+dz*L/2];const q=[[P0[0],P0[1],k],[P1[0],P1[1],k],[P1[0]+nx*wd,P1[1]+nz*wd,0],[P0[0]+nx*wd,P0[1]+nz*wd,0]];const up_=((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1]))>0;for(const i of (up_?[0,1,2,0,2,3]:[0,2,1,0,3,2])){const v=q[i];AO.p.push(v[0],y,v[1]);AO.c.push(...AOC,v[2])}};/* 위에서 보이게 감김 위로 + 쿨 슬레이트 건축 접지 AO */
 const SUN=[-.66,.33];/* 주차층(B2~B5) 그림자 연하게 — 광수 12/13 20:19 '벽·칸막이 옆 파란 그림자 너무 진함'(곡선사옥 목표그림 21: 연하고 끝이 흐림): 색 덜 파랗게, 그림자 띠 끝으로 갈수록 거의 0(SHF) */const AOC=park?[.07,.09,.13]:[.04,.08,.16],SHC=park?[.06,.08,.12]:[.03,.06,.13],SHF=park?.3:.80;/* 일관 건축 주광(ENE +0.89,+1.0,-0.45) 교차 그림자 — SE 등각 카메라 시야에서 기둥·벽·가구 옆 바닥으로 선명하게 떨어짐 */
 const shQ=(pts,h,k,cull)=>{if(!nav3d||h<=0)return;const ox=SUN[0]*h,oz=SUN[1]*h;const n=pts.length;let gx=0,gz=0;for(const p of pts){gx+=p[0]/n;gz+=p[1]/n}for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];{/* 12/12 본계정(dept:B1): 해 쪽을 보는 변의 그림자 띠는 물건 밑(바닥판 아래)으로 들어가 안 보임 → 뺌(벽 하나 8 → 4삼각형, 바닥에 선 벽·기둥만(cull), 뜬 램프 판 밑은 그대로) */let ex=b[1]-a[1],ez=-(b[0]-a[0]);if(ex*((a[0]+b[0])/2-gx)+ez*((a[1]+b[1])/2-gz)<0){ex=-ex;ez=-ez}if(cull&&ex*ox+ez*oz<=1e-9)continue}const q=[[a[0],a[1],k],[b[0],b[1],k],[b[0]+ox,b[1]+oz,k*SHF],[a[0]+ox,a[1]+oz,k*SHF]];const up_=((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1]))>0;for(const j of (up_?[0,1,2,0,2,3]:[0,2,1,0,3,2])){const v=q[j];AO.p.push(v[0],.025,v[1]);AO.c.push(...SHC,v[2])}}};
 const pool=(x,z,r,k,rgb)=>{if(!nav3d)return;const n=10,y=.03,c=rgb||[1,.97,.9];for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;AO&&PO.p.push(x,y,z,x+Math.cos(a1)*r,y,z+Math.sin(a1)*r,x+Math.cos(a0)*r,y,z+Math.sin(a0)*r);PO.c.push(c[0],c[1],c[2],k,c[0],c[1],c[2],0,c[0],c[1],c[2],0)}};
 const poolQ=(x,z,dx,dz,L,Wd,k,rgb,y0)=>{if(!nav3d)return;const y=y0||.028,c=rgb||[1,.97,.9],hl=L/2,hw=Wd/2,nx=-dz,nz=dx;const C=[x,y,z],P0=[x-dx*hl-nx*hw,y,z-dz*hl-nz*hw],P1=[x+dx*hl-nx*hw,y,z+dz*hl-nz*hw],P2=[x+dx*hl+nx*hw,y,z+dz*hl+nz*hw],P3=[x-dx*hl+nx*hw,y,z-dz*hl+nz*hw];const tris=[[C,P0,P1],[C,P1,P2],[C,P2,P3],[C,P3,P0]];for(const [a,b,d] of tris){const up=((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]))>0;const o=up?[a,b,d]:[a,d,b];for(let q=0;q<3;q++){const v=o[q],al=q===0?k:0;PO.p.push(v[0],v[1],v[2]);PO.c.push(c[0],c[1],c[2],al)}}};
 const poolTilt=(p0,p1,p2,p3,k,rgb)=>{if(!nav3d)return;const c=rgb||[1,.97,.9];const m0=[(p0[0]+p3[0])/2,(p0[1]+p3[1])/2,(p0[2]+p3[2])/2],m1=[(p1[0]+p2[0])/2,(p1[1]+p2[1])/2,(p1[2]+p2[2])/2];const tris=[[m0,m1,p0,k,k,0],[m1,p1,p0,k,0,0],[m0,p3,m1,k,0,k],[m1,p3,p2,k,0,0]];for(const [a,b,d,ka,kb,kd] of tris){const up=((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]))>0;const vs=up?[[a,ka],[b,kb],[d,kd]]:[[a,ka],[d,kd],[b,kb]];for(const [v,al] of vs){PO.p.push(v[0],v[1],v[2]);PO.c.push(c[0],c[1],c[2],al)}}};
 const nav3d=!opt.navOnly;
 const V3=(x,y,z)=>[x,y,z];
 let EXDIR_OUT=[],BYPR_OUT=[],CCTVN=0,LOBBY_SEATS=0,PROTECT_OUT=[],NOENT_OUT=[],VALET2=null,BUMPS_OUT=[],BLOCKS_OUT=[],NODES_OUT=[],RAMPX_OUT=[],XWDOOR_OUT=[],BAND_ENDS=[],BANDQ_OUT=[],YARDS=[],CEILNET=null;const ARROWS=[],ARROWL=[];const PLATES=[],VALETR=[];const CAREA={};const PAINTLOG=[];function face(a,pts,nr,h,tid,uvs){if(!nav3d)return;if(a===A.paint&&park&&nr[1]>.9&&pts.every(p=>p[1]<.03)){/* 바닥 칠 기록(검사 ㊵: 차로 위 칠 색 종류) */let cx_=0,cz_=0;for(const p of pts){cx_+=p[0];cz_+=p[2]}PAINTLOG.push([h,cx_/pts.length,cz_/pts.length])}a=toM(a,h);if(isG(a))GLOWC.add(h);if(tid===undefined&&park){if(a===A.paint&&nr[1]>.9&&h===COL.hall&&pts[0][1]<.008)tid=2}const ti_=tid||0;{const e1=[pts[1][0]-pts[0][0],pts[1][1]-pts[0][1],pts[1][2]-pts[0][2]],e2=[pts[2][0]-pts[0][0],pts[2][1]-pts[0][1],pts[2][2]-pts[0][2]];const cx_=e1[1]*e2[2]-e1[2]*e2[1],cy_=e1[2]*e2[0]-e1[0]*e2[2],cz_=e1[0]*e2[1]-e1[1]*e2[0];const ar=Math.hypot(cx_,cy_,cz_)*(pts.length===4?1:.5);CAREA[h]=(CAREA[h]||0)+ar}const c=isG(a)?col(h):a===A.paint?colP(h):colD(h);const e1=[pts[1][0]-pts[0][0],pts[1][1]-pts[0][1],pts[1][2]-pts[0][2]],e2=[pts[2][0]-pts[0][0],pts[2][1]-pts[0][1],pts[2][2]-pts[0][2]];
  const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const flip=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]<0;
  let idx=pts.length===4?(flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]):(flip?[0,2,1]:[0,1,2]);if(pts.length===4){/* 평평하지 않은 네모(나선 램프 모서리 등)는 두 번째 삼각형 감김이 반대로 나와 한쪽이 안 보였음 — 삼각형마다 법선 쪽으로(B5 고침 12/11) */const a_=pts[0],c_=pts[2],d_=pts[3];const f1=[c_[0]-a_[0],c_[1]-a_[1],c_[2]-a_[2]],f2=[d_[0]-a_[0],d_[1]-a_[1],d_[2]-a_[2]];const f2c=(f1[1]*f2[2]-f1[2]*f2[1])*nr[0]+(f1[2]*f2[0]-f1[0]*f2[2])*nr[1]+(f1[0]*f2[1]-f1[1]*f2[0])*nr[2];idx=(flip?[0,2,1]:[0,1,2]).concat(f2c<0?[0,3,2]:[0,2,3])}for(const q of idx){const p=pts[q];a.p.push(p[0],p[1],p[2]);a.n.push(nr[0],nr[1],nr[2]);a.c.push(c.r,c.g,c.b);a.ti.push(ti_);if(uvs){a.u.push(uvs[q][0],uvs[q][1])}else{a.u.push(0,0)}}}
 // 막힘 찍기: 가운데(x,z)·방향(dx,dz 단위)·반길이 hl·반폭 hw. 폭 쪽은 반 칸 넓혀(얇은 벽도 틈 없게), 길이 쪽은 ext만큼
 function stamp(x,z,dx,dz,hl,hw,ext){if(ext===undefined)ext=CS/2;const nx=-dz,nz=dx,eL=hl+ext,eW=hw+CS/2;const r=Math.abs(dx)*eL+Math.abs(nx)*eW,s=Math.abs(dz)*eL+Math.abs(nz)*eW;
  const i0=Math.max(0,ci(x-r)),i1=Math.min(W-1,ci(x+r)),j0=Math.max(0,cj(z-s)),j1=Math.min(H-1,cj(z+s));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=cx(i)-x,pz=cz(j)-z;if(Math.abs(px*dx+pz*dz)<=eL&&Math.abs(px*nx+pz*nz)<=eW)blk[j*W+i]=1}}
 // 방향 상자(바닥 빼고 5면). o: {blk:false 이면 안 찍음, top:윗면 색, acc}
 function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){o=o||{};const a=FINE(o.acc||A.solid,Math.max(L,Wd,h));const hl=L/2,hw=Wd/2,nx=-dz,nz=dx;
  const P=(u,v,y)=>V3(x+dx*u+nx*v,y,z+dz*u+nz*v);const y1=y0+h;
  const M_=o.m||[0,0,0,0];const c00=[-hl+M_[0],-hw],c10=[hl+M_[2],-hw],c11=[hl+M_[3],hw],c01=[-hl+M_[1],hw];/* o.m = 끝 모서리 밀기(벽 이음 꺾음 맞춤) */
  if(!o.noTop)face(a,[P(...c00,y1),P(...c10,y1),P(...c11,y1),P(...c01,y1)],[0,1,0],o.top||cs,o.topTid!==undefined?o.topTid:(o.top?0:o.tid));
  const sides=[[c00,c10,[-nx,0,-nz]],[c10,c11,[dx,0,dz]],[c11,c01,[nx,0,nz]],[c01,c00,[-dx,0,-dz]]];
  for(let si_=0;si_<4;si_++){const [p,q,nr]=sides[si_];if(o.noEnds&&(nr[0]===dx&&nr[2]===dz||nr[0]===-dx&&nr[2]===-dz))continue;if(o.noE1&&nr[0]===dx&&nr[2]===dz||o.noE0&&nr[0]===-dx&&nr[2]===-dz)continue;/* 한쪽 끝면만 뺌(묻힌 벽 끝) */const st_=o.sideTid?o.sideTid[si_]:o.tid;face(a,[P(...p,y0),P(...q,y0),P(...q,y1),P(...p,y1)],nr,cs,st_)}
  if(o.blk!==false)stamp(x,z,dx,dz,hl,hw,o.ext)}
 const box=(x0,z0,x1,z1,y0,h,cs,o)=>obox((x0+x1)/2,(z0+z1)/2,1,0,Math.abs(x1-x0),Math.abs(z1-z0),y0,h,cs,o);
 function cyl(x,z,r,y0,h,cs,o){o=o||{};const a=FINE(o.acc||A.solid,Math.max(2*r,h));const seg=o.seg||10,y1=y0+h;for(let s=0;s<seg;s++){const a0=s/seg*Math.PI*2,a1=(s+1)/seg*Math.PI*2,am=(a0+a1)/2;
   face(a,[V3(x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r),V3(x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[Math.cos(am),0,Math.sin(am)],cs);
   face(a,[V3(x,y1,z),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[0,1,0],o.top||cs)}
  if(o.blk!==false)stamp(x,z,1,0,r,r)}
 // 아무 방향 원기둥(배관·바퀴·난간): p0→p1, 반지름 r. 막힘 안 찍음(바닥에서 뜬 것 — 바닥에 선 것은 따로 box로 찍음)
 const _q=new T.Quaternion(),_v=new T.Vector3(),_up=new T.Vector3(0,1,0);
 function cylA(a,p0,p1,r,seg,h,caps){if(!nav3d)return;const d=_v.set(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);const L=d.length();if(L<1e-3)return;d.divideScalar(L);a=toM(FINE(a,r<=.03?0:Math.max(L,2*r)),h);if(isG(a))GLOWC.add(h);
  const g=new T.CylinderGeometry(r,r,L,seg||8,1,!caps).toNonIndexed();_q.setFromUnitVectors(_up,d);g.applyQuaternion(_q);g.translate((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2);
  const c=isG(a)?col(h):colD(h),P=g.attributes.position,Nn=g.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(Nn.getX(i),Nn.getY(i),Nn.getZ(i));a.c.push(c.r,c.g,c.b);a.ti.push(0);a.u.push(0,0)}g.dispose()}
 // 굵기가 바뀌는 원통(돔·깔때기·병 모양): r0 = p0 쪽, r1 = p1 쪽
 function cone(a,p0,p1,r0,r1,seg,h,caps){if(!nav3d)return;const d=_v.set(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);const L=d.length();if(L<1e-3)return;d.divideScalar(L);a=toM(FINE(a,Math.max(L,2*r0,2*r1)),h);if(isG(a))GLOWC.add(h);
  const g=new T.CylinderGeometry(r1,r0,L,seg||10,1,!caps).toNonIndexed();_q.setFromUnitVectors(_up,d);g.applyQuaternion(_q);g.translate((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2);
  const c=isG(a)?col(h):colD(h),P=g.attributes.position,Nn=g.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(Nn.getX(i),Nn.getY(i),Nn.getZ(i));a.c.push(c.r,c.g,c.b);a.ti.push(0);a.u.push(0,0)}g.dispose()}
 // 물건 자리 기록(눈검사 사진용 — 종류마다 첫 번째 것): nav.objs[이름] = [x, y, z, 보는 쪽 nx, nz]
 const OBJS={};const mark=(n,x,y,z,nx,nz)=>{if(!OBJS[n])OBJS[n]=[+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),nx||0,nz||0]};
 // 벽 부착물·매단 표지 기록(검사 tools/dept_geom_check.js — 광수 12/11 '소화전이 문에 걸침'·'매단 판 X자 겹침'): WATT = 벽에 붙인 것(가운데·벽 방향·반폭), HANGS = 천장에 매단 판(가운데·보는 쪽·폭·높이)
 const WATT=[],HANGS=[];const segD=(a,b,c,d)=>{const ds=(p,q,r)=>{const vx=r[0]-q[0],vz=r[1]-q[1],L=vx*vx+vz*vz||1e-9;let t=((p[0]-q[0])*vx+(p[1]-q[1])*vz)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-q[0]-vx*t,p[1]-q[1]-vz*t)};
  const cr=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0)return 0;return Math.min(ds(a,c,d),ds(b,c,d),ds(c,a,b),ds(d,a,b))};
 /* 문 열린 폭(+여유 mg, 기본 0.3 m)과 겹치는 문 — 없으면 null */const doorHit=(x,z,ux,uz,hw,mg,self)=>{if(mg===undefined)mg=.3;const a=[x-ux*hw,z-uz*hw],b=[x+ux*hw,z+uz*hw];for(const e of DOORS){if(e===self||e.skip||!e.dir)continue;const h=e.w/2;if(segD(a,b,[e.p[0]-e.dir[0]*h,e.p[1]-e.dir[1]*h],[e.p[0]+e.dir[0]*h,e.p[1]+e.dir[1]*h])<mg)return e}return null};
 const watt=(n,x,z,ux,uz,hw,own)=>WATT.push({n,x:+x.toFixed(2),z:+z.toFixed(2),ux,uz,hw,own:own?own.a+'|'+own.b:''});const hangRec=(n,x,y,z,nx,nz,w,h)=>HANGS.push({n,x:+x.toFixed(2),y,z:+z.toFixed(2),nx,nz,w,h});
 // 세운 판(벽 글씨 받침 등): 가운데(x,y,z)·바라보는 쪽(nx,nz)·폭 w·높이 h·두께 t
 const plate=(a,x,y,z,nx,nz,w,h,t,c)=>{if((PKU||F.kind==='식품관')&&t<=.031){/* 주차층(B2 발렛층도 — 12/12 자동문 채운 뒤 B2 삼각형 아낌)·식품관: 얇은 판(벽에 붙은 표시·화면 3 cm 이하)은 앞면 한 장만 — 삼각형 아낌(dept_park.js 틀) */const fx=x+nx*t/2,fz=z+nz*t/2,ux=-nz,uz=nx,hw=w/2;face(FINE(a,Math.max(w,h)),[V3(fx-ux*hw,y-h/2,fz-uz*hw),V3(fx+ux*hw,y-h/2,fz+uz*hw),V3(fx+ux*hw,y+h/2,fz+uz*hw),V3(fx-ux*hw,y+h/2,fz-uz*hw)],[nx,0,nz],c);return}obox(x,z,-nz,nx,w,t,y-h/2,h,c,{acc:a,blk:false})};
 const GRY='#D3D0C8',GRD='#DDDAD2',GRT='#BDBAB1',SEAM='#9B978F',CHR='#2B2D30',LAMP3=['#C9574A','#7FC79A','#E8C27A'];
 // 바닥 칠(밟는 것 — 막힘 안 찍음): 다각형 rings를 y 높이에 (실사진 tid 자동 매핑: 1 주차바닥·2 대리석·3 직원바닥·4 화장실바닥)
 function paintPoly(rings,y,h,a,tid){if(!nav3d)return;a=a||A.paint;if(tid===undefined&&park&&a===A.paint){if(h===COL.lane&&y===0)tid=1;else if(h===COL.stall&&y>.005&&y<.01)tid=5;else if(h===COL.hall)tid=2;else if(h===COL.wc)tid=4;else if(h===COL.mech||h===COL.store||h===COL.vest||h===COL.stair||h===COL.shaft)tid=3}const ti_=tid||0;const ct=rings[0].map(p=>new T.Vector2(p[0],p[1])),hs=rings.slice(1).map(r=>r.map(p=>new T.Vector2(p[0],p[1])));
  const all=[...ct,...hs.flat()];const tris=T.ShapeUtils.triangulateShape(ct,hs);const c=a===A.glow?col(h):a===A.paint?colP(h):colD(h);
  for(const t of tris){let [p,q,r]=t.map(i=>all[i]);CAREA[h]=(CAREA[h]||0)+Math.abs((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x))/2;const yN=(q.y-p.y)*(r.x-p.x)-(q.x-p.x)*(r.y-p.y);if(yN<0){const s=q;q=r;r=s}for(const v of [p,q,r]){a.p.push(v.x,y,v.y);a.n.push(0,1,0);a.c.push(c.r,c.g,c.b);a.ti.push(ti_);a.u.push(0,0)}}}
 const paintQ=(x,z,dx,dz,L,Wd,y,h,a)=>{const hl=L/2,hw=Wd/2,nx=-dz,nz=dx;const P=(u,v)=>V3(x+dx*u+nx*v,y,z+dz*u+nz*v);face(a||A.paint,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,1,0],h)};
 /* 주차 구역 = 글자(기준서 3-2): 서 W · 동 E · 북 N · 남 S, 색은 층 색 하나 */const zoneOf=(x,z)=>{const fc=FLOORC[F.n]||PAL.greige;return[0,x<283?'W':x>317?'E':z<-15?'N':'S',fc]};
 const MKS=[];let MK0={};const MK=n=>{SECC[n]=[...new Set([...(SECC[n]||[]),...CUR])];/* 같은 이름 두 번이면 합침(12/12 — 방화 셔터 바닥 띠를 '바닥표시'로) */CUR=new Set();const now={};let tot=0;const parts=[];for(const k in A){now[k]=A[k].p.length/9|0;const d=now[k]-(MK0[k]||0);if(d){parts.push(k+d);tot+=d}}MKS.push(n+' '+tot+' ('+parts.join(' ')+')');MK0=now};/* 구역별 삼각형(모든 묶음) — 2026-12-11 본계정 */
 /* 마감재 색 기록(문·벽·바닥·칸막이 — floor_gate ⑧: 팔레트 밖 진한 색이면 실패) */const FINC={};/* 식품관 마감(기준.json 종류.식품관 — 테라조 바닥·흰 타일 벽·오크/스테인리스 문, 후방 바닥 = 에폭시) — 2026-12-11 Duet2 */const FMAP=F.kind==='식품관'?{'바닥|#CFCBC2':'#E3DED4','바닥|#CFC8BC':'#E3DED4','바닥|#DCD7CE':'#E3DED4','바닥|#3A3E44':'#46423E','벽|#E4E0D8':'#EEEBE5','벽|#EAE5DC':'#EEEBE5','벽|#D9D1C3':'#A88B6A','문|#CFC8BC':'#A6A6A2','문|#EAE5DC':'#A88B6A','바닥(후방)|#B9B4A8':'#9FA19E','바닥(후방)|#B8B3A9':'#9FA19E'}:IS1F?L1.FMAP:null;const fin=(h,part)=>{part=part||'기타';if(FMAP){const m=FMAP[part+'|'+String(h).toUpperCase()];if(m)h=m}(FINC[part]||(FINC[part]=new Set())).add(h);return h};/* part: 문·벽·바닥·칸막이·기둥·천장 */
 const LABELS=[];/* 떠 있는 방 이름(sign)은 디버그용 — 화면엔 안 그림(DEPT.debugLabels). 실제 건물처럼 문 옆 실명판·픽토그램·매단 표지만 보임(광수 2026-12-11) */const label=(t,x,z,o)=>LABELS.push(Object.assign({t,x,z,y:WALLH+.25,w:Math.min(7.5,2.2+t.length*.8),kind:'sign',dbg:1},o||{}));
 const LINKS=[];const SPOTS=[];
 /* 램프 출입구 벽 표지(광수 12/12 19:24·19:30·19:31 — docs/dept/승인/표지_2026-12-12_램프출입구_다국어.md): 검정 판 + 샴페인 테, 나감 = 위 화살표(도형) + '출구' + 작은 'EXIT · 出口', 들어옴 = '입구' + 'ENTRANCE · 入口'. 램프 입 폭의 1/3쯤(3.6 m), 높이 2.78 m(높이 제한 봉 위), 천장 매단 봉 2. back = 뒷면 종류(두 방향 램프) */
 const RSIGN=[];function rampSign(x,z,fx,fz,kind,back){const W=3.6,Hh=.62,y=2.78/* 높이 제한 봉(2.3~2.44) 위로 판 아래 끝 2.47 */,HC=F.h-.12;const rx=fz,rz=-fx;hangRec('램프출입구판',x,y,z,fx,fz,W+.04,Hh+.04);
  plate(A.solid,x,y,z,fx,fz,W+.04,Hh+.04,.05,PAL.champ);plate(A.solid,x,y,z,fx,fz,W,Hh,.07,'#1d1f22');for(const v of [-1,1])cylA(A.solid,[x+rx*v*(W/2-.15),y+Hh/2,z+rz*v*(W/2-.15)],[x+rx*v*(W/2-.15),HC,z+rz*v*(W/2-.15)],.01,4,PAL.steel);
  const face1=(k,sg)=>{const nx=fx*sg,nz=fz*sg,ux=nz,uz=-nx,o=.04;const at=u=>[x+ux*u+nx*o,z+uz*u+nz*o];
   if(k==='exit'){const a=at(-1.38);sArrow(A.glow,a[0],y,a[1],nx,nz,90,.44,'#ffffff');const b=at(-.8);LABELS.push({t:'출 구',x:b[0],z:b[1],y,w:2.2,kind:'wall',nx,nz,fg:'#ffffff'})/* 넓은 칸(512×128, 글자 높이 약 0.3 m) — 두 글자 좁은 칸은 납작해 보였음 */;const c=at(.55);LABELS.push({t:'EXIT · 出口',x:c[0],z:c[1],y:y-.02,w:1.6,kind:'wall',nx,nz,fg:'#C9AE7C'})}
   else{const b=at(-1.25);LABELS.push({t:'입 구',x:b[0],z:b[1],y,w:2.2,kind:'wall',nx,nz,fg:'#ffffff'})/* 넓은 칸(512×128, 글자 높이 약 0.3 m) — 두 글자 좁은 칸은 납작해 보였음 */;const c=at(.4);LABELS.push({t:'ENTRANCE · 入口',x:c[0],z:c[1],y:y-.02,w:2.4,kind:'wall',nx,nz,fg:'#C9AE7C'})}};
  face1(kind,1);if(back)face1(back,-1);RSIGN.push({n:'램프출입구판',x,z,fx,fz,kind,back:back||'',w:W,h:Hh,y});mark(kind==='exit'?'램프출구판':'램프입구판',x,y,z,fx,fz)}
 /* 공용 건널목 칠(12/12 광수 21:49 '매크로 통해서 제대로'): x = {x,z 가운데, ux,uz 건너는 방향, L 건너는 길이, W 폭(문 폭)} — 흰 줄무늬는 건너는 방향과 직각(차·대차 가는 방향과 나란), 0.9 m마다. 모든 층이 이것만 씀 → 검사 64가 방향·문 가운데를 봄 */
 const ZEBRA=[];const zebra=(x,door)=>{const n=Math.max(2,Math.floor(x.L/.9));const CL=[];for(let s=0;s<n;s++){const u=-x.L/2+(s+.5)*x.L/n;let [a,b]=x.clip?x.clip(u):[-x.W/2,x.W/2];/* x.clip(u) = 이 줄무늬 가로 범위(벽이 비스듬한 곳에서 끝 줄을 벽 안쪽까지만, 광수 12/13 ④) — 없으면 폭 전체 */CL.push([a,b]);if(b-a<.3)continue;const la=(a+b)/2;paintQ(x.x+x.ux*u-x.uz*la,x.z+x.uz*u+x.ux*la,-x.uz,x.ux,b-a,.45,.014,x.col||COL.zebra)}/* x.col = 층마다 바닥에서 또렷한 색(B1 회색 바닥 = 흰색) */ZEBRA.push({x:+x.x.toFixed(3),z:+x.z.toFixed(3),ux:x.ux,uz:x.uz,L:x.L,W:x.W,sx:-x.uz,sz:x.ux,door:door||null});{/* 검사(광수 12/13 10:2x ④ '문 밑으로 흰 삼각 삐져나옴 — 같은 현상 다 확인'): 줄무늬 네 귀퉁이가 건널목 가운데와 다른 막힌 방(벽 너머·문 밑)에 들어가면 X — dept_check '건널목 줄 벽 밖' */const r0=regAt(x.x,x.z);for(let s=0;s<n;s++){const u=-x.L/2+(s+.5)*x.L/n;const [a_,b_]=CL[s];if(b_-a_<.3)continue;for(const du of [-.27,.27])for(const la of [a_,b_]){const lu=u+du;const cx_=x.x+x.ux*lu-x.uz*la,cz_=x.z+x.uz*lu+x.ux*la;const ri=regAt(cx_,cz_);if(ri===r0||(isOpen(ri)&&isOpen(r0)))continue;ZBAD.push({x:+cx_.toFixed(2),z:+cz_.toFixed(2),at:ri>=0?REG[ri].id||REG[ri].n:ri,from:r0>=0?REG[r0].id||REG[r0].n:r0,door:door?door.map(v=>+(+v).toFixed(2)):null})}}}};const ZBAD=[];
 const onZebra=(x,z,pad)=>{pad=pad||0;return ZEBRA.some(r=>{const vx=x-r.x,vz=z-r.z;return Math.abs(vx*r.ux+vz*r.uz)<=r.L/2+pad&&Math.abs(-vx*r.uz+vz*r.ux)<=r.W/2+pad})};/* 13일 ㉖ 덧(팀장): 바닥 안내 점선·화살표는 건널목 위에 안 그림 — 이걸로 묻고 건너뜀(전층) */const HX=o=>Object.assign({zebra,onZebra,ZEBRA,T,F,A,PAL,COL,FLOORC,C,CS,obox,box,cyl,cylA,cone,plate,plant,paintQ,paintPoly,face,stamp,mark,watt,hangRec,doorHit,LABELS,fin,DOORS:typeof DOORS!=='undefined'?DOORS:[],PART,ROOM,REG,regAt,at,code,blk,reg,OBJS,LINKS,SPOTS,pip,R,aoQ,shQ,pool,poolQ,poolTilt,arrow,sArrow,polyArea,maxRect,WSEG,navGrid:{W,H,x0:gx0,z0:gz0,cs:CS},regAtK:k=>reg[k],rampSign:(...a)=>rampSign(...a),WCSTAT,wcFix:(...a)=>wcFix(...a)/* 화장실 공통 틀(80점) — 지하1층 직원 화장실도 같은 함수(12/13) */},o||{});/* dept_park.js에 넘기는 도구 묶음 */
 // ---------- 바닥판(두께 0.3) ----------
 const FPL=(park&&F.park.floor&&F.park.floor.length)?F.park.floor:F.plate;/* 주차층: 내려간 램프 자리는 바닥판 구멍(나선 램프) */
 for(const pg of FPL){
   const openings=F.n==='B1'&&G.GATE14?G.GATE14.world().filter(([x,z])=>pip(pg,x,z)).map(([x,z])=>G.GATE14.ring(x,z)):[];
   paintPoly([...pg,...openings],0,fin(park?COL.lane:COL.slab,'바닥'),A.paint);/* 바닥판 윗면도 칠 재질(빛 안 받음) — 주차층은 차로 색이라 복도 칠 한 겹이 필요 없음 */for(const r of pg){const ccw=area(r)>0;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   let nr=[dz/l,0,-dx/l];const mx=(a[0]+b[0])/2+nr[0]*.2,mz=(a[1]+b[1])/2+nr[2]*.2;if(FPL.some(q=>pip(q,mx,mz)))nr=[-nr[0],0,-nr[2]];
   face(A.solid,[V3(a[0],0,a[1]),V3(b[0],0,b[1]),V3(b[0],-.3,b[1]),V3(a[0],-.3,a[1])],nr,COL.slabSide)}}}
 function area(r){let s=0;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
 // 구역 바닥 칠
 const ROOMC={mech:COL.mech,store:COL.store,staff:COL.store,dock:COL.store};const PARTC={wc:COL.wc,hall:COL.hall,vest:COL.vest,stair:COL.stair,ev:COL.evPit,shaft:COL.shaft,esc:COL.hall};
 for(const o of REG)if(o.t==='room'&&ROOMC[o.c])for(const pg of o.r.p)paintPoly(pg,.006,fin(ROOMC[o.c],park?'바닥':'바닥(후방)'));else if(o.t==='core'&&PARTC[o.k])for(const pg of o.q.p)paintPoly(pg,.006,fin(PARTC[o.k],!park&&o.k==='shaft'?'바닥(후방)':'바닥'));/* 바닥(후방) = floor_gate ⑲가 기준.json 직원후방으로 봄 */
 // 엘리베이터 홀·화장실 바닥 돌 타일 줄눈(0.6 m) — 주차층(B2~B5)은 실사진 t02 대리석(60cm)·t12 화장실바닥을 쓰므로 중복 가짜 줄눈 생략
 for(const o of REG){if(park||o.t!=='core'||!['hall','wc'].includes(o.k)||!nav3d)continue;const [x0,z0,x1,z1]=(()=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of o.q.p[0][0]){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}return[a,b,c,d]})();
  for(let x=Math.ceil(x0/.6)*.6;x<x1;x+=.6){let st=null;for(let z=z0;z<=z1+.01;z+=.1){const on=regAt(x,z)===o.ix&&z<=z1;if(on&&st===null)st=z;if((!on||z>z1-.05)&&st!==null){if(z-st>.2)paintQ(x,(st+z)/2,0,1,z-st,.02,.009,o.k==='wc'?'#BDB5A9':'#DCD6CB');st=null}}}
  for(let z=Math.ceil(z0/.6)*.6;z<z1;z+=.6){let st=null;for(let x=x0;x<=x1+.01;x+=.1){const on=regAt(x,z)===o.ix&&x<=x1;if(on&&st===null)st=x;if((!on||x>x1-.05)&&st!==null){if(x-st>.2)paintQ((st+x)/2,z,1,0,x-st,.02,.009,o.k==='wc'?'#BDB5A9':'#DCD6CB');st=null}}}}
 // ---------- 칸 종류 1차 ----------
 for(let k=0;k<N;k++){const r=reg[k];let c;if(r===-2)c=C.NONE;else if(r===-1)c=C.BLK;else{const o=REG[r];
   if(o.t==='corr')c=park?C.LANE:C.WALK;else if(o.t==='room'){if(o.c==='parking')c=sid[k]?C.STALL:C.BAND;else if(o.r.vd)c=C.BLK;else c=o.staff?C.STAFF:C.WALK}
   else c={stair:C.LINK,ev:C.LINK,esc:C.LINK,shaft:C.BLK}[o.k]||C.WALK}
  if(ramp[k])c=C.LANE;code[k]=c}
 // 주차 방 안 칸 아닌 곳: 작은 틈(기둥 줄 사이 등, 6 ㎡ 미만) = 막힘(설 데가 아님), 넓은 남은 곳(곡선 모서리) = 사람 길(맨 콘크리트)
 if(park){const seen=new Uint8Array(N),q=new Int32Array(N);for(let k=0;k<N;k++){if(seen[k]||code[k]!==C.BAND)continue;let h=0,t=0;q[t++]=k;seen[k]=1;while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!seen[nk]&&code[nk]===C.BAND){seen[nk]=1;q[t++]=nk}}}
   let wide=false;for(let m=0;m<t&&!wide;m++){const c=q[m],i=c%W,j=(c/W)|0;const KW=Math.round(.5/CS);let ok=i>=KW&&j>=KW&&i<W-KW&&j<H-KW;for(let b=-KW;b<=KW&&ok;b++)for(let a=-KW;a<=KW&&ok;a++)if(code[(j+b)*W+i+a]!==C.BAND&&!seen[(j+b)*W+i+a])ok=false;if(ok)wide=true}
   const v=(t*CS*CS<6||!wide)?C.BLK:C.WALK;for(let m=0;m<t;m++)code[q[m]]=v}}
 // ---------- 벽(구역 경계에서 자동) ----------
 const DOORS=F.doors.map(d=>Object.assign({},d,{used:false,kind:doorKind(d)}));{const opR=id=>!!(ROOM.get(id)&&ROOM.get(id).r.op)||(F.kind==='식품관'&&!!(PART.get(id)&&PART.get(id).open))/* 식품관 트인 승강기 홀도(12/13 — 옆 벽 끝을 문이 대신 잘라 문틀이 혼자 서던 것) */,opn=id=>id==='corridor'||opR(id)||!!(PART.get(id)&&PART.get(id).k==='esc');for(const d of DOORS)if(!d.skip&&(opR(d.a)||opR(d.b))&&opn(d.a)&&opn(d.b))d.skip='트인 매장 경계 — 문·문틀 없음(식품관 리모델링 12/12)'}/* 트인 매장(자료 op)과 복도·다른 트인 매장·에스컬레이터 사이 문 = 없음(옆 벽 조각 때문에 문틀만 혼자 서던 것 막음) */for(let i=0;i<DOORS.length;i++)for(let j=i+1;j<DOORS.length;j++){const a=DOORS[i],b=DOORS[j];if(a.skip||b.skip)continue;if(Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])<.05&&a.a===b.b&&a.b===b.a){(a.w>=b.w?b:a).skip='같은 자리 같은 문(자료에 두 번) — 넓은 쪽만'}}/* 같은 문이 두 번 그려져 카드 리더·판이 서로 문에 걸치던 것(B5 고침 12/11) */for(const d of DOORS){if(d.skip)continue;for(const id of [d.a,d.b]){const e=PART.get(id);if(!e||e.k!=='ev')continue;/* 승강기 문 = 승강로 앞벽 가운데(광수 12/11 20:49 — 문과 승강로가 어긋났음: 자료 문이 승강로 모서리에 걸침) */
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of e.q.p[0][0]){x0=Math.min(x0,q[0]);z0=Math.min(z0,q[1]);x1=Math.max(x1,q[0]);z1=Math.max(z1,q[1])}
  const fc=[[Math.abs(d.p[0]-x0),[x0,(z0+z1)/2],z1-z0,'x'],[Math.abs(d.p[0]-x1),[x1,(z0+z1)/2],z1-z0,'x'],[Math.abs(d.p[1]-z0),[(x0+x1)/2,z0],x1-x0,'z'],[Math.abs(d.p[1]-z1),[(x0+x1)/2,z1],x1-x0,'z']].sort((a,b)=>a[0]-b[0])[0];
  if(d.fixed13){d.evFace=fc[3];continue} // R13 E2 출입구 좌표는 승강기 중앙과 다르다.
  if(fc[0]<.3){d.p=[+fc[1][0].toFixed(3),+fc[1][1].toFixed(3)];d.w=Math.min(/화물|비상/.test(e.n)?1.8:1.1,fc[2]-.3);d.evFace=fc[3]}/* 문 폭 = 실제: 고객 1.1 m · 화물·비상 1.8 m */}}
 /* 화장실 입구(광수 12/12 06:31 '문이 없고 안쪽에 남녀 표시하고 넓고') — 남·여 입구 따로 폭 1.4 m(장애인·다목적 1.2 m 미닫이), 그림은 wcEntry가 그림. B2~B5·모든 층 같은 틀 */
 const WCIN=[],DOORHW=[];for(const d of DOORS){if(d.skip)continue;const w=[d.a,d.b].map(id=>PART.get(id)||ROOM.get(id)).find(o=>o&&(o.k==='wc'||(o.t==='room'&&(o.c==='wc'||/^수유실/.test(o.n||'')))));if(!w)continue;/* 방으로 된 화장실(식품관 여자 화장실 추가)·수유실도 문짝 + 그림판(광수 12/13 ⑤) */d.wc=w;d.wcSlide=/장애인|다목적/.test(w.n||'');d.w=Math.min(d.w,d.wcSlide?1.2:1.4)}
 /* 승강기 아닌 문이 승강로 벽에 걸치면(문 폭 일부가 승강로 앞으로 — B5 화물 EV 2 모서리) 승강로 밖으로 비켜 놓음 */
 {const EVB=[...PART.values()].filter(e=>e.k==='ev').map(e=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of e.q.p[0][0]){x0=Math.min(x0,q[0]);z0=Math.min(z0,q[1]);x1=Math.max(x1,q[0]);z1=Math.max(z1,q[1])}return{id:e.id,b:[x0,z0,x1,z1]}});
  for(const d of DOORS){if(d.skip||PART.get(d.a)&&PART.get(d.a).k==='ev'||PART.get(d.b)&&PART.get(d.b).k==='ev')continue;const h=d.w/2;
   for(const {b} of EVB){const [x0,z0,x1,z1]=b;
    if((Math.abs(d.p[0]-x0)<.05||Math.abs(d.p[0]-x1)<.05)&&d.p[1]+h>z0+.01&&d.p[1]-h<z1-.01&&!(d.p[1]>z0&&d.p[1]<z1&&false)){if(d.p[1]>z1-h&&d.p[1]>(z0+z1)/2)d.p=[d.p[0],+(z1+.1+h).toFixed(3)];else if(d.p[1]<z0+h)d.p=[d.p[0],+(z0-.1-h).toFixed(3)]}
    else if((Math.abs(d.p[1]-z0)<.05||Math.abs(d.p[1]-z1)<.05)&&d.p[0]+h>x0+.01&&d.p[0]-h<x1-.01){if(d.p[0]>x1-h&&d.p[0]>(x0+x1)/2)d.p=[+(x1+.1+h).toFixed(3),d.p[1]];else if(d.p[0]<x0+h)d.p=[+(x0-.1-h).toFixed(3),d.p[1]]}}}}
 function doorKind(d){if(d.ex)return 'fire';/* 비상구(평면 ex) — 2026-12-11 Duet2 B1 마켓 */const A_=PART.get(d.a)||ROOM.get(d.a),B_=PART.get(d.b)||ROOM.get(d.b);const ks=[A_,B_].filter(Boolean);
  if(ks.some(o=>o.k==='ev'))return 'ev';if(ks.some(o=>o.staff))return 'card';if(ks.some(o=>o.k==='stair'||o.k==='vest'))return 'fire';return 'open'}
 const WSEG=[],WALLQ=[];/* 벽 보기 심즈식(FLOORVIEW.walls, 2026-12-11 본계정): opt.walls면 벽 제 높이(바깥 F.h·안쪽 2.4 m) + 4방위 묶음 기록 — 낮추기는 floorview.js 셰이더 */const fvW=!!opt.walls&&nav3d&&!!(G.FLOORVIEW&&G.FLOORVIEW.wallCode),FVR=[],FVS=[],fvC=[(bx0+bx1)/2,(bz0+bz1)/2],fvCen=new Map();
 const fvCtr=r=>{const o=REG[r],key=o.core?'c'+o.core:'r'+r;if(fvCen.has(key))return fvCen.get(key);const pgs=o.core?REG.filter(q=>q.core===o.core).flatMap(q=>q.q.p):(o.r||o.q).p;let a=[1e9,1e9,-1e9,-1e9];for(const pg of pgs)for(const p of pg[0]){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}const v=[(a[0]+a[2])/2,(a[1]+a[3])/2,(a[2]-a[0])*(a[3]-a[1])];fvCen.set(key,v);return v};
 /* 바깥 법선: 둘레 벽 = 흙 쪽, 안쪽 칸막이 = 그 벽이 둘러싼 방·코어 가운데에서 바깥 쪽(둘 다 방이면 같은 코어는 코어 가운데, 아니면 작은 방) */
 const fvWall=(mx,mz,dx,dz,w)=>{let nx=-dz,nz=dx;const out=w.rA===-2||w.rB===-2;let c=fvC;if(!out){const eA=w.rA>0&&!isOpen(w.rA),eB=w.rB>0&&!isOpen(w.rB);if(eA&&eB){const a=fvCtr(w.rA),b=fvCtr(w.rB);c=REG[w.rA].core&&REG[w.rA].core===REG[w.rB].core?a:a[2]<=b[2]?a:b}else if(eA)c=fvCtr(w.rA);else if(eB)c=fvCtr(w.rB)}
  if(out?w.rB===-2:(mx-c[0])*nx+(mz-c[1])*nz<0){nx=-nx;nz=-nz}return{v:G.FLOORVIEW.wallCode(nx,nz,!out,mx,mz,fvC),h:Math.min(F.h,out?3.6:privW(w)?2.7:2.4)}};
 const fvEnd=(f,i0,mx,mz,dx,dz,L,t)=>{FVR.push(['solid',i0,A.solid.p.length/3,f.v]);FVS.push({x:mx,z:mz,dx,dz,L,t,v:f.v,h:f.h})};const WH=new Map();const hk=(x,z)=>Math.round(x/.3)+','+Math.round(z/.3);
 /* 거의 같은 자리(0.4 m 안·20° 안)에 이미 벽이 있으면 안 세움 — 두 경계가 살짝 어긋나 벽이 두 겹으로 서던 것(램프 둥근 벽 옆, 벽검사 12/12) */const WNR=opt.wnr||.16,WNA=opt.wnr?.35:.2;let RI=-1;/* 지금 그리는 고리 번호 — 같은 고리(곡선 이웃 조각)끼리는 안 봄 */const wallNear=(x,z,dx,dz)=>{const i=Math.round(x/.3),j=Math.round(z/.3);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const l=WH.get((i+a)+','+(j+b));if(l)for(const w of l)if((WNR<=.16||w[4]!==RI)&&Math.hypot(w[0]-x,w[1]-z)<WNR&&Math.abs(w[2]*dz-w[3]*dx)<WNA)return true}return false};
 // R13 남녀 경계·가림벽·기구는 wc13에서 한 번만 그린다. 길찾기 격자는 좌표를 유지한다.
 const wcRoom13=i=>i>=0&&(REG[i].k==='wc'||/^직원 화장실\(/.test(REG[i].n||'')||REG[i].id==='B1-11');
 const EDG=[];const rings=[];for(const pg of F.plate)for(const r of pg)rings.push(r);for(const pg of F.corr.p)for(const r of pg)rings.push(r);for(const o of REG)if(o.t!=='corr')for(const pg of (o.r||o.q).p)for(const r of pg)rings.push(r);
 for(const r of rings)for(let k=0;k<r.length;k++){RI=r;const a=r[k],b=r[(k+1)%r.length];const dx0=b[0]-a[0],dz0=b[1]-a[1],L=Math.hypot(dx0,dz0);if(L<.05)continue;const dx=dx0/L,dz=dz0/L,nx=-dz,nz=dx;
  const n=Math.max(1,Math.ceil(L/.5)),pl=L/n;let run=null;const runs=[];let rr=null;
  for(let s=0;s<n;s++){const u=(s+.5)*pl,mx=a[0]+dx*u,mz=a[1]+dz*u;const rA=regAt(mx+nx*.3,mz+nz*.3),rB=regAt(mx-nx*.3,mz-nz*.3);
   let need=!(rA===rB||(isOpen(rA)&&isOpen(rB))||(rA===-2&&rB===-2)||escEnd(rA,rB,dx,dz)||escHallLobby(rA,rB));if(need&&F.n==='B1'&&wcRoom13(rA)&&wcRoom13(rB))need=false;if(need&&wallNear(mx,mz,dx,dz))need=false;const es_=need&&escSide(rA,rB,dx,dz);if(es_==='end'){need=false;rr=null}else if(es_){need=false;if(rr&&Math.abs(rr.u1-(u-pl/2))<1e-6)rr.u1=u+pl/2;else ESCRAIL.push(rr={a,dx,dz,u0:u-pl/2,u1:u+pl/2})}else rr=null;
   let side=0,t=TW;if(rA===-2||rB===-2){t=TWO;side=rA===-2?1:-1}else{const pa=prio(rA),pb=prio(rB);const cw=r=>{if(r<0)return false;const o=REG[r];return o.t==='core'&&!o.open&&(o.k==='vest'||o.k==='wc')};/* 식품관: 코어 부속실·화장실 ↔ 코어 밖 방·복도 벽도 계단실 벽처럼 두꺼운 벽을 코어 쪽으로 — 얇은 칸막이(0.1)와 계단실 벽(두께)이 한 줄에서 만나 벽이 한 번 꺾여 보였음(광수 12/13 05:59 ⑭ '쭉 일자로') */if(F.kind==='식품관'&&rA>=0&&rB>=0&&cw(rA)!==cw(rB)&&REG[cw(rA)?rB:rA].t!=='core'){side=cw(rA)?1:-1}else if(pa>=2&&pb>=2)t=.1;else if(pa>pb)side=-1;else if(pb>pa)side=1}
   if(need&&F.n==='B1'&&(wcRoom13(rA)||wcRoom13(rB))){
    // 화물 복도 폭을 보존한다. 북쪽 손님 화장실과 직원 화장실은 기존 벽체가 기구 안으로 들어오지 않게 한다.
    const room=REG[wcRoom13(rA)?rA:rB];
    t=.1;side=0;
    if(room.id==='B1-11'&&Math.abs(dx)>.9&&mz<-39)side=nz>0?1:-1;
   }
   if(need&&seDining(rA,rB)){
    // 북·서쪽 얇은 벽은 경계에, 동쪽 두꺼운 벽은 부속실 유효 폭 바깥쪽으로.
    const east=Math.abs(nx)>.99 && Math.abs(mx-350.2)<.01;
    side=east?Math.sign(nx):0;t=east?.2:.1;
   }
   if(need){const key=hk(mx,mz);(WH.get(key)||WH.set(key,[]).get(key)).push([mx,mz,dx,dz,r]);if(run&&run.side===side&&run.t===t)run.u1=u+pl/2;else{run={u0:u-pl/2,u1:u+pl/2,side,t,rA,rB};runs.push(run)}}else run=null}
  if(runs.length)EDG.push({a,dx,dz,nx,nz,L,runs})}
 /* ===== 문 자르기 매크로(광수 12/12 21:49·21:51 '벽이 문을 막고 있어 · 라인이 이상해' — 모든 층 공용) =====
   ① 문마다 가장 맞는 경계 한 줄(문 가운데에서 가장 가깝고 문이 그 변 위에 놓인 것)을 골라 문 방향을 정하고 문을 그 변 위로
   ② 문이 T자 꼭짓점에 걸쳐 다른 벽이 문 폭을 가로지르면, 같은 두 방(a·b) 경계 위에서 1.6 m 안으로 문을 비켜 놓음(평면 자료는 그대로, 그리기만) · 같은 줄에서 겹친 두 문도
   ③ 문 폭(+문틀 0.05) × 앞뒤 0.5 m 상자 안을 지나는 모든 벽 조각(곡선 이웃 조각 포함)을 같이 자름 — 검사 66·67(tools/dept_wall_check.js) */
 if(opt.dbgEdges)opt.dbgEdges.push(...EDG.map(E=>({a:E.a,dx:E.dx,dz:E.dz,L:E.L,runs:E.runs.map(w=>({u0:w.u0,u1:w.u1,side:w.side,t:w.t,rA:w.rA>=0?(REG[w.rA].n||REG[w.rA].id):w.rA,rB:w.rB>=0?(REG[w.rB].n||REG[w.rB].id):w.rB}))})));
 const DSHIFT=[];const rid=ix=>ix>=0&&REG[ix]?(REG[ix].t==='corr'?'corridor':REG[ix].id):null;
 const runLine=(E,w,u)=>{const o=w.side*w.t/2;return[E.a[0]+E.dx*u+E.nx*o,E.a[1]+E.dz*u+E.nz*o]};
 /* 벽 가운데 줄이 문 상자(문 폭 반 hw · 앞뒤 D)를 지나는 run 안 구간 [u0,u1] — 없으면 null */
 const boxClip=(E,w,cx,cz,ux,uz,hw,D)=>{const p0=runLine(E,w,w.u0);const vx=-uz,vz=ux;const L_=w.u1-w.u0;const qa=(p0[0]-cx)*ux+(p0[1]-cz)*uz,qb=(p0[0]-cx)*vx+(p0[1]-cz)*vz,da=E.dx*ux+E.dz*uz,db=E.dx*vx+E.dz*vz;let t0=0,t1=L_;
  for(const [q,dd,lim] of [[qa,da,hw],[qb,db,D]]){if(Math.abs(dd)<1e-9){if(Math.abs(q)>lim)return null;continue}let a_=(-lim-q)/dd,b_=(lim-q)/dd;if(a_>b_){const t_=a_;a_=b_;b_=t_}t0=Math.max(t0,a_);t1=Math.min(t1,b_);if(t0>=t1)return null}return[w.u0+t0,w.u0+t1]};
 for(const d of DOORS){if(d.b==='outside'&&F.y<0||d.skip)continue;let best=null,bs=1e9;
  let last=null;for(const E of EDG){const px=d.p[0]-E.a[0],pz=d.p[1]-E.a[1];const off=px*E.nx+pz*E.nz,s_=px*E.dx+pz*E.dz;if(Math.abs(off)>.45)continue;
   for(const w of E.runs){if(s_<w.u0-d.w/2||s_>w.u1+d.w/2)continue;last=E;const sc=Math.abs(off)+2*Math.max(0,w.u0-s_,s_-w.u1)+(E.L<d.w*.75?.5:0)/* 문보다 많이 짧은 꺾임 변은 뒤로 */;if(sc<bs-.05||(sc<bs+.05&&best&&Math.abs(E.dx*best.dx+E.dz*best.dz)<.9)){bs=Math.min(bs,sc);best=E}}}/* 비슷하면(꼭짓점 문) 예전처럼 마지막 변 */
  if(!best)continue;const E=best;
  {const k1=at(d.p[0]+E.nx*.6,d.p[1]+E.nz*.6),k2=at(d.p[0]-E.nx*.6,d.p[1]-E.nz*.6);if((k1>=0&&(sid[k1]||islM[k1]))||(k2>=0&&(sid[k2]||islM[k2]))){d.skip='주차 칸·빗금 섬 쪽으로 난 문 — 안 뚫음(다른 문 있음)';continue}}
  d.used=true;d.p0=d.p.slice();d.dirOld=[last.dx,last.dz];{const sg=last&&(last.dx*E.dx+last.dz*E.dz)<0?-1:1;d.dir=[E.dx*sg,E.dz*sg]}/* 방향 부호는 예전(마지막으로 맞은 변)과 같게 — 버튼·손잡이 쪽 그대로 */d._E=E;{const px=d.p[0]-E.a[0],pz=d.p[1]-E.a[1],off=px*E.nx+pz*E.nz;if(Math.abs(off)>.02)d.p=[+(d.p[0]-E.nx*off).toFixed(3),+(d.p[1]-E.nz*off).toFixed(3)]}/* 문 줄을 그 변 위로(곡선 변에서 떠 있던 문) */}
 const crossHits=(d,cx,cz)=>{const [ux,uz]=d.dir;const out=[];for(const E of EDG){if(E===d._E||Math.abs(E.dx*ux+E.dz*uz)>.6)continue;for(const w of E.runs){const c=boxClip(E,w,cx,cz,ux,uz,d.w/2+.05,.45);if(!c)continue;const m=runLine(E,w,(c[0]+c[1])/2);out.push({uc:(m[0]-cx)*ux+(m[1]-cz)*uz,t:w.t})}}return out};
 const pairOK=(d,cx,cz)=>{const [ux,uz]=d.dir,vx=-uz,vz=ux;const want=new Set([d.a,d.b]);for(let u=-d.w/2;u<=d.w/2+1e-6;u+=d.w/6){const A_=rid(regAt(cx+ux*u+vx*.35,cz+uz*u+vz*.35)),B_=rid(regAt(cx+ux*u-vx*.35,cz+uz*u-vz*.35));if(!(want.has(A_)&&want.has(B_)&&A_!==B_))return false}return true};
 const doorFree=(d,cx,cz)=>!DOORS.some(e=>e!==d&&!e.skip&&e.used&&Math.hypot(e.p[0]-cx,e.p[1]-cz)<(e.w+d.w)/2+.2);
 /* 문 자리 바로잡기: 문이 그 변보다 넓거나(짧은 꺾임 변 위), 변 끝을 넘거나, 다른 벽이 문 폭을 가로지르면 → 같은 두 방(a·b) 사이 곧은 벽 줄 위, 문이 다 들어가는 가장 가까운 자리(2 m 안)로 */
 for(const d of DOORS){if(!d.used||d.skip||d.kind==='ev'||d.evFace)continue;const E0=d._E;const s0=(d.p[0]-E0.a[0])*E0.dx+(d.p[1]-E0.a[1])*E0.dz;const w0=E0.runs.find(w=>s0>=w.u0-.01&&s0<=w.u1+.01);
  const bad=!w0||s0-d.w/2<w0.u0-.05||s0+d.w/2>w0.u1+.05||crossHits(d,d.p[0],d.p[1]).length;if(!bad)continue;const want=new Set([d.a,d.b]);let bestP=null,bd=2.0;
  for(const E of EDG){for(const w of E.runs){if(!(want.has(rid(w.rA))&&want.has(rid(w.rB))&&rid(w.rA)!==rid(w.rB)))continue;const lo=w.u0+d.w/2+.1+w.t/2,hi=w.u1-d.w/2-.1-w.t/2;if(lo>hi)continue;
    const s_=Math.max(lo,Math.min(hi,(d.p[0]-E.a[0])*E.dx+(d.p[1]-E.a[1])*E.dz));const q=[E.a[0]+E.dx*s_,E.a[1]+E.dz*s_];const dd=Math.hypot(q[0]-d.p[0],q[1]-d.p[1])+(Math.abs(E.dx*d.dir[0]+E.dz*d.dir[1])<.9?1:0)/* 문 방향이 바뀌는 자리는 1 m 벌점 — 같은 벽 줄을 먼저 */;if(dd>=bd)continue;
    const dd_={dir:[E.dx,E.dz],_E:E,w:d.w,a:d.a,b:d.b};if(crossHits(dd_,q[0],q[1]).length||!doorFree(d,q[0],q[1]))continue;bd=dd;bestP={q,E}}}
  if(!bestP){/* 바로잡을 자리가 없음(평면 자료 확인 필요) — 예전 자르기 그대로 */d.legacy=1;if(IS1F&&d.kind==='fire'&&!d.wide1){d.w=+(d.w+.1).toFixed(2);d.wide1=1}/* 1층 둥근 바깥벽 위 문(변 꼭짓점에 걸침): 문틀·자르기 모두 0.1 m 넓게 — 꺾인 두 조각 끝이 문 폭을 0.01 m 좁혀 사람 길 1.8 m가 끊겼음(피난 출구(공원 쪽) 바깥 문, 본계정 12/13) */d.p=d.p0;d.dir=d.dirOld;DSHIFT.push({a:d.a,b:d.b,from:d.p0,to:d.p0,by:0,why:'바로잡을 자리 없음 — 평면 확인 필요'})}
  if(bestP){const o=d.p.slice(),E=bestP.E;d.p=[+bestP.q[0].toFixed(3),+bestP.q[1].toFixed(3)];const sg=(d.dir[0]*E.dx+d.dir[1]*E.dz)<0?-1:1;d.dir=[E.dx*sg,E.dz*sg];d._E=E;DSHIFT.push({a:d.a,b:d.b,from:o,to:d.p,by:+Math.hypot(d.p[0]-o[0],d.p[1]-o[1]).toFixed(2),why:'문 폭이 벽 줄 밖·T자 걸침'})}}
 for(const d of DOORS){if(!d.used||d.skip)continue;for(const e of DOORS){if(e===d||!e.used||e.skip||e.w>d.w||(e.w===d.w&&DOORS.indexOf(e)<DOORS.indexOf(d)))continue;const [ux,uz]=d.dir;if(Math.abs(e.dir[0]*ux+e.dir[1]*uz)<.99)continue;const px=e.p[0]-d.p[0],pz=e.p[1]-d.p[1];if(Math.abs(-uz*px+ux*pz)>.1)continue;const al=px*ux+pz*uz,need=(d.w+e.w)/2+.3;if(Math.abs(al)>=need)continue;
   for(const sg of (al>=0?[1,-1]:[-1,1])){const c=sg*need-al;const cx=e.p[0]+ux*c,cz=e.p[1]+uz*c;if(Math.abs(c)<=1.6&&!crossHits(e,cx,cz).length&&pairOK(e,cx,cz)){const o=e.p.slice();e.p=[+cx.toFixed(3),+cz.toFixed(3)];DSHIFT.push({a:e.a,b:e.b,from:o,to:e.p,by:+c.toFixed(2),why:'겹친 문'});break}}}}
 /* 트인 문(kind open)의 한쪽 끝에 벽이 없으면(경계가 거기서 트임) 문틀 없이 트인 입구로 — 혼자 선 문틀 0(검사 67) */
 {const onWall=(px,pz)=>{for(const E of EDG)for(const w of E.runs)for(const g of [[w.u0,w.u1]]){const um=(g[0]+g[1])/2,c=runLine(E,w,um),vx=px-c[0],vz=pz-c[1];if(Math.abs(vx*E.dx+vz*E.dz)<=(g[1]-g[0])/2+.05&&Math.abs(-vx*E.dz+vz*E.dx)<=w.t/2+.1)return true}return false};
  for(const d of DOORS){if(!d.used||d.skip||d.kind!=='open'||d.wc)continue;const [ux,uz]=d.dir;const vx=-uz,vz=ux,want=new Set([d.a,d.b]);for(const sg of [-1,1]){const ex=d.p[0]+ux*(d.w/2+.15)*sg,ez=d.p[1]+uz*(d.w/2+.15)*sg;if(onWall(ex,ez))continue;/* 그 끝 너머가 같은 두 방 사이 트인 경계일 때만(곡선 끝에서 잘못 트지 않게) */const fx=d.p[0]+ux*(d.w/2+.4)*sg,fz=d.p[1]+uz*(d.w/2+.4)*sg,A_=rid(regAt(fx+vx*.35,fz+vz*.35)),B_=rid(regAt(fx-vx*.35,fz-vz*.35));if(A_!==B_&&want.has(A_)&&want.has(B_)&&!onWall(fx,fz)){/* 트인 입구로(자리 그대로, 문틀·문턱·벽 자르기 없음 — 건널목·길 연결은 그대로). 손님 홀·로비 입구(유리 자동문 자리, 검사 60)는 예외 — 문 그대로 두고 평면 확인 목록 */const hallDoor=[d.a,d.b].some(id=>{const o=PART.get(id)||ROOM.get(id);return o&&((o.k==='hall')||(o.t==='room'&&o.c==='lobby'))});if(hallDoor){DSHIFT.push({a:d.a,b:d.b,from:d.p,to:d.p,by:0,why:'홀 입구 한쪽이 트인 경계 — 평면 확인 필요'});break}{const o_=d.p.slice();for(let c=0;c<=2.0001;c+=.05){const cx=d.p[0]+ux*c*sg,cz=d.p[1]+uz*c*sg;let free=true;for(const u of [-.4,0,.4])if(onWall(cx+ux*u,cz+uz*u))free=false;const A2=rid(regAt(cx+vx*.35,cz+vz*.35)),B2=rid(regAt(cx-vx*.35,cz-vz*.35));if(free&&A2!==B2&&want.has(A2)&&want.has(B2)){d.p=[+cx.toFixed(3),+cz.toFixed(3)];break}}d.openWay=1;DSHIFT.push({a:d.a,b:d.b,from:o_,to:d.p,by:+Math.hypot(d.p[0]-o_[0],d.p[1]-o_[1]).toFixed(2),why:'트인 경계에 걸친 트인 문 → 문틀 없는 입구(가운데를 트인 쪽으로)'})}break}}}}
 const UD=DOORS.filter(d=>d.used&&!d.skip&&!d.openWay);/* 트인 입구는 벽을 자르지 않음 */
 for(const E of EDG){const {a,dx,dz}=E;for(const w of E.runs){let segs=[[w.u0,w.u1,0,0]];const cuts=[];
   for(const d of UD){const [ux,uz]=d.dir;const col_=Math.abs(dx*ux+dz*uz)>.999;let c;
    if(d.legacy){const px=d.p[0]-a[0],pz=d.p[1]-a[1];const off=px*E.nx+pz*E.nz,s_=px*dx+pz*dz;if(Math.abs(off)>.45||s_<w.u0-d.w/2||s_>w.u1+d.w/2)continue;c=[s_-d.w/2,s_+d.w/2];cuts.push([Math.max(c[0],w.u0),Math.min(c[1],w.u1)])}
    else if(E===d._E){const s_=(d.p[0]-a[0])*dx+(d.p[1]-a[1])*dz;c=[s_-d.w/2,s_+d.w/2];if(c[1]<=w.u0||c[0]>=w.u1)continue}
    else{if(Math.abs(dx*ux+dz*uz)<.5){/* 승강기 문 앞을 가로지르는 얇은 칸막이(0.1 m, 손님 공간끼리)는 문 앞 1.2 m만 끊음 — 승강로가 칸막이에 걸친 평면(B1·B2 S 고객 EV 2) */if(d.kind!=='ev'||w.t>.1)continue;c=boxClip(E,w,d.p[0],d.p[1],ux,uz,d.w/2+.05,1.2);if(!c)continue}else{/* 직각 가까운 벽(승강로·칸막이)은 자르지 않음 — 걸친 문은 위에서 비켜 놓음 */c=boxClip(E,w,d.p[0],d.p[1],ux,uz,d.w/2+(col_?0:.05),col_?.3:.5);if(!c)continue}}
    const c0=c[0],c1=c[1];if(!d.legacy&&(E===d._E||col_))cuts.push([Math.max(c0,w.u0),Math.min(c1,w.u1)]);const ns=[];for(const g of segs){if(c1<=g[0]||c0>=g[1]){ns.push(g);continue}if(c0>g[0])ns.push([g[0],c0,g[2],1]);if(c1<g[1])ns.push([c1,g[1],1,g[3]])}segs=ns}
   w.segs=segs;w.cuts=cuts}}
 /* ===== 벽 이음 매크로(광수 12/12 21:51 '벽이 라인이 이상하잖아' — 모든 층 공용) =====
   곡선 경계는 짧은 곧은 조각을 잇는데, 조각마다 상자를 따로 세우면 꺾이는 곳 바깥은 홈, 안쪽은 튀어나옴, 두께·쪽이 바뀌는 곳은 턱이 생김.
   → 끝이 맞닿은 두 조각(문으로 자른 끝 빼고, 그 점에 딱 둘, 사이 각 75° 아래)은 긴 면 선끼리 만나는 점까지 모서리를 밀고 당김(꺾음 맞춤).
     맞춤이 너무 멀면(0.6 m·조각 45% 넘음) 또는 나란한데 쪽이 다른 턱이면 두 끝면을 잇는 메움 조각(JFILL)을 세움. 검사 68 */
 const JFILL=[];{const PCS=[];
  for(const E of EDG)for(const w of E.runs)for(const g of w.segs){if(g[1]-g[0]<.03)continue;const um=(g[0]+g[1])/2,c=runLine(E,w,um);g.m=[0,0,0,0];PCS.push({E,w,g,c,d:[E.dx,E.dz],h:(g[1]-g[0])/2,t:w.t,L:g[1]-g[0],b:[[E.a[0]+E.dx*g[0],E.a[1]+E.dz*g[0]],[E.a[0]+E.dx*g[1],E.a[1]+E.dz*g[1]]]})}
  /* 겹친 벽 토막 없앰: 다른 벽 조각 몸통 안에 통째로 든 짧은 조각(같은 방향 5° 안, 두께 같거나 얇음) — 평면 꼭짓점 어긋남으로 생긴 0.1 m대 토막이 이음 맞춤을 막았음(1층 269.55,13.52, 본계정 12/13) */
  if(IS1F)for(let i=PCS.length-1;i>=0;i--){const p=PCS[i];if(p.L>.5)continue;const inB=(q,x,z,et)=>{const vx=x-q.c[0],vz=z-q.c[1];return Math.abs(vx*q.d[0]+vz*q.d[1])<=q.h+.01&&Math.abs(-vx*q.d[1]+vz*q.d[0])<=q.t/2-et+.01};
   const q=PCS.find(q=>q!==p&&q.L>p.L&&q.t>=p.t-.001&&Math.abs(q.d[0]*p.d[0]+q.d[1]*p.d[1])>.996&&[-p.h,p.h].every(u=>[-p.t/2,p.t/2].every(v=>inB(q,p.c[0]+p.d[0]*u-p.d[1]*v,p.c[1]+p.d[1]*u+p.d[0]*v,0))));
   if(q){p.g[1]=p.g[0];PCS.splice(i,1)}}
  const JH=new Map(),jk=(x,z)=>Math.round(x/.1)+','+Math.round(z/.1);
  PCS.forEach((p,i)=>{for(const e of [0,1]){if(p.g[2+e])continue;/* 문으로 자른 끝 */const k=jk(p.b[e][0],p.b[e][1]);(JH.get(k)||JH.set(k,[]).get(k)).push([i,e])}});
  const ends=(x,z)=>{const i0=Math.round(x/.1),j0=Math.round(z/.1),r=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=JH.get((i0+a)+','+(j0+b));if(l)for(const q of l){const P=PCS[q[0]].b[q[1]];if(Math.hypot(P[0]-x,P[1]-z)<.06)r.push(q)}}return r};
  const TST=[];const done=new Set();const corner=(p,e,v)=>{const n=[-p.d[1],p.d[0]],u=(e?p.h:-p.h)+p.g.m[e*2+(v>0?1:0)];return[p.c[0]+p.d[0]*u+n[0]*v,p.c[1]+p.d[1]*u+n[1]*v]};
  for(let i=0;i<PCS.length;i++)for(const e of [0,1]){const p=PCS[i];if(p.g[2+e])continue;let L_=ends(p.b[e][0],p.b[e][1]);if((IS1F||F.n==='B1')&&L_.length===3){/* 1층만(다른 층 벽 그대로 — 지하1층에 새 어긋남이 생겨 12/13 1층만) *//* 세 끝 모임(둥근 벽 이음 + T자 칸막이): 가장 곧게 이어지는 두 끝만 맞춤, 남은 하나 = T자 토막(아래 TST에서 둥근 벽 속으로 넣음) — 본계정 12/13 */const into=q=>{const P=PCS[q[0]];return q[1]?P.d:[-P.d[0],-P.d[1]]};let bs=null;for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const A=into(L_[a]),B=into(L_[b]);const sc=-(A[0]*B[0]+A[1]*B[1]);if(!bs||sc>bs.sc)bs={sc,a,b}}
    if(bs.sc>(IS1F?.94:.995)/* 지하1층은 곧게 한 줄로 이어지는 두 끝(직원 화장실 쐐기 끝 12/13)만 — 꺾인 이음은 그대로 */){const t3=L_[3-bs.a-bs.b];const pr=[L_[bs.a],L_[bs.b]];const k3=t3[0]+'_'+t3[1];if(!TST.some(x=>x.k===k3))TST.push({k:k3,q:t3,pr});L_=pr;if(!L_.some(q=>q[0]===i&&q[1]===e))continue}}if(L_.length!==2)continue;const [qi,f]=L_[0][0]===i&&L_[0][1]===e?L_[1]:L_[0];if(qi===i)continue;const key=Math.min(i,qi)+'_'+Math.max(i,qi);if(done.has(key))continue;done.add(key);const q=PCS[qi];
   const cr=p.d[0]*q.d[1]-p.d[1]*q.d[0],dt=p.d[0]*q.d[0]+p.d[1]*q.d[1];/* 직각 이음(ㄱ자 모서리)도 같은 법으로 맞춤 — 꺾인 턱 옆 틈(램프 둥근 벽 이음) 없앰 */
   const np=[-p.d[1],p.d[0]],nq=[-q.d[1],q.d[0]],sg=(np[0]*nq[0]+np[1]*nq[1])>=0?1:-1;let ok=Math.abs(cr)>.03;const mm=[];
   if(ok)for(const v of [-p.t/2,p.t/2]){const vq=sg*(v>0?q.t/2:-q.t/2);const A0=[p.c[0]+np[0]*v,p.c[1]+np[1]*v],B0=[q.c[0]+nq[0]*vq,q.c[1]+nq[1]*vq];/* A0+d1 s = B0+d2 r */const rx=B0[0]-A0[0],rz=B0[1]-A0[1];const s=(rx*q.d[1]-rz*q.d[0])/cr,r=(rx*p.d[1]-rz*p.d[0])/cr;
    const mp=s-(e?p.h:-p.h),mq=r-(f?q.h:-q.h);if(Math.abs(mp)>Math.min(.6,.45*p.L)||Math.abs(mq)>Math.min(.6,.45*q.L)){ok=false;break}mm.push([e*2+(v>0?1:0),mp,f*2+(vq>0?1:0),mq])}
   if(ok){for(const [ip,mp,iq,mq] of mm){p.g.m[ip]=mp;q.g.m[iq]=mq}p.g['n'+e]=1;q.g['n'+f]=1}
   else{/* 메움: 두 끝면 모서리 4개의 볼록 껍질 */const pts=[corner(p,e,-p.t/2),corner(p,e,p.t/2),corner(q,f,-q.t/2),corner(q,f,q.t/2)];let far=0;for(const a of pts)for(const b of pts)far=Math.max(far,Math.hypot(a[0]-b[0],a[1]-b[1]));if(far>.05&&far<1.2)JFILL.push({pts,t:Math.max(p.t,q.t),w:p.w,c:p.c,d:p.d})}}
  /* T자 토막: 끝을 0.09 m 늘려 둥근 벽 속으로(끝점이 이음점에서 떨어짐), 끝면 두 모서리는 둥근 벽 가운데 줄까지 당김 — 안 보이게 묻힘 */
  for(const T_ of TST){const c=PCS[T_.q[0]],e=T_.q[1],g=c.g;const ext=.09;if(e)g[1]+=ext;else g[0]-=ext;const um=(g[0]+g[1])/2;c.c=runLine(c.E,c.w,um);c.h=(g[1]-g[0])/2;c.L=g[1]-g[0];c.b=[[c.E.a[0]+c.E.dx*g[0],c.E.a[1]+c.E.dz*g[0]],[c.E.a[0]+c.E.dx*g[1],c.E.a[1]+c.E.dz*g[1]]];
   const n=[-c.d[1],c.d[0]],u0=e?c.h:-c.h;for(const v of [-c.t/2,c.t/2]){const A0=[c.c[0]+n[0]*v,c.c[1]+n[1]*v];let best=null;for(const pq of T_.pr){const P=PCS[pq[0]];const cr=c.d[0]*P.d[1]-c.d[1]*P.d[0];if(Math.abs(cr)<.05)continue;const rx=P.c[0]-A0[0],rz=P.c[1]-A0[1];const s_=(rx*P.d[1]-rz*P.d[0])/cr,r_=(rx*c.d[1]-rz*c.d[0])/cr;if(Math.abs(r_)>P.h+.06)continue;if(!best||Math.abs(s_-u0)<Math.abs(best-u0))best=s_}
    if(best!==null&&Math.abs(best-u0)<.3)g.m[e*2+(v>0?1:0)]=best-u0}g['n'+e]=1}}
 const wFaceTid=ri=>{if(!park||ri<0)return park?2:0;const o=REG[ri];if(!o)return 2;if((o.t==='core'&&o.k==='wc')||(o.t==='room'&&o.c==='wc'))return 4;if((o.t==='room'&&o.c==='lobby')||(o.t==='core'&&o.k==='hall'))return 3;return 2};
 for(const E of EDG){const {a,dx,dz,nx,nz}=E;for(const w of E.runs){const cuts=w.cuts,segs=w.segs;const wSideTid=park?[wFaceTid(w.rB),2,wFaceTid(w.rA),2]:null;
   for(const g of segs){const u0=g[0],u1=g[1];if(u1-u0<.03)continue;const um=(u0+u1)/2,mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;
    const gm=g.m||[0,0,0,0];WSEG.push([mx,mz,dx,dz,u1-u0,w.t,+gm[0].toFixed(3),+gm[1].toFixed(3),+gm[2].toFixed(3),+gm[3].toFixed(3),fvW||privW(w)?2.7:WALLH]);{const hl=(u1-u0)/2,hw2=w.t/2,nx2=-dz,nz2=dx;shQ([[mx-dx*hl-nx2*hw2,mz-dz*hl-nz2*hw2],[mx+dx*hl-nx2*hw2,mz+dz*hl-nz2*hw2],[mx+dx*hl+nx2*hw2,mz+dz*hl+nz2*hw2],[mx-dx*hl+nx2*hw2,mz-dz*hl+nz2*hw2]],park?Math.min(privW(w)?PRIVH:2.2,2.2):WALLH,park?.2:.22,1)}for(const sg_ of [1,-1]){const nx_=-dz*sg_,nz_=dx*sg_;aoQ(mx+nx_*w.t/2,mz+nz_*w.t/2,dx*sg_,dz*sg_,u1-u0,park?.42:.4,park?.22:.34)}const wc=fin(w.t>TW?COL.wallO:COL.wall,'벽');const fvg=fvW?fvWall(mx,mz,dx,dz,w):null,WHL=fvg?fvg.h:privW(w)?PRIVH:WALLH,fv0=A.solid.p.length/3;if(park){/* 주차층(직접·발렛): 벽 한 상자(면별 실사진 tid: 주차 t08·로비 t10·화장실 t11) + 양면 띠(차콜 걸레받이 0.15·층 색 0.3) */obox(mx,mz,dx,dz,u1-u0,w.t,0,WHL,wc,{top:fin(COL.wallTop,'윗면'),sideTid:wSideTid,ext:(g[2]||g[3])?0:CS/2,m:gm,noE0:g.n0,noE1:g.n1});for(const sg_ of [1,-1]){if((sg_>0?w.rA:w.rB)===-2)continue;/* 땅 쪽 면엔 띠 안 칠함(안 보임) */const ox=-dz*sg_,oz=dx*sg_,cx_=mx+ox*(w.t/2+.004),cz_=mz+oz*(w.t/2+.004),hl=(u1-u0)/2,b0=sg_>0?gm[1]:gm[0],b1=sg_>0?gm[3]:gm[2];const Q=(u,y)=>V3(cx_+dx*u,y,cz_+dz*u);face(A.solid,[Q(-hl+b0,0),Q(hl+b1,0),Q(hl+b1,.15),Q(-hl+b0,.15)],[ox,0,oz],fin(PAL.charcoal,'벽'));face(A.solid,[Q(-hl+b0,.15),Q(hl+b1,.15),Q(hl+b1,.45),Q(-hl+b0,.45)],[ox,0,oz],fin(FLOORC[F.n]||PAL.greige,'벽'))}}else if(park){obox(mx,mz,dx,dz,u1-u0,w.t,0,.15,fin(PAL.charcoal,'벽'),{ext:(g[2]||g[3])?0:CS/2,noTop:1});obox(mx,mz,dx,dz,u1-u0,w.t,.15,.3,fin(FLOORC[F.n]||PAL.greige,'벽'),{blk:false,noTop:1});obox(mx,mz,dx,dz,u1-u0,w.t,.45,WHL-.45,wc,{top:fin(COL.wallTop,'윗면'),blk:false})}/* 차콜 걸레받이 0.15 + 층 색 띠 0.3 + 아이보리(기준서 2판 3-2) */else if(IS1F&&!fvg&&L1.wall(HX(),{mx,mz,dx,dz,L:u1-u0,t:w.t,rA:w.rA,rB:w.rB,h:WHL,ext:(g[2]||g[3])?0:CS/2})){/* 1층 바깥 쪽 손님 벽 = 진열 유리(dept_1f.js) */}else if(!fvg)WALLQ.push([mx,mz,dx,dz,u1-u0,w.t,WHL,wc,(g[2]||g[3])?0:CS/2,gm,g.n0,g.n1]);/* 벽 보기 안 켠 층: 다 모은 뒤 그림(다른 벽 몸통에 묻힌 끝면은 뺌 — 아래 MK('벽') 앞) */else obox(mx,mz,dx,dz,u1-u0,w.t,0,WHL,wc,{top:fin(COL.wallTop,'윗면'),ext:(g[2]||g[3])?0:CS/2,m:gm,noE0:g.n0,noE1:g.n1});if(fvg)fvEnd(fvg,fv0,mx,mz,dx,dz,u1-u0,w.t)}
   /* 가림 벽(화장실·수유실·손질실·매장↔직원 구역, 낮은 벽 층에서도 2.7 m) 문 위 인방 — 문 위가 빈 홈으로 보이지 않게 */if(!fvW&&!park&&privW(w))for(const [c0,c1] of cuts){if(c1-c0<.05)continue;const um=(c0+c1)/2,mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;obox(mx,mz,dx,dz,c1-c0,w.t,2.35,PRIVH-2.35,fin(w.t>TW?COL.wallO:COL.wall,'벽'),{top:fin(COL.wallTop,'윗면'),blk:false})}
    /* 문 위 인방(벽 제 높이일 때 문 2.35 m 위를 막음, 같은 묶음) */if(fvW)for(const [c0,c1] of cuts){if(c1-c0<.05)continue;const um=(c0+c1)/2,mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;const fvg=fvWall(mx,mz,dx,dz,w);FVS.push({x:mx,z:mz,dx,dz,L:c1-c0,t:w.t,v:fvg.v,h:Math.max(fvg.h,2.4),ya:2.3})/* 문 위 표지(유도등·층 표시)도 그 벽과 같이 — 문틀은 그대로 */;if(fvg.h-2.35<.1)continue;const fv0=A.solid.p.length/3;obox(mx,mz,dx,dz,c1-c0,w.t,2.35,fvg.h-2.35,fin(w.t>TW?COL.wallO:COL.wall,'벽'),{top:fin(COL.wallTop,'윗면'),sideTid:wSideTid,blk:false});FVR.push(['solid',fv0,A.solid.p.length/3,fvg.v])}}}
 {/* 12/12 공용 물건 직원 B(B1 삼각형 예산): 벽 끝면이 다른 벽 몸통 안에 묻혀 있으면(모서리·T자 이음) 그 끝면 2삼각형을 안 그림 — 화면 변화 0(묻힌 면). 벽 보기 켠 층은 벽 높이가 묶음마다 달라 그대로 */
  const inW=(p,w)=>{const vx=p[0]-w[0],vz=p[1]-w[1];return Math.abs(vx*w[2]+vz*w[3])<=w[4]/2+.02&&Math.abs(-vx*w[3]+vz*w[2])<=w[5]/2+.02};
  for(const w of WALLQ){const [mx,mz,dx,dz,L,t,WHL,wc,ext,gm,n0,n1]=w;const cov=s_=>{const p=[mx+dx*(L/2+.01)*s_,mz+dz*(L/2+.01)*s_];return WALLQ.some(o=>o!==w&&o[6]>=WHL-.01&&inW(p,o))};
   obox(mx,mz,dx,dz,L,t,0,WHL,wc,{top:fin(COL.wallTop,'윗면'),ext,m:gm,noE0:n0||cov(-1),noE1:n1||cov(1)})}}
 /* 이음 메움 조각 그리기(볼록 껍질 기둥) */for(const f of JFILL){const P=f.pts;let cx=0,cz=0;for(const q of P){cx+=q[0];cz+=q[1]}cx/=P.length;cz/=P.length;const H_=P.slice().sort((a,b)=>Math.atan2(a[1]-cz,a[0]-cx)-Math.atan2(b[1]-cz,b[0]-cx));
  if(fvW)continue;/* 벽 보기 켠 층(B3~B5)은 메움 조각을 안 그림 — 벽 높이 묶음이 늘어 그리기가 16→33으로 늘었음(폰 속도) */const fvg=null,h=f.w&&privW(f.w)?PRIVH:WALLH,fv0=0;const wc=fin(f.t>TW?COL.wallO:COL.wall,'벽');
  {let ar=0;for(let k=0;k<H_.length;k++){const a=H_[k],b=H_[(k+1)%H_.length];ar+=a[0]*b[1]-b[0]*a[1]}if(Math.abs(ar)/2<.002)continue;/* 가는 조각(넓이 거의 0)은 안 그림 */for(let k=1;k<H_.length-1;k++){const a=H_[0],b=H_[k],c=H_[k+1];if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-4)continue;face(A.solid,[V3(a[0],h,a[1]),V3(b[0],h,b[1]),V3(c[0],h,c[1])],[0,1,0],fin(COL.wallTop,'윗면'))}}
  for(let k=0;k<H_.length;k++){const a=H_[k],b=H_[(k+1)%H_.length];const ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez);if(l<.005)continue;let nx=ez/l,nz=-ex/l;if((a[0]-cx)*nx+(a[1]-cz)*nz<0){nx=-nx;nz=-nz}face(A.solid,[V3(a[0],0,a[1]),V3(b[0],0,b[1]),V3(b[0],h,b[1]),V3(a[0],h,a[1])],[nx,0,nz],park?(fin(PAL.charcoal,'벽')):wc)}
  if(fvg)fvEnd(fvg,fv0,cx,cz,f.d[0],f.d[1],.3,f.t)}
 // R18. The lift bank supplies the only continuous glass edge. Keep the
 // exact former 120 mm balustrade footprint in the walking grid.
 for(const q of ESCRAIL){
  const L=q.u1-q.u0,um=(q.u0+q.u1)/2
  if(L>=.3)stamp(q.a[0]+q.dx*um,q.a[1]+q.dz*um,q.dx,q.dz,L/2,.06)
 }
 if(ESCRAIL.length)mark('에스컬유리난간',ESCRAIL[0].a[0]+ESCRAIL[0].dx*(ESCRAIL[0].u0+ESCRAIL[0].u1)/2,.6,ESCRAIL[0].a[1]+ESCRAIL[0].dz*(ESCRAIL[0].u0+ESCRAIL[0].u1)/2,-ESCRAIL[0].dz,ESCRAIL[0].dx);
MK('벽');
 // ---------- 문: 문턱 칠·문틀·연결점 ----------
 const FOODK=F.kind==='식품관';
 const FRTQ=[];/* 식품관 화물 EV 앞 꾸밈 — 코어 구역으로 미룸 */
 for(const d of DOORS){if(d.skip)continue;if(d.b==='outside'&&F.y<0){d.skip='지하 바깥문(흙 쪽) — 안 뚫음';continue}if(!d.used){d.skip='벽 없음(열린 경계)';LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card',open:1});continue}if(d.openWay||d.wc13){const [dx,dz]=d.dir,nx=-dz,nz=dx;{const hl=d.w/2,hw=.3;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(d.p[1]-s));j<=Math.min(H-1,cj(d.p[1]+s));j++)for(let i=Math.max(0,ci(d.p[0]-r));i<=Math.min(W-1,ci(d.p[0]+r));i++){const px=cx(i)-d.p[0],pz=cz(j)-d.p[1];if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*nx+pz*nz)<=hw){const k=j*W+i;if(code[k]!==C.NONE&&code[k]!==C.BLK)code[k]=C.LINK}}}LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:false,open:1});SPOTS.push({n:'문 '+d.a+'↔'+d.b,p:d.p});continue}/* 트인 입구(벽 없는 경계) — 문틀·문턱 없음 */
  const [dx,dz]=d.dir,nx=-dz,nz=dx;const wcAl=d.kind==='open'&&!d.wc&&[d.a,d.b].some(id=>/화장실/.test(((PART.get(id)||ROOM.get(id))||{}).n||''));/* 화장실 앞 골목 입구 = 문 아님(틀·문턱 없음) */if(d.wc)paintQ(d.p[0],d.p[1],dx,dz,d.w,.3,.012,PAL.dstone);/* 화장실 문 = 짙은 돌 문턱(M4) */else if(!wcAl)paintQ(d.p[0],d.p[1],dx,dz,d.w,.5,.012,d.kind==='fire'?COL.fire:FOODK?'#BDB5A9':COL.door);/* 식품관(손님 매장 문): 문턱 = 바닥 줄눈 색 은은한 돌 띠 — 차콜 띠는 위에서 '문 아래 검은 판'으로 보였음(12/12 B1b, 기준서 0-5 굵은 검은 외곽선 금지). 주차층 그대로 */
  if(!wcAl)for(const s of [-1,1])obox(d.p[0]+dx*(d.w/2+.04)*s,d.p[1]+dz*(d.w/2+.04)*s,dx,dz,.08,.3,0,WALLH+.02,d.kind==='fire'?COL.fire:FOODK?COL.wall:COL.door,{blk:false,noTop:1,noEnds:1});/* 벽 끝면이 이미 있어 문설주 끝면 뺌(삼각형) */
  doorDetail(d,dx,dz,nx,nz);
  // 연결점 칸(문 폭 × 0.6)
  {const hl=d.w/2,hw=.3;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(d.p[1]-s));j<=Math.min(H-1,cj(d.p[1]+s));j++)for(let i=Math.max(0,ci(d.p[0]-r));i<=Math.min(W-1,ci(d.p[0]+r));i++){const px=cx(i)-d.p[0],pz=cz(j)-d.p[1];if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*nx+pz*nz)<=hw){const k=j*W+i;if(code[k]!==C.NONE)code[k]=C.LINK}}}
  LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card'});SPOTS.push({n:'문 '+d.a+'↔'+d.b,p:d.p})}
 // 문 꾸밈(눈검사 2026-12-11): 승강기 문틀·두 짝 문·호출 버튼·층 표시 / 방화문(닫힌 철문·손잡이 막대·초록 비상구 표지) / 홀 유리 자동문 / 카드 리더.
 //  문 둘레만 제 높이(2.3 m) — 벽은 1.2 m에서 잘려도 문은 알아보게. 연결점이라 막힘 아님. side = 사람이 서서 보는 쪽(복도·홀)
 function doorDetail(d,dx,dz,nx,nz){const A_=PART.get(d.a)||ROOM.get(d.a),B_=PART.get(d.b)||ROOM.get(d.b);const sp=r=>{const o=r>=0?REG[r]:null;return !o?0:o.open?3:o.t==='core'&&['hall','vest','wc'].includes(o.k)?2:o.staff?1:o.t==='room'?2:0};
  const fa=sp(regAt(d.p[0]+nx*.5,d.p[1]+nz*.5)),fb=sp(regAt(d.p[0]-nx*.5,d.p[1]-nz*.5));let sg=fa>=fb?1:-1;if(d.wc){const r_=regAt(d.p[0]+nx*.5,d.p[1]+nz*.5);sg=r_>=0&&REG[r_].id===d.wc.id?-1:1}/* 화장실 문: 보는 쪽 = 화장실 반대쪽(복도·화장실 앞) — 둘 다 걷는 곳(2)이라 안쪽을 보던 것(광수 12/12 '안쪽에 남녀 표시') */const ox=nx*sg,oz=nz*sg;/* 보는 쪽 법선 */
  if(PKU&&PK.door(HX(),d,dx,dz,ox,oz,A_,B_)){DOORHW.push({p:d.p,a:d.a,b:d.b,type:'auto'});return}if(IS1F&&L1.door(HX(),d,dx,dz,ox,oz,A_,B_)){DOORHW.push({p:d.p,a:d.a,b:d.b,type:'auto'});return}/* 1층 바깥 손님 출입구 = 유리 자동문(dept_1f.js) *//* 주차층(B2 발렛층 포함 — 광수 12/12 12:26 '문이 그냥 없는 곳') 로비 입구 = dept_park.js 유리 자동문 */const P=(u,o,y)=>[d.p[0]+dx*u+ox*o,y,d.p[1]+dz*u+oz*o];const hw=d.w/2;const HD=2.25;
  const frame=(c)=>{c=fin(c,'문');for(const s of [-1,1])obox(d.p[0]+dx*(hw+.025)*s,d.p[1]+dz*(hw+.025)*s,dx,dz,.05,.24,0,HD+.05,c,{blk:false,noTop:1});obox(d.p[0],d.p[1],dx,dz,d.w+.1,.24,HD,.05,c,{blk:false,noEnds:1})};/* 얇은 문틀 0.05 m(기준서 0-5) */const frameF=(c)=>{c=fin(c,'문');for(const sd of [1,-1]){const Q=(u,y)=>P(u,.12*sd,y),nn=[ox*sd,0,oz*sd];for(const s of [-1,1])face(A.solid,[Q(s*hw,0),Q(s*(hw+.05),0),Q(s*(hw+.05),HD+.05),Q(s*hw,HD+.05)],nn,c);face(A.solid,[Q(-hw,HD),Q(hw,HD),Q(hw,HD+.05),Q(-hw,HD+.05)],nn,c)}};/* 닫힌 숨은 문 틀 = 양면 얇은 판만(삼각형 아낌) */
  const isEV=d.kind==='ev',isFire=!!d.ex||(A_&&(A_.k==='stair'||A_.k==='vest'))||(B_&&(B_.k==='stair'||B_.k==='vest'));const hall=[A_,B_].some(o=>o&&o.k==='hall'&&!/화장실/.test(o.n||''))&&(d.b==='corridor'||d.a==='corridor');/* 화장실 앞 골목은 승강기 홀 아님 — 유리 자동문·서 있는 층 안내판이 벽 모서리에 걸쳤음(광수 12/13 ⑱) */
  const noLeaf=t=>DOORHW.push({p:d.p,a:d.a,b:d.b,type:t});/* 문짝 없는 문(승강기·유리 자동문·트인 입구)도 기록 — 검사 ㊼가 빠진 문을 셈 */
  if(isEV){noLeaf('ev');frame(PAL.champ);for(const s of [-1,1])obox(d.p[0]+dx*hw/2*s,d.p[1]+dz*hw/2*s,dx,dz,hw-.02,.05,0,HD,fin(PAL.steel,'문'),{blk:false});paintQ(d.p[0]+ox*.45,d.p[1]+oz*.45,dx,dz,d.w+.4,.6,.0095,PAL.dstone);/* 승강기 앞 짙은 돌 띠(M4) */if(F.kind==='식품관'&&/화물 EV/.test(d.a+'|'+d.b))FRTQ.push(()=>{/* 식품관 층 화물 EV(뒤통로 1안 12/12, 팀장 '엘리베이터로 보이게'): 문 앞 노랑 빗금 판 + 안전선 · 문틀 보호대(노랑·검정 기둥) · 하중 표지(문 옆 실명판) — 주차층 그대로 */
   const YL='#E8C547',BK2='#2B2D30';
   // R13: E2의 승강기 앞은 사선 벽까지 0.9~1.3m이다. 줄과 빗금이 벽을 넘지 않게 함께 줄인다.
   const dd=d.fixed13?.48:.95,sh=d.fixed13?.48:1.1,sl=d.fixed13?.79:1.55;
   paintQ(d.p[0]+ox*dd,d.p[1]+oz*dd,dx,dz,d.w+.6,sh,.0101,YL);
   const nk=Math.floor((d.w+.6)/2/.38-1.1);
   for(let k=-nk;k<=nk;k++){
    const ex=(dx+ox)/Math.SQRT2,ez=(dz+oz)/Math.SQRT2;
    paintQ(d.p[0]+dx*k*.38+ox*dd,d.p[1]+dz*k*.38+oz*dd,ex,ez,d.fixed13?.52:1,.09,.0104,BK2)
   }
   paintQ(d.p[0]+ox*sl,d.p[1]+oz*sl,dx,dz,d.w+.6,.1,.0103,YL);/* 안전선 */
   for(const s of [-1,1]){const gw=d.fixed13?.07:.12,g_=P(s*(hw+(d.fixed13?.04:.18)),.14,0);obox(g_[0],g_[2],dx,dz,gw,.12,0,1.0,YL,{blk:false,top:BK2});for(const y of [.3,.65])obox(g_[0],g_[2],dx,dz,gw+.005,.125,y,.1,BK2,{blk:false,noTop:1})}/* 문틀 보호대 */
   const sp_=P(-hw-.5,.13,1.5);plate(A.solid,sp_[0],sp_[1],sp_[2],ox,oz,.42,.2,.02,BK2);LABELS.push({t:'화물용 3,000 kg '+((d.a.match(/(\d)$/)||[,'1'])[1])+'호',x:sp_[0]+ox*.012,z:sp_[2]+oz*.012,y:sp_[1],w:.38,kind:'wall',nx:ox,nz:oz,fg:'#F4F1EA',small:1});mark('화물EV표지',sp_[0],sp_[1],sp_[2],ox,oz)});/* 코어 구역(⑬ 노랑 허용)에서 그림 — 코어 표시 앞에서 실행 */
   obox(d.p[0]+ox*.04,d.p[1]+oz*.04,dx,dz,.02,.02,0,HD,'#5d646b',{blk:false});/* 두 짝 사이 줄 */
   const bu=d.fixed13?-hw-.35:doorHit(P(hw+.35,.17,0)[0],P(hw+.35,.17,0)[2],dx,dz,.08,.3,d)?-hw-.35:hw+.35;const bp=P(bu,.17,1.15);watt('호출버튼',bp[0],bp[2],dx,dz,.08,d);plate(A.solid,bp[0],bp[1],bp[2],ox,oz,.16,.34,.03,PAL.steel);for(const y of [1.07,1.23]){const q=P(bu,.19,y);plate(A.glow,q[0],q[1],q[2],ox,oz,.06,.06,.02,PAL.lamp)}/* 호출 버튼 ▲▼ */
   const ip=P(0,.17,HD+.28);plate(A.solid,ip[0],ip[1],ip[2],ox,oz,.7,.22,.04,PAL.champ);const ig=P(0,.2,HD+.28);plate(A.glow,ig[0],ig[1],ig[2],ox,oz,.5,.14,.02,'#F4E6CF');/* 층 표시: 샴페인 테 + 따뜻한 흰 표시창(검은 판 금지 — 눈검사 #7) *//* 층 표시 */
   if(/카드/.test((A_&&A_.sv)||'')||/비상/.test((A_&&A_.n)||'')){const cp=P(-hw-.3,.17,1.2);plate(A.solid,cp[0],cp[1],cp[2],ox,oz,.12,.16,.04,'#30343a')}}
  else if(isFire){frame(PAL.greige);/* 손님 계단 문틀 = 그리지(벽색 가까운 얇은 틀) */obox(d.p[0]-ox*.02,d.p[1]-oz*.02,dx,dz,d.w-.04,.05,0,HD-.02,fin(COL.wall,'문'),{blk:false});/* 닫힌 방화문 = 벽색(손님 구역 숨은 문, 기준서 2판) */{const rk=(x,z)=>{const r_=regAt(x,z);const o=r_>=0?REG[r_]:null;return !o?0:o.k==='stair'?3:o.k==='vest'?2:1};const ps=rk(d.p[0]+ox*.5,d.p[1]+oz*.5)>rk(d.p[0]-ox*.5,d.p[1]-oz*.5)?-1:1;/* 미는 쪽 = 피난 방향 앞(층·복도 → 부속실 → 계단) */dhw(d,P,-.02,.05,hw,HD,{[ps]:['panic','vision','sign'],[-ps]:['pull','closer','vision','sign']},'fire')}mark('방화문',d.p[0],1.2,d.p[1],ox,oz);/* 미는 쪽(층 쪽) = 누름봉, 계단 쪽 = 당김 손잡이 + 도어클로저, 유리창·표지 양면 */
   const ex=P(0,.12,HD+.28);plate(A.solid,ex[0],ex[1],ex[2],ox,oz,.4,.17,.08,'#f4f4f2');plate(A.glow,ex[0]+ox*.045,ex[1],ex[2]+oz*.045,ox,oz,.36,.13,.01,PAL.green);LABELS.push({t:'@run',x:ex[0]+ox*.055,z:ex[2]+oz*.055,y:ex[1],h:.12,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',g:1});mark('비상구등',ex[0],ex[1],ex[2],ox,oz);/* S1 비상구 유도등(흰 상자 + 초록 그림판) */
   if(F.n!=='B1'&&(d.b==='corridor'||d.a==='corridor'))hydrant(d,dx,dz,ox,oz)}
  else if(hall){noLeaf('auto');/* 엘리베이터 홀 = 매장 입구처럼(기준서 3-3): 샴페인 금속 문틀 유리 자동문 · 홀 안 안내판 · 주차 위치 확인 키오스크 · 따뜻한 간접등 */frame(PAL.champ);for(const s of [-1,1]){const c=[d.p[0]+dx*hw/2*s,d.p[1]+dz*hw/2*s];obox(c[0],c[1],dx,dz,hw-.04,.04,0,HD,PAL.glass,{acc:A.mep,blk:false});obox(c[0],c[1],dx,dz,hw-.04,.06,0,.06,PAL.champ,{blk:false})}
   const sn=P(0,.17,HD+.2);plate(A.solid,sn[0],sn[1],sn[2],ox,oz,.3,.08,.06,PAL.charcoal);
   const hv=[-ox,-oz];/* 홀 안쪽 방향 */const S14=F.kind==='식품관';/* 매장층(식품관) = 기준서 S14 서 있는 층 안내도(0.9×1.6 차콜 + 샴페인 테, 은은한 빛, 바닥 받침) — 12/12 B1b, 주차층은 그대로 벽 판 */const dpU=[hw+.75,-hw-.75,hw+1.3,-hw-1.3,hw+1.9,-hw-1.9].find(u=>{const q=P(u,-.12,0);return !DOORS.some(e=>e!==d&&!e.skip&&Math.hypot(e.p[0]-q[0],e.p[1]-q[2])<1.5)&&!doorHit(q[0],q[2],dx,dz,S14?.47:.37,.3,d)});if(dpU!==undefined){/* 붙일 벽이 없으면(양옆이 다 문) 층 안내판 안 붙임 */{const q=P(dpU,-.12,0);watt('층안내판',q[0],q[2],dx,dz,S14?.47:.37,d)}/* 다른 문(소화전) 옆이면 반대쪽(눈검사 B2) */const dp=P(dpU,-.12,1.45);if(S14){const b=[dp[0]+hv[0]*.16,dp[2]+hv[1]*.16];obox(b[0],b[1],dx,dz,.8,.3,0,.08,PAL.charcoal,{top:'#3a3836'});obox(dp[0]+hv[0]*.1,dp[2]+hv[1]*.1,dx,dz,.94,.06,.08,1.66,PAL.champ,{blk:false});plate(A.glow,dp[0]+hv[0]*.135,.92,dp[2]+hv[1]*.135,hv[0],hv[1],.86,1.6,.01,'#3A3836');plate(A.solid,dp[0]+hv[0]*.137,1.62,dp[2]+hv[1]*.137,hv[0],hv[1],.7,.006,.004,PAL.champ);plate(A.solid,dp[0]+hv[0]*.137,.34,dp[2]+hv[1]*.137,hv[0],hv[1],.7,.006,.004,PAL.champ)}/* 받침 + 샴페인 테(두께 6 cm) + 은은히 빛나는 차콜 면 + 위·아래 가는 금색 선 */else{plate(A.solid,dp[0],1.45,dp[2],hv[0],hv[1],.7,1.0,.04,PAL.charcoal);plate(A.solid,dp[0]+hv[0]*.02,1.45,dp[2]+hv[1]*.02,hv[0],hv[1],.74,1.04,.02,PAL.champ)}const dq=S14?.11:0,yH=S14?1.7:1.86,yR=S14?1.48:1.72,dR=S14?.13:.105;
   if(SP){PK.logo(HX(),dp[0]+hv[0]*.025,1.86,dp[2]+hv[1]*.025,hv[0],hv[1],.42,true);if(!OBJS['로고_층안내판'])mark('로고_층안내판',dp[0],1.86,dp[2],hv[0],hv[1])}/* 로고 회의 ③: 층 안내판 머리 = AN'S 작은 로고 */else LABELS.push({t:'층 안내',x:dp[0]+hv[0]*(.04+dq),z:dp[2]+hv[1]*(.04+dq),y:yH,w:.5,kind:'wall',nx:hv[0],nz:hv[1],fg:PAL.ivory,bg:PAL.charcoal,small:1});
   {const FL=[['RF','옥상 정원'],['13F','문화홀'],['7F','식당가'],['1F','명품·화장품'],['B1','식품관'],[/^B[2-5]$/.test(F.n)?F.n:'B5','주차장']];/* 주차층은 그 층 줄(지금 표시) */FL.forEach(([a,b2],q)=>{const y=yR-q*dR;const cur=a===F.n;plate(A.glow,dp[0]+hv[0]*(.034+dq),y,dp[2]+hv[1]*(.034+dq),hv[0],hv[1],.6,.085,.008,cur?(FLOORC[F.n]||PAL.champ):'#3a3836');/* 지상층은 층 색이 없어 샴페인(1F 12/12) */
    LABELS.push({t:a+'  '+b2+(cur?'  (지금)':''),x:dp[0]+hv[0]*(.042+dq),z:dp[2]+hv[1]*(.042+dq),y,w:.56,kind:'wall',nx:hv[0],nz:hv[1],fg:PAL.ivory,small:1})})}mark('층안내판',dp[0],1.45,dp[2],hv[0],hv[1]);}/* 층 안내판: 층마다 한 줄(읽히는 글자), 지금 층은 층 색 */
   {const kp=P(-hw-.55,-.45,0);const k0=at(kp[0],kp[2]);const ho=k0>=0?REG[reg[k0]]:null;if(ho&&ho.k==='hall'&&polyArea(ho.q.p[0][0])>=30){/* 넓은 홀(A·B)에만 — 좁은 홀은 길 막음(검사로 확인) */
    // 주차 위치 확인·정산 키오스크: 받침 · 몸통(차콜 + 샴페인 옆 띠) · 기울어진 화면(빛남) · 카드 투입구(초록 불) · 영수증 구멍 · 위 이름판. 화면은 홀 안쪽(hv)을 봄
    const fx=hv[0],fz=hv[1];obox(kp[0],kp[2],dx,dz,.5,.38,0,.06,'#1f2124',{top:'#2a2c2f'});obox(kp[0],kp[2],dx,dz,.44,.32,.06,1.15,PAL.charcoal,{top:'#3a3c40'});for(const sg of [-1,1])obox(kp[0]+dx*.225*sg,kp[2]+dz*.225*sg,dx,dz,.02,.33,.06,1.6,PAL.champ,{blk:false});
    obox(kp[0],kp[2],dx,dz,.44,.12,1.21,.5,PAL.charcoal,{blk:false});const sc=[kp[0]+fx*.08,kp[2]+fz*.08];plate(A.glow,sc[0],1.47,sc[1],fx,fz,.36,.44,.01,'#2B3440');plate(A.glow,sc[0]+fx*.006,1.62,sc[1]+fz*.006,fx,fz,.3,.06,.005,PAL.lamp);
    LABELS.push({t:'차 번호 4자리',x:sc[0]+fx*.012,z:sc[1]+fz*.012,y:1.47,w:.3,kind:'wall',nx:fx,nz:fz,fg:PAL.ivory,small:1});
    const cs=[kp[0]+fx*.165+dx*.1,kp[2]+fz*.165+dz*.1];plate(A.solid,cs[0],1.05,cs[1],fx,fz,.12,.05,.02,'#111214');plate(A.glow,cs[0]+fx*.012,1.085,cs[1]+fz*.012,fx,fz,.1,.012,.005,'#7FC79A');plate(A.solid,cs[0]-dx*.2,1.05,cs[1]-dz*.2,fx,fz,.1,.025,.02,'#111214');/* 카드 투입구·영수증 */
    plate(A.solid,kp[0]+fx*.07,1.82,kp[2]+fz*.07,fx,fz,.44,.12,.02,PAL.charcoal);LABELS.push({t:'주차 위치 확인 · 정산',x:kp[0]+fx*.085,z:kp[2]+fz*.085,y:1.82,w:.42,kind:'wall',nx:fx,nz:fz,fg:PAL.ivory,small:1});mark('키오스크',kp[0],1.2,kp[2],fx,fz)}}/* 키오스크 */
   const cv=P(0,-.25,2.45);obox(cv[0],cv[2],dx,dz,d.w+.1,.06,2.45,.03,'#FFE8CC',{acc:A.glow,blk:false})/* 따뜻한 간접등 줄 */}
  else if(d.wc){wcEntry(d,dx,dz,ox,oz,P,hw,HD,frame)}/* 화장실 입구 = 문짝(밀어 여는 문 / 장애인 미닫이) + 복도 쪽 그림판 */
  else if(d.kind==='open'&&!(A_&&A_.staff)&&!(B_&&B_.staff)){noLeaf('open');/* 손님끼리 트인 입구(로비↔화장실 앞 등): 문짝 없음. 화장실 앞 골목 입구는 틀 없이 벽 끝만 + 옆 벽에 남녀 그림판(광수 12/12 — 문 없는 빈 틀이 문처럼 보였음) */const wcA=[A_,B_].some(o=>o&&/화장실/.test(o.n||''));if(!wcA)frame(PAL.champ);
   if(wcA){wcSign(d,dx,dz,ox,oz,P,hw,['@man','@woman'],'화장실골목판');if(d.a==='corridor'||d.b==='corridor'){const co=[A_,B_].find(o=>o&&o.core);const wh=co&&[...PART.values()].some(o=>o.core===co.core&&o.k==='wc'&&/장애인|다목적/.test(o.n||''));wcHang(d,P,ox,oz,wh?['@man','@woman','@wheel']:['@man','@woman'],'화장실매단판')}}}
  else if([A_,B_].some(o=>o&&/냉장|냉동(?!기)/.test(o.n||''))){/* 냉장·냉동실 문(광수 12/13 ⑩ '두꺼운 냉동 문'): 복도 쪽 벽에 단열 미닫이 문짝(두께 0.12, 흰 패널 + 스테인리스 테·발판·세로 손잡이)을 옆으로 밀어 둔 모습 + 위 레일 덮개 + 문 둘레 스테인리스 틀(히터 테) + 문턱 판. 안쪽은 비닐 커튼(dept_b1store) */
   const cr=regAt(d.p[0]+ox*.5,d.p[1]+oz*.5),coldOut=cr>=0&&REG[cr]&&/냉장|냉동(?!기)/.test(REG[cr].n||'');const so=coldOut?-1:1;/* so = 복도 쪽 부호 */const Q=(u,o,y)=>P(u,o*so,y);const qo=[ox*so,oz*so];
   const side=[1,-1].find(sd=>{const q=Q(sd*(d.w+.1),.2,0);return !doorHit(q[0],q[2],dx,dz,d.w/2+.15,.3,d)})||1;const SS='#C3C8CC',WH='#EEF1F2';
   for(const sg_ of [-1,1]){const c=Q(sg_*(hw+.06),.14,0);obox(c[0],c[2],dx,dz,.12,.06,0,HD+.12,SS,{blk:false,noTop:1})}{const c=Q(0,.14,0);obox(c[0],c[2],dx,dz,d.w+.24,.06,HD,.12,SS,{blk:false,noEnds:1})}/* 둘레 스테인리스 틀 */
   {const c=Q(side*(d.w/2+.08),.28,0);obox(c[0],c[2],dx,dz,d.w+.12,.12,.02,HD+.02,WH,{blk:false,top:'#E1E5E8'});const k=Q(side*(d.w/2+.08),.345,0);obox(k[0],k[2],dx,dz,d.w+.1,.012,.03,.3,SS,{blk:false,noEnds:1,noTop:1});/* 문짝 + 발판 */
    const hp=Q(side*(d.w+.02),.37,0);cylA(A.solid,[hp[0],.85,hp[2]],[hp[0],1.45,hp[2]],.022,6,SS);for(const y of [.85,1.45]){const a=Q(side*(d.w+.02),.29,y),b=Q(side*(d.w+.02),.37,y);cylA(A.solid,a,b,.016,4,SS)}/* 세로 손잡이 */
    const fr_=Q(side*(d.w/2+.08),.345,0);for(const y of [.32,HD-.05])obox(fr_[0],fr_[2],dx,dz,d.w+.12,.012,y,.02,'#D5D9DC',{blk:false,noEnds:1,noTop:1})}/* 문짝 테 줄 */
   {const c=Q(side*(d.w/2+.08),.24,0);obox(c[0],c[2],dx,dz,2*d.w+.5,.18,HD+.12,.16,SS,{blk:false,top:'#B9BDC1'})}/* 위 레일 덮개(문 자리 + 문짝 자리) */
   {const c=Q(0,0,0);obox(c[0],c[2],dx,dz,d.w,.3,0,.012,'#AEB3B7',{blk:false,noEnds:1})}/* 문턱 판 */
   noLeaf('cold');if(!OBJS['냉동문'])mark('냉동문',d.p[0]+qo[0]*.3,1.2,d.p[1]+qo[1]*.3,qo[0],qo[1])}
  else{frameF(PAL.greige);obox(d.p[0]-ox*.02,d.p[1]-oz*.02,dx,dz,d.w-.04,.05,0,HD-.02,fin(COL.wall,'문'),{blk:false,noTop:1,noEnds:1});/* 설비실·창고 = 벽색 숨은 문 + 차콜 틀 */dhw(d,P,-.02,.05,hw,HD,{1:['lever'],[-1]:['lever']},'staff')}/* 설비실·창고 문: 양면 레버(도어클로저는 방화문·화장실만 — 삼각형 예산 B2 8만) */
  if(d.kind==='card'){const cu_=doorHit(P(hw+.3,0,0)[0],P(hw+.3,0,0)[2],dx,dz,.06,.3,d)?-1:1;{const q=P(cu_*(hw+.3),0,0);watt('카드리더',q[0],q[2],dx,dz,.06,d)}face(A.solid,[P(cu_*(hw+.24),.175,1.12),P(cu_*(hw+.36),.175,1.12),P(cu_*(hw+.36),.175,1.28),P(cu_*(hw+.24),.175,1.28)],[ox,0,oz],'#30343a');/* 카드 리더 = 벽 붙은 판(삼각형 아낌) */face(A.glow,[P(cu_*(hw+.28),.192,1.23),P(cu_*(hw+.32),.192,1.23),P(cu_*(hw+.32),.192,1.27),P(cu_*(hw+.28),.192,1.27)],[ox,0,oz],'#7FC79A')}
  // 실제 표시(문 옆 벽, 보는 쪽): 화장실 = 남/여 픽토그램 판 · 계단 = 'B5 계단 A' 작은 판 · 설비실·창고 = 작은 실명판(가까이서만 읽힘)
  {const rv=regAt(d.p[0]-ox*.6,d.p[1]-oz*.6);let far=d.wc?null:rv>=0?REG[rv]:null;/* 화장실 문 판은 wcEntry가 *//* 문 너머(표시가 가리키는) 방 */
   const onW=u=>[u-.32,u,u+.32].every(uu=>{const q=P(uu,.05,1);const k=at(q[0],q[2]);return k>=0&&blk[k]});const us=onW(hw+.42)?hw+.42:onW(-hw-.42)?-hw-.42:null;/* 판 뒤가 끝까지 벽일 때만(모서리 걸침 금지 — 눈검사 B2) */
   const pp=P(us===null?hw+.42:us,.17,1.55);if(us===null||PLATES.some(q=>Math.hypot(q[0]-pp[0],q[2]-pp[2])<.9)||doorHit(pp[0],pp[2],dx,dz,.3,.3,d))far=null;else PLATES.push(pp);/* 다른 문 열린 폭에 걸치면 안 붙임 */if(far&&(far.k==='wc'||far.k==='stair'||(far.staff&&far.t==='room')))watt('문옆판',pp[0],pp[2],dx,dz,.3,d);/* 판 두 개 겹침 금지 */const pl=(w,h,c)=>plate(A.solid,pp[0],pp[1],pp[2],ox,oz,w,h,.02,c);
   if(far&&far.k==='wc'){const man=/남자/.test(far.n);pl(.32,.32,PAL.champ);plate(A.solid,pp[0]+ox*.006,pp[1],pp[2]+oz*.006,ox,oz,.3,.3,.02,PAL.charcoal);LABELS.push({t:man?'@man':'@woman',x:pp[0]+ox*.03,z:pp[2]+oz*.03,y:pp[1],h:.26,kind:'wall',nx:ox,nz:oz,fg:PAL.ivory,g:1})}/* S3: 차콜 판 + 아이보리 그림 + 샴페인 테, 남녀 같은 색 */
   else if(far&&far.k==='stair'){pl(.5,.2,'#eef0f2');LABELS.push({t:F.n+' 계단 '+far.core,x:pp[0]+ox*.02,z:pp[2]+oz*.02,y:pp[1],w:.46,kind:'wall',nx:ox,nz:oz,fg:'#2a3038'})}
   else if(far&&far.staff&&far.t==='room'){pl(.6,.16,'#e9eaec');LABELS.push({t:plateName(far.n),x:pp[0]+ox*.02,z:pp[2]+oz*.02,y:pp[1],w:.56,kind:'wall',nx:ox,nz:oz,fg:'#2a3038'})}}
  if((isFire||hall)&&!doorHit(P(hw+.6,0,0)[0],P(hw+.6,0,0)[2],dx,dz,.1,.3,d)&&(CCTVN=(CCTVN||0)+1)<=4){const w0=P(hw+.6,.03,2.7);watt('CCTV',w0[0],w0[2],dx,dz,.1,d);plate(A.solid,w0[0],2.7,w0[2],ox,oz,.12,.16,.03,'#e9e9e6');cylA(A.solid,[w0[0],2.72,w0[2]],[w0[0]+ox*.2,2.72,w0[2]+oz*.2],.025,6,'#e9e9e6');const dc=[w0[0]+ox*.24,2.7,w0[2]+oz*.24];cylA(A.solid,[dc[0],2.7,dc[2]],[dc[0],2.76,dc[2]],.075,8,'#f2f2f0',true);cone(A.solid,[dc[0],2.7,dc[2]],[dc[0],2.62,dc[2]],.075,.04,8,'#2a2d31',true);mark('CCTV',dc[0],2.7,dc[2],ox,oz)}/* CCTV: 벽 받침·팔·돔(위 흰 몸통 + 아래 검은 반구) */}
 // 매립형 소화전함(빨강, 윗칸 소화전·아랫칸 소화기) + 비상벨 + 표시등 — 벽에 묻혀 0.04 m만 나옴(통로 폭 그대로)
 // ---------- 문짝 손잡이 공통(광수 12/12 07:56 '방화문 뒷면은 손잡이라던가 이런 게 없나'): 닫힌 문짝 양면 다 실제처럼 ----------
 // dhw(P,c,t,hw,HD,{1:[부품…],-1:[부품…]}) — c = 문짝 가운데(보는 쪽 법선 기준 거리), t = 문짝 두께, 면 1 = 보는 쪽(복도), -1 = 반대쪽. 잠금 쪽 = +u, 경첩 쪽 = -u.
 //  부품: 'panic' 가로 누름봉(미는 쪽) · 'lever' 레버 손잡이 · 'pull' 세로 당김 손잡이 · 'closer' 도어클로저(당기는 쪽 위) · 'vision' 유리창(양면 같이) · 'sign' 방화문 표지
 //  삼각형 아낌: 상자 끝면·윗면 생략, 유리·표지는 면 2장. 기록 DOORHW → nav.doorhw → 검사 51(문짝 있는 문은 양면 다 손잡이)
 function dhw(d,P,c,t,hw,HD,sides,type){const rec={p:d.p,a:d.a,b:d.b,type,o:[+(P(0,1,0)[0]-P(0,0,0)[0]).toFixed(3),+(P(0,1,0)[2]-P(0,0,0)[2]).toFixed(3)],out:[],in:[]};for(const sd of [1,-1]){const L=sides[sd]||[];const f=c+sd*t/2;/* 이 면 겉 */const at_=(u,o,y)=>P(u,f+sd*o,y);const ox_=(P(0,1,0)[0]-P(0,0,0)[0])*sd,oz_=(P(0,1,0)[2]-P(0,0,0)[2])*sd;const ddx=P(1,0,0)[0]-P(0,0,0)[0],ddz=P(1,0,0)[2]-P(0,0,0)[2];
  for(const k of L){if(k==='panic'){const q=at_(0,.055,1.0);obox(q[0],q[2],ddx,ddz,d.w*.72,.035,.975,.05,PAL.steel,{blk:false,noEnds:1});for(const e of [-1,1]){const u=e*d.w*.36;face(A.solid,[at_(u-.035,.06,.96),at_(u+.035,.06,.96),at_(u+.035,.06,1.04),at_(u-.035,.06,1.04)],[ox_,0,oz_],'#8f9294')}}/* 누름봉 + 양 끝 받침(앞면만) */
   else if(k==='lever'){face(A.solid,[at_(hw-.16,.003,.92),at_(hw-.1,.003,.92),at_(hw-.1,.003,1.1),at_(hw-.16,.003,1.1)],[ox_,0,oz_],PAL.steel);const l=at_(hw-.19,.035,1.0);obox(l[0],l[2],ddx,ddz,.15,.022,.985,.03,PAL.steel,{blk:false,noEnds:1})}/* 받침판(면) + 가로 레버(경첩 쪽으로) */
   else if(k==='pull'){const b=at_(hw-.13,.04,1.05);obox(b[0],b[2],ddx,ddz,.03,.03,.85,.4,PAL.steel,{blk:false,noTop:1,noEnds:1});face(A.solid,[at_(hw-.15,.003,.84),at_(hw-.11,.003,.84),at_(hw-.11,.003,1.26),at_(hw-.15,.003,1.26)],[ox_,0,oz_],'#8f9294')}/* 세로 당김 손잡이 + 받침판 */
   else if(k==='closer'){const q=at_(-hw+.3,.035,HD-.15);obox(q[0],q[2],ddx,ddz,.32,.07,HD-.2,.09,PAL.steel,{blk:false,noEnds:1});const a0=at_(-hw+.42,.06,HD-.12),a1=at_(-hw+.42,.26,HD-.02);cylA(A.solid,a0,a1,.015,3,'#55595e')}/* 몸통 + 팔(문틀 쪽) */
   else if(k==='vision'){const u0=hw-.42;face(A.solid,[at_(u0-.09,.003,1.3),at_(u0+.09,.003,1.3),at_(u0+.09,.003,1.9),at_(u0-.09,.003,1.9)],[ox_,0,oz_],'#3d4a50');face(A.solid,[at_(u0-.075,.004,1.315),at_(u0+.075,.004,1.315),at_(u0+.075,.004,1.885),at_(u0-.075,.004,1.885)],[ox_,0,oz_],'#9DB2B6')}/* 망입 유리창(테 + 유리) */
   else if(k==='plate'){const q=at_(hw-.2,.002,1.12);face(A.solid,[at_(hw-.25,.002,.95),at_(hw-.15,.002,.95),at_(hw-.15,.002,1.29),at_(hw-.25,.002,1.29)],[ox_,0,oz_],PAL.champ)}/* 미는 판(손잡이 없음 = 밀어서) */
   else if(k==='kick'){face(A.solid,[at_(-hw+.06,.002,.02),at_(hw-.06,.002,.02),at_(hw-.06,.002,.24),at_(-hw+.06,.002,.24)],[ox_,0,oz_],PAL.steel)}/* 발판 */
   else if(k==='sign'){const q=at_(0,.004,1.62);face(A.solid,[at_(-.14,.004,1.56),at_(.14,.004,1.56),at_(.14,.004,1.68),at_(-.14,.004,1.68)],[ox_,0,oz_],'#F4F1EA');LABELS.push({t:'방화문',x:q[0]+ox_*.004,z:q[2]+oz_*.004,y:1.62,h:.075,kind:'wall',nx:ox_,nz:oz_,fg:PAL.red,small:1,g:1})/* 글자 높이 7.5 cm(g:1은 h 없으면 0.3 m — 실제 스티커 크기로) */}/* '방화문' 작은 표지 */
   (sd>0?rec.out:rec.in).push(k)}}DOORHW.push(rec);return rec}
 // ---------- 화장실 입구 공통 틀(광수 12/12 06:31, B2~B5·모든 층) ----------
 // 문짝: 보통 = 밀어 여는 문(월넛 M5, 안쪽으로 열림 — 닫힌 모습), 밖 면 샴페인 밀판·양면 스테인리스 발판·안쪽 위 도어클로저 / 장애인·다목적 = 밖 면 레일에 매단 미닫이 + 세로 손잡이 + 휠체어 그림
 // 그림판: 문 옆 복도 쪽 벽(벽 면을 찾아 붙임), 바깥(복도)을 봄, 높이 1.6 m, 차콜 판 + 샴페인 테 + 아이보리 그림. 다른 문 열린 폭+0.3 m·다른 판 0.6 m 안 피함. 기록 nav.wcin → 검사 ㊻
 function wallFace(P,u,ox,oz,half){/* 문 줄 기준 u 자리 벽: 문 줄에서 벽 가운데까지(c)·벽 바깥 면(f) — 판 폭(half) 동안 끝까지 벽이어야 */for(const w of WSEG){const [mx,mz,wx,wz,L,t]=w;if(Math.abs(wx*oz-wz*ox)<.9)continue;/* 문 줄과 나란한 벽만 */const q=P(u,0,0),rx=q[0]-mx,rz=q[2]-mz;const al=rx*wx+rz*wz,pe=rx*ox+rz*oz;if(Math.abs(pe)>.45||Math.abs(al)>L/2-half-.02)continue;return{c:-pe,f:-pe+t/2,h:w[10]||WALLH}}return null}
 function wcSign(d,dx,dz,ox,oz,P,hw,picts,nm,negOnly){/* 벽 제 높이 층(벽 보기 켠 층)만 — 1.2 m 낮은 벽 위 1.6 m 판은 떠 보임. 낮은 벽 층은 문짝 그림판이 대신 */const pw=.34*picts.length;for(const u of (negOnly?[-hw-.12-pw/2,-hw-.4-pw/2]:[hw+.12+pw/2,-hw-.12-pw/2,hw+.4+pw/2,-hw-.4-pw/2])){/* 미닫이는 문짝이 +u 쪽으로 밀리니 판은 -u 쪽만 */const wf=wallFace(P,u,ox,oz,pw/2+.02);if(!wf||(!opt.walls&&wf.h<1.9))continue;/* 벽 보기 층(opt.walls)은 예전대로 항상(벽 높이는 화면 셰이더가 정함 — node 검사에선 fvW 없음), 낮은 벽 층은 가림 벽(2.7 m)일 때만 — 18afb64 뒤 B2 ㊿ 실패 고침 *//* 1.2 m 낮은 벽 위 1.6 m 판은 떠 보임 — 제 높이 벽(벽 보기 층·화장실 가림 벽)만 */const q=P(u,wf.f,0);if(doorHit(q[0],q[2],dx,dz,pw/2,.3,d))continue;if(PLATES.some(p=>Math.hypot(p[0]-q[0],p[2]-q[2])<.6))continue;
   const y=1.6,c=P(u,wf.f+.012,y);plate(A.solid,c[0],y,c[2],ox,oz,pw+.02,.44,.02,PAL.champ);const c2=P(u,wf.f+.018,y);plate(A.solid,c2[0],y,c2[2],ox,oz,pw,.42,.02,PAL.charcoal);
   picts.forEach((t,i)=>{const g=P(u+(i-(picts.length-1)/2)*.34,wf.f+.04,y+.04);LABELS.push({t,x:g[0],z:g[2],y:g[1],h:.26,kind:'wall',nx:ox,nz:oz,fg:PAL.ivory,g:1})});
   if(picts.length===1){const tx=picts[0]==='@man'?'남자':picts[0]==='@woman'?'여자':picts[0]==='@baby'?'수유실':'장애인';const g=P(u,wf.f+.04,y-.15);LABELS.push({t:tx,x:g[0],z:g[2],y:g[1],w:.22,kind:'wall',nx:ox,nz:oz,fg:PAL.ivory,small:1})}
   PLATES.push([c[0],y,c[2]]);watt(nm,q[0],q[2],dx,dz,pw/2,d);mark(nm,c[0],y,c[2],ox,oz);return{x:+c[0].toFixed(2),z:+c[2].toFixed(2),nx:ox,nz:oz,u:+u.toFixed(2)}}return null}
 function wcHang(d,P,ox,oz,picts,nm){/* 복도에서 보이는 매단 안내판(광수 12/13 ⑱ '있어야 알 건데') — 입구 앞 0.7 m, 바닥에서 2.45 m, 차콜 판 + 샴페인 아래 선 + 아이보리 그림, 앞뒤 두 면. 다른 매단 판과 1.2 m 안이면 안 닮(겹침 금지) */
  {const q=P(0,.7,0),r_=regAt(q[0],q[2]);if(r_!==0){const q2=P(0,-.7,0);if(regAt(q2[0],q2[2])===0){ox=-ox;oz=-oz;const P0=P;P=(u,v,y)=>P0(u,-v,y)}}}/* 판은 복도 쪽(문 줄의 앞뒤 중 복도인 쪽) */const w=.34*picts.length+.2,y=2.45,c=P(0,.7,y);if(HANGS.some(h=>Math.abs(h.y-y)<.6&&Math.hypot(h.x-c[0],h.z-c[2])<w/2+(h.w||1)/2+.1))return;const dx=-oz,dz=ox;
  obox(c[0],c[2],dx,dz,w,.05,y-.15,.3,PAL.charcoal,{blk:false,top:PAL.charcoal});obox(c[0],c[2],dx,dz,w+.02,.06,y-.17,.025,PAL.champ,{blk:false});
  for(const s_ of [-1,1]){const q=[c[0]+dx*s_*(w/2-.08),c[2]+dz*s_*(w/2-.08)];cylA(A.fine,[q[0],y+.15,q[1]],[q[0],F.h-.3,q[1]],.008,3,'#A6A6A2')}
  for(const sd of [1,-1])picts.forEach((t,i)=>{const u=(i-(picts.length-1)/2)*.34*sd;LABELS.push({t,x:c[0]+dx*u+ox*.032*sd,z:c[2]+dz*u+oz*.032*sd,y,h:.22,kind:'wall',nx:ox*sd,nz:oz*sd,fg:PAL.ivory,g:1})});
  hangRec(nm,c[0],y,c[2],ox,oz,w,.3);mark(nm,c[0],y,c[2],ox,oz)}
 function wcEntry(d,dx,dz,ox,oz,P,hw,HD,frame){const W_=d.wc,slide=d.wcSlide,man=/남자/.test(W_.n||''),nurse=/수유/.test(W_.n||''),PIC=nurse?'@baby':man?'@man':'@woman';frame(PAL.champ);const WN=fin(PAL.walnut,'문');
  const wf=wallFace(P,hw+.3,ox,oz,.1)||wallFace(P,-hw-.3,ox,oz,.1);const wc0=wf?wf.c:0,wt=wf?Math.max(.1,(wf.f-wf.c)*2):.1;/* 문짝은 벽 두께 안 */
  {const h_=P(-hw,0,0),i_=P(0,-1,0),c_=P(0,0,0);d.wcHinge=[h_[0],h_[2]];d.wcIn=[i_[0]-c_[0],i_[2]-c_[2]]}/* 경첩 자리·문 안쪽 방향 기록 — wcFix가 문 열림 반경(문 폭) 안에 소변기를 안 둠(12/13) */
  if(!slide){const c=P(0,wc0,0);obox(c[0],c[2],dx,dz,d.w-.02,.045,.01,HD-.03,WN,{blk:false,noEnds:1});/* 문짝(닫힘) */
   dhw(d,P,wc0,.045,hw,HD,{1:['plate','kick'],[-1]:['pull','closer','kick']},'wc');/* 밖(미는 쪽) = 미는 판·발판, 안(당기는 쪽) = 당김 손잡이·도어클로저·발판 */
   const g=P(0,wc0+.026,1.5);plate(A.solid,g[0],1.5,g[2],ox,oz,.3,.3,.004,PAL.champ);LABELS.push({t:PIC,x:g[0]+ox*.006,z:g[2]+oz*.006,y:1.5,h:.27,kind:'wall',nx:ox,nz:oz,fg:PAL.charcoal,g:1})/* 문짝 눈높이 그림판 0.3 m(실제 건물처럼 — 앞쪽 벽이 1.2 m로 잘려도 문짝은 제 높이라 보임) */}
  else{const off=wc0+wt/2+.04;const c=P(0,off,0);obox(c[0],c[2],dx,dz,d.w+.14,.045,.02,HD-.02,WN,{blk:false});/* 미닫이 문짝(밖 면, 닫힘) */
   {const q=P(d.w/2,off+.01,HD+.02);obox(q[0],q[2],dx,dz,d.w*2+.14,.09,HD,.12,PAL.steel,{blk:false})}/* 위 레일 덮개(문 자리 + 문짝이 +u 쪽으로 밀려 갈 자리) */
   {const a0=P(-hw+.1,off+.06,.8),a1=P(-hw+.1,off+.06,1.25);cylA(A.solid,a0,a1,.016,6,PAL.champ);for(const y of [.8,1.25]){const b0=P(-hw+.1,off+.022,y),b1=P(-hw+.1,off+.06,y);cylA(A.solid,b0,b1,.01,4,PAL.champ)}}/* 세로 손잡이(밖) */
   {const q=P(-hw+.1,off-.0225-.012,1.05);obox(q[0],q[2],dx,dz,.04,.024,.82,.45,PAL.steel,{blk:false,noTop:1})}DOORHW.push({p:d.p,a:d.a,b:d.b,type:'slide',out:['pull'],in:['pull']});/* 안 면 오목 손잡이 */
   const g=P(.1,off+.026,1.45);plate(A.solid,g[0],1.45,g[2],ox,oz,.22,.22,.004,'#2F5D8A');LABELS.push({t:'@wheel',x:g[0]+ox*.006,z:g[2]+oz*.006,y:1.45,h:.18,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',g:1});mark('장애인화장실문',d.p[0],1.2,d.p[1],ox,oz)}
  const sg=wcSign(d,dx,dz,ox,oz,P,hw,[slide?'@wheel':PIC],slide?'장애인화장실판':nurse?'수유실판':'화장실판',slide);
  if(W_.t==='room'&&(d.a==='corridor'||d.b==='corridor'))wcHang(d,P,ox,oz,[PIC],nurse?'수유실매단판':'화장실매단판');
  WCIN.push({a:d.a,b:d.b,id:W_.id,room:W_.n,w:d.w,leaf:slide?'slide':'push',p:d.p,dir:[dx,dz],out:[ox,oz],sign:sg});if(!OBJS['화장실입구'])mark('화장실입구',d.p[0],1.6,d.p[1],ox,oz)}
 // 문 옆 실명판 글자: 실제 건물 이름 방식(9차 자료 이름 → 실명판, 2026-12-11 본계정) — 직원 통로·화물 EV 홀은 '관계자 외 출입금지'
 function plateName(n){n=n.replace(/-\d+$/,'').replace(/·방재 설비$/,'(방재)');if(/뒷통로|^화물 ?EV ?홀|^직원 주차장/.test(n))return '관계자 외 출입금지';if(n==='코어 설비 공간')return '설비실';if(n==='창고·쓰레기')return '쓰레기·창고';if(/^둘레 창고/.test(n))return '창고';{const M={'방재센터·보안실·직원 출입구':'방재실','하역장(트럭 4칸)':'관계자 외 출입금지','검품장·쓰레기 집하장':'관계자 외 출입금지','검수장':'검수실','사무·보안(검수)':'검수 사무실','쓰레기·분리수거':'쓰레기 처리실','온라인 주문 담기·포장':'온라인 포장실','직원 시설(건물 전체 — 탈의·휴게·샤워)':'직원 탈의·휴게실','직원 탈의·휴게(식품관 직원)':'식품관 직원 휴게실','직원 식당·주방':'직원 식당 주방실'};if(M[n])return M[n]}/* 지하1층 둘레 2안 방 — 문 옆 실명판(S6) 실제 이름 */const m=n.match(/^팬룸\((.+)\)$/);if(m)return m[1]+' 팬실';return n}
 function hydrant(d,dx,dz,ox,oz){const hw=d.w/2;for(const [s,gap] of [[1,.95],[-1,.95],[1,1.6],[-1,1.6],[1,2.4],[-1,2.4]]){const u=(hw+gap)*s;const c=[d.p[0]+dx*u+ox*.03,d.p[1]+dz*u+oz*.03];
   /* 뒤가 끝까지 벽 + 어느 문(자기 문 포함)의 열린 폭+0.3 m와도 안 겹침(광수 12/11 '문에 걸치는 게 있어') */if(![-.4,0,.4].every(a=>{const k=at(c[0]+dx*a-ox*.03,c[1]+dz*a-oz*.03);return k>=0&&blk[k]}))continue;if(doorHit(c[0],c[1],dx,dz,.4,.3))continue;
   const kk=at(c[0]+ox*.4,c[1]+oz*.4);if(kk<0||reg[kk]!==0)continue;watt('소화전함',c[0],c[1],dx,dz,.4);
   plate(A.solid,c[0],.95,c[1],ox,oz,.75,1.25,.07,PAL.red);const Q=(u,o,y)=>[c[0]+dx*u+ox*o,y,c[1]+dz*u+oz*o];
   for(const y of [.64])plate(A.solid,c[0]+ox*.04,y,c[1]+oz*.04,ox,oz,.73,.025,.01,'#6e1f19');for(const u of [-.365,.365]){const q=Q(u,.04,.95);plate(A.solid,q[0],.95,q[2],ox,oz,.02,1.25,.01,'#6e1f19')}/* 문 선(위 소화전·아래 소화기) */
   {const g0=Q(0,.042,1.05);plate(A.solid,g0[0],1.05,g0[2],ox,oz,.5,.42,.005,'#9fc4d6');cylA(A.solid,[g0[0]-ox*.02,1.05,g0[2]-oz*.02],[g0[0]-ox*.03,1.05,g0[2]-oz*.03],.16,12,'#a82a22',true)}/* 유리창 너머 호스 릴 */
   for(const [u,y] of [[.28,1.05],[.28,.4]]){const q=Q(u,.05,y);obox(q[0],q[2],dx,dz,.03,.03,y-.06,.12,'#c9cdd1',{blk:false})}/* 손잡이 */
   LABELS.push({t:'소화전',x:c[0]+ox*.045,z:c[1]+oz*.045,y:1.4,w:.56,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',small:1});LABELS.push({t:'소화기',x:c[0]+ox*.045,z:c[1]+oz*.045,y:.5,w:.5,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',small:1});mark('소화전함',c[0],1,c[1],ox,oz);
   plate(A.solid,c[0]+ox*.02,1.9+.12,c[1]+oz*.02,ox,oz,.4,.15,.03,PAL.red);LABELS.push({t:'소화전',x:c[0]+ox*.04,z:c[1]+oz*.04,y:2.02,w:.36,kind:'wall',nx:ox,nz:oz,fg:PAL.ivory,bg:PAL.red,small:1});/* S17 */
   cylA(A.solid,[c[0],1.72,c[1]],[c[0]+ox*.08,1.72,c[1]+oz*.08],.08,7,'#c0392b',true);const gl=[c[0]+ox*.05,1.68+.32,c[1]+oz*.05];plate(A.glow,gl[0],gl[1],gl[2],ox,oz,.08,.08,.03,'#ff3b30');return}}
 // ---------- 코어 속: 계단·승강기·화장실·샤프트 ----------
MK('문');
 const bb=rs=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of rs[0]){x0=Math.min(x0,p[0]);z0=Math.min(z0,p[1]);x1=Math.max(x1,p[0]);z1=Math.max(z1,p[1])}return[x0,z0,x1,z1]};
 const doorsOf=id=>DOORS.filter(d=>d.a===id||d.b===id);
 for(const o of REG){if(o.t!=='core')continue;const b=bb(o.q.p[0]);const [x0,z0,x1,z1]=b;const w=x1-x0,l=z1-z0;const vl=(F.vl||[]).find(v=>v.id===o.id);
  if(o.k==='stair'){const ax=w>l?'x':'z';const L=Math.max(w,l),S=Math.min(w,l);const ds=doorsOf(o.id);const dp=ds.length?ds[0].p:[(x0+x1)/2,(z0+z1)/2];
   const lo=ax==='x'?x0:z0,hi=ax==='x'?x1:z1,dpos=ax==='x'?dp[0]:dp[1];const fromLo=dpos-lo<hi-dpos;const dfar=fromLo?dpos-lo:hi-dpos;const Ld=Math.min(L/2,Math.max(1.8,dfar+(ds.length?ds[0].w/2:0)+.1)),Lm=1.8,Lf=L-Ld-Lm;
   const rise=F.h/2,nst=Math.max(6,Math.round(rise/.17)),tr=Lf/nst,sh=rise/nst,fw=(S-TW)/2;const sgn=fromLo?1:-1,u0=fromLo?lo+Ld:hi-Ld;
   // R10. Keep the survey edges fixed. Recess only the exposed cut faces
   // of the SE flight by 3 mm where the wall and stair otherwise coincide.
   const seCut=F.n==='B1'&&o.core==='SE'&&ax==='x';
   const Pt=(u,v)=>seCut?[Math.min(x1-.003,u),Math.max(z0+.003,Math.min(z1-.003,v))]:ax==='x'?[u,v]:[v,u];const vlo=ax==='x'?z0:x0;// v: 짧은 쪽
   for(let s=0;s<nst;s++){const ua=u0+sgn*s*tr,ub=ua+sgn*tr;const [ax0,az0]=Pt(Math.min(ua,ub),vlo),[ax1,az1]=Pt(Math.max(ua,ub),vlo+fw);box(ax0,az0,ax1,az1,0,(s+1)*sh,COL.stairStep,{blk:false,top:s%2?'#c2c6ca':COL.stairStep})}
   {const um=fromLo?hi-Lm:lo;const [ax0,az0]=Pt(um,vlo),[ax1,az1]=Pt(um+Lm,vlo+S);box(ax0,az0,ax1,az1,0,rise,COL.stairStep,{blk:false,top:'#c2c6ca'})}/* 가운데 층계참 */
   const s2=Math.min(4,nst);for(let s=0;s<s2;s++){const ub0=(fromLo?hi-Lm:lo+Lm)-sgn*s*tr,ub1=ub0-sgn*tr;const [ax0,az0]=Pt(Math.min(ub0,ub1),vlo+fw+TW),[ax1,az1]=Pt(Math.max(ub0,ub1),vlo+S);box(ax0,az0,ax1,az1,rise,(s+1)*sh,COL.stairStep,{blk:false,top:s%2?'#c2c6ca':COL.stairStep})}/* 둘째 줄 첫 계단 몇 개(잘린 모습) */
   {const ue=u0+sgn*Lf,va=vlo+fw,vb=vlo+fw+TW;const [ax0,az0]=Pt(Math.min(u0,ue),va),[ax1,az1]=Pt(Math.max(u0,ue),vb);box(ax0,az0,ax1,az1,0,sh+.9,COL.wall,{noTop:1});const y0=sh+.9,y1=rise+.9,Q=(u,v,y)=>{const q=Pt(u,v);return [q[0],y,q[1]]},un=Pt(sgn,0),vn=Pt(0,1);face(A.solid,[Q(u0,va,y0),Q(ue,va,y1),Q(ue,vb,y1),Q(u0,vb,y0)],[-un[0]*(y1-y0)/Lf,1,-un[1]*(y1-y0)/Lf],COL.wallTop);for(const [v,sv] of [[va,-1],[vb,1]])face(A.solid,[Q(u0,v,y0),Q(ue,v,y0),Q(ue,v,y1)],[vn[0]*sv,0,vn[1]*sv],COL.wall);face(A.solid,[Q(ue,va,y0),Q(ue,vb,y0),Q(ue,vb,y1),Q(ue,va,y1)],[un[0],0,un[1]],COL.wall)}/* 가운데 칸막이: 난간 높이로 계단 따라 비스듬히 오름(한 덩이 — 삼각형 아낌) */
   {const ua=u0,ub=u0+sgn*Lf;for(const [v,y0] of [[vlo+.06,.9],[vlo+fw-.02,.92+.06]]){const A0=Pt(ua,v),B0=Pt(ub,v);cylA(A.solid,[A0[0],y0,A0[1]],[B0[0],y0+rise,B0[1]],.025,6,PAL.steel);for(let q=0;q<=4;q++){const t=q/4,pp=Pt(ua+(ub-ua)*t,v);cylA(A.solid,[pp[0],sh*Math.max(1,Math.round(nst*t)),pp[1]],[pp[0],y0+rise*t,pp[1]],.015,5,'#8a8f95')}}
    for(let s_=0;s_<nst;s_++){const ua2=u0+sgn*(s_+.85)*tr;const [a0,b0]=Pt(ua2,vlo),[a1,b1]=Pt(ua2+sgn*.08,vlo+fw);{const xa=Math.min(a0,a1),xb=Math.max(a0,a1),za=Math.min(b0,b1),zb=Math.max(b0,b1),y_=(s_+1)*sh+.004;face(A.solid,[[xa,y_,za],[xa,y_,zb],[xb,y_,zb],[xb,y_,za]],[0,1,0],PAL.guard)}}}/* 손잡이 2줄·논슬립 노란 줄 */
   const sp=Pt(fromLo?lo+Ld/2:hi-Ld/2,vlo+S/2);SPOTS.push({n:o.id+' 계단참',p:sp});LINKS.push({k:'stair',id:o.id,core:o.core,p:sp,vl:vl&&vl.fl});label((o.core)+' 계단',(x0+x1)/2,(z0+z1)/2,{y:rise+.4})}
  else if(o.k==='ev'){const ds=doorsOf(o.id);const c=[(x0+x1)/2,(z0+z1)/2];
   /* 승강로 = 콘크리트 벽으로 닫힌 상자(벽은 벽 만들기에서 4면) + 안에 카(타는 칸): 문 쪽에 붙고 문 가운데와 같은 줄, 위에서 보면 카 지붕(가로대·비상구 뚜껑). 고객 카 약 2.0×1.6, 화물·비상 약 2.0×2.6(승강로 안 0.25 m 여유) — 광수 12/11 20:49 */
   box(x0+.12,z0+.12,x1-.12,z1-.12,-.02,.02,'#2a2c2f',{blk:false});
   const d0=ds.find(d=>!d.skip)||ds[0];
   if(!d0){/* 이 층에 안 서는 승강로(급행 EV 3·4 등 st:0): 문이 없으니 실제처럼 막힌 속 — 검은 구멍으로 보였음(광수 12/13 06:07 ⑳ '엘베였는지 뭔지'). 샤프트처럼 속 찬 상자(벽보다 1 cm 낮게) */box(x0,z0,x1,z1,0,WALLH-.01,COL.shaft,{top:PAL.top})}
   if(d0){const alongX=Math.abs(d0.p[1]-z0)<.05||Math.abs(d0.p[1]-z1)<.05;/* 문이 z면(앞벽이 x 방향으로 뻗음) */const fw=alongX?x1-x0:z1-z0,fd=alongX?z1-z0:x1-x0;
    const cw=fw-.5,cd=fd-.45;/* 카 = 승강로 − 여유(폭 0.5·깊이 0.45), 상한 없음 — 광수 12/12 07:11 '18인승으로'(캐릭터 0.61×0.66 기준 고객 18명↑, 표 /home/claude/ws/ev_wide/표.md) */const inS=alongX?(Math.abs(d0.p[1]-z0)<.05?1:-1):(Math.abs(d0.p[0]-x0)<.05?1:-1);const fr=alongX?d0.p[1]:d0.p[0];const a0=fr+inS*.2,a1=a0+inS*cd;const ca=d0.fixed13?(x0+x1)/2:alongX?d0.p[0]:d0.p[1]; // E2 문은 한쪽, 카는 승강로 안 중앙.
    const bx=alongX?[ca-cw/2,Math.min(a0,a1),ca+cw/2,Math.max(a0,a1)]:[Math.min(a0,a1),ca-cw/2,Math.max(a0,a1),ca+cw/2];const CH=1.15;/* 카 지붕 = 층 보기 벽 높이(1.2 m) 아래 — 위에서 지붕만 보이게(광수 12/11) */
    box(bx[0],bx[1],bx[2],bx[3],0,CH,PAL.steel,{blk:false,top:'#8f959b'});/* 카 몸통(스테인리스) + 지붕 */
    const cx_=(bx[0]+bx[2])/2,cz_=(bx[1]+bx[3])/2,ux=alongX?1:0,uz=alongX?0:1;obox(cx_,cz_,ux,uz,cw-.1,.12,CH,.1,'#55595e',{blk:false});/* 지붕 가로대 */
    obox(cx_+(alongX?0:-inS*0)-(alongX?0:0),cz_,ux,uz,.6,.5,CH,.03,'#3a3c40',{blk:false});/* 비상구 뚜껑 */
    for(const sg of [-1,1]){const g0=[cx_+(alongX?sg*(cw/2+.08):0),cz_+(alongX?0:sg*(cw/2+.08))];obox(g0[0],g0[1],alongX?0:1,alongX?1:0,cd*.9,.08,0,CH+.02,'#6b6f74',{blk:false})}/* 가이드 레일 */
    if(!OBJS['승강기칸'])mark('승강기칸',cx_,CH,cz_,0,1)}
   if(ds.length){SPOTS.push({n:o.id,p:c});LINKS.push({k:'ev',id:o.id,core:o.core,sv:o.sv,p:c,door:ds[0].p,vl:vl&&vl.fl,card:/카드/.test(o.sv)})}/* 문 없는 층(급행이 안 섬) = 서는 곳·연결 없음 */}
  else if(o.k==='shaft'){/* 설비 샤프트: 속이 찬 상자(잘린 윗면 짙게) */for(const pg of o.q.p){const bx=bb(pg);if(Math.abs(polyArea(pg[0])-(bx[2]-bx[0])*(bx[3]-bx[1]))<.5)box(bx[0]+.1,bx[1]+.1,bx[2]-.1,bx[3]-.1,0,WALLH,COL.shaft,{top:PAL.top});else polySolid(o.ix,pg,COL.shaft)}}
  else if(o.k==='wc'&&F.n!=='B1')wcFix(o,b);
  else if(o.k==='esc'){LINKS.push({k:'esc',id:o.id,p:[(x0+x1)/2,(z0+z1)/2],vl:vl&&vl.fl})}
  if(o.k==='ev'&&!LABELS.some(q=>q.core===o.core&&q.ev)){const evs=REG.filter(q=>q.t==='core'&&q.core===o.core&&q.k==='ev'&&!/화물|비상/.test(q.n));if(evs.length){let sx=0,sz=0;for(const q of evs){const bq=bb(q.q.p[0]);sx+=(bq[0]+bq[2])/2;sz+=(bq[1]+bq[3])/2}label(o.core+' 엘리베이터',sx/evs.length,sz/evs.length,{core:o.core,ev:1})}}}
 function polyArea(r){return Math.abs(area(r))}
 // 다각형이 네모가 아닌 속 찬 곳: 격자 줄마다 이어진 칸을 상자로
 function polySolid(ix,pg,h){/* 꺾인 샤프트 = 평면 다각형 그대로 세운 기둥(윗면만 — 둘레는 벽이 가림) — 0.25 m 격자 계단 상자(rasterSolid)는 비스듬한 벽 밖으로 톱니가 솟아 둘레 복도에서 밝은/어두운 칸이 번갈아 보였음(광수 12/13 ⑥ '이건 뭐야?'). 높이는 벽보다 1 cm 낮게(벽 윗면과 겹쳐 깜빡임 없음). 길찾기 막힘은 격자 그대로 */
  const y=WALLH-.01,ct=pg[0].map(p=>new T.Vector2(p[0],p[1])),tris=T.ShapeUtils.triangulateShape(ct,[]);const tc=PAL.top;
  for(const t of tris){let [p,q,r]=t.map(i=>ct[i]);const yN=(q.y-p.y)*(r.x-p.x)-(q.x-p.x)*(r.y-p.y);if(yN<0){const s_=q;q=r;r=s_}face(A.solid,[V3(p.x,y,p.y),V3(q.x,y,q.y),V3(r.x,y,r.y)],[0,1,0],tc)}
  /* 옆면은 안 그림 — 샤프트는 둘레가 다 벽(두께가 샤프트 쪽)이라 벽이 가림, 옆면을 그리면 벽 바깥 면과 같은 자리라 깜빡임 */
  for(let j=0;j<H;j++){let s_=-1;for(let i=0;i<=W;i++){const on=i<W&&reg[j*W+i]===ix;if(on&&s_<0)s_=i;if(!on&&s_>=0){stamp(gx0+(s_+i)*CS/2,gz0+(j+.5)*CS,1,0,(i-s_)*CS/2,CS/2);s_=-1}}}}
 function rasterSolid(ix,h){for(let j=0;j<H;j++){let s=-1;for(let i=0;i<=W;i++){const on=i<W&&reg[j*W+i]===ix;if(on&&s<0)s=i;if(!on&&s>=0){box(gx0+s*CS,gz0+j*CS,gx0+i*CS,gz0+(j+1)*CS,0,WALLH,h,{top:PAL.top});s=-1}}}}
 // 화장실: 문에서 먼 쪽 긴 벽을 따라 칸막이(깊이 1.4), 문 쪽 다른 긴 벽에 세면대 2개(문에서 1.8 m 비움)
 // 화장실 공통 틀(디자인 기준서 2판 2-4, 모든 손님 층 같음): 칸막이·칸 문·세면대 앞판 = 월넛 한 색(M5), 높이 2.1 m·바닥에서 0.1 m 띄움, 손잡이 샴페인 세로 막대,
 //  사용 표시는 사용중만 작은 점, 바닥 짙은 돌(M4, 줄눈 거의 안 보이게), 세면대 = 밝은 대리석 상판 + 월넛 앞판 + 흰 볼 + 샴페인 수전, 거울 테 없음 + 뒤 따뜻한 빛 줄, 세면대 뒤 돌 벽, 소변기 사이 월넛 가림판. 떠 있는 이름표 없음
 // 소변기 한 자리(공용 — 손님 화장실 모든 층, 12/13 107 정리안): 벽걸이 흰 소변기 + 안쪽 볼 + 샴페인 센서관 + 돌 선반 + 뒤 돌 벽판 + 양옆 칸막이(월넛 판, 깊이 0.45 m · 바닥 0.3 m 띄움 · 꼭대기 1.7 m,
 //  벽 쪽 샴페인 고정쇠 2 + 앞 모서리 샴페인 띠). 모양은 지하1층 직원 화장실 DEPT_B1WC.urinalBay(b1-sink)와 같은 틀 — 치수만 회의안(깊이 0.45·꼭대기 1.7).
 //  (x,z) = 벽 면 위 자리 가운데, (nx,nz) = 방 안쪽, w = 자리 폭, o.L/o.R = 왼·오른 판(이웃과 한 장이면 한쪽만)
 function urinalBay(x,z,nx,nz,w,o){o=o||{};const tx=-nz*(o.sgn||1),tz=nx*(o.sgn||1),WN=fin(PAL.walnut,'칸막이'),D=o.D||.45,Y0=o.y0||.3,Y1=o.y1||1.7;const P=(t,d)=>[x+tx*t+nx*d,z+tz*t+nz*d];
  const U=P(0,.18);box(U[0]-.17,U[1]-.17,U[0]+.17,U[1]+.17,.45,.6,'#F4F1EA');{const I=P(0,.3);cylA(A.solid,[I[0],.55,I[1]],[I[0],.95,I[1]],.1,8,'#E6E2DA',true)}/* 소변기 + 안쪽 볼 */
  {const q=P(0,.02);cylA(A.solid,[q[0],1.05,q[1]],[q[0],1.2,q[1]],.02,6,PAL.champ)}/* 물 내림 센서관 */
  {const q=P(0,.07);obox(q[0],q[1],tx,tz,.45,.14,1.32,.025,'#CFC8BC',{blk:false})}/* 돌 선반 */
  {const q=P(0,.006);plate(A.solid,q[0],1.15,q[1],nx,nz,w-.08,1.1,.006,'#D9D1C3')}/* 뒤 돌 벽판 */
  for(const [sg,on] of [[-1,o.L],[1,o.R]]){if(!on)continue;const t=sg*w/2;if(o.seen){const e=P(t,0),key=e[0].toFixed(2)+','+e[1].toFixed(2);if(o.seen.has(key))continue;o.seen.add(key)}/* 이웃과 같은 판은 한 장 */const c=P(t,D/2);obox(c[0],c[1],nx,nz,D,.025,Y0,Y1-Y0,WN,{blk:false,top:WN});
   for(const y of [Y0+.25,Y1-.15]){const b=P(t,.03);obox(b[0],b[1],nx,nz,.06,.05,y,.05,PAL.champ,{blk:false})}/* 벽 고정쇠 */
   {const e=P(t,D);cylA(A.solid,[e[0],Y0,e[1]],[e[0],Y1,e[1]],.014,5,PAL.champ)}}/* 앞 모서리 샴페인 띠 */
  {const c=P(0,.3);stamp(c[0],c[1],tx,tz,w/2-.03,.3)}if(!OBJS['소변기'])mark('소변기',U[0],.8,U[1],nx,nz)}
 function wcFix(o,b){const [x0,z0,x1,z1]=b,w=x1-x0,l=z1-z0;const ds=doorsOf(o.id);if(!ds.length||polyArea(o.q.p[0][0])<(w*l)*.85)return;const dp=ds[0].p;
  const ax=w>l?'x':'z',L=Math.max(w,l),S=Math.min(w,l);if(S<2.6)return;const narrow=S<3.0;/* 좁은 남자 화장실(2.8 m): 칸 + 소변기만 */const lo=ax==='x'?x0:z0,hi=ax==='x'?x1:z1;const fromLo=(ax==='x'?dp[0]:dp[1])-lo<hi-(ax==='x'?dp[0]:dp[1]);
  const vlo=ax==='x'?z0:x0,vhi=ax==='x'?z1:x1;const Pt=(u,v)=>ax==='x'?[u,v]:[v,u];const gap=(ds[0].w||1.8)+.6,us=fromLo?lo+gap:lo+.25,ue=fromLo?hi-.25:hi-gap;const n=Math.min(Math.floor((ue-us)/1.0),o.nS||99);if(n<1)return;/* o.nS = 칸 수 상한(지하1층 직원 화장실 — dept_b1staff staffWC, 12/13) */
  const dv=ax==='x'?dp[1]:dp[0];const LOW=Math.abs(dv-vlo)>Math.abs(vhi-dv)/* 칸이 낮은 쪽 벽에 붙음 — 좁은 방(2.8 m)에서 '가운데보다 작나'로 판단하면 틀려서 변기·문·소변기가 반대로 갔음(광수 12/11) */;const stallV=LOW?[vlo+.12,vlo+1.45]:[vhi-1.45,vhi-.12];const sinkV=LOW?[vhi-.62,vhi-.12]:[vlo+.12,vlo+.62];
  const WN=fin(PAL.walnut,'칸막이'),HP=2.0,Y0=.1;/* 칸 높이 0.1~2.1 m */const DCL=[];
  const part=(u)=>{const [p0,q0]=Pt(u-.02,stallV[0]),[p1,q1]=Pt(u+.02,stallV[1]);box(Math.min(p0,p1),Math.min(q0,q1),Math.max(p0,p1),Math.max(q0,q1),Y0,HP,WN,{blk:false,top:WN})};
  for(let s=0;s<n;s++){const u=us+(ue-us-n)/2+s;{const [a0,b0]=Pt(u,stallV[0]),[a1,b1]=Pt(u+1,stallV[1]);const cx_=(a0+a1)/2,cz_=(b0+b1)/2;stamp(cx_,cz_,1,0,Math.abs(a1-a0)/2-.02,Math.abs(b1-b0)/2)}/* 칸 안은 길찾기 막힘(바닥판은 안 그림) */
   part(u);
   const back=LOW?-1:1,cv=(stallV[0]+stallV[1])/2+back*.3;const [tx,tz]=Pt(u+.5,cv);
   {const T0=Pt(u+.5,cv+back*.28),B0=Pt(u+.5,cv-back*.05);const ax2=ax==='x';box(T0[0]-(ax2?.2:.09),T0[1]-(ax2?.09:.2),T0[0]+(ax2?.2:.09),T0[1]+(ax2?.09:.2),.42,.32,'#F4F1EA',{blk:false});/* 물탱크 */
    cone(A.solid,[B0[0],0,B0[1]],[B0[0],.36,B0[1]],.13,.19,7,'#F4F1EA',true);cylA(A.solid,[B0[0],.36,B0[1]],[B0[0],.4,B0[1]],.2,7,'#F7F5F0',true);cylA(A.solid,[B0[0],.4,B0[1]],[B0[0],.405,B0[1]],.13,6,'#D9D4CC',true);/* 변기 */const L0=Pt(u+.5,cv+back*.16);obox(L0[0],L0[1],ax2?0:1,ax2?1:0,.06,.4,.4,.42,'#F7F5F0',{blk:false});/* 세운 뚜껑 */box(T0[0]-.03,T0[1]-.03,T0[0]+.03,T0[1]+.03,.74,.03,PAL.champ,{blk:false})}/* 물 내림 단추 */
   {/* 칸 문 = 안여닫이(칸 안쪽으로 열림, 광수 12/13 10:51 '안으로 열고 닫는 걸로' · 107 정리안): 앞면 = 고정 판 0.2 m + 문 0.72 m(경첩 = 고정 판 쪽).
     열린 문은 칸 안으로 70° — 변기와 안 닿음(문 반경 0.72 < 경첩~변기 0.75, 아래 WCSTAT doorClear로 검사). 통로로는 안 나옴 */
    const fv=LOW?stallV[1]:stallV[0];const open=s%3===2,DW=.72,hu=u+.23;
    {const p0=Pt(u+.02,fv),p1=Pt(u+.22,fv);const c_=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];obox(c_[0],c_[1],ax==='x'?1:0,ax==='x'?0:1,.2,.035,Y0,HP,WN,{blk:false,top:WN})}/* 고정 판 */
    const ang=open?70*Math.PI/180:0,du=Math.cos(ang),dv_=Math.sin(ang)*back;/* back = 칸 벽 쪽(안쪽) */const dr0=Pt(hu,fv),dr1=Pt(hu+DW*du,fv+DW*dv_);
    const mid=[(dr0[0]+dr1[0])/2,(dr0[1]+dr1[1])/2],dl=Math.hypot(dr1[0]-dr0[0],dr1[1]-dr0[1]);obox(mid[0],mid[1],(dr1[0]-dr0[0])/dl,(dr1[1]-dr0[1])/dl,dl,.035,Y0,HP,WN,{blk:false,top:WN});/* 칸 문(셋 중 하나 열림 — 안쪽으로) */
    {/* 문 열림 충돌(안쪽 기준): 경첩에서 변기 둘레까지 거리 − 문 폭 */const bc=Pt(u+.5,cv-back*.05),hp_=Pt(hu,fv);const cl=Math.hypot(bc[0]-hp_[0],bc[1]-hp_[1])-.2-DW;DCL.push(cl)}
    const nn=ax==='x'?[0,-back]:[-back,0];if(!open){const hp=Pt(u+.86,fv);obox(hp[0]+nn[0]*.03,hp[1]+nn[1]*.03,1,0,.02,.02,1.0,.15,PAL.champ,{blk:false});/* 샴페인 세로 손잡이 0.15 */
     if(s%3===1){const ip=Pt(u+.86,fv);plate(A.solid,ip[0]+nn[0]*.025,1.25,ip[1]+nn[1]*.025,nn[0],nn[1],.04,.04,.005,'#A8473C')}}/* 사용중만 작은 점 */
    {/* 빈칸 표시등(107 정리안 ⑤): 칸 문 위 가로 띠 작은 등 — 비면 초록·사용중 빨강(문 닫힌 칸 셋 중 하나 = 사용중) */const busy=!open&&s%3===1;const lp=Pt(u+.6,fv);plate(A.glow,lp[0]+nn[0]*.022,HP-.06,lp[1]+nn[1]*.022,nn[0],nn[1],.14,.025,.004,busy?'#C9574A':'#7FC79A'/* 허용 빛(기준.json 차분한 표시등) */)}
    if(!OBJS['화장실'])mark('화장실',tx,1,tz,0,1)}}
  part(us+(ue-us-n)/2+n);
  if(!narrow){const su0=fromLo?hi-1.7:lo+.2,su1=fromLo?hi-.2:lo+1.7;const [s0,t0]=Pt(su0,sinkV[0]),[s1,t1]=Pt(su1,sinkV[1]);
   box(Math.min(s0,s1),Math.min(t0,t1),Math.max(s0,s1),Math.max(t0,t1),.12,.68,fin(PAL.walnut,'칸막이'),{top:PAL.walnut});box(Math.min(s0,s1)-.02,Math.min(t0,t1)-.02,Math.max(s0,s1)+.02,Math.max(t0,t1)+.02,.8,.05,PAL.marble,{blk:false,top:PAL.marble});/* 월넛 앞판 + 대리석 상판 */
   const wall=LOW?sinkV[1]:sinkV[0],inn=LOW?-1:1,nn=ax==='x'?[0,inn]:[inn,0];
   for(const k of [.35,1.15]){const c=Pt(su0+k,(sinkV[0]+sinkV[1])/2);cone(A.solid,[c[0],.85,c[1]],[c[0],.97,c[1]],.12,.18,10,'#F4F1EA',true);cylA(A.solid,[c[0],.965,c[1]],[c[0],.975,c[1]],.14,10,'#D9D4CC',true);/* 흰 볼 */
    const fp=Pt(su0+k,wall+inn*.07);cylA(A.solid,[fp[0],.85,fp[1]],[fp[0],1.03,fp[1]],.015,6,PAL.champ);const fq=Pt(su0+k,wall+inn*.16);cylA(A.solid,[fp[0],1.03,fp[1]],[fq[0],1.03,fq[1]],.012,6,PAL.champ)}/* 샴페인 수전 */
   const mc=Pt((su0+su1)/2,wall+inn*.012);if(F.kind==="식품관")G.DEPT_FOOD.mirrors12.push([mc[0]+nn[0]*.15,mc[1]+nn[1]*.15,ax==="x"?1:0,ax==="x"?0:1]);plate(A.solid,mc[0]-nn[0]*.004,.6,mc[1]-nn[1]*.004,nn[0],nn[1],1.62,1.2,.006,fin('#D9D1C3','벽'));/* 세면대 뒤 돌 벽 */
   {/* 거울(12/12 공용 물건 직원 B — 눈검사 76~79 '면이 안 보임·칸막이에 가림'): 백화점 화장실식 뒤 빛 거울(테 없음, 기준서 2-4) — 벽에서 3 cm 띄운 통거울 1.05~1.92 m.
     ① 뒤 따뜻한 빛 테(거울보다 4 cm 크게 — 둘레로 빛이 새어 보임) ② 거울 판(옆 두께 = 연마한 밝은 모서리) ③ 비친 모습: 위 = 맞은편 천장·벽(밝음), 아래 = 맞은편 월넛 칸막이 + 칸 문 틈(세로 줄)
     ④ 비스듬 반사 줄 2(평행사변형) ⑤ 아래 샴페인 선반 띠(세면대 위 물건 받침). 모두 거울 한 장 범위 안 — 벽 보기로 벽이 낮아지면 같이 숨음 */
    const ux_=ax==='x'?1:0,uz_=ax==='x'?0:1,MW=1.44,MB=1.06,MT=1.92,MY=(MB+MT)/2,MH=MT-MB;const W=(o,y,d)=>V3(mc[0]+nn[0]*d+ux_*o,y,mc[1]+nn[1]*d+uz_*o),NN=[nn[0],0,nn[1]];
    const Q=(o0,o1,y0,y1,c,d,a,k)=>{k=k||0;face(a||A.solid,[W(o0,y0,d),W(o1,y0,d),W(o1+k,y1,d),W(o0+k,y1,d)],NN,c)};
    Q(-MW/2-.03,MW/2+.03,MB-.03,MT+.03,PAL.warm,.006,A.glow);/* ① 빛 테 */
    obox(mc[0]+nn[0]*.022,mc[1]+nn[1]*.022,ux_,uz_,MW,.02,MB,MH,'#D9DEDF',{blk:false,top:'#E4E8E8'});/* ② 거울 판(두께 2 cm, 앞면은 아래 비친 모습이 덮음) */
    const d0=.0325,RB=MB+.24;Q(-MW/2,MW/2,RB,MT,'#B9C6CB',d0);Q(-MW/2,MW/2,MT-.16,MT,'#D3DBDE',d0+.0005);/* ③ 비친 벽(은빛) + 위 천장 빛 */
    Q(-MW/2,MW/2,MB,RB,'#5F534A',d0);for(const o of [-.47,-.02,.43])Q(o,o+.016,MB+.01,RB,'#3A302A',d0+.0005);/* 비친 월넛 칸막이 윗부분 + 칸 문 틈(거울이라 조금 어둡고 회색빛) */
    Q(-.5,-.36,RB+.04,MT-.2,'#E6EDF0',d0+.001,A.solid,.18);Q(.2,.27,RB+.08,MT-.26,'#DFE7EA',d0+.001,A.solid,.16);/* ④ 비스듬 반사 줄 */
    obox(mc[0]+nn[0]*.05,mc[1]+nn[1]*.05,ux_,uz_,MW,.07,MB-.035,.022,PAL.champ,{blk:false});/* ⑤ 샴페인 선반 띠 */
    {const mq=[mc[0]+nn[0]*.03,mc[1]+nn[1]*.03];if(!OBJS['거울'])mark('거울',mq[0],1.1,mq[1],nn[0],nn[1])}}
   if(/여자/.test(o.n)){/* 파우더 자리: 작은 의자 2 — 세면대 옆(문 쪽)으로 긴 방향 한 줄(12/12 시설평면: 옛 자리는 의자 하나가 옆벽에 반쯤 묻혔음) */for(const k of [.5,1.05]){const c2=Pt(fromLo?su0-k:su1+k,(sinkV[0]+sinkV[1])/2);cylA(A.solid,[c2[0],0,c2[1]],[c2[0],.45,c2[1]],.17,10,PAL.walnut,true)}}}
  const ST=WCSTAT[o.id]={n:o.n,sex:/남자/.test(o.n)?'m':/여자/.test(o.n)?'f':'?',guest:o.k==='wc',stall:n,uri:0,sink:narrow?0:2,S:+S.toFixed(2),L:+L.toFixed(2),doorClear:+Math.min(...DCL).toFixed(3)};
  if(/남자/.test(o.n)){/* 소변기 줄(광수 12/13 11:47 'A로 해' — 개수는 원래대로: 손님 2·식품관 1·직원 o.uri. 10:51 늘린 소변기는 법 제7조(여 칸 ≥ 남 칸+소변기) 때문에 뺌):
     칸 맞은편 벽, 첫 자리 그대로(칸 줄 시작 + 0.3 m), 중심 0.9 m 간격, 소변기마다 칸막이(깊이 0.45·바닥 0.3 띄움·꼭대기 1.7 m, urinalBay — 이웃과 한 장) */
   const u0=o.uri||(F.kind==='식품관'?1:2),BW=.9,sL=us+(ue-us-n)/2,c0=sL+.3,wU=LOW?vhi-.1:vlo+.1,inV=LOW?-1:1,nrm=ax==='x'?[0,inV]:[inV,0];const seen=new Set();
   for(let k=0;k<u0;k++){const wp=Pt(c0+k*BW,wU);urinalBay(wp[0],wp[1],nrm[0],nrm[1],BW,{L:true,R:true,seen})}
   ST.uri=u0}
 }
if(PKU||ESCF)PK.escalators(HX());if(IS1F)L1.shell(HX());/* 발렛층(B2)·식품관(B1)도 같은 교차형 에스컬레이터(본계정 함수) */
for(const f_ of FRTQ)f_();MK('코어');
 // ---------- 방 속 설비(이름으로) — 가장 큰 네모(벽에서 0.5 m 안)에서 둘레 1.2 m 비우고 ----------
 function maxRect(ix,m){const k=Math.ceil(m/CS);const inR=new Uint8Array(N);for(let q=0;q<N;q++)inR[q]=reg[q]===ix&&!blk[q]?1:0;
  const ok=new Uint8Array(N);const ps=new Int32Array((W+1)*(H+1));for(let j=0;j<H;j++)for(let i=0;i<W;i++)ps[(j+1)*(W+1)+i+1]=inR[j*W+i]+ps[j*(W+1)+i+1]+ps[(j+1)*(W+1)+i]-ps[j*(W+1)+i];
  const S=(a,b,c,d)=>ps[d*(W+1)+c]-ps[b*(W+1)+c]-ps[d*(W+1)+a]+ps[b*(W+1)+a];for(let j=k;j<H-k;j++)for(let i=k;i<W-k;i++)if(S(i-k,j-k,i+k+1,j+k+1)===(2*k+1)*(2*k+1))ok[j*W+i]=1;
  const ht=new Int32Array(W);let best=null,ba=0;for(let j=0;j<H;j++){for(let i=0;i<W;i++)ht[i]=ok[j*W+i]?ht[i]+1:0;const st=[];for(let i=0;i<=W;i++){const h=i<W?ht[i]:0;let s=i;while(st.length&&st[st.length-1][1]>=h){const [p,hh]=st.pop();const a=hh*(i-p);if(a>ba){ba=a;best=[p,j-hh+1,i,j+1]}s=p}st.push([s,h])}}
  return best&&[gx0+best[0]*CS,gz0+best[1]*CS,gx0+best[2]*CS,gz0+best[3]*CS]}
 if(FD&&F.kind==='식품관'&&FD.corrSeats)FD.corrSeats(HX({o:{id:'corridor',n:'복도'}}));/* 식품관 손님 복도 벤치 섬(12/12 수용인원) */
 const SVC=1.2;let RACKLEFT=opt.rackM||(park&&!SP?4.8:7.2);/* 발렛층(B2) 창고는 팔레트도 있어 선반 4.8 m(12/12 삼각형) */
 for(const o of REG){if(o.t!=='room'||o.c==='parking')continue;let R0=maxRect(o.ix,.5);if(!R0)continue;const nm=o.n;
  const cxm=(R0[0]+R0[2])/2,czm=(R0[1]+R0[3])/2;let I=[R0[0]+SVC-.3,R0[1]+SVC-.3,R0[2]-SVC+.3,R0[3]-SVC+.3];let iw=I[2]-I[0],il=I[3]-I[1];
  if((iw<1.2||il<1.2)&&o.staff){const R1=maxRect(o.ix,.25);if(R1)R0=R1;/* 작은 설비실: 문 쪽 한 면만 1.2 m 비우고(사람이 서서 다루는 쪽) 나머지는 벽에 붙임(0.45 m) */const ds=DOORS.filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip);const dp=ds.length?ds[0].p:[cxm,czm];
   const sh=[.05,.05,.05,.05];for(const d of (ds.length?ds:[{p:dp}])){const q=d.p;const dd=[Math.abs(q[0]-R0[0]),Math.abs(q[1]-R0[1]),Math.abs(R0[2]-q[0]),Math.abs(R0[3]-q[1])];sh[dd.indexOf(Math.min(...dd))]=SVC-.55}/* 문마다 그 쪽 면은 1.2 m 비움 */
   I=[R0[0]+sh[0],R0[1]+sh[1],R0[2]-sh[2],R0[3]-sh[3]];iw=I[2]-I[0];il=I[3]-I[1]}
  if(opt.dbg)console.log(nm,R0.map(v=>v.toFixed(1)).join(","),"I",I.map(v=>v.toFixed(1)).join(","));if(IS1F&&L1.room&&L1.room(HX({o,I,R0,wasteRoom,maxRect})))continue;/* 1층 하역장·검품장(dept_1f.js) */if(FD&&F.kind==='식품관'&&FD.kindOf(nm)){FD.room(HX({o,wasteRoom,cartRoom}));continue}/* 식품관 매장 안(dept_food.js, Duet2 2026-12-11) */if(/쓰레기/.test(nm)){wasteRoom(I);continue}if(/대차/.test(nm)){cartRoom(I);continue}if(/창고|보관/.test(nm)){const R1=maxRect(o.ix,.05)||R0;const dd=DOORS.filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip);const rk=racks(R1,dd,o.ix);if(park&&!SP&&/뒷구역 창고/.test(nm))pallets(R1,dd,rk);continue}if(!/저수조|소화수조|물탱크/.test(nm)){let lx=cxm,lz=czm;if(o.staff){const d0=DOORS.find(d=>(d.a===o.id||d.b===o.id)&&!d.skip);if(d0){lx=cxm+(d0.p[0]-cxm)*.6;lz=czm+(d0.p[1]-czm)*.6}}/* 설비실 이름은 문 쪽으로 비켜(설비를 안 가리게) */label(nm.replace(/-\d+$/,'').replace(/·방재 설비$/,'(방재)'),lx,lz,{bg:o.staff?'#5a4632':'#2b4e7e',y:o.staff?WALLH+.1:WALLH+.25})}/* 물탱크 방은 탱크마다 이름 */if(iw<.6||il<.6)continue;const hmax=Math.min(F.h-.7,3.0);
  if(/저수조|소화수조|물탱크/.test(nm)){const ax=iw>il;const L=ax?iw:il;const n=L>9?2:1;const seg=(L-(n-1)*SVC)/n;for(let s=0;s<n;s++){const a0=(ax?I[0]:I[1])+s*(seg+SVC),a1=a0+seg;const r=ax?[a0,I[1],a1,I[3]]:[I[0],a0,I[2],a1];tank(r,hmax,s===0?'저수조':'소화수조')}}
  else if(/냉동기|보일러/.test(nm)&&Math.min(iw,il)>4.5&&Math.max(iw,il)>14){bigPlant(I)}/* 나선 램프 뒤 큰 기계실 28×8.4 m(남쪽 띠)도 큰 배치 */
  else if(/소화·급수|급수 펌프|소화 펌프/.test(nm)){pumpRoom(I)}
  else if(/연료 탱크/.test(nm)){fuelRoom(I)}
  else if(/팬룸/.test(nm)){fanRoom(I)}
  else if(/발전기/.test(nm)){genRoom(I,R0,iw,il)}
  else if(/냉동기|보일러|기계실/.test(nm)&&!/공조/.test(nm)){/* 기계실(공조)은 아래 공조기 */const ax=iw>=il;const cxm=(I[0]+I[2])/2,czm=(I[1]+I[3])/2;const L=ax?iw:il,D=Math.min(ax?il:iw,1.4);const g=.35,a=(ax?I[0]:I[1]),Lc=Math.min(L*.55,2.4),Lb=L-Lc-g;/* 냉동기 + 보일러 둘 다(좁은 방은 사이 0.35 m) */const rc=ax?[a,czm-D/2,a+Lc,czm+D/2]:[cxm-D/2,a,cxm+D/2,a+Lc];chiller(rc,ax);if(Lb>=.8){const rb=ax?[a+Lc+g,czm-D/2,a+L,czm+D/2]:[cxm-D/2,a+Lc+g,cxm+D/2,a+L];boiler(rb,ax)}}
  else if(/집수정|펌프|저류조/.test(nm)){sump(I)}
  else if(/전기실|수변전/.test(nm)){elecRoom(o,R0)}
  else if(/통신|방재/.test(nm)){commRoom(o,R0)}
  else if(/공조/.test(nm)){ahuRoom(o,R0)}
  else if(/창고|보관/.test(nm)){const R1=maxRect(o.ix,.05)||R0;racks(R1,DOORS.filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip),o.ix)}}
 valetZone();lobbyFill();driverRoom();
 // 서 큰 로비·발렛 라운지 채우기(본계정 눈검사 12/11 #11 "거의 빈 방"): 공통 틀 의자(PK.bench)·안내판(PK.lobbyBoard)·정산기 섬(PK.payStation) + 화분. 가운데 동서 길(동쪽 문 ↔ 서쪽 홀)은 비움
 // 잎·나무 공통 틀(12/12 공용 물건 직원 B — 눈검사 72~77 '원뿔·덩어리 잎 = 장난감'): 모든 층 화분·큰화분·화분섬·화분칸막이가 이 함수 하나(dept_food.js는 H.plant).
 //  잎 = 가운데 맥에서 접힌 잎판(삼각형 2 — 한쪽 밝고 한쪽 어두움) · 잎마다 방향·기울기·길이 다름(자리마다 같은 씨앗 → 늘 같은 모양) · 나무는 줄기 + 갈래 가지 끝에 잎 무리, 덤불은 땅에서 바로 잎 무리
 //  o: y 흙 높이 · h 잎 높이 · r 퍼짐 · n 잎 수 · leaf 잎 길이 · trunk 줄기(나무) · nb 가지 수 · nc 덤불 무리 수 · c 잎 색들 · seed
 function plant(x,z,o){o=o||{};const y0=o.y||0,Hh=o.h||1.2,Rr=o.r||.4,n=o.n||24,LL=o.leaf||.2;let sd=Math.abs(Math.sin((o.seed||0)+x*12.9898+z*78.233)*43758.5453)%1;const rnd=()=>(sd=Math.abs(Math.sin(sd*91.7+.31)*43758.5453)%1);
  const SH=(h,k)=>{const v=parseInt(h.slice(1),16);const f=c=>Math.max(0,Math.min(255,Math.round(c*k)));return'#'+[f(v>>16),f((v>>8)&255),f(v&255)].map(q=>q.toString(16).padStart(2,'0')).join('')};
  const GR=o.c||['#4F6E4A','#5E7F4A','#6B8A63','#44633F'],BK='#6B5644',cl=[];
  const tN=(a,b,c)=>{const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];if(nn[1]<0)nn=nn.map(v=>-v);const l=Math.hypot(...nn)||1;return nn.map(v=>v/l)};
  if(o.trunk){const tH=y0+Hh*.5;cylA(A.solid,[x,y0,z],[x,tH,z],o.tw||.045,5,BK);const nb=o.nb||3;for(let b=0;b<nb;b++){const a=b/nb*Math.PI*2+rnd()*.8;const tp=[x+Math.cos(a)*Rr*.42,tH+Hh*(.14+.1*rnd()),z+Math.sin(a)*Rr*.42];cylA(A.solid,[x,tH-.06,z],tp,(o.tw||.045)*.5,4,BK);cl.push([tp[0],tp[1]+.08,tp[2],Rr*.5])}cl.push([x,y0+Hh*.84,z,Rr*.55])}/* 가지 끝 무리 + 꼭대기 무리가 서로 겹쳐 둥근 수관 하나 *//* 줄기 + 갈래 가지(끝마다 잎 무리) + 꼭대기 무리 */
  else{const nc=o.nc||3;for(let c=0;c<nc;c++){const a=c/nc*Math.PI*2+rnd(),r=nc>1?Rr*.42:0;cl.push([x+Math.cos(a)*r,y0+Hh*(.4+.2*rnd()),z+Math.sin(a)*r,Rr*.55])}}
  const CORE=o.core||'#4A6943';for(const c of cl){const rc=c[3],q=rnd()*Math.PI,E=[0,1,2,3,4,5].map(k=>{const t=q+k*Math.PI/3,r=rc*(.9+.1*rnd());return[c[0]+Math.cos(t)*r,c[1]+(rnd()-.5)*rc*.15,c[2]+Math.sin(t)*r]}),T=[c[0],c[1]+rc*.85,c[2]],B=[c[0],c[1]-rc*.5,c[2]];
   for(let k=0;k<6;k++){const e0=E[k],e1=E[(k+1)%6];for(const [tp,sh] of [[T,1],[B,.7]]){const m=[(e0[0]+e1[0]+tp[0])/3-c[0],(e0[1]+e1[1]+tp[1])/3-c[1],(e0[2]+e1[2]+tp[2])/3-c[2]];face(A.solid,[e0,e1,tp],m,SH(CORE,sh*(k%2?.93:1)))}}}/* 잎 무리 속(둥근 12면 덩이, 그늘 색 — 잎판 사이로 비어 보이지 않게) */
  for(let i=0;i<n;i++){const c=cl[i%cl.length],rc=c[3],a=rnd()*Math.PI*2,e=-.3+rnd()*1.55,L=LL*(.8+rnd()*.4),W=L*.36;
   const d=[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)],b0=[c[0]+d[0]*rc*.78,c[1]+d[1]*rc*.72,c[2]+d[2]*rc*.78];
   const ta=a+(rnd()<.5?1:-1)*(.6+rnd()*.9);let tg=[Math.cos(ta)-d[0]*Math.cos(ta-a)*Math.cos(e),-.35,Math.sin(ta)-d[2]*Math.cos(ta-a)*Math.cos(e)];
   let dr=[tg[0]+d[0]*.55,tg[1]+d[1]*.55,tg[2]+d[2]*.55];{const l=Math.hypot(...dr)||1;dr=dr.map(v=>v/l)}/* 잎은 덩이 겉면을 따라 눕고 바깥으로 조금 들림 — 공중에 뜬 잎 없음 */
   let sv=[d[1]*dr[2]-d[2]*dr[1],d[2]*dr[0]-d[0]*dr[2],d[0]*dr[1]-d[1]*dr[0]];{const l=Math.hypot(...sv);sv=l<.2?[W,0,0]:sv.map(v=>v/l*W)}
   const tp=[b0[0]+dr[0]*L,b0[1]+dr[1]*L,b0[2]+dr[2]*L],md=[b0[0]+dr[0]*L*.45-d[0]*W*.2,b0[1]+dr[1]*L*.45-d[1]*W*.2,b0[2]+dr[2]*L*.45-d[2]*W*.2];
   const p1=[md[0]+sv[0],md[1]+sv[1],md[2]+sv[2]],p2=[md[0]-sv[0],md[1]-sv[1],md[2]-sv[2]],cc=GR[i%GR.length];
   const hk=0.76+0.38*Math.max(0,Math.min(1,(md[1]-y0)/Math.max(.35,Hh)));/* 곡선 사옥 ⑥ shadeByHeight: 아래 잎 깊고 위 잎 밝게 */
   const oN=(p,q,r)=>{let nn=tN(p,q,r);if(nn[0]*d[0]+nn[1]*d[1]+nn[2]*d[2]<0)nn=nn.map(v=>-v);return nn};face(A.solid,[b0,p1,tp],oN(b0,p1,tp),SH(cc,1.12*hk));face(A.solid,[b0,tp,p2],oN(b0,tp,p2),SH(cc,.84*hk))}}/* 접힌 잎판(덩이 겉에 붙어 겹침, 바깥을 봄) */
 /* 흙 윗면(위를 보는 n각 판, 삼각형 n−2) */function soil(x,y,z,r,n){const P=[];for(let k=0;k<n;k++){const t=k/n*Math.PI*2;P.push(V3(x+Math.cos(t)*r,y,z+Math.sin(t)*r))}for(let k=1;k<n-1;k++)face(A.solid,[P[0],P[k],P[k+1]],[0,1,0],'#4A3A2C')};
 function pot(px,pz){cyl(px,pz,.26,0,.55,'#3a3c40',{seg:8});cylA(A.solid,[px,.55,pz],[px,.58,pz],.27,8,PAL.dstone);soil(px,.585,pz,.22,8);plant(px,pz,{y:.57,h:.62,r:.26,n:14,leaf:.23,nc:3});stamp(px,pz,1,0,.3,.3)}/* 화분 테 + 흙 + 공통 잎(덤불) */
 function lobbyFill(){if(!PK||!PK.bench||SP)return;/* 발렛층(B2)만 — 손님 직접 주차층(B3~B5)은 dept_park lobby()가 채움(12/12: 여기서도 그려서 화장실 앞 벽·문과 겹쳤음) */const H=HX();const L=REG.find(r=>r.t==='room'&&/서 큰 로비/.test(r.n));
  if(L&&F.n==='B2'&&PK.westLobby){LOBBY_SEATS=PK.westLobby(H,L)}/* 지하2층 서 큰 로비 2안(광수 12/12 19:18, dept_park westLobby) */
  else if(L){const rings=L.r.p[0];let x1=-1e9,z1=-1e9;for(const q of rings[0]){x1=Math.max(x1,q[0]);z1=Math.max(z1,q[1])}const X=x1-7.1,IN=(x,z)=>pip(rings,x,z);
   for(const zs of [[-11.5,-13.5],[-27.5,-29.5]])/* 섬마다 2줄(12/12 삼각형 아낌 — 발렛 라운지 가구에 씀) */for(const dz_ of zs){const z=z1+dz_;if(!IN(X,z))continue;for(const sg of [1,-1])PK.bench(H,{x:X,z,dx:0,dz:1,nx:sg,nz:0})}/* 등 맞댄 의자 섬 2(3+3씩) */
   for(const dz_ of [-10.1,-25.9])if(IN(X,z1+dz_)){pot(X,z1+dz_);mark('로비화분',X,.9,z1+dz_,1,0)}/* 섬 끝 화분(공용 pot → 공통 잎 plant) */
   {const z=z1-33.2;if(IN(X,z))for(const sg of [1,-1])PK.payStation(H,{x:X,z,dx:0,dz:1,nx:sg,nz:0})}/* 정산기 섬(등 맞댐) */
   {const z=z1-25.6;if(IN(x1-.3,z))(PK.standBoard||PK.lobbyBoard)(H,{x:x1,z,dx:0,dz:1,nx:-1,nz:0})}/* 동쪽 벽 층 안내도 = S14 서 있는 안내도(B1과 같은 공용 모양, 12/12) *//* 동쪽 벽 층 안내판 */}
  /* 발렛 라운지 의자는 valetLounge()로 옮김(12/12) */}
 // 조립식 물탱크(SMC 판 1 m): 콘크리트 받침 + 철 받침보 · 1 m 판 칸 · 바깥 보강 틀(세로·가로 철 띠) · 윗면 점검구(뚜껑·손잡이) · 통기관(굽은 관) · 수위계(투명 관) · 바깥 사다리(등받이 고리) · 나가는 관·밸브 · 옆면 이름
 function tank(r,h,nm){const [x0,z0,x1,z1]=r;const ax=x1-x0>z1-z0;box(x0-.1,z0-.1,x1+.1,z1+.1,0,.12,'#b8b4ac',{top:'#c4c0b8'});/* 콘크리트 받침 */
  for(let u=(ax?x0:z0)+.25;u<(ax?x1:z1);u+=1){if(ax)box(u-.06,z0,u+.06,z1,.12,.15,'#4a4e53',{blk:false});else box(x0,u-.06,x1,u+.06,.12,.15,'#4a4e53',{blk:false})}/* 철 받침보 */
  const y0=.27,yt=y0+h;box(x0+.03,z0+.03,x1-.03,z1-.03,y0,h,'#d3dbe0',{top:'#c7d0d6',blk:false});stamp((x0+x1)/2,(z0+z1)/2,1,0,(x1-x0)/2,(z1-z0)/2);
  for(let y=1;y<h-.1;y+=1)box(x0+.01,z0+.01,x1-.01,z1-.01,y0+y-.015,.03,'#b4bfc7',{blk:false,noTop:1});/* 판 이음(가로) */
  const SA=FINE(A.solid,h);/* 판 이음 = 몸통 겉면에 붙인 얇은 띠 한 장(상자 10 → 2 삼각형, 12/12 B2 빈 방 채울 몫) */
  const zq=(x,z,nz_)=>face(SA,[V3(x-.015,y0,z),V3(x+.015,y0,z),V3(x+.015,y0+h,z),V3(x-.015,y0+h,z)],[0,0,nz_],'#b4bfc7'),xq=(x,z,nx_)=>face(SA,[V3(x,y0,z-.015),V3(x,y0,z+.015),V3(x,y0+h,z+.015),V3(x,y0+h,z-.015)],[nx_,0,0],'#b4bfc7');
  for(let x=x0+1;x<x1-.3;x+=1){zq(x,z0+.025,-1);zq(x,z1-.025,1)}for(let z=z0+1;z<z1-.3;z+=1){xq(x0+.025,z,-1);xq(x1-.025,z,1)}
  for(let u=(ax?x0:z0)+2;u<(ax?x1:z1)-.5;u+=2){/* 보강 띠 = 겉면에서 6 cm 뜬 띠 앞면 + 옆 두 면(상자 8 → 6, 작은 받침쇠 4개는 뺌 — 폰 거리에서 안 보임, 12/12) */
   for(const sd of [-1,1]){const zf=ax?(sd<0?z0-.06:z1+.06):0,xf=ax?0:(sd<0?x0-.06:x1+.06),zb=ax?(sd<0?z0:z1):0,xb=ax?0:(sd<0?x0:x1);
    if(ax){face(SA,[V3(u-.05,y0,zf),V3(u+.05,y0,zf),V3(u+.05,y0+h,zf),V3(u-.05,y0+h,zf)],[0,0,sd],'#5b6168');for(const e of [-.05,.05])face(SA,[V3(u+e,y0,zb),V3(u+e,y0,zf),V3(u+e,y0+h,zf),V3(u+e,y0+h,zb)],[Math.sign(e),0,0],'#4d5258')}
    else{face(SA,[V3(xf,y0,u-.05),V3(xf,y0,u+.05),V3(xf,y0+h,u+.05),V3(xf,y0+h,u-.05)],[sd,0,0],'#5b6168');for(const e of [-.05,.05])face(SA,[V3(xb,y0,u+e),V3(xf,y0,u+e),V3(xf,y0+h,u+e),V3(xb,y0+h,u+e)],[0,0,Math.sign(e)],'#4d5258')}}}/* 바깥 보강 틀(철 띠) */
  {const tq=(a,b,c,d)=>face(FINE(A.solid,Math.max(c-a,d-b)),[V3(a,yt+.005,b),V3(c,yt+.005,b),V3(c,yt+.005,d),V3(a,yt+.005,d)],[0,1,0],'#b4bfc7');for(let x=x0+1;x<x1-.3;x+=1)tq(x-.015,z0+.03,x+.015,z1-.03);for(let z=z0+1;z<z1-.3;z+=1)tq(x0+.03,z-.015,x1-.03,z+.015)}/* 윗면 판 이음(1 m 격자 — 긴 줄로) */
  const mh=ax?[x0+1.0,z1-.9]:[x1-.9,z0+1.0];cyl(mh[0],mh[1],.34,yt,.12,'#9aa6ae',{blk:false,seg:14});cyl(mh[0],mh[1],.3,yt+.12,.03,'#7d8a93',{blk:false,seg:14});box(mh[0]-.12,mh[1]-.02,mh[0]+.12,mh[1]+.02,yt+.15,.04,'#5b6168',{blk:false});/* 점검구 + 뚜껑 손잡이 */
  {const v=ax?[x1-1.2,(z0+z1)/2]:[(x0+x1)/2,z1-1.2];cylA(A.solid,[v[0],yt,v[1]],[v[0],yt+.45,v[1]],.05,8,'#e9e9e6');cylA(A.solid,[v[0],yt+.45,v[1]],[v[0]+.25,yt+.45,v[1]],.05,8,'#e9e9e6');cylA(A.solid,[v[0]+.25,yt+.45,v[1]],[v[0]+.25,yt+.3,v[1]],.05,8,'#e9e9e6')}/* 통기관(굽은 관) */
  const side=ax?[0,1]:[1,0],sx=ax?0:x1+.06,sz=ax?z1+.06:0;/* 사다리·수위계는 남(또는 동)쪽 면 — 문 쪽에서 보임 */
  {const lp=ax?[x0+1.6,z1+.18]:[x1+.18,z0+1.6],lv=ax?[1,0]:[0,1];for(const s_ of [-.22,.22])box(lp[0]+lv[0]*s_-.02,lp[1]+lv[1]*s_-.02,lp[0]+lv[0]*s_+.02,lp[1]+lv[1]*s_+.02,y0,h+1.0,'#9aa0a6',{blk:false});
   for(let y=y0+.3;y<yt+.9;y+=.3){const a_=[lp[0]-lv[0]*.22+side[0]*.016,lp[1]-lv[1]*.22+side[1]*.016],b_=[lp[0]+lv[0]*.22+side[0]*.016,lp[1]+lv[1]*.22+side[1]*.016];face(SA,[V3(a_[0],y,a_[1]),V3(b_[0],y,b_[1]),V3(b_[0],y+.025,b_[1]),V3(a_[0],y+.025,a_[1])],[side[0],0,side[1]],'#9aa0a6');face(SA,[V3(a_[0],y+.025,a_[1]),V3(b_[0],y+.025,b_[1]),V3(b_[0]-side[0]*.03,y+.025,b_[1]-side[1]*.03),V3(a_[0]-side[0]*.03,y+.025,a_[1]-side[1]*.03)],[0,1,0],'#aab0b6')}/* 발판 = 앞면 + 윗면(12/12 삼각형) */
   for(let y=y0+2.2;y<yt+1.0;y+=.5){const Q=(a,b)=>[lp[0]+lv[0]*a+side[0]*b,y,lp[1]+lv[1]*a+side[1]*b];cylA(A.solid,Q(-.22,0),Q(-.32,.6),.015,4,'#9aa0a6');cylA(A.solid,Q(.22,0),Q(.32,.6),.015,4,'#9aa0a6');cylA(A.solid,Q(-.32,.6),Q(.32,.6),.015,4,'#9aa0a6')}{const Q=(a,b,y)=>[lp[0]+lv[0]*a+side[0]*b,y,lp[1]+lv[1]*a+side[1]*b];for(const a of [-.32,.32])cylA(A.solid,Q(a,.6,y0+2.2),Q(a,.6,yt+.95),.012,4,'#9aa0a6')}/* 등받이 고리: 레일에서 나와 둘러싼 ㄷ자 + 세로 띠 2 */
   mark('물탱크_사다리',lp[0],yt*.6,lp[1],side[0],side[1])}
  {const gp=ax?[x0+.5,z1+.05]:[x1+.05,z0+.5];cylA(A.solid,[gp[0],y0+.2,gp[1]],[gp[0],yt-.2,gp[1]],.03,6,'#bfe4f2');cylA(A.solid,[gp[0],y0+.2,gp[1]],[gp[0],y0+h*.7,gp[1]],.022,6,'#3b7fc4')}/* 수위계(투명 관 + 물) */
  {const py=.6,p0=ax?[x1,z0+.8]:[x0+.8,z1],dir=ax?[1,0]:[0,1];const e=[p0[0]+dir[0]*.7,py,p0[1]+dir[1]*.7];cylA(A.solid,[p0[0],py,p0[1]],e,.08,10,'#3b6ea8');cylA(A.solid,e,[e[0],F.h-.3,e[2]],.08,10,'#3b6ea8');
   cylA(A.solid,[p0[0]+dir[0]*.25,py,p0[1]+dir[1]*.25],[p0[0]+dir[0]*.35,py,p0[1]+dir[1]*.35],.13,10,'#2a2d31',true);cylA(A.solid,[p0[0]+dir[0]*.3,py+.1,p0[1]+dir[1]*.3],[p0[0]+dir[0]*.3,py+.28,p0[1]+dir[1]*.3],.02,5,'#8a8f95');cylA(A.solid,[p0[0]+dir[0]*.3,py+.28,p0[1]+dir[1]*.3],[p0[0]+dir[0]*.3,py+.31,p0[1]+dir[1]*.3],.14,12,'#c0392b',true)}/* 나가는 관·밸브 */
  LABELS.push({t:nm,x:ax?(x0+x1)/2:x1+.04,z:ax?z1+.04:(z0+z1)/2,y:y0+h*.62,w:1.6,kind:'wall',nx:ax?0:1,nz:ax?1:0,fg:'#2f4a63'});mark('물탱크',(x0+x1)/2,yt*.7,(z0+z1)/2,side[0],side[1])}
 // 비상 발전기: 받침 틀(방진 고무) · 엔진(노랑, 실린더 머리 줄·방열 덮개) · 발전기(파랑 원통 + 단자함) · 라디에이터(격자 + 팬 덮개) · 배기: 위로 → 소음기(천장 밑 가로) → 끝 벽 속으로 · 연료 탱크(하루 탱크, 유량계) · 제어반
 // 비상 발전기실(12/12 팀장 '실물 크기로·발전기실 구성으로'): 큰 방은 1500 kW급 2대 나란히(CAT 3512B 5.28×2.29×2.41 m — 배율 u 2.05·v 2.1·y 1.7) + 제어반 3면(앞 1.2 m 작업 공간 노랑 빗금) + 급기·배기 루버(양 끝 벽) + 케이블 트레이(제어반 → 발전기, 천장 밑) + 소화기 2 + 발전기 둘레 노랑 안전선
 function genRoom(I,R0,iw,il){const ax=iw>=il;const cxm=(I[0]+I[2])/2,czm=(I[1]+I[3])/2;const K={u:2.05,v:2.1,y:1.7};const Lr=4.4,Dr=1.7;
  const LW=Lr*K.u,DW=Dr*K.v,big=(ax?iw:il)>=LW&&(ax?il:iw)>=2*DW+1.6;
  if(!big){const L=Math.min(ax?iw:il,Lr),D=Math.min(ax?il:iw,Dr);const r=ax?[cxm-L/2,czm-D/2,cxm+L/2,czm+D/2]:[cxm-D/2,czm-L/2,cxm+D/2,czm+L/2];genset(r,ax);return}
  const SA=FINE(A.solid,3),Y='#E2B634',K2='#2B2A28';const fl=(a,b,c,d,col,y)=>face(FINE(A.solid,Math.max(c-a,d-b)),[V3(a,y||.03,b),V3(c,y||.03,b),V3(c,y||.03,d),V3(a,y||.03,d)],[0,1,0],col);
  const ua=(ax?cxm:czm)-LW/2,offs=[-(DW/2+.8),DW/2+.8];
  for(const off of offs){const vc=(ax?czm:cxm)+off;const r=ax?[ua,vc-DW/2,ua+LW,vc+DW/2]:[vc-DW/2,ua,vc+DW/2,ua+LW];genset(r,ax,K);
   /* 둘레 노랑 안전선(0.6 m 띄움, 폭 8 cm) */const m=.6,a0=r[0]-m,b0=r[1]-m,a1=r[2]+m,b1=r[3]+m,w=.08;fl(a0,b0,a1,b0+w,Y);fl(a0,b1-w,a1,b1,Y);fl(a0,b0,a0+w,b1,Y);fl(a1-w,b0,a1,b1,Y)}
  /* 제어반 3면: 발전기 라디에이터 반대(엔진 쪽) 끝 벽 앞, 가운데 */const uw=(ax?R0[0]:R0[1])-.35,dep=.6,cw=.8;let v0=(ax?czm:cxm)-1.2;/* 그 벽에 문이 있으면 제어반·작업 공간(폭 2.6)을 문 열린 폭 + 0.6 m 밖으로 비켜 놓음(벽검사 12/12 — B2 발전기실 문 앞을 제어반이 막음, 검사 69) */{const R0u=ax?R0[0]:R0[1],lo=(ax?I[1]:I[0]),hi=(ax?I[3]:I[2]);const hit=v=>DOORS.some(d=>!d.skip&&Math.abs((ax?d.p[0]:d.p[1])-R0u)<1.0&&(ax?d.p[1]:d.p[0])+d.w/2+.6>v-.1&&(ax?d.p[1]:d.p[0])-d.w/2-.6<v+2.5);if(hit(v0)){let best=null;for(let k=1;k<=60;k++)for(const sg of [1,-1]){const v=v0+sg*k*.25;if(best===null&&v-.1>=lo&&v+2.5<=hi&&!hit(v))best=v}if(best!==null)v0=best}}
  for(let k=0;k<3;k++){const va=v0+k*cw,vb=va+cw-.01;if(ax)box(uw,va,uw+dep,vb,0,2.1,'#DCD9D1',{top:'#CFCBC2'});else box(va,uw,vb,uw+dep,0,2.1,'#DCD9D1',{top:'#CFCBC2'});
   const fx=uw+dep+.004,fq=(a,b,y0,y1,c)=>ax?face(SA,[V3(fx,y0,a),V3(fx,y0,b),V3(fx,y1,b),V3(fx,y1,a)],[1,0,0],c):face(SA,[V3(a,y0,fx),V3(b,y0,fx),V3(b,y1,fx),V3(a,y1,fx)],[0,0,1],c);
   fq(va+cw/2-.006,va+cw/2+.006,.1,2.0,'#9C988F');fq(va+.1,vb-.1,1.55,1.8,'#2B3440');for(let j=0;j<3;j++)fq(va+.15+j*.18,va+.23+j*.18,1.35,1.43,['#3f9d5a','#c9574a','#e8c27a'][j]);fq(va+.12,va+.28,.95,1.1,'#F4F1EA')}
  {const a=uw+dep,b=v0-.1,c=uw+dep+1.2,d=v0+3*cw+.1;const R_=ax?[a,b,c,d]:[b,a,d,c];/* 제어반 앞 작업 공간 1.2 m: 노랑 테두리 + 빗금(검정) */fl(R_[0],R_[1],R_[2],R_[3],'#F2D46B',.026);for(let t=.3;t<(d-b);t+=.45){const p=b+t;if(ax)fl(a+.08,p-.05,c-.08,p+.05,K2,.034);else fl(p-.05,a+.08,p+.05,c-.08,K2,.034)}
   const m=ax?[uw+dep,v0+1.2]:[v0+1.2,uw+dep];mark('발전기제어반',m[0],1.2,m[1],ax?1:0,ax?0:1)}
  /* 케이블 트레이: 제어반 위 → 천장 밑 → 발전기 단자함 위까지(사다리형 2줄 레일 + 가로대) */{const y=F.h-.55,tw=.4;for(const off of offs){const vc=(ax?czm:cxm)+off,u0=uw+dep*.5,u1=ua+LW*.3;const ra=(p,q,c)=>ax?box(Math.min(p,q),vc-tw/2,Math.max(p,q),vc+tw/2,y,.06,c,{blk:false}):box(vc-tw/2,Math.min(p,q),vc+tw/2,Math.max(p,q),y,.06,c,{blk:false});ra(u0,u1,'#9aa0a6')}
   const vA=(ax?czm:cxm)+offs[0],vB=(ax?czm:cxm)+offs[1],u=uw+dep*.5,vR=v0+1.2,vL=Math.min(vA,vB,vR),vH=Math.max(vA,vB,vR);if(ax)box(u-tw/2,vL,u+tw/2,vH,y,.06,'#9aa0a6',{blk:false});else box(vL,u-tw/2,vH,u+tw/2,y,.06,'#9aa0a6',{blk:false});
   {const p=ax?[u,0,vR]:[vR,0,u];cylA(A.solid,[p[0],2.1,p[2]],[p[0],y,p[2]],.12,6,'#8a8f95')}/* 제어반 → 트레이 세움 관 */}
  /* 급기·배기 루버: 발전기 양 끝 벽(라디에이터 쪽 = 배기, 제어반 쪽 벽 = 급기는 제어반 옆) — 벽에 붙은 금속 틀 + 비스듬 날개 */{const lv=(u,vc,nu,w,h)=>{const y0=F.h-.4-h;for(let k=0;k<=Math.round(h/.12);k++){const y=y0+k*.12;if(ax)face(SA,[V3(u,y,vc-w/2),V3(u,y,vc+w/2),V3(u+nu*.06,y+.09,vc+w/2),V3(u+nu*.06,y+.09,vc-w/2)],[nu*.7,.7,0],'#8F949A');else face(SA,[V3(vc-w/2,y,u),V3(vc+w/2,y,u),V3(vc+w/2,y+.09,u+nu*.06),V3(vc-w/2,y+.09,u+nu*.06)],[0,.7,nu*.7],'#8F949A')}
    for(const [a,b,c,d] of [[-w/2,-w/2+.06,y0,y0+h],[w/2-.06,w/2,y0,y0+h],[-w/2,w/2,y0,y0+.06],[-w/2,w/2,y0+h-.06,y0+h]]){if(ax)face(SA,[V3(u+nu*.065,c,vc+a),V3(u+nu*.065,c,vc+b),V3(u+nu*.065,d,vc+b),V3(u+nu*.065,d,vc+a)],[nu,0,0],'#6B7076');else face(SA,[V3(vc+a,c,u+nu*.065),V3(vc+b,c,u+nu*.065),V3(vc+b,d,u+nu*.065),V3(vc+a,d,u+nu*.065)],[0,0,nu],'#6B7076')}};
   const uE=(ax?R0[2]:R0[3])+.48;for(const off of offs)lv(uE,(ax?czm:cxm)+off,-1,2.2,1.6);/* 배기 루버(라디에이터 앞 벽) */lv((ax?R0[0]:R0[1])-.48,(ax?czm:cxm)+offs[1]+.6,1,1.8,1.4);/* 급기 루버 */
   {const p=ax?[uE-.1,(ax?czm:cxm)]:[(ax?czm:cxm),uE-.1];mark('루버',p[0],F.h-1.2,p[1],ax?-1:0,ax?0:-1)}}
  /* 소화기 2(제어반 옆·문 쪽 벽 아래, 빨간 통 + 검정 노즐 + 받침) */for(const dv of [-1.5,3*cw+.5]){const p=ax?[uw+dep*.5,v0+dv]:[v0+dv,uw+dep*.5];box(p[0]-.18,p[1]-.18,p[0]+.18,p[1]+.18,0,.04,'#3a3c40');cylA(A.solid,[p[0],.04,p[1]],[p[0],.6,p[1]],.09,10,'#B23A2E',true);cylA(A.solid,[p[0],.6,p[1]],[p[0],.68,p[1]],.035,6,'#1f2124');cylA(A.solid,[p[0],.66,p[1]],[p[0]+.12,.5,p[1]],.012,4,'#1f2124')}
  {const p=ax?[uw+dep*.5,v0-1.5]:[v0-1.5,uw+dep*.5];mark('소화기',p[0],.4,p[1],ax?1:0,ax?0:1)}}
 function cylA0(a,p0,p1,r,seg,h,caps){return cylA(a,p0,p1,r,seg,h,caps)}/* genset 안 배율 cylA가 부르는 원래 함수 */
 function genset(r,ax,K){K=K||{u:1,v:1,y:1};const ku=K.u,kv=K.v,ky=K.y,kr=Math.min(kv,ky);/* 배율(12/12: 큰 방은 실물 1500 kW급 — CAT 3512B 5.28×2.29×2.41 m) */const [x0,z0,x1,z1]=r;const L=(ax?x1-x0:z1-z0)/ku,D=(ax?z1-z0:x1-x0)/kv;const P=(u0,u1,v0,v1,y0,h,c,o)=>ax?box(x0+u0*ku,z0+v0*kv,x0+u1*ku,z0+v1*kv,y0*ky,h*ky,c,o):box(x0+v0*kv,z0+u0*ku,x0+v1*kv,z0+u1*ku,y0*ky,h*ky,c,o);const cylA=(a,p0,p1,rr,seg,c,cp)=>cylA0(a,p0,p1,rr*kr,seg,c,cp);
  const W3=(u,v,y)=>ax?[x0+u*ku,y*ky,z0+v*kv]:[x0+v*kv,y*ky,z0+u*ku];const Lg=Math.min(L-.8,2.6),Dg=Math.min(D,1.1),v0=(D-Dg)/2;
  P(0,Lg,v0,v0+Dg,0,.1,'#2c3035');for(const v of [v0+.05,v0+Dg-.15])P(.05,Lg-.05,v,v+.1,.1,.12,'#3b3f44',{blk:false});for(const u of [.2,Lg-.3])for(const v of [v0+.05,v0+Dg-.15])P(u,u+.1,v,v+.1,.1,.06,'#111',{blk:false});/* 받침 틀·방진 고무 */
  P(.05,Lg*.5,v0+.12,v0+Dg-.12,.22,.85,'#d9a21e',{top:'#e3b33a',blk:false});for(let u=.15;u<Lg*.48;u+=.22)P(u,u+.16,v0+.25,v0+Dg-.25,1.07,.12,'#c48f14',{blk:false});/* 엔진 + 실린더 머리 줄 */
  P(.1,Lg*.45,v0+.05,v0+.12,.4,.4,'#8a6a10',{blk:false});/* 오일 필터 쪽 */
  {const c0=W3(Lg*.52,v0+Dg/2,.62),c1=W3(Lg*.8,v0+Dg/2,.62);cylA(A.solid,c0,c1,Math.min(.38,Dg/2-.05),14,'#2f5d8a',true);P(Lg*.6,Lg*.75,v0+.05,v0+.3,1.0,.3,'#22466a',{blk:false})}/* 발전기 + 단자함 */
  P(Lg*.82,Lg,v0+.05,v0+Dg-.05,.22,1.2,'#2c3035',{top:'#4a4f55',blk:false});for(let y=.32;y<1.38;y+=.08)P(Lg-.03,Lg,v0+.1,v0+Dg-.1,y,.03,'#6b7076',{blk:false});{const fc=W3(Lg+.02,v0+Dg/2,.82);cylA(A.solid,[fc[0],.82*ky,fc[2]],[fc[0]+(ax?.05:0),.82*ky,fc[2]+(ax?0:.05)],.45,14,'#3b3f44',true)}/* 라디에이터 격자·팬 덮개 */
  const ex0=W3(Lg*.3,v0+Dg/2,1.2),ey=F.h-.45;cylA(A.solid,ex0,[ex0[0],ey,ex0[2]],.07,8,'#9aa0a6');cylA(A.solid,[ex0[0],ey,ex0[2]],W3(Lg*.3,v0+Dg/2,ey/ky).map((v,i)=>i===1?ey:v),.07,8,'#9aa0a6');
  const s0=W3(Lg*.3,v0+Dg/2,ey/ky),s1=W3(Lg*.85,v0+Dg/2,ey/ky);cylA(A.solid,s0,s1,.2,12,'#7d8288',true);const sw=W3(-2.2/ku,v0+Dg/2,ey/ky);cylA(A.solid,s0,sw,.07,8,'#9aa0a6');/* 소음기(천장 밑 가로) → 끝 벽 속으로 */
  for(const u of [Lg*.35,Lg*.8]){const q=W3(u,v0+Dg/2,ey/ky);cylA(A.solid,[q[0],ey+.2,q[2]],[q[0],F.h,q[2]],.012,4,PAL.steel)}/* 매단 봉 */
  if(L-Lg>=.7){const ua=Lg+.15,ub=L,vw=Math.min(Dg,.9),va=v0,vb=v0+vw;P(ua,ub,va,va+.06,0,.15,'#b8b4ac',{blk:false});P(ua,ub,vb-.06,vb,0,.15,'#b8b4ac',{blk:false});P(ua,ua+.06,va,vb,0,.15,'#b8b4ac',{blk:false});P(ub-.06,ub,va,vb,0,.15,'#b8b4ac');/* 방유턱 */
   const rr=vw/2-.1,yc=.2+rr;for(const u of [ua+.2,ub-.2]){P(u-.04,u+.04,va+.15,vb-.15,0,yc,'#4a4e53',{blk:false})}cylA(A.solid,W3(ua+.1,(va+vb)/2,yc),W3(ub-.1,(va+vb)/2,yc),rr,14,'#9A9890',true);/* 둥근 기름 통(엔진과 다른 회색) + 다리 */for(const [dv,c] of [[-.12,'#2a2d31'],[.12,'#5d646b']]){const a=W3(ua+.1,(va+vb)/2+dv,.12),b=W3(Lg*.6,(va+vb)/2+dv,.12);cylA(A.solid,a,b,.025,5,c)}/* 공급·회수 연료관 2줄 → 엔진 */
   const fp=W3((ua+ub)/2,(va+vb)/2,yc+rr);cylA(A.solid,fp,[fp[0],fp[1]+.12,fp[2]],.05,8,'#2a2d31',true);const gz=W3(ub-.1,(va+vb)/2,yc);cylA(A.solid,[gz[0]+(ax?.02:0),(yc-rr*.6)*ky,gz[2]+(ax?0:.02)],[gz[0]+(ax?.02:0),(yc+rr*.6)*ky,gz[2]+(ax?0:.02)],.025,6,'#e8f2f6');/* 주입구·눈금 관 */
   const g=W3(ub-.05,(va+vb)/2,yc);LABELS.push({t:'경유',x:g[0]+(ax?.07:0),z:g[2]+(ax?0:.07),y:(yc+.05)*ky,w:.22*kv,kind:'wall',nx:ax?1:0,nz:ax?0:1,fg:'#2a3038',small:1});{const m_=W3((ua+ub)/2,(va+vb)/2,.6);mark('연료탱크',m_[0],.6,m_[2],ax?0:1,ax?1:0)}}/* 연료 탱크 */
  mark('발전기',(x0+x1)/2,1,(z0+z1)/2,ax?0:1,ax?1:0)}
 // 함(분전반·랙) 한 줄: r 네모 안, ax 방향으로 폭 w씩 나눔. 앞면에 띠(문 손잡이 색)
 function cabRow(r,ax,D,h,cs,cf,w,lab){const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0;const n=Math.max(1,Math.floor(L/w));const ww=L/n;
  for(let i=0;i<n;i++){const a=(ax?x0:z0)+i*ww;const b=ax?[a+.02,z0,a+ww-.02,z1]:[x0,a+.02,x1,a+ww-.02];box(b[0],b[1],b[2],b[3],0,h,cs,{top:'#8d9399'});
   const f=ax?[b[0]+.08,z1,b[2]-.08,z1+.03]:[x1,b[1]+.08,x1+.03,b[3]-.08];box(f[0],f[1],f[2],f[3],.3,h-.5,cf,{blk:false})}
  if(lab)LABELS.push({t:lab,x:ax?(x0+x1)/2:x1+.04,z:ax?z1+.04:(z0+z1)/2,y:h-.25,w:.9,kind:'wall',nx:ax?0:1,nz:ax?1:0,fg:'#2a3038',bg:'#e9eaec'})}
 // 냉동기: 받침 위 가로 원통 2개(증발기·응축기) + 압축기 + 제어함 + 냉수(파랑)·냉각수(빨강) 배관
 // 냉동기: 받침 틀(채널 + 다리) · 증발기(파랑)·응축기(회청) 원통 + 끝마개(볼트 테) + 배관 이음(플랜지) · 압축기(짙은 몸통 + 전동기) · 옆(+v, 통로 쪽) 제어반(화면·표시등·이름표) · 냉수·냉각수 관 + 밸브
 function chiller(r,ax,K,no){K=K||1;const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;const W3=(u,v,y)=>ax?[x0+u,y,z0+v]:[x0+v,y,z0+u];const P=(u0,u1,v0,v1,y0,h,c,o)=>ax?box(x0+u0,z0+v0,x0+u1,z0+v1,y0,h,c,o):box(x0+v0,z0+u0,x0+v1,z0+u1,y0,h,c,o);
  const n=ax?[0,1]:[1,0],Dd=D-.28;/* 통로 쪽 0.28 m는 제어반 */
  P(0,L,0,Dd,0,.06,'#2c3035');for(const v of [.04,Dd-.14])P(.02,L-.02,v,v+.1,.06,.14,'#3b4046',{blk:false,top:'#4a5058'});for(const u of [.1,L-.2])for(const v of [.04,Dd-.14])P(u,u+.1,v,v+.1,.2,.18,'#4a4e53',{blk:false});/* 받침 틀(채널)·다리 */
  const rr=Math.min(.24*K,Dd*.24),yc=.42+rr;const sh=[[Dd*.28,'#4f86b8','증발기'],[Dd*.74,'#7d93a3','응축기']];
  for(const [v,c] of sh){cylA(A.solid,W3(.14,v,yc),W3(L-.14,v,yc),rr,8,c,true);for(const u of [.14,L-.14]){const e=W3(u,v,yc),o=ax?[u<L/2?-1:1,0]:[0,u<L/2?-1:1];cylA(A.solid,e,[e[0]+o[0]*.07*(ax?1:0)+(ax?0:0),yc,e[2]+o[1]*.07],rr+.035,10,'#3a4652',true);for(let k=0;k<4;k++){const t=(k+.5)/4*Math.PI*2;const q=[e[0]+(ax?o[0]*.075:Math.cos(t)*(rr+.01)),yc+Math.sin(t)*(rr+.01),e[2]+(ax?Math.cos(t)*(rr+.01):o[1]*.075)];cylA(A.solid,q,[q[0]+(ax?o[0]*.02:0),q[1],q[2]+(ax?0:o[1]*.02)],.014,3,'#c9cdd1')}}}/* 원통 + 끝마개 + 볼트 */
  const cp=W3(L*.5,Dd*.5,0);cylA(A.solid,[cp[0],yc+rr,cp[2]],[cp[0],yc+rr+.38*K,cp[2]],.15*K,12,'#2f3a44',true);cylA(A.solid,W3(L*.5,Dd*.5,yc+rr+.2*K),W3(L*.5+.35*K,Dd*.5,yc+rr+.2*K),.11*K,10,'#5d6670',true);/* 압축기 + 전동기 */
  for(const [v,c] of [[Dd*.28,'#3b6ea8'],[Dd*.74,'#c0392b']]){const a0=W3(.07,v,yc),a1=W3(-.2,v,yc);cylA(A.solid,a0,a1,.065,8,c);cylA(A.solid,[a0[0]-(ax?.02:0),yc,a0[2]-(ax?0:.02)],[a0[0]+(ax?.02:0),yc,a0[2]+(ax?0:.02)],.11,10,'#2a2d31',true);cylA(A.solid,a1,[a1[0],F.h-.35,a1[2]],.065,8,c);cylA(A.solid,[a1[0],1.4,a1[2]],[a1[0],1.46,a1[2]],.1,10,'#2a2d31',true)}/* 관·플랜지 이음 */
  const cu=K>1?L*.86:L*.5,cw=K>1?L*.12:L*.3;/* 큰 냉동기는 제어반을 끝 쪽으로(몸통이 보이게 — 눈검사 B2) */P(cu-cw,cu+cw,Dd+.03,D,0,1.6,'#d8d8d2',{top:'#c8c8c2'});const pc=W3(cu,D+.005,0);plate(A.glow,pc[0],1.3,pc[2],n[0],n[1],.26,.17,.005,PAL.lamp);for(let k=0;k<3;k++){const q=W3(cu+(k-1)*.09,D+.005,0);plate(A.glow,q[0],1.08,q[2],n[0],n[1],.045,.045,.005,['#7FC79A','#E8C27A','#C9574A'][k])}
  LABELS.push({t:'냉동기'/* 번호 뺌 — 두 대 같은 글씨 한 칸(12/12 아틀라스 넘침) */,x:pc[0]+n[0]*.01,z:pc[2]+n[1]*.01,y:1.5,w:.36,kind:'wall',nx:n[0],nz:n[1],fg:'#2a3038',bg:'#ffffff',small:1});/* 옆 제어반(통로 쪽)·이름표 */
  mark('냉동기',(x0+x1)/2,.8,(z0+z1)/2,n[0],n[1]);if(K>1)for(const [v,c] of [[Dd*.28,'#5A7896'],[Dd*.74,'#9A4A40']]){const a=W3(L*.35,v,yc+rr),b=W3(L*.65,v,yc+rr);cylA(A.solid,a,[a[0],F.h-.35,a[2]],.1,10,c);cylA(A.solid,b,[b[0],F.h-.35,b[2]],.1,10,c);for(const q of [a,b])cylA(A.solid,[q[0],q[1]+.25,q[2]],[q[0],q[1]+.3,q[2]],.16,10,'#2a2d31',true);const e=W3(-.4,v,0);cylA(A.solid,[a[0],F.h-.35,a[2]],[e[0],F.h-.35,e[2]],.1,10,c,true)}/* 관 위 끝을 머리관으로 이어 벽 쪽으로 *//* 큰 냉동기: 위로 냉수·냉각수 관 4(플랜지) */}
 // 보일러(노통연관식, 가로 원통): 받침(철 받침 + 다리) · 둥근 몸통(빨강 덮개 + 띠) · 버너·송풍기 · 연도(위 → 천장 밑 → 벽) · 통로 쪽(+v) 계기판(압력계·수위 유리관·표시등) + 이름표 · 안전밸브
 function boiler(r,ax,K,no){K=K||1;const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;const W3=(u,v,y)=>ax?[x0+u,y,z0+v]:[x0+v,y,z0+u];const P=(u0,u1,v0,v1,y0,h,c,o)=>ax?box(x0+u0,z0+v0,x0+u1,z0+v1,y0,h,c,o):box(x0+v0,z0+u0,x0+v1,z0+u1,y0,h,c,o);
  const n=ax?[0,1]:[1,0],Dd=D-.22,rr=Math.min(Dd/2-.04,.5*K),yc=.3+rr;P(.05,L-.05,Dd/2-rr*.75,Dd/2+rr*.75,0,.08,'#2c3035');for(const u of [.15,L-.25])P(u,u+.1,Dd/2-rr*.7,Dd/2+rr*.7,.08,yc-rr*.6-.08,'#4a4e53',{blk:false});/* 받침 */
  cylA(A.solid,W3(.25,Dd/2,yc),W3(L-.08,Dd/2,yc),rr,16,'#B5523A',true);for(const u of [.45,L*.55,L-.3])cylA(A.solid,W3(u,Dd/2,yc),W3(u+.04,Dd/2,yc),rr+.015,16,'#7d2a1f',true);/* 몸통 + 띠 */
  P(-.25*K+.25,.25,Dd/2-.24*K,Dd/2+.24*K,.1,.6*K,'#3b3f44',{blk:false});P(-.25*K+.22,-.25*K+.25,Dd/2-.18*K,Dd/2+.18*K,.2,.4*K,'#2a2d31',{blk:false});cylA(A.solid,W3(.05,Dd/2+.3*K,yc),W3(.05,Dd/2+.48*K,yc),.16*K,12,'#5d6166',true);/* 버너 함(점검문)·옆 송풍기 */{const a_=W3(L*.3,Dd/2,F.h-.35),b_=W3(-.4,Dd/2,F.h-.35);cylA(A.solid,a_,b_,.06,8,'#8a8f95',true)}/* 증기 머리관 → 벽 */for(const u of [L*.3,L*.45]){const q=W3(u,Dd/2,yc+rr);cylA(A.solid,q,[q[0],F.h-.35,q[2]],.06,8,'#8a8f95');cylA(A.solid,[q[0],q[1]+.3,q[2]],[q[0],q[1]+.36,q[2]],.1,10,'#2a2d31',true)}/* 증기·급수 관(플랜지) *//* 버너 + 송풍기 */
  const fl=W3(L-.3,Dd/2,yc+rr);cylA(A.solid,fl,[fl[0],F.h-.4,fl[2]],.11,10,'#8a8f95');cylA(A.solid,[fl[0],F.h-.4,fl[2]],W3(L+.8,Dd/2,F.h-.4),.11,10,'#8a8f95');/* 연도 → 벽 */
  P(L*.74,L*.98,Dd+.02,D,0,1.4,'#d8d8d2',{top:'#c8c8c2'});const gp=W3(L*.86,D+.005,0);plate(A.solid,gp[0],1.05,gp[2],n[0],n[1],.22,.36,.005,'#efefea');
  for(const k of [-1,1]){const q=W3(L*.86+k*.05,D+.008,0);cylA(A.solid,[q[0],1.12,q[2]],[q[0]+n[0]*.025,1.12,q[2]+n[1]*.025],.06,12,'#ffffff',true);cylA(A.solid,[q[0]+n[0]*.026,1.12,q[2]+n[1]*.026],[q[0]+n[0]*.028,1.12,q[2]+n[1]*.028],.045,12,'#2a2d31',true)}/* 압력계 2 */
  {const q=W3(L*.86+.09,D+.01,0);cylA(A.solid,[q[0]+n[0]*.02,.85,q[2]+n[1]*.02],[q[0]+n[0]*.02,1.2,q[2]+n[1]*.02],.018,6,'#bfe4f2')}/* 수위 유리관 */
  for(let k=0;k<3;k++){const q=W3(L*.86+(k-1)*.05,D+.006,0);plate(A.glow,q[0],.92,q[2],n[0],n[1],.04,.04,.005,['#7FC79A','#E8C27A','#C9574A'][k])}
  LABELS.push({t:'보일러'/* 번호 뺌(아틀라스) */,x:gp[0]+n[0]*.012,z:gp[2]+n[1]*.012,y:1.32,w:.2,kind:'wall',nx:n[0],nz:n[1],fg:'#2a3038',bg:'#ffffff',small:1});/* 계기판·이름표(통로 쪽) */
  const sv=W3(L*.6,Dd/2,yc+rr);cylA(A.solid,sv,[sv[0],sv[1]+.25,sv[2]],.05,8,'#c9a227');/* 안전밸브 */
  mark('보일러',(x0+x1)/2,yc,(z0+z1)/2,n[0],n[1])}
 // 집수정·배수 펌프실: 집수정(바닥 구멍 + 노란 격자 덮개 + 난간 기둥·줄) · 펌프 3대(수중 펌프 위 전동기 머리) · 오름관마다 체크밸브·게이트밸브(손 바퀴)·압력계 · 모음관(헤더) → 벽 · 제어반(문 2짝·표시등·화면) · 수위 스위치
 function sump(I){const [x0,z0,x1,z1]=I;const pw=Math.min(3,x1-x0-1.6),pl=Math.min(2.2,z1-z0-.15);if(pw<1||pl<.6)return;const px0=x0,pz0=z0;
  box(px0,pz0,px0+pw,pz0+pl,-.02,.03,'#15171a',{top:'#15171a'});for(let u=px0+.1;u<px0+pw;u+=.15)box(u-.012,pz0,u+.012,pz0+pl,.01,.03,'#d4a417',{blk:false});box(px0,pz0+pl*.5-.02,px0+pw,pz0+pl*.5+.02,.01,.03,'#d4a417',{blk:false});
  for(const [x,z] of [[px0,pz0],[px0+pw,pz0],[px0+pw,pz0+pl],[px0,pz0+pl],[px0+pw/2,pz0],[px0+pw/2,pz0+pl]])cylA(A.solid,[x,0,z],[x,1.0,z],.025,6,PAL.yellow);
  for(const y of [.5,1.0]){cylA(A.solid,[px0,y,pz0],[px0+pw,y,pz0],.018,5,PAL.yellow);cylA(A.solid,[px0,y,pz0+pl],[px0+pw,y,pz0+pl],.018,5,PAL.yellow);cylA(A.solid,[px0,y,pz0],[px0,y,pz0+pl],.018,5,PAL.yellow);cylA(A.solid,[px0+pw,y,pz0],[px0+pw,y,pz0+pl],.018,5,PAL.yellow)}/* 난간(기둥·줄) */
  const hy=1.55,hz=pz0+pl*.5;cylA(A.solid,[px0+pw*.85,hy,hz],[px0-.1,hy,hz],.09,10,'#3b6ea8',true);cylA(A.solid,[px0-.1,hy,hz],[px0-.1,F.h-.3,hz],.09,10,'#3b6ea8');/* 모음관은 서쪽 벽 쪽으로(제어반 앞 비움) *//* 모음관 → 위로 */
  for(let s_=0;s_<3;s_++){const x=px0+pw*(s_+.5)/3,z=hz;cyl(x,z,.17,.03,.3,'#2f6fae',{blk:false,seg:12,top:'#3b7fc4'});cyl(x,z,.12,.33,.25,'#9aa0a6',{blk:false,seg:10,top:'#b0b5ba'});/* 전동기 머리 */
   cylA(A.solid,[x,.58,z],[x,hy,z],.05,8,'#3b6ea8');cylA(A.solid,[x,.85,z],[x,.92,z],.09,10,'#2a2d31',true);/* 체크밸브 */cylA(A.solid,[x,1.15,z],[x,1.22,z],.09,10,'#2a2d31',true);cylA(A.solid,[x,1.3,z],[x,1.34,z],.11,10,'#c0392b',true);cylA(A.solid,[x,1.2,z],[x,1.3,z],.012,4,'#8a8f95');/* 게이트밸브 손 바퀴 */
   cylA(A.solid,[x,1.05,z],[x,1.05,z+.12],.012,4,'#8a8f95');cylA(A.solid,[x,1.05,z+.12],[x,1.05,z+.14],.05,10,'#f4f4f2',true)}/* 압력계 */
  {const bx=x1-.5,bz0=z0,bz1=Math.min(z1,z0+1.0);box(bx,bz0,x1,bz1,0,1.9,'#d6d6cf',{top:'#c2c2bb'});box(bx-.02,bz0+.05,bx,(bz0+bz1)/2-.01,.15,1.65,'#cacac3',{blk:false});box(bx-.02,(bz0+bz1)/2+.01,bx,bz1-.05,.15,1.65,'#cacac3',{blk:false});
   for(const [k,c] of [[0,'#7FC79A'],[1,'#E8C27A'],[2,'#C9574A']])plate(A.glow,bx-.025,1.6,bz0+.2+k*.12,-1,0,.06,.06,.01,c);plate(A.glow,bx-.025,1.35,(bz0+bz1)/2,-1,0,.25,.15,.01,PAL.lamp);box(bx-.04,(bz0+bz1)/2-.06,bx-.02,(bz0+bz1)/2-.02,.9,.15,'#8a8f95',{blk:false});for(let k=0;k<3;k++){const zz=bz0+.2+k*.12;cylA(A.solid,[bx-.02,1.15,zz],[bx-.05,1.15,zz],.035,10,['#2fae4a','#d9342c','#e8e8e8'][k],true);cylA(A.solid,[bx-.02,1.42,zz],[bx-.03,1.42,zz],.045,12,'#f4f4f2',true)}LABELS.push({t:'배수 펌프 제어반',x:bx-.03,z:(bz0+bz1)/2,y:1.72,w:.36,kind:'wall',nx:-1,nz:0,fg:'#2a3038',bg:'#e9eaec',small:1});/* 단추(운전·정지·복귀)·전류계 */mark('펌프제어반',bx,1.2,(bz0+bz1)/2,-1,0)}
  cylA(A.solid,[px0+pw+.15,0,pz0+.15],[px0+pw+.15,1.6,pz0+.15],.03,6,'#e8e8e8');box(px0+pw+.1,pz0+.1,px0+pw+.2,pz0+.2,1.5,.12,'#d6d6cf',{blk:false});/* 수위 스위치 */
  mark('펌프',px0+pw/2,1,hz,0,1)}
 // ===== 지하 4층 설비실(2026-12-11 Duet): 전기실(수변전)·통신실(방재)·기계실(공조) — 물건마다 지게차 수준(받침·문·손잡이·계기·표시등·이름표·케이블/덕트/배관) =====
 // 벽 앞 줄 틀: r=[x0,z0,x1,z1], f=앞이 보는 쪽('n'=-z,'s'=+z,'e'=+x,'w'=-x). u=벽 따라 0~L, v=벽에서 앞으로 0~D
 function frm(r,f){const [x0,z0,x1,z1]=r;const ax=f==='n'||f==='s';const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;
  const W3=(u,v,y)=>f==='s'?[x0+u,y,z0+v]:f==='n'?[x0+u,y,z1-v]:f==='e'?[x0+v,y,z0+u]:[x1-v,y,z0+u];const n=f==='s'?[0,1]:f==='n'?[0,-1]:f==='e'?[1,0]:[-1,0];
  const P=(u0,u1,v0,v1,y0,h,c,o)=>{const a=W3(u0,v0,0),b=W3(u1,v1,0);box(Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2]),y0,h,c,o)};
  const PL=(acc,u,v,y,w,h,t,c)=>{const p=W3(u,v+t/2,y);plate(acc,p[0],y,p[2],n[0],n[1],w,h,t,c)};/* 앞을 보는 얇은 판: 뒷면이 v */
  const CY=(acc,u0,v0,y0,u1,v1,y1,r,seg,c,caps)=>cylA(acc,W3(u0,v0,y0),W3(u1,v1,y1),r,seg,c,caps);
  const LB=(t,u,v,y,w,o)=>{const p=W3(u,v,y);LABELS.push(Object.assign({t,x:p[0]+n[0]*.012,z:p[2]+n[1]*.012,y,w,kind:'wall',nx:n[0],nz:n[1],fg:'#2a3038',bg:'#ffffff',small:1},o||{}))};
  const MK=(k,u,v,y)=>{const p=W3(u,v,y);mark(k,p[0],y,p[2],n[0],n[1])};
  return{L,D,W3,P,PL,CY,LB,MK,n,f}}
 function doorsOf2(o){return DOORS.filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip)}
 // 문에서 먼 긴 벽을 등지는 방향 + 문 자리(u)
 function backTo(R,ds){const [x0,z0,x1,z1]=R;const dp=ds.length?ds[0].p:[(x0+x1)/2,(z0+z1)/2];if(x1-x0>=z1-z0)return Math.abs(dp[1]-z0)>=Math.abs(dp[1]-z1)?'s':'n';return Math.abs(dp[0]-x0)>=Math.abs(dp[0]-x1)?'e':'w'}
 function spanOf(fr,ds,D,gap){let a=.15,b=fr.L-.15;const q=fr.W3(0,0,0);for(const d of ds){const du=uOf(fr,d.p),nv=(d.p[0]-q[0])*fr.n[0]+(d.p[1]-q[2])*fr.n[1],hw=(d.w||1.8)/2;if(nv-hw>D+.3)continue;/* 줄 깊이와 안 겹치는 문(옆벽 먼 쪽·앞벽)은 통로로 */if(du<fr.L/2)a=Math.max(a,du+hw+gap);else b=Math.min(b,du-hw-gap)}return[a,b]}
 function bestWall(R,ds,D,aisle,gap){let best=null;for(const f of ['n','s','e','w']){const fr=frm(R,f);if(fr.D<D+aisle)continue;const [a,b]=spanOf(fr,ds,D,gap);if(!best||b-a>best.b-best.a)best={f,fr,a,b}}return best}
 function uOf(fr,p){const [a,,b]=fr.W3(0,0,0),[c,,d]=fr.W3(1,0,0);return (p[0]-a)*(c-a)+(p[1]-b)*(d-b)}
 // 수배전반 한 칸(큐비클): 받침 채널 · 몸통 · 위(계기)·아래 문 두 짝(틈 줄) · 경첩 · 손잡이 · 종류별 앞면(계기·표시등·선택 스위치·차단기 창·단선도) · 아래 환기 루버 · 위 이름표
 function cubicle(fr,u0,w,D,H,kind,name){const {P,PL,CY,LB}=fr;const u1=u0+w,um=u0+w/2;
  P(u0,u1,0,D,0,.1,CHR,{top:'#3a3c40'});P(u0+.004,u1-.004,0,D-.025,.1,H-.1,GRY,{top:GRT});/* 받침 채널 + 몸통 */
  const yS=1.42;PL(A.solid,um,D-.025,(.16+yS-.02)/2,w-.05,yS-.18,.018,GRD);PL(A.solid,um,D-.025,(yS+.02+H-.06)/2,w-.05,H-.08-yS,.018,GRD);/* 문 두 짝(사이 틈이 줄로 보임) */
  for(const y of [.45,1.15,1.7,H-.35])PL(A.solid,u0+.035,D-.01,y,.025,.09,.012,SEAM);/* 경첩 */
  PL(A.solid,u1-.08,D-.008,1.0,.035,.2,.03,PAL.steel);PL(A.solid,u1-.08,D-.008,yS+.3,.03,.12,.025,PAL.steel);/* 손잡이(아래 레버·위 작은 손잡이) */
  for(let k=0;k<3;k++)PL(A.solid,um,D-.008,.28+k*.06,w*.55,.022,.008,SEAM);/* 아래 환기 루버 */
  PL(A.solid,um,D-.008,H-.17,Math.min(.62,w-.12),.11,.006,'#F4F1EA');if(/수전|VCB/.test(name))LB(name,um,D-.002,H-.17,Math.min(.58,w-.16));/* 이름표(글씨판 칸이 거의 차서 수전·VCB만 글씨) */
  const meters=(n,y,r)=>{for(let k=0;k<n;k++){const u=um+(k-(n-1)/2)*(r*2+.06);CY(A.solid,u,D-.01,y,u,D+.012,y,r+.012,6,'#1f2124',true);CY(A.solid,u,D+.012,y,u,D+.016,y,r,6,'#F4F1EA',true);CY(A.solid,u-r*.1,D+.017,y-r*.15,u+r*.45,D+.017,y+r*.45,.006,3,'#1f2124')}};/* 둥근 계기(바늘) */
  const lamps=(y)=>{PL(A.solid,um,D-.01,y,.3,.08,.018,'#3a3c40');for(let k=0;k<3;k++){const u=um+(k-1)*.09;CY(A.glow,u,D+.008,y,u,D+.02,y,.024,6,LAMP3[k],true)}};/* 표시등 3(빨강·초록·호박) */
  const knobs=(y)=>{for(const k of [-1,1]){const u=um+k*.12;CY(A.solid,u,D-.01,y,u,D+.035,y,.032,8,'#1f2124',true);PL(A.solid,u,D+.035,y,.012,.05,.006,'#F4F1EA')}};/* 선택 스위치(흰 표시 줄) */
  if(kind==='수전'||kind==='VCB'){meters(kind==='수전'?3:2,1.95,.055);PL(A.solid,um,D-.008,1.73,.2,.11,.01,'#1f2124');PL(A.glow,um,D+.002,1.73,.16,.07,.004,'#2B3440');PL(A.glow,um,D+.006,1.73,.1,.025,.003,PAL.lamp);lamps(1.58);knobs(1.48);
   /* 단선도(문 위 가는 선): 세로 버스 + 차단기 네모 */PL(A.solid,um+.22,D-.008,1.05,.012,.6,.004,CHR);PL(A.solid,um+.22,D-.005,1.1,.07,.07,.006,kind==='VCB'?'#C9574A':'#7FC79A');
   if(kind==='VCB'){PL(A.solid,um-.05,D-.01,.95,.36,.3,.012,'#3a3c40');PL(A.glassA,um-.05,D+.002,.95,.3,.24,.004,PAL.glass);PL(A.solid,um-.05,D-.02,.95,.24,.18,.004,'#1f2124');PL(A.glow,um-.12,D-.012,1.0,.04,.03,.003,'#7FC79A')}}/* VCB: 아래 문 들여다보는 창 + 안의 차단기 */
  else if(kind==='ACB'){meters(2,1.95,.05);lamps(1.66);PL(A.solid,um,D-.02,.98,.48,.44,.03,CHR);PL(A.solid,um,D+.01,.98,.4,.36,.03,'#3a3c40');PL(A.solid,um-.1,D+.04,1.08,.08,.06,.01,'#C9574A');PL(A.solid,um+.02,D+.04,1.08,.08,.06,.01,'#7FC79A');PL(A.glow,um+.13,D+.04,1.08,.07,.05,.004,PAL.lamp);PL(A.solid,um,D+.04,.88,.26,.06,.01,'#5d6066')}/* ACB 앞판(누름 단추·표시 창·손잡이) */
  else if(kind==='MCCB'){lamps(1.75);PL(A.solid,um,D-.006,.95,w-.2,.7,.012,CHR);for(let r=0;r<3;r++){const y=.72+r*.2;for(let c=0;c<3;c++){const u=um+(c-1)*(w-.3)/3;PL(A.solid,u,D+.004,y,(w-.3)/3-.04,.13,.02,'#3a3c40')}PL(A.solid,um,D+.024,y,w-.36,.025,.004,'#F4F1EA')}PL(A.glassA,um,D+.03,.95,w-.22,.68,.004,PAL.glass)}/* 분기 차단기 줄(투명 덮개) */
  else if(kind==='SC'){meters(1,1.95,.06);lamps(1.7);for(let k=0;k<6;k++)PL(A.solid,um,D-.008,.75+k*.08,w*.6,.03,.008,SEAM)}/* 콘덴서반: 큰 루버 */
 }
 // 몰드 변압기반: 기둥·옆·뒤·지붕 판 + 앞 큰 유리창(안이 보임) · 안: 받침·철심 위아래 멍에·코일 3(에폭시)·구리 단자 띠·바닥 팬 · 문 위 온도 감시기
 function trCubicle(fr,u0,w,D,H,name){const {P,PL,CY,LB,W3}=fr;const u1=u0+w,um=u0+w/2;
  P(u0,u1,0,D,0,.1,CHR,{top:'#3a3c40'});P(u0,u0+.04,0,D,.1,H-.1,GRY,{top:GRT});P(u1-.04,u1,0,D,.1,H-.1,GRY,{top:GRT});P(u0,u1,0,.04,.1,H-.1,GRY,{top:GRT});P(u0,u1,0,D,H-.06,.06,GRY,{top:GRT});/* 옆·뒤·지붕 */
  P(u0+.04,u1-.04,D-.04,D,.1,.32,GRD,{blk:false});P(u0+.04,u1-.04,D-.04,D,1.92,H-2.02,GRD,{blk:false});P(u0+.04,u0+.1,D-.04,D,.42,1.5,GRD,{blk:false});P(u1-.1,u1-.04,D-.04,D,.42,1.5,GRD,{blk:false});/* 앞 틀 */
  PL(A.glassA,um,D-.03,1.17,w-.2,1.5,.004,PAL.glass);/* 큰 유리창 */
  P(u0+.15,u1-.15,.15,D-.2,.1,.08,'#3b3f44',{blk:false});const cv=(D-.04)/2+.02;/* 안 받침 */
  P(u0+.2,u1-.2,cv-.09,cv+.09,.22,.12,'#3b3f44',{blk:false});P(u0+.2,u1-.2,cv-.09,cv+.09,1.52,.12,'#3b3f44',{blk:false});/* 철심 멍에(위·아래) */
  for(let k=0;k<3;k++){const u=u0+.3+k*(w-.6)/2;CY(A.solid,u,cv,.34,u,cv,1.52,.16,10,'#8B5A44',true);CY(A.solid,u,cv,.5,u,cv,.54,.175,10,'#5E3D30',true);CY(A.solid,u,cv,1.3,u,cv,1.34,.175,10,'#5E3D30',true);/* 코일 + 띠 */
   P(u-.02,u+.02,cv+.12,cv+.16,1.44,.5,'#B87F4E',{blk:false});CY(A.solid,u,cv+.14,1.94,u,.06,1.94,.018,4,'#B87F4E')}/* 구리 단자 띠 → 위 버스 */
  P(u0+.2,u1-.2,.05,.1,1.9,.08,'#B87F4E',{blk:false});/* 뒤 버스 */
  CY(A.solid,um,cv,.18,um,cv,.22,.14,10,'#5d6066',true);/* 바닥 냉각 팬 */
  PL(A.solid,u1-.3,D,1.98,.32,.2,.04,'#E8E5DD');PL(A.glow,u1-.3,D+.04,2.0,.22,.1,.004,'#2B3440');PL(A.glow,u1-.3,D+.044,2.0,.15,.04,.003,'#7FC79A');for(let k=0;k<3;k++)PL(A.glow,u1-.38+k*.08,D+.04,1.92,.025,.025,.003,LAMP3[k]);/* 온도 감시기 */
  PL(A.solid,um,D,H-.17,.5,.11,.006,'#F4F1EA');LB(name,um,D+.006,H-.17,.46);
  {const a=W3(u0,0,0),b=W3(u1,D,0);stamp((a[0]+b[0])/2,(a[2]+b[2])/2,1,0,Math.abs(b[0]-a[0])/2,Math.abs(b[2]-a[2])/2)}}
 // 사다리 케이블 트레이: 위 u0~u1, v 가운데, 높이 y · 레일 2 · 가로대 · 케이블 · 매단 봉 · 각 반으로 내려가는 케이블 묶음
 function trayRun(fr,u0,u1,v,y,drops,H){const {CY,P}=fr;const hw=.22;for(const s of [-1,1])P(u0,u1,v+s*hw-.015,v+s*hw+.015,y,.07,PAL.steel,{blk:false});for(let u=u0+.15;u<u1;u+=.6)P(u-.015,u+.015,v-hw,v+hw,y,.02,PAL.steel,{blk:false,noTop:0});
  for(let k=0;k<4;k++)CY(A.solid,u0,v-.12+k*.08,y+.05,u1,v-.12+k*.08,y+.05,.022,5,'#1f2124');for(let u=u0+.4;u<u1;u+=1.4)for(const s of [-1,1])CY(A.solid,u,v+s*(hw+.03),y,u,v+s*(hw+.03),F.h,.008,3,PAL.steel);
  for(const u of drops)CY(A.solid,u,v,y+.03,u,v,H,.05,6,'#1f2124')}
 function elecRoom(o,R0){const ds=doorsOf2(o);const H=2.3,D=.9;const best=fitWall(o,ds,D,1.0,.5);if(!best)return;const {fr,a,b}=best;
  const list=[['수전',.7,'고압 수전반'],['VCB',.7,'VCB반'],['TR',1.2,'변압기반'],['ACB',.7,'저압 주반'],['MCCB',.7,'분기반'],['SC',.7,'콘덴서반']];let need=list.reduce((s,q)=>s+q[1],0);while(need>b-a&&list.length>3){need-=list.pop()[1]}
  let u=a+Math.max(0,(b-a-need)/2);const u0=u,drops=[];for(const [k,w,nm] of list){if(k==='TR'){trCubicle(fr,u,w,D,H,nm);fr.MK('변압기',u+w/2,D,1.1)}else cubicle(fr,u,w,D,H,k,nm);drops.push(u+w/2);u+=w}
  fr.MK('수배전반',(u0+u)/2,D,1.4);trayRun(fr,u0+.1,u-.1,D/2,H+.35,drops,H);
  fr.P(u0,u,D+.08,Math.min(fr.D-.1,D+1.0),0,.014,'#3D433F',{blk:false,top:'#3D433F'});/* 절연 고무 매트 */
  {const ex=fr.W3(Math.max(.25,u0-.35),.12,0);cylA(A.solid,[ex[0],0,ex[2]],[ex[0],.48,ex[2]],.08,10,'#B23A2E',true);cylA(A.solid,[ex[0],.48,ex[2]],[ex[0],.56,ex[2]],.03,6,'#1f2124')}/* 소화기(CO2 아님 — 분말, 빨강) */
 }
 // 19인치 랙 1대: 받침 · 몸통(차콜) · 앞 타공 문(세로 줄) · 안 장비 줄(문 틈으로 보이는 표시등) · 위 케이블 입구 · 이름(첫 칸만)
 function rack(fr,u0,w,D,H,lab,eq){const {P,PL,LB}=fr;const um=u0+w/2;P(u0+.01,u1(u0,w)-.01,0,D,0,H,CHR,{top:'#3a3c40'});
  PL(A.solid,um,D,H/2+.03,w-.06,H-.14,.012,'#3E4146');PL(A.solid,um,D+.012,H/2+.03,w-.2,H-.36,.003,'#5A5E63');/* 앞문 + 밝은 타공 그물 판 */{const p=fr.W3(um,-.006,H/2);plate(A.solid,p[0],H/2,p[2],-fr.n[0],-fr.n[1],w-.06,H-.14,.012,'#3E4146');const q=fr.W3(um,-.02,H/2);plate(A.solid,q[0],H/2,q[2],-fr.n[0],-fr.n[1],w-.24,H-.4,.003,'#55595e')}/* 뒷문 + 통풍 판 *//* 앞 타공 문 + 세로 줄 */
  for(let k=0;k<eq;k++){const y=.45+k*.5;PL(A.solid,um,D+.016,y,w-.24,.05,.004,'#2a2c30');PL(A.glow,u0+.14,D+.02,y,.025,.025,.003,k%3===2?'#E8C27A':'#7FC79A')}/* 장비 줄 + 표시등 */
  PL(A.solid,u1(u0,w)-.07,D+.012,H*.55,.02,.16,.02,PAL.steel);/* 손잡이 */
  if(lab){PL(A.solid,um,D+.012,H-.12,.36,.08,.004,'#F4F1EA');LB(lab,um,D+.018,H-.12,.32)}}
 function u1(u0,w){return u0+w}
 function commRoom(o,R0){if(R0[2]-R0[0]<6)return elecRoom(o,R0);/* 좁은 방(폭 6 m 안 됨, 9차 뒷통로 옆 5.2 m 방): 방재 책상 배치가 방 밖으로 나가서 벽 따라 함만 */const ds=doorsOf2(o);const [x0,z0,x1,z1]=R0;const dz=ds.length?ds[0].p[1]:z1;const nside=Math.abs(dz-z1)<Math.abs(dz-z0);/* 문이 있는 쪽 */
  const zf=nside?z1-1.6:z0+1.6,zb=nside?z0+.1:z1-.1;/* 문 앞 1.6 m 통로 비움 */const zlo=Math.min(zf,zb),zhi=Math.max(zf,zb);
  // (1) 방재: 서쪽 벽에 수신반(앞=동) + 비상방송 랙, 앞에 감시 책상
  {const fr=frm([x0,zlo,x0+.75,zhi],'e');const H=1.9,D=.7,len=Math.min(2.6,fr.L-1.6),u0=fr.L-.2-len;const {P,PL,CY,LB}=fr;
   P(u0,u0+len,0,D,0,.08,CHR);P(u0+.01,u0+len-.01,0,D-.25,.08,H-.08,'#D8D5CD',{top:GRT});P(u0+.01,u0+len-.01,0,D,.08,.75,'#D8D5CD',{top:'#CFCBC2'});/* 몸통 + 아래 책상 부분(앞으로 나옴) */
   PL(A.solid,u0+len/2,D-.25,1.38,len-.12,.9,.012,'#E3E0D8');PL(A.solid,u0+len*.32,D-.238,1.45,len*.5,.66,.01,'#2B3440');
   for(let r=0;r<4;r++)for(let c=0;c<6;c++){const u=u0+len*.32+(c-2.5)*len*.075,y=1.24+r*.13;const al=r===1&&c===2;PL(al?A.glow:A.solid,u,D-.228,y,.06,.04,.004,al?'#C9574A':'#5a636e')}/* 구역 표시창(6×10 칸, 한 칸 경보) */
   PL(A.glow,u0+len*.75,D-.235,1.6,.36,.22,.004,'#2B3440');PL(A.glow,u0+len*.75,D-.23,1.62,.28,.04,.003,PAL.lamp);PL(A.glow,u0+len*.75,D-.23,1.54,.2,.025,.003,PAL.lamp);/* 화면 */
   for(let k=0;k<3;k++)PL(A.glow,u0+len*.66+k*.09,D-.235,1.36,.04,.04,.004,LAMP3[k]);for(let r=0;r<3;r++)for(let c=0;c<4;c++)PL(A.solid,u0+len*.66+c*.06,D-.235,1.08+r*.07,.045,.045,.012,'#F4F1EA');/* 표시등·누름 단추 */
   P(u0+.15,u0+len-.15,D-.25,D,.75,.025,'#CFCBC2',{blk:false});P(u0+len*.12,u0+len*.12+.22,D-.22,D-.06,.775,.07,'#3a3c40',{blk:false});P(u0+len*.12-.02,u0+len*.12+.24,D-.19,D-.12,.845,.05,CHR,{blk:false});CY(A.solid,u0+len*.12,D-.155,.9,u0+len*.12+.22,D-.155,.9,.03,6,CHR,true);/* 전화기(몸통·수화기) */for(let k=1;k<4;k++)PL(A.solid,u0+k*len/4,D,.42,.012,.6,.006,SEAM);PL(A.solid,u0+len/2,D,.42,len-.1,.012,.006,SEAM);/* 책상 면·전화기 */
   P(u0+len*.55,u0+len*.85,D-.22,D-.08,.775,.015,'#3a3c40',{blk:false});/* 조작 키판 */
   PL(A.solid,u0+len/2,D-.25,H-.14,.6,.1,.006,'#F4F1EA');LB('방재 수신반',u0+len/2,D-.244,H-.14,.56);fr.MK('방재수신반',u0+len/2,D,1.3);
   rack(fr,u0-.68,.6,.8,2.0,null,4);/* 비상방송 랙(글씨판 칸 아끼려 이름 없음) */
   /* 감시 책상(수신반 앞 1.5 m, 앞=서쪽 수신반 쪽 바라보는 사람) */const dv=D+1.5;P(u0+.3,u0+len-.3,dv,dv+.75,.72,.04,'#E3E0D8',{top:'#E3E0D8'});for(const uu of [u0+.35,u0+len-.35])P(uu-.03,uu+.03,dv+.05,dv+.7,0,.72,'#8E8B84');P(u0+.3,u0+len-.3,dv+.7,dv+.74,.3,.42,'#DAD7CF',{blk:false});/* 상판·다리·앞 가림판 */
   for(let k=0;k<2;k++){const uu=u0+len/2+(k-.5)*.62;P(uu-.04,uu+.04,dv+.12,dv+.2,.76,.18,CHR,{blk:false});P(uu-.28,uu+.28,dv+.08,dv+.12,.9,.34,CHR,{blk:false});const p=fr.W3(uu,dv+.125,1.07);plate(A.glow,p[0],1.07,p[2],-fr.n[0],-fr.n[1],.5,.28,.004,'#2B3440');plate(A.glow,p[0],1.07,p[2],-fr.n[0],-fr.n[1],.012,.26,.006,'#3A3836');plate(A.glow,p[0],1.07,p[2],-fr.n[0],-fr.n[1],.48,.012,.006,'#3A3836')}/* 모니터 2(사람 쪽 = 동쪽) */
   P(u0+len/2-.25,u0+len/2+.25,dv+.38,dv+.56,.76,.02,'#5d6066',{blk:false});P(u0+len/2+.34,u0+len/2+.4,dv+.44,dv+.52,.76,.02,'#5d6066',{blk:false});/* 자판·마우스 */
   {const cv=dv+1.3,c=fr.W3(u0+len/2,cv,0);cylA(A.solid,[c[0],.05,c[2]],[c[0],.44,c[2]],.03,6,'#8E8B84');for(let k=0;k<5;k++){const t=k/5*Math.PI*2;cylA(A.solid,[c[0],.05,c[2]],[c[0]+Math.cos(t)*.28,.04,c[2]+Math.sin(t)*.28],.02,4,'#3a3c40')}P(u0+len/2-.23,u0+len/2+.23,cv-.23,cv+.2,.44,.08,'#4a4e53');P(u0+len/2-.21,u0+len/2+.21,cv+.2,cv+.26,.6,.5,'#4a4e53',{blk:false});P(u0+len/2-.03,u0+len/2+.03,cv+.21,cv+.25,.48,.14,'#8E8B84',{blk:false})}/* 의자(별 다리 5·바퀴 받침·방석·등받이) *//* 의자 */
   fr.MK('감시책상',u0+len/2,dv+.4,.9)}
  // (2) 통신: 랙 두 줄(남북 방향, 사이 뜨거운 통로) + 항온항습기 + UPS·배터리 — 문 앞 통로는 비움
  {const xa=x0+5.6,len=Math.min(zhi-zlo-.4,3.0);/* 랙 줄당 5대(12/12 삼각형 몫을 빈 창고로) */const zs=nside?zhi-.2-len:zlo+.2;const D=1.0,H=2.0,n=Math.floor(len/.6);
   for(const [xr,f] of [[xa,'w'],[xa+D+1.4,'e']]){const fr=frm(f==='w'?[xr,zs,xr+D,zs+len]:[xr,zs,xr+D,zs+len],f);for(let k=0;k<n;k++)rack(fr,.05+k*.6,.6,D,H,null,2)/* 랙 이름표 뺌(아틀라스 칸 아낌, 12/12) */;if(f==='w')fr.MK('통신랙',.05+.3*n,D,1.2)}
   /* 랙 위 케이블 사다리(두 줄 위·가로 이음) */for(const xr of [xa+D/2,xa+D*1.5+1.4]){const fr=frm([xr-.25,zs,xr+.25,zs+len],'e');trayRun(fr,.1,len-.1,.25,H+.35,[],H)}
   {const xc=xa+D+.7;const zc=nside?zs+len-.3:zs+.3;cylA(A.solid,[xa+D/2,H+.38,zc],[xa+D*1.5+1.4,H+.38,zc],.03,5,PAL.steel)}
   /* 항온항습기(줄 끝, 아이보리 큰 함 + 위·아래 그릴 + 조작 화면) */{const zA=nside?Math.max(zlo+.1,zs-2.1):Math.min(zhi-1.0,zs+len+1.2);/* 랙 끝과 1.2 m 띄움(눈검사 B2) */const fr=frm([xa,zA,xa+1.9,zA+.9],nside?'s':'n');const {P,PL,LB}=fr;
    P(0,1.9,0,.9,0,.1,CHR);P(.01,1.89,0,.88,.1,1.9,'#E7E3DA',{top:'#D6D2C9'});for(const u of [.48,.95,1.42])PL(A.solid,u,.88,1.0,.012,1.75,.004,SEAM);
    for(let k=0;k<6;k++)PL(A.solid,.95,.88,1.55+k*.06,1.6,.02,.006,'#A9A59D');for(let k=0;k<5;k++)PL(A.solid,.95,.88,.25+k*.06,1.6,.02,.006,'#A9A59D');/* 위 바람 나옴·아래 빨아들임 그릴 */
    PL(A.solid,.45,.88,1.25,.28,.2,.01,'#3a3c40');PL(A.glow,.45,.892,1.25,.22,.14,.003,'#2B3440');PL(A.glow,.45,.896,1.27,.14,.03,.002,PAL.lamp);PL(A.glow,.45,.896,1.21,.1,.02,.002,'#7FC79A');/* 조작 화면 */
    for(const u of [.5,1.4])PL(A.solid,u,.88,1.05,.03,.18,.025,PAL.steel);PL(A.solid,.95,.88,1.88,.56,.1,.006,'#F4F1EA');LB('항온항습기 1호',.95,.886,1.88,.52);fr.MK('항온항습기',.95,.9,1.1);const {CY}=fr;for(const [u,r] of [[1.5,.035],[1.65,.025]]){CY(A.solid,u,.3,1.98,u,.3,F.h-.3,r,6,'#8E8B84');CY(A.solid,u,.3,F.h-.3,u,-.6,F.h-.3,r,6,'#8E8B84')}CY(A.solid,.3,.25,2.0,.3,.25,F.h,.03,6,'#8E8B84');for(let k=0;k<5;k++)PL(A.glow,.45+(k-2)*.04,.892,1.07,.025,.025,.003,k===4?'#E8C27A':'#7FC79A')}/* 냉매 관 2(단열 검정)·가습 급수관 · 상태 램프 줄 */
   /* UPS 2 + 배터리 함(남쪽 벽 쪽) */{const fr=frm([x1-3.4,nside?z0+.1:z1-.9,x1-.2,nside?z0+.9:z1-.1],nside?'s':'n');const {P,PL,LB,CY}=fr;
    for(let k=0;k<2;k++){const u=.1+k*.85;P(u,u+.8,0,.8,0,.08,CHR);P(u+.01,u+.79,0,.78,.08,1.82,'#D8D5CD',{top:GRT});PL(A.solid,u+.4,.78,1.0,.74,1.7,.012,'#E3E0D8');PL(A.solid,u+.4,.79,1.5,.3,.22,.01,'#3a3c40');PL(A.glow,u+.4,.8,1.5,.24,.16,.003,'#2B3440');PL(A.glow,u+.4,.804,1.53,.16,.03,.002,PAL.lamp);for(let j=0;j<3;j++)PL(A.glow,u+.3+j*.1,.8,1.3,.035,.035,.003,LAMP3[(j+1)%3]);for(let j=0;j<5;j++)PL(A.solid,u+.4,.79,.3+j*.07,.6,.025,.006,SEAM);PL(A.solid,u+.72,.79,.95,.03,.18,.025,PAL.steel);/* UPS 이름표 뺌(아틀라스 칸 아낌, 12/12) */}
    {const u=1.85;P(u,u+1.2,0,.6,0,.08,CHR);for(let s=0;s<3;s++){const y=.12+s*.5;P(u+.02,u+1.18,.02,.58,y,.04,'#8E8B84',{blk:false});for(let b=0;b<6;b++){const ub=u+.1+b*.18;P(ub,ub+.15,.08,.5,y+.04,.26,'#3a3c40',{blk:false});CY(A.solid,ub+.04,.2,y+.3,ub+.04,.2,y+.33,.015,4,'#C9574A');CY(A.solid,ub+.11,.2,y+.3,ub+.11,.2,y+.33,.015,4,'#1f2124')}}for(const uu of [u+.02,u+1.16])P(uu-.02,uu+.02,.02,.58,0,1.55,'#8E8B84');P(u+.4,u+.8,.55,.6,1.62,.09,'#F4F1EA',{blk:false});fr.MK('UPS',.9,.8,1.1)}CY(A.solid,.5,.35,1.9,.5,.35,2.3,.04,6,'#8E8B84');CY(A.solid,.5,.35,2.3,2.45,.35,2.3,.04,6,'#8E8B84');CY(A.solid,2.45,.35,2.3,2.45,.35,1.6,.04,6,'#8E8B84');CY(A.solid,1.35,.35,1.9,1.35,.35,2.3,.04,6,'#8E8B84');/* UPS → 배터리 선반 전선관 */}}
  // 바닥: 이중 마루(600 각 줄눈) — 칠한 선만
  for(let x=x0+.6;x<x1-.3;x+=.6)paintQ(x,(zlo+zhi)/2,0,1,zhi-zlo,.012,.006,'#8E918E');for(let z=zlo+.6;z<zhi-.3;z+=.6)paintQ((x0+x1)/2,z,1,0,x1-x0,.012,.006,'#8E918E');
 }
 // 공조기(AHU): 받침 채널·방진 스프링 · 판넬 몸통(섹션마다 이음 띠) · 점검문(손잡이 2·들여다보는 창) · 혼합 상자 위 바깥 공기·되돌아오는 공기 덕트(댐퍼 구동기) · 필터 차압계 · 코일 배관(공급·환수, 밸브·3방 밸브 구동기) · 물받이 배수관(트랩) · 송풍기 쪽 위로 급기 덕트(캔버스 이음) → 천장 → 벽 · 제어반 · 이름표
 // 방 안(격자)에 실제로 들어가는 벽 줄 찾기: 방 둘레 상자의 네 변 중 등 쪽(v .15)·앞 끝(D)·통로 끝(D+aisle)이 모두 방 안인 u 구간이 가장 긴 곳(둥근 바깥벽 방도 됨)
 function fitWall(o,ds,D,aisle,gap){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let q=0;q<N;q++)if(reg[q]===o.ix){const x=cx(q%W),z=cz(q/W|0);x0=Math.min(x0,x-CS/2);x1=Math.max(x1,x+CS/2);z0=Math.min(z0,z-CS/2);z1=Math.max(z1,z+CS/2)}
  const IN=(fr,u,v)=>{const p=fr.W3(u,v,0),k=at(p[0],p[2]);return k>=0&&reg[k]===o.ix};let best=null;
  for(const f of ['n','s','e','w'])for(let t=0;t<Math.max(x1-x0,z1-z0);t+=CS){const r=f==='s'?[x0,z0+t,x1,z1]:f==='n'?[x0,z0,x1,z1-t]:f==='e'?[x0+t,z0,x1,z1]:[x0,z0,x1-t,z1];if(r[2]-r[0]<D+aisle||r[3]-r[1]<D+aisle)break;const fr=frm(r,f);let run0=null;const segs=[];
   for(let u=.1;u<=fr.L-.1+1e-6;u+=CS/2){const ok=!IN(fr,u,-.2)&&IN(fr,u,.2)&&IN(fr,u,D)&&IN(fr,u,D+aisle);if(ok&&run0===null)run0=u;if((!ok||u+CS/2>fr.L-.1)&&run0!==null){segs.push([run0,ok?u:u-CS/2]);run0=null}}
   for(let [a,b] of segs){const [da,db]=spanOf(fr,ds,D,gap);a=Math.max(a+.1,da);b=Math.min(b-.1,db);if(b-a>(best?best.b-best.a:0))best={f,fr,a,b}}}
  return best}
 // 공조기(AHU) 방: 곧은 벽에 붙여 혼합·필터·코일·송풍 4칸 · 받침·방진 스프링 · 점검문(손잡이·창) · 필터 차압계 · 코일 배관(공급·환수, 위로 올라가 벽으로, 밸브 손바퀴·3방 밸브 구동기) · 물받이 배수(트랩) · 급기·환기 덕트(이음 테, 천장 밑에서 꺾여 벽 속으로) · 벽 제어반(문 쪽 모서리)
 function ahuRoom(o,R0){const ds=doorsOf2(o);const best=fitWall(o,ds,1.3,.9,.35);if(!best)return;const {fr,a,b}=best;const {P,PL,CY,LB}=fr;
  const L=Math.min(4.4,b-a),D=1.25,H=1.8,u0=a+Math.max(0,(b-a-L)/2),uE=u0+L,v0=.15,vF=v0+D,yb=.24,yT=yb+H;if(L<2)return;
  P(u0,uE,v0,vF,0,.12,CHR,{top:'#3a3c40'});for(const u of [u0+.25,uE-.25])for(const v of [v0+.18,vF-.18]){CY(A.solid,u,v,.12,u,v,.15,.08,8,'#5d6066',true);CY(A.solid,u,v,.15,u,v,.21,.06,6,'#9b978f');CY(A.solid,u,v,.21,u,v,.24,.08,8,'#5d6066',true)}/* 받침 채널·방진 스프링(위아래 판) */
  P(u0+.02,uE-.02,v0+.02,vF-.02,yb,H,'#E7E3DA',{top:'#D6D2C9'});const sec=[0,.22,.4,.62,1].map(t=>t*L);
  for(const s0 of sec.slice(1,-1))PL(A.solid,u0+s0,vF-.02,yb+H/2,.05,H,.014,SEAM);PL(A.solid,u0+L/2,vF-.02,yb+.03,L-.04,.05,.012,SEAM);PL(A.solid,u0+L/2,vF-.02,yT-.03,L-.04,.05,.012,SEAM);/* 이음 띠 */
  for(const i of [0,1,3]){const s0=sec[i],s1=sec[i+1],um=u0+(s0+s1)/2,w=Math.min(.75,s1-s0-.18);PL(A.solid,um,vF-.02,yb+H*.5,w,H*.8,.014,'#EEEAE2');for(const y of [yb+H*.28,yb+H*.72])PL(A.solid,um+w/2-.07,vF-.006,y,.04,.13,.035,'#5d6066');if(i===3){PL(A.solid,um-.08,vF-.006,yb+H*.55,.2,.2,.014,'#3a3c40');PL(A.glassA,um-.08,vF+.008,yb+H*.55,.15,.15,.004,PAL.glass)}}/* 점검문 3짝 + 손잡이 2 · 송풍기 문 창 */
  {const um=u0+(sec[1]+sec[2])/2;PL(A.solid,um,vF-.006,yb+H*.78,.18,.22,.012,'#F4F1EA');CY(A.solid,um,vF+.006,yb+H*.8,um,vF+.016,yb+H*.8,.055,10,'#F4F1EA',true);CY(A.solid,um,vF+.016,yb+H*.8,um,vF+.02,yb+H*.8,.045,10,'#ffffff',true);CY(A.solid,um-.03,vF+.021,yb+H*.8,um+.02,vF+.021,yb+H*.83,.005,3,'#1f2124')}/* 필터 차압계 */
  {const um=u0+(sec[2]+sec[3])/2,cw=sec[3]-sec[2];PL(A.solid,um,vF-.02,yb+H*.5,cw-.16,H*.8,.014,'#EEEAE2');PL(A.solid,um+cw/2-.15,vF-.006,yb+H*.3,.04,.13,.035,'#5d6066');
   for(const [k,c] of [[0,'#4E6478'],[1,'#8A3B32']]){const uu=um-cw/2+.25+k*.28,y=yb+.45+k*.5,yt=F.h-.35-k*.15;CY(A.solid,uu,vF-.02,y,uu,vF+.28,y,.045,8,c);CY(A.solid,uu,vF+.28,y,uu,vF+.28,yt,.045,8,c);CY(A.solid,uu,vF+.28,yt,uu,0,yt,.045,8,c);/* 코일에서 앞으로 → 위로 → 천장 밑에서 벽으로 */
    CY(A.solid,uu,vF+.28,y+.12,uu,vF+.28,y+.26,.065,10,'#2a2d31',true);CY(A.solid,uu,vF+.28,y+.19,uu,vF+.42,y+.19,.012,4,'#8a8f95');CY(A.solid,uu,vF+.42,y+.19,uu,vF+.45,y+.19,.075,10,k?'#8A3B32':'#4E6478',true);/* 밸브 + 손바퀴 */
    CY(A.solid,uu-.06,vF+.28,y+.5,uu+.06,vF+.28,y+.5,.05,8,'#F4F1EA',true)}/* 온도계 머리 */
   P(um-cw/2+.12,um-cw/2+.36,vF+.36,vF+.52,yb+1.25,.18,'#5d6066',{blk:false});/* 3방 밸브 구동기 */
   const ud=um+cw/2-.2;CY(A.solid,ud,vF-.02,.3,ud,vF+.25,.3,.025,6,'#8E8B84');CY(A.solid,ud,vF+.25,.3,ud,vF+.25,.1,.025,6,'#8E8B84');CY(A.solid,ud,vF+.25,.1,ud+.15,vF+.25,.1,.025,6,'#8E8B84');CY(A.solid,ud+.15,vF+.25,.1,ud+.15,vF+.25,.15,.025,6,'#8E8B84');CY(A.solid,ud+.15,vF+.25,0,ud+.15,vF+.25,.012,.08,8,'#5d6066',true)}/* 물받이 배수 U자 트랩 → 바닥 배수구 */
  const duct=(um,dw,dd,vc)=>{const yc=F.h-.3;P(um-dw/2,um+dw/2,vc-dd/2,vc+dd/2,yT,.1,'#3a3c40',{blk:false});/* 캔버스 이음 */P(um-dw/2,um+dw/2,vc-dd/2,vc+dd/2,yT+.1,yc-yT-.1,'#C4C7C3',{blk:false});/* 세운 덕트 */P(um-dw/2,um+dw/2,-.02,vc+dd/2,yc,.28,'#C4C7C3',{blk:false});/* 천장 밑 가로 덕트 → 벽 */
   for(const y of [yT+.4,yT+.9])P(um-dw/2-.02,um+dw/2+.02,vc-dd/2-.02,vc+dd/2+.02,y,.03,'#9b978f',{blk:false});for(const v of [vc-.25,.25])P(um-dw/2-.02,um+dw/2+.02,v-.015,v+.015,yc-.02,.32,'#9b978f',{blk:false});/* 이음 테 */
   CY(A.solid,um+dw/2+.03,vc,yc+.28,um+dw/2+.03,vc,F.h,.008,3,PAL.steel);CY(A.solid,um-dw/2-.03,vc,yc+.28,um-dw/2-.03,vc,F.h,.008,3,PAL.steel)};
  duct(u0+L*.86,.6,.4,v0+.45);/* 급기(송풍기 위) */duct(u0+L*.11,.5,.36,v0+.45);/* 환기(혼합 상자 위) */
  {const um=u0+L*.11;P(um+.25,um+.4,v0+.35,v0+.55,yT+.45,.14,'#5d6066',{blk:false})}/* 댐퍼 구동기 */
  PL(A.solid,u0+L*.31,vF-.006,yT-.2,.5,.1,.006,'#F4F1EA');LB('공조기 1호',u0+L*.31,vF,yT-.2,.46);fr.MK('공조기',u0+L/2,vF,1.1);
  /* 벽 제어반(문 쪽 모서리 벽, 높이 0.95~1.85): 함·문 틈·경첩·화면·램프 3색·선택 스위치·손잡이·이름판 · 위로 전선관 */
  {const ub=Math.min(fr.L-.45,b+.45);P(ub-.3,ub+.3,0,.24,.95,.9,'#D8D5CD',{top:GRT,blk:false});PL(A.solid,ub,.24,1.4,.56,.84,.012,'#E3E0D8');PL(A.solid,ub-.255,.25,1.25,.02,.08,.01,SEAM);PL(A.solid,ub-.255,.25,1.6,.02,.08,.01,SEAM);
   PL(A.solid,ub-.05,.25,1.6,.26,.18,.01,'#3a3c40');PL(A.glow,ub-.05,.262,1.6,.22,.14,.003,'#2B3440');PL(A.glow,ub-.05,.266,1.62,.15,.03,.002,PAL.lamp);for(let k=0;k<3;k++)PL(A.glow,ub-.14+k*.09,.262,1.38,.035,.035,.003,LAMP3[k]);
   for(const k of [-1,1]){CY(A.solid,ub+k*.08-.05,.25,1.22,ub+k*.08-.05,.29,1.22,.03,8,'#1f2124',true);PL(A.solid,ub+k*.08-.05,.29,1.22,.01,.045,.005,'#F4F1EA')}PL(A.solid,ub+.22,.25,1.3,.03,.14,.025,PAL.steel);PL(A.solid,ub,.25,1.78,.36,.08,.005,'#F4F1EA');
   CY(A.solid,ub,.08,1.85,ub,.08,F.h,.03,6,'#8E8B84');fr.MK('공조제어반',ub,.24,1.35)}
 }

 // 창고 선반(경량 랙): 한쪽 긴 벽을 따라 깊이 0.4 m — 주황 기둥·가로보, 회색 선반 4단, 골판지 상자(테이프 줄)·플라스틱 통. 문에서 1 m는 비움
 function racks(R0,doors,ix){const [x0,z0,x1,z1]=R0;doors=doors.filter(d=>d.p[0]>x0-.6&&d.p[0]<x1+.6&&d.p[1]>z0-.6&&d.p[1]<z1+.6);const ax=x1-x0>=z1-z0;const D=.4;let cxp=0,czp=0;for(const d of doors){cxp+=d.p[0];czp+=d.p[1]}cxp/=Math.max(1,doors.length);czp/=Math.max(1,doors.length);
  const lowSide=ax?(czp>(z0+z1)/2):(cxp>(x0+x1)/2);/* 문 평균에서 먼 긴 벽 */const v0=ax?(lowSide?z0:z1-D):(lowSide?x0:x1-D);let u0=ax?x0:z0,u1=ax?x1:z1;
  for(const d of doors){const du=ax?d.p[0]:d.p[1];if(du-u0<1.2)u0=Math.max(u0,du+d.w/2+.3);if(u1-du<1.2)u1=Math.min(u1,du-d.w/2-.3)}if(u1-u0<.8)return;{const cap=Math.min(RACKLEFT,park?2.4:RACKLEFT);if(u1-u0>cap){const c=(u0+u1)/2;u0=c-cap/2;u1=c+cap/2}}/* 주차층: 방마다 2.4 m까지 — 창고 여러 곳에 고루(눈검사 #11) */if(u1-u0<.8)return;RACKLEFT-=u1-u0;/* 층마다 선반 길이 예산(삼각형 — B2 창고 7개가 2만 개 넘었음) */
  const B=(a0,a1,b0,b1,y,h,c,o)=>ax?box(a0,b0,a1,b1,y,h,c,o):box(b0,a0,b1,a1,y,h,c,o);B(u0,u1,v0,v0+D,0,.04,'#e07b1f');stamp(ax?(u0+u1)/2:v0+D/2,ax?v0+D/2:(u0+u1)/2,ax?1:0,ax?0:1,(u1-u0)/2,D/2);
  const n=Math.max(1,Math.round((u1-u0)/1.2));for(let k=0;k<=n;k++){const u=u0+(u1-u0)*k/n;for(const v of [v0,v0+D-.05])B(u-.025,u+.025,v,v+.05,0,2.0,'#e07b1f',{blk:false})}
  for(const y of [.1,.6,1.1,1.6]){B(u0,u1,v0,v0+.04,y,.06,'#e07b1f',{blk:false});B(u0,u1,v0+D-.04,v0+D,y,.06,'#e07b1f',{blk:false});B(u0,u1,v0+.04,v0+D-.04,y+.04,.015,'#a9adb0',{blk:false})}
  for(const y of [.115,.615,1.115,1.615])for(let k=0;k<n;k++){const a=u0+(u1-u0)*k/n+.05,bw=(u1-u0)/n-.1;for(let h=0;h<2;h++){if(R()<.18)continue;const ua=a+h*bw/2+.02,ub=a+(h+1)*bw/2-.02,hh=.22+R()*.2,bl=R()<.7;B(ua,ub,v0+.06,v0+D-.06,y+.04,hh,bl?(R()<.5?'#b98b55':'#c9a06a'):'#4f7fb0',{blk:false,top:bl?'#caa476':'#5d8cbd'})}}/* 칸마다 상자 묶음 2(삼각형 아낌) */
  mark('창고선반',ax?(u0+u1)/2:v0+D/2,1,ax?v0+D/2:(u0+u1)/2,ax?0:(lowSide?1:-1),ax?(lowSide?1:-1):0);return {ax,u0,u1}}
 // 팔레트 짐(B2 뒷구역 창고, 12/12 '빈 창고 채우기'): 선반과 같은 먼 긴 벽을 따라, 선반 양옆 빈 벽에 1.1 m 나무 팔레트 + 짐(종이 상자 묶음 또는 랩 감은 짐) — 문 1.6 m 안은 비움, 방마다 10개까지(삼각형 20개씩)
 function pallets(R0,doors,rk){const [x0,z0,x1,z1]=R0;const ax=rk?rk.ax:x1-x0>=z1-z0;let cxp=0,czp=0;for(const d of doors){cxp+=d.p[0];czp+=d.p[1]}cxp/=Math.max(1,doors.length);czp/=Math.max(1,doors.length);
  const lowSide=ax?(czp>(z0+z1)/2):(cxp>(x0+x1)/2);const S=1.1,v0=ax?(lowSide?z0+.1:z1-.1-S):(lowSide?x0+.1:x1-.1-S);const U0=(ax?x0:z0)+.3,U1=(ax?x1:z1)-.3;let n=0;
  for(let u=U0;u+S<=U1&&n<4;u+=S+.6){const um=u+S/2;if(rk&&um>rk.u0-S/2-.5&&um<rk.u1+S/2+.5)continue;const cx=ax?um:v0+S/2,cz=ax?v0+S/2:um;if(doors.some(d=>Math.hypot(d.p[0]-cx,d.p[1]-cz)<1.6+S/2))continue;
   const a=ax?[u,v0,u+S,v0+S]:[v0,u,v0+S,u+S];box(a[0],a[1],a[2],a[3],0,.14,'#a98457',{top:'#b8946a'});/* 나무 팔레트 */
   const SQ=FINE(A.solid,1.2),sq=(x0_,z0_,x1_,z1_,y0_,y1_,nx_,nz_,c)=>face(SQ,[V3(x0_,y0_,z0_),V3(x1_,y0_,z1_),V3(x1_,y1_,z1_),V3(x0_,y1_,z0_)],[nx_,0,nz_],c);
   for(const t of [.3,.7]){const p0=a[0]+(a[2]-a[0])*t,q0=a[1]+(a[3]-a[1])*t;if(ax){const zf=lowSide?a[3]+.002:a[1]-.002;sq(p0-.12,zf,p0+.12,zf,.02,.11,0,lowSide?1:-1,'#4a3a2a')}else{const xf=lowSide?a[2]+.002:a[0]-.002;sq(xf,q0-.12,xf,q0+.12,.02,.11,lowSide?1:-1,0,'#4a3a2a')}}/* 포크 구멍(방 쪽 면 — 벽 쪽은 안 보임) */
   const k=R(),i0=.04;if(k<.6){/* 종이 상자 2단: 아래 단 한 묶음(상자 이음 선) + 위 단 상자 2개 · 테이프 · 라벨 */const h1=.42,h2=.38,c1=k<.3?'#b98b55':'#c9a06a',c2=k<.3?'#c9a06a':'#b98b55';
    box(a[0]+i0,a[1]+i0,a[2]-i0,a[3]-i0,.14,h1,c1,{blk:false,noTop:1});const xm=(a[0]+a[2])/2,zm=(a[1]+a[3])/2,y1=.14+h1;
    sq(xm-.006,a[1]+i0-.003,xm+.006,a[1]+i0-.003,.14,y1,0,-1,'#8a6438');sq(xm-.006,a[3]-i0+.003,xm+.006,a[3]-i0+.003,.14,y1,0,1,'#8a6438');sq(a[0]+i0-.003,zm-.006,a[0]+i0-.003,zm+.006,.14,y1,-1,0,'#8a6438');sq(a[2]-i0+.003,zm-.006,a[2]-i0+.003,zm+.006,.14,y1,1,0,'#8a6438');/* 아래 단 상자 이음 */
    const sp=ax?[[a[0]+i0,a[1]+i0,xm-.01,a[3]-i0],[xm+.01,a[1]+i0,a[2]-i0,a[3]-i0]]:[[a[0]+i0,a[1]+i0,a[2]-i0,zm-.01],[a[0]+i0,zm+.01,a[2]-i0,a[3]-i0]];
    for(const [p0,q0,p1,q1] of sp){box(p0+.02,q0+.02,p1-.02,q1-.02,y1,h2,c2,{blk:false,top:'#d4b27e'});const cx_=(p0+p1)/2,cz_=(q0+q1)/2,yt=y1+h2+.002;face(SQ,ax?[V3(cx_-.03,yt,q0+.02),V3(cx_+.03,yt,q0+.02),V3(cx_+.03,yt,q1-.02),V3(cx_-.03,yt,q1-.02)]:[V3(p0+.02,yt,cz_-.03),V3(p1-.02,yt,cz_-.03),V3(p1-.02,yt,cz_+.03),V3(p0+.02,yt,cz_+.03)],[0,1,0],'#d9c9a8')}/* 위 단 2개 + 테이프 */
    sq(a[0]+i0+.1,a[1]+i0-.004,a[0]+i0+.26,a[1]+i0-.004,.3,.4,0,-1,'#F4F1EA')}/* 라벨 */
   else{/* 랩 감은 짐: 상자 묶음 위에 투명 랩(옅은 회색 빛) + 감긴 띠 2 + 위 덮개판 + 라벨 */const h=1.0+R()*.3;box(a[0]+.06,a[1]+.06,a[2]-.06,a[3]-.06,.14,h,'#c9ced2',{blk:false,top:'#b8946a'});
    for(const y of [.14+h*.3,.14+h*.72])for(const [x0_,z0_,x1_,z1_,nx_,nz_] of [[a[0]+.055,a[1]+.055,a[2]-.055,a[1]+.055,0,-1],[a[0]+.055,a[3]-.055,a[2]-.055,a[3]-.055,0,1],[a[0]+.055,a[1]+.055,a[0]+.055,a[3]-.055,-1,0],[a[2]-.055,a[1]+.055,a[2]-.055,a[3]-.055,1,0]])sq(x0_,z0_,x1_,z1_,y-.05,y+.05,nx_,nz_,'#e8ecef');/* 감긴 랩 띠 */
    sq(a[0]+.2,a[1]+.054,a[0]+.36,a[1]+.054,.5,.6,0,-1,'#F4F1EA')}/* 라벨 */
   if(!n)mark('팔레트',cx,.6,cz,ax?0:(lowSide?1:-1),ax?(lowSide?1:-1):0);n++}}
 // ---------- 지하 2층 큰 설비·발렛(9차, Duet 2026-12-11) ----------
 // 한 축 틀: 네모 I 안, ax=true면 u=x·v=z. W3·P·CY는 frm과 같은 뜻(앞 = +v)
 function axf(I,ax,flip){const [x0,z0,x1,z1]=I;const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;const W3=(u,v,y)=>{if(flip)v=D-v;return ax?[x0+u,y,z0+v]:[x0+v,y,z0+u]};
  const P=(u0,u1,v0,v1,y0,h,c,o)=>{const a=W3(u0,v0,0),b=W3(u1,v1,0);box(Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2]),y0,h,c,o)};
  const n=ax?[0,flip?-1:1]:[flip?-1:1,0];const CY=(acc,u0,v0,y0,u1,v1,y1,r,seg,c,caps)=>cylA(acc,W3(u0,v0,y0),W3(u1,v1,y1),r,seg,c,caps);
  const PL=(acc,u,v,y,w,h,t,c)=>{const p=W3(u,v+t/2,y);plate(acc,p[0],y,p[2],n[0],n[1],w,h,t,c)};return{L,D,W3,P,CY,PL,n}}
 // 가로 원심 펌프(받침·전동기·커플링 덮개·볼류트·흡입/토출 관): 틀 f, 가운데 u, 앞 v0, 크기 s, 관 색 pc
 function hpump(f,u,v0,s,pc,mc,top){mc=mc||'#2f5d8a';top=top||1.6;const {P,CY}=f;const L=1.1*s,u0=u-L/2;P(u0,u0+L,v0,v0+.5*s,0,.16,'#3b4046',{top:'#4a5058'});
  CY(A.solid,u0+.08,v0+.25*s,.16+.2*s,u0+.55*s,v0+.25*s,.16+.2*s,.17*s,8,mc,true);CY(A.solid,u0+.1,v0+.25*s,.16+.2*s,u0+.13,v0+.25*s,.16+.2*s,.19*s,8,'#2a2d31');for(let a=.25;a<.5;a+=.15)CY(A.solid,u0+a*s,v0+.25*s,.16+.2*s,u0+a*s+.02,v0+.25*s,.16+.2*s,.185*s,8,mc);/* 냉각 날개 테 *//* 전동기 + 끝 덮개 */
  P(u0+.55*s,u0+.72*s,v0+.12*s,v0+.38*s,.16,.32*s,'#c9a227',{blk:false});/* 커플링 덮개(노랑) */
  CY(A.solid,u0+.74*s,v0+.25*s,.16+.22*s,u0+.98*s,v0+.25*s,.16+.22*s,.24*s,8,pc,true);/* 볼류트 */
  CY(A.solid,u0+.98*s,v0+.25*s,.16+.2*s,u0+L+.15,v0+.25*s,.16+.2*s,.08*s,8,pc);CY(A.solid,u0+L+.15,v0+.25*s,.16+.2*s+.08*s,u0+L+.15,v0+.25*s,0,.08*s,8,pc);CY(A.solid,u0+L+.15,v0+.25*s,0,u0+L+.15,v0+.25*s,.04,.14*s,8,'#2a2d31',true);CY(A.solid,u0+.86*s,v0+.25*s,.16+.42*s,u0+.86*s,v0+.25*s,top,.07*s,8,pc);/* 흡입관은 바닥 관으로(플랜지), 토출관은 머리관까지 *//* 흡입(옆)·토출(위) */
  CY(A.solid,u0+.86*s,v0+.25*s,1.05,u0+.86*s,v0+.25*s,1.11,.11*s,8,'#2a2d31',true);/* 밸브 몸통 */CY(A.solid,u0+.86*s,v0+.25*s,1.25,u0+.86*s,v0+.25*s+.18,1.25,.012,4,'#8a8f95');CY(A.solid,u0+.86*s,v0+.25*s+.18,1.25,u0+.86*s,v0+.25*s+.2,1.25,.09,8,'#a82a22',true)/* 손 바퀴 */}
 // 세운 압력 탱크(둥근 몸통 + 다리 3 + 압력계)
 function ptank(x,z,r,h,c){cyl(x,z,r,.25,h,c,{seg:10,top:c});for(let k=0;k<3;k++){const t=k/3*Math.PI*2;box(x+Math.cos(t)*r*.8-.03,z+Math.sin(t)*r*.8-.03,x+Math.cos(t)*r*.8+.03,z+Math.sin(t)*r*.8+.03,0,.27,'#4a4e53',{blk:false})}cylA(A.solid,[x,.25+h,z],[x,.25+h+.25,z],.04,6,'#8a8f95');cylA(A.solid,[x,.25+h+.25,z],[x+.06,.25+h+.25,z],.05,10,'#ffffff',true)}
 // 큰 기계실(냉동기·보일러, 9차 B2 15×30 m): 뒷벽 줄 = 냉동기 2·보일러 2(크게), 앞 줄 = 냉수·냉각수 펌프 4 + 팽창 탱크, 위 = 헤더 관
 function bigPlant(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3}=f;const dd=Math.min(2.4,D*.45);
  const units=[[5.2,'c'],[5.2,'c'],[4.2,'b'],[4.2,'b']];let sum=units.reduce((a,b)=>a+b[0],0)+1.2*3;const k=Math.min(1,L/sum);let u=0;let ci=0,bi=0;
  for(const [len,t] of units){const l=len*k;const a=W3(u,0,0),b=W3(u+l,dd,0);const r=[Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2])];if(t==='c'){chiller(r,ax,1.9,++ci)}else{boiler(r,ax,1.5,++bi)}u+=l+1.2*k}
  const v0=D-.6;let n=0;for(let uu=1.0;uu+1.0<L*.6&&n<4;uu+=2.0,n++)hpump(f,uu,v0,1,n<2?'#3b6ea8':'#7d93a3',0,2.6);f.CY(A.solid,.3,v0+.15,2.6,L*.6,v0+.15,2.6,.12,10,'#3b6ea8');f.CY(A.solid,.3,v0+.4,2.85,L*.6,v0+.4,2.85,.12,10,'#7d93a3');/* 펌프 줄 + 위 헤더 2(냉수·냉각수) */
  {const p=W3(L*.75,v0,0);ptank(p[0],p[2],.45,1.5,'#d8d8d2');const q=W3(L*.75+1.2,v0,0);ptank(q[0],q[2],.35,1.1,'#d8d8d2')}
  {const p=W3(2.8,v0+.25,0);mark('냉수펌프',p[0],.9,p[2],-f.n[0],-f.n[1])}}
 // 소화·급수 펌프실: 소화 주펌프·예비 펌프(빨강, 크게) + 충압 펌프(작게) + 급수 부스터(세운 펌프 3 + 압력 탱크) + 소화 헤더 + 펌프 제어반
 function pumpRoom(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3,P,CY,PL}=f;const RED='#a82a22',BLU='#3b6ea8';
  hpump(f,1.2,.2,1.5,RED,'#8f2a22');hpump(f,3.4,.2,1.5,RED,'#8f2a22');hpump(f,5.2,.2,.8,RED,'#8f2a22');/* 주·예비·충압 */CY(A.solid,.2,.55,2.5,6.2,.55,2.5,.16,12,RED);for(const uu of [1.2+.4,3.4+.4,5.2+.2])CY(A.solid,uu,.55,1.6,uu,.55,2.5,.1,8,RED);CY(A.solid,6.2,.55,2.5,6.2,.55,3.4,.16,12,RED);/* 소화 헤더 → 위 */CY(A.solid,.12,.55,2.5,.2,.55,2.5,.22,12,'#5d1a16',true);/* 헤더 끝 막음판(플랜지) */for(const uu of [2.4,4.5]){CY(A.solid,uu,.55,2.5,uu+.12,.55,2.5,.2,12,'#2a2d31',true);CY(A.solid,uu+.06,.55,2.66,uu+.06,.55,2.8,.012,4,PAL.steel);CY(A.solid,uu+.06,.47,2.8,uu+.06,.63,2.8,.11,8,'#a82a22',true)}/* 개폐 밸브 2(손 바퀴) */
  {const p=W3(6.8,.5,0);ptank(p[0],p[2],.4,1.4,'#b8432f')}
  {const vb=D-1.0;P(.6,3.6,vb,vb+.8,0,.14,'#3b4046',{top:'#4a5058'});for(let k=0;k<3;k++){const uu=1.1+k*1.0;CY(A.solid,uu,vb+.4,.14,uu,vb+.4,.24,.17,12,'#3b4046',true);CY(A.solid,uu,vb+.4,.24,uu,vb+.4,.78,.12,12,'#9aa6b0',true);for(const y of [.36,.66])CY(A.solid,uu,vb+.4,y,uu,vb+.4,y+.04,.15,10,'#6b7a86');CY(A.solid,uu,vb+.4,.78,uu,vb+.4,.84,.17,12,'#3b4046',true);CY(A.solid,uu,vb+.4,.84,uu,vb+.4,1.3,.15,12,'#2f5d8a',true);CY(A.solid,uu,vb+.4,1.3,uu,vb+.4,1.36,.1,10,'#2a2d31',true);/* 받침·펌프 몸(테 2)·모터(냉각 날개 8) */CY(A.solid,uu,vb+.4,.5,uu,vb-.2,.5,.06,8,BLU);CY(A.solid,uu,vb+.05,.5,uu,vb+.1,.5,.09,10,'#2a2d31',true);CY(A.solid,uu,vb+.075,.5,uu,vb+.075,.68,.01,4,PAL.steel);CY(A.solid,uu-.07,vb+.075,.68,uu+.07,vb+.075,.68,.012,4,'#3b6ea8')/* 밸브·손잡이 */}CY(A.solid,.35,vb+.4,.14,.35,vb+.4,1.0,.22,12,'#C9CFD4',true);CY(A.solid,.35,vb+.4,1.0,.35,vb+.4,1.06,.15,10,'#C9CFD4',true);CY(A.solid,.35,vb+.4,.5,1.1,vb+.4,.5,.04,6,BLU);/* 압력 탱크(세운 통) + 이음관 */{const cb=W3(4.0,vb+.75,0);P(3.8,4.3,vb+.65,vb+.9,.6,.75,'#d8d8d2',{blk:false});const g=W3(4.05,vb+.64,0);cylA(A.solid,[g[0],1.15,g[2]],[g[0]-f.n[0]*.02,1.15,g[2]-f.n[1]*.02],.05,10,'#ffffff',true);plate(A.glow,g[0]-f.n[0]*.005,.95,g[2]-f.n[1]*.005,-f.n[0],-f.n[1],.05,.05,.005,'#7FC79A')}/* 부스터 제어함·압력계 */CY(A.solid,.6,vb-.2,.5,3.8,vb-.2,.5,.1,10,BLU);CY(A.solid,3.8,vb-.2,.5,3.8,vb-.2,2.6,.1,10,BLU);/* 급수 부스터 */
   const p=W3(4.6,vb+.4,0);ptank(p[0],p[2],.4,1.3,'#d8d8d2');const q=W3(2.1,vb+.4,0);mark('급수펌프',q[0],.8,q[2],-f.n[0],-f.n[1])}
  {const uu=Math.min(L-1.4,8.4);P(uu-.03,uu+1.63,0,.62,0,.1,'#3b4046');P(uu,uu+1.6,0,.6,.1,1.9,'#d8d8d2',{top:'#c8c8c2'});PL(A.solid,uu+.8,.6,1.05,.012,1.85,.012,SEAM);for(const a of [.72,.88])PL(A.solid,uu+a,.61,1.1,.025,.18,.02,'#5d646b');for(const a of [.4,1.2]){const g=W3(uu+a,.6,0);cylA(A.solid,[g[0],1.6,g[2]],[g[0]+f.n[0]*.03,1.6,g[2]+f.n[1]*.03],.06,12,'#ffffff',true);cylA(A.solid,[g[0]+f.n[0]*.031,1.6,g[2]+f.n[1]*.031],[g[0]+f.n[0]*.033,1.6,g[2]+f.n[1]*.033],.045,10,'#2a2d31',true)}/* 문 2짝·손잡이·전압·전류계 */for(let k=0;k<3;k++){PL(A.glow,uu+.3+k*.18,.61,1.35,.06,.06,.01,LAMP3[k]);const g=W3(uu+1.0+k*.18,.6,0);cylA(A.solid,[g[0],1.3,g[2]],[g[0]+f.n[0]*.05,1.3,g[2]+f.n[1]*.05],.025,6,'#2a2d31',true)}/* 표시등 3·선택 스위치 3 */PL(A.solid,uu+.8,.61,1.82,.5,.1,.01,'#efefea');for(const a of [.5,1.1])CY(A.solid,uu+a,.3,2.0,uu+a,.3,F.h-.3,.03,6,'#8a8f95');/* 이름 띠·전선관 */{const g=W3(uu+.8,.62,0);LABELS.push({t:'소화펌프 제어반',x:g[0]+f.n[0]*.003,z:g[2]+f.n[1]*.003,y:1.82,w:.46,kind:'wall',nx:f.n[0],nz:f.n[1],fg:'#2a3038',bg:'#efefea',small:1})}const p=W3(uu+.8,.62,0);mark('소화펌프제어반',p[0],1.2,p[2],f.n[0],f.n[1])}
  {const p=W3(1.2,.45,0);mark('소화펌프',p[0],.7,p[2],f.n[0],f.n[1])}}
 // 연료 탱크실: 콘크리트 방유턱(0.6 m) 안 가로 원통 탱크(받침 2) · 위 맨홀·통기관(천장으로)·액면계 · 계단 사다리 · '경유' 표시
 function fuelRoom(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3,P,CY}=f;const Lt=Math.min(L-2,6.5),r=Math.min(D/2-.6,1.15),u0=(L-Lt)/2,vc=D/2;
  P(u0-.6,u0+Lt+.6,vc-r-.5,vc-r-.35,0,.6,'#BDB5A9');P(u0-.6,u0+Lt+.6,vc+r+.35,vc+r+.5,0,.6,'#BDB5A9');P(u0-.6,u0-.45,vc-r-.35,vc+r+.35,0,.6,'#BDB5A9');P(u0+Lt+.45,u0+Lt+.6,vc-r-.35,vc+r+.35,0,.6,'#BDB5A9');/* 방유턱 */
  for(const uu of [u0+Lt*.22,u0+Lt*.78])P(uu-.2,uu+.2,vc-r*.8,vc+r*.8,0,.35+r*.3,'#CFCBC2',{blk:false});const yc=.35+r;CY(A.solid,u0,vc,yc,u0+Lt,vc,yc,r,20,'#E4E0D8',true);for(const uu of [u0+.25,u0+Lt*.35,u0+Lt*.65,u0+Lt-.25])CY(A.solid,uu,vc,yc,uu+.05,vc,yc,r+.02,20,'#BDBAB1',true);CY(A.solid,u0,vc,yc,u0-.12,vc,yc,r*.85,20,'#E4E0D8',true);CY(A.solid,u0+Lt,vc,yc,u0+Lt+.12,vc,yc,r*.85,20,'#E4E0D8',true);/* 이음 띠·끝 접시머리 */CY(A.solid,u0+Lt*.15,vc,yc+r,u0+Lt*.15,vc,yc+r+.35,.06,8,'#3b4046');CY(A.solid,u0+Lt*.15,vc,yc+r+.35,u0+Lt*.15,vc,yc+r+.4,.1,10,'#c9a227',true);/* 주유구 *//* 탱크·띠 */
  CY(A.solid,u0+Lt*.5,vc,yc+r-.05,u0+Lt*.5,vc,yc+r+.15,.3,14,'#9b978f',true);CY(A.solid,u0+Lt*.3,vc,yc+r,u0+Lt*.3,vc,F.h-.3,.05,8,'#8a8f95');CY(A.solid,u0+Lt*.7,vc,yc+r,u0+Lt*.7,vc,F.h-.3,.04,8,'#8a8f95');/* 맨홀·통기관 */
  {const p=W3(u0+Lt*.85,vc+r+.02,0);cylA(A.solid,[p[0],yc-r*.6,p[2]],[p[0],yc+r*.6,p[2]],.02,6,'#bfe4f2')}/* 액면계 */
  {const ux=u0+Lt+.2;for(let k=0;k<6;k++)P(ux+k*.0,ux+.5,vc-.35,vc+.35,k*.3,.04,'#8a8f95',{blk:false});CY(A.solid,ux+.5,vc-.4,0,ux+.5,vc-.4,1.8,.02,4,'#8a8f95');CY(A.solid,ux+.5,vc+.4,0,ux+.5,vc+.4,1.8,.02,4,'#8a8f95')}/* 사다리 계단 */
  {const p=W3(u0+Lt/2,vc+r+.5,0);plate(A.solid,p[0]+f.n[0]*.005,.38,p[2]+f.n[1]*.005,f.n[0],f.n[1],.5,.2,.01,'#ffffff');LABELS.push({t:'경유',x:p[0]+f.n[0]*.012,z:p[2]+f.n[1]*.012,y:.38,w:.3,kind:'wall',nx:f.n[0],nz:f.n[1],fg:'#2a3038',small:1}/* 발전기 '경유'와 같은 글씨 한 칸(흰 판 위, 12/12 아틀라스) */);mark('경유탱크',(W3(u0+Lt/2,vc+r+.5,0))[0],yc,(W3(u0+Lt/2,vc+r+.5,0))[2],f.n[0],f.n[1])}}
 // 팬룸: 원심 송풍기 2(스크롤 몸통 + 입구 벨 + 전동기·벨트 덮개 + 방진 스프링 받침) · 토출 덕트(위로 → 천장) · 벽 제어반
 function fanRoom(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3,P,CY,PL}=f;const n=L>6.5?2:1;
  for(let k=0;k<n;k++){const uc=1.6+k*3.2,vc=Math.min(1.3,D/2);P(uc-1.0,uc+1.0,vc-.7,vc+.7,0,.12,'#3b4046',{top:'#4a5058'});for(const a of [-.8,.8])for(const b of [-.55,.55]){CY(A.solid,uc+a,vc+b,.12,uc+a,vc+b,.3,.06,8,'#c9a227')}/* 받침·스프링 */
   P(uc-.9,uc+.9,vc-.6,vc+.6,.3,.08,'#4a4e53',{blk:false});const yc=1.15;CY(A.solid,uc,vc-.35,yc,uc,vc+.35,yc,.75,10,'#8b9aa6',true);CY(A.solid,uc,vc-.45,yc,uc,vc-.35,yc,.45,10,'#6b7a86',true);/* 스크롤·입구 벨 */
   P(uc-.6,uc+.1,vc-.35,vc+.35,yc+.3,.9,'#8b9aa6',{blk:false});P(uc-.65,uc+.15,vc-.4,vc+.4,yc+1.15,.08,'#5d646b',{blk:false});P(uc-.6,uc+.1,vc-.35,vc+.35,yc+1.23,F.h-.35-(yc+1.23),'#B8BEC4',{blk:false});P(-.0,uc+.1,vc-.35,vc+.35,F.h-1.05,.7,'#B8BEC4',{blk:false});for(let a=.6;a<uc;a+=2.0)P(a,a+.04,vc-.37,vc+.37,F.h-1.07,.74,'#8b9198',{blk:false});CY(A.solid,uc,vc-.45,yc,uc,vc-.75,yc,.42,10,'#9aa6b0',true);for(let a=-.3;a<=.3;a+=.15)CY(A.solid,uc+a,vc-.76,yc-.4,uc+a,vc-.76,yc+.4,.006,3,'#3a3e44');/* 천장 덕트로 꺾음·흡입구 깔때기 + 망 *//* 토출 → 덕트(위) */
   CY(A.solid,uc+.6,vc+.35,.55,uc+.6,vc+.9,.55,.28,8,'#2f5d8a',true);for(let a=.45;a<.85;a+=.2)CY(A.solid,uc+.6,vc+a,.55,uc+.6,vc+a+.02,.55,.3,8,'#22466a',true);P(uc+.1,uc+.8,vc+.38,vc+.48,.4,.9,'#c9a227',{blk:false})}/* 전동기·벨트 덮개 */
  {const p=W3(1.6,Math.min(1.3,D/2),0);mark('송풍기',p[0],1.1,p[2],f.n[0],f.n[1])}
  {const uu=Math.min(L-.8,6.6);P(uu-.4,uu+.4,D-.3,D,1.0,1.0,'#d8d8d2',{blk:false});for(let k=0;k<3;k++){const p=W3(uu-.2+k*.2,D-.31,0);plate(A.glow,p[0],1.75,p[2],-f.n[0],-f.n[1],.05,.05,.005,LAMP3[k])}}}
 // 쓰레기·창고: 쓰레기 압축기(컨테이너 + 투입구 + 유압 함) · 종이 압축기(세운 함 + 문) + 묶은 종이 덩이 · 분리수거 통 줄(바퀴 달린 통) · 바닥 배수구 · 벽 호스 릴
 function wasteRoom(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3,P,CY,PL}=f;
  if(L<9.6||D<2.0){/* 작은 쓰레기 잠깐 방(2~6층 0.8×1.4 m 남짓, 소장클로드 12/14 전문가 회의): 압축기 줄(약 9.5 m)이 방 밖 EV 문 앞까지 넘쳤음 → 분리수거 통만, 방 안에 들어갈 때만 */if(L>=.9&&D>=.7){const n=Math.min(3,Math.floor((L-.1)/.8));const C=['#3f6b4a','#4a5f7a','#8a7a4a'];for(let k=0;k<n;k++)P(.1+k*.8,.8+k*.8,.1,Math.min(.75,D-.1),0,1.05,C[k],{top:'#2f3436'})}return}
  {const u_=.5,P=(a,b,c,d,e,g,h,o)=>f.P(a+u_,b+u_,c,d,e,g,h,o),W3=(u,v,y)=>f.W3(u+u_,v,y),CY=(A_,a,b,c,d,e,g,...r)=>f.CY(A_,a+u_,b,c,d+u_,e,g,...r);/* 압축기를 끝 벽에서 0.5 m 띄움(눈검사) */ P(.2,4.2,.1,1.9,0,.1,'#3b4046');P(.3,3.4,.15,1.85,.1,1.5,'#4E6B66',{top:'#5b7873'});for(let k=1;k<6;k++)P(.3+k*.5,.34+k*.5,1.85,1.88,.1,1.5,'#3f5a55',{blk:false});P(3.4,4.1,.25,1.75,.1,1.2,'#5d646b');P(3.5,4.4,.3,1.7,1.3,.6,'#7d8a88');P(3.6,4.3,1.72,1.76,.8,.3,'#d8d8d2',{blk:false});/* 압축기 */{const fv=(u0,u1,v,y0,y1,c,sg)=>face(A.solid,[W3(u0,v,y0),W3(u1,v,y0),W3(u1,v,y1),W3(u0,v,y1)],[f.n[0]*sg,0,f.n[1]*sg],c);fv(3.68,3.76,1.765,1.0,1.06,'#2fa04a',1);fv(3.82,3.9,1.765,1.0,1.06,'#c0392b',1);fv(3.66,4.24,1.765,.85,.9,'#2a2d31',1);/* 조작 단추(초록·빨강)·이름 띠 */for(const v of [.5,1.5]){CY(A.solid,.9,v,1.62,2.9,v,1.62,.07,8,'#c9a227',true);CY(A.solid,1.6,v,1.62,2.9,v,1.62,.04,6,PAL.steel)}/* 유압 실린더 2(노랑 통 + 은색 봉) */P(.3,1.1,.15,1.85,1.6,.35,'#5b7873',{blk:false,top:'#3f5a55'});P(.25,.3,.15,1.85,1.6,.5,'#3f5a55',{blk:false});/* 위 투입구(호퍼) */for(const v of [.35,1.65])P(-.0,4.2,v-.04,v+.04,0,.05,'#8a8f95',{blk:false});P(4.15,4.3,.8,1.2,.9,.12,'#c9a227',{blk:false});/* 바닥 레일 2·끌고리 */}}
  {const p=W3(2.5,1.0,0);mark('쓰레기압축기',p[0],1,p[2],f.n[0],f.n[1])}
  P(5.0,6.6,.1,1.3,0,2.4,'#6f7a78',{top:'#7d8886'});P(5.1,6.5,1.3,1.33,.35,1.3,'#5c6664',{blk:false});P(5.1,6.5,1.31,1.34,1.75,.5,'#8a8f95',{blk:false});/* 종이 압축기 */
  P(6.95,9.45,.12,1.08,0,.12,'#9b7b55',{top:'#a88660'});for(let k=0;k<4;k++){const u0=7.0+(k%2)*1.25,y0=.12+(k>>1)*.95;P(u0,u0+1.15,.15,1.05,y0,.92,['#B89B6A','#A58A62','#C2A77A','#9C8A70'][k],{blk:false,top:'#c4a878'});for(const s of [.3,.8])P(u0+s,u0+s+.04,.14,1.06,y0,.93,'#3b3f44',{blk:false});for(const y of [.2,.42,.64])face(A.solid,[W3(u0,1.052,y0+y),W3(u0+1.15,1.052,y0+y),W3(u0+1.15,1.052,y0+y+.025),W3(u0,1.052,y0+y+.025)],[f.n[0],0,f.n[1]],'#9c8058')}/* 나무 깔판 + 눌린 층 줄무늬 3 + 묶음 끈 2 */
  {const p=W3(7.6,.6,0);mark('종이덩이',p[0],.9,p[2],f.n[0],f.n[1])}
  const bc=['#6F8FA8','#4E8C88','#8A6E55','#9b978f'];let k=0;for(let uu=.4;uu+.65<L-.4&&k<10;uu+=.75,k++){const c=bc[k%4],v=D-.75;P(uu,uu+.6,v,v+.7,.06,.95,c,{top:c});P(uu-.02,uu+.62,v-.02,v+.72,1.01,.05,c,{blk:false});CY(A.solid,uu+.05,v+.68,.08,uu+.15,v+.68,.08,.08,8,'#2a2d31',true);CY(A.solid,uu+.45,v+.68,.08,uu+.55,v+.68,.08,.08,8,'#2a2d31',true);P(uu+.15,uu+.45,v-.03,v,.75,.05,'#2a2d31',{blk:false});{const q=W3(uu+.3,v-.004,0);plate(A.solid,q[0],.5,q[2],-f.n[0],-f.n[1],.36,.3,.004,'#F4F1EA');const g=W3(uu+.3,v-.008,0);const t_=ax?[1,0]:[0,1],Gp=(a,y)=>[g[0]+t_[0]*a,y,g[2]+t_[1]*a],nn=[-f.n[0],0,-f.n[1]],kk=k%4;if(kk===0)face(A.solid,[Gp(-.08,.44),Gp(.08,.44),Gp(0,.6)],nn,c);else if(kk===1){face(A.solid,[Gp(-.035,.43),Gp(.035,.43),Gp(.035,.56),Gp(-.035,.56)],nn,c);face(A.solid,[Gp(-.015,.56),Gp(.015,.56),Gp(.015,.62),Gp(-.015,.62)],nn,c)}else if(kk===2)face(A.solid,[Gp(-.09,.45),Gp(.09,.45),Gp(.09,.59),Gp(-.09,.59)],nn,c);else{face(A.solid,[Gp(-.06,.43),Gp(.06,.43),Gp(.07,.58),Gp(-.07,.58)],nn,c);face(A.solid,[Gp(-.08,.585),Gp(.08,.585),Gp(.08,.605),Gp(-.08,.605)],nn,c)}/* 통마다 다른 그림: 세모(플라스틱)·병·종이(네모)·일반(통) */}/* 그림판(흰 판 + 통 색 세모) */CY(A.solid,uu,v+.7,1.02,uu+.6,v+.7,1.02,.015,4,'#2a2d31')/* 뚜껑 경첩 봉 */}
  {const p=W3(.7,D-.4,0);mark('분리수거통',p[0],.6,p[2],-f.n[0],-f.n[1])}
  {const p=W3(L/2,D/2,0);paintQ(p[0],p[2],1,0,1.2,.3,.016,'#5d646b');for(let s=-.5;s<=.5;s+=.12)paintQ(p[0]+s,p[2],0,1,.28,.03,.02,'#2a2d31')}/* 배수구 */
  {const p=W3(L-.6,.02,0);cylA(A.solid,[p[0],1.3,p[2]],[p[0]+f.n[0]*.2,1.3,p[2]+f.n[1]*.2],.25,14,'#a82a22',true);cylA(A.solid,[p[0],1.3,p[2]],[p[0]+f.n[0]*.21,1.3,p[2]+f.n[1]*.21],.12,10,'#2a2d31',true)}}/* 호스 릴 */
 // 대차·매장 창고: 롤 테이너(철망 카트) 줄 · 평대차 겹쳐 세움 · 손수레 벽에 · 남는 벽은 선반(층 예산 안)
 function cartRoom(I){const ax=I[2]-I[0]>=I[3]-I[1];const f=axf(I,ax,false);const {L,D,W3,P,CY}=f;
  /* 롤테이너·평대차 = 식품관(B1)과 같은 공용 함수(dept_food.js FD.rolltainer·FD.flatCart — 철망·바퀴는 뚫린 그림 판, 눈검사 82·80) — 12/12 공용 물건 직원 B, RULES 4장 59 */
  const HH=HX(),RR=(u0,u1,v0,v1)=>{const a=W3(u0,v0,0),b=W3(u1,v1,0);return[Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2])]};let k=0;
  if(FD&&FD.rolltainer){for(let row=0;row<2;row++)for(let uu=.4;uu+.85<L*.65&&k<4;uu+=.95,k++){const v0=.3+row*1.1,r=RR(uu,uu+.84,v0,v0+.64),cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2;FD.rolltainer(HH,cx,cz-.32,[1,0,2,0][k%4]);stamp(cx,cz,1,0,.45,.35)}
   {const p=W3(.82,.62,0);mark('롤테이너',p[0],.9,p[2],f.n[0],f.n[1])}
   for(let j=0;j<2;j++){const uu=L*.7+j*.85;if(uu+.75>L)break;const r=RR(uu,uu+.7,D-1.45,D-.25);FD.flatCart(HH,r[0],r[2],r[1],r[3]);stamp((r[0]+r[2])/2,(r[1]+r[3])/2,1,0,(r[2]-r[0])/2,(r[3]-r[1])/2)}
   {const p=W3(L*.7+.35,D-.85,0);mark('평대차',p[0],.5,p[2],-f.n[0],-f.n[1])}}
  for(let j=0;j<3;j++){const uu=L*.7+1.75+j*.55;if(uu+.5>L)break;for(const a of [.03,.42])P(uu+a-.015,uu+a+.015,D-.12,D-.09,.05,1.2,'#3b4046',{blk:false});for(const y of [.4,.8,1.18])P(uu+.03,uu+.42,D-.115,D-.095,y,.02,'#3b4046',{blk:false});P(uu,uu+.45,D-.3,D-.08,.05,.03,'#8a8f95',{blk:false});CY(A.solid,uu-.02,D-.2,.1,uu+.47,D-.2,.1,.012,4,PAL.steel);for(const a of [-.03,.43])CY(A.solid,uu+a,D-.2,.1,uu+a+.05,D-.2,.1,.1,8,'#2a2d31',true)}}/* 손수레: 짙은 회색 틀(세로 2·가로 3) + 바퀴 2·축 */
 // ---- 발렛 라운지 가구(B2 전용, 삼각형 아낌: 얇은 판은 앞면 한 장 fq) ----
 function valetLounge(lx0,lz0,lx1,lz1,xa){const DK='#2E2A27',UPH='#8A6E55',UPH2='#9C8268',UPHB='#4A5560'/* 소파 가죽 코냑·카멜, 의자 짙은 청회 */,RUG='#6E6358',RUGB='#B9AE9C';
  const fq=(a,x,y,z,nx,nz,w,h,c)=>{const ux=-nz,uz=nx,hw=w/2;face(FINE(a,Math.max(w,h)),[V3(x-ux*hw,y-h/2,z-uz*hw),V3(x+ux*hw,y-h/2,z+uz*hw),V3(x+ux*hw,y+h/2,z+uz*hw),V3(x-ux*hw,y+h/2,z-uz*hw)],[nx,0,nz],c)};
  const flat=(a,x0,z0,x1,z1,y,c)=>face(a,[V3(x0,y,z0),V3(x1,y,z0),V3(x1,y,z1),V3(x0,y,z1)],[0,1,0],c);
  // 소파·안락의자: 가운데(cx,cz), 앞 f, 폭 W, 자리 n개 — 받침(그늘)·좌판·자리 이음·등판·팔걸이 2·등쿠션
  const sofa=(cx,cz,fx,fz,W,n,col,top)=>{const D=.9,nx=-fz,nz=fx,at=(u,v)=>[cx+fx*u+nx*v,cz+fz*u+nz*v],Wi=W-.36;
   obox(cx,cz,fx,fz,D-.14,W-.14,0,.09,DK,{noTop:1,blk:false});{const p=at(.1,0);obox(p[0],p[1],fx,fz,D-.2,Wi,.09,.34,col,{top:top,blk:false,noEnds:0})}
   for(let k=1;k<n;k++){const p=at(.12,-Wi/2+k*Wi/n);obox(p[0],p[1],fx,fz,D-.26,.02,.43,.006,DK,{blk:false})}
   {const p=at(-D/2+.12,0);obox(p[0],p[1],fx,fz,.24,W-.02,.09,.74,col,{top:top,blk:false})}
   for(const s of [-1,1]){const p=at(.02,s*(W/2-.09));obox(p[0],p[1],fx,fz,D-.04,.18,.09,.52,col,{top:top,blk:false})}
   for(let k=0;k<n;k++){const p=at(-D/2+.31,-Wi/2+(k+.5)*Wi/n);obox(p[0],p[1],fx,fz,.15,Wi/n-.05,.45,.36,top,{blk:false})}
   stamp(cx,cz,fx,fz,D/2,W/2)};
  // 안락의자(12/12 눈검사 75 '상자 쌓은 모양'): 월넛 다리 4 · 몸통 · 앉는 쿠션(앞 이음 선) · 등판 + 등쿠션 · 팔걸이 2 + 위 둥근 말이
  const arm=(cx,cz,fx,fz,col,top)=>{const W=.86,D=.84,nx=-fz,nz=fx,at=(u,v)=>[cx+fx*u+nx*v,cz+fz*u+nz*v],RL=(u0,v0,u1,v1,y,r,c,sg)=>{const a=at(u0,v0),b=at(u1,v1);cylA(A.solid,[a[0],y,a[1]],[b[0],y,b[1]],r,sg||8,c,true)};/* 둥근 말이(모서리 깎기, 12/12 눈검사 '상자 느낌') */
   for(const u of [-D/2+.07,D/2-.07])for(const v of [-W/2+.07,W/2-.07]){const p=at(u,v);obox(p[0],p[1],fx,fz,.05,.05,0,.11,'#3A2E25',{noTop:1,blk:false})}
   {const p=at(-.03,0);obox(p[0],p[1],fx,fz,D-.1,W,.11,.17,col,{top:col,blk:false})}RL(D/2-.08,-W/2+.02,D/2-.08,W/2-.02,.2,.085,col,6);/* 몸통 + 앞 모서리 둥글게 */
   {const p=at(.05,0);obox(p[0],p[1],fx,fz,D-.3,W-.36,.28,.1,top,{blk:false})}RL(.05+(D-.3)/2-.04,-W/2+.19,.05+(D-.3)/2-.04,W/2-.19,.34,.05,top,6);/* 앉는 쿠션 + 앞 둥근 테 */
   {const p=at(-D/2+.1,0);obox(p[0],p[1],fx,fz,.2,W,.11,.55,col,{blk:false,noTop:1})}RL(-D/2+.1,-W/2+.02,-D/2+.1,W/2-.02,.66,.1,col);/* 등판 + 윗면 둥근 말이 */
   {const p=at(-D/2+.26,0);obox(p[0],p[1],fx,fz,.12,W-.38,.38,.3,top,{blk:false,noTop:1})}RL(-D/2+.26,-W/2+.2,-D/2+.26,W/2-.2,.68,.06,top,6);/* 등쿠션 + 둥근 위 */
   for(const sd of [-1,1]){const v=sd*(W/2-.09),p=at(.0,v);obox(p[0],p[1],fx,fz,D-.1,.17,.11,.36,col,{blk:false,noTop:1});RL(D/2-.06,v,-D/2+.2,v,.47,.085,col)}/* 팔걸이 + 둥근 윗면(끝 막음) */
   stamp(cx,cz,fx,fz,D/2,W/2)};
  const table=(cx,cz,L,Wd)=>{box(cx-L/2+.14,cz-Wd/2+.12,cx+L/2-.14,cz+Wd/2-.12,0,.33,DK,{noTop:1});box(cx-L/2,cz-Wd/2,cx+L/2,cz+Wd/2,.33,.05,PAL.walnut,{top:PAL.marble,blk:false});
   box(cx-.18,cz-.12,cx+.08,cz+.1,.38,.05,'#C9BFB0',{blk:false});cyl(cx+.25,cz,.07,.38,.12,PAL.champ,{seg:6,blk:false})}/* 책 한 권·금색 꽃병 */
  const side=(x,z)=>{cyl(x,z,.22,0,.54,PAL.walnut,{seg:10,top:PAL.marble})};
  const lamp=(x,z)=>{cyl(x,z,.17,0,.03,DK,{seg:6});cylA(A.solid,[x,.03,z],[x,1.38,z],.016,5,PAL.champ);cone(A.glow,[x,1.36,z],[x,1.64,z],.23,.17,10,'#FFE6C7');pool(x,z,1.3,.32)};
  const planter=(x0,z0,x1,z1)=>{box(x0,z0,x1,z1,0,.62,PAL.walnut,{top:DK});const L=Math.max(x1-x0,z1-z0),ax=x1-x0>=z1-z0;box(x0+.06,z0+.06,x1-.06,z1-.06,.62,.2,'#3F5A3A',{blk:false,top:'#4A3A2C'});/* 흙(윗면 흙색 — 2차 눈검사 78 '평평한 초록 판') */
   for(let u=.3;u<L-.1;u+=.38){const px=ax?x0+u:(x0+x1)/2,pz=ax?(z0+z1)/2:z0+u;plant(px,pz,{y:.82,h:.6,r:.52,n:8,leaf:.27,nc:1})}};/* 덤불 0.38 m마다 크게 겹침 *//* 흙 + 공통 잎 덤불(0.55 m마다) */
  const rug=(x0,z0,x1,z1)=>{flat(A.solid,x0,z0,x1,z1,.008,RUGB);flat(A.solid,x0+.12,z0+.12,x1-.12,z1-.12,.012,RUG)};
  const pend=(x,z)=>{const yb=2.75;cylA(A.solid,[x,yb+.3,z],[x,F.h-.6,z],.008,4,DK);cyl(x,z,.38,yb,.3,'#E8E3DA',{seg:12,blk:false});flat(A.glow,x-.3,z-.3,x+.3,z+.3,yb-.002,'#FFF6EA')};
  // ⓪ 라운지 바닥 = 따뜻한 원목 마루(주차장 흰 바닥과 구분, 팀장 12/12 '맨바닥이 넓어 비어 보임') + 마루 이음 줄 + 가장자리 금색 줄 · 가운데 남북 길 = 차콜 러너(맡김 문 ↔ 찾음 문, 사례: The Grove 레드 카펫) · 길 만나는 곳 = 둥근 화분 섬(나무 1)
  {const OAK='#C9B497',SEAMC='#B49F82';flat(A.solid,lx0,lz0,lx1-3.2,lz1,.005,OAK);flat(A.solid,lx1-3.2,lz0+4.6,lx1,lz0+19.6,.005,OAK);
   for(let x=lx0+1.2;x<lx1-3.3;x+=1.2)flat(A.solid,x-.012,lz0+.05,x+.012,lz1-.05,.0065,SEAMC);
   for(const [x0,z0,x1,z1] of [[lx0+.35,lz0+.35,lx1-3.55,lz0+.39],[lx0+.35,lz1-.39,lx1-3.55,lz1-.35],[lx0+.35,lz0+.35,lx0+.39,lz1-.35]])flat(A.solid,x0,z0,x1,z1,.007,PAL.champ);
   const ix=xa,iz=lz0+13.7;/* 화분 섬 가운데(동서 길과 남북 길 만나는 곳) */
   for(const [z0,z1] of [[lz0+.1,iz-1.6],[iz+1.6,lz1-.1]]){flat(A.solid,xa-1.05,z0,xa+1.05,z1,.009,PAL.champ);flat(A.solid,xa-.97,z0,xa+.97,z1,.011,'#3A3835')}
   cyl(ix,iz,1.35,0,.42,PAL.walnut,{seg:16,top:'#4A3A2D'});cyl(ix,iz,1.38,.42,.04,PAL.marble,{seg:16,blk:false,top:'#4F6E4A'});
   plant(ix,iz,{y:.46,h:2.7,r:1.6,n:64,leaf:.46,trunk:1,tw:.1,nb:4});for(let k=0;k<6;k++){const t=k/6*Math.PI*2+.3;plant(ix+Math.cos(t)*.95,iz+Math.sin(t)*.95,{y:.46,h:.45,r:.24,n:5,leaf:.19,nc:2,c:['#6B8A63','#5E7F4A','#7A9A5E']})}/* 공통 나무(줄기·가지 4·잎판) + 둘레 덤불 6 */
   mark('화분섬',ix,1,iz,0,1);mark('라운지마루',lx0+5,.01,lz1-8,0,1);
   rug(lx1-6.3,lz0+4.7,lx1-.75,lz0+10.2);rug(xa+1.9,lz1-13.6,xa+7.0,lz1-10.4);
   rug(lx0+.7,lz1-16.8,lx0+6.4,lz1-11.8);rug(xa+1.9,lz1-9.4,lx1-3.5,lz1-2.4);/* 서쪽 문 안쪽 큰 러그 · EV 홀 문 앞 러그(걸어 지나가는 바닥, 막지 않음) */
   for(const pz of [lz1-7.4,lz1-3.4]){const px=lx1-4.0;cyl(px,pz,.36,0,.62,PAL.walnut,{seg:10,top:'#4A3A2D'});plant(px,pz,{y:.62,h:1.55,r:.8,n:30,leaf:.34,trunk:1,tw:.05,nb:3})}/* EV 홀 문 양옆 큰 화분: 윗면 흙색 + 공통 나무 */
   mark('큰화분',lx1-4.0,.8,lz1-7.4,-1,0)}
  // ① 서북 VIP 대기(차 나옴 화면 = 북쪽 벽을 봄): 소파 묶음 2(3인 소파 + 안락의자 2 + 탁자) · 러그 · 스탠드 · 사이 탁자 · 펜던트 · 화분 칸막이(동쪽·남쪽, 가운데 길과 나눔)
  /* 소파 묶음 4(2줄 × 2, 광수 19:15 '1안' 44석 — docs/dept/승인/평면_2026-12-12_B2발렛라운지_1안.md): 묶음 = 3인 소파 + 안락의자 2 + 탁자, 앞줄·뒷줄 사이 1.9 m 걷는 길 */
  const gz=lz0+7.3;/* 뒷줄 묶음 가운데(옛 한 줄 자리 근처) */
  for(const gzz of [lz0+2.8,gz])for(const gx of [lx0+2.9,lx0+7.3]){rug(gx-2.0,gzz-2.3,gx+2.0,gzz+2.0);sofa(gx,gzz+1.4,0,-1,2.3,3,UPH,UPH2);for(const s of [-1,1])arm(gx+s*1.55,gzz-.35,-s,0,UPHB,'#5A6672');table(gx,gzz-.2,1.2,.62);if(gzz===gz)side(gx+s1(gx),gzz+1.4)}
  function s1(gx){return gx<lx0+5?-1.45:1.45}
  lamp(lx0+.55,gz+1.6);lamp(lx0+9.75,gz+1.6);lamp(lx0+.55,lz0+2.8+1.6);
  planter(xa-2.35,lz0+2.2,xa-1.85,lz0+5.6);planter(xa-2.35,lz0+6.8,xa-1.85,lz0+10.0);planter(lx0+3.0,lz0+10.15,lx0+6.9,lz0+10.65);
  mark('VIP소파',lx0+2.9,.6,gz+1.4,0,-1);mark('안락의자',lx0+1.35,.5,gz-.35,1,0);mark('화분칸막이',xa-2.1,.8,lz0+3.9,1,0);mark('스탠드조명',lx0+.55,1.2,gz+1.6,1,0);
  // ② 동북 웰컴 음료 바(동쪽 벽, 서를 봄): 카운터 5 m(월넛 세로 홈 앞판·돌 상판·걸레받이) · 커피 머신 · 정수기 · 컵 · 병 냉장고(유리 앞) · 뒤 벽 선반판 + 병 · 스탠드 테이블 2 + 높은 의자 4
  {const wx=lx1,z0=lz0+4.9,z1=lz0+10.0,zc=(z0+z1)/2,fx=wx-.66;
   box(fx+.04,z0,wx-.02,z1,0,.1,DK,{noTop:1});box(fx,z0,wx-.02,z1,.1,.82,PAL.walnut,{top:PAL.walnut});box(fx-.04,z0-.03,wx-.02,z1+.03,.92,.05,PAL.marble,{blk:false});
   for(let z=z0+.2;z<z1-.1;z+=.22)fq(A.solid,fx-.003,.5,z,-1,0,.025,.74,'#4A3A2D');/* 세로 홈 */
   {const z=z0+.9;PK.espresso(HX(),{x:wx-.33,z,fx:-1,fz:0,y0:.97,mk:'커피머신'})}/* 에스프레소 기계 = 공용 함수(B1 카페와 같은 틀, 12/12) */
   {const z=z0+2.0;box(wx-.4,z-.12,wx-.16,z+.12,.97,.34,'#C8C8C4',{blk:false,top:'#9C9C97'});cyl(wx-.28,z,.08,1.31,.2,'#cfe3ea',{seg:6,blk:false})}/* 정수기(작게 — 커피 기계가 주인공, 12/12) */
   for(const dz of [2.5,2.75])cyl(wx-.34,z0+dz,.05,.97,.14,'#F4F1EA',{seg:6,blk:false});/* 종이컵 쌓음 */
   {const z=z1-1.0;fq(A.glow,fx-.004,.5,z,-1,0,.9,.66,'#F4E6CF');for(let k=0;k<3;k++)fq(A.solid,fx-.006,.25+k*.2,z,-1,0,.86,.02,'#A6A6A2');for(let k=0;k<6;k++)box(fx-.006,z-.38+k*.15-.025,fx,z-.38+k*.15+.025,.27,.13,['#5F8A6A','#C9BFB0','#8F7A5A'][k%3],{blk:false,noTop:1});mark('병냉장고',fx,.5,z,-1,0)}
   box(wx-.08,z0+.3,wx-.01,z1-.3,1.4,1.0,PAL.walnut,{blk:false});for(const y of [1.75,2.15])box(wx-.3,z0+.4,wx-.01,z1-.4,y,.04,PAL.marble,{blk:false});
   for(let k=0;k<7;k++){const z=z0+.8+k*.55;cylA(A.solid,[wx-.18,1.79,z],[wx-.18,2.0+(k%3)*.03,z],.035,5,['#4E6B52','#C9BFB0','#7A5A3C','#E4E0D8'][k%4])}/* 뒤 선반 병 */
   pool(fx-.6,zc,1.6,.25);for(const dz of [-1.2,1.2]){const px=fx-.9,pz=zc+dz;cylA(A.solid,[px,F.h-.6,pz],[px,2.55,pz],.006,3,DK);cone(A.solid,[px,2.33,pz],[px,2.55,pz],.15,.04,8,'#E8E3DA');flat(A.glow,px-.1,pz-.1,px+.1,pz+.1,2.329,'#FFF6EA')}/* 바 위 작은 종 모양 펜던트(옛 큰 흰 원통 대신, 12/12) */mark('음료바',fx,.9,zc,-1,0);
   for(const tz of [z0+.9,zc,z1-.9]){const tx=xa+3.6;/* 스탠드 테이블 3 + 높은 의자 6(1안 +2) */cyl(tx,tz,.2,0,.03,DK,{seg:6});cylA(A.solid,[tx,.03,tz],[tx,1.05,tz],.03,5,PAL.dstone);cyl(tx,tz,.36,1.05,.04,PAL.marble,{seg:10,blk:false});
    for(const s of [-1,1]){const sx=tx+s*.62;cylA(A.solid,[sx,0,tz],[sx,.7,tz],.022,4,PAL.dstone);cyl(sx,tz,.19,.7,.07,UPH,{seg:8,blk:false});cylA(A.solid,[sx-.15,.32,tz],[sx+.15,.32,tz],.01,4,PAL.champ);stamp(sx,tz,1,0,.2,.2)}}
   mark('스탠드테이블',xa+3.6,1.05,z0+1.0,1,0)}
  // ③ 동남(EV 홀 길 남쪽 끝 위): 충전 테이블(긴 탁자, 윗면 무선 충전 판) + 등받이 없는 긴 의자 2 · 동쪽 벽 잡지꽂이
  /* 충전 테이블 묶음 2(광수 12/13 10:50 '발렛 대기 공간 40석이 안 넘는데' — 같은 묶음을 남쪽 4 m에 하나 더: 긴 의자 6석 더, 묶음 사이 1.9 m 걷는 길) */
  for(const cz2 of [lz1-12.0,lz1-16.0]){const cx=xa+4.3,cz=cz2;if(cz2!==lz1-12.0)rug(xa+1.9,cz-1.6,xa+7.0,cz+1.6);box(cx-1.4,cz-.45,cx+1.4,cz+.45,.7,.05,PAL.walnut,{top:PAL.marble,blk:false});for(const s of [-1,1])box(cx+s*1.2-.04,cz-.4,cx+s*1.2+.04,cz+.4,0,.7,DK,{noTop:1});stamp(cx,cz,1,0,1.4,.45);
   for(let k=0;k<4;k++){const px=cx-1.05+k*.7;flat(A.glow,px-.1,cz-.12,px+.1,cz+.12,.752,'#FFF6EA')}
   for(const s of [-1,1])box(cx-1.3,cz+s*.85-.2,cx+1.3,cz+s*.85+.2,.0,.45,UPH,{top:UPH2});if(cz2===lz1-12.0)mark('충전테이블',cx,.75,cz,0,1)}
  {const mx=lx1-.02,mz=lz1-13.6;box(mx-.34,mz-.7,mx,mz+.7,0,1.3,PAL.walnut,{top:PAL.walnut});for(let k=0;k<3;k++){const y=.32+k*.36,xb=mx-.12,xf=mx-.4,yb=y+.34,yf=y;/* 꽂이 판: 뒤 위 → 앞 아래로 비스듬 */
    face(FINE(A.solid,1.4),[V3(xf,yf,mz-.66),V3(xf,yf,mz+.66),V3(xb,yb,mz+.66),V3(xb,yb,mz-.66)],[-.8,.6,0],'#4A3A2D');fq(A.solid,xf-.004,yf+.03,mz,-1,0,1.32,.06,PAL.walnut);/* 판 + 앞 턱 */
    for(let j=0;j<3;j++){const zc=mz-.44+j*.44,c=['#C9BFB0','#3A3836','#A8843A','#E4E0D8','#6F8FA8'][(k+j*2)%5],c2=['#8E5A4A','#F4F1EA','#2B3440','#B89B6A','#E4E0D8'][(k*2+j)%5];
     const L=(t,dv)=>[xf+(xb-xf)*t-.012-dv,yf+(yb-yf)*t+.012,0];const q=(t0,t1,w,col,dv)=>{const a=L(t0,dv),b=L(t1,dv);face(FINE(A.solid,.4),[V3(a[0],a[1],zc-w/2),V3(a[0],a[1],zc+w/2),V3(b[0],b[1],zc+w/2),V3(b[0],b[1],zc-w/2)],[-.8,.6,0],col)};
     q(.08,.92,.3,c,0);q(.45,.8,.22,c2,.004);q(.15,.24,.24,c2,.004)}}/* 잡지 3권: 표지 + 그림 칸 + 제목 띠 */mark('잡지꽂이',mx-.34,.8,mz,-1,0)}
  // ④ 서남 접수 앞: 줄 기둥(스테인리스 + 가죽 띠) · 서쪽 벽 쇼핑백 보관 선반(번호 칸) · 짧게 기다리는 안락의자 2 + 사이 탁자
  {const px=xa-6.3,pz0=lz1-12.3,pz1=lz1-9.7;for(const z of [pz0,(pz0+pz1)/2,pz1]){cyl(px,z,.17,0,.03,PAL.steel,{seg:8,blk:false});cylA(A.solid,[px,.03,z],[px,.95,z],.03,6,PAL.steel);cylA(A.solid,[px,.95,z],[px,.99,z],.035,6,PAL.champ,true);stamp(px,z,1,0,.17,.17)}
   box(px-.02,pz0,px+.02,pz1,.84,.07,'#5B4636',{blk:false});mark('줄기둥',px,.9,(pz0+pz1)/2,1,0)}
  {const bx=lx0+.02,z0=lz1-6.85,z1=lz1-4.35;box(bx,z0,bx+.5,z1,0,.06,DK,{noTop:1});for(const z of [z0,z1-.05])box(bx,z,bx+.5,z+.05,.06,1.9,PAL.walnut,{blk:false});box(bx,z0,bx+.03,z1,.06,1.9,PAL.walnut,{blk:false,noTop:1});
   for(let k=0;k<4;k++){const y=.06+k*.6;box(bx,z0+.05,bx+.5,z1-.05,y,.04,PAL.walnut,{blk:false,top:'#6a5241'})}box(bx,z0,bx+.5,z1,1.96,.04,PAL.walnut,{blk:false});stamp(bx+.25,(z0+z1)/2,1,0,.25,(z1-z0)/2);
   for(let k=0;k<3;k++)for(let j=0;j<4;j++){if((k*4+j)%5===3)continue;const y=.1+k*.6,z=z0+.18+j*.58,h=.3+((k+j)%3)*.05,c=['#E4E0D8','#B89B6A','#2B2A28','#C9BFB0'][(k+j)%4],hc=c==='#2B2A28'?'#C9AE7C':'#2B2A28',fx=bx+.4;
    box(bx+.24,z-.15,fx,z+.15,y,h,c,{blk:false});/* 종이봉투(옆으로 놓은 쇼핑백 — 앞면 = 봉투 넓은 면) */const yt=y+h;
    fq(A.solid,fx+.002,yt-.035,z,1,0,.3,.012,c==='#2B2A28'?'#3d3c39':'#d8d2c6');/* 윗면 접힘 선 */
    for(const [a,b,w2] of [[-.07,yt+.06,.012],[.07,yt+.06,.012]])fq(A.solid,fx-.01,(yt+b)/2,z+a,1,0,w2,b-yt,hc);fq(A.solid,fx-.01,yt+.06,z,1,0,.152,.012,hc);/* 손잡이 끈 ∩ */
    if(c!=='#2B2A28')fq(A.solid,fx+.003,y+h*.55,z,1,0,.07,.07,'#B89B6A');/* 로고 자리(금색 네모) */
    fq(A.solid,fx+.004,y+.06,z+.1,1,0,.06,.04,'#F4F1EA')}/* 번호표 */
   for(let j=0;j<4;j++)fq(A.solid,bx+.505,1.9,z0+.18+j*.58,1,0,.12,.05,PAL.champ);mark('쇼핑백보관',bx+.5,1,(z0+z1)/2,1,0)}
  /* 남쪽 벽 쪽 소파 묶음 2(광수 12/13 11:45 '벽에 있는 싸구려 의자 느낌 말고 위에 소파 두른 것처럼' · 11:51 '위에 라인과 정렬' · 12:07 OK, 도안 mark/109c): 옛 긴 의자 12석 자리 — 위 2×2와 같은 x 줄·같은 묶음(소파 등은 남쪽 벽), 카운터 2.6 m 벽 쪽(xa-8.6)·줄 기둥 따라감(서쪽 문 앞 비움)·쇼핑백 선반 카운터 뒤 벽 */
  for(const [gx,gzz] of [[lx0+2.9,lz1-1.9],[lx0+7.3,lz1-1.9]]){rug(gx-2.0,gzz-2.3,gx+2.0,Math.min(gzz+2.0,lz1-.02));sofa(gx,gzz+1.4,0,-1,2.3,3,UPH,UPH2);for(const s of [-1,1])arm(gx+s*1.55,gzz-.35,-s,0,UPHB,'#5A6672');table(gx,gzz-.2,1.2,.62)}
 }
 // 발렛 기사 대기실(B2 동 로비 자리, 광수 12/13 13:05 A안 — 승인 docs/dept/승인/평면_2026-12-13_B2기사대기실.md · 그림 mark/119a): 문(주차장 쪽 3 m 유리 자동문) 그대로, 안 = 키 보관함·무전기 충전(에스컬레이터 쪽 벽) · 정수기 · 사물함 8(E2 EV 벽) · 벽에 등 댄 의자 3개(9석, 문 앞 비움)
 function driverRoom(){const o=REG.find(r=>r.t==='room'&&r.n==='발렛 기사 대기실');if(!o||!PK||!PK.bench)return;const H=HX();
  // 키 보관함 + 무전기 충전: 서쪽 벽(x 329.5, 에스컬레이터 쪽) 안쪽, z -14.7 ~ -18.5 — 밑 수납장(돌 상판) · 위 키 함(문 테·고리 줄·번호표) · 상판 위 무전기 충전대 6
  {const wx=329.62,z0=-18.5,z1=-14.7,zc=(z0+z1)/2;box(wx,z0,wx+.45,z1,0,.9,'#5d646b',{top:PAL.dstone});for(let z=z0+.95;z<z1-.2;z+=.95)plate(A.solid,wx+.452,.45,z,1,0,.012,.8,.004,'#3a3e44');
   for(const z of [z0+.47,z0+1.42,z0+2.37,z0+3.32])box(wx+.45,z-.08,wx+.47,z+.08,.78,.025,PAL.steel,{blk:false,noTop:1});/* 수납장 문 4짝 손잡이 */
   box(wx,zc-1.3,wx+.2,zc+1.3,1.3,.95,'#7d8288',{blk:false,top:'#8a8f95'});plate(A.solid,wx+.202,1.775,zc,1,0,2.5,.85,.004,'#3a3e44');
   for(let b=0;b<3;b++){const y=2.05-b*.26;plate(A.solid,wx+.21,y,zc,1,0,2.4,.015,.01,PAL.steel);for(let a=0;a<11;a++){const z=zc-1.15+a*.23,c=['#B89B6A','#6F8FA8','#C9574A','#4E8C88','#E4E0D8'][(a+b*2)%5];face(A.solid,[[wx+.215,y-.03,z-.025],[wx+.215,y-.03,z+.025],[wx+.215,y-.1,z+.025],[wx+.215,y-.1,z-.025]],[1,0,0],c)}}/* 고리 줄 3 + 번호표 33 */
   for(let k=0;k<6;k++){const z=z0+.35+k*.22;box(wx+.12,z-.08,wx+.3,z+.08,.95,.07,'#2a2d31',{blk:false,top:'#33373c'});box(wx+.17,z-.025,wx+.21,z+.025,1.02,.2,'#1d1f22',{blk:false});box(wx+.285,z-.02,wx+.3,z+.02,.99,.012,k%3?'#4CC27E':'#E2B634',{blk:false,noTop:1})}/* 무전기 충전대 6(받침 + 꽂힌 무전기 + 불빛) */
   stamp(wx+.23,zc,1,0,.23,(z1-z0)/2);mark('키보관함(기사)',wx+.45,1.5,zc,1,0)}
  // 정수기(냉온): 서쪽 벽 북쪽 끝(z -23.0)
  {const wx=329.62,z=-23.05;box(wx,z-.17,wx+.38,z+.17,0,1.05,'#E9E9E6',{top:'#d9d9d4'});plate(A.solid,wx+.382,.75,z,1,0,.26,.34,.004,'#C8C8C4');box(wx+.3,z-.12,wx+.4,z+.12,.9,.02,'#9aa0a6',{blk:false});
   for(const [dz,c] of [[-.07,'#3b7fc4'],[.07,'#c0392b']])box(wx+.36,z+dz-.025,wx+.4,z+dz+.025,.98,.04,c,{blk:false});cyl(wx+.19,z,.14,1.05,.38,'#bfe4f2',{seg:8,blk:false});box(wx+.05,z+.2,wx+.3,z+.32,0,.45,'#F4F1EA',{blk:false});/* 컵 쌓음 옆 통 */
   stamp(wx+.19,z,1,0,.2,.2);mark('정수기(기사)',wx+.38,.9,z,1,0)}
  // 사물함 8(1인 0.5 m, 높이 1.8): E2 EV 벽(x 332) 앞, z -23.75 ~ -27.75 — 문 테·손잡이·환기 줄·번호판
  {const wx=332.08,n=8,w=.5,za=-23.75;box(wx,za-n*w,wx+.5,za,0,.08,'#3a3c40',{noTop:1});box(wx,za-n*w,wx+.5,za,.08,1.8,'#9aa6ae',{top:'#8a959d'});
   for(let k=0;k<n;k++){const zc=za-(k+.5)*w;plate(A.solid,wx+.503,.98,zc,1,0,w-.04,1.76,.004,'#aab4bb');box(wx+.5,zc+.14,wx+.53,zc+.17,.95,.14,PAL.steel,{blk:false,noTop:1});for(let v=0;v<3;v++)plate(A.solid,wx+.506,1.6+v*.05,zc,1,0,.28,.012,.004,'#5b6168');plate(A.solid,wx+.506,1.35,zc,1,0,.1,.06,.004,'#F4F1EA')}
   stamp(wx+.25,za-n*w/2,1,0,.25,n*w/2);mark('사물함(기사)',wx+.5,1,za-n*w/2,1,0)}
  // 벽에 등 댄 의자(공용 PK.bench, 3석): 동쪽 벽(문 양옆, 문 3 m + 0.3 m 밖) 2 · 북쪽 벽 1
  PK.bench(H,{x:335.8,z:-18.4,dx:0,dz:1,nx:-1,nz:0});PK.bench(H,{x:335.8,z:-25.8,dx:0,dz:1,nx:-1,nz:0});PK.bench(H,{x:334.2,z:-27.9,dx:1,dz:0,nx:0,nz:1});
  mark('기사의자',335.2,.5,-18.4,-1,0)}
 // 발렛 존(9차 B2): 라운지(접수대·키 보관함·손님 의자 48(소파 묶음 6 = 30 · 높은 의자 6 · 충전 탁자 긴 의자 2묶음 12 — 광수 12/12 1안 44 → 12/13 10:50 충전 탁자 +1 → 12:07 남쪽 벽 긴 의자를 소파 묶음 2로)·차 나옴 화면·정산기·화분) + 맡기는 줄 3(라운지 남쪽, 차는 서쪽으로) + 찾는 줄 2(북쪽) 바닥 칠·연석·말뚝 + 발렛 그림 표지(글자 없이 차·열쇠)
 function valetZone(){const o=REG.find(r=>r.t==='room'&&/발렛 라운지/.test(r.n));if(!o)return;let lx0=1e9,lz0=1e9,lx1=-1e9,lz1=-1e9;for(const p of o.r.p[0][0]){lx0=Math.min(lx0,p[0]);lx1=Math.max(lx1,p[0]);lz0=Math.min(lz0,p[1]);lz1=Math.max(lz1,p[1])}
  const ds=doorsOf2(o);const dS=ds.find(d=>Math.abs(d.p[1]-lz1)<.2),dN=ds.find(d=>Math.abs(d.p[1]-lz0)<.2);const xa=dS?dS.p[0]:(lx0+lx1)/2;/* 가운데 남북 길(맡김 문 ↔ 찾음 문) */
  // 접수대(서남쪽, 통로 쪽 = 동을 봄) + 뒤 벽 키 보관함
  {const cx0=xa-8.6,zc_=lz1-8,z0=zc_-2.2,z1=zc_+2.2;/* 발렛 접수대 4.4 m(눈검사 B2: 2단·앞판 나눔) */
   box(cx0+.4,z0,cx0+.75,z1,0,.1,PAL.dstone,{top:PAL.dstone});box(cx0+.42,z0,cx0+.73,z1,.1,.9,PAL.walnut,{blk:false,top:PAL.walnut});for(let z=z0+1.1;z<z1-.5;z+=1.1)box(cx0+.73,z-.012,cx0+.745,z+.012,.12,.86,PAL.champ,{blk:false,noTop:1});box(cx0+.3,z0-.04,cx0+.82,z1+.04,1.0,.05,PAL.dstone,{blk:false});box(cx0+.72,z0,cx0+.74,z1,.95,.04,PAL.champ,{blk:false,noTop:1});
   box(cx0-.05,z0,cx0+.42,z1,0,.72,PAL.ivory,{top:'#E8E3DA'});box(cx0-.07,z0-.02,cx0+.42,z1+.02,.72,.03,PAL.marble,{blk:false});for(const z of [z0,z1-.02])box(cx0-.05,z,cx0+.42,z+.02,0,.72,PAL.walnut,{blk:false,noTop:1});
   for(const zz of [z0+1.1,z1-1.1]){box(cx0+.12,zz-.24,cx0+.16,zz+.24,.86,.3,CHR,{blk:false});plate(A.glow,cx0+.165,1.01,zz,1,0,.44,.26,.004,'#F4F1EA');box(cx0+.05,zz-.04,cx0+.12,zz+.04,.75,.12,CHR,{blk:false});box(cx0+.02,zz-.12,cx0+.1,zz+.12,.75,.012,CHR,{blk:false});/* 화면·받침 */
    box(cx0-.75,zz-.25,cx0-.25,zz+.25,.45,.07,'#3a3c40',{blk:false});box(cx0-.77,zz-.25,cx0-.72,zz+.25,.52,.45,'#3a3c40',{blk:false});cylA(A.solid,[cx0-.5,.06,zz],[cx0-.5,.45,zz],.025,6,PAL.steel);for(let a=0;a<5;a++){const t=a/5*Math.PI*2;cylA(A.solid,[cx0-.5,.06,zz],[cx0-.5+Math.cos(t)*.26,.03,zz+Math.sin(t)*.26],.012,3,CHR)}}/* 직원 의자(바퀴 다리 5) */
   box(cx0+.08,(z0+z1)/2-.12,cx0+.3,(z0+z1)/2+.12,.75,.14,'#e9e9e6',{blk:false,top:'#d9d9d4'});box(cx0+.06,(z0+z1)/2-.08,cx0+.08,(z0+z1)/2+.08,.82,.02,CHR,{blk:false});/* 영수증 인쇄기 */
   mark('발렛접수대',cx0+.75,.9,(z0+z1)/2,1,0);
   const kx=lx0+.03,kz0=zc_-1.0,kz1=zc_+1.0;box(kx,kz0-.08,kx+.42,kz1+.08,0,1.08,PAL.walnut,{top:PAL.marble});/* 키 보관함 밑 수납장(벽에 떠 보이지 않게, 12/12) */box(kx,kz0,kx+.22,kz1,1.1,1.0,'#7d8288',{blk:false,top:'#8a8f95'});plate(A.solid,kx+.222,1.6,zc_,1,0,1.92,.92,.004,'#3a3e44');for(const [a,b,w,h] of [[0,.48,2.0,.04],[0,-.48,2.0,.04],[-.98,0,.04,1.0],[.98,0,.04,1.0],[0,0,.03,1.0]])plate(A.solid,kx+.23,1.6+b,zc_+a,1,0,w,h,.02,PAL.champ);box(kx+.22,zc_+.06,kx+.26,zc_+.08,1.5,.2,PAL.steel,{blk:false});/* 함(깊이 0.22)·앞문 테 2짝·손잡이 */
   for(let b=0;b<4;b++){const y=1.93-b*.21;plate(A.solid,kx+.23,y,zc_,1,0,1.8,.015,.012,PAL.steel);for(let a=0;a<9;a++){const z=kz0+.15+a*.2,c=['#B89B6A','#6F8FA8','#C9574A','#4E8C88','#E4E0D8'][(a*3+b)%5];face(A.solid,[[kx+.235,y-.03,z-.025],[kx+.235,y-.03,z+.025],[kx+.235,y-.1,z+.025],[kx+.235,y-.1,z-.025]],[1,0,0],c)}}/* 고리 줄 4 + 번호표 36 */
   mark('키보관함',kx+.23,1.6,zc_,1,0)}
  // 발렛 라운지 안쪽(광수 12/12 11:11 '안쪽에도 … 제대로 채워 넣어 너무 비었더라' — 조사 docs/dept/회의/B2_발렛라운지_조사.md): 
  // 버스 대합실식 의자 줄을 걷고 호텔 로비식 구역으로 — ① 서북 VIP 대기(소파 묶음 2·러그·스탠드·화분 칸막이, 차 나옴 화면을 봄) ② 동북 웰컴 음료 바(벽 카운터·커피 머신·정수기·병 냉장고·스탠드 테이블) ③ 동남 충전 테이블·잡지꽂이 ④ 서남 접수 앞 줄 기둥·쇼핑백 보관 선반·짧게 기다리는 의자. 길(남북 가운데·동서 문↔문·EV 홀 문 앞)은 비움
  valetLounge(lx0,lz0,lx1,lz1,xa);
  // 차 나옴 화면(북쪽 벽, 남을 봄) — 줄마다 빛 막대(차 번호 자리)
  {const sx=lx0+4.5,sz=lz0+.06,HU=.35/* 1안: 뒷줄 소파에서 앞줄 머리 위로 보이게 0.35 m 올림 */;box(sx-1.25,sz,sx+1.25,sz+.08,1.45+HU,1.3,CHR,{blk:false});plate(A.glow,sx,2.1+HU,sz+.085,0,1,2.3,1.15,.005,'#2B3440');plate(A.glow,sx,2.6+HU,sz+.09,0,1,2.2,.14,.004,'#3A3836');[0,1,2,3].forEach(k=>{const y=2.38+HU-k*.2;plate(A.glow,sx-.5,y,sz+.09,0,1,.9,.11,.004,'#3A3836');plate(A.glow,sx+.6,y,sz+.09,0,1,.62,.12,.004,k<2?'#14501F':'#6A4A1C')})/* 차 번호 4줄 칸 + 상태 칸(초록 준비·호박 대기) — 글자는 표지 규칙상 안 씀 */;mark('차나옴화면',sx,2.1,sz+.1,0,1)}
  // 정산기(동남, 서를 봄) · 물 받는 곳 · 화분 4
  {const kx=lx1-3.6,kz=lz1-1.6;if(PK&&PK.payStation)PK.payStation(HX(),{x:kx+.26,z:kz,dx:0,dz:1,nx:-1,nz:0});}/* 정산기 = 공통 틀(dept_park.js payStation, B5 로비와 같은 것) */
  /* 물 받는 곳은 음료 바 정수기로 합침(12/12) */
  for(const [px,pz] of [[lx0+.6,lz1-.7],[lx1-.6,lz1-.7]])pot(px,pz);/* 화분 2(공용 pot) — 북쪽은 화분 칸막이·스탠드(12/12) */mark('화분',lx0+.6,1,lz1-.7,0,-1);
  // 맡기는 줄 3(라운지 남쪽 10.5 m, 동→서) · 찾는 줄 2(북쪽 9 m)
  const lane=(z0,z1,n,x0,x1,dir,XS)=>{const w=(z1-z0)/n;for(let k=1;k<n;k++)paintQ((x0+x1)/2,z0+k*w,1,0,x1-x0,.15,.016,COL.line);for(let k=0;k<n;k++){const zc=z0+(k+.5)*w;for(const xs of (XS||[x1-4,x0+(x1-x0)*.5])){{const kk=at(xs,zc);if(kk>=0&&code[kk]!==C.LANE)continue}const y=.018,P_=(a,b)=>V3(xs+dir*a,y,zc+b);face(A.paint,[P_(-1.2,-.17),P_(.3,-.17),P_(.3,.17),P_(-1.2,.17)],[0,1,0],COL.arrow);face(A.paint,[P_(1.0,0),P_(.25,-.55),P_(.25,.55)],[0,1,0],COL.arrow)}}};
  const dz0=lz1,dz1=lz1+10.5,dx1=lx0+32.3;VALETR.push([lx0,dz0,dx1,dz1],Object.assign([lx0,lz0-9,lx1,lz0],{pick:1})/* 찾는 줄(직원이 차 빼 두는 곳, B2 직원 확인 12/12) — 줄 잇기 건널목 안 놓음 */);lane(dz0,dz1,3,lx0,dx1,-1);const pz1=lz0,pz0=lz0-9;lane(pz0,pz1-2,2,lx0,lx1,-1,[lx0+7.9]);
  /* 찾는 줄 안2(광수 12/12 13:37 '추천으로 해'): 줄마다 서쪽 화살표 1개(위) · 꺾인 곳(동쪽, 위 '찾는 줄 나감'에서 들어옴) 바닥 '발렛 전용' + 아래로(찾는 줄 쪽) 화살표 1개 · 서쪽 끝(나가는 쪽) 매단 진입금지 표지 — 직원 전용 막다른 줄로 거꾸로 못 들어오게 */
  VALET2={x0:lx0,x1:lx1,z0:pz0,z1:pz1};{const bx=lx1-3,bz=pz0+2.0;arrow(bx,bz,0,1,.018,1.0);VALET2.turn=[bx,bz,0,1];mark('발렛 꺾임 화살표',bx,.02,bz,0,1)}
  {const nx_=-1;const hx=lx0+1.0,hz=(pz0+pz1-2)/2;const hy=2.45;cylA(A.solid,[hx,hy+.35,hz],[hx,2.95,hz],.02,6,PAL.steel);plate(A.solid,hx,hy,hz,nx_,0,.66,.66,.03,PAL.charcoal);LABELS.push({t:'@noentry',x:hx+nx_*.03,z:hz,y:hy,h:.56,kind:'wall',nx:nx_,nz:0,g:1,fg:'#d32f2f'});hangRec('발렛 진입금지',hx,hy,hz,nx_,0,.66,.66);mark('발렛 진입금지 표지',hx,hy,hz,nx_,0);VALET2.noentry=[hx,hz]}

  for(const [z0,z1,n] of [[dz0,dz1,3],[pz0,pz1-2,2]]){const w=(z1-z0)/n;for(let k=0;k<n;k++){const zc=z0+(k+.5)*w;paintQ(xa-3.45,zc,0,1,w*.86,.3,.017,COL.line)}}/* 줄마다 멈춤선(두꺼운 흰 줄, 내리는 칸 바로 앞) */
  // 내리는 칸(문 앞 6 m): 흰 빗금 테 · 연석(라운지 앞, 0.3 m)·말뚝
  for(const [zc,zw] of [[dz0+1.75,3.5],[pz1-3.75,3.5]]){const x0=xa-3,x1=xa+3;for(const s of [-1,1])paintQ((x0+x1)/2,zc+s*zw/2*.92,1,0,x1-x0,.12,.017,COL.line);for(const xx of [x0,x1])paintQ(xx,zc,0,1,zw*.92,.12,.017,COL.line)}
  for(const [z0,z1] of [[dz0,dz0+.3],[pz1-.3,pz1]]){box(lx0,z0,lx1,z1,0,.14,COL.curb,{blk:false,top:'#DCD6CB'});for(let x=lx0+1;x<lx1-.5;x+=3.2){if(Math.abs(x-xa)<2.2)continue;const zc=(z0+z1)/2;cyl(x,zc,.08,.14,.64,CHR,{seg:7,blk:false});for(const y of [.58,.66])cylA(A.solid,[x,y,zc],[x,y+.04,zc],.084,7,'#F2F0EA');cone(A.solid,[x,.78,zc],[x,.86,zc],.08,.01,7,CHR)}}/* 받침판·반사 띠 2·둥근 머리 */
  mark('발렛맡기는줄',dx1-7,.1,dz0+5.25,1,0);mark('연석말뚝',xa+3.5,.4,dz0+.15,0,1);
  // 발렛 그림 표지(매단 판, 글자 없음): 층 색 판 + 아이보리 차 + 열쇠 — 맡기는 줄 입구·라운지 맡김 문 위·찾는 줄
  const sign=(x,z,nx,nz)=>{const y=2.3;for(const s of [-.5,.5])cylA(A.solid,[x+(-nz)*s,y+.3,z+nx*s],[x+(-nz)*s,F.h-.2,z+nx*s],.01,4,PAL.steel);plate(A.solid,x,y,z,nx,nz,1.3,.6,.05,FLOORC[F.n]||PAL.charcoal);plate(A.solid,x,y+.31,z,nx,nz,1.34,.03,.06,PAL.champ);
   for(const sd of [1,-1]){const ox=nx*sd*.03,oz=nz*sd*.03;const at=(a,b)=>[x+ox+(-nz)*a*sd,y+b,z+oz+nx*a*sd];const pl=(a,b,w,h,c)=>{const q=at(a,b),ux=-nz*sd,uz=nx*sd,hw=w/2,X=q[0]+nx*sd*.005,Z=q[2]+nz*sd*.005;face(FINE(A.solid,Math.max(w,h)),[V3(X-ux*hw,q[1]-h/2,Z-uz*hw),V3(X+ux*hw,q[1]-h/2,Z+uz*hw),V3(X+ux*hw,q[1]+h/2,Z+uz*hw),V3(X-ux*hw,q[1]+h/2,Z-uz*hw)],[nx*sd,0,nz*sd],c)};/* 앞면 한 장(삼각형 아낌 12/12) */
    pl(-.25,-.05,.6,.16,PAL.ivory);pl(-.27,.07,.32,.12,PAL.ivory);const disc=(q,r,n,c,o)=>{const ux=-nz*sd,uz=nx*sd,X=q[0]+nx*sd*o,Z=q[2]+nz*sd*o;for(let i=0;i<n;i++){const t0=i/n*Math.PI*2,t1=(i+1)/n*Math.PI*2;face(A.fine,[V3(X,q[1],Z),V3(X+ux*Math.cos(t0)*r,q[1]+Math.sin(t0)*r,Z+uz*Math.cos(t0)*r),V3(X+ux*Math.cos(t1)*r,q[1]+Math.sin(t1)*r,Z+uz*Math.cos(t1)*r)],[nx*sd,0,nz*sd],c)}};/* 판 위 둥근 그림 = 평평한 원(삼각형 아낌 12/12) */for(const a of [-.45,-.07])disc(at(a,-.14),.06,7,CHR,.007)
    {const q=at(.2,0);disc(q,.085,10,PAL.ivory,.007);disc(q,.035,6,FLOORC[F.n]||PAL.charcoal,.009)}pl(.4,0,.24,.045,PAL.ivory);pl(.45,-.045,.03,.05,PAL.ivory);pl(.5,-.05,.03,.06,PAL.ivory);for(const a of [-.34,-.2])pl(a,.075,.11,.07,FLOORC[F.n]||PAL.charcoal)}};/* 열쇠 가로(머리·몸·이 2), 차 옆모습 창 2 */
  sign(dx1-3,(dz0+dz1)/2,1,0);sign(xa,dz0+.5,0,1);sign(lx0+3,(pz0+pz1)/2,-1,0);mark('발렛표지',xa,2.3,dz0+.5,0,1)}
 // ---------- 주차: 칸 선·장애인/전기차 칸·기둥·램프·보행 띠·건널목·화살표·세운 차 ----------
if(SP)PK.rooms(HX());/* 직접 주차층 후방 설비실(dept_park.js) */
if(FD&&F.kind==='식품관'&&FD.shopQueues)FD.shopQueues(HX({o:{id:'corridor',n:'복도'}}));/* 가게 앞 줄서기(광수 12/13 06:47 1안) — 가게·진열장을 다 놓은 뒤 */
MK('설비');
 let XW_OUT=[],STALLS_OUT=[],XSITES_OUT=[];
 if(park){const P=F.park;
  // 차종(눈검사 2026-12-11): 0 승용 · 1 SUV · 2 경차 · 3 승합 — [길이, 폭]
  const STALLS=[];
  // VIP 칸(기준서 2판 3-6): A·B 엘리베이터 홀 문에서 가까운 일반 칸 6개 — 바닥 COL.vip, 칸 선 샴페인, 앞 기둥 작은 'VIP' 판
  const VIP=new Set();{const hd=DOORS.filter(d=>{const o=PART.get(d.a);return o&&o.k==='hall'&&(o.core==='A'||o.core==='B')&&d.b==='corridor'});const cand=[];P.stalls.forEach((s,i)=>{if(s.t)return;const q=bb([s.p[0]]);const c=[(q[0]+q[2])/2,(q[1]+q[3])/2];let dmin=1e9;for(const d of hd)dmin=Math.min(dmin,Math.hypot(c[0]-d.p[0],c[1]-d.p[1]));if(dmin<16)cand.push([dmin,i])});cand.sort((a,b)=>a[0]-b[0]);cand.slice(0,6).forEach(c=>VIP.add(c[1]))}
  /* 둥근 모서리로 빠진 칸 자리 = 노란 빗금 섬(차·사람 안 감, 기둥 보호) — 광수 12/11 ③안: 빈 회색 칸 자리·곡선 안 기둥이 어색했음 */
  for(const pg of (P.islands||[])){paintPoly(pg,.0105,'#BDB7AC');const b_=bb(pg);const r0=pg[0];
   for(let k=0;k<r0.length;k++){const a_=r0[k],c_=r0[(k+1)%r0.length];const L_=Math.hypot(c_[0]-a_[0],c_[1]-a_[1]);if(L_<.2)continue;paintQ((a_[0]+c_[0])/2,(a_[1]+c_[1])/2,(c_[0]-a_[0])/L_,(c_[1]-a_[1])/L_,L_,.15,.013,PAL.yellow)}/* 노란 테두리 */
   for(let t=b_[0]+b_[1]-b_[3];t<b_[2]+b_[3]-b_[1];t+=.9){let xa=null;const st=.1;for(let x=b_[0];x<=b_[2]+st;x+=st){const z=x-t+b_[1];const inn=x<=b_[2]&&z>=b_[1]&&z<=b_[3]&&pip(pg,x,z);if(inn&&xa===null)xa=x;if(!inn&&xa!==null){const xb=x-st;const L_=(xb-xa)*1.4142-.1;if(L_>.15){const xm=(xa+xb)/2;paintQ(xm,xm-t+b_[1],.7071,.7071,L_,.12,.012,PAL.yellow)}xa=null}}}/* 빗금: 줄마다 들어간 구간 한 장(전엔 0.3 m 조각마다 — 삼각형 아낌, 12/12) */
   for(let j=Math.max(0,cj(b_[1]));j<=Math.min(H-1,cj(b_[3]));j++)for(let i=Math.max(0,ci(b_[0]));i<=Math.min(W-1,ci(b_[2]));i++)if(pip(pg,cx(i),cz(j))){const k2=j*W+i;if(code[k2]!==C.BLK)code[k2]=C.BLK;blk[k2]=1}
   if(!OBJS['빗금섬'])mark('빗금섬',(b_[0]+b_[2])/2,.1,(b_[1]+b_[3])/2,0,1)}
  /* 이륜차 칸(팀장 12/12 — 팬룸 자리 깊이 5.0 m, 차 칸 안 됨): 칸 선 3변(앞 = 차로 쪽 열림) + 바닥 오토바이 그림(바퀴 2·몸통·핸들) + 뒤 거치대(아연 도금 관: 기둥·가로 봉·칸마다 앞바퀴 고리) */
  {const MO=P.moto||[];let rail=null;for(const pg of MO){const r=pg[0];const b_=bb([r]);let fr=-1,fx=0,fz=0;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;
     if(regAt(mx+nx*.4,mz+nz*.4)===0){fr=k;fx=nx;fz=nz;break}if(regAt(mx-nx*.4,mz-nz*.4)===0){fr=k;fx=-nx;fz=-nz;break}}
    if(fr<0)continue;paintPoly(pg,.008,fin(COL.stall,'바닥'));
    for(let k=0;k<r.length;k++){if(k===fr)continue;const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.08,.014,COL.line)}
    const cx_=(b_[0]+b_[2])/2,cz_=(b_[1]+b_[3])/2;const D=Math.abs(fx)>.5?b_[2]-b_[0]:b_[3]-b_[1];const ux=-fz,uz=fx;/* 옆 방향 */
    const ring=(x,z,R_,t)=>{for(let q=0;q<10;q++){const a0=q/10*Math.PI*2,a1=(q+1)/10*Math.PI*2;const p0=[x+Math.cos(a0)*R_,z+Math.sin(a0)*R_],p1=[x+Math.cos(a1)*R_,z+Math.sin(a1)*R_];const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);paintQ((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p1[0]-p0[0])/L,(p1[1]-p0[1])/L,L+.02,t,.0145,COL.line)}};
    /* 그림: 앞바퀴(차로 쪽)·뒷바퀴 지름 0.42, 몸통 0.62, 핸들 0.36 — 칸 가운데 1.2 m 길이 */
    ring(cx_+fx*.42,cz_+fz*.42,.21,.06);ring(cx_-fx*.42,cz_-fz*.42,.21,.06);paintQ(cx_,cz_,fx,fz,.62,.09,.0145,COL.line);paintQ(cx_-fx*.3,cz_-fz*.3,ux,uz,.36,.06,.0145,COL.line);paintQ(cx_+fx*.05,cz_+fz*.05,fx,fz,.3,.2,.0145,COL.line)/* 안장 — 앞바퀴·핸들 = 뒤 거치대 쪽(앞으로 넣어 거치대에 앞바퀴 걺) */;
    /* 거치대: 칸 뒤 끝에서 0.25 m 앞, 칸마다 앞바퀴 거는 고리(U자 관) */
    const bx_=cx_-fx*(D/2-.25),bz_=cz_-fz*(D/2-.25);const st=PAL.steel;
    for(const sd of [-.16,.16]){cylA(A.solid,[bx_+ux*sd,0,bz_+uz*sd],[bx_+ux*sd,.42,bz_+uz*sd],.022,6,st);cylA(A.solid,[bx_+ux*sd,.42,bz_+uz*sd],[bx_+ux*sd+fx*.32,.42,bz_+uz*sd+fz*.32],.022,6,st)}
    cylA(A.solid,[bx_-ux*.16+fx*.32,.42,bz_-uz*.16+fz*.32],[bx_+ux*.16+fx*.32,.42,bz_+uz*.16+fz*.32],.022,6,st);
    box(bx_-.2,bz_-.2,bx_+.2,bz_+.2,0,.012,st,{blk:false})/* 바닥 고정판 */;
    rail=rail||[];rail.push({fx,fz,ux,uz,b:[bx_,bz_]});
    mark('이륜차칸',cx_,.1,cz_,fx,fz)}
   if(rail){/* 거치대 고리끼리 잇는 바닥 가로 봉 — 같은 방향·같은 뒤 줄에서 바로 옆(1.6 m 안)끼리만 한 줄(빈 바닥 채운 이륜차 무리가 여럿이라 멀리 떨어진 무리끼리 길게 이어졌음, 팀장 12/12) */const G_={};for(const m of rail){const k=m.fx.toFixed(2)+','+m.fz.toFixed(2)+','+(m.b[0]*m.fx+m.b[1]*m.fz).toFixed(1);(G_[k]=G_[k]||[]).push(m)}for(const k in G_){const L=G_[k];const u=[L[0].ux,L[0].uz];L.sort((p,q)=>(p.b[0]*u[0]+p.b[1]*u[1])-(q.b[0]*u[0]+q.b[1]*u[1]));let s0=0;for(let i=1;i<=L.length;i++){if(i<L.length&&Math.hypot(L[i].b[0]-L[i-1].b[0],L[i].b[1]-L[i-1].b[1])<1.6)continue;if(i-s0>1){const p0=L[s0].b,p1=L[i-1].b;cylA(A.solid,[p0[0]-u[0]*.16,.06,p0[1]-u[1]*.16],[p1[0]+u[0]*.16,.06,p1[1]+u[1]*.16],.02,6,PAL.steel)}s0=i}}}}
  P.stalls.forEach((s,i)=>{const r=s.p[0];const vip=VIP.has(i);const fillC=s.t==='장애인'?COL.dis:vip?COL.vip:null;/* 전기차는 바닥 칠 없이 테두리만(아래) */paintPoly(s.p,.008,fin(fillC||COL.stall,'바닥'));
   // 앞(차로 쪽) 변 찾기 → 나머지 3변에 흰 선
   let fr=-1;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5||L>3.75)continue;/* 앞 = 짧은 변(칸 폭 ≤3.75 m — 블록 꽉 채움으로 장애인 칸 3.3~3.55, 12/12 — 장애인 3.3 포함)만 — 옆(긴 변)이 다른 차로에 닿아도 앞으로 안 봄(1안 램프 끝 칸) */const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;
    const o1=regAt(mx+nx*.4,mz+nz*.4),o2=regAt(mx-nx*.4,mz-nz*.4);if(o1===0||o2===0){fr=k;break}}
   for(let k=0;k<r.length;k++){if(k===fr)continue;const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.1,.014,vip?PAL.champ:COL.line)}
   if(s.t==='전기차'){const cc=bb([r]),ccx=(cc[0]+cc[2])/2,ccz=(cc[1]+cc[3])/2;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ix=ccx-mx,iz=ccz-mz,il=Math.hypot(ix,iz)||1;paintQ(mx+ix/il*.13,mz+iz/il*.13,(b[0]-a[0])/L,(b[1]-a[1])/L,L-.26,.08,.0145,COL.ev)}}/* 전기차 = 테두리 0.08 m만(기준서 2판 3-7) */
   const bx=bb([r]),w=bx[2]-bx[0],l=bx[3]-bx[1],c=[(bx[0]+bx[2])/2,(bx[1]+bx[3])/2],alongX=w>l;const depth=Math.max(w,l),wid=Math.min(w,l);
   // f = 칸 가운데 → 앞(차로) 쪽 단위 방향
   let f=alongX?[1,0]:[0,1];if(fr>=0){const a=r[fr],b=r[(fr+1)%r.length];const fm=[(a[0]+b[0])/2,(a[1]+b[1])/2];const dx=fm[0]-c[0],dz=fm[1]-c[1],dl=Math.hypot(dx,dz)||1;f=[dx/dl,dz/dl]}
   const back=[c[0]-f[0]*depth/2,c[1]-f[1]*depth/2],front=[c[0]+f[0]*depth/2,c[1]+f[1]*depth/2],sd=[-f[1],f[0]];
   const zn=zoneOf(c[0],c[1]);const num=zn[1]+'-'+String(STALLS.filter(q=>q.zone===zn[1]).length+1).padStart(2,'0');
   const tK=(s.t==='경차'&&wid>=2.5-1e-3&&depth>=5.0-1e-3)?'':s.t;/* 경차 글씨 = 경차만 들어가는 칸(일반형 2.5×5.0 보다 작고 경형 2.0×3.6 이상)에만 — 일반 크기 칸에 적힌 '경차'는 일반 칸으로(광수 12/13 11:07 '경차 크기가 아닌데 경차라고 적힌 게 있다') */
   STALLS.push({i,c,f,depth,wid,t:tK,t0:s.t,zone:zn[1],num,front});
   if(vip)LABELS.push({t:'VIP',x:c[0]-f[0]*.9,z:c[1]-f[1]*.9,y:.017,h:.5,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#C9B27E',g:1});/* VIP 칸 바닥 글자(샴페인) */
   // 칸 번호(앞쪽, 차로에서 읽힘) · 장애인/전기차 그림
   LABELS.push({t:num,x:front[0]-f[0]*.45,z:front[1]-f[1]*.45,y:.017,h:.36,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#F2F0EA',g:1,small:1});
   if(tK==='경차')LABELS.push({t:'경차',x:c[0]-f[0]*.6,z:c[1]-f[1]*.6,y:.017,h:.45,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#F2F0EA',g:1});/* 빈 바닥 경차 칸(회의 12/12 ②) 바닥 글씨 */
   if(s.t==='장애인')LABELS.push({t:'@wheel',x:c[0]-f[0]*.9,z:c[1]-f[1]*.9,y:.017,h:1.0,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#F2F0EA',g:1});
   if(s.t==='전기차')LABELS.push({t:'@ev',x:c[0]-f[0]*.6,z:c[1]-f[1]*.6,y:.017,h:1.0,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#F2F0EA',g:1});
   // 멈춤턱 2개(뒤쪽, 낮아서 차 밑으로 들어감 — 막힘 아님)
   if(!PKU){const p0=[back[0]+f[0]*.55,back[1]+f[1]*.55];obox(p0[0],p0[1],sd[0],sd[1],1.5,.16,.0,.11,'#4a4c4f',{blk:false,top:'#56585b'});for(const g of [-.45,.45]){const q=[p0[0]+sd[0]*g+f[0]*.081,p0[1]+sd[1]*g+f[1]*.081],t=[-f[1]*.11,f[0]*.11];face(A.solid,[[q[0]-t[0],.035,q[1]-t[1]],[q[0]+t[0],.035,q[1]+t[1]],[q[0]+t[0],.085,q[1]+t[1]],[q[0]-t[0],.085,q[1]-t[1]]],[f[0],0,f[1]],PAL.yellow)}/* 반사 띠 = 앞면 한 장(삼각형 아낌) */mark('멈춤턱',p0[0],.05,p0[1],f[0],f[1])}/* 멈춤턱 + 노란 반사 띠 2 */
   let gapR=.3;if(s.t==='전기차'){/* 충전기: 칸 뒤쪽 끝 가운데 — 차는 그만큼 앞으로 */const cp=[back[0]+f[0]*.2,back[1]+f[1]*.2];/* 완속 충전기(서 있는 형): 받침 · 흰 몸통 + 초록 옆 띠 · 화면(빛남) · 상태등 · 손잡이 거치대 + 충전 손잡이 · 감긴 선 · 보호 기둥 2(강철 + 반사 띠) */
    obox(cp[0],cp[1],sd[0],sd[1],.4,.28,0,.06,'#3a3c40');obox(cp[0],cp[1],sd[0],sd[1],.34,.22,.06,1.35,'#eef0ee',{top:'#dfe3e0',blk:false});for(const g of [-1,1])obox(cp[0]+sd[0]*.17*g,cp[1]+sd[1]*.17*g,sd[0],sd[1],.012,.225,.06,1.35,PAL.green,{blk:false});
    const fc=[cp[0]+f[0]*.115,cp[1]+f[1]*.115];plate(A.glow,fc[0],1.15,fc[1],f[0],f[1],.2,.13,.01,PAL.lamp);plate(A.glow,fc[0],1.32,fc[1],f[0],f[1],.14,.025,.01,'#7FC79A');LABELS.push({t:'EV',x:fc[0]+f[0]*.008,z:fc[1]+f[1]*.008,y:1.17,h:.06,kind:'wall',nx:f[0],nz:f[1],fg:'#1d3a5a',g:1,small:1});
    const hp=[fc[0]+sd[0]*.08,fc[1]+sd[1]*.08];obox(hp[0]+f[0]*.03,hp[1]+f[1]*.03,sd[0],sd[1],.08,.06,.78,.14,'#2a2d31',{blk:false});obox(hp[0]+f[0]*.06,hp[1]+f[1]*.06,sd[0],sd[1],.05,.06,.82,.18,'#1d1f22',{blk:false});/* 거치대·손잡이 */
    {const c0=[fc[0]-sd[0]*.1,fc[1]-sd[1]*.1];let pr=[c0[0],.72,c0[1]];for(let k=1;k<=8;k++){const a=k/8*Math.PI*2,q=[c0[0]+f[0]*(.06+.05*Math.sin(a))-sd[0]*.05*Math.cos(a),.45+.25*Math.cos(a*.5),c0[1]+f[1]*(.06+.05*Math.sin(a))-sd[1]*.05*Math.cos(a)];cylA(A.solid,pr,q,.018,5,'#1d1f22');pr=q}}/* 감긴 선 */
    for(const g of [-1,1]){const bp=[back[0]+f[0]*.42+sd[0]*.5*g,back[1]+f[1]*.42+sd[1]*.5*g];cylA(A.solid,[bp[0],0,bp[1]],[bp[0],.9,bp[1]],.055,10,'#a9adb0',true);cylA(A.solid,[bp[0],.72,bp[1]],[bp[0],.8,bp[1]],.058,10,PAL.yellow);stamp(bp[0],bp[1],1,0,.06,.06)}/* 보호 기둥 */
    mark('전기차충전기',cp[0],.8,cp[1],f[0],f[1]);gapR=.55}
   // 세운 차는 지금 안 넣음(광수 2026-12-11: 차도 사람처럼 맵 끝에서 들어와 주차 — 나중에). 차 모양은 car_models.js(CARMODELS). 만차등은 지금 전부 빈칸(초록)
   STALLS[STALLS.length-1].free=depth-(s.t==='전기차'?.47:0);/* 차가 쓸 수 있는 깊이(충전기 빼고) */
   // 서는 곳: 칸 가운데(차 옆)
   SPOTS.push({n:'주차 '+(i+1),p:c,stall:i+1})});
  if(PKU)PK.stalls(HX({STALLS}));
MK('주차칸');
  // 기둥이 칸 뒤 모서리에 0.3 m 들어감(9차: 3칸마다 칸 선 뒤 끝) → 차가 쓸 깊이에서 그만큼 뺌(쓸 깊이 4.7 m 이상은 그대로 검사)
  for(const r of (P.cols||[])){const b=bb([r]);for(const q of STALLS){const h=[q.c[0]-Math.abs(q.f[0])*q.depth/2-Math.abs(q.f[1])*q.wid/2,q.c[1]-Math.abs(q.f[1])*q.depth/2-Math.abs(q.f[0])*q.wid/2,q.c[0]+Math.abs(q.f[0])*q.depth/2+Math.abs(q.f[1])*q.wid/2,q.c[1]+Math.abs(q.f[1])*q.depth/2+Math.abs(q.f[0])*q.wid/2];
    if(b[0]>=h[2]-1e-3||b[2]<=h[0]+1e-3||b[1]>=h[3]-1e-3||b[3]<=h[1]+1e-3)continue;const bk=[q.c[0]-q.f[0]*q.depth/2,q.c[1]-q.f[1]*q.depth/2];const far=Math.max(...[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].map(p=>(p[0]-bk[0])*q.f[0]+(p[1]-bk[1])*q.f[1]));q.free=Math.min(q.free,q.depth-Math.max(0,far)-.05)}}
  for(const q of STALLS)q.free=Math.min(q.free,q.depth-.2);/* 칸 뒤가 벽에 붙으면 벽 두께 절반(0.15)이 칸 선 안으로 들어옴 — 쓸 깊이에서 뺌(4.7 m 이상 검사는 그대로) */
  STALLS_OUT=STALLS.map(q=>({i:q.i+1,c:q.c,f:q.f,depth:q.depth,wid:q.wid,t:q.t||'',t0:q.t0||'',num:q.num,free:q.free}));
  // 기둥(0.7) — 3칸마다. 천장까지(1.2 m 위는 반투명), 구역 색 띠·모서리 고무·번호판(4면, A-3)
  {const cols=P.cols.map(r=>{const b=bb([r]);return{b,c:[(b[0]+b[2])/2,(b[1]+b[3])/2]}});cols.sort((p,q)=>p.c[1]-q.c[1]||p.c[0]-q.c[0]);const cnt={};
   for(const o of cols){const b=o.b,zn=zoneOf(o.c[0],o.c[1]);cnt[zn[1]]=(cnt[zn[1]]||0)+1;o.num=zn[1]+'-'+String(cnt[zn[1]]).padStart(2,'0');
    // 기둥(기준서 3-4·S7): 아이보리, 천장 높이에서 자름(윗면 단면 색), 아래 0.15 m 차콜 걸레받이, 1.6~2.1 m 층 색 띠 4면 + 번호 "W 12"(아이보리 글자). 노랑·검정 띠 없음
    box(b[0],b[1],b[2],b[3],0,F.h-.05,fin(COL.col,'기둥'),{top:COL.wallTop,tid:1});shQ([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],2.6,.28,1);{const w_=b[2]-b[0],h_=b[3]-b[1];aoQ(o.c[0],b[1],-1,0,w_,.4,.26);aoQ(o.c[0],b[3],1,0,w_,.4,.26);aoQ(b[0],o.c[1],0,1,h_,.4,.26);aoQ(b[2],o.c[1],0,-1,h_,.4,.26)}
    box(b[0]-.01,b[1]-.01,b[2]+.01,b[3]+.01,0,.15,PAL.charcoal,{blk:false,noTop:1});const nearRamp=Object.values(P.ramps).some(rp=>{const q=bb(rp);return o.c[0]>q[0]-9&&o.c[0]<q[2]+9&&o.c[1]>q[1]-4&&o.c[1]<q[3]+6});if(nearRamp)for(const [x,z,sx,sz] of [[b[0],b[1],-1,-1],[b[2],b[1],1,-1],[b[2],b[3],1,1],[b[0],b[3],-1,1]]){box(Math.min(x,x+sx*.035),Math.min(z,z+sz*.1),Math.max(x,x+sx*.035),Math.max(z,z+sz*.1)-(sz>0?0:0),.15,.9,PAL.guard,{blk:false});box(Math.min(x,x+sx*.1),Math.min(z,z+sz*.035),Math.max(x,x+sx*.1),Math.max(z,z+sz*.035),.15,.9,PAL.guard,{blk:false})}/* 램프·회전 구간 기둥만(기준서 2판 3-4) */if(!OBJS['기둥'])mark('기둥',o.c[0],1.5,o.c[1],1,0);/* 모서리 보호대(고무 ㄱ자, 바깥으로 0.035) */box(b[0]-.012,b[1]-.012,b[2]+.012,b[3]+.012,2.0,1.0,fin(zn[2],'기둥'),{blk:false,noTop:1});
    for(const [nx,nz,px,pz] of [[1,0,b[2],o.c[1]],[-1,0,b[0],o.c[1]],[0,1,o.c[0],b[3]],[0,-1,o.c[0],b[1]]]){LABELS.push({t:o.num,x:px+nx*.02,z:pz+nz*.02,y:2.4,h:.22,kind:'wall',nx,nz,fg:PAL.ivory,g:1});LABELS.push({t:F.n,x:px+nx*.02,z:pz+nz*.02,y:2.76,h:.12,kind:'wall',nx,nz,fg:PAL.ivory,g:1,small:1})/* 한 면 폭(0.7 m) 안에 들어가게 */}}}/* 위쪽 색 띠에 큰 구역 번호 + 작은 층 */
MK('기둥');
  // 램프(4차 회의 1안, 광수 "1안 고고" 2026-12-11): 층마다 자리가 바뀌는 곧은 램프. 자료 P.rampList(시뮬 좌표, start→end = 차가 가는 쪽).
  // 판 높이 = 출발점에서 간 거리 s의 함수(양 끝 완화 E m는 경사 절반). 이 층 바닥 기준으로 구덩이(−, 들어가는 쪽) 또는 떠 있음(+, 위층으로 이어져 '열린 끝').
  // 차가 쓰는 칸(P.ramps) = 이 층 바닥 끝 ~ 판 밑 2.3 m까지 — 그보다 높이 뜬 램프 밑은 그 층 바닥(차로·칸)으로 씀.
  // 램프 받침기둥 공통 틀(12/12 공용 물건 직원 B — 눈검사 74~78 '흰 막대·떠 보임' → 실물: 철근콘크리트 기둥, 곧은·나선 램프 모두 이 함수 하나):
  //  콘크리트 받침(밑판 0.75, 위 모서리 깎음) · 8각(모서리 5 cm 깎은 네모 0.45) 아이보리 몸통 · 위 머리(판 밑으로 넓어짐 — 판을 받치는 게 보임)
  //  · 아래 1 m 모서리 고무 보호대 4(ㄱ자 + 노랑 반사 띠) · 층 색 띠 + 번호(주차 기둥과 같은 'W-101' + 층 글자, 높이 2.3 m 넘는 기둥만) · 그늘
  let PIERN=0,PIERN_BEST=-1e9;
  const pierDraw=(qx,qz,ux,uz,b0,top,FCr)=>{const h=top-b0;if(h<.4)return;const W3=(a,b,y)=>V3(qx+ux*a-uz*b,y,qz+uz*a+ux*b),N3=(a,b,y)=>{const l=Math.hypot(a,b,y)||1;return[(ux*a-uz*b)/l,y/l,(uz*a+ux*b)/l]};
   const oct=(hw,c)=>[[hw,-hw+c],[hw,hw-c],[hw-c,hw],[-hw+c,hw],[-hw,hw-c],[-hw,-hw+c],[-hw+c,-hw],[hw-c,-hw]];
   const ring=(r0,r1,y0,y1,col,ny,acc,only,tid_)=>{for(let i=0;i<8;i++){if(only&&!only(i))continue;const p=r0[i],q=r0[(i+1)%8],p1=r1[i],q1=r1[(i+1)%8];const mx=(p[0]+q[0])/2,mb=(p[1]+q[1])/2;face(acc||A.solid,[W3(p[0],p[1],y0),W3(q[0],q[1],y0),W3(q1[0],q1[1],y1),W3(p1[0],p1[1],y1)],N3(mx,mb,ny||0),col,tid_)}};
   const CC=fin(COL.col,'기둥'),HW=.225,CH=.05,R0=oct(HW,CH);
   obox(qx,qz,ux,uz,.75,.75,b0,.16,'#B8B3A9',{blk:false,top:'#C4BFB5',tid:1});/* 받침 밑판(밝은 콘크리트 — 어두운 램프 밑에서도 바닥에 선 게 보임) */
   const yb=b0+.16,yc=Math.max(yb+.2,top-.26);ring(R0,R0,yb,yc,CC,0,null,null,1);ring(R0,oct(.3,.06),yc,top,fin(COL.col,'기둥'),-.12,null,null,1);/* 몸통 + 위 머리(판 밑 0.26 m에서 0.6 m로 넓어짐) */
   const gT=Math.min(yb+.95,yc-.05);if(gT>yb+.3){for(let k=0;k<4;k++){const i=2*k+1;/* 깎은 면(1·3·5·7) 둘레 ㄱ자 고무: 깎은 면 + 양옆 0.07 m */const e=.012;
     const seg=(y0,y1,c,o)=>{const R2=oct(HW+e+o,CH),Q2=oct(HW+e+o,CH+.07);const p=R2[i],q=R2[(i+1)%8],pa=Q2[i],qb=Q2[(i+1)%8];const mx=(p[0]+q[0])/2,mb=(p[1]+q[1])/2;face(A.solid,[W3(p[0],p[1],y0),W3(q[0],q[1],y0),W3(q[0],q[1],y1),W3(p[0],p[1],y1)],N3(mx,mb,0),c);
      const n1=N3(...(Math.abs(p[0])>Math.abs(p[1])?[Math.sign(p[0]),0]:[0,Math.sign(p[1])]),0),n2=N3(...(Math.abs(q[0])>Math.abs(q[1])?[Math.sign(q[0]),0]:[0,Math.sign(q[1])]),0);face(A.solid,[W3(pa[0],pa[1],y0),W3(p[0],p[1],y0),W3(p[0],p[1],y1),W3(pa[0],pa[1],y1)],n1,c);face(A.solid,[W3(q[0],q[1],y0),W3(qb[0],qb[1],y0),W3(qb[0],qb[1],y1),W3(q[0],q[1],y1)],n2,c)};
     seg(yb,gT,PAL.guard,0);for(const f of [.3,.62]){const y0=yb+(gT-yb)*f,R2=oct(HW+e+.004,CH),p=R2[i],q=R2[(i+1)%8];face(A.solid,[W3(p[0],p[1],y0),W3(q[0],q[1],y0),W3(q[0],q[1],y0+.07),W3(p[0],p[1],y0+.07)],N3((p[0]+q[0])/2,(p[1]+q[1])/2,0),PAL.yellow)}}}/* 고무(주차 기둥 보호대와 같은 색, ㄱ자 3면) + 노랑 반사 띠 2(모서리 면) */
   if(yc-yb>2.1){const y0=Math.min(b0+1.5,yc-.55),y1=y0+.4,e=.01;ring(oct(HW+e,CH),oct(HW+e,CH),y0,y1,fin(FCr,'기둥'));/* 층 색 띠 */
    const [, zn]=zoneOf(qx,qz);const num=zn+'-'+(101+PIERN++);for(const sg of [-1,1]){const nx=-uz*sg,nz=ux*sg,px=qx+nx*(HW+e+.012),pz=qz+nz*(HW+e+.012);LABELS.push({t:num,x:px,z:pz,y:y0+.25,h:.13,kind:'wall',nx,nz,fg:PAL.ivory,g:1});LABELS.push({t:F.n,x:px,z:pz,y:y0+.09,h:.08,kind:'wall',nx,nz,fg:PAL.ivory,g:1,small:1})}}/* 번호 = 띠 안쪽·바깥쪽 두 면 */
   if(Math.abs(b0)<.05){shQ([[qx-.38,qz-.38],[qx+.38,qz-.38],[qx+.38,qz+.38],[qx-.38,qz+.38]],Math.min(h,2.6),.28,1);aoQ(qx,qz-.38,-1,0,.76,.36,.24);aoQ(qx,qz+.38,1,0,.76,.36,.24);aoQ(qx-.38,qz,0,1,.76,.36,.24);aoQ(qx+.38,qz,0,-1,.76,.36,.24)}/* 그늘·접지 AO는 이 층 바닥에 선 기둥만 */
   {/* 사진 자리(물건 사진 tools/dept_photos.py는 바깥에서 낮게 봄): 이 층 바닥에 선 기둥 중 가장 높고 바깥 줄(흙벽 쪽)인 것 — 보는 쪽 = 층 안쪽. 낮은 기둥·아래 판 위 기둥은 띠 벽에 가려 안 찍혔음 */
    let d=[-uz,ux];if(regAt(qx+d[0]*2,qz+d[1]*2)===-2)d=[uz,-ux];const outer=regAt(qx-d[0]*1.5,qz-d[1]*1.5)===-2||regAt(qx-d[0]*3,qz-d[1]*3)===-2;const sc=(Math.abs(b0)<.05?h:h-20)+(outer?5:0);
    if(!(PIERN_BEST>=sc)){PIERN_BEST=sc;OBJS['램프받침기둥']=[+qx.toFixed(2),+(b0+1.6).toFixed(2),+qz.toFixed(2),d[0],d[1]]}}};
  const RL=(P.rampList||[]).filter(r=>r.kind==='straight');
  for(const r of RL){const sx=r.start[0],sz=r.start[1],ex=r.end[0],ez=r.end[1];const Lr=Math.hypot(ex-sx,ez-sz),ux=(ex-sx)/Lr,uz=(ez-sz)/Lr,nx=-uz,nz=ux;const E=r.ease||5,g=r.g,H=r.rise,L=r.L;
   const hS=s=>{s=Math.max(0,Math.min(L,s));return s<E?g/2*s:(s>L-E?H-g/2*(L-s):g/2*E+g*(s-E))};
   const down=r.way==='down',startF=down?r.hi:r.lo,here=F.n===startF,sg=down?-1:1;
   const yr=s=>here?sg*hS(s):sg*(hS(s)-H);
   const pit=(down&&here)||(!down&&!here);
   const HW=(r.w||5.2)/2,WT=.2,CB=.3,CH=.14,PH=1.1,LW=HW-WT;const RWC='#D9D1C3',FCr=FLOORC[F.n]||PAL.greige;/* 램프 벽 = 주차 벽보다 한 단계 진한 돌(기준.json 주차 벽 '세면대 뒤 돌'), 위 끝 층 색 띠 — 눈검사 10차 */   // 반폭(벽 바깥), 벽, 연석 폭·높이(10~15 cm 미만), 난간벽 높이, 벽 안면
   const Pp=(s,v,y)=>V3(sx+ux*s+nx*v,y,sz+uz*s+nz*v);const XZ=(s,v)=>[sx+ux*s+nx*v,sz+uz*s+nz*v];
   const SS=[0,E,L-E,L];const nrm=(s0,s1)=>{const d=(yr(s1)-yr(s0))/(s1-s0),l=Math.hypot(d,1);return[-d*ux/l,1/l,-d*uz/l]};
   const sFloor=here?0:L,sFar=here?L:0;                 // 이 층 바닥 높이인 끝 / 반대 끝
   let sA=0,sB=L;if(!pit){/* 떠 있는 층: 차가 쓰는 곳 = 판 높이 2.6 m(판 밑 2.3) 이하 */const ok=[];for(let i=0;i<=200;i++){const s=i*L/200;if(yr(s)<=2.6)ok.push(s)}sA=Math.min(...ok);sB=Math.max(...ok)}
   // 바닥판(차로+연석 자리) · 연석 · 난간벽(판 따라) — 면 4개(완화 꺾임마다)
   for(let i=0;i<3;i++){const s0=SS[i],s1=SS[i+1];if(s1-s0<.01)continue;const n_=nrm(s0,s1),y0=yr(s0),y1=yr(s1);
    face(A.solid,[Pp(s0,-LW,y0),Pp(s1,-LW,y1),Pp(s1,LW,y1),Pp(s0,LW,y0)],n_,fin(COL.ramp,'바닥'),5,[[-LW/2.4,s0/2.4],[-LW/2.4,s1/2.4],[LW/2.4,s1/2.4],[LW/2.4,s0/2.4]]);
    for(const sd of [-1,1]){const vi=sd*(LW-CB),vo=sd*LW,vw=sd*HW;
     face(A.solid,[Pp(s0,vi,y0+CH),Pp(s1,vi,y1+CH),Pp(s1,vo,y1+CH),Pp(s0,vo,y0+CH)],n_,COL.curb);face(A.solid,[Pp(s0,vi,y0),Pp(s1,vi,y1),Pp(s1,vi,y1+CH),Pp(s0,vi,y0+CH)],[-sd*nx,0,-sd*nz],COL.curb);/* 연석 윗면·안면 */
     if(!pit){face(A.solid,[Pp(s0,vo,y0+PH),Pp(s1,vo,y1+PH),Pp(s1,vo,y1+CH),Pp(s0,vo,y0+CH)],[-sd*nx,0,-sd*nz],fin(RWC,'벽'),2);{const cuts=[s0,...[sA,sB].filter(q=>q>s0+.01&&q<s1-.01),s1];for(let ci_=0;ci_<cuts.length-1;ci_++){const t0=cuts[ci_],t1=cuts[ci_+1],low=(t0+t1)/2>=sA-.01&&(t0+t1)/2<=sB+.01;const q0=yr(t0),q1=yr(t1);
        face(A.solid,[Pp(t0,vw,low?0:q0-.6),Pp(t1,vw,low?0:q1-.6),Pp(t1,vw,q1+PH),Pp(t0,vw,q0+PH)],[sd*nx,0,sd*nz],RWC,2);face(A.paint,[Pp(t0,vw+sd*.004,q0+PH-.18),Pp(t1,vw+sd*.004,q1+PH-.18),Pp(t1,vw+sd*.004,q1+PH-.03),Pp(t0,vw+sd*.004,q0+PH-.03)],[sd*nx,0,sd*nz],FCr);
        if(low)aoQ(...XZ((t0+t1)/2,vw+sd*.01),sd*nx,sd*nz,t1-t0,.35)}}/* 바깥면(낮은 곳 삼각 옆면 바닥까지 · 높은 곳 판 밑 0.6 m 띠) + 위 끝 층 색 띠 0.15 m + 바닥 그늘 */
      face(A.solid,[Pp(s0,vo,y0+PH),Pp(s1,vo,y1+PH),Pp(s1,vw,y1+PH),Pp(s0,vw,y0+PH)],[0,1,0],COL.wallTop)}/* 떠 있는 판: 양옆 난간벽(바깥면은 판 밑까지) */
     else{face(A.solid,[Pp(s0,vo,0),Pp(s1,vo,0),Pp(s1,vo,y1+CH),Pp(s0,vo,y0+CH)],[-sd*nx,0,-sd*nz],fin(RWC,'벽'),2)}}/* 구덩이: 옆 흙막이벽(바닥 0 → 판) */
    if(!pit){face(A.solid,[Pp(s0,-HW,y0-.6),Pp(s0,HW,y0-.6),Pp(s1,HW,y1-.6),Pp(s1,-HW,y1-.6)],[-n_[0],-n_[1],-n_[2]],COL.slabSide,7);/* 판 밑면(보 0.6 m · t14 주차천장) */
     const hm=(y0+y1)/2;if(hm>.4){const [ax_,az_]=XZ(s0,-HW),[bx_,bz_]=XZ(s1,-HW),[cx_,cz_]=XZ(s1,HW),[dx_,dz_]=XZ(s0,HW);shQ([[ax_,az_],[bx_,bz_],[cx_,cz_],[dx_,dz_]],Math.min(hm,3),.32)}}}/* 판 밑면 · 램프 아래 가짜 그림자 */
   if(!pit){const sb=sFloor===0?sB:sA,yb=yr(sb);if(yb>.35)face(A.solid,[Pp(sb,-HW,0),Pp(sb,HW,0),Pp(sb,HW,yb-.3),Pp(sb,-HW,yb-.3)],[sFloor===0?ux:-ux,0,sFloor===0?uz:-uz],RWC)}/* 낮은 부분 끝 막는 면(그 밑은 차 못 지남) */
   if(!pit){/* 열린 끝(위층으로 이어짐): 판·난간 끝 단면만 — 벽처럼 막힌 면 없음 */const yh=yr(sFar),ds=sFar===0?-1:1;face(A.solid,[Pp(sFar,-HW,yh-.3),Pp(sFar,HW,yh-.3),Pp(sFar,HW,yh+CH),Pp(sFar,-HW,yh+CH)],[ux*ds,0,uz*ds],COL.wallTop);
    for(const sd of [-1,1])face(A.solid,[Pp(sFar,sd*LW,yh+CH),Pp(sFar,sd*HW,yh+CH),Pp(sFar,sd*HW,yh+PH),Pp(sFar,sd*LW,yh+PH)],[ux*ds,0,uz*ds],COL.wallTop);
    {const sp=sFar-ds*.3;for(const sd of [-1,1]){const [qx,qz]=XZ(sp,sd*(HW-.1));obox(qx,qz,ux,uz,.2,.2,yh+PH,1.2,PAL.charcoal,{blk:false})}const [mx_,mz_]=XZ(sp,0);obox(mx_,mz_,nx,nz,2*HW,.2,yh+PH+1.1,.25,PAL.charcoal,{blk:false,top:COL.wallTop})}/* 위층으로 가는 어두운 입구 틀(차콜 기둥 2 + 위 보) */
    // 받침 기둥(0.45 m, 기둥 색): 떠 있는 곳 8.5 m마다 양옆 — 주차 칸·차로 위면 뺌
    for(let s=sFloor===0?6:L-6;sFloor===0?s<L-.5:s>.5;s+=sFloor===0?8.5:-8.5){const y=yr(s);if(y<1.2)continue;for(const sd of [-1,1]){const [qx,qz]=XZ(s,sd*(HW-.25));if(regAt(qx,qz)===0&&!ramp[at(qx,qz)])continue;const k=at(qx,qz);if(k>=0&&sid[k])continue;
     pierDraw(qx,qz,ux,uz,0,y-.6,FCr)}}}/* 받침 기둥 = 공통 틀 pierDraw */
   else{/* 구덩이: 바닥 위 난간벽(양옆 + 깊은 끝), 깊은 끝 흙막이벽 */const yd=yr(sFar),ds=sFar===0?-1:1;face(A.solid,[Pp(sFar,-LW,0),Pp(sFar,LW,0),Pp(sFar,LW,yd),Pp(sFar,-LW,yd)],[-ux*ds,0,-uz*ds],fin(RWC,'벽'));
    for(const sd of [-1,1]){const [qx,qz]=XZ(L/2,sd*(HW-WT/2));obox(qx,qz,ux,uz,L,WT,0,PH,RWC,{top:COL.wallTop,blk:false})}
    {const [qx,qz]=XZ(sFar+ds*-WT/2,0);obox(qx,qz,nx,nz,2*HW,WT,0,PH,RWC,{top:COL.wallTop,blk:false})}}
   // 미끄럼 방지 홈: 주차층은 t09_램프바닥 실사진(홈=오르내림 직각)을 쓰므로 옛 줄무늬 생략 · 화살표(도형, 판 위)
   if(!park)for(let s=E+.2;s<L-E-.1;s+=1.5){const y=yr(s)+.012;face(A.paint,[Pp(s-.04,-LW+CB+.05,y),Pp(s+.04,-LW+CB+.05,y+(yr(s+.04)-yr(s-.04))),Pp(s+.04,LW-CB-.05,y+(yr(s+.04)-yr(s-.04))),Pp(s-.04,LW-CB-.05,y)],[0,1,0],'#8f8c85')}
   for(const f_ of [.2,.5,.8]){const s=L*f_,k=1.0;const AP=(a,b)=>Pp(s+a*k,b*k,yr(s+a*k)+.04);face(A.paint,[AP(-1.2,-.25),AP(.3,-.25),AP(.3,.25),AP(-1.2,.25)],[0,1,0],COL.arrow);face(A.paint,[AP(1.0,0),AP(.25,.7),AP(.25,-.7)],[0,1,0],COL.arrow)}/* 층 안 화살표와 같은 초록 모양 */
   {const oth_=sFar===L?(here?(down?r.lo:r.hi):startF):(here?(down?r.lo:r.hi):startF);const sl=sFar-(sFar===0?-1:1)*3.2,yl=yr(sl);const ds2=sFar===0?-1:1;LABELS.push({t:oth_==='G'?'1F':oth_,x:XZ(sl,0)[0],z:XZ(sl,0)[1],y:yl+.03,h:1.2,kind:'paint',rot:Math.atan2(ux*ds2,uz*ds2),fg:'#F2F0EA',g:1})}/* 램프 먼 끝(위·아래층 가는 쪽)에 그 층 이름 칠 — 떠 있는 이름표 아님 */
   {const mk=down?'램프_내려감':'램프_올라감';if(!OBJS[mk]){const [qx,qz]=XZ(L/2,0);mark(mk,qx,yr(L/2)+.8,qz,nx,nz)}}/* 램프도 물건 — 모든 층 눈검사·사진에 들어감 */
   // 막힘(길 격자): 양옆 벽 = 차가 쓰는 구간, 구덩이 깊은 끝 벽, 떠 있는 층은 판 밑 2.6 m 선(그 너머는 밑으로 지나다님)
   {const a0=pit?0:sA,a1=pit?L:sB;for(const sd of [-1,1]){const [qx,qz]=XZ((a0+a1)/2,sd*(HW-WT/2));stamp(qx,qz,ux,uz,(a1-a0)/2,WT/2,0)}
    if(pit){const [qx,qz]=XZ(sFar,0);/* 깊은 끝 벽: 그 자리에 다른 램프가 이 층 바닥으로 닿으면(9차 한 띠 위아래 겹침) 그 위로 차가 지나감 → 막지 않음 */const [tx,tz]=XZ(sFar+(sFar===0?.5:-.5),0);if(!Object.keys(P.ramps).some(id=>id!==r.id&&pip(P.ramps[id],tx,tz)))stamp(qx,qz,nx,nz,HW,.12,0)}else{const sb=sFloor===0?sB:sA;const [qx,qz]=XZ(sb,0);stamp(qx,qz,nx,nz,HW,.12,0)}}
   // 입구 표시(출발 층): 높이 제한 봉 2.3 m(노랑·검정, 천장에 매닮) · 올라감 = 신호등 · 내려감 = 진입 표지 / 도착 층: 경광등(차 나옴 경고)
   const HC_=F.h-.05;if(here){const [bx,bz]=XZ(-.4,0);const fx=-ux,fz=-uz;for(const sd of [-1,1]){const [qx,qz]=XZ(-.4,sd*(HW-.3));cylA(A.solid,[qx,2.4,qz],[qx,HC_,qz],.015,4,'#9aa0a6')}
     const nb=8;for(let q=0;q<nb;q++){const v0=-HW+.2+q*(2*HW-.4)/nb,v1=v0+(2*HW-.4)/nb;const [qx,qz]=XZ(-.4,(v0+v1)/2);obox(qx,qz,nx,nz,(v1-v0),.14,2.3,.14,q%2?'#1d1d1d':'#f2c21a',{blk:false})}mark('높이제한봉',bx,2.37,bz,fx,fz);
     if(!down){/* 신호등: 입구 옆 바닥 기둥(올라가는 차 — 위층 합류 신호) */const [px,pz]=XZ(-1.2,HW+.45);cylA(A.solid,[px,0,pz],[px,2.05,pz],.05,8,'#4a4e53');box(px-.12,pz-.12,px+.12,pz+.12,0,.06,'#4a4e53');obox(px,pz,nx,nz,.38,.2,2.02,.82,'#1d1f22',{blk:false});plate(A.solid,px-fx*.11,2.42,pz-fz*.11,fx,fz,.42,.85,.02,'#2a2c2f');
      for(const [y,cc] of [[2.64,'#ff5a48'],[2.26,'#5dff88']]){const on=cc==='#ff5a48';/* 한 번에 하나만 켬(눈검사 B2) */cylA(on?A.glow:A.solid,[px+fx*.1,y,pz+fz*.1],[px+fx*.13,y,pz+fz*.13],.135,14,on?cc:'#1F3326',true);if(on)cylA(A.glow,[px+fx*.13,y,pz+fz*.13],[px+fx*.135,y,pz+fz*.135],.07,10,'#ffffff',true);plate(A.glow,px+fx*.095,y,pz+fz*.095,fx,fz,.32,.32,.005,cc==='#ff5a48'?'#6a1a14':'#14501f');obox(px+fx*.17,pz+fz*.17,nx,nz,.24,.12,y+.08,.025,'#1d1f22',{blk:false})}stamp(px,pz,1,0,.12,.12);mark('신호등',px,2.4,pz,fx,fz)}
     else{const [qx,qz]=XZ(-.5,0);LABELS.push({t:'@noentry',x:qx+ux*.6,z:qz+uz*.6,y:2.9,h:.42,kind:'wall',nx:ux,nz:uz,g:1,fg:'#d32f2f'});plate(A.solid,qx,2.9,qz,fx,fz,2.2,.53,.05,PAL.charcoal);LABELS.push({t:r.lo+' 주차장 · 높이 2.3 m',x:qx+fx*.04,z:qz+fz*.04,y:2.9,w:2.0,kind:'wall',nx:fx,nz:fz,fg:PAL.ivory,bg:PAL.charcoal})}}
   else{/* 도착 층: 경광등(내려오는·올라오는 차가 층으로 나옴) — 끝 가까이 난간벽 위에 세운 받침 기둥 */const fx=nx,fz=nz;const [sx2,sz2]=XZ(L-1.6,HW-WT/2);const yw=Math.max(0,yr(L-1.6))+PH;
     obox(sx2,sz2,ux,uz,.3,.3,yw,.05,'#4a4e53',{blk:false});cylA(A.solid,[sx2,yw,sz2],[sx2,2.3,sz2],.045,8,'#4a4e53');cylA(A.solid,[sx2,yw+.25,sz2],[sx2,yw+.33,sz2],.05,8,PAL.yellow);/* 경광등 받침: 난간벽 위 받침판 + 세운 기둥(회색) + 노란 반사 띠 — 붙는 자리가 보이게 */cylA(A.solid,[sx2,2.3,sz2],[sx2,2.38,sz2],.17,10,'#3a3d42',true);cylA(A.solid,[sx2,2.38,sz2],[sx2,2.48,sz2],.13,10,'#2a2d31');
     cone(A.glassA,[sx2,2.48,sz2],[sx2,2.82,sz2],.13,.11,12,'#F2B25A',true);cylA(A.glow,[sx2,2.52,sz2],[sx2,2.7,sz2],.05,10,'#fff2a8',true);cone(A.glow,[sx2,2.7,sz2],[sx2,2.74,sz2],.05,.02,10,'#fff2a8',true);
     for(const a of [0,Math.PI/2])obox(sx2,sz2,Math.cos(a),Math.sin(a),.34,.005,2.5,.3,'#6a4a1c',{acc:A.glow,blk:false});obox(sx2,sz2,ux,uz,.2,.025,2.52,.24,'#c9cdd1',{acc:A.solid,blk:false});cylA(A.solid,[sx2,2.82,sz2],[sx2,2.86,sz2],.1,14,'#2a2d31',true);mark('경광등',sx2,2.6,sz2,fx,fz)}
   const fl=here?[sx,sz]:[ex,ez],oth=here?(down?r.lo:r.hi):startF;
   LINKS.push({k:'ramp',id:r.id,dir:down?'in':'out',way:r.way,at:fl,other:oth,otherAt:here?[ex,ez]:[sx,sz],path:[r.start,r.end],rise:H,L,g});SPOTS.push({n:'램프 '+r.id+(here?' 입구':' 도착'),p:XZ(here?-2:L+2,0),car:1})}
  // 둘레 나선 램프(광수 2026-12-11 17:42 "오케이 고.", RULES.md 4장): 자료 r.pts = [[X,Z,높이(절대)],..] 차 가는 쪽. 곧은 면 + 둥근 모서리(가운데 반지름 12 m).
  // 이 층 바닥 기준 높이 y = 높이 − F.y. 층 높이 안(−6.2 ~ 천장 −0.35)만 그림. 판 + 연석 + 양옆 난간벽(판 위 1.1 m, 판 밑 0.6 m 보) + 떠 있는 곳 받침 기둥(밑에 다른 램프 판이 있으면 그 위에서).
  // 차가 쓰는 칸(P.ramps) = 이 층 끝에서 판 높이 ±1.5 m(자료) — 그 구간 양옆 벽·끝 막힘을 길 격자에 찍음.
  {const SR=(P.rampList||[]).filter(r=>r.kind==='spiral');
   const deckAt=(x,z,excl)=>{let best=null;for(const q of SR){if(q===excl)continue;const hw=(q.w||10.9)/2;for(let i=0;i<q.pts.length-1;i++){const a=q.pts[i],b=q.pts[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(l2<1e-9)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));const px=a[0]+dx*t,pz=a[1]+dz*t;if(Math.hypot(px-x,pz-z)<=hw){const y=a[2]+(b[2]-a[2])*t-F.y;if(best==null||y>best)best=y}}}return best};
   const decksAt=(x,z)=>{const out=[];for(const q of SR){const hw=(q.w||10.9)/2+.35;for(let i=0;i<q.pts.length-1;i++){const a=q.pts[i],b=q.pts[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(l2<1e-9)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));if(Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<=hw)out.push(a[2]+(b[2]-a[2])*t-F.y)}}return out};/* 이 자리 위·아래 모든 램프 판 높이(자기 램프 포함, 판 + 기둥 머리 폭) */
   for(const r of SR){
    // 점 줄이기: 꺾임 6° 또는 경사 바뀜 0.3%마다(곧은 곳은 긴 판 하나)
    const R0=r.pts;const Q=[R0[0]];for(let i=1;i<R0.length-1;i++){const a=Q[Q.length-1],b=R0[i],c=R0[i+1];const h1=Math.atan2(b[1]-a[1],b[0]-a[0]),h2=Math.atan2(c[1]-b[1],c[0]-b[0]);let dh=Math.abs(Math.atan2(Math.sin(h2-h1),Math.cos(h2-h1)));const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);const g1=(b[2]-a[2])/Math.max(l1,1e-6),g2=(c[2]-b[2])/Math.max(l2,1e-6);if(dh>.105||Math.abs(g2-g1)>.003||l1>30)Q.push(b)}Q.push(R0[R0.length-1]);
    const n=Q.length,S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=S[n-1];
    const TN=Q.map((p,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]});
    const Y=Q.map(p=>p[2]-F.y);const HW=(r.w||10.9)/2,WT=.2,CB=.3,CH=.14,PH=1.1,LW=HW-WT;const RWC='#D9D1C3',FCr=FLOORC[F.n]||PAL.greige;
    // 모서리에서 안쪽·바깥쪽 판 끝이 엇갈리지 않게: 점마다 법선 방향으로 그 점 반폭 위치(꺾인 점은 두 방향 평균 = 이음매 없음)
    const NP=(i,v,dy)=>{const [ux,uz]=TN[i];return V3(Q[i][0]-uz*v,Y[i]+(dy||0),Q[i][1]+ux*v)};const NXZ=(i,v)=>{const [ux,uz]=TN[i];return[Q[i][0]-uz*v,Q[i][1]+ux*v]};
    const down=r.way==='down',startF=down?r.hi:r.lo,here=F.n===startF,lo_=-6.2,hi_=F.h-.35;
    const under=i=>{if((Y[i]+Y[i+1])/2>-.3)return false;const mx=(Q[i][0]+Q[i+1][0])/2,mz=(Q[i][1]+Q[i+1][1])/2;return FPL.some(q=>pip(q,mx,mz))};/* 이 층 바닥판 밑으로 지나가는 곳(안 보임) = 안 그림 */
    const vis=i=>Y[i]>=lo_&&Y[i]<=hi_&&Y[i+1]>=lo_&&Y[i+1]<=hi_&&!under(i);
    /* 램프 입(이 층 바닥 높이 끝) 마감(광수 2026-12-13 11:16 '출구가 막혀 있네?' · '입구에 돌각이 나와?'): ① 끝 가로 단면 벽 없음(차로 폭 전체를 1.1 m 벽이 막았음) ② 연석·난간벽은 램프 문 마당(P.bandLanes) 안으로 들어가지 않고 마당 경계에서 곧게 끝남(벽 끝이 마당 차로로 2~3 m 튀어나왔음). 검사 tools/dept_ramp_clear.js(R18) */
    const flat0=Math.abs(Y[0])<.05,flat1=Math.abs(Y[n-1])<.05;const IP=(i,t,v,dy)=>{const a=NP(i,v,dy),b=NP(i+1,v,dy);return V3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)};
    const XZs=(s,v)=>{let i=0;while(i<n-2&&S[i+1]<s)i++;const t=Math.max(0,Math.min(1,(s-S[i])/Math.max(S[i+1]-S[i],1e-6)));const a=NXZ(i,v),b=NXZ(i+1,v);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
    const inYd=(x,z)=>(P.bandLanes||[]).some(pg=>pip(pg,x,z));
    const trimOf=(sd,fromStart)=>{if(!(fromStart?flat0:flat1))return 0;for(let k=0;k<=8;k+=.1){const s_=fromStart?k:L-k;if([LW-CB,LW,HW].every(v=>!inYd(...XZs(s_,sd*v))))return k}return 0};/* 연석 안면·벽 안면·바깥면이 모두 마당 밖인 첫 자리 */
    const WLIM={'-1':[trimOf(-1,true),L-trimOf(-1,false)],'1':[trimOf(1,true),L-trimOf(1,false)]};
    for(let i=0;i<n-1;i++){if(!vis(i))continue;const [ux,uz]=TN[i];const ds=S[i+1]-S[i],dg=(Y[i+1]-Y[i])/Math.max(ds,1e-6),ll=Math.hypot(dg,1);const nU=[-dg*ux/ll,1/ll,-dg*uz/ll];
     face(A.solid,[NP(i,-LW),NP(i+1,-LW),NP(i+1,LW),NP(i,LW)],nU,fin(COL.ramp,'바닥'),5,[[-LW/2.4,S[i]/2.4],[-LW/2.4,S[i+1]/2.4],[LW/2.4,S[i+1]/2.4],[LW/2.4,S[i]/2.4]]);
     for(const sd of [-1,1]){const vi=sd*(LW-CB),vo=sd*LW,vw=sd*HW;const nx=-uz*sd,nz=ux*sd;const lim=WLIM[sd];
      const ta=Math.max(0,(lim[0]-S[i])/Math.max(ds,1e-6)),tb=Math.min(1,(lim[1]-S[i])/Math.max(ds,1e-6));
      for(const [c0,c1] of [[0,Math.min(1,ta)],[Math.max(0,tb),1]])if(c1-c0>1e-4){const sA_=S[i]+ds*c0,sB_=S[i]+ds*c1;face(A.solid,[IP(i,c0,vo,0),IP(i,c1,vo,0),IP(i,c1,vw,0),IP(i,c0,vw,0)],nU,fin(COL.ramp,'바닥'),5,[[vo/2.4,sA_/2.4],[vo/2.4,sB_/2.4],[vw/2.4,sB_/2.4],[vw/2.4,sA_/2.4]])}/* 벽을 뺀 끝 자리 = 판 그대로(t09 홈 직각 유지) */
      if(tb-ta<1e-4)continue;const NA=(v,dy)=>IP(i,ta,v,dy),NB=(v,dy)=>IP(i,tb,v,dy);
      face(A.solid,[NA(vi,CH),NB(vi,CH),NB(vo,CH),NA(vo,CH)],nU,Math.floor((S[i]+S[i+1])/4)%2?COL.curb:PAL.yellow)/* 연석 윗면 노랑 띠 2 m씩(눈검사 10차 D45 78 — 낮게 봐도 경사 따라 오르는 줄이 보이게, 삼각형 추가 0) */;face(A.solid,[NA(vi,0),NB(vi,0),NB(vi,CH),NA(vi,CH)],[-nx,0,-nz],COL.curb);
      face(A.solid,[NA(vo,PH),NB(vo,PH),NB(vo,CH),NA(vo,CH)],[-nx,0,-nz],fin(RWC,'벽'),2);/* 난간벽 안면 */
      face(A.solid,[NA(vw,-.6),NB(vw,-.6),NB(vw,PH),NA(vw,PH)],[nx,0,nz],RWC,2);/* 바깥면(보 0.6 포함) */
      face(A.paint,[NA(vw+sd*.004,PH-.18),NB(vw+sd*.004,PH-.18),NB(vw+sd*.004,PH-.03),NA(vw+sd*.004,PH-.03)],[nx,0,nz],FCr);/* 위 끝 층 색 띠 */
      face(A.solid,[NA(vo,PH),NB(vo,PH),NB(vw,PH),NA(vw,PH)],[0,1,0],COL.wallTop);
      for(const [t_,e_] of [[ta,-1],[tb,1]]){if(e_<0?ta<=1e-4&&!(i===0&&flat0):tb>=1-1e-4&&!(i===n-2&&flat1))continue;if(e_<0?ta<=0&&i>0:tb>=1&&i<n-2)continue;/* 벽이 이 구간 안에서 끝나는 곳(또는 바닥 끝) = 벽 끝 단면: 난간벽(바깥면~안면, 보 밑~위) + 연석 */
       const Q_=(v,dy)=>IP(i,t_,v,dy);const fn=[ux*e_,0,uz*e_];face(A.solid,[Q_(vo,-.6),Q_(vw,-.6),Q_(vw,PH),Q_(vo,PH)].map((q,j,a)=>e_*sd>0?q:a[3-j]),fn,RWC,2);face(A.solid,[Q_(vi,0),Q_(vo,0),Q_(vo,CH),Q_(vi,CH)].map((q,j,a)=>e_*sd>0?q:a[3-j]),fn,COL.curb)}}
     face(A.solid,[NP(i,-HW,-.6),NP(i,HW,-.6),NP(i+1,HW,-.6),NP(i+1,-HW,-.6)],[-nU[0],-nU[1],-nU[2]],COL.slabSide,7);/* 판 밑면(t14 주차천장) */
     {const ym=(Y[i]+Y[i+1])/2;if(ym>.4){const a_=NXZ(i,-HW),b_=NXZ(i+1,-HW),c_=NXZ(i+1,HW),d_=NXZ(i,HW);shQ([a_,b_,c_,d_],Math.min(ym,3),.3)}}}
    // 끝 단면(층 높이 밖으로 잘린 곳·램프 끝): 보이는 구간의 양 끝
    for(let i=0;i<n;i++){const inA=i>0&&vis(i-1),inB=i<n-1&&vis(i);if(inA===inB)continue;if((i===0&&flat0)||(i===n-1&&flat1))continue;/* 바닥 높이 끝(램프 입)은 가로 벽 없음 — 벽 끝 단면은 위 벽 그리기에서 */const [ux,uz]=TN[i];const ds_=inB?-1:1;face(A.solid,[NP(i,-HW,-.6),NP(i,HW,-.6),NP(i,HW,PH),NP(i,-HW,PH)],[ux*ds_,0,uz*ds_],COL.slabSide)}
    // 받침 기둥: 떠 있는(1.2 m↑) 곳 8.5 m마다 양옆 — 밑에 다른 램프 판이 있으면 그 판 위에서, 없으면 바닥에서
    for(let s=4;s<L-2;s+=8.5){let i=0;while(i<n-2&&S[i+1]<s)i++;const t=(s-S[i])/Math.max(S[i+1]-S[i],1e-6);const y=Y[i]+(Y[i+1]-Y[i])*t;if(y<1.2||y>hi_||!vis(i))continue;/* 위 판이 이 층에 안 그려지는 곳(판 끝이 층 밖)은 기둥도 안 그림 — 아무것도 안 받친 기둥이 떠 보였음 */const [ux,uz]=TN[i];
     for(const sd of [-1,1]){const v=sd*(HW-.3);const qx=Q[i][0]+(Q[i+1][0]-Q[i][0])*t-uz*v,qz=Q[i][1]+(Q[i+1][1]-Q[i][1])*t+ux*v;const yb=deckAt(qx,qz,r);const b0=yb!=null&&yb<y-1?yb:(yb==null?0:null);if(b0==null||b0<lo_)continue;if(decksAt(qx,qz).some(h=>h>b0+.05&&h<y-.7))continue;/* 기둥이 사이 판(같은 램프 다른 바퀴 포함)을 뚫으면 안 세움 — B2 IN 안쪽 곡선에서 기둥 머리가 아래 바퀴 판 위로 0.1 m 튀어나왔음(검사 R18, 12/13) */
      /* 받침 기둥(눈검사 10차 74 '떠 보임'): 밝은 콘크리트 받침 발(0.75 m, 0.14 m — 옛 검정 걸레받이 대신, 어두운 램프 밑에서도 바닥에 선 게 보임) + 기둥 + 층 색 띠. 위 머리는 B2 삼각형 한도(8만)로 뺌 */
      pierDraw(qx,qz,ux,uz,b0,y-.6,FCr)/* 공통 틀(사진 자리도 틀 안에서 고름) */}}
    // 미끄럼 방지 홈(3 m마다) · 화살표(도형) · 먼 끝 층 이름 칠
    const at_=s=>{let i=0;while(i<n-2&&S[i+1]<s)i++;const t=(s-S[i])/Math.max(S[i+1]-S[i],1e-6);return{i,x:Q[i][0]+(Q[i+1][0]-Q[i][0])*t,z:Q[i][1]+(Q[i+1][1]-Q[i][1])*t,y:Y[i]+(Y[i+1]-Y[i])*t,u:TN[i]}};
    if(!park)for(let s=3;s<L-3;s+=3){const p=at_(s);if(p.y<lo_||p.y>hi_||!vis(p.i))continue;const [ux,uz]=p.u;const P_=(a,v)=>V3(p.x+ux*a-uz*v,p.y+.012,p.z+uz*a+ux*v);face(A.paint,[P_(-.05,-LW+CB+.05),P_(.05,-LW+CB+.05),P_(.05,LW-CB-.05),P_(-.05,LW-CB-.05)],[0,1,0],'#8f8c85')}/* 미끄럼 방지 홈: 주차층은 t09_램프바닥 실사진 사용 */
    for(let s=9;s<L-6;s+=24){const p=at_(s);if(p.y<lo_||p.y>hi_||!vis(p.i))continue;const [ux,uz]=p.u;/* 점마다 그 자리 경사면 높이 + 4 cm(전엔 가운데 높이 하나라 오르막 쪽 머리가 경사면에 묻혀 'T'로 보였음 — 눈검사 12/12 B3 U32) */const AP=(a,b)=>{const q=at_(s+a);return V3(p.x+ux*a-uz*b,q.y+.04,p.z+uz*a+ux*b)};face(A.paint,[AP(-1.2,-.25),AP(.3,-.25),AP(.3,.25),AP(-1.2,.25)],[0,1,0],COL.arrow);face(A.paint,[AP(1.0,0),AP(.25,.7),AP(.25,-.7)],[0,1,0],COL.arrow)}
    {const oth=here?(down?r.lo:r.hi):startF;for(const s of here?[Math.min(L-4,20)]:[Math.max(4,L-20)]){const p=at_(here?s:L-s);/* 이 층에서 나가는 램프 = 입구 20 m 안에 가는 층 이름 */const pp=at_(s);if(pp.y<lo_||pp.y>hi_)continue;const [ux,uz]=pp.u;LABELS.push({t:oth==='G'?'1F':oth,x:pp.x,z:pp.z,y:pp.y+.03,h:1.2,kind:'paint',rot:Math.atan2(ux,uz),fg:'#F2F0EA',g:1})}}
    {const mk=down?'램프_내려감':'램프_올라감';if(!OBJS[mk]){const p=at_(here?Math.min(L*.15,25):L-Math.min(L*.15,25));mark(mk,p.x,p.y+.8,p.z,-p.u[1],p.u[0])}}
    // 길 격자: 차가 쓰는 구간(이 층 끝 ~ 판 높이 ±1.5 m) 양옆 벽 + 먼 끝 막음
    const fEnd=here?0:L,dir=here?1:-1;let sFar_=fEnd;{for(let k=0;k<=400;k++){const s=fEnd+dir*k*L/400;const p=at_(s);if(Math.abs(p.y)>1.5)break;sFar_=s}}
    {const a0=Math.min(fEnd,sFar_),a1=Math.max(fEnd,sFar_);for(let s=a0;s<a1;s+=1){const p=at_(Math.min(a1,s+.5));const [ux,uz]=p.u;for(const sd of [-1,1]){const lim=WLIM[sd];const sc=Math.min(a1,s+.5);if(sc<lim[0]-.05||sc>lim[1]+.05)continue;/* 벽을 뺀 램프 입 자리는 막지 않음(3D와 같게) */const v=sd*(HW-WT/2);stamp(p.x-uz*v,p.z+ux*v,ux,uz,.55,WT/2,0)}}
     const p=at_(sFar_);const [ux,uz]=p.u;stamp(p.x,p.z,-uz,ux,HW,.12,0)}
    // 입구(출발 층): 높이 제한 봉 2.3 m · 올라감 신호등 · 내려감 진입 표지 / 도착 층: 경광등
    const p0=at_(here?0:L),[u0x,u0z]=p0.u,HC_=F.h-.05;
    if(here){const bx=p0.x-u0x*.4,bz=p0.z-u0z*.4;for(const sd of [-1,1]){const qx=bx-u0z*sd*(HW-.3),qz=bz+u0x*sd*(HW-.3);cylA(A.solid,[qx,2.4,qz],[qx,HC_,qz],.015,4,'#9aa0a6')}
     const nb=8;for(let q=0;q<nb;q++){const v=-HW+.2+(q+.5)*(2*HW-.4)/nb;obox(bx-u0z*v,bz+u0x*v,-u0z,u0x,(2*HW-.4)/nb,.14,2.3,.14,q%2?'#1d1d1d':'#f2c21a',{blk:false})}mark('높이제한봉',bx,2.37,bz,-u0x,-u0z);
     const fx=-u0x,fz=-u0z;
     if(!down){/* 신호등 자리(눈검사 10차): 전엔 램프 폭 밖(HW+0.45)이라 바깥 흙벽 속에 묻혔음 → 램프 입구 연석 위 천장에 매닮(차 지나는 폭 밖, 높이 2.02~2.88) — 두 옆 중 층 안쪽 */
      let sg=1;{const t_=(g)=>regAt(p0.x-u0x*1.2-u0z*g*(HW+1.5),p0.z-u0z*1.2+u0x*g*(HW+1.5));if(t_(1)===-2&&t_(-1)!==-2)sg=-1}/* 층 안쪽 옆(바깥 흙벽 쪽 말고) */
      const px=p0.x-u0x*1.2-u0z*sg*(HW-.35),pz=p0.z-u0z*1.2+u0x*sg*(HW-.35);{cylA(A.solid,[px,2.88,pz],[px,HC_,pz],.03,6,'#4a4e53');obox(px,pz,1,0,.16,.16,HC_-.02,.02,'#6E6F70',{blk:false});/* 천장 매단 봉 + 고정판 */
       /* 신호등(눈검사 10차 78 '검은 마름모·빨간 불 하나'): 밝은 테 뒤판 + 네모 상자 + 2구(빨강 켬·초록 꺼짐도 초록으로 보임) + 등마다 차양(위·양옆) */
       plate(A.solid,px-fx*.115,2.45,pz-fz*.115,fx,fz,.5,.98,.02,'#9aa0a6');obox(px,pz,-u0z,u0x,.38,.2,2.02,.86,'#26292d',{blk:false,top:'#3a3d42'});
       for(const [y,cc] of [[2.66,'#ff5a48'],[2.24,'#5dff88']]){const on=cc==='#ff5a48';plate(A.solid,px+fx*.104,y,pz+fz*.104,fx,fz,.33,.33,.004,'#111214')/* 등 테(앞면 한 장) */;cylA(on?A.glow:A.solid,[px+fx*.105,y,pz+fz*.105],[px+fx*.13,y,pz+fz*.13],.13,12,on?cc:'#2E7048',true);
        const vx=px+fx*.2,vz=pz+fz*.2;obox(vx,vz,fx,fz,.2,.34,y+.15,.018,'#1d1f22',{blk:false});for(const sd of [-1,1])obox(vx-u0z*sd*.165,vz+u0x*sd*.165,fx,fz,.2,.016,y-.05,.2,'#1d1f22',{blk:false})/* 차양 위·양옆 */}
       mark('신호등',px,2.45,pz,fx,fz)}}
     else{const qx=p0.x-u0x*.5,qz=p0.z-u0z*.5;LABELS.push({t:'@noentry',x:qx+u0x*.6,z:qz+u0z*.6,y:2.9,h:.42,kind:'wall',nx:u0x,nz:u0z,g:1,fg:'#d32f2f'});plate(A.solid,qx,2.9,qz,fx,fz,2.2,.53,.05,PAL.charcoal);LABELS.push({t:r.lo+' 주차장 · 높이 2.3 m',x:qx+fx*.04,z:qz+fz*.04,y:2.9,w:2.0,kind:'wall',nx:fx,nz:fz,fg:PAL.ivory,bg:PAL.charcoal})}}
    else{const pe=at_(Math.min(L-1.6,WLIM['1'][1]-.6)),[ux,uz]=pe.u;/* 경광등 = 남은 난간벽 끝 0.6 m 안(벽을 마당 경계에서 끊어 끝 1.6 m 자리에 벽이 없을 수 있음) */const sx2=pe.x-uz*(HW-WT/2),sz2=pe.z+ux*(HW-WT/2);const yw=Math.max(0,pe.y)+PH;
     obox(sx2,sz2,ux,uz,.3,.3,yw,.05,'#4a4e53',{blk:false});cylA(A.solid,[sx2,yw,sz2],[sx2,2.3,sz2],.045,8,'#4a4e53');cylA(A.solid,[sx2,yw+.25,sz2],[sx2,yw+.33,sz2],.05,8,PAL.yellow);cylA(A.solid,[sx2,2.3,sz2],[sx2,2.38,sz2],.17,10,'#3a3d42',true);cylA(A.solid,[sx2,2.38,sz2],[sx2,2.48,sz2],.13,10,'#2a2d31');
     cone(A.glassA,[sx2,2.48,sz2],[sx2,2.82,sz2],.13,.11,12,'#F2B25A',true);cylA(A.glow,[sx2,2.52,sz2],[sx2,2.7,sz2],.05,10,'#fff2a8',true);cylA(A.solid,[sx2,2.82,sz2],[sx2,2.86,sz2],.1,14,'#2a2d31',true);mark('경광등',sx2,2.6,sz2,-uz,ux)}
    const fl=here?[Q[0][0],Q[0][1]]:[Q[n-1][0],Q[n-1][1]],oth=here?(down?r.lo:r.hi):startF;
    LINKS.push({k:'ramp',id:r.id,dir:down?'in':'out',way:r.way,at:fl,other:oth,otherAt:here?[Q[n-1][0],Q[n-1][1]]:[Q[0][0],Q[0][1]],path:R0.map(p=>[p[0],p[1]]),rise:r.rise,L:r.L,g:r.g});
    {const pq=at_(here?-2:L+2);SPOTS.push({n:'램프 '+r.id+(here?' 입구':' 도착'),p:[here?Q[0][0]-u0x*2:Q[n-1][0]+TN[n-1][0]*2,here?Q[0][1]-u0z*2:Q[n-1][1]+TN[n-1][1]*2],car:1})}}}
MK('램프');
  // 보행 띠: 복도(차로) 둘레 변마다 안쪽 1.8 m(램프 둘레 빼고). 볼록 모서리는 1.8 m 늘려 이어지게
  /* 램프 입구 마당(광수 12/12 07:40 '램프에서 지하로 들어오는 구간에는 아예 사람들이 못 다니게'): 램프 문 마당(bandLanes)마다 가장 가까운 칸 블록의 램프 쪽 끝 너머 모서리(바깥 벽 ~ 블록 면)까지 = 차만. 보행 띠·건널목 0, 격자도 차로 그대로(검사 ㊻) */
  YARDS=(()=>{const out=[];const rings=F.corr.p[0];const ob=bb([rings[0]]);let HB=rings.slice(1).map(r=>bb([r])).filter(b=>(b[2]-b[0])*(b[3]-b[1])>30);
   /* 붙은 블록 구멍(같은 블록을 두 조각으로 적은 곳)은 하나로 */for(let ch=true;ch;){ch=false;for(let a=0;a<HB.length&&!ch;a++)for(let b=a+1;b<HB.length&&!ch;b++){const A_=HB[a],B_=HB[b];const ox=Math.min(A_[2],B_[2])-Math.max(A_[0],B_[0]),oz=Math.min(A_[3],B_[3])-Math.max(A_[1],B_[1]);if(ox>-.1&&oz>-.1&&(ox>1||oz>1)){HB[a]=[Math.min(A_[0],B_[0]),Math.min(A_[1],B_[1]),Math.max(A_[2],B_[2]),Math.max(A_[3],B_[3])];HB.splice(b,1);ch=true}}}
   for(const pg of (P.bandLanes||[])){const Y=bb(pg);let best=null,bd=1e9;for(const b of HB){const gx=Math.max(0,b[0]-Y[2],Y[0]-b[2]),gz=Math.max(0,b[1]-Y[3],Y[1]-b[3]);const d=Math.hypot(gx,gz);if(d<bd){bd=d;best=b}}
    let R=null;if(best&&bd<25){const b=best;const sx=Math.max(b[0]-Y[2],Y[0]-b[2])>-.1,sz=Math.max(b[1]-Y[3],Y[1]-b[3])>-.1;
     /* 떨어진 축: 바깥 벽 ~ 블록 면. 겹친 축: 마당이 블록 끝 3 m 안이면 블록 끝 너머 벽까지, 아니면(블록 옆 한가운데) 마당 폭만 */
     const BWy=1.8;/* 블록 둘레 띠(모서리 네모 포함)는 마당에서 빼고 남김 — 광수 12/12 08:48 'ㄱ 모서리 정사각형 비어 있음' */const span=(i0,sep)=>{const lo=i0,hi=i0+2;if(sep)return (Y[lo]+Y[hi])/2<(b[lo]+b[hi])/2?[ob[lo],b[lo]-BWy]:[b[hi]+BWy,ob[hi]];if(Y[hi]>=b[hi]-3)return [b[hi]+BWy,ob[hi]];if(Y[lo]<=b[lo]+3)return [ob[lo],b[lo]-BWy];return [Y[lo],Y[hi]]};
     const xs=span(0,sx||!sz),zs=span(1,sz);R=[xs[0],zs[0],xs[1],zs[1]]}
    out.push({pg,R:R&&R.map(v=>+v.toFixed(2)),B:best})}return out})();
  const inYard=(x,z)=>YARDS.some(y=>pip(y.pg,x,z)||(y.R&&x>y.R[0]&&x<y.R[2]&&z>y.R[1]&&z<y.R[3]));
  const yardM=new Uint8Array(N);if(YARDS.length)for(let k=0;k<N;k++){if(!inYard(cx(k%W),cz((k/W)|0)))continue;const o=reg[k]>0?REG[reg[k]]:null;if(reg[k]===0)yardM[k]=1;else if(o&&o.c==='parking'&&(code[k]===C.WALK||code[k]===C.BAND)){code[k]=C.LANE;yardM[k]=1}}/* 마당 안 주차 구역 자투리 사람 칸(램프 뒤 구석)도 차 마당으로 */
  const inRamp=(x,z)=>{if(inYard(x,z))return true;for(const k in P.ramps){const b=bb(P.ramps[k]);if(x>b[0]-.3&&x<b[2]+.3&&z>b[1]-.3&&z<b[3]+.3)return true}for(const pg of (P.bandLanes||[]))if(pip(pg,x,z))return true;return false};/* 둘레 띠 차로(문·마당)도 보행 띠 없음 — 차만 다님 */
  /* 모서리 늘림 판단은 램프 모양 그대로(네모 테두리 상자 말고) — 나선 램프 상자가 블록 모서리까지 덮어 ㄱ 모서리 네모가 비었음(광수 12/12 08:48) */const inRampP=(x,z)=>{if(inYard(x,z))return true;for(const k in P.ramps)if(pip(P.ramps[k],x,z))return true;for(const pg of (P.bandLanes||[]))if(pip(pg,x,z))return true;return false};
  const BW=1.8;const BANDQ=[];BAND_ENDS=[];
  for(const pg of F.corr.p)for(const r of pg)for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3){/* 곡선 사이 짧은 변(두 둥근 모서리가 만나는 곳)만 칠함 — 다른 짧은 변은 그대로 건너뜀 */const pa_=r[(k-1+r.length)%r.length],pb_=r[(k+2)%r.length];const la_=Math.hypot(a[0]-pa_[0],a[1]-pa_[1]),lb_=Math.hypot(pb_[0]-b[0],pb_[1]-b[1]);if(L<.05||la_<.5||lb_<.5||la_>1.2||lb_>1.2)continue}const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let nx=-dz,nz=dx;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   if(inRampP(mx,mz))continue;/* 램프 모양 그대로(상자 말고) — 나선 램프 상자가 B4 서남 블록 변 가운데까지 덮어 띠가 빠졌음(12/12 설비방 자리 칸 단계) */if(regAt(mx+nx*.3,mz+nz*.3)!==0){nx=-nx;nz=-nz}if(regAt(mx+nx*.3,mz+nz*.3)!==0)continue;
   /* 칸·문·사람 길이 하나도 안 붙은 맨 벽 쪽 변(나선 램프로 칸 줄이 빠진 서쪽 벽 등)은 띠 안 그림 — 갈 곳 없는 막다른 띠였음(㉟, 광수 12/12) */
   /* 칸·문·사람 길이 하나도 안 붙은 맨 벽 쪽 변은 띠 안 그림(갈 곳 없는 막다른 띠) */
   if(L>1){let use=false;for(let t=.25;t<L&&!use;t+=.5){const px=a[0]+dx*t-nx*.45,pz=a[1]+dz*t-nz*.45;const k=at(px,pz);const ro_=k>=0&&reg[k]>0?REG[reg[k]]:null;if(ro_&&ro_.t==='core'&&(ro_.k==='stair'||ro_.k==='shaft'||(ro_.k==='vest'&&(ro_.core==='SE'||ro_.core==='SW'))))continue;/* 계단·급기 샤프트 벽(부속실로만 들어감)은 띠 쓸 곳 아님 — SE 2안 계단 옆 막다른 띠(12/13) */if(k>=0&&(code[k]===C.STALL||((code[k]===C.LINK||code[k]===C.WALK||code[k]===C.STAFF)&&!inRamp(px-nx*.6,pz-nz*.6)&&!inRamp(px,pz))))use=true}if(!use)continue}
   /* 곡선(둥근 모서리, 광수 12/11 ③안): 이웃 변과 꺾임이 35° 안이면 늘리지 않고 이음 점 법선으로 이어 칠 — 전엔 짧은 변마다 1.8 m씩 늘려 톱니가 생겼음 */
   const pa=r[(k-1+r.length)%r.length],pb=r[(k+2)%r.length];const smooth=(p0,p1,p2)=>{const l1=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),l2=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);if(l1<.05||l2<.05)return false;const cs_=((p1[0]-p0[0])*(p2[0]-p1[0])+(p1[1]-p0[1])*(p2[1]-p1[1]))/(l1*l2);return cs_>Math.cos(35*Math.PI/180)&&cs_<Math.cos(2*Math.PI/180)};/* 곧게 이어진 변(꺾임 2° 안)은 옛 방식 */
   const s0=smooth(pa,a,b),s1=smooth(a,b,pb);
   const ext=e=>{if(e<0?s0:s1)return 0;const p=e<0?a:b,sg=e;const qx=p[0]+dx*sg*.9+nx*.9,qz=p[1]+dz*sg*.9+nz*.9;return regAt(qx,qz)===0&&!inRampP(qx,qz)?BW:0};const e0=ext(-1),e1=ext(1);
   const u0=-e0,u1=L+e1;const ux=a[0]+dx*(u0+u1)/2+nx*BW/2,uz=a[1]+dz*(u0+u1)/2+nz*BW/2;
   if(s0||s1){const vn=(p0,p1,p2)=>{const n1=[-(p1[1]-p0[1]),p1[0]-p0[0]],n2=[-(p2[1]-p1[1]),p2[0]-p1[0]];const l1=Math.hypot(...n1)||1,l2=Math.hypot(...n2)||1;let m=[n1[0]/l1+n2[0]/l2,n1[1]/l1+n2[1]/l2];const lm=Math.hypot(...m)||1;m=[m[0]/lm,m[1]/lm];if(m[0]*nx+m[1]*nz<0)m=[-m[0],-m[1]];const c=m[0]*nx+m[1]*nz;return [m[0]/Math.max(c,.5),m[1]/Math.max(c,.5)]};
    const na=s0?vn(pa,a,b):[nx,nz],nb=s1?vn(a,b,pb):[nx,nz];const A0=[a[0]-(s0?0:dx*e0),a[1]-(s0?0:dz*e0)],B0=[b[0]+(s1?0:dx*e1),b[1]+(s1?0:dz*e1)];
    const Q=(p,n,o,y)=>[p[0]+n[0]*o,y,p[1]+n[1]*o];face(A.paint,[Q(A0,na,0,.010),Q(B0,nb,0,.010),Q(B0,nb,BW,.010),Q(A0,na,BW,.010)],[0,1,0],fin(COL.band,'바닥'));face(A.paint,[Q(A0,na,BW-.075,.013),Q(B0,nb,BW-.075,.013),Q(B0,nb,BW-.005,.013),Q(A0,na,BW-.005,.013)],[0,1,0],COL.bandLine);
    BANDQ.push([ux,uz,dx,dz,u1-u0+.7,BW,nx,nz,1])/* 격자: 곡선 바깥쪽 쐐기 틈 메우게 0.35 m씩 더 */}else BANDQ.push([ux,uz,dx,dz,u1-u0,BW,nx,nz,0,e0,e1])}
  /* 블록 모서리: 세로 띠는 모서리 칸(1.8×1.8)까지 늘린 그대로, 가로 띠는 세로 띠에 닿는 데까지만 → 'ㄱ'자로 한 번에 이어짐(겹침 0·덧칠 0·줄무늬 조각 0 — 광수 12/12 06:41 '겹치게 마무리', 팀장 '하늘색 겹겹') */
  {const rc=q=>{const [x,z,dx,dz,L,Wd,nx,nz]=q;const hx=Math.abs(dx)*L/2+Math.abs(nx)*Wd/2,hz=Math.abs(dz)*L/2+Math.abs(nz)*Wd/2;return [x-hx,z-hz,x+hx,z+hz]};
   const ax=BANDQ.filter(q=>!q[8]&&(Math.abs(q[2])<1e-3||Math.abs(q[3])<1e-3));
   /* 줄일 띠 = 긴 쪽(건물 긴 변을 따라가는 띠는 건물 끝에서 딱 끝남 — 광수 12/12 07:40·07:51 '건물 크기만큼', '한 칸 더 나옴'). 짧은 쪽이 4 m 안 되는 턱 변이면 옛 방식(가로 띠를 줄임) */
   const cutQ=(h,v)=>{const A_=rc(h),B_=rc(v);const w=Math.min(A_[2],B_[2])-Math.max(A_[0],B_[0]),hh=Math.min(A_[3],B_[3])-Math.max(A_[1],B_[1]);if(!(w>.05&&hh>.05)||(w<=.3&&hh<=.3))return false;
     const hz=Math.abs(h[2])>=.5;const i0=hz?0:1;const plus=hz?(B_[0]+B_[2])/2>(A_[0]+A_[2])/2:(B_[1]+B_[3])/2>(A_[1]+A_[3])/2;/* 겹친 쪽 끝을 줄임 */const cut=plus?A_[2+i0]-B_[0+i0]:B_[2+i0]-A_[0+i0];if(cut>=h[4]-.3){h[4]=0;return true}/* 차로 폭이 바뀌는 짧은 턱 변(2.1 m) — 다 덮임 → 뺌 */h[4]-=cut;h[i0]+=(plus?-1:1)*cut/2;return true};
   const J=new Map(ax.map(q=>[q,[0,0]]));const CORE=new Map(ax.map(q=>[q,q[4]-(q[9]||0)-(q[10]||0)]));/* 변 길이는 줄이기 전에 한 번 */const endOf=(q,o)=>{const [x,z,dx,dz]=q;const mx=(o[0]+o[2])/2,mz=(o[1]+o[3])/2;return ((mx-x)*dx+(mz-z)*dz)<0?0:1};
   for(let i=0;i<ax.length;i++)for(let j=i+1;j<ax.length;j++){const a=ax[i],b=ax[j];if(a[4]<=0||b[4]<=0)continue;const ah=Math.abs(a[2])>=.5,bh=Math.abs(b[2])>=.5;if(ah===bh)continue;const h=ah?a:b,v=ah?b:a;
    {const A_=rc(a),B_=rc(b);const o=[Math.max(A_[0],B_[0]),Math.max(A_[1],B_[1]),Math.min(A_[2],B_[2]),Math.min(A_[3],B_[3])];if(o[2]-o[0]>.05&&o[3]-o[1]>.05){J.get(a)[endOf(a,o)]=1;J.get(b)[endOf(b,o)]=1}}
    const core=q=>CORE.get(q);/* 변 길이(늘린 끝 빼고)로 긴 변을 고름 */if(Math.min(core(h),core(v))<4)cutQ(h,v);else cutQ(core(h)>core(v)?h:v,core(h)>core(v)?v:h)}
   /* 볼록 모서리로 늘린 끝인데 이어 붙을 띠가 없으면(블록 끝 너머 차로로 1.8 m 삐져나옴) 늘린 만큼 되돌림 — 광수 12/12 07:51 '한 칸 더 나옴' */
   for(const q of ax){if(q[4]<=0)continue;const jn=J.get(q);for(const [e,ix] of [[0,9],[1,10]]){const ext=q[ix]||0;if(!ext||jn[e])continue;q[4]-=ext;const sg=e===0?1:-1;q[0]+=q[2]*sg*ext/2;q[1]+=q[3]*sg*ext/2}}
   for(const q of ax){q[9]=0;q[10]=0}for(let i=BANDQ.length-1;i>=0;i--)if(BANDQ[i][4]<=0)BANDQ.splice(i,1)}
  /* 램프 입구 마당 안 띠 조각은 잘라 냄(띠 폭 가운데·양 가장자리 중 하나라도 마당이면 그 자리 없음) — 광수 12/12 07:40 */
  if(YARDS.length)for(let i=BANDQ.length-1;i>=0;i--){const q=BANDQ[i];if(q[8])continue;const [x,z,dx,dz,L,Wd,nx,nz]=q;const st=.25,n=Math.max(1,Math.round(L/st));const bad=[];
   const stallSide=t=>[-.2,.2].some(e=>{const k=at(x+dx*(t+e)-nx*(Wd/2+.45),z+dz*(t+e)-nz*(Wd/2+.45));return k>=0&&code[k]===C.STALL});/* 칸 앞 띠는 남김(칸마다 보행 띠에 닿음) */
   for(let k=0;k<=n;k++){const t=-L/2+k*L/n;bad.push(!stallSide(t)&&[-Wd/2+.1,0,Wd/2-.1].some(o=>inYard(x+dx*t+nx*o,z+dz*t+nz*o)))}{const f=bad.indexOf(false),l=bad.lastIndexOf(false);if(f>=0)for(let k=f;k<=l;k++)bad[k]=false}/* 가운데는 안 끊음 — 칸 앞 띠가 마당 안에 있으면 바깥 띠까지 이어 둠(끝 꼬리만 잘라 냄) */if(!bad.some(b=>b))continue;
   const parts=[];let s0=null;for(let k=0;k<=n;k++){const t=-L/2+k*L/n;if(!bad[k]&&s0===null)s0=t;if((bad[k]||k===n)&&s0!==null){const e=bad[k]?t-L/n:t;if(e-s0>.6)parts.push([s0,e]);s0=null}}
   BANDQ.splice(i,1,...parts.map(([a,b])=>{const m=(a+b)/2;const r=q.slice();r[0]=x+dx*m;r[1]=z+dz*m;r[4]=b-a;r[9]=0;r[10]=0;return r}))}
  /* 램프 앞 띠 끝(광수 12/12 12:34·12:43 — 막다른 끝 0, 마당 안 사람 길 0): 띠 끝 앞이 램프 마당(차 길)이면
     (가) 차로 건너 나란한 띠가 마당 쪽으로 더 나와 있고 그 사이(늘릴 자리)가 마당·램프 밖 차로면 → 그 띠 끝(맞은편 모서리 선)까지 늘리고 거기서 건널목
     (나) 늘릴 자리가 마당(램프 들어오는 구간)이면 → 늘리지 않고 지금 끝에서 바로 옆으로 차로 건너 건널목(뒤에서 기다리다 치임 방지). 건널목은 아래 '건널목 ⓡ'에서 */
  /* 피난계단(SE·SW) 옆으로 돌아가는 보행 띠(광수 12/13 13:06~13:08, 이해 그림 mark/122): 칸 줄 앞 띠가 코어에 끝이 막히면
     ① 코어 쪽 끝에서 칸·문이 안 붙은 자투리(빗금 앞 등)를 잘라내고 ② 코어의 차로 쪽 벽을 따라 끊김 없는 띠 한 줄(폭 = 띠 폭)을 둠 — 코어 앞뒤 띠와 옆으로 1 띠 폭만큼 겹쳐 이어짐.
     코어 반대쪽에 띠가 없으면(램프 마당) 코어 끝까지. 띠 자리는 차로 칸일 때만(칸·벽이면 안 둠). */
  const BYPR=[];BYPR_OUT=BYPR;
  if(park){const cb_=[];for(const c of (F.cores||[])){if(c.id!=='SE'&&c.id!=='SW')continue;let a=[1e9,1e9,-1e9,-1e9];for(const q of c.parts)if(['stair','vest','shaft'].includes(q.k))for(const pg of q.p)for(const p of pg[0]){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}if(a[0]<a[2])cb_.push(a)}
   const okSide=k=>k>=0&&(code[k]===C.STALL||code[k]===C.LINK||code[k]===C.STAFF||code[k]===C.WALK);
   for(const B of cb_)for(const ax of [0,1]){/* ax 1: 띠가 z 방향(남북) */const A0=ax?B[1]:B[0],A1=ax?B[3]:B[2],L0=ax?B[0]:B[1],L1=ax?B[2]:B[3];const touch=[];
    for(const q of BANDQ){if(q[8]||q[4]<=.05)continue;const [x,z,dx,dz,L,Wd,nx,nz]=q;if(ax?Math.abs(dz)<.99:Math.abs(dx)<.99)continue;const lc=ax?x:z,c=ax?z:x;if(lc-Wd/2<L0-.25||lc+Wd/2>L1+.25)continue;
     const s0=c-L/2,s1=c+L/2;if(Math.abs(s1-A0)<.3)touch.push({q,side:-1});else if(Math.abs(s0-A1)<.3)touch.push({q,side:1})}
    if(!touch.length)continue;const q0=touch[0].q;const Wd=q0[5],nl=ax?q0[6]:q0[7];/* 차로 쪽(띠 법선) */
    const ends={};for(const t of touch){const q=t.q;const [x,z,,, L]=q;const lc=ax?x:z;let c=ax?z:x;let s0=c-L/2,s1=c+L/2;const sl=lc-nl*(Wd/2+.4);/* 칸 쪽 옆 */
     const P=(u)=>ax?at(sl,u):at(u,sl);let cut=0;if(t.side<0){for(let u=s1-.05;u>s1-8&&!okSide(P(u));u-=.1)cut=s1-u+.05}else{for(let u=s0+.05;u<s0+8&&!okSide(P(u));u+=.1)cut=u-s0+.05}
     cut=Math.min(cut,L);if(cut>.05){q[4]=L-cut;if(ax)q[1]+=(t.side<0?-1:1)*cut/2;else q[0]+=(t.side<0?-1:1)*cut/2}
     const nc=ax?q[1]:q[0];ends[t.side]=t.side<0?nc+q[4]/2:nc-q[4]/2}
    let g0=ends[-1]!=null?ends[-1]-Wd:A0,g1=ends[1]!=null?ends[1]+Wd:A1;const f0=nl<0?L0-Wd:L1,lcN=f0+Wd/2;/* 이어질 띠 없는 쪽 끝이 램프 마당(차만)이면 마당 앞까지 */const yd=u=>ax?inYard(lcN,u):inYard(u,lcN);if(ends[1]==null)while(g1>g0+1&&yd(g1-.05))g1-=.1;if(ends[-1]==null)while(g0<g1-1&&yd(g0+.05))g0+=.1;
    let free=true;for(let u=g0+.15;u<=g1-.15&&free;u+=CS/2)for(let l=f0+.15;l<=f0+Wd-.15;l+=CS/2){const k=ax?at(l,u):at(u,l);if(k<0||(code[k]!==C.LANE&&code[k]!==C.LINK))free=false}
    if(!free||g1-g0<1)continue;const cc=(g0+g1)/2;BANDQ.push(ax?[lcN,cc,0,1,g1-g0,Wd,nl,0,0,0,0]:[cc,lcN,1,0,g1-g0,Wd,0,nl,0,0,0]);BYPR.push(ax?[f0,g0,f0+Wd,g1]:[g0,f0,g1,f0+Wd]);
    for(let i=BANDQ.length-1;i>=0;i--)if(BANDQ[i][4]<=.05)BANDQ.splice(i,1)}}
  const RAMPX=[];RAMPX_OUT=RAMPX;if(park){const qa=BANDQ.filter(q=>q[4]>.6&&(Math.abs(q[2])<1e-3||Math.abs(q[3])<1e-3));const laneFree=(x0_,z0_,x1_,z1_)=>{for(let x_=Math.min(x0_,x1_);x_<=Math.max(x0_,x1_)+1e-6;x_+=CS/2)for(let z_=Math.min(z0_,z1_);z_<=Math.max(z0_,z1_)+1e-6;z_+=CS/2){const k=at(x_,z_);if(k<0||code[k]!==C.LANE||ramp[k]||yardM[k]||inYard(x_,z_))return false}return true};
   for(const q of qa)for(const sg of [-1,1]){const [x,z,dx,dz,L,Wd,nx,nz]=q;const ux=dx*sg,uz=dz*sg;const ex=x+ux*L/2,ez=z+uz*L/2;if(![1,2,3,4,5,6].some(t=>[-.8,0,.8].some(o=>inRamp(ex+ux*t-uz*o,ez+uz*t+ux*o))))continue;
    const qe=ex*ux+ez*uz,ql=x*-uz+z*ux;let best=null;
    for(const P of qa){if(P===q||Math.abs(Math.abs(P[2])-Math.abs(dx))>1e-3)continue;const pl=P[0]*-uz+P[1]*ux,d=pl-ql;if(Math.abs(d)<2.5||Math.abs(d)>14)continue;const pc=P[0]*ux+P[1]*uz,pmax=pc+P[4]/2,pmin=pc-P[4]/2;if(pmax<qe+.5||pmin>qe-.5||pmax-qe>14)continue;if(!best||Math.abs(d)<Math.abs(best.d))best={P,d,pe:pmax}}
    let ext=0;if(best&&!q[8]){const a0=qe+.05,a1=best.pe;const lo=ql-Wd/2+.15,hi=ql+Wd/2-.15;const X_=(a,l)=>a*ux+l*-uz,Z_=(a,l)=>a*uz+l*ux;let ok=true;for(let a=a0;a<=a1+1e-6&&ok;a+=CS/2)for(let l=lo;l<=hi+1e-6;l+=CS/2){const k=at(X_(a,l),Z_(a,l));if(k<0||code[k]!==C.LANE||ramp[k]||yardM[k]||inYard(X_(a,l),Z_(a,l))){ok=false;break}}if(ok)ext=a1-qe}
    if(ext>0){q[4]+=ext;q[0]+=ux*ext/2;q[1]+=uz*ext/2;q.rampExt=1;/* 늘린 띠에 걸친 직각 띠(ㄱ 모서리)는 늘린 띠 가장자리에서 끝나게 줄임 — 칠 겹침 0 */
     const rc_=Q=>{const hx=Math.abs(Q[2])*Q[4]/2+Math.abs(Q[6])*Q[5]/2,hz=Math.abs(Q[3])*Q[4]/2+Math.abs(Q[7])*Q[5]/2;return [Q[0]-hx,Q[1]-hz,Q[0]+hx,Q[1]+hz]};const A_=rc_(q);
     for(const P2 of qa){if(P2===q||Math.abs(Math.abs(P2[2])-Math.abs(dx))<1e-3)continue;const B_=rc_(P2);const w_=Math.min(A_[2],B_[2])-Math.max(A_[0],B_[0]),h_=Math.min(A_[3],B_[3])-Math.max(A_[1],B_[1]);if(!(w_>.05&&h_>.05))continue;
      const hz2=Math.abs(P2[2])>=.5;const cut=hz2?w_:h_;const plus=hz2?((A_[0]+A_[2])/2>P2[0]):((A_[1]+A_[3])/2>P2[1]);if(cut>=P2[4]-.3){P2[4]=0;continue}P2[4]-=cut;if(hz2)P2[0]+=(plus?-1:1)*cut/2;else P2[1]+=(plus?-1:1)*cut/2}}
    const ne=qe+ext;const side=best?Math.sign(best.d):0;const rx={x:(ne)*ux+ql*-uz,z:(ne)*uz+ql*ux,ux,uz,nx:-uz,nz:ux,side,ext,q,sg};
    /* 옆 두 쪽 건너편 살핌: 차로 건너 띠·사람 길이 있으면 'ok', 차로가 마당·램프면 'yard', 차로 뒤가 벽·밖이면 'none' — 두 쪽 다 못 건너면(마당뿐) 띠 끝은 칸 앞 끝으로 둠(검사 ㉟ 예외, 기록 nav.rampX) */
    const inBQ=(px,pz)=>qa.some(Q=>{const a=(px-Q[0])*Q[2]+(pz-Q[1])*Q[3],b=(px-Q[0])*-Q[3]+(pz-Q[1])*Q[2];return Math.abs(a)<=Q[4]/2&&Math.abs(b)<=Q[5]/2});
    rx.look=[1,-1].map(sd=>{let res='none';for(const back of [.9,1.8,2.7]){const bx=rx.x-ux*back,bz=rx.z-uz*back;let lane=false,r_='none';for(let t=Wd/2+.1;t<=14;t+=CS/2){const px=bx+rx.nx*sd*t,pz=bz+rx.nz*sd*t;const k=at(px,pz);if(k<0){r_='none';break}const c=code[k];if(!lane&&inBQ(px,pz))continue;if(c===C.LANE&&!inBQ(px,pz)){if(yardM[k]||ramp[k]||inYard(px,pz)){r_='yard';break}lane=true;continue}if(lane&&(inBQ(px,pz)||c===C.WALK||c===C.LINK||c===C.XWALK)){r_='ok';break}r_='none';break}if(r_==='ok'){res='ok';break}if(r_==='yard')res='yard'}return res});
    rx.noCross=rx.look.every(v=>v!=='ok');RAMPX.push(rx)}}
  for(let i=BANDQ.length-1;i>=0;i--)if(BANDQ[i][4]<=.05)BANDQ.splice(i,1);
  for(const q of BANDQ){const [x,z,dx,dz,L,Wd,nx,nz]=q;// 격자: 차로 칸만 보행 띠로
   /* 격자 띠는 차로 쪽으로 0.2 m 더(칠은 1.8 m 그대로) — 벽이 띠 가장자리 칸을 먹어도 1.8 m 걷는 폭이 남게 */const gx=x+nx*.1,gz=z+nz*.1;
   const hl=L/2,hw=Wd/2+.1;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(gz-s));j<=Math.min(H-1,cj(gz+s));j++)for(let i=Math.max(0,ci(gx-r));i<=Math.min(W-1,ci(gx+r));i++){const px=cx(i)-gx,pz=cz(j)-gz;if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*-dz+pz*dx)<=hw){const k2=j*W+i;if(code[k2]===C.LANE&&!ramp[k2])code[k2]=C.BAND}}
   }/* 칠(하늘색 면)은 램프 앞 띠 끝 건널목(ⓡ)에서 띠 끝을 다듬은 뒤 아래에서 *//* 흰 테두리는 건널목까지 정한 뒤 바깥이 띠·건널목이 아닌 곳만(아래) */
  // 건널목 ① 문 앞: 코어·방 문(복도 쪽)에서 차로를 곧게 건너 맞은편 보행 띠까지
  const XWDOOR=[];XWDOOR_OUT=XWDOOR;const XW=[];const XSITES=[];XSITES_OUT=XSITES;/* 건널목 네모(+정지선 1.3 m) — 겹침 검사(광수 12/12 07:37 '건널목 겹치지 않게') */const xwR=(x,m)=>{const e=(m==null?1.3:m);const hx=Math.abs(x.ux)*x.L/2+Math.abs(x.uz)*(x.W/2+e),hz=Math.abs(x.uz)*x.L/2+Math.abs(x.ux)*(x.W/2+e);return [x.x-hx,x.z-hz,x.x+hx,x.z+hz]};const xwOv=(a,b)=>{const A_=xwR(a),B_=xwR(b);return Math.min(A_[2],B_[2])-Math.max(A_[0],B_[0])>.05&&Math.min(A_[3],B_[3])-Math.max(A_[1],B_[1])>.05};
  const stairCell=k=>{const o_=reg[k]>0?REG[reg[k]]:null;return !!(o_&&o_.t==='core'&&(o_.k==='stair'||o_.k==='shaft'||(o_.k==='vest'&&(o_.core==='SE'||o_.core==='SW'))))};const bypCell=k=>{const x_=cx(k%W),z_=cz((k/W)|0);return BYPR.some(r=>x_>r[0]-CS*.6&&x_<r[2]+CS*.6&&z_>r[1]-CS*.6&&z_<r[3]+CS*.6)};/* 피난계단 옆 돌아가는 띠 칸 *//* 계단·샤프트 안 칸(부속실로만 들어감)은 건널목 맞은편 아님 — SE 2안 계단 벽 앞(12/13) */
  const tryCross=(x,z,ux,uz,wid,why,maxL)=>{// (x,z)에서 (ux,uz) 방향으로: 보행 띠 → 차로 → 보행 띠
   let s=0,st=-1,en=-1;for(;s<30;s+=CS/2){const k=at(x+ux*s,z+uz*s);if(k<0)return null;const c=code[k];if(st<0){if(c===C.LANE){st=s}else if(c!==C.BAND&&c!==C.LINK&&c!==C.WALK&&c!==C.XWALK)return null}else if(c!==C.LANE){if((c===C.BAND||c===C.XWALK)&&!stairCell(k)){en=s;break}return null}}
   if(st<0||en<0||en-st>(maxL||12))return null;// 옆으로도 폭만큼 모두 차로인지
   const nx=-uz,nz=ux;for(let v=-wid/2+.15;v<=wid/2-.15;v+=CS){for(let s2=st+.15;s2<en-.15;s2+=CS){const k=at(x+ux*s2+nx*v,z+uz*s2+nz*v);if(k<0||(code[k]!==C.LANE&&code[k]!==C.XWALK)||ramp[k]||yardM[k])return null}}
   const m=(st+en)/2;const cx_=x+ux*m,cz_=z+uz*m;if(!/^문 /.test(why)){const k0=at(x,z),k1=at(x+ux*en,z+uz*en);if((k0>=0&&bypCell(k0))||(k1>=0&&bypCell(k1)))return null}/* 피난계단 옆 돌아가는 띠는 문 건널목만(12/13) */{const ov=XW.filter(q=>xwOv(q,{x:cx_,z:cz_,ux,uz,L:en-st+.1,W:wid}));if(ov.length){if(why!=='띠 끝'&&!/^램프/.test(why))return true;/* 띠 끝: 겹치는 건널목을 띠 끝까지 넓혀 하나로(두 겹 0) */const q=ov[0];if(Math.abs(q.ux)===Math.abs(ux)){const nx_=-q.uz,nz_=q.ux;const o_=(cx_-q.x)*nx_+(cz_-q.z)*nz_;const lo=Math.min(-q.W/2,o_-wid/2),hi=Math.max(q.W/2,o_+wid/2);if(hi-lo<=5){q.x+=nx_*(lo+hi)/2;q.z+=nz_*(lo+hi)/2;q.W=hi-lo;q.L=Math.max(q.L,en-st+.1);if(!/\+/.test(q.why))q.why+=' +띠 끝';markX(q);return true}}return null}}/* 겹치면 있는 것을 씀(두 겹 0) */if(!/^램프/.test(why)&&XW.some(q=>Math.abs(q.ux)===Math.abs(ux)&&Math.hypot(q.x-cx_,q.z-cz_)<7))return true;/* 띠 끝 건널목은 바로 그 자리여야(7 m 옆 건널목은 띠 끝과 안 붙음) *//* 7 m 안에 이미 있으면 그것을 씀 */XW.push({x:cx_,z:cz_,ux,uz,L:en-st+.1,W:wid,why});return true};
  if(!opt.xw)for(const d of DOORS){if(d.skip||!d.dir)continue;const A_=PART.get(d.a)||(SP?ROOM.get(d.a):null),B_=d.b==='corridor';if(!B_||!A_||!(['hall','vest','ev'].includes(A_.k)||(A_.t==='room'&&(A_.c==='lobby'||(park&&d.kind!=='ev')))))continue;/* 주차층: 사람이 드나드는 방 문(뒷통로·직원 문 포함)도 문마다 — 광수 12/12 12:43 '문마다 문 앞 차로를 직각으로' *//* 직접 주차층: 손님 로비 문마다 1개, 문 가운데(회의 로비문 결론 ④) *//* 건널목은 승강기 홀·계단 부속실 문 앞만(눈검사: 너무 많음) */
   const DP=d.pX||d.p;/* 트인 입구로 옮긴 문은 건널목을 예전 자리(문 가운데 줄) 그대로 */   const [dx,dz]=d.dir;let ux=-dz,uz=dx;if(regAt(DP[0]+ux*.5,DP[1]+uz*.5)!==0){ux=-ux;uz=-uz}const ok=(()=>{for(const o of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){if(tryCross(DP[0]+dx*o,DP[1]+dz*o,ux,uz,Math.max(1.8,d.w),'문 '+d.a)/* 폭 = 문 폭(광수 12/12 07:37 '문 크기에 맞게') */)return true}return false})()/* 문 가운데가 안 되면(둥근 모서리 띠 등) 옆으로 조금씩 */;
   /* 문마다 결과 기록(검사 ㊹ — 문 수 = 건널목 + 예외, 12/12 눈검사 '부속실 문 2곳 건널목 없음'): 건널목을 못 놓은 문은 문 앞 4 m가 곧게 보행 띠로 이어지면(건널 차로 없음) 예외 — 가까운 건널목까지 띠로 감 */
   let front='';if(!ok){const cs_=[];for(let t=.4;t<=4;t+=.3)cs_.push(code[at(DP[0]+ux*t,DP[1]+uz*t)]);front=cs_.every(c=>c===C.BAND||c===C.WALK||c===C.XWALK||c===C.LINK)?'band':cs_.some(c=>c===C.LANE)?'lane':'other'}
   if(front==='lane'){/* 차로 건너편에 띠·사람 길이 없음(램프 마당·벽 — 건널 곳 없음) → 예외(문 앞은 띠로 이어짐) */let t=.4,seenL=false,far_='';for(;t<=14;t+=.25){const k=at(DP[0]+ux*t,DP[1]+uz*t);const c=k<0?-1:code[k];if(c===C.LANE){seenL=true;if(yardM[k]){far_='nofar';break}continue}if(seenL){far_=(c===C.BAND||c===C.WALK||c===C.LINK||c===C.XWALK)?'':'nofar';break}}if(t>14)far_='nofar';if(far_)front=far_}
   XWDOOR.push({id:d.a,p:[+DP[0].toFixed(2),+DP[1].toFixed(2)],w:d.w,res:ok?'건널목':(front==='band'||front==='nofar')?'예외':'없음',front,out:[ux,uz]})}
  for(const x of XW)markX(x);
  /* 건널목 ⓡ 램프 앞 띠 끝(위 RAMPX): 띠 끝 마지막 1.8 m에서 옆으로 차로 건너 맞은편 띠까지(늘렸으면 늘린 끝에서, 맞은편 띠 쪽). 마당 칸에 걸리면 띠 안쪽으로 조금씩 물림 */
  if(opt.xw&&opt.rampX)for(const r of RAMPX){const m=opt.rampX.find(o=>Math.hypot(o.x0-r.x,o.z0-r.z)<.3&&o.ux===r.ux&&o.uz===r.uz);if(m){r.done=m.done;r.back=m.back}}/* 고운 격자 검사: 시뮬 격자에서 정한 띠 끝 다듬기 그대로 */
  if(!opt.xw)for(const r of RAMPX){const sides=r.side?[r.side,-r.side]:[1,-1];let done=false;for(const sd of sides){for(let back=.85;back<=3.1&&!done;back+=.25){const px=r.x-r.ux*back,pz=r.z-r.uz*back;if(tryCross(px,pz,r.nx*sd,r.nz*sd,1.8,'램프 앞 띠 끝',12)){done=true;r.back=back}}if(done)break}r.done=done}
  /* 건널목이 띠 끝에 바로 못 붙은 곳(끝 쪽이 마당에 닿음)은 띠 끝을 건널목 가장자리까지 줄임 — 건널목 너머 막다른 꼬리 0 */
  for(const r of RAMPX){r.x0=r.x;r.z0=r.z;const d=(r.back||0)-.85;if(!r.done||d<=.1||r.q[8])continue;const q=r.q;const [x,z,dx,dz,L,Wd,nx,nz]=q;const ux=r.ux,uz=r.uz;const ex=x+ux*L/2,ez=z+uz*L/2;
   const gx=x+nx*.1,gz=z+nz*.1;for(let t=0;t<=d+1e-6;t+=CS/2)for(let o=-Wd/2-.1;o<=Wd/2+.1+1e-6;o+=CS/2){const px=ex-ux*t+nx*(o+.1),pz=ez-uz*t+nz*(o+.1);const k=at(px,pz);if(k>=0&&code[k]===C.BAND&&t>.05&&!BANDQ.some(Q=>Q!==q&&Math.abs((px-Q[0])*Q[2]+(pz-Q[1])*Q[3])<=Q[4]/2&&Math.abs((px-Q[0])*-Q[3]+(pz-Q[1])*Q[2])<=Q[5]/2+.1))code[k]=C.LANE}
   q[4]-=d;q[0]-=ux*d/2;q[1]-=uz*d/2;r.x-=ux*d;r.z-=uz*d}
  if(!opt.xw&&RAMPX.length)for(const x of XW)markX(x);
  for(const q of BANDQ){if(q[8])continue;const [x,z,dx,dz,L,Wd]=q;/* 띠 = 하늘색 면 + 양쪽 흰 테두리, 끝까지 한 장(줄무늬 조각 없음) */paintQ(x,z,dx,dz,L,Wd,.010,fin(COL.band,'바닥'))}
  // 건널목 ⓪ 보행 띠 끝 잇기(광수 12/11·12/12 '길 다 이어'): 띠가 칸 줄 끝·교차로에서 끝나면 같은 줄로 차로를 건너 맞은편 띠까지 건널목(띠 폭 그대로)
  BANDQ_OUT=BANDQ.map(q=>q.slice(0,11).map(v=>+(+(v||0)).toFixed(3)));BAND_ENDS=[];for(const q of BANDQ){const [x,z,dx,dz,L]=q;for(const sg of [-1,1]){const ex=x+dx*sg*L/2,ez=z+dz*sg*L/2;BAND_ENDS.push([+ex.toFixed(2),+ez.toFixed(2),dx*sg,dz*sg,[1,2,3,4,5,6].some(t=>[-.8,0,.8].some(o=>inRamp(ex+dx*sg*t-dz*o,ez+dz*sg*t+dx*o)))?1:0]);/* 5번째 = 앞이 램프 입구(차 길) — 띠가 끝나는 게 맞는 곳 */
    }}
  /* 건널목 ⓪ 줄 잇기(회의 2026-12-12 규칙① (나), 광수 11:15 허락 — 띠 끝만 보던 것(10 m·7 m 규칙)을 없앰): 보행 띠 줄이 차로에 곧게 닿는 모든 곳(띠 끝·ㄱ자·T자 — 띠가 3 m 넘게 곧게 옴)에서 차로 2~12 m 건너 맞은편이 띠·사람 길이면 건널목(폭 1.8 m, 띠 폭에 딱).
     예외는 둘만: (E1) 램프 입구 마당(차만) · (E2) 같은 차로를 같은 방향으로 건너는 건널목이 옆 3.0 m 안 → 그것을 넓혀 하나로(합친 폭 6.0 m 이하). 모든 자리 기록 nav.xwSites → 검사 53 */
  if(!opt.xw&&park){const DEEP=Math.round(3/CS),MAXL=Math.round(13/CS);const isB=c=>c===C.BAND||c===C.XWALK||c===C.LINK;const far=c=>c===C.BAND||c===C.WALK||c===C.LINK||c===C.XWALK;const cells=[];
   for(const [di,dj] of [[0,1],[0,-1],[1,0],[-1,0]])for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){if(code[j*W+i]!==C.BAND)continue;const c1=code[(j+dj)*W+i+di];if(c1!==C.LANE&&c1!==C.XWALK)continue;
    let d=0;for(;d<DEEP;d++){const ii=i-di*(d+1),jj=j-dj*(d+1);if(ii<0||jj<0||ii>=W||jj>=H||!isB(code[jj*W+ii]))break}if(d<DEEP)continue;
    let L=0,bad=false,cov=0,rh=false;for(;L<MAXL;L++){const ii=i+di*(L+1),jj=j+dj*(L+1);if(ii<0||jj<0||ii>=W||jj>=H){bad=true;break}const kk=jj*W+ii,c=code[kk];if(c===C.LANE||c===C.XWALK){if(ramp[kk]||yardM[kk])rh=true;if(c===C.XWALK)cov++;continue}if(!far(c)||stairCell(kk))bad=true;break}
    if(bad||L>=MAXL)continue;const Lm=L*CS;if(Lm<2||Lm>12)continue;cells.push({i,j,di,dj,L,cov,rh})}
   const G_=new Map();for(const c of cells){const key=c.di+','+c.dj+','+(c.dj?c.j:c.i);if(!G_.has(key))G_.set(key,[]);G_.get(key).push(c)}
   const runs=[];for(const arr of G_.values()){arr.sort((p,q)=>(p.dj?p.i-q.i:p.j-q.j));let r=null;for(const c of arr){const t=c.dj?c.i:c.j;if(r&&t-r.t1<=1&&Math.abs(c.L-r.c[0].L)<=4&&c.rh===r.c[0].rh){r.c.push(c);r.t1=t}else{r={t0:t,t1:t,c:[c]};runs.push(r)}}}
   const stripe=(q,m)=>{const e=m||0;const hx=Math.abs(q.ux)*q.L/2+Math.abs(q.uz)*(q.W/2+e),hz=Math.abs(q.uz)*q.L/2+Math.abs(q.ux)*(q.W/2+e);return [q.x-hx,q.z-hz,q.x+hx,q.z+hz]};const rOv=(A_,B_)=>Math.min(A_[2],B_[2])-Math.max(A_[0],B_[0])>.15&&Math.min(A_[3],B_[3])-Math.max(A_[1],B_[1])>.15;
   const laneOK=(cx_,cz_,ux,uz,Lm,wid)=>{const nx=-uz,nz=ux;for(let v=-wid/2+.15;v<=wid/2-.15+1e-6;v+=CS)for(let s2=-Lm/2+.15;s2<=Lm/2-.15;s2+=CS){const k=at(cx_+ux*s2+nx*v,cz_+uz*s2+nz*v);if(k<0||(code[k]!==C.LANE&&code[k]!==C.XWALK)||ramp[k]||yardM[k])return false}return true};
   for(const r of runs){const c0=r.c[0];const n=r.c.length;if(n*CS<1.0)continue;const di=c0.di,dj=c0.dj;const ux=di,uz=dj;const L=Math.round(r.c.reduce((a,c)=>a+c.L,0)/n);const Lm=L*CS;
    const covd=r.c.filter(c=>{const h=Math.max(1,c.L>>1);const k=(c.j+c.dj*h)*W+c.i+c.di*h;return code[k]===C.XWALK}).length/n;/* 지금(앞 자리에서 놓은 것 포함) 차로 가운데가 건널목이면 있음 */const lat0=(c0.dj?cx(r.t0):cz(r.t0))-CS/2,lat1=(c0.dj?cx(r.t1):cz(r.t1))+CS/2;/* 옆 범위(격자 띠는 차로 쪽 0.2 m 더 — 칠 폭 1.8에 맞춤) */
    const edge=c0.dj?cz(c0.j)+dj*CS/2:cx(c0.i)+di*CS/2;const along=edge+(dj||di)*Lm/2;const lc=(lat0+lat1)/2;let wid=Math.min(6,Math.max(1.8,lat1-lat0-.2));
    const site={x:+(c0.dj?lc:along).toFixed(2),z:+(c0.dj?along:lc).toFixed(2),ux,uz,L:+Lm.toFixed(2),w:+(lat1-lat0).toFixed(2),res:''};XSITES.push(site);
    if(bypCell(c0.j*W+c0.i)){site.res='돌아가는 띠(부속실 문·맞은편 건널목으로 건넘)';continue}/* 피난계단 옆 돌아가는 띠에서 시작하는 줄 건널목은 안 냄 — 맞은편에서 오는 것·문 건널목만(정지선 겹침 막기, 12/13) */
    if(covd>.5){site.res='있음';continue}
    if(r.c.filter(c=>c.rh).length>n/2){site.res='램프·마당(차만)';continue}/* E1: 램프 판·램프 입구 마당을 지나는 자리 */
    const X_={x:c0.dj?lc:along,z:c0.dj?along:lc,ux,uz,L:Lm+.1,W:wid,why:'줄'};
    {const hx=Math.abs(ux)*Lm/2+Math.abs(uz)*wid/2,hz=Math.abs(uz)*Lm/2+Math.abs(ux)*wid/2;if(VALETR.some(r_=>r_.pick&&Math.min(X_.x+hx,r_[2])-Math.max(X_.x-hx,r_[0])>.1&&Math.min(X_.z+hz,r_[3])-Math.max(X_.z-hz,r_[1])>.1)){site.res='발렛 구역(직원 차만)';continue}}
    /* E2: 같은 차로(건너는 축 가운데 1.5 m 안)·같은 방향 건널목이 옆 3.0 m 안(겹침 포함)이면 넓혀 하나로 */
    let mg=null;for(const q of XW){if(Math.abs(q.ux)!==Math.abs(ux))continue;const qa=q.ux?q.x:q.z,qlat=q.ux?q.z:q.x;if(Math.abs(qa-along)>1.5)continue;const gap=Math.abs(qlat-lc)-q.W/2-wid/2;if(gap<=3.0&&(!mg||gap<mg.gap))mg={q,gap,qlat}}
    if(mg){const q=mg.q;const lo=Math.min(mg.qlat-q.W/2,lc-wid/2),hi=Math.max(mg.qlat+q.W/2,lc+wid/2);if(hi-lo<=6.0||(mg.gap<2.6&&hi-lo<=7.5)){/* 6 m 넘어도 정지선끼리 겹칠 만큼(옆 2.6 m 안) 붙으면 하나로(최대 7.5 m) — 따로 두면 정지선이 포개짐 */const nl=(lo+hi)/2;const T_={x:q.ux?q.x:nl,z:q.ux?nl:q.z,ux:q.ux,uz:q.uz,L:Math.max(q.L,Lm+.1),W:hi-lo};if(laneOK(T_.x,T_.z,T_.ux,T_.uz,T_.L-.1,T_.W)&&!XW.some(o=>o!==q&&rOv(stripe(o),stripe(T_)))){Object.assign(q,{x:T_.x,z:T_.z,L:T_.L,W:T_.W});if(!/\+/.test(q.why))q.why+=' +줄';markX(q);site.res='합침';continue}}}
    if(!laneOK(X_.x,X_.z,ux,uz,Lm,wid)){wid=1.8;X_.W=1.8;if(!laneOK(X_.x,X_.z,ux,uz,Lm,wid)){site.res='못 놓음(차로 아님)';continue}}
    if(XW.some(o=>rOv(stripe(o),stripe(X_)))){site.res='못 놓음(겹침)';continue}/* 줄무늬끼리만 안 겹치면 됨(직각 건널목은 교차로 모서리에서 맞닿음 — 실제 교차로) */
    XW.push(X_);markX(X_);site.res='새로'}}
  // 건널목 ② 끊긴 보행 띠 잇기: 걷는 덩어리가 여럿이면, 서로 다른 덩어리를 가장 짧게 잇는 곧은 건널목(폭 2.4 m)을 하나씩 더함
  if(opt.xw){if(opt.xwDoor)XWDOOR.push(...opt.xwDoor);for(const x of opt.xw){XW.push(x);markX(x)}}/* 검사용 고운 격자: 시뮬 격자에서 정한 건널목 전부 그대로 */else for(let it=0;it<40;it++){const cp=comps();if(cp.n<=1)break;const best=crossCand(cp);if(!best)break;XW.push(best);markX(best)}
  XW_OUT=XW.map(x=>({x:x.x,z:x.z,ux:x.ux,uz:x.uz,L:x.L,W:x.W,why:x.why}));
  /* 보행 띠 흰 테두리: 바깥(0.35 m)이 다른 띠·건널목이면 끊음 — 띠 조각 사이·건널목 입구에 흰 경계선이 남아 '한 장으로 안 이어져' 보였음(광수 12/12 07:37) */
  if(nav3d)for(const q of BANDQ){if(q[8])continue;const [x,z,dx,dz,L,Wd,nx,nz]=q;for(const sgn of [1,-1]){const o_=Wd/2-.04;let st=null;const step=.2;for(let t=-L/2;t<=L/2+1e-6;t+=step){const px=x+dx*t+nx*sgn*(Wd/2+.35),pz=z+dz*t+nz*sgn*(Wd/2+.35);const k=at(px,pz);const open_=k>=0&&(code[k]===C.BAND||code[k]===C.XWALK);const last=t+step>L/2+1e-6;
    if(!open_&&st===null)st=t;if((open_||last)&&st!==null){const e=open_?t:L/2;if(e-st>.15){const m=(st+e)/2;paintQ(x+dx*m+nx*sgn*o_,z+dz*m+nz*sgn*o_,dx,dz,e-st,.07,.013,COL.bandLine)}st=null}}}}
  for(const x of XW)zebra(x,x.door||null);/* 칠: 공용 건널목(흰 줄무늬 = 차 가는 방향과 나란) */
  // 램프 줄은 바닥 화살표·과속방지턱·천장 설비·구역판에서 뺌(램프 판 위 화살표는 램프 함수가 그림, 램프 위 천장은 비움 — 눈검사 10차)
  const RLs=(P.rampList||[]).filter(r=>r.kind==='straight');const isRampSeg=sg=>RLs.some(r=>Math.hypot(r.start[0]-sg[0][0],r.start[1]-sg[0][1])<.05&&Math.hypot(r.end[0]-sg[1][0],r.end[1]-sg[1][1])<.05);
  const overRamp=(x,z)=>RLs.some(r=>pip([r.poly.outer||r.poly[0]],x,z));const AISLE_SEG=P.oneway.filter(sg=>!isRampSeg(sg));
  // 정지선(건널목 앞뒤 1 m)
  /* 정지선 = 건널목 양쪽 모두(광수 12/13 11:08 '모서리 꺾이는 곳 건널목 양쪽 테두리 하나 빠짐'): 옛 방식은 직각 건널목 줄무늬에 조금이라도 걸리면 그 쪽 선을 통째로 뺐음 →
     이제 직각 건널목(+그 정지선) 구간만 잘라 내고 나머지는 그림 — 모서리에서 두 정지선이 'ㄱ'자로 맞닿음(+자 엇갈림 없음). 그린 길이는 XW_OUT stop에 남겨 검사(정지선 양쪽) */
  for(const x of XW){x.stop=[0,0];x.stopCov=[0,0];for(const sg of [-1,1]){const o=x.W/2+1.0;const px=x.x+(-x.uz)*o*sg,pz=x.z+x.ux*o*sg;const cut=[];
    for(const q of XW){if(q===x||Math.abs(q.ux*x.ux+q.uz*x.uz)>.5)continue;/* 직각 건널목만 — 그 건널목 + 양쪽 정지선 안쪽 끝까지(두 정지선이 + 로 엇갈리지 않고 ㄱ자로 맞닿음) */const qW=q.W/2+1.0-.15;const qx=Math.abs(q.ux)*q.L/2+Math.abs(q.uz)*qW,qz=Math.abs(q.uz)*q.L/2+Math.abs(q.ux)*qW;/* 선 두께(0.3)와 겹치는지 */const lx=Math.abs(x.uz)*.15,lz=Math.abs(x.ux)*.15;const ux0=Math.abs(x.ux)*x.L/2,uz0=Math.abs(x.uz)*x.L/2;
     if(!(Math.min(px+ux0+lx,q.x+qx)-Math.max(px-ux0-lx,q.x-qx)>.05&&Math.min(pz+uz0+lz,q.z+qz)-Math.max(pz-uz0-lz,q.z-qz)>.05))continue;
     /* q 네모를 이 선의 길이 방향(u) 구간으로 */const cu=(q.x-px)*x.ux+(q.z-pz)*x.uz,hu=qW;cut.push([cu-hu,cu+hu])}
    cut.sort((p_,q_)=>p_[0]-q_[0]);let u=-x.L/2;const segs=[];for(const [c0,c1] of cut){if(c0>u)segs.push([u,Math.min(c0,x.L/2)]);u=Math.max(u,c1)}if(u<x.L/2)segs.push([u,x.L/2]);
    const k_=sg<0?0:1;for(const [u0,u1] of segs){const L_=u1-u0;if(L_<.4)continue;const um=(u0+u1)/2;paintQ(px+x.ux*um,pz+x.uz*um,x.ux,x.uz,L_,.3,.015,'#f4f4f0');x.stop[k_]+=L_}
    x.stopCov[k_]=Math.max(0,x.L-x.stop[k_])}}
  XW_OUT.forEach((o,i)=>{if(XW[i])o.stop=XW[i].stop.map(v=>+v.toFixed(2))});
  /* 화살표·과속방지턱(회의 docs/dept/회의/2026-12-12_화살표.md 최종안, 광수 12/12 13:22~13:31 확정 — 옛 '10 m마다·하나씩 비킴'·'줄 가운데 턱'을 지우고 새로):
     블록 = 한 방향 차로 줄에서 교차로(차로 줄 끝·만남 점)와 교차로 사이. 화살표 수 n = ceil(L/50 m), 자리 = 블록을 n+1로 똑같이 나눈 점(L/(n+1)마다).
     걸리면(교차로 ±4.4 m·건널목+정지선·과속방지턱 자리·블록 끝 1.5 m) 그 블록 안에서 가장 가까운 비킨 자리(같은 블록 화살표끼리 6 m 이상). 빈 블록 0. 흰 곧은 화살표 한 모양, 칠한 차로 가운데.
     과속방지턱 = 블록 길이 20 m 이상만(45 m 넘으면 2개), 가운데에 가장 가까운 자리 중 교차로 가장자리·건널목(+정지선)에서 5 m 이상·화살표에서 5 m 이상, 길이 = 차로 칸(띠·건널목 안쪽 사이)만. 지하2층 발렛 찾는 줄은 따로(안2). */
  const BLK_SEGS=P.oneway.map(sg=>{const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{a,b,L,dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L,ramp:isRampSeg(sg)}}).filter(s=>s.L>.5);
  const NODES=[];{const near=(p,q,t)=>Math.abs(p[0]-q[0])<t&&Math.abs(p[1]-q[1])<t;const addn=p=>{for(const q of NODES)if(near(p,q,3))return q;NODES.push(p);return p};
   for(const s of BLK_SEGS){addn(s.a);addn(s.b)}
   for(const s of BLK_SEGS)for(const t of BLK_SEGS){if(s===t||!(Math.abs(s.dx)>.5&&Math.abs(t.dz)>.5))continue;const x=t.a[0],z=s.a[1];if(Math.min(s.a[0],s.b[0])-1<=x&&x<=Math.max(s.a[0],s.b[0])+1&&Math.min(t.a[1],t.b[1])-1<=z&&z<=Math.max(t.a[1],t.b[1])+1)addn([x,z])}
   for(const s of BLK_SEGS)for(const e of [s.a,s.b])for(const t of BLK_SEGS){if(t===s||Math.abs(s.dx*t.dx+s.dz*t.dz)>.5)continue;const u=(e[0]-t.a[0])*t.dx+(e[1]-t.a[1])*t.dz,v=-(e[0]-t.a[0])*t.dz+(e[1]-t.a[1])*t.dx;if(Math.abs(v)<10.5&&u>=-1&&u<=t.L+1){const p=[t.a[0]+t.dx*u,t.a[1]+t.dz*u];addn(p);const i=NODES.indexOf(e);if(i>=0&&!near(e,p,3))NODES.splice(i,1)}}}/* 끝점이 직각 차로 줄 10 m 안이면 그 줄 위 점으로(안쪽 세로 줄 끝 ↔ 둘레 차로) */
  const onSeg=(s,p)=>{const u=(p[0]-s.a[0])*s.dx+(p[1]-s.a[1])*s.dz,v=-(p[0]-s.a[0])*s.dz+(p[1]-s.a[1])*s.dx;return Math.abs(v)<1.6&&u>=-10.5&&u<=s.L+10.5?u:null};
  const XRS=XW.map(q=>xwR(q,0)),XRM=XW.map(q=>xwR(q,1.3));const segP=(s,u)=>[s.a[0]+s.dx*u,s.a[1]+s.dz*u];
  const isValSeg=s=>{const m=segP(s,s.L/2);return VALETR.some(r=>r.pick&&m[0]>=r[0]-.1&&m[0]<=r[2]+.1&&m[1]>=r[1]-.1&&m[1]<=r[3]+.1)};
  const BLOCKS=[];for(const s of BLK_SEGS){if(s.ramp||isValSeg(s))continue;const nu=[...new Set(NODES.map(p=>onSeg(s,p)).filter(u=>u!=null).map(u=>Math.round(u*100)/100))];const us=[...new Set(nu.concat([0,Math.round(s.L*100)/100].filter(e=>nu.every(u=>Math.abs(e-u)>11))))].sort((p,q)=>p-q);
   for(let i=0;i+1<us.length;i++)BLOCKS.push({s,A:us[i],B:us[i+1]})}
  const nearNode=(x,z)=>NODES.some(p=>Math.abs(x-p[0])<4.4&&Math.abs(z-p[1])<4.4);
  const ARR_U=[];/* 화살표 자리(블록마다) */
  for(const bk of BLOCKS){const {s,A:A0,B:B0}=bk;const D=B0-A0;const n=Math.ceil(D/50);const got=[];
   const bad=u=>{if(u<1.5||u>s.L-1.5)return true;const [x,z]=segP(s,u);if(nearNode(x,z))return true;for(const t of [-1.4,-.7,0,.7,1.2]){const px=x+s.dx*t,pz=z+s.dz*t;if(XRM.some(r=>px>r[0]&&px<r[2]&&pz>r[1]&&pz<r[3]))return true}if(s.L>=20&&Math.abs(u-s.L/2)<3)return true;return false};
   for(let j=1;j<=n;j++){const c=A0+D*j/(n+1);let u0=null;for(let m=0;m<D*4&&u0==null;m++)for(const sg of [1,-1]){const u=c+sg*m*.25;if(u>A0&&u<B0&&!bad(u)&&got.every(g=>Math.abs(u-g)>=6)){u0=u;break}}if(u0!=null)got.push(u0)}
   bk.arrows=got;bk.n=n;for(const u of got)ARR_U.push([s,u])}
  /* 도로(차로) 폭 정가운데(옆으로 차로 칸을 재서, 교차로·마당 쪽으로 트인 곳은 줄 위 그대로) */
  const isLn=(x,z,v,dx,dz)=>{const k=at(x-dz*v,z+dx*v);return k>=0&&(code[k]===C.LANE||code[k]===C.XWALK)};
  const cenAt=(x,z,dx,dz)=>{if(!isLn(x,z,0,dx,dz))return 0;let lo=0,hi=0;while(lo>-6&&isLn(x,z,lo-.25,dx,dz))lo-=.25;while(hi<6&&isLn(x,z,hi+.25,dx,dz))hi+=.25;if(lo<=-5.5||hi>=5.5)return 0;for(const v of [lo-.3,hi+.3]){const px=x-dz*v,pz=z+dx*v;if(inYard(px,pz)||inYard(px-dz*Math.sign(v)*2,pz+dx*Math.sign(v)*2))return 0}const c_=(lo+hi)/2;/* 도로(차로) 폭 정가운데 — 천장 줄조명에 가려도 됨(광수 12/12 16:13 '가려도 되니까 화살표가 항상 도로 폭 중앙에') */return Math.abs(c_)<3?Math.round(c_*8)/8:0};
  for(const [s,u] of ARR_U){const [x0_,z0_]=segP(s,u);const o=cenAt(x0_,z0_,s.dx,s.dz);const x=x0_-s.dz*o,z=z0_+s.dx*o;ARROWS.push([x,z]);ARROWL.push([x,z,s.a[0],s.a[1],s.dx,s.dz,o]);arrow(x,z,s.dx,s.dz,.016,1.2)}
  /* 과속방지턱 */const BUMPS=[];BUMPS_OUT=BUMPS;
  for(const bk of BLOCKS){const {s,A:A0,B:B0}=bk;const D=B0-A0;if(D<20)continue;const nb=D>45?2:1;const got=[];
   const ok=u=>{const [x,z]=segP(s,u);if(NODES.some(p=>Math.abs(x-p[0])<4.5+5&&Math.abs(z-p[1])<4.5+5))return false;for(const t of [-.3,0,.3]){const px=x+s.dx*t,pz=z+s.dz*t;if(XRM.some(r=>px>r[0]-5&&px<r[2]+5&&pz>r[1]-5&&pz<r[3]+5))return false}if(ARR_U.some(([s2,u2])=>{const q=segP(s2,u2);return Math.hypot(q[0]-x,q[1]-z)<5}))return false;/* 화살표(길이 2.6 m)와 5 m 띄움 */const k=at(x,z);if(k<0||code[k]!==C.LANE||inYard(x,z))return false;return got.every(g=>Math.abs(g-u)>=20)};
   for(let j=1;j<=nb;j++){const c=A0+D*j/(nb+1);let u0=null;for(let m=0;m<D*4&&u0==null;m++)for(const sg of [1,-1]){const u=c+sg*m*.25;if(u>A0+1&&u<B0-1&&ok(u)){u0=u;break}}if(u0!=null)got.push(u0)}
   for(const u of got){const [mx,mz]=segP(s,u);const dx=s.dx,dz=s.dz;let wl=0,wr=0;for(let t=.25;t<6;t+=.25){const k1=at(mx-dz*t,mz+dx*t);if(k1>=0&&code[k1]===C.LANE)wl=t;else break}for(let t=.25;t<6;t+=.25){const k2=at(mx+dz*t,mz-dx*t);if(k2>=0&&code[k2]===C.LANE)wr=t;else break}
    wl=Math.max(0,wl-.1);wr=Math.max(0,wr-.1);/* 띠·건널목 칸 안쪽으로 0.1 m 물림(침범 0) */const W_=wl+wr,cv=(wl-wr)/2;if(W_<2)continue;
    /* 과속방지턱: 차로 폭(띠 안쪽 사이) 노랑·검정 줄무늬 고무 */const n_=Math.max(3,Math.round(W_/.5));for(let q=0;q<n_;q++){const v=cv-W_/2+(q+.5)*W_/n_;obox(mx+(-dz)*v,mz+dx*v,dx,dz,.35,W_/n_,0,.05,q%2?'#2B2D30':PAL.yellow,{blk:false})}
    BUMPS.push({x:+(mx+(-dz)*cv).toFixed(2),z:+(mz+dx*cv).toFixed(2),dx,dz,W:+W_.toFixed(2)})}}
  /* 지하2층 '발렛 전용' 바닥 글씨(안2): 꺾인 곳으로 들어오는 '찾는 줄 나감' 차로 안 — 차로 칸(회색)만, 차로 가운데 천장 줄조명 선에서 0.35 m 밖(가는 방향 오른쪽), 줄 끝 매단 구역판 자리(끝에서 1.6 m — 글씨 끝은 줄 끝에서 2.6 m 밖)·화살표 몸에서 1.2 m 밖. 글씨는 차로 따라 누움(차로 폭 2 m — 눈검사 12/12 '보행 띠 위'·'봉이 렛을 가림') */
  if(VALET2){const sg=BLK_SEGS.find(q=>!q.ramp&&Math.abs(q.dz)<1e-3&&q.a[1]<VALET2.z0&&q.a[1]>VALET2.z0-8&&Math.max(q.a[0],q.b[0])>VALET2.x1);if(sg){const L_=2.5,H_=.55;const rx_=-sg.dz,rz_=sg.dx;/* 오른쪽 */const fits=(cx_,cz_)=>{for(let u=-L_/2;u<=L_/2+1e-6;u+=.25)for(let v=-H_/2;v<=H_/2+1e-6;v+=.125){const k=at(cx_+sg.dx*u+rx_*v,cz_+sg.dz*u+rz_*v);if(k<0||code[k]!==C.LANE)return false}return true};let best=null;
   for(let u=2.6+L_/2;u<=sg.L-2.6-L_/2+1e-6;u+=.05)for(let off=.35+H_/2;off<=1.2;off+=.05){const cx_=sg.a[0]+sg.dx*u+rx_*off,cz_=sg.a[1]+sg.dz*u+rz_*off;if(!fits(cx_,cz_))continue;if(ARR_U.some(([s2,u2])=>s2===sg&&u+L_/2>u2-1.44-1.0&&u-L_/2<u2+1.2+1.0))continue;/* 화살표 몸(꼬리 1.44·머리 1.2 m)에서 1 m */const sc=Math.abs(u-sg.L/2);if(!best||sc<best.sc)best={cx:cx_,cz:cz_,sc};break}
   if(best){LABELS.push({t:'발렛 전용',x:best.cx,z:best.cz,y:.017,w:L_,h:H_,kind:'paint',rot:Math.atan2(-sg.dz,sg.dx)+Math.PI,fg:'#2B2D30'});VALET2.text=[+best.cx.toFixed(2),+best.cz.toFixed(2)];VALET2.textL=L_;VALET2.textDir=[sg.dx,sg.dz]}}}
  BLOCKS_OUT=BLOCKS.map(b=>({a:b.s.a,dx:b.s.dx,dz:b.s.dz,A:+b.A.toFixed(2),B:+b.B.toFixed(2),n:b.n,u:b.arrows.map(u=>+u.toFixed(2))}));NODES_OUT=NODES.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)]);
 if(PKU&&PK.noEntry)NOENT_OUT=PK.noEntry(HX({XW,inYard,ARROWS,BUMPS:BUMPS_OUT,VNE:VALET2}),AISLE_SEG);/* 진입금지 표지·바닥 글씨(dept_park noEntry, 회의 12/12 ⑥) */
MK('바닥표시');
  // ---------- 천장(디자인 기준서 3-5): 손님 주차장은 흰 천장 + 차로 따라 끊김 없는 줄 조명만(배관·덕트·트레이는 안 보이게). 칸마다 만차등(빈칸 초록) ----------
  // 표지(기준서 1-2): S4 엘리베이터 홀 매단 판 · S8 천장 구역판(교차점) · S9 차로 안내판(나가는 길) · S13 층 큰 숫자 벽 칠
  /* S13 층 큰 숫자 벽 자리(아래 표지 단계에서 그림)를 먼저 정함 — 천장 줄조명이 그 앞을 가리지 않게(눈검사 12/12 B3~B5) */
  const S13L=[];if(park){const want=[[272.4,-35],[327.6,-35],[300,-47.7],[300,24.6]];for(const w of want){let best=null,bd=1e9;for(const ws of WSEG){if(ws[4]<3)continue;const d=Math.hypot(ws[0]-w[0],ws[1]-w[1]);if(d<bd&&!doorHit(ws[0],ws[1],ws[2],ws[3],.9,.3)){bd=d;best=ws}}if(!best||bd>8)continue;
     const [mx,mz,dx,dz,,t]=best;let nx=-dz,nz=dx;if(regAt(mx+nx*.6,mz+nz*.6)!==0){nx=-nx;nz=-nz}if(regAt(mx+nx*.6,mz+nz*.6)!==0)continue;S13L.push([mx,mz,dx,dz,t,nx,nz])}}
  /* 줄조명이 가리면 안 되는 글씨·로고 판(카메라 쪽 앞으로 줄조명이 지나가면 그 구간 조명을 끊음 — dept_park ceilDraw): 로고 매단판 + 층 큰 숫자 판 */

 function rampSignsHere(){if(!park)return;for(const r of (P.rampList||[])){if(r.kind!=='spiral'&&r.kind!=='straight')continue;const pts=r.pts||[];if(pts.length<2)continue;
   let m=null,d=null,kind=null;if(r.way==='up'&&r.lo===F.n){m=r.start;const e=pts.find(q=>Math.hypot(q[0]-m[0],q[1]-m[1])>3)||r.end;d=[e[0]-m[0],e[1]-m[1]];kind='exit'}
   /* 입구 표지는 층 안에 두지 않음(광수 12/12 21:39 — 서울시 공영주차장 디자인 가이드라인: 출구 표지는 출구 근처 벽에 크게, 입구는 바깥 차 출입구만) */
   if(!m)continue;const l=Math.hypot(d[0],d[1])||1;const ux=d[0]/l,uz=d[1]/l;/* 판은 램프 입(층 쪽) 0.3 m 안, 층 쪽(차가 오는 쪽)을 봄 */
   const fx=kind==='exit'?-ux:ux,fz=kind==='exit'?-uz:uz;const off=kind==='exit'?-.3:.3;rampSign(m[0]+ux*off,m[1]+uz*off,fx,fz,kind);
   if(kind==='exit')exitWallSign(m,ux,uz,(r.w||10.9)/2)}}
 /* 출구 벽 표지(광수 12/12 21:39·21:42 — 차단봉 층 쪽 기둥 옆 벽, 천장 판과 같은 모양, 가로:세로 4:1, 벽 폭 1/3쯤): 층 쪽(왼쪽) 기둥 자리에서 램프 반대쪽(뒤)으로 가며 처음 만나는 벽 면에 붙임 */
 const WOUT_Y=1.15;/* 벽 판 가운데 높이 — 둘레 벽 위쪽(아래 끝 1.0 m) */
 function exitWallSign(m,ux,uz,hw){/* 출구 벽 표지(광수 12/12 21:39·21:42): 차단봉 층 쪽 기둥 바로 옆 = 램프와 층 사이 벽(램프 따라 앞으로)의 층 쪽 면, 천장 판과 같은 모양, 가로:세로 4:1(2.4×0.6), 벽 폭 1/3쯤 */
  /* 자리 = 운전자 오른쪽 바깥벽(건물 둘레 벽)의 램프 띠 쪽 면, 램프 입 바로 뒤(차단봉 바깥 기둥 옆) — 광수 사진 f7aa3850 지하5층 */
  const rx=-uz,rz=ux,W=4.4,Hh=2.1,y=WOUT_Y;const sc=-(1.5+W/2);/* 2줄 판(광수 22:24 '더크게하고 위아래로 좀 늘려 출구를 윗줄에 아랫줄에는 영어 중국어') 4.4×2.1 m *//* 광수 12/12 22:20 '작게 하란 소리 없었어' — 벽 면 위쪽, 벽 폭 절반쯤 4.4×1.1 m */const isB=(x,z)=>{const k=at(x,z);return k<0||blk[k]||code[k]===C.BLK||code[k]===C.NONE};let vw=null;
  for(let v=hw-.5;v<=hw+1.5;v+=.05){const x=m[0]+ux*sc+rx*v,z=m[1]+uz*sc+rz*v;if(isB(x,z)&&[sc-W/2+.1,sc+W/2-.1].every(s2=>isB(m[0]+ux*s2+rx*v,m[1]+uz*s2+rz*v))){vw=v;break}}
  if(vw==null)return;let vf=vw;for(;vf>vw-.6;vf-=.02){const x=m[0]+ux*sc+rx*vf,z=m[1]+uz*sc+rz*vf;if(!isB(x,z))break}vf+=.02;/* 벽 램프 띠 쪽 면 */
  const nx=-rx,nz=-rz;const cx_=m[0]+ux*sc+rx*vf,cz_=m[1]+uz*sc+rz*vf;
  plate(A.solid,cx_+nx*.015,y,cz_+nz*.015,nx,nz,W+.04,Hh+.04,.03,PAL.champ);plate(A.solid,cx_+nx*.03,y,cz_+nz*.03,nx,nz,W,Hh,.02,'#1d1f22');
  const tux=nz,tuz=-nx,at2=u=>[cx_+tux*u+nx*.045,cz_+tuz*u+nz*.045];const y1=y+.42,y2=y-.6;/* 윗줄·아랫줄 *//* 위 화살표 도형은 뺌(광수 22:28 '화살표는 빼') */
  {const b=at2(0);LABELS.push({t:'출구\u200b',x:b[0],z:b[1],y:y1,w:6.0,h:1.5,kind:'wall',nx,nz,fg:'#ffffff'})}/* 띄움 없이 '출구'(보이지 않는 글자 하나로 넓은 칸 — 두 글자 좁은 칸 납작 방지) */
  {const l=at2(0);plate(A.solid,l[0]-nx*.005,y-.02,l[1]-nz*.005,nx,nz,W-.5,.035,.004,PAL.champ)}/* 가는 금색 가로선 */
  {const c=at2(0);LABELS.push({t:'EXIT · 出口',x:c[0],z:c[1],y:y2,w:3.4,kind:'wall',nx,nz,fg:'#C9AE7C'})}
  watt('출구벽표지',cx_,cz_,tux,tuz,W/2);RSIGN.push({n:'출구벽표지',x:cx_+nx*.045,z:cz_+nz*.045,fx:nx,fz:nz,kind:'exitwall',w:W,h:Hh,y});mark('출구벽표지',cx_,y,cz_,nx,nz)}
  rampSignsHere();
  /* 출구 방향 표지(광수 12/14 11:14 — docs/dept/승인/표지_2026-12-14_출구방향.md + _시안.jpg): 주차층 벽에 검정 판 + 샴페인 테 + 흰 화살표(왼/오) + 흰 '출 구' + 금색 'EXIT · 出口'(램프 출구판과 같은 글씨 칸 → 글씨판 새 칸 0). 판 2.7×0.9 m, 가운데 2.2 m.
     자리 = ① 차로 줄 끝·갈림(교차점) 맞은편 벽(차로 건너) ② 긴 벽 약 30 m마다(차로 옆 벽). 화살표 = 그 앞 차로 점에서 나가는 램프(way up, lo = 이 층) 입구까지 한 방향(park.oneway)을 지키는 차 길 격자 BFS 첫 6 m 방향 — 벽 본 사람 기준 왼/오, 벽 쪽·벽 반대쪽(직진)이면 그 자리 뺌. 문·벽 부착물·다른 표지와 안 겹침(watt 기록). */
  const EXDIR=[];EXDIR_OUT=EXDIR;function exitDirSigns(){if(!park)return;const up=(P.rampList||[]).filter(r=>(r.kind==='spiral'||r.kind==='straight')&&r.way==='up'&&r.lo===F.n);if(!up.length)return;const NN=W*H,DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
   const tgt=k=>{const x=cx(k%W),z=cz((k/W)|0);return up.some(r=>Math.hypot(x-r.start[0],z-r.start[1])<3)};
   const ok=new Uint8Array(NN);for(let k=0;k<NN;k++){if(code[k]===C.BLK||code[k]===C.NONE||blk[k])continue;if(reg[k]===0&&!ramp[k])ok[k]=1;else if((reg[k]===0||ramp[k])&&tgt(k))ok[k]=2}/* 램프 판(다른 높이)은 빼고 나가는 램프 입만 */
   const forb=new Uint8Array(NN);const SEGS=P.oneway.map(sg=>{const a=sg[0],b=sg[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{a,b,L,dx:(b[0]-a[0])/(L||1),dz:(b[1]-a[1])/(L||1)}}).filter(s=>s.L>.5&&!isRampSeg([s.a,s.b]));
   for(const s of SEGS){let m=0;DIRS.forEach((d,i)=>{if(d[0]*s.dx+d[1]*s.dz<-.5)m|=1<<i});const hw=3.0;const i0=Math.max(0,ci(Math.min(s.a[0],s.b[0])-hw-.5)),i1=Math.min(W-1,ci(Math.max(s.a[0],s.b[0])+hw+.5)),j0=Math.max(0,cj(Math.min(s.a[1],s.b[1])-hw-.5)),j1=Math.min(H-1,cj(Math.max(s.a[1],s.b[1])+hw+.5));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=cx(i)-s.a[0],pz=cz(j)-s.a[1],u=px*s.dx+pz*s.dz,v=-px*s.dz+pz*s.dx;if(u>=-hw&&u<=s.L+hw&&Math.abs(v)<=hw)forb[j*W+i]|=m}}/* 한 방향 줄 폭 6 m 안 = 거꾸로 못 감 */
   {const best=new Float32Array(NN).fill(99),bm=new Uint8Array(NN);for(const s of SEGS){let m=0;DIRS.forEach((d,i)=>{if(d[0]*s.dx+d[1]*s.dz<-.5)m|=1<<i});const R_=7;const i0=Math.max(0,ci(Math.min(s.a[0],s.b[0])-R_)),i1=Math.min(W-1,ci(Math.max(s.a[0],s.b[0])+R_)),j0=Math.max(0,cj(Math.min(s.a[1],s.b[1])-R_)),j1=Math.min(H-1,cj(Math.max(s.a[1],s.b[1])+R_));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*W+i;if(!ok[k])continue;const px=cx(i)-s.a[0],pz=cz(j)-s.a[1],u=px*s.dx+pz*s.dz,v=Math.abs(-px*s.dz+pz*s.dx);if(u>=0&&u<=s.L&&v<=R_&&v<best[k]){best[k]=v;bm[k]=m}}}for(let k=0;k<NN;k++)forb[k]|=bm[k]}/* 차로 옆 남은 폭(띠·벽 쪽)도 가장 가까운 줄 방향 — 옆으로 거꾸로 새지 않게 */
   const dist=new Int32Array(NN).fill(-1),q=new Int32Array(NN);let h_=0,t_=0;for(let k=0;k<NN;k++)if(ok[k]===2){dist[k]=0;q[t_++]=k}
   const mv=(m,d)=>!((forb[m]>>d)&1);
   while(h_<t_){const k=q[h_++],i=k%W,j=(k/W)|0;for(let d=0;d<4;d++){const mi=i-DIRS[d][0],mj=j-DIRS[d][1];if(mi<0||mj<0||mi>=W||mj>=H)continue;const m=mj*W+mi;if(dist[m]>=0||!ok[m]||!mv(m,d)||!mv(k,d))continue;dist[m]=dist[k]+1;q[t_++]=m}}/* 거꾸로 BFS: m→k 이 한 방향을 지키면 */
   const firstDir=(x,z)=>{let k=at(x,z);if(k<0||dist[k]<0){let best=-1;for(let r=1;r<=6&&best<0;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const kk=at(x+a*CS,z+b*CS);if(kk>=0&&dist[kk]>=0&&(best<0||dist[kk]<dist[best]))best=kk}k=best}if(k<0)return null;
    const i0=k%W,j0=(k/W)|0;let i=i0,j=j0,ld=-1;const steps=Math.round(6/CS);for(let s=0;s<steps&&dist[j*W+i]>0;s++){const kk=j*W+i;let nd=-1;for(const d of (ld>=0?[ld,0,1,2,3]:[0,1,2,3])){const a=i+DIRS[d][0],b=j+DIRS[d][1];if(a<0||b<0||a>=W||b>=H)continue;const m=b*W+a;if(dist[m]===dist[kk]-1&&mv(kk,d)&&mv(m,d)){nd=d;break}}if(nd<0)break;i+=DIRS[nd][0];j+=DIRS[nd][1];ld=nd}
    const vx=(i-i0)*CS,vz=(j-j0)*CS,l=Math.hypot(vx,vz);return l<1?null:[vx/l,vz/l]};
   const SW_=2.7,SH_=.9,SY=2.2;const isB=(x,z)=>{const k=at(x,z);return k<0||blk[k]||code[k]===C.BLK||code[k]===C.NONE};
   /* 벽 면 찾기: 차로 점 (x,z)에서 o 쪽, d0~d1 m 안 WSEG 면(판 폭 다 받침) — 옆으로 0~±5 m 밀어 봄 */
   const wallFace=(x,z,ox,oz,d0,d1)=>{const lx=-oz,lz=ox;let best=null;for(const w of WSEG){if(Math.abs(w[2]*ox+w[3]*oz)>.05)continue;const rx=w[0]-x,rz=w[1]-z;const s=rx*ox+rz*oz-w[5]/2;if(s<d0||s>d1)continue;const u=rx*lx+rz*lz,hl=w[4]/2-SW_/2-.15;if(hl<0)continue;if(best&&best.s<=s)continue;for(const c of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,3.5,-3.5,4,-4,4.5,-4.5,5,-5]){if(Math.abs(c-u)>hl)continue;
     const fx=x+ox*s+lx*c,fz=z+oz*s+lz*c;let clear=true;for(let e=-SW_/2-.1;e<=SW_/2+.1+1e-6&&clear;e+=.2){for(let t=1;t<s-.3&&clear;t+=.2)if(isB(x+lx*(c+e)+ox*t,z+lz*(c+e)+oz*t))clear=false}/* 판 앞(벽 0.3 m 앞까지)에 기둥·물건 없음 */if(!clear)continue;const kb=at(fx-ox*.4,fz-oz*.4);if(kb<0||ramp[kb])continue;best={s,c,fx,fz};break}}return best};
   const tryPut=(qx,qz,ox,oz,why,d0,d1)=>{const f=wallFace(qx,qz,ox,oz,d0,d1);if(!f)return;const nx=-ox,nz=-oz,tux=nz,tuz=-nx;/* 판이 보는 쪽 = 차로 쪽 */const cx_=f.fx,cz_=f.fz;
    if(EXDIR.some(e=>Math.hypot(e.x-cx_,e.z-cz_)<(e.nx*nx+e.nz*nz>.9?12:4)))return;if(doorHit(cx_,cz_,tux,tuz,SW_/2,.3))return;
    for(const w of WATT){if(Math.abs(w.ux*tux+w.uz*tuz)<.9)continue;if(Math.abs((w.x-cx_)*nx+(w.z-cz_)*nz)<.6&&Math.abs((w.x-cx_)*tux+(w.z-cz_)*tuz)<SW_/2+w.hw+.3)return}
    for(const g of RSIGN)if(Math.hypot(g.x-cx_,g.z-cz_)<SW_/2+g.w/2+.5)return;
    const d=firstDir(qx+(-oz)*f.c,qz+ox*f.c);if(!d)return;const rt=d[0]*tux+d[1]*tuz;if(Math.abs(rt)<.6)return;/* 벽 쪽·반대쪽(직진) = 뺌 */const side=rt>0?1:-1;
    plate(A.solid,cx_+nx*.015,SY,cz_+nz*.015,nx,nz,SW_,SH_,.03,PAL.champ);plate(A.solid,cx_+nx*.03,SY,cz_+nz*.03,nx,nz,SW_-.1,SH_-.1,.02,'#1d1f22');
    const at2=u=>[cx_+tux*u+nx*.045,cz_+tuz*u+nz*.045];{const a=at2(side*.85);sArrow(A.glow,a[0],SY,a[1],nx,nz,side>0?0:180,.62,'#ffffff')}
    {const b=at2(-side*.22);LABELS.push({t:'출 구',x:b[0],z:b[1],y:SY+.1,w:2.4,kind:'wall',nx,nz,fg:'#ffffff'})}{const b=at2(-side*.22);LABELS.push({t:'EXIT · 出口',x:b[0],z:b[1],y:SY-.25,w:1.5,kind:'wall',nx,nz,fg:'#C9AE7C'})}/* 램프 출구판과 같은 글씨·색 = 아틀라스 같은 칸 */
    watt('출구방향표지',cx_,cz_,tux,tuz,SW_/2);RSIGN.push({n:'출구방향표지',x:cx_+nx*.045,z:cz_+nz*.045,fx:nx,fz:nz,kind:'exitdir',w:SW_,h:SH_,y:SY});EXDIR.push({x:+cx_.toFixed(2),z:+cz_.toFixed(2),nx,nz,dir:side>0?'오른쪽':'왼쪽',why});mark('출구방향표지',cx_,SY,cz_,nx,nz)};
   /* ① 차로 줄 끝(교차점) 맞은편 벽: 줄 끝에서 바깥쪽(o)으로 직각 차로 줄을 찾아 그 위 점 → o 쪽 차로 건너 벽 */
   for(const s of SEGS)for(const [e,ox,oz] of [[s.b,s.dx,s.dz],[s.a,-s.dx,-s.dz]]){let qn=null;for(const t of SEGS){if(t===s||Math.abs(t.dx*ox+t.dz*oz)>.1)continue;const px=e[0]-t.a[0],pz=e[1]-t.a[1],u=px*t.dx+pz*t.dz,v=-px*t.dz+pz*t.dx;const ahead=-(v*(-t.dz*ox+t.dx*oz))>=-.5;/* 줄 끝 앞쪽(o)에 있는 직각 줄 */if(Math.abs(v)<=10.5&&ahead&&u>=-3&&u<=t.L+3){const p=[t.a[0]+t.dx*u,t.a[1]+t.dz*u];if(!qn||Math.abs(v)<qn.v)qn={p,v:Math.abs(v)}}}
    if(qn)tryPut(qn.p[0],qn.p[1],ox,oz,'갈림',2.8,16)}
   /* ② 긴 벽 약 30 m마다: 차로 줄 옆(양쪽) 12 m 안 벽 */
   for(const s of SEGS){if(s.L<20)continue;const n=Math.max(1,Math.round(s.L/30));for(let m=0;m<n;m++){const u=s.L*(m+.5)/n;const px=s.a[0]+s.dx*u,pz=s.a[1]+s.dz*u;for(const sg of [1,-1])tryPut(px,pz,-s.dz*sg,s.dx*sg,'긴 벽',2.8,12)}}
  }
  exitDirSigns();
  /* 층 남은 대수 판(광수 12/12 22:36 '층마다 그 층만' · 23:34 허락, 안 그림 research/facade/img/주차_층안내판.png): 내려오는 램프가 이 층 바닥에 닿는 끝(들어갈까/더 내려갈까 갈림길) 2 m 앞, 내려오는 운전자 정면.
     1.6×0.8 m(차콜 + 샴페인 테), 아래 끝 2.4 m(높이 제한 2.3 m 위), 천장 매단 봉 2. 글씨(층 이름 + 남은 칸 / 다 차면 빨간 '만차')는 dept_pguide가 시각 따라 그림 */
  if(PG&&park)for(const r of (P.rampList||[])){if((r.kind!=='spiral'&&r.kind!=='straight')||r.way!=='down'||r.lo!==F.n)continue;const pts=r.pts||[];const e=r.end;const q=[...pts].reverse().find(v=>Math.hypot(v[0]-e[0],v[1]-e[1])>2)||r.start;const dl=Math.hypot(e[0]-q[0],e[1]-q[1])||1;const ux=(e[0]-q[0])/dl,uz=(e[1]-q[1])/dl;
   const W=1.6,Hh=.8,y=2.4+Hh/2,HC=F.h-.12,x=e[0]+ux*2,z=e[1]+uz*2,fx=-ux,fz=-uz,rx=fz,rz=-fx;hangRec('층남은대수판',x,y,z,fx,fz,W+.06,Hh+.06);
   plate(A.solid,x,y,z,fx,fz,W+.06,Hh+.06,.06,PAL.champ);plate(A.solid,x,y,z,fx,fz,W,Hh,.08,'#141516');for(const v of [-1,1])cylA(A.solid,[x+rx*v*(W/2-.15),y+Hh/2,z+rz*v*(W/2-.15)],[x+rx*v*(W/2-.15),HC,z+rz*v*(W/2-.15)],.012,4,PAL.steel);
   PG.sign({kind:'floor',x,y,z,nx:fx,nz:fz,w:W-.08,h:Hh-.08,valet:STALLS_OUT.length>0&&STALLS_OUT.every(q=>q.t==='발렛')});RSIGN.push({n:'층남은대수판',x,z,fx,fz,kind:'floorfree',w:W,h:Hh,y});mark('층남은대수판',x,y,z,fx,fz)}
  const PROTECT=[];if(park){if(SP&&PK.logoHangSpots)for(const h of PK.logoHangSpots(HX(),REG.filter(o=>o.t==='room'&&o.c==='lobby')))PROTECT.push({n:'로고매단판',x:h.x,z:h.z,ux:-h.oz,uz:h.ox,hw:h.w/2,y0:h.y-h.h/2,y1:h.y+h.h/2,fx:h.ox,fz:h.oz});for(const g of RSIGN)PROTECT.push({n:g.n,x:g.x,z:g.z,ux:g.fz,uz:-g.fx,hw:g.w/2,y0:g.y-g.h/2,y1:g.y+g.h/2,fx:g.fx,fz:g.fz});for(const [mx,mz,dx,dz,t,nx,nz] of S13L)PROTECT.push({n:'층숫자벽',x:mx+nx*(t/2),z:mz+nz*(t/2),ux:dx,uz:dz,hw:.9,y0:.16,y1:1.12,fx:nx,fz:nz})}
  PROTECT_OUT=PROTECT;
  if(PG){const cu=STALLS.filter(q=>q.t!=='발렛');PG.setStalls(cu.length?cu:STALLS)}/* 주차 안내 자료: 손님 칸(발렛층은 발렛 칸) */
  {const HC=F.h-.12,hang=(x,z,y)=>cylA(A.solid,[x,y,z],[x,HC,z],.01,4,PAL.steel);
   if(PKU)PK.ceiling(HX({STALLS:STALLS.filter(q=>q.t!=='발렛'),AISLE_SEG,overRamp,P,PROTECT,CEIL:n=>{CEILNET=n}}));/* 발렛 칸엔 주차 유도등 없음 */else{
   {const H_=HX({AISLE_SEG,overRamp,PROTECT});const net=PK.ceilNet(H_,AISLE_SEG);PK.ceilDraw(H_,net);CEILNET=net}/* 줄 조명·스프링클러 = 하나로 이어진 망(dept_park ceilNet — B3~B5와 같은 함수, 광수 12/12 07:58) */
   // 덕트(은색 사각 0.6×0.35): 북쪽 큰 통로 천장 밑 한 줄만, 1.5 m마다 이음 테 + 6 m마다 흰 디퓨저
   if(false)/* 천장 덕트 뺌(B3~B5와 같음, 광수 12/12 — 층 보기에서 차로를 가로막는 흰 띠) */for(const sg of AISLE_SEG){const a=sg[0],b=sg[1];if(Math.abs(a[1]-b[1])>.1||a[1]>0)continue;const z=a[1]+1.9,xa=Math.min(a[0],b[0]),xb=Math.max(a[0],b[0]);box(xa,z-.3,xb,z+.3,HC-.42,.35,PAL.ceil2,{acc:A.mep,blk:false,top:PAL.ceil});
    for(let x=xa;x<xb;x+=1.5)box(x-.025,z-.32,x+.025,z+.32,HC-.44,.39,PAL.ceil2,{acc:A.mep,blk:false});for(let x=xa+3;x<xb;x+=6)box(x-.3,z-.3,x+.3,z+.3,HC-.49,.07,'#f4f5f6',{acc:A.mep,blk:false});for(let x=xa+.75;x<xb;x+=3)for(const g of [-.35,.35])cylA(A.mep,[x,HC-.1,z+g],[x,HC,z+g],.01,4,PAL.steel);/* 디퓨저·매단 줄 */mark('덕트',(xa+xb)/2,HC-.3,z,0,1)}
   // 칸마다 주차 유도등(천장 매단 작은 등): 짧은 봉 · 차콜 몸통 · 아래로 둥근 빛(빈칸 초록·장애인 파랑) — 위에서도 색 고리가 보이게
   for(const q of STALLS){if(overRamp(q.c[0],q.c[1])||q.t==='발렛')continue;/* 발렛 칸은 직원이 세우니 빈자리 유도등 없음 */const p=[q.front[0]-q.f[0]*.35,q.front[1]-q.f[1]*.35],sd=[-q.f[1],q.f[0]];obox(p[0],p[1],sd[0],sd[1],q.wid,.06,HC-.2,.05,'#9aa0a6',{blk:false,acc:A.solid});/* 칸 앞 줄 따라 이어진 받침 레일(차례로 이어짐) */cylA(A.solid,[p[0],HC-.27,p[1]],[p[0],HC-.2,p[1]],.012,4,PAL.steel);box(p[0]-.1,p[1]-.1,p[0]+.1,p[1]+.1,HC-.36,.09,'#2b2d30',{blk:false,top:'#3a3c40'});
    const lc=q.t==='장애인'?'#6fa0ff':'#5dff98';cylA(A.glow,[p[0],HC-.36,p[1]],[p[0],HC-.43,p[1]],.1,8,lc,true);if(!OBJS['만차등'])mark('만차등',p[0],HC-.3,p[1],q.f[0],q.f[1])}
   }
   const FC=FLOORC[F.n]||PAL.greige;
   // 매단 판(양면): 판(차콜 또는 층 색) + 샴페인 금속 테 + 글자 판(아이보리). y = 판 가운데
   const hangPlate=(x,z,nx,nz,w,h,y,bgc,lines,nm)=>{hangRec(nm||'매단판',x,y,z,nx,nz,w+.03,h+.03);plate(A.solid,x,y,z,nx,nz,w+.03,h+.03,.05,PAL.champ);plate(A.solid,x,y,z,nx,nz,w,h,.07,bgc);for(const v of [-1,1])hang(x+(-nz)*v*(w/2-.1),z+nx*v*(w/2-.1),y+h/2);
    for(const s_ of [1,-1])for(const L_ of lines)LABELS.push(Object.assign({x:x+nx*.04*s_+(-nz)*(L_.du||0)*s_,z:z+nz*.04*s_+nx*(L_.du||0)*s_,y:y+(L_.dv||0),kind:'wall',nx:nx*s_,nz:nz*s_,fg:PAL.ivory,bg:L_.bg||bgc},L_))};
   for(const d of DOORS){if(d.skip||!d.dir)continue;const o=PART.get(d.a);if(!o||o.k!=='hall'||d.b!=='corridor')continue;if(SP&&ESCH.has(o.ix))continue;/* 로비 안에 트인 홀의 입구 = 로비 유리 자동문(위 로고 매단 판) — 엘리베이터 매단 판 안 닮(광수 '왜 만들었어') */const [dx,dz]=d.dir;let ux=-dz,uz=dx;if(regAt(d.p[0]+ux*.5,d.p[1]+uz*.5)!==0){ux=-ux;uz=-uz}
    const hx=d.p[0]+ux*1.0,hz=d.p[1]+uz*1.0;hangPlate(hx,hz,ux,uz,1.6,.35,2.3+.175,PAL.charcoal,[{t:'엘리베이터 '+o.core,w:1.4}],'EV홀판');plate(A.solid,hx-dx*.77,2.475,hz-dz*.77,ux,uz,.06,.35,.08,FC)}/* S4 */
   // S8 천장 구역판: 한 방향 길 꺾이는 곳(교차점) — 층 색 판, 큰 구역 글자 + 작은 층
   {const seen=[];const nearRamp=p=>(P.rampList||[]).some(r=>[r.start,r.end].some(e=>e&&Math.hypot(e[0]-p[0],e[1]-p[1])<3.5));/* 램프 입구 높이 제한봉과 안 겹치게(눈검사 B4) */for(const sg of AISLE_SEG)for(const p of sg){if(seen.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<3)||nearRamp(p))continue;seen.push(p);const zn=zoneOf(p[0],p[1]);
     const free=STALLS.filter(q=>q.zone===zn[1]&&q.t!=='발렛').length;for(const [nx,nz] of [[0,1],[1,0]]){/* 두 판을 한 점에 X자로 겹쳐 달면 서로 가림(광수 12/11) — 판마다 자기 차로 쪽으로 1.6 m 밀어 따로 닮(보는 차는 판 정면) */const okL=(x,z)=>{const k=at(x,z);return k>=0&&(code[k]===C.LANE||code[k]===C.BAND||code[k]===C.XWALK)};let q_=null;for(const off of [1.6,-1.6,1.0,-1.0]){const x=p[0]+nx*off,z=p[1]+nz*off;if(okL(x,z)&&okL(x-nz*.6,z+nx*.6)&&okL(x+nz*.6,z-nx*.6)){q_=[x,z];break}}if(!q_)continue;const px_=q_[0],pz_=q_[1];
      hangPlate(px_,pz_,nx,nz,1.2,.6,2.75,FC,[{t:zn[1],h:.36,g:1,du:-.2,dv:.02,bg:null},{t:F.n,h:.13,g:1,du:.32,dv:-.13,bg:null}],'구역판');
      if(!free)continue;/* 발렛층(손님이 안 세움) = 빈자리판 없음 */hangRec('빈자리판',px_,2.27,pz_,nx,nz,1.2,.3);plate(A.solid,px_,2.27,pz_,nx,nz,1.2,.3,.07,'#111214');for(const s_ of [1,-1]){if(PG)PG.sign({kind:'zone',zone:zn[1],x:px_,y:2.27,z:pz_,nx:nx*s_,nz:nz*s_,w:1.04,h:.26});else LABELS.push({t:'빈자리 '+free,x:px_+nx*.04*s_,z:pz_+nz*.04*s_,y:2.27,w:1.04,kind:'wall',nx:nx*s_,nz:nz*s_,fg:'#5dff8f',bg:'#111214'})}}}}/* 구역 빈자리 수 전광판 — 숫자 = dept_pguide 실제 세운 차 기준(구역마다 빈칸, 0이면 빨간 '만차'), 없으면 칸 수 */
   // S9 차로 안내판: 나가는 램프 앞
   for(const r of (P.rampList||[])){if((r.kind!=='straight'&&r.kind!=='spiral')||r.way!=='up'||r.lo!==F.n)continue;const e_=r.kind==='spiral'?r.pts.find(q=>Math.hypot(q[0]-r.start[0],q[1]-r.start[1])>3)||r.end:r.end;/* 나선: 첫 3 m 방향 */const ux=e_[0]-r.start[0],uz=e_[1]-r.start[1],ul=Math.hypot(ux,uz);const fx=-ux/ul,fz=-uz/ul;const sx=r.start[0]+fx*3,sz=r.start[1]+fz*3;if(false)hangPlate(sx,sz,fx,fz,2.4,.4,2.3+.2,'#22252a',[{t:'나가는 길',w:1.3,du:-.3,fg:'#ffffff'}],'나가는길판')/* 램프 입 '나가는 길' 판 뺌 — '출구' 판과 겹침(광수 12/12 21:43 '하나로 통일') */}/* S9: 올라가는(나가는) 램프 입구 3 m 앞, 위 화살표(도형, 양면) */
   // S13 층 큰 숫자: 복도 쪽 벽 4곳에 칠(판 없이, 층 색 글자 1.0 m)
   {for(const [mx,mz,dx,dz,t,nx,nz] of S13L){watt('층숫자벽',mx,mz,dx,dz,.9);plate(A.solid,mx+nx*(t/2+.01),.64,mz+nz*(t/2+.01),nx,nz,1.8,.96,.02,FC);LABELS.push({t:F.n,x:mx+nx*(t/2+.025),z:mz+nz*(t/2+.025),y:.64,h:.78,kind:'wall',nx,nz,fg:'#ffffff',g:1});mark('층숫자벽',mx,1.25,mz,nx,nz)/* 층 색 판 + 흰 큰 글자 */}}}
MK('천장');
  if(SP){PK.lobby(HX({STALLS}));MK('로비')}
  function markX(x){const nx=-x.uz,nz=x.ux;const hl=x.L/2+.3;/* 끝을 0.3 m 넘겨 찍음(차로 칸만 바뀜) — 격자 크기가 달라도 양쪽 띠에 꼭 닿게 */for(let v=-x.W/2;v<=x.W/2;v+=CS/2)for(let s=-hl;s<=hl;s+=CS/2){const k=at(x.x+x.ux*s+nx*v,x.z+x.uz*s+nz*v);if(k>=0&&code[k]===C.LANE&&!ramp[k]&&!yardM[k])code[k]=C.XWALK}}
  function crossCand(cp){// 줄마다 차로 칸 구간 [i0,i1]의 양끝이 서로 다른 덩어리 → 같은 끝 덩어리 짝으로 이어진 줄이 2.4 m 넘게 모이면 후보
   let best=null;for(const ax of [0,1]){const U=ax?H:W,Vn=ax?W:H;const idx=(u,v)=>ax?u*W+v:v*W+u;/* ax 0: 가로 줄(v=j) 따라 u=i */
    const runs=new Map();for(let v=0;v<Vn;v++){let u=0;while(u<U){if(code[idx(u,v)]!==C.LANE||ramp[idx(u,v)]||yardM[idx(u,v)]){u++;continue}let e=u;while(e<U&&code[idx(e,v)]===C.LANE&&!ramp[idx(e,v)]&&!yardM[idx(e,v)])e++;
      if(u>0&&e<U){const ca=cp.id[idx(u-1,v)],cb=cp.id[idx(e,v)];if(ca>0&&cb>0&&ca!==cb&&(e-u)*CS<=10){const key=Math.min(ca,cb)+','+Math.max(ca,cb)+','+u+','+e;(runs.get(key)||runs.set(key,[]).get(key)).push(v)}}u=e}}
    for(const [key,vs] of runs){vs.sort((p,q)=>p-q);let s=0;for(let k=1;k<=vs.length;k++){if(k===vs.length||vs[k]!==vs[k-1]+1){const len=k-s;if(len*CS>=2.6){const [,,u0,u1]=key.split(',').map(Number);const vm=vs[s+(len>>1)];const Lr=(u1-u0)*CS;
        const c0=ax?[cx(vm),gz0+(u0+u1)/2*CS]:[gx0+(u0+u1)/2*CS,cz(vm)];const nearEnd=((F.park&&F.park.oneway)||[]).some(sg=>sg.some(e=>Math.hypot(e[0]-c0[0],e[1]-c0[1])<7));/* 화살표 차로 끝(둘레 도로로 나가는 입구)은 건널목으로 막지 않음 — 다른 자리가 없을 때만(광수 12/12 '차로 끝 자연스럽게', 검사 ㊶) */const score=Lr+Math.abs(len*CS-2.6)*.01+(nearEnd?50:0);const ovX=XW.some(q=>xwOv(q,{x:c0[0],z:c0[1],ux:ax?0:1,uz:ax?1:0,L:Lr+.1,W:2.4}));/* 있는 건널목과 겹치는 자리 0 */if(!ovX&&(!best||score<best.score)){const um=gx0;best={x:c0[0],z:c0[1],ux:ax?0:1,uz:ax?1:0,L:Lr+.1,W:2.4,why:'보행 띠 잇기',score}}}s=k}}}}
   return best}
  // 세운 차(가벼운 인스턴스 2개: 몸체 색 + 유리·바퀴)
 }
 // 화살표 = 도형(머리 삼각형 + 몸통) — 글꼴 화살표 글자는 안 씀(폰에서 일자로 보였음, 광수 2026-12-11). 모든 바닥·벽·안내판 화살표가 이 두 함수.
 // 바닥(경사 가능): y = 숫자 또는 함수(z)→높이. 꼭짓점마다 높이를 다시 재서 경사 램프에서도 판에 딱 붙음(전엔 한 높이라 반쯤 묻혀 막대처럼 보였음)
 function arrow(x,z,dx,dz,y,s){const nx=-dz,nz=dx;const yf=typeof y==='function'?y:(()=>y),k=typeof y==='function'?.03:0;const P=(u,v)=>{const px=x+dx*u*s+nx*v*s,pz=z+dz*u*s+nz*v*s;return V3(px,yf(pz)+k,pz)};
  /* 초록 곧은 화살표(광수 12/12 13:08) — 속 꽉 찬 몸(폭 0.5 m)·머리(폭 1.4 m) + 짙은 초록 테두리 5 cm, 위·비스듬히 다 또렷하게 */const Pe=(u,v,e)=>{const q=P(u,v);q[1]-=.002;return q};const O=.05/s;
  face(A.paint,[Pe(-1.2-O,-.25-O),Pe(.3,-.25-O),Pe(.3,.25+O),Pe(-1.2-O,.25+O)],[0,1,0],COL.arrowEdge);face(A.paint,[Pe(1.0+O*1.6,0),Pe(.25-O*.6,.7+O*1.4),Pe(.25-O*.6,-.7-O*1.4)],[0,1,0],COL.arrowEdge);
  face(A.paint,[P(-1.2,-.25),P(.3,-.25),P(.3,.25),P(-1.2,.25)],[0,1,0],COL.arrow);face(A.paint,[P(1.0,0),P(.25,.7),P(.25,-.7)],[0,1,0],COL.arrow)}
 // 세운 판 위 화살표(벽·안내판): (x,y,z) 가운데, 판이 보는 쪽 (nx,nz), 판 안에서 방향 ang(0 오른쪽·90 위·180 왼쪽), 크기 h(높이 m)
 function sArrow(a,x,y,z,nx,nz,ang,h,c){const rx=nz,rz=-nx,ca=Math.cos(ang*Math.PI/180),sa=Math.sin(ang*Math.PI/180);const P=(u,v)=>{const U=(u*ca-v*sa)*h,Vv=(u*sa+v*ca)*h;return V3(x+rx*U+nx*.012,y+Vv,z+rz*U+nz*.012)};
  face(a,[P(-.5,-.13),P(.1,-.13),P(.1,.13),P(-.5,.13)],[nx,0,nz],c);face(a,[P(.5,0),P(.05,.32),P(.05,-.32)],[nx,0,nz],c)}
 // 걷는 덩어리(사람이 서는 칸: 2·5·6·7·8) 번호
 function comps(){const id=new Int32Array(N);let n=0;const q=new Int32Array(N);const sizes=[0];for(let k=0;k<N;k++){if(id[k]||!walkC(code[k]))continue;n++;let h=0,t=0;q[t++]=k;id[k]=n;let sz=0;
   while(h<t){const c=q[h++];sz++;const i=c%W,j=(c/W)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!id[nk]&&walkC(code[nk])&&!blk[nk]){id[nk]=n;q[t++]=nk}}}sizes.push(sz)}
  // 아주 작은 덩어리(벽 틈 몇 칸)는 따로 셈
  return{id,n:sizes.filter(s=>s*CS*CS>.75).length,sizes}}
 // ---------- 막힘 반영 ----------
 const TRAP=[];const code0=code.slice();
 if(F.n==='B1'){
  const FX=G.DEPT_B1FIRE||(typeof require==='function'?require('./dept_b1fire.js'):null);
  if(FX&&FX.ON)FX.fitments18(HX({fvW,fvC,fvEnd}));
 }
 for(let k=0;k<N;k++)if(blk[k]&&code[k]!==C.NONE)code[k]=C.BLK;
 /* 검사(광수 12/13 10:31 ⑤ '가운데서 다 막으면 뒤에는 못 들어가겠지? 생각 좀 하자'): 가구(막힘) 때문에 문·통로에서 못 가게 된 바닥 = 갇힌 바닥. 평면만으로는 갈 수 있던 칸이 가구를 놓은 뒤 못 가면 그 조각을 TRAP에 — dept_check '가구 뒤 갇힌 바닥 0'. 트인 방(매장)·복도는 한 덩어리로 봄 */
 {const grp=k=>{const r=reg[k];if(r<0)return -9;return (r===0||REG[r].open)?-1:r};const comp=(cd)=>{const lab=new Int32Array(N).fill(-1),q=new Int32Array(N),info=[];for(let k=0;k<N;k++){if(lab[k]>=0||reg[k]<0||cd[k]===C.BLK||cd[k]===C.NONE)continue;const g=grp(k);let h=0,t=0;q[t++]=k;lab[k]=info.length;while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(lab[nk]<0&&reg[nk]>=0&&grp(nk)===g&&cd[nk]!==C.BLK&&cd[nk]!==C.NONE){lab[nk]=info.length;q[t++]=nk}}}
   let door=false;const ids=g===-1?null:REG[g].id;for(const d of DOORS){if(d.skip&&!/열린 경계/.test(d.skip))continue;if(g!==-1&&d.a!==ids&&d.b!==ids)continue;for(let m=0;m<t&&!door;m+=1){const c=q[m];if(Math.abs(cx(c%W)-d.p[0])<.8&&Math.abs(cz((c/W)|0)-d.p[1])<.8)door=true}if(door)break}info.push({g,n:t,door,k0:k})}
   /* 트인 덩어리: 가장 큰 조각도 들어가는 곳 */let big=-1;for(let i=0;i<info.length;i++)if(info[i].g===-1&&(big<0||info[i].n>info[big].n))big=i;if(big>=0)info[big].door=true;return{lab,info}};
  const A=comp(code0),B=comp(code);const cnt=new Map(),tr=new Uint8Array(N);for(let k=0;k<N;k++){const lb=B.lab[k];if(lb<0||B.info[lb].door)continue;const la=A.lab[k];if(la<0||!A.info[la].door)continue;cnt.set(lb,(cnt.get(lb)||0)+1);tr[k]=1}
  /* 사람이 설 만한 폭(0.5 m 네모)이 있는 조각만 — 가구와 벽 사이 0.25 m 틈 줄은 뺌 */const sq=Math.max(1,Math.round(.5/CS)),wide=new Map();for(let k=0;k<N;k++){if(!tr[k])continue;const i=k%W,j=(k/W)|0;if(i+sq>W||j+sq>H)continue;let ok=true;for(let a=0;a<sq&&ok;a++)for(let b=0;b<sq&&ok;b++){const kk=(j+b)*W+i+a;if(!tr[kk]||B.lab[kk]!==B.lab[k])ok=false}if(ok)wide.set(B.lab[k],1)}
  for(const [lb,c] of cnt){const a=c*CS*CS;if(a<.5||!wide.get(lb))continue;const k0=B.info[lb].k0,g=B.info[lb].g;TRAP.push({room:g===-1?'매장·복도':(REG[g].id+' '+(REG[g].n||'')),x:+cx(k0%W).toFixed(1),z:+cz((k0/W)|0).toFixed(1),a:+a.toFixed(1)})}}
 // 문이 하나도 안 닿는 방 조각(평면 곡선 탓에 꼭짓점 하나로만 붙은 곳 등) = 못 들어가는 곳 → 막힘
 const DEAD=[];{const seen=new Uint8Array(N),q=new Int32Array(N);for(let k=0;k<N;k++){const r=reg[k];if(seen[k]||r<1||REG[r].open||code[k]===C.BLK||code[k]===C.NONE)continue;let h=0,t=0;q[t++]=k;seen[k]=1;
   while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!seen[nk]&&reg[nk]===r&&code[nk]!==C.BLK){seen[nk]=1;q[t++]=nk}}}
   const o=REG[r];const ds=DOORS.filter(d=>(!d.skip||/열린 경계/.test(d.skip))&&(d.a===o.id||d.b===o.id));/* 트인 경계(벽 없음)도 들어가는 길 */let hit=false;for(const d of ds){for(let m=0;m<t&&!hit;m++){const c=q[m];if(Math.hypot(cx(c%W)-d.p[0],cz((c/W)|0)-d.p[1])<.8)hit=true}if(hit)break}
   if(!hit){for(let m=0;m<t;m++)code[q[m]]=C.BLK;DEAD.push((o.n||o.id)+' '+(t*CS*CS).toFixed(1)+'㎡')}}}
 // 주차장(열린 방) 안 사람 길 조각이 차로·보행 띠·건널목에 안 닿으면(칸 줄 끝 모서리 구석) 막힘 — 사람·차 안 감
 if(park){const seen=new Uint8Array(N),q=new Int32Array(N);for(let k=0;k<N;k++){const r=reg[k];if(seen[k]||r<1||!REG[r].open||code[k]!==C.WALK)continue;let h=0,t=0,touch=false;q[t++]=k;seen[k]=1;
   while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;const cc=code[nk];if(cc===C.LANE||cc===C.BAND||cc===C.XWALK||cc===C.LINK||(reg[nk]!==r&&cc===C.WALK))touch=true;if(!seen[nk]&&reg[nk]===r&&cc===C.WALK){seen[nk]=1;q[t++]=nk}}}
   if(!touch){for(let m=0;m<t;m++)code[q[m]]=C.BLK;DEAD.push((REG[r].n||REG[r].id)+' 구석 '+(t*CS*CS).toFixed(1)+'㎡')}}}
 /* 더 붙는 모듈(지하1층 뒤 마감 dept_b1back.js · 공용 조명 dept_light.js 등): 파일이 G.DEPT_EXTRA에 스스로 등록 — is(F)면 build(H). node(검사)에선 아래 목록을 require */
 {if(typeof require==='function'){for(const f_ of ['./dept_b1back.js','./dept_light.js']){try{require(f_)}catch(e){}}}for(const m of (G.DEPT_EXTRA||[])){try{if(m.is&&m.is(F))m.build(HX({nav3d,AO,P:F.park,CEILNET,PROTECT:PROTECT_OUT,YARDS,STALLS:park?STALLS_OUT:[],BUMPS:BUMPS_OUT,FURN:(PK&&PK.FURN&&PK.FURN[F.n])||[],PROPS:(PK&&PK.PROPS&&PK.PROPS[F.n])||[],overRamp:park?((x,z)=>Object.values(F.park.ramps||{}).some(pg=>pip(pg,x,z))):null}))}catch(e){if(typeof console!=='undefined')console.warn('dept extra',e)}}}
 // ---------- 3D 묶음 ----------
 let group=null;const stat={};
 {const FX=G.DEPT_B1FIRE||(typeof require==='function'?(()=>{try{return require('./dept_b1fire.js')}catch(e){return null}})():null);if(FX&&FX.draw&&F.kind==='식품관'){FX.draw(HX());MK('바닥표시')}}/* 셔터 바닥 노랑·검정 띠 = 바닥 표시 구역(⑬) *//* 지하 1층 방화구획(dept_b1fire.js — 셔터·방화문 공용 부품) */
 if(nav3d){group=new T.Group();group.name='dept_'+F.n;const M=mats(T);
  if(fvW&&G.FLOORVIEW&&G.FLOORVIEW.wallTag)stat.fvTag=G.FLOORVIEW.wallTag(A,FVR,FVS,WALLH,['solid','glow','fine','fineG','metal','mep']);/* 벽 보기: 벽·붙은 표지 꼭짓점 값(fvw) */
  /* 12/12 공용 물건 직원 B(B1 삼각형 예산) + 12/13 조명계획 2판(광수 14:11 원칙): M.glow는 cutDown에서 제외해 아래 보는 실제 천장 빛 면이 돌려 볼 때 보이게(그리기 +0) */
  const DOWNCUT=new Set([M.solid,M.metal,M.mep,M.glass]);const cutDown=(a,m)=>{if(!DOWNCUT.has(m)||!a.p.length)return a;const n=a.n,keep=[];for(let t=0;t<n.length/9;t++){const o=t*9;if(n[o+1]<-.97&&n[o+4]<-.97&&n[o+7]<-.97)continue;keep.push(t)}if(keep.length*9===n.length)return a;const pick=(arr,k)=>{if(!arr||!arr.length)return arr;const out=new Array(keep.length*k*3);let j=0;for(const t of keep)for(let q=0;q<k*3;q++)out[j++]=arr[t*k*3+q];return out};return{p:pick(a.p,3),n:pick(a.n,3),c:pick(a.c,3),w:a.w?pick(a.w,1):a.w,ti:pick(a.ti,1),u:pick(a.u,2)}};
  /* 12/12 폰 렉 ③(팀장): 큰 묶음(solid·fine)은 층을 4구역(가운데 기준 2×2) + 큰 면 한 덩이로 나눠 메시 5개 — 화면 밖 구역은 three.js 시야 자르기(frustumCulled)로 안 그림. 그리기 +8, 모양·속성(fvw 벽 보기)·이름 그대로 */
  const split4=a=>{const n=a.p.length/9;if(n<2000)return[a];let sx=0,sz=0;for(let t=0;t<n;t++){sx+=a.p[t*9]+a.p[t*9+3]+a.p[t*9+6];sz+=a.p[t*9+2]+a.p[t*9+5]+a.p[t*9+8]}const mx=sx/(3*n),mz=sz/(3*n);const B=[[],[],[],[],[]];for(let t=0;t<n;t++){const o=t*9,X=[a.p[o],a.p[o+3],a.p[o+6]],Z=[a.p[o+2],a.p[o+5],a.p[o+8]];if(Math.max(...X)-Math.min(...X)>6||Math.max(...Z)-Math.min(...Z)>6){B[4].push(t);continue}/* 6 m 넘는 큰 면(바닥판·긴 벽)은 따로 한 덩이 — 구역 상자가 층 전체로 커지지 않게 */const cx=(X[0]+X[1]+X[2])/3,cz=(Z[0]+Z[1]+Z[2])/3;B[(cx<mx?0:1)+(cz<mz?0:2)].push(t)}
   return B.filter(k=>k.length).map(keep=>{const pick=(arr,k)=>{if(!arr||!arr.length)return arr;const out=new Array(keep.length*k*3);let j=0;for(const t of keep)for(let q=0;q<k*3;q++)out[j++]=arr[t*k*3+q];return out};return{p:pick(a.p,3),n:pick(a.n,3),c:pick(a.c,3),w:a.w?pick(a.w,1):a.w,ti:pick(a.ti,1),u:pick(a.u,2)}})};
  const mkS=(a0,m,nm)=>{const a=cutDown(a0,m);let first=null;for(const part of split4(a)){const o=mk1(part,m);if(!o)continue;if(nm)o.name=nm;first=first||o}return first};
  const mk=(a0,m,ro)=>mk1(cutDown(a0,m),m,ro);
  const mk1=(a,m,ro)=>{if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));if(a.w)g.setAttribute('fvw',new T.Float32BufferAttribute(a.w,1));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));if((m===M.solid||m===M.paint)&&a.ti&&a.ti.length){g.setAttribute('tid',new T.Float32BufferAttribute(a.ti,1));if(a.u&&a.u.length)g.setAttribute('tuv',new T.Float32BufferAttribute(a.u,2))}g.computeBoundingSphere();const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.updateMatrix();if(ro)o.renderOrder=ro;group.add(o);return o};
  /* 바닥 칠 겹(바닥판 < 칸 칠 < 띠 < 선 < 표시)을 높이 순서로 그림: 기울기 기반 polygonOffset(factor)을 쓰면 비스듬히 볼 때 겹 순서가 바뀌어 아래 겹이 위를 덮었음(광수 12/11 '장애인 칸·그림이 위에서만 보임') — 높이 오름차순 + LessEqual이면 각도와 상관없이 위 겹이 이김 */
  {const a=A.paint,n=a.p.length/9;if(n>1){const ord=[...Array(n).keys()].sort((i,j)=>Math.max(a.p[i*9+1],a.p[i*9+4],a.p[i*9+7])-Math.max(a.p[j*9+1],a.p[j*9+4],a.p[j*9+7])||i-j);const re=(arr,k)=>{if(!arr||!arr.length)return arr;const out=new Array(arr.length);let o=0;for(const t of ord){for(let q=0;q<3*k;q++)out[o++]=arr[t*3*k+q]}return out};a.p=re(a.p,3);a.n=re(a.n,3);a.c=re(a.c,3);if(a.w)a.w=re(a.w,1);if(a.ti&&a.ti.length)a.ti=re(a.ti,1);if(a.u&&a.u.length)a.u=re(a.u,2)}}
  const ms=mkS(A.solid,M.solid),mp=mk(A.paint,M.paint,1);mk(A.glow,M.glow);const me=mk(A.mep,M.mep,2);{const f1=mkS(A.fine,M.solid,'fine'),f2=mk(A.fineG,M.glow);if(f2)f2.name='fine';const mm=mk(A.metal,M.metal);if(mm)mm.name='metal';const gg=mk(A.glassA,M.glass,2);if(gg)gg.name='glass'}
  /* 그 층 볼 때만 그림자(시뮬 해 그림자를 그대로 씀 — 카메라 가까이 18~60 m만): 벽·기둥·설비가 바닥에 그림자 *//* 진짜 그림자맵은 끔(폰 속도) — 대신 해 방향 가짜 그림자(shQ)·AO 띠 */
  const mk4=(a,m,ro)=>{if(!a.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,4));g.computeBoundingSphere();const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.updateMatrix();o.renderOrder=ro;group.add(o)};
  mk4(AO,M.ao,1.5);mk4(PO,M.pool,1.6);
  if(PKU||ESCF)PK.finish(T,group,M);if(PG)PG.finish(T,group);/* 칸 유도등(InstancedMesh)·안내판 글씨 */
  if(FD&&FD.finish)FD.finish(T,group,M);/* 식품관 상품 줄 그림 한 장 = 한 그리기 */
  let tri=0,calls=0;group.traverse(o=>{if(!o.isMesh)return;calls++;const c=o.geometry.attributes.position.count/3;tri+=o.isInstancedMesh?c*o.count:c});stat.tris=Math.round(tri);stat.calls=calls}
 // 차가 실제로 갈 수 있는 곳(drive): 1 = 차로 전체(복도·램프 — 보행 띠·건널목은 칠한 선이라 막힘 아님, 차가 돌 때 6 m 다 씀), 2 = 주차 칸. 차는 사람 우선(띠·건널목 위 사람 있으면 섬)
 const drive=new Uint8Array(N);if(park)for(let k=0;k<N;k++){if(code[k]===C.BLK||code[k]===C.NONE)continue;if(reg[k]===0||ramp[k])drive[k]=1;else if(code[k]===C.STALL)drive[k]=2}
 const nav={plateParts:(F.plate||[]).length,wc:JSON.parse(JSON.stringify(WCSTAT)),zebraBad:ZBAD,trap:TRAP,F:F.n,y:F.y,h:F.h,x0:gx0,z0:gz0,cs:CS,W,H,code,sid,reg,drive,yards:YARDS.map(y=>({pg:y.pg,R:y.R})),ceil:CEILNET,arrowL:ARROWL,wcin:WCIN,doorhw:DOORHW,stalls:park?STALLS_OUT:[],REG:REG.map(o=>({t:o.t,id:o.id,n:o.n,c:o.c,k:o.k,staff:o.staff,nw:o.r&&o.r.nw?1:0})),links:LINKS,spots:SPOTS,doors:DOORS.map(d=>({a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,skip:d.skip||'',dir:d.dir||null,ow:d.openWay?1:0,lobby:d._lobby?Object.assign({},d._lobby):null/* AI 움직임(dept_ai_core FloorSpec): 로비 자동문·전실 자료 — 12/14 */})),walls:WSEG.length,doorShift:DSHIFT,wfill:JFILL.map(f=>f.pts.map(q=>q.map(v=>+v.toFixed(3)))),wseg:WSEG.map(w=>w.map(v=>+(+v).toFixed(3))),escRail:ESCRAIL.map(q=>[+(q.a[0]+q.dx*q.u0).toFixed(3),+(q.a[1]+q.dz*q.u0).toFixed(3),+(q.a[0]+q.dx*q.u1).toFixed(3),+(q.a[1]+q.dz*q.u1).toFixed(3)]),dead:DEAD,arrows:ARROWS,bandEnds:BAND_ENDS,paint:(()=>{const o={};for(const [h,x,z] of PAINTLOG){const i=Math.floor((x-gx0)/CS),j=Math.floor((z-gz0)/CS);if(i<0||j<0||i>=W||j>=H)continue;const c=code[j*W+i];if(c!==C.LANE&&c!==C.BAND&&c!==C.XWALK)continue;const k=(typeof h==='string'?h:'?').toUpperCase()+'|'+c;o[k]=(o[k]||0)+1}return o})(),bandQ:BANDQ_OUT,bypass:BYPR_OUT,objs:OBJS,exitDir:EXDIR_OUT,watt:WATT,hangs:HANGS,xw:park?XW_OUT:[],zebras:ZEBRA,xwDoor:park?XWDOOR_OUT:[],xwSites:park?XSITES_OUT:[],lobbySeats:LOBBY_SEATS,noEntry:park?NOENT_OUT:[],bumps:BUMPS_OUT,protect:PROTECT_OUT,valet2:VALET2,street:(IS1F&&L1.STREET)?L1.STREET.slice():[],blocks:BLOCKS_OUT,nodes:NODES_OUT,rampX:RAMPX_OUT.map(r=>({x0:+(r.x0!=null?r.x0:r.x).toFixed(3),z0:+(r.z0!=null?r.z0:r.z).toFixed(3),back:r.back||0,x:+r.x.toFixed(2),z:+r.z.toFixed(2),ux:r.ux,uz:r.uz,side:r.side,ext:+r.ext.toFixed(2),done:!!r.done,look:r.look,noCross:!!r.noCross}))};
 SECC['나머지']=[...CUR];stat.colors=SECC;stat.finish=Object.fromEntries(Object.entries(FINC).map(([k,v])=>[k,[...v]]));stat.area=CAREA;stat.floorColor=FLOORC[F.n]||PAL.greige;stat.glow=[...GLOWC];stat.kind=F.kind||'';stat.mk=MKS;stat.ms=+(((typeof performance!=='undefined'?performance:Date).now()-t0)).toFixed(1);stat.labels=LABELS.length;stat.walls=WSEG.length;
 return{group,nav,labels:LABELS,stat,fvw:fvW?FVS:null}}
// 재질(THREE마다 한 번): 안개 안 씀·그림자 없음(jyp.js와 같음)
function mats(T){if(T.__deptM)return T.__deptM;const L=o=>new T.MeshStandardMaterial(Object.assign({fog:false,roughness:.78,metalness:.04,envMapIntensity:.3},o));/* 2026-12-11 3차: Lambert → Standard(JYP 렌더 재질 값 참고) */
 const LB=o=>new T.MeshLambertMaterial(Object.assign({fog:false},o));/* 넓은 면(벽·바닥)은 Lambert — Standard는 폰에서 화면 전체 픽셀 계산이 무거움(실측 프레임 +40 ms) */
 T.__deptM={solid:LB({vertexColors:true}),paint:LB({vertexColors:true,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2})/* factor 0: 각도 따라 바뀌지 않게(겹 순서는 그리는 순서) *//* 바닥 칠: 에폭시(반들, 환경 반사) — 그림자 받음 */,
  glass:new T.MeshStandardMaterial({vertexColors:true,fog:false,transparent:true,opacity:.44,roughness:.08,metalness:.14,envMapIntensity:2.25,depthWrite:false,name:'glass'})/* 2차 재작업 2단계: 실제 CubeCamera+PMREM 환경 반사 강화유리 */,metal:new T.MeshStandardMaterial({vertexColors:true,fog:false,metalness:.66,roughness:.24,envMapIntensity:2.15})/* 스테인리스·샴페인 금속 실제 환경 반사 보강 */,glow:new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false})/* 빛나는 것은 톤매핑 안 받게(더 밝게) */,ao:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false}),pool:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})/* 조명·표시등: 빛 안 받고 제 색 */,mep:LB({vertexColors:true})/* Standard → Lambert(실측 −7 ms) *//* 천장 설비(금속): 가늘게 그려 불투명(반투명은 겹쳐 그리기가 많아 폰에서 느림) *//* 천장 설비·유리 */};if(G.DEPT_MAT&&G.DEPT_MAT.patch)G.DEPT_MAT.patch(T,T.__deptM);return T.__deptM}

// ================= 검사(층마다 통과해야 올림) =================
// 반지름 r(미터) 원이 지나갈 수 있는 칸 = 막힘·차로·주차칸·바닥 밖까지 거리 ≥ r. 검사는 0.1 m 고운 격자로(checkFloor): 손님 0.85(폭 1.8 m, 격자 오차 0.1 m 안), 직원 방 0.55(설비 둘레 1.2 m).
// checkFloor(T,F): 시뮬 격자(0.25 m)로 만든 건널목을 그대로 넘겨 0.1 m로 다시 만들어 검사(같은 배치).
function checkFloor(T,F){const a=build(T,F,{navOnly:true});const b=build(T,F,{navOnly:true,cs:.1,xw:a.nav.xw,xwDoor:a.nav.xwDoor,rampX:a.nav.rampX});const c=check(b.nav);c.fine=b.nav;c.coarse=a.nav;return c}
function check(nav){const {W,H,code,sid,cs}=nav,N=W*H;const out=[];const add=(name,ok,detail)=>out.push({name,ok,detail});
 {/* 화장실(광수 12/13 10:51 안여닫이 · 11:47 'A로 해'): 칸 문이 안쪽으로 열려도 변기와 안 닿음(경첩~변기 둘레 − 문 폭 > 0) + 법 제7조 손님 화장실 여자 칸 ≥ 남자 칸 + 소변기(층 전체, 방으로 된 여자 화장실(추가) 포함) — 어기면 X */
  const wc=Object.entries(nav.wc||{}),bad=[];let f=0,m=0,u=0;for(const [id,r] of wc){if(r.doorClear!=null&&r.doorClear<=0)bad.push(id+' 문↔변기 '+r.doorClear);if(r.guest){if(r.sex==='f')f+=r.stall;else if(r.sex==='m'){m+=r.stall;u+=r.uri}}}
  if(f<m+u)bad.push(`법 제7조 여자 칸 ${f} < 남자 칸 ${m} + 소변기 ${u}`);
  if(wc.length)add('화장실 칸 문 안여닫이(변기와 안 닿음) · 법 제7조 여자 칸 ≥ 남자 칸 + 소변기',!bad.length,bad.length?bad.slice(0,6).join(' / '):`손님 화장실 여 칸 ${f} ≥ 남 칸 ${m} + 소변기 ${u}`)}
 const guest=c=>c===2||c===6||c===7||c===8,staffw=c=>guest(c)||c===5;
 const edt=pass=>{// 정확한 유클리드 거리(칸 단위 제곱) — Felzenszwalb
  const INF=1e12,f=new Float64Array(Math.max(W,H)),d=new Float64Array(N);for(let k=0;k<N;k++)d[k]=pass(code[k])?INF:0;
  const dt=(n)=>{const v=new Int32Array(n),z=new Float64Array(n+1),o=new Float64Array(n);let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{const p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);if(s<=z[k])k--;else break}while(k>=0);k++;v[k]=q;z[k]=s;z[k+1]=INF}
   k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];o[q]=(q-p)*(q-p)+f[p]}return o};
  for(let i=0;i<W;i++){for(let j=0;j<H;j++)f[j]=d[j*W+i];const o=dt(H);for(let j=0;j<H;j++)d[j*W+i]=o[j]}
  for(let j=0;j<H;j++){for(let i=0;i<W;i++)f[i]=d[j*W+i];const o=dt(W);for(let i=0;i<W;i++)d[j*W+i]=o[i]}
  const r=new Float32Array(N);for(let k=0;k<N;k++)r[k]=Math.sqrt(d[k])*cs-cs/2;return r};
 const dG=edt(guest),dS=edt(staffw);
 const flood=(seedOk,ok)=>{const id=new Int32Array(N);let n=0;const q=new Int32Array(N);const sz=[0];for(let k=0;k<N;k++){if(id[k]||!seedOk(k))continue;n++;let h=0,t=0;q[t++]=k;id[k]=n;let s=0;while(h<t){const c=q[h++];s++;const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!id[nk]&&ok(nk)){id[nk]=n;q[t++]=nk}}}sz.push(s)}return{id,sz,n}};
 const RG=nav.cs<.2?.85:.75,RS=nav.cs<.2?.55:.45;const gC=k=>dG[k]>=RG,sC=k=>dS[k]>=RS;
 const G1=flood(gC,gC);let main=1;for(let i=1;i<G1.sz.length;i++)if(G1.sz[i]>G1.sz[main])main=i;
 const S1=flood(sC,sC);let smain=0;{const cnt=new Map();for(let k=0;k<N;k++)if(G1.id[k]===main&&S1.id[k])cnt.set(S1.id[k],(cnt.get(S1.id[k])||0)+1);let b=0;for(const [k,v] of cnt)if(v>b){b=v;smain=k}}
 const kAt=(x,z)=>{const i=Math.floor((x-nav.x0)/cs),j=Math.floor((z-nav.z0)/cs);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 const near=(p,r,fn)=>{for(let dz=-r;dz<=r+1e-6;dz+=cs/2)for(let dx=-r;dx<=r+1e-6;dx+=cs/2){const k=kAt(p[0]+dx,p[1]+dz);if(k>=0&&fn(k))return true}return false};
 /* 12/14 소장클로드: 바닥판이 갈린 층(12층 아치)은 150㎡ 넘고 피난계단 2곳 이상 닿는 덩어리를 모두 '큰 길'로 봄 — 그 밖의 층은 전과 같음 */const MAINS=new Set([main]),SMAINS=new Set([smain]);if((nav.plateParts||0)>1){const st=new Map();for(const sp of nav.spots){if(!/계단참/.test(sp.n||''))continue;const core=String(sp.n).split('.')[0];near(sp.p,3,k=>{const g=G1.id[k];if(g){if(!st.has(g))st.set(g,new Set());st.get(g).add(core)}return false})}for(let i=1;i<G1.sz.length;i++)if(G1.sz[i]*cs*cs>150&&(st.get(i)||new Set()).size>=2){MAINS.add(i);const cnt=new Map();for(let k=0;k<N;k++)if(G1.id[k]===i&&S1.id[k])cnt.set(S1.id[k],(cnt.get(S1.id[k])||0)+1);let b=0,bi=0;for(const [k,v] of cnt)if(v>b){b=v;bi=k}if(bi)SMAINS.add(bi)}}
 // 1) 문마다 사람 길(손님 1.8 m / 직원·카드 1.2 m)로 큰 길에 이어짐
 {const bad=[];const RID=new Map(nav.REG.map(o=>[o.id,o]));const stf=id=>{const o=RID.get(id);return !!o&&(o.staff||(o.k==='ev'&&/화물/.test(o.n)))};/* 직원 방·화물 EV 문은 직원 폭(1.2 m)으로 */
  for(const d of nav.doors){if(d.skip)continue;const staff=d.kind==='card'||stf(d.a)||stf(d.b);let ok=staff?near(d.p,RS+.3,k=>SMAINS.has(S1.id[k])):near(d.p,RG+.3,k=>MAINS.has(G1.id[k]));if(!ok&&!staff&&(d.a==='outside'||d.b==='outside')){/* 길가 매장 바깥 문(팀장 12/12): 손님 폭(1.8 m)으로 매장 안 넓은 데까지 이어지면 통과 */const ri=nav.REG.findIndex(o=>o.id===(d.a==='outside'?d.b:d.a));if(ri>=0&&(nav.street||[]).includes(nav.REG[ri].n)){const cs_=new Set();near(d.p,RG+.3,k=>{if(G1.id[k])cs_.add(G1.id[k]);return false});let m=0;for(let k=0;k<N&&m<400;k++)if(nav.reg[k]===ri&&cs_.has(G1.id[k]))m++;ok=m>=400}}if(!ok)bad.push((staff?'[직원] ':'')+d.a+'↔'+d.b+' @'+d.p.map(v=>v.toFixed(1)).join(','))}
  add('문 → 사람 길 이어짐(손님 1.8 m·직원 1.2 m 폭)',!bad.length,bad.length?bad.slice(0,12).join(' / ')+(bad.length>12?' …외 '+(bad.length-12):''):nav.doors.filter(d=>!d.skip).length+'개 문 모두')}
 // 2) 방 안까지(사람이 쓰는 방·코어 홀·화장실·부속실)
 {const bad=[],STREETOK=[];nav.REG.forEach((o,ix)=>{if(o.t==='corr'||o.c==='parking'||o.nw/* 사람 안 가는 방(샤프트·램프 띠·코어 설비 공간) */||['ev','stair','shaft','esc'].includes(o.k)||o.c==='void')return;let ok=false;let want=o.staff?(k=>SMAINS.has(S1.id[k])):(k=>MAINS.has(G1.id[k])||SMAINS.has(S1.id[k]));
   if((nav.street||[]).includes(o.n)){/* 길가 매장(본계정 팀장 12/12 20:34 — 공원 쪽 보도로만 들어가는 거리 매장): 자기 바깥 문 앞 보도와 이어지면 통과 */const cs_=new Set();for(const d of nav.doors){if(d.skip||!((d.a===o.id&&d.b==='outside')||(d.b===o.id&&d.a==='outside')))continue;near(d.p,RG+.3,k=>{if(G1.id[k])cs_.add(G1.id[k]);return false})}want=k=>cs_.has(G1.id[k]);STREETOK.push(o.n)}
   for(let k=0;k<N&&!ok;k++)if(nav.reg[k]===ix&&want(k))ok=true;if(!ok)bad.push(o.n||o.id)});add('방 안까지 사람 길',!bad.length,(bad.join(', ')||'모두')+(STREETOK.length?' (길가 매장 예외 — 바깥 문으로만: '+STREETOK.join(', ')+', 팀장 12/12)':''))}
 // 3) 서는 곳(문·계단참·승강기·주차 칸 가운데)이 막힘 위 아님
 {const bad=[];for(const s of nav.spots){const k=kAt(s.p[0],s.p[1]);if(k<0||code[k]===1||code[k]===0)bad.push(s.n)}add('서는 곳이 막힘 칸 위 아님',!bad.length,bad.join(', ')||nav.spots.length+'곳')}
 // 4) 주차 칸마다 보행 띠(7)·건널목(8)에 바로 닿음(자기 칸 안으로만 걸어서)
 {const ns=nav.spots.filter(s=>s.stall).length;const bad=[];if(ns){const touch=new Uint8Array(ns+1);for(let k=0;k<N;k++){const s=sid[k];if(!s||code[k]!==4)continue;const i=k%W,j=(k/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const c=code[nj*W+ni];if(c===7||c===8)touch[s]=1}}
   for(let s=1;s<=ns;s++)if(!touch[s])bad.push(s)}add('주차 칸마다 보행 띠에 닿음',!bad.length,ns?(bad.length?'안 닿는 칸 '+bad.join(','):ns+'칸 모두'):'주차 없음')}
 // 5) 걷는 곳이 한 덩어리(차로를 건널목 말고는 안 건너고도 모두 이어짐)
 {const W1=flood(k=>staffw(code[k]),k=>staffw(code[k]));const big0=W1.sz.map((s,i)=>[s,i]).filter(a=>a[1]>0&&a[0]*cs*cs>.75);/* 길가 매장(팀장 12/12)만으로 된 덩어리는 따로 셈(바깥 보도로 들어감) */const STR=new Set((nav.street||[]).map(n=>nav.REG.findIndex(o=>o.n===n)).filter(i=>i>=0));const sc=new Map();if(STR.size)for(let k=0;k<N;k++){const i=W1.id[k];if(!i)continue;const c=sc.get(i)||[0,0];c[0]++;if(STR.has(nav.reg[k]))c[1]++;sc.set(i,c)}const strB=big0.filter(a=>{const c=sc.get(a[1]);return c&&c[1]>=c[0]*.8});const big=big0.filter(a=>!strB.includes(a));const cen=new Map();for(let k=0;k<N;k++){const i=W1.id[k];if(!i)continue;const c=cen.get(i)||[0,0,0];c[0]+=k%W;c[1]+=(k/W)|0;c[2]++;cen.set(i,c)}const at_=i=>{const c=cen.get(i);return '('+(nav.x0+(c[0]/c[2]+.5)*cs).toFixed(1)+','+(nav.z0+(c[1]/c[2]+.5)*cs).toFixed(1)+')'};
  /* 12/14 소장클로드(광수 '지금 해. 11층'): 바닥판이 아예 둘로 나뉜 층(12층 = 아치로 서·동이 갈림)은 덩어리마다 피난계단 2곳 이상 닿으면 통과(따로 떨어진 두 동처럼 — 2방향 피난) */const stairsIn=a=>{const S=new Set();for(const sp of nav.spots){if(!/계단참/.test(sp.n||''))continue;let hit=false;near(sp.p,3,k=>{if(W1.id[k]===a[1]){hit=true;return true}return false});if(hit)S.add(String(sp.n).split('.')[0])}return S.size};const splitOK=big.length>1&&(nav.plateParts||0)>1&&big.every(a=>stairsIn(a)>=2);
  add('걷는 곳 한 덩어리',big.length<=1||splitOK,(big.length<=1?'1덩어리':(splitOK?'바닥판이 갈린 층 — 덩어리마다 계단 2곳 이상, ':'')+big.length+'덩어리: '+big.map(a=>(a[0]*cs*cs).toFixed(1)+'㎡'+at_(a[1])).join(', '))+(strB.length?' (길가 매장 따로 '+strB.map(a=>(a[0]*cs*cs).toFixed(1)+'㎡').join(', ')+' — 팀장 12/12 예외)':''))}
 // 6) 보행 띠·사람 길 가장 좁은 곳(정보)
 {let mn=9;for(let k=0;k<N;k++)if(G1.id[k]===main)mn=Math.min(mn,dG[k]);add('큰 길 최소 반폭(정보)',true,(mn*2).toFixed(2)+' m 이상 원이 지나감')}
 // 7) 주차 칸 크기(나중에 맵 끝에서 들어온 차가 들어갈 자리): 폭 2.5 m(확장 2.6) 이상·깊이 5.0 m 이상, 차가 쓸 깊이(충전기 빼고) 4.7 m 이상, 칸 안에 막힘(기둥·충전기) 없음
 if(nav.stalls&&nav.stalls.length){const bad=[];for(const q of nav.stalls){const sd=[-q.f[1],q.f[0]];const KC=q.t==='경차'||(q.t==='발렛'&&q.depth<5.25)/* 지하2층 발렛 경차 칸(광수 12/13 06:44 빗금 칸 → 주차) */;/* 빈 바닥 경차 칸(회의 12/12 ②): 법 경형 2.0×3.6 이상 */if(q.wid<(KC?2.0:2.45))bad.push(q.num+' 폭 '+q.wid.toFixed(2));if(q.depth<(KC?3.58:4.95))bad.push(q.num+' 깊이 '+q.depth.toFixed(2));if(q.free<(KC?3.4:4.7))bad.push(q.num+' 쓸 깊이 '+q.free.toFixed(2));
   let hit=0;for(let a=-.48;a<=.48;a+=.06)for(let b=-.44;b<=.44;b+=.11){const dd=q.depth*a;if(dd<-q.depth/2+(q.depth-q.free)+.02)continue;const x=q.c[0]+q.f[0]*dd+sd[0]*q.wid*b,z=q.c[1]+q.f[1]*dd+sd[1]*q.wid*b;const k=kAt(x,z);if(k>=0&&code[k]===1)hit++}if(hit)bad.push(q.num+' 칸 안 막힘')}
  add('주차 칸 크기(폭·깊이·칸 안 빈자리)',!bad.length,bad.length?bad.slice(0,10).join(', '):nav.stalls.length+'칸 모두')}
 // ㊳ 보행 띠 칠 조각끼리 겹침 0(광수 12/12 06:41 '길 끝에도 왜 겹치게 마무리') — 띠 몸통(모서리 늘림 빼고)끼리 0.3 ㎡ 넘게 겹치면 X
 {const B=(nav.bandQ||[]).filter(q=>!q[8]&&(Math.abs(q[2])<1e-3||Math.abs(q[3])<1e-3)).map(q=>{const [x,z,dx,dz,L,Wd,nx,nz,,e0,e1]=q;const Lc=L-(e0||0)-(e1||0),cu=((e0||0)-(e1||0))/2;const cx=x+dx*cu,cz=z+dz*cu;const hx=Math.abs(dx)*Lc/2+Math.abs(nx)*Wd/2,hz=Math.abs(dz)*Lc/2+Math.abs(nz)*Wd/2;return [cx-hx,cz-hz,cx+hx,cz+hz]});
  const bad=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w>0&&h>0&&w*h>.3)bad.push(`(${((Math.max(a[0],b[0])+Math.min(a[2],b[2]))/2).toFixed(1)},${((Math.max(a[1],b[1])+Math.min(a[3],b[3]))/2).toFixed(1)}) ${(w*h).toFixed(1)}㎡`)}
  if(nav.stalls&&nav.stalls.length)add('보행 띠 칠 조각끼리 겹침 0',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' '):B.length+'조각 안 겹침')}
 // ㉟ 보행 띠 끝 막다른 곳 0(광수 12/12 06:19 '길 다 이어') — 띠 끝(띠 폭 전체)이 다른 띠·건널목에 닿거나, 바로 앞이 사람 길·문·연결점. 차로 앞에서 그냥 끝나면 X
 {const bad=[];const inR=(r,px,pz,tol)=>{const [x,z,dx,dz,L,Wd]=r;const a=(px-x)*dx+(pz-z)*dz,b=(px-x)*-dz+(pz-z)*dx;return Math.abs(a)<=L/2+tol&&Math.abs(b)<=Wd/2+tol};
  const RQ=(nav.bandQ||[]),XQ=(nav.xw||[]).map(x=>[x.x,x.z,x.ux,x.uz,x.L,x.W]);const ok_=c=>c===C.WALK||c===C.LINK||c===C.STAFF||c===C.XWALK;
  for(let qi=0;qi<RQ.length;qi++){const [x,z,dx,dz,L,Wd,nx,nz]=RQ[qi];for(const sg of [-1,1]){const ex=x+dx*sg*L/2,ez=z+dz*sg*L/2;let ok=false;
    for(const o of [-Wd/2-.5,-Wd/2+.2,0,Wd/2-.2,Wd/2+.5]){const px=ex+nx*o+dx*sg*.15,pz=ez+nz*o+dz*sg*.15;/* ±0.5 m 옆: 차로 폭이 바뀌는 곳에서 옆 띠와 계단처럼 붙은 것 */if(RQ.some((r,j)=>j!==qi&&inR(r,px,pz,.15))||XQ.some(r=>inR(r,px,pz,.2)))ok=true;
     const i=Math.floor((ex+dx*sg*.5+nx*o-nav.x0)/cs),j=Math.floor((ez+dz*sg*.5+nz*o-nav.z0)/cs);if(i>=0&&j>=0&&i<W&&j<H&&ok_(code[j*W+i]))ok=true}
    /* 램프 입구 앞 띠 끝 예외 없앰(광수 12/12 12:43 — 램프 앞 띠 끝도 건널목으로 이음, 건널목 ⓡ) */if(!ok&&(nav.rampX||[]).some(r=>r.noCross&&Math.hypot(r.x-ex,r.z-ez)<.6))ok=true;/* 단 옆 두 쪽 건너편이 모두 마당·벽(건널 곳 없음)인 칸 앞 띠 끝만 */
    /* '10 m 안 건널목이면 통과' 예외 없앰(회의 2026-12-12 규칙①: 옆 건널목은 넓혀 합쳐 띠 끝에 닿음) */
    /* 엇갈려 이어진 끝(같은 방향 옆 띠가 끝에서 1.5 m 넘게 나란히 붙음 — 피난계단 옆 돌아가는 띠, 12/13)은 끝 아님 */if(!ok&&RQ.some((r,j)=>{if(j===qi||Math.abs(Math.abs(r[2])-Math.abs(dx))>1e-3)return false;const lat=Math.abs((r[0]-x)*nx+(r[1]-z)*nz);if(Math.abs(lat-(Wd+r[5])/2)>.15)return false;const rc_=(r[0]-ex)*dx*sg+(r[1]-ez)*dz*sg;return rc_-r[4]/2<-1.5&&rc_+r[4]/2>-.05}))ok=true;
    /* ㄱ자 모서리 끝(끝 옆에 다른 띠가 붙어 이어짐)인데 곧게 차로 건너편 12 m 안이 문 없는 벽·막힘(건널 띠·사람 길 없음)이면 끝 아님(SE 피난계단 2안 12/13 — 계단 벽 앞 모서리) */if(!ok&&[-1,1].some(sd=>{const px=ex-dx*sg*.9+nx*sd*(Wd/2+.3),pz=ez-dz*sg*.9+nz*sd*(Wd/2+.3);return RQ.some((r,j)=>j!==qi&&inR(r,px,pz,.1))})){let t=.5,hitWall=false;for(;t<=12;t+=.25){const i=Math.floor((ex+dx*sg*t-nav.x0)/cs),j=Math.floor((ez+dz*sg*t-nav.z0)/cs);const c=(i<0||j<0||i>=W||j>=H)?0:code[j*W+i];if(c===C.LANE)continue;hitWall=(c===1)||(c===C.BAND&&(nav.bypass||[]).some(r=>{const px=ex+dx*sg*t,pz=ez+dz*sg*t;return px>r[0]-.15&&px<r[2]+.15&&pz>r[1]-.15&&pz<r[3]+.15}));break}if(hitWall)ok=true}
    if(!ok){const i=Math.floor((ex+dx*sg*.6-nav.x0)/cs),j=Math.floor((ez+dz*sg*.6-nav.z0)/cs);const c=(i<0||j<0||i>=W||j>=H)?0:code[j*W+i];if(c===C.LANE||c===C.BAND)bad.push(`(${ex.toFixed(1)},${ez.toFixed(1)})`)}}}
  if(nav.stalls&&nav.stalls.length)add('보행 띠 끝이 차로 앞에서 끊김 0(다른 띠·건널목)',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,14).join(' '):RQ.length*2+'개 끝 모두 이어짐(램프 입구 앞 끝 '+(nav.bandEnds||[]).filter(e=>e[4]).length+'개는 차 길이라 끝남)')}
 // ㊷ 건널목끼리 겹침 0(정지선 포함) · ㊸ 화살표↔건널목·정지선 겹침 0 · ㊹ 문 앞 건널목 폭 = 문 폭 ±0.3 m(광수 12/12 07:37 '문 크기에 맞게 … 화살표가 겹치지 않도록, 횡단보도 우선')
 if(nav.stalls&&nav.stalls.length){const XR=(nav.xw||[]).map(x=>{const e=1.3;const hx=Math.abs(x.ux)*x.L/2+Math.abs(x.uz)*(x.W/2+e),hz=Math.abs(x.uz)*x.L/2+Math.abs(x.ux)*(x.W/2+e);return [x.x-hx,x.z-hz,x.x+hx,x.z+hz]});
  const XS=(nav.xw||[]).map(x=>{const hx=Math.abs(x.ux)*x.L/2+Math.abs(x.uz)*x.W/2,hz=Math.abs(x.uz)*x.L/2+Math.abs(x.ux)*x.W/2;return [x.x-hx,x.z-hz,x.x+hx,x.z+hz]});/* 직각 건널목끼리는 줄무늬만 안 겹치면 됨(교차로 모서리에서 맞닿음, 회의 2026-12-12 규칙①) */const ov=[];for(let i=0;i<XR.length;i++)for(let j=i+1;j<XR.length;j++){const par_=Math.abs(nav.xw[i].ux)===Math.abs(nav.xw[j].ux);const a=par_?XR[i]:XS[i],b=par_?XR[j]:XS[j];if(!par_&&!(Math.min(a[2],b[2])-Math.max(a[0],b[0])>.15&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.15))continue;if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>.05&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.05)ov.push(`(${nav.xw[i].x.toFixed(0)},${nav.xw[i].z.toFixed(0)})↔(${nav.xw[j].x.toFixed(0)},${nav.xw[j].z.toFixed(0)})`)}
  {const sb=[];for(const x of (nav.xw||[])){if(!x.stop)continue;for(const k of [0,1])if(!(x.stop[k]>=.4))sb.push(`(${x.x.toFixed(1)},${x.z.toFixed(1)}) ${k?'+':'-'}쪽`)}add('건널목 양쪽 정지선(흰 테) 모두 있음 — 모서리는 직각 건널목 앞에서 잘라 맞춤(광수 12/13 11:08)',!sb.length,sb.length?sb.length+'곳 — '+sb.slice(0,8).join(' '):(nav.xw||[]).length+'개 양쪽 다 있음')}
  add('건널목끼리 겹침 0(같은 방향 = 정지선 포함, 직각 = 줄무늬)',!ov.length,ov.length?ov.length+'곳 — '+ov.slice(0,6).join(' '):(nav.xw||[]).length+'개 안 겹침');
  const aw=[];for(const p of (nav.arrows||[]))if(XR.some(r=>p[0]>r[0]-1&&p[0]<r[2]+1&&p[1]>r[1]-1&&p[1]<r[3]+1))aw.push(`(${p[0].toFixed(0)},${p[1].toFixed(0)})`);
  add('화살표↔건널목·정지선 겹침 0(건널목 우선)',!aw.length,aw.length?aw.length+'곳 — '+aw.slice(0,6).join(' '):(nav.arrows||[]).length+'개 화살표 비켜 있음');
  const dw=[];for(const x of (nav.xw||[])){if(!/^문 /.test(x.why)||/\+/.test(x.why))continue;const id=x.why.slice(2);const d=(nav.doors||[]).filter(d=>d.a===id&&d.dir).sort((p,q)=>Math.hypot(p.p[0]-x.x,p.p[1]-x.z)-Math.hypot(q.p[0]-x.x,q.p[1]-x.z))[0];if(d&&Math.abs(x.W-Math.max(1.8,d.w))>.3)dw.push(`${id} 문 ${d.w} m · 건널목 ${x.W.toFixed(1)} m`)}
  /* 문 수를 실제 문 수로(12/12): 손님 문(홀·부속실·EV·로비 → 차로 쪽)마다 건널목 1개, 못 놓으면 예외(문 앞 4 m가 곧게 보행 띠 + 가까운 건널목 12 m 안)만 허용 */
  const XD=nav.xwDoor||[];const nX=XD.filter(q=>q.res==='건널목').length;const ex=XD.filter(q=>q.res==='예외').map(q=>{let dm=1e9;for(const x of (nav.xw||[]))dm=Math.min(dm,Math.hypot(x.x-q.p[0],x.z-q.p[1]));return Object.assign({},q,{near:dm})});const no=XD.filter(q=>q.res==='없음').map(q=>`${q.id}(${q.p[0]},${q.p[1]}) 앞=${q.front}`);const far=ex.filter(q=>q.near>12).map(q=>`${q.id} 가까운 건널목 ${q.near.toFixed(1)} m`);
  if(no.length||far.length)dw.push(...no.map(t=>'건널목 없음 '+t),...far);
  add('문 앞 건널목: 문 수 = 건널목 + 예외 · 폭 = 문 폭 ±0.3 m',!dw.length,dw.length?dw.slice(0,6).join(' / '):`문 ${XD.length}개 = 건널목 ${nX} + 예외 ${ex.length}`+(ex.length?'('+ex.map(q=>`${q.id}(${q.p[0]},${q.p[1]}) 문 앞 = 곧게 보행 띠, 건널 차로 없음 — 띠 따라 ${q.near.toFixed(1)} m에 건널목`).join(' / ')+')':'')+' · 폭 맞음')}
 const cnt={};for(let k=0;k<N;k++)cnt[code[k]]=(cnt[code[k]]||0)+1;const NM=['밖','막힘','사람길','차로','주차칸','직원','연결','보행띠','건널목'];
 return{ok:out.every(o=>o.ok),items:out,area:Object.fromEntries(Object.entries(cnt).map(([k,v])=>[NM[k],+(v*cs*cs).toFixed(0)]))}}
const API={build,check,checkFloor,C,WALLH,WCSTAT};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_BUILD=API;
})(typeof window!=='undefined'?window:globalThis);
