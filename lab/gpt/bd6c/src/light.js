const patina=new Image;patina.src='@@AGE@@'
// Small tile layers are drawn here so the offline edition does not fetch any maps.
function materials(){
 const m=256, size=m*m*4,a=new Uint8Array(size*30);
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
  if(k===11){
   c.clearRect(0,0,m,m)
   let sr=74824,rr=()=>{sr=(Math.imul(16807,sr)+1)>>>0;return sr/4294967296};
   for(let t=0;t<16;t++){
    let u=t*2.4,dx=Math.cos(u),dy=Math.sin(u),dist=53+rr()*59;
    for(let j=0;j<18;j++){
     let r=dist*rr(),th=j%2===0?1:-1,l=th*(rr()*16+1),a=u+(.315+.92*rr())*th;
     let x=128+r*dx-l*dy,y=128+r*dy+l*dx;
     c.beginPath();c.ellipse(x,y,3.2+rr()*7.7,1.86+rr()*3.62,a,0,6.29);c.fillStyle=gray(122+rr()*110+21*r/118);c.fill()
    }
   }
  }
  let data=c.getImageData(0,0,m,m).data
  for(let j=0;j<size;j+=4){let q=(rand()+rand()-1)*[0,24,18,26,46,5,8,29,15,11,12,10][k];for(let i=0;i<3;i++)a[k*size+j+i]=cl(data[j+i]+q,0,255);a[k*size+j+3]=data[j+3]}
 }
  // 18 scanned roof, road and facade finishes.
 for(let k=0;k<18;k++){
  let cv=document.createElement('canvas');cv.width=cv.height=m;let c=cv.getContext('2d')
  c.drawImage(patina,m*(k%4),floor(k/4)*m,m,m,0,0,m,m)
  let b=c.getImageData(0,0,m,m).data,L=0
  for(let j=0;j<size;j+=4)L+=b[j]*.29+b[j+1]*.58+b[j+2]*.13
  L/=m*m
  for(let j=0;j<size;j+=4){
   let y=b[j]*.29+b[j+1]*.58+b[j+2]*.13,o=(k+12)*size+j
   for(let f=0;f<3;f++)a[o+f]=k===12?b[j+f]:cl(243+(y-L)*(k===0?1.76:1.31)+.22*(b[j+f]-y),101,255)
   a[o+3]=255
  }
 }
let tex=new T.DataArrayTexture(a,m,m,30);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=1;tex.needsUpdate=true;return tex
}
let renderer,camera,shCam,scene,castStage,mobileStage,tex,U,paint,actorMat,cache,copy,shadow,res,lightCam,ao,groundShadow,dirty=true,viewMode=1,nearL=false,stageItems=[],depthMat,smCenter=[0,0],lastType,layerStat={};
let light=V(-.45246,-.63177,.629396).normalize()
const vs=`
#ifdef LOTS
attribute float coverage;
flat varying float vCover;
#endif
attribute vec3 albedo;
attribute vec2 coord;
attribute float typeNo;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
flat varying float vMat;
uniform mat4 sunVP;
varying vec3 lightP;
void main(){
 #ifdef LOTS
 vCover=coverage;
 #endif
 vec4 po=vec4(position,1.);vec3 no=normal;
 #ifdef USE_INSTANCING
 po=instanceMatrix*po;no=mat3(instanceMatrix)*no;
 #endif
 vec4 wp=modelMatrix*po;vP=wp.xyz;vN=normalize(mat3(modelMatrix)*no);vColor=albedo;
 #ifdef USE_INSTANCING_COLOR
 if(typeNo==20.||typeNo==32.||typeNo==34.||typeNo==35.)vColor*=instanceColor;
 #endif
 vUv=coord;vMat=typeNo;
 lightP=(sunVP*wp).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;
const fs=`
#ifdef LOTS
flat varying float vCover;
#endif
uniform highp sampler2DArray tiles;
uniform sampler2D labels,faceInk,signs,plates;
uniform float cutAway;
uniform sampler2D contact;
uniform highp sampler2DShadow sunShadow;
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
 vec3 q=vec3(p.xy,p.z-bias*factor);
 vec2 k=shadowStep*vec2(.68,1.);
 float x=texture(sunShadow,q);
 if(x>.985||x<.015)return x;
 return .4*x+.15*(texture(sunShadow,q+vec3(k,0.))+texture(sunShadow,q-vec3(k,0.))+texture(sunShadow,q+vec3(k.x,-k.y,0.))+texture(sunShadow,q+vec3(-k.x,k.y,0.)));

}
vec3 film(vec3 rgb){
 vec3 x=pow(max(rgb,vec3(.001)),vec3(2.2))* .58 * 1.05;
 vec3 mapped=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);
 return pow(mapped,vec3(.45455));
}
void main(){
 #ifdef LOTS
 if(vCover<.999){
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(vCover>0.?noise>=vCover:noise< -vCover)discard;
 }
 #endif
 if(vP.x<-.02||vP.x>264.02||vP.y<-.02||vP.y>235.22)discard;
 int k=int(vMat+.1);vec3 N=normalize(vN);
 if(!gl_FrontFacing && k!=2 && k!=10)N=-N;
 if((k==2||k==10)&&N.z<0.)N=-N;
 vec3 c=vColor;
 vec2 uv=vUv;
 if(k==42){float reflection=smoothstep(.85,2.46,uv.y+.135*uv.x); if(reflection<.42||fract(uv.x*.73)<.86)discard;c=mix(c,vec3(.8,.84,.87),reflection*.7);}
 if(k>0 && k<12){
  float scale=k==2?1.57:k==3?1.82:k==4?3.75:k==8?1.72:k==6?2.1:k==7?4.6:k==10?2.8:2.9;
  vec3 m=texture(tiles,vec3(uv/scale,float(k))).rgb;
  c*=m*(k==2?1.38:1.165);
  if(k==5){
   float u=dot(vP.xy,vec2(.67,.8)),sky=fract((vP.z-.30)/2.78);
   float roof=.468+.101*cos(u*.84)+.047*abs(fract(u*.3)-.5);
   c*=mix(vec3(.61,.644,.668),vec3(1.084,1.167,1.231),smoothstep(roof-.066,roof+.066,sky));
   c+=vec3(.073,.079,.087)*smoothstep(.797,.977,sin(u*.61+vP.z*.56));
  }
 }
 if((k==1||k==3||k==23)&&abs(N.z)<.43){
  vec2 q=vP.xy;float edge=max(.0,1.-vP.z*1.48);
  float stain=texture(tiles,vec3(vec2(dot(q,vec2(1.76,1.66)),vP.z*.361),4.)).g;
  c*=1.-edge*(.07+smoothstep(.712,.988,stain)*.28);
 }
 if(k==21){vec3 face=texture2D(faceInk,uv).rgb; c*=mix(face,vec3(dot(face,vec3(.3,.6,.1))),.15);}
 if(k==12)c=texture2D(labels,uv).rgb;
 if(k==36){
  vec3 ink=texture2D(plates,uv).rgb;
  float pen=dot(N,sun),sh=pen>0.?filtered(lightP,1.35):0.;
  gl_FragColor=vec4(ink*(vec3(.943,.933,.91)+clamp(pen*sh,0.,1.)*vec3(.115,.106,.095)),1.);
  return;
 }
 if(k==22)c=texture2D(signs,uv).rgb;
 if(k==23){
  vec2 d=uv*vec2(2.17,4.73);
  d.x+=.5*mod(floor(d.y),2.);
  c*=.74+.26*smoothstep(.007,.045,min(fract(d.x),fract(d.y)));
  c*=.94+.096*fract(sin(dot(floor(d),vec2(25.46,68.43)))*554.1);
 }
 if(k==24)c*=.875+.092*smoothstep(.025,.089,fract(uv.x*4.3))+.098*sin(uv.x*146.+1.44*sin(uv.y*2.4));
 if(k==29){
  vec2 h=uv/.15-.5;float r=length(h);if(r>.488)discard;
  float n=r<.27?7.:15.,a=atan(h.y,h.x)*n/6.283185;
  vec2 center=vec2(cos(floor(a+.5)*6.283185/n),sin(floor(a+.5)*6.283185/n))*(n>8.?.371:.178);
  if(length(h-center)<.051)c*=.156;
 }
 if(k==30){
  float l=sin(uv.x*88.+1.92*sin(11.*uv.x+uv.y))+sin(uv.y*26.+6.*cos(uv.x*24.));
  c=mix(c,vec3(.451,.233,.129),smoothstep(.026,.148,.177+.103*l-uv.y)+.25*smoothstep(1.41,1.96,l));
 }
 if(k==31){if(fract(uv.x*6.)>.74)discard;c*=.93+.112*cos(uv.x*6.28);}
 if(k==32){
  vec3 p=floor(vP*vec3(14.,14.,17.));
  c*=.852+.29*fract(sin(dot(p,vec3(84.226,42.851,55.6)))*432.751);
  if(N.z<-.38)N.z*=-.44;
 }
 if(k==35){
  vec4 twig=texture(tiles,vec3(uv,11.));
  if(twig.a<.245)discard;
  c*=.397+twig.r*.963;
  N=normalize(vec3(N.xy*.84,abs(N.z)*.73+.175));
 }
 if(k==33){float a=1.-smoothstep(.02,.492,length(uv-.5));if(a*.46<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;}
 // Wrapping UVs for high-frequency weathering. Preserve the albedo of each individual home.
 if(k==1||k==2||k==3||k==4||k==6||k==7||k==8||k==10||k==20||k==23||k==24||k==37||k==38){
  vec2 a=abs(N.z)>.61?vP.xy:vec2(dot(vP.xy,vec2(N.y,-N.x)),vP.z);
  float id=8.;
  if(k==1)id=abs(N.z)>.75?3.:6.;
  if(k==2){id=c.r>c.b*1.31?17.:c.g>c.r*1.23?18.:1.;a=uv*vec2(1.06,1.32);}
  if(k==3)id=c.r>c.b*1.19?5.:7.;
  if(k==4)id=10.;
  if(k==6)id=14.;
  if(k==7)id=vP.z>1.86?16.:12.;
  if(k==8)id=11.;
  if(k==10)id=2.;
  if(k==20)id=c.g>c.r?8.:15.;
  if(k==23)id=4.;
  if(k==24)id=9.;
  if(k==37){id=13.;a=uv*vec2(2.24,2.56);}
  if(k==38)id=3.;
  if(k==2&&abs(N.z)>.3){
   vec2 row=floor(uv*vec2(5.1,3.07));
   float fleck=fract((row.x*.153+row.y*.617)*(.135+floor(row.x*.89)*.216));
   float damp=texture(tiles,vec3(vP.xy*.13,21.)).r;
   c*=.963+.071*fleck;
   c=mix(c,vec3(.28,.291,.162),.16*(1.-smoothstep(.0,.64,uv.y))*(1.-smoothstep(.72,1.,damp)));
   if(fleck>.962)c=mix(c,vec3(.69,.55,.395),.155);
  }
  float sc=id==4.?2.31:id==5.?1.31:id==11.?1.694:id==12.?3.26:id==10.?3.82:2.48;
  vec3 dye=texture(tiles,vec3(a/sc,11.+id)).rgb;
  if(k==37)c=mix(c,dye,.27);else{
   c*=.47+.53*dye;
   if(k==2||k==3||k==23)c*=1.038;
  }
 }
 if(k==13)c*=.91+.21*clamp(vUv.y,0.,1.);
 float nd=dot(N,sun),shadow=1.;
 if(nd>.001&&all(greaterThan(lightP,vec3(0.)))&&all(lessThan(lightP,vec3(1.))))shadow=filtered(lightP,1.+1.45*(1.-nd));
 vec3 sky=mix(vec3(.7255,.6627,.549),vec3(.769,.839,.91),.62+.38*N.z);
 vec3 bounce=vec3(.273,.29,.342);
 vec3 ambient=.478*sky+bounce;
 vec3 direct=vec3(1.,.902,.769)*max(nd,0.)*shadow;
 vec3 irradiance=ambient+.736*direct;
 float ground=texture2D(contact,vP.xy/vec2(264.,235.2)).r;
 if(cutAway>.5&&vP.x>11.&&vP.x<32.&&vP.y<117.44&&vP.y>101.)ground=1.;
 float foot=(1.-smoothstep(.08,1.21,vP.z))*(1.-ground);
 irradiance*=1.-foot*(.574-.13*abs(N.z));
 if(k==38){
  vec2 rim=min(uv,1.-uv);float edge=min(rim.x,rim.y);
  c*=.66+.34*smoothstep(.005,.095,edge);
  float wear=texture(tiles,vec3(vP.xy*.188,21.)).r;
  c=mix(c,vec3(.58,.531,.44),.27*(1.-smoothstep(.55,.96,wear))*(1.-smoothstep(.025,.18,edge)));
 
 }
 if(k==40){
  float b=sin(dot(vP.xy,vec2(83.,131.))+sin(vP.z*4.42)*.5);
  c*=.91+.11*b+.04*sin(vP.x*151.+vP.z*1.79);
 }

 if(k==44||k==45){
  vec3 viewDir=normalize(cameraPosition-vP);vec3 refl=reflect(-viewDir,N);float edge=pow(1.-clamp(abs(dot(viewDir,N)),0.,1.),3.);
  if(k==45){c*=vec3(.74,.86,.93);c+=vec3(.203,.223,.242)*smoothstep(.02,.78,refl.z+.18*sin(vP.x*.286+vP.y*.5));c+=vec3(.064,.052,.038)*smoothstep(.7,.91,cos(vP.z*7.4+vP.x*.8+vP.y*.71));}
  c+=vec3(.92,.92,.85)*(.237*pow(max(0.,dot(sun,refl)),29.)+.097*edge);
 }
 if(k==43)irradiance=vec3(1.16,1.13,1.09);
 if(k==12||k==22)irradiance=mix(irradiance,vec3(1.04,1.,.95),.68);
 if(vP.x>90.&&vP.x<96.&&vP.y>143.&&vP.y<159.&&vP.z<2.83)irradiance+=vec3(.125,.105,.079);
 if(k==32||k==35){
  irradiance=mix(irradiance,vec3(1.02,.993,.942),.316);
  irradiance+=vec3(.146,.089,.017)*max(0.,-dot(N,sun));
 }
 // Reflect the high sky, the distant roofline and warm indoor curtains independently.
 vec3 viewDir=normalize(cameraPosition-vP);
 if(k==39){
  float key=floor(uv.x*.5);vec2 q=vec2(uv.x-2.*key,uv.y);
  vec2 bezel=min(q,1.-q);
  float aoPane=.64+.36*smoothstep(.01,.123,min(bezel.x,bezel.y));
  vec3 R=reflect(-viewDir,N);
  float a=dot(vP.xy,vec2(N.y,-N.x));
  float horizon=.428+.256*R.z+.115*sin(.713*a)+.034*sin(2.53*a)+.055*sin(9.*R.x);
  float gleam=smoothstep(horizon-.126,horizon+.118,q.y);
  vec3 window=c*mix(vec3(.444,.479,.537),vec3(1.06,1.12,1.154),gleam);
  float slat=1.-smoothstep(.056,.092,abs(q.x-.5));
  float fabric=.517+.13*sin(68.*q.x+key)+.03*sin(202.*q.x);
  float gauze=1.-smoothstep(.093+.048*key,.115+.048*key,bezel.x);
  if(key<.5)gauze=0.;
  if(key>5.5){gauze=.86*smoothstep(.069*key-.34,.068*key-.313,q.y);fabric=.576+.088*sin(155.*q.y);}
  window=mix(window,vec3(.97,.916,.763)*fabric,gauze*.53);
  float fres=pow(1.-clamp(dot(viewDir,N),0.,1.),3.);
  window+=vec3(.053,.071,.092)*(fres+smoothstep(.86,.987,sin(a*1.792+R.x*4.1+vP.z*.53)));
  c=window*aoPane*(1.-slat*.095);
  irradiance=mix(irradiance,vec3(.903,.947,.986),.48);
 }
 if(k==2||k==6||k==10||k==20||k==34||k==41||k==38){
  float sp=clamp(dot(N,normalize(sun+viewDir)),0.,1.);
  float metal=(k==6||k==20||k==41)?1.:0.;
  float shine=(k==34?.23:k==38?.032:k==2?.046:mix(.081,.136,metal))*pow(sp,k==34?28.:11.);
  c+=vec3(1.,.963,.901)*shine*(.33+.67*shadow);
 }
 if(k==5||k==13){
  vec3 V=normalize(cameraPosition-vP);
  c+=pow(max(0.,1.-abs(dot(N,V))),3.)*vec3(.09,.11,.14)+.39*pow(max(0.,dot(reflect(-sun,N),V)),35.)*shadow;
 }
 if(vP.z<-.055)irradiance=vec3(.83,.82,.79)+.15*max(nd,0.);
 vec3 result=c*irradiance;
 result=mix(result,film(result),.463);
 if(vP.z>=0.){
  float g=dot(result,vec3(.22,.7,.08));
  result=mix(vec3(g),result,(k==32||k==35)?.731:.786);
 }
 float val=max(max(result.r,result.g),result.b);
 float sat=1.-min(min(result.r,result.g),result.b)/max(.001,val);
 result=mix(vec3(dot(result,vec3(.24,.68,.08))),result,1.245-.26*smoothstep(.113,.196,sat));
 result=mix(result,vec3(dot(result,vec3(.25,.65,.1))),.243*smoothstep(.58,.938,sat));
 gl_FragColor=vec4(result,1.);
}`;
let touchScreen=false;
function assignWorld(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 p;void main(){float d=length(max(abs(p-vec2(1.,1.6))-vec2(132.,117.6),vec2(0.)));gl_FragColor=vec4(.125,.117,.115,.25*exp(-d/2.8)+.19*exp(-d/8.2));}"})
 let sh=new T.Mesh(new T.PlaneGeometry(350,320),m);sh.position.set(132,117.6,-7.1);sh.layers.set(1);camera.layers.enable(1);groundShadow=sh;scene.add(sh)
 for(let b of batches){
  if(!b||!b.N)continue;
  const mesh=new T.Mesh(b.geom(),paint);mesh.name='E'+b.name;mesh.userData.i=b.name;scene.add(mesh);stageItems.push(mesh)
 }
 prepareWorld();prepareResolve()
}
function initGL(canvas,gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'})
 renderer.setClearColor(0xdce0e6,0);renderer.autoClear=false;renderer.info.autoReset=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 camera=new T.OrthographicCamera(-1,1,1,-1,1,1200);camera.up.set(0,0,1);
 lightCam=new T.OrthographicCamera(-190,190,190,-190,1,500);lightCam.up.set(0,0,1)
 scene=new T.Scene();mobileStage=new T.Scene();
 const small=matchMedia('(pointer:coarse)').matches;touchScreen=small;res=min(renderer.capabilities.maxTextureSize,4096);
 const H=round(res*.69);
 shadow=new T.WebGLRenderTarget(res,H,{format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(res,H,T.UnsignedShortType)})
 depthMat=new T.MeshDepthMaterial({side:T.DoubleSide});depthMat.colorWrite=false;
 U={plates:{value:plateTexture()},cutAway:{value:0},signs:{value:handSigns()},faceInk:{value:null},tiles:{value:materials()},labels:{value:atlas()},contact:{value:ao},sunShadow:{value:shadow.depthTexture},sunVP:{value:new T.Matrix4},sun:{value:light},shadowStep:{value:1/res},bias:{value:.00024},uTime:{value:0},debugDay:{value:0}}
 paint=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide})

 cache=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter,samples:min(renderer.capabilities.maxSamples,small?0:4)})

 copy=new T.Scene();const mat=new T.ShaderMaterial({uniforms:{colorMap:{value:cache.texture},zMap:{value:cache.depthTexture}},vertexShader:'varying vec2 ct;void main(){ct=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D colorMap,zMap;varying vec2 ct;void main(){gl_FragColor=texture2D(colorMap,ct);gl_FragDepth=texture2D(zMap,ct).r;}',depthWrite:true,depthFunc:T.AlwaysDepth})
 let q=new T.Mesh(new T.PlaneGeometry(2,2),mat);q.frustumCulled=false;copy.add(q)
}

// Freeze the sun in town coordinates. A cutaway is a deliberate change to the set.
// Global coverage includes streets, roofs and trees behind the viewer.
let sunKey=null,sunRuns=0
function bakeSun(key,cut){
 if(key===sunKey)return
 sunKey=key
 let half=185
 lightCam.left=-half;lightCam.right=half;lightCam.top=half*.69;lightCam.bottom=-half*.69
 lightCam.position.set(132,117.6,4).addScaledVector(light,247)
 lightCam.lookAt(132,117.6,4);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld(true)
 U.sunVP.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);U.bias.value=half/res*.00432+.000009
 // Collapse only shadow casters, never the lit scene.
 for(let o of stageItems){
  const u=o.userData,k=u.i
  o.visible=k!==2&&k!==56&&k!==57&&k!==0&&!(k===8&&cut.wire)
  if(k>=50&&k<56)populate(k,species[k-50].filter(p=>!cut.ids.has(p[5])&&!(cut.tree&&p[5]==='N2')))
  if(!o.visible)continue
  if(u.caster)o.geometry=u.caster
 }
 casterSet(cut)
 scene.overrideMaterial=depthMat;renderer.setRenderTarget(shadow);renderer.clear();renderer.render(scene,lightCam)
 scene.overrideMaterial=null;renderer.setRenderTarget(null)
 for(let o of stageItems){if(o.userData.original)o.geometry=o.userData.original}
 if(!sunRuns){
  // r147 predates DepthTexture.compareFunction. Configure this immutable texture once.
  const gl=renderer.getContext(),target=gl.TEXTURE_2D
  const old=gl.getParameter(gl.TEXTURE_BINDING_2D)
  gl.bindTexture(target,renderer.properties.get(shadow.depthTexture).__webglTexture)
  gl.texParameteri(target,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(target,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.bindTexture(target,old)
 }
 stats.shadowBakes=++sunRuns
}
function renderFrame(){
 const inf=renderer.info;inf.reset()
 if(dirty){
  let cut=cutaway()
  U.cutAway.value=cut.lane?1:0
  bakeSun(cut.key,cut)
  let sc=inf.render.calls,st=inf.render.triangles;inf.reset()
  refreshTown(cut)
  drawArchitecture()
  layerStat={base:inf.render.calls,faces:inf.render.triangles,shadowCalls:sc,shadowFaces:st}
  dirty=false;inf.reset()
 }
 renderer.clear();renderer.render(copy,camera);renderer.render(mobileStage,camera)
 const info=inf.render;stats.calls=info.calls+layerStat.base;stats.triangles=info.triangles+layerStat.faces;stats.moving=info.calls;stats.liveTris=info.triangles;stats.cache=layerStat;stats.coldCalls=stats.calls+layerStat.shadowCalls;stats.coldTriangles=stats.triangles+layerStat.shadowFaces
 stats.raster=[cache.width,cache.height]
}
