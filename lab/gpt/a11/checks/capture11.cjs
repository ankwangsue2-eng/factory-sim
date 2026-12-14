// Offline WebGL comparison. Uses the actual a10 and a11 files with identical
// orthographic centres, azimuths, elevations, spans, viewport and film clocks.
// New cinema floors compare with the unmodified courtyard behind a horizontal
// +17 section. For fixed-depth close shots use the same focal reach in both.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),sharp=require('sharp'),crypto=require('crypto')
const base=path.resolve(__dirname,'..'), old=process.argv.includes('--before')
const target=old?path.resolve(base,'../a10'):base
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
const file=path.join(target,'index.html'), tag=old?'a10':'a11'
const out=path.join(base,'comparisons',tag)
fs.mkdirSync(out,{recursive:true})
const tests=JSON.parse(fs.readFileSync(path.join(__dirname,'poses11.json'),'utf8'))
const record=path.join(__dirname,'frames-'+tag+'.json')
const prior=fs.existsSync(record)?JSON.parse(fs.readFileSync(record)):{}
const filter=process.argv.find(a=>a.startsWith('--only='))?.split('=')[1]
const report={sha256:hash(fs.readFileSync(file)),frames:filter?prior.frames||{}:{},errors:[],width:1280,height:800}
const write=()=>fs.writeFileSync(record,JSON.stringify(report,null,1))
const options={executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--no-sandbox']}
async function go(){
 const b=await chromium.launch(options)
 try{
  const pg=await b.newPage({viewport:{width:report.width,height:report.height}})
  const bad=m=>{report.errors.push(m.slice(0,320));console.error(m.slice(0,320))}
  pg.on('pageerror',e=>bad(e.stack||e.message))
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|program|WebGL.*INVALID/.test(m.text()))bad(m.text())})
  await pg.route(/^https?:/,r=>r.abort())
  await pg.goto(pathToFileURL(file).href+'?debug',{timeout:120000})
  report.boot=await pg.evaluate(async()=>{
   const ok=await window.ready
   if(!ok)throw Error('exterior startup')
   paused=true;view=-2;armed=false;follow=null;document.body.classList.add('recording')
   b5Time=9.91;dirty=false
   return {errors:quality.errors,courtyard:quality.building?.courtyard,ms:boot.stats.firstPaintMs}
  })
  if(report.boot.errors.length)bad(JSON.stringify(report.boot.errors))
  let order=tests.filter(q=>(!old||!q.individual)&&(!filter||filter.split(',').includes(q.key)))
  function seq(q){return q.level==='EXT'?-20:q.level[0]==='B'?-Number(q.level[1]):Number(q.level[0])+(q.time||0)/100}
  for(const q of order.sort((a,b)=>seq(a)-seq(b))){
   let v=await pg.evaluate(async({q,old})=>{
    const k=q.level,p=q.p,d=q.sky||0,section=/F$/.test(k),out=k==='EXT'||section&&old
    paused=true;view=-2;follow=null;armed=false
    if(out&&lower)leaveB5()
    if(!out&&activeKey!==k){
     let room=await enterFloor(k)
     if(!room)throw Error('Failed at '+k)
    }
    armed=false;paused=true;follow=null;view=-2;setDay(d)
    const aperture=Math.max(2.05,p[5]*(.63+.33*Math.sin(p[4])))
    let dist=q.arm||370
    if(section&&old&&k==='1F'&&p[5]<31)dist=p[2]>27||p[2]<-24&&p[1]>6?Math.max(aperture,p[5]*.9):aperture
    if(section&&old&&k==='1F'&&!q.low&&p[1]>7&&p[0]>=310&&p[2]>-19.5&&p[2]<4.5)dist=Math.max(dist,9.5)
    let result={}
    if(out){
     if(section)R.clippingPlanes=[new T.Plane(new V(0,-1,0),17.001)]
     setPose(p,dist);draw();dirty=false
     if(section)R.clippingPlanes=[]
     result.base=state.base;result.moving=state.moving
    }else{
     if(k==='1F'){
      if(B5.high===!!q.low)B5.toggle()
      if(q.time>B5.time)B5.seek(q.time)
      if(B5.lid!==!!q.lid)B5.toggleLid()
      if(!window.framesReady11){
       await Promise.all(B5.C.screens.filter(s=>s.video&&s.video.readyState<2).map(s=>new Promise(r=>{s.video.addEventListener('loadeddata',r,{once:true});setTimeout(r,1800)})))
       window.framesReady11=true
      }
      result.clock=B5.time
     }
     setPose(p,dist);dirty=false;B5.pose(p)
     if(k==='B1')B5.resize()
     let r=B5.shot(p,9.91)||{}
     result.base=r.base||null;result.moving=r.moving||null
     result.quality=B5.quality?.errors||[]
     if(!r.base){r=B5.render(9.91);result.base=r.base;result.moving=r.moving}
    }
    const bytes=el.toDataURL('image/png')
    return {bytes,p:readPose(),result,gl:R.getContext().getError()}
   },{q,old})
   const im=Buffer.from(v.bytes.split(',')[1],'base64');delete v.bytes
   const jpg=await sharp(im).flatten({background:'#e5e6e2'}).resize(report.width,report.height).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toBuffer()
   fs.writeFileSync(path.join(out,q.key+'.jpg'),jpg)
   report.frames[q.key]={...v,sha256:hash(jpg)}
   if(v.gl||v.result.quality?.length)bad(q.key+' '+JSON.stringify(v.result.quality)+' gl='+v.gl)
   console.log(tag,q.key,v.result.base?.triangles,v.result.base?.calls)
   write()
  }
 }finally{await b.close();write()}
}
go().catch(e=>{console.error(e.stack);process.exitCode=1})
