/* AN'S detail26 | native portrait error, metres → screen pixels. No dependency on CSS DPR. */
(function(G){
'use strict'
const {hypot,abs,max,min}=Math
const stats={};let view=null
function frame(cam){target26()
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
// No proxy for a visible SKU. The visibility pass handles sub-pixel faces.
// Mesh-tier eligibility is deliberately stricter than fragment rejection.
// A group must provide its own certified contour and matching material.
// There are no interchangeable retail proxies in this release.
function tiny(v,d,certified=false){return certified&&v&&d>0&&v.scale*d<1.26}
function current(){return typeof activeKey==='string'&&typeof lower!=='undefined'&&lower&&(G.Detail26.active(parseInt(activeKey))||G.Detail26.basement&&activeKey==='B1')}
function targetKey(){target26();return W+'x'+H}
// Round up the projected radius to a conservative bound used as a cache key.
// A chord of a regular polygon differs from the original circle by
// r * (1 - cos(pi/n)). Do not remove an entire rod or its end caps.
// Two sets of round parts: as authored, and one for whole-floor views whose
// polygon error stays below one rendered pixel. A gap between the limits keeps
// a view on the border from switching back and forth.
let broad=false
function resolution(){
 if(!view||!isFinite(view.scale))return Infinity
 const px=view.scale*H/3120
 if(broad?px>41:px>36)broad=false;else broad=true
 return broad?44:Infinity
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
// Retained packing. The chosen pieces are packed once for a view a little wider
// than the screen. While the screen stays inside that wider view (pan, turn,
// zoom) nothing is chosen, copied or uploaded again; the camera alone moves.
// `vp` is widened in place, so the callers' own clip tests select the pieces.
function retain(s,cam,vp,y0,y1,bits,force){
 if(!cam.isOrthographicCamera){s.vp=null;return false}
 const e=vp.elements,span=(cam.top-cam.bottom)/cam.zoom,q=s.vp
 bits+='/'+resolution()
 const dx=-cam.matrixWorld.elements[8],dy=-cam.matrixWorld.elements[9],dz=-cam.matrixWorld.elements[10]
 if(!force&&q&&s.bits===bits&&span>s.span*.7&&dy<-.12){
  const R=cam.matrixWorld.elements,w=(cam.right-cam.left)/cam.zoom*.5,h=span*.5
  let ok=true
  for(let i=-1;ok&&i<2;i+=2)for(let j=-1;ok&&j<2;j+=2){
   const x=R[12]+i*w*R[0]+j*h*R[4],y=R[13]+i*w*R[1]+j*h*R[5],z=R[14]+i*w*R[2]+j*h*R[6]
   for(const Y of [y0,y1]){
    const t=(Y-y)/dy,X=x+t*dx,Z=z+t*dz
    if(abs(q[0]*X+q[4]*Y+q[8]*Z+q[12])>1||abs(q[1]*X+q[5]*Y+q[9]*Z+q[13])>1){ok=false;break}
   }
  }
  if(ok){stats.kept=(stats.kept||0)+1;return true}
 }
 const pad=span>70?4:1.4
 for(let i=0;i<4;i++){e[i*4]/=pad;e[i*4+1]/=pad}
 s.vp=Float64Array.from(e);s.bits=bits;s.span=span;stats.packed=(stats.packed||0)+1
 return false
}
function boxOrder(g,o){for(const [i,k] of [2,0,4,1,5,3].entries())g.index.array.set(o.subarray(k*6,k*6+6),i*6)}

// Keep original vertices, UV, draw order and normals. For an opaque closed
// batch a software depth pass marks the surfaces that reach the display.
// Sample a native 1440 × 3120 lattice, independent of the CSS viewport.
// Edge-on triangles use a conservative length test and, for food, a seam test.
// Do not let cutouts, glass or a moving joint act as solid occluders.
let food=false,serial=0
const passes=[]
// Shelves, plinths and merchandise share a depth pass in the same local view.
// Resolve all visible indices in submitted order, once per camera change.
let W=1440,H=3120,inspect26=true
function target26(){
 let w=1440,h=3120
 if(typeof rt!=='undefined'&&rt&&rt.width>64&&rt.height>64&&!rt.samples){w=rt.width;h=rt.height}
 if(w!==W||h!==H){zbuf=idbuf=null;W=w;H=h}
 stats.target=[W,H]
}
function beginFood(cam){target26();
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
let zbuf,idbuf,used,coords,marks,mask26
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
   if(X>=0&&Y>=0&&X<W&&Y<H&&z[X+Y*W]>=d+t*h-.0000003)return true
  }
 }
 return false
}
function select(e,p,stride,nv,ix,n,out,front,skin,sections=null,msh=null,slot=0){
 if(n<3)return 0
 if(!G.D26PICK&&out===ix)return n
 if(!food)target26()
 const S=W*H,unit=max(1440/W,3120/H,1)
 // For resolved 9 mm trim, bypass the sample test rather than switching
 // models. The return boundary is wider than the entry boundary.
 if(view&&view.scale>0){
  if(view.scale*.009>1.76)inspect26=false
  if(view.scale*.009<1.32)inspect26=true
  if(!inspect26&&!food&&!msh&&out===ix)return n
 }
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
 const xx=W*.5*e[0],xy=W*.5*e[4],xz=W*.5*e[8],xo=W*.5*(e[12]+1)-.5,
       yx=H*.5*e[1],yy=H*.5*e[5],yz=H*.5*e[9],yo=H*.5*(e[13]+1)-.5
 const chunks=Array.isArray(p)
 if(chunks&&(!mask26||mask26.length<nv))mask26=new Uint8Array(nv+4096)
 let part=0,src=chunks?p[0]:p
 for(let i=0,j=0,k=0;i<nv;i++,j+=stride,k+=3){
  if(chunks){
   if(j>=src.length){j=0;src=p[++part]}
   const tag=src[j+8]
   mask26[i]=+(tag===17||tag===18||tag>=130||tag<0)
  }
  const x=src[j],y=src[j+1],z=src[j+2]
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
  if(skin?.print&&skin.print[4*a+3]===9){draw[id]=1;continue}
  if(skin&&skin.uv){const tag=skin.ink?.[a*4+3]||0;if(skin.uv[a*2]>1.59||tag>23.5||abs(tag-2.22)<.012||abs(tag-8)<.012||abs(tag-10.25)<.012){draw[id]=1;continue}}
  if(skin&&skin.table){
   const i=Math.floor(a/skin.base)*32
   if(skin.market?skin.table[i+24]>0||skin.table[i+19]===31:skin.table[i+19]===3){draw[id]=1;continue}
  }
  if(sections&&sections[a]){draw[id]=1;continue}
  if(skin===true){
   const m=chunks?(mask26[a]?17:0):p[a*stride+8]
   if(m===17||m===18||m===-1||m===-2||!food&&(m>=130||m<0)){draw[id]=1;continue}
  }
  a*=3;b*=3;c*=3
  const x=q[a],y=q[a+1],z=q[a+2],x1=q[b],x2=q[c],y1=q[b+1],y2=q[c+1]
  const u=x1-x,v=y1-y,r=x2-x,s=y2-y,A=u*s-v*r
  if(front&&A<-.00002)continue
  let lo=min(x,x1,x2),hi=max(x,x1,x2),t=min(y,y1,y2),bot=max(y,y1,y2)
  if((hi-lo)*(bot-t)>36000){draw[id]=1;continue}
  const L2=(hi-lo)*(hi-lo)+(bot-t)*(bot-t)
  const base2=max(u*u+v*v,r*r+s*s,(u-r)*(u-r)+(v-s)*(v-s))
  const long=A*A*unit*unit>=2.9929*base2&&base2>1e-10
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
 if(!G.D26PICK||!cam.isOrthographicCamera||!n)return n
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
// Detail 05 • identical ordered triangle visibility for the revolving platform.
// Optional accelerator. A disabled WASM runtime, large close-up, or unsupported
// mesh uses the original JS path. Workspace is released on floor disposal.
let bodyKernel26,bodyUnavailable26=false
function bodyFaces26(e,p,nv,ix,out,front){
 const fallback=()=>select(e,p,3,nv,ix,ix.length,out,front,false)
 if(bodyUnavailable26||!nv||!ix.length||nv>250000||ix.length>800000||!e.every(Number.isFinite))return fallback()
 let k=bodyKernel26
 if(!k){
  try{
   const raw=Uint8Array.from(atob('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'),v=>v.charCodeAt(0))
   const {memory,run,__heap_base}=new WebAssembly.Instance(new WebAssembly.Module(raw)).exports
   k=bodyKernel26={memory,run,base:(__heap_base.value+15)&-16}
  }catch{bodyUnavailable26=true;return fallback()}
 }
 const mat=k.base,pts=mat+128,ids=pts+nv*12,n=ix.length,selected=ids+n*4
 const q=selected+n*4,flags=q+nv*16,depth=(flags+n/3+16)&-16
 try{
  let size=Math.max(65536,Math.floor((k.memory.buffer.byteLength-depth)/8))
  for(let pass=0;pass<2;pass++){
   const need=depth+size*8-k.memory.buffer.byteLength
   if(need>0)k.memory.grow(Math.ceil(need/65536))
   const heap=k.memory.buffer
   if(!pass){
    new Float64Array(heap,mat,16).set(e)
    new Float32Array(heap,pts,nv*3).set(p)
    new Uint32Array(heap,ids,n).set(ix)
   }
   const len=k.run(W,H,nv,n,front?1:0,mat,pts,ids,selected,q,flags,depth,size)
   if(len>=0){
    out.set(new Uint32Array(heap,selected,len));stats.carMemory=heap.byteLength;return len
   }
   if(-len>1200000)break
   size=Math.ceil((-len)*1.15)
  }
 }catch{bodyKernel26=null;bodyUnavailable26=true}
 return fallback()
}

// The animated platform already has the original indexed, skinned mesh.
// Let the GPU resolve self-occlusion. Never switch the mesh, shaders, UVs,
// colors, transforms, or the authored level. On the full-storey view retain
// the narrow index list so the complete building stays under its budget.
// An opt-in exact replay is provided for comparing previous reference frames.
const exact5=new URLSearchParams(G.location?.search||'').get('detailExact')==='1'
function projectCars(pack,cam){
 if(!cam)return
 let n=0,base=0
 for(const q of pack)for(const m of q.levels[q.lod].children){
  const src=m.detailSource
  if(!src)continue
  const g=m.geometry,idx=src.index.array
  const p=src.attributes.position,j=src.attributes.jointKind||src.attributes.rig17
  base+=idx.length/3
  if(!cam.isOrthographicCamera){g.d26signature='';g.setDrawRange(0,idx.length);g.index.array.set(idx);g.index.needsUpdate=true;continue}
  m.updateWorldMatrix(true,false)
  m.onBeforeRender()
  const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
  if(!region({elements:e},0,.84,0,3.8,3.8,3.8)){g.d26signature='';g.setDrawRange(0,0);continue}
  if(!G.D26PICK||q.key==='rev'&&q===pack[0]&&!exact5){
   const pitch=view?.scale??Infinity
   if(!G.D26PICK||pitch>33)g.direct05=true
   else if(pitch<26)g.direct05=false
   if(g.direct05){
    if(!g.full05||g.full05!==idx||g.fv05!==src.index.version){
     g.index.array.set(idx);g.index.updateRange.count=idx.length;g.index.needsUpdate=true
     g.full05=idx;g.fv05=src.index.version
    }
    g.d26signature=null;g.setDrawRange(0,idx.length)
    n+=idx.length/3;continue
   }
   g.full05=null
  }
  const rig=src.detailJoints||m.material.uniforms.joints17.value
  // Rigid car joints are independent of the rotation of their parent.
  // A world rotation updates projection only. Never compare rounded angles.
  const boneCount=rig.length*16
  let changed=g.d26bones?.length!==boneCount||g.d26pv!==p.version||g.d26jv!==j.version
  if(!changed)outer:for(let h=0;h<rig.length;h++){
   const M=rig[h].elements
   for(let r=0;r<16;r++)if(g.d26bones[h*16+r]!==M[r]){changed=true;break outer}
  }
  if(!changed&&g.d26signature&&g.d26w===W&&g.d26h===H&&g.d26iv===src.index.version){
   let same=true
   for(let i=0;i<16;i++)if(e[i]!==g.d26signature[i]){same=false;break}
   if(same){n+=g.drawRange.count/3;continue}
  }
  g.d26signature=e;g.d26w=W;g.d26h=H;g.d26iv=src.index.version
  if(changed){
   g.d26pv=p.version;g.d26jv=j.version;g.d26bones=new Float64Array(boneCount)
   for(let h=0;h<rig.length;h++)g.d26bones.set(rig[h].elements,h*16)
   const a=g.d26pos??=new Float32Array(p.count*3)
   for(let i=0,k=0;i<p.count;i++,k+=3){
    const M=rig[j.getX(i)].elements,x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    a[k]=M[0]*x+M[4]*y+M[8]*z+M[12];a[k+1]=M[1]*x+M[5]*y+M[9]*z+M[13];a[k+2]=M[2]*x+M[6]*y+M[10]*z+M[14]
   }
  }
  const len=bodyFaces26(e,g.d26pos,p.count,idx,g.index.array,m.material.side===0)
  g.setDrawRange(0,len);g.index.updateRange.count=len;g.index.needsUpdate=true;n+=len/3
 }
 stats.cars=[base,n]
}
function opaque(e,p,n,ix,k,front,sections){
 if(!G.D26PICK)return k
 // A surface cut away by the section shader cannot hide another region.
 if(!sections)return select(e,p,3,n,ix,k,ix,front,false)
 return select(e,p,3,n,ix,k,ix,front,false,sections)
}
function release(){
 zbuf=idbuf=coords=marks=used=mask26=null;view=null;inspect26=true
 bodyKernel26=null;delete stats.carMemory;delete stats.cars
}
// A whole printed cutout cannot be a depth mask. Keep it and the geometry behind it.
function articles(cam,m,n){
 if(!G.D26PICK)return n
 const g=m.geometry,a=g.attributes.position,ix=g.index.array
 m.updateWorldMatrix(true,false)
 const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
 return select(e,a.array,a.data?.stride||3,a.count,ix,n,ix,m.material.side===0,{uv:g.attributes.uv?.array,ink:Object.values(g.attributes).find(q=>q.itemSize===4&&q.count===a.count)?.array})
}


// Indexed world-space copies for rigid, repeated seats. Baked caches are
// owned by the original material and released at floor disposal.
function rigid(T,src,camera,lift=false){
 let bin=src.detailRigid
 if(bin)bin.m.visible=false
 if(!G.D26PICK||!src.visible||!src.count||!camera.isOrthographicCamera||src.material.transparent||src.material.map)return
 const g=src.geometry,att=g.attributes,p=att.position,n=att.normal,c=att.color||(lift?{itemSize:3,getX:()=>1,getY:()=>1,getZ:()=>1}:null)
 const u=att.attr25
 if(!n||!c||c.itemSize!==3||src.material.isShaderMaterial&&!u||p.isInterleavedBufferAttribute)return
 if(!bin||bin.source!==g){
  if(bin){bin.m.removeFromParent();bin.m.geometry.dispose()}
  const shape=new T.BufferGeometry(),m=new T.Mesh(shape,src.material)
  if(lift){m.material=src.material.clone();m.material.vertexColors=true;m.userData.cabin18=true;g.addEventListener('dispose',()=>m.material.dispose())}
  m.frustumCulled=false;m.name='Wide · rigid '+src.name;m.renderOrder=src.renderOrder
  const ref=g.index?g.index.array:Uint32Array.from({length:p.count},(_,i)=>i)
  const cap=src.instanceMatrix.count,idx=new Uint32Array(ref.length*cap)
  const xyz=new Float32Array(cap*p.count*3),nor=new Float32Array(xyz.length),col=new Float32Array(xyz.length),tag=u?new Float32Array(cap*p.count*2):null
  for(let i=0;i<cap;i++){
   for(let k=0,j=i*ref.length;k<ref.length;k++)idx[j+k]=i*p.count+ref[k]
   if(u)tag.set(u.array,i*p.count*2)
  }
  for(const [k,a,s]of [['position',xyz,3],['normal',nor,3],['color',col,3],['attr25',tag,2]])if(a)shape.setAttribute(k,new T.BufferAttribute(a,s))
  shape.setIndex(new T.BufferAttribute(new Uint32Array(idx.length),1).setUsage(T.DynamicDrawUsage))
  src.parent.add(m)
  bin=src.detailRigid={source:g,xyz,nor,col,m,idx,faces:ref.length,old:new Float32Array(cap*19).fill(NaN)}
  g.addEventListener('dispose',()=>{if(src.detailRigid===bin){m.removeFromParent();shape.dispose();delete src.detailRigid}})
 }
 const {m,xyz,nor,col,old,idx,faces}=bin,mat=src.instanceMatrix.array,C=src.instanceColor?.array
 let fresh=false
 for(let j=0;j<src.count;j++){
  const k=j*16,r=j*19,l=j*3
  let same=old[r+16]===(C?C[l]:1)&&old[r+17]===(C?C[l+1]:1)&&old[r+18]===(C?C[l+2]:1)
  if(same)for(let z=0;z<16;z++)if(mat[k+z]!==old[r+z]){same=false;break}
  if(same)continue
  fresh=true
  for(let z=0;z<16;z++)old[r+z]=mat[k+z]
  for(let z=0;z<3;z++)old[r+16+z]=C?C[l+z]:1
  for(let h=0,i=l*p.count;h<p.count;h++,i+=3){
   const x=p.getX(h),y=p.getY(h),z=p.getZ(h),a=n.getX(h),b=n.getY(h),d=n.getZ(h)
   for(let f=0;f<3;f++){
    xyz[i+f]=mat[k+f]*x+mat[k+4+f]*y+mat[k+8+f]*z+mat[k+12+f]
    nor[i+f]=mat[k+f]*a+mat[k+4+f]*b+mat[k+8+f]*d
    col[i+f]=old[r+16+f]*(f===0?c.getX(h):f===1?c.getY(h):c.getZ(h))
   }
  }
 }
 if(fresh)for(let k of ['position','normal','color'])m.geometry.attributes[k].needsUpdate=true
 m.updateWorldMatrix(true,false)
 const el=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).multiply(m.matrixWorld).elements
 const g2=m.geometry
 const s=select(el,xyz,3,src.count*p.count,idx,faces*src.count,g2.index.array,m.material.side===T.FrontSide,false)
 src.visible=false;m.visible=!!s;g2.setDrawRange(0,s)
 if(s){g2.index.updateRange.count=s;g2.index.needsUpdate=true}
}
function compact(cam,m,idx,count,ink){
 if(!G.D26PICK||!count||!cam?.isOrthographicCamera)return count
 m.updateWorldMatrix(true,false)
 const a=m.geometry.attributes.position,e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(m.matrixWorld).elements
 return select(e,a.array,a.data?.stride||3,a.count,idx,count,idx,false,ink?{print:ink}:false)
}


// Bake the active furniture transforms with original face normals and UVs.
// BoxGeometry uses identical UV orientation on opposite upright faces
// after a half turn. The old shader folded two pairs onto the facing pair.
function cabinets(T,src,cam,change){
 let c=src.d26box
 if(c)c.node.visible=false
 if(!G.D26PICK||!src.visible||!src.count||!cam?.isOrthographicCamera||cam.matrixWorld.elements[9]<.0001)return null
 const g=src.geometry,att=g.attributes,P=att.position.array,N=att.normal.array,base=att.position.count
 const cap=src.instanceMatrix.count,tone=att.tone10?'tone10':'tone8'
 const C=att[tone].array,uv=(att.panel10||att.panel8).array,m=src.instanceMatrix.array
 if(!c){
  const sh=new T.BufferGeometry(),node=new T.Mesh(sh,src.material)
  node.name='Wide · boards '+src.name;node.frustumCulled=false;node.renderOrder=src.renderOrder
  src.parent.add(node)
  const idx=new Uint32Array(cap*36)
  for(let j=0;j<cap;j++)for(let i=0;i<36;i++)idx[j*36+i]=j*base+g.index.array[i]
  c=src.d26box={node,idx,stamp:-1}
  const add=(n,size)=>{const a=new Float32Array(cap*base*size);sh.setAttribute(n,new T.BufferAttribute(a,size));return a}
  c.p=add('position',3);c.n=add('normal',3);c.uv=add('uv',2);c.col=add(tone,4)
  if(att.localSpan)add('localSpan',1)
  if(att.fade76){
   const a=add('fade76',2)
   for(let j=0;j<a.length;j+=2){a[j]=-64;a[j+1]=4096}
  }
  sh.setIndex(new T.BufferAttribute(new Uint32Array(idx.length),1).setUsage(T.DynamicDrawUsage))
  g.addEventListener('dispose',()=>{sh.dispose();node.removeFromParent();delete src.d26box})
 }
 const {node,idx,p,n,col}=c,sh=node.geometry
 if(change||c.stamp!==src.instanceMatrix.version||src.count!==c.last){
  c.last=src.count;c.stamp=src.instanceMatrix.version
  c.protect=c.protect||new Uint8Array(cap*base)
  for(let j=0,k=0,l=0;j<src.count;j++,k+=16,l+=4){
   const id=C[l+3],keep=id===8||id>23.5||abs(id-2.22)<.012||abs(id-10.25)<.012||uv[l]>1.59
   for(let u=0,h=j*base;u<base;u++,h++){
    const i=u*3,x=P[i],y=P[i+1],z=P[i+2],r=.875+.125*(y+.5)
    c.protect[h]=+keep
    for(let a=0;a<3;a++){
     p[h*3+a]=m[k+12+a]+x*m[k+a]+y*m[k+4+a]+z*m[k+8+a]
     n[h*3+a]=N[i]*m[k+a]+N[i+1]*m[k+4+a]+N[i+2]*m[k+8+a]
     col[4*h+a]=C[l+a]*r
    }
    col[4*h+3]=id
    for(let a=0;a<2;a++)c.uv[2*h+a]=uv[l+a]+att.uv.array[2*u+a]*uv[l+a+2]
   }
  }
  for(const attr of Object.values(sh.attributes)){attr.updateRange.count=src.count*base*attr.itemSize;attr.needsUpdate=true}
 }
 node.updateWorldMatrix(true,false)
 const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(node.matrixWorld).elements
 const v=select(e,p,3,base*src.count,idx,36*src.count,sh.index.array,true,false,c.protect)
 src.visible=false;node.visible=!!v;sh.setDrawRange(0,v)
 if(v){sh.index.updateRange.count=v;sh.index.needsUpdate=true}
 return v/3
}

// Read-only frame instrumentation. With no perf parameter WebGL is untouched.
const flags=new URLSearchParams(location.search),probe=flags.get('perf')==='1'
const poseLock=flags.has('pose')||flags.get('settle')==='1'
function time(){return poseLock&&typeof b5Time==='number'?b5Time*1000:performance.now()}
const live={state:'cold',seq:0,held:0}
let note,record=false,triangles=0,calls=0,previous=0,start=0,lastUpdate=0,level26='',frameNo=0,frameSum=0,lastTri=0,lastCall=0
function meter(renderer){
 if(!probe||note)return
 note=document.createElement('div');note.id='ans-perf-26';note.setAttribute('aria-live','off')
 note.style.cssText='position:fixed;z-index:2147483600;right:max(8px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 54px);pointer-events:none;white-space:pre;text-align:right;font:600 11px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#ebffed;background:rgba(6,22,27,.85);border:1px solid #70888588;border-radius:7px;padding:4px 7px;text-shadow:none;'
 note.textContent='측정 준비';document.body.appendChild(note)
 const gl=renderer.getContext()
 for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
  if(!gl[key])continue
  const fn=gl[key],idx=key.startsWith('drawArrays')?2:1,instanced=key.endsWith('Instanced')
  gl[key]=function(mode){
   const n=arguments[idx],instances=instanced?arguments[arguments.length-1]:1
   if(record&&n&&instances){
    calls++
    if(mode===gl.TRIANGLES)triangles+=Math.floor(n/3)*instances
    else if(mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP)triangles+=max(0,n-2)*instances
   }
   return fn.apply(this,arguments)
  }
 }
}
function begin26(now,key){
 if(!probe)return
 if(key!==level26){lastTri=lastCall=0;level26=key;start=now;frameNo=frameSum=previous=lastUpdate=0}
 else if(now-start>3000){start=now;frameNo=frameSum=previous=lastUpdate=0}
 triangles=calls=0;record=true
}
function finish26(now){
 if(!probe)return
 record=false
 if(calls){
  if(previous&&now>previous&&now-previous<1200)frameSum+=now-previous
  previous=now;frameNo++;lastTri=triangles;lastCall=calls
 }
 if(now-lastUpdate>=420||!lastUpdate){
  const idle=!calls&&(live.state==='hold'||paused||!previous||now-previous>500)
  const fps=idle?0:frameNo*1000/max(now-start,16)
  const dt=frameSum&&frameNo?frameSum/frameNo:0
  if(idle)previous=0
  const read=idle?'정지  0 FPS · 0 ms':(!frameNo||now===start?'측정 중':fps.toFixed(1)+' FPS · '+(dt||1000/max(fps,1)).toFixed(1)+' ms')
  note.textContent=lastCall?read+'\n'+(idle?'마지막 ':'')+lastTri.toLocaleString('en-US')+' △ · '+lastCall+'회':'측정 준비'
  lastUpdate=now
  if(now-start>=900){start=now;frameNo=frameSum=0}
 }
}
// A conservative activity mask in world coordinates. A change to the pose,
// light, frame size, media, doors, simulation or section invalidates reuse.
let epoch=0
for(const event of ['pointerdown','pointerup','keydown','resize','visibilitychange','pageshow','focus','webglcontextrestored','change','click','loadeddata','load'])addEventListener(event,()=>epoch++,true)
const rest26=new WeakMap()
// Lift cars, landing doors and treads that really moved since the last check,
// and only those inside the picture.
const motion26=new WeakMap()
function moving(rail,pv){
 rail.root.updateWorldMatrix(true,false)
 const e=pv.clone().multiply(rail.root.matrixWorld).elements,wx=hypot(e[0],e[4],e[8]),wy=hypot(e[1],e[5],e[9])
 let seen=false
 for(const m of rail.root.children){
  if(!m.isInstancedMesh||!m.instanceMatrix||!m.instanceColor)continue
  // Culling swaps the array while drawing. Compare the authored one only.
  const a=m.userData.authored26||m.instanceMatrix.array,n=a.length/16
  let b=motion26.get(m)
  if(!b||b.n!==n||b.a!==a){b={n,a,v:new Float32Array(n*4)};motion26.set(m,b);seen=true;for(let i=0;i<n;i++)for(let k=0;k<4;k++)b.v[i*4+k]=a[i*16+(k?11+k:0)];continue}
  for(let i=0,j=0,k=0;i<n;i++,j+=16,k+=4){
   const x=a[j+12],y=a[j+13],z=a[j+14]
   if(b.v[k]===a[j]&&b.v[k+1]===x&&b.v[k+2]===y&&b.v[k+3]===z)continue
   const Y=b.v[k+2]
   b.v[k]=a[j];b.v[k+1]=x;b.v[k+2]=y;b.v[k+3]=z
   if(seen||y<-100&&Y<-100)continue
   const h=max(y,-100),r=.6*hypot(a[j],a[j+1],a[j+2],a[j+4],a[j+5],a[j+6],a[j+8],a[j+9],a[j+10])
   if(abs(e[0]*x+e[4]*h+e[8]*z+e[12])<1+r*wx&&abs(e[1]*x+e[5]*h+e[9]*z+e[13])<1+r*wy)seen=true
  }
 }
 return seen
}
// Doors kept open are part of the furniture. A door counts while it swings.
const doorSum=list=>{let v=0;if(list)for(let i=0;i<list.length;i++)v+=(i+1)*(list[i].open||0);return v}
function rest(C,cam,span,result,refresh,settle){
 live.state='draw'
 const T=C.THREE,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 // Keep the lift record current even on frames that are drawn anyway.
 const rail=C.lifts18,ride=!rail||moving(rail,pv)
 if(probe&&!lastCall||settle||refresh||poseLock||!cam.isOrthographicCamera||result.referenceKey||result.lid||result.inside||result.wallBusy||C.photoExterior||!current()||typeof dirty!=='undefined'&&dirty){
  rest26.delete(C);return false
 }
 const first=C.floor12===1,unit=first&&G.Unit21,info=unit&&unit.report()
 if(first&&!unit)return false
 const floor=C.section12?.height??0
 const hit=(x,z,dx,dz)=>region(pv,x,floor+1.6,z,dx,2.6,dz)
 const s=C.deck25?.service
 const stamp=[epoch,day,rt.width,rt.height,!!result.high,info?.repack,info?.hWall,doorSum(unit&&unit.doors),doorSum(C.doors),first&&hit(300,12.1,8.8,5.6)?info.doorUpdates:0,s?.phase,s?.alarm].join(':')
 let b=rest26.get(C)
 if(!b||b.stamp!==stamp||b.cam!==cam){
  let busy=first&&region(pv,300,2,-53.5,12.8,2.4,7.5)
  const clips=[];live.reasons=[!!busy]
  const fr=new T.Frustum().setFromProjectionMatrix(pv)
  C.scene.traverseVisible(o=>{
   if(!o.isMesh)return
   const mat=o.material
   if(o.isSkinnedMesh||o.morphTargetInfluences?.length||o.userData?.isAnimated){
    if(!o.frustumCulled||o.isInstancedMesh||fr.intersectsObject(o)){busy=true;live.reasons.push(o.name)}
   }
   if(mat?.map&&mat.map.isTexture&&(!o.frustumCulled||fr.intersectsObject(o)))clips.push([mat.map,mat.map.version])
  })
  b={cam,stamp,busy,clips};rest26.set(C,b)
  return false
 }
 const film=b.clips.some(([tex,v])=>tex.version!==v)
 if(b.busy||ride||film||G.Life20?.stats?.()?.visible){
  live.why=[b.busy&&'car',ride&&'lift',film&&'film','people'].find(Boolean)
  if(film)rest26.delete(C);return false
 }
 live.state='hold';live.held++;return true
}
// The basement keeps its shop floor as a picture and only adds treads and
// lift cars to it. Without either there is nothing to present again.
function restB1(T,cam,rail,fresh,settle,stairs){
 live.state='draw'
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const ride=rail?moving(rail,pv):false,stamp=[epoch,day,rt?.width,rt?.height].join(':')
 const same=restB1.stamp===stamp&&restB1.cam===cam;restB1.stamp=stamp;restB1.cam=cam
 if(probe&&!lastCall||settle||fresh||!same||poseLock||stairs||ride||typeof dirty!=='undefined'&&dirty||G.Life20?.stats?.()?.visible)return false
 live.state='hold';live.held++;return true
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
 if(!G.D26PICK||n===0||!cam.isOrthographicCamera)return null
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
   if(kind===0){vs=vs.replace('if(isOrthographic){','if(false){');m.side=T.FrontSide}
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
     }else if(kind===2||kind===16){
      if(b>.7){x*=a[k+7];z*=a[k+7]}
      const w=a[k+19]
      if(w===2){x=Math.sign(x)*min(abs(x)*1.4,.49);z=Math.sign(z)*min(abs(z)*1.4,.49)}
      if(w===3){x*=(1+.13*b)*(b<.15?.79:1);z*=(1-.86*b)*(b<.15?.79:1)}
      if(w===4&&b>.133&&b<.7){x*=1.08;z*=1.08}
      if(b>.1&&b<.9)y+=a[k+3]
     }else if(kind===17){
      const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
      const tongue=smooth(.226,.998,b),fore=smooth(-.313,.295,z),boot=a[k+19]===2,ankle=boot?smooth(.25,.63,b):tongue
      x*=.862+.159*fore-.113*Math.exp(-178*z*z)-a[k+26]*.371*smooth(.21,.48,z)
      x+=a[k+24]*.044*Math.sin(5.97*(z+.146));y+=a[k+25]*.076*(1-smooth(.185,.682,b))*smooth(.02,.11,b)
      if(boot){z=z*(1+(-.49+.234*tongue)*ankle)-ankle*.221;x*=1+ankle*.129;y-=.197*fore*smooth(.23,.46,b)*(1-smooth(.63,1,b))}
      else{y-=.371*fore*smooth(.132,.547,b);z=z*(1-.29*tongue)-.219*tongue}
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
// One silhouette per screen size. Vertices closer than `cell` share an index;
// attributes stay as authored, so colour, print and count never change. A cell
// stays below half of the article, therefore nothing collapses or vanishes.
const shapeLods=new WeakMap()
function shapeIndex(T,g,cx,cy,cz){
 const src=g.index;if(!src||src.count<=36)return src
 let bank=shapeLods.get(g);if(!bank)shapeLods.set(g,bank=new Map())
 const q=c=>{c=min(c,.45);if(c<.03)return 0;return .45*2**(-Math.ceil(Math.log2(.45/c)*2)/2)}
 const X=q(cx),Y=q(cy),Z=q(cz);if(!(X||Y||Z))return src
 const key=[X,Y,Z].map(v=>v.toFixed(3)).join();if(bank.has(key))return bank.get(key)
 const P=g.attributes.position,N=g.attributes.normal,n=P.count,rep=new Uint32Array(n),reps=[]
 // Greedy: the first vertex stays, neighbours inside its cell join it. Rings
 // keep at least four corners because opposite points are always further away.
 for(let i=0;i<n;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N?N.getY(i)/(hypot(N.getX(i),N.getY(i),N.getZ(i))||1):0,f=ny>.93?1:ny<-.93?-1:0
  let at=reps.find(h=>h[4]===f&&abs(h[1]-x)<=X+1e-5&&abs(h[2]-y)<=Y+1e-5&&abs(h[3]-z)<=Z+1e-5)
  if(!at)reps.push(at=[i,x,y,z,f])
  rep[i]=at[0]
 }
 const out=[],seen=new Set()
 for(let k=0;k<src.count;k+=3){
  const a=rep[src.getX(k)],b=rep[src.getX(k+1)],c=rep[src.getX(k+2)]
  if(a===b||b===c||a===c)continue
  const id=a<b&&a<c?a+'.'+b+'.'+c:b<c?b+'.'+c+'.'+a:c+'.'+a+'.'+b
  if(seen.has(id))continue
  seen.add(id);out.push(a,b,c)
 }
 const res=out.length>=12&&out.length<src.count*.94?new T.BufferAttribute(new Uint16Array(out),1):src
 bank.set(key,res);return res
}
function silhouettes(T,mesh,shape,n,pool,changed,cam){
 const geo=mesh.geometry
 if(!cam?.isOrthographicCamera||!shape.index||shape.index.count<=36){if(shape.index&&geo.index!==shape.index)geo.setIndex(shape.index);return null}
 const px=bucket();let ext=mesh.userData.ext26
 if(changed||!ext||ext[3]!==n){
  ext=mesh.userData.ext26=[0,0,0,n];const a=pool.array
  for(let i=0,k=4;i<n;i++,k+=28)for(let h=0;h<3;h++){const v=abs(a[k+h]);if(v>ext[h])ext[h]=v}
 }
 stats.ext??={};stats.ext[mesh.name]=[...ext.slice(0,3).map(v=>+v.toFixed(2)),n,px|0];const cell=v=>1/(px*max(v,.004)),ix=shapeIndex(T,shape,cell(ext[0]),cell(ext[1]),cell(ext[2]))
 if(geo.index!==ix)geo.setIndex(ix)
 geo.setDrawRange(0,ix.count);return n*ix.count/3
}
// Pixels per metre in half-octave steps, a step finer than the current view,
// so a retained pack may be approached without showing its polygon edges.
let held=0
function bucket(){
 const v=(view?.scale||1e6)*H/3120*1.42 // pixels that are really rendered
 if(!(v>held/1.05&&v<=held*1.45))held=2**(Math.ceil(Math.log2(v)*2)/2)
 return held
}
function fabric(T,mesh,shape,g,cam,n,pool,changed,market=false){
 if(!G.D26PICK)return silhouettes(T,mesh,shape,n,pool,changed,cam)
 if(market?g===11||g>=14:g>=10&&g!==12&&g!==15&&g!==16&&g!==17)return null
 return group(T,mesh,shape,market?2:1,g,cam,n,(a,k,i)=>{for(let h=0;h<28;h++)a[k+h]=pool.array[i*28+h]},changed)
}
function station(T,b,cam,k){
 if(k>3&&k!==6)return null
 return group(T,b.mesh,b.geom,false,k,cam,b.n,(a,h,i)=>{
  a.set(b.mat.array.subarray(i*16,i*16+16),h)
  for(let c=0;c<3;c++)a.set(b.ch[c].array.subarray(i*4,i*4+4),h+16+c*4)
 },b.dirty)
}


async function turn1(){
 G.R6Health?.pulse?.()
 if(G.scheduler?.yield)await G.scheduler.yield()
 else await new Promise(r=>setTimeout(r,0))
}
// The first view pays for the detailed vehicle and showroom programs only
// once. Submit their links before the CPU work, with exactly the floor lights.
async function prepare1(T,C,root,batches,cam){
 if(typeof R==='undefined'||typeof boot==='undefined'||!R.compile||!boot.compile)return
 const prev=R.getRenderTarget(),queue=new T.Scene(),world=C.scene.parent
 const nodes=[],lights=[],seen=new Set()
 function include(o){
  if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!seen.has(o.material)){
   seen.add(o.material);nodes.push(o)
  }
 }
 for(const b of [batches[0].m,batches[2].m])include(new T.Mesh(b.geometry,b.material))
 C.showroom199?.root.traverseVisible(include)
 C.scene.traverseVisible(o=>{
  if(o.isLight)lights.push(o)
  if(/^(쇼윈도 · 진열품|R19 · 쇼윈도|EV · |ESC · |Coupled escalators|1F · 광고판)/.test(o.name))include(o)
 })
 for(const l of [C.env,C.keyLamp,C.fillEdge])if(l&&!lights.includes(l))lights.push(l)
 queue.children=lights.concat(nodes)
 queue.environment=world?.environment??null;queue.fog=world?.fog??null
 // r147 uses the renderer's current clip count for compile(). Keep the
 // section variant separate from the uncut shop. Never alter any material.
 const empty=new T.Scene(),target=new T.WebGLRenderTarget(2,2,{depthBuffer:false})
 target.texture.encoding=rt.texture.encoding
 const stamp=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
 stamp.frustumCulled=false;empty.add(stamp)
 const prevPlanes=R.clippingPlanes
 function setPlanes(planes){
  const back=R.getRenderTarget()
  try{R.clippingPlanes=planes;R.setRenderTarget(target);R.render(empty,cam)}
  finally{R.clippingPlanes=prevPlanes;R.setRenderTarget(back)}
 }
 try{
  R.capabilities.getMaxAnisotropy()
  R.setRenderTarget(target)
  // The bundled r147 build can defer reflection on WebGL without KHR too.
  // Submit both variants together, then check links after the CPU batches.
  const gl=R.getContext(),sync=!gl.getExtension('KHR_parallel_shader_compile')
  const begin=R.info.programs.length
  const jobs=G.Loader18?.stage?.(queue,true)
  jobs?.catch?.(()=>{})
  for(const cut of [false,true]){
   const pick=nodes.filter(o=>cut?!o.material.isShaderMaterial:o.material.isShaderMaterial)
   // PMREM can perform a nested render the first time an envMap is seen.
   // Prime that map before selecting the one-plane program variant.
   if(!cut){
    const reflective=nodes.find(o=>o.material.isMeshStandardMaterial)
    if(reflective)pick.push(reflective)
   }
   if(!pick.length)continue
   queue.children=lights.concat(pick)
   setPlanes(cut?[new T.Plane(new T.Vector3(0,-1,0),3.6)]:[])
   if(!sync)await boot.compile(R,queue,cam)
   else{
    const prevLink=R.__prelink
    try{R.__prelink=true;R.compile(queue,cam)}finally{R.__prelink=prevLink}
   }
  }
  const linked=sync?R.info.programs.slice(begin).map(x=>x.program).filter(Boolean):[]
  if(linked.length)gl.flush()
  await jobs
  if(linked.length){
   let at=performance.now()
   for(const p of linked){
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('WebGL link '+gl.getProgramInfoLog(p))
    if(performance.now()-at>8){await turn1();at=performance.now()}
   }
  }
 }finally{
  setPlanes(prevPlanes)
  R.setRenderTarget(prev);target.dispose();stamp.material.dispose();stamp.geometry.dispose();empty.dispose?.();queue.children=[];queue.dispose?.()
 }
}

async function startView1(renderer,clock,outside,inside){
 const prev=renderer.getRenderTarget()
 // loadingFloor prevents live draws. Return the display target before each
 // yield, even when context loss or a cancelled frame interrupts startup.
 await clock.frame()
 try{outside();renderer.getContext().flush()}
 finally{renderer.setRenderTarget(prev)}
 await clock.frame()
 return inside()
}
G.Detail26={retain,restB1,startView1,prepare1,turn1,rigid,compact,cabinets,meter,begin26,finish26,time,live,rest,articles,release,opaque,active:n=>n>0&&n<=17,fabric,station,cut,projectCars,chassis,current,targetKey,basement:true,boxOrder,arc,resolution,beginFood,endFood,smallBox:(v,b)=>tiny(v,hypot(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)),stats,frame,region,tiny,showroom,fleet,submit,plans,racks,lot}
})(globalThis)
