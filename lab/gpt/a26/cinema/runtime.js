// R19.5 10. Join opaque straight walls and their matching caps *before* packing.
;(function(g){
 const ledger=g.ANS_JOINT195=g.ANS_JOINT195||{},abs=Math.abs,mm=x=>Math.round(x*10000)/10
 const fresh=()=>({walls:0,checked:0,before:0,after:0,maxGapMm:0,caps:0,records:[]})
 function pairs(walls,r,lower,layer){
  const P=[]
  r.walls+=walls.length
  for(let i=0;i<walls.length;i++){
   const a=walls[i]
   for(let j=i+1;j<walls.length;j++){
    const b=walls[j],x=b.x-a.x,y=b.y-a.y
    if(abs(x)+abs(y)>(a.L+b.L)*.72+1||abs(a.h-b.h)>.3||abs(a.u*b.u+a.v*b.v)>.003)continue
    const det=a.u*b.v-a.v*b.u,A=(x*b.v-y*b.u)/det,B=(x*a.v-y*a.u)/det
    const da=abs(A)-a.L/2,db=abs(B)-b.L/2
    if(da>b.w/2+.085||db>a.w/2+.085)continue
    let ea=da>=-b.w/2-.02,eb=db>=-a.w/2-.02
    if(!ea&&!eb)continue
    P.push({a,b,A,B,ea,eb,x:a.x+A*a.u,y:a.y+A*a.v,da,db,rank:Math.max(0,da-b.w/2,db-a.w/2)})
   }
  }
  P.sort((a,b)=>a.rank-b.rank)
  // At a staggered three-wall return the common crosspiece must span
  // both vertical cuts. Give it priority over the single-ended members.
  if(!lower)for(let {a,b,A,B,ea,eb} of P)if(ea&&eb&&a.cap&&b.cap){
   let sa=Math.sign(A),sb=Math.sign(B)
   a[sa]=(a[sa]||0)+1;b[sb]=(b[sb]||0)+1
  }
  function measure(a,t){let s=Math.sign(t)||1;return abs(t)-a.node.scale[a.axis]/2-s*((a.node.position.x-a.x)*a.u+(-a.node.position.z-a.y)*a.v)}
  function join(a,t,delta){
   let n=a.node,s=Math.sign(t)||1
   n.scale[a.axis]+=delta;n.position.x+=s*delta*a.u/2;n.position.z-=s*delta*a.v/2
  }
  for(let {a,b,A,B,ea,eb,da,db,x,y} of P){
   let before=0,after=0,cap=0
   if(lower){
    // Below grade: these spans already have a separate miter pass.
    before=Math.max(0,da-b.w/2,db-a.w/2)
    if(before>.003) {
     // Recover the actual leading corner, including miter offsets. Only extend
     // the terminating wall in its own local direction, never the door object.
     const bridge=(m,t,reach)=>{
       if(abs(t)-m.L/2-reach<.003)return 0
       let sign=Math.sign(t),edge=abs(t)-reach,pts=[]
       for(let [p,w] of lower){
        for(let i=0;i<w.count;i++){
         if(w.getX(i)!==m.code)continue
         const xx=p.getX(i)-m.x,yy=p.getZ(i)-m.y
         if(abs(abs(xx*m.v-yy*m.u)-m.w/2)>.0025)continue
         const d=(xx*m.u+yy*m.v)*sign
         if(d<m.L/2-.004||d>edge+2*reach+.012)continue
         pts.push([p,i,d])
        }
       }
       const read=()=>Math.max(0,edge-Math.max(m.L/2,...pts.map(([p,i])=>((p.getX(i)-m.x)*m.u+(p.getZ(i)-m.y)*m.v)*sign)))
       if(read()>.003){
        for(let [p,i,d] of pts){
         const delta=(edge-d+.0004)*sign
         if(abs(delta)>.09)continue
         p.setX(i,p.getX(i)+delta*m.u);p.setZ(i,p.getZ(i)+delta*m.v)
         p.needsUpdate=true
        }
       }
       return read()
     }
     after=Math.max(bridge(a,A,b.w/2),bridge(b,B,a.w/2))
    }else after=before
   }else{
    const prevA=ea&&a.used.has(Math.sign(A)),prevB=eb&&b.used.has(Math.sign(B))
    const nA=a[Math.sign(A)]||0,nB=b[Math.sign(B)]||0
    if((prevA||prevB)&&!(ea&&eb&&a.cap&&b.cap&&nA!==nB&&!(prevA&&prevB)&&((prevA&&nA>nB)||(prevB&&nB>nA))))continue
    if(ea)a.used.add(Math.sign(A))
    if(eb)b.used.add(Math.sign(B))
    const lead=ea&&eb&&(nA!==nB?nA>nB:da-db<-.004||abs(da-db)<=.004&&a.L>=b.L)
    for(let [m,n] of [[a,b],[a.cap,b.cap]]){
     if(!m||!n)continue
     const wa=n.w/2,wb=m.w/2,fa=lead?wa:-wa,fb=ea&&eb&&!lead?wb:-wb
     const gap=()=>Math.max(0,measure(m,A)+fa,measure(n,B)+fb)
     before=Math.max(before,gap())
     if(ea)join(m,A,Math.max(prevA?0:-Infinity,measure(m,A)+fa+.0003))
     if(eb)join(n,B,Math.max(prevB?0:-Infinity,measure(n,B)+fb+.0003))
     after=Math.max(after,gap())
     if(m!==a){r.caps++;cap=1}
    }
   }
   r.checked++
   if(before>.0100001)r.before++
   if(after>.0100001)r.after++
   r.maxGapMm=Math.max(r.maxGapMm,mm(after))
   r.records.push([layer,+x.toFixed(3),+y.toFixed(3),ea&&eb?'L':'T',mm(before),mm(after),cap])
  }
 }
 g.surveyLower195=(key,raw,scene)=>{
  let r=ledger[key]=fresh(),geo=[]
  scene.traverse(o=>{
   let p=o.geometry?.attributes
   if(p?.fvw&&!o.userData.entries)geo.push([p.position,p.fvw])
  })
  pairs(raw.filter(q=>q.ya==null&&!q.partition18&&q.L>.025&&q.t>0).map(q=>({x:q.x,y:q.z,L:q.L,w:q.t,u:q.dx,v:q.dz,h:0,code:q.v})),r,geo,'dept')
 }
 g.surveyInside195=(C,key,layers,more=false)=>{
  let r=ledger[key]=more&&ledger[key]||fresh()
  for(let layer of layers){
   let walls=[],caps=new Map(),ox=C.scene.position.x,oz=C.scene.position.z
   for(let m of C.groups[layer]?.children||[]){
    let d=m.userData
    if(!d.wall18||!d.block||d.header195||d.live11||d.door195||m.material?.transparent||abs(m.rotation.x)+abs(m.rotation.z)>.001)continue
    let axis=m.scale.x>=m.scale.z?'x':'z',w=Math.min(m.scale.x,m.scale.z),L=m.scale[axis],H=m.scale.y
    if(w<.044||w>.46||L<.18||H>.15&&H<1.4)continue
    let t=m.rotation.y-(axis==='z'?Math.PI/2:0),x=m.position.x,y=-m.position.z,h=m.position.y-H/2
    let a={x,y,u:Math.cos(t),v:Math.sin(t),node:m,L,w,h,H,axis,used:new Set(),k:x.toFixed(3)+','+y.toFixed(3)}
    if(H>=1.4)walls.push(a)
    else{if(!caps.has(a.k))caps.set(a.k,[]);caps.get(a.k).push(a)}
   }
   for(let a of walls)a.cap=caps.get(a.k)?.find(b=>abs(a.h+a.H-b.h)<.03&&abs(a.L-b.L)<.03&&abs(a.w-b.w)<.03&&a.axis===b.axis)
   let start=r.records.length
   pairs(walls,r,false,layer)
   for(let i=start;i<r.records.length;i++){let o=r.records[i];o[1]=+(ox+o[1]).toFixed(3);o[2]=+(oz-o[2]).toFixed(3)}
  }
 }
})(globalThis)
const cin11=window.CINEMA={
 plan:PLAN,makePerson,street:null,project:project11,
 // The fitted 11-bay campaign and the door leaf share one moving surface in Case19.
 display(number,pose){},
 home(k){
  const f=parseInt(k),h=window.JYP_DATA.levels[f-1]
  if(f===15)return [300,h+.9,-47.4,.018,1.29,Math.max(30,76*innerHeight/innerWidth)]
  return [300,h+.95,-(f===1?4:15),.14,52*Math.PI/180,Math.max(f===1?97:88,88*innerHeight/innerWidth)]
 },
 async entrance(){
  const C=cin11.street=kit11('exterior')
  buildEntry(C,true)
  C.layer('entry')
  C.scene.position.y=.3
  globalThis.surveyInside195(C,'OUT',['entry'])
  await pack11(C,['entry','entryLid'],true)
  S.add(C.scene)
  window.Showroom199?.exterior(C,D)
  let roof=cin11.deck=kit11('roof')
  buildRoof(roof,{exterior:true,floor:4});buildService(roof)
  globalThis.surveyInside195(roof,'OUT',['roof'],true)
  await pack11(roof,['roof','roofLid'],true)
  roof.scene.position.y=.3;terrace195A(roof);roof.scene.updateMatrixWorld(true)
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
  globalThis.surveyInside195(C,'B1gate',['gate'])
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
  window.Showroom199?.street(b5Time,size,day)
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
  window.Showroom199?.street(b5Time+dt,size,day)
  if(day===2)window.Show18.tick(null,b5Time+dt,true)
  
  if(size<160&&pitch>.58&&Math.abs(target.x-300)<75&&Math.abs(target.z+11)<95){
   let k=Math.floor(b5Time*(day?20:3))
   if(cin11.lastReel!==k){cin11.lastReel=k;dirty=true}
  }else if(cin11.deck)stopReels12(cin11.deck)
 },
 menu(k,cin){
  window.Showroom199?.menu(k)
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
 let wall25=null,at25=0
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
   :floor===15&&C.office26?[...C.office26.focus,['전체',...cin11.home(level),1]]
   :floor===16&&C.deck25?[
    ['전망 카페',272.2,69.12,-42.7,-.33,.91,8.7,1],
    ['주문 · 픽업',279.6,69.43,-43.6,-.43,.47,4.2,1],
    ['전망 바',330.1,69.36,-42.4,-.4,.51,5.8,1],
    ['바 라운지',321.4,69.15,-43.65,.56,.78,6.1,1],
    ['전망 레스토랑',298.2,69.4,-54,-.53,.62,7,1],
    ['오픈 주방',306.86,69.3,-52.37,-.63,.66,6.3,1],
    ['동측 EV 홀',312.30,69.3,-51.4,-.7,.76,6,1],
    ['직원 휴게',332.8,69.3,-50.1,.85,.79,5.7,1],
    ['전체',...cin11.home(level),1]
   ]:floor>7?[
    ...(floor===8?[
     ['하늘 마당',300,35.31,-47.3,.205,1.18,30,0],
     ['반원 계단',300,33.7,-51.65,-.42,1.06,12,0],
     ['관람석',294.15,35.65,-36,3.11,.54,13,0],
     ['소파',300,35.62,-58.12,2.87,.29,8,0]
    ]:[]),
    ...(floor>=13&&floor<=17?['a','b','c'].map((l,i)=>['실내 '+(i+1),300,window.JYP_DATA.levels[floor-1]+1.5,-40,0,.55,11,0,floor+l]):[]),
    ['서쪽',274,window.JYP_DATA.levels[floor-1]+1,-14,-.16,.97,21,0],
    ['동쪽',326,window.JYP_DATA.levels[floor-1]+1,-13,.13,.88,21,0],
    ['화장실',floor===11?267.27:floor===12?276.82:floor===17?329:272.1,window.JYP_DATA.levels[floor-1]+1,floor===11?-15.9:floor===12?-20.22:-50.3,.01,1.47,floor===12?7:12,0],
    ['전체',...cin11.home(level),0]]
   :floor>=4?[
    ['카페',300,window.JYP_DATA.levels[floor-1]+1.5,-31,2.63,.37,8,0],
    ...(floor===4?[['정원',300,20,-7,.33,.61,38,0],['야외 스크린',300,23,8,3.32,.39,24,0]]:[]),
    ...(floor===4?[['관람석',299,19,-12,3.1,.3,22,0,'s2']]:[]),
    ['테라스',300,window.JYP_DATA.levels[floor-1]+1.6,-20,2.95,.49,18,0],['전체',...cin11.home(level),0]]
   :[['영화관',300,window.JYP_DATA.levels[floor-1]+1,-15,.25,1.25,62,1],['전체',...cin11.home(level),1]]
   let q=list[focusIndex=(focusIndex+1)%list.length]
   result.next=list[(focusIndex+1)%list.length][0]+' ›';result.lid=false;result.high=!!q[7];result.inside=q[0]!=='전체';sync()
   armed=false;stop();setPose(q.slice(1,7));if(q[8])result.reference(q[8])
  },
  get staff21(){return C.staff21||[]},get time(){return clock},get camera(){return camera},get actors(){return C.nav?.actors||[]},get doors(){return C.doors},
  seek(t){if(!C.nav)return;let rem=t-clock;if(rem<-.001)throw Error('rewind needs a fresh 1F')
   while(rem>.00001){const dt=Math.min(rem,1/30);advance(dt);rem-=dt}waiting=true;dirty=true},
  suspend(){stopReels12(C);cin11.stopDeck()}
 }
 function sync(){
  if(first&&!result.inside&&!result.lid){result.high=false;result.mezzanine=false}
  const want=floor<4?['slice','main','entry',result.high?'high':'low']:['slice','roof']
  for(let [name,grp] of Object.entries(C.groups)){
   let lid=name.endsWith('Lid'),key=name.replace(/Lid$/,'')
   grp.visible=name==='court13'?result.inside||result.lid:want.includes(key)&&(!lid||result.lid)
  }
  section?.sync(result);C.lite=result.lite
  cin11.menu(level,result);dirty=true;waiting=true
 }
 function home(){result.high=floor>1;result.mezzanine=false;result.setInside(false);setPose(cin11.home(level))}
 function pose(a){p=a.slice();waiting=true}
 function resize(){waiting=true;boot.stats.bake={width:rt.width,height:rt.height,scale:clarity.scale}}
 function tap(e){
  if(e.wc193){result.press=null;return}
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
  if(first&&C.service?.h4Landing1912){
   if(result.high){
    if(inside(11.7,53.95,56.05,14.05,15.35)){C.toggleHallAccess1912('H4S');dirty=true;return}
   }
   if(inside(result.high?11.77:1.02,54.05,56.95,9.14,11.69)){C.rideH41912();dirty=true;return}
  }
  if(inside(result.high?8:1,22.5,40,42,58)||inside(result.high?8:1,50,60,13,37.5))result.toggle()
 }
 async function init(){
  const step06=first?Detail26.turn1:boot.frame
  let begin=performance.now()
  W.add(C.scene,rig);R.shadowMap.enabled=false
  let fill=new T.HemisphereLight(0xfff4e2,0xc3cddc,.68),sun=new T.DirectionalLight(0xfff0d4,.76),rim=new T.DirectionalLight(0xc9d6ef,.28)
  sun.position.set(4.4,8,3.8);rim.position.set(-5,3,-4);rig.add(fill,sun,rim)
  C.env=fill;C.keyLamp=sun;C.fillEdge=rim
  await document.fonts.load('650 24px Pretendard','매표')
  if(floor<4){
   C.ground199=first
   buildEntry(C);if(first)cinema199(C);else passages(C);await step06()
   buildHalls(C);await step06()
   if(!first)buildStreet(C);await step06()
   buildService(C)
   if(first){
    // Retain the measured lobby clearance grid for the structure audit.
    C.nav=buildNav(C);auditCine199(C)
   }
   for(let id=1;id<=4;id++){
    if(C.seats.filter(q=>q[0]===id).length!==[0,119,57,56,96][id]||C.wheelchairSeats.filter(q=>q[0]===id).length!==2)quality.errors.push('좌석 '+id)
   }
   if(C.screens.filter(v=>v.id>0).length!==4)quality.errors.push('관 화면')
   if(first)for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(signal,tap)
  }else if(floor<=7){
   buildRoof(C,{floor});buildService(C)
  }
  await step06()
  section12(C,level)
  if(floor===15&&C.office26)await C.office26.ready
  if(C.readyUpper20){await C.readyUpper20;quality.errors.push(...C.upper20Report.failures)}
  if(C.retailReady20){await C.retailReady20;quality.errors.push(...C.section12.schedule20.failures)}
  if(first){
   const landing=C.service.h4Landing1912,car=C.liftCars12[landing.id]
   car.rear1912=landing;car.bays[landing.h]={open:0}
  }
  section=sectionWorld12(C,floor)
  globalThis.surveyInside195(C,level,['slice','main','entry','low','high','roof'])
  await pack11(C,['sign199','slice','sliceLid','court13','main','mainLid','entry','entryLid','low','lowLid','high','highLid','roof','roofLid'])
  if(floor===7)cin11.deck?.sky195?.lowerOnly(C)
  section.init()
  C.bindWC193?.(R.domElement,()=>camera,()=>{if(paused)dirty=true})
  C.fashion19?.init()
  quality.cameraWalls=section.stats
  quality.structure={level,clip:section.height,world:W===S,doors:C.doors.length,facade:building.root.parent===W,rooms:C.groups.slice?.children.length}
  if(!quality.structure.facade||!C.groups.slice)quality.errors.push('건물 단면')
  const ref=fixed.get('ref')||''
  if(floor===15&&C.office26?.hasView(ref)||floor>=4&&floor<=7&&/^([abcd4567g]|s[1-3])$/.test(ref)||floor>=13&&floor<=17&&/^(1[3-7])[abc]$/.test(ref)&&parseInt(ref)===floor)result.reference(ref)
  sync();resize();updateCamera()
  boot.stats.basementPreview=performance.now()
  C.fashion19?.update(p,cam);C.upper19View?.(cam,p[5]);C.refresh(cam,p[5]);await boot.frame()
  quality.stats=C.stats;quality.pass=!quality.errors.length;quality.ms=performance.now()-begin
  boot.stats.basementFull=performance.now()
  result.doorHandles=C.doors
  if(first&&debugMode&&fixed.get('time'))result.seek(Math.max(0,Math.min(360,Number(fixed.get('time'))||0)))
 }
 function advance(dt){
  clock+=dt
  C.nav?.update(dt,clock)
  for(let d of C.doors){
   if(d.privateWC||d.id==='D12'||d.kind==='staff'||d.kind==='fire'||d.h>=6||d.h<-.5)continue
   let hit=C.nav?.actors.some(a=>Math.hypot(a.x-d.x,a.y-d.y)<1.5)
   let val=hit?Math.min(1,d.open+dt/.38):Math.max(0,d.open-dt/.46)
   if(val!==d.open)d.setOpen(val)
  }
  for(let f of C.hooks)f(dt,clock)
 }
 function render(t,settle=false,opening06=false){
  let dt=z?Math.min(.2,Math.max(0,t-z)):0;z=t
  C.tickWC193?.();advance(paused?0:dt)
  if(floor===16&&C.deck25){
   // The controls cap physics dt at .17 s. Service schedules use elapsed active
   // seconds, including the remainder of a slow phone frame. No jumps on resume.
   const now=performance.now(), elapsed=wall25===null?0:(now-wall25)*.001
   if(!paused&&dt>0&&!document.hidden)at25+=elapsed>0&&elapsed<1.6?elapsed:dt
   wall25=paused?null:now
   C.deck25.clock25(time12(at25),t)
  }
  C.lifts18?.tick(t,result.inside||result.lid)
  const span=p[5]
  const changedWalls=section?.update(p[3],span,settle)
  if(first){
   const W=section?.wallState,angle=Math.abs(p[4]),cut=!result.inside&&!result.lid
   const sync199=angle<Math.PI*50/180&&!globalThis.ANSsign197?.low&&!(cut&&(W?.isFar||angle>=Math.PI*42/180&&W?.front?.length))
   const roof=sync199&&(result.lid||(angle<.265&&result.inside&&p[1]<3.5&&p[5]<18))
   for(let key of ['sign199','sliceLid','lowLid','mainLid']){
    const layer=C.groups[key],on=key==='sign199'?sync199:roof
    if(layer&&layer.visible!==on){layer.visible=on;waiting=true}
   }
   C.slide199?.(t)
  }
  if(first){
   const eye=result.inside&&p[4]<.53&&span<18
   // The north and south auditoria have opaque backs. B13/B14 cannot be
   // seen with the camera inside either hall, or through the service rooms.
   const inCore=eye&&p[0]>=281&&p[0]<319&&p[2]>=-29&&p[2]<=14
   const cellOcclusion199=inCore&&p[5]<15&&Math.abs(Math.sin(p[3]))<.51
   C.block199=cellOcclusion199
   const showroom=C.showroom199
   if(showroom){
    const dist=Math.hypot(p[0]-300,p[2]+53.6)
    showroom.root.visible=!inCore
    if(!inCore)showroom.frame(t,dist>14?Math.max(span,dist*1.45):span,day,result.inside||result.lid,p[4],result.lid,p)
   }
  }
  if(first)window.Show18.tick(C.scene,t,day===2,result.inside||result.lid?null:section.info().scale)
  const theatreDark=result.referenceKey==='b'||day===2&&/^(s[123]|g)$/.test(result.referenceKey)
  let refresh=changedWalls||waiting||lastView!==[day,result.high,result.lid].join()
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
   C.cineLight199?.(day)
   C.entryNight?.(state.light);C.streetNight?.(day>0);C.serviceNight?.(day>0)
   // 매장등은 일몰 후에도 켜 둔다. 영화관 상영 장면의 낮은 조도는 유지한다.
   const darkHall=theatreDark
   const gain=floor>=13?.84:1
   C.env.color.setHex(darkHall?0x657899:[0xfff4e2,0xffead2,0xffefdf][day])
   C.env.groundColor.setHex(darkHall?0x454258:[0xc3cddc,0xb7b3ba,0xa5b7cf][day])
   C.env.intensity=gain*(darkHall?.08:[.655,.675,.598][day])
   C.keyLamp.color.set([0xfff0d4,0xffc485,darkHall?0x99b9ff:0xffdec1][day])
   C.keyLamp.intensity=gain*[.76,.615,darkHall?(floor>=4?.16:.45):.407][day]
   C.fillEdge.intensity=gain*(day===2?(darkHall?.12:.218):.28)
   C.cafeLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,result.referenceKey?8:span,camera);C.yardLight?.([0,.6,1][day],time12(clock)>=1020&&time12(clock)<1320?1:0,span)
   if(C.edge25)C.edge25.visible=!result.lid&&!camera.isPerspectiveCamera
   C.snackView?.(camera,target,span);C.nav?.detail(span<12&&!result.lite);C.fashion19?.update(p,camera);C.upper19View?.(camera,span);C.pop195?.update(p);C.refresh(floor===15&&C.office26?C.office26.limit(camera,result):camera,span);if(floor===15&&C.office26)C.office26.view(camera,span,day,p,result);if(floor===16&&C.deck25){
    C.deck25.view(camera,span,day,p,result.lid)
    const crew=C.crew26??=C.scene.getObjectByName('16F · 운영');if(crew)crew.visible=false
   }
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
  if(result.referenceKey)W.background=linear11(['#C8D7E5','#eec29d','#142644'][day])
  refresh=globalThis.ANSsign197.apply(C.scene,p[4],section?.wallState,!result.inside&&!result.lid,settle)||refresh
  // The loader owns the renderer until present06. The outdoor pass stays
  // in the existing colour+depth target. Do not present a partial frame.
  if(first&&opening06&&refresh&&!C.photoExterior&&camera.isOrthographicCamera){
   const view=camera,mode=day,w=rt.width,h=rt.height
   return Detail26.startView1(R,boot,()=>{
    R.info.reset();R.setRenderTarget(rt);R.clear()
    envCache.paint(view,true,false,1)
   },()=>{
    // Rotation, resize and day/night switches invalidate both layers.
    if(waiting||view!==camera||mode!==day||w!==rt.width||h!==rt.height){
     waiting=true;return render(t,settle)
    }
    return present06(span,refresh,theatreDark,2)
   })
  }
  return present06(span,refresh,theatreDark,0)
 }
 function present06(span,refresh,theatreDark,phase06){
  R.info.reset();R.setRenderTarget(rt);R.clear()
  envCache.paint(camera,refresh,C.photoExterior,phase06)
  if(floor!==15&&!result.referenceKey&&!C.deck25?.reservePeople)globalThis.Life20?.paint(level,R,camera,C);W.background=null;base={...R.info.render}
  R.info.reset();R.setRenderTarget(null);R.clear();shared.mpp.value=span/rt.height
  const shop=shared.shopBand?.value
  if(shop&&day&&!C.photoExterior&&!theatreDark){
   shared.shopRay.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
   shop.set(C.section12.height,C.section12.cut-C.section12.height+.25)
   try{R.render(post,screen)}finally{shop.y=0}
  }else R.render(post,screen)
  return {base,moving:{...R.info.render}}
 }
 function dispose(){
  if(disposed)return;disposed=true
  C.unbindWC193?.();C.pop195?.dispose()
  if(first)window.Show18.detach()
  for(let signal of ['pointerdown','pointermove','pointerup','pointercancel'])el.removeEventListener(signal,tap)
  result.suspend();section?.free();C.deck25?.dispose();envCache.dispose();C.fashion19?.dispose();C.upper19Free?.();C.free?.();rig.removeFromParent();C.scene.removeFromParent();R.shadowMap.enabled=wasShadow;R.renderLists.dispose();cin11.menu(null)
 }
 return result
}
