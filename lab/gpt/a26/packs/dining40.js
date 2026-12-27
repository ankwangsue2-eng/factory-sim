/* AN'S · 음식과 식기. 좌표는 m, 시간은 Day33 누적 분. */
;(function(G){
'use strict'
if (typeof location!=='undefined' && new URLSearchParams(location.search).get('food40')==='0') return
const {PI,sin,cos,min,max,sqrt,abs,hypot,atan2}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
const ivory=0xfff4dc, white=0xfffaf0, steel=0xc6cdd0, brass=0xe3b168, black=0x2b2627, herb=0x558539, lime=0x9bbd3b, skin=0x965637, toast=0xdf983b, red=0xdb3d22, coffee=0x5e2c17, berry=0xd82e42
// A part has a fixed support and an optional bite group. All pieces of one bite
// settle together. The same prototypes are instanced at every camera distance.
function model(){
 const pieces=[]
 let cut=null
 const set=(i,n,x,y,z)=>{cut=i==null?null:[i,n,x,y,z]}
 function piece(t,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,finish=0){
  pieces.push({t,c,x,y,z,w,h,d,ry,rx,rz,finish,cut})
 }
 const box=(...a)=>piece('box',...a), ball=(...a)=>piece('oval',...a)
 const disc=(c,x,y,z,r,h,d=r,...a)=>piece('disc',c,x,y,z,r,h,d,...a)
 const ring=(c,x,y,z,r,h,d=r,...a)=>piece('ring',c,x,y,z,r,h,d,...a)
 const shell=(c,x,y,z,r,h,d=r,...a)=>piece('shell',c,x,y,z,r,h,d,...a)
 const stick=(c,x,y,z,X,Y,Z,r,finish=0)=>{
  const a=X-x,b=Y-y,d=Z-z
  disc(c,(X+x)/2,(Y+y)/2,(Z+z)/2,r,hypot(a,b,d),r,atan2(a,d),atan2(hypot(a,d),b),0,finish)
 }
 return {pieces,box,ball,disc,ring,shell,stick,set}
}
function recipe(s){
 if(/빙수/.test(s))return 'ice'
 if(/롤케이크/.test(s))return 'roll'
 if(/케이크|티라미수|조각|쇼트|갸또/.test(s))return 'cake'
 if(/스콘|쿠키|페이스트리|크루아상|소금빵|마들렌|버터빵|브리오슈|베이글/.test(s))return 'bake'
 if(/참치|사시미|오마카세/.test(s))return 'sushi'
 if(/하가우|시우마이|샤오룽/.test(s))return 'dumpling'
 if(/라멘|탄탄|냉면/.test(s))return 'soup'
 if(/된장|우렁/.test(s))return 'stew'
 if(/파스타|파파르델레/.test(s))return 'pasta'
 if(/피자|녹두전/.test(s))return 'pizza'
 if(/가라아게|튀김/.test(s))return 'fry'
 if(/샐러드/.test(s))return 'salad'
 if(/구이/.test(s))return 'fish'
 if(/솥밥|비빔|덮밥|볶음밥|제육/.test(s))return 'rice'
 if(/한우|특판|스테이크/.test(s))return 'steak'
 if(/아이스|모히토|에이드|칵테일|주스|소다|냉차|하이볼|콜드브루/.test(s))return 'glass'
 if(/커피|라떼|카노|드립|차|초코|티|카푸치노|에스프레소|코코아/.test(s))return 'cup'
 return ''
}
function placeSetting(shop,s,tray=true){
 const m=model(),{box,ball,disc,ring,shell,stick,set}=m,k=recipe(s)
 const dark=shop==='7F-34'||shop==='7F-02'||shop==='B',sweet=/ice|cake|bake|roll/.test(k),glass=k==='glass',drink=glass||k==='cup',western=shop==='R'||shop==='7F-35'||sweet||drink
 const edge=({'7F-01':0xe29886,'7F-02':0x78a6a3,'7F-03':0x984824,'7F-05':0x253f60,'7F-08':0x678655,'7F-29':steel,'7F-32':0x493d37,'7F-34':0x44312a,'7F-35':0x274f4a,'7F-39':0x4a7256,'7F-40':0x58694a,R:brass,B:brass,C:0x39728d})[shop]||0xb06c49
 if(tray){
  box(dark?0x432e28:0x8d563c,0,-.020,0,.333,.016,.196,0,0,0,2)
  box(dark?0x58413a:0xbd8251,0,-.0115,0,.314,.001,.182,0,0,0,2)
  for(const j of [-1,1]){
   box(dark?0x684333:0xab6943,j*.163,-.005,0,.008,.035,.194,0,0,0,2)
   box(0x754830,0,-.009,j*.095,.32,.016,.006,0,0,0,2)
   for(const i of [-1,1])box(0x392627,j*.143,0,i*.066,.027,.016,.048)
  }
  // napkin, spoon or fork and chopstick rest stay inside the grip pads
  box(0xe7dfcd,.110,-.009,0,.034,.004,.133)
  if(western||k==='stew'||k==='rice'||k==='ice'){
   box(steel,.106,-.003,.006,.007,.004,.121,0,0,0,1)
   if(drink||k==='ice'||k==='stew'||k==='rice')ball(steel,.106,-.002,-.059,.012,.003,.018,0,0,0,1)
   else for(let i=-1;i<2;i++)box(steel,.106+.005*i,-.002,-.062,.003,.003,.022)
  }
  if(!western){
   box(edge,.119,-.003,-.026,.025,.008,.010)
   for(const j of [0,1])box(shop==='7F-02'?0x594022:0xd0a069,.116+.006*j,.003,.001,.004,.004,.157,.026,0,0,2)
  }
  if(!drink){
   const x=-.114
   shell(sweet?white:ivory,x,-.011,0,.028,.023)
   ring(edge,x,.012,0,.028,.0016)
   set(-1,0,x,-.006,0)
   disc(sweet?berry:k==='sushi'||k==='dumpling'?0x50241a:0xae451e,x,.002,0,.022,.012)
   for(let i=0;i<4;i++)ball(i%2?0xf5c764:0xa53018,x+.01*cos(i*2),.009,.01*sin(i*2),.005,.003,.004)
   set(null)
  }
 }
 const base=tray?-.011:0
 const bowl=['rice','soup','ice','stew','salad'].includes(k)
 const pottery= /솥밥|된장/.test(s)?black:/냉면/.test(s)?0xacbfc5: k==='soup'?0x303951:k==='salad'?0x94bbb6:k==='ice'?0x93c4ce:ivory
 const dy=bowl?.057:k==='dumpling'?.031:.012
 const h=base+dy
 if(k==='sushi'){
  box(0x263837,0,base+.006,0,.166,.012,.138,0,0,0,3)
  for(let j of [-1,1])box(edge,0,h+.001,j*.065,.162,.002,.002)
 }else if(k==='dumpling'){
  disc(0xa15a27,0,base+.005,0,.084,.010)
  shell(0xe2a452,0,base+.007,0,.084,.032)
  for(let i=0;i<4;i++)ring(i===2?0x9c5625:0xf2c581,0,base+.011+i*.009,0,.066+i*.006,.002)
  disc(ivory,0,h-.002,0,.073,.004)
 }else{
  disc(bowl?pottery:ivory,0,base+.002,0,bowl?.054:.057,.004)
  shell(bowl?pottery:ivory,0,base+.003,0,.084,dy-.003,.084,0,0,0,1)
  ring(edge,0,h,0,.083,.0016)
  if(!bowl)ring(edge,0,h-.003,0,.072,.0007)
  if(/솥밥|된장/.test(s))for(let i of [-1,1])box(black,.086*i,h-.01,0,.018,.008,.032)
 }
 const y=h-(bowl?.012:k==='dumpling'||k==='sushi'?0:.008)
 const bite=(i,n,x,z,level=y)=>set(i,n,x,level,z)
 function leaf(x,Y,z,a=0,c=herb,r=.013){
  ball(c,x,Y,z,r,.0028,r*.52,a,.1,.18,3)
  stick(lime,x-r*.75*cos(a),Y+.001,z+r*.75*sin(a),x+r*.75*cos(a),Y+.004,z-r*.75*sin(a),.00065)
 }
 function slice(x,Y,z,r){
  disc(0xffdb39,x,Y,z,r,.004)
  disc(ivory,x,Y+.0022,z,r*.88,.001)
  for(let j=0;j<7;j++){const a=j*TAU/7;ball(0xf6c446,x+cos(a)*r*.48,Y+.003,z-sin(a)*r*.48,r*.32,.001,r*.16,a)}
 }
 if(drink){
  const cold=/레몬|모히토|에이드|하이볼|사워/.test(s),match=s.includes('말차'),blackCoffee=/아메리|드립/.test(s)
  const H=glass?.122:.076,R=glass?.036:.043,b=y+.003
  const col=cold?s.includes('모히토')?0xc9d865:0xffbc3a:match?0x799a45:blackCoffee?0x402418:0xab673b
  disc(glass?0x9fbcc3:ivory,0,b,0,R*.66,.005)
  if(!glass){
   shell(white,0,b,0,R,H)
   ring(edge,0,b+H-.008,0,R*.99,.002)
   ring(ivory,R*.996,b+H*.52,0,.019,.004,.021,0,PI/2)
  }else{
   for(let j=0;j<8;j++){
    const a=j*PI/4;stick(0xc2e2e5,.027*cos(a),b,.027*sin(a),R*cos(a),b+H,R*sin(a),j%2?.0008:.0013,1)
   }
   ring(steel,0,b+.004,0,.028,.002)
   stick(s.includes('모히토')?herb:0xe3b474,-.012,b+.005,.008,-.027,b+H+.04,.019,.0026)
  }
  ring(glass?0xdcf2f2:ivory,0,b+H,0,R,.002)
  const Y=b+H-.009
  set(-1,0,0,b,0)
  disc(cold?col:match?0xe7edc3:glass?0xe9c28e:coffee,0,(Y+b)/2,0,R*.74,Y-b)
  disc(col,0,Y-.012,0,R*.9,.024,R*.9,0,0,0,1)
  ring(cold?0xffef8c:0xdfb16f,0,Y,0,R*.84,.0016)
  if(glass){
   for(let i=0;i<4;i++)box(i%2?0xe8e8cb:0xd3c996,.016*cos(i*1.57),Y+.001,.015*sin(i*1.57),.018,.015,.016,i,.21,.13,1)
   if(cold){slice(.009,Y+.011,-.004,.023);leaf(-.011,Y+.014,.01,.2);leaf(-.012,Y+.015,.001,1.3,lime)}
  }else if(!blackCoffee){
   for(let i=0;i<4;i++)for(const j of [-1,1])ball(0xffebc5,j*.009,Y+.001,i*.01-.014,.017-.002*i,.0012,.0055,j*.42)
   stick(ivory,0,Y+.002,-.022,0,Y+.002,.024,.001)
  }else for(let i=0;i<8;i++)ball(toast,.028*cos(i*.16),Y+.0005,.026*sin(i*.16),.001+i%3*.0006,.0008,.0015)
 }else if(k==='sushi'){
  const tuna=s.includes('참치'),raw=s.includes('사시미'),n=tuna?3:4
  for(let i=0;i<n;i++){
   const x=tuna?0:(i%2-.5)*.073,z=tuna?(i-1)*.041:(i<2?-.026:.024),a=raw?.24:-.1
   bite(i,n,x,z)
   if(!raw)ball(0xfff6dc,x,y+.011,z,.034,.011,.018,a,0,0,3)
   const yy=y+(raw?.009:.024),c=(tuna?[0xa72734,0xce4051,0xf78979]:[0xf17848,0xbd2930,0xf9caa7,0xee855e])[i]
   ball(c,x,yy,z,tuna?.048:.036,.009,.019,a,0,0,1)
   for(let j=-2;j<=2;j++)box(0xffd9b8,x+j*.009,yy+.008-abs(j)*.00055,z,.0017,.0015,.021,.44+a)
   if(i===1)leaf(x+.006,yy+.01,z,.17,herb,.008)
  }
 }else if(k==='dumpling'){
  const shumai=s.includes('시우'),har=s.includes('하가'),n=shumai?6:5
  for(let i=0;i<n;i++){
   const a=TAU*i/n,x=.048*cos(a),z=.048*sin(a)
   bite(i,n,x,z)
   ball(shumai?0xf6b14b:0xffe8bc,x,y+.018,z,.021,.019,.022)
   for(let j=0;j<7;j++){
    const q=j*TAU/7
    ball(j%2?0xffe6bf:0xfff1d6,x+.012*cos(q),y+.026,z+.012*sin(q),.011,.012,.004,-q+.34,0,-.34)
   }
   ball(shumai?0xf8701b:har?0xffb48e:0xe7ca94,x,y+.035,z,.009,.004,.009)
   if(shumai)ball(herb,x+.005,y+.038,z,.004,.004,.004)
  }
 }else if(k==='roll'||k==='cake'||k==='bake'){
  const green=s.includes('쑥'),cocoa=s.includes('티라'),swirl=k==='roll'
  if(swirl){
   for(let j=0;j<3;j++){
    const x=(j-1)*.041;bite(j,3,x,0)
    for(let i=0;i<5;i++)disc(i%2?ivory:0xd38a39,x+.0003*i,y+.042,0,.041-.008*i,.039+i*.0004,.041-.008*i,0,0,PI/2,3)
    ball(berry,x,y+.083,0,.011,.01,.011)
   }
  }else for(let i=0;i<4;i++){
   const x=(i%2-.5)*.056,z=(i<2?-.5:.5)*.049;bite(i,4,x,z)
   if(k==='bake'){
    ball(0xb96d30,x,y+.019,z,.032,.02,.029,i,0,.11,3)
    ball(0xe1a763,x,y+.03,z,.029,.015,.028,i,.18,0,3)
    for(let j=0;j<5;j++)ball(j%2?0x835231:ivory,x+.016*cos(j*1.26),y+.042,z+.015*sin(j*1.26),.003,.002,.002)
   }else{
    const color=green?0x738344:cocoa?0x633323:0xd98171
    for(let j=0;j<5;j++)box(j%2?ivory:color,x,y+.006+.012*j,z,.056,.012,.049,0,0,0,j%2?0:3)
    ball(white,x,y+.063,z,.015,.009,.014)
    ball(cocoa?coffee:berry,x,y+.074,z,.010,.009,.010,0,0,0,1)
    if(!cocoa)leaf(x+.011,y+.073,z,.6)
   }
  }
 }else if(k==='ice'){
  const fruit=s.includes('딸기'),sesame=s.includes('흑임자')
  set(-1,0,0,base+.008,0)
  ball(sesame?0x92817b:white,0,y-.001,0,.074,.051,.071,0,0,0,3)
  for(let i=0;i<14;i++){
   const a=2.4*i,r=.015*sqrt(i),x=r*cos(a),z=r*sin(a),Y=y+.049-r*.27
   bite(i,14,x,z,base+.008)
   if(fruit){
    ball(berry,x,Y,z,.014,.017,.012,a,.25,.25,1)
    for(let j=0;j<3;j++)ball(0xffce7b,x+.006*cos(2*j),Y+.015,z+.006*sin(2*j),.0014,.001,.0014)
   }else if(i%3)box(sesame?0x514143:0xe8b970,x,Y,z,.02,.018,.022,a,.19,.18,3)
   else ball(0x8c342f,x,Y,z,.011,.01,.01)
  }
 }else if(bowl||k==='pasta'){
  const noodle=k==='soup'||k==='pasta',cold=s.includes('냉면'),rice=k==='rice',stew=k==='stew',hot=/비빔냉면|탄탄|회냉|라구|제육/.test(s)
  const color=rice?0xffedc5:hot?0xb73e1c:cold?0xab875d:stew?0x923c1b:k==='salad'?0x53682e:s.includes('미소')?0xc67639:0xe9bd7a
  const low=base+.006
  set(-1,0,0,low,0)
  disc(color,0,(y+low)/2,0,.068,max(.002,y-low),.068,0,0,0,rice?3:1)
  if(noodle){
   for(let i=0;i<10;i++){
    const a=i*2.4,x=.021*cos(a),z=.02*sin(a)
    bite(i,10,x,z,low)
    ring(cold?hot?0xe56e38:0x846141:i%2?0xffdc84:0xf6b553,x,y+.001+i*.0011,z,.038,.0023,.022,a,.125,.085)
   }
  }
  for(let i=0;i<9;i++){
   const a=TAU*i/9,x=.046*cos(a),z=.046*sin(a),Y=y+(noodle?.015:.005)
   bite(i,9,x,z,low)
   if(k==='salad'||/쌈 정식/.test(s)){
    leaf(x,Y+.003,z,-a,i%2?0x629a46:0x8bae39,.022)
    ball(i%2?red:ivory,x,Y+.009,z,.009,.009,.009,0,0,0,1)
   }else if(stew){
    box(i%2?0xffe3b2:0x96a54d,x,Y,z,.018,.012,.02,a)
    ring(herb,x,Y+.007,z,.007,.0017)
   }else if(rice){
    for(let j=0;j<5;j++)ball(i%2?ivory:0xffd797,x+.015*cos(j*1.25),Y,z+.017*sin(j*1.25),.005,.003,.002,j)
    if(/비빔|볶음/.test(s))box([0x5a7438,0xf87929,0xa65421][i%3],x,Y+.005,z,.028,.006,.007,a)
   }else if(k==='pasta'){
    const clam=s.includes('봉골레')
    ball(clam?0x474645:hot?0x972e1a:0xb28254,x,Y,z,.013,.007,.009,a)
    ball(clam?0xf6c185:hot?0xe96634:ivory,x,Y+.005,z,.009,.005,.007,a)
    leaf(x,Y+.01,z,a,herb,.009)
   }else if(i<3&&!cold){
    disc(0x904632,x,Y,z,.019,.005)
    disc(0xf1b899,x,Y+.003,z,.016,.003)
    ring(0xc16748,x,Y+.005,z,.011,.0014)
   }else if(i>4)box(cold?0x94bd50:0x275338,x,Y,z,.025,.006,.009,a,.25)
   else ring(herb,x,Y,z,.007,.002)
  }
  const roast=/장어|소고기|도미|제육|전복/.test(s)
  if(roast)for(let j=0;j<4;j++){
   const x=(j-1.5)*.022;bite(j,4,x,0,low)
   ball(/전복|도미/.test(s)?0xe2bc84:hot?0xc34817:0x8f4227,x,y+.013,0,.014,.01,.038,.24,.1,0,1)
   for(let m=-1;m<=1;m++)box(0x703a21,x,y+.022,m*.012,.014,.0017,.002,.36)
  }
  if(k==='soup'||/비빔|볶음/.test(s)){
   bite(1,3,0,0,low)
   ball(white,0,y+.022,0,.027,.012,.022)
   ball(0xff9f12,0,y+.032,0,.014,.006,.014,0,0,0,1)
  }
  bite(0,3,.015,0,low);leaf(.012,y+.025,.007,.7)
  for(let i=0;i<5;i++)ring(herb,-.027+.009*i,y+.019,-.024+.005*cos(i),.005,.0016)
 }else if(k==='pizza'){
  const pie=s.includes('피자')
  for(let i=0;i<6;i++){
   const a=TAU*i/6,x=.042*cos(a),z=-.042*sin(a)
   bite(i,6,x,z)
   m.pieces.push({t:'wedge',c:toast,x:0,y:y+.006,z:0,w:.076,h:.012,d:.076,ry:a,rx:0,rz:0,finish:3,cut:[i,6,x,y,z]})
   ball(pie?red:0xdeaf45,x*.8,y+.013,z*.8,.033,.004,.018,a)
   ball(pie?white:0x8d582a,x,y+.017,z,.014,.005,.011,a)
   leaf(x+.007,y+.021,z,a,herb,.011)
  }
 }else if(k==='fry'){
  const potato=s.includes('감자'),chicken=s.includes('가라'),n=potato?12:6
  for(let i=0;i<n;i++){
   const x=(i%6-2.5)*.018,z=(i<6?-.012:.012)
   bite(i,n,x,z)
   if(potato)box(i%2?0xf2b339:0xffd077,x,y+.007+(i<6?0:.012),z,.012,.013,.072+.004*(i%4),sin(i)*.2,.07,0,3)
   else{
    const X=.047*cos(i*1.047),Z=.043*sin(i*1.047)
    ball(0xbc6527,X,y+.015,Z,.022,.017,.018,i,0,0,3)
    for(let j=0;j<4;j++)ball(j%2?0xf2b642:toast,X+.012*cos(j*1.57),y+.026,Z+.012*sin(j*1.57),.008,.009,.008,i,0,0,3)
    if(!chicken)box(0xe05326,X*1.32,y+.021,Z*1.32,.018,.01,.015,i)
   }
  }
  bite(2,4,0,0);slice(0,y+.014,0,.022)
 }else if(k==='fish'||k==='steak'){
  const fish=k==='fish',beef=s.includes('갈비'),darkFish=s.includes('고등어')
  for(let j=0;j<5;j++){
   const x=.022*(j-2),z=.009+.005*sin(j),d=.036-.004*abs(j-2)
   bite(j,5,x,z)
   ball(fish?0xffdbab:0xc5523a,x,y+.011,z,.016,.012,d,.17,0,0,1)
   ball(fish?darkFish?0x726e60:0xe9ad62:beef?0xb66030:0x934325,x,y+.018,z,.014,.008,d,.15,0,0,3)
   for(let i=-1;i<2;i++)box(fish?0xdbab6c:0x542011,x+.002*i,y+.026-abs(i)*.001,z+.011*i,.017,.0018,.0027,-.4)
   if(j%2===0)ball(brass,x+.004,y+.027,z,.002,.001,.002)
  }
  bite(0,2,0,-.039);leaf(.013,y+.007,-.041,.14,herb,.024)
  if(fish)slice(-.018,y+.006,-.041,.021)
  else for(let j=-1;j<=1;j++){
   stick(j?herb:lime,-.047,y+.005,-.05+j*.006,.019,y+.011,-.045+j*.006,.003)
   ball(herb,-.048,y+.006,-.05+j*.006,.008,.004,.003,-.11)
  }
  bite(1,2,.027,-.039);ball(red,.035,y+.014,-.039,.014,.014,.014,0,0,0,1);leaf(.035,y+.028,-.039,1,herb,.007)
 }
 if(bowl)for(const p of m.pieces)if(p.cut&&p.cut[0]>=0)p.sink=y-base-.009
 return m.pieces
}
// Four vec4 attributes per instance. Draw lists contain complete recipes, never
// a second representation picked from camera zoom. Buffers grow on demand.
function layer(T,scene){
 const root=new T.Group(),bins={},cache=new Map()
 root.name='AN’S · 상차림 40'
 scene.add(root)
 const matrix=new T.Matrix4(),euler=new T.Euler(),axis=new T.Matrix4()
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{encode:{value:0}},
  vertexShader:`
   attribute vec4 ax,ay,az,tint;
   varying vec3 n,p;varying vec4 col;
   void main(){
    mat3 basis=mat3(ax.xyz,ay.xyz,az.xyz);
    vec3 q=basis*position+vec3(ax.w,ay.w,az.w);
    n=normalize(basis*(normal/max(vec3(1.e-12),vec3(dot(ax.xyz,ax.xyz),dot(ay.xyz,ay.xyz),dot(az.xyz,az.xyz)))));
    p=position;col=tint;
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
   }`,
  fragmentShader:`
   precision highp float;
   varying vec3 n,p;varying vec4 col;uniform float encode;
   void main(){
    vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
    vec3 L=normalize(vec3(-.51,.87,.36));
    float diffuse=.61+.17*N.y+.31*max(0.,dot(N,L))+.12*max(0.,dot(N,vec3(.74,.4,-.68)));
    vec3 V=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    float spec=pow(max(0.,dot(normalize(L+V),N)),26.);
    float grain=fract(dot(fract(floor(p*54.)*.31831),vec3(13.21,8.32,31.52)));
    float fade=1.-smoothstep(.025,.11,length(fwidth(p)));
    float f=floor(col.w);
    float loss=fract(col.w)*2.;
    if(loss>0.&&fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))<loss)discard;
    if(f>1.5&&f<2.5)diffuse+=fade*(.052*sin(98.*p.z+7.*sin(4.*p.x)+p.y)+.027*sin(34.*p.z));
    else diffuse+=fade*(grain-.5)*(f>2.5?.25:.055);
    vec3 c=col.rgb*diffuse+spec*(f>.5&&f<1.5?.27:.07);
    gl_FragColor=vec4(mix(clamp(c,0.,1.),pow(max(c,vec3(0.)),vec3(2.2)),encode),1.);
   }`
 })
 material.extensions.derivatives=true
 function shape(t){
  if(t==='box')return new T.BoxGeometry()
  if(t==='oval')return new T.SphereGeometry(1,12,7)
  if(t==='disc')return new T.CylinderGeometry(1,1,1,18)
  if(t==='ring')return new T.LatheGeometry(Array.from({length:6},(_,i)=>new T.Vector2(1+.046*cos(TAU*i/5),sin(TAU*i/5))),20)
  if(t==='shell')return new T.LatheGeometry([[0,0],[.64,0],[.81,.22],[.98,.78],[1,1],[.947,1],[.88,.62],[.71,.11],[0,.11]].map(p=>new T.Vector2(...p)),20)
  const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,1,-.508,.508,false);s.lineTo(0,0)
  return new T.ExtrudeGeometry(s,{depth:1,steps:1,curveSegments:3,bevelEnabled:false}).rotateX(-PI/2).translate(0,-.5,0)
 }
 // 화면에서 반 점보다 작은 조각만 안 그림(fine45): 꼭짓점은 그대로, 세모 차례만 몇 벌을 한 줄로 이어 두고 그리기 직전에 쓸 토막만 고름.
 // cuts = 벌마다 [둘레 건너뛰기, 남길 줄들]. 오차 = 온 모양의 꼭짓점이 줄인 겉에서 가장 먼 거리(크기 1 기준, 실제로 잼). flat = 높이가 폭의 1/4 도 안 되는 것(접시 테·잎)은 높이를 1/4 로 눌러 잼.
 const cuts45={oval:[12,7,[2,[0,1,2,3,4,5,6,7]],[2,[0,2,3,4,5,7]],[2,[0,2,5,7]],[3,[0,3,7]]],ring:[20,5,[2,[0,1,2,3,4,5],1],[2,[0,2,3,5],1],[4,[0,2,3,5],1]],shell:[20,8,[2,[0,1,3,5,7,8],1],[4,[0,1,4,7,8],1]]}
 function levels45(t,proto,flat){
  const ix=Array.from(proto.index?.array||[]),P=proto.attributes.position,n=P.count,out=[[0,0,ix.length]],c=cuts45[t]
  if(!ix.length||!G.Fine45?.on)return {ix,out}
  const lists=[]
  if(c){
   const [cols,rows]=c
   for(const [step,keep,lathe] of c.slice(2)){
    // SphereGeometry 는 줄마다, LatheGeometry 는 둘레마다 꼭짓점이 놓임
    const at=lathe?(i,j)=>i*(rows+1)+j:(i,j)=>j*(cols+1)+i,L=[]
    if(n!==(cols+1)*(rows+1))break
    for(let i=0;i<cols;i+=step)for(let k=1;k<keep.length;k++){
     const a=at(i,keep[k-1]),b=at(i+step,keep[k-1]),d=at(i,keep[k]),e=at(i+step,keep[k])
     for(const f of [[a,b,d],[b,e,d]]){const [x,y,z]=f.map(v=>new T.Vector3().fromBufferAttribute(P,v));if(y.sub(x).cross(z.sub(x)).lengthSq()>1e-9)L.push(...f)}
    }
    lists.push(L)
   }
  }else if(t==='disc'){
   // CylinderGeometry(18): 옆면 19×2, 위·아래 뚜껑은 가운데 18 + 둘레 19
   for(const step of [3]){
    const L=[],N=18
    if(n!==2*(N+1)+2*(2*N+1))break
    for(let i=0;i<N;i+=step){const a=i,b=i+step,d=i+N+1,e=b+N+1;L.push(a,d,b,d,e,b)}
    for(let cap=0;cap<2;cap++){const o=2*(N+1)+cap*(2*N+1);for(let i=0;i<N;i+=step)L.push(o+i,o+N+i,o+N+i+step)}
    lists.push(L)
   }
  }
  const tri=new T.Triangle(),v=new T.Vector3(),q=new T.Vector3(),N=proto.attributes.normal
  // 셰이더가 앞뒤 면을 보고 빛 방향을 뒤집으므로, 감는 방향을 원래 세모와 같게
  const facing=(L,f)=>{tri.a.fromBufferAttribute(P,L[f]);tri.b.fromBufferAttribute(P,L[f+1]);tri.c.fromBufferAttribute(P,L[f+2]);if(tri.getArea()<1e-6)return 0;tri.getNormal(v);let d=0;for(let k=0;k<3;k++)d+=v.dot(q.fromBufferAttribute(N,L[f+k]));return Math.sign(d)}
  let way=0;for(let f=0;f<ix.length;f+=3)way+=facing(ix,f)
  for(const L of lists){
   for(let f=0;f<L.length;f+=3)if(facing(L,f)*way<0){const k=L[f];L[f]=L[f+1];L[f+1]=k}
   let e=0;const lay=x=>{if(flat)x.y*=.25;return x}
   for(let i=0;i<n;i++){
    lay(v.fromBufferAttribute(P,i));let best=9
    for(let f=0;f<L.length;f+=3){lay(tri.a.fromBufferAttribute(P,L[f]));lay(tri.b.fromBufferAttribute(P,L[f+1]));lay(tri.c.fromBufferAttribute(P,L[f+2]));tri.closestPointToPoint(v,q);best=min(best,q.distanceTo(v))}
    e=max(e,best)
   }
   if(e<=out[out.length-1][0])continue
   out.push([e,ix.length,L.length]);for(const i of L)ix.push(i)
  }
  return {ix,out}
 }
 const view45=new T.Vector4()
 function density45(renderer,camera){
  const e=camera.projectionMatrix.elements;if(!camera.isOrthographicCamera)return Infinity
  renderer.getCurrentViewport(view45);const v=Math.max(Math.abs(e[0])*view45.z,Math.abs(e[5])*view45.w)*.5
  return v>0?v:Infinity
 }
 const protos=new Map()
 function make(t,size,key,flat){
  const id=t+flat;if(!protos.has(id)){const g=shape(t);protos.set(id,[g,levels45(t,g,flat)])}
  const [proto,fine]=protos.get(id),geo=new T.InstancedBufferGeometry()
  if(proto.index)geo.setIndex(protos.get(id)[2]||(protos.get(id)[2]=new T.BufferAttribute(new Uint16Array(fine.ix),1)))
  for(const a of ['position','normal'])geo.setAttribute(a,proto.attributes[a])
  const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.name='상차림 '+t
  mesh.onBeforeRender=(renderer,_,camera)=>{
   if(fine.out.length>1){const px=density45(renderer,camera)*size;let l=0;while(l+1<fine.out.length&&px*fine.out[l+1][0]<.25)l++;geo.setDrawRange(fine.out[l][1],fine.out[l][2])}
   const encoding=renderer.getRenderTarget()?.texture.encoding??renderer.outputEncoding
   material.uniforms.encode.value=encoding===T.sRGBEncoding?0:1
  }
  root.add(mesh)
  return bins[key]={geo,mesh,n:0,size:0,array:null}
 }
 function grow(b){
  b.size=b.size?b.size*2:64
  const a=new Float32Array(b.size*16)
  if(b.array){a.set(b.array);b.geo.dispose()}
  b.array=a
  b.buffer=new T.InstancedInterleavedBuffer(a,16).setUsage(T.DynamicDrawUsage)
  ;['ax','ay','az','tint'].forEach((key,i)=>b.geo.setAttribute(key,new T.InterleavedBufferAttribute(b.buffer,4,i*4)))
 }
 function begin(linear=true){
  material.uniforms.encode.value=linear?1:0
  for(const k in bins)bins[k].n=0
 }
 function draw(parts,x,y,z,a,remain=1,scale=1,M=null,coverage=1){
  if(scale<=0)return
  if(M)axis.copy(M);else axis.makeRotationY(a)
  for(const p of parts){
   let X=p.x,Y=p.y,Z=p.z,w=p.w,h=p.h,d=p.d
   if(p.cut){
    const [i,n,ox,oy,oz]=p.cut
    const r=i<0?remain:smooth(remain*n-i)
    if(r<=0)continue
    // Liquid level, then individual toppings or bites. Never shrink the dish.
    const ry=r,rx=i<0?.78+.22*r:sqrt(r)
    X=ox+(X-ox)*rx;Z=oz+(Z-oz)*rx;Y=oy+(Y-oy)*ry
    if(i>=0&&p.sink){Y-=(1-remain)*p.sink*r;X*=.8+.2*remain;Z*=.8+.2*remain}
    w*=rx;d*=rx;h*=ry
   }
   // 크기가 비슷한 것끼리(두 배 칸) 묶어, 묶음마다 가장 큰 것의 오차로 벌을 고름
   const plain=p.t==='box'||p.t==='wedge',z=plain?0:Math.ceil(Math.log2(max(w,h,d,1e-4)*scale)),flat=!plain&&h*4<=max(w,d)?1:0,key=p.t+z+'/'+flat,b=bins[key]||make(p.t,2**z,key,flat)
   if(b.n===b.size)grow(b)
   const A=b.array,i=16*b.n++,B=axis.elements
   matrix.makeRotationFromEuler(euler.set(p.rx,p.ry,p.rz,'YXZ')).premultiply(axis)
   const R=matrix.elements
   for(let l=0;l<3;l++){
    A[i+l]=w*scale*R[l];A[i+4+l]=h*scale*R[4+l];A[i+8+l]=d*scale*R[8+l]
   }
   A[i+3]=x+scale*(X*B[0]+Y*B[4]+Z*B[8])
   A[i+7]=y+scale*(X*B[1]+Y*B[5]+Z*B[9])
   A[i+11]=z+scale*(X*B[2]+Y*B[6]+Z*B[10])
   A[i+12]=(p.c>>16&255)/255;A[i+13]=(p.c>>8&255)/255;A[i+14]=(p.c&255)/255;A[i+15]=p.finish+10*(1-coverage)*.05
  }
 }
 function dish(shop,s,tray=true){
  const key=shop+'|'+s+'|'+tray
  if(!cache.has(key))cache.set(key,placeSetting(shop,s,tray))
  return cache.get(key)
 }
 function end(){
  let count=0,bytes=0,tri=0
  for(const k in bins){
   const b=bins[k];b.mesh.visible=b.n>0;b.geo.instanceCount=b.n;bytes+=b.array.byteLength
   if(!b.n)continue
   b.buffer.updateRange.count=b.n*16;b.buffer.needsUpdate=true
   count+=b.n;tri+=b.n*(b.geo.index?Math.min(b.geo.drawRange.count,b.geo.index.count):b.geo.attributes.position.count)/3
  }
  root.userData.food40={count,bytes,tri,recipes:cache.size}
 }
 function dispose(){root.removeFromParent();for(const k in bins)bins[k].geo.dispose();material.dispose();cache.clear()}
 return {root,begin,draw,dish,end,dispose}
}
// Table6 puts a tray, the meal, a cup, cutlery and (sometimes) steam in the
// same draw. Keep the existing bone transforms and only replace meal chunks.
// Neither the simulation nor its movement and seating records are written.
function localView(T,L,k){
 const scene=L.scene,group=scene?.getObjectByName('AN’S • 푸드홀')
 const D=G.FOODS6_DATA,defs=G.Kitchen33Floors?.[k]?.units
 if(!group||!D||(!defs&&k!=='11F'))return
 const plate=layer(T,scene),matrix=new T.Matrix4(),codes=[],bySeat=new Map()
 const choices=new Map((defs||[]).map(s=>[s.id,s.dishes.map(d=>d.name)]))
 if(k==='11F')choices.set('아트 카페',['아메리카노','카페 라떼','전통차','레몬 에이드'])
 const plan=G.PEOPLE_FLOOR?.[k]?.F?.counters?.filter(s=>choices.has(s.title))||[]
 const at=new WeakMap(),seen=new Set(),near=[]
 function before(){
  plate.begin()
  const source=group.children[0],slots=source.material.uniforms.slot.value.image.data
  if(!codes.length){
   if(!Number.isFinite(D.items.dish_cake.l[0][0][3])){plate.end();return}
   for(const name in D.items)if(name.startsWith('dish_'))for(const r of D.items[name].l[0])
    for(let j=0;j<r[4];j++)codes[r[3]+j]=name
  }
  near.length=0
  for(const guest of L.sim?.active||[]){
   if(!guest.food8)continue
   const q=guest.slot?.q,seat=q&&guest.chair>=0&&['eat','billWait','returnWait'].includes(guest.state)
   near.push({guest,x:seat?q[0]+.415*sin(q[2]):guest.rx,z:seat?q[1]+.415*cos(q[2]):guest.ry,seat})
  }
  seen.clear()
  for(const m of group.children){
   if(!m.visible)continue
   const geo=m.geometry,I=geo.getAttribute('aI')
   if(!I)continue
   const A=I.array
   let j=0
   for(let n=0;n<geo.instanceCount;n++){
    const part=A[n*2],id=A[n*2+1]
    if(!codes[part]){
     A[j++]=part;A[j++]=id;continue
    }
    if(seen.has(id))continue
    seen.add(id)
    const i=id*16,x=slots[i+3],y=slots[i+7],z=slots[i+11]
    let person=null,best=.48*.48
    for(const a of near){
     const d=(a.x-x)**2+(a.z-z)**2
     if(d<best){person=a;best=d}
    }
    const key=Math.round(50*x)*100000+Math.round(50*z),who=person?.guest
    let shop=who?.slot?.shop?.title||who?.s?.title||who?.eatery6?.title
    if(!choices.has(shop)){
     best=Infinity
     for(const c of plan){
      const d=(c.counter[0]-x)**2+(c.counter[1]-z)**2
      if(d<best){best=d;shop=c.title}
     }
    }
    let order=who?.food8&&at.get(who.food8)||bySeat.get(key)
    if(!order||person?.seat&&who.id!==order.id){
     const list=choices.get(shop)||choices.values().next().value
     order={id:who?.id,shop,s:list[(who?.id??0)%list.length]}
    }
    if(who?.food8)at.set(who.food8,order)
    if(person?.seat)bySeat.set(key,order)
    matrix.set(slots[i],slots[i+1],slots[i+2],0,slots[i+4],slots[i+5],slots[i+6],0,slots[i+8],slots[i+9],slots[i+10],0,0,0,0,1)
    const [u,v,w]=D.bowl
    const shift=person?.seat?top(order.shop)-.74:0
    const amount=slots[i+15]>.5?0:clamp((slots[i+12]-.062)/.938)
    plate.draw(plate.dish(order.shop,order.s,false),x+slots[i]*u+slots[i+1]*v+slots[i+2]*w,y+shift+slots[i+4]*u+slots[i+5]*v+slots[i+6]*w,z+slots[i+8]*u+slots[i+9]*v+slots[i+10]*w,0,amount,1.16,matrix)
   }
   geo.instanceCount=j/2
  }
  plate.end()
 }
 return {scene,before,dispose:plate.dispose}
}
// The service and dining clocks are the same across seeks and floor switches.
function meal(v,t){
 const duration=max(.001,v.leave-v.done)
 const p=clamp((t-v.done)/duration)
 const bites=min(12,max(3,Math.ceil(duration/2.58)))
 const q=clamp((p-.025)/.82)*bites
 const u=(Math.floor(q)+smooth(q%1))/bites
 return {remaining:1-u,lift:smooth((t-v.leave+min(1.4,duration*.13))/min(1.4,duration*.13)),coverage:smooth((t-v.start+1.5)/.94)*(1-smooth((t-v.leave-.8)/1.3))}
}
function top(shop){return shop==='R'?.75:shop==='B'?.65:.74}
function service(T,scene,ground){
 const l=layer(T,scene)
 function tray(v,t,b,r){
  const {remaining,lift,coverage}=meal(v,t)
  if(coverage<=0)return
  if(lift>0){
   // Bring both handles off the tabletop before drawing the tray to the guest.
   const q=v.path.seat,dx=sin(q),dz=cos(q),[x,z]=v.path.end
   const walk=smooth((t-v.leave)/.48),ok=r&&hypot(r.x-x,r.z-z)<3
   const off=ok?walk:0,rot=ok?atan2(sin(r.yaw-q),cos(r.yaw-q))*off:0
   const d=.43-.116*smooth((lift-.33)/.67)
   b={x:x+sin(q+rot)*d+(ok?(r.x-x)*off:0),z:z+cos(q+rot)*d+(ok?(r.z-z)*off:0),y:b.y+(.985-b.y)*lift,yaw:q+rot+PI}
  }
  l.draw(l.dish(v.shop,v.menu),b.x,ground+b.y,b.z,b.yaw,remaining,1,null,coverage)
 }
 function prep(o){
  const a=o.dynamics?.meal40
  if(!a)return
  const [x,y,z]=o.origin,c=cos(o.yaw),s=sin(o.yaw)
  l.draw(l.dish(a.id,a.menu,false),x+a.x*c+a.d*s,y+a.h,z-a.x*s+a.d*c,o.yaw,1,.998)
 }
 return {...l,tray,prep}
}
function burner(g,y,z,u,v,shop,tag,oven){
 const {tube,box,ball,bar}=g
 const deep=/면|국|탕|죽|끓|찜|삶|밥|육수/.test(tag)||['7F-05','7F-29','7F-32'].includes(shop)
 const c=deep?0x48545a:0x31363c
 for(let j=0;j<4;j++){
  const a=j*PI/2
  box(black,.119*cos(a),y+.033,z+.119*sin(a),.057,.023,.011,0,-a)
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6,j=.024+v*.011*sin(44*u+2.27*i)
  const x=.109*cos(a),d=z+.109*sin(a)
  ball(oven?0xf5a346:0x2386e8,x,y+.028,d,.012*v,j*v,.012*v)
  ball(oven?0xffd46a:0x97e8ff,1.045*x,y+.029,z+(d-z)*1.045,.007*v,j*.58*v,.007*v)
 }
 // The handle and spatula meet the original hand targets.
 tube(c,0,y+.048,z,.098,.014)
 tube(c,0,y+.074,z,.109,.042)
 tube(c,0,y+.115,z,.119,.046)
 tube(steel,0,y+.138,z,.124,.006)
 tube(black,0,y+.142,z,.118,.003)
 const sauce=/육|불고기|굽|스테이크|볶/.test(tag)
 tube(sauce?0x8e401d:deep?0xce8d47:0xc16f32,0,y+.145,z,.11,.005)
 const colors=shop==='7F-35'?[0xc4431c,0xffcc7c,0x599448]:shop==='R'||shop==='7F-34'?[0x813a22,0x9c502d,0x61833a]:[0xfadc91,0x8ca743,0xda541c]
 for(let i=0;i<9;i++){
  const a=i*TAU/9+.29*v*sin(PI*4*u+i*.43),x=.079*cos(a),d=z+.079*sin(a),h=y+.153+.006*v*(1+sin(29*u+i))
  ball(colors[i%3],x,h,d,.018,.009,.012)
  box(i%3===2?0x96bf58:0xffdf99,x,h+.008,d,.017,.0018,.0025,0,a)
  if(i%2)bar(0x4b713b,[x-.008,h+.008,d],[x+.006,h+.01,d+.015],.002)
 }
 for(const j of [-1,1])bar(steel,[.108,y+.106+j*.006,z],[.148,y+.114+j*.005,z-.021],.005)
 bar(0x553524,[.137,y+.114,z-.019],[.201,y+.127,z-.054],.014)
}
G.Dining40={placeSetting,recipe,service,layer,meal,top,burner,localView}
})(globalThis)
