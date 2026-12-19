/* Only the nearest detailed lots are resident. Source ids, household details and signs are stable over LOD. */
const lots=new Map(), townScratch=new Batch(1), fr=new T.Frustum, sphere=new T.Sphere;
let seen=0,basePots,basePlants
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
  unit={h,n,verts:g.vertices.slice(0,g.N*12),idx:g.indices.slice(0,g.I),vessels,blooms};
  g=previous;seed=randomState;lots.set(key,unit)
 }
 unit.seen=seen;return unit
}

// Bounds contain *vertices*, including overhangs and wires. A grid centre is never
// used as a visibility test. Packs retain vertex buffers through rotation & zoom.
let layers=[],lotMat,cutMemo=null,restoreFront=false
function cutaway(){
 let key=restoreFront?'all':(viewMode===6||viewMode===8||viewMode===9||viewMode===14||viewMode===11?'cut'+viewMode:'all')
 if(cutMemo?.key===key)return cutMemo
 const lane=key==='cut6',ids=new Set(lane?['S1','S2']:[])
 if(key==='cut8'||key==='cut9'){
  let front=viewMode===8?frame([94.10,151.4],79.18*rad):frontFrame(lotByID.P208,0)
  let o=front(),a=front.a;
  for(let h of plan.b){
   let X=h.r[0]-o[0],Y=h.r[1]-o[1],u=X*cos(a)+Y*sin(a),v=X*sin(a)-Y*cos(a)
   if(v>.30&&v<65&&abs(u)<18+.48*v)ids.add(h.id)
  }
 }
 cutMemo={key,ids,lane,tree:key==='cut11',wire:key==='cut8'||key==='cut9'||key==='cut14'}
 return cutMemo
}
const vTmp=new T.Vector3,pointBox=new T.Box3()
function grids(A,I,start,end,cellSize,lot=null){
 const grid=new Map(),s=1/(cellSize*3)
 for(let i=start;i<end;i+=3){
  let a=I[i]*12,b=I[i+1]*12,c=I[i+2]*12
  let x=(A[a]+A[b]+A[c])*s,y=(A[a+1]+A[b+1]+A[c+1])*s,z=(A[a+2]+A[b+2]+A[c+2])*s
  let key=floor(x)+floor(y)*1024+floor(z)*1048576
  if(abs(A[b]-A[a])+abs(A[b+1]-A[a+1])+abs(A[c]-A[a])+abs(A[c+1]-A[a+1])>cellSize*5)key+=1073741824
  let r=grid.get(key)
  if(!r){r={b:new T.Box3,lot,list:[],norms:[],on:false,closed:false};grid.set(key,r)}
  let d=r.b
  d.expandByPoint(vTmp.fromArray(A,a));d.expandByPoint(vTmp.fromArray(A,b));d.expandByPoint(vTmp.fromArray(A,c))
  if(A[a+11]>=64){
   let u=A[b]-A[a],v=A[b+1]-A[a+1],w=A[b+2]-A[a+2],U=A[c]-A[a],Y=A[c+1]-A[a+1],Z=A[c+2]-A[a+2]
   r.norms.push(v*Z-w*Y,w*U-u*Z,u*Y-v*U);r.closed=true
  }else r.norms.push(0,0,0)
  r.list.push(I[i],I[i+1],I[i+2])
 }
 for(let i=start;i<end;i++){let j=I[i]*12+11;if(A[j]>=64)A[j]-=64}
 return [...grid.values()].map(e=>{e.norms=e.closed?new Float32Array(e.norms):null;e.list=new Uint32Array(e.list);return e})
}
function scan(mesh,cells){
 let changed=mesh.userData.reset,geo=mesh.geometry,ii=geo.index
 for(let b of cells){
  const on=(!b.lot||b.lot.c!==0)&&fr.intersectsBox(b.b)
  if(on!==b.on){changed=true;b.on=on}
 }
 const facing=camera.matrixWorld.elements,dx=facing[8],dy=facing[9],dz=facing[10],use=!camera.isPerspectiveCamera&&view[5]<125
 if(use!==mesh.userData.prune||use&&(dx!==mesh.userData.dx||dy!==mesh.userData.dy||dz!==mesh.userData.dz))changed=true
 if(changed){
  mesh.userData.prune=use;mesh.userData.dx=dx;mesh.userData.dy=dy;mesh.userData.dz=dz
  let off=0,p=ii.array
  for(let b of cells)if(b.on){
   if(!b.closed||!use){p.set(b.list,off);off+=b.list.length;continue}
   let L=b.list,N=b.norms
   for(let j=0;j<L.length;j+=3){
    if(N[j]*dx+N[j+1]*dy+N[j+2]*dz<0)continue
    p[off++]=L[j];p[off++]=L[j+1];p[off++]=L[j+2]
   }
  }
  geo.setDrawRange(0,off)
  if(off){ii.updateRange.offset=0;ii.updateRange.count=off;ii.needsUpdate=true}
  mesh.userData.reset=false
 }
 mesh.visible=geo.drawRange.count!==0
}
function caster(A,I,k){
 let V=[],J=[],L=new Int32Array(A.length/12).fill(-1)
 for(let i=0;i<I.length;i+=3){
  let a=I[i]*12,b=I[i+1]*12,c=I[i+2]*12,m=A[a+11]
  if(k>=50&&k<=55&&m!==32)continue
  let x=A[b]-A[a],y=A[b+1]-A[a+1],z=A[b+2]-A[a+2],X=A[c]-A[a],Y=A[c+1]-A[a+1],Z=A[c+2]-A[a+2]
  let u=y*Z-z*Y,v=z*X-x*Z,w=x*Y-y*X
  if(k<50&&(u*u+v*v+w*w<(k===41?.000016:k===1?.0016:.00097)||max(A[a+2],A[b+2],A[c+2])<.10))continue
  for(let j=i;j<i+3;j++){
   let m=I[j],p=m*12
   if(L[m]<0){L[m]=V.length/3;V.push(A[p],A[p+1],A[p+2])}
   J.push(L[m])
  }
 }
 let geo=new T.BufferGeometry
 geo.setAttribute('position',new T.Float32BufferAttribute(V,3))
 geo.setIndex(J)
 return geo
}
function prepareWorld(){
 for(let o of stageItems){
  let u=o.userData,k=u.i,geo=o.geometry,A=geo.attributes.position.data.array,I=geo.index.array
  u.original=geo;o.frustumCulled=false
  if(k!==0&&k!==2&&k<56)u.caster=caster(A,I,k)
  if(k<50){u.cells=grids(A,I,0,I.length,k===0?3.3:k===41?1.28:2.8);u.reset=true;geo.index.setUsage(T.DynamicDrawUsage)}
  // Large foreground pieces first and the ground last for early depth rejection.
  o.renderOrder=k===2?10:k===0?8:k>=50?3:2
 }
 lotMat=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,defines:{LOTS:1},side:T.DoubleSide})
 for(let level=0;level<4;level++){
  let o=new T.Mesh(new T.BufferGeometry,lotMat)
  o.frustumCulled=false;o.name='District'+level;o.visible=false;o.renderOrder=level===2?-2:level===1?-1:0
  scene.add(o);layers.push({o,level,group:[],cells:[],id:''})
 }
 updatePack(layers[0],plan.b.map(h=>compileHome(h,0)),'whole')
 const sc=layers[0],a=sc.o.geometry
 sc.shadow=caster(a.attributes.position.data.array,a.index.array,1)
 sc.sun=new T.Mesh(sc.shadow,depthMat);sc.sun.frustumCulled=false;sc.sun.visible=false;scene.add(sc.sun)
 const p=sc.shadow.attributes.position
 sc.ids=new Uint16Array(p.count)
 // Copy lot boundaries for shadow-only cuts in world space.
 let loc=new Map()
 for(let r of sc.group){
  let arr=r.unit.verts,id=r.unit.h.number+1
  for(let j=0;j<arr.length;j+=12)loc.set(arr[j]+','+arr[j+1]+','+arr[j+2],id)
 }
 for(let i=0;i<p.count;i++)sc.ids[i]=loc.get(p.getX(i)+','+p.getY(i)+','+p.getZ(i))||0
 sc.full=sc.shadow.index.array.slice()
}
function casterSet(cut){
 for(let l of layers)l.o.visible=false
 let sc=layers[0],a=sc.shadow.index,c=0,m=new Set(Array.from(cut.ids,id=>lotByID[id].number+1))
 for(let i=0;i<sc.full.length;i+=3){
  if(m.has(sc.ids[sc.full[i]]))continue
  a.array[c++]=sc.full[i];a.array[c++]=sc.full[i+1];a.array[c++]=sc.full[i+2]
 }
 a.needsUpdate=true;sc.shadow.setDrawRange(0,c);sc.sun.visible=true
}
function updatePack(pack,pieces,id){
 if(pack.id===id)return
 let o=pack.o,all=Object.create(Batch.prototype)
 all.vertices=new Float32Array(pieces.reduce((s,v)=>s+v.verts.length,0))
 all.indices=new Uint32Array(pieces.reduce((s,v)=>s+v.idx.length,0));all.I=0;all.N=0
 let blocks=[],ranges=[]
 for(let p of pieces){
  let item={unit:p,first:all.N,length:p.verts.length/12,c:0}
  all.vertices.set(p.verts,all.N*12)
  let I=p.idx,L=I.length,offset=all.N,X=all.indices,j=all.I
  for(let i=0;i<L;i++)X[j+i]=offset+I[i]
  blocks.push(...grids(all.vertices,X,j,j+L,pack.level===2?1.86:pack.level===1?4:15,item))
  all.I+=L;all.N+=item.length;ranges.push(item)
 }
 o.geometry.dispose()
 pack.id=id;pack.group=ranges;pack.cells=blocks;o.userData.reset=true
 if(!pieces.length){o.visible=false;o.geometry=new T.BufferGeometry;return}
 let z=all.geom(true)
 z.index.setUsage(T.DynamicDrawUsage)
 z.setAttribute('coverage',new T.BufferAttribute(new Int8Array(all.N),1,true).setUsage(T.DynamicDrawUsage))
 o.geometry=z
}
function refreshTown(cut){
 const [x,y,,a,e,w]=view,t0=performance.now(),eye=camera.isPerspectiveCamera,span=eye?14:w
 fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 let near=[],midTotal=0,plain=0,blend=0,targets=0
 let jars=[],plants=[]
 const smooth=t=>{t=cl(t,0,1);return t*t*(3-2*t)}
 let cx=round(x/8)*8,cy=round(y/8)*8,key=cx+','+cy
 let nearR=touchScreen?22.7:26,midR=touchScreen?40.5:48
 const sc=layers[0];sc.sun.visible=false
 if(layers[3].id!==cut.key)updatePack(layers[3],plan.b.filter(h=>cut.ids.has(h.id)).map(h=>compileHome(h,cut.lane?3:4)),cut.key)
 if((layers[2].id!==key&&span<82)||(layers[1].id!==key&&span<141)){
  seen++
  for(let level of [1,2]){
   let l=layers[level],r=level===2?nearR:midR
   if(l.id===key||span>=(level===2?82:141))continue
   let p=plan.b.filter(h=>hypot(cx-h.r[0],cy-h.r[1])<r+5.8)
   updatePack(l,p.map(h=>compileHome(h,level)),key)
  }
  for(let [k,p]of lots)if((p.n===1||p.n===2)&&p.seen<seen-1)lots.delete(k)
 }

 for(let h of plan.b){
  let d=hypot(x-h.r[0],y-h.r[1]),base=!cut.ids.has(h.id)
  // Stagger changes by parcel. Both ends use the same materials, sun and AO.
  let u=(h.number*67%43)/43,amount1=smooth((116+24*u-span)/9),amount2=smooth(((touchScreen?42:65)+16*u-span)/8)
  let hi=base?round(127*smooth((nearR-d)/1.29)*amount2):0
  let med=base?round(127*smooth((midR-d)/1.3)*amount1):0
  h.cover=base?[med===127?0:med===0?127:-med,hi===127?0:hi===0?med:-hi,hi,0]:[0,0,0,127]
  if(!base)continue
  if(hi>=64)near.push(h.id);else if(med>=64)midTotal++;else plain++
  if(hi>0&&hi<127||med>0&&med<127)blend++
 }
 function gather(lst,arr){
  for(let v of lst){
   let [p,,r,H]=v
   if(inFrame(p[0],p[1],p[2]+H*.67,H+r))arr.push(v)
  }
 }
 if(span<125){gather(basePots,jars);gather(basePlants,plants)}
 for(let l of layers){
  if(!l.group.length)continue
  let attr=l.o.geometry.attributes.coverage,beg=Infinity,end=0
  for(let s of l.group){
   let p=s.unit,f=p.h.cover[l.level]
   if(f!==s.c){
    if(f){attr.array.fill(f,s.first,s.first+s.length);beg=min(beg,s.first);end=max(end,s.first+s.length)}
    s.c=f
   }
   if(f&&f>=64&&span<125){
    gather(p.vessels,jars);gather(p.blooms,plants)
   }
  }
  if(end){attr.updateRange.offset=beg;attr.updateRange.count=end-beg;attr.needsUpdate=true}
  scan(l.o,l.cells)
 }
 for(let o of stageItems)if(o.userData.cells){
  if(o.userData.i===8&&cut.wire)o.visible=false
  else scan(o,o.userData.cells)
 }
 let count=0
 for(let k=0;k<6;k++){
  let list=species[k].filter(([p,r,,h,,id])=>!cut.ids.has(id)&&!(cut.tree&&id==='N2')&&fr.intersectsBox(pointBox.setFromCenterAndSize(sphere.center.set(p[0],p[1],p[2]+h*.55),vTmp.set(2.9*r,2.9*r,1.21*h))))
  let m=inst[50+k];m.geometry=span>=100+9*((k*11)%6)?m.userData.proxy:m.userData.original
  m.visible=!!list.length;if(m.visible)populate(50+k,list);count+=list.length
 }
 populate(56,jars);populate(57,plants);inst[56].visible=!!jars.length;inst[57].visible=!!plants.length
 stats.lod={high:near,medium:midTotal,low:plain,count:plan.b.length,cut:cut.ids.size,blended:blend,stored:lots.size,buildMs:round((performance.now()-t0)*100)/100}
 stats.trees=count
 groundShadow.visible=stageItems.find(o=>o.userData.i===2)?.visible!==false
}
