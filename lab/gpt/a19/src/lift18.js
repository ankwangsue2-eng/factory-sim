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
 const objects=[],glass=[],cars={},records=[]
 const metal=0xb3afa5,bronze=0xb28e5e,champagne=0xdbc595,stone=0xe2dace,espresso=0x5f4530,graphite=0x423e3b,black=0x222426,light=0xffdd91,steel=0x959da2
 const box=(x,y,z,w,h,d,c,a=0,slope=0)=>{
  const row={x,y:y+h*.5,z,w,h,d,c,a,slope}
  ;(c===null?glass:objects).push(row);return row
 }
 // The old basement meshes are immutable survey batches. Cut the slab,
 // dummy car and door leaves in the decoded buffers before the first bake.
 if(low&&opt.group){
  lifts18.step193(T,level,opt.group)
  lifts18.openBasement(T,opt.group,opt.pit,shafts,flights)
 }
 function elevator(s,i){
  const {id,bay,stops,faces,cn}=s,[l,t,r,b]=bay,X=(l+r)/2,Z=(t+b)/2
  const width=r-l,depth=b-t,cw=width-.58,cd=depth-.58
  const cargo=/화물|비상/.test(id),staff=/직원/.test(id),lining=cargo?steel:staff?0xd7d9da:stone
  const floor=cn?cn.floor:base,st=cn?cn.st:stops.map(k=>heights[k])
  const names=cn?cn.names:stops.map(k=>levels[k].replace('F',''))
  // R19.3. This isolated section has no enclosing floors underneath.
  // Retain the entire route in world coordinates, trim only the display mesh.
  const section193=index>=6&&!cn, sill193=-.22
  const prev=section193?sill193:st[0]-1.42-base,top=floor-base+2.76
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
   let row=box(X+dx,y,Z+dz,w,h,d,c,a)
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
   box(rail,prev,Z,.051,top-prev,.14,steel)
   box(rail-k*.032,prev,Z,.026,top-prev,.064,0xe2dbc8)
   for(let q=prev+.41;q<top-.22;q+=1.6)box(rail+k*.064,q,Z,.101,.083,.23,metal)
   if(!section193)box(X+k*cw*.31,prev,Z,.196,.31,.206,0x6d6557)
   if(!section193)box(X+k*cw*.31,prev+.31,Z,.131,.12,.141,0xd99a43)
  }
  const car=cars[id]={id,bay,stops:st,faces,h:st[0],open:0,display:'',bays:{},speed:cargo?1.5:cn?1.75:2.35}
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
  const cap=(...a)=>roof.push(onCar(...a))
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
    for(let k of [-1,1]){
     // Centre-opening, two telescoping panels per side on narrow bays.
     const split=length<opening*2+.02?2:1,dw=opening/(2*split)
     for(let n=0;n<split;n++){
      const u=mid+k*(n+.5)*dw,v=layers[j]-.027*n
      const leaf=frame(u,v,.028,dw-.004,.025,2.186,riding?metal:0x9d8465,riding)
      const trim=frame(u-k*(dw/2-.023),v+(riding?-.014:.014),.044,.015,.008,2.148,riding?bronze:champagne,riding)
      for(const row of [leaf,trim])slides.push({row,dx:k*nz*dw*(split-n),dz:-k*nx*dw*(split-n),riding})
     }
    }
   }
   frame(center,distance-.118,.001,opening+.048,.34,.026,bronze)
   frame(center,distance,2.213,opening+.12,.206,.073,bronze)
   for(let k of [-1,1])frame(center+k*(opening/2+.033),distance,0,.063,.204,2.216,bronze)
   frame(center,distance+.057,2.286,opening,.12,.328,graphite)
   frame(center,distance+.128,2.31,.668,.049,.275,black)
   for(let k=0;k<2;k++){
    const list=[]
    for(let n=0;n<7;n++){
     const vertical=n!==0&&n!==3&&n!==6
     const side=n===1||n===4?-.055:n===2||n===5?.055:0
     const y=n===0?.095:n<3?.048:n===3?0:n<6?-.048:-.095
     list.push(frame(center+.159*(k-.5)+side,distance+.161,2.43+y,vertical?.014:.099,.02,vertical?.083:.014,light))
    }
    indicators.push({k,list})
   }
   const button=center+(center>0?-1:1)*(opening/2+.126)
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
  car.call=(h,credentials)=>{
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
  const digits={'0':119,'1':36,'2':93,'3':109,'4':46,'5':107,'6':123,'7':37,'8':127,'9':111,B:122,M:55,' ':0}
  let display=''
  function tick(time,inside){
   lastTime=time
   if(request&&time>=request.end+dwell){
    offset=trips.find(q=>q.from===request.to).phase-request.end;request=null
   }
   if(request){
    const {from,to,depart,end,initial}=request
    car.h=travel(from,to,time-depart,end-depart)
    car.open=time<depart?max(0,initial-(time-depart+initial*.8)/.8):doorEase(time-end)
   }else{
    const t=((time+offset)%duration+duration)%duration
     let n=trips.length-1
    while(n>0&&trips[n].phase>t)n--
    const trip=trips[n],u=t-trip.phase
    car.h=travel(trip.from,trip.to,u-dwell,trip.time)
    car.open=doorEase(u)
   }
   const h=car.h-base,open=abs(car.h-floor)<.001?car.open:0
   if(car.bays[floor])car.bays[floor].open=open
   car.roof=inside||car.h<floor-2.65
   car.visible=car.h<=floor+.001&&(!section193||h+2.6>sill193)
   for(const obj of rig)place193(obj,0,h,0,car.visible)
   for(const obj of roof)place193(obj,0,h,0,car.roof&&car.visible)
   for(const {row,dx,dz,riding} of slides)place193(row,dx*open,riding?h:0,dz*open,!riding||car.visible)
   const at=st.reduce((j,x,k)=>abs(car.h-x)<abs(car.h-st[j])?k:j,0)
   car.display=names[at]
   if(display!==car.display){
    display=car.display
    for(const {k,list} of indicators)for(let n=0;n<7;n++)move(list[n],0,0,0,digits[display.padStart(2)[k]]&(1<<n))
   }
  }
  car.count=objects.length-saved;records.push(tick)
 }
 shafts.forEach(elevator)

 // Queue spots sit on the 3.95 m apron in front of the A/B bottleneck.
 // Nothing protrudes into the narrow hall or the path off the escalator.
 if(level!=='1F')for(const X of [287.6,312.4]){
  if(shafts.some(s=>abs((s.bay[0]+s.bay[2])/2-X)<3&&s.faces.length))
   for(let j of [-1,1])for(let d of [-51.04,-50.24]){
    box(X+j*1.94,.031,d,.535,.008,.036,bronze)
    for(let k of [-1,1])box(X+j*1.94+k*.116,.031,d+.18,.083,.007,.159,bronze,k*.095)
   }
 }
 if(level==='B1'){
  for(const x of [272.5,327.5])for(const z of [-7.33,-8.13]){
   const X=x+(x<300?.887:-.887)
   box(X,.03,z,.527,.009,.04,bronze)
   for(let k of [-1,1])box(X+k*.111,.031,z+.19,.077,.009,.166,bronze)
  }
 }
 const lanes=[]
 for(const well of flights){
  const {id,x,z,a,L,end}=well,down=index>(id==='ESC-S'?4:0),up=index<end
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
  for(const [u,w] of [[start/2,start],[(finish+L)/2,L-finish]]){
   slab(u,0,-.239,w+.025,3.99,.245,stone)
   slab(u,0,.006,w+.025,3.99,.003,low?0xe4dfd5:0xece8e1)
  }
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
    const show=ascending?min(3.35,rise):rise
    const length=show*Math.sqrt(3)
    step(flat/2,-.18,flat,1.701,.198,steel)
    step(flat/2,.018,flat-.06,1.111,.012,0x6b6d6b)
    for(let j=-5;j<=5;j++)step(flat/2,.03,flat-.084,.01,.004,metal,j*.092)
    step(flat-.064,.034,.088,1.111,.004,0xe7bc5e)
    // A continuous underside and folded skirts cover the actual full descent.
    step(flat+length/2,upper*show/2-.542,show*2,1.65,.391,0xbeb6a8,0,dir*upper*PI/6)
    for(let k of [-1,1]){
     const s=k*.64,grip=0x64553f
     step(flat/2,.016,flat,.045,.941,null,s)
     step(flat/2,.957,flat,.067,.051,grip,s)
     step(flat/2,.041,flat,.158,.154,metal,k*.73)
     step(.151,.622,.109,.132,.124,approach?0x319d61:0xb1373c,s)
     // Raised truss, glass and grip share a pitch, with independent minimum
     // lengths at the ceiling cut. The dropped run continues to the next slab.
     for(const [offset,d,h,c] of [[-.29,.141,.46,metal],[.148,.048,.77,null],[.962,.074,.055,grip]]){
      const q=ascending?min(show,3.36-offset-h):show
      step(flat+q*Math.sqrt(3)/2,upper*q/2+offset,2*q,d,h,c,s,dir*upper*PI/6)
     }
    }
    const count=Math.ceil(show/.189),spacing=length/count,treads=[]
    for(let j=0;j<=count;j++){
     const tread=step(flat,-.25,spacing,1.15,.25,0x54585c)
     const stripe=step(flat,0,.028,1.128,.005,0xd8b85d)
     treads.push([tread,stripe])
    }
    lanes.push({id,lane,ascending,approach,dir,v,u,flat,show,treads})
    records.push(time=>{
     const phase=(time*.37/spacing)%1*(approach?1:-1)
     for(let j=0;j<=count;j++){
      const m=j+(phase<0?phase:phase-1),left=max(0,m)*spacing,right=min(count,m+1)*spacing
      const delta=(left+right)*.5,y=upper*show*(ascending?min(count,m+1):max(0,m))/count+.022
      const [tread,stripe]=treads[j],w=right-left
      move(tread,V*dir*delta,y,-U*dir*delta,w>.0001,w)
      const q=delta-upper*(w/2-.017)
      move(stripe,V*dir*q,y,-U*dir*q,w>.032)
     }
    })
   }
  }
 }
 // One solid and one glazing draw for the whole visible floor. Update only
 // the travelling pieces, keeping the shafts, sills and door frames fixed.
 const unit=new T.Object3D()
 function batch(rows,clear){
  if(!rows.length)return
  const mat=clear?new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.255,color:0x97c7d2,side:T.DoubleSide}):
   new T.MeshLambertMaterial({emissive:0x080706})
  if(clear)mat.color.convertSRGBToLinear()
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length)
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
 const solid=batch(objects,false)
 batch(glass,true)
 function tick(time,inside=false){
  for(const f of records)f(time,inside)
  if(solid)solid.instanceMatrix.needsUpdate=true
 }
 tick(0)
 return {cars,lanes,root,tick,shafts,flights}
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
 for(const east of [false,true]){
  const m=x=>east?600-x:x,p=east?'B':'A',q=east?'E':'W',s=east?-1:1
  const bay=(x,z,u,v)=>east?[m(u),z,m(x),v]:[x,z,u,v]
  shaft(p+'.비상용 EV',bay(275.2,-54.2,279.2,-51.6),0,21,[[m(277.2),-51.6,0,1,1.8]],east?5:0)
  for(let i=0;i<4;i++){
   const d=i<2?286.29:288.91,z=i%2?-58.65:-55.1,exp=i>1
   const omitted=exp?[4,6,7,8,9,10,11,12,13,14,15,16,18,19]:[18,19,20,21]
   shaft(p+'.고객 EV '+(i+1),bay(exp?d:d-3.09,z,exp?d+3.09:d,z+3.55),0,21,
    [[m(d),z+1.775,exp?-s:s,0]],[east?4:0,east?1:5,east?2:3,east?6:5][i],omitted)
  }
  shaft(q+'1.고객 EV 1',bay(268,-10.6,272.41,-8),0,14,[[m(272.41),-9.3,s,0]],east?2:4)
  shaft(q+'1.고객 EV 2',bay(268,-14.3,270.5,-10.6),0,14,[[m(270.5),-12.45,s,0]],east?5:2)
  shaft(q+'2.고객 EV',bay(268,-28,270.5,-23.59),0,16,[[m(269.25),-28,0,-1]],east?3:1)
  const cargo=k===4&&!east?[[268,-40.3,1,0,1.8],[264.021,-40.3,-1,0,1.8]]:
   k===4?[[332.68,-41.6,0,-1,1.2]]:
   k===3&&!east||k>=15?[[m(268),-40.3,s,0,1.8]]:k<3?[[264.05,-40.3,-1,0,1.8]]:[[m(266.025),-41.6,0,-1,1.8]]
  // 13F/15F: retain the room-side stop only. The opposite face is outside.
  shaft(q+'2.화물 EV',bay(264.05,-41.6,268,-39),0,19,cargo,east?4:2,east?[0,1,2]:[])
  shaft(q+'3.직원 EV',bay(264.45,-47.35,267.2,-44.6),4,14,k===4?[[m(264.45),-45.975,-s,0]]:[[m(265.825),-44.6,0,1]],east?0:1)
  shaft('DOCK.하역 화물 EV '+(east?2:1),bay(295.2,-51.5,298.7,-47.6),4,5,[[m(296.95),-51.5,0,-1,1.8]],east?1:0)
  if(k<=15)flights.push({id:'ESC-'+q,x:m(272.5),z:-13,a:Math.PI/2,L:15,end:15})
 }
 for(let i=0;i<2;i++){
  let x=289.15-3.3*i,z=-50.05-4.9*i
  shaft('S.고객 EV '+(i+1),[x-1.65,18.25,x+1.65,22],0,11,[[x,18.25,0,-1]],i?0:5)
  shaft('FRT.화물 EV '+(i+2),[264.1,z-2.45,269,z+2.45],0,3,[[264.1,z,-1,0,1.8]],3*i)
  x=315.1+2.2*i
  shaft('EV-C'+(i+1),[x-1.1,5.2,x+1.1,8.2],5,8,[k===5?[x,8.2,0,1]:[x,5.2,0,-1]],2*i,[],
   {floor:k===5?0:k===8?17:10.75,st:[0,10.75,17],names:['1','M','4']})
  z=i?-38:-34.45
  shaft('EV-R'+(i+1),[307.95,i?-40.5:-34.45,310.35,i?-38:-31.3],5,11,[[309.15,z,0,i?1:-1,.9]],i?3:0,[],
   {floor:k===5?0:k<8?7:heights[k],st:[0,7,17,21.5,26,30.5],names:['1','M','4','5','6','7']})
 }
 if(k>=4&&k<=11)flights.push({id:'ESC-S',x:306.29,z:21.8,a:Math.atan2(7.04,13.24),L:15,end:11})
 // R19.9 · Only the selected ground plate changes. Keep schedules and
 // vertical motion of the other cuts untouched until their drawings arrive.
 if(k===5){
  shafts.length=0
  flights.length=0
  for(const east of [false,true]){
   const m=x=>east?600-x:x,p=east?'B':'A',q=east?'E':'W',s=east?-1:1
   const bay=(x,z,u,v)=>east?[m(u),z,m(x),v]:[x,z,u,v]
   shaft(p+'.비상용 EV',bay(275.2,-57.2,279.2,-51.6),0,21,[[m(277.2),-51.6,0,1,1.8]],east?5:0)
   for(const i of [0,1]){
    const z=i?-54.7:-51.15
    shaft(p+'.고객 EV '+(i+1),bay(283.2,z,286.3,z+3.55),0,21,
     [[m(286.3),z+1.775,s,0,1.25]],[east?4:0,east?1:5][i],[18,19,20,21])
   }
   shaft(q+'1.고객 EV 1',bay(268,-10.6,270.5,-8),0,14,[[m(270.5),-9.3,s,0]],east?2:4)
   shaft(q+'1.고객 EV 2',bay(268,-14.3,270.5,-10.6),0,14,[[m(270.5),-12.45,s,0]],east?5:2)
   shaft(q+'2.고객 EV',bay(268,-28,270.5,-23.6),0,16,[[m(270.5),-25.8,s,0]],east?3:1)
   shaft(q+'2.화물 EV',bay(264.4,-47.6,268,-44.6),0,19,[[m(268),-46.1,s,0,1.8]],east?4:2,east?[0,1,2]:[])
   shaft('S.고객 EV '+(east?2:1),bay(291.55,18.2,295.05,21.2),0,11,[[m(293.3),18.2,0,-1]],east?0:5)
   flights.push({id:'ESC-'+q,x:m(277),z:-13,a:Math.PI/2,L:15,end:15})
   shaft('EV-C'+(east?2:1),bay(283,6.3,285.6,8.9),5,8,[[m(285.6),7.6,s,0]],east?2:0,[],
    {floor:0,st:[0,10.75,17],names:['1','M','4']})
  }
  for(let i=0;i<2;i++){
   const z=i?-40:-37.35,z1=i?-37.35:-34
   shaft('EV-R'+(i+1),[307.6,z,310.35,z1],5,11,[[307.6,(z+z1)/2,-1,0,.9]],i?3:0,[],
    {floor:0,st:[0,7,17,21.5,26,30.5],names:['1','M','4','5','6','7']})
  }
 }

 return {index,levels,heights,shafts,flights}
}
lifts18.footprints=function(level){
 const {shafts,flights}=lifts18.survey(level)
 return [...shafts.map(s=>s.bay),...flights.map(f=>f.id==='ESC-S'?[305.35,12.99,320.47,23.57]:[f.x-2,-28,f.x+2,-13]),
  ...level==='1F'?[[288.6,7.67,302.2,10.53]]:[[287.4,7.7,296.23,10.5],[294.7,14.2,296.9,16.4],[303.1,14.2,305.3,16.4]]]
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
  if(id!=='ESC-S')holes.push([x-1.856,z-L+.01,x+1.856,z-.01])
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
 const m=new T.Mesh(g,C.glass('#92BDCA',.33))
 m.name='ESC · continuous curved glass'
 m.userData.stair18=true
 C.add(m)
 return m
}
