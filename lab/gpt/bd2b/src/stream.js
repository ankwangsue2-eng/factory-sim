/* Only the nearest detailed lots are resident. Source ids, household details and signs are stable over LOD. */
const lots=new Map(), townScratch=new Batch(1), fr=new T.Frustum, sphere=new T.Sphere;
let districtMesh=null,selection='',seen=0,basePots,basePlants
function inFrame(x,y,z,r){
 sphere.center.set(x,y,z);sphere.radius=r;return fr.intersectsSphere(sphere)
}
function compileHome(h,n){
 const key=h.id+':'+n;let unit=lots.get(key)
 if(!unit){
  let previous=g,randomState=seed;g=townScratch;g.N=0;g.I=0;vessels=[];blooms=[]
  if(n===3)cutHouse(h);
  else if(n===4){
   cap(h.parcel,.037,0xb6ad99,1)
   for(let [x,y,w,d]of h.wings){
    let f=yardFrame(h);patch(f,x,y,.043,w,d,0xa39d8a,1);
    patch(f,x,y,.046,w-.194,d-.194,0xbfb3a2,1)
   }
  }else buildLot(h,n);
  unit={n,verts:g.vertices.slice(0,g.N*12),idx:g.indices.slice(0,g.I),vessels,blooms};
  g=previous;seed=randomState;lots.set(key,unit)
 }
 unit.seen=seen;return unit
}
function refreshTown(x,y,w,hide){
 let before=performance.now(),loose=!!anim||fingers.size>0;
 const close=w<=106,eyeLevel=camera.isPerspectiveCamera;
 fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 let items=[],near=[],med=[],plain=0;
 let room=w>106?0:touchScreen?(loose?0:118000):(loose?105000:235000),middle=touchScreen?(loose?8:22):43;
 let fx=x,fy=y
 if(eyeLevel){fx+=sin(view[3]*rad)*6.7;fy-=cos(view[3]*rad)*6.7}
 const cutIDs=new Set(hide?['S1','S2']:[])
 // Diorama cutaway only during a facade inspection. Rotate or pull out to restore.
 if((viewMode===8||viewMode===9)&&w<33&&abs((view[3]%360+540)%360-180-78)<51&&view[4]<53){
  let front=viewMode===8?frame([94.10,151.4],79.18*rad):frontFrame(lotByID.P208,0)
  let o=front(),a=front.a;
  for(let h of plan.b){
   let X=h.r[0]-o[0],Y=h.r[1]-o[1],u=X*cos(a)+Y*sin(a),v=X*sin(a)-Y*cos(a)
   if(v>.30&&v<65&&abs(u)<18+.48*v)cutIDs.add(h.id)
  }
 }
 for(let h of plan.b){
  let [X,Y,_,W,D]=h.r,R=hypot(W,D)*.56+2.5
  if(w<390&&!inFrame(X,Y,3,R+12))continue
  let d=hypot(fx-X,fy-Y),boost=h.focus&&viewMode<=7&&d<31
  let weight=d-(boost?10:0)-(h.shops&&viewMode>=8?3:0)
  items.push({h,d,w:weight,inView:inFrame(X,Y,3,R+1)})
 }
 items.sort((a,b)=>a.w-b.w)
 for(let o of items){
  let {h,d,inView}=o,cost=detailCost[h.id],level=0;
  if(cutIDs.has(h.id))level=hide?3:4
  else if(close&&inView&&room>=cost&&d<(eyeLevel?27:min(39,17+w*.31))){
   room-=cost;level=2;near.push(h.id)
  }else if(w<155&&inView&&middle>0&&d<62){level=1;middle--;med.push(h.id)}
  else plain++
  o.n=level
 }
 // Keep ordering invariant under small camera movements.
 items.sort((a,b)=>a.h.number-b.h.number)
 let sig=items.map(t=>t.h.id+t.n).join('.')+(w>=112?'f':'n')
 if(sig!==selection){
  seen++;selection=sig
  const pieces=items.map(o=>compileHome(o.h,o.n))
  for(let [k,unit] of lots)if(unit.n&&unit.seen<seen-1)lots.delete(k)
  let all=Object.create(Batch.prototype)
  all.vertices=new Float32Array(pieces.reduce((s,v)=>s+v.verts.length,0))
  all.indices=new Uint32Array(pieces.reduce((s,v)=>s+v.idx.length,0));all.I=0;all.N=0;
  let jars=[],plants=[];
  if(inFrame(28,132,2,23)){jars.push(...basePots);plants.push(...basePlants)}
  for(let p of pieces){
   all.vertices.set(p.verts,all.N*12)
   let I=p.idx,L=I.length,offset=all.N,X=all.indices,j=all.I;
   for(let i=0;i<L;i++)X[j+i]=offset+I[i];
   all.I+=L;all.N+=p.verts.length/12
   jars.push(...p.vessels);plants.push(...p.blooms)
  }
  if(!districtMesh){
   districtMesh=new T.Mesh(all.geom(true),paint)
   districtMesh.userData.i=1;districtMesh.name='Bongdeok';stageItems.push(districtMesh);scene.add(districtMesh)
  }else{
   let old=districtMesh.userData;
   old.block.dispose();old.sketch.dispose();old.original.dispose();districtMesh.geometry=all.geom(true)
  }
  prepareDepth(districtMesh);lastType=-1
  let nearest=([p],[q])=>hypot(p[0]-x,p[1]-y)-hypot(q[0]-x,q[1]-y)
  populate(56,jars.sort(nearest));populate(57,plants.sort(nearest))
  stats.lod={high:near,medium:med.length,low:plain,count:items.length,cut:items.filter(t=>t.n>=3).length,stored:lots.size,buildMs:round(performance.now()-before)}
 }
 let treeCount=0
 for(let k=0;k<6;k++){
  let list=species[k].filter(([p,r,,h,,id])=>!cutIDs.has(id)&&!(viewMode===11&&id==="N2"&&w<21&&abs(view[3])<55)&&inFrame(p[0],p[1],h*.54,r+h*.5+6))
  let m=inst[k+50],old=m.geometry;m.geometry=w>=112?m.userData.proxy:m.userData.original;
  if(old!==m.geometry||m.count!==list.length)lastType=-1
  populate(k+50,list);treeCount+=list.length
 }
 stats.trees=treeCount
 for(let obj of stageItems){
  let k=obj.userData.i
  obj.visible=k===8?(!(viewMode===8||viewMode===9||viewMode===14)||w>33):k>=50?obj.count>0:k===5?inFrame(28,132,1,24):k===35?inFrame(77,127,4,39):true
 }
}
