// R9 and R10. Render the offline 3D layers directly. Save the actual projection matrices.
const pw=require(process.env.PW_MODULE||'playwright'),url=require('url'),path=require('path'),fs=require('fs'),crypto=require('crypto')
const file=n=>path.resolve(__dirname,n),keys=require('./poses.json')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const kind=process.argv[2]||'a10'
if(!['a9','a10'].includes(kind))throw Error('a9 or a10')
const report={errors:[],pairs:[],version:kind}
const app=file('../../'+kind+'/index.html')
fs.mkdirSync(file('../comparisons'),{recursive:true})
;(async()=>{
 const br=await pw.chromium.launch({channel:process.env.PW_CHANNEL||'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
  const p=await br.newPage({offline:true,viewport:{width:1200,height:800},deviceScaleFactor:1.5})
  p.on('pageerror',e=>report.errors.push(e.stack.slice(0,350)))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,220))})
  await p.goto(url.pathToFileURL(app).href+'?debug&level=B1&pose='+keys[0][2].join(','))
  await p.waitForFunction(()=>document.body.dataset.ready==='1'||document.body.dataset.error,null,{timeout:45000})
  let err=await p.evaluate(()=>document.body.dataset.error)
  if(err)throw Error(err)
  report.sha256=hash(fs.readFileSync(app))
  for(const [key,title,pose,level='B1'] of keys){
   let r=await p.evaluate(async({pose,level})=>{
    if(B5.level!==level)await PARKING.open(level)
    if(B5.level!==level||!B5.quality.pass)throw Error('level '+level+' '+B5.quality.errors.join(','))
    const original=R.render;let camera
    R.render=function(scene,c,...args){if(c.isOrthographicCamera)camera=c;return original.call(this,scene,c,...args)}
    B5.shot([...pose.slice(0,5),pose[5]+.1],9.91)
    const {base,moving}=B5.shot(pose,9.91)
    R.render=original
    const a=B5.study?.camera||camera
    const mat=new THREE.Matrix4().multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)
    const pic=R.domElement.toDataURL('image/jpeg',.975)
    return {pic,mat:mat.toArray(),width:R.domElement.width,height:R.domElement.height,gl:R.getContext().getError(),calls:base.calls+moving.calls,triangles:base.triangles+moving.triangles}
   },{pose,level})
   const jpg=Buffer.from(r.pic.split(',')[1],'base64');delete r.pic
   if(jpg.length<10000||r.gl)report.errors.push([kind,key,jpg.length,r.gl])
   const name=key+'-'+kind+'.jpg'
   fs.writeFileSync(file('../comparisons/'+name),jpg)
   report.pairs.push({key,title,pose,level,name,bytes:jpg.length,sha256:hash(jpg),...r})
   console.log(kind,key,jpg.length,r.triangles)
  }
  await p.close()
 }catch(e){report.errors.push(e.stack.slice(0,640));process.exitCode=1}
 finally{
  await br.close()
  report.pass=!report.errors.length&&report.pairs.length===keys.length
  fs.writeFileSync(file('renders-'+kind+'.json'),JSON.stringify(report,null,2))
  if(!report.pass){console.log(report.errors.slice(0,3));process.exitCode=1}
 }
})()
