// 움직임 계산(simulation) → 그림 부품(batch: 안에서 관절 계산을 부름) 을 잇는 곳. batch 는 makeBatch 로 바꿔 끼움. 규격은 render.js.
function createEngine(T,D,P,count=420,{makeBatch=personBatch,cap=CAP6,seed=121921,ground=0,lift=null,bodies=null}={}){
 let floor=Object.keys(P.floors)[0],sim,publicList=[],more={visible:0}
 const batch=makeBatch(T,cap),limit=batch.cap||batch.max||40
 // 모양 단계는 화면에 보이는 크기로만 고른다(들어갈 때·나올 때 문턱이 달라 경계에서 안 깜빡임).
 const lod=new Map(),STEP2=[240,280],STEP1=[37,44]
 const control={budget:15e4,drop:0,locked:null,latest:[],hide:false}
 const scene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.25),viewPos=new T.Vector3()
 let lastFloor='',level=0
 scene.add(batch.mesh);GROUND6=ground
 const ready=Promise.resolve().then(()=>{
    sim=simulation(D,P,count,seed,false,lift,bodies)
    publicList=sim.roster.map(a=>({id:a.id,role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    sim.advance(0)
    routeWarmup(sim)
 })
 function onFloor(id=floor){floor=id==='F1'?'1F':id;if(sim)sim.advance(0,floor);return floor}
 function advance(dt){if(sim)sim.advance(dt,floor)}
 const grade=(px,prev)=>px>=STEP2[prev===2?0:1]?2:px>=STEP1[prev>0?0:1]?1:0
 function paint(renderer,camera,filter=null){
   if(!sim)return
   const begin=performance.now(),here=sim.frames[floor];let ordered=[]
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(lastFloor!==floor){lod.clear();control.drop=0;lastFloor=floor}
   const logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   // 게임 카메라는 원근이 없음: 거리로 나누지 않고, 키 1.72 m 가 몇 픽셀인지 하나로 모두 같은 단계.
   const e=camera.projectionMatrix.elements,ortho=e[15]===1,focal=.5*logicalH*e[5]
   if(ortho)level=grade(1.72*focal,level)
   if(here)for(const a of sim.active){
      if(a.f!==here&&a.ride6?.key!==floor||filter&&!filter(a))continue
      test.center.set(a.rx,.88+(a.lift6||0),a.ry)
      if(!frustum.intersectsSphere(test))continue
      if(ortho){a.tier=level;a.screenHeight=1.72*focal}
      else{const z=-viewPos.copy(test.center).applyMatrix4(camera.matrixWorldInverse).z;a.screenHeight=1.72*focal/Math.max(.1,z);a.tier=grade(a.screenHeight,lod.get(a.id)??0);lod.set(a.id,a.tier)}
      ordered.push(a)
   }
   if(control.locked)ordered=control.locked.slice()
   if(control.hide)ordered=[]
   // 세모 예산: 넘치면 모두 같이 한 단계 거칠게(넉넉해질 때까지 유지), 그래도 넘치면 보이는 사람 수를 줄임. 오류는 안 냄.
   const cost=batch.costs?.()||[batch.full,batch.mid,batch.far],sum=d=>ordered.reduce((n,a)=>n+cost[2-Math.max(0,a.tier-d)],0)
   while(control.drop<2&&sum(control.drop)>control.budget)control.drop++
   while(control.drop>0&&sum(control.drop-1)<control.budget*.75)control.drop--
   const tiers=[0,0,0]
   ordered.sort((a,b)=>b.tier-a.tier||a.id-b.id)
   let used=0,n=0
   for(const a of ordered){a.tier=Math.max(0,a.tier-control.drop);used+=cost[2-a.tier];if(used>control.budget||n>=limit)break;tiers[2-a.tier]++;n++}
   ordered.length=n
   control.latest=ordered
   turn6++
   const info=batch.update(ordered,tiers[0],sim.clock,tiers[1])
   const prep=performance.now()-begin,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   renderer.render(scene,camera)
   renderer.autoClear=auto;renderer.info.autoReset=reset
   more={...info,prep,drawn:n,visible:here?.total||0}
 }
 function stats(){return {...more,floor,time:sim?.clock||0,guests:count,staff:sim?.roles,meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer}}
 const api={ready,onFloor,advance,get roster(){return publicList},stats}
 return {api,paint,control,scene,loaded:batch.loaded||Promise.resolve(),dispose(){batch.dispose?.()},resetLOD(){lod.clear()},get sim(){return sim},batch}
}
