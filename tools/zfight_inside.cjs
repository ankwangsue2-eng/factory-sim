#!/usr/bin/env node
/* 유리 안 실내(packs/inside-<층>.bin, -far.bin)끼리 같은 자리에 겹친 면의 앞뒤를 정해 담음 — 세모 수·자리·파일 크기 그대로.
   구운 빛 때문에 한 면 안에서도 점마다 칠이 달라 '칠 번호로 밀기'(index.html RULE26)가 면을 비틀었음 → 면마다 층수 0~3 을 파란칠 끝 두 자리(2/255 이하, 안 보임)에 적고
   셰이더(INSIDE26)가 그만큼(.18 mm씩) 뒤로 민다. 실내를 새로 구우면 다시 돌릴 것: node tools/zfight_inside.cjs [--쓰기], 그 뒤 파이썬 zopfli.gzip 으로 다시 묶으면 15% 작음 */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),A=path.join(__dirname,'../lab/gpt/a26/packs'),{abs,min,max,floor,hypot}=Math,STEP=.18
const Y={'1F':.3,'4F':17,'7F':30.5,'8F':34.7,'9F':38.9,'10F':43.1,'11F':47.3,'14F':59.9,'15F':64.1,'16F':68.3,'17F':72.5}
const H=fs.readFileSync(A+'/../index.html','utf8');{const p=JSON.parse('{}');for(const m of H.matchAll(/"(\d+F)":\[([\d.]+),[\d.]+,\[\[/g))if(Y[m[1]]!==undefined&&abs(Y[m[1]]-m[2])>1e-6)console.log('높이 다름',m[1],Y[m[1]],m[2])}
const files=[],X=[],own=[];let nT=0
for(const f of fs.readdirSync(A).filter(f=>/^inside-\d+F(-far)?\.bin$/.test(f)).sort()){const b=zlib.gunzipSync(fs.readFileSync(A+'/'+f)),V=b.readUInt32LE(4),F=b.readUInt32LE(8),k=b.readFloatLE(12),c=32+(V*6+3&~3),io=c+(V*3+3&~3),fl=/\d+F/.exec(f)[0],far=/far/.test(f)
 const ix=i=>V<65536?b.readUInt16LE(io+i*2):b.readUInt32LE(io+i*4);files.push({f,b,V,F,k,c,ix,fl,far,t0:nT});nT+=F}
const P=new Float64Array(nT*9),N=new Float32Array(nT*3),D=new Float64Array(nT),AR=new Float32Array(nT),LO=new Uint8Array(nT*3).fill(255),HI=new Uint8Array(nT*3),FI=new Uint8Array(nT),comp=new Int32Array(nT);let nC=0
for(const [q,o] of files.entries()){const par=Int32Array.from({length:o.V},(_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i}
 for(let t=0;t<o.F;t++){const T=o.t0+t,v=[0,1,2].map(j=>o.ix(t*3+j));par[find(v[1])]=find(v[0]);par[find(v[2])]=find(v[0]);FI[T]=q
  for(let j=0;j<3;j++)for(let e=0;e<3;e++){P[T*9+j*3+e]=o.b.readInt16LE(32+v[j]*6+e*2)*o.k+(e===1?Y[o.fl]:0);const w=o.b[o.c+v[j]*3+e];LO[T*3+e]=min(LO[T*3+e],w);HI[T*3+e]=max(HI[T*3+e],w)}
  const p=P.subarray(T*9,T*9+9),a=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],b=[p[6]-p[0],p[7]-p[1],p[8]-p[2]],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=hypot(...n)||1;for(let e=0;e<3;e++)N[T*3+e]=n[e]/l;AR[T]=l/2;D[T]=(n[0]*p[0]+n[1]*p[1]+n[2]*p[2])/l}
 const id=new Map();o.vc=new Int32Array(o.V);for(let i=0;i<o.V;i++){const r=find(i);if(!id.has(r))id.set(r,nC++);o.vc[i]=id.get(r)}for(let t=0;t<o.F;t++)comp[o.t0+t]=o.vc[o.ix(t*3)]}
const CA=new Float64Array(nC);for(let t=0;t<nT;t++)CA[comp[t]]+=AR[t]
const cell=new Map(),PL=.01,ax=t=>{const x=abs(N[t*3]),y=abs(N[t*3+1]),z=abs(N[t*3+2]);return y>=x&&y>=z?1:x>=z?0:2},Q=[[1,2],[0,2],[0,1]]
for(let t=0;t<nT;t++){if(AR[t]<2e-4)continue;const a=ax(t),[p,q]=Q[a],k=t*9,R=e=>[floor(min(P[k+e],P[k+3+e],P[k+6+e])),floor(max(P[k+e],P[k+3+e],P[k+6+e]))],[p0,p1]=R(p),[q0,q1]=R(q)
 for(let u=p0;u<=p1;u++)for(let v=q0;v<=q1;v++){const g=(D[t]-N[t*3+p]*(u+.5)-N[t*3+q]*(v+.5))/N[t*3+a],e0=floor(g/PL);for(const e of [e0,floor(g/PL+.5)===e0?e0-1:e0+1]){const key=a+'|'+u+'|'+v+'|'+e;let L=cell.get(key);if(!L)cell.set(key,L=[]);L.push(t)}}}
// 두 세모 칠이 가장 많이 다른 만큼(구운 빛이 엇갈리면 평균은 같아도 점마다 다름)
const flat=(i,j)=>{let m=0;for(let e=0;e<3;e++)m=max(m,HI[i*3+e]-LO[j*3+e],HI[j*3+e]-LO[i*3+e]);return m}
let kinA=0,kinBad=0;const seen=new Set(),E=new Map()
function clip(i,j,p,q){let S=[0,1,2].map(r=>[P[i*9+r*3+p],P[i*9+r*3+q]]);const B=[0,1,2].map(r=>[P[j*9+r*3+p],P[j*9+r*3+q]]),o=(B[1][0]-B[0][0])*(B[2][1]-B[0][1])-(B[1][1]-B[0][1])*(B[2][0]-B[0][0])>0?1:-1
 for(let r=0;r<3&&S.length;r++){const [ux,uy]=B[r],[vx,vy]=B[(r+1)%3],d=s=>((vx-ux)*(s[1]-uy)-(vy-uy)*(s[0]-ux))*o,O=[];S.forEach((s,g)=>{const w=S[(g+1)%S.length],a=d(s),b=d(w);if(a>=0)O.push(s);if(a>=0!==b>=0){const T=a/(a-b);O.push([s[0]+(w[0]-s[0])*T,s[1]+(w[1]-s[1])*T])}});S=O}
 if(S.length<3)return null;let A=0,x=0,y=0;S.forEach((s,g)=>{const w=S[(g+1)%S.length];A+=s[0]*w[1]-w[0]*s[1];x+=s[0];y+=s[1]});return [abs(A)/2,x/S.length,y/S.length]}
for(const [key,L] of cell){if(L.length<2)continue;const a=+key[0],[p,q]=Q[a],lo=t=>min(P[t*9+p],P[t*9+3+p],P[t*9+6+p]);L.sort((i,j)=>lo(i)-lo(j))
 for(let s=0;s<L.length;s++){const i=L[s],k=i*9,x1=max(P[k+p],P[k+3+p],P[k+6+p]);for(let r=s+1;r<L.length;r++){const j=L[r];if(lo(j)>=x1-1e-4)break;const kin=comp[i]===comp[j]
  const fi=files[FI[i]],fj=files[FI[j]];if(fi.fl===fj.fl&&fi.far!==fj.far)continue
  const dot=N[i*3]*N[j*3]+N[i*3+1]*N[j*3+1]+N[i*3+2]*N[j*3+2];if(abs(dot)<.9999)continue;const id=min(i,j)*nT+max(i,j);if(seen.has(id))continue;seen.add(id)
  const c=clip(i,j,p,q);if(!c)continue;const na=abs(N[i*3+a]),ar=c[0]/na;if(ar<4e-4)continue
  const h=t=>(D[t]-N[t*3+p]*c[1]-N[t*3+q]*c[2])/N[t*3+a],g=(h(i)-h(j))*na*(N[i*3+a]>0?1:-1);if(abs(g)>.002)continue
  if(abs(g)<35e-5||kin){ // 겹친 가운데에서 두 면의 실제 칠 차이. 점을 나눠 쓰는 면끼리(kin)는 같은 빛이라 겹쳐도 같은 색 — 층수를 못 나누므로 색이 다르면 따로 셈
   const at=t=>{const [A,B,C]=[0,1,2].map(r=>[P[t*9+r*3+p],P[t*9+r*3+q]]),d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]),u=((c[1]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(c[2]-A[1]))/d,v=((B[0]-A[0])*(c[2]-A[1])-(c[1]-A[0])*(B[1]-A[1]))/d,o=files[FI[t]],w=[0,1,2].map(r=>o.c+o.ix((t-o.t0)*3+r)*3);return [0,1,2].map(e=>o.b[w[0]+e]*(1-u-v)+o.b[w[1]+e]*u+o.b[w[2]+e]*v)}
   const a=at(i),b=at(j),dc=max(...a.map((v,e)=>abs(v-b[e])));if(kin){if(abs(g)<35e-5){kinA+=ar;if(dc>=6)kinBad+=ar}continue}
   if(flat(i,j)<6)continue}
  const front=dot<0?0:g,ci=comp[i],cj=comp[j],[x,y,G]=ci<cj?[ci,cj,front]:[cj,ci,-front],ek=x*nC+y;let e=E.get(ek);if(!e)E.set(ek,e={x,y,A:0,g:9,hi:0,lo:0});if(abs(g)<35e-5)e.A+=ar;else if(dot>0){const room=floor((.64*abs(G)*1e3-.07)/STEP);if(G>0){e.hi=max(e.hi,ar);e.rx=min(e.rx??9,room)}else{e.lo=max(e.lo,ar);e.ry=min(e.ry??9,room)}}}}}
const adj=new Map();for(const e of E.values())for(const c of [e.x,e.y]){let L=adj.get(c);if(!L)adj.set(c,L=[]);L.push(e)}
const Lv=new Int8Array(nC).fill(-1),cost=(e,a,b)=>{let v=0;if(e.A){if(a===b)v+=e.A;else if((CA[e.x]<=CA[e.y])!==(a<b))v+=e.A*.02}if(e.hi&&a-b>e.rx)v+=e.hi*2;if(e.lo&&b-a>e.ry)v+=e.lo*2;return v}
const order=[...adj.keys()].sort((a,b)=>CA[a]-CA[b]);for(let pass=0;pass<12;pass++){let ch=0;for(const c of order){let best=[1e9,0];for(let l=0;l<4;l++){let v=l*1e-5;for(const e of adj.get(c)){const o=e.x===c?e.y:e.x;if(Lv[o]<0)continue;v+=e.x===c?cost(e,l,Lv[o]):cost(e,Lv[o],l)}if(v<best[0]-1e-9)best=[v,l]}if(Lv[c]!==best[1]){Lv[c]=best[1];ch++}}if(!ch)break}
let all=0,left=0,flip=0;for(const e of E.values()){all+=e.A;if(e.A&&Lv[e.x]===Lv[e.y])left+=e.A;if(e.hi&&Lv[e.x]-Lv[e.y]>e.rx)flip+=e.hi;if(e.lo&&Lv[e.y]-Lv[e.x]>e.ry)flip+=e.lo}
console.log('세모',nT,'조각',nC,'겹친 넓이',all.toFixed(1),'m² → 남은',left.toFixed(2),'뒤집힘',flip.toFixed(2),'한 조각 안에서 겹친 것',kinA.toFixed(1),'그 가운데 색이 다른 것',kinBad.toFixed(2),'층수별',[0,1,2,3].map(l=>Lv.filter(v=>v===l).length).join('/'))
for(const o of files){let mx=0;for(let i=0;i<o.V;i++){const l=max(0,Lv[o.vc[i]]),at=o.c+i*3+2,v=o.b[at];let n=v-(v&3)+l;for(const q of [n-4,n+4])if(q>=0&&q<256&&abs(q-v)<abs(n-v))n=q;mx=max(mx,abs(n-v));o.b[at]=n}if(process.argv.includes('--쓰기'))fs.writeFileSync(A+'/'+o.f,zlib.gzipSync(o.b,{level:9}));if(mx>3)console.log(o.f,'칠 바뀜',mx)}
