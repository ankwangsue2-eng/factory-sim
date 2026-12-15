// AN'S / STAFF. Right-handed coordinates, +Z faces the visitor. Dimensions in mm.
const ROLES={}, ORDER=['brand','desk','security','cleaner','tech','valet','park','cook','cinema','office']
const FIT={ // shoulder/chest width, height, body depth, head size relative to the women's block
 brand:[.972,1.041,.938,1],desk:[1,1.012,.99,.985],security:[1.246,1.147,1.12,1.045],
 cleaner:[1.07,.982,1.09,1.035],tech:[1.23,1.093,1.14,1.051],valet:[1.172,1.117,1.04,1.02],
 park:[1.179,1.065,1.104,1.052],cook:[1.133,1.055,1.075,1.028],
 cinema:[.955,1,.949,.982],office:[1.132,1.108,1.006,1.026]}
function tailor(c){
 let profile=[]
 c.P=(x,y,d=0)=>{
   let [,r,f,b]=section(profile,-y),ca=sqrt(max(0,1-(x/r)**2))
   return V(x,y,mix(b,f,.5+.5*pow(ca,.77))+d)
 }
 c.tunic=(color,{hem=-75,fit=1}={})=>{
  const cut=[[492,47,42,-57],[488,65,52,-60],[477,114,62,-74],[462,148,76,-83],[420,151,88,-93],[381,151,97,-96],[350,146,114,-99],[305,140,121,-102],[241,124,117,-92],[175,112,110,-83],[116,118,110,-84],[45,140,117,-101],[0,151,119,-106],[-85,159,121,-115],[-160,163,123,-119]]
  profile=cut.map(([y,w,f,b])=>{
    let k=(1-fit)*bell(y-174,158)
    return [-y,w+18*k,f+7*k,b-7*k]
  })
  const custodian=!c.lod&&c.id==='cleaner'
  if(custodian)profile=[
   [496,48,43,-58],[490,60,49,-63],[479,90,59,-75],[465,128,68,-85],
   [449,147,75,-94],[421,149,87,-106],[398,148,97,-111],[369,143,109,-114],
   [345,139,119,-113],[322,137,126,-110],[299,136,132,-107],[278,134,134,-106],
   [247,132,131,-102],[215,129,123,-101],[192,127,119,-100],[175,127,117,-98],
   [163,128,117,-98],[153,130,117,-97],[144,132,116,-97],[137,132,116,-96],
   [131,128,113,-94],[125,123,108,-90],[120,121,104,-86],[100,121,104,-86],
   [78,124,106,-85],[50,129,108,-88],[27,134,106,-102],[0,140,108,-110],
   [-45,149,109,-120],[-78,151,111,-126],[-98,150,111,-126],[-122,150,111,-129]].map(([y,...p])=>[-y,...p])
  const counter=!c.lod&&['cook','cinema'].includes(c.id)
  if(counter){
   const chef=c.id==='cook'
   profile=[[495,49,45,-60],[481,89,61,-74],[466,127,71,-82],[452,147,77,-88],
   [420,150,87,-94],[378,151,101,-100],[352,146,109,-100],[328,141,115,-99],[308,139,119,-97],
   [275,137,122,-95],[244,133,120,-94],[211,130,117,-90],[192,128,114,-88],[175,131,115,-89],
   [163,132,116,-91],[153,132,115,-90],[144,125,110,-85],[126,119,103,-81],[106,120,102,-80],
   [80,124,104,-83],[45,134,105,-96],[21,141,108,-106],[0,146,108,-110],[-55,152,109,-120],[-108,154,111,-128]]
    .map(([y,r,z,b])=>[-y,r-(chef?0:5)*bell(y-213,109),z,b])
  }
  const rows=profile.filter(([h])=>h< -hem-3)
  for(let y of [hem+2,hem,hem-.7]){
    let [,r,f,b]=section(profile,-y)
    rows.push([-y,r-(y<hem?2.4:0),f-(y<hem?2.4:0),b+(y<hem?2.4:0)])
  }
  let mesh=loft(c.upper,mat(0xffffff,.91,0,{side:T.DoubleSide}),rows,custodian?36:[48,24,12][c.lod],(q,a,i,h,x,z)=>{
   const ca=cos(a),sa=sin(a),u=-h,level=bell(u-120,142)
   if(ca>=0)q[2]=c.P(x,u).z
   else q[2]+=(-9*bell(abs(x)-62,39)*bell(u-344,100)+3*bell(x,14)*bell(u-315,139)+7*bell(u-170,80))*smooth(.08,-.8,ca)
   let fold=1.16*sin(a*12+.24*sin(h/38))*level+1.2*sin(a*15)*bell(u-155,36)
   if(counter){
    const side=smooth(47,125,abs(x)),facing=smooth(-.05,.58,ca)
    const tuck=bell(u-169,33)*smooth(141,157,u),hem=sin(17*a+.043*u+sin(5*a))*tuck
    const dart=bell(abs(x)-88-.53*(u-161),11)*bell(u-184,55)
    const armhole=bell(abs(x)-114+(u-321)*.4,12)*bell(u-323,64)
    const wave=3.5*hem-3*dart-4*armhole+1.37*sin(a*9+u*.016)*bell(u-241,110)
    q[0]+=wave*sa;q[2]+=wave*ca;q[1]+=1.9*tuck*cos(a*11)
    q[2]-=smooth(115,53,u)*smooth(.13,-.35,ca)*(21-12*smooth(0,-60,u))
    if(u<103&&ca<0)q[0]*=1+.099*smooth(103,45,u)*smooth(.12,-.43,ca)
    q[5]=col(color).multiplyScalar(max(.43,.9+.066*ca+.029*wave-.1*side-.13*dart-.13*armhole-.14*bell(u-142,12)-.17*bell(u-490,34)))
    return
   }
   if(custodian){
    // Relief is registered to the seam, the waist darts and the underarm.
    const X=abs(x),d=Math.sign(x),front=smooth(-.03,.40,ca),side=smooth(65,124,X)
    const hem=smooth(122,151,u)*smooth(300,140,u)
    const bend=bell(X-100-(u-195)*.18,10)*bell(u-195,60)
    const carry=bell(X-109+12*sin(u*.023),8.5)*bell(u-306,66)
    const darts=bell(X-72+(u-181)*.63,10)*bell(u-155,35)+.77*bell(x+20-(u-153)*.86,8)*bell(u-147,25)
    const strain=bell(X-107+(u-290)*.65,10)*bell(u-287,35)
    const pinch=bell(X-123+.14*(u-371),6)*bell(u-365,78)
    const broad=sin(a*9+sin(u*.022)*.65+.28*d)*bell(u-211,128)
    const tucked=sin(16*a-u*.027+sin(a*9)*.55)*hem
    const relief=1.72*broad+3.4*tucked-3.6*bend-(6*darts+4*carry+5.5*strain+3*pinch)*front
    const lift=hem*3*cos(9*a+u*.012)
    const f=relief*(.7+.3*front)
    q[0]+=sa*f;q[2]+=ca*f;q[1]+=lift
    if(u<115&&ca<.05){
     let k=smooth(99,49,u)*smooth(.12,-.38,ca)
     q[2]-=k*(20+2.4*cos(9*a)-11*smooth(8,-60,u));q[1]+=smooth(-53,-93,u)*(4+5*cos(a*3))
     q[0]+=k*10*sa
    }
    let shade=.913+.04*ca+.017*f-.077*bend-.054*tucked**2-.13*side*bell(u-320,100)-.11*front*(strain+carry+darts+pinch)
    shade-=.17*bell(u-122,10)+.19*bell(u-485,31)+.10*bell(u-270,19)*smooth(109,66,X)
    shade+=.046*bell(u-310,36)
    const tug=(x0,y0,w,h,r)=>bell(x-x0+(u-y0)*r,w)*bell(u-y0,h)
    shade+=front*(.123*tug(75,165,21,22,-.57)-.192*tug(86,157,11,23,-.67)
     -.195*tug(-94,181,13,43,.42)+.14*tug(-76,180,18,48,.36)-.119*tug(-44,153,9,23,.79)
     -.158*tug(48,142,10,18,-.34)-.24*tug(-119,303,8,31,.54)+.109*tug(110,309,10,47,-.46))
    if(front>0){
    const dip=bell(u-136,42)*front
    const x0=x+(u-121)*.55
    shade+=dip*(-.20*bell(x0+51,9)+.14*bell(x0+61,10)-.25*bell(x0-56,9)+.18*bell(x0-41,10))
    shade+=.068*tug(83,224,16,58,-.52)-.115*tug(99,212,12,51,-.51)
    shade-=.12*bell(u-343,13)*bell(x+78,40)
    q[2]+=3.05*dip*cos(x0*.135);shade+=dip*(.123*cos(x0*.135)+.038)
   }
   q[5]=col(color).multiplyScalar(max(.36,shade));return
   }
   q[0]+=fold*sa;q[2]+=fold*ca
   q[5]=col(color).multiplyScalar(.91+.06*ca+.045*cos(9*a)+.031*fold-.09*bell(u-95,53)*(1-fit)-.12*bell(u-486,80))
  },0,0)
  if(!c.lod&&!custodian)darkOutline(mesh,1.38,0x30272a)
  return mesh
 }
}
function workShoe(id,r,lod,side){
 if(r.skirt||id==='brand')return makePumps(side,lod)
 const g=group(null,'shoe'),n=[24,12,7][lod],boot=['park','tech','cleaner','cook'].includes(id),train=id==='cinema'
 const upper=mat(!lod&&id==="cleaner"?0x373535:r.shoe,boot?.81:.56),base=mat(train?0xf9f6ef:0x252328),trim=mat(train?0xc6bdaf:0x17171c),thread=mat(train?0xece3d7:0x4d4543)
 function layer(m,rows){
  let mesh=loft(g,m,rows,n,(q,a,i,h,x,z)=>{
   let front=smooth(3,170,z)
   if(!lod&&h<19){let f=smooth(19,-3,h);q[0]*=1-.16*f;q[2]*=1-.26*f}
   q[0]+=side*(-13*front+6*bell(z-23,49))
   q[0]*=1-.14*bell(z+41,49)
  },0,0)
  if(!lod)darkOutline(mesh,1,0x262125)
  return mesh
 }
 layer(base,[[69,51,168,-74],[72,53,171,-78],[85,54,172,-78],[92,51,169,-76],[95,48,166,-72],[95,.1,52,51]])
 layer(upper,[[-(!lod?46:boot?91:18),!lod?34:44,!lod?32:52,!lod?-32:-52],[-4,48,67,-59],[16,50,85,-66],[33,51,114,-71],[45,53,145,-73],[51,53,164,-74],[62,53,170,-75],[72,52,169,-75]])
 if(lod<2){
  const row=[[1,11,73],[19,21,91],[26,27,102],[34,37,121],[44,44,139]]
  for(let j=1;j<5;j++){
    let [,y,z]=row[j]
    rope(g,thread,[[-22,-y-2,z-4],[0,-y+4,z+3],[22,-y+1,z-5]],train?3:1.9,5,4)
  }
  rope(g,trim,[[-45,-57,105],[-32,-47,119],[0,-39,127],[30,-46,118],[43,-57,103]],1.25,10,4)
  if(!lod)batchRigid(g)
 }
 if(!lod&&id!=='cleaner'){
   const scale=['security','valet','office'].includes(id)?.866:train?.94:.969
   g.scale.set(scale,1,boot?.998:1.018)
 }
 return g
}
function makeStaff(id,lod,image){
 const job=ROLES[id],fit=FIT[id],root=group(null,id),upper=group(root,'spine'),head=staffHead(id,lod,image)
 const c={id,lod,root,upper,head,hands:{},biceps:{}}
 const [sx,sy,sz,hs]=fit
 root.scale.set(sx,sy,sz)
 upper.add(head);head.position.set(0,574,-15);head.scale.set(hs/sx,hs/sy,hs/sz)
 loft(upper,mat(col(head.userData.faceTraits.skin).multiplyScalar(.93)),[[-640,44,47,-57],[-563,42,45,-54],[-502,42,44,-52],[-481,48,46,-57],[-450,58,50,-58]],lod?12:24,null,0,0)
 const arms=[],legs=[]
 const skirt=job.skirt?makeSkirt(lod):null
 if(skirt)root.add(skirt)
 for(const s of [-1,1]){
  const hand=makeHand(T,s,lod),shoe=workShoe(id,job,lod,s)
  if(job.gloves){
    let v=hand.children[0].geometry.attributes.color
    for(let j=0;j<v.count;j++){
      const w=col(job.gloves).multiplyScalar(.8+.18*v.getX(j))
      v.setXYZ(j,w.r,w.g,w.b)
    }
  }
  if(!job.gloves){
   const c0=col(0xf8d3b9),pc=col(head.userData.faceTraits.skin),v=hand.children[0].geometry.attributes.color
   for(let j=0;j<v.count;j++)v.setXYZ(j,v.getX(j)*pc.r/c0.r,v.getY(j)*pc.g/c0.g,v.getZ(j)*pc.b/c0.b)
  }
  c.hands[s]=hand; c.biceps[s]=group(root,'upper sleeve')
  root.add(hand,shoe)
  arms.push({s,hand,move:limb(root,lod,s,true,id,job)})
  const sole=[]
  shoe.updateMatrixWorld(true)
  shoe.traverse(o=>{
    if(!o.isMesh||o.userData.ink)return
    let a=o.geometry.attributes.position
    for(let j=0;j<a.count;j++){
      let q=V().fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
      if(q.y<-67)sole.push([q.y,q.z])
    }
  })
  legs.push({s,shoe,sole,move:limb(root,lod,s,false,id,job)})
 }
 tailor(c)
 const choreo=job.dress(c)
 // Combine only inflexible surfaces. Keep all shoulder and wrist props attached to their bones.
 for(const bone of Object.values(c.hands))for(const g of bone.children)if(g.isGroup&&["leather work gloves","red signal wand","car key"].includes(g.name))batchRigid(g)
 const bundles=[head,upper,...Object.values(c.biceps)]
 for(const g of bundles){
   const b=group(g,'cloth pieces')
   for(const o of [...g.children]){
     if(o===b||o===head||o.name==="Employee ID"||o.name.includes('Apron')&&id==='cleaner')continue
     if(o.isGroup||o.isMesh&&!o.children.length&&!o.material.transparent&&!o.material.map&&!o.isSkinnedMesh)b.add(o)
   }
   if(b.children.length)batchRigid(b)
 }
 const W=(x,y,z)=>V(x,y,z).applyQuaternion(upper.quaternion).add(upper.position)
 function update(active,time){
  const dur=active?job.duration:6.4,t=time%dur,u=t/dur,a=tau*u,k=active?smooth(0,.23,u)*(1-smooth(.72,1,u)):0
  const pace=active&&job.walk,breath=sin(tau*time/4.95),phase=pace?cos(a):0
  const hip=V(pace?14*sin(a):4.8*sin(time*1.03),846+(pace?1-13*phase*phase:1.18*breath),0)
  upper.position.copy(hip);upper.rotation.set(.008+.003*breath,.065*phase,-.00056*hip.x,'YXZ')
  head.rotation.set(.033+.007*breath,-phase*.055+.026*sin(.9*time),.002*breath,'YXZ')
  const slots={}, shell=[],knees=[]
  for(const {s,shoe,sole,move} of legs){
    const f=(u+(s===1?0:.5))%1
    const swing=pace?(f<.535?1-4*f:mix(-1.14,1,smooth(.535,1,f))):0
    const lift=pace&&f>.535?sin(PI*(f-.535)/.465):0, pitch=pace?.29*smooth(.355,.60,f)*(1-smooth(.61,.85,f))-.103*bell(f-.915,.053)*smooth(1,.97,f):0
    const step=id==='cleaner'?205:266
    let heel=0
    for(const [y,z] of sole)heel=max(heel,z*sin(pitch)-y*cos(pitch))
    const spread=!lod&&!job.skirt?({brand:54,security:56,cleaner:62,tech:96,valet:58,park:95,cook:67,cinema:59,office:65}[id]||79):job.skirt?46:id==='brand'?64:id==='cinema'?66:79
    shoe.position.set(s*(pace?65:spread),heel+lift*21,-10+swing*step+pitch*93)
    shoe.rotation.set(pitch,(pace?.045:job.skirt?.26:!lod?({cleaner:.36,brand:.174,security:.16,valet:.17,park:.20,cook:.20,tech:.19,office:.18}[id]||.17):.113)*s,0,'YXZ')
    const h=hip.clone().add(V(s*69,pace?-23:-4,s*phase*14-7)),b=shoe.position
    const joint=chain(h,b,396,348,V(.024*s,0,1))
    joint.z=mix((h.z+b.z)*.5,joint.z,pace?.78:.22);if(!lod&&id==='cleaner'&&!pace){joint.z+=23; joint.x+=s*3}
    if(!lod&&!job.skirt&&!pace&&id!=='cleaner'){
     joint.z+=['tech','park','cinema'].includes(id)?16:6
     joint.x+=s*2.8
    }
    joint.x=mix(joint.x,(h.x+b.x)*.5,.35)
    shell.push(move(h,joint,b,upper));knees.push(joint)
    const start=W(s*145,381,-24),w=s*phase
    let swingArm=pace?-.24*w+.07:0,fore=pace?.158-.31*w:.12
    const wrist=W(s*(pace?187:!lod&&id==="cleaner"?194:185),381-246*cos(swingArm)-240*cos(fore),-17+248*sin(swingArm)+240*sin(fore))
    if(!lod&&['cook','park','cinema'].includes(id)&&!pace){wrist.z=id==='cook'?76:48;wrist.x=s*(id==='park'?197:id==='cook'?195:193)}
    if(!lod&&id==="cleaner"&&!pace){wrist.z=49;wrist.y=755}
    slots[s]={wrist,rot:Q().setFromEuler(new T.Euler(-fore+.03,s*(PI/2-.13),.19*s,'XZY')),curl:.4,pole:V(.21*s,-.87,-.63),rest:1,pinch:0,base:start}
  }
  if(skirt){skirt.position.copy(hip);skirt.userData.move(0,0,0);skirt.userData.fit(knees,false,0,shell,hip)}
  const f={active,t:time,u,a,k,walk:pace?sin(a):0,
   nod(x,y=0,z=0){head.rotation.set(x+.007*breath,y,z,'YXZ')},
   lean(x,y=0,z=0){upper.rotation.set(x+.003*breath,y,z,'YXZ')},
   arm(s,pt,angles,curl=.4,weight=1,pole=[s*.37,-1,-.65],rest=0,pinch=0){
    const h=slots[s];h.wrist.lerp(vec(pt),weight)
    h.rot.slerp(angles.isQuaternion?angles:Q().setFromEuler(new T.Euler(...angles)),weight)
    h.curl=mix(.4,curl,weight);h.rest=mix(1,rest,weight);h.pinch=pinch;h.pole=vec(pole)
   }}
  choreo(f)
  const wrists=[],elbows=[]
  for(const {s,hand,move} of arms){
   let {wrist,rot,curl,pole,rest,pinch}=slots[s]
   const start=W(s*145,381,-24),elbow=chain(start,wrist,248,240,pole)
   // Keep the upper arm outside the side panel.
   const folded=min(1,max(0,(163-abs(wrist.x))/96))*smooth(408,249,wrist.z)
   const outer=(!lod&&id==='cleaner'?177:159)+(id==="brand"?32:id==="desk"?21:18)*folded-18*smooth(86,172,elbow.z)
   const relaxedArm=['cook','park','tech','cinema'].includes(id)&&wrist.z<147
   elbow.x=s*max(outer+(!lod&&id!=='cleaner'?(relaxedArm?14:4):0),elbow.x*s)
   if(id==='cleaner'&&!lod&&!pace){elbow.z-=16;elbow.x=181*s}
   c.biceps[s].position.copy(start)
   c.biceps[s].quaternion.copy(lookAlong(start,elbow,Z))
   move(start,elbow,wrist)
   hand.position.copy(wrist);hand.quaternion.copy(rot)
   hand.userData.pose(curl,0,rest,pinch)
   wrists.push(wrist.toArray());elbows.push(elbow.toArray())
  }
  return {wrists,elbows}
 }
 root.userData={update,head,upper,arms,legs,id,lod};update(false,0)
 return root
}

