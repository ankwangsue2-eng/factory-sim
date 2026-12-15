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
 function environment(){
  const N=128,buf=new Uint8Array(N*N*4)
  const band=(v,w)=>Math.exp(-v*v/(w*w))
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const az=(i+.5)*2*Math.PI/N-Math.PI,h=(j+.5)*2/N-1
   const x=Math.cos(az)*Math.sqrt(1-h*h),z=Math.sin(az)*Math.sqrt(1-h*h)
   const a=band(h-.48-.22*z,.135),b=band(h-.86+.11*x,.085)
   const beam=Math.pow(Math.abs(Math.cos(az*2+.7)),3),wall=band(h-.09,.18)
   let lit=.028+.084*(1+Math.tanh(h*6))*.5+.034*band(h+.2,.18)+.12*wall*(.45+.55*beam)
   let led=.34*(a+b)*(.52+.48*beam)+.14*band(h-.67-.1*z,.037)
   let p=4*(j*N+i)
   for(let c=0;c<3;c++)buf[p+c]=Math.min(255,Math.round(255*(lit*[.82,.91,1][c]+led*[1,.985,.94][c])))
   buf[p+3]=255
  }
  let t=new T.DataTexture(buf,N,N);t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t
 }
 const vs=`attribute vec4 finish15;
 attribute vec2 rig17;
 uniform mat4 joints17[10];
 varying vec2 role17;
 varying vec4 paint;
 varying vec3 pos,nrm;
 varying vec2 tex15;
 void main(){
  mat4 joint=joints17[int(rig17.x+.5)];
  role17=rig17;
  vec4 p=modelMatrix*joint*vec4(position,1.);
  pos=p.xyz;nrm=mat3(modelMatrix)*mat3(joint)*normal;paint=finish15;tex15=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const fs=`uniform vec3 color17;
 uniform float flake17;
 uniform vec4 switch17;
 uniform vec2 flash17;
 varying vec2 role17;
 uniform sampler2D map15,env,ceilingLight;
 varying vec3 pos,nrm;
 varying vec2 tex15;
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
   if(f>7.5){
    c=color17*clamp(.79+1.29*m.r,.81,1.08);f=1.;
   }
  }
  vec3 albedo=pow(clamp(c,vec3(.012),vec3(1.)),vec3(2.2));
  float facing=max(dot(n,v),0.);
  float rim=pow(1.-facing,4.);
  float key=max(0.,dot(n,normalize(vec3(.5,.88,.48))));
  float fill=max(0.,dot(n,normalize(vec3(-.72,.5,-.56))));
  float floorOcclusion=.54+.46*smoothstep(.015,.64,pos.y);
  vec3 base=albedo*(vec3(.335,.36,.383)+vec3(.51,.482,.453)*key+.18*fill+.065*n.y);
  vec2 uvR=vec2(.5+atan(r.z,r.x)*.15915494,.5+.5*r.y);
  vec3 e=texture2D(env,uvR).rgb;
  vec2 hit=pos.xz+r.xz*((4.18-pos.y)/max(.07,r.y));
  vec2 luv=(hit-vec2(242.5,-91.9))/vec2(132.3,162.9);
  float lamp=texture2D(ceilingLight,vec2(luv.x,1.-luv.y)).r*smoothstep(.18,.62,r.y);
  float rail=pow(max(0.,dot(r,normalize(vec3(-.73,.81,.45)))),26.);
  e+=vec3(.91,.963,1.)*(.115*lamp+.32*rail);
  if(f<.5){base+=e*max(.003,f*.27);}
  else if(f<1.5){
   float gloss=pow(max(0.,dot(n,normalize(v+vec3(.55,.92,.15)))),19.);
   float top=smoothstep(-.24,.74,n.y);
   float edge=pow(1.-facing,2.);
   base+=e*(.048+.21*rim)+.02*rim+albedo*(n.y*.05+e*.075);
   base+=flake17*(.030*e+albedo*(.095*top-.08+.16*edge));
   base+=.027*pow(max(0.,dot(r,normalize(vec3(-.43,.91,.11)))),30.);
   if(!gl_FrontFacing&&role17.x>.5&&role17.x<2.5)base=vec3(.024,.021,.020);
   base+=vec3(.039,.042,.044)*gloss+.013*smoothstep(.02,.54,n.y);
  }
  else if(f<2.5){base=albedo*(.24+1.03*e)+.34*e+.045*rim;}
  else if(f<3.5){base=vec3(.007,.013,.025)+e*(.24+.35*rim)+.017*max(0.,n.y);alpha=.31+.45*rim;}
  else if(f<4.5){base=albedo*.33+e*.33;alpha=.33+.35*rim;}
  else if(f<5.5){base=albedo*(.86+.2*key)+e*.16;}
  else {base=albedo*.31+vec3(.005,.013,.025)+e*(.155+.33*rim);}
  // Illuminate the original lens faces only.
  float ch=role17.y;
  vec3 em=vec3(0.);
  if(ch>.5){
   if(ch<1.5) em=switch17.x*vec3(1.64,1.88,2.15);
   else if(ch<2.5) em=vec3(.48,.009,.005)*switch17.y;
   else if(ch<3.5) em=vec3(2.5,.042,.016)*switch17.z;
   else if(ch<5.5) em=vec3(2.4,.36,.004)*(ch<4.5?flash17.x:flash17.y);
   else if(ch<6.5) em=vec3(1.7,1.82,1.97)*switch17.w;
   else em=vec3(.48,.009,.005)*switch17.y+vec3(2.5,.043,.014)*switch17.z;
   if(dot(em,em)>.0){alpha=1.;base=base*.38+em;}
  }
  gl_FragColor=vec4(min(vec3(.993),base*floorOcclusion),alpha);
  #include <encodings_fragment>
 }`
 function decode(s){
   const b=atob(s),out=new Uint8Array(b.length)
   for(let i=0;i<out.length;i++)out[i]=b.charCodeAt(i)
   return out.buffer
 }
 function make(c,level){
   const lod=level===true?0:level===false?2:level
   return c.geo[lod].map(q=>{
     let b=decode(q.data),n=q.n,g=new T.BufferGeometry()
     let src=new DataView(b),v=new Float32Array(n*3),no=new Float32Array(n*3),uv=new Float32Array(n*2),mix=new Float32Array(n*4),rig=new Uint8Array(n*2)
     for(let i=0;i<n;i++){
       let j=i*16,m=c.mats[src.getUint8(j+9)]
       for(let a=0;a<3;a++){
         v[i*3+a]=src.getInt16(j+a*2,true)*.0001
         no[i*3+a]=src.getInt8(j+a+6)/127
         mix[i*4+a]=m[a]/255
       }
       mix[i*4+3]=m[3];rig[i*2]=src.getUint8(j+14);rig[i*2+1]=src.getUint8(j+15)
       uv[i*2]=m[4]?src.getUint16(j+10,true)/65535:-1
       uv[i*2+1]=src.getUint16(j+12,true)/65535
     }
     for(let [name,arr,size] of [['position',v,3],['normal',no,3],['uv',uv,2],['finish15',mix,4],['rig17',rig,2]])g.setAttribute(name,new T.BufferAttribute(arr,size))
     g.setIndex(new T.BufferAttribute(new Uint16Array(b,n*16),1));g.computeBoundingBox();g.computeBoundingSphere()
     return g
   })
 }
 async function prepare(c){
   if(c.mat)return
   if(!common.env.value)common.env.value=environment()
   if(!common.ceilingLight.value){const a=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);a.needsUpdate=true;common.ceilingLight.value=a}
   let tex=common.ceilingLight.value
   if(c.tex){
    const im=new Image()
    await new Promise((ok,fail)=>{im.onload=ok;im.onerror=()=>fail(new Error('B2 texture '+c.bay));im.src=c.tex})
    tex=new T.Texture(im);tex.flipY=false;tex.anisotropy=2;tex.needsUpdate=true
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
