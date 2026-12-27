/* AN'S floorperf37 | THREE r147 | ci/30 실내. 원본 정점과 인덱스 순서를 유지한다.
   Worker also loads this pack as its own entry point. No external modules. */
;(function(G){
'use strict'
const {min,max,abs,ceil,floor}=Math
// Index stream in -> strict subsequence out. Coordinates in framebuffer
// pixels relative to first sample centre. Never interpolate attributes.
function solve37(job){
 if(job.racks)return packRows(job)
 const {src,idx,stride,offset,begin,end,nv,mat:m,w,h,eps:e,side,opaque,ms}=job
 const packet=192, xyz=new Float32Array(nv*3),eZ=job.padZ
 const depth=opaque&&!ms&&w*h<=1900000?new Float32Array(w*h).fill(2):null
 const zone=new Float32Array(6*ceil((end-begin)/packet))
 let P=0
 for(let i=offset;i<nv*stride+offset;i+=stride){
  const x=src[i],y=src[i+1],z=src[i+2]
  xyz[P++]=x*m[0]+y*m[1]+z*m[2]+m[3]
  xyz[P++]=x*m[4]+y*m[5]+z*m[6]+m[7]
  xyz[P++]=x*m[8]+y*m[9]+z*m[10]+m[11]
 }
 const interior=enclosed37(job)
 const n=end-begin,Out=idx?idx.constructor:(nv<65535?Uint16Array:Uint32Array)
 const list=new Out(n)
 let at=0,inside=0,degen=0,back=0,blank=0,cover=0,outside=0,blocks=0,hidden=0
 // A cell occludes only when its sample lies strictly inside an uncut
 // depth-writing opaque triangle. Store its *farthest* depth + margin.
 // No material with alpha/clip/discard or custom depth is used as a wall.
 function solid(i){
  const ai=(idx?idx[i]:i)*3,bi=(idx?idx[i+1]:i+1)*3,ci=(idx?idx[i+2]:i+2)*3
  const a=xyz[ai],b=xyz[ai+1],c=xyz[bi],d=xyz[bi+1],f=xyz[ci],g=xyz[ci+1]
  const span=(c-a)*(g-b)-(d-b)*(f-a)
  if(abs(span)<.15||(side&&side*span<0))return
  const z=max(xyz[ai+2],xyz[bi+2],xyz[ci+2])+eZ
  if(z>=1||min(xyz[ai+2],xyz[bi+2],xyz[ci+2])< -1+eZ)return
  let L=max(0,ceil(min(a,c,f)+e)),R=min(w-1,floor(max(a,c,f)-e)),B=max(0,ceil(min(b,d,g)+e)),U=min(h-1,floor(max(b,d,g)-e))
  if(L>R||B>U||(U+1-B)*(R+1-L)>48000)return
  const s=span>0?1:-1,E=2*e
  const q0=E*(abs(c-a)+abs(d-b)+E),q1=E*(abs(f-c)+abs(g-d)+E),q2=E*(abs(a-f)+abs(b-g)+E)
  for(let y=B;y<=U;y++)for(let x=L;x<=R;x++){
   const t=y*w+x
   if(depth[t]<=z)continue
   if(s*((c-a)*(y-b)-(d-b)*(x-a))>q0&&s*((f-c)*(y-d)-(g-d)*(x-c))>q1&&s*((a-f)*(y-g)-(b-g)*(x-f))>q2)depth[t]=z
  }
 }
 if(depth)for(let i=begin;i<end;i+=3)solid(i)
 function blocked(l,r,b,t,z){
  if(!depth||r<l||t<b||(t-b+1)*(r-l+1)>192)return false
  for(let y=b;y<=t;y++)for(let x=l;x<=r;x++)if(!(depth[y*w+x]<z))return false
  return true
 }
 const guard=ms?e+.51:e
 for(let start=begin,zi=0;start<end;start+=packet,zi+=6){
  const stop=min(start+packet,end)
  let xl=Infinity,yl=Infinity,zl=Infinity,xr=-Infinity,yr=-Infinity,zr=-Infinity
  for(let i=start;i<stop;i++){
   const k=(idx?idx[i]:i)*stride+offset,x=src[k],y=src[k+1],z=src[k+2]
   xl=min(xl,x);xr=max(xr,x);yl=min(yl,y);yr=max(yr,y);zl=min(zl,z);zr=max(zr,z)
  }
  zone[zi]=xl;zone[zi+1]=yl;zone[zi+2]=zl;zone[zi+3]=xr;zone[zi+4]=yr;zone[zi+5]=zr
  const X=(xr+xl)*.5,Y=(yl+yr)*.5,Z=(zr+zl)*.5,A=(xr-xl)*.5,D=(yr-yl)*.5,H=(zr-zl)*.5
  const u=X*m[0]+Y*m[1]+Z*m[2]+m[3],v=X*m[4]+Y*m[5]+Z*m[6]+m[7]
  const rx=abs(m[0])*A+abs(m[1])*D+abs(m[2])*H+guard,ry=abs(m[4])*A+abs(m[5])*D+abs(m[6])*H+guard
  const l=max(0,ceil(u-rx)),r=min(w-1,floor(u+rx)),lo=max(0,ceil(v-ry)),hi=min(h-1,floor(v+ry))
  if(l>r||lo>hi){outside+=(stop-start)/3;blocks++;continue}
  if(depth&&blocked(l,r,lo,hi,X*m[8]+Y*m[9]+Z*m[10]+m[11]-A*abs(m[8])-D*abs(m[9])-H*abs(m[10])-eZ)){
   cover+=(stop-start)/3;hidden++;continue
  }
  for(let i=start;i<stop;i+=3){
   if(interior?.[(i-begin)/3]){inside++;continue}
   const j=idx?idx[i]:i,k=idx?idx[i+1]:i+1,t=idx?idx[i+2]:i+2
   if(j===k||k===t||j===t){degen++;continue}
   const A=j*3,B=k*3,C=t*3
   const a=xyz[A],b=xyz[A+1],c=xyz[B],d=xyz[B+1],f=xyz[C],g=xyz[C+1]
   const L=max(0,ceil(min(a,c,f)-guard)),R=min(w-1,floor(max(a,c,f)+guard))
   if(L>R){blank++;continue}
   const Y=max(0,ceil(min(b,d,g)-guard)),U=min(h-1,floor(max(b,d,g)+guard))
   if(Y>U){blank++;continue}
   const dx=c-a,dy=d-b,ex=f-a,ey=g-b
   if(side&&side*(dx*ey-dy*ex)< -2*e*(abs(dx)+abs(ey)+abs(dy)+abs(ex)+4*e)){back++;continue}
   if(!ms&&L===R&&Y===U){
    const h0=dx*(Y-b)-dy*(L-a),h1=(f-c)*(Y-d)-(g-d)*(L-c),h2=ey*(L-a)-ex*(Y-b)
    const q0=e*(abs(dx)+abs(dy)+4*e),q1=e*(abs(c-f)+abs(g-d)+4*e),q2=e*(abs(ey)+abs(ex)+4*e)
    if((h0>q0||h1>q1||h2>q2)&&(h0< -q0||h1< -q1||h2< -q2)){blank++;continue}
   }
   if(depth&&blocked(L,R,Y,U,min(xyz[A+2],xyz[B+2],xyz[C+2])-eZ)){cover++;continue}
   list[at++]=j;list[at++]=k;list[at++]=t
  }
 }
 return {run:list.subarray(0,at),zone,stats:{original:n/3,out:at/3,inside,degen,back,blank,outside,cover,blocks,hidden}}
}
if(!G.document&&typeof G.postMessage==='function'){
 G.onmessage=({data})=>{
  try{let a=solve37(data);G.postMessage(a,[a.run.buffer,a.zone.buffer])}
  catch(ex){G.postMessage({error:String(ex)})}
 }
 return
}
// Every triangle of a sealed, opaque, double-sided 6-face box is verified
// before using its interior. A pair must be complementary halves with one
// common diagonal. No guessing from a bounding box, never across draws.
function enclosed37(j){
 const {src:s,idx:a,begin,end,stride,offset,mat:m,eps,padZ}=j
 if(j.side||!j.opaque||!a)return null
 const u=Math.hypot(m[0],m[1],m[2]),v=Math.hypot(m[4],m[5],m[6]),w=Math.hypot(m[8],m[9],m[10])
 const dot=(i,k)=>abs(m[i]*m[k]+m[i+1]*m[k+1]+m[i+2]*m[k+2])
 if(!u||!v||!w||dot(0,4)>1e-7*u*v||dot(4,8)>1e-7*v*w||dot(0,8)>1e-7*u*w)return null
 const inset=max(4*eps/min(u,v),3*padZ/w,.0001)
 const marks=new Uint8Array((end-begin)/3),code=new Uint8Array(36)
 let n=0
 for(let r=begin;r+36<=end;r+=3){
  const t0=a[r]*stride+offset,t1=a[r+1]*stride+offset,t2=a[r+2]*stride+offset
  if(!(s[t0]===s[t1]&&s[t0]===s[t2]||s[t0+1]===s[t1+1]&&s[t0+1]===s[t2+1]||s[t0+2]===s[t1+2]&&s[t0+2]===s[t2+2]))continue
  let x=s[t0],y=s[t0+1],z=s[t0+2],X=x,Y=y,Z=z,ok=true
  for(let k=1;k<36;k++){
   const l=a[r+k]*stride+offset,A=s[l],B=s[l+1],D=s[l+2]
   if(A!==x&&A!==X&&x!==X||B!==y&&B!==Y&&y!==Y||D!==z&&D!==Z&&z!==Z){ok=false;break}
   x=min(x,A);y=min(y,B);z=min(z,D);X=max(X,A);Y=max(Y,B);Z=max(Z,D)
  }
  if(!ok||min(X-x,Y-y,Z-z)<=2*inset)continue
  for(let k=0;k<36;k++){
   const l=a[r+k]*stride+offset
   code[k]=(s[l]===X?1:0)|(s[l+1]===Y?2:0)|(s[l+2]===Z?4:0)
   if(abs(m[8]*s[l]+m[9]*s[l+1]+m[10]*s[l+2]+m[11])>=1-padZ){ok=false;break}
  }
  if(!ok)continue
  let mask=0
  for(let k=0;k<36;k+=6){
   const A=code[k],B=code[k+1],C=code[k+2],D=code[k+3],E=code[k+4],F=code[k+5]
   const plane=7^((A^B)|(A^C)|(A^D)|(A^E)|(A^F))
   if(!(plane===1||plane===2||plane===4)||A===B||B===C||A===C||D===E||D===F||E===F){ok=false;break}
   const first=(1<<A)|(1<<B)|(1<<C),last=(1<<D)|(1<<E)|(1<<F)
   let common=first&last
   if(first===last||!common){ok=false;break}
   const i=31-Math.clz32(common);common^=1<<i
   if(common!==1<<(i^(7^plane))){ok=false;break}
   mask|=plane<<(A&plane?3:0)
  }
  if(!ok||mask!==63)continue
  // Adjacent solids on one shelf. Maintain exact order and keep all seams.
  for(let i=max(begin,r-192);i<min(end,r+228);i+=3){
   if(i>=r&&i<r+36)continue
   let k=i
   for(;k<i+3;k++){
    const l=a[k]*stride+offset
    if(!(s[l]>x+inset&&s[l]<X-inset&&s[l+1]>y+inset&&s[l+1]<Y-inset&&s[l+2]>z+inset&&s[l+2]<Z-inset))break
   }
   if(k===i+3){marks[(i-begin)/3]=1;n++}
  }
  r+=33
 }
 return n?marks:null
}

// B1 and 4F use a deformed template, not a position-only Mesh.
// Keep all 28 values of each retained instance; project the entire swept
// shape (including neck/cap, seam, toe and tilt), never just its centre.
function packRows(j){
 const a=j.src,m=j.mat,t=j.features,W=j.w-1,H=j.h-1,pad=j.eps+(j.ms?.51:0)
 const dst=new Float32Array(j.end)
 let count=0
 for(let k=0;k<j.end;k+=28){
  const x=a[k],y=a[k+1],z=a[k+2],s=a[k+8],c=a[k+9],p=a[k+10],q=a[k+11]
  let dx=.511,dy=.511,dz=.511
  const factor=max(1,abs(a[k+7])),lift=abs(a[k+3])
  if(t.spin){dx=dz=t.square?.76:.79}
  if(t.bottle){dx=dz=.85*max(1.55,factor,Math.abs(a[k+19])===27||Math.abs(a[k+19])===36?3.2:1);dy+=.24+lift}
  if(t.drape){dx=.6*factor;dy+=lift*(.6+dx);dz+=.11}
  if(t.soft||t.plate){dx=max(dx,.8);dy=max(dy,.8);dz=max(dz,.84)}
  if(t.foot||t.shoe){dx=1.2+.6*abs(a[k+26])+.06*abs(a[k+24]);dy=1.2+.14*abs(a[k+25]);dz=1.12}
  dx*=abs(a[k+4]);dy*=abs(a[k+5]);dz*=abs(a[k+6])
  const u=x*m[0]+y*m[1]+z*m[2]+m[3],v=x*m[4]+y*m[5]+z*m[6]+m[7]
  const sx=s*m[0]+c*m[2],sy=s*m[4]+c*m[6]
  const rx=abs(c*m[0]-s*m[2])*dx+abs(q*m[1]-p*sx)*dy+abs(p*m[1]+q*sx)*dz+pad
  const ry=abs(c*m[4]-s*m[6])*dx+abs(q*m[5]-p*sy)*dy+abs(p*m[5]+q*sy)*dz+pad
  if(u+rx<0||u-rx>W||v+ry<0||v-ry>H||ceil(u-rx)>u+rx||ceil(v-ry)>v+ry)continue
  for(let z=0;z<28;z++)dst[count++]=a[k+z]
 }
 const unit=(j.stop-j.start)/84
 return {run:dst.subarray(0,count),zone:new Float32Array(0),stats:{original:j.end*unit,out:count*unit,back:0,cover:0}}
}
const fields=['loc','extent','axes','base26','trim26','uv26','lots']
function rackMeta(T,R,cam,o,v,sp,ms){
 const g=o.geometry,m=o.material,p=g.attributes.loc?.data,def=m.defines||{}
 if(!p||p.stride!==28||p.meshPerAttribute!==1||!p.isInstancedInterleavedBuffer||!g.isInstancedBufferGeometry||
  !cam.isOrthographicCamera||!m.isShaderMaterial||g.instanceCount<16||g.instanceCount>100000||
  !/^(?:Wide · 4F|B1) · 진열 /.test(o.name)||!m.vertexShader.includes('wp=loc.xyz+spin*(a*extent.xyz)')||
  fields.some((k,i)=>g.attributes[k]?.data!==p||g.attributes[k].offset!==i*4)||!Number.isFinite(g.instanceCount))return null
 R.getCurrentViewport(v);const rt=R.getRenderTarget()
 if(!(v.z>0&&v.w>0)||v.x%1||v.y%1)return null
 const d=project(T,cam,o,v.z,v.w,sp)
 if(!d)return null
 const start=g.drawRange.start,stop=min(start+g.drawRange.count,g.index.count)
 const features={bottle:!!def.BOTTLE,spin:!!def.SPIN,square:!!def.SQUARE,shoe:!!def.SHOELAST,foot:!!def.FOOT,soft:!!def.SOFT,plate:!!def.PLATE,drape:!!def.DRAPE}
 return Object.assign(d,{pos:p,pv:p.version,end:g.instanceCount*28,features,racks:true,start,stop,
   signature:JSON.stringify(features),ms:rt?!!(rt.samples||rt.isWebGLMultisampleRenderTarget):ms})
}

const materials37=new WeakMap()
const enabled=()=>G.ANS_FLOORPERF37!==false&&G.ANS_FLOORPERF37!==0
const now=performance.now.bind(performance)
const stride37=192
let state=null
function classify(m){
  const vs=m.vertexShader.replace(/\s+/g,'')
  if(/gl_VertexID|gl_InstanceID|gl_DrawID|gl_Position\./.test(vs)||(vs.match(/gl_Position=/g)||[]).length!==1)return 0
  if(vs.includes('gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'))return 1
  if(vs.includes('gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);')&&vs.includes('pos=position+cell26.x*from26+cell26.y*to26;'))return 2
  if(vs.includes('gl_Position=projectionMatrix*modelViewMatrix*P;')&&vs.includes('P=vec4(position,1.);')&&
    !/P\.[xyzwrgbastpq]+[+\-*/]?=/.test(vs)&&!vs.replaceAll('P=vec4(position,1.);','').replaceAll('P=instanceMatrix*P;','').match(/\bP[+\-*/]?=/))return 1
  return 0
}
function plain(T,o,g,m){
 const p=g.attributes.position
 if(!o?.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.isBatchedMesh||g.isInstancedBufferGeometry||o.morphTargetInfluences||o.isSprite||
    m.wireframe||m.displacementMap||m.isRawShaderMaterial||m.isPointsMaterial||m.precision&&m.precision!=='highp'||!p||p.itemSize!==3||p.normalized||!(p.array instanceof Float32Array))return false
 if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return false
 if(m.isShaderMaterial){
  let cached=materials37.get(m)
  if(!cached||cached.vs!==m.vertexShader){
   cached={vs:m.vertexShader,kind:classify(m)}
   materials37.set(m,cached)
  }
  return cached.kind===1||cached.kind===2&&m.uniforms.cell26?.value.y===0
 }
 return !!(m.isMeshBasicMaterial||m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial)
}
function wall(T,m,R){
 return m.depthTest&&m.depthWrite&&m.depthFunc===T.LessEqualDepth&&!m.transparent&&m.colorWrite&&
  !m.stencilWrite&&!m.alphaHash&&!m.alphaToCoverage&&!m.alphaTest&&!m.polygonOffset&&!m.clippingPlanes?.length&&!R.clippingPlanes?.length&&
  (!m.isShaderMaterial||!/discard|FragDepth|#include|gl_SampleMask/.test(m.fragmentShader))
}
function project(T,cam,o,w,h,sp){
 const t=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld)
 const rev=o.matrixWorld.determinant()<0
 const m=t.premultiply(cam.projectionMatrix).elements
 if(m[3]||m[7]||m[11]||abs(m[15]-1)>1e-10||!m.every(Number.isFinite))return null
 let a=w*.5,b=h*.5
 const mat=[m[0]*a,m[4]*a,m[8]*a,(1+m[12])*a-.5,m[1]*b,m[5]*b,m[9]*b,(1+m[13])*b-.5,m[2],m[6],m[10],m[14]]
 // 3 mm world envelope on a26's coordinates plus fixed point coverage.
 const p=cam.projectionMatrix.elements
 const eps=2**(-min(sp,12))+.015+.003*max(Math.abs(p[0])*a,Math.abs(p[5])*b)
 return {mat,w,h,eps,padZ:.00004+.004*abs(p[10]),rev}
}
function identity(q,d){
 if(!q||!d||q.id!==d.id||q.v!==d.v||q.pos!==d.pos||q.pv!==d.pv||q.signature!==d.signature||q.start!==d.start||q.stop!==d.stop||q.begin!==d.begin||q.end!==d.end)return false
 return true
}
function same(q,d){
 if(!identity(q,d)||q.side!==d.side||q.opaque!==d.opaque||q.ms!==d.ms||q.w!==d.w||q.h!==d.h||q.eps!==d.eps||q.padZ!==d.padZ)return false
 for(let j=0;j<12;j++)if(q.mat[j]!==d.mat[j])return false
 return true
}
// Motion path. Only precomputed 64-face packet extrema are visited.
// Use only two end ranges. No index stream rewrite in a moving frame.
function quick(q,d,until){
 const z=q.zone,m=d.mat,E=d.eps+(d.ms?.51:0),x=d.w-1+E,y=d.h-1+E
 if(!z||!identity(q.ready,d)||d.end-d.begin<2304||now()>=until)return -1
 const ax=m[0],ay=m[1],az=m[2],bx=m[4],by=m[5],bz=m[6],ox=m[3],oy=m[7]
 const A=ax>0?3:0,B=ay>0?4:1,C=az>0?5:2,D=bx>0?3:0,F=by>0?4:1,H=bz>0?5:2
 function miss(j){
  return ox+ax*z[j+A]+ay*z[j+B]+az*z[j+C]< -E||ox+ax*z[j+3-A]+ay*z[j+5-B]+az*z[j+7-C]>x||
   oy+bx*z[j+D]+by*z[j+F]+bz*z[j+H]< -E||oy+bx*z[j+3-D]+by*z[j+5-F]+bz*z[j+7-H]>y
 }
 // A contiguous drawRange is free of index uploads. Stop at the first
 // uncertain packet on both ends. The exact pass handles interior holes.
 let L=0,H1=z.length,N=0
 while(L<H1&&N++<96&&miss(L))L+=6
 N=0;while(L<H1&&N++<96&&miss(H1-6))H1-=6
 if(!L&&H1===z.length)return -1
 q.first=d.begin+L*32
 return max(0,min(d.end,d.begin+H1*32)-q.first)
}
function metadata(T,R,cam,o,g,m,v,sp,ms){
 const p=g.attributes.position,idx=g.index,begin=g.drawRange.start,end=min(g.index?.count??p.count,begin+g.drawRange.count)
 if(begin%3||end%3||end-begin<1152||!plain(T,o,g,m))return null
 if(!(p.count>0&&p.count<=2200000)||idx&&(!(idx.array instanceof Uint32Array||idx.array instanceof Uint16Array)||idx.itemSize!==1))return null
 R.getCurrentViewport(v)
 const w=v.z,h=v.w
 if(!w||!h||w>8192||h>8192||w%1||h%1||v.x%1||v.y%1||!cam.isOrthographicCamera)return null
 const d=project(T,cam,o,w,h,sp)
 if(!d)return null
 const rt=R.getRenderTarget(),arr=p.data||p
 Object.assign(d,{pos:arr,id:idx,v:idx?.version,pv:arr.version,nv:p.count,offset:p.offset||0,stride:arr.stride||3,begin,end,
  ms:rt?!!(rt.samples||rt.isWebGLMultisampleRenderTarget):ms,side:(d.rev?-1:1)*(m.side===T.DoubleSide?0:m.side===T.BackSide?-1:1),
  opaque:wall(T,m,R)})
 // 반 점 안에서 모은 상품(Fine45): 옮긴 꼭짓점 자리로 셈
 const cell=m.uniforms?.cell26?.value.x||0
 if(cell){const f=g.attributes.from26;if(!f?.data||f.data.stride!==6||f.offset||f.normalized||d.stride!==3||d.offset)return null;d.cell=cell;d.mv=f.data;d.signature='모음'+cell+'/'+f.data.version}
 return d
}
function jobData(d){
 const {id,pos,...j}=d
 j.src=pos.array.slice()
 j.idx=id?id.array.slice(0,d.end):null
 return j
}

function attach(T,R,B,key,wake){
 if(!B||!R||!/^(B1|(?:[1-9]|1[0-7])F)$/.test(key))return
 if(state?.B===B)return
 detach()
 const pool=new Map(),vp=new T.Vector4(),gl=R.getContext(),sp=(gl.sub41??=gl.getParameter(gl.SUBPIXEL_BITS)),ms=gl.getContextAttributes()?.antialias!==false
 if(!(sp>0)||R.capabilities?.logarithmicDepthBuffer)return
 let lastWoken=null,worker,stopped=false,serial=0,issue,timer,drain,changed=false,limit=0,bytes=0,frame
 const stat={get pending(){return !!(timer||issue)},key,frames:0,ready:0,stale:0,prepared:0,error:'',last:null,peakMs:0}
 const render=B.render
 function fail(e){
  stat.error=e.message||String(e)
  stopped=true;worker?.terminate();worker=null;issue=null
 }
 function next(){
  if(issue||stopped||!enabled())return
  let q=null
  for(const rec of pool.values()){
   if(!rec.want||same(rec.want,rec.ready)||rec.dropped||rec.touch!==serial)continue
   if(!q||q.want.end-q.want.begin<rec.want.end-rec.want.begin)q=rec
  }
  if(!q){
   if(changed){
    changed=false
    let big=null
    for(const p of pool.values())if(p.touch===serial&&p.ready&&(!big||p.ready.end>big.end))big=p.ready
    const key=big&&[big.w,big.h,...big.mat].join('/')
    if(key!==lastWoken){lastWoken=key;wake?.()}
   }
   return
  }
  const d=q.want
  if(d.pv!==d.pos.version||d.id?.version!==d.v){q.want=null;schedule(12);return}
  if(d.pos.array.byteLength>112*1024*1024||d.end*4>40*1024*1024){q.dropped=true;schedule(4);return}
  if(!worker){
   try{
    const local=G.URL.createObjectURL(new Blob(['const {min,max,abs,ceil,floor}=Math;'+enclosed37.toString()+';'+packRows.toString()+';'+solve37.toString()+';onmessage=({data})=>{try{let a=solve37(data);postMessage(a,[a.run.buffer,a.zone.buffer])}catch(e){postMessage({error:String(e)})}}'],{type:'text/javascript'}))
    try{worker=new Worker(local)}finally{G.URL.revokeObjectURL(local)}
    worker.onerror=fail
    worker.onmessage=({data})=>{
     const {q,d}=issue;issue=null
     if(data.error){fail(data.error);return}
     if(!q.dropped&&same(q.want,d)&&d.pv===d.pos.version&&d.id?.version===d.v){
      const size=data.run.buffer.byteLength+data.zone.byteLength
      if(bytes+size-(q.bytes||0)>48*1024*1024){q.dropped=true;schedule(3);return}
      bytes+=size-(q.bytes||0);q.bytes=size
      const buffer=new data.run.constructor(data.run.buffer)
      if(d.racks){
       const v=new T.InstancedInterleavedBuffer(buffer,28,1)
       q.alternate=Object.fromEntries(fields.map((k,i)=>[k,new T.InterleavedBufferAttribute(v,4,i*4)]))
      }else{
      if(!q.target||q.target.array.length!==buffer.length||q.target.array.constructor!==buffer.constructor)
       q.target=new T.BufferAttribute(buffer,1).setUsage(T.DynamicDrawUsage)
      else q.target.array=buffer
      }
      q.used=data.run.length;q.stats=data.stats;q.zone=data.zone;q.ready=d
      if(!d.racks)upload(q.target,q.used)
      changed=true;stat.prepared++;stat.ready=bytes
     }else stat.stale++
     if(!timer)schedule(4)
    }
   }catch(ex){fail(ex);return}
  }
  // Slice at most 256 KiB at a time; live camera invalidates the snapshot.
  const {id,pos,mv,...j}=d
  const p=pos.array,x=id?.array
  let a=0,b=0
  const length=d.racks?d.end:p.length
  j.src=new p.constructor(length)
  j.idx=x?new x.constructor(d.end):null
  issue={q,d}
  function scan(){
   if(stopped)return
   if(!same(q.want,d)||q.dropped||d.pv!==pos.version||id?.version!==d.v||!enabled()){
    issue=null;stat.stale++;if(!timer)schedule(100);return
   }
   const until=now()+.75
   while(a<length){
    const n=min(a+65535,length);j.src.set(p.subarray(a,n),a);
    if(mv){const D=mv.array,c=d.cell,S=j.src;for(let i=a,k=a*2;i<n;i+=3,k+=6){S[i]+=c*D[k];S[i+1]+=c*D[k+1];S[i+2]+=c*D[k+2]}}
    a=n
    if(now()>until){drain=setTimeout(scan,1);return}
   }
   if(x)while(b<d.end){
    const n=min(b+65536,d.end);j.idx.set(x.subarray(b,n),b);b=n
    if(now()>until){drain=setTimeout(scan,1);return}
   }
   worker.postMessage(j,x?[j.src.buffer,j.idx.buffer]:[j.src.buffer])
  }
  scan()
 }
 function schedule(delay){
  clearTimeout(timer)
  timer=setTimeout(()=>{timer=null;next()},delay)
 }
 function upload(attr,n){
  attr.updateRange.offset=0;attr.updateRange.count=n;attr.needsUpdate=!!n
 }
  // Scene matrices have to match the validated instance table **before**
 // Three uploads any attributes. The source interleaved buffer is never
 // shortened, and remains available to the other cameras and shadow pass.
 const racks=new Map()
 function watch(sc,cam,g,m,o){
  const d=rackMeta(T,R,cam,o,vp,sp,ms)
  if(!d)return
  let q=pool.get(o)
  if(q&&q.base!==g){q.retire();q=null}
  if(!q){
   if(pool.size>=144)return
   q={base:g,sc,cam};pool.set(o,q);racks.set(o,q)
   q.retire=()=>{q.dropped=true;bytes-=q.bytes||0;pool.delete(o);racks.delete(o);g.removeEventListener('dispose',q.retire)}
   g.addEventListener('dispose',q.retire)
  }
  if(q.dropped)return
  q.sc=sc;q.cam=cam
  if(!same(q.want,d)){q.want=d;frame.changed=true}
  q.touch=serial;frame.tested+=(d.stop-d.start)/3*g.instanceCount
 }
 function installRack(scene,cam,changed){
  if(!cam?.isOrthographicCamera||R.xr?.isPresenting)return
  if(cam.matrixWorldAutoUpdate!==false&&!cam.parent)cam.updateMatrixWorld()
  for(const [o,q] of racks){
   if(!q.ready||q.dropped||o.castShadow&&R.shadowMap?.enabled||q.sc!==scene||q.cam!==cam||!o.visible||q.base!==o.geometry||q.used===q.ready.end)continue
   o.updateWorldMatrix(true,false)
   const d=rackMeta(T,R,cam,o,vp,sp,ms)
   if(!d||!same(q.ready,d))continue
   const g=q.base
   q.swapped=true;changed.push(q)
   q.original=g.attributes;q.total=g.instanceCount
   g.attributes=Object.assign({},g.attributes,q.alternate)
   g.instanceCount=q.used/28
   frame.skip+=(q.total-g.instanceCount)*(d.stop-d.start)/3;frame.exact++
   frame.tested+=q.stats.original;q.touch=serial
  }
 }
 function undo(q){
  q.base.attributes=q.original;q.base.instanceCount=q.total;q.swapped=false;q.original=null
 }

 function use(cam,g,m,o,gr){
  if(!g||!o||gr||(!g.index&&!g.attributes.position)||!cam?.isOrthographicCamera||!o.isMesh||o.isInstancedMesh||g.isInstancedBufferGeometry||o.isSkinnedMesh||
     min(g.index?.count??g.attributes.position.count,g.drawRange.count)<1152)return
  const d=metadata(T,R,cam,o,g,m,vp,sp,ms)
  if(!d)return
  let q=pool.get(o)
  if(!q){
   if(pool.size>=144)return
   q={};pool.set(o,q)
   q.retire=()=>{q.dropped=true;bytes-=q.bytes||0;pool.delete(o);g.removeEventListener('dispose',q.retire)}
   q.base=g;g.addEventListener('dispose',q.retire)
  }
  if(q.dropped)return
  if(g!==q.base){q.retire();return}
  if(!same(q.want,d)){q.want=d;frame.changed=true}
  q.touch=serial
  const n=d.end-d.begin
  frame.tested+=n/3
  if(same(q.ready,d)){
   if(q.used===n)return
   frame.skip+=(n-q.used)/3;frame.exact++;frame.cover+=q.stats.cover;frame.back+=q.stats.back
   return q
  }
  if(q.ready&&frame.ms<1.65){
   const cut=quick(q,d,limit)
   if(cut>=0&&cut<n){
    frame.skip+=(n-cut)/3;frame.motion++
    return {used:cut,firstLive:q.first,target:d.id}
   }
  }
 }
 B.render=function(){
  if(stopped||!enabled())return render.apply(this,arguments)
  const db=R.renderBufferDirect,render0=R.render
  serial++
  frame={ms:0,skip:0,cover:0,back:0,exact:0,motion:0,changed:false,tested:0}
  R.render=function(sc,cam){
   if(!racks.size||frame.ms>=1.8)return render0.apply(this,arguments)
   const changed=[],t=now()
   try{
    try{installRack(sc,cam,changed)}
    catch(e){for(const q of changed)undo(q);changed.length=0;fail(e)}
    frame.ms+=now()-t
    return render0.apply(this,arguments)
   }finally{for(const q of changed)undo(q)}
  }
  R.renderBufferDirect=function(cam,sc,g,m,o,gr){
   if(g?.isInstancedBufferGeometry&&g.attributes.loc&&frame.ms<1.9&&!pool.get(o)?.swapped){
    const start=now()
    try{watch(sc,cam,g,m,o)}catch(e){fail(e)}
    frame.ms+=now()-start
   }
   if(frame.ms>=2.3||!cam?.isOrthographicCamera||!g||!o?.isMesh||o.isInstancedMesh||g.isInstancedBufferGeometry||gr||
      min(g.index?.count??g.attributes.position?.count??0,g.drawRange.count)<1152)return db.apply(this,arguments)
   const t=now()
   limit=t+max(0,1.65-frame.ms)
   let q
   try{q=use(cam,g,m,o,gr)}catch(ex){fail(ex)}
   frame.ms+=now()-t
   if(!q)return db.apply(this,arguments)
   if(!q.used)return
   const idx=g.index,start=g.drawRange.start,count=g.drawRange.count
   try{
    g.index=q.target;g.setDrawRange(q.firstLive||0,q.used)
    return db.apply(this,arguments)
   }finally{g.index=idx;g.setDrawRange(start,count)}
  }
  try{return render.apply(this,arguments)}
  finally{
   R.renderBufferDirect=db;R.render=render0
   if(frame.tested){
    stat.last=frame;stat.frames++;stat.peakMs=max(frame.ms,stat.peakMs)
    if(frame.changed)schedule(130)
    else if(!timer&&!issue&&changed)schedule(8)
   }else serial--
  }
 }
 state={B,stat,wake,release(){
  clearTimeout(timer);clearTimeout(drain);stopped=true
  worker?.terminate();worker=null;issue=null
  for(const q of pool.values())q.retire()
  pool.clear();B.render=render
 }}
 return stat
}
function detach(){state?.release();state=null}


// Existing stock uses one atlas/draw. Keep it. Flatten relative 16-bit
// offsets only once, then copy runs of adjacent complete SKUs. The zero
// cell branch of same33 doesn't need either of the unused morph targets.
const piles=new WeakMap()
function stock37(rows,visible,source,out){
 if(!enabled())return false
 let plan=piles.get(rows)
 if(!plan||plan.source!==source){
  let n=0
  const base=new WeakMap()
  for(const r of rows){base.set(r,n);n+=r.len}
  const full=new Uint32Array(n)
  let w=0
  for(const r of rows){
   for(let j=r.off,stop=j+r.len;j<stop;j++)full[w++]=source[j]+r.v
  }
  piles.set(rows,plan={source,full,base})
 }
 if(visible.length===rows.length){out.set(plan.full);return true}
 let first=-1,stop=-1,n=0
 for(const r of visible){
  const off=plan.base.get(r)
  if(off!==stop){
   if(first!==-1){out.set(plan.full.subarray(first,stop),n);n+=stop-first}
   first=off
  }
  stop=off+r.len
 }
 if(first!==-1)out.set(plan.full.subarray(first,stop),n)
 return true
}

G.FloorPerf37={attach,detach,enabled,stock37,get stats(){return state?.stat},test:{rackMeta,packRows,solve37,metadata,identity,project,same,jobData,quick,plain}}
})(globalThis);
