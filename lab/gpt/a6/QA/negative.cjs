// node QA/negative.cjs [path/to/index.html] [report.json]
// Inject one fault into the assembled R6 model at a time. In a single browser
// task the renderer cannot tick between mutation and exact restoration.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
function loadAutomation(){
 if(process.env.PW_MODULE)return require(process.env.PW_MODULE)
 try{return require('playwright')}catch(e){
  if(e.code!=='MODULE_NOT_FOUND')throw e
  const driver=require('node:child_process').execFileSync('python',['-c',
   "import playwright,pathlib;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim()
  return require(driver)
 }
}
const pw=loadAutomation()
const file=path.resolve(process.argv[2]||path.join(process.env.MODEL||path.join(__dirname,'..'),'index.html'))
const dest=path.resolve(process.argv[3]||path.join(__dirname,'negative.json'))
const hash=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const result={sha256:hash(),pageErrors:[],external:[],passed:false}
async function main(){
 const browser=await pw.chromium.launch({
  headless:true,
  ...(process.env.CHROME?{executablePath:process.env.CHROME}:process.platform==='win32'?{channel:'chrome'}:{}),
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-accelerated-2d-canvas','--disable-background-timer-throttling']
 })
 try{
  const page=await browser.newPage({viewport:{width:830,height:478}})
  page.on('pageerror',e=>result.pageErrors.push(e.stack||e.message))
  page.on('console',m=>{if(m.type()==='error'||/CONTEXT_LOST_WEBGL/.test(m.text()))result.pageErrors.push(m.text().slice(0,350))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))result.external.push(r.url())})
  await page.goto(pathToFileURL(file).href+'?debug',{waitUntil:'load',timeout:120000})
  const report=await page.evaluate(async()=>{
   await window.ready
   paused=true
   const clean=runChecks(),tests=[]
   if(clean.errors.length)throw new Error('Initial audit failed: '+clean.errors.join(' / '))
   const diff=(a,b)=>{
    let n=Math.abs(a.length-b.length)
    for(let i=0;i<Math.min(a.length,b.length);i++)if(!Object.is(a[i],b[i]))n++
    return n
   }
   // Every test needs an actual change, the correct error category, and a
   // second complete clean report with the original data back in place.
   function inject(id,expected,read,mutate,restore,predicate=()=>true){
    const original=read().slice()
    let changed=0,errors=[],condition=false
    try{
     mutate()
     changed=diff(read(),original)
     const bad=runChecks()
     errors=bad.errors.slice()
     condition=!!predicate(bad)
    }finally{restore(original)}
    const restored=diff(read(),original)===0
    const after=runChecks().errors.slice()
    const match=errors.some(e=>typeof expected==='string'?e.includes(expected):expected.test(e))
    tests.push({id,changed,expected:String(expected),errors,restored,after,
     pass:changed>0&&match&&condition&&restored&&!after.length})
   }
   const array=(id,expected,buffer,mutate,predicate)=>inject(id,expected,()=>buffer,mutate,
    a=>{if(ArrayBuffer.isView(buffer))buffer.set(a);else buffer.splice(0,buffer.length,...a)},predicate)
   const position=(group,name)=>group.getObjectByName(name).geometry.attributes.position
   const near=(x,z)=>Math.abs(x-z)<.0002
   const transform=(pos,test,apply)=>{
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
     if(test(x,z,y,i)){
      const [u,v,h=y]=apply(x,z,y,i)
      pos.setXYZ(i,u,h,v)
     }
    }
   }
   // A real unapproved draw on a fresh canvas, with the app's own
   // instrumentation untouched. This must be caught independently of
   // all whitelisted yard and ONYVÈRE textures.
   array('unauthorized canvas text',/글씨|문구|텍스트|text/i,window.__extraText,()=>{
    document.createElement('canvas').getContext('2d').fillText('TEST_BAD',4,4)
   })
   // The exterior source object and the render buffers are independent.
   const outer=window.JYP_DATA.outer[15]
   array('source outer X displaced','wall vertices',outer,()=>{outer[0]+=.41},
     a=>a.building.geometry.matches.outer<300)
   for(const [name,issue] of [['logo','logo geometry'],['poster','screen geometry']]){
    const p=position(building.root,name)
    array(name+' height +0.25 m',issue,p.array,()=>{
     for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.25)
    })
   }
   const shop=building.root.children.find(o=>o.material.isMeshBasicMaterial&&near(o.material.opacity,.16)).geometry.attributes.position
   array('customer entrance slider head displaced','shop glass vertices',shop.array,
    ()=>transform(shop,(x,z,y)=>near(y,2.77),(x,z,y)=>[x,z,y+.12]))
   const box=position(building.root,'box')
   array('fire door top moved','fire doors vertices',box.array,
    ()=>transform(box,(x,z,y)=>near(y,2.34),(x,z,y)=>[x,z,y+.08]))
   array('showcase sill displaced','display back vertices',box.array,
    ()=>transform(box,(x,z,y)=>near(y,.5),(x,z,y)=>[x,z,y+.08]))
   array('billboard floodlight displaced','ad floodlights vertices',box.array,
    ()=>transform(box,(x,z,y)=>near(y,30.83),(x,z,y)=>[x,z,y+.08]))
   const poster=building.root.getObjectByName('poster').material.map.image
   const ctx=poster.getContext('2d')
   const crop=()=>ctx.getImageData(680,290,220,240)
   inject('ONYVÈRE bottle image overwritten','poster image pixels',()=>crop().data,()=>{
    ctx.save();ctx.fillStyle='#ff00ff';ctx.fillRect(680,290,220,240);ctx.restore()
   },pixels=>ctx.putImageData(new ImageData(pixels,220,240),680,290))
   // The game layout and the combined yard meshes must each be checked.
   const stall=yard.L.STALLS[0]
   inject('west stall centre displaced','야외 원본 STALLS',()=>[stall.cx],()=>{stall.cx+=.35},a=>{stall.cx=a[0]})
   const yp=position(yard.root,'yard.paint')
   const stripe=(x,z)=>x>336.24&&x<336.76&&z>38.09&&z<39.71
   array('yard crossing bar turned 90 degrees','횡단보도 흰 줄',yp.array,()=>{
    transform(yp,stripe,(x,z)=>[336.5+z-38.9,38.9+336.5-x])
   })
   array('yard crossing stripe moved over adjacent stripe','표시 겹침',yp.array,
    ()=>transform(yp,stripe,(x,z)=>[x+1,z]),a=>a.yard.overlap.length>0)
   const labels=yard.root.getObjectByName('yard.labels').geometry.attributes
   array('wrong atlas cell on staff sign','표지 UV',labels.uv.array,()=>{
    for(let i=0;i<6;i++)labels.uv.setX(i,labels.uv.getX(i)+.25)
   })
   const screens=position(yard.root,'yard.screens')
   array('ramp IN sign shifted off its beam','램프 양면',screens.array,()=>{
    for(let i=0;i<6;i++)screens.setX(i,screens.getX(i)+.19)
   })
   array('outdoor vacancy board displaced','빈칸 안내판',screens.array,()=>{
    for(let i=36;i<42;i++)screens.setX(i,screens.getX(i)+.25)
   })
   const solids=position(yard.root,'yard.structure')
   array('staff gate island displaced','gates 위치',solids.array,()=>{
    transform(solids,(x,z,y)=>x>347.45&&x<352.55&&Math.abs(z-35)<.51&&near(y,.35),(x,z)=>[x+.23,z])
   })
   array('ramp bottom raised','경사로 깊이',solids.array,()=>{
    transform(solids,(x,z,y)=>y<-.4,(x,z,y)=>[x,z,y+.22])
   })
   // The ground paint is indexed, so select complete polygons by their
   // known game coordinates instead of moving unrelated neighbouring marks.
   const rp=position(S,'road/paint')
   const zebra=(x,z)=>near(Math.abs(x-300),2.15)&&near(Math.abs(z-76),.25)
   const overlap=(a,b)=>r=>r.road.overlaps.some(k=>k.area>0&&k.marks.includes(a)&&k.marks.includes(b))
   array('avenue stripe turned 90 degrees','Crossing geometry at 300',rp.array,()=>{
    transform(rp,zebra,(x,z)=>[300+z-76,76+300-x])
   },a=>a.road.crossings.find(c=>c.x===300).axis==='Z')
   array('avenue stripe moved onto neighbour','Overlapping paint',rp.array,
    ()=>transform(rp,zebra,(x,z)=>[x,z+1]),overlap('zebra','zebra'))
   const arrow=(x,z)=>Math.abs(x-247.5)<2.13&&Math.abs(z-77.125)<.56
   array('westbound arrow reversed','Arrow direction',rp.array,
    ()=>transform(rp,arrow,(x,z)=>[495-x,z]))
   for(const [kind,dx,dz] of [['stop',-4.25,0],['zebra',-8.75,0],['divider',3.5,1.625]]){
    array('arrow over '+kind,'Overlapping paint',rp.array,
     ()=>transform(rp,arrow,(x,z)=>[x+dx,z+dz]),overlap('arrow',kind))
   }
   const asphalt=position(S,'road/asphalt')
   array('west entrance apron split from parking deck','Driveway geometry west',asphalt.array,
    ()=>transform(asphalt,(x,z)=>near(x,254)&&near(z,73),(x,z,y)=>[x,z,y+.12]))
   const bulbs=D.getObjectByName('road/signals').geometry.attributes.color.array
   array('traffic signals blacked out','Signal lens display',bulbs,()=>bulbs.fill(0))
   const end=runChecks()
   return {version:T.REVISION,clean:clean.errors,tests,restored:end.errors,
    finalSignalCheck:end.road.signalCheck,finalOverlapCount:end.road.overlaps.length,
    yardOverlapCount:end.yard.overlap.length,glError:R.getContext().getError()}
  })
  Object.assign(result,report)
  result.fileUnchanged=hash()===result.sha256
  result.passed=result.tests.length>0&&result.tests.every(t=>t.pass)&&result.fileUnchanged&&
   !result.pageErrors.length&&!result.external.length&&!result.glError&&!result.clean.length&&!result.restored.length
  for(const t of result.tests)console.log(t.id,t.pass?'PASS':'FAIL',t.errors.slice(0,3).join(' / '))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);result.pageErrors.push(e.stack)}).finally(()=>{
 fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n')
 if(!result.passed)process.exitCode=1
})
