// 움직임 계산(simulation) → 그림 부품(batch: 안에서 관절 계산을 부름) 을 잇는 곳. batch 는 makeBatch 로 바꿔 끼움. 규격은 render.js.
let NOTRAY6=false
function createEngine(T,D,P,count=420,{makeBatch=personBatch,cap=CAP6,seed=121921,ground=0,lift=null,bodies=null,linear=false,touchData=null,props=null,floorName=null,foods=null,family=false,kids=false}={}){
 NOTRAY6=foods?Object.keys(P.floors)[0]==='B1'?1:2:0 // 1 = 푸드홀(foodhall.js) · 2 = 위층 식당(table6.js): 몸에 붙은 쟁반·달걀 접시를 안 그림
 LINEAR6=linear
 let view=null,loose=null,moments=null
 const I36=globalThis.Identity36?.current||globalThis.Audit38B?.memo,old36=I36?.take(floorName),cell36=old36?.cell||I36?.bridge(floorName) /* identity36 */
 const keyF=Object.keys(P.floors)[0],store=old36?.store??(P.floors[keyF].gear&&touchData&&props?createStore6(P.floors[keyF],{ground,floor:floorName}):null) // 계산대·카트·기계(지하 1층)
 const touch=old36?.touch??(touchData?createTouch(touchData,{onMove:cell36?.moved||((s,w,q)=>{store?.X.moved(s,w,q);view?.move(s,w,q)})}):null),can=s=>!!view&&view.can(s)
 const carry=props?(a,bag)=>carry6(a,{floor:floorName,bag,female:(bodies||[])[a.face6]==='F',ground}):null
 const table=old36?.table||(foods&&keyF!=='B1'?createTable6({ground}):null)
 const hall=old36?.hall||(foods&&!table?createFoodhall(D,P,{ground,female:a=>(bodies||[])[a.face6]==='F'}):null)
 let floor=Object.keys(P.floors)[0],sim,publicList=[],more={visible:0}
 const batch=makeBatch(T,cap),limit=batch.cap||batch.max||40
 // 모양 단계는 화면에 보이는 크기로만 고른다(들어갈 때·나올 때 문턱이 달라 경계에서 안 깜빡임).
 const lod=new Map(),STEP2=[240,280],STEP1=[37,44]
 const control={budget:Infinity,drop:0,locked:null,latest:[],hide:false}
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
 if(cell36){cell36.open=lift;cell36.store=store;cell36.play=lobbyPlayer||batch.play6||globalThis.PLAY6;I36.attachBatch(T,batch,keyF,globalThis.STAFF6_CFG)}
 const ready=Promise.resolve(P.floors[keyF].upper?batch.loaded:undefined).then(async()=>{
    if(disposed31){if(old36)I36.park(keyF,old36);return}
    sim=old36?.sim||simulation(D,P,count,seed,false,cell36?.lift||lift,bodies,{family,kids,touch,can:cell36?.can||(s=>!view||view.can(s)),food:hall,carry,ext:store?(keyF==='1F'?store.ext:serve26(store,{ground})):undefined,play:cell36?.actions||(batch.models?{start:(...v)=>(lobbyPlayer||batch.play6||globalThis.PLAY6).start(...v)}:null)})
    globalThis.Restroom33?.attach(keyF,sim,T,scene,batch,bodies,{linear})
    if(I36)await I36.revive(keyF,sim,cell36,clock=>{hall?.hands(clock);touch?.advance(clock)})
    if(old36?.sim)globalThis.Life27?.book.delete(keyF);else globalThis.Life27?.resume(keyF,sim) // 떠나 있던 만큼 흐른 모습으로 사람을 이어 놓음(life27.js)
    publicList=sim.roster.map(a=>({id:a.id,get person34(){return a.person34},role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    sim.advance(0)
    if(!disposed31)release31=routeWarmup(sim)
    // 가족: 손잡기 · 유모차와 아기 · 아기띠는 몸 부품이 그림(몸을 다 받은 뒤에)
    if(family)batch.loaded?.then(()=>{if(disposed31)return;for(const f of Object.values(sim.frames))for(const g of f.family6?.groups||[]){if(g.plan.hand)(batch.play6||globalThis.PLAY6)?.start([g.lead,g.kids[0]],'holdHands',sim.clock);if(g.bay38)globalThis.Audit38?.park(g);else if(g.plan.pram)globalThis.PETS6?.push(g.lead);if(g.plan.belt)globalThis.PETS6?.wear(g.lead)}})
 })
 function onFloor(id=floor){floor=id==='F1'?'1F':id;if(sim)sim.advance(0,floor);return floor}
 // 짐수레(cart34)와 미는 직원은 시간표대로 움직여 손님 길찾기에 없었음 → 사람이 뚫고 지나감. 수레 앞·뒤와 직원을 길의 '비켜 갈 것'으로 올림
 const truck38=[];let truckAt=null
 function trucks38(){
   const f=sim.frames[floor],p=freight34?.scan?.(),n=f?.nav;if(!n)return
   const on=p&&Number.isFinite(p.x+p.z+p.yaw),s=on?Math.sin(p.yaw):0,c=on?Math.cos(p.yaw):0,L=on?[[p.x+s*.2,p.z+c*.2],[p.x-s*.2,p.z-c*.2],...(Number.isFinite(p.wx+p.wz)?[[p.wx,p.wz]]:[])]:[]
   const move=on&&truckAt&&dsq(truckAt[0]-p.x,truckAt[1]-p.z)>1e-7;truckAt=on?[p.x,p.z]:null;if(on)n.path6=true
   for(let i=0;i<3;i++){const g=truck38[i];if(!L[i]){if(g?.home7)g.home7.remove(g);continue}
     const q=truck38[i]=n.thing7(g,84000+i,L[i][0],L[i][1],p.yaw);q.path6=1;q.way6=!!move}
   // 앞길 1.2 m 에 서서 구경만 하던 손님은 하던 일을 마치고 비켜 감
   if(move)for(const a of sim.active)if(a.f===f&&a.role==='guest'&&!a.goal&&!(a.chair>=0)&&!a.act7&&!a.play6&&/^(view|look|rest|chat|waitPair)$/.test(a.state)&&a.due>sim.clock+.3){const x=a.x-p.x,z=a.y-p.z,u=x*s+z*c,v=x*c-z*s;if(u>-.2&&u<1.5&&Math.abs(v)<.6)a.due=sim.clock+.1}
 }
 let wait48=null
 // part(rest26.js Flow48): 1 = 걸음 셈만(그릴 자리는 다음 장에), 2 = 자리 잇기만
 function advance(dt,part=0){
   if(!sim)return
   if(part===2){const F=Flow48;sim.advance(0,floor,{i:F.lerp,of:F.LERP});return ++F.lerp>=F.LERP}
   if(part!==3)trucks38()
   if(globalThis.Audit38B?.evacuating())return
   if(part===3)sim.advance(0,floor,false);else if(I36)I36.elapsed(floor,sim,dt,!part);else sim.advance(dt,floor,!part);if(part&&Flow48.busy)return;hall?.hands(sim.clock)
   if(!touch)return
   const t=sim.clock;touch.advance(t)
   if(t-(advance.t||0)>4){advance.t=t;for(const s of touch.needs(t,45)){if(!globalThis.Audit36?.service)touch.fill(s);else sim.refill36?.(s)}}// 빈자리는 45초 뒤 채워짐(채우는 직원은 다음 단계)
   const held=held31;held.length=0
   for(const [id,q] of touch.acts){const a=sim.roster[id-1];a.reach6=q.sample(t,a.reach6||{});if(q.took&&!q.left){const k=held.length,r=holdPool31[k]||(holdPool31[k]=[null,null,0]);r[0]=q.spot;r[1]=a.reach6.item;r[2]=a.reach6.itemYaw;held[k]=r}}
   if(store){store.held=held;return}
   if(part){wait48=held;return}
   view?.update(held)
 }
 // 층 장면이 다 선 뒤 선반과 잇기: 집은 물건은 선반에서 하나만 사라지고 손에 보임
 // 새 접촉표는 첫 화면 이후 life.advance에서만 신청한다. 나간 층은 응답을 받더라도 연결하지 않는다.
 let binding41=0
 async function open41(unit,redraw){
   const token=++binding41
   try{
     await globalThis.Loader18.load('people-touch-'+keyF)
     if(token!==binding41||disposed31||!sim||globalThis.B5?.C?.['unit'+parseInt(keyF)]!==unit.upper)return
     const d=globalThis.PEOPLE_TOUCH?.[keyF]
     if(!d?.adapter41||d.floor!==keyF||d.spots.length!==d.meta?.length)return
     if(!touch.installed41){
       // sim, Identity36이 쥔 객체는 유지한다. 다시 들어오면 봉투와 선반 상태도 그대로다.
       const onMove=cell36?.moved||((s,w,q)=>view?.move(s,w,q))
       Object.assign(touch,createTouch(d,{onMove}),{installed41:true})
     }
     view=upperTouch41(T,unit,scene,d,touch,sim,redraw)
     if(cell36)cell36.view=view
     loose=()=>{if(cell36?.view===view)cell36.view=null;view?.dispose();view=null}
   }catch(e){console.warn('손님 접촉표를 연결하지 못함',keyF,e)}
 }
 function shelves(unit,redraw){
   if(!touch||view||!unit?.scene)return
   if(touchData?.late41){open41(unit,redraw);return}
   view=unit.upper?retailView6(T,unit.scene,scene,touchData,redraw,unit.upper):foodView(shelfView(T,{root:unit.scene,market:unit.market26||null,scene,redraw}),unit.foods26,{scene,touch,redraw})
   sim.outfit35?.attach(T,scene,batch,view)
   if(cell36)cell36.view=view
   if(store){store.view=view;const M=globalThis.Moved26||(globalThis.Moved26={ids:new Set(),rev:0});for(const id of store.gone)M.ids.add(id);M.rev++;redraw()}
   if(props&&!unit.upper)sim.ways?.attach(T,unit,scene,redraw)
   let top=unit.scene;while(top.parent)top=top.parent
   const mine=function(...v){mine.prev?.apply(this,v);view?.again()};mine.prev=top.onBeforeRender;top.onBeforeRender=mine
   loose=()=>{if(top.onBeforeRender===mine)top.onBeforeRender=mine.prev;else for(let h=top.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}try{view.dispose()}catch(e){}view=null;sim.ways?.view?.dispose();const M=globalThis.Moved26;if(store&&M){for(const id of store.gone)M.ids.delete(id);M.rev++}}
 }
 const grade=(px,prev)=>I36?2:globalThis.ANS_HIGH35?2:px>=STEP2[prev===2?0:1]?2:px>=STEP1[prev>0?0:1]?1:0
 // 넓게 볼 때 한 장 걸러: 지난 장에 올린 몸을 그대로 두고 그리기만 함(rest26.js 의 두 박자)
 let held47=null
 const holds47=()=>globalThis.Flow48?.on&&!Flow48.manual()?Flow48.has===floor&&!Flow48.pose:held47!==null&&held47===floor&&!!batch.again47&&!control.hide&&!control.locked&&!globalThis.Audit38?.run&&!!globalThis.Lag47?.skip('무리')
 // 사이 장: 관절을 제 몫만큼 미리 풀고, 다 된 두 자세를 이어 놓음
 function hold48(){
   const F=Flow48
   if(F.step===2){
     const from=performance.now(),list=control.latest,t=sim.clock;let quota=F.share(list.length-pre48.at);batch.ready48?.()
     if(!batch.pre48)F.solved()
     else{let i=pre48.at;for(;i<list.length;i++){const a=list[i];if(a.f!==sim.frames[floor]||a.cold29||a.cue29||a.screenHeight<16&&!((a.id+turn6+1)&1)){if(--quota<=0){i++;break}continue}stand9(a);batch.pre48(a,t);F.stats.solved++;if(--quota<=0||performance.now()-from>F.part*1.8){i++;break}}
       if(i>=list.length){pre48.at=0;F.solved()}else pre48.at=i}
     F.ms+=performance.now()-from;F.did++
   }
   batch.show48?.();F.place(F.k)
 }
 const pre48={at:0}
 function paint(renderer,camera,filter=null){
   if(!sim)return
   const F48=globalThis.Flow48;F48?.manual();const pad48=F48?.pad||0;if(F48)F48.seen=F48.n
   const hold47=holds47()
   const begin=performance.now(),here=sim.frames[floor];let ordered=control.latest===orderedA31?orderedB31:orderedA31;ordered.length=0
   camera.updateMatrixWorld()
   const v38=globalThis.People6?.live
   if(globalThis.Audit38&&!globalThis.Audit38.run&&v38?.dt36){
    globalThis.Audit36.sidewalk(renderer,camera,v38.dt36);v38.dt36=0
   }
   if(!hold47){held47=null;if(globalThis.Audit38?.paint?.(T,scene,batch,control,camera,renderer,floor,ground))return}
   else{if(globalThis.Flow48?.on)hold48();else batch.again47();const auto=renderer.autoClear,reset=renderer.info.autoReset,move=scene.matrixWorldAutoUpdate;renderer.autoClear=false;renderer.info.autoReset=false;if(globalThis.Flow48?.on)scene.matrixWorldAutoUpdate=false/* 사이 장에는 묶음 자리만 바뀜: 물건 수백 개의 자리를 다시 셈하지 않음 */;try{renderer.render(scene,camera);if(v38?.dt36&&!globalThis.Audit38){globalThis.Audit36?.sidewalk?.(renderer,camera,v38.dt36);v38.dt36=0}}finally{scene.matrixWorldAutoUpdate=move;renderer.autoClear=auto;renderer.info.autoReset=reset}return}
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(lastFloor!==floor){lod.clear();control.drop=0;lastFloor=floor}
   const logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   // 게임 카메라는 원근이 없음: 거리로 나누지 않고, 키 1.72 m 가 몇 픽셀인지 하나로 모두 같은 단계.
   const e=camera.projectionMatrix.elements,ortho=e[15]===1,focal=.5*logicalH*e[5]
   if(ortho)level=grade(1.72*focal,level)
   const cast38=here&&globalThis.Audit38B?.cast(here,sim.clock),back38=here&&!cast38&&globalThis.Audit38B?.shift(here,sim.clock)
   if(!cast38&&here&&!sim.home38&&globalThis.Day33?.night36&&Day33.state().retail){
    const keep36=Day33.night36.live(floor,sim.active),prev36=filter
    filter=a=>keep36(a)&&(!prev36||prev36(a))
   }
   if(here)for(const a of cast38||(back38?.length?sim.active.concat(back38):sim.active)){
      if(back38?.[0]?.source38===a)continue
      if(a.o35?.hidden)continue
      if(a.f!==here&&a.ride6?.key!==floor&&a.homeBody38!==floor||filter&&!filter(a))continue
      test.center.set(a.rx,.88+ground+(a.lift6||0),a.ry)
      if(pad48){test.radius+=pad48;const v=frustum.intersectsSphere(test);test.radius-=pad48;if(!v)continue}else if(!frustum.intersectsSphere(test))continue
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
   if(!cast38&&globalThis.Audit36?.on){let m=0;for(const a of ordered)if(globalThis.Audit36.visible(a,floor))ordered[m++]=a;ordered.length=m}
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
   if(F48){F48.restore();pre48.at=0;if(wait48){if(!store)view?.update(wait48);wait48=null}}
   if(ledger35!==globalThis.supply33)bindSupply35()
   if(freight34&&!control.hide&&!control.locked&&freight34.before(ordered,here,globalThis.ANS_HIGH35?1050:1.72*focal,dress,limit,tiers))n++
   ops35?.before()
   control.latest=ordered
   if(!cast38)I36?.pickList(floor,ordered,camera,ground)
   if(here&&!cast38){sim.focus29(here,ordered);for(const a of ordered)stand9(a)}
   moments?.paint(ordered,sim.clock)
   turn6++
   const oldGround=GROUND6
   let info
   if(lobbyPlayer)GROUND6=ground
   try{info=batch.update(ordered,tiers[0],sim.clock+(cast38?globalThis.Audit37.evac.reportTime():0),tiers[1]);globalThis.CourtRain38?.hands?.(batch,ordered,floor,sim.clock);globalThis.ANSArm41?.finish(batch,ordered)}
   finally{if(lobbyPlayer)GROUND6=oldGround}
   if(props){const px=ortho?focal:(ordered[0]?.screenHeight||100)/1.72,seen6=(x,y,z,r)=>{test.center.set(x,y,z);const k=test.radius;test.radius=r;const v=frustum.intersectsSphere(test);test.radius=k;return v},free=store||sim.ways?.moving?[...(store?.moving.list(seen6)||[]),...(sim.ways?.moving?.list(seen6)||[])]:null
     const q=props.update(ordered,batch.matrices,sim.clock,{hide:0,free,px});view?.doors?.();{const w=sim.ways?.view||sim.ways?.game(floor);if(w){w.update();info.calls+=w.stats.calls;info.triangles+=w.stats.triangles}}view?.px?.(px);if(store){store.X.palms(ordered,batch.matrices);view?.update(px<18?store.held||[]:(store.held||[]).concat(store.X.goods(props.slots,ordered)))}if(view?.stats){info.triangles+=view.stats.triangles;info.calls+=view.stats.calls}info.triangles+=q.triangles;info.calls+=q.calls;info.props=q.props}
   if(freight34)freight34.draw(batch,ordered,ops35.renderer?.(batch,ordered))
   else if(supplyView)supplyView.render(ledger35,keyF,ops35.renderer?.(batch,ordered))
   if(hall||table){foods.begin(focal,projection);const q=(hall||table).draw(foods,ordered,batch.matrices,sim.clock,ROW);info.triangles+=q.triangles;info.calls+=q.calls;info.foods=q.props}
   globalThis.Audit36?.dressFloor?.(T,scene,sim,ground)
   globalThis.Audit36?.accessibility?.(T,scene,ordered,ground)
   globalThis.Audit36?.detail?.(T,scene,ordered,batch.matrices,sim.clock,ground,ROW)
   sim.outfit35?.paint(ordered,batch.matrices)
   here?.visit36?.paint({T,scene,batch,view,renderer,camera},ordered,sim.clock)
   globalThis.ANSArm41?.finish(batch,ordered)
   if(self9.chair9&&!control.hide){self9.chair9.update();info.calls+=self9.chair9.stats.calls;info.triangles+=self9.chair9.stats.triangles}
   if(F48?.on&&!cast38&&batch.capture48?.()){
     F48.goods(keyF,F48.yard?[scene,F48.yard]:[scene],props?.slots?[[props,props.slots,Math.min(props.slots.length/16,info.props||0),()=>props.show48(info.props),performance.now()]]:[])
     F48.done(floor);batch.show48();F48.place(F48.k)
   }
   if(!cast38&&globalThis.Lag47?.beat.on)held47=batch.keep47?.()?floor:null
   const prep=performance.now()-begin,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   renderer.render(scene,camera)
   const live36=globalThis.People6?.live
   if(live36?.dt36&&!globalThis.Audit38){globalThis.Audit36?.sidewalk?.(renderer,camera,live36.dt36);live36.dt36=0}
   renderer.autoClear=auto;renderer.info.autoReset=reset
   more={...info,prep,drawn:n,visible:here?.total||0}
   if(held47!==null)globalThis.Lag47?.did('무리')
 }
 function stats(){return {...more,floor,time:sim?.clock||0,guests:P.floors[keyF].upper?.staffOnly?0:count,staff:(sim?.roles||0)+(P.floors[keyF].upper?.staffOnly?count:0),meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer}}
 const api={store,ready,onFloor,advance,get roster(){return publicList},stats}
 const self9={api,paint,holds47,control,scene,shelves,touch,store,hall,detach36(){binding41++;loose?.();loose=null},get shelf(){return view},loaded:Promise.all([batch.loaded,family?globalThis.PETS6?.loaded:null,props?.loaded,foods?.loaded]),dispose(){disposed31=true
   // Remove only this floor's owners from the shared wardrobe and live motions.
   if(sim&&batch.shared37){
    const actors=new Set([...sim.roster,...sim.active]),list=batch.herd?.list||globalThis.PETS6?.list
    const owned=a=>a&&(actors.has(a)||a.f&&a.f===sim.frames[keyF])
    if(list)for(let i=list.length-1;i>=0;i--)if(owned(list[i].owner)||owned(list[i].on?.owner))list.splice(i,1)
    const playing=(batch?.play6||globalThis.PLAY6)?.live
    if(playing)for(const a of playing)if(owned(a))playing.delete(a)
   }
   if(sim?.home38&&globalThis.Home38?.live===sim.home38)globalThis.Home38.live=null;if(cell36&&sim){cell36.view=cell36.play=cell36.open=null;cell36.paused=true;if(store)store.view=null;globalThis.Life27?.save(keyF,sim);I36.park(keyF,{sim,store,touch,table,hall,cell:cell36,rr:sim.frames[keyF].rr33,clock:I36.side(hall,touch)})}globalThis.Audit36?.releaseAccess?.(scene);globalThis.Audit36?.dispose36?.(scene);sim?.frames[keyF]?.visit36?.dispose();sim?.outfit35?.close();freight34?.dispose();ops35?.dispose?.();supplyView?.dispose();release31?.();loose?.();sim?.ways?.view?.dispose();props?.dispose();foods?.dispose();batch.dispose?.()},resetLOD(){lod.clear()},get sim(){return sim},batch}
 return self9
}
