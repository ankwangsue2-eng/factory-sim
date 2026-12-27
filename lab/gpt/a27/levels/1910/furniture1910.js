 ;(()=>{
 const H=HX(),wo='#6E4F3A',marble='#EBE4D6',metal='#8E7856',ink='#203047',cloth='#A08D77',gold='#E8B838'
 const cub=(x,z,w,d,y,h,c,blk=false)=>obox(x,z,1,0,w,d,y,h,c,{blk})
 const txt=(t,x,z,y,w,nx=0,nz=-1,fg='#FFF0C8')=>LABELS.push({t,x,z,y,w,kind:'wall',nx,nz,fg})
 function pay(x,z,nx,nz){PK.payStation(H,{x,z,dx:nz,dz:-nx,nx,nz})}
 function seat(x,z,nx,nz){PK.bench(H,{x,z,dx:nz,dz:-nx,nx,nz})}
 const sign=(t,x,z,w=2.2,n=1,y0=2.41)=>{// y0 = 판 밑 높이
  cub(x,z,w,.065,y0,.41,ink)
  for(const d of [-1,1]){
   txt(t,x,z+d*.039,y0+.205,w-.14,0,d)
   cylA(A.solid,[x+w*.4*d,y0+.41,z],[x+w*.4*d,F.h-.4,z],.015,6,metal)
  }
 }
 // Coordinates are shared by the collision raster, fixtures and the QA sweep.
 const objects=F.decor1911=[]
 function block(k,x,z,w,d,extra={}){
  const b=[x-w/2,z-d/2,x+w/2,z+d/2]
  stamp(x,z,1,0,w/2,d/2)
  objects.push({k,b,...extra})
 }
 function flip(x,z,d,y,depth){
  cylA(A.solid,[x,y,z-depth*.47],[x,y,z+depth*.47],.028,8,metal)
  cub(x-d*.026,z,.058,depth-.037,y+.024,.72,marble)
  cub(x-d*.026,z,.07,depth-.029,y+.744,.019,metal)
  for(const s of [-1,1]){
   cub(x-d*.058,z+s*(depth/2-.076),.017,.062,y+.025,.215,metal)
   cylA(A.solid,[x-d*.169,y-.159,z+s*(depth/2-.08)],[x-d*.074,y+.208,z+s*(depth/2-.08)],.012,5,metal)
  }
  mark('통과판',x,y+.36,z,d,0)
  objects.push({k:'통과판',gate:[x,z,d,.72,depth]})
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
  // Fill the triangular service pocket between the ramp return and the NW
  // shaft wall with a full-height insulated duct. Stamp the actual collar.
  {
   const x=254.521,z=-78.781
   cyl(x,z,.292,0,.142,'#787C79',{seg:14,blk:true})
   cyl(x,z,.226,.142,F.h-.142,'#9CA7A6',{seg:14,blk:false})
   for(let y=.2;y<F.h-.12;y+=1.19){
    cyl(x,z,.243,y,.041,'#566467',{seg:14,blk:false})
    cub(x+.065,z-.267,.06,.091,y,.048,metal)
    cub(x+.058,z+.225,.125,.017,y+.064,.092,'#6A8178')
   }
   mark('배관샤프트',x,1.45,z,0,1)
  }
  const west={r:{p:[[[[268,-41.6],[294.6,-41.6],[294.6,-6],[268,-6],[268,-8],[270.5,-8],[270.5,-17],[264.05,-17],[264.05,-23.6],[270.5,-23.6],[270.5,-28],[268,-28]],[[275,-28],[279,-28],[279,-13],[275,-13]]]]}}
  LOBBY_SEATS+=PK.westLobby(H,west)
  valetLounge(303.6,-32.6,321,-4,314.55)
  // The original stool and bench bases are part of the shared lounge model.
  // Add the back, posts and piping on the side opposite the serving surface.
  function backrest(x,z,nx,nz,w,top,target,depth=.175){
   const X=x-depth*nx,Z=z-depth*nz
   for(const d of [-1,1]){
    const u=d*w*.34
    cylA(A.solid,[x-nx*.12+u*nz,top-.08,z-nz*.12-u*nx],[X+u*nz,top+.251,Z-u*nx],.015,6,metal)
   }
   obox(X,Z,nz,-nx,w,.063,top+.075,.238,'#655445',{blk:false})
   obox(X+nx*.037,Z+nz*.037,nz,-nx,w-.036,.039,top+.091,.207,cloth,{blk:false})
   cylA(A.fine,[X-nz*w*.48,top+.312,Z+nx*w*.48],[X+nz*w*.48,top+.312,Z-nx*w*.48],.012,6,metal)
   objects.push({k:'라운지좌석',position:[x,z],target,normal:[nx,nz]})
  }
  for(const s of [-1,1]){
   for(const z of [-26.8,-25.15,-23.5])backrest(318.15+s*.62,z,-s,0,.384,.768,[318.15,z])
   for(const z of [-16,-20])for(let i=-1;i<=1;i++){
    const x=318.85+i*.83
    backrest(x,z+s*.85,0,-s,.791,.45,[x,z])
   }
   backrest(286.2,-26.6+s*.6,1,0,.42,.51,[286.58,-26.6+s*.6])
  }
  // The service top runs into each exterior reveal. Stop the collision mask
  // exactly at the sidewalk edge. The all-glass transom starts above eye level.
  function counter(x,z,w,t,windowSide=0){
   const hatch=windowSide||Math.sign(312.3-x),D=windowSide?.52:.76
   const h=windowSide?.875:.94,front=z-D/2
   cub(x,z,w-.14,D-.088,0,.12,ink)
   cub(x,z,w,D-.054,.12,h-.12,wo)
   cub(x,front+.01,w,.034,.14,.04,metal)
   cub(x,z,w+.052,D,h,.066,marble)
   cub(x,front+.004,w+.042,.014,h,.02,metal)
   const width=Math.min(1.36,w-.48)
   for(let j=0;j<Math.floor((w-width-.24)/.108/2);j++)for(const d of [-1,1])
    cub(x+d*(w/2-.067-.108*j),front+.015,.042,.035,.21,h-.26,'#906948')
   cub(x,front+.009,width+.135,.042,.31,.33,ink)
   txt(t,x,front-.016,.476,width)
   block(windowSide?'창구':'정산대',x,z,w+.052,D)
   for(const d of windowSide?[1]:[-1,1]){
    const a=x+(windowSide?-windowSide*.728:d*w*.24),top=h+.066
    cub(a,z,.24,.185,top,.028,metal)
    cub(a,z,.048,.05,top+.028,.22,metal)
    cub(a,z,.46,.047,top+.134,.276,ink)
    cub(a,z+.026,.414,.008,top+.151,.235,'#AAC9CD')
    for(let i=0;i<3;i++)cub(a-.038,z+.032,.29-i*.033,.005,top+.299-i*.055,.019,'#4B7984')
    cub(a+.21,z+.161,.28,.112,top,.025,'#434D52')
    for(let i=0;i<3;i++)cub(a+.21,z+.127+.034*i,.25,.018,top+.026,.003,'#BCC4BA')
    const p=a-.347
    cub(p,z-.077,.18,.161,top,.128,'#444F51')
    cub(p,z-.082,.157,.08,top+.126,.013,'#7DC1B5')
    cub(p,z-.038,.094,.007,top+.132,.067,'#FAF6EC')
    if(!windowSide){
     const b=z+.76
     cyl(a,b,.227,.026,.036,ink,{seg:12,blk:false})
     cyl(a,b,.034,.062,.37,metal,{seg:8,blk:false})
     cyl(a,b,.232,.4,.111,cloth,{seg:14,blk:false})
     for(const s of [-1,1]){
      cylA(A.solid,[a+s*.159,.44,b+.136],[a+s*.159,.744,b+.219],.018,6,metal)
      cub(a+s*.221,b,.045,.348,.641,.049,wo)
      cub(a+s*.211,b,.027,.039,.441,.2,metal)
     }
     cub(a,b+.219,.391,.088,.59,.285,cloth)
     block('접객의자',a,b+.017,.5,.51,{target:[a,z],normal:[0,-1]})
    }
   }
   // The two window operators share the central entrance past their returns.
   const end=x+hatch*(w/2+.03)
   if(windowSide){
    // The return on the room side keeps the raised leaf off the glass.
    cub(end-hatch*.126,z+.405,.212,.33,0,h,wo)
    cub(end-hatch*.126,z+.405,.241,.333,h,.066,marble)
    block('창구반환대',end-hatch*.126,z+.42,.24,.32)
    // R20.5 operators enter from the shared central aisle.
   }
   if(!windowSide)return
   const line=-37.4
   for(const s of [-1,1]){
    cub(x+s*1.265,line,.063,.15,0,2.36,metal)
    obox(x+s*.978,line,1,0,.506,.021,h+.066,1.411,'#98C5CA',{acc:A.glassA,blk:false})
    cub(x+s*.718,line,.026,.042,h+.066,1.411,metal)
   }
   cub(x,line,2.594,.134,2.329,.082,metal)
   obox(x,line,1,0,1.411,.019,2.032,.297,'#A1D2DC',{acc:A.glassA,blk:false})
   cub(x,line,1.457,.035,2,.04,metal)
   cub(x,line+.005,2.527,.05,0,h,wo)
   cub(x,line-.031,2.415,.029,.091,.048,metal)
   // A brass tray, numbered tags and a bell on the low transaction edge.
   cub(x,z-.076,.322,.222,h+.067,.021,metal)
   cub(x,z-.076,.289,.189,h+.089,.006,'#495B57')
   for(let i=0;i<3;i++){
    cyl(x-.084+i*.082,z-.061,.022,h+.095,.008,metal,{seg:7,blk:false})
    cub(x-.084+i*.082,z-.104,.046,.059,h+.102,.009,i===2?'#C9563B':marble)
   }
   cyl(x+.36,z-.067,.062,h+.066,.02,ink,{seg:10,blk:false})
   cyl(x+.36,z-.067,.049,h+.086,.03,metal,{seg:10,blk:false})
   cyl(x+.36,z-.067,.014,h+.116,.027,metal,{seg:8,blk:false})
   mark('발렛창구',x,h,line,0,-1)
  }
  for(const [j,x] of [305.96,309.03,315.43,318.5].entries()){
   const z=-33.48
   cub(x,z,2.14,.09,2.42,1.08,metal)
   cub(x,z+.046,2.07,.016,2.45,1.02,ink)
   txt('VALET  ·  '+(j+1),x,z+.062,3.26,1.76,0,1)
   txt('출차 대기  '+(j===3?'준비 중':('0'+(j+1)+'번')),x,z+.062,2.84,1.76,0,1,'#C5EBDE')
   for(const s of [-1,1])cylA(A.solid,[x+s*.53,3.50,z],[x+s*.53,F.h-.4,z],.013,6,metal)
   mark('발렛호출화면',x,2.96,z,0,1)
  }
  for(const x of [307.45,317])counter(x,-35.45,4.7,'VALET  ·  정산')
  sign('발렛 정산  ·  PAYMENT',312.3,-37.62,3.15,1,2.9)
  for(const [x,s] of [[323.4,1],[329.6,-1]])counter(x,-37.21,2.483,s===1?'발렛 접수':'열쇠 보관',s)
  sign('발렛 접수  ·  열쇠 보관',326.5,-37.67,3.16,1,2.9) // 12/24 눈검사 B2: 차에서 내린 손님이 찾는 말은 '접수'. 창구 둘(접수·열쇠 보관) 위 큰 판에 둘 다 적음
  for(const [cx,start] of [[323.4,1],[329.6,91]]){
   const back=-35.068
   cub(cx,back,3.86,.263,.045,2.165,wo)
   block('키보관함',cx,back-.038,3.86,.342,{lock:-1})
   for(let j=0;j<9;j++)for(let q=0;q<10;q++){
    const x=cx-1.71+q*.38,y=.18+j*.219
    cub(x,back-.154,.36,.042,y,.201,(j+q)%3?ink:'#3C4855')
    cub(x+.112,back-.186,.03,.023,y+.083,.044,metal)
    cub(x-.061,back-.18,.104,.012,y+.109,.038,'#C4B694')
    mark('보관함',x,y,back-.2,0,-1)
   }
   cub(cx,back-.006,2,.147,2.21,.189,ink)
   txt('KEY   '+start+' – '+(start+89),cx,back-.085,2.309,1.52)
  }
  // A parallel row on each side of the staff doorway. One bank of lockers,
  // a dedicated radio shelf and a matching slatted bench per side.
  function locker(cx,z,nx,n,row,dep,step){
   const w=step*n,h=row===1?1.925:1.65,f=z+nx*dep/2
   cub(cx,z,w-.08,dep-.048,0,.106,ink)
   cub(cx,z,w,dep,.105,h,'#576569')
   cub(cx,z,w+.017,dep+.021,.105+h,.043,'#7D817C')
   block(row===1?'장비락커':'기사락커',cx,z+nx*.035,w+.017,dep+.07,{lock:nx})
   for(let j=0;j<n;j++)for(let m=0;m<row;m++){
    const a=cx+(j-(n-1)/2)*step,hh=h/row,y=.11+m*hh
    cub(a,f+nx*.013,step-.022,.024,y,hh-.018,(j+m)%3?'#C6CABC':'#A3BBB8')
    for(let k=0;k<3;k++)cub(a,f+nx*.026,step*.51,.006,y+hh-.104-k*.038,.014,'#667878')
    cub(a-step*.283,f+nx*.032,.059,.019,y+hh*.47,.154,ink)
    cub(a-step*.283,f+nx*.049,.018,.024,y+hh*.47+.028,.08,metal)
    cub(a+.07,f+nx*.032,.139,.012,y+hh*.56,.075,marble)
    for(const y0 of [.11,hh-.19])cub(a+step*.448,f+nx*.03,.018,.027,y+y0,.069,metal)
    mark(row===1?'장비락커':'기사락커',a,y+.5*hh,f+nx*.06,0,nx)
   }
  }
  for(const cx of [323.4,329.6]){
   locker(cx,-34.517,1,8,2,.35,.422)
   const z=-32.889
   for(let j=0;j<4;j++)cub(cx,z+(j-1.5)*.077,2.93,.067,.39,.054,j%2?'#9E7754':wo)
   for(const d of [-1,0,1]){
    cub(cx+d*1.25,z,.062,.281,.025,.36,ink)
    cub(cx+d*1.25,z,.12,.298,.011,.023,metal)
   }
   block('기사벤치',cx,z,2.94,.32)
   for(let i=0;i<7;i++){
    const x=cx+(i-3)*.404
    cub(x,-34.48,.173,.24,1.798,.053,ink)
    cub(x,-34.48,.088,.063,1.85,.157,'#4F5961')
    cub(x,-34.44,.057,.02,1.927,.046,'#69B9AA')
    cyl(x+.022,-34.48,.009,2,.122,ink,{seg:5,blk:false})
   }
  }
  sign('기사 휴게실',326.5,-33.05,2.15)
  for(const s of [-1,1])locker(332.72,-20.3-s*2.82,s,10,1,.46,.518)
  sign('기사 장비  ·  유니폼',332.38,-20.5,2.9)
  for(const [z,n] of [[-16.5,-1],[-37.1,1]]){
   const x=290.4-n*1.9
   // Open-ended lobby pop-ups have no gates.
   // Align the two .915m openings to the open front of the pop-up, inside its trim.
   for(const s of [-1,0,1]){
    const a=290.4+s*1.03,b=z+n*2.24
    cub(a,b,.115,.391,.063,.10,metal)
    obox(a,b,1,0,.033,.322,.163,1.23,'#A1D2DC',{acc:A.glassA,blk:false})
    for(const d of [-1,1])cub(a,b+d*.172,.038,.033,.163,1.235,metal)
    cub(a,b,.046,.377,1.395,.042,ink)
    cub(a,b,.048,.164,1.438,.025,'#70C5A6')
    block('도난방지기',a,b,.115,.391)
   }
  }
  for(const [i,{bb:[a,b,c,d]}] of F.park.dropoff1910.entries()){
   const x=(a+c)/2,z=(b+d)/2
   paintQ(x,z,1,0,c-a,d-b,.018,'#364654')
   for(const u of [a+.05,c-.05])paintQ(u,z,0,1,2.5,.095,.021,gold)
   for(const v of [b+.05,d-.05])paintQ(x,v,1,0,5.4,.095,.021,gold)
   LABELS.push({t:'VALET 0'+(i+1),x,z,y:.025,w:3.0,h:.76,kind:'paint',rot:0,fg:'#F2F4F7'})
   const name='VALET 0'+(i+1)
   if(i<4)sign(name,x,b+.22,1.95,1,2.9)/* 판 밑 2.9 m: 차 지붕·사람 머리와 겹쳐 보이지 않게(눈검사 16번) */
   else{
    cub(c-.21,z,.065,1.95,2.9,.41,ink)
    txt(name,c-.25,z,3.105,1.79,-1,0)
    for(const k of [-1,1])cylA(A.solid,[c-.21,3.31,z+.75*k],[c-.21,F.h-.4,z+.75*k],.015,6,metal)
   }
   // 빈자리 등은 간판 아래에 숨지 않게 간판 끝에 붙인다.
   {const [u,v]=i<4?[x+1.05,b+.22]:[c-.21,z+1.05]
    cub(i<4?u-.045:u,i<4?v:v-.045,i<4?.09:.03,i<4?.03:.09,3.09,.03,metal)
    cylA(A.glow,[u,3.01,v],[u,3.20,v],.06,8,'#40CD88',true)}
  }
  for(const [x,z,nx,nz] of [[305,-37.235,0,1],[319.6,-37.235,0,1],[293.9,-9.55,-1,0],[281,-6.27,0,-1],[305,-4.24,0,-1],[319,-4.24,0,-1]])pay(x,z,nx,nz)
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
 for(const [x,z] of [[269.26,-44.12],[283.68,-45.12],[315.87,-45.12],[327.51,-44.99],[284.994,14.02],[313.57,14.02],[265.05,-18.12],[331.11,-31.95]]){
  const target=REG[regAt(x,z)]
  if(!target||!['hall','lobby'].includes(target.k||target.c))continue
  cub(x,z,.42,.44,0,.79,'#767975',true)
  cub(x,z,.445,.465,.79,.055,metal)
  for(const s of [-1,1])cub(x+s*.101,z,.148,.248,.846,.01,ink)
  mark('휴지통',x,.77,z,0,-1)
 }
 // A single shelf module is aligned to each room rather than the room's
 // bounding grid. Place against long walls, clipping off every door apron.
 const intersects=(b,c)=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]
 function stock(id,x,z,w,d,nx,nz,index){
  const W=nz?w:d,depth=nz?d:w,L=W-.042,metal='#6F7C7D'
  const P=(u,v,y)=>[x+u*nz+v*nx,y,z-u*nx+v*nz]
  const piece=(u,v,width,size,y,h,shade)=>{
   const [a,_,b]=P(u,v,y)
   obox(a,b,nz,-nx,width,size,y,h,shade,{blk:false})
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   piece(a*L/2,b*(depth/2-.03),.035,.031,.025,1.885,metal)
   piece(a*L/2,b*(depth/2-.03),.042,.056,0,.027,ink)
  }
  cylA(A.fine,P(-L/2,.037-depth/2,.158),P(L/2,.037-depth/2,1.688),.011,4,metal)
  const tints=['#BC9568','#CFB28B','#879894','#B5B7AE','#8D9DA9']
  for(let j=0;j<4;j++){
   const y=.145+.463*j
   piece(0,0,L-.017,depth-.024,y,.032,'#929C99')
   piece(0,depth/2-.011,L-.041,.018,y-.005,.044,'#C28553')
   piece(L*.3,depth/2-.001,.132,.002,y,.036,'#F6E6C9')
   if(!j&&/청소/.test(id)){
    for(let u=-L*.25;u<L*.41;u+=.198){
     const [a,_,b]=P(u,.022,0)
     cyl(a,b,.077,y+.032,.217,'#BCD4CE',{seg:7,blk:false})
     cyl(a,b,.027,y+.249,.044,ink,{seg:6,blk:false})
     piece(u,.094,.09,.015,y+.099,.081,'#437175')
    }
    continue
   }
   const cnt=L>1.12?3:2,span=(L-.105)/cnt
   for(let i=0;i<cnt;i++){
    const r=(i+index+j)%5,h=.195+((r*2)%5)*.034
    const u=(i-(cnt-1)/2)*span
    piece(u,0,span-.028,.372,y+.032,h,tints[r])
    if(r<2)piece(u,0,.044,.374,y+h+.032,.004,'#D9C49D')
    else piece(u,0,span-.018,.387,y+h+.032,.025,'#667878')
    piece(u,.188,span*.37,.008,y+.084,.064,r<2?'#E9E2D6':'#445256')
   }
  }
  block('선반',x,z,w,d,{id,nx,nz})
  mark('창고선반',x,1,z,nx,nz)
 }
 for(const [id,room,k,_,bb] of F.schedule1910){
  if(k!=='store'&&!/청소/.test(id)||id==='기사장비창고'||id==='B2-22')continue
  const [a,b,c,d]=bb,doors=F.doors.filter(q=>(q.a===room||q.b===room)&&!q.skip)
  if(!doors.length)continue // shallow maintenance closets use recessed wall panels
  const keep=doors.map(({p:[x,z],w})=>{
   const nx=Math.abs(x-a)<.15||Math.abs(x-c)<.15
   const X=nx?1.56:w/2+.18,Z=nx?w/2+.18:1.56
   return [x-X,z-Z,x+X,z+Z]
  })
  const compact=id==='B5-설비창고'
  const cart=compact||id==='B2-26'||/^B[345]-창고$/.test(id)
  const alongX=c-a>d-b,short=Math.min(c-a,d-b)
  // The closing wall in the little S cupboard gives the full 1.15m aisle.
  const axis=short<1.8?!alongX:alongX
  const lo=axis?a:b,hi=axis?c:d,mi=axis?b:a,ma=axis?d:c
  const groups=[],shelf=.48,offset=.185+shelf*.5
  const N=Math.max(1,Math.ceil((hi-lo-.55)/1.57)),stride=(hi-lo-.49)/N
  for(const s of [1,-1]){
   const px=(s===1?mi:ma)+s*offset
   const row=[]
   for(let i=0;i<N;i++){
    const u=lo+.245+stride*(i+.5),v=px,span=stride-.067
    const rect=axis?[u-span*.5,v-shelf*.5,u+span*.5,v+shelf*.5]:[v-shelf*.5,u-span*.5,v+shelf*.5,u+span*.5]
    if(keep.some(area=>intersects(area,rect)))continue
    row.push([id,axis?u:v,axis?v:u,axis?span:shelf,axis?shelf:span,axis?0:s,axis?s:0,i])
   }
   groups.push(row)
  }
  if(cart){
   // The reverse wall takes the nested carts. The two door aprons are
   // perpendicular to the clear aisle, never in the trolley footprint.
   const rackSide20=compact?ma-.732:mi+.732;let v=rackSide20
   const used20=[]
   const clearRack20=(x,z,w,d)=>{
    const a=axis?x:z,b=axis?z:x,t=axis?w:d,e=axis?d:w
    return Math.hypot(Math.max(0,Math.abs(a-(lo+1.72+run/2))-(t+run)/2),Math.max(0,Math.abs(b-rackSide20)-(e+.862)/2))>=1.53
   }
   const shelf20=unit=>{if(clearRack20(...unit.slice(1,5)))stock(...unit)}

   function dock(kind,u,length,depth,draw){
    if(kind!=='카트열'){
     const dd=Math.max(0,Math.abs(rackSide20-v)-depth/2-.431)
     const base=lo+1.72+run+1.54+length/2
     if(dd<1.5&&u<base)u=base
     if(u+length/2>hi-.08||used20.some(q=>Math.abs(q[1]-v)<(depth+q[3])/2+.08&&Math.abs(q[0]-u)<(q[2]+length)/2+.08)){
      let j=hi-length/2-.14
      while(j>base&&used20.some(q=>Math.abs(q[1]-v)<(depth+q[3])/2+.08&&Math.abs(q[0]-j)<(q[2]+length)/2+.08))j-=.1
      if(j<base)return
      u=j
     }
    }
    used20.push([u,v,length,depth])
    const x=axis?u:v,z=axis?v:u,w=axis?length:depth,D=axis?depth:length
    const rect=[x-w/2,z-D/2,x+w/2,z+D/2]
    if(keep.some(area=>intersects(area,rect)))return
    if(kind!=="카트열"&&!clearRack20(x,z,w,D))return
    draw(x,z)
    block(kind,x,z,w,D,{id})
    mark(kind,x,.5,z,axis?0:1,axis?1:0)
   }
   const run=compact?2.71:4.36
   dock('카트열',lo+1.72+run/2,run,.862,(x,z)=>{
    const U=axis?1:0,V=1-U
    const W3=(u,v,h)=>[x+(u-run/2)*U-(v-.431)*V,h,z+(u-run/2)*V+(v-.431)*U]
    const frame={W3,NF:[-V,0,U],NB:[V,0,-U],NR:[U,0,V]}
    FD.PARTS.cartNest(H,frame,run,.862,40)
    for(const b of [.033,.829]){
     for(const u of [.053,run/2,run-.053])cylA(A.solid,W3(u,b,0),W3(u,b,.662),.022,6,metal)
     cylA(A.solid,W3(.053,b,.662),W3(run-.053,b,.662),.023,6,metal)
    }
   })
   dock('바구니',lo+run+3.77,.72,.62,(x,z)=>{
    cub(x,z,.583,.482,.022,.093,ink)
    for(let i=0;i<9;i++){
     const y=.115+i*.059
     for(const s of [-1,1]){
      cub(x+s*.237,z,.023,.393,y,.18,'#657C7B')
      cub(x,z+s*.187,.457,.021,y,.176,'#456868')
      cub(x,z+s*.201,.505,.023,y+.17,.019,'#BDD1C8')
     }
    }
    for(const s of [-1,1]){
     for(const d of [-1,1])cylA(A.fine,[x+.137*d,.708,z+s*.185],[x+.137*d,.895,z+s*.064],.009,5,metal)
     cub(x,z+s*.064,.287,.018,.888,.018,metal)
    }
   })
   if(compact)v=mi+.706
   for(let j=0;j<10;j++){
    const u=compact?hi-.761-j*.937:axis?hi-.78-j*.837:j===9?lo+8.36:hi-.69-j*.937
    dock('창고대차',u,axis?.71:.886,axis?.886:.71,(x,z)=>{
     FD.flatCart(H,x-.355,x+.355,z-.443,z+.443)
    })
   }
   if(compact){
    for(const unit of groups[1])if(unit[2]>lo+7.52)shelf20(unit)
   }else{
    for(let j=0;j<2;j++)dock('롤테이너',lo+8.63+j*.991,.889,.889,(x,z)=>FD.rolltainer(H,x,z-.32,j+1))
    for(const unit of groups[1])shelf20(unit)
    if(id==='B2-26'){
     // 12/24 눈검사 B2: 방 가운데 약 260㎡가 빈 바닥 → 나갈 차례를 기다리는 롤테이너 두 무리(이미 있는 FD.rolltainer).
     // 동서 문 사이 길 6.4 m, 선반·대차 앞 1.7 m 넘게 비움.
     for(const zc of [-2.6,-1.65,5.65,6.6])for(let g=0;g<3;g++)for(let j=0;j<4;j++){
      const x=268.2+g*5.1+j*.991
      FD.rolltainer(H,x,zc-.32,(g+j+(zc>0?1:0))%3)
      block('롤테이너',x,zc,.889,.68,{id})
     }
    }
   }
  }else{
   const list=ma-mi>2.96?groups.flat():groups.sort((a,b)=>b.length-a.length)[0]
   for(const unit of list)stock(...unit)
  }
 }
 if(F.n==='B2'){
  // 12/24 눈검사 B2: 창고·쓰레기 분리실(4×45 m)은 북쪽 끝에만 압축기·분리수거 통이 있고 문 남쪽 18 m가 빈 바닥 → 서쪽 벽에 창고 선반(이미 있는 선반) 11칸.
  // 문(z -49.5) 앞 1.6 m와 동쪽 통로 3.4 m는 비움.
  for(let i=0;i<11;i++)stock('B2-22',254.425,-46.4+i*1.6,.48,1.5,1,0,i)
 }
 const cartQA20=(globalThis.cartQA20??={})[F.n]=[]
 for(const q of objects.filter(t=>t.k==='카트열')){
  const [x,z,X,Z]=q.b
  let minDist=1e5,near=''
  for(const t of objects)if(t!==q){
   const [a,b,A,B]=t.b??(t.position?[t.position[0]-.6,t.position[1]-.6,t.position[0]+.6,t.position[1]+.6]:[t.gate[0]-.72,t.gate[1]-.4,t.gate[0]+.72,t.gate[1]+.4])
   const d=Math.hypot(Math.max(0,x-A,a-X),Math.max(0,z-B,b-Z))
   if(d<minDist){minDist=d;near=t.k}
  }
  cartQA20.push([F.n,q.id,(x+X)/2,(z+Z)/2,X-x,Z-z,minDist,near])
  if(minDist<1.5)throw Error(F.n+' 카트 보관대 1.5m 이내 '+near)
 }
 if(cartQA20.length!==1)throw Error(F.n+' 카트 보관대 수량 '+cartQA20.length)
 for(const [x,z] of [[286.26,13.85],[312.07,13.85]])seat(x,z,0,1)
 for(const [x,z,nx,nz] of [[289.09,-56,-1,0],[310.91,-56,1,0],[284.72,15.35,1,0],[313.91,15.35,-1,0]]){
  PK.standBoard(H,{x,z,dx:nz,dz:-nx,nx,nz})
 }
 })()
