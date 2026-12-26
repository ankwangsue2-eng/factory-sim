function personBatch(T){
 const raw=rawBody(T),W=40,matrices=new Float32Array(ROW*W),styles=new Float32Array(20*W),solve=createRig()
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const data=floatMap(T,matrices,JOINTS*3,W)
 const u={marks:{value:surfaceMarks(T)},bones:{value:data},wardrobe:{value:styles}}
 const variants={}
 function mats(type){
   return variants[type]||(variants[type]=[0,1,2].map(i=>new T.ShaderMaterial({
    uniforms:{...u,block:{value:0}},
    defines:{...(i===0?{HIGH:1}:i===2?{FAR:1}:{}),...(type==='plain'?{PLAIN:1}:type==='ids'?{IDPASS:1}:{})},
    vertexShader:vertexPerson,fragmentShader:fragmentPerson,side:T.FrontSide,
    depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    toneMapped:false
   })))
 }
 const mesh=new T.InstancedMesh(raw,mats('normal'),W)
 mesh.name='AN’S • People 06';mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false
 const costs=raw.groups.map(g=>g.count/3),[full,mid,far]=costs,counts=[0,0,0]
 if(full>2400||mid>800||far>200||4*full+36*mid>40000)throw Error('LOD geometry overflow '+costs)
 mesh.onBeforeRender=(renderer,scene,camera,g,m,group)=>{mesh.count=counts[group.materialIndex]}
 const batch={mesh,full,mid,far,data,styles,matrices,solve,update,mode:'normal',freeze:false,solveCount:0}
 function update(ordered,high,time,medium=0){
    let n=ordered.length,f=n-high-medium
    let triangles=high*full+medium*mid+f*far,calls=+(high>0)+(medium>0)+(f>0)
    if(n>W||high>4||f<0||triangles>40000||calls>3)throw Error('People budget exceeded')
    const matsNow=mats(batch.mode);mesh.material=matsNow
    counts[0]=high;counts[1]=medium;counts[2]=f
    for(let j=0,end=0;j<3;j++){
       matsNow[j].visible=counts[j]>0;matsNow[j].uniforms.block.value=end;end+=counts[j]
    }
    mesh.visible=n>0;mesh.count=n
    if(n&&!batch.freeze){
      for(let j=0;j<n;j++)solve(ordered[j],time,matrices,j,styles)
      batch.solveCount+=n
      data.needsUpdate=true
    }
    return {near:high,mid:medium,far:f,triangles,calls,fullCost:full,midCost:mid,farCost:far}
 }
 return batch
}
// Contact state lives on the actor, not the visible instanced mesh. Losing a draw slot
// must never restart a stride. Coordinates are world metres until the IK pass.
// The heel is at -.0517m, the ball at +.169. The clock starts at a
// contralateral heel strike, not at toe-off. s is the leg about to leave.
function strideFoot(a,dist,dt=1/60,dx=dist*Math.sin(a.ra),dz=dist*Math.cos(a.ra),turn=0){
 const H=a.stature, seat=a.sit4||0,si=Math.sin(a.ra),co=Math.cos(a.ra)
 const forward=(a.lift5?ease4((a.left6-.94)/.67):seat)*.337*H,spd=dist/Math.max(1e-6,dt),move=spd>.19&&seat<.22
 const speed=clamp(spd/a.speed,.02,1.05),siV=dx/Math.max(dist,1e-7),coV=dz/Math.max(dist,1e-7)
 const front=clamp(siV*si+coV*co),straight=ease4((front-.44)/.52)
 const side=H*a.span*(1-.24*a.walk)
 const tx=i=>a.rx+(i?1:-1)*side*co+si*forward,tz=i=>a.ry-(i?1:-1)*side*si+co*forward
 if(!a.foot||!a.four){
   a.foot=[0,1].map(i=>({x:tx(i),y:tz(i),angle:a.ra,on:true,yaw:0,roll:0,h:0}))
   a.four={s:-1,u:0,next:a.phase>.5?1:0,rolling:false,carry:0}
   a.phase=a.four.next*.5
 }
 const q=a.four,F=a.foot, off=i=>Math.hypot(F[i].x-tx(i),F[i].y-tz(i))
 const l=Math.min(.712*H,H*a.stride*.5)*Math.sqrt(speed)
 const strideGain=move?straight*ease4((speed-.15)/.73):0
 if(q.s<0){
    const d0=off(0),d1=off(1),r0=Math.abs(arc(a.ra-F[0].angle)),r1=Math.abs(arc(a.ra-F[1].angle))
    if(!move&&Math.max(d0,d1)<.037*H&&Math.max(r0,r1)<.32){
      for(const f of F){f.roll*=Math.max(0,1-dt*17);f.yaw=arc(f.angle-a.ra);f.on=true;f.swing=-1;f.h=0}
      q.rolling=false;q.power=0;q.carry=0
      return
    }
    if(!move||!q.rolling||Math.max(d0,d1)>.41*H&&Math.abs(d0-d1)>.12*H){
      const w=d0-d1+.09*(r0-r1)
      if(Math.abs(w)>.018)q.next=w>0?0:1
    }
    const i=q.s=q.next,b=F[i],g=F[1-i]
    q.sx=b.x;q.sz=b.y;q.tx=b.x;q.tz=b.y;q.ta=q.sa=b.angle
    q.sp=b.roll;q.px=g.roll
    q.cruise=q.rolling&&move&&g.roll>.035&&straight>.62
    q.length=move?(q.cruise?l:Math.min(l,Math.max(.23*H,l*.56+dist))):.19*H
    q.ds=q.cruise?clamp(.232+.11*(1-speed)-.83*Math.max(0,l/H-.635),.16,.32):0
    q.u=q.carry||0;q.rolling=move;q.carry=0
    q.fw=forward;q.left=false
 }
 const i=q.s,s=i?1:-1,b=F[i],g=F[1-i]
 const inc=move?Math.max(dt*1.36,dist/q.length):dt*(seat>.01?4.25:4.5)
 let rate=Math.max(inc,Math.abs(turn)/.92)
 if(off(1-i)>.39*H&&(!q.cruise||straight<.7))rate=Math.max(rate,Math.min(dt*5.2,dist/Math.max(.03*H,.48*H-off(1-i))*(1-q.u)))
 q.u+=rate
 const u=Math.min(1,q.u)
 if(!move||straight<.3){q.ds=Math.min(q.ds,Math.max(0,u-.06));q.cruise=false}
 const v=clamp((u-q.ds)/(1-q.ds)),sw=ease4(v)
 const power=q.power=q.cruise?a.walk*strideGain:0
 q.tempo=u>=1?0:u;q.leader=u>=1?i:1-i
 // Forecast a footfall relative to the hip at that instant. The first
 // few centimetres of travel belong to a toe roll at a stationary pivot.
 const step=q.length,proj=move?Math.min(l*.499,.32*H):0
 let lead=proj+Math.min(.45,1-q.u)*step
 if(!move)lead=0
 if(a.goal)lead=Math.min(lead,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
 const along=clamp((si*siV+co*coV)*lead,-.177*H,.59*H)
 const cross=s*Math.max(-.035*H,s*clamp((co*siV-si*coV)*lead,-.132*H,.132*H))
 const nx=tx(i)+along*si+cross*co,nz=tz(i)+along*co-cross*si
 let ux=nx-q.tx,uz=nz-q.tz
 const w=v<.35?1:Math.min(1,dt*(v>.84?1.3:3.3)/Math.max(1e-6,Math.hypot(ux,uz)))
 q.tx+=w*ux;q.tz+=w*uz
 q.ta+=arc(a.ra+clamp(turn*3,-.20,.20)-q.ta)*Math.min(1,dt*20)
 let ax=q.tx-tx(i),az=q.tz-tz(i),radius=Math.hypot(ax,az),edge=H*(.323+Math.max(0,1-q.u)*.68+.05*seat)
 if(radius>edge){q.tx-=ax*(1-edge/radius);q.tz-=az*(1-edge/radius)}
 const bend=s*.014*H*Math.sin(PI*sw)
 // A late turn can shrink the remaining swing by several simulation ticks.
 // Pay off only the available swing arc this frame. On landing, plant at
 // the reachable point and let the following step absorb the difference.
 const stepX=lerp(q.sx,q.tx,sw)+co*bend-b.x,stepZ=lerp(q.sz,q.tz,sw)-si*bend-b.y
 const factor=Math.min(1,4.88*dt/(Math.hypot(stepX,stepZ)+1e-9))
 b.x+=factor*stepX;b.y+=factor*stepZ
 b.angle=q.sa+arc(q.ta-q.sa)*sw;b.yaw=arc(b.angle-a.ra);g.yaw=arc(g.angle-a.ra)
 let heel=clamp(.314+.22*(spd-1.124),.16,.39)*strideGain
 const dsEnd=-.85*power
 let release=lerp(q.sp,dsEnd,ease4(u/Math.max(.001,q.ds)))
 if(!power)release=q.sp
 b.roll=v<=0?release:lerp(power?dsEnd:q.sp,heel,ease4((v-.055)/.77))
 const rollBack=.184*ease4((u-.601)/.399)*power
 g.roll=q.px*(1-ease4(u/.26))-rollBack
 b.on=v<=0||u>=1;g.on=true;g.h=0
 b.swing=b.on?-1:v;g.swing=-1
 b.h=b.on?0:.0023+ease4(v/.125)*ease4((1-v)/.16)*(.0197+.017*(a.lift||1)*Math.sin(PI*v))
 a.phase=(i*.5+.5*u)%1
 if(u>=1){
   b.h=0;q.s=-1;q.next=1-i;q.carry=move?Math.min(.18,q.u-1):0
 }
}
// Rendering-only integrator. Store/queue coordinates, costs and the 125 ms routing
// ticks stay unchanged. Suppress the 4.1 cm probe as a steering instruction.
function updateMotion(a,x,y,dt,alpha,clock){
 const seg=Math.hypot(a.x-a.px,a.y-a.py),small=seg>1e-6&&seg<.049
 const fresh=!a.motion4||Math.hypot(x-a.rx,y-a.ry)>.55||clock-a.motion4.t>.32
 if(fresh){
  a.motion4={t:clock,face:a.a,run:0,tilt:0,lead:0}
  a.foot=a.four=a.actor4=null;a.walk=0;a.rx=x;a.ry=y;a.ra=a.a
 }
 const c=a.motion4,step=Math.min(.25,dt),n=Math.max(1,Math.ceil(step*30-.00001)),h=step/n
 c.t=clock
 let face=a.pa+arc(a.a-a.pa)*alpha
 if(!small||!a.goal)c.face=face
 if(a.goal&&seg>.049)c.face=Math.atan2(a.x-a.px,a.y-a.py)
 for(let k=0;k<n;k++){
   const v=1/(n-k)
   const mu=1-Math.exp(-h*(small&&a.goal?5.5:23))
   let dx=(x-a.rx)*mu*v,dz=(y-a.ry)*mu*v
   // Damp the translation when sharply reversing. The simulation body still
   // owns the lane. Limit lag and pay it back over the next recovery step.
   let d=Math.hypot(dx,dz)
   if(d>0){
     const cap=(a.speed+.255)*h
     let gain=Math.min(1,cap/d)
     if(c.dx!=null&&seg>.049){
       let dot=(c.dx*dx+c.dz*dz)/d
       if(dot<-.12)c.brake=.102
     }
     if(c.brake>0){gain*=1-.68*c.brake/.102;c.brake-=h}
     // Plant and pivot for a sharp about-face. Bound visual delay so that
     // the agent cannot move a full body width away from the simulated centre.
     const back=(Math.sin(a.ra)*dx+Math.cos(a.ra)*dz)/d
     if(back<-.17&&seg>.049){
       const spare=Math.max(0,(Math.hypot(x-a.rx,y-a.ry)-.18)/d)
       gain=Math.min(gain,Math.max(spare,h*.11/d))
     }
     if(d>.001){c.dx=dx/d;c.dz=dz/d}
     d*=gain;dx*=gain;dz*=gain
   }
   a.rx+=dx;a.ry+=dz
   const speed=d/Math.max(h,.00001)
   c.run=clamp(c.run+h*(speed>.26?1/.34:-1/.30))
   // Match the v5 world position and steering exactly. The gait envelope
   // anticipates the final planted step and eases the arms and spine first.
   const stopping=a.goal&&a.state!=='approach'&&a.state!=='gate'
   const remain=stopping?Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry):4
   const desired=speed>.26?(stopping?.26+.74*ease4(remain/(.73*a.speed)):1):0
   const strength=c.strength6||0
   c.strength6=strength+clamp(desired-strength,-h/.52,h/.61)
   a.walk=ease4(c.strength6)
   const want=arc(c.face-a.ra),rate=(150+29*ease4(c.run))*PI/180
   const yaw=clamp(want*(1-Math.exp(-h*11)),-h*rate,h*rate)
   a.ra+=yaw
   const lead=clamp(want*.83,-.31,.31)
   c.lead+=(lead-c.lead)*(1-Math.exp(-h*(Math.abs(lead)>.089?21:7)))
   c.tilt+= (clamp(yaw/Math.max(.0001,h)*.014,-.044,.044)*a.walk-c.tilt)*Math.min(1,h*6.7)
   strideFoot(a,d,h,dx,dz,yaw)
   if(c.armPhase==null||!a.walk)c.armPhase=a.phase
   else{
     const gap=arc(TAU*(a.phase-c.armPhase))/TAU
     c.armPhase=(c.armPhase+clamp(gap,-.28*h,1.13*h)+1)%1
   }
 }
}
function rng32(seed){
 let s=seed|0
 return ()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}
}
