// The pinna is a closed shell. Its rim, scapha and concha share vertices.
// The upper rim leans away from the skull and back, the lobe returns inward.
function fitEars(parent,s,lod=0){
 const w=s.width,age=s.ageFactor
 const top=296-s.eyeY+19+.28*s.arch,base=225+(274-225)*s.height
 const bottom=296-base-1.8*age,cy=(top+bottom)*.5,ry=(top-bottom)*.5
 const rx=73*w,rz=(s.male?17.4:16.4)+.6*age
 // Tuck the hair behind the shell, retaining the loose locks in front.
 const hair=parent.getObjectByName('Swept hair')
 if(hair){
  const a=hair.geometry.attributes.position,fall=!s.male&&[1,3,5,7].includes(s.style)&&!s.cap
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   const d=((y-cy)/(ry+6))**2+((z-4+(y-cy)*.20)/(rz+6))**2
   const t=smooth(2.22,.86,d)*(1-smooth(17,25,z))
   const lift=fall?smooth(89,29,abs(y-cy))*smooth(-47,21,z)*smooth(rx-21,rx-2,abs(x)):0
   // Loose hair must pass behind the helix, rejoining the collar lower down.
   if(fall&&abs(x)>rx-46){
    let sweep=smooth(123,71,y)*smooth(-131,17,y)*smooth(rx-46,rx-17,abs(x))*smooth(-46,10,z)
    a.setZ(i,mix(z,-23+.13*z,sweep))
   }
   if(abs(x)>rx-21){
    let xp=mix(abs(x),Math.min(abs(x),rx-4),t)
    if(lift)xp=mix(xp,Math.min(xp,rx-2+.25*(xp-rx)),lift)
    a.setX(i,Math.sign(x)*xp)
   }
  }
  a.needsUpdate=true;hair.geometry.computeVertexNormals()
 }
 const skin=col(s.skin),rose=skin.clone().multiply(col(0xf5b5a1))
 const n=[28,14,8][lod]
 // Relative radius, lateral depth, colour strength, warmth.
 const contours=[
  [0,5,.66,.62],[.27,5.55,.70,.58],[.44,8.45,.88,.3],[.535,9.6,.94,.24],
  [.685,6.9,.78,.46],[.77,7.4,.81,.39],[.845,10.25,.99,.17],
  [.925,10.15,.98,.21],[1,6.2,.9,.25],[.968,1.6,.81,.26],
  [.76,-3,.79,.2],[.44,-11,.78,.2],[0,-16,.75,.2]
 ]
 const rows=[contours,[0,2,4,6,8,10,12].map(i=>contours[i]),[0,7,9,12].map(i=>contours[i])][lod]
 const pos=[],idx=[],rgb=[]
 for(let d of [-1,1]){
  const off=pos.length/3
  for(let k=0;k<rows.length;k++){
   const [r,x0,lit,blush]=rows[k]
   for(let i=0;i<n;i++){
    let a=tau*i/n,b=cos(a)*r,u=sin(a)*r
    let lobe=smooth(-.38,-.85,b),fr=smooth(.05,.70,u)
    const y=cy+ry*b-6.2*lobe*u*u,z=5+rz*u*(1+.19*b+.19*lobe)-5.4*b+1.25*lobe-1.3*bell(b+.22,.17)*fr
    const trag=bell(u-.58,.22)*bell(b+.12,.19)
    const canal=bell(u-.29,.26)*bell(b+.17,.24)
    const fork=bell(u+.26-.35*b,.18)*bell(b-.36,.27)
    const cross=bell(b-.19+u*.16,.117)*bell(u-.19,.46)
    let lateral=mix(x0,2.3+.78*x0+1.85*bell(x0-6,2.1),lobe)-7.55*u+2.8*b-2.42*lobe
    lateral+=3.02*trag-2.09*canal+1.36*fork+1.52*cross
    if(x0<0)lateral=x0-7.55*u+2.8*b
    pos.push(d*(rx+lateral),y,z)
    let c=skin.clone().lerp(rose,blush*(1-lobe*.76)).multiplyScalar(mix(lit,.92,lobe)+.04*trag-.26*canal+.11*fork+.11*cross)
    rgb.push(c.r,c.g,c.b)
    if(k===rows.length-1)continue
    let j=off+k*n+i,t=off+k*n+(i+1)%n
    if(k>0)idx.push(j,d>0?j+n:t,d>0?t:j+n)
    if(k<rows.length-2)idx.push(t,d>0?j+n:t+n,d>0?t+n:j+n)
   }
  }
 }
 const g=geo(pos,idx,null,rgb),normal=g.attributes.normal
 for(let d of [0,1])for(let k of [0,rows.length-1]){
  let start=(d*rows.length+k)*n,v=V()
  for(let i=0;i<n;i++)v.add(V().fromBufferAttribute(normal,start+i))
  v.normalize()
  for(let i=0;i<n;i++)normal.setXYZ(start+i,v.x,v.y,v.z)
 }
 return add(parent,g,mat(0xffffff,.74,0,{vertexColors:true,side:T.DoubleSide}),'Ears')
}
