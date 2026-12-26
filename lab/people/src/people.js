// Only the six Life20-compatible entry points escape the enclosing IIFE.
function createEngine(T,D,P,count=420){
 let floor='B1',sim,publicList=[],batch,more={},ms=16.7
 const leases=new Map()
 let lastFloor='',lod=new Map(),debt=0,relief=0
 const control={dpr:1.25,cap:4,auto:true,level:0,locked:null,latest:[],bad:0,hide:false,measure:null,focus:null}
 const viewPos=new T.Vector3()
 const peopleScene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.12)
 const ready=Promise.resolve().then(()=>{
    sim=simulation(D,P,count)
    publicList=sim.roster.map(a=>({id:a.id,role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    batch=personBatch(T,40);peopleScene.add(batch.mesh)
    sim.advance(0)
    // Do not let the first fixed tick build every active flow field in one frame.
    for(const a of sim.active){
     if(a.f&&a.goal)a.f.nav.flow(a.f.route.anchor(a.goal))
    }
    routeWarmup(sim)
 })
 function onFloor(id=floor){
    floor=id==='F1'?'1F':id
    if(sim)sim.advance(.0,floor)
    return floor
 }
 function advance(dt){if(sim)sim.advance(dt,floor)}
 function paint(renderer,camera,filter=null,quality=null){
   if(!sim||!batch)return
   const begin=performance.now()
   let here=sim.frames[floor],phone=quality==null?(innerWidth<760||matchMedia('(pointer:coarse)').matches):quality
   let ordered=[]
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(here)for(let a of sim.active){
      if(a.f!==here||filter&&!filter(a))continue
      test.center.set(a.rx,.88,a.ry)
      if(!frustum.intersectsSphere(test))continue
      a.range=camera.position.distanceToSquared(test.center);ordered.push(a)
   }
   if(lastFloor!==floor){leases.clear();lod.clear();lastFloor=floor}
   // Focal length in logical pixels. Render buffer scale never participates in tier selection.
   let logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   const now=control.wallAt??sim.clock
   // Keep a visible high/medium switch for at least 1.5 s. The entire near
   // pool stays at four or fewer, even on the frame of a thermal cap change.
   const focal=.5*logicalH*camera.projectionMatrix.elements[5]
   for(const a of ordered){
     const h=leases.get(a.id)
     const prev=lod.get(a.id)??0
     a.hold=h&&now<h.until&&prev===h.tier?h.tier:-1
     const z=-viewPos.set(a.rx,.86*a.stature,a.ry).applyMatrix4(camera.matrixWorldInverse).z
     const px=1.72*focal*a.stature/Math.max(.1,z)
     a.screenHeight=px
     a.rank=(a.id===control.focus?1e6:px)*(prev===2?1.2:1)
     a.tier=px>=(prev===2?240:280)?2:px>=(prev>0?80:96)?1:0
     if(a.hold===2){a.tier=2;a.rank+=1e7}
     if(a.hold===1&&a.tier===2)a.tier=1
     if(z<=0)a.rank=-a.range
   }
   ordered.sort((a,b)=>b.rank-a.rank||a.id-b.id)
   ordered.length=Math.min(40,ordered.length)
   const cap=Math.min(4,Math.max(control.cap,ordered.reduce((n,a)=>n+ +(a.hold===2),0)))
   let high=0,medium=0
   for(const a of ordered)if(a.tier===2&&++high>cap)a.tier=1
   if(control.locked)ordered=control.locked
   if(control.hide)ordered=[]
   ordered.sort((a,b)=>b.tier-a.tier||b.rank-a.rank||a.id-b.id)
   high=0
   if(!control.locked)for(const a of ordered){
     const prev=lod.get(a.id)
     if(prev!==a.tier&&(prev===2||a.tier===2))
        leases.set(a.id,{tier:a.tier,until:now+1.5-1e-8})
   }
   lod.clear()
   for(const a of ordered){
     if(a.tier===2)high++
     else if(a.tier===1)medium++
     else if(a.screenHeight>=120)control.bad++
     lod.set(a.id,a.tier)
   }
   control.latest=ordered
   const n=ordered.length
   let info=batch.update(ordered,high,control.time??sim.clock,medium)
   let prep=performance.now()-begin
   let q=renderer.info.render,r=q.calls,t=q.triangles,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   control.measure?.begin();renderer.render(peopleScene,camera);control.measure?.end();renderer.autoClear=auto;renderer.info.autoReset=reset
   if(q.triangles-t!==info.triangles||q.calls-r!==info.calls||q.triangles-t>40000||q.calls-r>3)throw Error('Instanced draw mismatch '+[q.triangles-t,info.triangles,q.calls-r,info.calls])
   more={...info,prep,badLOD:control.bad,dpr:renderer.getPixelRatio(),nearCap:cap,triangles:q.triangles-t,calls:q.calls-r,totalCalls:q.calls,totalTriangles:q.triangles,body:n,numeric:3000-n,phone}
 }
 function outside(renderer,camera){paint(renderer,camera)}
 function frameTime(x){
    ms=ms*.91+x*.09
    if(!control.auto ||document.hidden)return false
    // Degrade pixels first. Keep mid quality independent of measured throughput.
    debt=ms>35?debt+x:Math.max(0,debt-x*2)
    relief=ms<28?relief+x:0
    let prev=control.level
    if(debt>2400)control.level=Math.min(3,prev+1)
    else if(relief>10000)control.level=Math.max(0,prev-1)
    if(prev===control.level)return false
    control.dpr=control.level?1.1:1.25
    control.cap=[4,4,3,2][control.level];debt=relief=0
    return !prev||!control.level
 }
 function stats(){
   return {...more,floor,frameMs:+ms.toFixed(2),time:sim?.clock||0,ledger:sim?.ledger,guests:count,staff:sim?.roles,meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer,recent:sim?.stats.recent,mode:P.schedule,minute:(P.open+(sim?.clock||0)*P.minutesPerSecond)%1440}
 }
 const api={ready,onFloor,advance,outside,get roster(){return publicList},stats}
 return {api,paint,control,frameTime,resetLOD(){lod.clear();leases.clear()},get sim(){return sim},get batch(){return batch}}
}
