// The neutral face is sculpted from changing cross sections. The front portrait
// supplies skin pigment, eyebrow and lip colour; it is never a camera plane.
function makeHead(lod){
 let p=group(null,'head'),hi=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod],y0=296,z0=8
 let faceRows=[[126,1,6,4],[132,30,53,-45],[143,48,73,-63],[154,58,83,-71],[173,67,94,-80],[190,72,99,-84],[208,73,99,-83],[217,73,96,-82],[224,73,94,-80],[231,73,93,-78],[238,72.7,93,-76],[245,72,94,-73],[254,70,95,-69],[262,68,95,-63],[267,66,94,-59],[272,64.7,93,-55],[276,63.4,93,-50],[280,62,93,-47],[287,60,93,-42],[293,57.5,92,-35],[297,55,91,-32],[301,52.8,90,-28],[307,49,88,-21],[314,42,85,-12],[322,32,84,10],[330,22,83,29],[337,12,80,52],[340,5,76,62],[340.6,.1,71,70]]
 function surf(x,y){
   let [,rx,f,b]=section(faceRows,y)
   let t=sqrt(max(0,1-(x/rx)**2)),h=abs(x),w=bell(y-241,43)
   // Broad cheekbones, two shallow sockets and a projecting nasal bridge.
   return b+(f-b)*.5*(1+pow(t,.78))+
   (4.3*bell(h-39,19)*bell(y-258,20)-4.9*bell(h-33,17)*bell(y-231,10)+
   13*bell(x,9)*bell(y-255,24)+9.5*bell(x,11)*bell(y-268,8)+
   4.2*bell(h-10,6)*bell(y-274,5)+4*bell(x,20)*bell(y-295,3.8)+
   2.9*bell(x,18)*bell(y-302,4)-2.8*bell(x,21)*bell(y-311,4))*smooth(.1,.66,t)
 }
 // Each section maps the painted skin once onto its anatomical front.
 const albedo=texture(360,464,(c,w,h)=>{
  // Keep the line art in the brows, eyes, nose and mouth. Roll the pigment
  // off before the original ink contour and let the actual curved jaw catch light.
  c.drawImage(refImage,817,120,180,232,0,0,w,h)
  let raster=c.getImageData(0,0,w,h),d=raster.data
  for(let j=0;j<h;j++){
   const y=120+j/2,r=section(faceRows,y)[1]
   for(let i=0;i<w;i++){
    const x=abs(i*.5-90),k=4*(j*w+i)
    const skinTone=smooth(12,80,x),flush=bell(x-43,24)*bell(y-261,17)
    const tone=[255-10*skinTone,224-20*skinTone-6*flush,201-22*skinTone-3*flush]
    let edge=1-smooth(r-25,r-8,x)
    const feature=max(smooth(187,204,y)*(1-smooth(240,253,y))*(1-smooth(54,64,x)),smooth(31,15,x)*bell(y-266,24),smooth(283,293,y)*smooth(318,303,y)*smooth(34,26,x))
    const paint=edge*mix(1,.18,smooth(238,264,y))*smooth(68,55,x)
    let f=max(paint,feature*smooth(r-3,r-9,x))
    for(let l=0;l<3;l++)d[k+l]=mix(tone[l],d[k+l],f)
   }
  }
  c.putImageData(raster,0,0)
 })
 let fmat=mat(0xffffff,1,0,{map:albedo,emissiveMap:albedo,emissive:0xffffff,emissiveIntensity:.34})
 fmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=0.68;')}
 let face=loft(p,fmat,hi?faceRows:mid?sample(faceRows,3):[1,6,16,24,28].map(i=>faceRows[i]),L(48,16,8),(q,a,i,y,x)=>{
   if(cos(a)>0)q[2]=surf(x,y)+z0
   let xx=cos(a)>0?x:Math.sign(x)*88
   q[3]=(90+xx)/180;q[4]=1-(y-120)/232
 },0,y0,z0)
 face.receiveShadow=false
 if(hi)darkOutline(face,1.48,0x714536)
 const sil=mat(0x372721,.56),deep=mat(0x271d1b,.6),strand=mat(0x513a31,.48)
 for(let s of [-1,1]){
   if(lod===2)continue
   let ear=sphere(p,skin,71*s,45,-14+z0,12,26,15,L(12,7,5),L(8,5,3));ear.rotation.z=-.24*s;ear.rotation.x=.34
   if(hi){
    let path=[[78,233,-1],[81,226,-13],[84,231,-22],[85,240,-24],[85,250,-20],[81,259,-14],[79,262,-8]]
    rope(p,mat(0xba765e),path.map(([x,y,z])=>[s*x,y0-y,z+z0]),1.6,12)
    sphere(p,mat(0xd5927a),s*82,52,-11+z0,3.4,11,8,9,6)
    rope(p,skin,[[s*83,46,-13+z0],[s*84,52,-15+z0],[s*82,59,-9+z0],[s*80,59,-4+z0]],1.76,10)
   }
 }
 // Scalp sweep with an offset part and brushed strands. Angle measured toward the ear.
 function hair(a,t){
  a=atan2(sin(a),cos(a))
  let v=abs(a-.105), end=154+73*smooth(.102,1.31,v)+60*smooth(1.68,2.65,abs(a))+14*smooth(2.65,3.13,abs(a))
  end+=3.4*bell(a-.18,.066)
  let theta=Math.acos(max(-1,min(1,(214-end)/110)))*t, b=sin(theta)
  let r=(1+.017*sin(8*a+3*t)+.012*cos(13*a-8*t)),e=cos(a)
  return V((87*r*sin(a))*b+mix(-3,0,t), y0-214+110*cos(theta)+2.6*cos(3*a)*b*b-2.4*bell(a+.29,.4)*b, z0-4+e*b*(e>0?111:99)*r)
 }
 const scalp=grid(p,mat(0xffffff,.48),L(58,24,8),L(20,8,3),(u,v,i,j)=>{
  let a=u*tau,t=min(1,v*1.09),pt=hair(a,t)
  if(v>1/1.09){pt.x*=.87;pt.z*=.85;pt.y+=1}
  let h=.67+.09*sin(a*21+t*6)+.14*cos(a*10-5*t)+.12*cos(a*6+6*t)+.26*bell(t-.45,.17)+(.68+.26*cos(a*18+t*5))*bell(t-.56-.068*cos(3*a),.113)*(.7-.3*sin(a))
  return [...pt.toArray(),0,0,col(0x49342c).multiplyScalar(h)]
 },true)
 if(hi)darkOutline(scalp,1.55,0x251817)
 // Comb close to the cap along swept paths. Separate, tapered flyaways near the ear.
 function lock(m,points,w,n=18){
   let curve=new T.CatmullRomCurve3(points.map(vec)),prev=V(0,0,1)
   let o=grid(p,m,4,n,(u,t)=>{
    let a=curve.getPoint(t),d=curve.getTangent(t),out=V(a.x,a.y-85,a.z-7).normalize(),side=d.clone().cross(out).normalize()
    let width=w*(.03+.97*pow(sin(PI*t),.48))
    return a.addScaledVector(out,width*.44*cos(u*tau)).addScaledVector(side,width*sin(u*tau)).toArray()
   },true)
   o.material.side=T.DoubleSide;return o
 }
 if(hi||mid){
  const colors=[0x35241f,0x523a30,0x715245,0x443127,0x291c19,0x62483c,0x3b2923].map(c=>mat(c,.56))
  for(let s of [-1,1]){
    for(let i=0;i<L(18,2,0);i++){
     let k=(i+.42*sin(2.05*i+s*.1))/L(18,2,1),a0=.185-.175*k+.094*sin(PI*k),pts=[]
     for(let j=0;j<=22;j++){
      let u=j/22,aa=a0+s*(u*2.68+.095*sin(PI*u)),t=(.994-.91*k)*(1-u)+.98*u-(.066+.023*sin(i*1.68))*sin(PI*u)
      let h=hair(aa,t);h.addScaledVector(h.clone().sub(V(0,80,5)).normalize(),.65);pts.push(h)
     }
     lock(colors[(i+(s>0?1:0))%7],pts,i%3===0?1.52:.78,L(20,9,5))
    }
    if(hi){
     let curve=[[63,196,60],[72,225,29],[73,246,17],[77,272,15],[75,290,22],[67,304,32]]
     for(let i=0;i<2;i++)lock(i?strand:sil,curve.map(([x,y,z],j)=>[s*(x+i*2+sin(j*2+i)*2),y0-y-2*i,z+z0-i*4]),i?1.12:2.35)
    }
  }
  if(hi)lock(mat(0x9b7564),[hair(.18,.995),hair(.206,.85),hair(.31,.58),hair(.49,.37),hair(.91,.24),hair(1.4,.14)],1.44)
 }
 let bun=sphere(p,sil,0,36,-88+z0,47,47,33,L(18,10,5),L(11,6,3))
 if(hi||mid){
  for(let i=0;i<L(7,3,0);i++){
    let a=tau*i/L(7,3,1),q=sphere(p,i%2?deep:sil,23*sin(a),37+21*cos(a),-96+z0,21,25,30,L(12,7,6),L(8,5,4))
    q.rotation.set(a*.22,.45*sin(a),-a+.4)
  }
  if(hi)for(let i=0;i<12;i++){
   let a=tau*i/12;lock(i%2?sil:strand,Array.from({length:8},(_,j)=>{let t=j/7,b=a+t*.6;return [48*cos(b)*sin(t*PI*.7+.02),37+46*sin(b)*sin(t*PI*.7+.02),z0-96-30*cos(t*PI*.7+.02)]}),1.8,12)
  }
  let bar=cube(p,black,0,54,z0-92,104,8,8);bar.rotation.set(-.5,.02,-.16)
  for(let s of [-1,1]){
   let end=cylinder(p,black,s*42,54,z0-92,3,4,69,9);end.rotation.x=-.45
  }
 }
 return p
}
