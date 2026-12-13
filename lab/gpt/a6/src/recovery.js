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
 back.onclick=()=>{box.hidden=true}
 function restart(){
  try{location.hash='r6-safe'}catch(e){}
  location.reload()
 }
 retry.onclick=restart
 let scheduled=false,timer
 function recover(){
  if(scheduled)return
  scheduled=true;ctx.stopped=true
  if(!safe){
   show('그래픽 연결을 다시 준비합니다','메모리 사용량을 낮춰 한 번 더 엽니다.')
   setTimeout(restart,250)
  }else show('그래픽 연결이 끊겼습니다','다른 3D 탭을 닫고 다시 시도하세요. 앱 미리보기에서는 압축을 풀고 index.html을 Chrome에서 여세요.')
 }
 ctx.failure=(e,name=ctx.stage)=>{
  if(ctx.lost){if(ctx.opening||!ctx.onRestored)recover();return}
  const msg=String(e?.message||e||'').slice(0,180)
  if(/GPU 준비|WebGL link|WebGL context|out of memory/i.test(msg)){recover();return}
  ctx.stopped=true
  show('모형을 열지 못했습니다',name+' · '+msg)
 }
 ctx.floorError=e=>show('지하5를 준비하지 못했습니다','지상 화면으로 돌아왔습니다. '+String(e?.message||e).slice(0,130),true)
 const canvas=document.createElement('canvas')
 try{ctx.gl=canvas.getContext('webgl2',{alpha:true,antialias:!boot.mobile,powerPreference:boot.mobile?'default':'high-performance'})}catch(e){}
 if(!ctx.gl){
  ctx.stopped=true
  show('3D 화면을 시작할 수 없습니다','WebGL 2를 사용할 수 없습니다. ZIP을 먼저 풀고 최상위 index.html을 Chrome이나 Edge에서 열어 주세요. 기기에서 그래픽 가속이 꺼져 있는지도 확인해 주세요.')
  document.getElementById('status').textContent='WebGL 2 사용 불가'
  // Keep uninitialised application code inert, so a failed context does
  // not produce cascading errors. This inline script runs during parsing.
  if(document.readyState==='loading')document.write('<template id="disabled3D">')
  return ctx
 }
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  ctx.lost=true
  show('그래픽 연결 복구 중','잠시 후 화면을 다시 그립니다.')
  if(ctx.opening||!ctx.onRestored){recover();return}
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
