// 마스터플랜 2단계 — 2동 2-b1: 2동 화장실(남·여)·휴게실 살림 + 2동 반장·예비(교대) 2·품질 검수원 2·자재 물류 사무 1 (stage2b.js, 2026-12-10)
// - 화장실은 FAC.toilets에 등록 → life.js가 가까운 화장실을 고름(2동 사람은 2동 화장실). 휴게실은 FAC.rest2 → life.js가 2동 사람만 여기서 쉼.
// - 품질 검수원: 도크 남쪽 검수대에서 입고 검수(부품 팔레트 — 샘플 치수·외관·성적서 대조)·출하 검사(완제품 팔레트 — 외관·라벨·수량).
//   검수 대기 팔레트는 라인·트럭에 못 씀(stage2a.js hasSlot). 오늘 검수원이 아무도 안 나왔으면 1공장 품질팀장 확인으로 보고 막지 않음(S2.qcOn=false).
// - 예비(교대) 2명: 결원이거나 화장실·휴식으로 자리를 비운 공정을 대신 맡음(돌아오면 비켜 줌) — 공정 시간은 그대로(사람이 둘이라고 빨라지지 않음).
// - 2동 반장: 2동 TBM 진행(가운데 서서), 일하는 동안 라인 순찰·결원 기록.
(function(){
const S=window.SIM,FAC=window.FAC,STG=window.STAGE2;if(!S||!FAC||!FAC.kit||!STG||!STG.A)return;
const K=FAC.kit,THREE=S.THREE,PI=Math.PI,V=S.V,G=S.G;const M=K.M,FY=K.FY,BX=K.BX,B=K.B,C=K.C;const A=STG.A;
const n0=K.ROOT.children.length,ob0=(FAC.obstacles||[]).length;const R=K.ROOT;
const LOG=(t,c)=>{try{S.log(t,c||'life')}catch(e){}};const PH=()=>{try{return S.PH()}catch(e){return ''}};
const P=(x,z,f)=>{const v=new THREE.Vector3(x,0,z);if(f!==undefined)v.f=f;return v};const SO=0,N=PI,L=-PI/2,RR=PI/2;
const std=(c,r=.7,m=0,o={})=>K.std(c,r,m,o);
// ================= 1) 화장실(남 x 56.9~61.4, 여 61.4~66, z 33~40, 문은 북쪽 z 33) =================
// 남: 칸 2(남쪽 벽) + 소변기 2(서쪽 벽) + 세면대 2(동쪽 벽) / 여: 칸 3(남쪽 벽) + 세면대 2(서쪽 벽) — 33명 기준(OSHA 표 J-1: 16~35명 2칸, 남녀 따로)
{const tile=std('#c9cdd0',.6);BX(57.0,FY,33.1,65.9,FY+.008,39.9,tile);
 K.stalls(-2.15,-.15,0,1.5,2,PI,M.stallM,59.15,39.88);
 [37.4,38.5].forEach(z=>{K.urinal(57.07,z,RR);K.urinalDiv(57.07,z+.55,RR)});
 K.sinkRow(61.3,34.0,61.3,35.7,2,-PI/2);
 K.stalls(-2.1,2.1,0,1.5,3,PI,M.stallF,63.7,39.88);
 K.sinkRow(61.52,34.0,61.52,35.7,2,PI/2);
 K.ob(60.7,33.95,61.35,35.75);K.ob(61.45,33.95,62.1,35.75);K.ob(57.0,37.0,57.4,39.0)}
const T=(sx,label,dx,st,stIn,ur,sk)=>({sex:sx,label,door:P(dx,33),doorOut:P(dx,32.3),doorIn:P(dx,33.8),stalls:st,stallIn:stIn,urinals:ur,sinks:sk,site2:true});
FAC.toiletM5=T('M','2동',58.8,[P(60.8,37.9,SO),P(59.8,37.9,SO)],[P(60.8,39.05,N),P(59.8,39.05,N)],[P(57.5,37.4,L),P(57.5,38.5,L)],[P(60.65,34.45,RR),P(60.65,35.25,RR)]);
FAC.toiletF5=T('F','2동',63.3,[P(65.1,37.9,SO),P(63.7,37.9,SO),P(62.3,37.9,SO)],[P(65.1,39.05,N),P(63.7,39.05,N),P(62.3,39.05,N)],[],[P(62.15,34.45,L),P(62.15,35.25,L)]);
if(Array.isArray(FAC.toilets)){[FAC.toiletM5,FAC.toiletF5].forEach(t=>{if(FAC.toilets.indexOf(t)<0)FAC.toilets.push(t)})}else FAC.toilets=[FAC.toiletM5,FAC.toiletF5];
// ================= 2) 휴게실(x 66~75.2, z 33~40, 문 x 69.5~71.3) — 33명 기준 약 64 m²(법정 최소 6 m², STAGE2 권장 40 m²+) =================
const REST2={door:P(70.4,33.2),seats:[],vendings:[]};
{const wood=std('#b98d5f',.6),fab=std('#3e5a78',.95),white=std('#f4f4f1',.55);BX(66.1,FY,33.1,75.1,FY+.008,39.9,std('#c8b79a',.8));
 const table=(x,z)=>{B(1.4,.04,.8,wood,x,FY+.72,z,R);[[-.6,-.32],[.6,-.32],[-.6,.32],[.6,.32]].forEach(([a,b])=>B(.05,.7,.05,M.steel,x+a,FY+.36,z+b,R));K.ob(x-.7,z-.4,x+.7,z+.4);
  [[-.35,-.65,SO],[.35,-.65,SO],[-.35,.65,N],[.35,.65,N]].forEach(([a,b,f])=>{B(.42,.05,.42,fab,x+a,FY+.45,z+b,R);B(.42,.4,.05,fab,x+a,FY+.68,z+b+(f===SO?-.2:.2),R);[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(([c,d])=>B(.03,.43,.03,M.steel,x+a+c,FY+.22,z+b+d,R));REST2.seats.push(P(x+a,z+b,f))})};
 table(68.2,35.6);table(72.6,35.6);table(68.2,38.2);table(72.6,38.2);
 // 정수기·자판기 2(동쪽 벽)·쓰레기통·시계·게시판
 B(.4,1.2,.4,white,74.75,FY+.6,34.0,R);B(.25,.15,.02,std('#4fc3f7',.3),74.55,FY+1.0,34.0,R);
 [36.0,37.0].forEach(z=>{B(.7,1.8,.8,std('#c62828',.5),74.75,FY+.9,z,R);B(.02,1.2,.6,std('#e3f2fd',.2,0,{emissive:'#90caf9',emissiveIntensity:.3}),74.39,FY+1.1,z,R);REST2.vendings.push(P(73.9,z,RR))});
 K.ob(74.3,33.7,75.15,37.45);B(.35,.5,.35,M.grey,66.4,FY+.25,39.5,R);
 B(1.2,.8,.03,std('#8d6e63',.8),70.4,FY+1.5,39.88,R);K.signBoard(K.plateSign('2동 휴게실 · 33석','#5d4037'),1.2,.26,70.4,2.25,39.85,PI,false)}
FAC.rest2=REST2;
// ================= 3) 검수대(도크 남쪽, 사람 쪽 x 89.5~91.5, z 27) · 물류 사무 자리(x 92, z 31) =================
const QC=V(90.5,0,27.9),QCF=N,DESK=V(92.6,0,31.6),DESKF=RR;
{const steel=std('#c8cdd2',.32,.75),top=std('#eceff1',.4);B(2.0,.05,.8,top,90.5,FY+.85,27.1,R);[[-.9,-.35],[.9,-.35],[-.9,.35],[.9,.35]].forEach(([a,b])=>B(.05,.85,.05,steel,90.5+a,FY+.42,27.1+b,R));
 B(.3,.25,.2,std('#37474f',.5),90.0,FY+1.0,27.0,R);B(.5,.06,.3,std('#263238',.4),91.0,FY+.9,27.0,R);B(.4,.3,.4,std('#c9a06a',.8),89.7,FY+1.03,27.2,R);// 측정기·하이트 게이지·샘플 상자
 B(.9,.6,.05,M.white,90.5,FY+1.6,26.75,R);K.signBoard(K.plateSign('입고 검수 · 출하 검사','#00695c'),1.6,.3,90.5,2.3,26.75,0,true);K.ob(89.45,26.65,91.55,27.55);
 B(1.2,.05,.6,std('#b98d5f',.6),92.6,FY+.75,31.0,R);[[-.55,-.25],[.55,-.25],[-.55,.25],[.55,.25]].forEach(([a,b])=>B(.05,.75,.05,steel,92.6+a,FY+.37,31.0+b,R));
 B(.45,.3,.03,std('#263238',.4),92.6,FY+1.0,30.8,R);B(.4,.25,.02,std('#4fc3f7',.3,0,{emissive:'#4fc3f7',emissiveIntensity:.4}),92.6,FY+1.0,30.82,R);K.ob(92.0,30.7,93.2,31.3);
 K.signBoard(K.plateSign('2동 자재·출하 사무','#37474f'),1.3,.26,92.6,2.1,30.68,0,true)}
// ================= 합치기 · 사람 격자 찍기 =================
{const OG=new THREE.Group();K.ROOT.children.slice(n0).forEach(o=>OG.add(o));const out=K.mergeStatic(OG);out.name='stage2b'}
const MYOB=(FAC.obstacles||[]).slice(ob0);
{const NV=window.NAVG,INF=.35;const setRect=(g,r)=>{const GW=NV.GW,GH=g.length/GW|0,CS=NV.CS;const i0=Math.max(0,Math.ceil((r[0]-INF-NV.GX0)/CS-1e-6)),i1=Math.min(GW-1,Math.floor((r[2]+INF-NV.GX0)/CS+1e-6)),j0=Math.max(0,Math.ceil((r[1]-INF-NV.GZ0)/CS-1e-6)),j1=Math.min(GH-1,Math.floor((r[3]+INF-NV.GZ0)/CS+1e-6));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=NV.GX0+i*CS,z=NV.GZ0+j*CS;if(x>r[0]-INF&&x<r[2]+INF&&z>r[1]-INF&&z<r[3]+INF)g[j*GW+i]=1}};
 const ok=()=>{const g=S.gridP;if(!g)return false;const c=S.cell(90.5,27.1);return !!g[c[1]*NV.GW+c[0]]};
 setInterval(()=>{if(FAC.navReady&&S.gridP&&!ok())MYOB.forEach(r=>setRect(S.gridP,r))},1000)}
// ================= 4) 사람 =================
const vis=o=>o&&o.root.visible&&!o.dead&&!(o.absent>0);
function* holdStop(w){while(G.stop||G.fire){S.play(w,'Idle');yield}}
function* sleep(t){let a=0;while(a<t){a+=G.dt;yield}}
const atSpot=(w,p,r=.8)=>w.root.position.distanceTo(p)<r;
// --- 품질 검수원 ---
const qcPresent=()=>S.W.some(o=>o.role==='2동 검수'&&!o.dead&&!(o.absent>0));
setInterval(()=>{A.qcOn=qcPresent()},1500);A.qcOn=true;
function qcNext(w){const all=A.RACK.filter(r=>r.pal&&r.pal.qc==='wait'&&!r.pal.qcBy);const inb=all.filter(r=>r.pal.kind==='PB'||r.pal.kind==='PR'),fg=all.filter(r=>r.pal.kind==='FB'||r.pal.kind==='FR');
 const pref=w.idx===0?[inb,fg]:[fg,inb];for(const L of pref)if(L.length)return L.sort((a,b)=>(a.pal.qcT||0)-(b.pal.qcT||0))[0];return null}
const QCN={PB:'브래킷 단품(협력사) — 샘플 5개 치수·구멍 위치·너트 토크, 성적서 대조',PR:'시트레일 부품(협력사) — 샘플 5개 레일 폭·볼 리테이너·잠금 레버, 성적서 대조',FB:'브래킷 완제품 팔레트 — 외관·라벨·박스 수 12',FR:'시트레일 완제품 랙 — 외관·라벨·지그 8개(160쌍)·미끄럼 힘 기록'};
function* brainQC(w){const spot=QC.clone().add(V(w.idx?.6:-.6,0,0));
 while(true){yield* holdStop(w);if(w.wantBreak)return;
  const r=qcNext(w);if(!r){if(!atSpot(w,spot)){yield* S.walk(w,spot.clone());S.face(w,QCF)}S.play(w,'Idle');yield* sleep(1);continue}
  const p=r.pal;p.qcBy=w;if(!atSpot(w,spot)){yield* S.walk(w,spot.clone());S.face(w,QCF)}
  const isIn=p.kind==='PB'||p.kind==='PR';const T=(isIn?15:10)*2;let t=0,a=0;// 게임 분 × 2 = 시뮬 초(작업 중 1초 = 30초)
  while(t<T){yield* holdStop(w);if(w.wantBreak){p.qcBy=null;return}if(S.PH()==='작업'){t+=G.dt;if((a+=G.dt)>1.4){a=0;S.replay(w,'PickUp')}}yield}
  p.qc='ok';p.qcBy=null;LOG(`[${isIn?'입고 검수':'출하 검사'}] ${w.name} — ${QCN[p.kind]||p.kind} 합격`,'flow');S.play(w,'Idle')}}
// --- 예비(교대): 결원·자리 비운 공정 대신 ---
const STN=A.STN;const away={};
function needRelief(){const out=[];for(const st of STN){if(st.relief)continue;const o=A.opOf(st);const gone=!o||o.dead||o.absent>0;
  const off=!gone&&!(o.root.visible&&atSpot(o,st.spot,1.2));const k=STN.indexOf(st);if(off){away[k]=(away[k]||0)+G.dt}else away[k]=0;
  if(gone||away[k]>6)out.push(st)}return out}
let reliefScan=0,NEED=[];
function* brainRelief(w){const home=V(74.0,0,w.idx?-1:-8.5);/* 라인 서쪽 끝 통로에서 대기 */let st=null,lg=-1;
 while(true){yield* holdStop(w);if(w.wantBreak){if(st)st.relief=null;return}
  if(st){const o=A.opOf(st);const back=o&&!o.dead&&!(o.absent>0)&&o.root.visible&&o.root.position.distanceTo(st.spot)<3.5&&o.state==='work';
   if(back){st.relief=null;st=null;yield* S.walk(w,home.clone());continue}
   if(!atSpot(w,st.spot,.7)){yield* S.walk(w,st.spot.clone());S.face(w,st.face);continue}
   if(A.working()&&A.stationWork(st,w,G.dt)){if((w._ra=(w._ra||0)+G.dt)>1.6){w._ra=0;S.replay(w,'PickUp')}}else S.play(w,'Idle');yield;continue}
  if(G.simT-reliefScan>1){reliefScan=G.simT;NEED=needRelief()}
  const t=NEED.find(q=>!q.relief);if(t){t.relief=w;st=t;NEED=NEED.filter(q=>q!==t);const o=A.opOf(t);{const key=G.day+':'+STN.indexOf(t);if(!w._rl)w._rl={};if(!w._rl[key]){w._rl[key]=1;LOG(`2동 예비 ${w.name} — ${t.L.name} ${t.no} ${t.title} 대신 맡음(${!o||o.absent>0?'결원':'담당 자리 비움 — 화장실·휴식'})`)}}continue}
  if(!atSpot(w,home,1)){yield* S.walk(w,home.clone());S.face(w,RR)}S.play(w,'Idle');yield* sleep(1)}}
// --- 2동 반장: 순찰 ---
const PATROL=[V(74.5,0,-17.5),V(84,0,-8.5),V(74.5,0,-8.5),V(84,0,1),V(74.5,0,1),V(84,0,10),V(90.5,0,25.5),V(70.4,0,31.5)];
function* brainBoss2(w){let i=0;while(true){yield* holdStop(w);if(w.wantBreak)return;
  const p=PATROL[i++%PATROL.length];yield* S.walk(w,p.clone());S.play(w,'Idle');
  const miss=STN.filter(st=>{const o=A.opOf(st);return !o||o.dead||o.absent>0});if(miss.length&&w._bl!==G.day){w._bl=G.day;LOG(`[2동 반장] ${w.name} — 오늘 결원 ${miss.map(s=>s.L.name+' '+s.no).join('·')}: 예비 투입·겸임으로 재배치`,'flow')}
  yield* sleep(4+Math.random()*4)}}
// --- 자재·출하 사무: 책상에서 서류(트럭 오면 거래명세서 정리) ---
function* brainDesk(w){while(true){yield* holdStop(w);if(w.wantBreak)return;if(!atSpot(w,DESK)){yield* S.walk(w,DESK.clone());S.face(w,DESKF)}
  const tk=A.truck&&A.truck();if(tk&&tk.state==='docked'&&tk.mode==='check'&&w._tl!==tk.t0){w._tl=tk.t0;LOG(`2동 자재·출하 사무 ${w.name} — 거래명세서·출하 지시서 출력, 4호기 운전원과 수량 대조`)}
  if(Math.random()<.01)S.replay(w,'PickUp');else S.play(w,'Idle');yield}}
window.ROLE_BRAIN_X=Object.assign(window.ROLE_BRAIN_X||{},{'2동 검수':brainQC,'2동 예비':brainRelief,'2동 반장':brainBoss2,'2동 물류':brainDesk});
// TBM: 반장은 가운데 앞에 서서 진행
{const T0=window.TBM_AT,TC=window.TBM_C;window.TBM_AT=w=>{if(w&&w.role==='2동 반장'&&(PH()==='출근'||PH()==='TBM')){const c=TC(w)||V(61.5,0,7.2);return {p:c.clone().add(V(0,0,-.2)),c:c.clone().add(V(0,0,3))}}return T0?T0(w):null}}
STG.b1=true;
})();
