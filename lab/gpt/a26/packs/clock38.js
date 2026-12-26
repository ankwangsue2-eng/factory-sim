/* AN'S · 시계 단추: 지금 시각을 보여 주고, 누르면 시각·빠르기를 고름(광수 12/27 02:48 "내가 시간도 누를 수 있고"). Day33 시계 하나만 움직임 */
;(function(G){
'use strict'
if(!G.document)return
const css=`#clock38{position:fixed;right:14px;top:62px;z-index:21;font:600 14px/1.2 Pretendard,system-ui,sans-serif;color:#24372f;text-align:right}
#clock38 button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}
#clock38>.now{display:inline-flex;gap:8px;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:#fbfaf5f2;box-shadow:0 1px 8px #0002;font-size:15px}
#clock38 .now b{font-size:17px;font-variant-numeric:tabular-nums}
#clock38 .panel{margin-top:8px;width:min(300px,calc(100vw - 100px));padding:14px;border-radius:18px;background:#fbfaf5f7;box-shadow:0 2px 14px #0003;text-align:left}
#clock38 .panel[hidden]{display:none}
#clock38 .big{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
#clock38 .big b{font-size:28px;font-variant-numeric:tabular-nums}
#clock38 input{width:100%;height:36px;margin:0;accent-color:#24493c;touch-action:none}
#clock38 .row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
#clock38 .row button{min-height:44px;border-radius:12px;background:#ece8dc;font-size:14px;line-height:1.15}
#clock38 .row button small{display:block;font-weight:500;font-size:11px;opacity:.75}
#clock38 .row button[aria-pressed=true]{background:#24493c;color:#fff}
#clock38 .who{margin-top:10px;font-weight:500;font-size:13px;line-height:1.45}
body.preview #clock38,body.loading #clock38{display:none}`
const QUICK=[[540,'09:00','문 열기 전'],[630,'10:30','문 열기'],[750,'12:30','점심'],[960,'16:00','오후'],[1150,'19:10','저녁'],[1190,'19:50','닫기 전'],[1202,'20:02','집에 가기'],[1380,'23:00','영화관만']]
G.Clock38=function(A,hooks={}){
 if(document.getElementById('clock38'))return
 const st=document.createElement('style');st.textContent=css;document.head.append(st)
 const root=document.createElement('div');root.id='clock38';root.className='ui'
 root.innerHTML=`<button class="now" aria-expanded="false" aria-label="시각 고르기"><b></b><span></span></button><div class="panel" hidden><div class="big"><b></b><span></span></div><input type="range" min="240" max="1679" step="5" aria-label="시각"><div class="row q"></div><div class="row s"></div><div class="who"></div></div>`
 document.body.append(root)
 const $=q=>root.querySelector(q),now=$('.now'),panel=$('.panel'),bar=$('input'),q=$('.q'),s=$('.s')
 for(const [m,t,n] of QUICK){const b=document.createElement('button');b.innerHTML=`${t}<small>${n}</small>`;b.dataset.m=m;b.onclick=()=>go(m);q.append(b)}
 // 빠르기: 1 = 하루가 10분
 for(const [r,t] of [[0,'멈춤'],[.25,'천천히'],[1,'보통'],[4,'빨리']]){const b=document.createElement('button');b.textContent=t;b.dataset.r=r;b.onclick=()=>{A.paused=r===0;if(r)A.speed=r;show(true)};s.append(b)}
 let drag=false,wait=0
 function go(m){A.seek(m);hooks.after?.(m);show(true)}
 bar.oninput=()=>{drag=true;const m=+bar.value;$('.big b').textContent=A.hh(m);$('.big span').textContent=A.state(m).phase;clearTimeout(wait);wait=setTimeout(()=>{drag=false;go(m)},260)}
 now.onclick=()=>{panel.hidden=!panel.hidden;now.setAttribute('aria-expanded',!panel.hidden);show(true)}
 for(const e of ['pointerdown','touchstart','wheel'])root.addEventListener(e,v=>v.stopPropagation(),{passive:true})
 let last=''
 function show(force){
  const t=A.state(),k=t.text+t.phase;if(!force&&k===last)return;last=k
  now.children[0].textContent=t.text;now.children[1].textContent=t.phase
  if(panel.hidden)return
  if(!drag){$('.big b').textContent=t.text;$('.big span').textContent=t.phase;bar.value=t.minute}
  for(const b of s.children)b.setAttribute('aria-pressed',A.paused?b.dataset.r==='0':+b.dataset.r===A.speed)
  const L=A.journey?.ledger?.(A.minute)?.floors||{},g=Object.values(L).reduce((n,v)=>n+v,0),w=A.staff.filter(a=>A.duty(a)).length
  $('.who').textContent=`지금 손님 ${g}명 · 일하는 직원 ${w}명`
 }
 show(true);setInterval(show,250)
 return {go,show,root}
}
})(globalThis)
