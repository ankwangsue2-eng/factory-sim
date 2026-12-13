// Offline R5 vs R6 timing. Uses the real startup API and requestAnimationFrame
// loop. A fresh browser profile is created for every sample. No debug mode.
'use strict'
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process')
const args=process.argv.slice(2)
if(args.includes('--help')){
 console.log('node QA/start.cjs [output-dir] [mobile|desktop|both] [quick|trials=N] [R5|R6] [swift] [cpu2d]')
 console.log('Defaults: both devices, 3 paired cold browser runs, 3600ms/pose. Quick: 1 pair, 1200ms/pose.')
 console.log('Set MODEL5, MODEL6 to the two build directories or their index.html. CHROME and PW_MODULE are optional.')
 process.exit(0)
}
function browserAPI(){
 if(process.env.PW_MODULE)return require(process.env.PW_MODULE)
 try{return require('playwright')}catch{
  const mod=execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim()
  return require(mod)
 }
}
const {chromium}=browserAPI(),has=x=>args.includes(x)
if(has('photo'))throw Error('Timing only. Use the in-app browser for photographs.')
const folder=args.find(v=>!['mobile','desktop','both','quick','R5','R6','swift','cpu2d'].includes(v)&&!v.startsWith('trials='))
const out=path.resolve(folder||__dirname)
const quick=has('quick'),ms=quick?1200:3600
const trials=Number(args.find(v=>v.startsWith('trials='))?.split('=')[1]||(quick?1:3))
if(!Number.isInteger(trials)||trials<1)throw Error('Positive integer trials=N required')
const devices=has('mobile')?['mobile']:has('desktop')?['desktop']:['mobile','desktop']
const builds=has('R6')?['R6']:has('R5')?['R5']:['R5','R6']
const files={},digest={}
for(const k of builds){
 const folder=path.resolve(k==='R6'?process.env.MODEL6||process.env.MODEL||path.join(__dirname,'..'):process.env.MODEL5||path.join(__dirname,'../../a5'))
 files[k]=folder.toLowerCase().endsWith('.html')?folder:path.join(folder,'index.html')
 if(!fs.existsSync(files[k]))throw Error('Missing '+k+' standalone. Set MODEL'+k[1]+' or run the single build with '+(k==='R5'?'R6':'R5'))
 digest[k]=createHash('sha256').update(fs.readFileSync(files[k])).digest('hex')
}
if(builds.length>1&&digest.R5===digest.R6)throw Error('Identical R5/R6 files')
fs.mkdirSync(out,{recursive:true})
const executablePath=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const flags=['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']
if(has('cpu2d'))flags.push('--disable-accelerated-2d-canvas')
if(has('swift'))flags.push('--use-angle=swiftshader')
const launch={headless:true,args:flags,...(fs.existsSync(executablePath)?{executablePath}:{})}
const configurations={
 mobile:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36'},
 desktop:{viewport:{width:1280,height:800},isMobile:false,hasTouch:false,deviceScaleFactor:1}
}
// Track the 3s heartbeat independently of the page. Measure real WebGL sizes,
// including render targets allocated outside the application's texture helper.
function initProbe(){
 const s=window.probe={gl:{max:0,large:[],count:0},long:[],timer:null,frames:0,pulse3000:null}
 const t=performance.now()
 setTimeout(()=>{s.timer=performance.now()-t;s.pulse3000=s.frames},3000)
 function pulse(){s.frames++;if(s.pulse3000===null)requestAnimationFrame(pulse)}
 requestAnimationFrame(pulse)
 new PerformanceObserver(l=>{for(const e of l.getEntries())s.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask'})
 for(const k of ['texImage2D','texStorage2D','texSubImage2D','renderbufferStorage','renderbufferStorageMultisample']){
  const p=WebGL2RenderingContext.prototype,fn=p[k]
  p[k]=function(...a){
   let [w,h]=k==='texSubImage2D'?[a[4],a[5]]:k==='renderbufferStorage'?[a[2],a[3]]:[a[3],a[4]]
   if((k==='texImage2D'&&a.length===6)||(k==='texSubImage2D'&&a.length===7)){
    const i=a[a.length-1];w=i?.width;h=i?.height
   }
   if(Number(w)&&Number(h)){
    const max=Math.max(w,h);s.gl.max=Math.max(s.gl.max,max);s.gl.count++
    if(max>=2048)s.gl.large.push([k,w,h])
   }
   return fn.apply(this,a)
  }
 }
}
// Executed as a single closure in the normal page. The motion simulation,
// renderer, frame callback and exposure are never patched or paused.
async function measure(ms){
 const frame=()=>new Promise(requestAnimationFrame),sleep=t=>new Promise(r=>setTimeout(r,t))
 await window.ready
 if(!boot.stats.fullMs||!boot.stats.firstPaintMs)throw Error('Missing boot timings after window.ready')
 const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const resolution={viewport:[innerWidth,innerHeight],deviceDpr:devicePixelRatio,dpr:R.getPixelRatio(),
  drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],firstRT:[rt.width,rt.height,rt.samples]}
 while(!boot.stats.threeSecondTimerMs||window.probe.timer===null)await sleep(30)
 const info={
  renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),boot:boot.stats,probe:window.probe,
  checks:window.quality?.errors||state.errors,fullAudit:!!window.quality?.counts||!!window.quality?.full,
  resolution,canvas:[el.width,el.height],rt:[rt.width,rt.height,rt.samples],
  paints:performance.getEntriesByType('paint').map(e=>[e.name,e.startTime]),rates:[]
 }
 const overview=[307,9.5,3,.53,.589,Math.max(218,286*innerHeight/innerWidth)]
 const crossing=[299,2.1,89.5,-.61,.62,Math.max(28,24*innerHeight/innerWidth)]
 function pose(v){
  const [x,y,z,az,el,span]=v
  target.set(x,y,z)
  if(typeof ctl!=='undefined'&&ctl.target!==target)ctl.target.copy(target)
  angle=az;pitch=el;size=span;updateCamera();dirty=true
 }
 const round=x=>+x.toFixed(4)
 function camera(){
  const offset=cam.position.clone().sub(target)
  return [...target.toArray(),Math.atan2(offset.x,offset.z),Math.atan2(offset.y,Math.hypot(offset.x,offset.z)),(cam.top-cam.bottom)/cam.zoom].map(round)
 }
 function checkCamera(expected){
  const actual=camera()
  if(!cam.isOrthographicCamera||actual.some((x,i)=>!Number.isFinite(x)||Math.abs(x-expected[i])>.01))
   throw Error('Unexpected camera: '+JSON.stringify(actual)+' vs '+JSON.stringify(expected))
  return actual
 }
 function distance(){return [traffic.walkers,traffic.cars].map(a=>a.reduce((t,v)=>t+v.dist,0))}
 async function sample(name,v,orbit=false){
  select(name==='crossing'?2:0,false)
  pose(v)
  await sleep(400)
  await frame()
  if(paused||document.hidden)throw Error('Simulation inactive')
  const from=checkCamera(v),phases=new Set([traffic.phase]),start=distance()
  const begin=await frame(),index=state.fr,times=[begin]
  let elapsed=0,sweep=0,targets=[]
  do{
   if(orbit){
    sweep=.42*Math.min(1,elapsed/ms)
    angle=v[3]+sweep;updateCamera();dirty=true
   }
   const now=await frame()
   const prev=targets[targets.length-1]
   if(!prev||prev[0]!==rt.width||prev[1]!==rt.height)targets.push([rt.width,rt.height,rt.samples,el.width,el.height])
   times.push(now)
   elapsed=now-begin
   phases.add(traffic.phase)
  }while(elapsed<ms)
  const end=v.slice();end[3]+=sweep
  const to=checkCamera(end),frames=state.fr-index
  if(frames<2||elapsed<=0||frames>times.length)throw Error('Animation frame count '+frames)
  const d=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
  const base=state.base.calls,moving=state.moving.calls
  info.rates.push({name,from,to,frames,targets,raf:times.length-1,elapsedMs:round(elapsed),
   fps:round(1000*frames/elapsed),p95ms:round(d[Math.ceil(.95*d.length)-1]),maxMs:round(d.at(-1)),
   base,moving,calls:base+moving,triangles:state.base.triangles+state.moving.triangles,
   phases:Array.from(phases),travelM:distance().map((n,i)=>round(n-start[i]))})
 }
 await sample('overview',overview)
 await sample('orbit',overview,true)
 await sample('crossing',crossing)
 info.glError=gl.getError()
 return info
}
async function timed(work,ms){
 let id
 try{return await Promise.race([work,new Promise((_,reject)=>{id=setTimeout(()=>reject(Error('Page hung after '+ms+' ms')),ms)})])}
 finally{clearTimeout(id)}
}
async function test(report,which,trial){
 const mobile=report.device==='mobile',errors=[],warnings=[]
 const result={which,trial,debug:false,sha256:digest[which],errors,warnings}
 const browser=await chromium.launch(launch)
 try{
  result.browser=report.browser=browser.version()
  const ctx=await browser.newContext({...report.screens,offline:true})
  const page=await ctx.newPage()
  page.on('console',m=>{if(['warning','error'].includes(m.type()))(m.type()==='warning'?warnings:errors).push(m.text().slice(0,450))})
  page.on('pageerror',e=>errors.push(e.stack?.slice(0,650)||String(e)))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external '+r.url())})
  page.on('crash',()=>errors.push('renderer crash'))
  if(mobile)await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:4})
  await page.addInitScript(initProbe)
  await page.goto(pathToFileURL(files[which]).href,{waitUntil:'load',timeout:75000})
  await page.waitForFunction(()=>!!window.ready,null,{timeout:30000})
  Object.assign(result,await timed(page.evaluate(measure,ms),150000))
  const s=result.boot
  if(result.checks?.length||s.debug||s.mobile!==mobile||!result.probe.pulse3000||s.gpuLost||result.glError||result.fullAudit)
   errors.push('check, mode, timer or GL')
  if(mobile){
   if(result.probe.gl.max>2048||s.msaa||result.rt[2])errors.push('mobile texture / MSAA budgets')
   const [w,h]=result.canvas
   if(which==='R5'){
    if(result.rt[0]>w/2+1||result.rt[1]>h/2+1)errors.push('R5 mobile budgets')
   }else{
    const a=result.resolution,expected=Math.min(2,report.screens.deviceScaleFactor)
    if(a.deviceDpr!==report.screens.deviceScaleFactor||a.dpr!==expected||
       a.viewport[0]!==report.screens.viewport.width||a.viewport[1]!==report.screens.viewport.height||
       w!==Math.floor(a.viewport[0]*expected)||h!==Math.floor(a.viewport[1]*expected)||
       a.drawingBuffer[0]!==w||a.drawingBuffer[1]!==h)errors.push('phone DPR / WebGL buffer')
    const full=([x,y,n])=>x===w&&y===h&&!n
    if(!full(a.firstRT)||!full(result.rt))errors.push('initial static bake must be full resolution')
    for(const r of result.rates)for(const [x,y,n,cw,ch] of r.targets){
     if(cw!==w||ch!==h||n||x>w||y>h||x<Math.floor(.75*w)||y<Math.floor(.75*h)||Math.abs(x/w-y/h)>1/w+1/h)
      errors.push('invalid canvas or adaptive bake: '+r.name)
    }
   }
  }
  if(s.firstDraw.calls!==1||s.firstDraw.triangles>16000||s.parallel&&!s.polls)
   errors.push('LOD/compile')
  if(result.rates.some(r=>r.calls<=0||!Number.isFinite(r.fps)||!Number.isFinite(r.triangles)||!r.travelM.every(Number.isFinite)))
   errors.push('invalid measurements')
  if(!result.rates.some(r=>r.travelM[0]>0)||(!quick&&!result.rates.some(r=>r.travelM[1]>0)))
   errors.push('no actual animation')
 }catch(e){errors.push(e.stack?.slice(0,1200)||e.message)}
 finally{await browser.close()}
 console.log(report.device,which,trial,'paint',result.boot?.firstPaintMs,'ready',result.boot?.fullMs,
  'FPS',result.rates?.map(r=>r.fps),'calls',result.rates?.map(r=>r.calls),'errors',errors.slice(0,2),'warnings',warnings.slice(0,1))
 return result
}
function median(v){
 const a=v.slice().sort((a,b)=>a-b),i=a.length>>1
 return a.length?+(a.length%2?a[i]:(a[i-1]+a[i])/2).toFixed(4):null
}
function summarize(report){
 const summary=report.median={}
 for(const which of builds){
  const runs=report.runs.filter(r=>r.which===which&&!r.errors.length)
  const v=summary[which]={successful:runs.length}
  for(const k of ['firstMs','firstPaintMs','fullMs','maxGap'])v[k]=median(runs.map(r=>r.boot[k]))
  for(const k of ['overview','orbit','crossing'])v[k+'FPS']=median(runs.map(r=>r.rates.find(s=>s.name===k).fps))
 }
 const all=report.runs
 report.valid=builds.every(k=>summary[k].successful===trials)&&all.every(r=>r.renderer===all[0].renderer&&r.browser===all[0].browser)
 if(report.valid&&builds.length===2){
  const {R5:a,R6:b}=summary
  report.comparison={}
  for(const k of ['firstPaintMs','fullMs','overviewFPS','orbitFPS','crossingFPS']){
   const delta=+(b[k]-a[k]).toFixed(4)
   report.comparison[k]={R5:a[k],R6:b[k],delta,atLeastR5:k.endsWith('Ms')?delta<=0:delta>=0}
  }
  // Expose even tiny differences. No rounding to a fictitious 60Hz pass.
  report.firstPaintAndFPSAtLeastR5=['firstPaintMs','overviewFPS','orbitFPS','crossingFPS'].every(k=>report.comparison[k].atLeastR5)
 }
}
async function main(){
 for(const device of devices){
  const report={device,screens:configurations[device],cpuSlowdown:device==='mobile'?4:1,flags,
   mode:'normal file://, new Chromium profile per sample, not a physical phone',
   sampleMs:ms,trials,quick,builds,runs:[]}
  const suffix=(quick?'-quick':'')+(builds.length===1?'-'+builds[0]:'')
  const file=path.join(out,device+suffix+'.json')
  for(let j=1;j<=trials;j++){
   for(const which of j%2?builds:[...builds].reverse()){
    const result=await test(report,which,j)
    report.runs.push(result)
    summarize(report)
    fs.writeFileSync(file,JSON.stringify(report,null,2))
    if(result.errors.length)process.exitCode=1
   }
  }
  console.log(file,JSON.stringify(report.median),report.valid?'valid measurements':'invalid measurements')
  if(!report.valid)process.exitCode=1
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
