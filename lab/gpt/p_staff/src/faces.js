const ORIGINAL_SKIN={brand:0xffdfc8,desk:0xffe4ce,security:0xf2c5a6,cleaner:0xf8d2b6,tech:0xe7b796,valet:0xf8d0b1,park:0xe6b798,cook:0xf8cfb1,cinema:0xffd9be,office:0xfdd8bd}
function tuckOriginalAuricles(parent,w,info){
 // Move only the loose lock by the ear and the lower hem of the swept hair.
 // The portrait, including its surface and silhouette, is never modified.
 for(const hair of parent.children.slice(1)){
   if(!hair.isMesh||hair.material.map||hair.userData.ink||!hair.geometry.attributes.color)continue
   const g=hair.geometry,a=g.attributes.position
   let changed=false,loose=false
   if(!info.men)for(let i=0;i<a.count;i++)if(a.getY(i)<35&&a.getZ(i)>14&&abs(a.getX(i))>w-15)loose=true
   for(let k=0;k<a.count;k++){
     const x=a.getX(k),y=a.getY(k),z=a.getZ(k),X=abs(x)
     if(X<w-17||z< -37||z>50||y>104||y<2)continue
     const q=smooth(w-17,w-4,X)
     const upper=loose?0:q*smooth(34,7,abs(z-4))*smooth(42,60,y)*smooth(104,68,y)
     const wisp=smooth(100,66,y)*smooth(-12,25,y)
     if(upper>.001){
       a.setY(k,y+(info.cap?17:12)*upper)
       // Keep swept locks just behind the rolled rim.
       a.setX(k,x-Math.sign(x)*upper*(info.cap?5:10.2))
       changed=true
     }
     if(loose&&wisp>.001){
       a.setX(k,x+Math.sign(x)*(info.pony?6*smooth(44,69,y):0)-Math.sign(x)*wisp*max(0,77-w))
       a.setZ(k,z+wisp*6.5)
       changed=true
     }
   }
   if(changed){a.needsUpdate=true;g.computeVertexNormals()}
 }
}
// One shared right/left auricle. Coordinates in mm: u anterior (+z), d below the top.
// Surface relief is driven by separate curves, not a scaled set of circular rings.
function addOriginalAuricles(parent,info,lod,faceRows,id){
 const w=section(faceRows,232)[1],base=col(info.skin),red=base.clone().multiply(col(0xef927d))
 const yMax=info.earTop??(info.men?84:82)
 const size=(info.earHeight??(info.men?61:57))/60
 const nx=[26,13,5][lod],ny=[44,22,8][lod],a=[],c=[],ix=[],skin=base
 const outline=[[0,2.5,2.51],[.5,-1,6.7],[1.5,-5,9.6],[4,-9,12.3],[8,-12.4,13.6],[13,-14.7,13.85],[19,-15.4,12.9],[24,-15.0,12.4],[28,-14.3,12.4],[32,-13.4,11.8],[37,-12.1,10.9],[41,-10.5,11.3],[44,-8.9,12.1],[48,-6,12.6],[52,-3.1,13.4],[55,-.5,13.5],[58,2.1,11.95],[59.55,4.15,8.5],[60,6.4,6.41]]
 const path=pts=>{
  const v=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),false,'centripetal').getPoints(pts.length*4)
  return (u,d)=>{
   let best=1e4
   for(let i=1;i<v.length;i++){
    const x=v[i-1].x,y=v[i-1].y,dx=v[i].x-x,dy=v[i].y-y
    let k=sat(((u-x)*dx+(d-y)*dy)/(dx*dx+dy*dy))
    best=min(best,(x+k*dx-u)**2+(y+k*dy-d)**2)
   }
   return sqrt(best)
  }
 }
 // Helix returning above the concha, bifurcating antihelix and anterior notch.
 const helix=path([[-9,41],[-11.6,30],[-13.3,19],[-11.5,11],[-7,5.7],[.8,2.55],[7.5,3.2],[11,7.8],[11.15,12.5],[9.35,17],[5.9,20.6],[1,22.3],[-1,24.1]])
 const scapha=path([[-7,36],[-8.4,26],[-9,18],[-7.5,12],[-2.8,8],[3,6.8],[7.1,9.6],[7.6,15.3]])
 const crus=path([[5.6,42.3],[1.1,39.2],[-3.0,33.5],[-4.25,27.2],[-3.7,20.4],[-2.3,16],[-1.5,12],[.2,9]])
 const fork=path([[-3.9,21.7],[-.4,18.9],[4.4,18.35],[6.1,17.8]])
 const canal=path([[6.95,30.4],[4,31.4],[3.8,34.6],[6.1,36.9],[8.15,40.3],[8.4,42.4]])
 const pit=path([[-.5,25.3],[.1,23.4],[3.7,22.1],[6.85,20.4]])
 const lobe=path([[.8,50.7],[1.4,54],[4.6,56.4],[7.6,56.2]])
 const p3=(d,u,bw,ed)=>{
  const H=bell(helix(u,d),2.45),R=bell(scapha(u,d),2.52)
  const A=max(bell(crus(u,d),2.95),.88*bell(fork(u,d),1.93))
  const T=bell(u-10.2,2.45)*bell(d-34.3,4.6)
  const Q=bell(u-3.35,3.7)*bell(d-33,6.2)
  const P=bell(pit(u,d),2.17)
  const U=bell(u-5.1,3.15)*bell(d-13.2,4.25)
  const C=bell(canal(u,d),2.35)
  const F=bell(u-3.0,3.23)*bell(d-40.9,3.0)
  const L=bell(u-5.0,7.6)*bell(d-51.3,8)
  // Soft pad under the lobe. The medial wall disappears into the side of the face.
  const envelope=smooth(0,2.5,ed)
  let depth=4.05-.165*u+.7*bell(d-16,14)+3.15*H+2.58*A+.91*F+3.17*T+2.57*L
             -1.48*R-1.86*U-2.12*P-1.65*Q-2.52*C
  depth=mix(1.25-.10*u,depth,envelope)
  depth-=1.26*bell(u-12,4.8)*bell(d-25,8)
  const shadow=sat(.067+.34*R+.59*U+.72*P+.28*Q+.64*C+.07*(1-envelope))
  const tint=base.clone().lerp(red,min(.88,.20+.63*shadow+.11*H+.07*L))
  tint.multiplyScalar(max(.064,.96+.23*H+.27*A+.245*T+.13*L-shadow*.94))
  return [depth,tint]
 }
 for(let s of [1,-1]){
  const start=a.length/3,st=nx+1,plane=(nx+1)*(ny+1)
  for(let back=0;back<2;back++)for(let j=0;j<=ny;j++){
   const d=30-30*cos(PI*j/ny),[,l,r]=section(outline,d),Y=yMax-d*size
   const hw=section(faceRows,296-Y)[1]
   for(let i=0;i<=nx;i++){
    const t=(1-cos(PI*i/nx))*.5,u=mix(l,r,t)
    const ed=min(.95*(u-l),r-u,d,60-d)
    const [front,tint]=p3(d,u,r-l,ed)
    const dep=back?mix(front,-8.7-.09*u,smooth(0,3.7,ed)):front
    const x=hw+size*(dep+2.4)-.54*bell(d-54,6)
    const z=8.3+u*size*1.075
    a.push(s*x,Y,z)
    const shade=back?.72:1;c.push(shade*tint.r,shade*tint.g,shade*tint.b)
    if(j<ny&&i<nx){
     let k=start+plane*back+j*st+i
     const tri=(x,y,z)=>{if((s>0)!==!!back)ix.push(x,y,z);else ix.push(z,y,x)}
     tri(k,k+1,k+st);tri(k+1,k+st+1,k+st)
    }
   }
  }
 }
 tuckOriginalAuricles(parent,w,info)
 const geom=geo(a,ix,null,c)
 const mesh=add(parent,geom,mat(0xffffff,.85,0,{vertexColors:true,side:T.DoubleSide}),'Ear shells')
 mesh.userData.earSizeMm=60*size
 return mesh
}


function staffHead(id,lod,img){
 const portraits={
  brand:   {xy:[906,233],skin:0xffdfc8,hair:0x402c26,part:.22,bun:[35,44], cheek:.989, jaw:.96, nose:.97, chin:1, brow:.99,eye:1.02,mouth:1.05,lift:.35},
  desk:    {xy:[906,233],skin:0xffe4ce,hair:0x312424,part:-.34,bun:[24,40],cheek:1.039,jaw:1.04,nose:.89, chin:-1,brow:.94,eye:.947,mouth:.97,lift:2.35},
  security:{xy:[906,233],skin:0xf2c5a6,hair:0x252023,part:.43,men:1,cheek:1.052,jaw:1.22,nose:1.25,chin:6,brow:1.01,eye:.9,mouth:1.04,lift:-1.2},
  cleaner: {xy:[884,266],skin:0xf8d2b6,hair:0x423535,part:-.26,bun:[27,43],mature:1,cheek:1.074,jaw:1.11,nose:1,chin:2,brow:1,eye:1,mouth:1.02,lipY:65},
  tech:    {xy:[846,234],skin:0xe7b796,hair:0x342927,part:.47,men:1,mature:1,cheek:1.03,jaw:1.19,nose:1.26,chin:7,brow:1.01,eye:1.02,mouth:1.07,lipY:67},
  valet:   {xy:[782,228],skin:0xf8d0b1,hair:0x312423,part:-.32,men:1,cheek:1.018,jaw:1.08,nose:1.08,chin:1,brow:1,eye:.96,mouth:1,lipY:64},
  park:    {xy:[754,253],skin:0xe6b798,hair:0x4a4140,part:0,cap:1,men:1,mature:1,cheek:1.051,jaw:1.18,nose:1.19,chin:6,brow:1,eye:1.01,mouth:1.05,lipY:69},
  cook:    {xy:[776,252],skin:0xf8cfb1,hair:0x332724,part:0,cap:1,cheek:1.047,jaw:1.06,nose:.96,chin:2,brow:1,eye:1,mouth:1},
  cinema:  {xy:[766,252],skin:0xffd9be,hair:0x54382d,part:.24,cap:1,pony:1,cheek:1.037,jaw:1.02,nose:.92,chin:.5,brow:1.02,eye:1.01,mouth:1,lipY:61},
  office:  {xy:[642,226],skin:0xfdd8bd,hair:0x48332d,part:-.28,men:1,cheek:1.01,jaw:1.06,nose:1.1,chin:3,brow:1,eye:.99,mouth:1,lipY:63}
 }
 const spec=portraits[id],p=group(null,'head · '+id),hi=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod],y0=296,z0=8
 const {men,mature,cap,part}=spec
 const faceRows=[[126,1,6,4],[132,30,53,-45],[143,48,73,-63],[154,58,83,-71],[173,67,94,-80],[190,72,99,-84],[208,73,99,-83],[217,73,96,-82],[224,73,94,-80],[231,73,93,-78],[238,72.7,93,-76],[245,72,94,-73],[254,70,95,-69],[262,68,95,-63],[267,66,94,-59],[272,64.7,93,-55],[276,63.4,93,-50],[280,62,93,-47],[287,60,93,-42],[293,57.5,92,-35],[297,55,91,-32],[301,52.8,90,-28],[307,49,88,-21],[314,42,85,-12],[322,32,84,10],[330,22,83,29],[337,12,80,52],[340,5,76,62],[340.6,.1,71,70]].map(([y,r,f,b])=>{
  let jaw=smooth(257,311,y), chin=smooth(294,339,y)
  return [y,r*mix(spec.cheek,spec.jaw,jaw)*(1+(men?.08:0)*chin),f+(men?2.1:0)*chin+(mature?.85:0)*jaw,b-(men?6:0)*jaw]
 })
 function surf(x,y){
   let [,rx,f,b]=section(faceRows,y),t=sqrt(max(0,1-(x/rx)**2)),h=abs(x)
   return b+(f-b)*.5*(1+pow(t,men?.85:.78))+
   ((mature?3.3:4.3)*bell(h-39,19)*bell(y-258,20)-4.9*bell(h-33,17)*bell(y-231,10)+
   (13*bell(x,men?10:9)*bell(y-255,24)+9.5*bell(x,11)*bell(y-268,8))*spec.nose+
   4.2*bell(h-10,6)*bell(y-274,5)+4*bell(x,20)*bell(y-295,3.8)+
   2.9*bell(x,18)*bell(y-302,4)-2.8*bell(x,21)*bell(y-311,4)+
   (men?2.2:0)*bell(h-31,27)*bell(y-211,11))*smooth(.1,.66,t)
 }
 // Register each portrait's eyes, nose and lips independently. A soft skin
 // mask excludes the source hair, jaw line, cap brim and chef's face mask.
 const albedo=texture(360,464,(c,w,h)=>{
  const [cx,cy]=spec.xy,k=(img.naturalWidth||img.width)/2336
  const buf=document.createElement('canvas');buf.width=480;buf.height=560
  const o=buf.getContext('2d')
  o.drawImage(img,(cx-120)*k,(cy-140)*k,240*k,280*k,0,0,480,560)
  const src=o.getImageData(0,0,480,560).data,raster=c.createImageData(w,h),d=raster.data,
    base=[spec.skin>>16,spec.skin>>8&255,spec.skin&255]
  for(let j=0;j<h;j++){
   const y=120+j/2,r=section(faceRows,y)[1],lip=smooth(276,292,y),eye=smooth(257,241,y),brow=smooth(224,213,y)
   for(let i=0;i<w;i++){
    const x=abs(i*.5-90),out=(j*w+i)*4
    const edge=smooth(r-9,r-24,x),flush=bell(x-43,24)*bell(y-261,17)
    const feature=max(smooth(cap?201:181,cap?208:204,y)*smooth(254,239,y)*smooth(63,53,x),
      smooth(30,16,x)*bell(y-268,23),smooth(282,293,y)*smooth(318,304,y)*smooth(36,27,x))
    const paint=smooth(cap?199:169,cap?212:193,y)*smooth(324,303,y)*smooth(66,53,x)*(mature?.94:.71)
    let f=max(edge*paint,feature*smooth(r-6,r-15,x))
    // The same hairline must not be drawn twice: remove ink from bangs in
    // the reference. Each side uses its own brush boundary at the temples.
    const browStart=cap?204:199
    if(y<225){
     const sideIndex=i<180?-1:1
     const limit=browStart+(id==='office'?4:0)+(x>44?max(0,x-44)*.84:0)
     f*=smooth(limit-8,limit,y)
     if(id==='office')f*=smooth(218,224,y)
     if((id==='desk'||id==='brand')&&sideIndex<0)f*=smooth(200+max(0,x-38)*.78,208+max(0,x-38)*.78,y)
     if(id==='security')f*=smooth(215,223,y)
    }
    if(id==='security'){
     if(y>283)f*=1-.20*smooth(283,296,y)
     if(y<242)f*=smooth(56,46,x)
    }
    if(id==='cook')f*=smooth(247,237,y)
    let xx=(i*.5-90)/mix(mix(1,spec.mouth,lip),mix(spec.eye,spec.brow,brow),eye)
    let yy=(y-232)+(spec.lipY?spec.lipY-63:0)*lip+(spec.lift||0)*lip*smooth(7,24,x)
    if(id==='security'){
     yy+=(y-232)*.36*eye*(1-brow)
     yy+=(y-296)*.27*lip
    }
    const sx=(xx+120)*2,sy=(yy+140)*2,x0=Math.floor(sx),y1=Math.floor(sy),dx=sx-x0,dy=sy-y1
    const off=(y1*480+x0)*4
    for(let l=0;l<3;l++){
     let J=off+l
     let v=mix(mix(src[J],src[J+4],dx),mix(src[J+1920],src[J+1924],dx),dy)
     if(feature>.08&&y>192&&y<319){
      const nn=(src[J-12]+src[J+12]+src[J-5760]+src[J+5760])*.25
      v+=.56*feature*(v-nn)
     }
     const skin=base[l]-[12,22,25][l]*smooth(14,80,x)-[0,6,3][l]*flush-(men?[4,6,9]:[3,6,7])[l]*smooth(318,341,y)
     if(id==='security')v-=([8,20,25][l]-[-7,8,0][l]*lip)*smooth(46,161,v)
     if(id==='brand')v-=[3,12,6][l]*lip*bell(y-298,9)*smooth(26,20,x)
     if(id==='desk')v+=[4,0,3][l]*smooth(142,195,v)*smooth(241,266,y)
     d[out+l]=mix(skin,v,f)
    }
    d[out+3]=255
   }
  }
  c.putImageData(raster,0,0)
  if(id==='security'||id==='office'){
   c.save();c.translate(180,0);c.scale(2,2)
   for(let s of [-1,1]){
    c.save();c.scale(s,1);c.fillStyle=id==='office'?'#392721':'#302423'
    const worker=id==='security'
    c.translate(worker?0:1,worker?2:4);c.globalAlpha=.87
    c.beginPath();c.moveTo(15,92);c.quadraticCurveTo(43,81,56,94);c.quadraticCurveTo(39,88,14,97);c.closePath();c.fill()
    for(let i=0;i<21;i++){
     const phase=sin(32.13*i+s)
     c.beginPath();c.lineWidth=.45+.2*phase;c.globalAlpha=.26+.17*phase
     c.strokeStyle=worker?'#241b17':'#3f251a'
     c.moveTo(14.6+sin(2.17*i),90+i*.35)
     c.bezierCurveTo(25,88+i*.28,43,82+i*.36,55+phase,93+1.4*phase);c.stroke()
    }
    c.restore()
   }
   c.restore()
  }
 })
 let fmat=mat(0xffffff,1,0,{map:albedo,emissiveMap:albedo,emissive:0xffffff,emissiveIntensity:.34})
 fmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=0.68;')}
 const face=loft(p,fmat,hi?faceRows:mid?sample(faceRows,3):[1,6,12,18,24,28].map(i=>faceRows[i]),L(48,18,10),(q,a,i,y,x)=>{
   q[1]-=spec.chin*smooth(284,340,y)
   if(cos(a)>0)q[2]=surf(x,y)+z0
   if(cap&&y<210){let scale=1-.3*smooth(hi?187:210,136,y);q[2]*=scale;q[0]*=scale}
   q[3]=(90+(cos(a)>0?x:Math.sign(x)*88))/180
   q[4]=1-(y-120)/232
 },0,y0,z0)
 face.receiveShadow=false
 if(hi)darkOutline(face,1.48,0x714536)
 // Swept cap parameterisation from crown to temple to nape. The part
 // shifts the comb paths, the hairline and the volume, not just the colour.
 const shade=col(spec.hair),sil=mat(shade,.56),deep=mat(shade.clone().multiplyScalar(.55),.64),
       strand=mat(shade.clone().multiplyScalar(1.67),.57)
 const flip=part<0?-1:1
 function scalpAt(a,t){
  a=atan2(sin(a),cos(a))
  let v=abs(a),partDist=atan2(sin(a-part),cos(a-part)),ear=smooth(1.48,2.7,v),
   rise=cap?91:men?109:110,end
  if(cap)end=159+76*smooth(.28,1.52,v)+66*smooth(1.58,2.77,v)
  else if(men){
   const temple=id==='tech'?.8:id==='security'?.89:id==='office'?.72:.77
   end=(id==='tech'?157:id==='valet'?161:id==='office'?164:153)+15*smooth(.28,temple,v)+42*smooth(temple-.05,temple+.27,v)+11*smooth(1,1.51,v)+12*bell(v-1.25,.15)+74*smooth(1.58,2.79,v)
  }
  else end=154+74*smooth(.12,1.35,abs(a-part*.59))+57*ear+18*smooth(2.6,3.13,v)
  end+=(men?1:3.4)*bell(partDist,.07)
  let theta=Math.acos(max(-1,min(1,(214-end)/rise)))*t,b=sin(theta),e=cos(a),v0=cos(theta)
  let wave=(1+.013*sin(8*a+3*t)+.011*cos(13*a-8*t))
  let volume=cap?0:(men?(id==='valet'?14:id==='security'?6:10):4)*t*bell(a+flip*.5,.94)*bell(t-.55,.53)
  let rx=cap?81:men?84:88,rz=cap?104:men?113:111
  return V((rx*wave*sin(a))*b+mix(-3*flip,0,t),82+rise*v0+2.55*cos(3*a)*b*b+volume,z0-4+e*b*(e>0?rz:(cap?92:99))*wave+volume)
 }
 const hairBands=L(19,8,5)
 let scalp=grid(p,mat(0xffffff,.55),L(56,24,10),hairBands,(u,v,i,j)=>{
  let a=u*tau,t=min(1,i/(hairBands-1)),pt=scalpAt(a,t)
  if(lod===2){pt.x*=1.026;pt.z*=1.032}
  if(i===hairBands){pt.x*=.82;pt.z*=.8;pt.y+=2}
  let h=.72+.09*sin(a*21+t*6)+.14*cos(a*10-5*t)+.12*cos(a*6+6*t)+.26*bell(t-.45,.17)+(.68+.26*cos(a*18+t*5))*bell(t-.56-.068*cos(3*a),.113)*(.7-.3*sin(a))
  return [...pt.toArray(),0,0,shade.clone().multiplyScalar(h)]
 },true)
 if(hi)darkOutline(scalp,1.55,0x251817)
 // Tapered elliptical fibres guided by their tangent and the surface normal.
 const lockMat=mat(0xffffff,.56,0,{side:T.DoubleSide})
 function lock(points,w,gain=1,n=14,thick=.46,sideCount=4){
   let curve=new T.CatmullRomCurve3(points.map(vec))
   return grid(p,lockMat,sideCount,n,(u,t)=>{
    let a=curve.getPoint(t),d=curve.getTangent(t),
        out=V(a.x,a.y-85,a.z-7).normalize(),side=d.clone().cross(out).normalize()
    out=side.clone().cross(d).normalize()
    const width=w*(.025+.975*pow(sin(PI*t),.54)),k=cos(u*tau)
    const pigment=gain*(1.02+.23*k+1.6*bell(t-.34,.08)+1.05*bell(t-.27,.07))
    return [...a.addScaledVector(out,width*thick*k).addScaledVector(side,width*sin(u*tau)).toArray(),0,0,shade.clone().multiplyScalar(pigment)]
   },true)
 }
 if((hi||mid)&&!cap){
  for(let s of [-1,1]){
    let nr=hi?(men?18:16):3
    for(let i=0;i<nr;i++){
     let k=(i+.27*sin(2.05*i+s*.1))/nr,
         a0=part*(1-.53*k)+flip*.08*sin(PI*k),pts=[]
     for(let j=0;j<=18;j++){
      let u=j/18,aa=a0+s*(u*(men?2.23:2.68)+.095*sin(PI*u)),t=(.994-.91*k)*(1-u)+.98*u-(men?.16:.071)*sin(PI*u)
      let h=scalpAt(aa,t),out=h.clone().sub(V(0,80,5)).normalize()
      h.addScaledVector(out,(men?1.62:1.3)*sin(PI*u)+(hi?.61:-.82));pts.push(h)
     }
     const wide=hi&&(men?i%4===0:i%6===0)
     lock(pts,wide?(men?6:4.8):i%2===0?1.7:.86,[.92,2.12,.68,1.56,.9,2.66,.55,1.52][(i+(s>0?1:0))%8],hi?17:8,.49,wide?6:4)
    }
    if(hi&&!men){
     let curve=[[57,173,61],[71,189,51],[76,211,33],[77,225,26],[77,246,20],[78,269,18],[74,285,24],[67,300,34]]
     for(let i=0;i<2;i++)lock(curve.map(([x,y,z],j)=>[s*(x+i*2+sin(j*2+i)*2),y0-y-2*i,z+z0-i*4]),i?.84:2.18,i?1.7:.73)
    }
  }
  if(hi)lock([scalpAt(part,.995),scalpAt(part,.86),scalpAt(part+.096*flip,.58),scalpAt(part+.32*flip,.37),scalpAt(part+.72*flip,.24),scalpAt(part+1.17*flip,.14)],1.2,3.56)
 }
 if(hi&&id==='tech'){
  for(let s of [-1,1])for(let i=0;i<7;i++){
    const t=i/7,a=1.17+.17*t
    lock([scalpAt(s*a,.99),scalpAt(s*(a+.19),.83),scalpAt(s*(a+.52),.79),scalpAt(s*(a+.81),.74)],.81,2.61,10)
  }
 }
 if(men&&!cap&&(hi||mid)){
  // The business cut, guard's slicked side and valet forelock have
  // different heights, volume and fall over the brow.
  const cuts={
   valet:[
    [[-29,167,60],[5,163,84],[28,146,98],[35,126,102],[31,106,104]],
    [[-24,165,62],[14,159,90],[40,139,91],[48,123,89],[50,116,85]]
   ],
   office:[
    [[-26,161,64],[0,170,76],[19,155,95],[23,137,102],[23,114,106],[15,96,108]],
    [[-23,164,57],[15,169,78],[38,151,90],[43,127,93],[47,108,90],[64,92,74]],
    [[-28,162,59],[-39,154,74],[-49,135,80],[-51,111,89],[-46,98,90]]
   ],
   tech:[[[38,162,57],[25,172,70],[-10,170,82],[-38,153,83],[-67,126,66]]],
   security:[[[27,161,66],[4,160,85],[-22,149,94],[-47,132,86],[-76,105,39]]]
  }
  cuts[id].forEach((pts,i)=>{
   let radius=id==='office'?[9,11,7][i]:id==='valet'?[6,5][i]:7
   lock(pts,radius,1.15,hi?16:9,.54,hi?8:5)
   if(hi)lock(pts.map(([x,y,z],j)=>[x+2,y+2,z+radius*.51*sin(j*PI/(pts.length-1))]),1.4,1.62,14)
  })
 }
 if(spec.bun){
  const [yc,rad]=spec.bun,scale=rad/44,zb=-89
  sphere(p,sil,0,yc,zb,rad,rad,33*scale,L(18,10,5),L(11,6,3))
  if(hi||mid){
   let count=L(7,3,0)
   for(let i=0;i<count;i++){
    let a=tau*i/count,q=sphere(p,i%2?deep:sil,21*sin(a)*scale,yc+20*cos(a)*scale,zb-8,20*scale,24*scale,28*scale,L(11,7,6),L(7,5,4))
    q.rotation.set(a*.22,.45*sin(a),-a+.4)
   }
   if(hi)for(let i=0;i<10;i++){
    let a=tau*i/10;lock(Array.from({length:8},(_,j)=>{let t=j/7,b=a+t*.6;return [rad*cos(b)*sin(t*PI*.7+.02),yc+rad*sin(b)*sin(t*PI*.7+.02),zb-8-30*cos(t*PI*.7+.02)]}),1.62,i%2?.7:1.64,12)
   }
   if(id!=='cleaner'){
    let bar=cube(p,black,0,yc+16,zb-2,96,7,8);bar.rotation.set(-.5,.02,-.16)
    for(let s of [-1,1])cylinder(p,black,s*37,yc+16,zb-2,3,4,62,9).rotation.x=-.45
   }
  }
 }
 if(spec.pony){
  let tie=cylinder(p,black,0,42,-92,25,26,22,L(16,9,6));tie.rotation.x=PI/2
  let tail=[[0,43,-93],[0,51,-120],[4,27,-145],[2,-21,-148],[-1,-58,-141],[9,-91,-157],[17,-96,-173]]
  lock(tail,32,.97,L(21,13,6),.98,L(16,10,6))
  if(hi||mid){
   for(let i=0;i<L(12,4,1);i++){
    let a=i*2.4
    lock(tail.map(([x,y,z],j)=>[x+(9+16*sin(j*.55))*sin(a+j*.23),y,z+(7+14*sin(j*.5))*cos(a+j*.23)]),8+3*cos(i),.79+.4*sin(2.4*i),L(17,9,5),.95,5)
   }
   for(let s of [-1,1])lock([[s*63,117,66],[s*68,79,46],[s*77,47,23],[s*78,23,25],[s*66,-4,36]],3,.8,15)
  }
 }
 addOriginalAuricles(p,spec,lod,faceRows,id)
 p.userData.skin=spec.skin
 p.userData.portrait=id
 return p
}
