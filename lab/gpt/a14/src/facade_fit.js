// Only the dressed window can change. The original 11 axes remain the
// reference. Offsets (m) are measured along the actual JYP ring, CCW.
// Taken from the plan projections of the fixed partitions and stair treads.
window.ANS_BAYS14=(()=>{
 const spans=[[-1.98,.77],[-1.99,2.38],[.84,2.96],[.46,3],[-3,3],
              [-3,1.84],[-3,3],[-.63,3],[.59,3],[-3,3],[-3,3]]
 const p=window.JYP_DATA.outer,lines=[]
 let perimeter=0
 p.forEach(([x,y],i)=>{
  const [u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-y)
  if(l>0)lines.push([x,y,(u-x)/l,(v-y)/l,l,perimeter])
  perimeter+=l
 })
 function project(X,Z){
  let s=0,err=Infinity
  for(let [x,y,a,b,l,d] of lines){
   let u=X-260-x,v=18-Z-y,t=Math.max(0,Math.min(l,u*a+v*b))
   const e=Math.hypot(u-a*t,v-b*t)
   if(e<err){err=e;s=d+t}
  }
  return s
 }
 return window.FACADE_JSON.SHOP_WIN.rows.map(([X,Z],i)=>{
  const [lo,hi]=spans[i],s=project(X,Z),m=(s+(lo+hi)/2+perimeter)%perimeter
  const [x,y,a,b,l,d]=lines.find(q=>m<=q[5]+q[4])
  return Object.freeze({id:i+1,lo,hi,w:hi-lo,s0:s+lo,s1:s+hi,X:x+(m-d)*a+260,Z:18-y-(m-d)*b,depth:i===9||i===10?1.07:1.2})
 })
})()
