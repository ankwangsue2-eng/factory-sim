#!/usr/bin/env node
// 닫힌 차에서 안 보이는 세모 빼기 + 틈 고무선 굵기 재기 → packs/cars26/hide.bin   (near-*.bin 이 바뀌면 다시)
//  node tools/cars26/hide.cjs <나올 폴더> <차> [차…]      한 대에 4분쯤. 보는 방향 1008가지에서 3.5 mm 화소로 그려, 한 번이라도 보인 세모만 남김
//  node tools/cars26/hide.cjs --묶기 <폴더>               <폴더>/*.hide 를 hide.bin 하나로
// 모양을 단순하게 하지 않음: 보이는 세모는 그대로 두고 순서만 바꿔 32개씩 묶음. 묶음마다 '어느 방향에서 보이나' 144칸(방위 24 × 높이 6)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),D='packs/cars26/'
const NA=24,BAND=[0,12,26,40,54,68,90.01],EL=[1,6,12,19,26,33,40,47,54,61,68,75,83,90],BITS=NA*(BAND.length-1),MW=Math.ceil(BITS/32),TRI=32,R=Math.PI/180
const open=b=>{const n=b.readUInt32LE(0);return{h:JSON.parse(b.subarray(4,4+n)),b:b.subarray(4+n)}},un=f=>zlib.gunzipSync(fs.readFileSync(D+f))
const head=open(un('base.bin')).h
function near(key){const q=open(un('near-'+key+'.bin')),V=[],T=[],buf=q.b;let at=0,k=0
 for(const part of q.h.near){const [n,ni]=q.h.nearN[k++],v=new Uint8Array(n*8);for(let b=0;b<8;b++){let p=0;for(let i=0;i<n;i++){p=p+buf[at+b*n+i]&255;v[i*8+b]=p}}at+=n*8;const w=new Uint32Array(v.buffer),o=V.length
  for(let i=0;i<n;i++){const a=w[i*2],b=w[i*2+1];V.push([(a&4095)/4095*2.5-1.25,(a>>>12&4095)/4095*2.05-.05,(b&8191)/8191*5.5-2.75,a>>>24,a,b])}
  let p=0;const I=[];for(let i=0;i<ni;i++){const z=buf[at+i]|buf[at+ni+i]<<8;p+=(z>>>1)^-(z&1);I.push(o+p)}at+=ni*2;for(let i=0;i<ni;i+=3)T.push([I[i],I[i+1],I[i+2],part])}
 return {V,T}}
function raster(P,T,use,e,a,px,W,ox,oy){const d=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)],u=[Math.cos(a),0,-Math.sin(a)],v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],n=P.length/3,X=new Float64Array(n),Y=new Float64Array(n),Z=new Float64Array(n)
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1]-.75,z=P[i*3+2];X[i]=(x*u[0]+z*u[2])/px+W/2+ox;Y[i]=(x*v[0]+y*v[1]+z*v[2])/px+W/2+oy;Z[i]=x*d[0]+y*d[1]+z*d[2]}
 const Q=new Float32Array(W*W).fill(-1e9),id=new Int32Array(W*W).fill(-1)
 for(let t=0,nt=T.length/3;t<nt;t++){if(use&&!use[t])continue;const i=T[t*3],j=T[t*3+1],k=T[t*3+2],x0=X[i],y0=Y[i],x1=X[j],y1=Y[j],x2=X[k],y2=Y[k],D=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(Math.abs(D)<1e-12)continue
  const ya=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yb=Math.min(W-1,Math.floor(Math.max(y0,y1,y2)-.5)),xa=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xb=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5));if(ya>yb||xa>xb)continue
  const s1=(y2-y0)/D,s2=-(x2-x0)/D,t1=-(y1-y0)/D,t2=(x1-x0)/D,z1=Z[j]-Z[i],z2=Z[k]-Z[i]
  for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const dx=x+.5-x0,dy=y+.5-y0,s=dx*s1+dy*s2,q=dx*t1+dy*t2;if(s<0||q<0||s+q>1)continue;const z=Z[i]+z1*s+z2*q,m=y*W+x;if(z>Q[m]){Q[m]=z;id[m]=t}}}
 return id}
const band=e=>{let b=0;while(b<BAND.length-2&&e>=BAND[b+1])b++;return b}
function make(key,out){const t0=Date.now(),c=head.cars.find(c=>c.key===key),m=near(key),nT=m.T.length,T=new Uint32Array(nT*3),part=new Uint8Array(m.V.length);m.T.forEach((t,i)=>{T.set(t.slice(0,3),i*3);for(let k=0;k<3;k++)part[t[k]]=t[3]})
 const cls=new Uint8Array(nT),lum=new Float32Array(nT);m.T.forEach((t,i)=>{const p=head.pal[m.V[t[0]][3]];cls[i]=p[0];lum[i]=Math.max(p[1],p[2],p[3])})
 const pose=(steer,roll)=>{const P=new Float64Array(m.V.length*3);m.V.forEach((v,i)=>{let [x,y,z]=v,p=part[i];if(p>0&&p<5){const h=c.wheel[p-1];x-=h[0];y-=h[1];z-=h[2];let s=Math.sin(roll),q=Math.cos(roll);[y,z]=[y*q-z*s,y*s+z*q];if(p<3){s=Math.sin(steer);q=Math.cos(steer);[x,z]=[x*q+z*s,z*q-x*s]}x+=h[0];y+=h[1];z+=h[2]}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z});return P}
 const mask=new Uint32Array(nT*MW),set=(t,b)=>{mask[t*MW+(b>>5)]|=1<<(b&31)},wheel=t=>m.T[t][3]>0&&m.T[t][3]<5,ever=new Uint8Array(nT),wb=[0,1,2,3,4].map(()=>new Uint8Array(BITS))
 // 이 방향 표본이 책임지는 칸들(방위 ±5도, 높이 경계는 양쪽)
 const cover=(e,a)=>{const L=[],B=new Set([band(Math.max(0,e-.5)),band(Math.min(90,e+.5))]);for(let s=0;s<NA;s++){const w=360/NA,d=((a-(s+.5)*w)%360+540)%360-180;if(Math.abs(d)<=w/2+5.01)for(const b of B)L.push(b*NA+s)}return L}
 const px=.0035,W=Math.ceil(6.2/px),thin=new Float64Array(nT),thick=new Float64Array(nT),wide=new Float64Array(nT);let n=0
 for(const e of EL)for(let a=0;a<360;a+=e===90?30:5){const id=raster(pose(n%3?0:(n%7-3)*.2,n*.37),T,null,e*R,a*R,px,W,n*.31%1,n*.57%1),C=cover(e,a),seen=new Set();n++
  for(let i=0;i<id.length;i++)if(id[i]>=0)seen.add(id[i])
  for(const t of seen){ever[t]=1;if(wheel(t))for(const b of C)wb[m.T[t][3]][b]=1;else for(const b of C)set(t,b)}
  // 칠과 칠 사이에 낀 어두운 띠의 굵기
  if(e>=19&&n%3===0)for(let y=9;y<W-9;y+=2)for(let x=9;x<W-9;x+=2){const k=y*W+x,t=id[k];if(t<0||cls[t]===0||wheel(t))continue;let best=99;if(cls[t]===2&&lum[t]<60)for(const [q,len]of [[1,1],[W,1],[W+1,1.414],[W-1,1.414]]){let i=1,j=1;while(i<9&&id[k+q*i]>=0&&cls[id[k+q*i]]===2)i++;while(j<9&&id[k-q*j]>=0&&cls[id[k-q*j]]===2)j++
     if(id[k+q*i]>=0&&id[k-q*j]>=0&&cls[id[k+q*i]]===0&&cls[id[k-q*j]]===0)best=Math.min(best,(i+j-1)*len)}
    if(best<9){thin[t]++;wide[t]+=best*px}else thick[t]++}
  if(n%100===0)console.log(key,n,((Date.now()-t0)/1000).toFixed(0)+'초')}
 for(let t=0;t<nT;t++)if(ever[t]&&wheel(t))for(let b=0;b<BITS;b++)if(wb[m.T[t][3]][b])set(t,b)
 // 아무 데서나 다시 그려 견줌: 하나라도 다르면 그 세모를 그 칸에 넣고 다시
 let bad=0,rounds=0,q=7;const rnd=()=>{q=q*1103515245+12345&0x7fffffff;return q/0x7fffffff},use=new Uint8Array(nT)
 for(;rounds<20;rounds++){bad=0;let pix=0;for(let k=0;k<70;k++){const e=Math.asin(.03+.97*rnd())/R,a=rnd()*360,p=[.0035,.0035,.007,.014,.027][k%5],w=Math.ceil(6.2/p),P=pose(k%2?0:rnd()-.5,rnd()*6),b=band(e)*NA+Math.floor(a/(360/NA)),ox=rnd(),oy=rnd();for(let t=0;t<nT;t++)use[t]=mask[t*MW+(b>>5)]>>>(b&31)&1
   const A=raster(P,T,null,e*R,a*R,p,w,ox,oy),B=raster(P,T,use,e*R,a*R,p,w,ox,oy);for(let i=0;i<A.length;i++)if(A[i]!==B[i]){bad++;const t=A[i];if(t>=0){set(t,b);ever[t]=1}}else if(A[i]>=0)pix++}
  console.log(key,'견줌',rounds,'다른 화소',bad,'/',pix);if(!bad)break}
 // 보이는 방향이 비슷한 세모끼리 32개씩
 const pop=v=>{v-=v>>>1&0x55555555;v=(v&0x33333333)+(v>>>2&0x33333333);return (v+(v>>>4)&0x0f0f0f0f)*0x01010101>>>24},code=[.0045,.0065,.009,.0125,.0175,.0235,.035]
 const G=[];let left=[];for(let t=0;t<nT;t++)if(ever[t])left.push(t);const shell=left.length
 for(let p=0;p<10;p++){let L=left.filter(t=>m.T[t][3]===p).sort((a,b)=>{let x=0,y=0;for(let i=0;i<MW;i++){x+=pop(mask[a*MW+i]);y+=pop(mask[b*MW+i])}return x-y})
  // 가장 드물게 보이는 것부터, 묶음이 보이는 방향이 덜 늘어나는 세모를 8개씩 더함
  while(L.length){const U=mask.slice(L[0]*MW,L[0]*MW+MW),S=new Set([L[0]]);while(S.size<TRI&&S.size<L.length){const d=[];for(const t of L){if(S.has(t))continue;let v=0;for(let i=0;i<MW;i++){const x=mask[t*MW+i];v+=pop(x&~U[i])*S.size+pop(U[i]&~x)}d.push([v,t])}d.sort((a,b)=>a[0]-b[0]);for(const [,t]of d.slice(0,8)){if(S.size>=TRI)break;S.add(t);for(let i=0;i<MW;i++)U[i]|=mask[t*MW+i]}}
   G.push({p,g:[...S].sort((a,b)=>a-b),M:U});L=L.filter(t=>!S.has(t))}}
 const tc=t=>{const n=thin[t]+thick[t];if(!thin[t]||thin[t]<.85*n)return 0;const w=wide[t]/thin[t];let i=0;while(i<6&&w>code[i])i++;return i+1};let nth=0
 let sum=0;for(let b=0;b<BITS;b++)for(const g of G)if(g.M[b>>5]>>>(b&31)&1)sum+=g.g.length
 const buf=Buffer.alloc(G.length*(1+MW*4+TRI*2+TRI),255);let o=0;const N=G.length;G.forEach((g,i)=>{buf[i]=g.p;for(let w=0;w<MW*4;w++)buf[N+w*N+i]=g.M[w>>2]>>>(w&3)*8&255;for(let k=0;k<TRI;k++){const t=g.g[k],at=N*(1+MW*4)+i*TRI+k,v=t===undefined?65535:t-(k?g.g[k-1]:0);buf[at]=v&255;buf[at+N*TRI]=v>>8;const cc=t===undefined?0:tc(t);nth+=!!cc;buf[N*(1+MW*4+TRI*2)+i*TRI+k]=cc}})
 let h=0;for(const v of m.V)h=Math.imul(h^v[4],16777619)^v[5];
 const info={key,tris:nT,hash:h>>>0,groups:N,shell,mean:Math.round(sum/BITS),thin:nth,bad};fs.mkdirSync(out,{recursive:true});const j=Buffer.from(JSON.stringify(info)),l=Buffer.alloc(4);l.writeUInt32LE(j.length);fs.writeFileSync(path.join(out,key+'.hide'),Buffer.concat([l,j,buf]))
 console.log('끝',JSON.stringify(info),((Date.now()-t0)/1000).toFixed(0)+'초')}
const A=process.argv.slice(2)
if(A[0]==='--묶기'){const L=head.cars.map(c=>{const q=open(fs.readFileSync(path.join(A[1],c.key+'.hide'))),m=near(c.key);let g=0;for(let t=0;t<m.T.length;t+=37){const v=m.V[m.T[t][0]];g=Math.imul(g^v[4],16777619)^v[5]}if(m.T.length!==q.h.tris)throw Error('모형이 바뀜 '+c.key);q.h.sig=g>>>0;return q}),H=Buffer.from(JSON.stringify({na:NA,band:BAND,mw:MW,cars:L.map(q=>q.h)})),l=Buffer.alloc(4);l.writeUInt32LE(H.length);const z=zlib.gzipSync(Buffer.concat([l,H,...L.map(q=>q.b)]),{level:9});fs.writeFileSync(D+'hide.bin',z);const s=k=>L.reduce((a,q)=>a+q.h[k],0)/25|0;console.log('hide.bin',(z.length/1024).toFixed(0)+' KB','· 한 대 평균: 모두',s('tris'),'한 번이라도 보임',s('shell'),'한 방향에서',s('mean'),'· 다른 화소',L.reduce((a,q)=>a+q.h.bad,0))}
else for(const k of A.slice(1))make(k,A[0])
