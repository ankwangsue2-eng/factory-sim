// A trip has a single clock and a single path, including both halves of each shared ramp.
// Each segment uses the absolute elevation of the original deck. +Z is forward.
function trips20([levels,roads,bays],seed=0){
 const {hypot,atan2,sin,cos,max,min,PI}=Math
 const span=(x,z)=>hypot(x,z),blend=(a,b,u)=>a+(b-a)*u,mod=(x,n)=>((x%n)+n)%n
 function route(k){
  const pts=[],legs=[];let dot=[],dist=0,time=0,rev=1
  function put(x,z,y,zone){
   let p=pts.at(-1),d=p?hypot(p.x-x,p.z-z,p.y-y):0
   if(p&&d<1e-5)return
   dist+=d;pts.push({x,y,z,s:dist,zone,rev})
  }
  function ramp(id){for(let p of roads[id][2])put(...p,id)}
  function ground(f,...nodes){
   const h=levels['B'+f],add=(x,z)=>put(x,z,h,'B'+f)
   // Radius-limited tangent corners, with a common trim on incoming and outgoing lanes.
   for(let i=0;i<nodes.length;i++){
    let [x,z,R=5.25]=nodes[i]
    if(i===0||i===nodes.length-1||R===0){add(x,z);continue}
    let [a,b]=nodes[i-1],[c,d]=nodes[i+1],la=span(a-x,b-z),lb=span(c-x,d-z)
    if(min(la,lb)<.001)continue
    let u=(a-x)/la,v=(b-z)/la,m=(c-x)/lb,n=(d-z)/lb
    if(Math.abs(u*n-v*m)<.0001){add(x,z);continue}
    let alpha=Math.acos(max(-1,min(1,u*m+v*n))),q=Math.tan(alpha/2)
    let cut=min(R/q,la*(i===1?.96:.481),lb*(i===nodes.length-2?.96:.481)),rad=cut*q
    const ox=x+(u+m)*cut/(1+u*m+v*n),oz=z+(v+n)*cut/(1+u*m+v*n)
    const A=atan2(z+cut*v-oz,x+cut*u-ox),B=atan2(z+cut*n-oz,x+cut*m-ox)
    let turn=atan2(sin(B-A),cos(B-A)),count=max(4,Math.ceil(rad*Math.abs(turn)/.34))
    for(let j=0;j<=count;j++){let r=A+turn*j/count;add(ox+rad*cos(r),oz+rad*sin(r))}
   }
  }
  function stop(dwell,speed,next){
   const u=legs.at(-1)?.s1||0,l=dist-u,V=min(speed,Math.sqrt(1.61*l)),a=V/1.61,b=l/V
   legs.push({t0:time,t1:time+a+b,end:time+a+b+dwell,s0:u,s1:dist,a,b,V,rev})
   time+=a+b+dwell;rev=next
  }
  function arcPark(f,bay,center,dir){
   // dir is the direction along the aisle. Bay lies on the left of the approach.
   const [x,z]=bay,[dx,dz]=dir,[a,b]=center
   const R=4.2,ex=(x-a)/hypot(x-a,z-b),ez=(z-b)/hypot(x-a,z-b)
   ground(f,[a+dx*R,b+dz*R]);stop(1.2,3.54,-1)
   for(let i=1;i<=24;i++){let u=i*PI/48;ground(f,[a+dx*R*(1-sin(u))+ex*R*(1-cos(u)),b+dz*R*(1-sin(u))+ez*R*(1-cos(u))])}
   ground(f,[x,z]);stop(f===2?13:37,1.39,1)
   ground(f,[a+ex*R,b+ez*R])
   for(let i=1;i<=24;i++){let u=i*PI/48;ground(f,[a+ex*R*(1-sin(u))+dx*R*(1-cos(u)),b+ez*R*(1-sin(u))+dz*R*(1-cos(u))])}
  }
  ramp('IN')
  if(k<8){
   const [x,z]=bays[k]
   ground(2,[356.8,-40.8],[356.8,-38.65,2.3],[351.0,-38.65],[342,-40.82,9],[338,-40.82])
   if(k<4){
    const s=min(7.7,336.2-x),L=min(9,x-299.1-2.9)
    for(let j=0;j<=24;j++){let t=j/24;ground(2,[x+s*(1-t),-40.82-2.53*t*t*(3-2*t)])}
    stop(14,3.58,1)
    const shift=k===3?.36:3
    for(let j=1;j<=24;j++){let t=j/24;ground(2,[x-L*t,z+shift*t*t*(3-2*t)])}
    ground(2,[x-L,z+shift],[299.1,z+shift,3.55],[299.1,-69.5])
   }else{
    ground(2,[338,-40.82],[299.1,-40.35,4.65],[299.1,z-4.2])
    arcPark(2,bays[k],[299.1,z],[0,-1])
   }
   ground(2,[299.1,-69.5],[299.1,-85.9,5.42],[261.96,-85.9])
  }else{
   ground(2,[356.8,-40.8],[356.8,-32.77]);ramp('D23')
   if(k===8){
    ground(3,[342.79,65],[336.93,65,4],[336.93,49.2,5.15],[304,49.2])
    arcPark(3,[bays[k][0],bays[k][1]-.235],[bays[k][0],49.2],[-1,0])
    ground(3,[289,49.2],[252.6,49.2],[252.6,-69.5],[341,-69.5],[368.8,-69.5,3.05],[368.8,-71.89])
   }else{
    ground(3,[342.79,65],[334.76,65]);ramp('D34')
    if(k===9){
     ground(4,[247.95,40.96],[247.95,38.67,3.4],[257.75,38.67,4.8],[257.75,-69.5],[340.4,-69.5],[340.4,3])
     arcPark(4,[bays[k][0]-.235,bays[k][1]],[340.4,bays[k][1]],[0,1])
     ground(4,[340.4,17],[340.4,65,5.16],[354.79,65])
    }else{
     ground(4,[247.95,40.96],[247.95,32.94]);ramp('D45')
     ground(5,[261.96,-85.9],[263.65,-85.9,2],[263.65,-69.5,5.1],[340.4,-69.5],[340.4,49.2],[304,49.2])
     arcPark(5,[bays[k][0],bays[k][1]-.235],[bays[k][0],49.2],[-1,0])
     ground(5,[289,49.2],[257.75,49.2,4.9],[257.75,36.3,4.5],[247.95,36.3,4.1],[247.95,40.5])
     ramp('U54');ground(4,[335.22,65],[354.79,65])
    }
    ramp('U43');ground(3,[368.8,-63.87],[368.8,-71.89])
   }
   ramp('U32');ground(2,[305.11,-85.9],[261.96,-85.9])
  }
  ramp('OUT');stop(0,3.74,1)
  function point(s){
   let i=0,j=pts.length-1
   while(i+1<j){const q=(i+j)>>1;if(pts[q].s<s)i=q;else j=q}
   let p=pts[i],q=pts[j],u=max(0,min(1,(s-p.s)/(q.s-p.s)))
   return {x:blend(p.x,q.x,u),z:blend(p.z,q.z,u),y:blend(p.y,q.y,u),zone:q.zone}
  }
  function at(t){
   const L=legs.find(x=>t<x.end)||legs.at(-1),u=max(0,t-L.t0),v=max(0,L.t1-t)
   let s=u<L.a?L.s0+.5*u*u*1.61:v<L.a?L.s1-.5*v*v*1.61:L.s0+(u-.5*L.a)*L.V
   const a=point(s),lo=max(L.s0,s-.83),hi=min(s+.83,L.s1),p=point(lo),q=point(hi)
   const r=atan2((q.x-p.x)*L.rev,(q.z-p.z)*L.rev)
   const before=atan2(a.x-p.x,a.z-p.z),after=atan2(q.x-a.x,q.z-a.z)
   const curve=hi-s<.025||s-lo<.025?0:atan2(sin(after-before),cos(after-before))*2/(hi-lo)
   return Object.assign(a,{k,t,s,yaw:r,pitch:-Math.atan2((q.y-p.y)*L.rev,span(q.z-p.z,q.x-p.x)),steer:max(-.565,min(.565,Math.atan(curve*2.66*L.rev))),v:L.rev*min(L.V,1.61*u,1.61*v),reverse:L.rev<0&&v>0,brake:v<L.a,waiting:t>=L.t1})
  }
  return {k,at,point,pts,legs,length:dist,duration:time}
 }
 let paths=Array.from({length:11},(_,i)=>route(i))
 const table=[0,8,4,9,1,10,5,8,2,9,6,10,3,8,7,9,10],spacing=21,cycle=table.length*spacing
 function active(t){
  const list=[],slot=Math.floor(t/spacing)
  for(let i=slot;i>=slot-25;i--){
   let k=table[mod(i,table.length)],r=paths[k],age=t-i*spacing
   if(age<r.duration){let q=r.at(age);q.id=i;q.model=mod(i*7+seed*3,25);list.push(q)}
  }
  return list
 }
 function here(q,F){
  const r=roads[q.zone];if(!r)return q.zone===F
  return (r[0]===F||r[1]===F)&&q.y-levels[F]<3.06&&q.y-levels[F]>-6.15
 }
 return {paths,table,spacing,cycle,active,levels,here,bays}
}
