#!/usr/bin/env node
/* 사람 몸(얼굴·머리·눈·신발·원래 옷)의 '화면에서 반 점보다 작은 조각만 뺀' 세모 차례 굽기(광수 12/27 11:45): node tools/body_fine.cjs [--count]
   꼭짓점은 그대로, 세모 차례만 네 벌 더(겉모양이 4·7·12·40 mm 안에서만 움직임). wardrobe34-view.js 가 화면에 비친 오차가 0.5 점(기기 점)보다 작은 벌만 고름(끄기 ?fine45=0).
   입력 packs/people-near-*.js · streetBody.bin → 출력 packs/bodyfine45.bin (gzip: 머리 JSON 길이 4바이트 + JSON + 차례). 몸을 새로 받으면 다시 돌림. MESHOPT = meshoptimizer 를 npm 으로 받은 폴더 */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{pathToFileURL}=require('url'),PK=path.join(__dirname,'../lab/gpt/a26/packs'),CW=+(process.env.CW||10),ERR=[.004,.007,.012,.04],{floor,max,min,hypot}=Math
const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r},un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
function read(s,bin){const g=k=>new Uint8Array(zlib.inflateSync(bin.subarray(s.b[k][0],s.b[k][0]+s.b[k][1]))),I0=g('I'),n=I0.length/3,I=new Uint32Array(n);let p=0;for(let i=0;i<n;i++){const z=I0[i]|I0[i+n]<<8|I0[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
 return {nv:s.nv,I,P:un16(g('P'),3),T:new Uint16Array(un16(g('UV'),2).buffer),J:un8(g('J'),4),W:un8(g('W'),4),N:un8(g('N'),4),C:un8(g('C'),4),M:un8(g('MT'),4)}}
// wardrobe34-view.js compile() 의 여섯 묶음 나누기와 같은 규칙(이어진 겉면째)
function buckets(id,m){const par=Int32Array.from({length:m.nv},(_,j)=>j),root=x=>{while(x!==par[x]){par[x]=par[par[x]];x=par[x]}return x},F=m.I,hi=new Int32Array(m.nv),lo=new Int32Array(m.nv).fill(32767)
 for(let f=0;f<F.length;f+=3){const x=root(F[f]);par[root(F[f+1])]=x;par[root(F[f+2])]=x}
 for(let j=0;j<m.nv;j++){const c=root(j),y=m.P[j*3+1];hi[c]=max(hi[c],y);lo[c]=min(lo[c],y)}
 const B=Array.from({length:6},()=>[]);for(let f=0;f<F.length;f+=3){const c=root(F[f]),z=floor((m.C[c*4+3]%128)/10),j=m.J[c*4],yl=lo[c]/16000,yh=hi[c]/16000
  let w=z===1?5:z===8?1:z===2?(yh>1.665&&yl<1.60?4:2):z===6?3:0;if(z===7&&j===2)w=['cook','parking','security','cinema','tech'].includes(id)?0:2;if(z===7&&yh<.29&&[4,5,7,8].includes(j))w=3;B[w].push(F[f],F[f+1],F[f+2])}
 return B}
// 옷장 코드를 그대로 돌려 덧붙임 모양을 얻음
function extras(){const vm=require('vm'),g={console,URLSearchParams,location:{search:''},document:{createElement:()=>({getContext:()=>null})}};g.window=g.globalThis=g.self=g;vm.createContext(g);const run=(f,fix=s=>s)=>vm.runInContext(fix(fs.readFileSync(path.join(PK,f),'utf8')),g,{filename:f})
 run('../B5/src/three.js');run('wardrobe34.js');run('wardrobe34-view.js',s=>{const a='Object.assign(W,{attach,bind,sourceFor})';if(s.split(a).length!==2)throw Error('옷장 코드가 바뀜');return s.replace(a,a+';W.extra45={accessories,extraBlock}')});run('faces38.js')
 const W=g.ANS_WARDROBE,L=W.extra45.accessories(g.THREE);g.ANS_FACES38.frames(g.THREE,W,L);const o={};for(const k in L)o[k]=W.extra45.extraBlock(g.THREE,L[k]);return o}
;(async()=>{const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
 const src=[];for(const f of fs.readdirSync(PK).filter(f=>/^people-near-\w+\.js$/.test(f))){const id=f.slice(12,-3),w={};new Function('window',fs.readFileSync(path.join(PK,f),'utf8'))(w);const N=w.STAFF6_NEAR[id];src.push([id,N.lods[0],Buffer.from(N.bin,'base64')])}
 {const D=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(PK,'streetBody.bin')))),bin=Buffer.from(D.bin,'base64');for(const id in D.models)src.push([id,D.models[id].lods[0],bin])}
 const X=extras();
 const head={err:[0,...ERR],models:{}},out=[],seen={};let at=0,T=[0,0,0,0,0],per=[0,1,2,3,4,5].map(()=>[0,0,0,0,0])
 for(const [id,s,bin] of src){const m=read(s,bin),key=id+'/'+m.nv+'/'+m.I.length;if(head.models[key])continue
  const pos=new Float32Array(m.nv*3),K=10,A=new Float32Array(m.nv*K),zs=[...new Set(Array.from({length:m.nv},(_,i)=>floor((m.C[i*4+3]%128)/10)))],js=[...new Set(Array.from({length:m.nv},(_,i)=>m.N[i*4+3]%16))];for(let i=0;i<m.nv;i++){A[i*K+8]=zs.indexOf(floor((m.C[i*4+3]%128)/10));A[i*K+9]=js.indexOf(m.N[i*4+3]%16)/* 살·옷 갈래와 관절 갈래가 다른 점끼리는 안 합침. 값·무게가 크면(7 × 1 m) 계산 찌꺼기만으로 7 mm 를 넘어 신발이 하나도 안 줄었음(12/27) → 0부터, 무게는 오차의 몇 배만 */;for(let c=0;c<3;c++){pos[i*3+c]=m.P[i*3+c]/16000;A[i*K+c]=m.C[i*4+c]/255}
   let x=m.N[i*4]/255*2-1,y=m.N[i*4+1]/255*2-1,z=1-Math.abs(x)-Math.abs(y);const q=max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;const l=hypot(x,y,z)||1;A[i*K+3]=x/l;A[i*K+4]=y/l;A[i*K+5]=z/l;A[i*K+6]=m.T[i*2]/65535;A[i*K+7]=m.T[i*2+1]/65535}
  // 셰이더가 화면 밖으로 버리는 뒤집힌 먹선 껍질(SEAM38): 한 점이라도 보이는 겉과 합쳐지면 하늘까지 뻗은 줄이 됨 → 줄인 벌에서는 통째로 뺌
  const ink=i=>{const c=m.N[i*4+3]%16;return c>=1&&c<=3&&m.N[i*4+2]>51&&m.C[i*4+3]>127&&m.M[i*4+2]===0}
  const B=buckets(id,m),rows=[];B.forEach((b0,k)=>{const b=b0.filter((v,j)=>!(ink(b0[j-j%3])&&ink(b0[j-j%3+1])&&ink(b0[j-j%3+2])));let prev=b0;const row=[b0.length];T[0]+=b0.length/3;per[k][0]+=b0.length/3
   ERR.forEach((e,l)=>{let q=prev;if(b.length&&(l||k)/* 원래 옷은 몇 사람(아이·운전하는 사람)만 입어 4 mm 벌은 안 구움(파일 크기) */){const w=e;q=Array.from(S.simplifyWithAttributes(Uint32Array.from(b),pos,3,A,K,[w*CW,w*CW,w*CW,w*1.5,w*1.5,w*1.5,w*4,w*4,w*4,w*4],null,0,e,e>.02||k===0||k===3?['ErrorAbsolute','Permissive','Prune']:['ErrorAbsolute','Prune'])[0]);if(q.length>=prev.length*.93)q=prev}
    if(q===prev&&l)row.push(-1,0);else if(q===prev)row.push(-1,0);else{row.push(at,q.length);out.push(q);at+=q.length}prev=q;T[l+1]+=q.length/3;per[k][l+1]+=q.length/3});rows.push(row)})
  head.models[key]=rows}
 // 가방·모자·안경 같은 덧붙임(코드가 만드는 모양): 이름/꼭짓점 수/차례 수로 찾음
 {const S0=[0,0,0,0,0];for(const name in X){const g=X[name],n=g.joint.length,A=new Float32Array(n*8);for(let i=0;i<n;i++){for(let c=0;c<3;c++){A[i*8+c]=g.rgb[i*3+c]/255;A[i*8+3+c]=g.normal[i*3+c]}A[i*8+6]=g.joint[i];A[i*8+7]=g.tint[i]}
  const b=Array.from(g.ix),row=[b.length];let prev=b;S0[0]+=b.length/3;ERR.forEach((e,l)=>{const w=e;let q=Array.from(S.simplifyWithAttributes(Uint32Array.from(b),Float32Array.from(g.x),3,A,8,[w,w,w,w*1.5,w*1.5,w*1.5,1,1],null,0,e,['ErrorAbsolute','Permissive','Prune'])[0]);if(q.length>=prev.length*.93)q=prev
   if(q===prev)row.push(-1,0);else{row.push(at,q.length);out.push(q);at+=q.length}prev=q;S0[l+1]+=q.length/3});head.models['+'+name+'/'+n+'/'+b.length]=row}console.log('덧붙임',Object.keys(X).length,S0.join('/'))}
 console.log('묶음별 세모(원래·4·7·12·40mm)',per.map((p,i)=>['옷','눈','머리','신발','짧은머리','살얼굴'][i]+' '+p.join('/')).join(' | '),'합',T.join('/'))
 const J=Buffer.from(JSON.stringify(head)),z=[0,1].map(()=>Buffer.alloc(at));let i=0;for(const q of out){let p=0;for(const v of q){const d=v-p,w=(d<<1)^(d>>31);p=v;z[0][i]=w&255;z[1][i++]=w>>>8&255;if(w>65535)throw Error('차례 범위')}}
 const L=Buffer.alloc(4);L.writeUInt32LE(J.length);const f=zlib.gzipSync(Buffer.concat([L,J,...z]),{level:9});console.log('몸',Object.keys(head.models).length,'차례',at,'파일',(f.length/1024).toFixed(0)+' KB')
 if(!process.argv.includes('--count'))fs.writeFileSync(path.join(PK,'bodyfine45.bin'),f)
})()
