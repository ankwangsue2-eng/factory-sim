// node QA/guide.cjs • local Chromium + Playwright. Set PW_MODULE if needed.
// Compares pre-cull vehicle body transforms to the original JSON and to the
// actual GPU input buffers. Screen culling is not an indication of occupancy.
'use strict'
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
function loadPlaywright(){
 if(process.env.PW_MODULE)return require(process.env.PW_MODULE)
 try{return require('playwright')}catch(e){
  if(e.code!=='MODULE_NOT_FOUND')throw e
  const code="import pathlib, playwright; print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"
  const p=require('node:child_process').execFileSync(process.env.PYTHON||'python',['-c',code],{encoding:'utf8'})
  return require(p.trim())
 }
}
const pw=loadPlaywright()
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))
const destination=path.resolve(process.argv[3]||path.join(__dirname,'guide.json'))
const source=key=>JSON.parse(fs.readFileSync(path.join(__dirname,'../B5/src/spec/B5_'+key+'.json'),'utf8'))
const digest=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const sha256=digest(),originalSigns=source('signs_objects')
const spec={stalls:source('floor_marks').stalls,
 signs:originalSigns.hangs.filter(o=>['층남은대수판','빈자리판'].includes(o.n)),
 // A vacancy face must represent the zone named by the physical plate
 // immediately above it, independently of the live guide's zone mapping.
 labels:originalSigns.labels.filter(l=>/^[NWES]$/.test(l.t)&&Math.abs(l.y-2.77)<.001)}
if(spec.labels.length!==48||spec.signs.length!==25||spec.stalls.length!==265)throw Error('B5 baseline mismatch')
// The moving fleet does not fill 265 bays. Test the limit case in a second
// blank document, with the untouched game module and its own car matrices.
// No state is injected into the actual viewer.
async function capacityTest(browser){
 const page=await browser.newPage()
 try{
  for(const name of ['three.js','game/dept_pguide.js'])
   await page.addScriptTag({path:path.join(__dirname,'../B5/src',name)})
  return await page.evaluate(({stalls,signs})=>{
   const T=window.THREE,pg=window.DEPT_PGUIDE,root=new T.Group(),errors=[]
   const strokes=[],original=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(text,...args){
    strokes.push([text,this.fillStyle.toUpperCase()])
    original.call(this,text,...args)
   }
   pg.begin({n:'B5'})
   pg.setStalls(stalls.map(s=>({c:s.c,t:s.type,zone:s.num[0]})))
   for(const s of stalls){
    const u=s.depth/2-.35
    pg.light(s.c[0]+u*s.face[0],4.03,s.c[1]+u*s.face[1],s.type,s.c)
   }
   pg.sign({...signs.find(q=>q.n==='층남은대수판'),kind:'floor',w:1.6,h:.8})
   pg.sign({...signs.find(q=>q.n==='빈자리판'&&q.x===299.1&&q.z===-58.9),kind:'zone',zone:'N'})
   pg.finish(T,root)
   const cars=new T.InstancedMesh(new T.BoxGeometry(1.8,1.4,4.3),new T.MeshBasicMaterial(),265)
   root.add(cars)
   const M=new T.Matrix4(),color=new T.Color()
   const samples=[]
   for(const test of ['full','oneAccessibleVacant','empty']){
    strokes.length=0;cars.count=0
    for(const q of stalls){
     if(test==='empty'||(test==='oneAccessibleVacant'&&q.num==='N-49'))continue
     M.makeRotationY(Math.atan2(...q.face));M.setPosition(q.c[0],.7,q.c[1])
     cars.setMatrixAt(cars.count++,M)
    }
    const positions=[]
    for(let i=0;i<cars.count;i++){cars.getMatrixAt(i,M);positions.push([M.elements[12],M.elements[14]])}
    for(const s of stalls)pg.park(s.c,positions.some(([x,z])=>Math.hypot(s.c[0]-x,s.c[1]-z)<.3))
    const st=pg._S();st.mesh.onBeforeRender()
    const led={}
    for(let i=0;i<265;i++){
     st.mesh.getColorAt(i,color)
     const key='#'+color.getHexString().toUpperCase()
     led[key]=(led[key]||0)+1
    }
    const free=265-cars.count,n=test==='empty'?57:free,tint=free?'#3BFF7A':'#FF3B30'
    const expected=[['B5','#F4F0E8'],[free?String(free):'만차',tint],[n?'빈자리 '+n:'만차',tint]]
    if(JSON.stringify(strokes)!==JSON.stringify(expected)||pg.state().free!==free||
      (led['#FF3B30']||0)!==cars.count||(led['#4D8DFF']||0)!==(free===265?8:free)||
      (led['#3BFF7A']||0)!==(free===265?257:0))errors.push('capacity '+test)
    samples.push({test,cars:cars.count,free,led,drawn:strokes.slice()})
   }
   return {errors,samples}
  },spec)
 }finally{await page.close()}
}
async function main(){
 const browser=await pw.chromium.launch({
  ...(process.env.CHROME?{executablePath:process.env.CHROME}:process.platform==='win32'?{channel:'chrome'}:{}),
  // Force both the game canvas and the independent text replay through
  // a single rasterizer, avoiding Chromium's readback-driven backend switch.
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-accelerated-2d-canvas']})
 const faults=[]
 try{
  const page=await browser.newPage({viewport:{width:830,height:478}})
  page.on('pageerror',e=>faults.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))faults.push('External request '+r.url())})
  page.on('console',m=>{if(m.type()==='error'||/CONTEXT_LOST_WEBGL/.test(m.text()))faults.push(m.text().slice(0,350))})
  await page.goto(pathToFileURL(file).href+'?debug')
  const r=await page.evaluate(async({stalls,signs,labels})=>{
   await window.ready
   await window.enterB5()
   paused=true
   const B=window.B5,G=B.b5Guide,errors=[]
   const require=(condition,message)=>{if(!condition)errors.push(message)}
   const entrance={free:B.free,full:window.b5Quality?.full,errors:window.b5Quality?.errors}
   require(entrance.free===88&&entrance.full&&entrance.errors?.length===0,'B5 entrance quality')
   await B.shot(G.views.accessible,0)
   const trace=G.audit()
   errors.push(...trace.errors)
   const samples=[],milestones=[],cache=new Map()
   const GREEN='3BFF7A',RED='FF3B30',BLUE='4D8DFF'
   const stats={bodyMatrices:0,lamps:0,faces:0,zoneMatches:0,vacancyMatches:0,pixels:0,pixelDifferences:0}
   const emitter=G.raw().state.mesh,lens=emitter.geometry.attributes.position
   const poles=new Set()
   for(let i=0;i<lens.count;i++){
    const coords=[lens.getX(i),lens.getY(i),lens.getZ(i)]
    poles.add(coords.map(x=>Math.round(x*1000)).join('/'))
   }
   const extent=['180/0/0','-180/0/0','0/60/0','0/-60/0','0/0/180','0/0/-180']
   require(lens.count===24&&poles.size===6&&extent.every(q=>poles.has(q)),'lamp geometry')
   require(emitter.material.visible&&emitter.material.isMeshBasicMaterial&&emitter.material.color.getHex()===0xffffff&&emitter.material.opacity===1,'lamp material')
   // Replay typography independently of the generated guide's recorded
   // text, using the same browser's canvas rasterizer and original fonts.
   function pixels(floor,left){
    const key=(floor?'f':'z')+left
    if(cache.has(key))return cache.get(key)
    const cv=document.createElement('canvas'),w=cv.width=floor?256:512,h=cv.height=128
    const g=cv.getContext('2d',{willReadFrequently:true})
    const family='Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif'
    g.fillStyle='#141516';g.fillRect(0,0,w,h)
    g.textBaseline='middle'
    if(floor){
     g.font='700 60px '+family;g.textAlign='left';g.fillStyle='#F4F0E8';g.fillText('B5',18,67)
     g.font=left?'700 66px '+family:'800 62px '+family;g.textAlign='right'
     g.fillStyle=left?'#'+GREEN:'#'+RED;g.fillText(left?String(left):'만차',w-16,left?68:67)
    }else{
     g.font=left?'600 74px '+family:'700 78px '+family;g.textAlign='center'
     g.fillStyle=left?'#'+GREEN:'#'+RED;g.fillText(left?'빈자리 '+left:'만차',w/2,67)
    }
    const data=new Uint32Array(g.getImageData(0,0,w,h).data.buffer)
    cache.set(key,data)
    return data
   }
   let previous=null
   async function sample(t,bay,stage,full){
    await B.render(t)
    const raw=G.raw(),st=raw.state
    require(raw.moving.length===3&&raw.parked.length===176,'missing car bodies '+t)
    const vehicles=[...raw.parked,...raw.moving].map(m=>[m.elements[12],m.elements[14]])
    stats.bodyMatrices+=vehicles.length
    const led=st.mesh,matrix=led.matrix.clone(),color=led.material.color.clone()
    require(led.count===265&&led.visible&&raw.sensors.visible,'missing sensor array '+t)
    const mapped=new Set(),byNo={},zones={W:0,N:0,E:0,S:0},colors={red:0,blue:0,green:0}
    let free=0
    for(let i=0;i<led.count;i++){
     led.getMatrixAt(i,matrix);led.getColorAt(i,color)
     const e=matrix.elements
     const q=stalls.find(s=>Math.hypot(s.c[0]+s.face[0]*(s.depth/2-.35)-e[12],
       s.c[1]+s.face[1]*(s.depth/2-.35)-e[14],4.03-e[13])<.001)
     require(q&&!mapped.has(q.num),'invalid lamp '+i)
     if(!q)continue
     mapped.add(q.num)
     const count=vehicles.filter(c=>Math.hypot(c[0]-q.c[0],c[1]-q.c[1])<.3).length
     require(count<=1,'double occupied '+q.num)
     const target=count?RED:q.type==='장애인'?BLUE:GREEN
     byNo[q.num]=color.getHexString().toUpperCase()
     require(byNo[q.num]===target,'light '+q.num+' @ '+t)
     colors[target===RED?'red':target===BLUE?'blue':'green']++
     if(!count){free++;zones[q.num[0]]++}
     stats.lamps++
    }
    const outside=vacancy(t)
    require(outside===free&&B.free===free,'exterior and basement vacancy mismatch @ '+t)
    if(outside===free&&B.free===free)stats.vacancyMatches++
    require(st.cv.width<=2048&&st.cv.height<=2048&&st.smesh.visible&&
      st.smesh.material.map.image===st.cv,'invalid atlas')
    const ink=st.cv.getContext('2d').getImageData(0,0,st.cv.width,st.cv.height)
    const atlas=new Uint32Array(ink.data.buffer),seen=new Set()
    for(const face of st.signs){
     const index=signs.findIndex(q=>Math.hypot(face.x-q.x,face.y-q.y,face.z-q.z)<.001)
     const ref=signs[index],floor=ref?.n==='층남은대수판',token=index+' / '+face.nx+' / '+face.nz
     require(ref&&!seen.has(token)&&Math.abs(ref.nx*face.nx+ref.nz*face.nz)===1,'unmatched sign '+token)
     seen.add(token)
     let left=free
     if(floor){
      require(face.kind==='floor'&&ref.nx===face.nx&&ref.nz===face.nz&&Math.abs(face.w-1.52)<.001&&Math.abs(face.h-.72)<.001,'incorrect floor readout '+token)
     }else{
      // dept_build.js hangPlate() uses the plate normal, a 4 cm face
      // offset, and a -20 cm in-plane shift for each letter.
      const zone=labels.filter(l=>l.nx===face.nx&&l.nz===face.nz&&
       Math.hypot(l.x-face.x-.04*face.nx-.2*face.nz,l.z-face.z-.04*face.nz+.2*face.nx)<.001)
      const ok=zone.length===1&&face.kind==='zone'&&face.zone===zone[0].t
      require(ok&&Math.abs(face.w-1.04)<.001&&Math.abs(face.h-.26)<.001,'incorrect zone readout '+token)
      if(ok)stats.zoneMatches++
      left=zones[zone[0]?.t]
     }
     const expected=pixels(floor,left)
     const [x,y,w,h]=face.slot
     let diff=0
     for(let k=0;k<h;k++)for(let j=0;j<w;j++)if(atlas[(y+k)*st.cv.width+x+j]!==expected[k*w+j])diff++
     stats.faces++;stats.pixels+=w*h;stats.pixelDifferences+=diff
     require(diff===0,'text mismatch '+diff+' px on '+token+' @ '+t)
    }
    require(seen.size===49,'missing face')
    const cell=byNo[bay],expected=full?RED:bay==='N-49'?BLUE:GREEN
    require(cell===expected,'event '+bay+' '+stage+' '+t)
    const sample={time:+t.toFixed(4),bay,stage,cell:'#'+cell,free,zones,colors}
    if(stage==='reverse'||stage==='parked'||stage==='depart')milestones.push(sample)
    if(stage==='before')previous=sample
    if(stage==='after'){
     const d=full?-1:1
     require(free===previous.free+d&&zones[bay[0]]===previous.zones[bay[0]]+d,'stale counts '+bay+' @ '+t)
    }
    samples.push(sample)
   }
   for(const q of G.timeline){
    for(const stage of ['reverse','parked','depart'])await sample(q[stage],q.name,stage,stage==='parked')
   }
   for(const [i,events] of trace.geometry.transitions.entries()){
    const bay=G.timeline[i].name
    for(const ev of events){
     await sample(ev.time-.16,bay,'before',!ev.parked)
     await sample(ev.time+.16,bay,'after',ev.parked)
    }
   }
   // Deliberately mutate a single source at a time, without rendering it.
   // A stale cache, wrong sign, shifted sensor or missing lamp must fail.
   const detection=[]
   function tamper(test,object,key,change){
    const original=object[key]
    try{
     object[key]=change(original)
     const rejected=G.inspect().errors.length>0
     require(rejected,'unexpectedly accepted '+test)
     detection.push({test,rejected})
    }finally{object[key]=original}
   }
   const raw=G.raw(),lamp=raw.state.mesh,signsMesh=raw.state.smesh
   require(G.inspect().errors.length===0,'before mutations')
   tamper('car moved without refreshing guidance',raw.parked[0].elements,12,x=>x+.65)
   tamper('lamp shifted 8 cm',lamp.instanceMatrix.array,12,x=>x+.08)
   tamper('wrong lamp color',lamp.instanceColor.array,0,x=>1-x)
   tamper('missing lamp',lamp,'count',x=>x-1)
   tamper('incorrect occupancy',raw.state.lights[0].q,'occ',x=>!x)
   tamper('unknown sign text',raw.state.signs[0].ink[0],'text',x=>x+'?')
   tamper('incorrect sign UV',signsMesh.geometry.attributes.uv.array,0,x=>x+.01)
   require(G.inspect().errors.length===0,'after mutations')
   require(stats.zoneMatches===samples.length*48&&stats.vacancyMatches===samples.length,'incomplete zone comparison')
   require(R.getContext().getError()===0&&!R.getContext().isContextLost(),'WebGL standby')
   return {entrance,stats,errors,detection,period:G.period,atlas:trace.atlas,geometry:trace.geometry,milestones,samples}
  },spec)
  r.isolatedCapacity=await capacityTest(browser)
  r.sha256=sha256
  if(digest()!==sha256)faults.push('Build changed during verification')
  r.errors.push(...faults,...r.isolatedCapacity.errors)
  r.pass=!r.errors.length
  fs.writeFileSync(destination,JSON.stringify(r,null,2)+'\n')
  console.log({pass:r.pass,errors:r.errors.slice(0,4),checks:r.stats})
  if(!r.pass)process.exitCode=1
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
