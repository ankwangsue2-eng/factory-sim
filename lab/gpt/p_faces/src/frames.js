// All dimensions are millimetres. Rims, bridge, lugs and temple bends form one
// indexed mesh. Clear openings leave the iris and the eyelid unobstructed.
function fitFrames(p,s,lod,surf){
 const type=s.glasses|0
 if(type<1||type>5)return null
 const hi=lod===0,far=lod>=2,L=(a,b,c)=>hi?a:far?c:b
 const width=s.width||1,eyeY=s.eyeY||232,spacing=s.spacing||32
 // Radius X/Y, corner exponent, brow lift, wire radius, body and trim.
 const [rw,rh,n,lift,wire,pig,gold]=[
   [],[24.1,21.3,2.09,.48,1.11,0x80552e,0xf1c781],
   [25.3,15.7,3.98,.64,1.69,0x2d3036,0xafaaa2],
   [25,18.1,2.46,1.86,1.14,0x8b5142,0xeead91],
   [25.3,19.9,2.88,1.88,2.18,0x3c241c,0xb97139],
   [25.7,16.6,3.43,1.57,1.21,0x4d535a,0xe7ecef]
 ][type]
 const variation=sin((s.seed||0)*.03867+.7),acetate=type===2||type===4,half=type===5
 const rx=rw*(s.male?1.045:1)*(.702+.298*width)+.5*variation,ry=rh+.54*variation
 const cx=max(rx+7.25,mix(spacing,33.3*width,.58))
 const cy=296-eyeY-3.9+.28*variation
 const tint=col(pig),metallic=col(gold)
 const px=[],ix=[],colors=[]
 const glassDepth=(x,y)=>surf(x,296-y)+8
 // Follow the face wrap. The lower rim is pulled forward over the cheeks.
 const z0=max(110.5,glassDepth(0,cy+6)+5.6,glassDepth(9,cy-6)+3.45)
 function front(x,y){
   const z=z0-.00285*x*x+.060*(cy-y)
   return max(glassDepth(x,y)+2.45,z)
 }
 // A closed or capped wire. Ring vertices are shared all the way around.
 function wireMesh(pts,style,steps,loop=false,temple=false){
  const m=pts.length,l=steps,first=px.length/3
  for(let i=0;i<m;i++){
    const h=pts[i],prev=pts[loop?(i+m-1)%m:max(0,i-1)],next=pts[loop?(i+1)%m:min(m-1,i+1)]
    const t=next.clone().sub(prev).normalize()
    let u=temple?Y.clone().addScaledVector(t,-t.y):Z.clone().cross(t)
    if(u.lengthSq()<.0002)u=X.clone().addScaledVector(t,-t.x)
    u.normalize()
    const v=t.clone().cross(u).normalize()
    const [a,b,c]=style(i/(loop?m:m-1),h,i)
    const row=first+i*l,after=first+((i+1)%m)*l
    for(let j=0;j<l;j++){
     let angle=tau*j/l,sa=sin(angle),ca=cos(angle)
     const p0=h.clone().addScaledVector(u,a*ca).addScaledVector(v,b*sa)
     px.push(p0.x,p0.y,p0.z)
     const color=c.clone().multiplyScalar(.76+.29*sa+.18*(ca*u.y+sa*v.y))
     if(!far&&abs(sa-.9)<.13)color.lerp(metallic,acetate?.054:.27)
     colors.push(color.r,color.g,color.b)
     if(i+1<m||loop){
       const k=(j+1)%l
       ix.push(row+j,row+k,after+j,row+k,after+k,after+j)
     }
    }
  }
  if(!loop)for(let j=1;j<l-1;j++){
   const end=first+(m-1)*l
   ix.push(first,first+j+1,first+j,end,end+j,end+j+1)
  }
 }
 function curve(points,n,profile,temple=false,k=L(5,4,3)){
  const path=new T.CatmullRomCurve3(points.map(vec))
  wireMesh(path.getPoints(n),profile,k,false,temple)
 }
 function rim(side,a){
   const x=cos(a),y=sin(a),d=pow(pow(abs(x),n)+pow(abs(y),n),-1/n)
   const dx=rx*x*d*(1+(type===4?.086:type===3?.048:.012)*y)
   const dy=ry*y*d+lift*x
   const xx=side*(cx+dx),yy=cy+dy
   return V(xx,yy,front(xx,yy))
 }
 const bridge=rim(1,PI-(acetate?.28:.23))
 const bmid=cy+(acetate?7.8:7)
 const reach=bridge.x
 const points=Array.from({length:L(13,7,4)},(_,i)=>{
   const t=i/L(12,6,3)*2-1
   const x=reach*t,h=mix(bmid,bridge.y,t*t)
   return V(x,h,front(x,h)+(acetate?2:2.8)*(1-t*t))
 })
 wireMesh(points,(u,q)=>[wire*(acetate?.95:.93)*(1.27-.35*sin(PI*u)),wire*1.12,tint],L(6,4,3))
 for(const side of [-1,1]){
   const m=half?L(26,15,8):L(42,25,13)
   const pts=Array.from({length:m},(_,i)=>rim(side,half?mix(-.226,PI+.27,i/(m-1)):tau*i/m))
   wireMesh(pts,(t,q)=>{
    const height=(q.y-cy)/ry,outer=(abs(q.x)-cx)/rx
    const r=wire*(1+(acetate?.21:.064)*height+(type===4?.14:0)*outer)*(far?1.27:1)
    let c=tint.clone()
    if(type===4)c.lerp(metallic,.47*pow(abs(sin(t*16.3+side*.34)*cos(t*21+.04*q.y)),3))
    if(!acetate)c.lerp(metallic,.14+.18*smooth(-1,1,height))
    if(hi){
     const shine=bell(outer+.39*side,.20)*smooth(.46,.98,height)+bell(outer-.4*side,.15)*smooth(-.39,-.93,height)
     c.lerp(metallic,shine*(acetate?.18:.72))
    }
    return [r,r*(acetate?1.33:1.07),c]
   },L(6,4,3),!half)
   const hinge=rim(side,acetate?.54:.38)
   const e=max(hinge.x*side+6,67.5*width),j=hinge.y
   const lug=V(side*e,j,hinge.z-2.4)
   const pivot=V(side*(e+2.5),j-.27,hinge.z-10)
   const tr=acetate?1.89:1.28
   curve([hinge,V((hinge.x+lug.x)*.50,j+.34,hinge.z+.28),lug,pivot],L(7,4,2),
     (u,h)=>[tr*(1.21+.32*sin(PI*u)),tr*.86,tint.clone().lerp(metallic,u>.49&&u<.75?.74:.10)],true)
   // Raised at the ear, then hooked down behind it.
   const outer=max(e+3,78*width),ey=296-s.eyeY+16+.28*s.arch
   const temple=[pivot,[side*outer,mix(j,ey,.20),67],[side*(outer+1.6),mix(j,ey,.65),31],[side*(outer-.5),ey+2,15],[side*(outer-2),ey+2.7,-3],[side*(outer-3),ey-5,-16],[side*(outer-4),ey-14,-30],[side*(outer-6),ey-25,-35]]
   curve(temple,L(19,9,4),(u,h)=>{
     const end=smooth(.58,.84,u)
     const r=mix(acetate?2.27:1.34,2.96,end)*(1+.32*bell(u-.07,.06)-.52*smooth(.89,1,u))
     return [r,r*.62,tint.clone().lerp(metallic,(1-end)*(acetate?.045:.12)+.58*bell(u-.115,.019))]
   },true)
   if(!hi)continue
   // Tiny metal hinge screw and an oval nose pad, both seated on the frame.
   const pin=hinge.clone().lerp(lug,.48).add(V(0,.32,1.95))
   curve([pin.clone().add(V(-1.45,0,0)),pin,pin.clone().add(V(1.45,0,0))],4,
     u=>[.45+.24*sin(PI*u),.45+.24*sin(PI*u),metallic],false,5)
   const from=rim(side,PI+.12),padX=side*(9+.12*(cx-rx-7))
   const touch=V(padX,cy-6,glassDepth(padX,cy-6)+.58)
   curve([from,from.clone().lerp(touch,.6).add(V(side*1.6,-.4,.42)),touch],5,
     ()=>[.68,.68,acetate?tint:metallic],false,4)
   curve([touch.clone().add(V(-1*side,4,-.45)),touch,touch.clone().add(V(side*1.15,-3.2,.67))],7,
     u=>[1.65*sqrt(.04+sin(PI*u)),1.52*sqrt(.04+sin(PI*u)),col(acetate?0x886252:0xe1bda0)],false,5)
 }
 const obj=add(p,geo(px,ix,null,colors),mat(0xffffff,.52,.12,{vertexColors:true}),'Eyewear')
 obj.castShadow=false
 return obj
}
