// 영화관 손님(dept_ai_cinema.js) — 2026-12-15 본계정(dept:ai, 회의 단계 표 8번: a13 영화관 10명 → 엔진 할 일로 + setAct 규격 2판).
// 1층 중정 영화관(광수 12/14 결정): IMAX관 객석(1F-35)·4D관 객석(1F-37). 스크린 = 서쪽 벽(명세 lab/gpt/spec/1F_영화관.json evac '앞 구석' x 284~285).
//  좌석 표: 방 둘레에서 만듦(줄 간격 1.2 m·좌석 폭 0.55 m·서쪽 보고 앉음) — 좌석 수 = 명세 seats(imax 123, d4 57). 리클라이너관(+7 m 위층)은 1층 바닥 아니라 뺌.
//   좌석 줄 덩어리(좌석+무릎 길)는 평지 엔진 걷는 칸에서 뺌(걷는 사람이 객석을 가로지르지 않음) — 줄 안은 이 모듈이 몸을 직접 옮김(무릎 길 = 좌석 앞 0.6 m 선).
//   줄마다 양쪽 끝(옆 통로)에서 들어감. 반쪽 줄마다 가운데 자리부터 채움(들어온 사람이 앉은 사람 앞을 지나가지만 0.6 m 떨어짐 — 겹침 0, 뒤 사람이 앞 사람을 앞지를 일 없음).
//   나갈 때는 통로 쪽 자리부터(반쪽 줄마다 2.5 s 간격 + 줄마다 크레디트 0~180 s 흩어짐) + 일어나기 문지기(나가는 문마다 2.4 s에 1명, 나가는 중 4명까지, 정한 차례 그대로 — 한꺼번에 쏟아져 출구·로비 문이 E~F로 붐비던 것).
//  할 일(a13 10명 동선 → 엔진 할 일): 매표 창(유인)·키오스크·매점·화장실 → 좌석 → 상영 → 나감(바로 나감·다른 층 구경·화장실).
//   할 일 자리는 서비스마다 자리 몇 개(0.9 m 간격, 넓은 곳) — 다 차 있으면 그 할 일은 건너뜀(줄로 길 막지 않음).
//  보는 층이 아닐 때(1층 숫자): 좌석 들어가기·나오기는 바로(안 보임) — 보이게 되면 그 자리에서 이어감.
//  setAct(id, act, t01, yaw) — 어댑터 규격 2판(docs/dept/ai/어댑터_규격.md 5장). 앉을 때 t01 0→1(0.8 s), 일어날 때 1→0.
(function(G){'use strict';
const SEAT_W=.55,PITCH=1.2,LANE=.6,ENTRY=.85,V_ROW=.7,R2=.504*.504,SIT_T=.8;
const ACT={STAND:0,SIT:1,LOOK:2,USE:3};
function flat(a,o){if(typeof a[0]==='number'){o.push(a);return o}for(const b of a)flat(b,o);return o}
// ---- 좌석 표(층 바닥 격자에 맞춤) + 걷는 칸에서 객석 덩어리 뺌 — bldg 만들기 전에 부름 ----
const EXIT_GAP=2.4,EXIT_MAX=4;/* 나가는 문(관·쪽)마다 */
function prepare(F,fl,opt){opt=opt||{};const HALLS=opt.halls||[{id:'IMAX',room:'1F-35',n:123,S:14,back:2.0,din:[303.5,-3.1],dout:[[285,-24],[285,-3.1]]},{id:'4D',room:'1F-37',n:57,S:9,back:1.6,din:[300.5,-40],dout:[[284.4,-36.5],[284.4,-36.5]]}];
 /* 문(RULES 5장 영화관 관 문, 광수 12/14): 들어가는 문 = 입구(로비) 쪽 din, 나가는 문 = 객석 앞(스크린 쪽, 서쪽) dout[반쪽 줄] — 손님은 들어올 때 din, 나갈 때 dout으로만 지나감(한 문으로 몰려 붐비던 것도 나눔) */
 const halls=[];let bad=0;
 for(const h of HALLS){const room=F.rooms.find(r=>r.id===h.room);if(!room)continue;const pts=flat(room.p,[]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  const S=h.S,R=Math.ceil(h.n/S),zc=(z0+z1)/2,xb=x1-h.back;const rows=[];
  for(let r=0;r<R;r++)rows.push(xb-r*PITCH);
  const seats=[];let drop=R*S-h.n;
  for(let r=0;r<R;r++)for(let k=0;k<S;k++){/* 맨 앞줄 양 끝부터 뺌 */if(r===R-1&&drop>0){const e=Math.min(k,S-1-k);if(e<Math.ceil(drop/2)&&(k<S/2?e<Math.floor(drop/2)+(drop%2):e<Math.floor(drop/2)))continue}
   const z=zc+(k-(S-1)/2)*SEAT_W,x=rows[r],side=k<S/2?0:1;seats.push({hall:halls.length,r,k,x,z,side,lx:x-LANE,yaw:-Math.PI/2,g:-1,ok:true})}
  if(seats.length>h.n)seats.length=h.n;
  const zA=zc-(S-1)/2*SEAT_W,zB=zc+(S-1)/2*SEAT_W;
  const ent=rows.map(x=>[[x-LANE,zA-ENTRY],[x-LANE,zB+ENTRY]]);
  const ok=(x,z)=>{const k=fl.kAt(x,z);return k>=0&&fl.cust[k]===1&&!fl.isP[k]};
  for(const s of seats){if(!ok(s.x,s.z)||!ok(s.lx,s.z)){s.ok=false;bad++}}
  for(const e of ent)for(const p of e)if(!ok(p[0],p[1]))bad++;
  const wpt=(d)=>{/* 문 바깥 1.2 m(관 방 밖·걷는 칸) */if(!d)return null;for(const n of [[1,0],[-1,0],[0,1],[0,-1]]){const x=d[0]+n[0]*1.2,z=d[1]+n[1]*1.2;if(x>x0&&x<x1&&z>z0&&z<z1)continue;if(ok(x,z))return[x,z]}bad++;return null};
  halls.push({id:h.id,room:h.room,S,R,rows,seats,ent,win:wpt(h.din),wout:(h.dout||[]).map(wpt),box:[x0,x1,z0,z1],blk:[rows[R-1]-LANE-.3-.25,rows[0]+.3+.25,zA-.3-.25,zB+.3+.25],zA,zB})}
 // 객석 덩어리(좌석 앞뒤 + 몸 반지름) = 걷는 칸 아님(평지 엔진·흐름장·여정 거리 표 모두 이것으로)
 let cut=0;for(const H of halls){const [a,b,c,d]=H.blk;for(let k=0;k<fl.W*fl.H;k++){if(!fl.cust[k])continue;const x=fl.cx(k),z=fl.cz(k);if(x>a&&x<b&&z>c&&z<d){fl.cust[k]=0;cut++}}}
 return{halls,bad,cut}}
// ---- 손님 할 일 ----
function attach(B,prep,opt){opt=opt||{};const H=B.hook,P=B.P,fls=H.fls,FI=H.FI,rnd=H.rnd,PH=H.PH;const fname=opt.floor||'1F',fi=FI[fname],fl=fls[fname],E=H.ENG[fi];const CAP=P.alive.length;
 const halls=prep.halls;for(const h of halls){const [x0,x1,z0,z1]=h.box;H.NOD.push([fi,x0-.5,x1+.5,z0-.5,z1+.5])}H.NODES.length=0;if(H.warm)H.warm();/* 상영관 안은 구경 손님 목표 아님(끝난 뒤 나가는 관객과 맞부딪쳐 문에 갇히던 것) */const SEATS=[];for(const h of halls)for(const s of h.seats)if(s.ok)SEATS.push(s);
 // 서비스 자리: 가운데 점 둘레 걷는 칸(넓은 곳) 0.9 m 간격
 const open_=(x,z)=>{let n=0,c=0;for(let dz=-1.2;dz<=1.2;dz+=.3)for(let dx=-1.2;dx<=1.2;dx+=.3){if(dx*dx+dz*dz>1.44)continue;n++;const k=fl.kAt(x+dx,z+dz);if(k>=0&&fl.cust[k])c++}return n?c/n:0};
 const roomC=id=>{const r=fl.Fdata&&fl.Fdata.rooms?fl.Fdata.rooms.find(q=>q.id===id):null;if(!r)return null;const p=flat(r.p,[]);let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}return[x/p.length,z/p.length]};
 const SV=(opt.services||[{k:'ticket',c:[300,5],n:4,t:[20,40]},{k:'kiosk',c:[291,4],n:4,t:[15,30]},{k:'snack',c:[309,4],n:5,t:[30,60]},{k:'wc',c:roomC('1F-42')||[316,-38],n:4,t:[45,90]}]).map(s=>{const sp=[];for(let r=0;r<=4&&sp.length<s.n;r+=.9)for(let a=0;a<12&&sp.length<s.n;a++){const x=s.c[0]+Math.cos(a/12*Math.PI*2)*r,z=s.c[1]+Math.sin(a/12*Math.PI*2)*r;const k=fl.kAt(x,z);if(k<0||!fl.cust[k]||fl.isP[k]||open_(x,z)<.75)continue;if(sp.some(q=>Math.hypot(q[0]-x,q[1]-z)<.9))continue;sp.push([x,z]);if(!r)break}return{k:s.k,t:s.t,spots:sp,own:new Int16Array(sp.length).fill(-1)}});
 // 사람 상태
 const ST={NONE:0,GO_SV:1,AT_SV:2,GO_ROW:3,AT_ROW:4,IN:5,SEAT:6,OUT:7,DONE:8,GO_DOOR:9,EXITW:10};
 const C={st:new Uint8Array(CAP),seat:new Int16Array(CAP).fill(-1),sv:new Int8Array(CAP).fill(-1),spot:new Int16Array(CAP).fill(-1),todo:new Uint8Array(CAP)/* 비트: 1 매표 2 키오스크 4 매점 8 화장실 */,after:new Uint8Array(CAP)/* 0 나감 1 구경 2 화장실 뒤 나감 */,t:new Float64Array(CAP),s:new Float32Array(CAP),wt:new Float32Array(CAP),show:new Int16Array(CAP).fill(-1),pa:new Float32Array(CAP*8)/* 줄 안 길 4점 */,pn:new Uint8Array(CAP),L:new Float32Array(CAP),up:new Uint8Array(CAP)/* 상영 끝 — 일어날 시각 C.t */,ls:new Int16Array(CAP).fill(-1)/* 본 상영(비움 셈) */,dIn:new Uint8Array(CAP)/* 들어가는 문 지남 */};
 const stat={tickets:0,seated:0,late:0,seatFail:0,svSkip:0,svUse:0,inMax:0,outN:0,handWait:0,maxRowWait:0};
 // 상영: {hall, start, len, sold} — 상영 끝 = start+len, 손님은 start−12분~start−1.5분에 들어옴(5 %는 늦게 start+0~3분)
 const SHOWS=[];
 function addShow(hi,start,len,fill){const h=halls[hi];const n=Math.round(h.seats.filter(s=>s.ok).length*(fill==null?1:fill));const sh={hall:hi,start,len,n,spawn:[],sold:0,seated:0,endAt:start+len,empty:-1,out:0,lastIn:-1};for(let i=0;i<n;i++){const late=rnd()<.05;sh.spawn.push(late?start+rnd()*180:start-720+rnd()*630)}sh.spawn.sort((a,b)=>a-b);sh.si=0;SHOWS.push(sh);return sh}
 // 좌석 고르기: 반쪽 줄 중 (이미 판 자리 수 + 뒤에서 가운데 줄 선호) 가장 작은 것 → 그 반쪽 줄 가운데에 가장 가까운 빈자리
 function pickSeat(hi){const h=halls[hi];let best=null,bs=1e9;const mid=(h.R-1)*.35;for(let r=0;r<h.R;r++)for(let sd=0;sd<2;sd++){let n=0,free=null,fd=1e9;for(const s of h.seats){if(!s.ok||s.r!==r||s.side!==sd)continue;if(s.g>=0){n++;continue}const d=Math.abs(s.k-(h.S-1)/2);if(d<fd){fd=d;free=s}}if(!free)continue;const sc=n+Math.abs(r-mid)*.6+rnd()*.3;if(sc<bs){bs=sc;best=free}}return best}
 const seatIdx=s=>SEATS.indexOf(s);
 function spawn(sh){const g=H.enterAt();if(g<0)return false;const s=pickSeat(sh.hall);if(!s){stat.seatFail++;H.release(g,1);return true}s.g=g;C.seat[g]=seatIdx(s);C.dIn[g]=0;C.show[g]=SHOWS.indexOf(sh);C.ls[g]=C.show[g];C.up[g]=0;sh.sold++;stat.tickets++;
  const r=rnd();C.todo[g]=(r<.4?1:r<.7?2:0)|(rnd()<.35?4:0)|(rnd()<.12?8:0);C.after[g]=rnd()<.5?0:rnd()<.7?1:2;C.st[g]=ST.NONE;next(g);return true}
 function svFree(si){const S_=SV[si];for(let k=0;k<S_.spots.length;k++)if(S_.own[k]<0)return k;return -1}
 function next(g){/* 다음 할 일: 남은 서비스(상영 시작 전 4분 넘게 남았을 때만) → 좌석 */const sh=SHOWS[C.show[g]];const now=H.T[0];
  if(C.st[g]!==ST.OUT&&C.st[g]!==ST.DONE&&now<sh.start-240){for(let b=0;b<4;b++){if(!(C.todo[g]&(1<<b)))continue;C.todo[g]&=~(1<<b);const si=b;const k=svFree(si);if(k<0){stat.svSkip++;continue}const sp=SV[si].spots[k];if(!H.goTo(g,fi,sp[0],sp[1])){stat.svSkip++;continue}SV[si].own[k]=g;C.sv[g]=si;C.spot[g]=k;C.st[g]=ST.GO_SV;return}}
  goRow(g)}
 function rowEnt(s){const h=halls[s.hall];return h.ent[s.r][s.side]}
 function goRow(g){const s=SEATS[C.seat[g]];const h=halls[s.hall];if(!C.dIn[g]&&h.win){C.dIn[g]=1;C.st[g]=ST.GO_DOOR;if(H.goTo(g,fi,h.win[0],h.win[1]))return}/* 먼저 들어가는 문 바깥까지 */const e=rowEnt(s);C.st[g]=ST.GO_ROW;if(!H.goTo(g,fi,e[0],e[1])){C.st[g]=ST.AT_ROW;C.wt[g]=0}}
 function freeSv(g){if(C.sv[g]>=0){const S_=SV[C.sv[g]];if(S_.own[C.spot[g]]===g)S_.own[C.spot[g]]=-1}C.sv[g]=-1;C.spot[g]=-1}
 H.HK.arrive=g=>{const now=H.T[0];if(C.st[g]===ST.GO_SV){C.st[g]=ST.AT_SV;const S_=SV[C.sv[g]];C.t[g]=now+S_.t[0]+rnd()*(S_.t[1]-S_.t[0]);P.ph[g]=PH.SHOP;P.acode[g]=ACT.USE;stat.svUse++;return}
  if(C.st[g]===ST.AT_SV){P.ph[g]=PH.SHOP;return}/* 보이게 될 때 자리 맞춤 뒤 다시 도착 */
  if(C.st[g]===ST.GO_DOOR){goRow(g);return}
  if(C.st[g]===ST.EXITW){C.st[g]=ST.DONE;const sh=SHOWS[C.show[g]];if(sh)sh.out++;afterShow(g);return}/* 나가는 문 지남 → 다음 할 일 */
  if(C.st[g]===ST.GO_ROW||C.st[g]===ST.AT_ROW){C.st[g]=ST.AT_ROW;C.wt[g]=0;P.ph[g]=PH.SHOP;P.acode[g]=ACT.STAND;return}
  if(C.st[g]===ST.DONE){/* 화장실 들렀다 나감 */C.st[g]=ST.NONE;P.ph[g]=PH.SHOP;C.t[g]=now+45+rnd()*45;C.after[g]=9;return}
  if(!P.tk[g])return;H.release(g,0)};
 // 줄 안 길: 들어감 = [지금 자리 → 무릎 길(좌석 앞) → 좌석], 나감 = 거꾸로
 function setPath(g,pts){/* 점 4개까지(지금 자리 → 줄 끝 → 무릎 길 좌석 앞 → 좌석) */const b=g*8;let L=0;C.pn[g]=pts.length;for(let i=0;i<pts.length;i++){C.pa[b+i*2]=pts[i][0];C.pa[b+i*2+1]=pts[i][1];if(i)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])}C.L[g]=L;C.s[g]=0}
 function firstLen(g){const b=g*8;return Math.hypot(C.pa[b+2]-C.pa[b],C.pa[b+3]-C.pa[b+1])}
 function pathAt(g,d,o){const b=g*8,n=C.pn[g];let i=0,u=d;for(;i<n-2;i++){const l=Math.hypot(C.pa[b+i*2+2]-C.pa[b+i*2],C.pa[b+i*2+3]-C.pa[b+i*2+1]);if(u<=l)break;u-=l}const ax=C.pa[b+i*2],az=C.pa[b+i*2+1],bx=C.pa[b+i*2+2],bz=C.pa[b+i*2+3],L=Math.hypot(bx-ax,bz-az)||1;const t=Math.min(1,u/L);o[0]=ax+(bx-ax)*t;o[1]=az+(bz-az)*t;if(L>1e-3)o[2]=Math.atan2(bx-ax,bz-az);return o}
 // 몸 옮김 검사: 새 자리에서 0.504 m 안으로 더 가까워지는 몸(걷는 사람·바깥 몸·모듈 몸)이 없을 때만
 function canMove(g,ox,oz,nx,nz){const A=E.A;for(let i=0;i<A.alive.length;i++){if(!A.alive[i])continue;const dx=A.x[i]-nx,dz=A.z[i]-nz,d=dx*dx+dz*dz;if(d<R2){const ex=A.x[i]-ox,ez=A.z[i]-oz;if(d<ex*ex+ez*ez-1e-7)return false}}
  for(let h=0;h<CAP;h++){if(h===g||!P.alive[h]||P.hd[h]||P.li[h]>=0||P.f[h]!==fi)continue;if(P.ph[h]===PH.STAIR||(P.ph[h]===PH.EV&&P.carObj&&P.carObj[h]&&P.carObj[h].st===3))continue;if(Math.abs(P.y[h]-fl.y)>.9)continue;const dx=P.x[h]-nx,dz=P.z[h]-nz,d=dx*dx+dz*dz;if(d<R2){const ex=P.x[h]-ox,ez=P.z[h]-oz;if(d<ex*ex+ez*ez-1e-7)return false}}return true}
 const TMP=new Float32Array(3);
 function tick(dt){const now=H.T[0];const vis=!!H.HV[fi];
  // 1) 상영 손님 들어오기
  for(const sh of SHOWS){while(sh.si<sh.spawn.length&&now>=sh.spawn[sh.si]){if(!spawn(sh))break;sh.si++}}
  /* 나가는 흐름 세기(관마다 줄 안·나가는 문까지 걷는 사람) — 일어나기 문지기용 */for(const h of halls)h.outN=[0,0];for(let g=0;g<CAP;g++){if(!P.alive[g]||C.show[g]<0||C.seat[g]<0)continue;const q=C.st[g];if(q===ST.OUT||q===ST.EXITW||(q===ST.SEAT&&C.up[g]===2)){const h=halls[SEATS[C.seat[g]].hall];h.outN[dKey(h,SEATS[C.seat[g]].side)]++}}
  for(let g=0;g<CAP;g++){if(!P.alive[g]||C.show[g]<0)continue;const st=C.st[g],sh=SHOWS[C.show[g]];
   if(st===ST.AT_SV&&now>=C.t[g]){freeSv(g);P.acode[g]=0;next(g);continue}
   if(st===ST.NONE&&C.after[g]===9&&P.tk[g]&&now>=C.t[g]){freeSv(g);C.show[g]=-1;H.release(g,0);continue}
   if(st===ST.AT_ROW){/* 줄 끝(옆 통로)에 섬 → 무릎 길이 비었으면 들어감 */const s=SEATS[C.seat[g]];
    if(P.hd[g]||!vis){/* 안 보이는 층: 바로 앉음 */if(P.li[g]>=0)H.offFloor(g);P.hd[g]=0;P.ext[g]=1;P.f[g]=fi;P.x[g]=s.x;P.z[g]=s.z;P.y[g]=fl.y;P.yaw[g]=s.yaw;P.ph[g]=PH.SIT;P.acode[g]=ACT.SIT;P.a01[g]=1;C.st[g]=ST.SEAT;sh.seated++;stat.seated++;if(now>sh.start)stat.late++;continue}
    if(P.li[g]<0)continue;const e=rowEnt(s);const dx=P.x[g]-e[0],dz=P.z[g]-e[1];if(dx*dx+dz*dz>.5*.5){C.wt[g]+=dt;if(C.wt[g]>2){C.wt[g]=0;E.setGoal(P.li[g],e[0],e[1])}continue}
    const h_=halls[s.hall],ez=s.side?h_.zB+.3:h_.zA-.3;/* 줄 끝으로 되돌아가지 않고 바로 무릎 길 시작점으로(줄 끝에 다음 사람이 와 서면 서로 기다리던 것) */setPath(g,[[P.x[g],P.z[g]],[s.lx,ez],[s.lx,s.z],[s.x,s.z]]);pathAt(g,Math.min(C.L[g],V_ROW*dt),TMP);if(!canMove(g,P.x[g],P.z[g],TMP[0],TMP[1])){C.wt[g]+=dt;if(C.wt[g]>stat.maxRowWait)stat.maxRowWait=C.wt[g];continue}
    H.offFloor(g);P.ext[g]=1;P.ph[g]=PH.WALK;P.acode[g]=ACT.STAND;C.st[g]=ST.IN;continue}
   if(st===ST.IN||st===ST.OUT){const d=Math.min(C.L[g],C.s[g]+V_ROW*dt);pathAt(g,d,TMP);
    if(vis&&!canMove(g,P.x[g],P.z[g],TMP[0],TMP[1])){C.wt[g]+=dt;if(st===ST.IN&&C.wt[g]>1&&C.s[g]<firstLen(g)-.05&&H.toFloor(g,fi,P.x[g],P.z[g],P.x[g],P.z[g])){/* 줄 들어가는 첫 걸음(통로 쪽)에서 막힘: 걷는 사람으로 되돌아가 다시 기다림(서로 기다림 풀기) */P.ext[g]=0;C.st[g]=ST.AT_ROW;C.wt[g]=0;P.ph[g]=PH.SHOP;stat.backOut=(stat.backOut||0)+1;continue}if(C.wt[g]>1){/* 1 s 넘게 막힘: 가는 자리 둘레 걷는 사람(줄 끝에 서서 기다리는 다음 사람 등)에게 비켜 달라고 */E.nudge(TMP[0],TMP[1],.8);C.wt[g]=.4;if(G.__CDBG&&!C.dbg){C.dbg=1;console.log('BLK',g,st,'at',P.x[g].toFixed(3),P.z[g].toFixed(3),'to',TMP[0].toFixed(3),TMP[1].toFixed(3),'s',C.s[g].toFixed(2),C.L[g].toFixed(2));const A=E.A;for(let i=0;i<A.alive.length;i++)if(A.alive[i]&&Math.hypot(A.x[i]-TMP[0],A.z[i]-TMP[1])<.7)console.log('  eng',i,A.x[i].toFixed(3),A.z[i].toFixed(3),'arr',A.arrived[i],'yt',A.yt[i]);for(let h=0;h<CAP;h++)if(h!==g&&P.alive[h]&&P.li[h]<0&&P.f[h]===fi&&Math.hypot(P.x[h]-TMP[0],P.z[h]-TMP[1])<.7)console.log('  ext',h,P.x[h].toFixed(3),P.z[h].toFixed(3),'st',C.st[h],'ph',P.ph[h])}}continue}
    C.wt[g]=0;P.x[g]=TMP[0];P.z[g]=TMP[1];P.yaw[g]=TMP[2];C.s[g]=d;
    if(d>=C.L[g]-1e-4){if(st===ST.IN){const s=SEATS[C.seat[g]];P.x[g]=s.x;P.z[g]=s.z;P.yaw[g]=s.yaw;P.ph[g]=PH.SIT;P.acode[g]=ACT.SIT;P.a01[g]=0;C.t[g]=now;C.st[g]=ST.SEAT;sh.seated++;stat.seated++;if(now>sh.start)stat.late++}
     else{/* 옆 통로 끝: 평지 엔진으로 넘김 */if(!vis){P.ext[g]=0;P.hd[g]=1;P.ns[g]=0;C.st[g]=ST.DONE;sh.out++;afterShow(g);continue}
      if(H.toFloor(g,fi,P.x[g],P.z[g],P.x[g],P.z[g])){P.ext[g]=0;const w=halls[s_hall(g)].wout[SEATS[C.seat[g]].side];if(w&&H.goTo(g,fi,w[0],w[1])){C.st[g]=ST.EXITW;P.ph[g]=PH.WALK}else{C.st[g]=ST.DONE;sh.out++;afterShow(g)}}else{stat.handWait++;C.wt[g]+=dt;if(C.wt[g]>1){E.nudge(P.x[g],P.z[g],.9);C.wt[g]=0}}}}
    continue}
   if(st===ST.SEAT){if(!C.up[g]){P.a01[g]=Math.min(1,(now-C.t[g])/SIT_T);continue}/* 앉는 중 t01 0→1 */
    if(now<C.t[g])continue;if(C.up[g]===1){/* 일어나기 문지기: 나가는 문마다 EXIT_GAP s에 1명, 나가는 중 EXIT_MAX명까지 — 반쪽 줄이 한꺼번에 일어나 나가는 문·로비 문 앞이 E~F로 붐비던 것(IMAX 서쪽 문, 매표 로비 문) */const h0_=halls[SEATS[C.seat[g]].hall],sd_=dKey(h0_,SEATS[C.seat[g]].side),h_=halls[SEATS[C.seat[g]].hall],pd=h_.pend[sd_];let pi=h_.pi[sd_];while(pi<pd.length&&(!P.alive[pd[pi]]||C.up[pd[pi]]!==1||C.st[pd[pi]]!==ST.SEAT))pi++;h_.pi[sd_]=pi;/* 정한 차례 그대로(같은 줄 안쪽 사람이 앞지르면 줄 안에서 마주 막힘) */if(pd[pi]!==g||now<h_.nextUp[sd_]||h_.outN[sd_]>=EXIT_MAX)continue;h_.pi[sd_]++;h_.nextUp[sd_]=now+EXIT_GAP;h_.outN[sd_]++;C.up[g]=2;C.t[g]=now}
    if(now<C.t[g])continue;const a=1-(now-C.t[g])/SIT_T;if(a>0){P.a01[g]=a;continue}/* 일어나는 중 1→0 */
    P.a01[g]=0;const s=SEATS[C.seat[g]];const e=rowEnt(s);setPath(g,[[s.x,s.z],[s.lx,s.z],[e[0],e[1]]]);C.st[g]=ST.OUT;P.ph[g]=PH.WALK;P.acode[g]=ACT.STAND;s.g=-1;continue}}
  // 2) 상영 끝 → 나갈 시각(통로 쪽 자리부터, 반쪽 줄마다 2.5 s 간격 + 줄마다 크레디트 0~180 s)
  for(const sh of SHOWS){if(sh.rel||now<sh.endAt)continue;sh.rel=1;const h=halls[sh.hall];
   for(let r=0;r<h.R;r++)for(let sd=0;sd<2;sd++){const L=h.seats.filter(s=>s.r===r&&s.side===sd&&s.g>=0&&C.st[s.g]===ST.SEAT);L.sort((a,b)=>Math.abs(b.k-(h.S-1)/2)-Math.abs(a.k-(h.S-1)/2));const t0=now+rnd()*180;L.forEach((s,i)=>{C.t[s.g]=t0+i*2.5+rnd()*.8;C.up[s.g]=1})}
   h.pend=[0,1].map(sd=>h.seats.filter(s=>dKey(h,s.side)===sd&&s.g>=0&&C.st[s.g]===ST.SEAT&&C.up[s.g]===1).map(s=>s.g).sort((a,b)=>C.t[a]-C.t[b]));h.pi=[0,0];h.nextUp=[0,0]}
  // 상영관 비움 시각(객석 방 안 사람 0)
  for(const sh of SHOWS){if(!sh.rel||sh.empty>=0)continue;const [x0,x1,z0,z1]=halls[sh.hall].box;let n=0;for(let g=0;g<CAP;g++){if(!P.alive[g]||P.f[g]!==fi)continue;if(P.x[g]>x0&&P.x[g]<x1&&P.z[g]>z0&&P.z[g]<z1&&C.ls[g]===SHOWS.indexOf(sh))n++}if(!n)sh.empty=now}}
 function dKey(h,sd){/* 두 쪽이 같은 문(4D)이면 문지기 하나 */const w=h.wout;return w&&w[0]&&w[1]&&Math.hypot(w[0][0]-w[1][0],w[0][1]-w[1][1])<.5?0:sd}
 function s_hall(g){return SEATS[C.seat[g]].hall}
 function afterShow(g){const a=C.after[g];C.show[g]=C.show[g];/* 상영 표시는 남겨 둠(비움 셈) */if(a===2){const k=svFree(3);if(k>=0){const sp=SV[3].spots[k];if(H.goTo(g,fi,sp[0],sp[1])){/* 화장실 자리 잡음(자리 없으면 화장실 건너뜀 — 좁은 화장실 문 1.2 m에 몰려 막히던 것) */SV[3].own[k]=g;C.sv[g]=3;C.spot[g]=k;C.st[g]=ST.DONE;return}}}C.show[g]=-1;H.release(g,a===1?1+Math.floor(rnd()*2):0)}
 // 그림(어댑터 규격 2판): 보이는 사람마다 setPose·setWalk·setAct — Zero-GC
 function flush(ad){/* 걷는 사람 setPose·setWalk는 평지 엔진 flush가 함 — 여기선 모듈 몸(좌석 줄 안·앉음) setPose·setWalk + 모두 setAct */for(let g=0;g<CAP;g++){if(!P.alive[g]||P.hd[g]||!H.HV[P.f[g]])continue;if(P.ext[g]){ad.setPose(g,P.x[g],0,P.z[g],P.yaw[g]);ad.setWalk(g,P.ph[g]===PH.SIT?0:V_ROW,0)}if(ad.setAct)ad.setAct(g,P.acode[g],P.a01[g],P.yaw[g])}}
 return{tick,addShow,SHOWS,SEATS,halls,SV,C,ST,stat,flush,ACT,
  inHall(hi){const [x0,x1,z0,z1]=halls[hi].box;let n=0;for(let g=0;g<CAP;g++){if(!P.alive[g]||P.f[g]!==fi)continue;if(P.x[g]>x0&&P.x[g]<x1&&P.z[g]>z0&&P.z[g]<z1)n++}return n}}}
const API={prepare,attach,ACT};G.DEPT_AI_CINEMA=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
