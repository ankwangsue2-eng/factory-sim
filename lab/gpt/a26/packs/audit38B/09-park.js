;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {cos,sin,hypot,atan2,PI,min,max}=Math
const route=C.garageRoute=[[269.45,-10.7],[270.85,-11],[271.35,-11.78],[271.08,-17.36],[270.24,-17.64],[265.48,-17.92]]
const leg=route.map((q,i)=>i?hypot(q[0]-route[i-1][0],q[1]-route[i-1][1]):0),total=leg.reduce((s,x)=>s+x,0)
const jobs=C.parking=new Map(),id='W1.고객 EV 1'
C.resetters.push(()=>jobs.clear())
C.drivePose=(t)=>{
 const span=total/.86,wait=5,turn=t>span+wait/2
 let d=max(0,min(total,(turn?span*2+wait-t:t)*.86))
 for(let j=1;j<route.length;j++){
  const r=route[j-1],v=route[j],u=min(d/leg[j],1)
  if(u===1&&j<route.length-1){d-=leg[j];continue}
  const x=r[0]+u*(v[0]-r[0]),z=r[1]+u*(v[1]-r[1]),yaw=atan2(v[0]-r[0],v[1]-r[1])
  return {x,z,yaw:yaw+PI*C.ease((t-span-1)/3),walk:t<span||t>=span+wait,finish:t>=span*2+wait}
 }
}
C.parkingAsk=(a,S)=>{
 const c=a.cart7,loan=B.carts.get(B.key(a))
 if(!loan||!c||!a.f||a.f.key!=='B1'||jobs.size||a.parkTrip38||a.slide7||a.sale7||a.hand7)return false
 if(a.toParking38!==true&&a.car36==null&&a.identity36?.car==null&&a.id%4!==1)return false
 const q=a.f.moves.find(p=>p.id===id&&p.out)
 if(!q||!C.path(a.f.nav,a.x,a.y,...q.out.slice(0,2),.32))return false
 const trip={key:B.key(a),owner:a,cart:c,asset:c.asset37,lift:q,state:'approach',t:0,origin:A.now,loan}
 jobs.set(trip.key,trip);loan.stage='approach';a.parkTrip38=trip
 S.go(a,'xGarage38',q.out.slice());return true
}
C.abortTrip=a=>{
 const q=a.parkTrip38
 if(q){jobs.delete(q.key);q.loan.stage='return';q.state='stopped';a.parkTrip38={done:true}}
}
C.travel=function*(a,S,back){
 const q=a.parkTrip38,k=a.cart7
 if(!q||q.cart!==k||hypot(a.x-271.35,a.y+11.78)>.51){C.abortTrip(a);back(a);return}
 S.stop(a,'rideCart38',10);q.state=q.loan.stage='ride';q.t=0
 C.log('W1-leave',{id:q.asset,owner:q.key})
 for(;;){
  yield .125
  if(!jobs.has(q.key)||q.state==='back'||q.t>=87)break
 }
 C.log('W1-return',{id:q.asset,owner:q.key,completed:q.state==='back'})
 C.abortTrip(a);back(a)
}
A.observers.push((m,dt)=>{
 if(A.drill)return
 const f=B.sim()?.frames?.B2
 for(const q of jobs.values()){
  if(q.state==='approach'){
   if(q.owner.state!=='xGarage38'&&q.owner.state!=='rideCart38')C.abortTrip(q.owner)
   continue
  }
  if(q.state==='back')continue
  const pose=C.drivePose(q.t+dt-5)
  if((f||G.Audit39?.stepCart)&&q.t>=5&&!pose.finish&&(G.Audit39?.stepCart?!G.Audit39.stepCart(q,f,pose,dt):f.nav.near(pose.x,pose.z,null,.87))){
   if(q.view)q.view.walk=false
   continue
  }
  q.t+=dt
  if(q.t>=5){
   if(!pose.finish){
    q.view=pose;q.state=q.loan.stage='parking'
    if(!pose.walk&&!q.mark&&(!G.Audit39||pose.x<267&&pose.z< -17)){q.mark=true;C.log('B2-arrive',{asset:q.asset,id:q.key,x:pose.x,z:pose.z})}
   }else{
    q.view=null;q.state=q.loan.stage='return'
    q.out??=q.t
    if(q.t-q.out>5)q.state='back'
   }
  }
 }
})
const shift=C.shift
C.shift=(f,t)=>{
 const out=shift(f,t)
 if(f?.key!=='B2'||A.drill)return out
 for(const q of jobs.values())if(q.view){
  const p=q.view,x=p.x-.48*sin(p.yaw),z=p.z-.48*cos(p.yaw)
  const a=q.visual??={...q.owner,f,actor4:null,contact37:null,trace38:null,id:380837,cart7:null,trip:null,slot:null,s:null,goal:null,carry6:[],cartView38:q}
  Object.assign(a,{x,rx:x,y:z,ry:z,ra:p.yaw,a:p.yaw,walk:+p.walk,phase:(t*.85)%1,state:'stroll',pose:10,due:t+2,since:t-1,blend:1,hands7:null})
  out.push(a)
 }
 return out
}
const other=C.otherTouch
C.otherTouch=(a,m,t,u)=>{
 if(!a.cartView38)return other(a,m,t,u)
 return {p:C.world(a,[m?.155:-.155,.974/a.stature,.304]),dir:[0,-.52,.854],w:1,tag:'push'}
}
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 const p=a.cartView38?.view
 if(!p)return
 const x=p.x,z=p.z,r=p.yaw
 const draw=(u,y,v,w,h,d,c)=>part(x+u*cos(r)+v*sin(r),g+y,z+v*cos(r)-u*sin(r),w,h,d,r,c)
 for(let side of [-1,1]){
  for(let v of [-.22,.22])draw(side*.197,.083,v,.051,.126,.093,0x303637)
  draw(side*.213,.461,-.212,.027,.711,.024,0x9fabb0)
  draw(side*.22,.65,0,.022,.315,.605,0x8b9b9e)
 }
 draw(0,.48,0,.457,.03,.614,0x778789)
 draw(0,.72,.3,.454,.18,.02,0x667b7c)
 draw(0,.966,-.18,.47,.035,.04,0xb24435)
})
})(globalThis)
