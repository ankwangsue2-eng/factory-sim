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
  let a=['C','R','B','K1','CK','BK','BS'].includes(zone)?zone:zone[0]==='S'?zone:'H'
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
    if(eye&&!moves&&box.max.y<h+2.54&&blocked04((box.min.x+box.max.x)*.5,-(box.min.z+box.max.z)*.5,.5*(box.max.x-box.min.x+box.max.z-box.min.z)))continue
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
  if((high&&!up&&o.label.indexOf('바 카운터')<0&&y<59.75&&!(i>=48&&i<=58))||i>=39&&i<=41||i>=117&&i<=119){
   const H=high?.75:.45
   instance('skySeat/'+H,x,y,o.heading+PI/2,()=>{
    if(far)cyl(0,0,.009,.086,H-.057,honey,1,5)
    else{
     for(let s of [-1,1])for(let t of [-1,1])rod(s*.128,t*.128,.013,s*.087,t*.087,H-.051,.017,honey,1)
     for(let s of [-1,1]){b(s*.112,0,H*.343,.016,.237,.016,brass,2);b(0,s*.112,H*.343,.21,.017,.016,brass,2)}
    }
    cyl(0,0,H-.066,.176,.017,brass,2,far?6:10)
    cyl(0,0,H-.049,.191,.049,honey,1,far?7:12,.186)
   });return
  }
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
  if(o.index===38||o.index===116)c=honey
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
    if(far){cyl(0,0,t+.007,.104,.018,sand,0,6);return}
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
  if(id==='W-28'||id==='W-48'){
    let z=west?1:1.1,t=west?2.4:Z
    b(0,0,.01,L,.066,z-.01,west?sand:black,west?4:6)
    b(0,0,z,L,.083,.018,brass,2);b(0,0,z+.018,L,.014,t-z-.053,M.glass,9)
    b(0,0,t-.035,L,.032,.034,brass,2)
    for(let i of [-1,1])b((L-.021)*i/2,0,z,.021,.029,t-z,brass,2)
  }else if(k==='glass_int'){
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
    b(0,0,1.5,L,.015,Z-1.5,M.glass,9);b(0,0,1.482,L,.081,.018,brass,2)
    b(0,0,1.463,L-.05,.065,.018,'#FFD59B',5)
  }else if(k==='door'){
   const emergency=id.endsWith('-EXIT'),pair=L>1.4,clearDoor=pair||emergency||id==='D2',lo=id==='D4'||id==='C-STAFF',slide=!!o.slide,height=lo?1.05:pair?2.38:2.25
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
     if(id==='D2')b(0,0,.024,W-.018,.034,.276,metal,7)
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
  b(0,.108,.915,1.367,.038,.144,smoke,1)
  b(0,.14,.047,1.339,.036,.817,smoke,1)
  for(let i of [0,1,2])b(0,-.016,.073+i*.389,1.342,.299,.021,walnut,1)
  for(let i of [-1,1])b(i*.336,-.16,.109,.651,.011,.742,M.glass,9)
  for(let i of [-1,1])b(i*.055,-.17,.335,.015,.018,.23,brass,2)

  for(let u of [-1,1])b(.681*u,0,.036,.026,.329,1.696,brass,2)
  for(let j=0;j<2;j++){
   b(0,.001,.88+j*.514,1.362,.33,.036,M.glass,9);b(0,-.158,.881+j*.514,1.373,.019,.025,edge,2)
   b(0,-.08,.86+j*.514,1.316,.024,.018,'#FFD087',5)
  }
  part='detail'
  for(let i=0;i<11;i++)for(let j=0;j<2;j++){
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
   frame(x,y)
   b(0,.028,.806,w-.015,.061,.191,smoke,1);b(0,.144,.79,w-.015,.206,.023,metal,7)
   b(0,.108,.022,w-.021,.119,.083,brass,2)
   b(0,-.232,.126,w-.022,.012,.691,'#412818',1);slats(0,-.241,.135,w-.045,.676,'#63412A',.046)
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
   for(let i of [-3.92,-2.701,-1.44,.847,2.068,3.784]){
    b(i,0,1.075,.167,.152,.019,walnut,1)
    b(i,.01,1.094,.163,.013,.22,velvet,0,0,-.135)
    b(i,-.006,1.215,.104,.011,.009,edge,2)
   }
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
  const rot=zone==='K1'?-PI/2:zone==='SE'&&x<71.6?PI/2:zone==='SW'&&x>8.35?-PI/2:zone[0]==='S'&&(k==='shelf'||i===147)?0:zone[0]==='S'?PI:i===79?-PI/2:0
  const W=abs(sin(rot))>.5?d:w,Dp=W===d?w:d
  frame(x,y,rot)
  if([89,90,92,167,336,337,78].includes(i)){cafeFit(o);return}
  if(i===81||i===309||i===310||i===79){serviceFit(o,W,Dp);return}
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
  }else if(k==='shelf'||(k!=='pass'&&/선반/.test(label))){
   for(let j=0;j<5;j++)b(0,0,.15+j*.43,W,Dp,.037,i===91?oak:metal,i===91?1:7)
   for(let u of [-1,1])for(let v of [-1,1])b(u*(W/2-.021),v*(Dp/2-.024),.015,.028,.031,1.921,iron)
   if(i===148){
    // Store dry goods inside the rack footprint, behind its front posts.
    const oldPart=part;part='detail'
    for(let tier of [0,1,4]){
     const z=.187+.43*tier
     for(let n=0;n<4;n++){
      let u=(n-1.5)*.348
      if(tier!==1)package25(u,0,z,.333,.301,.244+.024*((n+tier)%3),n%2?'#B98D64':'#D4B68A')
      else{
       b(u,0,z,.322,.295,.182,n%2?'#54716A':'#99806A',4)
       b(u,0,z+.181,.33,.302,.019,metal,7)
       b(u,-.148,z+.084,.161,.004,.045,porcelain)
       b(u,-.151,z+.109,.057,.003,.01,ink)
      }
     }
    }
    for(let n=0;n<9;n++){
     const x=(n-4)*.15,z=1.047
     cyl(x,0,z,.064,.236,n<3?'#E2D6B7':n<6?'#BD7447':'#879258',0,8)
     cyl(x,0,z+.235,.067,.025,iron,7,8)
     cyl(x,0,z+.081,.065,.067,porcelain,0,8)
    }
    for(let n=0;n<6;n++){
      let x=(n-2.5)*.226
      b(x,0,1.477,.205,.271,.256,'#D9D5C8',4)
      b(x,0,1.733,.216,.283,.019,n%2?sage:iron)
      b(x,-.137,1.582,.12,.004,.044,white)
    }
    part=oldPart
   }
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
    part='hood';b(0,0,2.114,5.66,1.214,.182,iron,7);b(0,0,2.292,5.644,.72,.28,metal,7)
    for(let j of [-1,1]){b(0,.477*j,2.109,5.433,.068,.016,'#FFF4CC',5);b(1.75*j,0,2.571,.512,.436,.91,metal,7)}
    part=''
   }else if(/인덕션/.test(label)){
    b(0,0,.906,W-.036,Dp-.04,.054,ink);for(let j of [-1,1])ring(.24*j,0,.968,.168,.008,iron,7)
   }else if(/개수대/.test(label))sink(0,0,.901,W-.047,Dp-.05)
   else if(/세척/.test(label))b(0,-Dp/2,.686,W-.066,.015,.084,ink)
  }
 }


 const safetyLog=[],barSigns=[],nightSigns=[]
 function safetyFixture(o){
  const [x,y]=o.center,[w,d]=o.size,i=o.index,k=o.kind
  const face=({328:PI/2,329:-PI/2,330:PI/2,331:-PI/2,332:PI,333:0,334:0,335:0,319:-PI/2,320:0,321:PI/2,322:0,323:PI})[i]??(o.heading+PI/2)
  safetyLog.push({id:o.id,kind:k,x,y,w,d,label:o.label,type:k==='exitsign'?'overhead':k==='guide'?'flush':'wall',projection:k==='fire'?.147:0})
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
    const r=.059
    cyl(0,-.022,.178,r,.41,body,i>=330?7:0,12)
    cyl(0,-.022,.588,r,.058,body,7,12,.026)
    cyl(0,-.022,.647,.022,.05,brass,2,8)
    rod(-.043,-.023,.7,.075,-.022,.67,.011,ink)
    rod(-.078,-.045,.66,-.084,-.05,.328,.012,ink)
    cyl(0,-.022,.341,r+.002,.125,'#FFFAE4')
    plaque(i>=330?'K':'분말',0,-.084,.405,.077,.043,red,'#FFFAE4')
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
  frame(x,y,storeRoom&&y<66?PI:0)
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
  if(i===336||i===78){
   frame(...o.center);drawers(0,0,.04,.43,.431,.804,1)
   b(0,0,.844,.448,.439,.049,metal,7);sink(0,0,.893,.398,.375)
   b(0,-.228,.05,.133,.103,.037,ink);b(.143,.184,1.156,.105,.083,.188,white)
   if(i===78){b(0,.029,1.465,.435,.309,.031,metal,7);for(let j=-1;j<2;j++)cyl(.12*j,0,1.496,.046,.163,j?white:iron)}
  }else if(i===89){
   frame(...o.center);drawers(0,0,.04,.585,.49,.818,1)
   b(0,0,.858,.598,.533,.043,metal,7);sink(-.051,.016,.901,.462,.412)
   for(let j of [-1,1]){cyl(.232,j*.082,.902,.05,.12,metal,7,10);countItem('rinser',1,.232,j*.082,.902)}
   // Frosted screen, with a hand opening toward the washing position.
   b(.32,-.267,.901,1.21,.014,.291,'#CADFE0',9)
   for(let z=0;z<8;z++)b(.32,-.275,.925+z*.033,1.194,.002,.006,'#AAC7C6',9)
   for(let x of [-.28,.923])b(x,-.267,.902,.013,.02,.297,iron,7)
   b(.32,-.268,1.192,1.222,.021,.012,metal,7)
   b(.12,-.253,.405,.19,.01,.057,iron)
   frame(22.25,62.785);b(0,0,.036,.364,.207,.536,iron,7);b(0,0,.574,.385,.22,.021,metal,7)
  }else if(i===337){
   frame(...o.center);countItem('06',1,0,0,.088,'fitted')
   b(0,0,.022,.596,.49,.84,metal,7)
   b(0,-.246,.197,.537,.014,.498,iron,7);b(0,0,.861,.599,.51,.04,metal,7)
   b(0,-.254,.748,.318,.023,.034,ink);b(.191,-.254,.748,.066,.007,.026,'#62AB9C',5)
   plaque('세척',0,-.261,.453,.149,.058,white,iron)
  }else if(i===90){
   coldCabinet(19.25,63.479,.596,.517,.929,3,false)
  }else if(i===92){
   frame(19.9,63.478)
   countItem('05',1,0,0,0,'fitted')
   b(0,0,.018,.45,.435,.97,metal,7)
   b(0,-.214,.282,.425,.016,.559,iron,7);b(0,-.226,.728,.26,.018,.046,ink)
   for(let j=0;j<6;j++)b(0,-.217,.064+j*.029,.381,.008,.014,iron)
   plaque('ICE',0,-.227,.516,.149,.065,white,iron)
    frame(19.88,63.61)
    countItem('04',1,.052,0,1.197,'fitted');b(.052,0,1.197,.21,.272,.59,white)
    b(.052,-.131,1.285,.181,.024,.253,iron,7);b(.052,-.135,1.694,.11,.012,.041,'#8FC1BA',5)
    cyl(.053,-.143,1.415,.019,.079,brass)
    for(let j of [-1,1]){
     cyl(-.15+j*.045,.007,1.24,.036,.384,foam)
     cyl(-.15+j*.045,.007,1.567,.041,.041,iron,7)
    }
  }else if(i===167)coldCabinet(...o.center,.795,.589,1.916,3,true)
 }
 function prepStock(){
  let prior=part;zone='CK';frame(23.084,62.775,PI);part='detail'
  countItem('20',1,0,0,0,'fitted')
  for(let j=0;j<6;j++){ // sealed cup stock and lids in the lowest opening
   let x=(j-2.5)*.221
   package25(x,.002,.187,.217,.217,.327,j%2?kraft:blonde)
   if(j<2)spare(['lid','holder'][j],100,x,0,.187)
   else spare('linen',j===5?4:2,x,0,.187)
  }
  // Nine stacks of cups and glassware. Retained piece counts are independent of the LOD.
  for(let j=0;j<4;j++){
   let x=-.57+j*.218
   for(let i=0;i<6;i++){
    let u=x+(i%2-.5)*.087,y=-.08+Math.floor(i/2)*.079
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
   hotStack(x,-.063,1.047,50,i<4?'12':i<6?'13':'14',i<4?.04:.045,i<4?.094:i<6?.111:.137,i<4?white:i<6?sage:'#B4C6C9')
  }
  for(let i=0;i<3;i++)for(let j=0;j<18;j++){
    let x=.289+i*.162,z=1.047+j*.013
    cyl(x,-.035,z,.047,.004,white,0,9,.0775);cyl(x,-.035,z+.004,.0775,.007,foam,0,9)
    countItem('16',1,x,-.035,z)
  }
  for(let i=0;i<8;i++){
   let x=-.62+i*.103
   vessel(x,-.068,1.477,i<4?.045:.035,i<4?.11:.09,metal,1)
   countItem('pitcher',1,x,-.068,1.477)
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   let x=(i-2)*.149,y=.079-j*.079
   vessel(x,y,1.907,.0425,.1,(i+j)%2?sage:white)
   countItem('11',1,x,y,1.907)
  }
  for(let i=0;i<3;i++){
   let x=.25+i*.145
   turned(x,-.06,1.477,[[0,0],[.058,.018],[.055,.061],[.031,.107],[0,.108]],'#91ABAC',7,9)
   cyl(x,-.06,1.588,.017,.012,coffee,1,9,.063)
   cyl(x,-.06,1.60,.023,.078,white,0,9,.055)
   countItem('server',1,x,-.06,1.477);countItem('drip',1,x,-.06,1.60)
  }
  // A compact blender sits on the ice machine's clean top (the v5g espresso run is full).
  frame(19.22,63.478)
  b(0,0,0.941,.219,.236,.172,ink);b(0,-.118,0.989,.173,.013,.068,metal,7)
  b(0,-.128,1.018,.048,.008,.022,'#69C1A7',5)
  cyl(0,0,1.113,.061,.204,'#B9D4D6',9,10,.091)
  cyl(0,0,1.317,.093,.027,ink);cyl(0,0,1.344,.031,.017,metal,7)
  for(let z of [1.201,1.316])rod(.052,0,z,.129,0,z,.011,iron)
  rod(.129,0,1.201,.129,0,1.316,.012,iron)
  countItem('blender',1,0,0,0.941)
  frame(19.93,63.32)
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

 // Kitchen and storage are deliberately split by room. The aerial cut lifts the hood,
 // while in walk-through the baffles and extract trunks remain attached to the ceiling.
 function serviceFit(o,W,dep){
  const i=o.index
  if(i===81){
   for(let j=0;j<5;j++){
    const t=.30+.42*j
    b(0,0,t,3.8,.25,.024,iron,7);b(0,-.123,t,3.80,.012,.025,brass,2)
    if(j<3)for(let col=0;col<5;col++){
      let a=-1.52+col*.76
      b(a,0,t+.024,.745,.238,.009,'#A77F57',1)
      for(let s of [-1,1])b(a+.368*s,0,t+.024,.009,.237,.143,kraft)
      b(a,-.115,t+.03,.744,.012,.081,kraft);b(a,-.122,t+.042,.17,.005,.047,sand)
    }
   }
   for(let n=-2;n<=2;n++)b(n*.941,.112,.01,.026,.024,2.334,iron,7)
   return
  }
  if(i===79){
   drawers(0,0,.019,W,.568,.839,2)
   b(0,0,.858,W,.589,.043,metal,7);b(.212,0,.905,.65,.53,.037,black)
   for(let u of [.063,.365]){ring(u,.015,.95,.135,.008,iron,7);cyl(u,.015,.963,.086,.069,u>.1?metal:charcoal,7,10,.127);b(u,-.164,1.009,.034,.17,.021,coffee,1)}
   b(-.331,0,.902,.364,.502,.099,iron,7);b(-.331,0,1.002,.31,.421,.008,'#78512A')
   for(let r of [-1,1]){
    b(-.331+.078*r,0,1.009,.143,.325,.061,metal,7);b(-.331+.078*r,0,1.069,.123,.302,.004,'#805624')
    rod(-.331+.078*r,-.165,1.04,-.331+.078*r,-.31,1.15,.012,ink)
   }
   part='hood';b(0,0,2.04,1.18,.737,.196,metal,7);b(0,0,2.239,.513,.45,1.221,iron,7)
   b(0,-.305,2.024,.953,.025,.016,'#FFEBC4',5);part='';return
  }
  // Stone pass, fluted base, no shelving above the frontage.
  b(0,0,.021,W-.056,dep-.112,.086,brass,2)
  b(0,0,.107,W-.041,dep-.07,.711,walnut,1)
  b(0,0,.818,W-.015,dep-.05,.028,edge,2)
  b(0,0,.846,W,dep,.054,'#E7DFD2',4)
  b(0,-dep*.5+.005,.639,W-.04,.02,.009,brass,2)
  let n=i===309?5:4
  for(let u of [-1,1])cyl(u*(W*.5-.075),.083,.904,.016,1.003,brass,2,8)
  b(0,.083,1.907,W-.091,.037,.031,brass,2)
  for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*(W-.46)/n
   b(x,.044,1.865,.014,.106,.063,brass,2);cyl(x,0,1.674,.023,.201,brass,2,8)
   cyl(x,0,1.653,.053,.064,brass,2,10,.031)
   cyl(x,0,1.528,.142,.127,'#B68449',2,16,.051)
   cyl(x,0,1.519,.14,.01,edge,2,14);cyl(x,0,1.518,.12,.008,'#FFEDBE',5,12)
   if(j%2===0){
    cyl(x,0,.902,.112,.015,sand,0,12,.141);cyl(x,0,.917,.133,.009,white,0,12)
    if((i+j)%3===0){cyl(x,0,.927,.103,.047,metal,7,10,.084);cyl(x,0,.974,.084,.029,metal,7,10,.024);cyl(x,0,1.003,.015,.019,brass,2)}
    else plateFood(x,0,.93,j)
   }
  }
 }
 function plateFood(x,y,z,i){
   cyl(x-.027,y,z,.055,.026,i%3===1?'#A05431':'#D39963',0,8,.05)
   for(let k=0;k<4;k++)cyl(x+.034+.027*(k%2),y+(k-1.6)*.022,z,.018,.021,['#7B8F3C','#CC5732','#E3C978','#71803E'][k],0,6,.011)
 }
 // Pack by diameter and actual stem height. Matrices store the vertical offset
 // separately so one glass profile is shared by all shelves and all rotations.
 const glasses25=[]
 function glassware25(){
  const counts=[[48,24],[60,36],[24,24],[18,18],[36,36],[12,12],[24,24],[24,12],[60,36],[12,0],[0,12]]
  const dims=[[85,90],[70,150],[110,140],[80,150],[90,220],[70,230],[85,150],[45,60],[75,100],[90,100],[80,110]]
  for(let bin=0;bin<2;bin++){
   let line=0,u=0
   for(let i of [4,5,1,3,2,6,0,7,8,9,10]){
    let [r,H]=dims[i];r/=2000;H/=1000
    const stem=i>1&&i<6,dx=r*2+(i>=9?.038:.01)
    for(let j=0;j<counts[i][bin];j++){
     const len=bin?3.77:8.806
     if(u+dx>len){u=0;line++}
     if(bin&&(u%.76)+dx>.739)u=Math.ceil((u+.001)/.76)*.76
     if(u+dx>len){u=0;line++}
     let tier=Math.floor(line/2),x=(bin?72.12:66.001)+u+r+.008,y=bin?62.365+.112*(line%2):60.34+.132*(line%2),z=bin?.333+tier*.42:.14+tier*.245
     u+=dx
     glasses25.push([bin,i,x,y,z])
     const key='glassware/'+i
     instance(key,x,y,0,()=>{
      let c=i===9?'#BD7850':i===10?'#D9DBCF':'#C3D6D4',z=stem?H*.51:0
      if(far){cyl(0,0,z,r*.76,H-z,c,7,5,r);return}
      if(stem){
       cyl(0,0,0,r*.677,.005,c,7,7);cyl(0,0,.004,.0043,z-.003,c,7,5)
       cyl(0,0,z,.009,H*.206,c,7,8,r);z+=H*.206
      }
      cyl(0,0,z,stem?r:r*.81,H-z,c,7,8,stem&&i!==2?r*.74:r)
      cyl(0,0,H,(stem&&i!==2?r*.74:r)-.003,.0008,i===9?'#83482B':'#829B9C',7,8)
      if(i>=9)for(let z0 of [H*.218,H*.741])b(r+.009,0,z0,.026,.009,.011,c,7)
      if(i>=9)b(r+.021,0,H*.22,.009,.009,H*.61,c,7)
     })
     protos.get(key).poses.at(-1).elements[13]=z
    }
   }
  }
  stats.glasses=glasses25.length;stats.barStock=glasses25.filter(v=>v[0]).length
 }
 function fineDining(){
  glassware25()
  function reserveBottle(x,y,z,id){
   const key='bottle/'+(id%6),col=['#414D36','#826337','#5B3D2B','#4A6A60','#AD7040','#28262B'][id%6]
   instance(key,x,y,0,()=>{
    cyl(0,0,0,.035,.192,col,0,6)
    if(far)return
    cyl(0,0,.192,.035,.047,col,0,7,.012);cyl(0,0,.237,.012,.059,col,0,7)
    cyl(0,0,.28,.014,.023,brass,2,6);cyl(0,0,.041,.036,.078,id%2?white:ink,0,6)
   })
   protos.get(key).poses.at(-1).elements[13]=z
  }
  for(let j=0;j<2;j++)for(let n=0;n<11;n++){
   for(let row=0;row<2;row++)reserveBottle(69.7+(n-5)*.117,61.872+row*.079,.916+j*.514,11*j+n+17*row)
  }
  for(let j=0;j<2;j++)for(let n=0;n<21;n++)reserveBottle(69.7+(n%11-5)*.111,61.755+.097*Math.floor(n/11),.094+j*.389,j+n)
  for(let i=0;i<20;i++)reserveBottle((i<10?66.19:72.31)+.092*(i%10),60.643,.644,i)
  stats.bottles=128
  frame(73.03,60.463);zone='B';part='detail'
  for(let i=0;i<2;i++)b(i*.828-.54,.195,.624,.984,.091,.02,brass,2)
  for(let i=0;i<4;i++){
   let u=-.46+i*.244
   b(u,.11,.817,.211,.114,.038,metal,7);b(u,.11,.856,.189,.096,.007,['#94AE51','#D49041','#802E35','#638246'][i])
  }
  for(let j=0;j<4;j++){
   let a=-5.82+j*.493
   b(a,.117,.816,.399,.142,.064,metal,7)
   b(a,.117,.88,.375,.126,.006,'#99BDC5',7)
   for(let k=0;k<4;k++)b(a+(k-1.5)*.069,.121,.888,.054,.065,.041,'#D5E9E7',7,.36*k)
  }
  part=''

  zone='B';frame(70.4,60.45)
  for(let i=0;i<3;i++){
   b(0,-.035,.121+i*.245,8.853,.313,.019,iron,7)
   b(0,.122,.121+i*.245,8.867,.012,.031,brass,2)
  }
  for(let i=0;i<8;i++)b(-4.424+i*1.2635,-.052,.107,.014,.298,.684,iron,7)
  b(0,-.213,.076,8.881,.024,.735,smoke,1)
  for(let j of [-1,1]){
   let x=j*1.21
   for(let i=0;i<2;i++){
    let u=x+i*.108
    cyl(u,.15,.82,.033,.142,metal,7,9,.046);cyl(u,.15,.962,.044,.039,iron,7,9,.025)
    cyl(u+.244,.154,.82,.023,.039,brass,2,7,.009);cyl(u+.244,.154,.859,.01,.039,brass,2,7,.026)
   }
   cyl(x+.441,.152,.82,.052,.11,metal,7,10)
   for(let k=-1;k<=1;k++)rod(x+.441,.15,.925,x+.441+k*.048,.159,1.141,.005,k?metal:smoke)
   b(x+.639,.15,.82,.134,.161,.025,iron,7)
  }
  zone='BS';part='detail';frame(74,62.422)
  for(let row=0;row<2;row++)for(let n=0;n<11;n++){
   let x=(n-5)*.338,z=1.584+row*.42
   if(row||n>4){
    package25(x,0,z,.313,.211,.26+(n%3)*.016,[kraft,'#A77747','#9E9981'][n%3])
    b(x,-.11,z+.106,.104,.006,.046,sand)
   }else for(let k=0;k<3;k++){
     let a=x+(k-1)*.096
     cyl(a,0,z,.043,.209,n%2?'#613920':'#425343',0,7)
     cyl(a,0,z+.209,.043,.041,'#5C5634',0,7,.016)
     cyl(a,0,z+.25,.016,.082,iron,7,7);cyl(a,0,z+.048,.044,.094,sand,0,7)
   }
  }
  zone='K1';part='';frame(50.696,71.26,-PI/2)
  b(0,.005,.887,11.1,.01,2.33,'#D7DDD9',4)
  part='detail'
  for(let a=0;a<15;a++)b(0,-.002,.905+a*.158,11.1,.005,.005,'#83918D')
  for(let a=-18;a<=18;a++)b(.296*a,-.003,.89,.004,.005,2.311,'#83918D')
  for(let n of [-1,1]){
   let u=n<0?-2.997:2.81
   rod(u-.93,-.169,2.072,u+.93,-.169,2.072,.016,metal,7)
   for(let s of [-1,1])rod(u+.93*s,-.169,2.072,u+.93*s,0,2.072,.014,metal,7)
   for(let j=0;j<5;j++){
    let x=u+(j-2)*.36,r=.105+(j%3)*.019
    b(x,-.175,1.698,.033,.028,.374,iron,7)
    for(let i=0;i<9;i++){
     let a=i*tau/9;b(x+r*cos(a)*.46,-.18,1.582+r*sin(a)*.46,r*1.27,.065,r*.951,j%2?iron:metal,7,0,0)
    }
    rod(x,-.219,1.647,x,-.261,1.647,r*.789,j%2?metal:ink,7)
   }
  }
  frame(50.413,71.403,-PI/2)
  for(let k=0;k<5;k++)for(let n=0;n<4;n++){
   let x=(n-1.5)*.29,z=.187+k*.43,r=[.14,.104,.08,.131,.065][k]
   for(let l=0;l<10;l++)cyl(x,0,z+l*(k>=3?.023:.017),r*.72,k>=3?.046:.019,'#EEEAE2',0,9,r)
   cyl(x,0,z+9*(k>=3?.023:.017)+(k>=3?.046:.019),r-.008,.002,sand,0,9)
  }
  frame(50.37,67.352,-PI/2)
  b(0,.159,.905,.958,.087,.821,metal,7);b(0,-.022,1.327,.917,.481,.339,metal,7)
  b(0,-.271,1.404,.587,.016,.067,iron,7);b(.217,-.286,1.419,.074,.014,.031,'#AAD7AF',5)
  rod(-.464,-.277,1.244,.464,-.277,1.244,.019,metal,7)
  for(let n=0;n<8;n++)b((n-3.5)*.086,-.04,.918,.018,.246,.16,sand)
  frame(50.363,74.801,-PI/2)
  for(let i=-1;i<2;i++){
   b(i*.354,-.047,.903,.32,.319,.019,[walnut,'#9FA685','#C19C73'][1+i],1)
   b(i*.354,-.048,.925,.163,.038,.004,metal,7,.25)
   b(i*.354+.112,-.022,.925,.095,.024,.019,smoke,1,.25)
   for(let q=0;q<4;q++)cyl(i*.354-.083+q*.055,.067,.924,.026,.039,['#628852','#CB6738','#DAC172','#7B9A52'][q],0,6)
  }
  part=''
 }
// Dining service uses the same simulation clock and articulated bodies as CaféDay.
// Work is booked on named people and physical resources, in seconds. One wall clock
// determines the ticket, seated party, dishes on the table and every staff member.
function Dining25({D,walkLegs25,Person,agents,log,free,reserve,options,stains,marks}){
 const {min,max,hypot,sin,cos}=Math,N=[0,1],S=[0,-1],E=[1,0],W=[-1,0]
 let seed=options.seed??162503,serial=0
 const rd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const tri=(a,b,c)=>{let u=rd();return u<(b-a)/(c-a)?a+Math.sqrt(u*(c-a)*(b-a)):c-Math.sqrt((1-u)*(c-a)*(c-b))}
 const rev=a=>a.slice().reverse(),xy=p=>p.slice(0,2),mins=t=>Math.round(t/60)
 const events=[],orders=[],dishes=[],tables=[],reservations=[],work=[],vip=[],shifts=[],denied=[],rooms={},picks=[],exceptions=[]
 const note=(t,id,who,s='')=>{events.push({t,id,who,s});log(t,id,who,s)}
 const rr=(id,p)=>{const idx=exceptions.indexOf(id);if(idx>=0){exceptions.splice(idx,1);return true}return rd()<p}
 for(const c of options.force||[])exceptions.push(c)
 const ev=[52.97,67.375],lift=[52.35,64.68],ri=[40,65.6],rh=[40,67.26],bi=[56,61.8],bh=[57.24,61.75],kdoor=[49.45,65.6],kh=[49.26,66.73],pass=[44.44,71.73],by=[65.044,61.236],py=[64.42,59.32],east=[71.48,64.7],lounge=[71.56,66.18],locker=[71.79,68.04],stock=[73.39,66.76],host=[38.63,66.21],bs=[73.26,61.985],bRear=[70.97,64.67],bk=[70.94,62.739]
 const topLine=[40,64.67],eastHall=[54.82,64.72],bHall=[54.83,61.82],gateR=[lift,topLine,ri,rh],gateB=[lift,eastHall,bHall,bi,bh]
 const kOut=[[49.33,66.82],kdoor,[49.45,64.68]],bOut=[[68.44,61.146],[68.44,62.684],bk,[70.95,63.817],bRear],rOut=[[40,67.25],ri,topLine],frontB=[bh,bi,bHall,eastHall]
 const lPath=[east,[71.49,65.6],lounge,locker],stockPath=[east,[71.49,65.6],lounge,[72.10,66.13],[72.529,66.164],[72.82,66.69],stock]
 const homes={
 B:[[57.13,62.42],[67.35,61.12],[70.12,61.134],[63.648,61.64],[59.93,61.45],[69.54,62.682],[72.458,61.051]],
 K1:[[46.11,70.877],[48.989,74.57],[46.213,69.204],[49.06,69.62],[46.102,72.922],[49.135,72.515],[49.539,67.395],[49.485,68.475]],
 R:[[37.56,66.924],[43.954,69.69],[32.19,69.66],host,[31.31,72.47],[36.43,75.57],[41.55,72.464],[35.24,69.73],[43.96,67.02],[44.474,70.449],[44.489,74.039]],
 COMMON:[[52.248,69.1],[54.89,63.76],[41.45,64.94],[36.6,64.49]]}
 const roles={B:['바 매니저','바텐더','바텐더','바 서버','바 서버','바 조리','바백'],R:['지배인','캡틴','캡틴','안내','서버','서버','서버','서버','서버','러너','러너'],K1:['주방장','부주방장','라인','라인','라인','라인','세척','세척'],COMMON:['미화','미화','보안','층 매니저']}
 const makeId=(g,j)=>g+'-'+String(j).padStart(2,'0')
 const staff={},teams={}
 for(let [g,H]of Object.entries(homes)){
  teams[g]=[]
  for(let [n,home]of H.entries()){
   const i=n+1,id=makeId(g,i),bar=g==='B',kit=g==='K1'
   let periods=bar?[[645,1410],[651,1410],[1010,1400],[676,1410],[677,1395],[646,1402],[1002,1410]]:
      kit?[[592,1342],[601,1347],[602,1315],[616,1340],[667,1307],[670,1322],[637,1350],[1000,1335]]:
      g==='R'?[[642,1315],[663,1300],[669,1307],[667,1314],[671,1304],[674,1309],[677,1302],[674,1318],[664,1317],[676,1320],[672,1316]]:
      [[575,1300],[629,1407],[611,1388],[598,1350]]
   let [start,end]=periods[n],path,exit
   if(bar) {
    if(i===6)exit=[bk,[70.95,63.82],bRear]
    else if(i===4||i===5||i===1)exit=[...(i===4?[[63.59,60.98],[60.04,61.182]]:[]),...frontB]
    else exit=bOut
   }else if(kit)exit=[...(home[0]<47?[[46.22,66.81]]:[]),...kOut]
   else if(g==='R')exit=[...((i===2||i>=9)?[[44.209,67.26]]:i===5||i===7?[[home[0],69.661],[39.683,69.661]]:i===6?[[37.434,75.55],[37.434,69.682],[39.652,69.682]]:i===8||i===3?[[39.6,69.7]]:[]),...rOut]
   else exit=[lift]
   const member=staff[id]={id,group:g,role:roles[g][n],n:i,start:start*60,end:end*60,home,exit,calendar:[],index:shifts.length+7}
   shifts.push(member);teams[g].push(member)
  }
 }
 const crew=(g,...idx)=>idx.map(i=>teams[g][i-1])
 const conflict=(q,t,d)=>q.find(j=>j.t<t+d&&j.end>t)
 function job(who,t,len,code,route=[],mode='guide',prop='',dir=N,opts={}){
  let win=null,best=1e9
  for(let member of who){
    let s=max(member.start+40,t),hit
    for(;;){
     if(opts.key)s=free('DINE/'+opts.key,s,len)
     hit=conflict(member.calendar,s,len)
     if(!hit)break
     s=hit.end
    }
    if(s+len<=member.end&&s<best){best=s;win=member}
  }
  if(!win||best-t>(opts.deadline??1800))return null
  const j={id:win.id,t:best,end:best+len,code,route,mode,prop,dir,...opts}
  if(opts.key)reserve('DINE/'+opts.key,j.t,j.end)
  win.calendar.push(j);work.push(j);note(j.t,code.split(' ')[0],win.id,code)
  return j
 }
 const roomSeats=D.seats.filter(s=>s.parent.startsWith('SE-')&&s.put)
 function pause(m,t,length,meal){
   let at=t,w
   t=max(m.start+780,min(t,m.end-length-630))
   for(let dt=0;dt<12*3600;dt+=30){
    let test=[t+dt,t-dt].find(q=>q>=m.start+601&&q+length<m.end-504&&!conflict(m.calendar,q,length)&&roomSeats.some(s=>free('rest/'+s.id,q,length)===q))
    if(test){at=test;break}
   }
   w=roomSeats.map(s=>[s,free('rest/'+s.id,at,length)]).sort((a,b)=>a[1]-b[1])[0]
   const seat=w[0],start=w[1],path=m.exit.concat(lPath,[[71.922,seat.at[1]],xy(seat.at)])
   let j=job([m],start,length,meal?'A2 교대 식사':'A1 교대 휴게',path,'sit',meal?'lunch':'phone',seat.facing,{seat,deadline:3600})
   if(j)reserve('rest/'+seat.id,j.t,j.end)
 }
 // The store has no passing space. The lock covers both D3 crossings.
 for(let t=690;t<1370;t+=45){
  const j=job(crew('B',7,2,6,3),t*60+221,95,'F4 잔·병 보충',[[73.247,61.092],bs,[74.269,61.987]],'stock','crate',N,{key:'BS',backProp:'crate',deadline:680})
  if(j)reservations.push(j)
 }
 for(let t=690;t<1375;t+=30)job(crew('B',2,7,3,6),t*60+38,120,'F3 얼음 보충',[[71.695,61.103]],'stock','cup',S,{key:'ice',backProp:'crate'})
 job(crew('B',7),1052*60,300,'F5 케그 교체',bOut.concat(stockPath),'stock','cart',W,{key:'keg',backProp:'cart'})
 for(let i=0;i<2;i++){
  let j=job(crew('K1',i+1),36420+i*388,355,'F6 아침 입고',[[46.18,66.79],...kOut,...stockPath],'stock','cart',N,{key:'K1cart',backProp:'cart'})
 }
 job(crew('COMMON',1),576*60,1140,'F7 E2 입고',[[52.35,64.7],[74.75,64.68],[74.75,65.614],[74.75,66.59],[73.65,66.60],stock],'stock','crate',E)
 for(let [g,n,t]of [['B',7,1189],['B',6,1381],['K1',7,1302]]){
  job(crew(g,n),t*60,278,'F8 회수 카트',g==='B'?(n===6?bOut.slice(2):bOut).concat(stockPath):kOut.concat(stockPath),'stock','cart',E,{key:'waste',backProp:'cart'})
 }
 // Handoff ends at the north-facing landing on this floor, never an invented 17F car ride.
 const vipWay=[[46.055,66.763],...kOut,[62.8,64.68],[62.8,65.607],[62.8,69.01]]
 for(let at of [735,785,1097,1158,1217]){
  const j=job(crew('K1',1,3),at*60,106,'VIP 보온함 인계',vipWay,'guide','hotbox',N,{key:'VIP',walkProp:'hotbox',backProp:'',dwell:43})
  if(j)vip.push({t:j.t,to:j.end,route:vipWay,landing:[62.8,69.6],id:j.id,from:'K1-OUT',destination:'B.비상용 EV'})
 }
 for(let m of shifts){
   const {n,group:g,start,end}=m,bar=g==='B',r=g==='R',k=g==='K1'
   if(g!=='COMMON'){
    let d=bar?S:k?(m.home[0]<47?E:W):N
    job([m],start+53,299,'B1 위생·오픈 준비',[],'stock','cloth',d)
    if(bar&&n<=3)job([m],61109,171,'B2 17시 교대·메뉴 전환',n===1?[[57.62,62.385]]:[[68.15+n*.52,61.16]],'guide','note',n===2?E:W)
    if(r||k){
      if(start<53100)job([m],52200+19*n,150,'B2 인수인계',[],'guide','note',E)
      if(start<53100)job([m],54004+n*9,270,'F11 브레이크 정비',[],'stock','cloth',d)
    }
    if(n===1)job([m],max(37200,start+374),265,'B5 조회',[],'guide','note',S)
    let open=bar?690:690
    if(start<open*60-330)job([m],start+387,min(1380,open*60-start-400),'F1 영업 준비',[],'stock',k?'port':'cloth',d)
    job([m],end-380,269,'B3 마감 확인',[],'stock','note',d)
    if(n===1)job([m],end-100,80,'B6 마지막 순회',[],'guide','phone',S)
    if(end>(bar?1380:1290)*60+460)job([m],end-522,125,'F13 마감 청소',[],'stock','cloth',d)
   }
 }
 // Stagger rest-room occupancy, preferentially in the interval between lunch and dinner.
 for(let [i,m]of shifts.entries()){
  let {n,start,end,group:g}=m
  let meal=g==='B'?(start>55000?1169+(n%3)*38:799+n*24):g==='R'?835+(n-1)*12:g==='K1'?790+(n-1)*21:727+n*42
  pause(m,meal*60,2400,true)
  if(end-start>8*3600)pause(m,(g==='COMMON'?990+n*34:1080+(i*19)%184)*60,900,false)
  else pause(m,(mins(start)+195)*60,900,false)
  let wc=[67.2,64.832],t=min(end-1480,start+6980+97*i)
  if(m.id==='R-01')t=705*60
  job([m],t,220+(i%4)*32,'A4 직원 화장실',m.exit.concat([wc,[66.61,65.534]]),'idle','',N,{key:'staffWC'+i%3})
 }
 // A table is occupied through cleaning, not just to the final payment.
 const grouped={}
 for(let s of D.seats){
   let team=s.parent.startsWith('B-')?'B':s.parent.startsWith('R-')?'R':''
   if(!team)continue
   const row=+(s.parent.split('-')[2]),counter=team==='B'&&row>=48&&row<=58,ledge=team==='B'&&row>=12&&row<=37
   const key=counter||ledge?s.parent:s.surface
   let a=grouped[key]??={key,team,counter,ledge,seats:[],end:0,idx:row}
   a.seats.push(s)
 }
 tables.push(...Object.values(grouped))
 function stand(s){
   const [x,y]=s.at,i=+s.parent.split('-')[2],bar=s.parent[0]==='B'
   if(bar){
    if(i<=37)return [x+(i===18?.023:0)-.547*s.facing[0],y-.567*s.facing[1]]
    if(i<=41)return [x,59.37]
    if(i<=58)return [x,59.35]
    return [x-.473*s.facing[0],y]
   }
   if(y>76)return [x,75.674]
   if(y>73)return [x,y>74?75.58:72.521]
   if(y>70)return [x,y>71?72.52:69.616]
   if(y<66.51)return [x,67.119]
   return [x,y<68.55?67.323:69.647]
 }
 function approach(s,server=false){
   const [x,y]=s.at,i=+s.parent.split('-')[2],b=s.parent[0]==='B',p=stand(s)
   if(b){
    if(i<=17)return [[59.88,61.11],p]
    if(i<=58)return [[60.171,61.197],[60.227,59.285],[p[0],59.279],p]
    return [[60.139,61.206],...(x>62?[[60.18,59.619],[63.316,59.643],[63.356,p[1]]]:[[60.455,p[1]]]),p]
   }
   if(p[1]<67.6)return [[p[0],67.246],p]
   const lane=server?44.32:39.493
   return [[lane,67.277],[lane,p[1]],p]
 }
 function routeR(s){
   const p=stand(s)
   return [[44.359,p[1]],p]
 }
 const toB=s=>{
   const i=+s.parent.split('-')[2],p=stand(s)
   return i<=17?[py,[60.132,59.279],[60.03,61.012],p]:i<=58?[py,[p[0],59.312],p]:[py,...approach(s).slice(1)]
 }
 function readyList(g,t,n,wheel,reserved){
  let A=tables.filter(o=>o.team===g),list=[]
  for(let i=0;i<A.length;i++){
   let q=A[i],seats=q.seats.slice(),used=[q]
   if(n>seats.length&&g==='B'&&(q.ledge||q.counter)){
    while(seats.length<n&&i+used.length<A.length){
     let j=A[i+used.length]
     if(j.ledge!==q.ledge||j.counter!==q.counter)break
     used.push(j);seats.push(...j.seats)
    }
   }
   if(n===6&&g==='R'&&q.seats.length===4&&i+1<A.length){
    let j=A[i+1]
    if(j.seats.length===4&&Math.abs(j.seats[0].at[1]-seats[0].at[1])<.1){seats.push(...j.seats);used.push(j)}
   }
   if(seats.length<n||wheel&&(g==='B'?q.idx!==39:q.seats.length!==4))continue
   let time=max(t,...used.map(o=>o.end)),cost=(serial===1&&q.idx===52?-30:0)+(time-t)+(seats.length-n)*4+rd()*5
   if(reserved&&(q.ledge||q.seats[0].at[1]>76.15))cost-=3
   list.push({time,seats:seats.slice(0,n),used,cost})
  }
  return list.sort((a,b)=>a.cost-b.cost)[0]
 }
 const req={B:0,R:0},traffic=[]
 // The only operating night landing is A1. Wait away from the door beam.
 const landingReservations=[]
 function waitSlot(from,until,west,id){
  const x=west?26.718:53.282
  for(let j=0;j<76;j++){
   let k='EVWAIT'+(west?'A':'B')+'/'+j
   if(free(k,from,until-from)!==from)continue
   reserve(k,from,until)
   let q=[x+(west?1:-1)*(j%4)*.572,66.025+Math.floor(j/4)*.535]
   landingReservations.push([id,from,until,west?'A':'B',q]);return q
  }
  return [west?27.632:52.37,64.843]
 }
 function party(g,t){
  const id=g+'T'+(++serial),isB=g==='B',night=t>=61200,dinner=!isB&&night,lim=(isB?1380:night?1290:900)*60
  const h=rd(),n=serial===1?2:isB?(h<.35?1:h<.88?2:3):h<.09?1:h<.54?2:h<.66?3:h<.86?4:6
  const isRes=rd()<(isB?.2:.7),wheel=rr('D8',.02)&&n<=3,family=n>1&&!isB&&rd()<.084,buggy=family&&rd()<.41,elder=rd()<.09
  const group=readyList(g,t,n,wheel,isRes),wait=group?group.time-t:9999
  const maxWait=(isB?15:20)*60,late=wait>maxWait||t+wait>lim-(isB?1060:1740)
  const westIn=t>=72000,entryEV=westIn?[26.77,67.375]:ev,start=westIn?[[27.49,64.68],...(isB?gateB:gateR).slice(1)]:isB?gateB:gateR,arr=isB?bh:rh,baseAt=late?t+maxWait:t+wait
  const accepted=baseAt+80,bank=group?.used[0],counter=bank?.counter,round=isB&&group?.seats[0]?.surface?.includes('TABLE')
  const queue=late?waitSlot(t,t+maxWait+61,westIn,id):null
  const check=isB?[57.04,62.157]:[39.18,66.285]
  const tag=isRes?'C8 예약 확인':'C5 입장',name=g+(isB?night?' 칵테일':' 티':' 코스')
  const speed=wheel?.8:family?.9:elder?.85:1.15
  const occ=tables.filter(o=>o.team===g&&o.end>t).length/tables.filter(o=>o.team===g).length
  if(occ>=.85)note(t,'G1',id,'피크')
  if(!group||late){
   let p=new Person(id+'-1',t,entryEV,{serial:1010+serial,v:speed,team:g})
   p.go([queue],'C6 대기표').stay(maxWait,'idle','C6 만석 대기',W,'phone').go([entryEV],'K4 다음 EV').stay(31,'idle','K4 퇴장',E)
   denied.push({id,g,t,n});note(t,'C6',id);return
  }
  const {used,seats}=group,s=seats[0],top=stand(s)
  for(let m of [...(isB?['C5']:['C5']),...(isRes?['C8']:[]),n>4?'D4':n>=3?'D3':n===2?'D2':'D1',...(wheel?['D8']:[]),...(family?['D6']:[]),...(buggy?['D7']:[]),...(elder?['D9']:[])])note(t,m,id)
  const walkIn=isB?approach(s):routeR(s)
  const front=isB?crew('B',1,4):crew('R',4,1,2,3),waiters=isB?crew('B',4,5,1):crew('R',5,6,7,8,9,2,3),runners=isB?waiters:crew('R',10,11,8,9,7)
  const lead=isB?[[57.821,62.151],bh,...approach(s)]:[[39.231,66.24],rh,...approach(s)]
  job(front,accepted-58,74,tag+' · 자리 안내',lead,'guide','note',s.facing,{deadline:150})
  let asked=max(690*60,accepted)+(isB?tri(3,4,6)*60:180),ask=counter?60:isB?90:120
  const passTo=isB?[by,...toB(s)]:[pass,...walkIn],toTable=isB?approach(s):[pass,...routeR(s)]
  const tableSide=[s.at[0]-top[0],s.at[1]-top[1]]
  const direct=[[s.at[0],61.093]],server=counter?crew('B',2,3,7):waiters
  let ticket=job(server,asked,ask+37,round?'주문 단말 확인':counter?'바 직접 주문':'메뉴 주문·확인',counter?direct:toTable,'guide','note',counter?S:tableSide,{deadline:240})
  const paidOrder=ticket?ticket.end-13:asked+ask
  if(rr('I1',.03)){note(paidOrder-20,'I1',id);job(waiters,paidOrder,72,'I1 주문 정정',toTable,'guide','note',tableSide)}
  let trays=[],courses=isB?(night&&rr('K3',.3)?2:1):2,tid=serial
  let serviceEnd=paidOrder,repeat=false
  for(let k=0;k<courses;k++){
    let request=paidOrder+(k?isB?1440:540:0),kind=isB?(night?['하이볼','스터','셰이크','생맥주','와인'][(serial+k)%5]:'티·디저트'):k?'본식':'전채'
    let sec=isB?(night?[45,90,120,30,24][(serial+k)%5]:75):Math.round((k?tri(15,18,22):tri(10,12,15))*60)
    if(request+sec>lim-100)break
    if(isB&&k){repeat=true;note(request,'K3',id);job(server,request-44,66,'K3 추가 잔',counter?direct:toTable,'guide','note',counter?S:tableSide)}
    const chef=isB?crew('B',2,3,7):crew('K1',3,4,5,6,1,2)
    const station=isB?[[69.745,61.1],[68.977+serial%3*.804,61.166]]:[[46.15,68.49+serial%4*1.121]]
    const cook=job(chef,request,isB?sec+15:72,kind+' · '+(isB?'잔·얼음·계량':'재료 손질·화구'),station,'stock',isB?'shaker':'port',isB?S:E)
    let end=isB?(cook?.end??request+sec):max((cook?.end||request)+55,request+sec)
    if(isB&&end>request+244)note(request,'G3',id,'바백 지원')
    if(!isB){
     let finish=job(crew('K1',1,2,4,6),end-49,49,kind+' · 플레이팅·검수',[[46.116,71.61],[46.05,k?73.45:70.1]],'stock','tray',W)
     end=finish?.end||end
    }
    if(rr('I2',.01)){note(end,'I2',id);job(chef,end,55,'I2 재제조',station,'stock','port',isB?S:E);end+=65}
    if(isB)job(chef,end,27,'바 완성 · '+(counter?'직접 전달':'ㄱ자 픽업'),counter?direct:[[66.262,61.157]],'guide','cup',counter?S:W)
    let onTable=end+18
    if(!counter){
      let j=job(runners,end+12,74,kind+' · 픽업·서빙',passTo,'bow','tray',tableSide,{pick:isB?1:2,walkProp:'tray',backProp:'',dwell:6})
      if(j){onTable=j.t+32;picks.push({at:isB?[65.691,61.26,1.073]:[45.332,k?73.4:70.12,.912],t:end,end:j.t+10,id,bar:isB})}
    }
    if(onTable>lim-120)onTable=lim-120
    if(onTable-request>1500){note(onTable,'I6',id);job(waiters,onTable,69,'I6 사과·서비스',toTable,'bow','cup',tableSide)}
    if(rr('I3',.01)){job(waiters,onTable,65,'I3 사과·다시 내기',toTable,'bow','tray',tableSide);onTable+=65}
    trays.push({at:onTable,k,kind});serviceEnd=max(onTable,serviceEnd)
  }
  if(isB&&rd()<(night?.55:.22)){
   let j=job(crew('B',6),paidOrder,74,'안주 · 인덕션·프라이어',[[71.063,62.603]],'stock','port',E)
   let t=(j?.t??paidOrder)+tri(8,11,14)*60
   if(t<lim-120){
    job(crew('B',6),t-37,37,'안주 · 주방 패스',[[70.852,62.513]],'guide','tray',S)
    job(crew('B',7,2,3),t,30,'안주 · ㄱ자 전달',[[70.977,61.112],[66.274,61.085]],'guide','tray',W,{walkProp:'tray'})
    job(waiters,t+33,84,'안주 · 서빙',passTo,'guide','tray',tableSide,{pick:1,walkProp:'tray'})
   }
  }
  if(!trays.length)trays.push({at:lim-168,k:0,kind:'마지막 주문'})
  let checkout=min(lim-85,max(serviceEnd+220,accepted+(isB?tri(20,28,35)*60*(repeat?2:1):(dinner?5400:3600))*(family?.8:1)))
  let payment=job(counter?crew('B',2,3,7):[...server,...front],checkout-76,86,'K2 이동 단말 결제',counter?direct:toTable,'guide','card',counter?S:tableSide,{deadline:60})
  let payError=rr('I4',.01),manager=rr('I5',.005)
  if(payError)note(checkout,'I4',id)
  if(manager)job(front,checkout-38,51,'I5 금액 정정',toTable,'guide','card',tableSide)
  if(!payment){
    for(let gap of [148,232,334,435,548]){
     if(checkout-gap<serviceEnd+33)break
     payment=job(counter?crew('B',2,3,7):[...server,...front,...runners],checkout-gap,74,'K2 이동 단말 결제',counter?direct:toTable,'guide','card',counter?S:tableSide,{deadline:gap-73})
     if(payment)break
    }
  }
  if(!payment&&ticket){
    // A bar tab can be closed at the terminal that opened it.
    payment=ticket;ticket.prepay=true;note(ticket.end-21,'K2',ticket.id,'주문과 함께 카드 결제')
  }
  if(!payment){
   let payTeam=counter?crew('B',2,3,7):[...waiters,...front,...runners]
   payment=job(payTeam,max(accepted,checkout-553),34,'K2 현장 결제',counter?direct:toTable,'guide','card',counter?S:tableSide,{deadline:525})
  }
  const leave=min(lim-12,checkout+68)
  if(leave>=lim-55)note(leave-32,'K5',id)
  let clean=job([...runners,...waiters,...front],leave+tri(28,56,92),68,'F9 퇴식·닦기',toTable,'stock','cloth',tableSide,{backProp:'tray',dirty:true,deadline:610})
  if(!clean)clean=job(isB?crew('B',1,4,5,7,2):teams.R,leave+4,68,'F9 퇴식·닦기',toTable,'stock','cloth',tableSide,{backProp:'tray',dirty:true,deadline:980})
  const cleared=clean?clean.end:leave+184
  for(let a of used)a.end=cleared
  const order={id,t,g,n,reserved:isRes,seatAt:accepted,asked,paidOrder,leave,cleared,trays,clean:clean?.id,payment:payment?.id,chairs:seats.map(s=>s.id),counter,round,wheel,night}
  orders.push(order);req[g]+=n
  if(rr('H1',.008)){
    let at=trays[0].at+75
    stains.push({p:top,from:at,to:at+151});marks.push({p:top,t:at,end:at+151})
    job(waiters,at+8,140,'H1 쏟음·H4 닦기',toTable,'stock','mop',tableSide)
  }
  if(rr('H5',.01))job(front,leave+29,85,'H5 분실물 인계',toTable,'guide','phone',tableSide)
  for(let [i,w] of seats.entries()){
    const key=id+'-'+i,pth=approach(w),a=new Person(key,t+i*.78,entryEV,{team:g,serial:3000+serial*6+i,v:speed,wheel:!i&&wheel,buggy:!i&&buggy,kid:family&&i===n-1})
    if(wait>6)a.go([waitSlot(t,baseAt+11,westIn,key)],'C6 대기').until(baseAt,'idle','C6 호출 대기',W,'phone')
    a.go(start,tag).go([check],tag).stay(18,'guide',tag,isB?N:W,isRes?'phone':'').go([arr,...pth,xy(w.at)],'안내·착석')
    const sit=(until,label,item)=>a.until(until,'sit',label,w.facing,item,w)
    sit(asked,'D3 메뉴 확인',round?'phone':'note')
    sit(paidOrder,payment?.prepay?'K2 주문·선결제':counter?'카운터 주문':round?'주문 단말':'서버에게 주문',payment?.prepay?'card':'note')
    sit(trays[0].at,'D3 일행 대기','')
    const wcGo=checkout-a.t>585&&rd()<(isB&&night?.4:.22)
    if(wcGo){
     const at=a.t+min(693, (checkout-a.t-410)*.51),familyWC=a.wheel||a.buggy
     sit(at,'D2 대화','')
     const go=rev(pth).concat([arr],rev(start).slice(1,-1),isB?[eastHall]:[lift],familyWC?[[67.17,64.71],[67.19,63.824],[67.179,63.115]]:[[66.44,64.781],[66.44,65.542]])
     const d=tri(180,240,300),to=free('wc/'+(familyWC?'access':'east'+i%3),a.t,d+58)
     if(to-a.t<130){
      sit(to,'E2 화장실 대기','phone');reserve('wc/'+(familyWC?'access':'east'+i%3),to,to+d+58)
      a.go(go,'E1 화장실').stay(d,'idle',familyWC?'E3 가족 화장실':'E1 화장실',N).go([...rev(go),xy(w.at)],'자리 복귀')
     }
    }
    sit(checkout-64,repeat?'D2 대화·K3 한 잔 더':'D2 대화·식사','')
    sit(checkout,payment?.prepay?'영수증 확인':payError?'I4 다른 카드':'K2 계산',i?'':'card')
    sit(leave,leave>=lim-55?'K5 마감 안내':'K2 퇴장 준비','phone')
    const delay=tri(120,250,600)*(options.evFault?2:1),westOut=a.t+delay+52>=72000
    let evDoor=westOut?[26.756,67.375]:[53.126,serial%2?67.375:70.92]
    a.go([...rev(pth),arr,...rev(start).slice(1,-1),westOut?[27.49,64.71]:lift],'K4 손님 EV')
    const goal=waitSlot(a.t,a.t+delay+38,westOut,key)
    a.go([goal],'K4 대기선으로')
    a.stay(min(delay,max(1,82793-a.t)),'idle','K4 EV 대기',westOut?W:E,'phone').go([evDoor],'K4 승차')
    for(let j=0;j<trays.length;j++){
     const v=trays[j];dishes.push({id:key,from:v.at,to:trays[j+1]?.at||cleared-32,at:w.put,kind:v.kind,bar:isB,phase:j,night})
    }
  }
 }
 for(let g of ['B','R']){
   let periods=g==='B'?[[688,1017,183],[1020,1350,152]]:[[690,839,116],[1020,1260,157]]
   if(g==='B'){party(g,688*60-49);party(g,688*60+14)}
   for(let [start,end,rate] of periods)for(let t=start*60+4;t<end*60;t+=rate*(.67+.68*rd())/(options.demand||1)){
     party(g,t)
   }
   note(endOf(g),'F12',g,'마지막 주문')
 }
 function endOf(g){return (g==='B'?1350:1260)*60}
 for(let t=690*60;t<=1380*60;t+=60){
  let hot=orders.filter(v=>v.g==='R'&&v.paidOrder<t&&v.trays.at(-1).at>t).length
  let bar=orders.filter(v=>v.g==='B'&&v.paidOrder<t&&v.trays[0].at>t).length
  if(hot>=10)note(t,'G4','K1','주문 순번·캡틴 대기 안내')
  if(bar>=6)note(t,'G3','B','바백 지원')
  traffic.push([t,hot,bar])
 }
 const walk=(from,path)=>walkLegs25(from,path).reduce((a,p,j,path)=>a+hypot(p[0]-(path[j-1]||from)[0],p[1]-(path[j-1]||from)[1]),0)
 const offsite=[]
 for(let m of shifts){
   let {group:g,n,home,id,role,index,start,end,exit}=m
   const p=new Person(id,start-855,locker,{staff:index,team:g,role,v:1.3,serial:5000+index})
   p.stay(270,'stock','B1 사물함·환복',E,'note')
   const back=rev(lPath).concat(rev(exit),[home])
   p.go(back,'B1 출근').until(start,'guide','B1 업무 확인',S,'note')
   const standby=g==='B'?n===6?E:n===1?S:n===4||n===5?W:S:g==='K1'?home[0]<47?E:W:g==='R'?n>9?E:N:N
   const idle=until=>{
    if(p.t>=until)return
    if(until-p.t>135&&g==='COMMON'){
     const run=n===1||n===2?[[52.25,64.65],[66.243,64.717],[66.43,65.325]]:[[52.06,64.784],[39.71,64.63],[25.28,64.82]]
     p.go(run,n<=2?'E4 청소 순회':'순회',n<=2?'mop':'note').stay(33,'stock',n<3?'E5 비품 보충':'순회 확인',N,n<=2?'mop':'phone').go([...rev(run),home],'순회 복귀')
    }
    while(until-p.t>96&&g!=='COMMON'){
     let r
     if(g==='B')r=n===1?[[57.063,61.72],[59.82,61.139]]:n===6?[[70.838,62.61],[71.095,62.84]]:n===4?[[64.211,61.178],[65.058,61.192]]:n===5?[[60.075,61.255],[60.12,59.757]]:[[68.306+n*.355,61.158],[69.788,61.149]]
     else if(g==='K1')r=home[0]<47?[[46.109,70.190],[46.192,72.015]]:[[49.129,71.259],[49.525,69.732]]
     else if(n===4||n===1)r=[[home[0],67.159],[39.3,67.2]]
     else if(home[0]>43)r=[[44.392,71.162],[44.391,72.816]]
     else r=[[home[0]+(home[0]>37?-.65:.65),home[1]],[home[0]+(home[0]>37?-1.29:1.29),home[1]]]
     p.stay(16+((index+Math.floor(p.t))%15),'idle','대기·주변 확인',standby)
     p.go(r,'G5 순회·보충').stay(24,'stock',g==='K1'?'패스·식기 점검':g==='R'?'세팅·냅킨 정돈':'도구 점검·물기 제거',standby,g==='K1'?'port':'cloth').go([...rev(r),home],'G5 복귀')
    }
    p.until(until,g==='K1'?'stock':'idle',g==='K1'?'화구·재료 점검':'업무 대기',standby,g==='K1'?'port':'')
   }
   for(let j of m.calendar.sort((a,b)=>a.t-b.t)){
    idle(j.t)
    let route=j.route
    if(g==='B'&&n===6&&route[0]?.[1]<61.63)route=[[68.454,62.69],[68.454,61.175],...route]
    let returnPath=[...rev(route),home],speed=j.walkProp==='tray'?1:1.3
    if(j.code.startsWith('VIP'))returnPath=[...rev(vipWay),home]
    let x=walk(home,route)/speed,y=walk(route.at(-1)||home,returnPath)/(j.backProp==='tray'?1:1.3)
    let stage=j.pick?route.slice(0,1):[]
    if(j.pick)p.go(stage,'픽업대로').stay(2,'guide','픽업',g==='R'?E:W,'tray')
    p.go(j.pick?route.slice(1):route,j.code,j.walkProp||(j.prop==='cart'?'cart':''),speed)
    let until=max(p.t+1,j.end-y)
    if(j.code.includes('F9')){
     p.stay(8,'bow','F9 접시 회수',j.dir,'tray');p.until(until,'stock',j.code,j.dir,'cloth')
    }else if(j.prop==='shaker'){
     p.stay(4,'guide','잔 꺼내기',S,'cup');p.stay(4,'stock','얼음·계량',S,'port');p.until(until,'stock',j.code,j.dir,'shaker')
    }else p.until(until,j.mode,j.code,j.dir,j.prop,j.seat)
    p.go(returnPath,j.code+' · 복귀',j.backProp||'',j.backProp==='tray'?1:1.3)
    j.actualEnd=p.t
   }
   idle(end)
   p.go(exit.concat(lPath),'B3 퇴근').stay(281,'stock','B3 환복',E,'note')
 }
 return {orders,dishes,picks,landingReservations,events,work,shifts,traffic,denied,reservations,vip,req,tables}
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
 pay=[19.55,60.8],pick=[18.85,60.8],ret=[18.04,60.83],kiosk=[22.2,61.72],pass=[18.4,62.13],prep=[19.45,62.8],
 west=[8.5,64.7],back=[23.35,64.7],rest=[8.48,66.12],locker=[8.14,68.7],wash=[20.55,62.91],store=[6.64,66.83],
 counter=[19.46,62.08],origin=[27.51,64.72],side=[17.55,62.12],deliver=[18.89,62.08],freight=[5.25,65.6],
 supply=[22.34,63.31],evIn=[26.41,67.37],evOut=[26.41,70.93]
 const enter=[hall,[25.1,61.81],entry,[22.82,61.8],[22.27,60.61],turn,corner],out=enter.slice().reverse()
 const rear=[[19.46,62.15],prep,[21.71,63.26],[23.35,63.32],[23.35,63.8],back],sw=[west,[8.5,65.6],rest],lockerWay=[[8.04,67.31],locker],stockWay=[[7.90,66.13],[7.471,66.164],[7.18,66.69],store]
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
 // Service lanes in drawing coordinates. Reverse trips use the same corners.
 function corners25(p,q){
   let [x,y]=p,[u,v]=q
   if(x===u&&y===v)return []
   if(x>u)return corners25(q,p).reverse()
   if(x>=29&&u<45.15&&Math.min(y,v)>65.6){
    if(u>44.38&&v===71.73&&x<43.82){
      let yy=y<68?67.29:y<70.4?69.64:y<73.7?72.495:75.568
      return [[x,yy],[44.353,yy]]
    }
    if(x<38.34&&u===39.231)return y>68?[[39.425,69.543],[39.425,67.25]]:[[x,67.28],[39.224,67.28]]
    if(Math.min(y,v)<67.5&&Math.max(y,v)>69&&x>39&&u<40.3)return y>v?[[39.445,69.53],[39.445,67.3]]:[[39.445,67.3],[39.445,69.53]]
   }
   if(x>=45.16&&x<46.93&&u>48.33&&u<50.71&&Math.min(y,v)>=65.62&&Math.max(y,v)>67.64){
     let lane=y+v<141?66.88:74.16
     return [[46.327,lane],[49.034,lane]]
   }
   if(x>=56&&u<=76&&Math.min(y,v)>57.6&&Math.max(y,v)<63.8){
    if(x<60.5&&u>62.78&&Math.min(y,v)>60&&Math.max(y,v)<63.7)
      return [[59.92,61.132],[60.115,61.145],[60.115,59.464],[63.633,59.452],[63.68,61.12]]
    if(x<60&&u===60.455&&y===63.35)return [[x,62.524],[60.455,62.514]]
    if(x===60.455&&u===64.42)return [[60.087,59.335]]
   }
   if(x>71.48&&u>73.26&&y===68.725&&v===68.725)return [[72.15,68.245],[73.356,68.245]]
   return []
 }
 function walkLegs25(p,path){
   let r=[]
   for(let q of path){r.push(...corners25(p,q),q);p=q}
   return r
 }
 class Person{
  constructor(id,t,p,style={}){Object.assign(this,{id,t,p,v:1.15,dir:N,a:[],first:t},style);agents.push(this)}
  stay(len,mode,label,dir=this.dir,item='',seat=null,tag=''){
   if(len>.001){this.dir=dir;this.a.push([this.t,this.t+=len,this.p,this.p,mode,label,dir,item,seat,tag])}
   return this
  }
  until(t,...args){return this.stay(t-this.t,...args)}
  go(path,label='',item='',speed=item==='tray'?.9:this.v){
   if(this.team)path=walkLegs25(this.p,path)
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
   stay('sit',meal?'A2 식사':n===4?'A5 벤치':'A1 휴게',n%2?S:N,meal?'lunch':'phone',23,{id:idx,at:[...loc,.45]})
   break}
  case 'A4':{walk(kitchen.concat([[i%2?10.45:13.48,64.67],[i%2?10.45:13.48,65.57]]),'A4 화장실');stay('off','A4 화장실',N,'',18);break}
  case 'B5':walk(kitchen.concat([[24.55,64.7]]));stay('guide','B5 개점 회의',E);break
  case 'B2':walk([home[i]]);stay('guide','B2 인수인계',i===1?E:W,'note');break
  case 'PAY':walk(base);stay('guide','주문 접수·결제',S,'card',2);break
  case 'F1':walk([[20.26,62.11]]);a.stay(660,'stock','F1 예열',S).go([prep,supply],'잔 준비').stay(580,'stock','F1 선반',N);a.go([prep,...rev(rear.slice(0,1)),home[i]],'기계로');stay('guide','F1 맛 맞추기',S,'cup');break
  case 'F2':walk(goHall.concat(stockWay),'F2 창고 보충')
   a.stay(180,'stock','F2 적재',N,'cart').go(rev(stockWay).concat(rev(sw),[back,[21.71,63.26],[23.35,63.32],supply]),'원두·우유·컵 운반','cart',.85)
   route=[...base,prep,supply];stay('stock','F2 보충',N,'crate',10);break
  case 'BREW':case 'REMAKE':{
   let dr=j.brew===210,ix=+(j.station==="B")
   if(id==='REMAKE')a.go([...base,prep,wash],'I2 재제조').stay(7,'bow','폐기',N).go([prep,counter])
   let station=dr?[21.58,62.08]:[20.09+ix*.494,62.08]
   if(floor)a.go(base)
   a.go([[20.98+ix*.29,62.14]],'원두').stay(11,'guide','분쇄',S,'port')
   a.go([station],'제조').stay(j.brew*.55,'stock',dr?'드립 추출':'에스프레소 추출',S,'cup')
   if(!dr&&j.brew>90)a.go([counter,prep,[19.91,62.9]],'제빙기').stay(6,'guide','얼음',N,'cup').go([prep,counter,station])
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
   let r=[[5.25,66.581],[6.34,66.60],store]
   loader.go(r,'F7 입고','cart').stay(336,'stock','F7 적재',N,'crate').go(rev(r).concat([freight]),'빈 카트','cart')
 }
 for(let i=0;i<3;i++){
  let a=new Person('WC-'+i,(676+i*206)*60,supply,{staff:6,role:'미화',v:1.3}),path=[[21.71,63.26],[23.35,63.32],back,[12.8,64.68],[12.8,63.92]]
  a.go(path,'E5 소모품','crate').stay(120,'stock','E5 보충',S,'crate')
  const start=free('family',a.t,182);reserve('family',start,start+182)
  a.until(start,'idle','사용 중',S).stay(180,'off','E4 청소',S)
  marks.push({t:start,end:a.t,p:[13.53,64]});a.go(rev(path).concat([supply]),'복귀')
 }
 const dining=Dining25({D,walkLegs25,Person,agents,log,free,reserve,options,stains,marks})
 if(!agents.some(a=>a.a.some(v=>v[5].includes('C11'))))visit(70320)
 const api={dining,agents,events,jobs,holds,orders,dishes,seats,stains,marks,roster,visits,loss,options}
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
   const a=new Person(v.id,t,[v.x,v.y],{staff:v.who.staff,role:v.who.role,team:v.who.team,kid:v.who.kid,wheel:v.who.wheel,serial:v.who.serial})
   agents.pop()
   if(kind==='fire'){
    let r=[],x=v.x,y=v.y
    if(x>50){
      if(y<63.82&&x>=67.9&&y>61.64&&x<72.1)r=[[70.92,62.77],[70.95,64.7]]
      else if(y<63.82&&x>=65.5&&y>=60.16)r=[[68.44,61.12],[68.44,62.67],[70.94,62.73],[70.94,64.7]]
      else if(y<63.82)r=x<60.8?[[57.22,61.78],[54.75,61.78],[54.75,64.65]]:[[x,59.32],[64.9,59.32],[64.9,64.65]]
      else if(y>65.6&&x>71)r=[[71.76,66.67],[71.52,64.64]]
      else r=[[x,64.65]]
      r.push([58.94,64.65],[58.94,65.61])
    }else if(x>=29.27&&y>65.55){
      r=x>45.16?[[x<47?46.1:49.23,66.67],[49.45,66.67],[49.45,64.64]]:[[39.54,y],[39.54,67.38],[40,65.6],[40,64.64]]
      r.push([58.94,64.65],[58.94,65.61])
    }
    else{
     if(y<63.82){
      if(y>61.67&&x>18.4&&x<=23.91)r=y>62.62?[[21.71,63.26],[23.35,63.32],back]:rear
      else if(x>=21.5)r=[entry,[25.13,61.81],hall]
      else r=[...(v.seat?rev(approach(v.seat)):jEscape(v)),[15.1,59.62],[15.1,63.8],[15.1,64.66]]
     }else if(y>65.63)r=x<9?[[8.04,67.2],rest,west]:[origin]
     r.push([21.24,64.65],[21.24,65.58])
    }
    if(a.staff===0)a.stay(5,'guide','J3 대피 안내',S)
    if(a.staff===1&&v.x>18.43&&v.y>61.65&&v.y<62.6){a.go([counter,prep,[21.73,63.28],[23.34,63.32]],'J1 K급 확인').stay(3,'guide','J1 K급 확인',W);r=[prep,[21.71,63.26],[23.35,63.32],back,[21.24,64.65],[21.24,65.58]]}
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
  if(['zone','guide','sign','exitsign','tablet','ledge','fire'].includes(it.kind))continue
  let [x,y]=it.center,[w,d]=it.size
  
  blockers.push(it.box||[x-w*.5,y-d*.5,x+w*.5,y+d*.5])
 }
 for(let wall of D.walls||[]){
  if(wall.kind==='door')continue
  let [x,y]=wall.a,[u,v]=wall.b
  
  blockers.push([min(x,u),min(y,v),max(x,u),max(y,v)])
 }
 function clear25(x,y,u,v){
  if(u<3.95||v<57.95||u>75.87||v>77.69)return false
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
    if(x>=51.21&&x<=53.71&&y>65.6){
     for(let i=0;i<68;i++)points.push([53.343-(i%4)*.559,Math.min(74.75,Math.max(65.97,y-4.15)+Math.floor(i/4)*.535)])
    }
    let best=moving?.81:1.32
    for(let p of points){let d=hypot(p[0]-x,p[1]-y);if(d<best&&ok(...p)&&clear25(x,y,...p)){best=d;v.x=p[0];v.y=p[1]}}
    if(v.x===x&&v.y===y)for(let [dx,dy] of skirts){
      if(moving&&hypot(dx,dy)>1.05)break
      if(ok(x+dx,y+dy)&&clear25(x,y,x+dx,y+dy)){v.x=x+dx;v.y=y+dy;break}
    }
   }
   if(v.mode!=='sit'&&!ok(v.x,v.y)){
    // At a crowded landing a waiting party keeps its booked places. A walker
    // passes the row outside the door beam. Never move a seated customer.
    const pocket=(x>50.68&&x<53.73||x>26.28&&x<29.26)&&y>65.58
    let found=false
    for(let radius=.375;radius<(pocket?3.6:1.43)&&!found;radius+=.11){
     for(let n=0;n<24;n++){
      const u=x+radius*Math.cos(n*Math.PI/12),w=y+radius*Math.sin(n*Math.PI/12)
      if(pocket&&(u>53.54||u<51.449&&x>50.68||x<30&&(u<26.44||u>28.54)))continue
      if(!ok(u,w)||!clear25(u,w,u,w))continue
      if(!pocket&&!(x<17&&y>60)&&!clear25(x,y,u,w))continue
      v.x=u;v.y=w;found=true;break
     }
    }
   }
   used.push(v)
  }
  return rows
 }

 const bins=new Map()
 for(let a of agents)for(let b=Math.floor(a.first/300);b<=Math.floor(a.t/300);b++){
   if(!bins.has(b))bins.set(b,[])
   bins.get(b).push(a)
 }
 api.sample=t=>{
  let list=[]
  if(incident&&t>=incident.t+(incident.kind==='fire'?86400:incident.kind==='medical'?600:180))incident=null
  for(let a of incident?incident.paths:bins.get(Math.floor(t/300))||[]){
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
 const box25=sprites(new T.BoxGeometry(),960),soft25=sprites(new T.SphereGeometry(1,5,4),2860),jar25=sprites(new T.CylinderGeometry(1,.86,1,7),700)
 const farSoft25=new T.SphereGeometry(1,5,3),nearSoft25=soft25.geometry
 const small04=sprites(new T.CylinderGeometry(1,.86,1,5),300)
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
 // a25.04. Only these 31 IDs use this rig. Guests and relief staff stay on Model21.
 const staff04={"C-01":{"k":"C1","card":0,"hair":"half","cheek":0.97,"jaw":0.92,"nose":1,"skin":15843753,"hairCol":6636600,"height":1.63,"width":0.95,"roll":0,"hem":0,"top":75,"belt":162,"uni":"CM","coat":8295544,"sleeve":15327699,"leg":4870720,"shoe":6701614,"glove22":0,"staff":true,"team04":true,"male":0,"name":"매니저","skirt":0,"cut":"team04","face":0,"id":"C-01"},"C-02":{"k":"C2","card":1,"hair":"tuck","cheek":0.92,"jaw":0.92,"nose":1.12,"skin":15711903,"hairCol":2696487,"height":1.8,"width":1.01,"roll":1.18,"hem":274,"top":72,"belt":161,"uni":"CB","coat":14207923,"sleeve":9414282,"leg":4870720,"shoe":16052456,"glove22":0,"staff":true,"team04":true,"male":1,"name":"바리스타","skirt":0,"cut":"team04","face":1,"id":"C-02"},"C-03":{"k":"C3","card":2,"hair":"high","cheek":1.02,"jaw":1.13,"nose":0.89,"skin":16237740,"hairCol":3024166,"height":1.56,"width":0.92,"roll":1.24,"hem":283,"top":85,"belt":169,"uni":"CB","coat":14207923,"sleeve":9414282,"leg":4870720,"shoe":16052456,"glove22":0,"staff":true,"team04":true,"male":0,"name":"바리스타","skirt":0,"cut":"team04","face":2,"id":"C-03"},"C-04":{"k":"C4","card":3,"hair":"braid","cheek":0.98,"jaw":1.06,"nose":0.94,"skin":16106667,"hairCol":3680548,"height":1.65,"width":0.98,"roll":1.22,"hem":274,"top":76,"belt":159,"uni":"CB","coat":14207923,"sleeve":9414282,"leg":4870720,"shoe":16052456,"glove22":0,"staff":true,"team04":true,"male":0,"name":"계산","skirt":0,"cut":"team04","face":3,"id":"C-04"},"C-05":{"k":"C5","card":4,"hair":"curls","cheek":0.95,"jaw":1,"nose":1.1,"skin":14063991,"hairCol":3351841,"height":1.85,"width":1.07,"roll":1.22,"hem":276,"top":73,"belt":165,"uni":"CB","coat":14207923,"sleeve":9414282,"leg":4870720,"shoe":16052456,"glove22":0,"staff":true,"team04":true,"male":1,"name":"홀","skirt":0,"cut":"team04","face":4,"id":"C-05"},"B-01":{"k":"B1","card":5,"hair":"bob","cheek":1,"jaw":1.14,"nose":0.97,"skin":15709854,"hairCol":2630951,"height":1.68,"width":0.96,"roll":0,"hem":0,"top":73,"belt":159,"uni":"BM","coat":6168363,"sleeve":1842206,"leg":1842206,"shoe":1775897,"glove22":0,"staff":true,"team04":true,"male":0,"name":"매니저","skirt":0,"cut":"team04","face":5,"id":"B-01"},"B-02":{"k":"B2","card":6,"hair":"knot","cheek":0.96,"jaw":1.05,"nose":1.08,"skin":13932661,"hairCol":2367779,"height":1.78,"width":1.08,"roll":1.05,"hem":270,"top":76,"belt":162,"uni":"BT","coat":1842206,"sleeve":1842206,"leg":1842206,"shoe":1447448,"glove22":0,"staff":true,"team04":true,"male":1,"name":"바텐더","skirt":0,"cut":"team04","face":6,"id":"B-02"},"B-03":{"k":"B3","card":7,"hair":"low","cheek":0.93,"jaw":0.89,"nose":1.07,"skin":15973533,"hairCol":2301728,"height":1.7,"width":0.96,"roll":1.08,"hem":263,"top":72,"belt":152,"uni":"BT","coat":1842206,"sleeve":1842206,"leg":1842206,"shoe":1447448,"glove22":0,"staff":true,"team04":true,"male":0,"name":"바텐더","skirt":0,"cut":"team04","face":7,"id":"B-03"},"B-04":{"k":"B4","card":8,"hair":"sweep","cheek":1.01,"jaw":1.14,"nose":0.98,"skin":16040360,"hairCol":2630439,"height":1.75,"width":1.05,"roll":0,"hem":0,"top":75,"belt":162,"uni":"BS","coat":6168363,"sleeve":1842206,"leg":1842206,"shoe":1250328,"glove22":0,"staff":true,"team04":true,"male":1,"name":"서버","skirt":0,"cut":"team04","face":8,"id":"B-04"},"B-05":{"k":"B5","card":9,"hair":"wave","cheek":1.04,"jaw":1.05,"nose":0.86,"skin":16171945,"hairCol":3418664,"height":1.58,"width":0.95,"roll":0,"hem":0,"top":79,"belt":161,"uni":"BS","coat":6168363,"sleeve":1842206,"leg":1842206,"shoe":1250328,"glove22":0,"staff":true,"team04":true,"male":0,"name":"서버","skirt":0,"cut":"team04","face":9,"id":"B-05"},"B-06":{"k":"B6","card":10,"hair":"band","cheek":1.07,"jaw":1.18,"nose":1.04,"skin":13934976,"hairCol":3683638,"height":1.74,"width":1.25,"roll":1.52,"hem":294,"top":78,"belt":165,"uni":"BK","coat":7218739,"sleeve":2236962,"leg":1842206,"shoe":1644825,"glove22":0,"staff":true,"team04":true,"male":1,"name":"주방 요리사","skirt":0,"cut":"team04","face":10,"id":"B-06"},"B-07":{"k":"B7","card":11,"hair":"band","cheek":0.97,"jaw":1.01,"nose":0.97,"skin":9917491,"hairCol":2563869,"height":1.68,"width":1.03,"roll":1.5,"hem":290,"top":79,"belt":162,"uni":"BK","coat":7218739,"sleeve":2236962,"leg":1842206,"shoe":1644825,"glove22":0,"staff":true,"team04":true,"male":1,"name":"바백","skirt":0,"cut":"team04","face":11,"id":"B-07"},"R-01":{"k":"R1","card":12,"hair":"silver","cheek":1.01,"jaw":1.06,"nose":1.02,"skin":15316627,"hairCol":11578536,"height":1.64,"width":0.97,"roll":0,"hem":0,"top":74,"belt":162,"uni":"RM","coat":2042436,"sleeve":2042436,"leg":2042436,"shoe":1579033,"glove22":0,"staff":true,"team04":true,"male":0,"name":"지배인","skirt":0,"cut":"team04","face":12,"id":"R-01"},"R-02":{"k":"R2","card":13,"hair":"part","cheek":1,"jaw":1.15,"nose":1.08,"skin":15051910,"hairCol":2828584,"height":1.81,"width":1.07,"roll":0,"hem":0,"top":69,"belt":160,"uni":"RV","coat":2042436,"sleeve":16316662,"leg":2042436,"shoe":1644825,"glove22":0,"staff":true,"team04":true,"male":1,"name":"캡틴","skirt":0,"cut":"team04","face":13,"id":"R-02"},"R-03":{"k":"R3","card":14,"hair":"crown","cheek":0.96,"jaw":0.95,"nose":1.14,"skin":15908772,"hairCol":4797486,"height":1.66,"width":0.96,"roll":0,"hem":0,"top":75,"belt":160,"uni":"RV","coat":2042436,"sleeve":16316662,"leg":2042436,"shoe":1644825,"glove22":0,"staff":true,"team04":true,"male":0,"name":"캡틴","skirt":0,"cut":"team04","face":14,"id":"R-03"},"R-04":{"k":"R4","card":15,"hair":"flip","cheek":0.97,"jaw":0.87,"nose":0.89,"skin":16238256,"hairCol":5190442,"height":1.67,"width":0.96,"roll":0,"hem":0,"top":73,"belt":159,"uni":"RH","coat":2042436,"sleeve":2042436,"leg":2042436,"shoe":1579033,"glove22":0,"staff":true,"team04":true,"male":0,"name":"안내","skirt":0,"cut":"team04","face":15,"id":"R-04"},"R-05":{"k":"R5","card":16,"hair":"quiff","cheek":1,"jaw":1,"nose":0.97,"skin":15841940,"hairCol":2630951,"height":1.72,"width":1.03,"roll":0,"hem":295,"top":73,"belt":164,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":1,"name":"서버","skirt":0,"cut":"team04","face":16,"id":"R-05"},"R-06":{"k":"R6","card":17,"hair":"bangs","cheek":0.94,"jaw":0.93,"nose":0.92,"skin":16172724,"hairCol":2629408,"height":1.62,"width":0.92,"roll":0,"hem":289,"top":74,"belt":156,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":0,"name":"서버","skirt":0,"cut":"team04","face":17,"id":"R-06"},"R-07":{"k":"R7","card":18,"hair":"line","cheek":1.05,"jaw":1.12,"nose":1.15,"skin":13338725,"hairCol":2498076,"height":1.77,"width":1.14,"roll":0,"hem":293,"top":69,"belt":162,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":1,"name":"서버","skirt":0,"cut":"team04","face":18,"id":"R-07"},"R-08":{"k":"R8","card":19,"hair":"clip","cheek":0.94,"jaw":0.94,"nose":1,"skin":15579033,"hairCol":3417633,"height":1.61,"width":0.95,"roll":0,"hem":290,"top":79,"belt":159,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":0,"name":"서버","skirt":0,"cut":"team04","face":19,"id":"R-08"},"R-09":{"k":"R9","card":20,"hair":"crop","cheek":1.09,"jaw":1.19,"nose":0.92,"skin":15579027,"hairCol":3025191,"height":1.7,"width":1.2,"roll":0,"hem":298,"top":74,"belt":177,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":1,"name":"서버","skirt":0,"cut":"team04","face":20,"id":"R-09"},"R-10":{"k":"R10","card":21,"hair":"straight","cheek":1.06,"jaw":1.08,"nose":0.92,"skin":15643794,"hairCol":2628890,"height":1.73,"width":1.13,"roll":0,"hem":303,"top":76,"belt":171,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":1,"name":"러너","skirt":0,"cut":"team04","face":21,"id":"R-10"},"R-11":{"k":"R11","card":22,"hair":"ash","cheek":1.01,"jaw":1.12,"nose":1,"skin":16106662,"hairCol":11241841,"height":1.65,"width":1.01,"roll":0,"hem":302,"top":74,"belt":164,"uni":"RS","coat":16316662,"sleeve":16316662,"leg":2042436,"shoe":1644829,"glove22":0,"staff":true,"team04":true,"male":0,"name":"러너","skirt":0,"cut":"team04","face":22,"id":"R-11"},"K1-01":{"k":"K1","card":23,"hair":"chef","cheek":1.08,"jaw":1.18,"nose":1.15,"skin":14064505,"hairCol":5657170,"height":1.76,"width":1.23,"roll":1.56,"hem":303,"top":100,"belt":180,"uni":"KC","coat":2042436,"sleeve":2236962,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":1,"name":"주방장","skirt":0,"cut":"team04","face":23,"id":"K1-01"},"K1-02":{"k":"K2","card":24,"hair":"mini","cheek":0.98,"jaw":0.98,"nose":1.03,"skin":15448726,"hairCol":3089698,"height":1.63,"width":0.99,"roll":1.54,"hem":294,"top":76,"belt":164,"uni":"RK","coat":2042436,"sleeve":16777215,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":0,"name":"부주방장","skirt":0,"cut":"team04","face":24,"id":"K1-02"},"K1-03":{"k":"K3","card":25,"hair":"shaved","cheek":1.01,"jaw":1.11,"nose":1.04,"skin":13076068,"hairCol":4797736,"height":1.79,"width":1.16,"roll":0.79,"hem":296,"top":75,"belt":164,"uni":"RK","coat":2042436,"sleeve":16777215,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":1,"name":"라인 요리사","skirt":0,"cut":"team04","face":25,"id":"K1-03"},"K1-04":{"k":"K4","card":26,"hair":"round","cheek":1.1,"jaw":1.16,"nose":0.85,"skin":15380623,"hairCol":3155494,"height":1.71,"width":1.2,"roll":1.58,"hem":294,"top":77,"belt":162,"uni":"RK","coat":2042436,"sleeve":16777215,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":1,"name":"라인 요리사","skirt":0,"cut":"team04","face":26,"id":"K1-04"},"K1-05":{"k":"K5","card":27,"hair":"tie","cheek":0.98,"jaw":0.98,"nose":0.92,"skin":16105897,"hairCol":3089441,"height":1.6,"width":0.97,"roll":1.52,"hem":290,"top":77,"belt":162,"uni":"RK","coat":2042436,"sleeve":16777215,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":0,"name":"라인 요리사","skirt":0,"cut":"team04","face":27,"id":"K1-05"},"K1-06":{"k":"K6","card":28,"hair":"grey","cheek":0.95,"jaw":0.9,"nose":1.25,"skin":14065022,"hairCol":6775392,"height":1.72,"width":1.04,"roll":1.54,"hem":294,"top":76,"belt":164,"uni":"RK","coat":2042436,"sleeve":16777215,"leg":3815994,"shoe":1776414,"glove22":0,"staff":true,"team04":true,"male":1,"name":"라인 요리사","skirt":0,"cut":"team04","face":28,"id":"K1-06"},"K1-07":{"k":"K7","card":29,"hair":"netred","cheek":1.09,"jaw":1.16,"nose":0.96,"skin":14460029,"hairCol":6961452,"height":1.55,"width":1.05,"roll":0.67,"hem":307,"top":84,"belt":174,"uni":"RD","coat":2042436,"sleeve":10132122,"leg":1842206,"shoe":1447448,"glove22":15909424,"staff":true,"team04":true,"male":0,"name":"설거지","skirt":0,"cut":"team04","face":29,"id":"K1-07"},"K1-08":{"k":"K8","card":30,"hair":"net","cheek":0.98,"jaw":0.95,"nose":1.06,"skin":14392952,"hairCol":5064002,"height":1.65,"width":0.97,"roll":0.67,"hem":306,"top":81,"belt":169,"uni":"RD","coat":2042436,"sleeve":10132122,"leg":1842206,"shoe":1447448,"glove22":15909424,"staff":true,"team04":true,"male":1,"name":"설거지","skirt":0,"cut":"team04","face":30,"id":"K1-08"}}
 const book04=new Image()
 let portraitsClosed04=false
 const art04=new Promise((ok,fail)=>{
   book04.onload=()=>{stats.art=31;ok()}
   book04.onerror=()=>fail(Error('16F crew atlas'))
   book04.src='packs/crew16-04.webp?v=25i4'
 })
function cast04(st,level,THREE=T){
 const glove22=st.glove22
 const old=THREE.ColorManagement.legacyMode
 try{
const T=THREE, V=(...a)=>new T.Vector3(...a), Q=()=>new T.Quaternion(), col=c=>new T.Color(c), vec=p=>p.isVector3?p:V(...p), X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1), negY=V(0,-1,0)
const {sin,cos,sqrt,abs,exp,pow,max,min,atan2,PI}=Math, tau=PI*2
const sat=x=>max(0,min(1,x)),ease=u=>(u=sat(u),u*u*(3-2*u)),smooth=(a,b,t)=>ease((t-a)/(b-a)),bell=(x,w)=>exp(-(x*x)/(w*w)),mix=(a,b,u)=>a+(b-a)*u
T.ColorManagement.legacyMode=false
function group(p,name){let g=new T.Group;g.name=name||'';if(p)p.add(g);return g}
function mat(c,r=.8,m=0,extra={}){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra})}
function unlit(c,extra={}){return new T.MeshBasicMaterial({color:c,...extra})}
function add(p,g,m,n=''){let o=new T.Mesh(g,m);o.name=n;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function sphere(p,m,x,y,z,rx,ry,rz,n=16,k=10){
 let o=add(p,new T.SphereGeometry(1,n,k),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);return o}
function cube(p,m,x,y,z,w,h,d){let o=add(p,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cylinder(p,m,x,y,z,a,b,h,n=24){let o=add(p,new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);return o}
function geo(arr,idx,uv,colors){
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(idx)
 if(uv?.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors?.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();return g}
function grid(p,m,n,w,cb,closed=false,reverse=false,name=''){
 let a=[],ix=[],uv=[],cs=[],s=closed?n:n+1
 for(let i=0;i<=w;i++)for(let j=0;j<s;j++){
   let v=cb(j/n,i/w,i,j)
   a.push(v[0],v[1],v[2]);if(v[3]!=null)uv.push(v[3],v[4]);if(v[5]!=null){const c=v[5];if(typeof c==='number')cs.push(c,c,c);else cs.push(c.r,c.g,c.b)}
   if(i<w&&j<n){let k=i*s+j,t=i*s+(j+1)%s;ix.push(k,k+s,t,t,k+s,t+s)}
 }
 if(reverse)ix.reverse()
 if(cs.length)m.vertexColors=true
 return add(p,geo(a,ix,uv,cs),m,name)
}
// Section rows use the original drawing's vertical scale. Z is forward.
function loft(p,m,rows,n,adjust,ox=0,oy=1680,oz=0){
 return grid(p,m,n,rows.length-1,(u,v,i)=>{
  let a=u*tau,[y,rx,f,b,dx=0]=rows[i],x=sin(a)*rx+dx,z=mix(b,f,(1+cos(a))/2)
  let point=[x+ox,oy-y,z+oz]
  if(adjust)adjust(point,a,i,y,x,z)
  return point
 },true)
}
function section(rows,y){
 if(y<=rows[0][0])return rows[0]
 let i=1;for(;i<rows.length;i++)if(rows[i][0]>=y)break
 if(i>=rows.length)return rows.at(-1)
 let r=rows[i],s=rows[i-1],u=(y-s[0])/(r[0]-s[0])
 return r.map((v,j)=>mix(s[j]||0,v,u))
}
function sample(rows,step){let r=[];for(let i=0;i<rows.length;i++)if(!i||i===rows.length-1||i%step===0)r.push(rows[i]);return r}
function rope(p,m,points,r=1,n=16,k=5,closed=false){
 let c=new T.CatmullRomCurve3(points.map(vec),closed)
 return add(p,new T.TubeGeometry(c,n,r,k,closed),m)
}
function texture(w,h,draw,srgb=true){
 let cn=document.createElement('canvas');cn.width=w;cn.height=h;draw(cn.getContext('2d'),w,h)
 let t=new T.CanvasTexture(cn);t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=4;return t
}
function textTex(str,w,h,font,color){
 return texture(w,h,(c,w,h)=>{c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,w/2,h*.53,w*.97)})
}
function plane(p,m,x,y,z,w,h){let o=add(p,new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);return o}
function basis(x,y,z){return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function countTriangles(o){let n=0;o.traverse(k=>{if(k.isMesh&&!k.userData.ink)n+=(k.geometry.index?.count||k.geometry.attributes.position.count)/3});return Math.round(n)}
function place(o,p){o.position.copy(vec(p));return o}
function lookAlong(a,b,aux){let y=a.clone().sub(b).normalize(),x=y.clone().cross(aux).normalize(),z=x.clone().cross(y);return basis(x,y,z)}
function darkOutline(p,width,color){
 let m=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:width},c:{value:col(color)}},
 vertexShader:'uniform float w; void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*(w*.001); gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform vec3 c; void main(){gl_FragColor=vec4(c,1.); \n#include <encodings_fragment>\n}'})
 let o=add(p,p.geometry,m);o.castShadow=o.receiveShadow=false;o.userData.ink=true;o.frustumCulled=false;return o
}
const ink=unlit(0x292328),warmInk=unlit(0x643c30),shadowCloth=mat(0x25242a),cream=mat(0xfff6e5),skin=mat(st.skin),metal=mat(0xd7b475,.35,.38),black=mat(0x202025)



// Rigid clusters share one draw per surface finish. Keep the painted face, ink and embroidery separate.
function batchRigid(root){
 root.updateMatrixWorld(true)
 let groups=new Map
 root.traverse(o=>{
  let m=o.material
  if(!o.isMesh||o.children.length||o.userData.ink||m.map||m.transparent||!m.color||m.isShaderMaterial)return
  let tag=(m.isMeshBasicMaterial?'flat':m.metalness>.15?'metal':m.roughness>.78?'cloth':'satin')+'_'+m.side
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(o)
 })
 for(let [tag,list] of groups){
  if(list.length<2)continue
  let g=collect(root,list,false),m=list[0].material.clone()
  m.color.set(0xffffff);m.vertexColors=true
  for(let o of list)o.removeFromParent()
  add(root,g,m,tag)
 }
}
function collect(root,list,dynamic){
 const accum=[],idx=[],rgb=[],uv=[],norm=[],v=V(),inv=new T.Matrix4,normal=new T.Matrix3,matrix=new T.Matrix4
 let entries=[]
 for(let o of list){
  let a=o.geometry.attributes,ic=o.geometry.index,base=accum.length/3
  entries.push([o,a,base])
  for(let i=0;i<(ic?ic.count:a.position.count);i++)idx.push(base+(ic?ic.getX(i):i))
  let c=o.material.color||col(0xffffff)
  for(let i=0;i<a.position.count;i++){
   accum.push(0,0,0);norm.push(0,0,0)
   if(a.color&&o.material.vertexColors)rgb.push(a.color.getX(i)*c.r,a.color.getY(i)*c.g,a.color.getZ(i)*c.b)
   else rgb.push(c.r,c.g,c.b)
   if(dynamic)uv.push(...(o.material.map?[a.uv.getX(i),a.uv.getY(i)]:[.014,.013]))
  }
 }
 let g=geo(accum,idx,uv,rgb),a=g.attributes
 function refresh(){
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  for(let [o,src,base] of entries){
   matrix.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(matrix)
   for(let i=0;i<src.position.count;i++){
    v.fromBufferAttribute(src.position,i).applyMatrix4(matrix);a.position.setXYZ(base+i,v.x,v.y,v.z)
    v.fromBufferAttribute(src.normal,i).applyMatrix3(normal).normalize();a.normal.setXYZ(base+i,v.x,v.y,v.z)
   }
  }
  a.position.needsUpdate=a.normal.needsUpdate=true
 }
 refresh()
 if(dynamic){a.position.setUsage(T.DynamicDrawUsage);a.normal.setUsage(T.DynamicDrawUsage);g.userData.refresh=refresh}
 return g
}
// One material for a whole remote figure. Geometry can be copied once per shared crowd pose.
function compactFigure(rig){
 let list=[],map
 rig.traverse(o=>{if(o.isMesh&&!o.userData.ink){list.push(o);if(o.material.map)map=o.material.map}})
 let g=collect(rig,list,true)
 map.needsUpdate=true
 let obj=group(null,'AN’S · distant')
 let mesh=add(obj,g,mat(0xffffff,.89,0,{side:T.DoubleSide,vertexColors:true,map}));mesh.frustumCulled=false
 obj.userData={...rig.userData,update(mode,time){
  rig.userData.manner21=obj.userData.manner21 // a24 D: 가까이·중간·멀리 같은 손·팔 자세(manner) 공유
  let p=rig.userData.update(mode,time);g.userData.refresh();obj.userData.parts=p;return p
 }}
 return obj
}
function farHand(s){
 let h=group(null,'hand')
 loft(h,glove22?mat(glove22):skin,[[2,22,17,-14],[72,35,11,-14],[137,17,3,-6]],4,null,0,0)
 h.userData.pose=c=>{h.children[0].rotation.x=c*.46};return h
}
function farShoe(){
 let h=group(null,'shoe')
 loft(h,mat(st.shoe),[[6,29,42,-49],[51,45,163,-58],[95,43,164,-58]],6,null,0,0);return h
}

// Wrist origin. The nail side is +Z. In a firm grip a cylinder along local X
// with radius 27.5 fits between fingers and opposing thumb at (0,-55,-39).
function makeHand(T,side,lod=0){
  const h=new T.Group(), geo=new T.BufferGeometry(), high=lod===0, far=lod>1
  const mir=side<0?-1:1, PI=Math.PI, V=T.Vector3, unit=(x,y,z)=>new V(x,y,z)
  const P=[], C=[], I=[], skin=new T.Color(st.skin), tint=new T.Color(0xe4927c)
  const nail=new T.Color(0xf5bfae), nailTip=new T.Color(0xffe9d9)
  if(glove22){
   skin.setHex(glove22);tint.copy(skin).multiplyScalar(.76)
   nail.copy(skin);nailTip.copy(skin)
  }
  const def=[], clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t
  function put(x,y,z,rouge=0,light=1,a=skin,b=tint){
    P.push(x*mir,y,z)
    C.push(light*mix(a.r,b.r,rouge),light*mix(a.g,b.g,rouge),light*mix(a.b,b.b,rouge))
  }
  function tri(i,j,k){if(mir>0)I.push(i,j,k);else I.push(i,k,j)}
  function rings(k,n,m,start=true,finish=true){
    for(let l=0;l<m-1;l++)for(let i=0;i<n;i++){
      const a=k+l*n+i,b=k+l*n+(i+1)%n
      tri(a,b,a+n);tri(b,b+n,a+n)
    }
    for(let i=1;i<n-1;i++){
      if(start)tri(k,k+i+1,k+i)
      if(finish){const j=k+(m-1)*n;tri(j,j+i,j+i+1)}
    }
  }
  const palm=high?[[11,23,15.6,0],[0,24,16,0],[-8,25,15,-.6],[-20,29,15,-1.3],[-34,32,14.4,-.6],[-46,32.4,12.8,0],[-59,32.7,11,.3],[-68,32.4,10.2,0],[-72,31.2,8,0],[-74,28,5,-.8]]:far?[[8,24,15,0],[-33,32,13,0],[-66,32,11,0],[-104,28,9,0],[-137,17,4,0]]:[[8,24,16,0],[-30,32,14,0],[-62,32,11,0],[-73,29,7,0]]
  const n=high?20:far?4:8
  const shaped=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k)
  for(const [y,width,height,cz] of palm)for(let i=0;i<n;i++){
    const u=PI*2*(i+(far?.5:0))/n, c=shaped(Math.cos(u),far?.47:.81),s=shaped(Math.sin(u),far?.48:.68)
    const outer=c*c,dist=clamp((-y-26)/40)
    let yt=y+dist*outer*(5+3.5*c), z=cz+s*height-dist*outer*2
    if(high){
      z+=y<-45 && s>0 ? Math.sin(4*PI*c-PI/2)*.42*s:0
      if(s<0)z-=Math.exp(-((c+.55)**2)*6-((y+28)**2)/220)*2.8
    }
    if(s<0)z=Math.max(z,Math.sqrt(Math.max(0,28.05**2-(yt+55)**2))-39)
    if(lod===1&&s<0&&y<-20)z+=.8
    put(c*width,yt,z,.04+dist*(s<0?.14:.02)+.05*outer,.99-.035*outer)
    if(far&&y<-66)def.push([P.length-3,yt,z])
  }
  rings(0,n,palm.length)
  const fingers=[
    // x, metacarpal start, back profile, length, radius, drift, splay
    [-23.1,-65,.2,68.5,8.35,1.0,-.245],
    [-6.95,-67,1.2,75.5,8.5,-.5,-.033],
    [9.35,-66,.15,70.2,8.06,-2.7,.128],
    [24.0,-60,-1.8,55.2,7.03,-2.1,.285],
    [-21,-21,-3,62,10,0,0]
  ]
  const rows=high?[[-.12,.99],[0,1.04],[.115,1],[.315,.906],[.39,.904],[.44,.93],[.5,.855],[.60,.815],[.681,.802],[.714,.827],[.76,.754],[.82,.759],[.90,.698],[.95,.57],[.979,.41],[1,.115]]:far?[[0,1.03],[.56,.8],[1,.42]]:[[-.075,1.04],[.45,.90],[.76,.77],[.982,.57]]
  const digits=far?[4]:[0,1,2,3,4],sec=high?10:far?3:4
  const descriptors=[]
  for(const f of digits){
    const [x,y,z,len,r,drift,fan]=fingers[f], thumb=f===4, first=P.length/3
    const tube=[]
    for(const [t,thick] of rows){
      const R=r*thick*(thumb&&t<.6?1.03+.52*clamp(1-t*2):1)
      const pts=[], L=high?1:1.13
      const ring={t,pts};tube.push(ring)
      for(let i=0;i<sec;i++){
        const a=(i+(high?0:.5))*PI*2/sec,cos=Math.cos(a),sin=Math.sin(a)
        const rouge=.105+.17*clamp((t-.6)*3)+.081*Math.max(0,-sin)+.06*Math.abs(cos)
        const crease=Math.exp(-((t-.435)**2)*1000)+Math.exp(-((t-.717)**2)*1300)
        const ao=1-.069*Math.abs(cos)-.044*crease-.063*clamp((.19-t)*6)
        pts.push([P.length,cos*R*L,sin*R*L*(sin<0?1.13:1.02)])
        put(0,0,0,rouge,ao)
      }
    }
    rings(first,sec,rows.length,false)
    if(high){
      const b=P.length/3
      for(let j=0;j<5;j++){
        const slot=tube[10+j],R=rows[10+j][1]*r
        for(let i=0;i<5;i++){
          const a=(i-2)*[.205,.356,.412,.404,.19][j]
          const rad=R*1.025+.15
          slot.pts.push([P.length,rad*Math.sin(a),rad*Math.cos(a)])
          put(0,0,0,[.02,.13,.27,.4,.94][j],i===2?1:.974,nail,nailTip)
          if(j&&i){let k=b+j*5+i;tri(k-6,k-1,k-5);tri(k-1,k,k-5)}
        }
      }
    }
    descriptors.push({x,y,z,len,r,drift,fan,thumb,tube})
  }
  const attrs=new T.Float32BufferAttribute(P,3), xyz=attrs.array
  attrs.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attrs);geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
  geo.boundingSphere=new T.Sphere(unit(0,-62,-10),104)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const skinMesh=new T.Mesh(geo,material)
  h.name=side>0?'left hand':'right hand';skinMesh.name='palm, phalanges and nails'
  skinMesh.castShadow=true;skinMesh.receiveShadow=true;h.add(skinMesh)
  let lastC=-99,lastS=-99
  function pose(curl=0,spread=0){
    const c=clamp(curl),s=clamp(spread)
    if(Math.abs(c-lastC)<.0015&&Math.abs(s-lastS)<.0015)return
    lastC=c;lastS=s
    function arc(y,z){
      const u=.328+(-67-y)/37.5
      return [-55-(48+z)*Math.sin(u),-39+(48+z)*Math.cos(u)]
    }
    if(far)for(const [idx,y,z] of def){
      const [yy,zz]=arc(y,z)
      xyz[idx+1]=mix(y,yy,c);xyz[idx+2]=mix(z,zz,c)
    }
    for(const d of descriptors){
      const {x,y,z,len,r,drift,fan,thumb,tube}=d
      const spread=d.fan*s*(1-c)
      const loose=p=>unit(x+drift*p+Math.sin(spread)*p*len,y-len*p*Math.cos(spread),z-(2+Math.max(0,x)*.109)*p*p)
      // Open the thumb first, then oppose it around the top of the jar.
      const ab=clamp(c/.37), oppose=clamp((c-.37)/.63)
      const th=(p,m,q)=>p.lerp(m,ab*(2-ab)).lerp(q,oppose)
      const thumbArc=thumb?new T.CatmullRomCurve3([
        unit(-13,-12,-2),
        unit(-18,-23,-5),
        th(unit(-26-4*s,-38,-8),unit(-25,-19,-15),unit(-23,-21,-16)),
        th(unit(-32-9*s,-51,-10),unit(-29,-12,-28),unit(-24,-15,-29)),
        th(unit(-34-15*s,-65,-12),unit(-30,-7,-43),unit(-21,-16,-44)),
        th(unit(-34-19*s,-79,-14),unit(-27,-5,-56),unit(-17,-21,-57)),
        th(unit(-33-21*s,-85,-15),unit(-24,-5,-65),unit(-13,-27,-66))
      ],false,'catmullrom',.45):null
      const point=thumb?(p)=>thumbArc.getPoint((p+.2)/1.2):(p)=>{
        if(c<.00001)return loose(p)
        // Integrate a bending finger along constant arc length.
        const a0=Math.asin((-55-y)/38), r=38-c*(.48*p+(x>20?1.5:0))+(lod===1?2.7:0)
        const angle0=a0*c, angle=angle0+p*len*Math.cos(spread)*c/r
        const yy=mix(y,-55-r*Math.sin(a0),c)+r/c*(Math.sin(angle0)-Math.sin(angle))
        const zz=mix(z,-39+r*Math.cos(a0),c)+r/c*(Math.cos(angle)-Math.cos(angle0))
        return unit(x+drift*p*(1-.49*c)+Math.sin(spread)*p*len,yy,
                   zz-(1-c)*(2+Math.max(0,x)*.109)*p*p)
      }
      for(const {t,pts} of tube){
        const mid=point(t),v=point(t+.002).sub(point(t-.002)).normalize()
        const front=thumb?unit(-.83+.59*c,.31+.6*c,.61-1.05*c):unit(.006*x,0,1)
        const w=unit(0,0,0).crossVectors(front,v).normalize()
        const b=unit(0,0,0).crossVectors(v,w)
        for(const [k,u,vv] of pts){
          xyz[k]=mir*(mid.x+u*w.x+vv*b.x)
          xyz[k+1]=mid.y+u*w.y+vv*b.y
          xyz[k+2]=mid.z+u*w.z+vv*b.z
        }
      }
    }
    attrs.needsUpdate=true;geo.computeVertexNormals()
  }
  h.userData.pose=pose
  pose()
  return h
}

// Local ankle origin. Y up, Z forward, one unit per reference pixel.
function makeShoe(T,side,lod=0){
 const g=new T.Group(),pos=[],col=[],idx=[],palette=new Map(),fine=lod===0
 const mx=(a,b,t)=>a+(b-a)*t
 function vert(p,c){
   if(!palette.has(c))palette.set(c,new T.Color((p[1]>-62&&c!==0x17161a)?st.shoe:c).toArray())
   col.push(...palette.get(c));pos.push(...p);return pos.length/3-1
 }
 function grid(rows,loop=false,flip=false){
   const n=rows[0].length
   for(let j=1;j<rows.length;j++)for(let i=0;i<n-(loop?0:1);i++){
     const k=(i+1)%n,a=rows[j-1][i],b=rows[j][i],c=rows[j-1][k],d=rows[j][k]
     if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
   }
 }
 function cap(points,color,up=false){
   const ids=points.map(p=>vert(p,color))
   // Join opposite edges of the footprint, retaining the curved shank.
   const n=ids.length
   for(let j=0;j<n/2;j++){
     let i=ids[(n-j)%n],k=ids[j],l=ids[j+1],m=ids[n-1-j]
     if(i!==k)up?idx.push(i,l,k):idx.push(i,k,l)
     if(l!==m)up?idx.push(i,m,l):idx.push(i,l,m)
   }
 }
 function around(a){return a.map(q=>[q,1]).concat(a.slice(1,-1).reverse().map(q=>[q,-1]))}
 // z, width, outsole height, seam height, top-panel half width, vamp height, lateral offset.
 const table=[
  [-59,0,-74,-3,0,-3,0],[-56,14,-74,-4,11,-3,0],
  [-46,26,-73,-7,21,-4,0],[-29,32,-72,-13,28,-3,0],
  [-5,33,-71,-21,29,0,0],[17,32,-73,-28,28,-2,1],
  [39,33,-79,-36,27,-5,2],[54,35,-85,-39,27,-4,2],
  [72,38,-91,-44,29,-17,2],[95,40,-95,-51,31,-33,1],
  [116,40,-95,-58,30,-44,0],[134,37,-94,-62,27,-49,-1],
  [147,30,-92,-65,21,-53,-3],[155,21,-90,-67,12,-59,-5],
  [159,12,-88,-67,5,-64,-6],[161,0,-87,-67,0,-67,-6]]
 if(lod===2){
   const a=around([[-58,0,-73,-4],[-28,31,-72,-13],[19,32,-74,-31],
                   [70,37,-91,-41],[126,39,-95,-57],[158,0,-88,-63]])
   const outsole=a.map(([[z,w,b],s])=>[s*w,b,z])
   const edge=a.map(([[z,w,b,h],s])=>[s*w*.91,h,z])
   grid([outsole.map(p=>vert(p,0x17161a)),edge.map(p=>vert(p,0x333237))],true)
   cap(outsole,0x151417);cap(edge,0x34343a,true)
   grid([-47,8].map(y=>Array.from({length:5},(_,i)=>{
     const a=i*2*Math.PI/5;return vert([Math.cos(a)*(y>0?22:26),y,Math.sin(a)*(y>0?26:41)+(y>0?0:10)],y>0?0xf6cbb1:0xca987f)
   })),true)
   const crest=[[33,21,-27],[56,29,-7],[120,31,-41],[146,13,-59]]
   grid(crest.map(([z,x,y])=>[vert([-x,Math.max(-72,y-36),z],0x242329),vert([0,y,z],0x414044),vert([x,Math.max(-72,y-36),z],0x242329)]))
   const h=[[-21,-52],[21,-52],[27,7],[-27,7]]
   grid([-95,-69].map(y=>h.map(([x,z])=>vert([x,y,z],0x1b1a1e))),true)
   cap(h.map(([x,z])=>[x,-95,z]),0x131317)
 }else{
   const ids=fine?table.map((_,i)=>i):[0,2,4,6,7,9,11,13,15]
   const outline=around(ids.map(i=>table[i]))
   const at=(q,x,y,s=0)=>[q[6]*side+x,y,q[0]+s]
   const bands=fine?[[.96,0,0x171619],[1.018,1.7,0x111014],[1.019,6.8,0x353437],[1.007,8.7,0x504f50],[.968,10,0x171619]]:[[1,0,0x121116],[1,9,0x2e2d30]]
   const rings=bands.map(([k,y,c])=>outline.map(([q,s])=>vert(at(q,q[1]*s*k,q[2]+y,(q[0]-52)*(k-1)*.43),c)))
   cap(outline.map(([q,s])=>at(q,q[1]*s*bands[0][0],q[2],(q[0]-52)*(bands[0][0]-1)*.43)),0x151419)
   grid(rings,true)
   // Heel block and separate outsole with a low arch above the ground.
   const heel=around(fine?[[-58,0],[-55,14],[-46,25],[-30,29],[-9,30],[7,29],[11,25],[11.5,0]]:[[-56,0],[-35,28],[8,27],[9,0]])
   const hr=(fine?[[.92,-95,0x100f13],[.966,-92,0x18171a],[.967,-90,0x343337],[1,-73,0x28272a],[.99,-69,0x151517]]:[[.94,-95,0x17161a],[.98,-68,0x2a2a2d]])
   grid(hr.map(([k,y,c])=>heel.map(([[z,w],s])=>vert([s*w*k,y,z],c))),true)
   cap(heel.map(([[z,w],s])=>[s*w*hr[0][0],-95,z]),0x151419)
   // Stocking and vamp share the same boundary with the upper.
   const upper=(fine?[[0,.968,0x1b1a1b],[.16,.981,0x242428],[.52,1.028,0x343337],[.84,1.055,0x373639],[.96,1.02,0x222126],[1,1,0x161519]]:[[0,1,0x19191b],[.62,1.07,0x343437],[1,1,0x262529]])
   grid(upper.map(([u,k,c])=>outline.map(([q,s])=>{
     const [z,w,b,h,r]=q,bottom=b+bands.at(-1)[1]
     return vert(at(q,s*mx(w,r,Math.pow(u,2.6))*k,mx(bottom,h,u),(z-52)*(bands.at(-1)[0]-1)*.43*(1-u)),c)
   })),true)
   const rear=ids.filter(i=>i<7), fore=ids.filter(i=>i>=7)
   const top=(q,t,raise=0)=>at(q,q[4]*t,q[3]+(q[5]-q[3])*Math.pow(Math.max(0,1-t*t),.72)+raise)
   const parts=fine?[-1,-.95,-.82,-.59,-.33,0,.33,.59,.82,.95,1]:[-1,-.58,0,.58,1]
   const rowAt=(i)=>parts.map(t=>top(table[i],t))
   const collar=rear.map(i=>top(table[i],1)).concat(rowAt(7).reverse(),rear.slice(1).reverse().map(i=>top(table[i],-1)))
   grid(fore.map(i=>parts.map(t=>vert(top(table[i],t),Math.abs(t)>.94?0x1a191c:Math.abs(t)>.8?0x464548:0x353539))))
   // Narrow edge binding. Curved ankle aperture lofts to the base of the leg.
   const cuff=(fine?[[0,0x18171b],[.12,0xaa735e],[.35,0xeabca4],[.75,0xf4ccb2],[1,0xf6cbb1]]:[[0,0xcb9982],[1,0xf6cbb1]])
   grid(cuff.map(([u,c])=>collar.map(([x,y,z])=>{
     let a=Math.atan2(x/28,z/41),xx=Math.sin(a)*23,zz=Math.cos(a)*27
     return vert([mx(x,xx,u),mx(y,10,u),mx(z,zz,u)],c)
   })),true)
   if(fine){
     // Welt piping around the front of the moccasin.
     grid([[1,0,0x151418],[.99,1,0x37373c],[.976,1.7,0x635f5f],[.96,-.55,0x1f1e23]].map(([k,r,c])=>outline.map(([q,s])=>vert(top(q,k*s,r),c))),true)
     // Folded edge along tongue returns into both quarters.
     grid([[-4,-6,0x161518],[-2,-.7,0x29292d],[0,1.6,0x5e5b5b],[2,0,0x222226]].map(([z,dy,c])=>parts.map(t=>{
       const p=top(table[7],t,dy);p[2]+=z;return vert(p,c)
     })))
     // Short quarter seams over the heel counter.
     for(const s of [-1,1]){
       const q=table[3]
       grid(upper.map(([u,k,c])=>[-.86,.86].map((d,j)=>vert(at(q,s*(mx(q[1],q[4],u**2.6)*k+.57),mx(q[2]+10,q[3],u),d),j?0x464344:0x17171b))),false,s===-1)
     }
   }
   // Curved saddle over the vamp, folded edges, recessed penny slot.
   function saddle(z,t,y){
     const j=z>=95?9:z>=72?8:7,a=table[j],b=table[j+1],q=a.map((v,i)=>mx(v,b[i],(z-a[0])/(b[0]-a[0])))
     const x=Math.min(1,Math.abs(t))
     let p=top(q,Math.sign(t)*x,y)
     if(Math.abs(t)>1){p[0]+=Math.sign(t)*6.5;p[1]-=8}
     return p
   }
   const strap=fine?[-1.22,-1,-.89,-.7,-.44,-.22,0,.22,.44,.7,.89,1,1.22]:[-1.18,-.85,-.48,0,.48,.85,1.18]
   const straps=fine?[[70,-4,0x151418],[70,2.8,0x17171a],[72,4,0x47464a],[81,4,0x3c3b40],[89,4,0x434246],[95,4,0x414044],[97,3,0x1c1a1f],[97,-3,0x19181a]]:[[71,-3,0x17171a],[71,3.4,0x404044],[97,3,0x29282c],[97,-3,0x1e1e20]]
   grid(straps.map(([z,y,c])=>strap.map(t=>vert(saddle(z,t,y),c))))
   if(fine)grid([81,83,86,87].map((z,i)=>[-.45,-.25,0,.25,.45].map(t=>vert(saddle(z,t,5.25),[0x19191b,0x0b0b0d,0x141418,0x686461][i]))))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 // The two ends of the loft meet at a single point.
 const tris=[]
 for(let i=0;i<idx.length;i+=3){
   const a=new T.Vector3().fromArray(pos,3*idx[i]),b=new T.Vector3().fromArray(pos,3*idx[i+1]),c=new T.Vector3().fromArray(pos,3*idx[i+2])
   if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-9)tris.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setIndex(tris);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.015,side:T.DoubleSide})
 const m=new T.Mesh(geo,mat)
 m.name='Loafer';m.castShadow=m.receiveShadow=true;g.add(m);g.name='loafer-'+(side>0?'L':'R')
 return g
}

// Pigment is projected onto the anterior skull only. The occiput, hair, ears,
// hats and accessories are separate volume meshes attached to the neck rig.
const {k,card,hair:style,uni}=st,near04=level===1
const skinMap=texture(near04?320:160,near04?640:320,(ctx,w,h)=>{
 ctx.drawImage(book04,card%8*320,(card>>3)*640,320,640,0,0,w,h)
 if(faces.has(st.id))ctx.drawImage(faces.get(st.id),0,0,w,h*330/640)
 ctx.fillStyle='#fff';ctx.fillRect(0,h*.966,w*.105,h*.034)
})
const painted=mat(0xffffff,.87,0,{map:skinMap,side:T.DoubleSide})
function makeHead(lod){
 const p=group(null,'portrait '+k),hi=lod===1,hair=mat(st.hairCol),dark=mat(st.hairCol),flash=mat(st.hairCol),ear=mat(st.skin),nickel=mat(0xc5c7c8),gold=mat(0xe3b365)
 dark.color.multiplyScalar(.54);flash.color.multiplyScalar(1.46)
 // Compensate for the independent body girth. Stride, head turns and neck pivot stay R19.
 const size=st.male?1.117:1.074
 const W=st.cheek*size/st.width*(st.height/1.67)**.3
 const H=.966*(st.height/1.67)**(-.65)*(k==='R6'?.955:k==='R8'||k==='C2'?1.026:1)
 const hid=uni==='RK'||uni==='KC'||uni==='BK'||uni==='RD'
 const L=st.jaw,J=st.nose
 const rows=[[122,1,6,5],[116,34,54,-54],[107,50,77,-68],[90,66,96,-81],[68,74,101,-85],[45,77,104,-89],[26,77,103,-87],[12,76,99,-86],[3,75,97,-84],[0,75,97,-83],[-6,74,96,-81],[-17,73,97,-77],[-28,71,98,-71],[-35,69,98,-66],[-40,68,97,-62],[-44,67,96,-58],[-49,66,95,-51],[-57,64,94,-46],[-64,61,93,-39],[-69,59,92,-34],[-74,56,91,-29],[-78,53,89,-23],[-82,49,88,-17],[-88,43,87,-9],[-96,34,85,15],[-103,22,83,39],[-108,10,79,57],[-109,1,73,68]]
 function surface(a,i){
  let [y,r,f,b]=rows[i],q=cos(a),x=sin(a)*r,ax=abs(x),view=smooth(.03,.6,q)
  let z=b+(f-b)*.5*(1+Math.sign(q)*pow(abs(q),q>0?.79:1))
  let mm=(4.6*bell(ax-39,19)*bell(y+27,21)-4.7*bell(ax-33,16)*bell(y,10)+
   J*(13*bell(x,10)*bell(y+24,25)+9.5*bell(x,11)*bell(y+38,8)+4*bell(ax-10,6)*bell(y+43,6))+
   3.7*bell(x,21)*bell(y+65,4.6)+3.3*bell(x,18)*bell(y+73,4)-2.4*bell(x,20)*bell(y+80,4))*view
  let X=x*W*(1+(L-1)*bell(y+81,26)),Y=65+y*H
  return [X,Y,z+mm,clamp04(160+x*1.84,.5,319.5)/320,1-clamp04(163-y*1.45,3,326)/640,1.025-.11*bell(y+107,8)]
 }
 function clamp04(x,a,b){return max(a,min(x,b))}
 const ids=hi?rows.map((_,i)=>i):[0,3,6,9,13,18,23,26,27]
 grid(p,painted,hi?24:8,ids.length-1,(u,t,i)=>surface((u-.5)*PI,ids[i]))
 // The rear of the skull doesn't sample a mirrored face.
 grid(p,mat(0xffffff),hi?14:8,ids.length-1,(u,t,i)=>{
   const a=(u+.5)*PI,v=surface(a,ids[i]),c=col(st.skin),d=col(st.hairCol)
   const t0=rows[ids[i]][0],rear=smooth(0,-.5,cos(a))
   const w=style==='shaved'?0:smooth(-22-rear*47,0-rear*48,t0)
   v[5]=c.lerp(d,w).multiplyScalar(.83+.1*cos(34*a+3*t))
   return v
 })
 for(let side of [-1,1]){
  const X=side*((['half','wave','flip'].includes(style)||style==='bob'&&side<0)?63:72)*W
  if(hi){
   if(style==='half' || style==='bob'&&side<0 || style==='flip') {
    sphere(p,ear,side*68*W,53,52,9,19,9,8,5)
   }
   sphere(p,ear,X,51,2,k==='C5'?17:12,24,14,9,6).rotation.z=-.18*side
   sphere(p,mat(col(st.skin).multiplyScalar(.67)),X+side*6,52,9,6,15,6,7,4)
   if(['C1','R1','R8','C2'].includes(k))sphere(p,k==='R1'?gold:k==='C1'?cream:nickel,X+side*4,29,k==='C1'?57:21,k==='C1'?5:3.8,4,4,8,4)
   if(k==='B1'||k==='K3'&&side<0){
    const ring=add(p,new T.TorusGeometry(k==='K3'?7:9,1.7,5,14),k==='K3'?nickel:gold)
    ring.rotation.y=.5*side;ring.position.set(X+side*6,24,style==='bob'?37:12)
   }
  }
 }
 const h=group(p,'cut '+style);h.scale.set(W,1,1)
 const volume=(x,y,z,a,b,c,m=hair,n=11)=>sphere(h,m,x,y,z,a,b,c,hi?n:6,hi?7:4)
 const wire=(m,ps,r,n=9)=>rope(h,m,ps,r,n,hi?5:3)
 const long=['half','flip','tuck','bob','wave'].includes(style),curly=['curls','netred','wave'].includes(style), light=['net','grey','shaved','chef','round','mini','tie'].includes(style)
 // Hair is fitted over the same cross sections as the skull. No scalp can poke through.
 const cap=style==='band'||uni==='KC'||uni==='RK',capMat=style==='band'?mat(0x222126):mat(0xf2f0ec)
 const capIds=hi?[0,1,2,3,4,5,6,7,10,12,15,17,18]:[0,2,4,6,10,15,18]
 if(style!=='shaved'&&!hid)grid(h,hair,hi?28:12,capIds.length-1,(u,t,i)=>{
   let row=capIds[i],y=rows[row][0],half=1.62+1.52*smooth(26,133,y)-.46*smooth(-20,-64,y)
   let a=PI+(u-.5)*2*half,q=cos(a),r=sin(a)
   let pt=surface(a,row),f=sin(a*26+5.2*t),d=(curly?8:4)+1.1*f+(style==='silver'?4:0)
   const x=pt[0]/W+r*d,z=pt[2]+q*d+.6
   return [x,pt[1]+3.9*smooth(15,120,y),z,0,0,.88+.13*f+.11*cos(41*a+t*8)]
 })
 if(long){
  const end={half:-124,flip:-95,tuck:-7,bob:-35,wave:-38}[style]
  grid(h,hair,hi?26:11,hi?9:3,(u,t)=>{
   let a=(u-.5)*3.63+PI,s=sin(a),c=cos(a),turn=style==='wave'?sin(9*t+2*c)*6:style==='flip'?19*t**6:style==='tuck'?7*cos(t*6):0
   let rad=83+(style==='half'?14*t:style==='wave'?15*t:style==='bob'?9*t:0)+turn+3*sin(18*a+t*3)
   return [s*rad*(.863+.137*smooth(0,.24,t)),104+(end-104+7*sin(11*a))*t,(105-29*t)*c-5,0,0,.88+.15*sin(a*23+t)]
  })
  for(let s of [-1,1]){
   if(style==='bob'&&s>0)continue
   let z=style==='tuck'?-14:24,rx=style==='wave'?21:13
   volume(s*78,(101+end)/2,z,rx,(120-end)/2,29).rotation.z=.08*s
   if(hi)for(let j=0;j<3;j++)wire(j===0?flash:dark,[[s*66,121,z+22],[s*(74+j*3),67,z+26],[s*(75+j*3),19,z+22],[s*(80+j*2),end+8,z+16]],1.5,7)
  }
  if(hi&&style!=='tuck')for(let s of [-1,1]){
   if(style==='bob'&&s>0)continue
   const flare=style==='flip'?23:style==='wave'?15:0
   for(let j=0;j<3;j++){
    grid(h,mat(st.hairCol),4,10,(u,t)=>{
     let n=2*u-1,shape=sin(PI*t),roll=style==='wave'?sin(t*9)*5:0
     const width=(11-2*j)*pow(max(0,sin(t*PI)),.48)
     return [s*(66+8*j+roll+14*shape+flare*t**6+n*width),117+t*(end-127+j*7),47-16*j+13*shape-6*n*n+4*sin(8*t),0,0,.6+.7*(1-n*n)]
    })
   }
  }
  if(style==='half'){volume(0,57,-102,51,47,28);cube(h,metal,0,63,-131,45,10,7)}
 }
 if(['high','knot','low','bangs','clip','mini','tie'].includes(style)){
  const up=style==='high',low=['low','bangs','mini','tie'].includes(style),x=style==='bangs'?21:0
  const y=up?188:low?6:style==='clip'?141:165,z=up?-32:low?-84:-88,r=up?49:style==='knot'?40:39
  volume(x,y,z,r,r*.92,r*.87)
  if(hi)for(let i=-1;i<=1;i++)wire(i?dark:flash,[[x-r*.9,y+i*4,z],[x-r*.6,y+.64*r+i*4,z+15],[x+r*.5,y+.63*r+i*4,z+14],[x+r*.9,y+i*4,z]],2,8)
  if(style==='clip')cube(h,metal,0,95,-123,19,65,9).rotation.z=-.35
  if(style==='tie')volume(19,-32,-82,26,58,23)
 }
 if(style==='braid'&&hi){
  for(let j=0;j<3;j++)grid(h,j===0?dark:hair,6,24,(u,t)=>{
   let a=t*PI*7+j*2.094,w=1-.53*t,b=t*tau*.31
   return [-60-18*sin(b)+w*(12*sin(a)+12*cos(tau*u)),56-t*238+7*cos(a),-63+186*t+w*(10*cos(a)+11*sin(tau*u)),0,0,.86+.18*sin(a)]
  },true)
  volume(-79,-170,111,14,8,12,metal,7)
 }else if(style==='braid'){
  for(let i=0;i<(hi?10:6);i++){
   let t=i/(hi?9:5)
   volume(-55-27*sin(t*PI*.72)+5*(i%2),50-239*t,-62+186*t,24-13*t,hi?22:31,21-10*t,i%2?dark:hair,7)
  }
 }
 if(style==='crown')for(let i=-5;i<=5;i++)volume(76*sin(.28*i),83+100*cos(.28*i),-14,16,17,28,i%2?hair:dark,7)
 if(curly&&hi&&!hid)for(let j=0;j<13;j++){
    let a=(j/12-.5)*2.95
    volume(sin(a)*72,119+57*cos(a),45+9*cos(j),14+3*sin(j),15,18,j%3===0?dark:hair,6)
 }
 if(style==='line'&&hi)wire(ear,[[60,125,68],[71,116,53],[79,101,31],[79,84,17]],2.2)
 if(hi&&!cap&&!long&&!curly&&style!=='net'){
  // A few tapering, swept locks around the parting soften the side profile.
  for(let side of [-1,1])for(let j=0;j<3;j++){
   grid(h,j===1?flash:hair,3,6,(u,t)=>{
    let a=.52+j*.28+.96*t,rr=sin(.38+t*1.18),b=(u-.5)*9*sin(t*PI)
    return [side*(85*rr*sin(a)+b),73+117*cos(.38+t*1.18)-j*3,104*rr*cos(a)+2*b,0,0,.76+.22*cos(PI*(u-.5))]
   })
  }
 }
 if(style==='wave')wire(black,[[-87,91,15],[-70,142,39],[0,186,47],[70,143,39],[87,91,15]],6,hi?16:8)
 if(cap||uni==='RD'){
  const tall=uni==='KC',net=uni==='RD',bon=style==='band'
  const m=net?mat(0xaaa9a4):capMat
  const y=bon?90:net?128:93,tip=bon?201:net?208:tall?291:205
  const n=tall&&hi?40:hi?24:10
  grid(h,m,n,5,(u,t,i)=>{
    const a=u*tau,r=(net?[86,87,82,75,58,0]:bon?[87,88,85,76,56,0]:[87,87,89,tall?90:86,tall?82:64,0])[i],pleat=i>1?cos(a*(tall?16:12)):0
    return [sin(a)*(r+pleat*2),y+[0,10,33,(tip-y)*.77,tip-y-5,tip-y][i]+(i<3?5*cos(a):0),
       cos(a)*(r*1.31+pleat*2),0,0,(i===1?.83:.99)+.108*pleat]
  },true)
  if(bon){volume(0,89,-93,22,21,23,m);volume(10,57,-102,11,34,9,m)}
  if(net&&hi&&k==='K7')for(let s of [-1,1])for(let n=0;n<4;n++)volume(s*(78-5*n),101-n*20,-9+32*sin(n),19,21,18,n%2?dark:hair,7)
 }
 if(hi){
  if(k==='B6'||k==='B2'){
   const base=k==='B6'?mat(0x766355):mat(0x4b3830)
   grid(h,base,12,3,(u,t)=>{
    const a=(u-.5)*(k==='B6'?2.38:1.47),r=(k==='B6'?55:31)*(1-.4*t),y=5-cos(a)*34-10*t
    return [sin(a)*r,y,59+21*cos(a)+5*(1-t),0,0,.9+.3*sin(90*u)]
   })
  }
  if(k==='R1'||k==='R9'){
   const frame=k==='R1'?nickel:mat(0xe4d6c7)
   for(let s of [-1,1]){
    wire(frame,[[s*6,69,105],[s*12,79,105],[s*34,83,101],[s*64,78,81],[s*67,68,73],[s*76,66,25],[s*77,52,-7]],1.85,12)
   }
   wire(frame,[[-7,70,105],[0,73,106],[7,70,105]],1.65,4)
  }
  if(k==='R1'||uni==='RV'){
   sphere(h,black,80,52,3,9,15,13,8,5)
   wire(black,[[84,52,3],[87,37,20],[78,16,60],[47,1,91]],2.1,8)
   sphere(h,black,45,1,91,8,4,4,7,4)
  }
 }
 return p
}
function makeSkirt(){return group(null)}
function makeSuit(lod){
 const p=group(null,'uniform '+uni),hi=lod===1,n=hi?14:6,belly=k==='R9'?37:k==='B6'||k==='K1'||k==='K4'?16:0
 const dress=uni==='RH'||uni==='RM',bib=st.hem>0,suit=uni==='BM'||uni==='BS'||uni==='RV'
 const neck=st.male?46:40,top=st.top,belt=st.belt,hem=st.hem
 const rise=uni==='KC'?123:110
 const chest=st.male?96:111
 const rows=[[474,neck,52,-61,top-8],[451,78,72,-82,top-3],[427,146,82,-89,top+4],[393,173,91,-103,top+11],[356,165,97,-106,top+21],[309,156,chest+7,-110,top+34],[250,147,100+belly*.31,-106,top+47],[195,142,97+belly*.58,-101,top+62],[140,139,102+belly*.96,-103,belt-8],[rise,141,111+belly,-108,belt],[65,155,123+.8*belly,-114,belt+11],[21,159,135+.48*belly,-118,belt+22],[-40,163,141+.22*belly,-122,belt+34],[-107,164,138,-121,belt+46]]
 loft(p,skin,[[276,neck-4,43,-51],[349,neck,49,-55],[378,neck+21,58,-70]],hi?13:6,null,0,834)
 const v=y=>1-(336+max(1,min(278,280*(y-top+12)/(max(hem,204)-top+18))))/640
 let path=(hi?rows:rows.filter((r,i)=>[0,2,3,6,9,11,13].includes(i)))
 if(!dress&&!bib&&uni!=='CM')path=path.filter(r=>r[0]>=21)
 if(uni==='CM'||suit||bib)path=path.filter(r=>r[0]>=-40)
 let chestW=({CB:33,CM:34,RV:34,RM:38,BS:35,BM:34,BK:36,RK:33,KC:37,BT:35,RH:36,RS:34,RD:33})[uni]
 for(let side of [1,-1])grid(p,painted,n,path.length-1,(u,t,i)=>{
    const [y,r,F,B,ytex]=path[i],a=(u-.5)*PI,b=sin(a),q=cos(a),x=b*r,z=(F+B)/2+side*pow(q,.71)*(F-B)/2
    const fold=(.94+.1*cos(3*a+1.2*t))*(.98+.021*sin(17*a-t*3))
    let half=chestW*r/147
    let yy=ytex+(y>410?3*b*b:0)
    if(k==='K1')yy-=i<=1?1:0
    return [x*side,y,z,((side===1?80:240)+b*half/.71)/320,v(yy),fold]
 })
 if(hi){
   const dark=mat(col(st.sleeve).multiplyScalar(.75)),badge=mat(0xc7a161,.32,.4)
   if(!['RD','RK','KC','BK'].includes(uni))sphere(p,badge,93,329,92,9,9,3,9,4)
   if(uni==='BT'){
    let cloth=mat(0xf5f0e7)
    grid(p,cloth,6,9,(u,t,i)=>{
      let [y,z]=[[227,101],[231,103],[282,108],[367,98],[421,78],[438,7],[426,-81],[386,-107],[353,-113],[339,-114]][i]
      return [106+(u-.5)*73,y-8*(u-.5),z+cos(11*u)*4,0,0,.91+.09*cos(12*u)]
    })
   }
   if(uni==='RH'){
     rope(p,mat(0xa9c1d9),[[-57,459,2],[-32,449,60],[46,444,61],[67,426,79],[86,399,96]],13,10,6)
   }
   if(uni==='CB'&&k==='C4'){
    const tie=mat(0x6b4a32)
    for(let s of [-1,1])rope(p,tie,[[66,121,108],[66+32*s,111,120],[70+21*s,95,131],[66,111,116],[78+15*s,46,139],[63+21*s,-70,145]],5,12,4)
   }
 }
 // Flexible fabric panel. Its lower edge follows the forward knee or drapes over the lap.
 if(bib){
  const n=hi?16:8,ny=hi?13:6,end=rise-3.78*(hem-belt),half=uni==='CB'?40:uni==='BT'?39:uni==='RD'?47:43
  const cloth=grid(p,painted,n,ny,(u,t,i)=>{
   let a=(u-.5)*PI*1.14,q=cos(a),s=sin(a),y=mix(108,end,t)
   let w=155+25*smooth(108,-40,y)+6*t,d=123+belly*(1-smooth(122,-56,y))+37*smooth(108,-48,y)+6*t+4*sin(a*9+t*2)
   return [w*s,y,(q>0?pow(q,.65):q)*d,(80+half*s*(.89+.11*t)/.71)/320,v(mix(belt,hem-2,t)),.97+.055*sin(13*a+3*t)]
  })
  let pos=cloth.geometry.attributes.position,flat=pos.array.slice()
  p.userData.drape=(walk,stride,sit,knees)=>{
    for(let i=0;i<pos.count;i++){
     let x=flat[3*i],y=flat[3*i+1],z=flat[3*i+2],f=smooth(96,end,y),e=abs(x)/186
     if(sit){
       const L=max(0,85-y),b=smooth(130,330,L)
       x*=1+.08*smooth(33,170,L);z=z+min(321,L*.85)+e*69
       y=min(y+L+20,112)-max(0,L-363)*.95+b*3-9*e**6
     }else if(walk){
       let sway=(x<0?-1:1)*stride
       z+=f*(max(0,...knees.map(q=>q.z))*.88+sway*32+13)
       y+=f*(9+7*sway)
     }
     pos.setXYZ(i,x,y,z)
    }
    pos.needsUpdate=true;cloth.geometry.computeVertexNormals()
  }
  if(hi){
    const b=mat(uni==='CB'?0x6b4a32:uni==='BT'||uni==='BK'?0x6e2633:0x1f2a44)
    for(let s of [-1,1])rope(p,b,[[0,107,-118],[34*s,106,-129],[44*s,78,-124],[3*s,103,-124],[25*s,45,-131],[30*s,-61,-134]],5.5,11,4)
  }
 }
 return p
}
function chain(a,b,l1,l2,pole){
 let u=b.clone().sub(a),dist=u.length();u.normalize()
 let v=pole.clone().addScaledVector(u,-u.dot(pole)).normalize()
 let w=(dist*dist+l1*l1-l2*l2)/(2*dist)
 return a.clone().addScaledVector(u,w).addScaledVector(v,sqrt(max(0,l1*l1-w*w)))
}
const sleeveProfile=[
 [-.198,1,1],[-.18,21,28],[-.135,28,47],[-.07,33,53],[0,36,55],[.13,39,59],[.32,38,56],[.56,38,53],[.73,41,53],[.83,41,49],[.89,43,49],[.95,41,48],[1,44,49],[1.05,44,50],[1.14,43,48],[1.25,42,46],[1.47,39,43],[1.7,36,40],[1.9,35,39],[1.98,35,39],[2,35,39],[2,24,25],[2,.2,.2]]
const legProfile=[
 [-.12,48,59],[0,68,83],[.25,67,77],[.44,62,73],[.63,57,69],[.81,52,61],[.91,49,56],[.98,47,54],[1,47,54],[1.07,45,50],[1.16,44,50],[1.24,46,52],[1.34,46,53],[1.46,44,50],[1.64,37,45],[1.79,30,38],[1.88,26,33],[1.95,26,32],[2,27,32],[2.06,26,31],[2.075,22,23]]
function limb(parent,lod,side,arm){
 let near=!lod,middle=lod===1,N=arm?[18,10,5][lod]:[17,9,5][lod],D=arm?sleeveProfile:legProfile
 let rows=near?D:(arm?(middle?[0,2,4,6,9,11,12,15,17,20,22]:[1,6,12,20]):(middle?[1,4,6,8,10,12,14,15,17,18,20]:[6,10,13,19])).map(k=>D[k])
 let m=mat(0xffffff,arm?.97:.79,0,{side:T.DoubleSide})
 if(!arm&&!st.skirt)rows=rows.map(([t,x,z])=>[t,max(x,uni==='RD'&&t>1.32?61:54.4),max(z,uni==='RD'&&t>1.32?65:59)])
 if(!arm&&(uni==='RK'||uni==='KC')&&lod===1){
   rows=rows.slice(0,6).concat(Array.from({length:25},(_,j)=>[1.15+j*.037,55,61]))
 }
 if(arm&&st.roll){
  const z=st.roll
  rows=rows.filter(v=>abs(v[0]-z)>.045).map(([t,r,b])=>t<=z?[t,r,b]:[t,r*.72,b*.71])
  rows.push([z-.045,46,53],[z,46,53],[z+.012,30,32])
  if(glove22)rows.push([1.43,27,32],[1.44,39,42],[1.59,36,40])
  rows.sort((x,y)=>x[0]-y[0])
 }
 if(arm&&st.cut==='pop')rows=rows.map(([t,x,z])=>[t,t<.8?x:x*.84,t<.8?z:z*.84])
 if(arm&&lod<2&&['check','puff'].includes(st.cut)){
  const steps=st.cut==='check'?(near?56:28):(near?35:21)
  rows=Array.from({length:steps+1},(_,j)=>{
   const t=D[0][0]+(D.at(-1)[0]-D[0][0])*j/steps,[,w,h]=section(D,t)
   const loft=st.cut==='puff'?(6+13*Math.pow(Math.abs(sin(PI*t*3.5)),.65))*smooth(.04,.31,t)*smooth(2,1.85,t):1
   return [t,w+loft,h+loft]
  })
  if(st.cut==='check')N=near?36:24
 }
 let mesh=grid(parent,m,N,rows.length-1,(u,v,i)=>{
  let [t,r,b]=rows[i],a=tau*u
  let c
  if(arm){
   let val=.855+.103*cos(3*a+sin(t*3))+.032*sin(6*a+2*t)+.065*sin(4*a-6*t)-.15*bell(t-.95,.04)-.13*bell(t-1.15,.09)
   let fold=t+.09*sin(a+.15)+.024*cos(2*a)
   val+=bell(t-1,.34)*(.21*sin(fold*29)-.18*cos(fold*36)-.12*cos(fold*10))
   val*=1-.34*bell(t-1.94,.13)
   c=col(st.roll&&t>st.roll?st.skin:st.cut==="pop"&&t>.74?0xf9ceb2:st.cut==="rescue"&&t>.43&&t<.74&&side>0?0xae322a:st.cut==="traffic"&&t>.6&&t<.83?0xebead8:st.sleeve).multiplyScalar(t===2&&r<35?.33:val)
   if(glove22&&t>=1.44)c=col(glove22).multiplyScalar(.91+.075*cos(2*a))
   if(st.cut==='check'&&lod<2)c=plaid22(c,u*6,t*7)
   if(st.cut==='puff'&&lod<2)c.multiplyScalar(.74+.31*Math.abs(sin(PI*t*3.5)))
  }else{
   c=!st.skirt?col(st.leg).multiplyScalar(.89+.084*cos(a*7)-.14*bell(t-1,.156)):col(0xf4c9b2).lerp(col(0xffe2c9),max(0,cos(a))*.48).multiplyScalar((t<=1?.89:1)-.26*bell(t-.94,.09)-.13*bell(t-1.9,.14))
  }
  if(!arm){
   if(uni==='RD'&&t>1.32)c=col(0x161619).multiplyScalar(.85+.17*cos(4*a))
   if((uni==='KC'||uni==='RK')&&lod===1){
    m.map=skinMap
    return [r*sin(a),-t*100,b*cos(a),(.15+.735*u),1-(622+.5*(1+cos(PI*i))*4)/640,c.multiplyScalar(1.38)]
   }
  }
  return [r*sin(a),-t*100,b*cos(a),0,0,c]
 },true)
 if(near)darkOutline(mesh,arm?1.48:1.19,arm?0x252125:0x784e42)
 mesh.frustumCulled=false
 const att=mesh.geometry.attributes.position
 let cuff
 if(arm&&lod<2&&!st.roll){
  cuff=group(parent,'cuff')
  let band=cylinder(cuff,glove22?mat(glove22):mat(st.sleeve),0,1,0,glove22?35:30,glove22?34:30,glove22?25:14,near?18:9);band.scale.z=1.09
  if(near){
   for(let i=0;!glove22&&i<3;i++){
    let b=sphere(cuff,shadowCloth,side*(34+i),16+12*i,-8,2.4,4.8,4.6,7,5)
    b.rotation.z=side*.03
   }
  }
 }
 return function(a,b,c){
   let u=a.clone().sub(b).normalize(),v=b.clone().sub(c).normalize(),z=arm?V(.03*side,0,1):Z
   let xu=u.clone().cross(z).normalize()
   let xv=xu.clone().applyQuaternion(Q().setFromUnitVectors(u,v))
   let bend=1-u.dot(v)
   for(let i=0;i<rows.length;i++){
    let [t,r,h]=rows[i], w=smooth(.76,1.27,t),center=t<=1?a.clone().lerp(b,t):b.clone().lerp(c,t-1)
    // Move the inner banks off the angle bisector to keep the elbow seamless.
    let ax=u.clone().lerp(v,w).normalize()
    let right=xu.clone().lerp(xv,w).normalize()
    let out=right.clone().cross(ax).normalize()
    if(arm){
     if(t<0)center.copy(a).addScaledVector(u,-221*t).addScaledVector(X,-side*13*smooth(0,-.2,t))
     center.addScaledVector(u,13*bend*bell(t-1,.11)).addScaledVector(v,-13*bend*bell(t-1,.11))
    }
    for(let j=0;j<N;j++){
     let an=tau*j/N,sa=sin(an),ca=cos(an)
     let dr=arm?bell(t-1,.32)*(.6+.45*bend)*(sin(28*t+2.8*ca+1.1*sa)*3.9+sin(40*t+3.8*sa)*1.75):0
     let dx=(r+dr)*sa,dz=(h+dr)*ca
     let q=center.clone().addScaledVector(right,dx).addScaledVector(out,dz)
     if(!arm&&st.skirt&&t<.89){
      let blend=smooth(.89,.49,t)
      q.lerp(a.clone().lerp(b,.77).add(V(39*sa,6,41*ca)),blend)
     }
     if(arm)q.addScaledVector(ax,3*sin(an*2+3*t)*bell(t-1,.35))
     att.setXYZ(i*N+j,q.x,q.y,q.z)
    }
    if(cuff&&t===2){
     cuff.position.copy(c);cuff.quaternion.copy(basis(right,ax,out))
    }
   }
   att.needsUpdate=true;mesh.geometry.computeVertexNormals()
 }
}
function makePerson(lod=0){
 const person=group(null,'AN’S · sales'),upper=group(person,'spine'),coat=makeSuit(lod),skirt=makeSkirt(lod),head=makeHead(lod)
 if(lod<2){batchRigid(head);batchRigid(coat)}
 upper.add(coat,head);if(st.skirt)person.add(skirt)
 else {
  const belt=loft(coat,mat(st.leg,.96),[[802,144,118,-107],[889,155,129,-117],[950,151,112,-110],[1002,133,79,-83],[1022,16,21,-21]],lod===2?8:20,null,0,834)
  belt.material.side=T.DoubleSide
 }
 head.scale.y=1
 let arms=[],legs=[]
 for(let s of [-1,1]){
  let hand=lod===2?farHand(s):makeHand(T,s,lod),shoe=lod===2?farShoe():makeShoe(T,s,lod)
  person.add(hand,shoe)
  arms.push({s,hand,move:limb(person,lod,s,true)})
  const sole=[]
  shoe.traverse(o=>{
   if(!o.isMesh)return
   let pos=o.geometry.attributes.position
   for(let j=0;j<pos.count;j++)if(pos.getY(j)<-61)sole.push([pos.getY(j),pos.getZ(j)])
  })
  legs.push({s,shoe,sole,move:limb(person,lod,s,false)})
 }
 let shoulder=L=>V(L*156,388,-27),neutral={x:0,y:846,z:0}
 function update(mode,time){
  const manner=person.userData.manner21||0
  let walk=mode==='walk',bow=mode==='bow',guide=mode==='guide',stock=mode==='stock'
  let t=time%sizes[mode],cycle=Math.floor(time/sizes[mode]),breathe=sin(tau*time/4.6)
  let bend=bow?smooth(.5,1.66,t)*(1-smooth(2.43,3.9,t)):0
  let greet=guide?smooth(.42,1.98,t)*(1-smooth(3.48,5.12,t)):0
  let attend=guide?smooth(.12,1.15,t)*(1-smooth(3.35,4.63,t)):0
  let reach=stock?smooth(.18,1.64,t)*(1-smooth(4.85,6.18,t)):0
  let track=stock?smooth(.35,1.43,t)*(1-smooth(4.58,5.63,t)):0
  let grasp=stock?smooth(1.86,2.2,t)*(1-smooth(4.23,4.55,t)):0
  let close=stock?smooth(1.48,1.89,t)*(1-smooth(4.56,4.94,t)):0
  let lift=stock?smooth(2.22,2.9,t)*(1-smooth(3.54,4.22,t)):0
  let shift=stock?smooth(2.68,3.68,t):0
  let back=!!(cycle%2)
  const jar=V(mix(-275,-424,back?1-shift:shift),973+lift*108,289-24*lift)
  // Ground contact lasts 58 percent of a stride, with two short double-support intervals.
  let q=walk?(time/1.14)%1:0,sw=walk?cos(q*tau):0,stride=walk?sin(q*tau):0
  let transfer=walk?22*sin(tau*(q-.035)):mode==='idle'?11*sin(tau*t/6.4):0
  let sitting=mode==="sit";let hipY=sitting?529:walk?844-18*sw*sw:846-abs(transfer)*.14
  let hip=V(transfer+10*greet-17*reach,hipY,-16*bend)
  upper.position.copy(hip)
  upper.rotation.order='YXZ'
  upper.rotation.set(.006+.51*bend+.128*track+.045*(+walk)+breathe*.004,.09*sw+.215*greet-.35*track,-.002*transfer-.057*greet+.046*reach,'YXZ')
  coat.scale.set(1+.0013*breathe,1+.0033*breathe,1+.008*breathe)
  head.position.set(0,538+1.95*breathe,-8)
  head.rotation.set(.01+.176*bend+.19*track+.021*sin(time*2.4),-.095*sw+.44*attend-.34*track+sin(time*1.2)*.019,.0019*transfer+.042*greet,'YXZ')
  if(manner&&mode==='idle'){
   head.rotation.y+=.19*sin(.83*time+manner)
   head.rotation.x+=.095+.073*cos(1.135*time+manner)
   if(!st.staff)upper.rotation.z+=.025*sin(time*.6+manner)
  }
  skirt.position.copy(hip);skirt.rotation.y=-.055*sw+.034*greet-.082*reach
  if(st.skirt)skirt.userData.move(sw,abs(stride),.35*stride+track*.4)
  let knees=[]
  let parts={jar,grasp,lift,shift,reach,close,bend,greet,hips:hip,wrists:[],feet:[],elbows:[]}
  for(let {s,shoe,sole,move} of legs){
   let f=walk?(q+(s===1?0:.5))%1:0
   let d=walk?f<.58?1-2*f/.58:-1+2*smooth(.58,1,f):0
   let air=walk&&f>.58?sin(PI*(f-.58)/.42):0
   let kick=walk?(.31*smooth(.43,.62,f)*(1-smooth(.65,.86,f))-.07*bell(f-.91,.05)):0
   let shoeZ=sitting?366:walk?d*152:-11-s*24
   let heel=95
   if(walk&&abs(kick)>.00001){
    heel=0
    for(let [y,z] of sole)heel=max(heel,sin(kick)*z-cos(kick)*y)
    shoeZ+=95*sin(kick)+(kick>0?132:-41)*(1-cos(kick))
   }
   shoe.position.set(s*(walk?54:49),heel+air*32,shoeZ)
   shoe.rotation.set(kick,(walk?.055:.119)*s,0,'YXZ')
   let h=hip.clone().add(V(s*72,-3,-s*sw*13)),b=shoe.position
   let knee=sitting?V(s*83,512,396):chain(h,b,399,347,V(.024*s,0,1));knees.push(knee.clone().sub(hip))
   move(h,knee,b);parts.feet.push(b.toArray())
  }
  let W=(x,y,z)=>V(x,y,z).applyQuaternion(upper.quaternion).add(hip)
  if(coat.userData.drape)coat.userData.drape(walk,stride,sitting,knees);parts.knees=knees
  for(let {s,hand,move} of arms){
   let a=W(s*151,388,-27)
   let target=W(s*68,30+(s<0?-3:3),s===1?211:172)
   let Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(s===1?.025:-.105,-s*.025,-s*.895,'ZXY')))
   let curl=s===1?.215:.073,spread=0,pole=V(.72*s,-1,-.55)
   if(walk){
    let l=-sw*s
    target=W(200*s,-69+22*abs(l),26+154*l)
    Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.38*l-.1,s*1.37,.03*s,'XYZ')))
    pole=V(.23*s,-.24,-1)
    curl=.085
   }else if(guide&&s===1){
    let r=V(565,1198+26*sin(t*2.35),132)
    let v=V(1,.22,.14).normalize(),n=V(-.19,.85,.48).normalize(),x=v.clone().cross(n).normalize()
    let goal=basis(x,v.clone().negate(),x.clone().cross(v).negate())
    target.lerpVectors(target,r,greet).add(V(0,59,138).multiplyScalar(sin(PI*greet)))
    Qw.slerp(goal,greet);spread=.26*greet;curl=mix(curl,.017,greet)
    pole=V(.15,-1,-.58)
   }else if(stock&&s===-1){
    // Align palm, wrist and independent thumb with a 55-unit cylinder.
    let rot=basis(Y,V(0,0,-1),V(-1,0,0))
    let pos=jar.clone().sub(V(0,-55,-39).applyQuaternion(rot)).add(V(-50*(1-close),0,-8*(1-close)))
    target.lerp(pos,reach).addScaledVector(V(-88,96,38),sin(PI*reach))
    Qw.slerp(rot,reach)
    curl=mix(curl,.374+.626*grasp,reach)
    pole=V(-.58,-.81,-.3)
   }else if((stock&&s===1)||(guide&&s===-1)){
    let factor=stock?reach:greet;curl=mix(curl,.035,factor)
    target.lerp(W(s*93,9,154),factor);Qw.slerp(upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.08,-s*.3,-s*.55,'YXZ'))),factor)
   }
   if(sitting)target=W(107*s,109,307)
   if(!walk&&!sitting&&!st.staff){
    target=W(203*s,-85,32+sin(time)*9)
    Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(.035,-s*.14,-s*.035,'ZXY')))
   }
   if(mode==='idle'&&manner){
     if(!st.staff&&manner===3){
      target=W(s*61,39+12*breathe,s>0?215:173)
      Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-.05,-s*.032,-s*.88,'ZXY')))
     }else if(manner===2&&s===-1||manner===1&&s===1){
      const reach=.5+.5*sin(time*1.12+s*1.35)
      target=W(s*(87+42*reach),st.staff?176-40*reach:124+72*reach,st.staff?238+90*reach:226+55*reach)
      Qw=upper.quaternion.clone().multiply(Q().setFromEuler(new T.Euler(-1.18,-s*.28,-s*.48,'ZXY')))
      curl=.18+.13*reach
     }
   }
   if(!walk&&!guide&&!stock)target.y+=breathe*1.1
   let joint=chain(a,target,248,240,pole)
   move(a,joint,target)
   hand.position.copy(target);hand.quaternion.copy(Qw);hand.userData.pose(curl,spread)
   parts.wrists.push(target.toArray());parts.elbows.push(joint.toArray())
   if(s===-1)parts.hold=target.clone().add(V(0,-55,-39).applyQuaternion(Qw)).distanceTo(jar)
  }
  person.userData.parts=parts;return parts
 }
 person.userData={update,lod,head,upper,arms,legs};update('idle',0)
 return lod?compactFigure(person):person
}
const sizes={sit:5.9,idle:6.4,walk:1.14,bow:4.6,stock:6.5,guide:5.7}


let root=makePerson(level)
 root.name=st.name;root.userData.style=st
 root.scale.set(st.width*.001,st.height/1577,.001)
 return root
 }finally{THREE.ColorManagement.legacyMode=old}
}


 function repaint04(){
   if(!portraitsClosed04&&!hidden25&&camera25)drawPeople(t25,true)
 }
 if(Model)Model.ready21().then(()=>{faceReady=true;stamp25++;repaint04()}).catch(e=>{stats.modelError=String(e);console.error(e)})
 art04.then(repaint04).catch(e=>{stats.portraitError=String(e);console.error(e)})
 const body25=(a)=>{
  const i=a.staff
  if(i==null)return Model.guest(a.serial||1)
  if(staff04[a.id])return staff04[a.id]
  if(i===6)return Model.staff[0]
  if(a.team==='COMMON')return Model.profile22(Model.staff[[0,0,4,5][+a.id.slice(-2)-1]],i)
  let base=Model.profile22(Model.staff[5],i),sage=i===0?0xd8cbb3:0x8fa68a
  return {...base,face:5,staff:true,portrait:[15,18,24,31,38,44,20,30,36][i],glove22:0,haircut:['bun','pony','fringe','bob','bun','cap','cap','bun','fringe'][i],male:+(i===1||i===4||i===8),height:[1.67,1.77,1.63,1.66,1.78,1.71,1.61,1.64,1.76][i],width:i===1||i===4||i===8?1.08:1,cut:i===0?'vest':'apron',skirt:0,name:names25[i],coat:i>=7?(i===7?0xd6c6ab:0x263639):i===0?0x8fa68a:sage,sleeve:i>=7?(i===7?0xf5eddf:0x222534):sage,inner:sage,leg:i>=7?0x24242a:0x4a5240}
 }
 function free25(o){o.removeFromParent();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})}
 function exact(a,st,level){
  const key=a.id+':'+level+':'+stamp25
  let o=pool25.get(key)
  if(!o){
   o=st.team04?cast04(st,level):Model.figure(st,level)
   o.traverse(m=>{
    m.userData.live11=true
    if(!m.isMesh)return
    m.castShadow=m.receiveShadow=false
    if(a.staff!=null&&!st.team04){
     const c=m.geometry.attributes.color,v=new T.Color(0x7e6252).convertSRGBToLinear(),u=new T.Color(0xd8cbb3).convertSRGBToLinear()
     if(a.staff>=7){
      const apron=a.team==='B'?0x6e2633:a.team==='R'||a.team==='K1'?0x1f2a44:0x50626a
      u.setHex(apron);if(T.ColorManagement.legacyMode)u.convertSRGBToLinear()
     }
     if(c&&a.staff>0&&(a.staff<5||a.staff>=7))for(let i=0;i<c.count;i++)if(abs(c.getX(i)-v.r)+abs(c.getY(i)-v.g)+abs(c.getZ(i)-v.b)<.015)c.setXYZ(i,u.r,u.g,u.b)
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
 const wingDoor=D.walls.filter(w=>['C-IN','CK-IN','C-STAFF','CK-OUT','SW-IN','SW-STORE','WC-W','K1-OUT','R-IN','K1-IN','B-IN','D1','D2','D3','D4','SE-IN','SE-STORE','WC-E'].includes(w.id)).map(w=>[w.id,(w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2])
 const usedDoors=new Set()
 function liveDoors(rows){
  for(let [id,x,y]of wingDoor){
   if(service.alarm&&['C-IN','R-IN','B-IN'].includes(id))continue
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
  if(lod<3&&faceReady&&(!st.team04||stats.art===31)){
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
    if(!si&&['tray','cup','port','crate','cart','cloth','card','phone','hotbox','shaker'].includes(r.item)){
     const hold=['cart','crate','tray','hotbox','shaker'].includes(r.item),Y=r.item==='shaker'?1100+72*sin(cycle*9):r.item==='cart'?884:r.item==='tray'?992:1045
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
   const sc2=st.height/1.67*sc,b0=si?hip+.12*sc:st.team04?.875*sc2:hip
   if(st.team04){
    if(['RK','KC','RD','BK'].includes(st.uni)){
     const tall=st.uni==='KC'
     local(jar25,0,-.017,b0+(tall?.865:.828)*sc2,.111,.104,tall?.151:.086,st.uni==='RD'?0xa6a4a1:st.uni==='BK'?0x232326:0xf9f8f2)
    }else if(['high','clip','knot','low','bangs'].includes(st.hair))local(soft25,0,-.113,b0+(st.hair==='high'?.837:.722)*sc2,.055,.052,.054,st.hairCol)
    if(st.hem&&!si&&span25<26)local(box25,0,.115,b0-.126*sc2,.322,.065,.45,st.uni==='BT'?0x6e2633:st.uni==='RS'?st.leg:st.coat)
   }
   if(!eye25&&span25>26){
     local(soft25,0,0,b0+.316*sc2,.247,.18,.377,st.coat)
     local(soft25,0,0,b0+.725*sc2,.136,.131,.147,st.hairCol)
     if(!si)for(let e of [-1,1])local(soft25,e*.085,walk?e*lean*.125:0,.481*sc,.089,.1,.467,st.leg,walk?-lean*e*.26:0)
     return
   }
   local(soft25,0,0,b0+.273*sc2,.196,.13,.356,st.coat)
   local(soft25,0,.014,b0+.695*sc2,.108,.114,.142,st.team04?st.skin:0xf0c8aa)
   local(soft25,0,-.035,b0+.758*sc2,.119,.112,.111,st.hairCol)
   if(lod===3&&span25<9)for(const e of [-1,1])local(soft25,e*.035,.123,b0+.712*sc2,.011,.008,.01,st.hairCol)
   if(eye25||span25<23)local(soft25,0,-.095,b0+.644*sc2,.104,.064,.107,st.hairCol)
   for(let k of [-1,1]){
    local(soft25,k*.191,.06,b0+.273*sc2,.059,.065,.27,st.sleeve,si?-.45:walk?lean*k*.44:0)
    if(eye25||span25<20)local(soft25,k*.179,.152,b0+.043*sc2,.041,.045,.066,st.team04?(st.glove22||st.skin):0xf0c8aa)
    if(si){local(soft25,k*.09,.15,hip+.074,.083,.246,.084,st.leg);local(soft25,k*.086,.317,hip-.146,.064,.075,.228,st.leg)}
    else local(soft25,k*.088,walk?lean*k*.114:0,.475*sc,.084,.09,.46,st.leg,walk?-lean*k*.26:0)
    if(eye25||span25<20)local(soft25,k*.085,si?.356:walk?.07+lean*k*.23:.07,si?max(.055,hip-.39*sc):.061,.075,.137,.047,st.shoe)
   }
  }
  if(!camera25.isPerspectiveCamera&&span25>22)return;const Y=st.height/1.577*sc
  if(r.item==='hotbox'){
   local(box25,0,.396,.94*Y,.413,.304,.302,0x556267)
   for(let v of [.84,1.076])local(box25,0,.396,v*Y,.425,.308,.026,0xad956b)
   local(box25,0,.552,.995*Y,.12,.009,.071,0xf2edd1)
  }else if(r.item==='shaker'){
   let z=Y*(1.1+.07*sin(cycle*9))
   local(jar25,0,.356,z,.049,.05,.251,0xcbd4d8,.23*sin(cycle*9))
   local(jar25,0,.356,z+.142,.027,.027,.044,0x6a7478)
  }else if(r.item==='tray'||r.item==='crate'||r.item==='cart'){
   const cart=r.item==='cart',crate=r.item==='crate',z=cart?.24:crate?Y*.925:Y
   local(box25,0,cart?.655:.389,z,.43,cart?.557:.289,crate?.268:.028,crate?0xbc895d:0x795337)
   if(cart){local(box25,0,.371,.554,.395,.023,.662,0x5a6466);local(box25,0,.655,.393,.446,.467,.29,0xad865e)
    for(let s of [-1,1])for(let k of [.47,.845])local(jar25,s*.173,k,.123,.051,.051,.218,0x37353a)}
   else if(!crate){
    if(a.team==='R'||a.team==='K1'){
      local(jar25,0,.392,z+.027,.115,.114,.019,0xece6df)
      local(jar25,-.024,.4,z+.058,.046,.041,.038,0xc4875a)
      local(soft25,.045,.398,z+.056,.028,.027,.024,0x87a35a)
    }else tea25(x+dx*.4,y+dy*.4,z+.013)
   }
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
  soft25.geometry=eye&&cameraX25<24&&cameraY25<63.8?nearSoft25:farSoft25
  let candidates=[]
  for(let r of rows){
   if(eye&&cameraX25<9&&cameraY25>65.6&&r.x>9.5)continue
   if(!eye&&span25<27&&cameraX25>56&&cameraY25<63.8&&r.y>=65.61)continue
   if(eye&&cameraX25>56&&cameraY25<63.8&&(r.x<51||r.y>65.7))continue
   if(eye&&cameraX25>29.23&&cameraX25<50.71&&cameraY25>65.6&&(r.x<25||r.x>54||r.y<63.66))continue
   if(eye&&cameraY25<63.74&&cameraX25<23.93&&r.x>28)continue
   if(!fr.intersectsSphere(sp.set(tmp25.position.set(r.x,h+.87,-r.y),1.055))||eye&&blocked04(r.x,r.y,r.item||r.who.wheel?.81:.48))continue
   let d=hypot(cameraX25-r.x,cameraY25-r.y)
   let score=d
   if(eye){
    const c=tmp25.position.set(r.x,h+(r.mode==='sit'?1.073:1.34),-r.y).applyMatrix4(pvm)
    score+=c.z< -1||c.z>1?20:Math.max(0,abs(c.x)-.57)*4
   }
   candidates.push([r,d,score])
  }
  const depth04=eye&&candidates.length>44
  small04.visible=depth04;stats.farSetting04=depth04
  candidates.sort((a,b)=>a[2]-b[2])
  for(let [i,[r,d]]of candidates.entries()){
   const lod=eye?(d<4.65&&i<3?1:d<12.51&&i<33?2:3):(span25<5.3&&i<3?1:span25<14.7&&i<35?2:3)
   actor25(r,t,lod,refresh)
  }
  if(eye||span25<18)for(let v of cafe.dishes)if(v.from<=t&&v.to>t&&v.at){
   const [x,y,z]=v.at
   if(eye&&blocked04(x,y,.38))continue
   if(!fr.intersectsSphere(sp.set(tmp25.position.set(x,h+z,-y),.43)))continue
   part25(jar25,x,y,z+.007,.071,.071,.009,0xf9eee2);tea25(...(inHand25.get('G'+v.g+'-'+v.i)||[x,y,z+.013]),v.g%3===0?0x869e90:0xf9f5ee)
   if(v.kind==='laptop'){part25(box25,x+.18,y,z+.011,.276,.19,.014,0xacb2be);part25(box25,x+.18,y-.087,z+.113,.276,.016,.203,0x58646e)}
  }
  if((eye||span25<17))for(let v of cafe.dining.dishes){
   if(t<v.from||t>=v.to||!v.at)continue
   let [x,y,z]=v.at
   if(eye&&blocked04(x,y,.44)||!fr.intersectsSphere(sp.set(tmp25.position.set(x,h+z,-y),.44))||hypot(x-cameraX25,y-cameraY25)>(eye?13:10))continue
   if(v.bar){
    let q=inHand25.get(v.id)||[x,y,z+.002]
    if(v.night){part25(jar25,q[0],q[1],q[2]+.065,.037,.037,.13,0xb8d0d5);part25(jar25,q[0],q[1],q[2]+.133,.034,.034,.005,v.phase?0xc68951:0x965e55)}
    else tea25(...q,0xe7ceac)
   }else{
    // At this scale the garnish and the stem are only a few pixels across.
    if(depth04&&hypot(x-cameraX25,y-cameraY25)>4.1){
      part25(small04,x,y,z+.046,.113,.113,.016,0xfaf4e7)
      part25(box25,x-.016,y,z+.07,.132,.089,.033,v.phase?0x975032:0xd79c64)
      let drink=inHand25.get(v.id)
      if(drink)part25(jar25,drink[0],drink[1],drink[2]+.055,.033,.033,.105,0xafc4c3)
      if(v.night)part25(box25,x-.153,y+.098,z+.11,.044,.044,.112,0xc3b0a8)
      continue
    }
    part25(jar25,x,y,z+.046,.113,.113,.016,0xfaf4e7)
    part25(jar25,x-.023,y,z+.071,.056,.041,.043,v.phase?0x975032:0xd79c64)
    for(let i=0;i<3;i++)part25(soft25,x+.041,y+(i-1)*.039,z+.069,.023,.024,.021,[0xce6945,0x809554,0xeab35f][i])
    let v1=inHand25.get(v.id)
    if(v1)part25(jar25,v1[0],v1[1],v1[2]+.055,.033,.033,.105,0xafc4c3)
    if(v.night){part25(jar25,x-.153,y+.098,z+.063,.005,.005,.119,0xdce5de);part25(jar25,x-.153,y+.098,z+.159,.037,.037,.083,0x8c4b55)}
   }
  }
  for(let it of cafe.dining.picks)if(it.t<=t&&t<it.end){
   let [x,y,z]=it.at;if(hypot(cameraX25-x,cameraY25-y)>12)continue
   if(it.bar)tea25(x,y,z);else{part25(jar25,x,y,z+.016,.125,.125,.026,0xf2eddf);part25(soft25,x,y,z+.048,.055,.05,.033,0xbd6d45)}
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
  if(C.deck25?.onVisible)C.deck25.onVisible(candidates,t,pvm)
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
   frame(i===10?55.93:x,i===293?65.53:y,w<d?-PI/2:0)
   b(0,0,2.48,max(w,d),.067,.366,i===10?velvet:navy)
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
 prepStock();fineDining();perimeter();lighting();signage25()
 for(let [key,d] of ledger){
  const mesh=new T.Mesh(geometry(d),key==='glass'||key==='panes'?clear:solid)
  d.mesh=mesh;mesh.name='A25 · '+key;root.add(mesh);batches.push([mesh,key])
 }
 for(let [key,o]of protos){
  let m=new T.InstancedMesh(o.meshes[0],solid,o.poses.length)
  m.name='A25 · '+key;m.frustumCulled=false
  o.poses.forEach((q,i)=>m.setMatrixAt(i,q))
  root.add(m);stats.instances+=o.poses.length;lod.push([m,o])
  if(/^(chair|table|skySeat|place|center|sofa)/.test(key)){
   let f=new T.InstancedMesh(o.meshes[1],solid,o.poses.length)
   f.name=m.name+' · 원경';f.frustumCulled=false;f.count=0;root.add(f);o.remote=f
  }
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
 const loose25=D.seats.filter(o=>o.parent.includes('-CHAIR-')&&o.put)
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
  if(q.seat25.parent.startsWith('C-')&&t>72640+loose25.indexOf(q.seat25)*7)return q.raised25
  return q
 }
 function changeSeats25(rows,t){
  const wheel=new Set(rows.filter(o=>o.who.wheel&&o.seat).map(o=>o.seat.id))
  const code=Math.max(0,Math.min(60,Math.ceil((t-72640)/7)))+'|'+[...wheel].join(',')
  if(wheelCode25===code)return
  wheelCode25=code;wheelSeats25=wheel
  for(let [m,o]of lod)if(o.remote&&o.distant?.some(q=>q.seat25)){
    let k=0;for(let q of o.distant){let a=putSeat25(q,t,wheel);if(a)o.remote.setMatrixAt(k++,a)}
    o.remote.count=k;o.remote.visible=k>0;o.remote.instanceMatrix.needsUpdate=true
  }
  for(let [m,o]of lod)if(o.onScreen?.some(q=>q.seat25)){
   let count=0
   for(let q of o.onScreen){const a=putSeat25(q,t,wheel);if(a)m.setMatrixAt(count++,a)}
   m.count=count;m.visible=count>0;m.instanceMatrix.needsUpdate=true
  }
 }
 let wheelSeats25=new Set(),wheelCode25=''
 const chunks=new Map(batches.filter(([m])=>m.geometry.index.count>480).map(([m])=>[m,buildChunks(m,dynamic.has(m))]))
 const fr=new T.Frustum(),pvm=new T.Matrix4(),sp=new T.Sphere()
 // Only full, opaque partitions count. A disk is hidden iff all points lie past the
 // wall plane and inside both edge rays. Doors, service hatches and glass stay open.
 const occluders04=[...D.walls,...D.joins].filter(o=>o.kind==='wall'&&!['W-28','W-40','W-48'].includes(o.id)&&hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])>.7)
 const cone04=[]
 function sight04(camera,cx,cy){
   cone04.length=0
   if(!camera.isPerspectiveCamera||camera.position.y>h+2.3||camera.position.y<h+.1||hidden25)return
   for(const o of occluders04){
    let [x0,y0]=o.a,[x1,y1]=o.b
    let a=x0-cx,b=y0-cy,c=x1-cx,d=y1-cy
    if(a*d-b*c<0){[a,c]=[c,a];[b,d]=[d,b]}
    let l=hypot(c-a,d-b),r=hypot(a,b),s=hypot(c,d),e=(a*d-b*c)/l
    if(e<.105)continue
    cone04.push([(d-b)/l,(a-c)/l,e+.06,-b/r,a/r,d/s,-c/s])
   }
 }
 function blocked04(x,y,r){
   x-=cameraX25;y-=cameraY25
   for(let j=0;j<cone04.length;j++){
    const q=cone04[j]
    if(q[0]*x+q[1]*y>r+q[2]&&q[3]*x+q[4]*y>r+.025&&q[5]*x+q[6]*y>r+.025)return true
   }
   return false
 }
 // C.refresh reconstructs the original index on each view. Further reduce closed
 // solids on this floor using the camera position, never the centre look direction.
 const closed04=new WeakMap()
 function trim04(camera,cx,cy){
  if(!camera.isPerspectiveCamera||hidden25)return
  for(const {mesh,g,indices,ranges} of C.packed||[]){
   if(mesh.name!=='R11 solid'||!mesh.visible)continue
   let info=closed04.get(g),P=g.attributes.position.array,N=g.attributes.normal.array
   if(!info){
    info=new Uint8Array(g.attributes.position.count)
    for(const a of ranges)if(a.closed)for(let j=a.start;j<a.start+a.L;j++)info[indices[j]]=1
    closed04.set(g,info)
   }
   const i=g.index.array,L=min(g.drawRange.count,i.length),py=camera.position.y
   let n=0
   for(let j=0;j<L;j+=3){
    const u=i[j]*3,v=i[j+1]*3,w=i[j+2]*3
    if(info[i[j]]&&(cx-P[u])*N[u]+(py-P[u+1])*N[u+1]-(cy+P[u+2])*N[u+2]<-.001)continue
    const x0=min(P[u],P[v],P[w]),x1=max(P[u],P[v],P[w]),z0=min(P[u+2],P[v+2],P[w+2]),z1=max(P[u+2],P[v+2],P[w+2])
    if(x1-x0<3&&z1-z0<3&&min(P[u+1],P[v+1],P[w+1])>=h&&max(P[u+1],P[v+1],P[w+1])<=h+2.52&&blocked04((x0+x1)*.5,-(z0+z1)*.5,.5*(x1-x0+z1-z0)))continue
    i[n++]=i[j];i[n++]=i[j+1];i[n++]=i[j+2]
   }
   g.setDrawRange(0,n);g.index.needsUpdate=true
  }
 }
 function view(camera,span,day=0,p=[],lid=false){
  let eye=camera.isPerspectiveCamera,close=eye||span<15.99,inside=eye||lid||(p[4]<.115&&span<9)
  if(C.edge25)C.edge25.visible=!inside&&!hidden25
  let q=M.lightByPeriod;U.period.value.set(q.C[day],q.R[day],service.phase===0?.73:service.phase===1?1:.16);U.sun.value=day*.5
  root.updateWorldMatrix(true,false)
  fr.setFromProjectionMatrix(pvm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld))
  let cx=camera.position.x-260,cy=18-camera.position.z
  if(!eye){
   const v=camera.getWorldDirection(new T.Vector3()),d=(h+1-camera.position.y)/Math.min(-.09,v.y)
   cx+=v.x*d;cy-=v.z*d
  }
  cameraX25=cx;cameraY25=cy;sight04(camera,cx,cy);trim04(camera,cx,cy)
  // Perspective inspection uses the same loaded scene. Only hide objects screened by the service walls.
  if(!C.exclusions25){
   C.exclusions25=[]
   C.scene.traverse(o=>{if(/^EV · car/.test(o.name))C.exclusions25.push(o)})
  }
  for(let o of C.exclusions25)o.visible=!(eye&&((cx>29.24&&cx<50.71&&cy>65.68)||(cx<24&&cy<63.82)||(cx>56&&cy<63.82)||(cx<8&&cy>65.61)))
  if(!C.low25){
   C.low25=[]
   const stage=C.scene.parent
   stage?.traverseVisible(o=>{if(o.isMesh&&/^(테라스 카페 4–7F|4F · 노을 언덕|티크 스툴|파라솔과 비스트로|테라조 선반 · 발걸이|자두색 라운지 18석|전망 라운지 · 3섬|계단 · 7층 → 8층)/.test(o.name))C.low25.push(o)})
   for(let o of C.low25)o.visible=false
  }
  for(let [m,k]of batches){
   m.visible=k.endsWith('hood')?inside:k==='ceiling'||k==='panes'||k==='jambs'?inside:k==='pendant'?inside||(span<24&&p[4]<.98):k.endsWith('-detail')?close:true
   if(k.endsWith('-detail')){
    if(k==='CK-detail'&&(cy<59.4||cx>25.75||cy>64.26)&&(eye||span<6))m.visible=false
    if(k==='K1-detail'&&(cx<34||cx>54||cy<63))m.visible=false
    if((k==='BK-detail'||k==='BS-detail')&&(cx<60||cy>66.5))m.visible=false
    if(k==='R-detail'&&(cx<21||cx>59))m.visible=false
    if(k==='B-detail'&&cx<48||k==='C-detail'&&cx>32||k==='SW-detail'&&cx>17||k==='SE-detail'&&cx<62)m.visible=false
   }
   if(m.visible)chunks.get(m)?.(eye,cx,cy,camera,span)
  }
  for(let [m,o]of lod){
   let near=close&&span<10.5&&o.poses.some(q=>hypot(q.elements[12]-cx,-q.elements[14]-cy)<(eye?11.1:span<7?9:5.6))
   m.geometry=o.meshes[near?0:1];let count=0,rest=0;o.onScreen=[];o.distant=[]
   for(let q of o.poses){
    sp.copy(m.geometry.boundingSphere).applyMatrix4(q)
    if(m.name.includes('bottle/')&&(!close||(!eye&&span>9)||hypot(sp.center.x-cx,-sp.center.z-cy)>6.8||eye&&sp.center.y<h+.85&&cy<60.47))continue
    if(m.name.includes('glassware/')&&(!close||!eye&&span>7||hypot(sp.center.x-cx,-sp.center.z-cy)>6.5||(sp.center.z< -62&&eye&&cy<61.5)||(sp.center.z> -62&&eye&&cy<60.51)))continue
    if(eye&&cx<24&&cy<63.82&&sp.center.x>29.5)continue
    if(eye&&cx>56&&cy<63.82&&sp.center.x<50.5)continue
    if(eye&&cx<9&&cy>65.6&&sp.center.x>12)continue
    if(fr.intersectsSphere(sp)&&!(eye&&sp.center.y<h+2.46&&blocked04(sp.center.x,-sp.center.z,sp.radius))){
     if(o.remote&&near&&hypot(sp.center.x-cx,-sp.center.z-cy)>(eye?5.9:span<5.5?4.8:3.95)){
      o.distant.push(q);const a=putSeat25(q,service.minute*60,wheelSeats25);if(a)o.remote.setMatrixAt(rest++,a);continue
     }
     o.onScreen.push(q);const a=putSeat25(q,service.minute*60,wheelSeats25);if(a)m.setMatrixAt(count++,a)}
   }
   m.count=count;m.visible=count>0;m.instanceMatrix.needsUpdate=true
   if(o.remote){o.remote.count=rest;o.remote.visible=rest>0;o.remote.instanceMatrix.needsUpdate=true}
  }
  camera25=camera;span25=span;drawPeople(service.minute*60,true)
 }
 function dispose(){portraitsClosed04=true;if(C.low25)for(let o of C.low25)o.visible=true;C.low25=null;for(let o of pool25.values())free25(o);pool25.clear();(soft25.geometry===nearSoft25?farSoft25:nearSoft25).dispose();for(let [m,o]of lod)for(let g of o.meshes)if(m.geometry!==g&&o.remote?.geometry!==g)g.dispose()}
 info.exits=5;info.extinguishers=5;info.hydrants=3;info.shops=3;info.fixtures=stats.placed
 C.deck25={stats,stock,cafe,glasses25,setPortrait,hidePeople,view,dispose,setDoor,clock25,setAlarm,service,safetyLog,doors:doors25,reservePeople:true,crew04:Object.keys(staff04),portraitsReady:art04,slots:D.people,barOpenMinute:D.barOpenMinute}
}
}
