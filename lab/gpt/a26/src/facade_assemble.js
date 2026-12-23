const root=new T.Group();root.name='AN’S · exterior';root.position.set(OX,0,OZ);
root.matrixAutoUpdate=false;root.updateMatrix();S.add(root);
const det={lobby:Acc(),wood:Acc(),cols:[]};
await checkpoint('materials')
const wallMeshes=shell(root,1,compact?4:6,det);
await checkpoint('shell')
roofLod(root,'near',true,det);
await checkpoint('roof')
facadeShop(root);facadeSigns(root);
await checkpoint('display')
smallNear(root,det);
const notes=buildNotes(root);
trace.lamps=root.children.find(o=>o.material===MAT.lampH)?.count||0;
// The two opaque colour batches contain no UVs. Assemble directly into
// final GPU upload arrays without cloning the full displays and roof.
function join(m){
  const objects=root.children.filter(o=>o.material===m);if(objects.length<2)return;
  const mx=new T.Matrix4(),normalMx=new T.Matrix3(),joined=new T.BufferGeometry();
  const copies=o=>o.isInstancedMesh?o.count:1;
  const capacity=objects.reduce((total,o)=>total+(o.geometry.index?.count??o.geometry.attributes.position.count)*copies(o),0);
  const keys=['position','normal','color'];
  for(const key of keys)joined.setAttribute(key,new T.BufferAttribute(new Float32Array(capacity*3),3));
  let offset=0;
  const court26=joined.userData.court26=[];
  for(const o of objects){
    for(const [first,count] of o.geometry.userData.court26||[])court26.push([offset/3+first,count]);
    const base=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    const next=base.attributes.position.count*3;
    for(let i=0;i<copies(o);i++){
      for(const key of keys)joined.attributes[key].array.set(base.attributes[key].array,offset);
      if(o.isInstancedMesh){
        o.getMatrixAt(i,mx);
        const view=key=>new T.BufferAttribute(joined.attributes[key].array.subarray(offset,offset+next),3);
        view('position').applyMatrix4(mx);
        view('normal').applyNormalMatrix(normalMx.getNormalMatrix(mx))
      }
      offset+=next
    }
    if(base!==o.geometry)base.dispose();
    root.remove(o);o.geometry.dispose()
  }
  joined.computeBoundingSphere();mesh(joined,m,root)
}
await checkpoint('fixtures')
join(MAT.vc);join(FMAT.box);
for(const o of root.children){
  const m=o.material;
  o.castShadow=!m.transparent && m!==FMAT.lamp && m!==FMAT.poster;
  // Remove PCF self-shadow banding inside the short, artificially lit
  // display cases, without disabling their projected shadows on the plaza.
  o.receiveShadow=!m.transparent && !m.isMeshBasicMaterial && m!==FMAT.box;
  o.name=o.name||Object.keys(MAT).find(k=>MAT[k]===m)||Object.keys(FMAT).find(k=>FMAT[k]===m)||'';
}
function night(n){
  ST.night=dark.value=n;MAT.out.emissiveIntensity=.60*n;MAT.cw.emissiveIntensity=.85*n;
  notes.night(n);
  FMAT.logo.map=n>.2?logoLit:logoTex;
  MAT.tb.emissiveIntensity=.8*n;MAT.wood.emissiveIntensity=.35*n;
  MAT.lampH.emissiveIntensity=1.4*n;MAT.avl.emissiveIntensity=1.6*n;
  FMAT.poster.emissiveIntensity=.3+.55*n;
  FMAT.door.emissiveIntensity=.24+.67*n
}
night(0);
function audit(){
  const errors=[],bad=JYP.doorCheck();
  if(bad.length)errors.push(...bad);
  if(trace.prisms.length!==36||trace.prisms.length!==D.prisms.length||trace.prisms.some((p,i)=>Math.abs(p.z0-Math.max(-.05,D.prisms[i].z0))>.001||Math.abs(p.z1-D.prisms[i].z1)>.001))errors.push('prism heights');
  if(trace.windows!==15||trace.glassDoors!==2||trace.steelDoors!==8||trace.logos.length!==3)errors.push('shop count');
  if(trace.lamps!==0||D.rails.length!==0||!D.__yard||D.trees.length!==183||trace.benches!==0||trace.tables!==0||D.people.length!==6||removal.prisms!==33||removal.trees!==250||removal.people!==30||removal.rails!==6)errors.push('grounds');
  if(ST.media?.w!==31.5)errors.push('screen');
  const count=o=>o.geometry.attributes.position.count/3,layer={};
  for(const o of root.children){
    const g=o.geometry,n=g.attributes.position.count;
    for(const [k,v] of Object.entries(g.attributes)){
      if(n!==v.count||v.array.some(x=>!Number.isFinite(x)))errors.push(o.name+' '+k)
    }
    layer[o.name]=count(o)
  }
  const samples=wallMeshes.map(o=>{
    const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;
    return {part:o.name,triangles:count(o),lo:b.min.y,hi:b.max.y}
  });
  const clearances=holes().map((h,i)=>Math.min(...holes().filter((_,j)=>i!==j).map(w=>Math.min(Math.abs(h[0]-w[1]),Math.abs(h[1]-w[0])))));
  const geometry=checkShell(errors),{shop,media}=geometry.materialChecks;
  return {
    errors,calls:calls(root),triangles:tri(root),samples,geometry,courtyard:notes.audit(errors,wallMeshes[1],wallMeshes[2]),
    levels:LV,outer:D.outer.length,inner:D.inner.length,cap:D.cap.length,lining:D.lining.length,
    arch:{x:[AR.x0,AR.x1],northOf:AR.ymin,points:ap.length,bottom:ap[0][1],crown:Math.max(...ap.map(p=>p[1]))},passage:D.passage,
    glass:[...GLASS_F].map(f=>f+1),glassHeights:GLR,stone,glaze,
    roof:{top:ROOF_TOP,deck:RZ,rim:RIM,radius:RR,helicopter:HELI,stairs:PH.length,boundary:ROOF.edges.length},
    prisms:trace.prisms.length,rails:D.rails.length,lamps:trace.lamps,tables:trace.tables,benches:trace.benches,trees:D.trees.length,
    windows:trace.windows,windowSize:[WIN_W,WIN_Y1-WIN_Y0],windowHeight:[WIN_Y0,WIN_Y1],glassDoors:trace.glassDoors,steelDoors:trace.steelDoors,
    guestDoors:shop.guests,serviceDoors:shop.service,doors:SHOP_DOOR,windowAxes:SHOP_WIN,windowCenters:ANS_BAYS14.map(q=>[q.X,q.Z]),fitted:ANS_BAYS14,
    openings:holes(),minimumGap:Math.min(...clearances),doorCheck:bad,
    logos:trace.logos,logo:{atlas:'facade_logo.png',day:'charcoal and champagne',night:'ivory and champagne'},text:["AN’S","백화점","H",...media.text],media:{...ST.media,...media}
  }
}
return {night,audit,root,oldPlanting,wallMeshes};
