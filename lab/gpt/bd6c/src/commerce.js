/* A stall is an independent recessed opening, its own shutter, sill, canopy, stock and counter.
   The sign slot is identified by the survey number, never by the name on the board. */
const fabrics=[0xad3930,0x37695b,0x2e647f,0xd08c37,0x8b4138,0x58765e,0xbc5c2f,0x73536a,0x267278]
function fish(f,x,y,z){
 let p=f(x-.105,y,z),q=f(x+.091,y,z)
 pipe(p,q,.018,0x9eb4b6,5,.046);pipe(q,f(x+.157,y,z-.007),.046,0x465867,5,.017)
 g.emit([p,f(x-.182,y-.057,z+.031),f(x-.159,y+.05,z+.011)],0x657b85)
 f.rod(x+.111,y,z+.035,z+.042,.008,dk,4)
}
function crate(f,x,y,z,W,D,kind){
 let c=[0x639143,0xd2651e,0xbe3f27,0xaec575,0x889538,0xe1b75c,0x748c4b,0x8f543e,0xb89b6b][kind];
 const sea=kind===8;
 f.box(x,y,z-.083,W,D,.134,sea?0xe4dcd0:0xb27d44)
 for(let i of [-1,1]){
  f.box(x,y+i*D*.472,z-.032,W,.033,.17,sea?0xd8dfd5:0xc39257)
  f.box(x+i*W*.479,y,z-.032,.036,D,.173,sea?0xd8dfd5:0x976439)
 }
 if(sea){
  for(let l=0;l<2;l++)for(let i=0;i<5;i++)fish(f,x+W*(l-.5)*.46,y+(i-2)*D*.166,z+.022)
  return
 }
 let n=floor(W/.151),m=max(2,floor(D/.15))
 for(let l=0;l<n;l++)for(let i=0;i<m;i++){
  let p=f(x+((l+.52)/n-.5)*W,y+((i+.52)/m-.5)*D,z+.025+.026*rand()),u=frame(p,rand()*4),h=.068+rand()*.034
  if(kind===3||kind===0||kind===6){
   pipe(u(0,.056,.005),u(0,-.056,.09),.038,0xddd4a4,5,.056)
   for(let j=-1;j<=1;j++)g.emit([u(0,0,.055),u(-.061,j*.037,.127),u(.035,j*.038,.159),u(.071,-.051,.108)],tint(c,.19))
  }else{
   pipe(p,u(0,0,h*.45),.039,tint(c,.1),5,.075,false)
   pipe(u(0,0,h*.45),u(.016,0,h),.075,tint(c, .14),5,.033)
   g.emit([u(0,0,h),u(-.032,.032,h+.026),u(-.064,.023,h+.028)],0x556633)
  }
 }
}
function wares(f,shop,w,y){
 const a=shop.serial||shop.sign,b=shop.sign,sea=shop.serial&&[2,7,11,17,20].includes(b),veg=[0,8,13,18,22].includes(b)
 let W=min(w-.26,3.03),table=max(1,floor((W-.69)/.72)),d=.568,X=W/2-.317,z=.58+(a%3)*.089
 f.box(-.292,y,z-.224,W-.685,d-.045,.091,wood)
 for(let i of [-1,1])for(let j of [-1,1])f.box(-.292+i*(W-.819)*.5,y+j*.205,.04+(z-.206)/2,.075,.075,z-.206,0x876044)
 let L=(W-.704)/table
 for(let i=0;i<table;i++)crate(f,-.292+(i-(table-1)*.5)*L,y,z-.047,L-.017,d,sea?8:veg?(i*3)%9:(a+i*2)%8)
 let col=a%3?0xb03926:0x518581;
 for(let j=0;j<1+a%3;j++){
  let u=f(X,y,.05+j*.069)
  pipe(u,at(u,u[2]+.215),.198,col,13,.303);pipe(at(u,u[2]+.204),at(u,u[2]+.242),.316,lum(col,1.21),13)
  f.rod(X,y,.294+j*.069,.302+j*.069,.284,lum(col,.57),13)
 }
 if(shop.serial){
  // Woven baskets, hanging dried produce and short rows of packaged stock.
  for(let i=0;i<3;i++){
   let u=-.384+(i-1)*.469,q=f(u,y+.191,.068)
   pipe(q,at(q,.273),.149,i%2?0x967045:0x963a27,9,.219)
   f.rod(u,y+.191,.272,.294,.221,i%2?0xc59a62:0xb45936,9)
   for(let n=0;n<5;n++){
    let x=u+cos(n*2.4)*.105,b=y+.191+sin(n*2.4)*.105
    pipe(f(x,b,.289),f(x,b,.386+rand()*.043),.061,veg?0x778b4b:sea?0x8e9c96:i?0xc36927:0xaf3025,6,.036)
   }
  }
  if(sea||veg||a%3===0)for(let j=0;j<4;j++){
   let px=-W*.47+j*.135,sz=1.392+.212*rand()
   pipe(f(px,.128,1.993),f(px,.135,sz),.008,wood,4)
   if(sea){
    pipe(f(px,.12,sz),f(px,.12,sz+.287),.043,0xbd9163,6,.007)
    for(let n=-1;n<2;n++)pipe(f(px+.012*n,.12,sz),f(px+.037*n,.13,sz-.103+rand()*.041),.009,0xbb945e,4)
   }else for(let u=0;u<4;u++){
    let q=frame(f(px,.138,sz+.073*u),j+u)
    pipe(q(.082,0,-.071),q(),.006,0xad371b,5,.035)
   }
  }
 }
 if(a%2||shop.serial){
  let q=frame(f(-W*.29,y+.24,z+.053),f.a+.14)
  q.rod(0,0,0,.225,.011,wood);q.box(0,0,.23,.238,.012,.126,0xf9df9f)
  q.sign(0,.01,.236,.218,.117,'tag'+a%4)
 }
}
// Keep the stand beneath the whole sole when the merchant is leaning over the counter.
// Ground contact is independent of whether the shop interior has been simplified.
function threshold6(f,B,uid){
 const edge=.113
 f.box(0,.067,.0565,B,.51,edge,0x988677,1)
 f.box(0,.30,.095,B,.048,.028,0xc0ae94,23)
 for(let j=-1;j<=1;j++)f.box(j*B/3,.052,.11325,.009,.48,.0005,0x53443a)
 f.box(0,.324,.052,B,.012,.048,0x625546,1)
}
function storefront(h){
 let j=h.front,r=frontFrame(h,j),W=h.wings[0][2+(j%2)],N=h.shops.length,B=(W-.14)/N,M=h.family==='M',Fl=h.wings[0][6]/h.levels
 for(let i=0;i<N;i++){
  let shop=h.shops[i],x=B*(i-(N-1)/2),w=B-.079,k=shop.kind,f=frame(r(x,0),r.a),D=h.stallDepth,
  c=fabrics[k],H=min(2.24,Fl-.56),key=(M?'t':'s')+shop.sign,bw=min(5.6,w-.069),reach=cl(D+.136,.682,1.254),
  hull=[0x353934,0x47463c,0x403c36,0x454840][shop.sign%4],shade=[0x667771,0x7f7261,0x979582,0x748181][k%4]
  let pad=M&&['B202','B194','B193','B237'].includes(shop.uid)
  if(pad)threshold6(f,B,shop.uid)
  if(surveyEdges)surveyEdges.shops.push([h.id,shop.uid,M,x,B,f()])
  if(!M)shopBoard(h,f,shop,w,H,Fl)
  if(!grade){
   f.panel(0,.028,H/2,B,H,hull,5)
   if(M)hand(f,0,.159,H+.5*(Fl-H),bw,Fl-H-.033,key)
   g.emit([f(-w/2,0,H),f(-w/2,reach,H-.34),f(w/2,reach,H-.34),f(w/2,0,H)],c)
   f.panel(0,reach,H-.429,w,.192,c)
   continue
  }
  let inset=grade===2?(M?1.12:.76):.117,sh=M?.123:.133+(k%3)*.043
  if(grade===2){
   f.panel(0,-inset,Fl*.5,B,Fl,hull,1)
   if(pad)f.box(0,-.646,.06875,B,.924,.1375,0x9c8f75)
   else f.box(0,-inset*.42,.085,B,inset*1.174,.105,0x9c8f75)
   for(let s of [-1,1])f.box(s*B*.5,-inset*.5,Fl*.5,.115,inset+.073,Fl,0xb29c7a,1)
   f.box(0,-inset*.46,(Fl+H)*.5,B,inset+.141,Fl-H,0xcfb894)
   shopNook(f,w,shop,M,inset)
   let X=shop.entrance;
   f.box(X,-inset+.045,1.061,.947,.086,2.02,0x866e51)
   f.panel(X,-inset+.103,1.212,.836,1.563,0x637881,5)
   for(let z of [.407,1.123,1.76,2.011])f.box(X,-inset+.121,z,.939,.058,.051,0xaaa38a)
   f.rod(X-.267,-inset+.178,.92,1.279,.02,ivory,6)
   if(!M){
    f.panel(-.539,-.264,1.084,w-1.775,1.848,0x67858a,42)
    for(let p=-w/2+.072;p<w/2-1.544;p+=1.139)f.box(p,-.21,1.053,.063,.135,1.972,0xb7b29e)
    for(let z of [.198,.774,1.851])f.box(-.548,-.223,z,w-1.688,.152,.069,0xb8ac98)
    if([11,20].includes(shop.sign)){
     paste(f,-w*.5+.36,-.157,1.423,.441,.441,'E07')
     paste(f,-.537,-.161,1.727,min(1.72,w-1.88),min(1.72,w-1.88)/6,'E08')
    }
    if(shop.sign===14)hand(f,-w*.5+.474,-.137,1.156,.66,.315,'a4')
   }
   if(!M&&!shop.plain)fitTrade(frame(f(.097,-.44),f.a),shop.sign,w-.21,H)
   if(M||shop.sign===16||shop.sign===20){
    let shelf=frame(f(-w/2+.12+min(2.9,w-1.68)/2,-.236),f.a),v=min(2.9,w-1.68)
    if(M)marketCounter(shelf,shop,v)
    else if(v>1.956)wares(shelf,shop,v,-.076)
    else{
     crate(shelf,0,0,.58,v-.055,.52,k);shelf.box(0,0,.312,v-.04,.468,.49,0x996c46,24)
     for(let t of [-1,1])shelf.rod(t*.28*v,-.14,.756,.86,.131,t<0?red:teal,9)
    }
   }
  }else{
   f.panel(0,.006,1.133,w,2.187,hull,5)
   for(let a of [-.49,.17,.49])f.panel(a*w,.037,1.107,.066,2.144,ivory)
   if(M)f.box(-w*.245,-.12,.348,w*.39,.28,.63,c,3)
  }
  for(let s of [-1,1])f.box(s*w*.5,.047,1.162,.103,.117,2.262,0x908477)
  f.panel(0,.036,H-.5*sh,w-.096,sh,shade,6)
  f.box(0,.061,H-sh,w,.092,.073,0xaa9b7e)
  f.box(0,.058,H+.5*(Fl-H),B,.173,Fl-H,0x6a5643)
  if(M)hand(f,0,.156,H+.5*(Fl-H),bw,Fl-H-.033,key)
  if(k!==3||M||shop.sign!==17)awning(f,0,w-.03,H+.014,M?reach*.71:reach,c,M?shop.serial:0)
  if(grade===2){
   if(M&&i===0&&N>1&&h.levels>=2){
    f.box(-.27,reach-.23,3.84,2.434,.14,.581,0x234737)
    for(let s of [-1,1])f.box(-.27+s*1.023,(reach-.24)/2,3.815,.087,reach-.224,.082,iron)
    hand(f,-.27,reach-.145,3.84,2.38,.553,'a6')
   }
   if(M){
    for(let s of [-1,1])f.rod(s*(w*.5-.045),-.046,.054,H-.244,.022,iron,5)
   }else{
    let l=frame(f(.5*w-.17,shopOffset(h)+.743,H+.652),f.a+PI/2)
    l.box(0,0,0,.659,.165,1.993,0x804d37)
    for(let t of [0,PI]){
     let side=frame(l(),l.a+t),key={2:'E09',3:'E10',5:'E06'}[shop.sign]
     if(key)paste(side,0,.092,0,.621,1.914,key)
     else hand(side,0,.092,0,.621,1.914,'v'+shop.sign)
    }
   }
   f.box(0,-.263,H-.119,min(1.13,w*.798),.129,.078,0xece4c8,43)
  }
 }
}

// The printed 4:1 area has a separate backboard and a returned metal lip.
// The forward wing of an L-plan shop must not cross the lettering.
function shopSpan(h){
 const main=h.wings[0],annex=h.wings[1]
 if(h.front!==0||!annex)return [0,Infinity]
 let a=annex[0]+annex[2]*.5+annex[4]+.14,b=main[2]*.5-.2
 return [(a+b)*.5,b-a]
}
function shopOffset(h){
 const e=h.wings[0][4],tile=h.wings[0][5]==='tile'
 return h.levels===1&&(tile||h.front===0)?max(0,e+(tile?.015:-.025)):0
}
function shopBoard(h,f,shop,w,H,Fl){
 let [u,free]=shopSpan(h)
 if(u)f=frame(f(u,0),f.a)
 const W=min(free,w-.24,4*(Fl-H+(h.levels>1?.314:.112)),5.34)
 const z=H+.078+W/8
 let move=shopOffset(h)
 if(move){
  for(let side of [-1,1]){
   f.box(side*W*.39,move/2,z-.12,.067,move+.115,.075,iron)
   f.box(side*W*.39,move/2,z+.12,.067,move+.115,.075,iron)
  }
  f=frame(f(0,move),f.a)
 }
 const M=shop.sign+1,col=[0x3e493e,0x793e2c,0x615543,0x283b45][M%4]
 f.box(0,.126,z,W+.101,.175,W/4+.083,col)
 photo(f,0,.218,z,W,W/4,plateCode(M))
 if(grade)for(let d of [-1,1]){
  f.box(0,.205,z+d*(W/8+.021),W+.104,.078,.032,0xb8ad93)
  f.box(d*(W/2+.026),.215,z,.036,.061,W/4+.057,iron)
 }
 if(grade===2&&w>5.17)for(let s of [-1,1]){
  let p=s*W*.375
  f.box(p,.266,z+W/8+.095,.035,.362,.04,iron)
  f.box(p,.459,z+W/8+.057,.203,.128,.061,0x635d51)
  f.box(p,.459,z+W/8+.025,.167,.092,.014,0xe6dea4)
 }
}
function fitTrade(f,s,w,H){
 const x=-w*.5+.38
 if(s===2){
  f.box(x,.145,1.42,.486,.08,.475,ivory)
  for(let v of [0,1])f.box(x,.197,1.42,v?.115:.379,.031,v?.379:.115,0x166643)
 }else if(s===5){
  let p=x-.136
  f.rod(p,.304,.856,1.968,.103,ivory,12)
  for(let i=0;i<2;i++)for(let j=0;j<36;j++){
   let spot=j=>f(p+.104*cos(j*.375+i*PI),.304+.104*sin(j*.375+i*PI),.893+j*.028)
   pipe(spot(j),spot(j+1),.027,i?0x254979:0xb5302f,4,.027,false)
  }
  for(let a of [.809,1.948])f.rod(p,.304,a,a+.069,.136,iron,9)
 }else if([7,15,21].includes(s)){
  for(let i=0;i<5;i++){
   let z=.05+.157*floor(i/2),u=x+(i%2)*.607
   clipped(f,u,.343,z+.084,.593,.463,.164,i%3?0xcbb68c:0xafa77c,.082)
   f.box(u,.576,z+.085,.354,.011,.068,0x986b52)
  }
 }else if(s===4||s===1){
  for(let i=0;i<2;i++){
   let u=x+.216+i*.9
   f.box(u,.175,.368,.756,.48,.613,0x47372b);f.panel(u,.421,.37,.538,.443,0x3d525a,5)
   for(let k=0;k<2;k++)f.panel(u+.312,.421,.365+k*.071,.041,.039,0xcbbf9a)
  }
 }else if(s===13||s===10){
  f.box(x+.48,.103,1.68,1.63,.056,.044,iron)
  for(let j=0;j<4;j++){
   let u=x-.082+j*.368,c=[0x9f6254,0x779699,0x47455d,0xe7d3a9][j]
   f.box(u,.118,1.32,.258,.066,.507,c);f.box(u,.118,1.489,.349,.065,.143,c)
  }
 }else if(s===14||s===23||s===6||s===22||s===8){
  f.box(x+.49,.239,.492,1.43,.492,.86,s===22?0x9b4341:0x855740)
  f.box(x+.49,.239,.786,1.415,.517,.376,0x729092,5)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)f.rod(x-.047+.21*i,.335,1+.076*j,1.075+.076*j,.1,s===22?0xa75246:s===23?0xe8dcbb:0xc68f4c,7)
 }
}
// Stalls use the surveyed slot and trade on the board. Keep stock on the left, the 1.26m entrance to the right.
const stockType=['greens','cans','fish','fruit','dried','grain','apple','fish','greens','fruit','oil','fish','fruit','greens','driedFruit','dried','grain','fish','greens','fruit','fish','cans','greens','fruit']
function bulb(f,x,y,z,w,d,h,c,sides=7){
 let rings=[],N=sides
 for(let i=0;i<3;i++){
  let a=i===1?1:.604,O=[]
  for(let j=0;j<N;j++){
   let t=j*TAU/N;O.push(f(x+w*cos(t)*a,y+d*sin(t)*a,z+h*(i-1)*.87))
  }rings.push(O)
 }
 g.emit(rings[2],lum(c,1.16))
 for(let l=0;l<2;l++)for(let i=0;i<N;i++){
  let j=(i+1)%N,u=rings[l],v=rings[l+1]
  g.emit([u[i],u[j],v[j],v[i]],c,0,null,l?[.95,.95,1.09,1.12]:[.55,.62,.93,.96])
 }
}
function mackerel(f,x,y,z,turn){
 let q=frame(f(x,y,z),f.a+turn)
 for(let side of [-1,1]){
  let a=q(-.122,0,.015),b=q(.05,.037*side,.049),c=q(.121,.023*side,.029),d=q(.152,0,.02),u=q(.048,0,.071)
  g.emit([a,b,c,d],0xd9e4d8);g.emit([a,b,u],0x41738c);g.emit([u,b,c,d],0x628894)
  g.emit([a,q(-.176,side*.044,.033),q(-.152,0,.016)],0x48616a)
  g.emit([b,q(.026,side*.062,.039),q(.079,.022*side,.051)],0x556168)
  q.rod(.112,.017*side,.045,.05,.011,0xe3d7a8,5);q.rod(.112,.017*side,.05,.053,.006,0x292625,5)
 }
}
function harvest(f,x,y,z,typ,id,level=0){
 let u=frame(f(x,y,z),rand()*TAU)
 if(typ==='greens'){
  if(id%3===0){
   pipe(u(-.018,0,0),u(.032,.012,.129),.035,0xf1edc6,6,.061)
   for(let v=0;v<5;v++){
    let q=frame(u(.019,.004,.052),v*1.25)
    g.emit([q(.008,0,0),q(.038,-.043,.049),q(.086,-.022,.132),q(.092,.033,.121),q(.047,.038,.074)],tint(v%2?0x6d993c:0x91ad42,.19),0,null,[.57,.77,1,1,.88])
   }
  }else if(id%3===1){
   pipe(u(-.051,0,.025),u(.025,0,.126),.014,0xffefc8,6,.038)
   for(let v=-1;v<=1;v++)g.emit([u(.018,0,.101),u(.049,v*.031-.016,.206),u(.074,v*.052+.023,.243),u(.08,v*.044,.184)],0x568443)
  }else for(let v=-1;v<2;v++){
   pipe(u(-.058,v*.033,.011),u(.003,v*.032,.123),.014,0xe7e8c4,5)
   pipe(u(.003,v*.032,.123),u(.047,v*.048,.281),.016,0x548342,4,.009)
  }
 }else if(typ==='fruit'||typ==='apple'||typ==='driedFruit'){
  let c=typ==='apple'?0xc83021:typ==='driedFruit'?0xae4f20:[0xdf3a1b,0xf49623,0xedc753][id%3],r=.059+.013*rand()
  bulb(u,0,0,r,r*1.09,r,r*(id%3===1?.77:1),tint(c,.165),6)
  g.emit([u(0,0,r*1.83),u(.024,-.021,r*2.05),u(.065,0,r*2.13),u(.021,.013,r*2.04)],0x5d7430)
 }else if(typ==='oil'||typ==='cans'){
  let co=typ==='oil'?0x79521e:pick([0xc44e2b,0x558464,0x334351])
  u.rod(0,0,0,.17,.051,co,7);u.rod(0,0,.043,.122,.053,0xe3cb87,7)
  if(typ==='oil'){u.rod(0,0,.17,.244,.022,co,6);u.rod(0,0,.244,.271,.024,red,6)}
 }else if(typ==='dried')mackerel(u,0,0,.023,.12)
}
function marketCounter(f,shop,w){
 const t=stockType[shop.sign],sea=t==='fish',W=w-.027,z=[.709,.58,.636][shop.serial%3],a=shop.serial
 // Recessed display, stepped wooden frame, metal straps and a low light under the eaves.
 let c=sea?0x6b9894:0xb17f49
 f.box(0,-.285,z-.216,W,.545,.343,c,24)
 for(let row=0;row<3;row++)f.box(0,-.012,z-.33+row*.111,W,.031,.098,lum(c,.86+row*.09),24)
 for(let side of [-1,1]){
  f.box(side*(W/2-.043),-.018,z-.257,.063,.066,.387,lum(c,.78))
  f.box(side*(W/2-.028),-.285,z+.012,.052,.573,.226,sea?0xdedcce:0xa77b4d)
 }
 f.box(0,-.283,z-.026,W,.557,.057,sea?0xd3e2e1:0x63492e)
 f.box(0,-.012,z+.018,W,.045,.084,sea?0xe4e1d8:0xcca06b)
 let n=max(2,floor(W/.46)),d=(W-.111)/n
 for(let j=0;j<n;j++){
  let x=d*(j-(n-1)*.5)
  if(j)f.box(x-d/2,-.267,z+.037,.022,.54,.106,sea?0xefe9db:0xc39154)
  if(sea||t==='dried'){
   for(let k=0;k<9;k++)bulb(f,x+(rand()-.5)*(d-.06),-.485+rand()*.409,z+.016,.038,.036,.039,sea?0xd5e5df:0xaa7842,4)
   for(let k=0;k<4;k++)mackerel(f,x,-.079-k*.12,z+.045+.022*k,(k%2?.11:PI-.07))
  }else if(t==='grain'){
   pipe(f(x,-.281,z-.012),f(x,-.281,z+.207),.122,0xc3a263,11,.167)
   bulb(f,x,-.281,z+.214,.164,.174,.072,[0xe4d7b0,0xa87550,0x9b452b][j%3])
  }else {
   for(let k=0;k<3;k++)for(let l=0;l<3;l++)
    harvest(f,x+(k-1)*min(.147,d*.297),-.122-.147*l,z+.042*l+.012,t,j)
   if(['fruit','apple','driedFruit'].includes(t))for(let k of [-1,1])for(let b of [-1,1])
    harvest(f,x+k*.076,-.264+b*.068,z+.155-b*.023,t,j)
  }
 }
 let q=frame(f(W*.19,-.039,z+.119),f.a-.04)
 q.rod(0,0,0,.119,.008,wood,4);q.box(0,0,.187,.392,.011,.131,0xe7d596)
 hand(q,0,.012,.187,.391,.128,'price'+shop.sign)
}
function shopNook(f,w,shop,M,inset){
 const sign=shop.sign,name=stockType[sign],kind=M?name:['paper','radio','pharm','tea','books','salon','bread','grain','tea','bank','fabric','cans','photo','fabric','bread','oil','fruit','metal','books','metal','cans','grain','meat','bread'][sign]
 let W=min(4.01,w-1.7),u=-w*.5+.114+W*.5
 let L=frame(f(u,-inset+.11),f.a),A=[0x6c4e34,0x50443c,0x474e49,0x786245][sign%4]
 if(W<.21)return
 L.panel(0,.005,1.097,W,1.923,A,24)
 L.box(0,.173,2.041,W*.69,.114,.047,0xffedb0)
 let shelves=kind==='tea'?[.72,1.471]:kind==='salon'||kind==='bank'||kind==='photo'?[.749]:[.448,.934,1.41]
 let packet=[0xeac875,0x45716a,0xd2784f,0xc9c392,0x9ca893,0x544248]
 if(kind==='salon'||kind==='bank'||kind==='photo'){
  L.box(0,.043,1.403,W*.918,.07,1.085,0x34291f)
  L.panel(0,.086,1.386,W*.848,.937,kind==='photo'?0xd3baa3:0x96a4a0,5)
 }
 for(let [i,z] of shelves.entries()){
  L.box(0,.119,z,W,.237,.039,0xcea977,24)
  let size=['radio','photo','grain'].includes(kind)?.461:kind==='books'?.099:kind==='fish'||kind==='dried'?.237:.179,count=max(1,floor(W/size)),d=W/count
  for(let j=0;j<count;j++){
   let x=(j+.5-count/2)*d,h=.18+rand()*.147,c=pick(packet),s=.022+z
   if(kind==='oil'||kind==='tea'||kind==='pharm'||kind==='cans'&&i===2){
    let b=kind==='pharm'?0xf5ebda:kind==='tea'?0xf2deaf:j%2?0x685324:0x447650
    L.rod(x,.117,s,s+h*.57,.061,b,6);L.rod(x,.117,s+h*.57,s+h*.76,.035,b,5);L.rod(x,.117,s+h*.76,s+h*.84,.037,c,6)
    if(kind!=='tea')L.rod(x,.117,s+.047,s+.099,.064,c,6)
   }else if(kind==='radio'||kind==='photo'){
    L.box(x,.116,s+.135,d*.9,.203,.269,0x281f1c)
    L.panel(x,.221,s+.135,d*.68,.21,0x98b2b7,5)
   }else if(['bread','apple','fruit','greens','driedFruit','meat','grain'].includes(kind)){
    let col=kind==='greens'?0x729749:kind==='meat'?0xb25852:kind==='grain'?0xd2ba8e:kind==='bread'?0xe0a758:[0xdf8e2b,0xd34321,0xe4c25c][i]
    bulb(L,x,.126,s+.073,.079,.074,.074,tint(col,.12),6)
    if(j%2===0)bulb(L,x+.008,.119,s+.174,.063,.066,.068,lum(col,.96),5)
   }else if(kind==='fish'||kind==='dried'){
    L.box(x,.13,s+.064,d-.018,.218,.125,0xe3d7bb)
    L.panel(x,.244,s+.073,d*.62,.048,0x557278)
   }else{
    L.box(x,.121,s+h/2,d*.898,.198,h,c)
    L.panel(x,.223,s+h*.62,d*.7,.056,i%2?ivory:0x8d4938)
   }
  }
 }
 if(M){
  let market=frame(f(-w/2+.12+min(2.9,w-1.68)/2,0),f.a)
  if(name==='fish'||name==='dried'||name==='driedFruit'||name==='greens'||name==='oil')for(let j=0;j<min(4,floor(W/.183));j++){
   let x=-W*.5+.115+j*.151
   let bottom=1.569-.084*(j%3)
   L.rod(x,.632,bottom,2.014,.006,0x967545,4)
   let qt=frame(L(x,.632,bottom),f.a)
   if(name==='driedFruit')for(let i=0;i<5;i++)bulb(qt,0,0,i*.075,.048,.05,.042,0xc36024,6)
   else if(name==='greens'||name==='oil')for(let b=0;b<4;b++)pipe(qt(-.026,b*.019,b*.074-.06),qt(.038,b*.019,b*.074+.073),.005,0xba3221,6,.033)
   else{
    pipe(qt(0,0,0),qt(0,0,.307),.053,0xcda362,7,.014)
    for(let i=-1;i<2;i++)pipe(qt(.033*i,0,0),qt(.046*i,.022,-.092),.012,0xa86739,4)
   }
  }
 }
}
