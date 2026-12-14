// Offline numeric checks. No screenshots. Install Playwright and set PW_MODULE if needed.
const pw=require(process.env.PW_MODULE||'playwright'),url=require('url'),path=require('path'),fs=require('fs')
const file=name=>path.resolve(__dirname,name)
const hash=n=>require('crypto').createHash('sha256').update(fs.readFileSync(file(n))).digest('hex')
const save=(name,a)=>fs.writeFileSync(file(name+'.json'),JSON.stringify(a,null,2))
;(async()=>{
 const mobile=process.argv.includes('mobile'),debug=!mobile
 const br=await pw.chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 const errors=[],report={hash:hash('../index.html'),offline:true,browser:br.version(),mobile,cpu:mobile?4:1,errors,floors:{}}
 try{
 const p=await br.newPage({offline:true,viewport:mobile?{width:390,height:844}:{width:1136,height:700},deviceScaleFactor:mobile?3:1,isMobile:mobile,hasTouch:mobile,...(mobile?{userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36'}:{})})
 p.on('pageerror',e=>errors.push(e.stack.slice(0,500)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 const c=await p.context().newCDPSession(p)
 if(mobile)await c.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.goto(url.pathToFileURL(file('../index.html')).href+(debug?'?debug':''))
 report.boot=await p.evaluate(async()=>({ok:await window.ready,first:boot.stats.firstPaintMs,full:boot.stats.fullMs,errors:window.quality?.errors,dpr:R.getPixelRatio(),bake:boot.stats.outdoorBake,actual:[el.width,el.height],buttons:document.querySelectorAll('button[data-view]').length}))
 console.log('boot',report.boot.first,report.boot.full,report.boot.dpr)
 if(!report.boot.ok)throw Error('boot')
 if(debug)save('exterior',await p.evaluate(()=>window.quality))
 for(let i=0;i<2;i++)await p.locator('#plus').click()
 await p.locator('.fv .fvn').waitFor({state:'visible',timeout:5000})
 report.before=await p.evaluate(()=>({pose:readPose(),keys:[...document.querySelectorAll('.fv button[data-k]:enabled')].map(b=>b.textContent),disabled:document.querySelector('.fv button[data-k="5"]').disabled}))
 async function sample(ms){
 return await p.evaluate(async ms=>{
 const frame=()=>new Promise(requestAnimationFrame)
 for(let i=0;i<18;i++)await frame()
 let start=await frame(),dt=0,n=B5.draws,frames=0
 while(dt<ms){dt=(await frame())-start;frames++}
 return {seconds:dt/1000,draws:B5.draws-n,frames,fps:(B5.draws-n)*1000/dt,calls:state.b5.moving.calls,staticCalls:state.b5.base.calls,baseTriangles:state.b5.base.triangles,movingTriangles:state.b5.moving.triangles,cull:state.b5.base.culling,span:size,bake:B5.bakeSize,scale:clarity.scale,gl:R.getContext().getError()}
 },ms)
 }
 for(const [key,k] of [['B1',4],['B2',3],['B3',2],['B4',1],['B5',0]]){
 const btn=p.locator('.fv button[data-k="'+k+'"]')
 if(!await btn.isVisible())await p.locator('.fv .fvn').click()
 await btn.click()
 await p.waitForFunction(key=>window.PARKING?.floor?.level===key&&!!state.b5,key,{timeout:55000})
 const d=report.floors[key]=await p.evaluate(()=>({timing:state.b5Startup,level:B5.level,depth:B5.depth,errors:B5.quality.errors,pass:B5.quality.pass,doors:PARKING.doors.length,capacity:B5.capacity,art:B5.quality.art?.images,pose:readPose(),textures:R.info.memory.textures,dpr:R.getPixelRatio(),free:B5.free}))
 d.home=await sample(mobile?5000:500)
 console.log(key,JSON.stringify(d.home),d.errors.slice(0,2))
 if(key==="B1"){d.food=await p.evaluate(()=>B5.quality)}else if(debug){
  save(key,await p.evaluate(()=>B5.quality))
  d.guide=await require('./guideTest.cjs')(p)
  console.log(key,'guide',d.guide.errors.slice(0,2))
  d.walls=await require('./wallTest.cjs')(p)
  console.log(key,'walls',d.walls.errors.slice(0,2),d.walls.duration)
  d.handles=await p.evaluate(()=>{
    const errors=[],a=PARKING.doors
    for(let h of a){
     if(typeof h.release!=='function'||h.level!==activeKey){errors.push(h.id);continue}
     for(const u of [-.1,0,.5,1,1.1]){h.setOpen(u);if(Math.abs(h.open-Math.min(1,Math.max(0,u)))>1e-6)errors.push([h.id,u,h.open])}
     h.release()
    }
    return {errors,ids:new Set(a.map(h=>h.id)).size}
  })
 }
 await p.evaluate(()=>{armed=false;view=-2;setPose(activeKey==="B1"?[279.08,2.20,19.758,2.4606558,.38,3.3]:activeKey==="B2"?[290.4,1.4,-16.5,Math.PI,.29,6]:B5.b5Guide.views.accessible);dirty=true})
 d.close=await sample(mobile?3300:350)
 console.log(key,'close',d.close.fps,d.close.scale)
 await p.evaluate(p=>{armed=false;view=-2;setPose(p);dirty=true},d.pose)
 await p.waitForFunction(()=>!dirty)
 }
 await p.locator('.fvout').click()
 await p.waitForFunction(()=>!lower)
 report.exit=await p.evaluate(async()=>{let n=window.B5.draws;for(let i=0;i<12;i++)await boot.frame();return {level:PARKING.level,pose:readPose(),undergroundDraws:window.B5.draws-n,gl:R.getContext().getError(),maxTexture:boot.stats.maxTexture}})
 if(!mobile){
  await p.evaluate(async()=>{await enterFloor('B1');paused=true;let pose=[299.6,1.2,-26.5,-.44,.68,26.5];setPose(pose);drawB5(0)})
  report.roundtrip=await p.evaluate(async()=>{
   let pose=readPose();const transitions=[]
   for(const k of ['B1','B2','B1']){
    await PARKING.open(k)
    const x=PARKING.floor
    x.shot(pose,9.91)
    transitions.push({level:x.level,depth:x.depth,pose:readPose(),gl:R.getContext().getError(),pass:x.quality.pass})
   }
   PARKING.exit()
   return {pose,transitions,street:readPose()}
  })
 }
 console.log('exit',report.exit.undergroundDraws,errors.slice(0,1))
 }catch(e){errors.push(e.stack.slice(0,660));console.error(errors.slice(0,2));process.exitCode=1}
 finally{save(mobile?'mobile':'desktop',report);await br.close()}
})().catch(e=>{console.log(e.stack.slice(0,660));process.exitCode=1})
