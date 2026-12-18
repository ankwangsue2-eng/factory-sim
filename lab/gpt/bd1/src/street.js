function pathLength(P){let l=0;for(let i=1;i<P.length;i++)l+=dist(P[i-1],P[i]);return l}
function pointAlong(P,s){
 let i=1;while(i+1<P.length&&s>dist(P[i-1],P[i])){s-=dist(P[i-1],P[i]);i++}
 let a=P[i-1],b=P[i];return frame(mid(a,b,s/(dist(a,b)||1)),angle(a,b))
}
function nearPath(P,p){
 let j=0,best=1e6,along=0;
 for(let i=1;i<P.length;i++){
  let a=P[i-1],b=P[i],d=dist(a,b),s=cl(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(d||1),0,d),D=dist(p,mid(a,b,s/d));
  if(D<best){along=j+s;best=D}j+=d
 }
 return [along,best]
}
function ribbon(P,d1,d2,z,c,m,start=0,stop=Infinity){
 let l=0,lines=[];
 for(let j=0;j<P.length;j++){
  let a=angle(P[max(0,j-1)],P[j]||P[1]),b=angle(P[j],P[min(P.length-1,j+1)]);if(!j)a=b;if(j===P.length-1)b=a;
  let k=max(.48,1+cos(a-b)),u=(sin(a)+sin(b))/k,v=-(cos(a)+cos(b))/k;
  let X=q=>[cl(P[j][0]+u*q,0,264),cl(P[j][1]+v*q,0,235.2),z];lines.push([X(d1),X(d2)])
  if(!j)continue;
  let len=dist(P[j],P[j-1]),from=cl((start-l)/len,0,1),to=cl((stop-l)/len,0,1);
  if(to>from){
   let [L,R]=lines[j-1],[L1,R1]=lines[j],w=d2-d1,a=l+from*len,b=l+to*len;
   g.emit([mid(R,R1,from),mid(R,R1,to),mid(L,L1,to),mid(L,L1,from)],c,m,[[a,0],[b,0],[b,w],[a,w]])
  }l+=len
 }
}
function roadbed(){
 use(0);const f=frame([132,117.6,0]);
 for(let [z,h,c,m] of [[-5.43,.47,0x403f40,0],[-5.08,.28,0x625348,7],[-3.06,3.81,0x87654f,7],[-.92,.52,0x99826c,7],[-.5,.37,0x7f7567,7],[-.164,.32,0x565559,4]])f.box(0,0,z,263.998,235.198,h,c,m)
 patch(f,0,0,0,264,235.2,0xbeb5a5,1);
 for(let r of plan.streets.filter(a=>a.골목))ribbon(r.중심선,-r.폭_m/2,r.폭_m/2,.011+(+r.id.slice(1)%17)*.0009,0xc7bfb0,1)
 cap([plan.parking],.034,0xa29e90,1)
 let R=plan.streets[0].중심선,S=plan.streets[1].중심선
 for(let r of plan.streets.filter(a=>!a.골목).slice(2).reverse()){
  ribbon(r.중심선,-r.폭_m/2,r.폭_m/2,.041-.001*Number(r.id.slice(1)),r.폭_m>=6?0x848586:0xa49f95,r.폭_m>=6?4:1)
 }
 ribbon(S,-4.25,4.25,.043,0x767a7f,4);ribbon(R,-6,6,.045,0x71777d,4)
 for(let [i,p] of [R,S].entries()){
  let l=pathLength(p),m=i?4.25:6,sw=i?1.75:1.5;
  for(let side of [-1,1]){
   let ranges=i?[[0,l-4.25]]:side>0?[[0,56.9],[66.4,l-20.6],[l-12,l]]:[[0,48.6],[55.9,l]];
   for(let [j,k] of ranges){
    let t=(m+sw/2)*side
    ribbon(p,t-sw/2,t+sw/2,.164,0xc4afa0,8,j,k)
    ribbon(p,side*m-.095,side*m+.095,.18,0xc8c2b5,1,j,k)
    ribbon(p,side*(m-.245)-.072,side*(m-.245)+.072,.051,0xd5d3c0,0,j,k)
    for(let v=j;v<k;v+=2.95){
     let a=pointAlong(p,v)(0,side*(m-.035),.104),b=pointAlong(p,min(v+2.958,k))(0,side*(m-.035),.104)
     bar(a,b,.123,.145,0x989895)
    }
    for(let v=j+.45;v<k;v+=1.01)patch(pointAlong(p,v),0,m*side,.184,.016,.186,0x7e786f)
   }
  }
  let ranges=i?[[0,116],[126,139.3]]:[[0,27.5],[35,43.2],[72,95.82],[106,218],[226,l]];
  for(let [j,k] of ranges){
   if(!i)ribbon(p,-.075,.075,.057,0xd8b04d,0,j,k)
   for(let t=j+1.15;t<k-.52;t+=5.95){
    for(let v of i?[0,-3.15]:[-3,3])ribbon(p,v-.064,v+.064,.059,v===0?0xdab34d:0xdeddd3,0,t,min(t+2.85,k))
   }
  }
  for(let z=9;z<l-3;z+=13.29){
   let e=pointAlong(p,z),a=e(0,i?1.9:-1.14,.056);
   pipe(a,at(a,.069),.307,0x505456,14);pipe(at(a,.069),at(a,.073),.259,0x666769,12);
   for(let k=-2;k<=2;k++)patch(e,.065*k,i?1.9:-1.14,.076,.02,.34,0x4c5052)
   if(z%3<1.6)patch(e,-2.4,i?.6:3.7,.05,.8+rand(),.55+rand()*.55,0x676b6d,4)
  }
 }
 for(let [p,target,w] of [[R,[153.32,204],12],[S,[121.22,175.2],8.5],[R,[143.61,135.0],12]]){
  let f=pointAlong(p,nearPath(p,target)[0]),e=w/2;
  for(let j=-e+.46;j<e-.18;j+=.795)patch(f,0,j,.069,3.74,.397,0xe1e0d6)
  for(let t of [-1,1])patch(f,3.62*t,-t*e*.5,.064,.36,e-.18,0xdcded6)
  for(let s of [-1,1])signal(f,s,e)
 }
 for(let s of [15,83,117,167,207])for(let i of [-1,1])for(let j of [1.51,4.5]){
   let a=pointAlong(R,s),e=frame(a(0,j*i,.065),a.a+(i<0?PI:0))
   patch(e,-.48,0,0,2.16,.153,0xd6d5cd);
   g.emit([e(.36,.454,0),e(1.69,0,0),e(.36,-.454,0)],0xd6d5cd)
 }
 for(let a of plan.g.회전)if(a.from_lane===12&&a.to_lane===7||a.from_lane===19&&a.to_lane===5)
 for(let j=.5;j<pathLength(a.점);j+=1.27)ribbon(a.점,-.047,.047,.068,0xddd8ce,0,j,j+.56)
 for(let j=0;j<plan.stops.length;j++){
  let t=plan.stops[j],r=nearPath(R,t.위치)[0],s=j?-1:1
  for(let u=-7.5;u<7.45;u+=1.34)ribbon(R,s*3.02-.052,s*3.02+.052,.068,0xd9ca96,0,r+u,r+u+.62)
  let f=frame(at(t.위치,.17),pointAlong(R,r).a+(j?0:PI))
  f.rod(0,0,0,2.60,.043,0x848980);f.rod(0,0,0,.31,.115,iron)
  f.box(0,0,2.21,.524,.086,.763,0x20513e);f.sign(0,.049,2.21,.501,.742,'bs');let t2=frame(f(),f.a+PI);t2.sign(0,.049,2.21,.501,.742,'bs')
  f.box(0,0,2.61,.54,.12,.046,0x3b6950)
 }
 for(let t of [0,1]){let p=pointAlong(S,111.4-1.3*t);phone(frame(p(0,-5.06,.166),p.a))}
}
function signal(f,s,e){
 let p=f(2.25*s,(e+.3)*s,.17),h=5.83;pipe(p,at(p,h+.47),.082,iron,9,.056);pipe(p,at(p,.78),.131,0x4c504f,9)
 let b=f(2.25*s,s*(e-4.05),h);pipe(at(p,h),b,.059,iron);pipe(at(p,h+.42),b,.023,dk)
 let u=frame(b,f.a-(s>0?1:-1)*PI/2)
 u.box(0,0,-.31,1.31,.24,.436,0x363c39);u.box(0,0,-.12,.146,.135,.28,iron)
 for(let i=-1;i<=1;i++){
  pipe(u(.407*i,.118,-.31),u(.407*i,.185,-.31),.154,0x262a28,11)
  pipe(u(.407*i,.187,-.31),u(.407*i,.193,-.31),.123,i===-1&&e<5?0xe3452e:i===1&&e>5?0x55ad86:0x393d39,10)
  u.box(.407*i,.215,-.143,.281,.26,.035,0x343831)
 }
}
function phone(f){
 f.box(0,0,.085,1.04,.994,.161,0x928e82)
 for(let s of [-.46,.46])for(let t of [-.44,.44])f.box(s,t,1.174,.076,.076,2.218,0x608480)
 f.box(0,0,2.251,1.079,1.049,.257,0x306558);f.sign(0,.532,2.25,1.017,.232,'ph')
 f.box(0,0,2.417,1.057,1.02,.078,0xd3cbb7);f.box(0,0,1.11,.854,.834,1.831,0x86a3a6,5);f.box(0,.43,1.16,.044,.04,1.89,0xbfc5b7);f.box(0,.426,.5,.956,.048,.09,0xe7e2d5)
}
function tree(p,h,col,scale=1){
 let r=h*.4*scale;pipe(p,at(p,h*.71),h*.027,0x6b5844,8,h*.012)
 let branches=10,rot=rand()*TAU
 for(let i=0;i<branches;i++){
  let a=rot+2.399*i,f=frame(at(p,0),a),d=sqrt(1-i/branches)*r*(.45+rand()*.34),e=h*(.54+i*.042)+rand()*h*.06,b=f(d*.48,0,e-h*.215),u=f(d,0,e);
  pipe(at(p,h*(.21+i*.037)),b,h*.013,0x69523c,5,h*.008);pipe(b,u,h*.008,wood,5,h*.002);
  let baseC=lum(pick(col),.82+.235*i/branches)
  for(let j=0;j<69;j++){
   let az=rand()*TAU,t=rand()*2-1,k=Math.cbrt(rand()),dx=cos(az)*k*sqrt(1-t*t),dy=sin(az)*k*sqrt(1-t*t),v=r*.49
   let P=[u[0]+dx*v,u[1]+dy*v,u[2]+k*t*v*1.06],W=(.075+.096*rand())*r,F=frame(P,TAU*rand()),H=W*(.25+rand()*.85)
   let c=lum(baseC,.87+rand()*.21+t*.19)
   let N=V(dx,dy,k*t+.54).normalize().toArray()
   g.emit([F(-W*.97,0,.044),F(0,W*.55,-H*.48),F(W,0,H),F(-W*.12,-W*.66,H*.38)],c,0,null,[.75,.98,1.16,1],[N,N,N,N])
  }
 }
}
function utility(P){
 let last;
 for(let [x,y,z=7.3] of P){
  let f=frame([x,y,0],.1);
  f.rod(0,0,.02,z,.101,0x9a9990,8);f.rod(0,0,.14,1.42,.129,0x6a6c67)
  for(let i=0;i<4;i++)f.rod(0,0,.28+.29*i,.41+.29*i,.134,i%2?0xd8b153:0x4e504d)
  for(let h of [z-.27,z-1.24]){
    f.box(0,0,h,1.84,.094,.081,iron)
    for(let v of [-.81,-.35,.39,.79])f.rod(v,0,h,h+.17,.056,0x494846,6)
  }
  if(rand()<.46){f.rod(.33,0,z-2.27,z-1.58,.211,0x828986,10);f.box(.194,0,z-2.29,.67,.43,.088,iron)}
  pipe(f(0,0,z-2.5),f(.12,.85,z-2.01),.033,0x666660)
  f.box(.12,.9,z-2,.31,.52,.135,0xbbbbb4)
  if(last)for(let j=0;j<5;j++){
    let u=[-.81,-.35,.39,.79,.15][j],v=[-.1,-.1,-.1,-1.08,-2.45][j]
    cable(last[0](u,0,last[1]+v),f(u,0,z+v),.29+j*.057,j===4?.031:.015)
  }
  last=[f,z]
 }
}
function streetscape(){
 use(37)
 const autumn=[0xa69c41,0xdba747,0xb4a947,0x939141,0xc7ae41],green=[0x91a05b,0x879248,0xa8a35b,0xa8a054,0x869046],rust=[0xc18944,0xa35531,0xce8740,0xcf9f46,0xb06937];
 for(let [x,y] of plan.trees)tree([x,y,.05],6.48+rand()*1.33,pick([rust,green,autumn]))
 for(let [j,road] of plan.streets.slice(0,2).entries()){
  let P=road.중심선,L=pathLength(P)
  for(let side of [-1,1]){
   let poles=[]
   for(let t=8.6+(side+1)*4;t<L-3;t+=20.1){
    let f=pointAlong(P,t),d=(j?4.58:6.32)*side,p=f(0,d,.161)
    if(!j&&(p[1]>164&&p[1]<208||p[1]<24||abs(p[1]-47)<3.1||abs(p[1]-135)<6)||j&&p[0]>116)continue
    if(!objAt(...p))poles.push([p[0],p[1],8.6]);
    let q=f(8.03,d,.167)
    if(!j&&(q[1]>158&&q[1]<199||q[1]<20||abs(q[1]-135)<5||abs(q[1]-47)<6)||j&&abs(q[0]-111)<7)continue
    if(!objAt(...q)){
     tree(q,5.38+rand()*.78,pick([autumn,green,green,rust]),.88)
     patch(f,8.03,d,.179,.77,.72,0x6e5c42)
     for(let i=0;i<42;i++){let a=f(6+rand()*4,d+rand()*3-1.5,.19);
      patch(frame(a,rand()*PI),0,0,0,.067,.042,pick([0xb08235,0xb9a13e,0xbb6734]))}
    }
   }
   utility(poles)
  }
 }
 for(let idx of [7,8,9]){let p=plan.streets[idx].중심선,arr=[]
  for(let t=7.5;t<pathLength(p);t+=21.36){let q=pointAlong(p,t)(0,.696,6.62);if(!objAt(...q))arr.push(q)}
  utility(arr)
 }
 for(let p of [[31.42,113.6],[59.61,124.8],[15.2,147.6],[193.05,114.2],[242,136],[214.6,180.26],[161.1,168.5],[134.3,185],[139.9,165.81],[174,191.4],[74.92,91.45],[101,152.1],[200.9,201.1],[65.62,159.6],[21.40,120.41]]){
  if(!objAt(...p))tree(at(p,.05),4+rand()*1.6,pick([green,autumn,rust]),p[0]===21.40?.52:.84)
 }
}
function stopShop(){
 baseGroup=38;level=38;use(38);
 let f=between([146.32,52.92],[146.23,45.49])
 shop(f,7.42,3.5,3.04,0)
 for(let i of [-2.93,-2.35,-1.77])flower(f(i,.61,.06),.227)
 for(let x of [1.7,2.42,3.14]){
  f.box(x,.43,.54,.65,.62,1.02,x==1.7?0x995342:0x436b6d);f.box(x,.43,1.24,.68,.64,.47,0x394546)
  f.panel(x,.763,1.27,.47,.31,0x263237);f.box(x,.731,.99,.67,.349,.082,0xa1967e);
  f.rod(x-.133,.79,1,1.18,.023,0xb63320);f.rod(x+.088,.79,1,1.06,.035,0xdda54b)
 }
 let q=frame([145.05,52.31,.037],-PI/2)
 q.box(0,0,1,.956,.89,2.02,0x898576);q.box(0,0,2.063,1.28,1.15,.17,0x677575)
 q.panel(0,.453,1.32,.827,.78,0x42433e,5);q.sign(0,.458,1.888,.91,.289,'token');q.box(0,.559,.91,1.081,.337,.066,0xc5b899)
}

