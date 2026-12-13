// Round a four-corner one-way route through the four arrow centre lines.
// The curve is parameterised by metres so wheel speed remains continuous.
function roundRoute(){
 const L=MARKS.arrowLines.map(([x,z,,,dx,dz])=>({x,z,dx,dz}))
 const {x:a}=L[3],{x:b}=L[8],{z:c}=L[17],{z:d}=L[21],r=3.42
 const points=[[a,d],[a,c],[b,c],[b,d]],spans=[],corner=r*H
 let length=0
 for(let i=0;i<4;i++){
  const [x,z]=points[i],[X,Z]=points[(i+1)%4],len=Math.hypot(X-x,Z-z)-2*r
  const theta=i*H,dx=sin(theta),dz=cos(theta)
  spans.push({x:x+dx*r,z:z+dz*r,dx,dz,len,theta,start:length})
  length+=len+corner
 }
 function sample(distance){
  const s=distance%length,v=spans.findLast(v=>s>=v.start),p=s-v.start
  const u=Math.min(p,v.len),k=Math.max(p-u,0)/r
  let x=v.x+u*v.dx+r*(cos(v.theta)-cos(v.theta+k)),z=v.z+u*v.dz+r*(sin(v.theta+k)-sin(v.theta))
  return [x,z,v.theta+k]
 }
 return {sample,offset:-35-d-r,length}
}
const drive=roundRoute(),routes=[]
function buildRoutes(full=true){
 const errors=[],n=game.nav
 const code=(x,z)=>n.code[Math.floor((z-n.z0)/n.cs)*n.W+Math.floor((x-n.x0)/n.cs)]
 for(const [i,[x,z,len,r]] of walks.entries())routes.push({x,z,len,r,offset:3.74*i+4.68})
 const autos=doors.filter(d=>d.k==='auto')
 autos.forEach((o,j)=>{
  let s=o.sensors[0],e=o.sensors.at(-1),len=Math.hypot(s[0]-e[0],s[1]-e[1])+2.62
  routes.push({x:(s[0]+e[0]-len*sin(o.r))*.5,z:(s[1]+e[1]-len*cos(o.r))*.5,len,r:o.r,offset:2.01+j*1.91})
 })
 let samples=0,carSamples=0
 if(!full)return {errors,samples,carSamples,routeCount:routes.length,metres:drive.length,skipped:'debug-only'}
 for(let [i,q] of routes.entries()){
  for(let s=0;s<=Math.ceil(q.len/.05);s++){
   let d=Math.min(q.len,s*.05)
   for(let w of [-.22,0,.22]){
    let x=q.x+d*sin(q.r)+w*cos(q.r),z=q.z+d*cos(q.r)-w*sin(q.r),v=code(x,z)
    samples++;if(![2,6,7,8].includes(v)&&!errors.includes('path '+i))errors.push('path '+i)
   }
  }
 }
 for(let s=0;s<drive.length;s+=.1){
  let [x,z,r]=drive.sample(s)
  for(let [w,l] of [[0,0],[.9,1.91],[-.9,1.91],[.9,-1.91],[-.9,-1.91]]){
   carSamples++
   let v=code(x+l*sin(r)+w*cos(r),z+l*cos(r)-w*sin(r))
   if([0,1,4].includes(v)&&!errors.some(e=>e.startsWith('car ')))errors.push('car '+v+' '+s.toFixed(2))
  }
 }
 return {errors,samples,carSamples,routeCount:routes.length,metres:drive.length}
}
function walker(q,t){
 let a=(t*strideSpeed+q.offset)%(2*q.len),back=a>q.len,d=Math.min(a,2*q.len-a)
 let angle=q.r+(back?pi:0),remain=q.len-(back?a-q.len:a)
 let rot=Math.max(0,1-remain/.62)
 angle+=rot*rot*(3-2*rot)*pi
 return [q.x+sin(q.r)*d,q.z+cos(q.r)*d,angle,(back?a-q.len:a)/strideSpeed]
}
