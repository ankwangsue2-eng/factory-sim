/* Portrait rail uses the same WebGL canvas, skinned vertices, colours and index
   buffers as the neighbourhood. Neither the character records nor the route
   clock is used to store the temporary walking poses. */
;(()=>{
 const cast=[
  [1,'양갈래 머리 아이',129,230],[30,'책가방 멘 학생',118,208],
  [20,'앞치마 두른 아주머니',111,210],[13,'은빛 파마 할머니',118,215],[24,'서류 가방 든 아저씨',115,204]
 ],titles=['고정','회전','확대'],sides=[0,90,180,135]
 const css=document.createElement('style')
 css.textContent=`
 #panel #sitters[hidden]{display:none} #panel #sitters:not([hidden]){display:block} #panel #sitters button{white-space:nowrap;padding:5px}
 #panel #openFive{color:#fff8ea;background:#305947;font-weight:750}
 body.hasFive{background:radial-gradient(ellipse at 50% 42%,#fffefa,#f5f1e6 66%,#ebe4d5);overflow:hidden}
 body.hasFive :is(#brand,#meter,#tools,#rail,nav,.mode,#boardNav,#followEnd,#photoBar,#note){display:none!important}
 #studio6{position:fixed;z-index:8;inset:0;display:flex;flex-direction:column;align-items:stretch;touch-action:none;letter-spacing:-.03em;gap:8px;padding:max(13px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom))}
 #studio6[hidden],#studio6 [hidden]{display:none!important}
 #studio6 .p6top,#studio6 .p6bottom{width:min(100%,530px);margin:auto;display:flex;align-items:center;gap:8px}
 #studio6 .p6top{justify-content:space-between;color:#342e26}
 #studio6 .p6top small{color:#855038;font-weight:700;font-size:11px;letter-spacing:.04em}
 #studio6 strong{display:block;font:800 clamp(17px,4.6vw,23px)/1.38 'Noto Serif CJK KR',Batang,serif;letter-spacing:-.045em;white-space:nowrap}
 #studio6 .p6bottom{flex-direction:column;gap:7px}
 #studio6 button{display:inline-flex;align-items:center;justify-content:center;background:#fffffaad;padding:5px 14px;white-space:nowrap;min-height:38px;border-radius:32px;border:1px solid #b9ad966b;color:#35322b;letter-spacing:-.045em;font-size:13px;font-weight:650}
 #studio6 button:disabled{opacity:.43}
 #studio6 [aria-pressed="true"],#studio6 #next6{background:#285340;color:#fff;box-shadow:0 2px 5px #19391c18}
 #studio6 .p6row{display:flex;gap:4px;align-items:center;justify-content:center;width:100%}
 #studio6 .p6row button{flex:1;padding:5px}
 #studio6.face6 button:not([aria-pressed=true]):not(#next6){background:#fffef6f7}
 #studio6 .p6arch{display:flex;gap:13px;align-items:center;max-width:100%;justify-content:space-between}
 #studio6 .p6arch button{min-width:55px;border-color:transparent}
 #studio6 .p6arch label{display:block;border-radius:13px;padding:3px 7px;background:#f9f7eedb;text-align:center;font-size:11px;line-height:1.5;color:#705947;min-width:140px;font-variant-numeric:tabular-nums}
 #spin6{position:relative;min-height:1px;flex:1;touch-action:none;cursor:grab}
 #spin6:active{cursor:grabbing}
 #spin6:before{position:absolute;content:'';left:50%;top:96.5%;transform:translate(-50%,-50%);height:6%;width:min(72%,245px);background:radial-gradient(ellipse closest-side,#49341f23,#49341f00)}
 #studio6.face6 #spin6:before,#studio6.load6 #spin6:before{display:none}
 #meter6{color:#443c33;font:600 11px/1.44 system-ui,sans-serif;text-align:center;font-variant-numeric:tabular-nums}
 #receipt6{color:#fffdf4;background:#224637f5;position:absolute;left:50%;transform:translateX(-50%);bottom:0;font-size:12px;font-variant-numeric:tabular-nums;line-height:1.7;white-space:pre;box-shadow:0 3px 20px #44361930;padding:13px 18px;border-radius:13px;text-align:center}
 @media(max-height:520px) and (orientation:landscape){
 #studio6{display:grid;grid-template-columns:minmax(0,1fr) min(46vw,350px);grid-template-rows:auto minmax(0,1fr);padding:9px 14px}
 #studio6 .p6top,#studio6 .p6bottom{grid-column:2}
 #spin6{height:100%;grid-column:1;grid-row:1/3}
 #studio6 strong{font-size:17px}
 #studio6 button{min-height:35px;font-size:12px}
 #studio6 .p6arch{gap:6px}
 }
 @media(max-width:360px){#studio6 button{font-size:12px}#studio6 .p6arch{gap:6px}#studio6 strong{font-size:16px}}
 `
 document.head.append(css)
 const open=document.createElement('div');open.className='actions'
 open.innerHTML='<button id="openFive">다섯 사람 자세히 보기</button>'
 $('#album').parentNode.before(open)
 const s=document.createElement('section');s.id='studio6';s.hidden=true
 s.setAttribute('role','dialog');s.setAttribute('aria-label','봉덕동 주민 다섯 명 가까이 보기')
 s.innerHTML=`<div class="p6top"><div><small id="number6"></small><strong id="title6"></strong></div><button id="end6">돌아가기</button></div>
 <div id="spin6"><output id="receipt6" hidden></output></div>
 <div class="p6bottom">
 <div class="p6arch"><button id="prev6">이전</button><label>좌우로 밀어 돌려 보세요<br><output id="meter6"></output></label><button id="next6">다음</button></div>
 <div class="p6row" id="turn6"><button>정면</button><button>옆모습</button><button>뒤</button><button>뒤 45°</button></div>
 <div class="p6row"><button id="zoom6">머리 확대</button><button id="walk6">걷기</button><button id="load6">5명 시험</button></div>
 </div>`
 document.body.append(s)
 const spin=$('#spin6'),meter=$('#meter6'),receipt=$('#receipt6'),turns=Array.from($('#turn6').children)
 const cam=new T.OrthographicCamera(-1,1,1,-1,.2,15),bg=new T.Color()
 cam.position.set(0,-5,0);cam.up.set(0,0,1);cam.lookAt(0,0,0)
 let on=false,id=0,a=0,head=false,walk=false,restorePause=false,copied=null,drag=null,begin=0,load=null,lastTest=null,need=true,bounds=null,loopID=0
 function prepare(){
  copied=cast.map(([index,title,top,jaw])=>{
   const actor=actors.find(x=>x.index===index)
   if(!actor)return null
   const h=frontsArt[index][7]*.01,r=(jaw-top)/(686-top)
   const duplicate=Object.assign({},actor,{studio6:true,sit:false,riding:null,gait:1,steps:0,split:0,lean:0,spread:0,arm:null,elbow:null,leg:null,knee:null,look:0,jump:0})
   return {index,title,actor:duplicate,h,r,face:h*(1-r*.5)}
  })
 }
 function showSize(){
  const b=spin.getBoundingClientRect()
  bounds={h:b.height,w:b.width,x:b.left+b.width/2,y:b.top+b.height/2}
  need=true
 }
 function update(){
  let v=copied[id]
  $('#number6').textContent=load?'봉덕동　·　인물 부하 시험':(id+1)+' / 5　·　'+v.actor.id+'　·　'+Math.round(v.h*100)+' cm'
  $('#title6').textContent=load?'다섯 사람 함께 걷기':v.title
  for(let [j,el]of turns.entries())el.setAttribute('aria-pressed',Math.abs(((a-sides[j])%360+540)%360-180)<.05)
  $('#walk6').setAttribute('aria-pressed',walk)
  $('#walk6').textContent=walk?'멈추기':'걷기'
  $('#zoom6').setAttribute('aria-pressed',head)
  $('#zoom6').textContent=head?'전신 보기':'머리 확대'
  $('#load6').textContent=load?'시험 중지':'5명 시험'
  $('#load6').setAttribute('aria-pressed',!!load)
  for(let el of s.querySelectorAll('.p6bottom button'))el.disabled=!!load&&el.id!=='load6'
  s.classList.toggle('face6',head);s.classList.toggle('load6',!!load)
  receipt.hidden=true;showSize()
 }
 function subject(v,theta,walking,t,x=0,z=0,far=false){
  const u=v.actor
  u.gait=walking?1:0;u.steps=walking?t*1.78+u.index*.138:0
  crowd.push(u,x,0,z,-PI*.5-theta*rad,t,far,!walking)
 }
 // A close-up includes subpixel hair strands. Resolve at native pixel dimensions,
 // with constant 4x coverage during stills, drag and walking. The group speed test
 // uses the ordinary neighbourhood character pass, without this inspection lens.
 let target=null,lens=null
 function releaseLens(){
  if(target){target.dispose();lens.geometry.dispose();lens.material.dispose();target=null;lens=null}
 }
 function renderPeople(){
  const W=canvas.width,H=canvas.height
  if(!load&&head&&W*H<=1580000&&renderer.capabilities.maxSamples>=4){
   if(!target){
    target=new T.WebGLRenderTarget(W,H,{samples:4,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false})
    const mat=new T.ShaderMaterial({uniforms:{snapshot:{value:target.texture}},
     vertexShader:'varying vec2 point;void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:'varying vec2 point;uniform sampler2D snapshot;void main(){gl_FragColor=texture2D(snapshot,point);}',depthTest:false,depthWrite:false})
    lens=new T.Mesh(new T.PlaneGeometry(2,2),mat);lens.frustumCulled=false
   }
   target.setSize(W,H);renderer.setRenderTarget(target)
  }else releaseLens()
  renderer.info.reset();renderer.setClearColor(0,0);renderer.clear();renderer.render(peopleMesh,cam)
  const stat={calls:renderer.info.render.calls,tris:renderer.info.render.triangles}
  if(target){renderer.setRenderTarget(null);renderer.clear();renderer.render(lens,cam)}
  return stat
 }
 function draw(now){
  let t=(now-begin)*.001,v=copied[id],w=bounds.w,h=bounds.h,scale,eye
  crowd.reset()
  if(!load){
   const r=v.r*v.h
   scale=head?Math.max(1.66*r/h,1.58*r/w):Math.max(1.086*v.h/h,.63*v.h/w)
   eye=head?v.face:v.h*.501
   subject(v,a,walk,t)
  }else{
   const tall=w/h<1.83,progress=Math.min(1,Math.max(0,(now-load.first-400)/load.duration)),k=load.phase
   scale=Math.max((tall?4.77:2.42)/h,(tall?3.29:5.37)/w)/(k===2?1+.144*progress:1)
   eye=tall?1.91:.87
   for(let j=0;j<5;j++){
    const x=tall?(j<3?j-1:j-3.5):j-2
    subject(copied[j],k===1?270*progress:k===2?225:0,true,t,x,tall&&j<3?2.02:0)
   }
  }
  crowd.finish()
  cam.left=-scale*bounds.x;cam.right=scale*(innerWidth-bounds.x)
  cam.top=eye+scale*bounds.y;cam.bottom=eye-scale*(innerHeight-bounds.y)
  cam.updateProjectionMatrix()
  const alpha=renderer.getClearAlpha();renderer.getClearColor(bg)
  const {calls,tris}=renderPeople()
  renderer.setClearColor(bg,alpha)
  if(!load){
   if(need)meter.textContent=((Math.round(a)%360+360)%360)+'°　·　'+tris.toLocaleString()+' △'
  }else{
   const l=load,elapsed=now-l.first
   if(need||meter.dataset.phase!=l.phase){meter.dataset.phase=l.phase;meter.textContent=titles[l.phase]+' '+(l.phase+1)+' / 3　·　'+tris.toLocaleString()+' △'}
   if(elapsed>400){if(l.prev)l.frames.push(now-l.prev);l.prev=now}
   if(elapsed>=l.duration+400&&l.frames.length>=5){
    const f=l.frames.sort((x,y)=>x-y),n=f.length
    l.rows.push({mode:titles[l.phase],samples:n,fps:+(1000*n/f.reduce((x,y)=>x+y,0)).toFixed(1),p95:+f[Math.ceil(n*.95)-1].toFixed(1),calls,triangles:tris})
    if(++l.phase===3){
     lastTest={rows:l.rows,pixels:[canvas.width,canvas.height],dpr:+dpr.toFixed(3),gl:renderer.getContext().getError()}
     load=null;update()
     receipt.textContent='인물 5명만 측정　·　'+canvas.width+' × '+canvas.height+' px\n'+lastTest.rows.map(x=>x.mode+'　'+x.fps+' FPS　·　p95 '+x.p95+' ms').join('\n')+'\n'+tris.toLocaleString()+' △　·　'+calls+'회 그리기'
     receipt.hidden=false
     try{localStorage.setItem('bd.6c.people',JSON.stringify(lastTest))}catch(_){}
     draw(now);return
    }
    l.frames=[];l.prev=0;l.first=now
   }
  }
  need=false
 }
 function tick(now){
  if(!on)return
  if(isFlat){leave();return}
  if(need||walk||load)draw(now)
  loopID=requestAnimationFrame(tick)
 }
 function beginTest(ms=3900){
  if(!on)return
  if(load){load=null;update();return}
  lastTest=null
  load={phase:0,first:performance.now(),duration:ms,frames:[],rows:[],prev:0}
  meter.dataset.phase='';update()
 }
 function enter(index=1,theta=0,big=false){
  if(isFlat||!ready)return
  if(!copied)prepare()
  let k=cast.findIndex(v=>v[0]===index)
  if(k<0||!copied[k])return
  if(!on){
   if(!$('#sitters').hidden)$('#album').click()
   $('#panel').close();stopPhoneTest();anim=null;perf=null
   restorePause=paused;setPause(true);on=true
   s.hidden=false;document.body.classList.add('hasFive');$('#end6').focus({preventScroll:true})
   loopID=requestAnimationFrame(tick)
  }
  id=k;a=theta;head=big;walk=false;begin=performance.now()
  load=null;update()
 }
 function leave(){
  if(!on)return
  load=null;on=false;cancelAnimationFrame(loopID);releaseLens()
  drag=null;s.hidden=true;document.body.classList.remove('hasFive')
  dirty=true;setPause(restorePause)
  $('#help').focus({preventScroll:true})
 }
 $('#openFive').onclick=()=>enter()
 $('#end6').onclick=leave
 for(let [el,n]of [[$('#prev6'),-1],[$('#next6'),1]])el.onclick=()=>{
  for(let j=0;j<5;j++)if(copied[id=(id+n+5)%5])break
  update()
 }
 turns.forEach((b,j)=>{b.onclick=()=>{a=sides[j];update()}})
 $('#zoom6').onclick=()=>{head=!head;update()}
 $('#walk6').onclick=()=>{walk=!walk;begin=performance.now();update()}
 $('#load6').onclick=()=>beginTest()
 spin.onpointerdown=e=>{
  if(load)return
  spin.setPointerCapture(e.pointerId);drag=[e.clientX,a]
 }
 spin.onpointermove=e=>{
  if(!drag||load)return
  a=drag[1]-(e.clientX-drag[0])*225/Math.max(180,bounds.w)
  receipt.hidden=true;need=true
 }
 spin.onlostpointercapture=spin.onpointerup=spin.onpointercancel=()=>{drag=null;if(!load)update()}
 addEventListener('keydown',e=>{
  if(!on)return
  if(e.key==='Escape'){e.stopImmediatePropagation();leave();return}
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&!load){e.preventDefault();a+=e.key==='ArrowRight'?15:-15;update()}
  if(e.key==='Tab'){
   let list=[...s.querySelectorAll('button:not(:disabled)')],loc=list.indexOf(document.activeElement)
   if(loc<0||loc===0&&e.shiftKey||loc===list.length-1&&!e.shiftKey){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}
  }
  if(e.key!=='Tab')e.stopImmediatePropagation()
 },true)
 addEventListener('resize',()=>{if(on){load=null;update()}})
 document.addEventListener('visibilitychange',()=>{if(on&&document.hidden&&load){load=null;update()}})
 window.Portrait6={enter,leave,beginTest,get result(){return lastTest},get active(){return on},get copies(){if(!copied)prepare();return copied},subject}
 if(params.has('portrait')){
  function showRequested(){
   if(isFlat)return
   if(!ready){setTimeout(showRequested,150);return}
   enter(+params.get('portrait')||1,Number(params.get('angle'))||0,params.has('head'))
  }
  setTimeout(showRequested,300)
 }
})()
