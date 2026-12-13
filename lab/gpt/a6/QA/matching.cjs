// Numeric, offline build test. No screenshots or external requests.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url')
const pw=require(process.env.PW_MODULE||'playwright')
const root=path.dirname(__dirname)
const poses=require('./reference_pose.json')
const basement={b5:[283.4,1.85,-24.1,-.82,.51,10.3],zone:[299.1,2.27,-58.9,-.45,.39,5.2],floor:[263.96,2.8,-85.9,-Math.PI/2,.39,7.5]}
const hash=x=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,x))).digest('hex')
const report={index:hash('index.html'),original:hash('QA/Original.html'),pairs:{},errors:[]}
const wanted=process.argv.slice(2)
;(async()=>{
 const b=await pw.chromium.launch({headless:true,...(process.platform==='win32'?{channel:'chrome'}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
  for(const key of (wanted.length?wanted:[...Object.keys(poses),...Object.keys(basement)])){
   const d=poses[key],pose=d?[d.x,d.y,d.z,d.az,d.el,d.size]:basement[key],pair=report.pairs[key]={pose}
   for(const kind of ['original','model']){
    const orig=kind==='original',f=orig?'QA/Original.html':'index.html'
    const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
    p.on('pageerror',e=>report.errors.push([key,kind,e.message.slice(0,120)]))
    p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push([key,kind,'external'])})
    try{
     await p.goto(pathToFileURL(path.join(root,f)).href+'?'+(orig?'':'debug&')+'shot='+key)
     await p.waitForFunction(()=>document.body.dataset.ready||document.body.dataset.error,null,{timeout:40000})
     const result=pair[kind]=await p.evaluate(orig=>{
      if(document.body.dataset.error)throw Error(document.body.dataset.error)
      if(!orig)return {p:readPose(),gl:R.getContext().getError(),d:R.info.render.calls,errors:[...quality.errors,...(window.b5Quality?.errors||[])]}
      const t=ctl.target,a=cam.position.clone().sub(t)
      return {p:[t.x,t.y-(originalLower?DEPT_FLOORS.B5.y:0),t.z,Math.atan2(a.x,a.z),Math.atan2(a.y,Math.hypot(a.x,a.z)),(cam.top-cam.bottom)/cam.zoom],gl:R.getContext().getError(),d:R.info.render.calls}
     },orig)
     if(result.gl||!result.d||result.errors?.length||result.p.some((v,i)=>!Number.isFinite(v)||Math.abs(v-pose[i])>1e-5))report.errors.push([key,kind,result])
    }catch(e){report.errors.push([key,kind,e.message.slice(0,140)])}finally{await p.close()}
   }
   console.log(key,JSON.stringify(report.errors.slice(-1)))
   if(report.errors.length>1)break
  }
 }finally{
  await b.close()
  fs.writeFileSync(path.join(__dirname,wanted.length?'sample-camera.json':'cameras.json'),JSON.stringify(report,null,2))
 }
 if(report.errors.length)process.exitCode=1
})()
