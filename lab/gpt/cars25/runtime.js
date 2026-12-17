(function(g){'use strict';
// AN'S Cars 25, based on the Cars 2 EV6 controller. The GLBs are tightly packed.
function makeEV6(T,dataNear,dataFar,fit,dataMid,tlmaps) {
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
  if(fit.key==='tucson'){
   if(tucsonSwatches[code])for(const level of [near,mid,far])for(const m of level.shell)m.color.setRGB(...tucsonSwatches[code])
  }else{
   if(code==='YP5'){for(const level of [near,mid,far])for(const m of level.shell)m.color.setRGB(.017,.051,.129)}
  const chosen=({avante:{PM2:'596b92'},grandeur:{NGM:'887e78'},palisade:{R8N:'063a31'},santafe:{ZGE:'875849'},seltos:{PLU:'508796'},tivoli:{ADE:'8e8d98'},morning:{KCS:'c6c3c1'},ev6:{CR5:'920918'},bmw3:{A89:'09375d'},a4:{LY8S:'664e43'},a6:{LY1P:'857873'},w205:{197:'08090b'},w213:{775:'929aa8'}}[fit.key]||{})[code]
  if(chosen){const n=parseInt(chosen,16);for(const level of [near,mid,far])for(const m of level.shell)m.color.setRGB(linear(n>>16),linear(n>>8),linear(n))}
  const title=colors.find(c=>c[1]===code)[0]
  accent.value.y=fit.key==='seltos'&&code==='PLU'?1.43:fit.key==='tivoli'&&code==='ADE'?1.44:0
  accent.value.z=/펄|메탈|pearl|metal|PM2|YP5|NGM/i.test(title+code)?.84:.43
  accent.value.w=/매트|무광|matte/i.test(title)?1:0
  }
   if(fit.studioResponse) pigmentTuning.value.fromArray(fit.studioMatch===code?fit.studioResponse:[1,1,1,1])
   state.paint=code
  root.dispatchEvent({type:'paintchange',code})
  return code
 }
 // Studio developed for this TL. The environment is radiance encoded with sqrt(x / 7.8).
 const accent={value:new T.Vector4()}
 const tucsonSwatches={U5S:[.333,.348,.363],PKW:[.746,.744,.722],S5W:[.162,.017,.033],TCM:[.009,.010,.012],Z5G:[.069,.076,.078],R5U:[.016,.077,.148]}
 const shapeData={
  avante:[.888,.084,.396,.95],grandeur:[.937,.045,.412,.89],palisade:[1.052,.012,.467,.80],sorento:[1.008,.043,.461,.76],
  morning:[.931,.089,.400,.83],santafe:[1.054,.009,.48,.87],tucson:[.965,.079,.531,1.],
  carnival:[1.012,.038,.454,.91],ev6:[.939,.081,.398,.84],k5:[.879,.072,.39,.97],sonata:[.903,.069,.405,.86],
  ray:[.908,.006,.359,.76],seltos:[.976,.055,.46,.95],sm6:[.904,.044,.435,.88],qm6:[.982,.065,.471,.89],
  tivoli:[.94,.059,.437,.9],rexton:[1.05,.027,.505,.88],spark:[.893,.094,.383,.92],malibu:[.9,.075,.412,.94],
  w205:[.904,.067,.402,.91],w213:[.923,.047,.419,.85],bmw3:[.872,.059,.38,.90],bmw5:[.90,.045,.406,.86],
  a4:[.9,.045,.388,.80],a6:[.918,.06,.395,.83]
 }[fit.key]
 const sweep={value:new T.Vector4(...shapeData)}
 const modelAdjust={value:new T.Vector4(fit.key==='ev6'?1:0,fit.key==='k5'?1:0,({w205:1.0,w213:.8,bmw3:.92,bmw5:.84,a4:.83,a6:.86}[fit.key]||0),fit.key==='grandeur'?1:0)}; const adjust={value:new T.Vector4(...(fit.studioResponse||[1,1,1,1]))}
 const pigmentTuning={value:new T.Vector4(1,1,1,1)};const dims={value:new T.Vector4(fit.width/1.85,fit.height/1.645,fit.length/4.475,fit.radius)}
 const axle={value:new T.Vector4(fit.frontZ,fit.rearZ,fit.key==='avante'?1:0,fit.key==='tucson'?1:0)}
 const lightState={value:new T.Vector4()},indicator={value:new T.Vector2()}
 function coatLayer(name){
  const glass=name==='glass', shell=name==='shell', rubber=['rubber','sidewall','seal','graphite'].includes(name)
  const lens=name==='headLens'||name==='tailLens'
  const metal=['mirror','chrome','metal','aluminum','disc','pad'].includes(name)
  const lamp=['tailLamp','headLamp','signalF','signalR','reverseLamp','drl'].includes(name)
  const high=name==='piano'||name==='lampBlack'
  const opts={name,side:glass&&["tucson","santafe","k5"].includes(fit.key)||lens?T.FrontSide:T.DoubleSide,vertexColors:true,metalness:metal?.55:shell?.34:high?.25:glass?.07:.08,roughness:metal?.24:high?.165:shell?.335:glass?.21:rubber?.89:.47,transparent:glass||lens,depthWrite:!(glass||lens),opacity:glass?.84:name==='headLens'?.105:name==='tailLens'?.225:1}
  const m=shell&&!fit.lite?new T.MeshPhysicalMaterial({...opts,clearcoat:.95,clearcoatRoughness:.165}):new T.MeshStandardMaterial(opts)
  if(glass||lens)m.forceSinglePass=true
  m.customProgramCacheKey=()=>'TLE.studio.'+name
  m.onBeforeCompile=function(s){
   s.uniforms.family=modelAdjust;s.uniforms.tuning=shell?pigmentTuning:adjust;s.uniforms.dims=dims;s.uniforms.sweep=sweep;s.uniforms.axle=axle;s.uniforms.finishControls=accent
   s.uniforms.north={value:tlmaps.NorthLight_2k}
   s.uniforms.grit={value:tlmaps.Mould_1k}
   s.uniforms.pearl={value:tlmaps.Pearl_1k}
   s.uniforms.lamps=lightState;s.uniforms.turners=indicator
   s.vertexShader='attribute vec3 profile; varying vec3 carPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n carPt=profile;')
   s.fragmentShader='varying vec3 carPt;uniform vec4 dims;uniform vec4 tuning;uniform vec4 family;uniform vec4 sweep;uniform vec4 axle;uniform vec4 finishControls;uniform sampler2D north;uniform sampler2D grit;uniform sampler2D pearl;uniform vec4 lamps;uniform vec2 turners;\n'+s.fragmentShader
   let code=`
    vec3 vdir=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
    vec3 dir=inverseTransformDirection(reflect(-vdir,normal),viewMatrix);
    vec3 norm=inverseTransformDirection(normal,viewMatrix);
    float fres=1.-clamp(abs(dot(normal,vdir)),0.,1.);
    float fr=fres*fres*fres;
    vec3 p=carPt;float h=p.y, z=p.z, ax=abs(p.x);
    vec2 tc=vec2(.5+atan(dir.z,dir.x)*.159154943,.5+asin(clamp(dir.y,-.999,.999))*.318309886);
    vec3 l0=texture2D(north,tc).rgb;
    vec3 envi=l0*l0*7.8;
    float baseY=dot(diffuseColor.rgb,vec3(.233,.625,.142));
    float sky=smoothstep(-.45,.89,norm.y);
    float viewSide=1.-smoothstep(.20,.74,abs(norm.y));
   `
   if(shell)code+=`
    vec3 speck=texture2D(pearl,(p.zy+vec2(.23,.71)*p.x)*1.43,-1.0).rgb-vec3(.5,.5,.394);
    // Use panel-space curves to keep long highlights flowing across both hinges.
    float yy=h;
    float bodyz=z;
    z/=dims.z;
    float flank=smoothstep(.704,.871,ax/dims.x)*(1.-smoothstep(1.52,1.99,abs(z)))*(1.-smoothstep(sweep.x+.133,sweep.x+.25,h));
    float panel=1.-smoothstep(.8,1.246,abs(z));
    float approach=smoothstep(.14,.984,abs(norm.x));
    float key=sweep.x-sweep.y*z+.016*sin(2.3*z-1.);
    float press=abs(h-(.643+.204*z));
    float crease=exp(-pow(press*37.,2.))*axle.z*(1.-smoothstep(.54,1.14,abs(z)));
    float line=h-key;
    float bevel=smoothstep(.0,.027,line+.034);
    float hollow=exp(-pow(abs(line+.141)*8.1,2.));
    float channel=h-sweep.z+.034*z;
    float inset=exp(-pow(abs(channel-.066)*22.,2.))*panel;
    float strip=exp(-pow(abs(line-.044)*22.,2.0));
    float lift=.037*(1.-pow(min(1.,abs(z+.04)*1.09),3.));
    float edge=channel-.011-.032*z;
    float lower=smoothstep(-.02,.019,edge)*(1.-smoothstep(lift,.05+lift,edge))*(1.-smoothstep(.63,.84,abs(z+.026)));
    float slope=-.016+1.83*line+.168*bevel+.021*cos(2.8*z);
    float fender=exp(-pow(abs(length(vec2(bodyz-(bodyz>0.?axle.x:axle.y),h-dims.w))-dims.w*1.232)*32.,2.));
    vec2 uv=tc;
    uv.y=mix(tc.y,.50+clamp(slope,-.98,.98)*.32,.94*flank);
    uv+=speck.xy*.0013;
    vec3 L=texture2D(north,uv,1.21).rgb;
    L=7.8*L*L;
    float ambient=clamp(dot(outgoingLight,vec3(.24,.64,.12))/max(.002,baseY),.0,1.4);
    float diag=.455+.28*sky+.13*ambient+.046*dir.x;
    float shape=mix(diag,.59+.53*bevel-.23*hollow-.136*inset+.14*fender+.645*lower+.32*strip,.957*flank);
    float floorFalloff=smoothstep(.31,.69,h);
    vec3 pigment=mix(diffuseColor.rgb,vec3(baseY),.065);
    shape=mix(shape,.72,(1.-sweep.w)*.64)+.222*crease; vec3 value=pigment*shape*(.45+.55*floorFalloff);
    value+=pigment*(.109*L+.062*sky+.14*fr);
    float f0=.034+.056*fr;
    vec3 coat=L*f0*(.58+.42*sky)+vec3(.012,.016,.024)*sky;
    coat+=mix(vec3(.038),vec3(.092),vec3(fr))*(.086+.95*fr)+flank*(.025*strip+.073*lower+.084*fender);
    value+=coat*(.34+.66*floorFalloff);
    value+=(.033+L*.012)*speck.z*(.23+.77*sky);
    value*=mix(.77,1.,smoothstep(.006,.064,abs(line+.022))+.0)*(flank)+(1.-flank);
    if(axle.w<.5){
     value=mix(value,value*.77+pigment*.112,finishControls.w);
     value+=.013*crease*flank+speck.z*finishControls.z*.018;
     if(finishControls.y>.1 && yy>finishControls.y && abs(bodyz)<1.766)value=.008+.027*L+vec3(.018)*sky;
    }
    // CN7 pressed facets from the shoulder junction to the rising rear door seam
    if(axle.z>.5){
      float local=bodyz;
      float area=smoothstep(.74,.858,ax)*(1.-smoothstep(.845,1.2,abs(local+.073)));
      float shoulder=h-.73+.12*local;
      float diagH=h-.588-.217*local;
      float rocker=h-.343+.045*local;
      float bright=smoothstep(-.008,.012,shoulder)*(1.-smoothstep(.035,.212,shoulder));
      float lowerCut=(1.-smoothstep(-.005,.008,diagH))*smoothstep(-.011,.011,rocker);
      float scut=smoothstep(.298,.365,h)*(1.-smoothstep(.902,1.002,h));
      vec3 prim=pigment*(.472+.429*smoothstep(.431,.96,h));
      prim+=vec3(.01,.018,.031)*(.39+.61*sky)+.019*L;
      prim+=vec3(.193,.212,.246)*bright*(.55+.45*sky);
      prim*=.84+.16*smoothstep(-.054,.006,shoulder)+.172*lowerCut;
      prim+=vec3(.067,.071,.084)*smoothstep(.002,.1,-shoulder)*(1.-smoothstep(.12,.355,-shoulder))*(1.-lowerCut);
      prim*=.73+.27*smoothstep(-.012,.05,rocker);
      prim+=vec3(.071,.076,.093)*exp(-pow(abs(rocker+.029)*84.,2.));
      prim+=speck.z*.036+vec3(.025)*fr;
      value=mix(value,prim,area*scut*.959);
    }
    if(axle.w<.5 && tuning.w!=1.){
      float dark=1.-smoothstep(.023,.126,baseY);
      float gloss=mix(.965,.413,dark);
      value-=dark*(coat*.515+vec3(.008,.010,.013)*sky);
      value=mix(value,value*vec3(.83,.91,.96),dark*.43);
      value+=dark*.012*flank*strip;
      value*=tuning.xyz;
      value=mix(value,(value-vec3(baseY*.66))*tuning.w+vec3(baseY*.66),.8);
    }
    if(dims.z>1.068&&dims.z<1.09&&dims.y>1.046&&bodyz< -1.98){ float endpanel=smoothstep(2.06,2.265,-bodyz)*(1.-smoothstep(.752,.904,ax));value=mix(value,pigment*(.53+.48*sky)+.041*sky+.003*envi,endpanel*.68); }
    if(family.z>.1){
      float lane=flank*family.z;
      float gleam=exp(-pow(abs(line+.007)*102.,2.));
      float gloss=smoothstep(.11,.95,sky);
      float pickup=pow(abs(dot(dir,normalize(vec3(.24,.883,.417)))),36.);
      float blob=exp(-pow(abs(channel-.032)*34.,2.))*panel;
      float pale=1.-.66*smoothstep(.15,.58,baseY);
      value+=pale*lane*(.085*strip+.123*gleam+.055*blob+.054*fender)*(.77+.23*sky);
      value+=pale*family.z*vec3(.089,.092,.101)*pickup*(1.-.8*flank);
      value*=1.-.20*lane*hollow;
    }
    if(family.x+family.y>0.){
      float endside=smoothstep(1.43,1.995,abs(bodyz));
      float centrePanel=1.-smoothstep(.68,.932,ax);
      float deck=smoothstep(.64,.953,h);
      float shine=.075*exp(-pow(abs(ax-.543+.118*(abs(bodyz)-1.6))*10.,2.));
      float guide=.54+.435*deck+.017*sin(8.*h);
      float frame=smoothstep(.291,.721,h);
      vec3 silk=pigment*(guide+.057*sky+shine)+vec3(.016,.018,.024)*frame+.074*shine+.01*sky;
      silk+=.016*L/(1.+L);
      value=mix(value,silk,endside*(.49+.37*centrePanel)*frame);
    }
    if(axle.w<.5){float white=smoothstep(.56,.855,baseY);vec3 shoulder=max(vec3(0.),value-.49);value=mix(value,min(value,vec3(.49))+.437*(1.-exp(-shoulder*1.79)),white);}
    outgoingLight=max(vec3(.0005),value);
   `
   else if(glass)code+=`
    float soft=clamp(.48*dir.y+.42,0.,1.);
    float face=smoothstep(1.057,1.621,h/dims.y+.082*z);
    vec3 g=texture2D(north,tc,2.4).rgb;
    float skyLight=face*.028+.001+.017*soft;
    vec3 tinted=vec3(.60,.79,.884)*(skyLight+.059*fr);
    float band=exp(-pow(abs(h-1.326+.05*abs(z)-.11*dir.x)*20.,2.));
    float rake=1.-smoothstep(.94,1.25,z);
    outgoingLight=tinted*.54+.120*g*g+.005*envi+vec3(.015,.022,.027)*rake*band;
    if(axle.z>.5){float shine=smoothstep(.93,1.362,h);outgoingLight+=vec3(.092,.090,.096)*shine*(1.-smoothstep(.22,.80,abs(norm.z)));}
    if(tuning.w!=1.)outgoingLight*=.84;
    diffuseColor.a=clamp(.865+.07*fr+.036*face,.855,.98);
   `
   else if(lens)code+=`
    vec3 resin=${name==='tailLens'?'vec3(.205,.003,.006)':'vec3(.067,.076,.085)'};
    outgoingLight=mix(resin,resin+.12*envi+.165*fr,.74)+.026*diffuseColor.rgb;
    diffuseColor.a+=.078*fr;
   `
   else if(metal)code+=`
    float polished=${name==='chrome'||name==='mirror'?'1.0':'.46'};
    vec3 q=texture2D(north,tc,1.75).xyz;
    float scale=smoothstep(.021,.62,baseY);
    vec3 anodized=diffuseColor.rgb*(.16+.23*sky+.33*max(norm.y,.0))+.17*outgoingLight;
    outgoingLight=anodized+q*q*(1.51+.75*polished)*(.21+.79*scale)+(.018+.066*fr)*scale;
    if(z>2.062*dims.z&&h>.46&&h<.984){
      float fillet=.36+.64*pow(abs(cos(h*113.+.4*p.x)),4.);
      outgoingLight+=vec3(.50,.55,.59)*fillet*scale;
    }
    if(tuning.w!=1.&&h<.299&&abs(p.z)<.30&&ax<.16)outgoingLight*=1.32;
    if(h<.286&&abs(p.z)<.28&&ax<.16){
      float radial=cos(2.*atan(p.y,p.z)+.6);
      outgoingLight*=.78+.576*smoothstep(.22,.48,baseY)+.28*radial;
      outgoingLight+=vec3(.24,.24,.255)*smoothstep(.31,.57,baseY)*(.73+.5*radial);
    }
    ${name==='disc'?'float radius=length(carPt.xy);outgoingLight=diffuseColor.rgb*(.50+.172*cos(radius*2200.))+.032*envi;':''}
    ${name==='pad'?'outgoingLight=diffuseColor.rgb*.93+.027*envi;':''}
   `
   else if(rubber)code+=`
    vec3 dots=texture2D(grit,4.21*(p.yz+p.x*vec2(.32,.68))).xyz-vec3(.53,.51,.47);
    float outer=${name==='graphite'?'.68':name==='seal'?'.29':'.36'};
    outgoingLight=min(outgoingLight,vec3(.052))*.53+vec3(.009,.011,.014)*(.44+.59*sky)*outer+.002*envi+.0028*dots.r;
    ${name==='sidewall'||name==='rubber'?`
    float r=length(p.yz)/dims.w;
    float band=.5+.5*sin(542.*r);
    vec3 rubberCol=vec3(.0081,.009,.0108)*(.74+.32*sky+.142*band+.20*dots.g);
    float wall=smoothstep(.635,.75,r)*(1.-smoothstep(.945,1.,r));
    outgoingLight=.25*outgoingLight+rubberCol*.58+(.001+.003*fr+.0037*max(norm.y,0.))*wall;
    float ph=atan(p.y,p.z);
    float rimside=smoothstep(.859,.887,r)*(1.-smoothstep(.951,.99,r));
    float emboss=smoothstep(.1,.93,cos(88.*ph+7.*r))*rimside;
    float hand=clamp(.6+.35*norm.y,0.,1.);
    outgoingLight+=(.005+.014*emboss+.002*band)*rimside*hand;
    outgoingLight*=1.-.41*smoothstep(.956,1.,r)*smoothstep(.62,.88,cos(85.*ph+22.*abs(p.x)));
    
    `:''}
   `
   else if(high)code+=`
    outgoingLight=.40*outgoingLight+.013*envi+.004*sky+.017*fr;
    if(z<-1.64&&h>.98)outgoingLight*=vec3(.8,.4,.4);
    ${name==='lampBlack'?`
    float softPixel=smoothstep(.0065,.0145,fwidth(h));
    if(family.w>.5&&z< -1.96&&h>.807&&h<.856&&ax<.854){
      float lamp=max(lamps.y*.395,lamps.z);
      float turn=(p.x>0.?turners.x:turners.y)*smoothstep(.578,.61,ax);
      outgoingLight+=softPixel*(lamp*vec3(.434,.003,.0015)+turn*vec3(.556,.135,.002));
    }
    `:''}
    if(dims.z>1.068&&dims.z<1.09&&dims.y>1.046&&ax>.710&&h>1.10)outgoingLight=vec3(.009,.011,.014)+vec3(.014,.016,.018)*smoothstep(1.13,1.66,h)+envi*.00045;
   `
   else if(lamp)code+=`
    float power=${({headLamp:'lamps.x',drl:'max(.36,lamps.x)',tailLamp:'max(lamps.y*.47,lamps.z)',reverseLamp:'lamps.w',signalF:'(p.x>0.?turners.x:turners.y)',signalR:'(p.x>0.?turners.x:turners.y)'})[name]};
    vec3 tlRadiance=${name==='tailLamp'?'vec3(1.,.004,.006)':name.startsWith('signal')?'vec3(1.,.264,.003)':'vec3(.884,.963,1.)'};
    outgoingLight=.49*outgoingLight+(.018+.028*sky)*envi+diffuseColor.rgb*.112+power*tlRadiance;
    if(z< -1.6&&h>.99&&diffuseColor.r>diffuseColor.g*2.0)outgoingLight*=mix(vec3(.67,.42,.38),vec3(1.),power);
    if(tuning.w!=1.&&z<-1.16&&diffuseColor.r>diffuseColor.g*3.)outgoingLight+=vec3(.19,.002,.003);
    
   `
   else code+=`
    outgoingLight*=.74;outgoingLight+=envi*.004*smoothstep(.01,.12,baseY);
   `
   s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','{\n'+code+'\n}\n#include <output_fragment>')
  }
  return m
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
   if(full)return coatLayer(d.name)
   const p=d.pbrMetallicRoughness,glass=d.name==='glass',shell=d.name==='shell'
   const m=new T.MeshStandardMaterial({name:d.name,vertexColors:true,side:T.DoubleSide,metalness:p.metallicFactor,roughness:shell ? .49 : p.roughnessFactor,transparent:glass,opacity:p.baseColorFactor[3],depthWrite:!glass})
   if(glass||shell){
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
  const wm=new Map(),insidePane=new T.MeshBasicMaterial({color:0x202731,transparent:true,opacity:.984,depthWrite:false,side:T.FrontSide})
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
    }
    const mesh=new T.Mesh(geo,mat);if(mat.name.endsWith("Lens"))mesh.renderOrder=3;mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=!mesh.material.transparent
    if(full&&mat.name==='glass'&&['tucson','santafe','k5'].includes(fit.key)){
      // Separate each pane's inward face. The lit outer surface is always drawn last.
      const pp=geo.getAttribute('profile'),nn=geo.getAttribute('normal'),indices=geo.index.array,slots=[[],[]]
      for(let i=0;i<indices.length;i+=3){
        let dot=0
        for(let k=i;k<i+3;k++){
          const q=indices[k]
          dot+=pp.getX(q)*nn.getX(q)+(pp.getY(q)-1.2)*nn.getY(q)+(pp.getZ(q)+.39)*nn.getZ(q)
        }
        slots[dot<0?0:1].push(indices[i],indices[i+1],indices[i+2])
      }
      for(const [idx,group]of slots.entries())if(group.length){
        const sub=new T.BufferGeometry()
        for(let [key,a]of Object.entries(geo.attributes))sub.setAttribute(key,a)
        sub.setIndex(group);sub.computeBoundingSphere()
        const pane=new T.Mesh(sub,idx?mat:insidePane);pane.renderOrder=idx?1:-1;pane.name=idx?'Glazing':'Tint';obj.add(pane)
      }
      geo.dispose()
    }else obj.add(mesh)
   }
  }
  root.add(group);return {nodes,group,closed,original:Object.fromEntries(mats.map(m=>[m.name,m.onBeforeCompile])),shell:mats.filter(m=>m.name==='shell')}
 }
 const near=read(dataNear,true),far=read(dataFar),mid=read(dataMid||dataFar)
 const shadow=new T.Mesh(new T.PlaneGeometry(...(fit.key==="tucson"?[3.55,5.98]:[fit.width*1.88,fit.length*1.37])),new T.MeshBasicMaterial({color:0x07090c,transparent:true,depthWrite:false,alphaMap:tlmaps[fit.key],opacity:1}))
 shadow.renderOrder=-10;shadow.rotation.x=-Math.PI/2;shadow.position.y=.002;root.add(shadow)
 const state={lod:0,angle:{FL:0,FR:0,RL:0,RR:0},distance:0,steer:0}
 const sliding=fit.key==='carnival'
 const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
 // Rotor and bridge caliper have independent joint transforms. Native tyre diameters set scale.
 const brakes={},lampSet={head:false,tail:false,brake:false,hazard:false,left:false,right:false,reverse:false}
 for(const id of pieces){
  const wheel=near.nodes['Wheel_'+id],s=id[1]==='L'?1:-1
  const box=new T.Box3();for(const o of wheel.children){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox)}
  const span=Math.max(.061,Math.abs((s===1?box.max.x:box.min.x))),r=fit.radius
  const bridge=new T.Group();bridge.name='Caliper_'+id;bridge.position.copy(wheel.position);near.group.add(bridge)
  const rim=new T.Mesh(new T.RingGeometry(.214*r,(fit.key==='tucson'?(id[0]==='F'?.154:.148):r*(id[0]==='F'?.466:.426)),48),new T.MeshStandardMaterial({color:0x393a35,metalness:.49,roughness:.42,side:T.DoubleSide}))
  rim.name='Disc_'+id;rim.rotateY(s*Math.PI*.5);rim.position.x=(fit.key==='tucson'?s*.046:s*span*.438);wheel.add(rim)
  rim.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 radial;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n radial=position.xy;')
   shader.fragmentShader='varying vec2 radial;\n'+shader.fragmentShader.replace('#include <output_fragment>','float r=length(radial);float theta=atan(radial.x,radial.y);outgoingLight*=.89+.12*sin(1662.*r)+.18*cos(2.*theta);outgoingLight+=vec3(.026*smoothstep(.144,.148,r));\n#include <output_fragment>')
  }
  const shape=new T.Shape();shape.moveTo(-.061,-.284);shape.lineTo(.070,-.252);shape.lineTo(.126,-.131);shape.lineTo(.125,.16);shape.lineTo(.05,.263);shape.lineTo(-.072,.238);shape.lineTo(-.099,.09);shape.lineTo(-.098,-.151);shape.closePath()
  const gm=new T.ExtrudeGeometry(shape,{depth:.071,bevelSegments:1,bevelThickness:.014,bevelSize:.017,curveSegments:3})
  gm.translate(0,0,-.0355);gm.scale(r,r,r)
  const pad=new T.Mesh(gm,new T.MeshStandardMaterial({color:0x3e403d,metalness:.37,roughness:.31}));pad.rotation.y=Math.PI*.5;pad.position.set(fit.key==='tucson'?s*.065:s*span*.609,.04*r,(id[0]==='F'?-.366:.328)*r)
  bridge.add(pad);brakes[id]={bridge,rim}
 }
 // Drive the model's existing lenses when their vertex colours identify the lamp.
 const lampUniform={value:new T.Vector4()},signalUniform={value:new T.Vector2()},channels={}
 function wire(level){
  const a=level.nodes.Body
  let head=0,tail=0
  for(const z of a.children){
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
 for(const [q,level]of [['mid',mid],['far',far]])channels[q]=wire(level)
 channels.near={head:0,tail:0,frontSignal:0,rearSignal:0,reverse:0}
 const tags={headLamp:'head',tailLamp:'tail',signalF:'frontSignal',signalR:'rearSignal',reverseLamp:'reverse'}
 near.group.traverse(m=>{if(m.isMesh&&tags[m.material.name])channels.near[tags[m.material.name]]+=m.geometry.attributes.position.count})
 const extra=[]
 for(const [q,level]of [['mid',mid],['far',far]]){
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
  lightState.value.copy(lampUniform.value);indicator.value.copy(signalUniform.value)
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
 function canDrive(){return !pieces.some(q=>state.angle[q]>.0001)&&(state.progress==null||state.progress===1)}
 function setLOD(i){if(![0,1,2].includes(i))throw Error('LOD');state.lod=i;draw()}
 function dispose(){const material=new Set(),geometry=new Set();if(rider)rider.dispose();root.removeFromParent();root.traverse(m=>{if(m.isMesh){material.add(m.material);geometry.add(m.geometry)}});material.forEach(m=>{m.map?.dispose();m.dispose()});geometry.forEach(g=>g.dispose());root.clear()}

 function draw(){
  near.group.visible=state.lod===0||state.progress!=null||pieces.some(k=>state.angle[k]>.0001);mid.group.visible=!near.group.visible&&state.lod===1;far.group.visible=!near.group.visible&&state.lod===2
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
 draw();return {root,near,mid,far,fit,channels,canDrive,setLOD,brakes,setBoarding,setLights,lamps:lampSet,dispose,get rider(){return rider},setDoor,detail,drive,state,draw,setPaint,paintFor,colors}
}



// Keep common maps in one GPU allocation. Load only the shadows used by the active scene.
const ANSFinish={
 textures:{},pending:{},
 async ready(T,sources){
  const loader=new T.TextureLoader()
  await Promise.all(Object.entries(sources).map(([k,url])=>{
   if(this.textures[k])return
   return this.pending[k]||(this.pending[k]=loader.loadAsync(url).then(m=>{
    m.name=k;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
    if(k==='tucson')m.flipY=false
    if(['NorthLight_2k','Pearl_1k','Mould_1k'].includes(k)){m.wrapS=T.RepeatWrapping;m.wrapT=k==='NorthLight_2k'?T.ClampToEdgeWrapping:T.RepeatWrapping}
    this.textures[k]=m
   }).finally(()=>{delete this.pending[k]}))
  }))
 },
 release(k){if(this.textures[k]){this.textures[k].dispose();delete this.textures[k]}}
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
     tuck=(fit.key==='tucson'?.084:.025)*railHead
     head.position.x-=(fit.key==='carnival'?.049:.058)*railHead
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
   if(fit.key==='tucson')head.position.z-=.096*e(.361,.407)*(1-e(.501,.551))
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

const origin=new URL('./',document.currentScript?.src||document.baseURI).href
const common=['NorthLight_2k','Mould_1k','Pearl_1k']
const pools=new Map()
function folder(base,ref){
 const url=new URL(base,ref)
 url.pathname=url.pathname.replace(/\/?$/,'/')
 url.search=url.hash=''
 return url.href
}
const rootFor=(opt)=>folder(opt.base||origin,document.baseURI)
function poolFor(T,opt){
 const url=folder(opt.artBase||'art/',rootFor(opt))
 if(!pools.has(T))pools.set(T,new Map())
 const byURL=pools.get(T)
 if(!byURL.has(url)){
  const entry=Object.assign(Object.create(ANSFinish),{
   url,textures:Object.create(null),pending:Object.create(null)
  })
  byURL.set(url,entry)
 }
 return byURL.get(url)
}
// For manual synchronous create(): await prepare(T,fit.key,options) first.
async function prepare(T,key,opt={}){
 if(typeof key!=='string'||!/^[a-z0-9]+$/.test(key))throw TypeError('model key')
 const finish=poolFor(T,opt)
 const urls=Object.fromEntries([...common,key].map(k=>[k,finish.url+k+'.png']))
 await finish.ready(T,urls)
}
function create(T,fit,near,mid,far,options={}){
 const {lite=false,seed=0,serial,paint,lod=0}=options

 const finish=poolFor(T,options)
 const maps=finish.textures
 if(![...common,fit.key].every(k=>Object.prototype.hasOwnProperty.call(maps,k))){
  throw new Error('Call await ANSCars25.prepare(THREE, fit.key, options) before create()')
 }
 const car=makeEV6(T,near,far,{...fit,lite},mid,maps)
 if(paint!=null)car.setPaint(paint)
 else if(Number.isInteger(serial))car.setPaint(car.paintFor(serial,seed))
 car.setLOD(lod)
 return car
}

async function load(T,key,opt={}){
 if(typeof key!=='string'||!/^[a-z0-9]+$/.test(key))throw TypeError('model key')
 const [[fit,n,f,m]]=await Promise.all([resources(key,rootFor(opt)),prepare(T,key,opt)])
 if(fit.key!==key)throw Error('Vehicle fit mismatch: '+key)
 return create(T,fit,n,m,f,opt)
}
// As with the original API, clearCache() drops fetched GLBs and fit data.
// Pass {textures:true} only once the scene is disposed and no loads are pending.
function clearCache({textures=false}={}){
 cache.clear()
 if(!textures)return
 for(const entries of pools.values())for(const store of entries.values()){
  for(const key of Object.keys(store.textures))store.release(key)
 }
 pools.clear()
}
g.ANSCars25=Object.freeze({create,load,prepare,clearCache})
})(window)
