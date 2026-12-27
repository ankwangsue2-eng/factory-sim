// 배경에 굳어 있는 문짝 떼기(4~17층). 문 자리 안의 그림 조각 가운데 문짝만 골라 제자리에서 돌리거나 밀어 둠 → 그리기 횟수·모양·색 그대로, 층 파일은 안 고침.
// b = 조각의 네모 [문 길이 쪽 T0, 두께 쪽 D0, 높이 Y0, T1, D1, Y1](문 가운데·바닥 기준 m). 문틀·위 가로대·바닥 레일·표지·벽 조각이면 false
function leafPart6(w,b){
 const [t0,d0,y0,t1,d1,y1]=b,h=w/2,{abs,max,min}=Math,edge=max(abs(t0),abs(t1)),inner=t0<=0&&t1>=0?0:min(abs(t0),abs(t1)),D=max(abs(d0),abs(d1)),W=t1-t0
 if(edge>h+.0015||y1<.03||y1>2.42||D>.18)return false // 문틀·벽·바닥 레일
 if(W<.004&&inner>h-.013)return false // 문틀에 붙은 벽 마감 면
 const full=t0<-h+.004&&t1>h-.004 // 문 폭을 다 덮는 것: 위 가로대·바닥 레일
 if(full&&(y0>1.9||y1<.05))return false
 if(y0>=2.05&&(W<.4*h||D>.056||d1-d0>.09))return false // 표지·매다는 고리
 if(d1-d0<.002&&y1-y0<.002&&y0>1.1)return false // 문틀 밑면
 return true}

// 화면: C = 층 장면(B5.C), L = [{q, e}] 움직일 문. 돌려주는 것 = 문마다 set(각 또는 열린 정도), 배경이 다시 채워질 때 again(), 되돌리기 dispose()
function createLeaves6(T,C,L,G){
 const {sin,cos,abs,min,max,hypot,floor,sign,round}=Math,M=new T.Matrix4(),V=new T.Vector3(),cells=new Map(),cell=(x,z)=>(floor(x/2)+512)*4096+floor(z/2)+512,rows=[]
 const loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]],wld=(q,t,n)=>[q.x+q.u[0]*t+q.n[0]*n,q.z+q.u[1]*t+q.n[1]*n]
 for(const q of L){const r={q,parts:[],key:''},R=q.w/2+.3;rows.push(r);const seen=new Set();for(let a=-R;a<=R;a+=.5)for(const n of [-.4,0,.4]){const [x,z]=wld(q,a,n),k=cell(x,z);if(seen.has(k))continue;seen.add(k);(cells.get(k)||cells.set(k,[]).get(k)).push(r)}}
 const boxOf=(q,P)=>{const b=[9,9,9,-9,-9,-9];for(const p of P){const [t,n]=loc(q,p[0],p[2]),y=p[1]-G;b[0]=min(b[0],t);b[1]=min(b[1],n);b[2]=min(b[2],y);b[3]=max(b[3],t);b[4]=max(b[4],n);b[5]=max(b[5],y)}return b}
 const isLeaf=(q,b)=>leafPart6(q.w,b)
 const near=(x,z)=>cells.get(cell(x,z))
 // ── 묶인 그림(꼭짓점)
 function verts(mesh,ids,r,b,item){const P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal,n=ids.length,p=new Float32Array(n*3),m=N&&new Float32Array(n*3);ids.forEach((v,i)=>{p[i*3]=P.getX(v);p[i*3+1]=P.getY(v);p[i*3+2]=P.getZ(v);if(m){m[i*3]=N.getX(v);m[i*3+1]=N.getY(v);m[i*3+2]=N.getZ(v)}});r.parts.push({mesh,ids,p,m,b,item,o:mesh.matrixWorld.elements})}
 function soup(mesh,from,to){// 같은 자리 꼭짓점을 나눠 가진 세모끼리 한 조각
  const g=mesh.geometry,P=g.attributes.position,I=g.index?.array,o=mesh.matrixWorld.elements,tris=new Map(),W=i=>[P.getX(i)*o[0]+o[12],P.getY(i)+o[13],P.getZ(i)*o[10]+o[14]]
  for(let i=from;i+2<to;i+=3){const a=I?I[i]:i;if(I&&a===I[i+1])continue;const H=near(P.getX(a)+o[12],P.getZ(a)+o[14]);if(!H)continue;const y=P.getY(a)+o[13]-G;if(y<-.05||y>2.6)continue;for(const r of H)(tris.get(r)||tris.set(r,[]).get(r)).push([a,I?I[i+1]:i+1,I?I[i+2]:i+2])}
  for(const [r,list] of tris){const id=new Map(),par=[],fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},of=v=>{const k=round(P.getX(v)*1000)+','+round(P.getY(v)*1000)+','+round(P.getZ(v)*1000);let j=id.get(k);if(j==null){j=par.length;par.push(j);id.set(k,j)}return j}
   for(const t of list){const a=fd(of(t[0]));for(const v of [t[1],t[2]]){const c=fd(of(v));if(c!==fd(a))par[c]=fd(a)}}
   const S=new Map();for(const t of list){const k=fd(of(t[0])),s=S.get(k)||S.set(k,new Set()).get(k);for(const v of t)s.add(v)}
   for(const s of S.values()){const ids=[...s],b=boxOf(r.q,ids.map(W));if(isLeaf(r.q,b))verts(mesh,ids,r,b,null)}}}
 C.scene.updateMatrixWorld(true)
 const packed=new Set()
 for(const {mesh,g,indices,ranges} of C.packed||[]){packed.add(mesh);if(!/^R11 (solid|glass)/.test(mesh.name))continue;const P=g.attributes.position,o=mesh.matrixWorld.elements
  for(const a of ranges){const H=near(a.x+o[12],a.z+o[14]);if(!H||a.y+o[13]-G>3.9||a.y+o[13]-G<-.2)continue
   const s=new Set();for(let i=a.start;i<a.start+a.L;i++)s.add(indices[i]);const ids=[...s];for(const r of H){const b=boxOf(r.q,ids.map(v=>[P.getX(v)+o[12],P.getY(v)+o[13],P.getZ(v)+o[14]]));if(isLeaf(r.q,b))verts(mesh,ids,r,b,a)}}}
 // ── 상자 여러 개를 한 번에 그리는 것: 자리표가 다시 채워질 때마다 닫힌 자리를 지금 자리로 바꿔 넣음
 const banks=[]
 function bank(mesh){mesh.geometry.computeBoundingBox();const B=mesh.geometry.boundingBox,A=mesh.instanceMatrix.array,k={mesh,by:new Map(),old:mesh.setMatrixAt,no:new Set()},W=mesh.matrixWorld,iv=new T.Matrix4().copy(W).invert(),key=(a,i)=>round(a[i+12]*500)+','+round(a[i+13]*500)+','+round(a[i+14]*500)+','+round((a[i]+a[i+2])*300)+','+round(a[i+5]*500)
  k.look=(a,i)=>{const H=near(a[i+12]+W.elements[12],a[i+14]+W.elements[14]);if(!H)return null;const id=key(a,i);let p=k.by.get(id);if(p)return p;if(k.no.has(id))return null
   M.fromArray(a,i).premultiply(W);const pts=[];for(let c=0;c<8;c++){V.set(c&1?B.max.x:B.min.x,c&2?B.max.y:B.min.y,c&4?B.max.z:B.min.z).applyMatrix4(M);pts.push([V.x,V.y,V.z])}
   for(const r of H){const b=boxOf(r.q,pts);if(!isLeaf(r.q,b))continue;p={bank:k,b,C:Float32Array.from(a.subarray?a.subarray(i,i+16):a.slice(i,i+16)),now:null,W,iv};p.now=p.C;r.parts.push(p);r.fit=null;k.by.set(id,p);return p}k.no.add(id);return null}
  const boxes=mesh.userData.boxes27;if(boxes){for(const b of boxes){const p=k.look(b.arr,0);if(p)(p.box??=[]).push([b,b.v.clone()])}}/* 같은 자리 상자가 목록에 여러 번 든 것(가까이·멀리 보기용)도 모두 */else for(let j=0;j<mesh.count;j++)k.look(A,j*16)
  mesh.setMatrixAt=function(j,m){const p=k.look(m.elements,0);if(!p||p.now===p.C)return k.old.call(this,j,m);M.fromArray(p.now);k.old.call(this,j,M)};banks.push(k)}
 // ── 이름 없는 낱 그림 하나가 통째로 문짝인 것(11층 42번·5층 51번 직원 카드문: 묶음에도 상자 목록에도 안 든 판 하나 → 전에는 못 찾아 '못 이은 문'이었음, 12/27). 그림 자체의 자리를 옮김
 function whole(mesh){const g=mesh.geometry;if((g.index?g.index.count:g.attributes.position.count)>432)return;let up=mesh;for(;up;up=up.parent)if(!up.visible)return;if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox,W=mesh.matrixWorld,pts=[];for(let c=0;c<8;c++){V.set(c&1?B.max.x:B.min.x,c&2?B.max.y:B.min.y,c&4?B.max.z:B.min.z).applyMatrix4(W);pts.push([V.x,V.y,V.z])}
  const H=near((pts[0][0]+pts[7][0])/2,(pts[0][2]+pts[7][2])/2);if(!H)return;for(const r of H){const b=boxOf(r.q,pts);if(!isLeaf(r.q,b)||b[5]-b[2]<.6)continue;r.parts.push({whole:mesh,b,W0:W.clone(),L0:mesh.matrix.clone(),auto:mesh.matrixAutoUpdate});r.fit=null;return}}
 C.scene.traverse(o=>{if(!o.isMesh||packed.has(o))return;if(o.isInstancedMesh){if(/cabinetry|cube|finishes/.test(o.name))bank(o)}else if(/^\d+F · (glass|finish|pane)/.test(o.name)&&o.geometry.attributes.position)soup(o,0,o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count);else if(!o.name&&o.geometry?.attributes?.position)whole(o)})
 // ── 짝 나누기·미닫이 거리
 function fit(r){const q=r.q,mid=p=>(p.b[0]+p.b[3])/2,slab=r.parts.filter(p=>p.b[5]-p.b[2]>1&&p.b[3]-p.b[0]>.3*q.w/2);r.fit=true;r.two=q.pair>1
  for(const p of r.parts){p.j=r.two?mid(p)<0?-1:1:0;if(!(q.slide||q.kind==='slide'))continue;const dir=r.two?p.j:q.go||1
   const own=slab.filter(s=>!r.two||(mid(s)<0?-1:1)===p.j).sort((a,b)=>{const A=mid(p)<a.b[0]-.02||mid(p)>a.b[3]+.02?1:0,B=mid(p)<b.b[0]-.02||mid(p)>b.b[3]+.02?1:0,D=s=>abs((s.b[1]+s.b[4])/2-(p.b[1]+p.b[4])/2);return A-B||D(a)-D(b)})[0]
   p.shift=own?dir*(q.w/2+(own.b[3]-own.b[0])/2-.03)-mid(own):dir*q.w*.95/(r.two?2:1)}
  if(q.half){r.slab=r.parts.find(p=>p.ids&&p.b[0]<-q.w/2+.02&&p.b[3]>q.w/2-.02&&p.b[5]>2);r.line=r.parts.find(p=>p.ids&&p!==r.slab&&p.b[5]>2&&p.b[3]-p.b[0]<.05&&p.ids.length===r.slab?.ids.length)}}
 // 조각을 돌리거나 밂: th 라디안(여닫이, 부호 = 열리는 쪽) 또는 미닫이 0~1
 const mover=(q,j,p,v)=>{if(q.slide||q.kind==='slide'){return [(t,n)=>[t+p.shift*v,n],0]}
  const l=j||q.leaf||q.h||-1,h=q.hu??l*(q.w/2-.042),c=cos(v),s=sin(v);return [(t,n)=>{const a=(h-t)*l;return [h-l*(a*c-n*s),a*s+n*c]},(a,n)=>{a*=-l;return [-l*(a*c-n*s),a*s+n*c]}]}
 const dirty=new Set()
 function place(p,q,j,v){const zero=!(abs(v)>1e-4),[F,R]=mover(q,j,p,v)
  if(p.whole){const m=p.whole;if(zero){m.matrix.copy(p.L0);m.matrixAutoUpdate=p.auto}else{const O=wld(q,...F(...loc(q,0,0))),X=wld(q,...F(...loc(q,1,0))),Z=wld(q,...F(...loc(q,0,1)));M.set(X[0]-O[0],0,Z[0]-O[0],O[0],0,1,0,0,X[1]-O[1],0,Z[1]-O[1],O[1],0,0,0,1);const c=new T.Matrix4().copy(p.W0).premultiply(M);if(m.parent)c.premultiply(new T.Matrix4().copy(m.parent.matrixWorld).invert());m.matrixAutoUpdate=false;m.matrix.copy(c)}m.updateMatrixWorld(true);return}
  if(p.ids){const g=p.mesh.geometry,P=g.attributes.position,N=g.attributes.normal,o=p.o;if(p.item){p.item.closed0??=p.item.closed;p.item.closed=zero&&p.item.closed0}
   for(let i=0;i<p.ids.length;i++){const k=i*3,id=p.ids[i];if(zero){P.setXYZ(id,p.p[k],p.p[k+1],p.p[k+2]);if(p.m)N.setXYZ(id,p.m[k],p.m[k+1],p.m[k+2]);continue}
    const [t,n]=loc(q,p.p[k]+o[12],p.p[k+2]+o[14]),[x,z]=wld(q,...F(t,n));P.setXYZ(id,x-o[12],p.p[k+1],z-o[14])
    if(p.m&&R){const a=p.m[k]*q.u[0]+p.m[k+2]*q.u[1],b=p.m[k]*q.n[0]+p.m[k+2]*q.n[1],[c,d]=R(a,b);N.setXYZ(id,c*q.u[0]+d*q.n[0],p.m[k+1],c*q.u[1]+d*q.n[1])}}
   dirty.add(P);if(p.m&&R)dirty.add(N)}
  else{const was=p.now;if(zero)p.now=p.C;else{const O=wld(q,...F(...loc(q,0,0))),X=wld(q,...F(...loc(q,1,0))),Z=wld(q,...F(...loc(q,0,1)));M.set(X[0]-O[0],0,Z[0]-O[0],O[0],0,1,0,0,X[1]-O[1],0,Z[1]-O[1],O[1],0,0,0,1);const c=new T.Matrix4().fromArray(p.C).premultiply(p.W).premultiply(M).premultiply(p.iv);p.now=Float32Array.from(c.elements)}
   if(p.box){const N=p.now;for(const [b,v0] of p.box){for(let i=0;i<16;i++)b.arr[i]=N[i];b.v.set(v0.x+N[12]-p.C[12],v0.y+N[13]-p.C[13],v0.z+N[14]-p.C[14])}return} // 층이 장마다 자리표를 새로 쓰는 상자(15층): 원본 자리와 가려 빼기용 가운데를 고침 → 앞면 고르기·칸 바꾸기는 층의 같은 코드가 함
   const A=p.bank.mesh.instanceMatrix.array,n=p.bank.mesh.count,hit=i=>abs(A[i+12]-was[12])<2e-4&&abs(A[i+13]-was[13])<2e-4&&abs(A[i+14]-was[14])<2e-4&&abs(A[i+5]-was[5])<2e-4&&abs(A[i]-was[0])<2e-4;let j=p.at??-1;if(!(j>=0&&j<n&&hit(j*16))){j=-1;for(let i=0;i<n;i++)if(hit(i*16)){j=i;break}}p.at=j;if(j>=0){A.set(p.now,j*16);dirty.add(p.bank.mesh.instanceMatrix)}}}
 // 두 짝이 한 판으로 그려진 카드문: 가운데 줄 조각을 여는 짝으로 쓰고, 큰 판은 남은 반쪽으로 줄임
 function halves(r,j,v){const {slab:s,line:l,q}=r;if(!s||!l)return;const g=s.mesh.geometry,at=g.attributes,cp=['color','finish'].map(k=>at[k]).filter(Boolean);l.keep??=cp.map(a=>l.ids.map(i=>Array.from({length:a.itemSize},(_,c)=>a.array[i*a.itemSize+c])))
  const half=(p,k)=>{const o=p.o,t=loc(q,p.p[k]+o[12],p.p[k+2]+o[14]);return t}
  if(!v){place(s,q,0,0);place(l,q,0,0);cp.forEach((a,c)=>{l.ids.forEach((i,k)=>a.array.set(l.keep[c][k],i*a.itemSize));dirty.add(a)});return}
  const set=(p,k,t,n,y)=>{const [x,z]=wld(q,t,n);p.mesh.geometry.attributes.position.setXYZ(p.ids[k],x-p.o[12],y,z-p.o[14])},[F]=mover(q,j,s,v)
  for(let k=0;k<s.ids.length;k++){const [t,n]=half(s,k*3);set(s,k,t*j>0?-.003*j:t,n,s.p[k*3+1]);const [a,b]=half(l,k*3),T0=a>0?1:-1,t2=T0*j>0?j*(q.w/2-.006):.003*j,n2=(b>0?1:-1)*.037;set(l,k,...F(t2,n2),l.p[k*3+1]);cp.forEach(a=>{for(let c=0;c<a.itemSize;c++)a.array[l.ids[k]*a.itemSize+c]=a.array[s.ids[k]*a.itemSize+c]})}
  for(const i of [s,l])if(i.item){i.item.closed0??=i.item.closed;i.item.closed=false}dirty.add(at.position);cp.forEach(a=>dirty.add(a))}
 // th = [왼짝, 오른짝] 각(부호 = 열리는 쪽) 또는 미닫이 열린 정도
 function set(r,th){if(!r.fit)fit(r);const q=r.q,key=th.map(v=>v.toFixed(3)).join()+'/'+r.parts.length;if(key===r.key)return false;r.key=key;r.th=th
  for(const p of r.parts){if(p===r.slab||p===r.line)continue;const j=p.j,v=r.two?th[j>0?1:0]:max(th[0],th[1])||min(th[0],th[1]);place(p,q,j,v)}
  if(r.slab)halves(r,abs(th[1])>abs(th[0])?1:-1,abs(th[1])>abs(th[0])?th[1]:th[0])
  return true}
 const flush=()=>{for(const a of dirty)a.needsUpdate=true;dirty.clear()}
 return {rows,set,flush,has:q=>{const r=rows.find(r=>r.q===q);return !!r&&r.parts.length>0},of:q=>rows.find(r=>r.q===q),dispose(){for(const r of rows)if(r.th){r.key='';set(r,[0,0])}flush();for(const k of banks)k.mesh.setMatrixAt=k.old}}}
