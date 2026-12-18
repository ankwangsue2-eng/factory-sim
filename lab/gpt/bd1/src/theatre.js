/* T01 is a single footprint. The northern roof bay area is the published 1961 floor area.
   Its extent and service uses are an interpretation, not a measured interior plan. */
function cinema(){
 use(35)
 let [NW,NE,SE,SW]=plan.theatre.외곽,L=dist(NE,SE),u=angle(SE,NE),f=frame(NE,u);
 let boundary=t=>[NW,NE,mid(NE,SE,t),mid(NW,SW,t)]
 function area(p){return abs(p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2)}
 let l=0,r=1;for(let i=0;i<30;i++){let m=(l+r)*.5;if(area(boundary(m))>380.17)r=m;else l=m}
 let [,,J,K]=boundary(l),span=l*L
 const stucco=0xd2c7b0,edge=0xb5ab93,deep=0x502d25,accent=0x8d3225,coal=0x35393d;
 function roofBay(a,b,c,d,h,dh,n){
  let R=mid(a,b),S=mid(d,c)
  for(let side of [[a,R,S,d],[b,R,S,c]]){
   let [v,p,q,t]=side
   let pts=[at(v,h),at(p,h+dh),at(q,h+dh),at(t,h)]
   g.emit(pts,coal,10,[[0,0],[dist(v,p),0],[dist(t,q),dist(p,q)],[0,dist(v,t)]])
   bar(at(v,h+.03),at(t,h+.03),.21,.21,0x5f5e5a)
   for(let i=1;i<n;i++){
    let a=mid(v,t,i/n),b=mid(p,q,i/n);pipe(at(a,h+.025),at(b,h+dh+.025),.039,0x5d6062,5)
    if(i%2){let k=mid(a,b,.58);let pt=at(k,h+dh*.58+.14)
     box(pt,1.34,.82,.36,0x666865,u);box(at(k,pt[2]+.2),1.54,1.0,.075,0x9c9e98,u)
     for(let z=-1;z<=1;z++)box(at(k,pt[2]+z*.096),1.37,.86,.05,0x4e5456,u)
    }else{let v=mid(a,b,.31);box(at(v,h+dh*.31+.067),1.67,.76,.1,0x55565a,u)}
   }
  }
  pipe(at(R,h+dh),at(S,h+dh),.132,0x4a5051,9)
  for(let [aa,bb] of [[a,b],[c,d]]){let k=mid(aa,bb);g.emit([at(aa,h),at(bb,h),at(k,h+dh)],0x898579,1)}
  function a0(q){return q}
 }
 // Mitered junction between the auditorium and the lower, darker rear wing.
 const opening=15.07,back=2.03;
 let planFront=[NE,NW,K,J];
 wall(NE,NW,-.02,8,stucco);wall(NW,K,-.02,8,stucco);wall(K,J,5.36,8,edge)
 f.panel(-span/2,0,5.48,span,5.04,stucco,1)
 const start=-min(span-.11,opening);
 f.panel(start/2,-back,1.48,-start,3,0xc1b49a,1,[.67,.67,.86,.86]);
 for(let i of [start,0])wall(f(i,-back),f(i,.012),0,3.07,edge)
 f.panel((-span+start)/2,0,1.48,span+start,3.02,stucco,1)
 f.box(start/2,-1.00,2.95,-start,2.11,.17,0xcec2ab)
 f.box(start/2,-.95,.083,-start,2.36,.166,0x9f988b,1)
 f.box(start/2,.27,.046,-start,.29,.084,0xb2ab99)
 for(let i=start+.6;i<-.1;i+=.76)f.box(i,-.95,.17,.013,2.23,.009,0x787468)
 roofBay(NW,NE,J,K,8,1.27,5)
 shell([[J,K,SW,SE]],-.02,5.37,0xb6ac9f,1);roofBay(K,J,SE,SW,5.37,1.08,11)
 for(let j=span+1;j<L-1;j+=4.25){
  f.box(-j,.005,2.62,.23,.14,5.25,edge);windowSet(f,-j-1.86,.03,4.08,1.56,.69,false,true)
 }
 let side=between(SW,NW);
 for(let j=-24;j<=25;j+=4.2){
  let h=j>17?7.92:5.24;side.box(j,.037,h/2,.31,.14,h,edge)
  windowSet(side,j-1.89,.035,4.14,1.48,.71,false,true)
  if(j<12&&j>-20&&rand()>.46){side.panel(j-1.9,.04,1.35,2.66,2.64,0x68726e,6);side.box(j-1.9,.24,2.76,2.93,.67,.1,iron)}
  if(rand()>.62)side.rod(j+.26,.13,.08,h,.062,0x727476)
 }
 let north=between(NE,NW);
 north.box(0,.038,7.72,24.42,.16,.33,accent);north.box(0,.02,2.9,24.46,.14,.21,edge)
 for(let i=-10;i<12;i+=3.86){north.box(i,0,3.83,.34,.18,7.72,edge);windowSet(north,i+.93,.025,5.61,1.41,.76,false,true)}
 // The two-portrait billboard is held by an open steel rack, inside the roof footprint.
 const M=-7.72;
 for(let i=-14.9;i<-.1;i+=2.05){
  f.box(i,.117,6.02,.113,.15,5.97,iron);
  pipe(f(i,.18,8.97),f(i,-2.8,8.46),.046,iron,5)
 }
 f.box(M,.19,5.22,15.17,.195,4.16,deep)
 for(let k of [0,1]){
  let x=M+(k?3.74:-3.74)
  f.sign(x,.297,5.239,7.36,3.945,k?'filmB':'filmA')
  for(let z of [3.193,7.26])f.box(x,.314,z,7.46,.079,.083,0xcbac72)
  for(let t of [-1,1])f.box(x+t*3.718,.308,5.22,.078,.055,4.06,0x80583a)
 }
 f.box(M,.078,8.228,15.31,.41,1.841,0x694334);f.sign(M,.294,8.239,14.97,1.724,'nam')
 for(let z of [7.32,9.14])f.box(M,.303,z,15.55,.21,.081,0xc69a65)
 for(let t of [-1,1])f.box(M+7.54*t,.327,8.228,.081,.12,1.83,accent)
 for(let i=-13.76;i<0;i+=2.45){
  pipe(f(i,.02,9.16),f(i,.19,9.4),.028,dk);pipe(f(i,.19,9.4),f(i,.52,9.4),.023,dk)
  pipe(f(i,.52,9.28),f(i,.52,9.43),.126,0x42403d,9,.056)
 }
 for(let x of [-14.9,-10.53,-8.13,-4,-.27]){
  f.box(x,-.14,1.54,.256,.27,2.94,0xb9a98a)
  f.box(x,-.14,.48,.292,.31,.76,0x7c4a38,3)
  f.box(x,-.14,.923,.32,.34,.07,0xddc59e)
 }
 f.box(M,-.18,3.02,15.52,1.05,.22,accent)
 f.box(M,.318,2.94,15.47,.083,.136,0xdfbf84)
 f.box(M,.292,2.747,15.4,.115,.224,0x77312a)
 for(let j=-14.98;j<-.07;j+=.228)f.box(j,.354,2.745,.059,.016,.21,0xca8e56)
 f.box(-6.08,.344,2.89,4.16,.067,.525,0xe2c583);f.sign(-6.08,.385,2.89,4.05,.452,'dual')
 // Four-leaf glass doors aligned to the survey threshold, with brass pull bars.
 for(let i=0;i<4;i++){
  let x=-6.06+(i-1.5)*.746;
  f.box(x,-1.943,1.33,.728,.095,2.29,0x704534)
  f.panel(x,-1.887,1.52,.607,1.60,0x475c62,5)
  for(let z of [.52,1.03,1.67,2.32])f.box(x,-1.871,z,.713,.037,.056,0xb5875e)
  f.rod(x+(i%2?-.196:.196),-1.836,1.043,1.42,.023,0xc5a044)
 }
 f.sign(-6.06,-1.913,2.65,1.72,.35,'door')
 // Booth position is measured from T01's north-east corner along the east wall.
 f.box(-3.049,-1.37,1.396,1.686,1.208,2.42,0x8d4e32,3)
 f.panel(-3.049,-.747,1.678,1.47,1.062,0x506567,5)
 for(let j=-4;j<=4;j++)f.box(-3.049+j*.171,-.714,1.72,.018,.041,.951,0xc4b38e)
 f.box(-3.049,-.672,1.18,1.82,.414,.092,0xd2ba8b)
 f.sign(-3.049,-.754,2.395,1.451,.373,'ticket');f.box(-2.965,.386,2.455,1.523,.072,.354,deep);f.sign(-2.965,.426,2.455,1.463,.31,'ticket')
 for(let j=-3;j<=3;j++)f.box(-3.049+.237*j,-.67,2.691,.229,.48,.179,j%2?0xab4130:0xe8cda0)
 f.box(-1.223,-1.837,1.543,1.39,.16,1.798,wood);f.sign(-1.223,-1.751,1.543,1.282,1.68,'tt')
 for(let x of [-9.28,-11.58,-13.65]){
  f.box(x,-1.865,1.52,1.78,.22,1.89,deep);f.sign(x,-1.741,1.52,1.68,1.76,x==-9.28?'filmB':'filmA')
  f.box(x,-1.688,2.52,1.89,.39,.106,0xdac595)
 }
 for(let j=-13.7;j<-.8;j+=3.86)f.box(j,-1.01,2.805,1.11,.15,.12,0xffedb5)
 for(let j=0;j<4;j++)flower(f(-14.23+j*.39,-.72,.166),.175)
 // Painted side marquees for the narrow north alley.
 north.box(-6.33,.121,5.07,9.25,.25,2.58,deep);north.sign(-6.33,.26,5.56,9.01,1.31,'nam')
 north.sign(-6.33,.27,4.36,8.98,.937,'dual')
 return f
}
function homeAlley(){
 use(36)
 const h=between([21.83,124.37],[32.15,122.71]),c=0x855436;
 h.box(0,.14,.191,10.27,.38,.28,0x9f9483)
 h.box(0,.17,2.32,10.35,.26,.245,wood)
 for(let u of [-4.8,-2.4,0,2.4,4.8])h.box(u,.14,1.4,.155,.178,2.27,0x774931)
 for(let u of [-3.6,-1.2,1.2])windowSet(h,u,.081,1.362,1.92,1.61,true,true)
 gate(h,3.54,1.85,true)
 for(let i=0;i<6;i++)pot(h(-4.54+(i%3)*.48,.61+.452*floor(i/3),.057),.225,tint(0x58382c,.18),.46+rand()*.18)
 for(let i=0;i<4;i++)flower(h(-.17+.434*i,.42,.058),.164)
 const b=frame([23.95,122.45,0],-.145);
 for(let i of [-.84,.84])for(let j of [-.58,.58])b.box(i,j,.22,.13,.13,.44,wood)
 for(let j of [-.64,.64])b.box(0,j,.367,2.04,.1,.14,wood)
 for(let j=0;j<13;j++)b.box(0,(j-6)*.115,.456,2.045,.108,.08,tint(0xb98454,.14))
 let basin=b(.07,.37,.49);pipe(basin,at(basin,.673),.17,0x90372b,16,.25);pipe(at(basin,.675),at(basin,.68),.21,0x6b2b25,16);
 for(let j=0;j<12;j++)pot(b(.18*rand(),.28+.16*rand(),.675),.038,pick([0xe7d3a4,0xcfac72,0xeedaaf]),.064)
 for(let j=0;j<3;j++)flower(b(-1.24,-.47+j*.45,.056))
 let f=frame([21.88,119.68,0],.14);laundry(f,0,0,1.635,1.77)
 let chalk=frame([32.55,118.67,.056],1.42)
 for(let j=0;j<8;j++){
  let y=[0,-.285,.285,0,-.285,.285,0,0][j],x=[0,1,1,2,3,3,4,5][j]*.55;
  for(let k of [-1,1]){patch(chalk,x,y+.263*k,.008,.54,.03,0xebe2ce);patch(chalk,x+.263*k,y,.008,.032,.54,0xebe2ce)}
 }
 let q=frame([34.24,121.57,.065],.12)
 for(let j=0;j<4;j++){let a=frame(q((rand()-.5)*.61,(rand()-.5)*.38,.005*j),rand()*3);patch(a,0,0,.007,.171,.171,pick([0xb44932,0xe5b34a,0x426783,0xd3c3a1]));patch(a,.01,0,.009,.015,.17,0xe7d9bd)}
 let m=frame([21.71,121.85,.08],1.43);patch(m,0,0,0,1.62,1,0xcfa568);for(let i=0;i<118;i++){let a=m((rand()-.5)*1.45,(rand()-.5)*.88,.035);box(a,.111,.025,.027,tint(0xc13720,.21),rand()*PI)}
 for(let j=0;j<7;j++)flower([35.32+j*.23,123.72+j*.39,.06],.16+rand()*.06)
 for(let k of [-1,1])pipe([25.54,121.48+k*.078,.233],[28.84,121.35+k*.078,.233],.012,0x492e20,5);
 return b
}
