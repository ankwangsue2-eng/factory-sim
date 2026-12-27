// AN’S  eye40_B   |   주소에 ?eye40b=0 을 붙여 다시 열면 이전 모습으로 돌아간다.
// 번호는 고친 벽면이나 집기를 기준으로 매긴다. 같은 집기의 세부 장식은 한 번 센다.
// 001–003  B5·B4·B3 서쪽 긴 의자 위 풍경화, 액자와 조명
// 004–006  세 층 서쪽 쉼터 맞은편 벽의 층 안내
// 007–009  세 층 동쪽 직원 출입문 옆 표지
// 010–012  세 층 남서 로비 벤치 표지
// 013–015  세 층 남동 로비 벤치 표지
// 016–024  세 층 서쪽·남서·남동 휴지통 각각의 일반·재활용 표식
// 025–048  세 층 주차 정산기 각 8대의 숫자판과 테두리
// 049–054  B2 정산기 6대의 화면
// 055–056  B2 서쪽 쉼터 좌석 위 그림과 맞은편 안내
// 057–058  B2 발렛 접수창과 열쇠 보관창의 눈높이 위 번호
// 059      B2 음료대 위아래 선반의 뒤판·지지대·병·찻잔·차림표
// 060–061  B2 긴 탁자 두 곳의 충전 자리 표시
// 062–065  B2 소파 탁자 네 곳의 책 표지와 화병 입구
// 066–125  B1 과일·채소 매대 60곳의 품명·단위·가격
// 126–175  B1 냉장 매대 50곳의 품명·단위·가격
// 176–192  B1 계산대 1~17번의 합계 화면 가림 해소, 현금 수납기와 앞판
// 193–200  B1 중앙 통로 양쪽 식료품 선반 뒤칸의 마감판 8곳과 품목 표지
// 201      B1 냉장 진열장 73번의 생강차 빈칸·상자 앞턱과 가격표
// 202      B1 와인 계산대 위 선물용 종이 쇼핑백
// 203–214  B1 냉장 진열장 66~72·74~78번. 73번과 합쳐 가격표 145장
// AN'S · 지하 손님 시점. 같은 층의 인쇄물과 입체 마감을 한 장에 모은다.
// 모든 치수와 위치는 m. +x 동, +z 남. 원래 집기의 외곽과 통로는 유지한다.
;((g)=>{
'use strict'
function mount(T,scene,floor,labels,unit,walls,view){
 const W=1024,H=512,canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d',{alpha:false})
 const ink='#203d3c',paper='#faf4e7',gold='#d4ad72',bronze='#876645'
 const P=[],UV=[],C=[],I=[],cache=new Map()
 const tags=[]
 let tag=0
 let X=0,Z=0,nx=0,nz=1
 function face(x,z,a,b){X=x;Z=z;nx=a;nz=b;tag=0}
 const p=(u,y,v)=>[X+nz*u+nx*v,y,Z-nx*u+nz*v]
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function word(s,x,y,size,col,weight=700,align='left',width=900){
  c.fillStyle=col;c.textBaseline='middle';c.textAlign=align
  c.font=weight+' '+size+'px Pretendard, "Noto Sans CJK KR", sans-serif'
  c.fillText(s,x,y,width)
 }
 const white=[0,0,18,18]
 rect(0,0,W,H,'#ffffff')
 function quad(a,b,d,e,col,area=white,k=1){
  const i=P.length/3
  let rgb=cache.get(col)
  if(!rgb){rgb=new T.Color(col).convertSRGBToLinear();cache.set(col,rgb)}
  for(const v of [a,b,d,e]){tags.push(tag);P.push(...v);C.push(rgb.r*k,rgb.g*k,rgb.b*k)}
  const [x,y,w,h]=area,u=(x+.5)/W,s=(x+w-.5)/W,v=1-(y+h-.5)/H,t=1-(y+.5)/H
  UV.push(u,v,s,v,s,t,u,t);I.push(i,i+1,i+2)
  if(d.some((x,j)=>x!==e[j]))I.push(i,i+2,i+3)
 }
 function panel(u,y,v,w,h,area,col=0xffffff){
  quad(p(u-w/2,y-h/2,v),p(u+w/2,y-h/2,v),p(u+w/2,y+h/2,v),p(u-w/2,y+h/2,v),col,area)
 }
 function box(u,y,v,w,h,d,col,area){
  const a=u-w/2,b=u+w/2,z=v-d/2,t=v+d/2,j=y+h
  quad(p(a,y,t),p(b,y,t),p(b,j,t),p(a,j,t),area?0xffffff:col,area)
  quad(p(b,y,z),p(a,y,z),p(a,j,z),p(b,j,z),col,white,.63)
  quad(p(b,y,t),p(b,y,z),p(b,j,z),p(b,j,t),col,white,.78)
  quad(p(a,y,z),p(a,y,t),p(a,j,t),p(a,j,z),col,white,.69)
  quad(p(a,j,t),p(b,j,t),p(b,j,z),p(a,j,z),col,white,1.12)
  quad(p(a,y,z),p(b,y,z),p(b,y,t),p(a,y,t),col,white,.49)
 }
 const colors={
  B5:['#594762','#e4ceaa','#d78e62','#b67d73','#91616c','#6d5167','#43394e'],
  B4:['#884d38','#efddba','#c98240','#d9a376','#bd7350','#944b35','#633e39'],
  B3:['#436048','#ebdfc8','#d08f44','#aac2a2','#87a481','#527957','#2f5142'],
  B2:['#48392a','#ddc4a4','#b76a45','#bd9975','#ab775a','#765444','#493b36']
 }[floor]
 function hills(y0=8,h=202){
  const r=[386,y0,628,h],a=colors
  c.save();c.translate(r[0],r[1]);c.scale(1,h/202);c.beginPath();c.rect(0,0,628,202);c.clip()
  const sky=c.createLinearGradient(0,0,0,202)
  sky.addColorStop(0,a[1]);sky.addColorStop(.63,'#fff4dc')
  c.fillStyle=sky;c.fillRect(0,0,628,202)
  c.fillStyle=a[2];c.beginPath();c.arc(floor==='B3'?192:426,66,37,0,7);c.fill()
  for(let i=0;i<4;i++){
   const s=Number(floor[1])
   c.beginPath();c.moveTo(-1,205)
   for(let x=0;x<632;x+=2){
    const t=x/95+i*1.69+s*.7
    c.lineTo(x,86+32*i+28*Math.sin(t)+11*Math.cos(t*2.74)+2*Math.sin(x*.08+i)+Math.sin(x*.21))
   }
   c.lineTo(632,205);c.closePath();c.fillStyle=a[3+i];c.fill()
   c.lineWidth=1.7;c.strokeStyle='rgba(255,233,191,.68)';c.stroke()
  }
  for(let i=0;i<3;i++){
   const x=303+22*i,y=[58,43,50][i]
   c.strokeStyle=a[6];c.lineWidth=2.4;c.beginPath()
   c.moveTo(x-8,y-3);c.quadraticCurveTo(x-2,y-3,x,y);c.quadraticCurveTo(x+4,y-6,x+10,y-5);c.stroke()
  }
  c.restore()
  return r
 }
 function frame(u,y,w,h,image){
  box(u,y-h*.5, .008,w,h,.016,bronze)
  box(u,y-h*.5+.015,.019,w-.03,h-.03,.006,gold)
  box(u,y-h*.5+.025,.024,w-.05,h-.05,.004,paper)
  panel(u,y,.0275,w-.116,h-.116,image)
 }
 function plaque(text,code,x,y,w,h){
  const r=[x,y,w,h]
  rect(...r,colors[0]);rect(x,y,5,h,gold)
  word(code,x+w*.175,y+h*.53,h*.57,'#ffebc4',800,'center',w*.25)
  rect(x+w*.34,y+h*.19,2,h*.62,gold)
  word(text,x+w*.665,y+h*.52,h*.368,paper,740,'center',w*.58)
  return r
 }
 function payScreen(){
  const image=[24,8,352,256],night='#172e3b'
  rect(...image,night)
  rect(24,8,352,43,'#214755')
  rect(24,8,5,43,gold)
  word("AN’S",40,31,23,paper,800)
  word('주차 정산',116,31,18,'#f1d7ad',600)
  word(floor,362,31,22,paper,800,'right')
  word('차량번호 뒤 4자리를 입력해 주세요',200,73,19,paper,650,'center',324)
  for(let a=0;a<4;a++){
   rect(106+49*a,94,41,27,'#35505d')
   rect(116+49*a,113,21,2,'#9fb7be')
  }
  for(let i=0;i<10;i++){
   const x=38+i%5*66,y=132+Math.floor(i/5)*42
   rect(x,y,60,37,'#f3eee5')
   word(String((i+1)%10),x+30,y+20,24,night,700,'center')
  }
  rect(38,220,126,33,'#3a5460');rect(170,220,192,33,'#deb881')
  word('다시 입력',101,238,16,paper,600,'center')
  word('차량 조회',266,238,18,night,800,'center')
  return image
 }
 function station(q,screen){
  face(q.x,q.z,q.nx,q.nz)
  // 좌표 원점은 위쪽 안내 글자. 화면과 본체에는 각기 다른 앞면이 있다.
  // facility_up의 유리 앞면(본체 +150.5 mm)에 붙인 화면과 황동 테두리.
  box(0,1.258,.0195,.441,.329,.004,'#967449',screen)
  for(const s of [-1,1]){
   box(0,1.4175+s*.17,.013,.463,.01,.026,bronze)
   box(s*.226,1.258,.013,.011,.329,.026,gold)
  }
 }
 function vessel(u,y,v,profile,shade,n=12){
  const point=(i,[h,r])=>p(u+r*Math.sin(i*2*Math.PI/n),y+h,v+r*Math.cos(i*2*Math.PI/n))
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   for(let i=0;i<n;i++){
    const k=a[0]===b[0]?1.06:.78+.25*Math.cos(2*Math.PI*(i+.5)/n+.45)
    quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),shade,white,k)
   }
  }
 }
 function top(u,y,v,w,d,img){
  quad(p(u-w/2,y,v+d/2),p(u+w/2,y,v+d/2),p(u+w/2,y,v-d/2),p(u-w/2,y,v-d/2),0xffffff,img)
 }
 function valet(){
  // 원래 충전대 2개. 상판 표식만 교체한다.
  const pad=[792,16,180,216]
  rect(...pad,'#514435');rect(797,21,170,206,'#efe2c6')
  c.lineWidth=3;c.strokeStyle='#977442'
  for(const r of [46,52]){c.beginPath();c.arc(882,102,r,0,Math.PI*2);c.stroke()}
  c.beginPath();for(const [x,y]of [[894,64],[855,109],[880,109],[871,141],[907,96],[886,96]])c.lineTo(x,y)
  c.closePath();c.fillStyle='#8b5d2b';c.fill()
  word('무선 충전',882,188,24,'#554431',800,'center')
  for(const z of [-16,-20]){
   face(318.85,z,0,1)
   for(let i=0;i<4;i++)top(-1.05+.7*i,.754,0,.203,.243,pad)
  }
  const covers=['도시 산책','공간과 빛'].map((title,j)=>{
   const x=24+j*176,r=[x,288,166,140],t=j?'#533c34':'#254740'
   rect(...r,t);rect(x+10,288,2,140,gold)
   rect(x+23,303,130,73,j?'#dfa06d':'#83ada6')
   c.fillStyle='#ffe3ad';c.beginPath();c.arc(x+104,327,16,0,Math.PI*2);c.fill()
   for(let k=0;k<6;k++){
    const h=[33,45,21,39,28,17][j?5-k:k]
    rect(x+23+22*k,376-h,20,h,k%2?t:paper)
   }
   word(title,x+88,403,21,paper,700,'center')
   return r
  })
  for(let i=0;i<4;i++){
   face(i%2?310.9:306.5,i<2?-30:-25.5,0,-1)
   top(.05,.432,.01,.258,.218,covers[(i%2)^(i>>1)])
   box(.176,.38,.01,.012,.05,.221,'#604937')
   vessel(-.25,.5,0,[[0,.065],[.016,.063],[.016,.044],[0,.044]],gold)
   vessel(-.25,.5,0,[[.002,.044],[.002,0]],'#4b3b2c')
  }
  // 웰컴 바. 병이 한 줄뿐인 아래 선반과 비어 있던 위 선반.
  face(321,-25.15,-1,0)
  // 금속 선반과 카운터 사이를 막아, 뒤 벽을 낮춰 보는 각도에도 선반이 이어진다.
  for(const [y,h] of [[.97,.78],[1.79,.36],[2.19,.34]]){
   box(0,y,.084,4.28,h,.008,'#744f3a')
   for(let j=-10;j<=10;j++)box(.202*j,y,.089,.007,h,.002,'#57392a')
  }
  for(const s of [-1,1])box(s*2.167,.97,.19,.034,1.58,.244,'#664a35')
  box(0,2.53,.19,4.3,.03,.244,'#57392a')
  for(const y of [1.742,2.142,2.522])box(0,y,.286,4.27,.008,.021,'#ffe4ae')
  const porcelain=['#f8eddf','#7c9b91','#f0d7b6'],bottle=['#356758','#c3783e','#704a34']
  for(let i=0;i<12;i++){
   const u=-2.02+i*.36
   if(i===5||i===6)continue
   const h=i%3===1?.225:.26
   vessel(u,2.19,.18,[[0,.059],[.015,.062],[h-.085,.062],[h-.043,.026],[h,.026],[h,0]],bottle[i%3])
   vessel(u,2.19,.18,[[.052,.063],[.137,.063]],paper)
   vessel(u,2.19,.18,[[h-.008,.028],[h+.025,.028],[h+.025,0]],gold)
   vessel(u,2.19,.18,[[.084,.0637],[.1,.0637]],bottle[i%3])
  }
  for(let i=0;i<6;i++){
   const u=-1.475+.55*i
   vessel(u,1.79,.184,[[0,.049],[.017,.057],[.117,.065],[.117,.056],[.014,.049],[.014,0]],porcelain[i%3])
   vessel(u,1.79,.184,[[.089,.064],[.097,.065]],gold)
  }
  const menu=[390,8,356,202]
  rect(...menu,'#2e4442');rect(404,22,328,2,gold)
  word('라운지 음료',568,60,33,paper,720,'center')
  word('커피    ·    생수',568,119,30,'#edc990',650,'center')
  word('VALET   LOUNGE',568,176,19,paper,600,'center')
  box(0,2.19,.18,.53,.303,.038,bronze,menu)
  // 차량 접수와 열쇠 보관을 구별하는 창구 안쪽 번호표.
  for(let i=0;i<2;i++){
   const card=plaque(i?'열쇠 보관':'발렛 접수','0'+(i+1),390+i*310,260,294,76)
   face(i?329.6:323.4,-37.4,0,-1)
   box(.014,2.057,.0165,.974,.251,.014,bronze,card)
  }
 }
 function tillPrint(){
  // 계산대의 기존 단말기 표면과 앞판을 사용한다.
  const card=[8,463,100,44]
  rect(...card,'#1f2728')
  rect(12,468,48,34,'#467b78')
  word('현금',36,479,12,'#e2f5e9',700,'center')
  word('수납',36,493,12,'#e2f5e9',700,'center')
  for(let i=0;i<12;i++)rect(65+i%3*13,469+Math.floor(i/3)*9,10,6,i===11?'#eabd6f':i===9?'#dd8260':'#efe4cd')
  const mark=[122,463,229,44]
  rect(...mark,ink);rect(122,463,7,44,gold)
  for(let s of [-1,1]){
   c.beginPath();c.ellipse(155+s*7,484,6,13,s*.64,0,Math.PI*2)
   c.fillStyle=s>0?'#b3d8a1':'#e9d29c';c.fill()
  }
  word('푸른장 마켓',244,485,25,paper,700,'center')
  rect(323,471,2,28,gold);rect(329,471,2,28,gold)
  const lane=[368,463,232,44]
  rect(...lane,'#375876');word('넓은 계산대',484,486,25,paper,700,'center')
  return (obj,w)=>{
   const h=.022+obj.h,p=w*.36
   top(p,h+.0675,.158,.198,.102,card)
   box(p,h+.008,.216,.19,.039,.003,'#514d4c')
   panel(p,h+.03,.219,.08,.009,undefined,'#17191c')
   panel(p+.07,h+.03,.219,.012,.012,undefined,gold)
   box(-.1,.548,.345,.712,.138,.007,bronze,obj['넓은']?lane:mark)
  }
 }
 function market(){
  // 기존 상품 계획에 있는 첫 품목을 앞판에 표시한다. 원 단위 금액은 게임 안의 예시다.
  const lists=[
   [80,`사과/개/2300 배/개/3200 한라봉/개/3400 자몽/개/2700 단감/개/1600 청포도/팩/8900 딸기/팩/9800 블루베리/팩/4900 산딸기/팩/6200 바나나/손/4800
    망고/개/5600 라임/개/1300 수박/통/19800 참외/봉/7800 멜론/통/12900 복숭아/팩/9800 자두/팩/6800 석류/개/3900 무화과/팩/7900 밤/봉/5900
    대추/팩/4800 토마토/팩/6300 방울토마토/팩/5700 줄기토마토/팩/6900 오이/개/1000 애호박/개/1700 단호박/통/3500 가지/봉/2400 파프리카/팩/4500 청양고추/봉/2200
    꽈리고추/봉/2400 오크라/팩/3800 당근/개/1300 미니당근/봉/2600 무/개/2800 순무/개/2400 비트/개/1900 연근/팩/3500 우엉/봉/2900 생강/봉/2500
    배추/포기/4800 양배추/팩/2500 적상추/봉/1900 로메인/봉/2300 시금치/단/2900 깻잎/묶음/1500 대파/단/3200 브로콜리/개/2600 콜리플라워/개/4600 아스파라거스/단/5400
    옥수수/개/1500 양파/망/4900 마늘/망/6800 감자/봉/3700 고구마/봉/5900 표고버섯/팩/3600 새송이/팩/2200 팽이버섯/봉/1100 느타리/팩/1700 콩나물/봉/1400`],
   [142,`한우등심/100g/13900 한우국거리/100g/5600 소갈비/100g/6900 차돌박이/100g/8900 다진소고기/100g/4600 닭/마리/8900 볶음탕용닭/팩/9900 닭가슴살/팩/6300 닭날개/팩/6900 훈제오리/팩/7900 양갈비/100g/8300 수제소시지/팩/7400 비엔나/봉/4300 통햄/개/5900 베이컨/팩/5800 살라미/팩/7200 떡갈비/팩/7900 돼지갈비/팩/12900`],
   [162,`두부/모/2200 순두부/봉/1500 연두부/컵/1700 유부/팩/3200 납작어묵/봉/2700 모둠어묵/봉/4600 게맛살/팩/3500 왕만두/봉/7800 물만두/봉/5900 김치만두/봉/6900 떡볶이떡/봉/2900 가래떡/묶음/3800 칼국수/봉/3300 메밀면/봉/4600 무염버터/개/7600 발효버터/개/9900 체더치즈/팩/6400 에멘탈/팩/8600 브리치즈/개/6900 모차렐라/개/5600 슬라이스/팩/5400 크림치즈/통/5700 요구르트/팩/3600 과일요거트/통/4900 유정란/팩/6500 백란/판/8400 메추리알/팩/4700 훈제란/망/6200 도토리묵/모/3100`],
   [192,`단무지/통/2300 된장찌개/팩/6900 부대찌개/팩/8800`]
  ]
  const goods=new Map()
  for(const [first,items] of lists)items.split(/\s+/).forEach((name,i)=>goods.set(first+i,name.split('/')))
  function ticket(i,cold,[name,unit,price]){
   const x=6+i%8*127,y=24+Math.floor(i/8)*29,r=[x,y,120,26]
   rect(...r,paper)
   rect(x,y,58,26,cold?'#24515d':ink)
   word(name,x+29,y+8,12,paper,700,'center',52)
   word((unit==='100g'?'':'1')+unit,x+29,y+20,9,'#f8d89e',500,'center',46)
   word(price.replace(/(\d)(\d{3})$/,'$1,$2')+'원',x+116,y+14,16,ink,800,'right',54)
   return r
  }
  // 통로에서 그대로 들여다보이던 양면 선반 뒤칸만 두께 5 mm의 마감판으로 닫는다.
  const aisles=['면류','기름·장','간편식','잼·시리얼']
  for(let k=0;k<4;k++){
   const a=[614+102*k,463,95,44],x=a[0]
   const hue=['#7c5237','#39594c','#7f4234','#574363'][k]
   rect(...a,hue)
   rect(x+5,469,1,32,gold)
   word(String(k+1),x+21,486,23,'#f3d094',700,'center')
   word(aisles[k],x+62,486,17,paper,700,'center',50)
   for(const dir of [-1,1]){
    face(306.2+3.3*k,dir>0?-34.5:-32.5,0,dir)
    box(0,.048,-.0035,.626,1.48,.005,'#b8875d')
    panel(0,.79,-.0005,.554,1.45,undefined,'#ceaa82')
    panel(0,1.223,0,.508,.235,a)
    for(const side of [-1,1])panel(side*.287,.79,0,.006,1.45,undefined,'#795130')
    for(let j=0;j<4;j++)panel(0,.146+.206*j,0,.551,.004,undefined,'#a87b54')
   }
  }
  // 73번 냉장 진열장 90 cm 단의 오른쪽 35 cm는 생강차 옆이 실제로 비어 있다.
  const wrap=[776,427,64,26]
  rect(...wrap,'#fff4d5')
  word('생강차',808,441,16,'#784414',800,'center',55)
  face(289.625,-43.37,0,1)
  for(const v of [.365,.245,.125])for(const u of [.339,.438,.537]){
   vessel(u,.921,v,[[0,.039],[.012,.044],[.129,.044],[.15,.036],[.157,.036]],'#af6b27')
   vessel(u,.921,v,[[.027,.045],[.116,.045]],'#f8deb0')
   vessel(u,.921,v,[[.153,.041],[.174,.041],[.174,0]],'#d6a452')
   vessel(u,.921,v,[[.093,.0455],[.105,.0455]],'#946239')
   const edge=(i,h)=>p(u+.046*Math.sin(i*Math.PI/6),.921+h,v+.046*Math.cos(i*Math.PI/6))
   for(let i=-2;i<2;i++)
    quad(edge(i,.044),edge(i+1,.044),edge(i+1,.086),edge(i,.086),0xffffff,[wrap[0]+16*(i+2),427,16,26])
  }
  // 개별 와인 계산대 끝의 빈 상판. 카드 단말기와 손잡이에 닿지 않는다.
  face(325.85,15.6,-1,0)
  const plum='#713444',bagU=.834,bagV=-.156,bagY=.973,lip=bagY+.358
  box(bagU,bagY,bagV,.196,.004,.14,'#351926')
  for(const side of [-1,1]){
   box(bagU+side*.096,bagY+.004,bagV,.004,.354,.132,'#4e2333')
   box(bagU,bagY+.004,bagV+side*.068,.196,.354,.004,plum)
   const h=(i,r)=>p(bagU+(.057+r)*Math.sin(i),lip+(.094+r)*Math.cos(i),bagV+side*.068)
   for(let j=0;j<14;j++){
    const a=(j/14-.5)*Math.PI,b=((j+1)/14-.5)*Math.PI
    const q=[h(a,0),h(b,0),h(b,.007),h(a,.007)]
    quad(...q,gold);quad(...q.reverse(),bronze)
   }
  }
  const seal=[856,427,152,26]
  rect(...seal,plum)
  word('AN’S   C E L L A R',932,440,17,'#f1cd94',700,'center',143)
  panel(bagU,bagY+.195,bagV+.071,.169,.029,seal)
  for(const y of [.026,.035,.334])panel(bagU,bagY+y,bagV+.071,.196,.003,undefined,gold)
  // 냉장 다단의 하얀 가격표 위치. 상품 배치와 품목 순번은 원래 도면을 그대로 읽는다.
  const fridgePrices=[
   [2900,3900,1500,3500,4500],
   [1500,5900,1500,1400,3200],
   [3500,1100,700,1200],
   [1200,1500,5900,1100],
   [4800,3900,3200,2900],
   [3900,1500,5900,3200],
   [3500,1200,3900,1500],
   [3500,1700,5900,1900],
   [4500,900,5200,1500],
   [1900,2200,3900,3200],
   [3900,3500,4500,2900],
   [4800,2200,3900,3500],
   [5900,7900,6900,5200]
  ]
  const slips=new Map()
  function slip(value){
   if(slips.has(value))return slips.get(value)
   const j=slips.size,x=j<15?24+j*66:6+(j-15)*67,y=j<15?2:431
   const a=[x,y,61,19]
   rect(...a,paper);rect(x,y,5,19,'#27635e')
   word(String(value).replace(/(\d)(\d{3})$/,'$1,$2')+'원',x+33,y+10,16,ink,800,'center',51)
   slips.set(value,a)
   return a
  }
  for(const r of unit.market26.racks){
   if(r.mode!=='냉장 다단'||!fridgePrices[r.num-66])continue
   face(260+r.cx,18+r.cz,r.s,r.c)
   for(const [id,,a,b,,,height] of r.plans){
    const value=fridgePrices[r.num-66][id]
    if(value)panel((a+b-r.W)*.5,height+.0065,r.D*.5+.0132,.121,.032,slip(value))
   }
   if(r.num===73){
    // 연한 뒤판에 묻히던 생강차 상자 앞턱을 선반과 구별한다.
    panel(-.275,1.6275,.4488,.682,.051,undefined,'#436965')
    panel(-.275,1.644,.4495,.675,.004,undefined,gold)
   }
  }
  const till=tillPrint()
  let i=0
  for(const obj of unit.data.objs){
   const food=goods.get(obj.id)
   if(!food&&!obj.lane)continue
   const [x,z,fx,fy,w,d]=obj.basis
   face(260+x,18-z,fx,-fy)
   if(food){
    const cold=obj.id>=142
    // 앞판 앞면은 집기 경계에서 안으로 10.5 mm. 선반·몰딩 사이만 쓴다.
    box(0,cold?.468:.581,d*.5-.0065,.416,.09,.008,cold?'#4d6266':bronze,ticket(i++,cold,food))
   }else if(obj.kind==='count')till(obj,w)
  }
 }
 function wall(x,z,a,b){
  face(x,z,a,b)
  // 본체와 같은 잘림 계수로 벽면의 인쇄·몰딩도 따라간다.
  const q=walls?.find(r=>Math.abs((x-r.x)*r.dx+(z-r.z)*r.dz)<r.L*.5 &&
   Math.abs(Math.abs((x-r.x)*r.dz-(z-r.z)*r.dx)-r.t*.5)<.003 && Math.abs(a*r.dx+b*r.dz)<.002)
  if(!q||!q.v)return false
  tag=q.v
  return true
 }
 function bins(){
  const r=[25,284,344,130]
  rect(...r,'#30403f')
  for(const [x,text,col] of [[109,'일반',paper],[283,'재활용','#a0d4bc']]){
   c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(x,327,26,0,Math.PI*2);c.stroke()
   if(text==='일반'){
    rect(x-11,317,22,22,col);rect(x-15,312,30,3,col)
   }else for(let i=0;i<3;i++){
    c.save();c.translate(x,327);c.rotate(i*Math.PI*2/3)
    c.fillStyle=col;c.beginPath();c.moveTo(-15,-6);c.lineTo(-5,-17);c.lineTo(4,-17);c.lineTo(-4,-6);c.fill();c.restore()
   }
   word(text,x,386,31,col,720,'center')
  }
  rect(196,296,2,106,'#bba584')
  for(const [x,z,a,b]of [[284.994,14.02,0,1],[313.57,14.02,0,1],[265.05,-18.12,0,-1]]){
   face(x,z,a,b)
   panel(0,.605,.223,.376,.142,r)
  }
 }
 function parking(){
  const display=payScreen()
  for(const q of labels)if(q.t==='주차 위치 확인 · 정산'&&q.y===1.79)station(q,display)
  const lounge=floor==='B2'
  if(lounge)valet()
  const print=lounge?hills(354,150):hills()
  const west=lounge?plaque('서쪽 쉼터',floor,24,436,248,64):plaque('서쪽 쉼터',floor,386,222,302,77)
  const east=!lounge&&plaque('직원 전용','E',705,222,302,77)
  const sw=!lounge&&plaque('남서 로비',floor,386,310,302,77)
  const se=!lounge&&plaque('남동 로비',floor,705,310,302,77)
  const sign=(u,y,w,img)=>box(u,y-w*.1275,.008,w,w*.255,.016,bronze,img)
  if(wall(264.15,-21.64,1,0)){
   frame(0,1.65,2,.72,print)
   box(0,2.066,.026,1.56,.042,.052,bronze)
   box(0,2.045,.036,1.53,.021,.029,'#ffeac3')
   for(const dir of [-1,1])for(let j=0;j<5;j++)
    box(dir*(1.073+j*.068),1.248,.009,.038,.901,.018,j%2?'#a67854':'#b48461')
  }
  if(wall(267.45,-17,0,-1))sign(0,1.56,1.74,west)
  if(lounge)return
  if(wall(329.5,-18.78,-1,0))sign(0,1.5,.78,east)
  if(wall(286.26,13.45,0,1))sign(0,1.54,1.64,sw)
  if(wall(312.07,13.45,0,1))sign(0,1.54,1.64,se)
  bins()
 }
 if(floor==='B1')market()
 else parking()
 if(!I.length)return
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geometry.setIndex(I);geometry.computeBoundingSphere()
 const texture=new T.CanvasTexture(canvas)
 texture.encoding=T.sRGBEncoding;texture.anisotropy=4
 const material=new T.MeshBasicMaterial({map:texture,vertexColors:true,toneMapped:false})
 if(view){
  geometry.setAttribute('fvw',new T.Float32BufferAttribute(tags,1))
  view.attach([material])
 }
 const mesh=new T.Mesh(geometry,material)
 mesh.name='지하 안내와 집기 40 · '+floor
 scene.add(mesh)
 texture.addEventListener('dispose',function release(){
  texture.removeEventListener('dispose',release)
  canvas.width=canvas.height=1
 })
 return mesh
}
g.Eye40B={mount}
})(globalThis)
