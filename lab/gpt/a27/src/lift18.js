// R18. One world-space survey and one clock for all cuts, including the
// cached basement backgrounds. Codes 0..4 are B5..B1, 5..21 are 1F..17F.
// A landing exists only where the floor schedule actually has a door.
function lifts18(T,level,scene,opt={}){
 const {min,max,abs,PI,cos,sin,atan2,hypot}=Math
 const {index,levels,heights,shafts,flights}=lifts18.survey(level)
 const base=heights[index],low=index<5
 const root=new T.Group()
 root.name='EV · ESC '+level
 root.userData.live11=true
 if(!low)root.position.set(-260,base,-18)
 scene.add(root)
 const way1910=lifts18.way1910(T,root,level,levels)
 const objects=[],glass=[],cars={},records=[]
 const metal=0xb3afa5,bronze=0xb28e5e,champagne=0xdbc595,stone=0xe2dace,espresso=0x5f4530,graphite=0x423e3b,black=0x222426,light=0xffdd91,steel=0x959da2
 const box=(x,y,z,w,h,d,c,a=0,slope=0)=>{
  const row={x,y:y+h*.5,z,w,h,d,c,a,slope}
  ;(c===null?glass:objects).push(row);return row
 }
 // The old basement meshes are immutable survey batches. Cut the slab,
 // dummy car and door leaves in the decoded buffers before the first bake.
 if(index===4&&!opt.group&&opt.pit?.geometry){
  const pits=shafts.filter(q=>q.id.startsWith('EV-C')).map(q=>q.bay.map((n,j)=>n+(j<2?.132:-.132)))
  lifts18.cut(T,opt.pit.geometry,pits)
 }
 if(low&&opt.group){
  lifts18.step193(T,level,opt.group)
  lifts18.openBasement(T,opt.group,opt.pit,shafts,flights)
 }
 function elevator(s,i){
  const {id,bay,stops,faces,cn}=s,[l,t,r,b]=bay,X=(l+r)/2,Z=(t+b)/2
  const width=r-l,depth=b-t,cw=width-.58,cd=depth-.58
  const h41912=index===5&&id==='EV-C2'
  const cargo=/화물|비상/.test(id),staff=/직원/.test(id),lining=cargo?steel:staff?0xd7d9da:stone
  const freight25=index===20&&/^[WE]2\.화물 EV/.test(id)
  const floor=cn?cn.floor:base,st=cn?cn.st:stops.map(k=>heights[k])
  const names=cn?cn.names:stops.map(k=>levels[k].replace('F',''))
  // R19.3. This isolated section has no enclosing floors underneath.
  // Retain the entire route in world coordinates, trim only the display mesh.
  const section193=index>=6&&!cn, sill193=-.22
  // 지하 층(12/25 눈검사): 통로를 맨 아래층까지 다 파면 땅 밑판을 뚫어 바닥에 초록 풀밭이 보였음 → 보이는 깊이는 1.5 m 까지, 어두운 바닥으로 막음
  const prev=section193?sill193:max(st[0]-1.42-base,low&&!opt.deep?-1.5:-1e9),top=floor-base+(freight25?3.6:2.76)
  const saved=objects.length,rig=[],roof=[],slides=[],indicators=[]
  // Clip moving boxes at the same sill, including travelling door trims.
  // Visibility, time, requested stops and the ESC runs are independent.
  function place193(row,x,y,z,on){
   if(!section193||!on){move(row,x,y,z,on);return}
   const b=row.y+y-row.h*.5, height=max(0,min(row.h,b+row.h-sill193))
   move(row,x,y+(row.h-height)*.5,z,height>0)
   row.buf[row.idx+5]=height
  }
  function onCar(dx,y,dz,w,h,d,c,a=0){
   let row=box(X+dx,y-(h41912?.034:0),Z+dz,w,h,d,c,a)
   rig.push(row);return row
  }
  // Concrete liner below this cut joins the storey's original door wall.
  // The guide shoes travel in the 290 mm side gaps, clear of the car.
  const shaft=0x3e4248,head=floor-base
  box(X,prev-.12,Z,width,.12,depth,0x262b30)
  for(const k of [-1,1]){
   const rail=X+k*(width/2-.208)
   box(X+k*(width/2-.063),prev,Z,.124,head-prev,depth,shaft)
   box(X,prev,Z+k*(depth/2-.063),width-.24,head-prev,.124,0x474b50)
   // The 16F and 17F passenger landings open on the X axis.
   // Guide rails and shoes belong in the two lateral 290 mm voids.
   if((index===20||index===21)&&/^[AB]\.고객 EV [12]$/.test(id)){
    const zGuide=Z+k*(depth/2-.208)
    box(X,prev,zGuide,.14,top-prev,.051,steel)
    box(X,prev,zGuide-k*.032,.064,top-prev,.026,0xe2dbc8)
    for(let q=prev+.41;q<top-.22;q+=1.6)box(X,q,zGuide+k*.064,.23,.083,.101,metal)
    continue
   }
   box(rail,prev,Z,.051,top-prev,.14,steel)
   box(rail-k*.032,prev,Z,.026,top-prev,.064,0xe2dbc8)
   for(let q=prev+.41;q<top-.22;q+=1.6)box(rail+k*.064,q,Z,.101,.083,.23,metal)
   if(!section193)box(X+k*cw*.31,prev,Z,.196,.31,.206,0x6d6557)
   if(!section193)box(X+k*cw*.31,prev+.31,Z,.131,.12,.141,0xd99a43)
  }
  const car=cars[id]={id,bay,stops:st,faces,h:st[0],open:0,display:'',bays:{},speed:cargo?1.5:cn?1.75:2.35}
  if(freight25)car.landing16={headroom:3.6,cabin:2.30,clearance:3.9,north:true}
  car.capacity=id.includes('화물')?24:cn?(id.startsWith('EV-C')?17:15):staff?20:18
  car.busyAccess=/^[AB]\.비상용 EV/.test(id)?'staff-card':null
  car.permits=({busy=false,staffCard=false}={})=>!(busy&&car.busyAccess&&!staffCard)
  // Trays, resilient floor and recessed ceiling. The ceiling is visible
  // only from higher floors or in the uncut interior.
  onCar(0,-.151,0,cw,.145,cd,0x58585a)
  onCar(0,-.006,0,cw-.012,.032,cd-.012,cargo?metal:bronze)
  onCar(0,.026,0,cw-.19,.008,cd-.19,cargo?0x8b9295:0xe6dfd0)
  for(let k of [-1,1]){
   onCar(k*(cw/2-.174),.034,0,.016,.004,cd-.33,cargo?black:bronze)
   onCar(0,.034,k*(cd/2-.174),cw-.33,.004,.016,cargo?black:bronze)
  }
  const cap=(...a)=>{if(freight25)a[1]-=.031;roof.push(onCar(...a))}
  cap(0,2.381,0,cw,.068,cd,steel)
  cap(0,2.448,0,cw-.09,.07,.115,graphite)
  cap(.16,2.451,.34,.485,.016,.376,graphite)
  cap(0,2.365,0,cw-.24,.018,cd-.24,0xffe2b9)
  // Camera axis is the landing's outward normal. The same local convention
  // is used for both through doors and the perpendicular freight entrances.
  function side(nx,nz){
   const a=atan2(nx,nz),length=nx?cd:cw,dep=nx?cw:cd
   const face=(d)=>d.nx===nx&&d.nz===nz
   const frame=(u,v,y,w,d,H,c,ride=false)=>{
    const x=u*nz+nx*v,z=-u*nx+nz*v
    return ride?onCar(x,y,z,w,H,d,c,a):box(X+x,head+y,Z+z,w,H,d,c,a)
   }
   const door=faces.find(face),opening=door?.w||0
   const u0=door?max(-length/2+opening/2,min(length/2-opening/2,(door.x-X)*nz-(door.z-Z)*nx)):0
   const v0=dep*.5-.03
   function panel(start,end){
    if(end-start<.006)return
    const p=(start+end)/2,L=end-start,v=v0-.055
    frame(p,v0,.014,L,.054,2.361,lining,true)
    frame(p,v,.036,L,.043,.086,graphite,true)
    frame(p,v,2.267,L,.031,.046,champagne,true)
    if(L<.39)return
    frame(p,v,.14,L-.09,.018,2.095,cargo?0xa9afb1:staff?0xc6cdcf:0xb69a78,true)
    for(let k of [-1,1])frame(p+k*(L/2-.065),v-.022,.13,.026,.026,2.11,bronze,true)
    if(L<.73)return
    for(let k of [-1,1])frame(p+k*(L*.33),v-.06,.92,.04,.109,.048,steel,true)
    frame(p,v-.126,.91,L-.15,.044,.062,cargo?black:espresso,true)
    frame(p,v-.126,.972,L-.15,.045,.012,champagne,true)
   }
   // Cinema 1F was drawn without the upper floors' structural jambs.
   // Return the facing around the car, never across the moving leaves.
   if(cn&&(index===5||index===4&&id.startsWith('EV-C'))){
    const edge=(nx?width:depth)*.5-.065,span=nx?depth:width
    const a=door?(door.x-X)*nz-(door.z-Z)*nx:0,half=opening*.5+.066
    const front26=index===4?0xc4b59d:0x6b5c4d   // 영화관 승강기: 네 면 벽을 옆 돌판과 같은 색으로(전에는 진회색 콘크리트)
    // 모서리는 문 쪽·뒤쪽 벽이 끝까지 맡고, 옆 두 벽은 그 안쪽까지만. 전에는 두 벽이 모서리 12.6 cm를 같은 면에서 겹쳐 왼쪽은 점무늬로 깜빡이고 오른쪽은 진회색 띠로 보였음(12/25)
    const own26=nx?span-.004:span-.258
    if(!door){
     frame(0,edge,0,own26,.126,3.57,front26)
     // Bronze joints and honed stone on the three exposed cinema returns.
     // All parts remain within the 2.60 m bay, leaving the entire apron free.
     if(id.startsWith('EV-C')&&index<=5){
      const skin=edge+.07,w=(span-.116)/3
      for(const j of [-1,0,1]){
       frame(j*w,skin,.105,w-.009,.014,2.474,index===4?0xbeb09a:0x675849)
       frame(j*w,skin,2.610,w-.009,.014,.917,index===4?0xcaba9f:0x736252)
      }
      for(const j of [-1,1])frame(j*(span*.5-.042),skin,0,.031,.014,3.55,bronze)
      frame(0,skin,.081,span-.116,.014,.021,bronze)
      frame(0,skin,2.588,span-.116,.014,.013,champagne)
     }
    }
    else{
     for(const sign of [-1,1]){
      const clear=span*.5-sign*a-half
      if(clear>.005){
       const u=a+sign*(half+clear*.5)
       frame(u,edge,0,clear-.002,.126,3.57,front26)
       frame(u,edge+.068,.089,clear-.002,.009,.021,bronze)
       frame(u,edge+.068,2.592,clear-.002,.009,.021,bronze)
      }
     }
     frame(a,edge,2.282,opening+.132,.126,1.288,front26)
    }
   }
   // 2·3층에서 뚫린 로비로 내려다보이는 영화관 승강기 통로: 콘크리트 겉이 그대로 보여 진회색 덩어리였고, 승강장 돌벽과 1 mm 차이로 겹쳐 점무늬로 깨졌음(12/25).
   // 1층 승강기와 같은 돌판·금색 줄눈으로 로비 바닥(0 m)부터 4관 승강장 바닥(10.75 m)까지 한 겹 감쌈. 두 대가 맞붙은 면은 안 보여서 뺌.
   if(cn&&(index===6||index===7)&&id.startsWith('EV-C')&&!(nx&&(nx>0)===(id==='EV-C1'))){
    const span=(nx?depth:width)+(nx?.04:0),v=(nx?width:depth)*.5+.01,w=(span-.05)/3,skin26=(u,y,W,H,D,c)=>frame(u,v+D*.5-.01,y-floor,W,D,H,c)
    skin26(0,0,span,10.748,.02,bronze)
    for(const j of [-1,0,1])for(const [y,H] of [[.11,2.48],[2.61,2.6],[5.23,2.6],[7.85,2.88]])skin26(j*w,y,w-.012,H,.026,y<2?0x675849:0x736252)
   }
   if(!door){panel(-length/2,length/2);return}
   panel(-length/2,u0-opening/2);panel(u0+opening/2,length/2)
   frame(u0,v0,2.211,opening,.052,.162,bronze,true)
   const sideRoom=length/2-opening/2
   if(sideRoom>.181){
    const u=u0+(u0>0?-1:1)*(opening/2+.113)
    frame(u,v0-.071,.952,.157,.023,.58,graphite,true)
    for(let k=0;k<6;k++)frame(u,v0-.086,1.022+.076*k,.057,.016,.028,k===3?light:metal,true)
   }
   const distance=(door.x-X)*nx+(door.z-Z)*nz
   const center=(door.x-X)*nz-(door.z-Z)*nx
   const layers=cn?[v0-.018,distance-.076]:[v0-.018,distance-.032]
   for(let j=0;j<2;j++){
    const riding=j===0,mid=riding?u0:center
    // 16F freight doors retract into the long return of each mirrored bay.
    if(freight25){
     const dir=mid>0?-1:1,dw=opening/2
     for(let n=0;n<2;n++){
      const u=mid+dir*(.5-n)*dw,v=layers[j]-.035*n
      const leaf=frame(u,v,.028,dw-.004,.024,2.186,riding?metal:0x919DA0,riding)
      const trim=frame(u-dir*(dw/2-.022),v+(riding?-.014:.014),.044,.014,.007,2.148,bronze,riding)
      for(const row of [leaf,trim])slides.push({row,dx:dir*nz*dw*(n+1),dz:-dir*nx*dw*(n+1),riding})
     }
     continue
    }
    for(let k of [-1,1]){
     // Centre-opening, two telescoping panels per side on narrow bays.
     const split=length<opening*2+.02?2:1,dw=opening/(2*split)
     for(let n=0;n<split;n++){
      const u=mid+k*(n+.5)*dw,v=layers[j]-.027*n
      const leaf=frame(u,v,.028,dw-.004,.025,2.186,riding?metal:0x9d8465,riding)
      const trim=frame(u-k*(dw/2-.023),v+(riding?-.014:.014),.044,.015,.008,2.148,riding?bronze:champagne,riding)
      for(const row of [leaf,trim])slides.push({row,dx:k*nz*(dw*(split-n)+.006),dz:-k*nx*(dw*(split-n)+.006),riding})   // +6 mm: 다 열린 문짝 끝이 문틀 안쪽 면과 0.5 mm로 겹쳐 깜빡이던 것(12/25)
     }
    }
   }
   frame(center,distance-.118,h41912?-.026:.001,opening+.048,.34,.026,bronze)
   frame(center,distance,2.213,opening+.12,.206,.073,bronze)
   for(let k of [-1,1])frame(center+k*(opening/2+.033),distance,0,.063,.204,2.216,bronze)
   frame(center,distance+.057,2.286,opening,.12,.328,graphite)
   frame(center,distance+.137,2.303,.685,.049,.297,bronze)
   frame(center,distance+.164,2.310,.663,.017,.282,black)
   const vx=(u,d)=>X+nz*u+nx*(distance+d),vz=(u,d)=>Z-nx*u+nz*(distance+d)
   indicators.push(way1910.ev(id,vx(center,.175),head+2.451,vz(center,.175),nx,nz))
   if(!cargo&&!staff&&!cn&&!/ EV 2$/.test(id)||/비상/.test(id)&&(index===18||index===19)){
    // a24 E: 안내도가 승강장 벽 모서리 밖으로 삐져나오지 않게 — 판 끝이 벽 모서리에서 0.15 m 안쪽일 때만,
    // 안 되면 문 반대쪽, 그래도 안 되면 두지 않음(벽·매장 모서리와 겹침 0).
    // + 판 앞 0.12 m 선의 세 점(양끝·가운데)이 매장 구역(층 자료 zones) 안이면 안 됨 — 2층 W2처럼 매장 유리벽 끝과 겹치는 것 막음
    const fd=index>=5&&window.sectionFloors12?.[index-5],pip=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
    const inShop=s=>!!fd&&[-.3,0,.3].some(k=>{const X=vx(s+k,.25),Z=vz(s+k,.25);return fd.zones.some(q=>q[0]!=='wall'&&pip(X-260,18-Z,q[2][0]))})
    const half=(nx?depth:width)*.5,fits=s=>abs(s)+.25+.15<=half&&!inShop(s)
    let sign=center>0?-1:1,side=center-sign*(opening/2+.349)
    if(!fits(side)){sign=-sign;side=center-sign*(opening/2+.349)}
    if(fits(side)){
     frame(side,distance+.118,.844,.495,.034,1.096,bronze)
     way1910.directory(id,vx(side,.139),head+1.392,vz(side,.139),nx,nz)
    }
   }
   const button=center+(center>0?-1:1)*(opening/2+.126)*(freight25?-1:1)
   frame(button,distance+.122,.971,.114,.038,.356,graphite)
   for(let k of [0,1])frame(button,distance+.143,1.052+k*.121,.049,.02,.039,k?light:metal)
   car.bays[floor]={open:0}
  }
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])side(x,z)
  // Fixed timetable: preload cars on distinct stops. Following an elevator
  // from floor to floor never creates a duplicate at the selected landing.
  const dwell=4.8,route=st.map((_,i)=>i).concat(st.map((_,i)=>st.length-i-1).slice(1,-1))
  const seed=(s.seed??i)%st.length
  let duration=0,start=0
  const trips=route.map((j,k)=>{
   if(j===seed&&k<st.length)start=duration
   const from=st[j],to=st[route[(k+1)%route.length]],time=abs(from-to)/car.speed+1
   const phase=duration;duration+=dwell+time;return {phase,from,to,time}
  })
  let offset=start+1,request=null,lastTime=0
  let nightMode=0,nightStart=0
  if(index===20&&/고객 EV/.test(id))car.night25=(on,t)=>{
   const mode=on?(id==='A.고객 EV 1'?1:2):0
   if(mode===nightMode)return
   nightMode=mode;nightStart=t;request=null
   car.express16=mode===1;car.paused16=mode===2
   car.nightStops=mode===1?[0,base]:mode===2?[]:st
   if(!mode)offset=trips.find(q=>q.from===0).phase-t
  }
  car.call=(h,credentials)=>{
   if(nightMode)return nightMode===1&&(h===0||h===base)

   if(!car.permits(credentials))return false
   if(!st.includes(h))return false
   const depart=lastTime+car.open*.8,dist=abs(h-car.h)
   request={from:car.h,to:h,depart,end:depart+(dist?dist/car.speed+1:0),initial:car.open}
   return true
  }
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
  const doorEase=t=>ease(min(t-.14,dwell-.14-t)/.76)
  function travel(a,b,t,len){
   if(t<=0)return a
   if(t>=len)return b
   const u=t<1?t*t/2:t>len-1?len-1-(len-t)**2/2:t-.5
   return a+(b-a)*u/(len-1)
  }
  let direction=1
  function tick(time,inside){
   lastTime=time
   if(nightMode){
    const flight=base/car.speed+1,len=dwell+flight,u=((time-nightStart)%(2*len)+2*len)%(2*len),v=u%len
    const from=u<len?base:0,to=u<len?0:base
    direction=to===base?1:-1
    car.h=nightMode===1?travel(from,to,v-dwell,flight):0
    car.open=nightMode===1?doorEase(v):0
   }
   if(request&&time>=request.end+dwell){
    offset=trips.find(q=>q.from===request.to).phase-request.end;request=null
   }
   if(nightMode){ /* timetable above */ }else if(request){
    const {from,to,depart,end,initial}=request
    direction=Math.sign(to-from)||direction
    car.h=travel(from,to,time-depart,end-depart)
    car.open=time<depart?max(0,initial-(time-depart+initial*.8)/.8):doorEase(time-end)
   }else{
    const t=((time+offset)%duration+duration)%duration
     let n=trips.length-1
    while(n>0&&trips[n].phase>t)n--
    const trip=trips[n],u=t-trip.phase
    direction=Math.sign(trip.to-trip.from)||direction
    car.h=travel(trip.from,trip.to,u-dwell,trip.time)
    car.open=doorEase(u)
   }
   globalThis.Home38?.car(car,id,level,floor)
   const h=car.h-base,open=abs(car.h-floor)<.001?car.open:0
   if(car.bays[floor])car.bays[floor].open=open
   const landing=h41912&&car.rear1912,high=landing&&landing.shown()
   const topOpen=high&&abs(car.h-landing.h)<.001?car.open:0
   if(landing){landing.slide(topOpen);car.bays[landing.h].open=topOpen}
   car.roof=inside||car.h<floor-2.65
   car.visible=car.h<=(high?landing.h:floor)+.001&&(!section193||h+2.6>sill193)
   for(const obj of rig)place193(obj,0,h,0,car.visible)
   for(const obj of roof)place193(obj,0,h,0,car.roof&&car.visible)
   for(const {row,dx,dz,riding} of slides)place193(row,dx*(riding?open+topOpen:open),riding?h:0,dz*(riding?open+topOpen:open),!riding||car.visible)
   const at=st.reduce((j,x,k)=>abs(car.h-x)<abs(car.h-st[j])?k:j,0)
   car.display=names[at]
   for(const apply of indicators)apply(car.display,direction)
  }
  car.count=objects.length-saved;records.push(tick)
 }
 shafts.forEach(elevator)

 // Queue spots sit on the 3.95 m apron in front of the A/B bottleneck.
 // Nothing protrudes into the narrow hall or the path off the escalator.
 if(false){
 }
 const lanes=[]
 for(const well of flights){
  const {id,x,z,a,L,end}=well,down=index>(id==='ESC-S'?6:0),up=index<end
  const V=cos(a),U=sin(a),oldRise=down?base-heights[index-1]:.48
  function slab(u,v,y,w,d,h,c,pitch=0){
   return box(x+V*u+U*v,y,z-U*u+V*v,w,h,d,c,a,pitch)
  }
  const south=id==='ESC-S',start=south?.85:1.65,finish=L-(south?.85:.05)
  // The southern landing moves 1.65 m inside the old well. The original
  // 2.4 m flat area keeps EV-W1/E1 access independent on both sides.
  slab(L*.5,0,-oldRise-.361,L,3.998,.302,0x534f49)
  for(const k of [-1,1]){
   slab(L*.5,1.918*k,-oldRise-.13,L,.12,oldRise+.13,0xbfb4a2)
   slab((start+finish)/2,1.859*k,0,finish-start,.026,1.115,null)
  }
  // The landing is made of the storey's own floor. No overlay tile.
  for(let lane=0;lane<2;lane++){
   const v=(lane?-.867:.867)*(id==='ESC-W'?1:-1)
   for(const ascending of [true,false]){
    const dir=(south?-1:1)*(lane?1:-1)*(ascending?1:-1),u=dir>0?start:finish
    if(ascending?!up:!down){
     slab(u+dir*.029,v,0,.04,1.77,1.115,null)
     continue
    }
    const upper=ascending?1:-1,rise=ascending?heights[index+1]-base:oldRise
    const run=rise*Math.sqrt(3),flat=(finish-start-run)/2
    const approach=(lane===((index+(!ascending?1:0))%2?0:1))===ascending
    const step=(q,y,w,d,h,c,r=0,p=0)=>slab(u+dir*q,v+r,y,w,d,h,c,p)
    const limit=index===4||index===5?3.60:3.36
    const show=ascending?min(limit-.01,rise):rise
    // 줄 하나의 몸통(발판·디딤판·난간·손잡이·옆판)은 lifts18.lane 한 곳에서 만듦 — 영화관 에스컬도 같은 함수(광수 12/24 16:00 "통일").
    const {count,spacing,treads,run:roll}=lifts18.lane(step,{flat,show,upper,slope:dir*upper*PI/6,limit:ascending?limit:Infinity})
    // Entering faces the travel vector, exit faces away. The sticker
    // lies entirely on the uncut lobby landing on the safe side of the comb.
    way1910.landing(id+'.'+lane+(ascending?'.U':'.D'),approach,ascending,
     levels[index+upper],x+V*u+U*v,0,z-U*u+V*v,-dir*V,dir*U,.64,.35,low?.047:.032,index===4||index===5?3.60:3.36)
    lanes.push({id,lane,ascending,approach,dir,v,u,flat,show,treads})
    records.push(time=>roll(time,approach,(row,q,y,on,w)=>move(row,V*dir*q,y,-U*dir*q,on,w)))
   }
  }
 }
 // One solid and one glazing draw for the whole visible floor. Update only
 // the travelling pieces, keeping the shafts, sills and door frames fixed.
 const unit=new T.Object3D()
 // a24 D9: 단단한 상자는 기울기 없는 같은 방향끼리 묶어, 직교 카메라에서 카메라 쪽 3면만 그림(뒤 3면은 원래 안 보임).
 // 삼각형 12 → 6, 화면 같음. 방향이 드문 상자·기운 상자·유리는 그대로.
 const faceBox24=new T.BoxGeometry(),faceIdx24=[]
 for(let f=0;f<8;f++){const want=[f&1?1:-1,f&2?1:-1,f&4?1:-1],n=faceBox24.attributes.normal,ix=faceBox24.index,keep=[]
  for(let t=0;t<ix.count;t+=3){const i0=ix.getX(t),v=[n.getX(i0),n.getY(i0),n.getZ(i0)],k=v.findIndex(c=>abs(c)>.5)
   if(Math.sign(v[k])===want[k])keep.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2))}
  faceIdx24.push(new T.Uint16BufferAttribute(keep,1))}
 const fullIdx24=faceBox24.index,dir24=new T.Vector3(),m24=new T.Matrix3()
 function batchSolid24(rows){
  const by=new Map(),misc=[]
  for(const r of rows){const k=r.slope?null:Math.round(r.a*1e4);if(k===null){misc.push(r);continue}if(!by.has(k))by.set(k,[]);by.get(k).push(r)}
  const out=[]
  for(const [k,list] of by){if(list.length<48){misc.push(...list);continue}
   const g=faceBox24.clone(),mesh=batch(list,false,g),a=list[0].a,ax=[cos(a),0,-sin(a)],az=[sin(a),0,cos(a)]
   // 그리는 순간에만 줄인 순서표로 바꾸고 바로 되돌림(바깥 코드는 늘 원래 36칸을 봄; 위에서 곧장 보기 등 남이 drawRange를 줄였으면 안 건드림)
   const full=g.index
   mesh.onBeforeRender=(r,s,cam)=>{
    if(!cam.isOrthographicCamera||g.drawRange.start!==0||g.drawRange.count!==Infinity)return
    cam.getWorldDirection(dir24).negate().applyMatrix3(m24.setFromMatrix4(mesh.matrixWorld).invert())
    g.index=faceIdx24[(ax[0]*dir24.x+ax[2]*dir24.z>=0?1:0)|(dir24.y>=0?2:0)|(az[0]*dir24.x+az[2]*dir24.z>=0?4:0)]
   }
   mesh.onAfterRender=()=>{g.index=full}
   out.push(mesh)}
  const m=batch(misc,false);if(m)out.push(m)
  return out
 }
 function batch(rows,clear,geo24){
  if(!rows.length)return
  const mat=clear?new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:index<=5?.085:.255,color:index<=5?0xf4f3ee:0x97c7d2,side:T.DoubleSide}):
   new T.MeshLambertMaterial({emissive:0x080706})
  if(clear)mat.color.convertSRGBToLinear()
  const mesh=new T.InstancedMesh(geo24||new T.BoxGeometry(),mat,rows.length)
  mesh.userData.live11=mesh.userData.cabin18=true
  mesh.name=clear?'ESC · laminated glass':'EV · car and shaft / ESC · crossed flights'
  mesh.frustumCulled=false
  if(!clear)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  for(let [i,r] of rows.entries()){
   unit.position.set(r.x,r.y,r.z)
   unit.rotation.set(0,r.a,r.slope,'YXZ')
   unit.scale.set(r.w,r.h,r.d);unit.updateMatrix()
   mesh.setMatrixAt(i,unit.matrix)
   if(!clear)mesh.setColorAt(i,new T.Color(r.c).convertSRGBToLinear())
   r.idx=i*16;r.buf=mesh.instanceMatrix.array
  }
  return mesh
 }
 function move(r,x,y,z,on,w){
  const i=r.idx,b=r.buf
  if(w!==undefined){b[i]=w*cos(r.a);b[i+2]=-w*sin(r.a)}
  b[i+12]=r.x+x;b[i+13]=on?r.y+y:-480;b[i+14]=r.z+z
 }
 way1910.finish()
 const solids24=batchSolid24(objects)
 batch(glass,true)
 function tick(time,inside=false){
  for(const f of records)f(time,inside)
  for(const solid of solids24)solid.instanceMatrix.needsUpdate=true
 }
 tick(0)
 return {cars,lanes,root,tick,shafts,flights,way1910:way1910.stats}
}

// 에스컬레이터 한 줄. step(앞으로 q, 높이, 길이, 폭, 두께, 색(null=유리), 옆으로 r, 기울기) 로 상자를 놓음. 백화점 동·서와 영화관이 같이 씀.
// k = 옆으로 줄이는 비율(영화관 줄은 폭이 1.50 m라 0.8824), far = 반대쪽 끝 발판 길이(0이면 안 만듦: 백화점은 다른 층이 가림).
lifts18.lane=function(step,{flat,show,upper,slope,limit=Infinity,k=1,far=0}){
 const {min,max}=Math,metal=0xb3afa5,black=0x222426,steel=0x959da2,grip=0x64553f
 const length=show*Math.sqrt(3),pads=[[0,1,0,flat]]
 if(far)pads.push([flat+length+far,-1,upper*show,far])
 for(const [q0,s,y,len] of pads){
  const pad=(q,h,...a)=>step(q0+s*q,y+h,...a)
  pad(len/2,-.18,len,1.701*k,.198,steel)
  pad(len/2,.018,len-.06,1.111*k,.012,0x6b6d6b)
  for(let j=-5;j<=5;j++)pad(len/2,.03,len-.084,.01,.004,metal,j*.092*k)
  pad(len-.064,.034,.088,1.111*k,.004,0xe7bc5e)
 }
 // A continuous underside and folded skirts cover the actual full descent.
 step(flat+length/2,upper*show/2-.542,show*2,1.65*k,.391,0xbeb6a8,0,slope)
 for(const side of [-1,1]){
  const r=side*.64*k
  for(const [q0,s,y,len] of pads){
   const pad=(q,h,...a)=>step(q0+s*q,y+h,...a)
   pad(len/2,.016,len,.045,.941,null,r)
   pad(len/2,.957,len,.067,.051,grip,r)
   pad(len/2,.041,len,.158,.154,metal,side*.73*k)
   pad(.065,.179,.098,.088,.778,steel,r)
   pad(.055,.827,.104,.136,.14,black,r)
  }
  // Raised truss, glass and grip share a pitch, with independent minimum
  // lengths at the ceiling cut. The dropped run continues to the next slab.
  for(const [offset,d,h,c] of [[-.29,.141,.46,metal],[.148,.048,.77,null],[.962,.074,.055,grip]]){
   const q=min(show,limit-offset-h)
   step(flat+q*Math.sqrt(3)/2,upper*q/2+offset,2*q,d,h,c,r,slope)
  }
 }
 const count=Math.ceil(show/.189),spacing=length/count,treads=[]
 for(let j=0;j<=count;j++)treads.push([step(flat,-.25,spacing,1.15*k,.25,0x54585c),step(flat,0,.028,1.128*k,.005,0xd8b85d)])
 // away = 이쪽 끝에서 멀어지는 쪽으로 움직임. put(상자, 앞으로, 높이, 보임, 길이)
 function run(time,away,put){
  const phase=(time*.37/spacing)%1*(away?1:-1)
  for(let j=0;j<=count;j++){
   const m=j+(phase<0?phase:phase-1),left=max(0,m)*spacing,right=min(count,m+1)*spacing
   const delta=(left+right)*.5,y=upper*show*(upper>0?min(count,m+1):max(0,m))/count+.022
   const [tread,stripe]=treads[j],w=right-left
   put(tread,delta,y,w>.0001,w)
   put(stripe,delta-upper*(w/2-.017),y,w>.032)
  }
 }
 return {count,spacing,treads,run}
}
// 영화관처럼 승강기 묶음 밖에 있는 에스컬 줄. rows: 아래 끝 x·z(땅 -y), 올라가는 쪽 dx·dz, 아래 바닥 높이 h, 발판 flat·far, 오르는 높이 rise, 보이는 높이 show, up=올라가는 줄.
// 돌려주는 mesh = 움직이는 디딤판, 그 아이들 = 고정판·유리·바닥 화살표(초록 타는 곳, 빨간 진입금지).
lifts18.runs=function(T,level,rows,{k=1,low=true}={}){
 const {sin,cos,atan2,PI}=Math,sets=[[],[],[]],reels=[],root=new T.Mesh(),levels=lifts18.survey('1F').levels
 const way=lifts18.way1910(T,root,level,levels,true)
 for(const o of rows){
  const a=atan2(-o.dz,o.dx),V=cos(a),U=sin(a),show=o.show??o.rise
  let into=1
  const step=(q,y,w,d,h,c,r=0,p=0)=>{
   const row={x:o.x+V*q+U*r,y:o.h+y+h*.5,z:o.z-U*q+V*r,w,h,d,c,a,slope:p};sets[c===null?2:into].push(row);return row
  }
  const reel=lifts18.lane(step,{flat:o.flat,far:o.far||0,show,upper:1,slope:PI/6,limit:o.limit??Infinity,k})
  // 디딤판만 움직이는 묶음으로 옮김
  const live=new Set(reel.treads.flat());sets[1]=sets[1].filter(r=>!live.has(r));sets[0].push(...live)
  reels.push(time=>reel.run(time,o.up,(r,q,y,on,w)=>{r.mx=V*q;r.my=on?y:-480;r.mz=-U*q;r.mw=w}))
  const end=o.flat+show*Math.sqrt(3)+(o.far||0)
  way.landing(o.id+'.아래',o.up,true,null,o.x,o.h,o.z,-V,U,.64*k,.35,.032)
  if(o.far)way.landing(o.id+'.위',!o.up,false,null,o.x+V*end,o.h+show,o.z-U*end,V,-U,.64*k,.35,.032)
 }
 way.finish()
 const box=new T.BoxGeometry(),bp=box.attributes.position,bn=box.attributes.normal,o3=new T.Object3D(),v=new T.Vector3(),m=new T.Matrix3()
 function write(r,i,pos,nor){
  o3.position.set(r.x+(r.mx||0),r.y+(r.my||0),r.z+(r.mz||0));o3.rotation.set(0,r.a,r.slope,'YXZ');o3.scale.set(r.mw??r.w,r.h,r.d);o3.updateMatrix()
  for(let j=0;j<24;j++){v.fromBufferAttribute(bp,j).applyMatrix4(o3.matrix);v.toArray(pos,(i*24+j)*3)}
  if(nor){m.getNormalMatrix(o3.matrix);for(let j=0;j<24;j++)v.fromBufferAttribute(bn,j).applyMatrix3(m).normalize().toArray(nor,(i*24+j)*3)}
 }
 function bake(list){
  const n=list.length*24,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),ix=[],c=new T.Color()
  list.forEach((r,i)=>{
   write(r,i,pos,nor);c.set(r.c===null?0xffffff:r.c).convertSRGBToLinear()
   for(let j=0;j<24;j++)c.toArray(col,(i*24+j)*3)
   for(const q of box.index.array)ix.push(i*24+q)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix)
  return g
 }
 const paint=new T.MeshLambertMaterial({emissive:0x080706,vertexColors:true})
 const pane=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:low?.085:.255,color:low?0xf4f3ee:0x97c7d2,side:T.DoubleSide});pane.color.convertSRGBToLinear()
 root.geometry=bake(sets[0]);root.material=paint
 const pos=root.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage)
 const fixed=new T.Mesh(bake(sets[1]),paint),glass=new T.Mesh(bake(sets[2]),pane)
 fixed.name='ESC-20 · 고정판';glass.name='ESC-20 · 유리'
 fixed.geometry.computeBoundingSphere();root.geometry.boundingSphere=fixed.geometry.boundingSphere.clone()
 root.add(fixed,glass)
 root.traverse(q=>{q.userData.live11=q.userData.stair18=true})
 function tick(time){
  for(const f of reels)f(time)
  sets[0].forEach((r,i)=>write(r,i,pos.array));pos.needsUpdate=true
 }
 tick(0)
 return {mesh:root,tick,stats:way.stats}
}

lifts18.survey=function(level){
 const levels=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')]
 const heights=[-23.9,-19.4,-15.5,-11,-5,0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5]
 const index=levels.indexOf(level),k=index
 const shafts=[],flights=[]
 function shaft(id,bay,start,end,faces,seed=0,omit=[],cn=null){
  if(k<start||k>end)return
  const stops=levels.map((_,i)=>i).filter(i=>i>=start&&i<=end&&!omit.includes(i))
  shafts.push({id,bay,stops,seed,cn,faces:stops.includes(k)?faces.map(([x,z,nx,nz,w=1.1])=>({x,z,nx,nz,w})):[]})
 }
 // R19.10 · final lower survey, B1 market and the entry-level plate.
 if(k>=0&&k<=21){
  shafts.length=0
  flights.length=0
  for(const east of [false,true]){
   const m=x=>east?600-x:x,p=east?'B':'A',q=east?'E':'W',s=east?-1:1
   const bay=(x,z,u,v)=>east?[m(u),z,m(x),v]:[x,z,u,v]
   const emZ=k<=4?-53.2:-51.6
   shaft(p+'.비상용 EV',bay(275.2,-57.2,279.2,emZ),0,21,[[m(277.2),emZ,0,1,1.8]],east?5:0)
   for(const i of [0,1]){
    const z=i?-54.7:-51.15
    shaft(p+'.고객 EV '+(i+1),bay(283.2,z,286.3,z+3.55),0,21,
     [[m(286.3),z+1.775,s,0,1.25]],[east?4:0,east?1:5][i],[18,19])
   }
   const food=k===4,basement=k<=4
   shaft(q+'1.고객 EV 1',bay(268,basement?-13:-10.6,270.5,basement?-9:-8),0,14,[[m(270.5),basement?-11:-9.3,s,0]],east?2:4)
   shaft(q+'1.고객 EV 2',bay(268,basement?-17:-14.3,270.5,basement?-13:-10.6),0,14,[[m(270.5),basement?-15:-12.45,s,0]],east?5:2)
   shaft(q+'2.고객 EV',bay(268,-28,270.5,-23.6),0,16,[[m(270.5),-25.8,s,0]],east?3:1)
   const cargo=k>=5?[m(268),-46.1,s,0,1.8]:food?[m(264.45),-45.98,-s,0,1.8]:
    [m(266.2),east?-47.6:-44,0,s,1.8]
   shaft(q+'2.화물 EV',bay(264.4,-47.6,268,basement?-44:-44.6),east?3:0,k===20?20:19,k===20?[[m(265.25),-47.6,0,-1,1.1]]:[cargo],east?4:2)
   // S24 직원 EV(광수 12/20 18:38): a19 화물 EV 자리 x4.05~8·y57~59.6(거울), 지하1층~15층(16층은 지붕에 걸려 안 감 — 머리 공간은 15층 천장 안).
   // 문 = 지하1층은 바깥 둘레복도 쪽(서·동 바깥), 1~15층은 북쪽(뒷방·직원 EV 홀 쪽). 직원만 타는 칸(카드).
   shaft(q+'3.직원 EV',bay(264.05,-41.6,268,-39),4,19,[k===4?[m(264.05),-40.3,-s,0,1.1]:[m(267.05),-41.6,0,-1,1.1]],east?1:3)
   shaft('S.고객 EV '+(east?2:1),bay(291.55,18.2,295.05,food?21.6:21.2),0,11,[[m(293.3),18.2,0,-1]],east?0:5)
   if(k<=15)flights.push({id:'ESC-'+q,x:m(277),z:-13,a:Math.PI/2,L:15,end:15})
   if(k<=5)shaft('EV-C'+(east?2:1),bay(283,6.3,285.6,8.9),4,8,[[m(285.6),7.6,s,0,k===5&&east?1.25:1.1]],east?2:0,[],
    {floor:heights[k],st:[-5,0,10.75,17],names:['B1','1','M','4']})
  }
  for(let i=0;i<2;i++){
   const z=i?-40:-37.35,z1=i?-37.35:-34
   const f=-50.05-4.9*i
   shaft('FRT.화물 EV '+(i+2),[264.1,f-2.45,269,f+2.45],0,3,[[264.1,f,-1,0,1.8]],3*i)
   shaft('EV-R'+(i+1),[307.6,z,310.35,z1],5,11,[[307.6,(z+z1)/2,-1,0,.9]],i?3:0,[],
    {floor:k===5?0:k<8?7:heights[k],st:[0,7,17,21.5,26,30.5],names:['1','M','4','5','6','7']})
  }
 }

 if(k>=6&&k<=8)for(let i=0;i<2;i++){
  const x=315.1+2.2*i
  shaft('EV-C'+(i+1),[x-1.1,5.2,x+1.1,8.2],5,8,[[x,5.2,0,-1]],2*i,[],{floor:k===8?17:10.75,st:[0,10.75,17],names:['1','M','4']})
 }
 return {index,levels,heights,shafts,flights}
}
lifts18.footprints=function(level){
 const {shafts,flights}=lifts18.survey(level)
 return [...shafts.map(s=>s.bay),...flights.map(f=>f.id==='ESC-S'?[305.35,12.99,320.47,23.57]:[f.x-2,-28,f.x+2,-13]),
  ...(level==='1F'||level==='B1')?[[288.6,7.67,302.2,10.53]]:[[287.4,7.7,296.23,10.5],[294.7,14.2,296.9,16.4],[303.1,14.2,305.3,16.4]]]
}

// Convex planar subtraction. Split only triangles intersecting a bore. Keep
// interpolated UV, normal, colour, texture id and camera-wall channels.
// Works on indexed Three slabs and non-indexed survey batches alike.
lifts18.cut=function(T,g,rectangles){
 if(!g||!rectangles.length)return
 // ShapeGeometry(array) creates material groups for plates and bridges.
 // All these plates share one floor texture, so the groups are redundant.
 if(g.groups.length){
  if(g.type!=='ShapeGeometry'&&g.type!=='ExtrudeGeometry')return
  g.clearGroups()
 }
 const {min,max,abs}=Math
 const bounds=rectangles.map(rect=>{
  const [x,z,u,v]=rect
  const poly=rect.poly||[[x,z],[u,z],[u,v],[x,v]]
  const edges=poly.map(([x,z],i)=>{
   const [a,b]=poly[(i+1)%poly.length],dx=a-x,dz=b-z
   return p=>dx*(p[2]-z)-dz*(p[0]-x)
  })
  return {x,z,u,v,edges}
 })
 const cols=Object.entries(g.attributes).sort(([k],[l])=>k==='position'?-1:l==='position'?1:0)
 const p=g.attributes.position,ind=g.index?.array,n=ind?ind.length:p.count
 if(!n||n%3||!g.attributes.position||cols.some(([_,a])=>a.count!==p.count||a.isInterleavedBufferAttribute))return
 const buckets=new Map(),x0=min(...bounds.map(o=>o.x)),x1=max(...bounds.map(o=>o.u)),z0=min(...bounds.map(o=>o.z)),z1=max(...bounds.map(o=>o.v))
 for(const q of bounds)for(let x=q.x>>2;x<=(q.u>>2);x++)for(let z=q.z>>2;z<=(q.v>>2);z++){
  let k=x*1000+z
  if(!buckets.has(k))buckets.set(k,[])
  buckets.get(k).push(q)
 }
 const out=[],removed=[],read=i=>{
  const a=[]
  for(const [,c] of cols)for(let j=0;j<c.itemSize;j++)a.push(c.array[i*c.itemSize+j])
  return a
 }
 function split(poly,edges,next){
  let inside=poly
  for(const f of edges){
   const pos=[],neg=[]
   let a=inside[inside.length-1],d=f(a)
   for(const b of inside){
    const h=f(b)
    if((d<0)!==(h<0)){
     const t=d/(d-h),q=a.map((v,i)=>v+t*(b[i]-v));pos.push(q);neg.push(q)
    }
    ;(h<0?neg:pos).push(b)
    a=b;d=h
   }
   if(neg.length>=3)next.push(neg)
   if(pos.length<3)return
   inside=pos
  }
 }
 for(let i=0;i<n;i+=3){
  const a=ind?ind[i]:i,b=ind?ind[i+1]:i+1,c=ind?ind[i+2]:i+2
  const x=min(p.getX(a),p.getX(b),p.getX(c)),u=max(p.getX(a),p.getX(b),p.getX(c))
  if(x>=x1||u<=x0)continue
  const z=min(p.getZ(a),p.getZ(b),p.getZ(c)),v=max(p.getZ(a),p.getZ(b),p.getZ(c))
  if(z>=z1||v<=z0)continue
  const list=(x>>2)===(u>>2)&&(z>>2)===(v>>2)?buckets.get((x>>2)*1000+(z>>2)):bounds
  if(!list)continue
  let parts
  for(const q of list){
   if(x>=q.u-.00001||u<=q.x+.00001||z>=q.v-.00001||v<=q.z+.00001)continue
   if(!parts)parts=[[read(a),read(b),read(c)]]
   const next=[]
   for(const poly of parts)split(poly,q.edges,next)
   parts=next
   if(!parts.length)break
  }
  if(!parts)continue
  removed.push(i)
  for(const poly of parts)for(let j=1;j<poly.length-1;j++){
   const a=poly[0],b=poly[j],c=poly[j+1]
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
   if(abs(ax*by-ay*bx)+abs(ax*bz-az*bx)+abs(ay*bz-az*by)>.0000001)out.push(a,b,c)
  }
 }
 if(!removed.length)return
 const idx=[]
 let k=0
 for(let j=0;j<n;j+=3){
  if(j===removed[k]){k++;continue}
  if(ind)idx.push(ind[j],ind[j+1],ind[j+2])
  else idx.push(j,j+1,j+2)
 }
 let offset=0
 for(const [key,att] of cols){
  const size=att.itemSize,buf=new att.array.constructor(att.array.length+size*out.length)
  buf.set(att.array)
  for(let j=0;j<out.length;j++)for(let k=0;k<size;k++)buf[att.array.length+j*size+k]=out[j][offset+k]
  g.setAttribute(key,new T.BufferAttribute(buf,size,att.normalized));offset+=size
 }
 for(let j=0;j<out.length;j++)idx.push(p.count+j)
 g.setIndex(idx)
 if(isFinite(g.drawRange.count))g.setDrawRange(0,idx.length)
 return removed.length
}
// Stair193. Photo-marked cutaways use mirrored stair treads. B1 arrives
// packed, B2..5 are procedural. Correct the same measured faces before
// shaft clipping in both paths, leaving survey and walk grids unchanged.
lifts18.step193=function(T,level,group){
 if(group.userData.stair193)return
 // id, long axis, first riser, direction, cross origin, width, clear run.
 const data={"B1":[5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-10.8,-1,264.05,3.95,4.4],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-32.8,-1,264.05,3.95,4.4],["E2",0,-32.8,-1,332,3.95,4.4]]],"B2":[6,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,289.05,1,22.6,3.8,3.75],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B3":[4.5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B4":[3.9,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]],"B5":[4.5,[["SE",1,345.1,1,42,3.8,3.3],["SW",1,264.9,-1,55.2,3.8,3.7],["A",0,-50.6,-1,279.2,4.0,3.2],["B",0,-50.6,-1,316.8,4.0,3.2],["S",1,291.7,-1,22.6,3.8,3.1],["W1",0,-13.0,1,264.05,3.95,2.2],["E1",0,-10.8,-1,332,3.95,4.4],["W2",0,-35.0,-1,264.05,3.95,2.2],["E2",0,-32.8,-1,332,3.95,4.4]]]}
 const [height,stairs]=data[level],num=+level[1],rise=height/2,N=Math.round(rise/.17),dy=rise/N
 const runs=new Map(),stats={level,rects:stairs.length,tops:0,slips:0,turns:0,plates:0}
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256
 const g=canvas.getContext('2d')
 g.fillStyle='#8C6A43';g.fillRect(0,0,256,256)
 g.fillStyle='#1F2A44';g.fillRect(0,0,256,198)
 g.fillStyle='#F4F1EA';g.font='650 65px Pretendard, "Malgun Gothic", sans-serif'
 g.textBaseline='middle';g.textAlign='center'
 g.fillText('↑ '+(num===1?'1F':'B'+(num-1)),128,50,228)
 if(num!==5)g.fillText('↓ B'+(num+1),128,148,228)
 const positions=[],uv=[]
 function draw(x,z,dir,side,h,w,l,slot){
  const row=slot===0?4:slot===1?102:208
  const next=slot===2?248:row+90
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const r=(i-.5)*w,f=(j-.5)*l
   positions.push(x+dir*f-side*r,h,z+side*f+dir*r)
   uv.push(.02+.96*i,1-(j?row:next)/256)
  }
 }
 function add(ax,ua,ub,va,vb,h,paint,shift){
  const u=Math.min(ua,ub),U=Math.max(ua,ub),key=Math.round(h*1000)
  if(!runs.has(key))runs.set(key,[])
  runs.get(key).push({x:ax?u:va,z:ax?va:u,r:ax?U:vb,b:ax?vb:U,ax,paint,shift})
 }
 for(const [code,ax,start,sg,v0,S,L] of stairs){
  const fw=(S-.2)/2,tr=L/N,end=start+L*sg
  const on=(u,v,h,w,d,slot)=>draw(ax?u:v,ax?v:u,ax?sg:0,ax?0:sg,h,w,d,slot)
  if(!(num===1&&(code==='SE'||code==='SW'))){
   on(start-sg*.45,v0+fw*.5,.031,1.06,.35,0);stats.plates++
  }
  if(num!==5){
   on(start-sg*.45,v0+S-fw*.5,.031,1.06,.35,1);stats.plates++
  }
  for(let i=0;i<N;i++){
   const u=start+sg*i*tr,e=u+sg*tr*.85,z=dy*(i+1)
   add(ax,u,u+sg*tr,v0,v0+fw,z,false)
   // Reuse each old 80 mm strip; move it to the leading edge. It used
   // to cross the riser on the shorter flights.
   add(ax,e,e+sg*.08,v0,v0+fw,z+.004,true,[u+.036*sg])
  }
  add(ax,end,end+sg*1.8,v0,v0+S,rise,false)
  for(let i=0;i<4;i++){
   const u=end-sg*i*tr,z=rise+(i+1)*dy
   add(ax,u,u-sg*tr,v0+S-fw,v0+S,z,false)
   on(u-sg*.036,v0+S-fw*.5,z+.005,fw-.102,.03,2)
   stats.turns++
  }
 }
 const bronze=new T.Color(0x8c6a43).convertSRGBToLinear().multiplyScalar(.8)
 const stone=new T.Color(0xcfc8bc).convertSRGBToLinear().multiplyScalar(.8)
 for(const mesh of group.children){
  if(!mesh.isMesh||mesh.isInstancedMesh)continue
  const {position:p,color:c,normal:n,tid}=mesh.geometry.attributes
  if(!(p&&c&&n))continue
  let dirty=false
  for(let i=0;i<p.count-2;i+=3){
   if(n.getY(i)<.999)continue
   const y=p.getY(i),list=runs.get(Math.round(y*1000))
   if(!list||p.getY(i+1)!==y||p.getY(i+2)!==y)continue
   const x=p.getX(i),r=p.getX(i+1),u=p.getX(i+2),z=p.getZ(i),s=p.getZ(i+1),v=p.getZ(i+2)
   const x0=Math.min(x,r,u),x1=Math.max(x,r,u),z0=Math.min(z,s,v),z1=Math.max(z,s,v)
   for(const q of list){
    if(Math.abs(q.x-x0)>.004||Math.abs(q.r-x1)>.004||Math.abs(q.z-z0)>.004||Math.abs(q.b-z1)>.004)continue
    dirty=true
    const color=q.paint?bronze:stone
    for(let k=i;k<i+3;k++){
     c.setXYZ(k,color.r,color.g,color.b)
     if(tid)tid.setX(k,0)
     if(q.paint){
      const X=p.getX(k),Z=p.getZ(k),t=q.shift[0]+((q.ax?X>(x0+x1)/2:Z>(z0+z1)/2)?.015:-.015)
      const b=q.ax?(Z>=(z0+z1)/2?z1-.051:z0+.051):(X>=(x0+x1)/2?x1-.051:x0+.051)
      p.setXYZ(k,q.ax?t:b,y+.001,q.ax?b:t)
     }
    }
    if(q.paint)stats.slips+=.5;else stats.tops+=.5
    break
   }
  }
  if(dirty){p.needsUpdate=c.needsUpdate=true;if(tid)tid.needsUpdate=true}
 }
 const tex=new T.CanvasTexture(canvas)
 tex.encoding=T.sRGBEncoding;tex.anisotropy=2
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.computeVertexNormals()
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 mesh.name='Stair193-'+level
 mesh.matrixAutoUpdate=false
 group.add(mesh);group.userData.stair193=stats
}
lifts18.openBasement=function(T,group,pit,shafts,flights){
 const holes=[],doors=[]
 for(const {bay:[x,z,u,v],faces} of shafts){
  holes.push([x+.132,z+.132,u-.132,v-.132])
  for(const {x,z,nx,nz,w} of faces){
   const X=nx?.115:w/2+.004,Z=nz?.115:w/2+.004
   doors.push([x-X,z-Z,x+X,z+Z])
  }
 }
 for(const {id,x,z,a,L} of flights){
  if(id!=='ESC-S')holes.push([x-1.856,z-L+.05,x+1.856,z-1.65])
  else{
   const q=[305.35,12.98,320.48,23.59]
   q.poly=[[.01,-1.85],[L-.01,-1.85],[L-.01,1.85],[.01,1.85]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)])
   holes.push(q)
  }
 }
 for(const o of group.children){
  if(!o.isMesh||o.isInstancedMesh||o.userData.entries||o.name==='pguide_sensors')continue
  if(o.name==='esc_steps'){o.visible=false;o.geometry.setDrawRange(0,0);continue}
  lifts18.cut(T,o.geometry,[...holes,...doors])
 }
 if(pit)lifts18.cut(T,pit.geometry,holes)
}
// A single curved screen follows the *same* polygon as the slab opening.
// No detached coping or floor posts. Keep the escalator comb end open.
lifts18.slot=function(){
 const x=27.5,r=36.22,y=7.56,b=10.24,t=.37,p=[[x,y]]
 for(const sign of [-1,1])for(let j=0;j<=22;j++){
  const a=(j/22+(sign<0?-1:0))*Math.PI/2
  p.push([r-t+t*Math.cos(a),(sign<0?y+t:b-t)+t*Math.sin(a)])
 }
 p.push([x,b])
 return p
}
lifts18.guard=function(C,path,h,H=1.14){
 const T=C.THREE,p=[],index=[],uv=[]
 for(const [i,[x,y]] of path.entries()){
  p.push(x,h,-y,x,h+H,-y);uv.push(i,0,i,1)
  const k=i*2
  if(i)index.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,C.ground199||C.mode==='gate'?C.glass('#F4F3EE',.085):C.glass('#DCE6E8',.16))/* E24: 유리 난간 투명(F 눈검사 12층 회랑 '흰 불투명' — 다른 유리와 같은 0.16) */
 m.name='ESC · continuous curved glass'
 m.userData.stair18=true
 C.add(m)
 return m
}

// R19.10 · Landing, hall and cinema use the same indexed atlas. The direction
// lamps are bound to the motion records, not to a guessed camera direction.
lifts18.label1910=['주차장','주차장','주차장','발렛 라운지','식품관','명품 · 화장품','해외 명품','여성 패션','영패션','남성 · 스포츠','아동 · 완구','식당가','리빙','가전 · 테크','서점 · 취미','하늘 미술관','하늘 미술관','문화홀','직원 시설','사무실','전망 레스토랑','VIP 라운지']
lifts18.directory1910=['주차장','주차장','주차장','발렛 · 주차장','식품관 · 푸드홀','명품 · 화장품 · 쇼룸','명품 · 시계 · 주얼리','여성 · 슈즈 · 핸드백','캐주얼 · 영패션','남성 · 골프 · 스포츠','아동 · 완구 · 패밀리','식당가 · 하늘 마당','가구 · 침구 · 주방','가전 · 테크','서점 · 취미 · 반려동물','하늘 미술관 · 카페 · 아트숍','하늘 미술관 위층','문화홀 · 문화센터','직원 식당 · 휴게실','사무실','전망 레스토랑','VIP · 전망 레스토랑']
// Keep the real terrazzo/paving over both existing landings. Only the void
// under the moving flights is cut out. Authoring coordinates, y points north.
lifts18.cut1910=function(item){
 const [k,name,n,p,...rest]=item
 const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),mx=(Math.max(...xs)+Math.min(...xs))*.5,my=(Math.max(...ys)+Math.min(...ys))*.5
 const diag=Math.max(...xs)-Math.min(...xs)>8
 const a=diag?Math.atan2(7.04,13.24):Math.PI/2,V=Math.cos(a),U=Math.sin(a)
 const poly=p.map(([x,y])=>{
  let q=(x-mx)*V+(y-my)*U,r=-(x-mx)*U+(y-my)*V
  // Do not scale the glass and comb; the edge is tucked under the end cap.
  q=diag?q*13.30/15:q*13.30/15+.8;r*=.929
  return [mx+q*V-r*U,my+q*U+r*V]
 })
 return [k,name,n,poly,...rest]
}
lifts18.way1910=function(T,parent,level,levels,compact=false){
 const size=1024,canvas=typeof document!=='undefined'?document.createElement('canvas'):null
 if(canvas)canvas.width=canvas.height=compact?size/2:size
 const g=canvas?.getContext('2d'),key={},dyn=[],stats={led:[],floor:[],ev:[],directory:[],boards:[]}
 if(compact&&g)g.scale(.5,.5)
 const layers=[0,1].map(()=>({p:[],i:[],uv:[],attr:null}))
 const ink='#171a20',white='#fff9eb',gold='#ffd391',brass='#b99968'
 function patch(id,x,y,w,h,paint){
  key[id]=[(x+.5)/size,1-(y+h-.5)/size,(x+w-.5)/size,1-(y+.5)/size]
  if(!g)return
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(t,x,y,s,c,w,align='center',weight=620,bloom=0){
  g.save();g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
  g.shadowBlur=bloom;g.shadowColor=c;g.font=weight+' '+s+'px Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif'
  if('letterSpacing' in g)g.letterSpacing=(s*.015)+'px'
  g.fillText(t,x,y,w);g.restore()
 }
 function arrow(x,y,d,b,c){
  g.save();g.translate(x,y);g.scale(b,-b*d);g.fillStyle=c;g.beginPath()
  g.moveTo(0,1);for(let [i,j] of [[.93,.05],[.62,-.23],[.21,.22],[.21,-1],[-.21,-1],[-.21,.22],[-.62,-.23],[-.93,.05]])g.lineTo(i,j)
  g.closePath();g.fill();g.restore()
 }
 for(let e=0;e<2;e++)patch('p'+e,390+e*132,0,128,128,()=>{
  const glow=g.createRadialGradient(59,48,5,64,64,63)
  glow.addColorStop(0,e?'#27da91':'#ff5948');glow.addColorStop(.90,e?'#009756':'#cc2627');glow.addColorStop(1,e?'#65ffc8':'#ff9072')
  g.fillStyle=glow;g.beginPath();g.arc(64,64,63,0,Math.PI*2);g.fill()
  g.shadowColor=white;g.shadowBlur=4
  if(e)arrow(64,64,1,44,'#ffffff');else rect(22,52,84,24,'#ffffff')
 })
 patch('metal',675,0,20,20,(w,h)=>rect(0,0,w,h,'#95826b'))
 patch('dir',0,0,380,856,(w,h)=>{
  rect(0,0,w,h,brass);rect(3,3,w-6,h-6,ink)
  line(level,18,38,43,gold,88,'left',730);line('층별 안내',w-20,38,29,white,221,'right')
  rect(16,70,w-32,2,brass)
  for(let k=0;k<22;k++){
   const i=21-k,row=i<5?'B'+(5-i):i-4+'F',yy=94+k*34.65
   if(row===level)rect(9,yy-17,w-18,34,row==='B1'?'#8A6E55':'#594733')
   line(row,72,yy,23,gold,60,'right',720);line(lifts18.directory1910[i],90,yy,22,white,w-108,'left',530)
  }
 })
 // Two directions per stop, including the cinema mezzanine.
 for(let k=0;k<46;k++){
  const i=k>>1,text=i<5?'B'+(5-i):i===22?'M':i-4+'F'
  patch(text+(k%2?'+':'-'),390+k%5*126,136+Math.floor(k/5)*55,122,51,(w,h)=>{
   rect(0,0,w,h,'#28282b');arrow(22,25,k%2?1:-1,15,gold)
   if(!globalThis.ANSPlate11?.print(g,ANSPlate11.floor(text),41,0,78,51))line(text,78,27,34,'#ffdf9d',73,'center',690,2)
  })
 }
 function face(id,x,y,z,nx,nz,w,h,floor=false,hanging=false){
  const batch=layers[+hanging],n=batch.p.length/3
  for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const a=u*w*.5,b=v*h*.5
   batch.p.push(x+nz*a-(floor?nx*b:0),y+(floor?0:b),z-nx*a-(floor?nz*b:0))
  }
  batch.i.push(n,n+1,n+2,n,n+2,n+3)
  function set(id){
   const [u,v,r,t]=key[id],buf=batch.attr?batch.attr.array:batch.uv
   let j=n*2
   for(let num of [u,v,r,v,r,t,u,t])buf[j++]=num
   if(batch.attr)batch.attr.needsUpdate=true
  }
  set(id);return set
 }
 function ev(id,x,y,z,nx,nz,board){
  const set=face(levels.includes(level)?level+'+':'1F+',x,y,z,nx,nz,.62,.257)
  const row={id,x,y,z,nx,nz}
  stats.ev.push(row)
  let old=''
  return function(name,dir){
   // Read the landing, including the B level. Keep the moving car position separately.
   row.carFloor=/^\d+$/.test(name)?name+'F':name
   let label=levels.includes(level)?level:row.carFloor
   if(!key[label+'+'])label='M'
   const widget=label+(dir>0?'+':'-')
   row.floor=label;row.arrow=dir>0?'↑':'↓'
   if(widget!==old){set(widget);old=widget}
  }
 }
 function directory(id,x,y,z,nx,nz){
  face('dir',x,y,z,nx,nz,.48,1.082);stats.directory.push({id,x,y,z,nx,nz})
 }
 let labels=0
 function landing(id,enter,up,to,x,y,z,nx,nz,outer,offset=.33,grade=.034,ceiling=3.36){
  const badge='p'+Number(enter)
  for(const s of [-1,1]){
   const X=x+nz*s*outer,Z=z-nx*s*outer
   face(badge,X,y+.897,Z,nx,nz,.115,.115)
   stats.led.push({id,enter,x:X,y:y+.897,z:Z,nx,nz})
  }
  face(badge,x+nx*offset,y+grade,z+nz*offset,nx,nz,.306,.306,true)
  stats.floor.push({id,enter,x:x+nx*offset,y:y+grade,z:z+nz*offset,nx,nz})
  if(!enter||!to)return
  const market=level==='B1',idx=levels.indexOf(to)
  const title=market?compact?'영화관':x<300?(nz<0?'물비늘 수산':'한상마루 푸드홀 · 노을 마당'):
    nz<0?'오늘찬 델리':'해돋이 마당 · CAVELIAN':lifts18.label1910[idx]||to
  const token='s'+to+(up?'+':'-')+(market?title:'')
  if(!key[token]){
   patch(token,390,696+labels++*81,626,77,(w,h)=>{
    rect(0,0,w,h,brass);rect(3,3,w-6,h-6,ink)
    if(market){
     rect(3,3,79,71,'#8A6E55')
     line('B1',42,40,37,white,68,'center',710)
     if(compact){
      line(title,256,40,42,white,290,'center',630,2);arrow(461,38,up?1:-1,21,white)
      line(to,549,40,42,gold,102,'center',710,2)
     }else{
      line(title,277,40,37,white,364,'center',630,2);rect(474,17,2,43,brass)
      arrow(508,38,up?1:-1,21,white);line(to,572,40,40,gold,72,'center',710,2)
     }
    }else{
     arrow(49,38,up?1:-1,23,white)
     line(to,149,40,43,gold,125,'center',710,2);rect(216,17,2,43,brass)
     line(title,414,40,40,white,374,'center',630,2)
    }
   })
  }
  const X=market?compact?27.1:x<300?277:323:x+nx*.26
  const Z=market?compact?-8.9:nz<0?-30:-11.5:z+nz*.26
  face(token,X,y+2.588,Z,nx,nz,1.66,.266,false,true)
  face(token,X-nx*.05,y+2.588,Z-nz*.05,-nx,-nz,1.66,.266,false,true)
  for(const k of [-1,1]){
   const length=Math.max(.08,ceiling-2.71)
   face('metal',X+nz*.601*k-nx*.022,y+2.71+length*.5,Z-nx*.601*k-nz*.022,nx,nz,.016,length,false,true)
   face('metal',X+nz*.601*k-nx*.022,y+2.71+length*.5,Z-nx*.601*k-nz*.022,-nx,-nz,.016,length,false,true)
  }
  stats.boards.push({id,to,title,x:X,y:y+2.588,z:Z,nx,nz,up})
 }
 function finish(){
  const tex=canvas?new T.CanvasTexture(canvas):null
  if(tex){tex.encoding=T.sRGBEncoding;tex.anisotropy=4}
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.42,toneMapped:false})
  layers.forEach((row,i)=>{
   if(!row.i.length)return
   const geo=new T.BufferGeometry()
   geo.setIndex(row.i);geo.setAttribute('position',new T.Float32BufferAttribute(row.p,3))
   row.attr=new T.Float32BufferAttribute(row.uv,2)
   geo.setAttribute('uv',row.attr)
   const mesh=new T.Mesh(geo,mat)
   mesh.name=i?'ESC · suspended destinations':'EV · active displays / ESC · signals & decals'
   mesh.userData.live11=true
   if(i)mesh.onBeforeRender=(renderer,scene,camera)=>{
    const cut=globalThis.ANSsign197?.low||Math.abs(camera.matrixWorld.elements[9])>=Math.sin(42*Math.PI/180)
    geo.setDrawRange(0,cut?0:row.i.length)
   }
   parent.add(mesh)
  })
 }
 return {ev,directory,landing,finish,stats}
}
