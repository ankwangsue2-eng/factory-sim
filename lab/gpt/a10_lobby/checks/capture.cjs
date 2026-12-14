// Offline reproduction of the supplied camera test using Playwright's Node driver.
// From the project root run node checks/capture.cjs. Set CHROME_PATH if needed.
const {chromium}=require('playwright')
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),crypto=require('crypto')
const root=path.resolve(__dirname,'..'),pose=[275.4,1.45,-36.5,1.08,.9,15]
const details={
  family:[271.43,1.01,-33.02,1.245,.56,2.88],
  stroller:[274.79,.905,-41.20,.905,.838,3.73],
  seats:[272.03,.892,-37.58,.84,.868,3.45],
  kiosk:[268.51,1.13,-33.74,2.2,.5,3.02],
  reader:[268.61,.94,-39.30,1.69,.525,2.72],
  room:[272.6,1.08,-37.24,1.04,.96,11.14]
}
const mobile=process.argv.includes('--phone'),errors=[]
const output=f=>path.join(root,f)
const save=(file,a)=>fs.writeFileSync(output(file),JSON.stringify(a,null,2)+'\n')
const check=(b,m)=>{if(!b)throw Error(m)}
const sha=()=>crypto.createHash('sha256').update(fs.readFileSync(output('index.html'))).digest('hex')
async function run(){
 const hash=sha()
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking']})
 try{
  const pg=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}:{viewport:{width:1280,height:800}})
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await pg.route(/^https?:/,r=>r.abort())
  const home=pathToFileURL(output('index.html')).href
  await pg.goto(home+(mobile?'':'?debug&level=B5&pose='+pose),{waitUntil:'load',timeout:90000})
  if(mobile){
   await pg.waitForFunction(()=>!!window.enterFloor&&window.ready,null,{timeout:90000})
   const mobileResult=await pg.evaluate(async pose=>{
    await window.ready
    const floors=[]
    for(const level of ['B5','B4','B5']){
     const scene=await window.enterFloor(level)
     const q=scene.shot(pose,9.91)
     floors.push({level:scene.level,ok:scene.quality.pass,counts:q.base.triangles+q.moving.triangles,errors:scene.quality.errors,
       localModuleVisibleInNonDebug:!!scene.westDebug,bake:scene.bakeSize})
     await new Promise(requestAnimationFrame)
    }
    return {floors,mobile:boot.stats.mobile,maxTexture:boot.stats.maxTexture,devicePixelRatio,debug:boot.stats.debug}
   },pose)
   const result={hash,mode:'Headless software rendering, mobile viewport and touch input. No hardware FPS claim.',...mobileResult,errors}
   console.log(JSON.stringify(result));save('checks/phone.json',result)
   check(!errors.length&&result.floors.every(q=>q.ok&&!q.errors.length),'mobile smoke')
   return
  }
  await pg.waitForTimeout(15000)
  await pg.waitForFunction(()=>document.body.dataset.ready||document.body.dataset.error,null,{timeout:75000})
  const status=await pg.evaluate(()=>({...document.body.dataset}))
  check(status.pose===pose.join(',')&&status.ready==='1',JSON.stringify(status))
  const picture='B5_lobby_후_이번.png'
  await pg.screenshot({path:output(picture)})
  const report=await pg.evaluate(p=>{
   const s=B5.shot(p,9.91),q=B5.quality
   return {title:document.querySelector('#status').innerText,counts:s,quality:q.pass,qualityErrors:q.errors,west:B5.westDebug}
  },pose)
  const {base,moving}=report.counts,newTotal=base.triangles+moving.triangles,oldTotal=204358
  console.log('west',newTotal,base.calls+moving.calls,report.west.totals,report.west.survey)
  check(report.quality&&report.west.survey.pass,'floor checks')
  check(report.title.includes(newTotal.toLocaleString('en-US')),'draw readout')
  check(newTotal-oldTotal<=40000&&report.west.totals.gross<=40000,'triangle budget')
  await pg.evaluate(()=>document.body.classList.add('recording'))
  for(const [name,p] of Object.entries(details)){
   await pg.evaluate(p=>{B5.shot(p,9.91)},p)
   await pg.waitForTimeout(370)
   await pg.screenshot({path:output('photos/'+name+'.png')})
  }
  const frames=await pg.evaluate(p=>{
   const result=[]
   for(const t of [10,10.2,10.7,11.3,12.4,13.5,14.9,15.3,16.1,16.8,18,19.1]){
    const {base,moving}=B5.shot(p,t)
    result.push([t,base.triangles+moving.triangles,moving.calls])
   }
   return result
  },pose)
  check(sha()===hash,'build changed during run')
  const evidence={hash,renderer:'Three.js r147 · SwiftShader · 1280 × 800 CSS · Playwright',pose,picture,details,...report,oldTotal,newTotal,
   increase:newTotal-oldTotal,calls:base.calls+moving.calls,frames,errors}
  save('checks/render.json',evidence)
  check(!errors.length,errors.join('\n'))
  check(frames.every(([,n])=>n<=oldTotal+40000),'animation budget')
  console.log('PASS',hash,'extra triangles',newTotal-oldTotal,'animation totals',frames.map(a=>a[1]))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
