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
  wall:{u:wineU,n:wineN,units:[[334.48,2.1],[334.76,-0.08],[335.05,-2.26],[335.33,-4.45]],len:2.0,depth:.45,height:2.16,
   plinth:.11,shelves:[.11,.48,.85,1.22,1.59],crown:1.97,shelfDepth:.375,shelfT:.022,pitch:.083,
   // 단마다 구역(레드 보르도 / 레드 부르고뉴 / 화이트 / 스파클링·로제)
   zones:[
    {glass:['#1d3122','#22301c','#2a2a1a','#3a2614'],foil:['#6e1a26','#5a1420','#1c1a1a','#b8964e'],slots:[0,1,2,3,4,5,6,7],h:[1,1.04]},
    {glass:['#22301c','#3a2a14','#1d3122'],foil:['#1c1a1a','#7a2030','#b8964e','#e9e0cc'],slots:[8,9,10,11,12,13,14,15],h:[.98,1.06],w:[1.04,1.1]},
    {glass:['#3b4a22','#5a4418','#2f3d1f','#6e5a2a','#a7b38a'],foil:['#e9e0cc','#b8964e','#a9adb3','#2b3a4e'],slots:[16,17,18,19,24,25,26,27],h:[1.02,1.1],w:[.95,1]},
    {glass:['#1f2e1d','#2a3320','#24301f','#3a2a14','#c98f7c'],foil:['#b8964e','#e9e0cc','#c9a7a0','#1c1a1a'],slots:[20,21,22,23,28,29,30,31],h:[1.03,1.1],w:[1.06,1.12]}],
   fill:.95, wood:'#5e4130',back:'#2a1c1a',metal:'#2b2a28',led:'#ffe2b0',strip:'#d9cfbf'},
  // 섬 진열대 1개: 벽 앞 4.3 m, 2.4×1.0, 사방 3단
  island:{c:[330.74,-2.19],u:wineU,len:2.4,depth:1.0,tiers:[[.36,.5],[.66,.34],[.96,.17]],tierT:.03,top:1.0,
   wood:'#5e4130',base:'#2a1c1a',pitch:.085,fill:.95,endCap:true},
  // 옛것 지우는 상자(삼각형 잘라 내기): [가운데x,z, 길이 반, 깊이 반, 바닥 위 y0,y1]
  cut:[{c:[334.905,-1.175],u:wineU,hl:4.32,nFront:.245,nBack:.212,y0:.012,y1:2.32},
       {c:[330.74,-2.19],u:wineU,hl:1.24,nFront:.53,nBack:.53,y0:.012,y1:1.35}],
  pose:[333.6,1.0,-1.0,-1.43,.33,4.2],
  poseIsland:[330.6,.7,-2.2,-1.25,.55,4.2]
 },
 rack:{
  floor:'B1',room:'B1 상온 창고',
  // 앞뒤 두 면 팔레트 랙 1줄(27.1 m) — a15 자리 그대로
  x0:344.84,x1:347.04,z0:-76.35,z1:-49.25,height:3.5,
  bay:2.71,beams:[0,1.22,2.38],beamH:.11,upright:.09,deck:true,
  pallet:{l:1.1,w:1.0,h:.144},perBay:2,fill:.985,
  carton:{kraft:['#b88a5a','#c49a68','#a77b4e','#d3b48a','#e8e2d6'],sizes:[[.4,.3,.3],[.5,.33,.25],[.6,.4,.3],[.3,.25,.22],[.55,.37,.36]]},
  colors:{upright:'#2f5d8a',beam:'#e26a1d',deck:'#8d9399',wood:'#b48a5c'},
  cut:[{box:[344.82,.012,-76.4,347.06,3.62,-49.2]}],
  pose:[344.2,1.4,-70,-1.25,.38,5.5],
  poseWide:[345.5,1.4,-63,-.95,.65,16]
 },
 // 1F '화장품 1'(1F-04, 립·쿠션) 동쪽 막힌 벽(x 268.00, z -28.0~-23.6). '화장품 2' 북쪽 z -6 벽은 유리라 못 씀.
 // 브랜드 = 매장_브랜드표 1F-04 'paleyne'(팔레인): 둥근 산세리프 소문자, 꽃잎 원 5개, #F2EEEA · #B98A78 · #EAD3CC
 cosme:{floor:'1F',room:'화장품 1',brand:'paleyne',c:[267.81,-25.8],u:[0,-1],len:3.6,depth:.38,
  base:.86,counter:.86,shelves:[1.06,1.27,1.48],sign:[1.60,1.80],top:2.2,bays:3,shelfDepth:.24,
  style:{name:'paleyne',font:"600 {px}px Pretendard,'Arial Rounded MT Bold',sans-serif",mark:'petal',ink:'#7d5646',accent:'#B98A78',bg:'#F2EEEA',dark:'#B98A78',darkInk:'#F2EEEA'},
  colors:{carcass:'#efe7e0',accent:'#B98A78',gold:'#c4a184',glass:'#f2ecea',led:'#fff1da',back:'#e3d2c9',mirror:'#c9d3d6',counter:'#e6dcd4',signBg:'#B98A78'},
  // 상품 종류별 [몸통 모양, 폭, 높이, 깊이, 몸통색들, 뚜껑색들] — 립·쿠션 매장
  kinds:{
   lipstick:{geo:'cyl',w:.022,h:.072,d:.022,body:['#c4a184','#efe7e0','#B98A78','#2b2a28'],cap:['#9e2b3a','#c2505a','#d77f7a','#7b2433','#e0a39a'],pitch:.034,bullet:true},
   cushion:{geo:'cyl',w:.082,h:.026,d:.082,body:['#EAD3CC','#efe7e0','#B98A78','#f6eee8'],cap:['#c4a184','#efe7e0'],pitch:.096},
   tint:{geo:'cyl',w:.02,h:.09,d:.02,body:['#e9a0a0','#c9605f','#f0c3b8','#a8424c'],cap:['#efe7e0','#c4a184'],pitch:.032},
   tube:{geo:'tube',w:.04,h:.12,d:.04,body:['#f6eee8','#EAD3CC','#B98A78'],cap:['#c4a184','#efe7e0'],pitch:.05},
   jar:{geo:'cyl',w:.062,h:.045,d:.062,body:['#f6eee8','#EAD3CC'],cap:['#c4a184','#B98A78'],pitch:.08}},
  // 단마다 놓을 종류(가운데 칸 = 쿠션, 옆 칸 = 립)
  plan:[[['lipstick'],['cushion'],['tint','lipstick']],
        [['lipstick','tint'],['cushion','jar'],['lipstick']],
        [['tube','jar'],['cushion'],['tint','tube']]],
  fill:.95,
  cut:[],
  pose:[267.3,1.15,-25.8,-1.42,.3,3.4],
  poseWide:[266.8,1.0,-25.6,-1.05,.55,7]
 }
}
})()
