// A single coloured, indexed surface for crown, locks, nape and tied hair.
// The style, mass and part are continuous in 3D, including the back of the head.
function fitHair(p,s,lod=0){
 const hi=lod===0,mid=lod===1,L=(a,b,c)=>hi?a:mid?b:c
 const male=!!s.male,id=s.style|0,cap=s.cap||false,v=sat(s.variant??.52),w=s.width||1
 const flip=v<.5?-1:1, variation=abs(v*2-1), sw=(a,b)=>male?a[id]:b[id]
 const grey=sat(s.grey||0),base=col(s.hair??0x30201f),silver=col(0xbeb5ac)
 const phase=((s.seed||1)%607)*.03142+v
 const part=flip*sw([.51,.84,.03,.28,.05,.11,.36,.54],[.16,.49,.05,.145,.65,.023,.18,.01])*(.76+.52*variation)
 const fall=!cap&&!male&&[1,3,5,7].includes(id),unkempt=!cap&&male&&id===3
 const knot=!cap&&!male&&(id===0||id===6),tail=cap==='cinema'||(!cap&&!male&&id===2)
 const slick=!cap&&(male&&(id===2||id===6)||!male&&id===6)
 const short=!cap&&male&&(id===4||id===6)
 const rx=cap?81*w:sw([84,87,83,91,80,88,81.5,86],[87,93,86,94,90,94,85,90])*w
 const rz=cap?104:sw([116,120,114,121,114,120,118,122],[115,119,116,120,118,121,114,119])
 const rise=cap?90:sw([111,106,118,121,98,116,97,111],[110,110,110,116,112,109,106,108])+5*(variation-.5)
 const pos=[],indices=[],colors=[]
 function pigment(power=1,white=0){
   return base.clone().lerp(silver,sat(white)).multiplyScalar(power)
 }
 // Each cross section is welded circumferentially. Pigment is carried in the
 // vertices, so a complete hair style consumes a single material / draw.
 function patch(n,m,point,closed=true){
   const off=pos.length/3,z=closed?n:n+1
   for(let i=0;i<=m;i++)for(let j=0;j<z;j++){
     const [a,c]=point(j/n,i/m,i,j)
     pos.push(a.x,a.y,a.z);colors.push(c.r,c.g,c.b)
     if(i<m&&j<n){
       let k=off+i*z+j,l=off+i*z+(j+1)%z
       indices.push(k,k+z,l,l,k+z,l+z)
     }
   }
 }
 function lock(points,width,gain=1,depth=.41,n=L(13,7,5),bands=L(5,4,3),white=0,normal=null,ends=.035){
   const path=new T.CatmullRomCurve3(points.map(vec)),rnd=points.length*.8+width+phase
   let center,d,side,target,prev,w0,shine
   patch(bands,n,(u,t,i,j)=>{
     if(j===0){
       center=path.getPoint(t);d=path.getTangent(t)
       target=normal?normal.clone():V(center.x,(center.y-82)*.86,center.z-7).normalize()
       side=target.clone().cross(d).normalize()
       if(side.lengthSq()<.1)side=(prev||X).clone()
       if(prev&&side.dot(prev)<0)side.negate()
       if(prev)side.lerp(prev,.18).normalize()
       target=d.clone().cross(side).normalize()
       side=target.clone().cross(d).normalize();prev=side
       w0=width*(ends+(1-ends)*pow(max(0,sin(PI*t)),.57))
       shine=.87+.19*sin(PI*t)+1.02*bell(t-.42-.021*sin(rnd),.081)+.38*bell(t-.305,.081)
     }
     const h=u*tau,x=cos(h),y=sin(h)
     const q=center.clone().addScaledVector(target,x*w0*depth).addScaledVector(side,y*w0)
     return [q,pigment(gain*shine*(.79+.24*x+.09*sin(3*h+rnd)),white)]
   })
 }
 function fringe(a){
   const u=abs(a),pre=smooth(.68,1.25,u),lapse=smooth(1.51,2.7,u),sweep=sin(a*flip),dist=abs(a-part)
   if(cap)return 137-76*smooth(.28,1.52,u)-66*smooth(1.58,2.77,u)
   let h,side,back
   if(male){
     h=[
      114+28*bell(dist,.41)+5*sweep,
      108+16*sweep+4*sin(a*8),
      139+6*cos(a*4),
      108+3*sin(a*9)+3*cos(a*14+phase),
      133+3*cos(a*6),
      102+26*bell(dist,.26)+5*sweep,
      145-8*bell(a,.475)+2*sweep,
      101+6*cos(a*7+v)+7*sweep
     ][id]
     side=short?81:73;back=short?6:1
     h-=6*bell(u-.98,.11)
   }else{
     h=[
       148-72*smooth(.07,1.3,abs(a-part*.8)),
       108+22*bell(dist,.34)+10*sweep,
       129-31*smooth(.13,.85,u),
       100+36*bell(dist,.46),
       114+17*bell(dist,.32)+21*sweep,
       101+4*cos(6*a),
       145-22*smooth(.08,.91,u),
       142-54*smooth(.025,.92,dist)
     ][id]
     side=fall?56:74;back=fall?-17:-5
   }
   h=mix(h,side,pre)-(male?20:16)*bell(u-1.233,male?.163:.128)+3.7*bell(u-1.53,.13)
   return mix(h,back,lapse)+(.9+2.2*variation)*sin(7*a+phase)+1.5*cos(11*a)
 }
 function scalp(a,t){
   a=atan2(sin(a),cos(a))
   const h=fringe(a),k=Math.acos(max(-1,min(1,(h-82)/rise)))*t,st=sin(k),ct=cos(k),e=cos(a)
   const ca=sin(a),ad=atan2(sin(a-part),cos(a-part)),off=.021*sin(8*a+3*t+v)+.014*cos(13*a-8*t+phase)
   const volume=cap?0:(male||fall?10:4)*bell(ad+flip*.46,.67)*bell(t-.55,.34)*st
   const curl=unkempt?7*sin(13*a+6*t+phase)*bell(t-.45,.53)*st:0
   const wave=1+(cap?.31:short?.4:.82)*off+(lod===2?.042:lod===1?.012:0)
   const dive=cap?0:3.3*bell(ad,.091)*smooth(.21,.5,t)
   const back=e>=0?rz:cap?92:fall?112:102
   return V(((rx*wave+curl)*st-dive)*ca+mix(-3*flip,0,t),
    82+rise*ct+2*cos(3*a)*st*st+volume+curl-dive,
    4+e*((back*wave+curl)*st-dive)+volume)
 }
 const m=L(17,8,5)
 patch(L(50,23,15),m,(u,v,i)=>{
   const a=u*tau,t=max(.002,min(1,i/(m-1))),q=scalp(a,t)
   if(i===m){q.x*=.8;q.z*=.77;q.y+=4}
   let r=.76+.081*sin(a*21+t*6)+.124*cos(a*10-5*t)+.12*cos(a*6+6*t)+.12*bell(t-.45,.19)
   r+=(.63+.2*cos(a*18+t*5))*bell(t-.56-.068*cos(3*a),.132)*(.7-.3*sin(a))
   let salt=grey*(.15+.16*abs(sin(a))**5+.03*sin(a*11+3*t)+.035*bell(t-.68,.23))
   return [q,pigment(r*(i===m?.45:1),salt)]
 })
 // Hairline and directional fibres. Their roots start near the part, fan
 // out over the parietal ridge and taper as they fold behind the ear.
 if(lod!==2&&!cap)for(const side of [-1,1]){
   const count=L(fall?11:15,4,0)
   for(let j=0;j<count;j++){
     let f=(j+.20*sin(2.05*j+side+phase))/count
     const start=part*(1-.55*f)+flip*.035*sin(PI*f),pts=[]
     for(let y=0;y<=12;y++){
       const u=y/12
       let a=start+side*(u*(male?2.36:fall?1.61:2.86)+.086*sin(PI*u))
       let t=(.997-.91*f)*(1-u)+.98*u-(male?.112:.067)*sin(PI*u)
       if(slick){
         a=side*(.05+f*1.49+u*(2.76-f*1.37))
         t=(male&&id===6?.941:1)-(.77-.54*f)*sin(PI*u)
       }
       if(fall){
         a=start+side*(u*(1.05+f*1.36)+.12*sin(PI*u))
         t=(.995-.80*f)*(1-u)+.995*u-.086*sin(PI*u)
       }
       let q=scalp(a,t),out=q.clone().sub(V(0,80,5)).normalize()
       q.addScaledVector(out,(male?2.05:1.5)*sin(PI*u)+(hi?.55:.12));pts.push(q)
     }
     let width=mid?4:((j+2)%5===0?5.6:j%2?1.1:1.95)
     let value=[.81,1.74,.74,1.13,.64,1.95,.90,1.38][(j+(side===1?2:0))%8]
     let salt=grey*(.06+.12*sin(f*PI)+.45*((j+(side>0?0:1))%4===1))
     lock(pts,width,value,.42,L(13,7,4),L(4,3,3),salt)
   }
 }
 if(hi&&!cap&&!slick&&!short&&!(male&&id===3)&&!(!male&&id===5)){
   lock([scalp(part,.997),scalp(part,.86),scalp(part+.096*flip,.58),scalp(part+.30*flip,.37),scalp(part+.72*flip,.24),scalp(part+1.17*flip,.14)],1.45,3.21,.25,13,4,grey*.13)
 }
 // Develop a point on the frontal swept surface by horizontal coordinate
 // and height. No tracing planes are used. Tapered tips project in profile.
 function forPoint(x,y,d=0){
   const ux=x/rx,uy=(y-82)/rise
   let z=4+rz*sqrt(max(.06,1-ux*ux-uy*uy))
   return V(x,y,z+d-(!male&&id===1?8:!male&&id===5?5:3.1)*smooth(138,100,y))
 }
 function foreArc(row,width,power=1,accent=true,skew=1){
   const pts=row.map(([x,y,z])=>forPoint(skew*x*w,y,z))
   lock(pts,width,power,.59,L(14,8,5),L(7,5,3),grey*.112)
   if(hi&&accent){
     const curve=pts.map((v,j)=>v.clone().add(V(1.9*skew,0,width*.59*pow(max(0,sin(j/(pts.length-1)*PI)),.56)+.7)))
     lock(curve,max(.9,width*.116),1.65,.51,12,4,grey*.34)
   }
 }
 if(lod!==2&&!cap){
  if(male){
    if(id===0){
      foreArc([[43,155,-3],[20,144,5],[-6,121,6],[-23,111,6],[-49,107,5],[-67,97,0]],7,1.19,true,flip)
      foreArc([[49,162,-4],[20,154,8],[-15,135,7],[-48,117,6],[-60,104,2]],7,.79,false,flip)
    }else if(id===1||id===7){
      const N=L(id===1?8:11,5,0)
      for(let j=0;j<N;j++){
       const h=j/(N-1),x=112*h-56,end=id===1?99+x*.24:93+5*sin(3*j+phase)+.06*abs(x)
       let d=id===1?19:-9
       foreArc([[x*.42+d*.7,168,-5],[x*.62+d,145,5],[x*.81+d*.88,123,7],[x+d*.60,(end+128)*.5,8],[x,end+(abs(x)>48?5:0),5]],.73*112/N,.77+.13*((j*3)%4),j%2===0,flip)
      }
    }else if(id===2){
      for(let j=-2;j<=2;j++)foreArc([[j*18,143-abs(j)*3,-1],[j*19,156,8],[j*16-3,179,5],[j*10-7,193,0]],9.3,.92+abs(j)*.15,true,flip)
    }else if(id===3){
      const N=L(10,6,3)
      for(let j=0;j<N;j++){
       let x=(j/(N-1)-.5)*120,z=6*sin(j+phase),d=sin(j*2)*9
       foreArc([[x*.54-12,173,-3],[x*.52+5,158,14],[x*.92+12,142+z,8],[x-.5*d,121+z,12],[x+4+d,102+z,5]],hi?10:14,.92+.18*cos(j*11),true,flip)
      }
      for(let side of [-1,1])for(let j=0;j<L(7,2,0);j++){
        let a=side*(.16+j*.24),t=.29+.06*sin(phase+j)
        const wind=[scalp(a,t-.18),scalp(a+.2,t),scalp(a-.06,t+.24),scalp(a+.22,t+.42)]
        lock(wind,11,.96+.19*sin(j),1,L(10,5,4),L(6,4,3),grey*.26)
      }
    }else if(id===4&&hi){
      for(let j=-7;j<=7;j++){
       let x=j*.102,pts=[scalp(x,.98),scalp(x-.04,.82),scalp(x+.045,.66),scalp(x+.04,.52)]
       lock(pts,3.2,.79+.5*cos(j),.74,7,4,grey*.29)
      }
    }else if(id===5){
      for(let side of [-1,1]){
       foreArc([[0,177,-2],[21,164,7],[37,140,13],[39,117,11],[29,94,7]],11,.85,true,side)
       foreArc([[12,171,-1],[39,155,9],[51,132,9],[55,110,8],[61,92,1]],10,.95,true,side)
       foreArc([[6,168,5],[14,150,10],[26,126,8],[29,106,7],[21,102,6]],4,.85,false,side)
      }
    }
  }else{
    if(id===1||id===4){
      foreArc([[41,162,-3],[26,151,6],[3,122,8],[-23,108,9],[-45,100,8],[-62,81,6]],id===1?7.5:10,1.09,true,flip)
      foreArc([[48,151,-1],[38,144,4],[18,129,6],[-4,114,7],[-32,108,6],[-47,103,4]],4,.76,true,flip)
      if(id===4)foreArc([[41,172,-1],[9,155,10],[-19,133,9],[-39,119,8],[-53,96,5]],13,.97,true,flip)
    }
    if(id===2||id===5){
      const n=id===5?L(10,5,0):L(7,4,0)
      for(let j=0;j<n;j++){
       let x=(j/(n-1)-.5)*112+(id===2?3.4*sin(phase+j*3.54):0)
       let end=99+4*sin(.13*x+phase)-.002*x*x+(id===2?5.8*sin(j*1.5+phase)-.3:0)
       let adjust=id===2?9+6.5*sin(j*2.26+phase):0,wth=id===5?98/n:((j%2?3.8:5.1)+(mid?2:0))
       foreArc([[x*.33,165,-5],[x*.67+adjust*.64,148,6],[x*.88+adjust,121,6],[x+adjust*.38+2,end+8,6],[x,end,3]],wth,.92+.25*sin(phase+j*3),hi&&j%2===0,flip)
      }
    }
    if(id===3||id===7){
      for(let side of [-1,1]){
       const sign=side===flip?1:-1
       foreArc([[17*sign,158,-5],[28+7*sign,141,6],[45,121,9],[55,102,7],[64,76,5]],7.4,.82,true,side)
      }
    }
  }
 }

 // Back and side curtains for bobs and loose hair. The inner lip turns in so
 // the cut ends have thickness in profile, even beside the neckline.
 if(fall){
   const long=id===7,waves=id===3,bob=id===1
   const length=[0,196,0,269,0,195,0,345][id]
   function curtain(u,t){
     let a=(bob?.845:id===5?.878:id===7?.855:.856)
     a+=(bob?.19:0)*flip*cos(PI*u)+.07*sin(t*PI)
     a+=id!==5?(.043+.08*waves)*sin(2.3*PI*t+.31*flip):0
     a=mix(a,tau-a,u)
     const si=sin(a),co=cos(a),back=smooth(-.03,-1,co)
     const ty=length*t
     let f=(.686+.31*smooth(0,72,ty))-.058*bell(ty-173,61)+.052*sin(a*7+phase)*t
     let zf=(.71+.30*smooth(0,64,ty))-.022*t
     const wave=waves?(9*sin(t*4.3*PI+si+.3*phase)+4*cos(t*6*PI+cos(a*3)+phase))*smooth(.12,.47,t):0
     let y=151-ty+t*t*((bob||id===5?20:long?-17:5)*back+9*flip*si*bob+3*sin(7*a)+1.75*cos(17*a))
     let x=(rx*f+wave+3*bell(t-.63,.19)-11*smooth(.71,1,t)*(bob||id===5)+5*long*t)*si
     if(abs(co)<.46){x=Math.sign(x)*max(abs(x),86*w*sqrt(1-co*co)*bell(y-47,55))}
     let z=6+(co>0?113:119)*zf*co+(wave*.71-6*long*t)*co+4*sin(3*a+phase)*t
     if(long||waves){
       const edge=smooth(-41,-120,y)
       z+=edge*45*co;x+=edge*15*si
     }
     return V(x,y,z)
   }
   const n=L(36,18,10),m=L(17,9,4)
   patch(n,m+1,(u,t,i)=>{
     const f=min(1,i/m),pt=curtain(u,f)
     if(i>m){pt.x*=.88;pt.z*=.82;pt.y+=4}
     let tone=.89+.17*cos(u*61+4*f+phase)+.13*cos(u*115-3*f)+.26*bell(f-.47,.09)
     if(i>m)tone*=.3
     return [pt,pigment(tone,grey*(.19+.09*cos(26*u)))]
   },false)
   for(const side of [0,1]){
     patch(1,m,(u,t)=>{
       const q=curtain(side,t)
       if(u){q.x*=.83;q.z*=.81;q.y+=t*3}
       return [q,pigment(u?.39:.77,grey*.1)]
     },false)
   }
   if(lod!==2)for(const sign of [0,1]){
    const n=L(id===5?11:15,id===5?3:4,0)
    for(let j=0;j<n;j++){
      let s0=.5*(j/n)**1.37,q=[]
      for(let i=0;i<=14;i++){
        const t=.08+.92*i/14
        let u=s0+.007*sin(t*6+s0*4+phase),a=curtain(sign?1-u:u,t)
        a.x*=1.018;a.z*=1.018
        q.push(a)
      }
      const salt=grey*(.085+.47*(j%4===1))
      lock(q,mid?5:j%3===1?5.5:2.6,.76+.47*cos(4*j+phase)+.39,.55,L(13,7,5),4,salt)
    }
    const signX=sign?-1:1,lo=id===7?-163:id===3?-96:id===5?-23:-35
    let front=[[60,107,72],[72,82,70],[74,46,60],[75,11,64],[73,lo*.46,68],[67,lo,77]]
    if(waves)front=[[61,113,73],[72,82,72],[65,30,70],[89,-11,72],[88,-42,87],[73,-73,89],[85,-104,101]]
    if(long)front=[[61,116,71],[75,85,64],[74,27,53],[68,-14,69],[73,-81,110],[85,-134,123],[83,-175,114]]
    lock(front.map(([x,y,z])=>[x*w*signX,y,z]),10.5,1.01,.89,L(17,8,4),L(7,4,3),grey*.27)
    if(hi)lock(front.map(([x,y,z])=>[(x-3)*w*signX,y,z+8]),1.79,1.86,.68,16,4,grey*.03)
   }
 }
 if(!male&&!fall&&!cap&&lod!==2){
   for(let side of [-1,1]){
     let path=[[63,120,63],[74,105,53],[77,83,37],[76,65,29],[76,43,26],[72,22,29]]
     if(id===4)path=[[55,122,74],[71,103,70],[76,80,57],[74,59,50],[71,24,52]]
     if(id===6)path.push([71,5,38],[70,-12,46],[67,-18,41])
     lock(path.map(([x,y,z])=>[x*w*side,y,z]),id===4?8:3.1,.92,.83,L(16,7,4),L(5,4,3),grey*.39)
     if(hi)lock(path.map(([x,y,z],j)=>[(x+3*sin(j*1.55))*w*side,y,z+3]),1.15,1.81,.6,13,4,grey*.16)
   }
 }
 if(knot){
   const high=id===6,y=high?168:24,z=high?-62:-88,r=high?44:37+4*variation
   const center=V(0,y,z)
   function node(a,b){
     const size=r*(1+.066*cos(6*a+2*b)+.042*sin(5*a-3*b))
     return V(sin(b)*cos(a)*size*1.17,sin(b)*sin(a)*size,-cos(b)*size*.88).add(center)
   }
   patch(L(19,12,7),L(12,7,5),(u,t)=>{
     const b=PI*mix(.006,.994,t)
     return [node(u*tau,b),pigment(.80+.21*cos(6*u*tau+2*b)+.13*sin(b*6),grey*.18)]
   })
   if(lod!==2)for(let i=0;i<L(15,6,0);i++){
     const a=tau*i/L(15,6,1)
     const pts=Array.from({length:11},(_,j)=>node(a+.74*j/10,.02+j*.225))
     lock(pts,i%2?2.2:6.2,i%2?1.67:.74,.61,L(11,5,3),4,grey*(.11+.13*sin(a)),V(0,0,-1))
   }
 }
 if(tail){
   const y=cap?0:40
   const pts=[[0,47+y,-86],[0,58+y,-119],[6,42+y,-147],[4,-5+y,-155],[-3,-52+y,-144],[-5,-90+y,-146],[6,-131+y,-159]]
   lock(pts,32,1,.97,L(18,12,7),L(16,10,6),grey*.12,V(0,0,-1),.42)
   if(lod!==2)for(let j=0;j<L(13,5,0);j++){
     let a=j*2.4
     lock(pts.map(([x,y,z],k)=>[x+(11+18*sin(k*.51))*sin(a+k*.23),y+7*cos(k+a),z+(8+16*sin(k*.49))*cos(a+k*.24)]),
       6+3*cos(j),.88+.43*sin(j),.78,L(14,7,4),4,grey*.16,V(0,0,-1))
   }
 }
 const geometry=geo(pos,indices,null,colors),finish=mat(0xffffff,.68,0,{side:T.DoubleSide,vertexColors:true})
 const object=add(p,geometry,finish,'Swept hair')
 object.castShadow=true
 return object
}

