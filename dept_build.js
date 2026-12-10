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
const COL={slab:'#8e918c',slabSide:'#7d7f7a',lane:'#6f7a75',band:'#4c9a68',bandLine:'#eef3ee',stall:'#8f938e',line:'#f2f2ee',dis:'#2f6db5',ev:'#2f9e5b',arrow:'#f4f4f0',zebra:'#f2f2ee',
 wall:'#cdc9c0',wallTop:'#3e4248',wallO:'#b7b3aa',door:'#5b6066',fire:'#9c3b2e',steel:'#b9c0c7',
 mech:'#8f9496',store:'#b8b1a2',wc:'#dfe3e6',hall:'#cfd3d6',vest:'#c9cdd0',stair:'#9aa0a6',stairStep:'#b5b9bd',evPit:'#3a3e44',evCar:'#d9d4c8',shaft:'#8d9093',
 col:'#c9c9c4',colBand:'#e3b21a',colBand2:'#2a2a2a',ramp:'#6f7a76',rampWall:'#c2beb5',curb:'#e3b21a'};
const rng=seed=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};

function build(T,F,opt){opt=opt||{};const CS=opt.cs||.25;const t0=(typeof performance!=='undefined'?performance:Date).now();
 const LC=h=>{const c=new T.Color(h);return c.convertSRGBToLinear?c.convertSRGBToLinear():c};const CC=new Map();const col=h=>{let c=CC.get(h);if(!c){c=LC(h);CC.set(h,c)}return c};
 // 지하 분위기(눈검사 2026-12-11): 빛 받는 면은 조금 어둡게(DK), 조명·표시등(glow)만 제 색 그대로 빛남
 const DK=opt.dk||(F.y<0?.4:1),PDK=F.y<0?.45:1,CD=new Map(),CP=new Map();const colD=h=>{let c=CD.get(h);if(!c){c=col(h).clone().multiplyScalar(DK);CD.set(h,c)}return c};const colP=h=>{let c=CP.get(h);if(!c){c=col(h).clone().multiplyScalar(PDK);CP.set(h,c)}return c};/* 바닥 칠은 빛 안 받는 재질(MeshBasic) — 색 그대로 어둡게 */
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
 const ACC=()=>({p:[],n:[],c:[]});const A={solid:ACC(),paint:ACC(),glow:ACC(),mep:ACC()};const nav3d=!opt.navOnly;
 const V3=(x,y,z)=>[x,y,z];
 function face(a,pts,nr,h){if(!nav3d)return;const c=a===A.glow?col(h):a===A.paint?colP(h):colD(h);const e1=[pts[1][0]-pts[0][0],pts[1][1]-pts[0][1],pts[1][2]-pts[0][2]],e2=[pts[2][0]-pts[0][0],pts[2][1]-pts[0][1],pts[2][2]-pts[0][2]];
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
  if(!o.noTop)face(a,[P(...c00,y1),P(...c10,y1),P(...c11,y1),P(...c01,y1)],[0,1,0],o.top||cs);
  const sides=[[c00,c10,[-nx,0,-nz]],[c10,c11,[dx,0,dz]],[c11,c01,[nx,0,nz]],[c01,c00,[-dx,0,-dz]]];
  for(const [p,q,nr] of sides){if(o.noEnds&&(nr[0]===dx&&nr[2]===dz||nr[0]===-dx&&nr[2]===-dz))continue;face(a,[P(...p,y0),P(...q,y0),P(...q,y1),P(...p,y1)],nr,cs)}
  if(o.blk!==false)stamp(x,z,dx,dz,hl,hw,o.ext)}
 const box=(x0,z0,x1,z1,y0,h,cs,o)=>obox((x0+x1)/2,(z0+z1)/2,1,0,Math.abs(x1-x0),Math.abs(z1-z0),y0,h,cs,o);
 function cyl(x,z,r,y0,h,cs,o){o=o||{};const a=o.acc||A.solid;const seg=o.seg||10,y1=y0+h;for(let s=0;s<seg;s++){const a0=s/seg*Math.PI*2,a1=(s+1)/seg*Math.PI*2,am=(a0+a1)/2;
   face(a,[V3(x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r),V3(x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[Math.cos(am),0,Math.sin(am)],cs);
   face(a,[V3(x,y1,z),V3(x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r),V3(x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r)],[0,1,0],o.top||cs)}
  if(o.blk!==false)stamp(x,z,1,0,r,r)}
 // 아무 방향 원기둥(배관·바퀴·난간): p0→p1, 반지름 r. 막힘 안 찍음(바닥에서 뜬 것 — 바닥에 선 것은 따로 box로 찍음)
 const _q=new T.Quaternion(),_v=new T.Vector3(),_up=new T.Vector3(0,1,0);
 function cylA(a,p0,p1,r,seg,h,caps){if(!nav3d)return;const d=_v.set(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);const L=d.length();if(L<1e-3)return;d.divideScalar(L);
  const g=new T.CylinderGeometry(r,r,L,seg||8,1,!caps).toNonIndexed();_q.setFromUnitVectors(_up,d);g.applyQuaternion(_q);g.translate((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2);
  const c=a===A.glow?col(h):colD(h),P=g.attributes.position,Nn=g.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(Nn.getX(i),Nn.getY(i),Nn.getZ(i));a.c.push(c.r,c.g,c.b)}g.dispose()}
 // 세운 판(벽 글씨 받침 등): 가운데(x,y,z)·바라보는 쪽(nx,nz)·폭 w·높이 h·두께 t
 const plate=(a,x,y,z,nx,nz,w,h,t,c)=>obox(x,z,-nz,nx,w,t,y-h/2,h,c,{acc:a,blk:false});
 // 바닥 칠(밟는 것 — 막힘 안 찍음): 다각형 rings를 y 높이에
 function paintPoly(rings,y,h,a){if(!nav3d)return;a=a||A.paint;const ct=rings[0].map(p=>new T.Vector2(p[0],p[1])),hs=rings.slice(1).map(r=>r.map(p=>new T.Vector2(p[0],p[1])));
  const all=[...ct,...hs.flat()];const tris=T.ShapeUtils.triangulateShape(ct,hs);const c=a===A.glow?col(h):a===A.paint?colP(h):colD(h);
  for(const t of tris){let [p,q,r]=t.map(i=>all[i]);const yN=(q.y-p.y)*(r.x-p.x)-(q.x-p.x)*(r.y-p.y);if(yN<0){const s=q;q=r;r=s}for(const v of [p,q,r]){a.p.push(v.x,y,v.y);a.n.push(0,1,0);a.c.push(c.r,c.g,c.b)}}}
 const paintQ=(x,z,dx,dz,L,Wd,y,h,a)=>{const hl=L/2,hw=Wd/2,nx=-dz,nz=dx;const P=(u,v)=>V3(x+dx*u+nx*v,y,z+dz*u+nz*v);face(a||A.paint,[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)],[0,1,0],h)};
 const ZONES=[[278,'A','#c4574a'],[295,'B','#d98a3a'],[311,'C','#cfae35'],[327,'D','#4f9a62'],[1e9,'E','#4a86c4']];const zoneOf=x=>{for(const z of ZONES)if(x<z[0])return z;return ZONES[4]};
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
    WSEG.push([mx,mz,dx,dz,u1-u0,w.t]);const wc=w.t>TW?COL.wallO:COL.wall;if(park){obox(mx,mz,dx,dz,u1-u0,w.t,0,.9,zoneOf(mx)[2],{ext:(g[2]||g[3])?0:CS/2,noTop:1});obox(mx,mz,dx,dz,u1-u0,w.t,.9,WALLH-.9,wc,{top:COL.wallTop,blk:false})}/* 구역 색 띠 + 콘크리트 */else obox(mx,mz,dx,dz,u1-u0,w.t,0,WALLH,wc,{top:COL.wallTop,ext:(g[2]||g[3])?0:CS/2})}}}
 // ---------- 문: 문턱 칠·문틀·연결점 ----------
 for(const d of DOORS){if(d.skip)continue;if(d.b==='outside'&&F.y<0){d.skip='지하 바깥문(흙 쪽) — 안 뚫음';continue}if(!d.used){d.skip='벽 없음(열린 경계)';LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card',open:1});continue}
  const [dx,dz]=d.dir,nx=-dz,nz=dx;paintQ(d.p[0],d.p[1],dx,dz,d.w,.5,.012,d.kind==='fire'?COL.fire:COL.door);
  for(const s of [-1,1])obox(d.p[0]+dx*(d.w/2+.04)*s,d.p[1]+dz*(d.w/2+.04)*s,dx,dz,.08,.3,0,WALLH+.02,d.kind==='fire'?COL.fire:COL.door,{blk:false});
  doorDetail(d,dx,dz,nx,nz);
  // 연결점 칸(문 폭 × 0.6)
  {const hl=d.w/2,hw=.3;const r=Math.abs(dx)*hl+Math.abs(nx)*hw,s=Math.abs(dz)*hl+Math.abs(nz)*hw;for(let j=Math.max(0,cj(d.p[1]-s));j<=Math.min(H-1,cj(d.p[1]+s));j++)for(let i=Math.max(0,ci(d.p[0]-r));i<=Math.min(W-1,ci(d.p[0]+r));i++){const px=cx(i)-d.p[0],pz=cz(j)-d.p[1];if(Math.abs(px*dx+pz*dz)<=hl&&Math.abs(px*nx+pz*nz)<=hw){const k=j*W+i;if(code[k]!==C.NONE)code[k]=C.LINK}}}
  LINKS.push({k:'door',a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,card:d.kind==='card'});SPOTS.push({n:'문 '+d.a+'↔'+d.b,p:d.p})}
 // 문 꾸밈(눈검사 2026-12-11): 승강기 문틀·두 짝 문·호출 버튼·층 표시 / 방화문(닫힌 철문·손잡이 막대·초록 비상구 표지) / 홀 유리 자동문 / 카드 리더.
 //  문 둘레만 제 높이(2.3 m) — 벽은 1.2 m에서 잘려도 문은 알아보게. 연결점이라 막힘 아님. side = 사람이 서서 보는 쪽(복도·홀)
 function doorDetail(d,dx,dz,nx,nz){const A_=PART.get(d.a)||ROOM.get(d.a),B_=PART.get(d.b)||ROOM.get(d.b);const sp=r=>{const o=r>=0?REG[r]:null;return !o?0:o.open?3:o.t==='core'&&['hall','vest','wc'].includes(o.k)?2:o.staff?1:o.t==='room'?2:0};
  const fa=sp(regAt(d.p[0]+nx*.5,d.p[1]+nz*.5)),fb=sp(regAt(d.p[0]-nx*.5,d.p[1]-nz*.5));const sg=fa>=fb?1:-1,ox=nx*sg,oz=nz*sg;/* 보는 쪽 법선 */
  const P=(u,o,y)=>[d.p[0]+dx*u+ox*o,y,d.p[1]+dz*u+oz*o];const hw=d.w/2;const HD=2.25;
  const frame=(c)=>{for(const s of [-1,1])obox(d.p[0]+dx*(hw+.05)*s,d.p[1]+dz*(hw+.05)*s,dx,dz,.1,.3,0,HD+.1,c,{blk:false});obox(d.p[0],d.p[1],dx,dz,d.w+.2,.3,HD,.12,c,{blk:false})};
  const isEV=d.kind==='ev',isFire=(A_&&(A_.k==='stair'||A_.k==='vest'))||(B_&&(B_.k==='stair'||B_.k==='vest'));const hall=[A_,B_].some(o=>o&&o.k==='hall')&&(d.b==='corridor'||d.a==='corridor');
  if(isEV){frame('#9ea6ad');for(const s of [-1,1])obox(d.p[0]+dx*hw/2*s,d.p[1]+dz*hw/2*s,dx,dz,hw-.02,.05,0,HD,'#c3cad1',{blk:false});
   obox(d.p[0]+ox*.04,d.p[1]+oz*.04,dx,dz,.02,.02,0,HD,'#5d646b',{blk:false});/* 두 짝 사이 줄 */
   const bp=P(hw+.35,.17,1.15);plate(A.solid,bp[0],bp[1],bp[2],ox,oz,.16,.34,.03,'#b7bec6');for(const y of [1.07,1.23]){const q=P(hw+.35,.19,y);plate(A.glow,q[0],q[1],q[2],ox,oz,.06,.06,.02,'#ffb34d')}/* 호출 버튼 ▲▼ */
   const ip=P(0,.17,HD+.28);plate(A.solid,ip[0],ip[1],ip[2],ox,oz,.7,.22,.04,'#1c1f22');const ig=P(0,.2,HD+.28);plate(A.glow,ig[0],ig[1],ig[2],ox,oz,.36,.12,.02,'#ff8a3a');/* 층 표시 */
   if(/카드/.test((A_&&A_.sv)||'')||/비상/.test((A_&&A_.n)||'')){const cp=P(-hw-.3,.17,1.2);plate(A.solid,cp[0],cp[1],cp[2],ox,oz,.12,.16,.04,'#30343a')}}
  else if(isFire){frame('#7d2f26');obox(d.p[0]-ox*.02,d.p[1]-oz*.02,dx,dz,d.w-.04,.05,0,HD-.02,'#9a4434',{blk:false});/* 닫힌 방화문 */
   const bar=P(0,.06,1.0);obox(bar[0],bar[2],dx,dz,d.w*.7,.05,.97,.06,'#c8ccd0',{blk:false});
   const ex=P(0,.18,HD+.32);plate(A.glow,ex[0],ex[1],ex[2],ox,oz,.62,.24,.05,'#19a34a');LABELS.push({t:'비상구',x:ex[0]+ox*.04,z:ex[2]+oz*.04,y:ex[1],w:.56*4/2,h:.14,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',g:1});/* 초록 비상구등 */
   if(d.b==='corridor'||d.a==='corridor')hydrant(d,dx,dz,ox,oz)}
  else if(hall){frame('#3e454c');for(const s of [-1,1]){const c=[d.p[0]+dx*hw/2*s,d.p[1]+dz*hw/2*s];obox(c[0],c[1],dx,dz,hw-.04,.04,0,HD,'#a9d3e6',{acc:A.mep,blk:false});obox(c[0],c[1],dx,dz,hw-.04,.06,0,.08,'#3e454c',{blk:false})}
   const sn=P(0,.17,HD+.2);plate(A.solid,sn[0],sn[1],sn[2],ox,oz,.3,.08,.06,'#2a2e33');/* 자동문 감지기 */}
  else frame(d.kind==='card'?'#5b6066':COL.door);
  if(d.kind==='card'){const cp=P(hw+.3,.17,1.2);plate(A.solid,cp[0],cp[1],cp[2],ox,oz,.12,.16,.04,'#30343a');const cg=P(hw+.3,.2,1.25);plate(A.glow,cg[0],cg[1],cg[2],ox,oz,.04,.04,.02,'#3cff6a')}
  if(isFire||hall){const cc=P(hw+.6,.25,2.75);obox(cc[0],cc[2],dx,dz,.14,.22,2.68,.12,'#2b2f34',{blk:false});cylA(A.solid,[cc[0],2.72,cc[2]],[cc[0]+ox*.18,2.66,cc[2]+oz*.18],.05,8,'#111316',true)}/* CCTV */}
 // 매립형 소화전함(빨강, 윗칸 소화전·아랫칸 소화기) + 비상벨 + 표시등 — 벽에 묻혀 0.04 m만 나옴(통로 폭 그대로)
 function hydrant(d,dx,dz,ox,oz){const hw=d.w/2;for(const s of [1,-1]){const u=(hw+.95)*s;const c=[d.p[0]+dx*u+ox*.03,d.p[1]+dz*u+oz*.03];const k=at(c[0]-ox*.3,c[1]-oz*.3);if(k<0||blk[k]===0&&code[k]!==C.BLK){/* 뒤가 벽이어야 */}
   const kk=at(c[0]+ox*.4,c[1]+oz*.4);if(kk<0||reg[kk]!==0)continue;
   plate(A.solid,c[0],.95,c[1],ox,oz,.75,1.25,.07,'#c62828');plate(A.solid,c[0]+ox*.02,.95,c[1]+oz*.02,ox,oz,.68,.03,.07,'#8e1b1b');
   LABELS.push({t:'소화전',x:c[0]+ox*.06,z:c[1]+oz*.06,y:1.3,w:.55*4/3,h:.12,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',g:1});LABELS.push({t:'소화기',x:c[0]+ox*.06,z:c[1]+oz*.06,y:.62,w:.55*4/3,h:.11,kind:'wall',nx:ox,nz:oz,fg:'#ffffff',g:1});
   cylA(A.solid,[c[0],1.78,c[1]],[c[0]+ox*.08,1.78,c[1]+oz*.08],.1,12,'#d32f2f',true);const gl=[c[0]+ox*.05,1.68+.32,c[1]+oz*.05];plate(A.glow,gl[0],gl[1],gl[2],ox,oz,.08,.08,.03,'#ff3b30');return}}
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
   {const ua=u0,ub=u0+sgn*Lf;for(const [v,y0] of [[vlo+.06,.9],[vlo+fw-.02,.92+.06]]){const A0=Pt(ua,v),B0=Pt(ub,v);cylA(A.solid,[A0[0],y0,A0[1]],[B0[0],y0+rise,B0[1]],.025,6,'#c9a227');for(let q=0;q<=4;q++){const t=q/4,pp=Pt(ua+(ub-ua)*t,v);cylA(A.solid,[pp[0],sh*Math.max(1,Math.round(nst*t)),pp[1]],[pp[0],y0+rise*t,pp[1]],.015,5,'#8a8f95')}}
    for(let s_=0;s_<nst;s_++){const ua2=u0+sgn*(s_+.85)*tr;const [a0,b0]=Pt(ua2,vlo),[a1,b1]=Pt(ua2+sgn*.08,vlo+fw);box(Math.min(a0,a1),Math.min(b0,b1),Math.max(a0,a1),Math.max(b0,b1),(s_+1)*sh,.006,'#e3b21a',{blk:false})}}/* 손잡이 2줄·논슬립 노란 줄 */
   const sp=Pt(fromLo?lo+Ld/2:hi-Ld/2,vlo+S/2);SPOTS.push({n:o.id+' 계단참',p:sp});LINKS.push({k:'stair',id:o.id,core:o.core,p:sp,vl:vl&&vl.fl});label((o.core)+' 계단',(x0+x1)/2,(z0+z1)/2,{y:rise+.4})}
  else if(o.k==='ev'){const ds=doorsOf(o.id);const c=[(x0+x1)/2,(z0+z1)/2];const here=R()<.35;if(here){box(x0+.25,z0+.25,x1-.25,z1-.25,0,.08,COL.evCar,{blk:false});box(x0+.25,z0+.25,x1-.25,z1-.25,.08,1.0,'#8b9299',{blk:false,acc:A.mep})}/* 이 층에 선 승강기 칸(속 반투명) */else{box(x0+.3,z0+.3,x1-.3,z1-.3,-.02,.02,'#1a1c1f',{blk:false})}/* 빈 승강로(어두운 바닥·완충기) */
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
  for(let y=1;y<h-.1;y+=1)box(x0+.03,z0+.03,x1-.03,z1-.03,.15+y-.03,.06,'#a9b6bf',{blk:false});/* 1 m 조립 판 칸 무늬(가로 줄) */
  for(let u=(ax?z0:x0)+1;u<(ax?z1:x1)-.3;u+=1){if(ax){box(x0,u-.03,x0+.06,u+.03,.15,h,'#a9b6bf',{blk:false});box(x1-.06,u-.03,x1,u+.03,.15,h,'#a9b6bf',{blk:false})}else{box(u-.03,z0,u+.03,z0+.06,.15,h,'#a9b6bf',{blk:false});box(u-.03,z1-.06,u+.03,z1,.15,h,'#a9b6bf',{blk:false})}}
  {const L=ax?x1-x0:z1-z0;for(let u=1;u<L-.5;u+=1)for(let v=1;v<(ax?z1-z0:x1-x0)-.5;v+=1){const p=ax?[x0+u,z0+v]:[x0+v,z0+u];box(p[0]-.03,p[1]-.5,p[0]+.03,p[1]+.5,.15+h,.03,'#a9b6bf',{blk:false});box(p[0]-.5,p[1]-.03,p[0]+.5,p[1]+.03,.15+h,.03,'#a9b6bf',{blk:false})}}/* 윗면 칸 */
  const mh=[x0+.9,z0+.9];cyl(mh[0],mh[1],.32,.15+h,.08,'#8b97a0',{blk:false,seg:12});/* 점검구 */
  const lad=ax?[x0+1.6,z0-.1]:[x0-.1,z0+1.6],lv=ax?[1,0]:[0,1],ln=ax?[0,-1]:[-1,0];for(const s_ of [-.22,.22])box(lad[0]+lv[0]*s_-.025,lad[1]+lv[1]*s_-.025,lad[0]+lv[0]*s_+.025,lad[1]+lv[1]*s_+.025,0,h+1.1,'#e3b21a',{blk:false});
  for(let y=.3;y<h+.1;y+=.3)box(lad[0]-lv[0]*.22-.01,lad[1]-lv[1]*.22-.01,lad[0]+lv[0]*.22+.01,lad[1]+lv[1]*.22+.01,y,.03,'#e3b21a',{blk:false});/* 사다리 */
  {const py=.6,p0=ax?[x1,z0+.8]:[x0+.8,z1],dir=ax?[1,0]:[0,1];const e=[p0[0]+dir[0]*.9,py,p0[1]+dir[1]*.9];cylA(A.solid,[p0[0],py,p0[1]],e,.09,10,'#3b6ea8');cylA(A.solid,e,[e[0],F.h-.3,e[2]],.09,10,'#3b6ea8');
   cylA(A.solid,[e[0]-.12*dir[1],py,e[2]-.12*dir[0]],[e[0]+.12*dir[1],py,e[2]+.12*dir[0]],.14,10,'#2a2d31',true);cylA(A.solid,[e[0],py+.12,e[2]],[e[0],py+.3,e[2]],.02,5,'#8a8f95');cylA(A.solid,[e[0],py+.3,e[2]],[e[0],py+.34,e[2]],.16,12,'#c62828',true)}/* 나가는 배관·밸브(빨간 손잡이) */
  label(nm,(x0+x1)/2,(z0+z1)/2,{y:h+.5,bg:'#5a4632'})}
 // 비상 발전기: 받침 틀(방진) · 엔진(노랑) · 발전기(파랑) · 라디에이터(격자) · 배기 소음기(가로 원통) + 벽으로 나가는 배기관 · 제어반 · 연료 탱크
 function genset(r,ax){const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;const P=(u0,u1,v0,v1,y0,h,c,o)=>ax?box(x0+u0,z0+v0,x0+u1,z0+v1,y0,h,c,o):box(x0+v0,z0+u0,x0+v1,z0+u1,y0,h,c,o);
  const W3=(u,v,y)=>ax?[x0+u,y,z0+v]:[x0+v,y,z0+u];
  P(0,L,0,D,0,.08,'#2c3035');for(const v of [.05,D-.15])P(.05,L-.05,v,v+.1,.08,.12,'#3b3f44',{blk:false});/* 받침 틀 */
  P(.1,L*.52,.12,D-.12,.2,1.05,'#d9a21e',{top:'#e3b33a',blk:false});P(L*.12,L*.45,.25,D-.25,1.25,.18,'#b8860b',{blk:false});/* 엔진 + 헤드 덮개 */
  for(let u=L*.15;u<L*.5;u+=.22)P(u,u+.1,.1,.14,.6,.25,'#8a6a10',{blk:false});
  P(L*.53,L*.78,.18,D-.18,.2,.95,'#2f5d8a',{top:'#3a6c9c',blk:false});/* 발전기(파랑) */
  P(L*.8,L-.05,.08,D-.08,.2,1.4,'#2c3035',{top:'#4a4f55',blk:false});for(let y=.35;y<1.55;y+=.12)P(L-.07,L-.04,.12,D-.12,y,.04,'#6b7076',{blk:false});/* 라디에이터 격자 */
  const m0=W3(L*.2,D*.5,F.h-.75),m1=W3(L*.62,D*.5,F.h-.75);cylA(A.solid,m0,m1,.22,12,'#7d8288',true);/* 소음기 */const up=W3(L*.3,D*.5,1.45);cylA(A.solid,up,[up[0],F.h-.75,up[2]],.08,8,'#8a8f95');
  const ex=W3(-1.2,D*.5,F.h-.75);cylA(A.solid,m0,ex,.09,8,'#8a8f95');/* 배기관 → 벽 */
  const cpn=W3(L*.65,-.45,0);box(cpn[0]-.35,cpn[2]-.15,cpn[0]+.35,cpn[2]+.15,0,1.7,'#d8d8d0',{top:'#c4c4bc'});LABELS.push({t:'발전기 제어반',x:cpn[0],z:cpn[2],y:2.0,w:3.2,kind:'sign',bg:'#5a4632'});
  const ft=W3(-.05,D+.15,0);P(.1,1.0,D+.15,D+.75,0,.9,'#7d8288',{top:'#8d9298'});/* 연료 탱크(하루 탱크) */
  }/* 방 이름표가 이미 있음 */
 // 함(분전반·랙) 한 줄: r 네모 안, ax 방향으로 폭 w씩 나눔. 앞면에 띠(문 손잡이 색)
 function cabRow(r,ax,D,h,cs,cf,w,lab){const [x0,z0,x1,z1]=r;const L=ax?x1-x0:z1-z0;const n=Math.max(1,Math.floor(L/w));const ww=L/n;
  for(let i=0;i<n;i++){const a=(ax?x0:z0)+i*ww;const b=ax?[a+.02,z0,a+ww-.02,z1]:[x0,a+.02,x1,a+ww-.02];box(b[0],b[1],b[2],b[3],0,h,cs,{top:'#8d9399'});
   const f=ax?[b[0]+.08,z1,b[2]-.08,z1+.03]:[x1,b[1]+.08,x1+.03,b[3]-.08];box(f[0],f[1],f[2],f[3],.3,h-.5,cf,{blk:false})}
  if(lab)label(lab,(x0+x1)/2,(z0+z1)/2,{y:h+.5,bg:'#5a4632'})}
 // 냉동기: 받침 위 가로 원통 2개(증발기·응축기) + 압축기 + 제어함 + 냉수(파랑)·냉각수(빨강) 배관
 function chiller(r,ax){const [x0,z0,x1,z1]=r;box(x0,z0,x1,z1,0,.2,'#3b3f44');const L=ax?x1-x0:z1-z0,D=ax?z1-z0:x1-x0;const W3=(u,v,y)=>ax?[x0+u,y,z0+v]:[x0+v,y,z0+u];
  for(const [v,y,rr,c] of [[D*.3,.55,.3,'#7fa3bd'],[D*.7,.55,.3,'#6f93ad']])cylA(A.solid,W3(.1,v,y),W3(L-.1,v,y),Math.min(rr,D*.22),14,c,true);
  const cp=W3(L*.5,D*.5,1.05);cylA(A.solid,[cp[0],.85,cp[2]],[cp[0],1.35,cp[2]],.22,12,'#5d6f7d',true);/* 압축기 */
  const cb=W3(L-.05,D*.5,0);box(cb[0]-(ax?.05:.3),cb[2]-(ax?.3:.05),cb[0]+(ax?.25:.3),cb[2]+(ax?.3:.25),.2,1.2,'#d6d6cf',{blk:false});
  for(const [v,c] of [[D*.3,'#3b6ea8'],[D*.7,'#c65a4f']]){const a0=W3(.05,v,.55),a1=W3(-.0,v,.55);cylA(A.solid,a0,[a0[0],F.h-.35,a0[2]],.07,8,c)}
  }/* 방 이름표가 이미 있음 */
 // 보일러: 세운 원통 몸체 + 버너 상자 + 연도(굴뚝관) + 압력계
 function boiler(r){const [x0,z0,x1,z1]=r;const c=[(x0+x1)/2,(z0+z1)/2],rr=Math.min(x1-x0,z1-z0)/2-.05;box(c[0]-rr,c[1]-rr,c[0]+rr,c[1]+rr,0,.15,'#3b3f44');
  cyl(c[0],c[1],rr,.15,Math.min(1.9,F.h-1.2),'#b8432f',{seg:14,top:'#9a3a2a',blk:false});box(c[0]-rr*.5,c[1]+rr*.7,c[0]+rr*.5,c[1]+rr+.25,.3,.5,'#3b3f44',{blk:false});/* 버너 */
  cylA(A.solid,[c[0],2.05,c[1]],[c[0],F.h-.4,c[1]],.12,10,'#8a8f95');cylA(A.solid,[c[0],F.h-.4,c[1]],[c[0]-1.2,F.h-.4,c[1]],.12,10,'#8a8f95');/* 연도 */
  cylA(A.solid,[c[0]+rr,1.3,c[1]],[c[0]+rr+.06,1.3,c[1]],.07,10,'#f0f0f0',true);}
 // 집수정·배수 펌프실: 집수정(바닥 구멍 + 노란 격자 덮개 + 난간) · 수중 펌프 3대(빨간 몸체·전동기) · 배출관 모음(헤더)·밸브 · 제어반(문 2짝·표시등) · 수위계
 function sump(I){const [x0,z0,x1,z1]=I;const pw=Math.min(3,x1-x0-1.6),pl=Math.min(2.2,z1-z0-.2);if(pw<1||pl<.8)return;const px0=x0,pz0=z0;
  box(px0,pz0,px0+pw,pz0+pl,-.02,.03,'#15171a',{top:'#15171a'});for(let u=px0+.1;u<px0+pw;u+=.18)box(u-.015,pz0,u+.015,pz0+pl,.01,.03,'#d4a417',{blk:false});box(px0,pz0+pl*.5-.02,px0+pw,pz0+pl*.5+.02,.01,.03,'#d4a417',{blk:false});
  for(const [a0,b0,a1,b1] of [[px0,pz0,px0+pw,pz0+.04],[px0,pz0+pl-.04,px0+pw,pz0+pl],[px0,pz0,px0+.04,pz0+pl],[px0+pw-.04,pz0,px0+pw,pz0+pl]])box(a0,b0,a1,b1,.04,1.0,'#e3b21a',{blk:false});/* 난간 */
  const hy=1.6;const hx0=px0+pw*.15,hx1=px0+pw*.85+.8,hz=pz0+pl*.5;cylA(A.solid,[hx0,hy,hz],[hx1,hy,hz],.1,10,'#3b6ea8',true);cylA(A.solid,[hx1,hy,hz],[hx1,F.h-.3,hz],.1,10,'#3b6ea8');/* 배출 헤더 → 위로 */
  for(let s_=0;s_<3;s_++){const x=px0+pw*(s_+.5)/3,z=pz0+pl*.5;cyl(x,z,.2,.05,.55,'#c0392b',{blk:false,seg:12,top:'#a93226'});cyl(x,z,.16,.6,.4,'#2f6fae',{blk:false,seg:12});cylA(A.solid,[x,1.0,z],[x,hy,z],.06,8,'#3b6ea8');
   cylA(A.solid,[x,1.25,z-.12],[x,1.25,z+.12],.11,10,'#2a2d31',true);cylA(A.solid,[x,1.38,z],[x,1.42,z],.12,12,'#c62828',true)}/* 펌프·체크밸브·밸브 손잡이 */
  if(x1-px0-pw>1.4){const bx=x1-.55,bz0=z0,bz1=z0+Math.min(1.8,z1-z0);box(bx,bz0,x1,bz1,0,1.9,'#d6d6cf',{top:'#c2c2bb'});box(bx-.03,bz0+.05,bx,(bz0+bz1)/2-.02,.2,1.6,'#c8c8c1',{blk:false});box(bx-.03,(bz0+bz1)/2+.02,bx,bz1-.05,.2,1.6,'#c8c8c1',{blk:false});
   for(const [k,c] of [[0,'#3cff6a'],[1,'#ffb34d'],[2,'#ff3b30']])box(bx-.05,bz0+.25+k*.15,bx-.02,bz0+.33+k*.15,1.55,.08,c,{blk:false,acc:A.glow});LABELS.push({t:'펌프 제어반',x:bx+.27,z:(bz0+bz1)/2,y:2.2,w:2.8,kind:'sign',bg:'#5a4632'})}
  cylA(A.solid,[px0+pw+.15,.0,pz0+.15],[px0+pw+.15,1.8,pz0+.15],.04,6,'#e8e8e8');}
 function racks(I,ax){const [x0,z0,x1,z1]=I;const D=.6,G=1.2;let v=ax?z0:x0;const v1=ax?z1:x1;let k=0;
  while(v+D<=v1+.01){const r=ax?[x0,v,x1,v+D]:[v,z0,v+D,z1];const L=ax?x1-x0:z1-z0;box(r[0],r[1],r[2],r[3],0,.05,'#e07b1f');
   for(const y of [.05,.75,1.45])box(r[0],r[1],r[2],r[3],y,.04,'#9aa0a6',{blk:false});for(let u=0;u+.5<L;u+=.55){if(R()<.25)continue;const hh=.3+R()*.3;for(const y of [.09,.79]){if(R()<.3)continue;const b0=ax?[x0+u+.05,v+.05,x0+u+.5,v+D-.05]:[v+.05,z0+u+.05,v+D-.05,z0+u+.5];box(b0[0],b0[1],b0[2],b0[3],y,hh,R()<.5?'#b98b55':'#c9a06a',{blk:false})}}
   for(let u=0;u<=L+.01;u+=L/Math.max(1,Math.round(L/2.4))){const p=ax?[x0+Math.min(u,L-.06),v]:[v,z0+Math.min(u,L-.06)];box(p[0],p[1],p[0]+(ax?.06:D),p[1]+(ax?D:.06),0,1.9,'#e07b1f',{blk:false})}
   v+=D+G;k++}}
 // ---------- 주차: 칸 선·장애인/전기차 칸·기둥·램프·보행 띠·건널목·화살표·세운 차 ----------
 const CARS=[];let XW_OUT=[];
 if(park){const P=F.park;
  // 차종(눈검사 2026-12-11): 0 승용 · 1 SUV · 2 경차 · 3 승합 — [길이, 폭]
  const CT=[[4.75,1.85],[4.7,1.9],[3.6,1.6],[5.1,1.95]];const STALLS=[];
  P.stalls.forEach((s,i)=>{const r=s.p[0];const fillC=s.t==='장애인'?COL.dis:s.t==='전기차'?COL.ev:null;paintPoly(s.p,.008,fillC||COL.stall);
   // 앞(차로 쪽) 변 찾기 → 나머지 3변에 흰 선
   let fr=-1;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;
    const o1=regAt(mx+nx*.4,mz+nz*.4),o2=regAt(mx-nx*.4,mz-nz*.4);if(o1===0||o2===0){fr=k;break}}
   for(let k=0;k<r.length;k++){if(k===fr)continue;const a=r[k],b=r[(k+1)%r.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.1,.014,COL.line)}
   const bx=bb([r]),w=bx[2]-bx[0],l=bx[3]-bx[1],c=[(bx[0]+bx[2])/2,(bx[1]+bx[3])/2],alongX=w>l;const depth=Math.max(w,l),wid=Math.min(w,l);
   // f = 칸 가운데 → 앞(차로) 쪽 단위 방향
   let f=alongX?[1,0]:[0,1];if(fr>=0){const a=r[fr],b=r[(fr+1)%r.length];const fm=[(a[0]+b[0])/2,(a[1]+b[1])/2];const dx=fm[0]-c[0],dz=fm[1]-c[1],dl=Math.hypot(dx,dz)||1;f=[dx/dl,dz/dl]}
   const back=[c[0]-f[0]*depth/2,c[1]-f[1]*depth/2],front=[c[0]+f[0]*depth/2,c[1]+f[1]*depth/2],sd=[-f[1],f[0]];
   const zn=zoneOf(c[0]);const num=zn[1]+'-'+(STALLS.filter(q=>q.zone===zn[1]).length+1);
   STALLS.push({i,c,f,depth,wid,t:s.t,zone:zn[1],num,front,occ:false});
   // 칸 번호(앞쪽, 차로에서 읽힘) · 장애인/전기차 그림
   LABELS.push({t:num,x:front[0]-f[0]*.45,z:front[1]-f[1]*.45,y:.017,h:.46,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#ffffff',g:1});
   if(s.t==='장애인')LABELS.push({t:'@wheel',x:c[0]-f[0]*.3,z:c[1]-f[1]*.3,y:.017,h:1.3,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#ffffff',g:1});
   if(s.t==='전기차')LABELS.push({t:'@ev',x:c[0]-f[0]*.3,z:c[1]-f[1]*.3,y:.017,h:1.1,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#ffffff',g:1});
   // 멈춤턱 2개(뒤쪽, 낮아서 차 밑으로 들어감 — 막힘 아님)
   for(const q of [-.55,.55]){const p0=[back[0]+f[0]*.55+sd[0]*q,back[1]+f[1]*.55+sd[1]*q];obox(p0[0],p0[1],sd[0],sd[1],.6,.16,.0,.11,'#e3b21a',{blk:false,top:'#d9a90f'})}
   let gapR=.3;if(s.t==='전기차'){/* 충전기: 칸 뒤쪽 끝 가운데 — 차는 그만큼 앞으로 */const cp=[back[0]+f[0]*.22,back[1]+f[1]*.22];obox(cp[0],cp[1],sd[0],sd[1],.42,.3,0,1.45,'#e8ece9',{top:'#2f9e5b'});const sc=[cp[0]+f[0]*.16,cp[1]+f[1]*.16];plate(A.glow,sc[0],1.15,sc[1],f[0],f[1],.22,.14,.02,'#45e08a');gapR=.55}
   const pr=s.t==='장애인'?.3:s.t==='전기차'?.5:.58;
   if(R()<pr){let ty=R();ty=ty<.45?0:ty<.75?1:ty<.9?2:3;if(ty===3&&s.t)ty=0;if(s.t==='전기차'&&CT[ty][0]>depth-gapR-.06)ty=2;/* 충전기 칸: 짧은 차 */if(CT[ty][0]>depth-gapR-.06)gapR=Math.max(.04,(depth-CT[ty][0])/2);const [Lc,Wc]=CT[ty];const along=-depth/2+gapR+Lc/2,lat=(R()-.5)*Math.max(0,wid-Wc-.5)*.5;
    const nose=R()<.25;const hd=nose?[-f[0],-f[1]]:f;const x=c[0]+f[0]*along+sd[0]*lat,z=c[1]+f[1]*along+sd[1]*lat;
    CARS.push({x,z,rot:Math.atan2(-hd[1],hd[0]),hx:hd[0],hz:hd[1],L:Lc,W:Wc,ty,c:R(),stall:i+1});STALLS[STALLS.length-1].occ=true}
   // 서는 곳: 칸 가운데(차 옆)
   SPOTS.push({n:'주차 '+(i+1),p:c,stall:i+1})});
  // 기둥(0.7) — 3칸마다. 천장까지(1.2 m 위는 반투명), 구역 색 띠·모서리 고무·번호판(4면, A-3)
  {const cols=P.cols.map(r=>{const b=bb([r]);return{b,c:[(b[0]+b[2])/2,(b[1]+b[3])/2]}});cols.sort((p,q)=>p.c[1]-q.c[1]||p.c[0]-q.c[0]);const cnt={};
   for(const o of cols){const b=o.b,zn=zoneOf(o.c[0]);cnt[zn[1]]=(cnt[zn[1]]||0)+1;o.num=zn[1]+'-'+cnt[zn[1]];
    box(b[0],b[1],b[2],b[3],0,WALLH,COL.col,{top:COL.col});box(b[0],b[1],b[2],b[3],WALLH,F.h-WALLH,'#c9c9c4',{blk:false,acc:A.mep});
    box(b[0]-.012,b[1]-.012,b[2]+.012,b[3]+.012,.1,.8,zn[2],{blk:false});box(b[0]-.012,b[1]-.012,b[2]+.012,b[3]+.012,0,.1,'#2a2a2a',{blk:false});
    for(const [x,z] of [[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]])box(x-.05,z-.05,x+.05,z+.05,.1,1.6,'#1d1d1d',{blk:false});/* 모서리 고무 */
    for(const [nx,nz,px,pz] of [[1,0,b[2],o.c[1]],[-1,0,b[0],o.c[1]],[0,1,o.c[0],b[3]],[0,-1,o.c[0],b[1]]]){plate(A.solid,px+nx*.02,1.72,pz+nz*.02,nx,nz,.56,.34,.04,'#f4f4f0');plate(A.solid,px+nx*.025,1.93,pz+nz*.025,nx,nz,.56,.08,.04,zn[2]);
     LABELS.push({t:o.num,x:px+nx*.05,z:pz+nz*.05,y:1.7,h:.2,kind:'wall',nx,nz,fg:'#1b1f24',g:1})}}}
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
   // 램프 꾸밈(눈검사): 미끄럼 방지 홈(0.35 m마다) · 옆벽 진행 화살표 · 아래 끝 높이 제한 봉(2.3 m, 노랑·검정) · 볼록 거울 · 신호등(나감)/경광등(들어감)
   for(let z=z0+.3;z<z1-.2;z+=.35){const y=yAt(z)+.012;face(A.paint,[V3(xa+.35,y,z-.04),V3(xb-.35,y,z-.04),V3(xb-.35,y-.0,z+.04),V3(xa+.35,y,z+.04)],[0,1,0],'#4f5754')}
   for(const [wx,nx] of [[x0+.21,1],[x1-.21,-1]])for(let f=.15;f<.95;f+=.2){const z=z0+L*f;const rr=(nx>0?-1:1)*(down?1:-1);/* 화면 오른쪽(r=(nz,-nx))과 진행(남 +z / 북 -z) 비교 */LABELS.push({t:(down?(nx>0?'◀◀':'▶▶'):(nx>0?'▶▶':'◀◀')),x:wx+nx*.01,z,y:yAt(z)+.75,h:.3,kind:'wall',nx,nz:0,fg:'#ffd54a',g:1})}
   {const zb=z1-.6,hb=2.3;for(const xx of [x0+.6,x1-.6])cylA(A.solid,[xx,hb+.1,zb],[xx,F.h-.05,zb],.012,4,'#888');const nb=Math.round((x1-x0-1)/.4);for(let q=0;q<nb;q++){const xa_=x0+.5+q*(x1-x0-1)/nb;box(xa_,zb-.06,xa_+(x1-x0-1)/nb,zb+.06,hb,.12,q%2?'#1d1d1d':'#e3b21a',{blk:false})}
    LABELS.push({t:'높이 제한 2.3 m',x:(x0+x1)/2,z:zb+.08,y:hb+.4,kind:'wall',nx:0,nz:1,fg:'#1b1f24',bg:'#f4c430',w:1.68});plate(A.solid,(x0+x1)/2,hb+.4,zb+.05,0,1,2.3,.42,.03,'#f4c430')}
   {const mx=down?x1+.6:x0-.6,mz=z1+1.2;cylA(A.solid,[mx,0,mz],[mx,2.4,mz],.04,6,'#e07b1f');cylA(A.solid,[mx,2.4,mz],[mx+(down?.12:-.12),2.4,mz-.1],.32,16,'#ff8f1f',true);cylA(A.solid,[mx+(down?.13:-.13),2.4,mz-.11],[mx+(down?.15:-.15),2.4,mz-.12],.28,16,'#d9e6ee',true);box(mx-.12,mz-.12,mx+.12,mz+.12,0,.08,'#e07b1f')}/* 볼록 거울 */
   if(down){cylA(A.glow,[x0+.25,2.6,z1-.3],[x0+.25,2.85,z1-.3],.1,10,'#ff9a1f',true)}/* 경광등 */
   else{const sx=x1-.3,sz=z1-.2;box(sx-.13,sz-.1,sx+.13,sz+.1,2.2,.62,'#1d1f22',{blk:false});for(const [y,cc] of [[2.68,'#ff3b30'],[2.38,'#3cff6a']])plate(A.glow,sx,y,sz+.11,0,1,.15,.15,.02,cc)}/* 신호등(빨강·초록) */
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
  // 정지선(건널목 앞뒤 1 m) · 과속방지턱(한 방향 줄 가운데)
  for(const x of XW){for(const sg of [-1,1]){const o=x.W/2+1.0;const px=x.x+(-x.uz)*o*sg,pz=x.z+x.ux*o*sg;paintQ(px,pz,x.ux,x.uz,x.L,.3,.015,'#f4f4f0')}}
  for(const sg of P.oneway){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<20)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;const m=[a[0]+dx*L*.5,a[1]+dz*L*.5];const k=at(m[0],m[1]);if(k<0||code[k]!==C.LANE)continue;
   for(let q=0;q<6;q++){const v=-1.5+q*.5+.25;obox(m[0]+(-dz)*v,m[1]+dx*v,dx,dz,.4,.5,0,.05,q%2?'#1d1d1d':'#e3b21a',{blk:false})}}
  // 한 방향 화살표(차로 가운데, 약 15 m마다)
  for(const sg of P.oneway){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;for(let u=6;u<L-4;u+=15){const x=a[0]+dx*u,z=a[1]+dz*u;const k=at(x,z);if(k<0||code[k]!==C.LANE)continue;arrow(x,z,dx,dz,.016,1.0)}}
  // ---------- 천장(눈검사 2026-12-11): 층 보기에선 반투명 뼈대(A.mep) + 빛나는 것(A.glow) ----------
  //  긴 줄 조명(차로 위 2.6 m마다)과 그 아래 밝은 바닥 · 빨간 스프링클러 배관(차로 옆 주관 + 3.2 m마다 가지 + 헤드) · 은색 덕트(북·남 큰 통로) · 케이블 트레이 · 칸마다 만차등(빈칸 초록·찬칸 빨강) · 매달린 안내판
  {const HC=F.h-.12,hang=(x,z,y)=>cylA(A.mep,[x,y,z],[x,HC,z],.012,4,'#9aa0a6');
   for(const sg of P.oneway){const a=sg[0],b=sg[1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz,nz=dx;
    for(let u=1.3;u<L-.6;u+=2.6){const x=a[0]+dx*u,z=a[1]+dz*u;obox(x,z,dx,dz,1.2,.12,HC-.32,.06,'#fffbe8',{acc:A.glow,blk:false});obox(x,z,dx,dz,1.26,.18,HC-.26,.05,'#c9cdd2',{acc:A.mep,blk:false});hang(x,z,HC-.21);
     const k=at(x,z);if(k>=0&&(code[k]===C.LANE||code[k]===C.XWALK)){paintQ(x,z,dx,dz,2.2,2.3,.0075,'#a3aea9');paintQ(x,z,dx,dz,1.0,1.2,.0078,'#c3ccc7')}}/* 조명 + 바닥 밝은 곳(에폭시에 비친 빛) */
    // 스프링클러: 주관(차로 가운데 +1.4 m) + 가지(3.2 m마다 양쪽 5 m) + 헤드
    const sx=(u)=>[a[0]+dx*u+nx*1.4,a[1]+dz*u+nz*1.4];const s0=sx(0),s1=sx(L);cylA(A.mep,[s0[0],HC-.45,s0[1]],[s1[0],HC-.45,s1[1]],.05,6,'#d32f2f');
    for(let u=1.6;u<L;u+=3.2){const m=sx(u);cylA(A.mep,[m[0]-nx*6.4,HC-.45,m[1]-nz*6.4],[m[0]+nx*3.6,HC-.45,m[1]+nz*3.6],.025,5,'#d32f2f');for(let v=-5.2;v<=3.4;v+=4.3){const h=[m[0]+nx*v,m[1]+nz*v];box(h[0]-.04,h[1]-.04,h[0]+.04,h[1]+.04,HC-.56,.1,'#c9a227',{acc:A.mep,blk:false})}}
    // 케이블 트레이(차로 가운데 -1.4 m): 두 줄 + 가로대
    const t0=[a[0]-nx*1.4,a[1]-nz*1.4];for(const w of [-.2,.2]){const p0=[t0[0]+nx*w,t0[1]+nz*w];cylA(A.mep,[p0[0],HC-.3,p0[1]],[p0[0]+dx*L,HC-.3,p0[1]+dz*L],.02,4,'#8d949b')}
    for(let u=0;u<L;u+=1.2){const q=[t0[0]+dx*u,t0[1]+dz*u];obox(q[0],q[1],-dz,dx,.42,.03,HC-.32,.02,'#8d949b',{acc:A.mep,blk:false,noEnds:1})}}
   // 덕트(은색 1.0×0.5): 북쪽 큰 통로 코어 앞 / 남쪽 통로
   for(const sg of P.oneway){const a=sg[0],b=sg[1];if(Math.abs(a[1]-b[1])>.1)continue;const z=a[1]+(a[1]<0?-3.2:3.0);const xa=Math.min(a[0],b[0]),xb=Math.max(a[0],b[0]);
    for(let x=xa;x<xb;x+=1.5){box(x,z-.5,x+1.44,z+.5,HC-.9,.5,'#c7ccd1',{acc:A.mep,blk:false,top:'#d6dade'});box(x+1.44,z-.53,x+1.5,z+.53,HC-.93,.56,'#9aa0a6',{acc:A.mep,blk:false})}
    for(let x=xa+4;x<xb;x+=8)box(x-.25,z-.25,x+.25,z+.25,HC-1.0,.1,'#e8eaec',{acc:A.mep,blk:false})}/* 디퓨저 */
   // 칸마다 만차등(칸 앞 위): 빈칸 초록·찬칸 빨강(장애인 칸 파랑)
   for(const q of STALLS){const p=[q.front[0]-q.f[0]*.3,q.front[1]-q.f[1]*.3];box(p[0]-.09,p[1]-.09,p[0]+.09,p[1]+.09,HC-.66,.12,q.occ?'#ff3b30':q.t==='장애인'?'#3b8cff':'#36e07a',{acc:A.glow,blk:false});hang(p[0],p[1],HC-.54)}
   // 매달린 안내판(양면): 엘리베이터 쪽 · 나가는 길
   const sign=(x,z,nx,nz,t,bgc)=>{plate(A.solid,x,2.85,z,nx,nz,2.5,.5,.08,'#1d2a24');for(const s_ of [1,-1])LABELS.push({t,x:x+nx*.05*s_,z:z+nz*.05*s_,y:2.85,w:2.0,kind:'wall',nx:nx*s_,nz:nz*s_,fg:'#ffffff',bg:bgc});for(const v of [-1,1])hang(x+(-nz)*v*1.1,z+nx*v*1.1,3.1)};
   for(const d of DOORS){if(d.skip||!d.dir)continue;const o=PART.get(d.a);if(!o||o.k!=='hall'||d.b!=='corridor')continue;const [dx,dz]=d.dir;let ux=-dz,uz=dx;if(regAt(d.p[0]+ux*.5,d.p[1]+uz*.5)!==0){ux=-ux;uz=-uz}
    sign(d.p[0]+ux*4.2,d.p[1]+uz*4.2,ux,uz,o.core+' 엘리베이터 ▲','#1f6f43')}
   for(const k in P.ramps){const b2=bb(P.ramps[k]);const out=!/들어감/.test(k);if(!out)continue;const sx=(b2[0]+b2[2])/2+(b2[0]>300?-9:9),sz=b2[3]-3;sign(sx,sz,b2[0]>300?-1:1,0,'나가는 길 ▶','#1f4f8f')}}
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
  mk(A.solid,M.solid);mk(A.paint,M.paint,1);mk(A.glow,M.glow);const me=mk(A.mep,M.mep,2);
  if(CARS.length){const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),cc=new T.Color();const CC_=['#e9e7e1','#1d1f22','#8d949b','#5b6670','#7a1f24','#2d4a6b','#c7c9c6','#3d3f42','#f1efe8','#6b5a45','#e9e7e1','#1d1f22'];
   for(let ty=0;ty<4;ty++){const L_=CARS.filter(c=>c.ty===ty);if(!L_.length)continue;const ib=new T.InstancedMesh(carGeo(T,ty,0),M.car,L_.length),id_=new T.InstancedMesh(carGeo(T,ty,1),M.carD,L_.length);let bs=new T.Box3();
    L_.forEach((c,i)=>{e.set(0,c.rot,0);q.setFromEuler(e);m4.compose(new T.Vector3(c.x,0,c.z),q,one);ib.setMatrixAt(i,m4);id_.setMatrixAt(i,m4);ib.setColorAt(i,cc.set(CC_[Math.floor(c.c*CC_.length)]).convertSRGBToLinear().multiplyScalar(DK));bs.expandByPoint(new T.Vector3(c.x,0,c.z))});
    const sp=new T.Sphere();bs.getBoundingSphere(sp);sp.radius+=4;for(const im of [ib,id_]){im.geometry=im.geometry;im.matrixAutoUpdate=false;im.updateMatrix();im.frustumCulled=false;group.add(im)}}}
  let tri=0,calls=0;group.traverse(o=>{if(!o.isMesh)return;calls++;const c=o.geometry.attributes.position.count/3;tri+=o.isInstancedMesh?c*o.count:c});stat.tris=Math.round(tri);stat.calls=calls}
 // 차가 실제로 갈 수 있는 곳(drive): 1 = 차로 전체(복도·램프 — 보행 띠·건널목은 칠한 선이라 막힘 아님, 차가 돌 때 6 m 다 씀), 2 = 주차 칸. 차는 사람 우선(띠·건널목 위 사람 있으면 섬)
 const drive=new Uint8Array(N);if(park)for(let k=0;k<N;k++){if(code[k]===C.BLK||code[k]===C.NONE)continue;if(reg[k]===0||ramp[k])drive[k]=1;else if(code[k]===C.STALL)drive[k]=2}
 const nav={F:F.n,y:F.y,h:F.h,x0:gx0,z0:gz0,cs:CS,W,H,code,sid,reg,drive,cars:CARS.map(c=>({x:c.x,z:c.z,hx:c.hx,hz:c.hz,L:c.L,W:c.W,ty:c.ty,stall:c.stall})),REG:REG.map(o=>({t:o.t,id:o.id,n:o.n,c:o.c,k:o.k,staff:o.staff})),links:LINKS,spots:SPOTS,doors:DOORS.map(d=>({a:d.a,b:d.b,p:d.p,w:d.w,kind:d.kind,skip:d.skip||''})),walls:WSEG.length,dead:DEAD,xw:park?XW_OUT:[]};
 stat.ms=+(((typeof performance!=='undefined'?performance:Date).now()-t0)).toFixed(1);stat.cars=CARS.length;stat.labels=LABELS.length;stat.walls=WSEG.length;
 return{group,nav,labels:LABELS,stat}}
// 재질(THREE마다 한 번): 안개 안 씀·그림자 없음(jyp.js와 같음)
function mats(T){if(T.__deptM)return T.__deptM;const L=o=>new T.MeshLambertMaterial(Object.assign({fog:false},o));
 return T.__deptM={solid:L({vertexColors:true}),paint:new T.MeshBasicMaterial({vertexColors:true,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})/* 바닥 칠: 빛 안 받음(지하 어둡게, 조명 아래 밝은 곳은 색으로) */,
  glow:new T.MeshBasicMaterial({vertexColors:true,fog:false})/* 조명·표시등: 빛 안 받고 제 색 */,mep:L({vertexColors:true,transparent:true,opacity:.5,depthWrite:false})/* 천장 설비·유리: 반투명 뼈대 */,
  car:new T.MeshPhongMaterial({color:0xffffff,fog:false,shininess:60,specular:0x444444}),carD:new T.MeshPhongMaterial({vertexColors:true,fog:false,shininess:90,specular:0x666666})}}
// 세운 차(눈검사 2026-12-11): 차종 ty 0 승용 · 1 SUV · 2 경차 · 3 승합. k 0 = 몸체·지붕(인스턴스 색), 1 = 유리(앞·옆·뒤 나뉨)·바퀴 4(휠)·범퍼·앞등·뒷등·번호판·거울. 로컬 +x = 앞
const CARDIM=[{L:4.75,W:1.85,Hb:.86,Ht:1.45,g0:-1.25,g1:1.0,r0:-1.0,r1:.5,wb:1.42,r:.32},{L:4.7,W:1.9,Hb:1.0,Ht:1.75,g0:-1.85,g1:1.05,r0:-1.75,r1:.7,wb:1.4,r:.36},
 {L:3.6,W:1.6,Hb:.82,Ht:1.5,g0:-1.45,g1:.72,r0:-1.4,r1:.32,wb:1.18,r:.28},{L:5.1,W:1.95,Hb:1.02,Ht:1.95,g0:-2.45,g1:1.75,r0:-2.45,r1:1.42,wb:1.6,r:.34}];
function carGeo(T,ty,k){const C_=T.__deptCar||(T.__deptCar={});const key=ty+'_'+k;if(C_[key])return C_[key];const P=[],Nn=[],Cc=[];const c=new T.Color();const d=CARDIM[ty];const L2=d.L/2,W2=d.W/2;
 const push=(g,h)=>{g=g.index?g.toNonIndexed():g;c.set(h).convertSRGBToLinear();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));Cc.push(c.r,c.g,c.b)}g.dispose()};
 const bx=(x0,y0,z0,x1,y1,z1,h)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);push(g,h)};
 // 사다리꼴 상자(유리 칸): 아래(x a0..a1, 폭 wa) 위(x b0..b1, 폭 wb)
 const hexa=(a0,a1,ya,wa,b0,b1,yb,wb,h)=>{const g=new T.BoxGeometry(1,1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const top=p.getY(i)>0,fx=p.getX(i)>0,fz=p.getZ(i)>0;p.setXYZ(i,top?(fx?b1:b0):(fx?a1:a0),top?yb:ya,(fz?1:-1)*(top?wb:wa))}g.computeVertexNormals();push(g,h)};
 if(k===0){bx(-L2,.3,-W2,L2,d.Hb,W2,'#ffffff');/* 몸통 */bx(-L2+.05,d.Hb-.02,-W2+.04,-L2+.5,d.Hb+.04,W2-.04,'#ffffff');bx(d.r0,d.Ht-.07,-W2+.15,d.r1,d.Ht,W2-.15,'#ffffff');/* 지붕 */
  for(const x of [d.g0+.05,d.r1+.02])bx(x,d.Hb,-W2+.12,x+.08,d.Ht-.06,-W2+.18,'#ffffff'),bx(x,d.Hb,W2-.18,x+.08,d.Ht-.06,W2-.12,'#ffffff')}/* 기둥(A·C) */
 else{hexa(d.g0,d.g1,d.Hb,W2-.07,d.r0,d.r1,d.Ht-.07,W2-.16,'#26313c');/* 유리 */
  for(const x of [(d.r0+d.r1)/2])bx(x-.04,d.Hb+.02,-W2+.06,x+.04,d.Ht-.08,W2-.06,'#1a1d20');/* 가운데 기둥(B) = 앞·뒤 유리 나눔 */
  for(const sx of [-1,1])for(const sz of [-1,1]){const g=new T.CylinderGeometry(d.r,d.r,.24,8);g.rotateX(Math.PI/2);g.translate(sx*d.wb,d.r,sz*(W2-.12));push(g,'#151618');const h=new T.CylinderGeometry(d.r*.58,d.r*.58,.25,6,1,true);h.rotateX(Math.PI/2);h.translate(sx*d.wb,d.r,sz*(W2-.12));push(h,'#9aa0a6')}
  bx(L2-.06,.3,-W2+.05,L2+.03,.52,W2-.05,'#2a2c2f');bx(-L2-.03,.3,-W2+.05,-L2+.06,.52,W2-.05,'#2a2c2f');/* 범퍼 */
  for(const sz of [-1,1]){bx(L2-.02,.62,sz*(W2-.42)-.15,L2+.02,.74,sz*(W2-.42)+.15,'#f2eedc');bx(-L2-.02,.66,sz*(W2-.38)-.15,-L2+.02,.78,sz*(W2-.38)+.15,'#b31818');bx(d.g1-.35,d.Hb+.04,sz*(W2+.02)-.06,d.g1-.2,d.Hb+.16,sz*(W2+.02)+.06,'#1d1f22')}/* 앞등·뒷등·거울 */
  bx(L2+.02,.36,-.24,L2+.045,.48,.24,'#f4f4f0');bx(-L2-.045,.4,-.24,-L2-.02,.52,.24,'#f4f4f0');/* 번호판 */}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.computeBoundingSphere();
 return C_[key]=g}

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
 // 7) 세운 차: 차끼리·차와 막힘(기둥·충전기·벽) 겹침 없음, 차가 자기 칸 안(눈검사 2026-12-11 — 차 겹침 의심)
 if(nav.cars&&nav.cars.length){const bad=[];const cs_=nav.cars;const corners=c=>{const sx=-c.hz,sz=c.hx;return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[c.x+c.hx*c.L/2*a+sx*c.W/2*b,c.z+c.hz*c.L/2*a+sz*c.W/2*b])};
  const sep=(A_,B_)=>{for(const P_ of [A_,B_])for(let i=0;i<4;i++){const p=P_[i],q=P_[(i+1)%4];const ax=-(q[1]-p[1]),az=q[0]-p[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A_){const t=v[0]*ax+v[1]*az;a0=Math.min(a0,t);a1=Math.max(a1,t)}for(const v of B_){const t=v[0]*ax+v[1]*az;b0=Math.min(b0,t);b1=Math.max(b1,t)}if(a1<b0||b1<a0)return true}return false};
  const CO=cs_.map(corners);for(let i=0;i<cs_.length;i++)for(let j=i+1;j<cs_.length;j++)if(Math.hypot(cs_[i].x-cs_[j].x,cs_[i].z-cs_[j].z)<6&&!sep(CO[i],CO[j]))bad.push('차끼리 '+cs_[i].stall+'·'+cs_[j].stall);
  for(const c of cs_){const sx=-c.hz,sz=c.hx;let hit=0,out=0;for(let a=-.48;a<=.48;a+=.08)for(let b=-.46;b<=.46;b+=.115){const x=c.x+c.hx*c.L*a+sx*c.W*b,z=c.z+c.hz*c.L*a+sz*c.W*b;const k=kAt(x,z);if(k<0)continue;if(code[k]===1)hit++;if(sid[k]!==c.stall)out++}
   if(hit)bad.push('막힘과 겹침 칸 '+c.stall);if(out)bad.push('칸 밖으로 나감 '+c.stall)}
  add('세운 차 겹침 없음(차끼리·기둥·충전기·칸 밖)',!bad.length,bad.length?bad.slice(0,10).join(', '):cs_.length+'대 모두')}
 const cnt={};for(let k=0;k<N;k++)cnt[code[k]]=(cnt[code[k]]||0)+1;const NM=['밖','막힘','사람길','차로','주차칸','직원','연결','보행띠','건널목'];
 return{ok:out.every(o=>o.ok),items:out,area:Object.fromEntries(Object.entries(cnt).map(([k,v])=>[NM[k],+(v*cs*cs).toFixed(0)]))}}
const API={build,check,checkFloor,C,WALLH};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.DEPT_BUILD=API;
})(typeof window!=='undefined'?window:globalThis);
