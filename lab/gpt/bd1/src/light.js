// Small tile layers are drawn here so the offline edition does not fetch any maps.
function materials(){
 const m=256, size=m*m*4,a=new Uint8Array(size*12);
 for(let k=0;k<12;k++){
  let cv=document.createElement('canvas');cv.width=cv.height=m;let c=cv.getContext('2d');
  function fill(col,x=0,y=0,w=m,h=m){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function gray(v){return 'rgb('+[v,v,v]+')'}
  fill('#dcdcdc')
  if(k===2){
   for(let i=0;i<8;i++){
    let grad=c.createLinearGradient(i*32,0,i*32+32,0);
    for(let [v,l] of [[0,114],[.11,188],[.23,246],[.31,215],[.48,132],[.64,166],[.95,206],[1,106]])grad.addColorStop(v,gray(l))
    fill(grad,i*32,0,32,256)
    for(let j=0;j<5;j++){
     let y=round(j*256/5);fill('rgba(35,32,28,.35)',i*32,y,32,3);fill('rgba(250,245,232,.25)',i*32,y+3,32,1.5)
    }
   }
  }
  if(k===3||k===8){
   fill(k===3?'#bbb8b2':'#84817f');let b=k===3?16:32;
   for(let j=0;j<256/b;j++)for(let i=-1;i<8;i++){
    let v=rand()*46+185;fill(k===8&&rand()<.3?'#c3ced0':gray(v),i*32+j%2*16+1,b*j+1,30,b-2)
    fill('#ffffff56',i*32+j%2*16+1,b*j+1,30,1)
   }
  }
  if(k===6||k===10)for(let j=0;j<256;j+=8){fill('#939393',0,j,m,1.6);fill('#ffffff',0,j+2,m,1.3)}
  if(k===7)for(let i=0;i<1200;i++)fill(gray(rand()*74+170),rand()*m,rand()*m,rand()*18+2,rand()*2.6)
  if(k===1||k===4||k===7){
   for(let j=0;j<440;j++){c.globalAlpha=rand()*.085;fill(rand()<.5?'#514134':'#fcfcfc',rand()*256,rand()*256,rand()*14+2,rand()*10+2)}
  }
  let data=c.getImageData(0,0,m,m).data
  for(let j=0;j<size;j+=4){let q=(rand()+rand()-1)*[0,24,18,26,46,5,8,29,15,11,12,10][k];for(let i=0;i<3;i++)a[k*size+j+i]=cl(data[j+i]+q,0,255);a[k*size+j+3]=255}
 }
 let tex=new T.DataArrayTexture(a,m,m,12);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true;return tex
}
let renderer,camera,shCam,scene,castStage,mobileStage,tex,U,paint,actorMat,cache,copy,shadow,res,lightCam,ao,groundShadow,dirty=true,viewMode=1,nearL=false,stageItems=[],depthMat,smCenter=[0,0],lastType,layerStat={};
let light=V(-.45246,-.63177,.629396).normalize()
const vs=`
attribute vec3 albedo;
attribute vec2 coord;
attribute float typeNo;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
flat varying float vMat;
uniform mat4 sunVP;
varying vec3 lightP;
void main(){
 vec4 po=vec4(position,1.);vec3 no=normal;
 #ifdef USE_INSTANCING
 po=instanceMatrix*po;no=mat3(instanceMatrix)*no;
 #endif
 vec4 wp=modelMatrix*po;vP=wp.xyz;vN=normalize(mat3(modelMatrix)*no);vColor=albedo;
 #ifdef USE_INSTANCING_COLOR
 if(typeNo==20.)vColor*=instanceColor;
 #endif
 vUv=coord;vMat=typeNo;
 lightP=(sunVP*wp).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;
const fs=`
uniform highp sampler2DArray tiles;
uniform sampler2D labels,faceInk;
uniform sampler2D contact;
uniform sampler2D sunShadow;
uniform vec3 sun;
uniform float shadowStep;
uniform float bias;
uniform float debugDay;
uniform float uTime;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
flat varying float vMat;
varying vec3 lightP;
float filtered(vec3 p,float factor){
 vec2 off=vec2(shadowStep);
 vec2 m=fract(p.xy/shadowStep-.5);vec2 o=p.xy-m*off;
 float z=p.z-bias*factor;
 float a=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 n=vec2(float(i),float(j));
  vec2 wt=vec2(1.)-abs((n-m+.5)*.5);
  a+=wt.x*wt.y*step(z,texture2D(sunShadow,o+n*off).x);
 }
 return clamp(a/3.0625,0.,1.);
}
vec3 film(vec3 rgb){
 vec3 x=pow(max(rgb,vec3(.001)),vec3(2.2))*.58;
 vec3 mapped=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);
 return pow(mapped,vec3(.45455));
}
void main(){
 if(vP.x<-.02||vP.x>264.02||vP.y<-.02||vP.y>235.22)discard;
 int k=int(vMat+.1);vec3 N=normalize(vN);
 if(!gl_FrontFacing && k!=2 && k!=10)N=-N;
 if((k==2||k==10)&&N.z<0.)N=-N;
 vec3 c=vColor;
 vec2 uv=vUv;
 if(k>0 && k<12){
  float scale=k==2?1.57:k==3?1.82:k==4?3.75:k==8?1.72:k==6?2.1:k==7?4.6:k==10?2.8:2.9;
  vec3 m=texture(tiles,vec3(uv/scale,float(k))).rgb;
  c*=m*(k==2?1.39:1.165);
  if(k==5){
   c*=vec3(.85,.92,.99)*(.84+.27*smoothstep(.30,.9,uv.y)+.05*cos(uv.x*6.+uv.y*2.));
   c+=vec3(.11,.13,.14)*smoothstep(.86,1.,cos(uv.x*1.2+uv.y*1.9));
  }
 }
 if(k==21)c=texture2D(faceInk,uv).rgb;
 if(k==12)c=texture2D(labels,uv).rgb;
 if(k==13)c*=.91+.21*clamp(vUv.y,0.,1.);
 float nd=dot(N,sun),shadow=1.;
 if(nd>.001&&all(greaterThan(lightP,vec3(0.)))&&all(lessThan(lightP,vec3(1.))))shadow=filtered(lightP,1.+1.45*(1.-nd));
 vec3 irradiance=vec3(.699,.738,.806)*(.942+.116*N.z)+vec3(.599,.555,.473)*max(nd,0.)*shadow;
 float ground=texture2D(contact,vP.xy/vec2(264.,235.2)).r;
 irradiance*=mix(.61+.39*ground,1.,smoothstep(.08,1.95,vP.z));
 if(k==12)irradiance=mix(irradiance,vec3(1.),.48);
 if(k==5||k==13){
  vec3 V=normalize(cameraPosition-vP);
  c+=pow(1.-abs(dot(N,V)),3.)*vec3(.09,.11,.14)+.39*pow(max(0.,dot(reflect(-sun,N),V)),35.)*shadow;
 }
 if(vP.z<-.055)irradiance=vec3(.83,.82,.79)+.15*max(nd,0.);
 // Two additional lighting plates for the non-WebGL fallback.
 if(debugDay>.5){
  vec3 ambient=debugDay>1.5?vec3(.23,.28,.395):vec3(.57,.536,.574);
  vec3 warm=debugDay>1.5?vec3(.04,.052,.09):vec3(1.12,.66,.337);
  irradiance=ambient*(.872+.124*N.z)+warm*max(nd,0.)*shadow;
  if(k==12)irradiance=vec3(.97,.836,.699);
  if(k==5&&vP.z>1.42&&fract(sin(dot(floor(vP.xy*.38)+floor(vP.z*.38),vec2(17.5,2.3)))*432.147)>.42){
    c=vec3(.986,.76,.422);irradiance=vec3(1.,.936,.873);
  }
  float u=mod(vP.y+12.,20.);
  float nearRoad=abs(abs(vP.x-134.-vP.y*.092)-5.);
  if(vP.z<1.2)irradiance+=vec3(.73,.493,.217)*pow(max(0.,1.-length(vec2(u-10.,nearRoad))*.119),1.82);
 }
 vec3 result=c*irradiance;
 result=mix(result,film(result),.36);
 gl_FragColor=vec4(result,1.);
}`;
function assignWorld(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 p;void main(){float d=length(max(abs(p-vec2(1.,1.6))-vec2(132.,117.6),vec2(0.)));gl_FragColor=vec4(.125,.117,.115,.25*exp(-d/2.8)+.19*exp(-d/8.2));}"})
 let sh=new T.Mesh(new T.PlaneGeometry(350,320),m);sh.position.set(132,117.6,-5.7);scene.add(sh)
 for(let b of batches){
  if(!b||!b.N)continue;
  const mesh=new T.Mesh(b.geom(),paint);mesh.name='E'+b.name;mesh.userData.i=b.name;scene.add(mesh);stageItems.push(mesh)
 }
}
function initGL(canvas,gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'})
 renderer.setClearColor(0xdce0e6,0);renderer.autoClear=false;renderer.info.autoReset=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 camera=new T.OrthographicCamera(-1,1,1,-1,1,1200);camera.up.set(0,0,1);
 lightCam=new T.OrthographicCamera(-190,190,190,-190,1,500);lightCam.up.set(0,0,1)
 scene=new T.Scene();mobileStage=new T.Scene();
 const small=matchMedia('(pointer:coarse)').matches;res=min(renderer.capabilities.maxTextureSize,small?2048:4096);
 shadow=new T.WebGLRenderTarget(res,res,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(res,res,T.UnsignedIntType)})
 depthMat=new T.MeshDepthMaterial({side:T.DoubleSide});depthMat.colorWrite=false;
 U={faceInk:{value:null},tiles:{value:materials()},labels:{value:atlas()},contact:{value:ao},sunShadow:{value:shadow.depthTexture},sunVP:{value:new T.Matrix4},sun:{value:light},shadowStep:{value:1/res},bias:{value:.00024},uTime:{value:0},debugDay:{value:0}}
 paint=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide})
 cache=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter,samples:min(renderer.capabilities.maxSamples,small?2:4)})
 copy=new T.Scene();const mat=new T.ShaderMaterial({uniforms:{colorMap:{value:cache.texture},zMap:{value:cache.depthTexture}},vertexShader:'varying vec2 ct;void main(){ct=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D colorMap,zMap;varying vec2 ct;void main(){gl_FragColor=texture2D(colorMap,ct);gl_FragDepth=texture2D(zMap,ct).r;}',depthWrite:true,depthFunc:T.AlwaysDepth})
 let q=new T.Mesh(new T.PlaneGeometry(2,2),mat);q.frustumCulled=false;copy.add(q)
}
function lightPass(kind,x,y){
 let half=kind?min(115,kind):185;
 if(!shadow||lastType===kind&&(!kind||hypot(x-smCenter[0],y-smCenter[1])<half*.21))return
 if(!kind){x=132;y=117.6}
 lastType=kind;smCenter=[x,y];lightCam.left=lightCam.bottom=-half;lightCam.right=lightCam.top=half
 lightCam.position.set(x,y,3).addScaledVector(light,247);lightCam.lookAt(x,y,3);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld(true);
 U.sunVP.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);U.bias.value=half/res*.0047+.000002
 scene.overrideMaterial=depthMat;renderer.setRenderTarget(shadow);renderer.clear();renderer.render(scene,lightCam);scene.overrideMaterial=null;renderer.setRenderTarget(null)
}
function renderFrame(){
 let inf=renderer.info;inf.reset()
 if(dirty){
  let [x,y,z,a,e,span]=view;let close=span<114,near=span<65,hide=span>=58?0:viewMode===3&&a>22&&a<137?2:viewMode===5&&a<-15&&a>-155?4:viewMode===6&&abs(a)<62?3:0
  for(let obj of stageItems){
   let k=obj.userData.i,show=true;
   if(k>=5&&k<35){
    let dx=((k-5)%6+.5)*44-x,dy=(floor((k-5)/6)+.5)*47.05-y
    show=close&&hypot(dx,dy)<40+span*.68*max(1,1/aspect/sin(e*rad))
   }
   if(hide&&k===hide)show=false
   obj.visible=show
  }
  if(hide!==nearL){nearL=hide;lastType=-1}
  lightPass(close?(near?39:87):0,x,y)
  let before=[inf.render.calls,inf.render.triangles];inf.reset()
  renderer.setRenderTarget(cache);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null)
  layerStat={base:inf.render.calls,faces:inf.render.triangles,shadowCalls:before[0],shadowFaces:before[1]}
  dirty=false;inf.reset()
 }
 renderer.clear();renderer.render(copy,camera);renderer.render(mobileStage,camera)
 let info=inf.render;stats.calls=info.calls+layerStat.base;stats.triangles=info.triangles+layerStat.faces;stats.moving=info.calls;stats.liveTris=info.triangles;stats.cache=layerStat
}

