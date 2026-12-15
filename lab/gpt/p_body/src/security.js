
// The jacket shell is made from a graded set of horizontal sections.
// Each row holds height, then width/front/back measured in the rig's local mm.
// The garment shapes are sampled once. Every patch follows the same surface.
function cutOuterwear(c){
 const sec=c.id==='security',tech=c.id==='tech',park=c.id==='park',vest=c.id==='valet'
 const core=[
 [494,48,44,-58],[483,78,57,-68],[470,120,68,-78],[456,143,75,-86],[432,151,86,-96],
 [408,153,96,-103],[379,151,108,-108],[352,149,118,-110],[325,146,123,-109],[300,143,125,-106],
 [270,138,123,-104],[242,134,121,-100],[219,130,118,-96],[194,128,115,-93],[170,127,113,-91],
 [149,128,112,-90],[134,129,111,-90],[118,130,111,-91],[95,134,111,-94],[76,136,113,-96],
 [62,140,114,-98],[45,143,115,-100],[29,146,116,-103],[12,149,117,-105],[0,150,118,-107],
 [-18,153,119,-109],[-42,155,120,-111],[-68,157,122,-113],[-85,159,123,-116],[-112,161,124,-118],[-164,164,126,-120]]
 const rows=core.map(([y,w,f,b])=>{
   // Structured wool remains close at the waist; service cloth has ease
   // all round the trunk, then draws in at the leather work belt.
   const waist=bell(y-155,124),torso=smooth(445,270,y),hip=smooth(134,20,y)
   if(sec){w-=4*waist;f-=2*waist;b+=2*waist-10*hip}
   if(vest){w-=5*waist;f-=3.1*waist;b+=5*waist-11*hip}
   if(park){w+=torso*(6+12*waist);f+=torso*(5+9*waist);b-=torso*(7+9*waist)}
   if(tech){
    const gather=bell(y-23,30)
    w+=torso*(6+16*waist)-6*gather
    f+=torso*(5+8*waist)-3*gather
    b-=torso*(5+8*waist)-5*gather
   }
   return [-y,w,f,b]
 })
 function creases(x,y,front){
   let a=abs(x),sgn=x<0?-1:1
   let h=0,shade=0
   function tuck(dx,sig,amp,weight){
    const d=dx/sig
    const k=amp*weight
    h+=k*(.49*bell(d-1.35,1.3)-bell(d,.90))
    shade+=k*(.026*bell(d-1.30,1)-.043*bell(d,.86))
   }
   // Diagonal tension from the inner arm seam, terminating at darts.
   tuck(a-120-(y-308)*.254,9,3.6,bell(y-318,79))
   if(front&&tech){
    tuck(y-192+.85*(a-67),15,3.45,bell(a-60,39))
    tuck(y-136-.93*(a-43),18,2.78,bell(a-43,38))
    tuck(y-77-.52*(a-70),11,2.75,bell(a-70,36))
    shade-=.19*bell(y-267,22)*bell(x-87,27)
   }
   tuck(a-98+(y-282)*.47,11,(tech||park)?4.3:2.8,bell(y-253+sgn*9,65))
   if(front){
    const amt=sec?2.5:vest?2.05:4.9
    const level=park?3:tech?82:sec?165:102
    const reach=bell(y-level,tech?57:park?92:53)
    tuck(a-73+(y-level)*.95,16,amt,reach)
    tuck(a-57-(y-level)*.73,11,amt*.81,reach*bell(a-49,45))
    if(tech||park){
     tuck(a-100+.43*(y-142),12,3.2,bell(y-139,82))
     tuck(a-77-.28*(y-148),15,3.6,bell(y-179,51))
     tuck(y-(tech?69:-53)-.30*(a-81)+sgn*5,11,4.45,bell(a-88,55))
     tuck(y-(tech?60:-70)+.54*(a-67),10,3.6,bell(a-57,47))
     shade-=.17*bell(a-114,10)*bell(y-115,65)
     const rx=tech?51:111,ry=tech?305:423
     shade-=.29*bell(x-rx,34)*bell(y-ry,53)+.24*bell(x+(tech?73:86),41)*bell(y-(tech?295:285),25)
     shade-=.16*bell(a-(park?18:5),5)*bell(y-175,184)
     if(park)shade-=.16*bell(y-321,10)
     else shade-=.24*bell(y-46,15)
    }else{
     tuck(y-211+.54*(a-34),14,2.6,bell(a-39,46))
     tuck(y-198-.53*(a-53)+sgn*8,12,2.1,bell(a-67,43))
     if(vest)tuck(y-160+.81*(a-60),14,2.5,bell(a-76,44))
     if(sec)tuck(y-185-.51*(a-84),14,2.5,bell(a-67,47))
     tuck(a-72-.12*(y-177),7,1.48,bell(y-213,121))
     shade-=.22*bell(a-(sec?48:37),15)*bell(y-385,86)
     shade-=.22*bell(x+(sec?80:85),41)*bell(y-(sec?321:338),14)
     shade-=.23*bell(y-(sec?132:133),10)*bell(a-93,38)
     if(sec)shade-=.16*bell(y-100,19)
     shade-=.21*bell(a-(sec?65:48),7)*bell(y-373,55)
     shade-=.18*bell(a-88,38)*bell(y-(sec?23:122),10)
    }
    // Keep the fly and pocket edges above the cloth field.
    let keep=smooth(8,33,a)
    if(tech)keep*=1-.74*bell(y-345,13)
    if(park)keep*=1-.86*bell(y-337,22)
    h*=keep;shade*=.56+.44*keep
   }else{
    tuck(a-58+(y-200)*.26,12,2.55,bell(y-187,92))
    tuck(a-103-(y-217)*.24,11,3.47,bell(y-268,105))
    tuck(y-133+.56*(a-109),17,tech||park?4:2.1,bell(a-84,79))
    if(tech||park)tuck(y-76-.31*a,16,3.66,bell(a-65,89))
    h+=6.6*bell(a-61,42)*bell(y-345,90)-2.38*bell(a,11)*bell(y-307,112)
    shade-=.165*bell(a,6)*bell(y-205,200)
   }
   return [h,shade]
 }
 function fr(x,y,p){
  const [,r,f,b]=section(rows,-y),ca=sqrt(max(0,1-(x/r)**2))
  return mix(b,f,.5+.5*pow(ca,.78))+p*smooth(.01,.44,ca)
 }
 c.P=(x,y,d=0)=>V(x,y,fr(x,y,creases(x,y,true)[0])+d)
 c.tunic=(color,{hem})=>{
   const gridRows=rows.filter(([h])=>h< -hem-3)
   for(let y of [hem+2,hem,hem-.7]){
    const [,w,f,b]=section(rows,-y),k=y<hem?2.75:0
    gridRows.push([-y,w-k,f-k,b+k])
   }
   let mesh=loft(c.upper,mat(0xffffff,.895,0,{side:T.DoubleSide}),gridRows,48,(q,a,i,h,x,z)=>{
    const y=-h,ca=cos(a),sa=sin(a),front=ca>=0
    const [ease,ink]=creases(x,y,front)
    if(front)q[2]=fr(x,y,ease)
    else q[2]+=ease*ca
    const side=bell(ca,.45)
    const tension=(tech||park?4.2:1.4)*sin((y+7*sa)/24)*bell(y-120,119)
    q[0]+=sa*side*(ease*.54+tension)
    const drop=smooth(hem+48,hem+3,y)
    if(vest)q[1]+=drop*max(ca,0)*(22*bell(x,22)-18*bell(abs(x)-41,29))
    if(park||tech)q[1]+=drop*2.6*sin(a*5+.38)
    const fabricMain=(park||tech)?1.02:.974
    const v=fabricMain+.046*ca+.033*cos(a*5)-.215*side*bell(y-307,112)-.107*side
     -.17*bell(y-476,43)*bell(x,79)-.10*bell(y-hem,10)+ink*(front?(tech||park?1.54:1.21):.84)+.008*ease
    q[5]=col(color).multiplyScalar(max(.36,v))
   },0,0)
   darkOutline(mesh,1.31,0x292527)
   return mesh
 }
}
// Department security. The tailoring is taken from the supplied uniform,
// fitted on the men's block. All measurements are local millimetres.
ROLES.security={
 name:'보안',action:'순찰하며 주변 살피기',duration:1.12,walk:true,
 coat:0x39393f,sleeve:0x39393f,pants:0x333337,shoe:0x272529,
 dress(c){
  if(!c.lod)cutOuterwear(c)
  const {upper:p,head,P,lod}=c,hi=lod===0,detail=lod<2,N=(a,b,d)=>[a,b,d][lod]
  const coat=c.tunic(this.coat,{hem:-108,fit:.38})
  const cloth=x=>mat(x,.94,0,{side:T.DoubleSide})
  const crease=cloth(0x222128),lapel=cloth(hi?0x48484c:0x414147),lapelTop=cloth(hi?0x515057:0x48474d),shirt=cloth(0xfff6e6)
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
   if(y<-39)q.setY(i,y+smooth(-39,-106,y)*(11*(x/162)**2+(z>0?40:9)*bell(x,hi?25:21)))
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
  panel(cloth(hi?c.head.userData.faceTraits.skin:0xf2c5a7),hi?[[502,-26,26,-5,-5],[483,-22,22],[465,-12,12],[454,-1,1]]:[[495,-39,39,-10,-10],[488,-39,39],[476,-35,35],[462,-21,21],[449,-2,2]],1,7,1)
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
  const badge=place(group(p,'Enamel · gilt edge'),P(-80,337,hi?9:12))
  badge.rotation.set(hi?.11:.184,hi?-.365:-.43,.046,'YXZ')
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
   return [((hi?134:141)+off)*sin(a),y-4*max(0,ca),13+((hi?110:114)+off)*Math.sign(ca)*abs(ca)**(ca>0?.77:1)]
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
