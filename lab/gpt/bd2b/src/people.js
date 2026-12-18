// The batch key includes the phase and wardrobe, while the dye is an instance attribute.
let figures=[],poses=new Map(),actors=[],traffic=[],tread,shadeBatch;
function poseGeometry(phase,style,lod,person){
 if(lod===2){ // Fewer than twelve screen pixels per metre.
  let save=g;g=new Batch("walker")
  const f=frame([0,0,0]),s=phase>=0?sin(phase*TAU/16):0,gray=person.role.includes('할')
  f.box(0,0,1.087,.358,.216,.487,0xf2f0e7,20)
  for(let j of [-1,1]){
   let y=s*j*.223
   pipe(f(.087*j,0,.849),f(.086*j,y,.069),.087,0x363c49,4,.056,false)
   let first=g.N;pipe(f(.183*j,0,1.281),f(.218*j,-y,.848),.074,0xede6df,4,.042,false)
   for(let k=first;k<g.N;k++)g.vertices[12*k+11]=20
  }
  f.rod(0,0,1.321,1.542,.096,0xe1ac89,5)
  f.rod(0,-.026,1.484,1.605,.116,gray?0x999793:0x392723,6)
  let z=g.geom();g=save;return z
 }
 lod=lod===3?3:1;
 const id=person.profile,old=person.role==='할머니'||person.role==='할아버지',woman=['여자','할머니'].includes(person.role),man=['남자','할아버지'].includes(person.role)
 const hair=old?(id%2?0x686463:0x8f9090):[0x2b2321,0x392524,0x28201e,0x473127][id%4],shape=person.hair
 const glasses=old||[11,13,20].includes(id);

 const rig=figures[1]||(figures[1]=originalFigure.makePerson(1)),data=rig.userData;
 const walk=phase>=0,child=style>=4,sit=style===3,bend=style===6,air=style===5,uniform=style===2,long=woman,far=lod===3;
 const joints=data.update(walk?'walk':'idle',walk?phase/16*1.14:.11*style),H=joints.hips.clone(),P=v=>[v.x*.001,-v.z*.001,v.y*.001],D=(x,y,z)=>P(V(x,y,z));
 let face=data.head,upper=data.upper;
 if(sit||bend){H.y=sit?85:428;upper.position.copy(H);upper.rotation.x=sit?.15:.72}
 if(air)upper.rotation.z=-.135;
 if(old){upper.rotation.x+=.102;face.rotation.x-=.066}
 face.rotation.y+=(id%5-2)*.099
 if(sit)face.rotation.y+=id%2?-.135:.09
 let W=(x,y,z)=>P(V(x,y,z).applyQuaternion(upper.quaternion).add(H));
 rig.updateMatrixWorld(true);
 const pants=child?[0x394e59,0x42404e,0x315173,0x854434][id%4]:sit?old?0x4c3a50:0x433d41:uniform?0x2a3542:long?0x563e33:0x48484a,skin=[0xe3b38b,0xf1bf92,0xdeb08b,0xe8b584][id%4],sole=child||uniform?0xe9e5d9:0x342f2e;
 const n=far?5:9,sk=child?1.185+.025*(id%4):old?1.114:man?1.047:1.032;
 g=new Batch('fig');
 function dye(fn){let s=g.N;fn();for(let i=s;i<g.N;i++)g.vertices[i*12+11]=20}
 function ball(a,r,c){let b=at(a,a[2]-r*.75),z=at(a,a[2]+r*.83);pipe(b,a,r*.66,c,n,r,false);pipe(a,z,r,c,n,r*.57)}
 function knit(rows,col){
  let N=far?6:12,arr=rows.map(([z,x,d,o=0])=>Array.from({length:N},(_,i)=>W(x*cos(i*TAU/N),z,o-d*sin(i*TAU/N))));
  for(let i=0;i+1<rows.length;i++)for(let j=0;j<N;j++){let a=arr[i],b=arr[i+1],k=(j+1)%N;g.emit([a[j],a[k],b[k],b[j]],col)}
  g.emit(arr.at(-1),col);g.emit(arr[0].reverse(),col)
 }
 if(long&&!sit)knit([[-384,219,166,8],[-200,190,133],[45,148,114]],pants);
 else knit([[-67,146,106],[30,155,104]],pants)
 dye(()=>knit([[-20,169,119,-9],[65,183,128,-9],[181,158,119,-7],[343,181,122,-10],[395,182,102,-24],[439,85,72,-19]],0xf3f1ed))
 pipe(W(0,394,0),W(0,559,0),.056,skin,n)
 knit([[421,97,77,-11],[458,69,61,-10]],uniform?ivory:child?0xe1d9c2:0xddd2bc)
 if(!far){
  if(child)for(let z of [[74,173,268],[177],[98,148],[285,327],[124,282]][id%5])knit([[z,z<100?188:181,132,-8],[z+23+(id%3)*10,z<100?187:181,133,-8]],ivory);
  else {
   for(let s of [-1,1])g.emit([W(0,290,129),W(123*s,390,71),W(54*s,437,60)],uniform?ivory:0xdbc7af)
   for(let i=0;i<4;i++)ball(W(0,64+i*68,119),.009,0xc99b68)
  }
  if(uniform||style===7){box(W(0,211,-176),.314,.159,.396,0x522e23);box(W(0,178,-267),.267,.05,.197,wood);for(let s of [-1,1])pipe(W(s*108,393,-216),W(s*118,406,76),.02,wood,6)}
  if(old){knit([[377,168,145,-13],[406,153,104,-18],[452,91,86,-11]],woman?0x823933:0xac9369)}
  if(long&&!sit){box(W(-251,46,63),.118,.247,.204,wood);for(let s of [-1,1])pipe(W(-250,145,69+s*78),W(-228,229,63),.011,0x593722,5)}
 }
 for(let j=0;j<2;j++){
  let s=j*2-1,A=W(79*s,-13,-4),K=P(joints.knees[j].clone().add(H)),F=D(...joints.feet[j]),R=W(s*155,369,-29),E=D(...joints.elbows[j]),M=D(...joints.wrists[j]);
  if(sit){A=D(91*s,86,2);K=D(125*s,80,356);F=D(121*s,-302,342);E=D(224*s,184,124);M=D(144*s,140,334)}
  if(air){if(j){K=D(114,542,174);F=D(112,367,-115)}E=W(379*s,275,14);M=W(567*s,400,60)}
  if(bend){A=D(83*s,426,34);K=D(181*s,449,354);F=D(183*s,95,149);E=D(221*s,477,418);M=D(164*s,261,552)}
  if(!walk&&!air&&!bend&&!sit&&style!==1){E=W(s*212,170,-46);M=W(s*216,-51,79)}
  let r=long&&!sit?.046:.077;
  pipe(A,K,r*1.15,pants,n,r);pipe(K,F,r,pants,n,r*.84)
  ball(K,r,pants)
  let fp=frame(F,walk?-.055*s:0);fp.box(0,.052,-.066,.114,.237,.054,sole);fp.box(0,.034,-.027,.11,.205,.059,child?0xdfd6ba:sole);
  dye(()=>{ball(R,.076,0xf1efec);pipe(R,E,.078,0xeceae7,n,.057);pipe(E,M,.06,0xf1efee,n,.04);ball(E,.057,0xebeae7)})
  pipe(mid(E,M,.87),M,.046,child?ivory:0x675651,n,.043);
  let end=mid(E,M,1.28);pipe(M,end,.037,skin,6,.031);ball(end,.031,skin)
 }
 if(far){let a=W(0,603,-5);ball(a,child?.139:.12,skin);ball(W(0,674,-31),child?.147:woman?.134:.122,hair);if(woman)ball(W(0,597,-101),.104,hair);if(child&&style===5)knit([[138,173,129],[176,173,129]],ivory)}
 else {
  // Bake the template's curved cheeks and swept hair without changing the UV map.
  face.children.forEach((o,i)=>{
   if(!o.isMesh||o.userData.ink)return;
   const z=o.geometry,aa=z.attributes,uv=aa.uv,isFace=!!o.material.map;
   if(isFace&&!U.faceInk.value)U.faceInk.value=o.material.map;
   if(o.geometry.type==='SphereGeometry'&&o.position.z< -40)return;
   const index=z.index?.array,mat=o.matrixWorld.clone(),a=aa.position,count=a.count,styleColor=aa.color?hair:isFace?(old?0xdabf9f:man?0xe8cca9:child?0xffe7d7:0xfff4e8):o.geometry.type==='SphereGeometry'?skin:hair;
   let A=[],N=[],L=[],indices=[],shade=[];
   for(let i=0;i<count;i++){
    let q=V().fromBufferAttribute(a,i).applyMatrix4(mat).sub(V().setFromMatrixPosition(face.matrixWorld)).multiplyScalar(sk).add(V().setFromMatrixPosition(face.matrixWorld));
    
    if(isFace){let center=V().setFromMatrixPosition(face.matrixWorld);q.x=center.x+(q.x-center.x)*(man?1.112:1+.051*(id%3-1));q.y=center.y+(q.y-center.y)*(child?.94:1+.022*(id%4-2))}
    A.push(P(q));N.push(P(V().fromBufferAttribute(aa.normal,i).transformDirection(mat)).map(v=>v*1000));L.push(uv?[uv.getX(i),uv.getY(i)]:[0,0]);shade.push(aa.color?.getX(i)*4.41||1)
   }
   for(let i=0;i<(index?index.length:count);i+=3)indices.push(index?[index[i],index[i+1],index[i+2]]:[i,i+1,i+2])
   g.emit(A,styleColor,isFace?21:0,L,shade,N,indices)
  })
  const head=(x,y,z)=>P(V(x*sk,y*sk,z*sk).applyMatrix4(face.matrixWorld))
  if(shape==='쪽머리'){
   for(let k=0;k<8;k++){let a=.785*k;ball(head(42*sin(a),55+39*cos(a),-91),.057,hair)}
   pipe(head(-87,54,-121),head(98,69,-121),.009,0x8b6946,6)
  }
  if(shape.includes('파마')||shape.includes('단발')||shape==='흰 귀밑머리'){
   let bob=shape.includes('단발')
   for(let i=-5;i<=5;i++){
    let a=.354*i;ball(head(81*sin(a),bob?21:63+14*sin(a*6),-88*cos(a)-9),bob?.053:.042,hair)
    if(bob)pipe(head(79*sin(a),84,-76*cos(a)-7),head(91*sin(a),-12,-78*cos(a)-7),.03,hair,7,.043)
    if(shape.includes('파마'))ball(head(81*sin(a),117+24*cos(a*5),-81*cos(a)),.048,hair)
   }
  }
  if(man&&shape!=='중절모'){
   for(let k=-2;k<=3;k++){
    let x=k*18;ball(head(x,145+14*cos(k*.97),53-abs(x)*.34),.041,hair)
   }
   if(id%3===0||old)for(let s of [-1,1])pipe(head(s*2,28,106),head(s*26,24,93),.006,hair,5,.003)
  }
  if(shape==='양갈래')for(let s of [-1,1]){
   pipe(head(71*s,62,-41),head(105*s,-39,-73),.039,hair,8,.027)
   ball(head(94*s,55,-51),.024,0xce653d);ball(head(108*s,-34,-79),.04,hair)
  }
  if(shape.includes('묶')||shape==='댕기'){
   pipe(head(0,65,-72),head(0,-67,-135),.051,hair,9,.036)
   ball(head(0,72,-102),.041,hair);ball(head(0,25,-103),.031,red)
  }
  if(shape.includes('모자')){
   let c=id===5?0xa73228:0x305e69
   pipe(head(0,121,0),head(0,212,0),.143,c,14,.073);box(head(0,131,98),.208,.178,.021,c)
   ball(head(0,219,0),.017,ivory)
  }
  if(shape==='중절모'){
   pipe(head(0,99,0),head(0,113,0),.179,0x584636,16)
   pipe(head(0,113,0),head(0,203,0),.128,0x80674a,12,.096)
   pipe(head(0,115,0),head(0,139,0),.131,0x3c2922,12,.122)
  }
  if(glasses){
   for(let s of [-1,1]){
    let ring=j=>head(34*s+26*cos(j*PI/6),71+22*sin(j*PI/6),112)
    for(let j=0;j<12;j++)pipe(ring(j),ring(j+1),.0036,0x413333,4,.0036,false)
    pipe(head(61*s,73,112),head(79*s,54,-4),.004,dk,5)
   }
   pipe(head(-8,76,111),head(8,76,111),.005,dk,4)
  }
 }
 return g.geom()
}
function drawPerson(a,x,y,h,dir,phase){
 const L=innerWidth/view[5],lod=L<12?2:touchScreen&&L<45?3:1;
 if(phase>=0)phase-=phase%(lod===2?4:2);
 let style=a.style,key=a.profile+'_'+style+'_'+phase+'_'+lod,mesh=poses.get(key)
 if(!mesh){
  mesh=new T.InstancedMesh(poseGeometry(phase,style,lod,a),paint,48);mesh.frustumCulled=false;mesh.count=0;mobileStage.add(mesh);poses.set(key,mesh)
 }
 let j=mesh.count++,m=new T.Matrix4().makeRotationZ(dir+PI/2).scale(personScale(a)).setPosition(x,y,h)
 mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(a.c))
}
