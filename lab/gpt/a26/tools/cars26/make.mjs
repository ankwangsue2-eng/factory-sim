// 챗GPT 차 25종(lab/gpt/cars25)을 폰용 묶음으로 바꿈: packs/cars26/{base,mid}.bin · near-<차>.bin
//  node tools/cars26/make.mjs <meshoptimizer 폴더>      (a26 폴더에서. npm i meshoptimizer 1.3.0)
// 단계: 0 near(원본 그대로) · 1 mid(원본) · 2 far(원본) · 3 tiny(far를 줄임, 위에서 층 전체를 볼 때)
// 꼭짓점 8바이트: a = x12 | y12<<12 | 색번호8<<24,  b = z13 | 법선x8<<13 | 법선y8<<21
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {pathToFileURL} from 'url'
const mo=await import(pathToFileURL(path.resolve(process.argv[2],'index.js')).href),{MeshoptSimplifier:SI,MeshoptEncoder:EN}=mo
await SI.ready;await EN.ready
SI.useExperimentalFeatures=true
const SRC=path.resolve('../cars25'),OUT=path.resolve(process.env.OUT||'packs/cars26');fs.mkdirSync(OUT,{recursive:true})
const cat=JSON.parse(fs.readFileSync(SRC+'/catalog.json','utf8'))
const PARTS=['Body','Wheel_FL','Wheel_FR','Wheel_RL','Wheel_RR','Door_FL','Door_FR','Door_RL','Door_RR','Trunk']   // Trunk = 열리는 트렁크(노드 이름 Trunk·Tailgate·Hatch, 원점이 경첩). 없으면 몸통에 붙은 채
// 재질 갈래: 0 칠 1 유리 2 까만 플라스틱·실내 3 쇠·은색 4 고무 5 앞등 6 뒷등 7 깜박이 8 후진등
const CLS={shell:0,glass:1,trim:2,seal:2,graphite:2,piano:2,lampBlack:2,liner:2,rubber:4,sidewall:4,metal:3,chrome:3,aluminum:3,mirror:3,lensReflector:3,headLamp:5,drl:5,headLens:5,tailLamp:6,tailLens:6,signalF:7,signalR:7,reverseLamp:8}
const GLASS=new Set(['15,23,34','13,21,29','9,17,25','15,24,37','18,27,39'])
const C={5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}
const pal=[],palAt=new Map()
function color(cls,r,g,b){if(cls===0)r=g=b=255
 const k=cls+','+r+','+g+','+b;let i=palAt.get(k);if(i!==undefined)return i
 let best=-1,bd=1e9;pal.forEach((q,n)=>{if(q[0]!==cls)return;let d=0;for(const [u,v]of [[q[1],r],[q[2],g],[q[3],b]])d+=(Math.sqrt(u)-Math.sqrt(v))**2;if(d<bd){bd=d;best=n}})
 if(best>=0&&(bd<.9||pal.length>=250&&(worst=Math.max(worst,bd))))i=best;else{i=pal.length;pal.push([cls,r,g,b]);if(i>255)throw Error('색이 너무 많음')}
 palAt.set(k,i);return i}
let worst=0
function read(file,fit,level){
 const buf=fs.readFileSync(file),jl=buf.readUInt32LE(12),g=JSON.parse(buf.subarray(20,20+jl)),o=28+jl
 const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type],T=C[a.componentType],s=o+(v.byteOffset||0)+(a.byteOffset||0);return new T(buf.buffer.slice(buf.byteOffset+s,buf.byteOffset+s+a.count*n*T.BYTES_PER_ELEMENT))}
 const parts=PARTS.map(()=>({P:[],N:[],K:[],I:[]}))
 for(const n of g.nodes){
  let pi=/^(Trunk|Tailgate|Hatch)/.test(n.name)?9:PARTS.indexOf(n.name);if(pi<0)pi=0
  const q=parts[pi],[tx,ty,tz]=n.translation
  for(const p of g.meshes[n.mesh].primitives){
   const name=g.materials[p.material].name,P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),K=acc(p.attributes.COLOR_0),I=acc(p.indices),s=K.length/(P.length/3),base=q.P.length/3
   for(let i=0;i<P.length/3;i++){
    const x=P[i*3]+tx,y=P[i*3+1]+ty,z=P[i*3+2]+tz;let [r,h,b]=K.subarray(i*s)
    if(level===2&&pi>0&&pi<5&&r>90)r=r*.5|0,h=h*.5|0,b=b*.5|0   // 멀리 모형의 바퀴살은 한 덩어리라 너무 희게 보임 → 가까이와 같은 밝기로
    let c=CLS[name];if(c===undefined)throw Error('재질 '+name)
    if(level&&pi===0&&(name==='trim'||name==='metal')){                  // 중간·멀리 모형의 등은 색과 자리로 가림(runtime.js wire 와 같은 잣대)
     const X=Math.abs(x),R=r/255,G=h/255,B=b/255
     if(!(X<fit.width*.168||y<.25*fit.height||y>.89*fit.height)){
      if(z>fit.length*.345&&B>.36&&G>.35&&B>R*.9&&y>.31*fit.height)c=5
      if(z<-fit.length*.337&&R>.13&&R>G*2.4&&R>B*1.68)c=6}}
    if(level&&name==='trim'&&GLASS.has(r+','+h+','+b))c=1
    if(level&&name==='trim'&&c===2&&pi>0&&pi<5&&r<6)c=4
    if(level&&name==='trim'&&c===2&&(r>100||r>44&&level===2&&pi>0&&pi<5)&&Math.max(r,h,b)-Math.min(r,h,b)<40)c=3
    q.P.push(x,y,z);const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;q.N.push(N[i*3]/l,N[i*3+1]/l,N[i*3+2]/l);q.K.push(color(c,r,h,b))
   }
   for(const i of I)q.I.push(base+i)
  }}
 return parts}
const area=(P,a,b,c)=>{const e=[0,1,2].map(i=>P[b*3+i]-P[a*3+i]),f=[0,1,2].map(i=>P[c*3+i]-P[a*3+i]);return Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0])/2}
// tiny: 몸통 한 덩어리 + 바퀴도 몸통에 붙임. 색 경계가 남게 색을 함께 재며 줄임
function tiny(parts,goal){
 const q={P:[],N:[],K:[],I:[]}
 parts.forEach((p,i)=>{const b=q.P.length/3;q.P.push(...p.P);q.N.push(...p.N);q.K.push(...p.K)
  if(i<1||i>4){q.I.push(...p.I.map(v=>v+b));return}
  // 바퀴는 여덟모 원판 하나로(바깥쪽만)
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<p.P.length;k+=3){x0=Math.min(x0,p.P[k]);x1=Math.max(x1,p.P[k]);y0=Math.min(y0,p.P[k+1]);y1=Math.max(y1,p.P[k+1]);z0=Math.min(z0,p.P[k+2]);z1=Math.max(z1,p.P[k+2])}
  const s=(x0+x1)>0?1:-1,x=s>0?x1:x0,cy=(y0+y1)/2,cz=(z0+z1)/2,R=(y1-y0)/2,rub=color(4,2,2,2),rim=color(3,87,98,114)
  for(const [rr,col,xx]of [[R,rub,x],[R*.6,rim,x+s*.004]]){const o=q.P.length/3;for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4;q.P.push(xx,cy+rr*Math.sin(a),cz+rr*Math.cos(a));q.N.push(s,0,0);q.K.push(col)}q.fix??=[];for(let k=1;k<7;k++)q.fix.push(o,o+k,o+k+1)}
 })
 const n=q.P.length/3,P=new Float32Array(q.P),A=new Float32Array(n*4)
 for(let i=0;i<n;i++){const c=pal[q.K[i]],m=c[0]===0?.55:c[0]===1?.02:Math.sqrt((c[1]+c[2]+c[3])/765);A.set([m,c[0]===0?1:0,c[0]===6?1:c[0]===5?-1:0,q.N[i*3+1]*.3],i*4)}
 // 안 보이는 면(바닥 쪽, 실내) 버리기: 여섯 방향 위쪽에서 본 깊이 그림에 안 걸리는 세모
 const keep=visible(P,new Uint32Array(q.I)),I0=new Uint32Array(q.I.filter((_,i)=>keep[Math.floor(i/3)]))
 // 같은 자리 점을 이어 붙임(색·법선이 달라도)
 const [I]=SI.simplifyWithAttributes(I0,P,3,A,4,[.7,1.1,.9,.35],null,(goal-(q.fix.length/3))*3,1,['Permissive','Prune'])
 q.I=[...I,...q.fix];q.vis=I0.length/3;return compact(q)}
function merge(parts){const q={P:[],N:[],K:[],I:[]};for(const p of parts){const b=q.P.length/3;for(const k of ['P','N','K'])for(const v of p[k])q[k].push(v);for(const v of p.I)q.I.push(v+b)}return compact(q)}
function visible(P,I){
 const W=360,dirs=[];for(const e of [25,50,80])for(let a=0;a<360;a+=45)dirs.push([Math.cos(e*Math.PI/180)*Math.sin(a*Math.PI/180),Math.sin(e*Math.PI/180),Math.cos(e*Math.PI/180)*Math.cos(a*Math.PI/180)])
 const n=I.length/3,hit=new Uint32Array(n)
 for(const d of dirs){
  const u=[d[2],0,-d[0]],l=Math.hypot(...u);u[0]/=l;u[2]/=l;const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],S=W/6.2,Z=new Float32Array(W*W).fill(-1e9),id=new Int32Array(W*W).fill(-1)
  const pr=i=>{const x=P[i*3],y=P[i*3+1]-.8,z=P[i*3+2];return [(x*u[0]+z*u[2])*S+W/2,(x*v[0]+y*v[1]+z*v[2])*S+W/2,x*d[0]+y*d[1]+z*d[2]]}
  for(let t=0;t<n;t++){const a=pr(I[t*3]),b=pr(I[t*3+1]),c=pr(I[t*3+2]),D=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(D)<1e-6)continue
   for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(W-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));x++){
    const X=x+.5-a[0],Y=y+.5-a[1],s=(X*(c[1]-a[1])-Y*(c[0]-a[0]))/D,t2=((b[0]-a[0])*Y-(b[1]-a[1])*X)/D;if(s<-.01||t2<-.01||s+t2>1.01)continue
    const z=a[2]+(b[2]-a[2])*s+(c[2]-a[2])*t2,k=y*W+x;if(z>Z[k]){Z[k]=z;id[k]=t}}}
  for(const t of id)if(t>=0)hit[t]++}
 return hit.map(v=>v>2)}
function compact(q){const m=new Map(),r={P:[],N:[],K:[],I:[]};for(const i of q.I){let k=m.get(i);if(k===undefined){k=m.size;m.set(i,k);r.P.push(...q.P.slice(i*3,i*3+3));r.N.push(...q.N.slice(i*3,i*3+3));r.K.push(q.K[i])}r.I.push(k)}r.vis=q.vis;return r}
// 꼭짓점 두 낱말로 눌러 담고 같은 것 합치기
function pack(q){
 const out=[],at=new Map(),I=[];const cl=(v,m)=>Math.max(0,Math.min(m,Math.round(v)))
 for(let t=0;t<q.I.length;t+=3){const T=[]
  for(let e=0;e<3;e++){const i=q.I[t+e],x=cl((q.P[i*3]+1.25)/2.5*4095,4095),y=cl((q.P[i*3+1]+.05)/2.05*4095,4095),z=cl((q.P[i*3+2]+2.75)/5.5*8191,8191)
   let [nx,ny,nz]=q.N.slice(i*3,i*3+3),l=Math.abs(nx)+Math.abs(ny)+Math.abs(nz)||1,u=nx/l,v=nz/l;if(ny<0){const a=(1-Math.abs(v))*(u<0?-1:1),b=(1-Math.abs(u))*(v<0?-1:1);u=a;v=b}
   const a=(x|y<<12|q.K[i]<<24)>>>0,b=(z|cl((u+1)*127.5,255)<<13|cl((v+1)*127.5,255)<<21)>>>0,k=a+'_'+b;let j=at.get(k);if(j===undefined){j=out.length/2;out.push(a,b);at.set(k,j)}T.push(j)}
  if(T[0]!==T[1]&&T[1]!==T[2]&&T[0]!==T[2])I.push(...T)}
 // 순서를 다듬어(꼭짓점 재사용 순) 더 작게 눌리게
 const [re,un]=EN.reorderMesh(new Uint32Array(I),true,true),V=new Uint32Array(un*2);for(let i=0;i<out.length/2;i++)if(re[i]!==0xffffffff){V[re[i]*2]=out[i*2];V[re[i]*2+1]=out[i*2+1]}
 const J=new Uint32Array(I);  // reorderMesh 는 J 를 제자리에서 바꾸지 않을 수 있어 다시 매김
 return {V,I:ordered(I,re)}}
const ordered=(I,re)=>I.map(i=>re[i])
class Bytes{constructor(){this.a=[]}put(b){this.a.push(Buffer.from(b.buffer,b.byteOffset,b.byteLength))}end(){return Buffer.concat(this.a)}}
function stream(list){ // 각 덩이: 꼭짓점 바이트를 자리별로 갈라 앞 값과의 차, 번호는 차이 지그재그
 const head=[],B=new Bytes();for(const m of list){const n=m.V.length/2,by=new Uint8Array(n*8),src=new Uint8Array(m.V.buffer);for(let k=0;k<8;k++){let p=0;for(let i=0;i<n;i++){const v=src[i*8+k];by[k*n+i]=v-p;p=v}}
  const d=new Uint8Array(m.I.length*2);let p=0;m.I.forEach((v,i)=>{const e=v-p;p=v;const z=(e<<1)^(e>>31);d[i]=z&255;d[m.I.length+i]=z>>8&255});B.put(by);B.put(d);head.push([n,m.I.length])}
 return {head,data:B.end()}}
function save(name,head,data){const j=Buffer.from(JSON.stringify(head)),h=Buffer.alloc(4);h.writeUInt32LE(j.length);const z=zlib.gzipSync(Buffer.concat([h,j,data]),{level:9});fs.writeFileSync(path.join(OUT,name),z);return z.length}
const cars=[],all={0:[],1:[],2:[],3:[]},GOAL=+(process.env.TINY||380)
for(const c of cat){
 const fit=JSON.parse(fs.readFileSync(`${SRC}/${c.key}/fit.json`)),rd=(l,n)=>read(`${SRC}/${c.key}/models/${c.key}_${l}.glb`,fit,n)
 const far=rd('far',2),mid=rd('mid',1),near=rd('near',0)
 // 아주 먼 단계: models/<차>_tiny.glb 가 있으면 그것을, 없으면 far 를 줄여 만듦
 const tn=fs.existsSync(`${SRC}/${c.key}/models/${c.key}_tiny.glb`)?merge(rd('tiny',2)):tiny(far,GOAL)
 const hinge=(()=>{const b=fs.readFileSync(`${SRC}/${c.key}/models/${c.key}_near.glb`),jl=b.readUInt32LE(12),n=JSON.parse(b.subarray(20,20+jl)).nodes.find(n=>/^(Trunk|Tailgate|Hatch)/.test(n.name));return n&&[...n.translation,(fit.trunk?.degrees??75)*Math.PI/180]})()
 const w=[1,2,3,4].map(i=>{const g=JSON.parse((()=>{const b=fs.readFileSync(`${SRC}/${c.key}/models/${c.key}_near.glb`),jl=b.readUInt32LE(12);return b.subarray(20,20+jl)})()).nodes.find(n=>n.name===PARTS[i]).translation;return g}),
  d=[5,6,7,8].map(i=>{const b=fs.readFileSync(`${SRC}/${c.key}/models/${c.key}_near.glb`),jl=b.readUInt32LE(12);return JSON.parse(b.subarray(20,20+jl)).nodes.find(n=>n.name===PARTS[i])?.translation||[0,0,0]})
 const lv=[near,mid,far,[tn]].map((ps,l)=>ps.map((q,i)=>q.I.length?{part:i,...pack(q)}:null).filter(Boolean))
 lv.forEach((ps,l)=>all[l].push(ps))
 cars.push({key:c.key,name:c.name,kind:c.kind,size:[fit.width,fit.height,fit.length],wheel:w,door:d,fd:fit.frontDoor,rd:fit.rearDoor,rz:fit.rearZ,fz:fit.frontZ,radius:fit.radius,paints:c.paints,tris:lv.map(ps=>ps.reduce((s,q)=>s+q.I.length/3,0)),trunk:hinge||0,load:fit.anchors?.trunk_load||0,step:fit.anchors?.trunk_step||0,doors:mid.slice(5,9).some(q=>q.I.length)?1:0,slide:fit.key==='carnival'?3:fit.key==='ray'?1:0})
 console.log(c.key,'near/mid/far/tiny',cars.at(-1).tris.join('/'),'보이는 far',tn.vis,'색',pal.length)
}
const lay=l=>all[l].map(ps=>ps.map(q=>q.part)),flat=l=>all[l].flat()
const b2=stream(flat(2)),b3=stream(flat(3)),b1=stream(flat(1)),KB=n=>(n/1024).toFixed(0)+' KB'
let sum=save('base.bin',{pal,cars,far:lay(2),tiny:lay(3),farN:b2.head,tinyN:b3.head},Buffer.concat([b2.data,b3.data]));console.log('base.bin',KB(sum))
let s=save('mid.bin',{mid:lay(1),midN:b1.head},b1.data);console.log('mid.bin',KB(s));let t=0
all[0].forEach((ps,i)=>{const q=stream(ps),z=save('near-'+cars[i].key+'.bin',{near:ps.map(p=>p.part),nearN:q.head},q.data);t+=z});console.log('near 25종 합',KB(t),'한 종 평균',KB(t/25),'색 오차',worst.toFixed(1))
