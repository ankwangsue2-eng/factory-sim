// Five sculpted heads. Coordinates in hundredths of crown-to-chin height.
// Measurements from D01/08, F04/06/07 and corresponding rear sheets R.
// The eyes, brows and mouth use local colours traced from the respective drawings.
// No component of the original sheet is sampled by the portrait shader here.
function sculptHead6({i,lod,pigment,vertex,triangle}){
 const {sin,cos,sqrt,abs,pow,exp,PI,max,min,atan2,acos,hypot}=Math,TAU=2*PI
 const hi=lod===0,mid=lod===1,far=lod===2,res=(a,b,c)=>hi?a:mid?b:c
 const little=i===1,student=i===30,madam=i===20,old=i===13,boss=i===24,perm=madam||old
 const select=(a,b,c,d,e)=>little?a:student?b:madam?c:old?d:e
 const mix=(a,b,t)=>a+(b-a)*t,sat=x=>max(0,min(1,x)),smooth=(a,b,t)=>{let h=sat((t-a)/(b-a));return h*h*(3-2*h)}
 const bell=(x,r)=>exp(-x*x/(r*r))
 const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1)
 const norm=a=>{let n=hypot(...a)||1;return a.map(x=>x/n)},cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
 const interp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
 const C=(rgb,f=1)=>pigment(rgb,f,1)
 const gain=(c,f)=>[c[0]*f,c[1]*f,c[2]*f,1]
 const put=(p,n,c)=>vertex(p[0]*.01,p[1]*.01,p[2]*.01,n[0],n[1],n[2],c)
 function grid(n,m,get,wrap=false){
  let prev,ct=wrap?n:n+1
  for(let v=0;v<=m;v++){
   let line=[]
   for(let u=0;u<ct;u++){
    let [p,N,c]=get(u/n,v/m,u,v)
    line.push(put(p,N,c))
   }
   if(v)for(let u=0;u<n;u++){
    let j=(u+1)%ct;triangle(prev[u],line[u],line[j]);triangle(prev[u],line[j],prev[j])
   }
   prev=line
  }
 }
 // C1 section interpolation with uneven station spacing.
 function section(rows,y){
  let end=rows.length-1,j=0
  while(j+1<end&&rows[j+1][0]<y)j++
  let a=rows[max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[min(j+2,end)]
  let l=c[0]-b[0],t=sat((y-b[0])/l),T=t*t*(3-2*t)
  return b.map((f,k)=>mix(f,c[k],T)+l*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-f)/(d[0]-b[0])))
 }
 function ellipsoid(q,size,n,m,tint,skew=0){
  grid(n,m,(u,v)=>{
   let a=u*TAU,b=PI*(v-.5),d=[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
   let P=add(q,d.map((x,j)=>x*size[j]))
   P[2]+=skew*d[1];let N=norm(d.map((x,j)=>x/size[j]))
   return [P,N,typeof tint==='function'?tint(d,P):tint]
  },true)
 }
 // Rounded taper, oriented by the local tangent and the outside of the head.
 function lock(steps,n,curve,rad,tint,flat=.49,axis=null){
  let path=[],roll=[],across=[]
  for(let j=0;j<=steps;j++)path.push(curve(j/steps))
  for(let j=0;j<=steps;j++){
   let tangent=norm(sub(path[min(steps,j+1)],path[max(0,j-1)]))
   let out=axis?(typeof axis==='function'?axis(j/steps):axis):sub(path[j],[0,42,0])
   let side=norm(cross(tangent,out))
   if(j&&side.reduce((a,v,r)=>a+v*across[j-1][r],0)<0)side=side.map(x=>-x)
   across.push(side);roll.push(norm(cross(side,tangent)))
  }
  grid(n,steps,(u,t,k,j)=>{
   let a=u*TAU,w=typeof rad==='function'?rad(t):rad
   let P=add(add(path[j],across[j],sin(a)*w),roll[j],cos(a)*w*flat)
   let N=norm(add(across[j].map(x=>x*sin(a)*flat),roll[j],cos(a)))
   return [P,N,typeof tint==='function'?tint(t,a,k):tint]
  },true)
 }
 const eyeY=select(57.84,54.18,57.4,57.2,52.41),eyeX=select(14.7,13.75,12.5,12.3,13.6)
 const nostril=select(74.7,73.1,73.2,73.5,72),lip=select(83.7,82.2,82,82,81.6)
 const cheight=select(1.115,1.016,1.002,1.034,1.016),jaw=select(1.025,1.018,1.111,1.035,1.019)
 const skin=C(select(0xf4cbae,0xeebd9f,0xeab491,0xe2b08e,0xeebea1))
 const crease=C(select(0x9f5b49,0x693f33,0x774033,0x75442c,0x733f33))

 const rows=[
  [6,.18,-1,-1],[11,13,15,-17],[19,20.8,26,-27],[29,25.46,33.8,-33],[39,28.21,36.9,-36],[46,28.92,37.72,-36.86],
  [53,29,37.34,-36.73],[60,28.94,36.88,-35],[66,28.3,36.25,-32],[74,26.47,35.54,-28],[81,24.61,34.85,-22],[86,21.81,34.74,-14],[91.5,16.47,34.25,-3],[96,10.52,32,11],[99,5.5,29.7,19],[100,.12,25.5,25.4]
 ]
 function dimensions(y){
  let [,r,f,b]=section(rows,y)
  r*=mix(cheight,jaw,smooth(60,88,y))
  if(little){b-=bell(y-47,24)*2.1;f+=1.2*bell(y-44,19)-.9*bell(y-86,10)}
  if(perm){f+=1.28*bell(y-79,7)-1.62*bell(y-94,5)}
  if(boss||student){f+=(boss?1.86:1.08)*bell(y-94,6.1);r+=(boss?.98:.46)*bell(y-83,5.71)+(boss?1.87:.98)*bell(y-95,3.8)}
  return [max(.1,r),f,b]
 }
 function relief(x,y){
  let X=abs(x),ep=X-eyeX
  let nose=select(.86,1.056,.978,.985,1.25),ny=y-nostril
  let volume=(5.24*bell(x,4.92)*bell(ny+8.4,11.33)+4.13*bell(x,4.53)*bell(ny+2.89,3.45)+
     2.26*bell(X-4.8,2.62)*bell(ny+2.11,2.18)-.81*bell(X-3.53,1.37)*bell(ny,.84))*nose
  let deep=select(.75,1,1.22,1.29,1.01),smile=perm?1:0
  volume+=(boss?1.88:1.19)*bell(ep,9)*bell(y-eyeY+8.3,3.63)-deep*2.19*bell(ep,8.56)*bell(y-eyeY,4.83)
     +2.24*bell(ep-3.68,9.2)*bell(y-eyeY-9.61,6.88)+1.03*bell(ep,5.74)*bell(y-eyeY,2.04)
     +(old?.96:.35)*bell(ep,5.65)*bell(y-eyeY-4.52,1.57)
  let y0=y-lip+.62*(X/10)**2
  volume+=2.14*bell(x,13)*bell(y0,5.42)+.83*bell(x,9.7)*bell(y0+1.18,1.24)+.77*bell(x,7)*bell(y0-1.42,1.42)
      -.54*bell(x,6.8)*bell(y0-4.76,1.85)+1.01*bell(x,9.3)*bell(y-91.6,3.8)
      -(smile*.57+.18)*bell(X-11.2,2.05)*bell(y0+1,2.54)
  return volume
 }
 function front(x,y,S=dimensions(y)){
  let [r,f,b]=S,u=x/r,t=sqrt(max(0,1-u*u))
  return mix((b+f)*.5,f,t**.806)+relief(x,y)*smooth(.06,.71,t)
 }
 function fn(x,y){
  const l=.3;return norm([front(x-l,y)-front(x+l,y),front(x,y-l)-front(x,y+l),l*2])
 }
 function tint(x,y,z){
  if(z<1)return gain(skin,.913-.132*smooth(66,86,y)*smooth(6,-14,z))
  let X=abs(x)
  const blush=bell(X-18,8)*bell(y-eyeY-9.8,5.2),age=perm?1:0,
        lids=bell(X-eyeX,7.2)*(bell(y-eyeY+2.77,3.72)+age*.47*bell(y-eyeY-4.3,3)),
        nose=bell(X-4.8,2.4)*bell(y-nostril+5,5.1),
        lip0=bell(X,7.5)*bell(y-lip,2.63),fold=bell(X-8-(y-73)*.662,1.58)*bell(y-78,4.23)
  let f=.891+.123*smooth(9,31,z)+(boss?.036:.05)*bell(x,13)*bell(y-41,7)-.071*lids-.052*nose-.08*lip0-.084*age*fold
    -.102*smooth(94,100,y)-.061*bell(X-26,3.7)-.11*smooth(46,27,y)-(boss?.047:0)*smooth(71,85,y)
  let c=gain(skin,f);c[1]-=(little?.057:boss?.011:.038)*blush+.053*lip0+.01*lids;c[2]-=.035*blush+.027*lip0
  return c
 }
 const ridges=hi?[6,13,21,29,38,44,48,51,53,54,55.4,56.6,58,59.5,61.5,64,66,68,69.6,71,72.5,73.3,74.6,76,78,80,81,82,83,84,86,88,91.5,94,96,98,99.3,100]
  :mid?[6,22,35,45,53,59,65,70,72,74,79,84,89,94,98,100]:[10,45,60,75,91,100]
 function angle(u){
  let a=(u-.5)*TAU;return a-(hi?.59:mid?.45:.2)*sin(a)
 }
 grid(res(48,18,8),ridges.length-1,(u,t,k,j)=>{
  let y=ridges[j],a=angle(u),d=dimensions(y),[r,f,b]=d
  let x=r*sin(a),v=cos(a),z=v>0?front(x,y,d):mix((f+b)*.5,b,-v)
  let n=norm([sin(a),-.26+.79*smooth(56,101,y),v])
  if(v>.024){
   let assist=smooth(.024,.36,v)
   n=norm(interp(n,fn(x,y),assist))
  }
  if(y>99)n=norm(interp(n,[0,1,0],smooth(99,100,y)))
  let c=tint(x,y,z)
  return [[x,y,z],n,c]
 },true)
 if(!far)for(let s of [-1,1]){
  let ex=select(32.61,30.17,26.74,27.94,30.14),ey=eyeY+(student||boss?8.62:7.41)
  function ear(u,h,d){return [s*(ex+u-h*.121),ey+h,d+1.91+h*.267]}
  let size=perm?.942:(student||boss?1.064:1)
  grid(hi?14:6,hi?10:4,(a,t)=>{
   let angle=a*TAU,b=PI*(t-.5),u=sin(angle)*cos(b),z=cos(angle)*cos(b),h=sin(b)
   let shadow=bell(h+.07,.53)*smooth(.24,.95,.74*u+.66*z)
   let w=5.96*(1-.154*h)*size
   let P=ear(w*u,h*10.35,z*6.68*size)
   let N=norm([s*u,h*.52-z*.22,z])
   return [P,N,interp(gain(skin,.862+.069*z),crease,shadow*.594)]
  },true)
  if(hi){
   function helix(t){
    let q=-1.02+t*4.13
    return ear(1.94+3.36*sin(q),-8.42*cos(q),5.21*cos(q*.69+.216))
   }
   lock(13,5,helix,t=>.124+1.09*pow(sin(PI*t),.58),gain(skin,1.015),1,[s,.1,.66])
   lock(10,4,t=>ear(4.12-.86*sin(PI*t),-4.42+8.58*t,4.11+.982*sin(t*PI)),t=>.15+.76*pow(sin(t*PI),.59),gain(skin,.962),1,[s,0,.67])
   lock(9,4,t=>ear(5.19,-4.62+8.61*t,1.02+1.68*sin(t*PI)),t=>.11+.88*pow(sin(t*PI),.52),gain(skin,.94),.76,[s,.2,.53])
  }
 }
 // Explicitly painted curves follow the sculpt. The iris and the upper lid share
 // the same aperture, so the eye closes on its outer corner rather than wrapping.
 const iris=C(select(0x3a251b,0x321e17,0x3c291e,0x492d1e,0x281c1a)),lid=C(select(0x452823,0x3a211a,0x3d2119,0x593424,0x371f18))
 const brow=C(select(0x764a35,0x301d15,0x5b3929,0x78573e,0x39221a))
 const lipTint=C(select(0xcf886b,0xc28670,0xc7785b,0xbb795d,0xc88773))
 const seam=C(select(0x915141,0x744436,0x8e4736,0x81412d,0x794236))
 function ink(n,m,f){
  grid(n,m,(u,v)=>{
   let [x,y,l,c]=f(u,v)
   let N=hi?fn(x,y):[0,0,1]
   return [[x,y,front(x,y)+l],norm([N[0]*.55,N[1]*.48,.997]),c]
  })
 }
 function stroke(n,xy,w,c,raise=.64){
  ink(n,1,(u,v)=>{
   let [x,y]=xy(u),[dx,dy]=sub(xy(u+.003),xy(u-.003))
   let width=(typeof w==='function'?w(u):w)*(v-.5)/(hypot(dx,dy)||1)
   return [x-width*dy,y+width*dx,raise,typeof c==='function'?c(u,v):c]
  })
 }
 if(!far){
  for(let s of [-1,1]){
   let width=select(12.36,11.69,11.1,10.65,11.99)
   let irisX=eyeX-.48,irisY=eyeY+.16,ir=select(3.49,2.97,2.59,2.45,2.9)
   const h0=select(2.89,2.19,1.98,1.35,1.99),h1=select(2.59,1.83,1.09,.85,1.84)
   const point=u=>eyeX+(u-.5)*width,
    up=u=>eyeY+select(.72,.55,.42,.02,.61)+select(-.52,-.73,.71,1.16,-.68)*(u-.5)-h0*pow(max(0,sin(PI*u)),.82)*1.135,
    down=u=>eyeY+select(.72,.55,.42,.02,.61)+(perm?.62:-.55)*(u-.5)+h1*max(0,sin(PI*u))**.91
   let eyeCol=C(perm?0xf7dac1:0xfff5e7)
   if(hi){
    ink(17,3,(u,v)=>[s*point(u),mix(up(u),down(u),v),.49,gain(eyeCol,.79+.22*smooth(.08,.77,v))])
    ink(14,5,(u,v)=>{
     let val=2*u-1,x=irisX+val*ir,p=(x-eyeX)/width+.5
     let span=ir*sqrt(max(0,1-val*val)),y=mix(max(up(p),irisY-span),min(down(p),irisY+span),v)
     let d2=hypot(val,(y-irisY)/ir),q=.69+.5*v+.51*bell(d2-.73,.21)*smooth(.4,.83,v)
     return [s*x,y,.71,gain(iris,q)]
    })
    ink(8,1,(u,v)=>{
     let x=u*2-1
     return [s*irisX+x*.66-.83,eyeY-.31+(2*v-1)*sqrt(1-x*x)*.62,.86,C(0xffecd1)]
    })
    stroke(11,u=>[s*point(u),up(u)],u=>(little?.98:1.11)*(.72+.29*sin(PI*u)),lid,.88)
    stroke(11,u=>[s*point(u),down(u)-.09],u=>(.34+.44*u)*sin(PI*u)**.51,gain(crease,1.27),.79)
    stroke(6,u=>[s*(point(1)+u*select(1.31,.86,1.92,2.49,.85)),up(1)+u*(perm?.65:-.4)],u=>.89*(1-u),lid,.79)
    stroke(12,u=>[s*point(u),up(u)-1.42-.68*sin(PI*u)],u=>.43*sin(PI*u),interp(skin,crease,.55),.57)
    if(perm){
     stroke(12,u=>[s*point(u),down(u)+1.69+.68*sin(PI*u)],u=>.56*sin(PI*u),interp(skin,crease,.41),.64)
     stroke(8,u=>[s*(point(1)-.3+u*4.02),eyeY+1+2.4*u],u=>.58*(1-u),interp(skin,crease,.47),.64)
     if(old)stroke(9,u=>[s*point(u),down(u)+3.06+1.72*sin(PI*u)],u=>.51*sin(PI*u),interp(skin,crease,.36),.55)
    }
   }else{
    ink(5,1,(u,v)=>[s*point(u),mix(up(u)-.47,down(u),v),1.77,C(0xffebe1)])
    ink(4,1,(u,v)=>[s*point(.22+u*.49),mix(up(.22+u*.49)-.2,down(.22+u*.49),v),2,iris])
    stroke(5,u=>[s*point(u),up(u)],u=>1.3*sin(u*PI)**.4,lid,2.2)
   }
   let by=eyeY-select(9.21,8.31,9.03,9.08,7.08)
   let bx=u=>s*(eyeX-7.46+u*15.93),bcurve=u=>by+select(1.2,1,.71,.93,.41)*u-select(2.07,1.36,2.05,1.96,1.23)*pow(sin(u*2.92),.88)+2*smooth(.8,1,u)
   ink(hi?13:5,hi?2:1,(u,v)=>{
     let thickness=select(1.5,2.53,1.47,1.3,2.82)*(1-u*.44)*smooth(0,.14,u)*(1-smooth(.58,1,u))
     return [bx(u),bcurve(u)+(v-.5)*thickness,hi?.61:1.61,gain(brow,1.13-.19*v+.28*u)]
   })
   if(hi&&old){
    for(let j=0;j<2;j++){
     stroke(11,u=>[s*(.36+u*11),34.6+j*3-.86*pow(u-.22,2)],u=>.48*cos(u*PI*.5),interp(skin,crease,.33),.6)
    }
   }
   if(hi){
    stroke(9,u=>[s*(1.56+3.58*u),nostril+.23-.53*sin(u*PI)],u=>.77*pow(sin(PI*u),.6),gain(crease,.92),.56)
    if(perm){
     stroke(8,u=>[s*(5.34+1.78*sin(PI*u)),nostril+.04-u*3.2],u=>.73*pow(sin(PI*u),.45),gain(crease,1.35),.63)
     stroke(13,u=>[s*(7.27+5.86*(u+.159*sin(u*PI))),nostril-2.84+u*11.24],u=>(old?.72:.42)*pow(sin(PI*u),.56),interp(skin,crease,old?.61:.46),.62)
     if(old)stroke(8,u=>[s*(11.66+.42*sin(PI*u)),lip-1.24+4.75*u],u=>.62*pow(sin(PI*u),.41),interp(skin,crease,.5),.61)
    }
   }
  }
  let wm=select(10.03,9.49,11.41,11.98,10.28)
  let smile=x=>lip+.068*cos(PI*x*3)-select(1.49,.53,1.72,1.68,.49)*x*x
  if(hi){
   ink(24,4,(u,v)=>{
    let x=2*u-1,y=smile(x),t=(v-.5)*2,
        h=v<.5?(1.48+.43*bell(abs(x)-.19,.18))*(1-x*x):2.07*(1-x*x)**1.56
    return [x*wm,y+t*h,.62,gain(lipTint,.85+.28*v+.118*bell(x,.28)*bell(v-.68,.13))]
   })
   stroke(10,u=>[4.19*(u*2-1),lip+4.22+.28*sin(PI*u)],u=>.6*sin(PI*u),interp(skin,crease,.52),.47)
  }
  stroke(hi?19:8,u=>[(u*2-1)*wm,smile(u*2-1)],u=>(hi?.94:1.33)*(.84+.29*cos(u*4*PI)),seam,hi?.91:1.53)
 }
 // A closed shell of swept hair, ending on the scalp. The parting, crown, the
 // hair behind the ear, and nape have independent measured depths.
 const main=C(select(0x3e3029,0x2d2523,0x392a24,0xada9a5,0x2a2321))
 const shine=C(select(0x755c4b,0x59483f,0x675043,0xe6e5df,0x5d4d42))
 const shade=C(select(0x271b16,0x1f1814,0x221914,0x777471,0x1b1714))
 const part=select(.122,.394,.12,.128,.317)
 function hairEnd(a){
   let v=abs(a),s=a<0?-1:1,fr=cos(a)
   let y=little?17.6+25.9*pow(min(1,v/.98),.885):
     student?25.43+(s<0?8.67:12.3)*smooth(.05,.66,v)+(s<0?2.9:5.6)*smooth(.44,1.08,v):
      perm?26.13+9.84*smooth(.03,.94,v)+2.42*sin(a*6-.67)*smooth(0,.31,v)+(old?0:.98):
        23.21+.77*cos(a*8)+8.12*smooth(.29,1.02,v)
   let side=select(54.21,52.89,61.2,60.5,51.92)+select(1.4,6.36,1.3,1.2,8.37)*bell(v-1.258,.119)
   let behind=select(86.93,83.6,85.92,84.31,83.89)-select(3.54,1.61,1.12,1.93,1.28)*smooth(2.53,3.14,v)
   y=mix(y,side,smooth(little?.74:.83,1.29,v))
   y=mix(y,behind,smooth(1.53,2.42,v))
   if(perm)y+=-.99*bell(a,.274)-1.16*smooth(.34,.06,v)
   return y
 }
 function shell(a,t){
   let v=abs(a),s=a<0?-1:1,fr=cos(a),rear=smooth(0,-.92,fr)
   let ry=select(41.37,40.7,44.6,44.63,42.5)+5.58*rear,rx=select(40.1,37.13,38.1,38.16,36.79)
   let rz=mix(select(42.98,43.41,44.17,43.68,43.62),select(46.12,43.43,43.41,42.71,45.1),rear)

   let end=hairEnd(a)
   let ang=acos(max(-1,min(1,1-(end-1.86)/ry)))*max(.00001,t)
   let u=sin(ang),z=cos(ang),X=a+(part+(1-t)*.055)*smooth(2.18,.174,v),fade=smooth(.025,.38,t)
   if(!perm&&!little)X+=.162*smooth(2.4,1,v)*sin(t*PI)
   let ripple=sin(12*a+sin(3*a)+t*3.5)*.62+.44*sin(18*a-2*t)
   let w=1+fade*(perm?.036*ripple:.009*ripple)
   if(little)w-=.027*bell(v-PI,.085)*fade
   if(!perm)w-=.023*bell(v,.056)*fade
   let y=1.86+ry*(1-z)+.26*fade*ripple + (perm?2.49*bell(t,.55):0)
   let q=-.55+rz*cos(X)*w*u
   let x=rx*sin(X)*w*u+part*9*smooth(.24,0,t)
   if(!little&&!perm){
    let front=smooth(.2,.98,fr)
    let volume=(student?1.02:5.23)*front*bell(t-.66,.476)*smooth(.015,.24,t)
    q+=volume
    y-=volume*.52*bell(a+.52,.58)
    y+=1.27*bell(a,.088)*smooth(.02,.32,t)
   }
   if(perm){q+=1.3*cos(a*5-2*t)*u;y+=.84*ripple*fade}
   return [x,y,q]
 }
 function scalpN(a,t,p=shell(a,t)){
   let d=.004
   let n=norm(cross(sub(shell(a+d,t),shell(a-d,t)),sub(shell(a,t+d),shell(a,t-d))))
   let q=norm(sub(p,[0,45,-2]))
   if(t<.087||n.reduce((k,x,j)=>k+x*q[j],0)<0)return q
   return norm(interp(n,q,perm?.67:.44))
 }
 function hairLight(a,t,p){
   let sheen=pow(.5+.5*sin(27*a+sin(3*a)*2.1-1.5*t),2)*.12
   let s=bell(p[1]-24-1.21*sin(4*a)+2*cos(9*a),7.26)
   let line=.17*sin(16*a+t*2.83)+.12*cos(21*a-3.12*t)
   let l=(line*.7+sheen)*smooth(.07,.4,t)-.18*smooth(.8,1,t)
   if(perm)l-=.089
   let shineAmt=.637*s*(1.14+.6*cos(32*a+2*t))+.064*(1-t)
   let c=interp(gain(main,1+l),shine,shineAmt)
   return c
 }
 const hairN=res(54,20,8),hairM=res(16,7,3)
 grid(hairN,hairM+1,(u,t,U,V)=>{
  let a=(u-.5)*TAU,r=min(.9997,V/hairM),p=shell(a,r),N=scalpN(a,r,p),c=hairLight(a,r,p)
  if(V>hairM){
   p=[p[0]*.631,p[1]-.64,p[2]*.577];N=norm([N[0],N[1]+.862,N[2]]);c=gain(shade,.86)
  }
  return [p,N,c]
 },true)
 function shinePath(a,t,h=.2){
  let p=shell(a,t);return add(p,scalpN(a,t,p),h)
 }
 function blade(curve,w,n,col){
  let pts=[]
  for(let j=0;j<=n;j++)pts.push(curve(j/n))
  let normP=(p)=>norm(sub(p,[0,43,-1]))
  grid(n,1,(t,f,j)=>{
   let p=pts[j],N=normP(p),tan=sub(pts[min(n,j+1)],pts[max(0,j-1)])
   let rad=sin(PI*t)**.57*w
   return [add(p,norm(cross(tan,N)),(f-.5)*rad),N,gain(interp(col,main,.31),.91+.11*sin(PI*t))]
  })
 }
 if(!perm&&!far){
  // Locks radiate from a real side-parting and follow the crown, not the camera.
  for(let s of [-1,1]){
   const count=hi?21:3,shadePalette=[shade,main,shine,gain(shine,.788),gain(main,1.147),gain(shade,1.08)]
   for(let j=0;j<count;j++){
    let k=j/count,start=.97-.97*k,wrap=(little?1.47:1.22)+1.41*k
    function sweep(t,h){
     let a=s*(.008+k*.14+wrap*t),r=mix(start,.995,t)-.109*sin(PI*t)*(.934+.18*sin(j))
     return shinePath(a,max(.002,r),h)
    }
    if(hi&&j%4===2){
     lock(13,4,t=>sweep(t,.02),t=>(.21+.73*sin(t*PI)**.53),gain(main,1.12),.64)
    }
    let col=shadePalette[(j*17+(s>0?2:0))%6]
    blade(t=>sweep(t,.38),.42+.35*(j%3===1),hi?19:7,col)
   }
   if(hi){
    let most=little?22:19
    for(let j=0;j<most;j++){
     let end=1.38+1.736*j/most,z=sin(j*1.69)
     let curve=t=>{
      let a=little?mix(PI,end,t):end-(student?.48:.79)*(1-t) +.05*sin(t*PI*1.24+end*4.6)
      let d=little?mix(.045+.775*j/most,.973,t):.088+.874*t
      return shinePath(s*a,d,.37)
     }
     blade(curve,.51+.27*(j%3===1),15,j%3===0?gain(shine,.791):gain(shade,1.18))
    }
   }
  }
  if(hi){
   blade(t=>shinePath(0,.078+t*.912,.24),.83,14,student?gain(shine,.768):shine)
   if(little)blade(t=>shinePath(PI,.06+.921*t,.39),1.02,17,gain(shine,1.18))
  }
 }
 // The child's two low tails each have a tie and separate tapered locks.
 if(little){
  for(let s of [-1,1]){
   const tail=t=>[s*(24.2+17.48*sin(2.44*t)+.63*t),65.02+40.68*t,-19.01-20.8*sin(1.87*t)]

   if(!far)ellipsoid(tail(.155),[5.73,5.24,6.28],res(11,6),res(6,3),(v)=>C(0xc26952,.85+.12*sin(v[0]*5)),.15)
   lock(res(12,6,3),res(12,6,3),tail,t=>.09+8.31*(sin(t*PI)**.58)*(1.245-.54*t)*(1-.356*bell(t-.153,.1))+5.21*bell(t,.083),(t,a)=>gain(main,.971+.14*sin(a*4+2*t)+.32*bell(t-.58,.146)),.918)
   if(hi){
    for(let j=0;j<7;j++){
     let a=.22+j*TAU/7
     function thread(t){
      let z=.185+t*(.747+.107*sin(.58+2*j)),c=tail(z),r=4.14+4.73*sin(z*PI)
      return [c[0]+s*(cos(a-.54*t)*r+1.87*t),c[1]+(j%3)*.31,c[2]+r*sin(a-.54*t)-1.71*t]
     }
     lock(9,5,thread,t=>.076+(1.72+.76*sin(PI*t))*sin(PI*t)**.57,gain(main,.896+.243*sin(2*j)),.78)
     blade(t=>add(thread(t),[s*2.1*cos(a),0,1.82*sin(a)]),.61,10,j%3?gain(shine,.89):shade)
    }
   }
  }
  if(!far){
   for(let j=0;j<3;j++){
    let s=j===2?1:-1
    let q=t=>{
     let p=shell(s*(1.046+.074*j)*t,.937+.057*t)
     p[1]+=(5.17-1.36*j)*sin(t*PI*.728)
     p[2]=mix(p[2],front(p[0],p[1])+.72,smooth(.11,.902,t));return p
    }
    lock(hi?13:7,4,q,t=>.08+(j===1?.88:1.54)*(1-t)**.71,gain(main,.94+.17*j),.447)
   }
  }
 }
 if(!far&&student){
  // Uneven wedge-shaped fringe, trimmed above the ear.
  let comb=[[-.86,-1.38,49,4.7],[-.57,-1.16,48,5.3],[-.54,-1.008,42,5.23],[-.44,-.884,41.64,3.1],[-.28,-.73,39.42,4.48],[-.11,-.439,38.7,5.59],[-.07,.106,38.2,3.71],[.05,.26,41,5.16],[.199,.376,45,4.47]]
  for(let j=0;j<comb.length;j++){
   let [u,v,y,r]=comb[j]
   let path=t=>{
    let a=mix(u,v,t*t*.24+.76*t),p=shinePath(a,.503+t*.49,.37+.42*sin(t*PI))
    p[1]=mix(p[1],y,t*t)
    p[2]=mix(p[2],front(p[0],p[1])+1.1,t**3)
    return p
   }
   lock(hi?11:5,hi?6:3,path,t=>.034+r*(1-t)**.68,(t,a)=>gain(main,1.1+bell(t-.4,.182)*.38+.13*sin(a*2)),.47)
   if(hi)blade(t=>add(path(t),[.73,0,1.92*(1-t)]),.7,11,j%3?gain(shine,.84):shade)
  }
 }
 if(!far&&boss){
  // The lifted front wave follows the swept part in F07.
  for(let s of [-1,1])for(let j=0;j<(hi?6:1);j++){
   let k=j/6
   function wave(t){
    let a=s*(.026+t*(1.032+k*.92))
    let d=.99-.54*k+k*.48*t-.238*sin(t*PI)
    return shinePath(a,d,.19+sin(PI*t)*.982)
   }
   lock(hi?16:6,hi?5:3,wave,t=>.129+(1.94+sin(j*2)*.21)*sin(PI*t)**.48,(t,a)=>gain(main,1.047+.22*sin(a)+.62*bell(t-.38,.141)),.57)
   if(hi)blade(t=>add(wave(t),norm(sub(wave(t),[0,43,0])),1.18),.68,14,j%2?shine:shade)
  }
 }
 if(perm&&!far){
  // Comb each Marcel wave around its own axis. Successive layers tuck under
  // the layer above; the curl radius and roll decrease toward the nape.
  function wavelet(a,y,r,phase,style=0){
   let ym=44.6+5.58*smooth(0,-.92,cos(a)),p=acos(1-(y-1.86)/ym)/acos(max(-1,1-(hairEnd(a)-1.86)/ym))
   let center=shell(a,p),out=norm(sub(center,[0,45,-2])),side=norm(cross([0,1,0],out)),down=norm(cross(out,side))
   const north=cos(phase),east=sin(phase),latitude=.934+.087*sin(4*a+y)-.134*smooth(56,91,y)
   let turns=hi?9:3,n=hi?7:3
   let frontRoll=style===1
   grid(turns,n,(t,w,j,k)=>{
    let A=phase+(t-.5)*(old?2.61:2.84),sa=sin(A),ca=cos(A)
    let width=hi?[-1,-.79,-.47,-.116,.126,.32,.76,1][k]:w*2-1
    let sweep=.647*sin(t*PI)+.353,stretch=r*.73*width*sweep
    let dx=ca*(r+stretch)-r*.654*north,dy=sa*(r+stretch)-r*.654*east
    let radial=add(side.map(v=>v*ca),down,sa),walk=add(side.map(v=>-v*sa),down,ca)
    let height=(-.53+.99*pow(sin(PI*t),.59)-.62*width*width)*r
    let d=add(add(center,out,height-(dx*dx+dy*dy)/88),side,dx)
    let P=add(d,down,dy),N=norm(add(add(out,radial,width*1.60),walk,-.87*cos(t*PI)))
    if(frontRoll)P[1]-=old?4.31:1.78
    let az=atan2(P[0]-4,P[2]),forehead=hairEnd(az)
    if(P[1]>forehead-2)P[1]=mix(P[1],forehead-2+.13*(P[1]-forehead),smooth(1.14,.55,abs(az)))

    let tone=smooth(1.03,.49,abs(width))*smooth(0,.29,min(t,1-t))
    let gloss=bell(t-.49-.086*cos(a*4),.182)*(hi?[0,.16,.68,.035,.88,.177,.51,0][k]:.43)
    let c=interp(shade,main,.11+.89*tone)
    c=interp(c,shine,gloss)
    if(hi&&k===3)c=gain(c,.876)
    return [P,N,gain(c,latitude)]
   })
  }
  let rings=[[6.61,0,3,9.36],[15.7,0,5,11.22],[25.76,.29,6,11.42],[41.76,.931,6,10.12],[55.82,1.36,5,10.63],[70.31,1.84,4,10.47],[79.74,2.34,2,8.12]]
  if(hi){
   for(let [j,[y,cut,N,r]] of rings.entries()){
    for(let s of [-1,1])for(let t=0;t<N;t++){
     let v=(t+.39+.132*sin(4*j+7*t+.77*s))/N,a=s*mix(cut,PI,v),h=y+2.49*sin(6*a+j*2.61)+.37*s
     let phase=.68*sin(j*3.12+a*2.37)+.57*cos(j*4.86+t*1.2)+(old?.44:0)
     if(s<0)phase=PI-phase; if(t===0&&j===2)phase=old?-.94:-PI*.47; if(t===0&&j===3)phase=s<0?PI+.53:-.99
     if(j>=5)phase+=s*.2
     wavelet(a,h,r*(1+.041*sin(7*a+j)),phase,t===0&&j===2?1:0)
    }
   }
   // Finger waves pulled away from the brow and rolled back into the temple.
   for(let s of [-1,1]){
    function swept(t){
     let a=(s===1?.023:-.013)+s*(.86*t)
     let p=shinePath(a,.819+.166*t+.054*sin(t*PI),1.74+.39*sin(t*PI)-4.97*smooth(.57,1,t))
     p[1]+=sin(t*PI)*(s<0?4.06:.68)-1.26
     return p
    }
    lock(12,6,swept,t=>.13+5.13*sin(PI*t)**.52,(t,a)=>gain(interp(main,shine,.64*bell(t-.491,.219)),.941+.116*cos(a*3)),.591)
   }
  }else{
   for(let s of [-1,1])for(let j=0;j<11;j++)wavelet(s*[.33,1.21,2.29,3.04,1.07,1.75,2.78,1.52,2.02,2.64,2.34][j],[19,13,11,36,37,31,67,59,54,48,67][j],12,s>0?.37+j*.18:2.43+j*.20)
  }
 }
}
