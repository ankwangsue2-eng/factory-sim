/* AN'S · crowdperf34 · ci/19 · THREE r147 / wardrobe34.1
   Exact sample rejection, one shared dictionary of vertices, full resolution at all times.
   A flag set to false or 0 selects the original wardrobe on the next paint. */
;(function(G,W){
'use strict'
if(!W||W.version!==34)throw Error('옷장 34 먼저 로드')
if(G.ANS_Crowd34)return
const on=()=>G.ANS_CROWDPERF34!==false&&G.ANS_CROWDPERF34!==0
const K=Symbol('34')
function bind(e){
 if(!e?.batch||e[K])return e
 e[K]=true
 const batch=e.batch,paint=e.paint
 e.paint=function(renderer,camera,...other){
  const m=batch.perf34
  if(!m)return paint.call(this,renderer,camera,...other)
  m.context=on()?{renderer,camera}:null
  try{return paint.call(this,renderer,camera,...other)}finally{m.context=null}
 }
 return e
}
// Clothes are stored once. Row numbers can change while the camera pans.
// Positions, compressed normals, bone weights and triangle order are never resampled.
const attributes=['aP','aD','aN','aC','aW','aM','aJ','aT','aS']
function vat(o){
 const {T,batch,meshData,customBlock,vs,fs,slot,uniforms34:U}=o
 const cache=new Map(),pending=[],seen=[],sizes=[]
 let g,draw,cap=0,limit=0,used=0,links=0,base=0,last=0,tick=0
 const size=(n,q)=>Math.ceil(n/q)*q
 const table=new Float32Array(4*batch.cap)
 const lookup=new T.DataTexture(table,batch.cap,1,T.RGBAFormat,T.FloatType)
 lookup.needsUpdate=true
 const mat=new T.ShaderMaterial({vertexShader:vs.replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=texelFetch(wardRow,ivec2(int(iR+.5),0),0).x;')
  .replace('attribute float iR;','uniform highp sampler2D wardRow;\nattribute float iR;'),
  fragmentShader:fs,uniforms:{...U,wardRow:{value:lookup}},defines:{PACK:1,NEAR:1,TWO:1},side:T.DoubleSide,toneMapped:false})
 function shape(p){
  let parts=p.맞춤?(W.fabric42||W.fabric)(p):[]
  if(!p.맞춤)for(const name of W.slots)if(p[name]?.parts?.length)parts.push(...p[name].parts)
  if(!parts.length)return {p,n:0,count:0}
  const t=customBlock(T,parts,slot),n=t.attributes.aP.count
  const src=t.index.array,ix=n<65536?new Uint16Array(src):src
  return {p,n,count:ix.length,ix,tmp:t,work:null,parts45:t.userData.parts45,level45:0}
 }
 function plan(actors){
  ++tick;pending.length=0;seen.length=0
  let nv=0,ni=0,active=0
  for(let i=0;i<actors.length;i++){
    let p=actors[i],a=cache.get(p)
    if(!a){
      a=shape(p);cache.set(p,a)
      if(a.n){pending.push(a);nv+=a.n;ni+=a.count}
    }
    a.used=tick
    if(!a.n)continue
    seen.push(a);a.row=i;active+=a.count
  }
  if(!active){if(draw)draw.visible=false;return}
  if(!g||used+nv>cap||links+ni>limit||last+pending.length>batch.cap){
    // Remove absent garments only on a capacity miss. A camera move cannot rebuild a body.
    nv=ni=0
    for(const [p,a] of cache){
      if(a.used!==tick){cache.delete(p);continue}
      nv+=a.n;ni+=a.count
    }
    const ncap=Math.max(cap,size(nv,8192)),nl=Math.max(limit,size(ni,49152))
    const growing=ncap>cap||nl>limit
    const fresh=growing?meshData(T,ncap,nl):g
    if(growing){
      fresh.setAttribute('iR',new T.BufferAttribute(new Uint16Array(ncap),1))
      fresh.setAttribute('position',fresh.attributes.aP)
      fresh.index.setUsage(T.DynamicDrawUsage)
      if(!draw){
       draw=new T.Mesh(fresh,mat);draw.renderOrder=1;draw.name='AN’S · 군중34 옷';draw.frustumCulled=false;batch.mesh.add(draw)
      }else{draw.geometry=fresh;g.dispose()}
    }
    pending.length=0
    for(let a of cache.values())if(a.n)pending.push(a)
    used=links=last=0
    cap=ncap;limit=nl
    write(fresh,pending,g);g=fresh
  }else if(pending.length)write(g,pending,g)
  draw.visible=true
  let changed=false
  for(let a of seen)if(table[4*a.i]!==a.row){table[4*a.i]=a.row;changed=true}
  if(changed)lookup.needsUpdate=true
 }
 function write(dst,list,old){
  let low=used
  // Map iteration follows insertion order, so in-place compaction always moves data to the left.
  for(const a of list){
   const src=a.tmp||old,from=a.tmp?0:a.v
   for(const id of attributes){
     const target=dst.attributes[id],fromArray=src.attributes[id].array,k=target.itemSize
     target.array.set(fromArray.subarray(from*k,(from+a.n)*k),used*k)
   }
   a.v=used;a.i=last++;a.tmp=null
   dst.attributes.iR.array.fill(a.i,used,used+a.n)
   used+=a.n;links+=a.count
  }
  for(const id of [...attributes,'iR']){
    const x=dst.attributes[id];x.updateRange.offset=low*x.itemSize
    x.updateRange.count=(used-low)*x.itemSize;x.needsUpdate=true
  }
  sizes.length=0
 }
 // One wardrobe vertex allocation. Only local triangle lists change. The
 // viewport is already in physical pixels in r147, including DPR and RT scale.
 const viewport45=new T.Vector4(),buffer45=new T.Vector2()
 const tolerance45=[0,.004,.012,.040]
 function density45(){
  const ctx=batch.perf34?.context,c=ctx?.camera,r=ctx?.renderer
  if(ctx?.px45>0)return ctx.px45
  if(!W.fast42||!c?.isOrthographicCamera||!r||r.xr?.isPresenting||c.isArrayCamera)return Infinity
  r.getCurrentViewport(viewport45)
  let w=viewport45.z,h=viewport45.w
  if(!(w>0&&h>0)){r.getDrawingBufferSize(buffer45);w=buffer45.x;h=buffer45.y}
  const e=c.projectionMatrix.elements
  if(e[3]||e[7]||e[11]||e[15]!==1||e[1]||e[4]||e[8]||e[9])return Infinity
  const v=Math.max(Math.abs(e[0])*w,Math.abs(e[5])*h)*.5
  return v>0?v:Infinity
 }
 function detail45(a,px){
  if(!a.parts45||!Number.isFinite(px))return 0
  const input=U.per.value,matrix=U.bones.value
  const per=input.full31||input.image.data,m=matrix.full31||matrix.image.data
  const k=24*a.row,t=k*12,b=per[k+1]*o.dyes.a[60*a.row+27]
  const scale=Math.hypot(m[t+2],m[t+6],m[t+10])
  if(!(scale>0&&b>0&&per[k]===a.row))return 0
  const size=px*Math.max(1,scale)*Math.max(1,b,1/b,per[k+4],per[k+5])
  // Crossing towards fewer triangles requires another 15% of headroom.
  // Zooming in always restores detail before the half-pixel boundary.
  for(let n=3;n>0;n--)if(size*tolerance45[n]<(n<=a.level45 ? .5 : .425))return n
  return 0
 }
 function emit45(a,l,out,k){
  const p=a.parts45,src=a.ix
  for(let j=0;j<p.length;j+=6){
   const id=p[j+2+l]
   if(id<0){
    for(let i=p[j+1];i<p[j+2];i++)out[k++]=a.v+src[i]
   }else{
    const cut=W.index45(id),base=a.v+p[j]
    for(let i=0;i<cut.length;i++)out[k++]=base+cut[i]
   }
  }
  return k
 }
 function update(actors,project,count){
  plan(actors)
  if(!seen.length)return 0
  const out=g.index.array
  const px45=density45(),hist=count.levels45=[0,0,0,0]
  let k=0,change=seen.length!==sizes.length||!!project||!!base
  for(let j=0;j<seen.length;j++){
   const a=seen[j],ix=a.ix
   const level=detail45(a,px45)
   hist[level]++
   if(sizes[j]!==a.i||level!==a.level45)change=true
   sizes[j]=a.i;a.level45=level
   if(level){
     // Reuse the selected range until the actor, its size or the list changes.
     if(change){const start=k;k=emit45(a,level,out,k);a.count45=k-start}
     else k+=a.count45
   }else if(project){
     if(!a.work)a.work=segments(g,ix,0,a.count,a.v,true)
     k=project.clip(a.work,a.row,ix,a.v,out,k)
   }else if(change){
     const v=a.v
     for(let i=0;i<ix.length;i++)out[k++]=ix[i]+v
   }else k+=ix.length
  }
  base=!!project;sizes.length=seen.length
  if(change&&k){g.index.updateRange.offset=0;g.index.updateRange.count=k;g.index.needsUpdate=true}
  g.setDrawRange(0,k);draw.visible=!!k
  count.costume=k/3
  count.retained=cache.size;count.vertices=used
  return k/3
 }
 function hide(){if(draw)draw.visible=false}
 function release(){
  if(draw)draw.removeFromParent();g?.dispose();lookup.dispose();mat.dispose();cache.clear()
 }
 return {update,hide,release,density45}
}
// A run is always part of the source index order. Never move vertices, change normals
// or retriangulate a surface. Reject a whole run only if a conservative envelope is empty.
const STRIDE=12, RUN=48
function segments(g,ix,first,n,offset,extra){
 const A=g.attributes,V=A.aP.array,D=A.aD.array,J=A.aJ.array,Q=A.aW.array,N=A.aN.array,C=A.aC.array,S=A.aS.array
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
 const {T,batch,uniforms34:U,dyes}=o,cap=batch.cap
 let per,mat
 const rest=U.rest.value
 const m=new T.Matrix4(),vp=new T.Vector4(),sp=(gl.sub41??=gl.getParameter(gl.SUBPIXEL_BITS))
 const aa=gl.getContextAttributes()?.antialias!==false
 const buf=new Float64Array(cap*24*8),ready=new Uint8Array(cap),styles=new Float64Array(cap*8)
 let W,H,X,Y,Z,O,Ux,Uy,Uz,Oy,unit,guard,ms42
 const dyn={clip,skip:0,blocks:0}
 function frame(r,c){
  // rows31 replaces image.data with a growing subarray at 16, 32, 64, ... actors.
  per=U.per.value.full31||U.per.value.image.data;mat=U.bones.value.full31||U.bones.value.image.data
  if(!c.isOrthographicCamera||r.xr?.isPresenting||!sp||r.getContext()!==gl||!r.getCurrentViewport)return null
  const target=r.getRenderTarget()
  ms42=(!target&&aa)||target?.samples>0||target?.isWebGLMultisampleRenderTarget
  if(ms42&&!G.ANS_WARDROBE?.fast42)return null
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
  ready.fill(0);dyn.ms42=ms42;dyn.skip=0;dyn.blocks=0
  return dyn
 }
 function prepare(row){
  let k=row*24,rid=row*8
  const wid=per[k+1]*dyes.a[row*60+27],eye=per[k+4],height=per[k+5]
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
  if(U.people38&&(M&4))return false // joint 2 · 얼굴 변형 전 경계로 머리 조각을 빼지 않는다.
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
  // Under MSAA any point in the pixel might belong to the primitive.
  // Only reject clothing blocks entirely off the viewport.
  if(ms42)return h+safety<-.5||l-safety>W-.5||v+safety<-.5||t-safety>H-.5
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
// Preserve the ordinal order of every source draw and every instance.
// WebGL_multi_draw lets one compact index stream address the same shared vertex buffers.
function body34(plain,o,gl,ext){
 const {T,batch,bin,num,rows,geo,uniforms34:U,vs,fs}=o,mesh=plain.mesh
 const saved=[mesh.geometry,mesh.material,mesh.onBeforeRender,mesh.onAfterRender]
 const src=geo.index.array,dst=new T.BufferGeometry(),maps=[]
 for(const [id,a] of Object.entries(geo.attributes))if(id!=='iR')dst.setAttribute(id,a)
 const L=bin.length,N=128*batch.cap
 const table=new Float32Array(N*4),tx=new T.DataTexture(table,128,batch.cap,T.RGBAFormat,T.FloatType)
 tx.needsUpdate=true
 const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,rowT:{value:tx}},
   vertexShader:'#extension GL_ANGLE_multi_draw : require\n#define attribute in\n#define varying out\n#define PACK 1\n#define NEAR 1\nuniform highp mat4 projectionMatrix, viewMatrix;\n'+
    vs.replace(/float RR=iR;/,'float RR=0.;').replace(/RR=texelFetch\(rowT,.*?\.x;/,'RR=texelFetch(rowT,ivec2(gl_DrawID%128,gl_DrawID/128),0).x;'),
   fragmentShader:'precision highp float;\nprecision highp int;\n#define NEAR 1\n#define PACK 1\n#define varying in\n#define texture2D texture\nout highp vec4 shade34;\n#define gl_FragColor shade34\nuniform vec3 cameraPosition;\n'+fs,
   side:T.FrontSide,toneMapped:false})
 const counts=new Int32Array(N),offsets=new Int32Array(N)
 let live=false,calls=0,prior,had,armed=false,sent=0,capacity=0
 function reset(){
   if(!armed)return
   if(had)gl.drawElements=prior;else delete gl.drawElements
   armed=false
 }
 function issue(mode,n,type,off){
   reset()
   ext.multiDrawElementsWEBGL(mode,counts,0,type,offsets,0,calls)
   sent=1
 }
 function before(renderer){
   reset();o.sheet?.flush(renderer);sent=0;prior=gl.drawElements
   had=Object.prototype.hasOwnProperty.call(gl,'drawElements')
   gl.drawElements=issue;armed=true
 }
 function restore(){
   if(!live)return
   reset();live=false
   ;[mesh.geometry,mesh.material,mesh.onBeforeRender,mesh.onAfterRender]=saved
 }
 function update(project,n){
  let need=0,pieces=0
  for(let i=0;i<L;i++)if(num[i]&&bin[i][1]){
    need+=bin[i][1]*num[i];pieces+=num[i]
    if(!maps[i])maps[i]=segments(geo,src,bin[i][0]/4,bin[i][1],0,i>=o.slot)
  }
  if(!need||pieces>N||need>24*1024*1024){restore();return null}
  if(need>capacity){
    if(capacity)dst.dispose()
    capacity=Math.ceil(need/98304)*98304
    dst.setIndex(new T.BufferAttribute(new Uint32Array(capacity),1).setUsage(T.DynamicDrawUsage))
  }
  const out=dst.index.array
  calls=0;let k=0
  for(let i=0;i<L;i++)if(num[i]&&bin[i][1]){
   for(let j=0;j<num[i];j++){
     const row=rows.a[(L*j+i)*4],prior=k
     k=project.clip(maps[i],row,src,0,out,k)
     if(k===prior)continue
     counts[calls]=k-prior;offsets[calls]=prior*4;table[calls*4]=row
     calls++
   }
  }
  tx.needsUpdate=true
  dst.setDrawRange(0,k)
  if(k){dst.index.updateRange.offset=0;dst.index.updateRange.count=k;dst.index.needsUpdate=true}
  mesh.geometry=dst;mesh.material=material;mesh.onBeforeRender=before;mesh.onAfterRender=reset
  mesh.visible=!!k;live=true;sent=0
  return k/3
 }
 return {get sent(){return sent},get live(){return live},update,restore,dispose(){restore();dst.dispose();material.dispose();tx.dispose()}}
}
function adapt(plain,o){
 const {T,batch,bin,num,rows,geo,uniforms34:U}=o
 const clothes=vat(o)
 let projector,body,project,ctx,ext,gl,wasFast=false
 const self=batch.perf34={
   context:null,active:false,stats:null,
   add(people){return clothes.update(people,project,self.stats)}
 }
 const oldUpdate=plain.update,oldRelease=plain.dispose
 function stop(){clothes.hide();body?.restore();self.active=false;wasFast=false}
 function update(actors){
   ctx=self.context
   if(!ctx||!on()){stop();self.stats=null;return oldUpdate(actors)}
   const {renderer:r,camera:c}=ctx
   if(gl!==r.getContext()){
     gl=r.getContext();ext=gl.getExtension('WEBGL_multi_draw')
     projector=projector34(o,gl)
   }
   const stage=G.ANS_CROWDPERF34
   project=stage==='pool'||ctx.px45?null:projector.frame(r,c)
   // 몸도 옷과 같은 규칙. 화면 배율은 모두에게 같으므로 한 장에 한 벌: 가장 큰 사람(1.2배)의 오차가 반 점보다 작을 때만
   const px=clothes.density45()*1.2,was=self.body45||0;self.body45=0
   if(W.fast42&&Number.isFinite(px))for(let n=3;n>0;n--)if(px*[0,.004,.012,.040][n]<(n<=was?.5:.425)){self.body45=n;break}
   const stats=self.stats={costume:0,active:actors.length,body45:self.body45}
   self.active=true;o.hide()
   const q=oldUpdate(actors)
   stats.unfiltered=q.triangles-q.registeredTriangles
   if(project&&!project.ms42&&!self.body45&&ext&&stage!=='cloth'&&stats.unfiltered){
      if(!body)body=body34(plain,o,gl,ext)
      const t=body.update(project,actors.length)
      if(t!=null){
        q.triangles=t+q.registeredTriangles
        q.calls=Number(t>0)+Number(q.registeredTriangles>0)
      }
   }else body?.restore()
   stats.body=q.triangles-q.registeredTriangles
   stats.blocks=project?.blocks||0;stats.skip=project?.skip||0
   return q
 }
 function dispose(){stop();body?.dispose();clothes.release();delete batch.perf34;oldRelease()}
 return {update,dispose,mesh:plain.mesh,materialize:plain.materialize,list45:()=>plain.list45(self.body45||0),parts:plain.parts,vertices:plain.vertices,
   get multi(){return body?.live||plain.multi},get submitted(){return body?.live?body.sent:plain.submitted}}
}
const baseBind=W.bind
W.bind=function(e,...opts){const res=baseBind.call(W,e,...opts);bind(e);return res}
// 엔진 없이 batch 만 쓰는 곳(바깥 거리·시간표 사람): 화면 1 m 가 기기 점 몇 개인지만 넘겨 같은 벌 고르기를 씀. 잘라 내기(뷰포트를 봐야 함)는 안 씀
function around(batch,camera,draw){
 const m=batch.perf34,e=camera?.projectionMatrix?.elements
 if(!m||!W.fast42||!on()||!camera.isOrthographicCamera||!e)return draw()
 const r=G.ANS_RENDERER45?.();if(!r)return draw()
 const dpr=Math.max(G.devicePixelRatio||1,r.getPixelRatio()),px45=Math.max(Math.abs(e[0])*G.innerWidth,Math.abs(e[5])*G.innerHeight)*.5*dpr*2 // 두 배 엄하게(반의 반 점): 20 m 화면에서 소매 끝·반바지 색이 달라 보였음(12/27)
 m.context=px45>0?{renderer:r,camera,px45}:null
 try{return draw()}finally{m.context=null}
}
G.ANS_Crowd34={bind,adapt,around,version:34}
})(window,window.ANS_WARDROBE)
