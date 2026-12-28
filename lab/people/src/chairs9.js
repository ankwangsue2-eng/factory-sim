// 움직이는 의자 그리기: 층 그림에 통째로 구워진 의자만 떼어 사람 장면으로 옮김. 모양·색·재질·자리는 그대로이고, 앉고 일어날 때(seats9.js)만 자리를 고침.
// 떼어 낸 뒤에는 층 배경을 다시 그릴 일이 없음(의자는 사람과 함께 그림). 그리기 횟수 = 의자가 들어 있던 재질 수(1~3).
// 층 그림은 보이는 덩어리의 세모 번호·낱개 목록만 그때그때 담아 그리므로(층마다 다름), 배경을 그리기 바로 전에 새로 담긴 의자를 거둬 옴.
function chairView9(T,root,f,seats,{ground=0,scene,redraw=()=>{},skip=null}={}){
 const {sin,cos,abs,floor,min,max,round}=Math,C=f.src.chairs,ids=[],grid=new Map(),v=new T.Vector3(),M=new T.Matrix4(),group=new T.Group(),stats={calls:0,triangles:0,chairs:0,scans:0,ms:0};group.name='움직이는 의자'
 const used=f.p.sit9||{};for(const j in used)if(used[j]&&used[j]!==1&&used[j].k&&!skip?.has(+j))ids.push(+j)
 if(!ids.length)return null
 for(const j of ids){const c=C[j];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(floor(c[0])+a)*4096+floor(c[1])+b;let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(j)}}
 const box=C.map(c=>[c[0],c[1],cos(c[2]),sin(c[2]),(c[4]??.43)/2+.035,(c[5]??.44)/2+.045,(c[7]??.85)+.12])
 const of=(x,y,z)=>{const L=grid.get(floor(x)*4096+floor(z));if(!L||y<-.01||y>1.25)return -1;for(const j of L){const b=box[j],p=x-b[0],q=z-b[1],u=b[2]*p-b[3]*q,w=b[3]*p+b[2]*q;if(abs(u)<b[4]&&abs(w)<b[5]&&y<b[6]&&!(w>.02&&y>.70&&b[6]<1.1))return j}return -1}
 // 벌어진 다리 끝까지 드는 넉넉한 네모(가장 가까운 의자). 이어진 조각이 통째로 이 안에 있고 가운데가 of 안일 때만 의자로 봄 → 식탁 받침은 안 딸려 옴
 const wide=(x,y,z)=>{if(y<-.02||y>1.3)return -1;const L=grid.get(floor(x)*4096+floor(z));if(!L)return -1;let e=.15,r=-1;for(const j of L){const b=box[j],p=x-b[0],q=z-b[1],k=max(abs(b[2]*p-b[3]*q)-b[4]+.035,abs(b[3]*p+b[2]*q)-b[5]+.045);if(k<e&&y<b[6]){e=k;r=j}}return r}
 const E=new Map(),tops=new Map(),was=new Map();let next=0,changed=false
 const shown=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 // 한 그림 덩어리에서 의자에 드는 점을 한 번만 찾음
 function first(o){const g=o.geometry,p=g.attributes.position,W=o.matrixWorld,e=W.elements,q={o,g,p,mesh:null,ver:-1,tris:new Map(),span:new Map(),zero:false};E.set(o,q)
  if(o.isInstancedMesh){q.inst=true;q.kept=new Map();g.boundingBox||g.computeBoundingBox();return q}
  if(o.isSkinnedMesh||abs(e[1])+abs(e[4])+abs(e[6])+abs(e[9])>1e-4)return q
  const n=p.count,own=new Int16Array(n).fill(-1);let any=false
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(W);const j=wide(v.x,v.y-ground,v.z);if(j>=0){own[i]=j;any=true}}
  if(any){q.own=own;q.at=[e[12],e[14]];q.sy=e[5];q.ty=e[13];q.wait=new Set(ids.filter(j=>own.includes(j)))}return q}
 // 번호 목록에 담긴 의자를 거둠. 거둔 의자의 점은 원래 그림에서 한 점으로 모아 안 보이게 함
 function harvest(q){const {o,p,own}=q,g=o.geometry,I=g.index,m=I?I.count:p.count,D=g.drawRange,end=min(m,D.start+(D.count===Infinity?m:D.count)),groups=Array.isArray(o.material)?g.groups:[{start:0,count:m,materialIndex:-1}],got=new Map(),cand=[]
  for(const G of groups)for(let k=max(G.start,D.start),K=min(end,G.start+G.count);k+2<K;k+=3){const a=I?I.array[k]:k;if(own[a]<0&&own[I?I.array[k+1]:k+1]<0&&own[I?I.array[k+2]:k+2]<0)continue;const b=I?I.array[k+1]:k+1,c=I?I.array[k+2]:k+2;if(a===b&&b===c)continue;cand.push(a,b,c,G.materialIndex)}
  const key=new Map(),up=[],bad=[],B6=[],id=i=>{const k=round(p.getX(i)*5e3)+','+round(p.getY(i)*5e3)+','+round(p.getZ(i)*5e3);let n=key.get(k);if(n===undefined){key.set(k,n=up.length);up.push(n);const x=p.getX(i)+q.at[0],y=p.getY(i)*q.sy+q.ty-ground,z=p.getZ(i)+q.at[1];bad.push(own[i]);B6.push([x,y,z,x,y,z])}return n},root9=n=>{while(up[n]!==n)n=up[n]=up[up[n]];return n}
  const join=(a,b)=>{a=root9(a);b=root9(b);if(a===b)return;up[b]=a;if(bad[a]!==bad[b])bad[a]=-1;const A=B6[a],C=B6[b];for(let t=0;t<3;t++){A[t]=min(A[t],C[t]);A[t+3]=max(A[t+3],C[t+3])}}
  for(let i=0;i<cand.length;i+=4){const a=id(cand[i]);join(a,id(cand[i+1]));join(a,id(cand[i+2]))}
  const fine=new Map();for(let i=0;i<cand.length;i+=4){const n=root9(id(cand[i]));let j=fine.get(n);if(j===undefined){const b=B6[n];j=bad[n];if(j>=0&&(b[4]<.016||of((b[0]+b[3])/2,min(.69,(b[1]+b[4])/2),(b[2]+b[5])/2)!==j))j=-1;fine.set(n,j)}if(j<0||q.tris.has(j))continue
   let L=got.get(j);if(!L)got.set(j,L=new Map());let P=L.get(cand[i+3]);if(!P)L.set(cand[i+3],P=[]);P.push(cand[i],cand[i+1],cand[i+2])}
  if(!got.size)return false
  q.src??={P:p.clone?new Float32Array(p.count*3):null};const S=q.src.P,done=new Set()
  for(const [j,L] of got){q.tris.set(j,L);q.wait.delete(j);for(const P of L.values())for(const i of P)if(!done.has(i)){done.add(i);S[i*3]=p.getX(i);S[i*3+1]=p.getY(i);S[i*3+2]=p.getZ(i)}}
  for(const i of done)p.setXYZ(i,C[own[i]][0]-q.at[0],S[i*3+1],C[own[i]][1]-q.at[1])
  // 같은 높이의 세모가 납작하게 남지 않게 한 점으로
  for(const i of done)p.setY(i,-50);const u=p.isInterleavedBufferAttribute?p.data:p;if(u.updateRange)u.updateRange.count=-1;u.needsUpdate=true;q.hidden=(q.hidden||[]).concat([...done]);build(q);return true}
 // 거둔 뒤에 담긴 같은 의자의 세모(보는 쪽이 바뀌어 새로 그리는 뒷면): 점 몇 개는 이미 50 m 밑이라 길게 늘어나 아래층 유리로 초록·검은 기둥처럼 보였음(8층, 12/29) → 마저 거둠
 function late(q){const {o,p,own}=q,g=o.geometry,I=g.index;if(!I)return false
  if(!q.dead){q.dead=new Uint8Array(p.count);q.have=new Set();for(const i of q.hidden)q.dead[i]=1;for(const L of q.tris.values())for(const P of L.values())for(let k=0;k<P.length;k+=3)q.have.add(P[k]*p.count+P[k+1])}
  const D=g.drawRange,A=I.array,end=min(I.count,D.start+(D.count===Infinity?I.count:D.count)),S=q.src.P,dead=q.dead,add=[]
  for(let k=D.start;k+2<end;k+=3){const a=A[k],b=A[k+1],c=A[k+2];if(!dead[a]&&!dead[b]&&!dead[c]||a===b&&b===c||q.have.has(a*p.count+b))continue;const j=own[a];if(j<0||own[b]!==j||own[c]!==j||!q.tris.has(j))continue
   q.have.add(a*p.count+b);let mi=-1;if(Array.isArray(o.material))for(const G of g.groups)if(k>=G.start&&k<G.start+G.count)mi=G.materialIndex
   const L=q.tris.get(j);let P=L.get(mi);if(!P)L.set(mi,P=[]);P.push(a,b,c);add.push(a,b,c)}
  if(!add.length)return false
  for(const i of add)if(!dead[i]){dead[i]=1;q.hidden.push(i);S[i*3]=p.getX(i);S[i*3+1]=p.getY(i);S[i*3+2]=p.getZ(i);p.setXYZ(i,C[own[i]][0]-q.at[0],-50,C[own[i]][1]-q.at[1])}
  const u=p.isInterleavedBufferAttribute?p.data:p;if(u.updateRange)u.updateRange.count=-1;u.needsUpdate=true;build(q);for(const j of f.seat9.pose.keys())if(q.tris.has(j))move(j,seats.chair(f,j));return true}
 function build(q){const {o,g}=q,mats=new Set();for(const L of q.tris.values())for(const k of L.keys())mats.add(k);q.parts?.forEach(m=>{group.remove(m.mesh);m.mesh.geometry.dispose()});q.parts=[]
  for(const mi of mats){const map=new Map(),order=[],own=[],idx=[],span=new Map();for(const [j,L] of q.tris){const P=L.get(mi);if(!P)continue;const a=order.length;for(const i of P){let n=map.get(i);if(n===undefined){map.set(i,n=order.length);order.push(i)}idx.push(n)}span.set(j,[a,order.length])}
   const ng=new T.BufferGeometry(),S=q.src.P;for(const [name,a] of Object.entries(g.attributes)){const s=a.itemSize,A=a.isInterleavedBufferAttribute?a.data.array:a.array,st=a.isInterleavedBufferAttribute?a.data.stride:s,o0=a.isInterleavedBufferAttribute?a.offset:0
     if(name==='position'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{P[k*3]=S[i*3];P[k*3+1]=S[i*3+1];P[k*3+2]=S[i*3+2]});ng.setAttribute(name,new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));continue}
     if(name==='normal'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{v.set(a.getX(i),a.getY(i),a.getZ(i));const l=v.length()>1.5?v.length():1;P[k*3]=v.x/l;P[k*3+1]=v.y/l;P[k*3+2]=v.z/l});ng.setAttribute(name,new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));continue}
     const B=new A.constructor(order.length*s);order.forEach((i,k)=>{for(let t=0;t<s;t++)B[k*s+t]=A[i*st+o0+t]});ng.setAttribute(name,new T.BufferAttribute(B,s,a.normalized))}
   ng.setIndex(order.length>65535?new T.BufferAttribute(new Uint32Array(idx),1):new T.BufferAttribute(new Uint16Array(idx),1))
   const mesh=new T.Mesh(ng,mi<0?o.material:o.material[mi]);mesh.name='의자 '+o.name;mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld);mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;if(Object.prototype.hasOwnProperty.call(o,'onBeforeRender'))mesh.onBeforeRender=o.onBeforeRender;group.add(mesh)
   q.parts.push({mesh,span,P:ng.attributes.position.array.slice(),N:ng.attributes.normal?.array.slice()})
   for(const [j,[a,b]] of span){let t=0;const e=o.matrixWorld.elements,A=ng.attributes.position.array;for(let k=a;k<b;k++)t=max(t,A[k*3+1]*e[5]+e[13]-ground);if(t>.4&&t<1.2){tops.set(j,max(tops.get(j)||0,t));C[j][7]=tops.get(j)}}}
  stats.chairs=max(stats.chairs,q.tris.size);was.clear();changed=true}
 // 낱개 목록: 목록이 새로 담길 때마다 의자에 드는 낱개를 안 보이게 하고, 처음 본 것은 거둠
 function pick(q){const {o,g}=q,B=g.boundingBox,W=o.matrixWorld;let hit=false,fresh=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const e=M.elements;if(!e[0]&&!e[5]&&!e[10]&&!e[1]&&!e[2])continue;M.premultiply(W);const cx=e[12],cy=e[13]-ground,cz=e[14];if(cy<-.3||cy>1.4||!grid.has(floor(cx)*4096+floor(cz)))continue
    let j=-2;for(let k=0;k<8&&j!==-1;k++){v.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(M);const n=wide(v.x,v.y-ground,v.z);j=j===-2||j===n?n:-1}if(j<0||of(e[12],min(.69,max(0,cy)),e[14])!==j||v.set(0,B.max.y,0).applyMatrix4(M).y-ground<.016)continue
    const key=j+':'+[e[12],e[13],e[14],e[0],e[5],e[10]].map(x=>round(x*2e3)).join();if(!q.kept.has(key)){const a={};for(const [n,A] of Object.entries(g.attributes))if(A.isInstancedBufferAttribute)a[n]=Array.from({length:A.itemSize},(_,t)=>A.array[i*A.itemSize+t]);const c=o.instanceColor?[0,1,2].map(t=>o.instanceColor.array[i*3+t]):null;q.kept.set(key,{i,j,m:M.clone(),a,c});fresh=true}
    o.instanceMatrix.array.fill(0,i*16,i*16+15);hit=true}
  if(hit){const r=o.instanceMatrix.updateRange;if(r)r.count=-1;o.instanceMatrix.needsUpdate=true}
  if(fresh){q.parts?.forEach(m=>{group.remove(m.mesh);m.mesh.dispose()});const L=[...q.kept.values()],G=new T.BufferGeometry();G.setIndex(g.index);for(const n of g.groups)G.addGroup(n.start,n.count,n.materialIndex);G.setDrawRange(g.drawRange.start,g.drawRange.count)
   for(const [n,a] of Object.entries(g.attributes)){if(!a.isInstancedBufferAttribute){G.setAttribute(n,a);continue}const s=a.itemSize,A=new a.array.constructor(L.length*s);L.forEach((k,i)=>A.set(k.a[n],i*s));G.setAttribute(n,new T.InstancedBufferAttribute(A,s,a.normalized))}
   const mesh=new T.InstancedMesh(G,o.material,L.length);mesh.name='의자 '+o.name;mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;L.forEach((k,i)=>{mesh.setMatrixAt(i,k.m);if(k.c)mesh.setColorAt(i,new T.Color(...k.c))});group.add(mesh);q.parts=[{mesh,inst:L}];was.clear();changed=true}}
 // 배경을 그리기 바로 전: 새로 담긴 것만 봄
 function scan(){const t=performance.now();root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;let q=E.get(o)
   if(!q){if(!shown(o))return;q=first(o)}const G=o.geometry;if(q.g!==G&&(q.inst||G.attributes.position!==q.p))return
   if(q.inst){const n=o.instanceMatrix.version+o.count*1e7;if(n===q.ver||!shown(o))return;pick(q);q.ver=o.instanceMatrix.version+o.count*1e7;return}
   if(!q.own||!q.wait.size&&!(q.hidden&&(q.calm||0)<60))return;const n=(G.index?.version||0)+(G.drawRange.count===Infinity?0:G.drawRange.count)*1e5+G.id*1e13;if(n===q.ver||!shown(o))return;q.ver=n;if(q.wait.size&&harvest(q))q.dead=null;if(q.hidden)q.calm=late(q)?0:(q.calm||0)+1})
  stats.scans++;stats.ms=max(stats.ms,performance.now()-t)}
 const mine=function(...a){mine.prev?.apply(this,a);try{scan()}catch(e){console.warn('[사람] 의자 떼기',e)}};mine.prev=root.onBeforeRender;root.onBeforeRender=mine
 scene.add(group);redraw()
 function move(j,p){const c=C[j],k=cos(c[2]),s=sin(c[2]),dx=k*p[0]+s*p[1],dz=-s*p[0]+k*p[1],a=cos(p[2]),b=sin(p[2])
  for(const q of E.values())for(const r of q.parts||[]){
   if(r.inst){r.inst.forEach((h,n)=>{if(h.j!==j)return;M.makeTranslation(c[0]+dx,0,c[1]+dz).multiply(new T.Matrix4().makeRotationY(p[2])).multiply(new T.Matrix4().makeTranslation(-c[0],0,-c[1])).multiply(h.m);r.mesh.setMatrixAt(n,M);r.mesh.instanceMatrix.needsUpdate=true});continue}
   const w=r.span.get(j);if(!w)continue;const A=r.mesh.geometry.attributes.position,N=r.mesh.geometry.attributes.normal,X=c[0]-q.at[0],Z=c[1]-q.at[1]
   for(let i=w[0]*3;i<w[1]*3;i+=3){const x=r.P[i]-X,z=r.P[i+2]-Z;A.array[i]=X+dx+a*x+b*z;A.array[i+2]=Z+dz-b*x+a*z;if(N&&(p[2]||r.turned)){const u=r.N[i],l=r.N[i+2];N.array[i]=a*u+b*l;N.array[i+2]=a*l-b*u}}
   if(p[2])r.turned=true;for(const B of N&&r.turned?[A,N]:[A]){r.lo=min(r.lo??1e9,w[0]*3);r.hi=max(r.hi??0,w[1]*3);B.updateRange.offset=r.lo;B.updateRange.count=r.hi-r.lo;B.needsUpdate=true}}}
 return {group,stats,tops,E,scan,get ready(){return stats.scans>0},update(){
   stats.calls=stats.triangles=0;for(const q of E.values())for(const r of q.parts||[]){r.lo=r.hi=undefined;const s=r.mesh.visible=shown(q.o);if(s){stats.calls++;const g=r.mesh.geometry;stats.triangles+=(r.inst?min(g.index?.count??1e9,g.drawRange.count)/3*r.inst.length:g.index.count/3)}}
   for(const [j] of f.seat9.pose)if(!was.has(j))was.set(j,'')
   for(const [j,key] of was){const p=seats.chair(f,j),k=p[0].toFixed(4)+p[1].toFixed(4)+p[2].toFixed(4);if(k===key){if(!f.seat9.pose.has(j))was.delete(j);continue}was.set(j,k);move(j,p)}},
  dispose(){if(root.onBeforeRender===mine)root.onBeforeRender=mine.prev;else for(let h=root.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}
   for(const q of E.values()){if(q.hidden){const S=q.src.P,p=q.p;for(const i of q.hidden)p.setXYZ(i,S[i*3],S[i*3+1],S[i*3+2]);(p.isInterleavedBufferAttribute?p.data:p).needsUpdate=true}
    if(q.inst&&q.kept.size)for(const h of q.kept.values()){const inv=new T.Matrix4().copy(q.o.matrixWorld).invert().multiply(h.m);const e=q.o.instanceMatrix.array;for(let t=-1;t<q.o.count;t++){const i=t<0?h.i:t;if(e[i*16+15]&&!e[i*16]&&!e[i*16+5]&&!e[i*16+10]&&!e[i*16+1]&&!e[i*16+2]&&!e[i*16+12]&&!e[i*16+13]&&!e[i*16+14]){q.o.setMatrixAt(i,inv);break}}q.o.instanceMatrix.needsUpdate=true}
    for(const r of q.parts||[]){if(!r.inst)r.mesh.geometry.dispose();else r.mesh.dispose()}}
   E.clear();scene.remove(group)}}
}
if(typeof module!=='undefined')module.exports={chairView9}
