function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
// The sleeve has a clipped crown and a continuously turning centre line.
// t runs from shoulder 0 through elbow 1 to wrist 2. Samples are concentrated
// at the bend so the radius can change without a knee in the silhouette.
const sleeveProfile=[
 [-.195,1,1],[-.183,17,25],[-.157,26,40],[-.111,32,49],[-.051,36,54],
 [0,38,56],[.081,39,58],[.17,39,58],[.29,38.7,56],[.41,38,54],
 [.53,37.5,52.8],[.62,38.2,52],[.685,39.2,51.7],[.738,40,51.3],
 [.783,41,50.8],[.825,41.4,50.3],[.864,42.1,49.9],[.901,42.4,49.6],
 [.935,42.7,49.3],[.969,43,49.2],[1,43.5,49.2],[1.031,43.8,49.3],
 [1.065,44,49.3],[1.103,44,49],[1.144,43.6,48.3],[1.19,43,47.7],
 [1.241,42,46.7],[1.295,41.3,46],[1.363,40,44.7],[1.45,39,43.5],
 [1.57,37.5,41.9],[1.71,36.1,40.2],[1.84,35.2,39.1],[1.925,35,38.8],
 [1.968,35,38.9],[1.988,35.5,39.2],[1.997,35,38.9],[2,33,36.9],[2,27,30],[2,.2,.2]]
// 2d. Preserve the tailored crown. The cloth is under light tension all the
// way from the bicep to the cuff. No ring at the elbow, no extra piping.
for(const row of sleeveProfile){
 const t=row[0]
 if(t<=.081){
  row[1]*=.950;row[2]*=.839
 }else if(t<2){
  const k=(t-.081)/1.919
  row[1]=37.05-7.63*k+.68*Math.sin(Math.PI*k)
  row[2]=48.66-15.62*k+.68*Math.sin(Math.PI*k)
 }else{
  row[1]*=.888;row[2]*=.884
 }
}
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
// Slightly leaner knee and calf, blending into the unchanged loafer opening.
for(const q of legProfile){
 const t=q[0],k=smooth(.6,1,t)*smooth(1.99,1.72,t)
 q[1]*=1-.083*k;q[2]*=1-.068*k
}
function limb(parent,lod,side,arm,id,job){
 let near=!lod,middle=lod===1,N=arm?[24,12,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D.slice():(arm?(middle?[0,3,5,8,11,14,17,20,23,26,29,31,34,37,39]:[1,6,10,15,20,25,30,37]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 
 const trouser=!arm&&!job.skirt
 const short=id==='cinema'?.71:id==='cleaner'?.74:id==='cook'?1.68:2
 if(trouser){
   rows=[[-.135,68,94],[-.05,70,108],[0,74,108],[.14,75,114],[.21,75,113],[.30,74,110],[.35,72,108],[.39,71,106],[.435,70,105],[.49,69,100],[.56,67,96],[.62,66,93],[.71,63,87],[.88,59,79],[.96,58,74],[1,58,72],[1.09,57,72],[1.24,57,72],[1.34,56,73],[1.55,55,70],[1.76,54,66],[1.89,54,68],[1.95,55,67],[2,55,68],[2.035,55,68],[2.043,52,65],[2.01,51,64]]
   const heavy=['tech','park','cook','cleaner'].includes(id)
   if(lod)rows=sample(rows,lod===2?4:2)
   for(const a of rows){
     const t=a[0],k=smooth(0,.85,t)
     a[1]*=1+(heavy?.057:id==='brand'?.09:id==='office'?-.058:0)*k
     a[2]*=1+(heavy?.024:-.043)*k
   }
   N=[32,16,8][lod]
 }
 if(arm && short<2){
   rows=rows.filter(a=>a[0]<short-.046||a[0]>short+.04)
   rows.push([short-.02,37,45],[short,36.5,44.7],[short+.002,32,38])
   if(id==='cleaner')rows.push([.865,32,39],[.869,32,39.5])
   rows.sort((a,b)=>a[0]-b[0])
   rows=rows.map(([t,r,h])=>t<short+.003?[t,r,h]:[t,r*(.86-.092*smooth(short,2,t)),h*(.857-.086*smooth(short,2,t))])
 }
 if(arm&&id==='park'){
  for(let t of [.62,1.65]){
    let r=37-3.9*t,h=49-8*t
    rows.push([t-.049,r,h],[t-.047,r+.5,h+.5],[t+.047,r+.5,h+.5],[t+.049,r,h])
  }
  rows.sort((a,b)=>a[0]-b[0])
 }
 const cloth=col(job.sleeve||job.coat)
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   // Long, low contrast thread shading follows the grain rather than the joint.
   let val=.856+.059*cos(3*a+.12*t)+.018*sin(4*a-.38*t)
   val*=1-.075*smooth(1.87,2,t)
   c=cloth.clone().multiplyScalar(t===2&&r<28?.36:val)
   if(t>short)c=col(id==='cleaner'&&t>.867?0xf9f8f0:STAFF_FACES[id].skin).multiplyScalar(.93+.07*cos(a))
   if(id==='park'&&(abs(t-.62)<=.048||abs(t-1.65)<=.048))c=col(0xd1d1ce)
  }else if(trouser){
   const k=smooth(.2,.66,t)
   c=col(job.pants).multiplyScalar(.94+.075*cos(6*a+.4*t)*k+.055*cos(a*9)-.08*bell(t-.02,.24)-.09*bell(sin(a),.135)*smooth(.34,.20,t)+.055*bell(sin(a),.096)*smooth(.35,.9,t)-.12*smooth(1.94,2.04,t))
  }else{
   c=col(STAFF_FACES[id].skin).lerp(col(STAFF_FACES[id].skin).multiplyScalar(1.08),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(near&&!trouser)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position,albedo=mesh.geometry.attributes.color
 att.setUsage(T.DynamicDrawUsage)

 let cuff
 if(arm&&lod<2&&short===2){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,mat(id==="park"||id==="tech"||id==="office"||id==="brand"?job.coat:0xfdf5e4),0,1,0,27,27,11,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;i<3;i++){
    let b=sphere(cuff,shadowCloth,side*(28.0+i*.14),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
   batchRigid(cuff)
  }
 }
 return function(a,b,c,upper){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   // Integrate a smoothly eased rotation. The joins have zero curvature,
   // the inside radius stays open, and the end tangents stay on the arm bones.
   const la=a.distanceTo(b),lb=b.distanceTo(c),turn=Q().setFromUnitVectors(u,v)
   const angle=arm?Math.acos(Math.max(-1,Math.min(1,u.dot(v)))):0
   const reach=arm?Math.min(la,lb)*(.59+.17*smooth(.65,2.32,angle)):0
   const phase=x=>x<.2?x*x/.32:x>.8?1-(1-x)*(1-x)/.32:(x-.10)/.8
   let curve
   if(arm){
    const n=40,base=b.clone().addScaledVector(u,reach),steps=[V(0,0,0)]
    let integral=V(0,0,0),delta=Q()
    for(let k=0;k<n;k++){
     delta.identity().slerp(turn,phase((k+.5)/n))
     integral.add(u.clone().applyQuaternion(delta));steps.push(integral.clone())
    }
    const scale=reach*u.clone().add(v).length()/integral.length()
    curve=(t,p,axis,lateral)=>{
     const x=sat(.5+(t-1)*(t>1?lb:la)/(2*reach))
     if(x>0&&x<1){
      const r=n*x,k=Math.min(n-1,Math.floor(r))
      p.copy(base).addScaledVector(steps[k],-scale*(1-r+k)).addScaledVector(steps[k+1],-scale*(r-k))
     }
     delta.identity().slerp(turn,phase(x))
     axis.copy(u).applyQuaternion(delta);lateral.copy(xu).applyQuaternion(delta)
    }
   }
   const continuous=[]
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     curve(t,center,ax,right)
     // Sink the crown into the inclined armhole and let the cloth fall from it.
     const ease=1-smooth(.01,.57,t)
     if(t<=0){
      const rise=[87,85,82,77,65,43][sleeveProfile.findIndex(r=>r[0]===t)]
      const breadth=[119,140,157,171,176,178][sleeveProfile.findIndex(r=>r[0]===t)]
      center.copy(a).addScaledVector(Y,rise).addScaledVector(X,side*(breadth-r-145))
     }
     if(t>0&&t<.5){center.x-=side*3.5*ease;center.y+=43*(1-smooth(0,.32,t))}
     ax.lerp(Y,ease*.80).normalize()
     right.lerp(X,ease*.84).normalize();out.copy(right).cross(ax).normalize()
     right.copy(ax).cross(out).normalize()
     continuous.push([right.clone(),out.clone(),ax.clone()])
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dx=r*sa,dz=h*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(trouser){
      const pleat=5.7*bell(sa,.11)*smooth(.1,.59,t)+1.8*sin(6*an+.25*t)+1.6*sin(7*an+2*t)+3.4*cos(3*an+5*t)*bell(t-1.86,.18)+1.55*sin(7*an+4*t)*bell(t-1.06,.16)
      q.addScaledVector(out,ca*pleat)
      q.x+=side*(2.6*bell(t-.24,.43)+1.4*cos(an*4+.29*t))
      if(t>.80)q.z-=3.1*bell(t-1.06,.052)*max(0,-ca)
      if(t>1.74)q.y+=smooth(1.74,2.04,t)*(-23+16*max(0,ca))+3*(cos(an*3+.66)-.7*cos(an*5))*smooth(1.74,2,t)
      if(t<.7&&upper){
       // Matched half-waists, articulated on a common centre seam. Only release
       // the two inner edges beyond the saddle, blending to the drape on each leg.
       const y=6-405*t,sideSin=side*sa,inside=max(0,-sideSin)
       const w=137+9*smooth(-.10,.15,t)-8*smooth(.18,.45,t)
       const f=106+11*smooth(-.08,.28,t)
       const b=-93-10*smooth(-.08,.28,t)
       const h=smooth(.145,.57,t),open=smooth(.29,.565,t)
       const finish=smooth(.185,.645,t)
       const medial=sideSin>=0?sideSin:0
       const x=side*w*mix(medial,.5+.5*sideSin,h)
       const zz=mix(b,f,(1+Math.sign(ca)*pow(abs(ca),.82))/2)*(1-.28*inside*open)-2.65*bell(x,8)*ca
       const loc=V(x,y+inside*inside*22*open,zz).applyQuaternion(upper.quaternion).add(upper.position)
       if(sideSin<-.0001&&t<.23)loc.x-=side*1.2*inside
       q.lerp(loc,1-finish)
      }
     }
     if(!arm&&!trouser&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.67).add(V(39*sa,6,41*ca)),blend)
     }
     if(arm&&t<.28){
      // Shallow set-in armhole: the upper seam rolls gently in profile.
      const cap=1-smooth(-.165,.26,t)
      q.z+=13*cap
      q.y-=(side*dx*.08+ca*ca*8)*cap
     }

     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }

   att.needsUpdate=true;mesh.geometry.computeVertexNormals()
   if(arm){
    const normals=mesh.geometry.attributes.normal
    const smoothNormal=V(0,0,0),base=V(0,0,0)
    for(let i=0;i<rows.length;i++){
     const [t,r,h]=rows[i],alpha=smooth(.14,.53,t)*(1-smooth(1.92,2,t))
     if(!alpha)continue
     const [X,Z,Y]=continuous[i]
     for(let j=0;j<N;j++){
      const an=tau*j/N,sn=sin(an),cs=cos(an)
      smoothNormal.copy(X).multiplyScalar(sn/r).addScaledVector(Z,cs/h).normalize().addScaledVector(Y,-(.016+.016*cs*cs)).normalize()
      const id=i*N+j
      base.fromBufferAttribute(normals,id).lerp(smoothNormal,alpha).normalize()
      normals.setXYZ(id,base.x,base.y,base.z)
     }
    }
    normals.needsUpdate=true
   }
   return att
 }
}
function makeSkirt(lod){
 let g=group(null,'skirt')
 const rows=[[819,136,109,-94],[876,144,112,-99],[918,149,114,-104],[940,151,115,-106],[962,154,116,-108],[990,157,119,-110],[1048,164,124,-114],[1104,170,129,-118],[1164,176,134,-121],[1200,179,136,-123],[1215,180,138,-124],[1219,180,137,-123],[1220,177,134,-120],[1214,176,133,-119],[1200,175,132,-118]]
 let sectionRows=lod===0?rows:lod===1?[0,2,4,7,10,12].map(i=>rows[i]):[rows[0],rows[4],rows[7],rows[11]]
 let mesh=loft(g,mat(0xffffff,.93,0,{side:T.DoubleSide}),sectionRows,[68,22,8][lod],(q,a,i,y,x,z)=>{
  let k=smooth(862,1220,y),e=cos(a),s=sin(a)
  let t=a+.024*sin(4*a+.7)*k+.016*cos(2*a+3*k),u=abs(sin(t)),sc=Math.sign(s)
  // The front panel stays pressed, with soft vertical flutes breaking at the sides.
  let drape=3.6*sin(7*t+.8)+2.8*cos(10*t-.2)+1.7*cos(13*t+2.4)
  let fold=5.5*bell(u-.78+.016*sc,.09)-6.2*bell(u-.62+.035*sc,.062)+2.8*bell(u-.51+.024*sc,.092)
  let f=3*Math.tanh((drape*(.54+.44*u)+fold)*(.032+.098*k))
  q[0]+=f*s*e*e;q[1]+=k*(s**4*2.2+cos(7*t)*.72+.21*f);q[2]+=f*e
  if(lod===2&&y<=962){q[0]*=.90;q[2]*=.90}
  q[5]=col(0x414145).multiplyScalar((.88+.054*e+.049*f-.22*bell(y-940,54))*(i>=sectionRows.length-2&&lod===0?.65:1))
 },0,834)
 if(!lod)darkOutline(mesh,1.9,0x252228)
 let pos=mesh.geometry.attributes.position,raw=pos.array.slice()
 g.userData.fit=(knees,walk,pitch,shell,hip)=>{
   const cc=cos(g.rotation.y),ss=sin(g.rotation.y)
   // Project the two moving leg surfaces into the skirt frame. One shared front
   // and one shared back panel distribute tension, with no separate knee bumps.
   let fore=0,aft=0
   for(const vertices of shell)for(let j=0;j<vertices.count;j++){
    let y=vertices.getY(j)-hip.y
    if(y< -416||y> -162)continue
    let x=vertices.getX(j)-hip.x,z=vertices.getZ(j)-hip.z
    let dx=x*cc-z*ss,dz=z*cc+x*ss
    const e=smooth(124,385,-y),w=mix(153,180,e)
    const depth=sqrt(max(.1,1-(dx/w)**2))
    let gap=abs(dz)+[8,12,21][lod]-depth*(dz>0?mix(116,137,e):mix(107,124,e))
    gap*=smooth(416,382,-y)
    gap/=max(.24,smooth(110,358,-y)*smooth(0,.58,depth))
    if(dz>0)fore=max(fore,gap);else aft=max(aft,gap)
   }
   g.userData.ease=[fore,aft]
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(y>-38||abs(z)<.1)continue
    const tuck=sin(pitch)*max(0,-y)*smooth(0,70,z)*(1-smooth(145,253,-y))
    const e=smooth(110,358,-y),scale=(z>0?137:124)
    const sweep=(z>0?fore:-aft)*e*smooth(0,.59,abs(z)/scale)
    pos.setZ(i,z-tuck+sweep)
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
 }
 mesh.frustumCulled=false
 g.userData.move=(advance,bounce,turn)=>{
  let k=abs(advance)
  for(let i=0;i<pos.count;i++){
   let x=raw[i*3],y=raw[i*3+1],z=raw[i*3+2],a=smooth(0,385,-y),side=x/180,ending=smooth(125,385,-y)
   const w=advance*side*ending
   pos.setXYZ(i,x+turn*a*1.7,y+ending*(w*1.25+1.2*bounce),z+w*2.2+turn*a*3.8)
  }
  pos.needsUpdate=true
  if(!advance&&!bounce&&!g.userData.wasMoving)return
  if(!advance&&!bounce)mesh.geometry.computeVertexNormals()
  g.userData.wasMoving=!!(advance||bounce)
 }
 return g
}
