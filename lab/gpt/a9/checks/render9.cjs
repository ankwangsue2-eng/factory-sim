// Offline scene renders from the two game canvases only. Does not capture the desktop.
const pw=require(process.env.PW_MODULE||'playwright'),url=require('url'),path=require('path'),fs=require('fs'),crypto=require('crypto')
const file=n=>path.resolve(__dirname,n)
const keys=require('./poses.json'),report={errors:[],pairs:[],poses:keys.length}
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
;(async()=>{
 const br=await pw.chromium.launch({channel:process.env.PW_CHANNEL||'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
 for(let kind of ['a9','game']){
  const raw=kind==='game',app=file(raw?'Original.html':'../index.html')
  const p=await br.newPage({offline:true,viewport:{width:1200,height:800},deviceScaleFactor:1.25})
  p.on('pageerror',e=>report.errors.push(e.stack.slice(0,360)))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,220))})
  await p.goto(url.pathToFileURL(app).href+'?debug&level=B1&pose='+keys[0][2].join(','))
  await p.waitForFunction(()=>document.body.dataset.ready==='1'||document.body.dataset.error,null,{timeout:45000})
  if(await p.evaluate(()=>!!document.body.dataset.error))throw Error(await p.evaluate(()=>document.body.dataset.error))
  report[kind]=hash(fs.readFileSync(app))
  for(const [key,title,pose] of keys){
   let r=await p.evaluate(async({raw,pose})=>{
    if(raw){originalPose=pose.slice();await originalRender(false)
     // Floor controls can clamp the zoom during the initial frame. Restore the recorded
     // target after the controls settle and submit both frames at an identical scale.
     originalPose=pose.slice();originalPlace();R.render(scene,cam)}
    else {await compareAtRender(pose)}
    async function compareAtRender(pose){B5.shot(pose,9.91)}
    const a=raw?cam:B5.study.camera
    const mat=new THREE.Matrix4().multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)
    if(raw)mat.multiply(new THREE.Matrix4().makeTranslation(0,-5,0))
    const pic=R.domElement.toDataURL('image/jpeg',.965)
    return {pic,mat:mat.toArray(),width:R.domElement.width,height:R.domElement.height,gl:R.getContext().getError()}
   },{raw,pose})
   const jpg=Buffer.from(r.pic.split(',')[1],'base64');delete r.pic
   if(jpg.length<10000||r.gl)report.errors.push([kind,key,jpg.length,r.gl])
   const name=key+'-'+kind+'.jpg'
   fs.writeFileSync(file('../comparisons/'+name),jpg)
   let pair=report.pairs.find(i=>i.key===key)
   if(!pair){pair={key,title,pose};report.pairs.push(pair)}
   pair[kind]={name,bytes:jpg.length,sha256:hash(jpg),...r}
   if(raw){
    pair.xy=Math.max(...r.mat.map((v,i)=>i%4<2?Math.abs(v-pair.a9.mat[i]):0))
    if(pair.xy>1e-6)report.errors.push([key,'camera',pair.xy])
   }
   console.log(kind,key,jpg.length,pair.xy||0)
  }
  await p.close()
 }
 }catch(e){report.errors.push(e.stack.slice(0,640));process.exitCode=1}
 finally{
  await br.close()
  report.pass=!report.errors.length&&report.pairs.length===keys.length
  fs.writeFileSync(file('renders.json'),JSON.stringify(report,null,2))
  if(!report.pass){console.log(report.errors.slice(0,3));process.exitCode=1}
 }
})()
