const fs=require('fs');const [,,D]=process.argv;
const DISP=new Set('shelf isle stage win window fit_ flat flat2 bookw slim gond dgon dbar shelfb gui case capsule cage fridge wash tv tvst showcase casein bed bed1 ward dine demo kwall podium desk side sofa3 arm ctable night piano playt table_rX'.split(' '));
const wall=new Set('wallc wine low cold shelf bookw slim gond shelfb gui case capsule cage fridge wash tv ward win window'.split(' '));

let LOOSE=false;const res=[];
for(const n of (process.argv[3]?process.argv[3].split(','):[2,3,4,5,6,7,8,9,10,11,12,13,'1F','B1'])){const G=typeof n==='string'&&isNaN(n);const d=JSON.parse(fs.readFileSync(`${D}/f${n}.json`));
 const shops={};
 for(const r of d.list){const room=r.shop&&n<8?r.room:r.room;if(!G&&!DISP.has(r.kind)||/창고|뒷방|휴게|EV|복도|수장|수유|화장실|EV 홀/.test(room))continue;
  if(!G&&/직원|포장·쇼핑백|예비 재고|설비/.test(r.label||''))continue;
  let ps=(d.R[r.i]||[]).filter(p=>p.sm!==1&&p.b<2);
  if(D==='H'&&(n===10||n===11)){const e=ps.filter(p=>p.e===1);if(e.length>8)ps=e;else ps=ps.filter(p=>p.e===0)}
  const {w,d:dep}=r.F;const H=r.h;
  ps=ps.map(p=>{const [a,b,c]=[...p.s].sort((x,y)=>y-x);const mat=typeof p.t==='string'&&/^M\d/.test(p.t);const pic=p.t&&!mat&&typeof p.t==='string'&&!/^uv0_0/.test(p.t);
    let wt=a*b;const thin=c<.06;
    if(p.key==='glass'||p.fx>=5&&p.fx<8)wt=0;
    if(!pic&&(p.s[0]>.8*w||p.s[2]>.8*H))wt=0; // 틀·선반 판
    if(!pic&&p.p[2]<.09&&p.s[2]<.1)wt=0;
    if(p.s[0]>w*1.02||p.s[1]>dep*1.3)wt=Math.min(wt,0);
    if(pic)wt=a*b;
    return {u:p.p[0],v:p.p[1],z:p.p[2],s:p.s,t:pic?p.t:0,w:wt}}).filter(p=>p.w>1e-4);
  (shops[room]??=[]).push({r,ps,W:ps.reduce((a,p)=>a+p.w,0)});}
 for(const [room,F] of Object.entries(shops)){
  function match(A,B,mir){if(!A.ps.length&&!B.ps.length)return 1;if(!A.ps.length||!B.ps.length)return 0;
   const sc=B.r.F.w/A.r.F.w; // 폭 다른 같은 매대는 비례
   const cell=new Map();B.ps.forEach((p,i)=>{const k=Math.floor(p.z/.05);(cell.get(k)||cell.set(k,[]).get(k)).push(i)});const used=new Set();let m=0;
   for(const p of [...A.ps].sort((a,b)=>b.w-a.w)){const k=Math.floor(p.z/.05);let best=-1,bd=9;for(let q=k-1;q<=k+1;q++)for(const i of cell.get(q)||[]){if(used.has(i))continue;const o=B.ps[i];if(!LOOSE&&o.t!==p.t)continue;
      const du=Math.abs(p.u*sc*mir-o.u),dz=Math.abs(p.z-o.z),dv=Math.abs(p.v-o.v);if(du>.045||dz>.04||dv>.06)continue;
      const ds=Math.max(...[0,2].map(j=>Math.abs(p.s[j]*(j?1:sc)-o.s[j])/(.03+.25*Math.max(p.s[j],o.s[j]))));if(ds>1)continue;const e=du+dz+ds*.03;if(e<bd){bd=e;best=i}}
    if(best>=0){used.add(best);m+=p.w/A.W/2+B.ps[best].w/B.W/2}}
   return m}
  const fam=k=>['flat','flat2'].includes(k)?'flat':['win','window'].includes(k)?'win':k;
  const N=F.length,S=(i,j)=>fam(F[i].r.kind)!==fam(F[j].r.kind)?0:Math.max(match(F[i],F[j],1),match(F[i],F[j],-1));
  const M=F.map(()=>[]);for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)M[i][j]=M[j][i]=S(i,j);
  const TH=.8,grp=F.map(()=>-1);let g=0;const heads=[];
  for(let i=0;i<N;i++){let b=-1,bs=TH;for(const h of heads)if(M[i][h]>=bs){bs=M[i][h];b=grp[h]}if(b<0){grp[i]=g++;heads.push(i)}else grp[i]=b}
  LOOSE=true;const LM=F.map(()=>[]);for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)LM[i][j]=LM[j][i]=S(i,j);LOOSE=false;
  const lg=F.map(()=>-1),lh=[];for(let i=0;i<N;i++){let b=-1,bs=TH;for(const h of lh)if(LM[i][h]>=bs){bs=LM[i][h];b=lg[h]}if(b<0){lg[i]=lh.length;lh.push(i)}else lg[i]=b}
  const lc={};lg.forEach(q=>lc[q]=(lc[q]||0)+1);
  // 바로 옆: 상자 틈 0.35 m 안, 같은 방향
  const pts=f=>{const q=f.r.F,o=[];for(const a of [-1,0,1])for(const b of [-1,1])o.push([q.x+a*q.w/2*q.c+b*q.d/2*q.s,q.y+a*q.w/2*q.s-b*q.d/2*q.c]);return o};
  const dist=(a,b)=>{const inn=(P,q)=>{const dx=P[0]-q.x,dy=P[1]-q.y,u=dx*q.c+dy*q.s,v=dx*q.s-dy*q.c;return Math.hypot(Math.max(0,Math.abs(u)-q.w/2),Math.max(0,Math.abs(v)-q.d/2))};return Math.min(...pts(a).map(P=>inn(P,b.r.F)),...pts(b).map(P=>inn(P,a.r.F)))};
  let nb=0,nbs=0,nbl=0;const pairs=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)if(dist(F[i],F[j])<.35){nb++;if(LM[i][j]>=TH)nbl++;if(grp[i]===grp[j]||M[i][j]>=TH){nbs++;pairs.push([F[i].r.i,F[j].r.i])}}
  const cnt={};grp.forEach((q,i)=>(cnt[q]??=[]).push(i));const big=Object.values(cnt).sort((a,b)=>b.length-a.length);
  const wi=F.map((f,i)=>i).filter(i=>wall.has(F[i].r.kind));
  res.push({n,room,N,g,max:big[0].length,maxk:F[big[0][0]].r.kind+' '+(F[big[0][0]].r.what||F[big[0][0]].r.label||'').slice(0,28),nb,nbs,top:big.slice(0,3).map(b=>F[b[0]].r.kind+'×'+b.length).join(' '),empty:F.filter(f=>!f.ps.length).length,lg:lh.length,lmax:Math.max(...Object.values(lc)),nbl,near:pairs.slice(0,20),grp:F.map((f,i)=>[f.r.i,grp[i]]),ids:big[0].map(i=>F[i].r.i).slice(0,12),avg:+(M.flat().filter(x=>x!=null).reduce((a,b)=>a+b,0)/Math.max(1,N*(N-1))).toFixed(2)});
 }}
fs.writeFileSync(D+'_res'+(process.argv[3]||'')+'.json',JSON.stringify(res));
for(const r of res)console.log(`${String(r.n).replace(/F?$/,r.n==='B1'?'':'F')} ${r.room} | ${r.N} | ${r.g} | 최다 ${r.max} (${r.maxk}) | 옆 ${r.nbs}/${r.nb} | ${r.top} | 배열만 ${r.lg}가지 최다${r.lmax} 옆${r.nbl} | 빈 ${r.empty}`);
