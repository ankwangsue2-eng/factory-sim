// Additional portrait drill, not part of the R5/R6 throughput comparison.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const pw=require(process.env.PW_MODULE||'playwright'),base=path.resolve(__dirname,'..'),file=path.join(base,'index.html')
;(async()=>{
 const browser=await pw.chromium.launch({channel:'chrome',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 const result={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),errors:[],resolution:{}}
 try{
  const context=await browser.newContext({offline:true,isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:3,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36'})
  const p=await context.newPage()
  p.on('pageerror',e=>result.errors.push(e.stack))
  p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')result.errors.push(m.text().slice(0,300))})
  const cdp=await context.newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  await p.goto(pathToFileURL(file).href)
  await p.waitForFunction(()=>!!window.ready)
  await p.evaluate(()=>window.ready)
  // Observe the depth-textured target actually bound by B5, independently
  // of the numbers reported by the bake allocator. Do not read image pixels.
  await p.evaluate(()=>{
   const bind=R.setRenderTarget
   R.setRenderTarget=function(target,...args){
    const value=bind.call(this,target,...args)
    if(lower&&target?.depthTexture&&target!==rt)
     window.lastB5Target=[target.width,target.height,target.samples]
    return value
   }
   window.restoreBinding=()=>{R.setRenderTarget=bind}
  })
  const check=async(key,b5=false,w=390,h=844,device=3)=>{
   const a=result.resolution[key]=await p.evaluate(async()=>{
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
    const gl=R.getContext()
    return {viewport:[innerWidth,innerHeight],deviceDpr:devicePixelRatio,dpr:R.getPixelRatio(),canvas:[el.width,el.height],
     drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],lower,span:size,
     target:lower?window.lastB5Target:[rt.width,rt.height,rt.samples],bake:lower?boot.stats.bake:null}
   })
   const d=Math.min(2,device),x=Math.floor(w*d),y=Math.floor(h*d)
   if(a.lower!==b5||a.viewport[0]!==w||a.viewport[1]!==h||a.deviceDpr!==device||a.dpr!==d||
      a.canvas[0]!==x||a.canvas[1]!==y||a.drawingBuffer[0]!==x||a.drawingBuffer[1]!==y||
      !a.target||a.target[0]!==x||a.target[1]!==y||a.target[2]||
      (b5&&(!a.bake||a.bake.width!==x||a.bake.height!==y||a.bake.scale!==1||a.bake.samples)))
    result.errors.push('Expected full static target, canvas and DPR at '+key)
  }
  // Replay a slow sweep and a stop without changing hardware throughput
  // measurements or including this synthetic probe in the FPS windows.
  const pressure=async(key)=>{
   const probe=await p.evaluate(()=>{
    const read=()=>[el.width,el.height,...(lower?window.lastB5Target.slice(0,2):[rt.width,rt.height]),R.getPixelRatio(),clarity.scale]
    const initial=read(),t=performance.now()
    for(let j=0;j<16;j++)clarity.sample(t+j*45,true)
    if(lower)drawB5(0);else draw()
    const low=read()
    clarity.sample(t+900,false)
    if(lower)drawB5(0);else draw()
    return {initial,low,final:read(),gl:R.getContext().getError()}
   })
   result[key]=probe
   if(probe.initial.join()!=[780,1688,780,1688,2,1].join()||probe.low.join()!=[780,1688,585,1266,2,.75].join()||
      probe.initial.join()!=probe.final.join()||probe.gl)result.errors.push('Resolution pressure '+key)
  }
  await check('day')
  await pressure('outdoorSlow')
  for(let i=0;i<4;i++)await p.locator('#plus').tap()
  await p.locator('[data-k="0"]').waitFor({state:'visible'})
  await check('floors')
  await p.locator('[data-k="0"]').tap()
  await p.waitForFunction(()=>!!window.B5&&!loadingFloor&&lower&&!!window.b5Quality&&!!state.b5,null,{timeout:85000})
  await check('pit',true)
  const stats=await p.evaluate(async()=>{
   const frame=()=>new Promise(requestAnimationFrame)
   let t=await frame(),n=0,end=t,initial=B5.free,first=state.fr
   while(end-t<3500){end=await frame();n++}
   const gl=R.getContext()
   const frames=state.fr-first
   return {environment:'Chrome, Android 14 UA, 390x844 DPR3, 4x CPU, PC GPU',fps:1000*frames/(end-t),frames,raf:n,elapsedMs:end-t,initial,free:B5.free,observed:vacancy(b5Time),current:b5Time,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),startup:state.b5Startup,b5:state.b5,boot:boot.stats,gl:gl.getError(),fullQA:window.b5Quality.full}
  })
  Object.assign(result,stats)
  if(stats.frames<2||stats.frames>stats.raf+1||stats.free!==stats.observed||stats.gl||stats.boot.gpuLost||stats.fullQA||stats.boot.maxTexture>2048||stats.boot.bake.samples)result.errors.push('Mobile budgets / vacancy')
  for(let i=0;i<9;i++)await p.locator('#plus').tap()
  await p.waitForFunction(()=>!dirty&&lower&&size<=16&&boot.stats.bake?.scale===1)
  await check('zoom',true)
  if(result.resolution.zoom.span>=result.resolution.pit.span)result.errors.push('B5 zoom')
  result.zoom=await p.evaluate(async()=>{
   const frame=()=>new Promise(requestAnimationFrame)
   const start=await frame(),first=state.fr
   let end=start
   while(end-start<3500)end=await frame()
   const frames=state.fr-first
   return {frames,elapsedMs:end-start,fps:1000*frames/(end-start),gl:R.getContext().getError(),free:B5.free,observed:vacancy(b5Time)}
  })
  if(result.zoom.frames<2||result.zoom.gl||result.zoom.free!==result.zoom.observed)result.errors.push('B5 zoom render')
  await pressure('basementSlow')
  // A fractional DPR below two catches a hard-coded 2x canvas.
  const orient=async(w,h,d)=>{
   await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:true,deviceScaleFactor:d})
   try{await p.waitForFunction(([w,h,d])=>innerWidth===w&&innerHeight===h&&devicePixelRatio===d&&!dirty,[w,h,d],{timeout:8000})}
   catch(e){console.error('orientation',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,dirty,el.width,el.height,document.documentElement.clientWidth,visualViewport.width,visualViewport.height]));throw e}
  }
  await orient(844,390,1.5)
  await check('landscape',true,844,390,1.5)
  await orient(390,844,3)
  await check('portrait',true)
  await p.evaluate(()=>window.restoreBinding())
  await p.locator('.fvout').tap()
  await p.waitForFunction(()=>!lower&&!loadingFloor&&!dirty)
  await check('return')
  await orient(844,390,1.5)
  await check('outdoorLandscape',false,844,390,1.5)
  console.log({fps:result.fps,zoom:result.zoom.fps,entry:stats.startup,errors:result.errors})
 }catch(e){result.errors.push(e.stack);console.error(e.stack)}
 finally{await browser.close();fs.writeFileSync(path.join(__dirname,'mobile-floor.json'),JSON.stringify(result,null,2))}
 if(result.errors.length)process.exitCode=1
})()
