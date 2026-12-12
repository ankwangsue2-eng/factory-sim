// 조사용: 빠진 건널목(띠 줄이 차로 건너 맞은편 띠에 닿는데 건널목 없음)마다 왜 안 놓였는지 + 새 규칙(같은 차로·같은 방향·옆 간격 ≤ G m면 넓혀 합침)으로 몇 개 새로 놓일지
const fs=require('fs'),path=require('path');global.window=global;
const REPO=process.argv[2],n=process.argv[3],G=+(process.argv[4]||3);
const T=require(path.join(REPO,'vendor','three.min.js'));const DB=require(path.join(REPO,'dept_build.js'));
eval(fs.readFileSync(path.join(REPO,'dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const nav=r.nav;const {W,H,code,x0,z0,cs}=nav;
const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:code[j*W+i]};
const XW=nav.xw;const inXW=(px,pz)=>XW.some(q=>{const a=(px-q.x)*q.ux+(pz-q.z)*q.uz,b=(px-q.x)*-q.uz+(pz-q.z)*q.ux;return Math.abs(a)<=q.L/2+.05&&Math.abs(b)<=q.W/2+.05});
let unmarked=0;for(const q of XW){const i=Math.floor((q.x-x0)/cs),j=Math.floor((q.z-z0)/cs);if(code[j*W+i]!==8)unmarked++}console.log(n,'격자에 안 찍힌 건널목',unmarked,'/',XW.length);const miss=[];
for(const e of nav.bandEnds){const [ex,ez,dx,dz,ramp]=e;if(ramp)continue;let t=.1,lane=0,xw=0,to=null;
 for(;t<14;t+=.25){const c=at(ex+dx*t,ez+dz*t);if(c===8||inXW(ex+dx*t,ez+dz*t)){xw=1;break}if(c===3){lane+=.25;continue}if(c===7&&lane===0)continue;if((c===7||c===2||c===6)&&lane>0){to=[ex+dx*t,ez+dz*t];break}if(lane>0||c!==7)break}
 if(!xw&&to&&lane>=2)miss.push({ex,ez,dx,dz,lane,to})}
// 짝(같은 건널 자리) 묶기
const pairs=[];for(const m of miss){const c=[(m.ex+m.to[0])/2,(m.ez+m.to[1])/2];if(pairs.some(p=>Math.hypot(p.c[0]-c[0],p.c[1]-c[1])<3))continue;pairs.push({c,m})}
const rows=[];let need=0,merge=0;
for(const p of pairs){const {m}=p;const near=XW.map(q=>({q,d:Math.hypot(q.x-m.ex,q.z-m.ez)})).sort((a,b)=>a.d-b.d)[0];
 // 새 규칙: 같은 방향(나란) + 건너는 줄 위치가 같은 차로(가운데 축 거리 < 차로 길이) + 옆 간격(가장자리끼리) ≤ G
 const par=XW.filter(q=>Math.abs(q.ux*m.dx+q.uz*m.dz)>.9);let best=null;
 for(const q of par){const nx=-q.uz,nz=q.ux;const along=Math.abs((p.c[0]-q.x)*q.ux+(p.c[1]-q.z)*q.uz);const lat=Math.abs((p.c[0]-q.x)*nx+(p.c[1]-q.z)*nz);const gap=lat-q.W/2-.9;if(along<2&&(!best||gap<best.gap))best={q,gap}}
 const act=best&&best.gap<=G?'옆 건널목 넓혀 합침':'새 건널목';if(act==='새 건널목')need++;else merge++;p.act=act;
 rows.push(`(${p.c[0].toFixed(1)},${p.c[1].toFixed(1)}) ${Math.abs(m.dx)>.5?'동서로 건넘':'남북으로 건넘'} 차로 ${m.lane} m · 가장 가까운 건널목 ${near?near.d.toFixed(1)+' m('+near.q.why+(Math.abs(near.q.ux*m.dx+near.q.uz*m.dz)>.9?', 같은 방향':', 직각 방향')+')':'없음'} → ${act}${best?' (나란 건널목 옆 간격 '+best.gap.toFixed(1)+' m)':''}`)}
console.log(`${n}: 띠 끝 빠짐 ${miss.length}개 = 건널 자리 ${pairs.length}곳 · 지금 건널목 ${XW.length}개 · 새 규칙(옆 ${G} m) → 새로 ${need} · 합침 ${merge}`);
console.log(rows.map(s=>'  '+s).join('\n'));
fs.writeFileSync(path.join(__dirname,n+'_why.json'),JSON.stringify({pairs:pairs.map(p=>({act:p.act,c:p.c,dx:p.m.dx,dz:p.m.dz,lane:p.m.lane,ex:p.m.ex,ez:p.m.ez,to:p.m.to})),xw:XW,need,merge}));
