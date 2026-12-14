// Geometry-only line-of-sight test. No screenshot, image download or canvas readback.
const pw=require(process.env.PW_MODULE||'playwright'),path=require('path'),url=require('url'),fs=require('fs')
const base=n=>path.resolve(__dirname,n)
const poses=require('./poses.json')
;(async()=>{
 const br=await pw.chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
 const p=await br.newPage({offline:true,viewport:{width:900,height:600}})
 await p.goto(url.pathToFileURL(base('../index.html')).href+'?debug&level=B2&pose='+poses[0][2].join(','))
 await p.waitForSelector('body[data-ready="1"]',{timeout:50000})
 const r=await p.evaluate(poses=>{
  let staticSet,moveSet,actualCamera
  const draw=R.render
  R.render=function(sc,c,...opts){
   if(c.isOrthographicCamera&&c.far===640){
    actualCamera=c
    if(R.getRenderTarget())staticSet=sc;else moveSet=sc
   }
   return draw.call(this,sc,c,...opts)
  }
  const out=[]
  try{
   B5.shot(poses.at(-1)[2],9.91)
   for(let [id,label,pose] of poses){
    if(!['bake','pillar','beauty'].includes(id))continue
    B5.shot(pose,9.91)
    let objects=[]
    for(const sc of [staticSet,moveSet])sc.traverseVisible(o=>{
     if(o.isMesh&&o.material.visible!==false&&o.material.opacity>.45&&o.material.depthWrite&&o.material.colorWrite)objects.push(o)
    })
    for(let o of objects.filter(o=>o.name?.startsWith('B2.art.'))){
     let tag=o.name.split('.').at(-1)
     if(!(tag.startsWith(id)||id==='pillar'&&tag.startsWith('ad')))continue
     const {width,height}=o.geometry.parameters
     const toward=actualCamera.getWorldDirection(new THREE.Vector3()).negate()
     if(toward.dot(new THREE.Vector3(0,0,1).applyQuaternion(o.quaternion))<0)continue
     const rec={id,tag,clear:0,inFrame:0,total:0,obstructions:{}}
     for(const a of [-.41,0,.41])for(const b of [-.41,0,.41]){
      let pt=o.localToWorld(new THREE.Vector3(width*a,height*b,0))
      let ndc=pt.clone().project(actualCamera)
      rec.total++
      if(Math.max(Math.abs(ndc.x),Math.abs(ndc.y))<=1)rec.inFrame++;else continue
      const ray=new THREE.Raycaster(pt.clone().addScaledVector(toward,50),toward.clone().negate(),0,49.999)
      const hit=ray.intersectObjects(objects,false)[0]
      if(!hit)rec.clear++
      else{let name=hit.object.name||hit.object.material.name||hit.object.material.type
       rec.obstructions[name]=(rec.obstructions[name]||0)+1}
     }
     out.push(rec)
    }
   }
  }finally{R.render=draw}
  return out
 },poses)
 const ok=r.length===6&&r.every(v=>v.clear===9)
 fs.writeFileSync(base('visibility.json'),JSON.stringify({ok,tests:r},null,2))
 console.log(JSON.stringify(r));if(!ok)process.exitCode=1
 }finally{await br.close()}
})()
