// R19.9 drawing 01. Survey sits on the unmodified JYP perimeter.
// W2/W17 and W12/W13 meet across a narrow divider, trimmed at the return
// of the stair enclosure. Section, exterior and night service share each edge.
window.R199Facade=Object.freeze({
 doors:[[266.29,-51.84,2.4,"s"],[333.69,-51.87,2.4,"s"],[290.64,28.75,1.8,"x"],[264.05,-7.5,1.8,"x"],[335.95,-7.5,1.8,"x"],[264.05,-29.5,1.8,"x"],[335.95,-29.5,1.8,"x"],[270.52,14.64,3,"g"],[329.48,14.64,3,"g"],[309.36,28.75,1.8,"x"]],
 cases:[[2,6,336,-24.15,5.94,2],[4,8,335.8,-2.26,6,4],[5,10,323.9,20.9,6,4],[8,9,276.1,20.9,6,8],[9,7,267.74,10.02,6,9],[12,5,264,-19.085,3.93,10],[13,6,336,-19.085,3.93,3],[14,9,283.33,25.89,6,9],[15,10,316.67,25.89,6,4],[17,5,264,-24.15,5.94,10],[18,7,264.2,-2.26,6,8],[21,8,332.26,10.02,6,4]]
})
window.ANS_BAYS14=(()=>{
 const plan=window.R199Facade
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
 function rear(side,s0,s1,depth){
  const n=Math.ceil((s1-s0)/.5),back=[]
  for(let k=0;k<=n;k++){
   const s=(s0+(s1-s0)*k/n+perimeter)%perimeter
   const [x,y,a,b,l,d]=lines.find(v=>s<=v[5]+v[4])
   back.push([x+(s-d)*a-b*depth,y+(s-d)*b+a*depth])
  }

  if(side<0)back.reverse()
  const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  const jamb=mix(back[0],back[1],.24/length(back[0],back[1]))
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
  return {wall,slot:side===1?1:wall.length-3,x,y,angle,side,reach:false}
 }
 // Keep the original 12 stone apertures. The 3 longest clear service
 // stretches take two separate cells behind a 140 mm central pier.
 return plan.cases.flatMap(([bayNo,store,X,Z,width,poster],i)=>{
   const s=project(X,Z),half=width/2,depth=1.4,twin={2:22,5:23,17:24}[bayNo],side=i<6?1:-1
   const ranges=twin?[[-half,-.07,1],[.07,half,-1]]:[[-half,half,side]]
   return ranges.map(([lo,hi,slide])=>{
    let m=(s+(lo+hi)/2+perimeter)%perimeter
    const [x,y,a,b,l,d]=lines.find(q=>m<=q[5]+q[4])
    return Object.freeze({id:slide===side?bayNo:twin,parent:bayNo,store,poster,lo,hi,w:hi-lo,
     s0:s+lo,s1:s+hi,X:x+(m-d)*a+260,Z:18-y-(m-d)*b,depth,door:rear(slide,s+lo,s+hi,depth-.10)})
   })
 })
})()
