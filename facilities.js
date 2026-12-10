// 복지·지원 시설 (facilities.js) — 화장실·탈의실·샤워실·휴게실·보건실·교육장(동쪽 복지동, 옛 휴게 코너는 상담실), 흡연장, 주차장·자전거, 분리수거장, 비상설비
// 2026-12 복지 신관(welfare.js): 구내식당·탈의실·샤워는 신관으로 옮김 → 출입동 옛 식당은 1공장 휴게실(라운지), 옛 주방은 식자재 입고·보관실, 옛 탈의실은 세탁실·비품 창고
// window.FAC: 다른 코드(life.js)가 사람을 움직일 때 쓰는 위치 모음. 모든 점은 THREE.Vector3(y=0), 필요한 점에는 .f(바라볼 각도, face()와 같은 기준) 붙음.
(function(){
const S=window.SIM;if(!S)return;
const THREE=S.THREE,PI=Math.PI;
const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
const L=-PI/2,R=PI/2,N=PI,Sth=0; // 바라보는 방향: L=-x, R=+x, N=-z, Sth=+z

// ================= 위치 (최종 좌표, 2차 배치 — 사용자 승인안) =================
// 출입동(신설): 공장 남쪽 벽에 붙음 x -31~-8.5, z 23.2~35.2. 복도(z 23.2~25.6, 폭 2.4) + 직원 출입 로비(x -21~-18.6) + 탈의실·샤워·화장실 + 구내식당
// 휴게실(신설): 정문 동쪽 x 5.6~11, z 23.6~35.6. 동쪽 복지동: 화장실·보건실·교육장(그대로), 옛 탈의실 자리는 세탁실·비품 창고
// 보행자 출입문: 울타리 x -15.9~-14.1 (버스 정류장 옆)
const CX=40.25; // 동쪽 복지동 복도 가운데
const tmStall=[36.825,37.775,38.725],tfStall=[35.875,36.825,37.775,38.725];
const H=(x,y,z,f)=>{const v=new THREE.Vector3(x,y,z);if(f!==undefined)v.f=f;return v}; // 걸이 등 높이가 있는 점
const FAC={
 wing:{x0:33.2,x1:41.3,z0:-22.8,z1:22.8,corridorX:CX,
  hallN:P(31.8,-10),passN:P(36.2,-10),corrN:P(CX,-10),
  hallS:P(31.8,7.6),passS:P(36.2,7.6),corrS:P(CX,7.6),
  door:P(CX,23.0),doorOut:P(CX,24.0)},
 annex:{x0:-31,x1:-8.5,z0:23.2,z1:35.2,
  corridor:[P(-30,25.0),P(-26,25.0),P(-22,25.0),P(-19.8,25.0)],/* 복도 z 23.2~26.8(폭 3.6m) */
  hallDoor:P(-24.1,23.2),hallIn:P(-24.1,22.2),hallOut:P(-24.1,24.4),
  lobby:P(-19.8,30.0),entry:P(-19.8,35.2),entryOut:P(-19.8,36.4),
  gate:P(-15.0,46.0),gateIn:P(-15.0,45.0),gateOut:P(-16.6,46.9)},
 toiletM:{door:P(39.3,-17.75),doorOut:P(CX,-17.75),doorIn:P(38.5,-17.75),
  stalls:tmStall.map(x=>P(x,-20.5,N)),stallIn:tmStall.map(x=>P(x,-22.15,Sth)),
  urinals:[34.0,34.8,35.6].map(x=>P(x,-22.0,N)),
  sinks:[-20.1,-19.1,-18.1].map(z=>P(34.5,z,L))},
 toiletF:{door:P(39.3,-12.25),doorOut:P(CX,-12.25),doorIn:P(38.5,-12.25),
  stalls:tfStall.map(x=>P(x,-14.0,N)),stallIn:tfStall.map(x=>P(x,-15.65,Sth)),
  urinals:[],
  sinks:[-15.3,-14.3,-13.3].map(z=>P(34.5,z,L))},
 // 출입동 남자 화장실(로비에서 들어감)
 toiletM2:{door:P(-21.0,32.7),doorOut:P(-20.25,32.7),doorIn:P(-21.7,32.7),
  stalls:[32.775,33.725].map(z=>P(-22.6,z,L)),stallIn:[32.775,33.725].map(z=>P(-23.85,z,R)),
  urinals:[P(-22.4,34.45,Sth),P(-21.7,34.45,Sth)],
  sinks:[P(-22.55,32.5,N),P(-21.75,32.5,N)]},
 // 출입동 여자 화장실(여자 탈의실 안쪽 문)
 toiletF2:{door:P(-28.8,31.6),doorOut:P(-28.8,30.95),doorIn:P(-28.8,32.3),
  stalls:[32.675,33.625,34.575].map(z=>P(-28.9,z,R)),stallIn:[32.675,33.625,34.575].map(z=>P(-30.2,z,L)),
  urinals:[],
  sinks:[P(-28.45,32.7,R),P(-28.45,33.4,R)]},
 // 남자 탈의실(출입동)
 locker:{door:P(-25.7,26.8),doorOut:P(-25.7,25.6),doorIn:P(-25.7,27.6),
  spots:[P(-26.2,27.6,L),P(-26.2,28.6,L),P(-26.2,29.6,L),P(-26.2,30.6,L),P(-21.9,27.8,R),P(-21.9,29.0,R),P(-21.9,30.2,R)],
  bench:[P(-24.0,28.4,L),P(-24.0,29.3,R),P(-24.0,30.2,L)]},
 // 여자 탈의실(출입동)
 lockerF:{door:P(-29.25,26.8),doorOut:P(-29.25,25.6),doorIn:P(-29.25,27.6),
  spots:[P(-29.95,27.4,L),P(-29.95,28.3,L),P(-29.95,29.2,L),P(-29.95,30.1,L),P(-29.95,31.0,L)],
  bench:[P(-28.2,27.8,R),P(-28.2,28.6,R)]},
 shower:{door:P(-25.5,31.8),booths:[32.45,33.35,34.25].map(z=>P(-25.6,z,L)),boothIn:[32.45,33.35,34.25].map(z=>P(-26.78,z,R))},
 showerF:{door:P(-29.0,29.4),booths:[30.05,30.95].map(z=>P(-29.05,z,R)),boothIn:[30.05,30.95].map(z=>P(-28.02,z,L))},
 // 휴게실(신설, 정문 동쪽)
 rest:{door:P(6.8,23.6),doorOut:P(6.8,22.5),doorIn:P(6.8,24.6),sideDoor:P(5.6,29.75),sideOut:P(4.7,29.75),
  seats:[P(7.8,27.0,N),P(8.5,27.0,N),P(9.2,27.0,N),P(10.5,28.75,L),P(10.5,29.45,L),
   P(8.05,29.7,Sth),P(8.75,29.7,Sth),P(8.05,30.9,N),P(8.75,30.9,N),P(8.05,32.3,Sth),P(8.75,32.3,Sth),P(8.05,33.5,N),P(8.75,33.5,N),P(10.3,34.6,L)],
  vending:P(9.5,25.0,N),vendings:[P(9.5,25.0,N),P(10.45,25.0,N)],water:P(6.6,33.55,L),coffee:P(6.8,34.7,L),
  tv:P(8.35,23.7),helmetStand:P(6.5,26.35,L),coatStand:P(6.5,28.2,L),shoeRack:P(6.6,24.5,L),cubbies:P(6.6,32.0,L),
  helmetHooks:[]},
 clinic:{door:P(39.3,15.65),doorOut:P(CX,15.65),doorIn:P(38.5,15.65),
  bed:P(34.4,15.2,R),bedSide:P(34.4,16.3,N),desk:P(37.4,16.4,Sth),cabinet:P(34.2,17.05,L)},
 meeting:{door:P(39.3,19.15),doorOut:P(CX,19.15),doorIn:P(38.5,19.15),
  seats:[35.75,37.55].flatMap(x=>[19.2,19.8,21.4,22.0].map(z=>P(x,z,L))),
  speaker:P(34.0,20.5,R),screen:P(33.25,20.5)},
 laundry:{door:P(39.3,-7.65),spot:P(35.0,-6.0,L)},store:{door:P(39.3,1.95),spot:P(35.0,3.0,L)},
 smoke:{spots:[P(-63.6,29.05,0),P(-61.4,29.05,0),P(-63.6,30.0,N),P(-61.4,30.0,N)].map((v,i)=>{v.f=Math.atan2(-62.5-v.x,29.5-v.z);return v}),
  ashtray:P(-62.5,29.5),entry:P(-60.0,29.5)},/* 2026-12-10 복지관 2층이 위로 지나가 서쪽 잔디로 옮김 — 사람 길·출입구에서 8 m 넘게 */
 // 옛 구내식당 자리(출입동 동쪽): 1공장 휴게실 x -18.6~-12, 식자재 입고·보관실 x -12~-8.5(옛 주방+옛 영양사실). 식당 FAC.cafe는 welfare.js가 신관으로 바꿈
 cafe:{door:P(-16.7,23.2),inLane:P(-17.0,23.2),outLane:P(-16.4,23.2),outside:P(-16.7,22.2),corrDoor:P(-18.6,25.0),
  // 줄은 식당 안에만(공장 홀·지게차 구역으로 나가지 않게): 식판 카트 → 남쪽 벽 따라 서쪽 → 식탁 사이 가운데 통로(x -16) 북쪽으로
  queue:[P(-13.0,24.4,N),...[-13.8,-14.6,-15.4].map(x=>P(x,24.4)),P(-16.0,24.6),
   ...[25.4,26.2,27.0,27.8,28.6,29.4,30.2,31.0,31.8,32.6,33.4].map(z=>P(-16.0,z))],
  tray:P(-13.0,24.4,N),
  serve:[25.1,26.3,27.5,28.7].map(z=>P(-12.55,z,L)),
  seats:[],trayReturn:P(-12.55,31.55,L),
  kitchen:[...[25.1,26.3,27.5,28.7].map(z=>P(-10.9,z,L)),P(-9.9,25.6,R),P(-9.9,27.3,R),P(-9.9,29.1,R),P(-9.9,30.2,R),P(-10.5,24.6,N),P(-11.0,31.1,Sth)],
  kitchenDoor:P(-8.5,31.55),kitchenOut:P(-7.6,31.55),
  passDoor:P(-12.0,29.9),passIn:P(-11.4,29.9),passOut:P(-12.6,29.9),// 주방↔식당 직원 전용 문(배식대 끝)
  foodWaste:P(-7.35,29.8,L),// 음식물·잔반 수거통(주방 뒷문 옆, 사람이 서는 곳)
  nutri:P(-10.7,33.8,L),nutriDoor:P(-9.5,32.4),water:P(-17.6,34.6,L)},
 // 사무동 주차장(공장 서쪽 벽 앞, x -46.6~-33.4, z -2~24.8): 큰길에서 사무동 서쪽 진입로(x -51.4~-46.6)로 들어와 남북 통로(x -44.6~-38.6)에서 동쪽 줄에 앞으로 대기(차 머리 +x)
// spaces 순서: 먼 쪽 일반 4칸(직원·방문) → 사무직 차 4칸(사무동 가까운 쪽) → 장애인 1칸. p=칸 가운데(차 놓는 곳, .f=차 방향), walk=사람이 타고 내리는 자리(보행로 위)
 parking:{spaces:[0.35,2.85,5.35,7.85,10.35,12.85,15.35,17.85,21.95].map((z,i)=>({p:P(-36.15,z,PI/2),walk:P(-39.1,z-.8),used:false,car:null,accessible:i===8,office:i>=4&&i<8,visitor:i<2})),
  entry:P(-49.0,46.5),walkway:[P(-39.1,23.0),P(-39.1,24.2),P(-33.3,24.2),P(-33.0,29.2)],
  aisle:P(-41.6,10.0),bike:P(-9.4,43.7,L),bikeRack:P(-10.8,43.7)},
 waste:{bins:[34.5,35.1,35.7,36.3,36.9,37.5].map(x=>P(x,24.6,N)),binKinds:['일반','플라스틱','캔·고철','종이','유리병','음식물'],
  scrap:P(34.9,27.6,Sth),drums:P(38.2,26.5,L),entry:P(33.2,27.0)},/* 2026-12-10 분리수거장 다시 배치: 컨테이너를 남쪽 울타리 쪽(z 30.05)으로, 북쪽 면에 통 덤핑 틀, 폐유 드럼은 동쪽 끝 — 들어오는 입구(33.2,27)·통 줄 앞 통로를 1.2m 넘게 비움(RULES: 세운 차·설비 둘레 사람 통로 1.2m) */
 // 보호구: 안전모 걸이(출입동 복도, 이름표 40개) · 안전대 보관함(공장 문 옆, 2층 계단 아래) · 보호구 보관함(복도) · 귀마개(프레스 라인 입구)
 ppe:{helmetHooks:[],helmetStand:[P(-29.8,24.1,N),P(-28.4,24.1,N),P(-27.0,24.1,N),P(-25.6,24.1,N)],
  harnessRack:[P(-22.25,24.2,N),P(7.0,4.3,N)],harnessHooks:[],supplyCab:P(-21.0,24.2,N),earplug:P(-18.8,4.8,N)},
 emergency:{aed:[P(3.0,-21.6,N),P(CX,-13.4,L)],shower:P(7.4,-20.6,N),
  ext:[P(40.95,-15.0),P(40.95,13.2),P(-30.75,24.9),P(-20.8,34.8),P(-8.75,24.4),P(-29.6,45.0),P(34.0,22.0),P(10.75,33.6)]},
 walk:[P(-15.0,45.0),P(-15.0,38.0),P(-19.8,37.0),P(-19.8,35.2)],
 people:[], // life.js 등이 따로 만든 사람을 넣으면 문 자동열림에 반영됨
 navReady:false};
// 안전모 걸이: 복도 공장 쪽 벽 2줄×20 (모자 가운데 위치, .f=사람이 바라보는 방향, .stand=서는 곳, .no=이름표 번호)
for(let r=0;r<2;r++)for(let i=0;i<20;i++){const x=-30.55+i*.27;const v=H(x,.15+(r?1.72:1.30),23.47,N);v.no=r*20+i+1;v.stand=P(x,i%4>=2?24.6:24.05,N);/* 서는 자리 두 줄로 엇갈림 — 옆사람과 0.75m 넘게 */FAC.ppe.helmetHooks.push(v)}
// (옛 정문 동쪽 휴게실 안전모 걸이 8개는 지움 — 그 방은 경비 전용실, 휴게 안전모 걸이는 1공장 휴게실 FAC.rest.helmetHooks)
// 안전대 걸이(공장 문 옆 보관함 4개 + 2층 계단 아래 걸이대 4개)
for(let i=0;i<4;i++){const x=-22.7+i*.3;/* 공장 문 2.4m로 넓혀 문틀에서 비킴 */const v=H(x,.15+1.55,23.45,N);v.stand=P(x,24.1,N);FAC.ppe.harnessHooks.push(v)}
for(let i=0;i<4;i++){const x=6.55+i*.3;const v=H(x,.15+1.55,3.72,N);v.stand=P(x,4.3,N);FAC.ppe.harnessHooks.push(v)}
// 보관함은 {hook, stand, f} 형태(ppe.js hookInfo가 읽음)
FAC.ppe.harnessRack=[{hook:H(-22.25,1.6,23.45),stand:P(-22.25,24.2,N),f:N,x:-22.25,z:24.2},{hook:H(7.0,1.6,3.72),stand:P(7.0,4.3,N),f:N,x:7.0,z:4.3}];
FAC.ppe.supplyCab={hook:H(-21.0,1.3,23.45),stand:P(-21.0,24.2,N),f:N,x:-21.0,z:24.2};
FAC.ppe.earplug={hook:H(-18.8,1.3,4.15),stand:P(-18.8,4.8,N),f:N,x:-18.8,z:4.8};
// 식당 좌석 32개: 탁자 2열×4줄, 탁자마다 4명
FAC.cafe.tables=[];
for(const cz of [26.2,28.7,31.2,33.7])for(const cx of [-17.45,-14.45]){/* 탁자 사이 통로 1.8m */FAC.cafe.tables.push(P(cx,cz));
 FAC.cafe.seats.push(P(cx-.3,cz-.6,Sth),P(cx+.3,cz-.6,Sth),P(cx-.3,cz+.6,N),P(cx+.3,cz+.6,N))}
// 줄 각 자리: 앞사람 쪽을 봄
for(let i=1;i<FAC.cafe.queue.length;i++){const a=FAC.cafe.queue[i],b=FAC.cafe.queue[i-1];a.f=Math.atan2(b.x-a.x,b.z-a.z)}
FAC.locker.F=FAC.lockerF;FAC.shower.F=FAC.showerF;
[['M',FAC.toiletM],['F',FAC.toiletF],['M',FAC.toiletM2],['F',FAC.toiletF2]].forEach(([s,t])=>t.sex=s);
FAC.toilets=[FAC.toiletM,FAC.toiletF,FAC.toiletM2,FAC.toiletF2];
// 가장 가까운 화장실(성별 'M'/'F') — life.js 등에서 쓸 수 있음
FAC.nearestToilet=(pos,sex)=>{let best=null,bd=1e9;for(const t of FAC.toilets){if(sex&&t.sex!==sex)continue;const d=(t.door.x-pos.x)**2+(t.door.z-pos.z)**2;if(d<bd){bd=d;best=t}}return best};
window.FAC=FAC;
})();

// ================= 모형 만들기 =================
(function(){
const S=window.SIM,FAC=window.FAC;if(!S||!FAC)return;
const THREE=S.THREE,PI=Math.PI,scene=S.scene,FY=.15;
const GC={},MC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
// 반사용 환경맵(금속 재질만)
const ENV=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);
 gr.addColorStop(0,'#9db8d6');gr.addColorStop(.45,'#eef3f8');gr.addColorStop(.5,'#f6f4ef');gr.addColorStop(.55,'#9a958a');gr.addColorStop(1,'#55524b');g.fillStyle=gr;g.fillRect(0,0,256,128);
 g.fillStyle='rgba(255,255,255,.9)';[[20,30],[90,22],[160,34],[215,26]].forEach(([x,y])=>g.fillRect(x,y,26,12));const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;return t})();
const std=(c,r=.7,m=0,o={})=>{const k=c+'|'+r+'|'+m+'|'+JSON.stringify(o);if(MC[k])return MC[k];const mt=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));if(m>=.4){mt.envMap=ENV;mt.envMapIntensity=.9}return MC[k]=mt};
function tex(w,h,draw,rep){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const FONT='"Noto Sans KR","Apple SD Gothic Neo",sans-serif';
function txt(g,s,x,y,size,col,wt=800,al='center'){g.font=`${wt} ${size}px ${FONT}`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';let sz=size;g.fillText(s,x,y)}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
const ROOT=new THREE.Group();ROOT.name='facilities_static';
const DYN=new THREE.Group();DYN.name='facilities_dyn';scene.add(DYN);
function add(g,m,x,y,z,p=ROOT,ry=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;p.add(o);return o}
const B=(w,h,d,m,x,y,z,p,ry)=>add(geo(`b${w}_${h}_${d}`,()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z,p,ry);
const C=(rt,rb,h,m,x,y,z,p,seg=12)=>add(geo(`c${rt}_${rb}_${h}_${seg}`,()=>new THREE.CylinderGeometry(rt,rb,h,seg)),m,x,y,z,p);
const SP=(r,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=add(geo('s'+r,()=>new THREE.SphereGeometry(r,12,8)),m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
// 미터 단위 UV 상자 (타일 등 반복 무늬용)
function boxU(w,h,d){return geo(`bu${w}_${h}_${d}`,()=>{const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;const sc=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*sc[f][0],uv.getY(i)*sc[f][1])}return g})}
const r3=v=>Math.round(v*1000)/1000;
function BX(x0,y0,z0,x1,y1,z1,m,p=ROOT){const w=r3(x1-x0),h=r3(y1-y0),d=r3(z1-z0);return add(m.map?boxU(w,h,d):geo(`b${w}_${h}_${d}`,()=>new THREE.BoxGeometry(w,h,d)),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,p)}
function G(x,z,ry=0,p=ROOT,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g}
function plane(w,h,m,x,y,z,p=ROOT,ry=0,rx=0){const o=add(geo(`p${w}_${h}`,()=>new THREE.PlaneGeometry(w,h)),m,x,y,z,p,ry);o.rotation.x=rx;o.userData.noShadow=true;return o}
function rrGeo(w,h,d,r){return geo(`rr${w}_${h}_${d}_${r}`,()=>{const b=Math.min(r*.5,h*.3,.025);const ww=w-2*b,dd=d-2*b,q=Math.max(.001,Math.min(r,ww/2-.001,dd/2-.001));
 const s=new THREE.Shape();const x0=-ww/2,y0=-dd/2;s.moveTo(x0+q,y0);s.lineTo(x0+ww-q,y0);s.quadraticCurveTo(x0+ww,y0,x0+ww,y0+q);s.lineTo(x0+ww,y0+dd-q);s.quadraticCurveTo(x0+ww,y0+dd,x0+ww-q,y0+dd);s.lineTo(x0+q,y0+dd);s.quadraticCurveTo(x0,y0+dd,x0,y0+dd-q);s.lineTo(x0,y0+q);s.quadraticCurveTo(x0,y0,x0+q,y0);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:3});g.rotateX(-PI/2);g.translate(0,-(h-2*b)/2,0);return g})}
const RB=(w,h,d,r,m,x,y,z,p,ry)=>add(rrGeo(w,h,d,r),m,x,y,z,p,ry);

// ================= 재질 =================
const M={
 paint:std('#ebe7df',.85),paintW:std('#f3f1ec',.85),cap:std('#4f5860',.8),
 steel:std('#c8cdd2',.32,.75),chrome:std('#e6eaed',.12,.95),alu:std('#b9c1c8',.35,.7),dark:std('#2b3036',.55),black:std('#141618',.4),
 porc:std('#f8f8f6',.2,.02),white:std('#f4f4f1',.55),grey:std('#8d969e',.6),greyL:std('#c3c9ce',.6),
 glass:std('#cfe6f2',.05,.1,{transparent:true,opacity:.28,depthWrite:false}),frost:std('#e8f0f3',.25,0,{transparent:true,opacity:.78}),
 poly:std('#b9d4e0',.15,0,{transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}),polyT:std('#6f7f88',.2,0,{transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide}),
 wood:std('#b98d5f',.6),woodL:std('#d8bf98',.6),woodD:std('#6b4a35',.55),
 stallM:std('#a9bccb',.45),stallF:std('#dcbfc3',.45),doorL:std('#cdb894',.55),frame:std('#8e979f',.4,.5),
 fabB:std('#3e5a78',.95),fabG:std('#5f6b73',.95),fabBr:std('#6d4c3d',.9),leather:std('#2e2622',.45),cush:std('#4c6f8f',.95),
 red:std('#c62828',.5),green:std('#2e7d32',.6),yellow:std('#f2c230',.6),blue:std('#1e5aa8',.6),orange:std('#e66a1f',.6),
 conc:std('#a8a8a3',.95),line:std('#f4f4ee',.8),lineY:std('#f2c230',.8),rubber:std('#1d1f21',.9),
 mattress:std('#eef3f6',.9),blanket:std('#8fb6d6',.95),screenW:std('#f7f7f7',.9),
 tray:std('#3f8f6a',.55),trayB:std('#d9c9a3',.55),plastB:std('#2f6db0',.55),plastG:std('#3b8b4a',.55),plastY:std('#e2b62c',.55),plastGr:std('#55606a',.6),plastO:std('#e06a1c',.55),plastBr:std('#7a5134',.6),
 rust:std('#7a4a2e',.85,.3),scrapG:std('#7d858c',.5,.6),contG:std('#2f5a3c',.6,.3),drumB:std('#1f4f8f',.5,.4),
 rice:std('#f4f1e8',.9),soup:std('#b5542c',.6),kimchi:std('#c0392b',.8),greens:std('#5d8a3a',.85),meat:std('#7b3a1e',.8),egg:std('#f2c94c',.8),
 plant:std('#2e6b39',.85,0,{flatShading:true}),pot:std('#8a6a55',.8)};
// 바닥 무늬
const FT={};
function floorTex(key,draw,size){if(FT[key])return FT[key];const t=tex(256,256,draw);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/size,1/size);return FT[key]=new THREE.MeshStandardMaterial({map:t,roughness:.6})}
const tiles=(base,grout,n,v=12)=>(g,W,H)=>{g.fillStyle=grout;g.fillRect(0,0,W,H);const s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=(Math.random()-.5)*v;g.fillStyle=base;g.fillRect(i*s+1.5,j*s+1.5,s-3,s-3);g.fillStyle=`rgba(${k>0?255:0},${k>0?255:0},${k>0?255:0},${Math.abs(k)/120})`;g.fillRect(i*s+1.5,j*s+1.5,s-3,s-3)}};
const F={
 tileG:floorTex('tg',tiles('#9ea4a8','#6e7478',2),.6),
 tileW:floorTex('tw',tiles('#f4f4f1','#c9ccce',4,4),.8),
 vinyl:floorTex('vi',tiles('#d9cfbd','#b9ae9b',2,10),.9),
 vinylB:floorTex('vb',tiles('#cdd8de','#aebbc3',2,8),.9),
 corr:floorTex('co',tiles('#c6c9c6','#a9adaa',2,8),.9),
 wood:floorTex('wd',(g,W,H)=>{for(let j=0;j<8;j++){g.fillStyle=`hsl(30,${30+Math.random()*10}%,${50+Math.random()*10}%)`;g.fillRect(0,j*32,W,32);g.fillStyle='rgba(60,40,20,.35)';g.fillRect(0,j*32,W,2);const x=Math.random()*W;g.fillRect(x,j*32,2,32)}},1.6),
 carpet:floorTex('ca',(g,W,H)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#4d5966':'#56636f';g.fillRect(i*128,j*128,128,128)}for(let k=0;k<4000;k++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*W,Math.random()*H,1,1)}},1.0),
 dine:floorTex('di',tiles('#ddd3c2','#bdb2a0',2,8),1.2),
 kit:floorTex('ki',tiles('#9b4a36','#5e2e22',4,14),.8),
 pave:floorTex('pv',(g,W,H)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const o=j%2?64:0;g.fillStyle=`hsl(30,${6+Math.random()*6}%,${58+Math.random()*8}%)`;g.fillRect(((i*128+o)%W)+2,j*64+2,124,60);if(o)g.fillRect(-62,j*64+2,124,60)}},1.0),
 pad:floorTex('pd',(g,W,H)=>{g.fillStyle='#a5a39d';g.fillRect(0,0,W,H);for(let k=0;k<3000;k++){const v=140+Math.random()*50|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(Math.random()*W,Math.random()*H,2,2)}g.strokeStyle='rgba(60,60,60,.35)';g.lineWidth=2;g.strokeRect(0,0,W,H)},3.0),
 asph:floorTex('as',(g,W,H)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,W,H);for(let i=0;i<2500;i++){const v=60+Math.random()*30;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}},4.0)};
const WT={wallTile:floorTex('wt',tiles('#f1f1ee','#cfd2d3',5,3),.75),panel:(()=>{const t=tex(256,256,(g,W,H)=>{g.fillStyle='#d9dde0';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=16){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,0,6,H);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+6,0,2,H)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/1.2,1/2.6);return new THREE.MeshStandardMaterial({map:t,roughness:.7,metalness:.15})})()};

// ================= 장애물(길찾기) =================
const OBS=[];const ob=(x1,z1,x2,z2)=>OBS.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)]);

// ================= 벽 =================
// 축에 평행한 벽. h<=1.3이면 잘린 벽(위에서 들여다보기용) — 윗면 짙은 마감
function wall(x0,z0,x1,z1,h,m=M.paint,t=.14,noOb){let a,b;if(Math.abs(z1-z0)<1e-6){a=[Math.min(x0,x1),z0-t/2];b=[Math.max(x0,x1),z0+t/2]}else{a=[x0-t/2,Math.min(z0,z1)];b=[x0+t/2,Math.max(z0,z1)]}
 BX(a[0],FY,a[1],b[0],FY+h,b[1],m);if(h<=1.3)BX(a[0],FY+h,a[1],b[0],FY+h+.012,b[1],M.cap);if(!noOb)ob(a[0],a[1],b[0],b[1])}
// 문틈(gaps: [[a,b],...])을 뺀 벽 조각들
function wallGaps(fixed,from,to,gaps,axis,h,m,t,lint){let s=from;const segs=[];gaps.slice().sort((p,q)=>p[0]-q[0]).forEach(([a,b])=>{if(a>s)segs.push([s,a]);if(lint&&h>2.2){if(axis==='x')BX(a,FY+2.2,fixed-t/2,b,FY+h,fixed+t/2,m);else BX(fixed-t/2,FY+2.2,a,fixed+t/2,FY+h,b,m)}s=b});if(to>s)segs.push([s,to]);
 segs.forEach(([a,b])=>axis==='x'?wall(a,fixed,b,fixed,h,m,t):wall(fixed,a,fixed,b,h,m,t))}
// 문틀
function frame(axis,fixed,a,b,h=2.1){const t=.06;if(axis==='x'){BX(a-.05,FY,fixed-t,a,FY+h,fixed+t,M.frame);BX(b,FY,fixed-t,b+.05,FY+h,fixed+t,M.frame);BX(a-.05,FY+h,fixed-t,b+.05,FY+h+.06,fixed+t,M.frame)}
 else{BX(fixed-t,FY,a-.05,fixed+t,FY+h,a,M.frame);BX(fixed-t,FY,b,fixed+t,FY+h,b+.05,M.frame);BX(fixed-t,FY+h,a-.05,fixed+t,FY+h+.06,b+.05,M.frame)}}

// ================= 그림(표지) =================
function person(g,cx,top,h,col,fem){const u=h/10;g.fillStyle=col;g.beginPath();g.arc(cx,top+u*1.05,u*1.05,0,7);g.fill();
 if(fem){g.beginPath();g.moveTo(cx-u*1.0,top+u*2.4);g.lineTo(cx+u*1.0,top+u*2.4);g.lineTo(cx+u*2.3,top+u*6.6);g.lineTo(cx-u*2.3,top+u*6.6);g.closePath();g.fill();g.fillRect(cx-u*1.1,top+u*6.4,u*.9,u*3.6);g.fillRect(cx+u*.2,top+u*6.4,u*.9,u*3.6)}
 else{rr(g,cx-u*1.55,top+u*2.4,u*3.1,u*3.7,u*.5);g.fill();g.fillRect(cx-u*1.35,top+u*5.6,u*1.15,u*4.4);g.fillRect(cx+u*.2,top+u*5.6,u*1.15,u*4.4)}
 g.fillRect(cx-u*2.35,top+u*2.6,u*.62,u*3.3);g.fillRect(cx+u*1.73,top+u*2.6,u*.62,u*3.3)}
const SIGN={};
function signMat(key,w,h,draw,basic,emis){if(SIGN[key])return SIGN[key];const t=tex(w,h,draw);const m=basic?new THREE.MeshBasicMaterial({map:t,toneMapped:false}):new THREE.MeshStandardMaterial({map:t,roughness:.6});if(emis){m.emissive=new THREE.Color('#ffffff');m.emissiveMap=t;m.emissiveIntensity=emis}return SIGN[key]=m}
const wcSign=(fem)=>signMat('wc'+fem,200,260,(g,W,H)=>{g.fillStyle='#f6f6f4';rr(g,4,4,W-8,H-8,16);g.fill();g.strokeStyle='#9aa3aa';g.lineWidth=4;g.stroke();person(g,W/2,26,150,fem?'#d32f2f':'#1e5aa8',fem);txt(g,fem?'여자':'남자',W/2,H-42,44,'#263238',900)});
const plateSign=(t,bg='#2b4e7e',fg='#fff',w=360,h=110)=>signMat('pl'+t+bg,w,h,(g,W,H)=>{g.fillStyle=bg;rr(g,2,2,W-4,H-4,12);g.fill();let s=Math.round(H*.56);g.font=`900 ${s}px ${FONT}`;while(g.measureText(t).width>W*.88&&s>10){s-=2;g.font=`900 ${s}px ${FONT}`}txt(g,t,W/2,H/2+2,s,fg,900)});
const exitMat=signMat('exit',256,96,(g,W,H)=>{g.fillStyle='#16a34a';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineCap='round';g.lineWidth=7;const x=96;g.beginPath();g.arc(x,24,8,0,7);g.fill();g.beginPath();g.moveTo(x-3,34);g.lineTo(x-8,60);g.lineTo(x+6,74);g.moveTo(x-8,60);g.lineTo(x-22,80);g.moveTo(x-3,40);g.lineTo(x+12,50);g.moveTo(x-3,40);g.lineTo(x-18,46);g.stroke();g.lineWidth=5;g.strokeRect(150,10,70,78)},false,.5);
function exitSign(x,y,z,ry){const g=G(x,z,ry,ROOT,y);B(.95,.4,.06,M.white,0,0,0,g);plane(.88,.33,exitMat,0,0,.032,g);plane(.88,.33,exitMat,0,0,-.032,g,PI)}
function signBoard(mat,w,h,x,y,z,ry,double){const g=G(x,z,ry,ROOT,y);B(w+.04,h+.04,.03,M.dark,0,0,0,g);plane(w,h,mat,0,0,.017,g);if(double)plane(w,h,mat,0,0,-.017,g,PI);return g}
// 소화기
function ext(x,z,ry=0){const g=G(x,z,ry);B(.44,.08,.36,M.grey,0,FY+.04,0,g);C(.11,.11,.5,M.red,0,FY+.33,0,g);C(.045,.05,.08,M.black,0,FY+.62,0,g);B(.12,.03,.05,M.black,0,FY+.67,-.03,g);const hs=C(.018,.018,.36,M.black,.1,FY+.42,.06,g,6);hs.rotation.z=.25}

// ================= 문(자동으로 열림) =================
const DOORS=[];
function door(hx,hz,width,th0,th1,h,mat,opt={}){const pv=new THREE.Group();pv.position.set(hx,FY+(opt.lift||0),hz);pv.rotation.y=th0;DYN.add(pv);
 const leaf=new THREE.Mesh(geo(`dl${width}_${h}`,()=>new THREE.BoxGeometry(width,h,.04)),mat);leaf.position.set(width/2,h/2,0);leaf.castShadow=true;leaf.receiveShadow=true;pv.add(leaf);
 const hd=new THREE.Mesh(geo('dh',()=>new THREE.BoxGeometry(.03,.14,.05)),M.chrome);hd.position.set(width-.08,1.0-(opt.lift||0),0);pv.add(hd);
 if(opt.sign){[-1,1].forEach(sd=>{if(opt.signSide&&opt.signSide!==sd)return;const s=new THREE.Mesh(geo(`ds${opt.sw||.22}`,()=>new THREE.PlaneGeometry(opt.sw||.22,(opt.sw||.22)*1.3)),opt.sign);s.position.set(width/2,1.5-(opt.lift||0),sd*.022);s.rotation.y=sd<0?PI:0;pv.add(s)})}
 const c=Math.cos(th0),s=Math.sin(th0);const cx=hx+c*width/2,cz=hz-s*width/2;
 const d={pv,th0,th1,cx,cz,r:opt.r||1.25,t:0};DOORS.push(d);return d}
// 사람 가까이 오면 열림(가려진 사람은 무시)
let dFrame=0;function doorLoop(){requestAnimationFrame(doorLoop);if((dFrame++&1))return;const ppl=[];for(const a of [S.W,S.extras,S.OFF,FAC.people])if(a)for(const o of a)if(o&&o.root&&o.root.visible&&o.root.parent===scene)ppl.push(o.root.position);
 const fo=!!(window.FIREOPEN&&FIREOPEN.on);/* 불: 모든 문 열린 채(fireopen.js) */for(const d of DOORS){let near=fo;if(!near)for(const q of ppl){if(Math.abs(q.y-FY)>1.5)continue;const dx=q.x-d.cx,dz=q.z-d.cz;if(dx*dx+dz*dz<d.r*d.r){near=true;break}}d.t+=((near?1:0)-d.t)*.22;if(Math.abs(d.t-(near?1:0))<.002)d.t=near?1:0;d.pv.rotation.y=d.th0+(d.th1-d.th0)*d.t}}
requestAnimationFrame(doorLoop);

// ================= 설비 부품 =================
// 모든 부품: 지역 +z 쪽이 앞(사람이 서는 쪽), 회전 ry = 바라보는 방향(FAC .f와 같은 기준)
function toilet(x,z,ry){const g=G(x,z,ry);
 const bowl=geo('bowl',()=>{const pts=[[0,0],[.13,0],[.14,.05],[.13,.18],[.17,.3],[.2,.37],[.19,.4],[.15,.4],[.12,.3],[0,.25]].map(p=>new THREE.Vector2(p[0],p[1]));return new THREE.LatheGeometry(pts,16)});
 const b=add(bowl,M.porc,0,FY,.05,g);b.scale.set(1,1,1.3);
 const seat=add(geo('seat',()=>new THREE.TorusGeometry(.165,.028,6,18)),M.porc,0,FY+.41,.06,g);seat.rotation.x=-PI/2;seat.scale.set(1,1.25,1);
 const lid=add(geo('lid',()=>new THREE.CylinderGeometry(.18,.18,.025,16)),M.porc,0,FY+.62,-.18,g);lid.rotation.x=-1.35;lid.scale.set(1,1,1.2);
 RB(.42,.38,.2,.04,M.porc,0,FY+.6,-.29,g);B(.06,.03,.03,M.chrome,.14,FY+.8,-.27,g);
 C(.012,.012,.25,M.chrome,-.17,FY+.5,-.38,g,6)}
function urinal(x,z,ry){const g=G(x,z,ry);
 const body=add(geo('uri',()=>new THREE.CylinderGeometry(.19,.15,.62,14,1,false,-PI/2,PI)),M.porc,0,FY+.78,-.0,g);body.scale.set(1,1,1.05);
 B(.38,.62,.04,M.porc,0,FY+.78,-.02,g);plane(.22,.42,M.greyL,0,FY+.8,.12,g,0,-.15);B(.07,.07,.05,M.chrome,0,FY+1.2,.02,g);C(.014,.014,.22,M.chrome,0,FY+1.32,.0,g,6)}
function urinalDiv(x,z,ry){const g=G(x,z,ry);B(.025,.75,.42,M.frost,0,FY+.95,.21,g)}
function sinkRow(x0,z0,x1,z1,n,ry,mirror=true){ // 벽을 따라 긴 세면대: (x0,z0)~(x1,z1)은 벽면 위 두 끝점
 const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;const g=G(cx,cz,ry);
 RB(L,.06,.55,.02,std('#e9e4dc',.35),0,FY+.82,.275,g);B(L,.14,.5,M.white,0,FY+.72,.25,g);
 for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n;const bs=add(geo('basin',()=>new THREE.CircleGeometry(.2,18)),M.porc,u,FY+.856,.3,g);bs.rotation.x=-PI/2;bs.scale.set(1,.72,1);
  const dr=add(geo('drain',()=>new THREE.CircleGeometry(.025,8)),M.dark,u,FY+.858,.3,g);dr.rotation.x=-PI/2;
  C(.02,.025,.16,M.chrome,u,FY+.93,.08,g,8);const sp=B(.025,.025,.13,M.chrome,u,FY+1.0,.14,g);sp.rotation.x=.2;B(.06,.12,.06,M.white,u+.28,FY+1.15,.03,g)}
 if(mirror){B(L-.1,.85,.02,M.frame,0,FY+1.5,.012,g);plane(L-.14,.8,signMat('mirror',64,128,(c,W,H)=>{const gr=c.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#dfe8ee');gr.addColorStop(.45,'#9fb1bd');gr.addColorStop(.55,'#c8d4dc');gr.addColorStop(1,'#7f909b');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(10,0);c.lineTo(26,0);c.lineTo(8,H);c.lineTo(-8,H);c.fill()}),0,FY+1.5,.024,g)}
 return g}
// 화장실 칸 줄: 벽을 등지고 앞(+z)에 문. x0~x1을 n칸으로
function stalls(x0,x1,zBack,depth,n,ry,mat,cx0,cz0){ // 그룹 지역 좌표: x는 칸 방향, z는 0(뒷벽)→depth(앞)
 const g=G(cx0,cz0,ry);const w=(x1-x0)/n,H=1.75,lift=.12;
 for(let i=0;i<=n;i++){const x=x0+i*w;B(.025,H,depth,mat,x,FY+lift+H/2,zBack+depth/2,g);B(.04,lift,.04,M.alu,x,FY+lift/2,zBack+depth-.05,g)}
 B(x1-x0,.05,.05,M.alu,(x0+x1)/2,FY+lift+H+.03,zBack+depth,g);
 const res=[];for(let i=0;i<n;i++){const a=x0+i*w,b=a+w,dw=Math.min(.62,w-.2);const pw=(w-dw)/2;
  B(pw,H,.025,mat,a+pw/2,FY+lift+H/2,zBack+depth,g);B(pw,H,.025,mat,b-pw/2,FY+lift+H/2,zBack+depth,g);
  toilet(0,0,0);const t=ROOT.children[ROOT.children.length-1];ROOT.remove(t);t.position.set((a+b)/2,0,zBack+.32);g.add(t);
  B(.12,.1,.1,M.white,a+.06,FY+.75,zBack+.6,g);res.push({a:a+pw,dw})}
 return {g,res,w}}
// 사물함 줄: 지역 x방향으로 n칸, 뒤(-z)를 벽에 붙임
const LK=signMat('locker',1024,288,(g,W,H)=>{const w=W/16;for(let i=0;i<16;i++){const x=i*w;g.fillStyle='#93a7b6';g.fillRect(x,0,w,H);g.fillStyle='#a9bccb';g.fillRect(x+3,3,w-6,H-6);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,2,H);
 for(let k=0;k<5;k++){g.fillStyle='#5f7282';g.fillRect(x+14,16+k*7,w-28,3);g.fillRect(x+14,H-56+k*7,w-28,3)}g.fillStyle='#f5f5f0';g.fillRect(x+18,70,w-36,20);txt(g,String(i+1),x+w/2,81,16,'#333',800);g.fillStyle='#d8dde1';g.fillRect(x+w-18,130,7,34);g.fillStyle='#333';g.fillRect(x+w-17,150,5,6)}});
function lockers(cx,cz,ry,n,w=.4){const g=G(cx,cz,ry);const L=n*w;B(L,1.8,.48,std('#93a7b6',.5,.3),0,FY+.9,0,g);B(L,.06,.5,std('#7f93a2',.5,.3),0,FY+1.83,0,g);
 const m=LK.clone();m.map=LK.map.clone();m.map.needsUpdate=true;m.map.wrapS=THREE.RepeatWrapping;m.map.repeat.set(n/16,1);plane(L,1.8,m,0,FY+.9,.241,g);return g}
function bench(cx,cz,ry,L){const g=G(cx,cz,ry);for(let k=0;k<3;k++)B(L,.03,.1,M.woodL,0,FY+.42,-.12+k*.12,g);[-L/2+.15,L/2-.15].forEach(x=>{B(.05,.4,.05,M.steel,x,FY+.2,-.12,g);B(.05,.4,.05,M.steel,x,FY+.2,.12,g);B(.05,.03,.3,M.steel,x,FY+.06,0,g)});return g}
function showerBooths(x0,z0,dz,n,ry){ // 서쪽 벽에 붙은 칸: 지역 x=깊이(0→1.1), z=칸 방향
 const g=G(x0,z0,ry);const D=1.1;
 for(let i=0;i<=n;i++)BX(0,FY,i*dz-.025,D,FY+2.0,i*dz+.025,WT.wallTile,g);
 for(let i=0;i<n;i++){const z=i*dz+dz/2;BX(0,FY,i*dz+.03,D-.02,FY+.03,(i+1)*dz-.03,F.tileG,g);C(.015,.015,1.9,M.chrome,.06,FY+1.05,z+.2,g,6);const hd=C(.09,.07,.04,M.chrome,.18,FY+2.0,z+.2,g,12);hd.rotation.z=.4;B(.14,.02,.08,M.chrome,.12,FY+2.0,z+.2,g);B(.03,.1,.14,M.white,.03,FY+1.1,z-.2,g);B(.02,.02,.5,M.chrome,.03,FY+1.5,z-.15,g)}
 return {g,D}}
function sofa(cx,cz,ry,L,mat=M.fabB){const g=G(cx,cz,ry);RB(L,.24,.82,.05,mat,0,FY+.24,0,g);const n=Math.round(L/.62);for(let i=0;i<n;i++)RB(L/n-.02,.14,.62,.05,M.cush,-L/2+(i+.5)*L/n,FY+.43,.07,g);RB(L,.5,.2,.06,mat,0,FY+.6,-.31,g);[-1,1].forEach(s=>RB(.16,.36,.82,.05,mat,s*(L/2-.08),FY+.5,0,g));return g}
function table(cx,cz,ry,w,d,h,top=M.woodL,leg=M.steel){const g=G(cx,cz,ry);B(w,.04,d,top,0,FY+h,0,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(.04,h-.02,.04,leg,a*(w/2-.06),FY+(h-.02)/2,b*(d/2-.06),g));return g}
function chair(cx,cz,ry,seat=M.plastB){const g=G(cx,cz,ry);RB(.42,.05,.42,.04,seat,0,FY+.45,0,g);RB(.42,.36,.04,.03,seat,0,FY+.72,-.2,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>C(.012,.012,.44,M.chrome,a*.18,FY+.22,b*.18,g,5));return g}

// ================= 복지동 =================
// 원래 공장 동쪽 낮은 벽을 숨기고 통로가 뚫린 복지동 서쪽 벽으로 바꿈
{const old=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.depth===46&&o.geometry.parameters.height===1.2&&Math.abs(o.position.x-33)<.05);if(old)old.visible=false}
const WH=2.6,CUT=1.2;
BX(33.0,-.15,-23.2,41.45,FY,23.2,M.conc);
// 바닥 마감
const fl=(x0,z0,x1,z1,m)=>BX(x0,FY,z0,x1,FY+.008,z1,m);
fl(33.2,-22.8,39.23,-16.2,F.tileG);fl(33.2,-16.2,39.23,-11.2,F.tileG);fl(33.2,-11.2,39.23,-8.8,F.corr);fl(33.2,-8.8,39.23,.6,F.vinyl);fl(33.2,.6,39.23,6.4,F.vinyl);fl(33.2,6.4,39.23,8.8,F.corr);
fl(33.2,8.8,39.23,14.6,F.wood);fl(33.2,14.6,39.23,18,F.vinylB);fl(33.2,18,39.23,22.8,F.carpet);fl(39.23,-22.8,41.3,22.8,F.corr);
// 바깥벽
wallGaps(33.0,-23.2,23.2,[[-11.2,-8.8],[6.4,8.8]],'z',WH,WT.panel,.4,true);/* 공장↔복지동 통로 2.4m(3명) */
wall(33.0,-23.0,41.45,-23.0,WH,WT.panel,.4);
wallGaps(41.35,-23.2,23.2,[[-4.7,-1.7]],'z',CUT,WT.panel,.14);/* 2동 1층 연결 복도 문(z -4.7~-1.7, 3.0 m — stage2.js) */
wallGaps(23.0,33.2,41.28,[[39.37,41.28]],'x',CUT,WT.panel,.4);
// 안쪽 마감(젖는 방은 타일)
const skin=(z0,z1,m)=>BX(33.2,FY,z0,33.23,FY+WH,z1,m,ROOT);
skin(-22.8,-11.2,WT.wallTile);skin(-8.8,-2.8,M.paintW);skin(-2.8,.6,WT.wallTile);skin(.6,4.2,M.paintW);skin(4.2,6.4,WT.wallTile);skin(8.8,22.8,M.paintW);
BX(33.2,FY,-22.8,39.23,FY+WH,-22.77,WT.wallTile);BX(39.23,FY,-22.8,41.28,FY+WH,-22.77,M.paintW);
// 방 칸막이(잘린 벽)
[-16.2,-11.2,-8.8,.6,6.4,8.8,14.6,18.0].forEach(z=>wall(33.23,z,39.23,z,CUT));
// 복도 벽(문 9개 + 통로 2개)
const RD={TM:[-18.55,-16.95],TF:[-13.05,-11.45],LM:[-8.45,-6.85],LF:[1.15,2.75],REST:[9.25,10.85],CLINIC:[14.85,16.45],MEET:[18.35,19.95]};/* 방문 1.6m(가운데는 그대로 — FAC 문 좌표와 맞음) */
wallGaps(39.3,-22.8,22.8,[...Object.values(RD),[-11.2,-8.8],[6.4,8.8]],'z',CUT,M.paint,.14);
const roomSign={TM:wcSign(0),TF:wcSign(1),LM:plateSign('세탁실','#455a64'),LF:plateSign('비품 창고','#6d4c41'),REST:plateSign('상담실','#5d4037'),CLINIC:plateSign('보건실','#c62828'),MEET:plateSign('교육장','#37474f')};
for(const k in RD){const [a,b]=RD[k];frame('z',39.3,a,b);door(39.3,a+.02,r3(b-a-.04),-PI/2,-PI/2-1.45,2.05,M.doorL,{sign:roomSign[k],sw:k[0]==='T'?.24:.36,signSide:-1});
 // 문 옆 돌출 표지(양면) — 복도에서 보임
 const g=G(39.45,a-.25,0,ROOT,FY+1.0);B(.02,.24,.02,M.frame,0,.12,0,g);const m=roomSign[k];const s=plane(.3,k[0]==='T'?.39:.1,m,.17,.12,0,g,PI/2);const s2=plane(.3,k[0]==='T'?.39:.1,m,.17,.12,0,g,-PI/2);s.position.set(.17,.12,.006);s2.position.set(.17,.12,-.006);s.rotation.y=0;s2.rotation.y=PI}
// 통로 틀·비상구 표지
[[-11.2,-8.8],[6.4,8.8]].forEach(([a,b])=>{frame('z',33.0,a,b,2.2);exitSign(32.7,FY+2.38,(a+b)/2,PI/2)});
// 복도 남쪽 문(유리 양여닫이) + 비상구 표지
frame('x',23.0,39.37,41.28,2.1);door(39.4,23.0,.92,0,1.45,2.05,M.glass,{r:1.3});door(41.25,23.0,.92,PI,PI-1.45,2.05,M.glass,{r:1.3});exitSign(40.32,FY+2.42,22.95,0);
// 복도 소화기·AED
ext(40.95,-15.0,-PI/2);ext(40.95,13.2,-PI/2);
const aedMat=signMat('aed',200,240,(g,W,H)=>{g.fillStyle='#f4f4f1';g.fillRect(0,0,W,H);g.fillStyle='#16a34a';g.fillRect(0,0,W,70);txt(g,'AED',W/2,37,46,'#fff',900);g.fillStyle='#e53935';g.beginPath();g.moveTo(W/2,190);g.bezierCurveTo(30,130,60,80,W/2,115);g.bezierCurveTo(140,80,170,130,W/2,190);g.fill();g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.moveTo(108,100);g.lineTo(90,140);g.lineTo(112,140);g.lineTo(94,178);g.stroke();txt(g,'자동심장충격기',W/2,218,24,'#16a34a',900)});
function aed(x,z,ry){const g=G(x,z,ry,ROOT,FY+1.3);B(.42,.5,.16,M.white,0,0,.08,g);plane(.4,.48,aedMat,0,0,.161,g)}
aed(39.37,-13.4,PI/2);
// 벽 위 표지판
signBoard(plateSign('복지동','#2b4e7e','#fff',360,100),1.4,.38,37.2,FY+WH+.3,-22.95,0);
FAC.__wingBuilt=true;
// ----- 남자 화장실 (z -22.8~-16.2) -----
{const st=stalls(36.35,39.2,-22.77,1.5,3,0,M.stallM,0,0);st.res.forEach(r=>door(r.a,-21.27,r3(r.dw),0,1.35,1.75,M.stallM,{lift:.12,r:.85}));ob(36.33,-22.8,39.22,-21.25);
 [34.0,34.8,35.6].forEach(x=>{urinal(x,-22.77,0);ob(x-.19,-22.8,x+.19,-22.45)});[34.4,35.2].forEach(x=>urinalDiv(x,-22.77,0));
 sinkRow(33.23,-20.6,33.23,-17.6,3,PI/2);ob(33.2,-20.6,33.78,-17.6);
 B(.28,.32,.2,M.white,33.33,FY+1.25,-17.1);C(.17,.15,.45,M.greyL,33.45,FY+.23,-16.65);plane(.2,.2,M.dark,36.5,FY+.012,-19.4,ROOT,0,-PI/2)}
// ----- 여자 화장실 (z -16.2~-11) -----
{const st=stalls(35.4,39.2,-16.13,1.5,4,0,M.stallF,0,0);st.res.forEach(r=>door(r.a,-14.63,r3(r.dw),0,1.35,1.75,M.stallF,{lift:.12,r:.85}));ob(35.38,-16.2,39.22,-14.6);
 st.res.forEach((r,i)=>C(.1,.1,.3,M.white,35.4+i*.95+.82,FY+.15,-15.95));
 sinkRow(33.23,-15.9,33.23,-12.9,3,PI/2);ob(33.2,-15.9,33.78,-12.9);
 B(.28,.32,.2,M.white,33.33,FY+1.25,-12.4);C(.17,.15,.45,M.greyL,33.45,FY+.23,-11.5)}
// ----- 세탁실 (z -9~0.6, 옛 남자 탈의실 자리) — 작업복 세탁기·건조기 -----
{for(let i=0;i<4;i++){const z=-8.2+i*.75;RB(.68,.85,.66,.04,M.white,33.6,FY+.425,z);const dr=add(geo('wdoor',()=>new THREE.CircleGeometry(.2,18)),M.glass,33.945,FY+.45,z,ROOT,PI/2);B(.02,.08,.4,M.dark,33.94,FY+.78,z);
  if(i<2){RB(.66,.8,.64,.04,M.white,33.6,FY+1.3,z);add(geo('wdoor2',()=>new THREE.CircleGeometry(.18,18)),M.dark,33.935,FY+1.32,z,ROOT,PI/2)}}ob(33.2,-8.6,33.95,-5.6);
 table(36.2,-5.0,0,1.6,.7,.85,M.white,M.steel);for(let k=0;k<4;k++)B(.4,.06,.3,[M.blue,M.greyL,M.blue,M.orange][k],35.7+(k%2)*.5,FY+.9+(k>>1)*.06,-5.0);ob(35.4,-5.35,37.0,-4.65);
 for(let k=0;k<3;k++){const c=C(.25,.22,.5,M.plastB,34.2+k*.6,FY+.25,-2.0,ROOT,12)}ob(33.9,-2.3,35.7,-1.7);
 B(1.8,1.8,.45,M.steel,37.6,FY+.9,.3);for(let k=0;k<4;k++)B(1.75,.03,.42,M.steel,37.6,FY+.2+k*.5,.3);for(let k=0;k<6;k++)B(.35,.22,.3,[M.blue,M.greyL,M.orange][k%3],37.0+(k%3)*.55,FY+.35+(k>>1)*.5,.3);ob(36.7,.05,38.5,.55)}
// ----- 비품 창고 (z 0.6~6.6, 옛 여자 탈의실 자리) -----
{[[33.45,3.4,PI/2],[36.4,6.3,0]].forEach(([x,z,ry],n)=>{const g=G(x,z,ry);B(2.4,1.9,.5,M.steel,0,FY+.95,0,g);for(let k=0;k<4;k++)B(2.36,.03,.48,M.steel,0,FY+.1+k*.55,0,g);
  for(let k=0;k<9;k++)B(.42,.3,.38,[std('#c9a06a',.8),M.white,M.blue][k%3],-.9+(k%3)*.9,FY+.3+(k/3|0)*.55,0,g)});ob(33.2,2.2,33.7,4.6);ob(35.2,6.05,37.6,6.53);
 for(let k=0;k<4;k++)B(.5,.4,.5,std('#c9a06a',.8),36.0+(k%2)*.55,FY+.2+(k>>1)*.4,2.4);ob(35.7,2.1,36.9,2.7)}
// ----- 상담실 (z 8.6~14.6) — 옛 '휴게 코너'(소파·자판기)는 없앰: 휴게실은 정문 동쪽 별동 하나 -----
{// 상담 탁자 + 의자 4개
 table(36.0,11.7,0,1.4,.9,.72,M.woodL,M.grey);ob(35.3,11.25,36.7,12.15);
 [[35.65,11.0,0],[36.35,11.0,0],[35.65,12.4,PI],[36.35,12.4,PI]].forEach(([x,z,f])=>chair(x,z,f,M.plastGr));
 B(.22,.02,.3,M.white,35.8,FY+.75,11.6);B(.2,.02,.28,std('#fff3c4',.8),36.25,FY+.75,11.8);C(.04,.035,.1,M.white,36.5,FY+.79,11.5,ROOT,10);
 // 책장(서쪽 벽) — 상담·건강관리 서류철
 {const g=G(33.45,11.2,PI/2);B(1.8,1.9,.36,M.woodD,0,FY+.95,0,g);for(let k=0;k<4;k++){B(1.74,.03,.34,M.wood,0,FY+.12+k*.5,.0,g);for(let j=0;j<7;j++)B(.07,.32,.26,[M.blue,M.red,M.green,M.yellow,M.greyL][(j+k)%5],-.7+j*.22,FY+.3+k*.5,.0,g)}}ob(33.2,10.25,33.68,12.15);
 // 정수기
 RB(.36,1.25,.36,.05,M.white,37.85,FY+.625,8.88);B(.3,.3,.02,M.alu,37.85,FY+.95,9.065);B(.2,.03,.1,M.grey,37.85,FY+.66,9.05);ob(37.65,8.67,38.05,9.06);
 // 게시판(북쪽 벽)
 signBoard(signMat('counsel',320,200,(g,W,H)=>{g.fillStyle='#c9a36b';g.fillRect(0,0,W,H);g.fillStyle='#fff';[[20,20,120,80],[160,24,130,70],[30,115,110,70],[170,108,120,76]].forEach(r=>g.fillRect(...r));txt(g,'근로자 건강·고충 상담',W/2,H-12,18,'#3e2723',900)}),1.4,.9,35.4,FY+1.55,8.64,0);
 // 화분·시계
 C(.18,.14,.35,M.pot,33.55,FY+.18,14.15);SP(.32,M.plant,33.55,FY+.75,14.15,ROOT,1,1.4,1);
 C(.15,.15,.03,M.white,33.25,FY+2.25,13.0,ROOT,16).rotation.z=PI/2}
// ----- 보건실 (z 14.6~18) — 침대는 북쪽 벽(카메라에서 보이게) -----
{const g=G(34.3,15.2,0);B(2.0,.08,.9,M.steel,0,FY+.5,0,g);[[-.95,-.4],[.95,-.4],[-.95,.4],[.95,.4]].forEach(([x,z])=>C(.02,.02,.5,M.steel,x,FY+.25,z,g,6));
 B(1.95,.14,.86,M.mattress,0,FY+.61,0,g);RB(.4,.1,.6,.04,M.white,-.75,FY+.73,0,g);RB(1.2,.06,.88,.03,M.blanket,.3,FY+.7,0,g);B(.04,.5,.9,M.steel,-1.0,FY+.75,0,g);B(.04,.3,.9,M.steel,1.0,FY+.65,0,g);ob(33.28,14.75,35.32,15.7);
 // 칸막이 스크린
 const sc=G(35.65,15.3,0);[-.6,0].forEach(z=>{B(.03,1.6,.6,std('#9fc7b0',.9),0,FY+.95,z,sc);B(.04,1.65,.04,M.chrome,0,FY+.9,z-.3,sc)});B(.04,1.65,.04,M.chrome,0,FY+.9,.3,sc);ob(35.6,14.67,35.7,15.62);
 // 약품장(서쪽 벽)
 B(.4,1.8,.9,M.white,33.4,FY+.9,17.05);plane(.85,.9,M.glass,33.605,FY+1.35,17.05,ROOT,PI/2);
 const cols=['#e53935','#fdd835','#43a047','#1e88e5','#ffffff'];for(let s=0;s<3;s++){B(.36,.02,.86,M.white,33.42,FY+.95+s*.3,17.05);for(let k=0;k<6;k++)B(.07,.1+((k*7+s)%3)*.03,.06,std(cols[(k+s)%5],.5),33.45,FY+1.02+s*.3,16.7+k*.14)}ob(33.2,16.6,33.6,17.5);
 // 구급함(벽)
 const fa=signMat('fa',128,110,(g,W,H)=>{g.fillStyle='#fafafa';g.fillRect(0,0,W,H);g.fillStyle='#2e7d32';g.fillRect(W/2-13,18,26,62);g.fillRect(W/2-31,36,62,26);txt(g,'구급함',W/2,96,18,'#2e7d32',900)});
 B(.12,.36,.42,M.white,33.29,FY+1.45,16.15);plane(.4,.34,fa,33.352,FY+1.45,16.15,ROOT,PI/2);
 // 책상(가운데)·모니터·의자
 table(37.4,17.2,0,1.2,.6,.74,M.white,M.grey);B(.5,.32,.03,M.black,37.4,FY+1.0,17.4);plane(.46,.28,signMat('pc',128,80,(g,W,H)=>{g.fillStyle='#e3f2fd';g.fillRect(0,0,W,H);g.fillStyle='#1565c0';g.fillRect(0,0,W,12);for(let k=0;k<5;k++){g.fillStyle='#90a4ae';g.fillRect(8,20+k*11,W-16,5)}},false,.4),37.4,FY+1.0,17.383,ROOT,PI);B(.05,.12,.05,M.black,37.4,FY+.82,17.4);ob(36.8,16.9,38.0,17.5);
 chair(37.4,16.35,0,M.plastGr);
 B(.18,.08,.14,M.white,36.95,FY+.8,17.25);B(.3,.05,.3,std('#cfd8dc',.4),36.3,FY+.03,17.6)}
// ----- 교육장 (z 18~22.8) -----
{const sm=signMat('slide',400,224,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#1d6d3b';g.fillRect(0,0,W,46);txt(g,'정기 안전보건교육',W/2,24,26,'#fff',900);const it=['• 지게차 작업구역 보행 금지','• 프레스 방호장치 임의 해제 금지','• 보호구(안전모·안전화) 착용','• 아차사고는 바로 보고'];it.forEach((t,i)=>txt(g,t,26,78+i*34,19,'#263238',700,'left'))},false,.35);
 B(.06,.08,2.6,M.dark,33.27,FY+2.4,20.5);plane(2.5,1.4,M.screenW,33.25,FY+1.65,20.5,ROOT,PI/2);plane(2.3,1.25,sm,33.26,FY+1.68,20.5,ROOT,PI/2);
 {const g=G(33.95,18.55,PI/2);B(.5,1.05,.4,M.woodD,0,FY+.52,0,g);B(.55,.04,.45,M.wood,0,FY+1.07,.0,g)}ob(33.7,18.3,34.2,18.8);
 [[34.8,35.25],[36.6,37.05]].forEach(([x0,x1])=>[[18.9,20.1],[21.1,22.3]].forEach(([z0,z1])=>{table((x0+x1)/2,(z0+z1)/2,0,r3(x1-x0),r3(z1-z0),.72,M.white,M.grey);ob(x0,z0,x1,z1)}));
 FAC.meeting.seats.forEach(s=>chair(s.x+.05,s.z,s.f,M.plastB));
 B(.3,.1,.25,M.dark,36.85,FY+.79,21.7);ext(38.95,22.55,PI)}
// ================= 바깥: 보행로·분리수거장 =================
BX(39.37,0,23.2,41.45,.1,31.6,F.pave);
BX(33.3,0,23.2,39.37,.1,31.6,F.pad);
// 노란 구획선
[[33.4,23.3,38.85,23.4],[33.4,31.45,38.85,31.55]].forEach(r=>BX(r[0],.1,r[1],r[2],.106,r[3],M.lineY));
// 철망 울타리
const meshM=signMat('mesh',128,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='#7d8a96';g.lineWidth=3;for(let i=-W;i<W*2;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+H,H);g.stroke();g.beginPath();g.moveTo(i,H);g.lineTo(i+H,0);g.stroke()}});
meshM.transparent=true;meshM.side=THREE.DoubleSide;meshM.alphaTest=.3;meshM.map.wrapS=meshM.map.wrapT=THREE.RepeatWrapping;
function fence(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2);for(let i=0;i<=n;i++){const t=i/n;C(.03,.03,1.5,M.grey,x0+(x1-x0)*t,.85,z0+(z1-z0)*t,ROOT,6)}
 const m=meshM.clone();m.map=meshM.map.clone();m.map.needsUpdate=true;m.map.repeat.set(L/.5,1.4/.5);const p=plane(L,1.4,m,(x0+x1)/2,.85,(z0+z1)/2,ROOT,-Math.atan2(z1-z0,x1-x0));
 const top=B(L,.03,.03,M.grey,(x0+x1)/2,1.58,(z0+z1)/2);top.rotation.y=-Math.atan2(z1-z0,x1-x0);ob(Math.min(x0,x1)-.05,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,Math.max(z0,z1)+.05)}
fence(38.95,23.4,38.95,31.55);fence(33.6,31.55,38.95,31.55);
signBoard(plateSign('분리수거장','#2e7d32','#fff',360,100),1.0,.28,38.99,1.25,27.2,PI/2);
// 분리수거함 6개
const BINC={일반:M.plastGr,플라스틱:M.plastY,'캔·고철':M.plastB,종이:M.plastG,유리병:M.plastBr,음식물:M.plastO};
FAC.waste.binKinds.forEach((k,i)=>{const x=34.5+i*.6;const g=G(x,23.55,0);RB(.54,.92,.56,.04,BINC[k],0,.12+.46,0,g);RB(.58,.06,.62,.03,BINC[k],0,1.07,-.02,g);B(.5,.03,.05,M.dark,0,1.0,-.3,g);
 [-.2,.2].forEach(a=>{const w=C(.08,.08,.05,M.rubber,a,.18,-.24,g,10);w.rotation.z=PI/2});plane(.36,.18,plateSign(k,'#fafafa','#222',240,110),0,.82,.281,g)});ob(34.2,23.25,37.8,23.85);
// 지붕(투명 폴리카보네이트)
[[34.0,25.1],[38.4,25.1]].forEach(([x,z])=>C(.04,.04,2.3,M.grey,x,1.25,z,ROOT,8));{const r=plane(4.6,2.1,M.poly,36.2,2.38,24.15,ROOT,0,-PI/2+.08);B(4.6,.06,.06,M.grey,36.2,2.34,25.1)}
// 고철 컨테이너(뚜껑 없는 롤오프)
{const g=G(36.2,30.05,0);g.userData.noMerge='scrap';const W2=4,D2=2.2,H2=1.15;BX(-W2/2,.15,-D2/2,W2/2,.25,D2/2,M.contG,g);
 [[-W2/2,-D2/2,W2/2,-D2/2+.06],[-W2/2,D2/2-.06,W2/2,D2/2],[-W2/2,-D2/2,-W2/2+.06,D2/2],[W2/2-.06,-D2/2,W2/2,D2/2]].forEach(r=>BX(r[0],.15,r[1],r[2],.15+H2,r[3],M.contG,g));
 for(let x=-1.6;x<=1.6;x+=.8){BX(x-.04,.15,D2/2,x+.04,.15+H2,D2/2+.06,M.contG,g);BX(x-.04,.15,-D2/2-.06,x+.04,.15+H2,-D2/2,M.contG,g)}
 for(let k=0;k<6;k++)BX(-W2/2-.01,.95-k*.0,-.9+k*.32,-W2/2,1.12,-.75+k*.32,k%2?M.yellow:M.black,g);
 let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let k=0;k<26;k++){const b=B(.2+rnd()*.5,.05+rnd()*.12,.15+rnd()*.4,rnd()<.5?M.rust:M.scrapG,-1.7+rnd()*3.4,.3+rnd()*.55,-.85+rnd()*1.7,g);b.rotation.set(rnd()*.6,rnd()*3,rnd()*.6)}
 for(let k=0;k<6;k++){const c=C(.06,.06,.8,M.scrapG,-1.4+k*.55,.55+(k%3)*.12,(k%2-.5)*.8,g,8);c.rotation.set(1.2,k,.3)}
 [-1.6,1.6].forEach(x=>[-1.1,1.1].forEach(z=>{const w=C(.12,.12,.08,M.rubber,x,.12,z*.95,g,10);w.rotation.x=PI/2}))}ob(34.2,28.9,38.2,31.2);
// 폐유 드럼(누유 방지 받침)
{B(1.3,.14,.95,M.yellow,38.2,.17,26.5);[[37.88,26.25],[38.52,26.25],[37.88,26.75],[38.52,26.75]].forEach(([x,z])=>{C(.28,.28,.86,M.drumB,x,.67,z,ROOT,14);C(.285,.285,.03,M.dark,x,.5,z,ROOT,14);C(.285,.285,.03,M.dark,x,.85,z,ROOT,14)});ob(37.55,26.0,38.85,27.0)}
ext(34.0,22.0,PI);// (공장 안 동쪽 끝 출구 쪽)

// ================= 출입동 (복도·안전모 보관·세탁실·비품 창고·화장실·1공장 휴게실·식자재 보관실) =================
// 원래 공장 남쪽(서쪽 부분) 낮은 벽을 숨기고 문 2개가 있는 벽으로 바꿈
{const old=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===25&&o.geometry.parameters.height===1.2&&Math.abs(o.position.x+20.5)<.05&&Math.abs(o.position.z-23)<.05);if(old)old.visible=false}
BX(-31.07,-.15,23.2,-8.43,FY,35.27,M.conc);
fl(-31,23.2,-18.6,26.8,F.corr);fl(-21,26.8,-18.6,35.2,F.corr);fl(-31,26.8,-27.4,31.6,F.tileG);/* 세탁실 = 물 쓰는 방: 회색 타일 */fl(-31,31.6,-27.4,35.2,F.tileG);
fl(-27.4,26.8,-21,31.4,F.corr);/* 비품 창고 바닥(옛 탈의실 베이지 타일 걷음) */fl(-27.4,31.4,-24.6,35.2,F.corr);/* 옛 남자 샤워 타일 → 비품 창고 바닥 */fl(-24.6,31.4,-21,35.2,F.tileG);
fl(-18.6,23.2,-12,35.2,F.wood);fl(-12,23.2,-8.5,35.2,F.kit);/* 옛 식당홀 바닥 → 휴게실 나무 바닥, 옛 주방+영양사실 → 식자재 보관실 한 칸(물청소 타일) */
// 벽: 공장 쪽(북)·서쪽은 높게, 남·동·안쪽 칸막이는 잘린 벽
wall(-33,23.0,-31,23.0,CUT,WT.panel,.4);wallGaps(23.0,-31,-8.5,[[-25.3,-22.9],[-17.9,-15.5]],'x',WH,WT.panel,.4,true);/* 공장↔출입동 문 2.4m */wall(-8.5,23.0,-8.0,23.0,CUT,WT.panel,.4);
wallGaps(-31,23.2,35.27,[[25.15,26.65]],'z',WH,WT.panel,.14,true);/* 서쪽 직원 출입문(주차장 보행로 쪽, 출입카드 리더기) — commute */
frame('z',-31,25.15,26.65);door(-31,25.17,1.46,-PI/2,-PI/2-1.45,2.05,M.glass,{r:1.3});
{B(.06,.16,.1,M.dark,-31.12,FY+1.2,24.95);B(.01,.07,.06,std('#7CFC00',.4),-31.155,FY+1.24,24.95);signBoard(plateSign('직원 출입문 · 출입카드','#2b4e7e','#fff',380,90),1.3,.31,-31.1,FY+2.35,25.9,-PI/2)}
wallGaps(35.2,-31,-8.5,[[-21.0,-18.6],[-11.9,-10.7]],'x',CUT,WT.panel,.14);/* (-11.9~-10.7): 식자재 보관실 ↔ 복지관 검수 통로(짐 승강기) */
wallGaps(-8.5,23.2,35.27,[[30.8,32.35]],'z',CUT,WT.panel,.14);
wallGaps(26.8,-30.93,-21.0,[[-30.05,-28.45],[-26.5,-24.9]],'x',CUT);/* 복도 3.6m: 탈의실 칸막이 z 25.6→26.8 */
wallGaps(-21.0,26.8,35.13,[[31.9,33.5]],'z',CUT);
wallGaps(-18.6,23.2,35.13,[[23.2,26.8]],'z',CUT);
wall(-27.4,26.87,-27.4,35.13,CUT);
wallGaps(31.6,-30.93,-27.47,[[-29.6,-28.0]],'x',CUT);
wall(-24.6,31.4,-21.07,31.4,CUT);wall(-24.6,31.47,-24.6,35.13,CUT);
wall(-12,23.2,-12,29.3,CUT);wall(-12,30.5,-12,35.13,CUT);/* 휴게실 ↔ 식자재 보관실: 옛 배식 구멍·통로를 벽으로 막음(위생) — 문(z 29.3~30.5)만 남김 */
// 문
frame('x',23.0,-25.3,-22.9,2.15);door(-25.27,23.0,1.16,0,-1.45,2.05,M.doorL,{r:1.4});door(-22.93,23.0,1.16,PI,PI+1.45,2.05,M.doorL,{r:1.4});
frame('x',23.0,-17.9,-15.5,2.15);door(-17.87,23.0,1.16,0,-1.45,2.05,M.glass,{r:1.4});door(-15.53,23.0,1.16,PI,PI+1.45,2.05,M.glass,{r:1.4});
exitSign(-24.1,FY+2.35,22.75,PI);exitSign(-16.7,FY+2.35,22.75,PI);exitSign(-19.8,FY+2.38,35.15,0);
frame('x',26.8,-30.05,-28.45);door(-30.03,26.8,1.56,0,-1.45,2.05,M.doorL,{sign:plateSign('세탁실','#37474f'),sw:.38,signSide:-1});
frame('x',26.8,-26.5,-24.9);door(-26.48,26.8,1.56,0,-1.45,2.05,M.doorL,{sign:plateSign('비품 창고','#37474f'),sw:.38,signSide:-1});
frame('z',-21.0,31.9,33.5);door(-21.0,31.92,1.56,-PI/2,-PI/2-1.45,2.05,M.doorL,{sign:wcSign(0),sw:.24,signSide:-1});signBoard(plateSign('남자 화장실','#2b4e7e','#fff',320,90),.9,.25,-20.93,FY+2.35,32.7,PI/2,true);
frame('x',31.6,-29.6,-28.0);door(-29.58,31.6,1.56,0,-1.45,2.05,M.doorL,{sign:wcSign(1),sw:.24,signSide:-1});signBoard(plateSign('여자 화장실','#8e2f4f','#fff',320,90),.9,.25,-28.8,FY+2.35,31.53,0,true);/* 세탁실 안쪽 여자 화장실(출입동 여자 화장실 — 일부러 둔 것) */
frame('x',35.2,-11.9,-10.7);door(-11.88,35.2,1.16,0,-1.45,2.05,M.doorL,{r:1.2,sign:plateSign('검수 통로 · 짐 승강기','#558b2f'),sw:.4});frame('x',35.2,-21.0,-18.6);door(-20.97,35.2,1.16,0,1.45,2.05,M.glass,{r:1.4});door(-18.63,35.2,1.16,PI,PI-1.45,2.05,M.glass,{r:1.4});
frame('z',-18.6,23.2,26.8);
frame('z',-8.5,30.8,32.35);door(-8.5,30.82,1.5,-PI/2,-PI/2-1.45,2.05,M.doorL,{sign:plateSign('식자재 입고 · 관계자 외','#c62828'),sw:.5,signSide:1});
frame('z',-12,29.3,30.5);door(-12,29.32,1.16,-PI/2,-PI/2+1.45,2.05,M.doorL,{r:1.0,sign:plateSign('식자재 보관실','#37474f'),sw:.4,signSide:1});
// 표지판(벽 위, 양면)
signBoard(plateSign('출입동 · 세탁실·창고','#2b4e7e','#fff',380,100),1.7,.45,-26.5,FY+WH+.33,23.0,0,true);
signBoard(plateSign('1공장 휴게실','#2e7d32','#fff',400,110),1.8,.5,-12.6,FY+WH+.35,23.0,0,true);
// --- 복도: 안전모 걸이(이름표) · 안전대 보관함 · 보호구 보관함 ---
{/* 안전모 이름표 걸이는 2026-12-10 복지관 1층 링크 로비로 옮김(welfare.js) — 탈의실 바로 옆, 출근 길에 씀 */
 // 안전대 보관함(앞이 열린 철제 함 + 걸이 4개 + 안전대)
 {const x0=-23.05,x1=-21.75;BX(x0,FY,23.2,x1,FY+1.95,23.24,M.steel);BX(x0,FY,23.2,x0+.04,FY+1.95,23.6,M.steel);BX(x1-.04,FY,23.2,x1,FY+1.95,23.6,M.steel);BX(x0,FY+1.91,23.2,x1,FY+1.95,23.6,M.steel);BX(x0,FY,23.2,x1,FY+.08,23.6,M.steel);
  B(1.26,.025,.025,M.chrome,(x0+x1)/2,FY+1.72,23.45);const hm=std('#e8811d',.7),bm=std('#1b1f24',.6);
  FAC.ppe.harnessHooks.slice(0,3).forEach((h,i)=>{B(.06,.5,.05,hm,h.x-.05,h.y-.38,23.45);B(.06,.5,.05,hm,h.x+.05,h.y-.38,23.45);B(.2,.05,.06,hm,h.x,h.y-.62,23.45);B(.08,.08,.06,bm,h.x,h.y-.15,23.47);const l=C(.012,.012,.6,std('#2b2b2b',.6),h.x+.09,h.y-.45,23.5,ROOT,5)});
  signBoard(plateSign('안전대 보관함','#e8811d','#fff',320,90),1.1,.28,(x0+x1)/2,FY+2.15,23.25,0);ob(x0,23.2,x1,23.6)}
 // 보호구 보관함(유리문: 보안경·귀덮개·장갑·마스크) + 지급대장
 {const x0=-21.65,x1=-20.35;BX(x0,FY,23.2,x1,FY+1.8,23.6,M.white);plane(1.22,1.0,M.glass,(x0+x1)/2,FY+1.25,23.605);
  const items=[std('#cfd8dc',.4),std('#f2c230',.5),std('#2e7d32',.6),std('#eceff1',.8),std('#1e5aa8',.5),std('#e8811d',.6)];
  for(let sh=0;sh<3;sh++){BX(x0+.03,FY+.8+sh*.33,23.22,x1-.03,FY+.82+sh*.33,23.58,M.white);for(let k=0;k<4;k++)B(.24,.16,.28,items[(sh*2+k)%6],x0+.2+k*.3,FY+.91+sh*.33,23.4)}
  B(1.24,.7,.02,M.greyL,(x0+x1)/2,FY+.38,23.605);B(.04,.3,.22,std('#8d6e63',.6),x1+.02,FY+1.2,23.4);plane(.18,.24,signMat('ledger',96,128,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);txt(g,'지급대장',W/2,16,15,'#111',900);for(let k=0;k<7;k++){g.fillStyle='#9e9e9e';g.fillRect(8,32+k*13,W-16,2)}}),x1+.045,FY+1.22,23.4,ROOT,PI/2);
  signBoard(plateSign('보호구 보관함','#1e5aa8','#fff',320,90),1.1,.28,(x0+x1)/2,FY+2.05,23.25,0);ob(x0,23.2,x1,23.6)}
 ext(-30.75,24.9,PI/2)}
// 로비: 출퇴근 기록기·발판
{B(.08,.3,.22,M.dark,-20.95,FY+1.35,34.2);plane(.12,.08,signMat('clk',64,40,(g,W,H)=>{g.fillStyle='#0d2a1a';g.fillRect(0,0,W,H);txt(g,'06:05',W/2,H/2,18,'#7CFC00',800)},false,.6),-20.905,FY+1.42,34.2,ROOT,PI/2);
 BX(-20.6,FY+.008,34.2,-19.0,FY+.016,35.13,std('#3b3f44',.95));ext(-20.8,34.8,PI/2)}
// --- 옛 여자 탈의실·샤워 → 세탁실(작업복 세탁기·건조기, 안쪽 여자 화장실로 가는 길은 그대로) ---
{[27.2,28.0,28.8,29.6].forEach((z,i)=>{RB(.66,i<2?.86:.9,.64,.04,M.white,-30.6,FY+(i<2?.43:.45),z,ROOT,PI/2);add(geo('wdoor',()=>new THREE.CircleGeometry(.2,18)),M.dark,-30.27,FY+.5,z,ROOT,PI/2);B(.5,.08,.04,M.greyL,-30.28,FY+.82,z)});ob(-30.93,26.85,-30.25,29.95);
 table(-28.4,28.0,PI/2,1.4,.7,.85,M.white,M.steel);for(let k=0;k<4;k++)B(.4,.06,.3,[M.blue,M.greyL,M.blue,M.orange][k],-28.4,FY+.9+k*.06,27.6+(k%2)*.5);ob(-28.75,27.3,-28.05,28.7);
 BX(-28.6,FY,30.2,-27.5,FY+1.65,30.35,M.steel);for(let k=0;k<6;k++)B(.08,.6,.4,[M.blue,M.greyL,M.orange][k%3],-28.45+k*.18,FY+1.15,30.28);ob(-28.6,30.1,-27.5,30.45);
 B(.6,.5,.02,M.frame,-30.45,FY+1.45,26.89);plane(.56,.46,SIGN.mirror,-30.45,FY+1.45,26.90)}
// --- 여자 화장실(탈의실 안쪽) ---
{const st=stalls(0,2.85,0,1.5,3,PI/2,M.stallF,-30.93,35.05);st.res.forEach(r=>door(-29.43,35.05-r.a,r3(r.dw),PI/2,PI/2+1.35,1.75,M.stallF,{lift:.12,r:.85}));ob(-30.93,32.2,-29.43,35.05);
 sinkRow(-27.47,32.35,-27.47,33.75,2,-PI/2);ob(-28.02,32.35,-27.47,33.75)}
// --- 옛 남자 탈의실·샤워 → 비품 창고(보호구·소모품 선반) ---
{const shelf=(cx,cz,ry,L)=>{const g=G(cx,cz,ry);BX(-L/2,FY,-.25,L/2,FY+1.9,-.23,M.steel,g);for(let k=0;k<5;k++){BX(-L/2,FY+.1+k*.44,-.25,L/2,FY+.13+k*.44,.25,M.alu,g);for(let j=0;j<Math.floor(L/.45);j++)B(.36,.26,.36,[std('#c9a06a',.8),M.white,M.blue,M.yellow][(j+k)%4],-L/2+.25+j*.45,FY+.27+k*.44,0,g)}[-L/2,L/2].forEach(x=>B(.04,1.9,.5,M.steel,x,FY+.95,0,g));return g};
 shelf(-26.75,29.2,PI/2,4.2);ob(-27.33,27.0,-26.83,31.4);shelf(-21.6,29.2,-PI/2,4.2);ob(-21.85,27.0,-21.07,31.4);shelf(-25.9,33.6,PI/2,2.6);ob(-26.4,32.2,-25.4,35.0);
 table(-24.1,29.3,PI/2,1.6,.7,.85,M.woodL,M.steel);ob(-24.45,28.5,-23.75,30.1)}
// --- 남자 화장실(로비에서 들어감) ---
{const st=stalls(0,1.9,0,1.5,2,PI/2,M.stallM,-24.53,34.2);st.res.forEach(r=>door(-23.03,34.2-r.a,r3(r.dw),PI/2,PI/2+1.35,1.75,M.stallM,{lift:.12,r:.85}));ob(-24.53,32.3,-23.03,34.2);
 [-22.4,-21.7].forEach(x=>{urinal(x,35.13,PI);ob(x-.19,34.98,x+.19,35.13)});urinalDiv(-22.05,35.13,PI);
 sinkRow(-23.0,31.47,-21.2,31.47,2,0,false);BX(-23.0,FY+1.2,31.4,-21.2,FY+2.05,31.47,WT.wallTile);plane(1.6,.7,SIGN.mirror,-22.1,FY+1.6,31.48);ob(-23.0,31.47,-21.2,32.02)}
// --- 옛 구내식당 → 1공장 휴게실(라운지): 소파·탁자·정수기·전자레인지·커피·TV·개인 보관함 + 작은 회의 자리 ---
{const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v},SO=0,N=PI,L=-PI/2,R=PI/2;
 FAC.lounge={door:P(-16.7,23.2),seats:[],tv:P(-16.3,34.9),water:P(-18.35,34.4,L),micro:P(-13.0,34.2,SO),cubbies:P(-12.4,32.8,R),meeting:P(-17.3,28.4)};
 // TV(남쪽 벽) + 소파 2(TV 보고) + 낮은 탁자
 B(1.3,.78,.06,M.black,-16.3,FY+1.65,35.06);plane(1.22,.7,signMat('tvL',256,148,(g,W,H)=>{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1d3557');gr.addColorStop(1,'#457b9d');g.fillStyle=gr;g.fillRect(0,0,W,H);txt(g,'안전 뉴스',W/2,H/2-14,30,'#fff',900);txt(g,'오늘도 무재해',W/2,H/2+22,22,'#ffe082',800)}),-16.3,FY+1.65,35.025,ROOT,PI);
 sofa(-16.9,32.2,0,2.4);ob(-18.1,31.79,-15.7,32.61);sofa(-14.9,33.4,-PI/2,1.6,M.fabG);ob(-15.31,32.6,-14.49,34.2);
 table(-16.6,33.55,0,1.0,.5,.4,M.woodL,M.steel);ob(-17.1,33.3,-16.1,33.8);
 [[-17.7,32.5],[-16.9,32.5],[-16.1,32.5],[-14.6,32.95],[-14.6,33.7]].forEach(([x,z],i)=>FAC.lounge.seats.push(P(x,z,i<3?SO:L)));
 // 탁자 2(도시락·간식) + 의자
 [[-15.6,27.4],[-15.6,29.9]].forEach(([x,z])=>{table(x,z,0,1.2,.75,.72,M.woodL,M.steel);ob(x-.6,z-.375,x+.6,z+.375);[[-.3,-.6,SO],[.3,-.6,SO],[-.3,.6,N],[.3,.6,N]].forEach(([dx,dz,f])=>{chair(x+dx,z+dz-(f===SO?.06:-.06),f,M.plastB);FAC.lounge.seats.push(P(x+dx,z+dz,f))})});
 // 회의 자리(서쪽 벽): 둥근 탁자 + 의자 4 + 화이트보드
 C(.55,.55,.04,M.white,-17.3,FY+.72,28.4,ROOT,20);C(.05,.05,.7,M.steel,-17.3,FY+.36,28.4,ROOT,8);ob(-17.85,27.85,-16.75,28.95);
 [[0,-.85,SO],[0,.85,N],[.85,0,L],[-.85,0,R]].forEach(([dx,dz,f])=>chair(-17.3+dx,28.4+dz,f,M.plastG));
 B(.03,1.0,1.6,M.white,-18.51,FY+1.5,28.4);B(.05,.04,1.6,M.alu,-18.49,FY+.98,28.4);signBoard(plateSign('회의 자리','#37474f'),.7,.2,-18.5,FY+2.15,28.4,PI/2);
 // 남쪽 벽: 정수기(옛 자리) · 조리대(전자레인지·커피)
 RB(.36,1.25,.36,.05,M.white,-18.35,FY+.625,34.4);B(.02,.3,.3,M.alu,-18.16,FY+.95,34.4);C(.04,.035,.3,M.white,-18.4,FY+1.0,34.0,ROOT,8);ob(-18.53,34.15,-18.17,34.65);
 BX(-13.9,FY,34.45,-12.1,FY+.86,35.1,M.woodL);BX(-13.92,FY+.86,34.43,-12.08,FY+.9,35.12,std('#e9e4dc',.35));B(.5,.3,.36,M.black,-13.4,FY+1.05,34.8);B(.46,.26,.02,std('#455a64',.3),-13.4,FY+1.05,34.61);B(.3,.38,.36,M.white,-12.6,FY+1.09,34.8);ob(-13.9,34.43,-12.1,35.12);
 // 개인 보관함(동쪽 벽, 잠금 칸 5×4)
 BX(-12.5,FY,31.4,-12.08,FY+1.8,34.2,M.woodL);plane(2.8,1.8,signMat('cubbyL',256,192,(g,W,H)=>{g.fillStyle='#d8bf98';g.fillRect(0,0,W,H);for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=c*W/5,y=r*H/4;g.fillStyle='#8c6a4a';g.fillRect(x+3,y+3,W/5-6,H/4-6);g.fillStyle='#c9a77c';g.fillRect(x+6,y+6,W/5-12,H/4-12);g.fillStyle='#333';g.fillRect(x+W/5-16,y+H/8-4,5,9);g.fillStyle='#fff';g.fillRect(x+10,y+8,18,7)}}),-12.51,FY+.9,32.8,ROOT,-PI/2);ob(-12.55,31.4,-12.07,34.2);
 signBoard(plateSign('개인 보관함','#6b4a35'),.9,.22,-12.52,FY+2.0,32.8,-PI/2);
 // 화분 2
 [[-18.2,24.0],[-18.2,30.9]].forEach(([x,z])=>{C(.2,.16,.4,M.pot,x,FY+.2,z,ROOT,10);add(geo('plantL',()=>new THREE.IcosahedronGeometry(.35,0)),M.plant,x,FY+.75,z);ob(x-.22,z-.22,x+.22,z+.22)});
 ext(-14.4,23.6,0);
 // 자판기 2대(동쪽 벽 — 옛 식판 카트 자리는 카트가 신관 주방으로 가서 빔)
 [[24.6,'#b71c1c'],[25.55,'#d9cbb2']].forEach(([z,c],i)=>{B(.75,1.83,.9,std(c,.45,.2),-12.6,FY+.915,z);plane(.84,1.7,signMat('vendL'+i,128,256,(g,W,H)=>{g.fillStyle=i?'#efe6d2':'#c62828';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.fillRect(10,14,W-20,H*.55);for(let r=0;r<4;r++)for(let c2=0;c2<4;c2++){g.fillStyle=['#1e88e5','#43a047','#fdd835','#e53935'][(r+c2)%4];g.fillRect(16+c2*24,22+r*34,16,26)}g.fillStyle='#222';g.fillRect(W-34,H*.7,22,30);txt(g,i?'커피':'음료',W/2,H-24,26,i?'#5d4037':'#fff',900)}),-12.98,FY+.95,z,ROOT,-PI/2)});ob(-13.0,24.12,-12.2,26.02);
 // 안전모 걸이 8개(서쪽 벽 — 쉬는 동안 벗어 거는 곳, ppe.js)
 BX(-18.53,FY+1.48,29.75,-18.47,FY+1.52,31.45,M.steel);const RH=[];for(let i=0;i<8;i++){const z=29.85+i*.21;C(.012,.012,.12,M.steel,-18.45,FY+1.52,z,ROOT,6).rotation.z=PI/2;const v=new THREE.Vector3(-18.4,FY+1.45,z);v.f=-PI/2;v.no=i+1;v.stand=P(-17.95,z,-PI/2);RH.push(v)}
 // 휴게(life.js 쉬는 시간·staffing.js·kitchen.js 청소원)는 이 1공장 휴게실로 — 옛 정문 동쪽 휴게실은 손님·사무직용으로 남음
 FAC.rest={door:P(-16.7,23.2),doorOut:P(-16.7,22.2),doorIn:P(-16.7,24.4),seats:FAC.lounge.seats,vending:P(-13.3,24.6,R),vendings:[P(-13.3,24.6,R),P(-13.3,25.55,R)],water:P(-17.9,34.4,R),coffee:P(-13.0,33.9,SO),tv:P(-16.3,34.9),helmetHooks:RH,cubbies:P(-12.9,32.8,R),lounge:true}}
// --- 옛 주방 → 식자재 입고·보관실(조리 기구는 신관 주방으로, 냉장고·선반·검수대만) ---
{[-10.675,-9.425].forEach(x=>{B(1.25,1.9,.75,M.steel,x,FY+.95,23.65);B(.01,1.8,.01,M.dark,x,FY+.95,24.03);B(1.2,.01,.01,M.dark,x,FY+1.0,24.03);[-.08,.08].forEach(d=>{B(.03,.3,.04,M.chrome,x+d,FY+1.2,24.05);B(.03,.3,.04,M.chrome,x+d,FY+.8,24.05)})});ob(-11.3,23.27,-8.8,24.02);
 // 선반 2(쌀·채소·건자재 상자)
 [[25.6,27.4],[27.6,29.4]].forEach(([z0,z1])=>{BX(-9.37,FY,z0,-8.6,FY+1.8,z0+.04,M.steel);BX(-9.37,FY,z1-.04,-8.6,FY+1.8,z1,M.steel);for(let k=0;k<4;k++){BX(-9.37,FY+.15+k*.5,z0,-8.6,FY+.18+k*.5,z1,M.alu);for(let j=0;j<3;j++)B(.6,.3,.5,[std('#c9a06a',.8),M.white,std('#8bc34a',.7)][(j+k)%3],-8.98,FY+.34+k*.5,z0+.35+j*.58)}});ob(-9.42,25.55,-8.57,29.45);
 // 검수대(입고 확인)
 table(-10.9,26.6,0,1.2,.6,.85,M.steel,M.steel);ob(-11.5,26.3,-10.3,26.9);
 ext(-8.75,24.4,-PI/2);
 // 음식물 수거통 2개(뒷문 옆 바깥 벽)
 ob(-8.42,29.25,-7.8,30.45);// 120L 수거통 2개는 collect.js가 만듦(차오름·수거차가 들어 비움)
 signBoard(plateSign('음식물','#e06a1c','#fff',200,70),.5,.18,-8.405,FY+1.15,29.85,PI/2)}
// --- 옛 영양사실 자리(벽·문·팻말 철거) → 식자재 보관실 안쪽 건자재 선반(영양사 사무 자리는 복지 신관 주방 안 책상, welfare.js) ---
{BX(-10.4,FY,34.75,-8.6,FY+1.8,34.79,M.steel);BX(-10.4,FY,34.75,-10.36,FY+1.8,35.13,M.steel);/* 서쪽 1.5 m는 검수 통로 문 자리 */BX(-8.64,FY,34.75,-8.6,FY+1.8,35.13,M.steel);
 for(let k=0;k<4;k++){BX(-10.4,FY+.15+k*.5,34.75,-8.6,FY+.18+k*.5,35.13,M.alu);for(let j=0;j<3;j++)B(.45,.28,.3,[std('#c9a06a',.8),M.white,std('#d7ccc8',.8)][(j+k)%3],-10.1+j*.52,FY+.33+k*.5,34.95)}
 signBoard(plateSign('건자재 · 양념','#37474f'),.9,.22,-9.5,FY+2.0,34.74,PI);ob(-10.4,34.7,-8.6,35.13)}
// ================= 경비 전용실(옛 정문 동쪽 휴게실, 2026-12-10 바꿈) =================
// 작업자 휴게는 1공장 휴게실(옛 식당, FAC.rest = FAC.lounge)로 옮겨서, 이 방은 경비원 전용: 대기실(CCTV 책상·무전기 충전대·열쇠함·간이 주방·개인 사물함)
// + 칸막이 뒤 수면실(1인 침대 2 — 격일·24시간 근무 교대) + 작은 샤워부스·세면대. 문 표지 '경비 전용'. 경비원 움직임은 site.js(FAC.guardRoom).
{BX(5.53,-.15,23.53,11.07,FY,35.67,M.conc);fl(5.67,23.67,10.93,35.53,F.wood);
 wallGaps(23.6,5.53,11.07,[[6.0,7.8]],'x',WH,WT.panel,.14,true);wallGaps(5.6,23.67,35.6,[[28.85,30.65]],'z',WH,WT.panel,.14,true);
 wall(11.0,23.53,11.0,35.67,CUT,WT.panel);wall(5.53,35.6,11.07,35.6,CUT,WT.panel);
 BX(5.67,FY,23.67,5.69,FY+WH,28.85,M.paintW);BX(5.67,FY,30.65,5.69,FY+WH,35.53,M.paintW);BX(5.69,FY,23.67,6.0,FY+WH,23.69,M.paintW);BX(7.8,FY,23.67,10.93,FY+WH,23.69,M.paintW);
 frame('x',23.6,6.0,7.8);door(6.02,23.6,1.76,0,-1.45,2.05,M.doorL,{sign:plateSign('경비 전용','#1d3557'),sw:.4,signSide:-1,r:1.4});
 frame('z',5.6,28.85,30.65);door(5.6,28.87,1.76,-PI/2,-PI/2+1.45,2.05,M.doorL,{sign:plateSign('경비 전용','#1d3557'),sw:.4,r:1.3});
 signBoard(plateSign('경비 전용 · 관계자 외 출입금지','#1d3557','#fff',560,100),2.2,.4,8.3,FY+WH+.3,23.6,0,true);signBoard(plateSign('경비 전용','#1d3557','#fff',360,100),1.2,.34,5.55,FY+2.45,29.75,-PI/2,true);
 const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
 const GR=FAC.guardRoom={door:P(6.9,23.6),doorIn:P(6.9,24.6),side:P(5.6,29.75),sideOut:P(4.7,29.75),sideIn:P(6.4,29.75),
  desk:P(9.35,25.9,PI/2),chair:P(9.35,25.9,PI/2),stand:P(8.7,25.9),beds:[],lockers:[],sink:P(10.3,32.6,PI/2),kettle:P(6.25,24.7,-PI/2),shower:P(10.35,34.85)};
 // --- 대기실 ---
 // CCTV 책상(동쪽 벽) + 모니터 3대(위 2·아래 1, 마당·정문·입출고 화면) + 무전 기지국
 table(10.35,25.9,PI/2,1.4,.7,.74,M.woodL,M.steel);ob(9.95,25.15,10.93,26.65);chair(9.4,25.9,PI/2,M.plastB);
 const cctv=signMat('cctv',256,160,(g,W,H)=>{g.fillStyle='#0b1a24';g.fillRect(0,0,W,H);for(let i=0;i<4;i++){const x=(i%2)*W/2,y=(i>>1)*H/2;g.fillStyle=['#3f5f4f','#4b5d6e','#5a5a48','#3e4f5f'][i];g.fillRect(x+3,y+3,W/2-6,H/2-6);g.fillStyle='#d8e4ea';g.fillRect(x+8,y+H/2-16,40,7);g.fillStyle='#e53935';g.beginPath();g.arc(x+W/2-12,y+12,4,0,6.3);g.fill()}});
 [[25.45,1.35],[26.35,1.35],[25.9,.98]].forEach(([z,y])=>{B(.05,.38,.6,M.black,10.86,FY+y,z);plane(.56,.34,cctv,10.83,FY+y,z,ROOT,-PI/2)});
 B(.3,.12,.22,M.dark,10.55,FY+.82,25.25);C(.01,.01,.35,M.black,10.6,FY+1.05,25.2,ROOT,5);B(.35,.03,.25,M.greyL,10.4,FY+.77,26.4);
 // 무전기 충전대(북쪽 벽, 6구) + 열쇠함
 B(.9,.12,.22,M.greyL,8.9,FY+1.05,23.82);for(let k=0;k<6;k++){B(.06,.2,.05,M.black,8.55+k*.14,FY+1.2,23.82);C(.005,.005,.12,M.black,8.55+k*.14,FY+1.36,23.82,ROOT,4);B(.02,.02,.01,k<3?M.green:std('#ff9800',.5),8.55+k*.14,FY+1.13,23.94)}
 signBoard(plateSign('무전기 충전','#1d3557','#fff',300,80),.7,.18,8.9,FY+1.55,23.71,0);ob(8.42,23.67,9.38,23.95);
 B(.7,.8,.12,M.steel,10.2,FY+1.5,23.75);B(.66,.76,.01,std('#cfd8dc',.4),10.2,FY+1.5,23.815);C(.02,.02,.04,M.chrome,10.47,FY+1.5,23.83,ROOT,6).rotation.x=PI/2;
 signBoard(plateSign('열쇠함','#37474f','#fff',220,80),.4,.14,10.2,FY+2.0,23.71,0);ob(9.83,23.67,10.57,23.85);
 // 간이 주방(서쪽 벽): 하부장 + 전자레인지 + 정수기 + 전기포트
 BX(5.67,FY,23.9,6.27,FY+.85,25.3,M.woodL);BX(5.67,FY+.85,23.88,6.29,FY+.89,25.32,std('#e9e4dc',.35));B(.36,.26,.46,M.white,5.95,FY+1.03,24.3);B(.24,.18,.01,M.black,6.13,FY+1.03,24.25);
 C(.07,.08,.2,M.white,5.95,FY+.99,24.95,ROOT,10);ob(5.67,23.9,6.3,25.3);
 RB(.36,1.25,.36,.05,M.white,5.88,FY+.625,25.65);B(.02,.3,.3,M.alu,6.07,FY+.95,25.65);ob(5.67,25.45,6.06,25.85);
 // 개인 사물함 3칸(서쪽 벽, 경비 3명 규모)
 for(let k=0;k<3;k++){const z=26.3+k*.48;B(.5,1.8,.46,std('#6f7f8f',.5),5.95,FY+.9,z);B(.01,1.7,.42,std('#7f8f9f',.45),6.2,FY+.9,z);B(.02,.12,.03,M.chrome,6.21,FY+1.05,z+.15);B(.01,.08,.16,M.white,6.21,FY+1.62,z);GR.lockers.push(P(6.8,z,-PI/2))}ob(5.67,26.05,6.22,27.75);
 // 소화기
 ext(10.75,30.2,-PI/2);
 // --- 칸막이(z 31.0) — 수면실 입구(x 8.0~9.8, 1.8 m: RULES 사람 길 1.8 m) ---
 BX(5.69,FY,30.95,8.0,FY+2.3,31.05,M.paintW);BX(9.8,FY,30.95,10.93,FY+2.3,31.05,M.paintW);BX(8.0,FY+2.05,30.95,9.8,FY+2.3,31.05,M.paintW);ob(5.67,30.93,8.0,31.07);ob(9.8,30.93,10.93,31.07);
 signBoard(plateSign('수면실 · 조용히','#455a64','#fff',300,80),.7,.18,9.0,FY+2.15,30.93,PI);
 // --- 수면실: 1인 침대 2(남쪽 벽) + 머리맡 작은 탁자 ---
 [[6.73,34.95],[6.73,33.55]].forEach(([x,z],i)=>{const g=G(x,z,0);B(2.0,.08,.9,M.steel,0,FY+.42,0,g);[[-.95,-.4],[.95,-.4],[-.95,.4],[.95,.4]].forEach(([a,b])=>C(.02,.02,.42,M.steel,a,FY+.21,b,g,6));
  B(1.95,.14,.86,M.mattress,0,FY+.53,0,g);RB(.4,.1,.6,.04,M.white,-.75,FY+.65,0,g);RB(1.2,.06,.88,.03,std(i?'#7d8fa6':'#5d7a96',.95),.3,FY+.62,0,g);B(.04,.5,.9,M.steel,-1.0,FY+.67,0,g);ob(x-1.02,z-.46,x+1.02,z+.46);
  GR.beds.push({p:P(x,z,0),head:P(x-.75,z),side:P(x+.2,z+(i?-.75:-.75))})});
 B(.4,.5,.4,M.woodL,5.95,FY+.25,32.6);ob(5.75,32.4,6.15,32.8);
 // --- 샤워부스(남동 구석) + 세면대(동쪽 벽) ---
 BX(9.75,FY,34.2,9.79,FY+2.0,35.53,M.glass||M.frost);BX(9.79,FY,34.16,10.93,FY+2.0,34.2,M.frost);BX(9.8,FY,34.2,10.93,FY+.04,35.53,M.white);C(.05,.05,.03,M.chrome,10.35,FY+2.05,34.85,ROOT,10);B(.02,.6,.02,M.chrome,10.85,FY+1.7,34.85);ob(9.73,34.14,10.93,35.53);
 B(.5,.15,.4,M.white,10.7,FY+.82,32.6);C(.02,.02,.18,M.chrome,10.85,FY+.97,32.6,ROOT,6);B(.02,.5,.4,std('#cfe3ef',.1),10.91,FY+1.4,32.6);C(.03,.03,.8,M.steel,10.7,FY+.4,32.6,ROOT,6);ob(10.45,32.35,10.93,32.85);}

// ================= 보호구: 2층 계단 아래 안전대 걸이대 · 프레스 라인 귀마개함 =================
{const hm=std('#e8811d',.7);[6.4,7.6].forEach(x=>C(.03,.03,1.8,M.steel,x,FY+.9,3.6,ROOT,8));B(1.25,.04,.04,M.steel,7.0,FY+1.75,3.6);B(1.3,.06,.35,M.steel,7.0,FY+.03,3.6);
 FAC.ppe.harnessHooks.slice(4).forEach((h,i)=>{if(i===3)return;B(.06,.5,.05,hm,h.x-.05,h.y-.38,3.7);B(.06,.5,.05,hm,h.x+.05,h.y-.38,3.7);B(.2,.05,.06,hm,h.x,h.y-.62,3.7)});
 signBoard(plateSign('안전대 — 2층 작업 시 착용','#e8811d','#fff',400,90),1.2,.27,7.0,FY+2.0,3.62,0,true);ob(6.35,3.45,7.65,3.8);
 C(.04,.04,1.6,M.grey,-18.8,FY+.8,4.0,ROOT,8);B(.36,.42,.18,M.yellow,-18.8,FY+1.25,4.08);B(.12,.06,.04,M.dark,-18.8,FY+1.1,4.18);
 signBoard(plateSign('소음구역 — 귀마개 착용','#1e5aa8','#fff',400,90),.9,.2,-18.8,FY+1.62,4.18,0,true);ob(-19.0,3.8,-18.6,4.2)}
// ================= 흡연장 (서쪽 잔디 x -64.5~-60.5, z 28.65~30.35 — 복지관 2층 밑이던 자리에서 옮김) =================
{const X0=-64.5,X1=-60.5,Z0=28.65,Z1=30.35;BX(X0,0,Z0,X1,.1,Z1,F.pad);BX(X1,0,29.0,-53.5,.056,30.0,F.pad);/* 진입로 쪽 포장 길 */[[X0,Z0,X1,Z0+.1],[X0,Z1-.1,X1,Z1],[X0,Z0,X0+.1,Z1],[X1-.1,Z0,X1,Z1]].forEach(r=>BX(r[0],.1,r[1],r[2],.106,r[3],M.lineY));
 [[X0+.3,Z0+.15],[X1-.3,Z0+.15],[X0+.3,Z1-.15],[X1-.3,Z1-.15]].forEach(([x,z])=>{B(.08,2.35,.08,M.dark,x,1.27,z);ob(x-.05,z-.05,x+.05,z+.05)});
 plane(3.6,1.9,M.polyT,-62.5,2.47,29.5,ROOT,0,-PI/2+.06);B(3.6,.1,.08,M.dark,-62.5,2.42,Z1-.15);B(3.6,.1,.08,M.dark,-62.5,2.52,Z0+.15);
 plane(1.5,1.7,M.polyT,X0+.3,1.25,29.5,ROOT,PI/2);plane(3.3,1.7,M.polyT,-62.5,1.25,Z1-.15,ROOT,0);ob(X0+.25,Z0+.1,X0+.35,Z1-.1);ob(X0+.3,Z1-.2,X1-.3,Z1-.1);
 bench(X0+.6,29.5,PI/2,1.4);ob(X0+.42,28.8,X0+.78,30.2);
 C(.2,.2,.8,std('#9aa3aa',.3,.7),-62.5,.5,29.5,ROOT,14);C(.21,.21,.03,std('#d8c9a0',.9),-62.5,.92,29.5,ROOT,14);C(.21,.18,.06,M.dark,-62.5,.13,29.5,ROOT,14);ob(-38.8,29.3,-38.4,29.7);
 const smk=signMat('smoke',360,120,(g,W,H)=>{g.fillStyle='#1d6d3b';rr(g,2,2,W-4,H-4,10);g.fill();g.fillStyle='#fff';g.fillRect(30,58,70,12);g.fillStyle='#f2994a';g.fillRect(100,58,14,12);g.strokeStyle='#ddd';g.lineWidth=4;g.beginPath();g.moveTo(108,50);g.quadraticCurveTo(98,36,112,24);g.stroke();txt(g,'흡연구역',232,62,52,'#fff',900)});
 signBoard(smk,1.4,.46,-62.5,2.15,Z1-.13,0,true);
 C(.12,.1,.28,M.red,X1-.25,.25,Z1-.3,ROOT,10);
 /* 2026-12-10 흡연장 가는 길(폭 1.8 m, 3명 폭 규칙): 주차장 보행로 서쪽 끝(-42,24) → 주차 통로·진입로는 횡단보도로 건넘 → 서쪽 잔디 포장 길 → 남쪽으로 꺾어 흡연장 앞 */
 BX(-55.4,0,23.3,-51.4,.056,25.1,F.pad);BX(-55.4,0,25.1,-53.6,.056,30.35,F.pad);BX(-60.5,0,28.55,-53.6,.057,30.35,F.pad);
 for(let x=-51.2;x<-42.2;x+=.8)BX(x,.05,23.4,x+.45,.056,25.0,M.line)}
// ================= 주차장 확장 + 자전거 보관대 =================
{// 사무동 주차장(QA): 진입로 + 주차면 + 통로 + 보행로. 옛 주차줄(출입동 앞)은 지움
 BX(-51.4,0,14.0,-46.6,.05,47.0,F.asph);BX(-46.6,0,-2.0,-33.4,.05,24.8,F.asph);
 BX(-51.45,.05,14.0,-51.35,.056,46.9,M.line);// 진입로 가장자리선
 {const ym=M.lineY;for(let z=15.0;z<46.6;z+=3)BX(-49.06,.05,z,-48.94,.056,z+1.6,ym)}// 진입로 가운데 노란 점선
 const blue=std('#1f5fbf',.8),PZ=FAC.parking.spaces;
 [19.1,16.6,14.1,11.6,9.1,6.6,4.1,1.6,-0.9].forEach(z=>BX(-38.6,.05,z-.06,-33.75,.056,z+.06,M.line));BX(-38.6,.05,20.24,-33.75,.056,20.36,M.line);BX(-38.6,.05,23.54,-33.75,.056,23.66,M.line);
 BX(-38.66,.05,-.9,-38.54,.056,23.66,M.line);// 주차면 앞 끝선
 BX(-38.6,.05,20.36,-33.75,.054,23.54,blue);{const g=G(-36.2,21.95,-PI/2);plane(2.3,4.0,signMat('accP',256,420,(g,W,H)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(10,10,W-20,H-20);g.fillStyle='#fff';g.beginPath();g.arc(128,120,18,0,7);g.fill();g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(122,148);g.lineTo(118,220);g.lineTo(178,220);g.lineTo(196,268);g.moveTo(120,180);g.lineTo(166,180);g.stroke();g.lineWidth=12;g.beginPath();g.arc(118,250,46,.3,4.9);g.stroke()},false),0,.058,0,g,0,-PI/2)}
 {const hm=signMat('accHatch',256,64,(g,W,H)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=7;for(let x=-H;x<W+H;x+=22){g.beginPath();g.moveTo(x,H);g.lineTo(x+H,0);g.stroke()}},false);const g=G(-36.2,19.7,-PI/2);plane(4.8,1.1,hm,0,.057,0,g,0,-PI/2)}// 장애인 주차 옆 승하차 구역(빗금)
 PZ.forEach(sp=>{const z=sp.p.z;BX(-35.05,.05,z-.75,-34.9,.17,z+.75,M.yellow);BX(-35.05,.17,z-.5,-34.9,.172,z-.3,M.black);BX(-35.05,.17,z+.3,-34.9,.172,z+.5,M.black)});// 바퀴멈춤
 {const vm=signMat('visP',256,96,(g,W,H)=>{g.clearRect(0,0,W,H);txt(g,'방문',W/2,H/2,64,'#f4f4ee',900)});vm.transparent=true;PZ.filter(s=>s.visitor).forEach(sp=>{const g=G(-38.0,sp.p.z,-PI/2);plane(1.6,.6,vm,0,.058,0,g,0,-PI/2)})}
 // 보행로(녹색): 주차면 앞 → 사무동 북쪽 보도 → 사무동 문 앞 통로
 const gw=std('#3e9d5c',.85);BX(-39.6,.05,-.9,-38.66,.058,23.7,gw);BX(-42.0,.05,23.7,-41.6,.058,24.8,F.pad);BX(-39.6,.05,23.7,-33.4,.058,24.8,F.pad);/* 주차장 통로를 건너는 곳(x -41.6~-39.6)은 포장 없이 아스팔트 위에 횡단보도만 */BX(-33.85,0,23.45,-31.05,.05,30.2,F.pad);
 for(let x=-41.6;x<-39.9;x+=.8)BX(x,.05,23.75,x+.45,.056,24.75,M.line);/* 아스팔트 위만(녹색 보행로 x -39.6~ 위에는 안 칠함) */// 통로 건너는 횡단보도
 // 표지: 진입로 입구 'P 사무동 주차장', 장애인 주차 표지판, 서행
 {const pm=signMat('pSign',360,240,(g,W,H)=>{g.fillStyle='#1f5fbf';rr(g,4,4,W-8,H-8,18);g.fill();g.fillStyle='#fff';g.font='900 150px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P',80,H/2+8);txt(g,'사무동',230,84,52,'#fff',900);txt(g,'주차장',230,156,52,'#fff',900)});
  C(.05,.05,2.6,M.grey,-52.7,1.3,45.6,ROOT,8);signBoard(pm,1.1,.73,-52.7,2.35,45.66,0,true);ob(-52.8,45.5,-52.6,45.7)/* 나가는 차로(x -50.4)와 떨어지게 서쪽으로 */}
 {const am=signMat('accSign',200,240,(g,W,H)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.beginPath();g.arc(100,62,15,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(96,86);g.lineTo(92,142);g.lineTo(140,142);g.lineTo(154,182);g.moveTo(94,112);g.lineTo(130,112);g.stroke();g.lineWidth=10;g.beginPath();g.arc(92,166,36,.3,4.9);g.stroke();txt(g,'장애인 전용',100,222,30,'#fff',900)});
  C(.04,.04,2.1,M.grey,-33.55,1.05,21.95,ROOT,8);signBoard(am,.5,.6,-33.62,1.8,21.95,-PI/2);ob(-33.65,21.85,-33.45,22.05)}
 // 자전거 보관대(2026-12 복지 신관 옆 보행로 내느라 동쪽으로 2 m 옮김)(보행자 출입문 옆 잔디, 차 다니는 길에서 떨어짐 — QA: 옛 자리 x -7.35~-5.6은 정문 진입로·주방 작업마당 옆이라 차 경로와 겹침)
 BX(-11.65,0,41.8,-9.9,.08,45.6,F.pad);
 BX(-11.8,0,41.8,-11.65,.08,45.6,F.pad);/* 보행로와 틈 메움 */for(let k=0;k<5;k++){const z=42.2+k*.75;add(geo('rackU',()=>new THREE.TorusGeometry(.32,.025,6,12,PI)),M.steel,-10.6,.08,z,ROOT,0)}/* 자전거는 동서 방향(칸 0.75m) — 옛 남북 방향은 서로 겹쳤음 */
 const bike=(z,col)=>{const g=G(-10.75,z,0);const wm=geo('bw',()=>new THREE.TorusGeometry(.33,.03,6,16));[-.52,.52].forEach(x=>{add(wm,M.rubber,x,.42,0,g)});const fm=std(col,.4,.4);
  [[-.52,.42,-.05,.75],[-.05,.75,.42,.72],[-.05,.75,0,.4],[0,.4,-.52,.42],[0,.4,.45,.72],[.45,.72,.52,.42]].forEach(([x0,y0,x1,y1])=>{const L=Math.hypot(x1-x0,y1-y0);const c=add(geo('bt'+L.toFixed(2),()=>new THREE.CylinderGeometry(.018,.018,L,5)),fm,(x0+x1)/2,(y0+y1)/2,0,g);c.rotation.z=Math.atan2(x0-x1,y1-y0)});
  B(.2,.04,.08,M.black,-.08,.8,0,g);B(.04,.04,.5,M.black,.45,.92,0,g)};
 /* 2-b2(2026-12-10): 2동 인원이 늘어 자전거 출퇴근 6명 > 3칸 → 세워 두던 장식 자전거 2대를 치우고 5칸 모두 출퇴근자 자리(commute.js) — 그래도 1명 모자라면 그날은 버스 */{const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};FAC.parking.bikeSlots=[44.45,45.2,42.95,42.2,43.7].map(z=>({p:P(-10.75,z,PI/2),stand:P(-12.35,z,PI/2),used:null}))}ob(-11.55,41.85,-10,45.55);
 [[-11.6,41.85],[-11.6,45.55]].forEach(([x,z])=>C(.035,.035,2.1,M.grey,x,1.1,z,ROOT,6));plane(1.9,4.0,M.poly,-10.75,2.15,43.7,ROOT,0,-PI/2+.12)}
// 보행자 출입문(버스 정류장 옆) — 울타리 가로대·기둥 하나를 바꾸고 문을 냄 + 녹색 보행로
{const rail=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===36&&Math.abs(o.position.x+24)<.05&&Math.abs(o.position.z-46)<.05);if(rail)rail.visible=false;
 const post=scene.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'&&Math.abs(o.position.x+15)<.05&&Math.abs(o.position.z-46)<.05);if(post)post.visible=false;
 const rm=std('#7d8a96',.5,.4);BX(-42,1.675,45.975,-16.5,1.725,46.025,rm);BX(-13.5,1.675,45.975,-6,1.725,46.025,rm);/* 보행자 출입문 3.0m(출근 13명이 한 번에) */
 [-16.5,-13.5].forEach(x=>{B(.12,2.1,.12,M.grey,x,1.05,46);ob(x-.08,45.9,x+.08,46.1)});B(3.1,.12,.12,M.grey,-15.0,2.15,46);
 const gl=G(-16.4,46,0);for(let k=0;k<5;k++)B(.03,1.1,.03,rm,.08+k*.2,.65,0,gl);B(.9,.04,.04,rm,.45,1.15,0,gl);B(.9,.04,.04,rm,.45,.2,0,gl);gl.rotation.y=-1.35;
 signBoard(plateSign('보행자 출입문','#1d6d3b','#fff',320,90),1.1,.3,-15.0,2.45,46.0,0,true);
 BX(-14.55,.05,35.4,-12.45,.066,45.6,F.pave)}/* 복지 신관 동쪽 보행로(옛 x -16.2~-13.8 자리는 신관) *//* 출입동 앞 ~ 보행자 출입문: 보도블록 포장 길(잔디·보행로에는 횡단보도 줄무늬 안 칠함 — 줄무늬는 차도 횡단보도에만, roadx.js) */
// ================= 길·보행로 잇기 — 잔디 위에 떨어져 있던 건물마다 포장 길(차는 차로, 사람은 보행로) + 직원 주차장(사무동 주차장 북쪽 연장) =================
{const pv=F.pad,P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};
 BX(-33.7,0,35.3,-31.05,.056,44.0,pv);// ① 사무동·복지 신관 사이 보도(옛 출입동 정문 앞 보도 자리는 복지 신관 — 출입동 로비와 신관 1층이 바로 이어짐)
 BX(-33.7,0,30.2,-31.2,.056,35.3,pv);// ② 사무동·출입동 사이 보도(주차장 보행로 → 출입동 정문)
 BX(-36.6,0,44.0,-31.05,.056,45.6,pv);// ③ 보도 → 흡연장(사무동 화장실동 남쪽)
 BX(-16.5,0,45.6,-13.5,.056,46.2,pv);// ④ 보행자 출입문 문턱(바깥 보도는 roadx.js 북쪽 보도)
 BX(-104,0,46.2,-51.4,.052,47.0,pv);BX(-46.6,0,46.2,-31.0,.052,47.0,pv);// ⑧ 서쪽 지도 끝 ~ 북쪽 보도: 걸어서 출퇴근하는 사람(시내버스 내려 걸어옴)·경비 교대가 다니는 큰길 보도(사무동 주차장 진입로에서 끊김)
 BX(5.0,0,23.6,5.53,.05,35.6,pv);// ⑤ 휴게실 옆문 ~ 정문 진입로 틈
 BX(5.0,0,40.0,12.0,.056,45.8,pv);// ⑥ 경비실 앞마당(진입로 ~ 경비실 문 ~ 입출고 진입로)
 BX(39.37,0,31.6,41.45,.1,32.4,F.pave);BX(33.0,0,24.0,33.3,.05,31.6,F.asph);// ⑦ 복지동 남쪽 보행로 ~ 소방차 전용구역, 입출고 마당 ~ 분리수거장
 // 직원 주차장: 사무동 주차장 통로를 북쪽으로 연장(z -24.4~-2) + 동쪽 줄 9칸(2.5m, 후면주차 — 바퀴멈춤은 기존 칸과 같은 자리)
 BX(-46.6,0,-24.4,-33.4,.05,-2.0,F.asph);BX(-51.4,0,8.5,-46.6,.05,14.0,F.asph);/* 진입로를 남쪽으로 조금 이어 사무직 칸(z 10~18)에서 곧장 서쪽으로 나가게 */
 const EZ=[];for(let k=0;k<9;k++)EZ.push(-2.15-k*2.5);
 EZ.forEach(z=>{BX(-38.6,.05,z-1.31,-33.75,.056,z-1.19,M.line);BX(-35.05,.05,z-.75,-34.9,.17,z+.75,M.yellow);BX(-35.05,.17,z-.5,-34.9,.172,z-.3,M.black);BX(-35.05,.17,z+.3,-34.9,.172,z+.5,M.black)});
 BX(-38.66,.05,-23.4,-38.54,.056,-.9,M.line);BX(-39.6,.05,-23.7,-38.66,.058,-.9,std('#3e9d5c',.85));
 {const em=signMat('empP',256,96,(g,W,H)=>{g.clearRect(0,0,W,H);txt(g,'직원',W/2,H/2,64,'#f4f4ee',900)});em.transparent=true;EZ.forEach(z=>{const g=G(-37.6,z,-PI/2);plane(1.6,.6,em,0,.058,0,g,0,-PI/2)})}
 // 직원 차 칸 목록(commute.js): 사무동 가까운 쪽 일반 2칸 → 연장 9칸. p=차 가운데(차 머리 -x, 후면주차), walk=내리는 자리(보행로)
 const PZ=FAC.parking.spaces;FAC.parking.emp=[PZ[3],PZ[2]].map(s=>({z:s.p.z})).concat(EZ.map(z=>({z,ext:true}))).map(o=>({z:o.z,ext:!!o.ext,p:P(-35.95,o.z,-PI/2),walk:P(-39.1,o.z+.7),car:null}));
 FAC.parking.empRoute=[P(-39.1,23.2),P(-38.3,24.25),P(-33.3,24.25),P(-32.3,25.9)];// 차 → 보행로 → 출입동 서쪽 직원 출입문(출입카드 리더기) 앞
 FAC.annex.westDoor=P(-31,25.9);FAC.annex.westOut=P(-32.3,25.9);FAC.annex.westIn=P(-30.2,25.9);
 FAC.parking.bikeRoute=[P(-13.6,38.8),P(-13.6,40.6),P(-13.5,44.2)];// 복지 신관 옆문 쪽 보행로 → 보행자 출입문 안쪽
}
// 사무직 차 4대(index.html PARKED)를 아래 주차줄로 옮기고, 사무직 사람이 타고 내리는 자리(w.car)도 같이 옮김 — 원래 자리는 출입동이 됨
function moveCars(){const PK=S.PARKED||[];const OFFS=FAC.parking.spaces.filter(s=>s.office).reverse();const map=new Map();PK.forEach((g,i)=>{const sp=OFFS[i];if(!sp||g.userData.facMoved)return;map.set(g,sp);g.userData.oldX=g.position.x;g.position.set(sp.p.x,0,sp.p.z);g.rotation.y=sp.p.f;g.userData.facMoved=true;sp.car=g;sp.used=true});
 // 사무직 사람: 원래 차(w.car 기준 가장 가까운 옛 차)의 새 칸 보행로 자리에서 타고 내림
 (S.OFF||[]).forEach(w=>{if(!w.car||w._facCar)return;let best=null,bd=1e9;for(const [g,sp] of map){const d=Math.abs((g.userData.oldX||0)-(w.car.x-1.6));if(d<bd){bd=d;best=sp}}if(!best)return;w.car.copy(best.walk);w._facCar=true})}
FAC.parking.spaces.forEach(s=>{if(s.office)ob(-38.55,s.p.z-.95,-33.8,s.p.z+.95)});// 사무직 차 자리(항상 차 있음)
FAC.moveCars=moveCars;

// ================= 공장 안 비상설비 =================
// AED(뒷벽)
aed(3.0,-22.62,0);
// 비상샤워기·세안기 + 녹색 바닥 표시
{const x=7.4,z=-21.9;BX(x-.8,FY+.002,z-.55,x+.8,FY+.008,z+1.05,std('#2e9d4f',.8));BX(x-.7,FY+.008,z-.45,x+.7,FY+.01,z+.95,std('#e9f3ea',.8));BX(x-.62,FY+.01,z-.37,x+.62,FY+.012,z+.87,std('#2e9d4f',.8));
 const g=G(x,z,0);const ym=std('#f2c230',.45,.2),gm=std('#2e7d32',.5);C(.04,.04,2.3,ym,0,FY+1.15,0,g,8);C(.18,.18,.03,FY>0?gm:gm,0,FY+.01,0,g,14);
 B(.04,.04,.45,ym,0,FY+2.3,.22,g);C(.16,.22,.12,gm,0,FY+2.22,.42,g,14);C(.012,.012,.6,M.chrome,.08,FY+1.95,.42,g,6);B(.06,.04,.04,gm,.08,FY+1.64,.42,g);
 B(.04,.04,.32,ym,0,FY+1.0,.16,g);C(.14,.09,.1,gm,0,FY+1.05,.34,g,14);B(.22,.04,.04,ym,.13,FY+1.0,.34,g);ob(x-.2,z-.2,x+.2,z+.55);
 signBoard(signMat('eyew',300,110,(c,W,H)=>{c.fillStyle='#16a34a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.beginPath();c.arc(48,30,10,0,7);c.fill();c.fillRect(42,44,12,36);for(let k=0;k<5;k++)c.fillRect(30+k*8,10,3,12);txt(c,'비상샤워기',178,36,30,'#fff',900);txt(c,'세안기',178,78,30,'#fff',900)}),.9,.34,x,FY+2.3,-22.74,0)}
// 공장 바닥 보행통로(녹색) → 복지동 통로
{const gm=std('#3e9d5c',.8);BX(-25.3,.14,20.2,-22.9,.18,22.8,gm);BX(-17.9,.14,20.2,-15.5,.18,22.8,gm);/* 2.4m */BX(30.0,.14,-10.8,31.6,.18,12.95,gm);/* 설비보전실 구역(파란 선 z 13.2~, maintenance.js) 앞에서 끝남 — 구역과 겹치지 않게 */BX(31.6,.14,-10.8,32.8,.18,-9.2,gm);BX(31.6,.14,6.8,32.8,.18,8.4,gm)}
// 공장 입구 안쪽 AED는 뒷벽 1대 + 복지동 복도 1대

// ================= 합치기(재질별) =================
const VC={};function mergeStatic(root){root.updateMatrixWorld(true);const bk=new Map();const keep=[];root.traverse(o=>{if(o.userData&&o.userData.noMerge)keep.push(o)});keep.forEach(o=>{scene.attach(o);FAC.dyn[o.userData.noMerge]=o});const v=new THREE.Vector3(),sc=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(v);o.getWorldScale(sc);const big=Math.max(s.x*sc.x,s.y*sc.y,s.z*sc.z)>=.5&&!o.material.transparent&&!o.userData.noShadow;
  const mt=o.material;let k=mt.uuid,m=mt;
  // 무늬 없는 불투명 재질은 색을 꼭짓점에 넣고 거칠기·금속값이 비슷한 것끼리 하나로 합침(그리기 횟수 줄이기)
  if(!mt.map&&!mt.transparent&&!mt.emissiveMap&&mt.isMeshStandardMaterial&&!mt.flatShading){const rq=Math.round(mt.roughness*5)/5,mq=mt.metalness>=.4?1:0;k='vc'+rq+'_'+mq;if(!VC[k]){VC[k]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rq,metalness:mq?.72:0});if(mq){VC[k].envMap=ENV;VC[k].envMapIntensity=.9}}m=VC[k]}
  if(!bk.has(k))bk.set(k,{m,sh:false,list:[]});const e=bk.get(k);if(big)e.sh=true;e.list.push(o)});
 const out=new THREE.Group();out.name='facilities';
 bk.forEach(({m,sh,list})=>{let n=0;const gs=list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),vc=!!m.vertexColors,CO=vc?new Float32Array(n*3):null;let i=0;
  gs.forEach((g,gi)=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,i*3);if(g.attributes.normal)N.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);if(vc){const col=list[gi].material.color;for(let q=0;q<c;q++){CO[(i+q)*3]=col.r;CO[(i+q)*3+1]=col.g;CO[(i+q)*3+2]=col.b}}i+=c;g.dispose()});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));if(vc)bg.setAttribute('color',new THREE.BufferAttribute(CO,3));bg.computeBoundingSphere();bg.computeBoundingBox();
  const me=new THREE.Mesh(bg,m);me.castShadow=sh;me.receiveShadow=!m.transparent;me.matrixAutoUpdate=false;out.add(me)});
 scene.add(out);return out}
FAC.dyn={};const OUT=mergeStatic(ROOT);FAC.group=OUT;FAC.doors=DOORS;FAC.SIGN=SIGN;
// 다른 파일(officewc.js 사무동 화장실 등)이 같은 모양으로 짓도록 도구 꺼내 둠
FAC.kit={ROOT,FY,M,F,WT,std,tex,txt,rr,BX,B,C,G,RB,plane,ob,wall,wallGaps,frame,door,toilet,urinal,urinalDiv,sinkRow,stalls,signMat,wcSign,plateSign,signBoard,person,ext,mergeStatic};

// ================= 길찾기 격자에 벽·물건 넣기 =================
// 복지동 영역(x 32.4~41.6, z -23.6~23.6)은 다시 계산(원래 동쪽 벽 대신 통로 있는 벽), 나머지는 막기만 함
const GX0=window.NAVG.GX0,GZ0=-27,CS=.5,INF=.35;
// 다시 계산하는 영역: 동쪽 복지동, 출입동(원래 남쪽 벽·사무직 주차줄 자리), 보행자 출입문
const REGS=[[32.4,-23.6,41.6,23.6],[-32.2,22.3,-8.2,36.6]];const KEEP=[[-34,-23.4,34,-22.6],[24,22.6,26.6,23.4],[28.6,22.6,33,23.4]];/* 작업용 출입문 x 26.6~28.6(index.html JACKRULE, 2026-12-10 바) */const GATE=[-16.35,45.4,-13.65,46.6];FAC.REGS=REGS;FAC.KEEP=KEEP;
function stamp(){const g=S.gridP;if(!g)return false;const GW=window.NAVG.GW,GH=g.length/GW|0;
 const set=(r,val)=>{const i0=Math.max(0,Math.ceil((r[0]-INF-GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-GZ0)/CS+1e-6));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=val}};
 const clr=R=>{for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+i*CS,z=GZ0+j*CS;if(x>=R[0]&&x<=R[2]&&z>=R[1]&&z<=R[3])g[j*GW+i]=0}};
 REGS.forEach(clr);KEEP.forEach(r=>set(r,1));clr(GATE);OBS.forEach(r=>set(r,1));moveCars();FAC.navReady=true;return true}
if(!stamp()){const iv=setInterval(()=>{if(stamp())clearInterval(iv)},16)}
FAC.obstacles=OBS;
})();
