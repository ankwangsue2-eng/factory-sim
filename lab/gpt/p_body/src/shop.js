// Service staff • dimensions are in the shared pattern's local millimetres.
// The paper patterns below follow the outline of each supplied front/side pair.
;(function(){
function workshop(c,job,outfit){
 const cook=job==='cook', clean=job==='cleaner', cinema=job==='cinema'
 const detail=c.lod===0, show=c.lod<2, L=(n,m,f)=>[n,m,f][c.lod]
 const twill=cinema?0x916c53:clean?0x694e3d:0x705441
 const piping=cinema?0x523529:0x433026
 const shirt=outfit.coat
 const root=c.root, head=c.head, torso=c.upper
 c.tunic(shirt,{hem:cinema?-70:-94,fit:cook?.05:clean?.16:.68})
 const bib=group(torso,'Apron • cut and stitched'), shirtDetails=group(torso,'Uniform • placket and insignia')
 const canvas=mat(twill,.94,0,{side:T.DoubleSide}), seam=mat(piping,.96), main=mat(shirt,.93,0,{side:T.DoubleSide}), badge=mat(0xe0dbd1,.37,.31), brass=mat(0xb59a6e,.49,.18), silver=mat(0xb5b3b0,.46,.25)
 const tp=(x,y,d=0)=>c.P(x,y,d)
 const drawLine=(p,m,pts,r=1,n=10)=>show&&rope(p,m,pts,r,L(n,Math.max(4,n>>1),3),L(4,3,3))
 function thread(p,m,F,r=1,n=12){let pts=[];for(let i=0;i<=n;i++)pts.push(F(i/n));return drawLine(p,m,pts,r,n)}
 // Render lapel and waist ruching as thin, continuous surfaces.
 function ribbon(p,m,line,r,w){
   let track=new T.CatmullRomCurve3(line.map(vec))
   return grid(p,m,2,L(19,10,5),(s,t)=>{
     let mid=track.getPoint(t),cross=track.getTangent(t).cross(V(...w)).normalize()
     return mid.addScaledVector(cross,(s-.5)*r*(.84+.16*sin(PI*t))).toArray()
   })
 }
 // Facing. A channel separates the zipper halves; chef's jacket uses offset studs.
 if(cinema){
   const neck=mat(0x38373a,.95,0,{side:T.DoubleSide})
   function collar(a,t){
    let rx=51+15*t,c=cos(a)
    return V(sin(a)*rx,499-8*t-(13+6*t)*max(0,c)-7*(1-c*c),-6+(58+13*t)*c)
   }
   grid(shirtDetails,neck,L(32,18,9),2,(s,t)=>collar(s*tau,t).toArray(),true)
   thread(shirtDetails,mat(0x282628),k=>collar(tau*k,0),1.6,26)
 }else{
   function collar(u,v){
    let delta=clean&&detail?.031+.078*(1-v)**3:.095+.12*(1-v)**3,a=mix(delta,tau-delta,u),z=cos(a)
    return V(sin(a)*(clean&&detail?46+16*v:51+16*v),(detail&&clean?521-41*v-28*max(z,0)**3-3*sin(a)**2:531-48*v-12*max(z,0)**3-5*sin(a)**2),
      -5+(clean&&detail?54+24*v:57+20*v)*z+6*max(0,z)*v)
   }
   grid(shirtDetails,main,L(36,17,9),4,(s,t)=>collar(s,t).toArray())
   const bind=cook?brass:mat(0x938573)
   thread(shirtDetails,bind,k=>collar(k,0),1.7,28)
   for(let s of [0,1])thread(shirtDetails,bind,k=>collar(s,k),1.65,6)
   if(cook){
    let pts=[[-58,316],[-58,395],[-58,429],[-57,440],[-51,445],[-29,446],[-2,446],[6,447]]
    drawLine(shirtDetails,brass,pts.map(([x,y])=>tp(x,y,4)),1.7,16)
    for(let s of [-1,1]){
     let p=tp(45*s,425,3.2)
     sphere(shirtDetails,silver,...p.toArray(),7.1,7.1,3.5,L(12,7,4),L(5,4,3))
     if(detail)sphere(shirtDetails,cream,p.x,p.y+1,p.z+2,5.9,5.9,2.4,9,4)
    }
    for(let s of [0,1]){let p=collar(s,1);drawLine(shirtDetails,brass,[p,tp(p.x,461,6),tp(p.x,446,4)],1.7,6)}
   }else{
    for(let s of [0,1]){
     let p=collar(s,1)
     drawLine(shirtDetails,bind,[p,tp(s? -6:6,460,6),tp(s?-1.5:1.5,428,3),tp(s?-1.4:1.4,351,3),tp(s?-1.5:1.5,298,4)],1.5,14)
     if(detail)thread(shirtDetails,bind,k=>tp(s?-7:7,447-150*k,3),.72,9)
    }
    let p=tp(0,426,8)
    sphere(shirtDetails,silver,...p.toArray(),5,7,4,8,5)
    if(show)drawLine(shirtDetails,silver,[tp(-2,424,9),tp(-2,403,10),tp(2,403,10),tp(2,424,10)],1.25,9)
   }
 }
 // Wrap a half apron around the hips; the back remains open around the trousers.

 const shopCut=(cook||cinema)&&detail
 const cutWaist=clean&&detail
 const top=shopCut?(cook?355:146):cutWaist?122:clean?100:cinema?111:96
 const bottom=shopCut?(cook?-415:-252):cutWaist?-301:clean?-308:cinema?-279:-411
 // The split trails behind the side seam. A soft arc, not a flat skirt plane,
 // connects the centre panel to the open sides of the apron.
 const drapeRows=[[ -top,135,121,-48],[-89,142,128,-50],[-55,153,132,-52],
   [-12,162,137,-53],[35,170,141,-55],[94,174,145,-56],[176,179,151,-58],
   [259,183,157,-60],[-bottom,185,160,-61]]
 function cloth(x,y,d=0){
    const [,r,z,b]=section(drapeRows,-y),s=abs(x),down=top-y
    const v=sat(down/(top-bottom)),a=1.93*x,ca=cos(a),sa=sin(a)
    const valley=(t,w)=>.72*bell(t+w*.85,w)-bell(t,w*.63)
    // Relaxed pulls, primarily between the sash edges and pocket corners.
    let h=4.6*valley(down-52+43*(s-.37)+(x>0?6:-3),14)*bell(s-.48,.37)
    h+=3.1*valley(down-73+74*(s-.28),16)*bell(s-.46,.32)
    h+=4.6*valley(down-210+170*(s-.21)+(x<0?13:-9),27)*bell(s-.34,.31)
    h+=3.7*valley(down-266+95*(s-.33),28)*bell(s-.52,.23)
    h+=4.1*valley(down-303-185*(x-.1),44)*bell(x-.12,.36)
    h+=4.2*valley(down-319+219*(s-.24),43)*bell(s-.34,.35)
    h+=smooth(.24,.94,v)*(2.55*sin(19*x+v)+1.5*sin(33*x-2*v)+1.2*sin(45*x+4.5*v))
    h+=3.5*bell(s-.67,.17)*sin(28*s-v*3)
    h*=1.18*smooth(26,51,down)
    h+=7*bell(s-.55,.3)*smooth(25,44,down)*smooth(157,55,down)
    let yr=y-4.5*cos(PI*x)*(1-v)-1.2*sin(6*x+3*v)+
      smooth(.68,1,v)*(23*s**1.8+1.55*sin(13*x+.65))
    const side=ca>=0?ca:ca/.352
    let dz=ca>=0?6+(z-6)*pow(ca,.89):6+(6-b)*side
    dz+=bell(s-.36,.24)*smooth(5,-90,y)*4
    return V((r+h*.68+d)*sa,yr,dz+(h+d)*ca)
 }
 function clothPattern(parent,base,yt,yb){
   const threadColor=col(0x36211c)
   const stitchColor=col(0x97745a)
   const soft=mat(0xffffff,.947,0,{side:T.DoubleSide})
   // Narrow, turned tape follows the same surface in the stride pass.
   function edge(fn,n,w,tint=threadColor){
    grid(parent,soft,n,1,(u,v)=>{
      let q=fn(u,(v-.5)*w)
      return [q.x,q.y,q.z,u,v,tint]
    })
   }
   grid(parent,soft,46,29,(u,v,j)=>{
    // Concentrate edge loops where the short dart folds leave the waistband.
    v=j<2?.038*j:j<11?.076+(j-2)*.020:j<19?.256+(j-11)*.048:.64+(j-19)*.036
    const x=u*2-1,s=abs(x),y=mix(yt,yb,v),h=yt-y
    const p=cloth(x,y)
    let val=.963-.12*s**1.5-.22*bell(h-35,17)
    val-=.42*bell(h-57+56*(s-.38),7.8)*bell(s-.41,.32)
    val+=.24*bell(h-67+56*(s-.38),9)*bell(s-.41,.31)
    val-=.33*bell(h-72+76*(s-.28),7.9)*bell(s-.49,.23)
    val-=.15*bell(h-54+22*s,10)*bell(s-.10,.45)
    val-=.27*bell(h-300-187*(x-.08),23)*bell(x-.04,.48)
    val-=.28*bell(h-309+240*(s-.25),29)*bell(s-.34,.32)
    val-=.15*bell(h-271,7)*(1-smooth(.59,.77,s))
    val-=.18*bell(s-.69,.045)*smooth(67,158,h)
    val+=.047*sin(21*x+1.7*v)+.021*sin(42*x-2*v)
    val-=.19*smooth(.97,1,s)+.16*smooth(.955,1,v)
    return [p.x,p.y,p.z,u,v,col(base).multiplyScalar(max(.27,val))]
   })
   edge((u,k)=>cloth(u*2-1,yb+1+k,1.5),46,2.4)
   edge((u,k)=>cloth(u*2-1,yb+11+k,1.3),46,1.16)
   for(let s of [-1,1])edge((u,k)=>cloth(s*(.994+k*.003),mix(yt-32,yb,u),1.5),26,2.7)
   // The original pocket is empty. Two vertical tacks divide three channels.
   const tack=.266,extent=.746
   function pocket(x,v,k=0){
    let y=mix(24,-139,v)-4*cos(2.8*x)
    let r=abs(x),drop=smooth(.84,1,v),d=min(abs(r-tack),extent-r)
    let swell=smooth(0,.12,d)*(1-drop)
    let wave=5.2*sin(PI*v)*bell(r-.36,.27)*sin(8*v+10*r)+1.6*bell(v-.29,.14)*cos(21*r)
    return cloth(x,y,3.4+swell*(6.5-.8*v+wave)+2*bell(v-.03,.05)+k)
   }
   grid(parent,soft,36,13,(u,v)=>{
     let x=extent*(u*2-1),q=pocket(x,v),r=abs(x)
     let pull=v-1.13+r*1.05+(x<0?.155:-.03)
     let val=.91+.056*cos(17*x-1.7*v)-.34*bell(pull,.131)*bell(x,.65)
        -.20*bell(v-.78+1.02*r,.10)*bell(r-.41,.27)+.15*bell(pull-.16,.12)*bell(x,.65)
        -.15*bell(r-tack,.029)-.14*bell(v-.055,.04)-.11*bell(v-.99,.04)
     return [q.x,q.y,q.z,u,v,col(base).multiplyScalar(max(.27,val))]
   })
   for(let v of [0,.077,1])edge((u,k)=>pocket(extent*(2*u-1),v+k/163,1.2),36,v===.077?1.2:2.4)
   for(let s of [-1,1])for(let xp of [extent,tack]){
     edge((u,k)=>pocket(s*xp+k*.0034,u,1.4),17,xp===extent?2.2:1.6)
     edge((u,k)=>pocket(s*(xp-.009)+k*.0034,u,1.4),17,.87,stitchColor)
   }
 }
 const panels=[
 [top,139,124,-14],[top-33,145,129,-21],[26,159,134,-27],[0,164,136,-32],
 [-80,177,141,-37],[-140,181,146,-35],[bottom+11,clean?190:193,clean?173:151,-42],
 [bottom,clean?190:193,clean?173:151,-43]
 ]
 function apron(x,y,d=0){
   if(cutWaist)return cloth(x,y,d)
   let t=1
   while(t<panels.length-1&&panels[t][0]>y)t++
   let p=panels[t-1],q=panels[t],u=sat((p[0]-y)/(p[0]-q[0]))
   let a=1.55*x,r=mix(p[1],q[1],u),z=mix(p[2],q[2],u),back=mix(p[3],q[3],u)
   let relaxed=smooth(top,bottom,y),extra=sin(a*8-relaxed*1.1)*3.5*relaxed+cos(13*a+relaxed)*2
   let h=y+(6*abs(x)**2+1.5*cos(7*a))*smooth(bottom+70,bottom,y)
   return V((r+extra*.35+d*.46)*sin(a),h,back+(z-back)*pow(max(.0001,cos(a)),.58)+d+extra)
 }


 // A continuous apron for the chef. Unlike the short concession apron,
 // there is no belt seam across the chest panel, just a tie at the back.
 const pouch=[]
 const servingRows=cook?
 [[-355,109,138,.82],[-309,114,148,.88],[-258,119,144,.94],[-213,123,139,1.05],
  [-158,132,132,1.34],[-125,137,131,1.56],[-90,144,131,1.78],
  [-40,155,135,1.89],[0,162,141,1.91],[76,168,149,1.92],
  [158,173,154,1.93],[272,178,158,1.94],[415,182,164,1.96]]:
 [[-146,130,123,1.83],[-104,138,127,1.85],[-67,148,132,1.87],
   [-29,158,135,1.90],[16,166,140,1.91],[80,173,146,1.96],
   [162,181,151,1.985],[252,188,157,1.99]]
 function shopTwill(x,y,d=0){
  const [,rad,z,sweep]=section(servingRows,-y),s=abs(x)
  const a=sweep*x,ca=cos(a),sa=sin(a),r=rad*sa/sin(min(PI*.5,sweep))
  const length=(top-y)/(top-bottom),waist=cook?94:110
  const valley=(t,w)=>.78*bell(t-w*.78,w*.86)-bell(t,w*.57)
  const tack=smooth(8,56,top-y)
  let f=6.8*valley(y-waist+28-76*(s-.27),16)*bell(s-.36,.29)
  f+=4.1*valley(y-waist+48-92*(s-.23),13)*bell(s-.35,.25)
  f+=3.8*valley(y+88-126*(s-.23)+(x>0?5:-19),23)*bell(s-.24,.26)
  f+=4.6*valley(y+165-157*(s-.28),24)*bell(s-.31,.32)
  f+=3*valley(y+212-76*(s-.21),33)*bell(s-.45,.27)
  f+=3.2*sin(x*18+y*.008)*smooth(84,-174,y)
  f+=1.7*sin(30*x-y*.016)*smooth(196,15,y)
  if(cook)f+=4.1*valley(s-.69+.001*(y-210),.133)*bell(y-222,84)
  f*=tack
  const skirtZ=7+(z-7)*Math.sign(ca)*pow(abs(ca),.88)
  const capeZ=cook?tp(r,y,13+f*.28).z:skirtZ
  const blend=cook?smooth(87,197,y):0
  const raise=smooth(bottom+118,bottom,y)*((cook?29:23)*s**1.72+1.65*sin(11*x-.4))
  const dy=-4*(1-s)*bell(y-top,100)+1.9*sin(4*x-.45)*bell(y-waist,69)+raise
  const room=4.1*bell(s-.58,.23)*bell(y-45,76)
  return V(r+(f*.56+room+d)*mix(sa,0,blend),y+dy,mix(skirtZ,capeZ,blend)+(f+room+d)*mix(ca,1,blend))
 }
 function makeServiceApron(){
   const base=cook?0x705341:0x987457,waist=cook?94:110
   const satin=mat(0xffffff,.941,0,{side:T.DoubleSide})
   const dark=col(cook?0x37231d:0x4c3123)
   const golden=col(cook?0x927563:0xb99272)
   function hem(fn,n,w,c=dark){
     grid(bib,satin,n,1,(u,v)=>[...fn(u,(v-.5)*w).toArray(),u,v,c])
   }
   grid(bib,satin,42,cook?41:28,(u,v)=>{
     const x=u*2-1,s=abs(x),y=mix(top,bottom,v),p=shopTwill(x,y)
     const strain=bell(y-waist+28-76*(s-.27),9.3)*bell(s-.39,.28)
     const pinch=bell(y-waist+48-92*(s-.23),10)*bell(s-.41,.26)
     const dart=bell(y+88-126*(s-.23)+(x>0?5:-19),20)*bell(s-.24,.25)
     const dart2=bell(y+168-170*(s-.26),28)*bell(s-.29,.29)
     let val=.984-.107*s**1.28-.31*strain-.19*pinch-.286*dart-.27*dart2
     val-=.11*bell(y-26,8)*bell(s-.53,.29)+.18*smooth(.964,1,s)
     val-=.13*bell(s-.59,.058)*smooth(-33,-218,y)
     val+=.055*sin(23*x+.009*y)+.03*sin(37*x-.013*y)
     if(cook){
       val-=.16*bell(y-324,20)*bell(x+.46,.39)
       val-=.19*bell(s-.69+.001*(y-210),.101)*bell(y-222,84)
       val-=.20*bell(y-225+152*s,19)*bell(s-.36,.22)
     }else{
       val-=.20*bell(y-109,17)
       val-=.32*bell(x-.46,.22)*bell(y-29,50)
     }
     return [p.x,p.y,p.z,u,v,col(base).multiplyScalar(max(.31,val))]
   })
   for(const side of [-1,1]){
     for(const k of [0,1])hem((u,b)=>shopTwill(side*(.995-.018*k+b*.0034),mix(top,bottom,u),1.58),40,k?.82:2.45,k?golden:dark)
   }
   const stitch=(y,d,n,w,k=dark)=>hem((u,b)=>shopTwill(u*2-1,y+b,d),n,w,k)
   stitch(bottom+1.2,1.3,42,2.65)
   stitch(bottom+12,1.3,42,1.13)
   if(cook){
     stitch(top-1,1.3,42,2.6)
     stitch(top-22,1.3,42,1.2)
     stitch(top-18,1.3,42,.81,golden)
   }
   // Twin turned-in patch pockets. The right concession pocket opens
   // around the resting hand so the fingers slide behind its top edge.
   for(const s of [-1,1]){
     const wide=cinema&&s>0,before=bib.children.length
     const pose=(u,v,k=0)=>{
       let x=s*mix(wide?.138:.232,.775,u),y=mix(cook?19:42,cook?-152:-111,v)
       let relax=smooth(.72,1,v),w=sin(PI*u)
       let sag=(wide?8:5)*(1-v)*w
       let softness=5.8*bell(v-.60+.47*u,.118)-4.3*bell(v-.54+.53*u,.097)
       let gap=(8+softness)*(1-relax)
       if(wide)gap+=33*smooth(.84,.12,v)+11*bell(u-.16,.21)*bell(v-.24,.33)
       return shopTwill(x,y-sag,4+gap*w+1.25*bell(v-.05,.05)+k)
     }
     grid(bib,satin,17,12,(u,v)=>{
       const q=pose(u,v)
       const shade=.929-.136*bell(v-.06,.046)-.129*bell(u-.02,.054)
       -.302*bell(v-.54+.53*u,.088)+.082*bell(v-.60+.47*u,.12)
       -.12*bell(v-.9+.78*u,.19)-.117*bell(v-1,.04)
       return [q.x,q.y,q.z,u,v,col(base).multiplyScalar(shade)]
     },false,s<0)
     for(let v of [0,.088,1])hem((u,b)=>pose(u,v+b/163,1.66),17,v===.088?1.2:2.2)
     for(let u of [0,1])hem((v,b)=>pose(u+b*.0076,v,1.57),12,1.89)
     hem((u,b)=>pose(u,.066+b/163,1.67),17,.84,golden)
     if(wide){
       const local=group(c.upper,'Apron • pocket ease')
       const set=bib.children.slice(before),piece=collect(bib,set,false)
       for(const o of set){bib.remove(o);o.geometry.dispose()}
       const obj=add(local,piece,satin,'Apron • moving pocket')
       obj.frustumCulled=false
       const anchor=group(obj,'Pocket mouth / hand registration')
       anchor.position.copy(pose(.37,0))
       c.pocketMouth=anchor
       c.pocketPanel=piece
       const pos=piece.attributes.position.setUsage(T.DynamicDrawUsage)
       let step=0
       for(const o of set){
         const num=o.geometry.attributes.position.count
         const isPanel=o===set[0]
         for(let j=0;j<num;j++){
           const i=j+step
           const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
           const u=isPanel?(j%18)/17:0
           const v=isPanel?Math.floor(j/18)/12:(42-y)/153
           const edge=o===set[4]||o===set[5]
           const along=isPanel?u:edge?0:(j%18)/17
           const lift=sin(PI*along)*(26*smooth(.84,.12,v)+7*bell(along-.16,.21)*bell(v-.24,.33))
           const a=mix(.138,.775,along)*section(servingRows,-y)[3]
           pouch.push([pos,i,x,z,sin(a)*lift,cos(a)*lift])
         }
         step+=num
       }
     }
   }
   if(cook){
     for(const side of [-1,1]){
       const strap=new T.CatmullRomCurve3([[side*38,492,-63],[side*56,500,-46],
         [side*69,497,17],tp(side*76,477,9).toArray(),tp(side*84,437,9).toArray(),
         tp(side*90,396,10).toArray(),shopTwill(side*.794,354,-2).toArray()].map(vec))
       function line(t,r){
         let p=strap.getPoint(t),n=strap.getTangent(t)
         let offset=V(side,0,0).addScaledVector(n,-side*n.x).normalize()
         return p.addScaledVector(offset,11.5*r)
       }
       grid(bib,satin,4,24,(u,v)=>[...line(v,u*2-1).toArray(),u,v,col(base).multiplyScalar(.85+.15*sin(PI*u))])
       for(let k of [-1,1])hem((u,b)=>line(u,k*.93+b/11.5),24,1.56)
       const end=shopTwill(side,92),knot=V(0,96,-109)
       const pts=[end,V(side*141,96,-41),V(side*116,97,-67),V(side*65,98,-96),knot]
       ribbon(bib,canvas,pts,20,[side*.44,0,-1])
     }
     ribbon(bib,canvas,[[-43,493,-68],[0,492,-76],[43,493,-68]],22,[0,0,-1])
   }
 }
 if(shopCut)makeServiceApron()
 else if(cutWaist)clothPattern(bib,0x735846,top,bottom)
 else {
 let apronMesh=grid(bib,mat(0xffffff,.94,0,{side:T.DoubleSide}),L(36,20,9),L(18,9,5),(u,v)=>{
    let x=u*2-1,y=mix(top,bottom,v),p=apron(x,y)
    let val=.88-.10*bell(v-.07,.038)+.057*sin(11*x+v*1.5)+.045*cos(23*x-3*v)
    return [p.x,p.y,p.z,u,v,col(twill).multiplyScalar(val)]
 })
 if(detail)darkOutline(apronMesh,1.05,0x35261e)
 thread(bib,seam,u=>apron(u*2-1,bottom+8,1.5),1.1,25)
 // Pockets are separate stitched overlays with turned hems.
 function pocket(x1,x2,y1,y2){
    let pocketMat=mat(clean?0x694d3e:cook?0x715542:0x946f56,.95,0,{side:T.DoubleSide})
    let face=(u,v)=>apron(mix(x1,x2,u),mix(y1,y2,v),4+sin(u*PI)*(5-2*v+(cinema&&x1>0?17*(1-v):0)))
    grid(bib,pocketMat,L(12,6,3),L(7,4,2),(u,v)=>face(u,v).toArray())
    thread(bib,seam,x=>face(x,0),1.45,13)
    if(detail)thread(bib,seam,x=>face(x,.09),.67,13)
    thread(bib,seam,x=>face(x,1),1,13)
    for(let edge of [0,1])thread(bib,seam,y=>face(edge,y),1,9)
    if(clean)for(let u of [.345,.655])thread(bib,seam,y=>face(u,y),1,9)
 }
 if(clean)pocket(-.80,.80,-4,-158)
 else for(let s of [-1,1])pocket(s<0?-.80:.265,s<0?-.265:.80,cinema?9:-11,cinema?-143:-182)

 }
 // Back tie. Cinema staff wear the bow on the front of their short apron.
 const tieSide=cinema?1:-1,tieY=shopCut&&cook?96:top-17,tieZ=cutWaist?-108:cinema?137:-110
 const bandPoint=(a,t)=>shopCut?
    V((133+7*t+1.3*cos(a*4+t*2))*sin(a),top+5-t*37-6*cos(a-.3)+2*sin(3*a+t*2),
      14+(117+3*t+1.84*sin(4*a+t*3))*cos(a)):cutWaist?
    V((138+5*t+.95*cos(5*a+3*t))*sin(a),
      top+4-t*34-5*cos(a-.15)+.88*sin(5*a+2*t),
      11+(119+3*t+1.8*sin(3*a+t*2))*cos(a)):
    V((142+7*t)*sin(a),top+4-t*34+2*cos(3*a+t*3),
   13+(117+5*t)*cos(a)+5*max(0,cos(a))*(1-t))
 if(!shopCut||!cook)grid(bib,canvas,L(40,21,9),4,(u,v)=>bandPoint(tau*u,v).toArray(),true)
 if(show){
    if(!shopCut||!cook)for(let y of shopCut?[0,.58,1]:[0,1])thread(bib,seam,k=>bandPoint(tau*k,y),1.3,33)
    let knot=group(bib,'Tied sash')
    knot.position.set(0,tieY,tieZ);if(!cinema)knot.rotation.y=PI
    if(shopCut){
      knot.scale.set(.91,1.2,1.16)
      knot.rotation.x=-.105
      if(cinema){knot.position.set(-82,tieY,109);knot.rotation.y=-.62;knot.scale.set(.80,1.10,.90)}
    }
    if(cutWaist){knot.scale.set(1.1,1.28,1.16);knot.rotation.x=-.096}
    for(let s of [-1,1]){
       ribbon(knot,canvas,[[s*7,1,5],[s*40,12,2],[s*67,6,0],[s*51,-25,5],[s*13,-5,10]],20,[0,0,1])
       ribbon(knot,canvas,[[s*6,1,3],[s*16,-41,14],[s*28,-93,27],[s*(s<0?24:41),s<0?-181:-155,cutWaist?50:32]],20,(cutWaist||shopCut)?[.73*s,0,1]:[0,0,1])
    }
    sphere(knot,canvas,0,0,11,13,15,11,9,6)
 }
 if(cook&&!detail){
    // Full-length canvas bib and straps arc from behind the collar onto the chest.
    let face=(x,v)=>tp(x*(112+20*v),328-253*v,8+3*v)
    grid(bib,canvas,L(25,14,7),L(11,6,4),(s,t)=>face(s*2-1,t).toArray())
    for(let s of [-1,1]){
      ribbon(bib,canvas,[[s*34,492,-70],[s*49,497,-65],[s*61,498,-31],[s*72,497,29],tp(s*83,464,13).toArray(),tp(s*93,396,8).toArray(),tp(s*98,324,7).toArray()],22,[s*.3,1,1])
      thread(bib,seam,v=>face(s,v),1,13)
    }
    ribbon(bib,canvas,[[-43,493,-68],[0,492,-76],[43,493,-68]],22,[0,0,-1])
    thread(bib,seam,k=>face(k*2-1,0),1.7,17)
    thread(bib,seam,k=>face(k*2-1,.095),.8,17)
 }
 if(show){
   let x=cook&&shopCut?-66:cook?-74:-77,y=cook&&shopCut?304:cook?276:clean&&detail?355:cinema&&shopCut?353:339
   let tag=group(cook?bib:shirtDetails,'Brushed metal badge')
   tag.position.copy(shopCut&&cook?shopTwill(-.54,y,9):tp(x,y,cook?17:7));tag.rotation.y=clean&&detail?-.40:-.32;tag.rotation.x=-.075
   cube(tag,seam,0,0,0,66,22,4)
   cube(tag,badge,0,.3,2.4,63,19,3)
   if(detail)cube(tag,cream,-1,7.2,4.4,58,1.5,.5)
   if(cook){
     cube(tag,silver,0,27,-2.4,10,39,5)
     cube(tag,badge,0,45,-7,12,22,14)
   }
   const text=textTex('AN’S',224,94,cinema?'bold 78px Arial':'76px Georgia',cook?'#f4dbac':cinema?'#deb77e':'#a07842')
   let m=unlit(0xffffff,{map:text,alphaTest:.23,side:T.DoubleSide})
   grid(cook?bib:shirtDetails,m,9,3,(u,v)=>[...(shopCut&&cook?shopTwill(.55+(u-.5)*.456,y-1+23*(.5-v),4.3):tp(72+(u-.5)*(cook?56:55),y-1+23*(.5-v),cook?12:4)).toArray(),u,1-v])
 }
 // Fabric follows the leading knee. Use one continuous ease shared by the
 // panel, its patch pocket and hem stitches so no seam pulls away in motion.
 // All apron surfaces share a single animated vertex buffer. Merge the
 // ties, patches and hems before evaluating their per-vertex stride weights.
 if(cutWaist){
   const pieces=[]
   bib.traverse(o=>{if(o.isMesh)pieces.push(o)})
   const combined=collect(bib,pieces,false)
   bib.clear()
   for(const part of pieces)part.geometry.dispose()
   add(bib,combined,mat(0xffffff,.94,0,{vertexColors:true,side:T.DoubleSide}),'Cut twill • sash, pleats and tack seams')
 }
 const fabric=[]
 if(clean){
   const rules=new Map()
   bib.traverse(o=>{
     if(!o.isMesh||rules.has(o.geometry))return
     const a=o.geometry.attributes.position
     const keep=[]
     for(let i=0;i<a.count;i++){
       let x=a.getX(i),y=a.getY(i)
       if(y>=42)continue
       let waist=cutWaist?smooth(48,-179,y):smooth(42,-253,y),edge=cutWaist?1-.64*smooth(127,190,abs(x)):1-.45*smooth(127,202,abs(x)),side=.5+.5*Math.tanh(x/49)
       keep.push([i,a.getY(i),a.getZ(i),waist*edge,side])
     }
     if(keep.length){
       a.setUsage(T.DynamicDrawUsage)
       rules.set(o.geometry,true)
       fabric.push([a,o.geometry,keep])
       o.frustumCulled=false
     }
   })
 }
 function stride(f){
   const leading=cos(f.a+.48)
   const swing=s=>.5*(Math.hypot(s,.15)+s)
   const left=18+90*swing(-leading),right=18+90*swing(leading)
   for(let [buf,g,keep] of fabric){
     for(let [i,y,z,influence,side] of keep){
       const lift=f.active?influence*1.044*mix(left,right,side):0
       buf.setY(i,y+.126*lift)
       buf.setZ(i,z+lift)
     }
     buf.needsUpdate=true;g.computeVertexNormals()
   }
 }
 let folded=false
 function foldPocket(handFree){
   if(!pouch.length||folded===handFree)return
   folded=handFree
   for(const [a,i,x,z,lx,lz] of pouch){a.setX(i,handFree?x-lx:x);a.setZ(i,handFree?z-lz:z)}
   pouch[0][0].needsUpdate=true;c.pocketPanel.computeVertexNormals()
 }
 return {detail,show,L,drawLine,thread,ribbon,main,canvas,silver,brass,badge,apron,stride,foldPocket}
}


function capUniform(c,k,cook){
 const {show,detail,L,drawLine,thread}=k
 const p=group(c.head,cook?'Chef cap • net and pleated mask':'Concession • baseball cap')
 const fabric=mat(cook?0xf7f7f6:0x3b3b3e,.89,0,{side:T.DoubleSide})
 const band=mat(cook?0xe6e6e2:0x313034,.94,0,{side:T.DoubleSide})
 const binding=mat(cook?0xd0cfcd:0x232329,.96),stitch=mat(cook?0xe6e3de:0x55555a)
 function crown(a,t){
  let sa=sin(a),ca=cos(a),k=t*1.542,flute=cook?sin(12*a+t*4)*2.1+1.69*sin(23*a-8*t):.57*sin(6*a+1)
  let r=sin(k)**.80*(.99+t*.01),edge=91+23*max(0,ca)**1.5-16*max(0,-ca)**2
  let y=mix(edge,201,cook?pow(max(.001,cos(k)),.92):cos(k))+.45*flute
  return V(sa*(88+flute)*r,y,3+ca*((ca>0?114:100)+flute)*r)
 }
 const hat=grid(p,fabric,L(44,20,10),L(11,5,4),(u,v)=>crown(tau*u,.006+.994*v).toArray(),true)
 if(detail)darkOutline(hat,1,cook?0x99979a:0x312d31)
 thread(p,binding,k=>crown(k*tau,1),2,32)
 if(!cook){
  if(show)for(let i=0;i<6;i++){
   let a=i*PI/3
   thread(p,band,t=>crown(a,t),1.04,12)
   if(detail)thread(p,stitch,t=>crown(a+.04,t),.33,12)
   if(detail){
    let eyelet=crown(a+PI/6,.68)
    sphere(p,binding,...eyelet.toArray(),2.25,2.15,2.25,6,4)
   }
  }
  sphere(p,band,0,202,3,7,3.9,7,10,4)
 }
 function peak(u,t){
  let f=u*2-1,h=(1-f*f)**.55
  return V(f*(83+3*t-(1-h)*2),121-18*f*f-13*t+(cook?2:0),43+h*(68+t*(cook?67:85)))
 }
 grid(p,band,L(26,16,7),2,(u,v)=>{
  let m=peak(u,0)
  let p=crown((u*2-1)*1.24,.92);p.x*=.92;p.z*=.9;return m.lerp(p,v).toArray()
 })
 let brim=grid(p,band,L(26,16,7),5,(u,v)=>peak(u,v).toArray())
 thread(p,binding,u=>peak(u,1),2.6,24)
 if(detail)for(let v of [.84,.92])thread(p,stitch,u=>peak(u,v),.56,26)
 if(!cook)return
 const net=mat(0xefefef,.91,0,{side:T.DoubleSide})
 function hairnet(u,v){
  let a=mix(.92,tau-.92,u),t=sin(PI*v),sa=sin(a),ca=cos(a)
  let crease=(sin(a*13+2.6*v)+.6*cos(a*17-5*v)+.4*sin(22*a+v))*2.8
  let rim=10-19*max(-ca,0)+82*smooth(-.44,-.18,ca)+2.0*sin(a*19)
  return V(sa*(89+10*t+crease-15*v**4),mix(106,rim,v),ca*(109+12*t+crease)-2)
 }
 grid(p,net,L(39,19,10),L(10,6,3),(u,v)=>hairnet(u,v).toArray())
 thread(p,binding,u=>hairnet(u,1),1.65,28)
 function faceMask(u,t){
   let a=1.35*(u*2-1),ca=cos(a),sa=sin(a),middle=bell(a,.54)
   let crease=3*sin(t*5*PI)*sin(PI*t)
   return V(sa*(74-7*t*t),mix(42+7*middle,-22-29*ca,t),30+ca*(93-24*t*t)+middle*(10-18*t)+crease)
 }
 const gauze=mat(0xfdfcfb,.91,0,{side:T.DoubleSide})
 let mask=grid(p,gauze,L(28,14,8),L(22,10,5),(u,v)=>faceMask(u,v).toArray())
 if(show){
   for(let t of [0,.31,.55,.82,1])thread(p,t===0||t===1?binding:stitch,u=>faceMask(u,t),t===0||t===1?1.15:1,15)
   for(let s of [-1,1]){
    let ix=(s+1)/2
    thread(p,binding,v=>faceMask(ix,v),1,8)
    drawLine(p,gauze,[faceMask(ix,0),[s*75,67,25],[s*76,85,6],[s*75,79,-18],[s*72,34,-20],[s*71,7,25],faceMask(ix,1)],1.55,16)
   }
 }
}
// The local grip axis follows X in makeHand. Anchor the wrist to the prop,
// rather than separately key framing two tracks which could drift.
function gripped(f,side,pt,q,curl=1,pole=[side*.47,-1,-.60]){
 f.arm(side,pt.clone().sub(V(0,-55,curl<1?-28.45:-31.52).applyQuaternion(q)),q,curl,1,pole)
}
function cinemaTub(c,k){
 const {show,detail,L}=k
 const p=group(c.root,'Fresh popcorn • handoff'),vanilla=mat(0xfff0c6),ruby=mat(0xb44031),gold=mat(0xdfaf4d),ceramic=mat(0xfffaed)
 const shell=mat(0xffffff,.76)
 grid(p,shell,L(48,32,16),1,(u,v,i,j)=>{
   let r=77-16*v
   return [sin(u*tau)*r,80-158*v,cos(u*tau)*r,0,0,col((u*8)%1>.49?0xbc4f3f:0xfff0cc)]
 },true)
 cylinder(p,ceramic,0,79,0,80,80,7,L(36,20,11))
 cylinder(p,vanilla,0,-78,0,62,62,4,L(34,18,9))
 cylinder(p,gold,0,72,0,77.6,77,4,L(36,20,11))
 if(show)cylinder(p,gold,0,-71,0,63,62,3,22)
 // Unrepeated kernel clusters, seeded arrangement to keep comparison frames stable.
 let palette=[mat(0xfff5d0),vanilla,mat(0xffdf98),mat(0xf0c77f)]
 let total=L(46,26,10)
 for(let i=0;i<total;i++){
   let a=i*2.39996,r=68*sqrt(i/(total-1))
   let x=r*sin(a),z=r*cos(a),y=82+23*(1-(r/68)**2)+4*sin(12*a),size=L(10.4,14,22)*(1+.18*cos(i))
   let kernel=sphere(p,palette[i%4],x,y,z,size*1.18,size*.99,size,L(7,5,4),L(4,3,3))
   kernel.rotation.set(sin(i),a,sin(a))
   if(detail){
    sphere(p,palette[(i+1)%3],x+7,y+5,z+4,7,8,8,5,3)
    sphere(p,palette[i%3],x-6,y+6,z+1,8,9,6.4,5,3)
   }
 }
 if(typeof batchRigid==='function')batchRigid(p)
 return p
}
ROLES.cinema={
 name:'영화관 매점',action:'팝콘 건네기',duration:4.6,coat:0x434245,sleeve:0x434245,pants:0x38383c,shoe:0xe8e3dc,short:true,
 dress(c){
   const k=workshop(c,'cinema',this)
   capUniform(c,k,false)
   const tub=cinemaTub(c,k)
   return f=>{
     tub.visible=f.active;k.foldPocket(f.active)
     if(!f.active){
       if(!c.lod){
         let q=V(137,84,110).applyQuaternion(c.upper.quaternion).add(c.upper.position)
         f.arm(1,q,[.12,.5,-.448],.043,1,[.67,-1,-.38])
       }else f.arm(1,[132,908,144],[.13,.21,-.15],.10,1,[.55,-1,-.4])
       return
     }
     const show=smooth(.14,.49,f.u)*(1-smooth(.63,.93,f.u)),raise=sin(PI*show)
     let y=1008+107*show+25*raise,z=247+202*show
     tub.position.set(0,y,z)
     f.lean(.065*show)
     f.nod(.18*(1-show),.02*cos(f.a))
     for(let s of [-1,1]){
       const v=V(s*sin(.33),-.16,-cos(.33)).normalize(),n=V(s*cos(.33),0,sin(.33))
       let q=basis(v.clone().cross(n),v,n)
       f.arm(s,[s*104.1,y-35,z-45],q,.27,1,[s*.46,-1,-.42])
     }
   }
 }
}


function pastryBowl(c,k){
 const {show,detail,L}=k
 let bowl=group(c.root,'Pastry • steel bowl'),whisk=group(c.root,'Pastry • balloon whisk')
 const brushed=mat(0xa9adb1,.41,.47,{side:T.DoubleSide}),rim=mat(0xe3e3df,.29,.51)
 const batter=mat(0xf8e1ad,.65),rod=mat(0xbdbfc3,.38,.46)
 const profile=[[68,128],[64,128],[60,124],[48,123],[15,117],[-18,101],[-43,81],[-57,65],[-62,53],[-62,.1]]
 grid(bowl,brushed,L(36,19,10),profile.length-1,(u,v,i)=>{
    let [y,r]=profile[i]
    return [r*sin(tau*u),y,r*cos(tau*u)]
 },true)
 cylinder(bowl,brushed,0,-62,0,54,53,6,L(32,18,8))
 if(show){
    let loop=add(bowl,new T.TorusGeometry(127,4,5,L(36,18,8)),rim)
    loop.position.y=66;loop.rotation.x=PI/2
 }
 cylinder(bowl,batter,0,20,0,117,110,14,L(32,17,9))
 sphere(bowl,batter,0,25,0,115,11,115,L(32,17,8),L(6,4,3))
 // Whisk pivots at the submerged tip, not at the wrist.
 cylinder(whisk,rod,0,165,0,8,7,119,L(13,8,5))
 cylinder(whisk,mat(0x453738),0,232,0,18,18,140,L(18,10,6))
 cylinder(whisk,rim,0,164,0,19,19,9,L(18,10,6))
 cylinder(whisk,rim,0,300,0,19,19,8,L(18,10,6))
 for(let i=0;i<L(5,3,1);i++){
   let a=i*PI/5,points=[[0,117],[21,73],[32,31],[25,14],[0,7],[-25,14],[-32,31],[-21,73],[0,117]]
   rope(whisk,rod,points.map(([r,y])=>[r*cos(a),y,r*sin(a)]),2.2,L(20,11,6),L(5,4,3))
 }
 if(typeof batchRigid==='function'){batchRigid(bowl);batchRigid(whisk)}
 return {bowl,whisk}
}
ROLES.cook={
 name:'조리',action:'반죽 젓기',duration:4.8,coat:0xf6f4f1,sleeve:0xf6f4f1,pants:0x343333,shoe:0x2b2929,
 dress(c){
   const k=workshop(c,'cook',this)
   capUniform(c,k,true)
   let {bowl,whisk}=pastryBowl(c,k)
   return f=>{
    bowl.visible=whisk.visible=f.active
    if(!f.active)return
    const a=f.a*4,tilt=sin(f.a)
    let center=V(23+6*tilt,961+4*cos(f.a),286)
    bowl.position.copy(center)
    let tip=center.clone().add(V(48*sin(a),-6+6*sin(a*2),52*cos(a)))
    let axis=V(-.45+.095*cos(a),1,-.12-.078*sin(a)).normalize()
    whisk.position.copy(tip);whisk.quaternion.setFromUnitVectors(Y,axis)
    const normal=axis.clone().cross(V(0,0,-1)).normalize()
    const hand=basis(axis,normal.clone().cross(axis),normal)
    f.lean(.079+.01*sin(a),-.033)
    f.nod(.37+.022*cos(a),.083*sin(a))
    gripped(f,-1,tip.clone().addScaledVector(axis,228),hand,.985,[-.79,-1,-.28])
    let inside=V(.29,-.09,-1).normalize(),out=V(.83,-.75,.08).normalize()
    let up=inside.clone().cross(out).normalize()
    f.arm(1,center.clone().add(V(139,-38,-52)),basis(up,inside,up.clone().cross(inside)),.24,1,[.55,-1,-.43])
   }
 }
}


// Cleaner. The two yellow gauntlets are alternate props: carried in the
// relaxed pose, tucked under the linen tray strap on the moving trolley.
function washingGloves(c,k){
 const {detail,show,L}=k
 const p=group(c.root,'Pair of rubber gauntlets')
 for(let i=0;i<2;i++){
   const rubber=mat(i?0xf6ce61:0xe5b545,.70),edge=mat(0xd9a83d,.81)
   const g=group(p,'Glove')
   g.position.set(i?4:-4,0,i?7:-7)
   g.rotation.z=c.lod?(i?.17:-.13):(i?.087:-.065)
   loft(g,rubber,[[-96,37,15,-14],[-84,35,14,-13],[-42,27,13,-11],[-18,21,11,-8],[8,19,11,-8],[37,27,13,-9],[63,34,10,-12],[101,34,9,-8],[111,30,8,-7],[113,.05,.1,-.1]],L(14,8,5),null,0,0)
   if(show){
     let rim=cylinder(g,edge,0,94,0,38.1,38,7,L(15,8,5))
     rim.scale.z=.41
     let hole=cylinder(g,mat(0xb98931),0,98,0,35,33,2,L(14,7,5))
     hole.scale.z=.35
   }
   if(show||i===1)for(let j=0;j<4;j++){
      let l=[62,69,60,49][j],d=j-1.5
      let finger=sphere(g,rubber,d*17,-101-l*.36,1,8.7,l*.62,7.9,L(9,6,4),L(6,4,3))
      finger.rotation.z=d*.065
   }
   sphere(g,rubber,31,-78,7,11,34,12,L(9,6,4),L(6,4,3)).rotation.z=.60
 }
 if(typeof batchRigid==='function')batchRigid(p)
 return p
}
function hotelCart(c,k){
 const {detail,show,L}=k
 const p=group(c.root,'Housekeeping • rolling trolley'),frame=group(p,'Trolley frame'),wheels=[]
 const jet=mat(0x353c3f,.68),tread=mat(0x252829,.9),metallic=mat(0xa7aba7,.40,.40)
 const beige=mat(0xcdb99a),linen=mat(0x61605d,.96),canvas=mat(0x6e695e,.95)
 const rubber=mat(0x353c40),trim=mat(0xb7955a,.41,.29)
 const tube=(pts,d,n=12,m=metallic)=>rope(frame,m,pts,d,L(n,max(5,n>>1),4),L(10,7,4))
 function rail(x,y,z,r,h,m=metallic){return cylinder(frame,m,x,y,z,r,r,h,L(13,8,5))}
 function roll(x,y,z,r,h,m=metallic){let o=rail(x,y,z,r,h,m);o.rotation.z=PI/2;return o}
 function rack(y,z,w,d,h,m){
    cube(frame,m,0,y,z,w,18,d)
    for(let s of [-1,1]){
       cube(frame,m,0,y+h*.5,z+s*(d-15)*.5,w,h,16)
       cube(frame,m,s*(w-16)*.5,y+h*.5,z,16,h,d)
    }
 }
 // Caster forks rotate around a common axle. The tyre marks use the same
 // distance as the 410 mm step, 820 mm over each full walking cycle.
 for(let s of [-1,1])for(let z of [531,854]){
   const x=s*171
   let g=group(p,'Caster tyre')
   g.position.set(x,57.3,z)
   function wheel(m,r,h,dx){
      cylinder(g,m,dx,0,0,r,r,h,L(19,10,6)).rotation.z=PI/2
   }
   wheel(tread,57.3,36,0)
   wheel(metallic,41,38,0)
   wheel(jet,29,41,0)
   wheel(trim,12,48,0)
   if(show)for(let i=0;i<5;i++){
     let angle=tau*i/5
     cylinder(g,metallic,s*21,33*sin(angle),33*cos(angle),4.3,4.3,3,6).rotation.z=PI/2
   }
   for(let q of [-1,1])cube(frame,jet,x+q*25,90,z,8,73,24)
   rail(x,126,z,26,31,jet)
   roll(x,57.3,z,9,64,metallic)
   if(typeof batchRigid==='function')batchRigid(g)
   wheels.push(g)
 }
 rack(146,691,468,524,51,jet)
 rack(729,690,463,510,63,jet)
 for(let s of [-1,1]){
   // Brushed side posts and the forward-swept handle.
   rail(s*211,450,452,14,582)
   rail(s*211,450,930,14,582)
   tube([[s*211,755,452],[s*211,856,450],[s*211,890,432],[s*211,966,353],[s*211,977,342]],13)
   rail(s*211,757,930,17,83,jet)
   rail(s*211,246,452,16,19,trim)
   rail(s*211,246,930,16,19,trim)
 }
 roll(0,977,342,14,434)
 roll(0,977,342,21,376,rubber)
 for(let s of [-1,1])roll(188*s,977,342,22,8,trim)
 // Slung cloth bag with a reinforced edge and twin straps.
 let bag=grid(frame,mat(0xffffff,.96),L(36,15,8),L(8,4,3),(u,v)=>{
    const a=u*tau,r=1+.043*sin(PI*v)-.075*v,s=sin(a),b=cos(a)
    const sharp=x=>Math.sign(x)*pow(abs(x),.27)
    const drape=3.6*sin(9*a-4*v)+3.1*sin(15*a+2*v)
    const light=.86+.13*cos(a*9-4*v)+.06*sin(a*15+2*v)-.14*bell(v-.12,.16)
    return [(190*r+drape)*sharp(s),717-519*v-11*sin(a*4)**2,595+(121*r+drape)*sharp(b),0,0,col(0x746f66).multiplyScalar(light)]
 },true)
 cube(frame,linen,0,690,595,402,62,261)
 for(let s of [-1,1])cube(frame,jet,s*107,692,728,27,78,9)
 rack(218,823,406,187,54,jet)
 rack(446,823,406,187,51,jet)
 // Separate folded towels with a rolled return at the folded side.
 const pile=[mat(0xbbc8c4),mat(0xf5eee0),mat(0xdaac76)]
 function towels(x,y,z,w,d,n){
   for(let i=0;i<n;i++){
     let cm=pile[(i+(x<0?1:2))%3],h=y+i*53,dx=5*sin(7*i)
     cube(frame,cm,x+dx,h,z,w,50,d)
     roll(x+dx,h,z+d*.50,24,w,cm)
     if(detail){
      roll(x+dx,h,z+d*.50+22,1.55,w,mat(0xaea493))
     }
   }
 }
 towels(-85,253,826,170,101,3)
 towels(92,253,826,144,101,2)
 towels(3,481,832,313,109,4)
 towels(-17,768,798,186,166,2)
 // Sprayer bottles, pump nozzles and folded microfibre cloths, with no
 // invented label art. Kept below the employee's face from normal angles.
 function bottle(x,z,tint){
   const liquid=mat(tint,.52),size=L(13,8,5)
   cylinder(frame,liquid,x,813,z,38,43,143,size)
   cylinder(frame,liquid,x,905,z,15,38,43,size)
   cylinder(frame,jet,x,940,z,19,19,29,size)
   cube(frame,beige,x,966,z-12,35,28,72)
   cube(frame,jet,x,967,z-50,31,17,18)
   cube(frame,jet,x,931,z-35,18,48,8).rotation.x=.14
 }
 bottle(-147,531,0x7baba5);bottle(4,515,0xe2d6bd)
 if(show)bottle(150,555,0x8b9fa4)
 if(show){
   const cloth=[mat(0xc3d4cb),mat(0xd9b790)]
   for(let i=0;i<2;i++){
     let drape=grid(frame,cloth[i],8,7,(u,v)=>{
       const a=cos(PI*v),h=sin(PI*v)
       return [-111+i*211+144*u,781+19*h-144*(v-.35)**2+4*sin(11*u),933-45*a+3*sin(13*u)]
     })
     drape.material.side=T.DoubleSide
   }
 }
 if(typeof batchRigid==='function')batchRigid(frame)
 return {p,wheels}
}
ROLES.cleaner={
 name:'미화',action:'카트 밀기',duration:1.04,walk:true,coat:0xd5c8b7,sleeve:0xd5c8b7,pants:0x444243,shoe:0x2c2b29,
 dress(c){
   const k=workshop(c,'cleaner',this)
   const gloves=washingGloves(c,k),cart=hotelCart(c,k)
   return f=>{
     cart.p.visible=f.active; k.stride(f)
     if(!f.active){
       let wrist=c.lod?V(207,786,166):V(190,766,129),q=Q().setFromEuler(new T.Euler(-.105,.70,.17))
       f.arm(1,wrist,q,.98)
       gloves.position.copy(wrist).add(V(0,-56,-39).applyQuaternion(q))
       gloves.rotation.set(-.36,.41,c.lod?-.67:-.38)
       return
     }
     gloves.position.set(204,698,867)
     gloves.rotation.set(-.15,PI*.47,-.03)
     for(let tire of cart.wheels)tire.rotation.x=f.t*(820/1.04/57.3)
     f.lean(.086,.015*sin(f.a))
     f.nod(.044,.025*cos(f.a))
     for(let s of [-1,1]){
       const q=Q().setFromEuler(new T.Euler(-1.39,0,0))
       gripped(f,s,V(s*128,977,342),q,1,[s*.49,-1,-.48])
     }
   }
 }
}
})();
