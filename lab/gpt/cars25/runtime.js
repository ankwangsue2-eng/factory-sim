(function(g){'use strict';
// AN'S Cars 25, based on the Cars 2 EV6 controller. The GLBs are tightly packed.
function makeEV6(T,dataNear,dataFar,fit,dataMid) {
 const root=new T.Group(),axis=new T.Vector3(...fit.wheelAxis).normalize()
 const pieces=['FL','FR','RL','RR']
 const colors=fit.colors,paints=new Map()
 // Component-wise conversion is independent of THREE.ColorManagement.legacyMode.
 function linear(byte){
  const v=(byte&255)/255
  return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)
 }
 for(const [name,code,hex] of colors){
  const rgb=parseInt(hex.slice(1),16)
  paints.set(code,new T.Color(linear(rgb>>16),linear(rgb>>8),linear(rgb)))
 }
 // With a separate consecutive index per model, every cycle uses each paint once.
 function paintFor(index,seed=0){
  if(!Number.isSafeInteger(index))throw RangeError('Invalid index')
  const n=colors.length,s=String(seed)+'/'+fit.key
  let h=0
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0
  let step=(h>>>8)%n||1
  function gcd(a,b){while(b){const c=a%b;a=b;b=c}return a}
  while(gcd(step,n)!==1)step++
  return colors[(((index%n)+n)*step+h)%n][1]
 }
 function setPaint(code){
  const color=paints.get(code)
  if(!color)throw RangeError('Invalid paint for '+fit.key+': '+code)
  for(const level of [near,mid,far])for(const material of level.shell)material.color.copy(color)
  if(code==='YP5'){for(const level of [near,mid,far])for(const m of level.shell)m.color.setRGB(.017,.051,.129)}
  const chosen=({avante:{PM2:'57699c'},grandeur:{NGM:'887e78'},palisade:{R8N:'063a31'},santafe:{ZGE:'875849'},seltos:{PLU:'508796'},tivoli:{ADE:'8e8d98'},morning:{KCS:'c6c3c1'},ev6:{CR5:'920918'},bmw3:{A89:'09375d'},a4:{LY8S:'664e43'},a6:{LY1P:'857873'},w205:{197:'08090b'},w213:{775:'929aa8'}}[fit.key]||{})[code]
  if(chosen){const n=parseInt(chosen,16);for(const level of [near,mid,far])for(const m of level.shell)m.color.setRGB(linear(n>>16),linear(n>>8),linear(n))}
  const title=colors.find(c=>c[1]===code)[0]
  accent.value.y=fit.key==='seltos'&&code==='PLU'?1.43:fit.key==='tivoli'&&code==='ADE'?1.44:0
  accent.value.z=/펄|메탈|pearl|metal|PM2|YP5|NGM/i.test(title+code)?.84:.43
  accent.value.w=/매트|무광|matte/i.test(title)?1:0
  state.paint=code
  root.dispatchEvent({type:'paintchange',code})
  return code
 }
 // Hand-authored wrap-around white studio. 256 x 96 RGB strips, shared across instances.
 const finishLUT=makeEV6.studioLUT||(makeEV6.studioLUT=(()=>{
  const w=256,h=96,a=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const y=2*j/(h-1)-1,x=2*i/(w-1)-1,t=y+.084*x
   const box=(p,d)=>Math.exp(-Math.pow((t-p)/d,2)),sky=.5+.5*Math.tanh(6*t)
   let v=.006+.14*sky+.13*box(-.43,.20)+.72*box(.29,.134)+.23*box(.325,.036)+.47*box(.851,.067)+.22*box(.674,.24)
   const q=4*(j*w+i)
   a[q]=Math.min(255,230*v);a[q+1]=Math.min(255,243*v);a[q+2]=Math.min(255,254*v);a[q+3]=255
  }
  const tex=new T.DataTexture(a,w,h)
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex
 })())
 const booth={value:new T.Vector4(...({
   avante:[.80,1.,1.,.0],grandeur:[.77,.51,.83,.014],palisade:[.65,.23,.48,-.04],sorento:[.785,.49,.72,-.04],morning:[.88,.29,.63,-.027],santafe:[.78,1.73,.70,-.06],tucson:[.90,.54,.64,-.028],carnival:[.75,.48,.49,-.02],ev6:[.82,.25,.49,.001],k5:[.70,.19,.66,.013],sonata:[.69,.53,.7,.018],ray:[.77,.44,.67,-.089],seltos:[.83,.44,.65,-.033],sm6:[.69,.17,.6,.01],qm6:[.78,.29,.92,-.026],tivoli:[.84,.29,.62,-.044],rexton:[.70,.19,.61,-.052],spark:[.88,.73,.7,-.03],malibu:[.72,.19,.65,.022],w205:[.54,.23,1.06,.0],w213:[.58,.36,.92,.0],bmw3:[.73,.47,.83,.0],bmw5:[.76,.59,.66,.02],a4:[.77,.32,.75,.02],a6:[.89,.24,.9,.01]
  }[fit.key]||[.90,.7,.76,0]))}
 const effect={value:new T.Vector4(
   ['avante','grandeur','palisade','sorento','morning'].includes(fit.key)?0:1,
   ['k5','ev6','seltos','tivoli','carnival','rexton','qm6','ray'].includes(fit.key)?.54:1,
   ['sm6','malibu','k5','spark','ray','w213','bmw5'].includes(fit.key)?1:0,
   ['w205','a4','bmw3','sonata','carnival','ev6'].includes(fit.key)?1:0)}
 const reg={value:new T.Vector4(2/fit.width,1/fit.height,2/fit.length,fit.radius)}
 const accent={value:new T.Vector4(fit.key==='avante'?1:0,0,0,0)}
 function finish(m,tag){
  const shell=tag==='shell',glass=tag==='glass',metal=tag==='metal',wheel=tag==='wheel'
  m.customProgramCacheKey=()=>'ANSGARAGE3.'+tag
  m.onBeforeCompile=s=>{
   s.uniforms.fx=effect;s.uniforms.booth=booth;s.uniforms.studioEnv={value:finishLUT};s.uniforms.carDims=reg;s.uniforms.coatControls=accent
   s.vertexShader='attribute vec3 profile; varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=profile;')
   s.fragmentShader='varying vec3 cp; uniform sampler2D studioEnv; uniform vec4 carDims,coatControls,booth,fx;\n'+s.fragmentShader
   let out=`
    vec3 V= isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
    vec3 er=inverseTransformDirection(reflect(-V,normal),viewMatrix);
    vec3 nn=inverseTransformDirection(normal,viewMatrix);
    float ny=nn.y;
    float rim=pow(1.-clamp(abs(dot(V,normal)),0.,1.),3.);
    vec3 p=cp*carDims.xyz;
    float h=p.y,z=p.z;
    float gs=er.y+.038*er.x;
    vec2 lookup=vec2(.5+.45*er.z,.5+.5*gs);
    vec3 env=texture2D(studioEnv,lookup).rgb;
    float lum=dot(diffuseColor.rgb,vec3(.25,.57,.18));
   `
   if(shell)out+=`
    // Body coordinates remain continuous across adjacent doors. Blend long strip lights
    // across the shoulder and lower sill, keeping the wheel arches and crease transitions.
    float edge=abs(p.x);
    float door=smoothstep(.77,.946,edge)*(1.-smoothstep(.57,.92,abs(z)))*(1.-smoothstep(.64,.77,h));
    float shoulder=.556+booth.w-.066*z-.054*z*z;
    float dh=h-shoulder;
    float diag=dh-.025-.071*z;
    float valley=dh+.086+.32*z;
    float flare=smoothstep(-.23,.015,dh);
    float crease=coatControls.x*(1.-smoothstep(.46,.65,abs(z)));
    float wedge=smoothstep(-.006,.002,diag);
    float fold=mix(0.,(wedge-.45)*.258+(smoothstep(.0,.012,valley)-.6)*.16,crease);
    float sweep=clamp(2.48*dh+.224+.042*cos(z*6.4)+fold,-.98,.87);
    float lat=mix(gs,sweep,.945*door);
    vec3 panel=texture2D(studioEnv,vec2(lookup.x,.5+.5*lat)).rgb;
    float fade=mix(.32+.34*smoothstep(.08,.62,h)+.10*max(ny,0.),.226+.48*flare+.10*smoothstep(.066,.184,h)+fold*.54,door);
    float ambient=clamp(dot(outgoingLight,vec3(.22,.62,.16))/max(.004,lum),.15,2.);
    vec3 base=mix(diffuseColor.rgb,vec3(lum),.073);
    if(coatControls.y>.5 && cp.z<.92 && cp.y>1.16 && (cp.z<.30||abs(cp.x)>.42) && cp.y>coatControls.y-.62*clamp(cp.z-.38,0.,.54))base=vec3(.009,.012,.016);
    float paintY=dot(base,vec3(.23,.62,.15));
    float edgeLight=pow(clamp(abs(ny),0.,1.),.8);
    vec3 color=base*(fade+(.16-.129*door)*ambient+.18*edgeLight);
    float v=smoothstep(.114,.338,h);
    color*=.60+.40*v;
    color+=vec3(.94,.98,1.0)*(.0008+.035*paintY+.004*coatControls.z)*v;
    color+=base*(.68*panel+.29*rim);
    vec3 film=panel*(.103+.067*coatControls.z+.15*rim)*booth.z*(.72+.33*door)*(.30+.70*v)+rim*vec3(.066,.079,.099);
    float grain=fract(52.982*fract(dot(floor(cp.yz*1430.)+floor(cp.xx*613.),vec2(.06711056,.00583715))))-.5;
    color+=grain*(.009+.013*panel)*coatControls.z;
    float streak=exp(-pow(abs(dh-.066)*60.,2.))*door*(1.-crease*.7);
    color+=vec3(.083,.094,.111)*streak;
    float sill=smoothstep(.0,.018,h-.127-.013*z)*(1.-smoothstep(.015,.047,h-.127-.013*z));
    float sillArea=(1.-smoothstep(.38,.56,abs(z)))*smoothstep(.74,.89,edge);
    color*=1.-.42*sill*sillArea;
    float hem=exp(-pow(abs(dh+.187-.03*z)*24.,2.));
    color+=vec3(.017,.019,.024)*hem*door;
    if(fx.x>.5){
      float shoulderSweep=dh+.022+.044*z*z;
      float longStrip=exp(-pow(abs(shoulderSweep)*27.,2.));
      float lowerSweep=exp(-pow(abs(dh+.256-.029*cos(5.*z))*28.,2.));
      float highEdge=exp(-pow(abs(shoulderSweep-.025)*129.,2.));
      float hollow=exp(-pow(abs(dh+.19)*11.,2.));
      color*=1.-door*(.235*hollow+.25*longStrip);
      color+=door*vec3(.71,.83,1.)*(.052*lowerSweep+.052*highEdge+.044*longStrip)*(.85+.46*fx.w);
      color+=.085*fx.w*env*max(.1,ny);
      color*=1.-.12*fx.z*smoothstep(.50,.76,h);
      color=mix(color,color/(1.+color*.26),fx.z);
    }
    if(crease>.0){float delta=abs(dh+z*.24+.049);color*=1.-.16*smoothstep(.001,.033,delta)*(1.-smoothstep(.0,.06,delta))*crease*door;}
    color*=1.-.12*door*crease*(1.-smoothstep(.001,.009,abs(diag)));
    outgoingLight=max(vec3(.001),mix(min(color,vec3(.98)),color,.35)*booth.x+film*(1.-.63*coatControls.w));
   `
   else if(glass)out+=`
    float op=smoothstep(.57,.975,h);
    float high=smoothstep(.677,.915,h+.033*z);
    float nface=smoothstep(.01,.6,abs(ny));
    float c=clamp(.009+.106*op+.163*high+.026*nface+.085*rim,.009,.315);
    outgoingLight=.025*outgoingLight+booth.y*(vec3(.81,.896,1.)*c+env*.062*(.3+high));
    diffuseColor.a=clamp(.765+.125*high+.13*rim,.71,.955);
   `
   else if(wheel)out+=`
    float rad=length(cp.yz)/carDims.w;
    float band=sin(rad*201.);
    float tyre=smoothstep(.723,.795,rad);
    float spec=clamp(1.-abs(ny),.0,1.);
    float sideLight=smoothstep(-.6,1.,cp.y/carDims.w);
    vec3 alloy=outgoingLight*.70+diffuseColor.rgb*(.64*sideLight+.16)+env*(.09+.40*smoothstep(.065,.33,lum))+.066*rim;
    alloy*=.55+.49*smoothstep(.012,.17,lum);
    vec3 rubber=vec3(.006,.007,.009)*(.63+.52*sideLight+.15*band)+min(vec3(.012),outgoingLight*.19);
    rubber+=vec3(.006*rim+.008*max(ny,.0))*(1.-smoothstep(.85,.95,rad));
    outgoingLight=mix(alloy*fx.y,rubber,tyre);
   `
   else if(metal)out+=`
    float redLens=step(diffuseColor.g*2.55,diffuseColor.r)*step(.062,diffuseColor.r);
    vec3 polish=env*(.1+.62*smoothstep(.012,.47,lum))+vec3(.055*rim);
    outgoingLight=outgoingLight*.66+diffuseColor.rgb*.25+polish*(1.-.91*redLens);
   `
   else out+=`
    float mask=smoothstep(.62,.81,abs(z))+.32*smoothstep(.81,.95,abs(p.x));
    float lens=step(diffuseColor.g*2.3,diffuseColor.r)*step(.084,diffuseColor.r);
    float cut=smoothstep(.032,.146,lum);
    float a=smoothstep(.22,.49,h);
    outgoingLight=outgoingLight*(.575+.29*cut)+env*mask*(.024+.12*cut)*a;
    if(lens>.5)outgoingLight=outgoingLight*vec3(.88,.71,.69)*(.76+.18*sin(521.*cp.y))+vec3(.065,.001,.002)*a;
   `
   s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>',out+'\n#include <output_fragment>')
  }
 }

 function read(text,full=false) {
  const bytes=(typeof text==="string"?Uint8Array.from(atob(text),c=>c.charCodeAt(0)):new Uint8Array(text)),dv=new DataView(bytes.buffer)
  const jl=dv.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jl)))
  const a=(i)=>{
   const s=g.accessors[i],v=g.bufferViews[s.bufferView],start=28+jl+(v.byteOffset||0)+(s.byteOffset||0)
   const New=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array})[s.componentType],d={SCALAR:1,VEC3:3,VEC4:4}[s.type]
   return new T.BufferAttribute(new New(bytes.buffer,start,d*s.count),d,s.normalized||false)
  }
  const group=new T.Group(),nodes={},closed={},mats=g.materials.map(d=>{
   const p=d.pbrMetallicRoughness,glass=d.name==='glass',shell=d.name==='shell'
   const m=new T.MeshStandardMaterial({name:d.name,vertexColors:true,side:T.DoubleSide,metalness:p.metallicFactor,roughness:shell ? .49 : p.roughnessFactor,transparent:glass,opacity:p.baseColorFactor[3],depthWrite:!glass})
   if(full)finish(m,d.name)
   else if(glass||shell){
     m.customProgramCacheKey=()=>'ANS25LOD'+d.name
     m.onBeforeCompile=s=>{
      s.uniforms.coatControls=accent
      s.vertexShader='varying vec3 pt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npt=position;')
      s.fragmentShader='varying vec3 pt;uniform vec4 coatControls;\n'+s.fragmentShader.replace('#include <output_fragment>',(glass?
      'outgoingLight=outgoingLight*.205+vec3(.021,.028,.039);diffuseColor.a=.86;':
      'float u=smoothstep(-.1,.35,normal.y);outgoingLight=outgoingLight*.73+u*vec3(.055,.062,.075);if(coatControls.y>.5 && pt.y>coatControls.y)outgoingLight=vec3(.017);')+'\n#include <output_fragment>')
     }
   }
   return m
  })
  const wm=new Map()
  for (const node of g.nodes){
   const obj=new T.Group();obj.name=node.name;obj.position.fromArray(node.translation);nodes[node.name]=obj;group.add(obj)
   if(node.name.startsWith('Door_'))closed[node.name]=obj.position.clone()
   for(const p of g.meshes[node.mesh].primitives){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',a(p.attributes.POSITION));geo.setAttribute('normal',a(p.attributes.NORMAL));geo.setAttribute('color',a(p.attributes.COLOR_0));geo.setIndex(a(p.indices))
    let mat=mats[p.material];const wh=node.name.startsWith('Wheel_')
    if(full||['shell','glass'].includes(mat.name)){
     const pos=geo.getAttribute('position'),prof=new Float32Array(pos.count*3)
     for(let i=0;i<prof.length;i++)prof[i]=pos.array[i]+(wh?0:node.translation[i%3])
     geo.setAttribute('profile',new T.BufferAttribute(prof,3))
     if(wh){if(!wm.has(mat)){const m=mat.clone();finish(m,'wheel');wm.set(mat,m)}mat=wm.get(mat)}
    }
    const mesh=new T.Mesh(geo,mat);mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=!mesh.material.transparent
    obj.add(mesh)
   }
  }
  root.add(group);return {nodes,group,closed,original:Object.fromEntries(mats.map(m=>[m.name,m.onBeforeCompile])),shell:mats.filter(m=>m.name==='shell')}
 }
 const near=read(dataNear,!fit.lite),far=read(dataFar),mid=read(dataMid||dataFar)
 const c=document.createElement('canvas');c.width=c.height=128;const cx=c.getContext('2d')
 const im=cx.createImageData(128,128)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const x=(i-63.5)/64,z=(j-63.5)/64,f=Math.pow(x,2)+Math.pow(z,8)
  im.data.set([255,255,255,Math.round(249*Math.max(0,(Math.exp(-3.68*f)-.0416)/.9584))],4*(i+128*j))
 }
 cx.putImageData(im,0,0)
 const shadow=new T.Mesh(new T.PlaneGeometry(fit.width*1.45,fit.length*1.07),new T.MeshBasicMaterial({color:0x141418,transparent:true,depthWrite:false,map:new T.CanvasTexture(c)}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;shadow.renderOrder=-10;root.add(shadow)
 const gs=new T.BufferGeometry(),verts=[],uv=[],ind=[]
 for(const id of pieces){
  const {x,z}=near.nodes['Wheel_'+id].position,i=verts.length/3
  verts.push(x-.275,.006,z-.338,x+.275,.006,z-.338,x+.275,.006,z+.338,x-.275,.006,z+.338)
  uv.push(0,1,1,1,1,0,0,0);ind.push(i,i+2,i+1,i,i+3,i+2)
 }
 gs.setAttribute('position',new T.Float32BufferAttribute(verts,3));gs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gs.setIndex(ind)
 const foot=new T.Mesh(gs,shadow.material);foot.renderOrder=-9;root.add(foot)
 const state={trunk:0,lod:0,angle:{FL:0,FR:0,RL:0,RR:0},distance:0,steer:0}
 const sliding=fit.key==='carnival'
 const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
 // Rotor and bridge caliper have independent joint transforms. Native tyre diameters set scale.
 const brakes={},lampSet={head:false,tail:false,brake:false,hazard:false,left:false,right:false,reverse:false}
 for(const id of pieces){
  const wheel=near.nodes['Wheel_'+id],s=id[1]==='L'?1:-1
  const box=new T.Box3();for(const o of wheel.children){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox)}
  const span=Math.max(.061,Math.abs((s===1?box.max.x:box.min.x))),r=fit.radius
  const bridge=new T.Group();bridge.name='Caliper_'+id;bridge.position.copy(wheel.position);near.group.add(bridge)
  const rim=new T.Mesh(new T.RingGeometry(.22*r,r*(id[0]==='F'?.474:.424),36),new T.MeshStandardMaterial({color:0x34373a,metalness:.49,roughness:.42,side:T.DoubleSide}))
  rim.name='Disc_'+id;rim.rotateY(s*Math.PI*.5);rim.position.x=s*span*.443;wheel.add(rim)
  const shape=new T.Shape();shape.moveTo(-.061,-.284);shape.lineTo(.070,-.252);shape.lineTo(.126,-.131);shape.lineTo(.125,.16);shape.lineTo(.05,.263);shape.lineTo(-.072,.238);shape.lineTo(-.099,.09);shape.lineTo(-.098,-.151);shape.closePath()
  const gm=new T.ExtrudeGeometry(shape,{depth:.071,bevelSegments:1,bevelThickness:.014,bevelSize:.017,curveSegments:3})
  gm.translate(0,0,-.0355);gm.scale(r,r,r)
  const pad=new T.Mesh(gm,new T.MeshStandardMaterial({color:0x4c4c4b,metalness:.37,roughness:.31}));pad.rotation.y=Math.PI*.5;pad.position.set(s*span*.634,.04*r,(id[0]==='F'?-.366:.328)*r)
  bridge.add(pad);brakes[id]={bridge,rim}
 }
 // Drive the model's existing lenses when their vertex colours identify the lamp.
 const lampUniform={value:new T.Vector4()},signalUniform={value:new T.Vector2()},channels={}
 function wire(level){
  let head=0,tail=0
  for(const a of [level.nodes.Body,level.nodes.Trunk])if(a)for(const z of a.children){
   if(!z.isMesh||!['metal','trim'].includes(z.material.name))continue
   const g=z.geometry,p=g.attributes.position,co=g.attributes.color,uid=new Float32Array(p.count)
   for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)+a.position.x),y=p.getY(i)+a.position.y,b=p.getZ(i)+a.position.z
    if(x<fit.width*.168||y<.25*fit.height||y>.89*fit.height)continue
    const red=co.getX(i),green=co.getY(i),blue=co.getZ(i)
    if(b>fit.length*.345&&blue>.36&&green>.35&&blue>red*.9&&y>.31*fit.height){uid[i]=1;head++}
    if(b<-fit.length*.337&&red>.13&&red>green*2.4&&red>blue*1.68){uid[i]=2;tail++}
   }
   g.setAttribute('ansBulb',new T.BufferAttribute(uid,1));const m=z.material=z.material.clone(),base=level.original[z.material.name]
   m.customProgramCacheKey=()=>m.name+'ANS25 lamp'+(level===near?'N':'F')
   m.onBeforeCompile=s=>{
    base(s)
    s.uniforms.sw=lampUniform;s.uniforms.blink=signalUniform
    s.vertexShader='attribute float ansBulb;varying vec2 vBulb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBulb=vec2(ansBulb,position.x);')
    s.fragmentShader='uniform vec4 sw;uniform vec2 blink;varying vec2 vBulb;\n'+s.fragmentShader.replace('#include <output_fragment>',[
    'if(vBulb.x>.80){float a=vBulb.x<1.45?sw.x:max(0.46*sw.y,sw.z);',
    'if(a>0.)outgoingLight=mix(outgoingLight,vBulb.x<1.45?vec3(.93,.97,1.):vec3(1.,.009,.003),a);',
    'if((vBulb.y>0.?blink.x:blink.y)>.5&&abs(vBulb.y)>'+Number(.377*fit.width).toFixed(4)+')outgoingLight=vec3(1.,.234,.009);}',
    '#include <output_fragment>'].join('\n'))
   }
  }
  return {head,tail}
 }
 for(const [q,level]of [['near',near],['mid',mid],['far',far]])channels[q]=wire(level)
 const extra=[]
 for(const [q,level]of [['near',near],['mid',mid],['far',far]]){
  for(const end of ['front','rear']){
   const front=end==='front',ref=fit.lamps?.[end],key=front?'head':'tail'
   const [x,y,z,w,h,dz]=ref||[fit.width*.37,fit.height*(front?.42:.59),(front?1:-1)*(fit.length*.5-.117),fit.width*.117,.025,front?-.084:.073]
   for(const side of [-1,1]){
    const mat=new T.MeshBasicMaterial({color:0xffffff,depthWrite:false})
    const strip=new T.Mesh(new T.BoxGeometry(Math.hypot(w,dz),Math.min(h,.038),.018),mat)
    strip.name='Optic_'+end+side;strip.position.set(x*side,y+(front?0:-.028),z+(front?.01:-.01));strip.rotation.y=-side*Math.atan2(dz,w);level.group.add(strip)
    extra.push({strip,front,side,aux:channels[q][key]<3})
   }
  }
 }
 function setLights(u={},sec=0){
  Object.assign(lampSet,u);const f=lampSet,b=(sec%1)<.53
  lampUniform.value.set(+f.head,+f.tail,+f.brake,+f.reverse);signalUniform.value.set(+(b&&(f.left||f.hazard)),+(b&&(f.right||f.hazard)))
  for(const {strip,front,side,aux}of extra){
   const blink=b&&(f.hazard||(side===1?f.left:f.right))
   strip.visible=!!(blink||(!front&&f.reverse)||aux&&(front?f.head:f.tail||f.brake))
   strip.material.color.setHex(blink?0xffa319:front||f.reverse?0xf1f9ff:f.brake?0xff1621:0xba1423)
  }
 }
 setLights()
 let rider=null
 function setBoarding(t,exiting=false){
  if(t===null){if(rider)rider.root.visible=false;state.progress=null;setDoor('FL',0);return true}
  if(!Number.isFinite(t)||t<0||t>1)return false
  if(!rider){rider=makeRider(T,fit);root.add(rider.root)}
  state.progress=t;rider.root.visible=true;const angle=rider.door(t)
  state.angle.FL=angle;draw();rider.pose(t,state.steer*12.6,angle,exiting);return true
 }
 // Added sockets are expressed in the vehicle's original local frame at rest.
 const linerParts=[]
 for(const part of [near.nodes.Body,near.nodes.Trunk]){
  if(part)for(const child of part.children)if(child.material?.name==='liner')linerParts.push(child)
 }
 const anchors=Object.create(null)
 for(const [name,vec] of Object.entries(fit.anchors||{})){
  const a=anchors[name]=new T.Object3D()
  a.name=name
  a.position.fromArray(vec)
  const door=name.startsWith('handle_')&&near.nodes['Door_'+name.slice(7)]
  if(door){a.position.sub(door.position);door.add(a)}else root.add(a)
 }
 function getAnchor(name,out=new T.Vector3()){
  const a=anchors[name]
  return a?a.getWorldPosition(out):null
 }
 function setTrunk(fraction){
  if(!near.nodes.Trunk||!fit.trunk)return false
  if(!Number.isFinite(fraction))throw new TypeError('trunk fraction')
  state.trunk=Math.max(0,Math.min(1,fraction))
  draw()
  return true
 }
 function canDrive(){return state.trunk===0&&!pieces.some(q=>state.angle[q]>.0001)&&(state.progress==null||state.progress===1)}
 function setLOD(i){if(![0,1,2].includes(i))throw Error('LOD');state.lod=i;draw()}
 function dispose(){const material=new Set(),geometry=new Set();if(rider)rider.dispose();root.removeFromParent();root.traverse(m=>{if(m.isMesh){material.add(m.material);geometry.add(m.geometry)}});material.forEach(m=>{m.map?.dispose();m.dispose()});geometry.forEach(g=>g.dispose());root.clear()}

 function draw(){
  for(const liner of linerParts)liner.visible=state.trunk>0
  if(near.nodes.Trunk&&fit.trunk)near.nodes.Trunk.rotation.x=state.trunk*fit.trunk.degrees*Math.PI/180
  near.group.visible=state.trunk>0||state.lod===0||state.progress!=null||pieces.some(k=>state.angle[k]>.0001);mid.group.visible=!near.group.visible&&state.lod===1;far.group.visible=!near.group.visible&&state.lod===2
  for(const l of [near,mid,far]){
   for(const q of pieces){
    const s=q[1]==='L'?1:-1,w=l.nodes['Wheel_'+q]
    const turn=q[0]==='F'?Math.atan2(fit.wb*Math.tan(state.steer),fit.wb-s*fit.trackF*.5*Math.tan(state.steer)):0
    if(l===near)brakes[q].bridge.rotation.y=turn
    w.rotation.set((state.roll?.[q]??state.distance)/fit.radius,turn,0,'YXZ')
    const id='Door_'+q,door=l.nodes[id]
    if(!door)continue
    if(sliding&&q[0]==='R'||fit.key==='ray'&&q==='RR'){
     // Cars 2 stores all controls as radians. Here the rear value only
     // represents slider progress. Always start at the immutable closed pivot.
     const u=state.angle[q]/(fit.rearDoor*Math.PI/180),pivot=l.closed[id]
     door.position.set(pivot.x+s*(fit.slideOut??.178)*smooth(u/.20),
                       pivot.y,pivot.z-(fit.slideBack??1.03)*smooth((u-.20)/.80))
    }else door.rotation.y=-s*state.angle[q]
   }
   if(l.nodes.Steering)l.nodes.Steering.quaternion.setFromAxisAngle(axis,state.steer*12.6)
  }
 }
 function setDoor(q,fraction){if(!pieces.includes(q))throw Error('Door '+q);state.angle[q]=Math.min(1,Math.max(0,fraction))*(q[0]==='F'?fit.frontDoor:fit.rearDoor)*Math.PI/180;draw()}
 function drive(distance,steer=0,roll=null){if(Math.abs(distance-state.distance)>.00001&&!canDrive())return false;Object.assign(state,{distance,steer,roll});draw();return true}
 function detail(value){state.lod=value?0:2;draw()}
 setPaint(fit.defaultPaint)
 draw();return {root,near,mid,far,fit,setTrunk,getAnchor,anchors,channels,canDrive,setLOD,brakes,setBoarding,setLights,lamps:lampSet,dispose,get rider(){return rider},setDoor,detail,drive,state,draw,setPaint,paintFor,colors}
}


// AN'S Cars 5 Morning. Driver adapted from the V4 Avante and EV6. Character geometry and skinning adapted from AN'S B5/src/driver17.js.
// Metres, +Y vertical, +Z forward. pose(0..1) boards, pose(1..0,steering,angle,true) exits.
// door(t) returns the unsigned opening angle. Use -door(t) as hinge.rotation.y.
function makeRider(T,fit={}){
 // Preserve the EV6 driver's physical scale. Warp the world-space motion to the
 // selected vehicle before solving the limbs, so hands and shoes follow the car.
 const {abs,min,max,cos,sin,sqrt,PI,pow}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clip=(x,l=0,h=1)=>max(l,min(h,x))
 const lerp=(a,b,t)=>a+(b-a)*t,turn=2*PI
 const root=new T.Group();root.name='Guest · driver'
 const b={},bones=[],p=[],idx=[],col=[],ji=[],jw=[],palette=new Map()
 const suit=0x273b51,lapel=0x394e70,edge=0x1b2b42,white=0xfff8ec,
       gold=0xd2a259,tie=0x903443,shirt=0xe1e8ec,cloth=0x343844,fold=0x232734,
       hair=0x241c20,strand=0x3b2a26,skin=0xe7ad87,shade=0xbf805f,shoe=0x452c25
 let part
 function bone(name){
   const a=b[name]=new T.Bone();a.name=name
   part=bones.length;bones.push(a)
 }
 function vertex(x,y,z,c){
   if(!palette.has(c))palette.set(c,new T.Color(c).convertSRGBToLinear().multiplyScalar(1.22).toArray())
   const k=p.length/3
   p.push(x,y,z);col.push(...palette.get(c));ji.push(part,0,0,0);jw.push(1,0,0,0)
   return k
 }
 function join(rows,cap=true){
   const A=rows[0],B=rows[rows.length-1],n=A.length
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],d=rows[j]
     for(let k=0;k<n;k++){
       const m=(k+1)%n
       idx.push(a[k],a[m],d[m],a[k],d[m],d[k])
     }
   }
   if(cap)for(let j=1;j<n-1;j++)idx.push(A[0],A[j+1],A[j],B[0],B[j],B[j+1])
 }
 // Rows from the bottom up: y, half-width, half-depth, z, x, colour, roundness.
 function loft(rows,c,n=10){
   join(rows.map(([y,w,d,z=0,x=0,t=c,e=1])=>Array.from({length:n},(_,i)=>{
      const a=i*turn/n,u=sin(a),v=cos(a),warp=s=>Math.sign(s)*pow(abs(s),e)
      return vertex(x+w*warp(u),y,z+d*warp(v),t)
   })))
 }
 function oval(x,y,z,w,h,d,c,n=8,s=4){
   const r=[]
   for(let j=0;j<=s;j++){
     const a=PI*(.04+.92*j/s)
     r.push([y-h*cos(a),w*sin(a),d*sin(a),z,x])
   }
   loft(r,c,n)
 }
 function poly(c,...points){
   const k=points.map(a=>vertex(...a,c))
   for(let j=1;j<k.length-1;j++)idx.push(k[0],k[j],k[j+1])
 }
 // A taperable bent tube in the current bone's local coordinates.
 function trim(c,r,points,n=5){
   const a=points.map(q=>V(...q)),axis=a[a.length-1].clone().sub(a[0]).normalize()
   const u=abs(axis.x)<.85?V(1,0,0):V(0,0,1),v=u.clone().cross(axis).normalize()
   u.copy(axis).cross(v)
   join(a.map((o,j)=>Array.from({length:n},(_,i)=>{
     const k=turn*i/n,w=(points[j][3]??r),g=o.clone().addScaledVector(u,sin(k)*w).addScaledVector(v,cos(k)*w)
     return vertex(g.x,g.y,g.z,c)
   })))
 }
 // Valet jacket. Tailored fronts stay short enough to clear the bucket seat.
 bone('coat')
 const hemStart=p.length/3
 loft([[-.053,.192,.152,0,0,edge,.64],[-.038,.192,.152,0,0,suit,.64],
   [.019,.183,.131,0,0,suit,.72],[.134,.141,.109],[.227,.159,.112,.009],
   [.316,.182,.119,.01],[.367,.199,.111,.009],[.392,.193,.102,.005],
   [.415,.152,.09,.005],[.445,.073,.075]],suit,16)
 loft([[.405,.063,.059,.006],[.448,.052,.053,.014],[.536,.047,.053,.026]],shade)
 loft([[.408,.086,.079,.012],[.427,.077,.072,.014],[.459,.066,.067,.015]],white,12)
 poly(shirt,[-.075,.417,.106],[-.05,.322,.138],[.05,.322,.138],[.075,.417,.106],[0,.436,.11])
 poly(shirt,[-.05,.322,.138],[0,.196,.134],[.05,.322,.138])
 poly(tie,[0,.413,.132],[-.023,.248,.151],[0,.219,.147],[.023,.248,.151])
 loft([[.378,.011,.008,.135],[.402,.019,.011,.133],[.413,.015,.009,.13]],tie,6)
 trim(gold,.003,[[-.016,.288,.154],[.016,.29,.154]])
 for(const s of [-1,1]){
   poly(white,[s*.001,.41,.14],[s*.036,.37,.143],[s*.072,.417,.108],[s*.037,.436,.094])
   poly(lapel,[s*.07,.441,.089],[s*.138,.376,.098],[s*.107,.365,.118],[s*.041,.324,.143],[s*.059,.385,.132])
   poly(lapel,[s*.074,.366,.132],[s*.138,.338,.114],[s*.005,.173,.129],[s*.039,.323,.146])
   trim(edge,.002,[[s*.135,.335,.11],[s*.065,.252,.118],[s*.014,.181,.122]])
   trim(edge,.005,[[s*.068,.087,.12],[s*.112,.096,.101],[s*.145,.105,.055]])
 }
 poly(white,[.074,.303,.135],[.093,.32,.127],[.105,.309,.125],[.13,.32,.112],[.13,.309,.111])
 trim(edge,.004,[[.069,.302,.134],[.109,.303,.124],[.138,.308,.104]])
 for(const [y,z] of [[.156,.113],[.079,.122],[.005,.141]])oval(.006,y,z,.0085,.009,.004,gold,7,3)
 // Pelvic hem follows the hips, with a gradual weight transition to the
 // folding jacket so the short tail cannot lift away from the waistband.
 bone('pelvis')
 for(let i=hemStart;i<p.length/3;i++){
   const blend=clip((.169-p[3*i+1])/.167)
   if(blend>0){
     ji[4*i+1]=part;jw[4*i]=1-blend;jw[4*i+1]=blend
   }
 }
 // Head is separately aimable. Continuous jaw, cheek and brow contours.
 bone('face')
 loft([[-.115,.038,.04,.037,0,shade],[-.104,.057,.071,.022],[-.079,.074,.09,.009],
   [-.052,.083,.099,.003],[-.017,.089,.098,.004],[.01,.087,.091,.002],
   [.033,.086,.101,.002],[.073,.081,.093],[.102,.067,.073],[.118,.035,.052]],skin,16)
 for(const s of [-1,1]){
   oval(.086*s,-.016,-.003,.018,.034,.022,skin,7)
   oval(.095*s,-.013,.001,.009,.02,.014,shade,6,3)
   const X=.035*s
   oval(X,-.003,.088,.019,.006,.005,0xffe9d0,8,3)
   oval(X,-.002,.093,.006,.005,.003,0x36231f,7,3)
   oval(X-.002,0,.096,.0019,.0019,.0007,white,5,3)
   trim(hair,.0025,[[.016*s,-.002,.096,.0013],[.031*s,.003,.097],[.045*s,.003,.091],[.055*s,.001,.084,.0012]])
   trim(strand,.0045,[[.016*s,.016,.105,.0025],[.037*s,.019,.099],[.049*s,.02,.094],[.062*s,.014,.082,.0016]])
   trim(shade,.0016,[[.009*s,-.036,.107],[.013*s,-.033,.108],[.012*s,-.031,.108]])
 }
 loft([[-.039,.008,.01,.101,0,shade],[-.032,.014,.016,.105],[-.019,.009,.011,.105],[.018,.007,.01,.095]],skin,8)
 trim(0xa35a4c,.0023,[[-.023,-.061,.101,.001],[-.011,-.062,.103],[0,-.061,.104],[.012,-.062,.103],[.024,-.059,.1,.001]])
 // Sculpted cap with a swept fringe. Hairline falls behind both ears.
 const cap=[]
 for(const [t,r] of [[0,.859],[.16,.98],[.41,1.025],[.65,.96],[.83,.801],[.96,.52],[1,.13]]){
   const row=[]
   for(let k=0;k<18;k++){
     const a=k*turn/18,u=sin(a),v=cos(a),h=-.067+.139*pow((v+1)/2,1.1)-.011*u
     row.push(vertex(.098*r*u+.01*t,lerp(h,.151,t),-.006+.115*r*v-.005*t,hair))
   }
   cap.push(row)
 }
 join(cap)
 for(const s of [-1,1])trim(hair,.012,[[s*.084,-.019,.031,.006],[s*.087,.039,.042],[s*.072,.085,.064,.021]],7)
 for(let j=0;j<6;j++){
   const h=j*.009,z=-j*.007
   trim(j%2?hair:0x312321,.016,[[-.067,.074+h,.062+z,.006],[-.029,.092+h,.099+z,.023],
   [.02,.084+h,.108+z,.02],[.059,.072+h,.092+z,.016],[.087,.038+h,.052+z,.004]],7)
 }
 trim(strand,.0035,[[-.026,.108,.121],[.007,.098,.126],[.042,.088,.116],[.071,.072,.097,.001]])
 for(const s of [-1,1]){
   bone('sleeve'+s)
   loft([[-.329,.044,.045],[-.303,.056,.053],[-.26,.057,.056],[-.158,.065,.063],[-.052,.063,.073],
         [.005,.059,.066],[.044,.042,.051],[.055,.021,.025]],suit)
   bone('arm'+s)
   loft([[-.292,.043,.043,0,0,edge],[-.275,.045,.045],[-.204,.048,.053],[-.138,.054,.058],
         [-.096,.056,.056],[-.048,.058,.057],[-.028,.057,.057,0,0,edge],[.006,.05,.055],[.03,.037,.04],[.043,.027,.025]],suit)
   loft([[-.307,.037,.037],[-.29,.04,.041],[-.28,.041,.042]],white,9)
   loft([[-.262,.046,.047],[-.257,.046,.047]],gold,10)
   for(let j=0;j<3;j++)oval(s*.044,-.24+j*.018,-.013,.004,.006,.006,gold,5,3)
   if(s===1){
     loft([[-.288,.041,.042],[-.275,.041,.042]],shoe,9)
     oval(.04,-.282,0,.006,.018,.018,gold,8,3)
     oval(.046,-.282,0,.003,.014,.014,0xf4e4bd,8,3)
   }
   // Hand centre is the contact reference. Softly curled fingers wrap the grip.
   bone('hand'+s)
   loft([[-.024,.017,.03],[.004,.022,.038],[.043,.023,.03],[.085,.027,.029]],skin,8)
   for(let i=0;i<4;i++){
     const z=(i-1.5)*.016,h=.061-.006*(i===0?2:i===3?1:0)
     trim(skin,.0083,[[0,-.013,z],[0,-.037,z],[-s*.009,-h,z],[-s*.019,-h-.003,z,.005]],5)
   }
   trim(skin,.012,[[0,.035,.014],[-s*.016,.018,.034],[-s*.024,-.006,.034,.01],[-s*.025,-.017,.026,.008]],6)

   bone('thigh'+s)
   loft([[-.45,.058,.061],[-.414,.073,.071],[-.372,.071,.072],[-.301,.077,.078],
         [-.217,.082,.092],[-.094,.083,.088],[-.033,.084,.092],[.03,.08,.086],[.068,.059,.064]],cloth,11)
   bone('shin'+s)
   loft([[-.432,.058,.065,.008,0,fold],[-.407,.061,.068,.008],[-.38,.058,.063,.007],[-.35,.058,.062],
         [-.229,.065,.069,-.009],[-.154,.069,.074,-.009],[-.084,.064,.07],[-.037,.068,.069],
         [-.01,.07,.075],[.025,.065,.064],[.052,.041,.046]],cloth,11)
   bone('shoe'+s)
   loft([[-.079,.053,.133,.051,0,0x1d1920,.62],[-.065,.056,.135,.05,0,0x241d1f,.64],
         [-.059,.056,.135,.052,0,0x724a32,.62],[-.054,.055,.134,.05,0,shoe,.64],
         [-.023,.055,.122,.043,0,shoe,.77],[-.005,.049,.095,.018],[.017,.048,.071,-.004],[.047,.042,.059,-.006]],shoe,12)
   for(let j=0;j<4;j++)trim(0x271e1f,.003,[[-.028,.009-j*.007,.056+j*.013],[0,.018-j*.009,.063+j*.014],[.028,.011-j*.008,.057+j*.013]],4)
 }
 const geo=new T.BufferGeometry()
 function att(n,a,k){geo.setAttribute(n,new T.Float32BufferAttribute(a,k))}
 att('position',p,3);att('color',col,3);att('skinWeight',jw,4)
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x070707,shininess:17})
 const mesh=new T.SkinnedMesh(geo,m),rig=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 mesh.name='Guest | driver';mesh.add(...bones);mesh.bind(rig,new T.Matrix4())
 mesh.frustumCulled=false;root.add(mesh)
 const shadowG=new T.BufferGeometry(),sv=new Float32Array(36),uv=[],sf=[],al=new Float32Array(12)
 for(let i=0;i<12;i+=4){uv.push(-1,-1,-1,1,1,1,1,-1);sf.push(i,i+1,i+2,i,i+2,i+3)}
 shadowG.setAttribute('position',new T.BufferAttribute(sv,3).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('opacity',new T.BufferAttribute(al,1).setUsage(T.DynamicDrawUsage))
 shadowG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shadowG.setIndex(sf)
 const shadeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float opacity;varying vec3 contact17;void main(){contact17=vec3(uv,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 contact17;void main(){float q=dot(contact17.xy,contact17.xy);gl_FragColor=vec4(.035,.05,.076,contact17.z*max(0.,exp(-4.*q)-.018));}'})
 const shadows=new T.Mesh(shadowG,shadeMat);shadows.frustumCulled=false;shadows.name='Guest | contacts';root.add(shadows)
 function contact(i,x,z,w,d,yaw,a){
   const c=cos(yaw),s=sin(yaw)
   for(let j=0;j<4;j++){
     const u=j>1?w:-w,v=(j===1||j===2)?d:-d,k=i*4+j
     sv[k*3]=x+u*c+v*s;sv[k*3+1]=.011;sv[k*3+2]=z+v*c-u*s;al[k]=a
   }
 }
 function align(obj,a,z,len){
   obj.position.copy(a)
   const axis=a.clone().sub(z),length=axis.length()
   obj.scale.y=length/len;obj.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 // A shared two-link IK solver. The guide vector chooses the knee/elbow side.
 function link(a,z,pole,r){
   const ax=z.clone().sub(a),d=ax.length();ax.normalize()
   pole.addScaledVector(ax,-pole.dot(ax))
   if(pole.lengthSq()<1e-8)pole.set(.0001,0,.0001)
   return a.clone().lerp(z,.5).addScaledVector(pole.normalize(),sqrt(max(.00003,r*r-d*d*.25)))
 }
 const up=V(0,1,0),axis=V(...(fit.steeringAxis??fit.wheelAxis??[0,.30774,-.95147])).normalize()
 const H=V(...(fit.hinge??fit.frontHinge??[.847,.72,.88])),wheel=V(...(fit.steering??[.388,.981,.545]))
 const seat=V(...(fit.seat??[.392,.57,.083]))
 const outside=V(...(fit.outer??[.898,.886,-.007])),inside=V(...(fit.inner??[.678,.79,.310]))
 const roof=fit.roof??(fit.height??1.55)-.16, sill=fit.sill??.338, floor=fit.floor??.307
 const gripX=fit.innerX??Math.min(inside.x-.055,H.x-.226)
 const edgeZ=fit.edgeZ??outside.z-.19, rimR=fit.wheelRadius??.15
 const endZ=Math.min(seat.z,wheel.z-(fit.key==='morning'?.385:.41)),endX=seat.x
 const dx=outside.x-.898,dz=outside.z+.007,dy=seat.y-.57
 const stepX=Math.max(dx, (fit.width??1.88)/2-.94)
 const aperture=clip(roof-1.385,-.15,.32),maxOpen=fit.frontDoor??67
 const footEnd=fit.toeZ!=null?Math.min(wheel.z+.28,fit.toeZ-.204):wheel.z+.27
 const reachZ=inside.z-.31-(endZ-.083)
 const hingeLift=clip((sill-.32)*.58,0,.12)
 const edgeH=clip(outside.y+.022,.84,1.10)
 const openDx=(outside.x+.068-H.x)*cos(maxOpen*PI/180)-(edgeZ-H.z)*sin(maxOpen*PI/180)+H.x-1.885
 const steerBasis=V(0,-axis.z,axis.y).normalize()
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const door=t=>maxOpen*PI/180*smooth((t-.30)/.17)*(1-smooth((t-.84)/.16))
 const stats=root.userData.rider={triangles:idx.length/3+6,draws:2,hands:[],feet:[],hip:[],head:[]}
 // Monotone piecewise cubic trajectory. The pelvis starts at walking speed,
 // slows during the grasp and turns in towards the cushion below the roof rail.
 function track(rows){
   const n=rows.length-1
   const slope=(i,j)=>(rows[i+1][j]-rows[i][j])/(rows[i+1][0]-rows[i][0])
   const tangent=rows.map((r,i)=>r.map((v,j)=>{
     if(i===0)return slope(0,j)
     if(i===n)return 0
     const a=slope(i-1,j),c=slope(i,j)
     return a*c<=0?0:2*a*c/(a+c)
   }))
   return t=>{
     let i=0
     while(i<n-1&&t>rows[i+1][0])i++
     const a=rows[i],c=rows[i+1],h=c[0]-a[0],u=clip((t-a[0])/h)
     return a.slice(1).map((v,k)=>lerp(v,c[k+1],smooth(u))+u*(1-u)*h*((1-u)*tangent[i][k+1]-u*tangent[i+1][k+1]))
   }
 }
 // t, hip x/y/z, torso pitch, yaw, roll, head counterturn
 const spine=track([
   [0,1.337,.904,-1.777,.041,-.016,0,-.085],
   [.147,1.317,.906,-.913,.041,-.11,0,-.3],
   [.22,1.32,.9,-.49,.087,-.49,.012,-.21],
   [.30,1.318,.876,-.485,.304,-.873,.084,-.07],
   [.35,1.337,.881,-.413,.24,-.461,.08,-.12],
   [.406,1.476,.87,-.182,.164,.059,.051,-.27],
   [.47,1.46,.871,.055,.115,.24,.051,-.49],
   [.524,1.322,.754,.108,.435,-.22,.425,-.59],
   [.56,1.198,.729,.117,.54,-.24,.758,-.34],
   [.607,1.035,.705,.15,.446,-.14,.77,-.15],
   [.667,.781,.703,.142,.244,.082,.665,.02],
   [.712,.575,.674,.132,.225,.222,.464,.033],
   [.76,.461,.649,.117,.316,.346,-.016,.235],
   [.837,.463,.649,.106,.326,.346,-.458,.415],
   [.878,.433,.649,.096,.276,.247,-.317,.493],
   [.945,.394,.649,.083,-.083,.077,-.054,.226],
   [1,.392,.649,.083,-.160,0,0,0]
 ])
 // Descending t: return to the door, release the pull, lead with the eyes,
 // pivot away on the planted foot and walk forward towards the rear of the bay.
 const departure=track([
   [0,1.336,.904,-1.56,.041,3.231,0,-.053],
   [.064,1.429,.906,-1.097,.052,3.31,-.012,-.079],
   [.128,1.574,.899,-.746,.069,2.734,.015,.36],
   [.186,1.498,.891,-.518,.071,1.556,.022,.438],
   [.239,1.37,.898,-.495,.073,.404,.022,.44],
   [.271,1.332,.889,-.489,.181,-.522,.073,.315],
   [.30,1.318,.876,-.485,.304,-.873,.084,-.07]
 ])
 let previous=[]
 function pose(phase,steeringWheelRadians=0,actualDoorRad,exiting=false){
   const t=clip(phase),angle=actualDoorRad??door(t)
   if(previous[0]===t&&previous[1]===steeringWheelRadians&&previous[2]===angle&&previous[3]===exiting)return root
   previous=[t,steeringWheelRadians,angle,exiting]
   const e=(a,c)=>smooth((t-a)/(c-a))
   const held=pt=>pt.sub(H).applyAxisAngle(up,-angle).add(H)
   // Handle measurements refer to the grip surface, not the centre of a palm.
   const outer=held(V(outside.x+.032,outside.y+.009,outside.z-.008))
   const pull=held(V(inside.x-.051,inside.y,inside.z))
   const away=exiting&&t<.30
   const walking=away?1-e(.118,.225):1-e(.16,.22)
   const cycle=away?PI*(1-t/.064):t*3*PI/.22
   const brace=e(.49,.614)*(1-e(.694,.785))
   const slide=e(.52,.742),sit=e(.657,.78),reach=(away?e(.254,.30):e(.22,.30))*(1-e(.369,.414)),close=e(.748,.838)*(1-e(.944,1))
   let [x,y,z,pitch,yaw,roll,watch]=(away?departure:spine)(t)
   const seated=e(.531,.750),stepShift=e(.331,.459)*(1-e(.468,.625))
   const vertical=e(.463,.641)
   x+=lerp(stepX,endX-.392,seated)+.45*stepShift*(openDx-stepX)
   z+=lerp(dz,endZ-.083,e(.372,.691))+.39*reachZ*close
   y+=dy*vertical+.26*hingeLift*brace
   // Low sedans require more bend, high roof rails permit a more upright entry.
   const dip=clip(aperture-.82*dy,-.087,.19)
   roll-=dip*.86*brace; pitch-=dip*.29*brace
   roll+=.08*close*clip(reachZ/.12)
   pitch+=.14*close*clip(reachZ/.10)
   // Move clear of the swept rear edge while the door starts opening.
   const aside=e(.308,.398)*(1-e(.421,.472))
   x+=aside*(.145+.3*clip(H.z-.925,0,.14));z-=aside*.125
   z-=.040*e(.478,.523)*(1-e(.56,.64))
   // Turn at the Morning's B-pillar before entering the narrower opening.
   if(fit.key==='morning')z-=.102*e(.40,.476)*(1-e(.519,.655))
   yaw-=clip((outside.z+.007)*.64,-.12,.12)*reach
   // Lean into the inside pull instead of stretching the wrist.
   // Turn the upper body to place the shoulder ahead of the ribs during
   // the door pull. This keeps the hair away from the sloped A-pillar.
   const pullTurn=e(.695,.767)*(1-e(.875,.982))
   const crouch=clip((1.46-roof)/.137)
   yaw=lerp(yaw,-.462,pullTurn*crouch)
   roll=lerp(roll,-.066,pullTurn*crouch)
   pitch=lerp(pitch,.185,pullTurn*crouch)
   watch+=.43*pullTurn*crouch
   if(close>0){
     const shoulder=V(.166,.361,.003).applyEuler(new T.Euler(pitch,yaw,roll,'YXZ')).add(V(x,y,z))
     const to=pull.clone().sub(shoulder),d=to.length()
     const armSpan=.656+.057*crouch
     if(d>armSpan){
       const f=clip((d-armSpan)/d,0,.32)*smooth(close)
       x+=to.x*f;z+=to.z*f;y+=clip(to.y*f,-.026,.026)
     }
   }
   const turnOut=away?1-e(.175,.296):0,gaitYaw=turnOut*yaw
   const hip=V(x+.014*sin(cycle)*walking*(away?-1:1),y-.013*cos(cycle*2)*walking,z)
   // Follow the curved side aperture with a smooth waist drop.
   const guide=V(0,.624,.032).applyEuler(new T.Euler(pitch,yaw+.038*cos(cycle)*walking,roll,'YXZ')).add(hip)
   const clear=e(.439,.55)*(1-e(.727,.867))
   const ceiling=roof-.171+.055*smooth((H.x-.09-guide.x)/.3)
   hip.y-=Math.max(0,guide.y-ceiling)*clear
   // Settle slightly more upright on deep bolsters as the door closes.
   const seatEase=['santafe','ev6','seltos','ray'].includes(fit.key)?e(.896,.968):e(.937,.988)
   const seatedLean=({morning:.171,avante:.218,grandeur:.135,sorento:.20,ray:.199,spark:.222,ev6:.285,seltos:.18,tivoli:.18,qm6:.18,rexton:.18,sonata:.222,sm6:.20,malibu:.20,bmw3:.20,bmw5:.20,a4:.299,a6:.20,w205:.20,w213:.20,palisade:.086,carnival:.038,santafe:.232}[fit.key]||0)*seatEase
   pitch+=seatedLean
   const coat=b.coat
   coat.position.copy(hip);coat.rotation.set(pitch,yaw+.038*cos(cycle)*walking,roll,'YXZ')
   b.pelvis.position.copy(hip);b.pelvis.rotation.set(pitch*.21,yaw*(.402+.598*turnOut),0,'YXZ')
   const body=(x,y,z)=>V(x,y,z).applyQuaternion(coat.quaternion).add(hip)
   const head=b.face
   head.position.copy(body(0,.624,.032))
   head.position.z-=.027*crouch*e(.675,.727)*(1-e(.827,.93))
   head.rotation.set(.058*walking+.254*reach+.4*brace+.097*close+.04*sit,yaw+watch,roll*.42,'YXZ')
   // Only the head and neck clearances are vehicle-specific. Keep the contact IK fixed.
   const sweepHead=(fit.key==='morning'||fit.key==='santafe'||fit.key==='tucson')?e(.359,.405)*(1-e(.432,.488)):0
   const dipHead=e(.672,.76)*(1-e(.932,.99))
   const railHead=e(.670,.753)*(1-e(.915,.976))
   let tuck=0
   if(fit.key==='morning'){
     tuck=.039*dipHead
     head.position.z-=.021*dipHead
     head.position.x-=.011*railHead
   }else if(fit.key==='avante'||fit.key==='grandeur'){
     tuck=(fit.key==='avante'?.051:.044)*dipHead
     head.position.z-=.028*dipHead
   }else if(fit.key==='tucson'||fit.key==='carnival'){
     tuck=(fit.key==='tucson'?.052:.025)*railHead
     head.position.x-=(fit.key==='carnival'?.049:.038)*railHead
     head.position.z-=.016*railHead
   }
   if(['tivoli','rexton','qm6','seltos'].includes(fit.key))head.position.z-=.037*e(.367,.399)*(1-e(.435,.462))
   if(fit.key==='sorento')head.position.z-=.048*e(.364,.403)*(1-e(.436,.468))
   if(fit.key==='ev6'){head.position.x-=.049*railHead;tuck=.070*railHead;head.position.z-=.022*railHead}
   if(['sm6','malibu','w205','w213','bmw3','bmw5','a4','a6'].includes(fit.key)){
     tuck=({sm6:.032,malibu:.03,w205:.05,w213:.052}[fit.key]||.055)*e(.67,.749)*(1-e(.931,.984))
     head.position.z-=.019*railHead
   }
   if(['seltos','qm6','tivoli','rexton'].includes(fit.key)){tuck=({seltos:.092,qm6:.116,tivoli:.089,rexton:.071}[fit.key])*railHead;head.position.x-=.047*railHead}
   head.position.y-=tuck
   head.position.z-=(fit.key==='santafe'?.054:.038)*sweepHead
   head.rotation.x+=4.1*tuck
   head.position.z+=.142*seatedLean
   head.position.y-=.090*seatedLean
   head.rotation.x+=.31*seatedLean
   stats.hip=hip.toArray();stats.head=head.position.toArray();stats.reach=0;stats.pull=0
   contact(2,hip.x-.05,hip.z,.461,.521,0,.34*(1-slide))
   for(let j=0;j<2;j++){
     const inner=j===0,s=inner?-1:1
     // Alternating planted feet. Inside foot clears the sill before the pelvis
     // moves sideways. The second foot follows as the driver sits back.
     const start=inner?.49:.654,end=inner?.71:.832
     let lift=0
     const foot=V(1.337+s*.089,.0795,inner?-1.978:-1.562)
     function step(a,c,u,v,h=.073){
       const f=e(a,c)
       foot.x=lerp(foot.x,u,f);foot.z=lerp(foot.z,v,f)
       lift+=h*sin(PI*f)
     }
     if(inner){
       step(0,.073,1.221,-1.116);step(.147,.22,1.205,-.379,.06)
       step(.392,.482,1.188,.111,.064)
     }else{
       step(.073,.147,1.407,-.695);step(.30,.392,1.577,-.327,.055)
       step(.41,.531,1.296,.041,.063)
     }
     if(away){
       lift=0
       if(inner){
         step(.295,.241,1.417,-.392,.035)
         step(.186,.128,1.662,-.922,.064)
         foot.x+=.186*sin(PI*e(.186,.128))
         step(.064,0,1.378,-1.77,.067)
       }else{
         step(.241,.186,1.449,-.709,.046)
         step(.128,.064,1.294,-1.31,.076)
       }
     }
     foot.x+=stepX+(inner?0:.48)*(openDx-stepX)*e(.30,.408)
     foot.z+=dz
     const cross=e(start,end),sweep=sin(PI*cross)
     foot.y+=lift
     foot.lerp(V(endX+s*.111,floor+.095,footEnd+(inner?.013:-.035)),cross)
     foot.y+=sweep*((inner?.322+.295*(1-cross)*(1-cross):.299)+hingeLift)
     foot.z+=sweep*(inner?-.115:-.029)
     // Short JA footwell. Plant the right toe at the accelerator, left on the footrest.
     const compactFit=fit.key==='morning'
     if(compactFit) {
       foot.z+=cross*((inner?.553:.535)-(footEnd+(inner?.013:-.035)))
       foot.x+=cross*(inner?.024:-.018)
       foot.y+=.069*cross
       if(inner){
         foot.y-=.165*sweep
         foot.z=lerp(foot.z,.535+.018*e(.665,.72),e(.536,.61))
       }else{
         foot.y-=.077*sweep
         foot.z=lerp(foot.z,.527+.008*e(.801,.835),e(.711,.77))
       }
     }
     const joint=hip.clone().add(V(s*.091,0,0).applyAxisAngle(up,gaitYaw))
     const pole=V(s*(.03+.125*sit+(away?.29*e(.068,.126)*(1-e(.157,.201)):0))-.22*reach-(inner?.21:.145)*sweep,.28*slide+(inner?.27:.69)*sweep,1).applyAxisAngle(up,gaitYaw)
     // Lift the outside knee to the side of the steering rim, then plant the shoe.
     if(!inner)pole.x+=.69*sweep
     else pole.x-=.044*e(.698,.731)*(1-e(.738,.76))
     const knee=link(joint,foot,pole,.432-.0105*slide)
     if(compactFit){
       // Thread the right knee under the lower spoke before drawing the other leg in.
       const seatBlend=inner?e(.593,.679):e(.706,.816)
       const kneeGuide=V(endX+(inner?-.161:.182),floor+.366,wheel.z-.028)
       if(inner){
         kneeGuide.x+=.354*(1-e(.651,.742))
         kneeGuide.y-=.034*e(.624,.679)*(1-e(.715,.763))
         kneeGuide.z-=.056*(1-e(.646,.746))
       } else {
         kneeGuide.x+=.315*(1-e(.713,.831))
         kneeGuide.z-=.064*(1-e(.72,.817))
       }
       knee.lerp(kneeGuide,seatBlend)
     }
     align(b['thigh'+s],joint,knee,.432);align(b['shin'+s],knee,foot,.425)
     const boot=b['shoe'+s]
     let toe=-.39*reach-(inner?.17:.31)*sweep+s*.058
     if(compactFit)toe-=inner?.81*e(.56,.615)*(1-e(.62,.679)):.83*e(.713,.765)*(1-e(.805,.855))+.163*cross
     if(away)toe=inner?
       -.448+.97*e(.295,.235)+.47*e(.235,.186)+1.884*e(.186,.128)+.26*e(.092,.01):
       -.332+.49*e(.289,.241)+1.835*e(.241,.186)+.877*e(.189,.133)+.435*e(.128,.064)
     boot.position.copy(foot);boot.rotation.set(2.11*lift-.19*sweep-(compactFit?.303:.215)*cross,toe,0,'YXZ')
     stats.feet[j]=foot.toArray()
     contact(j,foot.x+.042*sin(toe),foot.z+.042*cos(toe),.145,.304,toe,.8*(1-cross)*clip(1-lift*13-.91*sweep))
     const shoulder=body(.166*s,.361,.003)
     if(!inner&&close>0){
       const f=pull.clone().sub(shoulder),r=f.length()
       if(r>.655)shoulder.addScaledVector(f,smooth(close)*Math.min(.036,r-.655)/r)
     }
     const swing=-s*.337*cos(cycle)*walking
     const grip=V(s*.238,shoulder.y-hip.y-(.615+.029*walking)*cos(swing),.061+.54*sin(swing))
       .applyAxisAngle(up,gaitYaw).add(hip)
     const rim=V(s*.94,0,0).addScaledVector(steerBasis,.340).normalize().multiplyScalar(rimR)
       .applyAxisAngle(axis,clip(steeringWheelRadians,-.67,.67)).add(wheel)
     if(inner){
       grip.lerp(shoulder.clone().add(V(-.083,-.563,-.087).applyAxisAngle(up,gaitYaw)),(away?e(.232,.289):e(.17,.276))*(1-e(.41,.505)))
       const support=e(.468,.688)
       grip.lerp(rim,support)
       grip.y+=.177*sin(PI*support);grip.z+=.075*sin(PI*support)
     }else{
       grip.lerp(hip.clone().add(V(.227,.17,.363)),e(.443,.53))
       grip.lerp(outer,reach)
       // Wrap the wrist around the door's rear edge, then pull from inside.
       const wrap=e(.369,.409)*(1-e(.548,.607))
       if(wrap>0){
         const edgeGrip=held(V(lerp(outside.x+.068,gripX,e(.406,.464)),edgeH,edgeZ-.09+.171*e(.445,.506)))
         grip.lerp(edgeGrip,wrap)
       }
       grip.lerp(rim,e(.574,.723))
       // Keep the knuckles on the inner side while moving away from the trailing edge.
       if(t>.446 && t<.686){
         const normal=V(cos(angle),0,sin(angle))
         const clearance=grip.clone().sub(H).dot(normal)+H.x-gripX
         if(clearance>0)grip.addScaledVector(normal,-clearance*e(.446,.465))
       }
       grip.lerp(pull,close)
     }
     const to=grip.clone().sub(shoulder),length=to.length()
     if(length>.687)grip.copy(shoulder).addScaledVector(to,.687/length)
     if(!inner&&reach===1&&t<=.369)stats.reach=outer.distanceTo(grip)
     if(!inner&&close===1)stats.pull=pull.distanceTo(grip)
     const elbow=link(shoulder,grip,V(s*(.59+.3*reach-.236*brace-.324*walking-.4*sit),-.49-1.48*sit,-1-.25*reach-.534*brace).applyAxisAngle(up,gaitYaw),.334)
     const wrist=grip.clone().lerp(elbow,.187)
     align(b['sleeve'+s],shoulder,elbow,.30)
     align(b['arm'+s],elbow,wrist,.296)
     const palm=b['hand'+s];palm.position.copy(grip)
     palm.quaternion.setFromUnitVectors(up,wrist.clone().sub(grip).normalize())
     if(!inner && reach>0){
       const q=new T.Quaternion().setFromEuler(new T.Euler(-1.26,-angle,0,'YXZ'))
       palm.quaternion.slerp(q,reach)
     }
     stats.hands[j]=grip.toArray()
   }
   shadows.visible=t<.826;stats.draws=shadows.visible?2:1
   if(shadows.visible)for(const a of ['position','opacity'])shadowG.attributes[a].needsUpdate=true
   return root
 }
 function dispose(){
   root.removeFromParent();rig.dispose();geo.dispose();m.dispose();shadowG.dispose();shadeMat.dispose()
 }
 pose(0)
 return {root,pose,door,dispose}
}

/* AN'S Cars 25 | local model factory, no external assets */
const cache=new Map()
function resources(key,base){
 if(!/^[a-z0-9]+$/.test(key))throw new TypeError('model key')
 const dir=new URL(key+'/',base).href
 const data=async (p,as)=>{const res=await fetch(dir+p);if(!res.ok)throw Error(res.status+' '+dir+p);return res[as]()}
 if(!cache.has(dir))cache.set(dir,Promise.all([data('fit.json','json'),...['near','far','mid'].map(l=>data('models/'+key+'_'+l+'.glb','arrayBuffer'))]).catch(e=>{cache.delete(dir);throw e}))
 return cache.get(dir)
}
function create(T,fit,near,mid,far,{lite=false,seed=0,serial,paint,lod=0}={}){
 const car=makeEV6(T,near,far,{...fit,lite},mid)
 if(paint!=null)car.setPaint(paint)
 else if(Number.isInteger(serial))car.setPaint(car.paintFor(serial,seed))
 car.setLOD(lod)
 return car
}
const origin=new URL('./',document.currentScript?.src||document.baseURI).href
async function load(T,key,opt={}){
 const base=new URL(opt.base||origin,document.baseURI).href
 const [fit,n,f,m]=await resources(key,base)
 return create(T,fit,n,m,f,opt)
}
// Static distant parking. One shared surface per atlas, a single draw for a mixed batch.
const lots=new Map(),parkingMaterials=new WeakMap()
function acquireParkingMaterial(T,texture){
 let record=parkingMaterials.get(texture)
 if(!record){
  texture.flipY=false
  texture.encoding=T.LinearEncoding
  texture.premultiplyAlpha=false
  texture.needsUpdate=true
  const material=new T.ShaderMaterial({
   name:'ANS25 parking',side:T.DoubleSide,uniforms:{atlas:{value:texture}},
   vertexShader:`attribute vec3 paint;
   varying vec3 coat;
   varying vec2 st;
   void main(){
    st=uv;coat=paint;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec3 coat;
   varying vec2 st;
   uniform sampler2D atlas;
   void main(){
    vec4 sample25=texture2D(atlas,st);
    vec3 radiance=sample25.rgb+coat*max(0.,(sample25.a-.20)*1.25);
    gl_FragColor=vec4(radiance,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
   }`
  })
  record={material,refs:0}
  parkingMaterials.set(texture,record)
 }
 record.refs++
 return record
}
function createParking(T,data,texture,rows){
 const entries=[]
 let count=0,length=0
 for(const row of rows){
  const m=data.models[row.key]
  if(!m||!Array.isArray(m.p))throw new RangeError('model '+row.key)
  entries.push({m,start:count})
  count+=m.p.length/3;length+=m.i.length
 }
 const geometry=new T.BufferGeometry()
 const p=new Float32Array(count*3),uv=new Float32Array(count*2),paint=new Float32Array(count*3)
 const index=count>=65535?new Uint32Array(length):new Uint16Array(length)
 const colors=new T.BufferAttribute(paint,3)
 function setPaintAt(i,code){
  const {m,start}=entries[i],hex=m.paint[code??m.default]||code
  if(!/^#[0-9a-f]{6}$/i.test(hex))throw new RangeError('parking paint '+code)
  const n=parseInt(hex.slice(1),16),c=new T.Color().setRGB((n>>16)/255,((n>>8)&255)/255,(n&255)/255).convertSRGBToLinear()
  for(let j=0;j<m.p.length;j+=3)c.toArray(paint,3*start+j)
  colors.needsUpdate=true
 }
 let off=0
 entries.forEach(({m,start},i)=>{
  const {x=0,y=0,z=0,yaw=0,paint:code}=rows[i]
  const s=Math.sin(yaw),c=Math.cos(yaw)
  for(let j=0;j<m.p.length;j+=3){
   const a=m.p[j]*.001,b=m.p[j+2]*.001,v=3*start+j
   p[v]=x+c*a+s*b;p[v+1]=y+m.p[j+1]*.001;p[v+2]=z+c*b-s*a
  }
  for(let j=0;j<m.uv.length;j++)uv[2*start+j]=m.uv[j]/32768
  for(const q of m.i)index[off++]=start+q
  setPaintAt(i,code)
 })
 geometry.setAttribute('position',new T.BufferAttribute(p,3))
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 geometry.setAttribute('paint',colors)
 geometry.setIndex(new T.BufferAttribute(index,1))
 geometry.computeBoundingSphere()
 const shared=acquireParkingMaterial(T,texture),mesh=new T.Mesh(geometry,shared.material)
 mesh.name='ANS25_Parked'
 let alive=true
 function dispose(){
  if(!alive)return
  alive=false;mesh.removeFromParent();geometry.dispose()
  if(--shared.refs===0){shared.material.dispose();parkingMaterials.delete(texture)}
 }
 return {mesh,root:mesh,count:rows.length,triangles:index.length/3,setPaintAt,dispose}
}
async function loadParking(T,rows,{base=origin}={}){
 const url=new URL(base,document.baseURI)
 const key=url.href
 if(!lots.has(key)){
  const request=Promise.all([
   fetch(new URL('parking25.json',url)).then(r=>{if(!r.ok)throw Error('parking25 '+r.status);return r.json()}),
   new T.TextureLoader().loadAsync(new URL('parking25.png',url).href)
  ]).catch(e=>{lots.delete(key);throw e})
  lots.set(key,request)
 }
 const [data,texture]=await lots.get(key)
 return createParking(T,data,texture,rows)
}
function clearCache(){
 cache.clear()
 for(const value of lots.values())value.then(([,tex])=>tex.dispose(),()=>{})
 lots.clear()
}
g.ANSCars25=Object.freeze({create,load,createParking,loadParking,clearCache})

})(window)
