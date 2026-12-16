// AN'S B1 • game coordinates. Kept separate from the four unmodified parking scopes.
function createFoodHall(){
 const T=Object.create(THREE),window={},S=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,640)
 const DEPT={stat:{},debugLabels:false}, own=new Set()
 const FLOORVIEW=globalThis.FLOORVIEW,DEPT_BUILD={WALLH:1.2}
 const section18=FLOORVIEW.section18(DEPT_BUILD.WALLH)
 const started=performance.now(),times={}
 const stamp=k=>{times[k]=Math.round((performance.now()-started)*10)/10}
 /*_ASSETS_*/
 const hallTextures=data.surfaces
 /*_UNPACK_*/
 /*_MAT_*/
 /*_TEXT_*/
 /*_PIT_*/
 /*_BRAND_*/
 const dm=window.DEPT_MAT
 const quality={level:'B1',pass:false,errors:[],counts:data.counts,times}
 const light=new T.HemisphereLight(0xf4f7ff,0x8896ad,.59),sun=new T.DirectionalLight(0xffecd3,.91),rim=new T.DirectionalLight(0xbcdfff,.21)
 sun.position.set(5,8.2,-4);rim.position.set(-6,3,4)
 S.add(light,sun,rim)
 let liftsActive18
 const treadScene=new T.Scene();let gate11,treads;let poseNow=[],scaleNow=1,changed=true,rt=null,game=null,disposed=false,draws=0,base={},big,sm
 const screen=new T.Camera(),bg=new T.Scene()
 const blitter=new T.ShaderMaterial({depthWrite:true,depthTest:true,uniforms:{tex:{value:null},zbuf:{value:null},stepUV:{value:new T.Vector2()},mpp:{value:.01}},
  vertexShader:'varying vec2 at; void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tex;uniform highp sampler2D zbuf;uniform vec2 stepUV;uniform float mpp; varying vec2 at;
   // R19.2: choose one integer offset and mirror it in the depth grid.
   highp ivec2 cell19,limit19;
   float depth19(vec2 uv){
    highp ivec2 dims=textureSize(zbuf,0);
    cell19=clamp(ivec2(uv*vec2(dims)),ivec2(0),dims-1);
    limit19=min(cell19,dims-1-cell19);
    return texelFetch(zbuf,cell19,0).r;
   }
   vec2 depthPair19(vec2 step19,float z){
    highp ivec2 delta19=clamp(ivec2(round(step19)),-limit19,limit19);
    return z-vec2(texelFetch(zbuf,cell19+delta19,0).r,texelFetch(zbuf,cell19-delta19,0).r);
   }
   float section(vec2 delta,float radius,float z){
    vec2 h=depthPair19(delta,z)*639.9;
    vec2 s=clamp((h-.027*radius)/(radius*1.25),-1.,1.)*(1.-smoothstep(2.4*radius,6.*radius,abs(h)));
    return max(0.,s.x+s.y);
   }
   void main(){
    vec4 p=texture2D(tex,at);float z=depth19(at);
    if(z<.99999 && mpp<.09){
      float q=clamp(.069/mpp,1.45,9.);
      vec2 u=vec2(q,0.),v=vec2(0.,q);
      float r=mpp*q;
      float a=section(u,r,z)+section(v,r,z)+section(.707*(u+v),r,z)+section(.707*(u-v),r,z);
      a+=.45*(section(u*2.5,r*2.5,z)+section(v*2.5,r*2.5,z));
      p.rgb*=1.-vec3(.118,.113,.098)*min(a,3.45)*(1.-smoothstep(.04,.09,mpp));
    }
    gl_FragColor=linearToOutputTexel(p);gl_FragDepth=z;
   }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blitter);quad.frustumCulled=false;bg.add(quad)
 const clip=new T.Frustum(),pr=new T.Matrix4()
 function pose(p){
  if(p.length!==6||p.some(x=>!Number.isFinite(x))||p[5]<=0)throw Error('B1 시점값')
  if(p.every((x,i)=>x===poseNow[i]))return
  poseNow=p.slice()
  changed=true
 }
 let retail19
 function camera(){
  const [x,y,z,a,e,h]=poseNow,w=h*innerWidth/Math.max(1,innerHeight)
  const center=new T.Vector3(x,y,z)
  Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
  cam.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(250).add(center)
  cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  gate11?.refresh(cam,h);gate11?.serviceNight(day>0)
  clip.setFromProjectionMatrix(pr.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!game)return
  retail19?.update(cam,h,clip)
  const zoom=46/h
  for(let o of game.group.children){
    o.visible=(o.name!=='fine'||zoom>=1.4)&&(!o.geometry.boundingBox||clip.intersectsBox(o.geometry.boundingBox))
  }
  for(const m of [big,sm])if(m){
   m.visible=zoom>=(m===big?.75:1.30)
   if(m.visible&&m.userData.az!==a){orientLabels(m,a,false);m.userData.az=a}
  }
 }
 function resize(){
  if(disposed)return
  scaleNow=boot.mobile?clarity.scale:1
  const width=Math.max(1,Math.floor(R.domElement.width*scaleNow)),height=Math.max(1,Math.floor(R.domElement.height*scaleNow))
  if(!rt||rt.width!==width||rt.height!==height){
   rt?.dispose()
   rt=new T.WebGLRenderTarget(width,height,{samples:boot.mobile?0:4,depthTexture:new T.DepthTexture(width,height)})
   rt.texture.encoding=T.sRGBEncoding
   blitter.uniforms.tex.value=rt.texture
   blitter.uniforms.zbuf.value=rt.depthTexture
   blitter.uniforms.stepUV.value.set(1/width,1/height)
  }
  boot.stats.bake={width,height,samples:rt.samples,scale:scaleNow}
  changed=true
 }

// R19.5 C. Orthographic X/Y clipping in draw order. Master buffers survive
// all camera, shadow and door changes. No frame-to-frame face sampling.
const sectionCull195=(()=>{
 const stash=new WeakMap(),mvp=new T.Matrix4(),screen195=new T.Matrix4()
 function lifts(active,cam,span){
  const root=active?.root;if(!root)return
  screen195.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const e=screen195.elements
  for(const m of root.children){
   if(!m.isInstancedMesh||!m.instanceColor||!m.userData.cabin18)continue
   let entry=stash.get(m)
   if(!entry){
    const base=m.instanceMatrix.array,colors=m.instanceColor.array
    entry={base,colors,n:m.count};stash.set(m,entry)
    m.instanceMatrix.array=new Float32Array(base.length)
    m.instanceColor.array=new Float32Array(colors.length)
   }
   const b=entry.base,c=entry.colors,A=m.instanceMatrix.array,C=m.instanceColor.array,n=entry.n
   let ct=0
   for(let j=0;j<n;j++){
    const i=j*16,x=b[i+12],y=b[i+13],z=b[i+14]
    if(y< -45)continue
    let w=Math.abs(b[i])+Math.abs(b[i+2]),h=Math.abs(b[i+5]),d=Math.abs(b[i+8])+Math.abs(b[i+10])
    const r=(w+h+d)*.68+.1
    if(y+r< -1.8)continue
    if(Math.abs(e[0]*x+e[4]*y+e[8]*z+e[12])>1+r*(Math.abs(e[0])+Math.abs(e[8])))continue
    if(Math.abs(e[1]*x+e[5]*y+e[9]*z+e[13])>1+r*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9])))continue
    if(span>33&&Math.max(w*h,h*d,w*d)<Math.min(.17,(span*.0052)**2))continue
    for(let v=0;v<16;v++)A[ct*16+v]=b[i+v]
    C[ct*3]=c[j*3];C[ct*3+1]=c[j*3+1];C[ct*3+2]=c[j*3+2];ct++
   }
   m.count=ct;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
 function staticFloor(scene,cam,span){
  scene.updateMatrixWorld(true)
  const mm=screen195.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const heights=span>35,wide=span>52,far=span>85
  scene.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.userData.entries||o.geometry.groups.length||Array.isArray(o.material))return
   const g=o.geometry,p=g.attributes.position,ceramic=/ceramics|foliage/.test(o.name)
   if(!p||p.count<2800||!(/dept_B[12345]/.test(o.parent?.name)||ceramic||/food_wire/.test(o.name)))return
   let e=stash.get(g)
   if(!e){
    const count=g.index?.count||p.count
    if(g.drawRange.start!==0||isFinite(g.drawRange.count)&&g.drawRange.count!==count&&!ceramic)return
    const src=g.index?.array.slice()||Uint32Array.from({length:count},(_,i)=>i)
    const idx=new T.BufferAttribute(p.count>=65535?new Uint32Array(count):new Uint16Array(count),1)
    idx.setUsage(T.DynamicDrawUsage)
    // One immutable local box per run of 16 triangles. Indices remain
    // contiguous so all surviving runs copy without rewriting vertices.
    const hull=new Float32Array(Math.ceil(count/48)*6)
    for(let i=0,j=0;i<count;i+=48,j+=6){
     let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
     for(let k=i,end=Math.min(i+48,count);k<end;k++){
      const t=src[k],x=p.getX(t),y=p.getY(t),z=p.getZ(t)
      if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z
      if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z
     }
     hull[j]=(x0+x1)*.5;hull[j+1]=(y0+y1)*.5;hull[j+2]=(z0+z1)*.5
     hull[j+3]=(x1-x0)*.5+.002;hull[j+4]=(y1-y0)*.5+.002;hull[j+5]=(z1-z0)*.5+.002
    }
    e={src,idx,hull,shadow:o.castShadow,v:null,frame:new Float64Array(16),span:-1,ct:0}
    stash.set(g,e);g.setIndex(idx)
   }
   const {src,idx,shadow}=e
   const E=mvp.multiplyMatrices(mm,o.matrixWorld).elements,a=idx.array,wad=!!g.attributes.fvw
   o.castShadow=shadow&&span<=48
   let k=0
   if(heights&&(o.name==='fine'||ceramic&&span>46||wide&&o.name==='food_wire')){
    g.setDrawRange(0,0);return
   }
   let extra=o.castShadow?4.6:.12
   const boundX=1+extra*2/(cam.right-cam.left),boundY=1+(extra+(wad?3.25:.2))*2/span
   const frame=e.frame
   let same=span===e.span
   for(let f=0;f<16;f++)if(E[f]!==frame[f]){frame[f]=E[f];same=false}
   if(same){g.setDrawRange(0,e.ct);return}
   e.span=span
   if(span<=35){
    const H=e.hull,xx=Math.abs(E[0]),xy=Math.abs(E[4]),xz=Math.abs(E[8]),yx=Math.abs(E[1]),yy=Math.abs(E[5]),yz=Math.abs(E[9])
    for(let i=0,j=0;j<H.length;i+=48,j+=6){
     const x=H[j],y=H[j+1],z=H[j+2],rx=H[j+3],ry=H[j+4],rz=H[j+5]
     if(Math.abs(E[0]*x+E[4]*y+E[8]*z+E[12])>boundX+xx*rx+xy*ry+xz*rz||
        Math.abs(E[1]*x+E[5]*y+E[9]*z+E[13])>boundY+yx*rx+yy*ry+yz*rz)continue
     for(let q=i,end=Math.min(i+48,src.length);q<end;q++)a[k++]=src[q]
    }
    g.setDrawRange(0,k);e.ct=k
    if(k){idx.updateRange.count=k;idx.needsUpdate=true}
    return
   }
   const v=e.v??=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    v[i*2]=E[0]*x+E[4]*y+E[8]*z+E[12];v[i*2+1]=E[1]*x+E[5]*y+E[9]*z+E[13]
   }
   const face=!o.castShadow&&o.material.side===T.FrontSide
   const limit=heights?Math.min(9e-6,Math.pow((span-35)/39,2)*2.6e-6):0
   for(let i=0;i<src.length;i+=3){
    const u=src[i]*2,b=src[i+1]*2,c=src[i+2]*2
    const x=v[u],y=v[u+1],X=v[b],Y=v[b+1],U=v[c],V=v[c+1]
    if(x>boundX&&X>boundX&&U>boundX||x< -boundX&&X< -boundX&&U< -boundX||
       y>boundY&&Y>boundY&&V>boundY||y< -boundY&&Y< -boundY&&V< -boundY)continue
    const ar=(X-x)*(V-y)-(Y-y)*(U-x)
    if(face&&ar< -1.e-9)continue
    if(limit&&Math.abs(ar)<limit&&Math.max(Math.abs(X-x),Math.abs(U-x),Math.abs(Y-y),Math.abs(V-y))<.017)continue
    a[k++]=src[i];a[k++]=src[i+1];a[k++]=src[i+2]
   }
   g.setDrawRange(0,k);e.ct=k
   if(k){idx.updateRange.count=k;idx.needsUpdate=true}
  })
 }
 return {lifts,staticFloor}
})()


 function render(t=b5Time,settle=false){
  if(disposed)throw Error('B1 disposed')
  gate11?.tickWC193?.()
  changed=section18.update(poseNow[3],poseNow[5],settle)||changed
  draws++
  if(gate11?.screens.length){
   if(changed)camera()
   const near=gate11.screens.some(s=>s.o&&clip.intersectsObject(s.o))
   if(near){
    const tick=Math.floor(t*12)
    if(gate11.lastTime!==tick){
     CINEMA.project(gate11,cam,new T.Vector3(...poseNow.slice(0,3)),t,paused,true)
     gate11.lastTime=tick;changed=changed||t%6>=5||t%6<.12
    }
   }
  }
  if(changed){
   globalThis.ANSsign197.apply(S,poseNow[4],section18.W,true,settle)
   camera()
   blitter.uniforms.mpp.value=poseNow[5]/rt.height
   sectionCull195.staticFloor(S,cam,poseNow[5]);R.setRenderTarget(rt);R.info.reset();R.clear();R.render(S,cam);base={...R.info.render}
   changed=false
  }
  R.setRenderTarget(null);R.info.reset();R.clear();R.render(bg,screen)
  const movingStairs=treads&&clip.intersectsObject(treads)
  const gallery=gate11?.liftGroup14
  if(movingStairs)for(const f of gate11.hooks)f(0,t)
  if(gallery)gate11.tickLift14(t)
  liftsActive18?.tick(t)
  sectionCull195.lifts(liftsActive18,cam,poseNow[5])
  if(movingStairs||gallery||liftsActive18)R.render(treadScene,cam)
  return {base,moving:{...R.info.render}}
 }
 // The first light view only uses the surveyed walls and the original slab footprint.
 async function preview(){
  const g=new T.BoxGeometry(1,1,1),m=new T.MeshBasicMaterial({color:0x786e62})
  const list=new T.InstancedMesh(g,m,data.walls.length+1),unit=new T.Object3D()
  const mat=(i,x,y,z,a,l,h,w)=>{
   unit.position.set(x,y,z);unit.rotation.set(0,a,0);unit.scale.set(l,h,w);unit.updateMatrix();list.setMatrixAt(i,unit.matrix)
  }
  let i=0
  for(const [x,z,dx,dz,l,w,h] of data.walls)mat(i++,x,h/2,z,-Math.atan2(dz,dx),l,h,w)
  mat(i,308.65,-.15,-10.45,0,132.3,.3,162.9)
  for(let k=0;k<=i;k++)list.setColorAt(k,new T.Color(k===i?0xe4dfd3:0x775f49))
  m.color.set(0xffffff);list.frustumCulled=false
  S.add(list);camera()
  await boot.compile(R,S,cam)
  R.setRenderTarget(null);R.info.reset();R.clear();R.render(S,cam)
  boot.stats.basementPreview=performance.now();stamp('preview')
  await boot.frame()
  S.remove(list);list.dispose();m.dispose();g.dispose()
 }
 async function imageFile(raw,linear=false){
  const img=new Image()
  img.src='data:image/'+(linear?'png':'jpeg')+';base64,'+raw
  await img.decode()
  if(Math.max(img.width,img.height)>2048)throw Error('B1 텍스처 크기')
  const tex=new T.Texture(img)
  tex.encoding=linear?T.LinearEncoding:T.sRGBEncoding
  tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  own.add(tex)
  return tex
 }
 // R12 fixture field: one linear texture at the same CAD extent as the AO bake.
 function lampField(F,fixtures){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=F.size
  const ctx=canvas.getContext('2d',{alpha:false})
  const sx=F.size/F.width,sz=F.size/F.depth
  ctx.setTransform(sx,0,0,sz,-F.x*sx,-F.z*sz)
  ctx.globalCompositeOperation='lighter'
  for(const [x,z,dx,dz,l,w,power,tint,band] of fixtures){
   const color=new T.Color(tint)
   const rgb=color.toArray().map(v=>Math.round(v*255)).join(',')
   const at=k=>'rgba('+rgb+','+k*power+')'
   ctx.save()
   ctx.translate(x,z)
   ctx.rotate(Math.atan2(dz,dx))
   if(band){
    // Middle run is constant along the fixture, with a soft rolloff across it.
    const g=ctx.createLinearGradient(0,-w/2,0,w/2)
    for(const [t,k] of [[0,0],[.16,.27],[.36,.83],[.5,1],[.64,.83],[.84,.27],[1,0]])g.addColorStop(t,at(k))
    ctx.fillStyle=g;ctx.fillRect(-l/2,-w/2,l,w)
    for(const end of [-1,1]){
     const x0=end*l/2
     const cap=ctx.createRadialGradient(x0,0,0,x0,0,w/2)
     for(const [t,k] of [[0,1],[.28,.83],[.68,.27],[1,0]])cap.addColorStop(t,at(k))
     ctx.fillStyle=cap;ctx.fillRect(x0,-w/2,end*w/2,w)
    }
   }else{
    ctx.scale(l/2,w/2)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    for(const [t,k] of [[0,1],[.28,.86],[.68,.28],[1,0]])g.addColorStop(t,at(k))
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
   }
   ctx.restore()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.name='B1 · fixture illumination'
  tex.encoding=T.LinearEncoding
  own.add(tex)
  return tex
 }
 function illumination(mat,field,lamps){
  const original=mat.onBeforeCompile
  mat.onBeforeCompile=function(s,r){
   original.call(this,s,r)
   s.uniforms.uGround9={value:field}
   s.uniforms.uLamps12={value:lamps}
   s.fragmentShader='uniform sampler2D uGround9, uLamps12;\n'+s.fragmentShader.replace('#include <output_fragment>',`
     vec2 gr=(vDMpos.xz - vec2(242.5,-91.9))/vec2(132.3,162.9);
     float k9=texture2D(uGround9,vec2(gr.x,1.-gr.y)).r;
     float w9=1.-smoothstep(0.046,0.093,abs(vDMpos.y));
     vec3 contact9=mix(vec3(0.93,0.963,1.015),vec3(1.0),k9)*k9;
     outgoingLight*=mix(vec3(1.0),contact9,w9);
     vec3 pool12=texture2D(uLamps12,vec2(gr.x,1.-gr.y)).rgb;
     float surface12=smoothstep(.28,.90,vDMn.y)*(1.-smoothstep(1.48,1.92,vDMpos.y));
     float wall12=(1.-abs(vDMn.y))*(1.-smoothstep(.15,1.04,abs(vDMpos.y-2.35)));
     float green12=smoothstep(.003,.014,pool12.g-pool12.r);
     outgoingLight+=diffuseColor.rgb*pool12*max(surface12*mix(1.,k9,w9),wall12*mix(.24,1.,green12));
     #include <output_fragment>`)
  }
  mat.customProgramCacheKey=()=>mat.uuid+'-b1ground12'
 }
 async function init(){
  await preview()
  const names=['logo0','logo1','food0','food1']
  const packed=unpackFood(T,data.pack)
  const pages=Promise.all(names.map(k=>imageFile(data.pages[k])))
  const field=imageFile(data.light,true)
  const fonts=document.fonts.load('600 68px Pretendard','식품관')
  game=await packed;stamp('geometry')
  const {group,materials:M,labels,stat}=game
  S.add(group)
  makePit(-5,-CINEMA.gate14.pit);pit.position.y=5;pit.updateMatrix()
  liftsActive18=lifts18(T,"B1",treadScene,{group,pit})
  dm.patch(T,M);dm.setEnv(T,null,null,0,5)
  M.ao.opacity=.54
  const loaded=new Promise(resolve=>dm.onTexReady(resolve))
  await boot.frame()
  for(const o of group.children)if(o.geometry.attributes.position.count>3000)o.geometry.computeBoundingBox()
  const [a,b,c,d]=await pages
  const report=quality.brand=placeFoodBrands(T,S,globalThis.installMarket19.signs(data.rows),{logo:[a,b],food:[c,d]})
  quality.errors.push(...report.errors)
  await fonts
  WALLS=stat.walls18
  globalThis.surveyLower195?.('B1',WALLS,group)
  // Prepacked B1 data may precede the lintel ID fix. Locate each triangle
  // by its surveyed clear span and require every vertex above its reveal.
  {const spans195=WALLS.filter(r=>r.ya!=null),byId=new Map()
   for(const r of spans195){if(!byId.has(r.v))byId.set(r.v,[]);byId.get(r.v).push(r)}
   let faces195=0
   for(const o of group.children){
    const g=o.geometry,{position:p,fvw:t}=g.attributes
    if(!t||!p||g.index)continue
    for(let i=0;i+2<t.count;i+=3){
     const v=t.getX(i),hits=byId.get(v)
     if(!hits||v!==t.getX(i+1)||v!==t.getX(i+2))continue
     const y=Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))
     if(y<2.33)continue
     const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3
     for(const r of hits){
      const a=x-r.x,b=z-r.z
      if(Math.abs(a*r.dx+b*r.dz)>=r.L*.5+.001||Math.abs(a*r.dz-b*r.dx)>r.t*.5+.001)continue
      for(let j=i;j<i+3;j++)t.setX(j,v+(v<16?4:32))
      faces195++;break
     }
    }
   }
   quality.lintels195={spans:spans195.length,retagged:faces195}
  }
  big=labelMesh(labels.filter(l=>!l.small));sm=labelMesh(labels.filter(l=>l.small),true)
  for(const m of [big,sm])if(m)S.add(m)
  await loaded
  const shade=await field
  const {fixtures,counts}=stat.foodLights12
  const lamps=lampField({size:2048,x:242.5,z:-91.9,width:132.3,depth:162.9},fixtures)
  quality.lighting={size:lamps.image.width,fields:fixtures.length,...counts}
  illumination(M.paint,shade,lamps);illumination(M.solid,shade,lamps)
  const mats18=new Set()
  let vertices18=0
  for(const m of [...group.children,big,sm])if(m?.geometry?.attributes.fvw){
   mats18.add(m.material)
   for(const v of m.geometry.attributes.fvw.array)if(v)vertices18++
  }
  section18.attach(mats18)
  quality.cameraWalls={count:WALLS?.filter(w=>w.ya==null).length,vertices:vertices18,textQuads:DEPT.stat.fvLabels||0}
  stamp('art')
  for(const g of [T.__deptTexSet,T.__deptEnvU])for(const u of Object.values(g||{})){
    if(u?.value?.isTexture)own.add(u.value)
    if(u?.isTexture)own.add(u)
  }
  const dims=Object.values(T.__deptTexSet).map(u=>u.value.image.width)
  if(dims.length!==12||dims.some(x=>x<2||x>2048))quality.errors.push('게임 재질')
  if(ATL.over||labels.length!==data.counts.labels||stat.tris!==data.geomTriangles)quality.errors.push('게임 원형')
  let total=2
  S.traverse(o=>{if(o.isMesh)total+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
  if(total>120000+10000)quality.errors.push('삼각형 상한')
  Object.assign(quality,{total,gameTriangles:stat.tris,labels:labels.length,slots:ATL.used,overflow:ATL.over,materials:dims,pass:quality.errors.length===0})
  if(!quality.pass)throw Error(quality.errors.join(' · '))
  // All programs and images are prepared before interaction, including near detail.
  gate11=await CINEMA.gate(S,section18)
  gate11.bindWC193?.(R.domElement,()=>cam,moved=>{if(moved)changed=true;if(paused)dirty=true})
  quality.cameraWalls.cinemaPartitions=gate11.partitionCount18
  treads=gate11.scene.getObjectByName('Coupled escalators · gate')
  if(treads){
   treadScene.add(light.clone(),sun.clone(),rim.clone(),treads)
   treads.position.add(gate11.scene.position);treads.updateMatrixWorld(true)
  }
  const lift=gate11.liftGroup14
  if(lift){
   if(!treads)treadScene.add(light.clone(),sun.clone(),rim.clone())
   treadScene.add(lift);lift.position.copy(gate11.scene.position)
   lift.updateMatrixWorld(true)
  }
  quality.cinema=gate11.stats
  retail19=globalThis.installMarket19({scene:S,quality,T,stat})
  globalThis.Vending19?.(S,stat.vending19)
  camera()
  await boot.warm(R,S,cam)
  await boot.compile(R,treadScene,cam);await boot.compile(R,bg,screen);stamp('warm')
  resize();render()
  await boot.frame()
  boot.stats.basementFull=performance.now();stamp('full')
 }
 function dispose(){
  if(disposed)return
  disposed=true;gate11?.unbindWC193?.();retail19?.dispose();gate11?.free()
  for(const sc of [S,bg,treadScene]){
   sc.traverse(o=>{
    if(o.isInstancedMesh)own.add(o)
    if(o.geometry)own.add(o.geometry)
    if(o.material)for(const m of [].concat(o.material)){
     own.add(m);for(const t of Object.values(m))if(t?.isTexture)own.add(t)
    }
   })
   sc.clear()
  }
  for(const o of own)o.dispose()
  own.clear();rt?.dispose();game=null;R.renderLists.dispose()
 }
 return {level:'B1',depth:-5,capacity:0,free:0,quality,init,dispose,pose,render,resize,shot(p,t){pose(p);return render(t,true)},
  get wallBusy(){return section18.busy()},wallInfo:section18.info,
  get lifts18(){return liftsActive18},get C(){return gate11},get doorHandles(){return gate11?.doors},get draws(){return draws},get pit(){return pit},get labels(){return game?.labels},get bakeSize(){return [rt.width,rt.height,rt.samples]},
  get study(){return debugMode?{scene:S,camera:cam,group:game?.group}:null}}
}
