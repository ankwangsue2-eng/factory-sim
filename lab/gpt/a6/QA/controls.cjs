// Exercise the unmodified public page. CDP supplies real multitouch input
// through Chromium's input router, while Playwright uses native button taps.
// node QA/controls.cjs [index.html] [controls.json]
'use strict'
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
function automation(){
 if(process.env.PW_MODULE)return require(process.env.PW_MODULE)
 try{return require('playwright')}catch(e){
  if(e.code!=='MODULE_NOT_FOUND')throw e
  return require(require('node:child_process').execFileSync('python',['-c',
   "import playwright,pathlib;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
 }
}
const pw=automation()
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))
const dest=path.resolve(process.argv[3]||path.join(__dirname,'controls.json'))
const hash=data=>createHash('sha256').update(data).digest('hex')
const sourceHash=()=>hash(fs.readFileSync(file))
const report={sha256:sourceHash(),pageErrors:[],external:[],tests:[],android:{},desktop:{},passed:false}
const check=(id,pass,detail)=>{
 report.tests.push({id,pass:Boolean(pass),detail})
 console.log(pass?'PASS':'FAIL',id,pass?'':JSON.stringify(detail))
}
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const radians=(x,y)=>Math.abs(Math.atan2(Math.sin(x-y),Math.cos(x-y)))
const settle=(page,count=4)=>page.evaluate(async n=>{
 for(let i=0;i<n;i++)await new Promise(requestAnimationFrame)
},count)
async function open(browser,mobile,output){
 const page=await browser.newPage(mobile?{
  viewport:{width:800,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
 }:{viewport:{width:920,height:600}})
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>report.pageErrors.push(e.stack||e.message))
 page.on('console',m=>{if(m.type()==='error'||/CONTEXT_LOST_WEBGL/.test(m.text()))report.pageErrors.push(m.text().slice(0,360))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))report.external.push(r.url())})
 await page.goto(pathToFileURL(file).href,{waitUntil:'load',timeout:120000})
 await page.evaluate(async()=>{await window.ready})
 await settle(page)
 output.mode=await page.evaluate(()=>({
  userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
  mobile:phone,debug:debugMode,orthographic:cam.isOrthographicCamera,
  bounds:[ctl.minZoom,ctl.maxZoom,ctl.maxPolarAngle],damping:ctl.enableDamping,
  presets:document.querySelectorAll('[data-view],#more').length,
  nav:document.querySelector('nav').getBoundingClientRect().width,
  fv:!!document.querySelector('.fv')?.getClientRects().length,
  canvas:document.querySelectorAll('canvas').length,errors:[...state.errors]
 }))
 const m=output.mode
 check((mobile?'Android':'Desktop')+' normal mode',m.mobile===mobile&&!m.debug&&!m.presets&&!m.nav&&!m.fv&&m.canvas===1&&m.orthographic&&m.damping&&!m.errors.length&&m.bounds.join('/')==='0.2/7/1.3',m)
 return page
}
async function sample(page,output,name){
 const state=await page.evaluate(()=>{
  const [x,y,z,heading,pitch,span]=readPose()
  const fv=document.querySelector('.fv')
  return {x,y,z,heading,pitch,span,zoom:cam.zoom,lower,loading:!!loadingFloor,
   active:FLOORVIEW.active?.id||null,level:FLOORVIEW.sel,
   panel:!!fv?.getClientRects().length,folded:fv?.classList.contains('fold')||false,
   cameraY:cam.position.y,controlsEnabled:ctl.enabled,errors:[...state.errors]}
 })
 output[name]=state
 return state
}
async function diagnostics(page,out,prefix){
 const info=out.diagnostics=await page.evaluate(()=>({
  errorBanner:!!document.querySelector('#fault')?.getClientRects().length,
  inspector:!!document.querySelector('#debug')?.getClientRects().length,
  errors:state.errors,gl:R.getContext().getError(),lost:R.getContext().isContextLost(),
  navCount:performance.getEntriesByType('navigation').length
 }))
 check(prefix+' no console overlays or WebGL error',!info.errorBanner&&!info.inspector&&!info.errors.length&&!info.gl&&!info.lost&&info.navCount===1,info)
}
async function mobile(browser){
 const out=report.android,page=await open(browser,true,out)
 const cdp=await page.context().newCDPSession(page)
 const source=await page.evaluateHandle(()=>({context:R.getContext(),canvas:R.domElement}))
 const body=page.locator('.fv')
 const dataButton=body.locator('button[data-k="0"]')
 const exit=body.locator('.fvout')
 const same=()=>page.evaluate(original=>original.context===R.getContext()&&original.canvas===R.domElement&&document.querySelectorAll('canvas').length===1,source)
 // Hash three horizontal GPU scanlines, without taking or saving a screenshot.
 // All reads happen before the frame is presented. The drawing buffer is
 // transient when preserveDrawingBuffer is false.
 const fingerprint=async()=>page.evaluate(()=>new Promise((resolve,reject)=>requestAnimationFrame(()=>{
  try{
   const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const buf=new Uint8Array(w*4),tones=new Set()
   let hash=2166136261
   for(const y of [.37,.50,.63]){
    gl.readPixels(0,Math.floor(y*h),w,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
    for(let i=0;i<buf.length;i+=4){
     const rgb=(buf[i]<<16)|(buf[i+1]<<8)|buf[i+2]
     tones.add(rgb);hash=Math.imul(hash^rgb,16777619)
    }
   }
   if(tones.size<16)throw Error('Blank scene on GPU scanlines')
   resolve((hash>>>0).toString(16).padStart(8,'0'))
  }catch(e){reject(e)}
 })))
 async function gesture(path,steps=7){
  const event=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,
   touchPoints:points.map(([x,y],id)=>({x,y,id:id+1,radiusX:3,radiusY:3,force:1}))})
  await event('touchStart',path(0))
  for(let i=1;i<=steps;i++)await event('touchMove',path(i/steps))
  await event('touchEnd',[])
  await settle(page,5)
 }
 const dual=(r,dx=0,dy=0,a=0)=>[-1,1].map(s=>[335+dx+s*r*Math.cos(a),205+dy+s*r*Math.sin(a)])
 const first=await sample(page,out,'start')
 await gesture(t=>[[336+20*t,200-8*t]],5)
 const pan=await sample(page,out,'pan')
 check('single-finger pan',delta(pan,first)>.25&&Math.abs(pan.zoom-first.zoom)<.001,{metres:delta(pan,first)})
 await gesture(t=>dual(28+t*92))
 const pinch=await sample(page,out,'pinch')
 check('pinch zoom',pinch.zoom>pan.zoom*1.5&&pinch.span<pan.span*.75,pinch)
 check('floor selector by proximity',pinch.panel&&pinch.active==='dept'&&!first.panel,pinch)
 await gesture(t=>dual(57,0,t*32))
 const tilt=await sample(page,out,'tilt')
 check('two-finger vertical tilt',radians(tilt.pitch,pinch.pitch)>.026,tilt)
 await gesture(t=>dual(65,0,0,t*.73),9)
 const twist=await sample(page,out,'twist')
 check('two-finger twist',radians(twist.heading,tilt.heading)>.18,twist)
 const openList=async()=>{
  await body.waitFor({state:'visible'})
  if(!await dataButton.isVisible())await body.locator('.fvn').tap()
  await dataButton.waitFor({state:'visible'})
 }
 await openList()
 const bounds=out.floorBounds=await body.evaluate(el=>{
  const {left,right,top,bottom}=el.getBoundingClientRect()
  return {left,right,top,bottom,width:innerWidth,height:innerHeight}
 })
 const menu=out.floors=await body.locator('button[data-k]').evaluateAll(list=>list.map(b=>({
  name:b.textContent,disabled:b.disabled,dim:parseFloat(getComputedStyle(b).opacity),visible:!!b.getClientRects().length
 })))
 const nameOrder=['옥상',...Array.from({length:17},(_,k)=>(17-k)+'층'),...Array.from({length:5},(_,k)=>'지하'+(k+1))]
 check('23 floor controls and 22 disabled',bounds.left>bounds.width/2&&bounds.right<=bounds.width&&bounds.top>=0&&bounds.bottom<=bounds.height+.5&&menu.length===23&&menu.every((b,i)=>b.name===nameOrder[i]&&b.visible&&(b.name==='지하5'?!b.disabled:b.disabled&&b.dim<.7)),menu)
 async function enter(){
  await dataButton.tap()
  await page.waitForFunction(()=>lower&&!loadingFloor&&ctl.enabled&&!!window.B5?.pit&&!!state.b5,null,{timeout:150000})
  await settle(page)
  await exit.waitFor({state:'visible'})
 }
 const initial=await sample(page,out,'beforeEntry')
 out.exteriorView=await fingerprint()
 await enter()
 const b5=await sample(page,out,'basement')
 const savedFirst=out.savedFirst=await page.evaluate(()=>saved.pose.slice())
 const ref=await page.evaluateHandle(()=>window.B5)
 const pit=out.pit=await page.evaluate(()=>{
  const pit=B5.pit,a=pit.geometry.attributes.position
  let ylo=Infinity,yhi=-Infinity
  for(let i=0;i<a.count;i++){ylo=Math.min(ylo,a.getY(i));yhi=Math.max(yhi,a.getY(i))}
  // First four quads face the inside of the pit. Ignore the large scenery
  // plane and the bottom face when computing the bounds of the four walls.
  const norm=pit.geometry.attributes.normal,edge=[Infinity,Infinity,-Infinity,-Infinity],faces=[]
  for(let i=0;i<24;i++){
   const x=a.getX(i),z=a.getZ(i)
   edge[0]=Math.min(edge[0],x);edge[1]=Math.min(edge[1],z)
   edge[2]=Math.max(edge[2],x);edge[3]=Math.max(edge[3],z)
   if(i%6===0)faces.push([norm.getX(i),norm.getY(i),norm.getZ(i)])
  }
  return {name:pit.name,depth:B5.depth,offset:pit.position.y,ylo,yhi,vertices:a.count,
   edge,faces,visible:pit.visible&&pit.material.visible,lock:FV.rect.slice(),
   b5Calls:state.b5.base.calls,under:document.body.classList.contains('under'),
   ownScene:pit.parent!==S,ready:!!boot.stats.basementFull,errors:window.b5Quality?.errors||[],
   button:document.querySelector('.fvout').textContent}
 })
 out.undergroundView=await fingerprint()
 check('B5 tap changes view and preserves WebGL context',await same()&&b5.lower&&b5.level===0&&b5.panel&&pit.under&&pit.ready&&pit.b5Calls>0&&!pit.errors.length&&out.exteriorView!==out.undergroundView&&Math.abs(initial.y-b5.y)>.2,b5)
 const footprint=[240.5,-93.9,376.8,73]
 check('cutaway pit geometry and origin',pit.visible&&pit.ownScene&&pit.name==='dept_pit'&&Math.abs(pit.depth+23.9)<.0001&&Math.abs(pit.depth+pit.offset)<.0001&&Math.abs(pit.yhi)<.0001&&Math.abs(pit.ylo-pit.depth+.37)<.0001&&pit.vertices===36&&pit.button==='밖으로 ✕'&&footprint.every((v,i)=>Math.abs(pit.edge[i]-v)<.0001&&pit.lock[i]===v)&&pit.faces.flat().join('/')==='0/0/1/0/0/-1/1/0/0/-1/0/0',pit)
 await gesture(t=>dual(38+t*52))
 const deep=await sample(page,out,'b5Zoom')
 check('B5 zoom',deep.lower&&deep.level===0&&deep.zoom>b5.zoom*1.25,deep)
 await gesture(t=>[[310+t*48,220+t*12]])
 const moved=await sample(page,out,'b5Pan')
 check('B5 pan and floor lock',moved.lower&&moved.level===0&&moved.panel&&delta(deep,moved)>.2,moved)
 async function leave(){
  await exit.tap()
  await page.waitForFunction(()=>!lower&&FLOORVIEW.sel==null&&!document.body.classList.contains('under'))
  await settle(page)
 }
 await leave()
 const back=await sample(page,out,'exit')
 // Pin the instant of selection, not the earlier moment before the browser
 // dispatched the tap. Neither floor may inherit the other's inertia.
 const restored=(b,p)=>Math.hypot(b.x-p[0],b.y-p[1],b.z-p[2],radians(b.heading,p[3]),b.pitch-p[4],b.span-p[5])<.0001
 check('outside button restores exterior',await same()&&!back.lower&&back.panel&&back.level==null&&restored(back,savedFirst)&&Math.abs(back.y-initial.y)<.001&&Math.abs(back.span-initial.span)<.01&&await exit.isHidden(),back)
 await openList()
 await enter()
 const again=await sample(page,out,'return')
 const savedSecond=out.savedSecond=await page.evaluate(()=>saved.pose.slice())
 check('re-enter from floor list reuses basement',await same()&&again.lower&&again.level===0&&await page.evaluate(old=>old===window.B5,ref),again)
 await leave()
 const final=await sample(page,out,'final')
 check('second exit keeps one canvas',!final.lower&&final.controlsEnabled&&restored(final,savedSecond)&&restored(final,savedFirst)&&await same(),final)
 await diagnostics(page,out,'Android')
 await page.close()
}
async function desktop(browser){
 const out=report.desktop,page=await open(browser,false,out)
 const start=await sample(page,out,'start')
 const drag=async(button,x,y)=>{
  await page.mouse.move(420,276)
  await page.mouse.down({button})
  await page.mouse.move(x,y,{steps:6})
  await page.mouse.up({button})
  await settle(page,5)
 }
 await drag('left',454,290)
 const pan=await sample(page,out,'pan')
 check('desktop left drag pans',delta(start,pan)>.5&&radians(start.heading,pan.heading)<.001,pan)
 await drag('right',470,295)
 const orbit=await sample(page,out,'orbit')
 check('desktop right drag rotates',radians(pan.heading,orbit.heading)>.045,orbit)
 await page.mouse.wheel(0,-120)
 await settle(page)
 const zoom=await sample(page,out,'zoom')
 check('desktop wheel zoom',zoom.zoom>orbit.zoom&&zoom.span<orbit.span,zoom)
 await diagnostics(page,out,'Desktop')
 await page.close()
}
async function run(){
 const browser=await pw.chromium.launch({headless:true,
  ...(process.env.CHROME?{executablePath:process.env.CHROME}:process.platform==='win32'?{channel:'chrome'}:{}),
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-accelerated-2d-canvas','--disable-background-timer-throttling']
 })
 try{
  for(const test of [mobile,desktop])try{await test(browser)}catch(e){console.error(e);report.pageErrors.push(e.stack)}
 }finally{await browser.close()}
 report.fileUnchanged=sourceHash()===report.sha256
 report.passed=report.fileUnchanged&&!report.pageErrors.length&&!report.external.length&&report.tests.every(t=>t.pass)
}
run().catch(e=>{console.error(e);report.pageErrors.push(e.stack)}).finally(()=>{
 fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n')
 if(!report.passed)process.exitCode=1
})
