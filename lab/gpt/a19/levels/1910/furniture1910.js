 ;(()=>{
 const H=HX(),wo='#6E4F3A',marble='#EBE4D6',metal='#8E7856',ink='#203047',cloth='#A08D77',gold='#E8B838'
 const cub=(x,z,w,d,y,h,c,blk=false)=>obox(x,z,1,0,w,d,y,h,c,{blk})
 const txt=(t,x,z,y,w,nx=0,nz=-1,fg='#FFF0C8')=>LABELS.push({t,x,z,y,w,kind:'wall',nx,nz,fg})
 function pay(x,z,nx,nz){PK.payStation(H,{x,z,dx:nz,dz:-nx,nx,nz})}
 function seat(x,z,nx,nz){PK.bench(H,{x,z,dx:nz,dz:-nx,nx,nz})}
 const sign=(t,x,z,w=2.2,n=1)=>{
  cub(x,z,w,.065,2.41,.41,ink)
  for(const d of [-1,1]){
   txt(t,x,z+d*.039,2.615,w-.14,0,d)
   cylA(A.solid,[x+w*.4*d,2.82,z],[x+w*.4*d,F.h-.4,z],.015,6,metal)
  }
 }
 for(const [id,x,z,nx,nz,w] of F.panels1910){
  // Recess a tall maintenance panel entirely against the finished wall, with its latch on the accessible side.
  const c=WSEG.filter(([a,b,u,v,l,t])=>Math.abs(u*nx+v*nz)<.01&&Math.abs((a-x)*u+(b-z)*v)<l*.5+.005&&Math.abs((a-x)*nx+(b-z)*nz)<.36).sort((a,b)=>Math.abs((a[0]-x)*nx+(a[1]-z)*nz)-Math.abs((b[0]-x)*nx+(b[1]-z)*nz))[0]
  if(!c)continue
  const f=(c[0]-x)*nx+(c[1]-z)*nz+c[5]*.5
  const skin=(a,y,d,w,h,c)=>plate(A.solid,x+nx*(f+d)+nz*a,y,z+nz*(f+d)-nx*a,nx,nz,w,h,.008,c)
  skin(0,1.13,.005,w,1.84,ink)
  skin(0,1.13,.013,w-.046,1.8,'#C2BBB0')
  for(const y of [.42,.48,.54,1.84,1.9])skin(0,y,.021,w*.62,.019,'#595D64')
  skin(w*.37,1.02,.024,.038,.186,ink)
  skin(0,1.49,.02,w*.74,.175,ink)
  txt(/청소/.test(id)?'청소함':'점검구',x+nx*(f+.033),z+nz*(f+.033),1.49,w*.65,nx,nz)
  mark('점검패널',x,1.13,z,nx,nz)
 }
 if(F.n==='B2'){
  const west={r:{p:[[[[268,-41.6],[294.6,-41.6],[294.6,-6],[268,-6],[268,-8],[270.5,-8],[270.5,-17],[264.05,-17],[264.05,-23.6],[270.5,-23.6],[270.5,-28],[268,-28]],[[275,-28],[279,-28],[279,-13],[275,-13]]]]}}
  LOBBY_SEATS+=PK.westLobby(H,west)
  valetLounge(303.6,-32.6,321,-4,314.55)
  // Both counter stations have a low segment, a screen, a service chair and a brass toe strip.
  const counter=(x,z,w,t)=>{
   cub(x,z,w,.71,.03,.94,wo,true);cub(x,z-.36,w,.03,.12,.055,metal)
   cub(x,z,w+.1,.83,.97,.072,marble)
   cub(x,z-.365,w-.3,.055,.36,.36,ink);txt(t,x,z-.397,.54,Math.min(1.32,w-.48))
   for(const d of [-1,1]){
    const a=x+d*w*.24
    cub(a,z,.07,.07,1.04,.2,metal);cub(a,z,.46,.065,1.18,.276,ink)
    cub(a,z+.036,.406,.008,1.2,.235,'#AAC9CD')
    cyl(a,z+.85,.25,.38,.09,cloth,{seg:10})
    cyl(a,z+.85,.046,0,.38,metal,{seg:6})
   }
  }
  for(const [j,x] of [305.96,309.03,315.43,318.5].entries()){
   const z=-33.48
   cub(x,z,2.14,.09,1.85,1.08,metal)
   cub(x,z+.046,2.07,.016,1.88,1.02,ink)
   txt('VALET  ·  '+(j+1),x,z+.062,2.69,1.76,0,1)
   txt('출차 대기  '+(j===3?'준비 중':('0'+(j+1)+'번')),x,z+.062,2.27,1.76,0,1,'#C5EBDE')
   for(const s of [-1,1])cylA(A.solid,[x+s*.53,2.92,z],[x+s*.53,F.h-.4,z],.013,6,metal)
   mark('발렛호출화면',x,2.4,z,0,1)
  }
  for(const x of [307.45,317])counter(x,-35.78,4.7,'VALET  ·  정산')
  sign('발렛 정산  ·  PAYMENT',312.3,-37.4,3.15)
  for(let i=0;i<2;i++)counter(i?329.58:323.4,-37.72,3.34,i?'열쇠 보관':'발렛 접수')
  sign('VALET  ·  열쇠 보관',326.5,-38.87,3.16)
  for(const x0 of [321.56,327.5]){
   cub(x0+1.89,-36.2,3.86,.31,.08,2.15,wo,true)
   for(let j=0;j<9;j++)for(let q=0;q<10;q++){
    const x=x0+.18+q*.38,y=.18+j*.219
    cub(x,-36.37,.36,.045,y,.201,(j+q)%3?ink:'#3C4855')
    cub(x+.12,-36.399,.045,.018,y+.078,.042,metal);mark('보관함',x,y,-36.42,0,-1)
   }
  }
  // Driver rest room and charging shelf, clear of the central connecting door.
  for(const x of [322.6,325.0,328,330.35])seat(x,-32.95,0,-1)
  for(const x of [323.34,329.68]){
   cub(x,-34.48,2.8,.91,.69,.07,wo,true)
   for(const d of [-1,1])cub(x+d*1.12,-34.48,.065,.71,0,.69,metal)
   for(let j=0;j<6;j++){cub(x-1+j*.37,-34.53,.18,.25,.76,.065,ink);cub(x-1+j*.37,-34.53,.084,.06,.82,.18,'#4F5961')}
  }
  for(const s of [-1,1]){
   const x=326.5+s*5.14
   for(let j=0;j<4;j++)for(let k=0;k<2;k++){
    const z=-35.35+j*.65,y=.05+.99*k
    cub(x,z,.4,.625,y,.972,'#9F9B8D')
    cub(x-s*.2,z,.023,.595,y+.04,.9,'#D3CBBA')
    cub(x-s*.218,z-.21,.03,.02,y+.32,.14,ink)
    mark('기사락커',x,y+.5,z,-s,0)
   }
  }
  sign('기사 휴게실',326.5,-32.94,2.15)
  for(const x of [330.13,331.28,332.43,333.58,334.73])for(let k=0;k<2;k++){
   const z=-22.94+k*5.3
   cub(x,z,1.04,.48,.045,1.95,'#69685F',true)
   for(let m=0;m<2;m++){
    const a=x-.25+m*.5
    cub(a,z+(k?-.25:.25),.482,.028,.08,1.89,'#BEC0B5')
    cub(a+.14,z+(k?-.27:.27),.048,.028,.89,.22,ink)
   }
  }
  sign('기사 장비  ·  유니폼',332.38,-20.5,2.9)
  for(const [i,{bb:[a,b,c,d]}] of F.park.dropoff1910.entries()){
   const x=(a+c)/2,z=(b+d)/2
   paintQ(x,z,1,0,c-a,d-b,.018,'#364654')
   for(const u of [a+.05,c-.05])paintQ(u,z,0,1,2.5,.095,.021,gold)
   for(const v of [b+.05,d-.05])paintQ(x,v,1,0,5.4,.095,.021,gold)
   LABELS.push({t:'하차  0'+(i+1),x,z,y:.025,w:3.0,h:.76,kind:'paint',rot:0,fg:'#F2F4F7'})
   sign('VALET  0'+(i+1),x,b+.22,1.95)
   for(const side of [-1,1]){
    const px=x+2.48*side
    cyl(px,b+.17,.078,.012,.83,ink,{seg:8})
    cyl(px,b+.17,.081,.62,.073,gold,{seg:8,blk:false})
   }
   cylA(A.glow,[x,2.34,b+.22],[x,2.38,b+.22],.092,8,'#40CD88',true)
  }
  for(const x of [314.25,320,325.65,333.4,338.3]){
   paintQ(x,-40.55,1,0,1.95,.17,.031,'#F2F4F7')
   for(const sg of [-1,1])paintQ(x-.72,-40.55+sg*.275,.76,sg*.65,.96,.17,.032,'#F2F4F7')
  }
  LABELS.push({t:'VALET',x:329.45,z:-40.55,y:.029,w:2.96,h:.72,kind:'paint',rot:0,fg:'#F2F4F7'})
  for(const [x,z,nx,nz] of [[305,-38.72,0,1],[319.6,-38.72,0,1],[293.9,-9.55,-1,0],[281,-6.27,0,-1],[305,-4.24,0,-1],[319,-4.24,0,-1]])pay(x,z,nx,nz)
 }else{
  for(const side of [1,-1]){
   const X=x=>side===1?x:600-x
   for(const z of [-41.9,-37.9,-33.9]){
    seat(X(269.02),z,side,0);seat(X(275.35),z,-side,0)
   }
   for(const [x,z,nx,nz] of [[278.58,-41.4,-side,0],[278.58,-31.4,-side,0],[272.35,-4.32,0,-1]])pay(X(x),z,nx,nz)
   for(const [x,z] of [[269.04,-39.96],[275.5,-35.9],[270.43,-31.3],[276.36,-7.55]])PK.bigPot(H,X(x),z,false)
   sign((side>0?'WEST':'EAST')+'   ·   '+F.n,X(273.1),-39,2.4)
  }
 }
 // Paired recycling bins and discreet loading trolleys clear the lift lobbies.
 for(const [x,z] of [[269.26,-44.12],[283.68,-45.12],[315.87,-45.12],[327.51,-44.99],[285.15,14.02],[313.57,14.02],[265.05,-18.12],[331.11,-31.95]]){
  const target=REG[regAt(x,z)]
  if(!target||!['hall','lobby'].includes(target.k||target.c))continue
  cub(x,z,.42,.44,0,.79,'#767975',true)
  cub(x,z,.445,.465,.79,.055,metal)
  for(const s of [-1,1])cub(x+s*.101,z,.148,.248,.846,.01,ink)
  mark('휴지통',x,.77,z,0,-1)
 }
 if(F.n!=='B2'){
  const h=HX()
  for(let j=0;j<10;j++){
   const x=266.36+(j%2)*1.16,z=21.32+Math.floor(j/2)*1.35
   if(FD?.flatCart)FD.flatCart(h,x-.35,x+.35,z-.51,z+.51)
   else{
    cub(x,z,.63,.89,.14,.08,metal)
    cub(x,z+.405,.63,.04,.21,.64,ink)
   }
   stamp(x,z,1,0,.35,.51);mark('창고대차',x,.5,z,0,1)
  }
 }
 for(const [x,z] of [[286.26,13.85],[312.07,13.85]])seat(x,z,0,1)
 for(const [x,z,nx,nz] of [[289.09,-56,-1,0],[310.91,-56,1,0],[284.72,15.35,1,0],[313.91,15.35,-1,0],[270.61,-14.025,1,0],[329.39,-14.025,-1,0]]){
  PK.standBoard(H,{x,z,dx:nz,dz:-nx,nx,nz})
 }
 })()
