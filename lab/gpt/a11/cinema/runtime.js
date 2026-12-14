const cin11=window.CINEMA={
 plan:PLAN,makePerson,street:null,
 displays:[],
 display(number,pose){
  const brand=({2:'HALVIQUE',5:'ORLAVIN',11:'VALDREN'})[number]
  if(brand&&cinemaAssets[brand+'_캠페인포스터_모델.jpg'])this.displays.push({number,brand,pose})
 },
 home(k){
  const h={'1F':3,'2F':6,'3F':12,'4F':17}[k]||1
  return [300,h,-(k==='1F'?3:15),.14,k==='1F'?1.16:1.34,Math.max(k==='1F'?83:66,56*innerHeight/innerWidth)]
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
  let roof=cin11.deck=kit11('roof')
  buildRoof(roof);buildService(roof)
  await pack11(roof,['roof'],true)
  S.add(roof.scene)
 },
 async gate(scene){
  const C=kit11('gate');buildService(C);await pack11(C,['gate'])
  C.scene.position.y=5;scene.add(C.scene);C.serviceNight(day>0);return C
 },
 outside(){
  const C=cin11.street
  if(!C)return
  C.entryNight(state.light);C.refresh(cam,size);cin11.deck.refresh(cam,size)
 },
 menu(k,cin){
  const bar=$('film-strip')
  bar.hidden=k!=='1F'
  document.body.classList.toggle('cinema11',!!k)
  if(k==='1F'){
   const flip=$('film-flip'),lid=$('film-lid')
   flip.onclick=()=>cin.toggle();lid.onclick=()=>cin.toggleLid()
   $('film-focus').onclick=()=>cin.focus()
   flip.textContent=cin.high?'탭 → 4D관':'탭 → 3·4관';lid.textContent=cin.lid?'천장 걷기':'천장 보기'
  }
 }
}
window.makePerson=makePerson
function createCinema(level){
 const C=kit11(level==='4F'?'roof':level),W=new T.Scene()
 let p=null,z=0,clock=0,base={},waiting=true,disposed=false,focusIndex=-1,lastView='',camera=cam
 let original=cin11.home(level)
 const first=level==='1F',quality={level,pass:false,errors:[]},fixed=new URLSearchParams(location.search),high=fixed.get('deck')!=='low'
 const result={level,depth:0,capacity:0,free:0,quality,init,dispose,render,pose,resize,high,lid:fixed.get('lid')==='1',shot(p){pose(p);return render(b5Time)},C,world:W,home,
  toggle(){result.high=!result.high;sync()},
  toggleLid(){result.lid=!result.lid;sync()},
  focus(){
   const list=[
    ['광장',300,1.6,9.53,.08,.65,12,0],
    ['매표소',301.67,1.57,8.65,-.384,.489,8.12,0],
    ['시네마 거리',312,1.5,-3,.84,.72,14,0],
    ['1관',293,5.8,-6.7,1.57,.457,19.25,0],
    ['2관',291.3,2.48,-32,1.57,.67,16.5,0],
    ['3관',292,9.1,-32,1.53,.65,15,1],
    ['4관',315,10,-7,.22,.85,22.5,1],
    ['정문',300,2.95,31,.08,.316,14.1,0],
    ['전체',...cin11.home(level),1]
   ]
   let q=list[focusIndex=(focusIndex+1)%list.length]
   result.lid=false;result.high=!!q[7];sync();$('film-focus').textContent=list[(focusIndex+1)%list.length][0]+'  ›'
   armed=false;stop();setPose(q.slice(1,7))
  },
  get time(){return clock},get camera(){return camera},get actors(){return C.nav?.actors||[]},get doors(){return C.doors},
  seek(t){if(!C.nav)return;let rem=t-clock;if(rem<-.001)throw Error('rewind needs a fresh 1F')
   while(rem>.00001){const dt=Math.min(rem,1/30);advance(dt);rem-=dt}waiting=true;dirty=true},
  suspend(){for(let s of C.screens){s.video?.pause();s.glow.intensity=0;s.cone.visible=false}}
 }
 function sync(){
  for(let [name,grp] of Object.entries(C.groups)){
   let lid=name.endsWith('Lid'),key=name.replace(/Lid$/,'')
   grp.visible=(first?['main','entry',result.high?'high':'low'].includes(key):key===(level==='4F'?'roof':'outline'))&&(!lid||result.lid)
  }
  cin11.menu(level,result);dirty=true;waiting=true
 }
 function home(){setPose(cin11.home(level))}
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
  W.add(C.scene)
  let fill=new T.HemisphereLight(0xfff4e2,0xc3cddc,.68),sun=new T.DirectionalLight(0xfff0d4,.76),rim=new T.DirectionalLight(0xc9d6ef,.28)
  sun.position.set(4.4,8,3.8);rim.position.set(-5,3,-4);W.add(fill,sun,rim)
  C.env=fill;C.keyLamp=sun;C.fillEdge=rim
  if(first){
   await document.fonts.load('650 24px Pretendard','매표')
   buildEntry(C);passages(C);await boot.frame()
   buildHalls(C);await boot.frame()
   buildStreet(C);await boot.frame()
   buildService(C);C.nav=buildNav(C)
   C.layer('main')
   C.nav.update(0,0)
   await pack11(C,['main','mainLid','entry','entryLid','low','lowLid','high','highLid'])
   for(const [key,expect] of Object.entries({kiosks:8,ticketWindows:2,planters:5,stoneBenches:2,greenSofas:3,wineSofas:3,marbleTables:3})){
    if(C.stats[key]!==expect)quality.errors.push(key+' '+C.stats[key])
   }
   for(let id=1;id<=4;id++){
    if(C.seats.filter(q=>q[0]===id).length!==[0,123,57,55,96][id]||C.wheelchairSeats.filter(q=>q[0]===id).length!==2)quality.errors.push('좌석 '+id)
   }
   if(C.nav.actors.length!==10||C.screens.length!==4)quality.errors.push('인원·화면')
   for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(signal,tap)
  }else if(level==='4F'){
   buildRoof(C);buildService(C);await pack11(C,['roof'])
  }else{outline11(C,level);await pack11(C,['outline'])}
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
   if(d.id==='D12'||d.kind==='staff'||d.h>=6||d.h<-.5)continue
   let hit=C.nav?.actors.some(a=>Math.hypot(a.x-d.x,a.y-d.y)<1.5)
   let val=hit?Math.min(1,d.open+dt/.38):Math.max(0,d.open-dt/.46)
   if(val!==d.open)d.setOpen(val)
  }
  for(let f of C.hooks)f(dt,clock)
 }
 function render(t){
  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t
  if(first)advance(paused?0:dt)
  const span=p[5]
  if(waiting||lastView!==[day,result.high,result.lid].join()){
   updateCamera()
   // An orthographic section: when zoomed in, discard architecture between
   // the selected room and the viewer, leaving details at the focal plane.
   camera=cam.clone()
   if(first&&span<31){
    let reach=Math.max(2.05,span*(.63+.33*Math.sin(p[4])))
    if(p[2]>27||p[2]<-24&&p[1]>6)reach=Math.max(reach,span*.9)
    if(result.high&&p[1]>7&&p[0]>=310&&p[2]>-19.5&&p[2]<4.5)reach=Math.max(reach,9.5)
    camera.near=Math.max(.1,arm-reach);camera.far=camera.near+789.9
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   C.entryNight?.(state.light);C.streetNight?.(day>0);C.serviceNight?.(day>0)
   C.env.intensity=day===2?.52:.69
   C.keyLamp.intensity=[.76,.63,.45][day]??.76
   C.fillEdge.intensity=day===2?.175:.28
   C.nav?.detail(span<12);C.refresh(camera,span)
   lastView=[day,result.high,result.lid].join();waiting=false
  }
  if(first){C.nav.cull?.(camera);project11(C,camera,target,clock,paused,true)}
  R.info.reset();R.setRenderTarget(rt);R.clear();R.render(W,camera);base={...R.info.render}
  R.info.reset();R.setRenderTarget(null);R.clear();shared.mpp.value=span/rt.height;R.render(post,screen)
  return {base,moving:{...R.info.render}}
 }
 function dispose(){
  if(disposed)return;disposed=true
  for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.removeEventListener(signal,tap)
  result.suspend();C.free?.();W.clear();R.renderLists.dispose();cin11.menu(null)
 }
 return result
}
