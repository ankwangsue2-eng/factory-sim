;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const landing='W1.고객 EV 1'
const stations=[[269.45,-11],[271.64,-11],[271.64,-17.95],[266.58,-17.95]]
const path=[]
let elapsed=0
function append(a,b,h,j,dt,walk){
 path.push({a,b,h,j,t:elapsed,dt,walk})
 elapsed+=dt
}
const nodes=[...stations,...stations.slice(0,-1).reverse()]
let yaw=PI/2
for(let i=1;i<nodes.length;i++){
 const a=nodes[i-1],b=nodes[i],r=atan2(b[0]-a[0],b[1]-a[1])
 if(i===4)append(a,a,yaw,yaw,3.5,false)
 const d=atan2(sin(r-yaw),cos(r-yaw))
 if(abs(d)>.01)append(a,a,yaw,yaw+d,abs(d)/1.64,false)
 append(a,b,r,r,hypot(a[0]-b[0],a[1]-b[1])/.83,true)
 yaw=r
}
Q.cartDuration=elapsed
C.drivePose=t=>{
 const l=path.find(s=>s.t+s.dt>=t)||path.at(-1),u=C.clamp((t-l.t)/l.dt)
 const [x,z]=C.mix(l.a,l.b,u),yaw=l.h+(l.j-l.h)*C.ease(u)
 return {x,z,yaw,walk:t>=0&&t<elapsed&&l.walk,finish:t>=elapsed}
}
// W1 shaft 268..270.50 by -13..-9. Use the narrower surveyed 1.10 m opening.
Q.clearCart=(pose,nav,open)=>{
 for(const [offset,r]of [[0,.385],[-.48,.26]]){
  const x=pose.x+offset*sin(pose.yaw),z=pose.z+offset*cos(pose.yaw)
  if(x<270.5+r+.06&&z>-13&&z<-9){
   if(x<268+r||z< -13+r||z> -9-r)return false
   if(abs(x-270.5)<=r+.06&&(open<.98||abs(z+11)+r>.55*open))return false
  }else if(!nav?.free(x,z,r))return false
 }
 return true
}
Q.stepCart=(q,f,next,dt)=>{
 const controller=G.Day33?.lift35,at=G.Day33?.minute
 if(next.finish)return true
 const nearDoor=next.x<271.54&&abs(next.z+11)<.65
 if(nearDoor&&controller&&Number.isFinite(at)){
  if(!q.demand39||q.demand39<at-.14){controller.localCall?.('B2',landing,at,q.t<5+elapsed/2);q.demand39=at}
 }
 const aperture=controller?.door?.('B2',landing,at)?.open??G.B5?.lifts18?.cars?.[landing]?.bays?.[-11]?.open??0
 if(!f)return !nearDoor||aperture>=.98
 if(!Q.clearCart(next,f.nav,aperture))return false
 if(f.nav.near(next.x,next.z,null,.87))return false
 return !f.nav.near(next.x-.48*sin(next.yaw),next.z-.48*cos(next.yaw),null,.56)
}

})(globalThis)
