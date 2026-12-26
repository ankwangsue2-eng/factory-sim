// 움직임 계산(simulation) → 자세 계산(createRig) → 그림 부품(batch) 셋을 잇는 곳.
// batch 는 makeBatch(T,cap) 로 바꿔 끼운다. 규격은 render.js 의 personBatch 위 글.
const ACTS={10:'idle',11:'sit',12:'give',13:'card',14:'tray',15:'talk',16:'drink',17:'work',18:'eat',19:'browse',20:'take',21:'carry',22:'inspect'}
function createEngine(T,D,P,count=420,{makeBatch=personBatch,cap=96,seed=121921,ground=0}={}){
 let floor=Object.keys(P.floors)[0],sim,publicList=[],more={visible:0}
 const batch=makeBatch(T,cap),palette=new Float32Array(ROW*batch.cap),solve=createRig()
 const leases=new Map(),lod=new Map()
 let lastFloor=''
 const control={cap:4,mid:28,locked:null,latest:[],hide:false,focus:null}
 const viewPos=new T.Vector3(),scene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.25)
 scene.add(batch.mesh)
 const ready=Promise.resolve().then(()=>{
    sim=simulation(D,P,count,seed)
    publicList=sim.roster.map(a=>({id:a.id,role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    sim.advance(0)
    routeWarmup(sim)
 })
 function onFloor(id=floor){floor=id==='F1'?'1F':id;if(sim)sim.advance(0,floor);return floor}
 function advance(dt){if(sim)sim.advance(dt,floor)}
 function paint(renderer,camera,filter=null){
   if(!sim)return
   const begin=performance.now(),here=sim.frames[floor],ordered=[]
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(lastFloor!==floor){leases.clear();lod.clear();lastFloor=floor}
   const logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   // 원근 없는 카메라(게임)는 거리로 나누지 않는다. 화면 높이 1 m 가 몇 픽셀인지가 그대로 크기.
   const e=camera.projectionMatrix.elements,ortho=e[15]===1,focal=.5*logicalH*e[5],now=sim.clock
   if(here)for(const a of sim.active){
      if(a.f!==here&&a.ride6?.key!==floor||filter&&!filter(a))continue
      test.center.set(a.rx,.88+(a.lift6||0),a.ry)
      if(!frustum.intersectsSphere(test))continue
      const h=leases.get(a.id),prev=lod.get(a.id)??0
      a.hold=h&&now<h.until&&prev===h.tier?h.tier:-1
      const z=ortho?1:-viewPos.copy(test.center).applyMatrix4(camera.matrixWorldInverse).z
      const px=1.72*focal*a.stature/Math.max(.1,z)
      a.screenHeight=px
      a.rank=(a.id===control.focus?1e6:px)*(prev===2?1.2:1)
      if(ortho){// 다 같은 크기라 화면 가운데 사람부터 가까운 모양
        viewPos.copy(test.center).applyMatrix4(projection);a.rank*=1.5-Math.min(1,Math.hypot(viewPos.x,viewPos.y)*.5)
      }
      a.tier=px>=(prev===2?240:280)?2:px>=(prev>0?80:96)?1:0
      if(a.hold===2){a.tier=2;a.rank+=1e7}
      if(a.hold===1&&a.tier===2)a.tier=1
      ordered.push(a)
   }
   if(control.locked)ordered.splice(0,Infinity,...control.locked)
   if(control.hide)ordered.length=0
   ordered.sort((a,b)=>b.rank-a.rank||a.id-b.id)
   if(ordered.length>batch.cap)ordered.length=batch.cap
   const tiers=[0,0,0]
   for(const a of ordered){
     if(a.tier===2&&tiers[0]>=control.cap)a.tier=1
     if(a.tier===1&&tiers[1]>=control.mid)a.tier=0
     tiers[2-a.tier]++
   }
   ordered.sort((a,b)=>b.tier-a.tier||b.rank-a.rank||a.id-b.id)
   for(const a of ordered){const prev=lod.get(a.id);if(prev!==a.tier&&(prev===2||a.tier===2))leases.set(a.id,{tier:a.tier,until:now+1.5-1e-8})}
   lod.clear();for(const a of ordered)lod.set(a.id,a.tier)
   control.latest=ordered
   for(let i=0;i<ordered.length;i++){const a=ordered[i];solve(a,sim.clock,palette,i);if(a.lift6)for(let j=0;j<JOINTS;j++)palette[i*ROW+j*12+7]+=a.lift6;a.act=a.walk>.3?'walk':ACTS[a.pose]||'idle'}
   const info=batch.update({people:ordered,tiers,palette,time:sim.clock,ground})
   const prep=performance.now()-begin,auto=renderer.autoClear,reset=renderer.info.autoReset,target=renderer.getRenderTarget()
   renderer.autoClear=false;renderer.info.autoReset=false
   renderer.render(scene,camera)
   renderer.autoClear=auto;renderer.info.autoReset=reset
   more={...info,prep,drawn:ordered.length,visible:here?.total||0}
 }
 function stats(){return {...more,floor,time:sim?.clock||0,guests:count,staff:sim?.roles,meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer}}
 const api={ready,onFloor,advance,get roster(){return publicList},stats}
 return {api,paint,control,scene,palette,dispose(){batch.dispose?.()},resetLOD(){lod.clear();leases.clear()},get sim(){return sim},batch}
}
