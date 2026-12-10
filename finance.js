// 손익 현황 (finance.js) — 2차 협력사 프레스 공장(28명) 하루·이달·월 예상 매출/원가/영업이익
// staffing.js 다음에 불러옴. HUD 칩 '₩ 손익' → 화면 아래 작은 판(시트·어둡게 가림 없음)
// 매출 = 트럭에 실어 출고한 팔레트 × 12박스 × 50EA × 단가. 재료비는 박스가 만들어질 때(G.made) 잡음.
// 고정비(인건비·감가·전력 기본료·소모품 고정분)는 하루 24시간에 걸쳐 시각만큼 쌓이고, 하루가 끝나면 이달 누계로 넘어감.
// 한 달 = 게임 30일(G.day 기준). SAVE.register('finance')로 저장.
(function(){
'use strict';
const S=window.SIM;if(!S||!S.G)return;
const G=S.G;

// ================= 기준값(조정 가능) =================
const CFG={
 PRICE:2400,            // SB-2207 납품 단가(원/EA)
 EA_BOX:(window.PRODUCT_API&&PRODUCT_API.PRODUCT&&PRODUCT_API.PRODUCT.qty)||50,
 BOX_PAL:12,            // index.html PAL_N — 완제품 팔레트 1장 = 12박스
 MAT_RATE:.55,          // 냉연강판 SPCC 재료비 = 단가의 55% (EA당)
 CONS_EA:35,            // 포장재(박스·랩·팔레트)·윤활유·금형 소모 (원/EA)
 CONS_DAY:215000,       // 식자재(35명 중식) + 보호구·잡자재 (원/일)
 DEP_MONTH:0,           // 기존 시설·장비·건물은 빚 없이 산 것(FINANCE_RULES.md 1항) → 리스·임차 0원
 KWH:165,               // 산업용(을) 고압A 평균 단가(원/kWh)
 BASE_KW_FEE:2496000,   // 기본요금: 계약전력 300kW × 8,320원 (원/월)
 FREIGHT:350000,        // 1호 용차(5톤 화물) 구미→아산 1회 운임 — 들어온 횟수만큼
 // 2호차(자사 트럭, 2026-12-09 추가 투자 — FINANCE_RULES.md 장부): 현대 마이티 5.1톤 슈퍼캡 초장축 카고 77,360,000원(VAT 포함, 2026.10 가격표)
 T2:{PRICE:77360000,RATE:.059,N:60,   // 60개월 원리금균등, 연 5.9%(현대캐피탈 마이티 일반 할부 60개월 금리)
  DRIVER:3600000,       // 2호차 전담 기사 월급(4대보험·퇴직 별도 가산)
  FIX:250000,           // 자동차세·영업배상/종합보험 월 환산
  TRIP:125000},         // 왕복 약 380km 경유(연비 6km/L·1,550원/L ≈ 98,000) + 고속도로 통행료 ≈ 27,000
 // 1단계 조립 2라인 설비(2026-12-09 추가 투자 — FINANCE_RULES.md 장부). 시세 추정(VAT 포함, 견적 전): 2라인 벨트 컨베이어 8m·구동·비상정지·판넬 1,500만 / 토트 수직 리프트 2대 3,000만 / 천장 롤러 컨베이어 8.4m·문형 기둥·낙하방지망 1,500만 / 조립 지그 4대 1,600만 / 너트러너+자동 볼트 공급기 2,700만 / 에어 리벳기 2대 500만 / 지브·밸런서·LED 작업등 7곳 1,750만 / 검사 게이지·라벨 프린터 600만 / 프레스 배출대 3대 450만 / 로봇 팔레타이저 2호기 셀(펜스·인터록·광커튼) 1억 8,000만 / 플로우 랙 300만 / 설치·전기·에어 15% 4,785만 = 3억 6,685만
 // 광수 결정 2026-12-09: 상환기간 연장 — 설비·시설은 15년(180개월) 연 4.5% 원리금균등(건물·땅은 25년 4.5%, 트럭은 그대로 60개월). P1은 처음 들인 날부터 새 조건으로 다시 계산.
 P1:{PRICE:366850000,RATE:.045,N:180,name:'조립 2라인 설비'},  // 옛 조건: 60개월 연 6.0%(월 약 709만) → 180개월 연 4.5%(월 약 281만)
 // 병목 공정 장비 개선(2026-12-09 — FINANCE_RULES.md 장부, 시세 추정·VAT 포함, 견적 전): 자동 공급 리벳기 4대×1,800만 = 7,200만 / 빠른 클램프 지그 5대×550만 = 2,750만 / 1라인 ②-b 자동 볼트 공급기 1,200만 / 설치·전기·에어·시운전 15% 1,672.5만 = 1억 2,822.5만
 P2:{PRICE:128225000,RATE:.045,N:180,name:'병목 장비(리벳기·지그·볼트)'},
 // 프레스→조립 이송 컨베이어(2026-12-09 광수 결정 — FINANCE_RULES.md 장부, 시세 추정·VAT 포함): MDR 존 롤러 컨베이어 폭 700 약 19m×150만 = 2,850만 / 1라인 머리 오르막 벨트 3m 900만 / 90° 이재 유닛 1,200만 / 2호기 앞 양방향 이재기 1,500만 /
 //   프레스 배출대 3곳 투입 스퍼 개조(구동 롤러·스토퍼·센서) 1,050만 / 2라인 리프트 아래 투입구 개조·인터록 500만 / PLC·제어반·HMI·라인 연동 2,500만 / 비상정지 줄·버튼·표지·바닥선 400만 / 시트 대기대 3개 180만 / 설치·전기·시운전 15% 1,662만 = 1억 2,742만
 P3:{PRICE:127420000,RATE:.045,N:180,name:'프레스→라인 컨베이어'},
 // 지게차 2호기(2026-12-10 광수 승인 — FINANCE_RULES.md 장부): LPG 2.5톤 카운터밸런스(국산 신차, 3단 마스트·사이드시프트·경광등·후방 경보) — 시세 추정·VAT 포함, 견적 전. 차량이라 60개월 연 5.9%(트럭 2호차와 같은 할부)
 P4:{PRICE:35000000,RATE:.059,N:60,name:'지게차 2호기(추정가)'},
 // 마스터플랜 2단계 2동(2026-12-10 — FINANCE_RULES.md 장부, 추정값·실제 견적 아님): 땅·건물은 25년(300개월) 연 4.5%
 // 땅: 실제 쓴 넓이 x 43~152 × z -40~47.6 = 109 × 87.6 = 9,548㎡ × 447,700원(구미5산단 평당 148만) = 42.75억 + 취득세 등 4.6% 1.97억
 P5:{PRICE:4471917000,RATE:.045,N:300,name:'2동 땅(9,548㎡)'},
 // 건물·토목: 2동 철골 60×66=3,960㎡ × 110만 = 43.56억 / 연결 복도·지붕 보행로(초록 아치 지붕 약 110 m) 약 1.1억 / 트럭 마당·도로·소방차 길 포장 약 5,600㎡ × 8만 = 4.48억 / 울타리 약 310 m·트럭문·초소 약 0.6억 / 도크 6(레벨러·실·범퍼·셔터) 6 × 1,800만 = 1.08억 / 계근대 약 0.6억
 P6:{PRICE:5142000000,RATE:.045,N:300,name:'2동 건물·토목'},
 // 2동 2-a 설비(2026-12-10 — FINANCE_RULES.md 장부, 추정값·실제 견적 아님): 브래킷 3·4라인(1공장 2라인과 같은 장비 + 자동 리벳기·빠른 지그·너트러너·팔레트 리프터·층별 적재기) 2 × 4.6억 = 9.2억
 //   / 시트레일 조립 라인(볼 리테이너 압입기·잠금 리벳기·미끄럼 힘 검사기·포장대·컨베이어·적재기) 6.5억 / 랙 38칸·가드레일·회수용 랙 30개 0.55억 → 16.25억, 설비라 15년 연 4.5%
 P7:{PRICE:1625000000,RATE:.045,N:180,name:'2동 라인 설비'},
 // 2동 지게차 3호기: 전동 2.5톤 카운터밸런스(실내용, 리튬 배터리·충전기 포함) 4,800만 — 차량이라 60개월 연 5.9%(2호기와 같은 조건)
 P8:{PRICE:48000000,RATE:.059,N:60,name:'지게차 3호기(전동)'},
 // 2동 지게차 4호기(광수 OK 2026-12-10 — 트럭·랙 담당): 3호기와 같은 전동 2.5톤 4,800만, 지게차라 60개월 연 5.9%(2·3호기·트럭과 같음)
 P9:{PRICE:48000000,RATE:.059,N:60,name:'지게차 4호기(전동)'},
 // 2동 2-b2(2026-12-10, 추정값): 초소 보행로 가드레일 18 m·바닥 270만 + 경비 쪽문·출입카드 단말 2곳(보행자 문·쪽문) 600만 + 초소 안 책상·CCTV 모니터 230만 + 2동 보전 작업대·공구함·예비품 선반·초기 예비품 700만 = 1,800만, 시설·설비라 15년 연 4.5%
 P10:{PRICE:18000000,RATE:.045,N:180,name:'2동 경비·보전 소규모 시설'},
 INS:.10, RET:.083,     // 4대보험 회사부담 ≈10%, 퇴직급여 충당 1/12
 TEMP_DAY:160000,       // 인력사무소 일용직 일당
 OT_RATE:1.5,           // 연장근로 가산
 ACC_HURT:3000000,      // 부상 1건: 이송·조사·사업주 부담 휴업 3일분·위로금·요율 할증분
 ACC_DEAD:200000000,    // 사망 1건: 유족 합의·장례·조사·법률 대응
 ACC_MINOR:50000,       // 경미 사고(응급처치)
 ACC_FIRE:15000000,     // 화재: 설비·재고 피해, 복구
 // 계획값은 시뮬이 실제로 만드는 양에 맞춤(부풀리기 금지): 2026-12-10 2층 부자재 투빈 뒤 8일 실측 하루 11~44박스, 가운데값 29박스(THROUGHPUT.md 9절).
 // 계산 능력(공정 시간만으로 본 값) 84.5박스는 CAP_BOX로 따로 둠 — '구조적 적자' 설명에만 씀.
 PLAN_BOX:29,
 PLAN_PAL:29/12,        // ≈ 2.4팔레트/일(실측 기준 계획)
 CAP_BOX:84.5,          // 계산 능력 약 4,220EA/일(THROUGHPUT.md 7절)
 DAYS:30
};
const EA_PAL=CFG.EA_BOX*CFG.BOX_PAL;
// 2호차 할부: 월 상환액(원리금균등)과 남은 원금
const T2=CFG.T2,T2r=T2.RATE/12,T2PMT=T2.PRICE*T2r/(1-Math.pow(1+T2r,-T2.N));
function t2Paid(){return Math.max(0,Math.min(T2.N,Math.floor((G.day-(ST.loanDay||G.day))/CFG.DAYS)))}
function t2Bal(k){if(k>=T2.N)return 0;const q=Math.pow(1+T2r,k);return Math.max(0,T2.PRICE*q-T2PMT*(q-1)/T2r)}
// 설비 할부(설비가 시뮬에 실제로 깔린 날부터 — ST.p1Day·p2Day·p3Day). 원리금균등: 월 상환액과 남은 원금
const LOANS=[['P1','p1Day',()=>{try{return !!(window.SIM&&SIM.stations&&SIM.stations.some(t=>t&&t.line===2))}catch(e){return false}}],
 ['P2','p2Day',()=>!!(window.SIM&&SIM.UPG&&SIM.UPG.on)],['P3','p3Day',()=>!!(window.SIM&&SIM.PCV&&SIM.PCV.on)],['P4','p4Day',()=>!!(window.SIM&&SIM.fk2)],['P5','p5Day',()=>!!(window.STAGE2&&STAGE2.built)],['P6','p6Day',()=>!!(window.STAGE2&&STAGE2.built)],['P7','p7Day',()=>!!(window.STAGE2&&STAGE2.lines)],['P8','p8Day',()=>!!(window.STAGE2&&STAGE2.lines)],['P9','p9Day',()=>!!(window.STAGE2&&STAGE2.fk4)],['P10','p10Day',()=>!!(window.STAGE2&&STAGE2.guards2)]].map(([k,dk,on])=>{const c=CFG[k],r=c.RATE/12;return {k,dk,on,c,r,pmt:c.PRICE*r/(1-Math.pow(1+r,-c.N))}});
function lPaid(L){if(typeof ST[L.dk]!=='number')return 0;return Math.max(0,Math.min(L.c.N,Math.floor((G.day-ST[L.dk])/CFG.DAYS)))}
function lBal(L){if(typeof ST[L.dk]!=='number')return 0;const k=lPaid(L);if(k>=L.c.N)return 0;const q=Math.pow(1+L.r,k);return Math.max(0,L.c.PRICE*q-L.pmt*(q-1)/L.r)}
function lPmt(L){return typeof ST[L.dk]==='number'&&lPaid(L)<L.c.N?L.pmt:0}
function loansPmt(){return LOANS.reduce((a,L)=>a+lPmt(L),0)}
function loansStart(){for(const L of LOANS)if(typeof ST[L.dk]!=='number'&&L.on())ST[L.dk]=G.day}/* 예전엔 저장 불러올 때만 시작일을 잡아서 새 게임에서는 P1 할부가 빠졌음 — 매 틱 확인 */
const P1=CFG.P1,P1PMT=LOANS[0].pmt;function p1Paid(){return lPaid(LOANS[0])}function p1Bal(){return lBal(LOANS[0])}function p1Pmt(){return lPmt(LOANS[0])}
// 월급(만원 아님, 원) — 역할 이름으로 찾음
const WAGE={'반장':4200000,'프레스':3300000,'조립':3300000,'2층 작업발판':3300000,'포장':3300000,'검수':3300000,'지게차 유도':3300000,'지게차 운전':3300000,'운반':3300000,
 '사장':7000000,'생산팀장':4500000,'품질팀장':4500000,'안전관리자':3800000,'경리':3000000,
 '영양사':2800000,'조리원':2300000,'청소원':2300000,'보전반장':4200000,'보전기사':3800000,'경비원':2500000,'2동 조립':3300000,'2동 지게차':3300000,'2동 반장':4200000,'2동 예비':3300000,'2동 검수':3300000,'2동 물류':3000000,
 /* 2단계 2-b2(2026-12-10, 추정 시세 — 실제 급여표 아님): 사무직 4·보건관리자(간호사 면허, 법정 선임)·야간 경비(야간 근로 가산 포함) */'생산관리':3600000,'구매·자재':3400000,'영업':3800000,'인사·총무':3300000,'보건관리자':3900000,'야간 경비':2900000};
const PROD_ROLES=new Set(['2동 조립','2동 지게차','2동 반장','2동 예비','2동 검수','2동 물류','운반','반장','프레스','조립','2층 작업발판','포장','검수','지게차 유도','지게차 운전']);
// 사람을 못 찾을 때 쓰는 기본 명단(28명)
const DEFAULT_ROSTER=['반장',...Array(12).fill('프레스'),'사장','생산팀장','품질팀장','안전관리자','경리','영양사','조리원','조리원','조리원','청소원','청소원','보전반장','보전기사','보전기사','경비원'];

// ================= 상태 =================
const KEYS=['rev','mat','lab','tmp','ot','elec','cons','dep','frt','loan','acc'];
const zero=()=>{const o={};KEYS.forEach(k=>o[k]=0);o.pal=0;o.box=0;o.stop=0;o.nacc=0;return o};
let ST={v:1,loanDay:G.day,day:G.day,mon:monOf(G.day),T:zero(),M:zero(),done:0,hist:[],last:null,tmpSeen:[],
 seen:{made:G.made||0,ship:G.shipped||0,ta:G.tripA||0,tb:G.tripB||0,hurt:G.hurt||0,dead:G.dead||0,minor:G.minor||0,fire:!!G.fire},lastT:G.t};
function monOf(d){return Math.floor((Math.max(1,d)-1)/CFG.DAYS)}
function dom(d){return (Math.max(1,d)-1)%CFG.DAYS+1}

// ================= 인원·고정비 =================
function roster(){const out=[];const seen=new Set();
 const add=p=>{if(!p||seen.has(p))return;seen.add(p);if(WAGE[p.role]!=null)out.push(p)};
 (S.W||[]).forEach(add);const office=p=>{if(p&&!PROD_ROLES.has(p.role))add(p)};(S.OFF||[]).forEach(office);(S.extras||[]).forEach(office);return out}/* 생산직은 W(13명)만 — extras의 지게차 운전 모형 등 중복 제외 */
function laborDaily(){let m=0,n=0;const R=roster();
 if(R.filter(p=>!PROD_ROLES.has(p.role)).length<5){DEFAULT_ROSTER.forEach(r=>m+=WAGE[r]);return {d:(m+T2.DRIVER)*(1+CFG.INS+CFG.RET)/CFG.DAYS,n:DEFAULT_ROSTER.length+1}}
 for(const p of R){if(p._temp&&p._temp.kind==='day'){const o=p._temp.orig;if(o&&!o.perm){m+=WAGE[p.role];n++}continue}/* 다쳐서·휴가로 빠진 원래 사람은 계속 급여 */
  if(p.dead)continue;m+=WAGE[p.role];n++}
 m+=T2.DRIVER;n++;/* 2호차 기사 */return {d:m*(1+CFG.INS+CFG.RET)/CFG.DAYS,n}}
function fixedDaily(){const L=laborDaily();return {lab:L.d,n:L.n,dep:CFG.DEP_MONTH/CFG.DAYS,elecBase:CFG.BASE_KW_FEE/CFG.DAYS,cons:CFG.CONS_DAY,loan:((t2Paid()<T2.N?T2PMT:0)+loansPmt())/CFG.DAYS,vfix:T2.FIX/CFG.DAYS}}
const contribEA=()=>CFG.PRICE*(1-CFG.MAT_RATE)-CFG.CONS_EA;
// 하루 손익분기 팔레트 수(라인 가동 전력 포함 대략)
function bepPal(){const f=fixedDaily();const fixed=f.lab+f.dep+f.elecBase+f.cons+f.loan+f.vfix+CFG.FREIGHT+T2.TRIP+260000/* 가동 전력 · 하루 용차 1회 + 2호차 1회 */;return fixed/(contribEA()*EA_PAL)}
function planDay(){const f=fixedDaily();const ea=CFG.PLAN_PAL*EA_PAL;const o=zero();o.rev=ea*CFG.PRICE;o.mat=ea*CFG.PRICE*CFG.MAT_RATE;o.cons=ea*CFG.CONS_EA+f.cons;o.lab=f.lab;o.dep=f.dep;o.elec=f.elecBase+260000;o.frt=CFG.FREIGHT+T2.TRIP+f.vfix;o.loan=f.loan;o.pal=CFG.PLAN_PAL;return o}

// ================= 하루 시각만큼 고정비 =================
function todayView(){const f=fixedDaily();const fr=Math.min(1,Math.max(0,G.t/1440));const o=Object.assign({},ST.T);
 o.lab+=f.lab*fr;o.dep+=f.dep*fr;o.elec+=f.elecBase*fr;o.cons+=f.cons*fr;o.loan+=f.loan*fr;o.frt+=f.vfix*fr;return o}
function closeDay(){const f=fixedDaily();const T=ST.T;T.lab+=f.lab;T.dep+=f.dep;T.elec+=f.elecBase;T.cons+=f.cons;T.loan+=f.loan;T.frt+=f.vfix;
 KEYS.concat(['pal','box','stop','nacc']).forEach(k=>ST.M[k]+=T[k]);ST.done++;
 ST.hist.push(Math.round(prof(T)));if(ST.hist.length>CFG.DAYS)ST.hist.shift();ST.T=zero();ST.tmpSeen=[]}
function rollTo(day){// 날짜가 바뀌면 어제를 마감, 달이 바뀌면 이달을 지난달로
 while(ST.day<day){closeDay();ST.day++;const m=monOf(ST.day);if(m!==ST.mon){const M=ST.M;ST.last={mon:ST.mon,rev:M.rev,cost:cost(M),prof:prof(M)};ST.mon=m;ST.M=zero();ST.done=0;ST.hist=[]}}
 if(ST.day>day){ST.day=day;ST.mon=monOf(day)}}
const cost=o=>o.mat+o.lab+o.tmp+o.ot+o.elec+o.cons+o.dep+o.frt+(o.loan||0)+o.acc;
const prof=o=>o.rev-cost(o);

// ================= 매 틱: 생산·출고·사고·전력 =================
const PH=()=>{try{return S.PH()}catch(e){return ''}};
function kwNow(){const ph=PH();if(ph==='밤')return 15;const stop=G.stop||G.closedToday||G.fire;
 if(ph!=='작업'||stop)return 45;let kw=45+30;/* 조명·공조·로봇 + 컴프레서 */(S.presses||[]).forEach(p=>kw+=p.state==='loaded'?60:14);return kw}
function tick(){try{loansStart();
 if(G.day!==ST.day){if(G.day-ST.day>2||G.day<ST.day){ST.day=G.day;ST.mon=monOf(G.day);ST.T=zero();ST.tmpSeen=[];ST.lastT=G.t}else rollTo(G.day)}
 const T=ST.T,sn=ST.seen;
 // 시간 경과(같은 날 안에서만)
 let dm=G.t-ST.lastT;if(dm<0||dm>120)dm=0;ST.lastT=G.t;
 if(dm>0){T.elec+=kwNow()*dm/60*CFG.KWH;
  const ph=PH();if(ph==='작업'&&(G.stop||G.closedToday||G.fire))T.stop+=dm;
  if(ph==='퇴근'||ph==='밤'){const n=(S.W||[]).filter(w=>!w.dead&&w.state==='work'&&w.root&&w.root.visible).length;if(n)T.ot+=n*(WAGE['프레스']/209)*CFG.OT_RATE*dm/60}}
 // 생산(박스) → 재료·소모품
 const made=G.made||0;if(made<sn.made)sn.made=made;if(made-sn.made>60)sn.made=made;if(made>sn.made){const b=made-sn.made;sn.made=made;const ea=b*CFG.EA_BOX;T.mat+=ea*CFG.PRICE*CFG.MAT_RATE;T.cons+=ea*CFG.CONS_EA;T.box+=b}
 // 출고(팔레트) → 매출·운임
 const sh=G.shipped||0;if(sh<sn.ship)sn.ship=sh;if(sh-sn.ship>4)sn.ship=sh;if(sh>sn.ship){const n=sh-sn.ship;sn.ship=sh;T.rev+=n*EA_PAL*CFG.PRICE;T.pal+=n}
 // 2동(stage2a.js): 매출·재료·소모품·운임·전력 누계 → 늘어난 만큼(브래킷 3·4라인 + 시트레일)
 {const X=window.STAGE2&&STAGE2.fin;if(X){const sx=sn.x||(sn.x={});for(const [k,t] of [['rev','rev'],['mat','mat'],['cons','cons'],['frt','frt'],['elec','elec']]){const v=X[k]||0;if(sx[k]==null||v<sx[k]){sx[k]=v;continue}const d=v-sx[k];if(d>0){T[t]+=d;sx[k]=v}}}}
 // 운송: 용차는 들어온 횟수 × 운임, 2호차는 왕복 경유·통행료
 const ta=G.tripA||0,tb=G.tripB||0;if(ta<sn.ta||ta-sn.ta>4)sn.ta=ta;if(tb<sn.tb||tb-sn.tb>4)sn.tb=tb;if(ta>sn.ta){T.frt+=(ta-sn.ta)*CFG.FREIGHT;sn.ta=ta}if(tb>sn.tb){T.frt+=(tb-sn.tb)*T2.TRIP;sn.tb=tb}
 // 사고
 const h=G.hurt||0,d=G.dead||0,mi=G.minor||0;
 if(h<sn.hurt)sn.hurt=h;if(h>sn.hurt){T.acc+=(h-sn.hurt)*CFG.ACC_HURT;T.nacc+=h-sn.hurt;sn.hurt=h}
 if(d<sn.dead)sn.dead=d;if(d>sn.dead){T.acc+=(d-sn.dead)*CFG.ACC_DEAD;T.nacc+=d-sn.dead;sn.dead=d}
 if(mi<sn.minor)sn.minor=mi;if(mi>sn.minor){T.acc+=(mi-sn.minor)*CFG.ACC_MINOR;sn.minor=mi}
 if(G.fire&&!sn.fire){T.acc+=CFG.ACC_FIRE;T.nacc++}sn.fire=!!G.fire;
 // 일용직: 그날 한 번 일당
 (S.W||[]).forEach((w,i)=>{if(w._temp&&w._temp.kind==='day'&&w.root&&w.root.visible&&PH()!=='밤'){const k=i+':'+w._temp.name;if(!ST.tmpSeen.includes(k)){ST.tmpSeen.push(k);T.tmp+=CFG.TEMP_DAY}}});
 if(open)paint();
}catch(e){if(!tick._e){tick._e=1;console.warn('finance',e)}}}

// ================= 월 예상·손실 원인 =================
function monthView(){const M=Object.assign({},ST.M),t=todayView();KEYS.concat(['pal','box','stop','nacc']).forEach(k=>M[k]+=t[k]);return M}
function projView(){const P=Object.assign({},ST.M);const left=CFG.DAYS-ST.done;let base,src;
 if(ST.done>0){base={};KEYS.concat(['pal']).forEach(k=>base[k]=ST.M[k]/ST.done);src='실적'}else{base=planDay();src='계획'}
 KEYS.concat(['pal']).forEach(k=>P[k]=(P[k]||0)+base[k]*left);
 // 이달 사고 비용은 다시 생기지 않는다고 보고 평균에서 뺌(이미 난 비용만 반영)
 if(ST.done>0){P.acc=ST.M.acc+todayView().acc}
 P._src=src;return P}
function cause(){const M=monthView();const days=ST.done+Math.min(1,G.t/1440);const p=prof(M);
 const shortPal=Math.max(0,CFG.PLAN_PAL*ST.done-ST.M.pal)+(PH()==='밤'||G.t>15*60+40?Math.max(0,CFG.PLAN_PAL-ST.T.pal):0);
 const cPal=contribEA()*EA_PAL;
 const L=[['생산 부족',shortPal*cPal,`계획 대비 출고 ${+shortPal.toFixed(1)}팔레트 미달`],
  ['사고 작업중지',M.acc+M.stop/480*CFG.PLAN_PAL*cPal,`사고 ${M.nacc}건 · 중지 ${Math.round(M.stop)}분`],
  ['일용직·잔업',M.tmp+M.ot,'결원 대체·연장근로']].sort((a,b)=>b[1]-a[1]);
 const bep=bepPal();
 if(p>=0)return {ok:true,t:'흑자',d:`최대 비용 재료비 ${pct(M.mat/(cost(M)||1))} · 손익분기 ${bep.toFixed(1)}팔레트/일`};
 if(L[0][1]<Math.abs(p)*.25&&bep>CFG.PLAN_PAL)return {ok:false,t:'구조적 적자',d:`손익분기 ${bep.toFixed(1)}팔레트/일 > 지금 생산 약 ${CFG.PLAN_PAL.toFixed(1)}팔레트/일(공정 계산 능력 ${(CFG.CAP_BOX/12).toFixed(1)})`};
 if(L[0][1]<=0)return {ok:false,t:days<.7?'가동 전':'고정비',d:`출고 전 고정비만 발생 · 손익분기 ${bep.toFixed(1)}팔레트/일`};
 return {ok:false,t:L[0][0],d:`${L[0][2]} · 약 ${won(L[0][1])} 손실`}}

// ================= 표시 =================
const MINUS='−';
function won(v){const s=v<0?MINUS:'';v=Math.abs(v);if(v>=1e8)return s+(v/1e8).toFixed(v>=1e9?1:2)+'억';if(v>=1e5)return s+Math.round(v/1e4).toLocaleString('ko-KR')+'만';if(v>=1e4)return s+(v/1e4).toFixed(1)+'만';return v<1?'0':s+Math.round(v).toLocaleString('ko-KR')+'원'}
function pct(x){if(!isFinite(x))return '—';return (x<0?MINUS:'')+Math.abs(x*100).toFixed(1)+'%'}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=`
#finCard{position:fixed;z-index:30;left:8px;right:8px;bottom:calc(var(--dockH,120px) + 8px);max-width:420px;margin:0 auto;max-height:calc(100vh - var(--topH,76px) - var(--dockH,120px) - 20px);overflow:auto;overscroll-behavior:contain;
 background:#0e1114f2;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid #262c33;border-radius:4px;box-shadow:0 10px 30px #000a;color:#d6dbe0;
 font:12px/1.35 "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif;display:none}
#finCard.on{display:block}
#finCard .n{font-family:ui-monospace,"SF Mono","JetBrains Mono","Roboto Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace;font-variant-numeric:tabular-nums;letter-spacing:-.02em;white-space:nowrap}
#finCard .lb{font-size:10px;letter-spacing:.12em;color:#6f7984;text-transform:uppercase;white-space:nowrap}
#finCard .hd{display:flex;align-items:center;gap:8px;padding:8px 10px 7px;border-bottom:1px solid #22282e}
#finCard .hd .t{font-size:13px;font-weight:700;color:#eef1f4;letter-spacing:.02em}
#finCard .hd .sub{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6f7984;font-size:10.5px}
#finCard .hd .dd{color:#9aa4ae;font-size:11px}
#finCard .x{width:26px;height:26px;min-height:26px;padding:0;border:1px solid #2b3238;background:transparent;color:#9aa4ae;border-radius:3px;font-size:13px;line-height:1;display:grid;place-items:center}
#finCard table{width:100%;border-collapse:collapse;table-layout:fixed}
#finCard th,#finCard td{padding:5px 10px;text-align:right;border-bottom:1px solid #1b2025}
#finCard th:first-child,#finCard td:first-child{text-align:left;width:64px;padding-right:0}
#finCard thead th{font-weight:500;padding-top:7px;padding-bottom:5px}
#finCard thead th small{display:block;font-size:9.5px;letter-spacing:.04em;color:#4f5862;text-transform:none;margin-top:1px}
#finCard tbody td{font-size:13px;color:#d6dbe0}
#finCard tbody td:first-child{font-size:11.5px;color:#8a949e}
#finCard tr.pf td{font-weight:700;font-size:14px}
#finCard tr.pf td:first-child{color:#c8ced4;font-weight:600;font-size:11.5px}
#finCard .pos{color:#39ff88}#finCard .neg{color:#ff4d4f}#finCard .mut{color:#5d6670}
#finCard .hint{display:flex;gap:8px;align-items:baseline;padding:7px 10px;border-bottom:1px solid #1b2025;background:#13171b}
#finCard .hint .k{flex:none;font-size:11px;font-weight:700;padding:1px 6px;border:1px solid currentColor;border-radius:2px}
#finCard .hint .d{min-width:0;color:#aab3bb;font-size:11.5px;white-space:normal;word-break:keep-all;line-height:1.35}
#finCard .sp{padding:7px 10px 4px}
#finCard .sp svg{display:block;width:100%;height:30px}
#finCard .sp .ax{display:flex;justify-content:space-between;margin-top:2px}
#finCard .bk{display:grid;grid-template-columns:1fr 1fr;column-gap:14px;row-gap:5px;padding:6px 10px 8px}
#finCard .bk .c{min-width:0}
#finCard .bk .r{display:flex;justify-content:space-between;gap:6px;font-size:11.5px}
#finCard .bk .r span:first-child{color:#8a949e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#finCard .bk .bar{height:2px;background:#1d2329;margin-top:3px}
#finCard .bk .bar i{display:block;height:2px;background:#7d8892}
#finCard .bk .c.acc .bar i{background:#ff4d4f}
#finCard .ft{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:2px 8px;padding:6px 10px 8px;border-top:1px solid #1b2025;color:#a3adb6;font-size:12px}#finCard .ft b{color:#e6ebef}
#finCard .sec{display:flex;justify-content:space-between;padding:7px 10px 0}
@media (min-width:640px){#finCard{left:auto;right:12px;width:400px;margin:0}}
.hchip.finOn{background:#39ff8814!important;border-color:#39ff8880!important}
`;
{const st=document.createElement('style');st.id='finCss';st.textContent=css;document.head.appendChild(st)}
const card=document.createElement('div');card.id='finCard';card.setAttribute('role','dialog');card.setAttribute('aria-label','손익 현황');document.body.appendChild(card);
let open=false,lastH='';
card.addEventListener('click',e=>{if(e.target.closest('.x'))setOpen(false)});
function setOpen(o){open=!!o;card.classList.toggle('on',open);if(open){if(window.HUD&&HUD.openId)HUD.close();lastH='';paint()}markChip()}
function markChip(){const b=document.querySelector('#hudStrip [data-p="fin"]');if(b)b.classList.toggle('finOn',open)}

function spark(){const v=ST.hist.slice();const t=prof(todayView());const n=CFG.DAYS,W=300,H=30,mid=H/2;
 const all=v.concat([t]);const mx=Math.max(1,...all.map(Math.abs));const bw=W/n;let s='';
 s+=`<line x1="0" y1="${mid}" x2="${W}" y2="${mid}" stroke="#2a3037" stroke-width="1"/>`;
 all.forEach((p,i)=>{const h=Math.max(1,Math.abs(p)/mx*(mid-1));const x=i*bw+1;const y=p>=0?mid-h:mid;const today=i===all.length-1;
  s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${h.toFixed(1)}" fill="${p>=0?'#39ff88':'#ff4d4f'}" opacity="${today?.45:.9}"/>`});
 for(let i=all.length;i<n;i++)s+=`<rect x="${(i*bw+1).toFixed(1)}" y="${mid-.5}" width="${(bw-2).toFixed(1)}" height="1" fill="#2a3037"/>`;
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`}
const cls=v=>v>0?'pos':v<0?'neg':'mut';
function html(){const T=todayView(),M=monthView(),P=projView();const cols=[T,M,P];
 const row=(lab,f,c)=>`<tr class="${c||''}"><td>${lab}</td>${cols.map(o=>{const v=f(o);return `<td class="n ${c==='pf'?cls(typeof v==='number'?v:0):''}">${typeof v==='number'?won(v):v}</td>`}).join('')}</tr>`;
 const margin=o=>{const r=o.rev;if(!r)return `<span class="mut">—</span>`;const x=prof(o)/r;return `<span class="${cls(x)}">${pct(x)}</span>`};
 const c=cause();const d=dom(G.day);const f=fixedDaily();
 const items=[['재료비 SPCC',M.mat],['인건비',M.lab],['일용직·잔업',M.tmp+M.ot],['전력비',M.elec],['소모품·식자재',M.cons],['감가·리스',M.dep],['운송비',M.frt],['할부(트럭·지게차·설비·땅·건물)',M.loan||0],['사고 비용',M.acc,'acc']];
 const tc=cost(M)||1;
 return `<div class="hd"><span class="t">손익</span><span class="sub">${esc(window.PRODUCT_API?PRODUCT_API.PRODUCT.pn:'SB-2207')} · ${CFG.PRICE.toLocaleString('ko-KR')}원/EA · 인원 ${f.n}명</span><span class="dd n">${monOf(G.day)+1}월차 ${String(d).padStart(2,'0')}/${CFG.DAYS}</span><button class="x" aria-label="닫기">✕</button></div>
 <table><thead><tr><th class="lb"></th><th class="lb">오늘<small>${T.pal}팔레트 출고</small></th><th class="lb">이번 달<small>${ST.done}일+오늘 누계</small></th><th class="lb">월 예상<small>${P._src} 기준</small></th></tr></thead><tbody>
 ${row('매출',o=>o.rev)}${row('원가',o=>cost(o))}${row('영업이익',o=>prof(o),'pf')}<tr><td>이익률</td>${cols.map(o=>`<td class="n">${margin(o)}</td>`).join('')}</tr></tbody></table>
 <div class="hint"><span class="k ${c.ok?'pos':'neg'}">${esc(c.t)}</span><span class="d">${esc(c.d)}</span></div>
 <div class="sp"><div class="sec" style="padding:0 0 4px"><span class="lb">일별 영업이익</span><span class="lb">${ST.done?'평균 '+won(ST.M.rev?prof(ST.M)/ST.done:-cost(ST.M)/ST.done):''}</span></div>${spark()}<div class="ax lb"><span>1일</span><span>15</span><span>30</span></div></div>
 <div class="sec"><span class="lb">원가 구성 · 이번 달</span><span class="lb n">${won(cost(M))}</span></div>
 <div class="bk">${items.map(([k,v,x])=>`<div class="c ${x||''}"><div class="r"><span>${k}</span><span class="n">${won(v)}</span></div><div class="bar"><i style="width:${Math.min(100,v/tc*100).toFixed(1)}%"></i></div></div>`).join('')}</div>
 <div class="ft"><span>부채 · 2호차 할부 잔액 <b class="n">${won(t2Bal(t2Paid()))}</b></span><span class="n">월 ${won(T2PMT)} · ${t2Paid()}/${T2.N}회</span></div>${LOANS.filter(L=>typeof ST[L.dk]==='number').map(L=>`<div class="ft"><span>부채 · ${esc(L.c.name)} 잔액 <b class="n">${won(lBal(L))}</b></span><span class="n">월 ${won(L.pmt)} · ${lPaid(L)}/${L.c.N}회</span></div>`).join('')}
 <div class="ft"><span>출고 ${M.pal}팔레트 = ${(M.pal*EA_PAL).toLocaleString('ko-KR')}EA · 생산 ${M.box}박스</span><span>${ST.last?'지난달 <b class="n '+cls(ST.last.prof)+'">'+won(ST.last.prof)+'</b>':'1팔레트 '+EA_PAL+'EA'}</span></div>`}
function paint(){if(!open)return;const h=html();if(h!==lastH){const sc=card.scrollTop;lastH=h;card.innerHTML=h;card.scrollTop=sc}}

// HUD 칩: 누르면 시트 대신 이 판을 엶
function regHud(){if(!(window.HUD&&HUD.panel))return false;HUD.panel('fin',{title:'손익',icon:'₩',order:12,render:()=>''});return true}
if(!regHud()){const iv=setInterval(()=>{if(regHud())clearInterval(iv)},500)}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#hudStrip [data-p="fin"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();setOpen(!open)},true);
setInterval(()=>{tick();if(open&&window.HUD&&HUD.openId)setOpen(false);markChip()},400);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)setOpen(false)});

// ================= 저장 =================
function sget(){return JSON.parse(JSON.stringify(ST))}
function sset(d){if(!d||d.v!==1||!d.T||!d.M)return;ST=Object.assign(ST,d);KEYS.concat(['pal','box','stop','nacc']).forEach(k=>{if(typeof ST.T[k]!=='number')ST.T[k]=0;if(typeof ST.M[k]!=='number')ST.M[k]=0});
 if(!Array.isArray(ST.hist))ST.hist=[];if(!Array.isArray(ST.tmpSeen))ST.tmpSeen=[];
 if(typeof ST.loanDay!=='number')ST.loanDay=G.day;loansStart();ST.seen={made:G.made||0,ship:G.shipped||0,ta:G.tripA||0,tb:G.tripB||0,hurt:G.hurt||0,dead:G.dead||0,minor:G.minor||0,fire:!!G.fire};ST.lastT=G.t;
 if(G.day!==ST.day)rollTo(G.day);lastH=''}
(function reg(){if(!window.SAVE||!SAVE.register){setTimeout(reg,600);return}SAVE.register('finance',sget,sset)})();

window.FIN={CFG,debt:()=>({bal:t2Bal(t2Paid())+LOANS.reduce((a,L)=>a+lBal(L),0),pmt:T2PMT+loansPmt(),paid:t2Paid(),n:T2.N,p1:{bal:p1Bal(),pmt:p1Pmt(),paid:p1Paid(),n:P1.N},loans:LOANS.map(L=>({k:L.k,name:L.c.name,price:L.c.PRICE,start:ST[L.dk],bal:lBal(L),pmt:L.pmt,paid:lPaid(L),n:L.c.N}))}),open:()=>setOpen(true),close:()=>setOpen(false),state:()=>ST,today:todayView,month:monthView,proj:projView,bep:bepPal,cause};
})();
