// R19 • 식품관. The packed record is emitted at the same site as the shelf, in metres.
// No fixture lookup by nearest colour or bounding-box surgery. Actual goods stay opaque.
(function(G){
'use strict'
const WHITE='#ffffff',IVORY='#f4ecdb',GOLD='#c9a464',CHAR='#302b29',PI=Math.PI
function installMarket19({scene,T,stat,quality}){
 const t0=performance.now(),records=stat.retail19
 if(!records?.length)throw Error('B1 진열장 좌표표 누락')
 const kit=G.PRODKIT.create(T,{seed:1912}),TB=()=>G.P80_TABLES
 const root=new T.Group();root.name='R19 • B1 진열과 보관';scene.add(root)
 const qa=quality.retail19={fixtures:records.length,art:{},wine:{units:0,islands:0,standing:0,lying:0,collisions:0,minimumClearance:1},rack:{runs:0,bays:0,pallets:0,cartons:0},shelfUnits:0,produce:0,pastry:0,meal:0}
 const streams=new Map(),blocks=[],custom={},linear=new Map(),tint=new T.Color()
 const {sin,cos,abs,min,max,round,floor,ceil,sqrt,atan2}=Math
 let seed=9019731
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)],pick2=(a,last)=>{const n=floor(rand()*a.length);return a[n]===last?a[(n+1)%a.length]:a[n]}
 const A=1,M=2,O=4,V=8,F=O|V,NEAR=A|M,ALL=A|M|F
 // Each stream stores a single geometry and material. Only the slabs intersecting
 // the view and matching the current LOD are copied to the renderer. No per-item nodes.
 function block(r,u=r.L/2,v=r.D/2,w=r.L,d=r.D,lo=0,hi=3.65){
  const {x,z,ax,az}=r,cx=x+ax*u-az*v,cz=z+az*u+ax*v
  const rx=(abs(ax*w)+abs(az*d))/2+.08,rz=(abs(az*w)+abs(ax*d))/2+.08
  const b={r,x,z,ax,az,cx,cz,yaw:atan2(-az,ax),lists:{},box:new T.Box3(new T.Vector3(cx-rx,lo,cz-rz),new T.Vector3(cx+rx,hi,cz+rz))}
  blocks.push(b);return b
 }
 function add(b,name,u,v,y,w,h,d,col=WHITE,mask=ALL,yaw=0,pitch=0,slot=0,gain=1){
  if(!(w>0&&h>0&&d>0&&Number.isFinite(y+v+u+yaw+pitch)))throw Error('B1 모형 치수 '+[name,u,v,y,w,h,d])
  const key=name+'#'+mask
  let rec=b.lists[key]
  if(!rec){
   let s=streams.get(name)
   if(!s)streams.set(name,s={name,lists:[],n:0})
   rec=b.lists[key]={s,b,mask,m:[],c:[],k:[]}
   s.lists.push(rec)
  }
  let c=linear.get(col)
  if(!c){tint.set(col);if(T.ColorManagement?.legacyMode!==false)tint.convertSRGBToLinear()
   linear.set(col,c=[tint.r,tint.g,tint.b])}
  const a=b.yaw+yaw,ca=cos(a),sa=sin(a),cp=cos(pitch),sp=sin(pitch)
  rec.m.push(ca*w,0,-sa*w,0,sa*sp*h,cp*h,ca*sp*h,0,sa*cp*d,-sp*d,ca*cp*d,0,b.x+b.ax*u-b.az*v,y,b.z+b.az*u+b.ax*v,1)
  rec.c.push(c[0]*gain,c[1]*gain,c[2]*gain);rec.k.push(slot);rec.s.n++
 }
 function box(b,u,v,y,w,h,d,c,m=ALL,a=0,p=0,gain=1){add(b,'box',u,v,y,w,h,d,c,m,a,p,0,gain)}
 function ball(b,u,v,y,w,h,d,c,m=A,a=0,p=0,gain=1){add(b,'round',u,v,y,w,h,d,c,m,a,p,0,gain)}
 function disc(b,u,v,y,w,h,d,c,m=A,a=0,p=0,gain=1){add(b,'disc',u,v,y,w,h,d,c,m,a,p,0,gain)}
 function panel(b,type,u,v,y,w,h,slot,m=A,yaw=0){add(b,type,u,v,y,w,h,1,WHITE,m,yaw,0,slot)}
 function art(b,key,u,v,y,w,h){
  const x=b.x+b.ax*u-b.az*v,z=b.z+b.az*u+b.ax*v
  const fig=G.R19Art.plane(root,key,x,y,z,w,h,b.yaw)
  if(b.headerB197)fig.userData.wallSign197=true
  qa.art[key]=(qa.art[key]||0)+1
 }
 // R19.7 · Every resolution derives from the same individual objects. Units are metres.
 const uniform197={value:new T.Vector2(0,0)},composed=new Map(),parts197=[]
 function mask197(m,k){
  if(composed.has(m))return
  composed.set(m,k)
  const old=m.onBeforeCompile,baseKey=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,...params){
   old.call(m,shader,...params)
   shader.uniforms.blend197=uniform197
   if(k===0){
    shader.vertexShader='attribute float ratio197; varying float mix197;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmix197=ratio197;')
    shader.fragmentShader='varying float mix197;\n'+shader.fragmentShader
   }
   const cmp=k===0?'d<max(mix197,blend197.x)':'d>=blend197.y'
   shader.fragmentShader='uniform vec2 blend197;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));if('+cmp+')discard;\n')
  }
  m.customProgramCacheKey=()=>baseKey+'r197'+k
 }
 // One surface for all distant units, cut out at the spaces between products.
 function project197(){
  const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H
  const ct=cv.getContext('2d',{willReadFrequently:true})
  const size=new T.Vector3(),colour=new T.Color()
  const surfaces=[],P=[],N=[],UV=[],index=[]
  const units=[]
  const rgbCache=new Map()
  let visibleUnits=0
  const sourceGeometry=new Map()
  const offsets={stock:1,wine:17,bay:49,zone:181,price:185,retailPrice:201,carton:241}
  const textures=Object.fromEntries(Object.keys(offsets).map(name=>[name+'197',{value:kit.mat('matte',name).map}]))
  for(const b of blocks){
   const list=[]
   for(const r of Object.values(b.lists)){
    if(!(r.mask&A))continue
    const name=r.s.name,[g,material,atlas]=name.split('.')
    if(!sourceGeometry.has(name)){
     const geometry=custom[g]||kit.geo(g,0)
     if(!geometry.boundingBox)geometry.computeBoundingBox()
     const s=geometry.boundingBox.getSize(new T.Vector3()),o=geometry.boundingBox.getCenter(new T.Vector3())
     sourceGeometry.set(name,{s,o})
    }
    const {s,o}=sourceGeometry.get(name)
    for(let n=0;n<r.m.length/16;n++){
     const q=n*16,a=r.m,u=r.k[n]
     let X=a[q+12],Y=a[q+13],Z=a[q+14]
     // Three local axes expressed in fixture coordinates, including pitch for wine.
     let ca=a[q]*b.ax+a[q+2]*b.az,sa=a[q+2]*b.ax-a[q]*b.az
     let cx=(X-b.x)*b.ax+(Z-b.z)*b.az,cz=(Z-b.z)*b.ax-(X-b.x)*b.az
     const iy=a[q+4]*b.ax+a[q+6]*b.az,jy=a[q+6]*b.ax-a[q+4]*b.az,iz=a[q+8]*b.ax+a[q+10]*b.az,jz=a[q+10]*b.ax-a[q+8]*b.az
     const x=cx+o.x*ca+o.y*iy+o.z*iz, y=Y+o.y*a[q+5]+o.z*a[q+9], z=cz+o.x*sa+o.y*jy+o.z*jz
     const w=abs(s.x*ca)+abs(s.y*iy)+abs(s.z*iz),h=abs(s.y*a[q+5])+abs(s.z*a[q+9]),d=abs(s.x*sa)+abs(s.y*jy)+abs(s.z*jz)
     const top=max(w,h,d)
     if(top<.021&&g!=='wineCap')continue
     const round=/^(?:round|bowl|disc|silver|lean|seed)$/.test(g)
     let c=r.c.slice(n*3,n*3+3)
     if(atlas==='stock')c=tint.set(pantry[u][2]).convertSRGBToLinear().toArray()
     if(atlas==='wine')c=tint.set(u>=24?'#332a20':'#e7d8bf').convertSRGBToLinear().toArray()
     if(atlas==='retailPrice'||atlas==='price')c=[.74,.72,.65]
     if(atlas==='zone'||atlas==='bay')c=atlas==='zone'?[.062,.042,.031]:[.021,.091,.162]
     const key=(c[0]*255|0)*65536+(c[1]*255|0)*256+(c[2]*255|0)
     let fill=rgbCache.get(key)
     if(!fill)rgbCache.set(key,fill='#'+colour.fromArray(c).convertLinearToSRGB().getHexString())
     let cat=g==='wineGlass'?'bottle':g==='wineCap'?'cap':g==='wineLabel'?'sticker':round?'oval':'box'
     if(g==='marble'||g==='fat'||g==='fork')continue
     const meshM=a.slice(q,q+16)
     for(let j=0;j<3;j++){
      meshM[12+j]+=a[q+j]*o.x+a[q+j+4]*o.y+a[q+j+8]*o.z
      meshM[j]*=.5*max(s.x,.001);meshM[j+4]*=.5*max(s.y,.001);meshM[j+8]*=.5*max(s.z,.001)
     }
     if(g==='wineLabel'){
      meshM[12]+=.007*meshM[8];meshM[14]+=.007*meshM[10]
     }
     const primitive=g==='wineGlass'?3:/^(?:disc|lean|bowl|wineCap)$/.test(g)?2:round?1:0
     const kind=primitive*512+(offsets[atlas]?u+offsets[atlas]:0)
     list.push({x,y,z,w,h,d,c,fill,cat,meshM,round,b,kind})
    }
   }
   if(!list.length)continue
   units.push(...list);b.n197=list.length
   visibleUnits+=list.length
   if(b.headerB197)continue
   const bounds=new T.Box3()
   for(const q of list){
    bounds.expandByPoint(size.set(q.x-q.w*.5,q.y-q.h*.5,q.z-q.d*.5))
    bounds.expandByPoint(size.set(q.x+q.w*.5,q.y+q.h*.5,q.z+q.d*.5))
   }
   bounds.getSize(size)
   const lo=bounds.min,hi=bounds.max
   const origin=[lo.x,lo.y,lo.z],end=[hi.x,hi.y,hi.z],ranges=[size.x,size.y,size.z]
   const transform=(x,y,z)=>[b.x+b.ax*x-b.az*z,y,b.z+b.az*x+b.ax*z]
   // Each plane uses a real depth-sorted orthographic projection of its own stock.
   for(const [ji,ki,di,side] of [[0,2,1,1],[0,1,2,1],[0,1,2,-1],[2,1,0,1],[2,1,0,-1]]){
    if(ranges[ji]<.003||ranges[ki]<.003)continue
    const width=ranges[ji],height=ranges[ki],plane=side>0?end[di]:origin[di]
    const xyz=[...origin]
    xyz[di]=plane
    const start=P.length/3
    const dir=di===1?[0,1,0]:di===0?[b.ax*side,0,b.az*side]:[-b.az*side,0,b.ax*side]
    for(const [p,v]of [[0,0],[1,0],[1,1],[0,1]]){
     xyz[ji]=p?end[ji]:origin[ji];xyz[ki]=v?end[ki]:origin[ki]
     P.push(...transform(...xyz));N.push(...dir)
    }
    const forward=di===2?side>0:side<0
    if(forward)index.push(start,start+1,start+2,start,start+2,start+3)
    else index.push(start,start+2,start+1,start,start+3,start+2)
    surfaces.push({list,start,origin,ji,ki,di,side,width,height})
   }
  }
  let px=30
  while(px>2){
   let x=1,y=1,row=0
   for(const s of surfaces){s.w=max(2,ceil(s.width*px));s.h=max(2,ceil(s.height*px))}
   surfaces.sort((a,b)=>b.h-a.h)
   for(const s of surfaces){
    if(x+s.w+2>=W){y+=row+2;x=1;row=0}
    s.x=x;s.y=y;row=max(row,s.h);x+=s.w+2
   }
   if(y+row+2<H)break
   px-=1
  }
  const pos='xyz',scale='whd'
  for(const s of surfaces){
   const {x,y,w,h,ji,ki,di,side,width,height,origin,start}=s
   const X=pos[ji],Y=pos[ki],D=pos[di],dw=scale[ji],dh=scale[ki]
   const rx=w/width,ry=h/height
   s.list.sort((a,b)=>side*(a[D]-b[D]))
   for(let q of s.list){
    const u=x+(q[X]-origin[ji])*rx,v=y+h-(q[Y]-origin[ki])*ry
    const a=max(.55,q[dw]*rx),d=max(.55,q[dh]*ry)
    ct.fillStyle=q.fill
    if((q.round||q.cat==='cap'||q.cat==='bottle')&&a>1.6&&d>1.6&&(di===1||q.round)){
     ct.beginPath();ct.ellipse(u,v,a*.5,d*.5,0,0,PI*2);ct.fill()
    }else ct.fillRect(u-a*.5,v-d*.5,a,d)
   }
   const l=(x+.3)/W,r=(x+w-.3)/W,t=1-(y+.3)/H,v=1-(y+h-.3)/H
   const uv=[l,v,r,v,r,t,l,t]
   for(let j=0;j<8;j++)UV[start*2+j]=uv[j]
  }
  const farGeo=new T.BufferGeometry(),map=new T.CanvasTexture(cv)
  map.anisotropy=2;map.encoding=T.sRGBEncoding
  for(const [name,array,n]of [['position',P,3],['normal',N,3],['uv',UV,2]])farGeo.setAttribute(name,new T.Float32BufferAttribute(array,n))
  farGeo.setIndex(index)
  const farMat=new T.MeshLambertMaterial({map,alphaTest:.24})
  mask197(farMat,2)
  const far=new T.Mesh(farGeo,farMat)
  far.name='B1 · 실제 낱개 투영';root.add(far);far.visible=false
  parts197.push(farGeo,farMat,map)
  // Analytic instancing, orthographic camera. Each product gets its own true oriented
  // box, ellipsoid or cylinder; solve the visible surface and its depth per pixel.
  // Two proxy triangles per part, including cap, foil, shelf card and stock artwork.
  const middle=new T.ShaderMaterial({
   name:'B1 · 낱개 진열',extensions:{fragDepth:true},uniforms:{blend197:uniform197,...textures},
   vertexShader:`
   attribute vec2 param197;
   varying vec3 origin197,ray197,light197,col197;
   varying vec4 param;
   void main(){
    mat4 M=modelViewMatrix*instanceMatrix;
    vec3 x=M[0].xyz,y=M[1].xyz,z=M[2].xyz;
    vec2 size=abs(x.xy)+abs(y.xy)+abs(z.xy);
    vec3 screen=vec3(position.xy*size,0.);
    vec3 scale2=max(vec3(dot(x,x),dot(y,y),dot(z,z)),vec3(1e-10));
    origin197=vec3(dot(x,screen),dot(y,screen),dot(z,screen))/scale2;
    ray197=vec3(x.z,y.z,z.z)/scale2;
    vec3 key=normalize((viewMatrix*vec4(.28,.87,.44,0.)).xyz);
    light197=vec3(dot(x,key),dot(y,key),dot(z,key))*inversesqrt(scale2);
    param=vec4(param197,projectionMatrix[2][2]*.5,0.);
    col197=instanceColor;
    gl_Position=projectionMatrix*vec4(M[3].xyz+screen,1.);
   }`,
   fragmentShader:`
   uniform sampler2D stock197,wine197,bay197,zone197,price197,retailPrice197,carton197;
   vec2 atlas197(float v,vec2 cell,float cols,float rows){
    return (cell+vec2(mod(v,cols),rows-1.-floor(v/cols)))/vec2(cols,rows);
   }
   uniform vec2 blend197;
   varying vec3 origin197,ray197,light197,col197;
   varying vec4 param;
   void main(){
    float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(d>=max(blend197.x,param.y)||d<blend197.y)discard;
    vec3 o=origin197,v=ray197;
    float t=0.;
    vec3 n;
    float type=floor(param.x/512.);
    if(type<1.){
     vec3 inv=1./mix(-max(abs(v),vec3(1e-6)),max(abs(v),vec3(1e-6)),step(vec3(0.),v));
     vec3 center=-o*inv, extent=abs(inv);
     vec3 a=center-extent,b=center+extent;
     t=min(b.x,min(b.y,b.z));
     if(t<max(a.x,max(a.y,a.z)))discard;
     n=step(b,vec3(t))*sign(inv);
    }else{
     bool roundTip=type<2.;
     vec3 a=roundTip?o:vec3(o.x,0.,o.z),b=roundTip?v:vec3(v.x,0.,v.z);
     float A=max(dot(b,b),1e-9),B=dot(a,b),C=dot(a,a)-1.;
     float D=B*B-A*C;
     if(D<0.)discard;
     float root=sqrt(D);t=(-B+root)/A;n=normalize(a+t*b);
     if(!roundTip){
      float vy=v.y<0.?min(-1e-6,v.y):max(1e-6,v.y);
      float h=-o.y/vy,dy=abs(1./vy);
      if(t>h+dy){t=h+dy;n=vec3(0.,sign(vy),0.);}
      float back=max((-B-root)/A,h-dy);
      if(t<back)discard;
      if(type>2.5){
       // Taper from the real 188mm shoulder to the 250mm neck, plus a separate foil.
       float m=1.235,k=.39+m,at=k-m*o.y,slope=m*v.y;
       float aa=A-slope*slope,bb=B+at*slope,cc=C+1.-at*at;
       if(t*(aa*t+2.*bb)+cc>.0001){
        float delta=bb*bb-aa*cc;
        if(delta<0.)discard;
        t=abs(aa)<1e-6?-cc/(2.*bb):(-bb+sqrt(delta))/aa;
        if(t<back||t>min(h+dy,(-B+root)/A))discard;
        vec3 q=o+v*t;
        n=normalize(vec3(q.x,m*(k-m*q.y),q.z));
       }
      }
     }
    }
    vec3 color=col197;
    float id=mod(param.x,512.)-1.;
    if(id>-.5){
     vec3 p=o+v*t;
     vec2 uv=(abs(n.x)>.66?p.zy:abs(n.y)>.66?p.xz:p.xy)*.499+.5;
     if(id<16.)color=texture2D(stock197,atlas197(id,uv,4.,4.)).rgb;
     else if(id<48.)color=texture2D(wine197,atlas197(id-16.,uv,8.,4.)).rgb;
     else if(id<180.)color=texture2D(bay197,atlas197(id-48.,uv,12.,11.)).rgb;
     else if(id<184.)color=texture2D(zone197,atlas197(id-180.,uv,1.,4.)).rgb;
     else if(id<200.)color=texture2D(price197,atlas197(id-184.,uv,4.,4.)).rgb;
     else if(id<240.)color=texture2D(retailPrice197,atlas197(id-200.,uv,4.,10.)).rgb;
     else color=texture2D(carton197,atlas197(id-240.,uv,4.,4.)).rgb;
    }
    float ln=dot(n,light197);
    gl_FragColor=vec4(color*(.75+.54*max(0.,ln)+.10*min(0.,ln)),1.);
    #if __VERSION__>=300
     gl_FragDepth=gl_FragCoord.z+param.z*t;
    #elif defined(GL_EXT_frag_depth)
     gl_FragDepthEXT=gl_FragCoord.z+param.z*t;
    #endif
    #include <tonemapping_fragment>
    #include <encodings_fragment>
   }`
  })
  const quad=new T.PlaneGeometry(2,2)
  const inst=new T.InstancedMesh(quad,middle,units.length)
  inst.name='B1 · 실제 자리별 낱개 진열';inst.visible=false;inst.frustumCulled=false
  inst.instanceColor=new T.InstancedBufferAttribute(new Float32Array(units.length*3),3)
  const param=new T.InstancedBufferAttribute(new Float32Array(units.length*2),2)
  quad.setAttribute('param197',param)
  const runs=[]
  for(let i=0;i<units.length;i++){
   const q=units[i]
   let last=runs[runs.length-1]
   if(!last||last.b!==q.b)runs.push(last={b:q.b,from:i,end:i})
   last.end++
  }
  const src=new Float32Array(units.length*16),cr=new Float32Array(units.length*3)
  const kinds=new Float32Array(units.length)
  units.forEach((q,j)=>{src.set(q.meshM,j*16);cr.set(q.c,j*3);kinds[j]=q.kind})
  for(const a of [param,inst.instanceMatrix,inst.instanceColor])a.setUsage(T.DynamicDrawUsage)
  root.add(inst);parts197.push(quad,middle)
  function drawUnits(){
   let count=0,change=false,traits=false
   for(let r of runs){
    const draw=r.b.level>0&&r.b.mix197>0
    change||=r.prev!==draw;r.prev=draw
    if(!draw)continue
    if(change){
     inst.instanceMatrix.array.set(src.subarray(r.from*16,r.end*16),count*16)
     inst.instanceColor.array.set(cr.subarray(r.from*3,r.end*3),count*3)
    }
    if(change||r.prevMix!==r.b.mix197){
     traits=true;r.prevMix=r.b.mix197
     for(let i=r.from,j=count;i<r.end;i++,j++)param.setXY(j,kinds[i],r.b.mix197)
    }
    count+=r.end-r.from
   }
   if(change&&count)for(const x of [inst.instanceMatrix,inst.instanceColor]){x.updateRange.count=count*x.itemSize;x.needsUpdate=true}
   if(traits&&count){param.updateRange.count=count*2;param.needsUpdate=true}
   inst.count=count;inst.visible=count>0
   if(count){qa.calls++;qa.triangles+=count*2;qa.midItems197+=count}
  }
  qa.art197={w:W,h:H,ppm:px,facets:surfaces.length,units:visibleUnits}
  return ()=>{
   qa.midItems197=0
   const t=uniform197.value
   if(t.y<1)drawUnits()
   else inst.visible=false
   far.visible=t.y>0
   if(far.visible){qa.calls++;qa.triangles+=index.length/3}
  }
 }

 function stream(s){
  const [geom,mat,atlas,lod]=s.name.split('.'),g=(custom[geom]||kit.geo(geom,+lod||0)).clone()
  const material=kit.mat(mat||'matte',atlas),mesh=new T.InstancedMesh(g,material,s.n)
  mask197(material,0)
  mesh.name='B1 · '+s.name;mesh.frustumCulled=false;mesh.visible=false;mesh.count=0
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(s.n*3),3)
  if(atlas)g.setAttribute('aSlot',new T.InstancedBufferAttribute(new Float32Array(s.n),1))
  const ratio197=new T.InstancedBufferAttribute(new Float32Array(s.n),1)
  g.setAttribute('ratio197',ratio197)
  ratio197.setUsage(T.DynamicDrawUsage)
  const k=g.attributes.aSlot
  for(const r of s.lists){
   r.m=new Float32Array(r.m);r.c=new Float32Array(r.c);r.k=k?new Float32Array(r.k):null
  }
  const count=(g.index?.count||g.attributes.position.count)/3
  for(const r of s.lists)if(r.mask&A)r.b.cost197=(r.b.cost197||0)+count*r.m.length/16
  const dyn=[mesh.instanceMatrix,mesh.instanceColor];if(k)dyn.push(k)
  for(const a of dyn)a.setUsage(T.DynamicDrawUsage)
  s.update=function(){
   let dirty=false,traits=false,n=0
   for(const r of s.lists){
    const on=r.b.mix197<1&&!!(r.b.level&r.mask)
    dirty=dirty||r.on!==on;r.on=on
    if(!on)continue
    if(dirty){
     mesh.instanceMatrix.array.set(r.m,n*16);mesh.instanceColor.array.set(r.c,n*3);if(k)k.array.set(r.k,n)
    }
    if(dirty||r.mix197!==r.b.mix197){
     traits=true;r.mix197=r.b.mix197
     ratio197.array.fill(r.mix197,n,n+r.m.length/16)
    }
    n+=r.m.length/16
   }
   if(dirty&&n)for(const a of dyn){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}
   if(traits&&n){ratio197.updateRange.count=n;ratio197.needsUpdate=true}
   mesh.count=n;mesh.visible=!!n
   if(n){qa.calls++;qa.triangles+=n*count}
  }
  root.add(mesh)
 }
 const center=new T.Vector3(),fw=new T.Vector3()
 function update(cam,h,clip){
  cam.getWorldDirection(fw);center.copy(cam.position).addScaledVector(fw,250)
  qa.calls=0;qa.triangles=0
  const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
  uniform197.value.set(smooth((h-7.8)/1.4),smooth((h-(stat.r1910?19.6:29.5))/2))
  const nearby=[]
  let capacity197=stat.r1910?71100:95100
  for(const b of blocks){
   const dist=Math.hypot(b.cx-center.x,b.cz-center.z)
   const rear=b.readSide&&b.readSide*(fw.x*b.az-fw.z*b.ax)<-.08
   b.level=b.headerB197&&globalThis.ANSsign197?.show?.value<.5?0:+clip.intersectsBox(b.box)
   if(!b.level)continue
   b.mix197=1
   capacity197-=2*(b.n197||0)
   if(uniform197.value.x<1){
    // Keep the full retail mesh on the foreground faces. If an almost horizontal
    // view crosses several aisles, the back rows still have one 3D proxy per unit.
    b.sort197=dist+(rear?4.7:0); nearby.push(b)
   }
  }
  nearby.sort((a,b)=>a.sort197-b.sort197)
  for(const b of nearby){
   const cost=b.cost197||0
   if(cost>capacity197)continue
   const blend=max(uniform197.value.x,smooth((b.sort197-4.6)/2.2),smooth(1-(capacity197-cost)/9000))
   if(blend<1){
    b.mix197=blend
    capacity197-=cost
    if(!blend)capacity197+=2*(b.n197||0)
   }
  }
  for(const s of streams.values())s.update?.()
  update197(h)
 }
 const below=(g)=>g.translate(0,.5,0)
 custom.round=below(new T.SphereGeometry(.5,8,5))
 custom.disc=below(new T.CylinderGeometry(.5,.5,1,9,1,false))
 custom.seed=below(new T.OctahedronGeometry(.5))
 custom.bowl=below(new T.CylinderGeometry(.5,.31,1,10,1,false))
 custom.pouch=kit.geo('tube',1)
 custom.lean=below(new T.CylinderGeometry(.46,.5,1,6,1,false))
 custom.bottle=new T.LatheGeometry([[.0375,0],[.0375,.187],[.031,.211],[.014,.241],[.014,.297],[0,.30]].map(p=>new T.Vector2(...p)),5)

 const L=TB().labels,W=TB().wine
 kit.atlas('wine',L.wine.map((t,i)=>({t,s:['Bordeaux','Bourgogne','Blanc','Brut'][i>>3]+' · 20'+(14+i%9),bg:['#f1ead8','#efe6cf','#f6f3ea','#1f1f22'][i>>3],ink:i>>3===3?'#d9c08a':'#2b2a28',mark:i%3===0,accent:'#7a2030'})))
 // 가격표: 흰 바탕·검은 값·작은 이름(가짜)
 kit.atlas('price',W.prices.map((p,i)=>({p,n:L.wine[i*2%32]})),{cols:4,rows:4,w:512,h:256,draw:(g,w,h,c)=>{
  g.fillStyle='#fbfaf6';g.fillRect(0,0,w,h);g.fillStyle='#7a2030';g.fillRect(0,0,w*.06,h)
  g.fillStyle='#2b2a28';g.textAlign='left';g.textBaseline='middle'
  g.font=`500 ${Math.round(h*.22)}px Georgia,serif`;g.fillText(c.n,w*.12,h*.3,w*.84)
  g.font=`700 ${Math.round(h*.36)}px Arial,sans-serif`;g.fillText(c.p,w*.12,h*.7,w*.84)}})
 // 구역 머리판: 어두운 판 + 금색 글
 kit.atlas('zone',W.zoneNames.map(([e,k])=>({e,k})),{cols:1,rows:4,w:1024,h:512,draw:(g,w,h,c)=>{
  g.fillStyle='#2a1c1a';g.fillRect(0,0,w,h);g.fillStyle='#C9AE7C';g.textAlign='center';g.textBaseline='middle'
  g.font=`600 ${Math.round(h*.42)}px Georgia,'Times New Roman',serif`;g.fillText(c.e,w*.38,h*.54,w*.6)
  g.font=`500 ${Math.round(h*.3)}px 'Noto Sans KR',sans-serif`;g.fillText(c.k,w*.8,h*.54,w*.34)
  g.fillRect(w*.67,h*.25,2,h*.5)}})
 kit.atlas('carton',L.carton.map((t,i)=>({t})),{cols:4,rows:4,draw:(g,w,h,c,i)=>{
  // Tape seam, small shipping dockets, handling marks. The cardboard remains opaque.
  g.fillStyle=i%5===0?'#fcfaf4':'#faf5eb';g.fillRect(0,0,w,h)
  const center=w*(i%4===2?.47:.5)
  g.fillStyle=i%3===2?'#f2ecd9':'#e7d6bd';g.fillRect(center-w*.067,0,w*.134,h)
  g.fillStyle='#b59b80';g.fillRect(center-1,0,2,h)
  g.fillStyle=['#373632','#6c3d2b','#254b65','#335640'][i%4]
  g.textAlign='left';g.font='bold '+round(h*.058)+'px Arial';g.fillText(c.t,w*.075,h*.19,w*.34)
  if(i%3===0){g.lineWidth=3;g.strokeStyle=g.fillStyle;g.strokeRect(.069*w,.09*h,.334*w,.13*h)}
  g.font='bold '+round(h*.106)+'px Arial';g.fillText(['↑ ↑','◈','ⅠⅠ','▧'][i%4],w*.08,h*.81)
  g.save();g.translate(w*(.61+i%4*.024),h*(.21+i%3*.127));g.rotate((i%3-1)*.038)
  g.fillStyle='#fff';g.fillRect(0,0,w*.263,h*.31);g.fillStyle='#292827'
  g.font='600 '+round(h*.045)+'px Arial';g.fillText('M'+(1000+i*47),.022*w,.072*h)
  for(let j=0;j<4;j++)g.fillRect(.018*w,(.106+j*.021)*h,w*(.15+j*.014),h*.008)
  for(let j=0;j<25;j++)g.fillRect(w*(.022+.0087*j),h*.201,w*((j*13+i)%3+1)*.0026,h*.075)
  g.restore()
 }})
 const R=TB().rack
 const faceIDs=Array.from({length:132},(_,i)=>String.fromCharCode(65+floor(i/12))+(i%12===11?'열':'-'+String((i%12)+1).padStart(2,'0')))
 kit.atlas('bay',faceIDs,{cols:12,rows:11,w:1536,h:704,draw:(g,w,h,c,i)=>{
  g.fillStyle=i%12===11?'#174475':'#ffd535';g.fillRect(0,0,w,h);g.fillStyle=i%12===11?'#fff':'#231f1a'
  g.textAlign='center';g.font='800 '+round(h*.58)+'px Pretendard,Arial';g.fillText(c,w/2,h*.7,w*.9)
 }})
 const glass=kit.mat('glass')
 glass.specular.setRGB(.074,.080,.079);glass.shininess=73
 kit.mat('foil').specular.setRGB(.22,.19,.14)
 kit.mat('film').opacity=.064
 let prevG,prevF,prevSlot
 function bottle(b,u,v,y,zone,facing,lying=false,maxScale=1.1){
  const Z=W.wall.zones[zone]
  const labels=Z.slots,foils=Z.foil
  const shade=pick2([['#192e1b','#19251a','#2e2116','#22261a'],['#1f2f1c','#382311','#1b2316','#201b1a'],['#354422','#533c18','#2a3c1a','#46391d','#42522c'],['#132819','#222c1c','#22281c','#332016','#733e3a']][zone],prevG)
  const slot=pick2(labels,prevSlot),foil=pick2(foils,prevF);prevG=shade;prevF=foil;prevSlot=slot
  const sy=lying?.99:Z.h[0]+rand()*(Z.h[1]-Z.h[0]),sw=lying?.99:min(maxScale,Z.w?Z.w[0]+rand()*(Z.w[1]-Z.w[0]):.97+rand()*.034)
  const radius=.0381*sw,ry=facing+(lying?0:(rand()-.5)*.25),pitch=lying?-PI/2:0
  if(lying){qa.wine.lying++;y+=.0375*sw}
  else{
   qa.wine.standing++
   const list=b.bottles||(b.bottles=[])
   for(const other of list)if(abs(other.y-y)<.30*max(sy,other.sy)-1e-5){
    const gap=Math.hypot(other.u-u,other.v-v)-radius-other.radius
    if(gap<-.0001)qa.wine.collisions++
    qa.wine.minimumClearance=min(qa.wine.minimumClearance,gap)
   }
   list.push({u,v,y,radius,sy})
  }
  add(b,'wineGlass.glass',u,v,y,sw,sy,sw,shade,A,ry,pitch,0,.9+rand()*.25)
  add(b,'wineCap.foil',u,v,y,sw,sy,sw,foil,A,ry,pitch)
  add(b,'wineLabel.matte.wine',u,v,y,sw,sy,sw,WHITE,A,ry,pitch,slot)
  // A single reduced profile (including foil height) instead of three full parts.
  add(b,'bottle',u,v,y,sw,sy,sw,shade,M,ry,pitch)
  add(b,'wineLabel.matte.wine.1',u,v,y,sw,sy,sw,WHITE,M,ry,pitch,slot)
  return slot
 }
 function tag(b,u,v,y,slot,s=1,w=.091){panel(b,'panel.matte.price',u,v,y,w,.035,slot%16,A,s>0?0:PI)}
 function wine(r){
  qa.wine.units++
  const w=W.wall,b=block(r),{L,D}=r,H=w.height
  const zone=w.units.reduce((a,c)=>Math.hypot(c.c[0]-b.cx,c.c[1]-b.cz)<Math.hypot(a.c[0]-b.cx,a.c[1]-b.cz)?c:a).zone
  // Same cross-section as p80. Structural parts meet along their edges.
  box(b,L/2,.035,w.plinth,L-.064,w.crown-w.plinth,.02,w.back)
  for(const u of [.016,L-.016])box(b,u,D/2,0,.032,H,D,w.wood)
  box(b,L/2,D/2,0,L-.064,w.plinth,D-.03,w.metal)
  box(b,L/2,D/2,w.crown,L-.064,H-w.crown,D,w.back)
  box(b,L/2,D/2,.11,.024,w.crown-.11,D-.03,w.wood)
  add(b,'box.glow',L/2,D-.035,w.crown-.012,L-.08,.008,.02,w.led,NEAR)
  panel(b,'panel.matte.zone',L/2,D+.001,w.crown+.025,min(1.56,L-.11),.14,zone,NEAR)
  const edge=.045+w.shelfDepth
  for(const y of w.shelves){
   for(const s of [-1,1]){
    const a=s<0?.032:L/2+.012,span=L/2-.044,mid=a+span*.5
    box(b,mid,.045+w.shelfDepth/2,y,span,w.shelfT,w.shelfDepth,w.wood)
    box(b,mid,edge+.004,y-.023,span,.045,.008,'#39291f',NEAR)
    box(b,mid,edge+.009,y+.016,span,.006,.002,GOLD,A)
    if(y>.11)add(b,'box.glow',mid,edge-.036,y-.006,span-.04,.006,.014,w.led,NEAR)
    // Account for label diameter and actual scaled glass. No AABB test of sloping shelves.
    const n=floor(span/.085),pitch=span/n
    for(let j=0;j<n;j++){
     const u=a+pitch*(j+.5),slot=bottle(b,u,.266+(rand()-.5)*.016,y+w.shelfT,zone,0,false,(pitch-.007)/.0762)
     if(j===floor(n*.25)||j===floor(n*.73))tag(b,u,edge+.010,y-.018,slot)
    }
    box(b,mid,.266,y+w.shelfT,span-.015,.278,.074,w.zones[zone].glass[0],F)
   }
  }
 }
 function island(r){
  const i=qa.wine.islands++,I=W.island,b=block(r),{L,D}=r,c=D*.5
  box(b,L/2,c,0,L,.08,D,I.base)
  for(const [t,[y,hd]] of I.tiers.entries()){
   const lower=t?I.tiers[t-1][0]:.08
   const inner=t===0?I.tiers[1][1]:hd
   box(b,L/2,c,lower,L-.06,y-lower-.025,2*inner-.018,I.wood)
   box(b,L/2,c,y-.025,L-.04,.025,hd*2,'#896647')
   for(const s of [-1,1]){
    const v=c+hd*s,zone=(t+i+(s>0?1:0))%4
    box(b,L/2,v+s*.002,y-.049,L-.04,.049,.01,'#3a261d',NEAR)
    box(b,L/2,v+s*.008,y-.009,L-.04,.007,.003,'#cda45e',NEAR)
    const n=t===0?21:22,sp=(L-.118)/n
    for(let k=0;k<n;k++){
     const u=.059+(k+.5)*sp,slot=bottle(b,u,v-s*(t===0?.079:.085),y,zone,s>0?0:PI)
     if(k%5===2)tag(b,u,v+s*.01,y-.044,slot,s)
    }
    box(b,L/2,v-s*.084,y,L-.15,.29,.075,W.wall.zones[zone].glass[1],F)
    if(t===0){
     // Two-deep display crates, with label-up horizontal bottles, under the first step.
     for(let j=0;j<6;j++){
      const w=(L-.09)/6,uc=.045+w*(j+.5),vc=v-.080*s
      box(b,uc,vc,.08,w-.008,.024,.15,'#a67a53',NEAR)
      for(const side of [-1,1])box(b,uc+side*(w/2-.012),vc,.104,.014,.181,.15,'#af8059',NEAR)
      box(b,uc,vc,.194,w-.038,.002,.136,'#81552f',NEAR)
      for(const dy of [.104,.196]){
       box(b,uc,v-.008*s,dy,w-.038,.029,.014,'#c09768',NEAR)
       bottle(b,uc-.15,vc,dy,zone,-PI/2,true)
      }
      box(b,uc,vc,.08,w-.009,.21,.15,'#9b754c',F)
     }
    }
   }
   // Walnut cheeks, inset brass and a small plaque on both ends.
   for(const side of [-1,1]){
    const u=L/2+side*(L/2-.014)
    box(b,u,c,lower,.011,y-lower,2*hd-.008,'#453024',NEAR)
    box(b,u+side*.008,c,y-.023,.006,.009,2*hd-.021,GOLD,NEAR)
    if(t===1)panel(b,'panel.matte.zone',u+side*.007,c,y-.191,.598,.091,i%4,NEAR,side*PI/2)
   }
  }
 }

 function rack(rec){
  qa.rack.runs++
  const row=R.rows.findIndex(r=>abs(rec.v-r.x0)<.01),idx=row<0?3+(qa.rack.runs-1):row
  const D=rec.D,n=rec.n,step=(rec.u1-rec.u0)/n,ss=rec.ss,twins=D>1.5
  const st=ss?'#acb4b8':R.colors.upright,bm=ss?'#c2c8cc':R.colors.beam
  for(let bay=0;bay<n;bay++){
   const b=block(rec.ax?{x:rec.u0+bay*step,z:rec.v,ax:1,az:0,L:step,D}:{x:rec.v+D,z:rec.u0+bay*step,ax:0,az:1,L:step,D})
   qa.rack.bays++
   for(const u of (bay===n-1?[0,step]:[0])){
    for(const v of [.045,D-.045]){
     add(b,ss?'box.satin':'box.upright',u,v,.025,.088,3.475,.089,st,ALL)
     box(b,u,v,0,.147,.025,.122,'#65676a')
     box(b,u,v,.025,.096,.21,.099,ss?'#686f74':'#e4b62b',NEAR)
    }
    for(const y of [.17,1.22,2.38,3.37])box(b,u,D/2,y,.052,.05,D-.18,st,NEAR)
    const levels=[.22,1.21,2.37,3.36]
    for(let k=0;k<3;k++){
     const d=D-.18,dy=levels[k+1]-levels[k],s=k===1?-1:1
     box(b,u,D*.5-s*d*.5,levels[k],.031,Math.hypot(dy,d),.032,st,NEAR,0,atan2(s*d,dy))
    }
    if(u===step||bay===0){
     const sign=u===step?1:-1
     box(b,u+sign*.046,D/2,2.64,.04,.355,.625,'#184474',NEAR)
     panel(b,'panel.matte.bay',u+sign*.067,D/2,2.65,.596,.331,idx*12+11,NEAR,sign*PI/2)
    }
   }
   for(const [tier,y] of R.beams.entries()){
    const top=y+R.beamH
    if(tier!==2)box(b,step*.5,D*.5,top,step-.23,R.beams[tier+1]-top-.069,D-.125,ss?'#d6d5cf':'#b6885b',V)
    for(const side of [-1,1]){
     const v=D/2+side*(D/2-.04)
     box(b,step/2,v,y,step-.09,R.beamH,.08,bm)
     box(b,step/2,v+side*.04,y+.082,step-.122,.006,.007,ss?'#e6e8e9':'#eca755',NEAR)
     for(const u of [.084,step-.084])box(b,u,v+side*.042,y+.01,.067,.09,.011,ss?'#9ea7ab':'#c35320',NEAR)
     if(tier===1||tier===2)panel(b,'panel.matte.bay',.27,v+side*.044,y+.009,.204,.092,idx*12+bay,NEAR,side>0?0:PI)
    }
    box(b,step/2,D*.5,top-.037,step-.094,.037,D-.16,ss?'#acb4b8':R.colors.deck)
    for(let side=0;side<(twins?2:1);side++)for(let half=0;half<2;half++){
     const u=step*(.25+half*.5),v=twins?D*(.25+side*.5):D/2
     qa.rack.pallets++
     const pw=R.pallet.l,pd=R.pallet.w,ph=R.pallet.h
     const wood=ss?'#94aeb8':pick(['#a4764f','#b48a5c','#b6875c','#bc996d'])
     // Three runners and nine blocks leave two fork slots on all four sides.
     for(let n=-1;n<=1;n++){
      box(b,u+n*.486,v,top,.128,.023,pd,wood,A)
      for(let j=-1;j<=1;j++)box(b,u+n*.486,v+j*.433,top+.023,.125,ph-.049,.128,wood,A,0,0,.87)
      box(b,u+n*.486,v,top,.114,ph-.026,pd,wood,M)
     }
     for(let n=0;n<7;n++)box(b,u+pw*((n+.5)/7-.5),v,top+ph-.026,pw/7-.012,.026,pd,wood,A)
     box(b,u,v,top+ph-.026,pw,.026,pd,wood,M)
     box(b,u,v,top,pw,ph,pd,wood,O)
     const maxH=(R.beams[tier+1]??3.5)-top-ph-.016
     const nx=2+floor(rand()*2),nz=2+floor(rand()*2),ny=2+floor(rand()*3)
     const dx=(pw-.037)/nx,dz=(pd-.033)/nz,dy=(maxH*(.79+.19*rand()))/ny
     const base=top+ph,start=floor(rand()*16),palette=ss||rand()<.23?R.carton.white:R.carton.kraft
     const primary=pick(palette),wrap=rand()<R.wrap
     // Exterior layer is opaque, and the wrapper is just a pair of tension bands.
     for(let y=0;y<ny;y++)for(let a=0;a<nx;a++)for(let z=0;z<nz;z++){
      const x=u+dx*(a+.5-nx/2),z0=v+dz*(z+.5-nz/2)
      const fill=rand()<.22?pick(palette):primary
      add(b,'box.matte.carton',x,z0,base+y*dy,dx-.006,dy,dz-.006,fill,A,0,0,(start+(y+z+a)%4)%16,.81+rand()*.16)
      qa.rack.cartons++
     }
     if(wrap)for(const z of [.29,.65])add(b,'box.film',u,v,base+dy*ny*z,pw-.034,.057,pd-.032,'#bcc6cd',A)
     // The intermediate stack preserves the separations along both axes, not a billboard.
     for(let k=0;k<2;k++)add(b,'box.matte.carton',u+(k-.5)*(pw-.038)/2,v,base,(pw-.047)/2,ny*dy,pd-.035,primary,M,0,0,(start+k)%16,.87)
     box(b,u,v,base,pw-.039,ny*dy,pd-.036,primary,O)
     if(tier===2)box(b,u,v,top,pw-.039,ny*dy+ph,pd-.036,primary,V)
    }
   }
  }
 }
 // Ingredient-specific colours, silhouettes and a typographic pack atlas.
 const pantry=[
  ['ORSA','Pasta', '#c38c37','#662927'],['SAUVEL','Oil','#4e6535','#f1e4c9'],['BRESSAC','Jam','#872d31','#fff4d1'],['ARVO','Tea','#763127','#e7c48e'],
  ['LISAR','Water','#709eaf','#e8f5ff'],['KESTREL','Milk','#f7f2df','#234d7c'],['ORSA','Rice','#d8bf91','#784832'],['SAUVEL','Tea','#30534a','#e6c896'],
  ['ARVO','Milk','#eee3b1','#853a33'],['ORSA','Jam','#a74226','#fbe7cb'],['SAUVEL','Pasta','#9c752a','#f3ead1'],['LISAR','Soda','#bd4830','#fff3ec'],
  ['KESTREL','Tea','#6a4935','#fff1ce'],['ORSA','Soda','#598571','#f7eeda'],['ARVO','Water','#e4eeee','#406f83'],['LISAR','Oil','#828051','#fff3c3']
 ]
 kit.atlas('stock',pantry,{cols:4,rows:4,w:1024,h:1024,draw:(g,w,h,c,i)=>{
   const [brand,type,bg,ink]=c
   g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=ink;g.textAlign='center'
   g.fillRect(.07*w,.07*h,.86*w,.012*h);g.fillRect(.07*w,.91*h,.86*w,.012*h)
   g.font='600 '+round(.132*h)+'px Georgia';g.fillText(brand,.5*w,.286*h,.808*w)
   g.font='italic '+round(.08*h)+'px Georgia';g.fillText(type,.5*w,.39*h,.7*w)
   g.save();g.translate(.5*w,.618*h)
   for(let j=-1;j<=1;j++){
    g.rotate((j+1)*.66-.28);g.beginPath();g.ellipse(0,-.074*h,w*.047,h*.12,.49,0,PI*2);g.fill()
   }
   g.restore();g.fillRect(.27*w,.84*h,.46*w,.013*h)
 }})
 function vial(b,u,v,y,d,h,slot,ang=0,mask=A){
  const dark=pick(['#253921','#64412c','#753421','#2d4a39'])
  const sw=d/.076,sh=h/.3
  add(b,'wineGlass.glass',u,v,y,sw,sh,sw,dark,mask,ang)
  add(b,'wineCap.foil',u,v,y,sw,sh,sw,pantry[slot][2],mask,ang)
  add(b,'wineLabel.matte.stock',u,v,y,sw,sh,sw,WHITE,mask,ang,0,slot)
 }
 function deli(r){
  const [u0,u1,pos1910,y,y1,band,side,seed]=r.a,v0=stat.r1910?max(.227,pos1910):pos1910
  const b=block(r,(u0+u1)/2,v0-.14,u1-u0,.55,y-.055,y1)
  const n=8,w=(u1-u0)/n,depth=v0-.11,rows=depth>.37?2:1
  const color=['#b04420','#83923b','#a64a2e','#c2873f','#964027','#8a6842','#985049','#5c7131']
  const z=min(.187,depth/rows-.008)
  const rim='#e8e3d8'
  for(let i=0;i<n;i++){
   const u=u0+(i+.5)*w,which=abs(seed+i+round(15*r.x))%color.length,fill=color[which]
   for(let j=0;j<rows;j++){
    const v=v0-(j+.5)*(z+.006)
    for(let k=0;k<2;k++){
     const base=y+k*.076
     // Piled, lidded side dishes. The clear lid uses only an opaque rolled rim.
     add(b,'bowl',u,v,base,w-.017,.06,z-.011,fill,A)
     disc(b,u,v,base+.06,w-.013,.006,z-.006,rim,A)
     disc(b,u,v,base+.066,w-.025,.01,z-.02,fill,A)
     if(k===1){
      for(let m=0;m<5;m++)ball(b,u+w*.279*cos(PI*.4*m),v+z*.23*sin(PI*.4*m),base+.076,w*.24,.011,z*.173,m===1?'#728438':fill,A,m*.59)
      box(b,u,v+.008,base+.087,w*.212,.0014,z*.76,'#f3ecda',A)
     }
     box(b,u,v,base,w-.024,.068,z-.016,fill,M)
     qa.shelfUnits++
    }
   }
   box(b,u,v0-z*.54,y,w-.006,.136,z,fill,F)
   if(i%2===0)retailTag(b,u,v0+.052,y-.04,32+which,1,.082)
  }
 }


 function row(r){
  if(r.a[8]==='cooler')return deli(r)
  const [u0,u1,v0,y,y1,band,side,seed,type]=r.a
  const b=block(r,(u1+u0)/2,v0-side*.09,u1-u0,.68,y-.035,y1)
  const available=type==='checkout'?.119:type==='cooler'||type==='shelf'?v0-.11:abs(v0-r.D/2)-.037
  const ang=side>0?0:PI
  const width=u1-u0,height=y1-y
  const n=max(2,floor(width/(type==='impulse'||type==='checkout'?.077:.117))),pitch=width/n
  const d=min(.15,available-.006),depth=max(1,min(3,floor(available/.107))),dd=min(d,(available-.003)/depth-.005)
  b.readSide=side
  if(y>.8||type==='checkout'){
   const tint=pantry[abs(round(seed*3))%16][2]
   box(b,(u0+u1)*.5,v0-side*dd*.5*depth,y,width-.012,height*.87,dd*depth,tint,V)
  }
  const g=type==='checkout'?'pack':type==='impulse'?'treat':'goods'
  box(b,(u0+u1)/2,v0+side*.003,y-.026,width,.024,.009,'#d9d3be',NEAR)
  for(let j=0;j<n;j++){
   const j0=floor(j/3),kind=(j0+band+seed|0)%6
   const family=[[4,15,1,11],[5,8,10,4],[0,6,3,7],[2,9,12,3],[10,3,6,7],[11,13,14,15]][kind]
   const slot=family[abs((seed+j0+floor(j/2))|0)%family.length],bg=pantry[slot][2]
   const h=height*([.92,.97,.83,.68,.9,.805][kind])*(.95+.044*rand())
   const u=u0+(j+.5)*pitch
   for(let lane=0;lane<depth;lane++){
    const v=v0-side*(dd*.5+.003+lane*(dd+.005))
    const d0=min(dd,pitch-.005),d1=d0*.937
    qa.shelfUnits++
    if(lane&&y<1.0){
     // Hidden rows keep volume. The simpler opaque backs still use one mesh per package.
     add(b,'box.matte.stock',u,v,y,pitch-.009,h*.962,dd-.002,WHITE,A,ang,0,slot)
    }else if(kind===0&&g!=='pack')vial(b,u,v,y,d1,h,slot,ang)
    else if(kind===3||kind===5){
     disc(b,u,v,y,d1,h*.9,d1,bg,A)
     disc(b,u,v,y+h*.90,d1*1.025,h*.1,d1*1.025,kind===5?'#c5b999':CHAR,A)
     if(!lane)panel(b,'panel.matte.stock',u,v+side*d1*.51,y+h*.1,d1*.69,h*.70,slot,A,ang)
    }else if(kind===2){
     add(b,'pouch.matte.stock',u,v,y,pitch*.925,h,dd,WHITE,A,ang,0,slot)
     box(b,u,v,y+h-.006,pitch*.939,.006,dd*.17,'#bb9c6f',A)
    }else{
     add(b,'box.matte.stock',u,v,y,pitch-.006,h,dd,WHITE,A,ang,0,slot)
     if(kind===1)box(b,u+pitch*.23,v,y+h,pitch*.275,.007,dd*.28,IVORY,A)
    }
   }
   add(b,'box.matte.stock',u,v0-side*dd*.5*depth,y,pitch-.005,h,dd*depth,WHITE,M,ang,0,slot)
   if(j%3===1)retailTag(b,u,v0+side*.013,y-.033,slot+16,side,.065)
   if(j%3===0){
    const span=pitch*min(3,n-j)
    box(b,u+(span-pitch)*.5,v0-side*dd*.5*depth,y,span-.012,h,dd*depth,bg,O)
   }
  }
 }

 const itemNames=['오렌지','청사과','골드키위','자두','레몬','사과','아보카도','배','케이크','바게트','식빵','타르트','한우','수산','돈육','베이커리']
 kit.atlas('retailPrice',itemNames.concat(pantry.map(a=>a[1]),Array(8).fill("반찬 · 델리")),{cols:4,rows:10,w:1024,h:1280,draw:(g,w,h,name,i)=>{
  g.fillStyle='#faf5e8';g.fillRect(0,0,w,h);g.fillStyle=i<8?'#377541':'#923429';g.fillRect(0,0,w,.21*h)
  g.fillStyle='#30271d';g.textAlign='left';g.font='600 25px Pretendard,Arial';g.fillText(name,w*.054,h*.5,w*.86)
  g.font='700 39px Arial';g.fillText('₩ '+[3980,4200,5800,13000,2890,6700,5800,2300,4800,3200,3800,3900,18900,14900,8700,4500][i%16].toLocaleString('en-US'),w*.054,h*.875,w*.85)
 }})
 function retailTag(b,u,v,y,i,side=1,w=.113){
  const h=w*.465
  box(b,u,v,y,w+.006,h+.006,.007,'#463626',A)
  panel(b,'panel.matte.retailPrice',u,v+side*.004,y+.003,w,h,i,A,side>0?0:PI)
 }
 const fruitMap={'#D98A3A':0,'#8A9A3A':1,'#C9A04A':2,'#7A3A4A':3,'#D9B84A':4,'#B5452F':5,'#4F7A3A':6,'#6E8F3E':7}
 const fruitPaint=['#e48421','#a2b641','#b88942','#712b41','#e7bc37','#bf3922','#517433','#8d9f44']
 function fruit(r){
  const [a,e,v0,v1,y0,y1,col,seed]=r.a,s=v0>v1?1:-1,V=(v0+v1)/2,depth=abs(v1-v0),w=e-a
  const b=block(r,(a+e)/2,V,w,depth,y0-.13,y1+.22),index=fruitMap[col]??0
  const hue=fruitPaint[index],tilt=-atan2(y1-y0,v1-v0)+(v1<v0?PI:0)
  // Real inclined bin and retaining rails. Fruit are seated on the slope in local space.
  const span=Math.hypot(v1-v0,y1-y0)
  const baseY=min(y0-.035,y1-.035,y0>.59?.55:.5)
  const midU=(a+e)/2
  for(const u of [a+.006,e-.006])box(b,u,V,(y0+y1)*.5-.002,.012,.054,span,'#98734a',NEAR,0,tilt)
  box(b,midU,v0+s*.001,baseY,w,y0+.041-baseY,.018,'#a37b55',NEAR|O)
  box(b,midU,V,(y0+y1)/2-.023,w,.021,span,'#664533',NEAR|O,0,tilt)
  box(b,midU,v1+s*.009,baseY,w,y1-baseY,.017,'#705337',NEAR|O)
  const dx=[.12,.119,.123,.102,.111,.126,.125,.127][index]
  const nx=max(2,floor((w-.029)/dx)),nz=max(2,floor((depth-.024)/dx)),dw=(w-.029)/nx,dv=(depth-.024)/nz
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const u=a+.0145+(i+.5)*dw,v=v0-s*(.012+(j+.5)*dv),t=(v-v0)/(v1-v0)
   const size=min(dw,dv)*(.897+.09*rand()),h=size*([.95,.88,.765,.89,.74,.93,1.1,.965][index])
   const y=y0+(y1-y0)*t+.5*h*(1/cos(tilt)-1)
   const ang=rand()*1.04-.52
   const oval=index===2||index===4||index===6
   ball(b,u,v,y,size,h,size*(oval?.86:.993),hue,A,ang,0,.75+.415*rand())
   add(b,'seed',u,v,y,size,h,size,hue,M,ang,0,0,.78+.32*rand())
   if((i+j+seed)%2===0){
    if(index!==4&&index!==2)box(b,u,v,y+h*.95,.006,.015,.005,'#57361c',A)
    if(index===1||index===5||index===7)ball(b,u+.012,v,y+h*.976,.034,.008,.013,'#42622c',A,ang)
   }
   qa.produce++
  }
  box(b,midU,V,(y0+y1)*.5,w-.028,.092,span-.025,hue,F,0,tilt)
  retailTag(b,midU,v0+s*.018,y0-.012,index,s,.117)
 }
 function loaf(b,u,v,y,w,d,h,c){
  qa.pastry++
  ball(b,u,v,y,w,h,d,c,NEAR)
  for(let i=-1;i<=1;i++)ball(b,u+w*.216*i,v,y+h*(i===0?.952:.896),w*.057,.009,d*.58,'#f8d39b',A,.37)
  box(b,u,v,y,w*.91,h*.89,d*.82,c,F)
 }
 function cake(b,u,v,y,d,index){
  const sugar=['#e5be86','#583025','#b8b64f','#c98677','#eacc87','#edd299']
  const fill=sugar[index%sugar.length]
  qa.pastry++
  disc(b,u,v,y,d,d*.35,d,fill,NEAR)
  disc(b,u,v,y+d*.35,d*1.013,d*.072,d*1.013,index%4===1?'#674335':IVORY,NEAR)
  disc(b,u,v,y+d*.117,d*1.015,d*.044,d*1.015,IVORY,A)
  for(let j=0;j<5;j++){
   const a=j*PI*.4+index,p=u+d*.271*cos(a),q=v+d*.271*sin(a)
   ball(b,p,q,y+d*.422,d*.185,d*.14,d*.187,IVORY,A)
   if(j%2===0)ball(b,p,q,y+d*.54,d*.123,d*.145,d*.124,index%3?'#ba3330':'#333447',A)
  }
  add(b,'seed',u,v,y+d*.424,d*.24,d*.115,d*.151,'#739749',A,.38)
  box(b,u,v,y,d*.89,d*.47,d*.89,fill,F)
 }
 function melonBread(b,u,v,y,w,d){
  const c=pick(['#b9783a','#cd8449','#dd994d','#b36b32'])
  ball(b,u,v,y,w,d*.59,d,c,NEAR)
  for(const s of [-1,1])for(const i of [-1,0,1])ball(b,u+i*w*.163,v-.001,y+d*(i===0?.57:.545),w*.04,.004,d*.415,'#e8b86d',A,s*.77)
  box(b,u,v,y,w*.9,d*.51,d*.93,c,F)
 }
 // Food-case details use silhouette geometry. The refrigerated island packs
 // keep their cheaper form at longer viewing distances.
 function extrusion(points,h,bevel=0){
  const shape=new T.Shape(points.map(p=>new T.Vector2(p[0],-p[1])))
  const geo=new T.ExtrudeGeometry(shape,{depth:h,steps:1,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:2})
  geo.rotateX(-PI/2);if(bevel)geo.translate(0,bevel,0)
  return geo
 }
 function curvedFish(){
  const profiles=[[-.495,.014,.046],[-.426,.237,.186],[-.29,.392,.334],[-.067,.492,.411],[.116,.421,.361],[.25,.285,.237],[.328,.098,.11],[.414,.064,.064]]
  const positions=[],faces=[],n=8
  for(const [z,w,h] of profiles)for(let i=0;i<n;i++){
   const phi=i*2*PI/n
   positions.push(w*cos(phi),.411+h*sin(phi),z)
  }
  for(let j=0;j<profiles.length-1;j++)for(let i=0;i<n;i++){
   const a=j*n+i,b=j*n+(i+1)%n
   faces.push(a,b,a+n,b,b+n,a+n)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(faces);g.computeVertexNormals()
  return g
 }
 custom.silver=curvedFish()
 custom.fork=extrusion([[-.055,.294],[-.313,.494],[.004,.419],[.316,.494],[.048,.294]],.005)
 custom.cut=extrusion([[-.465,-.319],[-.262,-.441],[.116,-.471],[.339,-.37],[.469,-.155],[.394,.012],[.384,.299],[.217,.437],[-.069,.47],[-.294,.383],[-.418,.162],[-.36,-.099]],.91,.024)
 custom.fat=extrusion([[-.436,-.315],[-.244,-.421],[.115,-.448],[.293,-.372],[.367,-.299],[.171,-.363],[-.138,-.364],[-.256,-.315],[-.37,-.09]],.0015)
 custom.marble=extrusion([[-.35,.14],[-.148,.08],[-.123,-.165],[-.086,-.06],[.095,-.114],[.23,-.254],[.16,-.116],[.328,-.162],[.072,-.059],[-.067,.007],[-.11,.147],[-.19,.116]],.001)
 function chilledPack(b,u,v,y,w,d,k,red=false,mask=NEAR,caseDetail=false){
  const tray=red?'#222428':'#ebdec8',meat=pick(red?['#8f3128','#a53128','#af332a','#bb4d39']:['#cd725d','#df8876','#ca775e'])
  box(b,u,v,y,w,.014,d,tray,mask)
  if(caseDetail){
   for(const s of [-1,1]){
    box(b,u,v+d*.472*s,y+.014,w,.013,d*.038,tray,A)
    box(b,u+w*.487*s,v,y+.014,w*.026,.013,d*.914,tray,A)
   }
  }
  for(let j=0;j<3;j++){
   const p=u+(j-1)*w*.287
   if(caseDetail){
    const a=(j%2?PI:0)+.027*(k%3-1)
    const width=w*.279,depth=d*(.815-.023*((k+j)%4))
    add(b,'cut',p,v,y+.014,width,.022,depth,meat,A,a,0,0,.88+.071*j)
    add(b,'fat',p,v,y+.0351,width,1,depth,'#f1c4ac',A,a)
    add(b,'marble',p,v,y+.0352,width,1,depth,'#edbcb1',A,a)
    add(b,'marble',p,v+.164*depth,y+.0353,width*.79,1,depth*.609,'#da9890',A,a+.104)
   }else {
    ball(b,p,v,y+.014,w*.285,.023,d*.78,meat,A,.035)
    ball(b,p+.004,v+.006,y+.034,w*.044,.004,d*.49,'#f2d6c4',A,.068)
   }
  }
  box(b,u-w*.26,v+d*.26,y+.037,w*.257,.001,d*.24,'#eee9d9',A)
  if(caseDetail){
   box(b,u-w*.26,v+d*.169,y+.038,w*.254,.0008,d*.041,red?'#8e1a21':'#263321',A)
   for(let j=0;j<4;j++)box(b,u-w*.268,v+d*(.202+j*.028),y+.0381,w*(.212-j*.021),.0008,d*.011,'#574939',A)
  }
  box(b,u,v,y+.014,w*.866,.022,d*.83,meat,M|O)
  box(b,u,v,y,w*.866,.036,d*.83,meat,V)
 }
 function seafood(b,u,v,y,w,d,k){
  const c=['#b9c9ca','#93aab8','#bfc7c4','#d59b73'][k%4],back=['#355864','#253b4f','#53655e','#8a4728'][k%4]
  const len=d*.94,wide=min(.108,w*.897),height=.054
  add(b,'silver.satin',u,v,y,wide,height,len,c,A)
  add(b,'fork',u,v,y+.019,wide,1,len,back,A)
  ball(b,u,v-.057*len,y+.028,wide*.538,.019,len*.551,back,A)
  for(const s of [-1,1]){
   const eye=u+s*wide*.227
   ball(b,eye,v-len*.306,y+.035,.018,.007,.018,'#d7c18e',A)
   ball(b,eye,v-len*.306,y+.040,.011,.005,.011,'#19202b',A)
   add(b,'seed',u+s*wide*.351,v-len*.087,y+.03,wide*.215,.012,len*.186,back,A,s*.29)
   for(let j=0;j<3;j++)add(b,'seed',u+s*wide*.113,v+len*(j*.095-.148),y+.045,wide*.218,.004,len*.042,'#a8bab6',A,s*.24)
  }
  ball(b,u,v,y,w*.87,.055,len,c,M|F)
 }

 function chilled(r){
  const b=block(r),[a,e,va,vb,y,band,seed]=r.a
  if(r.id!=='B1-16')box(b,(a+e)*.5,(va+vb)*.5,.84,e-a,.061,vb-va,pantry[abs(seed)%16][2],V)
  const n=max(1,floor((e-a)/.24)),dx=(e-a)/n,st=(vb-va)/2
  for(const side of [-1,1])for(let i=0;i<n;i++){
   const u=a+(i+.5)*dx,v=(va+vb)/2+side*(st*.5+.009)
   if(band===11){
    const c=fruitPaint[(seed+i)%8]
    box(b,u,v,.84,dx-.012,.017,st-.037,'#b7905d')
    for(let t=0;t<4;t++)ball(b,u+(t%2?1:-1)*dx*.22,v+(t>1?1:-1)*st*.213,.857,dx*.414,.065,st*.38,c,A)
    box(b,u,v,.857,dx-.032,.062,st-.069,c,M|F)
   }else if(r.id==='B1-16')chilledPack(b,u,v,.84,dx-.012,st-.034,i,i%3===0)
   else{
    const slot=(seed+floor(i/3))%16
    add(b,'box.matte.stock',u,v,.84,dx-.014,.061,st-.039,WHITE,NEAR,side>0?0:PI,0,slot)
    box(b,u,v,.84,dx-.014,.061,st-.039,pantry[slot][2],O)
   }
  }
  for(const side of [-1,1]){
   const v=(va+vb)/2+side*((vb-va)*.5+.012)
   box(b,(a+e)/2,v,.84,e-a,.074,.021,'#bbc1be')
   box(b,(a+e)/2,v,.914,e-a,.012,.034,CHAR)
   retailTag(b,(a+e)/2,v+side*.018,.856,r.id==='B1-16'?14:18,side)
  }
 }
 function showcase(r){
  const [L,v0,v1,kind]=r.a,b=block(r),n=max(2,floor(L/.484)),pitch=(L-.104)/n,span=v1-v0-.186
  const color=kind==='fish'?'#c9dbdb':kind==='meat'?'#302a28':kind==='bread'?'#905f38':'#c29a6a'
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const u=.052+(i+.5)*pitch,v=v0+.072+(j+.5)*span/3,y=.876+(2-j)*.035
   const w=pitch-.014,d=span/3-.009
   box(b,u,v,.876,w,y-.876+.015,d,color)
   if(kind==='fish'){
    for(let k=0;k<3;k++)seafood(b,u+(k-1)*w*.309,v,y+.015,w*.288,d,i+j)
    // Cold bed, broken pale ice along each edge and between the fish.
    const ice195=['#effafb','#b1d6dc','#d5eef0','#fcffff','#c4e3e8']
    for(let t=0;t<32;t++){
     const k=(i*71+j*47+t*31)%127,s=.018+(k%8)*.0023
     const U=t<20?(t%10-4.5)*w*.096:((t%2)-.5)*w*.307
     const V=t<20?(t<10?-.447:.447)*d:(floor((t-20)/2)-2.5)*d*.13
     box(b,u+U,v+V,y+.009,s*1.23,s*.84,s,ice195[k%5],A,k*.86,.22*sin(k))
    }
    for(const s of [-1,1])box(b,u+w*.49*s,v,y+.011,.007,.023,d,'#b5c7c8',NEAR)
    box(b,u,v+d*.481,y+.012,w,.019,.006,'#c0d6d8',NEAR)


   }else if(kind==='meat')for(let k=0;k<2;k++)chilledPack(b,u+(k-.5)*w*.485,v,y+.015,w*.466,d*.944,i,i%3!==1,NEAR,true)
   else if(kind==='cake'){
    const t=i+j
    if(t%3===0)cake(b,u,v,y+.015,min(.22,w*.735),t)
    else if(t%3===1)for(let k=0;k<3;k++)cake(b,u+(k-1)*w*.3,v,y+.015,min(w*.24,.135),t+k)
    else for(let k=0;k<4;k++)for(let q=0;q<2;q++){
     const p=u+(k-1.5)*w*.235,z=v+(q-.5)*d*.42
     const hue=['#c96680','#8ea849','#e7b555','#94573a','#b883a2'][(t+q+k)%5]
     ball(b,p,z,y+.015,.081,.055,.081,hue,NEAR)
     disc(b,p,z,y+.038,.081,.009,.081,IVORY,A)
     box(b,p,z,y+.015,.074,.045,.07,hue,F)
    }
   }else if(kind==='bread'){
    if(i%2===1)for(let q=0;q<3;q++)loaf(b,u,v+(q-1)*d*.322,y+.015,w*.874,d*.29,.075,pick(['#cb8642','#c88548','#bc722f']))
    else for(let k=0;k<3;k++)for(let q=0;q<2;q++)melonBread(b,u+(k-1)*w*.309,v+(q-.5)*d*.45,y+.015,w*.288,d*.419)
   }else for(let k=0;k<4;k++)ball(b,u+(k-1.5)*w*.236,v,y+.015,w*.22,.084,d*.788,'#9c4822',ALL)
   if(j===2)retailTag(b,u,v1-.091,.876,({fish:13,meat:12,cake:8,bread:9}[kind]||15),1)
  }
  box(b,L*.5,v1-.09,.845,L-.04,.031,.021,'#3e3027')
 }

 const stalls={
  '한식':['B1_푸드홀1_무쇠솥곰탕_메뉴판','B1_푸드홀2_면가락칼국수_메뉴판'],
  '면 요리':['B1_푸드홀2_면가락칼국수_메뉴판'],
  '분식':['B1_푸드홀3_도롱분식_메뉴판'],'일식':['B1_푸드홀4_유즈나미라멘_메뉴판'],
  '중식':['B1_푸드홀5_붉은등반점_메뉴판'],'아시안':['B1_푸드홀6_사테라쌀국수_메뉴판'],
  '양식':['B1_푸드홀7_BUNBRICK_메뉴판']
 }
 function dishes(r){
  const [u,v,y,cuisine]=r.a,b=block(r,u,v,.33,.36,y,y+.25)
  qa.meal++
  disc(b,u,v,y,.274,.014,.274,CHAR,ALL)
  if(cuisine==='양식'){
   disc(b,u,v,y+.014,.15,.023,.15,'#d8a262',NEAR)
   for(let j=0;j<7;j++)ball(b,u+cos(j*.898)*.052,v+sin(j*.898)*.052,y+.037,.061,.019,.063,'#529332',A)
   disc(b,u,v,y+.049,.155,.024,.151,'#6d3820',NEAR)
   box(b,u,v,y+.073,.131,.007,.131,'#ebb12d',NEAR,.57)
   disc(b,u,v,y+.08,.154,.014,.153,'#bc3820',NEAR)
   ball(b,u,v,y+.094,.159,.069,.154,'#ca7837',NEAR)
   for(let j=0;j<6;j++)ball(b,u+.03*sin(j*PI/3),v+.024*cos(j*PI/3),y+.158,.014,.005,.008,IVORY,A,j*.3)
   box(b,u,v,y+.014,.146,.109,.145,'#c58145',F);return
  }
  const broth=({'한식':'#d7c5a3','분식':'#ad3220','일식':'#bd7a36','중식':'#5a321d','아시안':'#b69656'})[cuisine]||'#c8a564'
  add(b,'bowl',u,v,y+.014,.235,.086,.235,cuisine==='한식'?CHAR:IVORY,ALL)
  disc(b,u,v,y+.1,.206,.004,.206,broth,NEAR)
  for(let j=0;j<7;j++){
   const a=j*PI/3.5,x=u+cos(a)*.064,z=v+sin(a)*.064
   ball(b,x,z,y+.104,.049,.017,.024,cuisine==='분식'?'#dc662d':j%2?'#d5ad68':'#8b5734',A,-a+.3)
  }
  ball(b,u,v,y+.105,.062,.026,.05,IVORY,A)
  ball(b,u+.002,v,y+.126,.037,.012,.028,'#eea527',A)
  for(let i=0;i<4;i++)disc(b,u-.049+i*.017,v+.018+i*.01,y+.117,.017,.009,.017,'#698735',A)
 }
 function overhead(r){
  const [name,u,v,lc]=r.a,b=block(r);b.headerB197=true
  // a18 has six stations. Its first counter already serves kitchens 1 and 2.
  const boards=stalls[name],n=boards.length,span=n===2?3.388:3.025
  const w=span/n-.041,h=w*.2,y=2.095 // frontHeader1971 · below the common 2.45 m lintel
  for(let i=0;i<n;i++){
   const uc=u+(i-(n-1)/2)*span/n
   box(b,uc,v-.03,y-h/2-.019,w+.036,h+.038,.06,CHAR)
   box(b,uc,v+.003,y-h/2-.014,w+.03,.008,.005,GOLD,NEAR)
   art(b,boards[i],uc,v+.005,y,w,h)
  }
  box(b,u,v-.04,3.259,span,.063,.063,CHAR)
  for(const s of [-1,1]){
   box(b,u+s*span*.32,v-.04,y+h*.5+.019,.026,3.974-y-h*.5-.019,.022,CHAR)
  }
 }
 function kiosk(r){
  const [u,v,y]=r.a,b=block(r,u,v,.64,.42,0,1.64)
  box(b,u,v-.072,0,.46,.04,.34,CHAR)
  box(b,u,v-.072,.04,.16,.80,.12,'#333436')
  box(b,u,v-.072,.84,.50,.78,.14,'#302f31')
  box(b,u,v-.072,1.605,.503,.018,.145,GOLD,NEAR)
  for(const s of [-1,1]){
   box(b,u+s*.226,v-.002,.967,.012,.586,.007,GOLD,NEAR)
   box(b,u,v-.002,y+s*.287-.005,.44,.009,.007,GOLD,NEAR)
  }
  box(b,u+.12,v+.028,.86,.18,.116,.06,'#3b3b3c',NEAR)
  box(b,u+.12,v+.06,.909,.139,.029,.008,'#171718',NEAR)
  add(b,'box.glow',u+.168,v+.066,.908,.018,.012,.004,'#8ae3b9',NEAR)
  box(b,u-.115,v,.909,.178,.019,.008,'#181819',NEAR)
  art(b,'B1_푸드홀_키오스크화면',u,v+.003,y,.44,.56)
 }
 const cream=records.filter(r=>r.k==='menu'&&r.id==='B1-07').sort((a,b)=>b.x-a.x)
 function menu(r){
  if(r.id!=='B1-03'&&r.id!=='B1-07')return
  const b=block(r),fish=r.id==='B1-03',w=fish?3.15:min(1.786,r.L-.105),h=w/(fish?7:2.5),u=r.L*.5,v=.072,y=fish?2.225:2.341
  b.headerB197=true;box(b,u,v-.026,y-h*.5-.017,w+.037,h+.034,.052,CHAR)
  box(b,u,v+.002,y-h*.5-.012,w+.026,.008,.003,GOLD,NEAR)
  for(const s of [-1,1])box(b,u+s*w*.343,.018,1.899,.03,y-1.899,.037,'#484440')
  art(b,fish?'B1_수산_전광띠':'B1_CREMOLLE_메뉴판'+(cream.indexOf(r)+1),u,v+.004,y,w,h)
 }
 function low(r){
  const b=block(r),{L,D}=r,n=max(2,floor(L/.212)),pitch=(L-.085)/n
  for(let j=0;j<n;j++){
   const u=.0425+(j+.5)*pitch
   for(const side of [-1,1]){
    const v=D*(side>0?.86:.14)
    if(r.id==='B1-08')loaf(b,u,v,.55,pitch*.894,D*.233,.083,pick(['#cc8f4a','#b56c32','#cf8344']))
    else {
     const slot=(j+(side>0?3:0))%16
     disc(b,u,v,.55,.128,.117,.128,pantry[slot][2],ALL)
     disc(b,u,v,.667,.131,.017,.131,GOLD,NEAR)
     panel(b,'panel.matte.stock',u,v+side*.065,.578,.087,.072,slot,A,side>0?0:PI)
    }
    if(j%3===1)retailTag(b,u,D*(side>0?1:0)+side*.007,.495,r.id==='B1-08'?9:19,side,.093)
   }
  }
  for(let j=0;j<n-1;j++){
   const u=.0425+(j+1)*pitch
   if(r.id==='B1-08')cake(b,u,D*.5,.77,.173,j)
   else add(b,'box.matte.stock',u,D*.5,.77,pitch-.025,.174,.17,WHITE,ALL,0,0,(j+8)%16)
  }
 }
 const populate={
  wine,island,rack,row,fruit,menu,stall:overhead,plate:dishes,kiosk,low,chest:chilled,case:showcase,
  bar:r=>{
   const b=block(r)
   bottle(b,r.L*.5,.2,1.04,2,0)
   for(let j=0;j<4;j++)bottle(b,r.L*.12+j*.09,.16,1.04,j,0,false,1.045)
  },
  pos:r=>{const [u,v,y]=r.a;art(block(r),'B1_마켓_POS화면',u,v,y,.295,.206)},
  bread:r=>{const [a,e,v,y,d,h,c]=r.a;loaf(block(r),(a+e)/2,v,y,e-a,min(.171,d*1.84),h,c)},
  basket:r=>{
   const [a,e,v,y,s]=r.a,n=max(1,floor((e-a)/.145)),w=(e-a)/n,b=block(r)
   for(let i=0;i<n;i++)for(let j=0;j<3;j++)add(b,'box.matte.stock',a+w*(i+.5),v-(j+.5)*.138,.36,w-.01,.123,.129,WHITE,ALL,0,0,(i+s)%16)
  }
 }
 // West/east matching bar seats in the existing wall bays. Walking
 // strips are kept clear along both ends instead of adding islands.
 function bar195(x,z,nx,n) {
  const b=block({x,z:z+nx*1.2,ax:0,az:-nx,L:2.4,D:1.58},1.2,.65,2.4,1.93,0,1.3)
  const edge='#59412e',metal='#423a34'
  box(b,1.2,.633,.705,2.30,.043,.585,edge)
  box(b,1.2,.633,.748,2.30,.027,.585,'#d1ad82')
  box(b,1.2,.924,.75,2.30,.008,.005,GOLD,NEAR)
  for(const u of [.43,1.97]){
   box(b,u,.633,0,.37,.025,.42,metal,NEAR)
   box(b,u,.633,.025,.085,.68,.085,metal)
   box(b,u,.633,.68,.17,.025,.265,edge,NEAR)
  }
  for(let i=0;i<n;i++){
   const u=1.2+(i-(n-1)*.5)*.725
   disc(b,u,1.25,0,.35,.021,.35,metal,NEAR)
   box(b,u,1.25,.02,.061,.39,.061,metal,NEAR)
   disc(b,u,1.25,.41,.379,.022,.379,edge,NEAR)
   disc(b,u,1.25,.432,.394,.053,.394,'#79624f',NEAR)
   box(b,u,1.25,.405,.35,.075,.35,'#79624f',F)
  }
  qa.seats195.push({x,z,nx,n,depth:1.45,spacing:.725,tableY:.775,stoolY:.485})
 }
 qa.seats195=[]
 if(!stat.r1910)for(const nx of [-1,1])for(const [z,n] of [[-25.4,3],[-21.9,3],[-18.4,2]])bar195(300-25*nx,z,nx,n)

 for(const r of records)populate[r.k](r)
 // R19.7 B1 sealed insulating back above the deli rail, one panel per case.
 const backs197=new Set()
 for(const r of records)if(r.k==='row'&&r.id==='B1-17'&&r.a[8]==='cooler'&&r.D===.84&&r.L===1.76&&!backs197.has(r.x)){
   backs197.add(r.x)
   box(block(r,r.L*.5,-.049,r.L,.063,1.10,2.11),r.L*.5,-.049,1.1,r.L,1.01,.063,'#D1C5B2')
 }
 qa.backs197=backs197.size

 const update197=project197()
 for(const s of streams.values())if(s.lists.some(q=>q.mask&A))stream(s)
 if(qa.wine.collisions||Object.keys(qa.art).length+(stat.artKeys?.length||0)!==13)throw Error('B1 진열 검사 '+JSON.stringify(qa))
 qa.blocks=blocks.length;qa.instances=Array.from(streams.values()).reduce((x,s)=>x+s.n,0)
 qa.ms=round(performance.now()-t0)
 return {update,dispose(){for(let a of parts197)a.dispose();composed.clear();kit.dispose();for(const g of Object.values(custom))g.dispose();streams.clear();blocks.length=0}}
}
installMarket19.signs=rows=>rows.map(r=>{
 if(['B1-14','B1-15'].includes(r.room))return r
 const shift=([x,y,z,...rest])=>[x,Math.max(3.29,2.891+rest[3]*.5),z,...rest]
 return {...r,logo:shift(r.logo),food:shift(r.food)}
})
G.installMarket19=installMarket19
})(globalThis);


;globalThis.anchorsB1v21=["KIOSK","POS","CREME1","CREME2","CREME3","MENU1","MENU2","MENU3","MENU4","MENU5","MENU6","MENU7","MARINE","BUN__BRICK_로고","BUN__BRICK_음식사진","CAVELIAN_로고","CAVELIAN_음식사진","CRÉMOLLE_로고","CRÉMOLLE_음식사진","노을_마당_로고","노을_마당_음식사진","도롱_분식_로고","도롱_분식_음식사진","면가락_칼국수_로고","면가락_칼국수_음식사진","무쇠솥_곰탕_로고","무쇠솥_곰탕_음식사진","물비늘_수산_로고","물비늘_수산_음식사진","밀결_베이커리_로고","밀결_베이커리_음식사진","보드레_과자점_로고","보드레_과자점_음식사진","붉은등_반점_로고","붉은등_반점_음식사진","사테라_쌀국수_로고","사테라_쌀국수_음식사진","오늘찬_델리_로고","오늘찬_델리_음식사진","유즈나미_라멘_로고","유즈나미_라멘_음식사진","푸른장_신선마켓_로고","푸른장_신선마켓_음식사진","한상마루_푸드홀_로고","한상마루_푸드홀_음식사진","해돋이_마당_로고","해돋이_마당_음식사진","빨간솥떡볶이_간판","바다꼬치어묵_간판","조각화덕피자_간판","쫀득핫도그_간판","과일한잔_간판","동글버블티_간판","바삭크로플_간판","꼬치명가소떡소떡_간판","황금닭강정_간판","한줄김밥_간판","만두한판_간판","젤라토하루_간판","츄로스바_간판","문어방타코야키_간판","빨간솥떡볶이_메뉴","바다꼬치어묵_메뉴","조각화덕피자_메뉴","쫀득핫도그_메뉴","과일한잔_메뉴","동글버블티_메뉴","바삭크로플_메뉴","꼬치명가소떡소떡_메뉴","황금닭강정_메뉴","한줄김밥_메뉴","만두한판_메뉴","젤라토하루_메뉴","츄로스바_메뉴","문어방타코야키_메뉴","따끈붕어빵_간판","따끈붕어빵_메뉴","꿀호떡방_간판","꿀호떡방_메뉴"];
