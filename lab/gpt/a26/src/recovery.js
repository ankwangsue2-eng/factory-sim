// The same file can open inside a previewer or from local storage.
// Only create the renderer on a genuine WebGL 2 context.
window.R6Health=(()=>{
 const safe=location.hash==='#r6-safe',box=document.getElementById('recover')
 const title=document.getElementById('recoveryTitle'),detail=document.getElementById('recoveryDetail')
 const retry=document.getElementById('retry'),back=document.getElementById('keepSurface')
 const ctx={safe,lost:false,stopped:false,stage:'시작',onRestored:null,gl:null,spot:null,again:null}
 // 그래픽이 끊겨 스스로 새로고침할 때 지금 층·보는 자리·시각을 적어 두고, 다시 열리면 그대로 이어감(12/27).
 // 먼저 늘 제자리에서 되살림. 크롬은 끊긴 주소의 3D 를 2분쯤 막아서, 새로고침하면 도리어 3D 를 못 얻음(도안팀 12/28 저녁).
 // 새로고침은 되살아나는 소식이 30초 동안 없거나 제자리 되살리기가 실패했을 때만, 3분에 한 번(12/28: 전에는 영영 멈춰 뒤의 모든 층이 죽었음),
 // 3분 안에 5번째 끊기면 저절로 하는 일은 그만두고 안내와 '다시 시도' 를 보임(&again45=0 이면 새로고침 안 함)
 const keep45='ans45:again:'+location.pathname,off45=/[?&]again45=0(&|$)/.test(location.search)
 let last45=null,mend45=0
 try{last45=JSON.parse(sessionStorage.getItem(keep45))}catch{}
 if(last45?.open){ctx.again=last45.spot;last45.open=0;try{sessionStorage.setItem(keep45,JSON.stringify(last45))}catch{}}
 function again45(why){
  if(off45||ctx.reloading)return !!ctx.reloading
  if(last45&&Date.now()-last45.at<180000)return false
  let spot=null
  try{spot=ctx.spot?.()||ctx.again}catch{}
  try{sessionStorage.setItem(keep45,JSON.stringify({at:Date.now(),open:1,why:String(why).slice(0,200),spot}))}catch{return false}
  ctx.reloading=true;ctx.stopped=true;disarm();clearTimeout(timer)
  boot.stats.reload45=String(why)
  show('화면을 다시 여는 중','보던 층과 시각을 기억해 두었습니다. 잠시만 기다려 주세요.');retry.hidden=true
  setTimeout(()=>location.reload(),60)
  return true
 }
 // 끊긴 때를 적어 둠(새로고침해도 이어 셈)
 const keep46='ans46:lost:'+location.pathname
 let falls=[]
 try{falls=JSON.parse(sessionStorage.getItem(keep46))||[]}catch{}
 const recent=()=>falls.filter(t=>Date.now()-t<180000).length
 function fell(){falls=falls.filter(t=>Date.now()-t<180000);falls.push(Date.now());try{sessionStorage.setItem(keep46,JSON.stringify(falls))}catch{}}
 // 되살아날 때까지 기다림(끊긴 사이에 층을 누른 사람도 그 층이 열리게)
 ctx.settled=async()=>{while(ctx.lost&&!ctx.stopped&&!ctx.reloading)await new Promise(r=>setTimeout(r,120));return !ctx.stopped}
 // 멈춘 뒤 사람이 층을 누르면 그 층으로 새로 엶(누를 때만이라 되풀이되지 않음)
 ctx.reopen=floor=>{
  if(ctx.reloading)return
  let spot=null
  try{spot=ctx.spot?.()||ctx.again}catch{}
  if(!spot||spot.floor!==floor)spot={floor,minute:spot?.minute,speed:spot?.speed,easy:spot?.easy}
  try{sessionStorage.setItem(keep45,JSON.stringify({at:Date.now(),open:1,why:'멈춘 뒤 층 누름',spot}));sessionStorage.removeItem(keep46)}catch{}
  ctx.reloading=true;ctx.stopped=true;disarm();clearTimeout(timer)
  show('화면을 다시 여는 중','잠시만 기다려 주세요.');retry.hidden=true
  setTimeout(()=>location.reload(),60)
 }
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
   if(document.hidden||ctx.stopped||!active||ctx.lost)return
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
 function recover(why){
  if(ctx.stopped)return
  if(document.hidden){document.addEventListener('visibilitychange',()=>{if(ctx.lost)recover(why)},{once:true});return}/* 가려진 창에서 새로고침하면 3D 를 못 얻는 폰이 있음 */
  if(again45(why?.message||why||'그래픽 연결 끊김'))return
  ctx.asleep=true/* 끊김 때문에 멈춘 것: 늦게라도 되살아나면 이어 감 */
  halt(Error('그래픽 연결이 끊겼습니다. 다른 3D 탭을 닫은 뒤 다시 시도해 주세요.'))
 }
 ctx.failure=(e,name)=>{
  if(ctx.stopped)return
  if(ctx.lost||ctx.gl?.isContextLost?.())return/* 끊긴 동안의 오류는 끊김 탓(끊김 소식보다 오류가 먼저 올 때도 있음): 되살아날 때(또는 15초 뒤) 한꺼번에 다룸 */
  // 막 되살린 뒤에 난 오류는 그래픽 탓이므로 한 번 새로 엶
  if(performance.now()<mend45&&again45(e?.message||e))return
  halt(e)
 }
 function halt(e){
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
 // 크롬이 끊긴 주소의 3D 를 2분쯤 막아 둔 때: 새로고침을 되풀이하지 않고 이 화면에서 5초마다 작은 판으로 물어보다, 풀리면 한 번만 새로 엶(3분까지)
 if(!ctx.gl&&(ctx.again||recent())){
  const since=Date.now()
  ctx.stopped=ctx.reloading=true;disarm()
  show('화면을 다시 여는 중','그래픽이 다시 켜지기를 기다리고 있습니다. 2분쯤 걸릴 수 있습니다.\n바로 보려면 브라우저의 새로고침을 눌러 주세요.');retry.hidden=true
  const ask=()=>{
   let ok=null
   if(!document.hidden)try{ok=document.createElement('canvas').getContext('webgl2')}catch(e){}
   if(ok){try{sessionStorage.setItem(keep45,JSON.stringify({at:Date.now(),open:1,why:'3D 막힘이 풀림',spot:ctx.again}))}catch{};location.reload();return}
   if(Date.now()-since>180000){retry.hidden=false;detail.textContent='그래픽이 아직 켜지지 않습니다. 브라우저를 껐다가 다시 열어 주세요.'}
   setTimeout(ask,5000)
  }
  setTimeout(ask,4000)
  if(document.readyState==='loading')document.write('<template id="disabled3D">')
  return ctx
 }
 if(!ctx.gl){
  ctx.stopped=true;disarm()
  show('3D 화면을 시작할 수 없습니다','WebGL 2를 사용할 수 없습니다. ZIP을 먼저 풀고 최상위 index.html을 Chrome이나 Edge에서 열어 주세요. 기기에서 그래픽 가속이 꺼져 있는지도 확인해 주세요.')
  document.getElementById('status').textContent='WebGL 2 사용 불가'
  // Keep uninitialised application code inert, so a failed context does
  // not produce cascading errors. This inline script runs during parsing.
  if(document.readyState==='loading')document.write('<template id="disabled3D">')
  return ctx
 }
 let soon=false,turn=0
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();turn++
  if(ctx.stopped&&!ctx.asleep||ctx.reloading)return
  soon=soon||performance.now()<mend45
  ctx.lost=true;fell()
  show('그래픽 연결 복구 중','3D 그래픽 연결이 끊겨 화면을 복원하고 있습니다.')
  // 그래픽카드가 다시 켜지는 데 15초 넘게 걸리는 일이 있음(도안팀 12/28). 기다리는 편이 새로고침보다 나음
  clearTimeout(timer);timer=setTimeout(recover,30000,'되살아나지 않음')
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  clearTimeout(timer)
  if(ctx.reloading||ctx.stopped&&!ctx.asleep)return
  ctx.asleep=ctx.stopped=false
  const my=++turn
  requestAnimationFrame(async()=>{
   if(my!==turn||ctx.reloading||ctx.gl.isContextLost())return/* 또 끊김: 그 끊김이 이어서 다룸 */
   if(recent()>=5){ctx.asleep=false;halt(Error('그래픽 연결이 짧은 사이 여러 번 끊겼습니다. 다른 3D 탭이나 앱을 닫고 다시 시도해 주세요.'));return}
   // 첫 화면도 뜨기 전에 끊긴 것만 새로 엶. 층을 여는 도중이거나 곧 또 끊긴 것도 제자리에서 되살림
   if(!ctx.onRestored&&again45('첫 화면 여는 중 끊김'))return
   if(soon)await new Promise(r=>setTimeout(r,Math.min(6000,1500*recent())))/* 막 끊긴 그래픽카드에 숨 돌릴 틈: 끊길수록 길게 */
   if(my!==turn||ctx.reloading||ctx.gl.isContextLost())return
   if(!ctx.onRestored){halt(Error('그래픽 연결이 끊겼습니다. 다른 3D 탭을 닫은 뒤 다시 시도해 주세요.'));return}
   soon=false;ctx.lost=false;mend45=performance.now()+20000
   ctx.mending=true
   try{
    if(await ctx.onRestored(()=>my===turn&&!ctx.lost&&!ctx.stopped)===false)return/* 그 층만 못 열어 바깥으로 나온 것: 안내가 떠 있음 */
    if(my!==turn||ctx.lost||ctx.stopped)return
    box.hidden=true;mend45=performance.now()+20000
    boot.stats.restored45=(boot.stats.restored45||0)+1
   }catch(e){if(my===turn&&!ctx.lost&&!ctx.gl.isContextLost()&&!ctx.stopped&&!again45(e?.message||e))halt(e)}
   finally{if(my===turn)ctx.mending=false}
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
// 새로고침 직후 아직 다 읽기 전에 층을 부르면(검사·단추) 오류로 버리지 않고, 준비되면 이어서 엶(12/29). 아래쪽의 진짜 enterFloor 가 이 자리를 덮어씀
window.enterFloor=async function wait46(k){
 while(window.enterFloor===wait46||!window.ready){
  if(R6Health.stopped&&!R6Health.reloading)return null/* 3D 를 못 켠 화면 */
  await new Promise(r=>setTimeout(r,80))
 }
 return window.enterFloor(k)
}
