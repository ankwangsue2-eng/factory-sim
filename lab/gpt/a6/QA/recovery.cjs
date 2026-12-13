const pw=require(process.env.PW_MODULE),fs=require('fs'),path=require('path'),url=require('url')
const mode='fix'
;(async()=>{
 const browser=await pw.chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-accelerated-2d-canvas']})
 const out={}
 try{
 for(const scenario of (process.argv.length>3?process.argv.slice(3):['start','restore','legacy','unsupported','basement','interrupted','reject'])){
 let errors=[]
 let p=await browser.newPage({viewport:{width:410,height:710},isMobile:true,hasTouch:true,offline:true})
 p.on('pageerror',e=>{if(errors.length<5)errors.push(String(e).slice(0,150))})
 p.on('console',m=>{if(m.type()==='error'&&errors.length<5)errors.push(m.text().slice(0,150))})
 await p.addInitScript(scenario=>{
   if(scenario==='legacy'){delete Array.prototype.findLast;delete CanvasRenderingContext2D.prototype.roundRect}
   if(scenario==='unsupported'){const orig=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){if(type.includes('webgl'))return null;return orig.call(this,type,...args)}}
   window.addEventListener('unhandledrejection',ev=>window.reason=String(ev.reason))
 },scenario)
 const file=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href
 const r=out[scenario]={errors}
 try{
 await p.goto(file,{waitUntil:'load'})
 if(scenario==='unsupported'){await p.waitForTimeout(350);r.message=await p.locator('body').innerText().then(t=>t.slice(0,190));r.retry=await p.locator('#recover:not([hidden]) button').count()}
 else{
 if(scenario==='start'||scenario==='interrupted'){
 await p.waitForFunction(()=>boot.stats.firstMs>0,null,{timeout:5000})
 if(scenario==='start')await p.evaluate(()=>{R.getContext().getExtension('WEBGL_lose_context').loseContext()})
 }
 if(scenario==='start'&&mode!=='orig')await p.waitForFunction(()=>location.hash.includes('safe')&&window.boot?.stats.fullMs>0,null,{timeout:42000})
 else await p.evaluate(()=>window.ready)
 if(scenario==='reject'){
  r.reject=await p.evaluate(async()=>{
   const save=createB5
   createB5=()=>({pose(){},async init(){throw Error('B5 test')}})
   await window.enterB5()
   createB5=save
   const state={returned:!lower,stopped:!!loadingFloor,retry:!document.getElementById('recover').hidden,restored:FLOORVIEW.sel===null}
   document.getElementById('keepSurface').click()
   await window.enterB5()
   state.reentered=!!window.B5&&lower&&B5.free>=0
   return state
  })
 }
 if(scenario==='basement')await p.evaluate(()=>window.enterB5().then(()=>true))
 if(scenario==='interrupted'){
 await p.evaluate(()=>{window.enterB5().catch(()=>{});return true})
 await p.waitForFunction(()=>boot.stats.planFrames!=null)
 await p.evaluate(()=>{setTimeout(()=>R.getContext().getExtension('WEBGL_lose_context').loseContext(),50);return true})
 await p.waitForTimeout(1200)
 await p.waitForFunction(()=>location.hash.includes('safe')&&window.boot?.stats.fullMs>0&&!R6Health.stopped,null,{timeout:45000})
 }
 if(scenario==='restore'||scenario==='basement'){
 await p.evaluate(()=>{window.lostExtension=R.getContext().getExtension('WEBGL_lose_context');lostExtension.loseContext()})
 await p.waitForTimeout(260)
 await p.evaluate(()=>window.lostExtension?.restoreContext())
 await p.waitForTimeout(850)
 if(mode!=='orig')await p.waitForFunction(()=>!!window.boot?.stats?.fullMs&&!window.R6Health?.lost&&!document.querySelector('#recover:not([hidden])'),null,{timeout:40000})
 }
 r.state=await p.evaluate(()=>({boot:boot.stats.fullMs,lost:R.getContext().isContextLost(),status:document.querySelector('#status').textContent,lower,dirty,hash:location.hash,signal:window.reason||null}))

 }
 }catch(e){r.error=String(e).slice(0,206)}
 console.log(scenario,JSON.stringify(r).slice(0,410))
 await p.close()
 }
 }finally{fs.writeFileSync(path.resolve(__dirname,'recovery.json'),JSON.stringify({sha256:require('crypto').createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../index.html'))).digest('hex'),cases:out},null,2));await browser.close()}
})()
