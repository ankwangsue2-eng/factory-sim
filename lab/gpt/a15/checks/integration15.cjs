// Offline viewport and transition checks. SwiftShader timings are not phone timings.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const baseline=process.argv.includes('--baseline'),b2only=process.argv.includes('--b2-only')
const root=path.resolve(__dirname,baseline?'../../a14':'..'),file=path.join(root,'index.html')
const outArg=process.argv.find(a=>a.startsWith('--out='))
const output=outArg?path.resolve(outArg.slice(6)):path.join(__dirname,'integration15'+(baseline?'-baseline':'')+(b2only?'-b2':'')+'.json')
const options={executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-accelerated-video-decode','--enable-gpu','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--no-sandbox']}
const software=process.argv.includes('--software')
if(software)options.args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader')
else if(process.argv.includes('--compat'))options.args.push('--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--disable-direct-composition')
const a={software,baseline,b2only,compat:process.argv.includes('--compat'),method:'B2 averages are requestAnimationFrame rates for the local renderer. Fixed views reuse the baked pass, sweeps change pose and re-bake every measured frame. Stationary 90 frames each, pan 180, zoom 150, orbit 90 (shortened for software). No device timing claim.',sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),host:'Windows WebGL, '+(software?'software':'hardware requested')+', 390 x 844 CSS, touch, requested DPR 3, uncapped CPU. Not a physical phone.',errors:[],levels:[]}
function save(){fs.writeFileSync(output,JSON.stringify(a,null,1))}
function fail(msg){a.errors.push(String(msg).slice(0,350));console.log(a.errors.at(-1))}
function check(v,msg){if(!v)fail(msg)}
async function main(){
 const b=await chromium.launch(options)
 try{
  const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
  pg.on('pageerror',e=>fail(e.stack||e))
  pg.on('console',m=>{if(m.type()==='warning')console.log('GPU',m.text().slice(0,230))})
  pg.on('framenavigated',f=>console.log('load',f.url().split('/').pop()))
  await pg.addInitScript(()=>document.addEventListener('webglcontextlost',e=>console.error('webglcontextlost',e.statusMessage,window.R6Health?.stage),true))
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|program|WebGL.*INVALID/.test(m.text()))fail(m.text())})
  await pg.route(/^https?:/,r=>r.abort())
  await pg.goto(pathToFileURL(file).href,{timeout:150000})
  a.start=await pg.evaluate(async()=>{
   if(!await window.ready)throw Error('startup '+document.getElementById('recover').innerText+' lost '+window.R6Health.lost)
   paused=true;view=-2;armed=false;follow=null;dirty=false
   const gl=R.getContext()
   const extension=gl.getExtension('WEBGL_debug_renderer_info')
   const renderer=extension?gl.getParameter(extension.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
   return {renderer,width:el.width,height:el.height,dpr:R.getPixelRatio(),scale:clarity.scale,firstPaintMs:boot.stats.firstPaintMs,fullMs:boot.stats.fullMs,errors:quality.errors}
  })
  check(a.start.dpr===2&&a.start.scale===1&&!a.start.errors.length,'boot')
  if(!software&&/swiftshader|llvmpipe|software/i.test(a.start.renderer))fail('GPU unavailable, renderer is software. Use --software for correctness checks.')
  console.log(a.start);save()
  a.parking=[]
  for(const k of (b2only?['B2']:['B2','B3','B4','B5'])){
   const data=await pg.evaluate(async({k,software,baseline})=>{
    const startTime=performance.now()
    const c=await enterFloor(k)
    if(!c)throw Error('floor failed '+k)
    paused=true;armed=false;view=-2;dirty=false;follow=null
    const hold=loadingFloor;loadingFloor='warm'
    const measurement={k,entryMs:+(performance.now()-startTime).toFixed(1),bake:c.bakeSize,capacity:c.capacity,frames:[],sweeps:[],checks:[],errors:[...c.quality.errors]}
    const bad=msg=>{if(!measurement.errors.includes(msg))measurement.errors.push(msg)}
    const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    const round=x=>+x.toFixed(2)
    const stats=samples=>{
     const ms=samples.reduce((sum,n)=>sum+n,0)
     const sorted=[...samples].sort((a,b)=>a-b)
     return {fps:round(samples.length*1000/ms),ms:round(ms),p50ms:round(sorted[Math.floor(samples.length*.5)]),p95ms:round(sorted[Math.ceil(samples.length*.95)-1]),maxMs:round(sorted.at(-1)),above25ms:samples.filter(v=>v>25).length,samples:samples.map(round)}
    }
    const gpu=()=>{const g=R.getContext();if(g.isContextLost())throw Error(k+' context lost');const err=g.getError();if(err)bad('WebGL '+err);return err}
    const fixed=(p,t)=>{setPose(p);dirty=false;return c.shot(p,t)}
    const spans=new Set(),active=new Set()
    let peak=0,peakDetail=0
    function probe(frame,p){
     const items=c.valet||[],seen=items.filter(row=>row.visible),visible=seen.length
     const detail=seen.filter(row=>row.detail).length
     const triangles=frame.base.culling?.valet?.triangles||0
     const ids=seen.map(row=>row.bay)
     const lod=seen.map(row=>baseline?(row.detail?0:2):row.lod)
     if(k==='B2'){
      if(items.length!==8||new Set(items.map(r=>r.bay)).size!==8)bad('expected 8 distinct valet spaces')
      if(visible&&(!Number.isFinite(triangles)||triangles<=0||triangles>100000))bad('visible valet triangle budget')
      if(!baseline){
       if(detail>2)bad('more than two detailed cars')
       if(lod.some(n=>![0,1,2].includes(n)))bad('unsupported detail level')
       if(lod.filter(n=>n===0).length!==detail)bad('inconsistent near flags')
       if(p[5]>=35&&lod.some(n=>n!==2))bad('expected far models at wide view')
       for(let i=0;i<lod.length;i++)if(lod[i]===0)active.add(ids[i])
      }
      for(const n of lod)spans.add(n)
      peak=Math.max(peak,triangles);peakDetail=Math.max(peakDetail,detail)
     }
     return {fleet:items.length,visible,detail,ids,lod,valetTriangles:triangles,triangles:frame.base.triangles,calls:frame.base.calls,movingTriangles:frame.moving.triangles,movingCalls:frame.moving.calls}
    }
    try{
     const stationary=k==='B2'?[
      ['overview',[347.45,1,-6.75,0,1.36,45]],
      ['E-14',[347.45,.6,7.57,-.79,.33,3.72]],
      ['E-15',[347.45,.85,4.715,-1.01,.4,4.52]],
      ['E-18',[347.45,.85,-3.86,-1.07,.32,4.68]],
      ['middle',[347.45,.7,-15.3,-.18,1.15,18]],
      ['E-24',[347.45,.64,-21,-.89,.41,4.1]]
     ]:[['floor',[300,1,-12,0,1.0,139]]]
     let t=15
     for(const [label,p] of stationary){
      const snap=probe(fixed(p,t),p)
      if(label==='overview'&&(snap.visible!==8||snap.detail!==0))bad('overview visibility')
      const samples=[],count=software?6:90
      for(let j=0;j<(software?2:12);j++){c.render(t+=1/60);await raf()}
      let last=performance.now()
      for(let j=0;j<count;j++){
       c.render(t+=1/60)
       await raf();const end=performance.now()
       samples.push(end-last);last=end
      }
      measurement.frames.push({label,p,...stats(samples),...snap})
      gpu()
     }
     if(k==='B2'){
      // Inspect all 8 actual parked transforms at the centre of the frame.
      for(const row of c.valet){
       const p=[row.position[0],.7,row.position[2],-1.05,.45,4.2],snap=probe(fixed(p,t+=1/60),p)
       measurement.checks.push({bay:row.bay,p,...snap})
       if(snap.lod[snap.ids.indexOf(row.bay)]!==0)bad('close view '+row.bay)
      }
      // Force a fresh static pass on every moving frame. No readPixels, screenshots,
      // artificial timeouts or changes to the application's pixel ratio during sampling.
      const arc=u=>(1-Math.cos(u*Math.PI))/2
      const sequences=[
       ['pan',180,u=>[347.45,.86,7.57-28.57*u,-1.27+.31*Math.cos(u*2*Math.PI),.52+.13*Math.sin(u*Math.PI),6.0]],
       ['zoom',150,u=>{const s=arc(u);return [347.45,1-.3*s,-6.75+2.89*s,-.84*s,1.36-.96*s,45*Math.pow(3.96/45,s)]}],
       ['orbit',90,u=>[347.45,.76,4.715,-.37-2.31*arc(u),.54-.15*Math.sin(u*Math.PI),5.1]]
      ]
      for(const [label,length,at] of sequences){
       const n=software?Math.min(length,14):length
       const samples=[],changes=[],peakByFrame={triangles:0,calls:0,valetTriangles:0,detail:0}
       const p0=at(0)
       fixed(p0,t+=1/60)
       for(let i=0;i<(software?2:8);i++){c.render(t+=1/60);await raf()}
       let last=performance.now(),prev=''
       for(let i=1;i<=n;i++){
        const p=at(i/n)
        setPose(p);dirty=false;c.pose(p)
        const snap=probe(c.render(t+=1/60),p)
        const state=snap.ids.map((id,j)=>id+'@'+snap.lod[j]).join(',')
        if(state!==prev){changes.push({i,span:round(p[5]),state,tri:snap.valetTriangles});prev=state}
        for(const k of Object.keys(peakByFrame))peakByFrame[k]=Math.max(peakByFrame[k],snap[k])
        await raf();const end=performance.now();samples.push(end-last);last=end
       }
       gpu()
       measurement.sweeps.push({label,from:p0,to:at(1),...stats(samples),peak:peakByFrame,changes})
      }
      measurement.peakValetTriangles=peak
      measurement.peakDetail=peakDetail
      measurement.nearBays=[...active].sort()
      measurement.lods=[...spans].sort()
      if(!baseline&&(active.size!==8||measurement.lods.join(',')!=='0,1,2'))bad('incomplete LOD coverage')
     }else if(c.valet?.length)bad('parked B2 models leaked into '+k)
     const info=k==='B2'?c.b5Guide.audit():c.b5Guide.inspect()
     measurement.errors.push(...info.errors)
     if(info.geometry)measurement.geometry=info.geometry
     measurement.free=c.free;measurement.gl=gpu()
     return measurement
    }finally{loadingFloor=hold;dirty=false}
   },{k,software,baseline})
   a.parking.push(data)
   console.log(k,'ms',data.entryMs,'static',data.frames.map(x=>[x.label,x.fps,x.visible,x.detail]),'moving',data.sweeps.map(x=>[x.label,x.fps,x.p95ms]),'peak',data.peakValetTriangles,data.errors)
   check(data.gl===0&&!data.errors.length&&data.capacity===({B5:265,B4:264,B3:347,B2:139})[k],k+' parking '+data.errors.slice(0,3))
   if(k==='B2'){
    check(data.bake[0]===780&&data.bake[1]===1688&&data.bake[2]===0,'B2 full resolution no MSAA')
    check(data.geometry?.parked===85&&data.geometry?.errors?.length===0,'B2 movement and parking')
    check(data.frames.every(f=>f.fps>0&&f.samples.length>0)&&data.sweeps.every(f=>f.fps>0&&f.samples.length>0),'empty sample')
   }
   save()
  }
  if(b2only){a.pass=!a.errors.length;if(!a.pass)process.exitCode=1;return}
  a.gate=await pg.evaluate(async software=>{
   const f=await enterFloor('B1')
   if(!f)throw Error('B1')
   paused=true;armed=false;view=-2
   const p=[300,1,11,0,1.22,32]
   setPose(p);f.pose(p);dirty=false;f.render(12.14)
   const t=performance.now()
   let n=0
   for(let i=0;i<(software?5:60);i++){f.render(13+i/60);await new Promise(r=>requestAnimationFrame(r));n++}
   const stops=[1.5,5.9,10.5].map(t=>f.C.seekLift14(t))
   f.C.seekLift14()
   return {stops,errors:f.quality.errors,gl:R.getContext().getError(),wc:f.C.wc13,gate:f.C.service?.gate,ev:f.C.service?.elevators,stats:f.C.stats,bake:f.bakeSize,fps:+(1000*n/(performance.now()-t)).toFixed(2)}
  },software)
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
