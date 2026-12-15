const {chromium}=require('playwright'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844}})
 await pg.route(/^https?:/,r=>r.abort())
 await pg.goto(pathToFileURL('/tmp/cut14/a14/index.html').href+'?debug',{timeout:300000})
 await pg.evaluate(async()=>{await window.ready;paused=true})
 for(const k of ['B5','B2','B1']){
  const r=await pg.evaluate(async(k)=>{
   await enterFloor(k);B5.render(9.91)
   let planes=0,mats=new Set(),meshes=0,fvw=0,hi=0
   const sc=[S,typeof D!=='undefined'?D:null].filter(Boolean)
   for(const s of sc)s.traverse(o=>{if(!o.isMesh)return;meshes++;if(o.geometry?.attributes?.fvw)fvw++;for(const m of [].concat(o.material)){if(m.clippingPlanes?.length){planes++;mats.add(m.clippingPlanes.map(p=>p.constant).join())}}})
   return {k,local:R.localClippingEnabled,global:R.clippingPlanes.length,planes,consts:[...mats].slice(0,5),meshes,fvw,wallH:typeof DEPT_BUILD!=='undefined'?DEPT_BUILD.WALLH:null}
  },k).catch(e=>({k,e:e.message.slice(0,200)}))
  console.log(JSON.stringify(r))
 }
 await b.close()
})()
