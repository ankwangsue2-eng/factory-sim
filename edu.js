// 교육장 강의·보건실 응급처치 (edu.js)
// 1) 매일 14:45~15:15 교육장(복지 신관 3층 — FAC.meeting, 계단으로 올라감)에서 안전관리자가 정기 안전보건교육 — 화면에 슬라이드, 근로자 3~4명 의자에 앉아 들음
// 2) 보건실: 다친 사람이 오면 안전관리자가 와서 직접 응급처치(소독·밴드/냉찜질, 기록). 어지러움·넘어짐·허리 등은 침대에 눕혀 안정
// life.js의 window.__life.api(runW·runO·gst 등)와 FAC.meeting/FAC.clinic 좌표를 씀. life.js clinicVisit()이 S.EDU.clinicVisit을 부름.
(function(){
const S=window.SIM;if(!S)return;
const {THREE,V,G,W,OFF}=S;const PI=Math.PI;
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);const angTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);const R=Math.random;
const A=()=>window.__life&&window.__life.api;
const FAC=()=>window.FAC;
const PH=()=>S.PH();
const smOf=()=>OFF.find(o=>o.role==='안전관리자');
const visP=p=>p&&p.root.visible&&!p._hid&&!p.dead;

// ---------- 다친 종류 기록(minor.js 사고 이름) — 눕힐지 정할 때 씀 ----------
function wrapMinor(){(S.MINOR||[]).forEach(mi=>{if(mi._eduW)return;mi._eduW=1;const r=mi.run;mi.run=function*(w,s){w._minorK=mi.k;yield* r(w,s)}})}
wrapMinor();setTimeout(wrapMinor,3000);
const LIE=new Set(['dizzy','dehydration','solvent','back_strain','mz_head','oil_slip','wet_slip','pallet_trip','stair_miss','ankle_twist','sheet_foot','box_foot','pallet_toes']);
const KIND_TXT={dizzy:'어지러움 — 침대에 눕혀 안정, 물 조금씩',dehydration:'탈수 — 침대에 눕혀 이온음료, 시원하게',solvent:'두통 — 환기된 곳에 눕혀 안정',back_strain:'허리 — 냉찜질하고 눕혀 안정',mz_head:'머리 부딪힘 — 냉찜질, 눕혀 의식·구토 여부 관찰',
 oil_slip:'넘어짐 — 타박상 냉찜질, 잠시 누워 안정',wet_slip:'넘어짐 — 타박상 냉찜질, 잠시 누워 안정',pallet_trip:'넘어짐 — 타박상 냉찜질, 잠시 누워 안정',stair_miss:'발목 — 냉찜질, 다리 올려 눕힘',ankle_twist:'발목 — 냉찜질·압박붕대, 다리 올려 눕힘',sheet_foot:'발등 — 냉찜질, 다리 올려 눕힘',box_foot:'발 — 냉찜질, 다리 올려 눕힘',pallet_toes:'발가락 — 냉찜질, 다리 올려 눕힘'};

// ---------- 눕기(침대) ----------
function lieDown(w,p,ry){const a=w.acts&&w.acts.Death;w.pin=true;w.fixed=true;w.root.position.set(p.x,p.y,p.z);w.root.rotation.set(0,ry,0);
 if(S.EMS&&S.EMS.lie)S.EMS.lie(w);else if(a){for(const k in w.acts){if(w.acts[k]!==a)w.acts[k].stop()}a.reset();a.play();a.time=Math.max(0,a.getClip().duration-.02);w.cur='Death';w.mixer.update(0)}}
function getUp(w,at,f){w.root.position.set(at.x,.15,at.z);w.root.rotation.set(0,f||0,0);S.play(w,'Idle',.35);w.pin=false;w.fixed=false}

// ---------- 보건실 ----------
let CL=null;// 지금 진행 중인 처치 {w, lie, smHere, done, fail}
function smFree(sm){return visP(sm)&&!sm.override&&!G.stop&&(PH()==='작업'||PH()==='점심')&&!(G.ev||G.fire)}
function* smTreat(sm,st){const a=A();const FC=FAC().clinic;const stop=()=>a.halted()||st.fail;
 try{if(!(yield* a.walkT(sm,FC.doorOut.clone(),900,stop,true)))return;// 급하면 뛰어감
  const cab=FC.cabinet;if(cab){if(yield* a.walkT(sm,S.freeV(cab.clone()),40,stop)){yield* a.turnTo(sm,cab.f!=null?cab.f:-PI/2);S.replay(sm,'PickUp');yield* a.waitT(1);S.play(sm,'Idle')}}
  while(!st.ready&&!stop())yield;if(stop())return;
  const at=st.lie?V(34.75,0,16.05):V(36.75,0,16.55);if(!(yield* a.walkT(sm,at,30,stop)))return;
  const pw=st.w.root.position;S.lookAtP(sm,st.lie?V(34.4,0,pw.z):pw);st.smHere=true;
  a.LOG(`보건실 — 안전관리자 ${sm.name}, ${st.w.name} 응급처치 시작${st.lie?' (침대에 눕힘)':''}`);
  a.gst(sm,'wipe',6);yield* a.waitT(6,stop);a.gEnd(sm);
  if(st.lie){a.gst(sm,'talk',4,{o:st.w,spk:()=>sm});yield* a.waitT(4,stop);a.gEnd(sm)}
  // 기록(응급처치 대장)은 책상에서
  if(yield* a.walkT(sm,V(37.0,0,16.45),20,stop)){S.lookAtP(sm,V(37.4,0,17.2));a.gst(sm,'clip',5);yield* a.waitT(5,stop);a.gEnd(sm)}
  st.done=true;
  if(st.lie){// 안정하는 동안 잠깐 지켜봄
   S.lookAtP(sm,V(34.4,0,15.2));yield* a.waitT(4,stop)}
 }finally{a.gEnd(sm);if(!st.done)st.fail=true}}
function* clinicVisit(w,stop){const a=A(),F=FAC();if(!a||!F||!F.clinic){return}
 /* 2026-12-10: 든 물건(빈 팔레트 등)은 바닥에 내려놓고 감 — 들고 침대에 눕지 않게 */
 if(w.carry&&w.carry!==w._tray){try{S.replay(w,'PickUp');yield* a.waitT(.6);const pp=w.root.position;const at=S.freeV?S.freeV(V(pp.x,0,pp.z)):V(pp.x,0,pp.z);S.dropItem(w,V(at.x,.02,at.z));S.play(w,'Idle')}catch(e){w.carry=null}}
 const FC=F.clinic;stop=stop||a.halted;
 if(CL&&CL.w!==w&&!CL.done&&!CL.fail){// 먼저 온 사람 처치 중이면 문 앞에서 잠깐 기다림
  if(!(yield* a.walkT(w,S.freeV(FC.doorOut.clone().add(V(0,0,1.0))),120,stop)))return;let t=0;while(CL&&!CL.done&&!CL.fail&&t<25&&!stop()){t+=G.dt;yield}}
 const lie=(LIE.has(w._minorK)||R()<.2)&&!a.taken('clinBed');
 const st={w,lie,smHere:false,done:false,fail:false,ready:false};CL=st;
 const sm=smOf();let called=false;
 if(sm&&smFree(sm)){a.runO(sm,'firstaid',function*(){yield* smTreat(sm,st)});called=sm.override!=null;if(called)a.LOG(`${w.name} 보건실로 — 안전관리자 ${sm.name} 호출`)}
 if(!called)st.fail=true;
 try{
  if(!(yield* a.walkT(w,FC.door.clone(),600,stop)))return;
  if(lie){a.take('clinBed',w);if(!(yield* a.walkT(w,V(34.6,0,16.1),40,stop)))return;yield* a.turnTo(w,PI);
   /* 2026-12-10 공통 틀(ppe.js headOff): 눕기 전에 안전모 벗어 침대 발치에 둠 — 쓴 채로 눕지 않음 */if(window.PPE&&PPE.headOff)yield* PPE.headOff(w,{p:V(34.95,.83,15.55),f:0});
   // 침대(34.3,15.2): 길이 x 33.3~35.3, 매트 윗면 0.83 — 머리 베개(서쪽), 발 동쪽
   lieDown(w,V(35.05,.86,15.2),-PI/2);st.ready=true}
  else{const ch=FC.desk;if(ch&&!a.taken('clinChair')){a.take('clinChair',w);if(yield* a.walkT(w,ch.clone(),30,stop))yield* a.sit(w,{p:ch.clone(),f:ch.f!=null?ch.f:0})}st.ready=true}
  // 안전관리자 기다림(못 오면 스스로 구급함으로)
  let t=0;while(!st.done&&!st.fail&&!stop()){t+=G.dt;if(t>150&&!st.smHere){st.fail=true;break}yield}
  if(stop())return;
  if(st.fail&&!st.done){
   if(lie){yield* a.waitT(8,stop);a.LOG(`보건실 — ${w.name} ${KIND_TXT[w._minorK]||'침대에 누워 잠시 안정'} (안전관리자 부재 — 반장에게 보고)`)}
   else{a.gst(w,'wipe',5);yield* a.waitT(5,stop);a.gEnd(w);a.gst(w,'clip',4);yield* a.waitT(4,stop);a.gEnd(w);a.LOG(`보건실 — ${w.name} 구급함으로 소독하고 밴드 붙임 (응급처치 기록 작성)`)}}
  else{a.LOG(`보건실 — ${w.name} ${lie?(KIND_TXT[w._minorK]||'침대에 눕혀 안정'):'다친 곳 소독하고 밴드 붙임'} · 안전관리자 응급처치 기록 작성`);
   if(lie)yield* a.waitT(10,stop)}// 누워서 안정
  if(lie&&w.cur==='Death'&&!stop()){getUp(w,V(34.6,0,16.15),0);S.replay(w,'StandUp');yield* a.waitT(.8,stop);S.play(w,'Idle')}
  if(window.PPE&&PPE.headAt&&PPE.headAt(w)&&!stop())yield* PPE.headOn(w);/* 침대 발치 안전모 집어 손→머리로 씀 */
 }finally{if(window.PPE&&PPE.headKeep)PPE.headKeep(w);/* 끊겼으면 손에 든 채로 → pickHatSeq가 씀 */
  if(lie&&w.cur==='Death')getUp(w,V(34.6,0,16.15),0);
  if(w.cur==='SitDown'&&!stop()){try{S.replay(w,'StandUp')}catch(e){}}
  if(a.taken('clinBed')&&window.__life.RES.get('clinBed')===w)a.drop('clinBed');if(window.__life.RES.get('clinChair')===w)a.drop('clinChair');
  if(!st.done)st.fail=true;if(CL===st)CL=null;w._minorK=null}
 yield* a.stand(w)}

// ---------- 교육장 강의 ----------
const SLIDE_SETS=[
 {t:'지게차·보행자 안전',p:[['오늘의 교육','• 지게차 작업구역과 보행통로','• 사고 사례: 후진 지게차에 부딪힘','• 질문·서명'],['보행자는 녹색 통로로','• 노란 빗금 구역 들어가지 않기','• 교차로에서는 멈추고 반사경 확인','• 지게차와 눈 맞추고 건너기'],['지게차 운전원','• 안전띠 착용 · 제한속도 10km/h','• 후진 때 경광등·경보음 확인','• 짐 들고 시야 가리면 유도자 요청']]},
 {t:'프레스 방호장치',p:[['오늘의 교육','• 프레스 방호장치(광전자식)','• 끼임 사고 사례','• 질문·서명'],['방호장치 끄지 않기','• 광선 막히면 기계가 멈춰야 정상','• 이상하면 작업 멈추고 반장에게','• 금형 교체는 LOTO(잠금·표지)'],['손 넣지 않기','• 걸린 철판은 수공구로 빼기','• 양수 조작 버튼 한쪽 고정 금지','• 장갑 말림 주의']]},
 {t:'보호구·아차사고',p:[['오늘의 교육','• 보호구 바르게 쓰기','• 아차사고 보고하기','• 질문·서명'],['보호구','• 안전모 턱끈 꼭 매기','• 소음 구역 귀마개 · 쇳가루 보안경','• 찢어진 장갑은 보관함에서 새것으로'],['아차사고 바로 보고','• 다칠 뻔한 일도 반장·안전관리자에게','• 보고한 사람 탓하지 않음','• 같은 일이 다시 없게 함께 고침']]}];
const slideTex=(()=>{const cv=document.createElement('canvas');cv.width=640;cv.height=348;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return{cv,tx}})();
function drawSlide(set,i){const g=slideTex.cv.getContext('2d'),Wd=640,Ht=348;const [title,...items]=set.p[i];g.fillStyle='#ffffff';g.fillRect(0,0,Wd,Ht);g.fillStyle='#1d6d3b';g.fillRect(0,0,Wd,64);
 g.font='900 34px "Noto Sans KR",sans-serif';g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(title,24,33);g.font='800 18px "Noto Sans KR",sans-serif';g.textAlign='right';g.fillText('정기 안전보건교육 · '+set.t,Wd-20,33);
 g.textAlign='left';g.font='700 27px "Noto Sans KR",sans-serif';g.fillStyle='#263238';items.forEach((s,k)=>g.fillText(s,30,108+k*60));g.fillStyle='#90a4ae';g.font='700 16px sans-serif';g.textAlign='right';g.fillText((i+1)+' / '+set.p.length,Wd-18,Ht-16);slideTex.tx.needsUpdate=true}
let slide=null,beam=null;
function ensureSlide(){if(slide)return;const F=FAC();if(!F||!F.meeting||!F.meeting.screen)return;const sc=F.meeting.screen;
 slide=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.25),new THREE.MeshBasicMaterial({map:slideTex.tx,toneMapped:false}));slide.position.set(sc.x+.02,(sc.y||0)+.15+1.68,sc.z);slide.rotation.y=PI/2;slide.visible=false;S.scene.add(slide);
 // 프로젝터(천장) + 옅은 빛줄기
 const pj=new THREE.Mesh(new THREE.BoxGeometry(.3,.12,.26),new THREE.MeshStandardMaterial({color:'#eceff1',roughness:.5}));pj.position.set(sc.x+2.95,(sc.y||0)+.15+2.4,sc.z);S.scene.add(pj);
 const rod=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.3,6),new THREE.MeshStandardMaterial({color:'#9e9e9e'}));rod.position.set(sc.x+2.95,(sc.y||0)+.15+2.6,sc.z);S.scene.add(rod)}
const LEC={day:-1,on:false,done:-1,wdone:-1,who:[],set:null};
const TCS=13*60+50,TC=14*60+3,T0=14*60+45,T1=15*60+15;// 걸어서 25~40분 걸려서(조립 라인→교육장) 일찍 부름 — 먼저 온 사람은 앉아서 기다림
// 길이 막혀 걷기가 중간에 끝나면 다시 시도(한 번 실패로 교육 전체가 취소되던 문제)
function* goT(w,to,max,stop,run){const a=A();for(let k=0;k<5;k++){if(yield* a.walkT(w,to,max,stop,run))return true;if(stop())return false;if(d2(w.root.position,to)<.6)return true;yield* a.waitT(.6,stop);to=k>=2?S.freeV(to.clone()):to}return false}// TC: 부르기 시작(교육장까지 걸어오는 시간), T0~T1 강의
const EDU_ROLES=['조립','운반','포장','검수','2층 작업발판'];
function pickAttendees(n){const a=A();const out=[];const pool=W.filter(w=>EDU_ROLES.includes(w.role)&&!w.dead&&!(w.absent>0)&&visP(w)&&a.freeAtStation(w));
 pool.sort((x,y)=>((x.idx||0)+G.day)%3-((y.idx||0)+G.day)%3);for(const w of pool){if(out.length>=n)break;out.push(w)}return out}
function* lectureSM(sm,set){const a=A(),F=FAC(),M=F.meeting;const stop=()=>a.halted()||PH()!=='작업'||G.t>=T1+3;
 try{if(!(yield* goT(sm,M.doorOut.clone(),400,stop)))return;
  const at=M.speaker?M.speaker.clone():V(34.35,0,19.3);if(!(yield* goT(sm,at,60,stop)))return;
  const aud=M.aud?M.aud.clone():V(36.6,0,20.6);yield* a.turnTo(sm,angTo(sm.root.position,aud));S.play(sm,'Idle');
  ensureSlide();drawSlide(set,0);if(slide)slide.visible=true;
  while((LEC.wdone!==G.day||LEC.who.some(w=>w._edu==='go')||G.t<T0)&&G.t<T0+12&&!stop())yield;// 다 앉고 14:45 될 때까지(늦는 사람 최대 12분 기다림)
  if(stop())return;if(!LEC.who.some(w=>w._edu==='sit')){a.LOG('[교육] 참석자가 라인을 못 비움 — 오늘 교육은 내일로 미룸');return}
  const ts=G.t,per=Math.max(3,(T1-ts-2)/set.p.length);
  a.LOG(`[교육] 정기 안전보건교육 시작 — 교육장, 강사 안전관리자 ${sm.name} · 주제 「${set.t}」 · 참석 ${LEC.who.map(w=>w.name).join('·')||'없음'}`);
  const scr=V(M.screen.x,(M.screen.y||0)+.6,M.screen.z);
  for(let i=0;i<set.p.length&&!stop();i++){drawSlide(set,i);
   a.gst(sm,'point',3,{at:scr});yield* a.waitT(3,stop);
   const o=LEC.who[i%Math.max(1,LEC.who.length)];a.gst(sm,'talk',0,{o:o||null,spk:()=>sm});
   while(!stop()&&G.t<ts+(i+1)*per)yield;a.gEnd(sm);
   if(i===1&&LEC.who.length&&!stop()){const q=LEC.who[LEC.who.length-1];a.LOG(`[교육] ${q.name} 질문 — "${set.t==='프레스 방호장치'?'광선이 자꾸 멈추면 어떻게 해요?':set.t==='보호구·아차사고'?'귀마개는 어디서 받아요?':'교차로에서 지게차가 먼저예요?'}" → 안전관리자 답변`)}}
  if(!stop()){a.gst(sm,'clip',4);a.LOG('[교육] 교육 끝 — 참석자 교육일지 서명, 안전관리자 교육 기록 정리');yield* a.waitT(4,stop);a.gEnd(sm)}
 }finally{a.gEnd(sm);LEC.on=false;if(slide)slide.visible=false;LEC.who.forEach(w=>{if(w._edu)w._edu='end'})}}
function* lectureW(w,seat,home){const a=A();const stop=()=>a.halted()||PH()!=='작업'||!LEC.on||w._edu==='end';const wstop=()=>a.halted()||PH()!=='작업';const M=FAC().meeting;
 try{w._edu='go';
  // 문 앞 → 문 안 → 의자 (벽 모서리에 걸리지 않게 문을 거쳐 들어감)
  if((yield* goT(w,M.doorOut.clone(),400,stop))&&(yield* goT(w,M.doorIn.clone(),40,stop))&&(yield* goT(w,seat.p.clone(),40,stop))){
   {const K=w._ppe;if(window.PPE&&K&&K.worn&&K.worn.hat){K.worn.hat=K.worn.ear=K.worn.strap=false;PPE.sync(w);PPE.holdHelm(w);w._eduHat=true}}/* 복지 신관 안(교육장)에서는 안전모 벗어 손에 듦 — 나갈 때 다시 씀 */
   yield* a.sit(w,{p:seat.p.clone(),f:seat.f});w._edu='sit';
   const sm=smOf();while(!stop()){const r=R();if(r<.25){a.gst(w,'clip',3+R()*3)}else{a.gst(w,'look',4+R()*4,{at:r<.6&&sm?sm.root.position.clone():M.screen.clone()})}
    let t=0;const d=4+R()*4;while(t<d&&!stop()){t+=G.dt;yield}}
   a.gEnd(w);if(w.cur==='SitDown')yield* a.stand(w)}
  a.drop('eduSeat'+seat.i);w._edu='back';if(w._eduHat&&window.PPE){w._eduHat=false;PPE.lunchOn(w)}
  // 교육 끝(또는 취소) → 교육장 문으로 나가서 자기 작업 자리로 돌아감(먼 길이라 여기서 끝까지 걸음)
  if(!wstop()&&d2(w.root.position,M.doorIn)<6){yield* goT(w,M.doorIn.clone(),40,wstop);yield* goT(w,M.doorOut.clone(),40,wstop)}
  if(home&&!wstop())yield* goT(w,home.clone(),400,wstop)}finally{w._edu=null;a.gEnd(w);a.drop('eduSeat'+seat.i);if(w._eduHat&&window.PPE){w._eduHat=false;PPE.lunchOn(w)}}}
function lectureTick(){const a=A(),F=FAC();if(!a||!F||!F.meeting||!F.meeting.seats)return;
 if(G.day!==LEC.day){LEC.day=G.day;LEC.done=-1;LEC.wdone=-1}
 if(G.closedToday||G.ev||G.fire||PH()!=='작업')return;const t=G.t;
 // A) 13:50 안전관리자 출발(사무실 회의 끝나고, 걸어서 40분쯤)(사무동→교육장은 멀어서 먼저 감)
 if(!LEC.on&&LEC.done!==G.day&&t>=TCS&&t<=TCS+30){const sm=smOf();if(!sm||!visP(sm)||sm.override||G.stop)return;
  LEC.done=G.day;LEC.on=true;LEC.who=[];LEC.set=SLIDE_SETS[G.day%SLIDE_SETS.length];a.runO(sm,'lecture',function*(){yield* lectureSM(sm,LEC.set)});if(!sm.override){LEC.on=false;return}
  a.LOG(`[교육] 안전관리자 ${sm.name} — 14:45 정기 안전보건교육 준비하러 교육장으로`);return}
 // B) 14:03 근로자 3~4명 교육장으로(걸어서 25~40분)
 if(LEC.on&&LEC.wdone!==G.day&&t>=TC&&t<=TC+25){const who=pickAttendees(4);if(who.length<2&&t<TC+20)return;LEC.wdone=G.day;
  const seats=F.meeting.seats.map((p,i)=>({p,f:p.f!=null?p.f:-PI/2,i})).sort((x,y)=>x.p.x-y.p.x||Math.abs(x.p.z-(F.meeting.aud?F.meeting.aud.z:20.6))-Math.abs(y.p.z-(F.meeting.aud?F.meeting.aud.z:20.6)));
  who.forEach((w,k)=>{const s=seats[k];if(!s)return;a.take('eduSeat'+s.i,w);LEC.who.push(w);a.runW(w,'edu',function*(home){yield* lectureW(w,s,home)})});
  if(LEC.who.length)a.LOG(`[교육] 14:45 정기 안전보건교육 — ${LEC.who.map(w=>w.name).join('·')} 교육장으로 이동`)}}
// 매 프레임
(function loop(){try{lectureTick()}catch(e){console.warn('edu',e)}requestAnimationFrame(loop)})();

S.EDU={clinicVisit,get lec(){return LEC},
 // 시험용: 지금 바로 강의 / 보건실 처치
 testLecture(){if(!LEC.on){LEC.done=-1;LEC.wdone=-1;G.t=TCS;lectureTick()}if(LEC.on&&LEC.wdone!==G.day){G.t=Math.max(G.t,TC);lectureTick()}return LEC.who.map(w=>w.name)},
 testClinic(name,kind){const a=A();const w=W.find(o=>o.name===name)||W.find(o=>a.freeAtStation(o));if(!w)return null;w._minorK=kind||'dizzy';a.runW(w,'clinic',function*(){yield* clinicVisit(w,()=>a.halted())});return w.name}};
})();
