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
// The unedited street survey stays in plan.streets for the comparison log.
// Only the photographed walking alignments get a surface and a public route.
function streets6(){
 const rev=plan.revision6,active=[]
 for(const r of plan.streets)if(r.골목&&!rev.remove.includes(r.id)){
  let t=r.중심선
  if(r.id==='L01')t=[[14.62,159.94],...t.slice(1)]
  if(['S062','S078','S088','S031','S044','S018','S135'].includes(r.id)){
   t=t.filter(p=>p[1]>184||p[1]<176)
   if(t.length<2)continue
  }
  active.push({...r,중심선:t})
 }
 return active
}
function roadbed(){
 use(0);const f=frame([132,117.6,0]);
 let depth=0;use(2)
 for(let [h,c,m] of [[.554,0x5c5e60,4],[1.14,0xa79c88,7],[3.654,0x8c6b4f,7],[1.708,0x5e4636,7]]){for(let i=0;i<4;i++){
  let a=frame([132,117.6,0],i*PI/2)
  a.panel(0,i%2?131.999:117.599,-depth-h*.5-.003,i%2?235.198:263.998,h,c,m)
 }depth+=h}
 use(0);patch(f,0,0,0,264,235.2,0xcfc8b8,1);
 for(let r of streets6())ribbon(r.중심선,-r.폭_m/2,r.폭_m/2,.011+(+r.id.slice(1)%17)*.0009,0xc7bfb0,1)
 cap([plan.parking],.034,0xa29e90,1)
 let R=plan.streets[0].중심선,S=plan.streets[1].중심선
 for(let r of plan.streets.filter(a=>!a.골목).slice(2).reverse()){
  ribbon(r.중심선,-r.폭_m/2,r.폭_m/2,.041-.001*Number(r.id.slice(1)),r.폭_m>=6?0x848586:0xa49f95,r.폭_m>=6?4:1)
 }
 ribbon(S,-4.25,4.25,.043,0x5f6266,4);ribbon(R,-6,6,.045,0x5f6266,4)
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

}
const bulbHolders=[]
function signal(f,s,e){
 let p=f(2.25*s,(e+.3)*s,.17),h=5.83;pipe(p,at(p,h+.47),.082,iron,9,.056);pipe(p,at(p,.78),.131,0x4c504f,9)
 let b=f(2.25*s,s*(e-4.05),h);pipe(at(p,h),b,.059,iron);pipe(at(p,h+.42),b,.023,dk)
 let u=frame(b,f.a-(s>0?1:-1)*PI/2)
 bulbHolders.push([u,e>5]);u.box(0,0,-.31,1.31,.24,.436,0x363c39);u.box(0,0,-.12,.146,.135,.28,iron)
 for(let i=-1;i<=1;i++){
  pipe(u(.407*i,.118,-.31),u(.407*i,.185,-.31),.154,0x262a28,11)
  pipe(u(.407*i,.187,-.31),u(.407*i,.193,-.31),.123,0x323636,10)
  u.box(.407*i,.215,-.143,.281,.26,.035,0x343831)
 }
}
function paving(){
 use(0)
 for(let P of plan.revision6.spurs)ribbon(P,-.764,.764,.024,0xbeb8a8,1);
 let strips=streets6()
 for(let r of [...strips,{중심선:plan.link,폭_m:2.76,id:'Y0'}]){
  let P=r.중심선,w=r.폭_m,l=pathLength(P),hero=r.id==='Y0',z=hero?.038:.029+Number(r.id.slice(1))*.000018
  ribbon(P,-w/2,w/2,z,0xcfc8b8,1)
  ribbon(P,-.098,.098,z+.002,0xaba696,1)
  ribbon(P,-.063,.062,z+.004,0xb7ae9e,1)
  for(let j=.49;j<l;j+=1.5){
   let f=pointAlong(P,j),p=f()
   let far=p[0]>56||p[1]<103||p[1]>164;if(far&&floor(j)%2)continue
   patch(f,0,0,z+.005,.017,w,0x948e7e,1)
   patch(f,.023,0,z+.006,.014,w,0xe2dac8)
   if(rand()<.31){
    let h=frame(f(.22,0,z+.007),f.a+rand()*.16)
    g.emit([h(-.52,-.04),h(-.12,.192),h(.568,.074),h(.362,-.089),h(-.218,-.177)],0xb9b19f,1)
   }
   if(rand()<.17){
    patch(f,.11,0,z+.011,.372,.255,0x746e64)
    for(let k=-2;k<3;k++)patch(f,.108+k*.062,0,z+.012,.035,.183,0x3f413d)
   }
   for(let s of [-1,1])for(let k=0;k<(far?2:14);k++)leaflet(f(rand()*1.19,s*(w*.5-rand()*.3),z+.013))
  }
 }
 let j=0
 for(const [name,ids] of Object.entries(plan.revision6.walks)){
  const P=ids.map(i=>plan.w.노드[i]),z=.046+.00031*j++,length=pathLength(P)
  ribbon(P,-.466,.466,z,0xbeb5a2,1)
  ribbon(P,-.352,-.315,z+.0015,0xa79e8b,1)
  for(let k=.47;k<length;k+=1.34){
   let f=pointAlong(P,k)
   patch(f,0,0,z+.002,.019,.916,0x998f81,1)
   if(k%7<1.3){
    patch(f,.158,-.246,z+.004,.247,.233,0x655f59)
    for(let m=-1;m<=1;m++) patch(f,.156+m*.063,-.246,z+.006,.028,.194,0x3f423c)
   }
   if(k%3.9<1.5)leaflet(f(-.163,.287,z+.009))
  }
 }
 for(let l of plan.paves||[])ribbon(l,-.477,.477,.043,0xbeb5a2,1)


}
