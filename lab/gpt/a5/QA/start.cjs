// CDP mobile emulation on a desktop GPU. File navigation to the actual standalone builds.
const fs=require('fs'),path=require('path'),pw=require(process.env.PW_MODULE||'playwright')
const {pathToFileURL}=require('url'),hash=p=>require('crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const where=path.resolve(process.env.MODEL||path.join(__dirname,'..')),out=process.argv[2]?path.resolve(process.argv[2]):__dirname
fs.mkdirSync(out,{recursive:true})
const desktop=process.argv.includes('desktop'),quick=process.argv.includes('quick')
const trialName=desktop?'desktop':'mobile'
const save=(k,v)=>fs.writeFileSync(path.join(out,k+'.json'),JSON.stringify(v,null,2))
let browser
const screens=desktop?{viewport:{width:1280,height:800}}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36'}
async function test(which,trial,debug){
 const file=path.join(where,which==='B5'?'B5/index.html':'index.html'),url=pathToFileURL(file).href+(debug?'?debug':'')
 const ctx=await browser.newContext(screens),page=await ctx.newPage()
 let errors=[],warnings=[]
 page.on('console',m=>{if(['warning','error'].includes(m.type()))(m.type()==='warning'?warnings:errors).push(m.text().slice(0,450))})
 page.on('pageerror',e=>errors.push(e.stack?.slice(0,600)||String(e)))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external '+r.url())})
 if(!desktop)await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:4})
 await page.addInitScript(()=>{
  const s=window.probe={gl:{max:0,large:[],count:0},long:[],timer:null,frames:0,pulse3000:null}
  const t=performance.now()
  setTimeout(()=>{s.timer=performance.now()-t;s.pulse3000=s.frames},3000)
  function pulse(){s.frames++;if(!s.pulse3000)requestAnimationFrame(pulse)}requestAnimationFrame(pulse)
  new PerformanceObserver(l=>{for(const e of l.getEntries())s.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask'})
  for(const k of ['texImage2D','texStorage2D','texSubImage2D','renderbufferStorage','renderbufferStorageMultisample']){
   let p=WebGL2RenderingContext.prototype,fn=p[k]
   p[k]=function(...a){
    let [w,h]=k==='texSubImage2D'?[a[4],a[5]]:k==='renderbufferStorage'?[a[2],a[3]]:[a[3],a[4]]
    if((k==='texImage2D'&&a.length===6)||(k==='texSubImage2D'&&a.length===7)){let i=a[a.length-1];w=i?.width;h=i?.height}
    if(Number(w)&&Number(h)){
     const max=Math.max(w,h);s.gl.max=Math.max(s.gl.max,max);s.gl.count++
     if(max>=2048)s.gl.large.push([k,w,h])
    }
    return fn.apply(this,a)
   }
  }
 })
 let result={which,trial,debug,sha256:hash(file),errors,warnings}
 try{
  await page.goto(url,{waitUntil:'load',timeout:75000})
  await page.waitForFunction(()=>window.boot?.stats?.firstPaintMs>0,null,{timeout:30000})
  await page.waitForFunction(()=>window.boot?.stats.fullMs&&window.boot.stats.threeSecondTimerMs,null,{timeout:120000})
  let info=await page.evaluate(async({which,full})=>{
   const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
   let q=window.quality,checks=q?.errors,logo=q?.architecture?.logo?.texture
   const info={renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),boot:boot.stats,probe:window.probe,checks,logo,
    fullAudit:which==='B5'?!!(logo&&Number.isFinite(logo.differentPixels)):!!q?.counts,
    canvas:[el.width,el.height],rt:[rt.width,rt.height,rt.samples],rates:[]}
   async function sample(name,orbit=false){
    const t=[],end=performance.now()+(full?3600:850)
    while(performance.now()<end){
     if(orbit){angle+=.003;dirty=true}
     t.push(await new Promise(requestAnimationFrame))
    }
    const d=t.slice(1).map((a,i)=>a-t[i]).sort((a,b)=>a-b)
    const calls=which==='B5'?{base:base.calls,moving:R.info.render.calls}:{base:state.base.calls,moving:state.moving.calls}
    info.rates.push({name,frames:t.length,elapsedMs:Math.round(t.at(-1)-t[0]),fps:+(1000*(t.length-1)/(t.at(-1)-t[0])).toFixed(2),p95ms:+d[Math.floor(.95*d.length)]?.toFixed(1),...calls})
   }
   await sample('overview')
   if(full){
    await sample('orbit',true)
    select(which==='B5'?1:2)
    await new Promise(r=>setTimeout(r,500))
    await sample(which==='B5'?'lobby':'crossing')
   }
   return {...info,glError:gl.getError()}
  },{which,full:!debug&&!quick&&trial===1})
  Object.assign(result,info)
  if(result.checks?.length||debug!==result.boot.debug||result.boot.mobile===desktop||!result.probe.pulse3000||result.boot.gpuLost||result.glError||!!result.fullAudit!==debug)errors.push('check, mode, timer or GL')
  if(!desktop&&(result.probe.gl.max>2048||result.boot.msaa||result.rt[2]||result.rt[0]>result.canvas[0]/2+1||result.rt[1]>result.canvas[1]/2+1))errors.push('mobile budgets')
  if(result.boot.firstDraw.calls!==1||result.boot.firstDraw.triangles>16000||result.boot.parallel&&!result.boot.polls)errors.push('LOD/compile')
  if(trial===1&&!debug)await page.screenshot({path:path.join(out,trialName+'-'+which+'.jpg'),quality:93,type:'jpeg'})
 }catch(e){
  errors.push(e.message)
  console.error(await page.evaluate(()=>[document.body.innerText.slice(0,400),window.boot?.stats]).catch(()=>null))
 }finally{await ctx.close()}
 console.log(which,trial,debug,result.boot?.firstPaintMs,result.boot?.fullMs,result.boot?.maxGap,result.probe?.gl.max,result.rates?.map(i=>i.fps),result.fullAudit,errors.slice(0,2),warnings.slice(0,1))
 return result
}
async function main(){
 const executablePath=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(executablePath)?{executablePath}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 let report={browser:browser.version(),screens,cpuSlowdown:desktop?1:4,runs:[]}
 for(let j=1;j<=(quick?2:desktop?2:4);j++)for(let which of ['R5','B5']){
  if(process.argv.includes('R5')&&which!=='R5'||process.argv.includes('B5')&&which!=='B5')continue
  const result=await test(which,j,j===(quick?2:desktop?2:4))
  report.runs.push(result);save(trialName,report)
  if(result.errors.length)process.exitCode=1
 }
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>browser?.close())
