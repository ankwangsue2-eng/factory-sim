// 함께 쓰는 저장소(sharedsave.js) — 하나의 세계 2단계(docs/shared_world.md), 2026-12-10 광수 승인.
// 생산·돈·사람 상태를 기기끼리 같게: 광수 구글 계정의 Apps Script 웹 앱(tools/apps_script/Code.gs)에 저장 파일 하나를 두고 같이 씀.
// - 주소: shared_config.js 의 window.SHARED_URL 한 줄. 비어 있으면 이 파일은 아무것도 안 함(지금처럼 기기 저장만, 오류 0).
// - 열 때: 받아 온 저장의 번호(ver)가 이 기기가 마지막으로 맞춘 번호보다 크면 그 저장을 이 기기 저장으로 쓰고 이어감.
//   (로딩 화면 동안 받아 오면 그대로 시작, 시작한 뒤에 도착하면 저장해 두고 한 번 다시 불러옴)
// - 올리기: 하루 마감 자동 저장(밤 16:00 뒤)과 '저장' 버튼 때만. 매 프레임·자주 통신하지 않음.
//   서버는 번호가 맞을 때만 받고(아니면 conflict), 하루 마감은 그날 처음 올린 기기 하나만(잠금 칸 lockDay/lockBy, 나머지는 locked).
//   올리기에 졌으면(다른 기기가 먼저) 그 기기 저장(번호 높은 것)을 받아 다시 불러옴 → 모든 기기가 같은 숫자.
// - 4·12배·밤 건너뛰기 미리 보기 중이거나 세계 시계를 끈 기기(?world=0)는 올리지도 받지도 않음.
// - 탭을 5분 넘게 숨겼다 돌아오면 번호만 물어보고(작은 요청) 새것이 있으면 받아서 다시 불러옴.
// - '처음부터'를 누르면 함께 쓰는 저장도 비움(다른 기기도 다음에 열 때 처음부터).
// - 쓰기 문구: 서버(Code.gs WRITE_KEY)에 넣었으면 처음 올릴 때 한 번 물어보고 이 기기에 보관(주소에는 안 넣음).
(function(){
'use strict';
const S=window.SIM;
const KEY='factorySim.save',BASE='factorySim.sharedVer',DEVK='factorySim.deviceId',WKEY='factorySim.sharedKey',RLD='factorySim.sharedReload';
let URL=String(window.SHARED_URL||'').trim();
{const m=/[?&]sharedurl=([^&]+)/.exec(location.search);if(m&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname))URL=m[1]==='off'?'':decodeURIComponent(m[1])}// 시험용(내 컴퓨터에서만)
const W=()=>window.WORLD;
const on=()=>!!URL&&!!S&&!(W()&&W().on===false);
if(!URL||!S){window.SHARED={on:false};return}
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}}};
const dev=ls.get(DEVK)||(()=>{const d=(/iPhone|Android|Mobile/.test(navigator.userAgent)?'폰-':'PC-')+Math.random().toString(36).slice(2,8);ls.set(DEVK,d);return d})();
const baseVer=()=>+(ls.get(BASE)||0);
const toast=(t,l,ms)=>{try{if(window.HUD&&HUD.toast)HUD.toast(t,l||'info',ms||3000);else if(window.SAVE&&SAVE.toast)SAVE.toast(t,ms)}catch(e){}};
let wk=ls.get(WKEY)||'';let asked=false;
const st={started:false,block:false,busy:false,last:null,err:null,up:0,down:0,hiddenAt:0};

// ---------- 압축(되면 gzip+base64, 안 되면 글자 그대로) ----------
const CAN_GZ=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
async function gz(txt){const s=new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'));const b=new Uint8Array(await new Response(s).arrayBuffer());let bin='';for(let i=0;i<b.length;i+=0x8000)bin+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(bin)}
async function ungz(b64){const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));return await new Response(s).text()}
async function pack(txt){if(CAN_GZ){try{return {enc:'gz64',data:await gz(txt)}}catch(e){}}return {enc:'json',data:txt}}
async function unpack(r){if(!r||typeof r.data!=='string')return null;if(r.data==='')return '';if(r.enc==='gz64'){if(!CAN_GZ)return null;return await ungz(r.data)}return r.data}

// ---------- 통신(GET 읽기 / POST 쓰기 — text/plain이라 미리 묻기 요청 없음) ----------
async function get(meta){const t0=Date.now();const r=await fetch(URL+(URL.includes('?')?'&':'?')+(meta?'meta=1&':'')+'_='+Date.now(),{cache:'no-store',redirect:'follow'});if(!r.ok)throw new Error('GET '+r.status);const j=await r.json();try{clock(j,t0,Date.now());seg(j)}catch(e){}return j}
async function post(body,keep){const r=await fetch(URL,{method:'POST',body:JSON.stringify(body),redirect:'follow',keepalive:!!keep,headers:{'Content-Type':'text/plain;charset=utf-8'}});if(!r.ok)throw new Error('POST '+r.status);return await r.json()}

// ---------- 세계 속도 칸(worldclock.js setSeg) · 서버 시계 차이 ----------
let offSet=false;
function clock(j,t0,t1){if(!j||!isFinite(j.now)||!W()||!W().setOff)return;const o=j.now-(t0+t1)/2;if(!offSet||Math.abs(o-W().clkOff)>3000){W().setOff(o);offSet=true}}
function seg(j){if(j&&j.ok&&j.spVer>0&&W()&&W().setSeg)W().setSeg({at:+j.spAt,abs:+j.spAbs,sp:+j.spX,k:j.spK||''})}
async function postSpeed(g){if(!on())return false;try{const r=await post({op:'speed',at:g.at,abs:g.abs,sp:g.sp,k:g.k||'',by:dev,key:wk||undefined});if(r&&r.ok){seg(r);return true}
 if(r&&r.err==='badkey'&&!asked){asked=true;const k=window.prompt('함께 쓰는 저장소 쓰기 문구를 넣어 주세요(처음 한 번만)');if(k){wk=k.trim();ls.set(WKEY,wk);return postSpeed(g)}}return false}catch(e){st.err=String(e);return false}}
// 속도 칸만 확인(작은 요청 ?meta=1, 화면 보일 때만, 매 프레임 통신 없음): 1배일 땐 30초마다, 4·12배일 땐 10초마다
// (빠를 때 늦게 알면 다른 기기가 1배로 바꾼 뒤에도 몇십 초 더 빨리 가서 세계 시각보다 앞서고, 그만큼 시계가 잠깐 멈춰 기다림)
let lastPoll=Date.now();setInterval(()=>{if(!on()||st.block||document.visibilityState!=='visible')return;const sp=W()&&W().speed||1;const nt=S.nightAt?S.nightAt(S.G.t):S.PH()==='밤';if(Date.now()-lastPoll<(sp>1||nt?10000:30000))return;/* 밤에도 10초(밤 건너뛰기를 빨리 알게) */lastPoll=Date.now();get(true).catch(()=>{})},2000);
// ---------- 받은 저장을 이 기기 저장으로 ----------
function validSave(txt){try{const d=JSON.parse(txt);return d&&d.core&&typeof d.core.G==='object'}catch(e){return false}}
async function adopt(r,why){const txt=await unpack(r);if(txt===null)return false;
 if(txt===''){ls.del(KEY)}else{if(!validSave(txt))return false;if(!ls.set(KEY,txt))return false}
 ls.set(BASE,String(r.ver));st.down++;
 if(st.started||(window.SAVE&&SAVE.ready)){// 이미 시작했으면(저장을 이미 되살렸으면): 지금 화면 상태가 이 저장을 덮어쓰지 않게 막고 다시 불러옴(같은 번호로 두 번 다시 불러오지 않음)
  if(ss.get(RLD)===String(r.ver))return true;ss.set(RLD,String(r.ver));st.block=true;
  toast(why||'다른 기기의 최신 저장(번호 '+r.ver+')을 받아 와서 다시 불러와요','info',2500);setTimeout(()=>{try{location.reload()}catch(e){}},700)}
 return true}

// ---------- 열 때 ----------
const first=(async()=>{if(!on())return null;try{const r=await get(false);st.last=r;if(r&&r.ok&&r.ver>baseVer()){await adopt(r,null);return 'adopt'}return 'keep'}catch(e){st.err=String(e);return 'offline'}})();
// savegame.js(→ worldclock.js) 시작 고리를 감쌈: 시작 표시만 하고 그대로 부름. 받기가 늦게 끝나 새 저장이면 adopt()가 다시 불러옴
{const orig=window.SAVE_PRESTART;window.SAVE_PRESTART=function(){st.started=true;if(orig)return orig.apply(this,arguments)}}
first.then(r=>{if(r==='adopt'&&!st.block)setTimeout(()=>toast('다른 기기와 같은 공장으로 이어서 — 저장 번호 '+baseVer(),'ok',3000),2500)});

// ---------- 올리기(savegame.js가 저장 뒤 부름) ----------
function canUp(){const w=W();if(!on()||st.block)return false;if(w&&w.mode==='preview')return false;/* 4·12배·밤 건너뛰기 미리 보기는 안 올림 */if(w&&w.noSave&&w.noSave())return false;return true}
let pend=null;
async function upload(txt,why,tries){if(!canUp())return;if(st.busy){if(!tries)pend={txt,why};return}/* 올리는 중이면 마지막 것만 기억했다가 끝나고 올림 */st.busy=true;try{
 await first;if(st.block)return;
 const G=S.G;const p=await pack(txt);
 const r=await post({op:'put',ver:baseVer(),day:G.day,t:Math.round(G.t),by:dev,dayEnd:why==='dayEnd',enc:p.enc,data:p.data,key:wk||undefined});
 if(r&&r.ok){ls.set(BASE,String(r.ver));st.up++;if(why==='button')toast('함께 쓰는 저장소에도 올렸어요(번호 '+r.ver+') — 다른 기기도 이 상태로','ok',2600);return}
 const err=r&&r.err;st.err=err;
 if(err==='badkey'){if(!asked){asked=true;const k=window.prompt('함께 쓰는 저장소 쓰기 문구를 넣어 주세요(처음 한 번만)');if(k){wk=k.trim();ls.set(WKEY,wk);st.busy=false;return upload(txt,why,(tries||0)+1)}}toast('쓰기 문구가 맞지 않아 이 기기에만 저장했어요','warn',3000);return}
 if(err==='conflict'||err==='locked'||err==='old'){// 다른 기기가 먼저 올림 → 번호 높은 그 저장으로 맞춤
  const g=await get(false);if(g&&g.ok&&g.ver>baseVer()){await adopt(g,'다른 기기('+(g.by||'?')+')가 먼저 올린 '+g.day+'일차 저장으로 맞춰요');return}
  if(g&&g.ok&&err==='conflict'&&g.ver<baseVer()){ls.set(BASE,String(g.ver));if((tries||0)<1){st.busy=false;return upload(txt,why,1)}}// 서버가 비워졌거나 옮겨짐: 그 번호로 한 번 다시
  return}
 if(err==='busy'&&(tries||0)<2){st.busy=false;setTimeout(()=>upload(txt,why,(tries||0)+1),3000);return}
 }catch(e){st.err=String(e);if(why==='button')toast('인터넷이 안 돼서 이 기기에만 저장했어요','warn',2600)}finally{st.busy=false;if(pend&&!st.block){const q=pend;pend=null;setTimeout(()=>upload(q.txt,q.why,0),0)}}}
function onSave(why,txt){if(why!=='dayEnd'&&why!=='button')return;if(!txt||!canUp())return;upload(txt,why,0)}
function onWipe(){if(!on())return;st.block=true;try{post({op:'reset',ver:baseVer(),by:dev,key:wk||undefined},true).catch(()=>{})}catch(e){}ls.set(BASE,String(baseVer()+1))}

// ---------- 탭을 오래 숨겼다 돌아오면 번호만 확인 ----------
document.addEventListener('visibilitychange',()=>{if(!on())return;if(document.visibilityState==='hidden'){st.hiddenAt=Date.now();return}
 if(st.hiddenAt&&Date.now()-st.hiddenAt>5*60*1000&&!st.block){st.hiddenAt=0;get(true).then(m=>{if(m&&m.ok&&m.ver>baseVer())return get(false).then(r=>r&&r.ok&&r.ver>baseVer()&&adopt(r,null))}).catch(()=>{})}});

window.SHARED={on:true,postSpeed,get started(){return st.started},get url(){return URL},dev,baseVer,onSave,onWipe,block:()=>st.block,st,first,check:()=>get(true)};
})();
