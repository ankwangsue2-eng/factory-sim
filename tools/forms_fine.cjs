#!/usr/bin/env node
/* 마네킹 옷(옷장 35)의 '화면 반 점보다 작은 조각 빼기' 차례표 굽기: node tools/forms_fine.cjs <자리표 마네킹_<층>.json 폴더> <층…>
   자리표는 tools/forms_dump.py 로 뽑음. 꼭짓점은 그대로, 세모 차례만 두 벌(겉모양 12·40 mm 안) → packs/forms45/<층>-<계절 0~3>.bin. outfit35.js 의 옷 모양·자리가 바뀌면 다시 구울 것(안 구우면 차례 해시가 안 맞는 마네킹은 온 모양으로 그림).
   꼴: [u32 머리 길이][머리 JSON: 마네킹마다 {n 원래 길이, h 해시, a:[시작,길이]×2}][zigzag 차이 3줄] 을 deflate. THREE_MIN = three.min.js(r147), MESHOPT = meshoptimizer 받은 폴더 */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{pathToFileURL}=require('url'),[dir,...floors]=process.argv.slice(2),P=path.join(__dirname,'../lab/gpt/a26/packs/'),ERR=[.012,.04]
global.window=global;global.location={search:''};global.document={createElement:()=>({getContext:()=>null,style:{}}),addEventListener(){}};global.THREE=require(process.env.THREE_MIN||'/home/claude/fs-wall/vendor/three.min.js')
for(const f of ['wardrobe34','wardrobe34-catalog','wardrobe34-W','wardrobe34-M','wardrobe34-K','wardrobe34-K-fit','wardrobe34-collections','wardrobe34-plan','wardrobe34-view','outfit35-lines','outfit35'])(0,eval)(fs.readFileSync(P+f+'.js','utf8'))
const SEASON=['봄','여름','가을','겨울'],hash=a=>{let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);return h>>>0}
const K=6,VIEW=[[.6,.8],[2.7,.6],[4.6,1]]
function shot(p,c,I,box,[yaw,pit],sc){const m=box.map(([a,b])=>(a+b)/2),W=Math.ceil(Math.hypot(...box.map(([a,b])=>b-a))*sc/K+2)*K,d=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],U=[Math.cos(yaw),0,-Math.sin(yaw)],Q=[d[1]*U[2]-d[2]*U[1],d[2]*U[0]-d[0]*U[2],d[0]*U[1]-d[1]*U[0]],Z=new Float32Array(W*W).fill(-1e9),O=new Float32Array(W*W*3).fill(-1),n=p.length/3,X=new Float32Array(n),Y=new Float32Array(n),D=new Float32Array(n)
 for(let i=0;i<n;i++){const a=p[i*3]-m[0],b=p[i*3+1]-m[1],e=p[i*3+2]-m[2];X[i]=W/2+sc*(a*U[0]+b*U[1]+e*U[2]);Y[i]=W/2-sc*(a*Q[0]+b*Q[1]+e*Q[2]);D[i]=a*d[0]+b*d[1]+e*d[2]}
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],e=I[t+2],T=(X[b]-X[a])*(Y[e]-Y[a])-(Y[b]-Y[a])*(X[e]-X[a]);if(Math.abs(T)<1e-9)continue
  const y1=Math.min(W-1,Math.max(Y[a],Y[b],Y[e])),x1=Math.min(W-1,Math.max(X[a],X[b],X[e]));for(let y=Math.max(0,Math.floor(Math.min(Y[a],Y[b],Y[e])));y<=y1;y++)for(let x=Math.max(0,Math.floor(Math.min(X[a],X[b],X[e])));x<=x1;x++){const fx=x+.5-X[a],fy=y+.5-Y[a],s=(fx*(Y[e]-Y[a])-fy*(X[e]-X[a]))/T,q=((X[b]-X[a])*fy-(Y[b]-Y[a])*fx)/T;if(s<0||q<0||s+q>1)continue;const w=1-s-q,z=D[a]*w+D[b]*s+D[e]*q,o=y*W+x;if(z<=Z[o])continue;Z[o]=z;for(let k=0;k<3;k++)O[o*3+k]=255*Math.max(0,Math.min(1,c[a*3+k]*w+c[b*3+k]*s+c[e*3+k]*q))**(1/2.2)}}
 const w=W/K,r=new Float32Array(w*w*3),on=new Uint8Array(w*w);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const q=(y/K|0)*w+(x/K|0),o=(y*W+x)*3,h=O[o]>=0;if(h)on[q]=1;for(let k=0;k<3;k++)r[q*3+k]+=(h?O[o+k]:200)/K/K}return {r,on}}
const odd=(A,B)=>{let n=0,t=0;for(let i=0;i<A.on.length;i++)if(A.on[i]||B.on[i]){t++;let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(A.r[i*3+k]-B.r[i*3+k]));if(d>24)n++}return n/Math.max(1,t)}
;(async()=>{const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
fs.mkdirSync(P+'forms45',{recursive:true})
for(const F of floors){const dump=JSON.parse(fs.readFileSync(path.join(dir,'마네킹_'+F+'.json'),'utf8')).find(d=>d.key===F);if(!dump){console.log(F,'자리표 없음');continue}
 for(let s=0;s<4;s++){global.ANS_SEASON=SEASON[s];if(ANS_WARDROBE.season()!==SEASON[s])throw Error('계절이 안 바뀜')
  const M=Outfit35.forms(THREE,JSON.parse(JSON.stringify(dump.records)),F).mesh,g=M.geometry,pos=g.attributes.position.array,col=g.attributes.color.array,nor=g.attributes.normal.array,all=g.index.array;if(SEASON[s]===dump.season&&all.length/3!==dump.tris)console.log('주의: 게임에서 센 세모와 다름',all.length/3,dump.tris)
  let at=0;const head=[],out=[],sum=[0,0,0];for(const part of M.userData.parts35){const ix=all.subarray(at,at+part.n);at+=part.n;let v=1e9,e=0;for(const a of ix){v=Math.min(v,a);e=Math.max(e,a)}
   const L=Uint32Array.from(ix,a=>a-v),p=pos.slice(v*3,e*3+3),c=col.subarray(v*3,e*3+3),n=e-v+1,A=new Float32Array(n*6),box=[0,1,2].map(k=>{let a=9e9,b=-9e9;for(let i=k;i<p.length;i+=3){a=Math.min(a,p[i]);b=Math.max(b,p[i])}return [a,b]});for(let i=0;i<n;i++)for(let k=0;k<3;k++){A[i*6+k]=c[i*3+k];A[i*6+3+k]=nor[(v+i)*3+k]}
   const h={n:part.n,h:hash(L),a:[]};let prev=L;sum[0]+=L.length/3
   for(const e of ERR){const sc=.5/e*K,old=VIEW.map(w=>shot(p,c,L,box,w,sc));let got=null;for(const f of [1,.7,.5,.35,.25,.17,.12]){const w=e*Math.max(f,.3),q=S.simplifyWithAttributes(L,p,3,A,6,[w,w,w,w/4,w/4,w/4],null,0,e*f,['ErrorAbsolute','Permissive'])[0];if(q.length>=prev.length)continue;let bad=0;for(let k=0;k<VIEW.length&&bad<=.01;k++)bad=Math.max(bad,odd(old[k],shot(p,c,q,box,VIEW[k],sc)));if(bad<=.01){got=q;break}}
    if(got){h.a.push([out.length,got.length]);for(const a of got)out.push(a);prev=got}else h.a.push(h.a.at(-1)||0);sum[1+ERR.indexOf(e)]+=prev.length/3}
   head.push(h)}
  const J=Buffer.from(JSON.stringify({err:[0,...ERR],forms:head})),m=out.length,b=Buffer.alloc(4+J.length+m*3);b.writeUInt32LE(J.length,0);J.copy(b,4);let q=0;out.forEach((a,i)=>{const d=a-q;q=a;const z=(d<<1)^(d>>31);b[4+J.length+i]=z&255;b[4+J.length+m+i]=z>>>8&255;b[4+J.length+2*m+i]=z>>>16&255});const z=zlib.deflateSync(b,{level:9});fs.writeFileSync(P+`forms45/${F}-${s}.bin`,z)
  console.log(F,SEASON[s],'마네킹',head.length,'세모',sum.join(' → '),(z.length/1024).toFixed(0),'KB')}}
})()
