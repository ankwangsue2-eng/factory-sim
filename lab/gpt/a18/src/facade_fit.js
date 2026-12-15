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
 // Use the same sampled return as facadeShop. Measure the 800 mm opening
 // on the rear chord, not along the larger outside arc. Plan +Y is north.
 function rear(id,s0,s1,depth){
  const n=Math.ceil((s1-s0)/.5),back=[]
  for(let k=0;k<=n;k++){
   const s=(s0+(s1-s0)*k/n+perimeter)%perimeter
   const [x,y,a,b,l,d]=lines.find(v=>s<=v[5]+v[4])
   back.push([x+(s-d)*a-b*depth,y+(s-d)*b+a*depth])
  }
  const side=[-1,1,-1,-1,1,1,-1,-1,1,1,1][id-1]
  if(side<0)back.reverse()
  const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  const jamb=mix(back[0],back[1],(id===3?.085:.16)/length(back[0],back[1]))
  let k=1
  while(length(jamb,back[k])<.8)k++
  let l=0,r=1
  for(let j=0;j<24;j++){
   const t=(l+r)/2
   if(length(jamb,mix(back[k-1],back[k],t))<.8)l=t
   else r=t
  }
  const latch=mix(back[k-1],back[k],r)
  const wall=[back[0],jamb,latch,...back.slice(k)]
  if(side<0)wall.reverse()
  const [x,y]=mix(jamb,latch,.5),angle=Math.atan2((latch[1]-jamb[1])*side,(latch[0]-jamb[0])*side)
  return {wall,slot:side===1?1:wall.length-3,x,y,angle,side,reach:[1,3,4,9].includes(id)}
 }
 return window.FACADE_JSON.SHOP_WIN.rows.map(([X,Z],i)=>{
  const [lo,hi]=spans[i],s=project(X,Z),m=(s+(lo+hi)/2+perimeter)%perimeter
  const [x,y,a,b,l,d]=lines.find(q=>m<=q[5]+q[4])
  const depth=i===9||i===10?1.07:1.2
  return Object.freeze({id:i+1,lo,hi,w:hi-lo,s0:s+lo,s1:s+hi,X:x+(m-d)*a+260,Z:18-y-(m-d)*b,depth,door:rear(i+1,s+lo,s+hi,depth)})
 })
})()
