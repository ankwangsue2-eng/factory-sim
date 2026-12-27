/* AN'S · roadperf37 – ci/33. No LOD, no previous-view visibility.
   Ordinary WebGL2 draw. The index is an ordered list of addresses in the
   existing cars26 vertex texture. See emit.cjs for the tiny SIMD kernel. */
;(function(G){
'use strict'
if(G.ANS_ROADPERF37!==true)return
const T=G.THREE,{abs,cos,sin,min,max,ceil,floor,round,hypot}=Math
const stats={},sessions=new Set()
let ready=true,simd
try{simd=new WebAssembly.Module(Uint8Array.from(atob('AGFzbQEAAAABCgFgBX9/f39/AX8DBAMAAAAFAwEAAQcbBANtZW0CAARzY2FuAAAEYmFrZQABA2hpdAACCo4TA7IIAgR/F3sgACgCAP0QIQkgACgCBP0QIQogACgCCP0QIQsgACgCDP0QIQwgACgCEP0QIQ0gACgCFP0QIQ4gACgCGP0QIQ8gACgCHP0QIRAgACgCIP0QIREgACgCJP0QIRIgCf2AASETIAr9gAEhFCAL/YABIRUgDP2AASEWIA39gAEhFyAO/YABIRggACgCKP0QIR8DQCAB/QAEACEZIAH9AAQQIRogAf0ABCAhGyAB/QAEMCEcIAH9AARAIR0gAf0ABFAhHiAZIAn9lQEgGiAK/ZUB/Y4BIBsgC/2VAf2OASAP/Y4B/YABIBwgE/2VASAdIBT9lQH9kAEgHiAV/ZUB/ZABIBH9kAH9NCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OASAQ/Y4B/YABIBwgFv2VASAdIBf9lQH9kAEgHiAY/ZUB/ZABIBL9kAH9NP1OIBwgHf2ZASAe/ZkBIB/9Mv1Q/YQBIAH9AARgIRkgAf0ABHAhGiAB/QAEgAEhGyAB/QAEkAEhHCAB/QAEoAEhHSAB/QAEsAEhHiAZIAn9lQEgGiAK/ZUB/Y4BIBsgC/2VAf2OASAP/Y4B/YABIBwgE/2VASAdIBT9lQH9kAEgHiAV/ZUB/ZABIBH9kAH9NCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OASAQ/Y4B/YABIBwgFv2VASAdIBf9lQH9kAEgHiAY/ZUB/ZABIBL9kAH9NP1OIBwgHf2ZASAe/ZkBIB/9Mv1Q/YQBQQh0ciAB/QAEwAEhGSAB/QAE0AEhGiAB/QAE4AEhGyAB/QAE8AEhHCAB/QAEgAIhHSAB/QAEkAIhHiAZIAn9lQEgGiAK/ZUB/Y4BIBsgC/2VAf2OASAP/Y4B/YABIBwgE/2VASAdIBT9lQH9kAEgHiAV/ZUB/ZABIBH9kAH9NCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OASAQ/Y4B/YABIBwgFv2VASAdIBf9lQH9kAEgHiAY/ZUB/ZABIBL9kAH9NP1OIBwgHf2ZASAe/ZkBIB/9Mv1Q/YQBQRB0ciAB/QAEoAIhGSAB/QAEsAIhGiAB/QAEwAIhGyAB/QAE0AIhHCAB/QAE4AIhHSAB/QAE8AIhHiAZIAn9lQEgGiAK/ZUB/Y4BIBsgC/2VAf2OASAP/Y4B/YABIBwgE/2VASAdIBT9lQH9kAEgHiAV/ZUB/ZABIBH9kAH9NCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OASAQ/Y4B/YABIBwgFv2VASAdIBf9lQH9kAEgHiAY/ZUB/ZABIBL9kAH9NP1OIBwgHf2ZASAe/ZkBIB/9Mv1Q/YQBQRh0ciIFBEADQCADIAQgBWhqNgIAIANBBGohAyAFIAVBAWtxIgUNAAsLIARBIGohBCABQYADaiIBIAJJDQALIAMLnAkCBH8deyAAKAIA/RAhCSAAKAIE/RAhCiAAKAII/RAhCyAAKAIM/RAhDCAAKAIQ/RAhDSAAKAIU/RAhDiAAKAIY/RAhDyAAKAIc/RAhECAAKAIg/RAhESAAKAIk/RAhEiAAKAIo/RAhHyAJ/YABIRMgCv2AASEUIAv9gAEhFSAM/YABIRYgDf2AASEXIA79gAEhGEGAAv0QISADQCAB/QAEACEZIAH9AAQQIRogAf0ABCAhGyAB/QAEMCEcIAH9AARAIR0gAf0ABFAhHiAcIB39mQEgHv2ZASAf/TIhISAZIAn9lQEgGiAK/ZUB/Y4BIBsgC/2VAf2OAUEI/Y0BISIgHCAT/ZUBIB0gFP2VAf2QASAeIBX9lQH9kAEgEf2QASAg/ZABICH9UEEI/Y0BISMgGSAM/ZUBIBogDf2VAf2OASAbIA79lQH9jgFBCP2NASEkIBwgFv2VASAdIBf9lQH9kAEgHiAY/ZUB/ZABIBL9kAEgIP2QASAh/VBBCP2NASElIAH9AARgIRkgAf0ABHAhGiAB/QAEgAEhGyAB/QAEkAEhHCAB/QAEoAEhHSAB/QAEsAEhHiAcIB39mQEgHv2ZASAf/TIhISADICIgGSAJ/ZUBIBogCv2VAf2OASAbIAv9lQH9jgFBCP2NAf1m/QsEACADICMgHCAT/ZUBIB0gFP2VAf2QASAeIBX9lQH9kAEgEf2QASAg/ZABICH9UEEI/Y0B/Wb9CwQQIAMgJCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OAUEI/Y0B/Wb9CwQgIAMgJSAcIBb9lQEgHSAX/ZUB/ZABIB4gGP2VAf2QASAS/ZABICD9kAEgIf1QQQj9jQH9Zv0LBDAgAf0ABMABIRkgAf0ABNABIRogAf0ABOABIRsgAf0ABPABIRwgAf0ABIACIR0gAf0ABJACIR4gHCAd/ZkBIB79mQEgH/0yISEgGSAJ/ZUBIBogCv2VAf2OASAbIAv9lQH9jgFBCP2NASEiIBwgE/2VASAdIBT9lQH9kAEgHiAV/ZUB/ZABIBH9kAEgIP2QASAh/VBBCP2NASEjIBkgDP2VASAaIA39lQH9jgEgGyAO/ZUB/Y4BQQj9jQEhJCAcIBb9lQEgHSAX/ZUB/ZABIB4gGP2VAf2QASAS/ZABICD9kAEgIf1QQQj9jQEhJSAB/QAEoAIhGSAB/QAEsAIhGiAB/QAEwAIhGyAB/QAE0AIhHCAB/QAE4AIhHSAB/QAE8AIhHiAcIB39mQEgHv2ZASAf/TIhISADICIgGSAJ/ZUBIBogCv2VAf2OASAbIAv9lQH9jgFBCP2NAf1m/QsEQCADICMgHCAT/ZUBIB0gFP2VAf2QASAeIBX9lQH9kAEgEf2QASAg/ZABICH9UEEI/Y0B/Wb9CwRQIAMgJCAZIAz9lQEgGiAN/ZUB/Y4BIBsgDv2VAf2OAUEI/Y0B/Wb9CwRgIAMgJSAcIBb9lQEgHSAX/ZUB/ZABIB4gGP2VAf2QASAS/ZABICD9kAEgIf1QQQj9jQH9Zv0LBHAgA0GAAWohAyABQYADaiIBIAJJDQALIAMLuQECBH8CeyAAKAIYQQh2/Q8hCSAAKAIcQQh2/Q8hCgNAIAH9AAQAIAn9bv1gIAH9AAQQ/SogAf0ABCAgCv1u/WAgAf0ABDD9Kv1O/WQgAf0ABEAgCf1u/WAgAf0ABFD9KiAB/QAEYCAK/W79YCAB/QAEcP0q/U79ZEEQdHIiBQRAA0AgAyAEIAVoajYCACADQQRqIQMgBSAFQQFrcSIFDQALCyAEQSBqIQQgAUGAAWoiASACSQ0ACyADCw=='),c=>c.charCodeAt(0)))}catch(_){ready=false}
const pools=new WeakMap()
function makePool(tex,work){
 const {scan,mem,bake,hit}=new WebAssembly.Instance(simd).exports
 const raw=tex.image.data,n=floor(raw.length/192)
 if(n>32768)return null
 const ptr=128,packed=ptr+n*384,offset=(packed+(work?0:n*128*2)+65535)&~65535
 mem.grow(offset/65536)
 const a=new Int16Array(mem.buffer)
 const sx=(work?4:2.5)/4095,sy=(work?5:2.05)/4095,sz=(work?12:5.5)/8191
 const size=new Float32Array(n*3)
 let mx=0,my=0,mz=0
 for(let i=0;i<n;i++){
  let rx=0,ry=0,rz=0
  for(let j=0;j<32;j++){
   const b=i*192+j*6
   let x=12,y=12,z=12,X=-12,Y=-12,Z=-12
   for(let m=b;m<b+6;m+=2){
    const u=raw[m],v=raw[m+1];if(!(u|v))continue
    const p=(u&4095)*sx-(work?2:1.25),q=(u>>12&4095)*sy-(work?.5:.05),r=(v&8191)*sz-(work?6:2.75)
    x=min(x,p);y=min(y,q);z=min(z,r);X=max(X,p);Y=max(Y,q);Z=max(Z,r)
   }
   if(x>X)x=y=z=X=Y=Z=0
   const dest=64+i*192+(j>>3)*48+(j&7)
   a[dest]=round((X+x)*256);a[dest+8]=round((Y+y)*256);a[dest+16]=round((Z+z)*256)
   a[dest+24]=ceil((X-x)*256);a[dest+32]=ceil((Y-y)*256);a[dest+40]=ceil((Z-z)*256)
   rx=max(rx,X,-x);ry=max(ry,Y,-y);rz=max(rz,Z,-z)
  }
  size[3*i]=rx;size[3*i+1]=ry;size[3*i+2]=rz
  mx=max(mx,rx);my=max(my,ry);mz=max(mz,rz)
 }
 const store={scan,bake,hit,packed,reuse:new Map(),offset,mem,cap:0,size,mx,my,mz}
 grow(store,65536);return store
}
function grow(p,n){
 if(n<=p.cap)return
 const step=ceil((n-p.cap)/16384)
 p.mem.grow(step);p.cap+=step*16384
 p.out=new Uint32Array(p.mem.buffer,p.offset)
 p.pr=new Int32Array(p.mem.buffer,0,11)
}
function pool(tex,work){
 let p=pools.get(tex)
 if(p===undefined){p=makePool(tex,work);pools.set(tex,p)}
 return p
}
// For a transformed triangle box, bound the distance from the nearest
// pixel centre on each axis. 1 pixel = 65536 units (periodic, not clamped).
// Centre ±1/1024m, half extents rounded OUT. Carry projection rounding,
// subpixel snap and matrix/vertex precision outwards, never inwards.
function plan(p,a,b,c,d,e,f,x,y,eps){
 const P=p.pr,h=round(a*128),j=round(b*128),k=round(c*128),l=round(d*128),m=round(e*128),n=round(f*128)
 P[0]=h;P[1]=j;P[2]=k;P[3]=l;P[4]=m;P[5]=n
 P[6]=round(x*65536);P[7]=round(y*65536)
 P[10]=min(65535,floor(65530/max(1,abs(h),abs(j),abs(k),abs(l),abs(m),abs(n))))
 P[8]=ceil(1+eps*65536+(abs(a*128-h)*p.mx+abs(b*128-j)*p.my+abs(c*128-k)*p.mz)*512+(abs(h)+abs(j)+abs(k))*.51)
 P[9]=ceil(1+eps*65536+(abs(d*128-l)*p.mx+abs(e*128-m)*p.my+abs(f*128-n)*p.mz)*512+(abs(l)+abs(m)+abs(n))*.51)
}
function project(r,cam,c){
 const rt=r.getRenderTarget(),w=rt?rt.width:r.domElement.width,h=rt?rt.height:r.domElement.height
 if(!cam.isOrthographicCamera||(rt?rt.samples:c.aa)||cam.view?.enabled||c.sp<4||w<1||h<1)return
 const m=c.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 const x=m[0]*w*.5,y=m[4]*w*.5,z=m[8]*w*.5,a=m[1]*h*.5,b=m[5]*h*.5,d=m[9]*h*.5
 const g=cam.matrixWorld.elements,u=max(hypot(x,y,z),hypot(a,b,d))
 if(!u||u>13||m[3]||m[7]||m[11]||abs(m[15]-1)>1e-6)return
 return {x,y,z,a,b,d,w,h,u,cam,guide:new T.Vector3(g[8],g[9],g[10]).normalize(),single:true,
   pad:2**(-1-min(c.sp,12))+.003+u*.0016,o:(1+m[12])*w*.5-.5,q:(1+m[13])*h*.5-.5}
}
function indexed(k,start,end,out,tag,page,key,epoch){
 const src=k.packed+128*(page*(k.size.length/3)+start),to=src+(end-start)*128
 let v=k.reuse.get(key)
 if(!v||v.until!==end){
  v={until:end,epoch:0};k.reuse.set(key,v)
 }
 // phase-independent boxes valid only in this render call
 if(v.epoch!==epoch){
  k.bake(0,128+384*start,128+384*end,src,0);v.epoch=epoch
 }
 return k.hit(0,src,to,out,tag)
}
let tick=0
function submit(c,q,p,s){
 const epoch=++tick
 const n=q.n,t=q.bit.array,uni=c.st.mat.uniforms,rec=uni.cars.value.image.data
 const outside=!!c.st.stream,work=uni.workBones?.value?.image.data
 let dest=0,active=0,prev=-1,cache,cacheN,ww,pack,tag,off=-1,old=-1,hid=false
 let A,B,C,D,E,F,X,Y,steer,roll
 const ensure=need=>{
  if(!s.tex||need>s.len){
   const len=ceil(max(32768,need,1.45*(s.len||0))/2048)*2048
   const dst=new Uint32Array(len)
   if(dest)dst.set(s.buf.subarray(0,dest))
   s.len=len;s.buf=dst
   s.tex?.dispose()
   const tex=s.tex=new T.DataTexture(dst,2048,len/2048,T.RedIntegerFormat,T.UnsignedIntType)
   tex.internalFormat='R32UI';tex.minFilter=tex.magFilter=T.NearestFilter
   tex.generateMipmaps=false;tex.unpackAlignment=4
  }
 }
 function send(){
  if(!active)return
  ensure(dest+active);s.buf.set(cache.out.subarray(0,active),dest);dest+=active;active=0
 }
 const wheels=Cars26.head.cars,hidden=trafficDepth(c,q,p,rec,uni)
 for(let i=0;i<n*4;){
  const id=t[i+1],m=id*20,lv=t[i+3],wk=lv===4
  if(lv!==0&&lv!==1&&!wk&&lv<5||outside&&(lv===0||lv>4))return false
  if(lv!==prev){
   send()
   const tex=wk?uni.workSheet.value:lv===1?uni.m1.value:uni.m0.value
   cache=pool(tex,wk)
   if(!cache)return false
   prev=lv;old=-1
  }
  let j=i+4;while(j<n*4&&t[j+1]===id&&t[j+3]===lv)j+=4
  const x=rec[m],y=rec[m+1],z=rec[m+2],yaw=rec[m+3],pitch=rec[m+4],type=rec[m+7]|0
  X=x*p.x+y*p.y+z*p.z+p.o;Y=x*p.a+y*p.b+z*p.d+p.q
  const open=rec[m+12]||rec[m+13]||rec[m+14]||rec[m+15]||rec[m+16]
  const radius=wk?9:open?5.6:3.7,dr=radius*p.u+p.pad
  s.cars++
  if(X+dr<0||Y+dr<0||X-dr>p.w-1||Y-dr>p.h-1){s.off++;i=j;continue}
  if(hidden?.[id]||!open&&covered(c,x,y,z,radius)){s.blocked++;i=j;continue}
  const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),u=p.x*sa+p.z*ca,v=p.a*sa+p.d*ca
  A=p.x*ca-p.z*sa;B=p.y*cp+u*sp;C=u*cp-p.y*sp
  D=p.a*ca-p.d*sa;E=p.b*cp+v*sp;F=v*cp-p.b*sp
  const shared=!wk&&lv===1&&pitch===0&&!rec[m+5]&&!rec[m+6]&&!open
   ?yaw===1.5707963705062866?0:yaw===-1.5707963705062866?1:-1:-1
  const base=t[i]*32,code=lv*536870912+id*1048576
  const maxOut=active+8*(j-i)
  if(maxOut>cache.cap){send();grow(cache,max(131072,8*(j-i),cache.cap*2))}
  if(rec[m+19]!==base){rec[m+19]=base;uni.cars.value.needsUpdate=true}
  old=-1
  while(i<j){
   const part=t[i+2],first=t[i];let end=first+1;i+=4
   while(i<j&&t[i+2]===part&&t[i]===end){i+=4;end++}
   const address=first*32-base
   if(address<0||end*32-base>65536||part>15)return false
   tag=code+part*65536+address
   if(!wk&&part>4&&open){
    // Hinged or sliding parts keep every vertex while their lever is moving.
    for(let k=0,l=32*(end-first);k<l;k++)cache.out[active++]=tag+k
    continue
   }
   if(part!==old){
    old=part
    if(wk){
     const h=((id-452)*12+part)*16,M=work
     if(!M||h<0||h+15>=M.length)return false
     plan(cache,A*M[h]+B*M[h+1]+C*M[h+2],A*M[h+4]+B*M[h+5]+C*M[h+6],A*M[h+8]+B*M[h+9]+C*M[h+10],
        D*M[h]+E*M[h+1]+F*M[h+2],D*M[h+4]+E*M[h+5]+F*M[h+6],D*M[h+8]+E*M[h+9]+F*M[h+10],
        X+A*M[h+12]+B*M[h+13]+C*M[h+14],Y+D*M[h+12]+E*M[h+13]+F*M[h+14],p.pad+.002)
    }else if(part>0&&part<5){
     const h=wheels[type].wheel[part-1],r=rec[m+6],s=part<3?rec[m+5]:0,cs=cos(s),ss=sin(s),cr=cos(r),sr=sin(r)
     const bu=A*ss+C*cs,bv=D*ss+F*cs
     const a=A*cs-C*ss,b=B*cr+bu*sr,d=bu*cr-B*sr,e=D*cs-F*ss,f=E*cr+bv*sr,g=bv*cr-E*sr
     plan(cache,a,b,d,e,f,g,X+(A-a)*h[0]+(B-b)*h[1]+(C-d)*h[2],Y+(D-e)*h[0]+(E-f)*h[1]+(F-g)*h[2],p.pad)
    }else plan(cache,A,B,C,D,E,F,X,Y,p.pad)
   }
   const slot=cache.offset
   if(shared>=0)active=(indexed(cache,first,end,slot+active*4,tag,shared,shared*32768+first,epoch)-slot)>>>2
   else active=(cache.scan(0,128+first*384,128+end*384,slot+active*4,tag)-slot)>>>2
  }
 }
 send()
 s.tri=dest;return true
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
// Optional whole-car occlusion. Only for low-angle overlaps. Prove every
// possible pixel in a conservative box using the original opaque triangles
// actually submitted by nearer cars. Ignore any uncertain, articulated,
// cut, transparent or clipped surface. Never discard a contact shadow.
function trafficDepth(c,q,p,rec,uni){
 const eye=p.guide
 if(eye.y>.53||p.u>8||q.k<2||!q.n)return null
 const data=q.bit.array,n=q.n*4,boxes=[]
 let j=0
 const forward=eye.dot(p.cam.position)
 for(let i=0;i<n;i=j){
  const slot=data[i+1],lv=data[i+3]
  j=i+4
  while(j<n&&data[j+1]===slot)j+=4
  if(lv!==1&&lv!==4&&lv!==0)continue
  const off=20*slot
  const x=rec[off],y=rec[off+1],z=rec[off+2],yaw=rec[off+3]
  if(rec[off+4]||rec[off+12]||rec[off+13]||rec[off+14]||rec[off+15]||rec[off+16])continue
  const a=cos(yaw),b=sin(yaw),work=lv===4
  const X=p.x*x+p.y*y+p.z*z+p.o,Y=p.a*x+p.b*y+p.d*z+p.q,Z=eye.x*x+eye.y*y+eye.z*z
  const dx=p.x*a-p.z*b,dz=p.z*a+p.x*b,ex=p.a*a-p.d*b,ez=p.d*a+p.a*b
  const depth=Z-(work?9:4)
  if(forward-(Z+(work?9:4))<=p.cam.near+.05||forward-depth>=p.cam.far-.05)continue
  const top=2.1,lx=abs(dx)*1.35+abs(dz)*2.85+p.pad,ly=abs(ex)*1.35+abs(ez)*2.85+abs(p.b)*1.11+p.pad
  const yc=Y+p.b*1.0
  const left=max(0,ceil(X-lx)),right=min(p.w-1,floor(X+lx)),bottom=max(0,ceil(yc-ly)),up=min(p.h-1,floor(yc+ly))
  if(!work&&(left>right||bottom>up))continue
  boxes.push({slot,i,j,lv,X,Y,Z,dx,dz,ex,ez,work,left,right,bottom,up,depth})
 }
 const removed=new Uint8Array(512),potential=new Set()
 // A robust proof for all cars can cost more than drawing them. Bound
 // the work to the nearest overlapping sources. Unexamined cars stay.
 const candidates=[]
 for(const a of boxes){
  if(a.work)continue
  const mid=(a.bottom+a.up)*.5
  for(const b of boxes){
   if(b.depth<=a.Z+4.08||abs(b.X-a.X)>p.u*(b.work?8:3.4)+.5||abs(b.Y-mid)>p.u*(b.work?8:3.8)+.5)continue
   candidates.push(a);break
  }
 }
 if(!candidates.length)return null
 const bone=uni.workBones?.value?.image.data
 for(const a of candidates){
  if(potential.size>=3)break
  for(const b of boxes){
   if(potential.has(b)||b.depth<=a.Z+4.08)continue
   const radius=p.u*(b.work?8:3.6)
   if(b.X+radius<a.left||b.X-radius>a.right||b.Y+radius<a.bottom||b.Y-radius>a.up)continue
   potential.add(b);if(potential.size===3)break
  }
 }
 if(!potential.size)return null
 const oc=c.carDepth?.length===p.w*p.h?c.carDepth:(c.carDepth=new Float32Array(p.w*p.h))
 oc.fill(-Infinity)
 for(const b of potential){
  const work=b.work,raw=(work?uni.workSheet:b.lv===1?uni.m1:uni.m0).value.image.data
  const sx=(work?4:2.5)/4095,sy=(work?5:2.05)/4095,sz=(work?12:5.5)/8191
  const h=(b.slot-452)*192, tri=new Float64Array(6)
  if(work&&(!bone||h<0||h+15>=bone.length))continue
  for(let k=b.i;k<b.j;k+=4){
   if(data[k+2]!==0)continue
   const start=data[k]*192
   for(let v=start;v<start+192;v+=6){
    if(!(raw[v]|raw[v+1]))continue
    for(let l=0;l<6;l+=2){
     const u=raw[v+l],r=raw[v+l+1]
     let x=(u&4095)*sx-(work?2:1.25),y=(u>>>12&4095)*sy-(work?.5:.05),z=(r&8191)*sz-(work?6:2.75)
     if(work){
      const dx=x,dy=y
      x=bone[h]*dx+bone[h+4]*dy+bone[h+8]*z+bone[h+12]
      y=bone[h+1]*dx+bone[h+5]*dy+bone[h+9]*z+bone[h+13]
      z=bone[h+2]*dx+bone[h+6]*dy+bone[h+10]*z+bone[h+14]
     }
     tri[l]=b.X+b.dx*x+p.y*y+b.dz*z
     tri[l+1]=b.Y+b.ex*x+p.b*y+b.ez*z
    }
    const x=tri[0],y=tri[1],u=tri[2],v1=tri[3],s=tri[4],t=tri[5],e=p.pad+.005
    const lo=max(0,ceil(min(x,u,s)+e)),hi=min(p.w-1,floor(max(x,u,s)-e))
    if(lo>hi)continue
    const low=max(0,ceil(min(y,v1,t)+e)),high=min(p.h-1,floor(max(y,v1,t)-e))
    if(low>high)continue
    const sign=(u-x)*(t-y)>(v1-y)*(s-x)?1:-1
    const d0=e*(abs(x-u)+abs(y-v1)),d1=e*(abs(u-s)+abs(v1-t)),d2=e*(abs(s-x)+abs(t-y))
    for(let row=low;row<=high;row++)for(let col=lo;col<=hi;col++){
     if(sign*((u-x)*(row-y)-(v1-y)*(col-x))<=d0||
        sign*((s-u)*(row-v1)-(t-v1)*(col-u))<=d1||
        sign*((x-s)*(row-t)-(y-t)*(col-s))<=d2)continue
     const m=row*p.w+col
     if(oc[m]<b.depth)oc[m]=b.depth
    }
   }
  }
 }
 check:for(const a of candidates){
  for(let y=a.bottom;y<=a.up;y++)for(let x=a.left;x<=a.right;x++)
   if(oc[y*p.w+x]<=a.Z+4.08)continue check
  removed[a.slot]=1
 }
 return removed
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
function pedestrians(c,R,cam){
 const batch=G.Street26?.people?.actors
 if(!c?.io||!batch?.models)return
 const t0=performance.now(),stat=stats.streetBody={people:0,in:0,out:0,blocks:0,skip:0}
 let pr=null
 for(const model of Object.values(batch.models)){
  const t=model.tiers[0]
  if(!t?.mesh)continue
  if(!t.n||!t.mesh.visible||t.mesh.geometry!==t.g||!model.u||!t.g.attributes.aP||!t.g.index||!t.g.groups.length)continue
  stat.people+=t.n
  stat.in+=t.n*t.g.index.count/3
  stat.out+=t.n*t.g.index.count/3
  if(G.ANS_ROADPERF37!==true)continue
  if(!pr){
   const api=c.walk??=projector34({T,batch,uniforms34:model.u},R.getContext())
   pr=api.frame(R,cam)
   if(!pr)continue
  }
  ;(c.fitted??=new Set()).add(t)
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
  stat.out-=delta;c.faces.push(t)
  if(!k){t.mesh.visible=false;continue}
  index.updateRange.count=k;index.needsUpdate=true
  rows.updateRange.count=t.n*nv;rows.needsUpdate=true
  d.setDrawRange(0,k);t.mesh.geometry=d
 }
 if(pr){stat.blocks=pr.blocks;stat.skip=pr.skip}
 stat.time=performance.now()-t0
}


function replacement(m){
 const a=m.vertexShader.indexOf('int k=int(bit.x)*'),b=m.vertexShader.indexOf('uvec2 w=',a)
 if(a<0||b<0)throw Error('차 주소 표 불일치')
 const v=(m.vertexShader.slice(0,a)+
  'int l37=gl_VertexID/3; uint key37=texelFetch(ids37,ivec2(l37&2047,l37>>11),0).r;'+
  'int ci=int(key37>>20u)&511,part=int(key37>>16u)&15,lv=int(key37>>29u);'+
  'int k=(int(key37&65535u)+int(texelFetch(cars,ivec2(4,ci),0).w))*3+gl_VertexID%3;ivec2 at=ivec2(k%2048,k/2048);'+
  m.vertexShader.slice(b)).replace('attribute vec4 bit;','uniform highp usampler2D ids37;')
 const mm=new T.ShaderMaterial({name:'cars26.visible37',uniforms:{...m.uniforms,ids37:{value:null}},
   defines:m.defines,vertexShader:v,fragmentShader:m.fragmentShader,side:m.side})
 mm.onBeforeCompile=function(sh,...args){m.onBeforeCompile.call(m,sh,...args)}
 return mm
}
function bind(st,S,D){
 if(G.ANS_ROADPERF37!==true||!ready||!G.Cars26?.on)return
 const c={st,pv:new T.Matrix4(),shell:[],stat:{},io:{},layers:[],outside:!!st.stream}
 sessions.add(c)
 function layer(scene,q,kind){
  const key=(c.outside?'outside':'garage')+kind
  const s={g:new T.BufferGeometry(),key,q,owner:c}
  c.layers.push(s)
  s.g.boundingSphere=new T.Sphere(new T.Vector3(),10)
  const before=scene.onBeforeRender,after=scene.onAfterRender
  let saved=null
  function restore(){
   if(kind==='Live'&&c.faces){
    for(const t of c.faces){t.mesh.geometry=t.g;t.mesh.visible=t.n>0}
    c.faces.length=0
   }
   if(!saved)return
   q.m.geometry=saved;q.m.material=st.mat;saved=null
  }
  function begin(r,world,cam,...rest){
   restore()
   before.call(scene,r,world,cam,...rest)
   // The full exterior stream retains its own shader and triangle addresses.
   if(G.ANS_ROADPERF37!==true||st.road36)return
   if(c.outside&&kind==='Live'&&G.ANS_HIGH35&&cam.isOrthographicCamera){
    c.faces??=[]
    pedestrians(c,r,cam)
   }
   const t=performance.now()
   if(!q.m.visible||!q.n){stats[key]=null;return}
   const orig=q.n*32
   let changed=false
   s.cars=s.off=s.blocked=s.tri=0
   // Reject unsupported streams BEFORE the scene walk. This is also the
   // original path for the stock exterior when the high pack isn't loaded.
   const level=q.bit.array[3]
   if(G.ANS_ROADPERF37===true&&(!c.outside||level===1||level===4)){
    if(c.sp===undefined){
     const gl=r.getContext();c.sp=(gl.sub41??=gl.getParameter(gl.SUBPIXEL_BITS));c.aa=gl.getContextAttributes().antialias
    }
    const p=project(r,cam,c)
    if(p){
     c.io.cam=cam;c.frame=p;c.ztest=null
     if(c.outside&&kind==='Park'&&p.u<=6){
      if(!c.bound){
       c.bound=true
       S.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry)walls(c,o)})
      }
      c.ztest=depth(c,p)
     }
     if(submit(c,q,p,s)){
      saved=q.m.geometry
      q.m.geometry=s.g;s.g.setDrawRange(0,s.tri*3)
      q.m.material=s.mat??=replacement(st.mat)
      s.mat.uniforms.ids37.value=s.tex
      if(s.tri)s.tex.needsUpdate=true
      changed=true
     }
    }
   }
   stats[key]={in:orig,out:changed?s.tri:orig,cars:q.k,off:s.off,blocked:s.blocked,shadow:q.k*2,
     index:changed,time:performance.now()-t}
  }
  function finish(...args){restore();after.apply(scene,args)}
  scene.onBeforeRender=begin;scene.onAfterRender=finish
  s.drop=()=>{
   restore()
   if(scene.onBeforeRender===begin)scene.onBeforeRender=before
   if(scene.onAfterRender===finish)scene.onAfterRender=after
   s.mat?.dispose();s.g.dispose();s.tex?.dispose()
  }
 }
 layer(S,st.still,'Park')
 if(st.live!==st.still)layer(D,st.live,'Live')
 const dispose=st.dispose
 st.dispose=function(){
  for(const l of c.layers)l.drop()
  if(c.fitted)for(const t of c.fitted){const d=skins.get(t);if(d){d.d.dispose();skins.delete(t)}}
  sessions.delete(c);dispose.call(st)
 }
}
let flag=G.ANS_ROADPERF37===true
Object.defineProperty(G,'ANS_ROADPERF37',{configurable:true,get:()=>flag,set:v=>{
 const old=flag;flag=v===true
 if(old!==flag)for(const k of sessions)k.st.dirty()
}})
G.RoadPerf37={bind,ready,stats}
})(globalThis)

