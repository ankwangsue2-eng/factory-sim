// Three targets store paint, normals and packed UVs. Only the foremost fragments need
// shadow tests, AO, glass highlights, sky bounce and the final film response.
let gbuf,resolveScene,resolveMat,matte,lotSurface
function prepareResolve(){
 if(!touchScreen)return
 gbuf=new T.WebGLMultipleRenderTargets(1,1,3,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const hdr=fs.slice(0,fs.indexOf('varying vec3 vP'))
 const lighting=fs.slice(fs.indexOf('float filtered('),fs.indexOf('void main()'))
 const fo=fs.indexOf(' float nd=dot(N,sun)')
 let intro=fs.slice(0,fs.indexOf(' if(k>0 && k<12)'))
 let surface=`layout(location=0) out vec4 baseTint;
 layout(location=1) out vec4 surfaceN;
 layout(location=2) out vec4 texPos;
 `+intro+`
  #ifdef TREE
  if(k==35){
   vec4 twig=texture(tiles,vec3(uv,11.));if(twig.a<.245)discard;
   c*=.397+twig.r*.963;N=normalize(vec3(N.xy*.84,abs(N.z)*.73+.175));
  }
  #endif
  #if defined(LOTS) || defined(STREET)
  if(k==33){float r=1.-smoothstep(.02,.492,length(uv-.5));if(r*.46<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;}
  if(k==29&&length(uv/.15-.5)>.488)discard;
  if(k==31&&fract(uv.x*6.)>.74)discard;
  #endif
  #if defined(LOTS)||defined(STREET_ART)
  if(k==36)c=texture2D(plates,uv).rgb;
  if(k==22)c=texture2D(signs,uv).rgb;
  #endif
  #if defined(STREET)||defined(LOTS)||defined(STREET_ART)
  if(k==12)c=texture2D(labels,uv).rgb;
  #endif
  #ifdef PORTRAIT
  if(k==21){vec3 face=texture2D(faceInk,uv).rgb;c*=mix(face,vec3(dot(face,vec3(.3,.6,.1))),.15);}
  #endif
  #if defined(TREE) || defined(PORTRAIT)
  texPos=vec4(0.);
  #else
  vec2 scaled=uv;
  if(k>0&&k<12){
   float sc=k==2?1.57:k==3?1.82:k==4?3.75:k==8?1.72:k==6?2.1:k==7?4.6:k==10?2.8:2.9;
   scaled=uv/sc;
  }
  vec2 encoded=floor(fract(scaled/32.)*65536.);
  texPos=vec4(floor(encoded/256.),mod(encoded,256.))/255.;
  #endif
  baseTint=vec4(c*.76,float(k)/255.);
  surfaceN=vec4(N*.5+.5,1.);
 }`
 const details=fs.slice(fs.indexOf(' if(k>0 && k<12)'),fo)
  .replace(/  float scale=.*\n/,'').replace('uv/scale','uv')
  .replace(/ if\(k==21\)[^]*? if\(k==23\)/,' if(k==23)').replace('if(r>.488)discard;','')
  .replace('if(fract(uv.x*6.)>.74)discard;','').replace(/ if\(k==35\)[^]*? \/\/ Wrapping UVs/,' // Wrapping UVs').replace('vUv.y','uv.y')
  .replace(' // Wrapping UVs',' if(k>0&&k<12)uv*=k==2?1.57:k==3?1.82:k==4?3.75:k==8?1.72:k==6?2.1:k==7?4.6:k==10?2.8:2.9; // Wrapping UVs')
 const vsquad='varying vec2 ct;void main(){ct=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const lightshader=hdr+lighting+`
 uniform sampler2D texUV,diffuse,normalMat,depthSrc;
 uniform mat4 unproject,sunVP;
 varying vec2 ct;
 void main(){
  ivec2 pix=ivec2(gl_FragCoord.xy);
  float z=texelFetch(depthSrc,pix,0).r;
  gl_FragDepth=z;
  if(z>=1.){gl_FragColor=vec4(0.);return;}
  vec4 v=unproject*vec4(ct*2.-1.,z*2.-1.,1.);
  vec3 vP=v.xyz/v.w;
  vec4 D=texelFetch(diffuse,pix,0);
  vec3 N=texelFetch(normalMat,pix,0).rgb*2.-1.,c=D.rgb/.76;
  vec3 lightP=(sunVP*vec4(vP,1.)).xyz*.5+.5;
  vec4 uvq=texelFetch(texUV,pix,0);
  vec2 uv=(uvq.xy*256.+uvq.zw)*(255./2048.);
  int k=int(round(D.a*255.));
  if(k==36){
    float d=dot(N,sun);
    gl_FragColor=vec4(c*(vec3(.943,.933,.91)+clamp(d*filtered(lightP,1.35),0.,1.)*vec3(.115,.106,.095)),1.);
    return;
  }
 `+details+fs.slice(fo)
 matte=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:vs,fragmentShader:surface,side:T.DoubleSide})
 lotSurface=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:vs,fragmentShader:surface,side:T.DoubleSide,defines:{LOTS:1}})
 resolveMat=new T.ShaderMaterial({uniforms:{...U,texUV:{value:gbuf.texture[2]},diffuse:{value:gbuf.texture[0]},normalMat:{value:gbuf.texture[1]},depthSrc:{value:gbuf.depthTexture},unproject:{value:new T.Matrix4}},vertexShader:vsquad,fragmentShader:lightshader,depthFunc:T.AlwaysDepth})
 resolveScene=new T.Scene()
 let q=new T.Mesh(new T.PlaneGeometry(2,2),resolveMat);q.frustumCulled=false;resolveScene.add(q)
 resolveScene.add(groundShadow)
 function specific(key){
  return new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:vs,fragmentShader:surface,side:T.DoubleSide,defines:{[key]:1}})
 }
 const tree=specific('TREE'),person=specific('PORTRAIT'),street=specific('STREET')
 for(const o of stageItems){let k=o.userData.i;o.material=k>=50?tree:k===41?person:k===35?specific('STREET_ART'):k===2?matte:street}

 for(const l of layers)l.o.material=lotSurface
}
function drawArchitecture(){
 if(gbuf){
  gbuf.setSize(cache.width,cache.height)
  renderer.setRenderTarget(gbuf);renderer.clear();renderer.render(scene,camera)
  resolveMat.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
 }
 renderer.setRenderTarget(cache);renderer.clear();renderer.render(gbuf?resolveScene:scene,camera);renderer.setRenderTarget(null)
}
