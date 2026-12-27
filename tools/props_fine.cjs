#!/usr/bin/env node
/* 화면에서 반 점보다 작은 조각만 빼는 차례표 굽기(광수 12/27 11:45): node tools/props_fine.cjs <people-props.js> [전역 이름]   — tools/props_lean.cjs 뒤에 돌림
   꼭짓점은 그대로, 세모 차례만 세 벌 더(겉모양이 4·12·40 mm 안에서만 움직임). people6.js 의 fine45 가 화면에 비친 오차가 0.5 점(기기 점)보다 작은 벌만 고름. MESHOPT = meshoptimizer 를 npm 으로 받은 폴더 */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{pathToFileURL}=require('url'),{execFileSync}=require('child_process'),[file,name='PROPS6_DATA']=process.argv.slice(2),ERR=[.004,.012,.04]
;(async()=>{const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
const text=fs.readFileSync(file,'utf8');new Function(text)();const D=globalThis[name],{nv,ni}=D,u=zlib.inflateSync(Buffer.from(D.bin,'base64')),V=[];let o=0
for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
const head=u.subarray(0,o),I=[];let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I.push(p)}
const pos=new Float32Array(nv*3),at=new Float32Array(nv*7);for(let i=0;i<nv;i++){for(let c=0;c<3;c++){pos[i*3+c]=(V[c][i]<<16>>16)/32767*D.range;at[i*7+c]=(V[5+c][i]/255)}let x=V[8][i]/255*2-1,y=V[9][i]/255*2-1,z=1-Math.abs(x)-Math.abs(y);const q=Math.max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;at[i*7+3]=x;at[i*7+4]=y;at[i*7+5]=z;at[i*7+6]=V[10][i]>=128?1:0}
const near=(p,a,b,c)=>{ // 점과 세모의 거리²
 const s=(x,y)=>[x[0]-y[0],x[1]-y[1],x[2]-y[2]],d=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],ab=s(b,a),ac=s(c,a),ap=s(p,a),d1=d(ab,ap),d2=d(ac,ap),at=(v,w)=>{const q=[0,1,2].map(i=>p[i]-a[i]-ab[i]*v-ac[i]*w);return d(q,q)}
 if(d1<=0&&d2<=0)return at(0,0);const bp=s(p,b),d3=d(ab,bp),d4=d(ac,bp);if(d3>=0&&d4<=d3)return at(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return at(d1/(d1-d3||1),0)
 const cp=s(p,c),d5=d(ab,cp),d6=d(ac,cp);if(d6>=0&&d5<=d6)return at(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return at(0,d2/(d2-d6||1));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6)||1);return at(1-w,w)}
 const n=1/(va+vb+vc||1);return at(vb*n,vc*n)}
// 원래 꼭짓점이 줄인 겉면에서 가장 멀리 떨어진 거리
const P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],away=(ix,q)=>{if(!q.length)return 9;let w=0;for(const i of new Set(ix)){const p=P(i);let m=9;for(let k=0;k<q.length;k+=3)m=Math.min(m,near(p,P(q[k]),P(q[k+1]),P(q[k+2])));w=Math.max(w,m)}return Math.sqrt(w)}
const nrm=i=>{let x=V[8][i]/255*2-1,y=V[9][i]/255*2-1,z=1-Math.abs(x)-Math.abs(y);const q=Math.max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
let RAW=null,AW=1,AH=1
const VIEWS=[[.6,.35],[2.2,.35],[3.8,.5],[5.4,.1],[.1,-.25],[1.6,1.1]]
function img(runs,it,[yaw,pit],scale){const a=it.min,b=it.max,c=a.map((v,i)=>(v+b[i])/2),dg=Math.hypot(...b.map((v,i)=>v-a[i])),sc=scale||Math.min(3333,1100/dg),W=Math.ceil(dg*sc)+8,H=W
 const d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],U=[Math.cos(yaw),0,-Math.sin(yaw)],Q=[d[1]*U[2]-d[2]*U[1],d[2]*U[0]-d[0]*U[2],d[0]*U[1]-d[1]*U[0]],Z=new Float32Array(W*H).fill(-1e9),O=new Uint8Array(W*H*3).fill(214)
 const li=(n)=>{const m=(x,y,t)=>x+(y-x)*t,dt=(q)=>Math.max(0,n[0]*q[0]+n[1]*q[1]+n[2]*q[2]),a=dt([-.4649,.7597,.4847]),b=dt([.7120,.4691,.5251]),c=dt([.3821,.7393,-.5545]),t=.5+.5*n[1];return [m(.5648,.66,t)+.6*a+.2168*b+.5*c,m(.504,.6252,t)+.5684*a+.2168*b+.411*c,m(.4185,.597,t)+.527*a+.24*b+.343*c]}
 for(const cl of [0,1])for(const [ix,clear] of runs)if(+clear===cl)for(let t=0;t<ix.length;t+=3){const v=[0,1,2].map(k=>{const i=ix[t+k],p=P(i).map((x,q)=>x-c[q]);return {x:W/2+sc*(p[0]*U[0]+p[1]*U[1]+p[2]*U[2]),y:H/2-sc*(p[0]*Q[0]+p[1]*Q[1]+p[2]*Q[2]),z:p[0]*d[0]+p[1]*d[1]+p[2]*d[2],n:nrm(i),u:[V[3][i]/65535,V[4][i]/65535],c:[5,6,7].map(q=>(V[q][i]/255)**2.2),m:V[10][i]}})
  const [a,b,e]=v,D=(b.x-a.x)*(e.y-a.y)-(b.y-a.y)*(e.x-a.x);if(Math.abs(D)<1e-9)continue
  for(let y=Math.max(0,Math.floor(Math.min(a.y,b.y,e.y)));y<=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,e.y)));y++)for(let x=Math.max(0,Math.floor(Math.min(a.x,b.x,e.x)));x<=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,e.x)));x++){const fx=x+.5-a.x,fy=y+.5-a.y,s=(fx*(e.y-a.y)-fy*(e.x-a.x))/D,q=((b.x-a.x)*fy-(b.y-a.y)*fx)/D;if(s<0||q<0||s+q>1)continue;const w=1-s-q,z=a.z*w+b.z*s+e.z*q,o=y*W+x;if(z<=Z[o])continue;if(!cl)Z[o]=z
   let n=[a.n[0]*w+b.n[0]*s+e.n[0]*q,a.n[1]*w+b.n[1]*s+e.n[1]*q,a.n[2]*w+b.n[2]*s+e.n[2]*q];const l=Math.hypot(n[0],n[1],n[2])||1,k=(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0?-1:1)/l;n=[n[0]*k,n[1]*k,n[2]*k];const tx=Math.min(AW-1,(a.u[0]*w+b.u[0]*s+e.u[0]*q)*AW|0),ty=Math.min(AH-1,(a.u[1]*w+b.u[1]*s+e.u[1]*q)*AH|0),g=li(n),al=cl?Math.min(1,(a.m-128)/127+.12):1
   for(let i=0;i<3;i++){const C=(a.c[i]*w+b.c[i]*s+e.c[i]*q)*(RAW[(ty*AW+tx)*4+i]/255)**2.2*(a.m===5?1.15:g[i]);O[o*3+i]=O[o*3+i]*(1-al)+255*Math.min(1,Math.max(0,C))**(1/2.2)*al}}}
 return {O,Z,W,H}}
{const f='/tmp/props_lean_atlas';fs.writeFileSync(f+'.webp',Buffer.from(D.atlas.split(',')[1],'base64'));[AW,AH]=JSON.parse(execFileSync('python3',['-I','-c','import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGBA");open(sys.argv[2],"wb").write(im.tobytes());print(list(im.size))',f+'.webp',f+'.raw']));RAW=fs.readFileSync(f+'.raw')}
// 그 벌을 쓰는 가장 큰 크기(오차 = 0.5 점)로 그려, 점마다 6×6 으로 고르게 낸 색이 24/255 넘게 다른 점의 비율
const K=6,SAW=[[.6,.8],[2.5,.6],[4.4,1],[1.2,.3]]
const mean=({O,W,H})=>{const w=W/K|0,h=H/K|0,r=new Float32Array(w*h*3),on=new Uint8Array(w*h);for(let y=0;y<h*K;y++)for(let x=0;x<w*K;x++){const q=(y/K|0)*w+(x/K|0),o=(y*W+x)*3;for(let c=0;c<3;c++){r[q*3+c]+=O[o+c]/K/K;if(O[o+c]!==214)on[q]=1}}return {r,on}}
const odd=(A,B)=>{let n=0,t=0;for(let i=0;i<A.on.length;i++)if(A.on[i]||B.on[i]){t++;let d=0;for(let c=0;c<3;c++)d=Math.max(d,Math.abs(A.r[i*3+c]-B.r[i*3+c]));if(d>24)n++}return n/Math.max(1,t)}
const sum=[0,0,0,0];for(const k in D.items){const it=D.items[k],R0=it.l[0];it.l=[R0];const N=v=>v.reduce((a,v)=>a+v.runs.reduce((a,r)=>a+r[1],0),0),n=[N(R0)],get=v=>v.flatMap(v=>v.runs.map(r=>[I.slice(r[0]*3,(r[0]+r[1])*3),r[2]])),one=R0.length===1&&it.max.every((v,i)=>v-it.min[i]<3)
 let prev=get(R0),keep=R0;for(const e of ERR){const src=get(R0),old=SAW.map(v=>mean(img(src,it,v,.5/e*K)));let got=null
  out:for(const f of [1,.7,.5,.35,.25,.17,.12,.08,.05,.03])for(const fl of [['ErrorAbsolute','Permissive','Prune'],['ErrorAbsolute','Prune']]){const q=src.map(([ix,c])=>{const L=Uint32Array.from(ix),w=e*Math.max(f,.25);return [ix.length?Array.from(S.simplifyWithAttributes(L,pos,3,at,7,[w,w,w,w*2,w*2,w*2,1],null,0,e*f,fl)[0]):ix,c]});if(q.reduce((a,r)=>a+r[0].length/3,0)>=prev.reduce((a,r)=>a+r[0].length/3,0))continue;let bad=0;for(let v=0;v<SAW.length&&bad<=.01;v++)bad=Math.max(bad,odd(old[v],mean(img(q,it,SAW[v],.5/e*K))));if(bad<=.01){got=q;break out}}
  if(got){let g=0;keep=R0.map(v=>({variant:v.variant,runs:v.runs.map(r=>{const q=got[g++][0],s=I.length/3;for(const a of q)I.push(a);return [s,q.length/3,r[2],r[3],r[4]]})}));prev=got}
  it.l.push(keep);n.push(N(keep))}
 n.forEach((v,i)=>sum[i]+=v);console.log(k,it.n,n.join(' / '))}
const m=I.length,z=[0,1,2].map(()=>Buffer.alloc(m));p=0;I.forEach((v,i)=>{const d=v-p;p=v;const w=(d<<1)^(d>>31);z[0][i]=w&255;z[1][i]=w>>>8&255;z[2][i]=w>>>16&255})
D.ni=m;D.err=[0,...ERR];D.bin=zlib.deflateSync(Buffer.concat([head,...z]),{level:9}).toString('base64');fs.writeFileSync(file,text.slice(0,text.indexOf('globalThis'))+'globalThis.'+name+'='+JSON.stringify(D)+';\n');console.log('세모',sum.join(' / '),'· 파일',(fs.statSync(file).size/1024).toFixed(0),'KB')})()
