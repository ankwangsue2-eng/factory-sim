// The batch key includes the phase and wardrobe, while the dye is an instance attribute.
let figures=[],poses=new Map(),actors=[],traffic=[],tread,shadeBatch;
function poseGeometry(phase,style,lod){
 const rig=figures[lod]||(figures[lod]=originalFigure.makePerson(lod)),data=rig.userData;
 const walk=phase>=0,child=style>=4,sit=style===3,bend=style===6,air=style===5,uniform=style===2,long=style===1||sit,far=lod===2;
 const joints=data.update(walk?'walk':'idle',walk?phase/16*1.14:.11*style),H=joints.hips.clone(),P=v=>[v.x*.001,-v.z*.001,v.y*.001],D=(x,y,z)=>P(V(x,y,z));
 let face=data.head,upper=data.upper;
 if(sit||bend){H.y=sit?85:428;upper.position.copy(H);upper.rotation.x=sit?.15:.72}
 if(air)upper.rotation.z=-.135;
 let W=(x,y,z)=>P(V(x,y,z).applyQuaternion(upper.quaternion).add(H));
 rig.updateMatrixWorld(true);
 const pants=child?0x30455c:sit?0x514048:uniform?0x2a3542:long?0x563e33:0x48484a,skin=0xf4c099,sole=child||uniform?0xe9e5d9:0x342f2e;
 const n=far?5:9,sk=child?1.28:1.06;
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
  if(child)for(let z of [70,185,295])knit([[z,z<100?188:181,132,-8],[z+36,z<100?187:181,133,-8]],ivory);
  else {
   for(let s of [-1,1])g.emit([W(0,290,129),W(123*s,390,71),W(54*s,437,60)],uniform?ivory:0xdbc7af)
   for(let i=0;i<4;i++)ball(W(0,64+i*68,119),.009,0xc99b68)
  }
  if(uniform||style===7){box(W(0,211,-176),.314,.159,.396,0x522e23);box(W(0,178,-267),.267,.05,.197,wood);for(let s of [-1,1])pipe(W(s*108,393,-216),W(s*118,406,76),.02,wood,6)}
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
 if(far){let a=W(0,603,-5);ball(a,child?.139:.12,skin);ball(W(0,674,-31),child?.147:.127,0x352724)}
 else {
  // Bake the template's curved cheeks and swept hair without changing the UV map.
  face.children.forEach((o,i)=>{
   if(!o.isMesh||o.userData.ink)return;
   const z=o.geometry,aa=z.attributes,uv=aa.uv,isFace=!!o.material.map;
   if(isFace&&!U.faceInk.value)U.faceInk.value=o.material.map;
   if(!long&&o.geometry.type==='SphereGeometry'&&o.position.z< -40)return;
   const index=z.index?.array,mat=o.matrixWorld.clone(),a=aa.position,count=a.count,styleColor=aa.color?0x362725:isFace?0xffffff:o.material.color.getHex();
   let A=[],N=[],L=[],indices=[],shade=[];
   for(let i=0;i<count;i++){
    let q=V().fromBufferAttribute(a,i).applyMatrix4(mat).sub(V().setFromMatrixPosition(face.matrixWorld)).multiplyScalar(sk).add(V().setFromMatrixPosition(face.matrixWorld));
    
    A.push(P(q));N.push(P(V().fromBufferAttribute(aa.normal,i).transformDirection(mat)).map(v=>v*1000));L.push(uv?[uv.getX(i),uv.getY(i)]:[0,0]);shade.push(aa.color?.getX(i)*4||1)
   }
   for(let i=0;i<(index?index.length:count);i+=3)indices.push(index?[index[i],index[i+1],index[i+2]]:[i,i+1,i+2])
   g.emit(A,styleColor,isFace?21:0,L,shade,N,indices)
  })
  if(long||child&&style===4)for(let i=0;i<9;i++){let a=(i-4)*.41;ball(W((long?78:102)*sin(a),564+28*cos(3*a),-(long?89:114)*cos(a)-9),.056,0x392923)}
  if(child&&style===7){pipe(W(0,706,-1),W(0,771,-1),.132,0xa63728,12,.07);box(W(0,717,100),.21,.173,.024,0xb03f2d)}
 }
 return g.geom()
}
function drawPerson(a,x,y,h,dir,phase){
 const L=innerWidth/view[5],lod=L<12?2:L>155&&phase<0?0:1;
 if(lod===2&&phase>=0)phase-=phase%4;
 let style=lod===2&&a.walk?0:a.style,key=style+'_'+phase+'_'+lod,mesh=poses.get(key)
 if(!mesh){
  mesh=new T.InstancedMesh(poseGeometry(phase,style,lod),paint,48);mesh.frustumCulled=false;mesh.count=0;mobileStage.add(mesh);poses.set(key,mesh)
 }
 let j=mesh.count++,m=new T.Matrix4().makeRotationZ(dir+PI/2).scale(V(a.scale,a.scale,a.scale)).setPosition(x,y,h)
 mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(a.c))
}

