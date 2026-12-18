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
  if(k===11){
   c.clearRect(0,0,m,m)
   let sr=74824,rr=()=>{sr=(Math.imul(16807,sr)+1)>>>0;return sr/4294967296};
   for(let t=0;t<22;t++){
    let u=t*2.4,dx=Math.cos(u),dy=Math.sin(u),dist=53+rr()*59;
    for(let j=0;j<19;j++){
     let r=dist*rr(),th=j%2===0?1:-1,l=th*(rr()*16+1),a=u+(.315+.92*rr())*th;
     let x=128+r*dx-l*dy,y=128+r*dy+l*dx;
     c.beginPath();c.ellipse(x,y,4+rr()*7,2.8+rr()*3.1,a,0,6.29);c.fillStyle=gray(122+rr()*110+21*r/118);c.fill()
    }
   }
  }
  let data=c.getImageData(0,0,m,m).data
  for(let j=0;j<size;j+=4){let q=(rand()+rand()-1)*[0,24,18,26,46,5,8,29,15,11,12,10][k];for(let i=0;i<3;i++)a[k*size+j+i]=cl(data[j+i]+q,0,255);a[k*size+j+3]=data[j+3]}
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
 if(typeNo==20.||typeNo==32.||typeNo==34.||typeNo==35.)vColor*=instanceColor;
 #endif
 vUv=coord;vMat=typeNo;
 lightP=(sunVP*wp).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;
const fs=`
uniform highp sampler2DArray tiles;
uniform sampler2D labels,faceInk,signs;
uniform float detailLevel,cutAway;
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
 float a=0.,den=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 n=vec2(float(i),float(j));
  vec2 wt=vec2(1.)-abs((n-m+.5)*.5);
  den+=wt.x*wt.y;a+=wt.x*wt.y*step(z,texture2D(sunShadow,o+n*off).x);
 }
 return clamp(a/den,0.,1.);
}
vec3 film(vec3 rgb){
 vec3 x=pow(max(rgb,vec3(.001)),vec3(2.2))* .58 * 1.05;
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
  if(k==2){
    if(detailLevel>1.5)c*=m*1.38;
    else if(detailLevel>.5)c*=mix(vec3(1.),m*1.38,.43);
   }else c*=m*1.165;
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
  c*=.34+twig.r*1.088;
  N=normalize(vec3(N.xy*.59,abs(N.z)+.31));
 }
 if(k==33){float a=1.-smoothstep(.02,.492,length(uv-.5));if(a*.46<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;}
 if(k==13)c*=.91+.21*clamp(vUv.y,0.,1.);
 float nd=dot(N,sun),shadow=1.;
 if(nd>.001&&all(greaterThan(lightP,vec3(0.)))&&all(lessThan(lightP,vec3(1.))))shadow=filtered(lightP,1.+1.45*(1.-nd));
 vec3 sky=mix(vec3(.7255,.6627,.549),vec3(.769,.839,.91),.62+.38*N.z);
 vec3 bounce=vec3(.273,.29,.342);
 vec3 ambient=.45*sky+bounce;
 vec3 direct=vec3(1.,.902,.769)*max(nd,0.)*shadow;
 vec3 irradiance=ambient+.78*direct;
 float ground=texture2D(contact,vP.xy/vec2(264.,235.2)).r;
 if(cutAway>.5&&vP.x>11.&&vP.x<32.&&vP.y<117.44&&vP.y>101.)ground=1.;
 irradiance*=mix(.51+.49*ground,1.,smoothstep(.041,1.49,vP.z));
 if(k==12||k==22)irradiance=mix(irradiance,vec3(1.04,1.,.95),.68);
 if(vP.x>90.&&vP.x<96.&&vP.y>143.&&vP.y<159.&&vP.z<2.83)irradiance+=vec3(.125,.105,.079);
 if(k==32||k==35)irradiance=mix(irradiance,vec3(1.032,.986,.943),.34);
 if(k==5||k==13){
  vec3 V=normalize(cameraPosition-vP);
  c+=pow(1.-abs(dot(N,V)),3.)*vec3(.09,.11,.14)+.39*pow(max(0.,dot(reflect(-sun,N),V)),35.)*shadow;
 }
 if(vP.z<-.055)irradiance=vec3(.83,.82,.79)+.15*max(nd,0.);
 vec3 result=c*irradiance;
 result=mix(result,film(result),.463);
 if(vP.z>=0.){
  float g=dot(result,vec3(.22,.7,.08));
  result=mix(vec3(g),result,(k==32||k==35)?.864:.883);
 }
 float val=max(max(result.r,result.g),result.b);
 float sat=1.-min(min(result.r,result.g),result.b)/max(.001,val);
 result=mix(result,vec3(dot(result,vec3(.25,.65,.1))),.243*smoothstep(.58,.938,sat));
 gl_FragColor=vec4(result,1.);
}`;
// Index-only LOD. Shadow-only copies share the point and surface attributes.
let touchScreen=false,previewBuffer,previewLast=null,quickPaint;
const quickFS=`
uniform sampler2D labels,signs,sunShadow;
uniform float bias;
uniform vec3 sun;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
flat varying float vMat;
varying vec3 lightP;
void main(){
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 float d=max(dot(N,sun),0.);
 vec3 color=vColor;
 float light=1.;
 if(d>.001&&all(greaterThan(lightP,vec3(0.)))&&all(lessThan(lightP,vec3(1.))))
 light=step(lightP.z-bias*2.,texture2D(sunShadow,lightP.xy).x);
 if(vMat==12.)color=texture2D(labels,vUv).rgb;
 if(vMat==22.)color=texture2D(signs,vUv).rgb;
 if(vMat==5.)color*=vec3(.83,.89,.96);
 color*=vec3(.72,.713,.714)+N.z*.055+light*d*vec3(.658,.58,.46);
 if(vMat==32.)color*=1.16;
 gl_FragColor=vec4(color,1.);
}`;
function drawPreview(){
 for(let obj of stageItems){
  let u=obj.userData;u.before=obj.geometry;u.was=obj.visible
  if(u.i===56||u.i===57)obj.visible=false
  obj.geometry=u.proxy||u.sketch
  obj.material=quickPaint
 }
 renderer.render(scene,camera)
 for(let obj of stageItems){
  let u=obj.userData;obj.geometry=u.before;u.before=null;obj.visible=u.was;obj.material=paint
 }
}
function prepareDepth(obj){
 const k=obj.userData.i, src=obj.geometry, P=src.getAttribute('position').data.array, I=src.index.array;
 const tree=k>=50&&k<56,unit=k>55,depth=new Uint32Array(I.length);
 let n=0,j=0,sketch=new Uint32Array(I.length);
 for(let i=0;i<I.length;i+=3){
  let a=12*I[i],b=12*I[i+1],c=12*I[i+2],x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2]
  let X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2],u=y*Z-z*Y,v=z*X-x*Z,w=x*Y-y*X;
  let area=.5*sqrt(u*u+v*v+w*w),m=P[a+11]
  let keep=k===1?(area>.012||m===12||m===22||m===2||m===5):k===41?area>.0016:k===0?area>.084:k===35?(area>.019||m===12):k===8?area>.072:k===5?area>.004:area>.033;
  if(keep){sketch[j++]=I[i];sketch[j++]=I[i+1];sketch[j++]=I[i+2]}
  if(tree?m===32:unit?area>.085:area>(k===1?.046:k===41?.002:.016)){
   depth[n++]=I[i];depth[n++]=I[i+1];depth[n++]=I[i+2]
  }
 }
 let G=new T.BufferGeometry;G.boundingSphere=src.boundingSphere;
 for(let key in src.attributes)G.setAttribute(key,src.attributes[key])
 G.setIndex(new T.BufferAttribute(depth.slice(0,n),1))
 let S=new T.BufferGeometry;S.boundingSphere=src.boundingSphere
 for(let key in src.attributes)S.setAttribute(key,src.attributes[key])
 S.setIndex(new T.BufferAttribute(sketch.slice(0,j),1))
 obj.userData.original=src;obj.userData.block=G;obj.userData.sketch=S
}
function assignWorld(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 p;void main(){float d=length(max(abs(p-vec2(1.,1.6))-vec2(132.,117.6),vec2(0.)));gl_FragColor=vec4(.125,.117,.115,.25*exp(-d/2.8)+.19*exp(-d/8.2));}"})
 let sh=new T.Mesh(new T.PlaneGeometry(350,320),m);sh.position.set(132,117.6,-7.1);sh.layers.set(1);camera.layers.enable(1);scene.add(sh)
 for(let b of batches){
  if(!b||!b.N)continue;
  const mesh=new T.Mesh(b.geom(),paint);mesh.name='E'+b.name;mesh.userData.i=b.name;scene.add(mesh);stageItems.push(mesh)
 }
 for(let obj of stageItems)prepareDepth(obj)
}
function initGL(canvas,gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'})
 renderer.setClearColor(0xdce0e6,0);renderer.autoClear=false;renderer.info.autoReset=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 camera=new T.OrthographicCamera(-1,1,1,-1,1,1200);camera.up.set(0,0,1);
 lightCam=new T.OrthographicCamera(-190,190,190,-190,1,500);lightCam.up.set(0,0,1)
 scene=new T.Scene();mobileStage=new T.Scene();
 const small=matchMedia('(pointer:coarse)').matches;touchScreen=small;res=min(renderer.capabilities.maxTextureSize,small?1536:4096);
 shadow=new T.WebGLRenderTarget(res,res,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(res,res,T.UnsignedIntType)})
 depthMat=new T.MeshDepthMaterial({side:T.DoubleSide});depthMat.colorWrite=false;
 U={cutAway:{value:0},detailLevel:{value:2},signs:{value:handSigns()},faceInk:{value:null},tiles:{value:materials()},labels:{value:atlas()},contact:{value:ao},sunShadow:{value:shadow.depthTexture},sunVP:{value:new T.Matrix4},sun:{value:light},shadowStep:{value:1/res},bias:{value:.00024},uTime:{value:0},debugDay:{value:0}}
 paint=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide})
 quickPaint=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:quickFS,side:T.DoubleSide})
 cache=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter,samples:min(renderer.capabilities.maxSamples,small?0:4)})
 previewBuffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),minFilter:T.LinearFilter,magFilter:T.LinearFilter})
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
 for(let obj of stageItems){obj.userData.tmp=obj.geometry;obj.geometry=obj.userData.proxy===obj.geometry?obj.userData.proxy:obj.userData.block}
 scene.overrideMaterial=depthMat;renderer.setRenderTarget(shadow);renderer.clear();renderer.render(scene,lightCam);scene.overrideMaterial=null;renderer.setRenderTarget(null);for(let obj of stageItems)obj.geometry=obj.userData.tmp
}
function renderFrame(){
 let inf=renderer.info;inf.reset()
 if(dirty){
  let [x,y,z,a,e,span]=view;let close=span<114,near=span<65,hide=span<35&&viewMode===6&&abs(a)<62;
  U.cutAway.value=hide?1:0;U.detailLevel.value=span>=118?0:span>=48?1:2;
  let drag=!!anim||fingers.size>0,old=previewLast
  // A 12m frustum margin lets the same cells serve a series of small camera moves.
  if(!drag||!old||old.id!==viewMode||old.hide!==hide||dist(view,old.view)>2.91||
     abs(a-old.view[3])>(camera.isPerspectiveCamera?6:22)||abs(e-old.view[4])>10||abs(span/old.view[5]-1)>.085){
   refreshTown(x,y,span,hide)
   previewLast=drag?{id:viewMode,view:view.slice(),hide}:null
  }
  if(hide!==nearL){nearL=hide;lastType=-1}
  let sketch=drag&&touchScreen
  if(!sketch)lightPass(close?(near?(touchScreen&&span<=22&&aspect>.88?25:32):78):0,x,y)
  let before=[inf.render.calls,inf.render.triangles];inf.reset()
  let raster=drag?previewBuffer:cache,uniforms=copy.children[0].material.uniforms
  uniforms.colorMap.value=raster.texture;uniforms.zMap.value=raster.depthTexture
  renderer.setRenderTarget(raster);renderer.clear();if(sketch)drawPreview();else renderer.render(scene,camera);renderer.setRenderTarget(null)
  layerStat={base:inf.render.calls,faces:inf.render.triangles,shadowCalls:before[0],shadowFaces:before[1]}
  dirty=false;inf.reset()
 }
 renderer.clear();renderer.render(copy,camera);renderer.render(mobileStage,camera)
 let info=inf.render;stats.calls=info.calls+layerStat.base;stats.triangles=info.triangles+layerStat.faces;stats.moving=info.calls;stats.liveTris=info.triangles;stats.cache=layerStat;stats.coldCalls=stats.calls+layerStat.shadowCalls;stats.coldTriangles=stats.triangles+layerStat.shadowFaces
}
