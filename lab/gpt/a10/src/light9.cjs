// B1 floor irradiance. Project the actual r147 triangles into the floor's XZ chart.
// Node only. No GPU readback or browser resources. The zero row is the north edge.
'use strict'
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const T=require('../B5/src/three.js')
global.window=global
global.DEPT_PARK=require('../B1/dept_park.js')
require('../B1/B1.js')
const engine=require('../B1/dept_build.js')
global.DEPT_FOOD=require('../B1/dept_food.js')
for(const part of ['b1back','b1fire','b1wc','b1staff','b1store','light'])require('../B1/dept_'+part+'.js')
const level=engine.build(T,DEPT_FLOORS.B1,{walls:false,cutWalls:true})
const X0=242.5,Z0=-91.9,X1=374.8,Z1=71,W=2048,H=2048,N=W*H
const SX=W/(X1-X0),SZ=H/(Z1-Z0),EPS=0.042
const faces=[],groups={}
// The pre-existing wall AO strips, emissive tubing, solid paint, glass and floor
// triangles are not blockers. Alpha-tested chairs and trolleys use the actual mask.
level.group.updateMatrixWorld(true)
level.group.traverseVisible(o=>{
 if(!o.isMesh)return
 const a=o.geometry.attributes,m=o.material,key=Object.keys(T.__deptM).find(n=>T.__deptM[n]===m)||o.name
 if(!['solid','metal','food_goods','food_wire'].includes(key))return
 if(o.geometry.index||!o.matrixWorld.equals(new T.Matrix4()))throw Error('Unexpected B1 transform or index')
 const pos=a.position.array,mask=m.alphaTest?m.map.image:null
 for(let i=0;i<pos.length;i+=9){
  if(Math.max(pos[i+1],pos[i+4],pos[i+7])<=EPS)continue
  const u=mask?a.uv.array.subarray(2*i/3,2*i/3+6):null
  faces.push({p:pos.subarray(i,i+9),mask,u})
  groups[key]=(groups[key]||0)+1
 }
})
const sun=new Float32Array(N),ambient=new Float32Array(N),visibility=new Uint8Array(N)
const expTable=new Uint8Array(4097)
for(let i=0;i<expTable.length;i++)expTable[i]=Math.round(255*Math.exp(-i/(1024*0.96)))
// Project each triangle in floor space along this ray and compute the closest
// occupied point. Cosine samples are range-limited. Key light rays are unbounded.
function trace(dx,dz,cosine,ox,oz){
 const dist=1024*Math.hypot(1,dx,dz)
 visibility.fill(0)
 const xx=-X0*SX-.5+ox,zz=-Z0*SZ-.5+oz
 for(let j=0;j<faces.length;j++){
  const {p,mask,u}=faces[j]
  if(cosine&&Math.min(p[1],p[4],p[7])*dist>=4096)continue
  const x=(p[0]-dx*p[1])*SX+xx,z=(p[2]-dz*p[1])*SZ+zz
  const a=(p[3]-dx*p[4])*SX+xx,b=(p[5]-dz*p[4])*SZ+zz
  const c=(p[6]-dx*p[7])*SX+xx,d=(p[8]-dz*p[7])*SZ+zz
  const zmin=Math.max(0,Math.ceil(Math.min(z,b,d))),zmax=Math.min(H-1,Math.floor(Math.max(z,b,d)))
  if(zmin>zmax)continue
  const xmin=Math.max(0,Math.ceil(Math.min(x,a,c))),xmax=Math.min(W-1,Math.floor(Math.max(x,a,c)))
  if(xmin>xmax)continue
  const ax=a-x,az=b-z,bx=c-x,bz=d-z,det=ax*bz-az*bx
  if(Math.abs(det)<1e-8)continue
  const r=bz/det,s=-bx/det,t=-az/det,f=ax/det
  for(let row=zmin;row<=zmax;row++){
   const k=row*W
   let lo=xmin,hi=xmax
   // Thin diagonal walls often cover a small fraction of their bounding box.
   if(xmax-xmin>24){
    let l=Infinity,h=-Infinity
    if((z<=row&&row<=b)||(b<=row&&row<=z)){
     if(z===b){l=Math.min(x,a);h=Math.max(x,a)}else l=h=x+ax*(row-z)/az
    }
    if((z<=row&&row<=d)||(d<=row&&row<=z)){
     if(z===d){l=Math.min(l,x,c);h=Math.max(h,x,c)}
     else {const e=x+bx*(row-z)/bz;l=Math.min(l,e);h=Math.max(h,e)}
    }
    if((b<=row&&row<=d)||(d<=row&&row<=b)){
     if(b===d){l=Math.min(l,a,c);h=Math.max(h,a,c)}
     else {const e=a+(c-a)*(row-b)/(d-b);l=Math.min(l,e);h=Math.max(h,e)}
    }
    lo=Math.max(lo,Math.ceil(l-1e-7));hi=Math.min(hi,Math.floor(h+1e-7))
   }
   let v1=(lo-x)*r+(row-z)*s,v2=(lo-x)*t+(row-z)*f
   for(let col=lo;col<=hi;col++,v1+=r,v2+=t){
    if(v1< -1e-7||v2< -1e-7||v1+v2>1.0000001)continue
    const i=k+col
    if(visibility[i]===255)continue
    const v0=1-v1-v2,y=v0*p[1]+v1*p[4]+v2*p[7]
    if(y<=EPS)continue
    if(mask){
     const uu=Math.min(mask.width-1,Math.max(0,Math.floor((u[0]*v0+u[2]*v1+u[4]*v2)*mask.width)))
     const vv=Math.min(mask.height-1,Math.max(0,Math.floor((u[1]*v0+u[3]*v1+u[5]*v2)*mask.height)))
     if(mask.data[(uu+vv*mask.width)*4+3]<128)continue
    }
    if(!cosine)visibility[i]=255
    else {const value=expTable[Math.min(4096,Math.round(y*dist))]
     if(value>visibility[i])visibility[i]=value}
   }
  }
 }
 const out=cosine?ambient:sun
 for(let i=0;i<N;i++)out[i]+=visibility[i]
}
const key=[5,8.2,-4],sunRays=28,skyRays=52
for(const ao of [false,true]){
 const count=ao?skyRays:sunRays
 for(let j=0;j<count;j++){
  const q=(j+.5)/count,angle=j*2.399963229728653
  // Area light radius in slope space. Cosine-weighted sky samples follow tan(theta).
  const r=ao?Math.sqrt(q/(1-q)):.235*Math.sqrt(q)
  const dx=(ao?0:key[0]/key[1])+r*Math.cos(angle)
  const dz=(ao?0:key[2]/key[1])+r*Math.sin(angle)
  trace(dx,dz,ao,((j*.754877666)%1-.5)*.88,((j*.569840296)%1-.5)*.88)
 }
}
// Small separable filter only for subpixel footprints and finite-sample noise.
function soften(src,k){
 const tmp=new Float32Array(N)
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const i=z*W+x
  let v=src[i]*k[0]
  for(let j=1;j<k.length;j++)v+=k[j]*(src[i-Math.min(j,x)]+src[i+Math.min(j,W-1-x)])
  tmp[i]=v
 }
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const i=z*W+x
  let v=tmp[i]*k[0]
  for(let j=1;j<k.length;j++)v+=k[j]*(tmp[i-Math.min(j,z)*W]+tmp[i+Math.min(j,H-1-z)*W])
  src[i]=v
 }
}
soften(sun,[.48,.215,.045]);soften(ambient,[.43,.22,.065])
let min=255,max=0,sum=0,shade=0
const map=Buffer.alloc(N)
for(let i=0;i<N;i++){
 const v=ambient[i]/(skyRays*255),k=sun[i]/(sunRays*255)
 const out=map[i]=Math.round(255*Math.max(.35,1-.245*k-.54*Math.pow(v,.81)))
 min=Math.min(min,out);max=Math.max(max,out);sum+=out;shade+=out<240
}
function crc32(b){
 let n=-1
 for(const byte of b){
  n^=byte
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
 }
 return (n^-1)>>>0
}
function chunk(type,data){
 const t=Buffer.from(type),b=Buffer.alloc(12+data.length)
 b.writeUInt32BE(data.length,0);t.copy(b,4);data.copy(b,8)
 b.writeUInt32BE(crc32(b.subarray(4,8+data.length)),8+data.length)
 return b
}
const header=Buffer.alloc(13)
header.writeUInt32BE(W,0);header.writeUInt32BE(H,4);header[8]=8
const filtered=Buffer.alloc(N+H)
for(let y=0;y<H;y++){
 const o=y*(W+1)
 filtered[o]=1
 for(let x=0;x<W;x++)filtered[o+1+x]=map[y*W+x]-(x===0?0:map[y*W+x-1])
}
const bytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
 chunk('IDAT',zlib.deflateSync(filtered,{level:9})),chunk('IEND',Buffer.alloc(0))])
const audit={level:'B1',size:[W,H],bounds:[X0,Z0,X1,Z1],northZ:Z0,transfer:'linear',format:'8-bit grayscale',
  key,sunRays,skyRays,sourceTriangles:level.stat.tris,blockers:faces.length,groups,
  range:[min,max],mean:sum/N,shadowFraction:shade/N,bytes:bytes.length,sha256:sha(bytes),pixelsSha256:sha(map)}
if(min<89||max!==255||shade/N<.02||shade/N>.85)throw Error('Check map coverage')
fs.writeFileSync(path.resolve(__dirname,'../B1/light.png'),bytes)
fs.writeFileSync(path.resolve(__dirname,'../checks/light10.json'),JSON.stringify(audit,null,2)+'\n')
console.log(audit)
