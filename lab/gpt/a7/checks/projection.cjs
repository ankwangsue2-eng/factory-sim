// Use the same frames and messages as the reader. Collect numbers only.
const pw=require(process.env.PW_MODULE||'playwright'),url=require('url'),path=require('path'),fs=require('fs')
const base=n=>path.resolve(__dirname,n),poseList=require('./poses.json')
const report={errors:[],shots:[],maxDelta:0},errors=report.errors
;(async()=>{
 const br=await pw.chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
 for(let k of ['B4','B3'])for(let kind of ['original','model']){
  const list=poseList.map(row=>row[k==='B4'?2:3])
  const p=await br.newPage({offline:true,viewport:{width:1100,height:690}})
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  await p.goto(url.pathToFileURL(base('poses.json')).href)
  const frameURL=url.pathToFileURL(base(kind==='original'?'Original.html':'../index.html')).href+'?debug&level='+k+'&pose='+list[0].join(',')
  await p.evaluate(src=>{let el=document.createElement('iframe');el.width=960;el.height=600;el.src=src;document.body.append(el)},frameURL)
  await p.waitForEvent('framenavigated',{predicate:f=>f.url()===frameURL,timeout:3000}).catch(()=>{})
  const f=p.frames()[1]
  for(let i=0;i<list.length;i++){
   const pose=list[i]
   if(i)await p.evaluate(pose=>document.querySelector('iframe').contentWindow.postMessage({action:'pose',pose},'*'),pose)
   await f.waitForFunction(pose=>document.body.dataset.error||document.body.dataset.ready&&document.body.dataset.pose===pose.join(','),pose,{timeout:40000})
   const a=await f.evaluate(orig=>{
    if(document.body.dataset.error)return {error:document.body.dataset.error}
    let actualCamera=cam
    if(!orig){
     const render=R.render
     try{
      R.render=function(sc,c,...args){if(c.isOrthographicCamera&&c.far===640)actualCamera=c;return render.call(this,sc,c,...args)}
      B5.shot(readPose(),b5Time)
     }finally{R.render=render}
     if(actualCamera===cam)return {error:'no floor camera'}
    }
    const d=actualCamera.getWorldDirection(new THREE.Vector3()).negate()
    const t=orig?ctl.target:actualCamera.position.clone().addScaledVector(d,-250)
    const y=orig?DEPT_FLOORS[originalKey].y:0
    return {actual:[t.x,t.y-y,t.z,Math.atan2(d.x,d.z),Math.atan2(d.y,Math.hypot(d.x,d.z)),(actualCamera.top-actualCamera.bottom)/actualCamera.zoom],aspect:(actualCamera.right-actualCamera.left)/(actualCamera.top-actualCamera.bottom),gl:R.getContext().getError(),calls:R.info.render.calls}
   },kind==='original')
   if(a.error){errors.push([k,kind,a.error]);break}
   const delta=Math.max(...a.actual.map((v,j)=>Math.abs(v-pose[j])),Math.abs(a.aspect-1.6))
   report.maxDelta=Math.max(report.maxDelta,delta)
   report.shots.push({k,kind,id:poseList[i][0],pose,...a,delta})
   if(!Number.isFinite(delta)||delta>1e-6||a.gl||!a.calls)errors.push([k,kind,i,a])
  }
  console.log(k,kind,report.shots.length,report.maxDelta,errors.length)
  await p.close()
 }
 }catch(e){errors.push(e.stack.slice(0,430))}
 finally{report.passed=errors.length===0&&report.shots.length===24;fs.writeFileSync(base('projection.json'),JSON.stringify(report,null,2));await br.close()}
 if(!report.passed){console.error(errors.slice(0,1));process.exitCode=1}
})()
