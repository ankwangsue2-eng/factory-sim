// 움직이는 의자 그리기: 층 그림에 통째로 구워진 의자만 세모째 떼어 사람 장면으로 옮김. 모양·색·재질·자리는 그대로이고, 앉고 일어날 때(seats9.js)만 자리를 고침.
// 떼어 낸 뒤에는 층 배경을 다시 그릴 일이 없음(의자는 사람과 함께 매번 그림). 그리기 횟수 = 의자가 들어 있던 재질 수(1~3).
function chairView9(T,root,f,seats,{ground=0,scene,redraw=()=>{},skip=null}={}){
 const {sin,cos,abs,floor,min,max}=Math,C=f.src.chairs,ids=[],grid=new Map(),v=new T.Vector3(),M=new T.Matrix4(),jobs=[],found=[],lifted=[],undo=[],stats={calls:0,triangles:0,chairs:0,late:0},group=new T.Group();group.name='움직이는 의자'
 const used=f.p.sit9||{};for(const j in used)if(used[j]&&used[j]!==1&&used[j].k&&!skip?.has(+j))ids.push(+j)
 if(!ids.length)return null
 for(const j of ids){const c=C[j];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(floor(c[0])+a)*4096+floor(c[1])+b;let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(j)}}
 const box=C.map(c=>[c[0],c[1],cos(c[2]),sin(c[2]),(c[4]??.43)/2+.035,(c[5]??.44)/2+.045,(c[7]??.85)+.12])
 const of=(x,y,z)=>{const L=grid.get(floor(x)*4096+floor(z));if(!L||y<-.01||y>1.25)return -1;for(const j of L){const b=box[j],p=x-b[0],q=z-b[1],u=b[2]*p-b[3]*q,w=b[3]*p+b[2]*q;if(abs(u)<b[4]&&abs(w)<b[5]&&y<b[6]&&!(w>.02&&y>.70&&b[6]<1.1))return j}return -1}
 root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position&&!(o.isSkinnedMesh))jobs.push(o)})
 let done=false
 function look(o){const g=o.geometry,p=g.attributes.position,W=o.matrixWorld,e=W.elements
  if(o.isInstancedMesh){g.boundingBox||g.computeBoundingBox();const B=g.boundingBox,hit=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(W);const q=M.elements;const cx=q[12],cy=q[13]-ground,cz=q[14];if(!grid.has(floor(cx)*4096+floor(cz))||cy<-.3||cy>1.4)continue
    let j=-2;for(let k=0;k<8&&j!==-1;k++){v.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(M);const n=of(v.x,v.y-ground,v.z);j=j===-2||j===n?n:-1}
    if(j>=0&&v.set((B.min.x+B.max.x)/2,B.max.y,(B.min.z+B.max.z)/2).applyMatrix4(M).y-ground>.015)hit.push([i,j])}
   if(hit.length)found.push({o,hit});return}
  if(abs(e[1])+abs(e[4])+abs(e[6])+abs(e[9])>1e-4)return
  const n=p.count,own=new Int16Array(n).fill(-1);let any=false,sx=e[0],hz=e[8],zx=e[2],zz=e[10];for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(W);const j=of(v.x,v.y-ground,v.z);if(j>=0){own[i]=j;any=true}}
  if(!any)return
  const I=g.index,m=I?I.count:n,parts=new Map(),groups=Array.isArray(o.material)?g.groups:[{start:0,count:m,materialIndex:-1}]
  for(const G of groups)for(let k=G.start,E=min(m,G.start+G.count);k+2<E;k+=3){const a=I?I.getX(k):k,j=own[a];if(j<0)continue;const b=I?I.getX(k+1):k+1,c=I?I.getX(k+2):k+2;if(own[b]!==j||own[c]!==j||a===b)continue
   // 바닥에 깔린 그림자·깔개는 두고 감
   if(max(p.getY(a),p.getY(b),p.getY(c))*e[5]+e[13]-ground<.016)continue
   let L=parts.get(G.materialIndex);if(!L)parts.set(G.materialIndex,L=[]);L.push(k,j,a,b,c)}
  for(const [mi,L] of parts)found.push({o,mi,L})}
 function lift(){
  for(const q of found){const o=q.o,g=o.geometry,W=o.matrixWorld
   if(q.hit){// 낱개로 그려진 의자: 그 낱개만 옮김(낱개마다 다른 값도 같이)
    let G=g;if(Object.values(g.attributes).some(a=>a.isInstancedBufferAttribute)){G=new T.BufferGeometry();G.setIndex(g.index);for(const n of g.groups)G.addGroup(n.start,n.count,n.materialIndex);G.setDrawRange(g.drawRange.start,g.drawRange.count)
     for(const [n,a] of Object.entries(g.attributes)){if(!a.isInstancedBufferAttribute){G.setAttribute(n,a);continue}const s=a.itemSize,A=new a.array.constructor(q.hit.length*s);q.hit.forEach(([i],k)=>{for(let t=0;t<s;t++)A[k*s+t]=a.array[i*s+t]});G.setAttribute(n,new T.InstancedBufferAttribute(A,s,a.normalized))}q.own=G}
    const mesh=new T.InstancedMesh(G,o.material,q.hit.length);mesh.name='의자 '+o.name;const base=[];q.hit.forEach(([i,j],k)=>{o.getMatrixAt(i,M);base.push({j,i,m:M.clone()});undo.push(()=>{o.setMatrixAt(i,base[k].m);o.instanceMatrix.needsUpdate=true});const z=M.clone().multiply(new T.Matrix4().makeScale(0,0,0));o.setMatrixAt(i,z);mesh.setMatrixAt(k,base[k].m.clone().premultiply(W));if(o.instanceColor){const c=new T.Color();o.getColorAt(i,c);mesh.setColorAt(k,c)}});o.instanceMatrix.needsUpdate=true
    lifted.push({o,mesh,base,W:W.clone()});stats.chairs+=new Set(q.hit.map(h=>h[1])).size;mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;group.add(mesh);continue}
   const L=q.L,I=g.index,map=new Map(),order=[],own=[],idx=[],by=[];for(let k=0;k<L.length;k+=5)by.push(k);by.sort((a,b)=>L[a+1]-L[b+1]||a-b)
   for(const k of by){const j=L[k+1];for(let t=2;t<5;t++){let n=map.get(L[k+t]);if(n===undefined){map.set(L[k+t],n=order.length);order.push(L[k+t]);own.push(j)}idx.push(n)}}
   const ng=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes)){const s=a.itemSize,A=a.isInterleavedBufferAttribute?a.data.array:a.array,st=a.isInterleavedBufferAttribute?a.data.stride:s,of6=a.isInterleavedBufferAttribute?a.offset:0
    if(name==='position'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{v.fromBufferAttribute(a,i);P[k*3]=v.x;P[k*3+1]=v.y;P[k*3+2]=v.z});ng.setAttribute(name,new T.BufferAttribute(P,3));continue}
    if(name==='normal'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{v.set(a.getX(i),a.getY(i),a.getZ(i));const l=a.normalized||v.length()>1.5?v.length()||1:1;P[k*3]=v.x/l;P[k*3+1]=v.y/l;P[k*3+2]=v.z/l});ng.setAttribute(name,new T.BufferAttribute(P,3));continue}
    const B=new A.constructor(order.length*s);order.forEach((i,k)=>{for(let t=0;t<s;t++)B[k*s+t]=A[i*st+of6+t]});ng.setAttribute(name,new T.BufferAttribute(B,s,a.normalized))}
   ng.setIndex(order.length>65535?new T.BufferAttribute(new Uint32Array(idx),1):new T.BufferAttribute(new Uint16Array(idx),1))
   ng.attributes.position.setUsage(T.DynamicDrawUsage);ng.attributes.normal?.setUsage(T.DynamicDrawUsage)
   // 원래 그림에서는 그 세모를 지움(점 하나로 모음)
   if(I){const keep=[];for(let k=0;k<L.length;k+=5){const at=L[k];keep.push(at,I.getX(at+1),I.getX(at+2));I.setX(at+1,L[k+2]);I.setX(at+2,L[k+2])}I.needsUpdate=true;undo.push(()=>{for(let k=0;k<keep.length;k+=3){I.setX(keep[k]+1,keep[k+1]);I.setX(keep[k]+2,keep[k+2])}I.needsUpdate=true})}
   else{const p=g.attributes.position,keep=[];for(let k=0;k<L.length;k+=5)for(const t of [3,4]){const i=L[k+t];keep.push([i,p.getX(i),p.getY(i),p.getZ(i)]);p.setXYZ(i,p.getX(L[k+2]),p.getY(L[k+2]),p.getZ(L[k+2]))}const u=()=>{(p.isInterleavedBufferAttribute?p.data:p).needsUpdate=true};u();undo.push(()=>{for(const [i,x,y,z] of keep)p.setXYZ(i,x,y,z);u()})}
   const mesh=new T.Mesh(ng,q.mi<0?o.material:o.material[q.mi]);mesh.name='의자 '+o.name;mesh.matrixAutoUpdate=false;mesh.matrix.copy(W);mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;if(Object.prototype.hasOwnProperty.call(o,'onBeforeRender'))mesh.onBeforeRender=o.onBeforeRender
   const span=new Map();own.forEach((j,k)=>{const s=span.get(j);if(s)s[1]=k+1;else span.set(j,[k,k+1])})
   lifted.push({o,mesh,span,P:ng.attributes.position.array.slice(),N:ng.attributes.normal?.array.slice(),T:[W.elements[12],W.elements[14]]});stats.chairs=max(stats.chairs,span.size);group.add(mesh)}
  // 손이 짚을 등받이 높이: 그려진 의자에서 잼
  for(const q of lifted)if(q.span)for(const [j,[a,b]] of q.span){let t=0;for(let k=a;k<b;k++)t=max(t,q.P[k*3+1]*q.mesh.matrix.elements[5]+q.mesh.matrix.elements[13]-ground);if(t>.4&&t<1.2)tops.set(j,max(tops.get(j)||0,t))}
  for(const [j,t] of tops)C[j][7]=t
  scene.add(group);redraw()}
 const tops=new Map(),was=new Map()
 function move(j,p){const c=C[j],k=cos(c[2]),s=sin(c[2]),dx=k*p[0]+s*p[1],dz=-s*p[0]+k*p[1],a=cos(p[2]),b=sin(p[2])
  for(const q of lifted){
   if(q.base){q.base.forEach((h,n)=>{if(h.j!==j)return;M.makeTranslation(c[0]+dx,0,c[1]+dz).multiply(new T.Matrix4().makeRotationY(p[2])).multiply(new T.Matrix4().makeTranslation(-c[0],0,-c[1])).multiply(q.W).multiply(h.m);q.mesh.setMatrixAt(n,M);q.mesh.instanceMatrix.needsUpdate=true});continue}
   const r=q.span.get(j);if(!r)continue;const A=q.mesh.geometry.attributes.position,N=q.mesh.geometry.attributes.normal,X=c[0]-q.T[0],Z=c[1]-q.T[1]
   for(let i=r[0]*3;i<r[1]*3;i+=3){const x=q.P[i]-X,z=q.P[i+2]-Z;A.array[i]=X+dx+a*x+b*z;A.array[i+2]=Z+dz-b*x+a*z;if(N&&(p[2]||q.turned)){const u=q.N[i],w=q.N[i+2];N.array[i]=a*u+b*w;N.array[i+2]=a*w-b*u}}
   if(p[2])q.turned=true;for(const B of N&&q.turned?[A,N]:[A]){const lo=B.lo9=min(B.lo9??1e9,r[0]*3),hi=B.hi9=max(B.hi9??0,r[1]*3);B.updateRange.offset=lo;B.updateRange.count=hi-lo;B.needsUpdate=true}}}
 // 매 화면: 처음에는 조금씩 찾아 두었다가 한꺼번에 떼어 냄. 그 뒤에는 움직인 의자만 고침
 return {group,stats,lifted,tops,get ready(){return done},update(){
   if(!done){const t=performance.now();while(jobs.length&&performance.now()-t<7)look(jobs.pop());if(jobs.length)return;done=true;lift()}
   stats.calls=stats.triangles=0
   for(const q of lifted){let s=true;for(let o=q.o;o;o=o.parent)if(!o.visible){s=false;break}q.mesh.visible=s;if(s){stats.calls++;stats.triangles+=(q.mesh.geometry.index?.count||q.mesh.geometry.attributes.position.count)/3*(q.mesh.isInstancedMesh?q.mesh.count:1)}
    for(const B of q.span?[q.mesh.geometry.attributes.position,q.mesh.geometry.attributes.normal]:[])if(B){B.lo9=undefined;B.hi9=undefined}}
   for(const [j] of f.seat9.pose)if(!was.has(j))was.set(j,'')
   for(const [j,key] of was){const p=seats.chair(f,j),k=p[0].toFixed(4)+p[1].toFixed(4)+p[2].toFixed(4);if(k===key){if(!f.seat9.pose.has(j))was.delete(j);continue}was.set(j,k);move(j,p)}},
  dispose(){for(const u of undo.reverse())u();undo.length=0;for(const q of lifted){if(!q.base)q.mesh.geometry.dispose();else q.mesh.dispose()}lifted.length=0;scene.remove(group)}}
}
if(typeof module!=='undefined')module.exports={chairView9}
