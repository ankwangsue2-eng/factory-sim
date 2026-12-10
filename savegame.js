// 저장·이어하기 (savegame.js) — life.js 다음에 불러옴.
// 저장: 시계·날짜·기록·사람(이름·성격·욕구·위치)·작은 생산 상태. 차량·기계 진행은 처음 상태로 다시 시작.
// 다른 파일에서 자기 데이터 저장하기:
//   SAVE.register('내키', ()=>저장할값(JSON 가능), 값=>{복원})
//   - 복원 함수는 모든 모듈 준비가 끝난 뒤 한 번 불림(그 뒤에 register하면 저장값이 있을 때 바로 불림)
//   - SAVE.data('내키') 로 저장값만 미리 꺼내 볼 수도 있음
// SAVE.save() 지금 저장 · SAVE.load() 저장값 읽기(적용 안 함) · SAVE.wipe() 저장 지우고 처음부터
(function(){
const S=window.SIM;
const KEY='factorySim.save';const SCHEMA=1;
const $=id=>document.getElementById(id);
const LS={get(){try{return window.localStorage.getItem(KEY)}catch(e){return null}},
 set(v){try{window.localStorage.setItem(KEY,v);return true}catch(e){return false}},
 del(){try{window.localStorage.removeItem(KEY)}catch(e){}}};

const REG={};          // key -> {get,set,applied}
let PEND={};           // 저장된 모듈 데이터(아직 적용 안 된 것 포함)
let SAVED=null;        // 읽어 온 저장 전체
let coreDone=false,modsReady=false,wiping=false,lastAutoDay=-1;

function readSave(){const raw=LS.get();if(!raw)return null;try{const d=JSON.parse(raw);if(!d||d.v!==SCHEMA||!d.core||typeof d.core.G!=='object')return null;return d}catch(e){return null}}

// ================= 모으기 =================
const GSKIP=new Set(['dt','ev','stop','fire','lastPh','simT','_m','_s']);
function r2(x){return Math.round(x*100)/100}
function grabG(){const o={};for(const k in S.G){if(GSKIP.has(k))continue;const v=S.G[k];const t=typeof v;if(t==='number'&&isFinite(v))o[k]=v;else if(t==='boolean'||t==='string')o[k]=v}return o}
function grabLog(){const out=[];const lg=$('lg');if(!lg)return out;const lis=lg.children;for(let i=0;i<lis.length&&out.length<200;i++){const li=lis[i];const tm=li.querySelector('time');const tt=tm?tm.textContent:'';out.push([tt,li.textContent.slice(tt.length),li.className||''])}return out}
function grabPerson(w){const p=w._hid&&w._hid.back?w._hid.back:w.root.position;const o={n:w.name||'',r:w.role||'',x:r2(p.x),y:r2(p.y),z:r2(p.z),ry:r2(w.root.rotation.y),vis:w.root.visible&&w.root.parent===S.scene?1:0,st:w.state||''};
 if(w.idx!=null)o.i=w.idx;if(w.tpl)o.tpl=w.tpl;if(w.colors)o.col=w.colors;
 ['vio','spd','lane','absent','vioCount','_inj'].forEach(k=>{if(typeof w[k]==='number')o[k]=r2(w[k])});
 if(w.dead)o.dead=1;if(w.noted2)o.noted2=1;
 const B=w._bh;if(B){o.ty=B.type;if(B.need){o.need={};for(const k in B.need)o.need[k]=r2(B.need[k])}}
 return o}
function grabCore(){const c={G:grabG(),log:grabLog(),W:S.W.map(grabPerson),OFF:(S.OFF||[]).map(grabPerson)};
 try{c.raw=(S.rawStore||[]).map(s=>s.pal&&typeof s.pal.raw==='number'?s.pal.raw:null)}catch(e){}
 return c}

function save(why){if(wiping||!coreDone)return false;if(window.SHARED&&SHARED.block&&SHARED.block())return false;/* 함께 쓰는 저장을 받아 다시 불러오는 중(sharedsave.js) — 지금 화면이 받은 저장을 덮어쓰지 않게 */if(window.WORLD&&WORLD.noSave())return false;/* 4·12배 미리 보기로 세계 시계보다 앞선 상태는 저장 안 함(worldclock.js) */try{
 const mods={};for(const k in PEND)mods[k]=PEND[k];            // 이번에 안 불러온 모듈 데이터도 보존
 for(const k in REG){const R=REG[k];if(!R.applied&&PEND[k]!==undefined)continue;try{const v=R.get();if(v!==undefined)mods[k]=v}catch(e){console.warn('SAVE get',k,e)}}
 const d={v:SCHEMA,at:Date.now(),why:why||'',core:grabCore(),mods};
 let txt=JSON.stringify(d);
 if(txt.length>3500000){d.core.log=d.core.log.slice(0,40);txt=JSON.stringify(d)}
 if(!LS.set(txt)){d.core.log=d.core.log.slice(0,30);txt=JSON.stringify(d);if(!LS.set(txt))return false}
 SAVED=d;try{window.SHARED&&SHARED.onSave&&SHARED.onSave(why||'',txt)}catch(e){}/* 하루 마감·저장 버튼이면 함께 쓰는 저장소에도 올림(sharedsave.js) */return true}catch(e){console.warn('SAVE',e);return false}}

// ================= 되살리기(시작 직전, 사람 뇌가 돌기 전) =================
function findP(list,s,k){return list.find(w=>w.name===s.n&&w.role===s.r)||(list[k]&&list[k].role===s.r?list[k]:null)}
function restoreCore(d){const c=d.core,G=S.G;
 for(const k in c.G){if(GSKIP.has(k)||k==='speed')continue;const cur=G[k];if(cur===undefined||typeof cur===typeof c.G[k])G[k]=c.G[k]}
 G.ev=null;G.stop=false;G.fire=false;G.lastPh=S.PH();
 if(typeof c.G.speed==='number'&&[1,4,12].includes(c.G.speed))try{S.setSpeed(c.G.speed)}catch(e){}
 // 기록
 const lg=$('lg');if(lg&&Array.isArray(c.log)){lg.textContent='';c.log.forEach(([tt,tx,cl])=>{const li=document.createElement('li');if(cl)li.className=cl;const tm=document.createElement('time');tm.textContent=tt;li.append(tm,document.createTextNode(tx));lg.append(li)})}
 // 생산 상태(값싼 것만)
 if(Array.isArray(c.raw))c.raw.forEach((n,i)=>{const s=S.rawStore&&S.rawStore[i];if(s&&s.pal&&typeof n==='number'&&typeof S.setRaw==='function')try{S.setRaw(s.pal,n)}catch(e){}});
 // 작업자
 const ph=S.PH();const day=ph!=='밤';
 (c.W||[]).forEach((s,k)=>{const w=findP(S.W,s,k);if(!w)return;
  ['vio','spd','lane','absent','vioCount','_inj'].forEach(f=>{if(typeof s[f]==='number')w[f]=s[f]});w.dead=!!s.dead;if(s.noted2)w.noted2=1;
  try{if(w.brain&&w.brain.return)w.brain.return()}catch(e){}try{if(w.override&&w.override.return)w.override.return()}catch(e){}
  w.brain=null;w.override=null;w.carry=null;w.exempt=false;w.path=[];w.v=0;
  let vis=false;
  if(day&&!w.dead&&!(w.absent>0)&&!G.closedToday){
   if(ph==='출근'||ph==='TBM'||ph==='퇴근')vis=!!s.vis;   // 출근 전·퇴근 후는 집에서 버스로 다시
   else vis=true}                                           // 작업·점심: 그 자리에서 이어서
  w.root.visible=vis;w.state=vis?(s.st&&s.st!=='home'?s.st:'work'):'home';
  if(vis){let y=s.y;if(!(y>=0&&y<6))y=.15;w.root.position.set(s.x,y,s.z);w.root.rotation.y=s.ry||0;w._yT=null;try{S.play(w,'Idle')}catch(e){}}});
 // 사무직: 위치는 사무 뇌가 알아서(안 보이면 차에서 내려 들어옴)
 (c.OFF||[]).forEach((s,k)=>{const w=findP(S.OFF||[],s,k);if(!w)return;['absent','vioCount'].forEach(f=>{if(typeof s[f]==='number')w[f]=s[f]});w.dead=!!s.dead;if(w.root.visible&&!s.vis){w.root.visible=false;w.state='home'}});
 coreDone=true}

// 성격·욕구(모듈 준비 뒤) — 연애·마음 상태는 life.js가 직접 SAVE.register('life')
function restorePeopleExtra(d){const c=d.core;const BH=S.BH;
 const ap=(list,arr)=>(arr||[]).forEach((s,k)=>{const w=findP(list,s,k);if(!w||!w._bh)return;const B=w._bh;
  if(s.ty&&BH&&BH.TYPES&&BH.TYPES[s.ty]&&B.type!==s.ty){B.type=s.ty;B.P=BH.TYPES[s.ty]}
  if(s.need&&B.need)for(const n in s.need)if(n in B.need&&typeof s.need[n]==='number')B.need[n]=s.need[n];
  B.lastT=S.G.t});
 ap(S.W,c.W);ap(S.OFF||[],c.OFF)}

// ================= 등록 =================
function apply(k){const R=REG[k];if(!R||R.applied)return;R.applied=true;if(SAVED&&PEND[k]!==undefined){try{R.set(PEND[k])}catch(e){console.warn('SAVE set',k,e)}}delete PEND[k]}
function register(k,get,set){if(!k||typeof get!=='function'||typeof set!=='function')return;REG[k]={get,set,applied:false};if(modsReady)setTimeout(()=>apply(k),0)}

// ================= 화면(버튼·알림·확인창) =================
function css(){const st=document.createElement('style');st.textContent=
 '.svbtn{font-weight:700}.svbtn.ok{background:#2e7d32;border-color:#2e7d32}'+
 '.svnew{min-height:40px;font-size:11.5px;padding:0 7px;opacity:.85;background:transparent;border-color:#ffffff33}'+
 '.svtoast{position:fixed;left:50%;top:116px;transform:translateX(-50%);background:#0d1116ee;color:#eef1f4;border:1px solid #f2c23088;border-radius:8px;padding:7px 12px;font-size:13px;z-index:6;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center}'+
 '.svtoast.on{opacity:1}'+
 '.svmask{position:fixed;inset:0;background:#0009;display:grid;place-items:center;z-index:7}'+
 '.svbox{background:#1f252c;border:1px solid #ffffff33;border-radius:12px;padding:16px;width:min(300px,86vw);text-align:center;font-size:14px}'+
 '.svbox p{margin:0 0 14px}.svbox div{display:flex;gap:8px;justify-content:center}.svbox button{flex:1}.svbox .red{margin-left:0}';document.head.appendChild(st)}
let toastT=0;function toast(t,ms){if(window.HUD&&HUD.toast)return HUD.toast(t,/못했/.test(t)?'danger':'ok',ms);let el=$('svToast');if(!el){el=document.createElement('div');el.id='svToast';el.className='svtoast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),ms||2600)}
function ask(msg,yes,onYes){if(window.HUD&&HUD.confirm)return HUD.confirm(msg,yes,onYes);const m=document.createElement('div');m.className='svmask';m.innerHTML='<div class="svbox" role="dialog" aria-modal="true"><p></p><div><button class="no">취소</button><button class="red yes"></button></div></div>';m.querySelector('p').textContent=msg;m.querySelector('.yes').textContent=yes;
 const close=()=>m.remove();m.querySelector('.no').onclick=close;m.onclick=e=>{if(e.target===m)close()};m.querySelector('.yes').onclick=()=>{close();onYes()};document.body.appendChild(m);m.querySelector('.no').focus()}
function ui(){if(window.HUD&&HUD.action){if(ui.done)return;ui.done=1;// HUD 메뉴(≡)에 넣음
 HUD.action('save',{label:'저장',icon:'💾',order:10,onClick:()=>{const ok=save('button');toast(ok?'저장했어요 — 다음에 열면 여기서 이어서':'저장하지 못했어요(브라우저 저장공간 막힘)')}});
 HUD.action('new',{label:'처음부터',icon:'↺',order:20,onClick:()=>ask('저장한 것을 지우고 1일차 처음부터 다시 시작할까요?','처음부터',wipe)});return}
 const bs=document.querySelector('.hud .btns');if(!bs||$('svSave'))return;css();
 const b=document.createElement('button');b.id='svSave';b.className='svbtn';b.textContent='저장';
 b.onclick=()=>{const ok=save('button');toast(ok?'저장했어요 — 다음에 열면 여기서 이어서':'저장하지 못했어요(브라우저 저장공간 막힘)');if(ok){b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),900)}};
 const n=document.createElement('button');n.id='svNew';n.className='svnew';n.textContent='처음부터';
 n.onclick=()=>ask('저장한 것을 지우고 1일차 처음부터 다시 시작할까요?','처음부터',wipe);
 const acc=$('acc');bs.insertBefore(b,acc||null);bs.insertBefore(n,acc||null)}

function wipe(){wiping=true;try{window.SHARED&&SHARED.onWipe&&SHARED.onWipe()}catch(e){}LS.del();SAVED=null;PEND={};try{location.reload()}catch(e){}}

// ================= 시작 흐름 =================
function hasScript(n){return !!document.querySelector('script[src$="'+n+'"]')}
function modsOk(){if(!S)return true;
 if(hasScript('behavior.js')&&!(S.BH&&S.W[0]&&S.W[0]._bh))return false;
 if(hasScript('life.js')&&!window.__life)return false;
 if(hasScript('site.js')&&!S.SITE)return false;
 if(hasScript('ppe.js')&&!(window.PPE&&window.PPE.debug))return false;
 return true}
function startMods(){let n=0;const iv=setInterval(()=>{n++;if(!modsOk()&&n<60)return;clearInterval(iv);
 if(SAVED)try{restorePeopleExtra(SAVED)}catch(e){console.warn('SAVE people',e)}
 modsReady=true;for(const k in REG)apply(k);
 if(SAVED)toast('저장한 시점부터 이어서 — '+S.G.day+'일차 '+String(Math.floor(S.G.t/60)%24).padStart(2,'0')+':'+String(Math.floor(S.G.t%60)).padStart(2,'0'),3200)},250)}
function preStart(){if(coreDone)return;ui();SAVED=readSave();
 if(SAVED){PEND=Object.assign({},SAVED.mods||{});try{restoreCore(SAVED)}catch(e){console.warn('SAVE restore',e);SAVED=null;PEND={};coreDone=true}}
 else{if(LS.get())console.warn('SAVE: 버전이 다른 저장은 무시함');coreDone=true}
 lastAutoDay=S.PH()==='밤'&&S.G.t>16*60?S.G.day:-1;startMods()}
window.SAVE_PRESTART=preStart;
// index.html 고리가 없을 때 대비: 로딩 화면이 사라지면 시작
if(S){const iv=setInterval(()=>{if(coreDone){clearInterval(iv);return}if(!$('load')&&S.W&&S.W.length>=13){clearInterval(iv);preStart()}},50)}

// 자동 저장: 하루 마감(밤) · 화면 숨김 · 페이지 닫힘
setInterval(()=>{if(!coreDone||!S)return;const G=S.G;if(S.PH()==='밤'&&G.t>16*60&&lastAutoDay!==G.day&&!G.ev){lastAutoDay=G.day;save('dayEnd')}},1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save('hidden')});
window.addEventListener('pagehide',()=>save('pagehide'));

window.SAVE={get ready(){return coreDone},register,save:()=>save('api'),load:()=>readSave(),wipe,data:k=>SAVED&&SAVED.mods?SAVED.mods[k]:undefined,schema:SCHEMA,key:KEY,toast};
})();
