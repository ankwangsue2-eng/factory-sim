// 램프 막힘 검사(광수 2026-12-13 11:16 '출구가 막혀 있네?' · '입구에 돌각이 나와?') — node tools/dept_ramp_clear.js [층…] [--json]
// 층을 3D 그대로 만들어(dept_build.js, 브라우저와 같은 함수) 램프 차로 폭 전체(연석 안쪽) 위 높이 0.1~2.3 m 안에 들어온 면을 찾음.
// 범위 = 이 층에 그려지는 램프 판(바닥보다 0.3 m 아래 ~ 천장) + 이 층 바닥에 닿는 끝 너머 5 m(끝 방향 그대로 곧게). 지하1층 직원 램프 포함.
// 면을 0.15 m 간격 점으로 찍어 램프 가운데 줄에 비춰 (s 거리, v 옆, 판 위 높이)로 셈 — 하나라도 있으면 X(덩어리마다 자리·색 적음).
const fs=require('fs'),path=require('path');global.window=global;const R=path.join(__dirname,'..');
const T=require(path.join(R,'vendor','three.min.js'));const DB=require(path.join(R,'dept_build.js'));
const J=JSON.parse(fs.readFileSync(path.join(R,'docs','dept','floors.json'),'utf8'));
const args=process.argv.slice(2),json=args.includes('--json'),only=args.filter(a=>!a.startsWith('--'));
const H0=.1,H1=2.3,EXT=5,STEP=.15;
function simp(R0){/* dept_build.js 나선 램프 그리기와 같은 점 줄이기(꺾임 6°·경사 0.3%·30 m) — 판 높이를 그림과 똑같이 */const Q=[R0[0]];for(let i=1;i<R0.length-1;i++){const a=Q[Q.length-1],b=R0[i],c=R0[i+1];const h1=Math.atan2(b[1]-a[1],b[0]-a[0]),h2=Math.atan2(c[1]-b[1],c[0]-b[0]);let dh=Math.abs(Math.atan2(Math.sin(h2-h1),Math.cos(h2-h1)));const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);const g1=(b[2]-a[2])/Math.max(l1,1e-6),g2=(c[2]-b[2])/Math.max(l2,1e-6);if(dh>.105||Math.abs(g2-g1)>.003||l1>30)Q.push(b)}Q.push(R0[R0.length-1]);return Q}
function lanes(F){const out=[];
 for(const r of ((F.park||{}).rampList||[])){if(r.kind!=='spiral'||!r.pts)continue;const hw=(r.w||10.9)/2;out.push({id:r.id,way:r.way,pts:simp(r.pts).map(p=>[p[0],p[1],p[2]-F.y]),half:hw-.2-.3-.2})}/* 연석(벽 0.2 + 연석 0.3) 안쪽 = 차 바퀴가 가는 폭 */
 if(F.staffRamp){const r=F.staffRamp;out.push({id:r.id,way:'both',pts:r.pts.map(p=>[p[0],p[1],p[2]]),half:(r.w||6.5)/2-.3-.2,gate:r.gate})}
 return out}
function prep(L,F){const P=L.pts,n=P.length,S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const lo=-.3,hi=F.h-.35;/* 이 층에 보이는 판 */const segs=[];for(let i=0;i<n-1;i++){const a=P[i],b=P[i+1];const l=S[i+1]-S[i];if(l<1e-6)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;segs.push({a,b,l,ux,uz,s0:S[i],in:Math.max(a[2],b[2])>=lo&&Math.min(a[2],b[2])<=hi})}
 /* 이 층 바닥(높이 0)에 닿는 끝 → 끝 너머 5 m 곧은 연장(높이 0) */
 const ex=[];if(Math.abs(P[0][2])<.05){const g=segs[0];ex.push({a:[P[0][0]-g.ux*EXT,P[0][1]-g.uz*EXT,0],b:[P[0][0],P[0][1],0],l:EXT,ux:g.ux,uz:g.uz,s0:-EXT,in:true,end:'시작'})}
 if(Math.abs(P[n-1][2])<.05){const g=segs[segs.length-1];ex.push({a:[P[n-1][0],P[n-1][1],0],b:[P[n-1][0]+g.ux*EXT,P[n-1][1]+g.uz*EXT,0],l:EXT,ux:g.ux,uz:g.uz,s0:S[n-1],in:true,end:'끝'})}
 return {segs:segs.filter(s=>s.in).concat(ex),L:S[n-1],ends:ex.map(e=>e.end)}}
function hit(Q,x,y,z,half){/* 가운데 줄에 비춤 — 가장 가까운 구간(옆 거리 half 안, 길이 방향 안) */let best=null;
 for(const g of Q.segs){const dx=x-g.a[0],dz=z-g.a[1];const t=dx*g.ux+dz*g.uz;if(t<-.05||t>g.l+.05)continue;const v=-dx*g.uz+dz*g.ux;if(Math.abs(v)>half)continue;const f=Math.max(0,Math.min(1,t/g.l));const surf=g.a[2]+(g.b[2]-g.a[2])*f;const h=y-surf;if(best===null||Math.abs(h)<Math.abs(best.h))best={h,s:g.s0+t,v,g,ext:!!g.end}}
 return best}
function hex(c){return '#'+[c.r,c.g,c.b].map(v=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0')).join('')}
function checkFloor(n){const f=path.join(R,'dept',n+'.js');eval(fs.readFileSync(f,'utf8'));const F=DEPT_FLOORS[n];const LS=lanes(F);if(!LS.length)return null;
 const r=DB.build(T,F,{});const grp=r.group;grp.updateMatrixWorld(true);const res=[];
 const QS=LS.map(L=>({L,Q:prep(L,F)}));
 /* 모든 램프 판 범위 상자(빠른 거르기) */
 const bbs=QS.map(({L,Q})=>{let a=[1e9,1e9,-1e9,-1e9];for(const g of Q.segs)for(const p of [g.a,g.b]){a[0]=Math.min(a[0],p[0]-L.half-1);a[1]=Math.min(a[1],p[1]-L.half-1);a[2]=Math.max(a[2],p[0]+L.half+1);a[3]=Math.max(a[3],p[1]+L.half+1)}return a});
 const found=QS.map(()=>[]);const v3=new T.Vector3(),pa=new T.Vector3(),pb=new T.Vector3(),pc=new T.Vector3();
 grp.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;const pos=o.geometry.attributes.position;if(!pos)return;const col=o.geometry.attributes.color;const idx=o.geometry.index;const nt=idx?idx.count/3:pos.count/3;const M=o.matrixWorld;
  for(let t=0;t<nt;t++){const i0=idx?idx.getX(t*3):t*3,i1=idx?idx.getX(t*3+1):t*3+1,i2=idx?idx.getX(t*3+2):t*3+2;pa.fromBufferAttribute(pos,i0).applyMatrix4(M);pb.fromBufferAttribute(pos,i1).applyMatrix4(M);pc.fromBufferAttribute(pos,i2).applyMatrix4(M);
   const x0=Math.min(pa.x,pb.x,pc.x),x1=Math.max(pa.x,pb.x,pc.x),z0=Math.min(pa.z,pb.z,pc.z),z1=Math.max(pa.z,pb.z,pc.z);
   for(let q=0;q<QS.length;q++){const b=bbs[q];if(x1<b[0]||x0>b[2]||z1<b[1]||z0>b[3])continue;const {L,Q}=QS[q];
    const e=Math.max(pa.distanceTo(pb),pb.distanceTo(pc),pc.distanceTo(pa));const m=Math.min(120,Math.max(1,Math.ceil(e/STEP)));
    for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,w=j/m,k=1-u-w;const x=pa.x*k+pb.x*u+pc.x*w,y=pa.y*k+pb.y*u+pc.y*w,z=pa.z*k+pb.z*u+pc.z*w;
     const h=hit(Q,x,y,z,L.half);if(!h)continue;const surf=y-h.h;if(Math.abs(y)<=.05&&surf<0)continue;/* 판이 바닥보다 낮은 곳(층 바닥 판 밑으로 들어간 끝): 바닥 면·바닥 칠 자체는 막힘 아님 */if(h.ext&&Math.abs(h.v)>L.half-.2)continue;/* 끝 너머(층 바닥) — 벽에 붙은 판(4.5 cm 출구 벽 표지)은 차로 막힘 아님 */if(L.gate&&Math.abs(x-L.gate[0])<.3&&h.h>.8&&h.h<1.1)continue;/* 직원 램프 카드 차단기 팔(열리는 문) */if(surf>F.h-.35-H1)continue;/* 머리 위 2.3 m가 이 층 천장(그림 위 끝) 안에 드는 판만 — 그 위는 위층 그림(층 높이 밖 잘린 단면 제외) */if(h.h<=H0||h.h>=H1-.005)continue;
     found[q].push({y:+y.toFixed(2),x:+x.toFixed(2),z:+z.toFixed(2),h:+h.h.toFixed(2),s:+h.s.toFixed(1),v:+h.v.toFixed(2),c:col?hex({r:col.getX(i0),g:col.getY(i0),b:col.getZ(i0)}):(o.material&&o.material.color?'#'+o.material.color.getHexString():''),m:o.name||''});break}}}});
 for(let q=0;q<QS.length;q++){const {L,Q}=QS[q];const P=found[q];/* 1 m 칸으로 덩어리 */const cl={};for(const p of P){const k=Math.round(p.s)+':'+Math.round(p.v);(cl[k]=cl[k]||[]).push(p)}
  const groups=[];const keys=Object.keys(cl);const used=new Set();for(const k of keys){if(used.has(k))continue;const st=[k];used.add(k);const mem=[];while(st.length){const c=st.pop();mem.push(...cl[c]);const [a,b]=c.split(':').map(Number);for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const k2=(a+da)+':'+(b+db);if(cl[k2]&&!used.has(k2)){used.add(k2);st.push(k2)}}}
   const vs=mem.map(p=>p.v);const xs=mem.map(p=>p.x),zs=mem.map(p=>p.z),hs=mem.map(p=>p.h),ss=mem.map(p=>p.s);const cc={};for(const p of mem)cc[p.c]=(cc[p.c]||0)+1;
   groups.push({ys:[Math.min(...mem.map(p=>p.y)),Math.max(...mem.map(p=>p.y))],x:[Math.min(...xs),Math.max(...xs)],z:[Math.min(...zs),Math.max(...zs)],h:[Math.min(...hs),Math.max(...hs)],s:[Math.min(...ss),Math.max(...ss)],v:[Math.min(...vs),Math.max(...vs)],n:mem.length,col:Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,2).map(e=>e[0])})}
  res.push({n,id:L.id,way:L.way,ends:Q.ends,L:+Q.L.toFixed(1),ok:!groups.length,groups})}
 return res}
const names=only.length?only:J.floors.map(f=>f.name).filter(n=>/^B\d$/.test(n));const all=[];
for(const n of names){const r=checkFloor(n);if(r)all.push(...r)}
if(json){console.log(JSON.stringify({ok:all.every(r=>r.ok),rows:all}));process.exit(0)}
for(const r of all){console.log(`${r.ok?'O':'X'} ${r.n} ${r.id}(${r.way}) 길이 ${r.L} m · 이 층 끝 ${r.ends.join('·')||'-'} — ${r.ok?'막힘 0':r.groups.length+'곳'}`);for(const g of r.groups)console.log(`    s ${g.s[0]}~${g.s[1]} · X ${g.x[0]}~${g.x[1]} · Z ${g.z[0]}~${g.z[1]} · 옆 ${g.v[0]}~${g.v[1]} · 판 위 ${g.h[0]}~${g.h[1]} m · 색 ${g.col.join(',')} · 점 ${g.n}`)}
process.exit(all.every(r=>r.ok)?0:1)
