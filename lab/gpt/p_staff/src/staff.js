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
  const rows=profile.filter(([h])=>h< -hem-3)
  for(let y of [hem+2,hem,hem-.7]){
    let [,r,f,b]=section(profile,-y)
    rows.push([-y,r-(y<hem?2.4:0),f-(y<hem?2.4:0),b+(y<hem?2.4:0)])
  }
  let mesh=loft(c.upper,mat(0xffffff,.91,0,{side:T.DoubleSide}),rows,[48,24,12][c.lod],(q,a,i,h,x,z)=>{
   const ca=cos(a),sa=sin(a),u=-h,level=bell(u-120,142)
   if(ca>=0)q[2]=c.P(x,u).z
   else q[2]+=(-9*bell(abs(x)-62,39)*bell(u-344,100)+3*bell(x,14)*bell(u-315,139)+7*bell(u-170,80))*smooth(.08,-.8,ca)
   let fold=1.16*sin(a*12+.24*sin(h/38))*level+1.2*sin(a*15)*bell(u-155,36)
   q[0]+=fold*sa;q[2]+=fold*ca
   q[5]=col(color).multiplyScalar(.91+.06*ca+.045*cos(9*a)+.031*fold-.09*bell(u-95,53)*(1-fit)-.12*bell(u-486,80))
  },0,0)
  if(!c.lod)darkOutline(mesh,1.38,0x30272a)
  return mesh
 }
}
function workShoe(id,r,lod,side){
 if(r.skirt||id==='brand')return makePumps(side,lod)
 const g=group(null,'shoe'),n=[24,12,7][lod],boot=['park','tech','cleaner','cook'].includes(id),train=id==='cinema'
 const upper=mat(r.shoe,boot?.81:.56),base=mat(train?0xf9f6ef:0x252328),trim=mat(train?0xc6bdaf:0x17171c),thread=mat(train?0xece3d7:0x4d4543)
 function layer(m,rows){
  let mesh=loft(g,m,rows,n,(q,a,i,h,x,z)=>{
   let front=smooth(3,170,z)
   q[0]+=side*(-13*front+6*bell(z-23,49))
   q[0]*=1-.14*bell(z+41,49)
  },0,0)
  if(!lod)darkOutline(mesh,1,0x262125)
  return mesh
 }
 layer(base,[[69,51,168,-74],[72,53,171,-78],[85,54,172,-78],[92,51,169,-76],[95,48,166,-72],[95,.1,52,51]])
 layer(upper,[[-(boot?91:18),44,52,-52],[-4,48,67,-59],[16,50,85,-66],[33,51,114,-71],[45,53,145,-73],[51,53,164,-74],[62,53,170,-75],[72,52,169,-75]])
 if(lod<2){
  const row=[[1,11,73],[19,21,91],[26,27,102],[34,37,121],[44,44,139]]
  for(let j=1;j<5;j++){
    let [,y,z]=row[j]
    rope(g,thread,[[-22,-y-2,z-4],[0,-y+4,z+3],[22,-y+1,z-5]],train?3:1.9,5,4)
  }
  rope(g,trim,[[-45,-57,105],[-32,-47,119],[0,-39,127],[30,-46,118],[43,-57,103]],1.25,10,4)
  if(!lod)batchRigid(g)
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
    const spread=job.skirt?46:id==='brand'?64:id==='cinema'?66:79
    shoe.position.set(s*(pace?65:spread),heel+lift*21,-10+swing*step+pitch*93)
    shoe.rotation.set(pitch,(pace?.045:job.skirt?.26:.113)*s,0,'YXZ')
    const h=hip.clone().add(V(s*69,pace?-23:-4,s*phase*14-7)),b=shoe.position
    const joint=chain(h,b,396,348,V(.024*s,0,1))
    joint.z=mix((h.z+b.z)*.5,joint.z,pace?.78:.22)
    joint.x=mix(joint.x,(h.x+b.x)*.5,.35)
    shell.push(move(h,joint,b,upper));knees.push(joint)
    const start=W(s*145,381,-24),w=s*phase
    let swingArm=pace?-.24*w+.07:0,fore=pace?.158-.31*w:.12
    const wrist=W(s*(pace?187:185),381-246*cos(swingArm)-240*cos(fore),-17+248*sin(swingArm)+240*sin(fore))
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
   const outer=159+(id==="brand"?32:id==="desk"?21:18)*folded-18*smooth(86,172,elbow.z)
   elbow.x=s*max(outer,elbow.x*s)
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

