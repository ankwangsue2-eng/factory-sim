// 백화점 사람 100명 평지 걷기(dept_ai_people.js) — 2026-12-15 본계정(dept:ai, 14차 회의 안 1 단계 ⑤).
// 길: 흐름장(1 m 칸) 8장 캐시 — 3명 이상이 같은 목표(포털 입·출입구·문)로 가면 그 목표 흐름장을 만들어 같이 씀. 나머지는 사람마다 A* 길(같은 1 m 칸, 틀당 시간 몫 안에서).
// 몸: 이웃 밀어내기 + 마주 오면 오른쪽으로(오른쪽 통행) + 앞사람 따라가기. 겹침은 '움직이기 전 검사'로 0(다른 몸과 0.5 m 안이면 그 걸음 안 받음 → 오른쪽부터 돌려 봄).
//  걷는 칸 = dept_ai_portal.floor()의 손님 칸(몸 0.25 m 들어가는 칸, 포털 몸 칸 뺌) — 층 이름으로 나누는 줄 0.
//  Zero-GC: 만들 때 잡은 배열만 고쳐 씀(tick·flush 안 new 0). 시계 = 받은 dt만, 판단 20 Hz 고정 걸음.
//  그림 = 7메서드 어댑터(setPose·setWalk; flush는 부르는 쪽이 틀마다 1번 — opt.ownFlush면 여기서). 발 위상 = 걸은 거리 / 보폭 0.7 m.
(function(G){'use strict';
const hyp=(a,b)=>Math.sqrt(a*a+b*b);/* Math.hypot은 V8에서 틱마다 힙을 씀(측정 8 MB/15 ms) — 두 수 전용으로 */
const BODY_R=.25,TICK=.05,LANE=.9/* 오른쪽 통행: 걸어 갈 점을 오른쪽으로 최대 0.9 m(걷는 칸 되는 만큼) */,LOPN0=22/* 좁은 곳(굵은 칸 트임 5×5 중 이 수 미만)에서만 */,CC=1.0/* 흐름장·길 칸 1 m */,MP=512/* 사람마다 길 칸 최대 */;
function create(fl,opt){opt=opt||{};const cap=opt.cap||100,NS=opt.slots||8,idBase=opt.idBase||0,BUD=opt.planBudget||6000/* 틱마다 길 짜기 몫(칸 펼침 수) — 시간 대신 세어서(결과 같음) */,POP=opt.pop||3;
 const {W,H,cs,x0,z0}=fl;let M=fl.cust;/* 사람마다 걷는 칸(opt.grids[n], 0 = 손님 칸 기본) — 엔진은 하나, 칸 표만 사람마다 고름 */const GRS=opt.grids&&opt.grids.length?opt.grids:[fl.cust],NG=GRS.length;const r=opt.r||BODY_R,SEP=2*r,D2=(SEP+.004)*(SEP+.004);/* 겹침 판정 0.504 m(녹화 소수 셋째 자리 반올림에도 0.5 m 안 깨짐) */const F32=Math.fround;
 const SD=new Uint32Array([(opt.seed>>>0)||1]);const rnd=()=>{SD[0]=Math.imul(SD[0],1664525)+1013904223;return SD[0]/4294967296};
 // ---- 1 m 굵은 격자: 몸 들어가는 잔 칸이 하나라도 있으면 걷는 칸. 옆 칸과 실제로 맞닿은(잔 칸끼리 이어진) 쪽만 이음 ----
 const f=Math.round(CC/cs),CW=Math.ceil(W/f),CH=Math.ceil(H/f),CN=CW*CH;let cw,open4,CPX,CPZ,OPN;
 function mkGrid(M){const cw=new Uint8Array(CN);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(M[j*W+i])cw[((j/f)|0)*CW+((i/f)|0)]=1;
 const open4=new Uint8Array(CN);
 for(let cj=0;cj<CH;cj++)for(let ci=0;ci<CW;ci++){const c=cj*CW+ci;if(!cw[c])continue;
  if(ci+1<CW&&cw[c+1]){const i=(ci+1)*f-1;let o=0;for(let j=cj*f;j<Math.min(H,(cj+1)*f)&&!o;j++)if(i+1<W&&M[j*W+i]&&M[j*W+i+1])o=1;if(o)open4[c]|=1}
  if(cj+1<CH&&cw[c+CW]){const j=(cj+1)*f-1;let o=0;for(let i=ci*f;i<Math.min(W,(ci+1)*f)&&!o;i++)if(j+1<H&&M[j*W+i]&&M[(j+1)*W+i])o=1;if(o)open4[c]|=2}}
 return{M,cw,open4}}
 const GD=GRS.map(mkGrid);let CUR=-1;
 const link=(c,d)=>{const ci=c%CW,cj=(c/CW)|0;if(d===0)return ci+1<CW&&(open4[c]&1)?c+1:-1;if(d===1)return ci>0&&(open4[c-1]&1)?c-1:-1;if(d===2)return cj+1<CH&&(open4[c]&2)?c+CW:-1;return cj>0&&(open4[c-CW]&2)?c-CW:-1};
 const diag=(c,a,b)=>{const p=link(c,a),q=link(c,b);if(p<0||q<0)return -1;const n=link(p,b);return n>=0&&n===link(q,a)?n:-1};
 const nb=(c,d)=>d<4?link(c,d):diag(c,(d-4)>>1,2+((d-4)&1));
 const cOf=(x,z)=>{const i=Math.floor((x-x0)/CC),j=Math.floor((z-z0)/CC);return(i<0||j<0||i>=CW||j>=CH)?-1:j*CW+i};
 const ccx=c=>x0+((c%CW)+.5)*CC,ccz=c=>z0+(((c/CW)|0)+.5)*CC;
 const fOK=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return i>=0&&j>=0&&i<W&&j<H&&M[j*W+i]===1};
 const los=(ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,L=hyp(dx,dz);if(L<1e-6)return true;for(let t=.08;t<L;t+=.12)if(!fOK(ax+dx/L*t,az+dz/L*t))return false;return fOK(bx,bz)};/* 몸 한 걸음(0.06 m)보다 촘촘히 */
 // 굵은 칸 c 안의 잔 걷는 칸 중 칸 가운데에 가장 가까운 점(걸어 갈 실제 자리) — 만들 때 한 번
 function mkCP(g){M=g.M;cw=g.cw;const CPX=new Float32Array(CN),CPZ=new Float32Array(CN);for(let c=0;c<CN;c++){if(!cw[c])continue;const ci=c%CW,cj=(c/CW)|0,mx=ccx(c),mz=ccz(c);let bd=1e9;
  for(let j=cj*f;j<Math.min(H,(cj+1)*f);j++)for(let i=ci*f;i<Math.min(W,(ci+1)*f);i++){if(!M[j*W+i])continue;const px=x0+(i+.5)*cs,pz=z0+(j+.5)*cs,d=(px-mx)**2+(pz-mz)**2;if(d<bd){bd=d;CPX[c]=px;CPZ[c]=pz}}}
 g.CPX=CPX;g.CPZ=CPZ;
 // 굵은 칸 트임(둘레 5×5 걷는 칸 수 0~25) — 좁은 곳(복도·문)에서 나오는 사람 먼저(넓은 쪽이 비켜 줌)
 const OPN=new Uint8Array(CN);for(let c=0;c<CN;c++){if(!cw[c])continue;const ci=c%CW,cj=(c/CW)|0;let n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const i=ci+a,j=cj+b;if(i>=0&&j>=0&&i<CW&&j<CH&&cw[j*CW+i])n++}OPN[c]=n}
 g.OPN=OPN}
 function useGrid(k){if(k===CUR)return;CUR=k;const g=GD[k];M=g.M;cw=g.cw;open4=g.open4;CPX=g.CPX;CPZ=g.CPZ;OPN=g.OPN}
 for(const g of GD)mkCP(g);CUR=-1;useGrid(0);
 const opn=(x,z)=>{const c=cOf(x,z);return c<0?0:OPN[c]};
 // ---- 힙(흐름장·A* 같이 씀) ----
 const HP=new Int32Array(CN*8),HK=new Float32Array(CN*8);let hn=0;
 const hpush=(k,d)=>{if(hn>=HP.length)return;let i=hn++;HP[i]=k;HK[i]=d;while(i>0){const p=(i-1)>>1;if(HK[p]<=HK[i])break;let t=HP[p];HP[p]=HP[i];HP[i]=t;const u=HK[p];HK[p]=HK[i];HK[i]=u;i=p}};
 const hpop=()=>{const k=HP[0];hn--;if(hn){HP[0]=HP[hn];HK[0]=HK[hn];let i=0;for(;;){const l=2*i+1,q=l+1;let s=i;if(l<hn&&HK[l]<HK[s])s=l;if(q<hn&&HK[q]<HK[s])s=q;if(s===i)break;let t=HP[s];HP[s]=HP[i];HP[i]=t;const u=HK[s];HK[s]=HK[i];HK[i]=u;i=s}}return k};
 // ---- 흐름장 8장 ----
 const FD=[],FK=new Int32Array(NS).fill(-1),FT=new Float64Array(NS);for(let s=0;s<NS;s++)FD.push(new Float32Array(CN));
 const GCN=new Uint16Array(CN*NG);/* 열쇠 = 칸표×CN + 목표 칸 *//* 목표 칸마다 지금 그리로 가는 사람 수(인기) */
 const K=new Float64Array(4);let uidN=0,bud=0;
 const stat={hits:0,builds:0,evicts:0,astar:0,planWait:0,rejects:0,stalls:0,maxStill:0,yields:0,cycles:0,gives:0,dwellMoves:0,arrivals:0,blocked:0,spawned:0};
 function buildField(s,key){const goal=key%CN;const D=FD[s];D.fill(1e9);hn=0;D[goal]=0;hpush(goal,0);
  while(hn){const d0=HK[0];const c=hpop();if(d0>D[c])continue;for(let d=0;d<8;d++){const n=nb(c,d);if(n<0)continue;const nd=d0+(d<4?CC:CC*1.4142);if(nd<D[n]){D[n]=nd;hpush(n,nd)}}}
  FK[s]=key;FT[s]=K[0];stat.builds++;bud-=CN}
 const fieldOf=key=>{for(let s=0;s<NS;s++)if(FK[s]===key){FT[s]=K[0];return s}return -1};
 function maybeField(goal){/* goal = 열쇠 *//* 인기 목표면 흐름장(빈 장, 없으면 지금 인기 가장 낮은 장을 바꿈) */let e=-1;for(let s=0;s<NS;s++){if(FK[s]<0){e=s;break}if(e<0||GCN[FK[s]]<GCN[FK[e]]||(GCN[FK[s]]===GCN[FK[e]]&&FT[s]<FT[e]))e=s}
  if(FK[e]>=0&&GCN[FK[e]]>=GCN[goal])return -1;if(FK[e]>=0)stat.evicts++;buildField(e,goal);return e}
 // ---- 사람마다 A* 길(굵은 칸) ----
 const AG=new Float32Array(CN),AS=new Int32Array(CN),AP=new Int32Array(CN);let aStamp=0;
 const PATH=new Int32Array(cap*MP),PL=new Int16Array(cap),PI=new Int16Array(cap);
 const AGO=new Int32Array(2);const h=c=>{const dx=Math.abs(c%CW-AGO[0]),dz=Math.abs(((c/CW)|0)-AGO[1]);return CC*(Math.max(dx,dz)+.4142*Math.min(dx,dz))};/* 목표 칸은 배열에(틱 안 함수 안 만듦) */
 function astar(i,c0,goal){aStamp++;hn=0;AS[c0]=aStamp;AG[c0]=0;AP[c0]=-1;AGO[0]=goal%CW;AGO[1]=(goal/CW)|0;
  hpush(c0,h(c0));let found=false,n=0;
  while(hn){const c=hpop();bud--;if(c===goal){found=true;break}if(++n>CN*2)break;const g0=AG[c];
   for(let d=0;d<8;d++){const m=nb(c,d);if(m<0)continue;const g=g0+(d<4?CC:CC*1.4142);if(AS[m]!==aStamp||g<AG[m]-1e-4){AS[m]=aStamp;AG[m]=g;AP[m]=c;hpush(m,g+h(m))}}}
  stat.astar++;if(!found){PL[i]=0;PI[i]=0;return false}
  let L=0;for(let c=goal;c>=0;c=AP[c])L++;const base=i*MP,keep=Math.min(L,MP);/* 길이 MP 넘으면 앞쪽 MP칸만(끝 가까이 가면 다시 짬) */
  let q=L-1;for(let c=goal;c>=0;c=AP[c],q--)if(q<keep)PATH[base+q]=c;PL[i]=keep;PI[i]=0;return true}
 // ---- 사람 표(SoA) ----
 const A={alive:new Uint8Array(cap),x:new Float32Array(cap),z:new Float32Array(cap),vx:new Float32Array(cap),vz:new Float32Array(cap),yaw:new Float32Array(cap),walk:new Float32Array(cap),sp:new Float32Array(cap),v:new Float32Array(cap),
  gx:new Float32Array(cap),gz:new Float32Array(cap),gc:new Int32Array(cap).fill(-1),need:new Uint8Array(cap),best:new Float32Array(cap),prog:new Float32Array(cap),block:new Float32Array(cap),arrived:new Uint8Array(cap),yt:new Float32Array(cap)/* 비켜 주기 남은 s */,gv:new Float32Array(cap)/* 양보(멈춰 줌) 남은 s */,yj:new Int32Array(cap).fill(-1)/* 누구 길을 비켜 주나 */,ny:new Uint8Array(cap)/* 이 목표로 가며 비켜 준 횟수 — 3번이면 '먼저 갈 사람'(굶음 막기) */,bk:new Int32Array(cap).fill(-1)/* 나를 막은 사람 */,md:new Int8Array(cap)/* 진단: 길 방식 */,tx:new Float32Array(cap),tz:new Float32Array(cap)/* 진단: 걸어 갈 점 */,uid:new Int32Array(cap),tag:new Int32Array(cap).fill(-1),gm:new Uint8Array(cap)/* 걷는 칸 표 번호 */,ltc:new Int32Array(cap).fill(-1),ltT:new Float64Array(cap)/* 잔 격자 4 m 길 목표 칸 고정(왔다 갔다 막기) */};
 // ---- 이웃 해시(1 m) ----
 const HW=Math.ceil(W*cs)+1,HH=Math.ceil(H*cs)+1,hHead=new Int32Array(HW*HH).fill(-1),hNext=new Int32Array(cap).fill(-1),hOf=new Int32Array(cap).fill(-1);
 const hIdx=(x,z)=>{let i=Math.floor(x-x0),j=Math.floor(z-z0);if(i<0)i=0;if(j<0)j=0;if(i>=HW)i=HW-1;if(j>=HH)j=HH-1;return j*HW+i};
 function hIns(i){const h=hIdx(A.x[i],A.z[i]);hOf[i]=h;hNext[i]=hHead[h];hHead[h]=i}
 function hDel(i){const h=hOf[i];if(h<0)return;if(hHead[h]===i)hHead[h]=hNext[i];else for(let j=hHead[h];j>=0;j=hNext[j])if(hNext[j]===i){hNext[j]=hNext[i];break}hOf[i]=-1}
 // 자리 (px,pz)에 서도 되나: 다른 몸과 0.5 m 밖(이미 붙어 있던 사이면 더 가까워지지만 않으면)
 // 막는 사람: (px,pz)에 서면 i와 0.5 m 안으로 더 가까워지는 사람 번호(없으면 −1)
 // 바깥 몸(층 밖에서 온 사람 — 에스컬·EV 안 사람 등, 건물 관리자가 틱마다 넣음): 원 OBN개. 막는 사람 번호 = −2
 const OBM=opt.obsMax||32,OBX=new Float32Array(OBM),OBZ=new Float32Array(OBM);let OBN=0;
 function blockerAt(i,px,pz){for(let k=0;k<OBN;k++){const dx=OBX[k]-px,dz=OBZ[k]-pz;if(dx*dx+dz*dz<D2){if(i<0)return -2;const ox=OBX[k]-A.x[i],oz=OBZ[k]-A.z[i];if(dx*dx+dz*dz<ox*ox+oz*oz-1e-7)return -2}}
  const ci=Math.floor(px-x0),cj=Math.floor(pz-z0);for(let b=cj-1;b<=cj+1;b++){if(b<0||b>=HH)continue;for(let a=ci-1;a<=ci+1;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){if(j===i)continue;
   const dx=A.x[j]-px,dz=A.z[j]-pz,d=dx*dx+dz*dz;if(d<D2){if(i<0)return j;const ox=A.x[j]-A.x[i],oz=A.z[j]-A.z[i];if(d<ox*ox+oz*oz-1e-7)return j}}}}return -1}
 function freeFor(i,px,pz){if(blockerAt(i,px,pz)===-2)return false;const ci=Math.floor(px-x0),cj=Math.floor(pz-z0);for(let b=cj-1;b<=cj+1;b++){if(b<0||b>=HH)continue;for(let a=ci-1;a<=ci+1;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){if(j===i)continue;
   const dx=A.x[j]-px,dz=A.z[j]-pz,d=dx*dx+dz*dz;if(d<D2){if(i<0)return false;const ox=A.x[j]-A.x[i],oz=A.z[j]-A.z[i];if(d<ox*ox+oz*oz-1e-7)return false}}}}return true}
 function add(x,z,gx,gz,speed,tag,ign,gm){x=F32(x);z=F32(z);gm=gm>0&&gm<NG?gm:0;useGrid(gm);if(!fOK(x,z))return -1;{const n0=OBN;if(ign)OBN=0;/* ign: 바깥 몸은 안 봄(건물 관리자가 따로 봄) */const ok=freeFor(-1,x,z);OBN=n0;if(!ok)return -1}let i=-1;for(let k=0;k<cap;k++)if(!A.alive[k]){i=k;break}if(i<0)return -1;
  A.alive[i]=1;A.x[i]=x;A.z[i]=z;A.vx[i]=0;A.vz[i]=0;A.walk[i]=0;A.yaw[i]=0;A.v[i]=0;A.sp[i]=speed||(1.05+rnd()*.35);A.uid[i]=++uidN;A.tag[i]=tag==null?-1:tag;A.gm[i]=gm;A.gc[i]=-1;hIns(i);setGoal(i,gx,gz);stat.spawned++;return i}
 function setGoal(i,gx,gz){A.ltT[i]=0;const go=A.gm[i]*CN;if(A.gc[i]>=0&&GCN[go+A.gc[i]]>0)GCN[go+A.gc[i]]--;A.gx[i]=gx;A.gz[i]=gz;A.gc[i]=cOf(gx,gz);if(A.gc[i]>=0)GCN[go+A.gc[i]]++;A.arrived[i]=0;A.ny[i]=0;A.need[i]=1;PL[i]=0;A.best[i]=1e9;A.prog[i]=K[0];A.block[i]=0}
 function remove(i){if(!A.alive[i])return;const go=A.gm[i]*CN;if(A.gc[i]>=0&&GCN[go+A.gc[i]]>0)GCN[go+A.gc[i]]--;A.gm[i]=0;A.gc[i]=-1;hDel(i);A.alive[i]=0}
 // ---- 모서리: 다음 굵은 칸이 곧게 안 보이면 잔 격자(0.25 m) 둘레 1.75 m 안에서 BFS로 그 칸까지 길 → 곧게 보이는 가장 먼 점 ----
 const LRM=16,LWM=2*LRM+1,LQ=new Int32Array(LWM*LWM),LPv=new Int32Array(LWM*LWM),LS=new Int32Array(LWM*LWM);let lStamp=0,LR=7,LW=15;
 function local(i,tc,big){LR=big?LRM:7;LW=2*LR+1;/* big: 2 s 넘게 목표에 못 다가감(굵은 칸으론 이어졌는데 잔 칸 길은 4 m 돌아가야 하는 곳 — 14F 휴게실 문 옆 벽 토막) → 둘레 4 m */const ai=Math.floor((A.x[i]-x0)/cs),aj=Math.floor((A.z[i]-z0)/cs);lStamp++;let qh=0,qt=0;const s0=LR*LW+LR;LS[s0]=lStamp;LPv[s0]=-1;LQ[qt++]=s0;let hit=-1;
  while(qh<qt){const q=LQ[qh++];const li=q%LW,lj=(q/LW)|0,gi=ai+li-LR,gj=aj+lj-LR;
   if(q!==s0&&cOf(x0+(gi+.5)*cs,z0+(gj+.5)*cs)===tc){hit=q;break}
   for(let d=0;d<8;d++){const di=d<4?(d===0?1:d===1?-1:0):(d&1?1:-1),dj=d<4?(d===2?1:d===3?-1:0):(d<6?1:-1);const ni=li+di,nj=lj+dj;if(ni<0||nj<0||ni>=LW||nj>=LW)continue;const n=nj*LW+ni;if(LS[n]===lStamp)continue;
    const Gi=ai+ni-LR,Gj=aj+nj-LR;if(Gi<0||Gj<0||Gi>=W||Gj>=H||!M[Gj*W+Gi])continue;if(di&&dj&&(!M[(aj+lj-LR)*W+Gi]||!M[Gj*W+(ai+li-LR)]))continue;LS[n]=lStamp;LPv[n]=q;LQ[qt++]=n}}
  if(hit<0)return false;/* 길 따라 거꾸로: 곧게 보이는 가장 먼 점 */let q=hit;while(q>=0){const px=x0+(ai+q%LW-LR+.5)*cs,pz=z0+(aj+((q/LW)|0)-LR+.5)*cs;if(los(A.x[i],A.z[i],px,pz)){DIR[0]=px;DIR[1]=pz;return true}q=LPv[q]}return false}
 // ---- 가고 싶은 쪽(DIR = 다음 걸어 갈 점) — 돌려줌 −1 = 길 짤 몫 없음(이번 틱 섬) ----
 const DIR=new Float32Array(2);
 function want(i,tB){const ax=A.x[i],az=A.z[i],gx=A.gx[i],gz=A.gz[i],c=cOf(ax,az),goal=A.gc[i];
  if(c===goal||(Math.abs(gx-ax)<2.5&&Math.abs(gz-az)<2.5&&los(ax,az,gx,gz))){DIR[0]=gx;DIR[1]=gz;return 0}
  const gk=goal<0?goal:A.gm[i]*CN+goal;let s=fieldOf(gk);if(s<0&&GCN[gk]>=POP&&bud>CN)s=maybeField(gk);
  if(A.ltT[i]>K[0]){if(c===A.ltc[i])A.ltT[i]=0;else if(local(i,A.ltc[i],true))return 4;else A.ltT[i]=0}
  const stuck=K[0]-A.prog[i]>2&&A.bk[i]<0;const alone=(A.block[i]>.5&&A.bk[i]<0)||stuck;/* 사람 아닌 벽에 걸려 0.5 s 넘게 못 감 → 잔 격자 길 */
  if(s>=0){stat.hits++;const D=FD[s];if(c<0||D[c]>=1e8){DIR[0]=gx;DIR[1]=gz;return 1}
   let cc=c,tx=CPX[c],tz=CPZ[c],got=false;for(let st=0;st<3;st++){let best=cc,bd=D[cc];for(let d=0;d<8;d++){const n=nb(cc,d);if(n>=0&&D[n]<bd-1e-4){bd=D[n];best=n}}if(best===cc)break;cc=best;
    if(!alone&&los(ax,az,CPX[cc],CPZ[cc])){tx=CPX[cc];tz=CPZ[cc];got=true}else{if(!got){/* 첫 칸도 곧게 안 보임(모서리) → 잔 격자 길(오른쪽 통행 옆 밀기 안 함) */if(local(i,cc,stuck)){if(stuck){A.ltc[i]=cc;A.ltT[i]=K[0]+6}return 4}tx=CPX[cc];tz=CPZ[cc];got=true}break}}
   DIR[0]=tx;DIR[1]=tz;return 1}
  if(A.need[i]||PL[i]===0){if(bud<=0){stat.planWait++;return -1}A.need[i]=0;if(c<0||!astar(i,c,goal)){DIR[0]=gx;DIR[1]=gz;return 2}}
  const base=i*MP;let k=PI[i];
  {let near=1e9,nk=k,nearAny=1e9;for(let q=k;q<Math.min(PL[i],k+4);q++){const p=PATH[base+q],d=hyp(CPX[p]-ax,CPZ[p]-az);if(d<nearAny)nearAny=d;if(d<near&&(q===k||los(ax,az,CPX[p],CPZ[p]))){near=d;nk=q}}near=Math.min(near,nearAny);/* 앞 칸으로 건너뛰기는 곧게 보일 때만(벽 너머 가까운 칸으로 건너뛰어 벽에 붙던 것) */if(near>2.5){A.need[i]=1;DIR[0]=CPX[PATH[base+k]];DIR[1]=CPZ[PATH[base+k]];return 2}k=nk}/* 길에서 2.5 m 넘게 밀려남 → 다음 틱에 다시 짬 */
  while(k<PL[i]-1&&hyp(CPX[PATH[base+k]]-ax,CPZ[PATH[base+k]]-az)<.75)k++;
  let t=k;for(let q=k+1;q<Math.min(PL[i],k+4);q++){const p=PATH[base+q];if(los(ax,az,CPX[p],CPZ[p]))t=q;else break}
  PI[i]=k;if(k>=PL[i]-1&&PATH[base+PL[i]-1]!==goal)A.need[i]=1;const p=PATH[base+t];if((alone||!los(ax,az,CPX[p],CPZ[p]))&&p!==c&&local(i,p,stuck)){if(stuck){A.ltc[i]=p;A.ltT[i]=K[0]+6}return 4}DIR[0]=CPX[p];DIR[1]=CPZ[p];return 2}
 // ---- 막힘 알아채고 풀기(틱마다 한 번, 사람마다 '나를 막은 사람' bk로 기다림 그래프) ----
 //  굶음 막기: 같은 목표로 가며 3번 비켜 준 사람은 '먼저 갈 사람' — ④에서 안 비키고 ⑤에서 상대가 비킴(시간으로 바뀌지 않는 표시라 서로 번갈아 비키며 흔들리지 않음)
 //  ① 고리(서로 막음, 6명 안): 고리에서 가장 넓은 곳에 선 사람(같으면 uid 큰 사람) 하나만 비켜 줌 — 좁은 곳(복도·문)에서 나오는 사람 먼저
 //  ④ 마주 막힘: 1.3 m 앞 반대로 가는 사람이 더 좁은 곳(같으면 uid 작은 쪽 먼저)이면 내가 비킴 · ⑤ 3 s 넘게 마주 막혔고 막는 사람이 나보다 좁지 않은 곳이면 그 사람이 비킴
 //  ② 끝이 머무는(도착해 구경 중) 사람: 그 사람이 1.0 s 비켜 줌(길 막고 서 있지 않음)
 //  ③ 고리 아닌데 1.2 s 넘게 같은 사람에게 막힘(줄에 못 끼어듦): 막는 사람이 움직이는 중이면 1.0 s 멈춰 줌(지퍼 합류) — 같은 사람이 계속 멈춰 주지 않게 쉼 2 s
 const LOPN=opt.lopn||LOPN0,NYP=opt.nyp||255;/* 굶음 막기 표시: 시험에서 켜면 오히려 막힘 늘어 기본 끔(255) */const RC=new Int32Array(8),GVR=new Float32Array(cap),RU=opt.rules==null?30:opt.rules;/* 1 = ③ 멈춰 줌(기본 끔 — 시험에서 오히려 막힘 늘림), 2 = ④ 마주 막힘, 4 = ① 고리, 8 = ② 머무는 사람 비킴, 16 = ⑤ 마주 막는 사람 비킴 */
 function resolve(dt){for(let i=0;i<cap;i++){if(GVR[i]>0)GVR[i]-=dt}
  for(let i=0;i<cap;i++){if(!A.alive[i]||A.arrived[i]||A.bk[i]<0||A.yt[i]>0)continue;const still=K[0]-A.prog[i];if(still<1.0)continue;
   let n=0,c=i,cyc=false;while(n<7){RC[n++]=c;c=A.bk[c];if(c<0||!A.alive[c])break;if(c===i){cyc=true;break}let seen=false;for(let q=1;q<n;q++)if(RC[q]===c)seen=true;if(seen)break;if(A.arrived[c]||A.gv[c]>0)break}
   if(cyc&&(RU&4)){let lo=-1;for(let q=0;q<n;q++){const a=RC[q];if(lo<0)lo=a;else{const oa=opn(A.x[a],A.z[a]),ol=opn(A.x[lo],A.z[lo]);if(oa>ol||(oa===ol&&A.uid[a]>A.uid[lo]))lo=a}}
    if(A.yt[lo]<=0){A.yt[lo]=1.2;A.yj[lo]=A.bk[lo];stat.yields++;stat.cycles++}continue}
   if((RU&8)&&c>=0&&A.alive[c]&&A.arrived[c]&&A.yt[c]<=0){A.yt[c]=1.0;A.yj[c]=RC[n-1];stat.dwellMoves++;continue}
   /* ④ 마주 막힘(고리로 안 잡힌 엇갈림): 1.3 m 앞에서 나와 반대로 가는 사람이 더 좁은 곳에 있으면 내가 비킴. 같은 넓이면 uid 큰 쪽이 2.5 s 뒤 비킴 */
   if(RU&2){const ax=A.x[i],az=A.z[i],dg=hyp(A.gx[i]-ax,A.gz[i]-az)||1,hx0=(A.gx[i]-ax)/dg,hz0=(A.gz[i]-az)/dg,myO=opn(ax,az);let give=false;const ci=Math.floor(ax-x0),cj=Math.floor(az-z0);
    for(let b=cj-2;b<=cj+2&&!give;b++){if(b<0||b>=HH)continue;for(let a=ci-2;a<=ci+2&&!give;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){if(j===i||A.arrived[j])continue;const ox=A.x[j]-ax,oz=A.z[j]-az,d=hyp(ox,oz);if(d>1.3||ox*hx0+oz*hz0<0)continue;
      const jg=hyp(A.gx[j]-A.x[j],A.gz[j]-A.z[j])||1;if(((A.gx[j]-A.x[j])*hx0+(A.gz[j]-A.z[j])*hz0)/jg>-.3)continue;
      {/* j가 실제로 나에게 오나: j 걸음 줄에서 내가 0.65 m 안(움직이는 j만 — 선 j는 길 막음으로 봄) */const jv=hyp(A.vx[j],A.vz[j]);if(jv>.15){const ux=A.vx[j]/jv,uz=A.vz[j]/jv,rx_=-ox,rz_=-oz;if(rx_*ux+rz_*uz<0||Math.abs(-rx_*uz+rz_*ux)>.65)continue}}const jo=opn(A.x[j],A.z[j]),pv=A.ny[i]>=NYP,pj=A.ny[j]>=NYP;if((pj&&!pv)||(pj===pv&&(jo<myO||(jo===myO&&still>2.5&&A.uid[i]>A.uid[j]&&A.yt[j]<=0)))){give=true;A.yj[i]=j;break}}}}
    if(give){A.yt[i]=1.2;if(A.ny[i]<255)A.ny[i]++;stat.yields++;continue}}
   /* ⑤ 3 s 넘게 마주 오는 사람(나보다 좁지 않은 곳)에게 막힘: 그 사람이 내 길에서 옆으로 비킴(쉼 3 s — 같은 사람만 계속 비키지 않게) */
   if((RU&16)&&still>3){const j=A.bk[i];if(j>=0&&!A.arrived[j]&&A.yt[j]<=0&&GVR[j]<=0&&((A.ny[i]>=NYP&&A.ny[j]<NYP)||(A.ny[i]>=NYP)===(A.ny[j]>=NYP)&&opn(A.x[j],A.z[j])>=opn(A.x[i],A.z[i]))){const dgi=hyp(A.gx[i]-A.x[i],A.gz[i]-A.z[i])||1,dgj=hyp(A.gx[j]-A.x[j],A.gz[j]-A.z[j])||1;
     if(((A.gx[i]-A.x[i])*(A.gx[j]-A.x[j])+(A.gz[i]-A.z[i])*(A.gz[j]-A.z[j]))/(dgi*dgj)<-.3){A.yt[j]=1.2;A.yj[j]=i;GVR[j]=3;stat.yields++;stat.gives++;continue}}}
   const j=A.bk[i];if((RU&1)&&still>3&&j>=0&&A.bk[j]!==i&&!A.arrived[j]&&A.v[j]>.2&&A.gv[j]<=0&&GVR[j]<=0){A.gv[j]=1.0;GVR[j]=3.0;stat.gives++}}}
 const ROT=new Float32Array([0,.4,-.4,.8,-.8,1.2,-1.2,1.65,-1.65,2.2,-2.2]);/* + = 오른쪽으로 돎 */
 const BR=opt.budRef||null;/* 여러 층 엔진이 한 틱 길 짜기 몫을 나눠 씀(건물 엔진이 틱마다 채움) — 여러 층이 같은 틱에 길을 몰아 짜 튀던 것 */
 function tick(dt){K[0]+=dt;bud=BR?BR[0]:BUD;const tB=0;
  resolve(dt);
  for(let i=0;i<cap;i++){if(!A.alive[i]||(A.arrived[i]&&A.yt[i]<=0))continue;
   useGrid(A.gm[i]);const ax=A.x[i],az=A.z[i],ddx=A.gx[i]-ax,ddz=A.gz[i]-az,dg=Math.max(1e-4,hyp(ddx,ddz));
   if(A.gv[i]>0){A.gv[i]-=dt;A.v[i]=0;A.vx[i]=0;A.vz[i]=0;continue}/* 양보: 멈춰 서서 끼어드는 사람 먼저 */
   if(!A.arrived[i]&&dg<.35){A.arrived[i]=1;A.v[i]=0;A.vx[i]=0;A.vz[i]=0;stat.arrivals++;if(opt.onArrive)opt.onArrive(i);continue}
   const yielding=A.yt[i]>0;if(yielding){A.yt[i]-=dt;if(A.yt[i]<=0){A.yt[i]=0;A.need[i]=1;if(A.arrived[i]&&dg>.5){A.arrived[i]=0;A.prog[i]=K[0];A.best[i]=1e9}/* 머물던 사람이 비켜 준 뒤 제자리로 돌아감(비켜 준 채 '도착'으로 남아 줄 머리가 입에 못 가던 것) */}}
   A.bk[i]=-1;
   const m0=yielding&&A.yj[i]>=0?-9:want(i,tB);/* 비킬 때도 길 쪽(벽 돌아가는 다음 점)을 알아 둠 */const pdx=m0>=0?DIR[0]-ax:ddx,pdz=m0>=0?DIR[1]-az:ddz,pdl=hyp(pdx,pdz)||1;
   const mode=yielding?3:m0;A.md[i]=mode;A.tx[i]=DIR[0];A.tz[i]=DIR[1];if(mode<0&&mode!==-9){A.v[i]=0;A.vx[i]*=.5;A.vz[i]*=.5;continue}
   let hx,hz;{const dx=DIR[0]-ax,dz=DIR[1]-az,L=hyp(dx,dz);if(mode===3||L<1e-4){hx=ddx/dg;hz=ddz/dg}else{hx=dx/L;hz=dz/L}}
   if(yielding){/* 비켜 주기 방향: 비켜 줄 사람 j가 가는 줄(j → j 목표)에서 옆으로 멀어지는 쪽 + j에게서 조금 멀어짐. j 없으면 1.5 m 안 이웃에서 멀어지는 쪽 */
    let qx=0,qz=0;const j=A.yj[i];
    if(j>=0&&A.alive[j]){let jx=A.gx[j]-A.x[j],jz=A.gz[j]-A.z[j];const jl=hyp(jx,jz)||1;jx/=jl;jz/=jl;const ox=ax-A.x[j],oz=az-A.z[j];const side=ox*-jz+oz*jx;const sg=Math.abs(side)<.05?1:Math.sign(side);
     qx=-jz*sg+ox*.3;qz=jx*sg+oz*.3}
    else{const ci=Math.floor(ax-x0),cj=Math.floor(az-z0);for(let b=cj-1;b<=cj+1;b++){if(b<0||b>=HH)continue;for(let a=ci-1;a<=ci+1;a++){if(a<0||a>=HW)continue;for(let k=hHead[b*HW+a];k>=0;k=hNext[k]){if(k===i)continue;const ox=ax-A.x[k],oz=az-A.z[k],d=hyp(ox,oz);if(d<1.5&&d>1e-4){qx+=ox/d*(1.5-d);qz+=oz/d*(1.5-d)}}}}
     for(let k=0;k<OBN;k++){const ox=ax-OBX[k],oz=az-OBZ[k],d=hyp(ox,oz);if(d<1.5&&d>1e-4){qx+=ox/d*(1.5-d)*2;qz+=oz/d*(1.5-d)*2}}}
    if(j<0){/* 누구를 비키는지 모를 때(바깥 몸·여럿): 내 목표 쪽이 '멀어지는 쪽'과 크게 어긋나지 않으면 목표 쪽으로 비킴(막다른 곳 안으로 밀려 들어가지 않게), 어긋나면 옆(목표에 가까운 쪽) */
     const La=hyp(qx,qz);if(La>1e-4){const ax_=qx/La,az_=qz/La,dgx=pdx/pdl,dgz=pdz/pdl,c=ax_*dgx+az_*dgz;/* 목표 쪽 = 길 다음 점 쪽 */if(c>-.3){qx=ax_+dgx;qz=az_+dgz}else{const s1=-az_,s2=ax_;const sg=(s1*dgx+s2*dgz)>=0?1:-1;qx=s1*sg+ax_*.3;qz=s2*sg+az_*.3}}}
    const L=hyp(qx,qz);if(L>1e-4){hx=qx/L;hz=qz/L}}
   /* 오른쪽 통행: 걸어 갈 점을 내 오른쪽으로 LANE(0.9 m)부터 0.15 m씩 줄여 걷는 칸 되는 곳 — 복도에선 오른쪽 벽 쪽 줄. 목표 2.5 m 안(mode 0)은 안 함 */
   if(mode>0&&mode<3&&(opn(ax,az)<LOPN||opn(DIR[0],DIR[1])<LOPN)){const rx0=-hz,rz0=hx;for(let o=LANE;o>.05;o-=.15){const tx=DIR[0]+rx0*o,tz=DIR[1]+rz0*o;if(fOK(tx,tz)&&los(ax,az,tx,tz)&&los(tx,tz,DIR[0],DIR[1])){const dx=tx-ax,dz=tz-az,L=hyp(dx,dz);if(L>1e-3){hx=dx/L;hz=dz/L}break}}}
   // 이웃: 밀어내기 + 마주 오면 오른쪽 + 같은 쪽 앞사람 속도 맞춤
   let px=0,pz=0,onc=0,slow=1;const rx=-hz,rz=hx;/* 내 오른쪽 */
   {const ci=Math.floor(ax-x0),cj=Math.floor(az-z0);for(let b=cj-2;b<=cj+2;b++){if(b<0||b>=HH)continue;for(let a=ci-2;a<=ci+2;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){if(j===i)continue;
     const ox=A.x[j]-ax,oz=A.z[j]-az,d=Math.sqrt(ox*ox+oz*oz);if(d>2.6||d<1e-5)continue;
     if(d<SEP+.3){const w=(SEP+.3-d)/(SEP+.3);px-=ox/d*w;pz-=oz/d*w}
     const ahead=ox*hx+oz*hz;if(ahead>0){const lat=ox*rx+oz*rz,vdot=A.vx[j]*hx+A.vz[j]*hz;
      if(vdot<-.15&&Math.abs(lat)<1.0&&ahead<2.6){onc++;const k=(1.0-Math.abs(lat))*(lat>.05?.4:1.2);px+=rx*k;pz+=rz*k}/* 마주 옴: 내 오른쪽으로(상대가 이미 내 오른쪽에 있으면 조금만) */
      else if(!A.arrived[j]&&A.yt[j]<=0&&Math.abs(lat)<SEP&&ahead<1.3&&vdot<A.sp[i]*.9&&((A.gx[j]-A.x[j])*hx+(A.gz[j]-A.z[j])*hz)>.5*hyp(A.gx[j]-A.x[j],A.gz[j]-A.z[j])){/* 같은 쪽으로 가는 앞사람만 따라감(서서 구경하는 사람·비키는 사람은 돌아 감) */const s=Math.max(.15,(ahead-SEP)/(1.3-SEP));if(s<slow)slow=s}
      else if(!A.arrived[j]&&A.block[j]>.4&&ahead<1.4&&Math.abs(lat)<1.1&&A.block[i]<.2){/* 옆 앞에서 끼어들려고 서 있는 사람: 속도 줄여 틈 줌(지퍼 합류) */if(.3<slow)slow=.3}}}}}}
   let wx=hx+px,wz=hz+pz;{const L=hyp(wx,wz);if(L<1e-4){wx=hx;wz=hz}else{wx/=L;wz/=L}}
   const sp=yielding?.6:A.sp[i]*(onc?.85:1)*slow,ac=2.5*dt;
   const nvx=A.vx[i]+Math.max(-ac,Math.min(ac,wx*sp-A.vx[i])),nvz=A.vz[i]+Math.max(-ac,Math.min(ac,wz*sp-A.vz[i]));
   let v0=hyp(nvx,nvz),ux,uz;if(v0<.05){ux=wx;uz=wz;v0=Math.max(v0,.3*sp)}else{ux=nvx/v0;uz=nvz/v0}
   // 후보 걸음 11개 중 되는 것에서 '가고 싶은 쪽(h)과 가장 맞는 것'(같으면 오른쪽) — 벽 따라 미끄러짐, 막힌 쪽으로 왔다 갔다 안 함
   let bt=-1,bs=-9,bdx=0,bdz=0,bv=0;
   for(let t=0;t<ROT.length;t++){const a=ROT[t],c=Math.cos(a),s=Math.sin(a);const dx=c*ux-s*uz,dz=c*uz+s*ux;/* + = 오른쪽 */
    const sc=dx*hx+dz*hz+(a>0?.005:0)-(t===0?0:.01*t);if(sc<=bs)continue;
    if(sc<-.1&&A.block[i]<1.0&&!yielding)continue;/* 뒤로 비키기는 1 s 넘게 막혔을 때만 */
    const vv=Math.min(v0,A.sp[i])*(t===0?1:t<3?.8:.55),nx=F32(ax+dx*vv*dt),nz=F32(az+dz*vv*dt);
    if(!fOK(nx,nz))continue;{const bj=blockerAt(i,nx,nz);if(bj!==-1){if(bj<0){stat.rejects++;if(t===0)A.bk[i]=-2;continue}stat.rejects++;if(t===0||A.bk[i]<0)A.bk[i]=bj;continue}}bs=sc;bt=t;bdx=dx;bdz=dz;bv=vv}
   if(bt===0||(bt>0&&bs>.85))A.bk[i]=-1;
   if(A.bk[i]===-2&&A.yt[i]<=0&&K[0]-A.prog[i]>1.0){A.yt[i]=1.0;A.yj[i]=-1;stat.yields++}/* 바깥 몸(에스컬·EV에서 드나드는 사람)에 막힘: 내가 비킴 — 바깥 몸이 먼저 *//* 가고 싶은 쪽으로 갔으면 막힌 것 아님 */
   if(bt<0){/* 미끄러짐: 돌린 후보가 다 칸 경계에 걸림 → 축 방향(가고 싶은 쪽의 x만·z만, 그다음 반대 축) */for(let t=0;t<4;t++){const dx=t===0?Math.sign(hx)||1:t===1?0:t===2?-(Math.sign(hx)||1):0,dz=t===1?Math.sign(hz)||1:t===3?-(Math.sign(hz)||1):0;
     const sc=dx*hx+dz*hz-.05*t;if(sc<=bs)continue;if(sc<-.1&&A.block[i]<1.0&&!yielding)continue;const vv=Math.min(v0,A.sp[i])*.6,nx=F32(ax+dx*vv*dt),nz=F32(az+dz*vv*dt);if(!fOK(nx,nz))continue;{const bj=blockerAt(i,nx,nz);if(bj!==-1){stat.rejects++;continue}}bs=sc;bt=20+t;bdx=dx;bdz=dz;bv=vv}}
   const moved=bt>=0;
   if(moved){const nx=F32(ax+bdx*bv*dt),nz=F32(az+bdz*bv*dt);hDel(i);A.x[i]=nx;A.z[i]=nz;hIns(i);A.vx[i]=bdx*bv;A.vz[i]=bdz*bv;A.v[i]=bv;A.walk[i]=(A.walk[i]+bv*dt/.7)%1;A.yaw[i]=Math.atan2(bdx,bdz)}
   if(!moved){A.vx[i]*=.3;A.vz[i]*=.3;A.v[i]=0;A.block[i]+=dt;stat.blocked++}else A.block[i]=Math.max(0,A.block[i]-dt);
   if(A.arrived[i]){A.prog[i]=K[0];continue}
   if(dg<A.best[i]-.3){A.best[i]=dg;A.prog[i]=K[0]}{const still=K[0]-A.prog[i];if(still>stat.maxStill)stat.maxStill=still;if(still>15&&still-dt<=15)stat.stalls++}}useGrid(0);if(BR)BR[0]=bud}
 function step(dt){if(!(dt>0))return;K[1]+=Math.min(dt,1);while(K[1]>=TICK){K[1]-=TICK;tick(TICK)}}
 function flush(ad){if(!ad)return;for(let i=0;i<cap;i++){if(!A.alive[i])continue;ad.setPose(idBase+i,A.x[i],0,A.z[i],A.yaw[i]);ad.setWalk(idBase+i,A.v[i],A.walk[i])}if(opt.ownFlush)ad.flush()}
 return{A,stat,add,remove,setGoal,step,tick,flush,cap,nudge(px,pz,R,skip){/* (px,pz) R m 안 걷는 사람에게 비켜 달라고(바깥 몸이 지나가야 할 때) — 비켜 주기 1 s, 바깥 몸 반대쪽으로 */const ci=Math.floor(px-x0),cj=Math.floor(pz-z0);let n=0;for(let b=cj-1;b<=cj+1;b++){if(b<0||b>=HH)continue;for(let a=ci-1;a<=ci+1;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){const dx=A.x[j]-px,dz=A.z[j]-pz;if(j!==skip&&dx*dx+dz*dz<R*R&&A.yt[j]<=0){A.yt[j]=1.0;A.yj[j]=-1;stat.yields++;n++}}}}return n},freeWalk(px,pz,R){/* 걷는 사람만 봄(바깥 몸 빼고) — 바깥 몸 자신이 움직일 때. R = 사이 거리(기본 0.5 + 0.01 여유) */R=R||SEP+.01;const R2=R*R;const ci=Math.floor(px-x0),cj=Math.floor(pz-z0);for(let b=cj-1;b<=cj+1;b++){if(b<0||b>=HH)continue;for(let a=ci-1;a<=ci+1;a++){if(a<0||a>=HW)continue;for(let j=hHead[b*HW+a];j>=0;j=hNext[j]){const dx=A.x[j]-px,dz=A.z[j]-pz;if(dx*dx+dz*dz<R2)return false}}}return true},obs(n,xs,zs){OBN=Math.min(n,OBM);for(let k=0;k<OBN;k++){OBX[k]=xs[k];OBZ[k]=zs[k]}},CW,CH,cw:GD[0].cw,fOK:(x,z)=>{const s=CUR;useGrid(0);const r=fOK(x,z);useGrid(s);return r},fOKg:(k,x,z)=>{const s=CUR;useGrid(k);const r=fOK(x,z);useGrid(s);return r},NG,cOf,freeFor,get t(){return K[0]},BODY_R:r,fields:{FK,GCN},
  count(){let n=0;for(let i=0;i<cap;i++)if(A.alive[i])n++;return n}}}
const API={create,BODY_R,TICK,CC};
G.DEPT_AI_PEOPLE=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
