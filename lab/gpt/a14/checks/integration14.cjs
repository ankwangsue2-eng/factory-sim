// Offline viewport and transition checks. SwiftShader timings are not phone timings.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html')
const options={executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-accelerated-video-decode','--enable-gpu','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--no-sandbox']}
const software=process.argv.includes('--software')
if(software)options.args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader')
else if(process.argv.includes('--compat'))options.args.push('--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--disable-direct-composition')
const a={software,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),host:'Windows WebGL, GPU, 390 x 844 CSS, touch, requested DPR 3, uncapped CPU. Not a physical phone.',errors:[],levels:[]}
function save(){fs.writeFileSync(path.join(__dirname,'integration14.json'),JSON.stringify(a,null,1))}
function fail(msg){a.errors.push(String(msg).slice(0,350));console.log(a.errors.at(-1))}
function check(v,msg){if(!v)fail(msg)}
async function main(){
 const b=await chromium.launch(options)
 try{
  const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
  pg.on('pageerror',e=>fail(e.stack||e))
  pg.on('console',m=>{if(m.type()==='warning')console.log('GPU',m.text().slice(0,230))})
  pg.on('framenavigated',f=>console.log('load',f.url().split('/').pop()))
  await pg.addInitScript(()=>document.addEventListener('webglcontextlost',e=>console.warn('lost',e.statusMessage,window.R6Health?.stage),true))
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|program|WebGL.*INVALID/.test(m.text()))fail(m.text())})
  await pg.route(/^https?:/,r=>r.abort())
  await pg.goto(pathToFileURL(file).href,{timeout:150000})
  a.start=await pg.evaluate(async()=>{
   if(!await window.ready)throw Error('startup '+document.getElementById('recover').innerText+' lost '+window.R6Health.lost)
   paused=true;view=-2;armed=false;follow=null;dirty=false
   const gl=R.getContext()
   const renderer=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
   return {renderer,width:el.width,height:el.height,dpr:R.getPixelRatio(),scale:clarity.scale,firstPaintMs:boot.stats.firstPaintMs,fullMs:boot.stats.fullMs,errors:quality.errors}
  })
  check(a.start.dpr===2&&a.start.scale===1&&!a.start.errors.length,'boot')
  console.log(a.start);save()
  a.parking=[]
  for(const k of ['B2','B3','B4','B5']){
   const data=await pg.evaluate(async k=>{
    const c=await enterFloor(k)
    if(!c)throw Error('floor failed '+k)
    paused=true;armed=false;view=-2;dirty=false;follow=null
    const hold=loadingFloor;loadingFloor='warm'
    const frames=[]
    for(let p of (k==='B2'?[[347.45,1,-6.75,0,1.36,45],[347.45,.6,7.57,-.79,.33,3.72]]:[[300,1,-12,0,1.0,139]])){
     setPose(p);c.pose(p);const start=c.shot(p,15)
     const fleet=c.valet
     let samples=[],visible=0,detail=0
     for(let o of fleet||[]){if(o.visible)visible++;if(o.visible&&o.detail)detail++}
     const raf=()=>new Promise(r=>requestAnimationFrame(r))
     for(let j=0;j<12;j++){c.render(15+j/60);await raf()}
     let t0=performance.now(),t=t0
     for(let j=0;j<90;j++){c.render(15.2+j/60);await raf();let u=performance.now();samples.push(+(u-t).toFixed(2));t=u}
     frames.push({p,fps:+(90000/(t-t0)).toFixed(2),samples,triangles:start.base.triangles,calls:start.base.calls,fleet:fleet?.length,visible,detail})
    }
    const check=c.b5Guide.inspect()
    loadingFloor=hold
    return {k,bake:c.bakeSize,capacity:c.capacity,frames,free:c.free,errors:[...c.quality.errors,...check.errors],gl:R.getContext().getError()}
   },k)
   a.parking.push(data);save()
   console.log(k, data.frames.map(x=>[x.fps,x.visible,x.detail]),data.errors)
   check(data.gl===0&&!data.errors.length&&data.capacity===({B5:265,B4:264,B3:347,B2:139})[k],k+' parking')
   if(k==='B2')check(data.frames[0].fleet===8&&data.frames[0].visible===8&&!data.frames[0].detail&&data.frames[1].detail>=1,'V8 LOD')
  }
  a.gate=await pg.evaluate(async()=>{
   const f=await enterFloor('B1')
   if(!f)throw Error('B1')
   paused=true;armed=false;view=-2
   const p=[300,1,11,0,1.22,32]
   setPose(p);f.pose(p);dirty=false;f.render(12.14)
   const t=performance.now()
   let n=0
   for(let i=0;i<60;i++){f.render(13+i/60);await new Promise(r=>requestAnimationFrame(r));n++}
   const stops=[1.5,5.9,10.5].map(t=>f.C.seekLift14(t))
   f.C.seekLift14()
   return {stops,errors:f.quality.errors,gl:R.getContext().getError(),wc:f.C.wc13,gate:f.C.service?.gate,ev:f.C.service?.elevators,stats:f.C.stats,bake:f.bakeSize,fps:+(1000*n/(performance.now()-t)).toFixed(2)}
  })
  check(!a.gate.errors.length&&!a.gate.gl&&a.gate.wc?.length===5,'B1')
  console.log('B1',a.gate.fps,a.gate.wc?.length);save()
  for(const level of Array.from({length:17},(_,i)=>String(i+1)+'F')){
   const row=await pg.evaluate(async({k,software})=>{
    const f=await enterFloor(k),C=f.C
    if(!f)throw Error('entry '+k)
    paused=true;view=-2;armed=false;follow=null
    const p=CINEMA.home(k)
    setPose(p);f.pose(p);dirty=false
    const first=f.render(12.1),frame=f.render(12.2)
    if(R.getContext().isContextLost())throw Error('context lost '+k)
    const sum=t=>({triangles:t.base.triangles+t.moving.triangles,calls:t.base.calls+t.moving.calls})
    const row={k,slice:C.section12,errors:f.quality.errors,cut:C.cutHeight,expected:window.JYP_DATA.levels[parseInt(k)-1]+1.8,world:f.world===S,structure:f.quality.structure,refresh:sum(first),cached:sum(frame),wc:C.wc13||[],service:{EV:C.service?.elevators,staff:C.service?.staff13,esc:C.service?.escalators},decor:C.decorMetrics||null,esc:C.service?.escalators.map(e=>e.id),lift:C.service?.elevators.length}
    row.buildMs=f.quality.ms
    if(k==='1F'){
     row.stops=[1.5,5.9,10.5].map(t=>C.seekLift14(t));C.seekLift14();row.actors=C.nav.actors.length;row.seats=[1,2,3,4].map(i=>[C.seats.filter(t=>t[0]===i).length,C.wheelchairSeats.filter(t=>t[0]===i).length])
     row.openings=C.doors.filter(d=>/^H[1-4]|^D9[ab]|^D10$|^D11[ab]/.test(d.id)).map(d=>d.id)
     row.switch=[f.high]
     const button=id=>document.getElementById(id).click()
     button('film-flip');row.switch.push(f.high);button('film-flip');row.switch.push(f.high)
     button('film-section');row.reset=f.inside
     f.qualityMode(true);row.lite=clarity.scale;f.qualityMode(false);row.normal=clarity.scale
    }
    if(k==='4F'){
     row.yard=C.yardMetrics
     const v=C.screens.find(s=>s.yard)
     f.setInside(true);setDay(2);let p=[300,21,-10,.1,1.0,74];setPose(p);f.pose(p)
     row.reels=[]
     for(const m of [720,1260.58,1321]){
      CINEMA.minutes=m;paused=m!==1260.58
      f.render(13.02);paused=true
      row.reels.push([m,v?.q?.file,v?.mode,v?.visible,C.screens.filter(s=>s.video&&!s.video.paused).length])
     }
     CINEMA.minutes=null;setDay(0)
    }
    if(C.cafeMetrics){const r=C.cafeMetrics[parseInt(k)];row.cafe=[r.indoor,r.outdoor,r.tables];row.visitors=C.guestMetrics}
    if(['1F','4F','5F','6F','10F','11F','13F','14F','15F','16F','17F'].includes(k)){
     if(k==='1F')f.setInside(false)
     if(k==='4F'){CINEMA.minutes=null;setDay(0);f.setInside(false);const p=CINEMA.home(k);setPose(p);f.pose(p)}
     const hold=loadingFloor;loadingFloor='benchmark';paused=false
     dirty=false
     const raf=()=>new Promise(r=>requestAnimationFrame(r))
     const series=[],count=software?5:90
     f.render(15.5);for(let j=0;j<(software?1:12);j++){f.render(15.5+j*.02);await raf()}
     let t=performance.now()
     for(let i=0;i<count;i++){
      f.render(16+i*.04);await raf();let u=performance.now();series.push(Math.round(u-t));t=u
     }
     const duration=series.reduce((a,b)=>a+b,0);row.gpuFramesMs=series;paused=true;loadingFloor=hold
     row.gpuFPS=+(series.length*1000/duration).toFixed(2)
    }
    if(R.getContext().isContextLost())throw Error('context lost '+k);row.gl=R.getContext().getError()
    return row
   },{k:level,software})
   if(row.pic){
    const output=path.join(root,'comparisons','floors')
    fs.mkdirSync(output,{recursive:true})
    fs.writeFileSync(path.join(output,level+'.jpg'),Buffer.from(row.pic.split(',')[1],'base64'))
    delete row.pic
   }
   a.levels.push(row)
   console.log(level,row.cut,row.cached,row.cafe,row.gpuFPS)
   check(row.world&&row.structure?.facade&&row.gl===0&&!row.errors.length&&Math.abs(row.cut-row.expected)<.001,level+' section or GL')
   check(row.slice?.level===level&&row.slice?.wallCaps>0,level+' floor plan');check(row.wc.filter(w=>w.key===level).length===({ '12F':0,'17F':1 }[level]??2),level+' wc')
   if(level==='1F'){
    for(const a1 of [a.gate.stops,row.stops])check(a1.length===3&&a1[0].length===2&&Math.abs(a1[0][0].h-a1[2][0].h)>4.99&&a1[1].every(car=>car.open===0),'lift transition')
   }
   if(level==='1F')check(row.actors===10&&row.switch.join()==='false,true,false'&&!row.reset&&row.lite===.75&&row.normal===1,level+' buttons')
   if(level==='4F')check(row.yard.capacity===240&&row.yard.trees===13&&row.yard.mats===0&&row.yard.screenPanels===5&&row.reels[2][1]==='off'&&row.reels.every(r=>r[4]<=2),'4F yard and schedule')
   save()
  }
  a.navigation=await pg.evaluate(async()=>{
   const k='14F',f=await enterFloor(k)
   f.focus();f.pose(readPose());f.render(1)
   let ref=f.referenceKey
   f.setInside(false);f.pose(readPose());f.render(1.2)
   return {ref,inside:f.inside,gl:R.getContext().getError()}
  })
  check(a.navigation.ref==='14a'&&!a.navigation.inside&&!a.navigation.gl,'walkthrough')
  a.restore=await pg.evaluate(()=>{
   window.leaveB5();paused=true;dirty=false
   return {exterior:!lower,localClip:R.localClippingEnabled,gl:R.getContext().getError(),scale:clarity.scale}
  })
  check(a.restore.exterior&&!a.restore.localClip&&a.restore.gl===0,'restore')
  check(a.levels.slice(3,7).map(r=>r.cafe[0]).join()==='160,160,84,42'&&a.levels.slice(3,7).map(r=>r.cafe[1]).join()==='24,36,36,36','cafe')
  a.pass=!a.errors.length
 }finally{save();await b.close()}
 if(a.errors.length)process.exitCode=1
}
main().catch(e=>{fail(e.stack);save();process.exitCode=1})
