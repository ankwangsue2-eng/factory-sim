#!/usr/bin/env node
// 중정 카페(4~7층 테라스 카페 안팎) 의자끼리 겹침·등과 등 사이 틈 — 숫자 검사.
//  쓰기: BOX=22,40,58,59 SHOT=0 python3 tools/court_dump.py <폴더> 4F 5F 6F 7F  →  node tools/court_chair_gap.js <폴더> [-v] [층…]     끝값 = 걸린 쌍 수
//  재는 것: 진짜 화면에서 뽑은 덩어리(court_dump.py part) 가운데 '테라스 카페' 가구를, 게임이 의자를 놓으며 적은 자리표(seat)마다 0.40 m 안의 것끼리 모아 의자 바닥 모양(볼록 껍질)을 만듦
//   ① 겹침 = 두 의자 모양이 0.5 cm 넘게 겹침      ② 등-등 = 서로 등진 두 의자(등 쪽에 상대가 있음)의 모양 사이가 BACK(기본 0.45 m) 아래
//   등 쪽 = 그 의자 덩어리 중 앉는 면보다 높은 것(바닥에서 0.62 m 위)이 몰린 쪽(그려진 모양에서 읽음, 자리표 방향은 안 씀)
//  12/27 장부 30: 5·6층 4인 식탁 줄 간격 1.89~2.10 m, 6층 테라스 2인 탁자 줄 1.74 m 라 등진 의자가 닿아 보였는데 court_furn_check.js 는 벽·유리 선만 재고 의자끼리는 안 쟀음
const fs=require('fs'),path=require('path'),A=process.argv.slice(2),dir=A[0],V=A.includes('-v'),only=A.slice(1).filter(a=>/^\d+$/.test(a)).map(Number),BACK=+(process.env.BACK||.45)
const {hypot,min,max}=Math
const hull=P=>{P=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const p of P){while(H.length>1&&c(H.at(-2),H.at(-1),p)<=1e-9)H.pop();H.push(p)}const n=H.length+1;for(let i=P.length-2;i>=0;i--){const p=P[i];while(H.length>=n&&c(H.at(-2),H.at(-1),p)<=1e-9)H.pop();H.push(p)}H.pop();return H}
const seg=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v,t=l<1e-12?0:max(0,min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/l));return hypot(p[0]-a[0]-t*u,p[1]-a[1]-t*v)}
// 볼록 모양 둘의 틈(겹치면 −겹친 깊이)
function gap(P,Q){let best=1e9
 for(const [S,T] of [[P,Q],[Q,P]])for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v);if(l<1e-9)continue;const x=-v/l,y=u/l;let s0=1e9,s1=-1e9,t0=1e9,t1=-1e9
  for(const p of S){const t=p[0]*x+p[1]*y;s0=min(s0,t);s1=max(s1,t)}for(const p of T){const t=p[0]*x+p[1]*y;t0=min(t0,t);t1=max(t1,t)}best=min(best,min(s1,t1)-max(s0,t0))}
 if(best>0)return -best
 let d=1e9;for(const [S,T] of [[P,Q],[Q,P]])for(const p of S)for(let i=0;i<T.length;i++)d=min(d,seg(p,T[i],T[(i+1)%T.length]));return d}
let total=0
for(let f=4;f<=7;f++){
 if(only.length&&!only.includes(f))continue
 const file=path.join(dir,f+'F.json');if(!fs.existsSync(file)){console.log(`? ${f}층 뽑은 자료 없음`);total++;continue}
 const D=JSON.parse(fs.readFileSync(file,'utf8'));if(!D.seat?.length){console.log(`? ${f}층 의자 자리표(seat) 없음 — court_dump.py 가 옛것`);total++;continue}
 const C=D.seat.filter(s=>!/sofa|booth|couch/.test(s[3])).map(s=>({x:s[0],y:s[1],type:s[3],out:s[4],P:[],hi:[]}))
 for(const p of D.part){const [m,k,n,lo,hi,d0,d1,e0,e1,...H]=p;if(!/^테라스 카페/.test(D.mesh[m][0])||hi<.1||hi>1.35||lo<-.02||H.length<2)continue
  const P=[];for(let i=0;i<H.length;i+=2)P.push([H[i],H[i+1]]);const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),w=max(...xs)-min(...xs),d=max(...ys)-min(...ys);if(hypot(w,d)>1)continue
  const cx=(max(...xs)+min(...xs))/2,cy=(max(...ys)+min(...ys))/2;let b=null,bd=.4;for(const c of C){const e=hypot(c.x-cx,c.y-cy);if(e<bd){bd=e;b=c}}
  if(!b)continue;b.P.push(...P);if(hi>.62)b.hi.push(...P)}
 const bare=C.filter(c=>c.P.length<3),L=C.filter(c=>c.P.length>=3)
 for(const c of L){c.H=hull(c.P);const Q=c.hi.length?c.hi:null;if(Q){const bx=Q.reduce((n,p)=>n+p[0],0)/Q.length-c.x,by=Q.reduce((n,p)=>n+p[1],0)/Q.length-c.y,l=hypot(bx,by);c.b=l>.03?[bx/l,by/l]:null}}
 let over=0,tight=0,least=9,side=9;const rows=[]
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,l=hypot(dx,dy);if(l>2.6||l<.01)continue
  const g=gap(a.H,b.H),bb=a.b&&b.b&&a.b[0]*b.b[0]+a.b[1]*b.b[1]<-.7&&(a.b[0]*dx+a.b[1]*dy)/l>.5&&(b.b[0]*dx+b.b[1]*dy)/l<-.5
  if(g<-.005){over++;rows.push(['겹침',g,a,b])}else if(bb){least=min(least,g);if(g<BACK){tight++;rows.push(['등-등',g,a,b])}}else side=min(side,g)}
 total+=over+tight+bare.length
 console.log(`${f}층 의자 ${C.length}(실내 ${C.filter(c=>!c.out).length}·바깥 ${C.filter(c=>c.out).length}) · 모양 못 찾은 의자 ${bare.length} · 겹침 ${over}쌍 · 등진 쌍 가장 좁은 틈 ${least>8?'-':least.toFixed(3)} m, ${BACK} m 아래 ${tight}쌍 · 그 밖(옆·마주) 가장 좁은 틈 ${side>8?'-':side.toFixed(3)} m`)
 if(V||over+tight)for(const [k,g,a,b] of rows.sort((p,q)=>p[1]-q[1]).slice(0,V?60:8))console.log(`   ${k} ${g.toFixed(3)} m  (${a.x},${a.y}) ${a.type} × (${b.x},${b.y}) ${b.type}`)
 if(bare.length)console.log('   모양 못 찾음: '+bare.slice(0,8).map(c=>`(${c.x},${c.y}) ${c.type}`).join(' '))}
console.log(total?'불합격 '+total:'합격');process.exit(total?1:0)
