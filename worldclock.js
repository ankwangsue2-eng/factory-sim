// 세계 시계(worldclock.js) — 2026-12-10, 광수 승인: PC와 폰이 같은 날·같은 시각을 보이게(하나의 세계, 1단계: 서버 없음).
// 설계: docs/shared_world.md
// - 게임 날짜·시각 = 실제 시각(밀리초)과 고정 시작점(EPOCH = 2026-12-10 00:00 한국 시각 = 1일차 06:05)으로 계산.
//   1배 기준 구간 빠르기는 index.html 시간표(SIM.SCHED — 매 프레임 시계와 같은 표)를 그대로 씀: 출근 1초=12초, 작업·TBM·퇴근·밤 1초=30초, 점심 1초=6초.
//   → 같은 순간에 연 기기는 모두 같은 날·같은 시각. 게임 하루 = 실제 약 58분(3,495초).
//   2026-12-10 밤 빠르기 바꿈(밤 1초=60분 → 30초, 광수 "밤에도 나오게, 낮과 똑같은 빠르기"): 바꾸는 순간(SWITCH) 앞은 옛 표(하루 약 32분)로, 뒤는 새 표로 이어 계산
//   → 바꾸는 순간에도 날짜·시각이 뒤로 가거나 튀지 않음(SWITCH는 옛 표의 하루 시작 06:05에 맞춤).
// - 처음 열 때: 저장(이 기기) 되살린 뒤 시각만 세계 시계로 맞추고, 그 시각에 있어야 할 곳에 사람을 둠(로딩 화면 동안, 첫 화면 그리기 전).
//   작업·점심·퇴근 초반: 같은 날 같은 때 저장이 있으면 저장 자리 그대로, 아니면 TBM 자리 둘레에서 각자 일하러·밥 먹으러·버스로 걸어감.
//   출근 전·밤: 모두 집(버스·자가용으로 맵 끝에서 들어옴). 생산·돈 숫자는 이 기기의 마지막 저장에서 이어짐(2단계에서 함께 씀).
// - 매 프레임: 1배면 시계가 세계 시계를 그대로 따라감. 뒤처지면(탭을 숨겼다 돌아옴 등) 12배로 따라잡고, 1분 넘게 걸릴 만큼 뒤처졌으면 다시 불러옴.
// - 4배·12배: 이 기기만 '미리 보기'(세계 시계는 그대로, 미리 본 것은 저장 안 함). 1배를 누르면 세계 시계로 돌아옴(앞서 있었으면 다시 불러옴).
//   모두에게 같은 배속은 함께 쓰는 저장소가 있어야 함(2단계).
// - 끄기: 주소 뒤 ?world=0. 자동 시험(Playwright 등 navigator.webdriver)은 기본 꺼짐 — 켜려면 ?world=1.
(function(){
'use strict';
const S=window.SIM;if(!S||!S.G)return;const G=S.G;
const Q=location.search;const ON=/[?&]world=1/.test(Q)||(!/[?&]world=0/.test(Q)&&!navigator.webdriver);
const EPOCH=Date.UTC(2026,11,9,15,0,0);// 2026-12-10 00:00 KST(UTC+9) = 1일차 06:05
const T0=S.DAY_T0||6*60+5;
// 구간 표 [시작 분, 끝 분, 1배 빠르기(게임 분/실제 초)] — 06:05부터 다음 날 06:05까지(1440 넘으면 다음 날)
function mkSeg(sched){const p=sched.map(g=>[g[1]<T0?g[1]+1440:g[1],g[2]]).sort((a,b)=>a[0]-b[0]);if(p[0][0]>T0)p.unshift([T0,p[p.length-1][1]]);
 return p.map((g,i)=>[g[0],i+1<p.length?p[i+1][0]:1440+T0,g[1]]).filter(g=>g[1]>g[0])}
function mkClock(SEG){const CUM=[0];SEG.forEach(g=>CUM.push(CUM[CUM.length-1]+(g[1]-g[0])/g[2]));const L=CUM[CUM.length-1];
 return {L,SEG,// 하루 실제 초
  at(r){let m=SEG[SEG.length-1][1];for(let i=0;i<SEG.length;i++){if(r<CUM[i+1]){m=SEG[i][0]+(r-CUM[i])*SEG[i][2];break}}return m},// 하루 시작에서 r초 뒤 → 분(T0~T0+1440)
  inv(m){for(let i=0;i<SEG.length;i++)if(m<SEG[i][1]||i===SEG.length-1)return CUM[i]+(m-SEG[i][0])/SEG[i][2];return 0}}}
const OLD=mkClock([[T0,6*60+50,.2],[6*60+50,12*60,.5],[12*60,13*60,.1],[13*60,16*60+50,.5],[16*60+50,1440+T0,60]]);// 옛 표(밤 1초=60분, 하루 1918.25초)
const NEW=mkClock(mkSeg(S.SCHED||[['밤',0,.5],['출근',T0,.2],['TBM',6*60+50,.5],['작업',7*60,.5],['점심',12*60,.1],['작업',13*60,.5],['퇴근',16*60,.5],['밤',16*60+50,.5]]));
// 바꾸는 순간: 이 시각(2026-12-11 00:00 KST) 뒤 처음 오는 옛 표 하루 시작(06:05). 올리는 날이 다르면 이 한 줄만 고치면 됨(올리는 때보다 앞이면 그 사이 저장이 하루 몇 일 뒤로 감 — 꼭 올리는 때 이후로)
const SWITCH_AT=Date.UTC(2026,11,10,3,10,0);/* 2026-12-10 12:10 KST 이후 첫 하루 시작부터 새 표(부장: 올린 시각 바로 뒤로 당김) */
const NSW=Math.ceil((SWITCH_AT-EPOCH)/1000/OLD.L),SW=EPOCH+NSW*OLD.L*1000,DAY_SW=NSW+1;// SW 순간 = DAY_SW일차 06:05
const ABS_SW=DAY_SW*1440+T0;
const L=NEW.L;// 새 하루 실제 초(3,495초 ≈ 58분)
function dt2(n,m){let day=n+1,t=m;if(t>=1440){t-=1440;day++}return {day,t}}
function worldAt(ms){if(ms<SW){const s=(ms-EPOCH)/1000;const n=Math.floor(s/OLD.L);return dt2(n,OLD.at(s-n*OLD.L))}
 const s=(ms-SW)/1000;const n=Math.floor(s/L);return dt2(NSW+n,NEW.at(s-n*L))}
const absOf=(day,t)=>day*1440+t;
// abs(일×1440+분) → EPOCH부터 실제 몇 초(뒤처짐 계산용)
function realOf(abs){const day=Math.floor(abs/1440),t=abs-day*1440;let n,m;if(t<T0){n=day-2;m=t+1440}else{n=day-1;m=t}
 if(abs<ABS_SW)return n*OLD.L+OLD.inv(m);return NSW*OLD.L+(n-NSW)*L+NEW.inv(m)}
// ---------- 세계 속도(광수 2026-12-10 '4배·12배는 다 같이') ----------
// 함께 쓰는 저장소(sharedsave.js, 주소 있을 때)에 '속도 구간' 한 줄 {at: 실제 시각(서버 시계 ms), abs: 그때 세계 시각(일×1440+분), sp: 1|4|12}.
// 세계 시각 = abs에서 (지금-at)×sp 실제 초만큼 1배 시간표로 나아간 시각. 구간이 없거나 저장소가 꺼져 있으면 예전 그대로(1배 세계 시계).
// 누가 1·4·12배를 누르면 새 구간을 올리고, 다른 기기는 열 때와 30초마다 번호만 물어 따라감(sharedsave.js — 매 프레임 통신 없음).
// 올리기 실패(주소 없음·인터넷 안 됨)면 예전처럼 이 기기만 미리 보기. 밤 건너뛰기는 늘 이 기기만 미리 보기.
const SEGK='factorySim.worldSeg';let clkOff=0;
const segOk=g=>!!g&&isFinite(g.at)&&isFinite(g.abs)&&g.abs>0&&[1,4,12].includes(g.sp);
let SEG=null;try{SEG=JSON.parse(localStorage.getItem(SEGK)||'null')}catch(e){}if(!segOk(SEG))SEG=null;
const shOn=()=>!!(window.SHARED&&SHARED.on);
const seg=()=>shOn()?SEG:null;
const curSp=()=>{const g=seg();return g?g.sp:1};
function worldAbsAt(ms){const g=seg();if(!g){const w=worldAt(ms);return absOf(w.day,w.t)}if(g.k==='skip'&&ms+clkOff<g.at)return g.abs-(g.at-(ms+clkOff))/1000*60;/* 밤 건너뛰기 구간: at(끝 = 06:05)까지 1초=60분으로 다가감 */const rs=realOf(g.abs)+(ms+clkOff-g.at)/1000*g.sp;const w=worldAt(EPOCH+rs*1000);return absOf(w.day,w.t)}
const worldAbs=()=>worldAbsAt(Date.now());
const worldNow=()=>{const a=worldAbs();const day=Math.floor(a/1440);return {day,t:a-day*1440}};
const localAbs=()=>absOf(G.day,G.t);
let mode='world';// world | catch | preview
const toast=(t,l,ms)=>{try{if(window.HUD&&HUD.toast)HUD.toast(t,l||'info',ms||3600)}catch(e){}};
const fmt=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
let reloading=false;
function reload(why){if(reloading)return;reloading=true;toast(why,'info',2500);setTimeout(()=>{try{location.reload()}catch(e){}},600)}
// ---------- 매 프레임(index.html 시계에서 부름): 이번 프레임에 시계를 몇 분 움직일지 ----------
let lastNow=0;
function rateAt(t){if(S.rateAt)return S.rateAt(t);for(const g of NEW.SEG){const m=t<T0?t+1440:t;if(m<g[1])return g[2]}return .5}
function adv(localAdv){if(!ON||reloading)return localAdv;const now=performance.now(),rdt=lastNow?Math.min(.5,(now-lastNow)/1000):0;lastNow=now;const wa=worldAbs(),la=localAbs(),diff=wa-la;
 if(mode==='preview'){if(diff>=0&&G.speed<=curSp()&&!G.skip){mode='world';if(G.speed!==curSp())S.setSpeed(curSp());return Math.max(0,diff)}return localAdv}
 if(mode==='catch'){localAdv=Math.max(localAdv,rateAt(G.t)*Math.max(12,curSp()*3)*rdt);/* 화면이 느린 기기도 실제 흐른 시간 기준 12배로 따라잡음 */if(diff<=localAdv){mode='world';S.setSpeed(curSp());toast('세계 시계를 따라잡았어요 — '+G.day+'일차 '+fmt(wa%1440),'ok',2200);return Math.max(0,diff)}return localAdv}
 if(G.speed>curSp()){mode='preview';return localAdv}// 버튼 말고 다른 곳에서 배속을 올린 경우도 미리 보기로
 if(diff<=0)return 0;
 const gap=realOf(wa)-realOf(la);// 실제 몇 초만큼 뒤처졌나
 if(gap>1.5*curSp()){if(gap/(Math.max(12,curSp()*3)-curSp())>60){try{window.SAVE&&SAVE.save()}catch(e){}reload('세계 시계보다 많이 늦어서 지금 시각으로 다시 불러와요');return 0}
  mode='catch';S.setSpeed(12);toast('세계 시계를 따라잡는 중(12배)…','info',2200);return localAdv}
 return diff}
// ---------- 배속 버튼 ----------
function setSeg(g,quiet){if(!segOk(g))return;const k=g.k==='skip'?'skip':'';if(SEG&&SEG.at===g.at&&SEG.sp===g.sp&&SEG.abs===g.abs&&(SEG.k||'')===k)return;const was=curSp();SEG={at:g.at,abs:g.abs,sp:g.sp,k};try{localStorage.setItem(SEGK,JSON.stringify(SEG))}catch(e){}
 if(!shOn())return;if(mode==='world'||mode==='catch'&&g.sp>=G.speed){if(!G.skip)S.setSpeed(g.sp)}else if(mode==='preview'&&G.speed<=g.sp&&localAbs()<=worldAbs())mode='world';
 if(k==='skip'&&!quiet&&!G.skip&&!G.ev&&!G.fire&&localAbs()<g.abs-1&&(S.nightAt?S.nightAt(G.t):S.PH()==='밤')){G.skip=true;mode='world';toast('다른 기기에서 밤 건너뛰기 — 모든 기기 같이 06:05 출근까지 빨리 감아요','info',3200);return}/* 다른 기기가 누른 밤 건너뛰기: 이 기기도 같은 모습(사람·차 멈춤, 1초=60분)으로 06:05까지 */
 if(!quiet&&g.sp!==was)toast((g.sp>1?g.sp+'배':'1배')+' — 다른 기기에서 바꿔서 모두 같이 '+(g.sp>1?g.sp+'배로 흘러요':'1배로 돌아왔어요'),'info',3000)}
function onSpeed(s){if(!ON){S.setSpeed(s);return}
 if(shOn()&&window.SHARED.postSpeed&&[1,4,12].includes(s)){// 세계 속도: 모든 기기 함께
  const ahead=mode==='preview'&&localAbs()>worldAbs()+1;const prev=SEG;const g={at:Date.now()+clkOff,abs:worldAbs(),sp:s};
  setSeg(g,true);if(mode!=='catch'){mode='world';S.setSpeed(s)}/* 따라잡는 중이면 다 따라잡은 뒤 이 속도로 */toast((s>1?s+'배 — 모든 기기가 같이 빨라져요':'1배 — 모든 기기가 같이 1배')+(ahead?' (미리 본 것은 지우고 세계 시각으로)':''),'info',3000);
  if(ahead){reload('세계 시계로 돌아가요(미리 본 것은 지우고 지금 시각으로)')}
  SHARED.postSpeed(g).then(ok=>{if(ok||reloading)return;// 못 올림 → 예전처럼 이 기기만
   SEG=prev;try{prev?localStorage.setItem(SEGK,JSON.stringify(prev)):localStorage.removeItem(SEGK)}catch(e){}
   if(s>curSp()){mode='preview';toast('인터넷이 안 돼서 '+s+'배는 이 기기만 미리 보기예요(1배를 누르면 세계 시각으로)','warn',4200)}
   else if(s<curSp()){S.setSpeed(curSp());toast('인터넷이 안 돼서 다른 기기 속도('+curSp()+'배)를 못 바꿨어요','warn',3600)}});
  return}
 if(s>1){if(mode==='world'){try{window.SAVE&&SAVE.save()}catch(e){}mode='preview';toast(s+'배는 이 기기만 미리 보기예요(세계 시계는 그대로, 미리 본 건 저장 안 함). 1배를 누르면 모두 같은 시각으로 돌아와요.','info',5200)}S.setSpeed(s);return}
 if(mode==='catch'){toast('세계 시계를 따라잡는 중이에요 — 다 따라잡으면 저절로 1배','info',2600);return}
 S.setSpeed(1);if(mode==='preview'){if(localAbs()>worldAbs()+1){reload('세계 시계로 돌아가요(미리 본 것은 지우고 지금 시각으로)');return}mode='world'}}
// 밤 건너뛰기 버튼(index.html #nskip): 4·12배와 같은 '이 기기만 미리 보기' — 시작 때 한 번 저장, 세계 시각보다 앞선 동안 저장 안 함, 1배를 누르거나 세계 시각이 따라오면 세계 시각으로
// 밤 건너뛰기(광수 2026-12-10 '모든 기기 같이'): 저장소가 있으면 속도 칸에 {k:'skip', at: 06:05에 닿는 실제 시각, abs: 다음 06:05, sp:1}을 올림 → 모든 기기가 06:05까지 1초=60분으로 감고 그 뒤 1배.
// 그 뒤 4·12배를 눌러도 세계 시각이 이미 아침이라 아침에서 이어짐(전엔 이 기기만 미리 보기라 4배를 누르면 세계 시각인 저녁으로 돌아갔음). 못 올리면 예전처럼 이 기기만 미리 보기.
function onSkip(){if(!ON)return false;
 if(shOn()&&window.SHARED.postSpeed&&mode!=='catch'){const wa=worldAbs();const day=Math.floor(wa/1440),t=wa-day*1440;const tgt=(t<T0?day:day+1)*1440+T0;
  if(tgt>wa){const prev=SEG,pm=mode;const g={k:'skip',at:Date.now()+clkOff+(tgt-wa)/60*1000,abs:tgt,sp:1};setSeg(g,true);mode='world';if(G.speed!==1)S.setSpeed(1);
   toast('밤 건너뛰기 — 모든 기기 같이 06:05 출근까지 빨리 감아요','info',3200);
   SHARED.postSpeed(g).then(ok=>{if(ok||reloading)return;SEG=prev;try{prev?localStorage.setItem(SEGK,JSON.stringify(prev)):localStorage.removeItem(SEGK)}catch(e){}mode='preview';toast('인터넷이 안 돼서 밤 건너뛰기는 이 기기만 미리 보기예요(1배를 누르거나 세계 시각이 따라오면 모두 같은 시각으로)','warn',4200)});
   return true}}
if(mode==='world'){try{window.SAVE&&SAVE.save()}catch(e){}}if(mode!=='catch'){mode='preview';toast('밤 건너뛰기는 이 기기만 미리 보기예요(세계 시계는 그대로, 미리 본 건 저장 안 함). 1배를 누르거나 세계 시각이 따라오면 모두 같은 시각으로 돌아와요.','info',5200)}return false}
function hookButtons(){document.querySelectorAll('[data-s]').forEach(b=>{b.onclick=()=>onSpeed(+b.dataset.s)})}
hookButtons();
// ---------- 처음 열 때: 시각 맞추고 사람 자리 ----------
function place(saved){const w0=worldNow();const sv=saved&&saved.core&&saved.core.G;
 const svPh=sv?phOf(sv.t):null;const sameDay=!!sv&&sv.day===w0.day;
 G.day=w0.day;G.t=w0.t;G.lastPh=S.PH();try{S.setSpeed(curSp())}catch(e){}
 if(!sameDay){G.closedToday=false;G.dayAcc=false}
 const ph=S.PH();const keep=sameDay&&(svPh==='작업'||svPh==='점심')&&(ph==='작업'||ph==='점심');
 if(keep)return {ph,keep};
 const tp=S.tbmP||{x:-8,z:14};const n=S.W.length;
 S.W.forEach((w,i)=>{try{if(w.brain&&w.brain.return)w.brain.return()}catch(e){}try{if(w.override&&w.override.return)w.override.return()}catch(e){}
  w.brain=null;w.override=null;w.exempt=false;w.path=[];w.v=0;if(w.carry)try{S.dropItem(w,w.root.position.clone())}catch(e){}w.carry=null;
  const here=!w.dead&&!(w.absent>0)&&!G.closedToday&&(ph==='작업'||ph==='점심'||ph==='퇴근'&&G.t<16*60+25);
  w.root.visible=here;w.state=here?(ph==='점심'?'lunch':'work'):'home';
  if(here){const a=i/Math.max(13,n-1)*Math.PI*1.7+Math.PI*.65;w.root.position.set(tp.x+Math.cos(a)*2.8,.15,tp.z+Math.sin(a)*2.8);w.root.rotation.set(0,Math.atan2(tp.x-w.root.position.x,tp.z-w.root.position.z),0);w._yT=null;try{S.play(w,'Idle')}catch(e){}}});
 if(ph==='밤'||ph==='출근'||ph==='TBM')(S.OFF||[]).forEach(o=>{if(o.root.visible&&o.state!=='home'&&!o.fixed){o.root.visible=false;o.state='home'}});
 return {ph,keep}}
function phOf(t){return S.phAt?S.phAt(t):t<T0?'밤':t<6*60+50?'출근':t<7*60?'TBM':t<12*60?'작업':t<13*60?'점심':t<16*60?'작업':t<16*60+50?'퇴근':'밤'}
if(ON){const orig=window.SAVE_PRESTART;window.SAVE_PRESTART=function(){if(orig)orig.apply(this,arguments);let r=null;try{r=place(window.SAVE&&SAVE.load())}catch(e){console.warn('world',e)}
 hookButtons();setTimeout(()=>toast('모두 같은 시계 — '+G.day+'일차 '+fmt(G.t)+(r&&!r.keep&&(r.ph==='작업'||r.ph==='점심')?' (사람들은 TBM 자리에서 각자 자리로)':''),'info',3800),1500)}}
window.WORLD={on:ON,get shared(){return ON&&shOn()},skipAdv:a=>{if(!ON||!seg()||mode==='preview')return a;const d=worldAbs()-localAbs();return d>a?Math.min(d,a+120):a}/* 밤 건너뛰는 중: 세계 시각이 앞서 있으면 한 프레임에 최대 2시간 더 */,adv,worldAt,worldNow,setSeg,get seg(){return seg()},get speed(){return curSp()},setOff:o=>{if(isFinite(o)&&Math.abs(o)<36e5)clkOff=o},get clkOff(){return clkOff},realOf,absOf,get mode(){return mode},noSave:()=>ON&&mode==='preview'&&localAbs()>worldAbs(),dayLen:L,EPOCH,SWITCH:SW,DAY_SW,onSpeed,onSkip};
})();
