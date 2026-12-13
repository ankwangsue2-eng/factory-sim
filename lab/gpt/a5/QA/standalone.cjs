// Copy only the HTML to a fresh temporary directory, then open it offline.
const pw=require(process.env.PW_MODULE||'playwright'),fs=require('fs'),os=require('os'),path=require('path')
const {pathToFileURL}=require('url'),crypto=require('crypto')
const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const model=path.resolve(process.env.MODEL||path.join(__dirname,'..'))
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ANs-tests-')),file=path.join(temp,'index.html')
fs.copyFileSync(path.join(model,'index.html'),file,fs.constants.COPYFILE_EXCL)
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
const report={hash:hash(fs.readFileSync(file)),onlyFile:fs.readdirSync(temp),checks:[],errors:[],external:[],runs:[]}
const assert=(s,b)=>{if(!b)throw Error(s);report.checks.push(s)}
let browser
async function run(mobile){
 const ctx=await browser.newContext({offline:true,viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,deviceScaleFactor:mobile?2:1,hasTouch:mobile})
 const page=await ctx.newPage()
 page.on('pageerror',e=>report.errors.push(e.stack))
 page.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,320))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))report.external.push(r.url())})
 if(mobile)await page.addInitScript(()=>{
  const p=WebGL2RenderingContext.prototype,fn=p.getExtension
  p.getExtension=function(k){return k==='KHR_parallel_shader_compile'?null:fn.call(this,k)}
 })
 const mode=mobile?'mobile':'desktop',tap=async sel=>{let b=page.locator(sel).first();return mobile?b.tap():b.click()}
 const p=()=>page.evaluate(()=>({view,size,angle,paused,day,lower,fr:state.fr,gl:R.getContext().getError()}))
 const t0=Date.now()
 await page.goto(pathToFileURL(file).href+(mobile?'':'?debug'),{waitUntil:'load'})
 await page.waitForFunction(()=>window.boot?.stats.firstPaintMs)
 const first=await page.evaluate(()=>({angle,draw:boot.stats.firstDraw,initializing:!boot.stats.fullMs}))
 assert(mode+' first model',first.draw.calls===1&&first.initializing)
 await page.screenshot({path:path.join(__dirname,mode+'-preview.jpg'),type:'jpeg',quality:92})
 await page.mouse.move(170,200);await page.mouse.down();await page.mouse.move(215,215,{steps:3});await page.mouse.up()
 const waitFull=()=>page.waitForFunction(()=>window.boot?.stats.fullMs>0,null,{timeout:60000})
 await waitFull()
 const after=await p()
 assert(mode+' preview drag persists',Math.abs(after.angle-first.angle)>.1)
 const debug=await page.evaluate(()=>({mode:boot.stats.debug,panel:!document.getElementById('debug').hidden,errors:state.errors,parallel:boot.stats.parallel}))
 assert(mode+' debug mode',debug.mode===!mobile&&debug.panel===!mobile&&!debug.errors.length)
 if(mobile)assert('no KHR fallback',!debug.parallel)
 await tap('#play')
 assert(mode+' pause',(await p()).paused)
 await tap('#plus')
 assert(mode+' zoom',(await p()).size<after.size)
 for(const i of [1,2,0]){
  await tap('#time button:nth-child('+(i+1)+')')
  assert(mode+' day '+i,(await p()).day===i)
 }
 await tap('nav [data-view="2"]')
 await page.waitForFunction(()=>view===2&&!flight)
 await tap('#more');await tap('#list [data-view="4"]')
 await page.waitForFunction(()=>view===4&&!flight)
 assert(mode+' tracking',await page.evaluate(()=>tracking&&size<6))
 await tap('#home');await page.waitForFunction(()=>!flight&&view===0)
 await tap('#play')
 const before=await p()
 await tap('#down')
 await page.locator('iframe').waitFor()
 const frame=page.frames().find(f=>f!==page.mainFrame())
 await frame.waitForFunction(()=>window.boot?.stats.fullMs>0,null,{timeout:80000})
 const checks=await frame.evaluate(()=>({mode:boot.stats.debug,full:quality.full,err:quality.errors,gl:R.getContext().getError(),first:boot.stats.firstPaintMs,detail:boot.stats.fullMs,usage:boot.stats.firstDraw,fault:!document.getElementById('fault').hidden,view}))
 assert(mode+' B5 debug propagation',checks.mode===!mobile&&!!checks.full===!mobile&&!checks.err.length&&!checks.fault)
 assert(mode+' B5 first draw',checks.usage.calls===1&&checks.gl===0&&checks.view===6)
 await frame.locator('nav button').nth(1).click()
 await frame.waitForFunction(()=>view===1&&!flight)
 const sleeps=await p()
 await page.screenshot({path:path.join(__dirname,mode+'-embedded.jpg'),type:'jpeg',quality:91})
 const frozen=await p()
 assert(mode+' upper layer asleep',sleeps.fr===frozen.fr&&frozen.lower)
 await tap('#up')
 await page.waitForFunction(n=>!lower&&!frame&&state.fr>n+5,sleeps.fr)
 const back=await p()
 assert(mode+' ground resumes',back.view===before.view&&back.day===before.day&&!back.paused&&back.gl===0)
 assert(mode+' no iframe leak',page.frames().length===1)
 report.runs.push({mode,first,after,debug,checks,before,sleeps,back,durationMs:Date.now()-t0})
 console.log(mode,report.checks.length,checks)
 await ctx.close()
}
async function main(){
 let orig=fs.readFileSync(file,'utf8').match(/const basement64="([^"]+)"/)[1]
 assert('B5 embedded bytes',hash(fs.readFileSync(path.join(model,'B5/index.html')))===hash(Buffer.from(orig,'base64')))
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 await run(true);await run(false)
 assert('offline',!report.external.length)
 assert('no errors',!report.errors.length)
 report.pass=true
}
main().catch(e=>{console.error(e);report.errors.push(e.message);process.exitCode=1}).finally(async()=>{
 fs.writeFileSync(path.join(__dirname,'standalone.json'),JSON.stringify(report,null,2))
 await browser?.close()
 fs.unlinkSync(file);fs.rmdirSync(temp)
})
