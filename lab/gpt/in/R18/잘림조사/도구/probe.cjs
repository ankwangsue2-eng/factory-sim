const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url')
const file='/tmp/cut14/a14/index.html'
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
 pg.on('pageerror',e=>console.error('ERR',e.message.slice(0,200)))
 await pg.route(/^https?:/,r=>r.abort())
 const t0=Date.now()
 await pg.goto(pathToFileURL(file).href+'?debug',{timeout:300000})
 const ok=await pg.evaluate(async()=>{const ok=await window.ready;return [ok,typeof pack11,typeof enterFloor,JSON.stringify(window.JYP_DATA.levels)]})
 console.log('boot',Date.now()-t0,ok)
 await b.close()
})()
