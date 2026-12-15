function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
// The sleeve has a clipped crown and a continuously turning centre line.
// t runs from shoulder 0 through elbow 1 to wrist 2. Samples are concentrated
// at the bend so the radius can change without a knee in the silhouette.
const sleeveProfile=[
 [-.195,1,1],[-.183,17,25],[-.157,26,40],[-.111,32,49],[-.051,36,54],
 [0,38,56],[.081,39,58],[.17,39,58],[.29,38.7,56],[.41,38,54],
 [.53,37.5,52.8],[.62,38.2,52],[.685,39.2,51.7],[.738,40,51.3],
 [.783,41,50.8],[.825,41.4,50.3],[.864,42.1,49.9],[.901,42.4,49.6],
 [.935,42.7,49.3],[.969,43,49.2],[1,43.5,49.2],[1.031,43.8,49.3],
 [1.065,44,49.3],[1.103,44,49],[1.144,43.6,48.3],[1.19,43,47.7],
 [1.241,42,46.7],[1.295,41.3,46],[1.363,40,44.7],[1.45,39,43.5],
 [1.57,37.5,41.9],[1.71,36.1,40.2],[1.84,35.2,39.1],[1.925,35,38.8],
 [1.968,35,38.9],[1.988,35.5,39.2],[1.997,35,38.9],[2,33,36.9],[2,27,30],[2,.2,.2]]
// 2d. Preserve the tailored crown. The cloth is under light tension all the
// way from the bicep to the cuff. No ring at the elbow, no extra piping.
for(const row of sleeveProfile){
 const t=row[0]
 if(t<=.081){
  row[1]*=.950;row[2]*=.839
 }else if(t<2){
  const k=(t-.081)/1.919
  row[1]=37.05-7.63*k+.68*Math.sin(Math.PI*k)
  row[2]=48.66-15.62*k+.68*Math.sin(Math.PI*k)
 }else{
  row[1]*=.888;row[2]*=.884
 }
}
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
// Slightly leaner knee and calf, blending into the unchanged loafer opening.
for(const q of legProfile){
 const t=q[0],k=smooth(.6,1,t)*smooth(1.99,1.72,t)
 q[1]*=1-.083*k;q[2]*=1-.068*k
}
function limb(parent,lod,side,arm){
 let near=!lod,middle=lod===1,N=arm?[24,12,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D:(arm?(middle?[0,3,5,8,11,14,17,20,23,26,29,31,34,37,39]:[1,6,10,15,20,25,30,37]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   // Long, low contrast thread shading follows the grain rather than the joint.
   let val=.856+.059*cos(3*a+.12*t)+.018*sin(4*a-.38*t)
   val*=1-.075*smooth(1.87,2,t)
   c=col(0x414148).multiplyScalar(t===2&&r<28?.33:val)
  }else{
   c=col(0xf4c9b2).lerp(col(0xffe2c9),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(near)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position,albedo=mesh.geometry.attributes.color
 att.setUsage(T.DynamicDrawUsage)

 let cuff
 if(arm&&lod<2){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,cream,0,1,0,27,27,11,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;i<3;i++){
    let b=sphere(cuff,shadowCloth,side*(28.0+i*.14),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
   batchRigid(cuff)
  }
 }
 return function(a,b,c){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   // Integrate a smoothly eased rotation. The joins have zero curvature,
   // the inside radius stays open, and the end tangents stay on the arm bones.
   const la=a.distanceTo(b),lb=b.distanceTo(c),turn=Q().setFromUnitVectors(u,v)
   const angle=arm?Math.acos(Math.max(-1,Math.min(1,u.dot(v)))):0
   const reach=arm?Math.min(la,lb)*(.59+.17*smooth(.65,2.32,angle)):0
   const phase=x=>x<.2?x*x/.32:x>.8?1-(1-x)*(1-x)/.32:(x-.10)/.8
   let curve
   if(arm){
    const n=40,base=b.clone().addScaledVector(u,reach),steps=[V(0,0,0)]
    let integral=V(0,0,0),delta=Q()
    for(let k=0;k<n;k++){
     delta.identity().slerp(turn,phase((k+.5)/n))
     integral.add(u.clone().applyQuaternion(delta));steps.push(integral.clone())
    }
    const scale=reach*u.clone().add(v).length()/integral.length()
    curve=(t,p,axis,lateral)=>{
     const x=sat(.5+(t-1)*(t>1?lb:la)/(2*reach))
     if(x>0&&x<1){
      const r=n*x,k=Math.min(n-1,Math.floor(r))
      p.copy(base).addScaledVector(steps[k],-scale*(1-r+k)).addScaledVector(steps[k+1],-scale*(r-k))
     }
     delta.identity().slerp(turn,phase(x))
     axis.copy(u).applyQuaternion(delta);lateral.copy(xu).applyQuaternion(delta)
    }
   }
   const continuous=[]
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     curve(t,center,ax,right)
     // Sink the crown into the inclined armhole and let the cloth fall from it.
     const ease=1-smooth(.01,.57,t)
     if(t<=0){
      const rise=[87,85,82,77,65,43][sleeveProfile.findIndex(r=>r[0]===t)]
      const breadth=[119,140,157,171,176,178][sleeveProfile.findIndex(r=>r[0]===t)]
      center.copy(a).addScaledVector(Y,rise).addScaledVector(X,side*(breadth-r-145))
     }
     if(t>0&&t<.5){center.x-=side*3.5*ease;center.y+=43*(1-smooth(0,.32,t))}
     ax.lerp(Y,ease*.80).normalize()
     right.lerp(X,ease*.84).normalize();out.copy(right).cross(ax).normalize()
     right.copy(ax).cross(out).normalize()
     continuous.push([right.clone(),out.clone(),ax.clone()])
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dx=r*sa,dz=h*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(!arm&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.67).add(V(39*sa,6,41*ca)),blend)
     }
     if(arm&&t<.28){
      // Shallow set-in armhole: the upper seam rolls gently in profile.
      const cap=1-smooth(-.165,.26,t)
      q.z+=13*cap
      q.y-=(side*dx*.08+ca*ca*8)*cap
     }

     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }

   att.needsUpdate=true;mesh.geometry.computeVertexNormals()
   if(arm){
    const normals=mesh.geometry.attributes.normal
    const smoothNormal=V(0,0,0),base=V(0,0,0)
    for(let i=0;i<rows.length;i++){
     const [t,r,h]=rows[i],alpha=smooth(.14,.53,t)*(1-smooth(1.92,2,t))
     if(!alpha)continue
     const [X,Z,Y]=continuous[i]
     for(let j=0;j<N;j++){
      const an=tau*j/N,sn=sin(an),cs=cos(an)
      smoothNormal.copy(X).multiplyScalar(sn/r).addScaledVector(Z,cs/h).normalize().addScaledVector(Y,-(.016+.016*cs*cs)).normalize()
      const id=i*N+j
      base.fromBufferAttribute(normals,id).lerp(smoothNormal,alpha).normalize()
      normals.setXYZ(id,base.x,base.y,base.z)
     }
    }
    normals.needsUpdate=true
   }
   return att
 }
}
function makePerson(lod=0){
 const person=group(null,'AN’S · sales'),upper=group(person,'spine'),coat=makeSuit(lod),skirt=makeSkirt(lod),head=makeHead(lod)
 if(lod<2){batchRigid(head);batchRigid(coat)}
 upper.add(coat,head);person.add(skirt)
 let arms=[],legs=[]
 for(let s of [-1,1]){
  let hand=lod===2?farHand(s):makeHand(T,s,lod),shoe=lod===2?farShoe():makeShoe(T,s,lod)
  person.add(hand,shoe)
  arms.push({s,hand,move:limb(person,lod,s,true)})
  const sole=[]
  shoe.traverse(o=>{
   if(!o.isMesh)return
   let pos=o.geometry.attributes.position
   for(let j=0;j<pos.count;j++)if(pos.getY(j)<-61)sole.push([pos.getY(j),pos.getZ(j)])
  })
  legs.push({s,shoe,sole,move:limb(person,lod,s,false)})
 }
 const rad=PI/180
 // One millimetre per model unit. Cycles return to a resting pose before wrapping.
 function update(mode,time){
  const walk=mode==='walk',bow=mode==='bow',guide=mode==='guide',stock=mode==='stock'
  const t=time%sizes[mode],cycle=Math.floor(time/sizes[mode]),breathe=sin(tau*time/4.6)
  const ramp=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
  const bend=bow?ramp(.50,.90,1.20,1.80):0
  const greet=guide?ramp(.50,1.20,2.70,3.30):0
  const attend=guide?ramp(.50,.92,2.12,2.55):0
  const reach=stock?ramp(.55,1.15,2.63,3.23):0
  const track=stock?ramp(.25,.91,2.60,2.90):0
  const grasp=stock?ramp(1.20,1.40,2.22,2.52):0
  const close=stock?ramp(.9,1.19,2.53,2.8):0
  const lift=stock?ramp(1.40,1.64,1.98,2.21):0
  const shift=stock?smooth(1.53,2.09,t):0, back=!!(cycle%2)
  const jar=V(mix(-202,-65,back?1-shift:shift),973+lift*25,345)
  // 540 mm between successive footfalls, exactly 1040 ms between same-foot strikes.
  const q=walk?t/sizes.walk:0,sw=walk?cos(q*tau):0,stride=walk?sin(q*tau):0
  let transfer=walk?15*sin(tau*(q-.026)):mode==='idle'?9.5*sin(tau*t/6.4):0
  let hipY=walk?848-14*sw*sw:846-abs(transfer)*.14
  let hip=V(transfer+4*greet-4*reach,hipY,-45*bend)
  upper.position.copy(hip)
  let shoulderYaw=.065*sw+.10*greet-.10*track
  upper.rotation.set(15*rad*bend+.122*track+.019*(+walk)+(bow?0:breathe*.002),shoulderYaw,-.0011*transfer-.02*greet,'YXZ')
  coat.scale.set(1+.0013*breathe,1+.0033*breathe,1+.008*breathe)
  head.position.set(0,544+1.35*breathe,-15)
  const gaze=guide?25*rad*attend:stock?atan2(jar.x+5,345)*track:0
  // Cancel the shoulder turn in world space. Look at the customer on both sides of the gesture.
  const face=Q().setFromEuler(new T.Euler((bow?15*bend:walk?1.9:stock?3+34*track:1.75)*rad,gaze,0,'YXZ'))
  head.quaternion.copy(upper.quaternion).invert().multiply(face)
  skirt.position.copy(hip);skirt.rotation.y=-.055*sw+.034*greet-.082*reach
  skirt.userData.move(sw,abs(stride),.35*stride+track*.4)
  let knees=[],shell=[]
  let parts={jar,grasp,lift,shift,reach,close,bend,greet,hips:hip,wrists:[],feet:[],elbows:[]}
  for(let {s,shoe,sole,move} of legs){
   let f=walk?(q+(s===1?0:.5))%1:0
   // Toe-off follows a short double-support interval. Rotate around the grounded toe.
   let d=walk?f<.535?1-4*f:mix(-1.14,1,smooth(.535,1,f)):0
   let air=walk&&f>.535?sin(PI*(f-.535)/.465):0
   let kick=walk?(.305*smooth(.365,.595,f)*(1-smooth(.61,.854,f))-.098*bell(f-.919,.046)*smooth(1,.973,f)):0
   let shoeZ=walk?d*270:-9
   let heel=95
   if(walk&&abs(kick)>.00001){
    heel=0
    for(let [y,z] of sole)heel=max(heel,sin(kick)*z-cos(kick)*y)
    shoeZ+=95*sin(kick)+(kick>0?132:-41)*(1-cos(kick))
   }
   shoe.position.set(s*(walk?38:46),heel+air*23,shoeZ)
   shoe.rotation.set(kick,(walk?.035:.26)*s,0,'YXZ')
   let h=hip.clone().add(V(s*67,walk?-36:-6,s*sw*13-(walk?22:0))),b=shoe.position
   let knee=chain(h,b,walk?383:399,walk?342:347,V(.024*s,0,1))
   if(walk){
    // Flex through toe-off instead of pushing the kneecap forward as the foot passes.
    // Heel and toe paths stay locked to the 540 mm stride.
    const phase=2*PI*f
    const kz=10+104*cos(phase+.57)+31*sin(phase+.57)**2
    const line=mix(h.z,b.z,.52)
    let straight=.5*(line+kz+Math.hypot(line-kz,14))
    const excess=straight-128
    knee.z=straight-.5*(excess+Math.hypot(excess,18))
    const shin=347
    knee.y=b.y+sqrt(max(1,shin*shin-(knee.z-b.z)**2-(knee.x-b.x)**2))
    knee.y=mix(knee.y,h.y-sqrt(max(1,391**2-(knee.z-h.z)**2-(knee.x-h.x)**2)),.36)
   }
   knees.push(knee.clone().sub(hip))
   shell.push(move(h,knee,b));parts.feet.push(b.toArray())
  }
  let W=(x,y,z)=>V(x,y,z).applyQuaternion(upper.quaternion).add(hip)
  skirt.userData.fit(knees,walk,upper.rotation.x,shell,hip);parts.knees=knees
  for(let {s,hand,move} of arms){
   const a=W(s*145,381,-24),top=s===-1
   let target=W(s*61,18+(top?4:-3),top?183:146)
   let Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(top?-.105:.045,-s*.025,-s*.888,'ZXY')))
   let curl=.4,spread=0,pole=V(.25*s,-.96,-.62),rest=1,pinch=0,override
   if(walk){
    const l=-s*sw,theta=(3+15*l)*rad
    const elbowFlex=(12.5+7.5*l)*rad
    // Shoulder-to-hand swing. Offset the elbow by half of the natural flex.
    const f1=theta-elbowFlex*.5, f2=theta+elbowFlex*.5
    const dx=26*s
    const sweep=-16+247*sin(f1)+240*sin(f2)
    // Nominal wrist line 165. Clear jacket and curled fingertips in the passing phase.
    const clearance=1-smooth(37,115,abs(sweep))
    target=W(s*(175+23*clearance),381-251*cos(f1)-244*cos(f2),sweep)
    override=W(145*s+dx*.5+11*s*clearance,381-251*cos(f1),-24+251*sin(f1))
    // Local -Z is the palm; after the anatomical quarter-turn the thumb points forward.
    Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-f2+.035,s*(PI/2-.12),(.12+.17*clearance)*s,'XZY')))
   }else if(guide&&s===1){
    let elbow=V(288,1053,55),r=V(519,1028,173)
    const v=V(.91,.095,.41).normalize(),n=V(-.43,1,.79).normalize(),x=v.clone().cross(n).normalize()
    const goal=basis(x,v.clone().negate(),x.clone().cross(v).negate())
    target.lerp(r,greet).addScaledVector(V(0,42,117),sin(PI*greet))
    Qw.slerp(goal,greet);curl=mix(curl,.04,greet);rest=1-greet
    override=chain(a,target,248,240,pole).lerp(elbow,smooth(.67,1,greet))
   }else if(stock&&s===-1){
    // Thumb and fingertips surround the jar. The palm stays clear of the cylinder.
    const rot=basis(Y,V(0,0,-1),V(-1,0,0))
    const pos=jar.clone().sub(V(0,-55,-50.5).applyQuaternion(rot)).add(V(-52*(1-close),0,-20*(1-close)))
    target.lerp(pos,reach).addScaledVector(V(-147,120,-24),sin(PI*reach))
    Qw.slerp(rot,reach);rest=1-reach;pinch=grasp
    curl=mix(.4,.35+.35*grasp,reach)
    pole=V(-.25,-1,-.11)
   }else if(stock&&s===1){
    target.lerp(V(141,1029,215),reach).addScaledVector(V(25,85,-10),sin(PI*reach))
    Qw.slerp(Q().setFromEuler(new T.Euler(-1.15,.09,.018,'XYZ')),reach)
   }else if(guide&&s===-1){
    target.lerp(W(-63,32,145),greet)
   }
   if(!walk&&!guide&&!stock)target.y+=breathe*1.1
   let joint=override||chain(a,target,248,240,pole)
   if(!override){
    const quiet=stock?1-reach:guide?1-greet:1
    joint.x+=s*2*quiet
   }
   move(a,joint,target)
   hand.position.copy(target);hand.quaternion.copy(Qw);hand.userData.pose(curl,spread,rest,pinch)
   parts.wrists.push(target.toArray());parts.elbows.push(joint.toArray())
   if(s===-1)parts.hold=target.clone().add(V(0,-55,-50.5).applyQuaternion(Qw)).distanceTo(jar)
  }
  person.userData.parts=parts;return parts
 }
 person.userData={update,lod,head,upper,arms,legs};update('idle',0)
 return lod===2?compactFigure(person):person
}
const sizes={idle:6.4,walk:1.04,bow:3.15,stock:4.5,guide:4.10}

