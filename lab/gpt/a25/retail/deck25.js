function installDeck25(D){
'use strict'
window.Deck25=function(C,{data,h,T,headroom,info,surf}){
 const {PI,cos,sin,hypot,atan2,min,max,abs}=Math,tau=PI*2,H=3.515, F=D.furniture,M=D.materials
 const root=new T.Group();root.name='16F · a25';C.scene.add(root)
 const brass='#B08D57',edge='#D9B372',ink='#252423',honey='#D9A441',oak='#C9A97E',sand='#F2EDE4',coffee='#694830',navy='#26324A',velvet='#1F3B3A',cognac='#8C4F30',metal='#B9C2C3',iron='#56626A',white='#F3F3F0',charcoal='#2B2D30',black='#1E1E20',walnut='#5A3E2B',blonde='#B98E60',smoke='#3B2A20'
 const stats={placed:0,doors:[],pendants:{C:0,B:0,R:0},instances:0},U={period:{value:new T.Vector3(1,.7,.3)},sun:{value:0}}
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
  if(['zone','sign','tablet','ledge'].includes(o.kind))continue
  if(o.kind==='table')pool(x,y,1.3,1.1,o.area==='B'?'#FFA94A50':'#FFEBC74F')
  pool(x+.05,y+.01,.17+w*.73,.17+d*.73,'#1B120CA0')
  if(['counter','shelf','bench','locker','sofa'].includes(o.kind))rect(x-w/2-.016,y-d/2-.037,w+.032,d+.073,'#36241533')
 }
 for(let x=4;x<=76;x+=2){pool(x,64.65,1.45,1.2,'#FFF6D263');if(x<22||x>57)pool(x,58.02,2,1.6,'#FFEDC543')}
 let map=new T.CanvasTexture(cv);map.flipY=false;map.anisotropy=2;U.surface={value:map}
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
 const fs=`uniform sampler2D surface;uniform vec3 period;uniform float sun;
 varying vec3 P,N,col;varying vec2 code;
 float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 void main(){
 vec3 p=vec3(P.x,-P.z,P.y-68.3),n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(cameraPosition-P-vec3(260.,0.,18.)),r=reflect(-v,n);
 float k=code.x,z=code.y,a=1.,gloss=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 c=col;float spec=smoothstep(.70,.99,abs(sin(4.8*r.x+3.1*r.z+.48*r.y)));
 vec2 q=(abs(n.y)>.5?p.xy:vec2(dot(p.xy,normalize(vec2(n.z,n.x)+vec2(.0001))),p.z));
 float noise=hash(floor(q*125.))-.5;
 if(k>9.5){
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
 vec3 warm=C?vec3(1.06,.993,.91):B?vec3(1.19,.927,.704):R?vec3(1.105,.978,.837):vec3(1.015,1.,.984);
 float windowMix=(C||B)?1.-smoothstep(57.9,61.04,p.y):R?smoothstep(74.1,77.9,p.y):.14;
 float fill=(.68+.30*w+windowMix*(.2-.12*sun))*(1.-.055*sun);
 float orient=.80+.12*n.y+.18*max(0.,dot(n,normalize(vec3(-.48,.88,.42))))+.04*n.z-.023*n.x;
 if(B)fill+=.1+.085*smoothstep(59.1,60.5,p.y);
 c*=warm*fill*(k>9.5?1.:orient*(.77+.23*smoothstep(0.,.33,p.z)));
 if(abs(k-5.)<.4)c=col*(.9+.18*w);
 if(abs(k-8.)<.4)c=vec3(.895,.862,.805)*(.97-.15*sun);
 if(abs(k-9.)<.4){a=.25+gloss*.07;c=col*(.95+.12*spec);}
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),a);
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
 function empty(){return {p:[],n:[],attr:[],c:[],i:[]}}
 function store(m){
  if(bucket)return bucket
  let a=['C','R','B','K1'].includes(zone)?zone:zone[0]==='S'?zone:'H'
  let k=part==='window'?(m===9?'panes':'jambs'):m===9?'glass':part==='detail'?a+'-detail':part||a
  if(!ledger.has(k))ledger.set(k,empty());return ledger.get(k)
 }
 function geometry(d){
  let b=new T.BufferGeometry()
  for(let [key,a,n]of [['position',d.p,3],['normal',d.n,3],['color',d.c,3],['attr25',d.attr,2]])b.setAttribute(key,new T.Float32BufferAttribute(a,n))
  b.setIndex(d.i);b.computeBoundingSphere();return b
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
  if(geo.index)for(let j of geo.index.array)buf.i.push(base+j)
  else for(let j=0;j<pos.count;j++)buf.i.push(base+j)
 }
 function node(geo,x,y,z,w,d,H,c,m=0,a=0,tlt=0){
  A.compose(V(...at(x,y,z)),Q.setFromEuler(E.set(tlt,ang+a,0,'YXZ')),V(w,H,d));emit(geo,c,m)
 }
 const cube=cached('unit',()=>new T.BoxGeometry())
 function b(x,y,z,w,d,H,c,m=0,a=0,tlt=0){node(cube,x,y,z+H/2,w,d,H,c,m,a,tlt)}
 function cyl(x,y,z,r,H,c,m=0,n=10,rt=r){
  const k=rt/r
  node(cached('c'+n+'-'+k,()=>new T.CylinderGeometry(k,1,1,n)),x,y,z+H/2,r,r,H,c,m)
 }
 function rod(x,y,z,u,v,w,r,c,m=2,n=6){
  const p=V(...at(x,y,z)),q=V(...at(u,v,w)),s=q.clone().sub(p),L=s.length();if(L<1e-6)return
  A.compose(p.add(q).multiplyScalar(.5),Q.setFromUnitVectors(V(0,1,0),s.normalize()),V(r,L,r))
  emit(cached('t'+n,()=>new T.CylinderGeometry(1,1,1,n,1,true)),c,m)
 }
 function orb(x,y,z,r,s,t,c,m=0){node(cached('ball',()=>new T.SphereGeometry(1,12,8)),x,y,z,r,s,t,c,m)}
 function ring(x,y,z,r,t,c,m=2){node(cached('ring'+t/r,()=>new T.TorusGeometry(1,t/r,4,16)),x,y,z,r,r,r,c,m,0,PI/2)}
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
   let g=new T.ExtrudeGeometry(s,{depth:H-e*2,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:3});g.rotateX(-PI/2);g.translate(0,e,0);return g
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
   })
  }
  if(B&&o.r){
   frame(x,y);cyl(-.139,.018,z,.047,.021,brass);cyl(-.139,.018,z+.021,.009,.18,brass)
   cyl(-.139,.018,z+.193,.057,.074,'#FFD68B',5,10,.047)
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
  if(id==='W-38'||k==='glass_ext')return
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
   if(id==='W-48'||id==='W-50'){
    for(let j=-L/2+.095;j<L*.5;j+=.095)b(j,-.044,.927,.004,.006,Z-.96,'#BEAD99')
    for(let z=1;z<Z;z+=.204)b(0,-.044,z,L,.006,.004,'#BEAD99')
   }
  }else if(k==='pass'&&id==='W-29'){
    b(0,.006,.01,L,.074,.83,smoke,1);b(0,.04,.84,L,.164,.058,black,6)
    b(0,0,2.28,L,.081,Z-2.28,velvet);b(0,0,2.252,L,.087,.028,brass,2)
    b(0,0,2.231,L-.05,.065,.018,'#FFD59B',5)
  }else if(k==='door'){
   const pair=L>1.4,lo=id==='D4'||id==='C-STAFF',slide=!!o.slide,height=lo?1.05:pair?2.38:2.25
   const panel=pair?M.glass:B?velvet:west?oak:id==='K1-OUT'?iron:'#DDDAD1'
   stats.doors.push(id)
   if(!lo){
    b(0,0,height+.055,L,.049,Z-height-.055,pair?M.glass:B?velvet:west?sand:zone==='K1'?charcoal:'#E9E4DB',pair?9:4)
    b(0,0,height,L+.042,.081,.055,brass,2)
   }
   for(let s of [-1,1])b(s*(L/2+.013),0,.01,.026,.081,height-.01,brass,2)
   b(0,0,.012,L,.038,.006,brass,2)
   if(slide)b(0,0,height-.019,L,.046,.018,iron)
   if(id==='C-IN')plaque('전 망 카 페',0,-.046,2.66,1.29,.213,edge,coffee)

   // Leaf motion is confined to its own opening or to a wall pocket. No overlay on door coordinates.
   const label=({'D1':'주방 · 후문','D2':'주방','D3':'창고','D4':'직원 전용','SW-IN':'직원 휴게','SE-IN':'직원 휴게','CK-IN':'준비실','CK-OUT':'준비실','C-STAFF':'직원 전용','K1-IN':'주방 1','K1-OUT':'주방 1 · 후문','SW-STORE':'식재료 창고','SE-STORE':'식재료 창고'})[id]||'가족 화장실'
   const signBack=id==='D1'||id==='CK-OUT'||id.startsWith('WC')||id==='SE-STORE'
   if(!pair&&!lo)plaque(label,0,signBack?.067:-.067,height+.166,.662,.146,edge,ink,signBack?PI:0)
   const n=pair?2:1
   for(let j=0;j<n;j++){
    let W=L/n,side=j===0?-1:1
    const pos=n===2?side*W/2:0,dir=slide?(o.slide==='both'?side:(o.slide==='+'?1:-1)*((x>u||y>v)?-1:1)):0
    // Compose each leaf once. Its absolute transform is available to the later door controller.
    const parts=[],matte=empty(),glazed=empty()
    frame()
    bucket=pair?glazed:matte
    b(0,0,.025,W-.01,pair?.013:.042,height-.04,panel,pair?9:lo?1:4)
    bucket=matte
    if(pair){
     b(-side*W*.491,0,.035,.016,.029,height-.04,brass,2)
     b(0,0,.023,W-.012,.041,.056,brass,2);b(0,0,1.32,W-.011,.017,.031,'#ECE7D8')
     if(!slide)for(let s of [-1,1])rod(-side*(W/2-.108),s*.05,.893,-side*(W/2-.108),s*.05,1.44,.013,brass)
    }else{
     b(0,0,.025,W-.022,.049,.093,lo?brass:metal,lo?2:7)
     if(lo){b(0,0,height-.049,W,.047,.042,brass,2);for(let a=-3;a<=3;a++)b(.1*a,0,.13,.015,.045,.78,brass,2)}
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
    const tag=lo?plaque(label,0,-.041,.73,.459,.124,ink,edge):null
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
    rod(a,-.022,q-.071,a+L/n,-.022,s-.071,.029,bronze(),2,5)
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
  for(let o of F)if(o.area==='R'&&o.kind==='table')pendant(...o.center,'R')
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
  for(let x=29.52;x<45.16;x+=.179)b(x,71.34,3.413,.092,11.447,.07,walnut,1)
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
  b(0,.016,.017,w-.058,d-.084,.115,brass,2)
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
 function coffeeMachine(){
  frame(19.986,61.49,PI)
  // Rear rail and drip tray share the staff side. The body is recessed in the stainless worktop.
  b(0,-.022,1.05,.711,.42,.025,metal,7);b(0,.05,1.068,.708,.24,.383,'#ECE9DF')
  pad(0,0,1.438,.708,.393,.11,.045,sand,0)
  for(let s of [-1,1]){
   b(.325*s,-.067,1.065,.061,.285,.391,brass,2)
   cyl(.13*s,-.132,1.37,.059,.078,metal,7)
   rod(.13*s,-.132,1.388,.19*s,-.246,1.374,.016,ink,7)
   rod(.285*s,-.115,1.43,.23*s,-.228,1.177,.011,metal,7)
   b(.129*s,-.195,1.465,.147,.006,.059,ink)
   for(let i of [-1,0,1])b(.129*s+i*.032,-.201,1.483,.016,.004,.019,edge,5)
  }
  b(0,.178,1.081,.679,.017,.317,metal,7);b(0,.189,1.09,.663,.012,.032,brass,2)
  for(let j=-13;j<=13;j++)b(j*.019,.188,1.161,.008,.01,.148,iron)
  b(0,0,1.541,.65,.344,.025,metal,7)
  for(let j=-3;j<=3;j++)for(let t of [-1,1]){
   let x=j*.085,y=t*.09;cyl(x,y,1.566,.032,.06,sand,0,10,.024)
   rod(x+.018,y,1.609,x+.044,y,1.585,.007,sand,0)
  }
  for(let j=0;j<2;j++){
   let u=-.528-j*.249
   cyl(u,.002,1.05,.095,.025,ink);cyl(u,.018,1.075,.081,.29,iron,7)
   cyl(u,.018,1.365,.085,.025,brass,2);cyl(u,.018,1.39,.06,.192,coffee,1,12,.096)
   cyl(u,.018,1.579,.097,.026,ink);b(u,-.094,1.267,.076,.071,.047,ink)
  }
  frame(20.875,62.6)
  for(let z of [1.452,1.822]){
   b(0,-.101,z-.042,1.86,.193,.042,oak,1);b(0,-.164,z-.058,1.83,.028,.016,'#FFE2B7',5)
   for(let j=-6;j<=6;j++){
    const x=j*.135
    if(j%2==0&&z<1.6){cyl(x,-.099,z,.051,.168,coffee,0,10);cyl(x,-.099,z+.168,.056,.016,brass);b(x,-.153,z+.054,.07,.006,.059,white)}
    else for(let i=0;i<2;i++)cyl(x,-.107,z+i*.071,.036,.085,sand,0,9,.043)
   }
  }
  plaque('전 망 카 페',-.077,-.069,2.147,1.24,.203,coffee,sand)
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
   b(0,.15,.851,w-.015,.165,.164,smoke,1)
   b(0,.178,.022,w-.021,.119,.083,brass,2)
   b(0,.107,.178,w-.022,.012,.691,'#412818',1);slats(0,.099,.135,w-.045,.736,'#63412A',.046)
   b(0,.066,.925,w-.022,.332,.025,'#F6AD5E',5)
   b(0,0,1.004,w-.021,d-.011,.025,brass,2)
   b(0,0,1.029,w,d,.041,black,6)
   frame(x,y-.139)
   for(let j=0;j<4;j++){
    let u=1.3+j*.112
    cyl(u,0,1.07,.023,.354,brass,2,8);rod(u,0,1.382,u,.118,1.382,.019,metal,7)
    rod(u,.056,1.382,u,.056,1.521,.019,smoke,1)
   }
   for(let j of [-2.31,-.116,3.31])sink(j,.255,1.072,.467,.209)
   for(let j=0;j<6;j++)cyl(-3.88+1.34*j,-.014,1.07,.05,.012,'#BC925E',1,12)
  }else if(i===43||i===42){
   frame(x,y,-PI/2);barTop(d,w,1.07)
   if(i===43)plaque('픽업',0,-w/2+.032,.777,.34,.121)
   else b(0,w/2-.012,.57,.342,.02,.182,ink)
  }else if(zone==='C'){
   barTop(w,d,1.05,oak,'#F5EEE4')
   if(i===85){pos(0,-.029,1.05,1,PI);plaque('주문',0,-.204,.738,.261,.128,coffee,sand)}
   if(i===82){
    for(let j=0;j<3;j++)pad(-.021,.014,1.051+j*.021,.471,.304,.021,.021,blonde,1)
    plaque('픽업',0,-.204,.751,.326,.139,coffee,sand)
   }
   if(i===84)coffeeMachine()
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
  if(i===47){backbar();return}
  if(i===83){
   for(let u of [-1,1])b(u*.33,0,.016,.037,d-.018,1.03,oak,1)
   b(0,.18,.012,w-.023,.021,1.02,coffee,1)
   for(let z of [.75,1.05]){b(0,0,z-.042,w,d,.042,honey,1);b(0,-d/2+.005,z-.044,w,.014,.012,brass)}
   b(0,0,.043,w-.067,d-.033,.612,oak,1);plaque('잔 반납',0,-.204,.596,.37,.128,coffee,sand)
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
   for(let j=0;j<5;j++)b(0,0,.15+j*.43,W,Dp,.037,i===90?oak:metal,i===90?1:7)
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
    sink(2.047,0,.906,1.27,.778)
    b(0,0,2.114,5.66,1.214,.182,iron,7);b(0,0,2.292,5.644,.72,.28,metal,7)
    for(let j of [-1,1]){b(0,.477*j,2.109,5.433,.068,.016,'#FFF4CC',5);b(1.75*j,0,2.571,.512,.436,.91,metal,7)}
   }else if(/인덕션/.test(label)){
    b(0,0,.906,W-.036,Dp-.04,.054,ink);for(let j of [-1,1])ring(.24*j,0,.968,.168,.008,iron,7)
   }else if(/개수대/.test(label))sink(0,0,.901,W-.047,Dp-.05)
   else if(/세척/.test(label))b(0,-Dp/2,.686,W-.066,.015,.084,ink)
  }
 }


 function item(o){
  const [x,y]=o.center,[w,d,H]=o.size,i=o.index,k=o.kind
  frame(x,y);zone=o.area
  if(k==='zone')return
  stats.placed++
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
 perimeter();lighting()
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
 const fr=new T.Frustum(),pvm=new T.Matrix4(),sp=new T.Sphere()
 function view(camera,span,day=0,p=[],lid=false){
  let eye=camera.isPerspectiveCamera,close=eye||span<15.99,inside=eye||lid||(p[4]<.115&&span<9)
  let q=M.lightByPeriod;U.period.value.set(q.C[day],q.R[day],q.B[day]);U.sun.value=day*.5
  root.updateWorldMatrix(true,false)
  fr.setFromProjectionMatrix(pvm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld))
  for(let [m,k]of batches){
   m.visible=k==='ceiling'||k==='panes'||k==='jambs'?inside:k==='pendant'?inside||(span<24&&p[4]<.98):k.endsWith('-detail')?close:true
  }
  for(let [m,o]of lod){
   m.geometry=o.meshes[close?0:1];let count=0
   for(let q of o.poses){
    sp.copy(m.geometry.boundingSphere).applyMatrix4(q)
    if(fr.intersectsSphere(sp))m.setMatrixAt(count++,q)
   }
   m.count=count;m.visible=count>0;m.instanceMatrix.needsUpdate=true
  }
 }
 function dispose(){for(let [m,o]of lod)for(let g of o.meshes)if(m.geometry!==g)g.dispose()}
 info.shops=3;info.fixtures=stats.placed
 C.deck25={stats,view,dispose,setDoor,doors:doors25,reservePeople:true,slots:D.people,barOpenMinute:D.barOpenMinute}
}
}
