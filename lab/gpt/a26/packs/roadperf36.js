/* AN'S • Road36 / ci/23.  Orthographic projection.  THREE r147.
 * Reference = identical full outside models, in the original group order.
 * No geometry or materials in the shared caches are overwritten. */
;(function(G){
'use strict'
const T=G.THREE,{sin,cos,abs,min,max,ceil,floor,hypot}=Math
const enabled=()=>G.ANS_ROADPERF36!==false&&G.ANS_ROADPERF36!==0
let active,flag=enabled()
const sites=new WeakMap()
const detailStats=()=>({vehicles:0,off:0,blocked:0,in:0,hint:0,empty:0,out:0,unsupported:0})
function attach(st,one,head){
 if(st.road36)return
 const ctx=st.road36={st,one,head,stat:{},park:null,parkConfig:null}
 active=ctx
 st.single(one)
 const mat=st.mat
 mat.vertexShader=mat.vertexShader.replace('int(bit.x)*96+gl_VertexID','int(bit.x*96.+.5)+gl_VertexID')
 if(!mat.vertexShader.includes('int(bit.x*96.+.5)'))throw Error('Road36: 세모 주소')
 mat.needsUpdate=true
 sheet36(st)
 const prev=st.select.bind(st)
 st.select=function(size,fr,only){
  const c=st.road36
  if(!c.io)return prev(size,fr,only)
  const sel=enabled(),{cam,R,rt}=c.io
  const section41=globalThis.ANS_FIX41!==false&&fr?.section41
  const a=rt(),p=projection(c,a.width,a.height,!!a.samples,section41||cam)
  if(only!=='live'){
   c.frame=p;c.ztest=sel&&!section41?depth(c,p):null
   // 단면에서 실제로 남은 면만 깊이 검사한다. 실내 카메라의 가시 영역 및 세모 검사는 유지한다.
   c.stat.park=pass(c,st.still,p,fr,sel,false)
   still(c,fr,sel)
  }
  // The optional cars=1 route has no Street26 controller.
  if(!c.hasStreet)c.stat.drive=pass(c,st.live,projection(c,R.domElement.width,R.domElement.height,c.aa),fr,sel,true)
  const q=st.still,t=st.live,s=st.stats
  s.cars=q.k+t.k;s.tri=q.tri+t.tri;s.draws=(q.n?1:0)+(q.k?1:0)+(t.n?1:0)+(t.k?1:0);s.level=0
  return s
 }
}
function connect(st,io){
 const c=st.road36;if(!c)return
 c.io=io;c.hasStreet=!!G.Street26?.sim
 const gl=io.R.getContext()
 c.aa=gl.getContextAttributes()?.antialias!==false
 c.sp=(gl.sub41??=gl.getParameter(gl.SUBPIXEL_BITS))
 c.trees=[];c.shadow=[]
 collect(c)
}
function projection(c,w,h,msaa,cam=c.io.cam){
 const m=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 const x=w/2,y=h/2,e=cam.matrixWorld.elements
 const u=Math.max(Math.hypot(m[0],m[4],m[8])*x,Math.hypot(m[1],m[5],m[9])*y)
 const guard=Math.pow(2,-min(c.sp,12))+.002+.00125*u
 return {x:m[0]*x,y:m[4]*x,z:m[8]*x,o:(1+m[12])*x-.5,
  a:m[1]*y,b:m[5]*y,d:m[9]*y,q:(1+m[13])*y-.5,
  guide:{x:e[8],y:e[9],z:e[10]},w,h,u,pad:guard,aa:msaa,cam,
  single:!!(cam.isOrthographicCamera&&!m[3]&&!m[7]&&!m[11]&&!msaa&&c.sp>0&&guard<.5)}
}

// A single address sheet drives each draw. Even if less than a whole block
// covers a sample we don't submit hundreds of thousands of tiny instances.
function sheet36(st){
 const mat=st.mat
 if(mat.vertexShader.includes('atlas36'))return
 mat.vertexShader=mat.vertexShader.replace('attribute vec4 bit;','uniform highp sampler2D atlas36;uniform highp int run36;')
  .replace('int k=int(bit.x*96.+.5)+gl_VertexID;',`int group36=gl_VertexID/run36;
 vec4 bit=texelFetch(atlas36,ivec2(group36%1024,group36/1024),0);
 int k=int(bit.x*96.+.5)+gl_VertexID%run36;`)
 if(!mat.vertexShader.includes('int group36='))throw Error('Road36: road block')
 mat.uniforms.atlas36={value:null};mat.uniforms.run36={value:96}
 mat.needsUpdate=true
 for(const q of [st.still,st.live])sheetLayer(st,q)
}
function sheetLayer(st,q){
 const mat=st.mat
 {
  q.m.geometry.dispose();q.m.geometry=new T.BufferGeometry()
  q.m.geometry.boundingSphere=new T.Sphere(new T.Vector3(),1)
  q.m.onBeforeRender=function(){
   mat.uniforms.atlas36.value=q.sheet36
   mat.uniforms.run36.value=q.run36
   mat.uniformsNeedUpdate=true
  }
 }
}
function reserve(q,n){
 if(n<=q.cap&&q.sheet36)return
 const k=ceil(max(n,1.38*q.cap)/1024)*1024
 const b=new T.InstancedBufferAttribute(new Float32Array(k*4),4)
 if(q.n)b.array.set(q.bit.array.subarray(0,q.n*4))
 q.sheet36?.dispose()
 q.sheet36=new T.DataTexture(b.array,1024,k/1024,T.RGBAFormat,T.FloatType)
 q.bit=b;q.cap=k
}
function flush(q,N){
 const m=q.m.geometry,s=q.s.geometry
 m.setDrawRange(0,q.n*N*3);q.run36=N*3
 s.instanceCount=q.k
 q.m.visible=q.n>0;q.s.visible=q.k>0
 if(q.n){if(G.Rows46)G.Rows46(q.sheet36,ceil(q.n/1024));else q.sheet36.needsUpdate=true}
 if(q.k){q.idx.updateRange.count=q.k;q.idx.needsUpdate=true}
 q.tri=q.n*N
}
// ── 계산 줄이기(12/27) ── 그림은 그대로.
// 세모 하나하나가 화소에 걸리는지 보는 셈(touch36)이 한 장에 16~20 ms 였음(지상 차 44대, 세모 17만).
//  · 움직이는 차: 줄인 벌이면 세모가 얼마 안 되므로 32개 묶음째로 화면 밖인지만 보고 다 그림(안 걸리는 세모는 어차피 아무 점도 안 찍음).
//  · 세워 둔 차: 화면을 움직이는 동안은 묶음째로, 화면이 멈추면 조금씩 나누어 셈하고 다 되면 그 결과를 계속 씀.
// 묶음째로 그릴 세모가 WHOLE 를 넘으면(가까이서 온 모양) 전처럼 세모마다 셈하되, 안 움직인 차는 지난 셈을 다시 씀.
// 12/29(렉): 위 셈을 폰에서만 하는데(가는 선 맞춤이 없는 화면), 넓게 보면 세워 둔 차가 WHOLE*2 를 넘어 돌릴 때마다 세모 60만 개를 하나씩 셈했음(한 장 14~34 ms). 화면이 움직이는 동안은 늘 묶음째로(많으면 STILL 까지). 끄기: ANS_LAG47=false
const WHOLE=3e5,STILL=4e6,BUDGET=5,calm46=()=>G.ANS_CALC46!==false,lag47=()=>G.ANS_LAG47!==false // 끄기: ANS_CALC46=false (켬/끔 견줄 때)
const keyOf=p=>[p.x,p.y,p.z,p.o,p.a,p.b,p.d,p.q,p.w,p.h].join()
const same20=(a,b,o)=>{for(let i=0;i<20;i++)if(a[i]!==b[o+i])return false;return true}
// 차 하나의 결과를 붙임. 화면·차가 그대로면 지난 셈을 베낌
function kept(ctx,q,p,on,N,id,buf,ref,type,stat,car,key){
 const book=ctx.kept??=new WeakMap();let m=book.get(car)
 if(m&&m.key===key&&m.N===N&&m.id===id&&m.ref===ref&&same20(m.rec,buf,20*id)){
  reserve(q,q.n+m.rows.length/4);q.bit.array.set(m.rows,q.n*4);q.n+=m.rows.length/4;stat.vehicles++;stat.in+=ref.length*16;stat.empty+=ref.length*16-m.rows.length/4*N;return
 }
 const at=q.n;issue(ctx,q,p,on,N,id,buf,ref,type,null,stat)
 if(!m)book.set(car,m={rec:new Float32Array(20)})
 m.key=key;m.N=N;m.id=id;m.ref=ref;m.rec.set(buf.subarray(20*id,20*id+20));m.rows=q.bit.array.slice(at*4,q.n*4)
}
const isKept=(ctx,car,key,N,id,ref,buf)=>{const m=ctx.kept?.get(car);return !!m&&m.key===key&&m.N===N&&m.id===id&&m.ref===ref&&same20(m.rec,buf,20*id)}
function pass(ctx,q,p,fr,on,live){
 const stat=detailStats(),one=ctx.one,buf=ctx.st.stream.rec,px=cssPx(ctx,p);let N=step(p,on,!!one.pick?.(0,px))
 q.n=q.k=0
 const items=live?[...ctx.st.cars.values()].filter(c=>c.live):parked(ctx,fr,on,stat)
 const go=[];let total=0
 for(const c of items){
  if(!c.show||!inFrustum(c,fr,3.3)){stat.off++;continue}
  if(on&&covered(ctx,c.x,c.y+1.08,c.z,3.3)){stat.blocked++;continue}
  const ref=fineRef(one,c.type,buf,20*c.slot,px)||one.near[c.type]
  go.push([c,ref]);total+=ref.length*16
 }
 const key=N===32?'':keyOf(p)
 if(calm46()&&N!==32&&(total<=(lag47()?2*WHOLE:WHOLE)||!live&&total<=(lag47()?STILL:2*WHOLE))){
  // 화면이 멈춰 있으면 한 장에 몇 대씩 미리 셈해 두었다가 모두 되면 바꿈
  let ready=!live&&key===q.key46
  if(ready){const end=performance.now()+BUDGET,tmp=q.tmp46??={n:0,cap:0,k:0};for(const [c,ref] of go)if(!isKept(ctx,c,key,N,c.slot,ref,buf)){if(performance.now()>end){ready=false;break}tmp.n=0;kept(ctx,tmp,p,on,N,c.slot,buf,ref,c.type,detailStats(),c,key)}}
  if(!ready)N=32
 }
 if(!live)q.key46=key
 for(const [c,ref] of go){
  if(N===32)issue(ctx,q,p,on,N,c.slot,buf,ref,c.type,null,stat);else kept(ctx,q,p,on,N,c.slot,buf,ref,c.type,stat,c,key)
  q.idx.setX(q.k++,c.slot)
 }
 flush(q,N)
 stat.out=q.tri;return stat
}
const bounds=new T.Sphere(new T.Vector3(),1)
function inFrustum(c,fr,r){
 bounds.center.set(c.x,c.y+1,c.z);bounds.radius=r
 return !fr||fr.intersectsSphere(bounds)
}
function moving(st,items,bones,work,fr){
 const c=st.road36,on=enabled(),{R}=c.io,q=st.live
 const p=projection(c,R.domElement.width,R.domElement.height,c.aa),px=cssPx(c,p),buf=st.stream.rec
 let N=step(p,on,!!c.one.pick?.(0,px))
 const stat=c.stat.drive=detailStats()
 q.n=0
 c.work=work
 const go=[];let total=0
 for(let i=0;i<items.length;i++){
  const item=items[i],car=item.c
  if(on&&covered(c,car.x,car.y+1.4,car.z,item.w?car.length*.6+1:3.35)){stat.blocked++;continue}
  const ref=!item.w&&fineRef(c.one,item.v.i,buf,20*(452+i),px)||item.lod
  go.push([item,ref,452+i]);total+=ref.length*16
 }
 if(calm46()&&total<=(lag47()?2*WHOLE:WHOLE))N=32
 const key=N===32?'':keyOf(p)
 for(const [item,ref,id] of go){
  if(N===32||item.w)issue(c,q,p,on,N,id,buf,ref,item.w?25:item.v.i,item.w?bones:null,stat)
  else kept(c,q,p,on,N,id,buf,ref,item.v.i,stat,item.c,key)
 }
 flush(q,N);stat.out=q.tri
}
// 타고 내리는 차(yard39): 같은 재료·같은 고르기. 닫힌 차는 줄인 벌, 문 열린 차는 온 모양에서 화소에 안 걸리는 조각만 뺌
function service(st,q,cars){
 const c=st.road36;if(!c?.io)return false
 const on=enabled(),R=c.io.R,p=projection(c,R.domElement.width,R.domElement.height,c.aa),px=cssPx(c,p),buf=st.stream.rec,stat=detailStats()
 let N=step(p,on,!!c.one.pick?.(0,px))
 if(!q.ready36){q.m.material=st.mat;sheetLayer(st,q);q.ready36=true}
 q.n=q.k=0
 const go=cars.map(v=>[v,fineRef(c.one,v.type,buf,20*v.slot,px)||c.one.near[v.type]])
 if(calm46()&&go.reduce((n,[,ref])=>n+ref.length*16,0)<=WHOLE)N=32
 const key=N===32?'':keyOf(p)
 for(const [v,ref] of go){if(N===32)issue(c,q,p,on,N,v.slot,buf,ref,v.type,null,stat);else kept(c,q,p,on,N,v.slot,buf,ref,v.type,stat,v,key);q.idx.setX(q.k++,v.slot)}
 flush(q,N);return true
}
function parked(c,fr,on,stat){
 if(!c.park||globalThis.ANS_FIX41!==false&&c.park.revision!==c.st.revision38){
  const cells=new Map(),rows=[]
  for(const v of c.st.cars.values())if(!v.live){
   const x=floor(v.x/14),z=floor(v.z/14),id=x*10000+z
   let t=cells.get(id)
   if(!t){
    cells.set(id,t={b:new T.Box3(new T.Vector3(x*14-3.4,-2,z*14-3.4),new T.Vector3(x*14+17.4,5,z*14+17.4)),n:0})
   }
   t.n++;rows.push({t,v})
  }
  c.park={cells,rows,seen:[],size:c.st.cars.size,revision:c.st.revision38}
 }
 const {cells,rows,seen}=c.park
 seen.length=0
 for(let t of cells.values()){
  t.visible=!fr||fr.intersectsBox(t.b)
  if(!t.visible)stat.off+=t.n
 }
 for(let i=0;i<rows.length;i++)if(rows[i].t.visible)seen.push(rows[i].v)
 return seen
}


// A mask derived from sampled elevations is not a proof of invisibility.
// For rejected groups check all individual faces again. Work27 has no
// cars26 mask, so the very same screen test applies to every face.
function touch36(data,i,A,B,C,U,V,W,O,P,e){
 const u=data[i],v=data[i+1]
 if(!(u|v))return false
 const x=(u&4095),y=(u>>12&4095),z=(v&8191)
 const a=A*x+B*y+C*z+O,b=U*x+V*y+W*z+P
 const r=data[i+2],s=data[i+3],d=r&4095,f=r>>12&4095,g=s&8191
 const c=A*d+B*f+C*g+O,h=U*d+V*f+W*g+P
 const t=data[i+4],l=data[i+5],j=t&4095,k=t>>12&4095,m=l&8191
 const w=A*j+B*k+C*m+O,n=U*j+V*k+W*m+P
 const X=ceil(min(a,c,w)-e),R=max(a,c,w)+e
 if(X>R)return false
 const Y=ceil(min(b,h,n)-e),D=max(b,h,n)+e
 if(Y>D)return false
 if(X+1<=R||Y+1<=D)return true
 // One sample in the box. Exclude only when it is strictly beyond an edge.
 const d0=(c-a)*(Y-b)-(h-b)*(X-a),d1=(w-c)*(Y-h)-(n-h)*(X-c),d2=(a-w)*(Y-n)-(b-n)*(X-w)
 const z0=e*(abs(c-a)+abs(h-b)+4*e),z1=e*(abs(w-c)+abs(n-h)+4*e),z2=e*(abs(a-w)+abs(b-n)+4*e)
 return !((d0>z0||d1>z1||d2>z2)&&(d0< -z0||d1< -z1||d2< -z2))
}
// Each entry is a run in the exact 32-triangle texture.  bit.x also carries
// the sub-run via an exact binary fraction. No resampling or re-triangulation.
const SUB=4
// 줄인 벌(fine45)을 쓰는 거리에서는 세모 하나씩 보냄(N=1): 넷 묶음 가운데 화소에 안 걸리는 세모까지 뺌
function step(p,on,one){return on&&p.single?one?1:SUB:32}
// 1 m 가 화면 몇 점(CSS)인지
const cssPx=(c,p)=>p.u*(c.io.R.domElement.clientWidth||innerWidth)/p.w
// 문·트렁크가 닫힌 차만. rec 칸: 12~15 문, 16 트렁크, 19 내린 창
function fineRef(one,type,buf,o,px){return one.pick&&!buf[o+12]&&!buf[o+13]&&!buf[o+14]&&!buf[o+15]&&!buf[o+16]&&!buf[o+19]?one.pick(type,px):null}
function intervals(tex,work){
 const raw=tex.image.data,span=SUB*6,per=192/SUB
 const out=new Float32Array(ceil(raw.length/192)*per)
 const n=floor(raw.length/192)
 for(let block=0;block<n;block++){
  for(let k=0;k<32/SUB;k++){
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
   let i=block*192+k*span
   for(let t=i;t<i+span;t+=2){
    const u=raw[t],v=raw[t+1];if(!(u|v))continue
    const x=(u&4095)/4095*(work?4:2.5)-(work?2:1.25)
    const y=(u>>>12&4095)/4095*(work?5:2.05)-(work?.5:.05)
    const z=(v&8191)/8191*(work?12:5.5)-(work?6:2.75)
    if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z
   }
   const j=block*per+k*6
   if(!Number.isFinite(x0)){out[j+3]=-1;continue}
   out[j]=(x0+x1)*.5;out[j+1]=(y0+y1)*.5;out[j+2]=(z0+z1)*.5
   out[j+3]=(x1-x0)*.5;out[j+4]=(y1-y0)*.5;out[j+5]=(z1-z0)*.5
  }
 }
 return out
}
// 32개 묶음 하나를 감싼 상자(네 개 묶음 상자 여덟을 합침)
function tiles36(tex,work){
 const raw=tex.image.data,out=new Float32Array(floor(raw.length/192)*6)
 for(let b=0;b<out.length/6;b++){
  let x0=1/0,y0=1/0,z0=1/0,x1=-1/0,y1=-1/0,z1=-1/0
  for(let t=b*192;t<b*192+192;t+=2){
   const u=raw[t],v=raw[t+1];if(!(u|v))continue
   const x=(u&4095)/4095*(work?4:2.5)-(work?2:1.25),y=(u>>>12&4095)/4095*(work?5:2.05)-(work?.5:.05),z=(v&8191)/8191*(work?12:5.5)-(work?6:2.75)
   if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z
  }
  const j=b*6
  if(!Number.isFinite(x0)){out[j+3]=-1;continue}
  out[j]=(x0+x1)*.5;out[j+1]=(y0+y1)*.5;out[j+2]=(z0+z1)*.5;out[j+3]=(x1-x0)*.5+1e-5;out[j+4]=(y1-y0)*.5+1e-5;out[j+5]=(z1-z0)*.5+1e-5
 }
 return out
}
function issue(c,q,p,on,N,id,buf,ref,type,bones,stats){
 const start=20*id,work=type===25,origin=buf[start],up=buf[start+1],depth=buf[start+2],yaw=buf[start+3],pitch=buf[start+4]
 const closed=!work&&!buf[start+16]&&!buf[start+12]&&!buf[start+13]&&!buf[start+14]&&!buf[start+15]
 let a=ref
 if(on&&closed&&!ref.lv){
  const car=c.temp||(c.temp={doors:[0,0,0,0],trunk:0})
  car.type=type;car.yaw=yaw;car.pitch=pitch
  a=c.one.view(car,p.guide,p.h/p.u)||ref
 }
 stats.vehicles++;stats.in+=ref.length*16;stats.hint+=(ref.length-a.length)*16
 let mask=null
 if(a!==ref){
  mask=c.masks??=new WeakMap()
  let bits=mask.get(a)
  if(!bits){
   bits=new Uint8Array(ref.length/2)
   for(let i=0,k=0;i<ref.length&&k<a.length;i+=2)if(a[k]===ref[i]){bits[i>>1]=1;k+=2}
   mask.set(a,bits)
  }
  mask=bits
 }
 a=ref
 reserve(q,q.n+a.length*16/N)
 const w=q.bit.array
 let z=q.n*4
 if(N===32&&!(on&&p.single)){
  for(let i=0;i<a.length;i+=2){
   w[z++]=a[i];w[z++]=id;w[z++]=a[i+1];w[z++]=work?4:ref.lv||0
  }
  q.n=z/4;return
 }
 const C=cos(yaw),S=sin(yaw),U=cos(pitch),V=sin(pitch)
 const A=p.x*C-p.z*S,B=p.x*S+p.z*C,D0=p.y*U+B*V,E=B*U-p.y*V,F=p.a*C-p.d*S,H=p.a*S+p.d*C,I=p.b*U+H*V,J=H*U-p.b*V
 const X=origin*p.x+up*p.y+depth*p.z+p.o,Y=origin*p.a+up*p.b+depth*p.d+p.q
 const t=N===32?(work?(c.workT??=tiles36(c.work.sheet,true)):(c.passT??=tiles36(c.one.tex,false))):work?(c.workB??=intervals(c.work.sheet,true)):(c.passB??=intervals(c.one.tex,false))
 const n=N===32?1:32/SUB,lv=work?4:ref.lv||0,eps=p.pad,Xhi=p.w-1+eps,Yhi=p.h-1+eps
 const raw=(work?c.work.sheet:c.one.tex).image.data
 const mx=(work?4:2.5)/4095,my=(work?5:2.05)/4095,mz=(work?12:5.5)/8191
 let ax36,ay36,az36,dx36,dy36,dz36,px36,py36
 let old=-1,kx=0,ky=0,kz=0,dx=0,dy=0,dz=0,ax,ay,az,bx,by,bz,ox,oy
 for(let i=0;i<a.length;i+=2){
  const tile=a[i],part=a[i+1]
  if(part!==old){
   old=part
   kx=A;ky=D0;kz=E;dx=F;dy=I;dz=J;ox=X;oy=Y
   if(work){
    const m=((id-452)*12+part)*16
    kx=A*bones[m]+D0*bones[m+1]+E*bones[m+2]
    ky=A*bones[m+4]+D0*bones[m+5]+E*bones[m+6]
    kz=A*bones[m+8]+D0*bones[m+9]+E*bones[m+10]
    dx=F*bones[m]+I*bones[m+1]+J*bones[m+2]
    dy=F*bones[m+4]+I*bones[m+5]+J*bones[m+6]
    dz=F*bones[m+8]+I*bones[m+9]+J*bones[m+10]
    ox+=A*bones[m+12]+D0*bones[m+13]+E*bones[m+14]
    oy+=F*bones[m+12]+I*bones[m+13]+J*bones[m+14]
   }else if(part>0&&part<5){
    const r=buf[start+6],s=part<3?buf[start+5]:0,vr=cos(r),ur=sin(r),vs=cos(s),us=sin(s)
    const cr=A*us+E*vs,sr=F*us+J*vs
    kx=A*vs-E*us;ky=D0*vr+cr*ur;kz=cr*vr-D0*ur
    dx=F*vs-J*us;dy=I*vr+sr*ur;dz=sr*vr-I*ur
    const h=c.head.cars[type].wheel[part-1]
    ox+=(A-kx)*h[0]+(D0-ky)*h[1]+(E-kz)*h[2]
    oy+=(F-dx)*h[0]+(I-dy)*h[1]+(J-dz)*h[2]
   }
   ax36=kx*mx;ay36=ky*my;az36=kz*mz;dx36=dx*mx;dy36=dy*my;dz36=dz*mz
   px36=ox-kx*(work?2:1.25)-ky*(work?.5:.05)-kz*(work?6:2.75)
   py36=oy-dx*(work?2:1.25)-dy*(work?.5:.05)-dz*(work?6:2.75)
   ax=abs(kx);ay=abs(ky);az=abs(kz);bx=abs(dx);by=abs(dy);bz=abs(dz)
  }
  const bypass=!work&&!closed&&part>4
  const uncertain=!mask||!mask[i>>1]
  for(let h=0,j=tile*6*n;h<n;h++,j+=6){
   if(t[j+3]<0)continue
   if(!bypass){
    const x=t[j],y=t[j+1],d=t[j+2],u=t[j+3],v=t[j+4],l=t[j+5]
    const xx=kx*x+ky*y+kz*d+ox,wx=ax*u+ay*v+az*l
    if(xx-wx>Xhi||xx+wx< -eps||ceil(xx-wx-eps)>xx+wx+eps)continue
    const yy=dx*x+dy*y+dz*d+oy,wy=bx*u+by*v+bz*l
    if(yy-wy>Yhi||yy+wy< -eps||ceil(yy-wy-eps)>yy+wy+eps)continue
   }
   if(N===32){w[z++]=tile;w[z++]=id;w[z++]=part;w[z++]=lv;continue}
   if(!bypass&&(uncertain||p.u>2.5)){
    const first=tile*192+h*SUB*6
    let hit=false
    if(N===1){
     for(let at=first,k=0;k<SUB;at+=6,k++)if(touch36(raw,at,ax36,ay36,az36,dx36,dy36,dz36,px36,py36,eps)){w[z++]=tile+(h*SUB+k)/32;w[z++]=id;w[z++]=part;w[z++]=lv}
     continue
    }
    for(let at=first;at<first+SUB*6;at+=6){
     if(touch36(raw,at,ax36,ay36,az36,dx36,dy36,dz36,px36,py36,eps)){hit=true;break}
    }
    if(!hit)continue
   }
   for(let k=0;k<SUB;k+=N){w[z++]=tile+(h*SUB+k)/32;w[z++]=id;w[z++]=part;w[z++]=lv}
  }
 }
 stats.empty+=a.length*16-(z/4-q.n)*N;q.n=z/4
}

// Keep the five seeded plant groups. Avoid changing a single original transform
// or colour. On a shadow refresh the light still sees the entire site.
function collect(c){
 c.plants=[];c.land=[];c.shell=[];c.mask=null
 c.io.S.updateMatrixWorld(true)
 c.io.S.traverse(o=>{
  if(!o.isMesh)return
  if(o.isInstancedMesh&&o.name.startsWith('Planting ')&&o.geometry.attributes.stairEdges){
   const attrs=[o.instanceMatrix,o.instanceColor,o.geometry.attributes.stairEdges]
   const src=attrs.map(a=>a.array.slice())
   const boxes=[],xf=new T.Matrix4(),n=o.count
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
   for(let i=0;i<n;i++){
    o.getMatrixAt(i,xf)
    boxes.push(o.geometry.boundingSphere.clone().applyMatrix4(xf.premultiply(o.matrixWorld)).expandByPoint(new T.Vector3().setFromMatrixPosition(xf)))
   }
   c.plants.push({o,attrs,src,boxes,n,small:false})
  }
  if(/^(yard\.(structure|paint|lamp|lamps|paving)|road\/(street furniture|paving|paint)|grass2?|grassland|Planting • surface contact)$/i.test(o.name))land(c,o)
  if(o.parent?.name==='AN’S · exterior'&&!o.isInstancedMesh)walls(c,o)
 })
}
function land(c,o){
 const g=o.geometry,p=g.attributes.position
 if(!p||p.normalized||g.isInstancedBufferGeometry||o.isInstancedMesh||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity)return
 const src=g.index?.array,len=src?.length||p.count
 if(len<180)return
 const bins=[],v=new T.Vector3()
 for(let i=0;i<len;){
  const start=i,b=new T.Box3()
  do{
   for(let j=0;j<3;j++,i++)b.expandByPoint(v.fromBufferAttribute(p,src?src[i]:i).applyMatrix4(o.matrixWorld))
  }while(i<len&&i<start+72)
  bins.push({b:b.expandByScalar(.1),start,end:i})
 }
 const part=new T.BufferGeometry()
 for(const k in g.attributes)part.setAttribute(k,g.attributes[k])
 part.setIndex(new T.BufferAttribute(p.count>65535?new Uint32Array(len):new Uint16Array(len),1).setUsage(T.DynamicDrawUsage))
 part.boundingSphere=g.boundingSphere?.clone()||null
 part.userData.full45=g // 반 점보다 작은 조각 빼기(index.html Mesh45)가 온 모양에서 만들게
 c.land.push({o,g,part,bins,src,len})
}
function still(c,fr,on){
 const r=c.io.R,full=!on||!fr||r.shadowMap.needsUpdate
 const stats=c.stat.plants={in:0,out:0,batches:0,land:[]}
 for(const a of c.plants){
  const {o,n,attrs,src,boxes}=a;let k=0
  stats.in+=n
  if(!full||a.small){
   for(let j=0;j<n;j++){
    if(!full&&!fr.intersectsSphere(boxes[j]))continue
    if(a.small||k!==j)for(let b=0;b<attrs.length;b++){
     const attr=attrs[b],d=attr.itemSize,idx=j*d
     attr.array.set(src[b].subarray(idx,idx+d),k*d)
    }
    k++
   }
   if(a.small||k<n)for(const attr of attrs)attr.needsUpdate=true
   o.count=k;a.small=k<n
  }
  stats.out+=o.count;if(o.count)stats.batches++
 }
 for(const a of c.land){
  const {o,g,part,bins,src,len}=a
  if(o.geometry!==g&&o.geometry!==part)continue
  let k=0
  if(full)o.geometry=g
  else{
   const dst=part.index.array
   for(const row of bins)if(fr.intersectsBox(row.b)){
    for(let i=row.start;i<row.end;i++)dst[k++]=src?src[i]:i
   }
   if(k){part.index.updateRange.count=k;part.index.needsUpdate=true}
   part.setDrawRange(0,k);o.geometry=part
  }
  stats.land.push([o.name,len/3,full?len/3:k/3])
 }
}


// Build occluders from *actual* exterior geometry. Don't use a rectangular
// stand-in for this horseshoe floor plan. No awnings or transparent openings.
function walls(c,o){
 const g=o.geometry,m=o.material,p=g.attributes.position
 if(!(m?.isMeshLambertMaterial||m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshPhongMaterial)||
  m.transparent||m.alphaTest||m.alphaMap||m.displacementMap||m.opacity<1||m.clippingPlanes||!m.depthWrite||!m.colorWrite||
  !p||p.normalized||g.isInstancedBufferGeometry||o.isSkinnedMesh||o.morphTargetInfluences||g.groups.length)return
 const points=[],idx=g.index,tail=min(idx?idx.count:p.count,g.drawRange.count+g.drawRange.start)
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),vec=new T.Vector3(),other=new T.Vector3()
 function pos(out,i){return out.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(o.matrixWorld)}
 for(let i=g.drawRange.start;i+2<tail;i+=3){
  pos(a,i);pos(b,i+1);pos(d,i+2)
  if(min(a.y,b.y,d.y)<3||vec.subVectors(b,a).cross(other.subVectors(d,a)).lengthSq()<16)continue
  points.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z)
 }
 if(points.length)c.shell.push({o,g,m,points:new Float32Array(points),matrix:o.matrixWorld.clone(),tail,side:m.side})
}
function valid(q){
 const {o,m,g}=q
 for(let v=o;v;v=v.parent)if(!v.visible)return false
 return o.geometry===g&&o.material===m&&m.visible&&!m.transparent&&m.depthWrite&&m.side===q.side&&q.matrix.equals(o.matrixWorld)&&
  g.drawRange.start===0&&g.drawRange.count>=q.tail
}
// Min screen-depth tiles from the opaque shell only. A tile is represented by
// exact enclosed raster centres, minus an erosion band. An empty cell anywhere
// means we must keep the vehicle. Use the actual base depth lattice for D too.
function depth(c,p){
 if(!p.single||!c.shell.length||p.u>13||p.w*p.h>5e6)return
 const cam=p.cam,g=p.guide,w=p.w,h=p.h
 const key=[w,h,p.x,p.y,p.z,p.o,p.a,p.b,p.d,p.q,g.x,g.y,g.z,cam.near,cam.far,cam.position.dot(g)].join()
 if(c.occlusion?.key===key&&c.shell.every(q=>q.ready===valid(q)))return c.occlusion
 const pos=cam.position.dot(g),xs=w,ys=h
 const mask=c.occlusion?.zbuf?.length===xs*ys?c.occlusion.zbuf:new Float32Array(xs*ys)
 mask.fill(-Infinity)
 let count=0
 for(const q of c.shell){
  q.ready=valid(q);if(!q.ready)continue
  const t=q.points
  for(let i=0;i<t.length;i+=9){
   let ax=p.x*t[i]+p.y*t[i+1]+p.z*t[i+2]+p.o,ay=p.a*t[i]+p.b*t[i+1]+p.d*t[i+2]+p.q
   let bx=p.x*t[i+3]+p.y*t[i+4]+p.z*t[i+5]+p.o,by=p.a*t[i+3]+p.b*t[i+4]+p.d*t[i+5]+p.q
   let cx=p.x*t[i+6]+p.y*t[i+7]+p.z*t[i+8]+p.o,cy=p.a*t[i+6]+p.b*t[i+7]+p.d*t[i+8]+p.q
   const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
   if(!det||det<0&&q.side===T.FrontSide||det>0&&q.side===T.BackSide)continue
   if(det<0){let tmp=bx;bx=cx;cx=tmp;tmp=by;by=cy;cy=tmp}
   const A=g.x*t[i]+g.y*t[i+1]+g.z*t[i+2],B=g.x*t[i+3]+g.y*t[i+4]+g.z*t[i+5],C=g.x*t[i+6]+g.y*t[i+7]+g.z*t[i+8]
   const z=min(A,B,C)
   if(pos-max(A,B,C)<=cam.near+.05||pos-z>=cam.far-.05)continue
   const r0=max(0,ceil(min(ax,bx,cx))),r1=min(w-1,floor(max(ax,bx,cx)))
   const s0=max(0,ceil(min(ay,by,cy))),s1=min(h-1,floor(max(ay,by,cy)))
   if(r1<r0||s1<s0)continue
   const u0=ay-by,v0=bx-ax,u1=by-cy,v1=cx-bx,u2=cy-ay,v2=ax-cx
   const m0=p.pad*(abs(u0)+abs(v0)),m1=p.pad*(abs(u1)+abs(v1)),m2=p.pad*(abs(u2)+abs(v2))
   count++
   for(let y=s0;y<=s1;y++){
    let e0=(r0-ax)*u0+(y-ay)*v0-m0,e1=(r0-bx)*u1+(y-by)*v1-m1,e2=(r0-cx)*u2+(y-cy)*v2-m2
    for(let x=r0;x<=r1;x++,e0+=u0,e1+=u1,e2+=u2)if(e0>0&&e1>0&&e2>0){
     const at=y*w+x;if(mask[at]<z)mask[at]=z
    }
   }
  }
 }
 c.stat.occluders=count
 return c.occlusion={key,zbuf:mask}
}
function covered(c,x,y,z,r){
 const p=c.frame,oc=c.ztest
 if(!p||!oc||!Number.isFinite(x+y+z+r)||!c.io.cam.isOrthographicCamera)return false
 const g=p.guide,near=g.x*x+g.y*y+g.z*z+r+.08
 const dx=p.x*x+p.y*y+p.z*z+p.o,dy=p.a*x+p.b*y+p.d*z+p.q,m=p.u*r+1.01+p.pad
 const a=max(ceil(dx-m),0),b=min(floor(dx+m),p.w-1),u=max(ceil(dy-m),0),v=min(floor(dy+m),p.h-1)
 if(b<a||v<u)return false
 for(let j=u;j<=v;j++)for(let i=a+j*p.w,l=b+j*p.w;i<=l;i++)if(oc.zbuf[i]<=near)return false
 return true
}
const STRIDE=12, RUN=16
function segments(g,ix,first,n,offset,extra){
 const A=g.attributes,V=A.aP.array,D=A.aD.array,J=A.aJ.array,Q=A.aW.array,N=A.aN.array,C=A.aC.array
 const result=new Float32Array(Math.ceil(n/(3*RUN))*STRIDE)
 let at=0
 for(let start=first;start<first+n;start+=3*RUN){
   const end=Math.min(start+3*RUN,first+n)
   let x0=1e4,y0=1e4,z0=1e4,x1=-1e4,y1=-1e4,z1=-1e4,mask=0,rot=0,margin=0,flags=0
   for(let i=start;i<end;i++){
    let q=ix[i]+offset,v=q*3,k=q*4,t=N[k+3],j=J[k],a=Q[k],b=Q[k+1],c=Q[k+2],d=Q[k+3]
    if(t>6||j>23||a+b+c+d!==255||((t===2||t===3)&&(c||d))){mask=0;break}
    if(a)mask|=1<<j
    if(t===2||t===3){if(b)mask|=1<<(t+22)}
    else {if(b)mask|=1<<J[k+1];if(c)mask|=1<<J[k+2];if(d)mask|=1<<J[k+3]}
    if(t>=4){
     const side=t===5?2:1
     rot|=side
     if(t===6)flags|=1
     if(V[v+1]>12780)flags|=2
    }else rot|=4
    if((t===2||t===3)&&a&&V[v+1]<16360){mask=0;break}
    const x=V[v]/16000,y=V[v+1]/16000,z=V[v+2]/16000
    const moving=t===1||t>=4
    const dx=moving?D[v]/16000:0,dy=moving?D[v+1]/16000:0,dz=moving?D[v+2]/16000:0
    let pad=0
    if(!extra){
      const zone=Math.floor((C[k+3]%128)/10)
      if(zone===2)pad=.003
      if(zone===3||zone===4||zone===7){
        if(t===2||t===3)pad=.23*Math.max(Math.abs(x-(t===2?-.169:.169)),Math.abs(z+.004))
        else if(y>.375&&y<1.445)pad=.045*Math.max(Math.abs(x),Math.abs(z))
        if(t===1)pad=.045*Math.max(Math.abs(x),Math.abs(z),Math.abs(x+dx),Math.abs(z+dz))
      }
    }
    margin=Math.max(margin,N[k+2]/60000)
    x0=Math.min(x0,x,x+dx);x1=Math.max(x1,x,x+dx)
    y0=Math.min(y0,y,y+dy);y1=Math.max(y1,y,y+dy)
    z0=Math.min(z0,z,z+dz);z1=Math.max(z1,z,z+dz)
    if(pad) {
      x0=Math.min(x0,Math.min(x,x+dx)-pad);x1=Math.max(x1,Math.max(x,x+dx)+pad)
      z0=Math.min(z0,Math.min(z,z+dz)-pad);z1=Math.max(z1,Math.max(z,z+dz)+pad)
      if(pad===.003)y0=Math.min(y0,Math.min(y,y+dy)-.001)
    }
   }
   if(rot>2&&rot!==4)mask=0
   result[at]=start;result[at+1]=end;result[at+2]=mask&0xffffff;result[at+3]=((mask>>>24)<<2)|(rot&3)
   result[at+4]=(x0+x1)/2;result[at+5]=(y0+y1)/2;result[at+6]=(z0+z1)/2
   result[at+7]=(x1-x0)/2+.000012;result[at+8]=(y1-y0)/2+.000012;result[at+9]=(z1-z0)/2+.000012
   result[at+10]=margin;result[at+11]=flags
   at+=STRIDE
 }
 return result
}
// Project interval boxes for the current bones, not bind-pose spheres.
// The guard accounts for subpixel quantization, normal offsets and matrix roundoff.
// Near the sample boundary the original indices always win.
function projector34(o,gl){
 const {T,batch,uniforms34:U}=o,cap=batch.cap
 let per,mat
 const rest=U.rest.value
 const m=new T.Matrix4(),vp=new T.Vector4(),sp=(gl.sub41??=gl.getParameter(gl.SUBPIXEL_BITS))
 const aa=gl.getContextAttributes()?.antialias!==false
 const buf=new Float64Array(cap*24*8),ready=new Uint8Array(cap),styles=new Float64Array(cap*8)
 let W,H,X,Y,Z,O,Ux,Uy,Uz,Oy,unit,guard
 const dyn={clip,skip:0,blocks:0}
 function frame(r,c){
  // rows31 replaces image.data with a growing subarray at 16, 32, 64, ... actors.
  per=U.per.value.full31||U.per.value.image.data;mat=U.bones.value.full31||U.bones.value.image.data
  if(!c.isOrthographicCamera||r.xr?.isPresenting||!sp||r.getContext()!==gl||!r.getCurrentViewport)return null
  const target=r.getRenderTarget()
  if((!target&&aa)||target?.samples>0||target?.isWebGLMultisampleRenderTarget)return null
  r.getCurrentViewport(vp)
  W=vp.z;H=vp.w
  if(W<=0||H<=0||!Number.isInteger(W)||!Number.isInteger(H)||vp.x%1||vp.y%1)return null
  m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const q=m.elements
  if(q[3]||q[7]||q[11]||Math.fround(q[15])!==1)return null
  X=q[0]*W*.5;Y=q[4]*W*.5;Z=q[8]*W*.5;O=(1+q[12])*W*.5-.5
  Ux=q[1]*H*.5;Uy=q[5]*H*.5;Uz=q[9]*H*.5;Oy=(1+q[13])*H*.5-.5
  unit=Math.max(Math.hypot(X,Y,Z),Math.hypot(Ux,Uy,Uz))
  // The coordinate limit is wider than a26. Outside the tested bounds, issue all indices.
  const world=Math.max(Math.abs(c.position.x),Math.abs(c.position.y),Math.abs(c.position.z),512)
  if(world>2048||!Number.isFinite(unit)||unit<.00001)return null
  guard=Math.pow(2,-Math.min(12,sp))+.0006+unit*(.00075+world*0.0000018)
  ready.fill(0);dyn.skip=0;dyn.blocks=0
  return dyn
 }
 function prepare(row){
  let k=row*24,rid=row*8
  const wid=per[k+1],eye=per[k+4],height=per[k+5]
  if(!(wid>.38&&wid<2.5&&per[k]===row&&per[k+2]>=0&&per[k+2]<=1&&per[k+6]>=0&&per[k+6]<=1&&per[k+7]>=0&&per[k+7]<=1&&eye>0&&height>0)){
    ready[row]=2;return
  }
  ready[row]=1
  styles[rid]=wid;styles[rid+1]=1/wid
  for(let i=0;i<2;i++){
   const turn=per[k+(i?15:3)]
   styles[rid+2+i*2]=Math.cos(turn);styles[rid+3+i*2]=Math.sin(turn)
  }
  styles[rid+6]=per[k+23]
  for(let j=0;j<24;j++){
   let a=wid,b=1,h=rest[4*j+3]
   if(j===2){a=eye;h*=height}
   else if(j===3||j===4||j===6||j===7){a=1;b=1/wid}
   else if(j===9||j===10||j===12||j===13){const d=1+.6*(wid-1);a/=d;b=1/d}
   const p=4*j,x=rest[p],y=rest[p+1],z=rest[p+2]
   const t=(k+j)*12,e=(k+j)*8
   const a0=mat[t],a1=mat[t+1],a2=mat[t+2],a3=mat[t+3]
   const b0=mat[t+4],b1=mat[t+5],b2=mat[t+6],b3=mat[t+7]
   const c0=mat[t+8],c1=mat[t+9],c2=mat[t+10],c3=mat[t+11]
   buf[e]=(a0*X+b0*Y+c0*Z)*a
   buf[e+1]=(a1*X+b1*Y+c1*Z)*h
   buf[e+2]=(a2*X+b2*Y+c2*Z)*b
   buf[e+3]=a3*X+b3*Y+c3*Z+O-buf[e]*x-buf[e+1]*y-buf[e+2]*z
   buf[e+4]=(a0*Ux+b0*Uy+c0*Uz)*a
   buf[e+5]=(a1*Ux+b1*Uy+c1*Uz)*h
   buf[e+6]=(a2*Ux+b2*Uy+c2*Uz)*b
   buf[e+7]=a3*Ux+b3*Uy+c3*Uz+Oy-buf[e+4]*x-buf[e+5]*y-buf[e+6]*z
  }
 }
 function miss(b,i,row){
  const j=row*8,flags=b[i+11]|0,arm=(b[i+3]|0)>>>2,hand=b[i+3]&3
  let M=b[i+2]|0
  if(!(M|arm)||flags&1&&styles[j+6]!==0)return false
  let x=b[i+4],y=b[i+5],z=b[i+6],dx=b[i+7],dy=b[i+8],dz=b[i+9]
  if(hand){
   const left=hand===2,Xa=left?.169:-.169,s=styles[j+(left?5:3)],c=styles[j+(left?4:2)]
   const u=(x-Xa)*styles[j],v=z+.004
   if(flags&2){
    const rad=Math.hypot(Math.abs(u)+dx*styles[j],Math.abs(v)+dz)
    dx=rad*styles[j+1];dz=rad;x=Xa;z=-.004
   }else{
    let ex=dx*Math.abs(c)+dz*Math.abs(s)*styles[j+1]
    dz=dx*Math.abs(s)*styles[j]+dz*Math.abs(c)
    dx=ex;x=Xa+(c*u+s*v)*styles[j+1];z=c*v-s*u-.004
   }
  }
  let l=Infinity,h=-Infinity,t=Infinity,v=-Infinity
  const offset=row*192
  while(M){
   const joint=31-Math.clz32(M&-M),r=offset+8*joint
   M&=M-1
   const u=buf[r]*x+buf[r+1]*y+buf[r+2]*z+buf[r+3]
   const f=buf[r+4]*x+buf[r+5]*y+buf[r+6]*z+buf[r+7]
   const a=Math.abs(buf[r])*dx+Math.abs(buf[r+1])*dy+Math.abs(buf[r+2])*dz
   const d=Math.abs(buf[r+4])*dx+Math.abs(buf[r+5])*dy+Math.abs(buf[r+6])*dz
   if(u-a<l)l=u-a;if(u+a>h)h=u+a
   if(f-d<t)t=f-d;if(f+d>v)v=f+d
  }
  if(arm){
    if(arm===3)return false
    const j0=(row*24+(arm===1?9:12))*12,j1=j0+12
    const h0=Math.hypot(mat[j0+1],mat[j0+5],mat[j0+9]),h1=Math.hypot(mat[j1+1],mat[j1+5],mat[j1+9])
    if(h0<1e-6||h1<1e-6)return false
    const ex=mat[j1+3],ey=mat[j1+7],ez=mat[j1+11],a=h0/.293
    const u=X*ex+Y*ey+Z*ez+O,f=Ux*ex+Uy*ey+Uz*ez+Oy
    const rad=Math.hypot((Math.abs(x-(arm===1?-.169:.169))+dx)*styles[j],Math.abs(z+.004)+dz)*a*unit
    const low=Math.min(0,1.036-y-dy)*a/h0,hi=Math.max(0,1.036-y+dy)*a/h1
    const add=(Math.abs(1.036-y)<.085+dy?.043*a*unit:0)+rad
    const x0=low*(X*mat[j0+1]+Y*mat[j0+5]+Z*mat[j0+9])
    const y0=low*(Ux*mat[j0+1]+Uy*mat[j0+5]+Uz*mat[j0+9])
    const x1=hi*(X*mat[j1+1]+Y*mat[j1+5]+Z*mat[j1+9])
    const y1=hi*(Ux*mat[j1+1]+Uy*mat[j1+5]+Uz*mat[j1+9])
    l=Math.min(l,u+Math.min(0,x0,x1)-add);h=Math.max(h,u+Math.max(0,x0,x1)+add)
    t=Math.min(t,f+Math.min(0,y0,y1)-add);v=Math.max(v,f+Math.max(0,y0,y1)+add)
  }
  const safety=guard+unit*b[i+10]
  // Exclude only when no physical sample centre is in the dilated rectangle.
  return h+safety<0||l-safety>W-1||v+safety<0||t-safety>H-1||
    Math.ceil(l-safety)>h+safety||Math.ceil(t-safety)>v+safety
 }
 function clip(b,row,src,base,out,k){
   if(!ready[row])prepare(row)
   dyn.blocks+=b.length/STRIDE
   for(let i=0;i<b.length;i+=STRIDE){
    if(ready[row]===1&&miss(b,i,row)){dyn.skip++;continue}
    for(let p=b[i]|0,last=b[i+1]|0;p<last;p++)out[k++]=src[p]+base
   }
   return k
 }
 return {frame}
}

// Crowdperf34 intervals on the original streetBody L0. No patched GL entry
// points. Copy immutable vertex streams once per local seat, stream indices
// only. Keep front/double group order, per-row tint, maps and materials.
const skins=new WeakMap()
function personHidden(p){
 const c=active
 if(!enabled()||!c?.io)return false
 return covered(c,p.x,p.y+.92,p.z,1.35)
}
function bodySlot(t,cap){
 const g=t.g,d=new T.BufferGeometry(),nv=g.attributes.aP.count
 for(const [k,a] of Object.entries(g.attributes)){
  if(k==='position'||k==='iR')continue
  const arr=new a.array.constructor(cap*a.array.length)
  for(let i=0;i<cap;i++)arr.set(a.array,i*a.array.length)
  d.setAttribute(k,new T.BufferAttribute(arr,a.itemSize,a.normalized))
 }
 d.setAttribute('position',d.attributes.aP)
 d.setAttribute('iR',new T.BufferAttribute(new Float32Array(nv*cap),1).setUsage(T.DynamicDrawUsage))
 const sz=g.index.count*cap
 d.setIndex(new T.BufferAttribute(nv*cap>65535?new Uint32Array(sz):new Uint16Array(sz),1).setUsage(T.DynamicDrawUsage))
 const parts=g.groups.map(b=>segments(g,g.index.array,b.start,b.count,0,true))
 const a={d,parts,nv,cap};skins.set(t,a);return a
}
function pedestrians(batch,actors,q){
 const c=active
 if(!c?.io||!batch?.models)return
 const {R,cam}=c.io,stat=c.stat.people={people:actors.length,in:q.triangles,out:q.triangles,blocks:0,skip:0}
 let pr=null
 for(const model of Object.values(batch.models)){
  const t=model.tiers[0]
  if(!t?.mesh)continue
  t.mesh.geometry=t.g
  if(!enabled()||!t.n||!t.mesh.visible)continue
  if(!pr){
   const api=c.walk??=projector34({T,batch,uniforms34:model.u},R.getContext())
   pr=api.frame(R,cam)
   if(!pr)continue
  }
  let s=skins.get(t)
  if(!s||s.cap<t.n){s?.d.dispose();s=bodySlot(t,Math.min(batch.cap,2**Math.ceil(Math.log2(t.n))))}
  const {d,nv,parts}=s,rows=d.attributes.iR,index=d.index,src=t.g.index
  let k=0
  d.clearGroups()
  for(let j=0;j<t.n;j++)rows.array.fill(t.inst.array[j],j*nv,(j+1)*nv)
  for(let i=0;i<parts.length;i++){
   const start=k
   for(let j=0;j<t.n;j++)k=pr.clip(parts[i],t.inst.array[j],src.array,nv*j,index.array,k)
   if(k>start)d.addGroup(start,k-start,t.g.groups[i].materialIndex)
  }
  const delta=(t.n*src.count-k)/3
  stat.out-=delta;q.triangles-=delta
  if(!k){t.mesh.visible=false;continue}
  index.updateRange.count=k;index.needsUpdate=true
  rows.updateRange.count=t.n*nv;rows.needsUpdate=true
  d.setDrawRange(0,k);t.mesh.geometry=d
 }
 if(pr){stat.blocks=pr.blocks;stat.skip=pr.skip}
}


Object.defineProperty(G,'ANS_ROADPERF36',{configurable:true,get:()=>flag,set:v=>{
 const change=flag;flag=v!==false&&v!==0
 if(change!==flag)active?.io?.dirty()
}})
G.RoadPerf36={attach,connect,moving,service,pedestrians,personHidden,get stats(){return active?.stat}}
})(globalThis)
