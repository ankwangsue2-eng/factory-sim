/* AN'S · 시계 단추: 지금 시각을 보여 주고, 누르면 시각·빠르기를 고름(광수 12/27 02:48 "내가 시간도 누를 수 있고"). Day33 시계 하나만 움직임 */
;(function(G){
'use strict'
if(!G.document)return
const css=`#clock38{position:fixed;left:0;right:0;top:max(14px,env(safe-area-inset-top,0px));z-index:34;pointer-events:none;font:600 14px/1.2 Pretendard,system-ui,sans-serif;color:#24372f}
#clock38>*{pointer-events:auto}
#clock38 button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}
#clock38>.now{position:absolute;left:112px;top:0;display:flex;align-items:center;justify-content:center;min-width:72px;min-height:42px;padding:0 10px;border-radius:21px;background:#24493c;color:#fff;box-shadow:0 1px 8px #0003}
@media(min-width:700px){#clock38>.now{left:calc(50% - 40px)}}
#clock38 .now b{font-size:19px;font-variant-numeric:tabular-nums}
#clock38 .panel{position:absolute;left:50%;transform:translateX(-50%);top:50px;width:min(330px,calc(100vw - 28px));box-sizing:border-box;padding:14px;border-radius:18px;background:#fbfaf5f7;box-shadow:0 2px 14px #0003;text-align:left}
#clock38 .panel[hidden]{display:none}
#clock38 .big{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
#clock38 .big b{font-size:28px;font-variant-numeric:tabular-nums}
#clock38 input{width:100%;height:36px;margin:0;accent-color:#24493c;touch-action:none}
#clock38 .row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
#clock38 .row button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;min-height:44px;border-radius:12px;background:#ece8dc;font-size:14px;line-height:1.15}
#clock38 .row button small{display:block;font-weight:500;font-size:11px;opacity:.75}
#clock38 .row button[aria-pressed=true]{background:#24493c;color:#fff}
#clock38 .who{margin-top:10px;font-weight:500;font-size:13px;line-height:1.45}
#clock38 .row.w{grid-template-columns:repeat(5,1fr)}
#ans-season34{display:none!important}
body.loading #clock38{display:none}`
const QUICK=[[540,'09:00','문 열기 전'],[630,'10:30','문 열기'],[750,'12:30','점심'],[960,'16:00','오후'],[1150,'19:10','저녁'],[1190,'19:50','닫기 전'],[1202,'20:02','집에 가기'],[1380,'23:00','영화관만']]
G.Clock38=function(A,hooks={}){
 if(document.getElementById('clock38'))return
 const st=document.createElement('style');st.textContent=css;document.head.append(st)
 const root=document.createElement('div');root.id='clock38'
 root.innerHTML=`<button class="now" aria-expanded="false" aria-label="시각 고르기"><b></b></button><div class="panel" hidden><div class="big"><b></b><span></span></div><input type="range" min="240" max="1679" step="5" aria-label="시각"><div class="row q"></div><div class="row s"></div><div class="row w"></div><div class="who"></div></div>`
 document.body.append(root)
 const $=q=>root.querySelector(q),now=$('.now'),panel=$('.panel'),bar=$('input'),q=$('.q'),s=$('.s')
 for(const [m,t,n] of QUICK){const b=document.createElement('button');b.innerHTML=`${t}<small>${n}</small>`;b.dataset.m=m;b.onclick=()=>{go(m);panel.hidden=true;now.setAttribute('aria-expanded',false)};q.append(b)}
 // 빠르기: .125 = 사람이 진짜 걷는 빠르기(초마다 0.3분). 손님이 나가는 때와 문 여는 때는 day33 이 저절로 그 빠르기로 늦춤
 if(A.speed===1)A.speed=.125
 A.easy=true
 for(const [r,t] of [[0,'멈춤'],[.125,'보통'],[.5,'빨리'],[2,'아주 빨리']]){const b=document.createElement('button');b.textContent=t;b.dataset.r=r;b.onclick=()=>{A.paused=r===0;if(r)A.speed=r;show(true)};s.append(b)}
 // 계절도 이 창에서 고름(따로 떠 있던 계절 단추가 발렛·영화관 단추를 가려서 여기로 옮김)
 const w=$('.w');let season=G.ANS_SEASON||'자동'
 if('ANS_SEASON' in G)for(const n of ['자동','봄','여름','가을','겨울']){const b=document.createElement('button');b.textContent=n;b.dataset.n=n;b.onclick=()=>{season=n;G.ANS_SEASON=n;show(true)};w.append(b)}
 if(G.ANS_COURTRAIN38!==false&&G.Weather35){
  const row=document.createElement('div')
  row.className='row weather38';row.setAttribute('role','group');row.setAttribute('aria-label','날씨')
  row.style.gridTemplateColumns='repeat(3,1fr)';s.after(row)
  for(const mode of ['맑음','비','눈']){
   const b=document.createElement('button')
   b.type='button';b.textContent=mode
   b.onclick=()=>{G.Weather35.set(mode);G.CourtRain38?.tick(0);show(true)}
   row.append(b)
  }
 }
 let drag=false,wait=0
 function go(m){A.seek(m);G.Audit36?.seek(m,true);hooks.after?.(m);show(true)}
 bar.oninput=()=>{drag=true;const m=+bar.value;$('.big b').textContent=A.hh(m);$('.big span').textContent=A.state(m).phase;clearTimeout(wait);wait=setTimeout(()=>{drag=false;go(m)},260)}
 now.onclick=()=>{panel.hidden=!panel.hidden;now.setAttribute('aria-expanded',!panel.hidden);show(true)}
 for(const e of ['pointerdown','touchstart','wheel'])root.addEventListener(e,v=>v.stopPropagation(),{passive:true})
 let last=''
 function show(force){
  season=G.ANSSeason34?.automatic?'자동':G.ANS_SEASON||season
  const t=A.state(),k=t.text+t.phase+season+(G.ANS_COURTRAIN38===false?"":G.Weather35?.now().kind||"");if(!force&&k===last)return;last=k
  now.children[0].textContent=t.text
  if(panel.hidden)return
  const weather38=$('.weather38')
  if(weather38)for(const b of weather38.children){
   b.disabled=b.textContent==='눈'&&G.ANS_SEASON!=='겨울'
   b.style.opacity=b.disabled?'.35':'1'
   b.setAttribute('aria-pressed',G.Weather35.now().kind===b.textContent)
  }
  if(!drag){$('.big b').textContent=t.text;$('.big span').textContent=t.phase;bar.value=t.minute}
  for(const b of s.children)b.setAttribute('aria-pressed',A.paused?b.dataset.r==='0':+b.dataset.r===A.speed)
  for(const b of w.children)b.setAttribute('aria-pressed',b.dataset.n===season)
  $('.who').textContent=t.minute>=1190&&t.minute<1235?'손님들이 집에 가는 시간입니다. 밖에서 보시면 나오는 사람과 차가 보입니다.':t.minute>=1235||t.minute<540?'매장은 문을 닫았습니다. 식당과 영화관 손님만 남아 있습니다.':'빠르기는 사람이 진짜로 걷는 속도가 보통입니다.'
 }
 show(true);setInterval(show,250)
 return {go,show,root}
}
})(globalThis)
