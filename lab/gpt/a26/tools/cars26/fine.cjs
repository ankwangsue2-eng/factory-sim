#!/usr/bin/env node
// 화면에서 반 점보다 작은 조각만 빼는 차례표 굽기(광수 12/27 11:45): node tools/cars26/fine.cjs <나올 폴더> <차…>   ·  node tools/cars26/fine.cjs --묶기 <폴더> → packs/cars26/fine.bin
//  꼭짓점은 near-*.bin 그대로, 세모 차례만 더 구움(겉모양이 err 안에서만 움직임). 칠·유리·검은 테 경계는 보호하고 이음 고무선 표시도 그대로 옮김. 숨김 표(hide.bin)의 '한 번이라도 보이는' 세모에서 시작.
//  벌마다 그 벌을 쓰는 가장 가까운 거리(오차 = 0.5 점)의 그림을 온 모양과 견줘 다르면 덜 줄인 것을 씀. near-*.bin·hide.bin 이 바뀌면 다시. MESHOPT = meshoptimizer 를 npm 으로 받은 폴더
const fs=require('fs'),path=require('path'),zlib=require('zlib'),D=path.join(__dirname,'../../packs/cars26/'),ERR=(process.env.ERR||'.018,.05').split(',').map(Number),TRI=32,LIM=+(process.env.LIM||1),OK=3,SM=+(process.env.SM||0)
// 겹쳐 붙은 판(유리 위 테·유리 밑 검은 판·칠)이 서로 뚫지 않게 뒤로 미는 깊이(오차의 몇 배): [칠·가는 고무선, 유리, 나머지]
const BACK=[[.6,0,.3],[.6,.3,0],[.6,0,0],[.3,0,.15],[.3,0,0],[.12,0,.06],[0,0,0]],TRY=[[1,.5,6],[1,3,6],[1,8,6],[1,20,6],[.7,3,6],[.7,8,6],[.7,20,6],[.45,3,6],[.45,8,6],[.45,20,6],[.25,3,6],[.25,8,6],[.25,20,6],[.12,3,6],[.12,20,6]]
const open=b=>{const n=b.readUInt32LE(0);return{h:JSON.parse(b.subarray(4,4+n)),b:b.subarray(4+n)}},un=f=>zlib.gunzipSync(fs.readFileSync(D+f)),head=open(un('base.bin')).h
// 부위 p 의 꼭짓점 번호는 부위 안에서 셈(near-*.bin 의 묶음 k 그대로)
function near(key){const q=open(un('near-'+key+'.bin')),V=[],T=[],base=[],buf=q.b;let at=0
 q.h.near.forEach((part,k)=>{const [n,ni]=q.h.nearN[k],v=new Uint8Array(n*8);for(let b=0;b<8;b++){let p=0;for(let i=0;i<n;i++){p=p+buf[at+b*n+i]&255;v[i*8+b]=p}}at+=n*8;const w=new Uint32Array(v.buffer),o=V.length;base.push(o)
  for(let i=0;i<n;i++)V.push([w[i*2],w[i*2+1]]);let p=0;const I=[];for(let i=0;i<ni;i++){const z=buf[at+i]|buf[at+ni+i]<<8;p+=(z>>>1)^-(z&1);I.push(o+p)}at+=ni*2;for(let i=0;i<ni;i+=3)T.push([I[i],I[i+1],I[i+2],k])});return {V,T,base,parts:q.h.near}}
const hb=open(un('hide.bin'));{let p=0;for(const c of hb.h.cars){const n=c.groups*(1+hb.h.mw*4+TRI*3);c.b=hb.b.subarray(p,p+n);p+=n}}
const nor=b=>{let x=(b>>>13&255)/127.5-1,z=(b>>>21&255)/127.5-1,y=1-Math.abs(x)-Math.abs(z);if(y<0){const u=(1-Math.abs(z))*(x<0?-1:1),v=(1-Math.abs(x))*(z<0?-1:1);x=u;z=v}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
const L1=[.52,.81,-.27],WIDE=[0,.0045,.0065,.009,.0125,.0175,.0235,.035]
// 줄일 때 쓰는 갈래 색: 칠·가는 고무선 / 유리(비침) / 나머지는 제 색(등·은색 테·검은 테)
const look=ma=>{const p=head.pal[ma>>>3];if(p[0]===0||(ma&7))return [.95,.5,.1];if(p[0]===1)return [.05,.45,.95];const g=v=>Math.sqrt(v/255);return [g(p[1]),g(p[2]),g(p[3])]}
const VIEWS=[[.6,.6],[2.4,.6],[3.7,.95],[5.4,.35],[0,1.3],[1.6,.5]]
// 그림: tris=[a,b,c,굵기번호], 점 하나 = px m, 점마다 K×K 로 고르게. 이음 고무선은 화면에서 하는 것처럼 가는 만큼 칠에 섞음
function img(m,tris,[a,e],px,back=0,K=3,off=0,tie=0){const s=1/px*K,W=Math.ceil(6/px)*K,d=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)],u=[Math.cos(a),0,-Math.sin(a)],v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],Z=new Float32Array(W*W).fill(-1e9),C=new Uint8Array(W*W*3).fill(90),M=new Uint8Array(W*W*3).fill(128),H=new Uint8Array(W*W*2)
 const X=new Float32Array(m.n),Y=new Float32Array(m.n),Q=new Float32Array(m.n);for(let i=0;i<m.n;i++){const x=m.P[i*3],y=m.P[i*3+1]-.75,z=m.P[i*3+2];X[i]=(x*u[0]+z*u[2])*s+W/2+off*K;Y[i]=(x*v[0]+y*v[1]+z*v[2])*s+W/2+off*K;Q[i]=x*d[0]+y*d[1]+z*d[2]}
 for(const t of tris){const i=t[0],j=t[1],k=t[2],D=(X[j]-X[i])*(Y[k]-Y[i])-(Y[j]-Y[i])*(X[k]-X[i]);if(Math.abs(D)<1e-9)continue
  const ya=Math.max(0,Math.ceil(Math.min(Y[i],Y[j],Y[k])-.5)),yb=Math.min(W-1,Math.floor(Math.max(Y[i],Y[j],Y[k])-.5)),xa=Math.max(0,Math.ceil(Math.min(X[i],X[j],X[k])-.5)),xb=Math.min(W-1,Math.floor(Math.max(X[i],X[j],X[k])-.5));if(ya>yb||xa>xb)continue
  const p=head.pal[m.V[k][0]>>>24],cls=p[0],dz=back?back[cls===0||t[3]?0:cls===1?1:2]:0;let c=cls===0?[.42,.12,.10]:[p[1]/255,p[2]/255,p[3]/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  const on26=t[3]?m.outer(i):null
  if(t[3]){const q=Math.min(1,WIDE[t[3]]/px)**2;c=c.map((v,i)=>v*q+[.42,.12,.10][i]*(1-q))}
  for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const fx=x+.5-X[i],fy=y+.5-Y[i],g=(fx*(Y[k]-Y[i])-fy*(X[k]-X[i]))/D,h=((X[j]-X[i])*fy-(Y[j]-Y[i])*fx)/D;if(g<0||h<0||g+h>1)continue;const z=Q[i]*(1-g-h)+Q[j]*g+Q[k]*h-dz,o=y*W+x;if(z<=Z[o]-tie)continue;Z[o]=z
   let nx=0,ny=0,nz=0;if(on26){nx=on26[0];ny=on26[1];nz=on26[2]}else for(const [q,w]of [[i,1-g-h],[j,g],[k,h]]){nx+=m.N[q*3]*w;ny+=m.N[q*3+1]*w;nz+=m.N[q*3+2]*w}const l=(nx*d[0]+ny*d[1]+nz*d[2]<0?-1:1)/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l
   const li=.45+.2*ny+.75*Math.max(0,nx*L1[0]+ny*L1[1]+nz*L1[2]),gl=cls===1?.18*(1-Math.max(0,nx*d[0]+ny*d[1]+nz*d[2]))+.03:0;for(let r=0;r<3;r++)C[o*3+r]=255*Math.min(1,c[r]*li+gl)**(1/2.2);M[o*3]=128+60*nx;M[o*3+1]=128+60*ny;M[o*3+2]=128+60*nz;for(let s=0;s<2;s++)H[o*2+s]=shade(t[3]?0:cls,p,nx,ny,nz,d,SUNS[s])*(t[3]?1-Math.min(1,WIDE[t[3]]/px)**2:1)}}
 const w=W/K,R=new Float32Array(w*w*3),G=new Float32Array(w*w*3),on=new Uint8Array(w*w);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const q=(y/K|0)*w+(x/K|0),o=y*W+x;if(Z[o]>-1e8)on[q]=1;for(let r=0;r<3;r++){R[q*3+r]+=C[o*3+r]/K/K;G[q*3+r]+=M[o*3+r]/K/K}}return {R,G,on,w,H,Z}}
// 흰 칠·유리가 진짜 화면(cars26.js FS, 바깥 낮)에서 내는 밝기 0~255. 해는 차 기준 두 방향(차가 네 방향으로 서므로)
const SUNS=[[.483,.792,-.386],[-.386,.792,.483]]
function shade(cls,p,nx,ny,nz,d,L){const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},nv=Math.max(0,nx*d[0]+ny*d[1]+nz*d[2]),fr=(1-nv)**5,dn=2*(nx*d[0]+ny*d[1]+nz*d[2]),ry=ny*dn-d[1],rl=(nx*dn-d[0])*L[0]+ry*L[1]+(nz*dn-d[2])*L[2]
 const li=mix(.165,.524,ny*.5+.5)+.8*Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),env=mix(.17,mix(.68,.47,ss(0,.9,ry)),ss(-.12,.1,ry)),c=cls===0?.8:cls>3?.05:((p[2]/255+.055)/1.055)**2.4
 const o=cls===1?c*.35*li+env*(.1+.85*fr)+.009:cls===0?c*li+env*(.085+.62*fr+.16*(1-nv))+c*Math.max(0,rl)**18*.22:c*li+env*.03;const v=1-Math.exp(-1.22*o);return 255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)}
// 줄인 것의 한 점(화면처럼 점마다 한 번)이, 온 모양을 세 배 촘촘히 그린 것의 둘레 ±1 점 안 어느 색과도 HUE(11/255) 넘게 다르면 = 온 모양에 없던 색 = 눈에 보이는 회색 얼룩(광수 화면의 모닝 지붕·뒷유리).
//  이웃 색의 '범위'로 견주면 흰 지붕 끝(흰색~검은 유리) 옆의 회색을 못 잡아서 색 하나하나와 견줌. 온 모양이 꽉 찬 데 구멍이 나도 셈
const HUE0=+(process.env.HUE||11)
function stain(A,B,HUE=HUE0){const w=B.w,W=w*3,bad=new Uint8Array(w*w);let n=0,k2=0;for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let d=1e9,bg=0,u=B.H[i*2],v=B.H[i*2+1];const on=B.on[i]
 for(let a=-3;a<4&&d>HUE;a++)for(let b=-3;b<4;b++){const o=(y*3+1+a)*W+x*3+1+b;if(A.Z[o]<-1e8){bg=1;continue}if(on){const e=Math.max(Math.abs(A.H[o*2]-u),Math.abs(A.H[o*2+1]-v));if(e<d)d=e}}
 if(on?d>HUE:!bg){n++;bad[i]=1;if(bad[i-1]&&bad[i-w]&&bad[i-w-1])k2++}}return [n,k2]}
// 면이 보는 방향이 3×3 넘게 뭉쳐서 달라진 곳(약 12° 넘게, 이웃 점까지 봄) = 트렁크·지붕에 얼룩이 생기는 곳(광수 12/27 지하·바깥 사진에서 찾음)
function smear(A,B){const w=A.w,bad=new Uint8Array(w*w);let n=0;for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let d=0;for(const [P,Q]of [[A,B],[B,A]]){if(!P.on[i])continue;let in9=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)in9+=Q.on[i+a*w+b];if(in9<9)continue;for(let c=0;c<3;c++){let lo=999,hi=-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=Q.G[(i+a*w+b)*3+c];if(v<lo)lo=v;if(v>hi)hi=v}const v=P.G[i*3+c];d=Math.max(d,lo-v,v-hi)}}if(d>12)bad[i]=1}
 for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){let k=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)k+=bad[(y+a)*w+x+b];if(k===9)n++}return n}
// 한쪽 점의 색이 다른 쪽 3×3 이웃 점들의 색 범위를 24/255 넘게 벗어나면 다른 점(뭉친 곳은 12/255 부터 봄 — 검은 지붕 유리처럼 어두운 판이 바뀌는 것)(겉모양이 반 점까지는 움직일 수 있어서 이웃까지 봄). 3×3 로 뭉치면 찢어진 것
function odd(A,B){const w=A.w,bad=new Uint8Array(w*w);let n=0,t=0,cl=0;for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!A.on[i]&&!B.on[i])continue;t++;let d=0
 for(const [P,Q]of [[A,B],[B,A]])for(let c=0;c<3;c++){let lo=999,hi=-1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=Q.R[(i+a*w+b)*3+c];if(v<lo)lo=v;if(v>hi)hi=v}const v=P.R[i*3+c];d=Math.max(d,lo-v,v-hi)}if(d>24)n++;bad[i]=d>24?2:d>12?1:0}
 for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){let k=9,h=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=bad[(y+a)*w+x+b];if(!v)k--;if(v<2)h--}if(h===9)cl+=99;else if(k===9)cl++}return [n/t,cl]}
// 진짜 화면(점마다 한 번)으로 24 방향: 줄인 것이 온 모양과 다른 점의 비율이, 온 모양을 반 점 옆으로 민 것과 다른 점의 비율보다 작아야 씀
const STV=[],SF={};for(let i=0;i<12;i++)STV.push([i*2.39996+.3,[.45,.85,1.2,1.5][i%4]])
const ALL=[];for(let i=0;i<24;i++)ALL.push([i*2.39996,[.25,.5,.75,1,1.25,1.5][i%6]])
// 재료가 섞인 세모: 둘이 같은 재료(가는 고무선은 칠로 셈)인 쪽의 꼭짓점을 마지막에. 가는 선보다 칠을 먼저
const kin=ma=>(ma&7)||head.pal[ma>>>3][0]===0?-1:ma,last3=(q,I,i)=>{const M=[0,1,2].map(e=>q.mat[I[i+e]]),G=M.map(kin);let g=G[2];if(G[0]===G[1])g=G[0];let e=[2,0,1].find(e=>G[e]===g&&!(M[e]&7));if(e===undefined)e=[2,0,1].find(e=>G[e]===g);if(e===2)return;const v=[I[i],I[i+1],I[i+2]];for(let k=0;k<3;k++)I[i+k]=v[(k+e+1)%3]}
async function make(key,out){const {MeshoptSimplifier:S}=require(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer'));await S.ready;S.useExperimentalFeatures=true
 for(const k in SF)delete SF[k];const t0=Date.now(),m=near(key),c=hb.h.cars.find(c=>c.key===key),N=c.groups,o1=N*(1+hb.h.mw*4),nT=m.T.length,ever=new Uint8Array(nT),code=new Uint8Array(nT);if(c.tris!==nT)throw Error('숨김 표와 다름 '+key)
 for(let i=0;i<N;i++){let t=0;for(let k=0;k<TRI;k++){const e=o1+i*TRI+k,v=c.b[e]|c.b[e+N*TRI]<<8;if(v===65535)break;t=k?t+v:v;ever[t]=1;code[t]=c.b[o1+N*TRI*2+i*TRI+k]}}
 m.n=m.V.length;m.P=new Float32Array(m.n*3);m.N=new Float32Array(m.n*3);m.V.forEach(([a,b],i)=>{m.P.set([(a&4095)/4095*2.5-1.25,(a>>>12&4095)/4095*2.05-.05,(b&8191)/8191*5.5-2.75],i*3);m.N.set(nor(b),i*3)})
 // cars26.js regroup 의 outer 와 같은 셈: 고무선 표시(code)가 붙은 세모는 화면에서 '첫 꼭짓점 둘레 칠의 바깥쪽 법선' 하나로 칠해짐. 줄이면서 이 표시가 지붕 큰 세모에 붙으면 통째로 회색이 됨(모닝 지붕) → 검사 그림도 똑같이 칠함
 {const G=new Map(),f=Math.floor,cell=(x,y,z)=>(f(x/.05)+40)*10000+(f(y/.05)+4)*200+f(z/.05)+60,memo=new Map();for(const T of m.T)if(head.pal[m.V[T[0]][0]>>>24][0]===0)for(let e=0;e<3;e++){const i=T[e]*3,k=cell(m.P[i],m.P[i+1],m.P[i+2]);let c=G.get(k);if(!c)G.set(k,c=[0,0,0]);for(let r=0;r<3;r++)c[r]+=m.N[i+r]}
  m.outer=v=>{if(memo.has(v))return memo.get(v);const s=[0,0,0],x=m.P[v*3],y=m.P[v*3+1],z=m.P[v*3+2];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const c=G.get(cell(x+i*.05,y+j*.05,z+k*.05));if(c)for(let r=0;r<3;r++)s[r]+=c[r]}const l=Math.hypot(...s),o=l>.5?s.map(v=>v/l):null;memo.set(v,o);return o}}
 // 부위마다, 재료(색 번호+이음 굵기)마다 갈라진 꼭짓점. 세모의 색은 마지막 꼭짓점이 정함(flat)
 const area=new Map(),wide=new Set();m.T.forEach((t,i)=>{if(!ever[i]||code[i])return;const v=[0,1,2].map(k=>m.P.subarray(t[k]*3,t[k]*3+3)),a=[0,1,2].map(k=>v[1][k]-v[0][k]),b=[0,1,2].map(k=>v[2][k]-v[0][k]),k=m.V[t[2]][0]>>>24;area.set(k,(area.get(k)||0)+Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])/2)});for(const [k,a]of area)if(a>.12&&head.pal[k][0]!==0)wide.add(k)
 const runs=m.parts.map((part,k)=>{const T=[],id=new Map(),src=[],mat=[],cd=[],I=[];for(let t=0;t<nT;t++)if(ever[t]&&m.T[t][3]===k){const q=m.T[t],ma=(m.V[q[2]][0]>>>24)*8+code[t];for(let e=0;e<3;e++){const kk=q[e]*2048+ma;let v=id.get(kk);if(v===undefined){v=src.length;id.set(kk,v);src.push(q[e]);mat.push(ma)}I.push(v)}}
  const at=new Map(),pos=new Float32Array(src.length*3),nn=new Float32Array(src.length*6),lock=new Uint8Array(src.length);src.forEach((s,i)=>{for(let e=0;e<3;e++){pos[i*3+e]=m.P[s*3+e];nn[i*6+e]=m.N[s*3+e]}const L=look(mat[i]);for(let e=0;e<3;e++)nn[i*6+3+e]=L[e];const w=(m.V[s][0]&0xffffff)+'_'+(m.V[s][1]&8191);let a=at.get(w);if(!a)at.set(w,a=new Set());a.add(mat[i]>>>3)});// 유리(와 0.12 m² 넘는 넓은 판: 지붕 유리·검은 지붕)가 다른 재료와 만나는 테두리는 지킴(안 지키면 옆유리가 까맣게 먹힘)
  src.forEach((s,i)=>{const a=at.get((m.V[s][0]&0xffffff)+'_'+(m.V[s][1]&8191));if(a.size>1){if([...a].some(v=>head.pal[v][0]===1))lock[i]=2;else if([...a].some(v=>wide.has(v)))lock[i]=4}})
  return {part,k,src,mat,I:Uint32Array.from(I),pos,nn,lock}})
 // 세모마다 마지막 꼭짓점의 재료가 그 세모 재료(같은 재료끼리만 이어지므로 셋 다 같음)
 const tri=L=>{const o=[];L.forEach((I,r)=>{const q=runs[r];for(let i=0;i<I.length;i+=3)o.push([q.src[I[i]],q.src[I[i+1]],q.src[I[i+2]],q.mat[I[i+2]]&7])});return o}
 const full=runs.map(q=>q.I),cnt=L=>L.reduce((a,v)=>a+v.length/3,0),lv=[],info=[],bks=[],FT=tri(full);let prev=full
 for(const e of ERR){const px=2*e,A=VIEWS.map(v=>img(m,FT,v,px)),F=ALL.map(v=>img(m,FT,v,px,0,1)),mean=a=>a.reduce((x,y)=>x+y,0)/a.length,base=mean(ALL.map((v,i)=>odd(F[i],img(m,FT,v,px,0,1,.5))[0]));let got=null,last,gb
  const cand=[];for(const [f,nw,wc] of TRY)for(const lw of [0,1]){const L=runs.map(q=>{if(!q.I.length)return q.I;const w=e*nw,c=e*wc,[I]=S.simplifyWithAttributes(q.I,q.pos,3,q.nn,6,[w,w,w,c,c,c],q.lock.map(v=>v===2||v===4&&lw?2:0),0,e*f,['ErrorAbsolute','Permissive','Prune']);for(let i=0;i<I.length;i+=3)last3(q,I,i);return I});if(cnt(L)<cnt(prev)*.95)cand.push([f,nw,wc,lw,L])}
  for(const [f,nw,wc,lw,L] of cand.sort((a,b)=>cnt(a[4])-cnt(b[4]))){
   if(process.env.TABLE){const B=tri(L),bk=[.6*e,0,.3*e],s=STV.map((v,i)=>stain(SF[e+'_'+i]??=img(m,FT,v,px,0,3),img(m,B,v,px,bk,1)));console.log(key,e,[f,nw,wc,lw].join('/'),cnt(L),'얼룩',s.map(v=>v[0]).join(' '),'뭉침',s.map(v=>v[1]).join(' '),'찢김',VIEWS.reduce((a,v,i)=>a+odd(A[i],img(m,B,v,px,bk))[1],0));continue}
   const B=tri(L);for(const bz of BACK){const bk=bz.map(v=>+(v*e).toFixed(5));let cl=-1,w=9;cl=0;for(let i=0;i<VIEWS.length&&cl<=OK;i++){const q=img(m,B,VIEWS[i],px,bk);cl=odd(A[i],q)[1]+1000*Math.max(0,smear(A[i],q)-SM)}if(cl<=OK){let s=0,k=0;for(let i=0;i<STV.length&&cl<=OK;i++){const [n,q]=stain(SF[e+'_'+i]??=img(m,FT,STV[i],px,0,3),img(m,B,STV[i],px,bk,1));s+=n;k+=q;if(k>0)cl=1e5+s}if(cl>OK&&process.env.V)console.log(' ',key,e,[f,nw,wc,lw,bz].join('/'),cnt(L),'얼룩',cl-1e5,k)}if(cl<=OK&&w)w=mean(ALL.map((v,i)=>odd(F[i],img(m,B,v,px,bk,1))[0]))/base;const z=[[f,nw,wc,lw,bz].join('/'),cnt(L),+w.toFixed(2),cl];if(!last||w<last[2])last=z;if(process.env.V)console.log(' ',key,e,...z,'반 점 밀면',base.toFixed(3));if(cl>1e5+60)break;if(w<=LIM&&cl<=OK){if(process.env.SHOW)[[2.5,.85],[3.6,1.1],[.6,1.1],[5.6,.85]].forEach((v,i)=>{const w0=img(m,FT,v,px,0,1),w1=img(m,B,v,px,bk,1,0,.002),w=w0.w,o=Buffer.alloc(w*w*6);[w0,w1].forEach((q,s)=>{for(let y=0;y<w;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)o[((w-1-y)*w*2+s*w+x)*3+c]=q.on[y*w+x]?q.H[(y*w+x)*2+(c>>1)]:60});fs.writeFileSync(path.join(process.env.SHOW,key+'_'+e+'_'+i+'.ppm'),Buffer.concat([Buffer.from('P6 '+w*2+' '+w+' 255\n'),o]))})
    got=L;last=z;gb=bk;break}}if(got)break}
  if(got)prev=got;lv.push(got||(lv.length?lv[lv.length-1]:null));info.push(got?last:['못 씀',...(last||[])]);bks.push(got?gb:bks[bks.length-1]||[0,0,0])}
 // 담기: 벌·부위·이음 굵기마다 [부위 묶음 k, 굵기, 세모 수], 꼭짓점 번호(부위 안) 차이값
 const H=[],I=[];lv.forEach((L,l)=>{const g=[];if(L&&(!l||L!==lv[l-1]))L.forEach((ix,r)=>{const q=runs[r];for(let cd=0;cd<8;cd++){let n=0;for(let i=0;i<ix.length;i+=3)if((q.mat[ix[i+2]]&7)===cd){n++;for(let e=0;e<3;e++)I.push(q.src[ix[i+e]]-m.base[r])}if(n)g.push([r,cd,n])}});H.push(L?(l&&L===lv[l-1]?l-1:g):-1)})
 const b=Buffer.alloc(I.length*2);let p=0;I.forEach((v,i)=>{const d=v-p;p=v;const z=(d<<1)^(d>>31);if(z>65535)throw Error('차이값 넘침');b[i]=z&255;b[i+I.length]=z>>>8});fs.mkdirSync(out,{recursive:true});const j=Buffer.from(JSON.stringify({key,tris:nT,sig:c.sig,back:bks,l:H,n:I.length})),l=Buffer.alloc(4);l.writeUInt32LE(j.length);fs.writeFileSync(path.join(out,key+'.fine'),Buffer.concat([l,j,b]))
 console.log(key,cnt(full),'→',lv.map(L=>L?cnt(L):'없음').join(' / '),JSON.stringify(info),((Date.now()-t0)/1000).toFixed(0)+'초')}
const A=process.argv.slice(2)
if(A[0]==='--묶기'){ // 첫 벌(6 mm)은 온 모양과 세모 수가 비슷해(7할) 자리만 차지해서 뺌
 const E=ERR.slice(-2),L=head.cars.map(c=>{const q=open(fs.readFileSync(path.join(A[1],c.key+'.fine'))),n0=q.h.n,all=[],DROP=q.h.l.length-E.length;let p=0;for(let i=0;i<n0;i++){const z=q.b[i]|q.b[i+n0]<<8;p+=(z>>>1)^-(z&1);all.push(p)}
  let o=0;const runs=q.h.l.map(v=>typeof v==='number'?v:v.map(([k,c,n])=>{const a=all.slice(o,o+n*3);o+=n*3;return[k,c,n,a]})),out=[],I=[];runs.forEach((v,l)=>{if(l<DROP)return;if(typeof v==='number'&&v>=DROP){out.push(v-DROP);return}if(typeof v==='number')v=v<0?null:runs[v];out.push(v?v.map(([k,c,n,a])=>{I.push(...a);return[k,c,n]}):-1)})
  const b=Buffer.alloc(I.length*2);p=0;I.forEach((v,i)=>{const d=v-p;p=v;const z=(d<<1)^(d>>31);if(z>65535)throw Error('차이값 넘침');b[i]=z&255;b[i+I.length]=z>>>8});return {h:{...q.h,l:out,n:I.length,back:q.h.back.slice(DROP)},b}})
 const H=Buffer.from(JSON.stringify({err:[0,...E],cars:L.map(q=>q.h)})),l=Buffer.alloc(4);l.writeUInt32LE(H.length);const z=zlib.gzipSync(Buffer.concat([l,H,...L.map(q=>q.b)]),{level:9});fs.writeFileSync(D+'fine.bin',z);console.log('fine.bin',(z.length/1024).toFixed(0)+' KB')}
else (async()=>{for(const k of A.slice(1))await make(k,A[0])})()
