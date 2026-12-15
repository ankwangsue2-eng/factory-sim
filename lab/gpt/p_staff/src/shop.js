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
    let delta=.095+.12*(1-v)**3,a=mix(delta,tau-delta,u),z=cos(a)
    return V(sin(a)*(51+16*v),531-48*v-12*max(z,0)**3-5*sin(a)**2,
      -5+(57+20*v)*z+6*max(0,z)*v)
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
 const top=clean?100:cinema?111:96, bottom=clean?-308:cinema?-279:-411
 const panels=[
 [top,139,124,-14],[top-33,145,129,-21],[26,159,134,-27],[0,164,136,-32],
 [-80,177,141,-37],[-140,181,146,-35],[bottom+11,clean?190:193,clean?173:151,-42],
 [bottom,clean?190:193,clean?173:151,-43]
 ]
 function apron(x,y,d=0){
   let t=1
   while(t<panels.length-1&&panels[t][0]>y)t++
   let p=panels[t-1],q=panels[t],u=sat((p[0]-y)/(p[0]-q[0]))
   let a=1.55*x,r=mix(p[1],q[1],u),z=mix(p[2],q[2],u),back=mix(p[3],q[3],u)
   let relaxed=smooth(top,bottom,y),extra=sin(a*8-relaxed*1.1)*3.5*relaxed+cos(13*a+relaxed)*2
   let h=y+(6*abs(x)**2+1.5*cos(7*a))*smooth(bottom+70,bottom,y)
   return V((r+extra*.35+d*.46)*sin(a),h,back+(z-back)*pow(max(.0001,cos(a)),.58)+d+extra)
 }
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
 // Back tie. Cinema staff wear the bow on the front of their short apron.
 const tieSide=cinema?1:-1,tieY=top-17,tieZ=cinema?137:-110
 const bandPoint=(a,t)=>V((142+7*t)*sin(a),top+4-t*34+2*cos(3*a+t*3),
   13+(117+5*t)*cos(a)+5*max(0,cos(a))*(1-t))
 grid(bib,canvas,L(40,21,9),4,(u,v)=>bandPoint(tau*u,v).toArray(),true)
 if(show){
    for(let y of [0,1])thread(bib,seam,k=>bandPoint(tau*k,y),1.3,33)
    let knot=group(bib,'Tied sash')
    knot.position.set(0,tieY,tieZ);if(!cinema)knot.rotation.y=PI
    for(let s of [-1,1]){
       ribbon(knot,canvas,[[s*7,1,5],[s*40,12,2],[s*67,6,0],[s*51,-25,5],[s*13,-5,10]],20,[0,0,1])
       ribbon(knot,canvas,[[s*6,1,3],[s*16,-41,14],[s*28,-93,27],[s*(s<0?24:41),s<0?-181:-155,32]],20,[0,0,1])
    }
    sphere(knot,canvas,0,0,11,13,15,11,9,6)
 }
 if(cook){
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
   let x=cook?-74:-77,y=cook?276:339
   let tag=group(cook?bib:shirtDetails,'Brushed metal badge')
   tag.position.copy(tp(x,y,cook?17:7));tag.rotation.y=-.32;tag.rotation.x=-.075
   cube(tag,seam,0,0,0,66,22,4)
   cube(tag,badge,0,.3,2.4,63,19,3)
   if(detail)cube(tag,cream,-1,7.2,4.4,58,1.5,.5)
   if(cook){
     cube(tag,silver,0,27,-2.4,10,39,5)
     cube(tag,badge,0,45,-7,12,22,14)
   }
   const text=textTex('AN’S',224,94,cinema?'bold 78px Arial':'76px Georgia',cook?'#f4dbac':cinema?'#deb77e':'#a07842')
   let m=unlit(0xffffff,{map:text,alphaTest:.23,side:T.DoubleSide})
   grid(cook?bib:shirtDetails,m,9,3,(u,v)=>[...tp(72+(u-.5)*(cook?56:55),y-1+23*(.5-v),cook?12:4).toArray(),u,1-v])
 }
 // Fabric follows the leading knee. Use one continuous ease shared by the
 // panel, its patch pocket and hem stitches so no seam pulls away in motion.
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
       let waist=smooth(42,-253,y),edge=1-.45*smooth(127,202,abs(x)),side=.5+.5*Math.tanh(x/49)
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
 return {detail,show,L,drawLine,thread,ribbon,main,canvas,silver,brass,badge,apron,stride}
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
     tub.visible=f.active
     if(!f.active){
       f.arm(1,[132,908,144],[.13,.21,-.15],.10,1,[.55,-1,-.4])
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
   g.rotation.z=i?.17:-.13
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
       let wrist=V(207,786,166),q=Q().setFromEuler(new T.Euler(-.105,.70,.17))
       f.arm(1,wrist,q,.98)
       gloves.position.copy(wrist).add(V(0,-56,-39).applyQuaternion(q))
       gloves.rotation.set(-.36,.41,-.67)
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
