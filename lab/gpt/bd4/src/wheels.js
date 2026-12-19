// +x is the direction of travel. Lateral positive is the passenger side.
function wagon(f,col,kind=0){
 let bus=kind===3,truck=kind===2,taxi=kind===1,w=bus?2.45:truck?1.71:1.68,len=bus?10.51:truck?4.62:4.42,R=bus?.479:truck?.336:.312;
 let chrome=0xb6b7af,rubber=0x24282a,windowTint=0x42555e,blue=col===expressBlue,milk=blue?0xefece0:0xe8e1c5,jade=blue?expressBlue:0x236b43;
 let end=s=>frame(f(s*len/2,0,0),f.a+s*PI/2)
 let side=s=>frame(f(0,s*w/2,0),f.a+(s<0?PI:0))
 function body(x,z,W,L,C=.16){
  return [[-L/2+C,W/2],[L/2-C,W/2],[L/2,W/2-C],[L/2,-W/2+C],[L/2-C,-W/2],[-L/2+C,-W/2],[-L/2,-W/2+C],[-L/2,W/2-C]].map(([u,v])=>f(u+x,v,z))
 }
 function loftCar(rows){
  let P=rows.map(([_,...r])=>body(...r));g.emit(P[0].slice().reverse(),rubber);
  for(let i=1;i<P.length;i++)for(let j=0;j<8;j++){
   let a=P[i-1],b=P[i],k=(j+1)%8;
   g.emit([a[j],a[k],b[k],b[j]],rows[i][0],rows[i][0]===windowTint?5:13,[[0,0],[dist(a[j],a[k]),0],[dist(a[j],a[k]),1],[0,1]])
  }
  g.emit(P.at(-1),col)
 }
 if(bus){
  loftCar([[0,0,.389,w-.16,len-.1],[milk,0,.56,w,len],[milk,0,.87,w,len],[jade,0,1.4,w,len],[milk,0,1.56,w,len],[milk,0,2.93,w,len],[milk,0,3.064,w-.19,len-.19],[milk,0,3.12,w-.41,len-.52]])
  for(let j of [-3.72,-1.21,1.21,3.76]){f.box(j,0,3.12,.89,1.25,.125,0xc9c1a6);f.box(j,0,3.192,.78,1.2,.039,milk)}
  for(let s of [-1,1]){
   let q=side(s);
   for(let i=0;i<9;i++){
    let x=-4.57+i*1.134,door=s===1&&(i===4||i===8);
    if(door){
     q.panel(x,.015,1.54,1.106,2.25,rubber)
     for(let j of [0,1,2])q.panel(x,.023,.47+.15*j,1.01,.061,0x827d6d)
     for(let j of [-.47,.47])q.box(x+j,.033,1.605,.033,.035,1.788,0xc8a952)
    }else{
     q.panel(s*x,.009,2.099,1.072,1.201,rubber);
     for(let j of [-.255,.255])q.panel(s*x+j,.013,2.1,.489,1.111,windowTint,5);
     q.panel(s*x,.021,2.306,1.029,.034,chrome)
    }
   }
   q.box(0,.021,.593,len-.33,.065,.073,chrome)
   if(blue)for(let h=0;h<3;h++){
    let z=.73+.086*h;g.emit([q(-1.43,.034,z),q(-.77,.034,z),q(2.12,.034,z+.47),q(1.73,.034,z+.47)],0xf2eee3)
   }
   q.sign(-2.51,.043,1.145,1.59,.41,blue?'express':'route')
   for(let j=0;j<6;j++)q.panel(-s*4.66,.016,.823+j*.082,.727,.034,0x23372c)
   let r=end(s);r.panel(0,.016,2.003,2.221,s>0?1.396:1.043,rubber)
   for(let k of [-1,1]){
    r.panel(.536*k,.022,2.004,1.036,s>0?1.307:.924,windowTint,5)
    r.box(.793*k,.029,.897,.49,.051,.29,rubber);r.panel(.755*k,.061,.92,.351,.192,s>0?0xeeeadc:0xb44430);r.panel(1.006*k,.061,.92,.121,.22,0xcc812c)
    if(s>0){pipe(r(k*1.05,.058,2.63),r(k*1.357,.11,2.33),.021,dk,5);r.box(k*1.378,.087,2.216,.18,.09,.357,iron);pipe(r(k*.91,.053,1.413),r(k*.06,.053,1.575),.018,dk,4)}
   }
   r.sign(0,.034,2.797,1.541,.37,blue?'express':'route');r.box(0,.034,.577,2.384,.103,.219,0x808681);r.sign(0,.096,.596,.492,.226,'taxi')
   for(let k=0;k<5;k++)r.panel(0,.02,.807+k*.068,.922,.034,0x3f4540)
  }
 }else if(truck){
  f.box(0,0,.434,4.527,1.526,.241,rubber)
  f.box(1.525,0,1.09,1.5,w,1.44,col);f.box(-.793,0,.781,2.958,w,.251,0x848782)
  for(let s of [-1,1]){
   let q=side(s);q.box(-s*.796,0,1.074,2.967,.076,.411,col);q.panel(s*1.5,.013,1.451,1.243,.525,windowTint,5)
   for(let i=0;i<6;i++)q.panel(s*(.597-i*.54),.044,1.048,.055,.38,chrome)
  }
  f.box(-2.233,0,1,.116,w,.514,col);f.box(1.51,0,1.866,1.51,w,.13,col);f.box(2.288,0,1.44,.036,w-.156,.587,windowTint,5)
 }else{
  loftCar([[0,0,.243,1.39,4.235],[col,0,.411,1.67,4.41],[col,0,.72,1.68,4.42],[col,0,.82,1.596,4.294], [col,-.166,.894,1.61,2.981],[windowTint,-.196,1.321,1.414,1.891],[col,-.195,1.393,1.41,1.716],[col,-.207,1.414,1.313,1.551]])
  for(let k of [-1,1]){
   let sideF=side(k);
   for(let x of [-1.502,-.193,1.204]){let u=x+(x< -1?.449:x>1?-.52:.008);pipe(f(x,.81*k,.888),f(u,.708*k,1.341),x===-.193?.044:.062,x===-.193?rubber:col,5)}
   sideF.box(0,.003,.505,len-.28,.026,.059,rubber);sideF.box(k*.87,.081,.978,.163,.125,.092,col);
   for(let z of [-1.078,-.006]){sideF.box(k*z,-.003,.717,.176,.033,.045,chrome);sideF.panel(k*(z-.111),.004,.586,.013,.326,0x555959)}
  }
  if(taxi){f.box(-.14,0,1.503,.27,.49,.194,0xe2c276);f.box(-.14,0,1.618,.26,.485,.041,ivory)}
 }
 if(!bus)for(let s of [-1,1]){
  let q=end(s)
  q.box(0,.018,.441,1.604,.108,.156,rubber);q.box(0,.083,.475,1.513,.026,.032,chrome);
  q.box(0,.009,.62,1.424,.041,.207,dk)
  for(let i of [-1,1]){
   q.panel(i*.508,.038,.638,.337,.152,s===1?0xe5dec5:0xad271a);
   q.panel(i*.711,.038,.638,.109,.147,0xda882b)
  }
  for(let i=0;i<3;i++)q.panel(0,.038,.632+i*.045,.686,.012,chrome)
  q.sign(0,.097,.415,.347,.167,taxi||truck?'taxi':'plate')
 }
 for(let i of [-1,1])for(let s of [-1,1]){
  let x=bus?(i===1?3.197:-2.721):truck?i*1.541:1.331*i+.041,k=s*w/2
  function hoop(v,V,r,c,n){pipe(f(x,k+v*s,R),f(x,k+V*s,R),r,c,n)}
  hoop(-.224,.039,R,rubber,bus?16:12);hoop(.04,.056,R*.641,chrome,10);hoop(.056,.068,R*.447,0x737572,10);hoop(.068,.08,R*.242,chrome,8)
 }
}


function distantVehicle(kind,c){
 let keep=g;g=new Batch('distant car')
 const f=frame([0,0,0]),bus=kind===3,truck=kind===2,k=0x4c565d;
 if(bus){
  f.box(0,0,.944,10.48,2.43,1.327,c===expressBlue?0xefece0:0xe8e1c5)
  f.box(0,0,1.165,10.505,2.452,.453,c===expressBlue?expressBlue:0x236b43)
  f.box(0,0,2.192,10.463,2.405,1.183,k)
  f.box(0,0,2.921,10.372,2.394,.331,c===expressBlue?0xefece0:c)
  for(let s of [-1,1])for(let x=-4.1;x<4.9;x+=1.311)f.panel(x,1.206*s,2.216,.101,1.239,c)
 }else{
  f.box(0,0,.575,truck?4.61:4.416,1.681,.77,c)
  f.box(truck?1.27:-.131,0,1.151,truck?1.63:2.784,1.61,truck?.746:.439,k)
  f.box(truck?1.27:-.166,0,truck?1.53:1.408,truck?1.61:2.103,1.52,.105,c)
  if(truck)patch(f,-.934,0,.975,2.421,1.47,0x756553)
  if(kind===1)f.box(0,0,1.553,.211,.352,.185,0xa07324)
 }
 let r=bus?.925:.632
 for(let dx of [-1,1])for(let dy of [-1,1])f.box(dx*(bus?3.247:1.412),dy*(bus?1.122:.779),r*.513,r,.223,r,0x282529)
 let geom=g.geom();g=keep;return geom
}
