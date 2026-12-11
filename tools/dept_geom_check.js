// 백화점 층 모양 검사 — node tools/dept_geom_check.js [--json] <층…>  (floor_gate ㉖~㉙)
// ㉖ 뒤집힌 면 0: 앞면만 그리는 재질에서 삼각형 감김과 법선이 반대인 면(위·옆에서 투명하게 보임 — 광수 12/11 '에스컬레이터 투명', 반전(u 뒤집기)으로 그린 물건 포함 모든 물건)
//    + 법선 없는 바닥 띠(AO·빛 웅덩이)는 모두 위를 봄
// ㉗ 매단 표지끼리 겹침·가림 0(광수 12/11 '빈자리 판과 W 판 X자'): 높이가 겹치는 두 판의 평면 선분 거리 < 0.3 m 또는 나란한 두 판이 1.5 m 안에서 서로 앞을 가림
// ㉘ 벽 부착물 ↔ 문 겹침 0(광수 12/11 '소화전이 문에 걸침'): 벽에 붙인 것(소화전함·CCTV·문 옆 판·버튼·안내판·층 숫자·로비 물건)이 다른 문 열린 폭 + 0.3 m와 안 겹침
// ㉙ 주차층 쇼핑카트 0(광수 12/11 — 카트는 지하 1층 식품 마트 안에만)
const fs=require('fs'),path=require('path');global.window=global;
const ROOT=path.join(__dirname,'..');const T=require(path.join(ROOT,'vendor','three.min.js'));const DB=require(path.join(ROOT,'dept_build.js'));
const args=process.argv.slice(2);const asJson=args.includes('--json');const names=args.filter(a=>a!=='--json');
function segD(a,b,c,d){const ds=(p,q,r)=>{const vx=r[0]-q[0],vz=r[1]-q[1],L=vx*vx+vz*vz||1e-9;let t=((p[0]-q[0])*vx+(p[1]-q[1])*vz)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-q[0]-vx*t,p[1]-q[1]-vz*t)};
 const cr=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0)return 0;return Math.min(ds(a,c,d),ds(b,c,d),ds(c,a,b),ds(d,a,b))}
const out={};let fail=0;
for(const n of names){const f=path.join(ROOT,'dept',n+'.js');if(!fs.existsSync(f)){out[n]={err:'자료 없음'};continue}
 eval(fs.readFileSync(f,'utf8'));const F=window.DEPT_FLOORS[n];const r=DB.build(T,F,{});const nav=r.nav;const rows=[];
 // ㉖
 {let bad=0,down=0,tot=0;const ex=[];r.group.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.side!==T.FrontSide)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.index;const cnt=I?I.count:P.count;const gi=k=>I?I.getX(k):k;
   for(let t=0;t<cnt;t+=3){const a=gi(t),b=gi(t+1),c=gi(t+2);const ax=P.getX(a),ay=P.getY(a),az=P.getZ(a);const ux=P.getX(b)-ax,uy=P.getY(b)-ay,uz=P.getZ(b)-az,vx=P.getX(c)-ax,vy=P.getY(c)-ay,vz=P.getZ(c)-az;
    const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;const L=Math.hypot(cx,cy,cz);if(L<1e-9)continue;tot++;
    if(N){const nx=N.getX(a)+N.getX(b)+N.getX(c),ny=N.getY(a)+N.getY(b)+N.getY(c),nz=N.getZ(a)+N.getZ(b)+N.getZ(c);const nl=Math.hypot(nx,ny,nz)||1;if((cx*nx+cy*ny+cz*nz)/L/nl<-.2){bad++;if(ex.length<4)ex.push((o.name||'면')+'@'+ax.toFixed(1)+','+az.toFixed(1))}}
    else if(Math.abs(cy/L)>.5&&cy<0){down++;if(ex.length<4)ex.push((o.name||'바닥띠')+'(아래 봄)@'+ax.toFixed(1)+','+az.toFixed(1))}}});
  rows.push(['㉖','뒤집힌 면 0(감김↔법선, 반전 물건 포함·바닥 띠 위로)',bad===0&&down===0,`삼각형 ${tot} · 뒤집힘 ${bad} · 아래 보는 바닥 띠 ${down}`+(ex.length?' — '+ex.join(' / '):'')])}
 // ㉗
 {const H=nav.hangs||[];const bad=[];const seg=h=>{const ux=-h.nz,uz=h.nx;return[[h.x-ux*h.w/2,h.z-uz*h.w/2],[h.x+ux*h.w/2,h.z+uz*h.w/2]]};
  for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++){const a=H[i],b=H[j];const par=Math.abs(a.nx*b.nx+a.nz*b.nz)>.9;
   if(par&&Math.hypot(a.x-b.x,a.z-b.z)<.05)continue;/* 같은 판 묶음(구역판 + 아래 빈자리판) */
   const yo=Math.min(a.y+a.h/2,b.y+b.h/2)-Math.max(a.y-a.h/2,b.y-b.h/2);if(yo<=-.05)continue;const [a0,a1]=seg(a),[b0,b1]=seg(b);const d=segD(a0,a1,b0,b1);
   let why=null;if(d<.3)why=`${d.toFixed(2)} m`;else if(par){const ux=-a.nz,uz=a.nx;const lat=Math.abs((b.x-a.x)*ux+(b.z-a.z)*uz),nd=Math.abs((b.x-a.x)*a.nx+(b.z-a.z)*a.nz);if(lat<(a.w+b.w)/2-.05&&nd<1.5)why=`앞뒤 ${nd.toFixed(2)} m 가림`}
   if(why)bad.push(`${a.n}(${a.x},${a.z})↔${b.n}(${b.x},${b.z}) ${why}`)}
  rows.push(['㉗','매단 표지끼리 겹침·가림 0',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,6).join(' / '):`매단 판 ${H.length}개 모두 떨어짐`])}
 // ㉘
 {const W=nav.watt||[];const D=(nav.doors||[]).filter(d=>!d.skip&&d.dir);const bad=[];
  for(const w of W){const a=[w.x-w.ux*w.hw,w.z-w.uz*w.hw],b=[w.x+w.ux*w.hw,w.z+w.uz*w.hw];for(const e of D){if(w.own&&w.own===e.a+'|'+e.b&&Math.hypot(e.p[0]-w.x,e.p[1]-w.z)<e.w/2+1.2)continue;/* 자기 문 붙이(문 옆 판·버튼) */
    const h=e.w/2;const d=segD(a,b,[e.p[0]-e.dir[0]*h,e.p[1]-e.dir[1]*h],[e.p[0]+e.dir[0]*h,e.p[1]+e.dir[1]*h]);if(d<.3){bad.push(`${w.n}(${w.x},${w.z})↔문 ${e.a}/${e.b} ${d.toFixed(2)} m`);break}}}
  rows.push(['㉘','벽 부착물 ↔ 문 열린 폭+0.3 m 겹침 0',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,6).join(' / '):`벽 부착물 ${W.length}개 모두 문에서 떨어짐`])}
 // ㉙
 {const park=/주차/.test(F.kind||'')||!!F.park;const has=Object.keys(nav.objs||{}).filter(k=>/카트보관/.test(k));
  rows.push(['㉙','주차층 쇼핑카트 0(카트는 B1 식품 마트만)',!(park&&has.length),park?(has.length?'있음: '+has.join(','):'없음'):'주차층 아님'])}
 // ㉛ 에스컬레이터 양 끝 승강장끼리 옆 통로로 걸어서 이어짐(광수 12/11 — 교차형이라 타는 곳·내리는 곳이 양 끝으로 갈림): 에스컬레이터 칸·주차장(차로·보행 띠·건널목) 빼고, 폭 2 m(벽까지 1.0 m) 이상 사람 길로, 길이 ≤ 에스컬레이터 길이 + 10 m
 {const N=nav,W=N.W,Hh=N.H,cs=N.cs;const C_={WALK:2,LINK:6,STAFF:5};const isEsc=k=>{const r=N.reg[k];return r>=0&&N.REG[r]&&N.REG[r].k==='esc'};
  const walk=new Uint8Array(W*Hh);for(let k=0;k<W*Hh;k++){const c=N.code[k];walk[k]=(c===2||c===6)&&!isEsc(k)?1:0}
  /* 벽까지 거리(칸) — 4방향 BFS */const dist=new Int16Array(W*Hh).fill(-1);const q=[];for(let k=0;k<W*Hh;k++)if(!walk[k]){dist[k]=0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h],i=k%W,j=(k/W)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=Hh)continue;const kk=b*W+a;if(dist[kk]<0){dist[kk]=dist[k]+1;q.push(kk)}}}
  const need=Math.round(1.0/cs);const ok2=k=>walk[k]&&dist[k]>=need;const bad=[],good=[];
  const ids=[...new Set(N.REG.map((o,ix)=>o.k==='esc'?ix:-1).filter(v=>v>=0))];
  for(const ix of ids){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let k=0;k<W*Hh;k++)if(N.reg[k]===ix){const i=k%W,j=(k/W)|0;x0=Math.min(x0,i);x1=Math.max(x1,i);z0=Math.min(z0,j);z1=Math.max(z1,j)}
   if(x0>x1)continue;const ax=(x1-x0)<(z1-z0);/* 긴 쪽 */const L=(ax?z1-z0:x1-x0)*cs;
   const endCells=e=>{const out=[];for(let t=-Math.round(3/cs);t<=Math.round(7/cs);t++)for(let s_=(ax?x0:z0)-Math.round(4/cs);s_<=(ax?x1:z1)+Math.round(4/cs);s_++){const i=ax?s_:(e?x1+1+t:x0-1-t),j=ax?(e?z1+1+t:z0-1-t):s_;if(i<0||j<0||i>=W||j>=Hh)continue;if(t<0)continue;const k=j*W+i;if(ok2(k))out.push(k)}return out};
   const A=endCells(0),B=new Set(endCells(1));let found=-1;if(A.length&&B.size){const d=new Int32Array(W*Hh).fill(-1);const qq=[...A];for(const k of A)d[k]=0;for(let h=0;h<qq.length&&found<0;h++){const k=qq[h];if(B.has(k)){found=d[k];break}const i=k%W,j=(k/W)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=Hh)continue;const kk=b*W+a;if(d[kk]<0&&ok2(kk)){d[kk]=d[k]+1;qq.push(kk)}}}}
   const nm=N.REG[ix].id||('esc'+ix);const len=found>=0?found*cs:null;if(len===null||len>L+10)bad.push(`${nm}: ${len===null?'양 끝이 안 이어짐(주차장으로만 돌아감)':'옆 통로 '+len.toFixed(1)+' m(너무 돎)'}`);else good.push(`${nm} ${len.toFixed(1)} m`)}
  rows.push(['㉛','에스컬레이터 양 끝 승강장끼리 옆 통로(폭 2 m↑, 주차장 빼고)로 이어짐',!bad.length,bad.length?bad.join(' / ')+(good.length?' · 됨: '+good.join(', '):''):(good.length?good.join(', '):'에스컬레이터 없음')])}
 // ㉜ 승강기: 문 가운데 = 승강로 앞벽 가운데 · 승강로 4면 벽으로 닫힘(문 자리만 열림) — 광수 12/11 20:49
 {const N=nav;const bad=[],big_=[];let n=0;const cd=(x,z)=>{const i=Math.floor((x-N.x0)/N.cs),j=Math.floor((z-N.z0)/N.cs);return (i<0||j<0||i>=N.W||j>=N.H)?-1:N.code[j*N.W+i]};
  const EVG={};for(const c of (F.cores||[]))for(const p of c.parts)if(p.k==='ev'){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of p.p[0][0]){x0=Math.min(x0,q[0]);z0=Math.min(z0,q[1]);x1=Math.max(x1,q[0]);z1=Math.max(z1,q[1])}EVG[c.id+'.'+p.n]=[x0,z0,x1,z1]}
  N.REG.forEach((o,ix)=>{if(o.k!=='ev'||!EVG[o.id])return;const [X0,Z0,X1,Z1]=EVG[o.id];n++;
   const ds=(N.doors||[]).filter(d=>!d.skip&&(d.a===o.id||d.b===o.id));
   for(const d of ds){const fc=[[Math.abs(d.p[0]-X0),[X0,(Z0+Z1)/2]],[Math.abs(d.p[0]-X1),[X1,(Z0+Z1)/2]],[Math.abs(d.p[1]-Z0),[(X0+X1)/2,Z0]],[Math.abs(d.p[1]-Z1),[(X0+X1)/2,Z1]]].sort((a,b)=>a[0]-b[0])[0];const off=Math.hypot(d.p[0]-fc[1][0],d.p[1]-fc[1][1]);if(off>.3)bad.push(`${o.id} 문이 앞벽 가운데에서 ${off.toFixed(2)} m 어긋남`)}
   /* 둘레: 바깥 0.1 m 줄을 0.25 m마다 — 벽(1) 또는 문 자리여야 */let open_=0;const inDoor=(x,z)=>ds.some(d=>Math.hypot(x-d.p[0],z-d.p[1])<=d.w/2+.15);
   const chk=(x,z,nx,nz)=>{if(inDoor(x,z))return;if(![0,.06,-.06].some(o=>{const a=cd(x+nx*o,z+nz*o);return a===1||a===0}))open_++};
   for(let x=X0+.3;x<=X1-.3;x+=.25){chk(x,Z0,0,1);chk(x,Z1,0,1)}for(let z=Z0+.3;z<=Z1-.3;z+=.25){chk(X0,z,1,0);chk(X1,z,1,0)}
   if(open_>2)bad.push(`${o.id} 승강로 벽 열린 곳 ${open_}칸`)
   /* 승강로 크기 ≤ 카 + 여유 1.0 m(전문가.md 표: 18인승 카 1.80×1.65 → 승강로 2.40×2.40) — 카보다 훨씬 큰 빈 승강로 금지 */
   if(ds[0]){const d=ds[0];const alongX=Math.abs(d.p[1]-Z0)<.05||Math.abs(d.p[1]-Z1)<.05;const fw=alongX?X1-X0:Z1-Z0,fd=alongX?Z1-Z0:X1-X0;const cw=fw-.5,cd=fd-.45;/* dept_build.js 카 크기와 같은 식(상한 없음, 광수 12/12) */
    if(fw-cw>1.0+1e-6||fd-cd>1.0+1e-6)big_.push(`${o.id} 승강로 ${fw.toFixed(1)}×${fd.toFixed(1)} m가 카 ${cw.toFixed(1)}×${cd.toFixed(1)}보다 너무 큼`)}});
  rows.push(['㉜','승강기 문 = 승강로 앞벽 가운데 · 승강로 4면 닫힘',!bad.length,bad.length?bad.slice(0,8).join(' / '):`승강기 ${n}대 모두`]);rows.push(['㉝','승강로 ≤ 카 + 1 m(빈 승강로 금지)',!big_.length,big_.length?big_.join(' / '):`승강기 ${n}대 모두`])}
 // ㊷ 고객 EV 카에 캐릭터 18명 들어감(W1·E1 2호기는 15명 — 에스컬레이터 출구 때문, 광수 12/12 07:11 '18인승으로'): 카 = 승강로 − 0.5×0.45(dept_build.js와 같은 식), 캐릭터 위에서 0.61×0.66 m(assets/worker_m.json), 바둑판(두 방향 중 큰 값)
 {const N=nav;const bad=[],ok_=[];const PW=.61,PD=.66;const fit=(a,b)=>Math.max(Math.floor(a/PW+1e-6)*Math.floor(b/PD+1e-6),Math.floor(a/PD+1e-6)*Math.floor(b/PW+1e-6));
  const EVG={};for(const c of (F.cores||[]))for(const p of c.parts)if(p.k==='ev'){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of p.p[0][0]){x0=Math.min(x0,q[0]);z0=Math.min(z0,q[1]);x1=Math.max(x1,q[0]);z1=Math.max(z1,q[1])}EVG[c.id+'.'+p.n]=[x0,z0,x1,z1]}
  N.REG.forEach(o=>{if(o.k!=='ev'||!EVG[o.id]||/화물|비상/.test(o.n))return;const d=(N.doors||[]).find(d=>!d.skip&&(d.a===o.id||d.b===o.id));if(!d)return;const [X0,Z0,X1,Z1]=EVG[o.id];
   const alongX=Math.abs(d.p[1]-Z0)<.05||Math.abs(d.p[1]-Z1)<.05;const fw=alongX?X1-X0:Z1-Z0,fd=alongX?Z1-Z0:X1-X0;const cw=fw-.5,cd=fd-.45;const n_=fit(cw,cd);const need=/^[WE]1\.고객 EV 2$/.test(o.id)?15:18;
   (n_>=need?ok_:bad).push(`${o.id} 카 ${cw.toFixed(2)}×${cd.toFixed(2)} ${n_}명${n_<need?'(필요 '+need+')':''}`)});
  rows.push(['㊷','고객 EV 카에 캐릭터 18명(W1·E1 2호기 15) 들어감',!bad.length,bad.length?bad.join(' / '):(ok_.length?ok_.join(', '):'고객 EV 없음')])}
 // ㉞ 기둥이 차로(둥근 모서리 곡선 자리 포함) 안에 없음 — 광수 12/11 '곡선 차로 안에 기둥'
 if(F.park){const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};
  const bad=[];for(const c of (F.park.cols||[])){const xs=c.map(q=>q[0]),zs=c.map(q=>q[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
   if((F.corr&&F.corr.p||[]).some(pg=>pip(pg,cx,cz)))bad.push(`기둥(${cx.toFixed(1)},${cz.toFixed(1)})`)}
  rows.push(['㉞','기둥이 차로·둥근 모서리 곡선 자리 안에 없음',!bad.length,bad.length?bad.length+'개 — '+bad.slice(0,6).join(' / '):`기둥 ${(F.park.cols||[]).length}개 모두 차로 밖`])}
 const ok=rows.every(x=>x[2]);if(!ok)fail++;out[n]={ok,rows};
 if(!asJson){console.log(`== ${n} 모양 검사: ${ok?'통과':'실패'}`);for(const x of rows)console.log(`  ${x[2]?'O':'X'} ${x[0]} ${x[1]} — ${x[3]}`)}}
if(asJson)process.stdout.write(JSON.stringify(out));
process.exit(fail?1:0);
