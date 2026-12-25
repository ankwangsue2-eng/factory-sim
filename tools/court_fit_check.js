#!/usr/bin/env node
// 2~7층 중정(영화관) 벽 복도 쪽에 놓인 의자·화분·분리수거함·소화전이 새 벽선에 옮겨진 뒤 (브라우저 없이)
//  ① 서로 겹치지 않는가 ② 벽 속·벽에서 뜬 곳은 없는가 ③ 4층 마당 소화전함·소화기(MOUNTS26, 복도 쪽 면) 앞을 막지 않는가
// 쓰기: node tools/court_fit_check.js [-v]     (광수 12/25 "오차 없이" · 4층 서쪽 소화전함 앞에 긴 의자가 놓였던 일)
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/');global.window=global
const cut=(s,at)=>{let i=s.indexOf('{',at),d=0,q=false,j=i;for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const idx=fs.readFileSync(A+'index.html','utf8');window.JYP_DATA=cut(idx,idx.indexOf('window.JYP_DATA='))
const s=fs.readFileSync(A+'packs/commons.js','utf8');(0,eval)(s.slice(s.indexOf('const PLAN = '),s.indexOf('function buildRoofYard')).replace('const PLAN','var PLAN').replace('const COURT26','var COURT26').replace('const MOUNTS26','var MOUNTS26'))
const C=COURT26,V=process.argv.includes('-v');let bad=0
for(const f of [2,3,4,5,6,7]){
 const t=fs.readFileSync(A+'packs/floor-'+f+'F.js','utf8'),o=cut(t,t.indexOf('={',t.indexOf('window.sectionFloors12['))+1)
 C.fit(f,o);const u=o['unit'+f],L=C.path(C.line(f,true)),R=[]
 for(const list of [u.items,u.wallFire])for(const row of list||[]){const q=row[1];if(q.x==null||q.room!=='복도'||q.ceil)continue
  const [k,d]=L.find(q.x,q.y);if(d<-.5||d>.8)continue
  R.push({k,d,hw:q.w/2,deep:Math.min(q.w,q.d)/2,q})}
 R.sort((a,b)=>a.k-b.k);const X=[]
 R.forEach((r,i)=>{const n=R[(i+1)%R.length];let g=n.k-r.k;if(g<0)g+=L.len
  if(R.length>1&&g<r.hw+n.hw-.02)X.push(`겹침 ${r.q.kind}(${r.q.x.toFixed(1)}, ${r.q.y.toFixed(1)}) ↔ ${n.q.kind}(${n.q.x.toFixed(1)}, ${n.q.y.toFixed(1)}) ${(r.hw+n.hw-g).toFixed(2)} m`)
  const back=r.d-r.deep;if(back<(r.q.wall?-.2:-.02)||back>.45)X.push(`벽에서 ${back<0?'속으로':'뜸'} ${r.q.kind}(${r.q.x.toFixed(1)}, ${r.q.y.toFixed(1)}) ${back.toFixed(2)} m`)})
 if(f===4)for(const m of MOUNTS26.filter(m=>m[2]<20)){const k=L.find(C.wallX(m[2],m[3])-.2,m[3])[0],w=m[1]==='cab'?.41:.21
  for(const r of R){let g=Math.abs(r.k-k);g=Math.min(g,L.len-g);if(g<r.hw+w/2+.1)X.push(`마당 ${m[1]==='cab'?'소화전함':'소화기'} ${m[0]} 앞을 막음: ${r.q.kind}(${r.q.x.toFixed(1)}, ${r.q.y.toFixed(1)})`)}}
 bad+=X.length;console.log(`${X.length?'X':'O'} ${f}층 벽 옆 물건 ${R.length}개`+(X.length?' · '+X.join(' / '):''))
 if(V)for(const r of R)console.log('   ',r.k.toFixed(1).padStart(6),r.q.kind,r.q.x.toFixed(2),r.q.y.toFixed(2),'벽에서',r.d.toFixed(2))
}
console.log(`어긋남 ${bad}건`);process.exitCode=bad?1:0
