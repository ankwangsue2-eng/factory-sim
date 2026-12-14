// 백화점 사람 길 — 포털 표(계단·EV·에스컬레이터) 자동 추출 + 층마다 길 마디(dept_ai_portal.js) — 2026-12-15 본계정(dept:ai, 14차 회의 안 1 단계 ④ P0).
// 원칙: 층 이름으로 나누는 줄 0 — dept_build nav(격자·REG·links·doors)와 층 자료 F(cores.esc)만 봄. 브라우저·node 둘 다.
//  포털 = "줄 서는 문 하나": 계단·EV·에스컬레이터마다 층별 입(mouth, 줄 머리 자리 x,z). 이중문 전실은 dept_ai_core의 pairs가 이미 문 하나로 다룸.
//  층 사이 이음: 계단 = 이웃 층끼리 양방향, EV = 서는 층(vl)끼리 아무 층, 에스컬레이터 = 한 방향(층 자료 esc.well up/down·lo 그대로, 교차형).
//  걷는 칸: 손님 = 사람 길·연결점(문)·보행 띠·건널목, 직원 = + 직원 전용. 포털 칸(계단·EV·에스컬 몸)은 평지 걷기에서 뺌. 몸(반지름 0.25 m)이 들어가는 칸만(3×3 깎기).
//  길 마디(nav.nodes가 0인 층 채움) = 포털 입 + 문(손님 걷는 곳) + 바깥 출입구 — 같은 덩어리끼리 격자 최단 거리로 잇는 선.
(function(G){'use strict';
const C={NONE:0,BLK:1,WALK:2,LANE:3,STALL:4,STAFF:5,LINK:6,BAND:7,XWALK:8};
const PK={stair:1,ev:1,esc:1};
const STAFFRX=/직원|화물|비상|하역/;
// 층 하나: 걷기 칸·덩어리·포털 입·길 마디
function floor(nav,F){F=F||{};const {W,H,cs,x0,z0,code,reg,REG}=nav,N=W*H;
 const isP=new Uint8Array(N);/* 포털 몸 칸 */for(let k=0;k<N;k++){const r=reg[k];if(r>=0){const o=REG[r];if(o&&o.t==='core'&&PK[o.k])isP[k]=1}}
 /* 문 칸 메우기: 문(건너뛴 것 빼고) 폭 × 깊이 ±0.5 m 안의 '바닥 밖(0)' 칸은 걷는 칸으로 봄 — 바닥판 가장자리 문(5F 야외 좌석 등)에서 격자 한 줄이 비어 끊기던 것. 막힘(1)은 그대로 */
 const dfill=new Uint8Array(N);for(const d of nav.doors||[]){if(d.skip||d.a==='outside'||d.b==='outside'||!d.dir)continue;const ax=d.dir,nx=-ax[1],nz=ax[0],hw=d.w/2-.1;
  for(let u=-hw;u<=hw;u+=cs/2)for(let v=-.5;v<=.5;v+=cs/2){const x=d.p[0]+ax[0]*u+nx*v,z=d.p[1]+ax[1]*u+nz*v;const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(code[k]===C.NONE)dfill[k]=1}}
 /* 건물 밖(방 없는 칸): 손님은 손님 출입구(카드·피난 문 아닌 바깥 문) 4 m 안만 — 건물 밖 보도로 돌아 다니거나 피난 문으로 드나들지 않게 */
 const outOK=new Uint8Array(N);{const EX=(nav.doors||[]).filter(d=>!d.skip&&(d.a==='outside'||d.b==='outside')&&d.kind!=='card'&&d.kind!=='fire');for(const d of EX){const i0=Math.floor((d.p[0]-x0)/cs),j0=Math.floor((d.p[1]-z0)/cs),r=Math.ceil(4/cs);for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=W||j>=H)continue;if((i-i0)*(i-i0)+(j-j0)*(j-j0)<=r*r)outOK[j*W+i]=1}}}
 /* EV 문 틀(문 폭 × 앞뒤 0.4 m): 걷는 사람은 안 섬 — 타고 내리는 사람만 지남(문틀에 서서 카 드나듦을 막던 것) */
 const evDoor=new Uint8Array(N);for(const d of nav.doors||[]){if(d.skip||d.kind!=='ev'||!d.dir)continue;const ax=d.dir,nx=-ax[1],nz=ax[0],hw=d.w/2;for(let u=-hw;u<=hw;u+=cs/2)for(let v=-.4;v<=.4;v+=cs/2){const x=d.p[0]+ax[0]*u+nx*v,z=d.p[1]+ax[1]*u+nz*v;const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);if(i>=0&&j>=0&&i<W&&j<H)evDoor[j*W+i]=1}}
 const raw=(staff)=>{const m=new Uint8Array(N);for(let k=0;k<N;k++){if(isP[k]||evDoor[k])continue;if(!staff&&reg[k]<0&&!outOK[k])continue;const c=code[k];if(dfill[k]||c===C.WALK||c===C.LINK||c===C.BAND||c===C.XWALK||(staff&&c===C.STAFF))m[k]=1}return m};
 const erode=m=>{const e=new Uint8Array(N);for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(!m[k])continue;let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!m[k+b*W+a]){ok=0;break}e[k]=ok}return e};
 const cust=erode(raw(false)),staff=erode(raw(true));
 const label=m=>{const id=new Int32Array(N).fill(-1),sz=[];const st=new Int32Array(N);for(let k=0;k<N;k++){if(!m[k]||id[k]>=0)continue;const c=sz.length;let n=0,t=0;st[t++]=k;id[k]=c;
   while(t){const q=st[--t];n++;const i=q%W,j=(q/W)|0;if(i>0&&m[q-1]&&id[q-1]<0){id[q-1]=c;st[t++]=q-1}if(i<W-1&&m[q+1]&&id[q+1]<0){id[q+1]=c;st[t++]=q+1}if(j>0&&m[q-W]&&id[q-W]<0){id[q-W]=c;st[t++]=q-W}if(j<H-1&&m[q+W]&&id[q+W]<0){id[q+W]=c;st[t++]=q+W}}sz.push(n)}return{id,sz}};
 const LC=label(cust),LS=label(staff);
 const kAt=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return(i<0||j<0||i>=W||j>=H)?-1:j*W+i};
 const cx=k=>x0+(k%W+.5)*cs,cz=k=>z0+(((k/W)|0)+.5)*cs;
 // 가장 가까운 걷기 칸(1.5 m 안) — 자리를 몸이 설 수 있는 칸 가운데로 맞춤
 const snap=(x,z,m,R)=>{R=R||1.5;const k0=kAt(x,z);if(k0>=0&&m[k0])return k0;const i0=Math.floor((x-x0)/cs),j0=Math.floor((z-z0)/cs),r=Math.ceil(R/cs);let b=-1,bd=1e9;
  for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(!m[k])continue;const d=Math.hypot(cx(k)-x,cz(k)-z);if(d<bd&&d<=R){bd=d;b=k}}return b};
 const doorsOf=id=>nav.doors.filter(d=>!d.skip&&(d.a===id||d.b===id));
 const mouths=[];/* {key, id, k, core, staff, x,z, out:[ux,uz], comp(c), compS(s), dir:'both'|'up'|'down', to (에스컬 다음 층), lane, role:'board'|'land'|'both'} */
 const push=(o,px,pz,ox,oz)=>{let st=o.staff;let k=snap(px,pz,st?staff:cust);const kS=snap(px,pz,staff);if(k<0&&!st&&kS>=0){st=o.staff=true;o.why='직원 쪽 문';k=kS}/* 계단 문이 직원 통로로만 열림 = 직원 입 */
  mouths.push(Object.assign(o,{x:k>=0?+cx(k).toFixed(3):px,z:k>=0?+cz(k).toFixed(3):pz,out:[+ox.toFixed(4),+oz.toFixed(4)],ok:k>=0,comp:k>=0&&!st?LC.id[k]:-1,compS:kS>=0?LS.id[kS]:-1,snap:k>=0?+Math.hypot(cx(k)-px,cz(k)-pz).toFixed(2):null}))};
 for(const L of nav.links||[]){if(!PK[L.k])continue;const ro=REG.find(o=>o.id===L.id)||{};const nm=(L.id||'')+' '+(L.sv||'');const st=L.k==='ev'&&(!!L.card||STAFFRX.test(nm));
  const base={key:L.k+':'+L.id,id:L.id,k:L.k,core:L.core||null,staff:st,vl:L.vl||[]};
  if(L.k==='ev'){const d=L.door||L.p;let ox=d[0]-L.p[0],oz=d[1]-L.p[1];if(Math.abs(ox)>=Math.abs(oz)){ox=Math.sign(ox)||1;oz=0}else{oz=Math.sign(oz)||1;ox=0}
   push(Object.assign({},base,{dir:'both',role:'both'}),d[0]+ox*.8,d[1]+oz*.8,ox,oz)}
  else if(L.k==='stair'){for(const d of doorsOf(L.id)){const ax=d.dir||[1,0];const nx=-ax[1],nz=ax[0];let best=null;
    for(const s of [1,-1]){const px=d.p[0]+nx*s*.7,pz=d.p[1]+nz*s*.7,k=kAt(px,pz);if(k<0||isP[k])continue;const r=reg[k];const o=r>=0?REG[r]:null;if(o&&o.id===L.id)continue;const sc=(staff[k]?2:0)+(cust[k]?1:0);if(!best||sc>best.sc)best={sc,px,pz,ox:nx*s,oz:nz*s}}
    if(best){const oth=d.a===L.id?d.b:d.a;const o_=Object.assign({},base,{dir:'both',role:'both',door:d.p,other:oth});if(oth==='outside'){o_.staff=true;o_.why='바깥 피난 문(손님 안 씀)'}push(o_,best.px,best.pz,best.ox,best.oz)}}}
  else if(L.k==='esc'){/* 층 자료 esc(끝 2개·축·차선·well) */let E=null;for(const c of F.cores||[])for(const q of c.parts||[])if(q.k==='esc'&&(c.id+'.'+q.n)===L.id)E=q.esc;
   if(!E||!E.ends)continue;const e0=E.ends[0],e1=E.ends[1],mx=(e0[0]+e1[0])/2,mz=(e0[1]+e1[1])/2;
   const endOut=e=>{const a=e[0]-mx,b=e[1]-mz,l=Math.hypot(a,b)||1;return[a/l,b/l]};
   const mouthAt=(lo,lane)=>{const e=E.ends[lo],o=endOut(e),of=E.lanes&&E.lanes[lane]?E.lanes[lane].off:[0,0];return[e[0]+o[0]*.9+of[0]*1.0,e[1]+o[1]*.9+of[1]*1.0,o[0],o[1]]};
   /* 끝 열림: 입 자리에서 디딤판(끝 안쪽 0.4 m·차선 0.9 m)까지 걷는 칸·포털 칸으로 3 m 안에 이어지나(끝 면이 벽·난간이면 못 탐) */
   const endOpen=(lo,lane,mx,mz)=>{const e=E.ends[lo],o=endOut(e),of=E.lanes&&E.lanes[lane]?E.lanes[lane].off:[0,0];const tx=e[0]-o[0]*.4+of[0]*.9,tz=e[1]-o[1]*.4+of[1]*.9;
    /* 입 → 디딤판 곧은 줄이 벽(nav.wseg: 가운데·방향·길이·두께)을 지나면 막힘(끝 면 벽·난간) */const dx=tx-mx,dz=tz-mz,L=Math.hypot(dx,dz);
    for(const w of nav.wseg||[]){const cx=w[0],cz=w[1],ux=w[2],uz=w[3],hl=w[4]/2,ht=w[5]/2+.1;if(Math.abs(cx-mx)>hl+L+1&&Math.abs(cz-mz)>hl+L+1)continue;
     for(let t=0;t<=L;t+=.05){const px=mx+dx/L*t-cx,pz=mz+dz/L*t-cz;const u=px*ux+pz*uz,v=-px*uz+pz*ux;if(Math.abs(u)<=hl&&Math.abs(v)<=ht)return false}}return true};
   const WL=E.well;/* 이 층 우물 = 이 층 ↔ 위층(WL.to). up 차선: 이 층 lo 끝에서 탐 → 위층 반대 끝에서 내림. down 차선: 위층 반대 끝에서 탐 → 이 층 lo 끝에서 내림 */
   if(WL&&WL.to&&WL.up&&WL.down){let a=mouthAt(WL.up.lo,WL.up.lane);push(Object.assign({},base,{dir:'up',role:'board',to:WL.to,lane:WL.up.lane,pairEnd:1-WL.up.lo}),a[0],a[1],a[2],a[3]);
    a=mouthAt(WL.down.lo,WL.down.lane);push(Object.assign({},base,{dir:'down',role:'land',to:WL.to,lane:WL.down.lane,pairEnd:1-WL.down.lo}),a[0],a[1],a[2],a[3])}
   /* 아래층 우물에서 올라와 이 층에 닿는 끝·이 층에서 내려가는 끝은 아래층 자료(well.to = 이 층)로 정해짐 → link()에서 아래층 E로 셈. 여기선 끝 자리만 둘 다 적어 둠 */
   for(let lo=0;lo<2;lo++)for(let lane=0;lane<2;lane++){const a=mouthAt(lo,lane);push(Object.assign({},base,{dir:'end',role:'end',lo,lane}),a[0],a[1],a[2],a[3])}
   /* 입마다 끝 열림 확인 — 막히면 못 놓은 입(ok false, why) → 그 선은 blocked */for(const m of mouths){if(m.key!==base.key||m.k!=='esc'||!m.ok)continue;const lo=m.dir==='up'?WL.up.lo:m.dir==='down'?WL.down.lo:m.lo,lane=m.dir==='up'?WL.up.lane:m.dir==='down'?WL.down.lane:m.lane;if(lo==null)continue;if(!endOpen(lo,lane,m.x,m.z)){m.ok=false;m.comp=-1;m.why='에스컬 끝 막힘(벽·난간)'}}}}
 // 바깥 출입구(손님): 문 한쪽이 바깥 — 안쪽 자리. 정문 = 방 이름에 '정문'
 const exits=[];const RID=new Map(REG.map(o=>[o.id,o]));
 for(const d of nav.doors){if(d.skip)continue;const out=d.a==='outside'?d.b:d.b==='outside'?d.a:null;if(out==null)continue;const ax=d.dir||[1,0],nx=-ax[1],nz=ax[0];let best=null;
  for(const s of [1,-1]){const px=d.p[0]+nx*s*1.0,pz=d.p[1]+nz*s*1.0,k=snap(px,pz,cust,.8);if(k<0)continue;const r=reg[k];const o=r>=0?REG[r]:null;const sc=(o&&o.id===out?2:0)+1;if(!best||sc>best.sc)best={sc,k}}
  const room=RID.get(out);const main=!!(room&&/정문/.test(room.n||''));if(best)exits.push({room:out,name:room?room.n:'',kind:d.kind,main,x:+cx(best.k).toFixed(3),z:+cz(best.k).toFixed(3),comp:LC.id[best.k],door:d.p})}
 // 길 마디: 포털 입 + 손님 문(양쪽 다 걷는 곳) + 바깥 출입구. 같은 덩어리끼리 격자 최단 거리(8방향, 대각 √2)
 const nodes=[];const addN=(x,z,t,ref)=>{const k=snap(x,z,cust,1.0);if(k<0)return;for(const q of nodes)if(Math.abs(q.x-cx(k))<.6&&Math.abs(q.z-cz(k))<.6){if(t!=='door')q.t=t,q.ref=ref;return}nodes.push({x:+cx(k).toFixed(3),z:+cz(k).toFixed(3),k,c:LC.id[k],t,ref})};
 for(const m of mouths)if(m.ok&&!m.staff&&m.comp>=0)addN(m.x,m.z,'portal',m.key+(m.dir==='end'?'@'+m.lo+'/'+m.lane:''));
 for(const e of exits)addN(e.x,e.z,e.main?'main':'exit',e.room);
 for(const d of nav.doors){if(d.skip||d.a==='outside'||d.b==='outside')continue;addN(d.p[0],d.p[1],'door',d.a+'|'+d.b)}
 return{n:F.n||nav.F,y:nav.y,h:nav.h,W,H,cs,x0,z0,reg,REG,dfill,code,navDoors:nav.doors,Fdata:F,isP,cust,staff,LC,LS,kAt,cx,cz,snap,mouths,exits,nodes}}
// 격자 최단 거리(한 점에서) — Dijkstra 8방향(대각은 두 옆 칸도 걷는 곳일 때만). dist Float32Array(재사용 가능)
function gridDist(fl,m,k0,dist,heap){const {W,H}=fl,N=W*H;dist=dist||new Float32Array(N);dist.fill(1e9);heap=heap||new Int32Array(N*4);const hk=new Float32Array(heap.length);let n=0;
 const up=(i)=>{while(i>0){const p=(i-1)>>1;if(hk[p]<=hk[i])break;const a=heap[p];heap[p]=heap[i];heap[i]=a;const b=hk[p];hk[p]=hk[i];hk[i]=b;i=p}};
 const down=(i)=>{for(;;){const l=2*i+1,r=l+1;let s=i;if(l<n&&hk[l]<hk[s])s=l;if(r<n&&hk[r]<hk[s])s=r;if(s===i)break;const a=heap[s];heap[s]=heap[i];heap[i]=a;const b=hk[s];hk[s]=hk[i];hk[i]=b;i=s}};
 const pushH=(k,d)=>{if(n>=heap.length)return;heap[n]=k;hk[n]=d;up(n++)};
 dist[k0]=0;pushH(k0,0);const cs=fl.cs,D2=cs*Math.SQRT2;
 while(n){const k=heap[0],d=hk[0];n--;if(n){heap[0]=heap[n];hk[0]=hk[n];down(0)}if(d>dist[k])continue;const i=k%W,j=(k/W)|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=H)continue;const q=b*W+a;if(!m[q])continue;if(di&&dj&&(!m[j*W+a]||!m[b*W+i]))continue;const nd=d+(di&&dj?D2:cs);if(nd<dist[q]){dist[q]=nd;pushH(q,nd)}}}
 return dist}
// 길 마디 선: 같은 덩어리 마디끼리(포털·출입구 마디는 전부, 문 마디는 가까운 4개)
function nodeEdges(fl){const out=[];const N=fl.W*fl.H;const dist=new Float32Array(N),heap=new Int32Array(N*4);
 for(let a=0;a<fl.nodes.length;a++){const A=fl.nodes[a];gridDist(fl,fl.cust,A.k,dist,heap);const cand=[];
  for(let b=0;b<fl.nodes.length;b++){if(b===a)continue;const B=fl.nodes[b];if(B.c!==A.c)continue;const d=dist[B.k];if(d<1e8)cand.push([b,d])}
  cand.sort((p,q)=>p[1]-q[1]);const keep=A.t==='door'?cand.slice(0,4):cand.filter(c=>fl.nodes[c[0]].t!=='door'||cand.indexOf(c)<4);
  for(const [b,d] of keep)if(a<b||!out.some(e=>e[0]===b&&e[1]===a))out.push([a,b,+d.toFixed(2)])}
 return out}
// 층 사이 이음(포털 표): fls = {층이름: floor()} — 돌려줌 [{k,id,from:{f,mi},to:{f,mi},cost}] (mi = 그 층 mouths 번호)
const ORDER=['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
const COST={stair:75,esc:32,ev:45};/* 한 층 넘는 '값'(m 단위, ×1.2): 에스컬 ≈ 38 m·EV 기다림+탐 ≈ 54 m는 걸리는 시간 그대로, 계단은 손님이 잘 안 쓰는 피난 계단이라 실제(≈ 22 m)보다 크게 90 m — 에스컬·EV 없을 때만 씀 */
function link(fls){const E=[];const by={};for(const f in fls)for(let i=0;i<fls[f].mouths.length;i++){const m=fls[f].mouths[i];(by[m.key]=by[m.key]||[]).push({f,i,m})}
 for(const key in by){const L=by[key];const k=L[0].m.k;
  if(k==='stair'){for(const a of L)for(const b of L){if(a===b)continue;const ia=ORDER.indexOf(a.f),ib=ORDER.indexOf(b.f);if(Math.abs(ia-ib)!==1)continue;E.push({k,id:a.m.id,staff:a.m.staff||b.m.staff,from:{f:a.f,mi:a.i},to:{f:b.f,mi:b.i},floors:1,cost:COST.stair*1.2})}
   /* 같은 층 다른 문(계단참을 지나 다른 문으로) — 피난 계단을 지름길로 쓰지 않게 직원만 */for(const a of L)for(const b of L)if(a!==b&&a.f===b.f)E.push({k,id:a.m.id,staff:true,from:{f:a.f,mi:a.i},to:{f:b.f,mi:b.i},floors:0,cost:8})}
  else if(k==='ev'){for(const a of L)for(const b of L){if(a.f===b.f)continue;const n=Math.abs(ORDER.indexOf(a.f)-ORDER.indexOf(b.f));E.push({k,id:a.m.id,staff:a.m.staff||b.m.staff,from:{f:a.f,mi:a.i},to:{f:b.f,mi:b.i},floors:n,cost:COST.ev*1.2+n*3})}}
  else if(k==='esc'){for(const a of L){const m=a.m;if(m.dir!=='up'&&m.dir!=='down')continue;const up=fls[m.to];if(!up)continue;
    /* 위층 끝 입: 같은 차선·반대 끝(pairEnd) */const ui=up.mouths.findIndex(q=>q.key===m.key&&q.dir==='end'&&q.lo===m.pairEnd&&q.lane===m.lane);if(ui<0)continue;
    if(m.dir==='up')E.push({k,id:m.id,staff:false,from:{f:a.f,mi:a.i},to:{f:m.to,mi:ui},floors:1,dir:'up',cost:COST.esc*1.2});
    else E.push({k,id:m.id,staff:false,from:{f:m.to,mi:ui},to:{f:a.f,mi:a.i},floors:1,dir:'down',cost:COST.esc*1.2})}}}
 /* 입을 못 놓은 선(타는 곳·내리는 곳이 벽·바닥 밖) = 못 씀 — 지우지 않고 표시만(검사·보고용) */for(const e of E){const A=fls[e.from.f].mouths[e.from.mi],B=fls[e.to.f].mouths[e.to.mi];if(!A.ok||!B.ok)e.blocked=(!A.ok?e.from.f+' 타는 곳':e.to.f+' 내리는 곳')+' 못 놓음'}
 return E}
// 23층 도달: 덩어리 그래프(층·덩어리) + 포털 이음 — 목표 덩어리에 닿는 덩어리 집합(손님만: 직원 포털 안 씀)
function reach(fls,E,targets){const id=(f,c)=>f+'#'+c;const adj=new Map();const add=(a,b)=>{if(!adj.has(b))adj.set(b,[]);adj.get(b).push(a)};/* 거꾸로 */
 for(const e of E){if(e.staff||e.blocked)continue;const A=fls[e.from.f].mouths[e.from.mi],B=fls[e.to.f].mouths[e.to.mi];if(A.comp<0||B.comp<0)continue;add(id(e.from.f,A.comp),id(e.to.f,B.comp))}
 const seen=new Set(targets);const q=[...targets];while(q.length){const b=q.pop();for(const a of adj.get(b)||[])if(!seen.has(a)){seen.add(a);q.push(a)}}return seen}
// 길 계획(층 넘는 여정): 시작 {f,x,z} → 목표 {f,x,z}. 포털 입끼리 Dijkstra(같은 층 = 격자 최단 거리, 층 사이 = 포털 cost). 손님은 직원 포털 안 씀.
//  돌려줌 {cost, legs:[{f, x,z → 다음 입, via:포털 key}]} 또는 null. 층마다 거리장 캐시(cache Map 'f|k').
function plan(fls,E,a,b,opt){opt=opt||{};const staffOK=!!opt.staff,cache=opt.cache||new Map();
 const field=(f,k)=>{const id=f+'|'+k;let d=cache.get(id);if(!d){const F=fls[f];d=gridDist(F,staffOK?F.staff:F.cust,k);cache.set(id,d)}return d};
 const kOf=(f,x,z)=>{const F=fls[f];return F.snap(x,z,staffOK?F.staff:F.cust,1.5)};
 const ka=kOf(a.f,a.x,a.z),kb=kOf(b.f,b.x,b.z);if(ka<0||kb<0)return null;
 const out=new Map();for(const e of E){if((e.staff&&!staffOK)||e.blocked)continue;const id=e.from.f+'#'+e.from.mi;if(!out.has(id))out.set(id,[]);out.get(id).push(e)}
 const mk=(f,mi)=>{const m=fls[f].mouths[mi];return fls[f].snap(m.x,m.z,staffOK?fls[f].staff:fls[f].cust,1.5)};
 const D=new Map(),P=new Map(),Q=[];const set=(id,d,pr)=>{if(!D.has(id)||d<D.get(id)){D.set(id,d);P.set(id,pr);Q.push([d,id])}};
 // 시작 층: 시작에서 그 층 입마다
 {const fa=field(a.f,ka);fls[a.f].mouths.forEach((m,i)=>{if(m.staff&&!staffOK)return;const k=mk(a.f,i);if(k>=0&&fa[k]<1e8)set(a.f+'#'+i,fa[k],null)});if(a.f===b.f&&fa[kb]<1e8)set('GOAL',fa[kb],null)}
 const done=new Set();
 while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const [d,id]=Q.splice(bi,1)[0];if(done.has(id)||d>D.get(id))continue;done.add(id);if(id==='GOAL')break;
  const [f,mi]=id.split('#');for(const e of out.get(id)||[]){const to=e.to.f+'#'+e.to.mi;const nd=d+e.cost;if(!D.has(to+'@in')||nd<D.get(to+'@in')){D.set(to+'@in',nd);P.set(to+'@in',{from:id,e})}
    // 내린 입에서 그 층 다른 입·목표로
    const kt=mk(e.to.f,e.to.mi);if(kt<0)continue;const ft=field(e.to.f,kt);
    fls[e.to.f].mouths.forEach((m,i)=>{if(i===e.to.mi||(m.staff&&!staffOK))return;const k=mk(e.to.f,i);if(k>=0&&ft[k]<1e8)set(e.to.f+'#'+i,nd+ft[k],{from:to+'@in'})});
    if(e.to.f===b.f&&ft[kb]<1e8)set('GOAL',nd+ft[kb],{from:to+'@in'})}}
 if(!D.has('GOAL'))return null;const steps=[];let cur='GOAL';while(cur){const pr=P.get(cur);steps.push(cur);cur=pr?pr.from:null}steps.reverse();
 const legs=[];for(const s of steps){const pr=P.get(s);if(pr&&pr.e)legs.push({k:pr.e.k,id:pr.e.id,from:pr.e.from.f,to:pr.e.to.f,dir:pr.e.dir||'both',e:pr.e})}
 return{cost:D.get('GOAL'),legs}}
const API={C,floor,gridDist,nodeEdges,link,reach,plan,ORDER,COST};
G.DEPT_AI_PORTAL=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
