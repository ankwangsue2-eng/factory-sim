// AN'S shared startup. Runs before the heavy scene builders. r147 only.
window.boot=(()=>{
 const mobile=location.hash==="#r6-safe"||matchMedia('(pointer:coarse)').matches||innerWidth<=640||/Android|iPad|iPhone|Mobi/i.test(navigator.userAgent)
 let debug=new URLSearchParams(location.search).has('debug')
 try{if(window!==parent&&location.href==='about:srcdoc')debug=debug||window.frameElement?.dataset.debug==='1'||new URLSearchParams(parent.location.search).has('debug')}catch{}
 const stats={mobile,debug,firstMs:null,firstPaintMs:null,fullMs:null,frames:0,stages:[],uploads:0,maxTexture:0,
  prelinked:0,parallel:null,polls:0,maxGap:0,gpuLost:false,threeSecondTimerMs:null}
 const now=()=>Math.round(performance.now()*10)/10
 const event=(k)=>{stats.stages.push([k,now()]);performance.mark('ans-'+k)}
 let last=0,showing=true
 const frame=()=>new Promise(resolve=>{
  // A throttled WebView can lose a frame callback while timers still work.
  let id,tm
  const done=t=>{clearTimeout(tm);cancelAnimationFrame(id);resolve(t)}
  id=requestAnimationFrame(done);tm=setTimeout(()=>done(performance.now()),300)
 })
 function pulse(t){
  if(last&&t>last)stats.maxGap=Math.max(stats.maxGap,Math.round(t-last))
  last=t;stats.frames++
  if(showing)requestAnimationFrame(pulse)
 }
 requestAnimationFrame(pulse)
 setTimeout(()=>{stats.threeSecondTimerMs=now()},3000)
 document.addEventListener('webglcontextlost',()=>{stats.gpuLost=true},true)
 function first(R){
  stats.firstMs=now();stats.firstDraw={calls:R.info.render.calls,triangles:R.info.render.triangles}
  event('preview');requestAnimationFrame(()=>{stats.firstPaintMs=now()})
 }
 function done(R){
  stats.fullMs=now();stats.msaa=R.getContext().getContextAttributes()?.antialias
  event('ready');showing=false
 }
 // r147's stock compile asks for uniforms while linking. The small parallel.py
 // hook delays just this query and the program log until completion is known.
 async function compile(R,scene,camera){
  const gl=R.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile')
  stats.parallel=!!ext
  if(ext){
   const count=R.info.programs.length
   R.__prelink=true
   try{R.compile(scene,camera)}finally{R.__prelink=false}
   const queue=R.info.programs.slice(count).map(o=>o.program).filter(Boolean)
   stats.prelinked+=queue.length
   if(queue.length){
    gl.flush()
    let started=performance.now();const change=()=>{started=performance.now()};document.addEventListener("visibilitychange",change);try{
    for(;;){
     const wasHidden=document.hidden;await frame();stats.polls++;if(wasHidden||document.hidden)started=performance.now()
     if(gl.isContextLost())throw Error('WebGL context lost')
     if(queue.every(p=>gl.getProgramParameter(p,ext.COMPLETION_STATUS_KHR)))break
     if(performance.now()-started>14000&&!document.hidden)throw Error('GPU 준비 시간 초과')
    }
    }finally{document.removeEventListener("visibilitychange",change)}
    for(const p of queue)if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('WebGL link '+gl.getProgramInfoLog(p))
   }
  }
  R.compile(scene,camera)
 }
 const sent=new WeakSet()
 async function upload(R,texture){
  if(!texture?.isTexture||texture.isRenderTargetTexture||sent.has(texture))return
  const img=texture.image
  if(!img||!img.width||!img.height)return
  const dim=Math.max(img.width,img.height)
  if(mobile&&dim>2048)throw Error('텍스처 크기 '+dim+'px')
  stats.maxTexture=Math.max(stats.maxTexture,dim)
  sent.add(texture)
  if(dim>=1024)await frame()
  R.initTexture(texture);stats.uploads++
  if(dim>=1024||stats.uploads%6===0)await frame()
 }
 async function warm(R,scene,camera){
  const prev=R.getRenderTarget(),shadowFlag=R.shadowMap.needsUpdate,auto=R.shadowMap.autoUpdate
  const target=new THREE.WebGLRenderTarget(4,4,{samples:0})
  target.texture.encoding=THREE.sRGBEncoding
  const objects=[],lights=[]
  scene.updateMatrixWorld()
  scene.traverseVisible(o=>{if(o.isLight)lights.push(o);else if(o.material&&o.geometry)objects.push(o)})
  const sub=new THREE.Scene()
  sub.matrixWorldAutoUpdate=false
  sub.environment=scene.environment;sub.fog=scene.fog
  R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false
  try{
   R.setRenderTarget(target)
   for(let i=0;i<objects.length;){
    globalThis.R6Health?.pulse?.()
    globalThis.Loader18?.upload?.(i,objects.length)
    const items=[]
    let cost=0
    while(i<objects.length&&items.length<(mobile?9:12)&&cost<(mobile?24000:46000)){
     const o=objects[i++];items.push(o);cost+=o.geometry.attributes.position?.count||0
    }
    sub.children=lights.concat(items)
    await compile(R,sub,camera)
    for(const o of items)for(const m of [].concat(o.material)){
     for(const t of Object.values(m))if(t?.isTexture)await upload(R,t)
     if(m.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture)await upload(R,u.value)
    }
    // Upload real VBOs/VAOs, but shade at most one pixel and draw only one
    // primitive per geometry. The first actual frame is never the upload pass.
    const keep=new Map(),counts=[],culled=[]
    for(const o of items){
     const g=o.geometry
     if(!keep.has(g))keep.set(g,[g.drawRange.start,g.drawRange.count])
     g.setDrawRange(0,Math.min(3,g.drawRange.count))
     if(o.isInstancedMesh){counts.push([o,o.count]);o.count=Math.min(o.count,1)}
     culled.push([o,o.frustumCulled]);o.frustumCulled=false
    }
    try{
     R.setRenderTarget(target);R.setScissor(0,0,1,1);R.setScissorTest(true)
     R.clear();R.render(sub,camera)
    }finally{
     R.setScissorTest(false)
     for(const [g,v] of keep)g.setDrawRange(...v)
     for(const [o,n] of counts)o.count=n
     for(const [o,c] of culled)o.frustumCulled=c
    }
    await frame()
   }
  }finally{
   R.setRenderTarget(prev);target.dispose();sub.children=[];sub.dispose?.()
   R.shadowMap.autoUpdate=auto;R.shadowMap.needsUpdate=shadowFlag
  }
  event('upload-'+objects.length)
 }
 return {mobile,debug,stats,frame,compile,warm,first,done,event}
})()
