// 야외 주차장(dept_yard.js) — 2026-12-13 본계정, 광수 05:37 '2로하고'(허락 docs/dept/승인/평면_2026-12-13_야외주차장_2안.md).
// 사옥 둘레 땅: 동쪽 = 직원 128칸(카드 차단기 뒤), 남동 = 손님 40칸, 서쪽 띠 = 손님 80칸(밑이 손님 램프 굴 → 콘크리트 덮개 판) — 손님 합 120.
// 남쪽 새 길(입구 2곳: 서 x 257~264, 동 x 336~343), 차로 7 m(소방차 길 겸), 손님 보도 → 건물 남쪽 가장자리 → 정문, 주차장 가로등·조경 띠.
// 비움: 하역 트럭 마당(북)·손님 램프 땅 입구(북서·남서)·직원 램프 트인 끝(남동)·건물 비상구 앞(차로 쪽 보행 띠).
// 그리기: 사옥 '가까이' 단계(JYP.LOD.near)가 보일 때만 보임 → 공장 기본 화면·중간/멀리 단계 그리기 수 그대로.
//   조경 띠(풀)·나무는 JYP_DATA에 더해 jyp.js가 원래 그리는 덩어리로 같이 그림(그리기 +0). 칸 자리에 있던 화단·나무·가로등·서 있는 사람은 걷어 냄.
// 차: 시간대 비율로 세워 둠(주차 안내 dept_pguide.js와 같은 곡선 — 손님 = 정문 가까운 칸부터, 직원 = 근무 시간 곡선·직원 문 가까운 칸부터). 시계 SIM.now().
// 좌표 = 시뮬 X(동)·Z(남). jyp 자료(x 동·y 북) = (X−260, 18−Z).
(function(){'use strict';
const W=typeof window!=='undefined'?window:{};
// ---------- 1. 배치(자료) ----------
const Y0=.17;/* 주차장 판 윗면(사옥 보도 0.15 위) */
const SW=2.7,SDP=5.3,DIS=3.3;
const R=(x0,x1,z0,z1)=>({x0,x1,z0,z1});
// 2026-12-13 광수 06:31~06:51: 건물 앞 인도 = 고급 돌판 차로 3칸 폭(10 m) 서·동, 파란 보행 띠 없앰, 문은 인도 쪽으로만(연석+볼라드),
//  '인도를 3칸 뺀 만큼 옆으로 옮기면 되잖아' → 칸을 줄이지 않고 주차장 전체(차로·칸·울타리)를 바깥으로 밂: 손님 120·직원 128 그대로.
//  서쪽: 인도 x 254~264, 칸 블록(칸 5.3 + 차로 6 + 칸 5.3) x 237.4~254(원래보다 3.1 m 서쪽) — jyp 서쪽 길을 x 226~235로 옮김(jyp.js 땅).
//  동쪽: 인도 x 336~346, 직원 칸 블록 x 346~379.2(원래보다 3 m 동쪽, 칸 깊이 5.3 그대로). 큰 차로(서 257~264·동 336~343 z<30)는 없앰.
//  둘레: 조경 띠 + 펜스, 인도 쪽은 볼라드(1.8 m 간격 — 사람만 지나감). 차는 차단기 입·출구로만.
const WX0=237.4,EX1=379.2;
const LANES=[
 R(235,376.8,73,80),/* 남쪽 새 길(서쪽 끝 = 옮긴 서쪽 길) */
 R(WX0,254,-80,-74),/* 서쪽 북 이음(돌아 나오는 곳) */
 R(242.7,248.7,-74,34),/* 서쪽 칸 사이 차로(양방향 6 m) */
 R(WX0,261,34,40),/* 서쪽 남 이음 */
 R(254,261,40,73),/* 서쪽 들어가는 길(손님 차단기) */
 R(336,343,30.5,73),/* 동쪽 들어가는 길(손님 차단기 z 68.5~72.5) */
 R(346,EX1,-62,-56),/* 직원 북 이음 */
 R(351.3,357.3,-56,32),R(367.9,373.9,-56,32),/* 직원 칸 사이 차로 */
 R(343,EX1,32,38),/* 직원 남 이음(카드 차단기) */
 R(343,376.8,45.1,51.1),R(370.6,376.8,51.1,56.4),R(343,376.8,56.4,62),/* 남동 손님 고리 */
 R(312,336,30.5,34.5),R(317.3,323.3,34.5,62),R(312,343,62,68),/* 남동2 손님 고리 */
 R(374.8,379.5,64.5,73),R(376.8,379.5,73,80),/* 직원 램프 마당 + 남쪽 길 이음 */
];
// 칸 줄: [x0,x1,z0,z1, 칸이 늘어선 축('z'|'x'), 머리 쪽(+1/−1, 깊이 축), 누구, {n, t:종류 구간}]
const ROWS=[
 [WX0,242.7,-74,34,'z',-1,'손님',{n:40,t:{경차:[0,6]}}],
 [248.7,254,-74,34,'z',+1,'손님',{n:40,t:{경차:[0,6]}}],
 [312,317.3,36.5,62,'z',-1,'손님',{n:9,t:{장애인:[0,2]}}],
 [323.3,328.6,36.5,62,'z',+1,'손님',{n:9,t:{장애인:[0,2],전기차:[3,9]}}],
 [343,376.8,39.8,45.1,'x',-1,'손님',{n:12,t:{}}],
 [343,370.6,51.1,56.4,'x',+1,'손님',{n:10,t:{}}],
 [346,351.3,-56,32,'z',-1,'직원',{n:32,t:{장애인:[13,15]}}],
 [357.3,362.6,-56,32,'z',+1,'직원',{n:32,t:{장애인:[13,15]}}],
 [362.6,367.9,-56,32,'z',-1,'직원',{n:32,t:{경차:[0,13]}}],
 [373.9,EX1,-56,32,'z',+1,'직원',{n:32,t:{전기차:[13,19]}}],
];
const STALLS=[];
for(const [x0,x1,z0,z1,ax,hd,who,sp] of ROWS){
 const ty=i=>{for(const k in sp.t){const [a,b]=sp.t[k];if(i>=a&&i<b)return k}return''};
 let u=ax==='z'?z0:x0;
 for(let i=0;i<sp.n;i++){const w=ty(i)==='장애인'?DIS:SW;const s={who,t:ty(i),i:STALLS.length};
  if(ax==='z'){s.x0=x0;s.x1=x1;s.z0=u;s.z1=u+w;s.hx=hd;s.hz=0}else{s.z0=z0;s.z1=z1;s.x0=u;s.x1=u+w;s.hx=0;s.hz=hd}
  s.cx=(s.x0+s.x1)/2;s.cz=(s.z0+s.z1)/2;u+=w;STALLS.push(s)}}
// 돌판 인도(연석 0.12 위)
const WALKS=[
 R(254,264,-80,34),/* 서쪽 건물 앞 인도 10 m */
 R(261,264,34,73),/* 서쪽 들어가는 길 옆 인도(남쪽 길 ↔ 건물) */
 R(264,265.8,30.5,40),/* 서쪽 → 건물 남쪽 보도 잇기 */
 R(264,292,28,30.5),/* 건물 남쪽 가장자리 보도 → 정문 */
 R(292,308,46,73),/* 정문 보행 입구(남쪽 새 길 ↔ 정문) */
 R(308,312,30.5,62),/* 남동2 칸 머리 보도 → 정문 */
 R(312,317.3,34.5,36.5),R(323.3,334.2,34.5,36.5),/* 남동 → 정문(가운데 = 차로 건널목) */
 R(334.2,336,34.5,39.8),/* 건널목 잇기 */
 R(343,376.8,38,39.8),/* 남동 손님 칸 머리 보도(직원 울타리 옆) */
 R(336,346,-66,30.5),R(343,346,30.5,32),/* 동쪽 건물 앞 인도 10 m(+ 남 끝 건널목 앞) */
];
const XWALKS=[/* [x0,x1,z0,z1] — 차로 건너는 곳만. 걷는 방향·줄 방향은 xwAxis()가 차로에서 정함(손으로 안 적음 — 광수 11:40 '횡단보도 표시 왜 저래': 옛 손 표시 'z'가 틀려 줄이 걷는 방향으로 2개만 그려졌음) */
 [336,343,38,39.8],[317.3,323.3,34.5,36.5],[343,346,32,38],
];
// 건널목 한 틀: 들어 있는 차로의 긴 방향 = 차 방향 → 사람은 직각(걷는 축 'x'|'z'), 흰 줄 = 차 방향으로 길게, 걷는 방향으로 같은 간격(1칸 ≈ 1 m, 줄 폭 0.5)으로 차로 폭 전체
const xwLane=([x0,x1,z0,z1])=>LANES.find(l=>(x0+x1)/2>l.x0&&(x0+x1)/2<l.x1&&(z0+z1)/2>l.z0&&(z0+z1)/2<l.z1);
const xwAxis=w=>{const l=xwLane(w);if(!l)return null;return (l.z1-l.z0)>(l.x1-l.x0)?'x':'z'};
const xwBars=w=>{const [x0,x1,z0,z1]=w,ax=xwAxis(w);const a0=ax==='x'?x0:z0,a1=ax==='x'?x1:z1,b0=(ax==='x'?z0:x0)+.1,b1=(ax==='x'?z1:x1)-.1;const n=Math.max(2,Math.round((a1-a0)/1.0)),c=(a1-a0)/n,bw=Math.min(.5,c*.6);
 const o=[];for(let i=0;i<n;i++){const m=a0+c*(i+.5);o.push(ax==='x'?R(m-bw/2,m+bw/2,b0,b1):R(b0,b1,m-bw/2,m+bw/2))}return o};
const PEDBAND=[];/* 파란 보행 띠 — 야외는 없앰(광수 06:31) */
const GREEN=[/* 조경 띠(jyp 풀 덩어리로 그림): 높이 0.4, 테두리 돌 */
 R(235.3,WX0,-80,73),R(WX0,241.9,40.4,73),/* 서쪽 둘레(옮긴 서쪽 길 옆)·나감 램프 서쪽 */
 R(328.6,334.2,39.8,62),R(343,376.8,62,64.3),R(312,336,68,73),R(264,292,68,73),R(265.8,288,30.5,40),
 R(346,EX1+1.4,-66,-62),R(EX1,EX1+1.4,-62,38),R(376.8,378.2,38,64.3),
];
const DECK=R(WX0,254,-80,34);/* 서쪽 덮개 판(밑 = 손님 램프 굴) */
const ROADX={road:R(226,235,-112,80),apron:R(235,240.5,-91.35,-80.45)};/* 옮긴 서쪽 길(jyp.js) · 손님 들어감 램프 입구까지 잇는 판 */
// 차단기(모두 같은 틀 gateKit): 섬 가운데(x,z), 차 다니는 축 ax, 들어가는 방향 tin(축 기준 ±1), 섬 길이 L, kind 손님(번호 인식 입·출 + 출구 무인 정산기)|직원(카드)
const GATES=[
 {x:257.5,z:56,ax:'z',tin:-1,L:6,kind:'손님',name:'서'},
 {x:339.5,z:70.5,ax:'z',tin:-1,L:4,kind:'손님',name:'동'},
 {x:350,z:35,ax:'x',tin:+1,L:5,kind:'직원',name:'직원'},
];
const GATE=GATES[2];
const ENTR=[{x:257.5,z:73},{x:339.5,z:73}];
const KIOSK=[[263.25,-2.5,-1,0],[311.45,44,-1,0]];/* 사전 무인 정산기 [x,z, 보는 쪽] — 서쪽 인도 건물 벽 옆·정문 가는 보도 */
// 바닥 칠(겹침 검사 L.paintCheck와 3D가 같은 자료): 화살표 [cx,cz,ux,uz,길이], 글씨 [cx,cz,ux,uz(글씨 위쪽),w,h,글씨], 가운데 점선 [cx,z0,z1]
const ARROWS=[
 [247.2,-44,0,-1,3.2],[247.2,-17,0,-1,3.2],[247.2,10,0,-1,3.2],[244.2,-50,0,1,3.2],[244.2,-23,0,1,3.2],[244.2,4,0,1,3.2],
 [259.5,70.2,0,-1,3],[259.5,46,0,-1,3],[255.5,64.5,0,1,3],[255.5,46.5,0,1,3],
 [341.5,60,0,-1,3],[341.5,44,0,-1,3],[337.5,50,0,1,3],[337.5,63.5,0,1,3],
 [355.8,-30,0,-1,3],[352.8,-10,0,1,3],[355.8,10,0,-1,3],[372.4,-30,0,-1,3],[369.4,-10,0,1,3],[372.4,10,0,-1,3],
 [362,36.75,1,0,3],[362,33.25,-1,0,3],
 [373.7,53.5,0,1,3],[360,48.1,1,0,3.4],[360,59.2,-1,0,3.4],[326,32.5,-1,0,3],[320.3,48,0,1,3.4],[326,65,1,0,3.4],
];
const DASHES=[[245.7,-74,34],[257.5,40,52.5],[257.5,59.5,73],[339.5,38,68],[354.3,-56,32],[370.9,-56,32]];
const TEXTS=[[259.5,65.6,0,-1,2.6,.8,'천천히'],[341.25,65.4,0,-1,2.6,.8,'천천히'],[340.6,36.6,1,0,2.4,.75,'직원전용']];
const GRATES=[-60,-33,-6,21].map(z=>R(244.5,246.9,z-2.5,z+2.5));/* 서쪽 덮개 환기 쇠살(칸 사이 차로 가운데) */
// 정문 앞 남쪽 광장(광수 06:30 '배치 정렬 다시 해 봐'): 나무는 같은 세로줄(서 268·274.5·281·287.5 / 동 = 정문 가운데 x 300 대칭), 좁은 띠는 나무·가로등 번갈아
const PLAZA=R(262,338,28,73);
const COLS_W=[268,274.5,281,287.5],COLS_E=COLS_W.map(x=>600-x).reverse();
const PLAZA_TREES=[],PLAZA_LAMPS=[];
for(const x of COLS_W){PLAZA_TREES.push([x,35.25,1],[x,41,0],[x,70.5,0])}/* 잔디 한 줄(큰 나무) · 띠(z 40~42)·남쪽 길 띠(관목) — 같은 세로줄 */
for(const x of COLS_E)PLAZA_TREES.push([x,70.5,0]);
for(let i=0;i<3;i++){const a=(COLS_W[i]+COLS_W[i+1])/2,b=(COLS_E[i]+COLS_E[i+1])/2;PLAZA_LAMPS.push([a,41,0,1,1],[a,70.5,0,-1,1],[b,70.5,0,-1,1])}
const LAMPS=[];
for(let z=-72;z<=63;z+=27)LAMPS.push([236.35,z,1,0,1]);/* 서쪽 둘레 */
for(const z of [-58.5,-31.5,-4.5,22.5])LAMPS.push([254.9,z,1,0,2]);/* 서쪽 인도 가장자리(인도·칸 양쪽) */
for(const z of [-50,-24,2,26])LAMPS.push([345.1,z,1,0,2],[362.6,z,1,0,2],[EX1+.7,z,-1,0,1]);/* 직원 */
for(const x of [350,366])LAMPS.push([x,38.95,0,1,2]);
for(const z of [44,56])LAMPS.push([331.4,z,-1,0,2]);for(const z of [40,56])LAMPS.push([310,z,1,0,1]);
for(const x of [350,366])LAMPS.push([x,63.2,0,-1,2]);LAMPS.push([263.3,46,-1,0,1]);
for(const p of PLAZA_LAMPS)LAMPS.push(p);
// 볼라드 줄(인도·건물 앞 ↔ 차로·칸, 1.8 m 간격 — 사람은 틈으로)
const BOLL=[[254.3,-79.4,254.3,33.4],[254.9,33.7,260.6,33.7],[261.3,34.4,261.3,72.4],[345.7,-65.4,345.7,31.6],[312.4,30.2,342.6,30.2],[311.7,30.9,311.7,67.6]];
const BOLLS=[];for(const [x0,z0,x1,z1] of BOLL){const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/1.8));for(let k=0;k<=n;k++)BOLLS.push([x0+(x1-x0)*k/n,z0+(z1-z0)*k/n])}
// 나가는 램프 땅 위 출구(광수·팀장 07:4x — 풀밭으로 보이던 것): 남쪽 길 z 73(땅 높이) → 북쪽 z 40 터널 입구(깊이 3.9 m, 경사 약 12 %), 양옆 옹벽 + 난간, 지붕 없음. jyp 풀밭에 이 네모 구멍.
const RAMP_HOLE=R(242.5,253.4,40,73),RAMP_D=3.9;
// 직원 램프 땅 위 트인 끝(광수 10:25 '야외에 램프가 하나뿐' — 땅 위 입구가 안 그려져 풀밭이었음): 지하1층 직원 전용 램프(spec STAFF_RAMP 시뮬 X 330→374.8·Z 67.75·폭 6.5, 땅 = X 374.8, 약 11 %)의
//  땅 위 트인 구간 X 350~374.8(깊이 2.75 m에서 터널 입구, 그 서쪽은 땅 밑) + 남쪽 길에서 들어오는 마당 X 374.8~379.5
const STAFF_HOLE=R(350,374.8,64.5,71),STAFF_D=2.75,STAFF_APRON=R(374.8,379.5,64.5,73);
const IN_HOLE=R(240.5,275.5,-91.35,-80.45),IN_D=3.9;
const BOARD_IN=[236.95,-78.6];/* 손님 층별 빈칸 안내판 자리(서쪽 조경 띠) *//* 손님 들어감 램프 땅 위 트인 구간(서쪽 땅 → 동쪽 터널) */
// ---------- 1c. 하역 트럭길 → 지하 하역장 트럭 전용 램프(광수 12/13 18:12 '오케이, 오케이…그렇게 해' — 승인 docs/dept/승인/평면_2026-12-13_하역지하_1안_11톤.md) ----------
// 바깥 하역 마당·도크(낮 하역로 1안, 브랜치 dock-build — main 안 들어감)는 안 만듦: 서쪽 길 → 북쪽 트럭길(7 m, 두 방향, 초소·차단기) → 끝(X 276) = 땅 밑 트럭 전용 램프 입구.
// 램프 = spec.py TRUCK_DOCK.ramp(X 276 땅 → X 347 지하 하역장 −6.3, 곧은 10 % · 양 끝 8 m 5 %), 땅 위 트인 구간 X 276~334(깊이 5.4 m에서 덮인 곳), 높이 제한 4.2 m(입구 문틀 + 터널 입구 띠).
// 북쪽 = 가림벽 + 나무 줄, 램프 끝 위 윙 칸 높은 지붕 = 풀 둔덕. 트럭 = 설계기준 대형 13 m(도로 구조·시설 규칙 제5조) → L.truckCheck(bld).
const TK={ROAD:R(235,276,-106,-99),EB:-100.75,WB:-104.25,FILLET:R(235,240.5,-106,-95.5),CORNER:R(221.5,226,-110.5,-86),CORNER2:R(226,241,-110.5,-106),
 HOLE:R(276,334,-106.3,-98.7),D:5.4,LIM:4.2,GANTRY_X:272.5,GATE_X:250,BOOTH:R(251,254.4,-109.9,-107.2),WB_X:228.25,NB_X:232.75,
 SCREEN:[256,334],SCREEN_Z:-108.3,TREE_Z:-110.4,BERM:R(347,366,-105,-91.9),TRUCK:{wb:6.5,fo:2.5,ro:4.0,hw:1.25,R:8}};
TK.PAVE=[TK.ROAD,TK.FILLET,TK.CORNER,TK.CORNER2];
const tkY=x=>{/* 램프 바닥 높이(땅 0 기준) — spec TRUCK_DOCK.ramp 꺾은선 그대로 */const P=[[276,0],[284,-.4],[339,-5.9],[347,-6.3]];if(x<=P[0][0])return 0;for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return -6.3};
ARROWS.push([258,TK.EB,1,0,3.2],[268,TK.WB,-1,0,3.2],[246,TK.WB,-1,0,3.2]);TEXTS.push([264.5,TK.EB,1,0,2.6,.8,'천천히']);
// 비울 곳(검사용 — 칸·차로가 들어가면 안 됨)
const KEEP=[...TK.PAVE.filter(r=>r!==TK.CORNER)/* 하역 트럭길 */,TK.HOLE/* 트럭 전용 램프 트인 구간 */,R(240.5,275.5,-91.35,-80.45)/* 손님 들어감 램프 */,R(242.5,253.4,40,73)/* 손님 나감 램프 */,R(350,374.8,64.5,71)/* 직원 램프 트인 끝 */];
// 1층 바깥문(jyp.js SHOP_DOOR와 같은 자리, docs/dept/floors.json 1F) — 문 앞 인도 폭 검사용
const DOORS=[[264,-19.5,3.6],[283.33,25.89,4.8],[316.67,25.89,4.8],[336,-19.5,3.6],[264.05,-7.5,1.8],[335.95,-7.5,1.8],[264.05,-29.5,1.8],[335.95,-29.5,1.8],[270.52,14.64,1.8],[329.48,14.64,1.8],[290.64,28.75,1.8],[300,-60,2.4],[266.29,-51.84,2.4],[333.69,-51.87,2.4]];/* [X,Z,폭] = floors.json 1F 바깥문(1층 바깥문 1안 12/13: 손님 4·비상 7·직원·하역 3) */
const L={TK,tkY,LAMPS,BOLLS,RAMP_HOLE,RAMP_D,IN_HOLE,IN_D,STAFF_HOLE,STAFF_D,STAFF_APRON,Y0,LANES,ROWS,STALLS,WALKS,XWALKS,PEDBAND,GREEN,DECK,ROADX,GATE,GATES,ENTR,KIOSK,ARROWS,DASHES,TEXTS,GRATES,PLAZA,PLAZA_TREES,PLAZA_LAMPS,KEEP,DOORS,
 count(){const c={};for(const s of STALLS){const k=s.who;c[k]=c[k]||{n:0};c[k].n++;if(s.t)c[k][s.t]=(c[k][s.t]||0)+1}return c}};
// 바깥문 앞 인도 폭 검사(광수 06:31 — 문이 차로로 바로 열리지 않게): 문에서 바깥쪽으로 차로·칸에 닿을 때까지 거리(2.5 m 이상, 서·동 인도 문은 7 m 이상)
L.doorCheck=()=>{const hit=(X,Z)=>[...LANES,...STALLS].some(r=>X>r.x0&&X<r.x1&&Z>r.z0&&Z<r.z1);
 return DOORS.map(([x,z])=>{const cz=Math.max(-30,Math.min(0,z));let nx=x-300,nz=z-cz;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;let d=0;while(d<15&&!hit(x+nx*d,z+nz*d))d+=.1;const side=Math.abs(x-300)>35.9;return{x,z,d:+d.toFixed(1),ok:d>=(side?7:2.5)}})};
// 바깥문 앞 비움 검사(팀장 07:4x — 가로등이 자동문 바로 앞): 문마다 바깥으로 깊이 4 m·폭 3 m 안에 가로등·볼라드·정산기·차단기 0
L.doorClear=()=>{const bad=[];const items=[...LAMPS.map(p=>['가로등',p[0],p[1]]),...BOLLS.map(p=>['볼라드',p[0],p[1]]),...KIOSK.map(p=>['정산기',p[0],p[1]]),...GATES.map(g=>['차단기',g.x,g.z])];
 for(const [x,z,w] of DOORS){const hw=Math.max(1.5,(w||3)/2);/* 문 폭 반(넓힌 문 1안 12/13) — 3 m 미만은 전처럼 ±1.5 */const cz=Math.max(-30,Math.min(0,z));let nx=x-300,nz=z-cz;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
  for(const [k,X,Z] of items){const d=(X-x)*nx+(Z-z)*nz,t=Math.abs((X-x)*-nz+(Z-z)*nx);if(d>-.2&&d<4&&t<hw+.3)bad.push(k+' @'+X.toFixed(1)+','+Z.toFixed(1)+' 문 '+x+','+z)}}
 // 문 앞 4 m는 돌판으로 비움(광수 10:00 '자동문 앞 잔디·나무 없앰'): 조경 띠·화단·램프 구멍·나무가 문 앞 상자에 걸리면 X
 for(const [x,z,w] of DOORS){const hw=Math.max(1.5,(w||3)/2);const cz=Math.max(-30,Math.min(0,z));let nx=x-300,nz=z-cz;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
  for(let d=.3;d<=4;d+=.25)for(let t=-hw;t<=hw;t+=.25){const X=x+nx*d-nz*t,Z=z+nz*d+nx*t;const r=[...GREEN,...BAND,RAMP_HOLE].find(r=>inR0(X,Z,r));if(r){bad.push('잔디·화단 @'+X.toFixed(1)+','+Z.toFixed(1)+' 문 '+x+','+z);d=9;break}}
  for(const [X,Z] of PLAZA_TREES){const d=(X-x)*nx+(Z-z)*nz,t=Math.abs((X-x)*-nz+(Z-z)*nx);if(d>-.2&&d<4+1.5&&t<hw+1.5)bad.push('나무 @'+X+','+Z+' 문 '+x+','+z)}}
 return bad};
// 건널목 검사(광수 11:40): 줄이 차로 폭 전체(걷는 방향 양 끝 = 차로 가장자리 ±5 cm), 양 끝 0.3 m 밖이 인도, 줄은 차 방향으로 길고 같은 간격·같은 길이, 줄 3개 이상
L.xwalkCheck=()=>{const bad=[];for(const w of XWALKS){const [x0,x1,z0,z1]=w,l=xwLane(w),ax=xwAxis(w),tag=' @'+x0+','+z0;if(!l){bad.push('차로 밖'+tag);continue}
  if(ax==='x'?(Math.abs(x0-l.x0)>.05||Math.abs(x1-l.x1)>.05):(Math.abs(z0-l.z0)>.05||Math.abs(z1-l.z1)>.05))bad.push('차로 폭 다 안 덮음'+tag);
  const cm=ax==='x'?(z0+z1)/2:(x0+x1)/2,ends=ax==='x'?[[x0-.3,cm],[x1+.3,cm]]:[[cm,z0-.3],[cm,z1+.3]];for(const [X,Z] of ends)if(!WALKS.some(r=>inR0(X,Z,r)))bad.push('끝이 인도에 안 닿음 '+X.toFixed(1)+','+Z.toFixed(1)+tag);
  const B=xwBars(w);if(B.length<3)bad.push('줄 '+B.length+'개'+tag);const ln=B.map(r=>ax==='x'?r.z1-r.z0:r.x1-r.x0),wd=B.map(r=>ax==='x'?r.x1-r.x0:r.z1-r.z0);
  if(Math.max(...ln)-Math.min(...ln)>.01||Math.max(...wd)-Math.min(...wd)>.01)bad.push('줄 길이·폭 다름'+tag);if(Math.min(...ln)<Math.max(...wd))bad.push('줄이 차 방향으로 안 김'+tag);
  const g=B.slice(1).map((r,i)=>ax==='x'?r.x0-B[i].x0:r.z0-B[i].z0);if(g.length&&Math.max(...g)-Math.min(...g)>.01)bad.push('줄 간격 다름'+tag)}return bad};
// 바닥 칠 겹침 검사(광수 06:29 '천천히'가 화살표를 가림): 화살표·글씨·점선·환기 쇠살·건널목·차단기 섬끼리 0.15 m 안 겹침 + 화살표·글씨는 차로 안
// 가운데 점선 토막(3 m 칠·3 m 빔) — 환기 쇠살·건널목 위는 칠하지 않음(실제처럼 끊김)
L.dashSegs=()=>{const o=[];const hit=r=>[...GRATES,...XWALKS.map(([x0,x1,z0,z1])=>R(x0,x1,z0,z1))].some(g=>r.x0<g.x1+.3&&g.x0<r.x1+.3&&r.z0<g.z1+.3&&g.z0<r.z1+.3);
 for(const [cx,z0,z1] of DASHES)for(let z=z0+1;z<z1-1;z+=6){const r=R(cx-.06,cx+.06,z+.01,Math.min(z+3,z1-.5));if(r.z1-r.z0>.5&&!hit(r))o.push(r)}return o};
L.paintBoxes=()=>{const B=[];const bx=(k,cx,cz,ux,uz,hl,hw)=>{const ex=Math.abs(ux)*hl+Math.abs(uz)*hw,ez=Math.abs(uz)*hl+Math.abs(ux)*hw;B.push({k,x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez})};
 for(const [cx,cz,ux,uz,len] of ARROWS)bx('화살표',cx,cz,ux,uz,len/2,.5);
 for(const [cx,cz,ux,uz,w,h,t] of TEXTS)bx('글씨:'+t,cx,cz,ux,uz,h/2,w/2);
 for(const d of L.dashSegs())B.push({k:'점선',...d,dash:1});
 for(const r of GRATES)B.push({k:'환기구',...r});for(const [x0,x1,z0,z1] of XWALKS)B.push({k:'건널목',x0,x1,z0,z1});
 for(const g of GATES){const hx=g.ax==='z'?.5:g.L/2,hz=g.ax==='z'?g.L/2:.5;B.push({k:'차단기섬',x0:g.x-hx,x1:g.x+hx,z0:g.z-hz,z1:g.z+hz})}
 return B};
L.paintCheck=()=>{const B=L.paintBoxes(),m=.15,bad=[];
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.dash&&b.dash||a.k==='건널목'&&b.k==='건널목')continue;if(a.x0<b.x1+m&&b.x0<a.x1+m&&a.z0<b.z1+m&&b.z0<a.z1+m)bad.push(a.k+'×'+b.k+' @'+((a.x0+a.x1)/2).toFixed(1)+','+((a.z0+a.z1)/2).toFixed(1))}
 const inLane=b=>[...LANES,...TK.PAVE].some(r=>b.x0>=r.x0-.01&&b.x1<=r.x1+.01&&b.z0>=r.z0-.01&&b.z1<=r.z1+.01)||LANES.some(r=>b.x0<r.x1&&b.x1>r.x0&&b.z0<r.z1&&b.z1>r.z0)&&!WALKS.some(w=>b.x0<w.x1&&b.x1>w.x0&&b.z0<w.z1&&b.z1>w.z0)&&!STALLS.some(s=>b.x0<s.x1&&b.x1>s.x0&&b.z0<s.z1&&b.z1>s.z0);
 for(const b of B)if((b.k==='화살표'||b.k.startsWith('글씨'))&&!inLane(b))bad.push(b.k+' 차로 밖 @'+((b.x0+b.x1)/2).toFixed(1)+','+((b.z0+b.z1)/2).toFixed(1));
 return{n:B.length,bad}};
// 배치 검사: 칸·차로·인도·조경이 서로 겹치지 않음, 비울 곳(KEEP)·옮긴 길과 안 겹침, 대지(jyp 땅 x 220~390 · z −112~80) 안
L.layoutCheck=()=>{const bad=[];const ov=(a,b,m=.01)=>a.x0<b.x1-m&&b.x0<a.x1-m&&a.z0<b.z1-m&&b.z0<a.z1-m;
 const G=[['칸',STALLS],['인도',WALKS],['조경',GREEN]];
 for(const [n,A] of G)for(const a of A)for(const l of LANES)if(ov(a,l))bad.push(n+'×차로 '+[a.x0,a.z0].join(','));
 for(let i=0;i<G.length;i++)for(let j=i;j<G.length;j++)for(const a of G[i][1])for(const b of G[j][1])if(a!==b&&ov(a,b)&&!(i===j&&i===0))bad.push(G[i][0]+'×'+G[j][0]+' '+[a.x0,a.z0].join(','));
 for(const k of KEEP)for(const a of [...STALLS,...LANES.filter(l=>l.z0<73)])if(ov(a,k))bad.push('비울곳×'+[a.x0,a.z0].join(','));
 for(const a of [...STALLS,...LANES,...WALKS,...GREEN])if(ov(a,ROADX.road))bad.push('서쪽 길×'+[a.x0,a.z0].join(','));
 for(const a of [...STALLS,...LANES,...WALKS,...GREEN])if(a.x0<220||a.x1>390||a.z0<-112||a.z1>80)bad.push('대지 밖 '+[a.x0,a.z0].join(','));
 return bad};
// ---------- 1c-2. 하역 트럭 궤적 검사(L.truckCheck — 낮 하역로 1안 검사에서 마당 빼고 램프까지로) ----------
// 길(뒷축 [x,z,θ] 줄): θ = 진행 방향(동 0, 남 +π/2). arc(+) = 오른쪽으로 돎
function tpath(x,z,th){const Rr=TK.TRUCK.R,p=[[x,z,th]];const o={p,
 go(l){const [x,z,th]=p[p.length-1];const n=Math.max(1,Math.ceil(Math.abs(l)/.25));for(let i=1;i<=n;i++){const d=l*i/n;p.push([x+Math.cos(th)*d,z+Math.sin(th)*d,th])}return o},
 to(X,Z){const [x,z,th]=p[p.length-1];return o.go(X!=null?(X-x)/Math.cos(th):(Z-z)/Math.sin(th))},
 arc(a,r){r=r||Rr;const [x,z,th]=p[p.length-1],sg=a>0?1:-1,cx=x-Math.sin(th)*r*sg,cz=z+Math.cos(th)*r*sg,n=Math.max(2,Math.ceil(Math.abs(a)*r/.25));for(let i=1;i<=n;i++){const t=th+a*i/n;p.push([cx+Math.sin(t)*r*sg,cz-Math.cos(t)*r*sg,t])}return o}};return o}
L.truckPaths=()=>{const T=TK.TRUCK,Rr=T.R,N=-Math.PI/2,E=0,Wd=Math.PI;
 return[{k:'들어옴(서쪽 길 → 트럭길 → 램프)',p:tpath(TK.NB_X,20,N).to(null,TK.EB+Rr).arc(Math.PI/2).to(TK.HOLE.x1-T.wb-T.fo).p},
  {k:'나감(램프 → 트럭길 → 서쪽 길 남행)',p:tpath(TK.HOLE.x1-T.ro,TK.WB,Wd).to(TK.WB_X+Rr).arc(-Math.PI/2).to(null,20).p}]};
const tbody=([x,z,th],e=0)=>{const T=TK.TRUCK,hx=Math.cos(th),hz=Math.sin(th),nx=-hz,nz=hx,o=[];for(let a=-T.ro-e;a<=T.wb+T.fo+e+1e-6;a+=.25)for(let b=-T.hw-e;b<=T.hw+e+1e-6;b+=.25)o.push([x+hx*a+nx*b,z+hz*a+nz*b]);return o};
L.truckPosts=()=>[[TK.GATE_X,TK.ROAD.z1+.55],[TK.GATE_X,TK.ROAD.z0-.55],[TK.GANTRY_X,TK.HOLE.z0-.45],[TK.GANTRY_X,TK.HOLE.z1+.45]];
// 검사: 몸통 점이 모두 포장(트럭길·서쪽 길) 또는 램프 트인 구간 안, 칸·다른 램프 구멍·조경·화단·인도·초소·기둥 밖, 대지 안 + 램프 폭·높이 제한·주차 칸 겹침
L.truckCheck=()=>{const bad=[],road=R(226,235,-112,80),pave=[...TK.PAVE,road,TK.HOLE];const inP=(x,z)=>pave.some(r=>x>=r.x0-1e-6&&x<=r.x1+1e-6&&z>=r.z0-1e-6&&z<=r.z1+1e-6);
 const NO=[...STALLS.map(s=>['칸',s]),...[IN_HOLE,RAMP_HOLE,STAFF_HOLE,ROADX.apron].map(r=>['램프',r]),...GREEN.map(r=>['조경',r]),...BAND.map(r=>['화단',r]),...WALKS.map(r=>['인도',r]),['초소',TK.BOOTH],['둔덕',TK.BERM]];
 const posts=L.truckPosts();let n=0;
 for(const P of L.truckPaths()){let hit=null;for(let i=0;i<P.p.length&&!hit;i+=2)for(const [x,z] of tbody(P.p[i])){n++;
   if(x<220||x>390||z<-112||z>80){hit='대지 밖';break}if(!inP(x,z)){hit='포장 밖 '+x.toFixed(1)+','+z.toFixed(1);break}
   const f=NO.find(([,r])=>x>r.x0+1e-6&&x<r.x1-1e-6&&z>r.z0+1e-6&&z<r.z1-1e-6);if(f){hit=f[0]+' '+x.toFixed(1)+','+z.toFixed(1);break}
   if(posts.some(([px,pz])=>Math.hypot(px-x,pz-z)<.35)){hit='기둥 '+x.toFixed(1)+','+z.toFixed(1);break}}
  if(hit)bad.push(P.k+': '+hit)}
 if(TK.HOLE.z1-TK.HOLE.z0<7.6-1e-6)bad.push('램프 폭 '+(TK.HOLE.z1-TK.HOLE.z0).toFixed(2)+' < 7.6');
 if(Math.abs(tkY(TK.HOLE.x1)+TK.D)>.05)bad.push('덮인 곳 깊이 '+(-tkY(TK.HOLE.x1)).toFixed(2)+' ≠ '+TK.D);
 if(TK.D-.9<TK.LIM+.25)bad.push('덮인 곳 유효 높이 '+(TK.D-.9).toFixed(2)+' < 높이 제한+0.25');
 for(let x=TK.HOLE.x0;x<TK.HOLE.x1;x+=.5){const g=Math.abs(tkY(x+.5)-tkY(x))/.5;if(g>.1+1e-6){bad.push('기울기 '+(g*100).toFixed(1)+'% > 10%');break}}
 for(const s of STALLS)if(s.x0<TK.HOLE.x1&&s.x1>TK.HOLE.x0&&s.z0<TK.HOLE.z1&&s.z1>TK.HOLE.z0)bad.push('램프 위 칸');
 return{paths:L.truckPaths().length,pts:n,bad}};
// ---------- 1b. 보도·광장 한 판(광수 2026-12-13 10:00 '홈 없이 한 판으로') ----------
// 예전: jyp 보도(0.15)·jyp 광장(0.12, 삼각 구멍 2)·야외 인도 조각(0.29, 가장자리 진한 띠) — 높이·무늬·띠가 달라 홈처럼 보였음.
// 지금: 사람 다니는 돌판 전부 = 높이 YW(0.29) 한 판, 무늬 하나(세계 좌표 uv), 띠 없음. 차로·칸·덮개·조경·램프 구멍·건물(볼록 껍질)만 뺌.
//  칸 나누기: 모든 네모 경계로 격자를 만들고 가운데가 '사람 길'인 칸을 이어 붙임(겹침 0 → 깜빡임 0). 건물 둘레 칸은 건물 볼록 다각형 밖 부분만 잘라 냄.
const sub=(a,b)=>{if(b.x0>=a.x1||b.x1<=a.x0||b.z0>=a.z1||b.z1<=a.z0)return[a];const o=[];if(b.x0>a.x0)o.push(R(a.x0,b.x0,a.z0,a.z1));if(b.x1<a.x1)o.push(R(b.x1,a.x1,a.z0,a.z1));const x0=Math.max(a.x0,b.x0),x1=Math.min(a.x1,b.x1);if(b.z0>a.z0)o.push(R(x0,x1,a.z0,b.z0));if(b.z1<a.z1)o.push(R(x0,x1,b.z1,a.z1));return o};
// 옛 jyp 둘레 화단 띠 중 남는 조각(조경 띠로 그림) — 차로·칸·인도·조경·램프 구멍 뺀 나머지
let BAND=[R(252.8,256.8,-71,42),R(343.3,347.3,-71,42),R(256.8,343.3,-71,-67),R(256.8,288,38,42),R(312,343.3,38,42)];
for(const c of [...LANES,...STALLS,...WALKS,DECK,...GREEN,RAMP_HOLE])BAND=BAND.flatMap(a=>sub(a,c));BAND=BAND.filter(a=>a.x1-a.x0>.6&&a.z1-a.z0>.6);
const PED_IN=[R(246.8,353.3,-77,46),...WALKS];/* 사람 길 판이 깔리는 범위(옛 jyp 보도 판 + 야외 인도) */
const PED_OUT=()=>[...LANES,...STALLS,DECK,...GREEN,...BAND,RAMP_HOLE,ROADX.apron];
const hull=pts=>{const P=pts.map(p=>[p[0],p[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 return lo.slice(0,-1).concat(up.slice(0,-1))};/* 반시계(X 동·Z 남 평면에서) */
const clipHP=(poly,a,b,keepLeft)=>{/* 선 a→b 의 왼쪽(cross>0) 또는 오른쪽만 남김 */const o=[];const f=p=>{const c=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);return keepLeft?c:-c};
 for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],fp=f(p),fq=f(q);if(fp>=0)o.push(p);if((fp>=0)!==(fq>=0)){const t=fp/(fp-fq);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o};
const pArea=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
// bld = 건물 바깥 선 [[X,Z],...] (시뮬 좌표). 돌려줌: rects(네모 판), polys(건물 둘레 잘린 조각), curbs(판 끝 [x0,z0,x1,z1] — 옆면), inSlab(X,Z)
L.slabBuild=bld=>{const H=hull(bld);if(pArea(H)<0)H.reverse();const hb={x0:Math.min(...H.map(p=>p[0])),x1:Math.max(...H.map(p=>p[0])),z0:Math.min(...H.map(p=>p[1])),z1:Math.max(...H.map(p=>p[1]))};
 const inH=(X,Z)=>{for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];if((b[0]-a[0])*(Z-a[1])-(b[1]-a[1])*(X-a[0])<0)return false}return true};
 const OUT=PED_OUT();const ped=(X,Z)=>PED_IN.some(r=>inR0(X,Z,r))&&!OUT.some(r=>inR0(X,Z,r));
 const xs=new Set(),zs=new Set();for(const r of [...PED_IN,...OUT]){xs.add(r.x0);xs.add(r.x1);zs.add(r.z0);zs.add(r.z1)}
 const X=[...xs].sort((a,b)=>a-b),Z=[...zs].sort((a,b)=>a-b);const nx=X.length-1,nz=Z.length-1;
 const st=[];/* 0 없음, 1 판(건물 밖 전부), 2 판(건물과 걸침), 3 건물 안 */
 for(let i=0;i<nx;i++){st.push([]);for(let j=0;j<nz;j++){const cx=(X[i]+X[i+1])/2,cz=(Z[j]+Z[j+1])/2;let v=0;
  if(ped(cx,cz)){const c4=[[X[i],Z[j]],[X[i+1],Z[j]],[X[i+1],Z[j+1]],[X[i],Z[j+1]]];const ins=c4.filter(p=>inH(p[0],p[1])).length;
   const touch=!(X[i+1]<=hb.x0||X[i]>=hb.x1||Z[j+1]<=hb.z0||Z[j]>=hb.z1);v=!touch?1:ins===4?3:(ins===0&&!H.some(p=>p[0]>X[i]&&p[0]<X[i+1]&&p[1]>Z[j]&&p[1]<Z[j+1])&&!H.some((p,k)=>{const q=H[(k+1)%H.length];return segBox(p,q,X[i],X[i+1],Z[j],Z[j+1])}))?1:2}
  st[i].push(v)}}
 // 네모 판: 같은 줄에서 이어진 1 칸을 합치고, 위아래 같은 폭이면 또 합침
 const rects=[],used=st.map(r=>r.map(()=>0));
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(st[i][j]!==1||used[i][j])continue;let i1=i;while(i1+1<nx&&st[i1+1][j]===1&&!used[i1+1][j])i1++;let j1=j;
  for(;;){if(j1+1>=nz)break;let ok=true;for(let k=i;k<=i1;k++)if(st[k][j1+1]!==1||used[k][j1+1]){ok=false;break}if(!ok)break;j1++}
  for(let k=i;k<=i1;k++)for(let m=j;m<=j1;m++)used[k][m]=1;rects.push(R(X[i],X[i1+1],Z[j],Z[j1+1]))}
 // 건물과 걸친 칸: 네모 − 볼록 다각형 = 변마다 (그 변 바깥) ∩ (앞 변들 안쪽) 조각
 const polys=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(st[i][j]!==2)continue;const base=[[X[i],Z[j]],[X[i+1],Z[j]],[X[i+1],Z[j+1]],[X[i],Z[j+1]]];let inside=base;
  for(let k=0;k<H.length&&inside.length>2;k++){const a=H[k],b=H[(k+1)%H.length];const piece=clipHP(inside,a,b,false);if(piece.length>2&&Math.abs(pArea(piece))>1e-4)polys.push(piece);inside=clipHP(inside,a,b,true)}}
 // 판 끝(옆면): 판 칸 옆이 판도 건물도 아닌 곳
 const isS=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&st[i][j]>0;const curbs=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(!(st[i][j]===1||st[i][j]===2))continue;
  if(!isS(i-1,j))curbs.push([X[i],Z[j],X[i],Z[j+1],-1,0]);if(!isS(i+1,j))curbs.push([X[i+1],Z[j+1],X[i+1],Z[j],1,0]);
  if(!isS(i,j-1))curbs.push([X[i+1],Z[j],X[i],Z[j],0,-1]);if(!isS(i,j+1))curbs.push([X[i],Z[j+1],X[i+1],Z[j+1],0,1])}
 const inSlab=(x,z)=>ped(x,z)&&!inH(x,z);
 return{rects,polys,curbs,inSlab,hull:H}};
function inHull(H,X,Z){for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];if((b[0]-a[0])*(Z-a[1])-(b[1]-a[1])*(X-a[0])<0)return false}return true}
function inR0(X,Z,r){return X>r.x0&&X<r.x1&&Z>r.z0&&Z<r.z1}
function segBox(p,q,x0,x1,z0,z1){/* 선분이 네모 안을 지나나 */const ins=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1;if(ins(p[0],p[1])||ins(q[0],q[1]))return true;
 const E=[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]];const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 return E.some(([a,b])=>cr(p,q,a)*cr(p,q,b)<0&&cr(a,b,p)*cr(a,b,q)<0)}
L.BAND=BAND;L.PED_IN=PED_IN;
// 한 판 검사: 판 조각끼리 겹침 0, 판 높이 하나, 삼각 화단 자리(옛 jyp 광장 구멍)·인도 사이 빈틈 0
L.slabCheck=bld=>{const S=L.slabBuild(bld),bad=[];const rs=S.rects;
 for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],b=rs[j];if(a.x0<b.x1-1e-6&&b.x0<a.x1-1e-6&&a.z0<b.z1-1e-6&&b.z0<a.z1-1e-6)bad.push('판 겹침 '+[a.x0,a.z0])}
 for(const w of WALKS)for(let x=w.x0+.25;x<w.x1;x+=.5)for(let z=w.z0+.25;z<w.z1;z+=.5)if(!S.inSlab(x,z)&&!PED_OUT().some(r=>inR0(x,z,r))&&!inHull(S.hull,x,z)){bad.push('인도 빈틈 '+x.toFixed(1)+','+z.toFixed(1));break}
 for(const [x,z] of [[266,24],[264,30],[336,23],[338,30]])if(!S.inSlab(x,z))bad.push('삼각 자리 빔 '+x+','+z);
 return{rects:rs.length,polys:S.polys.length,curbs:S.curbs.length,bad}};
const API=W.DEPT_YARD={L,stat:{}};
if(typeof module!=='undefined'){module.exports=API;return}
// ---------- 2. jyp 자료 정리(jyp.js가 만들기 전에) ----------
const inR=(X,Z,r,m=0)=>X>r.x0-m&&X<r.x1+m&&Z>r.z0-m&&Z<r.z1+m;
const PAVED=[...LANES,...STALLS,...WALKS,DECK,...TK.PAVE];
const isPaved=(X,Z,m)=>PAVED.some(r=>inR(X,Z,r,m));
function fixJyp(){const D=W.JYP_DATA;if(!D||D.__yard)return;D.__yard=1;
 const loc=(X,Z)=>[X-260,18-Z],wld=(x,y)=>[x+260,18-y];
 const bb=p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of p.o){const [X,Z]=wld(v[0],v[1]);x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z)}return{x0,x1,z0,z1}};
 // 칸·차로에 걸린 화단 띠(둘레 U자·남쪽 비스듬한 화단 2)를 걷고, 남는 조각만 네모로 다시
 // 보도·광장 한 판(1b): 옛 jyp 바깥 보도 판·바깥 광장 판(삼각 구멍 2 — 문 앞 잔디로 보이던 것)을 걷고 dept_yard가 한 판으로 그림. 건물 선 = 옛 광장 판 첫 구멍
 const PZ=D.prisms.find(p=>p.m==='plaza'&&p.h.length>=3);if(PZ)API.bld=PZ.h[0].map(v=>wld(v[0],v[1]));
 D.prisms=D.prisms.filter(p=>!(p.m==='walk'&&p.z1<1)&&p!==PZ);
 if(API.bld)API.slab=L.slabBuild(API.bld);
 const ring=[];D.prisms=D.prisms.filter(p=>{if(p.z1>1||!(p.m==='planter'||p.m==='grass2'))return true;const b=bb(p);
  if(b.x1-b.x0>80&&b.z1-b.z0>80){ring.push(p.m);return false}/* 둘레 U자 띠 */
  if(b.z0>12&&b.z1<36&&b.x1-b.x0<15)return false;/* 남쪽 비스듬한 화단(서·동) — 차로·보도가 지나감 */
  return true});
 const band=BAND;
 const rp=(r,m,z0,z1,ins)=>({m,o:[loc(r.x0+ins,r.z0+ins),loc(r.x1-ins,r.z0+ins),loc(r.x1-ins,r.z1-ins),loc(r.x0+ins,r.z1-ins)],h:[],z0,z1,curb:m==='grass2'});
 for(const r of band){D.prisms.push(rp(r,'planter',-.4,.35,0));D.prisms.push(rp(r,'grass2',.35,.4,.15))}
 for(const r of GREEN){D.prisms.push(rp(r,'planter',-.4,.35,0));D.prisms.push(rp(r,'grass2',.35,.4,.15))}
 // 나무·가로등·서 있는 사람: 칸·차로·보도·옮긴 서쪽 길 위면 걷음 · 정문 앞 광장 나무·가로등은 모두 걷고 줄 맞춰 다시(광수 06:30)
 const off=t=>{const [X,Z]=wld(t[0],t[1]);return isPaved(X,Z,.9)||(API.slab&&API.slab.inSlab(X,Z))||inR(X,Z,ROADX.road,.9)||inR(X,Z,ROADX.apron,.9)||inR(X,Z,RAMP_HOLE,1.2)||inR(X,Z,STAFF_HOLE,1.2)||inR(X,Z,IN_HOLE,1.2)||inR(X,Z,TK.HOLE,1.2)||inR(X,Z,TK.BOOTH,1.5)||inR(X,Z,TK.BERM,.5)||(Z<TK.SCREEN_Z+1&&Z>TK.SCREEN_Z-1&&X>TK.SCREEN[0]-1&&X<TK.SCREEN[1]+1)};
 const offP=t=>{const [X,Z]=wld(t[0],t[1]);return off(t)||inR(X,Z,PLAZA)};
 const n0=D.trees.length;D.trees=D.trees.filter(t=>!offP(t));const l0=D.lamps.length;D.lamps=D.lamps.filter(t=>!offP(t));const p0=D.people.length;D.people=D.people.filter(t=>!off(t));
 // 조경 띠 나무: 같은 간격 한 줄(흔들림 없음), 크기만 조금씩 — 광장 띠(깊이 10 m 이하)는 PLAZA_TREES 격자로
 const RG=rng(1213);let add=0;
 const isPlaza=r=>r.x0>=PLAZA.x0&&r.x1<=PLAZA.x1&&r.z0>=PLAZA.z0&&r.z1<=PLAZA.z1&&Math.min(r.x1-r.x0,r.z1-r.z0)<=10;
 for(const r of GREEN){if(isPlaza(r))continue;const w=r.x1-r.x0,d=r.z1-r.z0,long=Math.max(w,d),big=Math.min(w,d)>=3;const n=Math.floor(long/(big?6.5:4.5));
  for(let k=0;k<n;k++){const f=(k+.5)/n,X=w>d?r.x0+w*f:(r.x0+r.x1)/2,Z=w>d?(r.z0+r.z1)/2:r.z0+d*f;const [x,y]=loc(X,Z);
   if(Math.hypot(X-BOARD_IN[0],Z-BOARD_IN[1])<3)continue;/* 손님 주차 안내판 앞·뒤 비움 */D.trees.push(big?[x,y,.4,.85+RG()*.12,0]:[x,y,.4,.78+RG()*.12,1]);add++}}
 for(const [X,Z,big] of PLAZA_TREES){const [x,y]=loc(X,Z);D.trees.push(big?[x,y,.4,.95,0]:[x,y,.4,.85,1]);add++}
 for(let X=TK.SCREEN[0]+3;X<TK.SCREEN[1];X+=6.5){const [x,y]=loc(X,TK.TREE_Z);D.trees.push([x,y,.4,.8+RG()*.12,1]);add++}/* 하역 트럭길 북쪽 가림 나무 줄(12/13 하역 지하 1안) */
 {let n=0;for(const t of D.trees){const [X,Z]=wld(t[0],t[1]);for(const [x,z,w] of DOORS){const hw=Math.max(1.5,(w||3)/2);const cz=Math.max(-30,Math.min(0,z));let nx=x-300,nz=z-cz;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const d=(X-x)*nx+(Z-z)*nz,tt=Math.abs((X-x)*-nz+(Z-z)*nx);if(d>-.2&&d<5.5&&tt<hw+1.5)n++}}API.stat.doorTrees=n}/* 문 앞 4 m(+수관 1.5 m) 안 jyp 나무 수 — 0이어야 함 */
 API.stat.jyp={trees:[n0,D.trees.length,add],lamps:[l0,D.lamps.length],people:[p0,D.people.length],ring,band:band.length}}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
try{fixJyp()}catch(e){console.warn('yard jyp',e)}
// ---------- 3. 3D ----------
const boot=()=>{if(/[?&](nojyp|noyard)/.test(location.search))return;const S=W.SIM;if(!S||!S.scene||!W.JYP||!W.JYP.root||!W.CARMODELS){setTimeout(boot,500);return}try{init(S)}catch(e){console.warn('yard',e)}};setTimeout(boot,300);
function init(S){
const T=S.THREE;const C=new T.Color();
const col=h=>C.set(h).convertSRGBToLinear();
function Acc(){return{p:[],n:[],c:[],u:[]}}
function tri(a,A,B,Cc,n,h,uv){const c=col(h);for(const v of [A,B,Cc]){a.p.push(v[0],v[1],v[2]);a.n.push(n[0],n[1],n[2]);a.c.push(c.r,c.g,c.b);if(uv)a.u.push(v[3]||0,v[4]||0)}}
// 면(점 4개, 반시계로 볼 쪽에서) — 법선 n
function q4(a,A,B,Cc,D,n,h,uv){tri(a,A,B,Cc,n,h,uv);tri(a,A,Cc,D,n,h,uv)}
const UP=[0,1,0];
// 땅에 눕힌 네모(위에서 반시계): uv = 시뮬 좌표 × s
function flat(a,x0,x1,z0,z1,y,h,s){const u=s||0;q4(a,[x0,y,z0,x0*u,-z0*u],[x0,y,z1,x0*u,-z1*u],[x1,y,z1,x1*u,-z1*u],[x1,y,z0,x1*u,-z0*u],UP,h,!!s)}
// 방향 있는 띠(가운데 cx,cz, 길이 방향 ux,uz, 반길이 hl, 반폭 hw)
function band(a,cx,cz,ux,uz,hl,hw,y,h){const vx=-uz,vz=ux;const P=(s,t)=>[cx+ux*s+vx*t,y,cz+uz*s+vz*t];const A=P(-hl,-hw),B=P(hl,-hw),Cc=P(hl,hw),D=P(-hl,hw);
 // 위에서 보이게 감김 맞춤
 const cr=(B[0]-A[0])*(D[2]-A[2])-(B[2]-A[2])*(D[0]-A[0]);if(cr>0)q4(a,A,D,Cc,B,UP,h);else q4(a,A,B,Cc,D,UP,h)}
function box(a,x0,x1,y0,y1,z0,z1,h,top,noBot=true){const t=top||h;
 q4(a,[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],UP,t);
 q4(a,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],h);q4(a,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],h);
 q4(a,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],h);q4(a,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],h)}
// 돌린 상자(가운데 cx,cz, 길이 방향 ux,uz)
function rbox(a,cx,cz,ux,uz,L2,W2,y0,y1,h,top){const vx=-uz,vz=ux;const P=(s,t,y)=>[cx+ux*s+vx*t,y,cz+uz*s+vz*t];const t=top||h;
 const c=[P(-L2,-W2,0),P(L2,-W2,0),P(L2,W2,0),P(-L2,W2,0)];const Y=(p,y)=>[p[0],y,p[2]];
 const cr=(c[1][0]-c[0][0])*(c[3][2]-c[0][2])-(c[1][2]-c[0][2])*(c[3][0]-c[0][0]);const o=cr>0?[0,3,2,1]:[0,1,2,3];const k=o.map(i=>c[i]);
 q4(a,Y(k[0],y1),Y(k[1],y1),Y(k[2],y1),Y(k[3],y1),UP,t);
 for(let i=0;i<4;i++){const p=k[i],q=k[(i+1)%4];const ex=q[0]-p[0],ez=q[2]-p[2],l=Math.hypot(ex,ez)||1;const n=[ez/l,0,-ex/l];q4(a,Y(q,y0),Y(p,y0),Y(p,y1),Y(q,y1),n,h)}}
function cyl(a,x,z,r,y0,y1,seg,h,top){const c=col(h);for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;const P=(an,y)=>[x+Math.cos(an)*r,y,z+Math.sin(an)*r];const n0=[Math.cos((a0+a1)/2),0,Math.sin((a0+a1)/2)];q4(a,P(a0,y0),P(a0,y1),P(a1,y1),P(a1,y0),n0,h);if(top)tri(a,[x,y1,z],P(a1,y1),P(a0,y1),UP,top)}}
function geo(a){if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));if(a.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(a.u,2));g.computeBoundingSphere();return g}
const cvT=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
// 재질
const asphT=cvT(256,256,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<5200;i++){const v=170+r()*85|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5)}for(let i=0;i<14;i++){g.fillStyle=`rgba(120,120,120,${.05+r()*.08})`;g.beginPath();g.ellipse(r()*w,r()*h,8+r()*30,5+r()*16,r()*3,0,7);g.fill()}});asphT.wrapS=asphT.wrapT=T.RepeatWrapping;
const pavT=cvT(256,256,(g,w,h)=>{/* 고급 돌판(광수 06:31 — 사진 yard_eye_03): 화강석 판 1.2×0.6 m 엇갈림(256 px = 2.4 m), 판마다 톤 차이 + 잔 알갱이, 줄눈 */
 g.fillStyle='#77726a';g.fillRect(0,0,w,h);const r=rng(9);const pw=128,ph=64;
 for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const o=(j%2)*64,x=i*pw+o,y=j*ph;const v=178+r()*30|0;g.fillStyle=`rgb(${v},${v-5},${v-13})`;g.fillRect(x+2,y+2,pw-4,ph-4);
  const gr=g.createLinearGradient(x,y,x+pw,y+ph);gr.addColorStop(0,'rgba(255,255,255,.06)');gr.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=gr;g.fillRect(x+2,y+2,pw-4,ph-4);
  for(let k=0;k<420;k++){const d=r()<.55,a=.12+r()*.18;g.fillStyle=d?`rgba(80,76,70,${a})`:`rgba(255,252,246,${a})`;const px=x+3+r()*(pw-6),py=y+3+r()*(ph-6);if(px>0&&px<w)g.fillRect(px,py,1.6,1.6)}}});pavT.wrapS=pavT.wrapT=T.RepeatWrapping;
const MAT={
 asph:new T.MeshLambertMaterial({map:asphT,vertexColors:true,fog:false}),
 pav:new T.MeshLambertMaterial({map:pavT,vertexColors:true,fog:false}),
 paint:new T.MeshLambertMaterial({vertexColors:true,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),
 solid:new T.MeshLambertMaterial({vertexColors:true,fog:false}),
 lamp:new T.MeshLambertMaterial({color:'#f4f1e6',emissive:'#fff2d0',emissiveIntensity:0,fog:false}),
};
const A={asph:Acc(),pav:Acc(),paint:Acc(),solid:Acc(),lamp:Acc()};const RP=Acc(),RM=Acc();
const COL={asph:'#5b5e63',road:'#55585d',deck:'#a6a39c',deckJ:'#7d7a73',line:'#f2f0e8',yel:'#e8b828',blue:'#2f63b8',green:'#3f8f5f',walk:'#ffffff',curb:'#c9c5bc',hatch:'#e8b828',edge:'#7f7a71',tact:'#e5b623'};
// --- 바닥 판: 차로·칸(아스팔트), 서쪽 덮개(콘크리트), 인도(돌판) ---
const YP=Y0+.004,YD=Y0+.008,YW=Y0+.12;
const as=.25;
const inDeck=r=>r.x0>=DECK.x0-.01&&r.x1<=DECK.x1+.01&&r.z0>=DECK.z0-.01&&r.z1<=DECK.z1+.01;
for(const r of LANES)if(!inDeck(r))flat(A.asph,r.x0,r.x1,r.z0,r.z1,Y0,r.z0>=73?COL.road:COL.asph,as);
for(const s of STALLS){if(inDeck(s))continue;flat(A.asph,s.x0,s.x1,s.z0,s.z1,Y0,COL.asph,as)}
{const d=DECK;flat(A.asph,d.x0,d.x1,d.z0,d.z1,Y0,COL.deck,as);/* 서쪽 덮개 판: 콘크리트 + 줄눈(8.1 m마다) + 신축 이음(27 m마다 철판 줄) */
 for(let z=d.z0+8.1;z<d.z1-1;z+=8.1)band(A.paint,(d.x0+d.x1)/2,z,1,0,(d.x1-d.x0)/2,.02,YP,COL.deckJ);
 for(const z of [-47,-20,7])band(A.paint,(d.x0+d.x1)/2,z,1,0,(d.x1-d.x0)/2,.16,YP,'#6d6f72');
 for(const g of GRATES){const cx=(g.x0+g.x1)/2,cz=(g.z0+g.z1)/2;flat(A.paint,g.x0,g.x1,g.z0,g.z1,YP,'#3d4044');for(let k=0;k<24;k++)band(A.paint,cx,g.z0+.1+k*.2,1,0,(g.x1-g.x0)/2-.05,.04,YD,'#6c7075');band(A.paint,g.x0,cz,0,1,2.5,.05,YD,'#8a8d90');band(A.paint,g.x1,cz,0,1,2.5,.05,YD,'#8a8d90')}
 flat(A.paint,d.x1-.25,d.x1-.05,d.z0,d.z1,YP,'#3b3d40')}/* 인도 쪽 배수 홈 */
// 옮긴 서쪽 길 → 손님 들어감 램프 입구 잇는 판 · 남쪽 새 길 서쪽 끝 경사
{const r=ROADX.apron;flat(A.asph,r.x0,r.x1,r.z0,r.z1,.012,COL.road,as)}
q4(A.asph,[235,Y0,73,235*as,-73*as],[234.2,.012,73,234.2*as,-73*as],[234.2,.012,80,234.2*as,-80*as],[235,Y0,80,235*as,-80*as],UP,COL.road,true);
// 보도·광장 = 한 판(1b, 광수 10:00): 돌판 무늬 하나(세계 좌표 uv 1/2.4), 높이 YW 하나, 조각 사이 띠·턱 없음. 판 끝(차로·조경·풀밭 쪽)만 연석 옆면.
const SL=API.slab||L.slabBuild(API.bld||[]);const pu=1/2.4;
for(const r of SL.rects)flat(A.pav,r.x0,r.x1,r.z0,r.z1,YW,'#ffffff',pu);
for(const P of SL.polys){const V=pArea(P)>0?P.slice().reverse():P;for(let k=1;k<V.length-1;k++){const f=v=>[v[0],YW,v[1],v[0]*pu,-v[1]*pu];tri(A.pav,f(V[0]),f(V[k]),f(V[k+1]),UP,'#ffffff',true)}}
function sides(a,x0,x1,y0,y1,z0,z1,h){q4(a,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],h);q4(a,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],h);q4(a,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],h);q4(a,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],h)}
for(const [x0,z0,x1,z1,nx,nz] of SL.curbs){const tx=nz,tz=-nx;const fw=(x1-x0)*tx+(z1-z0)*tz>0;const A0=fw?[x0,z0]:[x1,z1],B0=fw?[x1,z1]:[x0,z0];
 q4(A.solid,[A0[0],-.06,A0[1]],[B0[0],-.06,B0[1]],[B0[0],YW,B0[1]],[A0[0],YW,A0[1]],[nx,0,nz],COL.curb)}
API.stat.slab={rects:SL.rects.length,polys:SL.polys.length,curbs:SL.curbs.length};
// 판 옆면(풀밭 쪽으로 내려가는 면)
for(const r of [...LANES,DECK,R(346,EX1,-56,32),R(343,376.8,38,62),R(312,336,34.5,62)])box(A.solid,r.x0,r.x1,-.06,Y0-.002,r.z0,r.z1,'#6b6e72',null);
// --- 칠: 칸 선·종류·멈춤턱 ---
const LW=.06;
for(const s of STALLS){const zx=s.hx!==0;
 const lc=s.t==='장애인'?COL.blue:s.t==='경차'?'#7fb2e5':COL.line;
 if(s.t==='전기차')flat(A.paint,s.x0+.08,s.x1-.08,s.z0+.08,s.z1-.08,YP,'#4f9a6c');
 if(zx){band(A.paint,s.cx,s.z0,1,0,(s.x1-s.x0)/2,LW,YD,lc);band(A.paint,s.cx,s.z1,1,0,(s.x1-s.x0)/2,LW,YD,lc);const hx=s.hx>0?s.x1:s.x0;band(A.paint,hx-s.hx*LW,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc)}
 else{band(A.paint,s.x0,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc);band(A.paint,s.x1,s.cz,0,1,(s.z1-s.z0)/2,LW,YD,lc);const hz=s.hz>0?s.z1:s.z0;band(A.paint,s.cx,hz-s.hz*LW,1,0,(s.x1-s.x0)/2,LW,YD,lc)}
 const hx=s.hx?(s.hx>0?s.x1-.75:s.x0+.75):s.cx,hz=s.hz?(s.hz>0?s.z1-.75:s.z0+.75):s.cz;const ux=s.hx?0:1,uz=s.hx?1:0;/* 멈춤턱 */
 rbox(A.solid,hx,hz,ux,uz,.8,.09,Y0,Y0+.1,'#3a3c3f','#3a3c3f');band(A.paint,hx+ux*-.45,hz+uz*-.45,ux,uz,.2,.092,Y0+.102,COL.yel);band(A.paint,hx+ux*.45,hz+uz*.45,ux,uz,.2,.092,Y0+.102,COL.yel)}
// --- 차로 칠: 가운데 선·화살표·글씨·건널목(자료 = L.ARROWS·TEXTS·dashSegs, 겹침 검사 L.paintCheck) ---
function arrow(cx,cz,ux,uz,len,h){const hl=len*.32;band(A.paint,cx-ux*hl*.6,cz-uz*hl*.6,ux,uz,len*.5-hl*.3,.15,YD,h);const tx=cx+ux*(len*.5-hl),tz=cz+uz*(len*.5-hl),vx=-uz,vz=ux;
 const P=[[tx+vx*.5,YD,tz+vz*.5],[tx+ux*hl,YD,tz+uz*hl],[tx-vx*.5,YD,tz-vz*.5]];const cr=(P[1][0]-P[0][0])*(P[2][2]-P[0][2])-(P[1][2]-P[0][2])*(P[2][0]-P[0][0]);if(cr>0)tri(A.paint,P[0],P[2],P[1],UP,h);else tri(A.paint,P[0],P[1],P[2],UP,h)}
for(const o of [-.12,.12])band(A.paint,(235+376.8)/2,76.5+o,1,0,(376.8-235)/2,.06,YD,COL.yel);
for(const z of [73.3,79.7])for(let x=235.5;x<376;x+=1){if(z<75&&((x>253&&x<262)||(x>335&&x<344)))continue;band(A.paint,x+.5,z,1,0,.5,.05,YD,COL.line)}
for(const d of L.dashSegs())flat(A.paint,d.x0,d.x1,d.z0,d.z1,YD,COL.line);
for(const [cx,cz,ux,uz,len] of ARROWS)arrow(cx,cz,ux,uz,len,COL.line);
for(const W0 of XWALKS){const [x0,x1,z0,z1]=W0,d=xwAxis(W0);for(const r of xwBars(W0))flat(A.paint,r.x0,r.x1,r.z0,r.z1,YD,COL.walk);
 /* 건널목 양 끝 인도에 노란 점자 블록(0.6 m) */const y=YW+.004;
 for(const s of [-1,1]){const r=d==='x'?(s<0?R(x0-.6,x0,z0,z1):R(x1,x1+.6,z0,z1)):(s<0?R(x0,x1,z0-.6,z0):R(x0,x1,z1,z1+.6));if(WALKS.some(w=>r.x0>=w.x0-.01&&r.x1<=w.x1+.01&&r.z0>=w.z0-.01&&r.z1<=w.z1+.01)){flat(A.paint,r.x0,r.x1,r.z0,r.z1,y,COL.tact);
   const nx=Math.max(1,Math.round((r.x1-r.x0)/.3)),nz=Math.max(1,Math.round((r.z1-r.z0)/.3));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const cx=r.x0+(i+.5)*(r.x1-r.x0)/nx,cz=r.z0+(j+.5)*(r.z1-r.z0)/nz;flat(A.paint,cx-.05,cx+.05,cz-.05,cz+.05,y+.003,'#f6cf4a')}}}}
// --- 서 있는 것 ---
const SOL=A.solid;
const inG=(x,z)=>GREEN.some(r=>inR(x,z,r));const inW=(x,z)=>SL.inSlab(x,z);
function fence(x0,z0,x1,z1,h,c,y0=Y0){const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,n=Math.max(1,Math.round(l/2.4));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;rbox(SOL,x,z,ux,uz,.04,.04,y0,y0+h,c,c)}
 for(const y of [.12,h*.5,h-.04])rbox(SOL,(x0+x1)/2,(z0+z1)/2,ux,uz,l/2,.025,y0+y-.025,y0+y+.025,c,c);
 for(let k=0;k<n*4;k++){const t=(k+.5)/(n*4),x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;rbox(SOL,x,z,ux,uz,.012,.012,y0+.12,y0+h-.04,c,c)}}/* 세로 살 0.6 m */
// 둘레 울타리(광수 06:37 — 차는 차단기로만): 조경 띠 위 펜스(높이 1.2, 진한 회녹색)
const FC='#46504a',GY=.4;
fence(236.35,-79.8,236.35,72.6,1.2,FC,GY);fence(236.35,-80.3,240.5,-80.3,1.2,FC);/* 램프 입구 판 쪽 */fence(236.35,72.6,242.1,72.6,1.2,FC,GY);/* 서쪽 길 쪽 · 남쪽 길 쪽 */
fence(346.2,-65.7,EX1+1.1,-65.7,1.2,FC,GY);fence(EX1+1.1,-65.7,EX1+1.1,37.8,1.2,FC,GY);/* 직원 북·동 */
fence(346,38,EX1,38,1.2,FC);/* 직원 남 이음 ↔ 손님 보도(건널목 343~346은 비움) */
fence(377.9,38.2,377.9,64.2,1.2,FC,GY);fence(343,64,377.9,64,1.2,FC,GY);fence(343.3,64.3,343.3,72.6,1.2,FC);fence(312.2,72.6,336,72.6,1.2,FC,GY);/* 남동 손님 둘레 */
// 램프 입구 둘레: 콘크리트 턱 + 난간
box(SOL,242.5,253.4,Y0,Y0+.55,40,40.35,'#bdb9b1','#cfcac1');fence(242.5,40.2,253.4,40.2,1.1,'#7c8288',Y0+.55);
// 나가는 램프 땅 위 출구: 경사 바닥(아스팔트 + 가운데 선) · 양옆 옹벽(안쪽 면) · 터널 입구 머리벽 + 검은 입구 · 옹벽 위 턱 + 난간
/* 큰 바깥 풀밭(index.html y −0.12)이 램프를 덮으므로: 램프 메시를 먼저 그리고(renderOrder −3), 구멍 자리에 색 없는 깊이 판(−2)을 그려 풀밭이 그 자리에 안 그려지게 */
{const h=RAMP_HOLE,yb=Y0-RAMP_D,yr=z=>Y0-RAMP_D*(h.z1-z)/(h.z1-h.z0);
 q4(RP,[h.x0,yb,h.z0],[h.x0,Y0,h.z1],[h.x1,Y0,h.z1],[h.x1,yb,h.z0],UP,'#5b5e63');
 const cxm=(h.x0+h.x1)/2;for(let z=h.z0+1;z<h.z1-1;z+=4){const a=yr(z)+.01,b=yr(z+2)+.01;q4(RP,[cxm-.07,a,z],[cxm-.07,b,z+2],[cxm+.07,b,z+2],[cxm+.07,a,z],UP,COL.yel)}
 for(const [x,nx] of [[h.x0,1],[h.x1,-1]]){const P=[x,Y0,h.z0],Q=[x,yb,h.z0],U=[x,Y0,h.z1];tri(RP,P,Q,U,[nx,0,0],'#b9b4aa');tri(RP,P,U,Q,[nx,0,0],'#b9b4aa')}/* 옹벽 안쪽 면(두 감김) */
 const q2=(a,b,c,d,col)=>{q4(RP,a,b,c,d,[0,0,1],col);q4(RP,a,d,c,b,[0,0,1],col)};
 q2([h.x0,yb+3.3,h.z0+.02],[h.x1,yb+3.3,h.z0+.02],[h.x1,Y0,h.z0+.02],[h.x0,Y0,h.z0+.02],'#c4bfb5');/* 머리벽 */
 q2([h.x0,yb,h.z0+.03],[h.x1,yb,h.z0+.03],[h.x1,yb+3.3,h.z0+.03],[h.x0,yb+3.3,h.z0+.03],'#15171a');/* 터널 입구(어두움, 옹벽 사이 전체) */
 for(let k=0;k<12;k++)rbox(RP,h.x0+.6+(k+.5)*(h.x1-h.x0-1.2)/12,h.z0+.06,1,0,(h.x1-h.x0-1.2)/24,.03,yb+3.05,yb+3.3,k%2?'#2b2b2b':COL.yel);/* 높이 제한 띠 */
 box(SOL,h.x0-.5,h.x0,Y0,Y0+.55,h.z0,72.6,'#bdb9b1','#cfcac1');box(SOL,h.x1,h.x1+.5,Y0,Y0+.55,h.z0,72.6,'#bdb9b1','#cfcac1');/* 옹벽 위 턱 */
 fence(h.x0-.25,h.z0+.3,h.x0-.25,72.6,1.1,'#7c8288',Y0+.55);fence(h.x1+.25,h.z0+.3,h.x1+.25,72.6,1.1,'#7c8288',Y0+.55)}
// 땅 위 트인 램프(동서 방향) 한 틀: h = 트인 구간, D = 터널 입구 깊이, east = 땅 쪽이 동쪽 끝인가, mid = 가운데 선 색(두 방향 노랑·한 방향 흰 점선)
//  경사 바닥 + 가운데 선 + 양옆 옹벽 안쪽 면 + 터널 머리벽·검은 입구 + 높이 제한 띠 + 옹벽 위 턱·난간(땅 쪽 끝은 트임)
function trenchX(h,D,east,mid,limH){const yb=Y0-D,xt=east?h.x1:h.x0,xp=east?h.x0:h.x1,sg=east?1:-1,yr=x=>Y0-D*Math.abs(xt-x)/(h.x1-h.x0);
 q4(RP,[xt,Y0,h.z0],[xp,yb,h.z0],[xp,yb,h.z1],[xt,Y0,h.z1],UP,'#5b5e63');q4(RP,[xt,Y0,h.z0],[xt,Y0,h.z1],[xp,yb,h.z1],[xp,yb,h.z0],UP,'#5b5e63');
 const czm=(h.z0+h.z1)/2;for(let x=h.x0+1;x<h.x1-1;x+=4){const x2=Math.min(x+2,h.x1),a=yr(x)+.01,b=yr(x2)+.01;for(const w of [[czm-.07,czm+.07]]){q4(RP,[x,a,w[0]],[x,a,w[1]],[x2,b,w[1]],[x2,b,w[0]],UP,mid);q4(RP,[x,a,w[0]],[x2,b,w[0]],[x2,b,w[1]],[x,a,w[1]],UP,mid)}}
 for(const [z,nz] of [[h.z0,1],[h.z1,-1]]){const P=[xt,Y0,z],Q=[xp,yb,z],U=[xp,Y0,z];tri(RP,P,Q,U,[0,0,nz],'#b9b4aa');tri(RP,P,U,Q,[0,0,nz],'#b9b4aa')}/* 옹벽 안쪽 면 */
 const xw=xp+sg*.02,q2=(a,b,c,d,col)=>{q4(RP,a,b,c,d,[sg,0,0],col);q4(RP,a,d,c,b,[sg,0,0],col)},ph=Math.min(D-.45,limH+.3);
 q2([xw,yb+ph,h.z0],[xw,yb+ph,h.z1],[xw,Y0,h.z1],[xw,Y0,h.z0],'#c4bfb5');/* 머리벽 */
 q2([xw+sg*.01,yb,h.z0],[xw+sg*.01,yb,h.z1],[xw+sg*.01,yb+ph,h.z1],[xw+sg*.01,yb+ph,h.z0],'#15171a');/* 터널 입구 */
 const nb=Math.round((h.z1-h.z0)/.8);for(let k=0;k<nb;k++)rbox(RP,xp+sg*.06,h.z0+.4+(k+.5)*(h.z1-h.z0-.8)/nb,0,1,(h.z1-h.z0-.8)/nb/2,.03,yb+limH,yb+limH+.25,k%2?'#2b2b2b':COL.yel);/* 높이 제한 띠 */
 box(SOL,h.x0,h.x1,Y0,Y0+.55,h.z0-.5,h.z0,'#bdb9b1','#cfcac1');box(SOL,h.x0,h.x1,Y0,Y0+.55,h.z1,h.z1+.5,'#bdb9b1','#cfcac1');const xb=east?h.x0-.5:h.x1;box(SOL,xb,xb+.5,Y0,Y0+.55,h.z0-.5,h.z1+.5,'#bdb9b1','#cfcac1');/* 옹벽 위 턱 */
 const f0=east?h.x0+.3:h.x0,f1=east?h.x1:h.x1-.3;fence(f0,h.z0-.25,f1,h.z0-.25,1.1,'#7c8288',Y0+.55);fence(f0,h.z1+.25,f1,h.z1+.25,1.1,'#7c8288',Y0+.55);fence(xp-sg*.25,h.z0-.25,xp-sg*.25,h.z1+.25,1.1,'#7c8288',Y0+.55)}
// 직원 램프 땅 위 트인 끝(지하1층 직원 전용, 두 방향): 동쪽 땅 → 서쪽 터널(깊이 2.75, 높이 제한 2.1 m) + 마당 입구 화살표·표지
trenchX(STAFF_HOLE,STAFF_D,true,COL.yel,2.1);fence(343.3,72.6,374.6,72.6,1.2,FC);arrow(377.1,68.6,0,-1,3,COL.line);
// 손님 들어감 램프 땅 위 트인 구간(광수 10:25 — 풀밭이었음): 서쪽 길 마당(x 240.5, 땅) → 동쪽 터널(x 275.5, 깊이 3.9, 높이 제한 2.3 m) — 한 방향 2줄(흰 선)
trenchX(IN_HOLE,IN_D,false,COL.line,2.3);
// ---------- 하역 트럭길·트럭 전용 램프 3D(하역 지하 1안 12/13 18:12) ----------
const TKS=[];/* 입구 높이 제한 표지판 자리(아래 묶음에서 그림판) */
{const h=TK.HOLE,yb=Y0-TK.D;
 // 트럭길 판(아스팔트) + 서쪽 길 → 트럭길 오르막 + 길 칠(노랑 가운데 두 줄·흰 가장자리)
 for(const r of [TK.ROAD,TK.FILLET,R(235,241,TK.CORNER2.z0,TK.CORNER2.z1)]){flat(A.asph,r.x0,r.x1,r.z0,r.z1,Y0,COL.road,as);box(SOL,r.x0,r.x1,-.06,Y0-.002,r.z0,r.z1,'#6b6e72',null)}
 {const c=TK.CORNER;flat(A.asph,c.x0,c.x1,c.z0,c.z1,.012,COL.road,as);q4(A.asph,[235,Y0,TK.CORNER2.z0,235*as,-TK.CORNER2.z0*as],[234.2,.012,TK.CORNER2.z0,234.2*as,-TK.CORNER2.z0*as],[234.2,.012,TK.FILLET.z1,234.2*as,-TK.FILLET.z1*as],[235,Y0,TK.FILLET.z1,235*as,-TK.FILLET.z1*as],UP,COL.road,true)}
 for(const o of [-.12,.12])band(A.paint,(TK.FILLET.x1+TK.ROAD.x1)/2,(TK.EB+TK.WB)/2+o,1,0,(TK.ROAD.x1-TK.FILLET.x1)/2,.06,YD,COL.yel);
 for(const z of [TK.ROAD.z1-.15,TK.ROAD.z0+.15])band(A.paint,(TK.FILLET.x1+TK.ROAD.x1)/2,z,1,0,(TK.ROAD.x1-TK.FILLET.x1)/2,.06,YD,COL.line);
 // 트인 램프: 경사 바닥(꺾은선 tkY, 조각 2 m) + 가운데 노랑 두 줄 + 양옆 옹벽 안쪽 면 + 위 턱·난간 + 터널 머리벽·검은 입구·높이 제한 띠
 const xs=[];for(let x=h.x0;x<h.x1-1e-6;x+=2)xs.push(x);xs.push(h.x1);
 for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1],ya=Y0+tkY(a),yb2=Y0+tkY(b);q4(RP,[a,ya,h.z0],[a,ya,h.z1],[b,yb2,h.z1],[b,yb2,h.z0],UP,'#5b5e63');
  for(const o of [-.12,.12]){const z=(h.z0+h.z1)/2+o;q4(RP,[a,ya+.01,z-.06],[a,ya+.01,z+.06],[b,yb2+.01,z+.06],[b,yb2+.01,z-.06],UP,COL.yel)}
  q4(RP,[a,ya,h.z0],[b,yb2,h.z0],[b,Y0,h.z0],[a,Y0,h.z0],[0,0,1],'#b9b4aa');q4(RP,[b,yb2,h.z1],[a,ya,h.z1],[a,Y0,h.z1],[b,Y0,h.z1],[0,0,-1],'#b9b4aa')}/* 옹벽 안쪽 면(감김 = 트인 쪽) */
 const ph=Math.min(TK.D-.45,TK.LIM+.3),xw=h.x1+.02;
 q4(RP,[xw,yb+ph,h.z0],[xw,yb+ph,h.z1],[xw,Y0,h.z1],[xw,Y0,h.z0],[-1,0,0],'#c4bfb5');q4(RP,[xw+.01,yb,h.z0],[xw+.01,yb,h.z1],[xw+.01,yb+ph,h.z1],[xw+.01,yb+ph,h.z0],[-1,0,0],'#6A6E73');/* 터널 안(진한 회색 — 그늘 면이라 밝게 칠함 — 12/13 눈검사: 새까만 구멍 X) */
 {const xi=xw+.005;for(const yy of [3.35,2.75])q4(RP,[xi,yb+yy,h.z0+1.0],[xi,yb+yy,h.z1-1.0],[xi,yb+yy+.14,h.z1-1.0],[xi,yb+yy+.14,h.z0+1.0],[-1,0,0],'#FFF6EA');/* 터널 천장 불빛 띠 2줄(높이 제한 띠 밑 — 원근으로 안쪽 줄이 낮게) */
  for(const zz of [h.z0+.35,h.z1-.35])q4(RP,[xi,yb,zz-.18],[xi,yb,zz+.18],[xi,yb+.25,zz+.18],[xi,yb+.25,zz-.18],[-1,0,0],'#8f8a80');/* 안쪽 연석 */
  q4(RP,[xi,yb+.01,(h.z0+h.z1)/2-.17],[xi,yb+.01,(h.z0+h.z1)/2+.17],[xi,yb+.6,(h.z0+h.z1)/2+.06],[xi,yb+.6,(h.z0+h.z1)/2-.06],[-1,0,0],'#c8a43c')}/* 안으로 이어지는 노랑 가운데 줄(원근) */
 {const nb=Math.round((h.z1-h.z0)/.8);for(let k=0;k<nb;k++)rbox(RP,h.x1-.06,h.z0+.4+(k+.5)*(h.z1-h.z0-.8)/nb,0,1,(h.z1-h.z0-.8)/nb/2,.03,yb+TK.LIM,yb+TK.LIM+.25,k%2?'#2b2b2b':COL.yel)}
 box(SOL,h.x0,h.x1+.5,Y0,Y0+.55,h.z0-.5,h.z0,'#bdb9b1','#cfcac1');box(SOL,h.x0,h.x1+.5,Y0,Y0+.55,h.z1,h.z1+.5,'#bdb9b1','#cfcac1');box(SOL,h.x1,h.x1+.5,Y0,Y0+.55,h.z0,h.z1,'#bdb9b1','#cfcac1');
 fence(h.x0+.3,h.z0-.25,h.x1+.3,h.z0-.25,1.1,'#7c8288',Y0+.55);fence(h.x0+.3,h.z1+.25,h.x1+.3,h.z1+.25,1.1,'#7c8288',Y0+.55);fence(h.x1+.25,h.z0-.25,h.x1+.25,h.z1+.25,1.1,'#7c8288',Y0+.55);
 // 램프 바닥 끝 배수 도랑(철망 덮개, 덮인 곳 앞) — 빗물이 지하 하역장으로 안 들어가게
 {const x=h.x1-1.2,y=Y0+tkY(x)+.012;q4(RP,[x-.25,y,h.z0+.2],[x-.25,y,h.z1-.2],[x+.25,y,h.z1-.2],[x+.25,y,h.z0+.2],UP,'#3a3d40');for(let z=h.z0+.4;z<h.z1-.3;z+=.3)q4(RP,[x-.25,y+.004,z],[x-.25,y+.004,z+.05],[x+.25,y+.004,z+.05],[x+.25,y+.004,z],UP,'#8a8d90')}
 // 입구 높이 제한 문틀(트인 램프 시작 바로 앞, 땅 위): 기둥 2 + 노랑·검정 제한 봉(4.2 m) + 표지판(높이 제한 4.2 m · 하역 트럭 전용)
 {const x=TK.GANTRY_X;for(const z of [h.z0-.45,h.z1+.45])cyl(SOL,x,z,.13,Y0,Y0+TK.LIM+1.25,10,'#5d636a','#6d737a');
  const nb=10;for(let k=0;k<nb;k++)rbox(SOL,x,h.z0-.3+(k+.5)*(h.z1-h.z0+.6)/nb,0,1,(h.z1-h.z0+.6)/nb/2,.09,Y0+TK.LIM,Y0+TK.LIM+.22,k%2?'#2b2b2b':COL.yel,k%2?'#2b2b2b':COL.yel);
  rbox(SOL,x,(h.z0+h.z1)/2,0,1,(h.z1-h.z0)/2+.6,.1,Y0+TK.LIM+.95,Y0+TK.LIM+1.2,'#4a4f55','#4a4f55');
  const sw=3.2,sh=1.6,sy=Y0+TK.LIM+.28;rbox(SOL,x+.02,(h.z0+h.z1)/2,0,1,sw/2+.04,.06,sy-.04,sy+sh*.42+.04,'#2B2A28','#2B2A28');TKS.push([x-.06,(h.z0+h.z1)/2,-1,0,sw,sh*.42,sy])}
 // 차단기(트럭길 들어감·나감 두 줄, 길 양쪽 기둥 — 7 m 길이라 가운데 섬 없음) + 경비 초소
 for(const [z,side] of [[TK.ROAD.z1+.55,-1],[TK.ROAD.z0-.55,1]]){const x=TK.GATE_X;box(SOL,x-.25,x+.25,Y0,Y0+1.05,z-.3,z+.3,'#d9d6cf','#c9c5bc');rbox(SOL,x,z+side*1.7,0,1,1.7,.05,Y0+.95,Y0+1.03,'#f2f0e8','#f2f0e8');for(let k=0;k<4;k++)rbox(SOL,x,z+side*(.5+k*.8),0,1,.2,.055,Y0+.95,Y0+1.035,'#c9362b','#c9362b')}
 {const b=TK.BOOTH;box(SOL,b.x0,b.x1,Y0,Y0+.9,b.z0,b.z1,'#cfcac1','#cfcac1');box(SOL,b.x0+.05,b.x1-.05,Y0+.9,Y0+2.15,b.z0+.05,b.z1-.05,'#9fb4bf','#9fb4bf');box(SOL,b.x0-.25,b.x1+.25,Y0+2.15,Y0+2.45,b.z0-.25,b.z1+.25,'#4a4f55','#5d636a');for(const x of [b.x0+.05,b.x1-.15])box(SOL,x,x+.1,Y0+.9,Y0+2.15,b.z1-.06,b.z1,'#5d636a')}
 // 가림벽(북쪽, 돌판 2.4 m — 트럭길·램프가 대지 밖에서 안 보이게) + 나무 줄은 fixJyp(D.trees)
 box(SOL,TK.SCREEN[0],TK.SCREEN[1],Y0,Y0+2.4,TK.SCREEN_Z-.15,TK.SCREEN_Z+.15,'#D8CBB4','#c9bca4');for(let x=TK.SCREEN[0]+6;x<TK.SCREEN[1];x+=6)box(SOL,x-.02,x+.02,Y0,Y0+2.4,TK.SCREEN_Z+.15,TK.SCREEN_Z+.17,'#c4b79f');
 // 윙 칸 높은 지붕(땅 위 1.2 m) = 풀 둔덕(경사 옆면) — 지하 하역장 윙 옆 하역 칸 위
 {const b=TK.BERM,hb=1.2,i=2.4;q4(SOL,[b.x0+i,Y0+hb,b.z0+i],[b.x0+i,Y0+hb,b.z1-i],[b.x1-i,Y0+hb,b.z1-i],[b.x1-i,Y0+hb,b.z0+i],UP,'#7f9a5a');
  const G2='#7a9455';q4(SOL,[b.x0,Y0,b.z0],[b.x0+i,Y0+hb,b.z0+i],[b.x1-i,Y0+hb,b.z0+i],[b.x1,Y0,b.z0],[0,.9,-.45],G2);q4(SOL,[b.x1,Y0,b.z1],[b.x1-i,Y0+hb,b.z1-i],[b.x0+i,Y0+hb,b.z1-i],[b.x0,Y0,b.z1],[0,.9,.45],G2);
  q4(SOL,[b.x0,Y0,b.z1],[b.x0+i,Y0+hb,b.z1-i],[b.x0+i,Y0+hb,b.z0+i],[b.x0,Y0,b.z0],[-.45,.9,0],G2);q4(SOL,[b.x1,Y0,b.z0],[b.x1-i,Y0+hb,b.z0+i],[b.x1-i,Y0+hb,b.z1-i],[b.x1,Y0,b.z1],[.45,.9,0],G2);
  for(let x=b.x0+i+1.5;x<b.x1-i-1;x+=3)box(SOL,x-.5,x+.5,Y0+hb,Y0+hb+.12,(b.z0+b.z1)/2-.4,(b.z0+b.z1)/2+.4,'#8a8d90','#6d7075');/* 환기 그릴(지하 하역장 배기) */
  // 12/13 눈검사 ⑦ 둔덕 밋밋 → 둘레 테두리 돌(경사 끝) · 꼭대기 산책 디딤돌 줄 · 키 낮은 덤불 무리(색 두 가지)
  for(const [x0_,z0_,x1_,z1_] of [[b.x0-.25,b.z0-.25,b.x1+.25,b.z0],[b.x0-.25,b.z1,b.x1+.25,b.z1+.25],[b.x0-.25,b.z0,b.x0,b.z1],[b.x1,b.z0,b.x1+.25,b.z1]])box(SOL,x0_,x1_,Y0,Y0+.18,z0_,z1_,'#bdb9b1','#cfcac1');
  for(let x=b.x0+i+.8;x<b.x1-i;x+=1.3)box(SOL,x-.35,x+.35,Y0+hb,Y0+hb+.04,b.z0+i+.5,b.z0+i+1.1,'#c9c4ba','#d6d1c7');
  const SH=[[.25,.3,'#5f7d45'],[.6,.75,'#6f8c4f'],[.3,.6,'#58763f'],[.75,.35,'#6f8c4f'],[.45,.8,'#5f7d45'],[.85,.65,'#58763f'],[.15,.7,'#6f8c4f']];
  for(const [u,v,c] of SH){const x=b.x0+i+u*(b.x1-b.x0-2*i),z=b.z0+i+.6+v*(b.z1-b.z0-2*i-.6),r=.55+u*.3,hh=.45+v*.2;cyl(SOL,x,z,r,Y0+hb,Y0+hb+hh,9,c,c);cyl(SOL,x+.08,z-.05,r*.68,Y0+hb+hh,Y0+hb+hh+.22,9,c,'#7f9c5c')}}/* 덤불 = 둥근 두 단 */
}

// 볼라드(인도·건물 앞 ↔ 차로·칸, 1.8 m 간격 — 사람은 틈으로, 차는 못 지나감)
let nBol=0;for(const [x,z] of BOLLS){const y=inW(x,z)?YW:inG(x,z)?GY:Y0;
 cyl(SOL,x,z,.1,y,y+.9,8,'#a7adb3','#c3c8cd');cyl(SOL,x,z,.104,y+.66,y+.74,8,'#e8b828');nBol++}
// 차단기 한 틀(손님 = 번호 인식 입·출 + 출구 무인 정산기, 직원 = 카드): 섬 + 함·팔 + 인식 카메라 + 정산기/카드 읽개 + CCTV 기둥
const SIGNS=[];/* [x,z,nx,nz(보는 쪽),w,h,y,글씨] */
function sign(x,z,nx,nz,w,h,y,key,pole=true){if(pole)cyl(SOL,x-nx*.06,z-nz*.06,.045,Y0,y+h,6,'#8a9096');SIGNS.push([x,z,nx,nz,w,h,y,key])}
sign(379.2,72.7,0,1,1.0,.36,Y0+1.6,'직원');SIGNS.push([379.2,72.765,0,1,.6,.6,Y0+2.05,'속도10']);/* 직원 램프 마당 입구 */
function cctv(x,z,y,fx,fz){rbox(SOL,x+fx*.12,z+fz*.12,fx,fz,.2,.07,y-.07,y+.07,'#eef0f1','#f6f7f8');rbox(SOL,x+fx*.12,z+fz*.12,fx,fz,.22,.09,y+.07,y+.09,'#d7dadd');rbox(SOL,x+fx*.33,z+fz*.33,fx,fz,.012,.05,y-.045,y+.045,'#1b1e22')}
function gateKit(g){const ux=g.ax==='z'?0:1,uz=g.ax==='z'?1:0,L2=g.L/2;const hx=ux*g.tin,hz=uz*g.tin;/* 들어가는 쪽 */
 rbox(SOL,g.x,g.z,ux,uz,L2,.5,Y0,Y0+.18,'#cfcbc2','#d9d5cc');
 for(const e of [-1,1])for(let k=0;k<5;k++){const t=L2-.1-k*.2;band(A.paint,g.x+ux*e*t,g.z+uz*e*t,uz,ux,.48,.1,Y0+.182,k%2?'#2b2b2b':COL.yel)}/* 섬 끝 노랑·검정 */
 for(const e of [-1,1])cyl(SOL,g.x+ux*e*(L2-.3),g.z+uz*e*(L2-.3),.11,Y0+.18,Y0+1.0,8,COL.yel,'#2b2b2b');/* 섬 끝 보호 기둥 */
 for(const d of [1,-1]){const Hx=hx*d,Hz=hz*d,rx=-Hz,rz=Hx;/* 그 차선 진행 방향 H, 오른쪽 r = 차선 쪽 */
  const at=(a,b)=>[g.x+Hx*a+rx*b,g.z+Hz*a+rz*b];
  // 차단기 함 + 팔(차선 위로 3.1 m, 빨간 띠)
  {const [bx,bz]=at(L2-1.1,.25);rbox(SOL,bx,bz,Hx,Hz,.17,.15,Y0+.18,Y0+1.1,'#e0a526','#2e3033');const ax=bx+rx*1.65,az=bz+rz*1.65;rbox(SOL,ax,az,rx,rz,1.5,.035,Y0+.96,Y0+1.04,'#f2f0e8','#f2f0e8');
   for(let k=0;k<4;k++)rbox(SOL,bx+rx*(.5+k*.78),bz+rz*(.5+k*.78),rx,rz,.18,.04,Y0+.959,Y0+1.042,'#d23b2f','#d23b2f');
   const [ex,ez]=at(L2-1.1,3.2);cyl(SOL,ex,ez,.05,Y0,Y0+.95,6,'#3a3c3f','#e8b828')}/* 팔 받침 기둥(차선 건너편) */
  // 번호 인식 카메라(섬 들어오는 끝, 다가오는 차 번호판 쪽) — 손님만
  if(g.kind==='손님'){const [cx,cz]=at(-L2+.55,.2);box(SOL,cx-.05,cx+.05,Y0+.18,Y0+1.05,cz-.05,cz+.05,'#55595e');rbox(SOL,cx,cz,Hx,Hz,.16,.09,Y0+1.0,Y0+1.16,'#2e3033','#2e3033');rbox(SOL,cx-Hx*.165,cz-Hz*.165,Hx,Hz,.006,.05,Y0+1.04,Y0+1.12,'#0d1013');}
  // 함 앞 1.4 m: 손님 들어감 = 입차 화면 기둥, 손님 나감 = 출구 무인 정산기, 직원 = 카드 읽개
  const [px,pz]=at(L2-2.6,.24);
  if(g.kind==='직원'){box(SOL,px-.06,px+.06,Y0+.18,Y0+1.05,pz-.06,pz+.06,'#55595e');rbox(SOL,px,pz,Hx,Hz,.12,.1,Y0+1.0,Y0+1.32,'#2e3033','#2e3033');SIGNS.push([px+rx*.105,pz+rz*.105,rx,rz,.16,.14,Y0+1.1,'카드'])}
  else if(d===1){box(SOL,px-.07,px+.07,Y0+.18,Y0+1.25,pz-.07,pz+.07,'#55595e');rbox(SOL,px,pz,Hx,Hz,.3,.08,Y0+1.2,Y0+1.62,'#22262a','#22262a');SIGNS.push([px+rx*.085,pz+rz*.085,rx,rz,.56,.38,Y0+1.22,'입차'])}
  else{rbox(SOL,px,pz,Hx,Hz,.32,.24,Y0+.18,Y0+.32,'#3a3c3f');rbox(SOL,px,pz,Hx,Hz,.3,.22,Y0+.32,Y0+1.7,'#eceae4','#1f3550');rbox(SOL,px,pz,Hx,Hz,.4,.3,Y0+1.7,Y0+1.78,'#1f3550','#1f3550');/* 정산기 몸통 + 지붕 */
   SIGNS.push([px+rx*.225,pz+rz*.225,rx,rz,.5,1.18,Y0+.42,'정산'])}
 }
 // CCTV 기둥(섬 가운데, 4.2 m) — 두 차선 번호판·운전석을 봄
 cyl(SOL,g.x,g.z,.07,Y0+.18,Y0+4.4,8,'#8a9096','#8a9096');cctv(g.x,g.z,Y0+4.2,-hx,-hz);cctv(g.x,g.z,Y0+3.9,hx,hz);
 if(g.kind==='직원'){const [sx,sz]=[g.x-hx*(L2-.6),g.z-hz*(L2-.6)];cyl(SOL,sx,sz,.045,Y0+.18,Y0+2.3,6,'#8a9096');SIGNS.push([sx-hx*.06,sz-hz*.06,-hx,-hz,.6,.6,Y0+1.6,'속도10'],[sx-hx*.06,sz-hz*.06,-hx,-hz,1.0,.36,Y0+1.15,'직원'])}}
for(const g of GATES)gateKit(g);
// 사전 무인 정산기(인도) — 몸통·화면·지붕 판 '사전 무인 정산'
for(const [x,z,nx,nz] of KIOSK){const ux=-nz,uz=nx;/* 판 가로 방향 */
 rbox(SOL,x,z,ux,uz,.42,.32,YW,YW+.1,'#3a3c3f');rbox(SOL,x,z,ux,uz,.38,.28,YW+.1,YW+1.8,'#eceae4','#eceae4');rbox(SOL,x+nx*.285,z+nz*.285,ux,uz,.3,.01,YW+.95,YW+1.62,'#1f3550');
 rbox(SOL,x,z,ux,uz,.5,.36,YW+2.3,YW+2.38,'#1f3550','#1f3550');for(const s of [-1,1])box(SOL,x+ux*s*.36-.03,x+ux*s*.36+.03,YW+1.8,YW+2.3,z+uz*s*.36-.03,z+uz*s*.36+.03,'#8a9096');
 SIGNS.push([x+nx*.3,z+nz*.3,nx,nz,.52,.62,YW+1.0,'정산'],[x+nx*.3,z+nz*.3,nx,nz,.72,.36,YW+1.88,'사전정산'])}
// 입구 기둥 판(P·주차장 입구·빈칸 판)·요금 안내판
const VAC=[];/* 빈칸 판 [x,z,nx,nz,w,h,y, 이름, 칸 수] */
for(const [x,z,nm,cap] of [[262.6,72.2,'서',80],[344.4,72.2,'동',40]]){box(SOL,x-.08,x+.08,Y0,Y0+3.6,z-.08,z+.08,'#5d636a');rbox(SOL,x,z,1,0,.78,.06,Y0+1.25,Y0+2.6,'#2b2e33','#2b2e33');
 SIGNS.push([x,z+.065,0,1,.9,.9,Y0+2.62,'P'],[x,z+.065,0,1,1.4,.38,Y0+2.15,'입구']);VAC.push([x,z+.07,0,1,1.4,.62,Y0+1.4,nm,cap])}
sign(262.3,63.5,0,1,.9,1.25,Y0+1.0,'요금');sign(344.2,69.2,0,1,.9,1.25,Y0+1.0,'요금');
// 가로등(주차장 LED 8 m) — [x,z,팔 방향,팔 수]; 몇 개에는 CCTV(4.5 m)
let nCam=0;LAMPS.forEach(([x,z,ux,uz,n],i)=>{const y=inG(x,z)?GY:inW(x,z)?YW:Y0;
 cyl(SOL,x,z,.28,y,y+.45,8,'#a9a59d','#bdb9b1');cyl(SOL,x,z,.09,y+.45,y+8,6,'#6f757b');
 for(const s of (n===2?[1,-1]:[1])){const ex=ux*s,ez=uz*s;rbox(SOL,x+ex*.7,z+ez*.7,ex,ez,.7,.035,y+7.9,y+7.98,'#6f757b');
  rbox(SOL,x+ex*1.35,z+ez*1.35,ex,ez,.38,.16,y+7.82,y+7.96,'#3c4146','#3c4146');
  const lx=x+ex*1.35,lz=z+ez*1.35;const vx=-ez,vz=ex;const P=(a,b)=>[lx+ex*a+vx*b,y+7.815,lz+ez*a+vz*b];q4(A.lamp,P(-.33,.12),P(.33,.12),P(.33,-.12),P(-.33,-.12),[0,-1,0],'#ffffff')}
 if(i%2===0&&!PLAZA_LAMPS.includes(LAMPS[i])){cctv(x+ux*.1,z+uz*.1,y+4.5,ux,uz);nCam++}});
// 전기차 충전기
let nCh=0;for(const s of STALLS){if(s.t!=='전기차')continue;const hx=s.hx?(s.hx>0?s.x1+.35:s.x0-.35):s.cx,hz=s.hz?(s.hz>0?s.z1+.35:s.z0-.35):s.cz;const ux=s.hx?0:1,uz=s.hx?1:0;const y=GY;
 rbox(SOL,hx,hz,ux,uz,.3,.18,y,y+.12,'#9a968e','#a8a49c');rbox(SOL,hx,hz,ux,uz,.24,.13,y+.12,y+1.55,'#f1f2f0','#3f8f5f');
 const fx=-s.hx||0,fz=-s.hz||0;rbox(SOL,hx+fx*.135,hz+fz*.135,ux,uz,.15,.006,y+1.05,y+1.35,'#1d2a33','#1d2a33');
 rbox(SOL,hx+fx*.135,hz+fz*.135,ux,uz,.2,.008,y+1.4,y+1.5,'#3f8f5f','#3f8f5f');
 rbox(SOL,hx+fx*.14+ux*.17,hz+fz*.14+uz*.17,ux,uz,.05,.05,y+.75,y+.95,'#2b2d30');
 for(const o of [-.45,.45])cyl(SOL,hx+fx*.55+ux*o,hz+fz*.55+uz*o,.07,Y0,Y0+.85,6,COL.yel,'#2b2b2b');nCh++}
for(const s of STALLS){if(s.t!=='장애인')continue;const hx=s.hx?(s.hx>0?s.x1+.3:s.x0-.3):s.cx,hz=s.hz?(s.hz>0?s.z1+.3:s.z0-.3):s.cz;if(inG(hx,hz)||inW(hx,hz))sign(hx,hz,-(s.hx||0),-(s.hz||0),.42,.55,1.5,'장애판')}
// 땅 칠 글씨: 장애인·전기차·경차(칸 안) + 자료 TEXTS(천천히·직원 전용)
const BOARD=[];
for(const s of STALLS){if(!s.t)continue;const fx=-(s.hx||0),fz=-(s.hz||0);const ux=-fx,uz=-fz;
 const d=SDP/2-1.6;const cx=s.cx+ux*d*.2,cz=s.cz+uz*d*.2;
 if(s.t==='장애인')BOARD.push([cx,cz,ux,uz,1.5,1.5,'휠체어']);else if(s.t==='전기차'){BOARD.push([cx,cz,ux,uz,1.3,1.3,'플러그']);BOARD.push([cx-ux*1.5,cz-uz*1.5,ux,uz,1.6,.55,'전기차'])}else if(s.t==='경차')BOARD.push([cx,cz,ux,uz,1.6,.6,'경차'])}
for(const t of TEXTS)BOARD.push(t);
// 글씨 그림판 한 장(256 칸 4×4)
const KEYS=['P','입구','요금','속도10','직원','장애판','휠체어','플러그','전기차','경차','직원전용','천천히','입차','정산','사전정산','카드'];
const atlas=cvT(1024,1024,(g)=>{g.clearRect(0,0,1024,1024);const cell=(k,f)=>{const i=KEYS.indexOf(k);g.save();g.translate((i%4)*256,Math.floor(i/4)*256);f(g);g.restore()};
 const txt=(t,x,y,s,c,wt=900,mw=236)=>{g.fillStyle=c;g.font=`${wt} ${s}px "Noto Sans KR","Malgun Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';let fs=s;while(g.measureText(t).width>mw&&fs>8){fs--;g.font=`${wt} ${fs}px "Noto Sans KR",sans-serif`}g.fillText(t,x,y)};
 const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
 cell('P',g=>{rr(4,4,248,248,26,'#1f4fa3');rr(14,14,228,228,18,'#2a62c4');txt('P',128,124,210,'#fff')});
 cell('입구',g=>{rr(2,64,252,128,10,'#1f4fa3');txt('주차장 입구',128,128,62,'#fff',800)});
 cell('요금',g=>{rr(10,2,236,252,10,'#1f3550');rr(18,10,220,236,6,'#f4f0e8');g.fillStyle='#1f3550';g.fillRect(18,10,220,44);txt('주차 요금 안내',128,33,30,'#fff',800,200);
  const L=[['최초 30분','무료'],['10분당','1,000원'],['구매 고객','2시간 무료'],['1일 최대','30,000원']];L.forEach(([a,b],i)=>{const y=82+i*44;g.fillStyle='#2b2a28';g.font='700 21px "Noto Sans KR",sans-serif';g.textAlign='left';g.fillText(a,30,y);g.textAlign='right';g.fillStyle=i===2?'#b0751f':'#1f3550';g.font='800 24px "Noto Sans KR",sans-serif';g.fillText(b,226,y);g.fillStyle='#d6cfc2';g.fillRect(30,y+20,196,1.5)});
  txt('출구에서 차량번호로 자동 정산',128,240,15,'#5d5a54',600,210)});
 cell('속도10',g=>{g.fillStyle='#fff';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.strokeStyle='#d0261c';g.lineWidth=26;g.beginPath();g.arc(128,128,108,0,7);g.stroke();txt('10',128,134,120,'#111')});
 cell('직원',g=>{rr(2,70,252,116,10,'#2f6a4a');txt('직원 전용',128,128,64,'#fff',800)});
 cell('장애판',g=>{rr(20,4,216,248,12,'#ffffff');rr(30,14,196,150,8,'#1f4fa3');wheel(g,128,92,1.05,'#fff');txt('장애인 전용',128,206,40,'#1f4fa3',900)});
 cell('휠체어',g=>{rr(6,6,244,244,14,'#2f63b8');wheel(g,128,128,1.9,'#fff')});
 cell('플러그',g=>{g.fillStyle='#fff';g.beginPath();g.arc(128,128,112,0,7);g.lineWidth=14;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.fillRect(96,62,16,44);g.fillRect(144,62,16,44);rr(78,100,100,64,14,'#fff');g.fillRect(118,160,20,40);g.beginPath();g.moveTo(140,112);g.lineTo(116,138);g.lineTo(130,138);g.lineTo(114,162);g.lineTo(142,132);g.lineTo(128,132);g.closePath();g.fillStyle='#4f9a6c';g.fill()});
 cell('전기차',g=>txt('전기차',128,128,92,'#fff'));cell('경차',g=>txt('경차',128,128,110,'#fff'));
 cell('직원전용',g=>txt('직원 전용',128,128,74,'#fff'));cell('천천히',g=>txt('천 천 히',128,128,74,'#fff'));
 cell('입차',g=>{g.fillStyle='#0f1214';g.fillRect(0,40,256,176);g.fillStyle='#1d2a33';g.fillRect(10,50,236,156);txt('어서 오세요',128,86,34,'#F4F0E8',700);txt('12가 3456',128,140,46,'#5be08a',800);txt('입차 시간 기록됨',128,186,24,'#9fb3bf',500)});
 cell('정산',g=>{g.fillStyle='#0f1214';g.fillRect(0,0,256,256);g.fillStyle='#e9eef2';g.fillRect(14,14,228,150);txt('주차 정산',128,40,30,'#1f3550',800);txt('차량번호 4자리',128,80,22,'#3a3c3f',600);
  for(let i=0;i<4;i++){g.fillStyle='#fff';g.fillRect(36+i*48,100,40,48);g.strokeStyle='#9aa4ad';g.lineWidth=2;g.strokeRect(36+i*48,100,40,48)}
  g.fillStyle='#2b2d30';g.fillRect(40,182,176,10);g.fillStyle='#c9ae7c';g.fillRect(40,206,80,30);g.fillStyle='#3a3c3f';g.fillRect(136,206,80,30);txt('카드',80,221,18,'#1f1f1f',800);txt('영수증',176,221,16,'#fff',700)});
 cell('사전정산',g=>{rr(0,64,256,128,8,'#1f3550');txt('사전 무인 정산',128,112,46,'#fff',800);txt('PRE-PAY',128,160,22,'#C9AE7C',700)});
 cell('카드',g=>{g.fillStyle='#1a1d20';g.fillRect(0,0,256,256);g.strokeStyle='#5be08a';g.lineWidth=10;for(const r of [40,70,100]){g.beginPath();g.arc(128,150,r,-2.4,-.74);g.stroke()}g.fillStyle='#5be08a';g.beginPath();g.arc(128,150,12,0,7);g.fill()});
 function wheel(g,x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.strokeStyle=c;g.beginPath();g.arc(-8,-44,11,0,7);g.fill();g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(-10,-28);g.lineTo(-12,8);g.lineTo(18,8);g.lineTo(30,34);g.stroke();g.beginPath();g.moveTo(-12,-12);g.lineTo(14,-12);g.stroke();g.lineWidth=8;g.beginPath();g.arc(-10,20,26,-0.6,3.6);g.stroke();g.restore()}
});
const MTX=new T.MeshLambertMaterial({map:atlas,transparent:true,alphaTest:.35,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,side:T.DoubleSide});
const TX=Acc();
const uvOf=(k)=>{const i=KEYS.indexOf(k),u0=(i%4)/4,v1=1-Math.floor(i/4)/4;return[u0,v1-.25,u0+.25,v1]};
const cropH={입구:[64,192],직원:[70,186],입차:[40,216],사전정산:[64,192]};
for(const [x,z,nx,nz,w,h,y,k] of SIGNS){let [u0,v0,u1,v1]=uvOf(k);if(cropH[k]){const c=cropH[k];v0=v1-c[1]/1024;v1=v1-c[0]/1024}
 const vx=nz,vz=-nx;const P=(s,t)=>[x+vx*s,y+t,z+vz*s];const n=[nx,0,nz];const A1=P(-w/2,0),B1=P(w/2,0),C1=P(w/2,h),D1=P(-w/2,h);
 q4(TX,[...A1,u0,v0],[...B1,u1,v0],[...C1,u1,v1],[...D1,u0,v1],n,'#ffffff',true);
 q4(SOL,[B1[0]-nx*.02,B1[1],B1[2]-nz*.02],[A1[0]-nx*.02,A1[1],A1[2]-nz*.02],[D1[0]-nx*.02,D1[1],D1[2]-nz*.02],[C1[0]-nx*.02,C1[1],C1[2]-nz*.02],[-nx,0,-nz],'#9aa0a6')}
for(const [cx,cz,ux,uz,w,h,k] of BOARD){const [u0,v0,u1,v1]=uvOf(k);const rx=-uz,rz=ux;const P=(s,t)=>[cx+rx*s+ux*t,YD+.002,cz+rz*s+uz*t];
 const A1=P(-w/2,-h/2),B1=P(w/2,-h/2),C1=P(w/2,h/2),D1=P(-w/2,h/2);const cr=(B1[0]-A1[0])*(D1[2]-A1[2])-(B1[2]-A1[2])*(D1[0]-A1[0]);
 const vy=(k==='전기차'||k==='경차'||k==='직원전용'||k==='천천히')?[.32,.68]:[0,1];const V0=v0+.25*vy[0],V1=v0+.25*vy[1];
 if(cr<0)q4(TX,[...A1,u0,V0],[...B1,u1,V0],[...C1,u1,V1],[...D1,u0,V1],UP,'#ffffff',true);else q4(TX,[...A1,u0,V0],[...D1,u0,V1],[...C1,u1,V1],[...B1,u1,V0],UP,'#ffffff',true)}
// 빈칸 판(지하 주차 안내 판과 같은 모양: 검은 바탕, 아이보리 이름, 초록 숫자/빨간 '만차') — 숫자가 바뀔 때만 다시 그림
const vcv=document.createElement('canvas');vcv.width=512;vcv.height=128;const vtex=new T.CanvasTexture(vcv);vtex.encoding=T.sRGBEncoding;vtex.anisotropy=4;const VX=Acc();
VAC.forEach(([x,z,nx,nz,w,h,y],i)=>{const u0=i*.5,u1=u0+.5,vx=nz,vz=-nx;const P=(s,t)=>[x+vx*s,y+t,z+vz*s];q4(VX,[...P(-w/2,0),u0,0],[...P(w/2,0),u1,0],[...P(w/2,h),u1,1],[...P(-w/2,h),u0,1],[nx,0,nz],'#ffffff',true)});
const vacDraw=free=>{const g=vcv.getContext('2d');VAC.forEach(([,,,,,,,nm,cap],i)=>{const x=i*256,f=free?free[i]:cap;g.fillStyle='#141516';g.fillRect(x,0,256,128);const fam='"Noto Sans KR",sans-serif';g.textBaseline='middle';
 g.fillStyle='#F4F0E8';g.textAlign='left';g.font='700 30px '+fam;g.fillText('야외 주차',x+14,40);g.font='600 22px '+fam;g.fillStyle='#C9AE7C';g.fillText(cap+'면',x+16,86);
 g.textAlign='right';if(f<=0){g.fillStyle='#e0473c';g.font='800 56px '+fam;g.fillText('만차',x+242,66)}else{g.fillStyle='#4fd17e';g.font='700 66px '+fam;g.fillText(String(f),x+242,68)}});vtex.needsUpdate=true};
vacDraw(null);
// ---------- 묶음 ----------
const G=new T.Group();G.name='dept_yard';G.visible=false;G.matrixAutoUpdate=false;S.scene.add(G);
const mk=(acc,m,ro)=>{const g=geo(acc);if(!g)return null;const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.receiveShadow=false;o.castShadow=false;if(ro)o.renderOrder=ro;G.add(o);return o};
mk(A.asph,MAT.asph);mk(A.pav,MAT.pav);mk(A.paint,MAT.paint,1);mk(SOL,MAT.solid);mk(A.lamp,MAT.lamp);mk(TX,MTX,2);
{const h=RAMP_HOLE;flat(RM,h.x0,h.x1,h.z0,h.z1,Y0-.01,'#000000');for(const k of [STAFF_HOLE,IN_HOLE,TK.HOLE])flat(RM,k.x0,k.x1,k.z0,k.z1,Y0-.01,'#000000');mk(RP,MAT.solid,-3);mk(RM,new T.MeshBasicMaterial({colorWrite:false,fog:false}),-2)}
mk(VX,new T.MeshBasicMaterial({map:vtex,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),2);
// ---------- 램프 입구 이름 문틀 + 층별 빈칸 안내판(광수 10:55·10:56) ----------
// 문틀: 램프 땅 쪽 끝 위 가로 보(높이 제한 아래로 안 내려옴), 판 = 짙은 차콜 + 금색 가는 선 + 작은 글씨(들어가는 곳 IN / 나가는 곳 OUT / 직원 전용 STAFF ONLY), 앞·뒤 두 면
// 안내판: 손님 들어감 램프 입구(서쪽 길 마당 옆) — 검은 판 'P 주차 안내' + 층마다 남은 칸(초록 LED 숫자, 0이면 빨간 FULL), 직원 램프 입구 = 작은 판(B1 직원)
//  숫자 = 지하 층 안 '남은 대수 판'과 같은 자료(DEPT_PGUIDE.filled — 시간대 곡선, SIM.now()), 칸 수 = floors.json(B2 발렛 139·B3 348·B4 264·B5 264), 직원 B1 99칸(야외 차 끔이면 칸 수 그대로)
const SOL2=Acc();/* 이 단락 서 있는 것(위에서 SOL 메시를 이미 만들었으므로 따로) */
const RSG=[[IN_HOLE.x0+.4,IN_HOLE.z0,IN_HOLE.x0+.4,IN_HOLE.z1,-1,0,0],[RAMP_HOLE.x0,RAMP_HOLE.z1-.4,RAMP_HOLE.x1,RAMP_HOLE.z1-.4,0,1,1],[STAFF_HOLE.x1-.4,STAFF_HOLE.z0,STAFF_HOLE.x1-.4,STAFF_HOLE.z1,1,0,2]];/* [끝1 x,z, 끝2 x,z, 앞(차가 오는 쪽) nx,nz, 줄] */
const pcv=document.createElement('canvas');pcv.width=512;pcv.height=384;{const g=pcv.getContext('2d');const fam='"Noto Sans KR","Malgun Gothic",sans-serif';
 [['들어가는 곳','IN','#4fd17e'],['나가는 곳','OUT','#f0a030'],['직원 전용','STAFF ONLY','#C9AE7C']].forEach(([k,e,c],i)=>{const y=i*128;g.fillStyle='#2B2A28';g.fillRect(0,y,512,128);g.fillStyle='#B89B6A';g.fillRect(0,y+4,512,3);g.fillRect(0,y+121,512,3);
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#F4F0E8';g.font='600 46px '+fam;g.fillText(k,30,y+66);g.textAlign='right';g.fillStyle=c;g.font='700 '+(e.length>4?38:52)+'px Georgia,"Times New Roman",serif';g.fillText(e,486,y+66);
  g.fillStyle='#F4F0E8';g.beginPath();const ax=e.length>4?268:300,ay=y+66;g.moveTo(ax-14,ay-14);g.lineTo(ax+14,ay-14);g.lineTo(ax,ay+16);g.closePath();g.globalAlpha=i===1?0:1;g.fill();g.globalAlpha=1})}/* 들어감·직원 = 아래 화살표(도형) */
const ptex=new T.CanvasTexture(pcv);ptex.encoding=T.sRGBEncoding;ptex.anisotropy=4;const PX=Acc();
function face(acc,cx,cy,cz,nx,nz,w,h,v0,v1,u0=0,u1=1){const rx=nz,rz=-nx;const P=(a,b)=>[cx+rx*a+nx*.0,cy+b,cz+rz*a];q4(acc,[...P(-w/2,-h/2),u0,v0],[...P(w/2,-h/2),u1,v0],[...P(w/2,h/2),u1,v1],[...P(-w/2,h/2),u0,v1],[nx,0,nz],'#ffffff',true)}
for(const [x0,z0,x1,z1,nx,nz,row] of RSG){const cx=(x0+x1)/2,cz=(z0+z1)/2,ux=(x1-x0),uz=(z1-z0),L=Math.hypot(ux,uz);const by=Y0+3.15;
 for(const e of [-1,1])cyl(SOL2,cx+ux/L*(L/2+.35)*e,cz+uz/L*(L/2+.35)*e,.12,Y0+.55,by+.25,8,'#5d636a','#5d636a');/* 기둥(옹벽 턱 위) */
 rbox(SOL2,cx,cz,ux/L,uz/L,L/2+.45,.12,by,by+.22,'#4a4f55','#4a4f55');/* 가로 보 */
 const w=3.4,h=.85,y=by+.11,v1=1-row/3,v0=v1-1/3;rbox(SOL2,cx,cz,ux/L,uz/L,w/2+.04,.07,y-h/2-.04,y+h/2+.04,'#2B2A28','#2B2A28');
 face(PX,cx+nx*.075,y,cz+nz*.075,nx,nz,w,h,v0,v1);face(PX,cx-nx*.075,y,cz-nz*.075,-nx,-nz,w,h,v0,v1)}
mk(PX,new T.MeshBasicMaterial({map:ptex,fog:false,toneMapped:false}),2);
// 하역 트럭 램프 입구 표지판(높이 제한 원판 4.2 m + '하역 트럭 전용' + 아래 화살표 도형) — 실제 도로 높이 제한 표지 모양(빨간 테 흰 원, 위아래 검은 삼각)
{const cv=document.createElement('canvas');cv.width=512;cv.height=192;const g=cv.getContext('2d'),fam='"Noto Sans KR","Malgun Gothic",sans-serif';g.fillStyle='#2B2A28';g.fillRect(0,0,512,192);g.fillStyle='#B89B6A';g.fillRect(0,6,512,3);g.fillRect(0,183,512,3);
 g.fillStyle='#fff';g.beginPath();g.arc(96,96,80,0,7);g.fill();g.strokeStyle='#d0261c';g.lineWidth=16;g.beginPath();g.arc(96,96,72,0,7);g.stroke();g.fillStyle='#111';g.beginPath();g.moveTo(80,36);g.lineTo(112,36);g.lineTo(96,52);g.closePath();g.fill();g.beginPath();g.moveTo(80,156);g.lineTo(112,156);g.lineTo(96,140);g.closePath();g.fill();
 g.font='800 52px '+fam;g.textAlign='center';g.textBaseline='middle';g.fillText(TK.LIM.toFixed(1)+'m',96,98);g.fillStyle='#F4F0E8';g.textAlign='left';g.font='700 46px '+fam;g.fillText('하역 트럭 전용',196,74);g.font='500 26px '+fam;g.fillStyle='#C9AE7C';g.fillText('지하 하역장 · 높이 제한 '+TK.LIM.toFixed(1)+' m',198,132);
 const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;const TA=Acc();for(const [x,z,nx,nz,w,h,y] of TKS){face(TA,x,y+h/2,z,nx,nz,w,h,0,1);face(TA,x+.16,y+h/2,z,-nx,-nz,w,h,0,1)}mk(TA,new T.MeshBasicMaterial({map:tx,fog:false,toneMapped:false}),2)}
// 안내판(손님 512×512 위 + 직원 512×192 아래 = 512×704)
const BCAP={B2:139,B3:348,B4:264,B5:264},BFL=['B2','B3','B4','B5'],STAFF_CAP=99;
const bcv=document.createElement('canvas');bcv.width=512;bcv.height=704;const btex=new T.CanvasTexture(bcv);btex.encoding=T.sRGBEncoding;btex.anisotropy=4;
const freeOf=(n,t)=>{const P=W.DEPT_PGUIDE;const cap=BCAP[n];if(!P||!P.filled)return cap;return Math.max(0,cap-P.filled(n,t,cap))};
function led(g,txt,x,y,sz,col){g.save();g.font='700 '+sz+'px "DejaVu Sans Mono","Consolas",monospace';g.textAlign='right';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=10;g.fillStyle=col;g.fillText(txt,x,y);g.restore()}
function boardDraw(t){const g=bcv.getContext('2d'),fam='"Noto Sans KR",sans-serif';const hdr=(y,h,tt)=>{g.fillStyle='#0c0d0e';g.fillRect(0,y,512,h);g.fillStyle='#1f4fa3';g.fillRect(18,y+14,58,58);g.fillStyle='#fff';g.font='900 50px '+fam;g.textAlign='center';g.textBaseline='middle';g.fillText('P',47,y+44);
  g.textAlign='left';g.font='700 34px '+fam;g.fillText(tt,92,y+36);g.font='500 17px '+fam;g.fillStyle='#9aa0a6';g.fillText(tt==='주차 안내'?'PARKING · 층별 남은 칸':'STAFF PARKING',94,y+66);g.fillStyle='#B89B6A';g.fillRect(18,y+84,476,2)};
 const row=(y,nm,sub,f)=>{g.fillStyle='#16181a';g.fillRect(18,y,476,82);g.fillStyle='#F4F0E8';g.font='800 46px '+fam;g.textAlign='left';g.textBaseline='middle';g.fillText(nm,36,y+43);if(sub){g.fillStyle='#C9AE7C';g.font='600 22px '+fam;g.fillText(sub,118,y+45)}
  if(f<=0)led(g,'FULL',476,y+43,54,'#ff3b30');else led(g,String(f),476,y+43,60,'#39e36b');g.fillStyle='rgba(0,0,0,.28)';for(let yy=y;yy<y+82;yy+=4)g.fillRect(300,yy,194,1)};/* LED 점 줄 */
 hdr(0,96,'주차 안내');const fr=BFL.map(n=>freeOf(n,t));BFL.forEach((n,i)=>row(100+i*102,n,n==='B2'?'발렛':'',fr[i]));
 hdr(512,96,'직원 주차');row(612,'B1','직원',STAFF_CAP);btex.needsUpdate=true;return fr}
const BX=Acc();
function boardAt(x,z,nx,nz,w,h,y,v0,v1){const ux=nz,uz=-nx;for(const e of [-1,1])box(SOL2,x+ux*e*(w/2-.15)-.06,x+ux*e*(w/2-.15)+.06,Y0,y+h,z+uz*e*(w/2-.15)-.06,z+uz*e*(w/2-.15)+.06,'#3a3f45');
 rbox(SOL2,x,z,ux,uz,w/2+.06,.09,y-.06,y+h+.06,'#1b1d20','#2B2A28');face(BX,x+nx*.095,y+h/2,z+nz*.095,nx,nz,w,h,v0,v1)}
boardAt(BOARD_IN[0],BOARD_IN[1],-1,0,1.9,1.9,GY+1.1,1-512/704,1);/* 손님: 서쪽 길에서 램프 마당으로 꺾기 직전 오른쪽(서쪽 조경 띠 안, 울타리 뒤) — 서쪽 길 차가 봄 */
boardAt(379.4,63.6,0,1,1.3,.49,Y0+1.6,0,192/704);/* 직원: 마당 북쪽(남쪽 길에서 들어오는 차가 봄) */
mk(SOL2,MAT.solid);const BM=mk(BX,new T.MeshBasicMaterial({map:btex,fog:false,toneMapped:false}),2);
let bLast=-1;API.board=()=>boardDraw(W.SIM&&W.SIM.now?W.SIM.now():0);API.stat.board=boardDraw(W.SIM&&W.SIM.now?W.SIM.now():0);
if(BM)BM.onBeforeRender=()=>{const t=API.boardFix!=null?API.boardFix:(W.SIM&&W.SIM.now?W.SIM.now():0),m=Math.floor(t);if(m!==bLast){bLast=m;boardDraw(t)}};
// ---------- 차(시간대 비율) ----------
const CM=W.CARMODELS;const CARS=[];
// 차 스위치(광수 12/13 06:37 '야외 주차장 차 다 빼, 차 구현은 아직이야'): 기본 꺼 둠 — 켜려면 CARS_ON=true 또는 주소 ?yardcars
const CARS_ON=/[?&]yardcars/.test(location.search);
if(CM&&CARS_ON){const DIM=CM.DIM;
 // 가벼운 차 모양(야외용 — 바퀴 6각·면 줄임, 차 한 대 약 130 삼각형): 몸통 흰(차 색 = 인스턴스 색), 유리·바퀴·범퍼는 어두운 색(인스턴스 색이 곱해져도 어두움)
 const carGeo=ty=>{const d=DIM[ty],a=Acc(),L2=d.L/2,W2=d.W/2;
  box(a,-L2,L2,.3,d.Hb,-W2,W2,'#ffffff');
  // 유리 칸(사다리꼴): 아래 g0~g1, 위 r0~r1
  const yb=d.Hb,yt=d.Ht-.07,wa=W2-.07,wb=W2-.18;const P=[[d.g0,yb,-wa],[d.g1,yb,-wa],[d.g1,yb,wa],[d.g0,yb,wa],[d.r0,yt,-wb],[d.r1,yt,-wb],[d.r1,yt,wb],[d.r0,yt,wb]];const gc='#28323b';
  const nrm=(A1,B1,C1)=>{const ux=B1[0]-A1[0],uy=B1[1]-A1[1],uz=B1[2]-A1[2],vx=C1[0]-A1[0],vy=C1[1]-A1[1],vz=C1[2]-A1[2];const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;return n.map(v=>v/l)};
  const F4=(i,j,k,l)=>{const n=nrm(P[i],P[j],P[k]);q4(a,P[i],P[j],P[k],P[l],n,gc)};
  F4(1,2,6,5);/* 앞 유리 */F4(3,0,4,7);/* 뒤 */F4(0,1,5,4);/* 옆(−z) */F4(2,3,7,6);/* 옆(+z) */
  box(a,d.r0,d.r1,yt,d.Ht,-W2+.15,W2-.15,'#ffffff');/* 지붕 */
  for(const sx of [-1,1])for(const sz of [-1,1]){const cx=sx*d.wb,cz=sz*(W2-.1);for(let i=0;i<6;i++){const a0=i/6*Math.PI*2,a1=(i+1)/6*Math.PI*2;const Q=(an,z)=>[cx+Math.cos(an)*d.r,d.r+Math.sin(an)*d.r,z];const z0=cz-.12,z1=cz+.12;const n=[Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0];q4(a,Q(a0,z1),Q(a0,z0),Q(a1,z0),Q(a1,z1),n,'#141517');tri(a,[cx,d.r,cz+sz*.12],sz>0?Q(a0,cz+.12):Q(a1,cz-.12),sz>0?Q(a1,cz+.12):Q(a0,cz-.12),[0,0,sz],'#8d9399')}}
  box(a,L2-.04,L2+.04,.3,.52,-W2+.05,W2-.05,'#2a2c2f');box(a,-L2-.04,-L2+.04,.3,.52,-W2+.05,W2-.05,'#2a2c2f');
  for(const sz of [-1,1]){q4(a,[L2+.005,.62,sz*(W2-.42)-.16],[L2+.005,.62,sz*(W2-.42)+.16],[L2+.005,.75,sz*(W2-.42)+.16],[L2+.005,.75,sz*(W2-.42)-.16],[1,0,0],'#f4f0de');q4(a,[-L2-.005,.66,sz*(W2-.38)+.16],[-L2-.005,.66,sz*(W2-.38)-.16],[-L2-.005,.79,sz*(W2-.38)-.16],[-L2-.005,.79,sz*(W2-.38)+.16],[-1,0,0],'#c41c1c')}
  q4(a,[L2+.045,.36,-.24],[L2+.045,.36,.24],[L2+.045,.48,.24],[L2+.045,.48,-.24],[1,0,0],'#f4f4f0');q4(a,[-L2-.045,.4,.24],[-L2-.045,.4,-.24],[-L2-.045,.52,-.24],[-L2-.045,.52,.24],[-1,0,0],'#f4f4f0');
  return geo(a)};
 const matC=new T.MeshLambertMaterial({vertexColors:true,fog:false});
 // 칸마다 차종·색·앞뒤(씨앗 고정)
 const RC=rng(4242);const PAL=['#f2f2ef','#f2f2ef','#ecebe6','#f4f4f2','#9aa0a6','#b8bcc0','#6c7176','#1c1d20','#202226','#2a2d31','#3a4a6a','#7a2a2a','#5d6b5a','#c9c2b0'];
 const ent=[300,40],door=[336,-19.5];
 for(const s of STALLS){const r=RC();s.ty=s.t==='경차'?2:r<.5?0:r<.84?1:r<.92?2:3;if(s.t==='전기차'&&s.ty===3)s.ty=0;s.col=PAL[Math.floor(RC()*PAL.length)];s.back=RC()<.62;s.jx=(RC()-.5)*.25;s.jr=(RC()-.5)*.05;
  const tg=s.who==='직원'?door:ent;s.pr=Math.hypot(s.cx-tg[0],s.cz-tg[1])+RC()*25+(s.t==='장애인'?60+RC()*80:s.t==='전기차'?20+RC()*40:0)}
 const ORD={손님:STALLS.filter(s=>s.who==='손님').sort((a,b)=>a.pr-b.pr),직원:STALLS.filter(s=>s.who==='직원').sort((a,b)=>a.pr-b.pr)};
 const IM=[0,1,2,3].map(ty=>{const n=STALLS.filter(s=>s.ty===ty).length;if(!n)return null;const m=new T.InstancedMesh(carGeo(ty),matC,n);m.count=0;m.frustumCulled=false;m.matrixAutoUpdate=false;G.add(m);return m});
 // 시간대 비율
 const CUR={손님:[[0,0],[600,0],[630,.12],[840,.88],[930,.97],[1020,.92],[1200,.7],[1290,.05],[1440,0]],/* 주차 안내와 같은 곡선(야외가 먼저 차서 조금 높게) */
  직원:[[0,.06],[360,.08],[420,.3],[540,.86],[600,.92],[1080,.88],[1200,.62],[1320,.22],[1380,.08],[1440,.06]]};/* 직원: 교대(오전 9시 출근·밤 10시 퇴근 매장, 관리·보안 밤 일부) */
 const fr=(c,m)=>{m=((m%1440)+1440)%1440;for(let i=1;i<c.length;i++){const [a,fa]=c[i-1],[b,fb]=c[i];if(m<=b)return fa+(fb-fa)*(m-a)/(b-a)}return 0};
 const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(1,1,1),cc=new T.Color();
 let last='';
 const place=()=>{const t=S.now?S.now():(G2().day||1)*1440+(G2().t||600);const day=Math.floor(t/1440);const jit=k=>(rng(day*7+(k==='직원'?3:1))()-.5)*.06;
  const want={};for(const k of ['손님','직원']){const f=fr(CUR[k],t);want[k]=Math.round(Math.max(0,Math.min(1,f+(f>.02?jit(k):0)))*ORD[k].length)}
  const key=want.손님+'/'+want.직원;if(key===last)return;last=key;const cnt=[0,0,0,0];
  {let w=0;for(let i=0;i<want.손님;i++)if(ORD.손님[i].cx<300)w++;vacDraw([VAC[0][8]-w,VAC[1][8]-(want.손님-w)])}
  for(const k of ['손님','직원'])for(let i=0;i<want[k];i++){const s=ORD[k][i];const m=IM[s.ty];if(!m)continue;const d=DIM[s.ty];
   const hx=s.hx,hz=s.hz;const head=hx?(hx>0?s.x1:s.x0):(hz>0?s.z1:s.z0);const cen=head-(hx||hz)*(d.L/2+.3);const X=hx?cen:s.cx+s.jx,Z=hx?s.cz+s.jx:cen;
   const fx=s.back?-(hx):hx,fz=s.back?-(hz):hz;/* 앞 방향: 뒤로 세움 = 차로 쪽을 봄 */const ang=Math.atan2(-fz,fx)+s.jr;
   e.set(0,ang,0);q.setFromEuler(e);v.set(X,Y0,Z);m4.compose(v,q,sc);m.setMatrixAt(cnt[s.ty],m4);m.setColorAt(cnt[s.ty],cc.set(s.col).convertSRGBToLinear());cnt[s.ty]++}
  IM.forEach((m,i)=>{if(!m)return;m.count=cnt[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
  API.stat.cars={손님:want.손님,직원:want.직원,합:cnt.reduce((a,b)=>a+b,0)}};
 const G2=()=>S.G||{};
 API.place=place;API.force=t=>{last='';const o=S.now;S.now=()=>t;place();S.now=o};
 CARS.push(...IM.filter(Boolean))}
// ---------- 보이기: 사옥 가까이 단계일 때만 ----------
const J=W.JYP;let lastN=-1,tk=0;
(function loop(){requestAnimationFrame(loop);try{const on=!!(J.root.visible&&J.LOD&&J.LOD.near&&J.LOD.near.visible&&!J.hide&&!J.off);if(G.visible!==on)G.visible=on;
 if(on&&API.place&&(tk++%30===0))API.place();
 const ph=S.PH?S.PH():'',g=S.G||{};const n=ph==='밤'?1:ph==='퇴근'?Math.min(.6,Math.max(0,((g.t||0)-16*60-20)/30)*.6):0;if(Math.abs(n-lastN)>.01){lastN=n;MAT.lamp.emissiveIntensity=1.6*n}}catch(e){}})();
const triN=()=>{let n=0;G.traverse(o=>{if(!o.geometry)return;const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;n+=o.isInstancedMesh?c*o.count:c});return Math.round(n)};
API.G=G;API.count=()=>({calls:G.children.filter(o=>o.isMesh&&(!o.isInstancedMesh||o.count>0)).length,tris:triN(),stalls:L.count(),chargers:nCh,lamps:LAMPS.length,bollards:nBol,cctv:nCam+GATES.length*2,gates:GATES.length,kiosks:KIOSK.length});
}
})();
