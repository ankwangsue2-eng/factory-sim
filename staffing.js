// 인원 관리 (staffing.js) — 생산직 적정 인원(TO 38명 — 1공장 20 + 2동 18, 2026-12-10) 유지 + 채용(면접) + 인원 연동 시설
// 1) 결원 첫날: 반장이 자리 재배치(겸임) → 다음 날 아침: 인력사무소 일용직이 통근버스로 출근 → 07:00 안전관리자 채용 시 교육(1시간)·보호구 지급 후 투입
//    원래 사람이 돌아오면(치료·휴가 끝) 일용직 계약 종료. 같은 일용직이 결원 기간 동안 계속 나옴
// 2) 영구 결원(퇴사·사망): 채용 공고 → 다음 날부터 사무동 회의실에서 생산팀장 면접(10:20 / 14:10) → 합격자는 이틀 뒤 입사
//    입사일: 안전관리자 신규 채용자 교육(첫날 오전 4시간, 휴게실) + 보호구 지급 → 오후 반장 동행 현장 교육(OJT)
// 3) 연동: 식당 혼잡하면 팀별 시간차 점심(life.js lunchW가 STAFFING.lunchOff를 부름), 휴게실 2차 휴식(life.js breakTick),
//    통근버스 정원·사물함·안전모 걸이·주차면 점검, HUD 인원 패널(hud.js가 STAFFING.html/badge를 부름)
// index.html의 W 자리(사람 모형)는 그대로 두고 이름·마음(_m)만 바꿔 끼움 — 모형 성별에 맞는 이름을 씀
(function(){
const S=window.SIM;if(!S)return;
const ready=()=>S.W&&S.W.length>=13&&S.OFF&&S.OFF.length>=5&&window.__life&&window.__life.api&&window.FAC&&FAC.cafe&&FAC.cafe.seats&&S.SITE&&S.SITE.OSEAT;
if(ready())init();else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);init()}},400)}
function init(){
const {V,G,W,OFF}=S;const PI=Math.PI;const R=Math.random;const A=window.__life.api;const PH=()=>S.PH();
const LOG=(t,c)=>S.log(t,c||'life');
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const jo=(n,j)=>{const c=String(n).charCodeAt(String(n).length-1);const has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0;const P={'이':['이','가'],'을':['을','를'],'은':['은','는'],'과':['과','와']}[j];return n+(P?(has?P[0]:P[1]):j)};
// ---------- 적정 인원표(직접 생산 TO) ----------
const TO={'프레스':3,'조립':7,'운반':2,'2층 작업발판':2,'포장':1,'검수':1,'지게차 유도':1,'지게차 운전':2,'반장':1,
 /* 2동(2단계 2-a·2-b1, staff2.js): 라인 10·지게차 3·4호기 2·반장 1·예비(교대) 2·품질 검수 2·자재 출하 사무 1 = 18 → 생산직 TO 38 */'2동 조립':10,'2동 지게차':2,'2동 반장':1,'2동 예비':2,'2동 검수':2,'2동 물류':1};/* 지게차 운전 2명: 2026-12-10 지게차 2호기 증차(서쪽 원자재·2라인 전담) */// 1단계(2026-12): 1라인 ②-b 1 + 2라인 3 + 운반 2 → 생산직 19명
const TO_N=Object.values(TO).reduce((a,b)=>a+b,0);
const AGENCY='구미 1공단 인력사무소';
const TEMP_M=['장만석','고병철','김태식','이춘배','최용남','박덕구','홍기철','염상현','변종호','신동만','구자열','마성훈'];
const TEMP_F=['오미란','하정숙','유경자','남영희','조순례','엄귀순'];
const CAND_M=['정우진','김하람','이도현','박시우','최민혁','한지호','서동욱','윤재원','송태경','임건희'];
const CAND_F=['김나연','이서진','박예린','최수아','정다솜','한유리'];
const FAIL=['희망 급여·근무 시간이 맞지 않아 지원자가 고사','제조업 경력·지게차·크레인 등 필요 자격이 부족','면접 당일 연락 없이 불참(노쇼)','통근 거리가 멀어 지원자가 출퇴근 어렵다고 함','다른 회사 합격으로 지원 철회'];
const ST={night:-1,seq:0,ti:0,tfi:0,ci:0,cfi:0,open:[],hist:[],today:{day:-1,iv:[],res:[]},lunch:{day:-1,on:false,diners:0,cap:0,why:'',wait:0,maxWait:0,waitDay:-1,logged:-1},brk:{day:-1,n:0,lim:0},
 forceSlots:false,forceCap:null,stats:{temps:0,hires:0,interviews:0}};
const nameUsed=nm=>W.some(w=>w.name===nm)||OFF.some(o=>o.name===nm)||S.extras.some(e=>e.name===nm)||W.some(w=>w._temp&&w._temp.orig&&w._temp.orig.name===nm);
function pick(list,key){for(let k=0;k<list.length;k++){const nm=list[(ST[key]++)%list.length];if(!nameUsed(nm))return nm}return list[(ST[key]++)%list.length]+(ST.seq++)}
const sexOf=w=>w.sex||'M';
const unav=w=>w.dead||w.absent>0;
const vis=p=>p&&p.root.visible&&!p.dead&&!p._hid;
const boss=()=>W.find(o=>o.role==='반장'&&!o.dead&&!(o.absent>0));
const offR=r=>OFF.find(o=>o.role===r&&!o.dead&&!(o.absent>0));
const roleTxt=w=>w.role==='프레스'?`프레스 ${w.idx+1}호기`:w.role==='조립'?(window.STATION_NAME?STATION_NAME(w.idx):`조립 ${w.idx+1}번`):w.role==='운반'?(window.SIM&&SIM.PCV&&SIM.PCV.on?`운반·자재 보급(프레스 시트 대기대 ${w.idx?'2·3호기 쪽':'1·2호기 쪽'})`:`운반(${w.idx?'2라인 이송':'1라인 투입'})`):w.role;
// 원래 사람이 아직 못 오는지: 사망·퇴사는 영구, 다침·휴가는 남은 날 수로
function origBack(o){if(o.perm)return false;const m=o._m;if(o.why==='휴가·연차'&&m&&m.leave!=null)return G.day>m.leave;return o.absent<=0}
function stashOrig(w){const m=w._m||null;const q=(m&&m.quit&&G.day>=m.quit.day)||w._quitFlag!=null;const PR=window.__life&&__life.PAIRS,pairs={};if(PR)for(const k of Object.keys(PR)){const P=PR[k];if(P.a===w||P.b===w){pairs[k]=P;delete PR[k]}}/* 일용직이 연애 관계를 물려받지 않게 잠시 빼 둠 */return {pairs,name:w.name,_m:m,absent:w.absent,dead:!!w.dead,perm:!!w.dead||!!q,why:w.dead?'사망':q?'퇴사':(m&&m.leave!=null&&m.leave>=G.day-1)?'휴가·연차':'산재 치료',bhT:w._bh&&w._bh.type,bhP:w._bh&&w._bh.P}}
// 자리 비우고 새 사람으로: 사고·쓰러짐 상태를 모두 풀어 둠(밤이라 아무도 안 보임)
function clearSlot(w){w.dead=false;w.absent=0;w.noted2=0;w.exempt=false;w.override=null;w.brain=null;w.state='home';w.root.visible=false;w.carry=null;w.holding=null;w.cover=null;w.cas=null;w._edu=null;w._hid=null;w.pin=false;
 if(w.root.parent!==S.scene)S.scene.attach(w.root);w.root.rotation.set(0,0,0);w.root.position.set(-24,.15,47.3);if(w.g)w.g.visible=true;try{S.play(w,'Idle')}catch(e){}}
function newIdentity(w,nm){w.name=nm;w._m=null;if(w._bh&&S.BH){w._bh.type='신입';w._bh.P=S.BH.TYPES&&S.BH.TYPES['신입']||w._bh.P}}
// ---------- 일용직 ----------
function startTemp(w,why){const t=w._temp;const orig=t?t.orig:stashOrig(w);const prev=t&&t.name;
 clearSlot(w);const nm=pick(sexOf(w)==='F'?TEMP_F:TEMP_M,sexOf(w)==='F'?'tfi':'ti');newIdentity(w,nm);
 w._temp={kind:'day',name:nm,orig,since:G.day,trained:-1};ST.stats.temps++;
 LOG(`[인력] ${AGENCY} 일용직 ${nm} 오늘 출근 — ${orig.name}(${roleTxt(w)}) ${why||orig.why} 자리. 반장이 어제 17시 인력사무소에 요청${prev?` (어제 일용직 ${prev} 대신)`:''}`,'flow')}
function endTemp(w){const t=w._temp,o=t.orig;const PR=window.__life&&__life.PAIRS;if(PR&&o.pairs)Object.assign(PR,o.pairs);w.name=o.name;w._m=o._m;w.absent=0;w.dead=false;if(w._bh){if(o.bhT)w._bh.type=o.bhT;if(o.bhP)w._bh.P=o.bhP}w._temp=null;w._unav=null;
 LOG(`[복귀] ${o.name}(${roleTxt(w)}) — ${o.why} 끝나고 오늘 복귀, 일용직 ${t.name} 계약 종료(일당 정산 ${G.day-t.since}일)`,'flow')}
function hire(w,c){const t=w._temp;const prev=t&&t.name;{const PR=window.__life&&__life.PAIRS;if(PR)for(const k of Object.keys(PR)){const P=PR[k];if(P.a===w||P.b===w)delete PR[k]}}w._quitFlag=null;clearSlot(w);newIdentity(w,c.name);w._temp=null;w._unav=null;w._newHire={day:G.day,trained:-1};ST.stats.hires++;
 const op=ST.open.find(o=>o.slot===W.indexOf(w));if(op){op.done=G.day;ST.open.splice(ST.open.indexOf(op),1)}
 LOG(`[입사] 신입 ${c.name} 첫 출근 (${roleTxt(w)}) — 근로계약서·개인정보 동의서 제출 완료${w.role==='프레스'?', 배치전 건강진단(소음) 받고 옴':''}${prev?` · 일용직 ${prev} 계약 종료`:''}`,'flow')}
// ---------- 밤사이 정리(01:00 — index.html newDay·life.js dayReset 뒤) ----------
function nightly(){ST.night=G.day;ST.today={day:G.day,iv:[],res:[]};
 for(const w of W){const i=W.indexOf(w);
  {const op=ST.open.find(x=>x.slot===i);if(op&&op.hired&&op.hired.start<=G.day){hire(w,op.hired);continue}}
  if(w._temp){const t=w._temp,o=t.orig;
   if(w.dead||w.absent>0){LOG(`[인력] 일용직 ${t.name} — 어제 ${w.dead?'사망 사고':'다쳐서 치료 중'} → 인력사무소에 다른 인원 요청`,'flow');startTemp(w,o.why);continue}
   if(!o.perm){o.absent=Math.max(0,o.absent-1);if(origBack(o)){endTemp(w);continue}}
   continue}
  if(w._newHire&&w._newHire.day<G.day-3)w._newHire=null;
  if(!unav(w)){w._unav=null;continue}
  const perm=w.dead||!!(w._m&&w._m.quit&&G.day>=w._m.quit.day)||w._quitFlag!=null;
  if(perm&&!ST.open.some(x=>x.slot===i))ST.open.push({slot:i,role:w.role,label:roleTxt(w),since:G.day+(w.dead?1:0),why:w.dead?'사망':'퇴사',who:w.name,cands:[],hired:null,posted:false});
  if(w.role==='반장')continue;
  if(w._unav!=null&&w._unav<G.day)startTemp(w)}/* 새 결원은 낮에 dayMark가 표시(반장 재배치 기록) → 다음 날 밤 일용직 */
 // 채용 공고·면접 일정
 for(const op of ST.open){if(op.hired)continue;if(!op.posted&&G.day>=op.since){op.posted=G.day;LOG(`[채용] 생산팀장 — ${op.label} 1명 채용 공고 (${op.why} 결원): 워크넷·구인 사이트·구미 고용센터, 지원자 전화 접수`,'flow');continue}
  if(op.posted&&op.posted<G.day&&ST.today.iv.length<2){const w=W[op.slot];const F=sexOf(w)==='F';const nm=pick(F?CAND_F:CAND_M,F?'cfi':'ci');const at=ST.today.iv.length?14*60+10:10*60+20;
   ST.today.iv.push({op,name:nm,sex:F?'F':'M',at,st:'wait',age:24+(R()*30|0),exp:R()<.55});}}
 if(ST.today.iv.length)LOG(`[채용] 오늘 면접 ${ST.today.iv.length}건 — ${ST.today.iv.map(v=>fmt(v.at)+' '+v.name+'('+v.op.label+')').join(', ')} · 사무동 회의실, 면접관 생산팀장`,'flow')}
// 낮 동안: 결원 첫날 표시 + 반장 재배치 기록
function dayMark(){for(const w of W){if(w._temp)continue;if(unav(w)){if(w._unav==null){w._unav=G.day;const b=boss();if(w.role==='반장')LOG(`[인력] 반장 ${w.name} 결원 — 생산팀장 ${(offR('생산팀장')||{}).name||''}이 현장 관리 겸임`,'flow');else if(b&&b!==w&&!w.dead)LOG(`[인력] 반장 ${b.name} — ${w.name}(${roleTxt(w)}) 결원, 오늘은 라인 안에서 겸임·재배치${w.role==='조립'?'(반장이 직접 메움)':''} · 내일 아침 일용직 요청`,'flow')}}else if(w._unav!=null&&!w._temp)w._unav=null}}
// ---------- 07:00 교육(일용직 1시간 / 신규 채용자 첫날 오전 4시간) — 휴게실 ----------
const smOf=()=>OFF.find(o=>o.role==='안전관리자'&&vis(o));
function restSeats(){const r=FAC.rest&&FAC.rest.seats;if(!r)return[];return r.map((s,i)=>{const p=s.p||s;return{p:V(p.x,0,p.z),f:s.f!=null?s.f:(p.f||0),i}})}
const KIT='안전모·안전화·보안경·귀마개·코팅장갑';
function eduTick(){if(PH()!=='작업'||G.stop||G.ev||G.fire||G.closedToday||G.t<7*60||G.t>9*60)return;
 for(const w of W){const t=w._temp,nh=w._newHire;const need=(t&&t.trained<0)||(nh&&nh.trained<0);if(!need)continue;
  if(!vis(w)||w.state!=='work'||w.override||w.carry||w.holding||w._edu)continue;
  const long=!!(nh&&nh.trained<0);if(t)t.trained=G.day;if(nh)nh.trained=G.day;startEdu(w,long)}}
function startEdu(w,long){const seats=restSeats();let s=null;for(const x of seats){if(!A.taken('rs'+x.i)){s=x;break}}const dur=long?240:60;const t0=G.t;
 w._edu='new';const b=boss();
 LOG(`[신규자 교육] ${w.name}(${w._temp?'일용직':'신규 채용'}·${roleTxt(w)}) — 작업 투입 전 휴게실에서 채용 시 안전보건교육 ${long?'8시간(오늘 오전 4시간 강의 + 오후 4시간 반장 동행 현장교육)':'1시간(일용근로자 기준)'}${b?` · 그동안 반장 ${b.name}이 자리 메움`:''}`,'flow');
 A.runW(w,'newedu',function*(){try{if(s){A.take('rs'+s.i,w);if(yield* A.walkT(w,s.p.clone(),200,()=>A.halted())){yield* A.sit(w,s)}}
   const sm=smOf();if(sm&&!sm.override)A.runO(sm,'newedu',function*(){yield* smTeach(sm,w,s,long)});
   while(G.t<t0+dur&&!A.halted()){yield}
   if(w.cur==='SitDown')yield* A.stand(w);
   LOG(`[신규자 교육] ${w.name} 교육 끝 — 교육일지 서명, 반장에게 인계 → ${roleTxt(w)} 배치${long?' (오후 반장 동행 OJT)':''}`,'flow')}
  finally{if(s)A.drop('rs'+s.i);w._edu=null}},{stay:true});
 if(!w.override)w._edu=null}
function* smTeach(sm,w,s,long){const R0=FAC.rest;const at=R0&&R0.tv?(R0.tv.p||R0.tv):(s?s.p:w.root.position);const stand=S.freeV(V(at.x,0,at.z));
 if(!(yield* A.walkT(sm,stand,240,()=>A.halted()||!w._edu)))return;S.lookAtP(sm,w.root.position);
 LOG(`[보호구 지급] 안전관리자 ${sm.name} → ${w.name}: ${KIT}${w.role==='2층 작업발판'?'·안전대(그네식)':''} 지급, 보호구 지급대장 서명·착용법 확인`,'flow');S.replay(sm,'PickUp');yield* A.waitT(1.2);
 const topics=['공장 배치·출입 금지 구역(지게차 전용 구역, 보행교로만 건넘)','프레스 방호장치(광전자식) 끄지 않기 · 정비 땐 LOTO','컨베이어 비상정지 끈·로봇 광커튼 위치','보호구 바른 착용(턱끈·귀마개)','비상대피로·집결지·소화기 위치, 아차사고 보고'];
 const per=long?12:10;for(let i=0;i<topics.length&&w._edu&&!A.halted();i++){A.gst(sm,'talk',0,{o:w,spk:()=>sm});if(i===0||i===2||i===4)LOG(`[신규자 교육] 안전관리자 ${sm.name} — ${topics[i]}`,'flow');const t1=G.t;while(G.t<t1+per&&w._edu&&!A.halted())yield;A.gEnd(sm)}
 if(long&&w._edu)LOG(`[신규자 교육] 안전관리자 — 나머지 오전은 안전보건공단 교육 영상·MSDS(세척제·방청유) 교육, 품질팀장이 시트 브래킷 LH/RH 구분·검사 기준 설명`,'flow')}
// ---------- 면접(사무동 회의실) ----------
let CAND={M:null,F:null};
function candPerson(sex){if(CAND[sex])return CAND[sex];const p=S.makePerson(sex==='F'?'worker_f':'worker_m',{Shirt:sex==='F'?'#b48ead':'#6d7f99',Pants:'#3b4a66',Vest:sex==='F'?'#b48ead':'#6d7f99',Hat:'#6d7f99',Skin:'#e2ae84',Hair:'#2b1d14'});
 p.g.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];if(ms.some(m=>m.name==='Hat'||m.name==='Vest'))o.visible=ms.every(m=>m.name!=='Hat')});// 면접자는 안전모 없이 사복
 Object.assign(p,{role:'면접자',name:'',absent:0,dead:false,state:'home',brain:(function*(){while(true)yield})()});p.root.visible=false;S.extras.push(p);return CAND[sex]=p}
function meetSeat(k){const m=S.SITE.OSEAT.meet;return m[k]}
function ivTick(){if(ST.today.day!==G.day||PH()!=='작업'||G.closedToday||G.ev||G.fire)return;
 for(const v of ST.today.iv){if(v.st!=='wait'||G.t<v.at-35)continue;if(G.t>v.at+60){v.st='skip';continue}
  const c=candPerson(v.sex);if(c.override||c.root.visible)continue;v.st='run';ST.stats.interviews++;runIv(v,c)}}
function runIv(v,c){c.name=v.name;const viaCM=window.COMMUTE&&COMMUTE.ready();/* 서쪽 끝 보도에서 걸어옴(commute.js) */if(!viaCM){c.root.position.set(-23+R()*3,.15,47.3);c.root.rotation.set(0,PI,0);c.root.visible=true;S.play(c,'Idle')}
 LOG(`[채용] 지원자 ${v.name} — 시내버스 내려 정문 경비실에서 방문증 받고 사무동으로 (${v.op.label} 면접)`,'flow');
 const cs=meetSeat(1),is=meetSeat(4);
 c.override=(function*(){try{if(viaCM)yield* COMMUTE.come(c,{mode:'walk'});
  if(!(yield* A.walkT(c,cs.p.clone(),400,()=>G.ev||G.fire))){if(G.ev||G.fire){v.st='done';v.res='취소';return}if(d2(c.root.position,cs.p)>1.5){c.root.position.copy(S.freeV(cs.p.clone())).setY(.15)}}
  cs.used=c;yield* A.sit(c,{p:cs.p,f:cs.f});
  // 면접관: 생산팀장(자리를 못 비우면 경리가 먼저 서류 확인)
  let I=null;for(let a=0;a<240&&!I;a+=G.dt){const o=offR('생산팀장');if(o&&vis(o)&&!o.override){I=o;break}yield}
  if(!I)I=[offR('경리'),offR('품질팀장')].find(o=>o&&vis(o)&&!o.override)||null;
  let done=false;const res=decide(v);
  if(I){A.runO(I,'interview',function*(){if(!(yield* A.walkT(I,is.p.clone(),200,()=>A.halted())))return;is.used=I;yield* A.sit(I,{p:is.p,f:is.f});
    LOG(`[면접] ${I.role} ${I.name} ↔ ${v.name}(${v.age}세${v.exp?', 제조업 경력':', 경력 없음'}) — 지원 동기·근무 시간(07:00~16:00 주간)·${v.op.role==='프레스'?'프레스 소음·교대 없음':v.op.role==='지게차 운전'?'지게차 면허':v.op.role==='운반'?'토트(약 12kg) 운반·지게차 통로 출입 금지':'반복 작업'} 설명, 공장 안전 수칙 안내`,'flow');
    A.gst(I,'talk',0,{o:c,spk:()=>((G.t*.6|0)%2?I:c)});const t1=G.t;while(G.t<t1+14&&!A.halted())yield;A.gEnd(I);yield* A.stand(I);is.used=null;done=true})}
  const t2=G.t;while(!done&&G.t<t2+(I&&I.override?40:8))yield;
  yield* A.stand(c);cs.used=null;result(v,res,I);
  if(viaCM)yield* COMMUTE.go(c);else yield* A.walkT(c,V(-22+R()*3,0,47.3),400,()=>false)}
 finally{c.root.visible=false;c.override=null;if(cs.used===c)cs.used=null;if(v.st==='run')v.st='done'}})()}
function decide(v){let p=.62+(v.exp?.15:0);if(v.op.cands.length>=2)p+=.2;return R()<p?'pass':FAIL[R()*FAIL.length|0]}
function result(v,res,I){const op=v.op;op.cands.push(v.name);v.st='done';
 if(res==='pass'&&!op.hired){const start=G.day+2;op.hired={name:v.name,sex:v.sex,start,day:G.day};v.res='합격';
  LOG(`[채용] ${v.name} 합격 — ${op.label}, ${start}일차 입사(근로계약서는 입사일 경리가 작성${op.role==='프레스'?', 그 전에 배치전 건강진단(소음) 안내':''}) · 입사 첫날 신규자 교육·보호구 지급`,'flow')}
 else{v.res='불합격';v.why=res==='pass'?'이미 합격자 있음':res;LOG(`[채용] ${v.name} 불합격 — ${v.why}. 공고 계속`,'flow')}
 ST.hist.unshift({day:G.day,name:v.name,label:op.label,res:v.res,why:v.why||''});ST.hist.length=Math.min(ST.hist.length,12);ST.today.res.push(v)}
// ---------- 식당 시간차 점심 ----------
// 기준: 좌석의 80%(편하게 앉는 인원)를 넘거나, 어제 배식 줄 대기가 7분을 넘으면 팀별 시간차(12:00 프레스·반장·사무 / 12:12 조립·2층 / 12:24 물류·포장)
const SLOT={'2동 조립':24,'2동 지게차':24,/* 2동은 2부(1공장 1부 식당 줄을 늘리지 않게) */'프레스':0,'운반':0,'반장':0,'조립':12,'2층 작업발판':12,'포장':24,'검수':24,'지게차 유도':24,'지게차 운전':24};
function diners(){return W.filter(w=>!w.dead&&!(w.absent>0)).length+OFF.filter(o=>!o.dead&&!(o.absent>0)).length}
function planLunch(){const L=ST.lunch;if(L.day===G.day)return;L.day=G.day;const seats=FAC.cafe.seats.length;L.cap=ST.forceCap!=null?ST.forceCap:Math.floor(seats*.8);L.diners=diners();
 const why=[];if(L.diners>L.cap)why.push(`점심 인원 ${L.diners}명 > 편한 좌석 ${L.cap}석`);if(L.waitDay===G.day-1&&L.maxWait>7)why.push(`어제 배식 줄 최대 ${L.maxWait.toFixed(0)}분 대기`);if(ST.forceSlots)why.push('시험 설정');
 L.on=why.length>0;L.why=why.join(', ');L.maxWait=0;L.waitDay=G.day}
function lunchOff(w,off0){planLunch();const L=ST.lunch;if(!L.on)return off0;if(OFF.indexOf(w)>=0)return 0;return SLOT[w.role]!=null?SLOT[w.role]:24}/* 2동 다른 역할도 기본 24(2부) */
function lunchTick(){const t=G.t;if(t>=11*60+30&&t<12*60){planLunch();const L=ST.lunch;if(L.logged!==G.day&&t>=11*60+40){L.logged=G.day;
   LOG(L.on?`[식당] 오늘 시간차 점심 — ${L.why} → 12:00 프레스·반장·사무 / 12:12 조립·2층 / 12:24 포장·검수·지게차 (영양사가 배식 시간 조정)`:`[식당] 점심 ${L.diners}명 · 좌석 ${FAC.cafe.seats.length}(편한 기준 ${L.cap}) — 기존 순서(12:00/12:03/12:06)로 충분`,'life')}}
 if(PH()==='점심'){const L=ST.lunch;for(const p of [...W,...OFF]){const s=p._lunchSt;if(s==='queue'){if(p._qT==null||p._qD!==G.day){p._qT=G.t;p._qD=G.day}}else if(p._qT!=null&&p._qD===G.day&&(s==='serve'||s==='seat'||s==='eat')){L.maxWait=Math.max(L.maxWait,G.t-p._qT);p._qT=null}}}}
// ---------- 시설 점검(버스·사물함·걸이·주차) ----------
const BUS_CAP=45;
function lockerCap(){const f=window.FAC;let m=22,fm=11;try{const c=k=>{const L=f[k];const a=L&&(L.lockers||L.slots||L.spots);return Array.isArray(a)&&a.length>=8?a.length:null};m=c('locker')||m;fm=c('lockerF')||fm}catch(e){}return{M:m,F:fm}}
// (2-b2 2026-12-10) 실제 출퇴근 수단(commute.js)·주차 칸 2곳(직원 + 사무동)·자전거 칸·복지관 사물함(welfare.js)·안전모 걸이로 셈 — 전엔 생산직 전원을 버스로, 사무동 주차장만 셌음
function facCheck(){const CM=window.COMMUTE,WF=window.WELFARE,P=FAC.parking||{};const md=p=>CM&&CM.mode?CM.mode(p):'bus';const live=W.filter(w=>!w.dead);
 const nM=live.filter(w=>sexOf(w)==='M').length,nF=live.length-nM;const offM=OFF.filter(o=>o.sex!=='F'&&o.tpl!=='worker_f').length;
 const lk=WF&&WF.lockers?WF.lockers:lockerCap();const hooks=FAC.ppe&&FAC.ppe.helmetHooks?FAC.ppe.helmetHooks.length:0;
 const riders=live.filter(w=>!(w.absent>0)&&md(w)==='bus').length;
 const carP=[...live.filter(w=>md(w)==='car'),...OFF.filter(o=>CM&&CM.MODE&&CM.MODE[o.name]==='car'),...((window.__maint&&__maint.TECH)||[]).filter(p=>CM&&CM.MODE&&CM.MODE[p.name]==='car')].length;
 const stalls=(P.emp?P.emp.length:0)+(P.spaces?P.spaces.filter(x=>x.office).length:0);const bikes=live.filter(w=>md(w)==='bike').length,bs=(P.bikeSlots||[]).length;
 return{bus:[riders,BUS_CAP,riders>BUS_CAP?'2회 운행 필요':'1회 운행으로 충분'],lockM:[nM+offM,lk.M],lockF:[nF+OFF.length-offM,lk.F],hook:[live.length,hooks],park:[carP,stalls],bike:[bikes,bs]}}
// ---------- HUD ----------
function present(){return W.filter(w=>!w.dead&&!(w.absent>0)&&w.state!=='home'&&w.root.visible)}
function badge(){const on=W.filter(w=>!w.dead&&!(w.absent>0)).length;const tmp=W.filter(w=>w._temp).length;return{text:`${on}/${TO_N}`,level:on<TO_N?'warn':'info'}}
function html(){const exp=W.filter(w=>!w.dead&&!(w.absent>0)).length,tmp=W.filter(w=>w._temp),nh=W.filter(w=>w._newHire&&w._newHire.day===G.day);const f=facCheck();const L=ST.lunch;
 let h=`<div class="hsec">적정 인원 · 출근</div><div class="hstat"><div><b>${exp}/${TO_N}</b><span>생산직 출근(예정)</span></div><div><b>${tmp.length}</b><span>일용직</span></div><div><b>${ST.open.length}</b><span>채용 중</span></div></div>`;
 if(tmp.length)h+=`<p class="hmuted">일용직: ${tmp.map(w=>`${w.name}(${roleTxt(w)} · ${w._temp.orig.name} ${w._temp.orig.why})`).join(', ')}</p>`;
 if(nh.length)h+=`<p class="hmuted">오늘 입사: ${nh.map(w=>w.name+'('+roleTxt(w)+')').join(', ')}</p>`;
 const un=W.filter(w=>!w._temp&&unav(w));if(un.length)h+=`<p class="hmuted">결원(반장 겸임): ${un.map(w=>w.name+'('+roleTxt(w)+(w.dead?' · 사망':w._m&&w._m.quit?' · 퇴사':' · 결근')+')').join(', ')}</p>`;
 h+=`<div class="hsec">채용</div>`;
 if(ST.open.length)h+=`<p class="hmuted">${ST.open.map(o=>`${o.label} 1명(${o.why}) — ${o.hired?`합격 ${o.hired.name}, ${o.hired.start}일차 입사`:o.posted?`공고 중 · 면접 ${o.cands.length}명`:'공고 준비'}`).join('<br>')}</p>`;else h+=`<p class="hmuted">채용 공고 없음 (TO 충족)</p>`;
 const iv=ST.today.day===G.day?ST.today.iv:[];if(iv.length)h+=`<p class="hmuted">오늘 면접 ${iv.length}건: ${iv.map(v=>`${fmt(v.at)} ${v.name} — ${v.res?v.res+(v.why?'('+v.why+')':''):v.st==='run'?'면접 중':'대기'}`).join(' · ')}</p>`;
 if(ST.hist.length)h+=`<p class="hmuted">최근 결과: ${ST.hist.slice(0,5).map(x=>`${x.day}일 ${x.name} ${x.res}`).join(', ')}</p>`;
 h+=`<div class="hsec">인원 연동 시설</div><p class="hmuted">식당: 점심 ${L.day===G.day?L.diners:diners()}명 / 좌석 ${FAC.cafe.seats.length} (편한 기준 ${L.cap||Math.floor(FAC.cafe.seats.length*.8)}) · ${L.on&&L.day===G.day?'시간차 점심 12:00/12:12/12:24':'기존 순서'}${L.maxWait?` · 줄 최대 ${L.maxWait.toFixed(0)}분`:''}<br>`+
  `휴게실 의자 ${restSeats().length} · ${ST.brk.day===G.day?`2차 휴식 ${ST.brk.n-ST.brk.lim}명`:'2차 휴식 없음'}<br>`+
  `통근버스 ${f.bus[0]}/${f.bus[1]}석 (${f.bus[2]}) · 사물함 남 ${f.lockM[0]}/${f.lockM[1]} · 여 ${f.lockF[0]}/${f.lockF[1]}<br>안전모 이름표 걸이 ${f.hook[0]}/${f.hook[1]} · 자가용 ${f.park[0]}대/주차 ${f.park[1]}면${f.park[0]>f.park[1]?' (모자람 — 넘친 차는 밖에 대고 걸어옴)':''} · 자전거 ${f.bike[0]}/${f.bike[1]}칸 · TBM 팀: 프레스·운반 ${W.filter(w=>(w.role==='프레스'||w.role==='운반')&&!unav(w)).length} · 조립 ${W.filter(w=>w.role==='조립'&&!unav(w)).length} · 2층 ${W.filter(w=>w.role==='2층 작업발판'&&!unav(w)).length} · 물류 ${W.filter(w=>['포장','검수','지게차 유도','지게차 운전'].includes(w.role)&&!unav(w)).length}</p>`;
 return h}
// ---------- 저장 ----------
function sget(){return{v:1,night:ST.night,open:ST.open.map(o=>Object.assign({},o)),hist:ST.hist,stats:ST.stats,ti:ST.ti,tfi:ST.tfi,ci:ST.ci,cfi:ST.cfi,
 slots:W.map(w=>w._temp?{k:'day',n:w.name,since:w._temp.since,tr:w._temp.trained,o:{name:w._temp.orig.name,absent:w._temp.orig.absent,perm:w._temp.orig.perm,why:w._temp.orig.why,dead:w._temp.orig.dead}}:w._newHire?{k:'new',n:w.name,day:w._newHire.day,tr:w._newHire.trained}:null)}}
function sset(d){if(!d||d.v!==1)return;try{Object.assign(ST,{open:d.open||[],hist:d.hist||[],stats:d.stats||ST.stats,ti:d.ti|0,tfi:d.tfi|0,ci:d.ci|0,cfi:d.cfi|0});
 (d.slots||[]).forEach((s,i)=>{const w=W[i];if(!w||!s)return;if(s.k==='day'){const o=Object.assign({_m:null},s.o);w._temp={kind:'day',name:s.n,since:s.since,trained:s.tr,orig:o};if(w.name!==s.n){newIdentity(w,s.n)}w.dead=false;w.absent=0}else if(s.k==='new')w._newHire={day:s.day,trained:s.tr}})}catch(e){console.warn('staffing load',e)}}
(function reg(){if(!window.SAVE||!SAVE.register){setTimeout(reg,600);return}SAVE.register('staffing',sget,sset)})();
// ---------- 매 프레임 ----------
try{S.label('회의실 · 면접실',1.5,.3,'#1d6d3b','#fff',-37.1,1.8,32.86,PI)}catch(e){}/* 사무동 회의실 문 위: 채용 면접 장소 */
let lastT=-1;
(function loop(){requestAnimationFrame(loop);try{
 if(ST.night!==G.day&&(G.t>=60&&G.t<6*60+5||ST.night<0)){if(ST.night<0&&G.t>=6*60+5){ST.night=G.day;ST.today={day:G.day,iv:[],res:[]}}else nightly()}
 if(Math.abs(G.t-lastT)<.2)return;lastT=G.t;
 if(PH()!=='밤'){dayMark();eduTick();ivTick();lunchTick()}
}catch(e){if(!loop._e){loop._e=1;console.warn('staffing',e)}}})();
window.STAFFING={TO,TO_N,ST,lunchOff,html,badge,facCheck,diners,restCap:c=>c,noteBreak:(n,lim)=>{ST.brk={day:G.day,n,lim}},
 // 시험용
 test:{hurt(name,days){const w=W.find(o=>o.name===name)||W[1];w.absent=days||3;w._unav=G.day;return w.name},quit(name){const w=W.find(o=>o.name===name)||W[4];if(w._m)w._m.quit={day:G.day};else w._quitFlag=G.day;w.absent=99;w._unav=G.day;return w.name},
  interviewNow(slot){const i=slot==null?7:slot;let op=ST.open.find(o=>o.slot===i);if(!op){op={slot:i,role:W[i].role,label:roleTxt(W[i]),since:G.day-1,why:'퇴사',who:W[i].name,cands:[],hired:null,posted:G.day-1};ST.open.push(op)}const F=sexOf(W[i])==='F';const v={op,name:pick(F?CAND_F:CAND_M,F?'cfi':'ci'),sex:F?'F':'M',at:G.t+36,st:'wait',age:31,exp:true};ST.today={day:G.day,iv:[v],res:[]};return v.name},
  kill(name){const w=W.find(o=>o.name===name)||W[7];w.dead=true;w.root.visible=false;w._unav=G.day;return w.name},nightly,slots(on,cap){ST.forceSlots=!!on;ST.forceCap=cap==null?null:cap;ST.lunch.day=-1}}};
}})();
