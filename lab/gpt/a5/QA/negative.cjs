// Node.js + Playwright + Chrome. Exercise the shipped HTML, in memory only.
// One live fault at a time. Require both the expected diagnostic and a
// clean repeat of the full audit after restoring the original bytes.
'use strict'
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const pw=require(process.env.PW_MODULE||'playwright')
const file=path.resolve(process.env.MODEL||path.resolve(__dirname,'..'),'index.html')
const sha=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const result={sha256:sha(),pageErrors:[],external:[],passed:false}
let browser
async function launch(){
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const page=await browser.newPage({viewport:{width:840,height:600}})
 page.on('pageerror',e=>result.pageErrors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error')result.pageErrors.push(m.text())})
 page.on('request',r=>{if(/^https?:/.test(r.url()))result.external.push(r.url())})
 await page.addInitScript(()=>{
   // Call the real fillText while the model's own recording hook is installed.
   // Use a throwaway canvas so the shipped atlas is never changed.
   const p=CanvasRenderingContext2D.prototype,rect=p.fillRect,text=p.fillText
   p.fillRect=function(...args){
     if(p.fillText!==text){
       p.fillRect=rect
       document.createElement('canvas').getContext('2d').fillText('QA-UNAPPROVED',1,16)
     }
     return rect.apply(this,args)
   }
   window.addEventListener('DOMContentLoaded',()=>window.ready?.then(()=>{paused=true}))
 })
 await page.goto(pathToFileURL(file).href,{waitUntil:'load',timeout:90000})
 const report=await page.evaluate(async()=>{
   await window.ready
   paused=true
   const tests=[]
   const injected=runChecks(),index=paintedTexts.indexOf('QA-UNAPPROVED')
   if(index>=0)paintedTexts.splice(index,1)
   const clean=runChecks()
   tests.push({id:'unauthorized canvas text',recorded:injected.paintedTexts,errors:injected.errors,
     after:clean.errors,pass:index>=0&&injected.errors.includes('외부 글씨')&&!clean.errors.length})
   const check=(id,expected,arr,mutate,predicate=()=>true)=>{
     const saved=arr.slice()
     let bad,changed=0
     try{
       mutate()
       for(let i=0;i<arr.length;i++)if(!Object.is(arr[i],saved[i]))changed++
       bad=runChecks()
     }finally{
       if(arr.set)arr.set(saved)
       else for(let i=0;i<saved.length;i++)arr[i]=saved[i]
     }
     const after=runChecks().errors
     const restored=arr.every((x,i)=>Object.is(x,saved[i]))
     const matched=bad.errors.filter(e=>e.includes(expected))
     tests.push({id,changed,expected,errors:bad.errors,overlaps:bad.road.overlaps,after,restored,
       pass:changed>0&&matched.length>0&&predicate(bad)&&restored&&after.length===0})
   }
   const outer=window.JYP_DATA.outer[15]
   check('source outer X +0.41 m','jyp_data 원본',outer,()=>{outer[0]+=.41},a=>a.building.geometry.matches.outer<300)
   const pos=name=>building.root.children.find(o=>o.name===name).geometry.attributes.position
   for(const [key,msg] of [['logo','logo geometry'],['poster','screen geometry']]){
     const p=pos(key)
     check(key+' vertices +0.25 m','building · '+msg,p.array,()=>{
       for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.25)
     })
   }
   const wall=pos('out')
   check('raise show window sill to 3.1 m','shop.open',wall.array,()=>{
     for(let i=0;i<wall.count;i++)if(Math.abs(wall.getY(i)-.5)<.0001)wall.setY(i,3.1)
   })
   const paint=S.getObjectByName('road/paint').geometry.attributes.position
   const change=(test,transform)=>{
     for(let i=0;i<paint.count;i++){
       const x=paint.getX(i),z=paint.getZ(i)
       if(test(x,z)){const [u,v]=transform(x,z);paint.setX(i,u);paint.setZ(i,v)}
     }
   }
   const stripe=(x,z)=>Math.abs(x-300)<.23&&(Math.abs(z-75.61)<.001||Math.abs(z-103.39)<.001)
   const arrow=(x,z)=>Math.abs(x-252.5)<2.13&&Math.abs(z-77.125)<.56
   const overlap=(a,b)=>report=>report.road.overlaps.some(m=>m.area>0&&m.marks.includes(a)&&m.marks.includes(b))
   check('one zebra stripe displaced onto neighbour','Overlapping paint',paint.array,
     ()=>change(stripe,(x,z)=>[x+.9,z]),overlap('zebra','zebra'))
   check('one zebra stripe rotated 90 degrees','Crossing geometry at 300',paint.array,
     ()=>change(stripe,(x,z)=>[300+z-89.5,89.5+300-x]),a=>a.road.crossings[1].axis==='X')
   check('westbound arrow reversed','Arrow direction',paint.array,()=>change(arrow,(x,z)=>[505-x,z]))
   for(const [kind,dx,dz] of [['stop',-5.5,0],['zebra',-10,0],['divider',.5,1.625]]){
     check('arrow over '+kind,'Overlapping paint',paint.array,()=>change(arrow,(x,z)=>[x+dx,z+dz]),overlap('arrow',kind))
   }
   const colors=D.getObjectByName('road/signals').geometry.attributes.color.array
   check('all signal lenses blacked out','Signal lens display',colors,()=>colors.fill(0))
   const end=runChecks()
   return {version:T.REVISION,clean:clean.errors,tests,restored:end.errors,restoredPhase:end.road.phase,
     finalSignalCheck:end.road.signalCheck,finalOverlapCount:end.road.overlaps.length,glError:R.getContext().getError()}
 })
 Object.assign(result,report)
 result.fileUnchanged=sha()===result.sha256
 result.passed=result.fileUnchanged&&!result.glError&&!result.pageErrors.length&&!result.external.length&&
   !result.clean.length&&!result.restored.length&&result.tests.every(t=>t.pass)
 for(const t of result.tests)console.log(t.id,t.pass?'PASS':'FAIL',t.errors.join(' / '))
}
launch().catch(e=>{console.error(e);result.pageErrors.push(e.stack)}).finally(async()=>{
 await browser?.close()
 fs.writeFileSync(path.join(__dirname,'negative.json'),JSON.stringify(result,null,2)+'\n')
 if(!result.passed)process.exitCode=1
})
