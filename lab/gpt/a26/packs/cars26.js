/* 12/26 차 26: 챗GPT 차 25종(lab/gpt/cars25)을 폰에 가볍게. 주소에 ?people=1 또는 ?cars=1 일 때만 받음.
   묶음 만들기 tools/cars26/make.mjs(모형) · drive.mjs(듀투 움직임 계산). 그리기는 화면마다 차 1번 + 바닥 그림자 1번.
   꼭짓점을 그림(텍스처)에 담아 두고 세모 32개 조각을 여러 번 찍어, 차종이 달라도 한 번에 그림. */
window.Cars26=(()=>{
const V='5',TW=2048,TRI=32,CORN=TRI*3,MAXCAR=512,NF=20
const on=/[?&](people|cars)=1(&|$)/.test(location.search),move=/[?&](people|carmove)=1(&|$)/.test(location.search)&&!/[?&]carmove=0(&|$)/.test(location.search)
// 시간표(Day33)가 있어도 살아 있는 주차장·옥외·큰길 차를 그대로 켬(광수 12/27). 끄기 &cars38=0
const day38=/[?&]people=1(&|$)/.test(location.search)&&!/[?&]cars38=0(&|$)/.test(location.search)
const {sin,cos,abs,min,max,floor,ceil,PI,hypot}=Math
// 차종 → 크기 갈래(듀투 네 가지 + 큰 SUV 4 · 대형 5, tools/cars26/drive.mjs)
const KIND={morning:0,spark:0,ray:0,tivoli:1,seltos:1,bmw3:1,avante:2,w205:2,a4:2,k5:2,sonata:2,sm6:2,malibu:2,w213:2,bmw5:2,a6:2,tucson:3,qm6:3,ev6:3,sorento:4,santafe:4,rexton:4,palisade:5,carnival:5,grandeur:5}
const SHARE={avante:9,grandeur:9,palisade:5,sorento:9,santafe:7,tucson:6,carnival:8,k5:6,sonata:7,seltos:5,sm6:2,qm6:3,tivoli:3,rexton:2,malibu:2,w205:2.5,w213:4,bmw3:2.5,bmw5:4,a4:1.5,a6:2.5,morning:2,spark:1.5,ray:2.5}
// 시각마다 세워 둔 차(한낮 = 1). 매장 문 닫는 20:00~20:50 에는 들어오는 차를 막고 나가는 차만
const FILL=[[240,.03],[480,.05],[540,.10],[630,.30],[720,1],[1080,1],[1170,.80],[1200,.78],[1250,.36],[1290,.25],[1380,.12],[1500,.04],[1680,.03]]
function hourly(m){let i=1;while(i<FILL.length-1&&FILL[i][0]<m)i++;const [a,p]=FILL[i-1],[b,q]=FILL[i];return {m,fill:p+(q-p)*min(1,max(0,(m-a)/(b-a))),rush:m>=1200&&m<1250,shut:m>=1200&&m<1250||m>=1425||m<480}}
let now38=null,sent38=-9;const ears38=new Set()
// day33 시계가 부름. jump = 시계로 시각을 건너뜀 → 그 시각 모습으로 바로. 흐를 때는 차가 몰고 나가고 들어와서만 바뀜
function clock(m,jump){if(!day38)return;now38=hourly(m);if(!jump&&abs(m-sent38)<.5)return;sent38=m;if(worker)worker.postMessage({clock:now38,jump:!!jump});const road=window.Street26?.sim;if(road?.setHour){road.setHour(m/60);if(jump)road.thin()}for(const f of ears38)f(now38,!!jump)}
// 차 모형은 정밀 한 가지뿐(광수 12/27 10:23 '깨져서 보이고 확대 구간별로 일정하지 않음'). 줄인 모형 셋(mid·far·tiny)은 지붕 유리와 앞 범퍼가 찢어져 있어 없앰
let head=null,loading=null,carsOf={}
const gz=async n=>{const r=await fetch('packs/cars26/'+n+'.bin?v='+(globalThis.packV26?.('cars26/'+n+'.bin')||V));if(!r.ok)throw Error('차 자료 '+n);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
// 묶음 풀기: 자리별 차이값 → 꼭짓점 낱말 두 개 → 세모 조각(빈 자리는 0 = 넓이 없는 세모)
function decode(buf,at,parts,counts,words){
 let total=0;for(const [,i]of counts)total+=ceil(i/CORN)
 const rows=ceil(total*CORN/TW),out=new Uint32Array(rows*TW*2),list=[];let k=0,meshlet=0
 for(const ps of parts){const mine=[]
  for(const part of ps){const [n,ni]=counts[k++],v=new Uint8Array(n*8)
   for(let b=0;b<8;b++){let p=0;for(let i=0;i<n;i++){p=p+buf[at+b*n+i]&255;v[i*8+b]=p}}
   at+=n*8;const w=new Uint32Array(v.buffer);words?.push(w);let p=0,o=meshlet*CORN*2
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
 head=open(await gz('base')).h
 const pal=new Float32Array(256*4);head.pal.forEach(([c,r,g,b],i)=>pal.set([r/255,g/255,b/255,c],i*4))
 // 차종 표 12칸(9~11 = 줄인 벌 셋에서 [칠, 유리, 나머지]를 뒤로 미는 깊이): 바퀴 축 넷 · 문 축 넷(w = 다 열린 각, 미닫이는 음수) · 트렁크 축(w = 다 열린 각)
 const ty=new Float32Array(25*12*4);head.cars.forEach((c,i)=>{for(let k=0;k<4;k++){ty.set([...c.wheel[k],0],(i*12+k)*4);const rear=k>1,sl=rear&&(c.slide===3||c.slide===1&&k===3);ty.set([...c.door[k],sl?-1:(rear?c.rd:c.fd)*PI/180],(i*12+4+k)*4)}
  if(c.trunk)ty.set(c.trunk,(i*12+8)*4)
  // 화면 도장색: cars25/runtime.js 가 쓰는 값과 같게
  const fix=({avante:{PM2:'596b92'},grandeur:{NGM:'887e78'},palisade:{R8N:'063a31'},santafe:{ZGE:'875849'},seltos:{PLU:'508796'},tivoli:{ADE:'8e8d98'},morning:{KCS:'c6c3c1'},ev6:{CR5:'920918'},bmw3:{A89:'09375d'},a4:{LY8S:'664e43'},a6:{LY1P:'857873'},w205:{197:'08090b'},w213:{775:'929aa8'}})[c.key]||{}
  c.rgb=c.paints.map(p=>{const h=parseInt(fix[p[1]]||p[2].slice(1),16);return [lin(h>>16),lin(h>>8&255),lin(h&255)]})
  // 색 갈래: 흰 · 회색은색 · 검정(어두운 회색 포함) · 색깔
  c.cat=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=max(...q),d=v-min(...q);c.cat[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)})
  c.tri=c.tris;carsOf[c.key]=i})
 const none=()=>({value:sheet({out:new Uint32Array(TW*2),rows:1})}) // 진짜 모형은 everyNear 가 넣음(m0), m1 은 SameCars33 자리
 uni={m0:none(),m1:none(),pal:{value:data(pal,256,1)},types:{value:data(ty,12,25)}}
}
const load=()=>loading??=base().catch(e=>{loading=null;throw e})
// 지하·바깥·길: 25종 정밀 모형을 한 장에 다 올려 두고 멀든 가깝든 늘 그것 하나만 씀(광수 12/26 19:48 '멀리서부터 다 똑같이'). 바꿔치기가 없으니 문을 열 때도 모양이 안 바뀜
// 닫힌 차에서 안 보이는 세모는 뺌(hide.bin = tools/cars26/hide.cjs): 묶음마다 어느 방향에서 보이는지 적혀 있어, 지금 보는 방향에 필요한 묶음만 그림. 문·트렁크가 열리면 전부 그림
let allNear=null,users37=0
const THIN=[0,.0045,.0065,.009,.0125,.0175,.0235,.035]
// 보임 표만 남기는 작은 함수. regroup 안에서 만들면 풀어 놓은 한 벌(q)·다시 담은 한 벌(out)·법선 격자까지 같이 붙잡혀 44 MB 가 안 놓였음
const seenBits=(b,N)=>(i,k)=>b[N+(k>>3)*N+i]>>(k&7)&1
function regroup(q,parts,counts,g,pal,fine){ // q = 풀어 놓은 한 종, g = 숨김 표. 순서만 바꿔 다시 담음: 보이는 묶음 → 나머지
 const at=[];let base=0;parts.forEach((p,k)=>{const n=counts[k][1];for(let i=0;i<n;i+=3)at.push(base*CORN+i,p);base+=ceil(n/CORN)})
 const nT=at.length/2,cor=t=>at[t*2]*2;if(nT!==g.tris)return null
 let sig=0;for(let t=0;t<nT;t+=37){const o=cor(t);sig=Math.imul(sig^q.out[o],16777619)^q.out[o+1]}if(sig>>>0!==g.sig)return null
 const N=g.groups,left=new Uint8Array(nT).fill(1),rest=Array.from({length:10},()=>[]),B=g.b,o1=N*(1+g.mw*4)
 // 칠 꼭짓점의 법선: 틈 고무선이 멀리서 칠에 묻힐 때 쓸 바깥쪽 법선
 const grid=new Map(),cell=(x,y,z)=>(floor(x/.05)+40)*10000+(floor(y/.05)+4)*200+floor(z/.05)+60,put=(k,v)=>{const c=grid.get(k);if(c){c[0]+=v[0];c[1]+=v[1];c[2]+=v[2]}else grid.set(k,v)}
 const P=(a,b)=>[(a&4095)/4095*2.5-1.25,(a>>>12&4095)/4095*2.05-.05,(b&8191)/8191*5.5-2.75],nor=b=>{let x=(b>>>13&255)/127.5-1,z=(b>>>21&255)/127.5-1,y=1-abs(x)-abs(z);if(y<0){const u=(1-abs(z))*(x<0?-1:1),v=(1-abs(x))*(z<0?-1:1);x=u;z=v}const l=hypot(x,y,z)||1;return[x/l,y/l,z/l]}
 for(let t=0;t<nT;t++){const o=cor(t);if(pal[q.out[o]>>>24][0]===0)for(let k=0;k<3;k++){const a=q.out[o+k*2],b=q.out[o+k*2+1];put(cell(...P(a,b)),nor(b))}}
 const outer=(x,y,z)=>{const s=[0,0,0];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const c=grid.get(cell(x+i*.05,y+j*.05,z+k*.05));if(c)for(let m=0;m<3;m++)s[m]+=c[m]}const l=hypot(...s);return l>.5?s.map(v=>v/l):null}
 const oct=n=>{const l=abs(n[0])+abs(n[1])+abs(n[2]);let u=n[0]/l,v=n[2]/l;if(n[1]<0){const a=(1-abs(v))*(u<0?-1:1),b=(1-abs(u))*(v<0?-1:1);u=a;v=b}return floor((u+1)*127.5+.5)<<13|floor((v+1)*127.5+.5)<<21}
 const shell=[],size=new Uint8Array(N);const plan=[]
 for(let i=0;i<N;i++){let t=0;const L=[];for(let k=0;k<TRI;k++){const e=o1+i*TRI+k,v=B[e]|B[e+N*TRI]<<8;if(v===65535)break;t=k?t+v:v;left[t]=0;L.push(t,B[o1+N*TRI*2+i*TRI+k])}size[i]=L.length/2;plan.push(L);shell.push(i,B[i])}
 for(let t=0;t<nT;t++)if(left[t])rest[at[t*2+1]].push(t,0)
 const all=shell.slice();for(let p=0;p<10;p++)for(let i=0;i<rest[p].length;i+=TRI*2){all.push(plan.length,p);plan.push(rest[p].slice(i,i+TRI*2))}
 // 반 점보다 작은 조각을 뺀 벌들(fine.bin): 같은 꼭짓점, 세모 차례만 다름. 부위마다 32개씩
 const F=[];let tiles=plan.length;if(fine)for(const L of fine.l){if(typeof L==='number'){F.push(L<0?null:F[L]);continue}const by=Array.from({length:10},()=>[]);for(const [k,c,a]of L)for(let i=0;i<a.length;i+=3)by[parts[k]].push([fine.w[k],a[i],a[i+1],a[i+2],c]);const f={list:[],tri:0,cut:[]};by.forEach((T,p)=>{f.tri+=T.length;for(let i=0;i<T.length;i+=TRI){f.list.push(tiles++,p);f.cut.push(T.slice(i,i+TRI))}});F.push(f)}
 const out=new Uint32Array(tiles*CORN*2);new Set(F).forEach(f=>f?.cut.forEach((T,i)=>T.forEach(([w,a,b,e,c],k)=>{const d=(f.list[i*2]*CORN+k*3)*2,v=[a,b,e];let n=null;if(c)n=outer(...P(w[a*2],w[a*2+1]));for(let j=0;j<3;j++){out[d+j*2]=w[v[j]*2];const x=w[v[j]*2+1];out[d+j*2+1]=n?((x&8191|oct(n)|c<<29)>>>0):x}})))
 plan.forEach((L,i)=>{for(let k=0;k<L.length;k+=2){const o=cor(L[k]),d=(i*CORN+k/2*3)*2,c=L[k+1];let n=null;if(c){const p=P(q.out[o],q.out[o+1]);n=outer(...p)}
  for(let e=0;e<6;e++)out[d+e]=q.out[o+e];if(n)for(let e=1;e<6;e+=2)out[d+e]=(out[d+e]&8191|oct(n)|c<<29)>>>0}})
 for(const f of F)if(f)f.cut=null
 return {out,n:tiles,fine:F,all,shell,size,mask:seenBits(B.slice(0,o1),N)}}
// Both directions consume the ci/25 visibility data. Decode one car at
// a time when Memory36 is enabled. Only the current and next files are live.
function everyNear(){return allNear??=loadAll37().catch(e=>{allNear=null;throw e})}
async function loadAll37(){
  const memory=globalThis.Memory36
  const table=gz('hide').catch(e=>{console.warn('[cars26] 숨김 표 없음',e.message);return null})
  const L=memory?null:Promise.all(head.cars.map(c=>gz('near-'+c.key)))
  const hb=await table
  let hide=null;if(hb){const o=open(hb);let p=0;hide={na:o.h.na,band:o.h.band,cars:o.h.cars.map(c=>{const n=c.groups*(1+o.h.mw*4+TRI*3),b=o.b.subarray(p,p+n);p+=n;return{...c,mw:o.h.mw,b}})}}
  // 반 점보다 작은 조각만 뺀 벌(tools/cars26/fine.cjs). err = 벌마다 겉모양 오차(m)
  const fb=globalThis.Fine45?.on===false?null:await gz('fine').then(open).catch(e=>{console.warn('[cars26] 줄인 차례표 없음',e.message);return null});let fp=0
  const fineOf=i=>{if(!fb)return null;const h=fb.h.cars[i],b=fb.b,at=fp,n=h.n;fp+=n*2;if(h.key!==head.cars[i].key||!hide||h.sig!==hide.cars[i].sig)return null;let p=0,o=0;const next=()=>{const z=b[at+o]|b[at+n+o]<<8;o++;return p+=(z>>>1)^-(z&1)};return {l:h.l.map(L=>typeof L==='number'?L:L.map(([k,c,m])=>[k,c,Array.from({length:m*3},next)]))}}
  const qs=[],tris=[],near=[],fine=[]
  let m0=0,out
  function unpack(i,b){
   const f=fineOf(i),words=f&&(f.w=[]),o=open(b),q=decode(o.b,0,[o.h.near],o.h.nearN,words)
   let r=hide&&regroup(q,o.h.near,o.h.nearN,hide.cars[i],head.pal,f)
   if(!r){
    if(hide)console.warn('[cars26] 숨김 표가 모형과 다름',head.cars[i].key)
    r={out:q.out,n:q.list[0].length/2,all:q.list[0]}
   }
   r.m0=m0;m0+=r.n;qs.push(r);fine[i]=(r.fine||[]).map((f,l)=>{if(!f)return null;const a=f.list.map((v,j)=>j%2?v:v+r.m0);a.tri=f.tri;a.lv=5+l;return a});r.fine=null
   near[i]=r.all.map((v,j)=>j%2?v:v+r.m0);tris[i]=head.cars[i].tris[0]
   return r
  }
  if(memory)out=await memory.garage(head.cars,gz,unpack,TW,CORN)
  else{
   const bodies=await L
   for(const [i,b]of bodies.entries()){unpack(i,b);if(i%3===2)await new Promise(f=>setTimeout(f,0))}
   out=new Uint32Array(ceil(m0*CORN/TW)*TW*2)
   for(const r of qs){out.set(r.out.subarray(0,r.n*CORN*2),r.m0*CORN*2);r.out=null}
  }
  if(hide)hide.cars=null // 숨김 표 원본(3 MB 남짓)도 다 썼으니 놓음. 차마다 보임 표만 남음
  const rows=ceil(m0*CORN/TW)
  const memo=new Map(),D=180/PI
  // 가까이(50 m 안)는 한 번이라도 보이는 세모를 다, 멀리는 지금 방향에서 보이는 묶음만. 둘 다 보이는 모양은 같음
  // 카메라 쪽 방향(세계) → 이 차에서 본 방위·높이 칸 → 그릴 묶음
  const view=(c,d,size)=>{const r=qs[c.type];if(!r.shell||!d||globalThis.CARS26_ALL||c.trunk>0||c.doors.some(v=>v>0))return null;if(abs(c.pitch)>.012||size<50)return r.whole??=(()=>{const a=r.shell.map((v,j)=>j%2?v:v+r.m0);a.tri=r.size.reduce((x,y)=>x+y,0);return a})()
   const s=sin(c.yaw),k=cos(c.yaw),x=d.x*k-d.z*s,z=d.z*k+d.x*s,e=Math.asin(min(1,max(0,d.y)))*D;let b=0;while(b<hide.band.length-2&&e>=hide.band[b+1])b++;const a=((Math.atan2(x,z)*D%360)+360)%360,bit=b*hide.na+min(hide.na-1,floor(a/(360/hide.na))),key=c.type*1000+bit
   let l=memo.get(key);if(!l){l=[];l.tri=0;for(let i=0;i<r.size.length;i++)if(r.mask(i,bit)){l.push(i+r.m0,r.shell[i*2+1]);l.tri+=r.size[i]}memo.set(key,l)}return l}
  // 닫힌 차가 화면에서 1 m = px 점(CSS)일 때 쓸 벌. 겉모양 오차가 기기 점의 반보다 작은 것만, 없으면 null(온 모양)
  const err=fb?.h.err||[0];if(fb){const t=uni.types.value;fb.h.cars.forEach((c,i)=>c.back.forEach((b,l)=>t.image.data.set(b,(i*12+9+l)*4)));t.needsUpdate=true}
  const pick=(type,px)=>{let l=globalThis.Fine45?Fine45.level(err,px):0;while(l>0&&!fine[type]?.[l-1])l--;return l?fine[type][l-1]:null}
  return {near,tris,fine,err,pick,view:hide&&!/[?&]carhide=0/.test(location.search)?view:()=>null,tex:sheet({out,rows})}
}

const VS=`
precision highp int;
#ifdef STREET26
uniform highp usampler2D workSheet;
uniform highp sampler2D workColour,workBones;
#endif
uniform highp usampler2D m0,m1;uniform highp sampler2D pal,types,cars;
attribute vec4 bit;                       // 조각 번호, 차 번호, 부위, 단계
varying vec3 wP,wN,oP;varying vec4 tint;flat varying vec4 kind;flat varying vec4 lamp;flat varying float thin26;
vec3 turnY(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 turnX(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
void main(){
 int k=int(bit.x)*${CORN}+gl_VertexID;ivec2 at=ivec2(k%${TW},k/${TW});int lv=int(bit.w),ci=int(bit.y),part=int(bit.z);
 uvec2 w=
 #ifdef STREET26
 lv==4?texelFetch(workSheet,at,0).rg:
 #endif
 lv==1?texelFetch(m1,at,0).rg:texelFetch(m0,at,0).rg; // 5~7 = 줄인 벌도 m0
 vec4 A=texelFetch(cars,ivec2(0,ci),0),B=texelFetch(cars,ivec2(1,ci),0),C=texelFetch(cars,ivec2(2,ci),0),D=texelFetch(cars,ivec2(3,ci),0),E=texelFetch(cars,ivec2(4,ci),0);
 vec3 p=vec3(float(w.x&4095u)/4095.*2.5-1.25,float(w.x>>12&4095u)/4095.*2.05-.05,float(w.y&8191u)/8191.*5.5-2.75);
 vec2 o=vec2(float(w.y>>13&255u),float(w.y>>21&255u))/127.5-1.;
 vec3 n=vec3(o.x,1.-abs(o.x)-abs(o.y),o.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);n=normalize(n);
 int ty=int(B.w);oP=p;
 // 열린 문·트렁크 둘레는 고무선이 넓게 드러나므로 거기만 뺌
 thin26=lv!=1&&lv!=4&&!(E.x>0.&&p.z<-1.)&&!(D.x+D.y+D.z+D.w>0.&&p.z>-1.5&&p.z<1.2)?float(w.y>>29):0.;
 #ifdef STREET26
 if(lv==4){
  p=(p+vec3(1.25,.05,2.75))*vec3(4./2.5,5./2.05,12./5.5)-vec3(2.,.5,6.);
  oP=p;
  int j=(ci-452)*12+part;
  mat4 a=mat4(texelFetch(workBones,ivec2(0,j),0),texelFetch(workBones,ivec2(1,j),0),
              texelFetch(workBones,ivec2(2,j),0),texelFetch(workBones,ivec2(3,j),0));
  p=(a*vec4(p,1.)).xyz;n=mat3(a)*n;
 }else
 #endif
 if(part>0&&part<5){vec3 h=texelFetch(types,ivec2(part-1,ty),0).xyz;p-=h;p=turnX(p,B.z);n=turnX(n,B.z);if(part<3){p=turnY(p,B.y);n=turnY(n,B.y);}p+=h;}
 else if(part==9){vec4 h=texelFetch(types,ivec2(8,ty),0);float q=E.x*h.w;p=turnX(p-h.xyz,q)+h.xyz;n=turnX(n,q);}
 else if(part>4){vec4 h=texelFetch(types,ivec2(part-1,ty),0);float q=D[part-5];if(q>.001){float s=h.x>0.?1.:-1.;
  if(h.w<0.){p.x+=s*.09*min(1.,q*6.);p.z-=.72*q;}else{p-=h.xyz;p=turnY(p,-s*q);n=turnY(n,-s*q);p+=h.xyz;}}}
 p=turnY(turnX(p,B.x),A.w);n=turnY(turnX(n,B.x),A.w);
 wP=p+A.xyz;wN=n;tint=
 #ifdef STREET26
 lv==4?texelFetch(workColour,ivec2(int(w.x>>24),0),0):
 #endif
 texelFetch(pal,ivec2(int(w.x>>24),0),0);kind=vec4(tint.a,E.y,E.z,part==5?E.w:0.);
 if(tint.a<.5)tint.rgb=C.rgb;lamp=vec4(C.w,C.rgb);
 if(k<0||w==uvec2(0u))gl_Position=vec4(0.,0.,2.,1.);else gl_Position=projectionMatrix*viewMatrix*vec4(wP,1.);
 // 줄인 벌에서는 겹쳐 붙은 칠·검은 판·유리가 서로 뚫지 않게 차례대로 조금 뒤로(차·벌마다 구울 때 고른 값, 차종 표 9~11칸)
 if(lv>4){vec3 bk=texelFetch(types,ivec2(4+lv,ty),0).xyz;gl_Position.z+=(tint.a<.5||thin26>.5?bk.x:tint.a<1.5?bk.y:bk.z)*abs(projectionMatrix[2][2])*gl_Position.w;}
}`
// 빛: 지하는 천장 등줄이 차에 비침(overhead), 밖은 하늘이 비침
const FS=`
uniform sampler2D overhead;uniform vec4 room;uniform float outside,day;uniform vec3 sunD,sunC,skyC,gndC;
varying vec3 wP,wN,oP;varying vec4 tint;flat varying vec4 kind;flat varying vec4 lamp;flat varying float thin26;
void main(){
 vec3 N=normalize(wN),V=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);if(dot(N,V)<0.)N=-N;
 // V34 운전석 창유리만 문틀 아래로. 다른 차·다른 층은 kind.w=0
 if(kind.w>0.&&kind.x>.5&&kind.x<1.5&&oP.y>kind.w)discard;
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
 // 문·보닛 틈의 고무선(3~20 mm)이 화소보다 가늘어지면 걸린 화소만 새까맣게 튀어 점으로 보였음 → 가는 만큼 옅게 칠에 섞음
 if(thin26>.5){int q=int(thin26+.5);float wide=q<2?.0045:q<3?.0065:q<4?.009:q<5?.0125:q<6?.0175:q<7?.0235:.035,px=abs(dFdx((viewMatrix*vec4(wP,1.)).x)),k=clamp(wide/max(px,1e-5),0.,1.);
  if(k<1.){vec3 P=lamp.yzw;float fl=pow(max(dot(R,L),0.),18.);vec3 a=P*light*low+env*(.085+.62*fr+.16*(1.-nv))*low+P*fl*.22;o=mix(a,o,k*k);}}
 // 등: lamp.x 비트 1 앞등 2 뒷등(켜짐) 4 브레이크 8 후진 16 왼쪽 32 오른쪽
 float f=lamp.x;
 #ifdef STREET26
 if(cls>8.5){int b=int(f+.5);
  if(cls<9.5&&(b&64)!=0)o=vec3(1.8,1.45,.42);
  if(cls>9.5&&cls<10.5&&(b&128)!=0)o=vec3(2.,.015,.01);
  if(cls>10.5&&(b&256)!=0)o=vec3(.015,.16,2.);
 }else
 #endif
 if(f>.5&&cls>4.5){int b=int(f+.5);bool blinkL=(b&16)!=0,blinkR=(b&32)!=0;float side=oP.x,edge=step(.52,abs(oP.x));
  if(cls<5.5&&(b&1)!=0)o=max(o,vec3(.96,.97,1.));
  if(cls>5.5&&cls<6.5){if((b&4)!=0)o=vec3(1.,.05,.03);else if((b&2)!=0)o=max(o,vec3(.55,.012,.01));if((b&8)!=0&&abs(oP.x)<.62)o=mix(o,vec3(.95,.96,1.),.55);}
  if(cls>7.5&&(b&8)!=0)o=vec3(.95,.97,1.);
  if((cls>6.5&&cls<7.5||(cls>4.5&&cls<6.5&&edge>.5&&abs(oP.x)>.66))&&(side>0.?blinkL:blinkR))o=vec3(1.,.42,.03);}
 gl_FragColor=vec4(1.-exp(-1.22*max(o,0.)),1.);
 #include <encodings_fragment>
}`
// 바닥 그림자: 차 밑은 진하고 둘레로 부드럽게
const SV=`attribute float idx;uniform highp sampler2D cars;varying vec2 q;flat varying vec2 half26,turn26;
void main(){int i=int(idx);vec4 A=texelFetch(cars,ivec2(0,i),0),E=texelFetch(cars,ivec2(4,i),0);half26=vec2(E.y,E.z)*.5;
 int b=int(texelFetch(cars,ivec2(2,i),0).w+.5);turn26=vec2((b&16)!=0?1.:0.,(b&32)!=0?1.:0.);q=position.xy*(half26+(turn26.x+turn26.y>.5?1.7:.62));
 float s=sin(A.w),c=cos(A.w);gl_Position=projectionMatrix*viewMatrix*vec4(A.x+q.x*c+q.y*s,A.y+.024,A.z+q.y*c-q.x*s,1.);}`
// 깜빡이가 켜진 동안 네 귀퉁이 바닥에 주황빛이 번짐(멀리서도 어느 차인지 보이게)
const SF=`varying vec2 q;flat varying vec2 half26,turn26;uniform float outside;
void main(){vec2 d=abs(q)-half26+.34;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.34;float a=(1.-smoothstep(-.34,.52,e));float dark=a*a*.86;
 vec2 g=vec2(abs(q.x)-half26.x,abs(q.y)-half26.y+.25);float glow=exp(-dot(g,g)*1.25)*(q.x>0.?turn26.x:turn26.y)*.80;vec2 z=smoothstep(vec2(1.7),vec2(1.1),abs(q)-half26);glow*=z.x*z.y;
 float al=dark+glow*(1.-dark);gl_FragColor=vec4(mix(vec3(.012,.015,.020),vec3(1.,.50,.08),al>0.?glow*(1.-dark*.5)/max(al,.001):0.),al);}`

// ── 한 화면(층 하나 또는 바깥)의 차 그리기 ──
function stage({S,D,outside=false,overhead=null,room=[0,0,1,1],eyeOf=null}){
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
 const still=layer(S,'cars26.still',outside?48000:300000),live=D===S?still:layer(D,'cars26.live',60000)
 const box=new THREE.Sphere(new THREE.Vector3(),2.9),stats={cars:0,tri:0,draws:0,level:0};let view={size:0,fr:null}
 function write(c){const o=c.slot*20,t=head.cars[c.type],rgb=t.rgb[c.paint];rec.set([c.x,c.y,c.z,c.yaw,c.pitch,c.steer,c.roll,c.type,rgb[0],rgb[1],rgb[2],c.lamp,...c.doors,c.trunk,t.size[0],t.size[2],c.windowB2||0],o);carT.needsUpdate=true}
 const shut=c=>!(c.trunk>0||c.windowB2||c.doors.some(v=>v>0))
 const put=(q,c)=>{const v1=outside||!globalThis.FineLow||!shut(c)||!one.pick?null:/* 지하는 켬/끔 사진 확인 뒤에 켬(FineLow) */one.pick(c.type,innerHeight/view.size),v2=v1||one.view(c,eye,view.size),a=v2||one.near[c.type],lv=v1?.lv||0,b=q.bit.array;for(let i=0;i<a.length&&q.n<q.cap;i+=2){const o=q.n++*4;b[o]=a[i];b[o+1]=c.slot;b[o+2]=a[i+1];b[o+3]=lv}q.tri+=v2?v2.tri:head.cars[c.type].tris[0];c.lod=0;q.idx.array[q.k++]=c.slot}
 function flush(q){q.m.geometry.instanceCount=q.n;q.s.geometry.instanceCount=q.k;q.m.visible=q.s.visible=q.n>0;if(q.n){q.bit.updateRange.count=q.n*4;q.bit.needsUpdate=true;q.idx.updateRange.count=q.k;q.idx.needsUpdate=true}}
 const seen=c=>c.show&&(!view.fr||view.fr.intersectsSphere((box.center.set(c.x,c.y+.8,c.z),box)))
 let one=null,eye=null // eye = 카메라 쪽 방향, one = 정밀 모형 한 벌. 확대 단계에 따라 모형을 바꾸는 곳은 없음
 function select(size,fr,only){ // only='live' 면 움직이는 차만 다시
  if(!one)throw Error('차 정밀 모형 준비 전')
  view={size,fr};const all=[...cars.values()].filter(seen);eye=eyeOf?.()||null
  if(only!=='live'){still.n=still.k=still.tri=0;for(const c of all)if(!c.live)put(still,c);if(live!==still)flush(still)}
  if(live!==still)live.n=live.k=live.tri=0;for(const c of all)if(c.live&&(live!==still||only!=='live'))put(live,c);flush(live)
  stats.cars=all.length;stats.tri=still.tri+(live===still?0:live.tri);stats.draws=(still.n?2:0)+(live!==still&&live.n?2:0);return stats}
 const api={cars,stats,own,mat,seen,revision38:0,pass39(){return layer(D,'yard39.service',1)}, dirty(){},single(o){if(!one)users37++;one=o;mat.uniforms.m0={value:o.tex}},select,write,still,live,
  add(c){const slot=free.pop();if(slot===undefined)return null;if(!c.live)api.revision38++;Object.assign(c,{slot,show:true,pitch:c.pitch||0,steer:c.steer||0,roll:c.roll||0,lamp:c.lamp||0,doors:c.doors||[0,0,0,0],trunk:0,y:c.y||0});cars.set(c.id,c);write(c);return c},
  remove(id){const c=cars.get(id);if(c){if(!c.live)api.revision38++;free.push(c.slot);cars.delete(id)}},
  dispose(){for(const q of new Set([still,live]))for(const m of [q.m,q.s]){m.removeFromParent();m.geometry.dispose()}if(one){
    // Shared with the outdoor renderer. Never free another stage's atlas.
    if(!--users37&&globalThis.Memory36){one.tex.dispose();allNear=null}
    one=null
   }mat.dispose();matS.dispose();carT.dispose();cars.clear()}}
 if(outside)api.stream={rec,flush(){carT.needsUpdate=true;flush(live)}}
 if(globalThis.ANS_ROADPERF37===true&&!(outside&&globalThis.RoadPerf36))globalThis.RoadPerf37?.bind(api,S,D)
 return api}

// ── 움직임 계산은 따로 도는 일꾼(Worker)에서. 듀투 부품을 고치지 않고 불러 씀 ──
function brain(){
 const rrFloors=new Map()
 let S,PK,D,fi=1,types,R,rate=620,end=0,KIND,SHARE,names
 const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const of=(list)=>{let s=0;for(const k of list)s+=SHARE[k]??1;let r=R()*s;for(const k of list){r-=SHARE[k]??1;if(r<0)return k}return list[0]}
 // 흰 35 · 회색은색 30 · 검정 25 · 색깔 10 이 되게: 지금 가장 모자란 갈래에서 고름(조금 섞어서)
 const WANT=[35,30,25,10],have=[1,1,1,1]
 function paint(t){const c=types[t].cat,n=have.reduce((a,b)=>a+b);let b=-1,bs=-1e9;c.forEach((q,k)=>{if(!q.length)return;const s=WANT[k]/100-have[k]/n+(R()-.5)*.06;if(s>bs){bs=s;b=k}});have[b]++;return c[b][Math.floor(R()*c[b].length)]}
 const look=(key)=>{const type=types.findIndex(t=>t.key===key);return {type,paint:paint(type)}}
 function dress(c){const st=c.stall;c.look=look(st.t==='전기차'&&c.kind===3?'ev6':of(names.filter(n=>KIND[n]===c.kind&&n!=='ev6')))}
 // 손님 차 한 대: 차종을 먼저 고르고 거기에 맞는 칸을 찾게 함(전기차 칸은 EV6만)
 // 지금 가장 덜 찬 층부터. 모두 찬 만큼 덜 들어오고 빈 만큼 더 들어와 55~60%를 지킴
 const floorFor=()=>H&&watch&&fi&&filled(S.floors[fi])<goal(S.floors[fi])-4?S.floors[fi].key:S.floors.slice(1).filter(f=>!peak11(f)).map(f=>[f.free/f.stalls.length+R()*.05,f.key]).sort((a,b)=>b[0]-a[0])[0][1]
 // 연말 낮 붐비는 때: 한 층에 늘 여러 대가 들어오고 나가게 머무는 시간을 한 시간 안팎으로 줄여 돌림(실제 2~3시간)
 const TURN=4300
 let due=0
 // ── 시각(38): H = {m 분, fill 채움(한낮 1), rush 문 닫는 때, shut 들어오는 차 막음} ──
 let H=null,next38=0,sid=500000,spid=9000000,watch=false,off38=null,PAY=null;const spare=[],BASE=.57
 /* P11: 14:15~15:25 지하 4층(칸이 가장 적은 층 가운데 하나)만 만차. 그동안 새 차는 다른 층으로 보냄 */const rooms=f=>f.stalls.filter(s=>!s.bay&&!(s.car&&s.car.ghost)),peak11=f=>!!H&&f.fi===2&&H.m>=855&&H.m<925,goal=f=>Math.round(rooms(f).length*(peak11(f)?.96:BASE*H.fill)),filled=f=>rooms(f).filter(s=>s.car).length
 const idle=c=>!c.trip&&(c.state==='away'&&!c.people.some(p=>p.f)||c.valet&&c.state==='stored'&&c.gone&&!c.people.some(p=>p.f)&&!S._.jobs.some(j=>j.car===c)&&!S._.staff.some(p=>p.car===c))
 // 시각을 건너뛸 때만: 세워 둔 차를 뺌
 function lift38(c){const I=S._,P=c.path,st=c.stall;if(P)for(let e=P.L0[c.rel];e<P.L0[P.n];e++)if(I.own[P.Q[e]]===c.slot)I.own[P.Q[e]]=0
  I.parked[c.slot]=0;I.slots[c.slot]=null;spare.push(c.slot);I.cars.splice(I.cars.indexOf(c),1);st.car=null;st.f.free++;for(const p of c.people){const i=I.peds.indexOf(p);if(i>=0)I.peds.splice(i,1)}}
 // 아직 길에 안 들어선(화면에 없는) 들어올 차를 물림
 function turnBack(){const L=S._.street;for(const c of L){for(const k of c.cin.list)c.stall.f.load[k]--;c.stall.car=null;if(c.valet){c.home.car=null;c.home.f.free++}else c.stall.f.free++}L.length=0}
 // 시각을 건너뛰면 앞 시각의 나가던 줄은 네 대만 남김(문 닫는 때로 건너뛰면 그대로)
 function clear38(){const I=S._,L=I.cars.filter(c=>c.state==='out');for(const c of L.slice(4)){const P=c.path,st=c.stall;for(let e=P.L0[c.rel];e<P.L0[P.n];e++)if(I.own[P.Q[e]]===c.slot)I.own[P.Q[e]]=0
   for(const z of P.zones)if(z.on){for(let e=P.E0[z.a];e<P.E0[z.b+1];e++)if(I.resv[P.E[e]]===c.slot)I.resv[P.E[e]]=0;z.on=false}
   if(!c.left){st.car=null;if(!st.bay)st.f.free++}if(!c.up)for(const k of P.list)st.f.load[k]--
   I.parked[c.slot]=0;I.slots[c.slot]=null;spare.push(c.slot);I.cars.splice(I.cars.indexOf(c),1);for(const p of c.people){const i=I.peds.indexOf(p);if(i>=0)I.peds.splice(i,1)}}}
 function resync(loose,only,off){if(H.shut)turnBack();if(!loose&&!H.rush)clear38();for(const f of S.floors){if(only&&!only(f))continue;const n=goal(f),k=filled(f);if(loose&&Math.abs(n-k)<rooms(f).length*(only?.015:.05))continue
   if(k>n){const L=S._.cars.filter(c=>c.stall.f===f&&!c.ghost&&idle(c)&&(!off||off.has(c.id))).map(c=>[(c.fixed||c.back>1e11&&!c.valet?-1:0)+R(),c]).sort((a,b)=>a[0]-b[0]);for(const [,c]of L.slice(0,off?Math.min(2,k-n):k-n))lift38(c)}
   else if(k<n&&!off)for(let t=0;t<3&&filled(f)<n;t++)seed(null,f,n)}
  if(H.rush&&!only){const t=performance.now();for(let i=0;i<180&&performance.now()-t<3500;i++)go(.5)}}
 // 흐를 때: 채움보다 많으면 주인이 돌아와 타고 나감. 문 닫는 때는 층마다 여러 팀이 한꺼번에
 function hours(){if(!H||S.time<next38)return;next38=S.time+1;if(H.rush)turnBack()
  // 문 닫는 때는 거의 다 미리 정산하고 와서 기계 앞이 짧음
  PAY??=['pay','start'].map(k=>[k,PK.TIMES[k].slice()]);for(const [k,L]of PAY)L.forEach((v,i)=>{PK.TIMES[k][i]=H.rush?v*.3:v})
  // 안 보이는 층은 바로 맞추고(경사로가 보고 있는 층 차 차지가 됨), 보는 층에서도 화면 밖에 세워 둔 차만 조용히 덜어 냄. 화면 안에서는 몰고 나가고 들어와서만
  if(watch){resync(true,f=>f.fi!==fi);if(off38&&filled(S.floors[fi])>goal(S.floors[fi])+3)resync(true,f=>f.fi===fi,off38)}
  for(const f of S.floors.slice(1)){let over=filled(f)-goal(f),busy=0;const L=[];for(const c of S._.cars)if(c.stall.f===f){if(c.state==='return'||c.state==='start'||c.state==='out'&&!c.left||c.state==='away'&&c.back<S.time+1){busy++;over--}else if(idle(c)&&!c.fixed)L.push(c)}
   for(let k=H.rush?!watch?12:f.fi===fi?26:1:3;busy<k&&over>1&&L.length;busy++,over--){const c=L.splice(Math.floor(R()*L.length),1)[0];c.back=S.time+1}}}
 function guest(dt){if(H?.shut)return;const T=BASE*(H?H.fill:1),full=S.floors.slice(1).reduce((n,f)=>n+1-f.free/f.stalls.length,0)/3;due+=(H?(watch&&fi&&filled(S.floors[fi])<goal(S.floors[fi])-6?2.7:(full>T+.07?.3:full<T-.07?1.4:1)*Math.max(.12,H.fill)):full>.64?.3:full<.5?1.4:1)*dt*rate/3600;while(due>0){due-=-Math.log(1-R());const r=R(),need=r<.035?'장애인':r<.06?'임산부':r<.12?'전기차':r<.13?'VIP':'x'
  const k=need==='전기차'?'ev6':of(names.filter(n=>KIND[n]>=0&&n!=='ev6')),c=S.arrive({stay:TURN*(.7+.6*R()),kind:KIND[k],need,floor:floorFor(),n:R()<.2?1:R()<.5?2:R()<.7?3:4});if(c)c.look=look(k)}}
 // 실제 크기 네모가 기둥이나 충전기 기둥에 닿는가
 function clash(f,st,x,z,yaw,size){const s=Math.sin(yaw),c=Math.cos(yaw),l=size[2]/2+.03,w=size[0]/2+.03,hit=(px,pz,r)=>{const dx=px-x,dz=pz-z;return Math.hypot(Math.max(0,Math.abs(dx*s+dz*c)-l),Math.max(0,Math.abs(dx*c-dz*s)-w))<r}
  for(const o of f.d.cols){const cx=(o[0]+o[2])/2,cz=(o[1]+o[3])/2;if(Math.abs(cx-x)>4||Math.abs(cz-z)>4)continue;for(let u=0;u<=4;u++)for(let v=0;v<=4;v++)if(hit(o[0]+(o[2]-o[0])*u/4,o[1]+(o[3]-o[1])*v/4,.001))return true}
  if(st.t==='전기차')for(const g of [-.5,.5])if(hit(st.x-st.fx*(st.d/2-.42)+st.sx*g,st.z-st.fz*(st.d/2-.42)+st.sz*g,.055))return true
  return false}
 // P30: 충전 칸에 보통 차가 가끔 섬(주차 직원이 서는 273.47 칸은 셋 중 하나, 다른 칸은 스물에 하나). 난수 차례를 안 건드리게 차 번호로 정함
 const odd30=st=>(((sid+1)*2654435761>>>0)/65536>>>0)%100<(Math.abs(st.x-273.466)<.02?34:5)
 // 지하 2층의 고급차 8대(모형은 packs/valet.js 그대로): 계산에서는 자리만 차지하고 화면으로는 안 보냄
 const SHOW=['E-14','E-15','E-17','E-18','E-20','E-22','E-23','E-24']
 function seed(fill,only,upto){fill??=.58;const sc=only?1.3*Math.max(.05,(upto-filled(only))/Math.max(1,rooms(only).filter(s=>!s.car).length))/.5:H?H.fill:1
  if(!only)for(const st of S.floors[0].stalls)if(SHOW.includes(st.id)){const f=S.floors[0],k=PK.KINDS[4],yaw=Math.atan2(st.fx,st.fz),o=k.l/2-k.ro,I=S._
   const c={id:++sid,ghost:true,slot:I.slots.length,kind:4,stall:st,mode:1,way:null,n:0,state:'show',path:null,s:0,i:0,v:0,roll:0,dist:0,wait:0,hold:0,doors:[0,0,0,0],trunk:0,people:[],away:0,lamp:{},pitch:0,k:0,gear:1,yaw,x:st.x-Math.sin(yaw)*o,z:st.z-Math.cos(yaw)*o,y:f.y,layer:0}
   I.slots.push(c);I.parked[c.slot]=1;I.cars.push(c);st.car=c;f.free--}
  for(const f of only?[only]:[...S.floors.slice(1),S.floors[0]])for(const st of only?f.stalls.slice().sort(()=>R()-.5):f.stalls){
   if(st.car||st.bay||st.reserved41?.())continue
   if(only&&filled(only)>=upto)return
   const p=(st.t==='장애인'?.38:st.t==='임산부'?.45:st.t==='VIP'?.5:st.t==='전기차'?.62:fill)*sc;if(R()>p)continue
   const small=st.t==='경차'||st.w<2.4||st.d<4.9;let got=null
   for(let n=0;n<14&&!got;n++){
    const key=st.t==='전기차'?(n<9&&odd30(st)?of(['tivoli','seltos','bmw3']):'ev6'):small||n>11?of(['morning','spark','ray']):n>8?of(['tivoli','seltos','bmw3']):of(names.filter(k=>k!=='ev6'&&(KIND[k]!==0||R()<.35))),q=types.find(t=>t.key===key)
    if(q.size[2]>st.d-.12||q.size[0]>st.w-(q.size[0]>1.92?.74:.6))continue
    let kind=KIND[key],ways=kind<0?[]:st.way.filter(w=>w[0]===kind);if(!ways.length)continue   // 나갈 수 없는 자리에는 안 세움(모든 차가 언젠가 떠남)
    const park=false,m=park?(R()<.5?1:0):(ways=ways.filter(w=>w[1]===(R()<.5?1:0)).concat(ways))[0][1],way=park?null:ways[0]
    let x,z,yaw;if(!park)[x,z,yaw]=PK.stallPose(st,kind,m,st.lat)
    else{ // 큰 차: 칸 앞줄에서 8 cm 안쪽에 맞춰 곧게
     const o=Math.max(0,st.d/2-.08-q.size[2]/2);yaw=m?Math.atan2(st.fx,st.fz):Math.atan2(-st.fx,-st.fz);x=st.x+st.fx*o+st.sx*st.lat+Math.sin(yaw)*q.rz;z=st.z+st.fz*o+st.sz*st.lat+Math.cos(yaw)*q.rz}
    {const m=nudge(q,PK.KINDS[kind])-q.rz;if(clash(f,st,x+Math.sin(yaw)*m,z+Math.cos(yaw)*m,yaw,q.size))continue}
    got={key,kind:park?3:kind,m,way,park,x,z,yaw}}
   if(!got)continue
   const {key,kind,m,way:w,park,x,z,yaw}=got
   const c={id:++sid,slot:0,kind,stall:st,mode:m,way:w,n:R()<.2?1:R()<.56?2:R()<.84?3:4,state:f.fi?'away':'stored',path:null,s:0,i:0,v:0,roll:0,dist:0,wait:0,hold:0,doors:[0,0,0,0],trunk:0,people:[],away:0,stay:7200+R()*3600,paint:0,lamp:{},back:S.time+(R()<.05?120+R()*400:(f.fi?R()*TURN:1e12)),...(f.fi?{}:{valet:true,back:1e12,since:S.time-R()*3600,gone:true,home:st,homeWay:w}),look:look(key),fixed:park,pitch:0,k:0,gear:1,x,z,yaw}
   c.y=f.y;c.layer=f.fi;const I=S._;if(spare.length){c.slot=spare.pop();I.slots[c.slot]=c}else{c.slot=I.slots.length;I.slots.push(c)}I.parked[c.slot]=1;I.cars.push(c);st.car=c;f.free--
   if(!park)for(let i=0;i<c.n;i++){const p={id:++spid,car:c,seat:i,f:null,home:f,x:c.x,z:c.z,yaw:c.yaw,v:0,pace:1.12+R()*.28,stuck:0,walked:0,todo:[],mk:-1,cw:null,pose:'away',bag:false,inside:false,role:'손님'};c.people.push(p);I.peds.push(p)}
  }}
 // 미리 세워 둔 차가 나갈 때가 되면 나갈 길이 있는지 먼저 봄. 없으면 계속 세워 둠
 // 발렛: 기사가 승하차 칸 넷 어디로든 몰고 갈 수 있고, 거기서 손님이 나갈 수 있어야 함
 function can(c){if(c.id<500000||c.ok)return true;const bays=BAYS,w=c.stall.way.filter(w=>w[0]===c.kind&&w[1]===c.mode).sort((a,b)=>(b===c.way)-(a===c.way)).find(w=>bays.every(b=>{const q=b.way.find(q=>q[0]===c.kind&&q[1]===1);return q&&S._.pathMove(c.kind,c.stall,w,b,q,1)&&S._.pathOut(c.kind,b,q,1)}))
  if(w){c.way=w;return c.ok=true}c.fixed=true;return false}
 // 발렛 앞: 맡기는 차와 받아 가는 차가 늘 함께 있게 조절. 승하차 칸 넷 가운데 하나는 나오는 차 몫으로 남겨 둠
 const POST=[[311,-44.8,-1.2],[311,-43.5,-1.2],[314.5,-38.05,3.14],[308.5,-38.05,3.14],[316.4,-38.05,3.14],[306.6,-38.05,3.14],[306.2,-36.3,0],[307.45,-36.3,0],[315.8,-36.3,0],[317,-36.3,0],[318.2,-36.3,0]],DESK=[308.7,-35.1]
 let next2=0,order=null // order = 시험용으로 정해 준 손님 차
 const pipe=()=>{const n={go:0,near:0,in:0,drop:0,out:0,lead:0,wait:0,crew:0};for(const c of S._.cars)if(c.valet){const s=c.state;if(c.v>.5&&c.stall.f.fi===0&&Math.abs(c.y-S.floors[0].y)<.1&&Math.abs(c.x-306)<10&&Math.abs(c.z+47)<15)n.go++;if(s==='in'||s==='settle'||s==='unload'||s==='bay'){n.in++;if(s!=='in')n.drop++}else if(s==='stored'&&c.called===false&&!c.gone||s==='move'&&c.stall.bay||s==='ready'||s==='start'){n.out++;if(s!=='stored')n.lead++;if(s==='ready'||s==='start'||s==='move'&&Math.hypot(c.x-306,c.z+51)<20)n.near++;if(!c.keyed||s==='ready')for(const p of c.people)if(p.f&&!p.inside)n.wait++}}for(const c of S._.street)if(c.valet)n.in++
  for(const p of S._.staff)if(p.f&&!p.inside&&p.z<-32)n.crew++;return n}
 // 큰 차(큰 SUV·대형)는 VALET 08에서 안쪽 칸으로 돌아 나갈 자리가 모자라 05~07로만 받음
 const fits=(b,kind)=>kind<4||b.id!=='V08'
 // 들어오는 차는 칸을 정하지 않은 채(soft) 경사로를 내려오다가, 층에 들어서기 전에 그때 빈 칸을 받음 → 칸이 오래 묶이지 않음
 // 맡기는 차는 07·08(들어오자마자 바로 닿음. 05·06은 층을 한 바퀴 더 돌아야 해서 120초), 돌려드리는 차는 05·06
 let BAYS=null;const near1=b=>b.id==='V07'||b.id==='V08',split=()=>{const f=S.floors[0];if(!BAYS){BAYS=f.bays.slice();f.bays=BAYS.filter(b=>!near1(b))}}
 const take2=o=>{const f=S.floors[0],all=f.bays,b=of(BAYS.filter(b=>fits(b,o.kind)&&near1(b))),was=b.car;f.bays=[b];b.car=null;let c=null;try{c=S.arrive(o)}finally{f.bays=all;b.car=was}if(c)c.soft=true;return c}
 // 빈 칸이 아직 없으면 층 들머리(나란한 길 밖)에서 서서히 멈춰 기다림. 정 안 되면(25초) 05·06이라도 받음
 const calmV=(P,at)=>{P.V0=P.V.slice();for(let i=0;i<P.n&&P.S[i]<=P.S[at];i++)P.V[i]=Math.min(P.V[i],Math.sqrt(1.6*Math.max(0,P.S[at]-.4-P.S[i])))}
 function assign(){const f=S.floors[0];for(const c of S._.cars)if(c.soft&&c.path){const P=c.path,fl=P.marks.floor,far=P.S[fl]-c.s;if(far>95)continue
   const L=BAYS.filter(b=>!b.car&&fits(b,c.kind)),big=S._.cars.some(q=>q!==c&&q.soft&&q.kind>3&&q.id<c.id),N1=L.filter(b=>near1(b)&&(c.kind>3||b.id==='V08'||!big)),b=N1.find(b=>b.id==='V08')||N1[0]||S.time-(c.h0??1e9)>25&&of(L)
   let ok=false;if(b&&b===c.stall)ok=true
   else if(b&&c.c<fl-2){const w=b.way.filter(w=>w[0]===c.kind).sort((p,q)=>p[1]-q[1])[0],N=w&&S._.pathIn(c.kind,b,w)
    // 층에 들어서기 전까지는 같은 길이라 그대로 갈아 끼움
    if(N&&N.marks.floor===fl&&N.zones[0].a>c.c+1&&Math.abs(N.X[c.c]-P.X[c.c])+Math.abs(N.Z[c.c]-P.Z[c.c])<1e-6){for(const k of P.list)f.load[k]--;for(const k of N.list)f.load[k]++;c.path=N;c.stall=b;c.way=w;c.mode=w[1];ok=true}}
   if(ok){c.stall.car=c;c.soft=false;c.hold=0;if(P.V0)P.V.set(P.V0)}
   else{let at=fl;while(at&&P.S[fl]-P.S[at]<12)at--;if(!P.V0&&far<24)calmV(P,at);if(c.s>P.S[at]-.6){c.hold=.3;c.h0??=S.time}}}}
 // 앞에 나가는 줄이 있으면 시동만 걸어 두고 칸에서 기다림(길에 줄을 세우지 않음)
 function queue(){const n=[0,0,0,0];for(const c of S._.cars)if(c.state==='out'&&!c.up)n[c.stall.f.fi]++
  for(const c of S._.cars)if(c.state==='start'&&c.until<S.time+.6){const k=c.stall.f.fi;if(n[k]>=(H?.rush?LINE38:LINE)[k]&&(c.sat=(c.sat||0)+1)<400)c.until=S.time+.9;else{c.until=Math.min(c.until,S.time);n[k]++}}}
 const LINE=[2,3,3,3],LINE38=[4,6,6,6]
 function valet(){if(!S._.staff.length||S.time<next2)return;next2=S.time+1.5;const f=S.floors[0],n=pipe(),full=1-f.free/f.room,V=H?.6*H.fill:0
  // 문 닫는 때는 맡기는 차가 없으므로 돌려드리는 칸을 셋으로(05~07)
  if(H)f.bays=BAYS.filter(b=>H.rush?b.id!=='V08':!near1(b))
  // 내려오는 데 80초쯤 걸리므로, 그때 빌 칸이 있을 때만 새 차를 들임(길에서 칸을 기다리지 않게)
  const soon=b=>{const c=b.car;if(!c)return true;if(c.state==='in'||c.state==='settle'||c.state==='unload')return false;return c.state!=='bay'||S.time-(c.tb??=S.time)>25},soft=S._.cars.concat(S._.street).filter(c=>c.soft).length,open=BAYS.filter(b=>near1(b)&&soon(b))
  if(!H?.shut&&open.length>soft&&n.in<4&&full<(H?Math.min(.74,V+.14):.74)&&S._.jobs.length<4){if(order){const g=order,c=take2({pickNoise:2,...g,kind:KIND[g.key]});if(c){order=null;c.look=look(g.key);if(g.paint!==undefined)c.look.paint=g.paint;postMessage({guest:{id:c.id,stall:c.stall.id}})}return}
   const big=soft>0||!open.some(b=>b.id==='V07'),k=of(names.filter(n=>KIND[n]>=0&&n!=='ev6'&&!(big&&KIND[n]>3)&&(KIND[n]!==0||R()<.35))),c=take2({floor:'B2',stay:1e12,kind:KIND[k],n:R()<.2?1:R()<.6?2:R()<.7?3:4});if(c)c.look=look(k);next2=S.time+15;return}
  if(H?.rush?n.out<5&&n.wait<9&&full>V-.1:(n.out<2||n.out<3&&n.wait<5)&&full>(H?Math.max(.03,V-.15):.45)){const c=S._.cars.filter(c=>c.valet&&!c.trip&&c.state==='stored'&&c.gone&&!c.fixed&&!(c.back<1e11)&&((c.since??=S.time)<S.time-900||H?.rush)).map(c=>[(S._.pathMove(c.kind,c.stall,c.way,BAYS[1],BAYS[1].way.find(q=>q[0]===c.kind&&q[1]===1),1)?.cost??1e4)+R()*25,c]).sort((a,b)=>a[0]-b[0])[0]?.[1];if(c&&can(c)){c.back=S.time;next2=S.time+(H?.rush?6:14)}}}
 // 문 열어 드리기: 차가 서면 기사가 먼저 문 앞에 가서 서고, 손님은 그때 문을 엶(기사 손이 문에). 내리면 문을 닫고 칸 뒤로 가서 열쇠를 받음
 // 운전석 문이 열리는 쪽(엔진의 spot 과 같은 규칙)과 그 문 앞쪽에 기사가 설 자리
 function side(c){const k=PK.KINDS[c.kind],st=c.stall,out=c.mode===1,rl=st.room[out?0:1]-k.w/2,rr=st.room[out?1:0]-k.w/2,s=Math.sin(c.yaw),q=Math.cos(c.yaw),W=(l,v)=>[c.x+q*l+s*v,c.z-s*l+q*v]
  const L=rl>=.5||rl>=rr,Rr=rr>=.5||rr>rl;for(const sg of L?[1,-1]:[-1,1]){if(sg<0&&!Rr)continue;const room=sg>0?rl:rr,[ox,oz]=W(sg*(k.w/2+Math.max(.24,Math.min(room/2,.42))),k.wb*.5-.22),u=(ox-st.x)*st.sx+(oz-st.z)*st.sz,g=-(st.d/2+.62),fx=st.x+st.fx*g+st.sx*u,fz=st.z+st.fz*g+st.sz*u,w=st.f.walk[Math.floor((fx-PK.GX)/PK.CG)+PK.NX*Math.floor((fz-PK.GZ)/PK.CG)]
   if(!(w>0&&w!==2))continue;const [x,z]=W(sg*(k.w/2+.80),k.wb*.5+1.02);return {fx,fz,x,z,h:Math.atan2(-sg*q*.8-s*.6,sg*s*.8-q*.6)}}
  return null}
 // B2 장면은 주차 시뮬레이션의 빈 틈과 문 잠금을 그대로 쓴다. 미리 돌릴 때는 켜지 않는다.
 let momentsB2=false
 const chanceB2=(c,n)=>((Math.imul(c.id,79)+n*43)>>>0)%100
 function beatsB2(){
  const stop=(id,t,extra={})=>[{k0:'call',f:p=>{p.v=0;p.playB2={id,start:S.time,t,...extra}}},{k0:'wait',t},{k0:'call',f:p=>{p.playB2=null}}]
  const face=h=>({k0:'face',h}),door=(i,to,open)=>({k0:'door',i,to,open})
  for(const c of S._.cars){
   // V52 이미 아래층을 향하는 차만. 전용 길로 꺾기 전 천천히 살핀 뒤 원래 경사로로.
   if(!c.valet){
    if(c.state==='in'&&c.stall.f.fi===1&&!c.slowB2&&c.s>117&&c.s<136&&chanceB2(c,52)<10){
     c.slowB2=true
     const P=c.path
     for(let j=c.i;j<P.n&&P.S[j]<159;j++)P.V[j]=Math.min(P.V[j],Math.sqrt(.04+2*Math.max(0,Math.abs(P.S[j]-151)-.32)))
    }
    continue
   }
   if(c.state==='bay'&&!c.checkB2){
    c.checkB2=1
    // V7·8 앞문을 닫은 뒤 같은 쪽 뒷문으로. 차 틈의 잠금은 열고 닫기가 다 끝나야 풀린다.
    const child=c.people.length>=3,n=child?1:0,p=c.people[n],q=p.todo,i=q.findIndex(t=>t.k0==='out'),o=q[i]?.o
    // V9 앞의 손님은 보행로 쪽에서 접은 유모차를 건네받고 승강기로 간다.
    if(child&&c.mode===1&&chanceB2(c,9)<60){
     const driver=c.people[0],walk=driver.todo.map(t=>t.k0).lastIndexOf('walk')
     if(walk>=0){
      c.pramB2=true
      driver.todo.splice(walk,0,{k0:'walk',x:c.stall.px+.16,z:c.stall.pz-.52,tol:.11},face(c.yaw),
       {k0:'until',f:()=>{driver.v=0;if(S.time>(c.pramEndB2??=S.time+45))c.pramB2=false;return !c.pramB2}})
     }
    }
    if(o&&chanceB2(c,child?8:7)<(child?30:15)&&o.ok&&(!child||c.people[2].todo.find(t=>t.k0==='out')?.o.sd===o.sd)){
     const d=PK.KINDS[c.kind].wb*.37,side=o.sd==='L'?1:-1,m=o.door+2,h=c.yaw-side*Math.PI/2
     const back={k0:'line',x:o.ox-Math.sin(c.yaw)*d,z:o.oz-Math.cos(c.yaw)*d,v:.68}
     if(child){
      // 같은 쪽 뒷자리. 2번 탑승자의 하차·퇴장 순번은 유지하고, 동반자가 안은 동안 따로 걷지 않는다.
      const kid=c.people[2],tasks=kid.todo
      const turn=tasks.find(t=>t.k0==='call'),go=tasks[tasks.length-1]
      if(!turn||go?.k0!=='call'||turn===go)continue
      kid.todo=[tasks[0],turn,{k0:'until',f:()=>!p.f},{k0:'vanish'},go]
      c.kidSideB2=side
     }
     q.splice(i+2,0,back,face(h),door(m,o.open,o.open),...stop(child?8:7,child?9:4.5),
      {k0:'call',f:()=>{if(child)p.hugB2=true;else p.purseB2=true}},door(m,0,o.open))
    }
   }
   if(c.state==='rest'&&!c.called&&!c.stopB2&&chanceB2(c,17)<3){
    c.stopB2=S.time;c.until+=11 // V17 등 두 번, 설명을 보고 길게 누름
   }
   if(c.state==='stored'&&!c.gone&&c.called===false&&c.cakeB2===undefined){
    const g=c.people[1]
    c.cakeB2=!!g&&!g.bag&&c.id%200!==35&&chanceB2(c,32)<45
   }
   if(c.state==='ready'&&!c.backB2){
    c.backB2=1
    // V35 늦은 동승자를 발견하면 승차 칸을 떠나기 전에 기다린다.
    const p=c.people[1]
    if(p&&p.f&&p.todo[0]?.k0==='until'&&(c.id%200===35)){
     p.todo.splice(1,0,{k0:'until',f:()=>c.aboard===c.people.length-1||S.time>c.lateEndB2},
      face(Math.atan2(c.x-p.x,c.z-p.z)),...stop(35,7))
     c.lateB2=p;c.lateEndB2=S.time+60
    }
    // V36 옆 칸에도 흰 차가 나온 경우에만 표를 다시 대조한다.
    const white=v=>v.look&&types[v.look.type].cat[0].includes(v.look.paint),g=c.people[0]
    if(white(c)&&g?.f&&g.todo[0]?.k0==='until'){
     const a=BAYS.find(b=>b!==c.stall&&b.car?.state==='ready'&&white(b.car))
     if(a&&Math.abs(a.z-c.stall.z)<4){
      const x=310.13,z=(a.z+c.stall.z)/2;c.compareB2=true
      g.todo.splice(1,0,{k0:'walk',x,z,tol:.16},face(Math.atan2(a.x-x,a.z-z)),...stop(36,4),
       {k0:'walk',x:c.stall.px+.42,z:c.stall.pz-.42,tol:.12},face(0),{k0:'call',f:()=>{c.compareB2=false}})
     }
    }
   }
   if(c.state==='start'&&c.waveB2===undefined&&chanceB2(c,34)<40){
    c.waveB2=S.time;c.until=Math.max(c.until,S.time+5)
   }
  }
  for(const p of S._.staff){
   const c=p.car,q=p.todo
   if(!c.valet||c.state!=='bay'||!c.keyed||c.shot||q[0]?.k0!=='walk'||!q[0].k)continue
   const i=q.findIndex(t=>t.k0==='in'),o=q[i]?.o
   if(!o)continue
   const sd=o.sd==='L'?1:-1,side=c.yaw-sd*Math.PI/2,front=c.mode===1?c.yaw:c.yaw+Math.PI
   const before=[],handle=[]
   // V9 짐칸이 승객 길 쪽으로 열린 칸만. 닫고 나서 운전석으로 간다.
   if(c.pramB2){
    const driver=c.people[0]
    before.push({k0:'walk',x:c.stall.px+.16,z:c.stall.pz+.52,tol:.11},face(front),{k0:'trunk',to:1},
     {k0:'call',f:()=>{driver.catchB2=S.time}},...stop(9,10),{k0:'call',f:()=>{driver.strollB2=true;c.pramB2=false}},{k0:'trunk',to:0})
   }
   // V6 앞·옆·뒤 4컷. 길 쪽으로 돌지 않고 문 앞과 운전석 틈에서 양 끝을 본다.
   if(!H?.rush&&chanceB2(c,6)<80){
    const shot=(h,frame)=>[face(h),...stop(6,2.1,{frame})]
    before.push(...shot(front,0),...shot(front+sd*.34,1))
    handle.push(...shot(side+sd*.7,2),...shot(side-sd*.65,3))
   }
   // V57 짐칸이 아닌 보행로 쪽 앞판에서 휴대용 전원 연결
   if(!c.mode&&chanceB2(c,57)<2){
    before.push({k0:'walk',x:c.stall.px-.03,z:c.stall.pz+.24,tol:.06},face(front),
     {k0:'call',f:()=>{c.jumpB2=S.time}},...stop(57,15),{k0:'walk',x:309.98,z:c.stall.pz+.24,tol:.12})
   }
   if(chanceB2(c,18)<25)q.splice(i+1,0,{k0:'call',f:()=>{c.adjustB2=S.time}},...stop(18,4.5))
   if(handle.length)q.splice(i-1,0,...handle)
   if(before.length){c.shot=1;p.v=0;q.unshift(...before)}
  }
 }
 function greet(){if(momentsB2&&!fi)beatsB2()
  for(const c of S._.cars)if(c.valet&&c.state==='start'&&!c.quick){c.quick=1;c.until=Math.min(c.until,S.time+8+8*R())}
  // 차가 나올 때까지 일행은 승하차 칸 바로 안쪽 승강기 홀 벽 쪽에서 기다림
  for(const c of S._.cars)if(c.valet&&c.called)for(const p of c.people){const t=p.todo[0];if(t?.k0==='walk'&&t.z===-46.95&&t.x>321){const i=Math.round((t.x-321.4)/.95);t.x=311.3+(i%2)*.75;t.z=-50.6-i*.72;t.g=undefined}}
  // 문 앞에 닿기 전에 손님이 먼저 내리거나 좁은 틈에서 마주치면, 하던 마중을 접고 보행로로 물러섬(서로 막고 서 있지 않게)
  for(const p of S._.staff){const o=p.todo[0]?.g26;if(!o||p.act===4)continue;const c=p.car,d=c.people[0];if(!(p.stuck>2.5||d&&d.f&&Math.hypot(p.x-o.x,p.z-o.z)>.4))continue
   while(p.todo[0]?.g26)p.todo.shift();p.act=0;p.stuck=0;if(c.state==='settle')c.until=Math.min(c.until,S.time+.4)
   if(!p.f.walk[Math.floor((p.x-PK.GX)/PK.CG)+PK.NX*Math.floor((p.z-PK.GZ)/PK.CG)])p.todo.unshift({k0:'line',x:o.fx,z:o.fz,v:1.1,out:1})}
  for(const p of S._.staff){const c=p.car;if(p.idle&&p.f&&p.todo[0]?.k0==='until'&&Math.hypot(p.x-p.hx,p.z-p.hz)<.6)p.yaw+=Math.max(-.6,Math.min(.6,near(p.yaw,p.face)));if(!c||!c.id)continue
   if(c.state==='settle'&&!c.met&&p.todo[0]?.k0==='walk'){const o=side(c),v=c;if(!o){c.met=1;continue}
    c.met=1;c.turn=0;c.until=S.time+24
    const G=[{k0:'walk',x:o.fx,z:o.fz,tol:.2},{k0:'line',x:o.x,z:o.z,v:1.15},{k0:'face',h:o.h},{k0:'call',f:()=>{p.act=4;c.until=S.time+.5}},{k0:'until',f:p=>{p.v=0;return c.turn>=1||S.time>c.until+60}},{k0:'call',f:()=>{p.act=0}},{k0:'wait',t:.6},{k0:'line',x:o.fx,z:o.fz,v:1.1,out:1}];for(const t of G)t.g26=o;p.todo.unshift(...G)}
   // 맡은 차 뒷모습을 태블릿으로 찍어 두고 탐
   if(c.state==='bay'&&c.keyed&&!c.shot&&p.todo[0]?.k0==='walk'&&p.todo[0].k){c.shot=1;p.v=0;p.todo.unshift({k0:'face',h:c.yaw},{k0:'call',f:()=>{p.act=7}},{k0:'wait',t:7+5*R()},{k0:'call',f:()=>{p.act=0}})}
   // 돌려드린 뒤 깊은 인사
   if(c.called&&c.keyed&&c.state==='ready'&&!c.bow&&p.todo[0]?.k0==='until'){c.bow=1;p.act=5;p.todo.unshift({k0:'wait',t:2.2},{k0:'call',f:p=>{p.act=0}})}}}
 // 층을 여는 순간: 맡기는 차·받아 가는 차·기다리는 손님·기사가 다 보일 때까지 조금 더 돌림(길어야 4분어치)
 const show=n=>H?.rush?n.near>=1&&n.wait>=2&&n.crew>=3:H&&(H.shut||H.fill<.5)?n.crew>=3:n.go>=1&&n.drop>=1&&n.near>=1&&n.wait>=4&&n.wait<=7&&n.crew>=3
 function open2(){if(!S._.staff.length||!rate)return;const t=performance.now();for(let i=0;i<480&&!show(pipe())&&performance.now()-t<6000;i++)go(.5)}
 function ready(){for(const c of S._.cars)if(c.id>500000&&!c.ok&&c.state==='away'&&c.back<S.time+2){const w=[c.way,...c.stall.way.filter(w=>w!==c.way&&w[0]===c.kind&&w[1]===c.mode)].find(w=>S._.pathOut(c.kind,c.stall,w,1));if(w){c.way=w;c.ok=true}else{c.back=1e12;c.fixed=true}}}
 // 승강기: 문이 다 열린 뒤에 칸 안으로 걸어 들어가고, 칸 안에서 걸어 나옴.
 // 화면이 문 소식을 안 보내면(시험·빨리 감기) 6초, 보내는데도 90초 안 오면 칸에 안 들어가고 문 앞에서 마침
 let lifts={},liftAt=-99,want=new Set()
 const inside=e=>({n:e.n,x:e.x+Math.sin(e.yaw)*1.7,z:e.z+Math.cos(e.yaw)*1.7,yaw:e.yaw})
 const hold=(e,late)=>({k0:'until',f:p=>{p.v=0;p.lt??=S.time;want.add(e.n);const open=(lifts[e.n]||0)>.86,wait=S.time-p.lt>(S.time-liftAt<2?90:6);if(!open&&!wait)return false;if(!open)late(p.todo);p.lt=undefined;return true}})
 function ride(){want=new Set();for(const p of S._.peds){const q=p.todo;if(!q.length||q.r26===true)continue;q.r26=true
   let i=q.findIndex(t=>t.k0==='vanish');if(i>=0&&p.car.ev){const e=p.car.ev,o=inside(e);q.splice(i,0,hold(e,L=>L.splice(1,1)),{k0:'line',x:o.x,z:o.z,v:.95})}
   i=q.findIndex(t=>t.k0==='emerge');if(i>=0){const e=q[i].e;q[i].e=inside(e);q.splice(i+1,0,{k0:'line',x:e.x,z:e.z,v:.95});q.splice(i,0,hold(e,L=>{L[1].e=e;L.splice(2,1)}))}}}
 // 유도 직원: 손님이 직접 세우는 층마다 셋. 들어오는 길에서 가까운 갈림길 모퉁이 보행로에 서서, 오는 차에게 갈 쪽을 가리킴
 // 직원이 서도 둘레 보행로가 끊기지 않나(0.55 m 를 빼고도 3 m 안 걷는 자리가 한 덩어리)
 function passable(f,k){const {CG,NX}=PK,r=Math.ceil(3/CG),id=(i,j)=>k+i+NX*j,free=(i,j)=>Math.hypot(i,j)<=r&&f.E[id(i,j)]&&Math.hypot(i,j)*CG>.55
  let n=0,s=null;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(free(i,j)){n++;s??=[i,j]}if(!s)return false
  const q=[s],seen=new Set([s.join()]);for(let h=0;h<q.length;h++)for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]]){const i=q[h][0]+a,j=q[h][1]+b,t=i+','+j;if(!seen.has(t)&&free(i,j)){seen.add(t);q.push([i,j])}}
  return q.length>n*.97}
 const guides=[],near=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
 function post(){let id=9900000;const {CG,GX,GZ,NX,NN}=PK
  for(const f of S.floors){if(!f.fi)continue;const L=f.d.in,l=f.lines[L.line],ex=l.x+l.ux*L.a,ez=l.z+l.uz*L.a,got=[]
   const at=[...f.nodes].filter(n=>n.x1-n.x0>6&&n.z1-n.z0>6).map(n=>({n,d:Math.hypot((n.x0+n.x1)/2-ex,(n.z0+n.z1)/2-ez)})).sort((a,b)=>a.d-b.d)
   for(const {n}of at){if(got.length>2)break;const mx=(n.x0+n.x1)/2,mz=(n.z0+n.z1)/2;if(got.some(g=>Math.hypot(g.x-mx,g.z-mz)<30))continue
    let b=null,bs=1e9;for(let a=0;a<f.n;a++){const k=f.at[a];if(f.walk[k]!==1)continue;const x=GX+(k%NX+.5)*CG,z=GZ+(Math.floor(k/NX)+.5)*CG,d=Math.hypot(x-mx,z-mz);if(d<3||d>9.5||d>bs)continue
     // 둘레 0.4 m 가 모두 보행로이고, 횡단보도·출입문·승강기에서 1.2 m 넘게 떨어진 곳
     let ok=true;const m=Math.ceil(1.2/CG);for(let i=-m;i<=m&&ok;i++)for(let j=-m;j<=m;j++){const h=Math.hypot(i,j)*CG,w=f.walk[k+i+NX*j];if(h<1.2&&w===2||h<.4&&w!==1){ok=false;break}}
     if(ok&&f.d.doors.every(o=>Math.hypot(o.x-x,o.z-z)>2.4)&&passable(f,k)){b={x,z};bs=d}}
    if(!b)continue;got.push(b)
    // 걷는 사람이 직원 자리를 돌아가게 그 둘레를 비싼 길로 침
    for(let a=0;a<f.n;a++){const k=f.at[a],h=Math.hypot(GX+(k%NX+.5)*CG-b.x,GZ+(Math.floor(k/NX)+.5)*CG-b.z);if(h<.9)f.cost[a]+=h<.55?120:40}
    f.fields.clear();const none={id:0,slot:0,stall:{f,id:'-'},people:[],state:'-',kind:0}
    const p={id:++id,car:none,seat:0,f:null,home:f,x:b.x,z:b.z,yaw:0,v:0,pace:1.2,stuck:0,walked:0,mk:-1,cw:null,pose:'away',bag:false,inside:false,role:'유도 직원',hx:b.x,hz:b.z,face:Math.atan2(mx-b.x,mz-b.z),act:0,aim:0}
    p.todo=[{k0:'emerge',e:{x:b.x,z:b.z,yaw:p.face+Math.PI}},{k0:'until',f:stand}];p.todo.r26=true;S._.peds.push(p);guides.push(p)}}}
 const stand=p=>{p.v=0;return false}
 function direct(dt){for(const p of guides){const f=p.f,t=p.todo[0];if(!f||!t||t.k0!=='until')continue
   if(Math.hypot(p.x-p.hx,p.z-p.hz)>.5&&p.stuck<1){p.act=0;p.todo.unshift({k0:'walk',x:p.hx,z:p.hz,keep:1,tol:.25});continue}
   let c=null,b=15;for(const q of S._.cars){if(q.state!=='in'||q.stall.f!==f||!q.path||q.v<.3||Math.abs(q.y-f.y)>.1)continue;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<b&&dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>1.5){c=q;b=d}}
   let want=p.face
   if(c){const P=c.path;let j=c.i;while(j<P.n-1&&P.S[j]<c.s+b+9)j++;want=Math.atan2(c.x-p.x,c.z-p.z);p.act=3;p.aim=Math.atan2(P.X[j]-p.x,P.Z[j]-p.z);p.busy=S.time+1.2}
   else if(S.time>(p.busy||0))p.act=0
   p.yaw+=Math.max(-2.6*dt,Math.min(2.6*dt,near(p.yaw,want)))}}
 // 내 차 찾기: 셋에 하나는 정산기 화면에서 차 자리를 짚어 보고 → 걸어가다 기둥 번호를 한 번 올려다보고 → 차가 보이는 14 m 안에서 멈춰 열쇠를 누름(깜빡이 세 번). 나머지는 걸으면서 열쇠를 누름
 const inP=(p,x,z)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const u=p[i],v=p[j];if((u[1]>z)!==(v[1]>z)&&x<(v[0]-u[0])*(z-u[1])/(v[1]-u[1])+u[0])r=!r}return r}
 const seen=(f,p,c)=>{for(let u=.02;u<.98;u+=.04){const x=p.x+(c.x-p.x)*u,z=p.z+(c.z-p.z)*u;for(const q of f.d.solid)if(inP(q,x,z))return false}return true}
 function find(){for(const c of S._.cars){if(c.state!=='return'||c.valet)continue;const p=c.people[0],t=p?.todo[0];if(!p?.f||!t)continue;c.lost??=c.id%3===0
   if(c.lost&&p.pose==='pay'&&t.left<5.5&&!c.ask){c.ask=1;p.act=8;p.aim=p.yaw}
   if(p.act===8&&t.k0!=='pay')p.act=0
   if(!c.paid||t.k0!=='walk')continue
   const d=Math.hypot(p.x-c.x,p.z-c.z),on=p.f.walk[Math.floor((p.x-PK.GX)/PK.CG)+PK.NX*Math.floor((p.z-PK.GZ)/PK.CG)]
   // 기둥 번호: 차가 아직 멀 때 14 m 안에 보이는 기둥을 보고 1.8초 멈춤
   if(c.lost&&!c.pillar&&d>16&&(on===1||on===3)&&S.time>(c.look2??=S.time+3)){const q=p.f.d.cols.map(o=>[(o[0]+o[2])/2,(o[1]+o[3])/2]).find(([x,z])=>{const h=Math.hypot(x-p.x,z-p.z);return h<14&&h>.7&&Math.abs(near(p.yaw,Math.atan2(x-p.x,z-p.z)))<1.3&&seen(p.f,p,{x,z})})
    if(q&&!p.f.peds.some(o=>o!==p&&!o.inside&&Math.hypot(o.x-p.x,o.z-p.z)<1.1)){c.pillar=S.time;const h=Math.atan2(q[0]-p.x,q[1]-p.z);p.v=0;p.todo.unshift({k0:'face',h},{k0:'call',f:p=>{p.act=9;p.aim=h}},{k0:'wait',t:1.8},{k0:'call',f:p=>{p.act=0}});continue}}
   if(c.beep||d>14||d<3||on===2||!seen(p.f,p,c))continue
   c.beep=S.time;if(d>8&&c.lost){p.v=0;p.todo.unshift({k0:'wait',t:3.4})}}}
 // ── 여정 잇기(page 쪽 Cars26.trips): 손님이 차에서 승강기로, 다시 승강기에서 차로 ──
 const known=new Map(),tell=o=>postMessage({trip:{t:S.time,...o}})
 const card=c=>({car:c.id,key:types[c.look.type].key,paint:c.look.paint,floor:c.stall.f.key,stall:(c.home||c.stall).id,n:c.n,valet:!!c.valet,state:c.valet&&c.state==='stored'&&c.gone?'away':c.state,held:!!c.trip})
 function trips(){const now=new Set()
  for(const c of S._.cars){if(!c.n||c.ghost)continue;now.add(c.id);let k=known.get(c.id);if(!k)known.set(c.id,k={up:c.id>500000?Array(c.n).fill(1):[],parked:c.id>500000,was:c.state})
   if(!k.parked&&(c.state==='unload'||c.state==='bay'||c.state==='away')){k.parked=true;if(!c.look)dress(c);tell({type:'parked',...card(c)})}
   for(const p of c.people){const i=p.seat;if(!k.up[i]&&p.pose==='away'&&!p.f){k.up[i]=1;tell({type:'up',car:c.id,seat:i,floor:c.stall.f.key,lift:c.ev?.n||null})}
    else if(k.up[i]&&p.f&&p.pose!=='away'){k.up[i]=0;tell({type:'down',car:c.id,seat:i,floor:c.stall.f.key,bag:!!p.bag})}}
   if(k.was!==c.state){if(c.state==='out')tell({type:'leaving',car:c.id,floor:c.stall.f.key});k.was=c.state}}
  for(const id of known.keys())if(!now.has(id)){known.delete(id);tell({type:'left',car:id})}}
 // 미리 세워 둔 차는 나갈 길이 있는지 먼저 봄. 없으면 목록에서도 빠짐
 const road=c=>{if(c.valet)return can(c);if(c.id<500000||c.ok)return true;const w=c.stall.way.find(w=>w[0]===c.kind&&w[1]===c.mode&&S._.pathOut(c.kind,c.stall,w,1));if(w){c.way=w;return c.ok=true}c.fixed=true;return false}
 function trip(q){const c=S._.cars.find(c=>c.id===q.car)||S._.street.find(c=>c.id===q.car),re=o=>postMessage({trip:{re:q.re,...o}})
  if(q.cmd==='list')return re({cars:S._.cars.filter(c=>c.n&&!c.ghost&&!c.fixed&&(c.state==='away'||c.valet&&c.state==='stored'&&c.gone)&&!(c.back<S.time+60)).map(c=>{if(!c.look)dress(c);return card(c)})})
  if(q.cmd==='book'){const k=KIND[q.key]===undefined?of(names.filter(n=>KIND[n]>=0&&n!=='ev6')):q.key,o={stay:1e12,kind:KIND[k],need:q.need||'x',floor:q.floor||floorFor(),n:Math.max(1,Math.min(5,q.n||2))},a=o.floor==='B2'?take2(o):q.trunk?S.arrive({...o,mode:0})||S.arrive(o):S.arrive(o);if(!a)return re({ok:false,why:'지금 받을 자리 없음'});a.look=look(k);if(q.paint!==undefined)a.look.paint=q.paint;a.trip=1;return re({ok:true,...card(a)})}
  if(!c)return re({ok:false,why:'그 차가 없음'})
  const off=c.state==='away'||c.valet&&c.state==='stored'&&c.gone,coming=c.state==='in'||c.state==='settle'||c.state==='unload'||c.state==='bay'||c.valet&&(c.state==='move'||c.state==='rest')&&!c.called
  if(q.cmd==='hold'){if(!off&&!coming)return re({ok:false,why:'이미 돌아오는 중'});if(!road(c))return re({ok:false,why:'나갈 길 없음'});c.trip=1;c.stay=1e12;if(off)c.back=1e12;return re({ok:true,...card(c)})}
  if(q.cmd==='back'){if(!off)return re({ok:false,why:coming?'아직 다 올라가지 않음':'이미 돌아오는 중'})
   if(!road(c))return re({ok:false,why:'나갈 길 없음'})
   c.trip=2;c.give=Array.from({length:c.n},(_,i)=>+(q.bags?.[i]||0));c.evBack=q.lift||null;c.back=S.time+(q.after||0);return re({ok:true,...card(c)})}
  re({ok:false,why:'모르는 말'})}
 const go=dt=>{trips();ready();hours();guest(dt);ride();direct(dt);find();split();valet();assign();greet();queue();hand48();if(shows41.size)for(const f of shows41.keys())program41(f);S.step(dt);for(const [i,v] of rrFloors)v.step(i===fi)}
 // 로비 물건은 못 지나가게 걷는 표에서 지우고, 정산은 진짜 기계(정산대) 앞에서. 자리는 levels/1910/furniture1910.js 와 같게(바꾸면 여기도)
 // B2 하차 구획 01~04는 표지 전용, 05~08은 실제 승하차와 주차 경로에도 쓰인다.
 function apron41b(d){
  for(const s of d.stalls)if(s.t==='승차'&&/^V0[5-8]$/.test(s.id)){
   s.x-=.4
   // 대형차의 전진 진입 중 직선이 25 cm 미만인 경우에는 기존 후진 경로를 쓴다.
   s.way=s.way.filter(w=>w[0]!==5||w[1]!==0)
  }
  // 하차선 앞의 서행 차로를 남으로 60 cm 이동. 경사로가 끝난 뒤 S자 양쪽 각만 줄인다.
  const lane=4,entry=d.in
  d.lines[lane].z=-40.15
  entry.ops[5][1]=-.242798621
  entry.ops[7][1]=.242798621
  entry.a=.3689434
  for(const m of d.moves)if(m[0]===lane&&m[1]===0)m[3]-=.6
  for(const b of d.bands){
   if(b[0]===303.6&&b[1]===-45.8){b[0]=309.1;b[3]=-43.7}
   else if(b[0]===308.9&&b[1]===-59.7)b[0]=308.5
   else if(b[0]===303.4&&b[2]===308.9){b[0]-=.4;b[2]-=.4}
  }
  d.bands.push([303.6,-45.8,309.1,-43.8])
 }
 // 통로 42. 배정 전 원장에서 한 칸을 비운다. 옆 차와 나눠 쓰는 문 여유 폭은 배열 순번을 참조한다.
 function solidify(d,L,apron=false,clearId){
  const at=d.stalls.findIndex(s=>s.id===clearId),bay=d.stalls[at]
  if(at>=0){
   d.stalls.splice(at,1)
   for(const s of d.stalls)for(const edge of s.side){
    if(edge.n===at){delete edge.n;edge.free=bay.w}
    else if(edge.n>at)edge.n--
   }
  }
  d.fixed38=d.cols.concat(L)
  for(const s of d.stalls)if(s.t==='전기차')for(const w of [0,.5,-.5]){
   const x=s.x-s.fx*(s.d/2-(w?.42:.2))+s.fz*w,z=s.z-s.fz*(s.d/2-(w?.42:.2))-s.fx*w
   const a=w?.075:s.fx?.14:.2,b=w?.075:s.fx?.2:.14
   d.fixed38.push([x-a,z-b,x+a,z+b])
  }
  const {CG,GX,GZ,NX}=PK,w=[];for(let t=d.walk.split(' '),i=0;i<t.length;i+=2){const v=parseInt(t[i],36);for(let n=parseInt(t[i+1],36);n--;)w.push(v)}
  // 네 칸 모두 동향. 북·남·서 경계는 벽과 옆 차에서 띄우고 기존 동쪽 보행 띠로 잇는다.
  if(bay){
   const {x,z,w:width,d:depth}=bay
   const start=c=>Math.ceil(c/CG-.5)
   for(let j=start(z-width/2+.35-GZ);j<=Math.floor((z+width/2-.35-GZ)/CG-.5);j++)
    for(let i=start(x-depth/2+.35-GX);i<=Math.floor((x+depth/2+CG-GX)/CG-.5);i++)
     if(!w[i+NX*j])w[i+NX*j]=1
  }
  if(apron){
   // 원래 보행로에서 새로 비워진 쪽만 확장한다. 기존 출입구, 벽, 횡단보도 코드는 유지한다.
   const extend=(x0,z0,x1,z1)=>{
    for(let z=z0;z<z1;z+=CG)for(let x=x0;x<x1;x+=CG){
     const k=Math.floor((x-GX)/CG)+NX*Math.floor((z-GZ)/CG)
     if(!w[k])w[k]=1
    }
   }
   extend(303.75,-44.75,331.75,-43.75)
   extend(308.5,-59.25,309,-45.75)
  }
  for(const [x0,z0,x1,z1]of L)for(let i=Math.floor((x0-GX+.03)/CG);i<=Math.floor((x1-GX-.03)/CG);i++)for(let j=Math.floor((z0-GZ+.03)/CG);j<=Math.floor((z1-GZ-.03)/CG);j++)w[i+NX*j]=0
  const o=[];for(let i=0;i<w.length;){let n=i;while(n<w.length&&w[n]===w[i])n++;o.push(w[i].toString(36),(n-i).toString(36));i=n}d.walk=o.join(' ')}
 function counters(D){const f=D.floors
  if(D.way41b)apron41b(f.B2)
  solidify(f.B2,[307.45,317].map(x=>[x-2.4,-35.8,x+2.4,-35.1]),D.way41b,'S-17');f.B2.pay=[[...DESK,0,1]]
  const L=[],P=[],at=(x,z,a,b)=>L.push([x-a,z-b,x+a,z+b]),seat=(x,z,nx,nz)=>at(x+nx*.3,z+nz*.3,nx?.27:.95,nx?.95:.27),pay=(x,z,nx,nz)=>{at(x+nx*.26,z+nz*.26,nx?.25:.33,nx?.33:.25);P.push([x+nx*.26,z+nz*.26,nx,nz])}
  for(const s of [1,-1]){const X=x=>s>0?x:600-x;for(const z of [-41.9,-37.9,-33.9]){seat(X(269.02),z,s,0);seat(X(D.way41b?274.45:275.35),z,-s,0)}
   pay(X(278.58),-41.4,-s,0);pay(X(278.58),-31.4,-s,0);pay(X(272.35),-4.32,0,-1);for(const [x,z]of [[269.04,-39.96],[278.1,-39.55],[270.43,-31.3],[276.36,-7.55]])at(X(x),z,.3,.3)}
  for(const x of [286.26,312.07])seat(x,13.85,0,1);for(const x of [289.1,309.6])pay(x,13.46,0,1);for(const x of [284.9,313.73])at(x,15.35,.2,.5)
  for(const [x,z]of [[269.26,-44.12],[283.68,-45.12],[315.87,-45.12],[327.51,-44.99],[284.99,14.02],[313.57,14.02],[265.05,-18.12],[331.11,-31.95]])at(x,z,.22,.24)
  // The first motorcycle rack occupies this rectangle on all three plans.
  if(D.mom41)L.push([264.55,-1.20,265.30,.89],[284.744,-26.695,285.57,-25.971],[271.348,-34.636,271.952,-33.969])
  for(const k of ['B3','B4','B5']){solidify(f[k],L,false,k==='B3'?'E-71':'E-35');f[k].pay=P}}
 function stations(){const f=S.floors[0];S._.staff.forEach((p,i)=>{[p.hx,p.hz,p.face]=POST[i];p.pace=1.55+.2*R();const t=p.todo.find(t=>t.k0==='walk');t.x=p.hx;t.z=p.hz;p.todo[0].t=.5+i*3})
  // 기다리는 손님은 출차 화면 밑, 정산대 앞
  f.spots.length=0;for(const [x,z]of [[307.5,-34.1],[306.3,-33.6],[310.4,-34.4],[305.1,-34.1],[307.2,-33.1],[310.7,-33.3],[305.2,-33.1],[315.2,-34.1],[316.4,-33.5],[317.6,-34.1],[318.8,-33.5]])f.spots.push({x,z,m:0,d:f.spots.length,by:null})
  // 정산대에 늘 서 있는 직원 한 명
  const p={id:9890001,car:{id:0,slot:0,stall:{f,id:'-'},people:[],state:'-',kind:0},seat:0,f:null,home:f,x:0,z:0,yaw:0,v:0,pace:1.2,stuck:0,walked:0,mk:-1,cw:null,pose:'away',bag:false,inside:false,role:'발렛 직원',act:0};p.todo=[{k0:'emerge',e:{x:DESK[0]+.1,z:-36.3,yaw:Math.PI}},{k0:'until',f:stand}];p.todo.r26=true;S._.peds.push(p)}
 const NF=20
 // 모형 앞뒤가 계산에 쓴 네모 밖으로 나가지 않게 몇 cm 옮김(그랜저는 뒤가 2.5 cm 더 김)
 const nudge=(q,k)=>{const a=q.size[2]/2+q.rz-k.ro,b=k.l-k.ro-(q.size[2]/2-q.rz);return a>b?(a+b)/2:a>0?a:b<0?b:0}
 // B3~B5. Use the same pedestrian cells, turning, crossing priority and
 // vehicle reservations as garage customers. No second clock or path solver.
 const shows41=new Map()
 function walking41(f,x,z){
  const {GX,GZ,CG,NX}=PK,i=Math.floor((x-GX)/CG)+NX*Math.floor((z-GZ)/CG)
  return !!f.E[i]&&(f.walk[i]===1||f.walk[i]===4)
 }
 // Side access only. Both the worker footprint and the visible car are
 // checked. Never displace a customer, a vehicle, or occupy a neighbour bay.
 function bays41(f,jobs){
  const {sin,cos,atan2,hypot,abs}=Math
  const used=[]
  const candidate=(c,side,s=0)=>{
   const t=types[c.look.type],a=c.yaw,X=cos(a)*side,Z=-sin(a)*side,F=sin(a),B=cos(a)
   const m=nudge(t,PK.KINDS[c.kind])-t.rz,x=c.x+F*m,z=c.z+B*m
   function pt(v){
    for(let gap=.475;gap<.86;gap+=.025){
     const r=t.size[0]/2+gap,px=x+X*r+F*v,pz=z+Z*r+B*v
     if(!walking41(f,px,pz))continue
     if(f.d.fixed38.some(([u,w,U,W])=>hypot(Math.max(0,u-px,px-U),Math.max(0,w-pz,pz-W))<.54))continue
     if(f.d.doors.some(o=>hypot(o.x-px,o.z-pz)<2.2))continue
     if(f.d.cross.some(o=>hypot(o.x-px,o.z-pz)<o.L/2+1.0))continue
     if(used.some(([u,w])=>hypot(u-px,w-pz)<4))continue
     if(jobs.list.some(o=>o[2].some(v=>hypot(v[0]-px,v[1]-pz)<2)))continue
     return [px,pz,atan2(-X,-Z)]
    }
   }
   const p=pt(s),q=pt(-1.33),r=pt(.90)
   if(!p||!q||!r)return
   const stop=(v,n,d)=>[...v,d,n,c.id,side]
   const clean=[[p,31,20],[q,32,14],[r,31,13]]
   const guest=[[r,33,4],[p,40,8],[q,34,15],[p,33,8]]
   const lost=[[p,61,16],[r,33,12],[q,61,10],[p,60,9]]
   return {p,x,z,side,stop,clean,guest,lost}
  }
  let i=0
  for(const c of S._.cars){
   if(c.stall.f!==f||c.ghost||c.state!=='away'||!c.look||c.back<S.time+42)continue
   if(c.stall.t||!c.stall.side?.some(s=>s.free>=1.25))continue
   const test=candidate(c,1)||candidate(c,-1)
   if(!test)continue
   const {stop,p}=test
   const a=[test.clean,test.guest,test.lost][i]
   jobs.list.push([20+i,['clean','guest_05','parking'][i],a.map(([p,n,d])=>stop(p,n,d)),.84])
   used.push(p);if(++i===3)break
  }
 }
 function cast41(jobs){
  const f=S.floors[fi]
  if(!fi||!D.mom41||!jobs||jobs.floor!==f.key)return
  f.watch41=true
  if(shows41.has(f))return
  f.test41=f.stalls.filter(s=>s.t==='경차'&&(f.fi===3?['N-27','N-28'].includes(s.id):s.id===(f.fi===1?'E-76':'E-40')))
  for(const s of f.test41)s.reserved41=()=>S._.street.some(c=>c.cin?.probe41===s)||
   S._.cars.some(c=>c.state==='in'&&c.path?.probe41===s&&c.i<=c.path.marks.back41)
  const cast=[]
  shows41.set(f,cast)
  bays41(f,jobs)
  for(const [slot,body,route,pace] of jobs.list){
   // Never seek a replacement spot in the lane when the surveyed plan changes.
   if(!route.every(([x,z])=>walking41(f,x,z)))continue
   const [x,z,h]=route[0],id=7410000+fi*100+slot
   const p={id,home:f,f:null,x,z,yaw:h,v:0,pace:pace||1.05,stuck:0,walked:0,mk:-1,cw:null,pose:'away',bag:false,inside:false,role:'현장',seat:0,
    car:{id:0,slot:0,stall:{f,id:'-'},people:[],state:'-',kind:0},todo:[{k0:'emerge',e:{x,z,yaw:h+Math.PI}}],cast41:{slot,body,route,i:0}}
   p.todo.r26=true
   cast.push(p);S._.peds.push(p)
  }
 }
 // P48 자리 물려받기. 곧 나갈 차 X 의 칸으로 갈 수 있고 앞길이 똑같은 들어오는 차 Y 를 골라, 칸 11 m 앞에서 깜빡이를 켜고 기다리게 함.
 // X 가 빠지고 3초 뒤 Y 의 길을 그 칸 길로 갈아 끼움(assign 과 같은 방식: 지나온 곳까지 두 길이 같을 때만). 20초 안에 안 되면 원래 칸으로 감
 let q48=null,next48=0
 function same48(N,P,to){for(let j=0;j<=to;j++)if(Math.abs(N.X[j]-P.X[j])+Math.abs(N.Z[j]-P.Z[j])>1e-6||Math.abs(N.S[j]-P.S[j])>1e-6)return false;return true}
 function quiet48(c){return c.path.zones.every(z=>!z.on)}
 function hand48(){
  const I=S._
  if(q48){
   const {X,Y,s,N,w,at,P}=q48,gone=X.state==='out'&&X.left||X.path===null
   const drop=why=>{(S.log48??=[]).push([why,Y.v,Y.s,P.S[at],X.state,X.until-S.time,S.time-q48.end+45].map(v=>typeof v==='number'?+v.toFixed(1):v));if(Y.path===P){P.V.set(P.V0);P.V0=null}Y.hold=0;Y.wait48=0;X.bye48=0;q48=null;next48=S.time+6}
   if(Y.path!==P||Y.state!=='in'||S.time>q48.end){drop('끝');return}
   if(Y.s>P.S[at]-.7&&Y.v<.5){Y.hold=.3;q48.stood??=S.time}
   if(X.state==='start'&&!q48.stood)X.until=Math.max(X.until,S.time+1.6) // 나가는 차가 손 인사하고 잠깐 기다려 줌
   if(!gone)return
   q48.t??=S.time
   if(s.car&&s.car!==X||s.reserved41?.()){drop('칸');return}
   if(S.time-q48.t<3||Math.hypot(X.x-s.x,X.z-s.z)<9&&X.path)return
   if(s.car){drop('칸2');return}
   if(!quiet48(Y)||N.zones.some(z=>z.a<=Y.c+1)&&N.zones.some(z=>z.a<=Y.c+1&&z.b>=Y.c)){if(S.time-q48.t>8)drop('길목');return}
   // 갈아 끼우기
   const f=s.f,old=Y.stall,keep=new Set();for(let e=N.E0[Y.rel];e<N.E0[Y.c+1];e++)keep.add(N.E[e])
   for(let e=0;e<P.E0[Y.c+1];e++){const q=P.E[e];if(I.own[q]===Y.slot&&!keep.has(q))I.own[q]=0}
   P.V.set(P.V0);P.V0=null
   for(const k of P.list)old.f.load[k]--;for(const k of N.list)f.load[k]++
   old.car=null;old.f.free++;s.car=Y;f.free--;Y.path=N;Y.stall=s;Y.way=w;Y.mode=w[1]
   N.zi=0;while(N.zi<N.zones.length&&N.zones[N.zi].b<Y.c+1)N.zi++
   Y.ti=0;while(Y.ti<N.turn.length&&N.turn[Y.ti]<Y.i)Y.ti++
   Y.hold=0;Y.took48=S.time;q48=null;next48=S.time+25;S.done48=(S.done48||0)+1;return
  }
  if(S.time<next48||!watch||!fi)return;next48=S.time+.5
  const f=S.floors[fi];if(peak11(f))return
  const X=I.cars.filter(c=>c.stall.f===f&&!c.valet&&!c.stall.t&&(c.state==='start'&&c.until-S.time<14||c.state==='return'&&c.aboard>=c.n-1&&c.paid))
  if(!X.length)return
  for(const Y of I.cars){
   if(Y.state!=='in'||Y.valet||Y.soft||Y.stall.f!==f||Y.layer!==f.fi||!Y.path||Y.path.V0||Y.ti||Y.follow41||Y.mini41||Y.path.probe41||!quiet48(Y))continue
   const P=Y.path
   for(const x of X){const s=x.stall
    for(const w of s.way){if(w[0]!==Y.kind)continue
     const N=I.pathIn(Y.kind,s,w);if(!N||N.probe41||N.retry41||N.marks.floor!==P.marks.floor)continue
     let at=N.marks.man;while(at>0&&Math.hypot(N.X[at]-s.x,N.Z[at]-s.z)<11.5)at--
     while(at>0&&N.zones.some(z=>z.a<=at&&z.b>=at))at-- // 횡단보도·갈림길 안에서는 안 섬
     if(at<=Y.c+3||at>=P.marks.man||N.S[at]-Y.s>75||N.S[at]-Y.s<4||!same48(N,P,at+1)||!I.pathOut(Y.kind,s,w,1))continue
     calmV(P,at);q48={X:x,Y,s,N,w,at,P,end:S.time+45};Y.wait48=S.time;x.bye48=S.time;return}}}
 }
 function near41(p,r){
  return p.f.peds.some(o=>p!==o&&!o.inside&&Math.hypot(p.x-o.x,p.z-o.z)<r)
 }
 function act41(p,id,secs,aim,target){
  return [{k0:'face',h:aim},{k0:'wait',t:secs,scene41:{id,secs,target}}]
 }
 // Only use a straight lane already present in this customer's trip.
 // The reverse approaches below were swept against the B3/4/5
 // plans with the medium car envelope, not the compact car's turn radius.
 // The driver reverses partway, retraces the curve and resumes the trip.
 function compact41(f,lane,parts,manoeuvre,wrap){
  for(const s of f.test41){
   if(s.car||s.reserved41())continue
   const w=s.way.find(a=>a[1]===1&&a[2]===(s.id[0]==='E'?4:2))
   if(!w)continue
   const c=manoeuvre(s,2,1,{t:0,a:0,r:4.32,lat:0},f.lines[w[2]])
   if(!c||Math.abs(c.off)>.001)continue
   const [x,z,h]=c.end
   for(let j=6;j<lane.n-40;j++){
    if(Math.abs(lane.X[j]-x)>.105||Math.abs(lane.Z[j]-z)>.105)continue
    const dx=x-lane.X[j],dz=z-lane.Z[j]
    if(Math.abs(wrap(h-lane.H[j]))>.0001||Math.abs(dx*Math.cos(h)-dz*Math.sin(h))>.002||
       lane.K[j-1]||lane.K[j]||lane.K[j+1])continue
    const segment=(q,i)=>{const u={n:q.n-i};for(const k of ['X','Z','H','S','K'])u[k]=q[k].slice(i);return u}
    lane.X[j]=x;lane.Z[j]=z;lane.S[j]+=dx*Math.sin(h)+dz*Math.cos(h)
    const tail=segment(lane,j),part=segment(c,s.id[0]==='E'?13:12)
    const original=parts[1]
    parts.splice(1,1,{...original,c:{...lane,n:j+1}},
     {c:part,rev:1,f,v:.77,mark:'try41'},{c:part,f,v:.88,mark:'retreat41'},
     {c:tail,f,v:original.v,mark:'back41'})
    return s
   }
  }
  return null
 }
 // Add five shunts on a small subset of ordinary reverse entries. Use
 // prefixes of the exact, already surveyed stall curve. This runs BEFORE
 // compose / finish / cover, so braking, gear stops and all ten sweeps are
 // in the same reservation as the initial manoeuvre. Never touch B2.
 function pathSource41(source){
  const join='const P=compose(kind,parts);P.cost=r.cost'
  if(!source.includes(join)||!source.includes("if(s.car||s.t==='승차'"))return source
  return source.replace("if(s.car||s.t==='승차'","if(s.car||s.t==='승차'||s.reserved41?.()")
  .replace(join,`
  const retry41=!!(f.fi>0&&f.watch41&&!start&&!st.t&&m&&st.i%13===4&&c.n>10)
  if(retry41){
   for(const extent of [2.80,2.24,1.73,1.24,.82]){
    let n=2
    while(n<c.n&&c.S[n]<extent)n++
    const prefix={...c,n}
    for(const rev of [0,1])parts.push({c:prefix,rev,back:c.back,f,v:.83})
   }
  }
  const probe41=f.watch41&&!start&&!retry41&&kind===2&&!st.t&&st.i%4===1
    ? (${compact41.toString()})(f,lane,parts,manoeuvre,wrap) : null
  `+join+`;P.retry41=retry41
  if(probe41){
   P.probe41=probe41
   zone(P,idxAt(P,P.S[P.marks.try41]-5.6),P.marks.back41,'경차 확인')
  }`)
 }
 // Only limit speed along a route that already has priority. Do not point a
 // vehicle at a pedestrian, a locked bay, or a neighbouring drive aisle.
 function encounter41(f){
  const {abs,sin,cos,hypot,min,max}=Math
  f.small41??=f.stalls.filter(s=>s.t==='경차')
  for(const c of S._.cars){
   if(c.stall.f!==f||c.valet||c.state!=='in'||!c.path||c.layer!==f.fi||c.gear<0||c.i>=c.path.marks.man)continue
   const s=sin(c.yaw),z=cos(c.yaw),P=c.path
   const parallel=(x,y)=>s*(x-c.x)+z*(y-c.z)
   const side=(x,y)=>z*(x-c.x)-s*(y-c.z)
   if(!c.follow41&&c.v>0){
    const o=f.peds.find(o=>o.role==='손님'&&o.bag&&o.car.state==='return'&&o.v>.3&&!o.inside&&
     parallel(o.x,o.z)>5&&parallel(o.x,o.z)<13&&abs(side(o.x,o.z))<5&&cos(o.yaw-c.yaw)>.42)
    if(o)c.follow41={p:o,until:S.time+11}
   }
   if(!P.probe41&&!c.mini41&&c.kind>1&&c.id%29===1){
    const b=f.small41.find(b=>!b.car&&parallel(b.x,b.z)>5&&parallel(b.x,b.z)<10&&abs(side(b.x,b.z))<8)
    if(b)c.mini41={b,until:S.time+4}
   }
   const Q=c.follow41,g=c.mini41
   let speed=0
   if(g&&g.until>S.time&&parallel(g.b.x,g.b.z)>1&&!g.b.car){
    speed=.62;c.notice41=[9,g.b.x,g.b.z,S.time+.42]
   }else if(Q&&Q.p.f===f&&Q.until>S.time&&parallel(Q.p.x,Q.p.z)>3&&abs(side(Q.p.x,Q.p.z))<6){
    speed=max(.82,Q.p.v+.1);c.notice41=[5,Q.p.x,Q.p.z,S.time+.42]
   }
   if(!speed||c.v<.01)continue
   // Never raise a path limit, nor set a permanent stop.
   for(let i=c.i+1;i<P.marks.man&&P.S[i]<c.s+6;i++){
    const v=max(speed,Math.sqrt(max(0,c.v*c.v-2.4*(P.S[i]-c.s))))
    P.V[i]=min(P.V[i],v)
   }
  }
 }
 function program41(f){
  const cast=shows41.get(f)
  if(!cast)return
  if(f.watch41)encounter41(f)
  for(const p of cast){
   const {slot,body,route}=p.cast41
   if(!f.watch41||body!=='security'&&H&&(H.m<615||H.m>=1240)){
    if(p.f||p.todo.length)p.todo.splice(0,p.todo.length,{k0:'vanish'})
    continue
   }
   if(!p.f&&!p.todo.length){
    const [x,z,h]=route[0]
    p.cast41.i=0;p.todo.push({k0:'emerge',e:{x,z,yaw:h+Math.PI}})
   }
   if(!p.f||p.todo.length)continue
   const c=p.cast41,[x,z,h,secs,id,...target]=c.route[c.i]
   c.i=(c.i+1)%c.route.length
   if(Math.hypot(p.x-x,p.z-z)>.04)p.todo.push({k0:'walk',x,z,tol:.048,keep:1})
   p.todo.push(...act41(p,id,secs,h,[x,z,...target]))
  }
  if(!f.watch41)return
  for(const p of f.peds){
   if(p.cast41||p.role!=='손님'||p.inside||p.cw||p.away_||p.act||p.car.valet)continue
   const t=p.todo[0],c=p.car
   if(!t||t.k0!=='walk'||p.bag||!walking41(f,p.x,p.z)||near41(p,1.32))continue
   if(c.state==='unload'&&!p.memory41&&!p.seat&&p.walked>3.3){
    const d=Math.hypot(c.x-p.x,c.z-p.z)
    if(d<4||d>16)continue
    const col=f.d.cols.find(b=>{
     const x=(b[0]+b[2])/2,z=(b[1]+b[3])/2,r=Math.hypot(x-p.x,z-p.z)
     return r>1.4&&r<9&&seen(f,p,{x,z})
    })
    const id=col&&c.id%3!==0?(c.id%2?19:20):21
    if(id===21&&!seen(f,p,c))continue
    const x=id===21?c.x:(col[0]+col[2])/2,z=id===21?c.z:(col[1]+col[3])/2
    p.memory41=true;p.v=0
    p.todo.unshift(...act41(p,id,id===21?5:7,Math.atan2(x-p.x,z-p.z),[x,z]))
   }
  }
 }
 function capture41(f){
  if(!f.watch41)return
  const a=[],events=[],rides=[],extras=[]
  // Same threshold as the free-floor filter in arrive(). Only the first
  // surveyed guide position is used. Keep all markers off crossing cells.
  let post=null
  if(f.free<=(peak11(f)?.16:.06)*f.room){
   const g=guides.find(p=>p.home===f)
   if(g?.f===f&&Math.hypot(g.x-g.hx,g.z-g.hz)<.08){
    const r=[0,6,4,0][f.fi]*Math.PI/8
    const cones=[-.25,0,.25].map(t=>[g.hx+.54*Math.sin(r)+Math.cos(r)*t,g.hz+.54*Math.cos(r)-Math.sin(r)*t])
    if(cones.every(([x,z])=>walking41(f,x,z)&&!f.peds.some(p=>p!==g&&Math.hypot(p.x-x,p.z-z)<.47)))post={id:g.id,cones}
   }
  }
  for(const p of f.peds){
   const t=p.todo[0],q=t?.scene41,c=p.car
   if(p.cast41){
    const {slot,body}=p.cast41
    const ok=q&&!p.cw&&!p.away_&&walking41(f,p.x,p.z)&&Math.hypot(q.target[0]-p.x,q.target[1]-p.z)<.14
    a.push({slot,body,id:p.id,x:p.x,z:p.z,yaw:p.yaw,v:p.v,event:ok?q.id:0,t:ok?q.secs-t.t:0,secs:ok?q.secs:1,to:ok?q.target:null})
    continue
   }
   if(p.role!=='손님'||p.inside||p.away_)continue
   let id=0,u=0,x,z
   if(q&&!p.cw&&walking41(f,p.x,p.z)){
    id=q.id;u=(q.secs-t.t)/q.secs;[x,z]=q.target
    if(id===21&&u>.46&&!c.check41)c.check41=S.time
   }else if(t?.k0==='pay'&&t.left>0&&!p.act){
    id=c.id%3===0?36:37;u=1-t.left/t.t;x=t.m.x-t.m.nx*.61;z=t.m.z-t.m.nz*.61
   }else if(p.pose==='walk'&&!p.act){
    if(p.cw)id=c.n>2?22:12
    else if(t?.k0==='door'&&t.to===0&&c.state==='unload')id=16
    else if(t?.k0==='walk'){
     const door=f.d.doors.find(o=>!o.ev&&Math.hypot(o.x-p.x,o.z-p.z)<1.4)
     if(door)id=24
     else if(p.seat===2&&p.v>.4&&f.walk[p.mk-f.fi*PK.NN]===1)id=58
     else if(c.n===2&&p.v>.4&&c.people.some(o=>o!==p&&o.f===f&&Math.hypot(p.x-o.x,p.z-o.z)<1.1))id=23
    }
   }
   if(id)events.push({id,key:p.id,u,x,z,car:c.id,seat:p.seat})
  }
  for(const c of S._.cars){
   if(c.stall.f!==f||c.ghost||c.valet)continue
   // A solo occupant never has somebody in the front passenger seat.
   if(c.n===1&&c.id%200===7&&(c.state==='start'||c.state==='out'))extras.push([43,c.id])
   if(c.id%300===13&&(c.state==='start'||c.state==='out'))extras.push([60,c.id])
   if(c.state==='start'){
    const left=c.until-S.time
    rides.push([c.id,c.bye48?48:c.n>1&&c.id%2?62:46,left,c.n])
   }else if(c.state==='in'||c.state==='out'){
    let id=0
    if(c.state==='in'&&c.n>1&&c.gear>=0&&c.v>.2&&c.v<4.2)id=3
    if(c.brake&&c.v<.18&&c.hold<=0){
     const other=c.by>0&&S._.slots[c.by],near=other&&other.layer===f.fi&&Math.hypot(c.x-other.x,c.z-other.z)<16
     if(c.path?.zones?.some(z=>z.cw?.some(w=>w.on)&&z.b>=c.i&&z.a<=c.i+55))id=12
     else if(near&&Math.abs(c.k)>.04)id=13
     else if(c.state==='out'&&c.up)id=49
     else if(near&&c.state==='out'&&c.left)id=50
     else if(near&&c.state==='in')id=4
    }
    if(c.path?.retry41&&c.i>=c.path.marks.man)id=8
    if(c.notice41&&c.notice41[3]>=S.time)id=c.notice41[0]
    if(c.wait48&&c.state==="in"&&(c.v<.1||S.time-c.took48<9))id=48
    const inProbe=c.path?.probe41&&c.i>=c.path.marks.try41&&c.i<=c.path.marks.back41
    if(inProbe)id=9
    if(!id&&c.state==='in'&&c.i<c.path.marks.man)id=2
    if(id){
     if(id===4||id===50)c.courtesy41??=S.time
     const target=inProbe?c.path.probe41:id===2||id===8?c.stall:null
     rides.push([c.id,id,c.s,c.n,target?.x??c.notice41?.[1],target?.z??c.notice41?.[2]])
    }
   }
  }
  const bays=[]
  for(const s of f.stalls){
   if(s.t!=='전기차'&&s.t!=='장애인')continue
   const car=s.car
   bays.push([s.x,s.z,s.fx,s.fz,s.d,car?.state==='away'?car.id:0,!!car,s.t==='전기차'])
  }
  return {a,events,rides,bays,extras,post}
 }

 function snap(){const cars=S._.cars,L=[],f=S.floors[fi],mb=momentsB2&&!fi?{cars:{},actors:{}}:null,occ=new Uint8Array(f.stalls.length)
  for(const c of cars){if(c.x===undefined||c.ghost)continue;if(!c.look)dress(c)
   const ly=c.layer??c.stall.f.fi,rel=c.y-f.y;if(!(ly===fi||ly>=4&&rel>-4.6&&rel<3.06))continue
   const q=types[c.look.type],P=c.path,go=c.state==='in'||c.state==='out'||c.state==='move',kd=PK.KINDS[c.kind],j=go&&P?Math.min(P.n-1,c.i+12):0,t=go&&P?P.K[j]:0
   const start=c.state==='start',haz=start&&c.until-S.time<4||(c.state==='out'||c.state==='move')&&!c.left&&c.gear<0,beep=c.beep!==undefined&&S.time-c.beep<3.6,lamp=(go||start?3:0)|(go&&c.brake?4:0)|(go&&c.gear<0?8:0)|(haz||beep||go&&t>.05?16:0)|(haz||beep||go&&t<-.05?32:0)
   const flash41=c.check41!=null&&(S.time-c.check41<1.35)||c.courtesy41!=null&&S.time-c.courtesy41<1.35
   const busy=flash41||go||start||c.state==='settle'||c.state==='unload'||c.state==='return'||c.state==='bay'||c.state==='ready'||c.state==='rest'||c.trunk>0||c.doors.some(v=>v>0)
   // 뒷바퀴 축을 맞춰 세움: 모형 가운데 = 축 + 앞으로 |rz|
   // 차 안에 있는 사람(자리마다 1·2·4·8), 16 = 발렛 기사가 몲
   // 지하 3~5층에서 away 는 승강기로 떠난 상태: 실제로 자리에 앉은 순간부터 같은 좌석을 그린다(people42)
   const seated=S._.seat42&&c.stall.f.fi&&!c.valet?'sit':'away'
   let inn=0;if(busy)for(const p of c.people||[])if(p.pose===seated&&!p.f&&p.role==='손님')inn|=1<<Math.min(3,p.seat);if((go||start)&&!(inn&1))inn=c.valet?16:inn|1
   let lampB2=flash41?lamp|48:c.wait48&&c.state==="in"?lamp|(c.q48side||16):lamp,rollB2=0
   if(mb&&(c.valet||c.slowB2)){
    const down=c.slowB2&&c.state==='in'&&c.s>137&&c.s<163
    const r=mb.cars[c.id]={stateB2:down?'down':c.state,calledB2:!!c.called,paidB2:!!c.paid,cakeB2:c.cakeB2}
    if(down)lampB2|=32
    if(c.valet&&busy){
     // 진짜 탑승과 하차 사이에만 좌석을 차지한다. 걷는 사람을 좌석에 중복해서 그리지 않는다.
     inn=0
     for(const p of c.people)if(p.seat<4&&!p.f&&p.pose==='sit')inn|=1<<p.seat
     if(c.state==='move'||c.state==='rest'||S._.staff.some(p=>p.car===c&&!p.f&&p.pose==='sit'))inn|=16
     const wake=c.people[1]?.playB2
     r.wakeB2=wake?.id===8?S.time-wake.start:null
     const adult=c.people[1]
     r.kidSideB2=c.kidSideB2
     r.hugB2=adult?.f&&!c.called&&(adult.hugB2||wake?.id===8)?adult.id:0
     if(c.state==='rest'&&c.stopB2){
      const t=S.time-c.stopB2;r.stopB2=t
      if(t<2||t>2.6&&t<5||t>5.6&&t<9.5)lampB2|=3
     }
     if(c.state==='settle'||c.state==='bay'&&!c.jumpB2)lampB2|=3
     if(c.state==='bay'&&c.jumpB2){
      const t=S.time-c.jumpB2
      if(t<2&&t%.65<.3||t>11.5)lampB2|=3
     }
     if(c.state==='bay'&&c.adjustB2)r.adjustB2=S.time-c.adjustB2
     if(c.state==='start'&&c.waveB2)r.waveB2=S.time-c.waveB2
     if(c.lateB2?.playB2&&c.mode===1&&c.aboard===c.people.length-1&&!c.trunk&&!c.doors.some(Boolean)){
      // V35 앞 여유에서 12 cm를 남겨 둔다. 칸 밖 차로로는 나가지 않는다.
      const u=Math.max(0,Math.min(1,(S.time-c.lateB2.playB2.start)/6))
      rollB2=Math.min(.35,Math.max(0,c.stall.d-kd.l-.24))*Math.sin(Math.PI*u)**2
      lampB2|=u<.4?3:u<.6?7:u<1?11:4
     }
    }
   }
   L.push(c.id,c.look.type,c.look.paint,c.x+Math.sin(c.yaw)*(nudge(q,kd)-q.rz+rollB2),rel,c.z+Math.cos(c.yaw)*(nudge(q,kd)-q.rz+rollB2),c.yaw,c.pitch||0,go?Math.atan((c.k||0)*kd.wb):0,((c.roll||0)*kd.wr+rollB2)/q.radius,...c.doors,c.trunk,lampB2,busy?1:0,c.stall.i,c.v||0,inn)}
  f.stalls.forEach((s,i)=>{if(s.car&&!['in','out','move'].includes(s.car.state))occ[i]=1})
  const ps=[];for(const p of S._.peds)if(p.f===f&&!p.cast41){const c=p.car,k=p.todo[0],q=c.look&&types[c.look.type],u=k&&(k.k0==='out'||k.k0==='in')?k.u||0:0;if(mb&&c.valet){
     const cake=c.cakeB2&&p.role==='손님'&&p.seat===1,purse=p.purseB2&&!c.called&&!c.gone
     const stroller=p.strollB2&&!c.called&&!c.gone
     const catchB2=c.pramB2&&p.catchB2
     const hug=!!p.hugB2&&!c.called&&!c.gone
     if(p.playB2||cake||purse||stroller||catchB2||hug)mb.actors[p.id]={...p.playB2,cake,purse,stroller,catchB2,hug}
    }
    ps.push(p.id,p.x,p.z,p.yaw,p.v,['walk','out','in','pay','load'].indexOf(p.pose),p.bag?1:0,u,p.role==='발렛 직원'?p.id:c.id,p.seat,p.role==='발렛 직원'?1:p.role==='유도 직원'?2:0,
    // 열쇠 주고받기: 칸 뒤에 마주 선 손님과 기사
    c.valet&&!p.act&&!p.playB2&&!c.compareB2&&c.staffAt&&!c.keyed&&p.v<.05&&!p.inside&&k&&(k.k0==='until'||k.k0==='wait')&&(p.role==='발렛 직원'||!p.seat)?(c.called?6:1):p.act?p.act:c.beep!==undefined&&!p.seat&&S.time-c.beep<(c.lost?3.2:1.8)?2:0,p.act?p.aim:Math.atan2(c.x-p.x,c.z-p.z)||0)}
  const a=new Float64Array(L),b=new Float64Array(ps);postMessage({time:S.time,fi,mb,cars:a,people:b,mom41:fi?capture41(f):null,bank40:f.bank40?.map(c=>[c.id,c.x,c.z,c.yaw,c.held,c.goods,c.owner?.id]),occ,rr33:rrFloors.get(fi)?.snap(),lifts:[...want]},[a.buffer,b.buffer,occ.buffer])}
 onmessage=({data:m})=>{
  if(m.init?.data.mom41)m.init.src=pathSource41(m.init.src)
  if(m.init){const q=m.init;types=q.types;KIND=q.KIND;SHARE=q.SHARE;names=Object.keys(KIND);PK=new Function(q.src+'\nreturn PARKING')();D=q.data;R=rng(q.seed);fi=q.fi;rate=q.rate;H=q.clock||null;counters(D);S=PK.create(D,{seed:q.seed,plan:[],valet:.1,staff:POST.length});stations();if(q.fill)seed(q.fill);post();// 미리 돌리기: 조금씩 나눠 돌리다가, 층에 들어가서 기다리는 사람이 생기면(hurry) 4초 안에 마침
   end=performance.now()+q.warmMs;const done=()=>{postMessage({ready:1,time:S.time,fixed38:Object.fromEntries(S.floors.map(f=>[f.key,f.d.fixed38])),stalls:S.floors.map(f=>f.stalls.map(s=>s.id))});snap()}
   const part=()=>{const t=performance.now();while(S.time<q.warm&&performance.now()<end&&(q.sync||performance.now()-t<120))go(.5);if(S.time<q.warm&&performance.now()<end)setTimeout(part,0);else{if(q.warm)open2();done()}};part()}
  if(m.clear41){const f=S.floors.find(o=>o.key===m.clear41);if(f?.fi)f.watch41=false;return}
  if(m.cast41){cast41(m.cast41);return}
  if(m.trip){trip(m.trip);return}
  if(m.clock){H=m.clock;if(m.jump&&S){resync();snap()}return}
  if(m.tick){momentsB2=false;for(let k=Math.min(m.tick,20);k>1e-6;k-=.5)go(Math.min(k,.5));return}
  if(m.rr33&&!rrFloors.has(m.fi)){
   if(!self.Restroom33)importScripts(m.rr33.url)
   const v=self.Restroom33.parkingSim(S,PK,m.rr33.spec)
   if(v)rrFloors.set(m.fi,v)
  }
  if(m.hurry){end=Math.min(end,performance.now()+4000);return}
  if(m.fi!==undefined){momentsB2=false;fi=m.fi;watch=true;if(H)resync(true);if(!fi&&!m.plain)open2();snap()}
  if(m.guest?.floor==='B2'){order=m.guest;for(let i=0;order&&i<2400;i++)go(.25);if(order){order=null;postMessage({guest:null})}snap()}
  else if(m.guest){const g=m.guest,c=S.arrive({floor:'B3',kind:KIND[g.key],pickNoise:2,...g});if(c){c.look=look(g.key);if(g.paint!==undefined)c.look.paint=g.paint}postMessage({guest:c?{id:c.id,stall:c.stall.id,x:c.stall.x,z:c.stall.z,mode:c.mode}:null})}
  if(m.until){const q=m.until,f=new Function('q','return '+q.test);let k=0;for(;k<q.max/q.dt;k++){go(q.dt);const c=S._.cars.find(c=>c.id===q.id);if(c&&f({c,state:c.state,s:c.s,x:c.x,z:c.z,trunk:c.trunk,len:c.path?.len||0,people:c.people}))break;if(!c&&!S._.street.some(c=>c.id===q.id))break}m={ask:q.id};snap()}
  if(m.stat){postMessage({say:{pipe:pipe(),maxWait:S.stats.maxWait,waits:S.stats.waits.slice(-5),in:S.stats.in,out:S.stats.out,longPed:S.stats.longPed,time:S.time},ask:1});return}
  if(m.ask){const c=S._.cars.find(c=>c.id===m.ask)||S._.street.find(c=>c.id===m.ask);postMessage({say:c?{state:c.state,s:c.s,len:c.path?.len,x:c.x,z:c.z,trunk:c.trunk,doors:c.doors,time:S.time,people:c.people.map(p=>({pose:p.pose,x:p.x,z:p.z,f:p.f?p.f.key:null,job:p.todo[0]?.k0}))}:null,ask:1})}
  if(m.off)off38=new Set(m.off)
  if(m.lifts){lifts=m.lifts;liftAt=S.time}
  if(m.step){momentsB2=!fi&&!!m.momentsB2;go(Math.min(m.step,1));snap()}
 }}
let worker=null,sink=null,meta=null,wReady=null,reply=null
// ── 여정 잇기: 다른 모듈(손님 여정)이 부르는 자리. 쓰는 법은 tools/cars26/여정_잇기.md ──
const ears=new Set(),waits=new Map(),bodies=new Map();let reN=0,inFloor=false
function heard(m){if(m.re){waits.get(m.re)?.(m);waits.delete(m.re);return}if(m.type==='left'){bodies.delete(m.car);globalThis.Audit39?.left(m.car)};for(const f of ears)try{f(m)}catch(e){console.error('[cars26 여정] '+e.message)}}
const send=async q=>{if(!move)return{ok:false,why:'?people=1 이 아님'};await load();await mind(1);const re=++reN;return new Promise(ok=>{waits.set(re,ok);worker.postMessage({trip:{...q,re}})})}
const trips={on(f){ears.add(f);return()=>ears.delete(f)},list:()=>send({cmd:'list'}).then(m=>m.cars||[]),
 async book(q={}){const r=await send({cmd:'book',...q,n:q.people?.length||q.n,people:undefined});if(r.ok&&q.people)bodies.set(r.car,q.people);return r},
 hold:(car,people)=>send({cmd:'hold',car}).then(r=>{if(r.ok&&people)bodies.set(car,people);return r}),
 back:(car,q={})=>send({cmd:'back',car,bags:q.bags,lift:q.lift,after:q.after}).then(r=>{if(r.ok&&q.people)bodies.set(car,q.people);return r}),
 body:(car,seat)=>bodies.get(car)?.[seat]||null,
 // 주차층을 안 보고 있을 때 차 시간을 같이 흐르게 함(보고 있을 때는 화면이 알아서 돌리므로 무시)
 tick(dt){if(!inFloor&&meta&&dt>0)worker.postMessage({tick:dt})}}
const ask=m=>new Promise(ok=>{reply=ok;worker.postMessage(m)})
async function mind(fi,rush=false){
 if(!wReady)wReady=(async()=>{const q=JSON.parse(new TextDecoder().decode(await gz('drive')));
  worker=new Worker(URL.createObjectURL(new Blob(['('+brain+')()'],{type:'text/javascript'})))
  const go=new Promise((ok,no)=>{worker.onerror=e=>{console.error('[cars26] '+e.message);no(Error(e.message))};worker.onmessage=({data:m})=>{if(m.trip)heard(m.trip);else if(m.ready){meta=m;ok()}else if(m.ask||m.guest!==undefined){reply?.(m.say??m.guest);reply=null}else sink?.(m)}})
  const P=new URLSearchParams(location.search)
  q.data.way41b=P.get('way41b')!=='0'
  q.data.mom41=day38&&globalThis.ANS37?.on('moments17')&&P.get('momB3B5')!=='0'
  worker.postMessage({init:{clock:now38,KIND,SHARE,src:globalThis.Audit37?.walkSource(q.src)||q.src,data:q.data,seed:+(P.get('carseed')||11),fi,fill:+(P.get('carfill')||.58),rate:+(P.get('carrate')||330),warm:move?+(P.get('carwarm')||330):0,warmMs:25000,types:head.cars.map(c=>({key:c.key,size:c.size,rz:c.rz,radius:c.radius,cat:c.cat}))}});return go})()
 if(rush)worker?.postMessage({hurry:1});await wReady}

// ── 타고 있는 사람: 움직이는 차·오토바이에는 모는 사람이 있음(광수 12/27). 바깥 도로(streetFoot.js)와 지하 주차층(아래 folks)이 같이 씀 ──
// 자리 = [왼쪽으로, 앉는 높이, 앞으로, 발 놓는 높이] (차 가운데 기준 m)
const SEAT26={taxi:[.36,.54,-.12,.26],parcel:[.42,1.08,1.18,.62],reefer:[.42,1.08,1.30,.62],wing:[.62,1.66,2.70,1.16],ambulance:[.46,1.06,1.12,.60],bus:[.72,1.16,3.30,.62],bike:[0,.80,-.20,.325]}
function seat26(key,n=0){const c=typeof key==='string'?SEAT26[key]:null
 if(c)return n&&key!=='taxi'?null:[n%2?-c[0]:c[0],c[1],c[2]-(n>1?.86:0),c[3]]
 const t=typeof key==='string'?head.cars.find(o=>o.key===key):key;if(!t)return null
 const y=max(.40,min(.82,t.size[1]-1.02));return [(n%2?-1:1)*t.size[0]*.195,y,t.door[2][2]+.10-(n>1?.84:0),y-.25]}
// c = {x,y,z,yaw,speed}, n = 몇째 자리(0 운전석). 몸·손·발을 그 자리에 맞춤. false = 앉힐 자리를 모르는 차
function sit26(K,a,key,c,n=0){const s=seat26(key,n);if(!s)return false
 const RK=sit26.kit||(sit26.kit=K.reachKit()),H=a.stature,W=a.build,bike=key==='bike',S0=sin(c.yaw),C0=cos(c.yaw),b={drop:.925-((s[1]-s[3])/H+.069),pitch:bike?.10:-.14,yaw:0},drive=n===0
 const lean=drive?-RK.hipAt(b)[2]*H:0,f=s[2]+lean
 a.rx=a.x=a.px=c.x+C0*s[0]+S0*f;a.ry=a.y=a.py=c.z-S0*s[0]+C0*f;a.ra=a.a=a.pa=c.yaw;a.lift6=c.y+s[3];a.sit4=1;a.seatH=s[1]-s[3];a.pose=11;a.state='ride26';a.goal=null;a.walk=0;a.chair=-1;a.fold5=a.free5=a.exit5=a.back5=0;a.four=null
 // 발: 차는 앞으로 뻗어 페달, 오토바이는 발판. 신호에 서면 한 발을 땅에 내림
 const down=bike&&c.speed<.5?1:0,q=a.down26=(a.down26??down)+max(-.12,min(.12,down-(a.down26??down))),u=q*q*(3-2*q)
 a.foot=[-1,1].map(k=>{const x=(.09*W*k+(k>0?.21*u:0))*H,z=(bike?.42-(k>0?.47*u:0):drive?.60:.40)*H;return {x:a.rx+C0*x+S0*z,y:a.ry-S0*x+C0*z,h:k>0?-(s[3]-.012)/H*u:0,angle:c.yaw,yaw:0,roll:0,on:true,swing:-1}})
 if(drive){const hz=RK.hipAt(b)[2],y=bike?(1.055-s[3])/H:(s[1]-s[3]+.37)/H,z=hz+(bike?.575:.44)/H,g=k=>RK.pose(b,k,[k*(bike?.33:.165)/H,y,z],bike?[-k*.10,-.12,.98]:[-k*.30,.30,.90],W),L=g(1),R=g(-1)
  a.reach6={k:1,grip:.92,side:-1,...b,back:hz,tip:R.tip,dir:R.dir,wrist:R.wrist,elbow:R.elbow,look:null,other:{k:1,side:1,grip:.92,tip:L.tip,dir:L.dir,wrist:L.wrist,elbow:L.elbow}}}
 else a.reach6=null
 return true}
// ── 차에서 내리고 타는 사람: 자리·동작은 일꾼이, 몸 그림은 사람 엔진(packs/people6.js 의 People6Kit)이 ──
// 큰 몸(가까이용)은 층을 옮겨도 다시 쓰게 여기 남겨 둠. 몸 부품이 쓰고 나서 window 자료를 지우므로, 다른 층 것과 섞이지 않게 따로 읽음
const bigs=new Map()
async function bigBody(id){let q=bigs.get(id);if(!q){const n='people-near-'+id+'.js';bigs.set(id,q=fetch('packs/'+n+'?v='+(globalThis.packV26?.(n)||V)).then(r=>{if(!r.ok)throw Error('큰 몸 '+id);return r.text()}).then(t=>{const w={};new Function('window','globalThis','self',t)(w,w,w);if(!w.STAFF6_NEAR?.[id])throw Error('빈 자료 '+id);return w.STAFF6_NEAR[id]}));q.catch(()=>bigs.delete(id))}
 const v=await q;(window.STAFF6_NEAR||(window.STAFF6_NEAR={}))[id]=v}
function folks(D,cars,rr,floor38){
 const K=globalThis.People6Kit;if(!K)return null
 K.setup(false,0);const M=globalThis.STAFF6_DATA?.models||{},sex=Object.keys(M).filter(k=>M[k].sex)
 const batch=sex.length?globalThis.Shared37.lease(THREE,{max:80,budget:1e9,up:[0,0,0,0],down:[0,0,0,0],keep:40,tex:512,near:globalThis.Identity36?.current&&K.nearBody||bigBody,pick:a=>a.body26},"GARAGE",K.staffBatch):K.personBatch(THREE,64),props=globalThis.PROPS6_DATA?K.createProps6(THREE,PROPS6_DATA):null
 const id36=globalThis.Identity36?.current /* identity36 */
 if(id36)id36.attachBatch(THREE,batch,"GARAGE",globalThis.STAFF6_CFG)
 const garage40=globalThis.People40&&/^B[345]$/.test(floor38)?People40.garage(THREE,D):null
 D.add(batch.mesh);if(props)D.add(props.mesh);const list=new Map();let level=2,ready=false
 Promise.all([batch.loaded.then(()=>batch.prefetch?.([...sex,'valet','parking'].filter(k=>M[k]))),props?.loaded]).then(()=>!id36&&!batch.wardrobe34&&globalThis.ANS_FACES38?.layer(THREE,batch,'garage',a=>a.body26,a=>a.dressId38)).then(()=>{ready=true},e=>console.warn('[cars26] 사람',e)).then(()=>came())
 let came;const loaded=new Promise(r=>came=r)
 const NP=13,POSE=[10,11,11,13,10]
 // 일행: 운전석·조수석은 어른 남녀, 뒷자리는 아이와 다른 가족. 같은 차는 늘 같은 얼굴
 const tall=x=>sex.filter(k=>M[k].sex===x&&M[k].h>=156),kids=sex.filter(k=>M[k].h<150),kin=sex.filter(k=>M[k].h>=150&&M[k].h<163)
 function who(car,seat){const r=K.rng32(car*31+7),boy=r()<.58,A=tall('M'),B=tall('F'),m=A[floor(r()*A.length)],f=B[floor(r()*B.length)],k=floor(r()*97);if(seat<2)return (seat===0)===boy?m:f;return seat===2&&kids.length?kids[k%kids.length]:kin.length?kin[(k+seat)%kin.length]:f}
 const CREW=['','valet','parking']
 function make(id,car,seat,crew=0){const r=K.rng32(id*7919),a={id:id%60000,crew,role:'guest',state:'approach',pose:10,blend:1,handover:0,walk:0,chair:-1,exitChair:-1};K.dress(a,'guest','A',r)
  if(sex.length){a.body26=who(car,seat);a.face6=sex.indexOf(a.body26);a.stature=M[a.body26].sex==='M'?.965+.105*r():.895+.095*r()}
  const own=!crew&&trips.body(car,seat);if(own&&M[own.body]){a.body26=own.body;a.face6=Math.max(0,sex.indexOf(own.body));if(own.stature)a.stature=own.stature}
  if(M[CREW[crew]]){a.body26=CREW[crew];a.face6=0;a.stature=.985+.05*r()}
  if(globalThis.ANS_FACES38)a.dressId38=crew?'garage/staff/'+crew+'/'+id:'garage/'+car+'/'+seat
  a.speed=1.3;a.carry6=null;a.r0=r;return a}
 // 짐 넣기: 트렁크가 다 열리면 한 걸음 다가서고, 손에 든 봉투를 하나씩 짐칸 바닥에 내려놓음. 봉투는 트렁크가 닫힐 때까지 거기 남음
 const RK=K.reachKit?.(),mj=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u),ONE=3.3
 function shelve(a,car,clock){globalThis.Audit39?.returnLoad(a,car,clock); // 이 사람이 설 자리를 몇 m 옮길지 돌려줌
  const c=head.cars[car.type],open=car.trunk>.97,seat=!car.trunk&&car.doors.some(d=>d>.3);let s=a.put26
  if(!s){if(!open&&!seat)return 0;const bags=(a.carry6||[]).filter(q=>q.how==='hand');s=a.put26={t0:clock,bags,car,seat,near:0}
   // 차 기준 앞뒤 자리에서 설 자리까지 남은 거리
   const dz=(a.x-car.x)*sin(car.yaw)+(a.y-car.z)*cos(car.yaw);s.near=seat||!c.step?0:max(0,min(.6,c.step[2]-dz));s.z=seat?0:min(c.load[2],c.step[2]+.80);s.y=seat?.66:c.load[1]}
  const t=clock-s.t0,H=a.stature,W=a.build,fx=sin(a.ra),fz=cos(a.ra);let r=null
  s.bags.forEach((q,i)=>{const v=t-.9-i*ONE;if(v<0||v>2.7||r)return;const S=q.side||-1,h=-(props.items[q.kind]?.min[1]??-.36)*H
   if(!q.go){ // 손끝이 갈 곳(세계) → 사람 기준
    const off=(i?.17:-.13),wx=s.seat?a.rx+fx*.72:car.x+sin(car.yaw)*s.z+cos(car.yaw)*off,wz=s.seat?a.ry+fz*.72:car.z+cos(car.yaw)*s.z-sin(car.yaw)*off
    q.at=[wx,s.y+h+.01,wz];const tip=RK.toLocal([wx,q.at[1]+.05*H,wz],a.rx,a.ry,a.ra,H);q.go=RK.solve({tip,hand:S,want:[S*.05,-.75,.66],front:s.seat?null:.40/H,top:(s.y+.12)/H,W});q.rest=[S*(.205*W+.05),.652,.035]}
   const g=q.go,u=v<1.15?mj(v/1.15):v<1.5?1:1-mj((v-1.5)/1.15),b={drop:g.drop*u,pitch:g.pitch*u,yaw:g.yaw*u},p=RK.add(RK.mix(q.rest,g.tip,u),[0,.13*sin(PI*u),0]),d=RK.unit(RK.mix([-S*.03,-.995,.1],g.dir,u)),R=RK.pose(b,S,p,d,W)
   r={k:min(1,v*5,(2.7-v)*5),grip:v<1.42?.9:.15,side:S,...b,back:RK.hipAt(b)[2],tip:R.tip,dir:R.dir,wrist:R.wrist,elbow:R.elbow,other:null,look:v<1.6?q.at:null}
   if(v>1.42&&q.how==='hand'){const w=RK.toWorld(R.tip,a.rx,a.ry,a.ra,H);q.how='set';q.H=H;q.X=[cos(car.yaw),0,-sin(car.yaw)];q.Z=[sin(car.yaw),0,cos(car.yaw)];q.P=[mixn(q.at[0],w[0],.0),s.y+h,mixn(q.at[2],w[2],.0)]}})
  a.reach6=r;return s.near*mj(t/.8)}
 const mixn=(a,b,t)=>a+(b-a)*t
 // 손짓: 1 열쇠 주고받기 · 2 내 차 찾느라 열쇠 누르기 · 3 유도봉으로 갈 쪽 가리키기. 0.35초에 걸쳐 들고 내림
 const free=[],ROW=288
 function sign(a,dt,clock){const on=a.act26?1:0;a.k26=max(0,min(1,(a.k26||0)+(on?dt:-dt)/.35));if(!a.k26||!RK){a.q26=undefined;a.hold26=null;if(a.sig26){a.reach6=null;a.sig26=false}return}
  const k=mj(a.k26),H=a.stature,W=a.build,d=a.did26,b={drop:0,pitch:0,yaw:0},own=a.crew===1;let S=-1,tip,dir,look=null,two=null
  let kk=k;a.hold26=null
  if(d===1||d===6){ // 맡길 때: 손님이 열쇠를 주고 → 기사가 번호표를 줌. 찾을 때: 손님이 번호표를 주고 → 기사가 열쇠를 줌
   a.q26??=clock;const t=clock-a.q26,two2=t>2.7,u=two2?mj((t-2.7)/.6)*(1-mj((t-4.7)/.6)):mj(t/.6)*(1-mj((t-2.1)/.6)),key=(d===1)!==two2,giver=(key===(d===1))!==own,half=two2?3.8:1.25,has=giver?t<half:t>=half
   if(has&&t<(own?5.6:9))a.hold26=key?'key':'slip'
   kk=t>5.3&&!own&&a.hold26?.55*k:k*max(u,own?0:0);tip=t>5.3?[S*.16,1.02,.34]:[0,1.02,.42/H];dir=[-S*.12,.05,1];b.pitch=.09;look=[a.rx+sin(a.ra)*.7,1.2,a.ry+cos(a.ra)*.7]}
  else if(d===4){tip=[S*.12,1.10,.46];dir=[-S*.1,.1,1];b.pitch=.10}          // 연 문을 잡고 서 있음
  else if(d===7){tip=[S*.12,1.20,.36];dir=[-S*.45,.55,.6];two={tip:[-S*.12,1.20,.36],dir:[S*.45,.55,.6]};b.pitch=.08}   // 태블릿으로 찍기
  else if(d===5){const u=mj(min(1,k*1.2));b.pitch=.62;tip=[S*.13,.62,.24];dir=[-S*.05,-.95,.25];two={tip:[-S*.13,.62,.24],dir:[S*.05,-.95,.25]}} // 깊은 인사
  else if(d===8){tip=[S*.10,1.27+.025*sin(clock*5),.50];dir=[-S*.05,.2,1];b.pitch=.05;look=[a.rx+sin(a.ra)*.6,1.25,a.ry+cos(a.ra)*.6]} // 화면에서 내 차 자리 짚기
  else if(d===9){tip=[S*(.205*W+.05),.652,.035];dir=[-S*.03,-.995,.1];look=[a.rx+sin(a.ra)*2,2.1,a.ry+cos(a.ra)*2]}          // 기둥 번호 올려다보기
  else if(d===2){tip=[S*.12,1.16+.02*sin(clock*9),.5];dir=[0,.1,1]}
  else{ // 4.4초 되풀이: 머리 위로 크게 두 번 흔들고 → 갈 쪽으로 쭉 뻗어 가리킴
   a.q26??=clock;const t=(clock-a.q26)%4.4,rel=Math.atan2(sin(a.aim26-a.ra),cos(a.aim26-a.ra)),R=max(-1.9,min(1.9,rel));S=R>=0?1:-1
   const u=mj((t-1.7)/.5)*(1-mj((t-4)/.4)),w=sin(t*PI/1.7*2),up=[S*(.27+.13*w),1.70,.22],to=[S*.17+sin(R)*.47,1.36,max(-.1,cos(R))*.47]
   b.yaw=S*.25*u*min(1,abs(R));tip=RK.add(RK.mix(up,to,u),[0,.06*sin(PI*u),.12*sin(PI*u)]);dir=RK.unit(RK.mix([S*.35*w,1,.12],[sin(R),.06,cos(R)],u))
   two={tip:[-S*(.205*W+.10),.70,.10],dir:[-S*.1,-.95,.3]}}
  const rest=[S*(.205*W+.05),.652,.035],P=RK.pose(b,S,RK.add(RK.mix(rest,tip,kk),[0,0,.10*sin(PI*kk)]),RK.unit(RK.mix([-S*.03,-.995,.1],dir,kk)),W),o=two&&RK.pose(b,-S,two.tip,two.dir,W)
  if(d!==1&&d!==3&&d!==6)a.q26=undefined
  a.sig26=true;a.reach6={k:min(1,k*2),grip:.85,side:S,...b,pitch:b.pitch*kk,yaw:b.yaw*kk,back:0,tip:P.tip,dir:P.dir,wrist:P.wrist,elbow:P.elbow,other:o?{k:min(1,k*2),side:-S,grip:.85,tip:o.tip,dir:o.dir,wrist:o.wrist,elbow:o.elbow}:null,look}}
 // 유도봉: 주먹에서 손가락 쪽으로 50 cm. 손 관절 행렬에 붙임
 const WAND=[[2.6,.32,.06,.3],[.02,.02,.022,.03]]
 function wands(L,X){free.length=0;L.forEach((a,j)=>{if(a.hold26){const h=j*ROW+11*12,g=c=>[X[h+c],X[h+4+c],X[h+8+c]],P=g(3),n=RK.unit(g(0)),y=RK.unit(g(1)),e=RK.unit(g(2)),slip=a.hold26==='slip',[w,l,t]=slip?[.004,.15,.085]:[.02,.10,.045],m=a.item26??={kind:'M07_slab',M:new Float32Array(12)};m.tint=slip?[1.1,1.05,.9,.8]:[.03,.03,.035,.03];for(let r=0;r<3;r++){m.M[r*4]=n[r]*w;m.M[r*4+1]=y[r]*l;m.M[r*4+2]=e[r]*t;m.M[r*4+3]=P[r]+y[r]*.13+n[r]*.012}free.push(m)}
   if(a.did26===7&&a.k26>.3&&a.crew===1){const f=[sin(a.ra),cos(a.ra)],m=a.pad26??={kind:'D03_tablet',M:new Float32Array(12)},H=a.stature,A=X[j*ROW+11*12+7],y=A+.05,c=[a.rx+f[0]*.40*H,y,a.ry+f[1]*.40*H],R=[f[1],0,-f[0]],U=[f[0]*.35,.94,f[1]*.35],Z=[-f[0]*.94,.35,-f[1]*.94];for(let r=0;r<3;r++){m.M[r*4]=R[r];m.M[r*4+1]=U[r];m.M[r*4+2]=Z[r];m.M[r*4+3]=c[r]}free.push(m)}
   if(a.crew!==2)return;a.wand??=[0,1,2,3].map(()=>({kind:'M07_slab',M:new Float32Array(12),tint:null}))
   for(const s of [0,1]){const h=j*ROW+((s?12:9)+2)*12,g=c=>[X[h+c],X[h+4+c],X[h+8+c]],P=g(3),x=g(0),y=g(1),z=g(2),q=1/(Math.hypot(...y)||1)
    const f=y.map((v,i)=>v*q),e=z.map(v=>v/(Math.hypot(...z)||1)),n=x.map(v=>v/(Math.hypot(...x)||1)),C=P.map((v,i)=>v+f[i]*.085+n[i]*(s?-.018:.018))
    // 주먹 쥔 손에서 봉은 손바닥을 가로질러(앞뒤 축) 서므로, 손가락 방향과 섞어 앞쪽 위로 뻗게 함
    const up=RK.unit(f.map((v,i)=>v*.86+e[i]*.5)),side=RK.unit([up[1]*n[2]-up[2]*n[1],up[2]*n[0]-up[0]*n[2],up[0]*n[1]-up[1]*n[0]])
    ;[[-.055,.13,.032],[.075,.42,.042]].forEach(([o,l,w],i)=>{const m=a.wand[s*2+i];m.tint=WAND[1-i];for(let r=0;r<3;r++){m.M[r*4]=n[r]*w;m.M[r*4+1]=up[r]*l;m.M[r*4+2]=side[r]*w;m.M[r*4+3]=C[r]+up[r]*o-n[r]*w/2}free.push(m)})}})}
 let momentAt=0
 function take(P,mb,time){momentAt=time;const seen=new Set();for(let i=0;i<P.length;i+=NP){const id=P[i];seen.add(id);let a=list.get(id);const x=P[i+1],y=P[i+2],yaw=P[i+3]
   if(!a){a=make(id,P[i+8],P[i+9],P[i+10]);a.pid41=id;globalThis.Audit39?.person(a,P[i+8],P[i+9]);list.set(id,a);Object.assign(a,{x,y,px:x,py:y,rx:x,ry:y,a:yaw,pa:yaw,ra:yaw,u0:P[i+7],u1:P[i+7]})}
   a.momB2=mb?.actors[id]
   a.px=a.x;a.py=a.y;a.pa=a.a;a.x=x;a.y=y;a.a=yaw;{const u=x-a.px,v=y-a.py;if(P[i+5]===0&&P[i+4]>.05&&u*u+v*v>.0025)a.a=a.pa=Math.atan2(u,v)}/* 걸을 때는 실제로 가는 쪽을 봄 */a.v26=P[i+4];a.mode26=P[i+5];a.u0=a.u1;a.u1=P[i+7];if(a.mode26!==a.was26){a.u0=a.u1;a.was26=a.mode26}a.car26=P[i+8];if(P[i+11]!==a.act26){if(P[i+11])a.did26=P[i+11];a.act26=P[i+11]}if(P[i+11])a.aim26=P[i+12]
   const bag=!!P[i+6];if(id36&&!a.crew){a.skip36=!id36.garage(a,P[i+8],P[i+9],bag,x,y);if(a.skip36||a.identity36)continue}if(bag!==a.bag26){a.bag26=bag;if(bag)a.carry6=props?K.carry6(a,{floor:'shop',bag:true,female:a.stature<.95,ground:0}):null;else if(!a.put26)a.carry6=null}}
  for(const id of list.keys())if(!seen.has(id))list.delete(id)
  if(P.bank40)garage40?.take(P.bank40,list)}
 // 달리는 차 안의 사람
 // 문을 여는 시간·탑승자는 Worker가 결정한다. 손은 표준 길이 안에서 풀고 물건을 그 결과에 붙인다.
 function armsB2(a,b,tip,dir,left,grip=.7,k=1){
  const hand=(s,t,d)=>{const q=RK.pose(b,s,t,d,a.build);return {k,side:s,tip:q.tip,dir:q.dir,wrist:q.wrist,elbow:q.elbow,grip}}
  const r=a.reach6={...hand(-1,tip,dir),...b,back:RK.hipAt(b)[2],look:null,other:left?hand(1,left,[-dir[0],dir[1],dir[2]]):null}
  return left?RK.mix(r.tip,r.other.tip,.5):r.tip
 }
 function propB2(a,kind,p,size,tint){
  const q=a.toolB2??={M:new Float32Array(12)},X=cos(a.ra),Z=sin(a.ra)
  const [x,y,z]=RK.toWorld(p,a.rx,a.ry,a.ra,a.stature),[w,h,l]=size
  q.M.set([X*w,0,Z*l,x,0,h,0,y+(a.lift6||0),-Z*w,0,X*l,z])
  q.kind=kind;q.tint=tint;a.propB2=q
 }
 function cakeB2(a,b,d){
  const y=1.1-.43*d,z=.315-.215*d
  const p=armsB2(a,b,[-.107,y,z],[.7,-.25,.53],[.107,y,z])
  propB2(a,'A05_cake',[p[0],p[1]+.105,p[2]],[.84,.84,.84])
 }
 function rideB2(a,c,n,lag=0){
  a.propB2=null
  if(!RK)return
  if(n===2&&c.wakeB2!=null){
   const k=mj(c.wakeB2*.45)*mj((6-c.wakeB2)*.6)
   armsB2(a,{pitch:-.14+.35*k,drop:.925-(a.seatH/a.stature+.069),yaw:-.14*k},[-.11,.92,.165],[0,.8,-.3],[.11,.92,.165],.2,k)
   return
  }
  if(n===1&&c.cakeB2){
   cakeB2(a,{pitch:-.14,drop:.925-(a.seatH/a.stature+.069),yaw:0},1)
   return
  }
  if(n!==0||!a.reach6)return
  const r=a.reach6,{drop,pitch,yaw}=r,t=c.waveB2+lag,j=c.stopB2+lag,d=c.adjustB2+lag
  // V34 유지하는 손은 운전대 위에. 손목이 창 밖으로 나가지 않는 범위에서 인사
  if(t>0&&t<5){
   const u=mj((t-.45)*2)*mj((4.6-t)*2)
   const q=RK.pose({drop,pitch,yaw},1,RK.mix(r.other.tip,[.26+.065*sin(8*t),1.02,.07],u),RK.unit(RK.mix(r.other.dir,[0,1,.12],u)),a.build)
   Object.assign(r.other,{tip:q.tip,wrist:q.wrist,elbow:q.elbow,dir:q.dir,grip:1-u})
   r.look=[a.x+cos(a.ra),a.lift6+1,a.y-sin(a.ra)]
  }else if(j>=0&&j<11){
   const tap=(start,end)=>mj((j-start)*3)*mj((end-j)*3),u=tap(.9,2.2)+tap(3.9,5.2)+tap(7,9.9)
   const q=RK.pose({drop,pitch,yaw},-1,RK.mix(r.tip,[-.27,.6,.26],u),[0,-.3,1],a.build)
   Object.assign(r,{tip:q.tip,wrist:q.wrist,elbow:q.elbow,dir:q.dir,grip:1-u})
   r.look=[a.rx+sin(a.ra)*.55,a.lift6+.65,a.ry+cos(a.ra)*.55]
  }else if(d>=0&&d<4.5){
   // V18 무릎을 보고 좌석 레버로 오른손을 내린 뒤 몸을 등받이에 기댄다.
   const k=mj(d*2)*mj(4.5-d),u=mj((d-1)*2)*mj((4-d)*2),b={drop,pitch:pitch+.23*k-.1*u,yaw:-.12*k}
   armsB2(a,b,RK.mix(r.tip,[-.22,.36,.015],u),[0,-1,.2],r.other.tip)
  }
 }
 function playB2(a,now){
  const v=a.momB2
  a.propB2=null
  if(a.heldB2){a.heldB2=false;if(a.reach6===a.lastB2)a.reach6=null;a.lastB2=null}
  if(!v||!RK||a.put26||a.skip36)return
  const b={drop:0,pitch:0,yaw:0},t=now-v.start,k=mj(t*2)*mj((v.t-t)*2),w=sin(t*5)
  if(v.hug||v.id===8&&t>=3){
   // 손으로 아이의 등과 허벅지를 받친다. 다리는 보호자의 기존 보행을 그대로 사용한다.
   const u=v.hug?1:mj((t-3)/3.4)
   b.pitch=.33*(1-u);b.drop=.12*(1-u)
   armsB2(a,b,RK.mix([-.11,.91+.07*sin(15),.53],[-.07,.973,.269],u),RK.mix([.05,-.75,.53],[.52,.32,.41],u),RK.mix([.13,.99,.4],[.284,1.24,.327],u),.27)
  }else if(v.cake){
   const d=a.sit4||0
   cakeB2(a,{pitch:-.14*d,drop:.58*d,yaw:0},d)
  }else if(v.catchB2){
   const u=mj((now-v.catchB2-7.9)*.57)
   armsB2(a,b,[-.12+.3*u,1.02,.34],[0,-.4,.75],[.12+.3*u,1.02,.34],.8,u)
  }else if(v.stroller){
   const p=armsB2(a,b,[-.12,1.02,.29],[0,-.4,.75],[.12,1.02,.29])
   propB2(a,'B02_stroller',[p[0],p[1]-.51,p[2]+.07],[.59,.50,.20])
  }else if(v.purse){
   if(!a.carry6?.some(q=>q.kind==='A11_shoulder'))propB2(a,'A11_shoulder',[.233,1.32,.01],[.85,.87,.85])
   return
  }else if(v.id===6){
   const dip=v.frame===3?k:0
   b.pitch=.08+.24*dip;b.drop=.24*dip
   const y=1.2-.29*dip,p=armsB2(a,b,[-.11,y,.315],[.24,.4,.9],[.11,y,.315],.8,k)
   propB2(a,'D03_tablet',p,[.9,.9,.9],t>1&&t<1.3?[1.6,1.8,2,.7]:null)
  }else if(v.id===7||v.id===8){
   const wake=v.id===8,u=mj(t*.8)*mj((v.t-t)*.65)
   b.pitch=.33*u;b.drop=.12*u
   const p=armsB2(a,b,[-.11,.91+u*(wake?.07*w:-.09),.21+.32*u],[.05,-.75,.53],wake?[.13,.99,.4]:null,.7,k)
   if(!wake&&t>1.6)propB2(a,'A11_shoulder',RK.mix(p,[.233,1.32,.01],mj(t-3.3)),[.85,.87,.85])
  }else if(v.id===9){
   // V9 유모차가 차량 안쪽에서 접힌 채 나와 승하차 칸 안에서 펴진다.
   const fold=mj((t-6)*.65),pass=mj((t-8)*.53),unfold=mj((t-2.4)*.75)*(1-fold),low=mj((t-1.7)*.68)*(1-fold),out=mj((t-.3)*.55)
   b.pitch=.22*(1-out)
   const p=armsB2(a,b,[-.13-.347*pass,1.03-.2*low,.37],[0,-.4,.86],[.13-.347*pass,1.03-.2*low,.37],.86,k)
   propB2(a,'B02_stroller',[p[0]-.3*pass,.53*(1-low),p[2]+.335*unfold+.55*(1-out)],[.59+.21*unfold,.48+.32*unfold,.20+.60*unfold])
  }else if(v.id===57){
   const connect=mj((t-2)*.5)*mj((14-t)*.6)
   b.pitch=.28*connect
   const p=armsB2(a,b,[-.105,.95,.32+.058*connect],[0,-.7,.65],[.105,.95,.32+.058*connect],.85,k)
   const active=t>11.5
   propB2(a,'M07_slab',[p[0]-.115,p[1]-.1,p[2]],[.23,.1,.13],active?[.08,.84,.2,.4]:[.84,.12,.02,.5])
   const pack=a.toolB2
   a.clipsB2??=[{M:new Float32Array(12)},{M:new Float32Array(12)}]
   for(let i=0;i<2;i++){
    a.toolB2=a.clipsB2[i]
    propB2(a,'M07_slab',[p[0]-.094+i*.15,p[1]-.032,p[2]+.059],[.036,.036,.10+.044*connect],i?[.8,.03,.02,.5]:[.01,.01,.01,.5])
   }
   a.propB2=a.toolB2=pack
  }else if(v.id===35){
   armsB2(a,b,[-.31+.145*w,1.68,.16],[0,1,.1],null,.1,k)
  }else if(v.id===36){
   b.yaw=.18*w
   const p=armsB2(a,b,[-.08,1.17,.36],[.33,.45,.85],[.08,1.17,.36],.6,k)
   propB2(a,'M02_slip',p,[1,1,1])
  }else return
  a.heldB2=true;a.lastB2=a.reach6
 }
 // 뒷문이 다 열린 뒤 같은 아이를 좌석에서 들어 올린다. 통로에서는 앉기·발 고정 없이 품에 기댄다.
 function hugB2(a,c,adult,lag){
  const t=c.wakeB2==null?9:c.wakeB2+lag
  if(t<=3)return
  const lift=mj((t-3)/3.4),door=mj((t-3)/2.05),turn=mj((t-3.66)/2.29)
  const side=c.kidSideB2||-1,co=cos(adult.ra),si=sin(adult.ra)
  const x=adult.rx+.247*co+.247*si,z=adult.ry-.247*si+.247*co
  // 열린 문 밖으로 나오기 전엔 지붕 아래. 아이 발을 먼저 빼고 차 밖에서 일으킨다.
  const ax=c.x+cos(c.yaw)*side*(head.cars[c.type].size[0]*.5+.051)+sin(c.yaw)*(head.cars[c.type].door[2][2]-.8)
  const az=c.z-sin(c.yaw)*side*(head.cars[c.type].size[0]*.5+.051)+cos(c.yaw)*(head.cars[c.type].door[2][2]-.8)
  const end=mj((t-4.45)/1.95)
  a.rx=a.x=mixn(mixn(a.rx,ax,door),x,end)
  a.ry=a.y=mixn(mixn(a.ry,az,door),z,end)
  a.ra=a.a=c.yaw+Math.atan2(sin(adult.ra+PI+.46-c.yaw),cos(adult.ra+PI+.46-c.yaw))*turn
  a.foot=null;a.sit4=1-door;a.pose=door<.5?11:10;a.walk=0;a.state='duty'
  const H=a.stature,target=.971*adult.stature
  a.lift6=mixn(a.lift6,target-.925*H,lift)
  a.nod35=.22*turn
  const b={drop:(.925-a.seatH/H-.069)*(1-door),pitch:-.14+.291*turn,yaw:0}
  armsB2(a,b,[-.18,1.247-b.drop,.234],[.24,.4,.76],[.204,1.219-b.drop,.211],.14)
 }
 const inside=new Map()
 function riders(L,fr,ball,u){const seen=new Set()
  for(const c of cars.values()){const m=c.in26|0;if(!m)continue
   for(let n=0;n<4;n++)if(m&(1<<n)||n===0&&m&16){const id=c.id*8+n+(m&16&&!n?4:0);seen.add(id);let a=inside.get(id);if(!a){a=make(id+30000,c.id,n,m&16&&!n?1:0);globalThis.Audit39?.person(a,c.id,n,true);a.act7=1;a.ride41=c.id;a.place41=n;inside.set(id,a)}
    const active=floor38==='B2'&&globalThis.MomentsB2
    // 차 길 자료의 뒷좌석 순서는 2번 오른쪽, 3번 왼쪽. 진입 때부터 같은 자리에 둔다.
    const seat=active&&n>=2&&(c.kidSideB2??-1)<0?5-n:n
    if(!sit26(K,a,head.cars[c.type],{x:c.x,y:c.y,z:c.z,yaw:c.yaw,speed:c.v||0},seat))continue
    if(active){
     rideB2(a,c,n,(u-1)*.25)
     const adult=n===2&&c.hugB2&&list.get(c.hugB2)
     if(adult)hugB2(a,c,adult,(u-1)*.25)
    }
    ball.center.set(a.rx,c.y+.9,a.ry);if(fr&&fr.intersectsSphere(ball))L.push(a)}}
  for(const id of inside.keys())if(!seen.has(id))inside.delete(id)}
 const watch38=[]
 function draw(u,dt,clock,fr,size,H,camera36,key36){if(!ready)return
  const px=1.72*H/size;level=2 // 멀든 가깝든 같은 몸 하나(광수 12/26 19:48)
  const s=new THREE.Sphere(new THREE.Vector3(),1.3),L=[]
  const m38=globalThis.Day33?.minute??now38?.m,night38=globalThis.Home38?.dawn?.(m38)
  if(night38){
   const post=globalThis.Home38.night(floor38,m38,null)
   for(let i=0;i<post.length;i++){
    const q=post[i],a=watch38[i]??=make(53000+i,0,0,2)
    a.body26=q.body;a.a=a.pa=a.ra=q.yaw;a.x=a.px=a.rx=q.x;a.y=a.py=a.ry=q.z
    a.phase=(clock*(i?.76:1.04))%1;a.goal=q.walk?[q.x+sin(q.yaw),q.z+cos(q.yaw)]:null
    a.state='duty';a.walk=+q.walk;a.pose=i?17:10;a.lift6=0;a.tier=level;a.screenHeight=px
    s.center.set(q.x,.9,q.z);if(!fr||fr.intersectsSphere(s))L.push(a)
   }
  }else for(const a of list.values()){
   if(a.skip36||rr&&!rr.visible(a))continue
   let x=a.px+(a.x-a.px)*u,z=a.py+(a.y-a.py)*u;const on=a.v26>.05&&a.mode26===0;a.goal=on?[x+1,z]:null;a.state=on?'approach':a.mode26===3?'order':'browse'
   // 짐칸 앞: 다가섬 · 넣기 · 끝나면 제자리
   const car=cars.get(a.car26);let near=0;if(RK&&car&&a.mode26===4)near=shelve(a,car,clock);else if(a.put26){a.reach6=null;a.off26??=clock;near=a.put26.near*(1-mj((clock-a.off26)/.7));if(!(car?.trunk>.02)&&!car?.doors.some(d=>d>.05)){a.put26=null;a.off26=undefined;a.carry6=null;near=0}}
   if(near){x+=sin(a.a)*near;z+=cos(a.a)*near}
   if(!a.put26)sign(a,dt,clock)
   K.updateMotion(a,x,z,dt,u,clock)
   globalThis.Audit39?.heading([a],a.f,clock)
   const io=a.mode26===1||a.mode26===2,k=a.u0+(a.u1-a.u0)*u,seat=io?(a.mode26===1?1-k:k):0
   a.sit4=io?min(1,max(0,(seat-.18)/.62)):0;a.pose=POSE[max(0,a.mode26)]??10;if(io){a.rx=x;a.ry=z;a.walk=0}
   if(rr&&!rr.visible(a))continue
   a.lift6=0;s.center.set(a.rx,.9,a.ry);if(!fr||!fr.intersectsSphere(s))continue;a.tier=level;a.screenHeight=px;L.push(a)}
  if(!night38){globalThis.Home38?.spaceGarage(L,meta?.fixed38?.[floor38],dt,clock);if(floor38==='B2'&&globalThis.MomentsB2)for(const a of L)playB2(a,momentAt+(u-1)*.25);riders(L,fr,s,u)}for(const a of L){a.tier=level;a.screenHeight=px}
  garage40?.paint(u)
  if(floor38!=='B2'&&globalThis.MomB3B5)MomB3B5.native(floor38,L,cars,clock)
  const n=L.length
  id36?.pickList(key36,L,camera36,0);K.setup(false,0);const i=batch.update(L,n,clock,0);rr?.render(batch,L,clock);if(props){wands(L,batch.matrices);if(floor38==='B2'&&globalThis.MomentsB2)for(const a of L)if(a.propB2){free.push(a.propB2);if(a.momB2?.id===57&&a.clipsB2)free.push(...a.clipsB2)}}
  const q=props?.update(L,batch.matrices,clock,{hide:0,free,px:px/1.72});api.stats={people:n,tri:i.triangles+(q?.triangles||0),calls:i.calls+(q?.calls||0)}}
 const api={take,draw,list,loaded,get ready(){return ready},stats:{people:0},dispose(){garage40?.dispose();batch.mesh.removeFromParent();props?.mesh.removeFromParent();batch.dispose?.();props?.dispose?.()}}
 return api}

// ── 지하 주차층에 붙이기(packs/parking.js 의 fleet20 자리) ──
// 지하 정차 차량의 여닫이문. 옆 칸 차체의 앞·뒤 끝과 문이 쓸고 가는 구간을 차 좌표에서 견준다.
function doorLimit38(c,all,models){
 if(!c.doors.some(q=>q>.001))return
 const m=models[c.type],cx=cos(c.yaw),sx=sin(c.yaw)
 for(let i=0;i<4;i++){
  const angle=c.doors[i]
  if(!(angle>.001)||i>1&&(m.slide===3||m.slide===1&&i===3))continue
  const [hx,,hz]=m.door[i],sign=hx>0?1:-1
  const length=Math.max(.84,Math.min(1.34,m.door[0][2]-m.door[2][2]+(i>1?.01:.085)))
  let open=angle
  for(const b of all.values()){
   if(b===c||abs(b.x-c.x)>6||abs(b.z-c.z)>6||abs(b.y-c.y)>.95)continue
   const dx=b.x-c.x,dz=b.z-c.z,side=(dx*cx-dz*sx)*sign,along=dx*sx+dz*cx
   if(side<.8||side>3.8)continue
   const yaw=b.yaw-c.yaw,u=abs(cos(yaw)),v=abs(sin(yaw)),[w,,l]=models[b.type].size
   const depth=.5*(w*v+l*u)
   if(along-depth>hz+.06||along+depth<hz-length-.06)continue
   const gap=side-.5*(w*u+l*v)-abs(hx)-.075
   open=min(open,Math.asin(max(0,min(1,gap/length))))
  }
  c.doors[i]=open
 }
}
async function mount({LEVEL,S,D,cam,overhead,dirty,guide,target,lift}){
 await load();const fi=['B2','B3','B4','B5'].indexOf(LEVEL),st=stage({S,D,overhead,room:[242.5,-91.9,132.3,162.9],eyeOf:()=>{const c=typeof cam==='function'?cam():cam,e=c?.matrixWorld?.elements;if(!e)return null;const l=hypot(e[8],e[9],e[10]);return {x:e[8]/l,y:e[9]/l,z:e[10]/l}}});st.dirty=dirty;st.single(await everyNear());const rr=move&&globalThis.Restroom33?.parkingView(LEVEL,THREE,D,cam),crowd=move?folks(D,st.cars,rr,LEVEL):null
 const recs=st.cars;let calls=[],clock=0,asked=0,waiting=true,fresh=false,occ=null,people=[],lag=0,released=false
 sink=m=>{if(released||m.fi!==fi)return;waiting=false;take(m)}
 function take(m){const A=m.cars,seen=new Set();let bake=false
  for(let i=0;i<A.length;i+=NF){const id=A[i];seen.add(id);let c=recs.get(id);const now={x:A[i+3],y:A[i+4],z:A[i+5],yaw:A[i+6],pitch:A[i+7],steer:A[i+8],roll:A[i+9],doors:[A[i+10],A[i+11],A[i+12],A[i+13]]}
   if(!c){c=st.add({id,type:A[i+1],paint:A[i+2],...now,live:!!A[i+16]});if(!c)continue;c.from=c.to=now;bake=true}
   else{c.from={x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,steer:c.steer,roll:c.roll,doors:c.doors};c.to=now}
   if(m.mb)Object.assign(c,m.mb.cars[id])
   c.trunkTo=A[i+14];c.lampRaw=A[i+15];c.v=A[i+18];c.stall=A[i+17];c.in26=A[i+19]
   if(!!A[i+16]!==c.live){c.live=!!A[i+16];if(!c.live){Object.assign(c,now);c.from=c.to=now;c.lamp=0;st.write(c)}bake=true}}
  for(const id of [...recs.keys()])if(!seen.has(id)){if(!recs.get(id).live)bake=true;st.remove(id)}
 if(fi>0&&m.mom41)globalThis.MomB3B5?.read(LEVEL,m.mom41,clock)
  people=m.people;if(m.bank40)people.bank40=m.bank40;crowd?.take(people,m.mb,m.time)
  if(!fi&&globalThis.MomentsB2&&crowd)api26.momB2={cars:recs,people:crowd.list,time:m.time}
  if(crowd)rr?.take(m.rr33,crowd.list);if(bake)dirty();occ=m.occ;calls=m.lifts;fresh=true;lag=0}
 {let ok=false;const p=mind(fi,true).then(()=>{ok=true});while(!ok){worker?.postMessage({hurry:1});await Promise.race([p,new Promise(r=>setTimeout(r,300))])}await p}inFloor=true;worker.postMessage({fi,rr33:rr?.config})
 await new Promise(ok=>{let n=0;const w=()=>{fresh||++n>300?ok():setTimeout(w,20)};w()})
 // 몸 그림은 화면을 그리기 전에 받는 편이 훨씬 빠름. 너무 오래 걸리면 먼저 보여 주고 뒤에 나타남
 if(crowd){
  if(globalThis.Memory36)await Memory36.waitFor(crowd.loaded,29000)
  else await Promise.race([crowd.loaded,new Promise(r=>setTimeout(r,9000))])
 }
 const mix=(a,b,u)=>a+(b-a)*u,turn=(a,b,u)=>{const d=Math.atan2(sin(b-a),cos(b-a));return a+d*u}
 const fr={center26:target},H=.25;let prevT=null,frustum=null,size=60,doneOcc=null,offAt=0
 const api={sim:null,models:head.cars.map(c=>c.key),occupied:false,vehicles:[],get count(){return recs.size},get people(){return people},crowd,ask,stage:st,stats:st.stats,get time(){return clock},
  step(t,show){const dt=prevT===null?0:min(.5,max(0,t-prevT));prevT=t;lag+=dt;clock+=dt
   if(move&&lag>=H-.02&&!waiting){waiting=true;const off=now38&&frustum&&clock-offAt>1?(offAt=clock,[...recs.values()].filter(c=>!c.live&&!st.seen(c)).map(c=>c.id)):undefined;worker.postMessage({step:H,momentsB2:!fi&&!!globalThis.MomentsB2,off,lifts:lift?lift(calls,t):null});}
   const u=min(1,lag/H),blink=(clock*1.5)%1<.5;let moved=false
   for(const c of recs.values()){if(!c.live)continue;const a=c.from,b=c.to
    c.x=mix(a.x,b.x,u);c.y=mix(a.y,b.y,u);c.z=mix(a.z,b.z,u);c.yaw=turn(a.yaw,b.yaw,u);c.pitch=mix(a.pitch,b.pitch,u);c.steer=mix(a.steer,b.steer,u);c.roll=mix(a.roll,b.roll,u);c.doors=a.doors.map((v,i)=>mix(v,b.doors[i],u));c.trunk+=max(-dt,min(dt,(c.trunkTo||0)-c.trunk))
    if(!fi&&globalThis.MomentsB2&&c.waveB2!==undefined){
     const t=c.waveB2+(u-1)*H,h=head.cars[c.type].size[1]
     c.windowB2=t>0&&t<5?h-.55*min(1,t,5-t):0
    }
    c.lamp=blink?c.lampRaw:c.lampRaw&15;moved=true}
   if(moved)for(const c of recs.values())if(c.live){doorLimit38(c,recs,head.cars);st.write(c)}
   if(moved&&frustum)st.select(size,frustum,'live')
   if(crowd&&frustum)crowd.draw(u,dt,clock,frustum,size,innerHeight,cam,LEVEL)
   if(occ&&guide&&occ!==doneOcc){guide(meta.stalls[fi],occ);doneOcc=occ}},
  // 자동문이 보는 사람 자리
  folk(){return crowd?[...crowd.list.values()].map(a=>[a.rx,a.ry]):[]},
  select(s,f){size=s;frustum=f;f.center26=target();return st.select(s,f)},
  // 시험용: 화면을 안 거치고 계산만 앞으로
  async skip(sec){for(let k=0;k<sec;k+=1){waiting=true;worker.postMessage({step:min(1,sec-k),momentsB2:!fi&&!!globalThis.MomentsB2});while(waiting)await new Promise(r=>setTimeout(r,2))}for(const c of recs.values()){Object.assign(c,c.to);c.from=c.to;st.write(c)}dirty()},
  release(){if(api26.momB2?.cars===recs)api26.momB2=null
   if(fi>0)globalThis.MomB3B5?.leave(LEVEL)
   if(globalThis.Audit39&&crowd)for(const a of crowd.list.values())globalThis.Audit39.remember(a,clock)
   released=true;inFloor=false;sink=null;rr?.dispose?.()
   if(globalThis.Memory36&&crowd&&!crowd.ready)crowd.loaded.then(()=>crowd.dispose(),()=>crowd.dispose())
   else crowd?.dispose()
   st.dispose()}}
 return api}
// ── 바깥: 옥외 주차장에 세운 차 + 큰길을 달리는 차(움직임은 원래 plaza.js 의 신호·차간 계산 그대로) ──
async function outdoor({S,D,yard,dirty,cars}){
 await load();const st=stage({S,D,outside:true});st.dirty=dirty
 RoadPerf36.attach(st,await everyNear(),head)
 let q=1226;const R=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const names=Object.keys(KIND),of=l=>{let n=0;for(const k of l)n+=SHARE[k]??1;let r=R()*n;for(const k of l){r-=SHARE[k]??1;if(r<0)return k}return l[0]}
 const WANT=[35,30,25,10],have=[1,1,1,1],paint=t=>{const c=head.cars[t].cat,n=have.reduce((a,b)=>a+b);let b=-1,bs=-1e9;c.forEach((p,k)=>{if(!p.length)return;const v=WANT[k]/100-have[k]/n+(R()-.5)*.06;if(v>bs){bs=v;b=k}});have[b]++;return c[b][floor(R()*c[b].length)]}
 const free={deck:0,east:0},Y0=.17,fill=.72,Y38=day38&&window.Yard38&&window.Street26?.sim,home=[] // Y38: 시각마다 차가 나가고 들어오는 옥외(packs/yard38.js)
 for(const s of yard?.L.STALLS||[]){
  // 칸 머리 줄에 선 가로등 받침(반지름 0.28 m)이 칸 안으로 들어오면 그만큼 물려 세움
  const post=yard.L.LAMPS.some(p=>abs((p[0]-s.cx)*s.hx+(p[1]-s.cz)*s.hz-2.65)<.4&&abs((p[0]-s.cx)*s.hz-(p[1]-s.cz)*s.hx)<1.7)
  const zone=s.who==='손님'?(s.x1<260?'deck':'east'):null;let put=false
  if(R()<(s.t==='장애인'?.38:fill))for(let n=0;n<12&&!put;n++){
   const key=s.t==='전기차'?'ev6':s.t==='경차'?of(['morning','spark','ray']):of(names.filter(k=>k!=='ev6'&&(KIND[k]!==0||R()<.35))),type=carsOf[key],c=head.cars[type],L=c.size[2]
   for(const m of R()<.45?[1,0]:[0,1]){ // 0 앞으로, 1 뒤로. 멈춤턱(머리에서 0.84 m)과 충전기 기둥(0.27 m)에 안 닿는 자리
    const oh=L/2-abs(m?c.rz:c.fz),gap=max(.86-(oh-c.radius),s.t==='전기차'?.31:post?.36:.07);if(gap+L>5.27)continue
    // 차종과 칸을 뽑는 순서 및 차로 쪽 3 cm 한계는 보존. 남는 깊이 안에서만 머리를 물린다.
    const slack=min(.12,5.27-gap-L)*R(),margin38=s.cx<347?gap+slack:min(5.27-L,max(gap+slack,s.t==='전기차'?.38:0,post?.46:.18)),o=2.65-margin38-L/2,yaw=m?Math.atan2(-s.hx,-s.hz):Math.atan2(s.hx,s.hz)
    const car={id:'y'+s.i,type,paint:paint(type),x:s.cx+s.hx*o,y:Y0,z:s.cz+s.hz*o,yaw,live:false,stall:s};if(Y38){car.nose=!!m;home.push(car)}else st.add(car);put=true;break}}
  if(!put&&zone)free[zone]++}
 yard?.vac26?.([free.deck,free.east])
 if(Y38&&yard){api26.scene38=D;Yard38.make({st,home,L:yard.L,head,paint,pick:()=>carsOf[of(names.filter(k=>k!=='ev6'&&(KIND[k]!==0||R()<.35)))],vac:yard.vac26,dirty})}
 // 큰길: 줄지은 차마다 차종 하나
 const road=cars.map((v,i)=>{const type=carsOf[of(names)];return st.add({id:'r'+i,type,paint:paint(type),x:v.x,y:0,z:v.z,yaw:0,live:true,v0:v})})
 // 지하로 내려가기 전에 일꾼을 미리 돌려 둠: 들어가면 이미 여러 대가 여러 단계를 지나는 중
 if(move)setTimeout(()=>mind(1).catch(e=>console.warn('[cars26]',e.message)),1500)
 let size=60,fr=null
 return {stage:st,stats:st.stats,free,
  light(n,sun,amb){const o=st.own,g=(c,k)=>new THREE.Vector3(c.r*k,c.g*k,c.b*k);o.sunD.value.copy(sun.position).sub(sun.target.position).normalize();o.sunC.value.copy(g(sun.color,sun.intensity));o.skyC.value.copy(g(amb.color,amb.intensity));o.gndC.value.copy(g(amb.groundColor,amb.intensity));o.day.value=1-.82*n;st.night=n>.6},
  select(s,f,target){size=s;fr=f;f.center26=target;return st.select(s,f)},
  draw(f,target){for(const c of road){const v=c.v0;c.x=v.x;c.z=v.z;c.yaw=v.dir>0?PI/2:-PI/2;c.roll=v.dist/head.cars[c.type].radius;c.show=v.x>=190&&v.x<=425
    const slow=v.speed<(c.last??0)-.004||v.speed<.05;c.last=v.speed;c.lamp=(slow?4:0)|(st.night?3:0);st.write(c)}
   f.center26=target;st.select(size,f,'live')}}}
// Street and Journey own their bone textures. The work sheet and palette are immutable.
let work45
function work27(){
 if(!globalThis.Open45?.active)return makeWork45()
 return work45??=makeWork45().catch(e=>{work45=null;throw e})
}
async function makeWork45(){
 const q=open(await gz('work27')),h=q.h,u=decode(q.b,0,h.parts,h.counts),pal=new Float32Array(256*4)
 h.pal.forEach(([c,r,g,b],i)=>pal.set([r/255,g/255,b/255,c],i*4))
 for(const t of Object.values(h.models))t.levels=t.levels.map(i=>u.list[i])
 return {models:h.models,sheet:sheet(u),colour:data(pal,256,1),data}
}
const api26={on,day38,clock,hourly,onClock(f){ears38.add(f);return()=>ears38.delete(f)},load,mount,outdoor,stage,work27,trips,sit26,everyNear,get head(){return head},get worker(){return worker}}
return api26
})()
