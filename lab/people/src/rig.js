function floatMap(T,a,w,h){
 const tx=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true
 return tx
}
function haircut(a){
 const style=a.look[7]
 if(a.look[6]>0)return style===2?(a.seed>4.56?5:2):a.seed<1.62?6:a.seed>4.16?1:0
 if(style===0&&a.seed>2.95)return 6
 if(style===4&&a.seed<2.9)return 5
 if(style===1&&a.seed<3.)return 7
 return style
}
// One solve per drawn guest. Local metres: +Y up, +Z forward. 24 row-major affine frames.
// 0 pelvis, 1 chest, 2 head, 3..8 legs, 9..14 arms, 15 skirt, 16 tray/tote,
// 17 drink, 18 card, 19 bowl, 20 contact, 21 neck, 22/23 shoulder sockets.
const LEGMAX=.844705
const JOINTS=24, ROW=JOINTS*12
function createRig(){
 const {sin,cos,abs,sqrt,max,min,floor}=Math
 // Reuse temporaries across people. Only the affine palette is persistent.
 let ptr=0
 const pool=Array.from({length:640},()=>[0,0,0])
 function v(x=0,y=0,z=0){let a=pool[ptr++];a[0]=x;a[1]=y;a[2]=z;return a}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const add=(a,b,t=1)=>v(a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t)
 const diff=(a,b)=>add(a,b,-1),mul=(a,t)=>v(a[0]*t,a[1]*t,a[2]*t)
 const mix=(a,b,t)=>v(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t))
 const cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
 const unit=a=>mul(a,1/sqrt(max(.000000001,dot(a,a))))
 function smooth(l,h,x){let t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
 function rot(a,pitch,yaw){
   let s=sin(pitch),c=cos(pitch),z=s*a[1]+c*a[2],u=sin(yaw),w=cos(yaw)
   return v(w*a[0]+u*z,c*a[1]-s*a[2],w*z-u*a[0])
 }
 function ik(a,b,l,r,pole,arm){
   let dir=diff(b,a),d=sqrt(max(1e-9,dot(dir,dir))),axis=mul(dir,1/d)
   // Solve only on the reachable annulus. Alter the endpoint, never a bone.
   const reach=clamp(d,Math.abs(l-r)+.002,arm?l+r-.0009:LEGMAX)
   if(d!==reach){
     for(let n=0;n<3;n++)b[n]=a[n]+axis[n]*reach
     d=reach
   }
   let mid=(l*l-r*r+d*d)/(2*d),e=add(pole,axis,-dot(axis,pole))
   if(dot(e,e)<1e-7)e=add([0,-1,0],axis,axis[1])
   return add(add(a,axis,mid),unit(e),sqrt(max(0,l*l-mid*mid)))
 }
 // 14F dining chairs only. Match the chair to its real slab once per floor.
 const tables43=/[?&]people43=0(?:&|$)/.test(globalThis.location?.search||'')?null:new WeakMap()
 function chair43(f,j){
   let seats=tables43.get(f)
   if(!seats){
     seats=[];tables43.set(f,seats)
     const slabs=f.src.items.filter(b=>b[0]==='solid'&&b[3]===2.4&&b[4]===.8&&!b[5])
     for(const q of f.p.seats){
       const c=f.src.chairs[q[3]]
       if(!c)continue
       const dir=cos(c[2])<0?-1:1
       const t=slabs.find(b=>abs(b[1]-q[0])<b[3]/2&&(b[2]-q[1])*dir>b[4]/2&&(b[2]-q[1])*dir<1)
       // floor-14F: cushion centre +.009, depth d-.029. Measure from seated hips.
       if(t)seats[q[3]]={x:t[1],z:t[2],dir,lip:(c[1]-q[1])*dir+c[5]*.5-.0055}
     }
   }
   return seats[j]
 }
 const temps=[{},{}]
 const XX=[1,0,0],YY=[0,1,0],ZZ=[0,0,1]
 function solve(a,time,out,i){
   ptr=0
   const H=a.stature,W=a.build,root=a.ra,co=cos(root),si=sin(root),data=a.look
   const t=time+a.seed,walk=a.walk,q=a.phase,mode=a.pose,blend=a.blend,phase=a.handover||0
   const variant=(a.seed*4.734)%1,mc=a.motion4
   // The previous solved pose belongs to this person, never to an instance slot.
   const prev=a.actor4,delta=prev?time-prev.t:1
   const continuing=delta>=0&&delta<=.22
   const carry=continuing?prev:{arms:[{},{}]}
   const dt=continuing?delta:1
   const gaze=glance6(a,time,dt)
   const poseNow=mc?.channels
   const blendIn=mc?.lastMix??1
   const turnBack=continuing?arc(carry.yaw-root):0
   const track=(v0,v1,rate)=>continuing?v0+clamp(v1-v0,-rate*dt,rate*dt):v1
   const range=(v0,v1,rate)=>continuing?v0+clamp(arc(v1-v0),-rate*dt,rate*dt):v1
   function write(j,o,x,y,z,scale=H){
     let k=i*ROW+j*12
     for(let m=0;m<3;m++){
       let b=m===0?x:m===1?y:z
       out[k+m]=(b[0]*co+b[2]*si)*scale
       out[k+4+m]=b[1]*scale
       out[k+8+m]=(b[2]*co-b[0]*si)*scale
     }
     out[k+3]=a.rx+(o[0]*co+o[2]*si)*H;out[k+7]=o[1]*H;out[k+11]=a.ry+(o[2]*co-o[0]*si)*H
   }
   function frame(j,o,p=0,y=0,scale=H){write(j,o,rot(XX,p,y),rot(YY,p,y),rot(ZZ,p,y),scale)}
   function segment(j,start,end,width){
     let line=diff(end,start),ax=unit(line)
     let u=abs(ax[0])>.999?ZZ:XX
     // Use a stable frame near a horizontal forearm.
     let x=unit(add(u,ax,-dot(u,ax))),z=cross(ax,x)
     write(j,start,mul(x,width),line,mul(z,width))
   }
   function follow(key,goal,rate){
     const last=carry[key]
     if(!continuing)return carry[key]=goal
     return carry[key]=last+clamp((goal-last)*(1-Math.exp(-dt*11)),-rate*dt,rate*dt)
   }
   // The carrying hand remains under the tray. Release both arms by the
   // final step, once the tray has been placed on the reserved tabletop.
   const approach=mode===14&&a.state==='toSeat'&&a.goal
   const setDown=approach?smooth(.66,.22,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const gait=sampleStep
   function cmd(ch,k){
     let rest=poseNow?poseNow[4*ch+k]:lerp(poses[10][ch][k],poses[mode][ch][k],blend)
     return lerp(rest,gait(mc?.armPhase??q,ch,k)*(k===0&&ch!==3?a.swing*(1+(ch===1?1:-1)*(a.asym||0))*clamp(a.speed/1.124,.84,1.13):1),mode===14&&ch!==3?approach?(ch===1?setDown:1)*walk:0:mode===21&&ch===2?.19*walk:walk)
   }
   const breath=sin(time*(1.29+.48*variant)+a.seed),spring=sin(q*TAU)*walk
   const sit=a.sit4??cmd(3,2),lean=sin(t*(.841+.293*variant)+.17*sin(time*1.2))
   const line=['line','waitPair','rest','ready','bell','idle','view'].includes(a.state)
   const waiting=line&&a.role==='guest'&&!a.goal
   const tote=!!a.hasBag&&!a.target
   const slot=Math.floor(sense6(a,0,160)*5)
   const pose6=waiting?(tote?0:slot):-1
   const phone=pose6===1,armsFold=pose6===2
   const restSpan=17+17*sense6(a,0,161)
   const pattern=(time/restSpan+2*sense6(a,0,162))%2
   const restDir=sense6(a,0,163)>.5?1:-1
   const waitShift=smooth(0,.07,pattern)-smooth(1,1.07,pattern)-.5,stand6=line||a.state==='chat',guest6=a.role==='guest'
   const counter=carry.count6=track(carry.count6,(stand6?waitShift*restDir*(guest6?.7+.3*sense6(a,0,1632):.4):.34*lean)*(1-walk)*(1-sit)*(a.lift5?0:1),1.3)
   const step6=carry.step6=track(carry.step6,stand6&&guest6&&!a.lift5?2*waitShift*restDir*(1-walk)*(1-sit):0,1.6)
   const watchLine=line?clamp(gaze.aim,-.37,.37):0
   a.waitPose6=pose6
   if(phone){gaze.pitch=max(gaze.pitch,lerp(.60,.52,clamp(a.walk||0)));gaze.aim*=.35}
   const till6=a.station||a.s,bench6=!a.goal&&till6?.top&&till6.counter?[...till6.counter,till6.top]:null
   const exch=!!(a.target&&[12,13,20].includes(mode)),hand0=mode===20?0:1,xm=exch&&a.xs6?(a.xs6>0?1:0):hand0,mir=xm===hand0?1:-1 // xm = 주고받는 손(짐 없는 손)
   const tray=exch&&a.state.includes('pickup')&&!a.cup6,card=exch&&a.state.includes('pay'),bag=exch&&(a.state.includes('bag')||a.cup6)
   const serving=exch&&!tray&&!card&&!bag,received=mode===20,two=tray||mode===14
   const eat=mode===16||mode===18
   const dining=eat&&a.state==='eat'&&a.slot?.q
   const remain=dining?max(0,a.due-time):99
   const collect=dining?smooth(2.48,1.7,remain):0
   const clearing=dining?smooth(1.38,.27,remain):0
   const engaged=exch?(a.offer5??blend):0,free=a.free5||0
   const fold=a.fold5||0
   const presenting=exch?Math.max((a.turn5??blend),a.target?.kind37?smooth(.08,.39,phase)*(1-smooth(.60,.84,phase)):0):0
   const sip=a.mouth6?.lift||0
   const drink=mode===16?sip*sit:0,bite=mode===18?sip*sit:0
   const drive=clamp(gait(q,0,0)*4,-1,1)*walk,pelvis=-.075*drive+.057*counter
   let pitch=cmd(3,0)+(a.bow36||0)+(a.lean||0)*walk+.0075*breath+.016*abs(counter)
   if(eat)pitch=lerp(pitch,.121+.078*bite-.15*drink+.044*(a.mouth6?.scoop||0),sit)
   const chestDrive=sin(TAU*(q+.221))*.060
   let yaw=lerp(cmd(3,1),chestDrive,walk)-.063*counter+gaze.shoulder
   // Keep the support feet fixed. Offset the ribcage towards the partner,
   // away from the counter, or a little to one side of the plate.
   const bias6=sense6(a,0,164),sign6=bias6<.5?-1:1
   const relaxed6=sense6(a,0,1631)<.18
   if(line)yaw=(relaxed6?.016:sign6*(.128+.16*variant))+.53*gaze.shoulder-.071*counter
   if(a.state==='chat')yaw=sign6*(.155+.145*variant)+.51*gaze.shoulder+.049*(a.speech6?.lift||0)
   if(dining)yaw=((relaxed6?.012:sign6*(.102+.124*variant))+.34*gaze.shoulder)*(1-collect)
   if(a.bow38)pitch+=.245*a.bow38
   if(a.speech6)pitch+=a.speech6.nod*.21+.048*a.speech6.lift
   const bow=4*sit*(1-sit)
   const nextPay=a.state==='order'||a.state==='at_order'
   const beforePay=nextPay?smooth(.82,.3,a.due-time):
      a.state==='queue'&&!a.s?.food&&a.s?.fifo[0]===a&&a.goal?smooth(.73,.18,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const staff6=exch&&a.role!=='guest'
   if(exch){pitch=.026+(staff6?.214+.041*variant:.123)*presenting+(globalThis.Audit37&&a.target?.kind37?Math.min(staff6?.30:.435,Math.max(0,(Math.hypot(a.target[0]-a.rx,a.target[1]-a.ry)/H-.48)*1.36))*Math.max(presenting,smooth(.06,.39,phase)*(1-smooth(.61,.91,phase))):0);yaw=(received?.112:-.125)*presenting}
   if(beforePay)pitch=lerp(pitch,.075,beforePay)
   pitch=globalThis.Audit38B?.bend(a,time,pitch)??pitch
   const still=follow("pitch",pitch,exch||a.state==="serve"||a.state==="clean"?1.71:.69)
   pitch=lerp(still,.698,fold)
   yaw=follow("chest",yaw,1.07)*(1-.78*fold)
   // Stance, load transfer and swing are solved in that order. Leg lengths
   // are fixed. Breathing belongs above the hips, never in the support chain.
   const seq=a.four,u=seq?.tempo||0, power=seq?.power||0
   const hip=v(carry.shift=track(carry.shift,(counter*.090+.024*(a.sway||1)*spring)*(exch?1-blend:1),.195),0,-.091*(a.back5||0)+.053*(a.exit5||0)-.012*bow)
   const approach6=follow("forward6",(staff6?.038*presenting:0)+(a.target?.kind37?Math.min(.092,Math.max(0,(Math.hypot(a.target[0]-a.rx,a.target[1]-a.ry)/H-.53)*.47))*smooth(.04,.37,phase)*(1-smooth(.61,.93,phase)):0),.39)
   hip[2]+=approach6
   const bank=.0052*spring*power+.015*counter
   const feet=temps
   function ankleAt(f,r){
     const piv=r>0?-.0517:.169
     const o=add(v(f.x,f.h,f.z),rot(v(0,-piv*sin(r),piv*(1-cos(r))),0,f.tw))
     const ankle=add(o,rot(v(0,.081,0),-r,f.tw))
     f.r=r;f.o=o;f.ankle=ankle
     f.h2=(hip[0]+f.base[0]-ankle[0])**2+(hip[2]+f.base[2]-ankle[2])**2
   }
   function leg2(deg){return .432*.432+.413*.413+2*.432*.413*cos(deg*PI/180)}
   // A C1 soft endpoint on pelvis reach requests, never on a planted shoe.
   function soften(d){
      const start=.8438,tail=LEGMAX-start
      return d<=start?d:start+tail*(1-Math.exp((start-d)/tail))
   }
   const table43=sit>0&&tables43&&a.chair>=0&&!a.wheel36&&a.f?.key==='14F'&&chair43(a.f,a.chair)
   const tuck43=table43?smooth(.06,.78,sit):0
   for(let m=0;m<2;m++){
     const s=m?1:-1,ph=q+(m?0:.5),f=a.foot?.[m],foot=feet[m]
     foot.base=rot(v(.086*s*W,bank*s,0),0,pelvis)
     if(f){
       const dx=f.x-a.rx,dz=f.y-a.ry
       foot.x=(dx*co-dz*si)/H;foot.z=(dx*si+dz*co)/H;foot.h=f.h;foot.tw=f.yaw
     }else{
       foot.x=.089*s*W;foot.z=lerp(lerp(-.024*s,gait(ph,0,0)*a.stride,walk),.337,sit)
       foot.h=gait(ph,0,1)*walk;foot.tw=0
     }
     const ease6=smooth(.35,.95,-s*step6) // 쉬는 발
     foot.tw+=s*.20*ease6;foot.z+=.045*ease6;foot.h+=.08*ease6*(1-ease6)
     let roll=f?f.roll:gait(ph,0,2)*walk
     if(tuck43){
       // Place the shin ahead of the cushion. Keep the shoe clear of the .079 post
       // and support it on the .038-high base only where the sole overlaps it.
       const b=table43,depth=(b.z-a.ry)*b.dir,x=.089*s*W
       const z=min(b.lip+.078*H*W,depth-.050-.176*H)*sit
       const post=abs(abs(a.rx+x*H*b.dir-b.x)-.25)
       const stand=(1-smooth(.1525+.067*H,.159+.067*H,post))*smooth(-.03,0,z+.175*H-(depth-.274))
       foot.x=lerp(foot.x,x,tuck43);foot.z=lerp(foot.z,z/H,tuck43)
       foot.h=lerp(foot.h,.038*stand/H,tuck43)
       foot.tw*=1-tuck43;roll*=1-tuck43
     }
     ankleAt(foot,roll)
   }
   const loaded=seq?.leader||0
   const stanceLeg=feet[loaded],personal=.72*cos(3*a.seed+.8)
   let hipY=.925-.019*Math.abs(counter)
   if(power>.00001){
     // 0 = new heel, .23 = end of double support, .70 = mid to terminal extension.
     const kneeDeg=5.35+personal+11.6*smooth(0,.27,u)-11.85*smooth(.27,.727,u)+12.05*smooth(.733,1,u)
     const length=soften(sqrt(leg2(kneeDeg)))
     const g=stanceLeg
     const height=g.ankle[1]+sqrt(max(.035,length*length-g.h2))-g.base[1]
     const endStep=Math.min(seq.length*.499/H,.32)
     // Above a normal shopping pace the front step reaches the 32 cm
     // projection cap. Let the rear heel lift a little earlier as the new
     // heel arrives. Fade in over speed, with no change to the route.
     const earlyLift=.012*smooth(1.26,1.54,a.speed)
     const touchdown=.0929+earlyLift+sqrt(max(.05,.8441*.8441-(endStep-.0355)**2))
     const landing=smooth(.753,1,u)
     hipY=lerp(hipY,lerp(Math.min(.922,height),touchdown,landing*.80),power)
   }
   hipY=lerp(hipY,(a.seatH||.451)/H+.069,sit)
   // During transfer the old foot rolls about its fixed ball. Solve the
   // ankle arc for the unloading knee, rather than dropping both hips.
   if(power>.01&&seq.ds>0&&(u<=seq.ds||u>.60)){
     const trail=feet[u>.60?loaded:1-loaded],ax=sin(trail.tw),az=cos(trail.tw)
     const dx=hip[0]+trail.base[0]-trail.x-.169*ax,dz=hip[2]+trail.base[2]-trail.z-.169*az
     const dy=hipY+trail.base[1],proj=dx*ax+dz*az
     if(proj>-.15){
      const A=.169*proj-.081*dy,B=.081*proj+.169*dy
      const k=u>.60?5.3+personal+13.15*smooth(.724,1,u):17.4+22.6*smooth(-.15,1,u/seq.ds)
      const D=leg2(k)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
      const arcRoll=Math.acos(clamp(D/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
      ankleAt(trail,lerp(trail.r,-clamp(arcRoll,0,1.08),power))
     }
   }
   let limit=hipY
   for(let m=0;m<2;m++){
     const foot=feet[m]
     if(a.foot&&!a.foot[m].on)continue
     const ceiling=foot.ankle[1]+sqrt(max(.01,LEGMAX*LEGMAX-foot.h2))-foot.base[1]
     if(ceiling<limit)limit=ceiling
   }
   hipY=hip[1]=carry.hip=track(carry.hip,max(hipY-.048,limit),.85/H)
   // Keep weight on the loaded leg during an abrupt reversal. If a toe
   // roll alone cannot reach, move the pelvis toward the pivot first.
   let offsetX=0,offsetZ=0
   if(a.foot && sit<.17){
     for(let m=0;m<2;m++)if(a.foot[m].on){
       const f=feet[m],p=f.base
       const u=hip[0]+p[0]-f.x,w=hip[2]+p[2]-f.z
       if(u*u+w*w<.086)continue
       // A pivot may point away from the intended travel vector. At that
       // angle the optimum ball roll can be much smaller than 54 degrees.
       const along=u*sin(f.tw)+w*cos(f.tw)-.169,height=hipY+p[1]
       const best=clamp(Math.atan2(.081*along+.169*height,.081*height-.169*along),.06,1.051)
       const sh=.169*(1-cos(best))+.081*sin(best)
       const dx=u-sin(f.tw)*sh,dz=w-cos(f.tw)*sh
       const dy=height-.169*sin(best)-.081*cos(best)
       const lateral=sqrt(dx*dx+dz*dz)
       const reach=sqrt(max(.01,(LEGMAX-.0001)*(LEGMAX-.0001)-dy*dy))-(along<-.255?.034:0)
       if(lateral>reach){
         const q=min(.165,lateral-reach)/lateral
         offsetX=-q*dx;offsetZ=-q*dz
       }
     }
   }
   hip[0]+=(carry.ox=track(carry.ox,offsetX,.88))
   hip[2]+=(carry.oz=track(carry.oz,offsetZ,.88))
   // The neck follows the support change with a damped chest rotation.
   if(continuing&&carry.prevPitch!=null&&dt>0){
      const v=(pitch-carry.prevPitch)/dt,z=carry.vPitch||0
      const next=z+clamp(v-z,-dt*17.8,dt*17.8)
      pitch=carry.prevPitch+dt*next
      carry.vPitch=next
   }else if(!continuing)carry.vPitch=0
   carry.prevPitch=pitch
   const R7=a.reach6,k7=R7?R7.k:0
   if(k7){pitch=lerp(pitch,R7.pitch,k7);yaw=lerp(yaw,R7.yaw,k7);hipY=hip[1]=lerp(hipY,.925-R7.drop,k7);hip[0]*=1-k7;hip[2]=lerp(hip[2],R7.back,k7);carry.prevPitch=pitch;carry.vPitch=0;carry.pitch=pitch;carry.chest=yaw;carry.hip=hipY;carry.shift=hip[0]}
   if(globalThis.Audit38B?.waist&&a.f){
     ;[pitch,yaw]=globalThis.Audit38B.waist(a,time,hip,pitch,yaw)
     hipY=hip[1];carry.prevPitch=pitch
   }
   let roll=(1-k7)*follow("roll",((a.motion4?.tilt||0)-.016*spring+.050*counter)*(1-sit),.32)
   if(exch)roll=globalThis.Audit38B?.bagRoll?.(a,xm,phase,roll)??roll
   function spine(u){
     let d=rot(u,pitch,0)
     return rot(v(d[0]*cos(roll)+d[1]*sin(roll),d[1]*cos(roll)-d[0]*sin(roll),d[2]),0,yaw)
   }
   write(0,hip,rot(v(1,bank/.086,0),0,pelvis),rot(v(-bank/.086,1,0),0,pelvis),rot(ZZ,0,pelvis));write(1,hip,spine(XX),spine(YY),spine(ZZ))
   const body=(x,y,z)=>add(hip,spine(v(x,y,z)))
   const focus=exch?presenting:mode===15?.81:mode===14?.55:sit>.5?.69:walk*.52
   const glance=clamp((gaze.desired-gaze.aim)*3,-1,1)
   const nod=(a.nod35||0)+(a.speech6?.nod||0)+.009*breath-.009*spring
   let headPitch=lerp(gaze.pitch-.62*pitch+nod,-.32,fold)
   let headYaw=clamp(gaze.aim-yaw+(gaze.kind==='path'?.24*(mc?.lead||0):0),-.68,.68)
   if(dining)headPitch+=.19*bite // 국자 손만 올리지 않고 고개를 살짝 숙임
   headPitch=carry.hp=track(carry.hp,headPitch,1.13)
   headYaw=carry.hy=range(carry.hy,headYaw,2.13)
   const headAxis=u=>spine(rot(u,headPitch,headYaw))
   write(2,body(0,.517,.007),headAxis(XX),headAxis(YY),headAxis(ZZ))
   frame(21,hip,pitch,yaw+.32*headYaw)
   // Flare the hem towards the leading thigh without displacing its waistband.
   let kneeAngle=0;frame(20,v())
   const plane=exch?arc(a.a-root):0,forward=rot(ZZ,0,plane)
   let anchor=v(.004*spring,hipY+.114+.003*breath,.371)
   if(approach){
     anchor=v(-.119*W,hipY+.128+.002*breath,.349)
     const angle=approach[2]||0
     const x=approach[0]+.501*sin(angle)-a.rx,z=approach[1]+.501*cos(angle)-a.ry
     anchor=mix(anchor,v((co*x-si*z)/H,.759/H,(si*x+co*z)/H),setDown)
   }
   if(bag||card)anchor=v((card?.136:-.136)*mir,hipY+(bag?.225:.166),.359)
   if(serving)anchor=v(.094,hipY+.116,.33)
   if(exch){
     let u=a.target[0]-a.rx,w=a.target[1]-a.ry
     let target=v((co*u-si*w)/H,(a.target[2]+(tray?.039:bag?.105:card?.030:0))/H,(si*u+co*w)/H)
     anchor=mix(anchor,target,globalThis.Audit37&&phase>=.42&&phase<=.58?1:smooth(0,1,blend))
   }
   // At a deep counter the guest presents the card and withdraws it on the same side.
   const show37=card&&Math.hypot(a.target[0]-a.x,a.target[1]-a.y)>.681
   const owner=show37?!received:serving?phase<.81:received===(phase>=.5)
   let prop=two&&(!exch||owner)?1:mode===21||bag&&owner?2:card&&owner?3:serving&&owner?4:eat?(mode===16?5:6):mode===22?7:0
   let orientation=approach?setDown*arc((approach[2]||0)-root):plane-(received?PI*smooth(0,1,blend):0)
   // Seat-local anchor: the bowl, cup and tray never appear at separate times.
   // Move the hands in first, then lift the tray off the table after the lean.
   if(dining){
     const u=dining[0]+.419*sin(dining[2])-a.rx,w=dining[1]+.419*cos(dining[2])-a.ry
     const seat=v((co*u-si*w)/H,.759/H,(si*u+co*w)/H)
     anchor=mix(seat,v(.004*spring,hipY+.114+.003*breath,.371),clearing)
     anchor[1]=max(.759/H,anchor[1]+.052*sin(PI*clearing))
     // Draw the loaded tray towards the waist before lifting it.
     anchor[2]-=(.135/H)*smooth(1.86,1.43,remain)*(1-.64*clearing)
     orientation=arc(dining[2]-root)*(1-clearing)
     if(collect>.6||a.sit4<.92)prop=1
   }
   const onTray=(x,y,z)=>add(anchor,rot(v(x,y,z),0,orientation),1/H)
   if(phone)prop=3
   if(globalThis.ANSArm41&&(a.ride6||a.state==='gate'||a.state==='liftWait'||a.state==='liftIn')&&!a.tray&&!a.hand7&&!a.target&&!phone)prop=0
   if(tote&&prop===2)prop=0
   const plate=onTray(.043,.011,-.012),cup=onTray(-.119,.011,.016)
   const lip=add(body(0,.517,.007),headAxis(v(0,.056,.102)))
   // Utensil hand is the one nearest the bowl. Use a small arc over the rim.
   const serveSpoon=unit(mix(v(-.72,-.43,.54),v(-.49,.96,-.42),bite))
   const dip=a.mouth6?.scoop||0
   const spoonTip=mix(add(plate,v(.006,.030+.081*(1-dip),-.010)),lip,bite)
   spoonTip[1]+=.054*sin(PI*bite)
   const spoonGrip=add(spoonTip,serveSpoon,-.128)
   const sipBase=mix(cup,add(lip,v(-.036,-.066,.076)),drink)
   sipBase[1]+=.048*sin(PI*drink)
   let offPalm
   let palm,grip
   for(let m=0;m<2;m++){
     let s=m?1:-1,k=3+m*3,ph=q+(m?0:.5),f=a.foot?.[m]
     let {ankle,o,tw}=feet[m];const base=add(hip,feet[m].base)
     let r=feet[m].r
     // Use one continuous flexion peak instead of three independent height
     // keys. The free ankle follows the arc, without changing support height.
     if(f && f.swing>=0 && power>0){
       const fLocal=feet[m],t=f.swing
       const theta=t<.395 ? 40+(21+personal)*smooth(0,.395,t) : 61+personal-55.65*smooth(.395,.993,t)
       const clearance=.0023+.007*smooth(0,.19,t)*(1-smooth(.79,1,t))
       // Recover the foot first, keeping the toe clear without folding the
       // knee twice. If the ankle arc is low, reduce the shoe pitch.
       if(r<0){
         const dx=base[0]-fLocal.x-.169*sin(tw),dz=base[2]-fLocal.z-.169*cos(tw)
         const dy=base[1]-clearance,along=dx*sin(tw)+dz*cos(tw)
         const A=.169*along-.081*dy,B=.081*along+.169*dy
         const val=leg2(theta)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
         const bound=Math.acos(clamp(val/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
         if((r < -bound || t<.19) && along>-.11) {
            r=lerp(r,-clamp(bound,0,1.08),power*(r < -bound?1:1-smooth(.006,.19,t)))
            ankleAt(fLocal,r);o=fLocal.o;ankle=fLocal.ankle
         }
       }
       const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
       const aim=base[1]-sqrt(max(.01,leg2(theta)-horizontal))
       const delta=max(-o[1],aim-ankle[1])
       const diff=max(delta,clearance-f.h)*power
       ankle[1]+=diff;o[1]+=diff
     }
     // At a loaded contact lift the heel around a fixed toe. The pivot is
     // still the same point on the ground even when the body turns away.
     if(f?.on&&(r<.10||!power)&&(base[0]-ankle[0])**2+(base[1]-ankle[1])**2+(base[2]-ankle[2])**2>LEGMAX*LEGMAX){
       const src=feet[m],ax=sin(tw),az=cos(tw)
       const u=(base[0]-src.x)*ax+(base[2]-src.z)*az-.169
       let lo=0,hi=clamp(Math.atan2(.081*u+.169*base[1],.081*base[1]-.169*u),.06,1.051)
       for(let pass=0;pass<8;pass++){
         const u=(lo+hi)*.5,sh=.169*(1-cos(u))+.081*sin(u)
         const square=(base[0]-src.x-ax*sh)**2+(base[1]-.169*sin(u)-.081*cos(u))**2+(base[2]-src.z-az*sh)**2
         if(square>(LEGMAX-.00005)*(LEGMAX-.00005))lo=u;else hi=u
       }
       r=-hi
       o[0]=src.x+ax*.169*(1-cos(hi));o[1]=.169*sin(hi);o[2]=src.z+az*.169*(1-cos(hi))
       ankle[0]=o[0]+ax*.081*sin(hi);ankle[1]=o[1]+.081*cos(hi);ankle[2]=o[2]+az*.081*sin(hi)
     }
     // If an avoidance turn strands the old foot, unweight it early. Release
     // it vertically and take a recovery step instead of stretching the shin.
     const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
     const release=max(0,base[1]-ankle[1]-sqrt(max(.01,LEGMAX*LEGMAX-horizontal)))
     ankle[1]+=release;o[1]+=release
     const heel=diff(o,ankle),knee=ik(base,ankle,.432,.413,ZZ)
     o[0]=ankle[0]+heel[0];o[2]=ankle[2]+heel[2]
     kneeAngle+=.5*Math.atan2(knee[2]-base[2],base[1]-knee[1]);segment(k,base,knee,W);segment(k+1,knee,ankle,W);frame(k+2,o,-r,tw)
     let j=m+1,theta=cmd(j,0)+.012*sin(t*1.43+s),phi=theta+cmd(j,1)+(a.elbow||0)*walk+cmd(j,3)*sin(t*4.71)
     if(free>0||exch){
       const soft=exch?1:free
       theta=lerp(theta,-.088-.068*fold,soft)
       phi=lerp(phi,.148+.196*fold,soft)
     }
     if(line){theta+=.058*counter*s;phi+=.051*watchLine*s}
     if(mode===22)theta+=blendIn*sin(t*2.6)*.19
     if(mode===17)theta+=blendIn*.113*sin(t*3.6+s)
     if(a.speech6){
       const e=a.speech6
       if(m){phi+=.215*e.lift*e.intensity+.335*e.bye;theta+=.09*e.lift+.19*e.bye}
       else theta-=.113*e.lift*e.intensity
     }else if(mode===15&&m)phi+=blendIn*.12*sin(t*3.3)
     const socket=body(s*.169*W,.404+(1-k7)*(.0025*breath+.009*s*spring+.007*s*counter),-.004)
     if(exch&&m===xm)globalThis.Audit38B?.upperGrip?.(a,socket,phase)
     write(22+m,socket,spine(XX),spine(YY),spine(ZZ))
     let elbow=add(socket,unit(v(s*cmd(j,2),-cos(theta),sin(theta))),.293)
     let dir=unit(v(-s*(mode===10&&walk<.01?.05:.23),-cos(phi),sin(phi)))
     let wrist=add(elbow,dir,.256),goal,aimed=forward,reach=1
     if(beforePay&&(a.role==='guest'?m:!m)){
        goal=v(.101*s,1.116/H,.352)
        aimed=unit(v(-s*.232,.1,.94))
        reach=beforePay
     }else if(approach){
        if(!m){
          goal=add(anchor,v(-.004,-.044,-.049))
          reach=1-smooth(.46,.97,setDown)
          if(reach<.05)goal=null
        }
     }else if(two){
        goal=add(anchor,rot(v(s*.141,-.011-.029*H,-.092),0,plane),1/H)
        if(exch)reach=owner&&(received||tray)?1:engaged
     }
     else if(exch&&m===xm){
       let rel=bag?v(.032,-.010,-.039):card?v(.005,-.012,-.040):v(.047,.041,-.016)
       rel[0]*=mir;goal=add(anchor,rot(rel,0,plane),1/H)
       reach=owner&&(received||tray)?1:engaged
     }else if(eat){
       if(dining){
         // The tray changes hands with a continuous blend before rising.
         const take=max(collect,smooth(.96,.61,sit)),hold=onTray(s*.169,-.008,-.086)
         goal=m?spoonGrip:onTray(-.173,.039,-.084)
         aimed=unit(m?v(-.49,-.036,.90):v(.281,-.068,.945))
         if(mode===16){
            if(!m){goal=add(sipBase,v(-.036,.039,.005));aimed=unit(v(.7,.066,.68))}
            else goal=onTray(.158,.037,-.068)
         }
         goal=mix(goal,hold,take)
         aimed=unit(mix(aimed,v(-s*.36,.036,.94),take))
       }else{reach=blend;goal=v(.159*s,hipY+.289,.316);aimed=unit(v(-s*.32,-.044,1))}
     }else if(tote&&!m){
       goal=v(-.301*W,hipY-.158,.041-.08*drive+.014*lean)
       aimed=unit(v(.026,-.87,.43))
     }else if(phone&&m){
       goal=body(.085,.315,.285);aimed=unit(v(-.42,.52,.60))
     }else if(armsFold){
       goal=body(-s*.137,m?.232:.171,.163);aimed=unit(v(-s,.21,-.265))
     }else if(pose6===3){
       goal=body(.030*s,-.015,.150+.020*s);aimed=unit(v(-.62*s,-.62,.42))
     }else if(pose6===4&&!m){
       goal=body(-.199*W,.077,.041);aimed=unit(v(.26,-.44,.65))
     }
     if(goal){
       dir=unit(mix(dir,aimed,reach))
       wrist=mix(wrist,add(goal,dir,-.077),reach)
       
     }
     if((!goal||reach<.53)&&wrist[1]<hipY+.12&&Math.abs(wrist[2])<.25){
       let clear=.246*W*smooth(hipY+.12,hipY-.08,wrist[1])
       wrist[0]=s*max(clear,s*wrist[0]);elbow[0]=s*max(clear*.94,s*elbow[0])
       dir[0]=s*.012
     }
     // Blend in a translating pelvis frame. Reconstruct elbow from the
     // smoothed wrist so no interpolated matrix can scale a forearm.
     const old=carry.arms[m]
     // Release over a known time window even when the till switches to its
     // next transaction mid-gesture. A new order never pulls the empty hand up.
     const age=time-(a.release5??-20)
     const lower=(m||a.both5)&&age>=-.005&&age<.388
     if(lower){
       const r=1-smooth(.268,.388,age)
       wrist=mix(wrist,add(hip,v(s*.233*W,-.157,.109)),r)
       dir=unit(mix(dir,v(s*.013,-.968,.248),r))
     }
     if(continuing){
       // Brake in the reachable volume, before projecting to a locked elbow.
       const wdir=diff(wrist,socket),wlen=sqrt(dot(wdir,wdir))
       if(wlen>.546)wrist=add(socket,wdir,.546/wlen)
       const from=rot(v(old.x,old.y,old.z),0,turnBack)
       const wish=diff(wrist,hip),travel=diff(wish,from)
       // A short controlled reach has a different speed limit to a resting arm.
       if(exch)old.settle=time+.29
       const quick=lower||exch||time<(old.settle||-1)
       const speed=lower?2.3:quick?2.2:eat?1.25:free>.005?1.76:.895+1.38*walk
       const dv=rot(v(old.vx,old.vy,old.vz),0,turnBack)
       const mag=sqrt(dot(travel,travel))
       // Brake before reaching the target. Limit change of velocity as well
       // as speed, so reversing a waving hand cannot cause a one-frame snap.
       const accel=lower?(a.parcel5?19:17):quick?16:14.3+4.2*walk
       const stopAt=accel*dt*.65
       const vNext=sqrt(1.25*accel*mag*H+stopAt*stopAt)-stopAt
       let wt=dt>0?min((1-Math.exp(-dt*(quick?50:19)))/dt,min(speed,vNext)/(mag*H+1e-7)):0
       const difference=diff(mul(travel,wt),dv)
       const gain=min(1,dt*accel/(sqrt(dot(difference,difference))*H+1e-7))
       const vel=add(dv,difference,gain)
       wrist=add(hip,add(from,vel,dt))
       const prior=rot(v(old.dx,old.dy,old.dz),0,turnBack)
       dir=unit(mix(prior,dir,min(1,dt*10)))
     }
     let lifted=0
     // 계산대 위로 뻗은 손은 상판보다 5 cm 위로(상판 가장자리 12 cm 앞에서부터 미리 들어 올림)
     if(bench6){
       const [bx,bz,bw,bd,ba,top]=bench6,wx=a.rx+(wrist[0]*co+wrist[2]*si)*H,wz=a.ry+(wrist[2]*co-wrist[0]*si)*H,p=wx-bx,q=wz-bz,cb=cos(ba),sb=sin(ba)
       const out=Math.hypot(max(0,abs(cb*p-sb*q)-bw/2),max(0,abs(sb*p+cb*q)-bd/2)),near=1-smooth(.03,.24,out)
       if(near>0){const need=(top+.05+.03)/H;if(wrist[1]<need){lifted=1;wrist[1]=lerp(wrist[1],need,near)};const low=(top+.05-wrist[1]*H)/(H*.137);if(dir[1]<low){dir[1]=lerp(dir[1],low,near);dir=unit(dir)}}
     }
     // Resting hands follow the lap before the elbow IK. Leave held objects,
     // family grips, serving, eating and transaction targets to their own solver.
     if(globalThis.ANSLap38!==false&&mode===11&&sit>.01&&!a.hold6?.[m]?.k&&!a.target&&!a.reach6?.k&&!a.tray&&!a.mouth6){
       const weight=smooth(.06,.77,sit)
       const shelf=hipY+.15-.030*clamp(wrist[2]/.43)
       wrist[1]+=max(0,shelf-wrist[1])*weight
       dir=unit(mix(dir,v(-s*.24,-.055,1),weight))
     }
     const o7=a.hold6?a.hold6[m]:null;if(o7&&o7.k){dir=unit(mix(dir,o7.dir,o7.k));const w=o7.q?v(o7.wrist[0],o7.wrist[1]+min(0,hipY-.905),o7.wrist[2]):o7.wrist;wrist=mix(wrist,w,o7.k)} // 앉거나 숙이면 든 컵도 골반만큼 내려옴(전에는 선 높이에 남아 앉을 때 팔꿈치가 솟았음)
     const h7=k7?R7.side===s?R7:R7.other&&R7.other.k?R7.other:null:null,w7=h7?h7.k:0
     if(w7){dir=unit(mix(dir,h7.dir,w7));wrist=mix(wrist,h7.wrist,w7)}
     // 결제·이동 시에만. 높은 선반 등 작업 지시는 원래 손 목표를 따른다.
     const cup38=a.goal&&!a.target&&a.carry6?.some(p=>p.how==='cup'&&!p.off)
     if(cup38&&!w7)wrist[1]=min(wrist[1],socket[1]-.125)
     // 몸에서 잰 손목 이동 한도. 교환 중에는 양팔 길이도 함께 제한.
     if(eat&&dt>0&&dt<.2){
       const saved=a.mealWrists36??=[null,null],p=saved[m]
       if(p&&time-p.time>0&&time-p.time<.2){
        const d=diff(wrist,p.wrist),len=sqrt(dot(d,d)),maxStep=1.68*(time-p.time)/H
        if(len>maxStep)wrist=add(p.wrist,d,maxStep/len)
       }
       saved[m]={time,wrist:wrist.slice()}
     }
     if(a.role!=='guest'&&a.f?.key==='B1'&&(a.hands7||a.reach6||a.hand8)){
       const cap36=socket[1]-.025
       if(wrist[1]>cap36)wrist[1]=cap36
     }
     if(continuing&&dt>1e-6){const b=add(hip,rot(v(old.x,old.y,old.z),0,turnBack)),g=diff(wrist,b),n=sqrt(dot(g,g))*H,lim=(exch||beforePay?1.89:cup38?2:2.6)*dt;if(n>lim)wrist=add(b,g,lim/n)}
     if(globalThis.Audit37)[wrist,dir]=globalThis.Audit37.wrist(a,m,wrist,dir,socket,old,dt,time,h7,exch&&m===xm&&!tray,phase,H)
     // 먹을 때는 팔꿈치를 아래로 내림(옆으로 벌리면 어깨보다 높아졌음)
     const pole=eat?v(s*(.74-.40*sit),-.65-.55*sit,-.69+.42*sit):v(s*.74,-.65,-.69)
     if(w7){pole[0]=lerp(pole[0],s*.9,w7);pole[1]=lerp(pole[1],-.72,w7);pole[2]=lerp(pole[2],-.12,w7)}
     if((exch||cup38)&&!w7){
       const reach=diff(wrist,socket),len=sqrt(dot(reach,reach))
       if(len>.543)wrist=add(socket,reach,.543/len)
     }
     if(dining&&!w7&&!o7?.k){
       // 손을 입 높이로 치켜들지 않는다. 식기의 끝이 입을 향하도록 손목과 자루의 각도를 나눈다.
       wrist[1]=min(wrist[1],socket[1]+.039)
       if(m&&bite>.05)dir=unit(mix(dir,v(-.36,.34,.86),bite))
     }
     if(exch||beforePay||a.state==='pay')wrist[1]=min(wrist[1],socket[1]-.026)
     if(globalThis.ANSArm41){
       const d=Math.hypot(wrist[0]-socket[0],wrist[1]-socket[1],wrist[2]-socket[2])
       if(!Number.isFinite(d)||d<1e-6||((walk>.035||a.ride6)&&!a.hands7&&!a.play6&&!a.wc33&&
          (wrist[1]>=socket[1]||d>.549&&!o7?.k&&!w7&&!a.target&&!a.cart7&&!a.pram6))){
         const z=.04+s*.102*walk*sin(2*Math.PI*q)
         wrist=add(socket,v(s*.068,-.492,z));dir=unit(v(s*.055,-.92,.31))
       }
     }
     elbow=ik(socket,wrist,.293,.256,pole,true)
     globalThis.Audit37?.final(a,m,wrist,dir,old,dt,time)
     if(globalThis.ANSArm41){
       const d=Math.hypot(wrist[0]-socket[0],wrist[1]-socket[1],wrist[2]-socket[2])
       if(!(d>.04&&d<.549))wrist=add(socket,v(s*.07,-.49,.07))
       elbow=ik(socket,wrist,.293,.256,pole,true)
     }
     if(continuing&&dt>1e-6){
        const last=rot(v(old.x,old.y,old.z),0,turnBack)
        old.vx=(wrist[0]-hip[0]-last[0])/dt;old.vy=(wrist[1]-hip[1]-last[1])/dt;old.vz=(wrist[2]-hip[2]-last[2])/dt
        // 상판 위로 들어 올린 높이나 손 시킴(w7)이 끝날 때의 움직임을 다음 틀의 빠르기로 넘기지 않음(넘기면 팔이 머리 위로 튀어 오름)
        if(lifted)old.vy=clamp(old.vy,-1.2,.12)
        const sp=sqrt(old.vx*old.vx+old.vy*old.vy+old.vz*old.vz)*H,lim=(w7||o7&&o7.k)?.9:3.2;if(sp>lim){const r=lim/sp;old.vx*=r;old.vy*=r;old.vz*=r}
     }else if(!continuing){old.vx=old.vy=old.vz=0}
     old.x=wrist[0]-hip[0];old.y=wrist[1]-hip[1];old.z=wrist[2]-hip[2]
     old.dx=dir[0];old.dy=dir[1];old.dz=dir[2]
     let n=9+m*3
     segment(n,socket,elbow,lerp(1,W,.6));segment(n+1,elbow,wrist,lerp(1,W,.6))
     segment(n+2,wrist,add(wrist,dir,.137),1)
     if(m)palm=add(wrist,dir,.077);else offPalm=add(wrist,dir,.077)
     if(card&&owner&&m===xm){
       grip=add(wrist,dir,.115)
       grip=add(grip,v(0,.012,.011))
     }
   }
   carry.t=time;carry.yaw=root;a.actor4=carry
   frame(15,hip,-sit*kneeAngle-(1-sit)*(.033+.118*walk),pelvis*(1-sit)*.84)
   if(tote){
      anchor=add(offPalm,v(-.015,-.006,.013))
      orientation=-.19+.123*drive
   }
   frame(16,anchor,0,orientation,1)
   let ticket=anchor
   if(grip&&!(globalThis.Audit37&&exch&&phase>=.42&&phase<=.58)){
      const offset=diff(anchor,grip),dist=sqrt(dot(offset,offset))
      ticket=add(grip,offset,min(1,.014/(dist*H+1e-9)))
   }
   frame(18,ticket,card?-.245*(a.target?.kind37?1-smooth(.23,.41,phase)*(1-smooth(.59,.77,phase)):1):0,orientation,1)
   if(phone)frame(18,add(palm,v(-.008,.035,.015)),-.846,.235,1)
   frame(19,plate,0,orientation,1)
   if(prop===5)frame(17,add(offPalm,v(.036,-.039,-.005)),-.74*drink,0,1)
   else if(prop===6){
     frame(17,cup,0,orientation,1)
     const endpoint=add(palm,serveSpoon,.128)
     const x=unit(cross(YY,serveSpoon))
     write(18,endpoint,x,cross(serveSpoon,x),serveSpoon)
   }
   else if(prop===7)frame(17,add(palm,v(-.03,-.05,.013)))
   else frame(17,prop===1?cup:anchor,0,orientation,1)
   const blink=smooth(.002,.024,abs((time*(.208+.135*variant)+.4*a.seed+.194)%1-.44))
   // 그리는 쪽(batch)이 옷·손에 든 것을 고를 때 쓰는 값. 관절 행렬(out)과 이것만 넘어간다.
   const w=a.draw||(a.draw={});w.sit=sit;w.blink=blink;w.tote=tote;w.phone=phone;w.prop=prop;w.variant=variant;w.glance=.0036*glance
   globalThis.ANSArm41?.apply(out,i,a)
 }
 return solve
}

// Final palette pass. Joints 9..14 store world-space start points and
// length-bearing Y columns. Never infer bone lengths from a displaced grip.
;(function(G){
 'use strict'
 if(/[?&]arm41=0(?:&|$)/.test(G.location?.search||''))return
 const {sin,cos,sqrt,abs,min,max,hypot}=Math
 const audit=G.ANSArm41={count:0,lowered:0,repaired:0,tooLong:0,checked:0,failed:0}
 // Rebuild orthogonal bases using the previous sleeve/palm roll.
 function set(B,k,x,y,z,u,v,w,r){
  const d=hypot(u,v,w),a=u/d,b=v/d,c=w/d
  let l=B[k],m=B[k+4],n=B[k+8],p=l*a+m*b+n*c
  l-=p*a;m-=p*b;n-=p*c
  let s=hypot(l,m,n)
  if(!(s>1e-6)){l=abs(a)<.85?1:0;m=1-l;n=0;p=l*a+m*b;l-=a*p;m-=b*p;n-=c*p;s=hypot(l,m,n)}
  l*=r/s;m*=r/s;n*=r/s
  B[k]=l;B[k+4]=m;B[k+8]=n
  B[k+1]=u;B[k+5]=v;B[k+9]=w
  B[k+2]=b*n-c*m;B[k+6]=c*l-a*n;B[k+10]=a*m-b*l
  B[k+3]=x;B[k+7]=y;B[k+11]=z
 }
 function length(B,k){return hypot(B[k+1],B[k+5],B[k+9])}
 function gap(B,k){return hypot(B[k+3]+B[k+1]-B[k+15],B[k+7]+B[k+5]-B[k+19],B[k+11]+B[k+9]-B[k+23])}
 function apply(B,j,a){
  if(!B||!a||j*288+288>B.length)return
  const H=a.stature||1,L=.293*H,F=.256*H,T=.137*H
  const heading=a.ra||0,si=sin(heading),co=cos(heading)
  const cabin=a.ride6?.port?.type==='elevator'||a.state==='liftWait'||a.state==='liftIn'||a.state==='gate'&&a.slot?.type==='elevator'
  const moving=cabin||a.walk>.035||a.ride6||a.goal||a.act==='walk'||a.act==='staffWalk'
  const push=a.cart7||a.pram6||a.tray||a.hands7||a.bag7||a.hand9||a.wc33||a.tray6||a.crate||a.play6
  for(let m=0;m<2;m++){
   const s=m?1:-1,k=j*288+108+36*m,h=k+24
   const x=B[k+3],y=B[k+7],z=B[k+11]
   if(!Number.isFinite(x+y+z)||length(B,k)===0&&length(B,h)===0)continue
   let u=B[h+3]-x,v=B[h+7]-y,w=B[h+11]-z,d=hypot(u,v,w)
   const free=!push&&!a.hold6?.[m]?.k&&!a.carry6?.some(o=>o.side===s&&!o.off&&/^(hand|cup|umbrella|forearm)$/.test(o.how))
   const up=moving&&v>-.012*H&&!a.wc33&&!a.play6
   const stiff=moving&&free&&v>-.265*H&&d>.453*H&&!a.target
   const far=!(d<=L+F+.00001)
   const occupied=cabin&&(a.hold6?.[m]?.k||a.carry6?.some(o=>o.side===s&&!o.off&&/^(cup|umbrella|hand|forearm)$/.test(o.how)))
   const lower=occupied&&v>-.225*H||up||stiff||!Number.isFinite(d)||far&&free&&moving||d<.00001
   const hand=length(B,h)
   audit.count++
   if(far)audit.tooLong++
   if(!lower&&!far&&d>=abs(L-F)&&abs(length(B,k)-L)<.00004&&abs(length(B,k+12)-F)<.00004&&
    abs(hand-T)<.00004&&gap(B,k)<.00005&&gap(B,k+12)<.00005)continue
   if(lower){
    const swing=occupied?.265:.045+s*.108*min(1,a.walk||0)*sin((a.phase||0)*Math.PI*2)
    u=(co*s*.072+si*swing)*H;v=(occupied?-.34:-.493)*H;w=(co*swing-si*s*.072)*H
    d=hypot(u,v,w);audit.lowered++
   }
   const D=min(L+F-.002*H,max(abs(L-F)+.003*H,d)),ax=u/d,ay=v/d,az=w/d
   const f=(D*D+L*L-F*F)/(2*D),r=sqrt(max(0,L*L-f*f))
   let px=B[k+15]-x,py=B[k+19]-y,pz=B[k+23]-z,t=px*ax+py*ay+pz*az
   px-=ax*t;py-=ay*t;pz-=az*t
   if(lower||!(hypot(px,py,pz)>1e-5)){
    px=s*.47*co-.84*si;py=-.66;pz=-s*.47*si-.84*co
    t=px*ax+py*ay+pz*az;px-=ax*t;py-=ay*t;pz-=az*t
    if(hypot(px,py,pz)<1e-6){px=0;py=-az;pz=ay}
   }
   const q=r/hypot(px,py,pz),ex=f*ax+px*q,ey=f*ay+py*q,ez=f*az+pz*q
   const dx=D*ax,dy=D*ay,dz=D*az,width=H*(1+.6*((a.build||1)-1))
   set(B,k,x,y,z,ex,ey,ez,width)
   set(B,k+12,x+ex,y+ey,z+ez,dx-ex,dy-ey,dz-ez,width)
   const down=lower&&!occupied||!(hand>1e-5),b=T/(down?F:hand)
   set(B,h,x+dx,y+dy,z+dz,b*(down?dx-ex:B[h+1]),b*(down?dy-ey:B[h+5]),b*(down?dz-ez:B[h+9]),H)
   audit.repaired++
   if(!(hypot(B[h+3]-x,B[h+7]-y,B[h+11]-z)<=L+F+.00002))audit.failed++
  }
 }
 audit.apply=apply
 audit.finish=(batch,list,n=list.length)=>{
  const B=batch?.matrices
  if(!B||batch.freeze)return
  const r=audit.repaired
  // 한 장에 서너 번 불림: 바로 앞에 본 뒤로 팔 여섯 뼈(9~14)가 그대로면 다시 재지 않음(12/27)
  if(!(batch.arms46?.length>=n*72))batch.arms46=new Float32Array(72*Math.max(n,batch.cap||n))
  const S=batch.arms46,W=batch.whose46??=[],now=typeof turn6==='undefined'?0:turn6
  for(let j=0;j<n;j++){
   const a=list[j],k=j*288+108,q=j*72
   if(W[j]===a&&batch.turn46===now&&G.ANS_CALC46!==false){let i=0;while(i<72&&S[q+i]===B[k+i])i++;if(i===72)continue}
   apply(B,j,a);W[j]=a
   for(let i=0;i<72;i++)S[q+i]=B[k+i]
  }
  batch.turn46=now;W.length=n
  if(audit.repaired!==r&&batch.data)batch.data.needsUpdate=true
 }
})(globalThis)
