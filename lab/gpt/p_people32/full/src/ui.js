'use strict'
const el=id=>document.getElementById(id), pad=n=>('0'+n).slice(-2)
const panel=el('canvas'),paper=el('paper'),draw=el('drawing'),statusBox=el('status')
panel.append(rend.domElement)
let curr=0,requestID=0,view='front',yaw=0,pitch=0,side=false,portrait=false,spin=false,paused=false,animTime=0,lastTime=0,dirty=true
const width=()=>panel.clientWidth,height=()=>panel.clientHeight
function measure(){
 const {rects}=window.dataset[curr]
 const [l,t,w,h]=rects[+side]
 const extent=portrait?.295:1.08
 const cx=l+w/2,cy=t+h*(portrait?.161:.499)
 const scale=Math.min(height()/(extent*h),width()/(h*extent*.34))
 const fw=Math.min(w*scale,width()),fh=Math.min(h*scale*(portrait?.283:1),height())
 paper.style.width=fw+'px';paper.style.height=fh+'px'
 paper.style.left='0';paper.style.right='0'
 draw.style.left=fw/2-cx*scale+'px';draw.style.top=fh/2-cy*scale+'px'
 draw.style.height=window.dataset[curr].imH*scale+'px'
 el('angle').textContent=side?'옆면':'정면'
 dirty=true
}
function mark(sel,key){for(const b of document.querySelectorAll('['+sel+']'))b.setAttribute('aria-pressed',b.getAttribute(sel)===key)}
function selectView(key){
 view=key;spin=key==='spin';pitch=0
 if(!spin){
  yaw=({front:0,side:Math.PI/2,back:Math.PI,face:0})[key]||0
  side=key==='side';portrait=key==='face'
 }
 mark('data-v',key);measure()
}
function selectMove(key){
 mode=key;animTime=0;paused=false;el('play').disabled=key==='rest';el('play').textContent='멈춤'
 mark('data-m',key);dirty=true
}
async function choose(n){
 curr=((Number(n)%32)+32)%32
 if(!Number.isInteger(curr))curr=0
 const key=pad(curr+1),req=++requestID
 el('number').textContent=key;el('save').disabled=true
 mark('data-p',key);draw.src='input/'+key+'.jpg';draw.alt=key+'번 전신 원화';measure()
 const row=el('roster'),cell=row.children[curr]
 if(cell.offsetLeft<row.scrollLeft||cell.offsetLeft+cell.offsetWidth>row.scrollLeft+row.offsetWidth)
  row.scrollLeft=cell.offsetLeft+(cell.offsetWidth-row.clientWidth)/2
 statusBox.textContent='불러오는 중…';statusBox.hidden=false
 try{
  const ready=await loadPerson(key)
  if(!ready||req!==requestID)return
  el('tri').textContent=window.dataset[curr].triangles.toLocaleString('ko-KR')+' △'
  el('save').disabled=false;statusBox.hidden=true;dirty=true
 }catch(e){
  if(req!==requestID)return
  statusBox.textContent=e.message+' '
  const b=document.createElement('button');b.textContent='다시 시도';b.onclick=()=>choose(curr);statusBox.append(b)
 }
}
for(const d of window.dataset){
 const key=pad(d.id),btn=document.createElement('button'),[l,t,w,h]=d.rects[0],x=20-240*(l+w/2)/d.imH
 btn.dataset.p=key;btn.title=key+'번';btn.setAttribute('aria-label',key+'번 선택')
 btn.innerHTML='<span class="badge"><img draggable="false" src="input/'+key+'.jpg" alt="" style="left:'+x+'px;top:'+(-240*t/d.imH+2)+'px"></span>'+key
 btn.onclick=()=>choose(d.id-1);el('roster').append(btn)
}
for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>selectView(b.dataset.v)
for(const b of document.querySelectorAll('[data-m]'))b.onclick=()=>selectMove(b.dataset.m)
el('play').onclick=()=>{paused=!paused;el('play').textContent=paused?'계속':'멈춤'}
el('prev').onclick=()=>choose(curr-1);el('next').onclick=()=>choose(curr+1)
el('save').onclick=exportPerson
el('expand').onclick=()=>{
 el('ref').hidden=!el('ref').hidden;el('expand').textContent=el('ref').hidden?'비교 보기':'3D만 보기';measure()
}
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(curr+(e.key==='ArrowRight'?1:-1))}
})
new ResizeObserver(measure).observe(panel)
let drag=null
panel.onpointerdown=e=>{
 panel.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]
 spin=false;mark('data-v','')
}
panel.onpointermove=e=>{
 if(!drag)return
 yaw=drag[2]-(e.clientX-drag[0])*.012
 pitch=Math.max(-.65,Math.min(.65,drag[3]+(e.clientY-drag[1])*.008));dirty=true
}
panel.onlostpointercapture=panel.onpointerup=panel.onpointercancel=()=>drag=null
panel.ondblclick=()=>selectView(portrait?'front':'face')
el('roster').onwheel=e=>{if(Math.abs(e.deltaX)<2&&el('roster').scrollWidth>el('roster').clientWidth){e.preventDefault();el('roster').scrollLeft+=e.deltaY}}
function render(now){
 const dt=Math.min(.06,Math.max(0,(now-lastTime)/1000));lastTime=now
 if(spin){yaw+=.49*dt;dirty=true}
 if(mode!=='rest'&&!paused){animTime+=dt;dirty=true}
 if(dirty&&mesh&&width()&&height()){
  const dpr=Math.min(2,window.devicePixelRatio||1),period={idle:4.6,walk:1.04,bow:2.08,rest:1}[mode]
  picture(Math.round(width()*dpr),Math.round(height()*dpr),yaw,pitch,portrait?.295:1.08,portrait?.839:.501,mode==='rest'?-1:(animTime/period)%1)
  dirty=false
 }
 requestAnimationFrame(render)
}
const params=new URLSearchParams(location.search)
if(params.has('smoke')&&window.chrome?.webview){const s=document.createElement('script');s.src='src/smoke.js';document.head.append(s)}
else {choose(Number(params.get('person')||'1')-1);requestAnimationFrame(render)}

