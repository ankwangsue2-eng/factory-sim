// Layer the R5 sun and reflections on the current game stone and curtain wall.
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
const glaze=['#A6C2D8','#82A4C0','#6A8CAA'];
for(const t of [TX.out,TX.em,TX.emO,TX.cw,TX.cwM,TX.cwE]){
  t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=compact?2:4
}
await checkpoint('curtain wall');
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
  cw:P({map:TX.cw,specular:0x232d35,shininess:64,emissive:0xffffff,emissiveMap:TX.cwE}),
  inn:limestone(),
  lin:L({map:TX.inn,side:T.DoubleSide}),
  rim:P({map:TX.rimG,specular:0x050504,shininess:28}),
  wood:L({map:TX.wood,emissive:0xb07038}),plaza:L({map:TX.plaza,vertexColors:true}),
  tb:P({map:TX.tb,emissive:0xffffff,emissiveMap:TX.tbE,shininess:44,specular:0x131515}),
  vc:L({vertexColors:true}),grass:L({map:TX.grass}),
  pole:L({color:0x161616}),avl:L({color:0x560303,emissive:0xff2113}),
  lampH:L({color:0x232323,emissive:0xffd9a0}),
  railG:L({color:0xcfe6ee,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}),
  railH:P({color:0xb4b5ae,side:T.DoubleSide,shininess:62}),
};
MAT.lin.map=MAT.inn.map;   // 아치 안쪽 벽도 중정 벽과 같은 돌 무늬(전에는 옛 민무늬라 7층 데크 옆벽이 회색 판으로 보였음). 무늬 자리 값은 원래 같음
const dark={value:0};
// Bounced daylight from the open court and the existing café glazing.
// The arch cuts through 16 m of wall. Model the much darker centre of
// that reveal separately from the two sunlit edges.
for(const material of [MAT.lin]){
  material.onBeforeCompile=sh=>{
    sh.uniforms.uDusk=dark;sh.uniforms.yardCut26=globalThis.yardCut26||(globalThis.yardCut26={value:0});
    sh.vertexShader='varying vec3 court;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncourt=position;');
    sh.fragmentShader='varying vec3 court;uniform float uDusk,yardCut26;\n'+sh.fragmentShader.replace('#include <output_fragment>',[
      'float d=length(vec2(court.x-40.,max(0.,court.y-48.2)))-7.5;',
      'float arc=max(abs(d),max(0.,30.5-court.y));',
      'float portal=exp(-.32*arc)*smoothstep(52.,61.,-court.z);',
      
      'float bounce=.67+.36*smoothstep(8.,71.,court.y);',
      'float bore=smoothstep(60.,67.,-court.z)*(1.-smoothstep(73.,79.,-court.z));',
      'float sunwell=1.-.21*exp(-abs(court.y-29.)*.20)*smoothstep(53.,63.,-court.z);',
      'outgoingLight*=mix(bounce*sunwell*(1.-.36*bore),.91,yardCut26);',   // 7층부터 층 보기: 아치 지붕을 잘라 하늘이 열려 있으므로 굴 속 어둠을 뺌
      'outgoingLight+=vec3(1.,.67,.33)*(.08+.34*uDusk)*(portal*.55);',
      '#include <output_fragment>'
    ].join('\n'));
  };
}
MAT.rim.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',
    '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.74;')
};
// R19.5 / #16. One linear arclength unwrap for every azimuth and time of day.
const wall195=window.ANS_WINDOWS195=(()=>{
  const meter=D.outer.reduce((l,a,i,p)=>{const b=p[(i+1)%p.length];return l+Math.hypot(b[0]-a[0],b[1]-a[1])},0)
  const live={value:0},section={value:0},ready={value:1}
  const atlas={value:null},site195={value:null}
  const code=[
    'float opening195=smoothstep(.16,.34,texture2D(uGlass,vUv).b);',
    'float band195=wallUV195.y>=72.4999?3.:(wallUV195.y>=68.2999?2.:(wallUV195.y>=47.2999?1.:0.));',
    'float fl195=band195>2.5?17.:(band195>1.5?16.:(band195>.5?11.:7.));',
    'float h195=wallUV195.y-(band195>2.5?72.5:(band195>1.5?68.3:(band195>.5?47.3:30.5)));',
    // An active section is composited over a depth-backed cache. Only keep the
    // opaque frame there. Its clear openings must not occlude actual geometry.
    'if(uSec195==17.&&fl195==17.)discard;',
    'if(uSec195==fl195&&opening195>.4)discard;',
    'float sheen20=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);',
    'outgoingLight=mix(outgoingLight,vec3(.54,.69,.78)*(1.-uDusk*.55),opening195);',
    'diffuseColor.a=mix(1.,.115+.15*sheen20,opening195);',
    '#include <output_fragment>'
  ].join('\n')
  MAT.cw.depthWrite=false;MAT.cw.transparent=true;MAT.cw.side=T.FrontSide
  MAT.cw.customProgramCacheKey=()=> 'ans-facade-20'
  MAT.cw.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uDusk:dark,uGlass:{value:TX.cwM},uSec195:section,uLive195:live,uAtlas195:atlas,uReady195:ready,uLen195:{value:meter},uSite195:site195,uBlock17:{value:new T.Vector2(window.ANS17.privateX,window.ANS17.pipeX)}})
    sh.vertexShader='varying vec2 wallUV195,ground195;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwallUV195=vec2(uv.x*24.,position.y);ground195=position.xz-vec2(40.,-33.);')
    sh.fragmentShader='varying vec2 wallUV195,ground195;\nuniform float uDusk,uSec195,uLive195,uLen195,uReady195;\nuniform sampler2D uGlass,uAtlas195,uSite195;uniform vec2 uBlock17;\n'+sh.fragmentShader.replace('#include <output_fragment>',code)
  }
  return {ready:Promise.resolve(true), setLive(f){live.value=+f||0},setSection(f){section.value=+f||0},status(){return{meter,error:'',ready:true,live:live.value,section:section.value,mode:'geometry'}}}
})()
MAT.cw17=new T.MeshBasicMaterial({side:T.FrontSide,transparent:true,depthWrite:false,color:0xb8d1df,opacity:.14})
MAT.cw17.onBeforeCompile=sh=>{
 sh.vertexShader='varying float bay20;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbay20=position.x;')
 sh.fragmentShader='varying float bay20;\n'+sh.fragmentShader.replace('#include <output_fragment>', 'float post20=step(.474,abs(fract(bay20/1.7)-.5));diffuseColor.a=mix(.13,1.,post20);outgoingLight=mix(outgoingLight,vec3(.17,.103,.062),post20);\n#include <output_fragment>')
}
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
