function installDeck25(D){
'use strict'
window.Deck25=function(C,{data,h,T,headroom,info,surf}){
 const {PI,cos,sin,hypot,atan2,min,max,abs}=Math,tau=PI*2,H=3.515, F=D.furniture,M=D.materials
 const root=new T.Group();root.name='16F · a25';C.scene.add(root)
 const brass='#B08D57',edge='#D9B372',ink='#252423',honey='#BDA584',oak='#C9A97E',sand='#F2EDE4',coffee='#694830',navy='#26324A',velvet='#1F3B3A',cognac='#8C4F30',metal='#B9C2C3',iron='#56626A',white='#F3F3F0',charcoal='#2B2D30',black='#1E1E20',walnut='#5A3E2B',blonde='#B98E60',smoke='#3B2A20'
 const stats={placed:0,doors:[],pendants:{C:0,B:0,R:0},instances:0},U={emergency25:{value:1},lounge:{value:1},period:{value:new T.Vector3(1,.7,.3)},sun:{value:0}}
 let rand=811
 function rng(){rand=(Math.imul(rand,1664525)+1013904223)>>>0;return rand/4294967296}
 function canvas(w,n){let c=document.createElement('canvas');c.width=w;c.height=n;return c}
 const cv=canvas(2048,640),g=cv.getContext('2d'),S=2048/74
 g.scale(S,S);g.translate(-3,-56)
 function rect(x,y,w,d,col){g.fillStyle=col;g.fillRect(x,y,w,d)}
 function tiles(x,y,w,d,col,u=.6,v=.6){
  rect(x,y,w,d,col)
  for(let i=0;i<w;i+=u)for(let j=0;j<d;j+=v){
   let W=min(u,w-i),V=min(v,d-j);g.globalAlpha=.05+rng()*.045
   rect(x+i,y+j,W,V,'black');rect(x+i+.014,y+j+.01,W-.022,V-.02,'white')
   g.globalAlpha=1
  }
 }
 function pool(x,y,w,d,c){
  g.save();g.translate(x,y);g.scale(w,d)
  let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
 }
 function finish(z,fn){
  let p=D.zones[z].polygon;g.save();g.beginPath();for(let v of p)g.lineTo(...v);g.closePath();g.clip();fn()
  g.lineWidth=.05;g.strokeStyle=brass;g.stroke();g.restore()
 }
 tiles(3,56,74,24,'#BDB5A9',1.2,.6)
 finish('C',()=>{
  tiles(3,57,22,8,'#E9E3D8')
  for(let i=0;i<19200;i++)rect(4+rng()*20,57.6+rng()*6.2,.018+rng()*.04,.017+rng()*.032,['#B9AE9C','#BAACA2','#E2DAD3','#FFFCF4'][i%4])
  tiles(18.4,61.7,3.5,.9,'#7A6A5A',.3,.3)
  rect(18.71,61.8,2.98,.68,'#3A3A3A')
 })
 for(let z of ['B','R'])finish(z,()=>{
  let x=z==='B'?55:29,y=z==='B'?57:65
  for(let j=0;j<88;j++)for(let i=0;i<15;i++){
   let X=x+1.66*i-(.53*j%1.66),Y=y+j*.157
   rect(X,Y,1.66,.159,z==='B'?'#261D18':'#53331E')
   rect(X+.008,Y+.007,1.648,.145,(z==='B'?['#4C3728','#53372A','#3B2A20','#483222']:['#855C40','#96694A','#845837','#744F36'])[rng()*4|0])
   g.globalAlpha=.08;rect(X,Y+rng()*.12,1.65,.02,'#FFF0BE');g.globalAlpha=1
  }
 })
 for(let z of ['K1','CK','BK','BS','SE','SW','WCE','WCW'])finish(z,()=>tiles(3,56,74,24,z[0]==='S'?'#9A9A96':z[0]==='W'?'#C9C4B8':'#939492',.5,.5))
 for(let x of [26.55,28.64,51.34,53.45])rect(x,65.6,.05,11.41,'#2B2A28')
 for(let o of F){
  let [x,y]=o.center,[w,d]=o.size
  if(['zone','sign','tablet','ledge','exitsign','guide'].includes(o.kind))continue
  if(o.kind==='table')pool(x,y,1.3,1.1,o.area==='B'?'#FFA94A50':'#FFEBC74F')
  pool(x+.05,y+.01,.17+w*.73,.17+d*.73,'#1B120CA0')
  if(['counter','shelf','bench','locker','sofa'].includes(o.kind))rect(x-w/2-.016,y-d/2-.037,w+.032,d+.073,'#36241533')
 }
 for(let x=4;x<=76;x+=2){pool(x,64.65,1.45,1.2,'#FFF6D263');if(x<22||x>57)pool(x,58.02,2,1.6,'#FFEDC543')}
 let map=new T.CanvasTexture(cv);map.flipY=false;map.anisotropy=4;U.surface={value:map}
 const vs=`varying vec3 P,N,col;varying vec2 code;
 #ifndef SLAB
 attribute vec2 attr25;
 #endif
 void main(){vec4 v=vec4(position,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
 v=instanceMatrix*v;n=mat3(instanceMatrix)*n;
 #endif
 #ifdef SLAB
 col=vec3(1.);code=vec2(10.,0.);
 #else
 col=color;code=attr25;
 #endif
 P=v.xyz;N=n;gl_Position=projectionMatrix*modelViewMatrix*v;}`
 const fs=`uniform sampler2D surface;uniform vec3 period;uniform float lounge;uniform float sun;uniform float emergency25;
 varying vec3 P,N,col;varying vec2 code;
 float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 void main(){
 vec3 p=vec3(P.x,-P.z,P.y-68.3),n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(cameraPosition-P-vec3(260.,0.,18.)),r=reflect(-v,n);
 float k=code.x,z=code.y,a=1.,gloss=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 c=col;float spec=smoothstep(.70,.99,abs(sin(4.8*r.x+3.1*r.z+.48*r.y)));
 vec2 q=(abs(n.y)>.5?p.xy:vec2(dot(p.xy,normalize(vec2(n.z,n.x)+vec2(.0001))),p.z));
 float noise=hash(floor(q*125.))-.5;
 if(k>9.5&&k<10.5){
 c=texture2D(surface,(p.xy-vec2(3.,56.))/vec2(74.,640.*74./2048.)).rgb;
 if(p.y<63.8)z=p.x<24.?1.:p.x>=56.?3.:0.;
 else if(p.x>29.3&&p.x<45.16&&p.y>=65.6)z=2.;
 }else if(abs(k-1.)<.4){
 c*=1.+.036*sin(q.y*329.+1.7*sin(q.x*7.2))+.056*noise+.027*sin(q.y*114.+2.1*sin(q.x*2.7));
 }else if(abs(k-2.)<.4||abs(k-7.)<.4){
 c=c*(.82+.38*abs(sin(5.9*r.y+r.x))+.31*spec)+gloss*.19+.036*noise;
 }else if(abs(k-3.)<.4)c=c*(1.+.126*noise)+gloss*.076;
 else if(abs(k-4.)<.4)c*=1.+.094*noise;
 else if(abs(k-6.)<.4)c+=.105*(1.-smoothstep(0.,.045,abs(sin(dot(q,vec2(6.,8.))+1.87*sin(q.x*5.)+.41*noise))))+spec*.045+gloss*.062;
 bool C=z>.5&&z<1.5,B=z>2.5&&z<3.5,R=z>1.5&&z<2.5;
 float w=C?period.x:B?period.z:R?period.y:1.;
 vec3 warm=C?vec3(1.06,.993,.91):B?mix(vec3(1.19,.927,.704),vec3(1.06,.993,.91),lounge):R?vec3(1.105,.978,.837):vec3(1.015,1.,.984);
 float windowMix=(C||B)?1.-smoothstep(57.9,61.04,p.y):R?smoothstep(74.1,77.9,p.y):.14;
 float fill=(.68+.30*w+windowMix*(.2-.12*sun))*(1.-.055*sun);
 float orient=.80+.12*n.y+.18*max(0.,dot(n,normalize(vec3(-.48,.88,.42))))+.04*n.z-.023*n.x;
 if(B)fill+=.177*lounge+.1+.085*smoothstep(59.1,60.5,p.y);
 c*=warm*fill*(k>9.5&&k<10.5?1.:orient*(.77+.23*smoothstep(0.,.33,p.z)));
 if(abs(k-5.)<.4)c=col*(.9+.18*w);
 if(abs(k-11.)<.4)c=mix(vec3(.69,.58,.42),vec3(1.,.82,.49),step(.86,w));
 if(abs(k-8.)<.4){
  c=vec3(.895,.862,.805)*(.97-.15*sun);
  if(p.y<63.8&&p.x>55.9)c=mix(vec3(.152,.113,.093),vec3(.385,.315,.264),lounge)*(.7+.3*spec);
 }
 if(abs(k-10.)<.4&&C&&p.y<63.8){
  vec2 uv=p.xy*56.; float d=distance(fract(uv),vec2(.52,.44));float k0=hash(floor(uv));
  c+=smoothstep(.06,.23,.26-d)*(k0-.51)*.278*(1.-smoothstep(.28,.92,fwidth(uv.x)));
 }
 if(abs(k-9.)<.4){a=.25+gloss*.07;c=col*(.95+.12*spec);}
 if(abs(k-5.)>.4)c*=emergency25;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),a);
 #include <encodings_fragment>
 }`
 function mat(glass=false,slab=false){
  return new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,defines:slab?{SLAB:1}:{},transparent:glass,depthWrite:!glass,vertexColors:!slab})
 }
 const solid=mat(),clear=mat(true),old=surf.material
 surf.material=mat(false,true);surf.material.addEventListener('dispose',()=>{map.dispose();old.map?.dispose();old.dispose()})
 const V=(...p)=>new T.Vector3(...p),GEOS=new Map(),palette=new Map(),ledger=new Map(),protos=new Map(),batches=[],lod=[]
 let zone='H',part='',far=false,bucket=null,X=0,Y=0,ang=0,ca=1,sa=0
 function frame(x=0,y=0,a=0){X=x;Y=y;ang=a;ca=cos(a);sa=sin(a)}
 function at(x,y,z){return [X+ca*x-sa*y,h+z,-(Y+sa*x+ca*y)]}
 function cached(k,fn){if(!GEOS.has(k))GEOS.set(k,fn());return GEOS.get(k)}
 function empty(){return {p:[],n:[],attr:[],c:[],i:[],closed:[]}}
 function store(m){
  if(bucket)return bucket
  let a=['C','R','B','K1','CK'].includes(zone)?zone:zone[0]==='S'?zone:'H'
  let k=part==='window'?(m===9?'panes':'jambs'):m===9?'glass':part==='detail'?a+'-detail':part||a
  if(!ledger.has(k))ledger.set(k,empty());return ledger.get(k)
 }
 function geometry(d){
  let b=new T.BufferGeometry()
  for(let [key,a,n]of [['position',d.p,3],['normal',d.n,3],['color',d.c,3],['attr25',d.attr,2]])b.setAttribute(key,new T.Float32BufferAttribute(a,n))
  b.closed25=d.closed;b.setIndex(d.i);b.computeBoundingSphere();return b
 }
 function rgb(c){if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)}
 const code=()=>zone==='C'?1:zone==='B'?3:zone==='R'?2:0
 const point=V(),norm=V(),Q=new T.Quaternion(),N=new T.Matrix3(),A=new T.Matrix4(),E=new T.Euler()
 function emit(geo,c,m){
  let buf=store(m),base=buf.p.length/3,pos=geo.attributes.position,n=geo.attributes.normal,col=rgb(c),tag=code()
  N.getNormalMatrix(A)
  for(let j=0;j<pos.count;j++){
   point.fromBufferAttribute(pos,j).applyMatrix4(A);norm.fromBufferAttribute(n,j).applyMatrix3(N).normalize()
   buf.p.push(point.x,point.y,point.z);buf.n.push(norm.x,norm.y,norm.z)
   buf.c.push(col.r,col.g,col.b);buf.attr.push(m,tag)
  }
  if(/^(Box|Sphere|Cylinder|Torus|Extrude|Icosahedron)Geometry$/.test(geo.type)&&!geo.parameters?.openEnded&&A.determinant()>0)buf.closed.push([buf.i.length,geo.index?.count||pos.count])
  if(geo.index)for(let j of geo.index.array)buf.i.push(base+j)
  else for(let j=0;j<pos.count;j++)buf.i.push(base+j)
 }
 function node(geo,x,y,z,w,d,H,c,m=0,a=0,tlt=0){
  A.compose(V(...at(x,y,z)),Q.setFromEuler(E.set(tlt,ang+a,0,'YXZ')),V(w,H,d));emit(geo,c,m)
 }
 const cube=cached('unit',()=>new T.BoxGeometry())
 function b(x,y,z,w,d,H,c,m=0,a=0,tlt=0){node(cube,x,y,z+H/2,w,d,H,c,m,a,tlt)}
 function cyl(x,y,z,r,H,c,m=0,n=10,rt=r){
  n=max(5,Math.ceil(n*.52));const k=rt/r
  node(cached('c'+n+'-'+k,()=>new T.CylinderGeometry(k,1,1,n)),x,y,z+H/2,r,r,H,c,m)
 }
 function rod(x,y,z,u,v,w,r,c,m=2,n=6){
  const p=V(...at(x,y,z)),q=V(...at(u,v,w)),s=q.clone().sub(p),L=s.length();if(L<1e-6)return
  A.compose(p.add(q).multiplyScalar(.5),Q.setFromUnitVectors(V(0,1,0),s.normalize()),V(r,L,r))
  emit(cached('t'+n,()=>new T.CylinderGeometry(1,1,1,n,1,true)),c,m)
 }
 function orb(x,y,z,r,s,t,c,m=0){node(cached('ball',()=>new T.SphereGeometry(1,7,5)),x,y,z,r,s,t,c,m)}
 function ring(x,y,z,r,t,c,m=2){node(cached('ring'+t/r,()=>new T.TorusGeometry(1,t/r,3,9)),x,y,z,r,r,r,c,m,0,PI/2)}
 function extrude(P,z,H,c,m){
  let path=new T.Shape(P.map(([x,y])=>new T.Vector2(x,y))),q=new T.ExtrudeGeometry(path,{depth:H,bevelEnabled:false})
  q.rotateX(-PI/2);node(q,0,0,z,1,1,1,c,m);q.dispose()
 }
 function pad(x,y,z,w,d,H,r,c,m=3,tilt=0){
  const key='pad'+[w,d,H,r]
  let geo=cached(key,()=>{
   const s=new T.Shape(),a=w/2-r,b=d/2-r,e=min(H*.21,r*.24,.012)
   s.moveTo(-a,-d/2+e);s.lineTo(a,-d/2+e);s.quadraticCurveTo(w/2-e,-d/2+e,w/2-e,-b);s.lineTo(w/2-e,b)
   s.quadraticCurveTo(w/2-e,d/2-e,a,d/2-e);s.lineTo(-a,d/2-e);s.quadraticCurveTo(-w/2+e,d/2-e,-w/2+e,b)
   s.lineTo(-w/2+e,-b);s.quadraticCurveTo(-w/2+e,-d/2+e,-a,-d/2+e)
   let g=new T.ExtrudeGeometry(s,{depth:H-e*2,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:1});g.rotateX(-PI/2);g.translate(0,e,0);return g
  });node(geo,x,y,z,1,1,1,c,m,0,tilt)
 }
 function instance(id,x,y,a,fn){
  if(!protos.has(id)){
   let meshes=[];frame()
   for(let k of [false,true]){bucket=empty();far=k;fn();meshes.push(geometry(bucket))}
   protos.set(id,{meshes,poses:[]});bucket=null;far=false
  }
  let t=new T.Matrix4().makeRotationY(a);t.setPosition(x,0,-y);protos.get(id).poses.push(t)
 }
 function plaque(label,x,y,z,w,d=.132,fg=edge,bg=ink,a=0){
  const [u,v,t]=at(x,y,z);return C.text(label,u,-t,v,w,d,ang+a,fg,bg)
 }
 function slats(x,y,z,w,H,c,sep=.057){
  let keep=part;part='detail';let n=Math.round(w/sep)
  for(let i=0;i<n;i++)b(x+w*((i+.5)/n-.5),y,z,w/n*.72,.015,H,c,1)
  part=keep
 }

// Noto Sans CJK KR Bold, outlines of the 16F names only, OFL-1.1.
 const letter25={"망":[["m",67,772],["l",67,356],["l",509,356],["l",509,772],["m",378,666],["l",378,461],["l",198,461],["l",198,666],["m",467,277],["c",275,277,153,208,153,94],["c",153,-22,275,-90,467,-90],["c",659,-90,780,-22,780,94],["c",780,208,659,277,467,277],["m",467,172],["c",585,172,648,147,648,94],["c",648,40,585,14,467,14],["c",349,14,286,40,286,94],["c",286,147,349,172,467,172],["m",636,837],["l",636,301],["l",769,301],["l",769,521],["l",892,521],["l",892,630],["l",769,630],["l",769,837]],"페":[["m",718,837],["l",718,-89],["l",844,-89],["l",844,837],["m",534,820],["l",534,500],["l",446,500],["l",446,384],["l",534,384],["l",534,-45],["l",658,-45],["l",658,820],["m",46,121],["c",160,121,347,125,491,156],["l",483,252],["l",410,244],["l",410,627],["l",469,627],["l",469,733],["l",47,733],["l",47,627],["l",104,627],["l",104,230],["l",32,230],["m",224,627],["l",291,627],["l",291,235],["l",224,233]],"전":[["m",682,837],["l",682,598],["l",537,598],["l",537,491],["l",682,491],["l",682,162],["l",816,162],["l",816,837],["m",204,219],["l",204,-73],["l",837,-73],["l",837,34],["l",337,34],["l",337,219],["m",72,775],["l",72,669],["l",255,669],["l",255,658],["c",255,540,188,420,36,369],["l",102,263],["c",210,300,284,373,324,465],["c",364,382,432,315,534,282],["l",599,385],["c",453,435,389,549,389,658],["l",389,669],["l",570,669],["l",570,775]],"바":[["m",69,765],["l",69,126],["l",519,126],["l",519,765],["l",387,765],["l",387,539],["l",201,539],["l",201,765],["m",201,436],["l",387,436],["l",387,232],["l",201,232],["m",632,837],["l",632,-89],["l",766,-89],["l",766,383],["l",900,383],["l",900,493],["l",766,493],["l",766,837]],"토":[["m",139,775],["l",139,274],["l",393,274],["l",393,120],["l",41,120],["l",41,13],["l",880,13],["l",880,120],["l",526,120],["l",526,274],["l",790,274],["l",790,379],["l",274,379],["l",274,475],["l",762,475],["l",762,578],["l",274,578],["l",274,668],["l",783,668],["l",783,775]],"랑":[["m",465,263],["c",272,263,152,198,152,87],["c",152,-24,272,-89,465,-89],["c",659,-89,778,-24,778,87],["c",778,198,659,263,465,263],["m",465,162],["c",586,162,648,138,648,87],["c",648,36,586,12,465,12],["c",345,12,283,36,283,87],["c",283,138,345,162,465,162],["m",636,838],["l",636,283],["l",769,283],["l",769,513],["l",892,513],["l",892,622],["l",769,622],["l",769,838],["m",72,783],["l",72,677],["l",364,677],["l",364,603],["l",74,603],["l",74,318],["l",152,318],["c",338,318,456,322,585,347],["l",573,453],["c",459,432,357,426,205,425],["l",205,504],["l",495,504],["l",495,783]],"레":[["m",709,838],["l",709,-88],["l",836,-88],["l",836,838],["m",64,746],["l",64,641],["l",264,641],["l",264,497],["l",66,497],["l",66,128],["l",132,128],["c",247,128,350,131,468,152],["l",457,259],["c",364,243,282,238,195,236],["l",195,392],["l",392,392],["l",392,746],["m",521,821],["l",521,523],["l",430,523],["l",430,414],["l",521,414],["l",521,-44],["l",644,-44],["l",644,821]],"스":[["m",41,133],["l",41,24],["l",880,24],["l",880,133],["m",385,784],["l",385,717],["c",385,585,270,438,61,402],["l",118,291],["c",278,323,396,414,455,530],["c",515,413,632,323,794,291],["l",851,402],["c",641,438,527,582,527,717],["l",527,784]],"카":[["m",94,749],["l",94,643],["l",388,643],["c",385,600,379,559,369,520],["l",45,501],["l",62,388],["l",329,414],["c",278,312,188,227,36,151],["l",107,49],["c",452,224,520,462,520,749],["m",632,839],["l",632,-87],["l",766,-87],["l",766,375],["l",895,375],["l",895,484],["l",766,484],["l",766,839]]}
 function nameplate25(label,x,y,z,size,mat){
  let chars=Array.from(label.replace(/ +/g,'')),dx=size*1.074
  for(let [i,ch] of chars.entries()){
   const k='25f'+ch
   let shape=cached(k,()=>{
    let p=new T.ShapePath()
    for(let [e,...q] of letter25[ch]){
     q=q.map(v=>v/1000)
     if(e==='m')p.moveTo(...q)
     else if(e==='l')p.lineTo(...q)
     else p.bezierCurveTo(...q)
    }
    return new T.ExtrudeGeometry(p.toShapes(false),{depth:.06,bevelEnabled:false,curveSegments:3})
   })
   node(shape,x+dx*(i-(chars.length-1)/2)-.456*size,y,z-.37*size,size,size,size,mat,2)
  }
 }
 function plate25(label,x,y,z,w,hh,back=false){
  const off=back?1:-1
  b(x,y,z-hh/2,w,.014,hh,'#A28355',2)
  for(let i of [-1,1])b(x+i*w*.461,y+off*.007,z-.009,.004,.003,.018,coffee)
  plaque(label,x,y+off*.01,z,w*.83,hh*.75,'#241B13',null,back?PI:0)
 }
 // In each static material keep one draw call, but submit only visible blocks of indices.
 // Door leaves are dynamic, never assign their CPU-space bounds to the static index cache.
 function buildChunks(mesh,moves){
  let geom=mesh.geometry,raw=geom.index.array.slice(),p=geom.attributes.position.array,blocks=[]
  // Cull only triangles of opaque closed solids. Keep open shells, glazing and animated parts two-sided.
  const plane=new Float32Array(raw.length/3*4),u=new T.Vector3(),v=u.clone(),w=u.clone(),s=u.clone()
  if(mesh.material===solid)for(const [start,size] of (geom.closed25||[])){
   for(let i=start;i<start+size;i+=3){
    u.fromArray(p,raw[i]*3);v.fromArray(p,raw[i+1]*3).sub(u);w.fromArray(p,raw[i+2]*3).sub(u)
    v.cross(w);const n=i/3*4;plane[n]=v.x;plane[n+1]=v.y;plane[n+2]=v.z;plane[n+3]=v.dot(u)
   }
  }
  for(let i=0;i<raw.length;i+=72){
   const a=new T.Box3(),e=min(raw.length,i+72)
   for(let j=i;j<e;j++)a.expandByPoint(point.fromArray(p,raw[j]*3))
   blocks.push([a.expandByScalar(moves?1.64:.015),raw.subarray(i,e),4*i/3])
  }
  geom.index.setUsage(T.DynamicDrawUsage)
  return (eye,cx,cy,camera,span)=>{
   if(hidden25){geom.index.array.set(raw);geom.setDrawRange(0,raw.length);geom.index.needsUpdate=true;return}
   if(eye)root.worldToLocal(s.copy(camera.position))
   else camera.getWorldDirection(s).negate()
   const sample=!eye&&span>28?(span/1050)**2*.51:0
   let n=0,ix=geom.index
   for(let [box,ids,off]of blocks)if(fr.intersectsBox(box)){
    if(eye){
     if(cx<9&&cy>65.62&&(box.min.x>12||-box.max.z<64&&-box.min.z<64))continue
     if(cx>18.43&&cx<23.97&&cy>62.66&&cy<63.81&&(box.max.x<15||box.min.x>26||-box.max.z>66))continue
     if(cx<23.94&&cy<63.8&&box.min.x>38&&box.max.x-box.min.x<12)continue
     if(cx>56&&cy<63.8&&box.max.x<42&&box.max.x-box.min.x<12)continue
    }
    for(let j=0;j<ids.length;j+=3,off+=4){
     const a=plane[off],b=plane[off+1],c=plane[off+2]
     if((a||b||c)&&a*s.x+b*s.y+c*s.z-(eye?plane[off+3]:0)<sample-1e-9)continue
     ix.array[n++]=ids[j];ix.array[n++]=ids[j+1];ix.array[n++]=ids[j+2]
    }
   }
   geom.setDrawRange(0,n);ix.needsUpdate=true;if(!n)mesh.visible=false
  }
 }


 function chair(o){
  let [x,y]=o.center,[w,d,H]=o.size,k=o.kind,i=o.index,bar=zone==='B',rest=zone==='R',high=k==='stool',sw=k==='staffchair',up=high&&o.label.indexOf('창가')<0&&y>59.7&&x>=65.9
  let wood=bar?smoke:rest?walnut:blonde,col=bar?(x<61?velvet:cognac):rest?navy:sw?'#778B8A':'#D8CBB6'
  const seat=high?.75:bar?.435:.45
  instance('chair/'+[high,up,wood,col,w],x,y,o.heading+PI/2,()=>{
   if(high){
    if(far){cyl(0,0,.03,.075,.65,brass,2,6);cyl(0,0,.68,.197,.075,up?cognac:wood,1,8);return}
    if(up){
     cyl(0,0,.011,.18,.041,brass,2,16,.123);cyl(0,0,.051,.032,.626,brass)
     for(let s of [-1,1])rod(s*.127,.116,.68,s*.135,.156,.924,.013,brass)
     pad(0,.148,.81,.322,.065,.153,.029,cognac,3,-.1)
    }else for(let a of [-1,1])for(let b of [-1,1])rod(a*.135,b*.135,.017,a*.085,b*.085,.704,.016,wood,1)
    ring(0,0,.262,.157,.012,brass);cyl(0,0,.67,.183,.032,brass,2,14);cyl(0,0,.702,.195,.05,up?cognac:wood,up?3:1,16,.179)
    return
   }
   const radius=min(w,d)*.5-.012
   if(far){
    b(0,0,.02,radius*1.12,.246,seat-.069,wood,1);b(0,0,seat-.069,w-.025,d-.027,.069,col,3)
    b(0,radius-.032,seat,w-.034,.059,H-seat,col,3)
    if(rest)for(let s of [-1,1])b(s*(radius-.018),0,.64,.024,.325,.028,edge,2)
    return
   }
   for(let a of [-1,1])for(let b of [-1,1]){
    rod(radius*.8*a,radius*.8*b,.016,radius*.68*a,radius*.68*b,seat-.04,.018,wood,1)
    rod(radius*.8*a,radius*.8*b,.016,radius*.785*a,radius*.785*b,.073,.019,brass)
   }
   pad(0,-.006,seat-.097,2*radius,2*radius-.018,.097,.088,col)
   if(rest||bar){
    const rad=radius-.028
    for(let j=-5;j<5;j++){
     const a=(j+.5)*.237
     b(rad*sin(a),rad*cos(a),seat-.036,rad*.267,.059,H-seat+.036,col,3,a,-.075)
     rod(rad*sin(j*.237),rad*cos(j*.237),H,rad*sin((j+1)*.237),rad*cos((j+1)*.237),H,.008,rest?'#40516B':'#815B41',3)
    }
    if(rest)for(let s of [-1,1]){
      let u=s*(radius-.019);rod(u,-.126,seat-.032,u,-.126,.65,.014,brass)
      rod(u,-.126,.65,u,.118,.65,.017,edge)
      b(u,-.012,.656,.034,.212,.018,walnut,1)
    }
   }else{
    for(let s of [-1,1])rod(.153*s,.134,.37,.176*s,.178,.784,.016,wood,1)
    pad(0,.172,.642,w-.051,.053,.17,.024,sw?col:oak,sw?3:1,-.128)
   }
  })
 }
 function table(o){
  let [x,y]=o.center,[w,d,z]=o.size,B=zone==='B',R=zone==='R',c=B?black:R?'#875B3B':o.r?sand:zone==='C'?blonde:'#DED6C5'
  instance('table/'+[zone,w,d,z],x,y,0,()=>{
   if(o.r){
    cyl(0,0,.012,.197,.035,brass,2,far?7:18,.152);cyl(0,0,.047,.048,z-.087,brass,2,8,.034)
    cyl(0,0,z-.054,o.r-.006,.017,edge,2,far?8:24);cyl(0,0,z-.037,o.r,.037,c,B?6:4,far?10:32)
   }else{
    if(far)b(0,0,z-.052,w,d,.052,c,1)
    else{pad(0,0,z-.044,w,d,.044,.047,c,1);b(0,0,z-.06,w-.06,d-.06,.018,brass,2)}
    for(let s of w<.8?[0]:[-1,1]){
     const u=s*(w>2?w*.46:w*.256)
     b(u,0,.015,.289,.337,.024,ink);b(u,0,.039,.068,.069,z-.093,ink,7)
     if(!far)b(u,0,.039,.074,.074,.05,brass,2)
    }
   }
  })
  if(R)for(let slot of o.put||[]){
   let [a,b0,t]=slot.at
   instance('place',a,b0,b0<y?0:PI,()=>{
    b(0,0,t+.002,.364,.273,.005,'#BAA285',3)
    if(far)return
    cyl(0,0,t+.007,.084,.014,white,0,12,.112);cyl(0,0,t+.021,.11,.004,edge,2,12)
    cyl(0,0,t+.025,.104,.004,sand,0,12)
    b(0,0,t+.029,.073,.164,.009,navy,3,.074);b(0,0,t+.038,.077,.023,.005,brass,2,.074)
    for(let s of [-1,1])b(s*.139,0,t+.009,.012,.17,.006,metal,7)
    b(.139,.049,t+.015,.019,.087,.003,white,7)
    for(let p of [-1,0,1])b(-.139+p*.006,.079,t+.015,.003,.031,.002,white,7)
    cyl(.146,.107,t+.008,.028,.005,iron,7,6);cyl(.146,.107,t+.013,.004,.063,edge,2,5)
    cyl(.146,.107,t+.076,.025,.064,'#C1D2CD',7,7,.038)
   })
  }
  if(R){
   instance('supper/'+(i25(o)),x,y,0,()=>{
    if(far)return
    if(i25(o)===0){cyl(0,0,z,.041,.179,'#38605D',7,8);cyl(0,0,z+.179,.041,.052,'#38605D',7,8,.018);cyl(0,0,z+.231,.017,.067,'#38605D',7,7);cyl(0,0,z+.281,.019,.018,brass,2,8)}
    else if(i25(o)===1){cyl(0,0,z,.051,.017,brass,2,8);cyl(0,0,z+.017,.011,.142,brass,2,6);cyl(0,0,z+.159,.068,.078,'#F1DBAF',11,10,.043)}
    else{cyl(0,0,z,.047,.102,'#CAD0B7',4,8,.032);for(let m of [-1,0,1])rod(0,0,z+.08,m*.046,.01,z+.20+m*.024,.009,velvet)}
   })
  }
  function i25(v){return v.index%3}
  if(B&&o.r){
   frame(x,y);b(.113,.046,z,.098,.08,.014,brass,2);b(.113,.048,z+.014,.017,.022,.077,iron,7)
   b(.113,.039,z+.066,.158,.018,.113,ink,0,0,.237);b(.113,.029,z+.075,.143,.005,.092,'#805237',5,0,.237)
   b(.113,.025,z+.117,.083,.003,.011,'#FAD5A6',5,0,.237)
   
   frame(x,y);cyl(-.139,.018,z,.047,.021,brass);cyl(-.139,.018,z+.021,.009,.18,brass)
   cyl(-.139,.018,z+.193,.057,.074,'#FFD68B',11,10,.047)
  }
 }
 function sofa(o){
  const [x,y]=o.center,w=max(...o.size.slice(0,2)),d=min(...o.size.slice(0,2)),c=zone==='C'?'#D8CAB4':zone[0]==='S'?'#849993':'#8A5A3B'
  frame(x,y,o.heading+PI/2)
  b(0,0,.03,w-.15,d-.12,.245,zone==='C'?oak:walnut,1)
  b(0,0,.257,w-.053,d-.052,.064,brass,2)
  for(let i=0;i<o.seat;i++){
   const u=((i+.5)/o.seat-.5)*w
   pad(u,-.033,.313,w/o.seat-.012,d-.071,.144,.055,c)
   pad(u,d/2-.068,.416,w/o.seat-.01,.104,.38,.039,c,3,-.077)
  }
 }


 const doors25=[],drive25=new Map()
 // Each leaf owns a vertex span in a shared mesh. Recompute in the closed
 // coordinate frame on every command so repeated cycles have no angular drift.
 function setDoor(id,value){
  const bank=drive25.get(id)
  if(!bank||!Number.isFinite(value))return false
  const t=min(1,max(0,value))
  for(const leaf of bank){
   if(t===leaf.open)continue
   const {pivot,slide,span,pos,angle,x,y,sign,parts,label}=leaf
   const rot=angle+sign*t*PI/2,dist=pos-pivot,shift=slide*t*span+pivot
   let px=x+cos(angle)*shift+cos(rot)*dist,py=y+sin(angle)*shift+sin(rot)*dist
   A.makeRotationY(rot);A.setPosition(px,0,-py)
   for(const {mesh,base,src}of parts){
    let g=mesh.geometry,attr=g.attributes
    for(let k=0;k<src.p.length;k+=3){
     point.fromArray(src.p,k).applyMatrix4(A);norm.fromArray(src.n,k).transformDirection(A)
     attr.position.setXYZ(base+k/3,point.x,point.y,point.z)
     attr.normal.setXYZ(base+k/3,norm.x,norm.y,norm.z)
    }
    attr.position.needsUpdate=true;attr.normal.needsUpdate=true
   }
   if(label){label.position.set(px+.041*sin(rot),h+.73,-py+.041*cos(rot));label.rotation.y=rot}
   leaf.open=t;leaf.data.open=t;leaf.data.center=[px,py];leaf.data.angle=rot
  }
  return true
 }
 function sector(x,y){return y>=65.59?x>=29.29&&x<45.16?'R':x>=45.16&&x<=50.71?'K1':x>=71?'SE':x<=9?'SW':'H':y<63.81&&x>=55.9?y>=61.65&&x>67.92?'BK':'B':y<=63.81&&x<=24.01?y>62.6&&x>18.39?'CK':'C':'H'}
 function wall(o){
  let [x,y]=o.a,[u,v]=o.b,L=hypot(u-x,v-y),cx=(x+u)*.5,cy=(y+v)*.5,angle=abs(x-u)<.001?PI/2:0,{kind:k,id}=o
  const B=cx>55.9&&cy<63.81,R=cx>=29.25&&cx<=45.16&&cy>=65.6,west=cy<=63.81&&cx<24.02
  zone=sector(cx,cy)
  if(id==='W-40'||k==='glass_ext')return
  if(id==='W2'||id==='E2'){stats.doors.push(id);return}
  const inside=cy===61.65||cy===62.6&&cx>18.4&&cx<24&&angle===0
  const off=inside?.046:cy===61.6&&angle===0?.044:0
  frame(cx,cy+off,angle)
  const Z=min(3.49,(headroom(cx,cy)||H)-.026)
  if(k==='glass_int'){
    b(0,0,.016,L,.015,Z-.021,M.glass,9)
    for(let z of [.015,2.375,Z-.068])b(0,0,z,L,.047,.039,brass,2)
    let n=Math.ceil(L/1.51)
    for(let j=0;j<=n;j++)b((j/n-.5)*L,0,.013,.022,.04,Z-.024,brass,2)
  }else if(k==='wall'){
   let color=B?velvet:west?sand:R?'#C7B69F':zone==='K1'?charcoal:'#EDE8DF'
   const barWall=cy>=61.64&&cy<=61.66&&cx>67.9
   if(barWall)color=velvet
   b(0,0,.01,L,.084,Z-.01,color,4)
   b(0,0,.012,L,.088,.05,brass,2)
   b(0,0,Z-.068,L,.086,.04,brass,2)
   if((west||B||R)&&L>.14){
    b(0,0,.062,L,.089,.824,B?smoke:west?oak:walnut,1)
    b(0,0,.879,L,.092,.018,brass,2)
    if(B&&cy>61.5&&cy<61.7&&L>1.63&&cx<67.91){
      // Slim bronze outlines set directly into the wall behind the end of the service bar.
      for(let j of [-1,1]){
       b(.827*j,-.042,1.246,.009,.006,1.337,brass,2)
       b(0,-.042,1.91+.665*j,1.657,.006,.01,brass,2)
       b(.708*j,-.046,1.809,.062,.007,.31,'#FFDD96',5)
      }
      for(let j=0;j<8;j++)for(let i=0;i<13;i++){
       let x=i*.081-.527,z=1.543+.067*j
       rod(x,-.046,z+.11*sin(i*.48+j*.25),x+.082,-.046,z+.11*sin((i+1)*.48+j*.25),.0045,edge,2,4)
      }
     }
     if(west)slats(0,-.046,.062,L,.811,'#D4B289',.059)
   }
   if(id==='J-05'||id==='J-06'){
    let side=id==='J-05'?1:-1
    b(0,side*.046,.065,L,.018,Z-.121,'#C6BDAF',4)
    for(let i=.18;i<L;i+=1.2)b(i-L/2,side*.056,.065,.007,.008,Z-.15,'#827560',2)
    if(side===1)for(let j=-5;j<=5;j++){
      b(j,-.048,1.069,.947,.019,2.18,'#AB8765',3);b(j+.498,-.054,.89,.022,.028,Z-1.04,brass,2)
    }else b(0,.049,.08,L,.028,Z-.126,charcoal,4)
   }
   if(id==='W-52'||id==='W-54'){
    for(let j=-L/2+.095;j<L*.5;j+=.095)b(j,-.044,.927,.004,.006,Z-.96,'#BEAD99')
    for(let z=1;z<Z;z+=.204)b(0,-.044,z,L,.006,.004,'#BEAD99')
   }
  }else if(k==='pass'&&id==='W-31'){
    b(0,.006,.01,L,.074,.83,smoke,1);b(0,.04,.84,L,.164,.058,black,6)
    b(0,0,2.28,L,.081,Z-2.28,velvet);b(0,0,2.252,L,.087,.028,brass,2)
    b(0,0,2.231,L-.05,.065,.018,'#FFD59B',5)
  }else if(k==='door'){
   const emergency=id.endsWith('-EXIT'),pair=L>1.4,clearDoor=pair||emergency,lo=id==='D4'||id==='C-STAFF',slide=!!o.slide,height=lo?1.05:pair?2.38:2.25
   const panel=clearDoor?M.glass:B?velvet:west?oak:id==='K1-OUT'?iron:'#DDDAD1'
   stats.doors.push(id)
   if(!lo){
    b(0,0,height+.055,L,.049,Z-height-.055,clearDoor?M.glass:B?velvet:west?sand:zone==='K1'?charcoal:'#E9E4DB',clearDoor?9:4)
    b(0,0,height,L+.042,.081,.055,brass,2)
   }
   for(let s of [-1,1])b(s*(L/2+.013),0,.01,.026,.081,height-.01,brass,2)
   b(0,0,.012,L,.038,.006,brass,2)
   if(emergency)b(0,0,height+.04,L,.091,.064,bronze(),2)
   if(slide)b(0,0,height-.019,L,.046,.018,iron)
   if(id==='C-IN')nameplate25('전망 카페',0,-.048,2.995,.18,'#AC8658')

   // Leaf motion is confined to its own opening or to a wall pocket. No overlay on door coordinates.
   const label=({'D1':'주방 · 후문','D2':'주방','D3':'창고','D4':'직원 전용','SW-IN':'직원 휴게','SE-IN':'직원 휴게','CK-IN':'준비실','CK-OUT':'준비실','C-STAFF':'직원 전용','K1-IN':'주방 1','K1-OUT':'주방 1 · 후문','SW-STORE':'식재료 창고','SE-STORE':'식재료 창고'})[id]||'가족 화장실'
   const signBack=id==='D1'||id==='CK-OUT'||id.startsWith('WC')||id==='SE-STORE'
   if(!clearDoor&&!lo){
    const sgn=['D2','SW-STORE','CK-OUT','K1-OUT'].includes(id)?-1:1
    plate25(label,sgn*(L*.5+.203),signBack?.065:-.065,1.517,.30,.10,signBack)
   }
   if(slide){
    for(let s of [-1,1])b(s*(L/2+.008),0,.022,.039,.112,Z-.024,'#584936',2)
    b(0,0,Z-.058,L-.024,.089,.038,'#735D43',2)
    b(0,0,Z-.018,L-.022,.041,.011,'#2B2722')
    b(0,0,.018,L,.078,.008,edge,2)
   }
   const n=pair?2:1
   for(let j=0;j<n;j++){
    let W=L/n,side=j===0?-1:1
    const pos=n===2?side*W/2:0,dir=slide?(o.slide==='both'?side:(o.slide==='+'?1:-1)*((x>u||y>v)?-1:1)):0
    // Compose each leaf once. Its absolute transform is available to the later door controller.
    const parts=[],matte=empty(),glazed=empty()
    frame()
    bucket=clearDoor?glazed:matte
    b(0,0,.025,W-.01,clearDoor?.013:.042,height-.04,panel,clearDoor?9:lo?1:4)
    bucket=matte
    if(clearDoor){
     if(emergency){b(-W/2+.011,0,.024,.019,.03,height-.04,metal,7);b(0,0,1.24,.86,.021,.019,'#33956E',5)}
     b(-side*W*.491,0,.035,.016,.029,height-.04,brass,2)
     b(0,0,.023,W-.012,.041,.056,brass,2);b(0,0,1.32,W-.011,.017,.031,'#ECE7D8')
     if(!slide)for(let s of [-1,1])rod(-side*(W/2-.108),s*.05,.893,-side*(W/2-.108),s*.05,1.44,.013,brass)
    }else{
     b(0,0,.025,W-.022,.049,.093,lo?brass:metal,lo?2:7)
     if(lo){b(0,0,height-.049,W,.047,.042,west?oak:smoke,1);b(0,.021,.085,W-.047,.017,.023,bronze(),2)}
     else if(!slide&&id!=='K1-OUT'){b(0,0,1.328,.248,.044,.566,brass,2);b(0,0,1.349,.21,.046,.52,'#869897',7)}
     if(slide)b(-dir*(W/2-.074),0,.928,.051,.047,.24,bronze(),2)
     else b(W/2-.124,0,.933,.177,.078,.031,edge,2)
    }
    if(id==='K1-OUT'){
     bucket=glazed
     for(let k=-3;k<=3;k++)b(k*.113,.063,.15,.111,.008,height-.17,M.glass,9)
    }
    bucket=null;frame(cx,cy+off,angle)
    // The static state is merged into two buffers. Normalised opening profiles are retained in the schedule.
    for(let [src,material] of [[matte,0],[glazed,9]])if(src.p.length){
     A.makeRotationY(ang);A.setPosition(X+ca*pos,0,-Y-sa*pos)
     let buf=store(material),base=buf.p.length/3
     for(let k=0;k<src.p.length;k+=3){
      point.fromArray(src.p,k).applyMatrix4(A);norm.fromArray(src.n,k).transformDirection(A)
      buf.p.push(point.x,point.y,point.z);buf.n.push(norm.x,norm.y,norm.z)
     }
     buf.c.push(...src.c);buf.attr.push(...src.attr);for(let v of src.i)buf.i.push(base+v)
     parts.push({buf,base,src})
    }
    const pivot=pair?side*W:-W/2,sign=slide?0:Math.sign((o.sv[1]*ca-o.sv[0]*sa)*(pos-pivot))
    const tag=lo?plaque(label,0,-.038,.73,.22,.063,coffee,null):null
    if(tag)tag.userData.live11=true
    const data={id,index:j,slide:dir,span:W,pivot,into:o.sv||null,open:0,center:[cx+ca*pos,cy+off+sa*pos],angle}
    doors25.push(data)
    if(!drive25.has(id))drive25.set(id,[])
    drive25.get(id).push({data,parts,open:0,pivot,span:W,pos,sign,angle,x:cx,y:cy+off,slide:dir,label:tag})
   }
  }
  if(k!=='door'&&k!=='pass')C.obstacle(cx,cy,abs(x-u)+.052,abs(v-y)+.052)
 }
 function bronze(){return '#8D6E46'}
 function perimeter(){
  let P=data.plate[0];part='window'
  for(let j=0;j<P.length;j++){
   let [x,y]=P[j],[u,v]=P[(j+1)%P.length],L=hypot(x-u,y-v);if(L<.04)continue
   zone=sector((x+u)/2,(y+v)/2);frame(x,y,atan2(v-y,u-x))
   const height=k=>min(3.48,(headroom(x+(u-x)*k,y+(v-y)*k)||H)-.033),n=Math.ceil(L/1.5)
   for(let i=0;i<n;i++){
    const a=L*i/n,q=height(i/n),s=height((i+1)/n)
    b(a,-.02,.009,.031,.042,q-.009,'#554B40',2);b(a,-.042,.072,.013,.004,q-.126,brass,2)
    b(a+L/n/2,-.015,.053,L/n-.02,.01,min(q,s)-.06,'#ABC7D1',9)
    rod(a-.012,-.022,q-.046,a+L/n+.012,-.022,s-.046,.051,zone==='B'?smoke:bronze(),2,6)
    if(min(q,s)>2.55)b(a+L/n/2,-.016,2.408,L/n,.038,.021,bronze(),2)
   }
   b(L/2,-.021,.01,L,.048,.049,brass,2)
  }
  part='';frame()
  for(let j=0;j<P.length;j++){let [x,y]=P[j],[u,v]=P[(j+1)%P.length];frame((x+u)/2,(y+v)/2,atan2(v-y,u-x));zone=sector(X,Y);b(0,-.015,.014,hypot(x-u,y-v),.037,.052,brass,2)}
  frame()
 }
 function pendant(x,y,k){
  let top=min(3.46,(headroom(x,y)||H)-.044),z=k==='B'?2.206:k==='C'?2.174:2.125
  if(top-z<.3)return
  frame(x,y);zone=k;stats.pendants[k]++
  cyl(0,0,top-.058,.063,.058,brass,2,8)
  cyl(0,0,z+.155,.006,top-z-.186,ink,0,5)
  if(k==='C'){cyl(0,0,z+.193,.044,.071,brass);orb(0,0,z+.1,.119,.119,.12,'#FFF0C5',5)}
  else{
   cyl(0,0,z+.19,.036,.087,brass,2,8);cyl(0,0,z+.095,.087,.11,brass,2,12,.041)
   cyl(0,0,z+.021,.167,.078,brass,2,14,.087);cyl(0,0,z+.012,.17,.01,edge,2,14)
   cyl(0,0,z,.151,.012,'#FFE3A2',5,14)
  }
 }
 function lighting(){
  part='pendant'
  for(let [j,o] of F.filter(o=>o.area==='R'&&o.kind==='table').entries())if(j%2===0)pendant(...o.center,'R')
  for(let x of [5.2,7.15,9,11.1,13.5,15.27,17.04,18.84])pendant(x,59.75,'C')
  for(let x of [18.97,20.13,21.37])pendant(x,61.36,'C')
  for(let i=0;i<6;i++)pendant(66.71+i*1.43,60.37,'B')
  frame();zone='H';part='ceiling'
  const {positions:P,index:I}=data.roof20,buf=store(8)
  for(let j=0;j<I.length;j+=3)for(let a=0;a<3;a++){
   let i=3*I[j+a];buf.i.push(buf.p.length/3);buf.p.push(P[i],h+min(3.48,P[i+2]-.028),-P[i+1])
   buf.n.push(0,-1,0);buf.attr.push(8,0);buf.c.push(.91,.86,.81)
  }
  zone='R'
  for(let x=29.52;x<45.16;x+=.363)b(x,71.34,3.413,.194,11.447,.07,walnut,1)
  for(let x of [29.52,45.02])b(x,71.35,3.402,.033,11.427,.012,'#FFE2A4',5)
  for(let [x,y,L,wood]of [[12.26,58.83,15.6,oak],[12.26,60.26,15.6,oak],[67.9,58.86,15.3,smoke],[67.9,61.11,15.3,smoke],[40,64.67,62,white],[19.9,62.15,2.7,white],[70,62.81,3.43,white],[70.09,61.14,8.08,white]]){
   b(x,y,3.406,L,.126,.072,wood,1);b(x,y,3.395,L-.09,.038,.012,'#FFEDC6',5)
  }
  for(let x of [27.68,52.32,72.8,7.2])for(let y of [66.31,68.75,70.8,73.2,75.3])if(headroom(x,y)>3.4){b(x,y,3.43,.52,.64,.05,metal,7);b(x,y,3.425,.47,.59,.012,'#FFEDCF',5)}
  part=''
 }


 function pos(x,y,z,s=1,a=0){
  b(x,y,z,.204*s,.15*s,.021,ink,0,a);b(x,y,z,.052*s,.055*s,.177*s,metal,7,a)
  b(x,y,z+.133*s,.297*s,.034,.203*s,ink,0,a,.217)
  b(x+.021*sin(a),y-.021*cos(a),z+.144*s,.261*s,.005,.175*s,'#406060',5,a,.217)
  b(x+.025*sin(a),y-.025*cos(a),z+.192*s,.215*s,.006,.014,'#F0DFA9',5,a,.217)
 }
 function barTop(w,d,z,c=smoke,surface=black){
  if(zone!=='C')b(0,.016,.017,w-.058,d-.084,.115,brass,2)
  b(0,.025,.128,w-.012,d-.069,z-.182,c,1)
  slats(0,-d/2+.059,.15,w-.025,z-.239,c,.045)
  b(0,-d/2+.053,.125,w-.037,.019,.019,'#FFD68D',5)
  b(0,0,z-.066,w-.008,d-.009,.026,brass,2);b(0,0,z-.041,w,d,.041,surface,surface===black?6:4)
 }
 function drawers(x,y,z,w,d,H,n,c=metal,m=7){
  b(x,y,z,w-.01,d-.042,H,iron,7)
  for(let j=0;j<n;j++){
   let u=x+((j+.5)/n-.5)*w
   b(u,y-d/2+.025,z+.011,w/n-.012,.031,H-.022,c,m)
   b(u,y-d/2+.01,z+H-.062,w/n*.54,.019,.018,m===7?ink:edge,m===7?7:2)
  }
 }
 function sink(x,y,z,w,d){
  b(x,y,z,w,d,.015,metal,7);b(x,y,z+.015,w-.041,d-.044,.004,'#38464A',7)
  b(x,y,z+.019,w-.113,d-.087,.003,'#75878B',7);cyl(x,y,z+.022,.029,.004,ink,0,8)
  let v=y+d/2-.035
  rod(x,v,z,x,v,z+.233,.014,metal,7);rod(x,v,z+.233,x,v-.04,z+.29,.014,metal,7)
  rod(x,v-.04,z+.29,x,v-.137,z+.29,.014,metal,7);rod(x,v-.137,z+.29,x,v-.164,z+.224,.014,metal,7)
 }
 function backbar(){
  b(0,.125,.02,1.378,.063,2.63,velvet);b(0,.088,.874,1.347,.017,1.59,'#C48145',5)
  drawers(0,.014,.047,1.341,.32,.816,2,smoke,1)
  for(let u of [-1,1])b(.681*u,0,.036,.026,.329,2.58,brass,2)
  for(let j=0;j<4;j++){
   b(0,.001,.88+j*.514,1.362,.33,.036,smoke,1);b(0,-.158,.881+j*.514,1.373,.019,.025,edge,2)
   b(0,-.08,.86+j*.514,1.316,.024,.018,'#FFD087',5)
  }
  part='detail'
  for(let i=0;i<11;i++)for(let j=0;j<3;j++){
   const x=(i-5)*.117,z=.916+j*.514,c=['#657958','#9D733D','#BC873F','#5B3821','#3F654A'][i*3%5],t=.15+((i*3+j*5)%7)*.014
   cyl(x,-.059,z,.042,t,c,0,7);cyl(x,-.059,z+t,.042,.041,c,0,7,.016)
   cyl(x,-.059,z+t+.041,.016,.082,c,0,7);cyl(x,-.059,z+t+.112,.017,.021,edge,2,7)
   cyl(x,-.059,z+.036,.043,.072,(i+j)%3?white:ink,0,7)
  }part=''
 }
 function counter(o){
  let i=o.index,[x,y]=o.center,[w,d,z]=o.size
  if(i===44){
   // Continuous L-edge. The bin is concealed in the corner and does not extend to the service aisle.
   frame(x,y+.186,PI);drawers(0,0,.05,w-.029,.125,.746,15,smoke,1)
   frame(x,y)
   b(0,.028,.806,w-.015,.061,.191,smoke,1);b(0,.144,.79,w-.015,.206,.023,metal,7)
   b(0,.178,.022,w-.021,.119,.083,brass,2)
   b(0,.107,.178,w-.022,.012,.691,'#412818',1);slats(0,.099,.135,w-.045,.736,'#63412A',.046)
   b(0,-.063,.925,w-.022,.159,.025,'#F6AD5E',5)
   b(0,-.078,1.004,w-.021,d-.164,.025,brass,2)
   b(0,-.078,1.029,w,d-.156,.041,black,6)
   frame(x,y-.139)
   for(let j=0;j<4;j++){
    let u=1.3+j*.112
    cyl(u,0,1.07,.023,.354,brass,2,8);rod(u,0,1.382,u,.118,1.382,.019,metal,7)
    rod(u,.056,1.382,u,.056,1.521,.019,smoke,1)
   }
   for(let j of [-2.31,-.116,3.31]){
     b(j,.296,.814,.443,.171,.012,'#3E4749',7)
     b(j,.296,.826,.381,.133,.007,'#20272A')
     rod(j-.181,.34,.829,j-.181,.34,.965,.012,metal,7)
     rod(j-.181,.34,.965,j-.045,.288,.965,.012,metal,7)
    }
   for(let j=0;j<6;j++)cyl(-3.88+1.34*j,-.014,1.07,.05,.012,'#BC925E',1,12)
  }else if(i===43||i===42){
   frame(x,y,-PI/2);barTop(d,w,1.07)
   if(i===43)plate25('픽업',0,-w/2+.024,.777,.221,.079)
   else b(0,w/2-.012,.57,.342,.02,.182,ink)
  }else if(zone==='C'){
   if(i===82){frame(20.15,61.45);b(0,.006,.017,3.495,.443,.115,'#927345',2);pastryCase();return}
   barTop(w,d,1.05,oak,'#F5EEE4')
   if(i===84){pos(0,-.029,1.05,1,PI);plate25('주문',0,-.208,.745,.219,.073)}
   if(i===85)coffeeKit()
  }else{
   let s=zone==='R'
   frame(x,y,s?PI/2:0);barTop(s?d:w,s?w:d,1.1,s?walnut:smoke,s?sand:black)
   pos(0,.054,1.1,.94,PI);plaque(s?'안내 · 계산':'안내',0,-(s?w:d)/2+.029,.777,.408,.144)
  }
 }
 function equip(o){
  const [x,y]=o.center,[w,d,H]=o.size,i=o.index,k=o.kind,label=o.label
  const rot=zone==='K1'?-PI/2:zone==='SE'&&x<71.6?PI/2:zone==='SW'&&x>8.35?-PI/2:zone[0]==='S'&&k==='shelf'?0:zone[0]==='S'?PI:i===79?-PI/2:0
  const W=abs(sin(rot))>.5?d:w,Dp=W===d?w:d
  frame(x,y,rot)
  if([89,90,92,167].includes(i)){cafeFit(o);return}
  if(i===47){backbar();return}
  if(i===83){
   for(let u of [-1,1])b(u*.33,0,.016,.037,d-.018,1.03,oak,1)
   b(0,.18,.012,w-.023,.021,1.02,coffee,1)
   for(let z of [.75,1.05]){b(0,0,z-.042,w,d,.042,honey,1);b(0,-d/2+.005,z-.044,w,.014,.012,brass)}
   b(0,0,.043,w-.067,d-.033,.612,oak,1);plate25('잔 반납',0,-.204,.557,.258,.069)
   return
  }
  if(k==='locker'){
   b(0,0,.028,W,Dp-.025,1.787,iron)
   for(let j=0;j<16;j++)for(let l=0;l<2;l++){
    let u=(j-7.5)*W/16,z=.047+l*.879
    b(u,-Dp/2+.017,z,W/16-.007,.022,.871,j%4===1?'#BFC8C7':'#E4E6E1',4)
    b(u-.068,-Dp/2+.005,z+.397,.027,.015,.081,ink)
    b(u,-Dp/2+.005,z+.759,.093,.015,.013,iron)
   }
  }else if(k==='shelf'||/선반/.test(label)){
   for(let j=0;j<5;j++)b(0,0,.15+j*.43,W,Dp,.037,i===91?oak:metal,i===91?1:7)
   for(let u of [-1,1])for(let v of [-1,1])b(u*(W/2-.021),v*(Dp/2-.024),.015,.028,.031,1.921,iron)
  }else if(/냉장|냉동/.test(label)){
   let tall=/케그/.test(label)?.88:1.917
   b(0,0,.024,W-.016,Dp-.053,tall,metal,7)
   for(let j of [-1,1]){
    b(j*W*.248,-Dp/2+.022,.132,W/2-.014,.034,tall-.293,'#CCD1CD',7)
    b(j*.06,-Dp/2+.006,.35*tall,.018,.018,.26*tall,ink)
   }
   b(0,-Dp/2+.016,tall-.135,W-.029,.033,.13,iron,7);b(W*.314,-Dp/2,tall-.086,.079,.006,.035,'#BDDFB3',5)
  }else if(/정수/.test(label)){
   let z=/필터/.test(label)?1.279:.014
   b(0,0,z,W-.024,Dp-.035,z>1?.56:1.167,white,4)
   b(0,-Dp/2+.013,z+(z>1?.12:.64),W*.75,.024,.306,iron,7)
   for(let s of [-1,1])cyl(s*.065,-Dp/2+.012,z+(z>1?.312:.835),.021,.088,s>0?'#A76A4A':'#5D83AD',0,7)
  }else if(k==='pass'){
   drawers(0,.014,.071,W,Dp-.04,.806,Math.ceil(W/.721),walnut,1)
   if(zone==='K1')for(let j=0;j<Math.floor(W/.38);j++){
    const x=-W/2+.218+j*.38
    for(let v=0;v<3+j%3;v++)cyl(x,0,.904+v*.018,.095,.018,porcelain,0,8,.125)
   }
   b(0,0,.866,W,Dp,.038,sand,4);b(0,0,2.237,W,Dp,.036,brass,2)
   b(0,0,2.216,W-.055,.085,.024,'#FFEAC5',5)
   b(0,.021,2.28,W,Dp-.061,1.198,charcoal)
   for(let u of [-1,1])b(u*(W/2-.019),.09,.911,.031,.029,1.32,brass,2)
  }else if(/오븐|전자/.test(label)){
   let oven=/오븐/.test(label);drawers(0,0,.056,W,Dp,.757,2)
   b(0,0,.817,W,Dp,oven?1.025:.388,metal,7)
   for(let j=0;j<(oven?2:1);j++){
    b(0,-Dp/2,.862+j*.478,W*.86,.022,oven?.327:.25,ink)
    b(0,-Dp/2-.004,1.061+j*.478,W*.68,.028,.028,brass)
   }
  }else{
   drawers(0,0,.056,W,Dp,.803,Math.ceil(W/.659));b(0,0,.861,W,Dp,.04,metal,7)
   if(/가운데 조리대/.test(label)){
    for(let i=0;i<3;i++){
     let u=-1.995+i*1.23
     b(u,0,.91,1.166,1.133,.05,ink)
     for(let p of [-1,1])for(let q of [-1,1])ring(u+.262*p,.281*q,.964,.188,.009,iron,7)
    }
    for(let j=0;j<3;j++){
     const u=-1.995+j*1.23+.262,v=j%2?.281:-.281
     cyl(u,v,.968,.129,.121,metal,7,10,.147);cyl(u,v,1.089,.151,.018,iron,7,10,.12);cyl(u,v,1.107,.031,.026,ink)
     for(let side of [-1,1])b(u+side*.161,v,1.053,.066,.071,.014,iron,7)
     cyl(u-.523,v,.967,.126,.048,'#373331',0,9,.169);b(u-.523,v+(j%2?1:-1)*.238,1.002,.037,.207,.022,smoke)
    }
    sink(2.047,0,.906,1.27,.778)
    b(0,0,2.114,5.66,1.214,.182,iron,7);b(0,0,2.292,5.644,.72,.28,metal,7)
    for(let j of [-1,1]){b(0,.477*j,2.109,5.433,.068,.016,'#FFF4CC',5);b(1.75*j,0,2.571,.512,.436,.91,metal,7)}
   }else if(/인덕션/.test(label)){
    b(0,0,.906,W-.036,Dp-.04,.054,ink);for(let j of [-1,1])ring(.24*j,0,.968,.168,.008,iron,7)
   }else if(/개수대/.test(label))sink(0,0,.901,W-.047,Dp-.05)
   else if(/세척/.test(label))b(0,-Dp/2,.686,W-.066,.015,.084,ink)
  }
 }


 const safetyLog=[],barSigns=[],nightSigns=[]
 function safetyFixture(o){
  const [x,y]=o.center,[w,d]=o.size,i=o.index,k=o.kind
  const face=({319:-PI/2,320:0,321:PI/2,322:0,323:PI})[i]??(o.heading+PI/2)
  safetyLog.push({id:o.id,kind:k,x,y,w,d,label:o.label})
  if(k==='exitsign'){
   frame(x,y,face);const z=i===320||i===322?2.46:2.59
   const D=.129
   b(0,0,z-.122,.593,D,.244,'#FAFBF5',4)
   b(0,-.066,z-.105,.561,.003,.21,'#05815C',5)
   const [X0,Y0,Z0]=at(0,-.071,z)
   let pict=C.exit(X0,-Z0,Y0,face);pict.scale.set(.545,.19,1)
  }else if(k==='guide'){
   // Face the nearer door. The housing follows the 300x100 drawing footprint.
   frame(x,y,i===324||i===326?0:PI)
   b(0,0,.011,.3,.1,.004,metal,7);b(0,0,.015,.287,.089,.003,'#057754',5)
   b(-.018,0,.018,.181,.013,.002,white,5)
   for(let s of [-1,1])b(.072,s*.015,.018,.077,.013,.002,white,5,-s*.438)
  }else{
   frame(x,y,face)
   const L=max(w,d),W=min(w,d),hose=i>=333,top=hose?1.49:1.04,red='#B02626',body=i>=330?'#B3BCB9':'#CD3B2A'
   b(0,.012,.106,L-.004,W-.027,top-.106,metal,7)
   if(hose){
    b(0,-.043,.132,.858,.014,1.326,'#F1EDE5',4)
    for(let a of [.998,1.155])b(0,-.048,a,.861,.019,.013,iron,7)
    b(0,-.056,.878,.706,.019,.046,red)
    b(.34,-.064,.584,.025,.023,.192,iron)
    orb(-.322,-.051,1.314,.05,.021,.05,'#FF352F',5)
    plaque('옥 내 소 화 전',0,-.063,.64,.473,.104,red,'#F1EDE5')
   }else{
    b(0,-.002,.14,L-.029,.09,.709,iron,4)
    for(let j of [-1,1])b((L*.5-.015)*j,-.043,.14,.028,.029,.732,red)
    const r=.074
    cyl(0,-.022,.178,r,.41,body,i>=330?7:0,12)
    cyl(0,-.022,.588,r,.058,body,7,12,.026)
    cyl(0,-.022,.647,.022,.05,brass,2,8)
    rod(-.043,-.023,.7,.075,-.022,.67,.011,ink)
    rod(-.078,-.045,.66,-.084,-.05,.328,.012,ink)
    cyl(0,-.022,.341,r+.002,.125,'#FFFAE4')
    plaque(i>=330?'K':'분말',0,-.103,.405,.077,.043,red,'#FFFAE4')
    plaque(i>=330?'K급 소화기':'소 화 기',0,-.062,.922,L-.003,.112,white,red)
   }
  }
 }
 function signage25(){
  frame(57.2,62.756)
  for(let s of ['TEA   /   DESSERT','COCKTAILS','CLOSED']){
   const m=plaque(s,0,-.023,.842,.71,.113,edge,velvet)
   m.userData.live11=true;barSigns.push(m)
  }
  for(let [x,y]of [[28.05,65.63],[52.22,65.63]]){
   frame(x,y);let m=plaque('야간 직통  1F ↔ 16F    서관 A1',0,-.084,2.438,1.51,.18,edge,navy)
   m.userData.live11=true;nightSigns.push(m)
  }
  frame()
 }
 const service={minute:720,alarm:false,shift:0,changes:0}
 let userAlarm=false
 function setAlarm(active){
  userAlarm=!!active
  updateDoors(userAlarm||!!C._alarm199)
 }
 function updateDoors(active){
  if(service.alarm===active)return
  service.alarm=active
  for(const id of ['C-EXIT','B-EXIT','R-IN','C-IN','B-IN'])setDoor(id,+active)
 }
 function clock25(minute,t){
  let now=((minute%1440)+1440)%1440
  updateDoors(userAlarm||!!C._alarm199||!!globalThis.SIM?.alarmActive)
  const open=now>=D.barOpenMinute&&now<D.barCloseMinute,cocktail=open&&now>=D.barCocktailMinute
  const night=now>=D.nightExpressMinute&&now<D.barCloseMinute,phase=open?+cocktail:2
  if(cocktail&&service.shift===0&&service.minute<D.barCocktailMinute)service.changes++
  Object.assign(service,{minute:now,phase,shift:phase,light:open?(cocktail?2200:3000):0,lamps:cocktail,bar:open?cocktail?'cocktail':'tea':'closed',night})
  U.lounge.value=phase===0?1:0
  barSigns.forEach((o,j)=>o.visible=j===phase);nightSigns.forEach(o=>o.visible=night)
  for(let car of Object.values(C.lifts18?.cars||{}))if(car.night25)car.night25(night,t)
  tickCast(now)
 }


 // All stock is expressed as pieces. A row can be an open vessel, a stack, or a sealed carton.
 const stock=[],porcelain='#FFFBEC',sage='#8FA68A',foam='#EDE3CF',kraft='#BA8B5D',tile='#8C9D98'
 function countItem(sku,qty,x,y,z,mode='piece',stockroom=false){
  if(typeof sku!=="string"||!Number.isInteger(qty)||![x,y,z].every(Number.isFinite))throw Error("16F stock "+sku)
  let p=at(x,y,z)
  stock.push([sku,qty,+p[0].toFixed(4),+(-p[2]).toFixed(4),+(p[1]-h).toFixed(4),mode,stockroom?'SW':'C'])
 }
 function turned(x,y,z,P,c,m=0,sides=10){
  sides=Math.max(6,Math.ceil(sides*.59));let key='lathe/'+P.join()+':'+sides
  let geo=cached(key,()=>new T.LatheGeometry(P.map(([a,y])=>new T.Vector2(a,y)),sides))
  node(geo,x,y,z,1,1,1,c,m)
 }
 function vessel(x,y,z,r,H,c,handle=1,glass=false){
  let q=glass?.88:.64
  turned(x,y,z,[[0,0],[r*q,0],[r*.9,H*.26],[r,H*.93],[r,H],[r-.004,H],[r*.69,H*.17],[0,H*.17]],c,glass?7:0,10)
  if(handle){
   let ax=x+handle*(r-.003),w=handle*H*.28
   for(let i=0;i<4;i++){
    let a=i*PI/4,v=(i+1)*PI/4
    rod(ax+w*sin(a),y,z+H*(.562+.263*cos(a)),ax+w*sin(v),y,z+H*(.562+.263*cos(v)),.005,c,0,4)
   }
  }
 }
 function package25(x,y,z,w,d,t,c,back=false){
   b(x,y,z,w,d,t,c,1)
   b(x,y,z+t,w*.18,d+.001,.002,foam)
   let f=back?1:-1
   b(x,y+f*d*.5,z+t*.41,w*.32,.003,t*.347,sand)
   b(x,y+f*(d*.5+.002),z+t*.447,w*.245,.002,t*.054,iron)
 }
 function sack(x,y,z,i){
  let c=[sage,'#BD7654',kraft,'#E1CBA3'][i%4]
  b(x,y,z,.142,.096,.257,c,4)
  b(x,y,z+.254,.149,.054,.055,c,4,0,.22)
  b(x,y+.009,z+.305,.15,.012,.02,coffee)
  b(x,y-.05,z+.103,.101,.004,.113,porcelain)
  b(x,y-.053,z+.157,.064,.002,.021,coffee)
 }
 function bottle(x,y,z,i){
  let c=['#6B2C11','#B86B30','#6A3824','#CD9541','#9E5142','#73917D'][i%6]
  turned(x,y,z,[[0,0],[.038,.008],[.039,.25],[.016,.291],[.014,.342],[0,.344]],c,4,9)
  cyl(x,y,z+.068,.04,.144,foam,0,9);cyl(x,y,z+.165,.041,.015,c,0,9)
  cyl(x,y,z+.323,.017,.019,ink,7,8);b(x+.014,y,z+.362,.049,.014,.009,ink)
  cyl(x,y,z+.34,.006,.023,metal,7,6)
 }
 function spare(sku,qty,x,y,z,room=false){
   countItem(sku,qty,x,y,z,'carton',room)
 }
 function hotStack(x,y,z,n,sku,r,hh,clr){
  const H=hh+.0032*(n-1)
  countItem(sku,n,x,y,z,'stack')
  cyl(x,y,z,r*.77,hh-.004,clr,0,10,r)
  cyl(x,y,z+hh-.004,r,H-hh+.004,clr,0,10)
  for(let i=0;i<n;i+=5)cyl(x,y,z+hh-.004+i*.0032,r+.002,.003,foam,0,10)
  cyl(x,y,z+H,r-.003,.001,coffee,1,10)
 }
 function pastryCase(){
  const p=part;frame(18.85,61.45);zone='C'
  b(0,0,.129,.885,.474,.061,oak,1)
  b(0,0,.19,.874,.466,.056,brass,2)
  b(0,.203,.232,.843,.041,.753,coffee,1)
  for(let j of [-1,1]){
   b(j*.424,0,.204,.037,.478,.803,oak,1)
   b(j*.407,-.233,.197,.012,.016,.815,brass,2)
  }
  b(0,0,.995,.90,.50,.055,'#F6EFE2',4)
  b(0,-.227,.24,.813,.01,.751,M.glass,9)
  countItem('08',1,0,0,.19,'fitted');countItem('19',1,-.80,-.05,0,'fitted')
  part='detail'
  for(let j=0;j<3;j++){
   let z=.24+j*.245
   b(0,-.005,z,.822,.402,.017,'#E2D9C7')
   b(0,-.196,z+.206,.8,.011,.01,'#FFF0A5',5)
   for(let k=0;k<4;k++){
    let X=-.302+.2*k,Y=.003,Z=z+.019
    countItem('cake',1,X,Y,Z)
    cyl(X,Y,Z,.077,.008,white,0,10)
    let c=['#C68434','#A76041','#75442B','#CD9996'][(k+j)%4]
    if(j===1){b(X,Y,Z+.008,.113,.091,.073,c);b(X,Y,Z+.081,.113,.092,.015,white);b(X,Y,Z+.04,.114,.093,.011,foam)}
    else{
     cyl(X,Y,Z+.008,.056,.043,c,0,9,.069)
     cyl(X,Y,Z+.051,.055,.026,j===2?white:'#EAC794',0,9,.048)
    }
    cyl(X,Y,Z+(j===1?.096:.077),.022,.021,k%2?'#9D3536':'#67351C',0,7,.012)
    b(X,-.18,Z+.013,.094,.008,.038,foam,0,0,.36)
    b(X,-.185,Z+.026,.058,.006,.007,coffee)
   }
  }
  part=p
  plate25('픽업',0,-.252,.157,.22,.067)
  for(let j=0;j<3;j++){pad(-.078,.022,1.051+j*.02,.457,.355,.02,.022,blonde,1);countItem('17',1,-.078,.022,1.051+j*.02)}
  for(let j=0;j<2;j++){
   let X=.271+j*.098
   cyl(X,.072,1.05,.037,.095,j?tile:foam,0,8)
   countItem(j?'fork':'18',40,X,.072,1.05,'bundle')
   for(let i=0;i<40;i++){
    let a=2.39996*i,r=.0047*Math.sqrt(i),x=X+cos(a)*r,y=.07+sin(a)*r,z=1.191+.003*(i%7)
    b(x,y,1.139,.0037,.0032,z-1.139,metal,7,a)
    b(x,y,z,.007,.002,.015,metal,7,a)
   }
  }
  countItem('straw',100,.325,-.099,1.05,'bundle');cyl(.325,-.099,1.05,.054,.138,sage)
  for(let i=0;i<100;i++){
   let a=i*2.39996,r=.0048*Math.sqrt(i)
   b(.325+cos(a)*r,-.099+sin(a)*r,1.185,.004,.004,.063+.005*(i%4),foam,0,a)
  }
 }
 function coffeeKit(){
  let prior=part
  // The depth of the cup warmer is supported by a 84 mm service lip on the guest side.
  frame(20.191,61.408,PI)
  b(0,0,1.041,.747,.590,.012,metal,7)
  countItem('01',1,0,0,1.053)
  b(0,0,1.053,.711,.584,.026,metal,7)
  b(0,.148,1.078,.706,.269,.375,'#EBE2CF')
  pad(0,0,1.447,.710,.554,.108,.041,porcelain)
  b(0,0,1.555,.681,.514,.031,metal,7)
  for(let s of [-1,1]){
   b(s*.326,-.047,1.076,.055,.382,.383,'#C3AC84',2)
   cyl(.133*s,-.13,1.354,.057,.093,metal,7)
   cyl(.133*s,-.13,1.347,.059,.018,ink,0,11)
   countItem('portafilter',1,.133*s,-.13,1.333)
   rod(.133*s,-.13,1.352,.18*s,-.28,1.33,.015,ink)
   rod(s*.279,-.119,1.405,s*.241,-.222,1.177,.011,metal,7)
   b(s*.135,-.277,1.454,.174,.015,.066,ink)
   for(let i=-1;i<2;i++)b(s*.135+i*.04,-.288,1.47,.024,.005,.022,edge,5)
  }
  b(0,.284,1.135,.63,.017,.262,'#B89E73',2)
  b(0,.291,1.119,.681,.011,.028,brass,2)
  for(let i=-12;i<=12;i++)b(.023*i,.294,1.159,.012,.006,.214,coffee,1)
  b(0,.293,1.421,.625,.009,.015,'#FFF1D6',5)
  part='detail'
  for(let i=0;i<12;i++){
   let x=(i%6-2.5)*.104,y=(i<6?-.12:.12)
   vessel(x,y,1.586,.0325,.055,porcelain);countItem('09',1,x,y,1.586)
  }
  for(let j=0;j<3;j++){
   let x=-.47-.236*j,t=j===2?.77:.583,r=j===2?.11:.095
   countItem(j===2?'03':'02',1,x,0,1.05)
   cyl(x,0,1.05,r,.022,ink,0,11)
   b(x,.035,1.069,r*1.83,.155,t*.49,j===2?sage:iron,7)
   cyl(x,-.017,1.05+t*.48,r,.055,brass,2)
   cyl(x,0,1.05+t*.53,.047,t*.31,coffee,1,11,r-.006)
   cyl(x,0,1.05+t*.84,r-.006,t*.105,'#78857D',7,11,r)
   cyl(x,0,1.05+t*.945,r,t*.055,ink,0,11)
   b(x,-.097,1.232,.073,.082,.075,metal,7)
   b(x,.114,1.12,.084,.005,.123,'#C3B399',2)
  }
  frame(19.55,61.45)
  b(0,.205,1.05,.398,.077,.021,iron,7)
  for(let i=0;i<20;i++){
   let x=(i%5-2)*.074,z=1.071+Math.floor(i/5)*.024
   b(x,.203,z,.069,.069,.022,ink);b(x,.168,z+.004,.036,.003,.007,i===18?sage:'#D56339',5)
   countItem('bell',1,x,.203,z)
  }
  b(.165,-.148,1.051,.125,.168,.043,ink,7);b(.165,-.148,1.095,.097,.14,.004,'#81BCB0',5)
  // Open floating shelves above the worktop. The CK-IN pocket is kept free.
  frame(20.918,62.6)
  const lengths=[1.87,1.87,1.87]
  for(let j=0;j<3;j++){
   let z=1.433+j*.301
   b(0,-.137,z-.042,lengths[j],.27,.042,oak,1)
   b(0,-.239,z-.057,1.798,.022,.016,'#FFE0A2',5)
   for(let s of [-1,1])b(s*.901,-.071,z-.215,.018,.097,.177,brass,2)
  }
  for(let j=0;j<42;j++){
   let latte=j>=18,q=latte?j-18:j
   let loc=j<18?j%9:j%12,x=-.827+loc*.143,y,z
   y=-.07-(latte?.125:0)
   z=1.433+(latte?(q>=12?.07:0):(q>=9?.07:0))
   vessel(x,y,z,latte?.055:.045,.07,(j%7===0?sage:porcelain),1)
   countItem(latte?'10':'cap',1,x,y,z)
  }
  for(let j=0;j<36;j++){
   let x=(j%18-8.5)*.098,y=-.071-(j>=18?.116:0)
   vessel(x,y,1.734,.0415,.124,'#BBCCCB',0,true);countItem('15',1,x,y,1.734)
  }
  for(let i=0;i<6;i++){let x=-.87+i*.104; bottle(x,-.161,2.035,i);countItem('23',1,x,-.161,2.035)}
  for(let i=0;i<4;i++){let x=.305+i*.17;sack(x,-.151,2.035,i);countItem('21',1,x,-.151,2.035)}
  for(let i=0;i<2;i++){
   let x=-.187+i*.2
   turned(x,-.143,2.035,[[0,0],[.061,0],[.069,.083],[.052,.141],[.036,.182],[0,.182]],metal,7)
   rod(x+.061,-.143,2.111,x+.113,-.156,2.191,.008,metal)
   countItem('kettle',1,x,-.143,2.035)
  }
  nameplate25('전망 카페',-.038,-.055,2.507,.162,'#543D27')
  frame(21.647,61.46)
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   let x=(j-.5)*.12,y=-.119+i*.181
   cyl(x,y,1.05,.034,.007,metal,7);cyl(x,y,1.057,.016,.063,j?'#704934':ink,0,8,.023)
   countItem(i?'distributor':'tamper',1,x,y,1.05)
  }
  b(.139,.025,1.052,.118,.12,.02,iron)
  countItem('scale',1,.139,.025,1.052)
  part=prior;frame()
 }


 function coldCabinet(x,y,w,d,H,rows,storeRoom){
  const prior=part,cols=storeRoom?6:4
  frame(x,y,storeRoom?PI:0)
  for(let s of [-1,1]){
   b(s*(w-.026)/2,0,.041,.026,d,H-.03,metal,7)
   b(s*(w*.25),-d/2+.022,.18,w*.48,.01,H-.283,'#A5BDC1',9)
   b(s*.044,-d/2+.012,.343,.018,.019,.337,iron,7)
  }
  b(0,d/2-.018,.02,w,.034,H-.019,iron)
  b(0,0,.015,w,d,.128,iron,7)
  for(let i=-4;i<5;i++)b(i*w/11,-d/2,.04,.013,.005,.073,black)
  b(0,0,H-.087,w,d,.099,metal,7)
  b(0,-d/2,H-.078,w*.5,.013,.061,ink)
  b(.068,-d/2-.007,H-.064,.092,.011,.028,'#8ACDC2',5)
  countItem('07',1,0,0,0,'fitted',storeRoom)
  for(let j=0;j<rows;j++){
   let z=.16+j*(storeRoom?.31:.246)
   b(0,0,z,w-.028,d-.039,.013,white)
   part='detail'
   for(let i=0;i<cols*2;i++){
    let a=(i%cols-(cols-1)*.5)*.093,v=-d*.5+.104+(i>=cols?.111:0)
    b(a,v,z+.013,.075,.075,.142,porcelain)
    b(a,v-.034,z+.078,.076,.009,.048,i%3===0?sage:'#8BACC2')
    b(a,v,z+.155,.075,.053,.028,foam);b(a,v,z+.183,.075,.01,.006,tile)
    countItem('22',1,a,v,z+.013,'piece',storeRoom)
   }
   part=prior
  }
  if(storeRoom){
    for(let s of [1.08,1.43]){
     b(0,0,s,w-.04,d-.036,.022,white)
     for(let i of [-1,1])package25(i*.17,0,s+.022,.304,.356,.245,'#D3B28D')
    }
  }
 }
 function cafeFit(o){
  let i=o.index
  if(i===89){
   frame(18.91,63.52)
   drawers(0,0,.029,.905,.444,.834,2);b(0,0,.863,.915,.446,.038,metal,7)
   sink(-.093,0,.901,.542,.391)
   for(let j=0;j<2;j++){
    cyl(.243+j*.126,-.054,.902,.05,.12,metal,7,10)
    countItem('rinser',1,.243+j*.126,-.054,.902)
   }
   frame(19.682,63.522);countItem('06',1,0,0,.088,'fitted')
   b(0,0,.022,.596,.44,.84,metal,7)
   b(0,-.216,.197,.537,.014,.498,iron,7);b(0,0,.861,.609,.45,.04,metal,7)
   b(0,-.224,.748,.318,.023,.034,ink);b(.191,-.224,.748,.066,.007,.026,'#62AB9C',5)
   plaque('세척',0,-.231,.453,.149,.058,white,iron)
  }else if(i===90){
   coldCabinet(20.431,63.525,.738,.442,.929,3,false)
   frame(21.061,63.522)
   countItem('05',1,0,0,0,'fitted')
   b(0,0,.018,.45,.435,.97,metal,7)
   b(0,-.214,.282,.425,.016,.559,iron,7);b(0,-.226,.728,.26,.018,.046,ink)
   for(let j=0;j<6;j++)b(0,-.217,.064+j*.029,.381,.008,.014,iron)
   plaque('ICE',0,-.227,.516,.149,.065,white,iron)
  }else if(i===167)coldCabinet(7.4,65.95,.795,.589,1.916,3,true)
  else if(i===92){
    frame(18.698,62.788,PI)
    countItem('04',1,.052,0,1.197,'fitted');b(.052,0,1.197,.21,.272,.59,white)
    b(.052,-.131,1.285,.181,.024,.253,iron,7);b(.052,-.135,1.694,.11,.012,.041,'#8FC1BA',5)
    cyl(.053,-.143,1.415,.019,.079,brass)
    for(let j of [-1,1]){
     cyl(-.15+j*.045,.007,1.24,.036,.384,foam)
     cyl(-.15+j*.045,.007,1.567,.041,.041,iron,7)
    }
  }
 }
 function prepStock(){
  let prior=part;zone='CK';frame(22.075,63.525);part='detail'
  countItem('20',1,0,0,0,'fitted')
  for(let j=0;j<6;j++){ // sealed cup stock and lids in the lowest opening
   let x=(j-2.5)*.221
   package25(x,.002,.187,.217,.337,.327,j%2?kraft:blonde)
   if(j<2)spare(['lid','holder'][j],100,x,0,.187)
   else spare('linen',j===5?4:2,x,0,.187)
  }
  // Nine stacks of cups and glassware. Retained piece counts are independent of the LOD.
  for(let j=0;j<4;j++){
   let x=-.57+j*.218
   for(let i=0;i<6;i++){
    let u=x+(i%2-.5)*.087,y=-.14+Math.floor(i/2)*.109
    vessel(u,y,.617,.035,.1,'#ADC4C2',0,true);countItem('water',1,u,y,.617)
   }
  }
  for(let j=0;j<2;j++)for(let i=0;i<10;i++){
   let z=.617+i*.015,x=.282+j*.209
   turned(x,-.014,z,[[0,.006],[.052,0],[.09,.016],[.09,.02],[.064,.013],[0,.009]],j?sand:white,0,10)
   countItem('plate',1,x,-.014,z)
  }
  for(let i=0;i<8;i++){
   let x=-.621+i*.107
   hotStack(x,-.114,1.047,50,i<4?'12':i<6?'13':'14',i<4?.04:.045,i<4?.094:i<6?.111:.137,i<4?white:i<6?sage:'#B4C6C9')
  }
  for(let i=0;i<3;i++)for(let j=0;j<18;j++){
    let x=.289+i*.162,z=1.047+j*.013
    cyl(x,-.035,z,.047,.004,white,0,9,.0775);cyl(x,-.035,z+.004,.0775,.007,foam,0,9)
    countItem('16',1,x,-.035,z)
  }
  for(let i=0;i<8;i++){
   let x=-.62+i*.103
   vessel(x,-.123,1.477,i<4?.045:.035,i<4?.11:.09,metal,1)
   countItem('pitcher',1,x,-.123,1.477)
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   let x=(i-2)*.149,y=.137-j*.124
   vessel(x,y,1.907,.0425,.1,(i+j)%2?sage:white)
   countItem('11',1,x,y,1.907)
  }
  for(let i=0;i<3;i++){
   let x=.25+i*.145
   turned(x,-.096,1.477,[[0,0],[.058,.018],[.055,.061],[.031,.107],[0,.108]],'#91ABAC',7,9)
   cyl(x,-.096,1.588,.017,.012,coffee,1,9,.063)
   cyl(x,-.096,1.60,.023,.078,white,0,9,.055)
   countItem('server',1,x,-.096,1.477);countItem('drip',1,x,-.096,1.60)
  }
  // A compact blender sits on the ice machine's clean top (the v5g espresso run is full).
  frame(21.06,63.51)
  b(0,0,0.988,.219,.236,.172,ink);b(0,-.118,1.036,.173,.013,.068,metal,7)
  b(0,-.128,1.065,.048,.008,.022,'#69C1A7',5)
  cyl(0,0,1.16,.061,.204,'#B9D4D6',9,10,.091)
  cyl(0,0,1.364,.093,.027,ink);cyl(0,0,1.391,.031,.017,metal,7)
  for(let z of [1.201,1.316])rod(.052,0,z,.129,0,z,.011,iron)
  rod(.129,0,1.201,.129,0,1.316,.012,iron)
  countItem('blender',1,0,0,0.988)
  frame(20.398,63.52)
  for(let i of [-1,1]){
   b(.134*i,.055,.94,.124,.118,.021,ink)
   b(.134*i,.055,.963,.078,.036,.002,metal,7);countItem('scale',1,.134*i,.055,.94)
   cyl(i*.135,-.068,.944,.037,.032,metal,7,9)
   rod(i*.135,-.068,.966,i*.135,-.193,.955,.011,ink)
   countItem('portafilter',1,i*.135,-.068,.944)
  }
  frame(18.05,61.408)
  for(let j=0;j<9;j++){
   b(0,0,.75+j*.019,.457,.355,.018,blonde,1);b(0,-.174,.763+j*.019,.454,.008,.003,coffee)
   countItem('17',1,0,0,.75+j*.019)
  }
  frame(7.05,67.375);zone='SW'
  countItem('20',1,0,0,0,'fitted',true)
  for(let j=0;j<4;j++){
   let x=(j-1.5)*.35
   package25(x,0,.187,.335,.31,.299,kraft);spare('21',6,x,0,.187,true)
  }
  for(let j=0;j<3;j++){
   let x=(j-1)*.26
   package25(x,.004,.617,.247,.287,.299,'#D1B48D');spare('23',4,x,0,.617,true)
  }
  for(let j of [-1,1])package25(j*.551,.004,.617,.317,.299,.295,blonde)
  for(let j=0;j<8;j++){
   let x=(j%4-1.5)*.351,z=1.047+Math.floor(j/4)*.43
   package25(x,-.005,z,.329,.312,.376,j%2?blonde:kraft)
   spare(j<4?'13':'14',250,x,0,z,true)
  }
  for(let [i,name,n]of [[0,'09',12],[0,'cap',18],[0,'10',24],[0,'16',54],[1,'15',36],[1,'water',48],[1,'18',40],[1,'fork',40],[1,'plate',28]]){
    spare(name,n,i?.551:-.551,.004,.617,true)
  }
  for(let j=0;j<4;j++)package25((j-1.5)*.349,.002,1.907,.336,.304,.252,'#B08C68')
  for(let [j,name,n] of [[0,'lid',1000],[1,'holder',1000],[2,'straw',1000],[3,'linen',40],[3,'17',4],[3,'pitcher',2]])spare(name,n,(j-1.5)*.349,0,1.907,true)
  part=prior;frame()
 }

// One deterministic dispatch ledger per trading day. Times in seconds, points in drawing metres.
// A seat or a service station has at most one owner at any instant. Rendering is read-only.
function CafeDay25(D,options={}){
 const {min,max,abs,hypot}=Math
 let seed=options.seed??25288
 function rd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function tri(a,b,c){const u=rd();return u<(b-a)/(c-a)?a+Math.sqrt(u*(c-a)*(b-a)):c-Math.sqrt((1-u)*(c-a)*(c-b))}
 const N=[0,1],E=[1,0],S=[0,-1],W=[-1,0],dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 const events=[],agents=[],orders=[],assign=[],marks=[],dishes=[],seats=D.seats.filter(s=>s.parent.startsWith('C-')),tables=new Map(),busy=new Map(),stains=[]
 const gm=options.demand||1,force=new Set(options.force||[])
 function hit(id,p){if(force.delete(id))return true;return rd()<p}
 const log=(t,id,who,what='')=>events.push({t,id,who,what})
 const holds=new Map(),over=(l,t,end)=>l.find(r=>r[0]<end&&r[1]>t)
 function free(k,t,len){const q=holds.get(k)||[];let v;while(v=over(q,t,t+len))t=v[1];return t}
 function reserve(k,t,end){if(!holds.has(k))holds.set(k,[]);holds.get(k).push([t,end])}
 function take(keys,t,len){let key,time=Infinity;for(let k of keys){let at=free(k,t,len);if(at<time){time=at;key=k}}reserve(key,time,time+len);return [key,time]}
 for(const s of seats){let k=s.surface;if(!tables.has(k))tables.set(k,[]);tables.get(k).push(s)}
 const hall=[25.1,64.66],entry=[24,61.81],turn=[21.37,60.16],corner=[20.42,59.66],aisle=[17.54,59.65],
 pay=[19.55,60.8],pick=[18.85,60.8],ret=[18.04,60.83],kiosk=[22.2,61.72],pass=[18.4,62.13],prep=[19.45,62.99],
 west=[8.5,64.7],back=[23.35,64.7],rest=[8.48,66.12],locker=[8.14,68.7],wash=[19.06,63.03],store=[6.64,66.83],
 counter=[19.46,62.08],origin=[27.51,64.72],side=[17.55,62.12],deliver=[18.89,62.08],freight=[5.25,65.6],
 supply=[22.14,63.01],evIn=[26.41,67.37],evOut=[26.41,70.93]
 const enter=[hall,[25.1,61.81],entry,[22.82,61.8],[22.27,60.61],turn,corner],out=enter.slice().reverse()
 const rear=[[19.46,62.15],prep,[23.35,63.02],[23.35,63.8],back],sw=[west,[8.5,65.6],rest],lockerWay=[[8.04,67.31],locker],stockWay=[[7.91,66.40],[7.71,66.46],[7.48,66.75],store]
 const rev=a=>a.slice().reverse(),through=[counter,pass,side,aisle]
 function approach(s,standing=false){
  let [x,y]=s.at,k=+s.parent.split('-').pop(),sx=x,sy=y,p=[]
  if(k<=119){p=[[x,59.55],[x,k<=115?58.91:59.19]]}
  else if(k<=127){sx=k===120&&x<5?4.04:k<124||k===124&&x<7?5.94:7.83;p=s.facing[1]<0?[[sx,59.54],[sx,62.24]]:[[x,59.55],[x,60.38]]}
  else if(k<=134){sx=x<9.05?8.01:x>11?11.94:10.06;p=[[sx,59.54],[sx,61.57],s.facing[1]<0?[sx,63.4]:[x,61.63]];if(k!==128||sx===11.94)p=[[10.19,59.54],[10.19,61.57],...(s.facing[1]<0?[[12.05,61.66],[12.05,63.36]]:[[x,61.63]])]}
  else if(k<=140){p=[[x,59.54],[x,60.37]]}
  else{sx=s.facing[0]>0?15.18:17.54;p=[[sx,59.56],[sx,y]]}
  if(!standing)p.push([x,y]);return p
 }
 class Person{
  constructor(id,t,p,style={}){Object.assign(this,{id,t,p,v:1.15,dir:N,a:[],first:t},style);agents.push(this)}
  stay(len,mode,label,dir=this.dir,item='',seat=null,tag=''){
   if(len>.001){this.dir=dir;this.a.push([this.t,this.t+=len,this.p,this.p,mode,label,dir,item,seat,tag])}
   return this
  }
  until(t,...args){return this.stay(t-this.t,...args)}
  go(path,label='',item='',speed=item==='tray'?.9:this.v){
   for(let p of path){
    const len=dist(this.p,p);if(len<.004)continue
    const dir=[(p[0]-this.p[0])/len,(p[1]-this.p[1])/len]
    this.dir=dir;this.a.push([this.t,this.t+=len/speed,this.p,p,'walk',label,dir,item,null,'']);this.p=p
   }return this
  }
  at(t){
   if(t<this.first||t>=this.t)return null
   let l=0,r=this.a.length-1
   while(l<r){let m=(l+r)>>1;if(this.a[m][1]<=t)l=m+1;else r=m}
   const [u,v,p,q,mode,label,dir,item,seat,tag]=this.a[l],k=(t-u)/(v-u)
   return {id:this.id,who:this,x:p[0]+(q[0]-p[0])*k,y:p[1]+(q[1]-p[1])*k,mode,label,dir,item,seat,tag,elapsed:t-u}
  }
 }
 const jobs=[],roster=[[600,1230],[600,1020],[690,1200],[600,1200],[690,1230]],roles=['매니저','바리스타 A','바리스타 B','계산','홀'],home=[[21.62,62.13],[20.16,62.06],[20.94,62.1],counter,[17.53,60.48]]
 // Sorted calendars include the approach, handling and return to the work line.
 const book=roster.map(()=>[])
 const orderTask=(pref,t,d,id,at='',args={},maxDelay=Infinity)=>{
  const barista=id==='BREW'||id==='REMAKE'
  const station=barista?(args.brew===210?['drip']:['A','B']):id==='PAY'?['POS']:id==='SERVE'?['pass']:[]
  let slot=-1,best=Infinity,bestKey=null
  for(let j of pref){
   let start=max(t,roster[j][0]*60),q=book[j],v
   for(let key of station.length?station:['']){
    let next=start
    for(;;){
     if(key)next=free('WORK/'+key,next,d)
     v=over(q,next,next+d);if(!v)break;next=v[1]
    }
    if(next+d<=roster[j][1]*60&&next<best){best=next;slot=j;bestKey=key}
   }
  }
  if(slot<0||best>t+maxDelay)return null
  if(bestKey)reserve('WORK/'+bestKey,best,best+d)
  let job={station:bestKey,who:slot,start:best,end:best+d,id,at,...args}
  book[slot].push([best,best+d]);jobs.push(job);return job
 }
 const illness=hit('A9',.01),late=hit('B4',.02),evFault=hit('J8',.005)
 if(late){roster[2][0]+=28;log(41400,'B4',2,'홀 겸임')}
 if(illness){roster[4][1]=995;roster[1][1]=1230;log(59670,'A9',4,'홀 조기 퇴근')}
 if(evFault)log(46800,'J8','EV','서관 대체호기')
 orderTask([0],36000,300,'B5')
 orderTask([3],36000,420,'F2')
 orderTask([1],36000,1800,'F1')
 orderTask([3],52200,420,'F2')
 orderTask([1],52200,180,'B2');orderTask([2],52200,180,'B2')
 for(let i=0;i<5;i++){
  orderTask([i],(710+i*36)*60,tri(3,4,6)*60+45,'A4')
  if(i!==4)orderTask([i],(965+i*22)*60,tri(3,4,6)*60+45,'A4')
 }
 // Lunch and staggered 15 minute breaks. Counter cover uses the available manager/barista.
 for(let [i,t]of [[0,610],[1,875],[3,916],[2,946],[4,894]])orderTask([i],t*60,2500,'A2')
 for(let i of [0,1,3,2,4]){let t=[840,858,882,901,968][i];if(gm>1.4){log(t*60,'A3',i,'피크 연기');t+=min(60,(1000-t)/2)}
  const cut=gm>2&&i===3?360:900
  const j=orderTask([i],t*60,cut+55,'A1');if(j&&cut<900)log(j.end-25,'A7',i,'호출')
 }
 let returns=0,loss=0,visits=0;const retLog=[]
 const benches=D.seats.filter(s=>s.parent.startsWith('HW-')),line=[[],[]],benchFree=Array(12).fill(0)
 const exit=(a,id)=>{
  a.go([origin,[27.51,70.89]],'EV 홀로')
  
  const wait=tri(.5,1,2)*60*(evFault&&a.t>=46800&&a.t<=48600?2:1)
  const [k]=take(Array.from({length:24},(_,j)=>"lift/"+j),a.t,wait+8),j=+k.slice(5)
  const spot=[27.06+.53*(j%4),70.43-.63*Math.floor(j/4)]
  a.go([spot],'K4').stay(wait,'idle','K4 EV 대기',W,'phone').go([[27.02,70.94],evOut],'EV 탑승')
 }
 function wc(a,family,sex){
  let arr=family?[[12.8,64.62],[12.8,63.83],[12.8,63.07]]:[[sex?13.48:10.45,64.7],[sex?13.48:10.45,65.55]]
  let d=60*(family?tri(5,7,10):tri(3,4,5)),keys=family?['family']:['WC'+sex+'a','WC'+sex+'b']
  a.go([arr[0]],'E1 복도')
  let [k,t]=take(keys,a.t,d+4)
  if(t>a.t){log(a.t,'E2',a.id);a.until(min(a.t+300,t),'idle','E2 화장실 대기',N)}
  if(t-a.t<=.001)a.go(arr,'화장실').stay(d,'off',family?'E3 가족 화장실':'E1 코어 화장실').go(rev(arr),'복도')
 }
 function groupSeats(n,t,d,prefer,accessible){
  const opts=[]
  for(let [key,ss]of tables){
   const ledge=key.endsWith('093')
   if(accessible&&!key.endsWith('116')||ledge&&n>2)continue
   for(let i=0;i<=ss.length-n;i++){
    let group=ss.slice(i,i+n)
    if(group.some(s=>free(s.id,t,d)>t))continue
    if(!ledge&&ss.some(s=>free(s.id,t,d)>t))continue
    let rank=rd()*2+(ledge===prefer?4:0)+(ledge||ss.length===n?2:0)
    if(!accessible&&key.endsWith('116'))rank-=3
    opts.push({rank,group})
   }
  }
  return opts.sort((a,b)=>b.rank-a.rank)[0]?.group
 }
 let seq=0
 function visit(t){
  let g=++seq,u=rd(),n=u<.25?1:u<.75?2:rd()<.6?3:4
  const wheel=rd()<.02,kid=n>=3&&rd()<.32,buggy=kid&&rd()<.4,elder=rd()<.10||wheel,pc=n===1&&rd()<.15,channel=wheel||elder?0:+(rd()<.51)
  if(wheel)n=1
  const group=Array.from({length:n},(_,i)=>new Person('G'+g+'-'+i,t+i*.67,evIn,{serial:g*4+i,v:wheel?.8:elder||buggy?.9:1.15,kid:kid&&i===1,wheel,buggy:buggy&&!i}))
  const a=group[0]
  for(const [i,p]of group.entries())p.go([[27.55,67.37],[26.67+i*.566,65.52]],'C1 EV 내림').stay(12,'idle','C1 안내판',[0,-1])
  if(t<37800||t>70200){for(const p of group){
   p.go([origin,hall,[25.13,61.8]],'영업시간').stay(18,'idle',t<37800?'C10 영업 전':'C11 주문 마감',W).go([hall]);exit(p,g)
  }return}
  const stay=60*(pc?tri(90,120,150):tri(20,35,70))*(kid?.8:1),after=hit('K3',.1)&&t+stay<68000
  const expected=min(1200*60+620-t,stay+640+(after?1620:0))
  const swap=hit('I7',.05)&&n<=2&&!wheel
  let chairs=groupSeats(n,t,expected,rd()<.47||pc||elder,wheel),waitSeat=0
  if(!chairs&&rd()<.3){for(let w=30;w<=300&&!chairs;w+=30){chairs=groupSeats(n,t+w,expected,false,wheel);waitSeat=w}}
  if(!chairs)log(t,'C4',g,'포장')
  let current=line.flat().filter(v=>v>t+23&&v<t+620).sort((a,b)=>a-b)
  if(current.length>=3||line[channel].filter(v=>v>t+23&&v<t+620).length>=3){
   if(current.length>=3)log(t,'G2',g,'보조 주문')
   const wait=current[current.length-3]-t,idx=benchFree.filter(x=>x<t).length<n?-1:benchFree.findIndex(x=>x<t)
   if(idx<0||wait>600){for(let p of group)exit(p,g);log(t,idx<0?'C7':'C9',g);return}
   for(let [i,p]of group.entries()){
    const b=benchFree.findIndex(x=>x<t),seat=benches[b],slot=[29,seat.at[1]]
    p.go([[28.47,65.54],[28.47,slot[1]],slot],'C3 순번').stay(wait,'sit','C3 홀 호출 대기',W,'phone',seat).go([[28.47,slot[1]],[27.53,65.48]])
    benchFree[b]=p.t
   }log(t,'C3',g,wait)
  }
  if(waitSeat)for(let [i,p]of group.entries()){
    const b=benchFree.findIndex(x=>x<p.t)
    if(b>=0){
     const seat=benches[b],y=seat.at[1];p.go([[28.42,y],[29,y]]).stay(waitSeat,'sit','C4 빈자리 기다림',W,'phone',seat).go([[28.42,y]])
     benchFree[b]=p.t
    }else p.go([[26.81+i*.51,65.02]]).stay(waitSeat,'idle','C4 빈자리 기다림')
   }
  let o={id:g,n,channel,chairs:chairs?.map(s=>s.id)||[],arrival:t};orders.push(o)
  for(let [i,p]of group.entries()){
   p.go([origin],'카페로')
   if(i||!channel)p.go(enter,'C2 카페 입장')
   else p.go(enter.slice(0,4),'키오스크 주문')
   if(i&&chairs)p.go(approach(chairs[i]),'D3 자리 잡기')
  }
  function order(first){
   const onK=first&&channel,key=+onK,mark=onK?kiosk:pay
   let live=line[key].filter(end=>end>a.t&&end<a.t+620).sort((a,b)=>a-b)
   const pos=onK?[[22.89,61.81],[23.48,61.81]]:[[20.15,60.8],[20.73,60.8]]
   if(live.length>2){a.until(live[live.length-3],'idle','C3 호출 대기',W,'phone');live=live.slice(-2)}
   while(live.length){
    a.go([pos[min(live.length-1,1)]],'C2 줄 이동').until(live.shift(),'idle','C2 대기',W)
   }
   a.go([mark],'주문')
   let sec=tri(.7,1,1.5)*60
   for(let [id,p,d]of [['I1',.03,30],['I4',.01,60],['I5',.005,120]])if(hit(id,p)){sec+=d;log(a.t,id,a.id);if(id==='I5')orderTask([0,4],a.t,d,id)}
   let payjob=!onK&&orderTask([3,0,4,2,1],a.t,sec+4,'PAY')
   if(payjob&&payjob.who!==3)log(a.t,'A6',payjob.who,'계산 대행')
   if(payjob)a.until(payjob.start+2,'idle','계산 대기',N)
   a.stay(sec,'guide',onK?'키오스크 결제':'카운터 결제',N,'card')
   if(first)o.paid=a.t
   line[key].push(a.t)
   let brew=rd()<.09?210:90+(rd()<.62?9:0)
   let brewer=orderTask([1,2,0,3,4],a.t,brew+18,'BREW','',{g,n,brew})
   const redo=hit('I2',.01)?'I2':hit('I3',.01)?'I3':null
   if(redo){log(a.t,redo,a.id);if(redo==='I3')orderTask([4,0],brewer?.end||a.t+brew,48,'I3');brewer=orderTask([1,2,0,4,3],brewer?.end||a.t+brew,brew+30,'REMAKE','',{g,n,brew})||brewer}
   let target=max(a.t+tri(2,3,5)*60,brewer?.end||a.t+brew)
   const report=orderTask([3,0,1,2,4],target-10,14,'SERVE','',{g})
   if(report)target=max(target,report.start+8)
   if(target-a.t>1500){log(a.t,'I6',g);orderTask([0,4],a.t,30,'I6')}
   if(onK)a.go(enter.slice(4),'진동벨 수령')
   const path=chairs&&target-a.t>55?approach(chairs[0]):[[17.23,59.75]]
   a.go(path,'벨 대기')
   if(wheel&&chairs){
    const assist=orderTask([4,0,3],target,65,'D8',chairs[0])
    a.until((assist?.start||target)+28,'sit','D8 직원 전달',chairs[0].facing,'',chairs[0])
   }else{
    a.until(target,chairs?'sit':'idle','진동벨 대기',chairs?chairs[0].facing:N,'bell',chairs?.[0]).go(rev(path).concat([corner,[18.87,59.72],pick]),'픽업대로')
    const start=free('PICK',a.t,8)
    reserve('PICK',start,start+8);a.until(start,'idle','픽업 대기',N).stay(8,'guide','픽업 수령',N,'tray')
    dishes.push({from:target,to:a.t,at:[18.85,61.37,1.05],kind:'pickup',g})
   }
   if(first)o.collected=a.t
  }
  order(true)
  if(!chairs){
   const collectTime=a.t
   for(let p of group){
    if(p===a)p.go([[18.85,59.76],corner],'테이크아웃','cup')
    if(p!==a)p.go([[16.9-group.indexOf(p)*.52,59.98]])
    p.until(collectTime+group.indexOf(p)*.73,'idle','일행 대기').go([corner,...out],'C4 포장','cup');exit(p,g)
   }o.left=collectTime;return
  }
  const original=chairs.slice(),drinks=a.t
  if(!wheel)a.go([[18.86,59.72],...approach(chairs[0])],'쟁반 운반','tray')
  let start=a.t,limit=72000+tri(2,5,10)*60,end=min(start+stay,limit),twice=after&&end<69700
  if(swap){
   let dest=groupSeats(n,start,expected,true,false)
   if(dest&&dest[0].surface!==chairs[0].surface){
    const task=orderTask([4,0],start+61,78,'I7',chairs[0])
    if(task&&task.start<end-180){for(let [i,p]of group.entries()){
     let seat=chairs[i];p.until(task.start+35,'sit','I7 자리 변경 대기',seat.facing,'cup',seat).go(rev(approach(seat)).concat(approach(dest[i])),'창가로 이동')
     reserve(seat.id,t+waitSeat,p.t)
    }chairs=dest;o.chairs=dest.map(s=>s.id)}
   }
  }
  const finalSeatAt=max(...group.map(p=>p.t))
  if(twice){
   a.until(end,'sit','대화',chairs[0].facing,'cup',chairs[0]).go(rev(approach(chairs[0])).concat([[19.55,59.67]]),'K3 한 잔 더')
   order(false);a.go([[18.85,59.67],...approach(chairs[0])],'쟁반 운반','tray');end=min(limit,a.t+1200);log(end,'K3',g)
  }
  const visitOther=rd()<.1,bring=rd()<.7
  if(end===limit)orderTask([0,4],72000,40,'K5',chairs[0])
  for(let [i,p] of group.entries()){
   const s=chairs[i],dir=s.facing,st=approach(s),label=pc?'D1 노트북':n>1?'D2 대화':s.parent.includes('STOOL')?'D1 전망':'D1 휴대폰'
   let prop=pc?'laptop':n>1?'cup':'phone'
   p.until(drinks,'sit','D3 일행 대기',dir,'phone',s)
   if(rd()<.222&&end-p.t>710&&!p.kid){
    p.until(p.t+(end-p.t-520)*.5,'sit',label,dir,prop,s).go(rev(st).concat([corner],out),'E1 화장실로')
    wc(p,buggy||wheel,g%2);p.go(enter.concat(st),'E1 돌아옴')
   }
   if(hit('H1',.005)&&end-p.t>240){
    p.stay(4,'guide','H1 쏟음',dir)
    const job=orderTask([4,0,3],p.t,152,'H1',s)
    if(job){stains.push({from:p.t,to:job.end,p:st.at(-2)});p.until(job.end-24,'sit','H1 기다림',dir,'',s)}
   }
   if(p.kid)p.stay(6,'idle','D6 일어섬',dir)
   p.until(max(end,p.t+1)+i*.67,'sit',label,dir,prop,s)
   reserve(s.id,s===original[i]?t+waitSeat:finalSeatAt,p.t+150)
   dishes.push({g,i,from:drinks,to:p.t,at:s.put,kind:prop})
   p.go(rev(st),'일어남',bring&&!i?'tray':'')
  }
  if(bring){
   a.go([[18.04,59.8],ret],'K1 반납','tray').stay(18,'guide','K1 반납',N)
   if(hit('H2',.002)){orderTask([4,0],a.t,200,'H2',chairs[0]);loss++;log(a.t,'H3',g)}
   retLog.push([a.t,1])
  }
  let clear=orderTask([4,0,3,1,2],end+60,98,'F9',chairs[0],{bring})
  if(clear&&!bring)dishes.push({from:end,to:clear.start+45,at:chairs[0].put,kind:'used',g})
  if(hit('H5',.01))orderTask([4,0,3],end+30,72,'H5',chairs[0])
  for(const [i,p]of group.entries()){
   if(p===a&&bring)p.go([[18.04,59.68]])
   p.go([corner,...out],'퇴장')
   if(visitOther&&p.t<70000)p.go([[39.98,64.7],[39.98,65.59]],'D10 레스토랑')
   else exit(p,g)
  }
  o.left=end;visits+=n
 }
 for(let t=37734;t<70480;){
  visit(t)
  let peak=t>=42120&&t<51600||t>=54900&&t<60800
  t+=max(16,(peak?tri(78,124,184):tri(126,185,276))/gm)
 }
 // Work calendars. Travel is part of every booking and uses the correct side of each door.
 // Receipt order is chronological, independent of the party's entry time and table duration.
 retLog.sort((a,b)=>a[0]-b[0])
 for(const [time]of retLog.slice())if(++returns===8){
  const x=orderTask([4,0,3],time,140,'F10')
  retLog.push([x?x.start+36:Math.max(time+45,72200),-8]);returns=0
 }
 retLog.sort((a,b)=>a[0]-b[0])
 function applyWork(actor,j){
  const i=j.who,b=home[i],floor=i===4,base=floor?[side,pass,counter]:[counter],
   kitchen=base.concat(rear),goHall=kitchen.concat(sw),toFloor=floor?[aisle]:through,
   start=j.start,end=j.end,id=j.id,seg=actor.a.length
  let a=actor,route=base,carry=''
  log(start,id,i,j.g||'')
  const stay=(mode,label,dir,item='',tail=4,seat=null)=>a.until(end-tail,mode,label,dir,item,seat)
  const walk=(r,title=id,item='')=>{route=r;a.go(r,title,item)}
  switch(id){
  case 'A1':case 'A2':{
   const meal=id==='A2',dest=meal?[...kitchen,[49.44,64.7],[49.44,65.59]]:goHall
   if(meal)a.go(dest,'A2 식판 받기').stay(8,'guide','주방 1 배식',N)
   let [idx]=take(['휴게0','휴게1','휴게2','휴게3','휴게벤치'],start,end-start)
   const n=options.restFull?4:(+idx.slice(-1)||0)
   const loc=[[7.25,68.725],[7.25,69.925],[6.65,68.725],[6.65,69.925],[5.87,68.09]][n]
   route=goHall.concat([[8.12,67.28],[8.12,loc[1]],...(n===2||n===4?[[8.12,68.29],[loc[0],68.29]]:[]),loc])
   a.go(meal?[[49.44,64.7],...route.slice(kitchen.length)]:route,meal?'식판 운반':'휴게실',meal?'tray':'')
   stay('sit',meal?'A2 식사':n===4?'A5 벤치':'A1 휴게',n%2?S:N,meal?'lunch':'phone',23,{at:[...loc,.45]})
   break}
  case 'A4':{walk(kitchen.concat([[i%2?10.45:13.48,64.67],[i%2?10.45:13.48,65.57]]),'A4 화장실');stay('off','A4 화장실',N,'',18);break}
  case 'B5':walk(kitchen.concat([[24.55,64.7]]));stay('guide','B5 개점 회의',E);break
  case 'B2':walk([home[i]]);stay('guide','B2 인수인계',i===1?E:W,'note');break
  case 'PAY':walk(base);stay('guide','주문 접수·결제',S,'card',2);break
  case 'F1':walk([[20.26,62.11]]);a.stay(660,'stock','F1 예열',S).go([prep,supply],'잔 준비').stay(580,'stock','F1 선반',N);a.go([prep,...rev(rear.slice(0,1)),home[i]],'기계로');stay('guide','F1 맛 맞추기',S,'cup');break
  case 'F2':walk(goHall.concat(stockWay),'F2 창고 보충')
   a.stay(180,'stock','F2 적재',N,'cart').go(rev(stockWay).concat(rev(sw),[back,[23.35,63.02],supply]),'원두·우유·컵 운반','cart',.85)
   route=[...base,prep,supply];stay('stock','F2 보충',N,'crate',10);break
  case 'BREW':case 'REMAKE':{
   let dr=j.brew===210,ix=+(j.station==="B")
   if(id==='REMAKE')a.go([...base,prep,wash],'I2 재제조').stay(7,'bow','폐기',N).go([prep,counter])
   let station=dr?[21.58,62.08]:[20.09+ix*.494,62.08]
   if(floor)a.go(base)
   a.go([[20.98+ix*.29,62.14]],'원두').stay(11,'guide','분쇄',S,'port')
   a.go([station],'제조').stay(j.brew*.55,'stock',dr?'드립 추출':'에스프레소 추출',S,'cup')
   if(!dr&&j.brew>90)a.go([counter,prep,[20.7,63.04]],'제빙기').stay(6,'guide','얼음',N,'cup').go([prep,counter,station])
   a.until(end-9,'guide',dr?'드립 마무리':'우유·마무리',S,'cup').go([deliver],'픽업대 전달','cup')
   stay('guide','픽업대 서빙',S,'tray',3)
   route=floor?base:[deliver];break}
  case 'SERVE':walk([...base,deliver]);stay('guide','진동벨 호출·서빙',S,'tray',3);break
  case 'F10':walk(toFloor.concat([ret]));a.stay(30,'stock','반납 8개',N).go([[18,59.76],...rev(through),prep,wash],'세척실','tray')
   route=[...base,prep,wash];stay('stock','F10 식기세척',N,'cup',6);break
  case 'I3':case 'I5':case 'I6':walk(base.concat([[18.89,62.10]]));stay('bow','금액 확인·사과',S);break
  default:{
   let r=j.at?approach(j.at,true):[[17.27,59.64]],pos=r[r.length-1],dest=j.at?.at||[18,60]
   let f=[dest[0]-pos[0],dest[1]-pos[1]]
   if(id==='D8')a.go(toFloor.concat([pick]),'D8 픽업').stay(4,'guide','음료 받기',N,'tray').go([aisle],'D8','tray')
   if(id==='D8'){route=toFloor.concat(r);a.go(r,id,'tray')}else walk(toFloor.concat(r),id)
   if(id==='F9'){
    if(!j.bring)a.stay(30,'bow','잔 모으기',f,'tray')
    a.stay(30,'bow','탁자 닦기',f,'cloth')
    if(!j.bring){a.go(rev(r).concat([aisle,ret]),'반납','tray').stay(4,'guide','세척 대기',N);route=toFloor}
   }else if(id==='H2')a.stay(60,'bow','깨진 잔 수거',f,'cloth').until(end-13,'stock','파편 쓸기',f,'mop')
   else stay(id==='K5'?'guide':'bow',({I7:'창가 안내',D8:'휠체어석 전달',H1:'음료 닦기',H5:'분실물 수거',K5:'영업 종료 안내'})[id]||id,f,id==='H1'?'mop':'tray',16)
  }}
  a.go(rev(route).concat([b]),'일자리 복귀',carry)
  a.until(end,'idle','업무 대기',S)
  // Keep the reservation boundary exact after a long return trip.
  if(a.t>end){let k=(end-start)/(a.t-start);for(let v of a.a.slice(seg)){v[0]=start+(v[0]-start)*k;v[1]=start+(v[1]-start)*k}a.t=end}
 }
 for(let i=0;i<5;i++){
  const lockerPath=[[8.15,67.43],[8.18,68.16+.58*i]]
  const b=home[i],inAt=roster[i][0]*60,outAt=roster[i][1]*60
  let a=new Person('C-0'+(i+1),inAt-900+i*4,freight,{role:roles[i],staff:i,v:1.3}),path=[freight,[5.25,64.66],...sw,...lockerPath]
  a.go(path,'B1 출근').stay(300,'idle','B1 탈의',E)
  const homePath=[...rev(lockerPath),...rev(sw),...rev(rear),...(i===4?[pass,side]:[]),b]
  a.until(inAt-28,'idle','근무 준비',E,'phone').go(homePath,'출근')
  let jn=0
  function standby(until){
   while(until-a.t>180){
    let n=(i+jn++)%4,d=min(until-a.t,180+120*rd())
    a.stay(d,['bow','guide','stock','idle'][n],'G5 '+['닦기','잔 닦기','선반 정리','메뉴 정리'][n],i===4?W:S,['cloth','cup','','note'][n])
   }
   a.until(until,i===3?'guide':'idle',roles[i],i===4?W:S)
  }
  for(let j of jobs.filter(q=>q.who===i).sort((u,v)=>u.start-v.start)){standby(j.start);applyWork(a,j)}
  if(outAt>72000){
   standby(max(a.t,72000))
   if(i===4||i===1){
    a.go((i===4?[aisle]:through).concat([[9.1,59.5]]),'F13 청소').stay(489,'bow','탁자·의자 정돈',N,'cloth')
    for(let n=0;n<4;n++)a.go([[5,59.61],[17.54,59.61]],'바닥 청소','mop',.39)
    a.go([side,pass,counter,prep,supply],'폐기물').until(outAt-354,'stock','포장·분리',N,'crate')
    a.go([[23.35,63],back,[5.25,64.66],freight],'F8 폐기','cart').stay(24,'guide','화물 EV',N)
    a.go(path,'탈의실')
   }else{
    a.go([counter,[20.34,62.11]],'F13').until(outAt-351,'stock','F13 기계 세척',S,'cloth').go(rear,'점검')
    a.stay(300,'idle','B6 최종 확인',S,'note').go(sw.concat(lockerPath))
   }
  }else{standby(outAt);a.go(rev(homePath),'퇴근')}
  a.stay(300,'idle','B3 탈의',E).go(rev(path),'B3 퇴근')
 }
 // Common shift and incoming freight.
 let loader=new Person('SW-01',34200,freight,{staff:5,role:'입고',v:.85})
 for(let i=0;i<3;i++){
   let r=[[5.25,64.7],...sw,...stockWay]
   loader.go(r,'F7 입고','cart').stay(336,'stock','F7 적재',N,'crate').go(rev(r).concat([freight]),'빈 카트','cart')
 }
 for(let i=0;i<3;i++){
  let a=new Person('WC-'+i,(676+i*206)*60,supply,{staff:6,role:'미화',v:1.3}),path=[[23.35,63.02],back,[12.8,64.68],[12.8,63.92]]
  a.go(path,'E5 소모품','crate').stay(120,'stock','E5 보충',S,'crate')
  const start=free('family',a.t,182);reserve('family',start,start+182)
  a.until(start,'idle','사용 중',S).stay(180,'off','E4 청소',S)
  marks.push({t:start,end:a.t,p:[13.53,64]});a.go(rev(path).concat([supply]),'복귀')
 }
 for(let i=0;i<2;i++){
  let b=new Person('B-0'+(i+1),(i?1019.76:690)*60,[71.18,61.1],{staff:7+i,role:i?'바 야간':'티 라운지',v:1.3})
  b.go([[70.1,61.11],[68.46+i*.63,61.11]],'바 교대').until(i?61200:61186,'guide',i?'인계받기':'티 라운지',i?W:S,'cup')
  if(!i)b.stay(14,'guide','교대',E,'note').go([[71.18,61.11]],'퇴근')
  else b.until(82800,'stock','칵테일 바',S,'cup')
 }
 if(!agents.some(a=>a.a.some(v=>v[5].includes('C11'))))visit(70320)
 const api={agents,events,jobs,holds,orders,dishes,seats,stains,marks,roster,visits,loss,options}
 // Peak and idle transitions are derived from real seat occupancy.
 // Breakage reduces actual stock. Only a replacement from the back shelf restores service quantity.
 api.balance=(seconds=43200)=>{
  let broken=events.filter(e=>e.id==='H3'&&e.t<=seconds).length
  let onFloor=90,reserve=90
  return {broken,drinkingVessels:onFloor-broken,spare:reserve,returned:seconds>=72800?0:retLog.reduce((n,[t,q])=>n+(t<=seconds?q:0),0)}
 }
 const traffic=[],peak=t=>traffic.find(o=>t>=o.t&&t<o.t+60)
 for(let t=37800;t<72000;t+=60){
  const count=orders.reduce((n,o)=>n+(o.arrival<=t&&t<o.left?o.chairs.length:0),0)
  const queue=orders.filter(o=>o.arrival<t&&o.paid>t).length
  traffic.push({t,count,queue})
  if(count>=42)log(t,'G1','홀',count)
  if(queue>=5)log(t,'G2','매니저',queue)
  if(count===0)log(t,'G6','매니저','조기 휴게')
 }
 api.traffic=traffic
 let incident=null
 const staffZones=[[18.87,62.12],[19.46,62.12],[20.09,62.12],[20.59,62.12],[21.12,62.12],[21.62,62.12]]
 api.signal=(kind,t=43200)=>{
  if(!kind){incident=null;return}
  const paths=[]
  let rows=agents.map(a=>a.at(t)).filter(a=>a&&a.mode!=='off')
  for(let v of rows){
   const a=new Person(v.id,t,[v.x,v.y],{staff:v.who.staff,role:v.who.role,kid:v.who.kid,wheel:v.who.wheel,serial:v.who.serial})
   agents.pop()
   if(kind==='fire'){
    let r=[],x=v.x,y=v.y
    if(x>50)r=[[65.2,61.1],[64.9,62.3],[64.9,64.65],[58.94,64.65],[58.94,65.61]]
    else{
     if(y<63.82){
      if(y>61.67&&x>18.4&&x<=23.91)r=y>62.62?[[23.35,63.02],back]:rear
      else if(x>=21.5)r=[entry,[25.13,61.81],hall]
      else r=[...(v.seat?rev(approach(v.seat)):jEscape(v)),[15.1,59.62],[15.1,63.8],[15.1,64.66]]
     }else if(y>65.63)r=x<9?[[8.04,67.2],rest,west]:[origin]
     r.push([21.24,64.65],[21.24,65.58])
    }
    if(a.staff===0)a.stay(5,'guide','J3 대피 안내',S)
    if(a.staff===1&&v.x>18.43&&v.y>61.65&&v.y<62.6){a.go([counter,prep,[18.84,63.03]],'J1 K급 확인').stay(3,'guide','J1 K급 확인',W);r=[prep,[23.35,63.02],back,[21.24,64.65],[21.24,65.58]]}
    a.go(r,'J2 대피','',1.5)
    if(a.wheel)a.stay(3600,'sit','J4 구조 대기',S)
   }else if(kind==='medical'){
    if(v===rows[0])a.stay(600,'bow','J5 환자',N)
    else if(a.staff===2)a.go([...through,[rows[0].x,59.57]],'J5 환자 곁').stay(600,'bow','J5 응급조치',N)
    else if(a.staff===3)a.go([...rear,origin],'J5 구조 안내').stay(600,'guide','J5 구급대',E)
    else a.stay(600,'idle',a.staff===0?'J5 119':'J6 대기',N,a.staff===0?'phone':'')
   }else a.stay(180,v.seat?'sit':'idle','J7 정전',v.dir,'',v.seat)
   paths.push(a)
  }
  incident={t,kind,paths};log(t,kind==='fire'?'J1':kind==='medical'?'J5':'J7','관리자')
 }
 function jEscape(v){if(v.y>=60.6&&v.x>14.54&&v.x<17.55)return [[v.x<16.6?15.18:17.54,v.y],[v.x<16.6?15.18:17.54,59.64]];return [[v.x,59.64]]}
 // Resolve contention in narrow work bays without translating chairs or widening circulation.
 // A booked customer, an active cook and a seated party take precedence over a helper.
 // Where two routes meet, use only free points on the same side of any intervening fixture.
 const blockers=[]
 for(let it of D.furniture||D.items||[]){
  if(['zone','guide','sign','exitsign','tablet','ledge'].includes(it.kind))continue
  let [x,y]=it.center,[w,d]=it.size
  if(x>41)continue
  blockers.push(it.box||[x-w*.5,y-d*.5,x+w*.5,y+d*.5])
 }
 for(let wall of D.walls||[]){
  if(wall.kind==='door')continue
  let [x,y]=wall.a,[u,v]=wall.b
  if(min(x,u)>41)continue
  blockers.push([min(x,u),min(y,v),max(x,u),max(y,v)])
 }
 function clear25(x,y,u,v){
  if(u<3.95||v<57.95||u>41||v>75)return false
  for(let a of blockers){
   if(u<a[2]+.14&&u>a[0]-.14&&v<a[3]+.14&&v>a[1]-.14)return false
   if(a[0]>max(x,u)||a[1]>max(y,v)||a[2]<min(x,u)||a[3]<min(y,v))continue
   const dx=(u-x)||1e-8,dy=(v-y)||1e-8,x0=(a[0]-x)/dx,x1=(a[2]-x)/dx,y0=(a[1]-y)/dy,y1=(a[3]-y)/dy
   if(max(.01,min(x0,x1),min(y0,y1))<=min(1,max(x0,x1),max(y0,y1)))return false
  }
  return true
 }
 const skirts=[.235,.41,.52,.66,.84,1.02,1.26].flatMap(d=>Array.from({length:16},(_,j)=>[Math.cos(j*Math.PI/8)*d,Math.sin(j*Math.PI/8)*d]))
 function dispatch(rows,t){
  const ordered=rows.slice().sort((u,v)=>priority(u)-priority(v)||u.id.localeCompare(v.id))
  const used=[]
  function priority(r){return r.mode==='sit'?0:r.mode==='walk'?4:r.label.startsWith('G5')||roles.includes(r.label)||r.label==='업무 대기'?3:1}
  for(let v of ordered){
   if(v.mode==='sit'&&v.seat?.parent?.startsWith('C-STOOL'))v.y+=.145
   const x=v.x,y=v.y,points=[],moving=v.mode==='walk'
   const ok=(x,y)=>!used.some(u=>Math.abs(u.x-x)<.418&&Math.abs(u.y-y)<.418&&(x-u.x)**2+(y-u.y)**2<(moving?.38:.404)**2)
   if(v.mode!=='sit'&&!ok(x,y)){
    if(x>=18.38&&x<21.91&&y>61.75&&y<62.51){
     if(moving)points.push([x,61.92],[x,62.31])
     points.push(...staffZones,[17.64,62.12])
    }else if(x>=17.79&&x<21.56&&y>=60.48&&y<61.2){
     points.push([18.04,60.78],[18.85,60.78],[19.55,60.78],[20.12,60.78],[20.73,60.78],[17.55,60.68])
    }else if(x>21.95&&x<24&&y>60.92&&y<62.3)points.push([22.2,61.69],[22.89,61.8],[23.44,61.8])
    else if(x>18.74&&x<23.91&&y>62.72&&y<63.29)for(let n=0;n<10;n++)points.push([19.04+n*.486,62.98])
    else if(x>25.97&&x<29.2&&y>=64.67&&y<=74.93){
      for(let n=0;n<30;n++)points.push([26.68+n%5*.454,Math.max(64.48,Math.min(72.4,y-.836))+Math.floor(n/5)*.442])
    }else if(x>14&&x<17.85&&y>59.18&&y<=60.72)for(let n=0;n<9;n++)points.push([13.84+n*.452,60.14])
    else if(y>59.1&&y<60.03&&x>4.4&&x<21)points.push([x,59.32],[x,59.89],[x-.42,59.62],[x+.42,59.62])
    else if(y>64.07&&y<65.36)points.push([x,64.29],[x,64.73],[x,65.16],[x+.44,64.64],[x-.44,64.64])
    else if(x>7.96&&x<8.56&&y>67.5)for(let n=0;n<7;n++)points.push([8.09,68+n*.475])
    else if(x>=5&&x<=8&&y>65.66&&y<67.21)points.push([6.49,66.79],[7.08,66.79],[7.48,66.52])
    else if(x>17.2&&x<17.8&&y>=60.5&&y<=62.62)points.push([17.56,60.55],[17.56,61.18],[17.56,62.32])
    let best=moving?.81:1.32
    for(let p of points){let d=hypot(p[0]-x,p[1]-y);if(d<best&&ok(...p)&&clear25(x,y,...p)){best=d;v.x=p[0];v.y=p[1]}}
    if(v.x===x&&v.y===y)for(let [dx,dy] of skirts){
      if(moving&&hypot(dx,dy)>1.05)break
      if(ok(x+dx,y+dy)&&clear25(x,y,x+dx,y+dy)){v.x=x+dx;v.y=y+dy;break}
    }
   }
   used.push(v)
  }
  return rows
 }

 api.sample=t=>{
  let list=[]
  if(incident&&t>=incident.t+(incident.kind==='fire'?86400:incident.kind==='medical'?600:180))incident=null
  for(let a of incident?incident.paths:agents){
   if(t<a.first||t>=a.t)continue
   let p=a.at(t)
   if(p&&p.mode!=='off'){
    if(p.who.staff!=null&&p.label.startsWith('G5')){
      const f=traffic[Math.floor((t-37800)/60)]
      if(f?.count>=42){p.label='G1 피크 정리';p.mode='bow';p.item='cloth'}
      else if(f?.queue>=5){p.label='G2 주문 보조';p.mode='guide';p.item='card'}
      else if(f?.count===0){p.label='G6 조기 휴게';p.mode='idle';p.item='phone'}
    }
    if(p.mode==='walk'&&p.y>59.18&&p.y<59.87)for(let z of stains)if(t>z.from&&t<z.to&&dist([p.x,p.y],z.p)<1)p.y+=.26
    list.push(p)
   }
  }
  return dispatch(list,t)
 }
 api.incident=()=>incident?.kind||null
 api.snapshot=(minute)=>api.sample(minute*60).map(({who,seat,...v})=>({...v,seat:seat?.id}))
 return api
}

// Only the active floor owns these figures. Keep the common a24 rig and all other floors intact.
 const cafe=CafeDay25(D),crew=new T.Group(),faces=new Map(),pool25=new Map(),tmp25=new T.Object3D(),tint25=new T.Color()
 root.add(crew);crew.name='16F · 운영';crew.userData.live11=true
 const bits=[]
 function sprites(geometry,cap){
  const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.78}),cap)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.frustumCulled=false
  m.userData.live11=true;m.name='16F · 운영 소품 '+bits.length;crew.add(m);bits.push(m);return m
 }
 const box25=sprites(new T.BoxGeometry(),780),soft25=sprites(new T.SphereGeometry(1,5,4),900),jar25=sprites(new T.CylinderGeometry(1,.86,1,10),460)
 const farSoft25=new T.OctahedronGeometry(1),nearSoft25=soft25.geometry
 function part25(m,x,y,z,w,d,l,c,a=0,tilt=0){
  if(m.count>=m.instanceMatrix.count)return
  tmp25.position.set(x,h+z,-y)
  tmp25.rotation.set(tilt,a,0,'YXZ');tmp25.scale.set(w,l,d);tmp25.updateMatrix()
  m.setMatrixAt(m.count,tmp25.matrix)
  const old=T.ColorManagement.legacyMode;T.ColorManagement.legacyMode=false
  if(typeof c==='string')tint25.set(c);else tint25.setHex(c)
  T.ColorManagement.legacyMode=old
  m.setColorAt(m.count++,tint25)
 }
 const tea25=(x,y,z,c=0xf8f0dc)=>{
  part25(jar25,x,y,z+.042,.045,.045,.083,c);part25(jar25,x,y,z+.084,.038,.038,.003,0x74452c)
  part25(soft25,x+.044,y,z+.05,.019,.007,.024,c)
 }
 let cameraX25=0,cameraY25=0,camera25=null,span25=40,faceReady=false,stamp25=0,hidden25=false,t25=43200,onAlarm=false
 const names25=['매니저','바리스타','바리스타','계산','홀','입고','미화','티','바']
 const Model=globalThis.Model21
 if(Model)Model.ready21().then(()=>{faceReady=true;stamp25++;if(!hidden25)drawPeople(t25,true)}).catch(()=>{})
 const body25=(a)=>{
  const i=a.staff
  if(i==null)return Model.guest(a.serial||1)
  if(i===6)return Model.staff[0]
  let base=Model.profile22(Model.staff[5],i),sage=i===0?0xd8cbb3:0x8fa68a
  return {...base,face:5,staff:true,portrait:[15,18,24,31,38,44,20,30,36][i],glove22:0,haircut:['bun','pony','fringe','bob','bun','cap','cap','bun','fringe'][i],male:+(i===1||i===4||i===8),height:[1.67,1.77,1.63,1.66,1.78,1.71,1.61,1.64,1.76][i],width:i===1||i===4||i===8?1.08:1,cut:i===0?'vest':'apron',skirt:0,name:names25[i],coat:i>=7?(i===7?0xd6c6ab:0x263639):i===0?0x8fa68a:sage,sleeve:i>=7?(i===7?0xf5eddf:0x222534):sage,inner:sage,leg:i>=7?0x24242a:0x4a5240}
 }
 function free25(o){o.removeFromParent();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})}
 function exact(a,st,level){
  const key=a.id+':'+level+':'+stamp25
  let o=pool25.get(key)
  if(!o){
   o=Model.figure(st,level)
   o.traverse(m=>{
    m.userData.live11=true
    if(!m.isMesh)return
    m.castShadow=m.receiveShadow=false
    if(a.staff!=null){
     const c=m.geometry.attributes.color,v=new T.Color(0x7e6252).convertSRGBToLinear(),u=new T.Color(0xd8cbb3).convertSRGBToLinear()
     if(c&&a.staff>0&&a.staff<5)for(let i=0;i<c.count;i++)if(abs(c.getX(i)-v.r)+abs(c.getY(i)-v.g)+abs(c.getZ(i)-v.b)<.015)c.setXYZ(i,u.r,u.g,u.b)
     if(faces.has(a.id)&&m.material.map){
      let canvas=m.material.map.image,ctx=canvas.getContext('2d');ctx.drawImage(faces.get(a.id),0,0,canvas.width,canvas.height)
      ctx.fillStyle='white';ctx.fillRect(0,442,18,22);m.material.map.needsUpdate=true
     }
    }
   })
   o.name='16F · '+a.id;o.userData.slot='fullbody/16F/'+a.id;crew.add(o);pool25.set(key,o)
  }
  o.visible=true;o.userData.seen=t25;return o
 }
 async function setPortrait(id,url){
  if(!D.people.includes('fullbody/16F/'+id))throw Error('Unknown 16F slot '+id)
  let im=new Image();im.src=url;await im.decode();faces.set(id,im);stamp25++;drawPeople(t25,true)
 }
 function hidePeople(hide=true){hidden25=hide;crew.visible=!hide;if(!hide)drawPeople(t25,true)}
 const wingDoor=D.walls.filter(w=>['C-IN','CK-IN','C-STAFF','CK-OUT','SW-IN','SW-STORE','WC-W','K1-OUT','R-IN'].includes(w.id)).map(w=>[w.id,(w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2])
 const usedDoors=new Set()
 function liveDoors(rows){
  for(let [id,x,y]of wingDoor){
   if(service.alarm&&['C-IN','R-IN'].includes(id))continue
   let v=0
   for(let r of rows)if(r.mode==='walk')v=max(v,min(1,(1.37-hypot(x-r.x,y-r.y))*1.85))
   if(v>0||usedDoors.has(id)){setDoor(id,v);if(v)usedDoors.add(id);else usedDoors.delete(id)}
  }
 }
 // Bodies on distant tables share three instance streams. Within reach, use the articulated figure.
 // The shared far rig starts the trouser mesh at 91% of the thigh. Bridge hip to knee in local rig space.
 const hip25=new T.Vector3(),knee25=new T.Vector3(),up25=new T.Vector3(0,1,0),axis25=new T.Vector3()
 function trousers25(o,st,sc){
  const body=o.userData.parts
  if(!body||st.skirt)return
  o.updateMatrix()
  for(let j=0;j<2;j++){
   hip25.copy(body.hips);hip25.x+=(j?72:-72);hip25.applyMatrix4(o.matrix)
   knee25.copy(body.hips).add(body.knees[j]).applyMatrix4(o.matrix)
   const length=hip25.distanceTo(knee25)
   if(!Number.isFinite(length)||length<=0)continue
   axis25.subVectors(hip25,knee25).normalize()
   tmp25.quaternion.setFromUnitVectors(up25,axis25)
   tmp25.position.lerpVectors(hip25,knee25,.5)
   tmp25.scale.set(.07*sc*st.width,length+.012,.078*sc)
   tmp25.updateMatrix()
   jar25.setMatrixAt(jar25.count,tmp25.matrix)
   const old=T.ColorManagement.legacyMode;T.ColorManagement.legacyMode=false
   jar25.setColorAt(jar25.count++,tint25.set(st.leg));T.ColorManagement.legacyMode=old
  }
 }
 const inHand25=new Map()
 function actor25(r,t,lod,refresh){
  const eye25=camera25.isPerspectiveCamera,a=r.who,st=body25(a),si=r.mode==='sit'||!!a.wheel,walk=r.mode==='walk',f=hypot(...r.dir)||1,dx=r.dir[0]/f,dy=r.dir[1]/f,
   angle=atan2(dx,-dy),x=r.x,y=r.y,z=si?(r.seat?.at?.[2]||.45):0,sc=a.kid?.72:1,
   cycle=walk?r.elapsed*(a.v/1.28):t+(a.serial||a.staff||0)*.621,lean=sin(cycle*5.512),hip=si?z:.845*sc
  const local=(m,X,Y,Z,w,d,l,c,tilt=0)=>part25(m,x+(-dy*X+dx*Y)*sc,y+(dx*X+dy*Y)*sc,Z,w*sc,d*sc,l*sc,c,angle,tilt)
  // Move the very cup on this person's saucer to the mouth and return it. Coordinates are in the chair frame.
  const sip=si&&r.seat?.put&&r.label.startsWith('D')&&r.label!=='D3 일행 대기'&&r.elapsed>3?(r.elapsed+(a.serial%7)*2.69)%26:99
  let drink=null
  if(sip<4.6&&r.elapsed>7&&(eye25||span25<14)){
   const [tx,ty,tz]=r.seat.put,k=.5-.5*cos(PI*min(1,sip/1.62,(4.6-sip)/1.62)),elbow=sin(PI*k)*.062
   const ax=tx*(1-k)+(x+dx*.162*sc-dy*.024*sc)*k,ay=ty*(1-k)+(y+dy*.162*sc+dx*.024*sc)*k
   const az=(tz+.013)*(1-k)+(z+.575*st.height/1.66*sc)*k+elbow
   inHand25.set(r.id,[ax,ay,az])
   drink=[max(.034,-dy*(ax-x)+dx*(ay-y)+.064),dx*(ax-x)+dy*(ay-y),az+.042]
  }
  if(lod<3&&faceReady){
   let o=exact(a,st,lod),u=o.userData
   o.scale.set(sc*st.width*.001,sc*st.height/1577,sc*.001)
   o.position.set(x,h+(si?z-st.height*.276*sc:.017),-y)
   o.rotation.y=angle+(si&&r.label.includes('대화')?.16*sin(t*.8+(a.serial||0)):0)
   if(u.mode25!==r.mode||u.item25!==r.item||u.last25==null||abs(t-u.last25)>=(lod===1?.075:.15)){
    u.mode25=r.mode;u.item25=r.item;u.last25=t;u.manner21=(a.serial||0)%5
    u.update(r.mode,cycle)
    if(drink){
     const arm=u.arms.find(v=>v.s===1)
     const reach=new T.Vector3(drink[0]*1000/(sc*st.width),((drink[2]-z)/(sc*st.height)+.276)*1577,drink[1]*1000/sc)
     arm.move(new T.Vector3(186,1270,0),new T.Vector3(231,Math.min(1195,reach.y-88),Math.max(153,reach.z*.56)),reach)
     arm.hand.position.copy(reach);o.children[0].geometry.userData.refresh()
    }
    if(!si&&['tray','cup','port','crate','cart','cloth','card','phone'].includes(r.item)){
     const hold=['cart','crate','tray'].includes(r.item),Y=r.item==='cart'?884:r.item==='tray'?992:1045
     for(const arm of u.arms)if(arm.s===1||hold){
      let s=arm.s,hand=new T.Vector3(s*(hold?164:133),Y,hold?352:306)
      arm.move(new T.Vector3(s*186,1270,0),new T.Vector3(s*224,1007,125),hand)
      arm.hand.position.copy(hand)
     }
     o.children[0].geometry.userData.refresh()
    }
   }
   if(lod===2)trousers25(o,st,sc)
  }else{
   const sc2=st.height/1.67*sc,b0=si?hip+.12*sc:hip
   local(soft25,0,0,b0+.273*sc2,.196,.13,.356,st.coat)
   local(soft25,0,.014,b0+.695*sc2,.108,.114,.142,0xf0c8aa)
   local(soft25,0,-.035,b0+.758*sc2,.119,.112,.111,st.hairCol)
   if(camera25.isPerspectiveCamera||span25<9)for(const e of [-1,1])local(soft25,e*.035,.123,b0+.712*sc2,.011,.008,.01,st.hairCol)
   if(eye25||span25<23)local(soft25,0,-.095,b0+.644*sc2,.104,.064,.107,st.hairCol)
   for(let k of [-1,1]){
    local(soft25,k*.191,.06,b0+.273*sc2,.059,.065,.27,st.sleeve,si?-.45:walk?lean*k*.44:0)
    if(eye25||span25<20)local(soft25,k*.179,.152,b0+.043*sc2,.041,.045,.066,0xf0c8aa)
    if(si){local(soft25,k*.09,.15,hip+.074,.083,.246,.084,st.leg);local(soft25,k*.086,.317,hip-.146,.064,.075,.228,st.leg)}
    else local(soft25,k*.088,walk?lean*k*.114:0,.475*sc,.084,.09,.46,st.leg,walk?-lean*k*.26:0)
    if(eye25||span25<20)local(soft25,k*.085,si?.356:walk?.07+lean*k*.23:.07,si?max(.055,hip-.39*sc):.061,.075,.137,.047,st.shoe)
   }
  }
  if(!camera25.isPerspectiveCamera&&span25>22)return;const Y=st.height/1.577*sc
  if(r.item==='tray'||r.item==='crate'||r.item==='cart'){
   const cart=r.item==='cart',crate=r.item==='crate',z=cart?.24:crate?Y*.925:Y
   local(box25,0,cart?.655:.389,z,.43,cart?.557:.289,crate?.268:.028,crate?0xbc895d:0x795337)
   if(cart){local(box25,0,.371,.554,.395,.023,.662,0x5a6466);local(box25,0,.655,.393,.446,.467,.29,0xad865e)
    for(let s of [-1,1])for(let k of [.47,.845])local(jar25,s*.173,k,.123,.051,.051,.218,0x37353a)}
   else if(!crate)tea25(x+dx*.4,y+dy*.4,z+.013)
  }else if(['cup','port'].includes(r.item)&&!si)tea25(x+dx*.30-dy*.124,y+dy*.30+dx*.124,1.015*Y)
  else if(r.item==='card'||r.item==='phone'||r.item==='note'||r.item==='bell')local(box25,.119,.286,si?hip+.318:1.068*Y,.078,.015,.133,0x2b3131,-.5)
  else if(r.item==='mop'){local(jar25,.108,.3,.653,.015,.015,1.321,0x959693);local(box25,.108,.3,.047,.36,.134,.059,0x597067)}
  else if(r.item==='lunch'){local(box25,0,.517,.759,.385,.259,.024,0x948675);local(jar25,0,.519,.803,.08,.08,.078,0xfffef0)}
  if(r.item==='cloth')local(box25,.112,.345,.916+.07*sin(t*3),.183,.141,.022,0x8eb7b8)
  if(a.wheel||a.buggy){
   for(let s of [-1,1])local(soft25,s*.269,a.buggy?.589:0,.264,.037,.255,.255,0x292b2d)
   local(box25,0,a.buggy?.612:0,.46,.478,.468,.067,0x464c56);local(box25,0,a.buggy?.443:-.21,.711,.487,.057,.484,0x535962)
  }
 }
 function drawPeople(t,refresh=false){
  if(!camera25||hidden25||!Model)return
  t25=t
  const eye=camera25.isPerspectiveCamera,rows=cafe.sample(t)
  U.emergency25.value=cafe.incident()==="power"?.15:1;liveDoors(rows)
  changeSeats25(rows,t);inHand25.clear()
  for(let o of pool25.values())o.visible=false
  for(let m of bits)m.count=0
  soft25.geometry=!eye&&span25>24?farSoft25:nearSoft25
  let candidates=[]
  for(let r of rows){
   if(eye&&cameraX25<9&&cameraY25>65.6&&r.x>9.5)continue
   if(eye&&cameraX25>18.48&&cameraX25<23.92&&cameraY25>62.64&&cameraY25<63.75&&!(r.x>18&&r.x<24.3&&r.y>62&&r.y<64.9))continue
   if(eye&&cameraY25<63.74&&cameraX25<23.93&&r.x>28)continue
   if(!fr.intersectsSphere(sp.set(tmp25.position.set(r.x,h+.87,-r.y),1.055)))continue
   let d=hypot(cameraX25-r.x,cameraY25-r.y)
   let score=d
   if(eye){
    const c=tmp25.position.set(r.x,h+(r.mode==='sit'?1.073:1.34),-r.y).applyMatrix4(pvm)
    score+=c.z< -1||c.z>1?20:Math.max(0,abs(c.x)-.57)*4
   }
   candidates.push([r,d,score])
  }
  candidates.sort((a,b)=>a[2]-b[2])
  for(let [i,[r,d]]of candidates.entries()){
   const lod=eye?(d<4.98&&i<4?1:d<10.4&&i<7?2:3):(span25<5.2&&i<5?1:span25<9.8&&i<11?2:3)
   actor25(r,t,lod,refresh)
  }
  if(eye||span25<18)for(let v of cafe.dishes)if(v.from<=t&&v.to>t&&v.at){
   const [x,y,z]=v.at
   if(!fr.intersectsSphere(sp.set(tmp25.position.set(x,h+z,-y),.43)))continue
   part25(jar25,x,y,z+.007,.071,.071,.009,0xf9eee2);tea25(...(inHand25.get('G'+v.g+'-'+v.i)||[x,y,z+.013]),v.g%3===0?0x869e90:0xf9f5ee)
   if(v.kind==='laptop'){part25(box25,x+.18,y,z+.011,.276,.19,.014,0xacb2be);part25(box25,x+.18,y-.087,z+.113,.276,.016,.203,0x58646e)}
  }
  const stock25=cafe.balance(t)
  if((eye||span25<12)&&fr.intersectsSphere(sp.set(tmp25.position.set(18.05,h+.84,-61.43),.44))){
   for(let j=0;j<min(8,stock25.returned);j++){
    const u=18.05+(j%4-1.5)*.118,v=61.445+(Math.floor(j/4)-.5)*.152
    tea25(u,v,.751,j%3===0?0x869e90:0xf9f5ee)
   }
  }
  for(let v of cafe.stains)if(v.from<=t&&v.to>t)part25(soft25,v.p[0],v.p[1],.012,.224,.143,.004,0xb48a59)
  for(let v of cafe.marks)if(v.t<=t&&v.end>t)part25(box25,...v.p,.232,.254,.14,.439,0xf6ba39)
  for(let m of bits){m.visible=!!m.count;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  for(let [key,o] of pool25)if(!o.visible&&(pool25.size>20||abs(t-o.userData.seen)>24)){free25(o);pool25.delete(key)}
  stats.live=rows.length;stats.inView=candidates.length
 }
 function tickCast(minute){
  let t=minute*60
  if(service.alarm!==onAlarm){onAlarm=service.alarm;cafe.signal(onAlarm?'fire':null,t)}
  if(abs(t-t25)>.031)drawPeople(t)
 }


 function item(o){
  const [x,y]=o.center,[w,d,H]=o.size,i=o.index,k=o.kind
  frame(x,y);zone=o.area
  if(k==='zone')return
  stats.placed++
  if(k==='exitsign'||k==='guide'||k==='fire'){safetyFixture(o);return}
  if(!['sign','tablet','ledge'].includes(k))C.obstacle(x,y,w,d)
  if(k==='chair'||k==='staffchair'||k==='stool')chair(o)
  else if(k==='table')table(o)
  else if(k==='sofa'||k==='bench')sofa(o)
  else if(k==='counter'||i===42)counter(o)
  else if(k==='equip'||k==='shelf'||k==='locker'||k==='pass')equip(o)
  else if(k==='tablet')pos(0,0,.65,.53)
  else if(k==='kiosk'){
   b(0,0,.024,.44,.381,.057,iron,7);b(0,0,.08,.244,.125,.742,brass,2)
   b(0,0,.821,.432,.101,.632,ink,0,0,.12);b(0,-.057,.85,.387,.014,.559,'#496662',5,0,.12)
   plaque('주 문',0,-.105,1.12,.296,.115,sand,velvet)
  }else if(k==='ledge'){
   frame()
   if(o.pts){
    extrude(o.pts,1.01,.04,honey,1)
    for(let i=1;i<o.pts.length/2;i++){
     let [x,y]=o.pts[i-1],[u,v]=o.pts[i]
     rod(x,y,1.023,u,v,1.023,.008,edge)
    }
   }else{b(x,y,1.01,w,d,.04,honey,1);b(x,y+d*.5-.004,1.01,w,.009,.02,brass,2)}
   for(let s=0;s<12;s++)b((zone==='C'?6.52:60.34)+s*1.151,57.859,.818,.026,.108,.195,brass,2)
  }else if(k==='wc'){
   let j=i%4,t=i<4?1:-1
   if(j===0){
    b(0,-.297,.062,.398,.138,.72,white);orb(0,.035,.282,.211,.291,.166,white)
    b(0,.054,.417,.36,.382,.025,'#DBDEDC',4)
    for(let a of [-1,1]){rod(a*.224,-.32,.71,a*.224,.31,.71,.016,metal,7);rod(a*.224,-.32,.566,a*.224,-.32,.71,.016,metal,7)}
   }else if(j===1){frame(x,y,t*PI/2);b(0,0,.682,.589,.52,.089,white);sink(0,0,.769,.546,.496);b(0,.243,.991,.538,.02,.762,'#CBD9D8',7)}
   else if(j===2){b(0,0,.783,.379,.63,.081,white);pad(0,0,.865,.331,.576,.057,.05,'#EDD6BC')}
   else{b(0,0,.766,w,d,.171,white);b(-t*.046,0,.777,.02,.109,.107,'#B04432')}
  }else if(k==='sign'){
   frame(x,y,w<d?-PI/2:0)
   b(0,0,2.48,max(w,d),.084,.366,i===10?velvet:navy)
   for(let a of [2.49,2.812])b(0,0,a,max(w,d),.104,.017,brass,2)
   plaque(i===10?'전망 바':'전 망   레 스 토 랑',0,-.055,2.67,max(w,d)*.823,.202,edge,i===10?velvet:navy)
  }else if(k==='bin'){
   frame(x,y,w>d?0:x<40?PI/2:-PI/2);let W=max(w,d)
   b(0,0,.058,W,min(w,d),.712,iron,7)
   for(let s=-1;s<=1;s++){b(s*W/3,0,.77,W/3-.012,.401,.016,metal,7);b(s*W/3,0,.786,.147,.18,.009,ink)}
  }
 }
 for(let w of D.walls.concat(D.joins))wall(w)
 for(let o of F)item(o)
 prepStock();perimeter();lighting();signage25()
 for(let [key,d] of ledger){
  const mesh=new T.Mesh(geometry(d),key==='glass'||key==='panes'?clear:solid)
  d.mesh=mesh;mesh.name='A25 · '+key;root.add(mesh);batches.push([mesh,key])
 }
 for(let [key,o]of protos){
  let m=new T.InstancedMesh(o.meshes[0],solid,o.poses.length)
  m.name='A25 · '+key;m.frustumCulled=false
  o.poses.forEach((q,i)=>m.setMatrixAt(i,q))
  root.add(m);stats.instances+=o.poses.length;lod.push([m,o])
 }
 const dynamic=new Set()
 for(const bank of drive25.values())for(const leaf of bank)for(const part of leaf.parts){
  part.mesh=part.buf.mesh;delete part.buf
  if(!dynamic.has(part.mesh)){
   dynamic.add(part.mesh)
   part.mesh.geometry.boundingSphere.radius+=1.9
  }
 }
 ledger.clear();for(let g of GEOS.values())g.dispose()
 GEOS.clear()
 // Wheelchair visitors use a vacated place. At close each loose chair goes onto its own tabletop.
 const loose25=D.seats.filter(o=>o.parent.startsWith('C-CHAIR-')&&o.put)
 for(let [m,o]of lod)if(m.name.includes('chair/false'))for(let q of o.poses){
  const s=loose25.find(t=>hypot(t.at[0]-q.elements[12],t.at[1]+q.elements[14])<.002)
  if(s){
   const [x,y,z]=s.put
   q.seat25=s;q.raised25=q.clone().multiply(new T.Matrix4().makeRotationX(PI)).setPosition(x,h*2+z+.792,-y)
  }
 }
 function putSeat25(q,t,wheel){
  if(!q.seat25||hidden25)return q
  if(wheel.has(q.seat25.id))return null
  if(t>72640+loose25.indexOf(q.seat25)*7)return q.raised25
  return q
 }
 function changeSeats25(rows,t){
  const wheel=new Set(rows.filter(o=>o.who.wheel&&o.seat).map(o=>o.seat.id))
  const code=Math.max(0,Math.min(60,Math.ceil((t-72640)/7)))+'|'+[...wheel].join(',')
  if(wheelCode25===code)return
  wheelCode25=code;wheelSeats25=wheel
  for(let [m,o]of lod)if(o.onScreen?.some(q=>q.seat25)){
   let count=0
   for(let q of o.onScreen){const a=putSeat25(q,t,wheel);if(a)m.setMatrixAt(count++,a)}
   m.count=count;m.visible=count>0;m.instanceMatrix.needsUpdate=true
  }
 }
 let wheelSeats25=new Set(),wheelCode25=''
 const chunks=new Map(batches.filter(([m])=>m.geometry.index.count>480).map(([m])=>[m,buildChunks(m,dynamic.has(m))]))
 const fr=new T.Frustum(),pvm=new T.Matrix4(),sp=new T.Sphere()
 function view(camera,span,day=0,p=[],lid=false){
  let eye=camera.isPerspectiveCamera,close=eye||span<15.99,inside=eye||lid||(p[4]<.115&&span<9)
  let q=M.lightByPeriod;U.period.value.set(q.C[day],q.R[day],service.phase===0?.73:service.phase===1?1:.16);U.sun.value=day*.5
  root.updateWorldMatrix(true,false)
  fr.setFromProjectionMatrix(pvm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld))
  let cx=camera.position.x-260,cy=18-camera.position.z
  if(!eye){
   const v=camera.getWorldDirection(new T.Vector3()),d=(h+1-camera.position.y)/Math.min(-.09,v.y)
   cx+=v.x*d;cy-=v.z*d
  }
  cameraX25=cx;cameraY25=cy
  // Perspective inspection uses the same loaded scene. Only hide objects screened by the service walls.
  if(!C.exclusions25){
   C.exclusions25=[]
   C.scene.traverse(o=>{if(/^EV · car/.test(o.name))C.exclusions25.push(o)})
  }
  for(let o of C.exclusions25)o.visible=!(eye&&((cx<24&&cy<63.82)||(cx>56&&cy<63.82)||(cx<8&&cy>65.61)))
  if(C.low25)for(let o of C.low25)o.visible=true
  C.low25=[]
  if(eye&&((cx<9&&cy>65.63)||(cx>18.45&&cx<23.95&&cy>62.64&&cy<63.79))){
   const stage=C.scene.parent
   stage?.traverseVisible(o=>{if(o.isMesh&&/^(테라스 카페 4–7F|4F · 노을 언덕|티크 스툴|파라솔과 비스트로)/.test(o.name))C.low25.push(o)})
   for(let o of C.low25)o.visible=false
  }
  for(let [m,k]of batches){
   m.visible=k==='ceiling'||k==='panes'||k==='jambs'?inside:k==='pendant'?inside||(span<24&&p[4]<.98):k.endsWith('-detail')?close:true
   if(k.endsWith('-detail')){
    if(k==='CK-detail'&&(cy<62.48||cx>25.75||cy>64.26)&&(eye||span<6))m.visible=false
    if(k==='R-detail'&&(cx<21||cx>59))m.visible=false
    if(k==='B-detail'&&cx<48||k==='C-detail'&&cx>32||k==='SW-detail'&&cx>17||k==='SE-detail'&&cx<62)m.visible=false
   }
   if(m.visible)chunks.get(m)?.(eye,cx,cy,camera,span)
  }
  for(let [m,o]of lod){
   let near=close&&span<10.5&&o.poses.some(q=>hypot(q.elements[12]-cx,-q.elements[14]-cy)<(eye?11.1:span<7?9:5.6))
   m.geometry=o.meshes[near?0:1];let count=0;o.onScreen=[]
   for(let q of o.poses){
    sp.copy(m.geometry.boundingSphere).applyMatrix4(q)
    if(eye&&cx<24&&cy<63.82&&sp.center.x>29.5)continue
    if(eye&&cx>56&&cy<63.82&&sp.center.x<50.5)continue
    if(eye&&cx<9&&cy>65.6&&sp.center.x>12)continue
    if(fr.intersectsSphere(sp)){o.onScreen.push(q);const a=putSeat25(q,service.minute*60,wheelSeats25);if(a)m.setMatrixAt(count++,a)}
   }
   m.count=count;m.visible=count>0;m.instanceMatrix.needsUpdate=true
  }
  camera25=camera;span25=span;drawPeople(service.minute*60,true)
 }
 function dispose(){if(C.low25)for(let o of C.low25)o.visible=true;for(let o of pool25.values())free25(o);pool25.clear();(soft25.geometry===nearSoft25?farSoft25:nearSoft25).dispose();for(let [m,o]of lod)for(let g of o.meshes)if(m.geometry!==g)g.dispose()}
 info.exits=5;info.extinguishers=5;info.hydrants=3;info.shops=3;info.fixtures=stats.placed
 C.deck25={stats,stock,cafe,setPortrait,hidePeople,view,dispose,setDoor,clock25,setAlarm,service,safetyLog,doors:doors25,reservePeople:true,slots:D.people,barOpenMinute:D.barOpenMinute}
}
}
