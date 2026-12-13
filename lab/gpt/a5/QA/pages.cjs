// Offline verification of the review and audit pages plus a full B5 extraction.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const pw=require(process.env.PW_MODULE||'playwright'),home=path.resolve(process.env.MODEL||path.join(__dirname,'..'))
let browser
const report={errors:[],cases:[]}
async function run(){
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const ctx=await browser.newContext({offline:true})
 const p=await ctx.newPage()
 p.on('pageerror',e=>report.errors.push(e.stack))
 p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,300))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
 const url=k=>pathToFileURL(path.join(home,k)).href
 await p.goto(url('B5/index.html')+'?debug')
 await p.waitForFunction(()=>window.boot?.stats.fullMs)
 const info=await p.evaluate(()=>window.quality)
 fs.writeFileSync(path.join(__dirname,'../B5/QA/audit.json'),JSON.stringify(info,null,2))
 console.log('B5',info.full,info.pass,info.errors)
 if(!info.full||!info.pass)throw Error('B5')
 for(const w of [390,1366]){
  await p.setViewportSize({width:w,height:w===390?844:880})
  for(const file of ['01_Review.html','02_QA.html']){
   if(!fs.existsSync(path.join(home,file)))throw Error('Missing '+file)
   await p.goto(url(file))
   const r=await p.evaluate(async()=>{
    await Promise.all([...document.images].map(im=>{im.loading='eager';return im.decode()}))
    return {images:document.images.length,buttons:document.querySelectorAll('.enlarge').length,
     overflow:document.documentElement.scrollWidth-innerWidth,
     paths:[...document.links].map(a=>a.getAttribute('href')).filter(x=>!x.startsWith('#')&&!/^https?:/.test(x))}
   })
   let missing=r.paths.filter(s=>!fs.existsSync(path.join(home,decodeURIComponent(s.split('#')[0]))))
   delete r.paths
   if(r.overflow>0||missing.length)report.errors.push({file,w,missing,overflow:r.overflow})
   if(file==='01_Review.html'){
    if(r.buttons!==17||r.images!==51)report.errors.push('pair count')
    for(let j=0;j<r.buttons;j++){
     await p.locator('button.enlarge').nth(j).click()
     await p.waitForFunction(()=>document.querySelectorAll('dialog[open] img').length===2)
     await p.locator('dialog[open] button').first().click()
    }
   }
   report.cases.push({file,w,...r,missing})
   console.log(file,w,r,missing)
  }
 }
 report.pass=report.errors.length===0
 if(!report.pass)throw Error(JSON.stringify(report.errors))
}
run().catch(e=>{console.error(e);report.errors.push(String(e));process.exitCode=1}).finally(async()=>{await browser?.close();fs.writeFileSync(path.join(__dirname,'pages.json'),JSON.stringify(report,null,2))})
