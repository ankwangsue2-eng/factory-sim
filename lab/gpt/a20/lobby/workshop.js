// One immutable mesh per finish. Model dimensions are metres. Local +Z is forward.
function westWorkshop(name,wallTag=0){
 const batch=()=>({p:[],col:[],idx:[],uv:[],wall:[]}),surface=batch(),small=batch(),bulbs=batch(),ao=batch(),cache=new Map()
 const {cos,sin,PI}=Math,turn=2*PI
 const count=()=>extra+(surface.idx.length+small.idx.length+bulbs.idx.length+ao.idx.length)/3
 let extra=0
 const sample=c=>{
   if(!cache.has(c)){
    const a=new T.Color(c),b=a.clone().convertSRGBToLinear()
    cache.set(c,a.lerp(b,.92).multiplyScalar(1.13).toArray())
   }
   return cache.get(c)
 }
 const mount=(g,m,part,cast=true,rcv=cast)=>{
  if(wallTag||g.attributes.fvw){
   if(!g.attributes.fvw)g.setAttribute('fvw',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(wallTag),1))
   FLOORVIEW.walls(wallBuilding,{mats:[m]})
  }
  g.computeBoundingSphere()
  if(!Number.isFinite(g.boundingSphere.radius))throw Error('B5-04 bounds '+name)
  const o=new T.Mesh(g,m);o.name='B5-04.'+name+'.'+part
  o.castShadow=cast;o.receiveShadow=rcv
  if(wallTag&&cast)o.customDepthMaterial=wallState.depth
  S.add(o);return o
 }
 function frame(x0=0,y0=0,z0=0,angle=0,scale=1,nod=0,roll=0,mat){
  const xf=new T.Matrix4().makeRotationFromEuler(new T.Euler(nod,angle,roll,'YXZ')).scale(new T.Vector3(scale,scale,scale))
  xf.setPosition(x0,y0,z0);if(mat)xf.premultiply(mat)
  const e=xf.elements, map=([x,y,z])=>[x*e[0]+y*e[4]+z*e[8]+e[12],x*e[1]+y*e[5]+z*e[9]+e[13],x*e[2]+y*e[6]+z*e[10]+e[14]]
  const local=(x,y,z,a=0,k=1,b=0,r=0)=>frame(x,y,z,a,k,b,r,xf)
  const append=(dest,verts,faces,col)=>{
   // Do not resubmit millwork, buckles and small trims to the shadow map.
   if(dest===surface){
    const a=verts[0]
    if(wallTag||verts.every(p=>Math.abs(p[1]-a[1])<.11&&Math.abs(p[0]-a[0])<.157&&Math.abs(p[2]-a[2])<.157))dest=small
   }
   let start=dest.p.length/3,color=sample(col)
   for(const v of verts){dest.p.push(...map(v));dest.col.push(...color);dest.wall.push(wallTag)}
   for(const i of faces)dest.idx.push(start+i)
  }
  const tri=(a,b,c,k)=>append(surface,[a,b,c],[0,1,2],k)
  const quad=(a,b,c,d,k)=>append(surface,[a,b,c,d],[0,1,2,0,2,3],k)
  function cube(dest,x,y,z,w,h,d,k,yaw=0){
   const ca=cos(yaw),sa=sin(yaw)
   const v=[]
   for(const j of [-1,1])for(const [i,l] of [[-1,1],[1,1],[1,-1],[-1,-1]])
    v.push([x+(i*w*ca+l*d*sa)/2,y+j*h/2,z+(l*d*ca-i*w*sa)/2])
   // Drop permanently buried faces. The thin insets have a single exposed face.
   const faces=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]]
   const reveal=wallTag===38?1:wallTag===39?0:-1
   let exposed=[0,1,2,3,4,5]
   if(reveal>=0){
    const axis=reveal?w:d
    exposed=axis<.011?[reveal]:exposed.filter(a=>a!==reveal+2)
   }else if(x>268&&x<268.65&&z< -33&&z> -38.11&&yaw===0){
    exposed=w<.012?[1]:[0,1,2,4,5]
   }else if(h<=.003)exposed=[4]
   else if(Math.min(w,d)<=.005&&h>.02)exposed=w<d?[1,3]:[0,2]
   for(const i of exposed)append(dest,faces[i].map(j=>v[j]),[0,1,2,0,2,3],k)
  }
  function strip(rings,k,caps=true,dest=surface){
   let idx=[],n=rings[0].length,h=(rings.length-1)*n
   for(let j=0;j<h;j+=n)for(let i=0;i<n;i++){
    let a=j+i,b=j+(i+1)%n
    idx.push(a,b,b+n,a,b+n,a+n)
   }
   if(caps)for(let i=1;i<n-1;i++)idx.push(0,i+1,i,h,h+i,h+i+1)
   append(dest,rings.flat(),idx,k)
  }
  // Smooth contour sections, from bottom to top. The last item controls the roundness.
  function loft(rows,k,n=8,caps=true){
   strip(rows.map(([y,rx,rz,z=0,x=0,r=1])=>Array.from({length:n},(_,i)=>{
    let a=turn*(i+.5)/n,s=sin(a),c=cos(a)
    return [x+rx*Math.sign(s)*Math.pow(Math.abs(s),r),y,z+rz*Math.sign(c)*Math.pow(Math.abs(c),r)]
   })),k,caps)
  }
  function oval(x,y,z,w,h,d,k,n=8,m=5,yaw=0){
   let v=[[x,y-h,z]],f=[],ca=cos(yaw),sa=sin(yaw)
   for(let j=1;j<m;j++){
    let a=PI*j/m
    for(let i=0;i<n;i++){
     let dx=w*sin(a)*sin(turn*i/n),dz=d*sin(a)*cos(turn*i/n)
     v.push([x+ca*dx+sa*dz,y-h*cos(a),z+ca*dz-sa*dx])
     let p=1+i+n*(j-1),q=1+(i+1)%n+n*(j-1)
     if(j===1)f.push(0,q,p)
     else f.push(p-n,q-n,q,p-n,q,p)
     if(j===m-1)f.push(p,q,1+(m-1)*n)
    }
   }
   v.push([x,y+h,z]);append(surface,v,f,k)
  }
  function rod(a,b,r,k,n=6,R=r,caps=false){
   const A=new T.Vector3(...a),B=new T.Vector3(...b)
   const axis=B.clone().sub(A).normalize()
   const u=new T.Vector3(0,0,1)
   if(Math.abs(axis.z)>.96)u.set(1,0,0)
   const v=axis.clone().cross(u).normalize()
   u.copy(v).cross(axis)
   strip([A,B].map((p,j)=>Array.from({length:n},(_,i)=>p.clone()
    .addScaledVector(u,cos(turn*i/n)*(j?R:r)).addScaledVector(v,sin(turn*i/n)*(j?R:r)).toArray())),k,caps,Math.max(r,R)<.024?small:surface)
  }
  function blob(x,z,rx,rz,strength=.45,a=0,y=.019){
   const ca=cos(a),sa=sin(a),q=ao.p.length/3
   for(const [u,v] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
    ao.p.push(...map([x+ca*rx*u+sa*rz*v,y,z+ca*rz*v-sa*rx*u]))
    ao.uv.push(u,v);ao.col.push(strength,strength,strength)
   }
   ao.idx.push(q,q+1,q+2,q,q+2,q+3)
  }
  function image(canvas,pos,w,h,yaw){
   const map=new T.CanvasTexture(canvas)
   map.encoding=T.sRGBEncoding;map.anisotropy=4
   const g=new T.PlaneGeometry(w,h);g.rotateY(yaw);g.translate(...pos);g.applyMatrix4(xf)
   extra+=2
   return mount(g,new T.MeshBasicMaterial({map}), 'veneer',false)
  }
  return {box:(...p)=>cube(surface,...p),glow:(...p)=>cube(bulbs,...p),rod,tri,quad,loft,strip,oval,blob,image,map,local,count}
 }
 const api=frame()
 // Reuse the same local trim on every walking frame, without another draw.
 api.pattern=()=>{
  const off=surface.p.length/3
  return {p:new Float32Array(surface.p.concat(small.p)),col:new Float32Array(surface.col.concat(small.col)),
   idx:new Uint16Array(surface.idx.concat(small.idx.map(i=>i+off)))}
 }
 api.cladding=(v,fn)=>{const old=wallTag;wallTag=v;try{fn(api)}finally{wallTag=old}}
 api.shadowCost=()=>surface.idx.length/3
 api.build=()=>{
  const contact=westContact([surface,small])
  for(const a of [surface,small,bulbs,ao]){
   if(!a.idx.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(a.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(a.col,3))
   g.setIndex(a.idx)
   if(a===ao){
    g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,
     vertexShader:'varying vec3 v;void main(){v=vec3(uv,color.r);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 v; void main(){float r=dot(v.xy,v.xy);gl_FragColor=vec4(.10,.09,.14,v.z*max(0.,exp(-4.5*r)-.014));}'})
    mount(g,m,'contact',false)
   }else{
    g.computeVertexNormals()
    let m=a===bulbs?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x080706})
    m.shadowSide=T.DoubleSide
    if(a.wall.some(x=>x))g.setAttribute('fvw',new T.Float32BufferAttribute(a.wall,1))
    if(a!==bulbs){
     contact.shade(g)
     // Soft bounce from the warm floor. Thin edges catch more light than front faces.
     m.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>',
       'float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);'+
       'outgoingLight+=edge*(diffuseColor.rgb*vec3(.092,.083,.069)+vec3(.016,.013,.011));\n#include <output_fragment>')
     }
     m.customProgramCacheKey=()=>'west-brushed-1'
    }
    mount(g,m,a===bulbs?'lit':a===small?'trim':'solid',a===surface,a!==bulbs)
   }
   for(const key of Object.keys(a))a[key].length=0
  }
  return contact.tex
 }
 return api
}
