// 화면 정리 (hud.js) — 위 상태줄 · 아래 칩/기록 · 아래에서 올라오는 시트 하나로 모든 화면 요소 관리
// 본체(index.html) 스크립트 바로 다음에 불러옴. 다른 모듈은 window.HUD만 씀.
//  HUD.panel(id,{title,icon,order,render:()=>html|text|Node,badge:()=>text|null|{text,level},onClick(e)})
//  HUD.toast(text,level='info'|'ok'|'warn'|'danger',ms)   HUD.action(id,{label,icon,order,danger,onClick})
//  HUD.confirm(msg,yesLabel,onYes)   HUD.open(id)  HUD.close()  HUD.adopt(elId,panelId,{title,icon})
(function(){
'use strict';
if(window.HUD)return;
const $=id=>document.getElementById(id);
const S=window.SIM||null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('hud.'+k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('hud.'+k,v)}catch(e){}}};

// ================= 모양 =================
const css=`
:root{--hs:${+LS.get('fs',1)||1};--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px);--sal:env(safe-area-inset-left,0px);--sar:env(safe-area-inset-right,0px);--hbg:rgba(13,17,22,.86);--hln:rgba(255,255,255,.12);--hacc:#f2c230;--hbad:#e53935;--hwarn:#ffb300;--hok:#66bb6a;--topH:76px;--dockH:120px}
.hud,#al,.alarm,body #card,body #mtChip,.svtoast{display:none!important}
#hudTop{position:fixed;left:0;right:0;top:0;z-index:20;padding:calc(6px + var(--sat)) calc(10px + var(--sar)) 6px calc(10px + var(--sal));background:var(--hbg);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:1px solid var(--hln);color:#eef1f4}
#hudTop .r1{display:flex;align-items:center;gap:8px;height:40px}
#hudTop .clock{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.3px;line-height:1}
#hudTop .phase{font-size:13px;line-height:1;padding:6px 8px;border-radius:7px;white-space:nowrap}
#hudTop .sp{flex:1}
.hseg{display:flex;background:#ffffff14;border:1px solid var(--hln);border-radius:9px;padding:2px;gap:2px}
.hseg button{min-height:34px;height:34px;padding:0 9px;border:0;background:transparent;border-radius:7px;font-size:13px;color:#cfd8dc}
.hseg button.on{background:var(--hacc);color:#1b1f24;font-weight:800;border:0}
#hudMenuBtn{width:40px;height:40px;min-height:40px;padding:0;font-size:20px;line-height:1;border-radius:9px;background:#ffffff14;border:1px solid var(--hln)}
#hudCnt{font-size:calc(12.5px*var(--hs));line-height:18px;height:18px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cfd8dc;font-variant-numeric:tabular-nums}
#hudCnt b{color:#eef1f4;font-weight:700}#hudCnt .bad{color:#ff8a80}
body .cmp{top:calc(var(--topH) + 8px);right:calc(8px + var(--sar));width:40px;height:40px;z-index:15}
body .cmp svg{width:40px;height:40px}
#hudToast{position:fixed;left:50%;top:calc(var(--topH) + 10px);transform:translate(-50%,-8px);max-width:calc(100vw - 120px);z-index:45;background:rgba(22,28,35,.96);border:1px solid var(--hln);border-left:4px solid #90a4ae;color:#eef1f4;border-radius:10px;padding:8px 12px;font-size:calc(13.5px*var(--hs));line-height:1.4;font-weight:600;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;box-shadow:0 6px 18px #0007;text-align:left}
#hudToast.on{opacity:1;transform:translate(-50%,0)}
#hudToast.ok{border-left-color:var(--hok)}#hudToast.warn{border-left-color:var(--hwarn)}#hudToast.danger{border-left-color:var(--hbad);background:rgba(70,16,16,.96)}
#hudDock{position:fixed;left:0;right:0;bottom:0;z-index:20;background:var(--hbg);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid var(--hln);padding:0 calc(10px + var(--sar)) var(--sab) calc(10px + var(--sal))}
#hudStrip{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:7px 0 5px}
#hudStrip::-webkit-scrollbar{display:none}
#hudStrip:empty{display:none}
.hchip{flex:none;display:flex;align-items:center;gap:5px;min-height:34px;height:34px;padding:0 11px;border-radius:17px;background:#ffffff12;border:1px solid var(--hln);font-size:calc(13px*var(--hs));color:#eef1f4;position:relative}
.hchip .ic{font-size:13px;opacity:.9}
.hchip.on{background:#f2c23026;border-color:var(--hacc)}
.hbadge{min-width:18px;height:18px;border-radius:9px;padding:0 5px;font-size:11px;line-height:18px;font-weight:800;text-align:center;background:var(--hbad);color:#fff}
.hbadge.warn{background:var(--hwarn);color:#1b1f24}.hbadge.info{background:#546e7a}.hbadge.ok{background:#2e7d32}
.hbadge.pulse{animation:hpulse 1s infinite}
@keyframes hpulse{50%{box-shadow:0 0 0 4px #e5393555}}
#hudDock section.log{position:static;height:auto;background:none;border:0;padding:0 0 6px;overflow:visible}
#hudDock .hgrip{display:block;width:100%;height:20px;border:0;min-height:20px;background:none;padding:0;position:relative}
#hudDock .hgrip::before{content:"";position:absolute;left:50%;top:8px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#ffffff40}
#hudDock .log h2{font-size:calc(13px*var(--hs));margin:0 0 3px;display:flex;justify-content:space-between;align-items:center;color:#cfd8dc;cursor:pointer}
#hudDock .log h2 .tg{font-size:12px;font-weight:400;opacity:.7}
#hudDock .log ol{max-height:calc(2*(1.4em + 6px));overflow:hidden;font-size:calc(13px*var(--hs))}
#hudDock .log li{font-size:calc(13px*var(--hs));line-height:1.4;padding:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hudDock.open .log ol{max-height:42vh;overflow:auto;overscroll-behavior:contain}
#hudDock.open .log li{white-space:normal}
#hudMask{position:fixed;inset:0;z-index:39;background:rgba(0,0,0,.28);display:none}
#hudMask.on{display:block}
.hsheet,body #pcard{position:fixed!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;margin:0 auto;width:auto!important;max-width:560px;max-height:66vh!important;overflow:auto;overscroll-behavior:contain;background:rgba(21,27,34,.97)!important;color:#eef1f4!important;border:1px solid var(--hln)!important;border-bottom:0!important;border-radius:16px 16px 0 0!important;box-shadow:0 -8px 28px #0008!important;font:calc(14px*var(--hs))/1.5 "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif!important;padding:0 calc(14px + var(--sar)) calc(14px + var(--sab)) calc(14px + var(--sal))!important;transition:transform .22s}
.hsheet{z-index:40;transform:translateY(105%);display:block}
.hsheet.on{transform:none}
body #pcard{z-index:41}
body #pcard::before,.hsheet .hhead::before{content:"";display:block;width:40px;height:4px;border-radius:2px;background:#ffffff40;margin:8px auto 6px}
.hsheet .hhead{position:sticky;top:0;background:rgba(21,27,34,.98);margin:0 -14px;padding:0 14px 6px;z-index:1;touch-action:none}
.hsheet .hrow{display:flex;align-items:center;gap:8px}
.hsheet h3{margin:0;font-size:calc(16px*var(--hs));flex:1}
.hsheet .hx{width:36px;height:36px;min-height:36px;padding:0;border-radius:18px;background:#ffffff14;border:0;font-size:16px}
.hsheet .hbody{font-size:calc(14px*var(--hs))}
.hsheet .hbody pre{white-space:pre-wrap;font:inherit;margin:0}
.hsheet .hsec{margin:12px 0 4px;font-size:calc(12.5px*var(--hs));color:var(--hacc);font-weight:700}
.hsheet .hlist{list-style:none;margin:0;padding:0}.hsheet .hlist li{padding:6px 0;border-bottom:1px solid #ffffff12}
.hsheet .hmuted{color:#90a4ae;font-size:calc(12.5px*var(--hs))}
.hsheet .hdl{display:grid;grid-template-columns:5em 1fr;gap:4px 8px;margin:0}.hsheet .hdl dt{color:#90a4ae}.hsheet .hdl dd{margin:0;font-weight:700}
.hacts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
.hacts button{min-height:48px;font-size:calc(14px*var(--hs));font-weight:700;border-radius:10px;background:#ffffff14;border:1px solid var(--hln)}
.hacts button.dg{background:#c62828;border-color:#c62828}
.hacts button.wide{grid-column:1/-1}
.hppl{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.hppl button{min-height:40px;text-align:left;font-size:calc(13px*var(--hs));border-radius:9px;background:#ffffff0f;border:1px solid var(--hln);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hppl button i{font-style:normal;color:#90a4ae;font-size:12px;margin-left:4px}
.hstat{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.hstat div{background:#ffffff0d;border-radius:9px;padding:6px 8px;text-align:center}.hstat b{display:block;font-size:calc(18px*var(--hs))}.hstat span{font-size:12px;color:#90a4ae}
.halert{background:#5a1414;border:1px solid #e5393588;border-radius:10px;padding:8px 10px;font-weight:700;margin-top:4px}
.mtx b{color:#ff8a65}.mtx .ok{color:#a5d6a7}.mtx .w{color:#ffd54f}
body #pcard h4{font-size:calc(17px*var(--hs))!important;color:#fff;margin-top:0}
body #pcard .sub{color:#90a4ae!important}
body #pcard .row b{color:#b0bec5!important;width:64px!important}
body #pcard .bar{background:#ffffff1c!important;height:8px!important}
body #pcard .sec{color:var(--hacc)!important;margin-top:10px!important}
body #pcard .x{position:absolute!important;right:12px!important;top:10px!important;width:32px;height:32px;border-radius:16px;background:#ffffff14;color:#cfd8dc!important;display:grid;place-items:center;font-size:15px!important}
`;
{const st=document.createElement('style');st.id='hudCss';st.textContent=css;document.head.appendChild(st)}
{const m=document.querySelector('meta[name=viewport]');if(m&&!/viewport-fit/.test(m.content))m.content+=',viewport-fit=cover'}

// ================= 뼈대 =================
const P={},ACT={};let openId=null,lastHtml='';
const top=document.createElement('div');top.id='hudTop';
top.innerHTML='<div class="r1"><span class="sp"></span><div class="hseg" role="group" aria-label="속도"></div><button id="hudMenuBtn" aria-label="메뉴">≡</button></div><div id="hudCnt"></div>';
const r1=top.firstChild,seg=r1.querySelector('.hseg'),cnt=top.querySelector('#hudCnt');
const clk=$('clk'),ph=$('ph');if(ph)r1.prepend(ph);if(clk)r1.prepend(clk);
document.querySelectorAll('.hud [data-s]').forEach(b=>seg.appendChild(b));
document.body.appendChild(top);
const toastEl=document.createElement('div');toastEl.id='hudToast';toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');document.body.appendChild(toastEl);
const dock=document.createElement('div');dock.id='hudDock';dock.innerHTML='<div id="hudStrip"></div>';const strip=dock.firstChild;
const logSec=document.querySelector('section.log');
let helpTxt='한 손가락: 옮기기 · 두 손가락: 돌리기·확대 · 두 번 톡: 그곳으로 · 사람을 톡: 상태 카드';
if(logSec){logSec.id='hudLog';const note=logSec.querySelector('.note');if(note){note.remove()}
 const h2=logSec.querySelector('h2');if(h2){const tg=document.createElement('span');tg.className='tg';tg.textContent='펼치기 ▴';h2.appendChild(tg);h2.onclick=()=>toggleLog()}
 const g=document.createElement('button');g.className='hgrip';g.setAttribute('aria-label','기록 펼치기/접기');g.onclick=()=>toggleLog();logSec.prepend(g);dock.appendChild(logSec)}
document.body.appendChild(dock);
const mask=document.createElement('div');mask.id='hudMask';mask.onclick=()=>close();document.body.appendChild(mask);
const sheet=document.createElement('div');sheet.className='hsheet';sheet.id='hudSheet';sheet.setAttribute('role','dialog');
sheet.innerHTML='<div class="hhead"><div class="hrow"><h3></h3><button class="hx" aria-label="닫기">✕</button></div></div><div class="hbody"></div>';
const sTitle=sheet.querySelector('h3'),sBody=sheet.querySelector('.hbody');sheet.querySelector('.hx').onclick=()=>close();
document.body.appendChild(sheet);
function toggleLog(f){const o=f==null?!dock.classList.contains('open'):f;dock.classList.toggle('open',o);const tg=dock.querySelector('.log h2 .tg');if(tg)tg.textContent=o?'접기 ▾':'펼치기 ▴';if(!o){const ol=$('lg');if(ol)ol.scrollTop=0}measure()}

// 크기 → 나침반·알림 위치
function measure(){const d=document.documentElement.style;d.setProperty('--topH',top.offsetHeight+'px');d.setProperty('--dockH',dock.offsetHeight+'px')}
if(window.ResizeObserver){const ro=new ResizeObserver(measure);ro.observe(top);ro.observe(dock)}
window.addEventListener('resize',measure);setTimeout(measure,0);

// ================= 쓸어내리기로 닫기 =================
function swipe(el,handle,onClose){let y0=null,dy=0;
 handle.addEventListener('pointerdown',e=>{if(el.scrollTop>2)return;y0=e.clientY;dy=0},{passive:true});
 window.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);if(dy>6){el.style.transition='none';el.style.transform='translateY('+dy+'px)'}},{passive:true});
 const up=()=>{if(y0==null)return;y0=null;el.style.transition='';el.style.transform='';if(dy>70){el._swiped=performance.now();onClose()}dy=0};
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}
swipe(sheet,sheet.querySelector('.hhead'),()=>close());

// ================= 사람 카드(life.js #pcard) =================
let pcard=null;
function hookPcard(){const c=$('pcard');if(!c||c===pcard)return;pcard=c;
 swipe(c,c,()=>c.click());
 new MutationObserver(()=>{if(c.style.display==='block'&&openId)close()}).observe(c,{attributes:true,attributeFilter:['style']})}
function hidePcard(){if(pcard&&pcard.style.display==='block')pcard.click()}

// ================= 시트 =================
function renderInto(v){if(v==null)v='';if(v instanceof Node){if(sBody.firstChild!==v||sBody.childNodes.length!==1){sBody.textContent='';sBody.appendChild(v)}lastHtml='';return}
 let h=String(v);if(!/<[a-z]/i.test(h))h='<pre>'+esc(h)+'</pre>';if(h!==lastHtml){const sc=sheet.scrollTop;lastHtml=h;sBody.innerHTML=h;sheet.scrollTop=sc}}
function open(id){const p=P[id];if(!p)return false;hidePcard();openId=id;lastHtml='';sTitle.textContent=(p.icon?p.icon+'  ':'')+(p.title||id);
 try{renderInto(p.render?p.render():'')}catch(e){renderInto('<p class="hmuted">표시 오류</p>');console.warn('HUD render',id,e)}
 sBody.onclick=p.onClick?(e=>{try{p.onClick(e)}catch(err){console.warn('HUD click',id,err)}}):null;
 mask.classList.add('on');sheet.classList.add('on');paintChips();return true}
function close(){if(!openId)return;openId=null;sheet.classList.remove('on');mask.classList.remove('on');paintChips()}
function sheetRaw(title,html,onClick){P.__raw={title,render:()=>html,onClick,hidden:true};open('__raw')}

// ================= 칩(패널) =================
function badgeOf(p){if(!p.badge)return null;try{let b=p.badge();if(b==null||b===''||b===false||b===0)return null;if(typeof b!=='object')b={text:String(b)};return b}catch(e){return null}}
let chipSig='';
function paintChips(){const list=Object.keys(P).filter(k=>!P[k].hidden).sort((a,b)=>(P[a].order||50)-(P[b].order||50));
 const parts=list.map(k=>{const p=P[k],b=badgeOf(p);return {k,p,b}});
 const sig=parts.map(x=>x.k+'|'+x.p.title+'|'+x.p.icon+'|'+(x.b?x.b.text+x.b.level+(x.b.pulse?1:0):'')).join(';')+'#'+openId;
 if(sig===chipSig)return;chipSig=sig;
 strip.innerHTML=parts.map(({k,p,b})=>`<button class="hchip${openId===k?' on':''}" data-p="${esc(k)}">${p.icon?`<span class="ic">${esc(p.icon)}</span>`:''}<span>${esc(p.title||k)}</span>${b?`<span class="hbadge ${esc(b.level||'')}${b.pulse?' pulse':''}">${esc(b.text)}</span>`:''}</button>`).join('');
 measure()}
strip.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const k=b.dataset.p;if(openId===k)close();else open(k)});
function panel(id,o){if(!id||!o)return;P[id]=Object.assign(P[id]||{},o);chipSig='';paintChips();if(openId===id)open(id)}
function remove(id){delete P[id];if(openId===id)close();chipSig='';paintChips()}

// ================= 알림 =================
const Q=[];let tT=0,tCur=null;
function toast(text,level,ms){if(!text)return;const it={text:String(text),level:level||'info',ms:ms||2800};
 if(tCur&&tCur.text===it.text)return;if(Q.some(q=>q.text===it.text))return;
 if(!tCur){show(it)}else{Q.push(it);if(Q.length>3)Q.shift();if(tCur.level!=='danger'){clearTimeout(tT);tT=setTimeout(next,600)}}}
function show(it){tCur=it;toastEl.className='';toastEl.textContent=it.text;void toastEl.offsetWidth;toastEl.className=it.level+' on';clearTimeout(tT);tT=setTimeout(next,Q.length?Math.min(it.ms,1600):it.ms)}
function next(){const it=Q.shift();if(it){toastEl.classList.remove('on');setTimeout(()=>show(it),220)}else{tCur=null;toastEl.classList.remove('on')}}

// ================= 메뉴(저장·처음부터·사고 시험·설정) =================
function action(id,o){ACT[id]=o;if(openId==='__menu')open('__menu')}
function menuHtml(){const a=Object.keys(ACT).sort((x,y)=>(ACT[x].order||50)-(ACT[y].order||50));
 const fs=+LS.get('fs',1)||1;
 return `<div class="hacts">${a.map(k=>`<button data-a="${esc(k)}" class="${ACT[k].danger?'dg':''}">${ACT[k].icon?esc(ACT[k].icon)+' ':''}${esc(ACT[k].label||k)}</button>`).join('')}</div>
 <div class="hsec">설정 · 글자 크기</div><div class="hseg" style="display:inline-flex"><button data-fs="1" class="${fs===1?'on':''}">보통</button><button data-fs="1.15" class="${fs===1.15?'on':''}">크게</button><button data-fs="1.3" class="${fs===1.3?'on':''}">아주 크게</button></div>
 <div class="hsec">조작 방법</div><div class="hmuted">${esc(helpTxt)}</div>`}
P.__menu={title:'메뉴',hidden:true,render:menuHtml,onClick(e){const b=e.target.closest('button');if(!b)return;
 if(b.dataset.a){const A=ACT[b.dataset.a];if(A){if(!A.keep)close();try{A.onClick&&A.onClick()}catch(err){console.warn('HUD action',err)}}}
 if(b.dataset.fs){LS.set('fs',b.dataset.fs);document.documentElement.style.setProperty('--hs',b.dataset.fs);lastHtml='';open('__menu')}}};
$('hudMenuBtn').onclick=()=>{if(openId==='__menu')close();else open('__menu')};
{const acc=$('acc');if(acc)action('acc',{label:'사고 시험',icon:'⚠',danger:true,order:90,onClick:()=>acc.click()})}

function confirm2(msg,yes,onYes){P.__ask={title:'확인',hidden:true,render:()=>`<p style="margin:4px 0 14px">${esc(msg)}</p><div class="hacts"><button data-k="no">취소</button><button data-k="yes" class="dg">${esc(yes||'확인')}</button></div>`,
 onClick(e){const b=e.target.closest('[data-k]');if(!b)return;close();if(b.dataset.k==='yes')try{onYes&&onYes()}catch(err){console.warn(err)}}};open('__ask')}

// ================= 다른 모듈이 만든 상자 넘겨받기 =================
const ADOPT={mtChip:{panel:'maint',title:'설비',icon:'⚙',order:10}};
function adopt(elId,pid,o){ADOPT[elId]=Object.assign({panel:pid||elId},o||{})}
function adoptScan(){for(const id in ADOPT){const el=$(id),A=ADOPT[id];if(!el||el._hudA)continue;if(P[A.panel]&&!P[A.panel]._adopted)continue;el._hudA=1;el.style.setProperty('display','none','important');
 panel(A.panel,{title:A.title||id,icon:A.icon,order:A.order,_adopted:true,render:()=>el.innerHTML})}}

// ================= 기본 패널: 안전 · 인원 =================
const al=$('al'),card=$('card');
let alTxt='';
function alarmOn(){return !!(al&&al.style.display==='block'&&al.textContent.trim())}
if(al)new MutationObserver(()=>{const t=alarmOn()?al.textContent.trim():'';if(t&&t!==alTxt)toast('🚨 '+t,'danger',4200);alTxt=t;paintChips();if(openId==='safety')open('safety')}).observe(al,{attributes:true,childList:true,characterData:true,subtree:true});
function cardHtml(){if(!card||card.style.display!=='block'||!card.firstChild)return'';const h=card.querySelector('h3');const dl=card.querySelector('dl');
 let s=`<div class="hsec">${esc((h?h.textContent:'재해 기록').replace(/\s*\(누르면 닫힘\)\s*/,''))}</div>`;
 if(dl){s+='<dl class="hdl">';dl.querySelectorAll('dt').forEach(dt=>{const dd=dt.nextElementSibling;s+=`<dt>${esc(dt.textContent)}</dt><dd>${esc(dd?dd.textContent:'')}</dd>`});s+='</dl>'}return s}
panel('safety',{title:'안전',icon:'⛑',order:20,
 badge:()=>alarmOn()?{text:'!',level:'',pulse:true}:(S&&S.G&&S.G.dayAcc?{text:'사고',level:'warn'}:null),
 render:()=>{const G=S&&S.G;let h='';if(alarmOn())h+=`<div class="halert">🚨 ${esc(al.textContent)}</div>`;h+=cardHtml();
  if(G)h+=`<div class="hsec">현황</div><div class="hstat"><div><b>${G.safe}</b><span>무재해(일)</span></div><div><b>${G.hurt}</b><span>부상</span></div><div><b style="color:${G.dead?'#ff8a80':'inherit'}">${G.dead}</b><span>사망</span></div></div>`;
  if(G)h+=`<p class="hmuted">${G.dayAcc?'오늘 사고가 있었어요.':'오늘은 아직 사고가 없어요.'} ${G.stop?'지금 작업중지 상태입니다.':''}</p>`;return h}});
const STW={work:'작업',lunch:'점심',home:'퇴근',left:'퇴근',away:'자리 비움',down:'다침',in:'출근',out:'외출',leaving:'퇴근 중',stop:'멈춤',done:'정리'};
function people(){return S&&Array.isArray(S.W)?S.W:[]}
panel('people',{title:'인원',icon:'👷',order:30,
 badge:()=>{if(window.STAFFING&&STAFFING.badge)return STAFFING.badge();const n=people().filter(w=>!w.dead&&w.root&&w.root.visible).length;return n?{text:String(n),level:'info'}:null},
 render:()=>{const W=people();const on=W.filter(w=>!w.dead&&w.root&&w.root.visible);const wk=on.filter(w=>w.state==='work').length;const hurt=W.filter(w=>w.state==='down'||w.absent>0).length;
  let h=`<div class="hstat"><div><b>${on.length}</b><span>현장에 있음</span></div><div><b>${wk}</b><span>작업 중</span></div><div><b>${hurt}</b><span>다침·결근</span></div></div><div class="hsec">사람을 누르면 상태 카드</div><div class="hppl">`;
  h+=W.map((w,i)=>`<button data-w="${i}">${esc(w.name||'?')}<i>${esc(w.role||'')} · ${w.dead?'사망':w.absent>0?'결근':!w.root||!w.root.visible?'없음':esc(STW[w.state]||'이동')}${w._temp&&w._temp.kind==='day'?' · 일용직':''}</i></button>`).join('');return h+'</div>'+(window.STAFFING&&STAFFING.html?STAFFING.html():'')},
 onClick(e){const b=e.target.closest('[data-w]');if(!b)return;const w=people()[+b.dataset.w];if(!w)return;close();const L=window.__life;if(L&&L.select)L.select(w.name);if(window.__focusTo)try{__focusTo(w.root.position)}catch(err){}}});

// ================= 매 0.25초 =================
let lastCnt='';
function tick(){try{hookPcard();adoptScan();
 const G=S&&S.G;if(G){const h=`<b>${G.day}일차</b> · 무재해 <b>${G.safe}</b>일 · 생산 <b>${G.made}</b> · 출고 <b>${G.shipped}</b> · 부상 <b class="${G.hurt?'bad':''}">${G.hurt}</b> · 사망 <b class="${G.dead?'bad':''}">${G.dead}</b>`;if(h!==lastCnt){lastCnt=h;cnt.innerHTML=h}}
 paintChips();
 if(openId&&P[openId]&&!P[openId].static&&openId!=='__ask'&&openId!=='__menu'){const p=P[openId];try{renderInto(p.render?p.render():'')}catch(e){}}
 }catch(e){if(!tick._e){tick._e=1;console.warn('HUD',e)}}}
setInterval(tick,400);tick();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();hidePcard()}});

window.HUD={panel,remove,toast,action,confirm:confirm2,open,close,sheet:sheetRaw,adopt,refresh:()=>{chipSig='';paintChips();if(openId)open(openId)},toggleLog,get openId(){return openId}};
})();
