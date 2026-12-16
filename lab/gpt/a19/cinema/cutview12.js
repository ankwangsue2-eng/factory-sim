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
  if(data.wallSign197)return 20+(globalThis.ANSsign197.sideOf(data.signYaw197)||5)
  if(data.door195)return 0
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
   // A lintel and its facing disappear as one unit. Never compress them over a void.
   if(data.header195||b.min.y>=base+2.19&&d.y>.24&&d.y<2.55)return 4+side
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
  for(const [a,b] of o.userData.spans195||[])ids.fill(0,a,b)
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
  sh.uniforms.sign197=globalThis.ANSsign197.show
 }
 const header=`
  uniform vec4 s18Scale;
  uniform float s18Base,s18On,sign197;
  float s18Side(float dir){
   return dir<1.5?s18Scale.x:dir<2.5?s18Scale.y:dir<3.5?s18Scale.z:s18Scale.w;
  }
 `
 function packShader(sh,trees=false){
  uniforms(sh)
  sh.vertexShader=header+(trees?'attribute float treeY18;\n':'')+'attribute float fvw; varying vec2 s18Mask;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   s18Mask=vec2(0.);
   if(fvw>20.5){
    // Wall lettering, brackets and halos use the same side code on both LODs.
    if(sign197<.5 || (s18On>.5 && fvw<24.5 && s18Side(fvw-20.)<.999))s18Mask.x=2.;
   }else if(s18On>.5&&fvw>.5){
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
 const cap195=[new T.Plane(new V(0,-1,0),base-.019)]
 const wall195=new Set(building.wallMeshes)
 const band195=[outer,new T.Plane(new V(0,1,0),-base)]
 const terrain195=[outer]
 // The rim includes the smooth roof of the full exterior. Section mode
 // keeps the sloped eaves below each of the surveyed roof walkways.
 function terraceClip195(sh){
  sh.vertexShader='varying vec2 survey195;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurvey195=vec2(-position.z,position.y);')
  sh.fragmentShader='varying vec2 survey195;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>', `
   #include <clipping_planes_fragment>
   if(s18Base>34.){
    float y195=survey195.x;
    float limit195=y195<6.1?39.32:y195<15.45?38.88:y195<23.4?43.08:y195<30.?47.28:y195<36.5?51.48:y195<42.05?55.68:y195<47.55?59.88:y195<52.7?64.08:y195<57.75?68.28:72.48;
    if(survey195.y>limit195)discard;
   }
  `)
 }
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
   for(const m of [].concat(o.material))if(!m.isShaderMaterial)patch(m,'outer'+(floor>=8&&o===building.wallMeshes[2]?'R195':''),sh=>{
    facadeShader(sh)
    if(floor>=8&&o===building.wallMeshes[2])terraceClip195(sh)
   })
  }
 }
 function sync(result){
  const outdoor=['a','b','d','s1','s2','s3','g'].includes(result.referenceKey)
  if(reduced)glaze.geometry=outdoor?uncut:reduced
  const bandGlass195=!outdoor&&[7,11,16,17].includes(floor)
  window.ANS_WINDOWS195?.setSection(outdoor?0:bandGlass195?floor:-1)
  C.photoExterior=outdoor;C.scene.visible=!outdoor;cin11.deck.scene.visible=outdoor||floor>7;C.cameraRef=result.referenceKey
  const cutAway=!result.inside&&!result.lid
  enabled.value=cutAway?1:0
  C.cutHeight=cutAway?height:Infinity
  for(let m of surfaces)switchMat(m,cutAway?cut:null)
  for(let [o,lo,hi] of bounds){
   const atrium=building.wallMeshes.slice(1,4).includes(o)||['inn','Courtyard.lights','Courtyard.halo'].includes(o.name)
   if(bandGlass195&&o===glaze){
    o.visible=mask.get(o)&&lo<height
    switchMat(o.material,terrain195)
    continue
   }
   if(!outdoor&&floor>=7&&o===building.wallMeshes[3]){
    // Arch soffit and reveals, including the selected storey's wall height.
    o.visible=mask.get(o)&&lo<height
    if(o.visible&&hi>height)switchMat(o.material,terrain195)
    continue
   }
   if(!outdoor&&floor===7&&atrium){
    o.visible=mask.get(o)&&lo<height&&hi>base&&o.name!=='Courtyard.halo'
    if(o.visible)switchMat(o.material,band195)
    continue
   }
   if(floor>=8&&!outdoor&&(wall195.has(o)||o.name==='Courtyard.lights'||o.name==='Courtyard.halo'||o.name==='vc'||o.name==='logo')){
    o.visible=mask.get(o)&&lo<base-.019
    if(o.name==='Courtyard.halo')o.visible=state.light>.9&&hi<base-.019
    if(o.visible&&hi>base-.019)switchMat(o.material,cap195)
    continue
   }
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
  window.ANS_WINDOWS195?.setSection(0)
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
 return {base,height,sync,free,init,stats,wallState:view.W,update:view.update,info:view.info,busy:view.busy}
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
// R19.5. Preserve the actual exterior. Only new cuts across each wing and
// the bridge decks need closure. The horizontal slabs are cached with the site.
function roofs195(C){
 const selected=C.floor12
 if(selected<8||selected>17)return null
  const outlines=[{"h":34.7,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.78,14.71],[74.25,12.94],[73.63,11.19],[72.94,9.48],[72.15,7.81],[71.22,6.1],[48.89,6.1],[50,6.7],[50.79,7.17],[51.56,7.69],[53.01,8.83],[53.7,9.44],[54.99,10.77],[56.15,12.21],[56.67,12.98],[57.62,14.56],[58.04,15.38],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.7,20.66],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20.01,23.72],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.85,18.26],[21.14,17.38],[21.83,15.67],[22.23,14.83],[22.67,14.02],[23.15,13.23],[24.22,11.72],[24.81,11.01],[25.42,10.32],[26.75,9.03],[28.19,7.87],[28.95,7.35],[29.73,6.85],[31.12,6.1],[8.78,6.1],[7.86,7.79],[7.07,9.47],[6.37,11.17],[6.05,12.04],[5.48,13.8],[5.23,14.69],[4.8,16.49],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":38.9,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.93,22],[75.87,21.08],[75.68,19.24],[75.38,17.41],[74.95,15.45],[58.07,15.45],[58.42,16.23],[59.05,17.96],[59.31,18.85],[59.53,19.75],[59.84,21.57],[59.98,23.41],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.05,22.8],[20.12,21.88],[20.24,20.96],[20.4,20.05],[20.61,19.15],[20.85,18.26],[21.14,17.38],[21.47,16.52],[21.93,15.45],[5.04,15.45],[4.62,17.39],[4.46,18.3],[4.21,20.14],[4.06,21.98],[4,23.82],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[23.42,76.7],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]],[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]]},{"h":43.1,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,24.77],[75.98,23.4],[59.98,23.4],[60,24.34],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,24.65],[20.02,23.4],[4.01,23.4],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":47.3,"plate":[[[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,30],[60,30],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[49.23,61.53],[47.5,61.69],[47.5,77.73],[49.22,77.61]],[[29.24,61.36],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,30],[4,30],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.5,77.74],[32.5,61.69]]],"bridges":[[[47.5,62],[47.5,65.4],[32.5,65.4],[32.5,62]]]},{"h":51.5,"plate":[[[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,36.5],[60,36.5],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[46.72,61.74],[46.72,77.79]],[[32,61.65],[28.32,61.24],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,36.5],[4,36.5],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[30.76,77.6],[33.28,77.79],[33.28,61.75]]],"bridges":[]},{"h":55.7,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.31,70.38],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,42.05],[60,42.05],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[55.64,60.65],[51.98,61.21],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[31.08,61.56],[28.32,61.24],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,42.05],[4,42.05],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[35.37,77.9],[37.22,77.97]]],"bridges":[]},{"h":59.9,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,47.55],[60,47.55],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.07,61.32],[48.31,61.62],[45.54,61.83],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,47.55],[4,47.55],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":64.1,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[55.65,76.85],[58.38,76.41],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[76,52.7],[60,52.7],[59.99,56.7],[59.85,57.61],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[49.23,61.53],[47.39,61.7],[44.62,61.88],[41.85,61.98],[40,62],[36.61,61.93],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[23.76,60.53],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.04,57],[20,56.08],[20,52.7],[4,52.7],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":68.3,"plate":[[[39.99,78],[42.76,77.97],[46.46,77.81],[49.22,77.61],[51.06,77.43],[53.81,77.1],[56.56,76.71],[60.2,76.08],[62.92,75.53],[64.76,75.36],[65.67,75.21],[66.57,74.99],[67.45,74.72],[68.3,74.36],[69.13,73.95],[69.93,73.49],[70.69,72.96],[71.42,72.4],[72.1,71.77],[72.73,71.1],[73.86,69.64],[74.34,68.85],[74.76,68.02],[75.11,67.17],[75.42,66.3],[75.67,65.41],[75.83,64.5],[75.94,63.58],[75.99,62.66],[75.99,57.75],[59.79,57.75],[59.49,58.46],[58.95,59.21],[58.25,59.81],[57.44,60.24],[56.55,60.48],[54.73,60.8],[51.98,61.21],[48.31,61.62],[44.62,61.88],[41.85,61.98],[40,62],[37.53,61.96],[35.69,61.89],[33.84,61.79],[32,61.65],[29.24,61.36],[26.49,60.98],[24.67,60.7],[22.85,60.34],[22.01,59.98],[21.26,59.43],[20.67,58.72],[20.25,57.9],[20.21,57.75],[4,57.75],[4,62.64],[4.05,63.56],[4.16,64.48],[4.33,65.39],[4.57,66.28],[4.87,67.16],[5.24,68],[5.65,68.83],[6.13,69.62],[6.67,70.37],[7.25,71.09],[7.89,71.75],[8.57,72.38],[9.29,72.96],[10.05,73.48],[10.85,73.94],[11.68,74.34],[12.53,74.7],[13.41,74.99],[14.31,75.21],[15.22,75.36],[17.06,75.54],[17.97,75.7],[19.78,76.08],[22.51,76.56],[26.17,77.1],[28,77.33],[32.6,77.75],[37.22,77.97]]],"bridges":[]},{"h":72.5}]
 const geo=new T.BufferGeometry(),ps=[],ns=[],cs=[],ix=[]
 const tone=hex=>new T.Color(hex).convertSRGBToLinear()
 const cap=tone('#928778'),edge=tone('#796e61'),stone=tone('#E1D3BD')
 function put(x,y,z,n,c){ps.push(x,z,-y);ns.push(...n);cs.push(c.r,c.g,c.b)}
 function top(loop,H,shade=cap){
  const path=loop.map(([x,y])=>new T.Vector2(x,y))
  const faces=T.ShapeUtils.triangulateShape(path,[]),b=ps.length/3
  for(const q of path)put(q.x,q.y,H,[0,1,0],shade)
  for(const [i,j,k] of faces)ix.push(b+i,b+j,b+k)
 }
 function side(p,q,lo,hi,c=stone){
  let [x,y]=p,[u,v]=q,dx=u-x,dy=v-y,L=Math.hypot(dx,dy)
  if(L<.0001||hi<=lo)return
  const b=ps.length/3,n=[dy/L,0,dx/L]
  put(x,y,lo,n,c);put(u,v,lo,n,c);put(u,v,hi,n,c);put(x,y,hi,n,c)
  ix.push(b,b+1,b+2,b,b+2,b+3)
 }
 // The seventh-storey roof closes the toe of the arch. Keep the courtyard open.
 function clipFront(loop,maxY){
  const front=[]
  for(let i=0;i<loop.length;i++){
   let a=loop[i],b=loop[(i+1)%loop.length]
   if(a[1]<=maxY)front.push(a)
   if((a[1]<=maxY)!==(b[1]<=maxY))front.push([a[0]+(b[0]-a[0])*(maxY-a[1])/(b[1]-a[1]),maxY])
  }
  let j=front.findIndex(q=>q[1]===maxY)
  if(j>=0 && front[(j+1)%front.length][1]!==maxY)j=front.findIndex((q,i)=>q[1]===maxY&&front[(i+1)%front.length][1]===maxY)
  return [...front.slice(j+1),...front.slice(0,j+1)]
 }
 const plan=window.JYP_DATA
 let foot=[...clipFront(plan.outer,6.1),...clipFront(plan.inner,6.1)]
 // The exterior front cap is continuous up to the first surveyed riser.
 // Only a cut through that cap (8F) needs an extra soffit.
 if(selected===8)top(foot,34.675)
 // Join the projecting, 350 mm-deep eave to each horizontal cut.
 const O=plan.outer
 for(let k=7;k<selected;k++){
  const y0=k===7?-12.1:Math.min(...outlines[k-8].plate.flat().map(q=>q[1]))
  const y1=k===16?62.6:Math.min(...outlines[k-7].plate.flat().map(q=>q[1]))
  if(k===7&&selected>8)continue
  const h=outlines[k-7].h-.026
  for(let i=0;i<O.length;i++){
   const a=O[i],b=O[(i+1)%O.length]
   if(Math.max(a[1],b[1])<y0||Math.min(a[1],b[1])>y1)continue
   const outside=t=>{
    let p=O[(t+O.length-1)%O.length],q=O[(t+1)%O.length]
    const l=Math.hypot(q[0]-p[0],q[1]-p[1])
    return [O[t][0]+.35*(q[1]-p[1])/l,O[t][1]-.35*(q[0]-p[0])/l]
   }
   let aa=outside(i),bb=outside((i+1)%O.length)
   let ring=[a,b,bb,aa]
   for(const [sg,bnd] of [[1,y0],[-1,y1]]){
    let rr=[]
    for(let j=0;j<ring.length;j++){
     let l=ring[j],r=ring[(j+1)%ring.length],li=(l[1]-bnd)*sg>=0
     if(li)rr.push(l)
     if(li!==((r[1]-bnd)*sg>=0))rr.push([l[0]+(r[0]-l[0])*(bnd-l[1])/(r[1]-l[1]),bnd])
    }
    ring=rr
   }
   if(ring.length>=3)top(ring,h,cap)
  }
 }
 for(let k=8;k<selected;k++){
  const a=outlines[k-8],lo=a.h,hi=outlines[k-7].h-.025
  for(const poly of a.plate){
   // Buried plates must not protrude through the curved stone skin.
   const end=outlines[k-7].plate?Math.min(...outlines[k-7].plate.flat().map(q=>q[1])):62.6
   if(k===selected-1)top(poly,hi)
   else {
    const strip=clipFront(poly,end+.025)
    if(strip.length>2)top(strip,hi)
   }
   const start=Math.min(...poly.map(q=>q[1]))
   for(let i=0;i<poly.length;i++){
    let p=poly[i],q=poly[(i+1)%poly.length]
    if(p[1]===start&&q[1]===start&&Math.abs(p[0]-q[0])>3){
     const l=p[0]<q[0]?p:q,r=p[0]<q[0]?q:p
     side(l,r,lo-.035,hi-.18);side(l,r,hi-.18,hi,edge)
    }
   }
  }
  for(const bridge of a.bridges){
   if(bridge[0][1]>60){
    if(k===11){const deck=[[33.56,62.05],[46.44,62.05],[46.44,65.34],[33.56,65.34]]
     top(deck,hi)
     for(let j=0;j<4;j++)side(deck[j],deck[(j+1)%4],hi-.23,hi,edge)
    }
    continue
   }
   top(bridge,hi)
   for(let i=0;i<bridge.length;i++){
    const p=bridge[i],q=bridge[(i+1)%bridge.length]
    side(p,q,lo,hi-.18);side(p,q,hi-.18,hi,edge)
   }
  }
 }
 if(selected>8){
  const trim=terraces195(T,outlines,selected),b=ps.length/3
  for(let v of trim.attributes.position.array)ps.push(v)
  for(let v of trim.attributes.normal.array)ns.push(v)
  for(let v of trim.attributes.color.array)cs.push(v)
  for(let v of trim.index.array)ix.push(b+v)
  trim.dispose()
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(ps,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 geo.setIndex(ix);geo.computeBoundingSphere()
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 const o=new T.Mesh(geo,m);o.name='R19.5 • stepped roof and link'
 o.position.copy(building.root.position)
 S.add(o)
 C.shell195={selected,triangles:ix.length/3,faces:building.wallMeshes.map(m=>m.name)}
 return {mesh:o,free(){o.removeFromParent();geo.dispose();m.dispose()}}
}


// Exposed setbacks of the two wings only. Plan coordinates are X, north, elevation.
// The opaque slab below is the joint bed. No overlapping horizontal overlays.
function terraces195(T,outlines,selected){
 const P=[],N=[],C=[],I=[],cache=new Map()
 let seed=195
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function color(hex){
  if(!cache.has(hex)){
   const rgb=[hex>>16,hex>>8&255,hex&255]
   cache.set(hex,rgb.map(v=>v<11?v/3294.6:Math.pow((v/255+.055)/1.055,2.4)))
  }
  return cache.get(hex)
 }
 // Faces use flat normals. Positions and normals both use [x,elevation,-north].
 function face(hex,pts,shade=1,fade=1){
  const a=pts[0],b=pts[1],c=pts[2]
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
  let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,L=Math.hypot(nx,ny,nz)
  if(L<1e-7)return
  const k=P.length/3,[r,g,b0]=color(hex)
  for(let i=0;i<pts.length;i++){
   let w=shade*(i<2?1:fade),q=pts[i]
   P.push(q[0],q[2],-q[1]);N.push(nx/L,nz/L,-ny/L);C.push(w*r,w*g,w*b0)
  }
  I.push(k,k+1,k+2)
  if(pts.length===4)I.push(k,k+2,k+3)
 }
 const rect=(x,y,w,d,h,c)=>face(c,[[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]])
 function hedge(x,y,z,w){
  const d=.66
  const A=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],B=A.map(([a,b])=>[a,b,z+.39])
  for(let i=0;i<4;i++)face(0xb9ae99,[A[i],A[(i+1)%4],B[(i+1)%4],B[i]],.57,1.63)
  face(0x665948,B)
  const count=5,step=w/count
  for(let i=0;i<count;i++){
   const cx=x+(i+.5)*step,cy=y+.318+(rand()-.5)*.105,b=z+.392,t=b+.29+.19*rand()
   const r=.45*step,q=.267,stagger=(rand()-.5)*r
   const A=[[cx-r,cy,b],[cx,cy-q,b],[cx+r,cy,b],[cx,cy+q,b]],H=[cx+stagger,cy,t]
   const c=[0x6b8056,0x76865d,0x647959,0x80936c][Math.floor(4*rand())]
   for(let j=0;j<4;j++)face(c,[A[j],A[(j+1)%4],H],.66,1.58)
  }
 }
 // A short, opaque kerb and a fine two-sided steel handrail, no glass sheets.
 function rail(path,z,plinth=true){
  let S=0,left=0,post=0
  for(let i=1;i<path.length;i++)S+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const gap=S/Math.max(1,Math.ceil(S/2.15))
  for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)
   if(l<.001)continue
   u/=l;v/=l
   // Shared miter lines prevent coplanar patches at every corner of the cap.
   function joint(j){
    if(j===0||j===path.length-1)return [-v,u]
    const A=path[j-1],B=path[j],D=path[j+1]
    const m=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.hypot(D[0]-B[0],D[1]-B[1])
    if(m<.001||n<.001)return [-v,u]
    const ax=(B[0]-A[0])/m,ay=(B[1]-A[1])/m,bx=(D[0]-B[0])/n,by=(D[1]-B[1])/n
    const f=1/Math.max(.35,1+ax*bx+ay*by)
    return [-(ay+by)*f,(ax+bx)*f]
   }
   const A=joint(i-1),B=joint(i)
   function p(s,d,h){
    if(s===0)return [a[0]+d*A[0],a[1]+d*A[1],z+h]
    if(s===l)return [b[0]+d*B[0],b[1]+d*B[1],z+h]
    return [a[0]+s*u-v*d,a[1]+s*v+u*d,z+h]
   }
   if(plinth){
    face(0x918978,[p(0,-.106,-.064),p(l,-.106,-.064),p(l,-.106,.229),p(0,-.106,.229)])
    face(0xd6cbb3,[p(0,-.106,.229),p(l,-.106,.229),p(l,.106,.229),p(0,.106,.229)])
    face(0x9b9382,[p(l,.106,-.064),p(0,.106,-.064),p(0,.106,.229),p(l,.106,.229)])
   }
   face(0x615d52,[p(0,-.032,.973),p(l,-.032,.973),p(l,-.032,1.056),p(0,-.032,1.056)])
   face(0xb4afa2,[p(0,-.032,1.056),p(l,-.032,1.056),p(l,.042,1.056),p(0,.042,1.056)])
   face(0x847f74,[p(0,.006,.579),p(l,.006,.579),p(l,.006,.622),p(0,.006,.622)])
   while(post<=left+l+1e-4){
    const s=post-left,low=plinth ? .213 : -.01
    face(0x605e57,[p(s-.04,0,low),p(s+.04,0,low),p(s+.04,0,1.034),p(s-.04,0,1.034)])
    face(0x716f69,[p(s,-.032,low),p(s,.032,low),p(s,.032,1.034),p(s,-.032,1.034)])
    post+=gap
   }
   left+=l
  }
 }
 // Intersect the real plate at the paving courses. Exclude the arch void,
 // keep the wings separate even after their north ends join on 13F.
 const minY=s=>Math.min(...s.plate.flat().map(p=>p[1]))
 function span(s,y,east){
  let xs=[]
  for(const poly of s.plate){
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
   }
  }
  xs.sort((a,b)=>a-b)
  return east?[Math.max(40,xs[xs.length-2]),xs[xs.length-1]]:[xs[0],Math.min(40,xs[1])]
 }
 function pave(z,a,b,edge,cols,rows){
  const row=(b-a)/rows
  for(let j=0;j<rows;j++){
   const y=a+j*row,Y=y+row-.046
   const [p,q]=edge(y),[r,s]=edge(Y)
   const u=(q-p)/cols,v=(s-r)/cols
   for(let i=0;i<cols;i++){
    const t=1+(rand()-.5)*.095
    face(0xa69d8d,[[p+u*i,y,z],[p+u*(i+1)-.046,y,z],[r+v*(i+1)-.046,Y,z],[r+v*i,Y,z]],t,j===rows-1 ? .73 : 1)
   }
  }
 }
 const plan17=typeof window!=='undefined'&&window.sectionFloors12&&window.sectionFloors12[16]
 for(let k=8;k<selected&&k<17;k++){
  const s=outlines[k-8],next=outlines[k-7]
  const y=minY(s),Y=next.plate?minY(next):plan17?.plate?minY(plan17):62.6
  const z=next.h+.031
  if(k===16){
   // The 16F inner arc runs into the narrow, continuous return in front
   // of 17F. Follow the survey vertices; do not span across the arch void.
   const lip=s.plate.flat().filter(([x,n])=>x>=20.21&&x<=59.79&&n<=62.01)
    .sort((a,b)=>a[0]-b[0])
   const fine=lip.map(([x,n])=>[x+(x<23?-.19:x>57?.19:0),n+.192])
   const A=4.247,B=75.74,m=y+.244,r=Y-.245
   rail([[A,r],[A,m],[19.91,m],...fine,[60.09,m],[B,m],[B,r]],z)
   for(let i=0;i<2;i++){
    const L=i===0?A+.132:60.15,R=i===0?19.85:B-.132
    pave(z,m+.139,r,()=>[L,R],8,3)
    rect(L,r+.024,R-L,.079,z-.011,0x5b5448)
   }
   // Shallow coping in the narrowest .6 m part, wider pavers on each return.
   const strip=[[19.91,m],...fine,[60.09,m]]
   for(let i=1;i<strip.length;i++){
    const [xa,ya]=strip[i-1],[xb,yb]=strip[i],w=xb-xa
    if(w>.065)face(0x9f9688,[[xa,ya+.11,z],[xb-.032,yb+.11,z],[xb-.032,r,z],[xa,r,z]],.92,.73)
   }
  }else if(Y-y>2)for(let side=0;side<2;side++){
   const east=side===1
   const end=Y-.28
   const sections=k===8?9:k===9?6:2
   const edge=n=>{
    const [a,b]=span(s,n,east)
    return [a+.38,b-.38]
   }
   const start=y+.37
   pave(z,start,end,edge,8,Math.max(2,Math.round((end-start)/1.55)))
   const west=[],right=[]
   for(let i=0;i<=sections;i++){
    const n=y+.239+(end-y-.239)*i/sections,[a,b]=span(s,n,east)
    west.push([a+(k===8&&east ? .33 : .235),n]);right.push([b-(k===8&&!east ? .33 : .235),n])
   }
   rail([...west.reverse(),...right],z)
   // Recessed collection channel at the high wall, with two iron drain heads.
   const [A,B]=edge(end),d=end+.045
   rect(A,d,B-A,.096,z-.012,0x565347)
   for(let x of [A+.67,B-.94])rect(x,d-.024,.276,.162,z+.009,0x3e4344)
   {
    const [l,r]=edge(start+1.12)
    const left=(east===(k%2===1))
    hedge(left?l+1.1:r-4.48,start+.39,z,3.38)
   }
  }
  // The central gallery exists only on 9F. Its bowed lookout faces north.
  if(s.bridges)for(const poly of s.bridges){
   const north=Math.max(...poly.map(p=>p[1])),south=Math.min(...poly.map(p=>p[1]))
   if(north>50){
    if(k!==11)continue
    // At +52.6 the arch intrados is narrower than the pier opening below.
    pave(z,south+.26,north-.25,()=>[33.58,46.42],8,2)
    for(const n of [south+.17,north-.17])rail([[34.16,n],[45.84,n]],z)
   }else{
    const L=Math.min(...poly.map(p=>p[0]))+.42,R=Math.max(...poly.map(p=>p[0]))-.42
    const a=south+.2,b=poly[0][1]-.2
    pave(z,a+.16,b-.16,()=>[L,R],22,3)
    rail([[L,a],[R,a]],z)
    const arc=poly.filter(p=>p[1]>b+.22).sort((p,q)=>p[0]-q[0])
    const bow=arc.filter((p,i)=>i%2===0||i===arc.length-1).map(([x,y])=>[40+(x-40)*.93,y-.22])
    rail([[L,b],[37.37,b],...bow,[42.63,b],[R,b]],z)
    if(bow.length)for(let j=1;j<bow.length;j++)face(0x978f82,[[40,b-.106,z],[...bow[j-1],z],[...bow[j],z]])
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I)
 if(P.length)g.computeBoundingSphere()
 return g
}

function environmentCache12(W,C,rig){
 let lower195=null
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
   if(C.floor12>=8){
    if(!lower195)lower195=roofs195(C)
    if(lower195)lower195.mesh.visible=!photo
   }
   const inner=photo?cin11.deck.scene:C.scene
   if(refresh||previous!==inner){
    previous=inner
    inner.visible=false
    const oldAmbient=ambient.visible,oldSun=sun.visible,oldRig=rig.visible
    if(C.floor12>=8&&!photo){ambient.visible=sun.visible=true;rig.visible=false}
    try{
     R.setRenderTarget(cell);R.info.reset();R.clear();cull195(W,camera,(camera.top-camera.bottom)/camera.zoom,()=>R.render(W,camera))
     C.staticBatch={...R.info.render}
    }finally{ambient.visible=oldAmbient;sun.visible=oldSun;rig.visible=oldRig;inner.visible=true}
   }
   R.setRenderTarget(rt);R.clear();R.info.reset()
   R.render(backdrop,screen)
   for(let child of W.children)if(child!==inner&&child!==rig&&child.visible){saved.push(child);child.visible=false}
   const color=W.background;W.background=null
   try{cull195(W,camera,(camera.top-camera.bottom)/camera.zoom,()=>R.render(W,camera))}finally{
    W.background=color
    for(let q of saved)q.visible=true
    saved.length=0
   }
  },
  dispose(){lower195?.free();cell?.dispose();mat.dispose();backdrop.children[0].geometry.dispose()}
 }
}


// R19.5 C. Preserve authored geometry and the source order of glass surfaces.
// Each chunk uses its exact object-space box. Filter with the orthographic
// camera before submission, then restore shared exterior buffers in finally.
function cull195(W,cam,span,render){
 if(span>33 || !cam.isOrthographicCamera)return render()
 const memo=cull195.memo||(cull195.memo=new WeakMap),undo=[]
 const fr=new T.Frustum(),mv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),local=new T.Matrix4()
 const ball=new T.Sphere(),M=new T.Matrix4()
 W.updateMatrixWorld(true)
 function filter(o){
  if(!o.isMesh)return
  let g=o.geometry,p=g?.attributes?.position
  if(!p)return
  if(o.isInstancedMesh){
   if(!o.userData.cabin18&&!/^Planting /.test(o.name))return
   fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
   if(!g.boundingSphere)g.computeBoundingSphere()
   const m=o.instanceMatrix,c=o.instanceColor,n=o.count,plant=!o.userData.cabin18
   let d=memo.get(o)
   if(!d){d={sm:m.clone(),sc:c?.clone()};memo.set(o,d)}
   const {sm,sc}=d
   let k=0
   for(let i=0;i<n;i++){
    M.fromArray(m.array,i*16)
    ball.copy(g.boundingSphere).applyMatrix4(M)
    if(plant)ball.radius+=.9
    if(!fr.intersectsSphere(ball))continue
    if(plant)return
    for(let j=0;j<16;j++)sm.array[k*16+j]=m.array[16*i+j]
    if(c)for(let j=0;j<3;j++)sc.array[k*3+j]=c.array[3*i+j]
    k++
   }
   if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
   if(!plant&&k<n){
    sm.needsUpdate=true;if(c)sc.needsUpdate=true
    o.count=k;o.instanceMatrix=sm;if(c)o.instanceColor=sc
    undo.push(()=>{o.count=n;o.instanceMatrix=m;if(c)o.instanceColor=c})
   }
   return
  }
  if(p.count<2500 || !/^(yard\.|4F ·|road\/|쇼윈도|box$|vc$|rim$|lin$|out$|inn$|테라스 카페 4–7F|concourse\.)/.test(o.name)||!p.isBufferAttribute||p.itemSize!==3||Array.isArray(o.material)||g.index?.usage===T.DynamicDrawUsage)return
  const a=g.index,D=g.drawRange,s=D.start,n=Math.min(D.count,(a?a.count:p.count)-s)
  if(n<600||s%3||n%3)return
  let h=memo.get(g)
  if(!h||h.a!==a||h.version!==a?.version||h.p!==p||h.rev!==p.version){
   const orig=a?.array||((p.count>65534?new Uint32Array(p.count):new Uint16Array(p.count)).map((_,i)=>i))
   const temp=new T.BufferAttribute(new orig.constructor(orig.length),1).setUsage(T.DynamicDrawUsage)
   h={a,version:a?.version,p,rev:p.version,orig,temp,grid:[]};memo.set(g,h)
   for(let i=0;i<orig.length;i+=60){
    const end=Math.min(i+60,orig.length),b=new T.Box3(),V=new T.Vector3()
    for(let l=i;l<end;l++)b.expandByPoint(V.fromArray(p.array,orig[l]*3))
    h.grid.push(b.expandByScalar(.12))
   }
  }
  fr.setFromProjectionMatrix(local.multiplyMatrices(mv,o.matrixWorld))
  let k=0
  for(let j=Math.floor(s/60);j<h.grid.length&&j*60<s+n;j++){
   if(!fr.intersectsBox(h.grid[j]))continue
   const l=Math.max(s,60*j),u=Math.min(s+n,60*j+60)
   h.temp.array.set(h.orig.subarray(l,u),k);k+=u-l
  }
  if(!k){o.visible=false;undo.push(()=>o.visible=true);return}
  if(k===n)return
  const count=D.count;g.index=h.temp;g.index.needsUpdate=true;g.setDrawRange(0,k)
  undo.push(()=>{g.index=a;g.setDrawRange(s,count)})
 }
 try{W.traverseVisible(filter);return render()}finally{for(let i=undo.length-1;i>=0;i--)undo[i]()}
}

