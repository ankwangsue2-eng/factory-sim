'use strict'
const T=THREE,V=T.Vector3,pi=Math.PI,H=pi/2,{sin,cos,sqrt,abs}=Math,
R=new T.WebGLRenderer({antialias:!boot.mobile,alpha:true}),cam=new T.OrthographicCamera(-1,1,1,-1,.1,640),
S=new T.Scene,D=new T.Scene,nav=document.querySelector('nav')
document.body.prepend(R.domElement)
R.setClearColor(0x000000,0);R.outputEncoding=T.sRGBEncoding;R.autoClear=false;R.info.autoReset=false
for(let scene of [S,D]){
 scene.add(new T.HemisphereLight(0xf4f7ff,0x8896ad,.56))
 let l=new T.DirectionalLight(0xffecd3,.90);l.position.set(5,8.2,-4);scene.add(l)
 let rim=new T.DirectionalLight(0xbcdfff,.19);rim.position.set(-6,3,4);scene.add(rim)
}
let seed=33,rand=()=>((seed=seed*16807%2147483647)/2147483647),scene=S,root=new T.Object3D,
mat=new T.MeshPhongMaterial({shininess:24,specular:0x131313}),basic=new T.MeshBasicMaterial(),
box=new RoundedBoxGeometry(1,1,1,1,.045),orb=new T.SphereGeometry(.5,10,7),cyl=new T.CylinderGeometry(.5,.5,1,12),
batches=new Map(),unit=new T.Object3D,ink=0x2b2d30,gold=0xa88b5e,metal=0xa6a6a2,wood=0x5b4636,white=0xece8df,lit=0xffe2a4
function place(g,x,y,z,w,h,d,col,r=0,a=0,b=0,m=mat){
 let key=g.uuid+m.uuid+layer,q=batches.get(key)
 if(!q)batches.set(key,q={g,m,layer,n:0,ms:[],cs:[]})
 unit.position.set(x,y,z);unit.rotation.set(a,r,b,'YXZ');unit.scale.set(w,h,d);unit.updateMatrix()
 let M=q.ms[q.n]??=new T.Matrix4;M.multiplyMatrices(root.matrix,unit.matrix);q.cs[q.n++]=col;return M
}
function flush(){
 if(scene===S)splitParkedFleet()
 for(let q of batches.values()){
 let o=q.o;if(!o){q.o=o=new T.InstancedMesh(q.g,q.m,scene===D?Math.max(1024,q.n+200):q.n);o.frustumCulled=false;scene.add(o)}
 if(scene===S){q.total=q.n;groupZones(q)}else submit(q,q.n);q.n=0
 }}
let tint=new T.Color
const B=(...p)=>place(box,...p),O=(...p)=>place(orb,...p),C=(...p)=>place(cyl,...p)
function origin(x=0,z=0,r=0){root.position.set(x,0,z);root.rotation.y=r;root.updateMatrix()}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
function tex(ctx){let t=new T.CanvasTexture(ctx.canvas);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function plane(m,x,y,z,w,h,r=0,a=0){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(a,r,0,'YXZ');o.applyMatrix4(root.matrix);scene.add(o);return o
}
function rect(x,z,w,d,col){F.fillStyle=col;F.fillRect(x-w/2,z-d/2,w,d)}
function pool(x,z,w,d,c){
 F.save();F.translate(x,z);F.scale(w,d);let g=F.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(0,0,2,2,g);F.restore()
}
function poly(p,c,line=0){F.beginPath();p.forEach(([x,z])=>F.lineTo(x,z));F.closePath();if(line){F.lineWidth=line;F.strokeStyle=c;F.stroke()}else{F.fillStyle=c;F.fill()}}
let walls=[],stalls=[],cols=[],parked=[],walks=[]
function loft(rows,N=16){
 let g=new T.BufferGeometry,p=[],idx=[]
 rows.forEach(([y,w,d,z=0],j)=>{for(let i=0;i<N;i++){
 let a=i*2*pi/N,k=j*N+i,l=j*N+(i+1)%N
 let curve=v=>N===24?Math.sign(v)*abs(v)**.54:v
 p.push(w*curve(sin(a)),y,z+d*curve(cos(a)))
 if(j)idx.push(k-N,l-N,k,k,l-N,l)
 }})
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// A single continuous shell per body style. The lenses, seals and door seams are
// evaluated on the outer surface, so they cannot separate from rounded fenders.
function carShell(variant,n){
 const estate=variant===0,coupe=variant===1
 const rear=estate?-1.99:coupe?-1.68:-1.78,back=estate?-1.65:coupe?-1.06:-1.23
 const front=estate?1.26:coupe?1.33:1.29,wind=estate?.68:coupe?.46:.58
 const rows=[
 [.165,.84,-2.005,2.01,.5],[.23,.908,-2.13,2.135,.49],[.338,.948,-2.189,2.19,.485],
 [.55,.953,-2.179,2.18,.46],[.695,.958,-2.17,2.143,.48],
 [.782,.942,-2.116,2.064,.51],[.827,.906,-2.052,1.97,.53],
 [.868,.864,rear-.024,front+.021,.57],[.898,.845,rear,front,.575],
 [1.11,.79,rear*.52+back*.48,.51*front+.49*wind,.58],
 [1.345,.71,back,wind,.585],[1.385,.695,back+.05,wind-.05,.575],
 [1.437,.645,back+.127,wind-.13,.59],[1.472,.496,back+.281,wind-.256,.63],
 [1.49,0,(back+wind)*.5,(back+wind)*.5,.63]]
 const g=new T.BufferGeometry,p=[],indices=[],belt=[]
 let rings=0
 for(let j=0;j<rows.length;j++){
  if(n<20&&[1,3,5,7,9,11,13].includes(j))continue
  const [y,w,z0,z1,curve]=rows[j]
  const phi=v=>Math.sign(v)*Math.pow(Math.abs(v),curve)
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,k=rings*n+i,l=rings*n+(i+1)%n,u=phi(sin(a)),v=phi(cos(a))
   p.push(w*u,y,(z0+z1)*.5+(z1-z0)*.5*v)
   belt.push(v)
   if(rings)indices.push(k-n,l-n,k,k,l-n,l)
  }
  rings++
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('belt',new T.Float32BufferAttribute(belt,1))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
const carShells=[0,1,2].map(i=>carShell(i,32))
const carSmalls=[0,1,2].map(i=>carShell(i,16))
// View-dependent reflected rays hit the actual B5 light rows, at the ceiling plane.
// Rasterize their footprints once. The blur represents rough paint and tinted glass.
function overheadRows(){
 let c=canvas(1024,1024)
 c.fillStyle='#000';c.fillRect(0,0,1024,1024)
 c.scale(1024/132.3,1024/162.9);c.translate(-242.5,91.9)
 for(let q of game.nav.ceil.L){
  c.save();let z=(q.lo+q.hi)*.5,d=q.hi-q.lo
  c.translate(q.ax?q.c:z,q.ax?z:q.c);c.rotate(q.ax?0:H)
  for(let [w,v] of [[2.15,'#191919'],[.88,'#484848'],[.32,'#efefef']]){
   c.fillStyle=v;c.fillRect(-w*.5,-d*.5,w,d)
  }
  c.restore()
 }
 let t=new T.CanvasTexture(c.canvas);t.anisotropy=2;return t
}
const carVertex=`
attribute float belt;
varying vec3 localP,worldP,worldN,coatTint;
varying float angleV,stretch;
void main(){
 localP=position;angleV=belt;stretch=length(instanceMatrix[1].xyz);
 vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
 worldP=wp.xyz;
 worldN=normalize(mat3(modelMatrix*instanceMatrix)*vec3(normal.x,normal.y/(stretch*stretch),normal.z));
 coatTint=instanceColor;gl_Position=projectionMatrix*viewMatrix*wp;
}`
const carFinish=new T.ShaderMaterial({uniforms:{overhead:{value:null}},vertexShader:carVertex,fragmentShader:`
uniform sampler2D overhead;
varying vec3 localP,worldP,worldN,coatTint;
varying float angleV,stretch;
float strip(float d,float w,float a){return 1.-smoothstep(w-a,w+a,abs(d));}
float edge(float q,float d,float a){return smoothstep(q-a,q+a,d);}
float badge(vec2 q,vec2 r,float a){vec2 d=abs(q)-r;return 1.-smoothstep(-a,a,max(d.x,d.y));}
void main(){
 vec3 p=localP,N=normalize(worldN),V=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
 float x=abs(p.x),z=abs(p.z),y=p.y;
 float aa=clamp(.52*length(fwidth(p)),.003,.035);
 float sun=max(dot(N,normalize(vec3(5.,8.2,-4.))),0.);
 vec3 ray=reflect(-V,N);
 vec2 hit=worldP.xz+ray.xz*((3.98-worldP.y)/max(.1,ray.y));
 vec2 uv=(hit-vec2(242.5,-91.9))/vec2(132.3,162.9);
 float led=texture2D(overhead,vec2(uv.x,1.-uv.y)).r*smoothstep(.10,.34,ray.y);
 float horizon=pow(1.-abs(ray.y),4.);
 float fres=pow(1.-clamp(dot(N,V),0.,1.),3.);
 vec3 env=vec3(.64,.80,.95)*(.11*horizon+.45*led+.09*fres);
 float side=smoothstep(.63,.86,x);
 float fender=length(vec2(z-1.31,worldP.y-.327));
 vec3 black=vec3(.009,.013,.019),nickel=vec3(.32,.365,.395);
 vec3 finish=coatTint*(vec3(.23,.258,.31)+vec3(.41,.38,.34)*sun+.14*max(0.,N.y));
 vec3 outC=finish+env*.52+vec3(.015,.017,.021)*(.35+max(0.,N.y));
 outC*=.68+.32*smoothstep(.15,.69,y);
 if(y<.89){
  outC=mix(outC,black,.81*(1.-edge(.272,y,aa)));
  if(x>.76&&fender<.39){
    outC=mix(outC,black,1.-edge(.349,fender,aa));
    outC+=.07*strip(fender-.366,.008,aa);
  }
  float body=side*edge(.32,y,aa)*(1.-edge(.84,y,aa));
  float rearDoor=strip(p.z+1.22-.60*(.8-y),.006,aa);
  float frontDoor=strip(p.z-.973+.19*(.82-y),.006,aa);
  float split=strip(p.z+.087,.007,aa);
  outC*=1.-.68*body*max(max(rearDoor,frontDoor),split)*min(1.,.017/aa);
  outC+=side*.038*strip(y-.724-.018*p.z,.012,aa);
  vec2 knob=vec2(min(abs(p.z+.845),abs(p.z-.115)),y-.689);
  outC=mix(outC,black,.56*side*badge(knob,vec2(.099,.026),aa));
  outC=mix(outC,nickel,.89*side*badge(knob-vec2(0.,.008),vec2(.083,.011),aa));
  if(z>1.81){
   bool nose=p.z>0.;
   float curve=pow(max(x-.46,0.),2.);
   vec2 lamp=vec2(x-.629,y-(nose?.645:.655)-.38*curve);
   float face=edge(1.904,z,aa);
   float taper=abs(lamp.x)*.12;
   float bezel=badge(lamp,vec2(.26,.088-taper),aa)*face;
   vec3 shell=nose?vec3(.047,.068,.083):vec3(.32,.013,.017);
   outC=mix(outC,black,bezel);
   outC=mix(outC,shell,badge(lamp,vec2(.25,.074-taper),aa)*face);
   float ribbon=strip(lamp.y-.031,.017,aa)*bezel;
   float corner=strip(lamp.x-.204,.018,aa)*bezel;
   outC=mix(outC,nose?vec3(.75,.824,.86):vec3(.74,.035,.027),max(ribbon,corner));
   if(nose){
    outC=mix(outC,vec3(.45,.505,.51),badge(lamp+vec2(.064,.024),vec2(.102,.017),aa)*bezel);
    float grille=badge(vec2(x,y-.471),vec2(.43-.24*(y-.471),.128),aa);
    outC=mix(outC,black+vec3(.052)*strip(fract(y*20.)-.5,.055,aa*8.),grille);
    outC=mix(outC,black,badge(vec2(x-.632,y-.389),vec2(.137,.067),aa));
   }else{
    outC=mix(outC,black,.82*strip(y-.576,.016,aa));
    outC=mix(outC,vec3(.32,.012,.01),badge(vec2(x-.72,y-.355),vec2(.086,.022),aa));
   }
   vec2 plate=vec2(x,y-(nose?.456:.468));
   outC=mix(outC,black,badge(plate,vec2(.238,.085),aa));
   outC=mix(outC,vec3(.57,.576,.538),badge(plate,vec2(.208,.057),aa));
  }
  if(p.z>1.24&&y>.768)outC*=1.-.42*strip(x-.55-.09*(p.z-1.3),.008,aa);
 }else if(y<1.395){
  float l=abs(angleV);
  float divider=strip(p.z+.083,.045,aa)*(1.-edge(.84,l,aa));
  float mullion=strip(l-.858,.033,aa);
  float sill=max(1.-edge(.921,y,aa),edge(1.344,y,aa));
  vec3 smoked=vec3(.009,.022,.033)+vec3(.037,.061,.083)*(.22+.78*smoothstep(.9,1.41,y));
  smoked+=env*.81+vec3(.09,.128,.16)*smoothstep(.025,.81,ray.y);
  smoked+=vec3(.026,.035,.049)*strip(ray.y-.43,.035,.035);
  // Low dashboard, rear demister and two tucked wiper blades under the screen.
  float film=edge(.885,l,aa);
  smoked*=1.-film*.52*(1.-smoothstep(.93,1.058,y));
  if(angleV>.88){
    float blade=strip(y-.95-.024*p.x,.007,aa)*(1.-edge(.51,x,aa));
    smoked=mix(smoked,black,.91*blade);
  }else if(angleV<-.89&&aa<.02){
    smoked+=.026*strip(fract(y*19.)-.5,.035,.15);
  }
  outC=mix(smoked,black+.11*env,max(max(divider,sill),mullion));
  outC=mix(outC,finish+env*.4,strip(l-.858,.018,aa));
  outC=mix(outC,nickel,.58*strip(y-.905,.008,aa));
  outC=mix(outC,finish,edge(1.365,y,aa));
  if(stretch>1.07&&p.z<-.4)outC=mix(outC,black,strip(angleV+.65,.014,aa));
 }else{
  float roof=badge(vec2(x,p.z+.235),vec2(.465,.494),aa);
  if(stretch<.96)outC=mix(outC,vec3(.024,.054,.075)+env*.9,roof);
  outC*=1.-.50*strip(x-.57,.009,aa);
 }
 gl_FragColor=vec4(clamp(outC,0.,.905),1.);
 #include <encodings_fragment>
}`})
const rubberProfile=[[0,.105],[.072,.105],[.16,.086],[.218,.113],[.239,.121],[.293,.114],[.322,.09],[.327,.071],[.327,-.077],[.311,-.103],[.285,-.115],[0,-.115]]
const tireMesh=new T.LatheGeometry(rubberProfile.slice().reverse().map(([x,y])=>new T.Vector2(x,y)),24)
const tireSmall=new T.LatheGeometry([[0,-.105],[.31,-.10],[.327,.073],[.284,.112],[0,.107]].map(([x,y])=>new T.Vector2(x,y)),12)
const wheelFinish=new T.ShaderMaterial({vertexShader:`
 varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(pt,1.);}`,
 fragmentShader:`
 varying vec3 pt;
 void main(){
  float d=length(pt.xz),a=atan(pt.x,pt.z);
  float aa=clamp(fwidth(d)*.65,.002,.021);
  float alloy=1.-smoothstep(.217-aa,.217+aa,d);
  float spoke=1.-smoothstep(.18,.32+aa*9.,abs(sin(5.*a+.42)));
  float lip=smoothstep(.194-aa,.194+aa,d);
  float hub=1.-smoothstep(.065-aa,.065+aa,d);
  vec3 color=vec3(.009,.012,.017)+.009*smoothstep(.21,.3,d);
  if(pt.y>0.){
   vec3 rim=vec3(.31,.35,.38)*(.72+.28*cos(2.*a-.5));
   color=mix(color,mix(vec3(.026,.034,.043),rim,max(max(spoke,lip),hub)),alloy);
   color*=.75+.25*smoothstep(-.15,.26,pt.z);
  }
  gl_FragColor=vec4(color,1.);
  #include <encodings_fragment>
 }`})
function car(x,z,r,i,distance=0){
 if(!carFinish.uniforms.overhead.value){
  carFinish.uniforms.overhead.value=overheadRows()
  carShells.forEach((g,j)=>reductions.set(g,carSmalls[j]));reductions.set(tireMesh,tireSmall)
 }
 origin(x,z,r)
 let c=[0xe6e6e3,0x989da0,0x191f27,0xd9d9d7,0x4b302d,0xf2eee6,0x202328,0xb4b6b8,0x283b52,0x16191e,0x83888d,0xe9e7e0,0x5e6152,0xe2e3df,0x24292e,0x9c9fa0,0xf4f1ec,0xa9acac,0x22272a,0xe9eae6][(i*13+Math.floor(i/7))%20],h=i%3===0?1.145:i%3===1?.927:1
 c=new T.Color(c).convertSRGBToLinear().multiplyScalar(.96+.08*(i*17%31)/30)
 place(carShells[i%3],0,0,0,1,h,1,c,0,0,0,carFinish)
 layer="contact"
 if(scene===S){
  place(flat,-.025,.023,.04,3.23,5.97,1,0xffffff,0,-H,0,underCar)
  for(let s of [-1,1])for(let k of [-1,1])place(flat,s*.89,.026,k*1.31,.77,1.09,1,0xffffff,0,-H,0,shadow)
 }
 let spin=scene===D?distance/.327:0
 for(let s of [-1,1]){
  layer='tires'
  for(let k of [-1,1])place(tireMesh,s*.885,.327,k*1.31,1,1,1,0xffffff,0,spin,-s*H,wheelFinish)
  layer='carFine'
  if(i%3===0){
   for(let j of [-1,1])B(s*.486,1.476*h,-.45+j*.688,.052,.092,.117,0x191d23)
   B(s*.486,1.511*h,-.45,.044,.035,1.483,0x50565a)
  }
  B(s*.838,.939*h,.727,.191,.044,.054,0x10161c)
  O(s*.944,.983*h,.744,.234,.126,.161,c.clone().multiplyScalar(.57),0,0,0,mat)
  O(s*.944,.98*h,.692,.193,.09,.068,0x1e2d38,0,0,0,mat)
 }
 layer="";origin()
}

const coat=loft([[0,0,0],[.02,.172,.116],[.16,.146,.101],[.35,.178,.124],[.424,.187,.11],[.47,.096,.082],[.47,0,0]],12),
limb=loft([[-.5,.72,.8],[-.41,.96,.98],[.1,1,1],[.46,.8,.78],[.5,.63,.68]],8)
const shadowCtx=canvas(128,128),grad=shadowCtx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#22293cac');grad.addColorStop(.47,'#26364a7d');grad.addColorStop(.74,'#34486638');grad.addColorStop(1,'#23335100');shadowCtx.fillStyle=grad;shadowCtx.fillRect(0,0,128,128)
const shadow=new T.MeshBasicMaterial({transparent:true,map:tex(shadowCtx),depthWrite:false}),flat=new T.PlaneGeometry()
const tireContact=canvas(128,256)
for(let i=0;i<19;i++){
 tireContact.fillStyle='#0c142421';tireContact.beginPath()
 tireContact.roundRect(28-i*1.42,47-i*2.2,72+i*2.84,162+i*4.4,10+i*.84)
 tireContact.fill()
}
const underCar=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(tireContact)})
