;(()=>{
 // Controls for the actual floor rigs. Driving logic stays in the simulation.
 const ui=document.createElement('div'),css=document.createElement('style')
 ui.id='r17';document.body.appendChild(ui);document.head.appendChild(css)
 css.textContent=[
 '#r17{display:none;position:fixed;bottom:calc(var(--bottom) + 54px);left:var(--pad);z-index:6;font-family:Pretendard,system-ui,sans-serif;--ice:#c3ddcf;--dark:#172828}',
 'body[data-floor="B2"]:not(.recording) #r17{display:block}#r17 [hidden]{display:none!important}',
 '#r17.open{left:50%;bottom:var(--bottom);transform:translateX(-50%)}body:has(#r17.open)[data-floor="B2"] :is(footer,aside){display:none}',
 '#r17 .wrap,#r17 .start{background:rgba(21,36,36,.96);color:#faf8f1;box-shadow:0 6px 24px #13282735;border:1px solid #ffffff38}',
 '#r17 .wrap{border-radius:20px;padding:12px 14px 10px;width:min(454px,calc(100vw - 16px));max-height:53dvh;overflow:auto;overscroll-behavior:contain}',
 '#r17 button{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:0 10px;border-radius:11px;color:#f4f7f6;background:#ffffff13;font:600 13px Pretendard,system-ui,sans-serif}',
 '#r17 button.start{padding:0 16px;border-radius:22px;gap:9px;background:#213635;min-height:40px}',
 '#r17 .row{display:flex;align-items:center;gap:5px}#r17 .row+.row{margin-top:7px}#r17 .name{flex:1;min-width:0}#r17 .name b{display:block;white-space:nowrap;font-size:clamp(13px,3.65vw,16px);line-height:1.3;letter-spacing:-.3px;overflow:hidden;text-overflow:ellipsis}',
 '#r17 small{font-size:10px;letter-spacing:1.4px;font-weight:650;color:var(--ice)}#r17 .swatch{padding:0;width:30px;background:none}#r17 .swatch i{width:21px;height:21px;display:block;border:1px solid #ffffff59;border-radius:99px}#r17 .chosen i{outline:1.5px solid #fff;outline-offset:3px}',
 '#r17 .sub{flex:1;text-align:right;font-size:12px;color:#d2dfdb}#r17 .actions{gap:5px;display:flex}#r17 .actions button{flex:auto;padding:0 7px}#r17 button.isOn,#r17 [data-op=ride]{background:#c1e1ce;color:var(--dark)}#r17 button:disabled{opacity:.38;cursor:default}',
 '#r17 .message{color:#f8d99b;font-size:12px;padding:6px 0 0}#r17 .nav{font-size:21px;font-weight:400;width:32px;padding:0}#r17 .nav:last-child{background:none}',
 '@media(max-height:520px){#r17.open{left:8px;transform:none}#r17 .wrap{width:300px;max-height:80dvh}#r17 .actions button{padding:0 5px;font-size:12px}}'
 ].join('\n')
 ui.innerHTML='<button type="button" class="start" data-op="open"><small>B2</small> 발렛 차량 <span> ›</span></button><div class="wrap" hidden><div class="row"><div class="name"><small></small><b></b></div><button class="nav" data-op="prev" aria-label="이전 차">‹</button><button class="nav" data-op="next" aria-label="다음 차">›</button><button class="nav" data-op="close" aria-label="닫기">×</button></div><div class="row colors"></div><div class="row actions main"></div><div class="row actions lamp"></div><div class="message" aria-live="polite" hidden></div></div>'
 const q=s=>ui.querySelector(s),panel=q('.wrap'),start=q('.start'),msg=q('.message'),args=new URLSearchParams(location.search)
 let index=0,car=null,job=null
 function live(){return lower&&activeKey==='B2'&&!loadingFloor&&globalThis.Valet17}
 function tell(text){msg.textContent=text;msg.hidden=!text}
 function button(group,op,text,on,off){
  const b=document.createElement('button')
  b.textContent=text;b.dataset.op=op;b.classList.toggle('isOn',!!on);b.disabled=!!off;q(group).appendChild(b)
 }
 function display(){
  if(!car)return
  const s=car.state(),c=car.capabilities,v=s.lights,a=s.angles[car.side]
  q('.name small').textContent=car.bay+'   /   '+String(index+1).padStart(2,'0')+'   ·   08'
  q('.name b').textContent=car.name
  q('.colors').innerHTML=car.swatches.map((v,i)=>'<button title="'+car.colors[i]+'" aria-label="'+car.colors[i]+'" class="swatch '+(s.paint===i?'chosen':'')+'" data-op="p'+i+'"><i style="background:#'+v+'"></i></button>').join('')+'<div class="sub">'+s.color+'</div>'
  q('.main').replaceChildren();q('.lamp').replaceChildren()
  if(c.boarding)button('.main','ride',s.progress===1?'내리기':'타기',false,job||a>0)
  if(c.doors)button('.main','door',a>0?'문 닫기':'문 열기',false,job)
  button('.main','drive','왕복',false,job||!s.canDrive||!!s.steer)
  button('.main','turn','조향',!!s.steer,job)
  button('.main','look','시점')
  button('.lamp','head','전조·후미',v.head)
  button('.lamp','brake','제동',v.brake)
  if(c.indicators)button('.lamp','signal',v.hazard?'비상':v.left?'좌측':v.right?'우측':'깜빡이',v.left||v.right||v.hazard)
  if(c.reverse)button('.lamp','reverse','후진등',v.reverse)
  button('.lamp','reset','초기화',false,job)
 }
 function look(){
  const {position:p,yaw}=car.state(),aspect=innerWidth/innerHeight
  const span=Math.max(4.55,6.18/aspect),az=yaw+(aspect<.78?1.18:1.19),tilt=.62
  const shift=innerHeight<520?-.20*span*aspect:0
  finishInertia();armed=false;flight=null;view=-2;follow=null
  setPose([p[0]-.18+Math.cos(az)*shift,.87-span*(innerHeight<520?0:.107),p[2]+.36-Math.sin(az)*shift,az,tilt,span])
  dirty=true
 }
 function show(i){
  const api=live();if(!api||job)return
  index=(i+api.cars.length)%api.cars.length;car=api.cars[index]
  panel.hidden=false;ui.classList.add('open');start.hidden=true
  tell(car.capabilities.boarding?'':'원본에 온전한 실내가 없어 승하차를 지원하지 않습니다.')
  look();display()
 }
 function hide(){panel.hidden=true;ui.classList.remove('open');start.hidden=false}
 function cancel(){
  if(!job)return
  if(job.clean)job.clean()
  job=null
 }
 function animateCar(sec,step,clean){
  if(job)return
  if(paused){paused=false;toggles()}
  const token=job={clean};let t=0,prev=performance.now()
  display()
  function frame(now){
   if(!job||job!==token)return
   if(!live()||Valet17.get(car.bay)!==car){cancel();return}
   if(!paused)t=Math.min(1,t+Math.min(.09,Math.max(0,(now-prev)*.001))/sec)
   prev=now
   const good=step(t);dirty=true
   if(good===false){cancel();tell('옆 공간이 좁아 동작을 멈췄습니다.');display()}
   else if(t===1){job=null;display()}
   else requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 const smooth=t=>t*t*(3-2*t)
 function op(k){
  if(k==='close'){hide();return}
  if(!live())return
  if(k==='open'){if(job){panel.hidden=false;ui.classList.add('open');start.hidden=true;display()}else show(index);return}
  if(k==='next'||k==='prev'){if(!job)show(index+(k==='prev'?-1:1));else tell('동작이 끝나면 다음 차를 볼 수 있습니다.');return}
  const a=car,s=a.state(),l=s.lights,side=a.side
  tell('')
  if(k==='look')look()
  if(/^p\d+$/.test(k))a.setPaint(Number(k.slice(1)))
  if(k==='turn')a.setSteering(s.steer?0:.452)
  if(k==='head')a.setLights({head:!l.head,tail:!l.head})
  if(k==='brake'||k==='reverse')a.setLights({[k]:!l[k]})
  if(k==='signal')a.setLights({left:!l.left&&!l.right&&!l.hazard,right:l.left,hazard:l.right})
  if(k==='door'){
   const open=s.angles[side]>0
   animateCar(1.35,t=>{const actual=a.setOpen(side,open?1-smooth(t):smooth(t));if(!open&&t===1&&actual+1e-4<a.maxAngle)tell('옆 차와 거리를 두고 '+Math.round(actual*180/Math.PI)+'°까지 열었습니다.')},()=>a.setOpen(side,0))
  }
  if(k==='ride'){
   const out=s.progress===1
   animateCar(5.8,t=>a.setBoarding(out?1-t:t),()=>a.setSeated(out))
  }
  if(k==='drive'){
   look();target.x+=Math.sin(s.yaw)*.56;target.z+=Math.cos(s.yaw)*.56;size*=1.14;dirty=true
   const [x,,z]=s.position,yaw=s.yaw,reset=()=>{a.moveTo(x,z,yaw);a.setLights(l)}
   animateCar(4.5,t=>{
    const d=1.12*smooth(Math.min(1,t*2.27,(1-t)*2.27))
    a.setLights(t===1?l:{brake:t>.345&&t<.555||t>.9,reverse:a.capabilities.reverse&&t>.5})
    return a.moveTo(x+d*Math.sin(yaw),z+d*Math.cos(yaw),yaw)
   },reset)
  }
  if(k==='reset'){
   a.setBoarding(null);a.setOpen(1,0);a.setOpen(-1,0);a.setSteering(0);a.setDistance(0);a.setPaint(0)
   a.setLights({head:0,tail:0,brake:0,hazard:0,left:0,right:0,reverse:0})
  }
  dirty=true;display()
 }
 ui.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)op(b.dataset.op)})
 for(const k of ['pointerdown','pointerup','touchstart','wheel'])ui.addEventListener(k,e=>e.stopPropagation())
 addEventListener('focusValet17',e=>{if(live()){const i=Valet17.cars.findIndex(c=>c.bay===e.detail);if(i>=0)show(i)}})
 new MutationObserver(()=>{if(document.body.dataset.floor!=='B2'){cancel();hide();car=null}}).observe(document.body,{attributes:true,attributeFilter:['data-floor']})
 if(args.has('valet')&&!args.has('pose')&&!args.has('level'))window.ready.then(async ok=>{
  if(!ok)return
  if(!await enterFloor('B2'))return
  const bay=args.get('valet').replace(/^E-/i,'')
  const i=Valet17.cars.findIndex(c=>c.bay==='E-'+bay);show(Math.max(i,0))
 })
})()

