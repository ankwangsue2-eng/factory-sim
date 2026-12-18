/* House finishes common to every lot, including those outside the study block. */
function frenchRoof(h,f,w,d,H){
 let a=w*.5+.106,b=d*.5+.106,l=a-.894,m=b-.894,z=H+.10,u=z+1.393,hue=[0x844c3b,0xa85d43,0x4b6e72,0x474e5e,0x745446][h.number%5]
 const ring=(r,s,z)=>[f(-r,s,z),f(r,s,z),f(r,-s,z),f(-r,-s,z)]
 let K=ring(a,b,z),L=ring(l,m,u)
 for(let j=0;j<4;j++){
  let i=(j+1)%4,W=dist(K[i],K[j]),V=dist(L[i],L[j]),e=(W-V)/2
  g.emit([K[j],K[i],L[i],L[j]],hue,2,[[0,0],[W,0],[V+e,1.654],[e,1.654]],[.8,.81,1.14,1.12])
  if(grade)pipe(K[j],L[j],.078,lum(hue,.79),6)
  if(grade)bar(at(K[i],z-.055),at(K[j],z-.055),.118,.156,ivory)
 }
 ridge(f,2*l,2*m,u-.127,0,'hip',11,.196,lum(hue,.90),false)
 if(!grade)return
 for(let side of [0,2]){
  let r=frame(f(),f.a+side*PI/2)
  for(let j of (w<6.4?[0]:[-.198*w,.198*w])){
   let q=frame(r(j,b-.201,z+.224),r.a);
   q.box(0,-.296,.402,1.102,.609,.799,0xe6cfac,1)
   q.panel(0,.019,.432,.816,.627,0x465769,5);q.box(0,.044,.432,.049,.06,.626,ivory)
   ridge(frame(q(0,-.337,0),q.a+PI/2),1.36,1.226,.695,.02,'gable',27,.086,hue,false)
  }
 }
}
function leanKitchen(h){
 if(!h.lean)return;
 let [side,x,w,d]=h.lean,p=frontFrame(h,side),f=frame(p(x,0,0),p.a),z=d<.51?1.819:2.111
 f.box(0,d/2,z*.5,w,d,z,[0x98886a,0xbaad8d,0x986553,0x867b66][h.win],h.win===2?3:1)
 let A=f(-w*.5-.046,d+.049,z+.041),B=f(w*.5+.046,d+.049,z+.041),C=f(w*.5+.046,-.012,z+.284),D=f(-w*.5-.046,-.012,z+.284)
 g.emit([A,B,C,D],h.win%2?0x638389:0x997a63,10,[[0,0],[w,0],[w,d],[0,d]])
 for(let s of [-1,1])g.emit([f(w*.5*s,d,z),f(w*.5*s,0,z),f(w*.5*s,0,z+.284)],0xac977b)
 f.panel(0,d+.007,z*.481,min(.742,w-.083),z*.939,h.win%2?0x6c5040:0x556b65,24)
 if(!grade)return
 f.box(.241,d+.046,z*.54,.046,.087,.181,iron);bar(A,B,.062,.089,0x574437)
 if(w>1.39){
  for(let k=-2;k<3;k++)f.panel(-w*.346,d+.012,1.536+.058*k,.249,.031,dk)
  f.rod(-w*.36,d*.661,z-.028,z+.971,.066,0x70665b);f.rod(-w*.36,d*.661,z+.97,z+1.034,.115,0x756456)
 }
}
function mailBag(f,w,h){
 let x=.5*w+.365,j=h.number
 if(j%4!==0){
  let u=j%2?0x4b765e:0xa06638
  pipe(f(x-.11,.084,1.328),f(x,.083,1.511),.009,ivory,4);pipe(f(x+.11,.084,1.328),f(x,.083,1.511),.009,ivory,4)
  f.box(x,.079,1.167,.224,.145,.315,u)
  f.box(x,.083,1.343,.257,.157,.044,lum(u,1.234))
  f.panel(x,.154,1.19,.13,.084,0xe8dfb3,1)
  if(j%3)f.rod(x-.02,.071,1.339,1.416,.042,0xe5dfc5)
 }
 for(let i=0;i<3;i++)f.panel(-w*.5-.322+.066*i,.147,1.414,.046,.011,ivory)
}
function gas(f,x,y){
 let c=0xb4b4a4;
 f.rod(x,y,.008,.112,.147,0x6e736f,9)
 pipe(f(x,y,.097),f(x,y,.18),.132,c,10,.172)
 f.rod(x,y,.174,.728,.171,c,11)
 pipe(f(x,y,.728),f(x,y,.813),.171,0xaeaf9d,11,.08)
 f.rod(x,y,.806,.897,.047,iron)
 f.rod(x,y,.896,.927,.053,0x973530)
 for(let i of [-1,1])f.box(x+i*.076,y,.875,.023,.131,.176,c)
 f.rod(x,y,.951,.982,.106,c,9)
 f.rod(x,y,.502,.533,.173,0x815e46,10)
}
function wallLife(h){
 if(grade!==2||h.shops)return
 let p=h.fenceRing||h.parcel[0],K=gateFrame(h),w=h.gate[3],j=h.number;
 if(!h.focus&&j%3!==0)coal(K,-w/2-.763,.193,.043,4,true)
 let L=0,a,b;
 for(let i=0;i<p.length;i++){
  let u=p[i],v=p[(i+1)%p.length],l=dist(u,v)
  if(l>L&&dist(u,K())+dist(v,K())>l+.012){a=u;b=v;L=l}
 }
 if(!L||h.fence===1)return
 let q=between(a,b),z=h.bh+.065
 if(j%3===0){
  for(let i=0;i<3;i++)plant(q((i-1)*.338,-.093,z),.123);
 }else{
  for(let i=-L*.41;i<L*.416;i+=.094+rand()*.101){
   let x=rand()*.024,h=z+.053+.098*rand()
   g.emit([q(i,-.05,z),q(i+.08,-.16,z),q(i+x,-.113,h)],pick([0x5b7568,0x798974,0x607b69,0x879e93]))
   g.emit([q(i+.021,-.18,z),q(i+.068,-.077,z),q(i+x,-.113,h)],0x536f5c)
  }
 }
}
function aerial(h){
 let [u,v,w,d,e,type,H]=h.wings[0],r=yardFrame(h),f=frame(r(u,v),r.a)
 let c=h.number,old=type==='tile',sg=c%2?1:-1,flip=w<d
 let rise=h.french?1.47+min(w,d)*.095:old?(min(w,d)*.5+e)*Math.tan(h.pitch*rad)+.155:.106
 let p=frame(f(old?(flip?0:sg*.209*w):h.french?0:-w*.5+.366,old?(flip?sg*.209*d:0):h.french?0:d*.5-.393,H+rise-.095),f.a+c*2.4);
 if(!grade){p.panel(0,0,1.1,.047,2.19,iron);p.panel(0,0,2.18,1.36,.042,iron);return}
 antenna(p,0,0,0)
}
function outsideLiving(h){
 const [u,v,w,d,e,type,H]=h.wings[0],r=yardFrame(h),f=frame(r(u,v,H+.101),r.a+(!h.focus&&h.id!=="P300"&&h.number%3===1?PI:0));
 if(type==='flat'&&!h.french){
  let x=w/2-1.09,y=-d/2+1.09
  if(h.tank){
   if(grade){waterTower(f,x,y);tankAccess(h,f,x,y)}
   else {
    f.box(x,y,.167,1.316,1.316,.324,0x9f9184);f.rod(x,y,.31,1.646,.629,0x547f87,7)
    f.rod(x,y,1.644,1.779,.442,0x7699a2,7)
    tankAccess(h,f,x,y)
   }
  }
  if(h.hut){
   let L=min(2.75,w-1.32),B=min(3.423,d-2.23),i=-w*.5+L*.5+.38,j=-d*.5+B*.5+.356
   f.box(i,j,1.094,L,B,2.181,0xd9c7a4,1);f.box(i,j,2.234,L+.117,B+.125,.164,0x897e70)
   f.panel(i,j+B*.5+.012,1.016,.884,2.022,0x44665a,24)
  }
  if(grade){
   let n=min(3+h.number%4,Math.floor(w*.91)-1)
   if(n>=3){
    jarLine(f,.186*w,d/2-.631,n)
    if(surveyEdges)surveyEdges.jarZones.push([h.id,[f(.186*w-.231*n-.054,d/2-.29,.172),f(.186*w+.231*n+.054,d/2-.29,.172),f(.186*w+.231*n+.054,d/2-.972,.172),f(.186*w-.231*n-.054,d/2-.972,.172)]])
   }
   let B=frame(f(-w/2+.583,-d/2+.58,0),f.a-PI/2)
   if(!h.hut&&d>4.86)laundry(B,.458,.06,min(d-2.185,3.04),1.671)
   if(grade===2){
    for(let i=0;i<4;i++)plant(f(-w/2+.828+i*.387,d/2-.577,.006),.149)
    if(d>5.43&&!h.hut&&(h.number%3!==0||h.id==="P300"||h.focus))peppers(f,w*.078,.44)
   }
  }
 }
 if(grade===2){
  if(h.focus&&['C1','C2','M1','M2','E1','E2','E5','S1'].includes(h.id))furnish(h)
  if(h.id==='N2'){
   let b=frame(r(-3.172,v+d/2+1.14,.039),r.a+PI/2)
   jarLine(b,1.34,0,5);basin(r,-1.671,v+d/2+1.875)
   for(let j=0;j<4;j++)plant(r(-2.694+j*.397,v+d/2+3.399,.042),.141+j*.018)
   coal(r,.54,v+d/2+.494,.049,10)
  }
  for(let [kind,x,y,a] of h.yardItems){
   let p=frame(r(x,y,.04),r.a+a*PI/2)
   if(kind==='jars')jarLine(p,0,0,3)
   if(kind==='sink')basin(p,0,0)
   if(kind==='gas')gas(p,0,0)
   if(kind==='line')laundry(p,-1.092,0,2.162,1.746)
   if(kind==='coal')coal(p,-.301,-.065,.003,10)
   if(kind==='bench')platform(p,1.864)
   if(kind==='pots')for(let k of [-1,0,1])plant(p(k*.368,0,.004),.154)
  }
  if(h.open&&!h.shops&&h.id!=='C1'&&h.id!=='C2'){
   let g0=gateFrame(h),m=h.gate[3]*.5+.194
   plant(g0(m,-.323,.04),.127)
  }
  wallLife(h)
 }
}
function buildLot(h,quality){
 grade=quality;activeLot=h;h.hero=quality===2;seed=8803447+h.number*777
 cap(h.parcel,.036,h.t[0]!=='H'?0xa39c8c:0xa8977e,7)
 if(h.yardPoly)for(let a of h.yardPoly)cap(a,.037,h.set===2?0xa39c8c:0xb49c7a,h.set===2?1:7)
 if(reserveTypes[h.t])reserveTypes[h.t](h,wingHouse)
 else h.wings.forEach((w,j)=>wingHouse(h,w,j))
 border(h);leanKitchen(h);aerial(h)
 if(quality>0&&h.id==="S2")playDrop()
 if(h.shops)storefront(h)
 accessWorks(h);outsideLiving(h)
 h.hero=h.focus;activeLot=null
}
