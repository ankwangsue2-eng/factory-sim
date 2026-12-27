// 진열표(숫자표) — 시범 3곳. 여기 숫자만 바꾸면 apply.js가 같은 틀로 다시 찍어 낸다.
// 좌표: 월드 m(a15 B1·1F 같은 좌표). 진열장마다 c=[x,z] 가운데(바닥), u=[ux,uz] 길이 방향, 앞(손님 쪽)은 n.
// 단위: m. 색은 '#rrggbb'(찍을 때 색 흔들기 들어감). 라벨 이름은 짧은 가짜 영어(광수 12/15 10:54 OK).
(function(){
const deg=d=>d*Math.PI/180
// B1-09 CAVELIAN 와인 벽(서쪽을 보는 한 면, 2 m 단 4개) — a15 굽힌 자리 그대로(97°)
const wineU=[-Math.cos(deg(97)),-Math.sin(deg(97))]            // (0.122,-0.993)
const wineN=[wineU[1],-wineU[0]]                                // (-0.993,-0.122) 서쪽(손님 쪽)
window.P80_TABLES={
 labels:{
  wine:['Ch. Vellmont','Dom. Arlay','Rocca Venti','Bodega Lisar','Clos Merrin','Val d\'Orsa','Ch. Bressac','Kestrel Hill',
        'Montfiore','Dom. Saule','Quinta Alva','Lorenzac','Ch. Ravelle','Haute Brise','Tierra Muda','Pinot Ledru',
        'Ch. Dorlan','Sauvel','Casa Nembro','Riesel Grau','Brut Amarel','Cuvée Lys','Rosé Calme','Vin de Pelle',
        'Ch. Sarrine','Oakmere','Dom. Faucon','Terre Ibis','Moselane','Grand Arvo','Ch. Liboise','Petit Corve'],
  cosme:['Serum No.3','Hydra Mist','Velvet Lip','Cushion 21','Night Oil','Pure Toner','Silk Base','Glow Drop',
         'Rose Balm','Eye Lift','Gel Cream','Sun Veil','Cleanse','Matte 07','Gloss 12','Blush 04',
         'Eau Onyx','Eau Ambre','Eau Lys','Eau Musc','Repair','Barrier','Aqua 50','Mask Pro',
         'Lip Tint','Brow Pen','Primer','Fixer','Hand Cream','Body Silk','Scrub','Tester'],
  carton:['FRAGILE','THIS SIDE UP','KESTREL FOODS','ARVO TRADING','NO.24 MILK','LISAR WINE','PURE WATER 2L','RICE 10KG',
          'SAUVEL OIL','TISSUE 30R','ORSA PASTA','CANNED 24','BRESSAC JAM','SNACK BOX','TEA 40P','SODA 24']
 },
 wine:{
  floor:'B1',room:'B1-09',brand:'CAVELIAN',
  // 벽 1면: 2 m 단 4개(한 줄 위 가운데 점 = a15 배치표와 같음)
  // 단계 4(판정 ★1 같은 종류 전부): B1-09 벽 2 m 단 10개 전부 새 틀. zone = 아래 zones 번호(예전 4단 0~3은 그대로)
  wall:{u:wineU,n:wineN,units:[
    {c:[327.24,16.64],deg:127,zone:3},{c:[328.57,14.89],deg:127,zone:3},{c:[330.42,12.16],deg:118,zone:2},{c:[331.45,10.22],deg:118,zone:2},
    {c:[332.85,7.26],deg:110,zone:1},{c:[333.6,5.19],deg:110,zone:0},
    {c:[334.48,2.1],deg:97,zone:0},{c:[334.76,-0.08],deg:97,zone:1},{c:[335.05,-2.26],deg:97,zone:2},{c:[335.33,-4.45],deg:97,zone:3}],len:2.0,depth:.45,height:2.16,
   plinth:.11,shelves:[.11,.48,.85,1.22,1.59],crown:1.97,shelfDepth:.375,shelfT:.022,pitch:.083,
   // 단마다 구역(레드 보르도 / 레드 부르고뉴 / 화이트 / 스파클링·로제)
   zones:[
    {glass:['#1d3122','#22301c','#2a2a1a','#3a2614'],foil:['#6e1a26','#5a1420','#1c1a1a','#b8964e'],slots:[0,1,2,3,4,5,6,7],h:[1,1.04]},
    {glass:['#22301c','#3a2a14','#1d3122'],foil:['#1c1a1a','#7a2030','#b8964e','#e9e0cc'],slots:[8,9,10,11,12,13,14,15],h:[.98,1.06],w:[1.04,1.1]},
    {glass:['#3b4a22','#5a4418','#2f3d1f','#6e5a2a','#a7b38a'],foil:['#e9e0cc','#b8964e','#a9adb3','#2b3a4e'],slots:[16,17,18,19,24,25,26,27],h:[1.02,1.1],w:[.95,1]},
    {glass:['#1f2e1d','#2a3320','#24301f','#3a2a14','#c98f7c'],foil:['#b8964e','#e9e0cc','#c9a7a0','#1c1a1a'],slots:[20,21,22,23,28,29,30,31],h:[1.03,1.1],w:[1.06,1.12]}],
   fill:.95, wood:'#5e4130',back:'#2a1c1a',metal:'#2b2a28',led:'#ffe2b0',strip:'#d9cfbf'},
  // 섬 진열대 1개: 벽 앞 4.3 m, 2.4×1.0, 사방 3단
  // 섬 진열대 5개 전부(a15 자리·방향 그대로, 모양 재서 찾음). 병 간격 넓힘(판정 4: 0.085 → 0.13 m)
  islands:[{c:[324.6,12.86],u:[.611,-.7916]},{c:[326.87,9.44],u:[.501,-.8655]},{c:[328.67,5.74],u:[.3821,-.9241]},{c:[329.97,1.84],u:[.2566,-.9665]},{c:[330.74,-2.19],u:[.1265,-.992]}],
  island:{len:2.4,depth:1.0,tiers:[[.36,.5],[.66,.34],[.96,.17]],tierT:.03,top:1.0,
   wood:'#5e4130',base:'#2a1c1a',pitch:.13,fill:.9,endCap:true},
  // 구역 머리판(가짜 이름 + 한글) · 가격표(가짜 값)
  zoneNames:[['BORDEAUX','보르도 레드'],['BOURGOGNE','부르고뉴 레드'],['BLANC','화이트 와인'],['BRUT & ROSÉ','스파클링 · 로제']],
  prices:['₩ 38,000','₩ 42,000','₩ 55,000','₩ 29,000','₩ 64,000','₩ 89,000','₩ 33,000','₩ 120,000','₩ 47,000','₩ 72,000','₩ 25,000','₩ 58,000','₩ 96,000','₩ 36,000','₩ 140,000','₩ 51,000'],
  // 옛것 지우는 상자(삼각형 잘라 내기): [가운데x,z, 길이 반, 깊이 반, 바닥 위 y0,y1]
  // 옛것 지우는 상자는 apply.js가 units·islands로 만듦
  pose:[333.6,1.0,-1.0,-1.43,.33,4.2],
  poseIsland:[330.6,.7,-2.2,-1.25,.55,4.2]
 },
 rack:{
  floor:'B1',room:'B1 상온 창고',
  // 앞뒤 두 면 팔레트 랙 3줄 전부(판정 ★1, 각 27.1 m) — a15 자리 그대로. x0 = 줄 서쪽 기둥
  rows:[{x0:344.84,name:'A'},{x0:350.04,name:'B'},{x0:355.24,name:'C'}],width:2.2,
  z0:-76.35,z1:-49.25,height:3.5,
  bay:2.71,beams:[0,1.22,2.38],beamH:.11,upright:.09,deck:true,
  pallet:{l:1.1,w:1.0,h:.144},perBay:2,fill:.985,
  // 판정 5: 크기·색 다양 + 랩 감은 팔레트
  carton:{kraft:['#b88a5a','#c49a68','#a77b4e','#d3b48a','#9c7448','#c8a476'],white:['#ecebe6','#f2f0ea','#e2e0d8'],
   print:['#3f6c9c','#a8483c','#4d7a4a','#d49a2a','#5c4e8a'],
   sizes:[[.4,.3,.3],[.5,.33,.25],[.6,.4,.3],[.3,.25,.22],[.55,.37,.36],[.32,.32,.18],[.45,.3,.42],[.24,.2,.16],[.7,.45,.25]]},
  wrap:.28,
  colors:{upright:'#2f5d8a',beam:'#e26a1d',deck:'#8d9399',wood:'#b48a5c'},
  pose:[344.2,1.4,-70,-1.25,.38,5.5],
  poseWide:[345.5,1.4,-63,-.95,.65,16]
 },
 // 1F '화장품 1'(1F-04, 립·쿠션) 동쪽 막힌 벽(x 268.00, z -28.0~-23.6). '화장품 2' 북쪽 z -6 벽은 유리라 못 씀.
 // 브랜드 = 매장_브랜드표 1F-04 'paleyne'(팔레인): 둥근 산세리프 소문자, 꽃잎 원 5개, #F2EEEA · #B98A78 · #EAD3CC
 // 단계 4 새로(판정 ★2): 분홍 막 없앰(밝은 아이보리 몸체·뒤판, 뒤 전체 발광판 뺌), 제품 키움·종류 섞음, 가운데 칸 = 거울·테스터, 간판은 선반 위 띠, 쟁반 없앰(카운터 위에 바로)
 cosme:{floor:'1F',room:'화장품 1',brand:'paleyne',c:[267.81,-25.8],u:[0,-1],len:3.6,depth:.4,
  base:.86,shelves:[1.08,1.33,1.58],sign:[1.92,2.14],top:2.2,bays:3,shelfDepth:.26,
  style:{name:'paleyne',font:"600 {px}px Pretendard,'Arial Rounded MT Bold',sans-serif",mark:'petal',ink:'#7d5646',accent:'#B98A78',bg:'#F7F3EF',dark:'#B98A78',darkInk:'#FFFFFF'},
  colors:{carcass:'#f4efe9',back:'#faf7f3',accent:'#B98A78',gold:'#c4a184',glass:'#eef1f0',led:'#fff6e6',mirror:'#bcc8cc',counter:'#4a3d3a',signBg:'#B98A78'},
  // 상품 종류: 크기는 실제 조금 크게(판정 '제품이 작다')
  kinds:{
   lipstick:{geo:'cyl',w:.03,h:.095,d:.03,body:['#c4a184','#f4efe9','#B98A78','#2b2a28'],cap:['#9e2b3a','#c2505a','#d77f7a','#7b2433','#e0a39a','#b84a3c'],pitch:.046,bullet:true},
   cushion:{geo:'cyl',w:.1,h:.034,d:.1,body:['#EAD3CC','#f4efe9','#B98A78','#2b2a28'],cap:['#c4a184','#f4efe9'],pitch:.115},
   toner:{geo:'cyl',w:.058,h:.17,d:.058,body:['#f2dcd5','#e8eef0','#f6efe6','#d9b8ad'],cap:['#c4a184','#2b2a28','#f4efe9'],pitch:.075},
   serum:{geo:'cyl',w:.04,h:.12,d:.04,body:['#a8644a','#efe6da','#2b2a28','#c98f7c'],cap:['#c4a184','#2b2a28'],pitch:.058},
   tube:{geo:'tube',w:.05,h:.15,d:.05,body:['#f6eee8','#EAD3CC','#B98A78','#ffffff'],cap:['#c4a184','#f4efe9'],pitch:.064},
   jar:{geo:'cyl',w:.075,h:.055,d:.075,body:['#f6eee8','#EAD3CC','#2b2a28'],cap:['#c4a184','#B98A78'],pitch:.095},
   box:{geo:'box',w:.065,h:.16,d:.045,body:['#F7F3EF','#EAD3CC','#B98A78'],cap:['#c4a184'],pitch:.08}},
  // 칸(왼쪽 립 / 가운데 거울·테스터 / 오른쪽 스킨케어) × 단(아래→위)
  bayNames:[['LIP','립 · 틴트'],['TESTER','테스터 · 거울'],['SKIN','스킨케어']],
  plan:[[['lipstick'],['cushion'],['toner','serum']],
        [['lipstick','lipstick','cushion'],['mirror'],['jar','tube']],
        [['box','lipstick'],['mirror'],['box','toner']]],
  prices:['₩ 38,000','₩ 42,000','₩ 29,000','₩ 55,000','₩ 33,000','₩ 64,000','₩ 26,000','₩ 47,000'],
  fill:.97,
  // 앞 옛 카운터(a15 '화장품 1' 진열대)를 지우고 새 뷰티 테이블로(판정 '앞 카운터 옛날 그대로')
  cutOld:{box:[264.25,.02,-27.85,267.4,1.25,-23.75]},
  table:{c:[265.3,-25.8],u:[0,-1],len:1.6,depth:.7,h:.9},
  pose:[267.0,1.25,-25.8,-1.42,.3,3.6],
  poseWide:[266.8,1.0,-25.6,-1.05,.55,7]
 }
}
})()
