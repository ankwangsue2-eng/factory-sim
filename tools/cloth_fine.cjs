#!/usr/bin/env node
/* 맞춤 옷(packs/wardrobe34-collections.js 의 구운 옷본)의 '화면에서 반 점보다 작은 조각만 뺀' 세모 차례 굽기: node tools/cloth_fine.cjs [--count] [--look]
   꼭짓점은 그대로, 세모 차례만 ERR(m) 마다 한 벌. 색(줄무늬·배색)·앉은 모양·뼈 무게가 다른 점끼리 합치는 것도 그만큼 어긋난 것으로 침(12/27 빨강·흰 줄무늬가 뭉개져서 새로 구움).
   rows[열쇠][13…] = 벌 번호(-1 = 온 모양, 앞 벌과 같으면 같은 번호), W.levels45 = [0,…ERR]. crowdperf34.js detail45 가 고름. --look = 벌마다 그 벌이 막 켜지는 배율로 앞뒤를 그려 색이 다른 점을 셈.
   옷본을 새로 받으면 다시 돌림. MESHOPT = meshoptimizer 를 npm 으로 받은 폴더 */
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),F=path.join(__dirname,'../lab/gpt/a26/packs/wardrobe34-collections.js'),ERR=(process.env.ERR||'.004,.0055,.0075,.012,.02,.04').split(',').map(Number)
const s=fs.readFileSync(F,'utf8'),i0=s.lastIndexOf('\nconst rows={'),i1=s.indexOf('\nconst parts=[',i0),i2=s.indexOf('\nW.baked42={rows,parts',i1),i3=s.indexOf('}',i2)+1,rows=JSON.parse(s.slice(i0+12,i1)),parts=JSON.parse(s.slice(i1+13,i2)),memo=new Map()
function dec(id){if(memo.has(id))return memo.get(id);const raw=Buffer.from(parts[id],'base64'),stride=raw[0],mode=raw[1],n=raw.readUInt32LE(2),ref=raw.readUInt16LE(6),t=new Uint8Array(n);let p=8,j=0;const c=v=>{if(v===15){let d;do{d=raw[p++];v+=d}while(d===255)}return v}
 while(p<raw.length){const k=raw[p++],l=c(k>>4);t.set(raw.subarray(p,p+l),j);p+=l;j+=l;if(p===raw.length)break;const d=raw[p++]|raw[p++]<<8,e=j+4+c(k&15);while(j<e){t[j]=t[j-d];j++}}
 let u=t;if(mode){u=new Uint8Array(n);let x=0,k=0;for(let a=0;a<stride;a++)for(let i=a;i<n;i+=stride){const y=t[k++];u[i]=mode===2?(x+=y):y}}
 if(ref){const b=dec(ref-1);for(let i=0;i<n;i++)u[i]^=b[i]}memo.set(id,u);return u}
// bytesAt42 가 읽는 모양으로(두 바이트 묶음, 앞과의 차이) 줄이기 — 가장 긴 되풀이를 찾는 간단한 LZ
function enc(u){let best;for(const mode of [1,2]){const n=u.length,t=new Uint8Array(n);let x=0,k=0;for(let a=0;a<2;a++)for(let i=a;i<n;i+=2){t[k++]=mode===2?u[i]-x:u[i];x=u[i]}
  const o=[2,mode,n&255,n>>8&255,n>>16&255,n>>24&255,0,0],num=v=>{v-=15;while(v>=255){o.push(255);v-=255}o.push(v)},H=new Map();let lit=0,j=0
  const put=(a,b,len,d)=>{const l=b-a,m=len-4;o.push(Math.min(15,l)<<4|(d?Math.min(15,m):0));if(l>=15)num(l);for(let i=a;i<b;i++)o.push(t[i]);if(d){o.push(d&255,d>>8);if(m>=15)num(m)}}
  const find=j=>{let bl=3,bd=0;if(j+4>n)return [0,0];const L=H.get(t[j]|t[j+1]<<8|t[j+2]<<16|t[j+3]<<24);if(L)for(let q=L.length-1,c=0;q>=0&&c<96;q--,c++){const p=L[q];if(j-p>65535)break;let l=4;while(j+l<n&&t[p+l]===t[j+l])l++;if(l>bl){bl=l;bd=j-p}}return bd?[bl,bd]:[0,0]}
  const add=j=>{if(j+4>n)return;const h=t[j]|t[j+1]<<8|t[j+2]<<16|t[j+3]<<24,L=H.get(h);L?L.push(j):H.set(h,[j])}
  while(j<n){let [l,d]=find(j);if(!d){add(j++);continue}add(j);const [l2]=find(j+1);if(l2>l+1){j++;continue}put(lit,j,l,d);for(let q=1;q<l;q++)add(j+q);j+=l;lit=j}
  if(lit<n)put(lit,n,4,0);if(!best||o.length<best.length)best=o}
 return Buffer.from(best).toString('base64')}
const u16=i=>new Uint16Array(dec(i).slice().buffer),i16=i=>new Int16Array(dec(i).slice().buffer)
function colors(r){const C=new Uint8Array(dec(r[8]).slice()),n=dec(r[1]).length/6;if(r[10]<0)return C;const p=u16(r[10]),o=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<4;c++)o[i*4+c]=C[p[i]*4+c];return o}
// 앞뒤 두 쪽을 1 m = px 점으로 그림(가까운 겉이 이김, 네 배 촘촘히 그려 모음)
function shot(P,C,ix,px,sg,box){const S=px*4,w=Math.ceil((box[1]-box[0])*S/4+2)*4,h=Math.ceil((box[3]-box[2])*S/4+2)*4,Z=new Float32Array(w*h).fill(-9),I=new Int32Array(w*h).fill(-1);for(let f=0;f<ix.length;f+=3){const v=[0,1,2].map(k=>{const i=ix[f+k];return [(P[i*3]/16000-box[0])*S,(P[i*3+1]/16000-box[2])*S,sg*P[i*3+2]/16000,C[i*4]<<16|C[i*4+1]<<8|C[i*4+2]]}),[a,b,c]=v,A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(A)<1e-9)continue
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,u=((b[0]-X)*(c[1]-Y)-(b[1]-Y)*(c[0]-X))/A,q=((c[0]-X)*(a[1]-Y)-(c[1]-Y)*(a[0]-X))/A,t=1-u-q;if(u<0||q<0||t<0)continue;const z=u*a[2]+q*b[2]+t*c[2];if(z>Z[y*w+x]){Z[y*w+x]=z;let k=0;for(const s of [16,8,0])k|=Math.round(u*(a[3]>>s&255)+q*(b[3]>>s&255)+t*(c[3]>>s&255))<<s;I[y*w+x]=k}}}
 const W=w/4,Hh=h/4,o=new Float32Array(W*Hh*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=I[y*w+x],q=((y>>2)*W+(x>>2))*3;for(let c=0;c<3;c++)o[q+c]+=(k<0?70:k>>(16-8*c)&255)/16}return o}
function look(P,C,a,b,px){const X=[],Y=[];for(let i=0;i<P.length;i+=3){X.push(P[i]/16000);Y.push(P[i+1]/16000)}const box=[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)];let bad=0,all=0,big=0;for(const g of [1,-1]){const A=shot(P,C,a,px,g,box),B=shot(P,C,b,px,g,box);for(let i=0;i<A.length;i+=3){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if([A,B].some(T=>T[i]!==70||T[i+1]!==70||T[i+2]!==70))all++;if(d>24)bad++;big=Math.max(big,d)}}return [100*bad/Math.max(1,all),big,bad]}
;(async()=>{const {MeshoptSimplifier:S}=await import(pathToFileURL(path.join(process.env.MESHOPT||'/tmp/mo','node_modules/meshoptimizer/meshopt_simplifier.js')));await S.ready;S.useExperimentalFeatures=true
 const LOOK=process.argv.includes('--look'),OLD=process.argv.includes('--old'),geos=new Map();for(const k in rows){const r=rows[k],id=[r[0],r[1],r[2],r[3],r[6],r[9]].join('/');geos.has(id)||geos.set(id,[]);geos.get(id).push(k)}
 const LIM=+(process.env.LIM||3.5),tally=ERR.map(()=>[0,0]),fail=ERR.map(()=>[]),news=[],have=new Map(),T=ERR.map(()=>0),bad=ERR.map(()=>[]);let T0=0,g=0
 for(const [id,L] of geos){const r=rows[L[0]],ix=u16(r[0]),P=i16(r[1]),D=i16(r[2]),N=dec(r[3]),J=dec(r[6]),Q=dec(r[9]),n=P.length/3,dye=[...new Map(L.map(k=>[rows[k][8]+'/'+rows[k][10],rows[k]])).values()],C=dye.map(colors).map(c=>{let k=0;for(const f of [0,1,2]){let a=0,b=0;for(let i=0;i<n;i++){const v=c[i*4+f];a+=v;b+=v*v}k+=b/n-(a/n)**2}return [k,c]}).sort((a,b)=>b[0]-a[0]).filter((v,i,a)=>!i||i===a.length>>1||i===a.length-1).map(v=>v[1])
  const js=[...new Set([].concat(...Array.from({length:n},(_,i)=>[0,1,2,3].filter(c=>Q[i*4+c]).map(c=>J[i*4+c]))))].slice(0,13),kinds=[...new Set(Array.from({length:n},(_,i)=>N[i*4+3]))],K=C.length*3+3+3+js.length+1,A=new Float32Array(n*K),pos=new Float32Array(n*3)
  for(let i=0;i<n;i++){let o=i*K;for(const c of C)for(let a=0;a<3;a++)A[o++]=c[i*4+a]/255;let x=N[i*4]/255*2-1,y=N[i*4+1]/255*2-1,z=1-Math.abs(x)-Math.abs(y);const q=Math.max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;const l=Math.hypot(x,y,z)||1;A[o++]=x/l;A[o++]=y/l;A[o++]=z/l
   for(let a=0;a<3;a++){A[o++]=D[i*3+a]/16000;pos[i*3+a]=P[i*3+a]/16000}for(const j of js){let w=0;for(let c=0;c<4;c++)if(J[i*4+c]===j)w+=Q[i*4+c]/255;A[o++]=w}A[o]=kinds.indexOf(N[i*4+3])}
  let prev=ix;T0+=ix.length/3;const ids=[]
  ERR.forEach((e,l)=>{let q=prev
   if(OLD){if(r[13+l]>=0)q=u16(r[13+l]);ids.push(r[13+l])}
   // 색 무게와 허락하는 오차(e 의 1~0.35 배)를 바꿔 가며 줄인 것 가운데, 켜지는 배율로 그린 앞뒤 그림이 온 모양과 거의 같을 때(색이 24 넘게 다른 점이 옷의 3.5 % 아래이거나 두 점 이하) 가장 적은 것을 받음. 끝까지 안 되면 앞 벌을 그대로 씀
   else{const got=[];for(const part of [1,.7,.5,.35]){for(const cw of [50,100,200,400,800,1600]){const c=cw*e/Math.sqrt(C.length),w=[...C.flatMap(()=>[c,c,c]),e*1.5,e*1.5,e*1.5,1,1,1,...js.map(()=>.15),e*3],t=Uint16Array.from(S.simplifyWithAttributes(Uint32Array.from(ix),pos,3,A,K,w,null,0,e*part,['ErrorAbsolute','Permissive','Prune'])[0]);if(t.length<prev.length*.93)got.push(t)}}
    let ok=false;got.sort((a,b)=>a.length-b.length);for(const t of got)if(C.slice(0,2).every(c=>{const v=look(P,c,ix,t,.25/e);return v[0]<LIM||v[2]<3&&v[1]<60})){q=t;ok=true;break}
    tally[l][ok?0:1]++;if(!ok)fail[l].push(L[0].slice(0,14))
    if(q===prev)ids.push(l?ids[l-1]:-1);else{const key=Buffer.from(q.buffer).toString('latin1');if(!have.has(key)){have.set(key,news.length);news.push(q)}ids.push(have.get(key))}}
   prev=q;T[l]+=q.length/3
   if(LOOK&&g%5===0)for(const c of C.slice(0,2)){const b=look(P,c,ix,q,.25/e);bad[l].push([...b,L[0].slice(0,24),q.length/3])}})
  g++;if(!OLD)for(const k of L){rows[k].length=13;rows[k].push(...ids.map(v=>v<0?-1:v+1e6))}}
 console.log('옷본',geos.size,'세모',T0,'→',T.join(' / '),'(',ERR.map(e=>e*1000).join('·'),'mm)');if(LOOK)bad.forEach((b,l)=>{b.sort((x,y)=>y[0]-x[0]);console.log(ERR[l]*1000+' mm','다른 점 평균',(b.reduce((a,x)=>a+x[0],0)/b.length).toFixed(2)+'%','나쁜 것',b.slice(0,6).map(x=>x[2]+' '+x[0].toFixed(1)+'% 최대 '+x[1].toFixed(0)+' 세모 '+x[3]).join(' | '))})
 console.log('벌마다 [받음, 앞 벌 그대로]',JSON.stringify(tally));if(OLD||process.argv.includes('--count')){fail.forEach((f,l)=>console.log(ERR[l],f.slice(0,14).join(' ')));return}
 // 옛 벌은 빼고, 남은 조각은 번호를 앞으로 당김(참조 번호도)
 const used=new Set();const use=i=>{if(i<0||used.has(i))return;used.add(i);const ref=Buffer.from(parts[i],'base64').readUInt16LE(6);if(ref)use(ref-1)};for(const k in rows)rows[k].slice(0,13).forEach(use)
 const keep=[...used].sort((a,b)=>a-b),to=new Map(keep.map((v,i)=>[v,i])),out=keep.map(i=>{const b=Buffer.from(parts[i],'base64'),ref=b.readUInt16LE(6);if(!ref)return parts[i];b.writeUInt16LE(to.get(ref-1)+1,6);return b.toString('base64')}),base=out.length
 for(const q of news)out.push(enc(new Uint8Array(q.buffer)));if(out.length>65535)throw Error('조각이 너무 많음')
 for(const k in rows)rows[k]=rows[k].map((v,i)=>v<0?-1:i>12?v-1e6+base:to.get(v))
 parts.length=0;parts.push(...out);memo.clear();news.forEach((q,i)=>{if(Buffer.compare(Buffer.from(dec(base+i)),Buffer.from(q.buffer)))throw Error('되읽기가 다름 '+i)})
 const text=s.slice(0,i0)+'\nconst rows={\n'+Object.keys(rows).map(k=>JSON.stringify(k)+':'+JSON.stringify(rows[k])).join(',\n')+'\n}\nconst parts=[\n'+parts.map(p=>JSON.stringify(p)).join(',\n')+'\n]\nW.baked42={rows,parts}\nW.levels45='+JSON.stringify([0,...ERR])+s.slice(i3).replace(/^\nW\.levels45=.*$/m,'')
 fs.writeFileSync(F,text);console.log('조각',base,'+',news.length,'파일',(s.length/1e6).toFixed(2),'→',(text.length/1e6).toFixed(2),'MB')
})()
