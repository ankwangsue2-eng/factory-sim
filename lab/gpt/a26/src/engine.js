'use strict'
// R19.6. Survey 17F_drawing. X is local east, Y local north.
window.ANS17=Object.freeze({
 west:4,east:75.99,privateX:65.49,hall:7.7,wc:2.8,south:62.6,base:72.5,
 low:.30,high:3.60,step:1.5,roof:79.7,rim:4.2,pipeX:64.80,
 private(x,y){return x>=(y<65?this.privateX:this.pipeX)},
 up(h){return h+window.ANS17.rim*Math.max(0,Math.min(1,(h-window.ANS17.base)/4.2))}
});
const T=THREE, V=T.Vector3, pi=Math.PI,H=pi*.5,{cos,sin,sqrt,abs}=Math
const $=id=>document.getElementById(id), nav=document.querySelector('nav'),debugMode=new URLSearchParams(location.search).has('debug')
const phone=boot.mobile
const S=new T.Scene,D=new T.Scene,R=new T.WebGLRenderer({canvas:R6Health.gl.canvas,context:R6Health.gl,alpha:true,antialias:!phone,powerPreference:phone?'default':'high-performance'})
const ortho=new T.OrthographicCamera(-1,1,1,-1,.1,790),el=R.domElement
let cam=ortho
document.body.prepend(el)
R.setClearColor(0xadc9df,1);R.outputEncoding=T.sRGBEncoding;R.autoClear=false;R.info.autoReset=false
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
const ambient=new T.HemisphereLight(),sun=new T.DirectionalLight()
sun.castShadow=true;sun.target.position.set(306,12,-1)
const sunMap=Math.min(R6Health.safe?1024:phone?2048:4096,R.capabilities.maxTextureSize)
sun.shadow.mapSize.set(sunMap,sunMap)
Object.assign(sun.shadow.camera,{near:1,far:525,left:-148,right:148,top:148,bottom:-148})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.045;sun.shadow.bias=-.000105;sun.shadow.radius=2.25
S.add(ambient,sun,sun.target)
const fillD=ambient.clone(),keyD=new T.DirectionalLight()
D.add(fillD,keyD)
// Just the 17F passage, behind the south-facing glazing. Seven moving
// cutouts share a single depth-tested batch in the existing dynamic pass.
window.ANS17Walk=(()=>{
 const p=window.ANS17,uTime={value:0},uEye={value:new T.Vector3},uFade={value:0}
 const lanes=[[16.5,24.5,.24,.96],[26,32,1.23,1.03],[32.9,39.8,.65,1.00],[40.6,47.6,1.65,.96],[48.5,53.8,.64,1.04],[55.4,61,.29,.97],[56.4,62,.33,.86]]
 const ps=[],args=[],idx=[],xs=[]
 lanes.forEach((data,i)=>{
  let n=ps.length/3
  for(let q of [[-.65,-.1],[.65,-.1],[.65,1.93],[-.65,1.93]]){
   ps.push(q[0],q[1],0);args.push(...data);xs.push(i)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('lane',new T.Float32BufferAttribute(args,4))
 g.setAttribute('type17',new T.Float32BufferAttribute(xs,1));g.setIndex(idx)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uTime,uEye,uFade,start17:{value:p.west},slot17:{value:(p.privateX-p.west)/41}},
 vertexShader:`
 uniform float uTime; uniform vec3 uEye;attribute vec4 lane;attribute float type17;
 varying vec2 body,strip; varying vec3 gesture;
 void main(){
  float d=lane.y-lane.x;
  float t=lane.z*3.14159+uTime*(.94+.045*mod(type17,3.))*2./d;
  float f=.5-.5*cos(t);
  float x=lane.x+f*d;
  vec2 parallax=clamp(uEye.xy/max(.37,uEye.z),vec2(-1.35,-.53),vec2(1.35,.86))*.79;
  float scale=lane.w;
  float step17=sin(5.5*x)*abs(sin(t));
  gesture=vec3(step17,mod(type17,2.),type17);
  body=position.xy;
  body.x*=sin(t)<0.?-1.:1.;
  strip=vec2(x,.025+step17*step17*.029)+position.xy*scale+parallax;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(strip,.018,1.);
 }`,
 fragmentShader:`
 uniform float uFade,slot17,start17;varying vec2 body,strip;varying vec3 gesture;
 float line17(vec2 a,vec2 b,float w,float e){
   vec2 d=b-a;float t=clamp(dot(body-a,d)/dot(d,d),0.,1.);
   return length(body-a-d*t)-mix(w,e,t);
 }
 void main(){
  if(strip.y<.34||strip.y>3.57)discard;
  float k=gesture.x,girl=gesture.y;
  float c=length((body-vec2(.024,1.566))*vec2(1.16,.94))-.127;
  c=min(c,line17(vec2(.099,1.56),vec2(.139,1.535),.02,.008));
  if(girl>.5)c=min(c,line17(vec2(-.063,1.59),vec2(-.103,1.375),.074,.061));
  c=min(c,line17(vec2(.009,1.48),vec2(.002,1.34),.06,.075));
  c=min(c,line17(vec2(.0,1.295),vec2(-.012,.887),.139-.02*girl,.132));
  if(girl>.5)c=min(c,line17(vec2(-.012,.956),vec2(.016,.66),.114,.141));
  for(int i=0;i<2;i++){
    float f=(i==0?k:-k);
    vec2 knee=vec2(.025+f*.155,.485);
    c=min(c,line17(vec2(-.019,.91),knee,.092,.071));
    c=min(c,line17(knee,vec2(f*.303-.072,.08),.067,.045));
    vec2 elbow=vec2(-.005-f*.114,1.064+f*f*.02);
    c=min(c,line17(vec2(-.03,1.31),elbow,.069,.054));
    c=min(c,line17(elbow,vec2(.057-f*.214,.814+f*f*.039),.055,.039));
    if(i==0&&gesture.z>1.5&&gesture.z<4.5)c=min(c,max(abs(body.y-.673)-.116,abs(body.x-.057+f*.214)-.13));
  }
  float aa=max(.014,fwidth(c)*.8);
  float body17=1.-smoothstep(-aa,aa,c);
  float edge=abs(fract((strip.x-start17)/slot17+.5)-.5);
  float frame=smoothstep(.023,.040,edge);
  gl_FragColor=vec4(.046,.042,.045,body17*frame*uFade);
  #include <encodings_fragment>
 }`})
 const o=new T.Mesh(g,m)
 o.position.set(260,p.base,18-p.south)
 o.name='17F · Passage';o.frustumCulled=false;o.renderOrder=4;o.visible=false;D.add(o)
 return {tick(dt,day,a,e,h){
  uTime.value+=Math.min(.12,dt||0)
  const vis=Math.cos(a)*Math.cos(e);o.visible=false // p3 · no silhouettes
  if(o.visible){uEye.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),vis);uFade.value=(day===2?.655:.52)*Math.min(1,(vis-.21)*3)}
 }}
})();


let yard,traffic,road,site,trees,building,crowd,day=-1,layer='',floorY=0,stillPose=false
const state={errors:[],light:0,fr:0,base:{},moving:{},refresh:{},rate:0}
function setDay(i){
 const [ax,ay,az,sky,ground,hemi,key,power,n]=[
 [.86,1.5,.6,0xdce8ff,0x9a99aa,.56,0xfff5e8,1.03,0],
 [-1.24,.74,.62,0xc7d6fa,0x98909c,.52,0xffb773,1.46,.35],
 [.58,1.7,-.56,0xacc9ff,0x58587d,.21,0x99b9ff,.18,1]
 ][i]
 if(day===i)return
 day=i;state.light=n;document.body.dataset.sky=i
 ambient.color.set(sky).convertSRGBToLinear();ambient.groundColor.set(ground).convertSRGBToLinear();ambient.intensity=hemi
 sun.color.set(key).convertSRGBToLinear();sun.intensity=power;sun.position.set(ax,ay,az).setLength(264).add(sun.target.position)
 fillD.copy(ambient);keyD.color.copy(sun.color);keyD.intensity=power;keyD.position.copy(sun.position).sub(sun.target.position)
 for(const chunk of [building,trees,road,site,yard])chunk.night(n)
 carFinish.uniforms.night.value=n
 for(let j=0;j<3;j++)selectButton($('time').children[j],j===i)
 R.shadowMap.needsUpdate=true;dirty=true
}
// Rebuild the static color and depth only on a camera or environment change.
// Paired depth differences remove smooth slopes. Short-range occlusion adds
// local contact around steps, mullions and curbs without drawing dark contours.
const screen=new T.Camera(),blit=new T.Scene(),post=new T.Scene()
function fullPlane(scene,uniforms,fragmentShader){
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms,vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader
 }))
 quad.frustumCulled=false;scene.add(quad);return quad.material
}
const shared={dep:{value:null},texel:{value:new T.Vector2},mpp:{value:.2},light:{value:0},col:{value:null}}
shared.shopRay={value:new T.Matrix4()}
shared.shopBand={value:new T.Vector2()}
const effects=fullPlane(post,shared,`
 varying vec2 v;uniform sampler2D col;uniform highp sampler2D dep;uniform vec2 texel;uniform float mpp,light;
 uniform highp mat4 shopRay;uniform vec2 shopBand;
 // R19.2: choose one integer offset and mirror it in the depth grid.
   highp ivec2 cell19,limit19;
   float depth19(vec2 uv){
    highp ivec2 dims=textureSize(dep,0);
    cell19=clamp(ivec2(uv*vec2(dims)),ivec2(0),dims-1);
    limit19=min(cell19,dims-1-cell19);
    return texelFetch(dep,cell19,0).r;
   }
   vec2 depthPair19(vec2 step19,float z){
    highp ivec2 delta19=clamp(ivec2(round(step19)),-limit19,limit19);
    return z-vec2(texelFetch(dep,cell19+delta19,0).r,texelFetch(dep,cell19-delta19,0).r);
   }
   // a24 N(12/20 부장 눈검사 '원탁 윗면이 유령처럼 겹침'): AO가 0.7~2 m 떨어진 바닥까지 어둡게 해 탁자 윗면 둘레에 흐린 원이 생김 → 닿은 곳(약 0.3~0.7 m)만
   float pairDepth(vec2 dv,float r,float z){
  vec2 d=depthPair19(dv,z)*789.9;
  vec2 a=clamp((d-.025*r)/(r*1.6),-1.,1.)*(1.-smoothstep(1.0*r,2.2*r,abs(d)));
  return max(0.,a.x+a.y);
 }
 void main(){
  vec4 p=texture2D(col,v);
  float z=depth19(v);
  if(p.a>.85 && z<.999 && mpp>0.){
   float q=clamp(.31/mpp,1.5,10.);
   vec2 dx=vec2(q,0.),dy=vec2(0.,q);
   float r=q*mpp;
   float ao=pairDepth(dx,r,z)+pairDepth(dy,r,z)+pairDepth(.707*(dx+dy),r,z)+pairDepth(.707*(dx-dy),r,z);
   ao+=.65*(pairDepth(2.7*dx,2.7*r,z)+pairDepth(2.7*dy,2.7*r,z));
   p.rgb*=1.-vec3(.12,.115,.10)*min(3.5,ao);
   float lum=dot(p.rgb,vec3(.2126,.7152,.0722));
   p.rgb=mix(vec3(lum),p.rgb,1.045);
   p.rgb*=1.+.04*(lum-.34);
  }
  // 조명이 재질에 구워진 매대와 실제 조명으로 그리는 벽을 같은 노출 기준으로 마감.
  // 이미 읽은 깊이로 선택층의 높이를 판별한다. 다른 층과 창 너머 원경은 제외한다.
  if(shopBand.y>0. && light>0. && z<1.){
   vec4 w=shopRay*vec4(v*2.-1.,z*2.-1.,1.);
   vec3 pt=w.xyz/w.w;
   float h=pt.y-shopBand.x;
   if(h>=-.035 && h<shopBand.y && abs(pt.x-300.)<36.2 && pt.z>=-60.2 && pt.z<=30.1){
    float y=max(0.,dot(p.rgb,vec3(.2126,.7152,.0722)));
    float dark=1.-smoothstep(.012,.22,y);
    float k=smoothstep(.3,1.,light);
    vec3 tint26=mix(vec3(1.013,.951,.878),vec3(.932,.893,.853),k);
    vec3 room=p.rgb*(tint26+dark*mix(.071,.24,k));
    // 흰 포장·안내판은 밝을수록 완만하게 눌러 색과 명암 차이를 남긴다.
    float peak=max(max(room.r,room.g),room.b);
    float knee=mix(.69,.56,k);
    if(peak>knee){
     float d=peak-knee;
     room*=(knee+d/(1.+d*mix(1.84,2.04,k)))/peak;
    }
    p.rgb=room;
   }
  }
  gl_FragColor=p;
  #include <encodings_fragment>
 }`)
const copy=fullPlane(blit,{dep:shared.dep,col:{value:null},light:shared.light},`
 varying vec2 v;uniform sampler2D col;uniform highp sampler2D dep;uniform float light;
 vec3 sky21(){
  bool eve=light>.1,night=light>.8;
  vec2 c=night?vec2(.4,.22):eve?vec2(.34,.3):vec2(.44,.36);
  vec3 a=night?vec3(66.,75.,88.):eve?vec3(255.,237.,217.):vec3(250.,248.,243.);
  vec3 b=night?vec3(38.,48.,62.):eve?vec3(227.,219.,211.):vec3(233.,233.,229.);
  vec3 h=night?vec3(24.,33.,46.):eve?vec3(173.,182.,193.):vec3(206.,213.,214.);
  float r=length((v-c)/max(c,1.-c))*.70710678,m=night?.68:eve?.63:.56;
  return mix(mix(a,b,clamp((r-(eve?0.:.02))/(m-(eve?0.:.02)),0.,1.)),h,clamp((r-m)/((eve?1.:1.05)-m),0.,1.))/255.;
 }
 void main(){
  vec4 pixel=linearToOutputTexel(texture2D(col,v));
  if(pixel.a>0.&&pixel.a<1.)pixel=vec4(min(vec3(1.),pixel.rgb+(1.-pixel.a)*sky21()),1.);
  gl_FragColor=pixel;gl_FragDepth=texture2D(dep,v).x;
 }`)
let rt,output,dirty=true
// Keep the canvas and all animated geometry at native DPR (up to 2 on mobile).
// Only consecutive frames that really updated the camera count as pressure.
const clarity={
 scale:1, previous:0, history:[], changes:0,
 reset(){this.previous=0;this.history.length=0;this.scale=1},
 sample(now,changed){
  if(!phone||lower&&window.B5?.lite)return
  let gap=now-this.previous,next=this.scale
  if(changed){
   if(!this.previous||gap>220)this.history.length=0
   else if(gap>0){
    this.history.push(gap)
    if(this.history.length>12)this.history.shift()
    if(this.history.length===12 && this.history.filter(d=>d>30).length>=8)next=.75
   }
   this.previous=now
  }else if(gap>180){
   this.previous=0;this.history.length=0;next=1
  }
  if(next!==this.scale){
   this.scale=next;this.changes++
   if(!lower||activeKey?.endsWith("F"))allocateExterior()
   if(lower)window.B5?.resize()
   dirty=true
  }
 }
}
function resize(){
 let w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const d=phone?Math.min(R6Health.safe?1:2,window.devicePixelRatio||1):Math.min(R6Health.safe?1:1.25,1980/w,1540/h)
 R.setPixelRatio(d);R.setSize(w,h)
 clarity.reset();allocateExterior()
}
function allocateExterior(){
 const a=Math.max(1,Math.floor(el.width*clarity.scale)),b=Math.max(1,Math.floor(el.height*clarity.scale))
 boot.stats.outdoorBake={width:a,height:b,scale:clarity.scale,dpr:R.getPixelRatio()}
 rt?.dispose();output?.dispose()
 rt=new T.WebGLRenderTarget(a,b,{depthTexture:new T.DepthTexture(a,b),samples:phone?0:4})
 output=phone?null:new T.WebGLRenderTarget(a,b,{depthBuffer:false})
 rt.texture.encoding=T.sRGBEncoding
 if(output)output.texture.encoding=T.sRGBEncoding
 shared.col.value=rt.texture;shared.dep.value=rt.depthTexture;shared.texel.value.set(1/a,1/b)
 copy.uniforms.col.value=(output||rt).texture;dirty=true
}
const frustum=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere()
function updateCamera(){
 const span=limit(baseSpan(),size*.2,size*7),w=span*Math.max(1,innerWidth)/Math.max(1,innerHeight)
 Object.assign(cam,{left:-w/2,right:w/2,top:span/2,bottom:-span/2,zoom:span/size})
 cam.updateProjectionMatrix()
 cam.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(arm).add(target);cam.lookAt(target);cam.updateMatrixWorld()
 frustum.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 ruler();$('compass').firstElementChild.style.transform='rotate('+angle+'rad)'
}
// a26 p3. One site in world metres, shared by exterior, window views and 10F–17F sections.
// The application owns the static colour/depth pass. No recurring draw on idle frames.
const vista26=(()=>{
 const load=new THREE.TextureLoader();
 const uniforms={minute26:{value:0}},geometries=new WeakMap();
 let mesh,ready;
 const vert=`
 varying vec3 origin26,ray26;
 void main(){
   vec2 shift=(position.xy+vec2(projectionMatrix[2][0],projectionMatrix[2][1]))/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
   if(isOrthographic){
    vec2 offset=(position.xy-vec2(projectionMatrix[3][0],projectionMatrix[3][1]))/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    origin26=cameraPosition+vec3(offset,0.)*mat3(viewMatrix);
    ray26=vec3(0.,0.,-1.)*mat3(viewMatrix);
   }else{
    origin26=cameraPosition;
    ray26=vec3(shift,-1.)*mat3(viewMatrix);
   }
   gl_Position=vec4(position.xy,1.,1.);
 }`;
 const frag=`// Site-wide albedo. Tree lines, paddy levees and watercourses are in
// metric world coordinates. The two arterial roads continue the same
// centre lines, kerbs and dash phases as buildSite() and buildRoad().
uniform sampler2D fields26;
float kerb26(float d,float halfW,float aa){
 return (1.-smoothstep(max(0.,halfW-aa),halfW+aa,abs(d)))*min(1.,halfW/aa);
}
vec4 canopy26(vec2 o){
 return texture2D(fields26,.5+vec2(1.,-1.)*o/(vec2(340.)+abs(o))*.625);
}
vec3 field26(vec2 p,float dist,float minute,vec2 direction,float inclination){
 vec2 o=p-vec2(307.5,-.5);
 vec2 uv=.5+vec2(1.,-1.)*o/(vec2(340.)+abs(o))*.625;
 vec4 site=texture2D(fields26,uv);
 vec3 col=site.rgb*255.;
 float z=p.y, road=z-89.5;
 float dx=p.x-230.5;
 vec2 aa=max(vec2(.018),.56*fwidth(p));
 float dusk=clamp(1.-abs(minute-1.),0.,1.),night=clamp(minute-1.,0.,1.);
 if(z<-109.&&abs(dx)<5.8){
  float phase=abs(mod(z+112.-1.65+3.,6.)-3.);
  float mid=kerb26(phase,1.65,aa.y)*kerb26(dx,.140625,aa.x);
  vec3 asphalt=mix(vec3(83.,85.,92.),vec3(254.,252.,247.),mid);
  col=mix(col,asphalt,kerb26(dx,4.50,aa.x));
 }
 if(z>70.&&z<115.){
  float median=abs(road);
  vec3 paving=mix(vec3(208.,203.,195.),vec3(180.,173.,167.),kerb26(median-14.33,.31,aa.y));
  float detail=1.-smoothstep(.085,.295,max(aa.x,aa.y));
  if(detail>0.){
   // The avenue uses 500 mm pavers in a 4 m repeat.
   vec2 tile=mod(floor(p*2.),8.);
   vec3 hash3=fract(vec3(tile.xyx)*.1031);
   hash3+=dot(hash3,hash3.yzx+33.33);
   vec2 seams=abs(fract(2.*p+.5)-.5);
   float grit=fract((hash3.x+hash3.y)*hash3.z)-.5;
   paving+=vec3(detail*(grit*16.+1.-13.*kerb26(min(seams.x,seams.y),.025,2.*max(aa.x,aa.y))));
  }
  float bars=kerb26(mod(p.x-218.+2.25,8.)-4.,1.75,aa.x);
  float lanes=abs(mod(median-1.+1.625,3.25)-1.625);
  float separator=bars*kerb26(lanes,.070,aa.y)*step(2.6,median)*step(median,12.4);
  float tracks=abs(abs(fract((median-1.)/3.25)-.5)-.233);
  vec3 tar=vec3(91.,94.,100.)+detail*(1.7-6.3*(1.-smoothstep(.0,.135,tracks)));
  vec3 asphalt=mix(tar,vec3(254.,252.,248.),separator);
  asphalt=mix(asphalt,vec3(248.,196.,62.),kerb26(median-1.25,.075,aa.y));
  vec3 island=mix(vec3(159.,148.,132.),vec3(188.,186.,177.),kerb26(median-.91,.09,aa.y));
  asphalt=mix(asphalt,island,kerb26(road,1.,aa.y));
  vec3 avenue=mix(paving,asphalt,kerb26(road,14.,aa.y));
  col=mix(col,avenue,kerb26(z-92.,19.,aa.y));
 }
 // Pruned crowns and broadleaf clumps. Alpha records their dome heights.
 // Three samples toward the eye lift leaves from their painted footprints.
 float gain=(1.-smoothstep(325.,495.,dist))*(1.-smoothstep(1.48,2.70,-inclination));
 if(gain>.001 && (abs(o.x)>76.||abs(o.y)>98.)){
  vec2 shift=direction*min(2.28,1.54/max(.01,-inclination));
  vec4 a=canopy26(o-shift),b=canopy26(o-shift*2.),c=canopy26(o-shift*3.);
  vec3 veg=col*(1.-.34*smoothstep(.018,.238,1.-site.a));
  veg=mix(veg,a.rgb*211.,smoothstep(.038,.272,1.-a.a));
  veg=mix(veg,b.rgb*253.,smoothstep(.174,.403,1.-b.a));
  veg=mix(veg,c.rgb*289.,smoothstep(.345,.545,1.-c.a));
  col=mix(col,veg,gain);
 }
 vec3 tone=col*(vec3(1.)-dusk*vec3(.098,.214,.281)-night*vec3(.605,.535,.395))
           -dusk*vec3(1.4,3.5,.9)-night*vec3(7.7,6.1,5.5);
 // Alpha stores sunset occlusion beyond the original plot, sampled
 // once from the existing building and light. No runtime shadow pass.
 // The building footprint reserves 288 x 416 alpha texels for sunset.
 if(dusk>.1&&p.x>386.&&p.x<492.&&z>-144.&&z<10.){
  vec2 shadowUV=(vec2(880.,1232.)+(p-vec2(385.,-145.))*vec2(1.,-1.)/.375)/2048.;
  float dim=clamp(1.613*(1.-texture2D(fields26,shadowUV).a),0.,1.);
  tone*=mix(vec3(1.),vec3(.568,.737,.90),dim);
 }
 if(minute>.5){
  float x=mod(p.x-240.,30.)-15.,w=mod(z+115.,36.)-18.;
  float k=min(length(vec2(x,abs(road)-14.52)),length(vec2(w,dx+5.04))+step(-110.,z)*150.);
  tone+=(.3*dusk+night)*vec3(1.,.78,.42)*(145.*kerb26(k,.9,max(.14,aa.x))+30.*(1.-smoothstep(0.,8.,k)));
 }
 return clamp(tone/255.,.0,1.);
}

// Infinite ground with a circular chain of four separate tree-covered ridgelines.
// All ray positions are in site metres. No sky colours are attached to a window.
uniform float minute26;
uniform sampler2D relief26,air26;
varying vec3 origin26,ray26;
const vec2 centre26=vec2(307.5,-.5);
const float TAU26=6.283185307;
float bearing26(vec2 p){return .5+atan(p.x,-p.y)/TAU26;}
float cross26(vec2 o, vec2 ray,float r){
 float s=dot(o,ray);
 return sqrt(max(0.,s*s-dot(o,o)+r*r))-s;
}
vec3 daylight26(vec3 sun,vec3 late,vec3 dark){
 return minute26<.5?sun:minute26<1.5?late:dark;
}
vec3 skies26(vec2 dir,float elevation){
 vec3 gaze=normalize(vec3(dir,max(0.,elevation)));
 float h=gaze.z, theta=bearing26(dir);
 vec3 sun=normalize(daylight26(vec3(.86,.60,.76),vec3(-1.24,.62,.329),vec3(.52,-.84,.388)));
 float dotS=clamp(dot(sun,gaze),0.,1.);
 float shine=dotS*dotS;shine*=shine;shine*=shine;
 vec3 light=daylight26(vec3(.823,.91,.947),vec3(1.,.71,.47),vec3(.237,.317,.46));
 vec3 upper=daylight26(vec3(.176,.493,.803),vec3(.275,.32,.592),vec3(.027,.053,.145));
 vec3 sky=mix(light,upper,smoothstep(.02,.79,h));
 if(minute26<.5){
   sky+=vec3(.125,.079,.034)*shine;
 }else if(minute26<1.5){
   sky=mix(sky,vec3(1.,.495,.333),.48*exp(-44.*(h-.22)*(h-.22)));
   sky+=vec3(.224,.144,.038)*shine;
 }
 float glare=exp(-36.*(1.-dotS));
 sky+=glare*daylight26(vec3(.21,.18,.15),vec3(.34,.25,.14),vec3(.066,.085,.109));
 // Soft cirrus and sunlit cumulus are sampled by celestial bearing, including at the seam.
 float elev=clamp(1.04*h,.002,.997);
 vec3 atm=textureLod(air26,vec2(theta,elev),0.).rgb;
 float alpha=atm.r*smoothstep(.022,.16,h)*(1.-smoothstep(.89,.999,h));
 vec3 shade=daylight26(vec3(.593,.716,.806),vec3(.535,.376,.454),vec3(.116,.18,.281));
 vec3 bright=daylight26(vec3(1.,.995,.969),vec3(1.,.779,.592),vec3(.33,.416,.532));
 vec3 cloud=mix(shade,bright,smoothstep(.06,.90,atm.g));
 cloud+=glare*daylight26(vec3(.12,.11,.08),vec3(.16,.122,.087),vec3(.079,.076,.081));
 if(minute26>1.5)sky+=smoothstep(.157,.57,atm.b)*vec3(.95,.978,1.)*smoothstep(.18,.48,h);
 float radius=minute26<.5?.024:minute26<1.5?.033:.022;
 // Compensate the local angular scale of the diorama projection, keeping
 // celestial discs circular while the horizon spans a wide field of view.
 float gap=length(sun-gaze);
 if(isOrthographic){
  vec2 along=normalize(sun.xy);
  vec2 q=vec2(dot(gaze.xy,vec2(-along.y,along.x)),dot(gaze,vec3(-along*sun.z,length(sun.xy))));
  vec2 dx=dFdx(q),dy=dFdy(q);float area=dx.x*dy.y-dx.y*dy.x;
  if(dotS>.965&&abs(area)>1.e-11){
   vec2 pixel=vec2(dy.y*q.x-dy.x*q.y,dx.x*q.y-dx.y*q.x)/area;
   gap=length(pixel)*clamp(length(dy)*.81,.00006,.04);
  }
 }
 float disc=1.-smoothstep(radius-.0018,radius+.0018,gap);
 sky=mix(sky,daylight26(vec3(1.),vec3(1.,.957,.767),vec3(.987,.974,.90)),disc);
 return mix(sky,cloud,alpha*daylight26(vec3(.82),vec3(.84),vec3(.58)).r);
}
vec4 ridge26(vec2 x,vec2 d,float originY,float slope,float R,float i,float offset){
 float t=cross26(x,d,R);
 float y=(originY+t*slope)/R;
 if(y<-.01||y>.42||t<=0.)return vec4(0.);
 vec2 p=(x+d*t)/R;
 vec2 uv=vec2(bearing26(p),(.0+3.-i+clamp((y-offset)/.31,.008,.992))*.25);
 vec3 dem=textureLod(relief26,uv,0.).rgb;
 float depth=i/3.;
 float a=smoothstep(.12,.87,dem.b)*smoothstep(.0,.097-.013*depth,y);
 vec2 solar=normalize(daylight26(vec3(.86,.6,0.),vec3(-1.24,.62,0.),vec3(.58,-.56,0.)).xy);
 float lit=(dem.r-.5)*dot(vec2(-p.y,p.x),solar)+.57*(dem.g-.54);
 vec3 low=daylight26(vec3(.209,.395,.296),vec3(.211,.251,.280),vec3(.048,.097,.126));
 vec3 upper=daylight26(vec3(.473,.641,.727),vec3(.58,.463,.539),vec3(.131,.187,.28));
 vec3 leaf=daylight26(vec3(.072,.094,-.017),vec3(.053,.018,-.012),vec3(.005,.012,.019));
 vec3 col=mix(low,upper,smoothstep(-.1,1.24,depth));
 col+=leaf*(1.-depth)*smoothstep(.095,.26,y);
 col+=vec3(.211,.191,.119)*lit*(1.-.69*depth)*(1.-minute26*.389);
 vec3 mist=daylight26(vec3(.778,.858,.873),vec3(.971,.689,.522),vec3(.255,.337,.475));
 float base=1.-smoothstep(.0+.126*depth,.185+.14*depth,y);
 col=mix(col,mist,.085+.218*depth+.28*base);
 return vec4(col,a);
}
void main(){
 vec3 d=normalize(ray26),o=origin26;
 vec2 O=o.xz-centre26;
 float horizontal=max(.00001,length(d.xz)),slope=d.y/horizontal;
 vec2 dir=horizontal>.00002?d.xz/horizontal:vec2(0.,1.);
 // The diorama camera has parallel rays. Preserve its exact projection across
 // the entire existing site. Give only the land beyond its far side a horizon.
 if(isOrthographic&&slope> -1.04){
  float lens=(1.-smoothstep(.375,1.04,-slope))*.0096;
  float t=dot(abs(dir),vec2(90.,112.))+3.-dot(O,dir);
  float y0=o.y+t*slope;
  if(y0>0.&&t>0.){
   O+=dir*t;
   o=vec3(centre26.x+O.x,y0,centre26.y+O.y);
   float ramp=smoothstep(0.,23.,y0);
   lens*=.56+.44*ramp;
   vec2 ray=dir+(O-dir*dot(O,dir))*(lens*.237*ramp);
   slope=(slope+y0*lens)/length(ray);dir=normalize(ray);
  }
 }
 float landT=(o.y+.05)/max(-slope,.00001);
 vec2 ground=o.xz+dir*landT;
 float range=length(ground-centre26);
 vec3 col=vec3(0.);
 if(slope<-.00001&&landT>0.&&range<1250.){
  vec3 land=field26(ground,range,minute26,dir,slope);
  vec3 fog=daylight26(vec3(.666,.787,.799),vec3(.876,.646,.465),vec3(.134,.209,.276));
  col=mix(land,fog,.9*smoothstep(139.,820.,range));
 }
 if(range>338.||slope>=-.00001||landT<=0.){
  float t=cross26(O,dir,1460.);
  float h=(o.y+slope*t)/1460.;
  vec3 sky=skies26(normalize(O+dir*t),h);
  if(slope>=-.00001||range>1240.||landT<=0.)col=sky;
  vec4 q=ridge26(O,dir,o.y,slope,1230.,3.,.015);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,825.,2.,.0);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,538.,1.,-.014);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,345.,0.,-.023);col=mix(col,q.rgb,q.a);
 }
 col=clamp(col,0.,1.);
 vec3 linear=mix(col/12.92,pow((col+.055)/1.055,vec3(2.4)),step(vec3(.04045),col));
 gl_FragColor=linearToOutputTexel(vec4(linear,1.));
}
`;
 async function init(){
  await Promise.all(['relief','air','fields'].map(async name=>{
   const tex=await load.loadAsync('packs/vista26/'+name+'.webp?v=26p3');
   if(name==='fields')tex.anisotropy=2;else{
    tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
   }
   tex.name='26 · '+name;
   uniforms[name+'26']={value:tex}
  }));
  const m=new T.ShaderMaterial({uniforms,name:'a26-world',vertexShader:vert,fragmentShader:frag,depthWrite:false,depthFunc:T.LessEqualDepth,toneMapped:false});
  mesh=new T.Mesh(new T.PlaneGeometry(2,2),m);mesh.frustumCulled=false;
  mesh.name='World horizon 26';mesh.renderOrder=10000;
 }
 // Keep every vertex of the site, traffic islands and ramp openings. Omit the
 // display stand below grade only during a continuous-world rendering pass.
 function surface(g){
  if(!geometries.has(g)){
   const p=g.attributes.position,i=g.index,out=[];
   for(let j=0;j<(i?i.count:p.count);j+=3){
    const a=i?i.getX(j):j,b=i?i.getX(j+1):j+1,c=i?i.getX(j+2):j+2;
    if(Math.min(p.getY(a),p.getY(b),p.getY(c))>=-.051)out.push(a,b,c)
   }
   const sub=new T.BufferGeometry();for(const k in g.attributes)sub.setAttribute(k,g.attributes[k]);
   sub.setIndex(out);sub.computeBoundingSphere();geometries.set(g,sub);
  }
  return geometries.get(g)
 }
 function paint(scene,camera,renderer){
  if(!mesh)return renderer.render(scene,camera);
  const ground=scene.getObjectByName('Ground • west road • plinth'),desk=scene.getObjectByName('Plinth shadow');
  const g=ground?.geometry,show=desk?.visible;
  uniforms.minute26.value=day;
  if(ground&&ground.visible)ground.geometry=surface(g);
  if(desk)desk.visible=false;
  scene.add(mesh);
  try{return renderer.render(scene,camera)}
  finally{scene.remove(mesh);if(ground)ground.geometry=g;if(desk)desk.visible=show}
 }
 return {load:()=>ready||(ready=init()),paint}
})();

function drawStage(){
 updateCamera()
 window.CINEMA?.outside();window.ANS_CLOSE195?.sync();trees.view(target.x,target.z,size)
 R.info.reset();let refresh=R.shadowMap.needsUpdate
 R.setRenderTarget(rt);R.clear();vista26.paint(S,cam,R)
 shared.mpp.value=size/rt.height;shared.light.value=state.light
 if(output){R.setRenderTarget(output);R.clear();R.render(post,screen)}
 R.setRenderTarget(null)
 const m={...R.info.render}
 if(refresh)state.refresh=m
 else state.base=m
 dirty=false
}
function draw(dt=0){
 const changed=dirty
 if(dirty)drawStage()
 if(dt)traffic.tick(dt)
 road.signals(traffic.phase)
 drawActors()
 if(size<121&&window.Life20&&!window.loadingPeople20)window.loadingPeople20=Life20.ready.then(()=>{dirty=true},e=>{console.warn(e);window.loadingPeople20=null})
 window.Life20?.advance(dt)
 window.ANS_CLOSE195?.tick(dt);window.ANS17Walk?.tick(dt,day,angle,pitch,size)
 R.info.reset();R.clear();R.render(blit,screen);R.render(D,cam);window.Life20?.outside(R,cam,traffic.walkers,window.CINEMA?.deck,size>=121)
 state.moving={...R.info.render};state.fr++
 if(state.fr<5||state.fr%15===0||changed){
  const a=state.base.calls?state.base:state.refresh,b=state.moving
  $('status').textContent=(paused?'일시 정지':state.rate?state.rate+' FPS':'재생 중')+'  ·  '+((a.triangles||0)+b.triangles).toLocaleString('en-US')+' △  ·  '+((a.calls||0)+b.calls)+' calls'
 }
 if(debugMode){
  const info=$('debug'),a=state.base,b=state.moving
  info.hidden=false;info.classList.toggle('fail',!!state.errors.length)
  info.textContent=state.errors.length?'명세 검사 실패 · '+state.errors.join(' / '):'r147   '+(state.rate||'–')+' FPS   '+((a.calls||0)+b.calls)+' calls   '+(((a.triangles||0)+b.triangles)/1000).toFixed(1)+' k△   '+traffic.phase+resolutionInfo()
 }
}
