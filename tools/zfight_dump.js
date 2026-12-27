// 그 자세에서 실제로 그려지는 세모를 모두(세계 좌표) 모아 보냄
async(o)=>{const T=THREE,out=[],skip={},orig=R.renderBufferDirect,H=o.org
 const seen=new Set();let mats=new Map()
 R.renderBufferDirect=function(cam,scene,g,m,obj,grp){
  try{grab(cam,scene,g,m,obj,grp)}catch(e){skip['오류 '+obj.name+' '+e.message]=1}
  return orig.call(this,cam,scene,g,m,obj,grp)}
 const MAX=o.max||12e6;let total=0
 const comp=(a,i,k)=>k===0?a.getX(i):k===1?a.getY(i):k===2?a.getZ(i):a.getW(i)
 function grab(cam,scene,g,m,obj,grp){
  if(!scene||!cam.isOrthographicCamera||cam.right-cam.left<2.5||!obj.isMesh)return
  const why=n=>{const k=n+' '+(obj.name||obj.parent?.name||'?');skip[k]=(skip[k]||0)+1}
  if(m.depthWrite===false)return why('깊이안씀')
  if(m.depthTest===false)return why('깊이안봄')
  if(m.polygonOffset)return why('밀어둠')
  if(m.colorWrite===false)return why('색안씀')
  if(obj.isSkinnedMesh)return why('뼈대')
  const vsrc=m.isShaderMaterial?m.vertexShader:'';if(/gl_Position\.z\s*[-+]?=/.test(vsrc))return why('셰이더로밀어둠')
  const key=obj.id+'/'+(grp?grp.materialIndex:0)+'/'+g.id+'/'+g.drawRange.start+'/'+g.drawRange.count+'/'+m.side;if(seen.has(key))return;seen.add(key)
  const P=g.attributes.position;if(!P)return why('자리없음')
  const inst=obj.isInstancedMesh?obj.count:1;if(g.isInstancedBufferGeometry&&!obj.isInstancedMesh)return why('특수묶음')
  const idx=g.index,n0=idx?idx.count:P.count,s=Math.max(g.drawRange.start,grp?grp.start:0),e=Math.min(n0,g.drawRange.start+g.drawRange.count,grp?grp.start+grp.count:1e12),nt=Math.floor((e-s)/3)
  if(!(nt>0)||!inst)return
  const an=Object.keys(g.attributes),cn=m.isShaderMaterial?an.find(k=>/^(tone8|tone9|tone10|tint|tint8|tone|coating|paint2|finish|enamel|color10|palette|albedo)$/.test(k)&&g.attributes[k].itemSize>2)||an.find(k=>/^(color|rgba|paint|hue|col)$/.test(k)):an.find(k=>k==='color'),C=cn&&g.attributes[cn],uvA=g.attributes.uv,pn=an.find(k=>/^panel8?$/.test(k)),PN=pn&&g.attributes[pn]
  const SL=g.attributes.slot;const cInst=C&&C.isInstancedBufferAttribute,W=obj.matrixWorld,M=new T.Matrix4(),v=[new T.Vector3,new T.Vector3,new T.Vector3],mc=m.color||{r:1,g:1,b:1},cap=nt*inst
  let F=new Float32Array(Math.min(cap,3e5)*16),k=0;const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),sp=new T.Sphere()
  if(!g.boundingSphere)try{g.computeBoundingSphere()}catch{}
  for(let q=0;q<inst;q++){M.copy(W);if(obj.isInstancedMesh){const L=new T.Matrix4();obj.getMatrixAt(q,L);M.multiply(L);if(inst>50&&g.boundingSphere){sp.copy(g.boundingSphere).applyMatrix4(M);sp.radius+=.3;if(!fr.intersectsSphere(sp))continue}}
   const flip=M.determinant()<0,IM=obj.isInstancedMesh?obj.instanceMatrix.array:null,ea=IM?Math.floor(IM[q*16+12]*200+.5)*.31+Math.floor(IM[q*16+13]*200+.5)*.47+Math.floor(IM[q*16+14]*200+.5)*.83:0,each=ea-Math.floor(ea)
   let ic=obj.instanceColor?[obj.instanceColor.getX(q),obj.instanceColor.getY(q),obj.instanceColor.getZ(q)]:[1,1,1]
   for(let t=0;t<nt;t++){const a=s+3*t,ii=[0,1,2].map(j=>idx?idx.getX(a+j):a+j)
    for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,ii[j]).applyMatrix4(M)
    if(flip){const x=v[1].clone();v[1].copy(v[2]);v[2].copy(x);const y=ii[1];ii[1]=ii[2];ii[2]=y}
    const ex=v[1].x-v[0].x,ey=v[1].y-v[0].y,ez=v[1].z-v[0].z,fx=v[2].x-v[0].x,fy=v[2].y-v[0].y,fz=v[2].z-v[0].z
    if(Math.hypot(ey*fz-ez*fy,ez*fx-ex*fz,ex*fy-ey*fx)<4e-5)continue
    if(k*16+16>F.length){const G=new Float32Array(F.length*2);G.set(F);F=G}
    let w=k*16;for(let j=0;j<3;j++){F[w++]=v[j].x-H[0]+(SL?1000*(1+SL.getX(ii[j])):0);F[w++]=v[j].y-H[1];F[w++]=v[j].z-H[2]}
    const ci=cInst?q:ii[0],c=[mc.r*ic[0],mc.g*ic[1],mc.b*ic[2]];if(C&&(m.isShaderMaterial||m.vertexColors||cInst)){for(let j=0;j<3;j++)c[j]*=comp(C,ci,j)}
    let fx8=C&&C.itemSize>3?comp(C,ci,3):/^실내 \d+F · (멀리|가까이)$/.test(obj.name)&&C?Math.round(C.getZ(ii[0])*(C.normalized&&C.getZ(ii[0])>1?1:255))%4:0
    F[w++]=((Math.min(255,Math.max(0,c[0]*255+.5))|0)*65536+(Math.min(255,Math.max(0,c[1]*255+.5))|0)*256+(Math.min(255,Math.max(0,c[2]*255+.5))|0));F[w++]=fx8
    const tex=m.map||m.isShaderMaterial
    for(let j=0;j<2;j++){let U=0,VV=0;if(tex&&uvA){U=uvA.getX(ii[j]);VV=uvA.getY(ii[j]);if(PN){const pi=PN.isInstancedBufferAttribute?q:ii[j];U=PN.getX(pi)+U*PN.getZ(pi);VV=PN.getY(pi)+VV*PN.getW(pi)}}F[w++]=U;F[w++]=VV}
    F[w++]=each;k++}
  }
  if(!k)return;total+=k;if(total>MAX)throw Error('너무 많음')
  let path=obj.name;for(let p=obj.parent;p&&p!==scene;p=p.parent)if(p.name)path=p.name+' › '+path
  const mk=m.uuid;if(!mats.has(mk))mats.set(mk,mats.size)
  out.push({h:{id:obj.id,name:path,mat:mats.get(mk),mname:m.name||m.type,side:m.side,tr:m.transparent,tex:!!(m.map||m.isShaderMaterial),alphaTest:m.alphaTest,leaf:obj.name,inst:!!obj.instanceColor&&!m.isShaderMaterial,tie:!!obj.instanceColor&&!m.isShaderMaterial||!!C&&(!!m.vertexColors||m.isShaderMaterial&&/^(tone8|tone9|tone10|tone|tint|coating|paint2|finish|enamel)$/.test(cn)),n:k,attrs:an.join(','),wide:/^Wide/.test(obj.name)},F:F.subarray(0,k*16)})
 }
 try{for(const q of o.poses){seen.clear();out.length=0;total=0;finishInertia();armed=false;view=-2;setPose(q.pose);dirty=true
   if(lower){for(let i=0;i<2;i++){B5.pose(q.pose);if(i){seen.clear();out.length=0;total=0}B5.render(b5Time)}}else {dirty=true;draw(0)}
   const h=new TextEncoder().encode(JSON.stringify({pose:q.pose,org:H,draws:out.map(d=>d.h),skip})),pad=(4-(h.length%4))%4
   const b=new Blob([new Uint32Array([h.length+pad]),h,new Uint8Array(pad).fill(32),...out.map(d=>d.F)])
   await fetch('/'+q.name,{method:'POST',body:b});q.tri=total;q.calls=out.length}
 }finally{R.renderBufferDirect=orig}
 return {poses:o.poses.map(q=>[q.name,q.tri,q.calls]),skip}}
