#!/usr/bin/env node
/* 손에 드는 물건·음식 그릇의 세모를 미리 줄여 굽기: node tools/props_lean.cjs <원본.js> <결과.js> <전역 이름> [오차 mm=1.5]
   거리와 상관없이 늘 이 모양 하나만 그림. 겉모양은 원본에서 '오차' 밖으로 안 움직이고, 그림·색·꺾인 모서리 자리는 그대로 둠(줄인 뒤 겉면을 촘촘히 재고, 0.7 m 앞 크기로 여섯 쪽에서 그려 다르게 보이면 더 작은 오차로 다시).
   meshoptimizer(npm)는 굽는 때만 씀: MESHOPT=<node_modules/meshoptimizer 가 있는 폴더>. 폰에는 안 들어감. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execFileSync}=require('child_process'),{pathToFileURL}=require('url')
const [src,out,name,mm='1.5']=process.argv.slice(2);if(!name){console.log('쓰기: node tools/props_lean.cjs <원본.js> <결과.js> <전역 이름> [오차 mm]');process.exit(2)}
let LIM=+mm/1000;const TOP=LIM,SAME=.003 /* 다르게 보이는 점 0.3 % 까지 */
;(async()=>{
const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
const text=fs.readFileSync(src,'utf8');new Function(text)();const D=globalThis[name],{nv,ni}=D,u=zlib.inflateSync(Buffer.from(D.bin,'base64'))
const V=[];let o=0;for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
const I=new Uint32Array(ni);{let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}}
if(o+3*ni!==u.length)throw Error('자료 꼴이 다름')
const s16=v=>v<<16>>16,P=i=>[0,1,2].map(c=>s16(V[c][i])/32767*D.range)
const nrm=i=>{let x=V[8][i]/255*2-1,y=V[9][i]/255*2-1,z=1-Math.abs(x)-Math.abs(y);const q=Math.max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
const near=(p,a,b,c)=>{ // 점과 세모의 거리²
 const s=(x,y)=>[x[0]-y[0],x[1]-y[1],x[2]-y[2]],d=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],ab=s(b,a),ac=s(c,a),ap=s(p,a),d1=d(ab,ap),d2=d(ac,ap),at=(v,w)=>{const q=[0,1,2].map(i=>p[i]-a[i]-ab[i]*v-ac[i]*w);return d(q,q)}
 if(d1<=0&&d2<=0)return at(0,0);const bp=s(p,b),d3=d(ab,bp),d4=d(ac,bp);if(d3>=0&&d4<=d3)return at(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return at(d1/(d1-d3||1),0)
 const cp=s(p,c),d5=d(ab,cp),d6=d(ac,cp);if(d6>=0&&d5<=d6)return at(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return at(0,d2/(d2-d6||1));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6)||1);return at(1-w,w)}
 const n=1/(va+vb+vc||1);return at(vb*n,vc*n)}
const area=(a,b,c)=>{const x=b.map((v,i)=>v-a[i]),y=c.map((v,i)=>v-a[i]);return Math.hypot(x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0])/2}
// 두 겉면이 서로 얼마나 떨어지나(양쪽, 점마다 + 면 안쪽 고르게)
function apart(A,B){const T=L=>{const r=[];for(let i=0;i<L.length;i+=3)r.push([P(L[i]),P(L[i+1]),P(L[i+2])]);return r},one=(X,Y)=>{let w=0;const sum=X.reduce((s,t)=>s+area(...t),0),box=Y.map(t=>[0,1,2].map(i=>[Math.min(t[0][i],t[1][i],t[2][i]),Math.max(t[0][i],t[1][i],t[2][i])]));let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647
  const test=p=>{let m=1e9;for(let k=0;k<Y.length;k++){let e=0;for(let i=0;i<3;i++){const q=Math.max(box[k][i][0]-p[i],0,p[i]-box[k][i][1]);e+=q*q}if(e<m)m=Math.min(m,near(p,...Y[k]))}w=Math.max(w,m)}
  for(const t of X){for(const p of t)test(p);const n=Math.min(40,Math.ceil(area(...t)/sum*1500));for(let k=0;k<n;k++){let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}test(t[0].map((v,i)=>v+(t[1][i]-v)*a+(t[2][i]-v)*b))}}return Math.sqrt(w)}
 const a=T(A),b=T(B);return Math.max(one(a,b),one(b,a))}
function seenOf(g,ND=260,PX=.0012){ // g = 세모 꼭짓점 xyz. 온 방향 260곳에서 봐 한 번도 안 드러난 세모(속에 파묻힌 면)는 0
 const n=g.length/9,seen=new Uint8Array(n);let left=n
 const GA=Math.PI*(3-Math.sqrt(5))
 for(let k=0;k<ND;k++){const y=1-1.98*(k+.5)/ND;/* 위에서 아래까지 온 방향 */const r=Math.sqrt(Math.max(0,1-y*y)),a=k*GA,d=[r*Math.cos(a),y,r*Math.sin(a)]
  const u0=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let U=[u0[1]*d[2]-u0[2]*d[1],u0[2]*d[0]-u0[0]*d[2],u0[0]*d[1]-u0[1]*d[0]];const l=Math.hypot(...U);U=U.map(v=>v/l);const V=[d[1]*U[2]-d[2]*U[1],d[2]*U[0]-d[0]*U[2],d[0]*U[1]-d[1]*U[0]]
  const m=n*3,X=new Float32Array(m),Y=new Float32Array(m),Z=new Float32Array(m);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
  for(let i=0;i<m;i++){const a=g[i*3],b=g[i*3+1],c=g[i*3+2];X[i]=(a*U[0]+b*U[1]+c*U[2])/PX;Y[i]=(a*V[0]+b*V[1]+c*V[2])/PX;Z[i]=a*d[0]+b*d[1]+c*d[2];x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);y0=Math.min(y0,Y[i]);y1=Math.max(y1,Y[i])}
  const W=Math.ceil(x1-x0)+3,H=Math.ceil(y1-y0)+3,B=new Float32Array(W*H).fill(-1e9)
  for(let i=0;i<m;i+=3){const ax=X[i]-x0+1,ay=Y[i]-y0+1,bx=X[i+1]-x0+1,by=Y[i+1]-y0+1,cx=X[i+2]-x0+1,cy=Y[i+2]-y0+1,D=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(D)<1e-6)continue
   const lx=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),hx=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),ly=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),hy=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5))
   for(let q=ly;q<=hy;q++)for(let w=lx;w<=hx;w++){const fx=w+.5-ax,fy=q+.5-ay,s1=(fx*(cy-ay)-fy*(cx-ax))/D,t1=((bx-ax)*fy-(by-ay)*fx)/D;if(s1<0||t1<0||s1+t1>1)continue;const z=Z[i]+(Z[i+1]-Z[i])*s1+(Z[i+2]-Z[i])*t1,o=q*W+w;if(z>B[o])B[o]=z}}
  // 세모 안 여러 점 + 테두리: 가장 앞보다 0.8 mm 넘게 안 뒤에 있으면 보임. 둘레 칸 가운데 가장 먼 깊이와 견줘 넉넉하게 봄
  for(let t=0;t<n;t++){if(seen[t])continue;const i=t*3,A=X[i]-x0+1,Q=Y[i]-y0+1,ex=X[i+1]-X[i],ey=Y[i+1]-Y[i],fx=X[i+2]-X[i],fy=Y[i+2]-Y[i],ez=Z[i+1]-Z[i],fz=Z[i+2]-Z[i],S=Math.min(12,Math.max(2,Math.ceil(Math.max(Math.hypot(ex,ey),Math.hypot(fx,fy))/3)))
   out:for(let a=0;a<=S;a++)for(let b=0;b<=S-a;b++){const u=a/S,v=b/S,x=Math.floor(A+ex*u+fx*v),y=Math.floor(Q+ey*u+fy*v),z=Z[i]+ez*u+fz*v+.0008;let far=1e9;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)far=Math.min(far,B[Math.min(H-1,Math.max(0,y+p))*W+Math.min(W-1,Math.max(0,x+q))]);if(z>=far){seen[t]=1;left--;break out}}}
 }
 return seen
}
// ── 눈으로 견주기: 0.7 m 앞에서 폰으로 본 만큼(한 점 0.3 mm, 큰 것은 1100점까지) 여섯 쪽에서 게임과 같은 빛·그림으로 그려, 둘레 두 점(0.6 mm) 안에 비슷한 색이 없는 점의 비율
let RAW=null,AW=1,AH=1
const VIEWS=[[.6,.35],[2.2,.35],[3.8,.5],[5.4,.1],[.1,-.25],[1.6,1.1]]
function img(runs,it,[yaw,pit]){const a=it.min,b=it.max,c=a.map((v,i)=>(v+b[i])/2),dg=Math.hypot(...b.map((v,i)=>v-a[i])),sc=Math.min(3333,1100/dg),W=Math.ceil(dg*sc)+8,H=W
 const d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],U=[Math.cos(yaw),0,-Math.sin(yaw)],Q=[d[1]*U[2]-d[2]*U[1],d[2]*U[0]-d[0]*U[2],d[0]*U[1]-d[1]*U[0]],Z=new Float32Array(W*H).fill(-1e9),O=new Uint8Array(W*H*3).fill(214)
 const li=(n)=>{const m=(x,y,t)=>x+(y-x)*t,dt=(q)=>Math.max(0,n[0]*q[0]+n[1]*q[1]+n[2]*q[2]),a=dt([-.4649,.7597,.4847]),b=dt([.7120,.4691,.5251]),c=dt([.3821,.7393,-.5545]),t=.5+.5*n[1];return [m(.5648,.66,t)+.6*a+.2168*b+.5*c,m(.504,.6252,t)+.5684*a+.2168*b+.411*c,m(.4185,.597,t)+.527*a+.24*b+.343*c]}
 for(const cl of [0,1])for(const [ix,clear] of runs)if(+clear===cl)for(let t=0;t<ix.length;t+=3){const v=[0,1,2].map(k=>{const i=ix[t+k],p=P(i).map((x,q)=>x-c[q]);return {x:W/2+sc*(p[0]*U[0]+p[1]*U[1]+p[2]*U[2]),y:H/2-sc*(p[0]*Q[0]+p[1]*Q[1]+p[2]*Q[2]),z:p[0]*d[0]+p[1]*d[1]+p[2]*d[2],n:nrm(i),u:[V[3][i]/65535,V[4][i]/65535],c:[5,6,7].map(q=>(V[q][i]/255)**2.2),m:V[10][i]}})
  const [a,b,e]=v,D=(b.x-a.x)*(e.y-a.y)-(b.y-a.y)*(e.x-a.x);if(Math.abs(D)<1e-9)continue
  for(let y=Math.max(0,Math.floor(Math.min(a.y,b.y,e.y)));y<=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,e.y)));y++)for(let x=Math.max(0,Math.floor(Math.min(a.x,b.x,e.x)));x<=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,e.x)));x++){const fx=x+.5-a.x,fy=y+.5-a.y,s=(fx*(e.y-a.y)-fy*(e.x-a.x))/D,q=((b.x-a.x)*fy-(b.y-a.y)*fx)/D;if(s<0||q<0||s+q>1)continue;const w=1-s-q,z=a.z*w+b.z*s+e.z*q,o=y*W+x;if(z<=Z[o])continue;if(!cl)Z[o]=z
   let n=[a.n[0]*w+b.n[0]*s+e.n[0]*q,a.n[1]*w+b.n[1]*s+e.n[1]*q,a.n[2]*w+b.n[2]*s+e.n[2]*q];const l=Math.hypot(n[0],n[1],n[2])||1,k=(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0?-1:1)/l;n=[n[0]*k,n[1]*k,n[2]*k];const tx=Math.min(AW-1,(a.u[0]*w+b.u[0]*s+e.u[0]*q)*AW|0),ty=Math.min(AH-1,(a.u[1]*w+b.u[1]*s+e.u[1]*q)*AH|0),g=li(n),al=cl?Math.min(1,(a.m-128)/127+.12):1
   for(let i=0;i<3;i++){const C=(a.c[i]*w+b.c[i]*s+e.c[i]*q)*(RAW[(ty*AW+tx)*4+i]/255)**2.2*(a.m===5?1.15:g[i]);O[o*3+i]=O[o*3+i]*(1-al)+255*Math.min(1,Math.max(0,C))**(1/2.2)*al}}}
 return {O,Z,W,H}}
const NEAR=[];for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)NEAR.push([x,y]);NEAR.sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2)
function differ(A,B){const {W,H}=A;let bad=0,all=0;const one=(X,Y)=>{for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const o=y*W+x;if(X.Z[o]<-1e8)continue;all++;let ok=false;for(let r=0;r<25&&!ok;r++){const k=(o+NEAR[r][1]*W+NEAR[r][0])*3;ok=Math.abs(X.O[o*3]-Y.O[k])<15&&Math.abs(X.O[o*3+1]-Y.O[k+1])<15&&Math.abs(X.O[o*3+2]-Y.O[k+2])<15}if(!ok)bad++}};one(A,B);one(B,A);return bad/Math.max(1,all)}
const NI=[];let before=0,after=0,worst=0,buried=0
// 이어진 덩어리마다 따로 줄임(손잡이 하나가 넘친다고 몸통까지 덜 줄이지 않게)
function lumps(ix){const at=new Map(),up=[],root=k=>{while(up[k]!==k)k=up[k]=up[up[k]];return k},key=i=>{const s=V[0][i]+','+V[1][i]+','+V[2][i];let k=at.get(s);if(k==null){k=up.length;up.push(k);at.set(s,k)}return k}
 for(let i=0;i<ix.length;i+=3){const a=root(key(ix[i]));up[root(key(ix[i+1]))]=a;up[root(key(ix[i+2]))]=a}
 const G=new Map();for(let i=0;i<ix.length;i+=3){const r=root(key(ix[i]));if(!G.has(r))G.set(r,[]);G.get(r).push(ix[i],ix[i+1],ix[i+2])}return [...G.values()]}
function lean1(ix){
 const map=new Map(),ids=[],loc=Uint32Array.from(ix,i=>{const key=V.map(c=>c[i]).join();let k=map.get(key);if(k==null){k=ids.length;map.set(key,k);ids.push(i)}return k}),n=ids.length,pos=new Float32Array(n*3),at=new Float32Array(n*9)
 ids.forEach((i,k)=>{pos.set(P(i),k*3);at.set([...nrm(i),V[3][i]/65535,V[4][i]/65535,V[5][i]/255,V[6][i]/255,V[7][i]/255,V[10][i]/255],k*9)})
 let last=0
 // 방향(빛)·그림 자리·색·재질이 어긋나는 것도 거리로 쳐서 함께 막음
 if(ix.length>12)for(let e=LIM;e>LIM*.3;e*=.7){const [r]=S.simplifyWithAttributes(loc,pos,3,at,9,[.004,.004,.004,1,1,.02,.02,.02,1],null,0,e,['ErrorAbsolute','Permissive']),q=Array.from(r,k=>ids[k]);if(!q.length||q.length===last)continue;last=q.length;if(q.length===ix.length)break;const g=apart(ix,q);if(g<=LIM){worst=Math.max(worst,g);return q}}
 return ix}
function lean(ix,clear){let src=ix;if(!clear&&ix.length>90){const s=seenOf(ix.flatMap(P));src=ix.filter((_,k)=>s[k/3|0]);buried+=(ix.length-src.length)/3}
 return lumps(src).flatMap(lean1)}
{const f='/tmp/props_lean_atlas';fs.writeFileSync(f+'.webp',Buffer.from(D.atlas.split(',')[1],'base64'));[AW,AH]=JSON.parse(execFileSync('python3',['-I','-c','import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGBA");open(sys.argv[2],"wb").write(im.tobytes());print(list(im.size))',f+'.webp',f+'.raw']));RAW=fs.readFileSync(f+'.raw')}
const runsOf=l=>Array.isArray(l[0])?l:l.flatMap(v=>v.runs)
for(const id in D.items){const it=D.items[id],b0=before,a0=after
 // 색 바꾸기(가방·봉투 색)가 나누는 '물건 원래 밝기'는 줄이기 전 값 그대로 적어 둠(세모 수로 평균 내던 것이라 줄이면 색이 달라짐)
 {let q=0,n=0;for(const r of runsOf(it.l[0]))for(let t=r[0]*3;t<(r[0]+r[1])*3;t++){const i=I[t];if(V[10][i]!==4){q+=.3*(V[5][i]/255)**2.2+.55*(V[6][i]/255)**2.2+.15*(V[7][i]/255)**2.2;n++}}it.lum=+(q/Math.max(1,n)).toFixed(5)}
 it.l=[it.l[0]]   // 늘 가장 자세한 모양 하나만 씀(멀리용 단순 모양은 지움)
 const R=runsOf(it.l[0]),src=R.map(r=>[Array.from(I.subarray(r[0]*3,(r[0]+r[1])*3)),r[2]]),n0=src.reduce((s,r)=>s+r[0].length/3,0),old=n0>60?VIEWS.map(v=>img(src,it,v)):[]
 // 파묻힌 면을 뺀 뒤 덩어리마다: 큰 오차부터 해 보고 그 덩어리만 그려 다르게 보이면 줄여 다시. 마지막에 통째로 또 견줌
 let got=null,at=0;const bare=src.map(([ix,c])=>{if(c||ix.length<90)return lumps(ix);const s=seenOf(ix.flatMap(P));return lumps(ix.filter((_,k)=>s[k/3|0]))}),memo=new Map(),LV=[1,.7,.5,.35,.24,.16].map(k=>k*TOP)
 const pick=(L,c,from)=>{for(let k=from;k<LV.length;k++){LIM=LV[k];const id=k,m=memo.get(L)||memo.set(L,{old:null,q:[]}).get(L);if(m.q[id]===undefined){const q=lean1(L);let ok=q.length<L.length;if(ok){const box={min:[9,9,9],max:[-9,-9,-9]};for(const i of L)P(i).forEach((v,a)=>{box.min[a]=Math.min(box.min[a],v);box.max[a]=Math.max(box.max[a],v)});m.old||=VIEWS.map(v=>img([[L,0]],box,v));for(let v=0;v<VIEWS.length&&ok;v++)ok=differ(m.old[v],img([[q,0]],box,VIEWS[v]))<=SAME*2}m.q[id]=ok?q:null}if(m.q[id])return m.q[id]}return L}
 if(n0>60)for(let from=0;from<=LV.length;from++){const q=bare.map((B,k)=>[B.flatMap(L=>L.length>36&&from<LV.length?pick(L,src[k][1],from):L),src[k][1]]);let d=0;for(let k=0;k<old.length&&d<=SAME;k++)d=Math.max(d,differ(old[k],img(q,it,VIEWS[k])));if(d<=SAME){got=q;at=LV[from]||1e-6;break}}
 got||=src;before+=n0;R.forEach((r,k)=>{const q=got[k][0];r[0]=NI.length/3;r[1]=q.length/3;after+=q.length/3;for(const v of q)NI.push(v)})
 console.log(id,it.n||'',before-b0,'→',after-a0,at?'오차 '+(at*1000).toFixed(2)+' mm 안':'그대로')}
// 쓰는 점만 다시 번호
const use=new Map(),ord=[];const J=NI.map(i=>{let k=use.get(i);if(k==null){k=ord.length;use.set(i,k);ord.push(i)}return k}),m=ord.length,cols=[]
for(let c=0;c<11;c++){const wide=c<5,lo=new Uint8Array(m),hi=new Uint8Array(wide?m:0);let p=0;for(let i=0;i<m;i++){const v=V[c][ord[i]],d=(v-p)&(wide?65535:255);p=v;lo[i]=d&255;if(wide)hi[i]=d>>8}cols.push(lo,hi)}
const z=[0,1,2].map(()=>new Uint8Array(J.length));{let p=0;J.forEach((v,i)=>{const d=v-p;p=v;const w=(d<<1)^(d>>31);z[0][i]=w&255;z[1][i]=w>>>8&255;z[2][i]=w>>>16&255})}
const bin=zlib.deflateSync(Buffer.concat([...cols,...z].map(a=>Buffer.from(a))),{level:9})
D.nv=m;D.ni=J.length;D.bin=bin.toString('base64');D.lean=+mm
fs.writeFileSync(out,text.slice(0,text.indexOf('globalThis'))+(text.includes('props_lean')?'':'/* 세모는 tools/props_lean.cjs 로 미리 줄임(겉모양 오차 '+mm+' mm 안) */\n')+'globalThis.'+name+'='+JSON.stringify(D)+';\n')
console.log(`세모 ${before} → ${after} (겉면의 가장 큰 어긋남 ${(worst*1000).toFixed(2)} mm) · 파일 ${(text.length/1024).toFixed(0)} → ${(fs.statSync(out).size/1024).toFixed(0)} KB`)
})()
