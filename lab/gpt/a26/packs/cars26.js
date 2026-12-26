/* 12/26 차 26: 챗GPT 차 25종(lab/gpt/cars25)을 폰에 가볍게. 주소에 ?people=1 또는 ?cars=1 일 때만 받음.
   묶음 만들기 tools/cars26/make.mjs(모형) · drive.mjs(듀투 움직임 계산). 그리기는 화면마다 차 1번 + 바닥 그림자 1번.
   꼭짓점을 그림(텍스처)에 담아 두고 세모 32개 조각을 여러 번 찍어, 차종이 달라도 한 번에 그림. */
window.Cars26=(()=>{
const V='3',TW=2048,TRI=32,CORN=TRI*3,MAXCAR=512,NF=20
const on=/[?&](people|cars)=1(&|$)/.test(location.search),move=/[?&]carmove=1(&|$)/.test(location.search)
const {sin,cos,abs,min,max,floor,ceil,PI,hypot}=Math
// 차종 → 듀투의 크기 네 가지. -1 = 그 크기보다 커서 세워 두기만 함
const KIND={morning:0,spark:0,ray:0,tivoli:1,seltos:1,bmw3:1,avante:2,w205:2,a4:2,k5:2,sonata:2,sm6:2,malibu:2,w213:2,bmw5:2,a6:2,tucson:3,qm6:3,ev6:3,sorento:-1,santafe:-1,palisade:-1,carnival:-1,rexton:-1,grandeur:-1}
const SHARE={avante:9,grandeur:9,palisade:5,sorento:9,santafe:7,tucson:6,carnival:8,k5:6,sonata:7,seltos:5,sm6:2,qm6:3,tivoli:3,rexton:2,malibu:2,w205:2.5,w213:4,bmw3:2.5,bmw5:4,a4:1.5,a6:2.5,morning:2,spark:1.5,ray:2.5}
let head=null,tex={},lay=[],loading=null,carsOf={}
const gz=async n=>{const r=await fetch('packs/cars26/'+n+'.bin?v='+V);if(!r.ok)throw Error('차 자료 '+n);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
// 묶음 풀기: 자리별 차이값 → 꼭짓점 낱말 두 개 → 세모 조각(빈 자리는 0 = 넓이 없는 세모)
function decode(buf,at,parts,counts,start){
 let total=0;for(const [,i]of counts)total+=ceil(i/CORN)
 const rows=ceil(total*CORN/TW),out=new Uint32Array(rows*TW*2),list=[];let k=0,meshlet=0
 for(const ps of parts){const mine=[]
  for(const part of ps){const [n,ni]=counts[k++],v=new Uint8Array(n*8)
   for(let b=0;b<8;b++){let p=0;for(let i=0;i<n;i++){p=p+buf[at+b*n+i]&255;v[i*8+b]=p}}
   at+=n*8;const w=new Uint32Array(v.buffer);let p=0,o=meshlet*CORN*2
   for(let i=0;i<ni;i++){const z=buf[at+i]|buf[at+ni+i]<<8;p+=(z>>>1)^-(z&1);out[o++]=w[p*2];out[o++]=w[p*2+1]}
   at+=ni*2;const m=ceil(ni/CORN);for(let i=0;i<m;i++)mine.push(meshlet+i,part);meshlet+=m}
  list.push(mine)}
 return {out,rows,list,at}
}
function open(b){const d=new DataView(b),n=d.getUint32(0,true);return {h:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b:new Uint8Array(b,4+n)}}
function sheet(q){const t=new THREE.DataTexture(q.out,TW,q.rows,THREE.RGIntegerFormat,THREE.UnsignedIntType);t.internalFormat='RG32UI';t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.unpackAlignment=4;t.needsUpdate=true;return t}
const data=(a,w,h)=>{const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.FloatType);t.internalFormat='RGBA32F';t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
let uni=null
async function base(){
 const [b,m]=await Promise.all([gz('base'),gz('mid')]),q=open(b),w=open(m);head=q.h
 const far=decode(q.b,0,head.far,head.farN),tiny=decode(q.b,far.at,head.tiny,head.tinyN),mid=decode(w.b,0,w.h.mid,w.h.midN)
 lay=[head.cars.map(()=>null),mid.list,far.list,tiny.list]
 const pal=new Float32Array(256*4);head.pal.forEach(([c,r,g,b],i)=>pal.set([r/255,g/255,b/255,c],i*4))
 // 차종 표 9칸: 바퀴 축 넷 · 문 축 넷(w = 다 열린 각, 미닫이는 음수) · 트렁크 축(w = 다 열린 각)
 const ty=new Float32Array(25*9*4);head.cars.forEach((c,i)=>{for(let k=0;k<4;k++){ty.set([...c.wheel[k],0],(i*9+k)*4);const rear=k>1,sl=rear&&(c.slide===3||c.slide===1&&k===3);ty.set([...c.door[k],sl?-1:(rear?c.rd:c.fd)*PI/180],(i*9+4+k)*4)}
  if(c.trunk)ty.set(c.trunk,(i*9+8)*4)
  // 화면 도장색: cars25/runtime.js 가 쓰는 값과 같게
  const fix=({avante:{PM2:'596b92'},grandeur:{NGM:'887e78'},palisade:{R8N:'063a31'},santafe:{ZGE:'875849'},seltos:{PLU:'508796'},tivoli:{ADE:'8e8d98'},morning:{KCS:'c6c3c1'},ev6:{CR5:'920918'},bmw3:{A89:'09375d'},a4:{LY8S:'664e43'},a6:{LY1P:'857873'},w205:{197:'08090b'},w213:{775:'929aa8'}})[c.key]||{}
  c.rgb=c.paints.map(p=>{const h=parseInt(fix[p[1]]||p[2].slice(1),16);return [lin(h>>16),lin(h>>8&255),lin(h&255)]})
  // 색 갈래: 흰 · 회색은색 · 검정(어두운 회색 포함) · 색깔
  c.cat=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=max(...q),d=v-min(...q);c.cat[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)})
  c.tri=c.tris;carsOf[c.key]=i})
 uni={m1:{value:sheet(mid)},m2:{value:sheet(far)},m3:{value:sheet(tiny)},m0:{value:null},pal:{value:data(pal,256,1)},types:{value:data(ty,9,25)}}
 uni.m0.value=uni.m3.value
}
const load=()=>loading??=base().catch(e=>{loading=null;throw e})
// ── 바로 앞 차(정밀 모형)는 필요할 때 한 종씩. 세 종까지 들고 있음 ──
const nearBin=new Map(),nearWait=new Set();let nearKeys=[]
function wantNear(i,done){const key=head.cars[i].key;if(nearBin.has(i)||nearWait.has(i))return;nearWait.add(i)
 gz('near-'+key).then(b=>{nearWait.delete(i);nearBin.set(i,open(b));nearKeys.push(i);if(nearKeys.length>3)nearBin.delete(nearKeys.shift())
  // 들고 있는 종을 한 장으로 다시 모음
  let rows=0;const qs=nearKeys.map(k=>{const o=nearBin.get(k),q=decode(o.b,0,[o.h.near],o.h.nearN);q.k=k;q.r0=rows;rows+=q.rows;return q}),out=new Uint32Array(rows*TW*2);lay[0].fill(null)
  // 조각 번호는 줄 경계와 무관하게 셈: 시작 꼭짓점 = 번호*96 이라 줄 수를 96으로 맞춰 띄움
  let m0=0,all=[];for(const q of qs){const n=q.list[0].length/2;all.push([q,m0]);m0+=n}
  const o2=new Uint32Array(ceil(m0*CORN/TW)*TW*2);for(const [q,m]of all){o2.set(q.out.subarray(0,q.list[0].length/2*CORN*2),m*CORN*2);lay[0][q.k]=q.list[0].map((v,j)=>j%2?v:v+m)}
  const old=uni.m0.value;uni.m0.value=sheet({out:o2,rows:o2.length/TW/2});if(old!==uni.m3.value)old.dispose();done()}).catch(e=>{nearWait.delete(i);console.warn('[cars26]',e.message)})}

const VS=`
precision highp int;
uniform highp usampler2D m0,m1,m2,m3;uniform highp sampler2D pal,types,cars;
attribute vec4 bit;                       // 조각 번호, 차 번호, 부위, 단계
varying vec3 wP,wN,oP;varying vec4 tint;flat varying vec4 kind;flat varying vec4 lamp;
vec3 turnY(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 turnX(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
void main(){
 int k=int(bit.x)*${CORN}+gl_VertexID;ivec2 at=ivec2(k%${TW},k/${TW});int lv=int(bit.w),ci=int(bit.y),part=int(bit.z);
 uvec2 w=lv==0?texelFetch(m0,at,0).rg:lv==1?texelFetch(m1,at,0).rg:lv==2?texelFetch(m2,at,0).rg:texelFetch(m3,at,0).rg;
 vec4 A=texelFetch(cars,ivec2(0,ci),0),B=texelFetch(cars,ivec2(1,ci),0),C=texelFetch(cars,ivec2(2,ci),0),D=texelFetch(cars,ivec2(3,ci),0),E=texelFetch(cars,ivec2(4,ci),0);
 vec3 p=vec3(float(w.x&4095u)/4095.*2.5-1.25,float(w.x>>12&4095u)/4095.*2.05-.05,float(w.y&8191u)/8191.*5.5-2.75);
 vec2 o=vec2(float(w.y>>13&255u),float(w.y>>21&255u))/127.5-1.;
 vec3 n=vec3(o.x,1.-abs(o.x)-abs(o.y),o.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);n=normalize(n);
 int ty=int(B.w);oP=p;
 if(part>0&&part<5){vec3 h=texelFetch(types,ivec2(part-1,ty),0).xyz;p-=h;p=turnX(p,B.z);n=turnX(n,B.z);if(part<3){p=turnY(p,B.y);n=turnY(n,B.y);}p+=h;}
 else if(part==9){vec4 h=texelFetch(types,ivec2(8,ty),0);float q=-E.x*h.w;p=turnX(p-h.xyz,q)+h.xyz;n=turnX(n,q);}
 else if(part>4){vec4 h=texelFetch(types,ivec2(part-1,ty),0);float q=D[part-5];if(q>.001){float s=h.x>0.?1.:-1.;
  if(h.w<0.){p.x+=s*.09*min(1.,q*6.);p.z-=.72*q;}else{p-=h.xyz;p=turnY(p,-s*q);n=turnY(n,-s*q);p+=h.xyz;}}}
 p=turnY(turnX(p,B.x),A.w);n=turnY(turnX(n,B.x),A.w);
 wP=p+A.xyz;wN=n;tint=texelFetch(pal,ivec2(int(w.x>>24),0),0);kind=vec4(tint.a,E.y,E.z,sign(oP.x));
 if(tint.a<.5)tint.rgb=C.rgb;lamp=vec4(C.w,E.x,ci,0.);
 if(k<0||w==uvec2(0u))gl_Position=vec4(0.,0.,2.,1.);else gl_Position=projectionMatrix*viewMatrix*vec4(wP,1.);
}`
// 빛: 지하는 천장 등줄이 차에 비침(overhead), 밖은 하늘이 비침
const FS=`
uniform sampler2D overhead;uniform vec4 room;uniform float outside,day;uniform vec3 sunD,sunC,skyC,gndC;
varying vec3 wP,wN,oP;varying vec4 tint;flat varying vec4 kind;flat varying vec4 lamp;
void main(){
 vec3 N=normalize(wN),V=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);if(dot(N,V)<0.)N=-N;
 float cls=kind.x,nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,5.);
 vec3 R=reflect(-V,N),L=normalize(sunD);
 float sun=max(dot(N,L),0.),rim=max(dot(N,normalize(vec3(-6.,3.,4.))),0.);
 vec3 light=mix(gndC,skyC,N.y*.5+.5)+sun*sunC+rim*.19*vec3(.51,.74,1.)*day;
 vec3 env;
 if(outside<.5){
  vec2 hit=wP.xz+R.xz*((3.98-wP.y)/max(.12,R.y)),uv=(hit-room.xy)/room.zw;
  float led=texture2D(overhead,vec2(uv.x,1.-uv.y)).r*smoothstep(.08,.32,R.y);
  env=mix(vec3(.10,.115,.13),vec3(.20,.225,.25),smoothstep(-.25,.02,R.y))+vec3(.34,.38,.42)*smoothstep(-.02,.10,R.y)*(1.-smoothstep(.16,.62,R.y))+vec3(.72,.82,.92)*.8*led;
 }else{env=mix(vec3(.16,.17,.17),mix(vec3(.62,.68,.74),vec3(.30,.47,.72),smoothstep(0.,.9,R.y)),smoothstep(-.12,.10,R.y))*day;}
 float low=.52+.48*smoothstep(.10,.62,oP.y);
 vec3 c=tint.rgb,o;
 if(cls<.5){float fl=pow(max(dot(R,L),0.),18.);
  o=c*light*low+env*(.085+.62*fr+.16*(1.-nv))*low+c*fl*.22;}
 else if(cls<1.5)o=c*.35*light+env*(.10+.85*fr)+vec3(.006,.009,.012);
 else if(cls<2.5)o=c*light*low+env*(.015+.10*fr);
 else if(cls<3.5)o=c*light*.52+env*(.30+.5*fr)*(.3+c);
 else if(cls<4.5)o=vec3(.010,.011,.013)*(.6+light)+env*.012;
 else if(cls<5.5)o=c*light*.55+env*.35+vec3(.05);
 else if(cls<6.5)o=c*light*.8+vec3(.03,0.,0.)+env*.12;
 else o=c*light*.75+env*.2;
 // 등: lamp.x 비트 1 앞등 2 뒷등(켜짐) 4 브레이크 8 후진 16 왼쪽 32 오른쪽
 float f=lamp.x;
 if(f>.5&&cls>4.5){int b=int(f+.5);bool blinkL=(b&16)!=0,blinkR=(b&32)!=0;float side=oP.x,edge=step(.52,abs(oP.x));
  if(cls<5.5&&(b&1)!=0)o=max(o,vec3(.96,.97,1.));
  if(cls>5.5&&cls<6.5){if((b&4)!=0)o=vec3(1.,.05,.03);else if((b&2)!=0)o=max(o,vec3(.55,.012,.01));if((b&8)!=0&&abs(oP.x)<.62)o=mix(o,vec3(.95,.96,1.),.55);}
  if(cls>7.5&&(b&8)!=0)o=vec3(.95,.97,1.);
  if((cls>6.5&&cls<7.5||(cls>4.5&&cls<6.5&&edge>.5&&abs(oP.x)>.66))&&(side>0.?blinkL:blinkR))o=vec3(1.,.42,.03);}
 gl_FragColor=vec4(1.-exp(-1.22*max(o,0.)),1.);
 #include <encodings_fragment>
}`
// 바닥 그림자: 차 밑은 진하고 둘레로 부드럽게
const SV=`attribute float idx;uniform highp sampler2D cars;varying vec2 q;flat varying vec2 half26;
void main(){int i=int(idx);vec4 A=texelFetch(cars,ivec2(0,i),0),E=texelFetch(cars,ivec2(4,i),0);half26=vec2(E.y,E.z)*.5;q=position.xy*(half26+.62);
 float s=sin(A.w),c=cos(A.w);gl_Position=projectionMatrix*viewMatrix*vec4(A.x+q.x*c+q.y*s,A.y+.024,A.z+q.y*c-q.x*s,1.);}`
const SF=`varying vec2 q;flat varying vec2 half26;uniform float outside;
void main(){vec2 d=abs(q)-half26+.34;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.34;float a=(1.-smoothstep(-.34,.52,e));gl_FragColor=vec4(.012,.015,.020,a*a*.86);}`

// ── 한 화면(층 하나 또는 바깥)의 차 그리기 ──
function stage({S,D,outside=false,overhead=null,room=[0,0,1,1],budget=112000}){
 const rec=new Float32Array(MAXCAR*5*4),carT=data(rec,5,MAXCAR),cars=new Map(),free=[];for(let i=MAXCAR-1;i>=0;i--)free.push(i)
 const own={cars:{value:carT},overhead:{value:overhead},room:{value:new THREE.Vector4(...room)},outside:{value:outside?1:0},day:{value:1},sunD:{value:new THREE.Vector3(5,8.2,-4)},sunC:{value:new THREE.Vector3(.954,.80,.61)},skyC:{value:new THREE.Vector3(.507,.524,.56)},gndC:{value:new THREE.Vector3(.14,.165,.213)}}
 const mat=new THREE.ShaderMaterial({name:'cars26',uniforms:{...uni,...own},vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide})
 const matS=new THREE.ShaderMaterial({name:'cars26.shadow',uniforms:{cars:own.cars,outside:own.outside},vertexShader:SV,fragmentShader:SF,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 function layer(scene,name,cap){
  const g=new THREE.InstancedBufferGeometry(),bit=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(CORN*3),3));g.setAttribute('bit',bit);g.instanceCount=0
  const m=new THREE.Mesh(g,mat);m.name=name;m.frustumCulled=false;m.raycast=()=>{};m.visible=false
  const h=new THREE.InstancedBufferGeometry(),idx=new THREE.InstancedBufferAttribute(new Float32Array(MAXCAR),1).setUsage(THREE.DynamicDrawUsage)
  h.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));h.setIndex([0,1,2,0,2,3]);h.setAttribute('idx',idx);h.instanceCount=0
  const s=new THREE.Mesh(h,matS);s.name=name+'.shadow';s.frustumCulled=false;s.raycast=()=>{};s.visible=false;s.renderOrder=-5;scene.add(s,m)
  return {m,s,bit,idx,cap,n:0,k:0,tri:0}}
 const still=layer(S,'cars26.still',9000),live=D===S?still:layer(D,'cars26.live',5000)
 const box=new THREE.Sphere(new THREE.Vector3(),2.9),stats={cars:0,tri:0,draws:0,level:3};let lvl=3,view={size:0,fr:null}
 function write(c){const o=c.slot*20,t=head.cars[c.type],rgb=t.rgb[c.paint];rec.set([c.x,c.y,c.z,c.yaw,c.pitch,c.steer,c.roll,c.type,rgb[0],rgb[1],rgb[2],c.lamp,...c.doors,c.trunk,t.size[0],t.size[2],0],o);carT.needsUpdate=true}
 const put=(q,c,l)=>{const a=lay[l][c.type]||lay[l=1][c.type],b=q.bit.array;for(let i=0;i<a.length&&q.n<q.cap;i+=2){const o=q.n++*4;b[o]=a[i];b[o+1]=c.slot;b[o+2]=a[i+1];b[o+3]=l}q.tri+=head.cars[c.type].tris[l];c.lod=l;q.idx.array[q.k++]=c.slot}
 function flush(q){q.m.geometry.instanceCount=q.n;q.s.geometry.instanceCount=q.k;q.m.visible=q.s.visible=q.n>0;if(q.n){q.bit.updateRange.count=q.n*4;q.bit.needsUpdate=true;q.idx.updateRange.count=q.k;q.idx.needsUpdate=true}}
 const seen=c=>c.show&&(!view.fr||view.fr.intersectsSphere((box.center.set(c.x,c.y+.8,c.z),box)))
 // 화면에 든 차 수와 보는 폭으로 단계 하나를 고름. 바꾸는 선에 15% 여유를 두어 왔다 갔다 하지 않음
 const AVG=[0,7100,2080,380]
 function pick(n,size){for(const l of [1,2]){const cap=[0,30,115][l]*(lvl<=l?1.12:1);if(size<=cap&&(l===1||n*AVG[l]<=budget*(lvl<=l?1:1/1.15)))return l}return 3}
 let midSet=new Set()
 function select(size,fr,only){ // only='live' 면 움직이는 차만 다시
  view={size,fr};const all=[...cars.values()].filter(seen);if(only!=='live'){lvl=pick(all.length,size)
   // 가까이 볼 때: 화면 가운데에서 가까운 차부터 중간 모형을 예산만큼. 이미 중간이던 차는 조금 우대해 왔다 갔다 하지 않음
   const next=new Set();if(lvl===1){const c0=fr.center26,far=c=>hypot(c.x-c0.x,c.z-c0.z)*(midSet.has(c.id)?.85:1);let left=budget-all.length*AVG[2];for(const c of all.slice().sort((a,b)=>far(a)-far(b))){left-=AVG[1]-AVG[2];if(left<0)break;next.add(c.id)}}midSet=next}
  else if(lvl===1)for(const c of all)if(c.live&&!midSet.has(c.id)&&midSet.size<15)midSet.add(c.id)
  // 바로 앞 한 대만 정밀 모형
  const c0=fr.center26,front=lvl===1&&size<10.5&&all.length*AVG[1]<budget*.55?all.slice().sort((a,b)=>hypot(a.x-c0.x,a.z-c0.z)-hypot(b.x-c0.x,b.z-c0.z)).slice(0,1):[]
  for(const c of front)wantNear(c.type,()=>api.dirty())
  const L=c=>front.includes(c)&&lay[0][c.type]?0:lvl===1&&!midSet.has(c.id)?2:lvl
  if(only!=='live'){still.n=still.k=still.tri=0;for(const c of all)if(!c.live)put(still,c,L(c));if(live!==still)flush(still)}
  if(live!==still){live.n=live.k=live.tri=0}for(const c of all)if(c.live&&(live!==still||only!=='live'))put(live,c,L(c));flush(live)
  stats.cars=all.length;stats.tri=still.tri+(live===still?0:live.tri);stats.draws=(still.n?2:0)+(live!==still&&live.n?2:0);stats.level=lvl;return stats}
 const api={cars,stats,own,mat,dirty(){},select,write,still,live,
  add(c){const slot=free.pop();if(slot===undefined)return null;Object.assign(c,{slot,show:true,pitch:c.pitch||0,steer:c.steer||0,roll:c.roll||0,lamp:c.lamp||0,doors:c.doors||[0,0,0,0],trunk:0,y:c.y||0});cars.set(c.id,c);write(c);return c},
  remove(id){const c=cars.get(id);if(c){free.push(c.slot);cars.delete(id)}},
  dispose(){for(const q of new Set([still,live]))for(const m of [q.m,q.s]){m.removeFromParent();m.geometry.dispose()}mat.dispose();matS.dispose();carT.dispose();cars.clear()}}
 return api}

// ── 움직임 계산은 따로 도는 일꾼(Worker)에서. 듀투 부품을 고치지 않고 불러 씀 ──
function brain(){
 let S,PK,D,fi=1,types,R,rate=290,KIND,SHARE,names
 const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const of=(list)=>{let s=0;for(const k of list)s+=SHARE[k]??1;let r=R()*s;for(const k of list){r-=SHARE[k]??1;if(r<0)return k}return list[0]}
 // 흰 35 · 회색은색 30 · 검정 25 · 색깔 10 이 되게: 지금 가장 모자란 갈래에서 고름(조금 섞어서)
 const WANT=[35,30,25,10],have=[1,1,1,1]
 function paint(t){const c=types[t].cat,n=have.reduce((a,b)=>a+b);let b=-1,bs=-1e9;c.forEach((q,k)=>{if(!q.length)return;const s=WANT[k]/100-have[k]/n+(R()-.5)*.06;if(s>bs){bs=s;b=k}});have[b]++;return c[b][Math.floor(R()*c[b].length)]}
 const look=(key)=>{const type=types.findIndex(t=>t.key===key);return {type,paint:paint(type)}}
 function dress(c){const st=c.stall;c.look=look(st.t==='전기차'&&c.kind===3?'ev6':of(names.filter(n=>KIND[n]===c.kind&&n!=='ev6')))}
 // 손님 차 한 대: 차종을 먼저 고르고 거기에 맞는 칸을 찾게 함(전기차 칸은 EV6만)
 let due=0
 function guest(dt){due+=dt*rate/3600;while(due>0){due-=-Math.log(1-R());const r=R(),need=r<.035?'장애인':r<.06?'임산부':r<.12?'전기차':r<.13?'VIP':'x'
  const k=need==='전기차'?'ev6':of(names.filter(n=>KIND[n]>=0&&n!=='ev6')),c=S.arrive({kind:KIND[k],need});if(c)c.look=look(k)}}
 // 실제 크기 네모가 기둥이나 충전기 기둥에 닿는가
 function clash(f,st,x,z,yaw,size){const s=Math.sin(yaw),c=Math.cos(yaw),l=size[2]/2+.03,w=size[0]/2+.03,hit=(px,pz,r)=>{const dx=px-x,dz=pz-z;return Math.hypot(Math.max(0,Math.abs(dx*s+dz*c)-l),Math.max(0,Math.abs(dx*c-dz*s)-w))<r}
  for(const o of f.d.cols){const cx=(o[0]+o[2])/2,cz=(o[1]+o[3])/2;if(Math.abs(cx-x)>4||Math.abs(cz-z)>4)continue;for(let u=0;u<=4;u++)for(let v=0;v<=4;v++)if(hit(o[0]+(o[2]-o[0])*u/4,o[1]+(o[3]-o[1])*v/4,.001))return true}
  if(st.t==='전기차')for(const g of [-.5,.5])if(hit(st.x-st.fx*(st.d/2-.42)+st.sx*g,st.z-st.fz*(st.d/2-.42)+st.sz*g,.055))return true
  return false}
 function seed(fill){let id=500000,pid=9000000
  for(const f of S.floors)if(f.fi)for(const st of f.stalls){
   const p=st.t==='장애인'?.38:st.t==='임산부'?.45:st.t==='VIP'?.5:st.t==='전기차'?.62:fill;if(R()>p)continue
   const small=st.t==='경차'||st.w<2.4||st.d<4.9;let got=null
   for(let n=0;n<14&&!got;n++){
    const key=st.t==='전기차'?'ev6':small||n>11?of(['morning','spark','ray']):n>8?of(['tivoli','seltos','bmw3']):of(names.filter(k=>k!=='ev6'&&(KIND[k]!==0||R()<.35))),q=types.find(t=>t.key===key)
    if(q.size[2]>st.d-.12||q.size[0]>st.w-(q.size[0]>1.92?.74:.6))continue
    let kind=KIND[key],ways=kind<0?[]:st.way.filter(w=>w[0]===kind);const park=kind<0||!ways.length,m=park?(R()<.5?1:0):(ways=ways.filter(w=>w[1]===(R()<.5?1:0)).concat(ways))[0][1],way=park?null:ways[0]
    let x,z,yaw;if(!park)[x,z,yaw]=PK.stallPose(st,kind,m,st.lat)
    else{ // 큰 차: 칸 앞줄에서 8 cm 안쪽에 맞춰 곧게
     const o=Math.max(0,st.d/2-.08-q.size[2]/2);yaw=m?Math.atan2(st.fx,st.fz):Math.atan2(-st.fx,-st.fz);x=st.x+st.fx*o+st.sx*st.lat+Math.sin(yaw)*q.rz;z=st.z+st.fz*o+st.sz*st.lat+Math.cos(yaw)*q.rz}
    if(clash(f,st,x-Math.sin(yaw)*q.rz,z-Math.cos(yaw)*q.rz,yaw,q.size))continue
    got={key,kind:park?3:kind,m,way,park,x,z,yaw}}
   if(!got)continue
   const {key,kind,m,way:w,park,x,z,yaw}=got
   const c={id:++id,slot:0,kind,stall:st,mode:m,way:w,n:R()<.2?1:R()<.56?2:R()<.84?3:4,state:'away',path:null,s:0,i:0,v:0,roll:0,dist:0,wait:0,hold:0,doors:[0,0,0,0],trunk:0,people:[],away:0,stay:7200+R()*3600,paint:0,lamp:{},back:park?1e12:R()*9000,look:look(key),fixed:park,pitch:0,k:0,gear:1,x,z,yaw}
   c.y=f.y;c.layer=f.fi;const I=S._;c.slot=I.slots.length;I.slots.push(c);I.parked[c.slot]=1;I.cars.push(c);st.car=c;f.free--
   if(!park)for(let i=0;i<c.n;i++){const p={id:++pid,car:c,seat:i,f:null,home:f,x:c.x,z:c.z,yaw:c.yaw,v:0,pace:1.12+R()*.28,stuck:0,walked:0,todo:[],mk:-1,cw:null,pose:'away',bag:false,inside:false,role:'손님'};c.people.push(p);I.peds.push(p)}
  }}
 // 미리 세워 둔 차가 나갈 때가 되면 나갈 길이 있는지 먼저 봄. 없으면 계속 세워 둠
 function ready(){for(const c of S._.cars)if(c.id>500000&&!c.ok&&c.state==='away'&&c.back<S.time+2){const w=[c.way,...c.stall.way.filter(w=>w!==c.way&&w[0]===c.kind&&w[1]===c.mode)].find(w=>S._.pathOut(c.kind,c.stall,w));if(w){c.way=w;c.ok=true}else{c.back=1e12;c.fixed=true}}}
 const go=dt=>{ready();guest(dt);S.step(dt)}
 const NF=20
 function snap(){const cars=S._.cars,L=[],f=S.floors[fi],occ=new Uint8Array(f.stalls.length)
  for(const c of cars){if(c.x===undefined)continue;if(!c.look)dress(c)
   const ly=c.layer??c.stall.f.fi,rel=c.y-f.y;if(!(ly===fi||ly>=4&&rel>-4.6&&rel<3.06))continue
   const q=types[c.look.type],P=c.path,go=c.state==='in'||c.state==='out',kd=PK.KINDS[c.kind],j=go&&P?Math.min(P.n-1,c.i+12):0,t=go&&P?P.K[j]:0
   const start=c.state==='start',haz=start&&c.until-S.time<4||c.state==='out'&&!c.left&&c.gear<0,lamp=(go||start?3:0)|(go&&c.brake?4:0)|(go&&c.gear<0?8:0)|(haz||go&&t>.05?16:0)|(haz||go&&t<-.05?32:0)
   const busy=go||start||c.state==='settle'||c.state==='unload'||c.state==='return'||c.trunk>0||c.doors.some(v=>v>0)
   // 뒷바퀴 축을 맞춰 세움: 모형 가운데 = 축 + 앞으로 |rz|
   L.push(c.id,c.look.type,c.look.paint,c.x-Math.sin(c.yaw)*q.rz,rel,c.z-Math.cos(c.yaw)*q.rz,c.yaw,c.pitch||0,go?Math.atan((c.k||0)*kd.wb):0,(c.roll||0)*kd.wr/q.radius,...c.doors,c.trunk,lamp,busy?1:0,c.stall.i,c.v||0,0)}
  f.stalls.forEach((s,i)=>{if(s.car&&!['in','out'].includes(s.car.state))occ[i]=1})
  const ps=[];for(const p of S._.peds)if(p.f===f)ps.push(p.id,p.x,p.z,p.yaw,p.v,p.walked,['walk','out','in','pay','load'].indexOf(p.pose),p.bag?1:0)
  const a=new Float64Array(L),b=new Float64Array(ps);postMessage({time:S.time,fi,cars:a,people:b,occ},[a.buffer,b.buffer,occ.buffer])}
 onmessage=({data:m})=>{
  if(m.init){const q=m.init;types=q.types;KIND=q.KIND;SHARE=q.SHARE;names=Object.keys(KIND);PK=new Function(q.src+'\nreturn PARKING')();D=q.data;R=rng(q.seed);fi=q.fi;rate=q.rate;S=PK.create(D,{seed:q.seed,plan:[]});if(q.fill)seed(q.fill);const t=performance.now();while(S.time<q.warm&&performance.now()-t<q.warmMs)go(.5);postMessage({ready:1,time:S.time,stalls:S.floors.map(f=>f.stalls.map(s=>s.id))});snap()}
  if(m.fi!==undefined){fi=m.fi;snap()}
  if(m.step){go(Math.min(m.step,1));snap()}
 }}
let worker=null,sink=null,meta=null,wReady=null
async function mind(fi){
 if(!wReady)wReady=(async()=>{const q=JSON.parse(new TextDecoder().decode(await gz('drive')));
  worker=new Worker(URL.createObjectURL(new Blob(['('+brain+')()'],{type:'text/javascript'})))
  const go=new Promise((ok,no)=>{worker.onerror=e=>{console.error('[cars26] '+e.message);no(Error(e.message))};worker.onmessage=({data:m})=>{if(m.ready){meta=m;ok()}else sink?.(m)}})
  const P=new URLSearchParams(location.search)
  worker.postMessage({init:{KIND,SHARE,src:q.src,data:q.data,seed:+(P.get('carseed')||1226),fi,fill:+(P.get('carfill')||.77),rate:+(P.get('carrate')||290),warm:move?+(P.get('carwarm')||120):0,warmMs:6000,types:head.cars.map(c=>({key:c.key,size:c.size,rz:c.rz,radius:c.radius,cat:c.cat}))}});return go})()
 await wReady}

// ── 지하 주차층에 붙이기(packs/parking.js 의 fleet20 자리) ──
async function mount({LEVEL,S,D,cam,overhead,dirty,guide,target}){
 await load();const fi=['B2','B3','B4','B5'].indexOf(LEVEL),st=stage({S,D,overhead,room:[242.5,-91.9,132.3,162.9]});st.dirty=dirty
 const recs=st.cars;let snapA=null,clock=0,asked=0,waiting=true,fresh=false,occ=null,people=[],lag=0,released=false
 sink=m=>{if(released||m.fi!==fi)return;waiting=false;take(m)}
 function take(m){const A=m.cars,seen=new Set();let bake=false
  for(let i=0;i<A.length;i+=NF){const id=A[i];seen.add(id);let c=recs.get(id);const now={x:A[i+3],y:A[i+4],z:A[i+5],yaw:A[i+6],pitch:A[i+7],steer:A[i+8],roll:A[i+9],doors:[A[i+10],A[i+11],A[i+12],A[i+13]]}
   if(!c){c=st.add({id,type:A[i+1],paint:A[i+2],...now,live:!!A[i+16]});if(!c)continue;c.from=c.to=now;bake=true}
   else{c.from={x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,steer:c.steer,roll:c.roll,doors:c.doors};c.to=now}
   c.trunk=A[i+14];c.lampRaw=A[i+15];c.v=A[i+18];c.stall=A[i+17]
   if(!!A[i+16]!==c.live){c.live=!!A[i+16];if(!c.live){Object.assign(c,now);c.from=c.to=now;c.lamp=0;st.write(c)}bake=true}}
  for(const id of [...recs.keys()])if(!seen.has(id)){if(!recs.get(id).live)bake=true;st.remove(id)}
  people=m.people;if(bake)dirty();occ=m.occ;fresh=true;lag=0}
 await mind(fi);worker.postMessage({fi})
 await new Promise(ok=>{let n=0;const w=()=>{fresh||++n>300?ok():setTimeout(w,20)};w()})
 const mix=(a,b,u)=>a+(b-a)*u,turn=(a,b,u)=>{const d=Math.atan2(sin(b-a),cos(b-a));return a+d*u}
 const fr={center26:target},H=.25;let prevT=null,frustum=null,size=60,doneOcc=null
 const api={sim:null,models:head.cars.map(c=>c.key),occupied:false,vehicles:[],get count(){return recs.size},get people(){return people},stage:st,stats:st.stats,get time(){return clock},
  step(t,show){const dt=prevT===null?0:min(.5,max(0,t-prevT));prevT=t;lag+=dt;clock+=dt
   if(move&&lag>=H-.02&&!waiting){waiting=true;worker.postMessage({step:H});}
   const u=min(1,lag/H),blink=(clock*1.5)%1<.5;let moved=false
   for(const c of recs.values()){if(!c.live)continue;const a=c.from,b=c.to
    c.x=mix(a.x,b.x,u);c.y=mix(a.y,b.y,u);c.z=mix(a.z,b.z,u);c.yaw=turn(a.yaw,b.yaw,u);c.pitch=mix(a.pitch,b.pitch,u);c.steer=mix(a.steer,b.steer,u);c.roll=mix(a.roll,b.roll,u);c.doors=a.doors.map((v,i)=>mix(v,b.doors[i],u))
    c.lamp=blink?c.lampRaw:c.lampRaw&15;st.write(c);moved=true}
   if(moved&&frustum)st.select(size,frustum,'live')
   if(occ&&guide&&occ!==doneOcc){guide(meta.stalls[fi],occ);doneOcc=occ}},
  select(s,f){size=s;frustum=f;f.center26=target();return st.select(s,f)},
  // 시험용: 화면을 안 거치고 계산만 앞으로
  async skip(sec){for(let k=0;k<sec;k+=1){waiting=true;worker.postMessage({step:1});while(waiting)await new Promise(r=>setTimeout(r,2))}for(const c of recs.values()){Object.assign(c,c.to);c.from=c.to;st.write(c)}dirty()},
  release(){released=true;sink=null;st.dispose()}}
 return api}
// ── 바깥: 옥외 주차장에 세운 차 + 큰길을 달리는 차(움직임은 원래 plaza.js 의 신호·차간 계산 그대로) ──
async function outdoor({S,D,yard,dirty,cars}){
 await load();const st=stage({S,D,outside:true,budget:100000});st.dirty=dirty
 let q=1226;const R=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const names=Object.keys(KIND),of=l=>{let n=0;for(const k of l)n+=SHARE[k]??1;let r=R()*n;for(const k of l){r-=SHARE[k]??1;if(r<0)return k}return l[0]}
 const WANT=[35,30,25,10],have=[1,1,1,1],paint=t=>{const c=head.cars[t].cat,n=have.reduce((a,b)=>a+b);let b=-1,bs=-1e9;c.forEach((p,k)=>{if(!p.length)return;const v=WANT[k]/100-have[k]/n+(R()-.5)*.06;if(v>bs){bs=v;b=k}});have[b]++;return c[b][floor(R()*c[b].length)]}
 const free={deck:0,east:0},Y0=.17,fill=.72
 for(const s of yard?.L.STALLS||[]){
  // 칸 머리 줄에 선 가로등 받침(반지름 0.28 m)이 칸 안으로 들어오면 그만큼 물려 세움
  const post=yard.L.LAMPS.some(p=>abs((p[0]-s.cx)*s.hx+(p[1]-s.cz)*s.hz-2.65)<.4&&abs((p[0]-s.cx)*s.hz-(p[1]-s.cz)*s.hx)<1.7)
  const zone=s.who==='손님'?(s.x1<260?'deck':'east'):null;let put=false
  if(R()<(s.t==='장애인'?.38:fill))for(let n=0;n<12&&!put;n++){
   const key=s.t==='전기차'?'ev6':s.t==='경차'?of(['morning','spark','ray']):of(names.filter(k=>k!=='ev6'&&(KIND[k]!==0||R()<.35))),type=carsOf[key],c=head.cars[type],L=c.size[2]
   for(const m of R()<.45?[1,0]:[0,1]){ // 0 앞으로, 1 뒤로. 멈춤턱(머리에서 0.84 m)과 충전기 기둥(0.27 m)에 안 닿는 자리
    const oh=L/2-abs(m?c.rz:c.fz),gap=max(.86-(oh-c.radius),s.t==='전기차'?.31:post?.36:.07);if(gap+L>5.27)continue
    const slack=min(.12,5.27-gap-L)*R(),o=2.65-gap-slack-L/2,yaw=m?Math.atan2(-s.hx,-s.hz):Math.atan2(s.hx,s.hz)
    st.add({id:'y'+s.i,type,paint:paint(type),x:s.cx+s.hx*o,y:Y0,z:s.cz+s.hz*o,yaw,live:false,stall:s});put=true;break}}
  if(!put&&zone)free[zone]++}
 yard?.vac26?.([free.deck,free.east])
 // 큰길: 줄지은 차마다 차종 하나
 const road=cars.map((v,i)=>{const type=carsOf[of(names)];return st.add({id:'r'+i,type,paint:paint(type),x:v.x,y:0,z:v.z,yaw:0,live:true,v0:v})})
 let size=60,fr=null
 return {stage:st,stats:st.stats,free,
  light(n,sun,amb){const o=st.own,g=(c,k)=>new THREE.Vector3(c.r*k,c.g*k,c.b*k);o.sunD.value.copy(sun.position).sub(sun.target.position).normalize();o.sunC.value.copy(g(sun.color,sun.intensity));o.skyC.value.copy(g(amb.color,amb.intensity));o.gndC.value.copy(g(amb.groundColor,amb.intensity));o.day.value=1-.82*n;st.night=n>.6},
  select(s,f,target){size=s;fr=f;f.center26=target;return st.select(s,f)},
  draw(f,target){for(const c of road){const v=c.v0;c.x=v.x;c.z=v.z;c.yaw=v.dir>0?PI/2:-PI/2;c.roll=v.dist/head.cars[c.type].radius;c.show=v.x>=190&&v.x<=425
    const slow=v.speed<(c.last??0)-.004||v.speed<.05;c.last=v.speed;c.lamp=(slow?4:0)|(st.night?3:0);st.write(c)}
   f.center26=target;st.select(size,f,'live')}}}
return {on,load,mount,outdoor,stage,get head(){return head},get worker(){return worker}}
})()
