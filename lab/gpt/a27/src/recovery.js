// The same file can open inside a previewer or from local storage.
// Only create the renderer on a genuine WebGL 2 context.
window.R6Health=(()=>{
 const safe=location.hash==='#r6-safe',box=document.getElementById('recover')
 const title=document.getElementById('recoveryTitle'),detail=document.getElementById('recoveryDetail')
 const retry=document.getElementById('retry'),back=document.getElementById('keepSurface')
 const ctx={safe,lost:false,stopped:false,stage:'시작',onRestored:null,gl:null}
 function show(head,text,allowBack=false){
  title.textContent=head;detail.textContent=text;box.hidden=false
  back.hidden=!allowBack
  const load=document.getElementById('load');if(load)load.hidden=true
 }
 const status=document.getElementById('status')
 let alarm=0,active=false,phase='그래픽 장치 연결',start=0,limit=0,timer
 const store='ans18:opening:'+location.pathname+location.search
 function note(value){
  try{if(value)sessionStorage.setItem(store,value);else sessionStorage.removeItem(store)}catch{}
 }
 let previous
 try{previous=sessionStorage.getItem(store)}catch{}
 if(previous)boot.stats.interrupted=previous
 function info(){return (ctx.stage===phase?phase:ctx.stage+' · '+phase)+' ('+Math.round((performance.now()-start)/1000)+'초)'}
 function disarm(){
  active=false;clearTimeout(alarm);note('')
  const bar=document.getElementById('progress18');if(bar)bar.hidden=true
 }
 function arm(){
  clearTimeout(alarm);start=performance.now()
  if(!active||document.hidden||ctx.stopped)return
  alarm=setTimeout(()=>{
   if(document.hidden||ctx.stopped||!active)return
   ctx.failure(Error('이 단계에서 '+Math.round(limit/1000)+'초 동안 응답이 없습니다. '+(/자료|파일|사진|글꼴/.test(phase)?'연결 상태와 packs 폴더를 확인해 주세요.':'다시 시도하면 그래픽 메모리 사용량을 줄여 엽니다.')))
  },limit)
 }
 ctx.watch=(label,ms=20000)=>{
  if(ctx.stopped)throw Error('열기 중단')
  phase=label;ctx.phase=phase;active=true;limit=ms;arm();note(ctx.stage+' · '+phase)
  status.textContent=phase.startsWith(ctx.stage)?phase:ctx.stage+' · '+phase
  window.Loader18?.progress?.(phase)
  boot.stats.phases??=[];boot.stats.phases.push([ctx.stage,label,Math.round(start)])
 }
 ctx.pulse=()=>{if(active)arm()}
 ctx.done=disarm
 document.addEventListener('visibilitychange',arm)
 window.addEventListener('pagehide',disarm)
 window.addEventListener('pageshow',e=>{if(e.persisted&&(ctx.opening||!boot.stats.fullMs))ctx.watch(phase,limit)})
 back.onclick=()=>{box.hidden=true}
 retry.onclick=()=>{
  const u=new URL(location.href)
  if(ctx.failedFloor&&!u.searchParams.has('valet')&&!u.searchParams.has('pose'))u.searchParams.set('level',ctx.failedFloor)
  if(safe&&u.href===location.href){location.reload();return}
  u.hash='r6-safe'
  if(u.search===location.search){location.hash=u.hash;location.reload()}else location.replace(u.href)
 }
 function recover(){
  if(ctx.stopped)return
  ctx.failure(Error('그래픽 연결이 끊겼습니다. 다른 3D 탭을 닫은 뒤 다시 시도해 주세요.'))
 }
 ctx.failure=(e,name)=>{
  if(ctx.stopped)return
  const raw=String(e?.message||e||'알 수 없는 오류').slice(0,230)
  const msg=/WebGL context lost/i.test(raw)?'그래픽 연결이 끊겼습니다. 다른 3D 탭을 닫고 다시 시도하면 그래픽 메모리 사용량을 줄여 엽니다.':/out of memory/i.test(raw)?'그래픽 메모리가 부족합니다. 다른 탭을 닫고 다시 시도해 주세요.':raw
  const step=info();ctx.stopped=true;disarm();status.textContent='열기 중단'
  boot.stats.failure={step,msg}
  show('모형을 열지 못했습니다',step+'\n'+msg)
 }
 ctx.floorError=(e,key,step)=>{
  ctx.failedFloor=key;disarm()
  show(key+'을 열지 못했습니다',step+'\n'+String(e?.message||e).slice(0,220),true)
 }
 addEventListener('unhandledrejection',e=>{if(active&&e.reason)ctx.failure(e.reason)})
 // If the OS killed a loading tab, its pagehide handler could not run.
 // Recover the last *observed* phase without guessing that the GPU crashed.
 if(previous&&!safe){
  ctx.stopped=true
  status.textContent='이전 로딩 중단'
  show('이전 열기가 중단됐습니다','마지막으로 확인된 단계는 '+previous+'입니다. 다시 시도하면 그래픽 메모리 사용량을 줄여 엽니다.')
  note('')
  if(document.readyState==='loading')document.write('<template id="disabled3D">')
  return ctx
 }
 ctx.watch(phase)
 const canvas=document.createElement('canvas')
 try{ctx.gl=canvas.getContext('webgl2',{alpha:true,antialias:!boot.mobile,powerPreference:boot.mobile?'default':'high-performance'})}catch(e){}
 if(!ctx.gl){
  ctx.stopped=true;disarm()
  show('3D 화면을 시작할 수 없습니다','WebGL 2를 사용할 수 없습니다. ZIP을 먼저 풀고 최상위 index.html을 Chrome이나 Edge에서 열어 주세요. 기기에서 그래픽 가속이 꺼져 있는지도 확인해 주세요.')
  document.getElementById('status').textContent='WebGL 2 사용 불가'
  // Keep uninitialised application code inert, so a failed context does
  // not produce cascading errors. This inline script runs during parsing.
  if(document.readyState==='loading')document.write('<template id="disabled3D">')
  return ctx
 }
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(ctx.stopped)return
  ctx.lost=true
  if(ctx.opening||!ctx.onRestored){recover();return}
  show('그래픽 연결 복구 중','3D 그래픽 연결이 끊겨 화면을 복원하고 있습니다.')
  clearTimeout(timer);timer=setTimeout(recover,3000)
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  clearTimeout(timer)
  if(ctx.stopped)return
  requestAnimationFrame(()=>{
   try{if(ctx.opening||!ctx.onRestored)return recover()
    ctx.onRestored();ctx.lost=false;box.hidden=true
   }catch(e){recover()}
  })
 })
 window.addEventListener('error',e=>{if(e.error&&!ctx.stopped&&!ctx.lost)ctx.failure(e.error)})
 return ctx
})()
if(!Object.hasOwn)Object.defineProperty(Object,'hasOwn',{configurable:true,writable:true,value:(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key)})
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value:function(i){return this[i<0?this.length+i:i]}})
if(!Array.prototype.findLast)Object.defineProperty(Array.prototype,'findLast',{configurable:true,writable:true,value:function(fn,that){for(let i=this.length-1;i>=0;i--)if(fn.call(that,this[i],i,this))return this[i]}})
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect){
 CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){
  r=Math.max(0,Math.min(Number(r)||0,w/2,h/2))
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r)
  this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()
 }
}
