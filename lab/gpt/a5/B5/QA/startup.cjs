// Run locally with Node + Playwright. Touch emulation reports desktop GPU timing.
const pw=require(process.env.PW_MODULE||'playwright'),fs=require('fs'),url=require('url'),path=require('path')
const dir=path.resolve(process.argv[2]||__dirname)
const report={pass:false,cases:[],errors:[],warnings:[]}
;(async()=>{
 const browser=await pw.chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader']})
 try{
 for(const [mobile,debug,noKHR] of [[true,false,false],[true,true,false],[true,false,true],[false,true,false]]){
 const viewport=mobile?{width:390,height:844}:{width:1280,height:800}
 const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1,offline:true})
 p.on('pageerror',e=>report.errors.push(String(e.stack).slice(0,385)))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))report[m.type()+'s'].push(m.text().slice(0,385))})
 await p.addInitScript(noKHR=>{
  window.reads=0;window.texMax=0
  const desc=CanvasRenderingContext2D.prototype,orig=desc.getImageData
  desc.getImageData=function(...args){reads++;return orig.apply(this,args)}
  const gl=WebGL2RenderingContext.prototype
  const ext=gl.getExtension
  if(noKHR)gl.getExtension=function(name){return name==='KHR_parallel_shader_compile'?null:ext.call(this,name)}
  for (const key of ['texStorage2D','texImage2D']){
   const original=gl[key]
   gl[key]=function(...a){
    const im=a.at(-1)
    const sz=key==='texStorage2D'||a.length>6?[a[3],a[4]]:[im?.width,im?.height]
    texMax=Math.max(texMax,+sz[0]||0,+sz[1]||0)
    return original.apply(this,a)
   }
  }
 },noKHR)
 await p.goto(url.pathToFileURL(path.resolve(__dirname,'../index.html')).href+(debug?'?debug':''))
 await p.waitForFunction(()=>window.boot?.stats?.firstMs)
 await p.evaluate(()=>{preset(9)})
 await p.waitForFunction(()=>window.boot?.stats?.fullMs&&window.boot.stats.threeSecondTimerMs,null,{timeout:25000})
 const data=await p.evaluate(async()=>{
  await window.ready; paused=true
  const before=reads,gl=R.getContext()
  select(6);draw(.13);const full=base.calls+R.info.render.calls
  select(9);draw(.13);const close=base.calls+R.info.render.calls
  return {reads:before,texMax,stats:boot.stats,passed:quality.pass,errors:quality.errors,logo:quality.architecture.logo.texture,gl:gl.getError(),full,close,signErrors:signAudit().errors.slice(0,4)}
 })
 const s=data.stats
 const pass=data.passed&&!data.errors.length&&!data.gl&&!data.signErrors.length&&s.mobile===mobile&&s.heavyChecks===debug&&
   (debug?data.reads>0:data.reads===0)&&!s.gpuLost&&s.firstDraw.calls===1&&s.firstPaintMs<s.fullMs&&s.threeSecondTimerMs>0&&
   s.frames>15&&s.planFrames>1&&(!mobile||data.texMax<=2048&&!s.msaa&&s.bake.samples===0&&s.bake.scale===.5)&&
   (s.parallel?!noKHR&&s.prelinked>0&&s.polls>0:true)&&data.full<=60
 report.cases.push({mobile,debug,noKHR,pass,...data})
 console.log(mobile,debug,noKHR,pass,s.firstMs,s.fullMs,data.reads,data.texMax,s.threeSecondTimerMs,s.maxGap)
 await p.close()
 }
 report.pass=!report.errors.length&&report.cases.length===4&&report.cases.every(c=>c.pass)
 }finally{
  await browser.close()
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(path.join(dir,'startup.json'),JSON.stringify(report,null,2))
  if(!report.pass)process.exitCode=1
 }
})().catch(e=>{console.error(e);process.exitCode=1})
