// Supply a duration in seconds and optional output folder. Node 20 with playwright.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),pw=require(process.env.PW_MODULE||'playwright')
let browser,secs=+(process.argv[2]||30),out=path.resolve(process.argv[3]||__dirname)
let report={tests:[],errors:[],warnings:[],offline:true,secs}
async function run(){
 let exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--disable-background-timer-throttling','--disable-renderer-backgrounding','--enable-unsafe-swiftshader',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]})
 let page=await browser.newPage({viewport:{width:1280,height:800},offline:true})
 report.browser=browser.version()
 page.on('pageerror',e=>report.errors.push(e.message))
 page.on('console',m=>{if(['error','warning'].includes(m.type())){if(m.type()==='error')report.errors.push(m.text());else report.warnings.push(m.text());console.log(m.text().slice(0,170))}})
 await page.goto(pathToFileURL(path.resolve(process.env.MODEL||path.join(__dirname,'..'),'index.html')).href)
 report.device=await page.evaluate(async()=>{await window.ready;const gl=R.getContext(),a=gl.getExtension('WEBGL_debug_renderer_info');return {renderer:a?gl.getParameter(a.UNMASKED_RENDERER_WEBGL):'unknown',webgl2:R.capabilities.isWebGL2,version:T.REVISION,pass:window.quality.pass}})
 console.log(report.device)
 for(let i of [6,2]){
  const sample=await page.evaluate(async([i,secs])=>{
   select(i);paused=false;let gl=R.getContext(),raf=()=>new Promise(requestAnimationFrame)
   const ensure=()=>{if(gl.isContextLost())throw Error('WebGL context lost')};ensure()
   await raf();let full=base.calls+R.info.render.calls,tri=base.triangles+R.info.render.triangles
   let warm=performance.now()
   while(performance.now()-warm<2000){await raf();ensure()}
   let times=[],live=[],start=await raf(),t=start,c=clock
   while(t-start<secs*1000){
    let cur=await raf();ensure();if(cur>t){times.push(cur-t);live.push(R.info.render.calls)}t=cur
   }
   times.sort((a,b)=>a-b)
   return {view:i,seconds:(t-start)/1000,simulatedSeconds:clock-c,frames:times.length,averageFPS:1000*times.length/(t-start),p95ms:times[Math.ceil(.95*times.length)-1],longestMs:times.at(-1),staticAndLiveCalls:full,maxLiveCalls:Math.max(...live),triangles:tri,gl:gl.getError()}
  },[i,secs])
  report.tests.push(sample);console.log(sample)
 }
 report.pass=report.device.pass&&!report.errors.length&&report.tests.every(t=>t.gl===0&&t.p95ms<=33.34&&(t.view!==6||t.staticAndLiveCalls<=60))
 if(!report.pass)process.exitCode=1
}
run().catch(e=>{report.errors.push(e.message);console.log(e.message);process.exitCode=1}).finally(async()=>{fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'benchmark.json'),JSON.stringify(report,null,2));await browser?.close()})
