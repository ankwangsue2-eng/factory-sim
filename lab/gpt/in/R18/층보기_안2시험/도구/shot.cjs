// usage: node shot.cjs <html> <pose> <lift> <out.png> [evalfile]
const {chromium}=require('/opt/npm-tools/node_modules/playwright')
const fs=require('fs'),{pathToFileURL}=require('url')
const [html,pose,lift,out,evalf]=process.argv.slice(2)
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
 const errs=[];pg.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))})
 await pg.route(/^https?:/,r=>r.abort())
 const t0=Date.now()
 await pg.goto(pathToFileURL(html).href+`?debug=&level=${process.env.LV||"1F"}&pose=${pose}&lift=${lift}${process.env.QS||""}`,{timeout:300000})
 await pg.waitForFunction(()=>document.body.dataset.ready==='1'||document.body.dataset.error,null,{timeout:600000,polling:500})
 const st=await pg.evaluate(()=>({err:document.body.dataset.error||null,cut:B5.C.cutHeight,lifts:B5.C.liftCars12&&Object.values(B5.C.liftCars12).map(c=>[c.id,c.h,c.open])}))
 let extra=null
 if(evalf){extra=await pg.evaluate("window.__LIFT="+lift+";"+fs.readFileSync(evalf,"utf8"))}
 // hide UI overlays? keep as phone-like
 await pg.screenshot({path:out})
 console.log(JSON.stringify({ms:Date.now()-t0,st,errs:errs.slice(0,10),extra}))
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
