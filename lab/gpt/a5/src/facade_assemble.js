const root=new T.Group();root.name='AN’S · exterior';root.position.set(OX,0,OZ);
root.matrixAutoUpdate=false;root.updateMatrix();S.add(root);
const det={lobby:Acc(),wood:Acc(),cols:[]};
function passagePaving(a){
  const p=D.prisms.find(q=>q.m==='woodceil');
  const g=prismGeo({...p,z0:0,z1:.12},true);
  addGeo(a,g,LC('#ffffff'),true);g.dispose()
}
await checkpoint('materials')
const wallMeshes=shell(root,1,compact?4:6,det);
await checkpoint('shell')
roofLod(root,'near',true,det);
await checkpoint('roof')
facadeShop(root);facadeSigns(root);
await checkpoint('display')
smallNear(root,det);
trace.lamps=root.children.find(o=>o.material===MAT.lampH).count;
// Merge identical surface batches, including the terrace furniture.
function join(m){
  const objects=root.children.filter(o=>o.material===m);if(objects.length<2)return;
  const a=Acc(),mx=new T.Matrix4();
  for(const o of objects){
    const base=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      const g=base.clone();if(o.isInstancedMesh){o.getMatrixAt(i,mx);g.applyMatrix4(mx)}
      addGeo(a,g,null,false);if(g.attributes.color)for(const k of g.attributes.color.array)a.c.push(k);
      g.dispose()
    }
    root.remove(o);o.geometry.dispose()
  }
  mesh(toGeo(a),m,root)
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
  ST.night=dark.value=n;MAT.out.emissiveIntensity=.56*n;MAT.cw.emissiveIntensity=1.13*n;
  MAT.inn.emissiveIntensity=MAT.lin.emissiveIntensity=.235*n;
  FMAT.logo.map=n>.2?logoLit:logoTex;
  MAT.tb.emissiveIntensity=.86*n;MAT.wood.emissiveIntensity=.08*n;
  MAT.lampH.emissiveIntensity=1.3*n;MAT.avl.emissiveIntensity=1.45*n;
  FMAT.door.emissiveIntensity=.24+.67*n
}
night(0);
function audit(){
  const errors=[],bad=JYP.doorCheck();
  if(bad.length)errors.push(...bad);
  if(trace.prisms.length!==43||trace.prisms.some((p,i)=>Math.abs(p.z0-D.prisms[i].z0)>.001||Math.abs(p.z1-D.prisms[i].z1)>.001))errors.push('prism heights');
  if(trace.windows!==11||trace.glassDoors!==6||trace.steelDoors!==7||trace.logos.length!==3)errors.push('shop count');
  if(trace.lamps!==10||D.rails.length!==6||trace.walkCutM2!==36.675)errors.push('grounds');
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
  return {
    errors,calls:calls(root),triangles:tri(root),samples,geometry:checkShell(errors),
    levels:LV,outer:D.outer.length,inner:D.inner.length,cap:D.cap.length,lining:D.lining.length,
    arch:{x:[AR.x0,AR.x1],northOf:AR.ymin,points:ap.length,bottom:ap[0][1],crown:Math.max(...ap.map(p=>p[1]))},passage:D.passage,
    glass:[...GLASS_F].map(f=>f+1),glassHeights:GLR,stone,glaze,
    roof:{top:ROOF_TOP,deck:RZ,rim:RIM,radius:RR,helicopter:HELI,stairs:PH.length,boundary:ROOF.edges.length},
    prisms:trace.prisms.length,rails:D.rails.length,lamps:trace.lamps,tables:trace.tables,benches:trace.benches,swExitCutM2:trace.walkCutM2,
    windows:trace.windows,windowSize:[WIN_W,WIN_Y1-WIN_Y0],windowHeight:[WIN_Y0,WIN_Y1],glassDoors:trace.glassDoors,steelDoors:trace.steelDoors,
    openings:holes(),minimumGap:Math.min(...clearances),doorCheck:bad,
    logos:trace.logos,logo:{atlas:'ans.png',day:'charcoal and champagne',night:'ivory and champagne'},text:["AN’S","백화점","H"],media:{...ST.media,text:[]}
  }
}
return {night,audit,root};
