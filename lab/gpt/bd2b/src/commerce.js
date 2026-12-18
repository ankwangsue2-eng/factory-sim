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
function storefront(h){
 let j=h.front,r=frontFrame(h,j),W=h.wings[0][2+(j%2)],N=h.shops.length,B=(W-.14)/N,M=h.family==='M',Fl=h.wings[0][6]/h.levels
 for(let i=0;i<N;i++){
  let shop=h.shops[i],x=B*(i-(N-1)/2),w=B-.079,k=shop.kind,f=frame(r(x,0),r.a),D=h.stallDepth,
  c=fabrics[k],H=min(2.24,Fl-.56),key=(M?'t':'s')+shop.sign,bw=min(5.6,w-.069),reach=cl(D+.136,.682,1.254),
  hull=[0x353934,0x47463c,0x403c36,0x454840][shop.sign%4],shade=[0x667771,0x7f7261,0x979582,0x748181][k%4]
  if(surveyEdges)surveyEdges.shops.push([h.id,shop.uid,M,x,B,f()])
  if(!grade){
   f.panel(0,.028,H/2,B,H,hull,5)
   hand(f,0,.095,H+.303,bw,.559,key)
   g.emit([f(-w/2,0,H),f(-w/2,reach,H-.34),f(w/2,reach,H-.34),f(w/2,0,H)],c)
   f.panel(0,reach,H-.429,w,.192,c)
   continue
  }
  let inset=grade===2?(M?1.122:.503):.117,sh=k===3&&!M?H-.112:M?.216:.298+(k%3)*.079
  if(grade===2){
   f.panel(0,-inset,Fl*.5,B,Fl,hull,1)
   f.box(0,-inset*.42,.085,B,inset*1.174,.105,0x9c8f75)
   for(let s of [-1,1])f.box(s*B*.5,-inset*.5,Fl*.5,.115,inset+.073,Fl,0xb29c7a,1)
   f.box(0,-inset*.46,(Fl+H)*.5,B,inset+.141,Fl-H,0xcfb894)
   for(let z of [.393,.848,1.327,1.78]){
    f.box(-.481,-inset+.115,z,w-1.136,.245,.037,0xbbaa8b)
    for(let u=-w*.5+.195;u<w*.5-1.23;u+=.182+rand()*.108){
     let h=.134+.19*rand()
     f.box(u,-inset+.093,z+.022+.5*h,.155,.138,h,pick([0xbaa257,0x996748,0x547e70,0x9faba8,0xc3b998,0x715e58]),1)
    }
   }
   let X=w*.5-.521;
   f.box(X,-inset+.045,1.061,.947,.086,2.02,0x866e51)
   f.panel(X,-inset+.103,1.212,.836,1.563,0x637881,5)
   for(let z of [.407,1.123,1.76,2.011])f.box(X,-inset+.121,z,.939,.058,.051,0xaaa38a)
   f.rod(X-.267,-inset+.178,.92,1.279,.02,ivory,6)
   if(!M){
    f.panel(-.539,-.264,1.084,w-1.177,1.848,0x506976,5)
    for(let p=-w/2+.072;p<w/2-1.06;p+=1.139)f.box(p,-.21,1.053,.063,.135,1.972,0xb7b29e)
    for(let z of [.198,.774,1.851])f.box(-.548,-.223,z,w-1.11,.152,.069,0xb8ac98)
    if(k!==3)hand(f,-w*.5+.474,-.137,1.156,.66,.315,k===2?'a1':'a3')
   }
   if(M||shop.sign===16||shop.sign===20)wares(f,shop,w,M?cl(D-.65,-.347,-.129):.32)
   if(M&&D>=1.04&&B>5.14&&shop.serial%2)pushcart(frame(f(-B*.5+.833,.618,.043),f.a))
   else if(!M&&k===0&&w>4.8)bicycle(frame(f(-w*.5+1.11,.412,.046),f.a),teal)
   if(!M&&k===2){
    f.box(-w*.384,.366,1.001,.674,.612,1.87,red)
    f.box(-w*.384,.69,1.131,.566,.049,1.385,0x324654)
    hand(f,-w*.384,.719,1.846,.597,.179,'a3')
    for(let k=0;k<6;k++)for(let l=0;l<4;l++)f.rod(-w*.384+(l-1.5)*.132,.721,.51+.191*k,.667+.191*k,.041,l%2?0xa16939:0x8c9992,5)
   }
  }else{
   f.panel(0,.006,1.133,w,2.187,hull,5)
   for(let a of [-.49,.17,.49])f.panel(a*w,.037,1.107,.066,2.144,ivory)
   if(M)f.box(-w*.139,D*.5,.348,w*.509,.48,.63,c,3)
  }
  for(let s of [-1,1])f.box(s*w*.5,.047,1.162,.103,.117,2.262,0x908477)
  f.panel(0,.036,H-.5*sh,w-.096,sh,shade,6)
  f.box(0,.061,H-sh,w,.092,.073,0xaa9b7e)
  f.box(0,.058,H+.5*(Fl-H),B,.173,Fl-H,0x6a5643)
  hand(f,0,.156,H+.5*(Fl-H),bw,Fl-H-.033,key)
  if(k!==3||M)awning(f,0,w-.03,H+.014,reach,c)
  if(grade===2){
   if(M&&i===0&&N>1&&h.levels>=2){
    f.box(-.27,reach-.23,3.84,2.434,.14,.581,0x234737)
    for(let s of [-1,1])f.box(-.27+s*1.023,(reach-.24)/2,3.815,.087,reach-.224,.082,iron)
    hand(f,-.27,reach-.145,3.84,2.38,.553,'a6')
   }
   if(M){
    for(let s of [-1,1])f.rod(s*(w*.5-.045),min(reach-.033,D+.014),.054,H-.244,.022,iron,5)
   }else{
    let l=frame(f(.5*w-.17,.491,H+.652),f.a+PI/2)
    l.box(0,0,0,.659,.165,1.993,0x804d37)
    for(let t of [0,PI])hand(frame(l(),l.a+t),0,.092,0,.621,1.914,'v'+(shop.sign%21))
   }
   f.box(0,-.263,H-.119,min(1.13,w*.798),.129,.078,0xece4c8)
  }
 }
}
