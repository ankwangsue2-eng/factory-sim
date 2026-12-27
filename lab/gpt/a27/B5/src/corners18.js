// #60 · service equipment on the three measured parking aprons.
function corners18(){
 const signs=F.park.corner18
 if(!signs)return
 const steel='#858F94',trim='#34424C',cream='#E9E5DA',orange='#E46122'
 const fixed={blk:false}
 // The blue walkway uses the white outer edge of the left bay marker.
 paintQ(264.85,-.63,0,1,3.26,1.5,.0095,'#79A7C8')
 paintQ(265.55,-.63,0,1,3.26,.10,.0148,'#F4F1EA')
 paintQ(264.85,-2.215,1,0,1.50,.09,.0148,'#F4F1EA')
 function cabinet(x,z,nx,nz,d,red){
  const stripe=red?'#A3372E':'#274E6B',front=red?'#D8D6CA':'#CDD5D7'
  const panel=(u,y,v,w,h,t,c)=>obox(x+u*nz+v*nx,z-u*nx+v*nz,nz,-nx,w,t,y-h/2,h,c,fixed)
  const decal=(u,y,v,w,h,c)=>plate(A.solid,x+u*nz+v*nx,y,z-u*nx+v*nz,nx,nz,w,h,.004,c)
  panel(0,.062,d/2,1.13,.124,d-.045,trim)
  panel(0,.972,d/2,1.2,1.696,d,steel)
  panel(0,1.814,d/2,1.2,.035,d+.012,front)
  panel(0,.97,d+.004,1.17,1.639,.011,trim)
  for(const side of [-1,1]){
   panel(.29*side,.775,d+.023,.566,1.226,.026,front)
   for(let j=0;j<3;j++)decal(.29*side,.28+j*.044,d+.036,.328,.014,steel)
   // Return handles mounted on two short steel spacers.
   for(const h of [.86,1.045])panel(.065*side,h,d+.061,.026,.023,.05,trim)
   panel(.065*side,.952,d+.088,.027,.209,.025,trim)
   for(const h of [.285,1.257])panel(.565*side,h,d+.041,.024,.091,.014,steel)
  }
  panel(0,red?1.56:1.55,d+.025,1.158,.302,.04,stripe)
  panel(0,1.756,d+.021,1.158,.056,.035,cream)
  aoQ(x+nx*(d+.035),z+nz*(d+.035),nz,-nx,1.2,.29,.55)
 }
 cabinet(267.08,-3.94,0,1,.454,false)
 // Two stacks of maintenance cones and two removable barrier posts.
 for(let i=0;i<2;i++){
  const x=268.11+i*.49,z=-3.718
  for(let j=0;j<3-i;j++)obox(x,z,1,0,.405,.405,.014+j*.043,.043,j%2?trim:'#282D31',fixed)
  const y=.014+(3-i)*.043
  const profile=[[0,.166],[.258,.118],[.372,.097],[.488,.075],[.592,.056],[.686,.039]]
  for(let j=1;j<profile.length;j++){
   const [a,r]=profile[j-1],[b,s]=profile[j]
   cone(A.solid,[x,y+a,z],[x,y+b,z],r,s,12,j%2?orange:cream)
  }
  cyl(x,z,.03,y+.68,.006,trim,fixed)
  const u=269.12+i*.42
  cyl(u,-3.76,.18,.015,.054,trim,fixed)
  cyl(u,-3.76,.051,.069,.94,steel,fixed)
  for(let h of [.54,.72])cyl(u,-3.76,.053,h,.095,'#F1BF45',fixed)
  cyl(u,-3.76,.082,.961,.17,trim,fixed)
 }
 function mirror(x,z,nx,nz,wall){
  const y=2.06,r=.414
  const pt=(side,h,d)=>[x+side*nz+d*nx,y+h,z-side*nx+d*nz]
  const round=(d0,d1,r0,r1,c)=>cone(A.solid,pt(0,0,d0),pt(0,0,d1),r0,r1,32,c)
  if(wall){
   obox(x,48.027,1,0,.18,.054,y-.135,.27,trim,fixed)
   cylA(A.solid,[x,y,48.054],pt(0,0,-.14),.039,10,steel,true)
  }else{
   const [u,,v]=pt(0,0,-.196)
   obox(u,v,1,0,.29,.29,.016,.048,trim,fixed)
   cyl(u,v,.046,.064,y-.064,steel,fixed)
   for(let h of [.78,1.02])cyl(u,v,.05,h,.115,orange,fixed)
   cylA(A.solid,[u,y,v],pt(0,0,-.125),.052,10,trim,true)
  }
  cylA(A.solid,pt(0,0,-.154),pt(0,0,-.125),.095,18,trim,true)
  round(-.128,-.051,.095,r,orange)
  round(-.051,-.018,r,r,orange)
  round(-.018,.004,r,r-.023,'#FF883F')
  round(.004,.007,r-.023,r-.041,trim)
  // Slightly domed glass, with the reflections of lamps following the dome.
  const glass=(u,v,pad=0)=>pt(u,v,.007+.071*(1-(u*u+v*v)/(.373*.373))+pad)
  const polar=(a,rad)=>glass(Math.cos(a)*rad,Math.sin(a)*rad)
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16,b=(j+1)*Math.PI/16
   for(let i=1;i<=4;i++){
    const d=i*.373/4,e=(i-1)*.373/4,m=(a+b)/2
    const points=[polar(a,e),polar(a,d),polar(b,d)]
    if(i!==1)points.push(polar(b,e))
    const s=Math.cos(m)*(d+e)*.51,h=Math.sin(m)*(d+e)*.51,k=1/Math.hypot(1,s,h)
    const normal=[(nx+s*nz)*k,h*k,(nz-s*nx)*k]
    face(A.solid,points,normal,h>.09?'#D7E8EC':h<-.09?'#81959F':'#9EB7C6')
   }
  }
  for(let u of [-.21,.035])face(A.solid,[glass(u,.144,.003),glass(u+.13,.176,.003),
     glass(u+.124,.198,.003),glass(u-.006,.166,.003)],[nx,0,nz],'#F8FCFD')
 }
 if(F.n!=='B5'){
  for(let z of [50.16,51.54])cabinet(350.19,z,-1,0,.483,true)
  mirror(344.30,48.426,-.8,.6,true)
 }
 if(F.n!=='B3')mirror(254.72,54.94,.6,-.8,false)
 LABELS.push(...signs)
}
