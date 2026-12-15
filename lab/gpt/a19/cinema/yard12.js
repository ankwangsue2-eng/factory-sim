// 4F • 노을 언덕. PLAN metres, north-positive y. Heights are relative to the slab.
// Geometry lives in one indexed opaque draw. Coarse and close index ranges share
// all structural vertices. Only S-OUT has its own continuously changing material.
function yard12(C,opts={}){
 const T=C.THREE,p=opts.plan||PLAN,h0=p.roof,group=C.layer('roof')
 const ROOF4={
  screenWidth:[5.95,5.67,5.60,5.67,5.95],screenU:[0,.2063,.4029,.5971,.7937,1],
  // R19.5 A04. Five matching stations and three returns on the longer east walk.
  trees:[...[16.4,19.4,22.4,25.4,28.4,31.4,34.4,37.4].map(y=>[47.875,y]),
    ...[19.4,22.4,25.4,28.4,31.4].map(y=>[23.25,y])],
  lawn:[25.5,43.5,15,35],ramp:[43.5,45,15,33],aisle:[33.75,35.25],
  colonnade:{posts:[51,59],bays:[15,19,23,27,31,35,39,43,47,51,55],
   drains:[24,46],top:20.6-h0,strip:[53.5,56.5]},
  landing:[41,43.5,33,35],gallery:p.gallery,ports:p.ports,lightSlot:p.alley
 }
 const TAU=Math.PI*2,{cos,sin,abs,sqrt,atan2,hypot}=Math
 let seed=99281
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const seats=C.yardSeats=[],blocks=C.yardBlocks=[],metrics=C.yardMetrics={
  base:h0,trees:0,treePlanters:0,tiers:0,steps:0,backSteps:0,beanbags:0,mats:0,
  grass:0,wheelchairs:0,companions:0,stageBenches:0,gardenBenches:0,
  northTrees:0,westTrees:0,eastTrees:0,frontBeds:0,frontChairs:0,uplights:0,longBeams:0,crossBeams:0,pendants:0,
  galleryColumns:0,galleryBenches:0,galleryPots:0,bridges:0,doors:0,bollards:0,
  screenPanels:0,stage:0,stageLift:0,flowerBeds:0
 }
 function block(x,r,y,t,kind){blocks.push({x,r,y,t,kind})}
 function seat(x,y,z,type,yaw=Math.PI){
  seats.push({x,y,h:h0+z,yaw,type,floor:4})
 }
 const pos=[],color=[],props=[],uv=[],shared=[],near=[],far=[],shadows=[],treeRanges=[]
 const bedRanges=[],seatRanges=[]
 let list=shared,galleryRange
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
  gPost=mat('#5B4A36',.4,metal,1),gFrame=mat('#4E4033',.4,metal,1),
  gTerrazzo=mat('#B3A38A',.45,0,.5,6),brass=mat('#B89B6A',.5,0,.3),
  leaf=mat('#4F7A3A',1,0,0,9),sunleaf=mat('#6E9A4E',1,0,0,9),
  hedge=mat('#4E6B3A',1,0,0,9),stems=mat('#A7A266',1,0,0),bark=mat('#5B4A3C',1,0,0,13),
  bloom=[mat('#F2EEE4',1,0,0),mat('#9C8FB8',1,0,0)],
  bags=[mat('#1F2A44',.95,0,0,10),mat('#2F4A3A',.95,0,0,10)],
  blue=mat('#1F5AA6',.75,0,.2),stepGlow=mat('#FFC98A',.5,0,0,-1),
  strip=mat('#FFC98A',.5,0,0,-2),under=mat('#FFC98A',.5,0,0,-3),
  treeLight=mat('#FFC98A',.5,0,0,-4),doorLight=mat('#FFC98A',.5,0,0,-5),
  gLight=mat('#FFC98A',.5,0,0,-6)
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
  top(24,25.5,12.5,37.4,.012,path)
  for(const [a,b] of [[12.5,18.7],[32.1,37.4]])top(22.5,24,a,b,.012,path)
  top(22.5,50,10.5,12.5,.012,teak)
  top(33.75,35.25,12.5,15,.012,path)
  top(45,47,12.5,37.4,.012,path)
  for(const x of [24.04,25.43,45.06,46.94])top(x,x+.025,12.5,37.35,.016,strip)
  for(const [a,b] of [[24,25.5],[45,47]])top(a,b,37.35,37.4,.016,brass)
  for(const y of [10.52,12.45])top(29,50,y,y+.025,.017,strip)
  // Two offset rows leave all three landings clear, and all fixtures face down.
  for(const [x,ys] of [[22.65,[13.4,20.43,23.45,26.43,29.47,36.4]],[23.84,[14.4,21.15,24.3,27.44,30.44,36.95]]]){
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
   C.portal195('roof-'+i,x,y,h0,w,Math.PI/2,2.50,.105*dir)
   slab(x-.13,x+.13,a-.1,b+.1,2.5,2.64,bronze,bronze,true)
   wall(x+dir*.134,a,x+dir*.134,b,2.51,2.532,doorLight)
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
  const start=pos.length/3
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
  seatRanges.push([start,pos.length/3])
 }
 function podium(){
  const deck=.6
  slab(30,50,6,9.05,.004,deck,limestone,stage)
  slab(30,48.36,9.05,9.54,.004,deck,limestone,stage)
  for(let i=0;i<3;i++){
   const t=10.5-.32*i,H=.2*(i+1)
   slab(30,48.36,t-.32,t,.004,H,limestone,stage)
   wall(30,t+.004,48.36,t+.004,H-.047,H-.026,stepGlow)
  }
  slab(48.36,49.97,9.05,10.49,.008,.59,dark,checker)
  for(let X of [48.39,49.94])beam(X,9.07,X,10.45,.59,.63,.045,bronze)
  metrics.stageLift++;metrics.stage++
  // The front row is on the +0.60 m deck, not the +0.004 m terrace.
  // Use the same datum for deck and legs, away from the tall screen return.
  for(let x of [33.6,40,46.4]){bench(x,8.4,deck,2.6,.5,stage);metrics.stageBenches++}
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
 function party(x,r,y,z,num,i){
  // Keep a clear 1.5 m central route, and the last two east rows open
  // beside the ramp. Seating and collision data never depend on render LOD.
  const n=6,d=(r-x)/n,slots=[]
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
   else{
    seat(X,Y,z,'잔디',Math.PI+a);metrics.grass++
   }
  }
  // 138 positions on the grass (100 beanbags) + 102 on the sitting edges.
  // The two top ledges are slightly looser beside the accessible landing.
  const ledge=i>=6?12:13
  for(let j=0;j<ledge;j++){
   seat(x+(j+.5)*(r-x)/ledge,y+.24,z,'잔디 턱');metrics.grass++
  }
 }
 function lawn(){
  const [x,r]=ROOF4.aisle
  for(let i=0;i<4;i++){
   const y=15+5*i,z=.3*(i+1)
   metrics.tiers++
   for(const [k,[u,v]] of [[ROOF4.lawn[0],x],[r,ROOF4.lawn[1]]].entries()){
    const slot=i*2+k
    top(u,v,y+.45,y+5,z,grass,[1.13,1.08,.83,.88])
    top(u,v,y,y+.45,z,teak)
    wall(u,y,v,y,z-.3,z-.09,teak,.82)
    wall(u,y,v,y,z-.09,z-.035,recess)
    wall(u,y-.004,v,y-.004,z-.059,z-.04,under)
    wall(u,y-.01,v,y-.01,z-.035,z,teak)
    wall(u,y+5,u,y,0,z,limestone);wall(v,y,v,y+5,0,z,limestone)
    if(i===3)wall(v,y+5,u,y+5,0,z,limestone)
    party(u,v,y,z,[11,9,15,13,16,14,13,9][slot],slot)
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
  twig(33.74,35,2.05,25.5,35,2.05,.025,.025,bronze)
  for(let j=0;j<8;j++)for(let X of [25.5+8.24*j/7,45-9.74*j/7])twig(X,35,1.2,X,35,2.05,.02,.02,bronze)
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
  metrics.capacity=metrics.beanbags+metrics.grass
  metrics.area=(ROOF4.lawn[1]-ROOF4.lawn[0])*(ROOF4.lawn[3]-ROOF4.lawn[2])
 }
 function zelkova(x,y,index){
  const west=x===23.25,size=.7,start=pos.length/3
  shadows.push([x,y,1.38,1.39,.95],[x-1.38,y+1.45,2.2,2.1,.36])
  // Both walks have the same 1.4 m circular planter. The full 2 m timber path is clear.
  const outline=(z,r)=>ring(x,y,z,r,12)
  const a=outline(.536,size),b=outline(.6,size),c=outline(.6,size-.30)
  belt(outline(.004,size*.97),a,pot,[.58,.58,1,1])
  belt(a,b,walnut);belt(b,c,walnut);belt(c,outline(.551,size-.30),walnut,.67)
  polygon(outline(.551,size-.30),earth)
  block(x-size,x+size,y-size,y+size,'느티나무 화분')
  polygon(ring(x,y+.217,.566,.088,10),dark)
  polygon(ring(x,y+.217,.568,.067,10),treeLight)
  metrics.treePlanters++;metrics.trees++;metrics.uplights++
  if(west)metrics.westTrees++;else metrics.eastTrees++
  const baseZ=2.81+rand()*.42,dx=(rand()-.5)*.19
  twig(x,y,.544,x+dx,y,baseZ,.125,.076,bark,8)
  const f0=rand()*TAU,height=6+rand(),span=.96+rand()*.15
  const crown=pos.length
  for(let i=0;i<5;i++){
   const f=f0+i*2.4,xx=x+dx+cos(f)*span*.51,yy=y+sin(f)*.52,zz=baseZ+.65+.43*rand()
   const u=x+cos(f)*span,v=y+sin(f)*span
   const Z=Math.min(height-.68,zz+1.04+rand()*.57)
   twig(x+dx,y,baseZ-.33+i*.069,xx,yy,zz,.049,.026,bark,4)
   twig(xx,yy,zz,u,v,Z,.027,.013,bark,3)
   const m=(index+i)%3===0?sunleaf:leaf,K=span*(.95+rand()*.18)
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
  spray(x+dx,y,height-.8,span*1.15,.4,.8,f0,leaf)
  spray(x,y,height-.68,span,.52,.68,f0+1.57,sunleaf)
  spray(x,y,height-.5,span,.95,.31,f0,leaf)
  // Bound even the transparent parts of each opaque alpha-tested leaf
  // spray to Ø4.5 m, so a conservative seating sightline test is possible.
  for(let j=crown;j<pos.length;j+=3){
   const X=pos[j]-x,Y=pos[j+2]+y,L=Math.max(1,hypot(X,Y)/2.25)
   pos[j]=x+X/L;pos[j+2]=-y+Y/L;pos[j+1]=Math.min(pos[j+1],h0+height)
  }
  treeRanges.push([start,pos.length/3])
 }
 function grassTuft(x,y,z,sz,n){
  for(let j=0;j<n;j++){
   const f=rand()*TAU,r=(.1+.78*rand())*sz,h=sz*(.74+.61*rand())
   const dx=cos(f)*r,dy=sin(f)*r
   polygon([[x+.04*sin(f),y-.04*cos(f),z],[x-.04*sin(f),y+.04*cos(f),z],[x+dx,y+dy,z+h]],stems,[.53,.6,1.36])
  }
 }
 function bed(poly,n){
  // R14. The four outside corners are surveyed against the *back* edge
  // of the screen's folded sill. Use real mitres, not overlapping boxes.
  const start=pos.length/3
  const inset=poly.map(([x,y],i)=>{
   const normal=(a,b)=>{
    const u=b[0]-a[0],v=b[1]-a[1],d=hypot(u,v)
    return [-v/d,u/d]
   }
   const a=normal(poly[(i+3)%4],poly[i]),b=normal(poly[i],poly[(i+1)%4])
   const k=.16/(1+a[0]*b[0]+a[1]*b[1])
   return [x+(a[0]+b[0])*k,y+(a[1]+b[1])*k]
  })
  const edge=poly.map(a=>[...a,.465]),inner=inset.map(a=>[...a,.465]),rim=inset.map(a=>[...a,.45])
  polygon(rim,earth);belt(poly.map(a=>[...a,.004]),edge,limestone)
  belt(edge,inner,limestone);belt(inner,rim,limestone,.84)
  const leaves=pos.length/3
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
  // Constrain whole leaf sprays and flower petals, including coarse LOD.
  // Keep the same random sequence so the trees remain identical to R13.
  const [[l,s],[r,t],[,v],[,u]]=poly
  for(let i=leaves*3;i<pos.length;i+=3){
   const a=pos[i]=Math.min(r-.04,Math.max(l+.04,pos[i])),f=(a-l)/(r-l)
   pos[i+2]=-Math.max(s+(t-s)*f+.055,Math.min(u+(v-u)*f-.04,-pos[i+2]))
  }
  bedRanges.push([start,pos.length/3])
  metrics.flowerBeds++
  block(Math.min(...poly.map(q=>q[0])),Math.max(...poly.map(q=>q[0])),
    Math.min(...poly.map(q=>q[1])),Math.max(...poly.map(q=>q[1])),'화단')
 }
 function gardens(){
  bed([[25.15,11.10],[28.90,8.13],[28.90,11.48],[25.15,11.58]],31)
  bed([[50.45,7.68],[53.55,10.06],[53.55,11.55],[50.45,11.12]],19)
  for(let x of [25.12,27.68,51.09,53.02]){
   bench(x,12.16,x<50?.012:.004,1.8,.45,cutStone);metrics.gardenBenches++
  }
  ROOF4.trees.forEach(([x,y],index)=>zelkova(x,y,index))
  // Clear 1.825 m cross route behind the railing. No objects at the centre steps.
  const chairs=window.__front195==='chairs'||new URLSearchParams(window.location?.search||'').get('front')==='chairs'
  ROOF4.frontOption=chairs?'chairs':'flowers'
  for(const x of [28.18,31.135,37.86,40.81]){
   const y=35.35
   if(chairs){
    // Three separate seats per bay. Backs to the safety rail, feet on the landing.
    for(const dx of [-.66,0,.66]){
     const X=x+dx,start=pos.length/3
     slab(X-.266,X+.266,y-.207,y+.216,.399,.452,walnut)
     for(const s of [-1,1]){
      const a=X+s*.192
      slab(a-.025,a+.025,y-.186,y+.184,.005,.399,bronze)
      wall(a-.021,y-.198,a+.021,y-.198,.452,.762,bronze)
     }
     slab(X-.267,X+.267,y-.223,y-.188,.556,.806,teak)
     detail(()=>{for(const k of [-1,0,1])top(X-.247,X+.247,y+k*.10-.004,y+k*.10+.004,.457,recess)})
     shadows.push([X,y,.51,.49,.65])
     block(X-.267,X+.267,y-.223,y+.216,'마당 휴게 의자')
     seat(X,y,.452,'마당 휴게 의자',0)
     seatRanges.push([start,pos.length/3]);metrics.frontChairs++
    }
    continue
   }
   const a=x-1.128,b=x+1.128,lo=y-.225,hi=y+.225
   shadows.push([x,y,1.42,.46,.68])
   slab(a,b,lo,hi,.004,.239,pot,cutStone)
   top(a+.046,b-.046,lo+.041,hi-.041,.247,earth)
   block(a,b,lo,hi,'낮은 꽃 화단')
   const zero=pos.length/3
   for(let j=0;j<15;j++){
    const X=x+(j-7)*.14,Y=y+.054*sin(j*7.56+x),Z=.41+.089*cos(X*15+Y)
    const m=(j%4===1?bloom[1]:bloom[0])
    // Leaf masses in the low range, separate flowers and stems at close range.
    const c=j%2?leaf:hedge
    polygon([[X-.095,Y-.107,.25],[X+.104,Y-.109,.253],[X+.084,Y,.393],[X-.085,Y,.368]],c,[.53,.55,1,.9])
    polygon([[X-.085,Y,.368],[X+.084,Y,.393],[X+.09,Y+.107,.253],[X-.103,Y+.126,.251]],j%2?hedge:sunleaf,1)
    polygon(ring(X,Y,Z+.031,.05,5),m)
    detail(()=>{
     for(let k=-1;k<=1;k++){
      const dx=X+k*.046,dy=Y+k*.068,dz=Z+.014*cos(j+k)
      polygon([[dx-.014,dy+.004,.274],[dx+.015,dy,.274],[dx+.013,dy+.01,dz+.032],[dx-.013,dy+.01,dz+.032]],leaf)
      polygon(ring(dx,dy,dz+.044,.031,5),m)
      for(let h=0;h<3;h++){
       const w=h*2.094+j
       polygon([[dx,dy,dz+.019],[dx+.052*cos(w),dy+.052*sin(w),dz+.054],[dx+.044*cos(w+1.42),dy+.044*sin(w+1.42),dz+.058]],m)
      }
     }
    })
   }
   bedRanges.push([zero,pos.length/3])
   metrics.flowerBeds++;metrics.frontBeds++
  }
 }
 function gallery(){
  const [x,X,y,Y]=ROOF4.gallery,{posts,bays,strip:[l,r],top:H,drains}=ROOF4.colonnade
  const floor=.021
  top(x,l,y,Y,floor,terrazzo);top(l,r,y,Y,floor,gTerrazzo);top(r,X,y,Y,floor,terrazzo)
  for(const u of [l,r])top(u-.014,u+.014,y,Y,floor+.003,brass)
  // Clear laminated roof per the 23:15 approval. No solid glass surrogate
  // and no additional transparent draw. The trim encloses the open bays.
  const frameStart=pos.length/3
  for(const a of posts){
   beam(a,y+.06,a,Y-.06,H-.25,H,.12,gFrame,true);metrics.longBeams++
   for(const b of bays){
    twig(a,b,floor,a,b,H-.25,.1,.1,gPost,10)
    shadows.push([a,b,.47,.47,.85])
    block(a-.1,a+.1,b-.1,b+.1,'회랑 기둥')
    detail(()=>{
     potForm(a,b,.022,.139,.134,.116,gPost,10)
     slab(a-.12,a+.12,b-.12,b+.12,H-.31,H-.25,gPost)
     twig(a,b,H-.357,a,b,H-.31,.106,.117,gPost,8)
    })
    metrics.galleryColumns++
   }
  }
  for(const b of bays){
   // Recess the top 3 mm into the long rail to avoid coplanar flicker.
   beam(x+.06,b,X-.25,b,H-.203,H-.003,.1,gFrame,true)
   beam(54.56,b,55.44,b,H-.244,H-.203,.142,gLight,true)
   metrics.crossBeams++;metrics.pendants++
  }
  for(const b of [y+.03,Y-.03])beam(x,b,X,b,H-.15,H,.06,gFrame,true)
  beam(x+.03,y+.06,x+.03,Y-.06,H-.15,H,.06,gFrame,true)
  // East eave is a U-section gutter. Its two concealed outlets jog inside
  // the wall, clear of doors ④ and ⑤ below the head.
  beam(X-.125,y+.06,X-.125,Y-.06,H-.15,H-.125,.25,gFrame,true)
  for(const a of [X-.235,X-.015])beam(a,y+.06,a,Y-.06,H-.125,H,.03,gFrame,true)
  for(const b of drains){
   beam(X-.125,b,60,b,H-.222,H-.15,.093,gFrame,true)
   polygon(ring(X-.125,b,H-.123,.052,10),recess)
  }
  galleryRange=[frameStart,pos.length/3]
  C.gallerySeats13=[]
  for(let [u,v] of [[51.82,18],[58.15,21],[51.82,27],[58.15,31.1],[51.82,34],[58.15,38],[51.82,48],[58.15,52]]){
   bench(u,v,.024,2.4,.5,walnut,true);metrics.galleryBenches++
   C.gallerySeats13.push({x:u,y:v,h:h0+.474,type:'회랑 벤치',heading:u<55?0:Math.PI,floor:4})
  }
  for(let [u,v] of [[51.9,16.1],[58.1,19.2],[51.9,25],[58.1,29.2],[51.9,32],[58.1,36],[58.1,40],[51.9,46],[58.1,50],[51.9,54]]){
   potForm(u,v,.021,.471,.24,.3,pot)
   polygon(ring(u,v,.473,.26,8),earth);grassTuft(u,v,.472,.62,14)
   detail(()=>grassTuft(u,v,.477,.71,31));metrics.galleryPots++
   block(u-.3,u+.3,v-.3,v+.3,'회랑 화분')
   shadows.push([u,v,.64,.64,.88])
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
  // A 02·03·05. The west side of the bridges is an open light well.
  // Use the indoor face of the department wall, clear of BOTH moving leaves.
  for(const [x,y,w] of p.ports)F.exit(x+(x<40?.18:-.18),y,h0+2.76,x<40?'E':'W')
  const mounts195=[["02w1","ABC",19.728,50.1,"W"],["02w2","ABC",19.728,29.45,"W"],["02w3","ABC",19.728,21.1,"W"],["02e1","ABC",59.985,48.5,"W"],["02e2","ABC",59.985,21.65,"W"],["03w","cab",19.728,23.85,"W"],["03x","ABC",30.05,39.894,"S"],["03e1","cab",59.985,33.42,"W"],["03e2","cab",59.985,16.45,"W"],["05a","ABC",39.05,39.894,"S"],["05l","ABC",25.81,7.364,"N"],["05r","ABC",54.19,7.364,"N"]]
  for(const [id,k,x,y,f] of mounts195){
   const cab=k==='cab',w=cab?.41:.208
   if(f==='W'||f==='E'){
    // Backplate overlaps the existing 253 mm curved return by 5–8 mm.
    const n=f==='W'?1:-1
    slab(Math.min(x,x+.022*n),Math.max(x,x+.022*n),y-w,y+w,.135,cab?1.89:1.605,course)
   }else if(f==='S'){
    // Attach to fixed cafe mullions at x=22.55+1.50*n, not sliding glass.
    slab(x-w,x+w,y,39.975,.025,2.574,bronze)
   }else{
    // Extend only the two side posts to the paving. Keep the whole display clear.
    slab(x-.21,x+.21,7.023,7.364,.004,.60,dark)
    slab(x-.203,x+.203,7.315,7.364,.596,1.60,dark)
   }
   if(cab)F.cab(x,y,h0,f)
   else F.ext(x,y,h0,f)
   if(f!=='N' && x>50 && x<60)block(x-.116,x,y-w,y+w,'회랑 벽 소화전')
  }
  // Existing detector and the two low route signs follow the outside jambs.
  slab(25.705,25.915,7.32,7.49,3.32,3.375,dark)
  F.alarm(25.81,7.425,h0+3.32)
  for(const [x,y,f] of [[20.04,22,'E'],[20.04,31,'E'],[59.78,18,'W'],[59.78,40,'W'],[59.78,53,'W'],
      [25.81,7.369,'N'],[54.19,7.369,'N']]){
   if(f==='N')slab(x-.19,x+.19,y-.023,y-.004,.175,.345,dark)
   else if(f==='W')slab(x+.007,60,y-.19,y+.19,.255,.385,dark)
   else slab(20,x-.007,y-.19,y+.19,.255,.385,dark)
   F.guide(x,y,h0+(f==='N'?.261:.32),f)
  }
  // Keep all 42 original heads and 6 emergency lights on real members
  // with the opaque ceiling removed. Leave the warm luminaires clear.
  for(const [i,y] of ROOF4.colonnade.bays.entries()){
   const edge=i===0||i===10
   F.head(edge?50.5:51,y-.04,edge?58.4:55,y+.04,h0+3.397)
   if(!edge)F.head(55,y-.04,59,y+.04,h0+3.397)
   if(i%2===0)F.em(57.55,y,h0+3.397)
  }
  metrics.fire={extinguishers:9,hydrants:3,exitSigns:5,emergencyLights:6}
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
  // The unused green channel contains the contact field for the full yard.
  // Bake from actual bag and planter positions, never from a camera image.
  for(let i=1;i<d.length;i+=4)d[i]=255
  for(const [x,y,w,h,k] of shadows){
   const xx=6.4*(x-20),yy=4.5*y,a=w*6.4,b=h*4.5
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
  material.customProgramCacheKey=()=> 'roof13-pbr-1'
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
  mesh.userData.roof13={treeRanges,galleryRange,bedRanges,seatRanges}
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
  vec2 treeY=vec2(pY.x-47.875,pY.y-(16.4+clamp(floor((pY.y-16.4)/3.+.5),0.,7.)*3.));
  vec2 westY=vec2(pY.x-23.25,pY.y-(19.4+clamp(floor((pY.y-19.4)/3.+.5),0.,4.)*3.));
  if(dot(westY,westY)<dot(treeY,treeY))treeY=westY;
  float trunkY=length(treeY);
  vec2 coordY=pY*.5;
  vec2 tileY=vec2(0.,.5);
  if(ch==2.||ch==3.||ch==11.){
   coordY=(ch==2.?pY:pY.yx)/vec2(1.13,.56);
   tileY.y=0.;
  }else if(ch==8.||ch==13.)coordY=vec2(pY.x+pY.y,hY)*.5;
  vec2 atlasY=tileY+vec2(.0078125)+fract(coordY)*.484375;
  float grainY=texture2D(map,atlasY).r*2.;
  float kY=yardNight*(1.-.7*yardShow); vec2 dd193=fwidth(pY);
  if(ch>=1.&&ch<=6.&&hY<1.21){
   float contactY=texture2D(map,(pY-vec2(20.,0.))*vec2(6.4,4.5)/256.).g;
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
   if(ch==-6.)ampY=1.28*dimY;
   totalEmissiveRadiance+=diffuseColor.rgb*(.035+yardNight*ampY);
  }else if(ch==4.){
   float closeY=mod(pY.y-15.,5.);
   float grassY=texture2D(map,vec2(.01,.51)+fract(pY*2.)*.477).r;
   vec3 darkGrassY=vec3(.642,.683,.669);
   vec3 fairGrassY=vec3(1.502,1.336,1.523);
   float turfY=.42+1.27*(grainY-1.)+2.14*(grassY-.5)+.057*sin(3.8*pY.x+sin(pY.y*4.2));
   diffuseColor.rgb*=mix(darkGrassY,fairGrassY,clamp(turfY,.04,.96));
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
   if(ch==11.)diffuseColor.rgb*=.88+.12*mix(smoothstep(.01,.066,fract(pY.y*10.)),.962,smoothstep(.004,.035,dd193.y));
   float laneY=min(abs(pY.x-24.05),min(abs(pY.x-25.44),min(abs(pY.x-45.06),abs(pY.x-46.94))));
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
   if(ch==6.&&pY.x>=50.5&&pY.y>=14.&&pY.y<=56.){
    vec2 alongY=vec2(pY.x-55.,pY.y-15.);
    alongY.y-=clamp(floor(.25*alongY.y+.5),0.,10.)*4.;
    // A compact warm pool below each night fitting. The two long rails
    // and eleven beams cast soft offset shadows from the main sun.
    vec2 projY=vec2(pY.x+1.91,pY.y-1.65);
    float dRailY=abs(abs(projY.x-55.)-4.);
    float dBayY=abs(mod(projY.y-13.,4.)-2.);
    float inRoofY=step(14.,projY.y)*step(projY.y,56.)*step(projY.x,59.5);
    float fogY=.137+fwidth(pY.y)*.75;
    float shadowY=1.-smoothstep(.015,fogY,min(dRailY,dBayY));
    diffuseColor.rgb*=.9-.22*inRoofY*shadowY*(1.-yardNight);
    totalEmissiveRadiance+=honeyY*yardNight*dimY*(.026+.174*exp(-.42*dot(alongY,alongY)));
   }else if(ch==6.)totalEmissiveRadiance+=honeyY*yardNight*.061*dimY;
   if(ch==1.||ch==6.){
    float shadeY=1.-.21*exp(-.52*trunkY*trunkY);
    diffuseColor.rgb*=shadeY;
    totalEmissiveRadiance+=honeyY*kY*.051*exp(-1.35*trunkY);
   }
  }else if(ch==0.&&pY.x>50.5&&pY.y>=14.&&pY.y<=56.&&hY>3.3){
   float dY=max(0.,abs(pY.x-55.)-.42);
   totalEmissiveRadiance+=honeyY*yardNight*dimY*.65*exp(-5.*dY-3.*(hY-3.3));
  }else if(ch==10.){
   diffuseColor.rgb*=.89+.14*grainY+.046*(1.-smoothstep(.009,.026,dd193.x))*sin(pY.x*120.);
  }else if(ch==12.){
   mat2 rotY=mat2(.707,-.707,.707,.707);
   vec2 k=fract(rotY*pY/.03);
   diffuseColor.rgb*=.7+.3*mix(step(.1,min(k.x,k.y)),.81,smoothstep(.002,.014,max(dd193.x,dd193.y)));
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
