'use strict'
const T=THREE, V=T.Vector3, pi=Math.PI,H=pi*.5,{cos,sin,sqrt,abs}=Math
const $=id=>document.getElementById(id), nav=document.querySelector('nav'),debugMode=new URLSearchParams(location.search).has('debug')
const phone=boot.mobile
const S=new T.Scene,D=new T.Scene,R=new T.WebGLRenderer({canvas:R6Health.gl.canvas,context:R6Health.gl,alpha:true,antialias:!phone,powerPreference:phone?'default':'high-performance'})
const ortho=new T.OrthographicCamera(-1,1,1,-1,.1,790),el=R.domElement
let cam=ortho
document.body.prepend(el)
R.setClearColor(0,0);R.outputEncoding=T.sRGBEncoding;R.autoClear=false;R.info.autoReset=false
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
const effects=fullPlane(post,shared,`
 varying vec2 v;uniform sampler2D col;uniform highp sampler2D dep;uniform vec2 texel;uniform float mpp,light;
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
   float pairDepth(vec2 dv,float r,float z){
  vec2 d=depthPair19(dv,z)*789.9;
  vec2 a=clamp((d-.025*r)/(r*1.6),-1.,1.)*(1.-smoothstep(2.5*r,6.5*r,abs(d)));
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
  gl_FragColor=p;
  #include <encodings_fragment>
 }`)
const copy=fullPlane(blit,{dep:shared.dep,col:{value:null}},`
 varying vec2 v;uniform sampler2D col;uniform highp sampler2D dep;
 void main(){gl_FragColor=linearToOutputTexel(texture2D(col,v));gl_FragDepth=texture2D(dep,v).x;}`)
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
function drawStage(){
 updateCamera()
 window.CINEMA?.outside();trees.view(target.x,target.z,size)
 R.info.reset();let refresh=R.shadowMap.needsUpdate
 R.setRenderTarget(rt);R.clear();R.render(S,cam)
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
 R.info.reset();R.clear();R.render(blit,screen);R.render(D,cam)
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
