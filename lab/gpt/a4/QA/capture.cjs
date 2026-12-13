// Node.js 20+, playwright, Chrome with WebGL2. Pass a folder, then view numbers.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const pw=require(process.env.PW_MODULE || 'playwright');
const home=path.resolve(__dirname,'..'),work=path.resolve(process.argv[2]||path.join(home,'views')),filename=path.resolve(process.env.MODEL||home,'index.html');
fs.mkdirSync(work,{recursive:true})
const save=(k,v)=>fs.writeFileSync(path.join(work,k+'.json'),JSON.stringify(v,null,2))
let errors=[],warnings=[],requests=[],views={},browser
const run=async()=>{
 let exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]})
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.on('console',m=>{if(['warning','error'].includes(m.type())){let msg=m.text();(m.type()==='warning'?warnings:errors).push(msg);if(warnings.length+errors.length<5)console.log(msg.slice(0,1900))}})
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack.slice(0,720))})
 page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
 await page.goto(pathToFileURL(filename).href,{waitUntil:'load',timeout:60000})
 const info=await page.evaluate(async()=>{await window.ready;paused=true;clock=.13;draw(.13);let gl=R.getContext(),db=gl.getExtension('WEBGL_debug_renderer_info');return {version:T.REVISION,renderer:db&&gl.getParameter(db.UNMASKED_RENDERER_WEBGL),webgl2:R.capabilities.isWebGL2,doc:document.title,check:window.quality||{}}})
 console.log(info.renderer,info.check.errors?.slice(0,5));save('audit',info)
 let ids=process.argv.slice(3)
 if(!ids.length)ids=['-1','6','0','1','4','7','8','9','10','11','12','13','14','15','3','2','5','16','17','18','m-1','m1','m16','m13']
 for(let name of ids){
 let i=+name.replace('m','')
 let mobile=name.startsWith('m')
 if(mobile)await page.setViewportSize({width:390,height:844})
 const r=await page.evaluate(i=>{flight=null;paused=true;ceiling=i===10;testDoors=i===9;doorStep=1;dirty=true
 if(typeof hideCars!=='undefined'&&hideCars!==(i===16))nav.children[19].click()
 if(typeof togglePanel==='function')togglePanel(i===17)
 if(i>=0)select(i===9?7:i===10||i===16?0:i===17?1:i===18?6:i<9?i:i-2)
 else if(typeof homeView==='function')homeView();else {select(6);angle=.585;pitch=.637;size*=.985}
 if(i===9){angle=-.075;pitch=1.49;size=11.52}
 if(i===18){angle=Math.PI/4;pitch=35*Math.PI/180;size=155}
 draw(.13);let first=base.calls+R.info.render.calls;draw(.13);let gl=R.getContext()
 if(gl.isContextLost())throw Error('WebGL context lost')
 return {pose:[...target.toArray(),angle,pitch,size],firstCalls:first,calls:base.calls+R.info.render.calls,tri:base.triangles+R.info.render.triangles,staticCalls:base.calls,liveCalls:R.info.render.calls,gl:gl.getError(),frame:[innerWidth,innerHeight]}
 },i)
 console.log(name,r.calls,r.tri,r.gl);views[name]=r
 await page.screenshot({path:path.join(work,name+'.png')})
 if(mobile)await page.setViewportSize({width:1280,height:800})
 }
 save('metrics',{browser:browser.version(),views,errors,warnings,requests})
 if(errors.length||requests.length||info.check.errors?.length||Object.values(views).some(v=>v.gl)||['-1','6','m-1'].some(k=>views[k]&&Math.max(views[k].calls,views[k].firstCalls)>60))process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close()})
