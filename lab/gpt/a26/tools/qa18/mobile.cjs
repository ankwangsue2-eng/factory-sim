const fs=require('fs'),path=require('path'),http=require('http'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
const dir=__dirname,options={headless:true, ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--enable-gpu','--enable-webgl','--disable-background-networking']}
const base=path.resolve(dir,'../../..'),tag=process.env.VER||'a18',flags=process.argv.slice(2)
if(process.env.SOFT)options.args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader')
async function run(){
 fs.mkdirSync(path.join(dir,'repeat'),{recursive:true})

 let b=await chromium.launch(options)
 try{
 for(let key of flags){
 const httpTest=key.includes('http'),mode=key.split('_')[0],errors=[],failed=[]
 const p=await b.newPage({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:3.5,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'})
 const origin=httpTest?'http://fixture.invalid/'+tag+'/':pathToFileURL(base+'/'+tag+'/').href
 // Local static HTTP fixture only. No socket or external requests.
 if(httpTest){
 let next=0
 await p.route('**/*',async route=>{
  try{
  const u=new URL(route.request().url())
  if(u.host!=='fixture.invalid')return route.abort()
  const f=path.resolve(base,'.'+decodeURIComponent(u.pathname))
  if(!f.startsWith(base+path.sep)||!fs.existsSync(f))return route.fulfill({status:404,body:''})
  if(key.includes('slow')){
   const now=Date.now();next=Math.max(next,now+90)+Math.ceil(fs.statSync(f).size/1250)
   await new Promise(r=>setTimeout(r,next-now))
  }
  await route.fulfill({path:f})
  }catch{}
 })
 }
 const cdp=await p.context().newCDPSession(p)
 if(key.includes('slow')){
  await cdp.send("Network.enable")

  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 }
 await p.addInitScript(()=>{
   window.blocks=[]
   new PerformanceObserver(e=>{for(const l of e.getEntries())if(l.duration>=75)window.blocks.push([Math.round(l.startTime),Math.round(l.duration)])}).observe({type:'longtask',buffered:true})
 })
 if(mode==='fail')await p.route(key.includes('valet')?'**/model-2.js':'**/building.js',r=>r.abort(),{times:1})
 if(mode==='lose')await p.addInitScript(()=>{
 let fired=false
 const id=setInterval(()=>{if(window.boot?.stats.firstPaintMs&&!fired&&window.R6Health?.gl){
    fired=true;clearInterval(id);R6Health.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }},40)
 })
 if(mode==='hang')await p.addInitScript(()=>{HTMLImageElement.prototype.decode=()=>new Promise(()=>{})})
 if(mode==='gpu')await p.addInitScript(()=>{const orig=WebGL2RenderingContext.prototype.getProgramParameter;WebGL2RenderingContext.prototype.getProgramParameter=function(p,k){if(k===0x91B1)return false;return orig.call(this,p,k)}})
 p.on('pageerror',e=>{console.log(e.stack?.slice(0,620));errors.push(e.message?.slice(0,180))})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,370))})
 p.on('requestfailed',r=>failed.push(r.url().split('/').at(-1)))
 let result={tag,key},t=Date.now()
 try{
 await p.goto(origin+(key.includes('valet')?'Valet.html':'index.html'),{waitUntil:'domcontentloaded',timeout:110000})
 await p.waitForFunction(m=>!document.querySelector('#recover').hidden||!!window.boot?.stats.fullMs&&(!m||document.querySelector('#r17.open')),key.includes('valet'),{timeout:65000})
 let head=await p.evaluate(()=>[document.querySelector('#recover').hidden,document.querySelector('#recoveryDetail').innerText,document.querySelector('#status').innerText])
 result.open=head;console.log(key,head)
 if(!head[0]){
  await p.screenshot({timeout:5500,path:dir+'/repeat/'+key+'.jpg',type:'jpeg',quality:91})
  if(mode==='fail'){await p.click('#retry');await p.waitForFunction(()=>!!window.boot?.stats.fullMs&&R6Health.safe&&!R6Health.stopped,null,{timeout:30000});result.retry=true}
 }
 if((head[0]||result.retry)&&!mode.includes('quick')){
  result.measure=await p.evaluate(async()=>{
   const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'?'
   const ft=[],t0=performance.now(),n=state.fr
   let t=t0
   while(t-t0<3600){
    await boot.frame()
    const s=performance.now();ft.push(s-t);t=s
   }
   let fps=1000*(state.fr-n)/(t-t0)
   return {gpu,fps:+fps.toFixed(1),dt95:ft.sort((a,b)=>a-b)[Math.floor(ft.length*.95)],dpr:R.getPixelRatio(),tri:state.b5||state.base,dom:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,heap:performance.memory?.usedJSHeapSize,
     data:performance.getEntriesByType('resource').map(r=>[r.name.split('/').pop(),r.transferSize,Math.round(r.startTime)]),status:$('status').textContent}
  })
  await p.screenshot({timeout:5500,path:dir+'/repeat/'+tag+'-'+key+'.jpg',type:'jpeg',quality:92})
 }
 }catch(e){result.err=e.message.slice(0,210);console.log(result.err)}
 result.extra=await p.evaluate(()=>({dom:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),blocks:window.blocks?.sort((a,b)=>b[1]-a[1]).slice(0,12),mem:performance.memory?.usedJSHeapSize,canvas:[el.width,el.height],active:document.body.dataset.floor,stage:window.R6Health?.stage})).catch(()=>null)
 result.duration=Date.now()-t;result.errors=errors;result.failed=failed
 result.stats=await p.evaluate(()=>window.boot?.stats).catch(()=>null)
 fs.writeFileSync(dir+'/repeat/'+tag+'-'+key+'.json',JSON.stringify(result,null,1))
 console.log(key,result.duration,result.stats?.firstPaintMs,result.stats?.fullMs,result.stats?.basementFull,result.measure?.fps,result.stats?.phases?.slice(-1),failed.slice(-6))
 await p.close()
 }
 }finally{await b.close()}
}
run().catch(console.error)

