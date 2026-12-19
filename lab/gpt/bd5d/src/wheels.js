// +x is the direction of travel. Lateral positive is the passenger side.
function wagon(f,col,kind=0){
 let bus=kind===3,truck=kind===2,taxi=kind===1,w=bus?2.45:truck?1.71:1.68,len=bus?10.51:truck?4.62:4.42,R=bus?.479:truck?.336:.312;
 let chrome=0xb6b7af,rubber=0x24282a,windowTint=0x42555e,blue=col===expressBlue,milk=blue?0xefece0:0xe8e1c5,jade=blue?expressBlue:0x236b43;
 let end=s=>frame(f(s*len/2,0,0),f.a+s*PI/2)
 let side=s=>frame(f(0,s*w/2,0),f.a+(s<0?PI:0))
 function body(x,z,W,L,C=.16){
  let ring=[],radius=min(W*.21,L*.205,C)
  for(let j=0;j<4;j++){
   let a=PI*.5*(1-j),u=(j===0||j===1?1:-1)*(L/2-radius),v=(j===0||j===3?1:-1)*(W/2-radius)
   for(let k=0;k<4;k++)ring.push(f(x+u+radius*cos(a-k*PI/6),v+radius*sin(a-k*PI/6),z))
  }
  return ring
 }
 function loftCar(rows){
  let P=rows.map(([_,...r])=>body(...r));g.emit(P[0].slice().reverse(),rubber);
  for(let i=1;i<P.length;i++)for(let j=0;j<P[0].length;j++){
   let a=P[i-1],b=P[i],k=(j+1)%a.length;
   g.emit([a[j],a[k],b[k],b[j]],rows[i][0],rows[i][0]===windowTint?45:44,[[0,0],[dist(a[j],a[k]),0],[dist(a[j],a[k]),1],[0,1]])
  }
  g.emit(P.at(-1),bus?milk:col,44)
 }
 if(bus){
  loftCar([[0,0,.389,w-.16,len-.1],[milk,0,.56,w,len],[milk,0,.87,w,len],[jade,0,1.4,w,len],[milk,0,1.56,w,len],[milk,0,2.93,w,len],[milk,0,3.064,w-.125,len-.16],[milk,0,3.12,w-.351,len-.422]])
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
     for(let j of [-.255,.255])q.panel(s*x+j,.013,2.1,.489,1.111,windowTint,45);
     // Tint, upper vent lights, window latches, seat tops and the hand rail behind the glass.
     let v=s*x
     q.panel(v,.021,2.306,1.029,.034,chrome)
     q.panel(v,.022,2.535,1.004,.123,blue?0x345877:0x426a5d,45)
     q.panel(v-.098,.024,2.36,.132,.048,0x969e91)
     q.panel(v,.033,1.488,1.096,.043,0xc9c6b0)
     for(let u of [-.264,.264]){
      q.panel(v+u,.023,1.731,.37,.269,blue?0x3c485a:0x394e48)
      q.panel(v+u,.026,1.854,.29,.056,blue?0x999999:0x65706d)
     }
     if(i%2===0){
      q.panel(v-.411,.024,2.061,.021,.49,0xc0ae72)
      q.panel(v+.201,.024,2.18,.024,.218,0x908663)
      q.panel(v+.201,.026,2.068,.136,.04,0xb4ae9e)
     }
     if(i===8&&s<0){
      bulb(q,v-.083,.027,2.114,.091,.026,.124,0x65574c,7)
      q.panel(v-.101,.056,2.197,.225,.07,0x303435)
      q.panel(v-.071,.055,1.879,.248,.27,0x424545)
     }
    }
   }
   q.box(0,.013,1.384,len-.38,.041,.032,blue?0x113768:0x285036)
   q.box(0,.015,2.785,len-.359,.037,.029,chrome)
   for(let u of [-4.822,-1.893,1.815,4.86])q.panel(u,.036,.711,.067,.057,0xdf8821)
   for(let u of [-1.41,1.61]){q.panel(u,.029,.803,.89,.019,0x58594f);q.panel(u,.033,.848,.12,.031,chrome)}
   q.box(0,.021,.593,len-.33,.065,.073,chrome)
   if(blue)for(let h=0;h<3;h++){
    let z=.73+.086*h;g.emit([q(-1.43,.034,z),q(-.77,.034,z),q(2.12,.034,z+.47),q(1.73,.034,z+.47)],0xf2eee3)
   }
   q.sign(-2.51,.043,1.145,1.59,.41,blue?'express':'route')
   for(let j=0;j<6;j++)q.panel(-s*4.66,.016,.823+j*.082,.727,.034,0x23372c)
   let r=end(s);r.panel(0,.016,2.003,2.221,s>0?1.396:1.043,rubber)
   for(let k of [-1,1]){
    r.panel(.536*k,.022,2.004,1.036,s>0?1.307:.924,windowTint,45)
    r.box(.793*k,.029,.897,.49,.051,.29,rubber);r.panel(.755*k,.061,.92,.351,.192,s>0?0xeeeadc:0xb44430);r.panel(1.006*k,.061,.92,.121,.22,0xcc812c)
    if(s>0){pipe(r(k*1.05,.058,2.63),r(k*1.357,.11,2.33),.021,dk,5);r.box(k*1.378,.087,2.216,.18,.09,.357,iron);pipe(r(k*.91,.053,1.413),r(k*.06,.053,1.575),.018,dk,4)}
   }
   if(s>0){
    r.panel(-.555,.031,1.73,.399,.294,0x384550)
    bulb(r,-.56,.038,1.986,.104,.038,.135,0x857469)
    r.panel(-.56,.066,2.073,.217,.071,0x2f3337)
    r.panel(-.56,.074,1.695,.473,.062,0x252e36)
    r.panel(.623,.039,1.585,.63,.286,0xe9dbbd);r.sign(.623,.046,1.586,.613,.196,blue?'express':'route')
   }
   for(let j of [-1,1]){
    r.box(j*.945,.047,2.802,.126,.032,.065,s>0?0xe09f39:0xc03828)
    r.panel(j*.834,.065,.826,.392,.024,chrome)
    if(s>0)r.panel(j*.764,.069,.923,.017,.164,0x9e977a)
   }
   r.sign(0,.034,2.797,1.541,.37,blue?'express':'route');r.box(0,.034,.577,2.384,.103,.219,0x808681);r.sign(0,.096,.596,.492,.226,'taxi')
   for(let k=0;k<5;k++)r.panel(0,.02,.807+k*.068,.922,.034,0x3f4540)
  }
 }else if(truck){
  f.box(0,0,.434,4.527,1.526,.241,rubber)
  f.box(1.525,0,1.09,1.5,w,1.44,col);f.box(-.793,0,.781,2.958,w,.251,0x848782)
  for(let s of [-1,1]){
   let q=side(s);q.box(-s*.796,0,1.074,2.967,.076,.411,col);q.panel(s*1.5,.013,1.451,1.243,.525,windowTint,45)
   q.box(1.929*s,.053,1.386,.124,.169,.19,dk)
   q.panel(s*1.173,.021,1.095,.173,.042,dk)
   q.panel(s*2.014,.029,1.445,.052,.548,rubber)
   for(let i=0;i<6;i++)q.panel(s*(.597-i*.54),.044,1.048,.055,.38,chrome)
  }
  for(let i=-4;i<=4;i++)f.box(-.79,.161*i,.914,2.881,.023,.027,0xb9b5a6)
  for(let n=0;n<3;n++){
   let u=-1.798+.618*n
   f.box(u,.352,1.127,.58,.589,.402,n===1?0xa07947:0x8d5f39,24)
   for(let j of [-1,1])f.box(u+.232*j,.352,1.335,.038,.587,.022,0xd4bb87)
  }
  f.box(-2.233,0,1,.116,w,.514,col);f.box(1.51,0,1.866,1.51,w,.13,col);f.box(2.288,0,1.44,.036,w-.156,.587,windowTint,45)
 }else{
  loftCar([[0,0,.243,1.39,4.235],[col,0,.411,1.67,4.41],[col,0,.686,1.68,4.42,.14],[col,0,.754,1.644,4.378,.185],[col,0,.808,1.604,4.245,.212],[col,-.095,.863,1.591,3.418,.263],[col,-.166,.894,1.582,2.981,.192],[windowTint,-.196,1.321,1.414,1.891,.173],[col,-.195,1.366,1.394,1.811,.212],[col,-.206,1.401,1.31,1.708,.279],[col,-.209,1.427,1.153,1.49,.28]])
  for(let k of [-1,1]){
   let sideF=side(k);
   for(let x of [-1.502,-.193,1.204]){let u=x+(x< -1?.449:x>1?-.52:.008);pipe(f(x,.81*k,.888),f(u,.708*k,1.341),x===-.193?.044:.062,x===-.193?rubber:col,5)}
   pipe(f(-1.589,k*.798,.87),f(1.226,k*.798,.87),.018,chrome,5)
   pipe(f(-1.04,k*.79,.891),f(-.938,k*.715,1.319),.016,dk,4)
   sideF.box(k*.87,.145,.978,.121,.015,.053,0x728997)
   sideF.panel(0,.021,.533,3.94,.018,chrome)
   if(taxi)sideF.panel(0,.013,.654,3.872,.074,0x486d63)
   sideF.box(0,.003,.505,len-.28,.026,.059,rubber);sideF.box(k*.87,.081,.978,.163,.125,.092,col);
   for(let z of [-1.078,-.006]){sideF.box(k*z,-.003,.717,.176,.033,.045,chrome);sideF.panel(k*(z-.111),.004,.586,.013,.326,0x555959)}
  }
  for(let k of [-1,1]){
   pipe(f(.889,k*.473,.904),f(1.187,k*.164,.915),.012,dk,4)
   pipe(f(.596,k*.527,.88),f(1.175,k*.147,.912),.013,dk,4)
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
  for(let j of [-1,1]){
   q.panel(j*.511,.044,.639,.02,.135,chrome)
   q.panel(j*.521,.052,.68,.27,.022,s>0?0xfaf5d7:0xe46042)
   q.panel(j*.701,.043,.439,.084,.05,0xb47737)
   if(s>0){q.panel(j*.437,.044,.639,.073,.092,0xffefc7);q.panel(j*.599,.044,.639,.061,.077,0xe0d8c3)}
  }
  q.sign(0,.097,.415,.347,.167,taxi||truck?'taxi':'plate')
 }
 for(let i of [-1,1])for(let s of [-1,1]){
  let x=bus?(i===1?3.197:-2.721):truck?i*1.541:1.331*i+.041,k=s*w/2
  function hoop(v,V,r,c,n){pipe(f(x,k+v*s,R),f(x,k+V*s,R),r,c,n)}
  hoop(-.212,.021,R,0x24262a,bus?22:16)
  hoop(.021,.037,R*.942,0x333435,16);hoop(.037,.044,R*.757,0x1b2023,16)
  hoop(.044,.054,R*.665,0xcecabc,16);hoop(.054,.06,R*.568,0x6c777c,14)
  hoop(.06,.077,R*.324,chrome,12);hoop(.077,.084,R*.202,0x939790,8)
  if(g.name!=='w')for(let n=0;n<7;n++){
   let r=n*TAU/7,x0=x+R*.459*cos(r),z=R+R*.459*sin(r)
   pipe(f(x0,k+.061*s,z),f(x0,k+.066*s,z),R*.074,0x23282d,5)
  }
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
// Moving hubs, studs and rear stop lights share one instanced mesh per material.
let wheelSkins,lampsRear;
function roadDetail(){
 const was=g;g=new Batch('hubs')
 for(let j=0;j<8;j++){
  let a=j*TAU/8
  for(let [s,r,c]of [[.475,.091,0x272b2c],[.252,.038,0xe1dfce]]){
   let x=cos(a)*s,z=sin(a)*s
   pipe([x,-.006,z],[x,-.032,z],r,c,6)
  }
 }
 wheelSkins=new T.InstancedMesh(g.geom(),paint,36)
 lampsRear=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xff4c28}),18)
 for(let x of [wheelSkins,lampsRear]){x.frustumCulled=false;mobileStage.add(x)}
 g=was
}
function wheelsAt(a,dt){
 if(a.mesh.geometry!==a.full||!a.mesh.visible)return
 let bus=a.kind===3,truck=a.kind===2,R=bus?.479:truck?.336:.312,W=bus?1.225:truck?.855:.84
 let f=frame(a.pos,a.dir),spin=-a.s/R
 let basis=new T.Matrix4().makeRotationZ(a.dir)
 for(let j of [-1,1])for(let k of [-1,1]){
  let x=bus?(j<0?-2.721:3.197):truck?j*1.541:j*1.331+.041
  let start=f(x,k*(W+.063),R)
  let m=basis.clone().multiply(new T.Matrix4().makeRotationY(-spin)).scale(V(R,k*R,R)).setPosition(...start)
  wheelSkins.setMatrixAt(wheelSkins.count++,m)
 }
 if((a.v<.085||a.lastVelocity>a.v+.001)&&!(a.stop&&a.stop.wait>0&&!a.stop.served))for(let s of [-1,1]){
  let p=f(bus?-5.323:truck?-2.368:-2.271,s*(bus?.756:.52),bus?.916:.649)
  lampsRear.setMatrixAt(lampsRear.count++,basis.clone().scale(V(.018,bus?.312:.26,.102)).setPosition(...p))
 }
 a.lastVelocity=a.v
}
