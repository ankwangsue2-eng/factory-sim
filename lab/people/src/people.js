// 움직임 계산(simulation) → 그림 부품(batch: 안에서 관절 계산을 부름) 을 잇는 곳. batch 는 makeBatch 로 바꿔 끼움. 규격은 render.js.
let NOTRAY6=false
function createEngine(T,D,P,count=420,{makeBatch=personBatch,cap=CAP6,seed=121921,ground=0,lift=null,bodies=null,linear=false,touchData=null,props=null,floorName=null,foods=null,family=false,kids=false}={}){
 NOTRAY6=foods?Object.keys(P.floors)[0]==='B1'?1:2:0 // 1 = 푸드홀(foodhall.js) · 2 = 위층 식당(table6.js): 몸에 붙은 쟁반·달걀 접시를 안 그림
 LINEAR6=linear
 let view=null,loose=null,moments=null
 const keyF=Object.keys(P.floors)[0],store=P.floors[keyF].gear&&touchData&&props?createStore6(P.floors[keyF],{ground,floor:floorName}):null // 계산대·카트·기계(지하 1층)
 const touch=touchData?createTouch(touchData,{onMove:(s,w,q)=>{store?.X.moved(s,w,q);view?.move(s,w,q)}}):null,can=s=>!!view&&view.can(s)
 const carry=props?(a,bag)=>carry6(a,{floor:floorName,bag,female:(bodies||[])[a.face6]==='F',ground}):null
 const table=foods&&keyF!=='B1'?createTable6({ground}):null
 const hall=foods&&!table?createFoodhall(D,P,{ground,female:a=>(bodies||[])[a.face6]==='F'}):null
 let floor=Object.keys(P.floors)[0],sim,publicList=[],more={visible:0}
 const batch=makeBatch(T,cap),limit=batch.cap||batch.max||40
 // 모양 단계는 화면에 보이는 크기로만 고른다(들어갈 때·나올 때 문턱이 달라 경계에서 안 깜빡임).
 const lod=new Map(),STEP2=[240,280],STEP1=[37,44]
 const control={budget:globalThis.ANS_HIGH35?Infinity:15e4,drop:0,locked:null,latest:[],hide:false}
 const scene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.25),viewPos=new T.Vector3()
 let lastFloor='',level=0
 scene.add(batch.mesh);if(props){scene.add(props.mesh);props.ground=ground};if(foods)scene.add(foods.mesh);GROUND6=ground
 // 체험층은 자리표를 simulation 전에 설치하고 내부에서 공통 실행기를 한 번만 연결한다.
 // 하루를 되감으면 장부가 교체된다. 같은 자리를 새 장부에 다시 묶는다.
 let ledger35=globalThis.supply33
 let ops35,freight34,supplyView
 function bindSupply35(){
  ops35?.dispose?.();freight34?.dispose();supplyView?.dispose()
  ledger35=globalThis.supply33
  ops35=globalThis.Supply33.bind06(ledger35,keyF)
  freight34=globalThis.Cart34?.mount(T,scene,keyF,ledger35.opt.cartOptions34?.(keyF))
  supplyView=freight34?null:globalThis.Supply33.view(T,scene)
 }
 if(ledger35)bindSupply35()
 const acts=globalThis.MOMENTS17_DATA?.[keyF]
 if(acts?.rows?.length&&batch.matrices&&!acts.mount?.(T,scene,batch,bodies,P.floors[keyF],ground)){
   globalThis.Motions30.attach(keyF,T,scene,batch,bodies,a=>a.contact30||{ground})
 }
 let release31=null,disposed31=false
 const orderedA31=[],orderedB31=[],held31=[],holdPool31=[],tiers31=[0,0,0]
 const compare31=(a,b)=>b.tier-a.tier||a.id-b.id
 // B2의 차 승하차 몸도 staffBatch를 만든다. 로비는 층을 열 때 만든 재생기를 유지한다.
 const lobbyPlayer=keyF==='B2'&&P.floors[keyF].upper&&batch.models?globalThis.PLAY6:null
 const ready=Promise.resolve(P.floors[keyF].upper?batch.loaded:undefined).then(()=>{
    sim=simulation(D,P,count,seed,false,lift,bodies,{family,kids,touch,can:s=>!view||view.can(s),food:hall,carry,ext:store?(keyF==='1F'?store.ext:serve26(store,{ground})):undefined,play:batch.models?{start:(...v)=>(lobbyPlayer||globalThis.PLAY6).start(...v)}:null})
    globalThis.Restroom33?.attach(keyF,sim,T,scene,batch,bodies,{linear})
    publicList=sim.roster.map(a=>({id:a.id,role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    sim.advance(0)
    if(!disposed31)release31=routeWarmup(sim)
    // 가족: 손잡기 · 유모차와 아기 · 아기띠는 몸 부품이 그림(몸을 다 받은 뒤에)
    if(family)batch.loaded?.then(()=>{for(const f of Object.values(sim.frames))for(const g of f.family6?.groups||[]){if(g.plan.hand)globalThis.PLAY6?.start([g.lead,g.kids[0]],'holdHands',sim.clock);if(g.plan.pram)globalThis.PETS6?.push(g.lead);if(g.plan.belt)globalThis.PETS6?.wear(g.lead)}})
 })
 function onFloor(id=floor){floor=id==='F1'?'1F':id;if(sim)sim.advance(0,floor);return floor}
 function advance(dt){
   if(!sim)return
   sim.advance(dt,floor);hall?.hands(sim.clock)
   if(!touch)return
   const t=sim.clock;touch.advance(t)
   if(t-(advance.t||0)>4){advance.t=t;for(const s of touch.needs(t,45))touch.fill(s)}// 빈자리는 45초 뒤 채워짐(채우는 직원은 다음 단계)
   const held=held31;held.length=0
   for(const [id,q] of touch.acts){const a=sim.roster[id-1];a.reach6=q.sample(t,a.reach6||{});if(q.took&&!q.left){const k=held.length,r=holdPool31[k]||(holdPool31[k]=[null,null,0]);r[0]=q.spot;r[1]=a.reach6.item;r[2]=a.reach6.itemYaw;held[k]=r}}
   if(store){store.held=held;return}
   view?.update(held)
 }
 // 층 장면이 다 선 뒤 선반과 잇기: 집은 물건은 선반에서 하나만 사라지고 손에 보임
 function shelves(unit,redraw){
   if(!touch||view||!unit?.scene)return
   view=unit.upper?retailView6(T,unit.scene,scene,touchData,redraw,unit.upper):foodView(shelfView(T,{root:unit.scene,market:unit.market26||null,scene,redraw}),unit.foods26,{scene,touch,redraw})
   if(store){store.view=view;const M=globalThis.Moved26||(globalThis.Moved26={ids:new Set(),rev:0});for(const id of store.gone)M.ids.add(id);M.rev++;redraw()}
   if(props&&!unit.upper)sim.ways?.attach(T,unit,scene,redraw)
   let top=unit.scene;while(top.parent)top=top.parent
   const mine=function(...v){mine.prev?.apply(this,v);view?.again()};mine.prev=top.onBeforeRender;top.onBeforeRender=mine
   loose=()=>{if(top.onBeforeRender===mine)top.onBeforeRender=mine.prev;else for(let h=top.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}try{view.dispose()}catch(e){}view=null;sim.ways?.view?.dispose();const M=globalThis.Moved26;if(store&&M){for(const id of store.gone)M.ids.delete(id);M.rev++}}
 }
 const grade=(px,prev)=>globalThis.ANS_HIGH35?2:px>=STEP2[prev===2?0:1]?2:px>=STEP1[prev>0?0:1]?1:0
 function paint(renderer,camera,filter=null){
   if(!sim)return
   const begin=performance.now(),here=sim.frames[floor];let ordered=control.latest===orderedA31?orderedB31:orderedA31;ordered.length=0
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(lastFloor!==floor){lod.clear();control.drop=0;lastFloor=floor}
   const logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   // 게임 카메라는 원근이 없음: 거리로 나누지 않고, 키 1.72 m 가 몇 픽셀인지 하나로 모두 같은 단계.
   const e=camera.projectionMatrix.elements,ortho=e[15]===1,focal=.5*logicalH*e[5]
   if(ortho)level=grade(1.72*focal,level)
   if(here)for(const a of sim.active){
      if(a.f!==here&&a.ride6?.key!==floor||filter&&!filter(a))continue
      test.center.set(a.rx,.88+ground+(a.lift6||0),a.ry)
      if(!frustum.intersectsSphere(test))continue
      if(ortho){a.tier=level;a.screenHeight=1.72*focal}
      else{const z=-viewPos.copy(test.center).applyMatrix4(camera.matrixWorldInverse).z;a.screenHeight=1.72*focal/Math.max(.1,z);a.tier=grade(a.screenHeight,lod.get(a.id)??0);lod.set(a.id,a.tier)}
      ordered.push(a)
   }
   if(control.locked){ordered.length=0;for(const a of control.locked)ordered.push(a)}
   if(here?.rr33){
    let n=0
    for(const a of ordered)if(here.rr33.visible(a,camera))ordered[n++]=a
    ordered.length=n
   }
   if(globalThis.Audit36?.on){let n=0;for(const a of ordered)if(globalThis.Audit36.visible(a,floor))ordered[n++]=a;ordered.length=n}
   if(control.hide)ordered.length=0
   // 세모 예산: 넘치면 모두 같이 한 단계 거칠게(넉넉해질 때까지 유지), 그래도 넘치면 보이는 사람 수를 줄임. 오류는 안 냄.
   const cost=batch.costs?.()||[batch.full,batch.mid,batch.far],sum=d=>ordered.reduce((n,a)=>n+cost[2-Math.max(0,a.tier-d)],0)
   while(control.drop<2&&sum(control.drop)>control.budget)control.drop++
   while(control.drop>0&&sum(control.drop-1)<control.budget*.75)control.drop--
   const tiers=tiers31;tiers[0]=tiers[1]=tiers[2]=0
   ordered.sort(compare31)
   let used=0,n=0
   for(const a of ordered){a.tier=Math.max(0,a.tier-control.drop);used+=cost[2-a.tier];if(used>control.budget||n>=limit)break;tiers[2-a.tier]++;n++}
   ordered.length=n
   control.latest=ordered
   if(here)sim.focus29(here,ordered)
   moments?.paint(ordered,sim.clock)
   turn6++
   const oldGround=GROUND6
   let info
   if(lobbyPlayer)GROUND6=ground
   if(ledger35!==globalThis.supply33)bindSupply35()
   if(freight34&&!control.hide&&!control.locked&&freight34.before(ordered,here,globalThis.ANS_HIGH35?1050:1.72*focal,dress,limit,tiers))n++
   ops35?.before()
   try{info=batch.update(ordered,tiers[0],sim.clock,tiers[1])}
   finally{if(lobbyPlayer)GROUND6=oldGround}
   if(props){const px=ortho?focal:(ordered[0]?.screenHeight||100)/1.72,seen6=(x,y,z,r)=>{test.center.set(x,y,z);const k=test.radius;test.radius=r;const v=frustum.intersectsSphere(test);test.radius=k;return v},free=store||sim.ways?.moving?[...(store?.moving.list(seen6)||[]),...(sim.ways?.moving?.list(seen6)||[])]:null
     const q=props.update(ordered,batch.matrices,sim.clock,{hide:ordered[0]?.screenHeight<24?5:2.2,free,px});view?.doors?.();{const w=sim.ways?.view||sim.ways?.game(floor);if(w){w.update();info.calls+=w.stats.calls;info.triangles+=w.stats.triangles}}view?.px?.(px);if(store){store.X.palms(ordered,batch.matrices);view?.update(px<18?store.held||[]:(store.held||[]).concat(store.X.goods(props.slots,ordered)))}if(view?.stats){info.triangles+=view.stats.triangles;info.calls+=view.stats.calls}info.triangles+=q.triangles;info.calls+=q.calls;info.props=q.props}
   if(hall||table){foods.begin(focal,projection);const q=(hall||table).draw(foods,ordered,batch.matrices,sim.clock,ROW);info.triangles+=q.triangles;info.calls+=q.calls;info.foods=q.props}
   if(freight34)freight34.draw(batch,ordered,ops35.renderer?.(batch,ordered))
   else if(supplyView)supplyView.render(ledger35,keyF,ops35.renderer?.(batch,ordered))
   const prep=performance.now()-begin,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   renderer.render(scene,camera)
   renderer.autoClear=auto;renderer.info.autoReset=reset
   more={...info,prep,drawn:n,visible:here?.total||0}
 }
 function stats(){return {...more,floor,time:sim?.clock||0,guests:P.floors[keyF].upper?.staffOnly?0:count,staff:(sim?.roles||0)+(P.floors[keyF].upper?.staffOnly?count:0),meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer}}
 const api={store,ready,onFloor,advance,get roster(){return publicList},stats}
 return {api,paint,control,scene,shelves,touch,store,hall,get shelf(){return view},loaded:Promise.all([batch.loaded,family?globalThis.PETS6?.loaded:null,props?.loaded,foods?.loaded]),dispose(){disposed31=true;freight34?.dispose();ops35?.dispose?.();supplyView?.dispose();release31?.();loose?.();sim?.ways?.view?.dispose();props?.dispose();foods?.dispose();batch.dispose?.()},resetLOD(){lod.clear()},get sim(){return sim},batch}
}
