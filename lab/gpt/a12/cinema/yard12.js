// 4F • 노을 언덕. PLAN metres, north-positive y. Heights are relative to the slab.
// Geometry lives in one indexed opaque draw. Coarse and close index ranges share
// all structural vertices. Only S-OUT has its own continuously changing material.
function yard12(C,opts={}){
 const T=C.THREE,p=opts.plan||PLAN,h0=p.roof,group=C.layer('roof')
 const ROOF4={
  screenWidth:[5.95,5.67,5.60,5.67,5.95],screenU:[0,.2063,.4029,.5971,.7937,1],
  trees:[13,36.4],lawn:[24,43.5,15,35],ramp:[43.5,45,15,33],aisle:[33.75,35.25],
  landing:[41,43.5,33,35],gallery:p.gallery,ports:p.ports,lightSlot:p.alley
 }
 const TAU=Math.PI*2,{cos,sin,abs,sqrt,atan2,hypot}=Math
 let seed=99281
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const seats=C.yardSeats=[],blocks=C.yardBlocks=[],metrics=C.yardMetrics={
  base:h0,trees:0,treePlanters:0,tiers:0,steps:0,backSteps:0,beanbags:0,mats:0,
  grass:0,wheelchairs:0,companions:0,stageBenches:0,gardenBenches:0,
  galleryColumns:0,galleryBenches:0,galleryPots:0,bridges:0,doors:0,bollards:0,
  screenPanels:0,stage:0,stageLift:0,flowerBeds:0
 }
 function block(x,r,y,t,kind){blocks.push({x,r,y,t,kind})}
 function seat(x,y,z,type,yaw=Math.PI){
  seats.push({x,y,h:h0+z,yaw,type,floor:4})
 }
 const pos=[],color=[],props=[],uv=[],shared=[],near=[],far=[],shadows=[]
 let list=shared
 function detail(fn,coarse=undefined){
  const old=list;list=near;fn();if(coarse){list=far;coarse()}list=old
 }
 const metal=(opts.environment||C.scene.environment)?.isTexture ? .85:.6
 // Palette = sRGB, roughness, metalness, environment response, surface channel.
 // Minus channels encode a type of luminaire, never a translucent overlay.
 function mat(s,r=.85,m=0,e=.2,t=0){
  const c=new T.Color(s).convertSRGBToLinear()
  return [c.r,c.g,c.b,r,m,e,t]
 }
 const paving=mat('#D9D0C2',.85,0,.2,1),limestone=mat('#CFC2AA',.85,0,.2,8),
  cutStone=mat('#CFC2AA',.8,0,.3,8),course=mat('#D8CBB4',.8,0,.3,8),
  base=mat('#BFB3A0',.9,0,.2,8),pot=mat('#BFB39C',.95,0,.1,8),
  earth=mat('#4A3A2C',1,0,0),grass=mat('#6F8F4E',1,0,0,4),
  teak=mat('#8A6A4C',.8,0,.2,2),path=mat('#8A6A4C',.8,0,.2,3),
  ramp=mat('#8A6A4C',.85,0,.2,11),recess=mat('#2A2018'),groove=mat('#6E5238'),
  walnut=mat('#5A3B26',.5,0,.4,3),stage=mat('#7B5238',.6,0,.3,2),
  bronze=mat('#8C6A43',.4,metal,1),rail=mat('#6E5A45',.4,metal,1),
  dark=mat('#6E5233',.4,metal,1),checker=mat('#6E5233',.5,.8,.8,12),
  seam=mat('#0B0B0D',1,0,0),terrazzo=mat('#DCD3C4',.45,0,.5,6),
  panel=mat('#F4F1EA',.5,0,.3,7),tint=mat('#F4F1EA',.5,0,.4),
  leaf=mat('#4F7A3A',1,0,0,9),sunleaf=mat('#6E9A4E',1,0,0,9),
  hedge=mat('#4E6B3A',1,0,0,9),stems=mat('#A7A266',1,0,0),bark=mat('#5B4A3C',1,0,0,13),
  bloom=[mat('#F2EEE4',1,0,0),mat('#9C8FB8',1,0,0)],
  blanket=mat('#5B1F2B',1,0,0,5),bags=[mat('#1F2A44',.95,0,0,10),mat('#2F4A3A',.95,0,0,10)],
  blue=mat('#1F5AA6',.75,0,.2),stepGlow=mat('#FFC98A',.5,0,0,-1),
  strip=mat('#FFC98A',.5,0,0,-2),under=mat('#FFC98A',.5,0,0,-3),
  treeLight=mat('#FFC98A',.5,0,0,-4),doorLight=mat('#FFC98A',.5,0,0,-5)
 // Authoring coordinate order is east, north, elevation. Vertex normals below are
 // generated on the final planes, avoiding rounded stone edges and muddy corners.
 function polygon(a,m,sh=1,tex=null){
  const k=pos.length/3
  for(let i=0;i<a.length;i++){
   const q=a[i],s=typeof sh==='number'?sh:sh[i]
   pos.push(q[0],h0+q[2],-q[1])
   color.push(m[0]*s,m[1]*s,m[2]*s)
   props.push(m[3],m[4],m[5],m[6])
   if(tex)uv.push(tex[i][0],tex[i][1]);else uv.push(0,0)
   if(i>=2)list.push(k,k+i-1,k+i)
  }
 }
 function top(x,r,y,t,z,m,sh=1,Z=z){
  polygon([[x,y,z],[r,y,z],[r,t,Z],[x,t,Z]],m,sh)
 }
 function wall(x,y,u,v,z,Z,m,sh=1){
  polygon([[x,y,z],[u,v,z],[u,v,Z],[x,y,Z]],m,sh)
 }
 function slab(x,r,y,t,z,Z,m,cap=m,bottom=false){
  top(x,r,y,t,Z,cap)
  wall(x,y,r,y,z,Z,m,.91);wall(r,y,r,t,z,Z,m,.95)
  wall(r,t,x,t,z,Z,m,.83);wall(x,t,x,y,z,Z,m,.9)
  if(bottom)top(x,r,y,t,z,m,.69)
 }
 function beam(x,y,u,v,z,Z,w,m,bottom=false){
  const f=w*.5/(hypot(v-y,u-x)||1),a=(v-y)*f,b=(x-u)*f
  const p0=[x+a,y+b],p1=[u+a,v+b],p2=[u-a,v-b],p3=[x-a,y-b]
  polygon([p0,p1,p2,p3].map(q=>[...q,Z]),m)
  if(bottom)polygon([p3,p2,p1,p0].map(q=>[...q,z]),m,.65)
  wall(...p0,...p1,z,Z,m,.96);wall(...p2,...p3,z,Z,m,.94)
  wall(...p1,...p2,z,Z,m,.8);wall(...p3,...p0,z,Z,m,.82)
 }
 function ring(x,y,z,r,n,phase=0){
  return Array.from({length:n},(_,i)=>[x+cos(i*TAU/n+phase)*r,y+sin(i*TAU/n+phase)*r,z])
 }
 function belt(a,b,m,s=1){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   polygon([a[i],a[j],b[j],b[i]],m,s)
  }
 }
 function potForm(x,y,z,Z,r,R,m,n=8){
  const a=ring(x,y,z,r,n),b=ring(x,y,Z,R,n)
  belt(a,b,m,[.66,.66,.95,.95]);polygon(b,m)
 }
 // A tapered branch, longitudinally shaded so its underside receives warm light.
 function twig(x,y,z,X,Y,Z,r,R,m,n=4){
  const f=atan2(Y-y,X-x),l=hypot(X-x,Y-y),L=hypot(l,Z-z)||1
  function end(a,b,c,d){
   return Array.from({length:n},(_,i)=>{
    const ca=cos(i*TAU/n)*d,sa=sin(i*TAU/n)*d
    return [a-sin(f)*ca-cos(f)*sa*(Z-z)/L,b+cos(f)*ca-sin(f)*sa*(Z-z)/L,c+l*sa/L]
   })
  }
  belt(end(x,y,z,r),end(X,Y,Z,R),m,[.78,.78,1,1])
 }
 // An alpha-tested *opaque* spray of leaves, never blended. Several intersecting
 // sprays and individual forks produce a different silhouette from each direction.
 function spray(x,y,z,w,d,h,f,m,variation=1){
  const a=w*cos(f),b=w*sin(f),c=d*sin(f),e=-d*cos(f)
  polygon([[x-a-c,y-b-e,z-h],[x+a-c,y+b-e,z-h],[x+a+c,y+b+e,z+h],[x-a+c,y-b+e,z+h]],m,
   [.59*variation,.71*variation,1.08*variation,1.2*variation],[[0,0],[1,0],[1,1],[0,1]])
 }
 function railLine(x,y,X,Y,z,w=.055,glow=true){
  beam(x,y,X,Y,z+1.14,z+1.2,w+.02,bronze)
  wall(x,y,X,Y,z+.13,z+1.115,tint)
  if(glow)wall(x,y,X,Y,z+1.115,z+1.14,strip)
  wall(x,y,X,Y,z+.04,z+.13,rail)
  const n=Math.ceil(hypot(y-Y,x-X)/1.4)
  for(let i=0;i<=n;i++){
   let a=x+(X-x)*i/n,b=y+(Y-y)*i/n
   slab(a-.022,a+.022,b-.022,b+.022,z,z+1.14,bronze)
  }
 }
 // The quarter ellipse is not a rectangular floor. Stop the finish at the
 // actual west slot, lift notch and cafe thresholds instead of bridging holes.
 function floors(){
  const arc=p.boundary.filter(([x,y])=>y<=14)
  const cut=40+20*sqrt(1-((14-9.8)/10)**2)
  const outline=[...arc.filter(q=>q[0]<cut),[cut,9.8],[54,9.8],[54,12.8],[58.4,12.8],
    [58.4,p.arc(58.4)],[60,14],[60,59],[58,61.5],[55,62],[46,62],
    [46,58.5],[50.5,58.5],[50.5,40],[46,40],[46,37.4],[22.5,37.4],[22.5,13],
    [20.3,13],[20.3,58],[20,58]]
  const poly=outline.map(a=>new T.Vector2(...a))
  for(const ids of T.ShapeUtils.triangulateShape(poly,[]))polygon(ids.map(i=>[poly[i].x,poly[i].y,.004]),paving)
  top(22.5,24,12.5,37.4,.012,path)
  top(29,50,10.5,12.5,.012,teak)
  top(33.75,35.25,12.5,15,.012,path)
  top(45,47,12.5,40,.012,path)
  for(const x of [22.58,23.93,45.06,46.94])top(x,x+.025,12.5,x>30?39.99:37.4,.016,strip)
  for(const y of [10.52,12.45])top(29,50,y,y+.025,.017,strip)
  // Two offset rows leave all three landings clear, and all fixtures face down.
  for(const [x,ys] of [[22.65,[13.4,19.2,22.6,26.8,30.8,36.4]],[23.84,[14.4,20.7,24.3,28.7,31.6,36.95]]]){
   for(const y of ys){
    slab(x-.047,x+.047,y-.045,y+.045,.012,.52,dark)
    slab(x-.07,x+.07,y-.072,y+.072,.52,.575,strip)
    slab(x-.077,x+.077,y-.079,y+.079,.575,.61,dark)
    metrics.bollards++
   }
  }
 }
 function bridges(){
  const [u,v]=p.bridges
  for(const [a,b] of [[13,15.5],[18.5,32.2],[35.8,40]])railLine(v,a,v,b,0)
  railLine(20.3,13,22.5,13,0)
  railLine(20.3,58,22.5,58,0)
  for(const [i,[x,y,w]] of ROOF4.ports.entries()){
   const a=y-w/2,b=y+w/2,west=i<3,dir=west?1:-1
   if(west){
    slab(u,v,a,b,-.23,.021,limestone,terrazzo,true)
    for(let j of [a,b])railLine(x,j,v,j,0)
    for(let j of [x+.17,v-.08])top(j,j+.02,a,b,.026,bronze)
    if(i){
     top(v,24,a,b,.025,terrazzo)
     C.text('테라스동 카페 ↑ 에스컬레이터',23.25,y,h0+.031,1.28,.22,'U','#2F4A3A','#DCD3C4')
    }
    metrics.bridges++
   }else top(58.7,60,a,b,.026,terrazzo)
   metrics.doors++
   if(!i)continue // Port 1 frame belongs to the cafe's same-level entry.
   for(let j of [a-.047,b+.047])slab(x-.105,x+.105,j-.047,j+.047,0,2.64,bronze)
   for(let j of [a+.06,b-.06]){
    slab(x-.034,x+.034,j-.025,j+.025,.016,2.5,bronze)
    const q=x+.037*dir
    wall(q,j-.011,q,j+.011,.03,2.5,doorLight)
   }
   slab(x-.13,x+.13,a-.1,b+.1,2.5,2.64,bronze,bronze,true)
   wall(x+dir*.134,a,x+dir*.134,b,2.51,2.532,doorLight)
   for(const sign of [-1,1]){
    const j=y+sign*(w*.5+.31)
    wall(x+dir*.065,j-.25,x+dir*.065,j+.25,.05,2.47,rail)
    detail(()=>{for(let k=0;k<6;k++)wall(x+dir*.069,j-.24,x+dir*.069,j+.24,.12+k*.38,.135+k*.38,bronze)})
   }
  }
  let end=p.alley[2]
  for(const [,y,w] of ROOF4.ports.slice(0,3).reverse()){
   block(p.alley[0],p.alley[1],end,y-w/2,'빛 골목')
   end=y+w/2
  }
  block(p.alley[0],p.alley[1],end,p.alley[3],'빛 골목')
 }
 // UV left is plan east as viewed from the lawn facing south. Five planes
 // share one material, so no synchronisation step is needed at the seams.
 function outdoorScreen(){
  const [w,r]=ROOF4.screenWidth,d=sqrt(w*w-5.6*5.6),e=sqrt(r*r-5.6*5.6)
  const y=[4.3+d+e,4.3+e,4.3,4.3,4.3+e,4.3+e+d]
  // The existing facade's true inner profile differs from the ellipse of
  // the roof slab. Line the recess back to its +17.81 / +30.81 cut edges.
  const edge=(window.JYP_DATA?.inner||[]).filter(q=>q[1]<11).sort((a,b)=>a[0]-b[0])
  function revealY(x){
   const j=edge.findIndex(q=>q[0]>=x)
   if(j<=0)return 24-Math.sqrt(400-(x-40)**2)
   const [u,v]=edge[j-1],[U,V]=edge[j]
   return v+(V-v)*(x-u)/(U-u)
  }
  for(const [x,X] of [[25.7,26.03],[54.3,53.97]]){
   const a=y[0]-.31,b=revealY(x)+.12
   wall(x,a,x,b,.787,13.83,course,.77)
   wall(x,b,X,b,.787,13.83,cutStone,.87)
   wall(x,a,X,a,.787,13.83,course,.7)
   for(const z of [.81,13.81])top(Math.min(x,X),Math.max(x,X),a,b,z,course,.72)
  }
  const xyz=[],uvs=[],ids=[]
  for(let i=0;i<5;i++){
   const x=54-i*5.6,X=x-5.6,a=y[i],b=y[i+1],A=ROOF4.screenU[i],B=ROOF4.screenU[i+1]
   // A continuous non-combustible rear wall, with mitred soffit and sill.
   wall(x,a-.32,X,b-.32,.78,13.84,base,.78)
   const xs=[x,...edge.map(p=>p[0]).filter(u=>u>x-5.6&&u<x).reverse(),X]
   const back=u=>a+(b-a)*(x-u)/5.6-.32
   for(let j=1;j<xs.length;j++){
    const u=xs[j-1],v=xs[j],p=back(u),q=back(v)
    const f=Math.max(p+.054,revealY(u)+.19),g=Math.max(q+.054,revealY(v)+.19)
    for(const z of [.81,13.81])polygon([[u,p,z],[u,f,z],[v,g,z],[v,q,z]],course,.72)
   }
   xyz.push(x,18,-a,X,18,-b,X,30.5,-b,x,30.5,-a)
   uvs.push(A,0,B,0,B,1,A,1);let j=i*4;ids.push(j,j+1,j+2,j,j+2,j+3)
   beam(x,a+.08,X,b+.08,0,1,.57,base)
   beam(x,a-.12,X,b-.12,1,13.5,.205,base)
   for(const z of [.6,13.5])beam(x,a-.02,X,b-.02,z,z+.4,.34,dark,true)
   if(i)slab(x-.025,x+.025,a-.045,a+.037,1,13.5,seam)
   metrics.screenPanels++
  }
  for(const [x,Y] of [[54.19,y[0]],[25.81,y[5]]])slab(x-.21,x+.21,Y-.19,Y+.15,.6,13.9,dark)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere()
  const face=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color('#1A1C20').convertSRGBToLinear(),roughness:.45,
    metalness:0,envMapIntensity:.4,emissive:0xffffff,emissiveIntensity:0,toneMapped:false}))
  face.name='S-OUT · 5 LED panels';face.userData.panelU=ROOF4.screenU;face.userData.panels=5
  C.add(face,true);C.yardScreen(face)
  metrics.screenWidth=ROOF4.screenWidth.reduce((s,v)=>s+v,0)
  block(25.6,54.4,4.1,7.6,'스크린 받침')
  return face
 }
 function bench(x,y,z,w,d,m,direction=false){
  const a=direction?d/2:w/2,b=direction?w/2:d/2
  shadows.push([x,y,a+.38,b+.38,.64])
  slab(x-a,x+a,y-b,y+b,z+.354,z+.45,m)
  for(let k of [-.34,.34]){
   const X=x+(direction?0:w*k),Y=y+(direction?w*k:0),A=direction?d*.37:.073,B=direction?.073:d*.37
   slab(X-A,X+A,Y-B,Y+B,z,z+.354,m)
  }
  if(direction)detail(()=>{
   for(let j of [-.15,-.05,.05,.15])top(x+j-.004,x+j+.004,y-b,y+b,z+.453,recess)
  })
  block(x-a,x+a,y-b,y+b,'벤치')
 }
 function podium(){
  slab(30,50,6,9.05,.004,.6,limestone,stage)
  slab(30,48.36,9.05,9.54,.004,.6,limestone,stage)
  for(let i=0;i<3;i++){
   const t=10.5-.32*i,H=.2*(i+1)
   slab(30,48.36,t-.32,t,.004,H,limestone,stage)
   wall(30,t+.004,48.36,t+.004,H-.047,H-.026,stepGlow)
  }
  slab(48.36,49.97,9.05,10.49,.008,.59,dark,checker)
  for(let X of [48.39,49.94])beam(X,9.07,X,10.45,.59,.63,.045,bronze)
  metrics.stageLift++;metrics.stage++
  for(let x of [33.6,40,46.4]){bench(x,7.08,.6,2.6,.5,stage);metrics.stageBenches++}
  block(30,50,6,10.5,'무대')
  // The stage lights are active only for a performance. The normal cinema
  // programme uses no stage lamps or auxiliary point lights.
  const spots=[]
  for(let i of [-1,1]){
   let x=40+i*14.19,y=8.56
   slab(x-.14,x+.14,y-.13,y+.13,6.26,6.46,dark)
   twig(x,y,6.4,x-i*.27,y+.04,6.26,.105,.14,seam,6)
   const light=new T.SpotLight(new T.Color('#FFD6A5').convertSRGBToLinear(),0,21,.51,.4,1.3)
   light.name='무대 스폿';light.position.set(x,h0+6.26,-y);light.target.position.set(40+i*4,h0+.6,-8.2)
   light.visible=false;C.add(light,true);C.add(light.target,true);spots.push(light)
  }
  C.yardPerformance=active=>{for(const q of spots){q.visible=!!active;q.intensity=active?3.3:0}}
 }
 // Beanbags have a dipped seat and a high seam on the back. Aim them at
 // the screen centre, allowing a few degrees of variation within each party.
 function beanbag(x,y,z,a,m){
  const u=cos(a),v=sin(a),r=.39+rand()*.055
  shadows.push([x,y,r+.35,.86,.89],[x-.22,y+.2,.76,.84,.39])
  function point(X,Y,Z){return [x+u*X-v*Y,y+v*X+u*Y,z+Z]}
  function model(n){
   const A=[],B=[],D=[]
   for(let j=0;j<n;j++){
    const f=TAU*j/n,c=cos(f),s=sin(f),k=(1+s)*.5
    A.push(point(r*c*.87,.395*s,.015))
    B.push(point(r*c,.48*s,.145+.19*k*k))
    D.push(point(r*c*.74,.405*s+.04,.22+.56*k*k*k))
   }
   belt(A,B,m,[.48,.48,.84,.84])
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    if(n>5){
     polygon([B[i],B[j],D[j],D[i]],m,[.84,.84,1.08,1.11])
     polygon([D[i],D[j],point(0,-.063,.245)],m,[1.05,1.04,.65])
    }else{
     polygon([B[i],B[j],D[j],D[i]],m,[.76,.83,1.02,1.1])
     polygon([D[i],D[j],point(0,-.06,.245)],m,[1.1,1.05,.6])
    }
   }
  }
  detail(()=>model(10),()=>model(5))
  seat(x,y,z+.24,'빈백',Math.PI+a);metrics.beanbags++
 }
 function party(x,r,y,z,num,matCount,i){
  // Keep a clear 1.5 m central route, and the last two east rows open
  // beside the ramp. Seating and collision data never depend on render LOD.
  const n=x===24?7:6,d=(r-x)/n,slots=[]
  for(let j=0;j<3;j++)for(let k=0;k<n;k++){
   const X=x+d*(k+.5),Y=y+1.21+1.4*j
   if(i===7&&X>39&&j>0)continue
   slots.push([X+(rand()-.5)*.095,Y+(rand()-.5)*.13])
  }
  for(let k=slots.length-1;k>0;k--){
   const j=Math.floor(rand()*(k+1)),tmp=slots[k];slots[k]=slots[j];slots[j]=tmp
  }
  for(let k=0;k<slots.length;k++){
   const [X,Y]=slots[k],a=Math.min(.52,atan2(40-X,Y-4.3))*.73+(rand()-.5)*.46
   if(k<num)beanbag(X,Y,z,a,bags[(i+k+Math.floor(k/3))%2])
   else if(k<num+matCount){
    const W=.564,D=.562
    top(X-W,X+W,Y-D,Y+D,z+.008,blanket)
    detail(()=>{
     for(let sign of [-1,1]){const j=Y+sign*.517;top(X-W,X+W,j-.015,j+.015,z+.01,blanket,1.54)}
    })
    seat(X-.238,Y,z+.01,'돗자리',Math.PI+a);seat(X+.238,Y,z+.01,'돗자리',Math.PI+a)
    metrics.mats++
   }else{
    seat(X,Y,z,'잔디',Math.PI+a);metrics.grass++
   }
  }
  // A second row of bookable places on each sitting edge.
  for(let j=0;j<10;j++){
   seat(x+(j+.5)*(r-x)/10,y+.24,z,'잔디 턱');metrics.grass++
  }
 }
 function lawn(){
  const [x,r]=ROOF4.aisle
  for(let i=0;i<4;i++){
   const y=15+5*i,z=.3*(i+1)
   metrics.tiers++
   for(const [k,[u,v]] of [[24,x],[r,43.5]].entries()){
    const slot=i*2+k
    top(u,v,y+.45,y+5,z,grass,[1.13,1.08,.83,.88])
    top(u,v,y,y+.45,z,teak)
    wall(u,y,v,y,z-.3,z-.09,teak,.82)
    wall(u,y,v,y,z-.09,z-.035,recess)
    wall(u,y-.004,v,y-.004,z-.059,z-.04,under)
    wall(u,y-.01,v,y-.01,z-.035,z,teak)
    wall(u,y+5,u,y,0,z,limestone);wall(v,y,v,y+5,0,z,limestone)
    if(i===3)wall(v,y+5,u,y+5,0,z,limestone)
    party(u,v,y,z,[11,9,15,13,16,14,13,9][slot],[7,6,3,3,3,3,3,2][slot],slot)
    block(u-.03,u+.03,y,y+5,'잔디 옆면');block(v-.03,v+.03,y,y+5,'잔디 옆면')
   }
   for(let j=0;j<2;j++){
    const t=y+j*.3,H=z-(1-j)*.15
    top(x,r,t,j?y+5:t+.3,H,path)
    wall(x,t,r,t,H-.15,H,limestone)
    wall(x+.02,t-.004,r-.02,t-.004,H-.048,H-.022,stepGlow)
    detail(()=>{for(let q=0;q<3;q++)top(x,r,t+.03+.024*q,t+.036+.024*q,H+.003,groove)})
    metrics.steps++
   }
  }
  // Eight 150 mm rises back down to the main cafe landing.
  for(let j=0;j<8;j++){
   const t=35+.3*j,z=1.2-.15*j
   slab(x,r,t,t+.3,.004,z,limestone,path)
   wall(x+.02,t+.304,r-.02,t+.304,z-.044,z-.023,stepGlow);metrics.backSteps++
  }
  top(43.5,45,15,33,.012,ramp,1,1.2)
  top(43.5,45,33,35,1.2,path)
  wall(45,35,43.5,35,0,1.2,limestone)
  polygon([[45,15,.003],[45,33,.003],[45,33,1.2],[45,15,.012]],limestone)
  wall(45,33,45,35,0,1.2,limestone)
  for(let X of [43.53,44.97]){
   twig(X,15,.862,X,33,2.05,.028,.028,bronze,6)
   if(X>44)twig(X,33,2.05,X,35,2.05,.028,.028,bronze,6)
   for(let j=0;j<=(X>44?13:12);j++){
    const Y=j===13?35:15+j*1.5,z=.012+Math.min(j,12)*.099
    slab(X-.017,X+.017,Y-.017,Y+.017,z,z+.85,bronze)
   }
  }
  twig(45,35,2.05,35.26,35,2.05,.025,.025,bronze)
  twig(33.74,35,2.05,24,35,2.05,.025,.025,bronze)
  for(let j=0;j<8;j++)for(let X of [24+1.39*j,45-1.39*j])twig(X,35,1.2,X,35,2.05,.02,.02,bronze)
  top(39.3,43.5,33,35,1.208,path)
  for(let i=0;i<4;i++){
   const u=41+(i%2)*1.25,v=33+Math.floor(i/2)
   for(let a of [u+.035,u+1.215])top(a-.013,a+.013,v+.02,v+.98,1.212,stepGlow)
   for(let b of [v+.035,v+.965])top(u+.043,u+1.21,b-.013,b+.013,1.212,stepGlow)
   const X=u+.625,Y=v+.5,q=X-1.98-(i%2)*.52
   top(X-.215,X+.215,Y-.215,Y+.215,1.214,blue)
   C.text('♿',X,Y,h0+1.219,.366,.355,'U','#F4F1EA','#1F5AA6')
   seat(X,Y,1.21,'휠체어');metrics.wheelchairs++
   slab(q-.22,q+.22,Y-.215,Y+.2,1.6,1.665,walnut,bags[1])
   slab(q-.22,q+.22,Y+.2,Y+.24,1.63,2.01,walnut)
   for(const t of [-.188,.188])slab(q+t-.018,q+t+.018,Y-.18,Y+.205,1.2,1.61,walnut)
   seat(q,Y,1.665,'동반');metrics.companions++
  }
  metrics.capacity=metrics.beanbags+metrics.mats*2+metrics.grass
  metrics.area=(ROOF4.lawn[1]-ROOF4.lawn[0])*(ROOF4.lawn[3]-ROOF4.lawn[2])
 }
 function zelkova(x,y,index){
  const mid=index===3||index===4,size=mid?.49:y===13?.59:.76
  shadows.push([x,y,1.38,1.39,.95],[x-1.38,y+1.45,2.2,2.1,.41])
  potForm(x,y,.011,.542,size*.92,size,pot,10)
  const a=ring(x,y,.545,size,10),b=ring(x,y,.605,size,10),c=ring(x,y,.605,size-.26,10)
  belt(a,b,walnut);belt(b,c,walnut);polygon(ring(x,y,.552,size-.245,10),earth)
  block(x-size,x+size,y-size,y+size,'느티나무 화분')
  top(x-.074,x+.074,y+.127,y+.202,.567,treeLight)
  metrics.treePlanters++;metrics.trees++
  const south=y<20,baseZ=(mid?3.52:2.95)+rand()*.24,dx=(rand()-.5)*.19
  twig(x,y,.544,x+dx,y,baseZ,.122,.076,bark,6)
  // The southern crowns are pruned up and fan out away from the centreline.
  // This retains the south line of eight trees without a solid hedge on S-OUT.
  const f0=rand()*TAU,height=6+rand()*.81
  const span=(mid?.59:.91)*(south?.84:1.04)
  for(let i=0;i<5;i++){
   const f=f0+i*2.4,xx=x+dx+cos(f)*span*.51,yy=y+sin(f)*.52,zz=baseZ+.65+.43*rand()
   const u=x+cos(f)*span+(mid?(index===3?-.38:.38):0),v=y+sin(f)*.82
   const Z=Math.min(height-.68,zz+1.04+rand()*.57)
   twig(x+dx,y,baseZ-.33+i*.069,xx,yy,zz,.049,.026,bark,4)
   twig(xx,yy,zz,u,v,Z,.027,.013,bark,3)
   const m=i%3===0?sunleaf:leaf,K=span*(.89+rand()*.18)
   spray(u,v,Z,K,.28,(height-Z)*.82,f+.68,m)
   spray(u,v,Z+.1,K,.46,.69,f+2,m,.83)
   spray(u,v,Z+.26,K,K,.35,f+.4,m,.87)
   detail(()=>{
    for(let j=0;j<3;j++){
     const f1=f+1.6*j-.83,x1=u+.62*cos(f1)*K,y1=v+.62*sin(f1)*K,Z1=Z+rand()*.48
     twig(xx,yy,zz+.05,x1,y1,Z1,.014,.006,bark,3)
     spray(x1,y1,Z1,.69*K,.18,.49,f1+1.5,j===1?sunleaf:m,.92+j*.05)
     spray(x1,y1,Z1-.19,.41*K,.34,.27,f1+2.5,m)
    }
   })
  }
  spray(x+dx,y,height-.8,span*1.15,.4,.83,f0,leaf)
  spray(x,y,height-.68,span,.52,.75,f0+1.57,sunleaf)
  spray(x,y,height-.5,span,.95,.31,f0,leaf)
 }
 function grassTuft(x,y,z,sz,n){
  for(let j=0;j<n;j++){
   const f=rand()*TAU,r=(.1+.78*rand())*sz,h=sz*(.74+.61*rand())
   const dx=cos(f)*r,dy=sin(f)*r
   polygon([[x+.04*sin(f),y-.04*cos(f),z],[x-.04*sin(f),y+.04*cos(f),z],[x+dx,y+dy,z+h]],stems,[.53,.6,1.36])
  }
 }
 function bed(poly,n){
  const rim=poly.map(a=>[...a,.45])
  polygon(rim,earth)
  for(let i=0;i<poly.length;i++)beam(...poly[i],...poly[(i+1)%poly.length],.004,.465,.16,limestone)
  const [x,y]=poly.reduce(([u,v],[a,b])=>[u+a/poly.length,v+b/poly.length],[0,0])
  for(let j=0;j<n;j++){
   const i=j%poly.length,[a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],k=rand(),r=.22+.61*rand()
   const X=x+r*(a+(c-a)*k-x),Y=y+r*(b+(d-b)*k-y),w=.33+rand()*.52
   spray(X,Y,.55+w*.42,w,.23,w*.6,j*2.31,hedge)
   spray(X,Y,.535+w*.44,w,w,.09,j,hedge,.9+rand()*.27)
   if(j%2)grassTuft(X,Y,.48,w*.78,7)
   detail(()=>{
    spray(X,Y,.57+w*.42,w,.34,w*.56,j*2.31+1.57,hedge)
    let m=bloom[j%2]
    for(let i=0;i<7;i++){
     const q=X+.58*w*cos(i),s=Y+.61*w*sin(i),Z=.62+w*(.55+.3*rand())
     polygon([[q-.042,s,Z],[q,s-.056,Z+.034],[q+.047,s,Z],[q,s+.052,Z+.042]],m)
    }
    grassTuft(X+.12,Y+.08,.45,w*.9,9)
   })
  }
  metrics.flowerBeds++
  block(Math.min(...poly.map(q=>q[0])),Math.max(...poly.map(q=>q[0])),
    Math.min(...poly.map(q=>q[1])),Math.max(...poly.map(q=>q[1])),'화단')
 }
 function gardens(){
  bed([[21.53,11.38],[23.8,9.04],[25.63,8.03],[28.92,8.05],[28.92,11.19],[25.69,11.78],[21.57,12.33]],31)
  bed([[50.21,7.68],[53.54,7.85],[53.72,11.55],[50.25,11.12]],19)
  for(let [x,y,d] of [[23.8,11.97,false],[27.62,11.99,false],[51.24,11.9,false],[53.39,11.89,false]]){
   bench(x,y,.016,1.8,.45,cutStone,d);metrics.gardenBenches++
  }
  for(let y of ROOF4.trees)for(let i=0;i<8;i++)zelkova(25.5+i*18/7,y,i)
 }
 function gallery(){
  const [x,X,y,Y]=p.gallery
  top(x,X,y,Y,.021,terrazzo)
  slab(x,X,y,Y,3.48,3.6,panel,panel,true)
  for(let a of [x+.5,X-.5]){
   beam(a,y,a,Y,3.27,3.48,.147,bronze)
   beam(a,y,a,Y,3.239,3.27,.08,strip,true)
   for(let i=0;i<11;i++){
    const b=y+i*4
    slab(a-.062,a+.062,b-.063,b+.063,.021,3.32,bronze)
    detail(()=>{
     slab(a-.091,a+.091,b-.091,b+.091,.025,.17,dark)
     slab(a-.128,a+.128,b-.124,b+.124,3.165,3.26,bronze)
     slab(a-.079,a+.079,b-.079,b+.079,3.1,3.168,rail)
    })
    metrics.galleryColumns++
   }
  }
  for(let j=0;j<=21;j++){
   const a=y+j*2
   beam(x,a,X,a,3.375,3.61,.053,rail)
  }
  for(let a of [x,x+3,x+6,X])beam(a,y,a,Y,3.415,3.62,.055,rail)
  for(let [u,v] of [[51.82,18],[58.15,21],[51.82,27],[58.15,31.1],[51.82,34],[58.15,38],[51.82,48],[58.15,52]]){
   bench(u,v,.024,2.4,.5,walnut,true);metrics.galleryBenches++
  }
  for(let [u,v] of [[51.9,16.1],[58.1,19.2],[51.9,25],[58.1,29.2],[51.9,32],[58.1,36],[58.1,40],[51.9,46],[58.1,50],[51.9,54]]){
   potForm(u,v,.025,.59,.24,.33,pot)
   polygon(ring(u,v,.593,.28,8),earth);grassTuft(u,v,.592,.62,14)
   detail(()=>grassTuft(u,v,.597,.71,31));metrics.galleryPots++
   block(u-.33,u+.33,v-.33,v+.33,'회랑 화분')
  }
 }
 function liftHead(){
  // North wall and two real lift doors belong to service.js.
  slab(54,54.1,9.8,12.8,.001,3.38,course)
  slab(58.3,58.4,9.8,12.8,.001,3.38,course)
  slab(54.1,58.3,9.8,9.9,.001,3.38,course)
  slab(53.95,58.45,9.75,12.83,3.38,3.5,course)
  for(let i=0;i<18;i++){
   const f=i<10?0:1.5708,x=i<10?54.15+.46*i:i<14?53.94:58.46,y=i<10?9.73:10.27+.61*(i%4)
   const H=1.1+rand()*1.18
   for(let j=.3;j<H;j+=.48)spray(x,y,j,.46,.1,.514,f,j>1?sunleaf:leaf)
  }
  block(54,58.4,9.8,12.8,'EV')
 }
 function safety(){
  const F=fireKit12(C)
  for(let [x,y,w] of p.ports){
   const dir=x<40?1:-1,face=x<40?'E':'W',off=y+(w*.5+.58)*(y===54?-1:1)
   F.exit(x+.18*dir,y,h0+2.76,face)
   F.ext(x+.21*dir,off,h0,face)
  }
  for(let [x,y,f] of [[24,26,'W'],[59.5,35,'W']]){
   slab(x+.09,x+.39,y-.51,y+.51,.01,2.14,cutStone)
   slab(x-.065,x+.42,y-.52,y+.52,2.14,2.22,cutStone)
   for(let yy of [y-.498,y+.39])slab(x-.07,x+.12,yy,yy+.108,.01,2.14,cutStone)
   F.cab(x,y,h0,f)
  }
  // Keep the detector and signs mechanically tied to the stage and base.
  slab(30.36,30.42,6.22,6.285,.6,3.375,dark)
  slab(30.265,30.46,6.21,6.43,3.32,3.375,dark)
  F.ext(30.39,6.35,17.6,'N');F.alarm(30.33,6.34,20.32)
  for(let x of [25.8,54.2]){
   slab(x-.026,x+.026,10.16,10.22,.01,1.01,dark)
   F.ext(x,10.23,h0,'N')
  }
  for(let [x,y,f] of [[22.57,22,'E'],[22.57,31,'E'],[59.78,18,'W'],[59.78,40,'W'],[59.78,53,'W'],
    [29.32,6.52,'N'],[50.67,6.52,'N']]){
   if(f==='N')slab(x-.19,x+.19,y-.39,y-.007,.255,.385,dark)
   else if(f==='W')slab(x+.007,60,y-.19,y+.19,.255,.385,dark)
   else slab(22.5,x-.007,y-.19,y+.19,.255,.385,dark)
   F.guide(x,y,h0+.32,f)
  }
  F.head(50.5,14,59.5,56,h0+3.39)
  for(let y of [17,24,31,38,45,52])F.em(55,y,h0+3.412)
  metrics.fire={extinguishers:8,hydrants:2,exitSigns:5,emergencyLights:6}
 }
 // Four 128 px greyscale cells in one linear atlas. The otherwise unused
 // alpha plane stores a branching leaf silhouette for opaque cut-outs.
 function roofAtlas256(){
  const d=new Uint8Array(256*256*4)
  function noise(N){
   const a=Array.from({length:N*N},()=>rand()-.5)
   return (x,y)=>{
    let u=x*N/128,v=y*N/128,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
    s*=s*(3-2*s);t*=t*(3-2*t)
    const at=(p,q)=>a[(p%N)+N*(q%N)]
    return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
   }
  }
  const fine=noise(16),broad=noise(4)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let i=4*(x+256*y),u=x%128,v=y%128,f=fine(u,v),b=broad(u,v),v1=128
   if(x<128&&y>=128)v1+=33*f+27*b+13*(rand()-.5)
   else if(x<128)v1+=27*f+14*b+13*sin(1.8*v+9*b+f)+8*(rand()-.5)-(v%32<2?61:0)
   else if(y<128)v1+=24*f+17*b-(u%16<2?81:0)
   else {
    const q=u/16,t=v/16,k=Math.abs(t%Math.sqrt(3)-.866025)
    const r=Math.abs(q%3-1.5),l=Math.min(r,1.5-r),h=r>.75?k:.866025-k
    if(h>.79||.866025*l+.5*h>.79)v1=167
    else v1+=17*b+7*f
   }
   d[i]=d[i+1]=d[i+2]=v1
  }
  for(let i=0;i<172;i++){
   const f=rand()*TAU,r=sqrt(rand())*105*(.91+.085*sin(f*7)+.06*cos(f*11))
   const x=128+r*cos(f),y=128+r*sin(f)
   for(let k=0;k<8;k++){
    const a=rand()*TAU,sc=1.65+rand()*3.32,u=x+24*(rand()-.5),v=y+27*(rand()-.5)
    for(let yy=Math.max(1,Math.floor(v-sc));yy<Math.min(255,v+sc);yy++)for(let xx=Math.max(1,Math.floor(u-sc));xx<Math.min(255,u+sc);xx++){
     const l=(xx-u)*cos(a)+(yy-v)*sin(a),q=(xx-u)*sin(a)-(yy-v)*cos(a)
     if(l*l+3.8*q*q<sc*sc)d[4*(xx+yy*256)+3]=255
    }
   }
  }
  // The unused green channel contains the contact field for the 40 m square.
  // Bake from actual bag and planter positions, never from a camera image.
  for(let i=1;i<d.length;i+=4)d[i]=255
  for(const [x,y,w,h,k] of shadows){
   const xx=6.4*(x-20),yy=6.4*y,a=w*6.4,b=h*6.4
   for(let u=Math.max(0,Math.floor(xx-a));u<=Math.min(255,xx+a);u++){
    for(let v=Math.max(0,Math.floor(yy-b));v<=Math.min(255,yy+b);v++){
     const r=Math.max(0,1-((u+.5-xx)/a)**2-((v+.5-yy)/b)**2)
     d[4*(u+256*v)+1]*=1-k*r*r
    }
   }
  }
  const m=new T.DataTexture(d,256,256,T.RGBAFormat)
  m.name='roofAtlas256';m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter
  m.magFilter=T.LinearFilter;m.anisotropy=2;m.needsUpdate=true;return m
 }
 const night={value:0},show={value:0}
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [name,a,n] of [['position',pos,3],['color',color,3],['finishYard',props,4],['uv',uv,2]]){
   geo.setAttribute(name,new T.Float32BufferAttribute(a,n))
  }
  geo.setIndex(far.concat(shared,near));geo.computeVertexNormals();geo.computeBoundingSphere()
  const atlas=roofAtlas256(),material=new T.MeshStandardMaterial({
   vertexColors:true,side:T.DoubleSide,roughness:.82,metalness:0,envMapIntensity:.3,map:atlas
  })
  material.name='노을 언덕 · 석재 / 목재 / 잔디 / 청동'
  material.customProgramCacheKey=()=> 'roof12-pbr-1'
  material.onBeforeCompile=shader=>{
   shader.uniforms.yardNight=night;shader.uniforms.yardShow=show
   const v='varying vec3 planYard;\nvarying vec4 finishY;\n'
   shader.vertexShader=v+'attribute vec4 finishYard;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nplanYard=vec3(position.x,-position.z,position.y-17.);finishY=finishYard;')
   shader.fragmentShader=v+'uniform float yardNight;\nuniform float yardShow;\n'+shader.fragmentShader
    .replace('#include <map_fragment>','')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=finishY.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=finishY.y;')
    .replace('#include <color_fragment>',yardSurface)
    .replace('#include <output_fragment>','outgoingLight=(totalDiffuse+totalSpecular*(.76+.24*finishY.z))*mix(vec3(1.),vec3(.33,.36,.44),yardNight)+totalEmissiveRadiance;\n#include <output_fragment>')
  }
  const mesh=new T.Mesh(geo,material);mesh.name='4F · 노을 언덕';mesh.receiveShadow=true
  C.add(mesh,true)
  metrics.nearTriangles=(shared.length+near.length)/3;metrics.farTriangles=(shared.length+far.length)/3
  C.yardLight=(k=0,s=0,span=64)=>{
   night.value=k;show.value=s
   const fine=span<35
   geo.setDrawRange(fine?far.length:0,shared.length+(fine?near.length:far.length))
  }
  C.yardLight()
  return mesh
 }
 const yardSurface=`
  #include <color_fragment>
  float ch=floor(finishY.w+.5);
  vec2 pY=planYard.xy;
  float hY=planYard.z;
  float dimY=1.-.5*yardShow;
  vec3 honeyY=vec3(1.,.5841,.2542);
  vec2 treeY=vec2(pY.x-(25.5+clamp(floor((pY.x-25.5)/2.5714286+.5),0.,7.)*2.5714286),
    pY.y-(pY.y>24.7?36.4:13.));
  float trunkY=length(treeY);
  vec2 coordY=pY*.5;
  vec2 tileY=vec2(0.,.5);
  if(ch==2.||ch==3.||ch==11.){
   coordY=(ch==2.?pY:pY.yx)/vec2(1.13,.56);
   tileY.y=0.;
  }else if(ch==8.||ch==13.)coordY=vec2(pY.x+pY.y,hY)*.5;
  vec2 atlasY=tileY+vec2(.0078125)+fract(coordY)*.484375;
  float grainY=texture2D(map,atlasY).r*2.;
  float kY=yardNight*(1.-.7*yardShow);
  if(ch>=1.&&ch<=6.&&hY<1.21){
   float contactY=texture2D(map,(pY-vec2(20.,0.))/40.).g;
   diffuseColor.rgb*=.13+.87*contactY;
  }
  if(ch==9.){
   float maskY=texture2D(map,vUv).a;
   if(maskY<.315)discard;
   float leafY=texture2D(map,fract(vUv*vec2(2.,3.)+.26)).b;
   diffuseColor.rgb*=(.53+.52*maskY)*(.42+1.12*leafY);
   diffuseColor.rgb*=mix(vec3(.64,.77,.67),vec3(1.32,1.09,.75),smoothstep(4.,6.6,hY));
   float uplightY=(1.-smoothstep(3.6,6.4,hY))*step(2.6,hY);
   totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.058,.049,.022)+kY*uplightY*vec3(.86,.46,.17));
  }else if(ch<0.){
   float ampY=.24;
   if(ch==-1.)ampY=.225;
   if(ch==-2.)ampY=.26*dimY;
   if(ch==-3.)ampY=mix(.15,.05,yardShow);
   if(ch==-4.)ampY=.4*(1.-.7*yardShow);
   if(ch==-5.)ampY=.29;
   totalEmissiveRadiance+=diffuseColor.rgb*(.035+yardNight*ampY);
  }else if(ch==4.){
   float closeY=mod(pY.y-15.,5.);
   float grassY=texture2D(map,vec2(.01,.51)+fract(pY*2.)*.477).r;
   diffuseColor.rgb*=.72+.44*(grainY-.83)+.66*(grassY-.43)+.064*sin(3.8*pY.x+sin(pY.y*4.2));
   diffuseColor.rgb*=.76+.24*smoothstep(0.,.4,5.-closeY);
   float edgeY=abs(pY.x-34.5)-.75;
   totalEmissiveRadiance+=honeyY*yardNight*(.016*exp(-8.*edgeY)+.012*dimY*exp(-8.*(5.-closeY)));
  }else if(ch==2.||ch==3.||ch==11.){
   float alongY=coordY.x;
   float transverseY=coordY.y*4.;
   float gapY=min(fract(transverseY),1.-fract(transverseY));
   float aaY=min(.26,fwidth(transverseY));
   float jointY=smoothstep(0.,.046+aaY,gapY);
   diffuseColor.rgb*=mix(grainY*.84+.16,.95,smoothstep(.17,.58,aaY));
   diffuseColor.rgb*=mix(.76+.24*jointY,1.,smoothstep(.04,.22,aaY));
   if(ch==11.)diffuseColor.rgb*=.88+.12*smoothstep(.01,.066,fract(pY.y*10.));
   float laneY=min(abs(pY.x-22.58),min(abs(pY.x-23.94),min(abs(pY.x-45.06),abs(pY.x-46.94))));
   float footY=step(hY,.06)*exp(-7.*laneY);
   totalEmissiveRadiance+=honeyY*yardNight*dimY*.12*footY;
  }else if(ch==1.||ch==6.||ch==8.){
   vec2 tY=pY/vec2(1.2,.6);
   if(ch==6.)tY=pY/1.2;
   if(ch==8.)tY=vec2(pY.x+pY.y,hY)/vec2(1.5,.75);
   if(ch!=6.)tY.x+=.5*mod(floor(tY.y),2.);
   vec2 ddY=min(fract(tY),1.-fract(tY));
   vec2 epsY=max(.003*vec2(1.),fwidth(tY));
   vec2 jointY=1.-smoothstep(vec2(0.),.006+epsY,ddY);
   float jY=max(jointY.x,jointY.y);
   float sampleY=texture2D(map,vec2(.01,.51)+fract(floor(tY)*.2181)*.477).r;
   diffuseColor.rgb*=.98+.25*(grainY-1.)+.48*(sampleY-.5)-jY*(ch==6.?.14:.16);
   if(ch==6.)totalEmissiveRadiance+=honeyY*yardNight*.061*dimY;
   if(ch==1.||ch==6.){
    float shadeY=1.-.21*exp(-.52*trunkY*trunkY);
    diffuseColor.rgb*=shadeY;
    totalEmissiveRadiance+=honeyY*kY*.051*exp(-1.35*trunkY);
   }
  }else if(ch==5.){
   diffuseColor.rgb*=1.+.43*smoothstep(.16,.22,fract(pY.y*20.));
  }else if(ch==7.){
   float dotY=length(fract(pY/.03)-.5);
   diffuseColor.rgb*=.89+.11*smoothstep(.12,.18,dotY);
   totalEmissiveRadiance+=honeyY*.11*yardNight*dimY;
  }else if(ch==10.){
   diffuseColor.rgb*=.89+.14*grainY+.046*sin(pY.x*120.);
  }else if(ch==12.){
   mat2 rotY=mat2(.707,-.707,.707,.707);
   vec2 k=fract(rotY*pY/.03);
   diffuseColor.rgb*=.7+.3*step(.1,min(k.x,k.y));
  }else if(ch==13.){
   float facingY=.54+.39*clamp(treeY.y*6.,-.9,1.);
   totalEmissiveRadiance+=honeyY*kY*facingY*.53*exp(-.6*max(0.,hY-.6));
  }
 `
 floors();bridges()
 const screen=outdoorScreen()
 podium();lawn();gardens();gallery();liftHead();safety()
 const structure=finish()
 C.yardViews={screen,structure,group,navBlocks:blocks,seats,plan:ROOF4,update:C.yardLight}
 return C.yardViews
}
