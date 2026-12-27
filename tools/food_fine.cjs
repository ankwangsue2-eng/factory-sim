#!/usr/bin/env node
/* 푸드홀 물건(foods6_data.js)의 '화면 반 점보다 작은 조각 빼기' 차례표 굽기: node tools/food_fine.cjs   (people_build 전에. food_pack.cjs 로 새로 만든 뒤에도 다시)
   꼭짓점과 온 모양(l[0])은 그대로. 안 쓰던 옛 벌 자리(l[1]·l[2])를 겉모양 오차 ERR(m) 안의 세모 차례로 바꿈 → 메모리는 늘지 않음. err = [0,…] 은 index.html Fine45.level 이 읽음.
   점마다 적힌 차례표(m: 먹으면 사라지는 음식 등)가 다른 세모끼리는 섞지 않음(섞이면 먹은 뒤 화면 밖으로 늘어짐). 세 방향에서 그 배율로 검은 바탕·흰 바탕 둘 다 그려 보고 1% 넘는 점이 눈에 띄게 다르면 안 씀 — 그릇이 통째로 없어지는 것도 여기서 걸림
   MESHOPT = meshoptimizer 받은 폴더(기본 /tmp/mo) */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{pathToFileURL}=require('url'),F=path.join(__dirname,'../lab/people/props/foods6_data.js'),ERR=[.04,.07],K=6,VIEW=[[.6,.8],[2.7,.8],[4.6,1.1]]
const s=fs.readFileSync(F,'utf8'),head=s.slice(0,s.indexOf('FOODS6_DATA=')+12),D=JSON.parse(s.slice(head.length).trim().replace(/;$/,'')),{nv,ni}=D,u=zlib.inflateSync(Buffer.from(D.bin,'base64')),V=[];let o=0
for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
const cols=u.subarray(0,o),I=new Int32Array(ni);{let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}}
const s16=v=>v<<16>>16,P=new Float32Array(nv*3),C=new Float32Array(nv*3),M=V[10];for(let i=0;i<nv;i++)for(let k=0;k<3;k++){P[i*3+k]=s16(V[k][i])/32767*D.range;C[i*3+k]=V[5+k][i]/255}
const N=new Float32Array(nv*3);for(let i=0;i<nv;i++){const x=V[8][i]/255*2-1,y=V[9][i]/255*2-1,z=1-Math.abs(x)-Math.abs(y),q=Math.max(-z,0),n=[x+(x>=0?-q:q),y+(y>=0?-q:q),z],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)N[i*3+k]=n[k]/l}
// 밝기까지 대강 넣은 그림(그림판은 빼고): 점 하나를 K×K 로 나눠 평균
function shot(ix,box,[yaw,pit],sc){const m=box.map(([a,b])=>(a+b)/2),W=(Math.ceil(Math.hypot(...box.map(([a,b])=>b-a))*sc/K)+2)*K,d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],U=[Math.cos(yaw),0,-Math.sin(yaw)],Q=[d[1]*U[2]-d[2]*U[1],d[2]*U[0]-d[0]*U[2],d[0]*U[1]-d[1]*U[0]],Z=new Float32Array(W*W).fill(-1e9),O=new Float32Array(W*W*3).fill(-1)
 const at=i=>{const a=P[i*3]-m[0],b=P[i*3+1]-m[1],e=P[i*3+2]-m[2];return [W/2+sc*(a*U[0]+b*U[1]+e*U[2]),W/2-sc*(a*Q[0]+b*Q[1]+e*Q[2]),a*d[0]+b*d[1]+e*d[2]]},lit=i=>.62+.38*Math.abs(N[i*3]*-.46+N[i*3+1]*.76+N[i*3+2]*.48)
 for(let t=0;t<ix.length;t+=3){const [a,b,c]=[ix[t],ix[t+1],ix[t+2]],A=at(a),B=at(b),E=at(c),T=(B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]);if(Math.abs(T)<1e-9)continue;const la=lit(a),lb=lit(b),lc=lit(c)
  for(let y=Math.max(0,Math.floor(Math.min(A[1],B[1],E[1])));y<=Math.min(W-1,Math.max(A[1],B[1],E[1]));y++)for(let x=Math.max(0,Math.floor(Math.min(A[0],B[0],E[0])));x<=Math.min(W-1,Math.max(A[0],B[0],E[0]));x++){const fx=x+.5-A[0],fy=y+.5-A[1],s=(fx*(E[1]-A[1])-fy*(E[0]-A[0]))/T,q=((B[0]-A[0])*fy-(B[1]-A[1])*fx)/T;if(s<0||q<0||s+q>1)continue;const w=1-s-q,z=A[2]*w+B[2]*s+E[2]*q,o=y*W+x;if(z<=Z[o])continue;Z[o]=z;for(let k=0;k<3;k++)O[o*3+k]=255*Math.min(1,C[a*3+k]*la*w+C[b*3+k]*lb*s+C[c*3+k]*lc*q)}}
 const w=W/K,r=new Float32Array(w*w*3),on=new Uint8Array(w*w),gap=new Float32Array(w*w);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const q=(y/K|0)*w+(x/K|0),o=(y*W+x)*3,h=O[o]>=0;if(h)on[q]=1;for(let k=0;k<3;k++)r[q*3+k]+=(h?O[o+k]:0)/K/K;if(!h)gap[q]+=255/K/K}return {r,on,gap}}
const odd=(A,B)=>{let worst=0,sum=0,t=0;for(let i=0;i<A.on.length;i++)if(A.on[i]||B.on[i]){t++;let d=0;for(let k=0;k<3;k++){const v=A.r[i*3+k]-B.r[i*3+k];d=Math.max(d,Math.abs(v),Math.abs(v+A.gap[i]-B.gap[i]))}worst=Math.max(worst,d);if(d>24)sum++}return [sum/Math.max(1,t),worst]}
;(async()=>{const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
 const out=[],sum=[0,0,0],push=a=>{const at=out.length/3;for(const v of a)out.push(v);return at}
 for(const name in D.items){const it=D.items[name],full=it.l[0].map(r=>({p:r[2],ix:Uint32Array.from(I.subarray(r[0]*3,(r[0]+r[1])*3))})),n0=full.reduce((a,f)=>a+f.ix.length/3,0)
  const L=[full.map(f=>[push(f.ix),f.ix.length/3,f.p])],all=Uint32Array.from(full.flatMap(f=>[...f.ix])),box=[0,1,2].map(k=>{let a=9,b=-9;for(const v of all){a=Math.min(a,P[v*3+k]);b=Math.max(b,P[v*3+k])}return [a,b]})
  const words=[];let last=L[0],had=n0
  for(const e of ERR){const sc=.5/e*K,was=VIEW.map(v=>shot(all,box,v,sc));let got=null,word='그대로'
   if(n0>=24)for(const f of [1,.8,.6,.45,.35,.25,.17,.12,.08,.05,.03])for(const h of [.12,.25,.5,1,2])for(const how of [['Prune'],[]]){
    const parts=full.map(q=>{const by=new Map();for(let t=0;t<q.ix.length;t+=3){const k=[M[q.ix[t]],M[q.ix[t+1]],M[q.ix[t+2]]].join();if(!by.has(k))by.set(k,[]);by.get(k).push(q.ix[t],q.ix[t+1],q.ix[t+2])}const r=[]
     for(const [k,a] of by){if(new Set(k.split(',')).size>1){r.push(...a);continue}const id=new Map(),back=[],ix=Uint32Array.from(a,v=>{if(!id.has(v)){id.set(v,back.length);back.push(v)}return id.get(v)}),n=back.length,pos=new Float32Array(n*3),at=new Float32Array(n*6);back.forEach((v,i)=>{for(let c=0;c<3;c++){pos[i*3+c]=P[v*3+c];at[i*6+c]=C[v*3+c];at[i*6+3+c]=N[v*3+c]}})
      const w=e*f*h;for(const v of S.simplifyWithAttributes(ix,pos,3,at,6,[w,w,w,w/4,w/4,w/4],null,0,e*f,['ErrorAbsolute','Permissive',...how])[0])r.push(back[v])}
     return {p:q.p,ix:r}}),n=parts.reduce((a,q)=>a+q.ix.length/3,0);if(!n||n>=had*.95)continue
    const A=Uint32Array.from(parts.flatMap(q=>q.ix)),B=VIEW.map((v,i)=>odd(was[i],shot(A,box,v,sc)));if(Math.max(...B.map(b=>b[0]))<=.01){got=parts;had=n;word=`${f}/${h}/${Math.max(...B.map(b=>b[1])).toFixed(0)}`}}
   words.push(word)
   if(got)last=got.filter(q=>q.ix.length).map(q=>[push(q.ix),q.ix.length/3,q.p]);L.push(last)}
  it.l=L;L.forEach((l,i)=>sum[i]+=l.reduce((a,r)=>a+r[1],0));if(n0>60)console.log(name.padEnd(16),L.map(l=>l.reduce((a,r)=>a+r[1],0)).join(' → '),words.join(' '))}
 const m=out.length,z=[0,1,2].map(()=>new Uint8Array(m));let p=0;out.forEach((v,i)=>{const d=v-p;p=v;const q=(d<<1)^(d>>31);z[0][i]=q&255;z[1][i]=q>>8&255;z[2][i]=q>>16&255});D.ni=m;D.err=[0,...ERR];D.bin=zlib.deflateSync(Buffer.concat([cols,...z].map(a=>Buffer.from(a))),{level:9}).toString('base64')
 const js=head+JSON.stringify(D)+';\n';if(!process.argv.includes('--보기만'))fs.writeFileSync(F,js);console.log('세모 차례',ni/3,'→',m/3,'글자',s.length,'→',js.length,'합',sum.join(' → '))})()
