#!/usr/bin/env node
/* 화면에서 반 점보다 작은 조각만 빼는 차례표 굽기(광수 12/27 11:45): node tools/props_fine.cjs <people-props.js> [전역 이름]   — tools/props_lean.cjs 뒤에 돌림
   꼭짓점은 그대로, 세모 차례만 세 벌 더(겉모양이 4·12·40 mm 안에서만 움직임). people6.js 의 fine45 가 화면에 비친 오차가 0.5 점(기기 점)보다 작은 벌만 고름. MESHOPT = meshoptimizer 를 npm 으로 받은 폴더 */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{pathToFileURL}=require('url'),[file,name='PROPS6_DATA']=process.argv.slice(2),ERR=[.004,.012,.04]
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
const sum=[0,0,0,0];for(const k in D.items){const it=D.items[k];it.l=[it.l[0]];const n=[it.l[0][0].runs.reduce((a,r)=>a+r[1],0)]
 ERR.forEach((e,j)=>{let t=0;it.l.push(it.l[0].map(v=>({variant:v.variant,runs:v.runs.map(r=>{const ix=Uint32Array.from(I.slice(r[0]*3,(r[0]+r[1])*3))
   // 색·빛이 어긋나는 것도 거리로 쳐서 함께 막음(색 하나 차이가 이 벌의 오차와 같은 무게)
   let q=ix;for(let f=e;ix.length&&f>e*.05;f*=.7){const c=S.simplifyWithAttributes(ix,pos,3,at,7,[e,e,e,e*.5,e*.5,e*.5,1],null,0,f,['ErrorAbsolute','Permissive','Prune'])[0];if(away(ix,c)<=e){q=c;break}}
   const s=I.length/3;for(const a of q)I.push(a);t+=q.length/3;return [s,q.length/3,r[2],r[3],r[4]]})})));n.push(t)});n.forEach((v,i)=>sum[i]+=v);console.log(k,it.n,n.join(' / '))}
const m=I.length,z=[0,1,2].map(()=>Buffer.alloc(m));p=0;I.forEach((v,i)=>{const d=v-p;p=v;const w=(d<<1)^(d>>31);z[0][i]=w&255;z[1][i]=w>>>8&255;z[2][i]=w>>>16&255})
D.ni=m;D.err=[0,...ERR];D.bin=zlib.deflateSync(Buffer.concat([head,...z]),{level:9}).toString('base64');fs.writeFileSync(file,text.slice(0,text.indexOf('globalThis'))+'globalThis.'+name+'='+JSON.stringify(D)+';\n');console.log('세모',sum.join(' / '),'· 파일',(fs.statSync(file).size/1024).toFixed(0),'KB')})()
