#!/usr/bin/env node
/* 뜬 물건 검사 ②: 전 층에서 받치는 것 없이 떠 있거나(뜸) 상판 밖으로 30% 넘게 나간(걸침) 물건 찾기 (광수 12/27 "내가 말한 게 전 층이야, 싹 다 확인하고")
     python3 tools/float_dump.py /tmp/f <층…>  다음에  node tools/float_check.cjs /tmp/f [층…] [--표 결과.json]
   하는 법: 화면에 그려지는 세모를 이어진 덩어리로 나누고 1 cm 칸에 찍음 → 닿은 덩어리(옆 1 cm, 아래 3 cm)를 이어 봄
     뜸   = 바닥·천장·벽·큰 가구 어디에도 이어지지 않는 덩어리 무리
     걸침 = 가구에 놓인 물건인데 바닥 발자국의 30% 넘게가 3 cm 안에 받치는 면이 없음
   상품 묶음끼리 파묻힘(1.5 cm)은 tools/float_lots.cjs. 일부러 떠 있는 것은 tools/float_ok.json 에 까닭과 함께. 하나라도 나오면 끝값 1 */
const fs=require('fs'),path=require('path'),{floor,min,max,abs,ceil,hypot,round}=Math,V=.01
const av=process.argv.slice(2),ti=av.indexOf('--표'),save=ti>=0?av.splice(ti,2)[1]:null,D=av.shift()
const ALL=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>i+1+'F'),'바깥'],FL=av.length?av:ALL
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8'))}catch{return d}},OK=rd('float_ok.json',[]),ITEMS=rd('float_items.json',{})
const GOODS=/stock|goods|상품|진열|Mannequin|shopview|catalog|merch|Workstations|디테일|facility|tools|books|책/i   // 상품·소품: 밑에서 받쳐야 함. 나머지(가구 부속·벽걸이)는 둘레 3 cm 안에 붙을 것이 있으면 됨
const SKIP=/접지 그림자|발밑 그림자|shadow|빛 지도|· 뒷면/,BASE=/유도등 26/   // BASE = 걸이 표지 몸통: 따로 검사(exit_sign_geom)하므로 받치는 쪽으로만 셈
const typed=(f,T)=>{const b=fs.readFileSync(f);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
function run(F){
 const J=JSON.parse(fs.readFileSync(`${D}/${F}.json`,'utf8')),P=typed(`${D}/${F}.P`,Float32Array),M=typed(`${D}/${F}.M`,Uint16Array),I=typed(`${D}/${F}.I`,Uint32Array),n=M.length,lv=J.lv??0
 const off=J.mesh.map(m=>SKIP.test(m.name+'|'+m.path))
 // ① 덩어리: 같은 물건·같은 벌에서 꼭짓점(1 mm)을 나누는 세모끼리
 let H=1;while(H<n*4)H<<=1;const tab=new Int32Array(H).fill(-1),kx=new Int32Array(n*3),ky=new Int32Array(n*3),kz=new Int32Array(n*3),up=new Int32Array(n);for(let i=0;i<n;i++)up[i]=i
 const find=(u,i)=>{while(u[i]!==i)i=u[i]=u[u[i]];return i},join=(u,a,b)=>{a=find(u,a);b=find(u,b);if(a!==b)u[max(a,b)]=min(a,b)}
 for(let t=0;t<n;t++){if(off[M[t]])continue;for(let d=0;d<3;d++){const q=t*3+d,x=kx[q]=round(P[q*3]*1e3),y=ky[q]=round(P[q*3+1]*1e3),z=kz[q]=round(P[q*3+2]*1e3)
  let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^Math.imul(M[t]*7919+I[t],2654435761))&H-1
  for(;;h=h+1&H-1){const o=tab[h];if(o<0){tab[h]=q;break}const s=o/3|0;if(kx[o]===x&&ky[o]===y&&kz[o]===z&&M[s]===M[t]&&I[s]===I[t]){join(up,s,t);break}}}}
 const C=new Int32Array(n).fill(-1),no=new Int32Array(n).fill(-1);let N=0;for(let t=0;t<n;t++)if(!off[M[t]]){const r=find(up,t);C[t]=no[r]<0?no[r]=N++:no[r]}
 const lo=new Float32Array(N*3).fill(1e9),hi=new Float32Array(N*3).fill(-1e9),me=new Int32Array(N);for(let t=0;t<n;t++){const c=C[t];if(c<0)continue;me[c]=M[t];for(let d=0;d<9;d++){const k=c*3+d%3,v=P[t*9+d];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}}
 const ex=(c,k)=>hi[c*3+k]-lo[c*3+k],big=Uint8Array.from({length:N},(_,c)=>max(ex(c,0),ex(c,2))>1||ex(c,1)>1.4?1:0),g=new Int32Array(N);for(let i=0;i<N;i++)g[i]=i
 const tot=new Int32Array(N),sup=new Int32Array(N),sbig=new Int32Array(N)
 // ② 자리마다 1 cm 칸에 찍기
 let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9,Y0=1e9,Y1=-1e9;for(let c=0;c<N;c++)if(!big[c]){X0=min(X0,lo[c*3]);X1=max(X1,hi[c*3]);Z0=min(Z0,lo[c*3+2]);Z1=max(Z1,hi[c*3+2]);Y0=min(Y0,lo[c*3+1]);Y1=max(Y1,hi[c*3+1])}
 const HS=1<<24,key=new Uint32Array(HS),NO=0xffffffff,TILE=Y1-Y0>8?4:9,c1=new Int32Array(HS),c2=new Int32Array(HS),used=new Int32Array(HS*.75|0)
 const tiles=new Map()
 for(let c=0;c<N;c++)if(!big[c]){const k=floor(((lo[c*3]+hi[c*3])/2-X0)/TILE)*1000+floor(((lo[c*3+2]+hi[c*3+2])/2-Z0)/TILE);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(c)}
 for(const list of tiles.values()){
  const mine=new Uint8Array(N);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const c of list){mine[c]=1;a0=min(a0,lo[c*3]);a1=max(a1,hi[c*3]);b0=min(b0,lo[c*3+2]);b1=max(b1,hi[c*3+2])}
  a0-=.05;a1+=.05;b0-=.05;b1+=.05;const y0=Y0-.06,G=.1,gx=ceil((a1-a0)/G)+3,gz=ceil((b1-b0)/G)+3,gy=ceil((Y1-Y0)/G)+4,near=new Uint8Array(gx*gy*gz),G2=.5,hx=ceil((a1-a0)/G2)+3,hz=ceil((b1-b0)/G2)+3,hy=ceil((Y1-Y0)/G2)+4,far=new Uint8Array(hx*hy*hz)
  const W=ceil((a1-a0)/V)+4,Wz=ceil((b1-b0)/V)+4;let nu=0;key.fill(NO)
  const at=k=>{let h=Math.imul(k,2654435761)>>>8;while(key[h]!==NO&&key[h]!==k)h=h+1&HS-1;return h}
  const put=(x,y,z,c)=>{const i=floor((x-a0)/V+1e-3),j=floor((z-b0)/V+1e-3),y1=floor((y-y0)/V+1e-3);if(i<0||j<0||i>=W||j>=Wz||y1<0)return;const h=at((y1*Wz+j)*W+i)
   if(key[h]===NO){if(nu>=used.length)throw Error('칸 넘침');key[h]=(y1*Wz+j)*W+i;c1[h]=c;c2[h]=-1;used[nu++]=h}else if(c1[h]!==c){if(c2[h]<0)c2[h]=c;join(g,c1[h],c)}}
  const tri=(ax,ay,az,bx,by,bz,cx,cy,cz,c)=>{const m=ceil(max(hypot(ax-bx,ay-by,az-bz),hypot(ax-cx,ay-cy,az-cz),hypot(cx-bx,cy-by,cz-bz))/(V*.9))||1;for(let i=0;i<=m;i++)for(let j=0;i+j<=m;j++){const u=i/m,v=j/m;put(ax+u*(bx-ax)+v*(cx-ax),ay+u*(by-ay)+v*(cy-ay),az+u*(bz-az)+v*(cz-az),c)}}
  const mark=(x,y,z)=>{for(const [B,q,sx,sz,sy] of [[near,G,gx,gz,gy],[far,G2,hx,hz,hy]]){const i=floor((x-a0)/q)+1,j=floor((z-b0)/q)+1,k=floor((y-y0)/q)+1,me=(k*sz+j)*sx+i;if(B[me]&2)continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++){const p=i+a,r=j+b,s=k+d;if(p>=0&&r>=0&&s>=0&&p<sx&&r<sz&&s<sy)B[(s*sz+r)*sx+p]|=1}B[me]|=2}}
  const has=(B,q,sx,sz,sy,x,y,z)=>{const i=floor((x-a0)/q)+1,j=floor((z-b0)/q)+1,k=floor((y-y0)/q)+1;return i>=0&&j>=0&&k>=0&&i<sx&&j<sz&&k<sy&&B[(k*sz+j)*sx+i]}
  const out=(a,b,c,d,e,f)=>max(a,c,e)<a0||min(a,c,e)>a1||max(b,d,f)<b0||min(b,d,f)>b1
  const cut=(ax,ay,az,bx,by,bz,cx,cy,cz,c)=>{if(out(ax,az,bx,bz,cx,cz)||min(ay,by,cy)>Y1+.1||max(ay,by,cy)<y0)return
   const p=hypot(ax-bx,ay-by,az-bz),q=hypot(cx-bx,cy-by,cz-bz),r=hypot(ax-cx,ay-cy,az-cz),L=max(p,q,r),mx=(ax+bx+cx)/3,my=(ay+by+cy)/3,mz=(az+bz+cz)/3
   if(L<.6&&!has(far,G2,hx,hz,hy,mx,my,mz))return
   if(L<.14){if(has(near,G,gx,gz,gy,mx,my,mz))tri(ax,ay,az,bx,by,bz,cx,cy,cz,c);return}
   if(L===p){const x=(ax+bx)/2,y=(ay+by)/2,z=(az+bz)/2;cut(ax,ay,az,x,y,z,cx,cy,cz,c);cut(x,y,z,bx,by,bz,cx,cy,cz,c)}
   else if(L===q){const x=(cx+bx)/2,y=(cy+by)/2,z=(cz+bz)/2;cut(ax,ay,az,bx,by,bz,x,y,z,c);cut(ax,ay,az,x,y,z,cx,cy,cz,c)}
   else{const x=(ax+cx)/2,y=(ay+cy)/2,z=(az+cz)/2;cut(ax,ay,az,bx,by,bz,x,y,z,c);cut(x,y,z,bx,by,bz,cx,cy,cz,c)}}
  for(let t=0;t<n;t++){const c=C[t];if(c<0||big[c])continue;const p=t*9;if(!out(P[p],P[p+2],P[p+3],P[p+5],P[p+6],P[p+8]))tri(P[p],P[p+1],P[p+2],P[p+3],P[p+4],P[p+5],P[p+6],P[p+7],P[p+8],c)}
  for(let u=0;u<nu;u++){const k=key[used[u]],i=k%W,r=(k-i)/W,j=r%Wz,y=(r-j)/Wz;mark(a0+(i+.5)*V,y0+(y+.5)*V,b0+(j+.5)*V)}   // 큰 면은 작은 물건 둘레만 찍음
  for(let t=0;t<n;t++){const c=C[t];if(c<0||!big[c])continue;const p=t*9;cut(P[p],P[p+1],P[p+2],P[p+3],P[p+4],P[p+5],P[p+6],P[p+7],P[p+8],c)}
  const S=W*Wz
  for(let u=0;u<nu;u++){const h=used[u],k=key[h];for(const d of [1,W,S,2*S,3*S]){if(k<d)continue;const q=at(k-d);if(key[q]!==NO)join(g,c1[q],c1[h])}}
  const ym=new Int32Array(N).fill(1<<30),each=fn=>{for(let u=0;u<nu;u++){const h=used[u];for(const c of [c1[h],c2[h]])if(c>=0&&mine[c])fn(c,key[h],h)}}
  each((c,k)=>{const y=floor(k/S);if(y<ym[c])ym[c]=y})
  each((c,k)=>{if(floor(k/S)!==ym[c])return;tot[c]++;let s=0,b=0;for(let d=0;d<4&&k>=d*S;d++){const q=at(k-d*S);if(key[q]===NO)continue;for(const o of [c1[q],c2[q]])if(o>=0&&o!==c){s=1;b|=big[o]}}sup[c]+=s;sbig[c]+=b})
 }
 // ③ 떠 있는 무리에서 다른 것까지 진짜 거리(5 cm 까지만 봄)
 const of=[];for(let t=0;t<n;t++)if(C[t]>=0){const c=C[t];(of[c]??=[]).push(t)}
 function gap(l){const set=new Set(l),R=.05,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const c of l)for(let d=0;d<3;d++){b[d]=min(b[d],lo[c*3+d]-R);b[d+3]=max(b[d+3],hi[c*3+d]+R)}
  const T=[];for(let c=0;c<N;c++){if(set.has(c)||lo[c*3]>b[3]||hi[c*3]<b[0]||lo[c*3+1]>b[4]||hi[c*3+1]<b[1]||lo[c*3+2]>b[5]||hi[c*3+2]<b[2])continue
   for(const t of of[c]){const p=t*9;if(min(P[p],P[p+3],P[p+6])>b[3]||max(P[p],P[p+3],P[p+6])<b[0]||min(P[p+1],P[p+4],P[p+7])>b[4]||max(P[p+1],P[p+4],P[p+7])<b[1]||min(P[p+2],P[p+5],P[p+8])>b[5]||max(P[p+2],P[p+5],P[p+8])<b[2])continue;T.push(p)}}
  if(!T.length)return R;const Q=[],see=new Set();for(const c of l)for(const t of of[c]){const p=t*9,m=min(60,ceil(max(hypot(P[p]-P[p+3],P[p+1]-P[p+4],P[p+2]-P[p+5]),hypot(P[p]-P[p+6],P[p+1]-P[p+7],P[p+2]-P[p+8]),hypot(P[p+6]-P[p+3],P[p+7]-P[p+4],P[p+8]-P[p+5]))/.015)||1);for(let i=0;i<=m;i++)for(let j=0;i+j<=m;j++){const u=i/m,v=j/m,q=[0,1,2].map(d=>P[p+d]+u*(P[p+3+d]-P[p+d])+v*(P[p+6+d]-P[p+d])),k=q.map(x=>round(x*80)).join();if(!see.has(k)){see.add(k);Q.push(q)}}}
  let best=R;for(const q of Q){for(const p of T){const e=ptri(q,p);if(e<best)best=e}if(best<.003)return best}return best}
 // 속이 빈 상판·뚜껑(밑면 없음)은 다리가 안에 들어가 있어도 면끼리는 떨어져 보임 → 다른 덩어리가 무리의 네모 안으로 들어와 있으면 붙은 것으로 봄
 const into=l=>{const set=new Set(l),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const c of l)for(let d=0;d<3;d++){b[d]=min(b[d],lo[c*3+d]-.003);b[d+3]=max(b[d+3],hi[c*3+d]+.003)}
  for(let c=0;c<N;c++)if(!set.has(c)&&!big[c]&&lo[c*3]<b[3]&&hi[c*3]>b[0]&&lo[c*3+1]<b[4]&&hi[c*3+1]>b[1]&&lo[c*3+2]<b[5]&&hi[c*3+2]>b[2]&&root[find(g,c)])return true;return false}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function ptri(q,p){const A=[P[p],P[p+1],P[p+2]],ab=[P[p+3]-A[0],P[p+4]-A[1],P[p+5]-A[2]],ac=[P[p+6]-A[0],P[p+7]-A[1],P[p+8]-A[2]],ap=[q[0]-A[0],q[1]-A[1],q[2]-A[2]],d1=dot(ab,ap),d2=dot(ac,ap),at=(u,v)=>hypot(ap[0]-u*ab[0]-v*ac[0],ap[1]-u*ab[1]-v*ac[1],ap[2]-u*ab[2]-v*ac[2])
  if(d1<=0&&d2<=0)return at(0,0);const x=dot(ab,ab),y=dot(ab,ac),z=dot(ac,ac),d3=d1-x,d4=d2-y;if(d3>=0&&d4<=d3)return at(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return at(d1/(d1-d3)||0,0)
  const d5=d1-y,d6=d2-z;if(d6>=0&&d5<=d6)return at(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return at(0,d2/(d2-d6)||0);const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6))||0;return at(1-w,w)}const e=1/(va+vb+vc)||0;return at(vb*e,vc*e)}
 const L=[],nm=c=>J.mesh[me[c]].name,root=new Uint8Array(N)
 for(let c=0;c<N;c++){const w=max(ex(c,0),ex(c,2));if(BASE.test(nm(c))||w>2.5||ex(c,1)>2.4||J.lv!=null&&(lo[c*3+1]<lv+.05||hi[c*3+1]>lv+2.62))root[find(g,c)]=1}
 const grp=new Map();for(let c=0;c<N;c++){const r=find(g,c);if(!root[r]){if(!grp.has(r))grp.set(r,[]);grp.get(r).push(c)}}
 const add=(k,l,r,g=0)=>{const a=[0,1,2].map(d=>min(...l.map(c=>lo[c*3+d]))),b=[0,1,2].map(d=>max(...l.map(c=>hi[c*3+d])));if(max(...b.map((v,i)=>v-a[i]))<.012)return
  const x=(a[0]+b[0])/2-260,y=18-(a[2]+b[2])/2,f=v=>+v.toFixed(3);let w='',e=1e9;for(const q of ITEMS[F]||[]){const m=max(q[2]-x,x-q[4],0)+max(q[3]-y,y-q[5],0)+1e-4*(q[4]-q[2]);if(m<e){e=m;w=q[0]+' '+q[1]}}
  L.push({층:F,판정:k,x:f(x),y:f(y),높이:f(a[1]-lv),크기:b.map((v,i)=>f(v-a[i])),그린것:[...new Set(l.map(nm))].slice(0,4),조각:l.length,나감:f(r),틈:+g.toFixed(3),자리:w})}
 for(const l of grp.values()){const own=l.some(c=>GOODS.test(nm(c)));if(!own&&into(l))continue;const e=gap(l);if(own?e>=.012:e>=.03)add('뜸',l,1,e)}
 for(let c=0;c<N;c++)if(!big[c]&&GOODS.test(nm(c))&&!/Workstations/.test(nm(c))&&root[find(g,c)]&&tot[c]>=20&&sup[c]<tot[c]*.7&&sbig[c]>tot[c]*.05&&lo[c*3+1]>lv+.12&&ex(c,1)>.03)add('걸침',[c],1-sup[c]/tot[c])
 return L.filter(q=>!OK.some(o=>(o.층==='*'||o.층.split(' ').includes(F))&&(!o.판정||o.판정===q.판정)&&(!o.그린것||RegExp(o.그린것).test(q.그린것.join('|')))&&(!o.높이||o.높이[0]<=q.높이&&q.높이<=o.높이[1])&&(!o.자리||RegExp(o.자리).test(q.자리))&&(!o.칸||o.칸[0]<=q.x&&q.x<=o.칸[2]&&o.칸[1]<=q.y&&q.y<=o.칸[3])))
}
const T={};let all=0;for(const F of FL){if(!fs.existsSync(`${D}/${F}.P`)){console.log(F,'자료 없음');continue}const t=Date.now(),L=T[F]=run(F),k=v=>L.filter(q=>q.판정===v).length;all+=L.length;console.log(F,'뜸',k('뜸'),'걸침',k('걸침'),((Date.now()-t)/1e3).toFixed(0)+'초')}
if(save)fs.writeFileSync(save,JSON.stringify(T));console.log('모두',all);process.exitCode=all?1:0
