// Node.js, playwright, Chrome with WebGL 2. Arguments: destination then shot IDs.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const pw=require(process.env.PW_MODULE||'playwright')
const home=path.resolve(__dirname,'..'),file=pathToFileURL(path.resolve(process.env.MODEL||home,'index.html')).href
const dst=path.resolve(process.argv[2]||path.join(home,'views'))
fs.mkdirSync(dst,{recursive:true})
const save=(k,v)=>fs.writeFileSync(path.join(dst,k+'.json'),JSON.stringify(v,null,2))
let browser
const launch=async()=>{
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const errors=[],warnings=[],external=[],shots={}
 let page=await browser.newPage({viewport:{width:1280,height:800}})
 page.on('console',m=>{if(['warning','error'].includes(m.type())){let msg=m.text();(m.type()==='warning'?warnings:errors).push(msg);if(warnings.length+errors.length<6)console.log(msg.slice(0,1600))}})
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack.slice(0,720))})
 page.on('request',r=>{if(/^http/.test(r.url()))external.push(r.url())})
 await page.addInitScript(()=>{window.addEventListener('DOMContentLoaded',()=>{window.ready?.then(()=>{paused=true})})})
 await page.goto(file,{waitUntil:'load',timeout:60000})
 const info=await page.evaluate(async()=>{await window.ready;paused=true;const gl=R.getContext(),db=gl.getExtension('WEBGL_debug_renderer_info')
 return {renderer:db&&gl.getParameter(db.UNMASKED_RENDERER_WEBGL),webgl2:R.capabilities.isWebGL2,report:runChecks(),boot:boot.stats,shadowRefresh:state.refresh,ms:performance.now(),render:state.base}})
 console.log(info.renderer,info.report.errors.slice(0,7),info.ms);save('audit',info)
 let ids=process.argv.slice(3)
 if(!ids.length)ids=['0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23','e0','n0','n8','n2','n3','n7','m0','m1','m2','m4','m5','m17','m23','me17','me23','mn17','mn23']
 if(!process.argv.slice(3).length)ids.push('24','25','m26','27','28','n7','m3','m6','m10')
 for(let key of ids){
  let width=key.startsWith('m')?390:1280,height=width===390?844:800
  await page.setViewportSize({width,height})
  let shot=await page.evaluate(k=>{
    resize();setDay(k.includes('e')?1:k.includes('n')?2:0);select(parseInt(k.replace(/[^0-9]/g,'')))
    draw();dirty=true;draw();const m=state.moving,b=state.base
    return {cam:[...target.toArray(),angle,pitch,size],static:b.calls,moving:m.calls,total:b.calls+m.calls,tri:b.triangles+m.triangles,glError:R.getContext().getError()}
  },key)
  shots[key]=shot;console.log(key,shot.total,shot.tri,shot.glError)
  await page.screenshot({path:path.join(dst,key+'.jpg'),quality:95,type:'jpeg',timeout:20000})
 }
 save('shots',{errors,warnings,external,shots})
 if(errors.length||external.length||info.report.errors.length||Object.values(shots).some(a=>a.glError))process.exitCode=1
}
launch().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>browser?.close())
