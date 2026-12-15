function makeValet14(T){
 const fleet=__CARS__
 // Optional historic 930 has no full cabin. The default line-up supports boarding in every space.
 const duplicate=(bay,donor,i)=>{
  const src=fleet.find(c=>c.bay===donor),colors=src.colors.slice()
  colors.unshift(colors.splice(i,1)[0])
  return {...src,bay,spec:{...src.spec,bay},colors,finish:colors[0][0],paint:parseInt(colors[0][1],16)}
 }
 fleet.splice(4,0,duplicate('E-20','E-17',1))
 if(!new URLSearchParams(globalThis.location?.search).has('classic'))fleet[6]=duplicate('E-23','E-14',3)
 fleet.forEach((c,i)=>c.id=i)
 const common={ceilingLight:{value:null},env:{value:null}}
 // One shared two-lobe light field, in linear light. R = broad room/bounce,
 // G = ceiling banks, B = soft box spill, A = warm/cool balance.
 function environment(){
  const W=256,H=128,buf=new Uint8Array(W*H*4),sat=x=>Math.min(1,Math.max(0,x))
  const band=(v,w,e)=>{const a=sat((w+e-Math.abs(v))/(2*e));return a*a*(3-2*a)}
  for(let i=0;i<W;i++){
   const az=(i+.5)*2*Math.PI/W-Math.PI,ca=Math.cos(az),sa=Math.sin(az)
   for(let j=0;j<H;j++){
    const h=2*(j+.5)/H-1,r=Math.sqrt(1-h*h),x=ca*r,z=sa*r
    const side=x*.92+z*.39,long=z*.92-x*.39
    // Long overhead softboxes interrupted by the shallow beams.
    const beam=.56+.44*band(long,.66,.18)
    const panel=band(h-.52-.22*side,.082,.064)*beam
    const top=band(h-.806+.153*long,.036,.034)*(.47+.22*side)
    const line=band(h-.235+.105*long,.021,.028)*band(side-.28,.51,.18)
    const bounce=band(h-.047-.023*side,.066,.053)*(.45+.55*band(long,.6,.18))
    const spill=band(h-.51-.21*side,.19,.16)*beam+.66*band(h-.82+.14*long,.11,.13)
    const lit=.046+.11*sat(h*3)+.065*sat(-h*3)+.22*bounce+.081*band(h+.24,.04,.06)
    const idx=4*(j*W+i)
    buf[idx]=255*sat(lit)
    buf[idx+1]=255*sat(.96*panel+top+.48*line+.21*bounce)
    buf[idx+2]=255*sat(.88*spill+.30*bounce)
    buf[idx+3]=255*sat(.5+.39*side+.09*h)
   }
  }
  const t=new T.DataTexture(buf,W,H)
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.wrapS=T.RepeatWrapping;t.needsUpdate=true
  return t
 }
 const vs=`attribute vec4 finish15;
 attribute vec3 rig17;
 uniform mat4 joints17[10];
 varying vec3 role17;
 varying vec4 paint;
 varying vec3 pos,nrm;
 varying vec2 tex15;
 varying float scale181;
 void main(){
  mat4 joint=joints17[int(rig17.x+.5)];
  role17=vec3(rig17.xy,rig17.z/63.);
  vec4 p=modelMatrix*joint*vec4(position,1.);
  pos=p.xyz;nrm=mat3(modelMatrix)*mat3(joint)*normal;tex15=uv;
  float f=finish15.w;
  paint=vec4(finish15.rgb/255.,f<64.?f*.01:f-64.);
  // Continuous, independent of which mesh wins a detail slot.
  scale181=smoothstep(4.,28.,2./max(.001,abs(projectionMatrix[1][1])));
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const fs=`uniform vec3 color17;
 uniform float flake17;
 uniform vec4 switch17;
 uniform vec2 flash17;
 varying vec3 role17;
 uniform sampler2D map15,env,ceilingLight;
 varying vec3 pos,nrm;
 varying vec2 tex15;
 varying float scale181;
 varying vec4 paint;
 void main(){
  vec3 n=normalize(nrm+1e-7);
  vec3 v=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-pos);
  if(dot(v,n)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float f=paint.a,alpha=1.;
  vec3 c=paint.rgb;
  if(abs(f-1.)<.001)c=color17;
  if(tex15.x>-.5){
   vec4 m=texture2D(map15,tex15);
   if(m.a<.33)discard;
   c*=m.rgb;
   if(abs(f-8.)<.01){
    c=color17*clamp(.79+1.29*m.r,.81,1.08);f=1.;
   }
  }
  vec3 albedo=pow(clamp(c,vec3(.012),vec3(1.)),vec3(2.2));
  float facing=clamp(dot(n,v),0.,1.);
  float edge=1.-facing,rim=edge*edge*edge*edge;
  float key=max(0.,dot(n,normalize(vec3(.56,.78,.5))));
  float fill=max(0.,dot(n,normalize(vec3(-.8,.5,-.55))));
  float floorOcclusion=.52+.48*smoothstep(.02,.56,pos.y);
  float contact=role17.z;
  float ao=.38+.62*contact;
  vec3 irradiance=vec3(.288,.31,.346)+vec3(.65,.608,.555)*key+.28*fill+.095*n.y;
  vec3 base=albedo*irradiance;
  // The live ceiling texture comes from the same B2 lighting rows as the
  // other parking vehicles. Both lobes use the same physical hit point.
  vec2 hit=pos.xz+r.xz*((3.98-pos.y)/max(.08,r.y));
  vec2 luv=(hit-vec2(242.5,-91.9))/vec2(132.3,162.9);
  // Filter existing mip chains. No extra lookup, render pass or cube map.
  bool coated=abs(f-1.)<.01||abs(f-3.)<.01||abs(f-13.)<.01;
  // R18.2: preserve the broad diffuse lobe and glass. Restore the narrow
  // dielectric reflection only as the camera comes close to the paint.
  bool paint182=abs(f-1.)<.01||abs(f-13.)<.01;
  float gloss182=paint182?1.-.64*scale181:0.;
  float softness=coated?1.45+.95*scale181-.27*gloss182:0.;
  float lamp=texture2D(ceilingLight,vec2(luv.x,1.-luv.y),softness).r*smoothstep(.13,.4,r.y);
  vec2 uvR=vec2(.5+atan(r.z,r.x)*.15915494,.5+.5*r.y);
  vec4 env18=texture2D(env,uvR,softness);
  if(coated)env18.g=mix(env18.g,.64*env18.b,.48+.26*scale181-.14*gloss182);
  vec3 hue=mix(vec3(.77,.884,1.),vec3(1.,.95,.858),env18.a);
  vec3 broad=hue*(env18.r+.58*env18.b+.33*lamp);
  vec3 sharp=hue*(.62*env18.r+1.92*env18.g+1.45*lamp+.36*env18.b);
  vec3 e=sharp*(.44+.56*contact);
  if(f<.5){
   base+=broad*max(.003,f*.18)+e*(f*.034);
  }
  else if(f<1.5){
   // Coloured base, metallic undercoat, then a neutral dielectric top coat.
   float top=clamp(n.y*.65+.44,0.,1.);
   float sheen=pow(max(0.,dot(r,normalize(vec3(-.44,.84,.44)))),10.5);
   float coatWeight=mix(.67,.47,scale181);
   e*=coatWeight;
   broad*=mix(.52,.41,scale181);
   vec3 tint=albedo*(.2+.66*key+.31*fill+.13*top);
   tint=mix(tint,albedo*(.115+.48*key+.19*fill+.21*top+.31*broad+.073*e),flake17);
   vec3 coat=e*(.068+.23*rim)+broad*(.037+.11*rim)+.013*rim*coatWeight;
   // Concentrate the extra clear coat in the existing ceiling/panel reflections.
   // Smooth rolloff keeps the rest of the panel and its paint saturation intact.
   float glint182=smoothstep(.15,.97,env18.g+.48*lamp);
   // The horizontal centre of a roof should not mirror a second bright stripe.
   float panel182=smoothstep(.81,.994,n.y);
   float clear182=(mix(.063,.014,panel182)*glint182+.016*sheen+.014*edge*edge)*gloss182*contact;
   base=tint*(1.-.22*rim)+coat+.042*sheen*coatWeight+clear182;
   if(!gl_FrontFacing&&role17.x>.5&&role17.x<2.5)base=vec3(.024,.021,.020);
  }
  else if(f<2.5){
   base=albedo*(.08+.35*broad)+e*(.35+.36*albedo);
  }
  else if(f<3.5){
   base=vec3(.004,.011,.019)+(broad*.057+e*(.175+.36*rim))*mix(.59,.48,scale181);
   alpha=.325+.415*rim+.18*env18.g;
  }
  else if(f<4.5){
   base=albedo*(.12+.23*broad)+e*(.158+.25*rim);
   alpha=.155+.23*rim+.09*env18.g;
   // The factory red covers share a pass with clear optics. Red transmission
   // lets the small emitters remain visible behind the original lenses.
   if(c.r>c.g*2.){
    float glow=max(.42*switch17.y,switch17.z);
    base=albedo*(.51+2.37*glow)+e*.074+vec3(0.,.006,.003)*glow;
    alpha=.273+.156*rim+.28*glow;
   }
  }
  else if(f<5.5){base=albedo*(.74+.24*key)+e*.09;}
  else if(f<6.5){base=albedo*.24+vec3(.005,.013,.025)+e*(.1+.25*rim)+broad*.052;}
  else if(f<9.5){
   // Satin rubber. The tread stays diffuse, even along a grazing line.
   base=albedo*(.31+.76*key+.46*fill)+(.005+.024*rim)*broad;
  }
  else if(f<10.5){
   // Machined wheel face. Non-metal atlas recesses retain their source tint.
   base=albedo*(.18+.43*irradiance+.47*broad)+(.135+.15*c)*e+.225*broad*c;
  }
  else if(f<11.5){
   base=(.88*albedo+.14*c)*(.23+.49*irradiance+.31*broad)+.032*broad+.012*e;
  }
  else if(f<12.5){
   base=albedo*(.47+.69*key+.39*fill)+.083*e+.023*broad;
  }
  else if(f<13.5){
   base=albedo*irradiance+broad*.044*mix(.52,.41,scale181)+e*(.027+.076*rim)*mix(.61,.45,scale181);
  }
  else if(f<14.5){
   base=albedo*(.25+.48*irradiance+.53*broad)+(.13*broad+.08*e)*c;
  }
  else if(f>15.5){
   // Gallardo front covers are separate factory pieces. Show the projector
   // scatter through the sloping glass when viewed from outside its beam.
   float glow=switch17.x*(.21+.79*facing*facing);
   base=albedo*(.12+.23*broad)+e*(.158+.25*rim)+vec3(.73,.9,1.)*glow;
   alpha=.155+.23*rim+.09*env18.g+.24*glow;
  }
  else{
   base=albedo*(.26+.29*key+.36*broad)+e*(.059+.13*albedo)+.014*rim;
  }
  base*=ao*floorOcclusion;
  // Soft highlight shoulder. Unlit lenses keep the source light wells.
  vec3 hot=max(vec3(0.),base-.71);
  base=base-hot+hot/(1.+3.55*hot);
  float ch=role17.y;
  if(ch>.5){
   float power=0.;
   vec3 tint=vec3(1.);
   if(ch<1.5){tint=vec3(.76,.9,1.);power=switch17.x;}
   else if(ch<3.5||ch>6.5){
    tint=vec3(1.,.025,.008);
    power=ch<2.5?.38*switch17.y:ch<3.5?switch17.z:max(.38*switch17.y,switch17.z);
   }
   else if(ch<5.5){tint=vec3(1.,.24,.006);power=ch<4.5?flash17.x:flash17.y;}
   else {tint=vec3(.93,.97,1.);power=switch17.w;}
   if(power>.0){
    float emission=power*(.79+.45*facing+.16*env18.g);
    base=base*.25+tint*emission+.021*emission*emission;
    alpha=1.;
   }
  }
  gl_FragColor=vec4(min(vec3(.993),base),alpha);
  #include <encodings_fragment>
 }`
 function decode(s){
   const b=atob(s),out=new Uint8Array(b.length)
   for(let i=0;i<out.length;i++)out[i]=b.charCodeAt(i)
   return out.buffer
 }
 // E-20 and E-23 reuse the same source meshes and UV atlases. Keep every
 // rig's materials, uniforms and joints independent when sharing buffers.
 const geometry18=new WeakMap(),atlas18=new WeakMap()
 function make(c,level){
   const lod=level===true?0:level===false?2:level
   const source=c.geo[lod]
   if(geometry18.has(source))return geometry18.get(source)
   const frontCover=c.bay==='E-15'?c.mats[8]:null
   const meshes=source.map(q=>{
     let b=decode(q.data),n=q.n,g=new T.BufferGeometry()
     let src=new DataView(b),v=new Float32Array(n*3),no=new Float32Array(n*3),uv=new Float32Array(n*2),mix=new Uint8Array(n*4),rig=new Uint8Array(n*3)
     for(let i=0;i<n;i++){
       let j=i*16,m=c.mats[src.getUint8(j+9)]
       for(let a=0;a<3;a++){
         v[i*3+a]=src.getInt16(j+a*2,true)*.0001
         no[i*3+a]=src.getInt8(j+a+6)/127
         mix[i*4+a]=m[a]
       }
       // Material, owner and electrical channel are per source triangle.
       // R18 uses the low three bits on each Q16 UV for local visibility.
       const owner=src.getUint8(j+14),u=src.getUint16(j+10,true),t=src.getUint16(j+12,true)
       let finish=m===frontCover?16:m[3]
       // Shared 992 and AMG materials also occur on trim and hub emblems.
       if(finish===9&&owner===0)finish=.23
       if(finish===10&&(owner<3||owner>6))finish=14
       if(owner>=8&&m[5])finish=m[5]
       mix[i*4+3]=finish<.5?Math.round(finish*100):64+finish
       rig[i*3]=owner;rig[i*3+1]=src.getUint8(j+15)
       rig[i*3+2]=c.ao18?((u&7)*8+(t&7)):63
       uv[i*2]=m[4]?(c.ao18?u&65528:u)/65535:-1
       uv[i*2+1]=(c.ao18?t&65528:t)/65535
     }
     for(let [name,arr,size] of [['position',v,3],['normal',no,3],['uv',uv,2],['finish15',mix,4],['rig17',rig,3]])g.setAttribute(name,new T.BufferAttribute(arr,size))
     g.setIndex(new T.BufferAttribute(new Uint16Array(b,n*16),1));g.computeBoundingBox();g.computeBoundingSphere()
     return g
   })
   geometry18.set(source,meshes)
   return meshes
 }
 async function prepare(c){
   if(c.mat)return
   if(!common.env.value)common.env.value=environment()
   if(!common.ceilingLight.value){const a=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);a.needsUpdate=true;common.ceilingLight.value=a}
   let tex=atlas18.get(c.geo)||common.ceilingLight.value
   if(c.tex&&!atlas18.has(c.geo)){
    const im=new Image()
    await new Promise((ok,fail)=>{im.onload=ok;im.onerror=()=>fail(new Error('B2 texture '+c.bay));im.src=c.tex})
    tex=new T.Texture(im);tex.flipY=false;tex.anisotropy=2;tex.needsUpdate=true;atlas18.set(c.geo,tex)
   }
   const rgb=c.colors[0][1];c.paint=parseInt(rgb,16);c.finish=c.colors[0][0]
   const uniforms={...common,map15:{value:tex},joints17:{value:Array.from({length:10},()=>new T.Matrix4())},
   color17:{value:new T.Vector3((c.paint>>16)/255,((c.paint>>8)&255)/255,(c.paint&255)/255)},
   flake17:{value:/metallic|silver|argent|borealis|solarbeam|eleos/i.test(c.finish)?1:.1},
   switch17:{value:new T.Vector4(0,0,0,0)},flash17:{value:new T.Vector2(0,0)}}
   c.mat=[false,true].map(tr=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,side:T.DoubleSide,transparent:tr,depthWrite:!tr}))
 }
 function meshes(c,lod){
  return make(c,lod).map((g,i)=>{
   const obj=new T.Mesh(g,c.mat[c.geo[lod][i].tr]);obj.name=c.name+' / '+lod+' / '+(i?'glass':'body')
   obj.matrixAutoUpdate=false;obj.frustumCulled=false;return obj
  })
 }
 return {fleet,make,prepare,meshes,common,rig:(c,guard,wake,moved)=>rig17(T,c,guard,wake,moved)}
}
