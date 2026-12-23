/* AN'S detail26 | native portrait error, metres → screen pixels. No dependency on CSS DPR. */
(function(G){
'use strict'
const {hypot,abs,max,min}=Math
const stats={};let view=null
function frame(cam){
 const e=cam.projectionMatrix.elements
 // Operator norm upper bound (orthographic cameras have perpendicular x,y rows).
 const sx=720*hypot(e[0],e[4],e[8]),sy=1560*hypot(e[1],e[5],e[9])
 const scale=cam.isOrthographicCamera?Math.sqrt(max(sx*sx,sy*sy)+abs(720*1560*(e[0]*e[1]+e[4]*e[5]+e[8]*e[9]))):Infinity
 stats.pixelsPerM=Math.round(scale*100)/100
 view={scale}
 return view
}
// Use measured enclosing diameter if no certified Hausdorff bound exists.
// Remain conservative for unknown bounds or a perspective camera.
const tiny=(v,d)=>!!(v&&d>0&&v.scale*d<1.72)
// Round up the projected radius to a conservative bound used as a cache key.
// A chord of a regular polygon differs from the original circle by
// r * (1 - cos(pi/n)). Do not remove an entire rod or its end caps.
function resolution(){
 if(!view||!isFinite(view.scale))return Infinity
 return 2**(Math.ceil(Math.log2(view.scale)*2)*.5)
}
function arc(r,n,minimum=4){
 const pixels=r*resolution()
 if(!(pixels>0)||!isFinite(pixels)||n<=minimum)return n
 let keep=minimum
 while(keep<n&&pixels*(1-Math.cos(Math.PI/keep))>=1.32)keep++
 return min(n,keep)
}
function region(p,x,y,z,dx,dy,dz){
 const e=p.elements
 for(let i=0;i<3;i++)for(let j=-1;j<2;j+=2){
  const a=e[3]+j*e[i],b=e[7]+j*e[i+4],c=e[11]+j*e[i+8]
  if(a*x+b*y+c*z+e[15]+j*e[12+i]+abs(a)*dx+abs(b)*dy+abs(c)*dz<0)return false
 }
 return true
}
function showroom(cam,vp){
 frame(cam)
 return region(vp,300,2,-53.5,12.8,2.4,7.5)
}
function fleet(q){
 return tiny(view,7)?2:0
}
function lot(v,d){return tiny(v,d)?0:3}
function submit(list,mode,live,emit,push){
 let cost=0
 for(const a of list){
  if(mode===0&&a.tag==='esc'&&live)continue
  const k=tiny(view,2*hypot(a.w,a.d,(a.he-a.lo)/2))?0:a.maxL
  const obj=emit(a,k)
  push(obj);cost+=obj.n
 }
 return cost
}
function plans(cam,list,mode){
 const v=frame(cam)
 let full=0,small=0,cost=0
 for(const r of list){
  const k=r.debit[1]&&(!r.debit[2]||!tiny(v,2*r.ball.radius))?1:r.debit[2]?2:0
  mode[r.id]=k
  if(k===1)full++;if(k===2)small++
  if(k)cost+=r.debit[k]-r.debit[0]
 }
 return [full,small,cost]
}
function racks(cam,list,fr,send,one,only,stats){
 const v=frame(cam),tiers=[0,0,0]
 let bays=0,items=0
 for(const r of list){
  if(one?r.id!==one:!fr.intersectsSphere(r.ball))continue
  bays++
  if(!only){send(r.base);send(r.trim);send(r.trim2)}
  for(const z of r.zones){
   if(!one&&!fr.intersectsSphere(z.ball))continue
   const coarse=!one&&tiny(v,2*z.ball.radius)
   if(!only){send(z.deck);send(z.deco)}
   if(coarse)send(z.far)
   else {send(z.fine);send(z.extras)}
   tiers[coarse?0:2]++;items+=z.items
  }
 }
 return {bays,tiers,items}
}

// Keep original vertices, UV, draw order and normals. For an opaque closed
// batch a software depth pass marks the surfaces that reach the display.
// Sample a native 1440 × 3120 lattice, independent of the CSS viewport.
// Edge-on triangles use a conservative length test and, for food, a seam test.
// Do not let cutouts, glass or a moving joint act as solid occluders.
let food=false,serial=0
const passes=[]
// Shelves, plinths and merchandise share a depth pass in the same local view.
// Resolve all visible indices in submitted order, once per camera change.
function beginFood(cam){
 frame(cam);food=!!cam.isOrthographicCamera;serial=0;passes.length=0
 if(food&&zbuf){zbuf.fill(Infinity);idbuf.fill(0)}
}
function endFood(tris,stock){
 food=false
 if(!passes.length)return
 try{
  for(let i=0;i<idbuf.length;i++)used[idbuf[i]]=1
  for(const {start,n,ix,out,m,slot} of passes){
   let w=0
   for(let k=0,i=start+1;k<n;k+=3,i++)if(used[i]){out[w++]=ix[k];out[w++]=ix[k+1];out[w++]=ix[k+2]}
   const g=m.geometry;g.setDrawRange(0,w);m.visible=w>0
   if(w){g.index.updateRange.count=w;g.index.needsUpdate=true}
   if(slot>0&&tris)tris[slot-1]=w/3
   else if(stock){stock.tri-=(n-w)/3;if(!w)stock.calls--}
  }
 }finally{passes.length=0}
}
let zbuf,idbuf,used,coords,marks
// Narrow triangles may intersect no native sample. Keep long seams and
// rods unless their line is represented by nearer samples. A half-pixel
// transversal test is only used for the closed food-hall fixture batches.
function seam(q,a,b,c){
 const z=zbuf
 for(let j=0;j<3;j++){
  const i=j===0?a:j===1?b:c,k=j===0?b:j===1?c:a
  const x=q[i],y=q[i+1],d=q[i+2],u=q[k]-x,v=q[k+1]-y,h=q[k+2]-d
  const n=max(1,Math.ceil(max(abs(u),abs(v))))
  for(let w=0;w<n;w++){
   const t=w/n,X=Math.round(x+t*u),Y=Math.round(y+t*v)
   if(X>=0&&Y>=0&&X<1440&&Y<3120&&z[X+Y*1440]>=d+t*h-.0000003)return true
  }
 }
 return false
}
function select(e,p,stride,nv,ix,n,out,front,skin,sections=null,msh=null,slot=0){
 if(n<3)return 0
 const W=1440,H=3120,S=W*H
 if(!zbuf){zbuf=new Float32Array(S).fill(Infinity);idbuf=new Int32Array(S)}
 if(!coords||coords.length<nv*3)coords=new Float32Array(nv*3+1536)
 if(!marks||marks.length<nv)marks=new Uint8Array(nv+512)
 const start=food?serial:0
 if(!used||used.length<=start+n/3){
  const fresh=new Uint8Array(Math.ceil((start+n/3)*1.4)+2048)
  if(start)fresh.set(used)
  used=fresh
 }
 const q=coords,depth=zbuf,face=idbuf,draw=used,code=marks
 draw.fill(0,start+1,start+n/3+1)
 let left=W,right=0,top=H,bottom=0
 const xx=720*e[0],xy=720*e[4],xz=720*e[8],xo=720*e[12]+719.5,
       yx=1560*e[1],yy=1560*e[5],yz=1560*e[9],yo=1560*e[13]+1559.5
 for(let i=0,j=0,k=0;i<nv;i++,j+=stride,k+=3){
  const x=p[j],y=p[j+1],z=p[j+2]
  const u=q[k]=xx*x+xy*y+xz*z+xo,v=q[k+1]=yx*x+yy*y+yz*z+yo
  q[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
  code[i]=(q[k+2]<-1?16:q[k+2]>1?32:0)|(u< -2?1:u>W+1?2:0)|(v< -2?4:v>H+1?8:0)
  left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v)
 }
 left=max(0,Math.floor(left));right=min(W,Math.ceil(right)+1)
 top=max(0,Math.floor(top));bottom=min(H,Math.ceil(bottom)+1)
 if(left>=right||top>=bottom)return 0
 if(!food)for(let y=top;y<bottom;y++){
  const a=y*W+left,b=y*W+right
  depth.fill(Infinity,a,b);face.fill(0,a,b)
 }
 for(let j=0,id=start+1;j<n;j+=3,id++){
  let a=ix[j],b=ix[j+1],c=ix[j+2]
  if(code[a]&code[b]&code[c])continue
  if((code[a]|code[b]|code[c])&48){draw[id]=1;continue}
  if(skin&&skin.uv){const tag=skin.ink?.[a*4+3]||0;if(skin.uv[a*2]>1.59||tag>23.5||abs(tag-2.22)<.012||abs(tag-8)<.012||abs(tag-10.25)<.012){draw[id]=1;continue}}
  if(skin&&skin.table){
   const i=Math.floor(a/skin.base)*32
   if(skin.market?skin.table[i+24]>0||skin.table[i+19]===31:skin.table[i+19]===3){draw[id]=1;continue}
  }
  if(sections&&sections[a]){draw[id]=1;continue}
  if(skin===true){
   const m=p[a*stride+8]
   if(m===17||m===18||m===-1||m===-2||!food&&(m>=130||m<0)){draw[id]=1;continue}
  }
  a*=3;b*=3;c*=3
  const x=q[a],y=q[a+1],z=q[a+2],x1=q[b],x2=q[c],y1=q[b+1],y2=q[c+1]
  const u=x1-x,v=y1-y,r=x2-x,s=y2-y,A=u*s-v*r
  if(front&&A<-.00002)continue
  let lo=min(x,x1,x2),hi=max(x,x1,x2),t=min(y,y1,y2),bot=max(y,y1,y2)
  if((hi-lo)*(bot-t)>36000){draw[id]=1;continue}
  const L2=(hi-lo)*(hi-lo)+(bot-t)*(bot-t)
  const long=L2>3.72
  const protect=food&&!skin?.shadow&&!skin?.table&&abs(A)<.48*Math.sqrt(L2)?2:1
  // A native sample cannot miss a 2px patch. Preserve long slivers
  // that have no centre sample too, including thin straps and shelf pins.
  if(abs(A)<1e-7){if(long)draw[id]=protect;continue}
  let l=max(0,Math.ceil(lo)),h=min(W-1,Math.floor(hi)),i=max(0,Math.ceil(t)),m=min(H-1,Math.floor(bot))
  if(l>h||i>m){if(long)draw[id]=protect;continue}
  const d=A<0?-1:1,wx=-v*d,wy=u*d,bx=s*d,by=-r*d,
        lim=abs(A)+.0000003,dz1=(q[b+2]-z)/abs(A),dz2=(q[c+2]-z)/abs(A)
  let hits=0
  for(;i<=m;i++){
   let f=wx*(l-x)+wy*(i-y),g=bx*(l-x)+by*(i-y),k=i*W+l
   for(let X=l;X<=h;X++,k++,f+=wx,g+=bx){
    if(f<-.0000002||g<-.0000002||f+g>lim)continue
    hits++
    const Z=z+dz1*g+dz2*f
    if(skin?.shadow){if(Z<=depth[k]+.0000003)draw[id]=1;continue}
    if(Z<=depth[k]){
     if(depth[k]-Z<.0000003)draw[face[k]]=1
     depth[k]=Z;face[k]=id
    }else if(Z-depth[k]<.0000003)draw[id]=1
   }
  }
  if(!hits&&long)draw[id]=protect
 }
 if(food){
  for(let k=0,id=start+1;k<n;k+=3,id++)if(draw[id]===2&&!seam(q,3*ix[k],3*ix[k+1],3*ix[k+2]))draw[id]=0
  passes.push({start,n,ix,out,m:msh,slot});serial+=n/3;return n
 }
 for(let y=top;y<bottom;y++)for(let i=y*W+left,end=y*W+right;i<end;i++)draw[face[i]]=1
 let w=0
 for(let j=0,id=1;j<n;j+=3,id++)if(draw[id]){
  out[w++]=ix[j];out[w++]=ix[j+1];out[w++]=ix[j+2]
 }
 return w
}
function cut(cam,m,p,stride,nv,ix,n,skin,slot){
 if(!cam.isOrthographicCamera||!n)return n
 m.updateWorldMatrix(true,false)
 const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
 return select(e,p,stride,nv,ix,n,ix,false,skin,null,m,slot)
}
function chassis(T,src,m){
 if(!(src.detailJoints||src.attributes.rig17&&m.material.uniforms?.joints17)||!src.index||m.material.transparent)return
 const g=new T.BufferGeometry()
 for(const key of Object.keys(src.attributes))g.setAttribute(key,src.attributes[key])
 g.setIndex(new T.BufferAttribute(src.index.array.slice(),1).setUsage(T.DynamicDrawUsage))
 g.boundingSphere=src.boundingSphere
 m.geometry=g;m.detailSource=src
}
function projectCars(pack,cam){
 if(!cam)return
 let n=0,base=0
 for(const q of pack)for(const m of q.levels[q.lod].children){
  const src=m.detailSource
  if(!src)continue
  const g=m.geometry,idx=src.index.array
  const p=src.attributes.position,j=src.attributes.jointKind||src.attributes.rig17
  base+=idx.length/3
  if(!cam.isOrthographicCamera){g.setDrawRange(0,idx.length);g.index.array.set(idx);g.index.needsUpdate=true;continue}
  m.updateWorldMatrix(true,false)
  m.onBeforeRender()
  const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
  if(!region({elements:e},0,.84,0,3.8,3.8,3.8)){g.setDrawRange(0,0);continue}
  const a=g.d26pos??=new Float32Array(p.count*3)
  for(let i=0,k=0;i<p.count;i++,k+=3){
   const M=(src.detailJoints||m.material.uniforms.joints17.value)[j.getX(i)].elements,x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   a[k]=M[0]*x+M[4]*y+M[8]*z+M[12];a[k+1]=M[1]*x+M[5]*y+M[9]*z+M[13];a[k+2]=M[2]*x+M[6]*y+M[10]*z+M[14]
  }
  const len=select(e,a,3,p.count,idx,idx.length,g.index.array,m.material.side===0,false)
  g.setDrawRange(0,len);g.index.updateRange.count=len;g.index.needsUpdate=true;n+=len/3
 }
 stats.cars=[base,n]
}
function opaque(e,p,n,ix,k,front,sections){
 // A surface cut away by the section shader cannot hide another region.
 if(!sections)return select(e,p,3,n,ix,k,ix,front,false)
 return select(e,p,3,n,ix,k,ix,front,false,sections)
}
function release(){
 zbuf=idbuf=coords=marks=used=null;view=null
 delete stats.cars
}
// A whole printed cutout cannot be a depth mask. Keep it and the geometry behind it.
function articles(cam,m,n){
 const g=m.geometry,a=g.attributes.position,ix=g.index.array
 m.updateWorldMatrix(true,false)
 const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
 return select(e,a.array,a.data?.stride||3,a.count,ix,n,ix,m.material.side===0,{uv:g.attributes.uv?.array,ink:Object.values(g.attributes).find(q=>q.itemSize===4&&q.count===a.count)?.array})
}

// Retriangulate revolved stock using measured 3-D distances; upper
// bounds include both axial and circumferential errors. Same vertex IDs,
// cap rings, normals, colour codes and UV-generating shader at all sizes.
function profile(cache,kind,n,base,faces){
 const spec=[null,[8,5,[0,2,4,6],[0,2,4]],[7,7,[0,2,4,6],[0,2,3,5,6]],[8,5,[0,2,4,6],[0,3,4]],[4,6,null,[0,2,3,4,5]],[4,4,null,[0,1,2,3]],[6,4,[0,2,3,5],[0,2,3]],[5,3,null,null],[4,4,null,null],[5,2,[0,1,3,4],null]][kind]
 if(!spec||!view||!isFinite(view.scale))return null
 const [ns,nr,subset,tiers]=spec
 if(ns*(nr+2)!==base||!subset&&!tiers)return null
 const p=cache.xyz,idx=cache.idx,lim=1.65/view.scale,lim2=lim*lim
 const all=Array.from({length:ns},(_,i)=>i),rows=Array.from({length:nr},(_,i)=>i)
 const dst=cache.lite&&cache.lite.length===idx.length?cache.lite:cache.lite=new Uint32Array(idx.length)
 let w=0
 for(let j=0,J=0;j<n;j++,J+=base){
  let radial=0,vertical=0
  if(subset)for(let r=0;r<nr;r++){
   for(let i=0;i<ns;i++)if(!subset.includes(i)){
    const b=3*(J+r*ns),k=b+i*3,f=b+3*((i+ns-1)%ns),h=b+3*((i+1)%ns)
    let d=0
    for(let a=0;a<3;a++){const v=p[k+a]-.5*(p[f+a]+p[h+a]);d+=v*v}
    radial=max(radial,d)
   }
   if(radial>=lim2)break
  }
  if(tiers)for(let h=1;h<tiers.length;h++){
   const prev=tiers[h-1],next=tiers[h]
   for(let r=prev+1;r<next;r++)for(let i=0;i<ns;i++){
    const b=3*(J+i),k=b+r*3*ns,u=b+prev*3*ns,v=b+next*3*ns
    const f=(p[k+1]-p[u+1])/(p[v+1]-p[u+1])
    if(!(f>=0&&f<=1)){vertical=Infinity;break}
    let d=0
    for(let a=0;a<3;a++){const x=p[k+a]-p[u+a]-f*(p[v+a]-p[u+a]);d+=x*x}
    vertical=max(vertical,d)
   }
   if(vertical>=lim2)break
  }
  const col=subset&&radial<lim2?subset:all,row=tiers&&Math.sqrt(vertical)+(col===all?0:Math.sqrt(radial))<lim?tiers:rows
  if(col===all&&row===rows){dst.set(idx.subarray(j*faces,j*faces+faces),w);w+=faces;continue}
  const l=col.length
  for(let r=1;r<row.length;r++)for(let i=0;i<l;i++){
   const k=J+row[r-1]*ns+col[i],b=J+row[r-1]*ns+col[(i+1)%l],h=(row[r]-row[r-1])*ns
   dst[w++]=k;dst[w++]=b;dst[w++]=k+h;dst[w++]=k+h;dst[w++]=b;dst[w++]=b+h
  }
  for(let i=2;i<l;i++){
   const b=J+nr*ns
   dst[w++]=b;dst[w++]=b+col[i];dst[w++]=b+col[i-1]
   dst[w++]=b+ns;dst[w++]=b+ns+col[i-1];dst[w++]=b+ns+col[i]
  }
 }
 return [dst,w]
}


// A template is still drawn in one submission. Instead of drawing every
// triangle for every instance, a shared attribute table supplies the original
// transform and material, and one dynamic index lists the surviving faces.
// r147 does not implement multiDraw on all handsets.
function group(T,src,ref,four,kind,cam,n,at,changed){
 let cache=src.d26
 if(cache)cache.node.visible=false
 if(n===0||!cam.isOrthographicCamera)return null
 if(!cache){
  const m=src.material.clone()
  m.uniforms={...src.material.uniforms,d26Table:{value:null},d26Height:{value:1}}
  let pre='attribute float d26Key;\nuniform sampler2D d26Table;\nuniform float d26Height;\nvec4 read26(float slot){float u=d26Key*8.+slot;return texture2D(d26Table,vec2((mod(u,1024.)+.5)/1024.,(floor(u/1024.)+.5)/d26Height));}\n'
  let vs=m.vertexShader
  if(four){
   if(kind===0){m.side=T.FrontSide;vs=vs.replace('if(isOrthographic&&','if(false&&').replace('if(isOrthographic){','if(false){')}
   vs=vs.replace('attribute vec4 loc,extent,axes,base26,trim26,uv26,lots;','')
   vs=vs.replace('void main(){','void main(){vec4 loc=read26(0.),extent=read26(1.),axes=read26(2.),base26=read26(3.),trim26=read26(4.),uv26=read26(5.),lots=read26(6.);')
  }else{
   vs=vs.replace('attribute vec4 ink10,rect10,meta10;','')
   vs=vs.replace('void main(){','void main(){mat4 instanceMatrix=mat4(read26(0.),read26(1.),read26(2.),read26(3.));vec4 ink10=read26(4.),rect10=read26(5.),meta10=read26(6.);')
  }
  m.vertexShader=pre+vs;m.extensions.derivatives=true
  const node=new T.Mesh(new T.BufferGeometry(),m)
  node.name=(src.name.startsWith('Wide · ')?'':'Wide · ')+src.name+' · detail26';node.renderOrder=src.renderOrder;node.frustumCulled=false
  src.parent.add(node)
  cache=src.d26={node,m,cap:0}
  src.material.addEventListener('dispose',()=>{
   cache.tex?.dispose();node.geometry.dispose();m.dispose();node.removeFromParent();delete src.d26
  })
 }
 const {node,m}=cache,base=ref.attributes.position.count,faces=ref.index.array.length
 if(n>cache.cap){
  cache.tex?.dispose();node.geometry.dispose()
  const cap=cache.cap=Math.ceil(n*1.13/128)*128
  const table=cache.table=new Float32Array(cap*32)
  const tex=cache.tex=new T.DataTexture(table,1024,cap/128,T.RGBAFormat,T.FloatType)
  m.uniforms.d26Table.value=tex;m.uniforms.d26Height.value=cap/128
  tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false
  const g=node.geometry=new T.BufferGeometry(),idx=cache.idx=new Uint32Array(cap*faces)
  const pos=new Float32Array(cap*base*3),norm=new Float32Array(pos.length),key=new Float32Array(cap*base)
  cache.xyz=new Float32Array(pos.length)
  for(let j=0;j<cap;j++){
   const k=j*base
   pos.set(ref.attributes.position.array,k*3)
   norm.set(ref.attributes.normal.array,k*3)
   key.fill(j,k,k+base)
   for(let i=0;i<faces;i++)idx[j*faces+i]=ref.index.array[i]+k
  }
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(norm,3))
  g.setAttribute('d26Key',new T.BufferAttribute(key,1))
  g.setIndex(new T.BufferAttribute(new Uint32Array(idx.length),1).setUsage(T.DynamicDrawUsage))
  changed=true
 }
 if(changed||n!==cache.n){
  cache.n=n
  const a=cache.table,v=ref.attributes.position.array,p=cache.xyz
  for(let j=0,k=0;j<n;j++,k+=32){
   at(a,k,j)
   const sx=four?a[k+4]:hypot(a[k],a[k+1],a[k+2]),sy=four?a[k+5]:hypot(a[k+4],a[k+5],a[k+6]),sz=four?a[k+6]:hypot(a[k+8],a[k+9],a[k+10])
   const r=min(.013,min(sx,sy,sz)*.173)
   for(let i=0,h=3*j*base;i<base*3;i+=3,h+=3){
    let x=v[i],y=v[i+1],z=v[i+2],b=y+.5
    if(four){
     if(four===2){
      const tag=a[k+19]
      if(kind===2){
       let radius=y>.14&&y<.36?a[k+7]:y>=.36?.94*a[k+7]+.33:1
       if(tag===15&&y<.15){x=Math.sign(x)*min(abs(x)*1.38,.486);z=Math.sign(z)*min(abs(z)*1.38,.486)}
       if(tag===16&&y>0&&y<.139)radius*=.781
       if(tag===17&&y<.09)radius*=y<-.44?.706:.988
       if((tag===14||tag===18)&&y<.1)radius*=y<-.44?.691:y<-.3?1.063:.847
       if(tag===22&&abs(y-.061)<.001)y+=.041
       if(tag===27){radius=y<-.4?.76:y>.12?1.4:1;y=-y;x=-x}
       x*=radius;z*=radius
       if(y>-.12&&y<.33)y+=a[k+3]
      }
      if(kind===4){
       if(tag===28&&y<-.41)z=Math.sign(z)*.416
       if(tag===29&&y>.3)x*=y>.43?.31:.49
       if(tag===30)z=Math.sign(z)*(y>.43?.18:.465)
       if(tag===31)z*=.593
       z+=Math.sin(x*4.7+a[k+27])*.023
      }
     }else if(kind===1||kind===6||kind===12){
      const t=min(1,max(0,(b-.01)/.77)),hem=1-t*t*(3-2*t)
      x*=1+(a[k+7]-1)*hem;y+=a[k+3]*(.32-abs(x))*(.6+.4*b)
      z+=Math.sin(x*16+a[k+27]*22+b)*.026+(.5-b)*.09
      if(a[k+19]===7)x*=.89+.13*abs(Math.sin(b*13))
     }else if(kind===2){
      if(b>.7){x*=a[k+7];z*=a[k+7]}
      const w=a[k+19]
      if(w===2){x=Math.sign(x)*min(abs(x)*1.4,.49);z=Math.sign(z)*min(abs(z)*1.4,.49)}
      if(w===3){x*=(1+.13*b)*(b<.15?.79:1);z*=(1-.86*b)*(b<.15?.79:1)}
      if(w===4&&b>.133&&b<.7){x*=1.08;z*=1.08}
      if(b>.1&&b<.9)y+=a[k+3]
     }else if(kind===9){z-=b*.235;x*=1+.22*z}
     const s=a[k+8],c=a[k+9],sp=a[k+10],cp=a[k+11]
     const dz=cp*z*sz-sp*y*sy
     p[h]=a[k]+c*x*sx+s*dz;p[h+1]=a[k+1]+cp*y*sy+sp*z*sz;p[h+2]=a[k+2]-s*x*sx+c*dz
    }else{
     if(kind===1){
      x=Math.sign(x)*(abs(x)>.35?.5:.5-r/sx);y=Math.sign(y)*(abs(y)>.35?.5:.5-r/sy);z=Math.sign(z)*(abs(z)>.35?.5:.5-r/sz)
     }else if(kind===2&&a[k+24]>0){const taper=1+(a[k+24]-1)*b;x*=taper;z*=taper}
     p[h]=a[k+12]+a[k]*x+a[k+4]*y+a[k+8]*z;p[h+1]=a[k+13]+a[k+1]*x+a[k+5]*y+a[k+9]*z;p[h+2]=a[k+14]+a[k+2]*x+a[k+6]*y+a[k+10]*z
    }
   }
  }
  cache.tex.needsUpdate=true
 }
 src.visible=false
 node.updateWorldMatrix(true,false)
 const g=node.geometry,e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(node.matrixWorld).elements
 const simple=four===2&&profile(cache,kind,n,base,faces)
 const skin=four&&kind===0?{table:cache.table,base,market:four===2}:four===2&&kind===10?{shadow:true}:false
 const z=select(e,cache.xyz,3,n*base,simple?simple[0]:cache.idx,simple?simple[1]:n*faces,g.index.array,true,skin,null,node)
 g.setDrawRange(0,z);node.visible=z>0
 if(z){g.index.updateRange.count=z;g.index.needsUpdate=true}
 return z/3
}
function fabric(T,mesh,shape,g,cam,n,pool,changed,market=false){
 if(market?g===11||g>=14:g>=10&&g!==12&&g!==15)return null
 return group(T,mesh,shape,market?2:1,g,cam,n,(a,k,i)=>{for(let h=0;h<28;h++)a[k+h]=pool.array[i*28+h]},changed)
}
function station(T,b,cam,k){
 if(k<1||k>3)return null
 return group(T,b.mesh,b.geom,false,k,cam,b.n,(a,h,i)=>{
  a.set(b.mat.array.subarray(i*16,i*16+16),h)
  for(let c=0;c<3;c++)a.set(b.ch[c].array.subarray(i*4,i*4+4),h+16+c*4)
 },b.dirty)
}


G.Detail26={articles,release,opaque,active:n=>n>0&&n<=17,fabric,station,cut,projectCars,chassis,arc,resolution,beginFood,endFood,smallBox:(v,b)=>tiny(v,hypot(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)),stats,frame,region,tiny,showroom,fleet,submit,plans,racks,lot}
})(globalThis)
