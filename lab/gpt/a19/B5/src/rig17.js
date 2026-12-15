// R17 rig. Local coordinates in m. Left is +X, forward is +Z. Angular input in radians.
function rig17(T,c,guard,wake=()=>{},moved=()=>{}){
 const s=c.spec, uniforms=c.mat[0].uniforms, parts=uniforms.joints17.value
 const V=(...p)=>new T.Vector3(...p),M=()=>new T.Matrix4()
 const driverSide=s.side||1
 let clearance=s.maxAngle,blink=0,driver=null,travel=0,steer=0,rim=0,progress=null,paint=0
 const caps={doors:!s.noOpen,boarding:!s.noBoard,steeringWheel:!!s.parts[7],
   indicators:!!(s.lights[4]&&s.lights[5]),reverse:!!s.lights[6],
   headlights:!!s.lights[1],tail:!!(s.lights[7]||s.lights[2]),brake:!!(s.lights[3]||s.lights[7])}
 const lights={head:false,tail:false,brake:false,reverse:false,left:false,right:false,hazard:false}
 const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),signAxis=V(0,1,0),roll=V(1,0,0),rot=M(),off=M()
 const id=()=>M().identity()
 function pivot(k,p,axis,angle,spin){
  const m=parts[k];m.makeTranslation(p[0],p[1],p[2])
  if(angle)m.multiply(rot.makeRotationAxis(axis,angle))
  if(spin)m.multiply(rot.makeRotationAxis(roll,spin))
  m.multiply(off.makeTranslation(-p[0],-p[1],-p[2]))
 }
 function wheels(){
  const wb=c.front-c.rear
  s.wheels.forEach((w,i)=>{
   const angle=i>1?0:Math.atan2(wb*Math.sin(steer),wb*Math.cos(steer)-w[0]*Math.sin(steer))
   pivot(i+3,w,signAxis,angle,(travel/w[3])%(2*Math.PI))
   if(i<2)pivot(i+8,w,signAxis,angle,0)
  })
  if(caps.steeringWheel)pivot(7,s.wheel,V(...s.steerAxis||[0,0,1]).normalize(),rim,0)
  if(driver&&progress===1)driver.pose(progress,driverSide,0,rim)
 }
 function door(side,value,owned=false){
  if(!caps.doors||!Number.isFinite(value)||(side!==-1&&side!==1))return 0
  if(!owned&&guard.inspect(c).boarding)return guard.angle(c,side)
  const a=guard.door(c,side,clamp(value,0,s.maxAngle)),axis=V(...s.axis||[0,-1,0])
  axis.y*=side;axis.z*=side
  const p=s.hinge.slice();p[0]*=side
  pivot(side===1?1:2,p,axis.normalize(),a)
  wake(c);return a
 }
 function setPaint(i){
  if(typeof i==='string')i=c.colors.findIndex(x=>x[0]===i)
  if(!Number.isInteger(i)||!c.colors[i])return false
  paint=i;c.finish=c.colors[i][0];c.paint=parseInt(c.colors[i][1],16)
  uniforms.color17.value.set((c.paint>>16)/255,((c.paint>>8)&255)/255,(c.paint&255)/255)
  uniforms.flake17.value=/metallic|silver|arg[e]nt|borealis|eleos|solarbeam/i.test(c.finish)?1:.1
  wake(c);return true
 }
 function beat(t){
  const on=t%1<.49
  const v=uniforms.switch17.value
  v.set(+lights.head,+lights.tail,+lights.brake,+lights.reverse)
  uniforms.flash17.value.set(+(on&&(lights.hazard||lights.left)),+(on&&(lights.hazard||lights.right)))
 }
 function setLights(values={}){
  const refused=[]
  for(const key in values)if(Object.hasOwn(lights,key)){
   if(values[key]&&((key==='reverse'&&!caps.reverse)||(['left','right','hazard'].includes(key)&&!caps.indicators))){refused.push(key);continue}
   lights[key]=!!values[key]
  }
  beat(blink);wake(c);return refused
 }
 function setSteering(a){
  if(!Number.isFinite(a))return false
  steer=clamp(a,-.565,.565);rim=-steer*13.2
  wheels();wake(c);return true
 }
 function setDistance(d){
  if(!Number.isFinite(d)||!guard.canDrive(c))return false
  travel=d;wheels();wake(c);return true
 }
 function moveTo(x,z,yaw=c.node.rotation.y,distance){
  const old=c.node.position.clone(),a=c.node.rotation.y
  if(!guard.move(c,x,z,yaw))return false
  const dx=x-old.x,dz=z-old.z
  travel+=Number.isFinite(distance)?distance:Math.hypot(dx,dz)*(dx*Math.sin(a)+dz*Math.cos(a)<0?-1:1)
  wheels();moved(c,old);wake(c);return true
 }
 function setBoarding(t){
  if(!caps.boarding)return false
  // null removes the actor and releases a reserved sector.
  if(t===null){
   if(driver)driver.root.visible=false
   if(progress!==null)door(driverSide,0,true)
   guard.setBoarding(c,false);progress=null;wake(c);return true
  }
  if(!Number.isFinite(t)||t<0||t>1)return false
  if(t<1&&!guard.inspect(c).boarding){
   if(guard.angle(c,-driverSide)>0)return false
   clearance=s.maxAngle
   if(!guard.setBoarding(c,true,driverSide,clearance)){
    let low=0,high=s.maxAngle
    for(let i=0;i<9;i++){
     const mid=(low+high)/2
     if(guard.canOpen(c,driverSide,mid))low=mid;else high=mid
    }
    clearance=low-(s.bay==='E-15'?.004:.023)
    if(clearance<(s.axis?s.maxAngle*.91:s.bay==='E-15'?.77:.71)||!guard.setBoarding(c,true,driverSide,clearance))return false
   }
  }
  const step=(a,b)=>{let x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
  const target=clearance*(step(.31,.47)-step(.76,.95))
  const a=door(driverSide,target,true)
  if(Math.abs(a-target)>.0001)return false
  if(!driver)driver=makeDriver17(T,c.node,s)
  driver.root.visible=true
  driver.pose(t,driverSide,a,rim);progress=t
  if(t===1)guard.setBoarding(c,false)
  wake(c);return true
 }
 function state(){return {bay:c.bay,paint,color:c.finish,travel,steer,steeringWheel:rim,lights:{...lights},...guard.inspect(c),progress,position:c.node.position.toArray(),yaw:c.node.rotation.y}}
 function dispose(){driver?.dispose();driver=null}
 function tick(t){blink=t;if(lights.left||lights.right||lights.hazard)beat(t)}
 return {bay:c.bay,capabilities:Object.freeze(caps),name:c.name,colors:c.colors.map(p=>p[0]),swatches:c.colors.map(p=>p[1]),side:driverSide,maxAngle:s.maxAngle,
   setPaint,setSteering,setDistance,setLights,moveTo,setBoarding,setSeated:on=>setBoarding(on?1:null),
   setDoorAngle:(side,radians)=>door(side,radians),setOpen:(side,fraction)=>door(side,fraction*s.maxAngle),
   canDrive:()=>guard.canDrive(c),canOpen:(side=1,a=s.maxAngle)=>caps.doors&&guard.canOpen(c,side,a),
   state,tick,dispose}
}

