const cin11=window.CINEMA={
 plan:PLAN,gate14:GATE14,makePerson,street:null,project:project11,
 displays:[],
 display(number,pose){
  const brand=({2:'HALVIQUE',5:'ORLAVIN',11:'VALDREN'})[number]
  if(brand&&cinemaAssets[brand+'_캠페인포스터_모델.jpg'])this.displays.push({number,brand,pose})
 },
 home(k){
  const f=parseInt(k),h=window.JYP_DATA.levels[f-1]
  return [300,h+.95,-(f===1?4:15),.14,52*Math.PI/180,Math.max(f===1?97:88,88*innerHeight/innerWidth)]
 },
 async entrance(){
  const C=cin11.street=kit11('exterior')
  buildEntry(C,true)
  C.layer('entry')
  for(const {brand,pose:[x,y,a]} of cin11.displays){
   C.art(brand+'_캠페인포스터_모델.jpg',x,y,2.6,2.16,2.73,a)
  }
  C.scene.position.y=.3
  await pack11(C,['entry','entryLid'],true)
  S.add(C.scene)
  // Like vehicles, the outdoor cars move in the depth-tested live layer.
  D.add(C.liftGroup14);C.liftGroup14.position.copy(C.scene.position)
  C.tickLift14(b5Time)
  let roof=cin11.deck=kit11('roof')
  buildRoof(roof,{exterior:true,floor:4});buildService(roof)
  await pack11(roof,['roof','roofLid'],true)
  roof.scene.position.y=.3;roof.scene.updateMatrixWorld(true)
  S.add(roof.scene);S.environment=reflect12()
 },
 async gate(scene,view){
  const C=kit11('gate');buildService(C)
  C.partitionCount18=0
  if(view)C.section18={code(o,layer,b,d,c){
   if(!o.userData.wall18)return 0
   C.partitionCount18++
   const a=o.rotation.y+(o.scale.x<o.scale.z?Math.PI/2:0)
   const nx=Math.sin(a),nz=Math.cos(a),s=(c.x-40)*nx+(c.z+33)*nz<0?-1:1
   return globalThis.FLOORVIEW.wallGroup(nx*s,nz*s)
  }}
  await pack11(C,['gate'])
  if(view){
   const materials=new Set()
   C.scene.traverse(o=>{if(o.geometry?.attributes.fvw)for(const m of [].concat(o.material))materials.add(m)})
   view.attach(materials,PLAN.gate)
  }
  C.scene.position.y=5;scene.add(C.scene);C.serviceNight(day>0);return C
 },
 outside(){
  window.Show18.tick(null,b5Time,day===2)
  const C=cin11.street
  if(!C)return
  const roof=cin11.deck
  C.entryNight(state.light);C.refresh(cam,size);roof.refresh(cam,size);roof.guestView?.(cam,size,b5Time)
  roof.cafeLight?.([0,.6,1][day],day>0?1:0,size);roof.yardLight?.([0,.6,1][day],day>0?1:0,size)
  roof.scene.visible=size<325
  if(roof.scene.visible)project11(roof,cam,target,b5Time,paused,true)
  else stopReels12(roof)
 },
 stopDeck(){if(cin11.deck)stopReels12(cin11.deck)},
 deckTick(dt){
  if(day===2)window.Show18.tick(null,b5Time+dt,true)
  cin11.street?.tickLift14?.(b5Time+dt)
  if(size<160&&pitch>.58&&Math.abs(target.x-300)<75&&Math.abs(target.z+11)<95){
   let k=Math.floor(b5Time*(day?20:3))
   if(cin11.lastReel!==k){cin11.lastReel=k;dirty=true}
  }else if(cin11.deck)stopReels12(cin11.deck)
 },
 menu(k,cin){
  const bar=$('film-strip'),first=k==='1F'
  bar.hidden=!k;document.body.classList.toggle('cinema11',!!k)
  if(!k)return
  const flip=$('film-flip'),lid=$('film-lid'),cut=$('film-section'),focus=$('film-focus'),perf=$('film-perf')
  flip.hidden=!first;flip.onclick=()=>cin.toggle()
  lid.onclick=()=>cin.toggleLid();cut.onclick=()=>cin.setInside(!cin.inside);focus.onclick=()=>cin.focus()
  perf.onclick=()=>cin.qualityMode(!cin.lite)
  flip.textContent=cin.high?'4D관':'3·4관';lid.textContent=cin.lid?'천장 걷기':'천장 보기'
  cut.textContent=cin.inside?'단면 보기':'안쪽 보기';focus.textContent=cin.next||'둘러보기 ›'
  perf.classList.toggle('on',cin.lite);perf.textContent=cin.lite?'기본 화질':'가볍게'
 }
}
window.makePerson=makePerson
function createCinema(level){
 const floor=parseInt(level),C=kit11(floor>=4?'roof':'1F'),W=S;C.floor12=floor
 let section=null,rig=new T.Group(),wasShadow=R.shadowMap.enabled
 let p=null,z=0,clock=0,base={},waiting=true,disposed=false,focusIndex=-1,lastView='',camera=cam
 let original=cin11.home(level)
 const first=level==='1F',quality={level,pass:false,errors:[]},fixed=new URLSearchParams(location.search),high=fixed.has('deck')?fixed.get('deck')!=='low':floor>1
 const envCache=environmentCache12(W,C,rig)
 const result={level,get lifts18(){return C.lifts18},depth:0,capacity:0,free:0,quality,init,dispose,render,pose,resize,high,lid:fixed.get('lid')==='1',shot(p){pose(p);return render(b5Time,true)},C,world:W,home,inside:fixed.get('mode')==='inside'||fixed.get('lid')==='1',lite:fixed.has('lite'),
  get wallBusy(){return !!section?.busy()},wallInfo(){return section?.info()||null},
  reference(k){result.referenceKey=k;result.inside=true;result.lid=!!k&&!['a','b','d','s1','s2','s3','g'].includes(k);sync()},
  setInside(b){result.referenceKey=null;result.inside=b;result.lid=false;sync()},
  qualityMode(b){result.lite=b;clarity.scale=b?.75:1;allocateExterior();resize();sync()},
  toggle(){result.high=!result.high;result.mezzanine=result.high;result.inside=true;sync()},
  toggleLid(){result.referenceKey=null;result.lid=!result.lid;result.inside=true;sync()},
  focus(){
   result.referenceKey=null
   const list=first?[
    ['광장',300,1.6,9.53,.08,.65,12,0],
    ['매표소',301.67,1.57,8.65,-.384,.489,8.12,0],
    ['시네마 거리',312,1.5,-3,.84,.72,14,0],
    ['1관',293,4.1,-6.7,1.57,.94,23,0],
    ['2관',291.3,2.48,-32,1.57,.67,16.5,0],
    ['3관',292,9.1,-32,1.53,.65,15,1],
    ['4관',315,10,-7,.22,.85,22.5,1],
    ['정문',300,2.95,31,.08,.316,14.1,0],
    ['전체',...cin11.home(level),1]
   ]
   :floor>7?[
    ...(floor>=13&&floor<=17?['a','b','c'].map((l,i)=>['실내 '+(i+1),300,window.JYP_DATA.levels[floor-1]+1.5,-40,0,.55,11,0,floor+l]):[]),
    ['서쪽',274,window.JYP_DATA.levels[floor-1]+1,-14,-.16,.97,21,0],
    ['동쪽',326,window.JYP_DATA.levels[floor-1]+1,-13,.13,.88,21,0],
    ['화장실',floor===11?267.27:floor===12?276.82:floor===17?329:272.1,window.JYP_DATA.levels[floor-1]+1,floor===11?-15.9:floor===12?-20.22:-50.3,.01,1.47,floor===12?7:12,0],
    ['전체',...cin11.home(level),0]]
   :floor>=4?[
    ['카페',295,window.JYP_DATA.levels[floor-1]+1.5,-31,2.63,.37,8,0],
    ...(floor===4?[['정원',300,20,-7,.33,.61,38,0],['야외 스크린',300,23,8,3.32,.39,24,0]]:[]),
    ...(floor===4?[['관람석',299,19,-12,3.1,.3,22,0,'s2'],['유리 회랑',314.7,18.5,-4,0,.4,13,0,'g']]:[]),
    ['테라스',300,window.JYP_DATA.levels[floor-1]+1.6,-20,2.95,.49,18,0],['전체',...cin11.home(level),0]]
   :[['영화관',300,window.JYP_DATA.levels[floor-1]+1,-15,.25,1.25,62,1],['전체',...cin11.home(level),1]]
   let q=list[focusIndex=(focusIndex+1)%list.length]
   result.next=list[(focusIndex+1)%list.length][0]+' ›';result.lid=false;result.high=!!q[7];result.inside=q[0]!=='전체';sync()
   armed=false;stop();setPose(q.slice(1,7));if(q[8])result.reference(q[8])
  },
  get time(){return clock},get camera(){return camera},get actors(){return C.nav?.actors||[]},get doors(){return C.doors},
  seek(t){if(!C.nav)return;let rem=t-clock;if(rem<-.001)throw Error('rewind needs a fresh 1F')
   while(rem>.00001){const dt=Math.min(rem,1/30);advance(dt);rem-=dt}waiting=true;dirty=true},
  suspend(){stopReels12(C);cin11.stopDeck()}
 }
 function sync(){
  if(first&&!result.inside&&!result.lid){result.high=false;result.mezzanine=false}
  const want=floor<4?['slice','main','entry',result.high?'high':'low']:['slice','roof']
  for(let [name,grp] of Object.entries(C.groups)){
   let lid=name.endsWith('Lid'),key=name.replace(/Lid$/,'')
   grp.visible=want.includes(key)&&(!lid||result.lid)
  }
  section?.sync(result);C.lite=result.lite
  cin11.menu(level,result);dirty=true;waiting=true
 }
 function home(){result.high=floor>1;result.mezzanine=false;result.setInside(false);setPose(cin11.home(level))}
 function pose(a){p=a.slice();waiting=true}
 function resize(){waiting=true;boot.stats.bake={width:rt.width,height:rt.height,scale:clarity.scale}}
 function tap(e){
  if(activeKey!=='1F'||e.target!==el)return
  if(e.type==='pointercancel'||e.type==='pointerdown'&&(!e.isPrimary||e.button!==0)){result.press=null;return}
  if(e.type==='pointerdown'){result.press=[e.clientX,e.clientY,e.timeStamp,e.pointerId];return}
  if(e.type==='pointermove'){
   let q=result.press
   if(q&&Math.hypot(q[0]-e.clientX,q[1]-e.clientY)>5)result.press=null
   return
  }
  if(!result.press||result.press[3]!==e.pointerId)return
  let [x,y,t]=result.press;result.press=null;if(Math.hypot(x-e.clientX,y-e.clientY)>5||e.timeStamp-t>420)return
  const ray=new T.Raycaster();ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
  function inside(h,X,R,Y,F){let P=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-h),new V());if(!P)return false
   let [a,b]=PLAN.local(...P.toArray());return a>=X&&a<=R&&b>=Y&&b<=F}
  if(inside(result.high?8:1,22.5,40,42,58)||inside(result.high?8:1,50,60,13,37.5))result.toggle()
 }
 async function init(){
  let begin=performance.now()
  W.add(C.scene,rig);R.shadowMap.enabled=false
  let fill=new T.HemisphereLight(0xfff4e2,0xc3cddc,.68),sun=new T.DirectionalLight(0xfff0d4,.76),rim=new T.DirectionalLight(0xc9d6ef,.28)
  sun.position.set(4.4,8,3.8);rim.position.set(-5,3,-4);rig.add(fill,sun,rim)
  C.env=fill;C.keyLamp=sun;C.fillEdge=rim
  await document.fonts.load('650 24px Pretendard','매표')
  if(floor<4){
   buildEntry(C);passages(C);await boot.frame()
   buildHalls(C);await boot.frame()
   buildStreet(C);await boot.frame()
   buildService(C)
   if(first){staff12(C);C.nav=buildNav(C);C.nav.update(0,0)}
   for(let id=1;id<=4;id++){
    if(C.seats.filter(q=>q[0]===id).length!==[0,123,57,55,96][id]||C.wheelchairSeats.filter(q=>q[0]===id).length!==2)quality.errors.push('좌석 '+id)
   }
   if(C.screens.filter(v=>v.id>0).length!==4)quality.errors.push('관 화면')
   if(first)for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(signal,tap)
  }else if(floor<=7){
   buildRoof(C,{floor});buildService(C)
  }
  await boot.frame()
  section12(C,level)
  section=sectionWorld12(C,floor)
  await pack11(C,['slice','sliceLid','main','mainLid','entry','entryLid','low','lowLid','high','highLid','roof','roofLid'])
  section.init()
  quality.cameraWalls=section.stats
  quality.structure={level,clip:section.height,world:W===S,doors:C.doors.length,facade:building.root.parent===W,rooms:C.groups.slice?.children.length}
  if(!quality.structure.facade||!C.groups.slice)quality.errors.push('건물 단면')
  const ref=fixed.get('ref')||''
  if(floor>=4&&floor<=7&&/^([abcd4567g]|s[1-3])$/.test(ref)||floor>=13&&floor<=17&&/^(1[3-7])[abc]$/.test(ref)&&parseInt(ref)===floor)result.reference(ref)
  sync();resize();updateCamera()
  boot.stats.basementPreview=performance.now()
  C.refresh(cam,p[5]);await boot.frame()
  quality.stats=C.stats;quality.pass=!quality.errors.length;quality.ms=performance.now()-begin
  boot.stats.basementFull=performance.now()
  result.doorHandles=C.doors
  if(first&&debugMode&&fixed.get('time'))result.seek(Math.max(0,Math.min(360,Number(fixed.get('time'))||0)))
 }
 function advance(dt){
  clock+=dt
  C.nav?.update(dt,clock)
  for(let d of C.doors){
   if(d.privateWC&&d.occupied||d.id==='D12'||d.kind==='staff'||d.kind==='fire'||d.h>=6||d.h<-.5)continue
   let hit=C.nav?.actors.some(a=>Math.hypot(a.x-d.x,a.y-d.y)<1.5)
   let val=hit?Math.min(1,d.open+dt/.38):Math.max(0,d.open-dt/.46)
   if(val!==d.open)d.setOpen(val)
  }
  for(let f of C.hooks)f(dt,clock)
 }
 function render(t,settle=false){
  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t
  advance(paused?0:dt);C.tickLift14?.(t)
  C.lifts18?.tick(t,result.inside||result.lid)
  const span=p[5]
  const changedWalls=section?.update(p[3],span,settle)
  if(first)window.Show18.tick(C.scene,t,day===2,result.inside||result.lid?null:section.info().scale)
  const refresh=changedWalls||waiting||lastView!==[day,result.high,result.lid].join()
  if(waiting||lastView!==[day,result.high,result.lid].join()){
   updateCamera()
   // An orthographic section: when zoomed in, discard architecture between
   // the selected room and the viewer, leaving details at the focal plane.
   camera=cam.clone()
   if(result.inside&&span<(floor>=4?28:31)){
    let reach=Math.max(2.05,span*(.63+.33*Math.sin(p[4])))
    if(p[2]>27||p[2]<-24&&p[1]>6)reach=Math.max(reach,span*.9)
    if(result.high&&p[1]>7&&p[0]>=310&&p[2]>-19.5&&p[2]<4.5)reach=Math.max(reach,9.5)
    if(fixed.has('reach'))reach=Number(fixed.get('reach'))
    reach=result.reach??reach
    camera.near=Math.max(.1,arm-reach);camera.far=camera.near+789.9
   }
   if(result.referenceKey)camera=photoCamera12(result.referenceKey)
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   C.entryNight?.(state.light);C.streetNight?.(day>0);C.serviceNight?.(day>0)
   C.env.intensity=(floor>=4&&day===2?.28:day===2?.52:.655)
   if(result.referenceKey==='b'||day===2&&/^(s[123]|g)$/.test(result.referenceKey)){C.env.color.setHex(0x657899);C.env.groundColor.setHex(0x454258);C.env.intensity=.08} else {C.env.color.setHex(0xfff4e2);C.env.groundColor.setHex(0xc3cddc)}
   C.keyLamp.color.set(day===0?0xfff0d4:day===1?0xffb773:0x99b9ff);C.keyLamp.intensity=[.76,.64,floor>=4?.16:.45][day]??.76
   C.fillEdge.intensity=day===2?.12:.28
   if(floor>=13){
    C.env.intensity*=.84;C.keyLamp.intensity*=.84;C.fillEdge.intensity*=.84
    if(day===1){C.env.color.setHex(0xffe1b9);C.env.groundColor.setHex(0xa18483)}
   }
   C.cafeLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,result.referenceKey?8:span);C.yardLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,span)
   C.snackView?.(camera,target,span);C.nav?.detail(span<12&&!result.lite);C.refresh(camera,span)
   trees.view(target.x,target.z,span);section?.sync(result)
   if(floor>7){
    const B=cin11.deck
    B.cafeLight?.([0,.6,1][day],day>0?1:0,span);B.yardLight?.([0,.6,1][day],day>0?1:0,span)
    B.refresh(camera,span);B.guestView?.(camera,span,clock)
    project11(B,camera,target,clock,true,true)
   }
   shared.light.value=state.light
   if(result.lite)C.peopleLimit=0
   lastView=[day,result.high,result.lid].join();waiting=false
  }
  C.nav?.cull?.(camera);C.staffView?.(camera,span,clock)
  if(C.photoExterior){
   stopReels12(C)
   const B=cin11.deck;B.cafeLight?.([0,.6,1][day],day>0?1:0,14);B.yardLight?.([0,.6,1][day],day>0?1:0,14)
   B.refresh(camera,14);B.guestView?.(camera,14,clock);project11(B,camera,target,clock,paused,true)
  }else {cin11.stopDeck();C.guestView?.(camera,span,clock);project11(C,camera,target,clock,paused,true)}
  R.info.reset();R.setRenderTarget(rt);R.clear()
  if(result.referenceKey)W.background=linear11(['#C8D7E5','#eec29d','#142644'][day])
  envCache.paint(camera,refresh,C.photoExterior);W.background=null;base={...R.info.render}
  R.info.reset();R.setRenderTarget(null);R.clear();shared.mpp.value=span/rt.height;R.render(post,screen)
  return {base,moving:{...R.info.render}}
 }
 function dispose(){
  if(disposed)return;disposed=true
  if(first)window.Show18.detach()
  for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.removeEventListener(signal,tap)
  result.suspend();section?.free();envCache.dispose();C.free?.();rig.removeFromParent();C.scene.removeFromParent();R.shadowMap.enabled=wasShadow;R.renderLists.dispose();cin11.menu(null)
 }
 return result
}
