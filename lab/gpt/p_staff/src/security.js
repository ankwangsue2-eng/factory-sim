// Department security. The tailoring is taken from the supplied uniform,
// fitted on the men's block. All measurements are local millimetres.
ROLES.security={
 name:'보안',action:'순찰하며 주변 살피기',duration:1.12,walk:true,
 coat:0x39393f,sleeve:0x39393f,pants:0x333337,shoe:0x272529,
 dress(c){
  const {upper:p,head,P,lod}=c,hi=lod===0,detail=lod<2,N=(a,b,d)=>[a,b,d][lod]
  const coat=c.tunic(this.coat,{hem:-108,fit:.38})
  const cloth=x=>mat(x,.94,0,{side:T.DoubleSide})
  const crease=cloth(0x222128),lapel=cloth(0x414147),lapelTop=cloth(0x48474d),shirt=cloth(0xfff6e6)
  const tie=cloth(0x564239),knot=cloth(0x674e43),thread=cloth(0x897664),edge=cloth(0x17171d)
  const gold=mat(0xd4bb8c,.37,.32),nickel=mat(0xb3aca3,.34,.58),caseMat=mat(0x353436,.61,.12),grip=mat(0x1d1c21,.77)
  const tube=(owner,m,pts,r,n=12,close=false)=>rope(owner,m,pts,r,N(n,max(3,n>>1),3),N(4,3,3),close)
  const seam=(m,pts,r=1.1,d=4,n=14)=>tube(p,m,pts.map(([x,y,a=0])=>P(x,y,d+a)),r,n)
  // Curved panels return at the cut edge, so the folded collar has thickness
  // and its reverse is visible from the shoulder view.
  function panel(m,rows,s=1,d=6,h=1,turn=false){
   const pos=(u,i,drop=0)=>{
    let [y,l,r,a=0,b=0]=rows[i]
    return P(s*mix(l,r,u),y,d+mix(a,b,u)+h*sin(PI*u)-drop)
   }
   grid(p,m,N(7,4,2),rows.length-1,(u,v,i)=>pos(u,i).toArray(),false,s<0)
   if(turn&&detail)for(const k of [0,1]){
    grid(p,k?crease:m,1,rows.length-1,(u,v,i)=>pos(k,i,u*(d+7)).toArray(),false,(k===0)===(s>0))
    tube(p,edge,rows.map((row,i)=>pos(k,i,-1)),1.11,15)
   }
  }
  const g=coat.geometry,q=g.attributes.position
  for(let i=0;i<q.count;i++){
   let x=q.getX(i),y=q.getY(i),z=q.getZ(i)
   if(y<-39)q.setY(i,y+smooth(-39,-106,y)*(11*(x/162)**2+(z>0?40:9)*bell(x,21)))
   if(y>468&&z>0)q.setY(i,y-22*smooth(466,490,y)*bell(x,38))
  }
  q.needsUpdate=true;g.computeVertexNormals()
  if(hi){
   // Follow the curved back panel at its centre seam and pressed waist darts.
   const pressed=cloth(0x2c2c31),glint=cloth(0x49494d)
   for(const column of [20,24,28]){
    const back=[]
    for(let j=column;j<q.count;j+=48){
     const v=V().fromBufferAttribute(q,j)
     if(v.y>(column===24?478:397)||v.y<-103)continue
     v.z-=1.75
     back.push(v)
    }
    if(back.length>1){
     tube(p,pressed,back,.86,22)
     if(column===24)tube(p,glint,back.map(v=>v.clone().add(V(1.9,0,0))),.5,21)
    }
   }
  }
  // Upright neckband and ivory points, with a dark brown four-in-hand.
  loft(p,shirt,[[-509,44,47,-61],[-491,47,50,-65],[-471,54,58,-68]],N(30,14,9),(q,a)=>{q[1]-=45*max(0,cos(a))**2},0,0)
  grid(p,lapelTop,N(28,14,7),3,(u,v,i)=>{
   let a=1.04+u*(tau-2.08),ca=cos(a),sa=sin(a)
   return [[48,53,64,77][i]*sa,[501,499,482,471][i]-11*max(0,ca),-7+[57,61,67,70][i]*ca]
  })
  panel(shirt,[[486,-44,44],[469,-55,55],[444,-55,55],[421,-51,51],[391,-46,46],[357,-40,40],[307,-28,28],[258,-16,16],[225,-1,1]],1,4,1)
  panel(cloth(0xf2c5a7),[[495,-39,39,-10,-10],[488,-39,39],[476,-35,35],[462,-21,21],[449,-2,2]],1,7,1)
  panel(tie,[[423,-10,10],[405,-11,11],[378,-16,16],[350,-20,20],[317,-23,23],[287,-23,23],[247,-14,14],[222,-1,1]],1,9,7)
  panel(knot,[[450,-4,4],[440,-18,18],[430,-16,16],[414,-9,9],[411,-9,9]],1,14,6)
  if(detail){
   seam(crease,[[-14,432],[-9,413],[0,411],[9,413],[14,432]],1.1,16)
   seam(mat(0x896f5f),[[-3,402],[-5,392],[-9,362],[-8,332]],1.2,16.8)
   seam(crease,[[0,411],[0,404],[1,395]],1,17)
  }
  for(const s of [-1,1]){
   panel(shirt,[[491,41,44],[477,29,48],[456,9,51],[447,4,50],[432,16,45],[407,34,35]],s,17,2)
   const collar=[[493,43,45],[479,48,59],[455,51,79],[429,53,94],[417,52,71],[410,51,56]]
   const flap=[[438,52,53],[423,51,68],[401,48,97],[372,42,85],[338,35,71],[300,25,53],[259,13,33],[225,3,15],[213,0,5]]
   panel(lapelTop,collar,s,13,2.6,true)
   panel(lapel,flap,s,12,3.8,true)
   if(detail){
    seam(thread,[[40*s,490],[29*s,476],[4*s,447],[18*s,429],[34*s,407],[45*s,432]],.96,18.2,15)
    seam(crease,[[s*73,324],[s*78,285],[s*73,223],[s*70,172],[s*76,95],[s*90,3],[s*97,-94]],.89,3,18)
    const pocket=[[58,64,118],[54,63,119],[27,66,121],[24,68,117]]
    panel(lapel,pocket,s,4)
    seam(crease,[[s*64,58],[s*92,58],[s*118,58],[s*120,29],[s*117,25],[s*68,25],[s*65,34],[s*64,58]],1.1,5,23)
   }
  }
  if(detail){
   panel(lapel,[[340,72,116],[337,70,118],[324,70,117],[322,71,116]],1,4)
   seam(crease,[[71,340],[95,340],[117,341],[117,324],[94,323],[71,322]],1.04,5.5)
   seam(edge,[[0,224],[8,198],[9,180],[9,115],[7,34],[5,-32],[0,-69]],1.48,4.5,22)
   const b=place(group(p,'Horn button'),P(-7,179,6))
   sphere(b,edge,0,0,0,9,9,4,10,6)
   sphere(b,lapelTop,0,0,2,7.6,7.6,3,10,6)
   if(hi)for(const t of [-1,1])sphere(b,crease,t*2.3,0,4.8,.96,1,.6,5,4)
  }
  const badge=place(group(p,'Enamel · gilt edge'),P(-80,337,12))
  badge.rotation.set(.184,-.43,.046,'YXZ')
  cube(badge,edge,0,0,-5,66,28,12)
  cube(badge,gold,0,0,2,70,27,4)
  cube(badge,caseMat,0,0,4,65.6,22.6,2)
  // Stitched sleeve insignia follows the actual upper arm, including the swing.
  if(c.biceps&&detail){
   const anchor=c.biceps[1]
   const label=texture(256,132,(g,w,h)=>{
    g.fillStyle='#302e30';g.fillRect(0,0,w,h)
    g.strokeStyle='#bea883';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10)
    g.fillStyle='#e3cda6';g.font='bold 71px Georgia';g.textAlign='center';g.textBaseline='middle'
    g.fillText('AN’S',w/2,h*.525,w*.87)
   })
   grid(anchor,mat(0xffffff,.91,0,{map:label,side:T.DoubleSide}),N(12,6,2),2,(u,v)=>{
    let a=.38+(0.5-u)*1.59
    return [39*cos(a),-91-v*35,49*sin(a),u,1-v]
   })
  }
  // Dark leather duty belt wraps all the way around. The radio is clipped
  // to the left front, within reach and above the folded forearms.
  const belt=mat(0x29282b,.68,0,{side:T.DoubleSide}),beltEdge=mat(0x19191d,.62)
  function wrap(a,y,off){
   const ca=cos(a)
   return [(141+off)*sin(a),y-4*max(0,ca),13+(114+off)*Math.sign(ca)*abs(ca)**(ca>0?.77:1)]
  }
  const beltRows=[[134,-4],[133,0],[130,1],[99,1],[96,0],[95,-3]]
  grid(p,belt,N(54,24,12),5,(u,v,i)=>wrap(u*tau,...beltRows[i]),true)
  if(detail){
   for(const y of [131,98])tube(p,beltEdge,Array.from({length:30},(_,i)=>wrap(tau*i/30,y,1.2)),.92,43,true)
   for(const x of [-61,-43,-26,6,47,65]){
    let pos=vec(wrap(Math.asin(x/141),114,2))
    sphere(p,edge,...pos.toArray(),2,2,1.3,7,4)
   }
  }
  const buckle=place(group(p,'Brushed buckle'),[0,110,133])
  cube(buckle,beltEdge,0,0,-4,42,31,10)
  if(detail){
   tube(buckle,nickel,[[-19,18,1],[0,19,1],[20,18,1],[22,14,1],[22,-14,1],[20,-18,1],[0,-19,1],[-19,-18,1],[-21,-14,1],[-21,14,1]],2.65,32,true)
   cube(buckle,caseMat,3,0,0,33,32,5)
   cube(buckle,nickel,-16,0,3,12,3.5,4)
   cube(buckle,grip,29,0,-2,9,38,10)
  }else cube(buckle,nickel,0,0,0,39,25,5)
  const radio=place(group(p,'Duty radio'),[78,125,124])
  radio.rotation.y=.43
  radio.scale.set(.86,.85,.76)
  cube(radio,grip,0,0,-6,49,78,34)
  cube(radio,caseMat,0,1,10,45,73,10)
  cube(radio,grip,0,40,0,44,6,22)
  cylinder(radio,grip,-16,72,0,2.6,3.8,65,8)
  if(detail){
   for(let i=0;i<5;i++)cube(radio,grip,0,29-i*5,15.6,37,2.7,1.8)
   for(const x of [0,15])cylinder(radio,caseMat,x,48,0,4.5,5,12,9)
   cube(radio,grip,0,-7,16,34,13,2);cube(radio,nickel,0,-7,17,30,9,1.6)
   cube(radio,caseMat,-25,11,-4,3,22,11)
   const mic=place(group(p,'Lapel mic'),P(63,379,21))
   mic.rotation.set(.24,.30,-.22)
   cube(mic,grip,-11,-1,-4,31,7,7)
   sphere(mic,grip,0,0,0,11,19,8,10,8)
   sphere(mic,caseMat,0,2,3,8.4,15,6,9,7)
   cylinder(mic,grip,0,-17,0,4,3,12,7)
   // Route around the lapel, then to the socket on the belt unit.
   const line=[[61,361,25],[60,322,20],[64,282,16],[81,243,14],[99,211,8],[107,190,10]].map(([x,y,d])=>P(x,y,d))
   line.push(V(111,173,99),V(103,165,111),V(93,158,117))
   tube(p,grip,line,2.1,32)
   tube(p,grip,[[54,497,-16],[49,484,46],P(52,455,21),P(59,421,20),P(63,390,21)],1.8,17)
   const ear=c.head
   tube(ear,caseMat,[[85,37,2],[87,54,0],[84,64,-13],[81,54,-25],[82,35,-23],[82,26,-20]],2.16,14)
   sphere(ear,caseMat,83,42,1,5,7,4,8,5)
   const n=hi?104:28,coil=Array.from({length:n+1},(_,i)=>{
    let t=i/n,a=t*tau*8,amp=hi?3.8:1.8
    return [82-39*smooth(.08,1,t)+amp*sin(a),26-125*t,-20+25*t+amp*cos(a)]
   })
   tube(ear,mat(0x837d77,.42),coil,1.66,n)
  }
  return f=>{
   if(f.active){
    // Scan the aisle slowly, rather than turning the head once on each step.
    const look=sin(f.t*1.22)
    f.nod(.017+.009*cos(f.a*2),.315*look,.012*look)
   }else{
    let breathe=sin(1.36*f.t)
    f.nod(.017+.007*breathe,.036*sin(.92*f.t))
    for(const s of [-1,1]){
     let upper=s===1
     let wrist=Q().setFromEuler(new T.Euler(upper?-.105:.045,-s*.025,-s*.888,'ZXY'))
     f.arm(s,[s*70,840+(upper?4:-3)+1.2*breathe,upper?196:161],wrist,.4,1,[.25*s,-.96,-.62],1)
    }
   }
  }
 }
}
