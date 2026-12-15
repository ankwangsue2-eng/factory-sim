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
       a.setY(k,y+(info.cap?14:8)*upper)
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
// A closed auricle follows the temple of this single illustration. Dimensions in mm.
function addOriginalAuricles(parent,info,lod,faceRows,id){
 const w=section(faceRows,231)[1],male=!!info.men
 const top=id==='park'?67:male?76:75
 const bottom=id==='park'?17:male?(info.mature?20:24):info.mature?22:25
 const mid=(top+bottom)/2,h=(top-bottom)/2,d=male?14.5:13.85
 const count=[24,16,9][lod]
 const skin=col(info.skin),peach=skin.clone().multiply(col(0xf5b09e))
 const positions=[],indices=[],colors=[]
 // Radius, sweep of outer surface, reflected warmth, light.
 const all=[[0,.8,.48,.62],[.19,1.0,.54,.69],[.325,2.3,.50,.74],[.44,5.15,.27,.94],
  [.53,4.4,.28,.91],[.61,3.0,.51,.80],[.684,3.0,.46,.79],
  [.76,5.55,.18,.97],[.852,6.2,.14,.99],[.94,5.39,.29,.94],[1,3.1,.35,.84],
  [.99,.71,.35,.78],[.87,-2,.31,.76],[.68,-6,.16,.77],[.31,-11,.07,.78],[0,-13,.09,.81]]
 const rows=(lod===0?all:lod===1?[0,3,6,8,10,12,15].map(i=>all[i]):[0,8,10,15].map(i=>all[i]))
 for(let sign of [-1,1]){
  const start=positions.length/3
  rows.forEach(([r,x0,blush,light],j)=>{
   for(let i=0;i<count;i++){
    const theta=tau*i/count,u=r*sin(theta),v=r*cos(theta)
    const lobe=smooth(-.21,-.84,v)
    // The upper end inclines posteriorly. The lobe softens toward the cheek.
    const z=7.9+d*u*(1+.15*v-.19*lobe)-5.3*v+1.6*bell(v+.73,.3)
    const y=mid+v*h+u*(2.2*max(0,-v)-1.4*max(v,0))
    const tragus=bell(u-.44,.20)*bell(v+.142,.13)
    const notch=bell(u-.19,.20)*bell(v+.12,.20)
    const stem=bell(u+.34+.13*v,.145)*bell(v+.10,.48)
    const prong=bell(u-.062+.69*v,.12)*bell(v-.31,.25)
    const bowl=1.1*stem+1.45*prong+2.32*tragus-2.14*notch
    let q=x0<0?x0:mix(x0+bowl,6.54-.2*r-3.7*r*r,j===11?.7*lobe:lobe)
    if(lod===2&&j===2)q-=.6*lobe
    q+=v*2.2-u*4.23+.38-.82*lobe*u
    if(r===0&&j===0)q=1.44
    positions.push(sign*(w+q),y,z)
    const tint=skin.clone().lerp(peach,mix(blush+.18*notch-.113*prong,.126,lobe))
    tint.multiplyScalar(mix(light+.19*tragus-.34*notch+.091*prong+.09*stem,.922,lobe))
    colors.push(tint.r,tint.g,tint.b)
    const a=start+j*count+i,b=start+j*count+(i+1)%count
    if(j>=rows.length-1)continue
    if(j!==0)indices.push(a,sign>0?a+count:b,sign>0?b:a+count)
    if(j<rows.length-2)indices.push(b,sign>0?a+count:b+count,sign>0?b+count:a+count)
   }
  })
 }
 tuckOriginalAuricles(parent,w,info)
 const geom=geo(positions,indices,null,colors)
 const normals=geom.attributes.normal
 for(let side of [0,1])for(let pole of [0,rows.length-1]){
    const off=(side*rows.length+pole)*count,joint=V()
    for(let k=off;k<off+count;k++)joint.add(V().fromBufferAttribute(normals,k))
    joint.normalize()
    for(let k=off;k<off+count;k++)normals.setXYZ(k,joint.x,joint.y,joint.z)
 }
 return add(parent,geom,mat(0xffffff,.82,0,{vertexColors:true,side:T.DoubleSide}),'Ear shells')
}


