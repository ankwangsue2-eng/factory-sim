// Run with Node + Playwright. Reads geometry and draw results offline. No screenshots.
'use strict'
const fs=require('fs'),path=require('path'),url=require('url'),crypto=require('crypto')
const pw=require(process.env.PW_MODULE||'playwright'),base=path.resolve(__dirname,'..'),fname=path.join(base,'index.html')
const poses=require('./reference_pose.json')
;(async()=>{
const B=await pw.chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
const p=await B.newPage({viewport:{width:1280,height:800}})
let errors=[],external=[],frames={}
p.on('pageerror',e=>errors.push(String(e.stack).slice(0,600)))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
p.on('request',r=>{if(/https?:/.test(r.url().slice(0,6)))external.push(r.url())})
await p.goto(url.pathToFileURL(fname).href+'?debug')
await p.evaluate(async()=>{await window.ready;paused=true;await document.fonts.ready;dirty=false})
const save=async(k)=>{console.log(k)}
await save('debug')
await p.addStyleTag({content:'.ui,.fv,output{display:none!important}'})
const quality=await p.evaluate(()=>window.quality)
console.log(quality.errors)
for(let [key,pose] of Object.entries({...poses,day:0,dusk:0,night:0,crosswalk:2,roof:5,plaza:24,visitor:4,inner:3})){
 frames[key]=await p.evaluate(async([k,v])=>{
  setDay(k==='dusk'?1:k==='night'?2:0)
  if(typeof v==='number')select(v)
  else{view=-2;follow=null;setPose([v.x,v.y,v.z,v.az,v.el,v.size])}
  draw()
  await boot.frame();dirty=true;draw()
  return {pose:readPose(),fixed:state.base,moving:state.moving,gl:R.getContext().getError()}
 },[key,pose])
 await save(key)
}
await p.evaluate(async()=>{select(0);await window.enterB5();paused=true;dirty=false})
await save('pit')
for(const [k,v,t] of [['b5','accessible',2.3835],['parked','accessible',9.91],['depart','accessible',20.0365],['floor','floor',9.91],['zone','zone',9.91],['std0','standard',61.4728],['std1','standard',69.4154],['std2','standard',79.9581]]){
 frames[k]=await p.evaluate(([v,t])=>{
 const G=window.B5.b5Guide,pose=G.views[v]
 const m=B5.shot(pose,t),i=G.inspect()
 if(i.free!==vacancy(t))throw Error('BOARD_IN mismatch at '+t+' '+i.free+' vs '+vacancy(t))
 return {pose,t,...m,free:i.free,counts:i.counts,checks:i.errors,gl:R.getContext().getError()}
 },[v,t])
 await save(k)
}
const qa=await p.evaluate(()=>{
 let bad=0,checks=0
 const G=window.B5.b5Guide
 for(let t=0;t<G.period;t+=.49){
  B5.render(t);checks++;if(B5.free!==vacancy(t))bad++
 }
 leaveB5();draw()
 return {b5:b5Quality,stats:boot.stats,entry:state.b5Startup,board:{checks,bad},exit:runChecks().errors}
})
for(let [k,q] of Object.entries(frames))if(q.gl||q.checks?.length)errors.push(k+' '+q.gl+' '+q.checks)
errors.push(...quality.errors,...qa.b5.errors,...qa.exit)
if(qa.board.bad)errors.push('B5 board')
const result={hash:crypto.createHash('sha256').update(fs.readFileSync(fname)).digest('hex'),errors,external,frames,quality,...qa}
fs.writeFileSync(path.join(__dirname,'inspection.json'),JSON.stringify(result,null,2))
console.log('Errors',errors.slice(0,3),'requests',external.length,'board',qa.board)
if(errors.length||external.length)process.exitCode=1
}finally{await B.close()}
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1})
