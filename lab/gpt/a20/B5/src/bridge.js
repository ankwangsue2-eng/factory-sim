// Coordinates here are local to B5. Its world origin is plan.y below the street.
let lastPose=[],tPrev=0
function pose(p){
 if(p.length!==6||p.some(v=>!Number.isFinite(v)))throw Error('B5 camera')
 if(p.every((v,i)=>v===lastPose[i]))return
 lastPose=p.slice()
 const [x,y,z,a,e,h]=p
 target.set(x,y,z);angle=a;pitch=e;size=h;dirty=true
}
let liftsActive18,renders=0,disposed=false
async function init(){
 updateCamera()
 const lod=b5Overview()
 await boot.compile(R,lod.scene,cam)
 R.setRenderTarget(null);R.info.reset();R.clear();R.render(lod.scene,cam)
 boot.stats.basementPreview=performance.now()
 await boot.frame()
 // The untextured B2 floor is already on screen when the first vehicle
 // is requested. Failed loads can still report the exact model name.
 if(LEVEL==='B2'){
  try{
   await Loader18.run('발렛 차량',globalThis.valetPacks18)
   R6Health.watch('차량 부품 연결')
   valetFleet14=assembleFleet18()
  }catch(e){lod.dispose();throw e}
 }
 await startB5()
 await ANS_ART.fit()
 await DirectionBoards.fit()
 await warmGaits()
 setupRamps7()
 liftsActive18=lifts18(T,LEVEL,D,{group:game.group,pit})
 configureWalls()
 await b5Step('정적 모형','stage')
 prepareStatic();animate(0)
 await b5Step('정적 모형','static-warm')
 await boot.warm(R,S,cam)
 await b5Step('차량과 인물','motion-warm')
 await boot.warm(R,D,cam)
 await b5Step('화면 합성','copy-warm')
 await boot.compile(R,bg,screen)
 await b5Step('화면 합성','bake')
 allocateBake();shadowFocus=null;bake()
 await boot.frame();render(0);lod.dispose()
 boot.stats.basementFull=performance.now()
}
function render(t){
 if(disposed)throw Error(LEVEL+' disposed')
 renders++
 valetFleet14?.tick(t)
 liftsActive18?.tick(t)
 stepWalls()
 if(LEVEL==="B2"&&globalThis.ANSsign197.apply(S,pitch,view18.W,true,false,D)){shadowFocus=null;dirty=true}
 if(dirty)bake()
 doorStep=Math.min(.16,Math.max(0,t-tPrev))*1.8;tPrev=t
 animate(t);sectionCull195.lifts(liftsActive18,cam,size);R.info.reset();R.setRenderTarget(null);R.clear();R.render(bg,screen);R.render(D,cam)
 return {base,moving:{...R.info.render}}
}

// Destroy resources on a floor change. The outdoor scene retains its separate cache.
function dispose(){
 if(disposed)return
 disposed=true
 valetFleet14?.dispose()
 const resources=new Set()
 function material(m){
  if(!m||resources.has(m))return
  resources.add(m)
  for(let v of Object.values(m))if(v?.isTexture)resources.add(v)
  for(let v of Object.values(m.uniforms||{}))if(v?.value?.isTexture)resources.add(v.value)
 }
 for(let sc of [S,D,bg]){
  sc.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   if(o.geometry)resources.add(o.geometry)
   if(o.shadow?.map)resources.add(o.shadow.map)
   if(Array.isArray(o.material))o.material.forEach(material)
   else material(o.material)
  })
  sc.clear()
 }
 if(wallState?.depth)resources.add(wallState.depth)
 if(rt)resources.add(rt)
 if(parkingLight)resources.add(parkingLight)
 for(const v of resources)v.dispose()
 R.renderLists.dispose()
}
return {init,pose,render,dispose,level:LEVEL,capacity:MARKS.stalls.length,
 get lifts18(){return liftsActive18},
 get valet(){return valetFleet14?.inspect()},
 get labels(){return boot.debug?game.labels:null},get doorHandles(){return floorDoorHandles},get quality(){return window.b5Quality},
 get draws(){return renders}, get bakeSize(){return rt&&[rt.width,rt.height,rt.samples]},
 get wallBusy(){return wallsInMotion()},wallInfo,
 shot(p,t=0){pose(p);stepWalls(true);return render(t)},resize(){if(rt)allocateBake()},
 alternate(b){setAlternate(b);dirty=true},b5Guide:B5Guide,depth:plan.y,get pit(){return pit},get free(){return DEPT_PGUIDE.state().free}}
