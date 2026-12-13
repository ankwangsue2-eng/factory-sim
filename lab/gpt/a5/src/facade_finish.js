// Approved palette, independent of the later grid and shop-floor variations.
const trace={prisms:[],logos:[],windows:0,glassDoors:0,steelDoors:0,lamps:0,tables:0,benches:0};
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const wash=(g,x,y,w,h,stops)=>{
  const gr=g.createLinearGradient(x,y,x,y+h);for(const [f,c] of stops)gr.addColorStop(f,c);fill(g,x,y,w,h,gr)
};
const fleck=(g,w,h,count,seed,alpha=0.06,sz=1)=>{
  const r=rng(seed);g.save();for(let i=0;i<count;i++){
    g.globalAlpha=alpha*r();fill(g,r()*w,r()*h,sz,sz,r()>.5?'#fff6dd':'#3a2516')
  }g.restore()
};
const stone={base:'#E4DACB',trim:'#B89B6A',panel:'#D8CBB4',joint:'rgba(150,132,104,.22)'};
const glaze=['#CEDCE4','#92A8B6'];
TX.out=cvT(compact?256:512,2048,(g,w,h)=>{
  const py=z=>Math.round(h*(1-z/HT));
  fill(g,0,0,w,h,stone.panel);
  fill(g,0,py(6),w,h-py(6),stone.base);
  for(const z of LV.slice(2,-1))if(!GLZ.includes(z))fill(g,0,py(z),w,2,stone.joint);
  fill(g,0,py(6),w,3,stone.trim);
  wash(g,0,py(1.5),w,h-py(1.5),[[0,'rgba(93,68,44,0)'],[.84,'rgba(93,68,44,.10)'],[1,'rgba(65,41,26,.36)']]);
  // A gentle mineral grain, with no panel or vertical divisions.
  fleck(g,w,h,compact?5800:58000,432,.044,compact?1.65:1.05);
});
TX.out.wrapT=T.ClampToEdgeWrapping;TX.out.anisotropy=4;
await checkpoint('stone')
TX.cw=facade(8,2048,11,(g,w,y,h,r,f)=>{
  if(GLASS_F.has(f))wash(g,0,y-.5,w,h+1,[[0,glaze[0]],[1,glaze[1]]]);
  else fill(g,0,y,w,h,'#B6CBD6')
});
TX.em=cvT(8,256,(g,w,h)=>{
  wash(g,0,0,w,h,[[0,'#cca578'],[.6,'#e2bd92'],[1,'#d3ae82']])
});
TX.emO=facade(8,1024,9,(g,w,y,h,r,f)=>{
  if(f===0)wash(g,0,y,w,h,[[0,'#120f0a'],[.75,'#e2ad79'],[1,'#b57e46']]);
  else if(GLASS_F.has(f+1)&&!GLASS_F.has(f))wash(g,0,y,w,h,[[0,'#d1965a'],[.5,'#19120e'],[1,'#000']]);
});
for(const t of [TX.em,TX.emO,TX.cw])t.wrapT=T.ClampToEdgeWrapping;
TX.wood=cvT(256,256,(g,w,h)=>{
  const r=rng(162);fill(g,0,0,w,h,'#755138');
  for(let i=0;i<12;i++){
    const y=i*h/12,k=162+14*r();fill(g,0,y,w,h/12-1,'rgb('+k+','+(k-42)+','+(k-77)+')');
    for(let j=0;j<40;j++)fill(g,r()*w,y+r()*h/12,w*r()*.6,.6,r()>.5?'#f8e6b521':'#38221326');
    fill(g,0,y,w,.7,'#fff4c43b')
  }
},[1/2.4,1/2.4]);TX.wood.anisotropy=4;
TX.plaza=cvT(512,512,(g,w,h)=>{
  const r=rng(172);fill(g,0,0,w,h,'#B4AB9D');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const k=207+12*r();fill(g,i*64,j*64,63,63,'rgb('+k+','+(k-7)+','+(k-19)+')')
  }
  fleck(g,w,h,compact?6300:27000,141,.1,compact?1.8:1);
},[1/9.6,1/9.6]);TX.plaza.anisotropy=4;
TX.grass=cvT(256,256,(g,w,h)=>{
  fill(g,0,0,w,h,'#7FA35A');const r=rng(263);
  for(let i=0;i<(compact?6200:17000);i++){
    const x=w*r(),y=h*r();fill(g,x,y,1+2*r(),1+3*r(),r()>.43?'#32462226':'#f5f3a536')
  }
},[1/6,1/6]);TX.grass.anisotropy=4;
await checkpoint('paving')
// Normalize the original extruded café walls per story; a single pane spans
// each structural bay, with a shadow below the projecting sage sunshade.
function behindCafe(g,opacity){
  g.save();g.globalAlpha=opacity;
  for(const x of [61,194]){
    const glow=g.createRadialGradient(x,126,0,x,126,82);
    glow.addColorStop(0,'#fff2c8bf');glow.addColorStop(1,'#ffda9a00');
    fill(g,x-69,54,138,168,glow);fill(g,x-.8,54,1.6,52,'#665a46');
    g.beginPath();g.arc(x,114,9,0,Math.PI*2);g.fillStyle='#fff9de';g.fill()
  }
  for(const x of [31,162]){
    fill(g,x+6,186,56,5,'#867159');
    fill(g,x+33,191,3,44,'#826e57');fill(g,x+23,231,22,4,'#7a6752');
    for(const s of [0,55]){
      fill(g,x+s,202,14,33,'#9a775a');
      fill(g,x+s+(s?8:0),177,6,25,'#9a775a')
    }
  }
  g.restore()
}
TX.tb=cvT(256,256,(g,w,h)=>{
  fill(g,0,0,w,h,'#F4EFE4');
  fill(g,6,51,244,187,'#7E9270');
  wash(g,9,54,238,181,[[0,'#748887'],[.17,'#abbbbc'],[.47,'#d6dbd6'],[.6,'#afc4cb'],[1,'#86999f']]);
  fill(g,0,24,w,24,'#7E9270');fill(g,0,43,w,5,'#58684d');
  wash(g,0,48,w,48,[[0,'#353c35a8'],[1,'#353c3500']]);
  fill(g,9,54,2,181,'#fff8df7b');fill(g,9,54,238,2,'#fff8df68');
  behindCafe(g,.21)
});
TX.tbE=cvT(256,256,(g,w,h)=>{fill(g,0,0,w,h,'#000');wash(g,9,54,238,181,[[0,'#f3cc91'],[.45,'#f3c186'],[1,'#bc8058']]);behindCafe(g,.65)});
const MAT={
  out:P({map:TX.out,specular:0x090806,shininess:20,emissive:0xffffff,emissiveMap:TX.emO}),
  cw:P({map:TX.cw,specular:0x232d35,shininess:64,emissive:0xffa55e,emissiveMap:TX.cw}),
  inn:P({map:TX.inn,emissive:0xffffff,emissiveMap:TX.em,specular:0x0d0c0a,shininess:30}),
  lin:L({map:TX.inn,side:T.DoubleSide,emissive:0xffffff,emissiveMap:TX.em}),
  rim:P({map:TX.rimG,specular:0x050504,shininess:28}),
  wood:L({map:TX.wood,emissive:0xb07038}),plaza:L({map:TX.plaza,vertexColors:true}),
  tb:P({map:TX.tb,emissive:0xffffff,emissiveMap:TX.tbE,shininess:44,specular:0x131515}),
  vc:L({vertexColors:true}),grass:L({map:TX.grass}),
  pole:L({color:0x161616}),avl:L({color:0x560303,emissive:0xff2113}),
  lampH:L({color:0x232323,emissive:0xffd9a0}),
  railG:L({color:0xcfe6ee,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}),
  railH:P({color:0xb4b5ae,side:T.DoubleSide,shininess:62}),
};
const dark={value:0};
// Bounced daylight from the open court and the existing café glazing.
// The arch cuts through 16 m of wall. Model the much darker centre of
// that reveal separately from the two sunlit edges.
for(const material of [MAT.inn,MAT.lin]){
  material.onBeforeCompile=sh=>{
    sh.uniforms.uDusk=dark;
    sh.vertexShader='varying vec3 court;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncourt=position;');
    sh.fragmentShader='varying vec3 court;uniform float uDusk;\n'+sh.fragmentShader.replace('#include <output_fragment>',[
      'float d=length(vec2(court.x-40.,max(0.,court.y-48.2)))-7.5;',
      'float arc=max(abs(d),max(0.,30.5-court.y));',
      'float portal=exp(-.32*arc)*smoothstep(52.,61.,-court.z);',
      'float cafe=exp(-abs(court.y-26.)*.083)*smoothstep(21.,57.,-court.z);',
      'float bounce=.67+.36*smoothstep(8.,71.,court.y);',
      'float bore=smoothstep(60.,67.,-court.z)*(1.-smoothstep(73.,79.,-court.z));',
      'float sunwell=1.-.21*exp(-abs(court.y-29.)*.20)*smoothstep(53.,63.,-court.z);',
      'outgoingLight*=bounce*sunwell*(1.-.36*bore);',
      'outgoingLight+=vec3(1.,.67,.33)*(.08+.34*uDusk)*(.63*cafe+portal*.55);',
      '#include <output_fragment>'
    ].join('\n'));
  };
}
MAT.rim.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',
    '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.74;')
};
MAT.plaza.onBeforeCompile=sh=>{
  sh.uniforms.uDusk=dark;
  sh.vertexShader='varying vec3 vPlaza;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvPlaza=position;');
  sh.fragmentShader='varying vec3 vPlaza;uniform float uDusk;\n'+sh.fragmentShader.replace('#include <output_fragment>',
    'vec2 q=vPlaza.xz;float a=length(vec2(mod(q.x+19.65,24.)-12.,q.y-26.8));\n'+
    'float b=length(vec2(q.x+11.7,mod(q.y+4.,24.)-12.));\n'+
    'float d=min(q.x<92.?a:30.,q.y>-93.?b:30.);\n'+
    'outgoingLight+=vec3(.21,.122,.061)*uDusk*exp(-.118*d*d);\n#include <output_fragment>')
};
// A continuous sky reflection follows the curved normals without mullions
// or a real-time cube capture. Keep the approved glass ramp as base albedo.
MAT.cw.onBeforeCompile=sh=>{
  sh.uniforms.uDusk=dark;
  sh.fragmentShader='uniform float uDusk;\n'+sh.fragmentShader.replace('#include <output_fragment>',
    'vec3 skyRay = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);\n'+
    'float edgeF=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.0);\n'+
    'float horizon=exp(-abs(skyRay.y+0.025)*9.);\n'+
    'vec3 sky=mix(vec3(0.119,0.166,0.185),vec3(0.33,0.52,0.67),smoothstep(-.08,.23,skyRay.y))+horizon*vec3(.34,.32,.26);\n'+
    'outgoingLight=mix(outgoingLight,sky,(.29+.26*edgeF)*(1.-uDusk));\n#include <output_fragment>');
};
const garageRelief=p=>{
  if(p.m!=='walk')return p;
  // Exit rectangle crosses both contours. Cut one open polygon, no nested
  // hole left here. The exact area removed is measured by the audit.
  const [nw,sw,se,ne]=p.o,[ei,wi,wn,en]=p.h[0],x=253.4-OX,y=OZ-40;
  const o=[nw,[sw[0],y],[wi[0],y],wn,en,ei,[x,wi[1]],[x,sw[1]],se,ne];
  const area=ring=>Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1]},0)/2);
  trace.walkCutM2=+(area(p.o)-area(p.h[0])-area(o)).toFixed(4);
  return {...p,o,h:[]}
};
function finishPrism(g,p){
  if(p.m==='tbwall'){
    const {position:P,uv:U}=g.attributes,gs=g.groups[1];let s=0;
    for(let k=gs.start;k<gs.start+gs.count;k+=6){
      const x=P.getX(k),z=P.getZ(k),d=i=>Math.hypot(P.getX(i)-x,P.getZ(i)-z);
      for(let j=k;j<k+6;j++)U.setXY(j,(s+d(j))/6,(P.getY(j)-p.z0)/(p.z1-p.z0));
      s+=Math.max(d(k+1),d(k+2))
    }
  }
  g.computeBoundingBox();trace.prisms.push({m:p.m,z0:g.boundingBox.min.y,z1:g.boundingBox.max.y});
}
function margin(a,b){
  let d=.99;
  for(const [x,y] of holes())if(x!==a||y!==b)d=Math.min(d,Math.abs(x-b),Math.abs(y-a));
  return Math.max(.025,.48*d)
}
function pulls(B,m,FY){
  for(const x of [m-.14,m+.14]){
    sbox(B,x-.018,x+.018,.094,.13,FY+.72,FY+1.34,'#B89B6A');
    for(const y of [.78,1.28])sbox(B,x-.019,x+.019,.13,.26,FY+y-.02,FY+y+.02,'#D9C49C')
  }
}
function displayTrim(B,a,b,lo,hi){
  sbox(B,a-.016,a+.02,-.11,.02,lo,hi,'#B89B6A');sbox(B,b-.02,b+.016,-.11,.02,lo,hi,'#B89B6A')
}
// Place the same two table sets in the open parts of each wood terrace.
// The original midpoints put chairs inside the stairs and tree trunks.
function seatX(x0,x1,z,f){
  const centers={6:[42.15,46.85],17:[42.35,45.15],26:[42.15,45.2],30:[27.97,37.24]};
  const row=centers[Math.floor(z)];
  if(row)return row[f<.5?0:1];
  return x0+(x1-x0)*f
}
function mountBenches(bs){
  for(const b of bs){
    if(b[0]===42.2&&b[1]===27)b[0]=43.2;
    if(b[0]===28&&b[1]===38)b[1]=38.15;
    const [x,y]=b;
    const onLawn=D.prisms.slice(9,11).some(p=>{
      let inside=false;const o=p.o;
      for(let i=0,j=o.length-1;i<o.length;j=i++){
        const a=o[j],c=o[i];
        if((a[1]>y)!==(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])inside=!inside
      }
      return inside
    });
    b[2]=onLawn?.30:.12
  }
  trace.benchPoints=bs
}
