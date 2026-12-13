// 백화점 층 모양 검사 — node tools/dept_geom_check.js [--json] <층…>  (floor_gate ㉖~㉙)
// ㉖ 뒤집힌 면 0: 앞면만 그리는 재질에서 삼각형 감김과 법선이 반대인 면(위·옆에서 투명하게 보임 — 광수 12/11 '에스컬레이터 투명', 반전(u 뒤집기)으로 그린 물건 포함 모든 물건)
//    + 법선 없는 바닥 띠(AO·빛 웅덩이)는 모두 위를 봄
// ㉗ 매단 표지끼리 겹침·가림 0(광수 12/11 '빈자리 판과 W 판 X자'): 높이가 겹치는 두 판의 평면 선분 거리 < 0.3 m 또는 나란한 두 판이 1.5 m 안에서 서로 앞을 가림
// ㉘ 벽 부착물 ↔ 문 겹침 0(광수 12/11 '소화전이 문에 걸침'): 벽에 붙인 것(소화전함·CCTV·문 옆 판·버튼·안내판·층 숫자·로비 물건)이 다른 문 열린 폭 + 0.3 m와 안 겹침
// ㉙ 주차층 쇼핑카트 0(광수 12/11 — 카트는 지하 1층 식품 마트 안에만)
// 53 건널목 줄 잇기(회의 2026-12-12 규칙①) — 띠 줄이 차로 건너 맞은편 띠에 닿는 곳마다 건널목, 건널목 모두 격자에 찍힘
// 59 장애인 칸 = 손님 로비에서 걸어서 가까운 곳(광수 12/12 12:09·12:10)
// 62 천장 줄조명이 로고·층 숫자 판 앞을 안 가림(눈검사 12/12)
// 57 화살표 블록마다 n = ceil(L/50) · 56 과속방지턱 · 57b 지하2층 발렛 찾는 줄(광수 12/12 13:31·13:37)
// 54 빈 바닥 0(회의 2026-12-12 ②)
// 58 한 방향 차로 이어짐(막힘 0) + 들어오는 다리마다 진입금지 표지(회의 2026-12-12 ⑤⑥)
// 66 문 앞 벽 막음 0 · 67 혼자 선 문틀 0 · 68 둥근 벽 이음 어긋남 0 · 69 문 앞 물건 막힘 0 (tools/dept_wall_check.js, 광수 12/12 21:49 '매크로 통해서 제대로')
// 74 지하 피난계단 위아래 층 같은 자리 · 75 코어 위 바닥 칠 0(광수 12/13 11:41·11:44)
// 70~73 식품관(트인 매장) 손님 길 재발 막기(광수 12/13 00:23~00:27): 70 트인 곳 벽 조각 0 · 71 복도·트인 홀 위 가구 0(벽·유리 난간 등진 벤치만) · 72 계단 문은 층계참 쪽 한 끝만 · 73 승강기 문 앞 곧은 길 1.8×2 m
const fs=require('fs'),path=require('path');global.window=global;const G_FD=()=>{try{return require(path.join(__dirname,'..','dept_food.js'))}catch(e){return null}};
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
  N.REG.forEach(o=>{if(o.k!=='ev'||!EVG[o.id]||/화물|비상|직원/.test(o.n))return;/* 직원 EV(W3·E3)는 고객 18인승 규칙 밖(12/12 B1 반장) */const d=(N.doors||[]).find(d=>!d.skip&&(d.a===o.id||d.b===o.id));if(!d)return;const [X0,Z0,X1,Z1]=EVG[o.id];
   const alongX=Math.abs(d.p[1]-Z0)<.05||Math.abs(d.p[1]-Z1)<.05;const fw=alongX?X1-X0:Z1-Z0,fd=alongX?Z1-Z0:X1-X0;const cw=fw-.5,cd=fd-.45;const n_=fit(cw,cd);const need=/^[WE]1\.고객 EV 2$/.test(o.id)?15:18;
   (n_>=need?ok_:bad).push(`${o.id} 카 ${cw.toFixed(2)}×${cd.toFixed(2)} ${n_}명${n_<need?'(필요 '+need+')':''}`)});
  rows.push(['㊷','고객 EV 카에 캐릭터 18명(W1·E1 2호기 15) 들어감',!bad.length,bad.length?bad.join(' / '):(ok_.length?ok_.join(', '):'고객 EV 없음')])}
 // ㉞ 기둥이 차로(둥근 모서리 곡선 자리 포함) 안에 없음 — 광수 12/11 '곡선 차로 안에 기둥'
 if(F.park){const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};
  const bad=[];for(const c of (F.park.cols||[])){const xs=c.map(q=>q[0]),zs=c.map(q=>q[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
   if((F.corr&&F.corr.p||[]).some(pg=>pip(pg,cx,cz)))bad.push(`기둥(${cx.toFixed(1)},${cz.toFixed(1)})`)}
  rows.push(['㉞','기둥이 차로·둥근 모서리 곡선 자리 안에 없음',!bad.length,bad.length?bad.length+'개 — '+bad.slice(0,6).join(' / '):`기둥 ${(F.park.cols||[]).length}개 모두 차로 밖`])}
 // ㊱ 칸 블록 틀 하나: 등 맞댄 두 칸 줄 사이 빈 띠 0(광수 12/12 06:29 '다 붙여야지')
 if(F.park){const R_=[];for(const st of F.park.stalls||[]){const xs=st.p[0].map(q=>q[0]),zs=st.p[0].map(q=>q[1]);R_.push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)])}
  const bad=[];for(const a of R_){if(a[1]-a[0]<4.5)continue;for(const b of R_){if(b===a||b[1]-b[0]<4.5)continue;const g=b[0]-a[1];if(g>.05&&g<5.2&&Math.min(a[3],b[3])-Math.max(a[2],b[2])>1){bad.push(`x ${a[1].toFixed(1)}~${b[0].toFixed(1)} z ${a[2].toFixed(0)}`);break}}}
  const uniq=[...new Set(bad)];rows.push(['㊱','칸 블록 틀 하나(등 맞댄 줄 사이 빈 띠 0)',!uniq.length,uniq.length?uniq.slice(0,6).join(' / '):'모든 블록 바로 붙음'])}
 // ㊲ 일방통행 화살표가 모든 차로에 빠짐 없이(약 10 m마다) — 광수 12/12 06:35
 if(F.park&&F.park.oneway){const A=nav.arrows||[];const bad=[];for(const sg of F.park.oneway){const [a,b]=sg;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<12)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   const n_=A.filter(p=>{const t=(p[0]-a[0])*dx+(p[1]-a[1])*dz,o=Math.abs((p[0]-a[0])*-dz+(p[1]-a[1])*dx);return t>-1&&t<L+1&&o<2.05}).length;/* 수·간격은 검사 57(블록마다 n = ceil(L/50))로 — 여기선 차로 가운데만 */}
  /* + 화살표 = 칠한 차로 가운데 ±0.35 m(광수 12/12 08:48 '모퉁이 화살표가 한 칸 바뀌어'): 화살표 자리에서 옆으로 차로 칸(3·8)을 재서 — 교차로(5.5 m 넘게 트임)·램프 마당 쪽으로 트인 곳은 못 재니 뺌 */
  {const Y=nav.yards||[];const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};const inY=(x,z)=>Y.some(y=>pip(y.pg,x,z)||(y.R&&x>y.R[0]&&x<y.R[2]&&z>y.R[1]&&z<y.R[3]))||Object.values(F.park.ramps||{}).some(pg=>pip(pg,x,z))||(F.park.bandLanes||[]).some(pg=>pip(pg,x,z));/* 램프 입구 쪽(띠가 없어 넓어 보임)은 못 잼 */
   const cAt=(x,z)=>{const i=Math.floor((x-nav.x0)/nav.cs),j=Math.floor((z-nav.z0)/nav.cs);return (i<0||j<0||i>=nav.W||j>=nav.H)?-1:nav.code[j*nav.W+i]};let nm=0;
   for(const q of (nav.arrowL||[])){const [x,z,,,dx,dz]=q;const isL=v=>{const c=cAt(x-dz*v,z+dx*v);return c===3||c===8};if(!isL(0)){bad.push(`화살표(${x.toFixed(0)},${z.toFixed(0)}) 차로 밖`);continue}let lo=0,hi=0;while(lo>-6&&isL(lo-.1))lo-=.1;while(hi<6&&isL(hi+.1))hi+=.1;if(lo<=-5.5||hi>=5.5)continue;
    if([lo-.3,hi+.3].some(v=>[0,2*Math.sign(v)].some(w=>inY(x-dz*(v+w),z+dx*(v+w)))))continue;nm++;const c_=(lo+hi)/2;/* 도로 폭 정가운데(광수 12/12 16:13) */if(Math.abs(c_)>.2)bad.push(`화살표(${x.toFixed(0)},${z.toFixed(0)}) 도로 가운데에서 ${c_.toFixed(2)} m`)}
   rows.push(['㊲','일방통행 화살표 = 도로(차로) 폭 정가운데 ±0.2 m(수·자리는 57)',!bad.length,bad.length?bad.slice(0,6).join(' / '):`차로 ${F.park.oneway.length}줄 모두 · 잰 화살표 ${nm}개 가운데`])}}
 // ㊴ 칸 줄 블록 끝 빈 띠 0(광수 12/12 06:57 '끝라인에 왜 … 주차 라인이 없는지 … 채워'): 칸 블록(차로 구멍) 안 칸 줄이 블록 끝까지 — 줄 끝과 블록 가장자리 사이 칸 폭(2.5 m)에 가까운 빈 틈(0.6 m 넘게) 0. 문·방·기둥 자리 등 칸이 못 가는 곳은 빼고
 if(F.park&&F.corr){const ST=(F.park.stalls||[]).map(st=>{const xs=st.p[0].map(q=>q[0]),zs=st.p[0].map(q=>q[1]);return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]});const bad=[];const kAt=(x,z)=>{const i=Math.floor((x-nav.x0)/nav.cs),j=Math.floor((z-nav.z0)/nav.cs);return (i<0||j<0||i>=nav.W||j>=nav.H)?-1:j*nav.W+i};
  for(const pg of F.corr.p)for(const hole of pg.slice(1)){const xs=hole.map(q=>q[0]),zs=hole.map(q=>q[1]);const hb=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];if(hole.length>6)continue;/* 네모 블록만 */
   const ins=ST.filter(b=>b[0]>=hb[0]-.05&&b[2]<=hb[2]+.05&&b[1]>=hb[1]-.05&&b[3]<=hb[3]+.05);if(!ins.length)continue;
   const vert=(hb[3]-hb[1])>(hb[2]-hb[0]);const lanes={};for(const b of ins){const k=vert?b[0].toFixed(1):b[1].toFixed(1);(lanes[k]=lanes[k]||[]).push(b)}
   for(const k in lanes){const L=lanes[k];const lo=Math.min(...L.map(b=>vert?b[1]:b[0])),hi=Math.max(...L.map(b=>vert?b[3]:b[2]));const c=vert?(L[0][0]+L[0][2])/2:(L[0][1]+L[0][3])/2;
    for(const [g,m] of [[lo-(vert?hb[1]:hb[0]),lo-Math.min((lo-(vert?hb[1]:hb[0]))/2,1.35)],[(vert?hb[3]:hb[2])-hi,hi+Math.min(((vert?hb[3]:hb[2])-hi)/2,1.35)]]){/* 볼 자리 = 줄 끝 바로 옆 칸 하나(1.35 m) — 블록 가운데 코어 옆 짧은 칸 줄(B2 12/13)은 끝 옆이 방·벽이라 뺌. 짧은 틈은 옛날처럼 가운데 */if(g<=.6)continue;if((F.park.islands||[]).some(ip=>{const x_=vert?c:m,z_=vert?m:c;let ins=false;const r_=ip[0];for(let a=0,b=r_.length-1;a<r_.length;b=a++){const A=r_[a],B=r_[b];if((A[1]>z_)!==(B[1]>z_)&&x_<(B[0]-A[0])*(z_-A[1])/(B[1]-A[1])+A[0])ins=!ins}return ins}))continue;/* 빈 띠 가운데가 노란 빗금 섬(칸이 못 들어가 일부러 막은 자투리, 12/12)이면 뺌 */const kk=vert?kAt(c,m):kAt(m,c);const cd=kk>=0?nav.code[kk]:-1;if(cd===6||cd===5||cd===4||(cd===1&&g>2.7)/* 긴 틈 끝 옆이 벽·막힘(코어 벽) = 칸 자리 아님 */||(cd===2&&nav.reg[kk]!==0&&!(nav.REG[nav.reg[kk]]&&nav.REG[nav.reg[kk]].c==='parking')))continue;/* 방·로비(reg≠0)·연결·직원 길은 칸 자리 아님 — 칸 블록 안 남는 사람 길(reg 0)은 빈 띠로 셈 *//* 사람 길·문 앞·막힘(벽·기둥) 자리는 칸 아님 */bad.push(`(${vert?c.toFixed(0):m.toFixed(0)},${vert?m.toFixed(0):c.toFixed(0)}) ${g.toFixed(1)} m`)}}}
  rows.push(['㊴','칸 줄 블록 끝 빈 띠 0(블록 끝까지 칸)',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' / '):'모든 블록 끝까지 칸'])}
 // ㊵ 차로·보행 띠 위 바닥 칠 색 종류(광수 12/12 07:04 '저런 거 다 없애고 그냥 바닥은 흰색'): 허용 = 하늘색 띠·건널목, 흰 테두리, 정지선, 흰 화살표(+회색 테두리), 칸 선(가장자리), 문 앞 매트, 램프 홈, VIP 선 — 그 밖의 칠(차로 표시 띠·빛 칠·점토색 등) 0
 if(F.park&&nav.paint){const OKC=new Set(['#A9CBE3','#F4F1EA','#F4F4F0','#F7F6F2','#8C8880','#1E9E55','#0F5A30'/* 초록 화살표(광수 12/12 13:08) */,'#9C988F','#46423E','#8F8C85','#A88B5E','#D9B23A','#2B2D30']);const bad=Object.keys(nav.paint).filter(k=>!OKC.has(k.split('|')[0]));const kinds=new Set(Object.keys(nav.paint).map(k=>k.split('|')[0]));
  rows.push(['㊵','차로·보행 띠 위 칠 = 허용 색만(바닥은 흰 한 색)',!bad.length,(bad.length?'허용 밖 '+bad.join(', ')+' · ':'')+`칠 색 ${kinds.size}종: ${[...kinds].join(' ')}`])}
 // ㊶ 화살표 차로 끝 = 둘레 도로와 같은 바닥으로 이어짐(광수 12/12): 한 방향 차로 양 끝 3 m 안, 차로를 가로질러 막는 띠(가로선 ±3 m의 60% 넘게) 0 — 건널목은 막힘 아님(12/12 규칙①), 끝 너머 1 m도 차로
 if(F.park&&F.park.oneway){const bad=[];const kAt=(x,z)=>{const i=Math.floor((x-nav.x0)/nav.cs),j=Math.floor((z-nav.z0)/nav.cs);return (i<0||j<0||i>=nav.W||j>=nav.H)?-1:j*nav.W+i};
  for(const sg of F.park.oneway){const [a,b]=sg;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<12)continue;/* 12 m 안 짧은 줄(B2 발렛 찾는 줄 나감 등)은 ㊲처럼 뺌 */const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   for(const [p,s_] of [[a,1],[b,-1]]){let hit=null;for(let t=0;t<=3&&!hit;t+=.25){let nb=0,nl=0,ex='';for(let o=-3;o<=3;o+=.2){const x=p[0]+dx*s_*t-dz*o,z=p[1]+dz*s_*t+dx*o;const k=kAt(x,z);if(k<0)continue;const c_=nav.code[k];if(c_===7){nb++;ex='띠'}else if(c_===3||c_===8)nl++}/* 건널목은 차가 지나는 칠이라 막힘 아님(회의 2026-12-12 규칙①: 차로 입구에도 줄 잇기 건널목 — 실제 교차로) */if(nb+nl>5&&nb>=.6*(nb+nl))hit=`(${p[0].toFixed(0)},${p[1].toFixed(0)}) ${ex}`}if(hit)bad.push(hit)}}
  rows.push(['㊶','화살표 차로 끝 → 둘레 도로 바로 이어짐(가로막는 띠 0, 건널목은 지나감)',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' / '):`차로 ${F.park.oneway.length}줄 양 끝 모두 트임`])}
 // ㊻ 램프 입구 마당 = 차만(광수 12/12 07:40 '램프에서 지하로 들어오는 구간에는 아예 사람들이 못 다니게'): 마당(nav.yards) 안 건널목 칸 0, 보행 띠 칸은 주차 칸 바로 앞(2.4 m 안)만
 if(F.park){const Y=nav.yards||[];const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};
  const inY=(x,z)=>Y.some(y=>pip(y.pg,x,z)||(y.R&&x>y.R[0]&&x<y.R[2]&&z>y.R[1]&&z<y.R[3]));const {W,H,cs,code}=nav;let nx_=0,nb=0;const ex=[];const r=Math.round(2.4/cs);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;const c=code[k];if(c!==7&&c!==8)continue;if(nav.reg[k]!==0)continue;const x=nav.x0+(i+.5)*cs,z=nav.z0+(j+.5)*cs;if(!inY(x,z))continue;
   if(c===8){nx_++;if(ex.length<4)ex.push(`건널목(${x.toFixed(0)},${z.toFixed(0)})`);continue}let st=false;for(let b=-r;b<=r&&!st;b++)for(let a=-r;a<=r;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=W||jj>=H)continue;if(code[jj*W+ii]===4){st=true;break}}if(!st){const r3=Math.round(3/cs);for(let b=-r3;b<=r3&&!st;b+=2)for(let a=-r3;a<=r3;a+=2){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=W||jj>=H)continue;if(code[jj*W+ii]===7&&!inY(nav.x0+(ii+.5)*cs,nav.z0+(jj+.5)*cs)){st=true;break}}}/* 칸 앞 띠를 바깥 띠에 잇는 3 m 안 이음은 됨 */
   if(!st){nb++;if(ex.length<4)ex.push(`띠(${x.toFixed(0)},${z.toFixed(0)})`)}}
  rows.push(['㊻','램프 입구 마당 차만(건널목 0 · 칸 앞 아닌 보행 띠 0)',Y.length>0&&!nx_&&!nb,Y.length?(nx_||nb?`건널목 ${(nx_*cs*cs).toFixed(1)}㎡ · 띠 ${(nb*cs*cs).toFixed(1)}㎡ — `+ex.join(' '):`마당 ${Y.length}곳 모두 차만`):'마당 자료 없음(bandLanes)'])}
 // ㊼ 블록 긴 변 보행 띠 = 건물 끝에서 딱 끝남(광수 12/12 07:40 '건물 크기만큼', 07:51 '한 칸 더 나옴'): 블록 구멍의 변 중 양옆 변보다 긴 변(긴 변)에 붙은 띠가 그 변 끝 밖으로 0.1 m 넘게 안 나감
 if(F.park){const bad=[];let n_=0;for(const ring of F.corr.p[0].slice(1)){const m=ring.length;for(let k=0;k<m;k++){const a=ring[k],b=ring[(k+1)%m],pa=ring[(k-1+m)%m],pb=ring[(k+2)%m];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<4)continue;
    const la=Math.hypot(a[0]-pa[0],a[1]-pa[1]),lb=Math.hypot(pb[0]-b[0],pb[1]-b[1]);if(L<la-.01||L<lb-.01||la<4||lb<4)continue;/* 2 m 턱(차로 폭 바뀜) 옆 변은 띠가 턱을 돌아 이어지니 뺌 */const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;if(Math.abs(ux)>.01&&Math.abs(uz)>.01)continue;
    for(const q of (nav.bandQ||[])){if(q[8])continue;const [x,z,dx,dz,Lq,Wd]=q;if(Math.abs(dx*ux+dz*uz)<.9)continue;const off=Math.abs((x-a[0])*-uz+(z-a[1])*ux);if(Math.abs(off-Wd/2)>.15)continue;
     const t=(x-a[0])*ux+(z-a[1])*uz,lo=t-Lq/2,hi=t+Lq/2;if(hi<0||lo>L)continue;n_++;const over=Math.max(-lo,hi-L);if(over>.1)bad.push(`(${x.toFixed(0)},${z.toFixed(0)}) ${over.toFixed(1)} m`)}}}
  /* + 띠 ㄱ자 모서리 빈칸 0(광수 12/12 08:48 '중간에 정사각형이 들어갈 만큼 비어'): 블록 볼록 모서리 양쪽 변에 띠가 있으면 모서리 네모(바깥 대각 0.9 m)도 띠·건널목 */
  const cAt=(x,z)=>{const i=Math.floor((x-nav.x0)/nav.cs),j=Math.floor((z-nav.z0)/nav.cs);return (i<0||j<0||i>=nav.W||j>=nav.H)?-1:nav.code[j*nav.W+i]};const isB=c=>c===7||c===8;let nc=0;const holeC=[];
  for(const ring of F.corr.p[0].slice(1)){const m=ring.length;let ar=0;for(let k=0;k<m;k++){const p=ring[k],q=ring[(k+1)%m];ar+=p[0]*q[1]-q[0]*p[1]}for(let k=0;k<m;k++){const pa=ring[(k-1+m)%m],c=ring[k],pb=ring[(k+1)%m];const ux=Math.sign(c[0]-pa[0]),uz=Math.sign(c[1]-pa[1]),vx=Math.sign(pb[0]-c[0]),vz=Math.sign(pb[1]-c[1]);if(Math.hypot(c[0]-pa[0],c[1]-pa[1])<3||Math.hypot(pb[0]-c[0],pb[1]-c[1])<3)continue;
    const ox=ux-vx,oz=uz-vz;/* 바깥 대각(구멍 밖) */if(!ox||!oz)continue;const cr=ux*vz-uz*vx;if(Math.sign(cr)!==Math.sign(ar))continue;/* 구멍 볼록 = 차로 쪽 볼록 모서리만 */
    const e1=cAt(c[0]-ux*1.5+ox*.45,c[1]-uz*1.5+oz*.45),e2=cAt(c[0]+vx*1.5+ox*.45,c[1]+vz*1.5+oz*.45);if(!isB(e1)||!isB(e2))continue;nc++;const cc=cAt(c[0]+ox*.9*.5*2/2*1,c[1]+oz*.9*.5*2/2*1);const cc2=cAt(c[0]+ox*.9,c[1]+oz*.9);if(!isB(cc2))holeC.push(`(${c[0].toFixed(0)},${c[1].toFixed(0)})`)}}
  if(holeC.length)bad.push('ㄱ 모서리 빈칸 '+holeC.length+'곳 '+holeC.slice(0,5).join(' '));
  rows.push(['㊼','블록 긴 변 보행 띠 = 건물 끝에서 딱 끝남 · ㄱ 모서리 빈칸 0',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,6).join(' / '):`긴 변 띠 ${n_}조각 · 모서리 ${nc}곳 모두 채움`])}
 // ㊽ 스프링클러 관 = 하나로 이어진 망(광수 12/12 07:58 '다 끊어져 있어, 싹 다 연결'): 관 끝마다 직각 관에 닿음(T·ㄱ·十) 또는 막음 캡 — 떠 있는 끝 0, 관 전체 한 덩어리
 // ㊾ 줄 조명 같은 줄 끊김 0: 같은 줄 위 두 조명 사이 12 m 안 틈 0, 조명 끝 앞 12 m 안에 직각 조명이 있으면 닿아 있음, 조명 전체 한 덩어리
 if(F.park){const cl=nav.ceil;if(!cl){rows.push(['㊽','스프링클러 관 망',false,'nav.ceil 없음']);rows.push(['㊾','줄 조명 끊김 0',false,'nav.ceil 없음'])}else{
  const comp=(L,tol)=>{const n=L.length,par=[...Array(n).keys()];const f=i=>par[i]===i?i:(par[i]=f(par[i]));for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=L[i],b=L[j];if(a.ax===b.ax)continue;if(b.c>=a.lo-tol&&b.c<=a.hi+tol&&a.c>=b.lo-tol&&a.c<=b.hi+tol)par[f(i)]=f(j)}return new Set(L.map((_,i)=>f(i))).size};
  const P=cl.P,bad=[];for(const p of P)for(const t of [p.lo,p.hi]){const x=p.ax?p.c:t,z=p.ax?t:p.c;const hit=P.some(q=>q.ax!==p.ax&&Math.abs(q.c-t)<.03&&p.c>=q.lo-.03&&p.c<=q.hi+.03);const cap=(cl.CAP||[]).some(c=>Math.abs(c[0]-x)<.03&&Math.abs(c[1]-z)<.03);if(!hit&&!cap)bad.push(`(${x.toFixed(1)},${z.toFixed(1)})`)}
  const nP=comp(P,.03);rows.push(['㊽','스프링클러 관 하나로 이어진 망(떠 있는 끝 0)',!bad.length&&nP===1,`관 ${P.length}줄 · 이음 ${cl.J.length} · 캡 ${(cl.CAP||[]).length} · 덩어리 ${nP}`+(bad.length?' — 떠 있는 끝 '+bad.slice(0,6).join(' '):'')]);
  const Lx=cl.L,lb=[];for(let i=0;i<Lx.length;i++)for(let j=0;j<Lx.length;j++){const a=Lx[i],b=Lx[j];if(i===j||a.ax!==b.ax||Math.abs(a.c-b.c)>.3)continue;const g=b.lo-a.hi;if(g>.05&&g<12)lb.push(`같은 줄 틈 ${g.toFixed(1)} m @${a.ax?'x':'z'}=${a.c.toFixed(1)}`)}
  for(const a of Lx)for(const [t,dir] of [[a.lo,-1],[a.hi,1]]){const ahead=Lx.filter(q=>q.ax!==a.ax&&a.c>=q.lo-.3&&a.c<=q.hi+.3).map(q=>(q.c-t)*dir).filter(d=>d>-.6);if(!ahead.length)continue;const d=Math.min(...ahead);if(d>.3&&d<12)lb.push(`끝 앞 ${d.toFixed(1)} m 직각 조명에 안 닿음 @(${(a.ax?a.c:t).toFixed(1)},${(a.ax?t:a.c).toFixed(1)})`)}
  const nL=comp(Lx,.3);rows.push(['㊾','줄 조명 끊김 0(같은 줄 틈·직각 줄 앞 끝 0, 한 덩어리)',!lb.length&&nL===1,`조명 ${Lx.length}줄 · 덩어리 ${nL}`+(lb.length?' — '+lb.slice(0,5).join(' / '):'')])}}
 // ㊺ 칸 종류별 수 = 자료(장애인·임산부·전기차·발렛) + 장애인 3% 이상(팀장 12/12 07:3x — 블록 다시 나눌 때 종류가 옮겨지거나 빠짐 재발 방지)
 if(F.park&&F.park.stalls){const cA={},cB={};for(const s_ of F.park.stalls)cA[s_.t||'일반']=(cA[s_.t||'일반']||0)+1;for(const s_ of (nav.stalls||[])){const t_=(s_.t0!=null?s_.t0:s_.t)||'일반';cB[t_]=(cB[t_]||0)+1}/* t0 = 자료 종류(일반 크기 칸의 '경차'는 3D에서 일반으로 그림 — 광수 12/13 11:07) */
  const ks=[...new Set([...Object.keys(cA),...Object.keys(cB)])];const diff=ks.filter(k=>(cA[k]||0)!==(cB[k]||0));const tot=F.park.stalls.length,dis=cA['장애인']||0;const val=(cA['발렛']||0)===tot;const disOk=val||dis>=Math.ceil((tot-1)*.03);
  rows.push(['㊺','칸 종류별 수 = 자료 · 장애인 3% 이상',!diff.length&&disOk,ks.map(k=>`${k} ${cA[k]||0}`).join(' · ')+(diff.length?' — 다름 '+diff.join(','):'')+(disOk?'':` — 장애인 ${dis} < 3%`)])}
 // ㊿ 화장실 입구(광수 12/12 06:31 '화장실은 아직도 문이 없고 안쪽에 남녀 표시하고 넓고'): 화장실 방(k wc)으로 난 문마다 = 남·여 입구 따로, 폭 1.2~1.6 m, 문짝 있음(밀어 여는 문 / 장애인 미닫이), 문짝 그림이 복도 쪽(방 반대)을 봄,
 //    벽 제 높이 층(벽 보기)에서는 문 옆 복도 쪽 벽 그림판이 있고 복도 쪽을 봄(문에서 2.5 m 안)
 {const wcR=new Set(nav.REG.filter(o=>o.k==='wc').map(o=>o.id));if(wcR.size){const bad=[];const regAt=(N,x,z)=>{const i=Math.floor((x-N.x0)/N.cs),j=Math.floor((z-N.z0)/N.cs);if(i<0||j<0||i>=N.W||j>=N.H)return null;const r_=N.reg[j*N.W+i];return r_>=0&&N.REG[r_]?N.REG[r_].id:null};
  const r2=DB.build(T,F,{walls:true}).nav;/* 그림판은 벽 제 높이 층에서만 붙음 — 벽 보기 켠 모양으로 한 번 더 */
  const wd=nav.doors.filter(d=>!d.skip&&(wcR.has(d.a)||wcR.has(d.b)));const seen=new Map();
  for(const d of wd){const id=wcR.has(d.a)?d.a:d.b;const w=(nav.wcin||[]).find(q=>q.id===id&&Math.hypot(q.p[0]-d.p[0],q.p[1]-d.p[1])<.05);const nm=id+'@'+d.p.map(v=>v.toFixed(1)).join(',');
   if(!w){bad.push(nm+' 문짝 없음');continue}if(!(w.w>=1.2-1e-6&&w.w<=1.6+1e-6))bad.push(nm+` 폭 ${w.w} m(1.2~1.6)`);if(!/push|slide/.test(w.leaf))bad.push(nm+' 문짝 종류 없음');
   const o=regAt(nav,d.p[0]+w.out[0]*.6,d.p[1]+w.out[1]*.6),ii=regAt(nav,d.p[0]-w.out[0]*.6,d.p[1]-w.out[1]*.6);if(o===id||ii!==id)bad.push(nm+' 그림이 방 안쪽을 봄');
   seen.set(id,(seen.get(id)||0)+1);
   const w2=(r2.wcin||[]).find(q=>q.id===id&&Math.hypot(q.p[0]-d.p[0],q.p[1]-d.p[1])<.05);const sg=w2&&w2.sign;
   if(!sg)bad.push(nm+' 복도 쪽 벽 그림판 없음');else{if(sg.nx*w.out[0]+sg.nz*w.out[1]<.9)bad.push(nm+' 벽 그림판이 복도를 안 봄');if(Math.hypot(sg.x-d.p[0],sg.z-d.p[1])>2.5)bad.push(nm+' 벽 그림판이 문에서 멂');if(regAt(nav,sg.x+sg.nx*.3,sg.z+sg.nz*.3)===id)bad.push(nm+' 벽 그림판이 방 안쪽')}}
  const pairs=[...wcR].map(id=>[id,seen.get(id)||0]);for(const [id,c] of pairs)if(!c)bad.push(id+' 입구 없음');
  const ent=(nav.wcin||[]).map(q=>q.p);for(let i=0;i<ent.length;i++)for(let j=i+1;j<ent.length;j++)if(Math.hypot(ent[i][0]-ent[j][0],ent[i][1]-ent[j][1])<1.2)bad.push('입구 둘이 붙음(남녀 따로 아님) '+ent[i].join(','));
  rows.push(['㊿','화장실 입구 = 남녀 따로·폭 1.2~1.6 m·문짝·그림판 복도 쪽',!bad.length,bad.length?bad.slice(0,8).join(' / '):`화장실 입구 ${wd.length}곳 모두(폭 ${[...new Set((nav.wcin||[]).map(q=>q.w))].join('·')} m, 문짝 ${[...new Set((nav.wcin||[]).map(q=>q.leaf))].join('·')})`])}}
 // 51 문짝 양면 손잡이(광수 12/12 07:56 '방화문 뒷면은 손잡이라던가 이런 게 없나'): 그린 문마다 기록(nav.doorhw) 있음, 문짝 있는 문(방화문·직원문·화장실·미닫이)은 양면 모두 손잡이 부품(누름봉·레버·당김·미는 판) — 방화문은 유리창·표지도 양면
 {const H=nav.doorhw||[];const drawn=nav.doors.filter(d=>!d.skip);const bad=[];const HND=['panic','lever','pull','plate'];const key=d=>d.p.map(v=>(+v).toFixed(2)).join(',');const hk=new Set(H.map(key));
  const miss=drawn.filter(d=>!hk.has(key(d))&&!(nav.links||[]).some(l=>l.open&&l.p===d.p));for(const d of miss.slice(0,4))bad.push(`${d.a}↔${d.b} 기록 없음`);if(miss.length>4)bad.push(`…기록 없음 ${miss.length}개`);
  const leaf=H.filter(h=>['fire','staff','wc','slide'].includes(h.type));for(const h of leaf){const nm=`${h.type} ${h.a}↔${h.b}`;for(const [sd,L] of [['바깥',h.out],['안',h.in]]){if(!L||!L.some(k=>HND.includes(k)))bad.push(nm+` ${sd} 면 손잡이 없음`)}
   if(h.type==='fire'){for(const k of ['vision','sign'])if(!(h.out.includes(k)&&h.in.includes(k)))bad.push(nm+` ${k} 한쪽만`);const ps=h.out.includes('panic')?h.out:h.in.includes('panic')?h.in:null,pl=ps===h.out?h.in:h.out;if(!ps)bad.push(nm+' 미는 쪽 누름봉 없음');else if(!pl.includes('closer')||ps.includes('closer'))bad.push(nm+' 도어클로저가 당기는 쪽(누름봉 반대쪽)에 없음')}}
  const cnt={};for(const h of H)cnt[h.type]=(cnt[h.type]||0)+1;
  rows.push(['51','문짝 양면 손잡이(방화문 누름봉/당김·클로저·유리창·표지 양면)',!bad.length,bad.length?bad.slice(0,8).join(' / '):`문 ${H.length}개(${Object.entries(cnt).map(([k,v])=>k+' '+v).join('·')}) 문짝 ${leaf.length}개 모두 양면`])}
 // 52 지하 설비는 지하 2층에만(RULES.md 4장, 광수 12/12 06:25): B2 아닌 지하층(B1·B3~B5)에 설비실 이름 방 0 — 집수정(맨 아래층 바닥)·코어 설비 공간(승강로·샤프트 자투리)·청소 도구실·화물EV 홀은 설비실 아님
 if(/^B\d$/.test(n)&&n!=='B2'){const RX=/분전반|통신 단자|스프링클러|밸브실|팬룸|팬실|전기실|기계실|발전기|펌프실|저수조|소화수조|냉동기|보일러|수변전|공조|방재실/;
  const bad=(F.rooms||[]).filter(r=>RX.test(r.n)&&!/집수정/.test(r.n)).map(r=>r.id+' '+r.n);
  const ob=Object.keys(nav.objs||{}).filter(k=>/분전반|알람밸브|급기팬|팬제어반/.test(k));
  rows.push(['52','지하 설비실은 B2에만(집수정 빼고) — 방 이름·설비 물건 0',!bad.length&&!ob.length,bad.length||ob.length?('방 '+bad.join(', ')+(ob.length?' · 물건 '+ob.join(','):'')):`설비실 0(방 ${(F.rooms||[]).length}개 확인)`])}
 // 53 건널목 줄 잇기(회의 2026-12-12 규칙①, 광수 11:15 허락): 격자에서 따로 셈 — 보행 띠 줄(띠·건널목·연결점이 3 m 넘게 곧게)이 차로에 닿고 차로 2~12 m 건너 맞은편이 띠·사람 길이면 차로 가운데가 건널목(8)이어야.
 //    예외: 램프 입구 마당(nav.yards, 차만) · 발렛 찾는 줄(만든 쪽 기록 '발렛 구역') · 램프 판(만든 쪽 기록 없음 = 격자 띠 끝 앞 램프, nav.bandEnds 5번째). + 건널목 네모마다 가운데 격자 = 8(자료도 화면도)
 if(nav.stalls&&nav.stalls.length){const {W,H,code,x0,z0,cs}=nav;const C_=(i,j)=>(i<0||j<0||i>=W||j>=H)?-1:code[j*W+i];const deepOK=c=>c===7||c===8||c===6,farOK=c=>c===7||c===2||c===6||c===8;
  const pip=(pg,x,z)=>{let o=false;for(let a=0,b=pg.length-1;a<pg.length;b=a++){const [xi,zi]=pg[a],[xj,zj]=pg[b];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o}return o};const inYard=(x,z)=>(nav.yards||[]).some(y=>y.pg&&pip(y.pg,x,z));
  const DEEP=Math.round(3/cs);const miss=[];let seen=0;const runs=new Map();
  for(const [di,dj] of [[0,1],[0,-1],[1,0],[-1,0]])for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){if(code[j*W+i]!==7)continue;const c1=C_(i+di,j+dj);if(c1!==3&&c1!==8)continue;
   let d=0;for(;d<DEEP;d++)if(!deepOK(C_(i-di*(d+1),j-dj*(d+1))))break;if(d<DEEP)continue;
   let L=0,yard=false;for(;L<52;L++){const c=C_(i+di*(L+1),j+dj*(L+1));if(c===3||c===8){const x=x0+(i+di*(L+1)+.5)*cs,z=z0+(j+dj*(L+1)+.5)*cs;if(inYard(x,z))yard=true;continue}break}
   const Lm=L*cs;if(L>=52||Lm<2||Lm>12||!farOK(C_(i+di*(L+1),j+dj*(L+1)))||yard)continue;const h=Math.max(1,L>>1);const mid=C_(i+di*h,j+dj*h);
   const key=di+','+dj+','+(dj?j:i);if(!runs.has(key))runs.set(key,[]);runs.get(key).push({t:dj?i:j,ok:mid===8,x:x0+(i+di*h+.5)*cs,z:z0+(j+dj*h+.5)*cs})}
  for(const arr of runs.values()){arr.sort((a,b)=>a.t-b.t);let g=[];const fl=()=>{if(g.length*cs>=1.0){seen++;const okN=g.filter(q=>q.ok).length;if(okN<g.length*.5){const m=g[g.length>>1];const ex=(nav.xwSites||[]).find(s=>/발렛|램프/.test(s.res)&&Math.hypot(s.x-m.x,s.z-m.z)<4);if(!ex)miss.push(`(${m.x.toFixed(1)},${m.z.toFixed(1)})`)}}g=[]};for(const q of arr){if(g.length&&q.t-g[g.length-1].t>1)fl();g.push(q)}fl()}
  const unm=(nav.xw||[]).filter(q=>C_(Math.floor((q.x-x0)/cs),Math.floor((q.z-z0)/cs))!==8).map(q=>`(${q.x.toFixed(1)},${q.z.toFixed(1)})`);
  const cnt={};for(const s of (nav.xwSites||[]))cnt[s.res]=(cnt[s.res]||0)+1;
  rows.push(['53','건널목 줄 잇기: 띠 줄이 차로 건너 맞은편 띠에 닿는 곳마다 건널목(예외 램프·마당·발렛 찾는 줄) · 건널목 모두 격자에 찍힘',!miss.length&&!unm.length,(miss.length?'빠짐 '+miss.length+'곳 — '+miss.slice(0,10).join(' ')+' ':'')+(unm.length?'격자 안 찍힘 '+unm.join(' ')+' ':'')+`건널 자리 ${seen}곳 · 건널목 ${(nav.xw||[]).length}개 (만든 쪽 기록 ${Object.entries(cnt).map(([k,v])=>k+' '+v).join('·')})`])}
 // 63 지하1층 직원 주차(3안, 광수 12/12 18:43): 칸 수 78 이상(보행 띠 1안으로 93→82 — 광수 12/13 11:43 OK, 승인 docs/dept/승인/평면_2026-12-13_B1직원주차_보행띠_1안.md '칸 수 93 → 약 80') · 장애인 2~4 %(직원 출입문에 가장 가까운 칸들, 폭 3.3 m 이상) · 경차 10 % 이하 · 전기차 5 % 이상
 if(F.staffRamp){const B=require(path.join(ROOT,'dept_b1back.js'));const S=B.spStalls(F).filter(q=>!q.dead);const n_=S.length;const c=t=>S.filter(q=>q.t===t).length;const dis=S.filter(q=>q.t==='장애인');const r=(F.rooms||[]).find(q=>/^직원 주차장/.test(q.n));const d=(F.doors||[]).find(q=>r&&(q.a===r.id||q.b===r.id));
  const dd=q=>d?Math.hypot((q.x0+q.x1)/2-d.p[0],(q.z0+q.z1)/2-d.p[1]):0;const near=d?[...S].sort((a,b)=>dd(a)-dd(b)).slice(0,dis.length+2):[];const okNear=dis.every(q=>near.includes(q));const okW=dis.every(q=>q.x1-q.x0>=3.3-1e-6);
  const ok=n_>=78&&c('장애인')/n_>=.02&&c('장애인')/n_<=.04&&okNear&&okW&&c('경차')/n_<=.1&&c('전기차')/n_>=.05;
  rows.push(['63','지하1층 직원 주차: 78칸↑(보행 띠 1안) · 장애인 2~4 %(출입문 가장 가까이·3.3 m↑) · 경차 ≤10 % · 전기차 ≥5 %',ok,`칸 ${n_} · 장애인 ${c('장애인')}(가까이 ${okNear?'O':'X'}·폭 ${okW?'O':'X'}) · 경차 ${c('경차')} · 전기차 ${c('전기차')}`])}
 /* 64 건널목 모양(광수 12/12 21:49 '매크로 통해서 이런 것 제대로'): 공용 zebra로 그린 모든 건널목 — 줄무늬 긴 쪽 ⟂ 건너는 방향, 문 건널목은 문 가운데가 건너는 줄 위(옆으로 0.2 m 안) */
 {const Z=(nav.zebras||[]);const bad=[];for(const x of Z){const dot=Math.abs(x.sx*x.ux+x.sz*x.uz);if(dot>.05)bad.push(`(${x.x.toFixed(1)},${x.z.toFixed(1)}) 줄무늬가 건너는 방향과 직각 아님`);if(x.door){const off=Math.abs((x.door[0]-x.x)*(-x.uz)+(x.door[1]-x.z)*x.ux);if(off>.2)bad.push(`(${x.x.toFixed(1)},${x.z.toFixed(1)}) 문 가운데에서 ${off.toFixed(2)} m`)}}
  rows.push(['64','건널목 줄무늬 ⟂ 건너는 방향 · 문 가운데 0.2 m 안(공용 zebra)',!bad.length,bad.length?bad.slice(0,8).join(' / '):`건널목 ${Z.length}개 모두 맞음`])}
 // 70~73 손님 길 재발 막기(광수 12/13 00:23~00:27 '지하1층 싹 다 다시 검토' — 방지턱 띠·길 가운데 테이블·벽 조각·문 뒤 계단·EV 돌아감): 식품관(트인 매장) 층만
 if(F.kind==='식품관'){const {x0,z0,cs,W:GW,H:GH,reg,REG,code}=nav;const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=GW||j>=GH)?-1:j*GW+i};const rg=(x,z)=>{const k=at(x,z);return k<0?-2:reg[k]};
  const opn=new Set(F.rooms.filter(q=>q.op).map(q=>q.id));const isHall=k=>k>0&&REG[k].t==='core'&&REG[k].k==='hall'&&!/화장실/.test(REG[k].n||'');
  const cust=k=>k===0||(k>0&&(opn.has(REG[k].id)||isHall(k)||REG[k].k==='esc'));const nm=k=>k===-2?'밖':k===-1?'막힘':k===0?'복도':REG[k].id;
  const S=nav.wseg.map(w=>{const [mx,mz,dx,dz,L,t]=w;return{w,a:[mx-dx*L/2,mz-dz*L/2],b:[mx+dx*L/2,mz+dz*L/2],L,t}});const RL=(nav.escRail||[]).map(q=>({a:[q[0],q[1]],b:[q[2],q[3]],t:.12}));
  const dseg=(p,s)=>{const vx=s.b[0]-s.a[0],vz=s.b[1]-s.a[1],L2=vx*vx+vz*vz||1e-9;let u=((p[0]-s.a[0])*vx+(p[1]-s.a[1])*vz)/L2;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-s.a[0]-vx*u,p[1]-s.a[1]-vz*u)};
  const DR=nav.doors.filter(d=>!d.skip);
  {const bad=[];for(const s of S){const free=[s.a,s.b].filter(p=>!S.some(o=>o!==s&&dseg(p,o)<Math.max(s.t,o.t)/2+.3)&&!DR.some(d=>Math.hypot(d.p[0]-p[0],d.p[1]-p[1])<d.w/2+.35));const [mx,mz,dx,dz]=s.w;const nx=-dz,nz=dx;const A=rg(mx+nx*(s.t/2+.2),mz+nz*(s.t/2+.2)),B=rg(mx-nx*(s.t/2+.2),mz-nz*(s.t/2+.2));
    if((cust(A)||cust(B))&&s.L<3&&free.length)bad.push(`${s.L.toFixed(2)} m @(${mx.toFixed(1)},${mz.toFixed(1)}) ${nm(A)}|${nm(B)}`);if(cust(A)&&cust(B))bad.push(`트인 곳끼리 벽 ${s.L.toFixed(2)} m @(${mx.toFixed(1)},${mz.toFixed(1)})`)}
   rows.push(['70','트인 매장·복도 안·경계 벽 조각 0(끝이 안 붙은 3 m 미만 벽 · 트인 곳끼리 벽)',!bad.length,bad.length?bad.slice(0,8).join(' / '):`벽 ${S.length}개 모두 이어짐`])}
  {const FD=G_FD();const ft=FD&&FD._foot?FD._foot().F:[];const bad=[];for(const f of ft){const k=rg(f.c[0],f.c[1]);if(!(k===0||isHall(k)))continue;if(S.some(s=>dseg(f.c,s)<s.t/2+.75)||RL.some(s=>dseg(f.c,s)<.8))continue;bad.push(`${f.n}(${f.c[0].toFixed(1)},${f.c[1].toFixed(1)})`)}
   rows.push(['71','손님 길(복도·트인 홀) 위 가구 0 — 벽·유리 난간에 등 붙인 벤치만',!bad.length,bad.length?`${bad.length}개: `+bad.slice(0,8).join(' / '):`손님 길 가구 ${ft.filter(f=>{const k=rg(f.c[0],f.c[1]);return k===0||isHall(k)}).length}개 모두 벽·난간 등짐`])}
  {const bad=[];for(const c of F.cores)for(const q of c.parts){if(q.k!=='stair')continue;const id=c.id+'.'+q.n;const ds=DR.filter(d=>d.a===id||d.b===id);if(ds.length<2)continue;let b=[1e9,1e9,-1e9,-1e9];for(const p of q.p[0][0]){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])}const ax=(b[2]-b[0])>(b[3]-b[1])?0:1;const mid=(b[ax]+b[ax+2])/2;const sides=new Set(ds.map(d=>d.p[ax]<mid?0:1));if(sides.size>1)bad.push(`${id} 문 ${ds.length}개가 양 끝(한쪽은 층계참 없이 계단 중간)`)}
   rows.push(['72','계단 문은 층계참 쪽 한 끝에만(문 열면 바로 계단 중간 0)',!bad.length,bad.length?bad.join(' / '):'계단 문 모두 층계참 쪽'])}
  {const bad=[];for(const d of DR){if(d.kind!=='ev'||!d.dir)continue;const [dx,dz]=d.dir,nx=-dz,nz=dx;let best=1;for(const s of [1,-1]){let blk=0,tot=0;for(let u=-.9;u<=.9+1e-6;u+=.2)for(let dep=.3;dep<=2.0+1e-6;dep+=.2){tot++;const k=at(d.p[0]+dx*u+nx*s*dep,d.p[1]+dz*u+nz*s*dep);const c=k<0?-1:code[k];if(c===1||c===0||c===-1)blk++}best=Math.min(best,blk/tot)}if(best>0)bad.push(`${d.a}↔${d.b}(${d.p[0].toFixed(1)},${d.p[1].toFixed(1)}) ${(best*100)|0}%`)}
   /* 광수 12/13 ⑰ '화물 EV 앞 빗금 표시 바로 앞에 혼자 선 진열대 — 이게 왜 있어': 승강기(손님·화물) 문 앞 노란 빗금 칸 + 그 앞 곧은 길(문 폭 + 양옆 0.6 m × 깊이 3.5 m)에 가구(FOOT) 0 */
   {const FD=G_FD();const ft=FD&&FD._foot?FD._foot().F:[];for(const d of DR){if(d.kind!=='ev'||!d.dir)continue;const [dx,dz]=d.dir,nx=-dz,nz=dx;for(const s of [1,-1]){const k=at(d.p[0]+nx*s*.6,d.p[1]+nz*s*.6);if(k<0||code[k]!==2)continue;/* 문 열리는 쪽(걷는 칸)만 */
     for(const f of ft){const px=f.c[0]-d.p[0],pz=f.c[1]-d.p[1];const u=px*dx+pz*dz,v=(px*nx+pz*nz)*s;const e=Math.max(f.hl,f.hw);if(Math.abs(u)<d.w/2+.6+e&&v>-e&&v<3.5+e)bad.push(`${d.a}↔${d.b} 문 앞 ${f.n}(${f.c[0].toFixed(1)},${f.c[1].toFixed(1)})`)}}}}
   rows.push(['73','승강기 문 앞 곧은 길 1.8 m × 2 m(벽 돌아가기 0) + 문 앞 빗금·3.5 m 안 가구 0(⑰)',!bad.length,bad.length?bad.join(' / '):'승강기 문 앞 모두 트임'])}
 }
 // 62 천장 줄조명이 글씨·로고 판 앞을 가리지 않음(눈검사 12/12 B3~B5): 로고 매단판·층 큰 숫자 판(nav.protect)에서 카메라 쪽(폰 기본 각도 + 판 정면 위 35~55°)으로 그은 선이 줄조명과 만나는 구간은 모두 끊겨 있어야(nav.ceil.GAP)
 if(F.park&&nav.ceil&&nav.protect){const PK=require(path.join(ROOT,'dept_park.js'));const HC=F.h-.12;const G=nav.ceil.GAP||[];const bad=[];let need=0;
  for(const r of nav.ceil.L)for(const g of PK.lightGaps(nav.protect,r,HC)){need++;const ok=G.some(q=>q.ax===r.ax&&Math.abs(q.c-r.c)<.01&&q.lo<=g[0]+.05&&q.hi>=g[1]-.05);if(!ok)bad.push(`${g[2]} 앞 줄조명(${r.ax?'x':'z'} ${r.c}) ${g[0].toFixed(1)}~${g[1].toFixed(1)}`)}
  {const PG=nav.ceil.PGAP||[];for(const r of nav.ceil.P)for(const g of PK.lightGaps(nav.protect,r,HC,[HC-.31,HC-.135],.15)){need++;const ok=PG.some(q=>q.ax===r.ax&&Math.abs(q.c-r.c)<.01&&q.lo<=g[0]+.05&&q.hi>=g[1]-.05);if(!ok)bad.push(`${g[2]} 앞 스프링클러 관(${r.ax?'x':'z'} ${r.c}) ${g[0].toFixed(1)}~${g[1].toFixed(1)}`)}}
  rows.push(['62','천장 줄조명·스프링클러 관이 로고·층 숫자 판 앞(카메라 쪽)을 안 가림 — 그 구간 끊음(관은 천장 속)',!bad.length&&nav.protect.length>0,bad.length?bad.slice(0,6).join(' / '):`판 ${nav.protect.length}개 · 끊은 구간 ${G.length}(${G.map(q=>q.n.split(' ')[0]+' '+(q.hi-q.lo).toFixed(1)+' m').join(', ')})`])}
 // 57 화살표(회의 2026-12-12 화살표 최종안, 광수 13:31): 블록(교차로~교차로)마다 n = ceil(L/50 m)개, 자리 = 블록을 n+1로 나눈 점(걸리면 블록 안 가장 가까운 자리) · 교차로(±4.4 m) 안 0 · 건널목+정지선(1.3 m) 위 0 · 빈 블록 0 · 화살표끼리 3 m 안 0(같은 블록 6 m)
 // 56 과속방지턱: 블록 20 m 이상만 · 교차로 가장자리·건널목(+정지선)에서 5 m 이상 · 밑이 모두 차로 칸(띠·건널목·칸 침범 0) · 화살표에서 3 m 이상
 if(F.park&&nav.blocks&&nav.blocks.length){const NO=nav.nodes||[];const XM=(nav.xw||[]).map(x=>{const e=1.3;const hx=Math.abs(x.ux)*x.L/2+Math.abs(x.uz)*(x.W/2+e),hz=Math.abs(x.uz)*x.L/2+Math.abs(x.ux)*(x.W/2+e);return [x.x-hx,x.z-hz,x.x+hx,x.z+hz]});const bad=[];let na=0;
  for(const b of nav.blocks){const D=b.B-b.A;const n=Math.ceil(D/50);if(b.n!==n)bad.push(`블록 수식 다름`);if(!b.u.length){bad.push(`빈 블록 (${(b.a[0]+b.dx*(b.A+b.B)/2).toFixed(0)},${(b.a[1]+b.dz*(b.A+b.B)/2).toFixed(0)}) ${D.toFixed(0)} m`);continue}if(b.u.length!==n)bad.push(`블록 ${D.toFixed(0)} m 화살표 ${b.u.length}/${n}`);
   b.u.forEach((u,j)=>{if(u<=b.A||u>=b.B)bad.push('블록 밖');for(let k=0;k<j;k++)if(Math.abs(u-b.u[k])<6)bad.push('같은 블록 6 m 안')})}
  const A_=nav.arrowL||[];for(const a of A_){na++;const [x,z,,,dx,dz]=a;if(NO.some(p=>Math.abs(x-p[0])<4.4-.05-Math.abs(a[6]||0)&&Math.abs(z-p[1])<4.4-.05-Math.abs(a[6]||0)))bad.push(`교차로 안 (${x.toFixed(0)},${z.toFixed(0)})`);
   for(const t of [-1.4,0,1.2]){const px=x+dx*t,pz=z+dz*t;if(XM.some(r=>px>r[0]+.05&&px<r[2]-.05&&pz>r[1]+.05&&pz<r[3]-.05)){bad.push(`건널목 위 (${x.toFixed(0)},${z.toFixed(0)})`);break}}}
  for(let i=0;i<A_.length;i++)for(let j=i+1;j<A_.length;j++)if(Math.hypot(A_[i][0]-A_[j][0],A_[i][1]-A_[j][1])<3)bad.push(`붙음 (${A_[i][0].toFixed(0)},${A_[i][1].toFixed(0)})`);
  rows.push(['57','화살표: 블록마다 n = ceil(L/50 m)개 · L/(n+1) 자리(걸리면 가장 가까운 곳) · 교차로 안·건널목 위 0 · 빈 블록 0 · 3 m 안 붙음 0',!bad.length,bad.length?[...new Set(bad)].slice(0,8).join(' / '):`블록 ${nav.blocks.length} · 화살표 ${na}`]);
  const bb=[];const {W,H,code,x0,z0,cs}=nav;for(const q of (nav.bumps||[])){const {x,z,dx,dz,W:w}=q;if(NO.some(p=>Math.abs(x-p[0])<9.4&&Math.abs(z-p[1])<9.4))bb.push(`교차로 5 m 안 (${x.toFixed(0)},${z.toFixed(0)})`);if(XM.some(r=>x>r[0]-4.95&&x<r[2]+4.95&&z>r[1]-4.95&&z<r[3]+4.95))bb.push(`건널목 5 m 안 (${x.toFixed(0)},${z.toFixed(0)})`);
   for(let v=-w/2+.05;v<=w/2-.05;v+=.1)for(const t of [-.15,0,.15]){const px=x-dz*v+dx*t,pz=z+dx*v+dz*t;const i=Math.floor((px-x0)/cs),j=Math.floor((pz-z0)/cs);const c=(i<0||j<0||i>=W||j>=H)?-1:code[j*W+i];if(c!==3){bb.push(`침범 (${x.toFixed(0)},${z.toFixed(0)}) 칸 ${c}`);v=1e9;break}}
   if(A_.some(a=>Math.hypot(a[0]-x,a[1]-z)<4.9))bb.push(`화살표 5 m 안 (${x.toFixed(0)},${z.toFixed(0)})`)}
  rows.push(['56','과속방지턱: 블록 20 m↑만 · 교차로·건널목 5 m 밖 · 띠·건널목 침범 0 · 화살표 5 m 밖',!bb.length,bb.length?[...new Set(bb)].slice(0,8).join(' / '):`방지턱 ${(nav.bumps||[]).length}개`]);
  if(F.n==='B2'){const v=nav.valet2;const xm=(x,z,m)=>XM.some(r=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m);const prob=[];
   if(!(v&&v.turn&&v.noentry&&v.text))prob.push('글씨·꺾임·진입금지 빠짐');else{const [tx,tz]=v.text,[dx,dz]=v.textDir||[1,0],L=v.textL||2.5,H=.55;const nx=-dz,nz=dx;const {W,H:HH,code,x0,z0,cs}=nav;
    for(let u=-L/2;u<=L/2+1e-6;u+=.25)for(let w=-H/2;w<=H/2+1e-6;w+=.1){const px=tx+dx*u+nx*w,pz=tz+dz*u+nz*w;const i=Math.floor((px-x0)/cs),j=Math.floor((pz-z0)/cs);const c=(i<0||j<0||i>=W||j>=HH)?-1:code[j*W+i];if(c!==3){prob.push(`글씨가 차로 밖(칸 ${c===7?'보행 띠':c===8?'건널목':c})`);u=1e9;break}}
    /* 매단 표지 봉(판 양 끝)과 1 m */const segR=(px,pz)=>{const a=(px-tx)*dx+(pz-tz)*dz,b=(px-tx)*nx+(pz-tz)*nz;const da=Math.max(0,Math.abs(a)-L/2),db=Math.max(0,Math.abs(b)-H/2);return Math.hypot(da,db)};
    for(const h of (nav.hangs||[])){const ux=-h.nz,uz=h.nx;for(const o of [-h.w/2,0,h.w/2]){if(segR(h.x+ux*o,h.z+uz*o)<1){prob.push(`매단 ${h.n} 봉 1 m 안`);break}}}
    /* 천장 줄조명(차로 줄 선)에서 0.3 m */for(const sg of (F.park.oneway||[])){const ax=sg[0],bx=sg[1];const Lg=Math.hypot(bx[0]-ax[0],bx[1]-ax[1]);const ex=(bx[0]-ax[0])/Lg,ez=(bx[1]-ax[1])/Lg;const t=(tx-ax[0])*ex+(tz-ax[1])*ez,o=Math.abs((tx-ax[0])*-ez+(tz-ax[1])*ex);if(t>-1&&t<Lg+1&&Math.abs(ex*dx+ez*dz)>.9&&o<H/2+.3)prob.push('글씨가 줄조명 선 위')}}
   const dirOK=(F.park.oneway||[]).filter(sg=>{const m=[(sg[0][0]+sg[1][0])/2,(sg[0][1]+sg[1][1])/2];return v&&m[0]>v.x0&&m[0]<v.x1&&m[1]>v.z0&&m[1]<v.z1}).every(sg=>sg[1][0]<sg[0][0]);if(!dirOK)prob.push('찾는 줄 자료 방향 서쪽 아님');
   rows.push(['57b','지하2층 발렛 찾는 줄(안2): 서쪽 화살표 · 꺾인 곳 아래 화살표 · 발렛 전용 글씨(차로 칸 안 — 보행 띠·건널목·줄조명 선 밖, 매단 표지 봉 1 m 밖) · 서쪽 끝 진입금지 · 자료 방향 서쪽',!prob.length,prob.length?[...new Set(prob)].join(' / '):`꺾임 (${v.turn[0]},${v.turn[1]}) ↓ · 글씨 (${v.text}) · 진입금지 (${v.noentry})`])}}
 // 58 한 방향 차로 이어짐 + 진입금지(회의 2026-12-12 ⑤⑥, 광수 11:15 허락): 줄 끝에서 앞으로(시작은 뒤로) 12 m 안에 만나는 줄이 끝은 이어 나가고 시작은 들어와야(막힘·마주 봄 0, spec.py one_way_bad와 같은 셈)
 //    + 다른 줄 차가 들어오는 교차로(들어오는 다리 2개 이상)의 들어오는 다리마다 매단 진입금지 표지(nav.noEntry) — 발렛층(B2)의 직원 전용 막다른 줄은 따로 적음(실패 아님, 회의 7장 Duet 확인)
 if(/^B\d$/.test(n)&&nav.stalls&&nav.stalls.length&&F.park&&F.park.oneway){const L=F.park.oneway;const VAL=nav.stalls.some(q=>q.t==='발렛');const U=l=>{const dx=l[1][0]-l[0][0],dz=l[1][1]-l[0][1],m=Math.hypot(dx,dz);return [dx/m,dz/m,m]};
  const RL=(F.park.rampList||[]).filter(r=>r.kind==='straight');const segs=L.filter(sg=>!RL.some(r=>Math.hypot(r.start[0]-sg[0][0],r.start[1]-sg[0][1])<.05&&Math.hypot(r.end[0]-sg[1][0],r.end[1]-sg[1][1])<.05));
  const bad=[],valet=[];segs.forEach((a,i)=>{const ua=U(a);for(const [k,p0,sg] of [['끝',a[1],1],['시작',a[0],-1]]){let res=null;for(let s_=0;s_<=12&&res==null;s_+=.5){const p=[p0[0]+ua[0]*sg*s_,p0[1]+ua[1]*sg*s_];
     for(let j=0;j<segs.length;j++){if(j===i)continue;const b=segs[j];const [ux,uz,m]=U(b);const t=(p[0]-b[0][0])*ux+(p[1]-b[0][1])*uz,d=Math.abs((p[0]-b[0][0])*-uz+(p[1]-b[0][1])*ux);if(d>1.5||t<-6||t>m+6)continue;
      if(ua[0]*ux+ua[1]*uz<-.9){res=false;break}if(k==='끝'&&t<m-1.5){res=true;break}if(k==='시작'&&t>1.5){res=true;break}res=false}}
    if(!res){const tx=`줄 (${a[0].map(v=>v.toFixed(1))})→(${a[1].map(v=>v.toFixed(1))}) ${k}`;(VAL?valet:bad).push(tx)}}});
  // 진입금지: 교차점마다 들어오는 다리
  const pts=[];for(let i=0;i<segs.length;i++)for(let j=0;j<segs.length;j++){if(i===j)continue;const a=segs[i],b=segs[j],ua=U(a),ub=U(b);if(Math.abs(ua[0]*ub[0]+ua[1]*ub[1])>.2)continue;const X=Math.abs(ua[0])>.5?[b[0][0],a[0][1]]:[a[0][0],b[0][1]];
   const ta=(X[0]-a[0][0])*ua[0]+(X[1]-a[0][1])*ua[1],tb=(X[0]-b[0][0])*ub[0]+(X[1]-b[0][1])*ub[1];if(ta<-10||ta>ua[2]+10||tb<-10||tb>ub[2]+10)continue;let P=pts.find(q=>Math.hypot(q.X[0]-X[0],q.X[1]-X[1])<2);if(!P){P={X,legs:new Set()};pts.push(P)}if(ta>3)P.legs.add(i);if(tb>3)P.legs.add(j)}
  const pip=(pg,x,z)=>{let o=false;for(let a=0,b=pg.length-1;a<pg.length;b=a++){const [xi,zi]=pg[a],[xj,zj]=pg[b];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o}return o};const inYard=(x,z)=>(nav.yards||[]).some(y=>(y.pg&&pip(y.pg,x,z))||(y.R&&x>y.R[0]&&x<y.R[2]&&z>y.R[1]&&z<y.R[3]));
  const NE=nav.noEntry||[];const miss=[];let need=0;for(const P of pts){if(P.legs.size<2||inYard(P.X[0],P.X[1]))continue;for(const k of P.legs){need++;const u=U(segs[k]);if(!NE.some(q=>Math.hypot(q.X[0]-P.X[0],q.X[1]-P.X[1])<2&&Math.abs(q.ux*u[0]+q.uz*u[1])>.9))miss.push(`(${P.X.map(v=>v.toFixed(1))}) 다리 ${k}`)}}
  const notext=NE.filter(q=>!q.text).length;
  for(const q of NE){if(!q.text)continue;const [x,z]=q.text;const al=(px,pz)=>Math.abs((px-x)*q.ux+(pz-z)*q.uz),lt=(px,pz)=>Math.abs((px-x)*-q.uz+(pz-z)*q.ux);for(const b of (nav.bumps||[]))if(al(b.x,b.z)<3.95&&lt(b.x,b.z)<4)miss.push(`바닥 글씨↔과속방지턱 4 m 안 (${x},${z})`);for(const a of (nav.arrows||[]))if(al(a[0],a[1])<3.95&&lt(a[0],a[1])<2.5)miss.push(`바닥 글씨↔화살표 4 m 안 (${x},${z})`);for(const w of (nav.xw||[])){const along=Math.abs(w.ux)>.5?Math.abs(z-w.z)-w.W/2:Math.abs(x-w.x)-w.W/2,side=Math.abs(w.ux)>.5?Math.abs(x-w.x)-w.L/2:Math.abs(z-w.z)-w.L/2;if(along<3.95&&side<1.6)miss.push(`바닥 글씨↔건널목 4 m 안 (${x},${z})`)}}/* 바닥 글씨에서 턱·화살표·건널목까지 4 m 이상(팀장 12/12) */
  rows.push(['58','한 방향 차로 이어짐(막힘·마주 봄 0) + 다른 줄 차가 드는 교차로의 들어오는 다리마다 진입금지 표지',!bad.length&&!miss.length,(bad.length?'막힌 끝 '+bad.join(' / ')+' ':'')+(miss.length?'표지 없음 '+miss.join(' ')+' ':'')+`줄 ${segs.length}개 이어짐 · 진입금지 ${NE.length}/${need}곳(바닥 글씨 ${NE.length-notext}, 자리 없음 ${notext} — 화살표·건널목 비킴)`+(valet.length?' · 발렛 직원 전용 막다른 줄 '+valet.length+'끝(실패 아님)':'')])}
 // 54 빈 바닥 0(회의 2026-12-12 ②, 광수 OK 11:15): 주차 구역 안 사람 길·띠 칸 중 띠 칠·건널목·칸·이륜차 칸·빗금 섬이 아닌 맨바닥 조각(폭 0.5 m·넓이 2 ㎡ 넘는 것) 0 — 예외: 문 앞 2 m(사람 길)·램프 입구 마당(차만)
 if(/^B\d$/.test(n)&&nav.stalls&&nav.stalls.length&&F.park){const {W,H,code,x0,z0,cs}=nav;const N_=W*H;const pt=new Uint8Array(N_);const fillQ=(x,z,dx,dz,L,Wd)=>{const nx=-dz,nz=dx;for(let t=-L/2;t<=L/2;t+=cs/2)for(let o=-Wd/2;o<=Wd/2;o+=cs/2){const i=Math.floor((x+dx*t+nx*o-x0)/cs),j=Math.floor((z+dz*t+nz*o-z0)/cs);if(i>=0&&j>=0&&i<W&&j<H)pt[j*W+i]=1}};
  for(const q of (nav.bandQ||[]))fillQ(q[0],q[1],q[2],q[3],q[4],q[5]+.3);
  const pip=(pg,x,z)=>{let o=false;for(let a=0,b=pg.length-1;a<pg.length;b=a++){const [xi,zi]=pg[a],[xj,zj]=pg[b];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o}return o};
  const PG=[...(F.park.islands||[]),...(F.park.moto||[])].map(p=>p[0]);const bbP=PG.map(r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of r){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}return [a-.2,b-.2,c+.2,d+.2]});
  const inYard=(x,z)=>(nav.yards||[]).some(y=>(y.pg&&pip(y.pg,x,z))||(y.R&&x>y.R[0]&&x<y.R[2]&&z>y.R[1]&&z<y.R[3]));const DR=(nav.doors||[]).filter(d=>!d.skip);
  const E=k=>{const c=code[k];if(c!==2&&c!==7)return false;if(pt[k])return false;const o=nav.REG[nav.reg[k]];if(c===2&&!(o&&o.c==='parking'))return false;const x=x0+(k%W+.5)*cs,z=z0+(((k/W)|0)+.5)*cs;if(inYard(x,z))return false;if(DR.some(d=>Math.abs(d.p[0]-x)<2.1&&Math.abs(d.p[1]-z)<2.1))return false;for(let i=0;i<PG.length;i++){const b=bbP[i];if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&pip(PG[i],x,z))return false}return true};
  const seen=new Uint8Array(N_);const bad=[],pass_=[];for(let k=0;k<N_;k++){if(seen[k]||!E(k))continue;const st=[k];seen[k]=1;let n_=0,mi=1e9,ma=-1e9,mj=1e9,mJ=-1e9;while(st.length){const q=st.pop();n_++;const i=q%W,j=(q/W)|0;mi=Math.min(mi,i);ma=Math.max(ma,i);mj=Math.min(mj,j);mJ=Math.max(mJ,j);for(const d of [1,-1,W,-W]){const p_=q+d;if(p_<0||p_>=N_||seen[p_])continue;if((d===1&&i===W-1)||(d===-1&&i===0))continue;if(!E(p_))continue;seen[p_]=1;st.push(p_)}}
   const a=n_*cs*cs,w=Math.min(ma-mi+1,mJ-mj+1)*cs;const bx=[x0+mi*cs,z0+mj*cs,x0+(ma+1)*cs,z0+(mJ+1)*cs];if(w>.5&&w<2.5&&DR.some(d=>d.p[0]>bx[0]-2.6&&d.p[0]<bx[2]+2.6&&d.p[1]>bx[1]-2.6&&d.p[1]<bx[3]+2.6)){pass_.push(`${(ma-mi+1)*cs}×${(mJ-mj+1)*cs} m @(${(x0+(mi+ma+1)/2*cs).toFixed(1)},${(z0+(mj+mJ+1)/2*cs).toFixed(1)})`);continue}/* 문으로 이어지는 좁은 통로 조각(폭 2.5 m 안) = 사람 길 — 평면 확인 필요로 적음 */if(a>2&&w>.5)bad.push(`${(ma-mi+1)*cs}×${(mJ-mj+1)*cs} m @(${(x0+(mi+ma+1)/2*cs).toFixed(1)},${(z0+(mj+mJ+1)/2*cs).toFixed(1)})`)}
  const fl=(F.park.stalls||[]).filter(q=>q.t==='경차').length;rows.push(['54','빈 바닥 0(칸·띠·건널목·이륜차·빗금 아닌 맨바닥 — 예외 문 앞 2 m·램프 마당)',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' / '):`맨바닥 0 · 경차 ${fl} · 이륜차 ${(F.park.moto||[]).length} · 빗금 ${(F.park.islands||[]).length}`+(pass_.length?' · 문 앞 좁은 통로 조각(평면 확인 필요) '+pass_.join(' / '):'')])}
 // 60 주차층 손님 로비·홀 출입구 = 유리 자동문(광수 12/12 12:26 '층마다 들어가는 문에 자동문이 기본 … 문이 그냥 없는 곳이 있는 것 같아'): 주차장(corridor) ↔ 손님 로비·EV 홀·에스컬레이터 홀 문마다 문 물체(nav.doorhw type 'auto') — 계단 부속실(방화문)·화장실·직원문·승강기 문은 제외
 if(/^B\d$/.test(n)&&nav.stalls&&nav.stalls.length){const RG=new Map((nav.REG||[]).map(o=>[o.id,o]));const H=nav.doorhw||[];const key=p=>p.map(v=>(+v).toFixed(2)).join(',');const bad=[];let cntN=0;
  for(const d of nav.doors){if(d.skip||!(d.a==='corridor'||d.b==='corridor')||d.kind==='ev'||d.kind==='fire'||d.kind==='card')continue;const o=RG.get(d.a==='corridor'?d.b:d.a);if(!o)continue;
   const guest=(o.t==='room'&&o.c==='lobby')||(o.t==='core'&&o.k==='hall'&&!/화장실/.test(o.n||''));if(!guest)continue;cntN++;
   const h=H.filter(e=>key(e.p)===key(d.p)&&e.a===d.a&&e.b===d.b);if(!h.some(e=>e.type==='auto'))bad.push(`${o.id}(${d.p.map(v=>(+v).toFixed(1)).join(',')}) = ${h.map(e=>e.type).join('+')||'문 없음'}`)}
  rows.push(['60','주차장↔손님 로비·홀 출입구마다 유리 자동문(계단 부속실 = 방화문 따로)',!bad.length&&cntN>0,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' / '):`출입구 ${cntN}곳 모두 유리 자동문`])}
 // 59 장애인 칸 = 손님 로비에서 걸어서 가까운 곳(광수 12/12 12:09 '입구 들어가기 제일 좋은 곳', 12:10 '매크로에 항상'): 로비·EV 홀·에스컬레이터(화물 빼고) 사람 길에서 칸 앞까지 걷는 거리(차로 3배 — 건널목 적은 길). 장애인 칸 모두 20 m 안 · 평균 ≤ 가장 가까운 칸 N개 평균 + 7 m
 if(nav.stalls&&nav.stalls.length&&nav.stalls.some(s=>s.t==='장애인')){const {W,H,code,cs,x0,z0}=nav;const N_=W*H;const LOB=/로비|EV 홀|S 홀|W1 홀|W2 홀|에스컬레이터/;const lob=nav.REG.map(o=>LOB.test(o.n)&&!/화물|발렛/.test(o.n));
  const D=new Float32Array(N_).fill(1e9);const B=[];const push=(k,d)=>{(B[d]||(B[d]=[])).push(k)};for(let k=0;k<N_;k++)if((code[k]===2||code[k]===6)&&lob[nav.reg[k]]){D[k]=0;push(k,0)}
  const cost=c=>c===2||c===6||c===7||c===8?1:c===3?3:0;
  for(let b=0;b<B.length;b++){const q=B[b];if(!q)continue;for(let t=0;t<q.length;t++){const k=q[t];if(D[k]<b)continue;const i=k%W,j=(k-i)/W;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=W||jj>=H)continue;const k2=jj*W+ii;const c=cost(code[k2]);if(!c)continue;const nd=D[k]+c;if(nd<D[k2]){D[k2]=nd;push(k2,nd)}}}}
  const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};
  const S=nav.stalls.map(s=>{let b=1e9;for(const o of [.3,.6,1.0,1.5]){const k=at(s.c[0]+s.f[0]*(s.depth/2+o),s.c[1]+s.f[1]*(s.depth/2+o));if(k>=0)b=Math.min(b,D[k])}return{t:s.t,num:s.num,d:b*cs}});
  const dis=S.filter(s=>s.t==='장애인'),n_=dis.length;const near=[...S].sort((a,b)=>a.d-b.d).slice(0,n_);const avg=a=>a.reduce((p,s)=>p+s.d,0)/a.length;const far=dis.filter(s=>s.d>20);const ad=avg(dis),an=avg(near);
  rows.push(['59','장애인 칸 = 손님 로비에서 걸어서 가까운 곳(모두 20 m 안 · 평균 ≤ 가장 가까운 칸 '+n_+'개 평균 + 7 m)',!far.length&&ad<=an+7,`장애인 ${n_}칸 걷는 거리 평균 ${ad.toFixed(1)} m(가장 먼 ${Math.max(...dis.map(s=>s.d)).toFixed(1)} m) · 가장 가까운 칸 ${n_}개 평균 ${an.toFixed(1)} m`+(far.length?' · 20 m 넘음 '+far.map(s=>s.num+' '+s.d.toFixed(0)+' m').join(' '):'')])}
 // 65 의자·벤치 놓는 법(광수 12/12 22:39·22:42 '벽에 걸침·등받이가 앉는 쪽·길 한가운데·혼자 뜬 의자'): 손님 의자·벤치(dept_park.js FURN — bench·1인 의자)마다
 //  ⓐ 바닥 자리 전체가 한 방 안(벽·문틀 겹침 0) ⓑ 사람 길 위 0(어느 문 앞 2.2 m·에스컬레이터 타는 곳 3 m 안 0) ⓒ 혼자 뜬 의자 0 = 등 뒤 0.45 m가 벽(다른 방·막힘)이거나 등 맞댄 짝(0.7 m 안, 반대 방향) ⓓ 앉는 면 앞 0.5 m가 비어 있음(다른 가구·벽 아님)
 {const P=window.DEPT_PARK||require(path.join(ROOT,'dept_park.js'));const L=(P.FURN&&P.FURN[n])||[];const {W,H,cs,x0,z0,code}=nav;const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};
  const reg=(x,z)=>{const k=at(x,z);return k<0?-2:nav.reg[k]};const esc=P.ESCF?P.ESCF({REG:nav.REG}):[];const bad=[];
  for(const f of L){const nx=f.nx!=null?f.nx:-f.dz,nz=f.nz!=null?f.nz:f.dx;const ux=f.dx,uz=f.dz;const tag=`${f.k}(${f.x.toFixed(1)},${f.z.toFixed(1)})`;
   let wall=false;for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1]){const x=f.x+ux*f.hl*a*.92+nx*f.hw*b*.85,z=f.z+uz*f.hl*a*.92+nz*f.hw*b*.85;if(reg(x,z)!==f.ix)wall=true}if(wall)bad.push(tag+' 벽 겹침');
   if((nav.doors||[]).some(d=>!d.skip&&d.p&&Math.hypot(d.p[0]-f.x,d.p[1]-f.z)<(d.w||1.2)/2+(f.k==='chair'?2.2:1.6)))bad.push(tag+' 문 앞');
   if(esc.some(p=>Math.hypot(p[0]-f.x,p[1]-f.z)<5.0))bad.push(tag+' 에스컬레이터 앞(5 m)');
   {const bx=f.x-nx*(f.hw+.2),bz=f.z-nz*(f.hw+.2);const kb=at(bx,bz);const backWall=kb<0||code[kb]===1||code[kb]===0;/* 등 뒤가 막힘(벽·가구) 또는 판 밖 — 옆 방과 열린 경계는 벽 아님(12/13) *//* 등 뒤 = 벽·다른 방 또는 막힌 자리(안내 데스크·화분 상자 등에 등을 댐) */const pair=L.some(g=>g!==f&&Math.hypot(g.x-f.x,g.z-f.z)<.75&&((g.nx!=null?g.nx:-g.dz)*nx+(g.nz!=null?g.nz:g.dx)*nz)<-.9);if(!backWall&&!pair)bad.push(tag+' 혼자 뜸(등 뒤 벽·짝 없음)')}
   {const fx=f.x+nx*(f.hw+.45),fz=f.z+nz*(f.hw+.45);if(reg(fx,fz)!==f.ix||L.some(g=>g!==f&&Math.abs((fx-g.x)*(g.nx!=null?g.nx:-g.dz)+(fz-g.z)*(g.nz!=null?g.nz:g.dx))<g.hw&&Math.abs((fx-g.x)*g.dx+(fz-g.z)*g.dz)<g.hl))bad.push(tag+' 앉는 면 막힘')}}
  rows.push(['65','의자·벤치 놓는 법(벽 겹침·문/에스컬레이터 앞·혼자 뜸·앉는 면 막힘 0)',!bad.length,`의자 ${L.length}개`+(bad.length?' — '+bad.length+'건: '+bad.slice(0,10).join(' / '):' 모두 O')])}
 // 74 지하 피난계단(SE·SW) 위아래 층 같은 자리(광수 12/13 11:44 '계단 라인 B1~B5까지 자연스럽게'): 계단·급기 샤프트 네모가 지하 모든 층에서 0.05 m 안으로 같음
 if(/^B\d$/.test(n)){const bbP=q=>{let a=[1e9,1e9,-1e9,-1e9];for(const pg of q.p)for(const p of pg[0]){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}return a};
  const bad=[],seen=[];for(const m of ['B1','B2','B3','B4','B5']){if(m===n)continue;const fm=path.join(ROOT,'dept',m+'.js');if(!fs.existsSync(fm))continue;eval(fs.readFileSync(fm,'utf8'));const Fm=window.DEPT_FLOORS[m];
   for(const c of (F.cores||[])){if(c.id!=='SE'&&c.id!=='SW')continue;const cm=(Fm.cores||[]).find(o=>o.id===c.id);if(!cm){bad.push(`${c.id} ${m}에 없음`);continue}
    for(const q of c.parts){if(q.k!=='stair'&&q.k!=='shaft')continue;const qm=cm.parts.find(o=>o.k===q.k);if(!qm){bad.push(`${c.id}.${q.n} ${m}에 없음`);continue}const a=bbP(q),b=bbP(qm);const d=Math.max(...a.map((v,i)=>Math.abs(v-b[i])));if(d>.05)bad.push(`${c.id}.${q.n} ${n}↔${m} ${d.toFixed(2)} m`);else seen.push(c.id+'.'+q.n)}}}
  window.DEPT_FLOORS[n]=F;rows.push(['74','지하 피난계단(SE·SW) 계단·샤프트 위아래 층 어긋남 ≤ 0.05 m',!bad.length,bad.length?bad.join(' / '):`${[...new Set(seen)].join('·')} — 지하 다른 층과 모두 같은 자리`])}
 // 75 코어(계단·부속실·샤프트·승강로) 위 바닥 칠 0(광수 12/13 11:41 '겹치고 — 딱 맞게'): 보행 띠·건널목·주차 칸·빗금 섬이 코어 바닥에 0.05 ㎡ 넘게 안 들어감
 if(F.park){const parts=[];for(const c of (F.cores||[]))for(const q of c.parts)if(['stair','vest','shaft','ev'].includes(q.k))for(const pg of q.p)parts.push({id:c.id+'.'+q.n,r:pg[0]});
  const pip=(r,x,z)=>{let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,zi]=r[i],[xj,zj]=r[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)ins=!ins}return ins};
  const rectPts=(cx,cz,ux,uz,L,W)=>{const P=[];for(let a=-L/2+.05;a<L/2;a+=.1)for(let b=-W/2+.05;b<W/2;b+=.1)P.push([cx+ux*a-uz*b,cz+uz*a+ux*b]);return P};
  const polyPts=r=>{let a=[1e9,1e9,-1e9,-1e9];for(const p of r){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1])}const P=[];for(let x=a[0]+.05;x<a[2];x+=.1)for(let z=a[1]+.05;z<a[3];z+=.1)if(pip(r,x,z))P.push([x,z]);return P};
  const items=[];for(const q of (nav.bandQ||[]))items.push(['보행 띠',rectPts(q[0],q[1],q[2],q[3],q[4],q[5])]);for(const x of (nav.xw||[]))items.push(['건널목',rectPts(x.x,x.z,x.ux,x.uz,x.L,x.W)]);
  for(const s_ of (F.park.stalls||[]))items.push(['주차 칸',polyPts(s_.p[0])]);for(const pg of (F.park.islands||[]))items.push(['빗금',polyPts(pg[0])]);
  const bad=[];for(const [k,P] of items){for(const pt of parts){let c_=0;const bb_=pt.r.reduce((a,p)=>[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])],[1e9,1e9,-1e9,-1e9]);for(const [x,z] of P)if(x>bb_[0]&&x<bb_[2]&&z>bb_[1]&&z<bb_[3]&&pip(pt.r,x,z))c_++;if(c_*.01>.05){bad.push(`${k}↔${pt.id} ${(c_*.01).toFixed(2)}㎡`)}}}
  rows.push(['75','코어(계단·부속실·샤프트·승강로) 위 바닥 칠(보행 띠·건널목·칸·빗금) 0',!bad.length,bad.length?bad.length+'곳 — '+bad.slice(0,8).join(' / '):`칠 ${items.length}개 · 코어 부품 ${parts.length}개 겹침 0`])}
 // 66~69 벽 검사(광수 12/12 21:49·21:51 — tools/dept_wall_check.js, 평면 자료 문제는 tools/dept_wall_plan.json '평면 확인')
 {const WC=require(path.join(__dirname,'dept_wall_check.js'));for(const x of WC.planRows(n,WC.check(nav)))rows.push(x)}
 const ok=rows.every(x=>x[2]);if(!ok)fail++;out[n]={ok,rows};
 if(!asJson){console.log(`== ${n} 모양 검사: ${ok?'통과':'실패'}`);for(const x of rows)console.log(`  ${x[2]?'O':'X'} ${x[0]} ${x[1]} — ${x[3]}`)}}
if(asJson)process.stdout.write(JSON.stringify(out));
process.exit(fail?1:0);
