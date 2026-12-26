'use strict';
const PICK=['brand','desk','security','cleaner'],MM=.001
// ---- 동작 정의: walk=원본 걸음, idle/work=원본, sitdown/sit=새로 만든 동작
const HZ=375 // 앉았을 때 발이 엉덩이보다 앞에 있는 거리(mm)
let theta=0,arc=null
function setBend(th){theta=th;arc=[[0,0,0]];let y=0,z=0;for(let d=0;d<600;d+=5){const p=th*smooth(0,130,d+2.5);y-=5*cos(p);z+=5*sin(p);arc.push([y,z,th*smooth(0,130,d+5)])}}
function bendP(p){ // 엉덩이 아래로 늘어진 천을 허벅지 방향으로 굽힘
 if(p.y>=0||!theta)return p
 const d=min(595,-p.y)/5,i=floorI(d),u=d-i,A=arc[i],B=arc[i+1]||A,y=mix(A[0],B[0],u),z=mix(A[1],B[1],u),f=mix(A[2],B[2],u)
 return V(p.x,max(y+p.z*sin(f),mix(-600,-92,smooth(.9,1.45,theta))),z+p.z*cos(f))}
const floorI=Math.floor
function sitClip(p){ // p 0 서 있음(의자 앞) → 1 앉음
 const e=ease(p),lean=.42*sin(PI*sat(p))+.03*e
 const C={hip(h){h.z+=mix(HZ,-6,e);h.y=mix(h.y,496,e)},
  leg(s,h,shoe,j){
   shoe.position.z+=HZ;shoe.position.x*=mix(1,1.22,e);shoe.rotation.y*=mix(1,.6,e)
   h.y-=58*e;h.x*=mix(1,1.05,e)
   const q=chain(h,shoe.position,396,348,V(.05*s,.12*e,1)),k=smooth(0,.35,p);j.copy(q);j.z=mix(mix((h.z+shoe.position.z)*.5,q.z,.35),q.z,k)
   if(s===-1)setBend(atan2(j.z-h.z,h.y-j.y)*smooth(0,.3,p))
  },
  bend:bendP,
  skirt(g,hip){const P=g.children[0].geometry.attributes.position
   for(let i=0;i<P.count;i++){const q=bendP(V(P.getX(i),P.getY(i),P.getZ(i)));P.setXYZ(i,q.x*(1+.05*e),q.y,q.z)}
   P.needsUpdate=true;g.children[0].geometry.computeVertexNormals()},
  over(f,hip,id){
   f.lean(lean);f.nod(.03-.5*lean+.03*e,.07*sin(tau*f.t/6.4)*e)
   for(const s of [-1,1]){
    const hang=[s*178,hip.y-95,hip.z+30+120*sin(PI*e)],lap=[s*92,hip.y+88,hip.z+262]
    const q0=Q().setFromEuler(new T.Euler(-.09,s*(PI/2-.13),.19*s,'XZY')),q1=Q().setFromEuler(new T.Euler(-1.45,s*-.12,0))
    f.arm(s,vec(hang).lerp(vec(lap),e),q0.slerp(q1,e),mix(.4,.12,e),1,[s*.75,-.6,-.7],1-e*.6)
   }}}
 return C}
let gloveRel=null
const LEG={}
const WALK={walk:true,leg(s,h,shoe,j){LEG[s]=[h.clone(),j.clone(),shoe.position.clone()]},
 skirt(g,hip){g.userData.fit([],false,0,[],hip) // 다리 자리만큼 치마를 국소로 밀어냄
  const P=g.children[0].geometry.attributes.position
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y>-120)continue
   const w=smooth(-120,-230,y)
   for(const s of [-1,1]){const [h,j,b]=LEG[s],Y0=y+hip.y,up=Y0>j.y,A=up?h:j,B=up?j:b,t=sat((A.y-Y0)/(A.y-B.y)),cx=mix(A.x,B.x,t)-hip.x,cz=mix(A.z,B.z,t)-hip.z,d=(x-cx)/112;if(abs(d)>=1)continue
    const r=68*sqrt(1-d*d)+9;if(z>0)z=mix(z,max(z,cz+r),w);else z=mix(z,min(z,cz-r),w)}
   P.setZ(i,z)}
  P.needsUpdate=true;g.children[0].geometry.computeVertexNormals()},
 over(f,hip,id,slots){f.nod(.03,.03*sin(f.a))
 if(id==='cleaner'){const h=slots[1];h.rot.setFromEuler(new T.Euler(-.105-.5*(h.wrist.z/240),.70,.17));h.curl=.98;h.rest=0;h.wrist.x+=10}},post(root){
 if(root.userData.cart)root.userData.cart.visible=false
 if(root.userData.id!=='cleaner'||!gloveRel)return
 const g=root.userData.gl,h=root.userData.arms.find(a=>a.s===1).hand;h.updateMatrix()
 const m=new T.Matrix4().multiplyMatrices(h.matrix,gloveRel);m.decompose(g.position,g.quaternion,g.scale)}}
function clipsOf(id){
 const L=[{n:'walk',N:24,dur:1.12,loop:1,at:i=>[WALK,true,i/24*(ROLES[id].walk?ROLES[id].duration:1)*1,1]},
  {n:'idle',N:16,dur:6.4,loop:1,blend:4,at:i=>[null,false,i/16*6.4]}]
 if(id==='security')L.push({n:'work',N:64,dur:4.48,loop:1,walk:4,at:i=>[{walk:true},true,i/64*4.48]})
 else if(id==='cleaner')L.push({n:'work',N:24,dur:1.04,loop:1,walk:1,at:i=>[null,true,i/24*1.04]})
 else L.push({n:'work',N:36,dur:ROLES[id].duration,loop:1,at:i=>[null,true,i/36*ROLES[id].duration]})
 if(id!=='cleaner'){L.push({n:'sitdown',N:12,dur:1.1,at:i=>[sitClip(i/11),false,0]},{n:'sit',N:12,dur:6.4,loop:1,at:i=>[sitClip(1),false,i/12*6.4]})}
 return L}
function pose(root,id,c,i){
 const [cl,act,t]=c.at(i);window.CLIP=cl
 if(c.n==='walk'&&!ROLES[id].walk){const d=ROLES[id].duration,ud=root.userData;ud.update(true,i/24*d)}
 else root.userData.update(act,t)
 window.CLIP=null;root.updateMatrixWorld(true)}
// ---- 굽기
const maps=new Map() // 역할별 그림판
function b64(u8){let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
const toS=x=>x<=.0031308?x*12.92:1.055*pow(x,1/2.4)-.055
function oct(x,y,z){const l=abs(x)+abs(y)+abs(z)||1;x/=l;y/=l;if(z<0){const a=(1-abs(y))*(x<0?-1:1),b=(1-abs(x))*(y<0?-1:1);x=a;y=b}return [Math.round((x*.5+.5)*255),Math.round((y*.5+.5)*255)]}
const qz=v=>max(0,min(65535,Math.round((v+2)/4*65535)))
let ATL=null
function newAtlas(){ATL={list:[],face:null}}
function atlasAdd(tex,isFace){ // 자리만 잡음
 if(isFace&&ATL.face)return ATL.face
 let e=ATL.list.find(e=>e.tex.image===tex.image);if(e)return e
 e={tex,w:tex.image.width,h:tex.image.height};ATL.list.push(e);if(isFace)ATL.face=e;return e}
function atlasPack(W=1024,H=1024){
 let k=1;for(;;k*=.93){let x=8,y=8,row=0,ok=true
  for(const e of [...ATL.list].sort((a,b)=>b.h-a.h)){let w=Math.round(e.w*k),h=Math.round(e.h*k);if(x+w+6>W){x=8;y+=row+6;row=0}if(y+h+4>H){ok=false;break}e.r=[x,y,w,h];x+=w+6;row=max(row,h)}
  if(ok)break}
 const cn=document.createElement('canvas');cn.width=W;cn.height=H;const g=cn.getContext('2d')
 g.imageSmoothingQuality='high'
 for(const e of ATL.list){const [x,y,w,h]=e.r;for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2]])if(!e.alpha)g.drawImage(e.tex.image,x+dx,y+dy,w,h);if(!e.alpha)g.clearRect(x,y,w,h);g.drawImage(e.tex.image,x,y,w,h)}
 g.fillStyle='#fff';g.fillRect(0,0,6,6)
 return {url:cn.toDataURL('image/webp',.92),k,W,H}}
function bakeOne(id,lod){
 const root=makeStaff(id,lod);root.updateMatrixWorld(true)
 if(id==='cleaner'){ // 손에 든 장갑을 걷기에서도 손에 붙임
  root.userData.update(false,0);let gl=null
  const hand=root.userData.arms.find(a=>a.s===1).hand;hand.updateMatrix()
  const want=hand.position.clone()
  root.traverse(o=>{if(/rubber gauntlets/.test(o.name))gl=o})
  root.userData.gl=gl;root.traverse(o=>{if(/rolling trolley/.test(o.name))root.userData.cart=o});if(gl){gl.updateMatrix();gloveRel=hand.matrix.clone().invert().multiply(gl.matrix)}else gloveRel=null
 }
 const clips=clipsOf(id),frames=[];let base=0
 for(const c of clips){c.base=base;base+=c.N}
 const F=base,ms=[];root.traverse(o=>{if(o.isMesh)ms.push(o)})
 const mm=new T.Matrix4().makeScale(MM,MM,MM),info=ms.map(o=>({o,M:[],vis:[],p0:null,def:false}))
 const isVis=o=>{for(let q=o;q;q=q.parent)if(!q.visible&&q!==root)return false;return true}
 const all=[] // [프레임, clip, i, 섞을 비율, 다른 i]
 const each=(cb)=>{for(const c of clips)for(let i=0;i<c.N;i++){pose(root,id,c,i);cb(c.base+i,0);const m=c.blend?i-(c.N-c.blend):-1;if(m>=0){pose(root,id,c,i-c.N);cb(c.base+i,(m+1)/(c.blend+1))}}}
 each((f,w)=>{for(const n of info){
  const M=mm.clone().multiply(n.o.matrixWorld),v=isVis(n.o)&&abs(M.determinant())>1e-16
  if(!w){n.M[f]=M;n.vis[f]=v}else for(let k=0;k<16;k++)n.M[f].elements[k]=mix(n.M[f].elements[k],M.elements[k],w)
  const a=n.o.geometry.attributes.position.array
  if(!n.p0)n.p0=a.slice();else if(!n.def){for(let k=0;k<a.length;k++)if(abs(a[k]-n.p0[k])>.02){n.def=true;break}}
 }})
 // 뼈 묶기
 const bones=new Map
 for(const n of info){n.f0=n.vis.indexOf(true);if(n.f0<0){n.skip=true;continue}
  if(n.def)continue
  const inv=n.M[n.f0].clone().invert(),B=n.M.map((m,f)=>n.vis[f]?m.clone().multiply(inv):null)
  const key=B.map(b=>b?b.elements.map((x,k)=>x.toFixed(k>11?3:2)).join():'x').join('|').replace(/-0\.0+(?=[,|]|$)/g,'0')
  if(!bones.has(key))bones.set(key,{B,i:bones.size});n.bone=bones.get(key).i}
 const nb=bones.size
 // 정점: 변형되는 모양은 정점 표(VAT), 나머지는 뼈
 const vatGeo=new Map;let NV=0
 for(const n of info)if(!n.skip&&n.def){const g=n.o.geometry;if(!vatGeo.has(g)){vatGeo.set(g,{base:NV,n:g.attributes.position.count,own:n});NV+=g.attributes.position.count}}
 const P=[],C=[],MT=[],N=[],UV=[],front=[],dbl=[];let warn=[]
 for(const n of info){if(n.skip)continue
  const g=n.o.geometry,m=n.o.material,at=g.attributes,ct=at.position.count,b0=P.length/4,ink=!!n.o.userData.ink
  if(m.transparent){warn.push('투명 뺌 '+n.o.name);continue}
  const col0=ink?m.uniforms.c.value:(m.color||col(0xffffff)),vc=m.vertexColors&&at.color&&!ink
  const face=n.o.name==='Complexion'&&!ink,flat=!!m.isMeshBasicMaterial
  const e=m.map&&!ink?atlasAdd(m.map,face):null;if(e){e.alpha=e.alpha||m.alphaTest>0;if(m.map.encoding!==T.sRGBEncoding)warn.push('선형그림')}
  const rgh=ink?1:m.roughness??1,met=ink?0:m.metalness??0,kd=ink||flat?0:face?.68:1,ke=ink||flat?1:face?.335:0
  if(n.f0!==0||true)pose(root,id,clips.find(c=>n.f0>=c.base&&n.f0<c.base+c.N),n.f0-clips.find(c=>n.f0>=c.base&&n.f0<c.base+c.N).base)
  const M=n.def?null:n.M[n.f0],nm=M&&new T.Matrix3().getNormalMatrix(M),v=V(),vb=n.def?vatGeo.get(g).base:0
  const srcP=n.o.geometry.attributes.position,srcN=n.o.geometry.attributes.normal
  for(let i=0;i<ct;i++){
   if(n.def){P.push(vb+i,0,0,65535);N.push(128,128,ink?min(255,Math.round(m.uniforms.w.value*60)):0,0)}
   else{v.fromBufferAttribute(srcP,i).applyMatrix4(M);P.push(qz(v.x),qz(v.y),qz(v.z),n.bone);v.fromBufferAttribute(srcN,i).applyMatrix3(nm).normalize();N.push(...oct(v.x,v.y,v.z),ink?min(255,Math.round(m.uniforms.w.value*60)):0,0)}
   const r=vc?at.color.getX(i)*col0.r:col0.r,gg=vc?at.color.getY(i)*col0.g:col0.g,bb=vc?at.color.getZ(i)*col0.b:col0.b
   for(const x of [r,gg,bb])C.push(Math.round(255*toS(sat(x/1.3))));C.push(e&&e.alpha?255:0)
   MT.push(Math.round(rgh*255),Math.round(met*255),Math.round(kd*255),Math.round(ke*255))
   UV.push(e?[e,at.uv.getX(i),at.uv.getY(i)]:null)
  }
  const ix=g.index,ic=ix?ix.count:ct,rng=g.drawRange,out=(!ink&&m.side===T.DoubleSide)||lod>0?dbl:front
  if(ink&&lod>0)continue
  for(let i=0;i<ic;i+=3){let a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;if(a===b||b===c||a===c)continue
   if(ink||(!ink&&m.side===T.BackSide))[b,c]=[c,b];out.push(b0+a,b0+b,b0+c)}
 }
 const VAT=new Uint16Array(NV*F*4),BM=new Float32Array(nb*12*F),tmpP=new Float32Array(NV*3),tmpN=new Float32Array(NV*3),acc=V()
 for(const {B,i} of bones.values())for(let f=0;f<F;f++){const e=B[f]&&B[f].elements;if(e)for(let r=0;r<3;r++)for(let c=0;c<4;c++)BM[(f*nb+i)*12+r*4+c]=e[c*4+r]}
 each((f,w)=>{for(const [g,s] of vatGeo){
   const M=mm.clone().multiply(s.own.o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal,ok=s.own.vis[f]
   for(let i=0;i<s.n;i++){const k=(s.base+i)*3;acc.fromBufferAttribute(p,i).applyMatrix4(M);if(!ok)acc.set(0,0,0)
    if(w){acc.x=mix(tmpP[k],acc.x,w);acc.y=mix(tmpP[k+1],acc.y,w);acc.z=mix(tmpP[k+2],acc.z,w)}
    tmpP[k]=acc.x;tmpP[k+1]=acc.y;tmpP[k+2]=acc.z
    const o=(f*NV+s.base+i)*4;VAT[o]=qz(acc.x);VAT[o+1]=qz(acc.y);VAT[o+2]=qz(acc.z)
    acc.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();const [a,b]=oct(acc.x,acc.y,acc.z);VAT[o+3]=a*256+b}}})
 // 디딘 발 미끄러짐 재기용: 걷기에서 신발 뼈의 앞뒤 자리
 const sz=FIT[id][2],strideWalk=4*(id==='cleaner'?205:ROLES[id].skirt?185:266)*sz*MM
 let bad=0;for(const x of BM)if(!isFinite(x))bad++
 const res={id,lod,F,nb,NV,nv:P.length/4,front:front.length,dbl:dbl.length,stride:strideWalk,clips:clips.map(({n,N,dur,loop,walk,base})=>({n,N,dur,loop:!!loop,walk:n==='walk'?1:walk||0,base})),warn:[...new Set(warn)],bad,
  _:{P:new Uint16Array(P),C:new Uint8Array(C),MT:new Uint8Array(MT),N:new Uint8Array(N),I:new Uint32Array([...[],...front.concat(dbl)]),VAT,BM},UV}
 root.traverse(o=>{if(o.geometry)o.geometry.dispose()})
 return res}
let CUR=[]
window.bakeRole=function(id){newAtlas();CUR=[0,1,2].map(l=>bakeOne(id,l));const at=atlasPack()
 for(const r of CUR){const u=new Uint16Array(r.nv*2);r.UV.forEach((q,i)=>{let x=3/at.W,y=3/at.H;if(q){const [e,a,b]=q,[rx,ry,rw,rh]=e.r;x=(rx+sat(a)*rw)/at.W;y=(ry+(1-sat(b))*rh)/at.H}u[i*2]=Math.round(x*65535);u[i*2+1]=Math.round(y*65535)});r._.UV=u;delete r.UV}
 return {atlas:at.url,k:at.k,maps:ATL.list.map(e=>[e.w,e.h,e.r,!!e.alpha]),meta:CUR.map(({_,...m})=>m)}}
window.getBuf=(l,k)=>{const a=CUR[l]._[k];return b64(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))}
window.ready=true
