// Coordinates of the light field are the actual outer slab corners, in metres.
const structure={tall:[],services:[],shown:false}
const sun=S.children.find(o=>o.isDirectionalLight)
let shadowFocus
function lightCamera(){
 const width=Math.max(22,Math.min(244,Math.ceil((1.24*size*Math.hypot(1,innerWidth/innerHeight/sin(pitch)))/12)*12))
 let x=width>=225?308.65:target.x,z=width>=225?-10.45:target.z
 if(shadowFocus&&shadowFocus.width===width&&Math.hypot(x-shadowFocus.x,z-shadowFocus.z)<width*.06&&ceiling===shadowFocus.ceiling)return
 sun.target.position.set(x,0,z);sun.position.set(x+97,159,z-77)
 let c=sun.shadow.camera
 Object.assign(c,{left:-width/2,right:width/2,bottom:-width/2,top:width/2,near:2,far:410})
 c.updateProjectionMatrix();sun.shadow.bias=-.000059;sun.shadow.normalBias=.013+.00023*width
 shadowFocus={width,x,z,ceiling};R.shadowMap.needsUpdate=true
}
function showStructure(){
 // The parking rail, lamp and display stay live at every scale. In close
 // views also show the original LED strips and sprinkler network, without
 // raising the sectioned walls and blocking the directions below them.
 for(let o of structure.services)o.visible=ceiling||size<=32
 if(ceiling===structure.shown)return
 for(let [p,ids] of structure.tall){for(let k of ids)p.setY(k,ceiling?plan.h:1.2);p.needsUpdate=true}
 structure.shown=ceiling
}
// Lobby, service and inclined lamps use the same slab light field as the
// original aisle network. The field is finished before column and wall AO.
function parkingLamps12(){
 const warm='#FFE6C7',cool='#FFFFFF',rows=[],points=[]
 const counts={level:LEVEL,downlights:0,coves:0,mirrors:0,services:0,ramp:0,apron:0,threshold:0,stalls:0,exits:0}
 const cap=Math.min(plan.h-.54,3.18),clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 function wash(x,z,a,w,h,c,p){
  F.save();F.translate(x,z);F.rotate(a);F.globalCompositeOperation='lighter';F.globalAlpha=p
  pool(0,0,w,h,c+'ff')
  F.restore()
 }
 function bar(type,x,z,h,L,w,a,c,tilt=0){
  rows.push({type,x,z,h,L,w,a,c,tilt});counts[type]++
 }
 function inside(poly,x,z){
  let hit=false
  for(const ring of poly)for(let j=0,k=ring.length-1;j<ring.length;k=j++){
   const [a,b]=ring[j],[u,v]=ring[k]
   if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
  }
  return hit
 }
 function grid(cx,W,step){
  const n=Math.max(1,Math.ceil((W-(step>3?3:1.95))/step)+1)
  return Array.from({length:n},(_,i)=>cx+step*(i-(n-1)*.5))
 }
 function room(pg,guest,wc){
  const [cx,cz,W,D]=dims(pg[0]),h=wc?2.6:guest?cap:2.77
  if(guest)for(const ring of pg)for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z)
   if(l<.81)continue
   const dx=(u-x)/l,dz=(v-z)/l,a=Math.atan2(dz,dx)
   let X=(x+u)*.5,Z=(z+v)*.5,d=inside(pg,X-dz*.29,Z+dx*.29)?.29:-.29
   X-=dz*d;Z+=dx*d
   if(!inside(pg,X,Z))continue
   bar('coves',X,Z,h,l-.58,.063,a,warm)
   // The wall wash is one continuous 1.2 m band with feathered ends.
   F.save();F.translate(X,Z);F.rotate(a);F.globalCompositeOperation='lighter'
   const g=F.createLinearGradient(0,-.62,0,.62)
   for(let [r,p] of [[0,0],[.5,.12],[1,0]])g.addColorStop(r,'rgba(255,230,199,'+p+')')
   rect(0,0,l-.4,1.24,g);F.restore()
  }
  if(wc){
   for(let s of grid(cz,D,2.4))if(inside(pg,cx,s))wash(cx,s,0,W*.56,1.67,warm,.12)
   return
  }
  const step=guest?2.4:5
  for(let x of grid(cx,W,step))for(let z of grid(cz,D,step)){
   if(![[0,0],[.33,0],[-.33,0],[0,.33],[0,-.33]].every(([a,b])=>inside(pg,x+a,z+b)))continue
   if(guest){
    points.push({x,z,h,L:.176,w:.176,a:0,c:warm,tilt:0});counts.downlights++
    wash(x,z,0,1.49,1.49,warm,.15)
   }else{
    bar('services',x,z,h,.6,.6,0,cool)
    wash(x,z,0,2.88,2.88,cool,.08)
   }
  }
 }
 for(const q of plan.rooms){
  if(!['lobby','mech','store','staff'].includes(q.c)||/샤프트|램프 띠/.test(q.n))continue
  for(const pg of q.p)room(pg,q.c==='lobby',false)
 }
 for(const core of plan.cores)for(const q of core.parts){
  if(!['hall','wc'].includes(q.k))continue
  for(const pg of q.p)room(pg,true,q.k==='wc')
  if(q.k!=='wc')continue
  const id=core.id+'.'+q.n,gate=game.nav.wcin.find(v=>v.id===id),spec=game.nav.wc[id]
  if(!gate||!spec)continue
  for(const unit of spec.fixtures.filter(t=>t.kind==='sink')){
   bar('mirrors',unit.x,spec.screen-.111,2.031,spec.span/2-.04,.066,0,warm)
   wash(unit.x,unit.z-.37,0,.98,.87,warm,.12)
  }
 }
 // Group contiguous stalls by row and add short runs only beyond 7.5 m.
 // Occupancy guide nodes on B2 intentionally remain disabled.
 const gaps=new Map()
 for(const q of MARKS.stalls){
  const [x,z]=q.c
  if(game.nav.ceil.L.some(e=>Math.hypot(e.c-(e.ax?x:z),Math.max(0,e.lo-(e.ax?z:x),(e.ax?z:x)-e.hi))<=7.5))continue
  const vertical=abs(q.face[0])>.9,r=vertical?x:z,t=vertical?z:x
  const key=Number(vertical)+'/'+r.toFixed(1)
  if(!gaps.has(key))gaps.set(key,[])
  gaps.get(key).push({vertical,r,lo:t-q.width*.5,hi:t+q.width*.5})
 }
 for(const a of gaps.values()){
  a.sort((u,v)=>u.lo-v.lo)
  for(let i=0;i<a.length;i++){
   const {vertical,r,lo}=a[i];let hi=a[i].hi
   while(i+1<a.length&&a[i+1].lo-hi<.38)hi=a[++i].hi
   const mid=(lo+hi)*.5,L=hi-lo,x=vertical?r:mid,z=vertical?mid:r
   bar('stalls',x,z,plan.h-.54,L-.21,.18,vertical?pi/2:0,cool)
   const n=Math.ceil(L/7.6)
   for(let j=0;j<n;j++){
    const t=lo+L*(j+.5)/n
    wash(vertical?r:t,vertical?t:r,vertical?pi/2:0,3.86,3.3,'#D6FCFF',.094)
    wash(vertical?r:t,vertical?t:r,vertical?pi/2:0,2.73,.65,'#EEFFFF',.08)
   }
  }
 }
 // Sample in metres along the surveyed three-dimensional centre line.
 // Keep the original ramp visibility test, including the overlap at each end.
 for(const ramp of plan.park.rampList){
  const pts=ramp.pts,cumulative=[0]
  for(let i=1;i<pts.length;i++){
   const [x,z,h]=pts[i-1],[u,v,H]=pts[i]
   cumulative.push(cumulative[i-1]+Math.hypot(u-x,v-z,H-h))
  }
  const L=cumulative[cumulative.length-1],reverse=ramp.way==='down'&&ramp.lo===LEVEL||ramp.way!=='down'&&ramp.hi===LEVEL
  const sample=d=>{
   let distance=reverse?L-d:d,i=1
   while(i<pts.length-1&&distance>cumulative[i])i++
   let f=clamp((distance-cumulative[i-1])/(cumulative[i]-cumulative[i-1]||1),0,1)
   return pts[i-1].map((p,j)=>p+(pts[i][j]-p)*f)
  }
  for(let d=.95;d<L;d+=d<7.65?1.9:3.8){
   const [x,z,y]=sample(d),h=y-plan.y
   if(h>plan.h-.35||h< -6.2||h<-.3&&(plan.park.floor?.length?plan.park.floor:plan.plate).some(pg=>inside(pg,x,z)))continue
   const [a,b,c]=sample(d-.84),[A,B,C]=sample(d+.84)
   const f=Math.atan2(B-b,A-a),tilt=Math.atan2(C-c,Math.hypot(A-a,B-b))
   const k=d<8?'threshold':'ramp'
   bar(k,x,z,h+2.78,k==='threshold'?1.44:2.48,.17,f,cool,tilt)
   wash(x,z,f,3.16,3.87,cool,k==='threshold'?.28:.09)
   wash(x,z,f,2.61,.7,'#E6FBFF',.062)
  }
 }
 for(const pg of plan.park.bandLanes||[]){
  const [x,z,w,d]=dims(pg[0]),vertical=d>w,L=Math.max(w,d)
  for(let a of grid(0,L,3.8)){
   const X=x+(vertical?0:a),Z=z+(vertical?a:0)
   if(!inside(pg,X,Z)||rows.some(l=>['ramp','threshold'].includes(l.type)&&Math.hypot(l.x-X,l.z-Z)<2.1))continue
   bar('apron',X,Z,2.78,2.28,.17,vertical?pi/2:0,cool)
   wash(X,Z,vertical?pi/2:0,3.04,3.75,cool,.09)
  }
 }
 for(const q of SPEC.doors)if(q.type==='fire'){
  wash(q.x,q.z,0,.6,.6,'#1E9E55',.08);counts.exits++
 }
 // New lamps have a matte lid and a luminous diffuser below. Thin side
 // lenses emit down to the floor. All angles share the same two batches.
 function batch(list,round){
  const geo=new T.BoxGeometry()
  // Short ends of a strip are recessed. Keep the two long sides, lid and
  // diffuser. Flush downlights use a circular bezel on a pair of planes.
  geo.clearGroups()
  geo.setIndex(Array.from(geo.index.array.slice(12,round?24:36)))
  const m=new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide})
  m.customProgramCacheKey=()=>round?'P12.down':'P12.strip'
  m.onBeforeCompile=sh=>{
   const v='varying vec3 lampLocal;\n'
   sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlampLocal=position;')
   const trim=round?'if(length(lampLocal.xz)>.5)discard;\n':''
   sh.fragmentShader=v+sh.fragmentShader.replace('#include <output_fragment>',trim+
    'if(lampLocal.y>-.06)outgoingLight=vec3(.126,.123,.117);\n#include <output_fragment>')
  }
  const mesh=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D()
  mesh.name=round?'P12.3000K':'P12.linear';mesh.frustumCulled=false
  list.forEach(({x,z,h,a,L,w,c,tilt},i)=>{
   o.position.set(x,h,z);o.rotation.set(0,-a,tilt,'YXZ');o.scale.set(L,.055,w);o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c).convertSRGBToLinear())
  })
  S.add(mesh);structure.services.push(mesh)
  return list.length*geo.index.count/3
 }
 counts.triangles=batch(rows,false)+batch(points,true)
 counts.drawCalls=2
 return counts
}
function lightField(){
 const dim=boot.mobile?2048:4096
 F=canvas(dim,dim)
 F.scale(dim/132.3,dim/162.9);F.translate(-242.5,91.9)
 rect(308.65,-10.45,133,164,'#687674')
 const net=game.nav.ceil
 for(let q of net.L){
  let l=q.hi-q.lo,c=q.c,m=(q.lo+q.hi)/2
  F.save();F.translate(q.ax?c:m,q.ax?m:c);F.rotate(q.ax?0:pi/2)
  let g=F.createLinearGradient(-4.4,0,4.4,0)
  for(let [t,a] of [[0,0],[.3,.05],[.42,.12],[.48,.16],[.5,.18],[.52,.16],[.58,.12],[.7,.05],[1,0]])g.addColorStop(t,'rgba(230,251,255,'+a+')')
  rect(0,0,8.8,l,g)
  for(let j=0,n=Math.ceil(l/7.6);j<n;j++){
    let v=-l/2+(j+.5)*l/n
    pool(0,v,3.3,3.86,'#d6fcff92')
    pool(0,v,.65,2.73,'#eeffffc2')
    for(let k of [-1,1])rect(1.05*k,v,.155,l/n,'#222e3c0c')
  }
  F.restore()
 }
 structure.lighting=parkingLamps12()
 for(const q of new Map(plan.park.cols.map(q=>[JSON.stringify(q),q])).values()){
   const [x,z]=dims(q)
   pool(x,z,3.06,3.12,'#1f2a40e0');pool(x,z,1.05,1.05,'#101a30eb')
 }
 for(let s of SPEC.walls){
   F.save();F.translate(s.cx,s.cz);F.rotate(Math.atan2(s.dz,s.dx))
   for(let j=1;j<=15;j++)rect(0,0,s.length_m+j*.034,s.thick_m+.126*j,'#1b243916')
   F.restore()
 }
 for(const p of DEPT_PARK.PROPS[LEVEL]){
   if(p.k==='pot'){pool(p.x,p.z,.88,.88,'#14213adc');continue}
   shadeStrip(p.x,p.z,p.L,p.W,Math.atan2(-p.dz,p.dx),'#16213924')
 }
 for(let q of DEPT_PARK.FURN[LEVEL]){
   pool(q.x-.26,q.z+.16,1.18,.98,'#31344157')
   shadeStrip(q.x,q.z,q.hl*2,q.hw*2,Math.atan2(-q.dz,q.dx),'#1d294629')
 }
 return tex(F)
}
function finishMaterials(field){
 const M=T.__deptM
 const shadowSize=boot.mobile?1024:2048
 S.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(shadowSize,shadowSize)
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
 for(const o of S.children)if(o.isMesh&&o.material===mat)o.receiveShadow=true
 if(!boot.mobile){
 let sky=canvas(384,192),g=sky.createLinearGradient(0,0,0,192)
 for(const [p,c] of [[0,'#fff3d1'],[.28,'#f8f1e1'],[.39,'#798697'],[.46,'#ecf7fc'],[.51,'#364354'],[.61,'#66635d'],[1,'#b8b8b4']])g.addColorStop(p,c)
 sky.fillStyle=g;sky.fillRect(0,0,384,192);sky.fillStyle='#fff'
 for(let i=0;i<6;i++)sky.fillRect(64*i,33,7,44)
 const env=tex(sky);env.mapping=T.EquirectangularReflectionMapping
 // PMREM internally renders its own shaders. Resolve it before prelink so
 // these passes never execute inside r147's deferred-reflection section.
 const pmrem=new T.PMREMGenerator(R)
 const atlas=pmrem.fromEquirectangular(env)
 M.glass.envMap=M.metal.envMap=atlas.texture;M.glass.envMapIntensity=.83;M.metal.envMapIntensity=1.13
 pmrem.dispose();env.dispose()
 }
 // Retain the generator's measured positions and material IDs. The output
 // pass reads linear RGB, including its multisampled render target.
 for(const o of game.group.children){
   if(o.name==='B5.services'){
    o.visible=false;structure.services.push(o);continue
   }
   if(o.name==='pguide_sensors'){
    o.material=new T.MeshLambertMaterial({vertexColors:true})
    o.castShadow=false;o.receiveShadow=false
    continue
   }
   const {position:p,tid:id,color:c,normal:n}=o.geometry.attributes
   if(o.material===M.solid||o.material===M.metal){o.receiveShadow=true;o.castShadow=true}
   if(o.material===M.ao)o.material.opacity=.38
   if(o.material===M.solid){
    let ids=[]
    for(let j=0;j<p.count;j+=3){
     let t=id?.getX(j)||0
     let wall=t>=2&&t<=4
     let cap=t===9
     if(wall||cap)for(let k=j;k<j+3;k++)if(abs(p.getY(k)-1.2)<.00001)ids.push(k)
    }
    if(ids.length){structure.tall.push([p,ids]);o.frustumCulled=false}
   }
   if(o.material===M.paint){
    let line=new T.Color(0x9c988f).convertSRGBToLinear().multiplyScalar(.5)
    let band=new T.Color(0xa9cbe3).convertSRGBToLinear().multiplyScalar(.5)
    for(let i=0;i<p.count;i++){
     let t=id.getX(i),y=p.getY(i)
     if(abs(c.getX(i)-band.r)<.001&&abs(c.getY(i)-band.g)<.001){
      if(abs(y-.014)<.0001)c.setXYZ(i,.80,.83,.81)
      else c.setXYZ(i,.145,.213,.236)
     }else if(abs(c.getX(i)-line.r)<.001&&abs(c.getY(i)-line.g)<.001)c.setXYZ(i,.58,.60,.58)
    }
    o.receiveShadow=true
    o.material=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetUnits:-2})
    o.material.onBeforeCompile=sh=>{
    sh.uniforms.field={value:field}
    sh.vertexShader='attribute float tid;varying vec3 wc;varying vec3 pt;varying float kind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwc=color;pt=position;kind=tid;')
    sh.fragmentShader=sh.fragmentShader.replace('void main() {',`
    #include <shadowmask_pars_fragment>
    uniform sampler2D field;varying vec3 wc;varying vec3 pt;varying float kind;
    float hash21(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
    void main() {`).replace('#include <output_fragment>',`
      vec2 q=pt.xz;
      vec3 light=texture2D(field,(vec2(q.x,-q.y)+vec2(-242.5,71.))/vec2(132.3,162.9)).rgb;
      vec3 b=wc;
      float contact=clamp(light.r*7.28,.085,1.);
      float shad=getShadowMask();
      if(kind>.5&&kind<1.5){
        b=light*vec3(.46,.465,.48);
      }else if(kind>4.5&&kind<5.5){
        b=light*vec3(.82,.86,.85);
      }else if(kind>1.5&&kind<4.5){
        bool lobby=kind<2.5;
        vec2 uv=q/vec2(1.2,.6);
        vec2 f=abs(fract(uv)-.5);
        vec2 fw=max(vec2(.0005),fwidth(q));
        vec2 c=(.5-f)*vec2(1.2,.6);
        vec2 joint=(1.-smoothstep(vec2(.0),.0032+fw*.72,c))*min(vec2(1.),.009/fw);
        float crack=max(joint.x,joint.y);
        float fleck=hash21(floor(uv));
        float ripple=.01*sin(q.x*13.+q.y*28.+sin(q.x*5.+q.y*2.)*4.);
        vec3 stone=lobby?vec3(.815,.694,.49):wc*1.54;
        float farfade=1.-smoothstep(.06,.21,max(fw.x,fw.y));
        float wash=.97+(lobby?.094:.035)*cos(q.x*1.27)*sin(q.y*1.56);
        if(kind>2.5&&kind<3.5)stone*=vec3(.69,.77,.84);
        if(lobby){
          // 3300 K warm fill, balanced against the cutaway skylight.
          vec3 warm=vec3(1.,.538,.245);
          stone=mix(stone,vec3(.925,.878,.813)*warm,.115);
          float veins=sin(dot(q,vec2(2.,1.4))+sin(q.x*7.32)*.3+sin(q.y*2.9)*1.8);
          stone*=1.-.027*pow(max(0.,veins),17.);
          wash+=.019*cos(q.y*3.12+q.x*1.96);
        }
        vec3 wash12=max(light-vec3(.1384,.1812,.1746),vec3(0.));
        b=stone*(wash+((fleck-.5)*.122-crack*.38+ripple)*farfade);
        b*=vec3(.90,.90,.91)+1.26*wash12;
        b=mix(vec3(.052,.068,.105),b,contact);
      }else if(pt.y<.02)b*=.28+.72*contact;
      b*=mix(vec3(.47,.51,.625),vec3(1.),shad);
      b+=.005*(hash21(floor(q*91.))-.5);
      outgoingLight=b;
      #include <output_fragment>
    `)
    }
   }
 }
 M.metal.metalness=boot.mobile?.32:.62;M.metal.roughness=.285;M.metal.emissive.setRGB(.026,.021,.017)
 M.glass.opacity=.35;M.glass.roughness=.12
 M.glass.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>',`
     float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
     outgoingLight=mix(outgoingLight,vec3(.65,.81,.87),.33+glint*.42);
     diffuseColor.a=.248+glint*.37;
     #include <output_fragment>`)
 }
 M.solid.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float tid; varying float kind; varying vec3 wp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;kind=tid;')
  shader.fragmentShader='varying float kind; varying vec3 wp;\n'+shader.fragmentShader.replace('#include <output_fragment>',`
  float side=wp.x+wp.z;
  if(kind>1.5&&kind<4.5) {
    float w=fract(side/1.2);
    float v=smoothstep(0.,.012,min(w,1.-w));
    outgoingLight*=.87+.13*v;
    if(kind>2.5&&kind<3.5){
      float grain=sin(side*207.+3.*sin(side*31.+sin(wp.y*2.1)))*.026+sin(side*18.+wp.y)*.039;
      outgoingLight*=vec3(1.05,.881,.66)*(.98+grain);
    }else outgoingLight*=vec3(.93,.976,1.04);
  }
  if(kind>4.5&&kind<5.5)outgoingLight*=vec3(.47,.56,.564);
  if(kind>8.5&&kind<9.5)outgoingLight*=vec3(1.33,1.57,1.84);
  if(kind<.5&&vColor.r>vColor.g*1.39&&vColor.b<vColor.g*.8&&vColor.r<.15&&vColor.b>.01){
    float u=wp.z+wp.x;
    float v=wp.y+wp.x*.66;
    float grain=sin(225.*v+sin(13.*u+1.8*sin(3.*v))+sin(11.*v))*.063+sin(49.*v+sin(u*6.))*.058;
    float gain=.88+.22*smoothstep(.08,.51,wp.y)+grain;
    outgoingLight*=vec3(1.60,1.5,1.36)*gain;
  }
  outgoingLight*=mix(vec3(.33,.38,.47),vec3(1.),smoothstep(.0,.42,wp.y));
  #include <output_fragment>`)
 }
}
