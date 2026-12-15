// Head space: y=296 minus the drawing ordinate. Nose projects towards +Z.
function portraitHead(s,lod=0){
 const p=group(null,'head '+s.code),hi=lod===0,mid=lod===1,L=(a,b,c)=>[a,b,c][lod]
 const m=s.male, z0=8, y0=296, cap=!!s.cap,age=s.ageFactor
 const rows=[[126,1,6,4],[132,29,53,-45],[143,47,73,-63],[154,58,83,-71],[173,66,94,-80],[190,71,98,-84],[203,73,99,-83],[211,73,98,-83],[217,73,96,-82],[224,73,94,-80],[228,73,93,-78],[232,73,93,-78],[237,72.6,93,-76],[242,72.2,94,-74],[251,71,95,-71],[258,69,95,-65],[263,68,95,-62],[268,66,94,-59],[272,64.7,93,-55],[276,63.4,93,-50],[281,62,93,-47],[287,60,93,-42],[293,57.5,92,-35],[297,55,91,-32],[301,52.8,90,-28],[307,49,88,-21],[314,42,85,-12],[322,32,84,10],[330,22,83,29],[337,12,80,52],[340,5,76,62],[340.6,.1,71,70]].map(([y,r,f,b])=>{
  let jaw=smooth(245,315,y),chin=smooth(295,339,y),angle=smooth(277,314,y)*smooth(333,308,y)
  let w=r*mix(s.width,s.jaw,jaw)
  if(s.shape===2)w+=2.2*angle
  if(s.shape===0)w+=4.22*bell(y-290,26)+3.1*bell(y-323,12)
  if(s.shape===1)w-=.65*angle
  if(s.shape===3)w+=1.32*bell(y-308,18)
  if(y<=335)w+=age*1.75*bell(y-302,18)
  return [y,w,f+(m?2.1:.39)*chin+age*jaw,b-(m?6:0)*jaw]
 })
 function surf(x,y){
   let [,r,f,b]=section(rows,y),t=sqrt(max(0,1-(x/r)**2)),ax=abs(x)
   const noseX=x/s.noseWidth,lipY=y-s.lipY,lips=[.75,.98,1.18][s.full]
   return b+(f-b)*.5*(1+pow(t,m?.84:.77))+
    ((4.9-1.9*age)*bell(ax-39,19)*bell(y-258,20)-4.55*bell(ax-s.spacing,17)*bell(y-s.eyeY,10)+
    (13*bell(noseX,m?10:9)*bell(y-254,25)+9*bell(noseX,10.5)*bell(y-268,8.5))*s.ridge+
    4.1*bell(abs(noseX)-10,6)*bell(y-273,5)+
    lips*(3*bell(x,20)*bell(lipY+2,3.8)+2.9*bell(x,18)*bell(lipY-5,4))-
    2.4*bell(x,21)*bell(lipY-15,5)+(m?2.14:1.14)*bell(ax-s.spacing,27)*bell(y-211,11))*smooth(.1,.66,t)
 }
 // Ease the mandible where cheek turns into the lower jaw.
 for(let k=0;k<2;k++){
  let ww=rows.map(a=>a[1])
  for(let j=15;j<rows.length-1;j++){
   const step=(rows[j][0]-rows[j-1][0])/(rows[j+1][0]-rows[j-1][0])
   rows[j][1]=mix(ww[j],mix(ww[j-1],ww[j+1],step),.66)
  }
 }
 const albedo=faceInk(s,lod)
 let fm=mat(0xffffff,1,0,{map:albedo,emissiveMap:albedo,emissive:0xffffff,emissiveIntensity:.335})
 fm.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=0.68;')}
 const subset=hi?rows:mid?sample(rows,2):[0,4,7,11,14,17,21,25,28,31].map(i=>rows[i])
 const face=loft(p,fm,subset,L(64,28,12),(q,a,i,y,x)=>{
   q[1]-=(s.height-1)*max(0,y-225)
   if(cos(a)>0)q[2]=surf(x,y)+z0
   if(cap&&y<218){let k=1-.27*smooth(187,136,y)-.085*smooth(218,189,y);q[2]*=k;q[0]*=k}
   q[3]=(96+(cos(a)>0?x:Math.sign(x)*91))/192
   q[4]=1-(y-114)/240
 },0,y0,z0)
 face.name='Complexion';face.receiveShadow=false
 if(hi){
  const edge=darkOutline(face,1.08,0x744938).material
  edge.vertexShader=edge.vertexShader.replace('*w;', '*w*(1.-smoothstep(55.,69.,abs(position.x))*smoothstep(4.,24.,position.y));')
 }
 const other=group(null,'Hair, ear and frame parts')
 fitHair(other,s,lod)
 fitEars(other,s,lod)
 if(s.glasses)fitFrames(other,s,lod,surf)
 // Geometry is fixed to one skull and moves as a single rigid part.
 let list=[];other.traverse(o=>{if(o.isMesh)list.push(o)})
 let joined=collect(other,list,false)
 const trims=add(p,joined,mat(0xffffff,.64,0,{side:T.DoubleSide,vertexColors:true}),'Hair · ears · eyewear')
 trims.receiveShadow=false
 for(let o of list){o.geometry.dispose();o.material.dispose()}
 p.userData.portrait=s.code;p.userData.faceTraits=s
 return p
}
function staffHead(id,lod,img,override){
 const s=override||STAFF_FACES[id]
 if(!s)throw Error('Unknown role '+id)
 return portraitHead(s,lod)
}

