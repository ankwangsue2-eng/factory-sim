// 백화점 층 만들기(dept_build.js) — 2026-12-11. 이웃 사옥(jyp.js) 안을 층별로 보는 백화점(dept.js가 부름).
// 순수 함수: DEPT_BUILD.build(THREE, 층자료) → {group, nav, labels, stat}. 브라우저·node(tools/dept_check.js) 둘 다 씀.
// 원칙(광수 2026-12-11): 3D와 길찾기 지도를 **같은 자료·같은 함수**에서 한 번에 만듦.
//  - 3D 부품을 넣는 함수(box·cyl·wall …)는 넣는 순간 길찾기 격자에 '막힘'을 자동으로 찍음(blk 끄는 건 바닥 칠·문 판처럼 밟는 것만).
//  - 격자 0.25 m, 칸 종류(NAV.C): 0 바닥 밖 · 1 막힘 · 2 사람 길 · 3 차로(차만) · 4 주차 칸 · 5 직원 전용(카드 문) · 6 연결점(문·계단·EV·에스컬레이터·다리) · 7 보행 띠 · 8 건널목
//  - 주차층: 차로(복도) 가장자리 1.8 m = 초록 보행 띠(모든 주차 칸 앞에 닿음), 가운데 = 차만. 사람은 건널목으로만 차로를 건넘(건널목은 문 앞 + 끊긴 보행 띠를 잇게 자동 배치).
//    띠·건널목은 바닥에 칠한 것(물리 막힘 아님) — nav.drive(1 차로 전체 6 m·램프, 2 주차 칸)로 차는 돌 때 띠 위도 지남(사람 우선).
//  - 검사 DEPT_BUILD.check(nav): 문마다 사람 길로 이어짐(손님 1.8 m·직원 1.2 m 폭), 서는 곳이 막힘 위 아님, 주차 칸마다 보행 띠에 닿음, 걷는 곳이 한 덩어리.
// 화면 자르기: 고른 층 벽은 1.2 m에서 자름(복지관 층 보기와 같음, 잘린 윗면은 짙은 색). 설비·계단은 제 높이.
(function(G){'use strict';
const WALLH=1.2,TW=.2,TWO=.35;
const C={NONE:0,BLK:1,WALK:2,LANE:3,STALL:4,STAFF:5,LINK:6,BAND:7,XWALK:8};
const STAFF_CAT=new Set(['mech','store','staff','dock']);
const COL={slab:'#a7aaa5',slabSide:'#8d8f8a',lane:'#7f8a85',band:'#4c9a68',bandLine:'#eef3ee',stall:'#b3b6b0',line:'#f2f2ee',dis:'#2f6db5',ev:'#2f9e5b',arrow:'#f4f4f0',zebra:'#f2f2ee',
 wall:'#cdc9c0',wallTop:'#3e4248',wallO:'#b7b3aa',door:'#5b6066',fire:'#9c3b2e',steel:'#b9c0c7',
 mech:'#8f9496',store:'#b8b1a2',wc:'#dfe3e6',hall:'#cfd3d6',vest:'#c9cdd0',stair:'#9aa0a6',stairStep:'#b5b9bd',evPit:'#3a3e44',evCar:'#d9d4c8',shaft:'#8d9093',
 col:'#c9c9c4',colBand:'#e3b21a',colBand2:'#2a2a2a',ramp:'#6f7a76',rampWall:'#c2beb5',curb:'#e3b21a'};
const rng=seed=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};

function build(T,F,opt){opt=opt||{};const CS=opt.cs||.25;const t0=(typeof performance!=='undefined'?performance:Date).now();
 const LC=h=>{const c=new T.Color(h);return c.convertSRGBToLinear?c.convertSRGBToLinear():c};const CC=new Map();const col=h=>{let c=CC.get(h);if(!c){c=LC(h);CC.set(h,c)}return c};
 const R=rng(hash(F.n));const park=!!F.park;
 const walkC=c=>c===C.WALK||c===C.STAFF||c===C.LINK||c===C.BAND||c===C.XWALK;
 // ---------- 격자 ----------
 let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;for(const pg of F.plate)for(const p of pg[0]){bx0=Math.min(bx0,p[0]);bz0=Math.min(bz0,p[1]);bx1=Math.max(bx1,p[0]);bz1=Math.max(bz1,p[1])}
 const gx0=Math.floor(bx0)-1,gz0=Math.floor(bz0)-1,W=Math.ceil((bx1+1-gx0)/CS),H=Math.ceil((bz1+1-gz0)/CS),N=W*H;
 const reg=new Int16Array(N).fill(-2),code=new Uint8Array(N),blk=new Uint8Array(N),sid=new Int16Array(N),ramp=new Uint8Array(N);
 const cx=i=>gx0+(i+.5)*CS,cz=j=>gz0+(j+.5)*CS,ci=x=>Math.floor((x-gx0)/CS),cj=z=>Math.floor((z-gz0)/CS);
 const at=(x,z)=>{const i=ci(x),j=cj(z);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 // 다각형 채우기(짝홀 규칙, 칸 가운데 기준): rings = [바깥, 구멍…]
 function fill(rings,fn){let z0=1e9,z1=-1e9;for(const r of rings)for(const p of r){z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  const j0=Math.max(0,cj(z0)-1),j1=Math.min(H-1,cj(z1)+1);const xs=[];
  for(let j=j0;j<=j1;j++){const z=cz(j);xs.length=0;for(const r of rings)for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];if((a[1]<=z)!==(b[1]<=z))xs.push(a[0]+(z-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){const i0=Math.max(0,Math.ceil((xs[k]-gx0)/CS-.5)),i1=Math.min(W-1,Math.floor((xs[k+1]-gx0)/CS-.5));for(let i=i0;i<=i1;i++)fn(j*W+i)}}}
 const pip=(rings,x,z)=>{let ins=false;for(const r of rings)for(let k=0,l=r.length-1;k<r.length;l=k++){const a=r[k],b=r[l];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins};
 // ---------- 구역(방·코어·복도) ----------
 const REG=[{t:'corr',n:'복도',open:true}];
 for(const pg of F.plate)fill(pg,k=>reg[k]=-1);
 for(const pg of F.corr.p)fill(pg,k=>reg[k]=0);
 const ROOM=new Map(),PART=new Map();
 for(const r of F.rooms){const ix=REG.length;const o={t:'room',id:r.id,n:r.n,c:r.c,open:park&&r.c==='parking',staff:STAFF_CAT.has(r.c),r,ix};REG.push(o);ROOM.set(r.id,o);for(const pg of r.p)fill(pg,k=>reg[k]=ix)}
 for(const c of F.cores)for(const q of c.parts){const ix=REG.length;const o={t:'core',id:c.id+'.'+q.n,core:c.id,n:q.n,k:q.k,sv:q.sv,open:false,staff:false,q,ix};REG.push(o);PART.set(o.id,o);for(const pg of q.p)fill(pg,k=>reg[k]=ix)}
 const regAt=(x,z)=>{const k=at(x,z);return k<0?-2:reg[k]};
 const isOpen=r=>r>=0&&REG[r].open;
 // 벽을 어느 쪽에 세울지: 걷는 곳(복도·홀·부속실·화장실·손님 방)은 평면 넓이 그대로 두고, 벽 두께는 승강기·계단·샤프트·직원 방 쪽으로(평면 폭 = 실제 걷는 폭). 걷는 곳끼리는 얇은 칸막이 0.1 m 가운데
 const prio=r=>{if(r<0)return 0;const o=REG[r];if(o.open)return 3;if(o.t==='core')return ({hall:2,vest:2,wc:2})[o.k]||0;return o.staff?1:2};
 if(park){F.park.stalls.forEach((s,i)=>fill(s.p,k=>sid[k]=i+1));for(const k in F.park.ramps)fill(F.park.ramps[k],q=>ramp[q]=1)}
 // ---------- 3D 모으개(재질별 한 덩어리, 꼭짓점 색) ----------
 const ACC=()=>({p:[],n:[],c:[]});const A={solid:ACC(),paint:ACC(),dark:ACC()};const nav3d=!opt.navOnly;
 const V3=(x,y,z)=>[x,y,z];
 function face(a,pts,nr,h){if(!nav3d)return;const c=col(h);const e1=[pts[1][0]-pts[0][0],pts[1][1]-pts[0][1],pts[1][2]-pts[0][2]],e2=[pts[2][0]-pts[0][0],pts[2][1]-pts[0][1],pts[2][2]-pts[0][2]];
  const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const flip=cr[0]*nr[0]+cr[1]*nr[1]+cr[2]*nr[2]<0;
  const idx=pts.length===4?(flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]):(flip?[0,2,1]:[0,1,2]);for(const q of idx){const p=pts[q];a.p.push(p[0],p[1],p[2]);a.n.push(nr[0],nr[1],nr[2]);a.c.push(c.r,c.g,c.b)}}
 // 막힘 찍기: 가운데(x,z)·방향(dx,dz 단위)·반길이 hl·반폭 hw. 폭 쪽은 반 칸 넓혀(얇은 벽도 틈 없게), 길이 쪽은 ext만큼
 function stamp(x,z,dx,dz,hl,hw,ext){if(ext===undefined)ext=CS/2;const nx=-dz,nz=dx,eL=hl+ext,eW=hw+CS/2;const r=Math.abs(dx)*eL+Math.abs(nx)*eW,s=Math.abs(dz)*eL+Math.abs(nz)*eW;
  const i0=Math.max(0,ci(x-r)),i1=Math.min(W-1,ci(x+r)),j0=Math.max(0,cj(z-s)),j1=Math.min(H-1,cj(z+s));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=cx(i)-x,pz=cz(j)-z;if(Math.abs(px*dx+pz*dz)<=eL&&Math.abs(px*nx+pz*nz)<=eW)blk[j*W+i]=1}}
 // 방향 상자(바닥 빼고 5면). o: {blk:false 이면 안 찍음, top:윗면 색, acc}
 function obox(x,z,dx,dz,L,Wd,y0,h,cs,o){o=o||{};const a=o.acc||A.solid;const hl=L/2,hw=Wd/2,nx=-dz,nz=dx;
  const P=(u,v,y)=>V3(x+dx*u+nx*v,y,z+dz*u+nz*v);const y1=y0+h;
  const c00=[-hl,-hw],c10=[hl,-hw],c11=[hl,hw],c01=[-hl,hw];
  face(a,[P(...c00,y1),P(...c10,y1),P(...c11,y1),P(...c01,y1)],[0,1,0],o.top||cs);
  const sides=[[c00,c10,[-nx,0,-nz]],[c10,c11,[dx,0,dz]],[c11,c01,[nx,0,nz]],[c01,c00,[-dx,0,-dz]]];
  for(const [p,q,nr] of sides){if(o.noEnds&&(nr[0]===dx&&nr[2]===dz||nr[0]===-dx&&nr[2]===-dz))continue;face(a,[P(...p,y0),P(...q,y0),P(...q,y1),P(...p,y1)],nr,cs)}
  if(o.blk!==false)stamp(x,z,dx,dz,hl,hw,o.ext)}
 const box=(x0,z0,x1,z1,y0,h,cs,o)=>obox((x0+x1)/2,(z0+z1)/2,1,0,Math.abs(x1-x0),Math.abs(z1-z0),y0,h,cs,o);
 function cyl(x,z,r,y0,h,cs,o){o=o||{};const a=o.acc||A.solid;const seg=o.seg||10,y1=y0+h;for(let s=0;s<seg;s++){const a0=s/seg*Math.PI*2,a1=(s+1)/seg*Math.PI*2,am=(a0+a1)/2;
   face(a,[V3(x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r),V3(x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[Math.cos(am),0,Math.sin(am)],cs);
   face(a,[V3(x,y1,z),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[0,1,0],o.top||cs)}
  if(o.blk!==false)stamp(x,z,1,0,r,r)}
 // 바닥 칠(밟는 것 — 막힘 안 찍음): 다각형 rings를 y 높이에
 function paintPoly(rings,y,h,a){if(!nav3d)return;a=a||A.paint;const ct=rings[0].map(p=>new T.Vector2(p[0],p[1])),hs=rings.slice(1).map(r=>r.map(p=>new T.Vector2(p[0],p[1])));
  const all=[...ct,...hs.flat()];const tris=T.ShapeUtils.triangulateShape(ct,hs);const c=col(h);
  for(const t of tris){let [p,q,r]=t.map(i=>all[i]);const yN=(q.y-p.y)*(r.x-p.x)-(q.x-p.x)*(r.y-p.y);if(yN<0){const s=q;q=r;r=s}for(const v of [p,q,r]){a.p.push(v.x,y,v.y);a.n.push(0,1,0);a.c.push(c.r,c.g,c.b)}}}
 const paintQ=(x,z,dx,dz,L,Wd,y,h,a)=>{const hl=L/2,hw=Wd/2,nx=-dz,nz=dx;const P=(u,v)=>V3(x+dx*u+nx*v,y,z+dz*u+nz*v);face(a||A.paint,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,1,0],h)};
 const LABELS=[];const label=(t,x,z,o)=>LABELS.push(Object.assign({t,x,z,y:WALLH+.25,w:Math.min(7.5,2.2+t.length*.8),kind:'sign'},o||{}));
 const LINKS=[];const SPOTS=[];
 // ---------- 바닥판(두께 0.3) ----------
 for(const pg of F.plate){paintPoly(pg,0,COL.slab,A.solid);for(const r of pg){const ccw=area(r)>0;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   let nr=[dz/l,0,-dx/l];const mx=(a[0]+b[0])/2+nr[0]*.2,mz=(a[1]+b[1])/2+nr[2]*.2;if(F.plate.some(q=>pip(q,mx,mz)))nr=[-nr[0],0,-nr[2]];
   face(A.solid,[V3(a[0],0,a[1]),V3(b[0],0,b[1]),V3(b[0],-.3,b[1]),V3(a[0],-.3,a[1])],nr,COL.slabSide)}}}
 function area(r){let s=0;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
 // 구역 바닥 칠
 const FLOORC={mech:COL.mech,store:COL.store,staff:COL.store,dock:COL.store};const PARTC={wc:COL.wc,hall:COL.hall,vest:COL.vest,stair:COL.stair,ev:COL.evPit,shaft:COL.shaft,esc:COL.hall};
 if(park)for(const pg of F.corr.p)paintPoly(pg,.006,COL.lane);
 for(const o of REG)if(o.t==='room'&&FLOORC[o.c])for(const pg of o.r.p)paintPoly(pg,.006,FLOORC[o.c]);else if(o.t==='core'&&PARTC[o.k])for(const pg of o.q.p)paintPoly(pg,.006,PARTC[o.k]);
 // ---------- 칸 종류 1차 ----------
 for(let k=0;k<N;k++){const r=reg[k];let c;if(r===-2)c=C.NONE;else if(r===-1)c=C.BLK;else{const o=REG[r];
   if(o.t==='corr')c=park?C.LANE:C.WALK;else if(o.t==='room'){if(o.c==='parking')c=sid[k]?C.STALL:C.BAND;else if(o.r.vd)c=C.BLK;else c=o.staff?C.STAFF:C.WALK}
   else c={stair:C.LINK,ev:C.LINK,esc:C.LINK,shaft:C.BLK}[o.k]||C.WALK}
  if(ramp[k])c=C.LANE;code[k]=c}
 // 주차 방 안 칸 아닌 곳: 작은 틈(기둥 줄 사이 등, 6 ㎡ 미만) = 막힘(설 데가 아님), 넓은 남은 곳(곡선 모서리) = 사람 길(맨 콘크리트)
 if(park){const seen=new Uint8Array(N),q=new Int32Array(N);for(let k=0;k<N;k++){if(seen[k]||code[k]!==C.BAND)continue;let h=0,t=0;q[t++]=k;seen[k]=1;while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!seen[nk]&&code[nk]===C.BAND){seen[nk]=1;q[t++]=nk}}}
   let wide=false;for(let m=0;m<t&&!wide;m++){const c=q[m],i=c%W,j=(c/W)|0;const KW=Math.round(.5/CS);let ok=i>=KW&&j>=KW&&i<W-KW&&j<H-KW;for(let b=-KW;b<=KW&&ok;b++)for(let a=-KW;a<=KW&&ok;a++)if(code[(j+b)*W+i+a]!==C.BAND&&!seen[(j+b)*W+i+a])ok=false;if(ok)wide=true}
   const v=(t*CS*CS<6||!wide)?C.BLK:C.WALK;for(let m=0;m<t;m++)code[q[m]]=v}}
 // ---------- 벽(구역 경계에서 자동) ----------
 const DOORS=F.doors.map(d=>Object.assign({},d,{used:false,kind:doorKind(d)}));
 function doorKind(d){const A_=PART.get(d.a)||ROOM.get(d.a),B_=PART.get(d.b)||ROOM.get(d.b);const ks=[A_,B_].filter(Boolean);
  if(ks.some(o=>o.k==='ev'))return 'ev';if(ks.some(o=>o.staff))return 'card';if(ks.some(o=>o.k==='stair'||o.k==='vest'))return 'fire';return 'open'}
 const WSEG=[];const WH=new Map();const hk=(x,z)=>Math.round(x/.3)+','+Math.round(z/.3);
 const wallNear=(x,z,dx,dz)=>{const i=Math.round(x/.3),j=Math.round(z/.3);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=WH.get((i+a)+','+(j+b));if(l)for(const w of l)if(Math.hypot(w[0]-x,w[1]-z)<.16&&Math.abs(w[2]*dz-w[3]*dx)<.2)return true}return false};
 const rings=[];for(const pg of F.plate)for(const r of pg)rings.push(r);for(const pg of F.corr.p)for(const r of pg)rings.push(r);for(const o of REG)if(o.t!=='corr')for(const pg of (o.r||o.q).p)for(const r of pg)rings.push(r);
 for(const r of rings)for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const dx0=b[0]-a[0],dz0=b[1]-a[1],L=Math.hypot(dx0,dz0);if(L<.05)continue;const dx=dx0/L,dz=dz0/L,nx=-dz,nz=dx;
  const n=Math.max(1,Math.ceil(L/.5)),pl=L/n;let run=null;const runs=[];
  for(let s=0;s<n;s++){const u=(s+.5)*pl,mx=a[0]+dx*u,mz=a[1]+dz*u;const rA=regAt(mx+nx*.3,mz+nz*.3),rB=regAt(mx-nx*.3,mz-nz*.3);
   let need=!(rA===rB||(isOpen(rA)&&isOpen(rB))||(rA===-2&&rB===-2));if(need&&wallNear(mx,mz,dx,dz))need=false;
   let side=0,t=TW;if(rA===-2||rB===-2){t=TWO;side=rA===-2?1:-1}else{const pa=prio(rA),pb=prio(rB);if(pa>=2&&pb>=2)t=.1;else if(pa>pb)side=-1;else if(pb>pa)side=1}
   if(need){const key=hk(mx,mz);(WH.get(key)||WH.set(key,[]).get(key)).push([mx,mz,dx,dz]);if(run&&run.side===side&&run.t===t)run.u1=u+pl/2;else{run={u0:u-pl/2,u1:u+pl/2,side,t,rA,rB};runs.push(run)}}else run=null}
  for(const w of runs){// 문 자르기
   let segs=[[w.u0,w.u1,0,0]];for(const d of DOORS){if(d.b==='outside'&&F.y<0||d.skip)continue;const px=d.p[0]-a[0],pz=d.p[1]-a[1];const off=px*nx+pz*nz,s=px*dx+pz*dz;if(Math.abs(off)>.45||s<w.u0-d.w/2||s>w.u1+d.w/2)continue;
    {const k1=at(d.p[0]+nx*.6,d.p[1]+nz*.6),k2=at(d.p[0]-nx*.6,d.p[1]-nz*.6);if((k1>=0&&sid[k1])||(k2>=0&&sid[k2])){d.skip='주차 칸 쪽으로 난 문 — 안 뚫음(다른 문 있음)';continue}}
    d.used=true;d.dir=[dx,dz];const c0=s-d.w/2,c1=s+d.w/2;const ns=[];for(const g of segs){if(c1<=g[0]||c0>=g[1]){ns.push(g);continue}if(c0>g[0])ns.push([g[0],c0,g[2],1]);if(c1<g[1])ns.push([c1,g[1],1,g[3]])}segs=ns}
   for(const g of segs){const u0=g[0],u1=g[1];if(u1-u0<.03)continue;const um=(u0+u1)/2,mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;
    WSEG.push([mx,mz,dx,dz,u1-u0,w.t]);obox(mx,mz,dx,dz,u1-u0,w.t,0,WALLH,w.t>TW?COL.wallO:COL.wall,{top:COL.wallTop,ext:(g[2]||g[3])?0:CS/2})}}}
 // ---------- 문: 문턱 칠·문틀·연결점 ----------
 for(const d of DOORS){if(d.skip)continue;if(d.b==='outside'&&F.y<0){d.skip='지하 바깥문(흙 쪽) — 안 뚫음';continue}if(!d.used){d.skip='벽 없음(열린 경계)';LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card',open:1});continue}
  const [dx,dz]=d.dir,nx=-dz,nz=dx;paintQ(d.p[0],d.p[1],dx,dz,d.w,.5,.012,d.kind==='fire'?COL.fire:COL.door);
  for(const s of [-1,1])obox(d.p[0]+dx*(d.w/2+.04)*s,d.p[1]+dz*(d.w/2+.04)*s,dx,dz,.08,.3,0,WALLH+.02,d.kind==='fire'?COL.fire:COL.door,{blk:false});
  if(d.kind==='ev'){/* 승강기 문(닫힌 스테인리스) — 연결점이라 막힘 아님 */obox(d.p[0],d.p[1],dx,dz,d.w,.06,0,WALLH,COL.steel,{blk:false})}
  if(d.kind==='card'){obox(d.p[0]+dx*(d.w/2+.25),d.p[1]+dz*(d.w/2+.25),dx,dz,.12,.42,1.0,.16,'#30343a',{blk:false})}
  // 연결점 칸(문 폭 × 0.6)
  {const hl=d.w/2,hw=.3;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(d.p[1]-s));j<=Math.min(H-1,cj(d.p[1]+s));j++)for(let i=Math.max(0,ci(d.p[0]-r));i<=Math.min(W-1,ci(d.p[0]+r));i++){const px=cx(i)-d.p[0],pz=cz(j)-d.p[1];if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*nx+pz*nz)<=hw){const k=j*W+i;if(code[k]!==C.NONE)code[k]=C.LINK}}}
  LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card'});SPOTS.push({n:'문 '+d.a+'↔'+d.b,p:d.p})}
 // ---------- 코어 속: 계단·승강기·화장실·샤프트 ----------
 const bb=rs=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of rs[0]){x0=Math.min(x0,p[0]);z0=Math.min(z0,p[1]);x1=Math.max(x1,p[0]);z1=Math.max(z1,p[1])}return[x0,z0,x1,z1]};
 const doorsOf=id=>DOORS.filter(d=>d.a===id||d.b===id);
 for(const o of REG){if(o.t!=='core')continue;const b=bb(o.q.p[0]);const [x0,z0,x1,z1]=b;const w=x1-x0,l=z1-z0;const vl=(F.vl||[]).find(v=>v.id===o.id);
  if(o.k==='stair'){const ax=w>l?'x':'z';const L=Math.max(w,l),S=Math.min(w,l);const ds=doorsOf(o.id);const dp=ds.length?ds[0].p:[(x0+x1)/2,(z0+z1)/2];
   const lo=ax==='x'?x0:z0,hi=ax==='x'?x1:z1,dpos=ax==='x'?dp[0]:dp[1];const fromLo=dpos-lo<hi-dpos;const dfar=fromLo?dpos-lo:hi-dpos;const Ld=Math.min(L/2,Math.max(1.8,dfar+(ds.length?ds[0].w/2:0)+.1)),Lm=1.8,Lf=L-Ld-Lm;
   const rise=F.h/2,nst=Math.max(6,Math.round(rise/.17)),tr=Lf/nst,sh=rise/nst,fw=(S-TW)/2;const sgn=fromLo?1:-1,u0=fromLo?lo+Ld:hi-Ld;
   const Pt=(u,v)=>ax==='x'?[u,v]:[v,u];const vlo=ax==='x'?z0:x0;// v: 짧은 쪽
   for(let s=0;s<nst;s++){const ua=u0+sgn*s*tr,ub=ua+sgn*tr;const [ax0,az0]=Pt(Math.min(ua,ub),vlo),[ax1,az1]=Pt(Math.max(ua,ub),vlo+fw);box(ax0,az0,ax1,az1,0,(s+1)*sh,COL.stairStep,{blk:false,top:s%2?'#c2c6ca':COL.stairStep})}
   {const um=fromLo?hi-Lm:lo;const [ax0,az0]=Pt(um,vlo),[ax1,az1]=Pt(um+Lm,vlo+S);box(ax0,az0,ax1,az1,0,rise,COL.stairStep,{blk:false,top:'#c2c6ca'})}/* 가운데 층계참 */
   const s2=Math.min(4,nst);for(let s=0;s<s2;s++){const ub0=(fromLo?hi-Lm:lo+Lm)-sgn*s*tr,ub1=ub0-sgn*tr;const [ax0,az0]=Pt(Math.min(ub0,ub1),vlo+fw+TW),[ax1,az1]=Pt(Math.max(ub0,ub1),vlo+S);box(ax0,az0,ax1,az1,rise,(s+1)*sh,COL.stairStep,{blk:false,top:s%2?'#c2c6ca':COL.stairStep})}/* 둘째 줄 첫 계단 몇 개(잘린 모습) */
   for(let s=0;s<nst;s++){const ua=u0+sgn*s*tr,ub=ua+sgn*tr;const [ax0,az0]=Pt(Math.min(ua,ub),vlo+fw),[ax1,az1]=Pt(Math.max(ua,ub),vlo+fw+TW);box(ax0,az0,ax1,az1,0,(s+1)*sh+.9,COL.wall,{top:COL.wallTop})}/* 가운데 칸막이(난간 높이로 계단 따라 오름) */
   const sp=Pt(fromLo?lo+Ld/2:hi-Ld/2,vlo+S/2);SPOTS.push({n:o.id+' 계단참',p:sp});LINKS.push({k:'stair',id:o.id,core:o.core,p:sp,vl:vl&&vl.fl});label((o.core)+' 계단',(x0+x1)/2,(z0+z1)/2,{y:rise+.4})}
  else if(o.k==='ev'){const ds=doorsOf(o.id);const c=[(x0+x1)/2,(z0+z1)/2];const here=R()<.35;if(here)box(x0+.25,z0+.25,x1-.25,z1-.25,0,.08,COL.evCar,{blk:false});
   SPOTS.push({n:o.id,p:c});LINKS.push({k:'ev',id:o.id,core:o.core,sv:o.sv,p:c,door:ds[0]&&ds[0].p,vl:vl&&vl.fl,card:/카드/.test(o.sv)})}
  else if(o.k==='shaft'){/* 설비 샤프트: 속이 찬 상자(잘린 윗면 짙게) */for(const pg of o.q.p){const bx=bb(pg);if(Math.abs(polyArea(pg[0])-(bx[2]-bx[0])*(bx[3]-bx[1]))<.5)box(bx[0]+.1,bx[1]+.1,bx[2]-.1,bx[3]-.1,0,WALLH,COL.shaft,{top:'#2e3236'});else rasterSolid(o.ix,COL.shaft)}}
  else if(o.k==='wc')wcFix(o,b);
  else if(o.k==='esc'){LINKS.push({k:'esc',id:o.id,p:[(x0+x1)/2,(z0+z1)/2],vl:vl&&vl.fl})}
  if(o.k==='ev'&&!LABELS.some(q=>q.core===o.core&&q.ev)){const evs=REG.filter(q=>q.t==='core'&&q.core===o.core&&q.k==='ev'&&!/화물|비상/.test(q.n));if(evs.length){let sx=0,sz=0;for(const q of evs){const bq=bb(q.q.p[0]);sx+=(bq[0]+bq[2])/2;sz+=(bq[1]+bq[3])/2}label(o.core+' 엘리베이터',sx/evs.length,sz/evs.length,{core:o.core,ev:1})}}}
 function polyArea(r){return Math.abs(area(r))}
 // 다각형이 네모가 아닌 속 찬 곳: 격자 줄마다 이어진 칸을 상자로
 function rasterSolid(ix,h){for(let j=0;j<H;j++){let s=-1;for(let i=0;i<=W;i++){const on=i<W&&reg[j*W+i]===ix;if(on&&s<0)s=i;if(!on&&s>=0){box(gx0+s*CS,gz0+j*CS,gx0+i*CS,gz0+(j+1)*CS,0,WALLH,h,{top:'#2e3236'});s=-1}}}}
 // 화장실: 문에서 먼 쪽 긴 벽을 따라 칸막이(깊이 1.4), 문 쪽 다른 긴 벽에 세면대 2개(문에서 1.8 m 비움)
 function wcFix(o,b){const [x0,z0,x1,z1]=b,w=x1-x0,l=z1-z0;const ds=doorsOf(o.id);if(!ds.length||polyArea(o.q.p[0][0])<(w*l)*.85)return;const dp=ds[0].p;
  const ax=w>l?'x':'z',L=Math.max(w,l),S=Math.min(w,l);if(S<3.0)return;const lo=ax==='x'?x0:z0,hi=ax==='x'?x1:z1;const fromLo=(ax==='x'?dp[0]:dp[1])-lo<hi-(ax==='x'?dp[0]:dp[1]);
  const vlo=ax==='x'?z0:x0,vhi=ax==='x'?z1:x1;const Pt=(u,v)=>ax==='x'?[u,v]:[v,u];const gap=(ds[0].w||1.8)+.6,us=fromLo?lo+gap:lo+.25,ue=fromLo?hi-.25:hi-gap;const n=Math.floor((ue-us)/1.0);if(n<1)return;
  const dv=ax==='x'?dp[1]:dp[0];const stallV=Math.abs(dv-vlo)>Math.abs(vhi-dv)?[vlo+.12,vlo+1.45]:[vhi-1.45,vhi-.12];const sinkV=stallV[0]<(vlo+vhi)/2?[vhi-.62,vhi-.12]:[vlo+.12,vlo+.62];
  for(let s=0;s<n;s++){const u=us+(ue-us-n)/2+s;const [a0,b0]=Pt(u,stallV[0]),[a1,b1]=Pt(u+1,stallV[1]);box(Math.min(a0,a1)+.02,Math.min(b0,b1),Math.max(a0,a1)-.02,Math.max(b0,b1),0,.05,'#d6dadf',{blk:true});
   const [p0,q0]=Pt(u,stallV[0]),[p1,q1]=Pt(u+.04,stallV[1]);box(Math.min(p0,p1),Math.min(q0,q1),Math.max(p0,p1),Math.max(q0,q1),.1,1.5,'#7fa1b8',{blk:false});
   const cu=u+.5,cv=(stallV[0]+stallV[1])/2+(stallV[0]<(vlo+vhi)/2?-.35:.35);const [tx,tz]=Pt(cu,cv);box(tx-.2,tz-.2,tx+.2,tz+.2,0,.42,'#f4f4f2',{blk:false})}
  {const [p0,q0]=Pt(us+(ue-us-n)/2+n,stallV[0]),[p1,q1]=Pt(us+(ue-us-n)/2+n+.04,stallV[1]);box(Math.min(p0,p1),Math.min(q0,q1),Math.max(p0,p1),Math.max(q0,q1),.1,1.5,'#7fa1b8',{blk:false})}
  const su0=fromLo?hi-1.7:lo+.2,su1=fromLo?hi-.2:lo+1.7;const [s0,t0]=Pt(su0,sinkV[0]),[s1,t1]=Pt(su1,sinkV[1]);box(Math.min(s0,s1),Math.min(t0,t1),Math.max(s0,s1),Math.max(t0,t1),0,.85,'#e9e6df',{top:'#f6f5f2'});
  label(/여자/.test(o.n)?'여자 화장실':/남자/.test(o.n)?'남자 화장실':'화장실',(x0+x1)/2,(z0+z1)/2,{bg:'#2b4e7e'})}
 // ---------- 방 속 설비(이름으로) — 가장 큰 네모(벽에서 0.5 m 안)에서 둘레 1.2 m 비우고 ----------
 function maxRect(ix,m){const k=Math.ceil(m/CS);const inR=new Uint8Array(N);for(let q=0;q<N;q++)inR[q]=reg[q]===ix&&!blk[q]?1:0;
  const ok=new Uint8Array(N);const ps=new Int32Array((W+1)*(H+1));for(let j=0;j<H;j++)for(let i=0;i<W;i++)ps[(j+1)*(W+1)+i+1]=inR[j*W+i]+ps[j*(W+1)+i+1]+ps[(j+1)*(W+1)+i]-ps[j*(W+1)+i];
  const S=(a,b,c,d)=>ps[d*(W+1)+c]-ps[b*(W+1)+c]-ps[d*(W+1)+a]+ps[b*(W+1)+a];for(let j=k;j<H-k;j++)for(let i=k;i<W-k;i++)if(S(i-k,j-k,i+k+1,j+k+1)===(2*k+1)*(2*k+1))ok[j*W+i]=1;
  const ht=new Int32Array(W);let best=null,ba=0;for(let j=0;j<H;j++){for(let i=0;i<W;i++)ht[i]=ok[j*W+i]?ht[i]+1:0;const st=[];for(let i=0;i<=W;i++){const h=i<W?ht[i]:0;let s=i;while(st.length&&st[st.length-1][1]>=h){const [p,hh]=st.pop();const a=hh*(i-p);if(a>ba){ba=a;best=[p,j-hh+1,i,j+1]}s=p}st.push([s,h])}}
  return best&&[gx0+best[0]*CS,gz0+best[1]*CS,gx0+best[2]*CS,gz0+best[3]*CS]}
 const SVC=1.2;
 for(const o of REG){if(o.t!=='room'||o.c==='parking')continue;let R0=maxRect(o.ix,.5);if(!R0)continue;const nm=o.n;
  const cxm=(R0[0]+R0[2])/2,czm=(R0[1]+R0[3])/2;let I=[R0[0]+SVC-.3,R0[1]+SVC-.3,R0[2]-SVC+.3,R0[3]-SVC+.3];let iw=I[2]-I[0],il=I[3]-I[1];
  if((iw<1.2||il<1.2)&&o.staff){const R1=maxRect(o.ix,.25);if(R1)R0=R1;/* 작은 설비실: 문 쪽 한 면만 1.2 m 비우고(사람이 서서 다루는 쪽) 나머지는 벽에 붙임(0.45 m) */const ds=DOORS.filter(d=>(d.a===o.id||d.b===o.id)&&!d.skip);const dp=ds.length?ds[0].p:[cxm,czm];
   const sh=[.05,.05,.05,.05];for(const d of (ds.length?ds:[{p:dp}])){const q=d.p;const dd=[Math.abs(q[0]-R0[0]),Math.abs(q[1]-R0[1]),Math.abs(R0[2]-q[0]),Math.abs(R0[3]-q[1])];sh[dd.indexOf(Math.min(...dd))]=SVC-.55}/* 문마다 그 쪽 면은 1.2 m 비움 */
   I=[R0[0]+sh[0],R0[1]+sh[1],R0[2]-sh[2],R0[3]-sh[3]];iw=I[2]-I[0];il=I[3]-I[1]}
  if(opt.dbg)console.log(nm,R0.map(v=>v.toFixed(1)).join(","),"I",I.map(v=>v.toFixed(1)).join(","));if(!/저수조|소화수조|물탱크/.test(nm))label(nm.replace(/-\d+$/,''),cxm,czm,{bg:o.staff?'#5a4632':'#2b4e7e'});/* 물탱크 방은 탱크마다 이름 */if(iw<.6||il<.6)continue;const hmax=Math.min(F.h-.7,3.0);
  if(/저수조|소화수조|물탱크/.test(nm)){const ax=iw>il;const L=ax?iw:il;const n=L>9?2:1;const seg=(L-(n-1)*SVC)/n;for(let s=0;s<n;s++){const a0=(ax?I[0]:I[1])+s*(seg+SVC),a1=a0+seg;const r=ax?[a0,I[1],a1,I[3]]:[I[0],a0,I[2],a1];tank(r,hmax,s===0?'저수조':'소화수조')}}
  else if(/발전기/.test(nm)){const ax=iw>=il;const cxm=(I[0]+I[2])/2,czm=(I[1]+I[3])/2;const L=Math.min(ax?iw:il,4.4),D=Math.min(ax?il:iw,1.7);const r=ax?[cxm-L/2,czm-D/2,cxm+L/2,czm+D/2]:[cxm-D/2,czm-L/2,cxm+D/2,czm+L/2];genset(r,ax)}
  else if(/냉동기|보일러|기계실/.test(nm)){const ax=iw>=il;const cxm=(I[0]+I[2])/2,czm=(I[1]+I[3])/2;const L=ax?iw:il,D=Math.min(ax?il:iw,1.4);if(L>=2.2){const n=L>5?2:1;const seg=(L-(n-1)*1.2)/n;for(let s=0;s<n;s++){const a0=(ax?I[0]:I[1])+s*(seg+1.2),a1=a0+seg;const r=ax?[a0,czm-D/2,a1,czm+D/2]:[cxm-D/2,a0,cxm+D/2,a1];s===0?chiller(r,ax):boiler(r)}}else boiler([cxm-.6,czm-.6,cxm+.6,czm+.6])}
  else if(/집수정|펌프|저류조/.test(nm)){sump(I)}
  else if(/전기실|수변전/.test(nm)){const ax=iw>=il;const L=ax?iw:il;if(L>=2){const D=Math.min(ax?il:iw,1.0);const r=ax?[I[0],I[1],I[2],I[1]+D]:[I[0],I[1],I[0]+D,I[3]];cabRow(r,ax,.8,2.1,'#c9ced3','#5b6168',.8)}else cabRow(I,iw>=il,Math.min(iw,il),2.1,'#c9ced3','#5b6168',.8)}
  else if(/통신|방재/.test(nm)){const ax=iw>=il;let v=ax?I[1]:I[0];const v1=ax?I[3]:I[2];let n=0;while(v+.9<=v1+.01&&n<6){const r=ax?[I[0],v,I[2],v+.9]:[v,I[1],v+.9,I[3]];if(n===0)cabRow(r,ax,.9,1.2,'#d9d4cc','#b02a2a',1.4,'방재 반');else cabRow(r,ax,.9,2.0,'#23272c','#3c4249',.6,n===1?'통신 랙':null);v+=.9+SVC;n++}}
  else if(/공조/.test(nm)){const ax=iw>=il;const L=Math.min(ax?iw:il,4.5),D=Math.min(ax?il:iw,1.6);const c0=[(I[0]+I[2])/2,(I[1]+I[3])/2];const r=ax?[c0[0]-L/2,c0[1]-D/2,c0[0]+L/2,c0[1]+D/2]:[c0[0]-D/2,c0[1]-L/2,c0[0]+D/2,c0[1]+L/2];
   box(r[0],r[1],r[2],r[3],0,.2,'#3b3f44');box(r[0]+.05,r[1]+.05,r[2]-.05,r[3]-.05,.2,Math.min(1.9,F.h-1),'#b8c4cc',{top:'#a3b0b9'});const dx=ax?r[0]+.4:c0[0],dz=ax?c0[1]:r[1]+.4;box(dx-.3,dz-.3,dx+.3,dz+.3,2.1,F.h-2.2,'#9aa4ab',{blk:false});label('공조기',c0[0],c0[1],{y:2.4,bg:'#5a4632'})}
  else if(/창고|보관/.test(nm)){if(Math.min(iw,il)>=.6&&Math.max(iw,il)>=1.5)racks(I,iw>il)}}
 function tank(r,h,nm){const [x0,z0,x1,z1]=r;box(x0,z0,x1,z1,0,.15,'#5d6166');box(x0+.05,z0+.05,x1-.05,z1-.05,.15,h,'#c9d4dc',{top:'#b7c3cc'});
  const ax=x1-x0>z1-z0;for(let u=(ax?x0:z0)+1;u<(ax?x1:z1)-.3;u+=1){if(ax){box(u-.03,z0,u+.03,z0+.06,.15,h,'#a9b6bf',{blk:false});box(u-.03,z1-.06,u+.03,z1,.15,h,'#a9b6bf',{blk:false})}else{box(x0,u-.03,x0+.06,u+.03,.15,h,'#a9b6bf',{blk:false});box(x1-.06,u-.03,x1,u+.03,.15,h,'#a9b6bf',{blk:false})}}
  box(x0+.05,z0+.05,x1-.05,z1-.05,.15+h*.5-.03,.06,'#a9b6bf',{blk:false});/* 가운데 띠 */const lx=ax?x0+.6:x0-.12,lz=ax?z0-.12:z0+.6;box(lx-.2,lz-.05,lx+.2,lz+.05,0,h+.4,'#e3b21a',{blk:false});
  label(nm,(x0+x1)/2,(z0+z1)/2,{y:h+.5,bg:'#5a4632'})}
 function genset(r,ax){const [x0,z0,x1,z1]=r;box(x0,z0,x1,z1,0,.25,'#3b3f44');const L=ax?x1-x0:z1-z0;const P=(u,v0,v1,y0,h,c,o)=>ax?box(x0+u[0],z0+v0,x0+u[1],z0+v1,y0,h,c,o):box(x0+v0,z0+u[0],x0+v1,z0+u[1],y0,h,c,o);const D=ax?z1-z0:x1-x0;
  P([.1,L*.68],.1,D-.1,.25,1.45,'#d9a21e',{top:'#e3b33a'});P([L*.7,L-.1],.05,D-.05,.25,1.6,'#2c3035',{top:'#4a4f55'});/* 라디에이터 */
  const ex=ax?[x0+L*.35,(z0+z1)/2]:[(x0+x1)/2,z0+L*.35];cyl(ex[0],ex[1],.14,1.7,F.h-1.9,'#8a8f95',{blk:false,seg:8});P([.3,.9],D+.25,D+.85,0,1.1,'#7d8288');/* 연료 탱크 */}
 // 함(분전반·랙) 한 줄: r 네모 안, ax 방향으로 폭 w씩 나눔. 앞면에 띠(문 손잡이 색)
 function cabRow(r,ax,D,h,cs,cf,w,lab){const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0;const n=Math.max(1,Math.floor(L/w));const ww=L/n;
  for(let i=0;i<n;i++){const a=(ax?x0:z0)+i*ww;const b=ax?[a+.02,z0,a+ww-.02,z1]:[x0,a+.02,x1,a+ww-.02];box(b[0],b[1],b[2],b[3],0,h,cs,{top:'#8d9399'});
   const f=ax?[b[0]+.08,z1,b[2]-.08,z1+.03]:[x1,b[1]+.08,x1+.03,b[3]-.08];box(f[0],f[1],f[2],f[3],.3,h-.5,cf,{blk:false})}
  if(lab)label(lab,(x0+x1)/2,(z0+z1)/2,{y:h+.5,bg:'#5a4632'})}
 function chiller(r,ax){const [x0,z0,x1,z1]=r;box(x0,z0,x1,z1,0,.2,'#3b3f44');box(x0+.05,z0+.05,x1-.05,z1-.05,.2,1.5,'#7fa3bd',{top:'#9bb8cc'});const cx_=(x0+x1)/2,cz_=(z0+z1)/2;cyl(ax?x0+.4:cx_,ax?cz_:z0+.4,.12,1.7,F.h-1.9,'#4f86c6',{blk:false,seg:8});cyl(ax?x1-.4:cx_,ax?cz_:z1-.4,.12,1.7,F.h-1.9,'#c65a4f',{blk:false,seg:8})}
 function boiler(r){const [x0,z0,x1,z1]=r;const c=[(x0+x1)/2,(z0+z1)/2],rr=Math.min(x1-x0,z1-z0)/2-.05;cyl(c[0],c[1],rr,0,Math.min(2.2,F.h-1),'#b8432f',{seg:14,top:'#9a3a2a'});cyl(c[0],c[1],.1,2.2,F.h-2.4,'#8a8f95',{blk:false,seg:8})}
 function sump(I){const [x0,z0,x1,z1]=I;const pw=Math.min(3,x1-x0-1.2),pl=Math.min(2.4,z1-z0);const px0=x0,pz0=z0;
  box(px0,pz0,px0+pw,pz0+pl,0,.05,'#1d2024',{top:'#1d2024'});/* 집수정(덮개 격자) */for(let u=px0+.15;u<px0+pw;u+=.3)box(u-.02,pz0,u+.02,pz0+pl,.05,.02,'#e3b21a',{blk:false});
  for(let s=0;s<3;s++){const x=px0+pw*(s+.5)/3;cyl(x,pz0+pl*.5,.2,.07,.9,'#2f6fae',{blk:false,seg:10});cyl(x,pz0+pl*.5,.06,.97,F.h-1.6,'#8a8f95',{blk:false,seg:6})}
  if(x1-px0-pw>1.6){box(x1-.6,z0,x1,z0+Math.min(2,z1-z0),0,1.9,'#d6d6cf',{top:'#c2c2bb'})}/* 제어반 */}
 function racks(I,ax){const [x0,z0,x1,z1]=I;const D=.6,G=1.2;let v=ax?z0:x0;const v1=ax?z1:x1;let k=0;
  while(v+D<=v1+.01){const r=ax?[x0,v,x1,v+D]:[v,z0,v+D,z1];const L=ax?x1-x0:z1-z0;box(r[0],r[1],r[2],r[3],0,.05,'#e07b1f');
   for(const y of [.05,.75,1.45])box(r[0],r[1],r[2],r[3],y,.04,'#9aa0a6',{blk:false});for(let u=0;u+.5<L;u+=.55){if(R()<.25)continue;const hh=.3+R()*.3;for(const y of [.09,.79]){if(R()<.3)continue;const b0=ax?[x0+u+.05,v+.05,x0+u+.5,v+D-.05]:[v+.05,z0+u+.05,v+D-.05,z0+u+.5];box(b0[0],b0[1],b0[2],b0[3],y,hh,R()<.5?'#b98b55':'#c9a06a',{blk:false})}}
   for(let u=0;u<=L+.01;u+=L/Math.max(1,Math.round(L/2.4))){const p=ax?[x0+Math.min(u,L-.06),v]:[v,z0+Math.min(u,L-.06)];box(p[0],p[1],p[0]+(ax?.06:D),p[1]+(ax?D:.06),0,1.9,'#e07b1f',{blk:false})}
   v+=D+G;k++}}
 // ---------- 주차: 칸 선·장애인/전기차 칸·기둥·램프·보행 띠·건널목·화살표·세운 차 ----------
 const CARS=[];let XW_OUT=[];
 if(park){const P=F.park;
  P.stalls.forEach((s,i)=>{const r=s.p[0];const fillC=s.t==='장애인'?COL.dis:s.t==='전기차'?COL.ev:null;paintPoly(s.p,.008,fillC||COL.stall);
   // 앞(차로 쪽) 변 찾기 → 나머지 3변에 흰 선
   let fr=-1;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;
    const o1=regAt(mx+nx*.4,mz+nz*.4),o2=regAt(mx-nx*.4,mz-nz*.4);if(o1===0||o2===0){fr=k;break}}
   for(let k=0;k<r.length;k++){if(k===fr)continue;const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.1,.014,COL.line)}
   const bx=bb([r]),w=bx[2]-bx[0],l=bx[3]-bx[1],c=[(bx[0]+bx[2])/2,(bx[1]+bx[3])/2],alongX=w>l;
   if(s.t)LABELS.push({t:s.t==='장애인'?'장애인':'EV 충전',x:c[0],z:c[1],y:.016,w:2.0,kind:'paint',rot:alongX?0:Math.PI/2,fg:'#ffffff'});
   if(s.t==='전기차'){/* 충전기: 칸 뒤쪽 끝(차로 반대) */let back=null;if(fr>=0){const a=r[fr],b=r[(fr+1)%r.length];const fm=[(a[0]+b[0])/2,(a[1]+b[1])/2];back=[2*c[0]-fm[0],2*c[1]-fm[1]];const dx=c[0]-fm[0],dz=c[1]-fm[1],dl=Math.hypot(dx,dz)||1;back=[back[0]-dx/dl*.25,back[1]-dz/dl*.25]}
    if(back)box(back[0]-.18,back[1]-.18,back[0]+.18,back[1]+.18,0,1.4,'#e8ece9',{top:'#2f9e5b'})}
   const pr=s.t==='장애인'?.3:s.t==='전기차'?.5:.58;if(R()<pr)CARS.push({x:c[0],z:c[1],rot:alongX?0:Math.PI/2,c:R(),flip:R()<.5});
   // 서는 곳: 칸 가운데(차 옆)
   SPOTS.push({n:'주차 '+(i+1),p:c,stall:i+1})});
  // 기둥(0.7) — 3칸마다. 노란·검은 띠(모서리 보호)
  for(const r of P.cols){const b=bb([r]);box(b[0],b[1],b[2],b[3],0,WALLH,COL.col,{top:COL.wallTop});box(b[0]-.02,b[1]-.02,b[2]+.02,b[3]+.02,.15,.35,COL.colBand,{blk:false});box(b[0]-.02,b[1]-.02,b[2]+.02,b[3]+.02,.5,.25,COL.colBand2,{blk:false})}
  // 램프: 남쪽 끝 = 이 층, 북쪽 끝 = 위층(층고만큼). 들어감 = 내려옴(화살표 남쪽), 나감 = 올라감(화살표 북쪽). 차로 4.0 m + 양쪽 연석 0.3·벽 0.2
  for(const k in P.ramps){const rb=bb(P.ramps[k]);const [x0,z0,x1,z1]=rb;const rise=F.ya!=null?F.ya-F.y:F.h,L=z1-z0;const yAt=z=>rise*(z1-z)/L;const xa=x0+.5,xb=x1-.5;
   const nU=[0,L/Math.hypot(L,rise),rise/Math.hypot(L,rise)];
   if(!F.pb){// 맨 아래층: 경사판 밑이 꽉 찬 쐐기
    face(A.solid,[V3(xa,yAt(z0),z0),V3(xb,yAt(z0),z0),V3(xb,0,z1),V3(xa,0,z1)],nU,COL.ramp);
    for(const [x,s] of [[xa,-1],[xb,1]])face(A.solid,[V3(x,0,z1),V3(x,yAt(z0),z0),V3(x,0,z0)],[s,0,0],COL.slabSide);face(A.solid,[V3(xa,0,z0),V3(xb,0,z0),V3(xb,yAt(z0),z0),V3(xa,yAt(z0),z0)],[0,0,-1],COL.slabSide)}
   else{// 가운데 층: 올라가는 판(두께 0.3, 밑으로 차가 지나감) + 바닥 밑으로 내려가는 판(북쪽 끝 = 이 층, 남쪽 = 아래층). 같은 줄에 층마다 판이 한 장씩 겹쳐 쌓임
    const t=.3;face(A.solid,[V3(xa,yAt(z0),z0),V3(xb,yAt(z0),z0),V3(xb,0,z1),V3(xa,0,z1)],nU,COL.ramp);
    for(const [x,s] of [[xa,-1],[xb,1]])face(A.solid,[V3(x,yAt(z0)-t,z0),V3(x,yAt(z0),z0),V3(x,0,z1),V3(x,Math.max(-t,0-t),z1)],[s,0,0],COL.slabSide);
    face(A.solid,[V3(xa,yAt(z0)-t,z0),V3(xb,yAt(z0)-t,z0),V3(xb,yAt(z0),z0),V3(xa,yAt(z0),z0)],[0,0,-1],COL.slabSide);
    face(A.solid,[V3(xa,yAt(z0)-t,z0),V3(xa,-t,z1),V3(xb,-t,z1),V3(xb,yAt(z0)-t,z0)],[0,-nU[1],-nU[2]].map((v,i)=>i===1?-nU[1]:v),COL.slabSide);/* 판 밑면 */
    const drop=F.y-F.yb,yD=z=>-drop*(z-z0)/L;const nD=[0,L/Math.hypot(L,drop),-drop/Math.hypot(L,drop)];
    face(A.solid,[V3(xa,0,z0),V3(xb,0,z0),V3(xb,yD(z1),z1),V3(xa,yD(z1),z1)],nD,COL.ramp);
    for(const [x,s] of [[x0+.2,1],[x1-.2,-1]])face(A.solid,[V3(x,0,z0),V3(x,yD(z1),z1),V3(x,0,z1)],[s,0,0],COL.rampWall);/* 내려가는 굴 옆벽 */
    const dn=/들어감/.test(k);for(const f of [.3,.7]){const z=z0+L*f;arrow((x0+x1)/2,z,0,dn?1:-1,yD(z)+.02,1.0)}}
   // 연석·벽(경사 따라, 1 m 조각)
   const n=Math.ceil(L/1);for(let s=0;s<n;s++){const za=z0+s*L/n,zb=za+L/n,zm=(za+zb)/2;for(const [cx_,cw,h,cl] of [[x0+.1,.2,1.1,COL.rampWall],[x1-.1,.2,1.1,COL.rampWall],[x0+.35,.3,.15,COL.curb],[x1-.35,.3,.15,COL.curb]])box(cx_-cw/2,za,cx_+cw/2,zb,yAt(zb),h+(yAt(za)-yAt(zb)),cl,{top:cl===COL.curb?cl:COL.wallTop,blk:true,ext:0})}
   // 화살표(경사 위)
   const down=/들어감/.test(k);for(const f of [.25,.55,.85]){const z=z0+L*f;arrow((x0+x1)/2,z,0,down?1:-1,yAt(z)+.02,1.0)}
   label(down?'들어감 ↓ 내려옴':'나감 ↑ 올라감',(x0+x1)/2,z0+L*.5,{y:rise*.5+1.6,bg:down?'#1f5fbf':'#c62828'});
   LINKS.push({k:'ramp',dir:down?'in':'out',lo:[(x0+x1)/2,z1],hi:[(x0+x1)/2,z0],rise});SPOTS.push({n:'램프 아래 끝',p:[(x0+x1)/2,z1-1.5],car:1})}
  // 보행 띠: 복도(차로) 둘레 변마다 안쪽 1.8 m(램프 둘레 빼고). 볼록 모서리는 1.8 m 늘려 이어지게
  const inRamp=(x,z)=>{for(const k in P.ramps){const b=bb(P.ramps[k]);if(x>b[0]-.3&&x<b[2]+.3&&z>b[1]-.3&&z<b[3]+.3)return true}return false};
  const BW=1.8;const BANDQ=[];
  for(const pg of F.corr.p)for(const r of pg)for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;let nx=-dz,nz=dx;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   if(inRamp(mx,mz))continue;if(regAt(mx+nx*.3,mz+nz*.3)!==0){nx=-nx;nz=-nz}if(regAt(mx+nx*.3,mz+nz*.3)!==0)continue;
   const ext=e=>{const p=e<0?a:b,sg=e;const qx=p[0]+dx*sg*.9+nx*.9,qz=p[1]+dz*sg*.9+nz*.9;return regAt(qx,qz)===0&&!inRamp(qx,qz)?BW:0};const e0=ext(-1),e1=ext(1);
   const u0=-e0,u1=L+e1;const ux=a[0]+dx*(u0+u1)/2+nx*BW/2,uz=a[1]+dz*(u0+u1)/2+nz*BW/2;BANDQ.push([ux,uz,dx,dz,u1-u0,BW,nx,nz])}
  for(const q of BANDQ){const [x,z,dx,dz,L,Wd,nx,nz]=q;// 격자: 차로 칸만 보행 띠로
   const hl=L/2,hw=Wd/2;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(z-s));j<=Math.min(H-1,cj(z+s));j++)for(let i=Math.max(0,ci(x-r));i<=Math.min(W-1,ci(x+r));i++){const px=cx(i)-x,pz=cz(j)-z;if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*-dz+pz*dx)<=hw){const k2=j*W+i;if(code[k2]===C.LANE&&!ramp[k2])code[k2]=C.BAND}}
   paintQ(x,z,dx,dz,L,Wd,.010,COL.band);paintQ(x+nx*(Wd/2-.06),z+nz*(Wd/2-.06),dx,dz,L,.12,.013,COL.bandLine)}
  // 건널목 ① 문 앞: 코어·방 문(복도 쪽)에서 차로를 곧게 건너 맞은편 보행 띠까지
  const XW=[];
  const tryCross=(x,z,ux,uz,wid,why)=>{// (x,z)에서 (ux,uz) 방향으로: 보행 띠 → 차로 → 보행 띠
   let s=0,st=-1,en=-1;for(;s<30;s+=CS/2){const k=at(x+ux*s,z+uz*s);if(k<0)return null;const c=code[k];if(st<0){if(c===C.LANE){st=s}else if(c!==C.BAND&&c!==C.LINK&&c!==C.WALK&&c!==C.XWALK)return null}else if(c!==C.LANE){if(c===C.BAND||c===C.XWALK){en=s;break}return null}}
   if(st<0||en<0||en-st>12)return null;// 옆으로도 폭만큼 모두 차로인지
   const nx=-uz,nz=ux;for(let v=-wid/2+.15;v<=wid/2-.15;v+=CS){for(let s2=st+.15;s2<en-.15;s2+=CS){const k=at(x+ux*s2+nx*v,z+uz*s2+nz*v);if(k<0||(code[k]!==C.LANE&&code[k]!==C.XWALK)||ramp[k])return null}}
   const m=(st+en)/2;XW.push({x:x+ux*m,z:z+uz*m,ux,uz,L:en-st+.1,W:wid,why});return true};
  for(const d of DOORS){if(d.skip||!d.dir)continue;const A_=PART.get(d.a)||ROOM.get(d.a),B_=d.b==='corridor';if(!B_||!A_||(A_.t==='room'&&A_.c==='parking'))continue;
   const [dx,dz]=d.dir;let ux=-dz,uz=dx;if(regAt(d.p[0]+ux*.5,d.p[1]+uz*.5)!==0){ux=-ux;uz=-uz}tryCross(d.p[0],d.p[1],ux,uz,Math.max(2.4,d.w+.6),'문 '+d.a)}
  for(const x of XW)markX(x);
  // 건널목 ② 끊긴 보행 띠 잇기: 걷는 덩어리가 여럿이면, 서로 다른 덩어리를 가장 짧게 잇는 곧은 건널목(폭 2.4 m)을 하나씩 더함
  if(opt.xw){for(const x of opt.xw)if(x.why==='보행 띠 잇기'){XW.push(x);markX(x)}}else for(let it=0;it<40;it++){const cp=comps();if(cp.n<=1)break;const best=crossCand(cp);if(!best)break;XW.push(best);markX(best)}
  XW_OUT=XW.map(x=>({x:x.x,z:x.z,ux:x.ux,uz:x.uz,L:x.L,W:x.W,why:x.why}));
  for(const x of XW){// 칠: 흰 줄무늬(차 가는 방향과 나란)
   const n=Math.max(2,Math.floor(x.L/.9));for(let s=0;s<n;s++){const u=-x.L/2+(s+.5)*x.L/n;paintQ(x.x+x.ux*u,x.z+x.uz*u,-x.uz,x.ux,x.W,.45,.014,COL.zebra)}}
  // 한 방향 화살표(차로 가운데, 약 15 m마다)
  for(const sg of P.oneway){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;for(let u=6;u<L-4;u+=15){const x=a[0]+dx*u,z=a[1]+dz*u;const k=at(x,z);if(k<0||code[k]!==C.LANE)continue;arrow(x,z,dx,dz,.016,1.0)}}
  function markX(x){const nx=-x.uz,nz=x.ux;for(let v=-x.W/2;v<=x.W/2;v+=CS/2)for(let s=-x.L/2;s<=x.L/2;s+=CS/2){const k=at(x.x+x.ux*s+nx*v,x.z+x.uz*s+nz*v);if(k>=0&&code[k]===C.LANE&&!ramp[k])code[k]=C.XWALK}}
  function crossCand(cp){// 줄마다 차로 칸 구간 [i0,i1]의 양끝이 서로 다른 덩어리 → 같은 끝 덩어리 짝으로 이어진 줄이 2.4 m 넘게 모이면 후보
   let best=null;for(const ax of [0,1]){const U=ax?H:W,Vn=ax?W:H;const idx=(u,v)=>ax?u*W+v:v*W+u;/* ax 0: 가로 줄(v=j) 따라 u=i */
    const runs=new Map();for(let v=0;v<Vn;v++){let u=0;while(u<U){if(code[idx(u,v)]!==C.LANE||ramp[idx(u,v)]){u++;continue}let e=u;while(e<U&&code[idx(e,v)]===C.LANE&&!ramp[idx(e,v)])e++;
      if(u>0&&e<U){const ca=cp.id[idx(u-1,v)],cb=cp.id[idx(e,v)];if(ca>0&&cb>0&&ca!==cb&&(e-u)*CS<=10){const key=Math.min(ca,cb)+','+Math.max(ca,cb)+','+u+','+e;(runs.get(key)||runs.set(key,[]).get(key)).push(v)}}u=e}}
    for(const [key,vs] of runs){vs.sort((p,q)=>p-q);let s=0;for(let k=1;k<=vs.length;k++){if(k===vs.length||vs[k]!==vs[k-1]+1){const len=k-s;if(len*CS>=2.6){const [,,u0,u1]=key.split(',').map(Number);const vm=vs[s+(len>>1)];const Lr=(u1-u0)*CS;
        const score=Lr+Math.abs(len*CS-2.6)*.01;if(!best||score<best.score){const um=gx0;const c0=ax?[cx(vm),gz0+(u0+u1)/2*CS]:[gx0+(u0+u1)/2*CS,cz(vm)];best={x:c0[0],z:c0[1],ux:ax?0:1,uz:ax?1:0,L:Lr+.1,W:2.4,why:'보행 띠 잇기',score}}}s=k}}}}
   return best}
  // 세운 차(가벼운 인스턴스 2개: 몸체 색 + 유리·바퀴)
 }
 function arrow(x,z,dx,dz,y,s){const nx=-dz,nz=dx;paintQ(x-dx*.45*s,z-dz*.45*s,dx,dz,1.5*s,.35*s,y,COL.arrow);const tip=[x+dx*1.0*s,z+dz*1.0*s],b1=[x+dx*.25*s+nx*.55*s,z+dz*.25*s+nz*.55*s],b2=[x+dx*.25*s-nx*.55*s,z+dz*.25*s-nz*.55*s];
  if(typeof y==='number')face(A.paint,[V3(tip[0],y,tip[1]),V3(b1[0],y,b1[1]),V3(b2[0],y,b2[1])],[0,1,0],COL.arrow)}
 // 걷는 덩어리(사람이 서는 칸: 2·5·6·7·8) 번호
 function comps(){const id=new Int32Array(N);let n=0;const q=new Int32Array(N);const sizes=[0];for(let k=0;k<N;k++){if(id[k]||!walkC(code[k]))continue;n++;let h=0,t=0;q[t++]=k;id[k]=n;let sz=0;
   while(h<t){const c=q[h++];sz++;const i=c%W,j=(c/W)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!id[nk]&&walkC(code[nk])&&!blk[nk]){id[nk]=n;q[t++]=nk}}}sizes.push(sz)}
  // 아주 작은 덩어리(벽 틈 몇 칸)는 따로 셈
  return{id,n:sizes.filter(s=>s*CS*CS>.75).length,sizes}}
 // ---------- 막힘 반영 ----------
 for(let k=0;k<N;k++)if(blk[k]&&code[k]!==C.NONE)code[k]=C.BLK;
 // 문이 하나도 안 닿는 방 조각(평면 곡선 탓에 꼭짓점 하나로만 붙은 곳 등) = 못 들어가는 곳 → 막힘
 const DEAD=[];{const seen=new Uint8Array(N),q=new Int32Array(N);for(let k=0;k<N;k++){const r=reg[k];if(seen[k]||r<1||REG[r].open||code[k]===C.BLK||code[k]===C.NONE)continue;let h=0,t=0;q[t++]=k;seen[k]=1;
   while(h<t){const c=q[h++];const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!seen[nk]&&reg[nk]===r&&code[nk]!==C.BLK){seen[nk]=1;q[t++]=nk}}}
   const o=REG[r];const ds=DOORS.filter(d=>!d.skip&&(d.a===o.id||d.b===o.id));let hit=false;for(const d of ds){for(let m=0;m<t&&!hit;m++){const c=q[m];if(Math.hypot(cx(c%W)-d.p[0],cz((c/W)|0)-d.p[1])<.8)hit=true}if(hit)break}
   if(!hit){for(let m=0;m<t;m++)code[q[m]]=C.BLK;DEAD.push((o.n||o.id)+' '+(t*CS*CS).toFixed(1)+'㎡')}}}
 // ---------- 3D 묶음 ----------
 let group=null;const stat={};
 if(nav3d){group=new T.Group();group.name='dept_'+F.n;const M=mats(T);
  const mk=(a,m,ro)=>{if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.updateMatrix();if(ro)o.renderOrder=ro;group.add(o);return o};
  mk(A.solid,M.solid);mk(A.paint,M.paint,1);
  if(CARS.length){const body=carGeo(T,0),dark=carGeo(T,1);const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),cc=new T.Color();const CC_=['#e9e7e1','#1d1f22','#8d949b','#5b6670','#7a1f24','#2d4a6b','#c7c9c6','#3d3f42','#f1efe8','#6b5a45'];
   const ib=new T.InstancedMesh(body,M.car,CARS.length),id_=new T.InstancedMesh(dark,M.solid,CARS.length);let bs=new T.Box3();
   CARS.forEach((c,i)=>{e.set(0,c.rot+(c.flip?Math.PI:0),0);q.setFromEuler(e);m4.compose(new T.Vector3(c.x,0,c.z),q,one);ib.setMatrixAt(i,m4);id_.setMatrixAt(i,m4);ib.setColorAt(i,cc.set(CC_[Math.floor(c.c*CC_.length)]).convertSRGBToLinear());bs.expandByPoint(new T.Vector3(c.x,0,c.z))});
   const sp=new T.Sphere();bs.getBoundingSphere(sp);sp.radius+=4;for(const im of [ib,id_]){im.geometry.boundingSphere=sp.clone();im.matrixAutoUpdate=false;im.updateMatrix();group.add(im)}}
  let tri=0,calls=0;group.traverse(o=>{if(!o.isMesh)return;calls++;const c=o.geometry.attributes.position.count/3;tri+=o.isInstancedMesh?c*o.count:c});stat.tris=Math.round(tri);stat.calls=calls}
 // 차가 실제로 갈 수 있는 곳(drive): 1 = 차로 전체(복도·램프 — 보행 띠·건널목은 칠한 선이라 막힘 아님, 차가 돌 때 6 m 다 씀), 2 = 주차 칸. 차는 사람 우선(띠·건널목 위 사람 있으면 섬)
 const drive=new Uint8Array(N);if(park)for(let k=0;k<N;k++){if(code[k]===C.BLK||code[k]===C.NONE)continue;if(reg[k]===0||ramp[k])drive[k]=1;else if(code[k]===C.STALL)drive[k]=2}
 const nav={F:F.n,y:F.y,h:F.h,x0:gx0,z0:gz0,cs:CS,W,H,code,sid,reg,drive,REG:REG.map(o=>({t:o.t,id:o.id,n:o.n,c:o.c,k:o.k,staff:o.staff})),links:LINKS,spots:SPOTS,doors:DOORS.map(d=>({a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,skip:d.skip||''})),walls:WSEG.length,dead:DEAD,xw:park?XW_OUT:[]};
 stat.ms=+(((typeof performance!=='undefined'?performance:Date).now()-t0)).toFixed(1);stat.cars=CARS.length;stat.labels=LABELS.length;stat.walls=WSEG.length;
 return{group,nav,labels:LABELS,stat}}
// 재질(THREE마다 한 번): 안개 안 씀·그림자 없음(jyp.js와 같음)
function mats(T){if(T.__deptM)return T.__deptM;const L=o=>new T.MeshLambertMaterial(Object.assign({fog:false},o));
 return T.__deptM={solid:L({vertexColors:true}),paint:L({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),car:L({color:0xffffff})}}
// 세운 차: k 0 = 몸체(인스턴스 색), 1 = 유리·바퀴·범퍼(짙은 색). 길이 4.6 · 폭 1.85 (로컬 x = 길이)
function carGeo(T,k){if(T.__deptCar&&T.__deptCar[k])return T.__deptCar[k];const P=[],Nn=[],Cc=[];const c=new T.Color();
 const bx=(x0,y0,z0,x1,y1,z1,h)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0).toNonIndexed();g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);c.set(h).convertSRGBToLinear();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));Cc.push(c.r,c.g,c.b)}g.dispose()};
 if(k===0){bx(-2.3,.32,-.92,2.3,.95,.92,'#ffffff');bx(-1.25,.95,-.82,1.05,1.42,.82,'#ffffff')}
 else{bx(-1.2,.98,-.84,1.0,1.36,.84,'#27313b');bx(-2.33,.32,-.8,-2.28,.6,.8,'#2a2c2f');bx(2.28,.32,-.8,2.33,.6,.8,'#2a2c2f');for(const [x,z] of [[-1.45,-.8],[-1.45,.8],[1.45,-.8],[1.45,.8]])bx(x-.33,0,z-.12,x+.33,.66,z+.12,'#151618')}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.computeBoundingSphere();
 (T.__deptCar||(T.__deptCar=[]))[k]=g;return g}

// ================= 검사(층마다 통과해야 올림) =================
// 반지름 r(미터) 원이 지나갈 수 있는 칸 = 막힘·차로·주차칸·바닥 밖까지 거리 ≥ r. 검사는 0.1 m 고운 격자로(checkFloor): 손님 0.85(폭 1.8 m, 격자 오차 0.1 m 안), 직원 방 0.55(설비 둘레 1.2 m).
// checkFloor(T,F): 시뮬 격자(0.25 m)로 만든 건널목을 그대로 넘겨 0.1 m로 다시 만들어 검사(같은 배치).
function checkFloor(T,F){const a=build(T,F,{navOnly:true});const b=build(T,F,{navOnly:true,cs:.1,xw:a.nav.xw});const c=check(b.nav);c.fine=b.nav;c.coarse=a.nav;return c}
function check(nav){const {W,H,code,sid,cs}=nav,N=W*H;const out=[];const add=(name,ok,detail)=>out.push({name,ok,detail});
 const guest=c=>c===2||c===6||c===7||c===8,staffw=c=>guest(c)||c===5;
 const edt=pass=>{// 정확한 유클리드 거리(칸 단위 제곱) — Felzenszwalb
  const INF=1e12,f=new Float64Array(Math.max(W,H)),d=new Float64Array(N);for(let k=0;k<N;k++)d[k]=pass(code[k])?INF:0;
  const dt=(n)=>{const v=new Int32Array(n),z=new Float64Array(n+1),o=new Float64Array(n);let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{const p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);if(s<=z[k])k--;else break}while(k>=0);k++;v[k]=q;z[k]=s;z[k+1]=INF}
   k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];o[q]=(q-p)*(q-p)+f[p]}return o};
  for(let i=0;i<W;i++){for(let j=0;j<H;j++)f[j]=d[j*W+i];const o=dt(H);for(let j=0;j<H;j++)d[j*W+i]=o[j]}
  for(let j=0;j<H;j++){for(let i=0;i<W;i++)f[i]=d[j*W+i];const o=dt(W);for(let i=0;i<W;i++)d[j*W+i]=o[i]}
  const r=new Float32Array(N);for(let k=0;k<N;k++)r[k]=Math.sqrt(d[k])*cs-cs/2;return r};
 const dG=edt(guest),dS=edt(staffw);
 const flood=(seedOk,ok)=>{const id=new Int32Array(N);let n=0;const q=new Int32Array(N);const sz=[0];for(let k=0;k<N;k++){if(id[k]||!seedOk(k))continue;n++;let h=0,t=0;q[t++]=k;id[k]=n;let s=0;while(h<t){const c=q[h++];s++;const i=c%W,j=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=nj*W+ni;if(!id[nk]&&ok(nk)){id[nk]=n;q[t++]=nk}}}sz.push(s)}return{id,sz,n}};
 const RG=nav.cs<.2?.85:.75,RS=nav.cs<.2?.55:.45;const gC=k=>dG[k]>=RG,sC=k=>dS[k]>=RS;
 const G1=flood(gC,gC);let main=1;for(let i=1;i<G1.sz.length;i++)if(G1.sz[i]>G1.sz[main])main=i;
 const S1=flood(sC,sC);let smain=0;{const cnt=new Map();for(let k=0;k<N;k++)if(G1.id[k]===main&&S1.id[k])cnt.set(S1.id[k],(cnt.get(S1.id[k])||0)+1);let b=0;for(const [k,v] of cnt)if(v>b){b=v;smain=k}}
 const kAt=(x,z)=>{const i=Math.floor((x-nav.x0)/cs),j=Math.floor((z-nav.z0)/cs);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 const near=(p,r,fn)=>{for(let dz=-r;dz<=r+1e-6;dz+=cs/2)for(let dx=-r;dx<=r+1e-6;dx+=cs/2){const k=kAt(p[0]+dx,p[1]+dz);if(k>=0&&fn(k))return true}return false};
 // 1) 문마다 사람 길(손님 1.8 m / 직원·카드 1.2 m)로 큰 길에 이어짐
 {const bad=[];for(const d of nav.doors){if(d.skip)continue;const staff=d.kind==='card';const ok=staff?near(d.p,RS+.3,k=>S1.id[k]===smain):near(d.p,RG+.3,k=>G1.id[k]===main);if(!ok)bad.push((staff?'[직원] ':'')+d.a+'↔'+d.b+' @'+d.p.map(v=>v.toFixed(1)).join(','))}
  add('문 → 사람 길 이어짐(손님 1.8 m·직원 1.2 m 폭)',!bad.length,bad.length?bad.slice(0,12).join(' / ')+(bad.length>12?' …외 '+(bad.length-12):''):nav.doors.filter(d=>!d.skip).length+'개 문 모두')}
 // 2) 방 안까지(사람이 쓰는 방·코어 홀·화장실·부속실)
 {const bad=[];nav.REG.forEach((o,ix)=>{if(o.t==='corr'||o.c==='parking'||['ev','stair','shaft','esc'].includes(o.k)||o.c==='void')return;let ok=false;const want=o.staff?(k=>S1.id[k]===smain):(k=>G1.id[k]===main||S1.id[k]===smain);
   for(let k=0;k<N&&!ok;k++)if(nav.reg[k]===ix&&want(k))ok=true;if(!ok)bad.push(o.n||o.id)});add('방 안까지 사람 길',!bad.length,bad.join(', ')||'모두')}
 // 3) 서는 곳(문·계단참·승강기·주차 칸 가운데)이 막힘 위 아님
 {const bad=[];for(const s of nav.spots){const k=kAt(s.p[0],s.p[1]);if(k<0||code[k]===1||code[k]===0)bad.push(s.n)}add('서는 곳이 막힘 칸 위 아님',!bad.length,bad.join(', ')||nav.spots.length+'곳')}
 // 4) 주차 칸마다 보행 띠(7)·건널목(8)에 바로 닿음(자기 칸 안으로만 걸어서)
 {const ns=nav.spots.filter(s=>s.stall).length;const bad=[];if(ns){const touch=new Uint8Array(ns+1);for(let k=0;k<N;k++){const s=sid[k];if(!s||code[k]!==4)continue;const i=k%W,j=(k/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=W||nj>=H)continue;const c=code[nj*W+ni];if(c===7||c===8)touch[s]=1}}
   for(let s=1;s<=ns;s++)if(!touch[s])bad.push(s)}add('주차 칸마다 보행 띠에 닿음',!bad.length,ns?(bad.length?'안 닿는 칸 '+bad.join(','):ns+'칸 모두'):'주차 없음')}
 // 5) 걷는 곳이 한 덩어리(차로를 건널목 말고는 안 건너고도 모두 이어짐)
 {const W1=flood(k=>staffw(code[k]),k=>staffw(code[k]));const big=W1.sz.map((s,i)=>[s,i]).filter(a=>a[1]>0&&a[0]*cs*cs>.75);const cen=new Map();for(let k=0;k<N;k++){const i=W1.id[k];if(!i)continue;const c=cen.get(i)||[0,0,0];c[0]+=k%W;c[1]+=(k/W)|0;c[2]++;cen.set(i,c)}const at_=i=>{const c=cen.get(i);return '('+(nav.x0+(c[0]/c[2]+.5)*cs).toFixed(1)+','+(nav.z0+(c[1]/c[2]+.5)*cs).toFixed(1)+')'};
  add('걷는 곳 한 덩어리',big.length<=1,big.length<=1?'1덩어리':big.length+'덩어리: '+big.map(a=>(a[0]*cs*cs).toFixed(1)+'㎡'+at_(a[1])).join(', '))}
 // 6) 보행 띠·사람 길 가장 좁은 곳(정보)
 {let mn=9;for(let k=0;k<N;k++)if(G1.id[k]===main)mn=Math.min(mn,dG[k]);add('큰 길 최소 반폭(정보)',true,(mn*2).toFixed(2)+' m 이상 원이 지나감')}
 const cnt={};for(let k=0;k<N;k++)cnt[code[k]]=(cnt[code[k]]||0)+1;const NM=['밖','막힘','사람길','차로','주차칸','직원','연결','보행띠','건널목'];
 return{ok:out.every(o=>o.ok),items:out,area:Object.fromEntries(Object.entries(cnt).map(([k,v])=>[NM[k],+(v*cs*cs).toFixed(0)]))}}
const API={build,check,checkFloor,C,WALLH};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_BUILD=API;
})(typeof window!=='undefined'?window:globalThis);
