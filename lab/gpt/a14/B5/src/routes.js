// Round a four-corner one-way route through the four arrow centre lines.
// The curve is parameterised by metres so wheel speed remains continuous.
function roundRoute(){
 const L=MARKS.arrowLines.map(([x,z,,,dx,dz])=>({x,z,dx,dz}))
 // The B2 outer circuit runs clockwise. Follow the two long carriageways,
 // not the shorter one-way lines inside the valet parking banks.
 const [south,north,bottom,top]=LEVEL==='B2'?[7,2,10,17]:[3,8,17,21]
 const {x:a}=L[south],{x:b}=L[north],{z:c}=L[bottom],{z:d}=L[top],r=3.42
 if(L[south].dz!==1||L[north].dz!==-1||L[bottom].dx!==-L[top].dx)throw Error(LEVEL+' 차로 방향')
 const turn=L[bottom].dx
 const points=[[a,d],[a,c],[b,c],[b,d]],spans=[],corner=r*H
 let length=0
 for(let i=0;i<4;i++){
  const [x,z]=points[i],[X,Z]=points[(i+1)%4],len=Math.hypot(X-x,Z-z)-2*r
  const theta=turn*i*H,dx=sin(theta),dz=cos(theta)
  spans.push({x:x+dx*r,z:z+dz*r,dx,dz,len,theta,start:length})
  length+=len+corner
 }
 function sample(distance){
  const s=distance%length,v=spans.findLast(v=>s>=v.start),p=s-v.start
  const u=Math.min(p,v.len),k=Math.max(p-u,0)/r
  const heading=v.theta+turn*k
  let x=v.x+u*v.dx+turn*r*(cos(v.theta)-cos(heading)),z=v.z+u*v.dz+turn*r*(sin(heading)-sin(v.theta))
  return [x,z,heading]
 }
 return {sample,offset:-35-d-r,length}
}
// The east strip of B3 has a different run of accessible bays. Resolve
// identifiers against the active level and leave manoeuvre bays unoccupied.
const drive=roundRoute(),routes=[]
const manoeuvres=LEVEL==='B2'?['E-25','S-07']:LEVEL==='B3'?['N-47','N-37']:['N-49','S-69']
function buildRoutes(full=true){
 const errors=[],n=game.nav
 const code=(x,z)=>n.code[Math.floor((z-n.z0)/n.cs)*n.W+Math.floor((x-n.x0)/n.cs)]
 // B2 has no east public lobby. These paths stay inside the west lobby
 // and the valet lounge, between their real kiosks, counters and seats.
 const paths=LEVEL==='B2'?[
  [291.48,-35.1,5.82,0],[288,-33.34,9,-H],[290,-21.65,11,-H],[285.92,-11.97,6,H],
  [312,-20.55,12,0],[317,-28.12,11,0],[316,-9,3,-H]
 ]:walks
 for(const [i,[x,z,len,r]] of paths.entries())routes.push({x,z,len,r,offset:3.74*i+4.68})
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
 const envelope=walkEnvelope()
 if(!envelope.pass)errors.push('walk envelope')
 return {errors,samples,carSamples,routeCount:routes.length,metres:drive.length,envelope}
}
// Check the entire swept centreline, including pairs of walkers moving
// in opposite directions. Distances to walls subtract the wall half-width.
function walkEnvelope(){
 const segments=routes.map(q=>[q.x,q.z,q.x+sin(q.r)*q.len,q.z+cos(q.r)*q.len])
 function pointGap(x,z,a,b,c,d){
  let dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
 }
 function segmentGap([a,b,c,d],[e,f,g,h]){
  const u=c-a,v=d-b,w=g-e,y=h-f,k=u*y-v*w
  if(abs(k)>1e-7){
   const t=((e-a)*y-(f-b)*w)/k,s=((e-a)*v-(f-b)*u)/k
   if(t>=0&&t<=1&&s>=0&&s<=1)return 0
  }
  return Math.min(pointGap(a,b,e,f,g,h),pointGap(c,d,e,f,g,h),
   pointGap(e,f,a,b,c,d),pointGap(g,h,a,b,c,d))
 }
 let pedestrian=Infinity,wall=Infinity,column=Infinity
 for(let [i,path] of segments.entries()){
  for(let j=i+1;j<segments.length;j++)pedestrian=Math.min(pedestrian,segmentGap(path,segments[j]))
  for(let w of SPEC.walls){
   const dx=w.dx*w.length_m/2,dz=w.dz*w.length_m/2
   wall=Math.min(wall,segmentGap(path,[w.cx-dx,w.cz-dz,w.cx+dx,w.cz+dz])-w.thick_m/2)
  }
  for(let c of plan.park.cols)for(let k=0;k<c.length;k++)
   column=Math.min(column,segmentGap(path,[...c[k],...c[(k+1)%c.length]]))
 }
 const radius=.30
 return {pedestrian,wall,column,radius,pass:pedestrian>=2*radius&&wall>=radius&&column>=radius}
}
function walker(q,t){
 let a=(t*strideSpeed+q.offset)%(2*q.len),back=a>q.len,d=Math.min(a,2*q.len-a)
 let angle=q.r+(back?pi:0),remain=q.len-(back?a-q.len:a)
 let rot=Math.max(0,1-remain/.62)
 angle+=rot*rot*(3-2*rot)*pi
 return [q.x+sin(q.r)*d,q.z+cos(q.r)*d,angle,(back?a-q.len:a)/strideSpeed]
}
