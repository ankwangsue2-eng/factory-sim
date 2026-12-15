// Reuse the live department shell/site and the selected storey. Only the
// crossing surfaces receive a local clipping plane. No stencil or per-frame CSG.
// The sloped weather rim descends beyond the southern edge of the 17F slab.
// Its inward glazing is only useful outside. Remove its two returns from
// this section's draw index, without altering any original facade vertices.
function cutGlazing17(source,base,south){
 const p=source.attributes.position,index=[]
 for(let i=0;i<p.count;i+=3){
  const bottom=Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))
  const z=Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))
  if(bottom>=base-.001&&z> -south+.002)continue
  index.push(i,i+1,i+2)
 }
 const clipped=source.clone();clipped.setIndex(index);return clipped
}
// R18. The top plane removes the next slab. Only tagged wall assemblies
// respond to the bearing. Furniture never supplies lid triangles.
function sectionWorld12(C,floor){
 const base=window.JYP_DATA.levels[floor-1],height=C.section12.cut
 const minY=floor>7?Math.min(...sectionFloors12[floor-1].plate.flat().map(q=>q[1])):-12
 const midY=(minY+78)*.5
 const view=globalThis.FLOORVIEW.section18(base+1.2),enabled={value:1}
 const stats={walls:0,faces:[0,0,0,0],furniture:0,hanging:0,columns:0,ceiling:height,front:1.2,rear:3.6,objectLimit:Math.min(base+3.4,height-.2),objectLids:0}
 const shell=building.root,room=new T.Plane(new V(0,-1,0),height),outer=room.clone()
 const glaze=building.wallMeshes[4],uncut=glaze.geometry
 const reduced=floor===17?cutGlazing17(uncut,base,Math.min(...sectionFloors12[16].plate.flat().map(q=>q[1]))):null
 const cut=[room],wall=[outer],surfaces=new Set(),mask=new Map(),changed=new Map()
 const remember=o=>{if(o&&!mask.has(o))mask.set(o,o.visible)}
 for(const o of [cin11.street.scene,cin11.deck.scene,ambient,sun]){remember(o);o.visible=false}

 // Groups 1..4 are fixed outward normals (+X,+Z,-X,-Z). For interior
 // partitions use their own room centre, never the changing orbit target.
 const group=(x,y,a,cx=40,cy=midY)=>{
  let nx=Math.sin(a),nz=Math.cos(a)
  if((x-cx)*nx+(cy-y)*nz<0){nx=-nx;nz=-nz}
  return globalThis.FLOORVIEW.wallGroup(nx,nz)
 }
 const radial=(x,y)=>globalThis.FLOORVIEW.wallGroup(x-40,midY-y)
 const normal={E:1,S:2,W:3,N:4}
 function code(o,layer,b,d,c){
  const data=o.userData,tag=data.wall18
  if(data.cabin18||data.stair18||data.column18||data.row||data.articulated||data.cinemaSeat||layer.endsWith('Lid')){
   if(data.column18)stats.columns++
   return 0
  }
  if(b.max.y<=base+1.199||b.min.y>=height)return 0
  const x=c.x,y=-c.z,high=layer==='high'&&floor===2
  const facing=o.rotation.y+(data.block&&o.scale.x<o.scale.z?Math.PI/2:0)
  let side
  if(normal[tag])side=normal[tag]
  else if(tag?.a!=null)side=group(tag.x,tag.y,tag.a,tag.cx,tag.cy)
  else if(tag)side=group(x,y,facing)
  // Glazing returns and the narrow bronze pilasters of the main lobby.
  else if(layer==='entry'&&data.block&&d.y>1.7&&Math.abs(Math.abs(x-40)-5)<.41)
   side=x<40?3:1
  else if((layer==='low'||layer==='high')&&data.block&&d.y>3.3&&Math.min(d.x,d.z)<.2&&y>13&&y<46)
   side=group(x,y,facing)
  else if(layer==='main'&&data.block&&Math.abs(x-49.92)<.055&&y>=13&&y<=36.4&&d.x<.09&&b.max.y>=2.6)side=1
  else if(layer==='main'&&data.block&&d.y>3.5&&y>10&&y<=12&&Math.min(d.x,d.z)<.2)side=group(x,y,facing)
  if(side){
   stats.walls++;stats.faces[side-1]++
   return (high?16:0)+side
  }
  // Stacked auditorium seating, steel stair flights, projection booths
  // and screen surrounds follow the ceiling of the selected storey.
  if((layer==='main'||layer==='low'||layer==='high')&&
      (y>=12.8&&x>=22.3&&x<50.5||layer==='high'&&x>=50&&y>=12.7&&y<=37.7))return 0
  if(!data.block&&o.geometry.type!=='PlaneGeometry'&&o.geometry.type!=='CylinderGeometry'&&o.geometry.type!=='SphereGeometry')return 0
  const top=b.max.y-base,lo=b.min.y-base
  if(lo>2.2&&d.y<1.55&&Math.max(d.x,d.z)>.35){
   stats.hanging++
   return 12+radial(x,y)
  }
  if(top>2.2&&lo<3.4){
   stats.furniture++
   return 8+radial(x,y)
  }
  return 0
 }
 C.section18={code,group}
 // One byte per vertex. The first pass packs the ID into both LODs.
 // The second handles the cafe and yard, which own pre-indexed meshes.
 function liveTags(o){
  const g=o.geometry,p=g.attributes.position
  if(g.attributes.fvw)return true
  if(!g.attributes.finish12&&!g.attributes.finishYard)return false
  const ids=new Uint8Array(p.count)
  if(g.attributes.finish12){
   const front=40+4*(floor-4)
   for(let i=0;i<p.count;i++){
    const y=-p.getZ(i),x=p.getX(i),z=p.getY(i)-base
    if(z<.001)continue
    // Shared shell of the active terrace. Fixed floors underneath stay intact.
    if(Math.abs(y-front)<.13&&x>22.39&&x<46.1)ids[i]=2
    else if(Math.abs(y-62)<.16)ids[i]=4
    else if(Math.abs(x-22.5)<.15||floor===4&&Math.abs(x-29.6)<.09&&y>42&&y<52)ids[i]=3
    else if(Math.abs(x-46)<.15)ids[i]=1
   }
  }else{
   // The tree canopy starts above 3.4 m. Fit the entire tree to that
   // envelope in section view while keeping its planter and roots fixed.
   const targets=new Float32Array(p.count)
   for(const [a,b] of o.userData.roof13?.treeRanges||[]){
    let hi=-Infinity
    for(let j=a;j<b;j++)hi=Math.max(hi,p.getY(j))
    if(hi<=base+2.2)continue
    ids.fill(8+radial(p.getX(a),-p.getZ(a)),a,b)
    if(hi>stats.objectLimit){
     const root=base+.6,r=(stats.objectLimit-root)/(hi-root)
     for(let j=a;j<b;j++)if(p.getY(j)>root)targets[j]=root+(p.getY(j)-root)*r
     stats.crowns=(stats.crowns||0)+1
    }
   }
   g.setAttribute('treeY18',new T.BufferAttribute(targets,1))
  }
  g.setAttribute('fvw',new T.BufferAttribute(ids,1))
  return true
 }
 const original=new Map()
 function patch(m,name,fn){
  if(original.has(m))return
  const before=m.onBeforeCompile,cache=m.customProgramCacheKey,key=cache.call(m)
  original.set(m,{before,cache})
  m.onBeforeCompile=function(sh,r){before.call(this,sh,r);fn(sh)}
  m.customProgramCacheKey=()=>key+'|section18-'+name
  m.needsUpdate=true
 }
 function uniforms(sh){
  sh.uniforms.s18Scale=view.W.U.fvS
  sh.uniforms.s18Base={value:base}
  sh.uniforms.s18On=enabled
 }
 const header=`
  uniform vec4 s18Scale;
  uniform float s18Base,s18On;
  float s18Side(float dir){
   return dir<1.5?s18Scale.x:dir<2.5?s18Scale.y:dir<3.5?s18Scale.z:s18Scale.w;
  }
 `
 function packShader(sh,trees=false){
  uniforms(sh)
  sh.vertexShader=header+(trees?'attribute float treeY18;\n':'')+'attribute float fvw; varying vec2 s18Mask;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   s18Mask=vec2(0.);
   if(s18On>.5&&fvw>.5){
    float k=floor((fvw-1.)*.25);
    float scale=s18Side(fvw-4.*k);
    float datum=s18Base+(k==4.?1.:0.);
    ${trees?'if(treeY18>0.)transformed.y=treeY18;':''}
    float h=transformed.y-datum;
    if(k==0.||k==4.){
     if(h>1.2)transformed.y=datum+1.196+mix(.004,2.404,scale)*(min(h,3.6)-1.2)/2.4;
    }else if(k==2.){
     s18Mask=vec2((1.-scale)*.70,h);
    }else if(scale<.5)s18Mask.x=2.;
   }
  `)
  sh.fragmentShader='varying vec2 s18Mask;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18Mask.x>1.||s18Mask.y>3.4001)discard;
   if(s18Mask.x>0.&&s18Mask.y>1.2){
    vec3 grain193=fract(floor(gl_FragCoord.xyx)*vec3(.1031,.1030,.0973)); grain193+=dot(grain193,grain193.yzx+33.33); float pattern=fract((grain193.x+grain193.y)*grain193.z);
    if(pattern<s18Mask.x)discard;
   }
  `)
 }
 // The exterior batch spans all storeys. Cutting its upper triangles by
 // fragment height avoids squeezing an entire facade into one floor.
 function facadeShader(sh){
  uniforms(sh)
  sh.uniforms.s18Centre={value:new T.Vector2(18-midY,78-midY)}
  sh.vertexShader='varying vec3 s18World;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 s18p=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    s18p=instanceMatrix*s18p;
   #endif
   s18World=(modelMatrix*s18p).xyz;
  `)
  sh.fragmentShader=header+'uniform vec2 s18Centre; varying vec3 s18World;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(s18On>.5&&s18World.y>s18Base+1.2){
    vec2 d=(s18World.xz-vec2(300.,s18Centre.x))/vec2(36.,s18Centre.y);
    float s=abs(d.x)>abs(d.y)?(d.x>0.?1.:3.):(d.y>0.?2.:4.);
    if(s18World.y>s18Base+1.2+2.4*s18Side(s))discard;
   }
  `)
 }
 // Mask only the surveyed wells in the site grass, the plinth bottom
 // and the contact-shadow sheet. All three revert on exit from this floor.
 let span193=null
 function siteSpan193(){
  // Intersections of the original 300-vertex contour with horizontal rows.
  // A texel stores both ends of each linear interval. No scene-sized mask.
  const outline=window.JYP_DATA.outer,a=new Float32Array(2048*4)
  for(let i=0;i<2048;i++){a[4*i]=a[4*i+2]=100;a[4*i+1]=a[4*i+3]=-100}
  for(let i=0;i<outline.length;i++){
   let [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
   if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
   if(v===y)continue
   for(let j=Math.ceil((y+12)*20);j<=Math.floor((v+12)*20);j++){
    const X=x+(u-x)*(j/20-12-y)/(v-y),idx=4*j
    a[idx]=Math.min(a[idx],X);a[idx+1]=Math.max(a[idx+1],X)
   }
  }
  for(let i=0;i<2047;i++){a[4*i+2]=a[4*i+4];a[4*i+3]=a[4*i+5]}
  const m=new T.DataTexture(a,2048,1,T.RGBAFormat,T.FloatType)
  m.minFilter=m.magFilter=T.NearestFilter;m.needsUpdate=true
  return m
 }
 function wells(){
  if(floor>3)return
  const cuts=typeof lifts18==='undefined'?[]:lifts18.footprints(floor+'F').map(a=>new T.Vector4(...a))
  if(!cuts.length)return
  for(const name of ['Ground • west road • plinth','Plinth shadow']){
   const o=S.getObjectByName(name)
   if(!o)continue
   const lawn193=name==='Ground • west road • plinth'
   if(lawn193)span193=siteSpan193()
   patch(o.material,'well193'+(+lawn193)+'/'+cuts.length,sh=>{
    if(lawn193){
     sh.uniforms.span193={value:span193}
     sh.fragmentShader='uniform highp sampler2D span193;\n'+sh.fragmentShader
    }
    sh.uniforms.s18Rects={value:cuts}
    sh.vertexShader='varying vec2 s18XZ; varying float s19Height;\n'+sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+'\ns18XZ=(modelMatrix*vec4(position,1.)).xz;s19Height=(modelMatrix*vec4(position,1.)).y;\n')
    sh.fragmentShader='varying vec2 s18XZ; varying float s19Height; uniform vec4 s18Rects['+cuts.length+'];\n'+sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,s=>s+`
     ${lawn193?`
     // The lawn is only 5 cm below the foyer. Keep it outside the slab.
     vec2 c19=vec2(s18XZ.x-260.,18.-s18XZ.y);
     if(abs(s19Height+.05)<.002 && c19.y>=-11.95 && c19.y<78.
        && (abs(c19.x-40.)>=5. || c19.y>=4.)){
      float j19=(c19.y+12.)*20.;
      vec4 slice19=texelFetch(span193,ivec2(int(j19),0),0);
      vec2 ends19=mix(slice19.xy,slice19.zw,fract(j19));
      if(c19.x>=ends19.x && c19.x<=ends19.y)discard;
     }
     `:''}
     for(int i=0;i<${cuts.length};i++){
      vec4 r=s18Rects[i];
      if(all(greaterThanEqual(s18XZ,r.xy))&&all(lessThanEqual(s18XZ,r.zw)))discard;
     }
    `)
   })
  }
  stats.wells=cuts.length
 }
 const bounds=[]
 for(const o of shell.children){
  remember(o)
  const g=o.geometry
  if(!g)continue
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.push([o,o.isInstancedMesh?-5:g.boundingBox.min.y,o.isInstancedMesh?99:g.boundingBox.max.y])
 }
 const facades=new Set()
 // The entrance soffit is coplanar with the second floor's +6.000 slab.
 const woodTop14=floor===2?[new T.Plane(new V(0,-1,0),base-.003)]:floor===1?[new T.Plane(new V(0,-1,0),5.59)]:null
 function switchMat(m,planes){
  if(m.clippingPlanes===planes)return
  if(!changed.has(m))changed.set(m,[m.clippingPlanes,m.clipShadows])
  m.clippingPlanes=planes;m.clipShadows=true;m.needsUpdate=true
 }
 function init(){
  wells()
  const chairs=new Set(C.chairBatches.map(b=>b.mesh))
  C.scene.traverse(o=>{
   if(!o.material||!o.geometry||o.isSkinnedMesh||chairs.has(o)||o.geometry.attributes.guestHead)return
   for(let p=o;p&&p!==C.scene;p=p.parent)if(p.userData.cabin18||p===C.liftGroup14)return
   const marked=liveTags(o)
   for(let m of [].concat(o.material)){
    if(!m.isShaderMaterial||m.clipping)surfaces.add(m)
    if(marked){
     const trees=!!o.geometry.attributes.treeY18
     patch(m,trees?'yard':'packed',sh=>packShader(sh,trees))
    }
   }
  })
  for(const [o,lo,hi] of bounds)if(lo<height&&hi>base+1.2&&o.material){
   for(const m of [].concat(o.material))if(!m.isShaderMaterial)patch(m,'outer',facadeShader)
  }
 }
 function sync(result){
  const outdoor=['a','b','d','s1','s2','s3','g'].includes(result.referenceKey)
  if(reduced)glaze.geometry=outdoor?uncut:reduced
  C.photoExterior=outdoor;C.scene.visible=!outdoor;cin11.deck.scene.visible=outdoor||floor>7;C.cameraRef=result.referenceKey
  const cutAway=!result.inside&&!result.lid
  enabled.value=cutAway?1:0
  C.cutHeight=cutAway?height:Infinity
  for(let m of surfaces)switchMat(m,cutAway?cut:null)
  for(let [o,lo,hi] of bounds){
   const atrium=building.wallMeshes.slice(1,4).includes(o)||['inn','Courtyard.lights','Courtyard.halo'].includes(o.name)
   o.visible=outdoor?mask.get(o)&&!(result.referenceKey==='d'&&lo>35):!atrium&&mask.get(o)&&lo<height
   if(woodTop14&&o.name==='wood')switchMat(o.material,outdoor?null:floor===1&&(!result.inside||result.lid)?wall:woodTop14)
   else if(o.visible&&hi>height)for(let m of [].concat(o.material))facades.add(m)
  }
  outer.constant=result.inside&&floor===1?6:result.referenceKey&&floor>7?base+4.18:height
  if(result.referenceKey==='d')outer.constant=35.03
  for(let m of facades)switchMat(m,outdoor&&result.referenceKey!=='d'?null:wall)
  R.localClippingEnabled=true
 }
 function free(){
  span193?.dispose()
  if(reduced){glaze.geometry=uncut;reduced.dispose()}
  for(let [o,v] of mask)o.visible=v
  for(let [m,[p,shadow]] of changed){m.clippingPlanes=p;m.clipShadows=shadow;m.needsUpdate=true}
  // r147 retains the latest material uniforms when a previous program is
  // revisited. 1F -> 2F -> 1F otherwise reuses 32 well rectangles with a
  // 34-slot program. Release only the patched program bindings. Textures,
  // geometry and the source material stay alive for the next scene.
  for(let [m,{before,cache}] of original){
   m.onBeforeCompile=before;m.customProgramCacheKey=cache
   m.dispose();m.needsUpdate=true
  }
  original.clear()
  R.localClippingEnabled=false;R.shadowMap.needsUpdate=true
  building.night(state.light)
 }
 return {base,height,sync,free,init,stats,update:view.update,info:view.info,busy:view.busy}
}
function staff12(C){
 const staff=[]
 function add(x,y,h,yaw,id){
  const root=makePerson(T,{id,coat:0x1f2a44,trousers:0x1e1f22,shadowY:.02,scale:.98})
  root.position.set(x,h,-y);root.rotation.y=yaw;C.add(root,true)
  let e={root,x,y,h,yaw};staff.push(e);return e
 }
 C.layer('main');add(48,12.82,0,0,6)
 C.layer('low');C.snackStaff=[add(56.35,14.2,0,-Math.PI/2,10),add(56.35,16.5,0,-Math.PI/2,6)]
 C.layer('high');add(48,36.96,7,Math.PI,10) // R19 #6. Same usher, 820 mm behind the relocated reader.
 C.staff12=staff
 C.staffView=(camera,span,t)=>{
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)),s=new T.Sphere(new V(),1.5)
  staff.forEach(({root},j)=>{
   s.center.copy(root.position);root.visible=span<40&&f.intersectsSphere(s)
   if(root.visible&&(j===0||j===3))root.setPose({time:t,speed:0,distance:0,look:Math.sin(.56*t+j)*.25})
  })
 }
}

// Static environment colour + depth are refreshed only on view changes.
// A paused or moving viewpoint still uses the very same exterior render tree.
// R19.4. Only the levels above the podium lose their continuous shell.
// Draw the actual plates and connecting galleries in a single depth-tested
// batch. Always read the clean site cache, never the layer just painted.
function volume194(C,bg){
 const selected=C.floor12
 if(!(selected>8&&selected<=17))return null
 // Cached survey only. The runtime loads no other furnished storey.
 const outlines=[{"h":34.7,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.22,6.1],[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20.01,23.72],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.85,18.26],[21.14,17.38],[21.83,15.67],[22.23,14.83],[22.67,14.02],[23.15,13.23],[24.22,11.72],[24.81,11.01],[25.42,10.32],[26.75,9.03],[28.19,7.87],[28.95,7.35],[29.73,6.85],[31.12,6.1],[8.78,6.1],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":38.9,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.05,22.8],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.61,19.15],[20.85,18.26],[21.14,17.38],[21.47,16.52],[21.93,15.45],[5.04,15.45],[4.62,17.39],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]],[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]]},{"h":43.1,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.98,23.4],[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.02,23.4],[4.01,23.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":47.3,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,30],[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,30],[4,30],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":51.5,"plate":[[[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,36.5],[60,36.5],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[46.72,61.74],[46.72,77.79]],[[32,61.65],[28.32,61.24],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,36.5],[4,36.5],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[30.76,77.6],[33.28,77.79],[33.28,61.75]]],"bridges":[]},{"h":55.7,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,42.05],[60,42.05],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[31.08,61.56],[28.32,61.24],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,42.05],[4,42.05],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[]},{"h":59.9,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,47.55],[60,47.55],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.07,61.32],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,47.55],[4,47.55],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":64.1,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,52.7],[60,52.7],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[47.39,61.7],[44.62,61.88],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,52.7],[4,52.7],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":68.3,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,57.75],[59.79,57.75],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[48.31,61.62],[44.62,61.88],[41.85,61.98],[40,62],[37.53,61.96],[35.69,61.89],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.21,57.75],[4,57.75],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":72.5}]
 const pos=[],uv=[],ix=[],storeys=[]
 function point(x,y,h,t,n){pos.push(x,h,-y);uv.push(t,n)}
 function lift(loop,lo,hi){
  const path=loop.map(([x,y])=>new T.Vector2(x,y))
  const faces=T.ShapeUtils.triangulateShape(path,[])
  const off=pos.length/3
  for(const q of path)point(q.x,q.y,hi,-1,1)
  for(const [i,j,k] of faces)ix.push(off+i,off+j,off+k)
  for(let j=0;j<path.length;j++){
   const p=path[j],q=path[(j+1)%path.length],dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)
   if(L<.0001)continue
   const a=pos.length/3,n=Math.abs(dx)/L
   point(p.x,p.y,lo,0,n);point(q.x,q.y,lo,0,n)
   point(q.x,q.y,hi,hi-lo,n);point(p.x,p.y,hi,hi-lo,n)
   ix.push(a,a+1,a+2,a,a+2,a+3)
  }
 }
 for(let k=8;k<selected;k++){
  const s=outlines[k-8],lo=s.h,hi=outlines[k-7].h
  for(const poly of [...s.plate,...s.bridges])lift(poly,lo,hi-(k===selected-1?.028:0))
  storeys.push({level:k,y:lo,next:hi,plates:s.plate.length,bridges:s.bridges.length})
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('course',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeBoundingSphere()
 const m=new T.ShaderMaterial({
  uniforms:{unshaded194:bg},depthWrite:true,depthTest:true,side:T.DoubleSide,
  vertexShader:'attribute vec2 course; varying vec2 band; void main(){band=course;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   uniform highp sampler2D unshaded194;
   varying vec2 band;
   void main(){
    vec4 ground=texelFetch(unshaded194,ivec2(gl_FragCoord.xy),0);
    float px=max(fwidth(band.x),0.0001);
    float w=clamp(0.026/px,1.28,1.55);
    float seam=1.-smoothstep(w-.48,w+.48,band.x/px);
    bool cap=band.x<0.;
    vec3 glass=cap?vec3(.192,.481,.680):mix(vec3(.060,.255,.434),vec3(.094,.384,.637),band.y);
    float body=cap?.20:.23;
    float rule=cap?0.:seam*.48*smoothstep(1.5,5.,4.20/px);
    vec3 ink=vec3(.032,.119,.196);
    float a=body+(1.-body)*rule;
    vec3 coat=mix(glass*body,ink,rule);
    vec3 rgb=coat+ground.rgb*ground.a*(1.-a);
    float opacity=a+ground.a*(1.-a);
    // The final screen uses premultiplied sRGB over the CSS background.
    gl_FragColor=linearToOutputTexel(vec4(rgb*opacity,opacity));
   }`
 })
 const o=new T.Mesh(g,m)
 o.name='R19.4 • storeys below section'
 o.renderOrder=-990;o.castShadow=o.receiveShadow=false
 C.scene.add(o)
 C.shell194={selected,storeys,triangles:ix.length/3}
 return {mesh:o,free(){o.removeFromParent();g.dispose();m.dispose()}}
}


function environmentCache12(W,C,rig){
 let lower194=null
 let cell=null,backdrop=new T.Scene(),saved=[],previous=null
 const mat=fullPlane(backdrop,{bg:{value:null},zz:{value:null}},'varying vec2 v;uniform sampler2D bg;uniform highp sampler2D zz;void main(){gl_FragColor=linearToOutputTexel(texture2D(bg,v));gl_FragDepth=texelFetch(zz,ivec2(gl_FragCoord.xy),0).x;}')
 mat.depthWrite=true;mat.depthTest=true;mat.depthFunc=T.AlwaysDepth
 return {
  paint(camera,refresh,photo){
   if(!cell||cell.width!==rt.width||cell.height!==rt.height){
    cell?.dispose();cell=new T.WebGLRenderTarget(rt.width,rt.height,{depthTexture:new T.DepthTexture(rt.width,rt.height)})
    cell.texture.encoding=T.sRGBEncoding
    mat.uniforms.bg.value=cell.texture;mat.uniforms.zz.value=cell.depthTexture;refresh=true
   }
   if(C.floor12>8){
    if(!lower194)lower194=volume194(C,mat.uniforms.bg)
    if(lower194)lower194.mesh.visible=!photo&&!C.cameraRef
   }
   const inner=photo?cin11.deck.scene:C.scene
   if(refresh||previous!==inner){
    previous=inner
    inner.visible=false
    R.setRenderTarget(cell);R.info.reset();R.clear();R.render(W,camera)
    C.staticBatch={...R.info.render}
    inner.visible=true
   }
   R.setRenderTarget(rt);R.clear();R.info.reset()
   R.render(backdrop,screen)
   for(let child of W.children)if(child!==inner&&child!==rig&&child.visible){saved.push(child);child.visible=false}
   const color=W.background;W.background=null
   try{R.render(W,camera)}finally{
    W.background=color
    for(let q of saved)q.visible=true
    saved.length=0
   }
  },
  dispose(){lower194?.free();cell?.dispose();mat.dispose();backdrop.children[0].geometry.dispose()}
 }
}
