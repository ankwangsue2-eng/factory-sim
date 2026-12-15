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

