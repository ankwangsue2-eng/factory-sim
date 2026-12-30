/* ANS_courtrain38_B · ci/30 982b4c6d · Weather35 */
;(function courtBatches(G){
'use strict'
const CR=G.CourtRain38,{min,max,abs,sin,cos,PI,hypot}=Math
const cafes=new Set
let changed=0,before=0,after=0,removed=0
function terrace(o,g,anchors){
 if(!CR.enabled())return
 if(o.name.startsWith('파라솔과 비스트로'))CR.bistroMesh(g)
}
// terrace195A가 만든 동일 재질의 상세 정점, 법선, 마감 자료만 결합한다.
function join(T,items){
 let v=0,k=0
 const pieces=[]
 for(const [o,,g] of items){
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   const a=o.instanceMatrix?.array,n=i*16
   if(a&&(a[n]!==1||a[n+5]!==1||a[n+10]!==1))throw Error('terrace195A · 원본 회전 확인')
   const x=a?a[n+12]:0,h=a?a[n+13]:0,y=a?-a[n+14]:0
   pieces.push({g,v,x,y,h,k,source:o.name})
   v+=g.attributes.position.count;k+=g.index.count
  }
 }
 const geom=new T.BufferGeometry(),ix=v>65535?new Uint32Array(k):new Uint16Array(k)
 for(const [key,att]of Object.entries(items[0][2].attributes))geom.setAttribute(key,new T.BufferAttribute(new att.array.constructor(v*att.itemSize),att.itemSize,att.normalized))
 const p=geom.attributes.position.array
 let j=0
 for(const b of pieces){
  const {g,v,x,y,h}=b
  for(const [key,a]of Object.entries(g.attributes))geom.attributes[key].array.set(a.array,v*a.itemSize)
  for(let i=v*3;i<(v+g.attributes.position.count)*3;i+=3){p[i]+=x;p[i+1]+=h;p[i+2]-=y}
  for(const a of g.index.array)ix[j++]=v+a
 }
 geom.setIndex(new T.BufferAttribute(ix,1));geom.computeBoundingSphere()
 return {geom,pieces}
}
function deform(geom,pieces){
 const A=geom.attributes.position,N=geom.attributes.normal,raw=A.array.slice(),norm=N.array.slice(),parts=[]
 for(const {g,v,x,y,h,k,source} of pieces){
  const lounge=source.includes('자두색 라운지'),sofa=source.includes('소파'),duo=source.includes('2인 탁자')
  const e=CR.sim.sites.find(o=>abs(o.x-x)<.002&&abs(o.y-y)<.002)
  if(!e)continue
  const p=g.attributes.position.array,cloth=[],seat=[],pillows=[]
  for(let i=0;i<p.length;i+=3){
   const r=hypot(p[i],p[i+2])
   if(e.radius&&p[i+1]>(sofa?1.99:2.076)&&r>.031)cloth.push(v*3+i)
  }
  function block(x0,x1,y0,y1,z0,z1,dest){
   const q=[]
   for(let i=0;i<p.length;i+=3)if(min(abs(p[i]-x0),abs(p[i]-x1))<.001&&min(abs(p[i+1]-y0),abs(p[i+1]-y1))<.001&&min(abs(p[i+2]-z0),abs(p[i+2]-z1))<.001)q.push(i+v*3)
   if(q.length===24)dest.push(...q)
  }
  if(lounge){
   const cx=source.includes('동쪽')?.043:-.043
   block(cx-.342,cx+.342,.263,.380,-.3275,.3275,seat)
  }
  if(duo)for(const d of [-1,1])block(-.266,.266,.379,.455,.829*d-.256,.829*d+.256,seat)
  if(sofa){
   block(.175,.831,.271,.395,-.66,.66,seat)
   for(const d of [-1,1]){
    block(.721,.851,.407,.70,.317*d-.296,.317*d+.296,pillows)
    block(.713,.721,.427,.674,.317*d-.2825,.317*d+.2825,pillows)
   }
   for(let i=0;i<p.length;i+=3){
    const r=hypot(p[i]+.524,abs(p[i+2])-.617)
    if((abs(p[i+1]-.226)<.0002||abs(p[i+1]-.377)<.0002)&&(r<.001||abs(r-.37)<.0002))seat.push(i+v*3)
   }
  }
  parts.push({e,cloth,seat,pillows,x,y,h,duo,sofa,lounge,last:-1,v0:v,vn:g.attributes.position.count,k0:k,kn:g.index.count})
  e.padVertices=seat.length+pillows.length;e.clothVertices=cloth.length
 }
 // 한 묶음(탁자 하나)의 점 방향만 다시 잼. 셈은 three 의 computeVertexNormals 와 똑같음(탁자끼리는 점을 같이 쓰지 않음)
 function normals47(b){
  const P=A.array,M=N.array,I=geom.index.array,from=b.v0*3,to=(b.v0+b.vn)*3;M.fill(0,from,to)
  for(let q=b.k0,e=b.k0+b.kn;q<e;q+=3){
   const i=I[q]*3,j=I[q+1]*3,l=I[q+2]*3,bx=P[j],by=P[j+1],bz=P[j+2],cx=P[l]-bx,cy=P[l+1]-by,cz=P[l+2]-bz,ax=P[i]-bx,ay=P[i+1]-by,az=P[i+2]-bz
   const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
   M[i]+=x;M[i+1]+=y;M[i+2]+=z;M[j]+=x;M[j+1]+=y;M[j+2]+=z;M[l]+=x;M[l+1]+=y;M[l+2]+=z
  }
  for(let q=from;q<to;q+=3){const s=1/(hypot(M[q],M[q+1],M[q+2])||1);M[q]*=s;M[q+1]*=s;M[q+2]*=s}
 }
 let whole47=false
 function align(reset){
  const a=A.array,moved=[]
  let dirty=false
  for(const b of parts){
   const e=b.e,fold=reset?0:e.fold,t=reset?0:e.take,u=fold+t*2
   if(b.last===u){b.was47=u;continue}
   // 접고 펴는 동안: 보일 만큼 바뀌었거나 멈췄을 때만 다시 셈(전체 점의 방향까지 다시 재는 데 한 번에 5~17 ms)
   if(globalThis.ANS_LAG47!==false&&!reset&&b.was47!==u&&b.last>=0&&abs(b.last-u)<(globalThis.Lag47?.beat.on||globalThis.Flow48?.on?1/30:1/150)){b.was47=u;continue}
   b.was47=u
   if(b.last<0&&!u){b.last=0;continue}
   dirty=true;b.last=u;moved.push(b)
   const X=b.x,Z=-b.y,top=b.sofa?2.56:2.59
   for(const i of b.cloth){
    if(!fold){a[i]=raw[i];a[i+1]=raw[i+1];a[i+2]=raw[i+2];continue}
    const x=raw[i]-X,z=raw[i+2]-Z,drop=top+b.h-raw[i+1],r=hypot(x,z)
    const s=1-.875*fold
    a[i]=X+x*s;a[i+2]=Z+z*s;a[i+1]=raw[i+1]-(hypot(r,drop)-drop)*fold
   }
   // 원래 방석을 통째로 들어 좌석 하부로 수납한다. 직전 프레임에 변위를 누적하지 않는다.
   for(const ix of [b.seat,b.pillows])for(const i of ix){
    const x=raw[i]-X,z=raw[i+2]-Z,y=raw[i+1]-b.h
    const pillow=ix===b.pillows
    const base=b.lounge?.092:b.duo?.178:pillow?.185:x>0?.178:.10
    const yy=b.lounge?.3215:pillow?.5535:b.duo?.417:x>0?.333:.3015
    const dx=b.lounge?(X<31||X>46&&X<48?1:-1):b.duo?(X<32?1:-1):x>0?-1:1
    const lift=sin(t*PI)
    a[i]=raw[i]+dx*(pillow?.31:.18)*lift-(pillow?.24:0)*t
    a[i+1]=raw[i+1]+(.26+(pillow?.09:0))*lift+(base-yy-(y-yy)*(pillow?.74:.32))*t
    a[i+2]=raw[i+2]+(b.duo?Math.sign(z)*.036:0)*lift
   }
  }
  if(!dirty)return false
  if(globalThis.ANS_LAG47!==false&&whole47&&!reset&&!parts.every(b=>!b.e.fold)){
   // 접는 중인 탁자만 다시 재고 그 토막만 올림(전에는 탁자 하나가 접히는 내내 마당 가구 전부, 12/29)
   for(const b of moved){
    normals47(b);if(!b.e.fold)for(const i of b.cloth)N.array.set(norm.subarray(i,i+3),i)
    GPU26.part(A,b.v0*3,b.vn*3);GPU26.part(N,b.v0*3,b.vn*3)
   }
   return true
  }
  A.needsUpdate=true;whole47=false
  if(reset||parts.every(b=>!b.e.fold))N.array.set(norm)
  else{
   whole47=true
   geom.computeVertexNormals()
   for(const b of parts)if(!b.e.fold)for(const i of b.cloth)N.array.set(norm.subarray(i,i+3),i)
  }
  N.needsUpdate=true;return true
 }
 CR.dynamic(geom,align)
}
function packSky(T,root,lods,mat){
 if(!CR.enabled())return
 const moving=[],fixed=[]
 for(const rec of lods){
  const [o,,g]=rec
  if(o.material===mat&&/^쉼터 · (2인 탁자|낮은 소파|가운데 볕|자두색 라운지)/.test(o.name))moving.push(rec)
  else if(o.material===mat&&!/^(계단 ·|파라솔과 비스트로|올리브 · |티크 스툴|테라조 선반|전망 라운지|아치 ·|곡선 입구)/.test(o.name))fixed.push(rec)
  else CR.greenery(g)
 }
 function replace(list,name,move){
  if(!list.length)return
  const {geom,pieces}=join(T,list)
  for(const row of list){
   row[0].removeFromParent();lods.splice(lods.indexOf(row),1)
   row[0].dispose?.();row[1].dispose();row[2].dispose()
  }
  const mesh=new T.Mesh(geom,mat)
  mesh.name=name;mesh.receiveShadow=true;root.add(mesh);lods.push([mesh,geom,geom])
  if(move)deform(geom,pieces);else CR.greenery(geom)
  before+=list.length;after++
 }
 replace(moving,'쉼터 · 탁자 6조·소파 3조·안락의자 4개',true)
 if(!CR.reference)replace(fixed,'쉼터 · 고정 가구와 화단',false)
 else for(const q of fixed)CR.greenery(q[2])
}
// 쉼터·하늘 마당의 막힌 바닥만 사용한다. 테두리, 난간, 문과 유리는 가림판으로 쓰지 않는다.
const panels=[[22.58,57.42,52.09,61.46,34.708],[29.62,33.88,40.08,51.995,34.81],[46.12,50.38,40.08,51.995,34.81]]
function cafe(o,exterior){
 if(!CR.enabled()||!exterior||CR.reference)return
 const g=o.geometry,I=g.index,P=g.attributes.position
 if(!I)return
 const a=I.array,raw=a.slice(),cells=[]
 // 유리문과 고정 집기가 한 버퍼에 있다. 움직이는 문을 걸치는 조각만 건너뛴다.
 const ranges=o.userData.spans195||[]
 const moving=new Uint8Array(P.count)
 for(const [lo,hi]of ranges)moving.fill(1,lo,hi)
 for(let i=0;i<a.length;i+=48){
  const k=min(i+48,a.length)
  let guard=false,x=1e9,y=1e9,h=1e9,X=-1e9,Y=-1e9,H=-1e9
  for(let j=i;j<k;j++){
   const id=a[j],u=P.getX(id),v=-P.getZ(id),z=P.getY(id)
   if(moving[id]){guard=true;break}
   x=min(x,u);y=min(y,v);h=min(h,z);X=max(X,u);Y=max(Y,v);H=max(H,z)
  }
  if(guard)continue
  const pad=[17,21.5,26,30.5].some(t=>h<t+1.3&&H>t-.05)?1.14:.14
  cells.push([i,k,x-pad,X+pad,y-pad,Y+pad,h-.12,H+.12])
 }
 const ref={o,g,I,raw,cells,ready:false}
 cafes.add(ref);g.addEventListener('dispose',()=>cafes.delete(ref))
}
function prepare(camera,floor){
 if(!camera||!cafes.size)return
 camera.updateMatrixWorld()
 const m=camera.matrixWorld.elements
 const valid=!floor&&camera.isOrthographicCamera&&m[9]>.08&&CR.enabled()&&!CR.reference
 const vx=m[8]/m[9],vy=-m[10]/m[9]
 removed=0
 for(const q of cafes){
  const {o,g,I,raw,cells}=q
  if(!valid&&!q.ready)continue
  if(g.index!==I||I.array.length!==raw.length)continue
  if(valid&&q.ready&&q.dx===vx&&q.dy===vy){g.setDrawRange(0,raw.length-q.skip*3);removed+=q.skip;continue}
  const a=I.array;let n=0,from=0
  if(valid)for(const [i,k,x,X,y,Y,h,H]of cells){
   for(const [l,r,s,t,z]of panels){
    if(z<=H)continue
    const x0=vx*(z-h),x1=vx*(z-H),y0=vy*(z-h),y1=vy*(z-H)
    if(x+min(x0,x1)>l&&X+max(x0,x1)<r&&y+min(y0,y1)>s&&Y+max(y0,y1)<t){
     if(i>from){a.set(raw.subarray(from,i),n);n+=i-from}
     from=k;break
    }
   }
  }
  if(from<raw.length){a.set(raw.subarray(from),n);n+=raw.length-from}
  q.dx=vx;q.dy=vy;q.ready=valid;q.skip=(raw.length-n)/3;removed+=q.skip
  g.setDrawRange(0,n);I.updateRange.offset=0;I.updateRange.count=max(1,n);I.needsUpdate=true
  if(!q.initial){const orig=o.onBeforeRender;o.onBeforeRender=function(...args){if(!q.ready)orig?.apply(this,args);else g.setDrawRange(0,raw.length-q.skip*3)};q.initial=true}
  changed++
 }
}
Object.assign(CR,{terrace,packSky,cafe,prepare,batchInfo:()=>({before,after,removed,changed,tracked:cafes.size})})
})(globalThis)
