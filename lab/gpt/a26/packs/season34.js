/* AN'S season34 · ci/17 · THREE r147. No extra files, timers, camera LOD or changes to glass. */
;(function(G){
'use strict'
const s38=G.ANSSeason38
const T=G.THREE,N=['봄','여름','가을','겨울'],V=T.Vector3,{PI,cos,sin,sqrt,min,max,abs}=Math,
 clamp=(v,a=0,b=1)=>min(b,max(a,v)),tau=PI*2,col=h=>new T.Color(h).convertSRGBToLinear(),
 s34={value:0},d34={value:new V()},rain34={value:0},U={s34,d34,rain34},
 skins=new WeakSet(),colorData=new WeakMap(),bound=new WeakSet(),
 audit={roots:[],yard:0,deck:[],office:0,cars:0,breath:0}
function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function calendar(ms=Date.now()){return N[Math.floor((new Date(+ms+32400000).getUTCMonth()+10)%12/3)]}
let K,manual=N.includes(G.ANS_SEASON)?G.ANS_SEASON:null,button,tex,stamp=0,clock=0,next=0,
 minutes=null,shower=false,scat,precip,steam,broom,lastDay=-1 // 소나기는 저절로 안 옴(맑은 하늘에 비가 와서). 날씨 고르기는 courtrain38 과 함께
s34.value=N.indexOf(manual||calendar())
function choose(v){
 if(!['자동','auto',null,undefined,...N].includes(v))throw Error('계절은 봄, 여름, 가을, 겨울 또는 자동')
 manual=N.includes(v)?v:null
 const val=manual||calendar()
 if(button){
  button.innerText=(manual?'':'자동 · ')+val
  button.title='계절 변경 · '+button.innerText;button.setAttribute('aria-label',button.title)
 }
 if(s34.value===N.indexOf(val))return
 s34.value=N.indexOf(val);stamp++
 if(K){apply(K.S);apply(K.D);refreshScatter()}
 if(G.Season40)G.Season40.sync(true)
 else if(K){light(K.day());K.redraw()}
}
Object.defineProperty(G,'ANS_SEASON',{configurable:true,get:()=>N[s34.value],set:choose})
function ui(){
 const b=button=document.createElement('button')
 b.id='ans-season34';b.type='button'
 b.style.cssText='position:fixed;z-index:33;left:12px;bottom:calc(58px + env(safe-area-inset-bottom,0px));width:auto;height:31px;padding:0 12px;font:600 12px Pretendard,sans-serif;color:#fff;background:rgba(23,29,35,.8);border:1px solid #ffffff61;border-radius:16px;box-shadow:0 1px 5px #0002;touch-action:manipulation'
 for(const e of ['pointerdown','pointerup','touchstart','touchend'])b.addEventListener(e,x=>x.stopPropagation(),{passive:true})
 b.onclick=e=>{e.stopPropagation();choose(!manual?N[0]:N[N.indexOf(manual)+1])}
 document.body.appendChild(b);choose(manual)
}
function light(j){
 if(!K||j<0||j>2)return
 lastDay=j
 const {sun,ambient,fillD,keyD,R}=K,i=s34.value,r=PI/180
 let h=[[58,62,56,52][i],[12,15,9,6][i],[38,45,48,53][i]][j],a=[[48,60,38,30][i],[-86,-102,-79,-60][i],[144,122,130,154][i]][j]
 if(minutes!=null&&j<2){
  const sr=(G.Season40?.rise||[381,318,411,465])[i],ss=(G.Season40?.set||[1135,1197,1085,1035])[i],q=clamp((minutes-sr)/(ss-sr))
  h=max(1,(j?[58,75,47,29]:[58,62,56,52])[i]*min(1,sin(PI*q)*(j?1:1.6)));a=(1-2*q)*[94,114,82,60][i]
 }
 d34.value.set(sin(a*r)*cos(h*r),sin(h*r),cos(a*r)*cos(h*r))
 sun.position.copy(d34.value).multiplyScalar(264).add(sun.target.position)
 sun.intensity=[[1.01,1.24,1.085,.89],[1.32,1.38,1.42,1.17],[.185,.185,.198,.26]][j][i]
 sun.color.copy(col([[0xfff2e6,0xfff9ed,0xffe6be,0xe3efff],[0xffaa84,0xffbc89,0xff9d59,0xffb0a0],[0x9abfff,0x9ba9f9,0xb9c1ff,0xb2ceff]][j][i]))
 ambient.color.copy(col([[0xe1edff,0xc7dcff,0xd6e7ff,0xdceaff],[0xe3d7ff,0xc6cffe,0xffddcc,0xc7d6ff],[0xb3c7ff,0x91abef,0xb1bfff,0xc0d6ff]][j][i]))
 ambient.groundColor.copy(col([0x9a99aa,0x978d93,0x606080][j]))
 ambient.intensity=[[.58,.54,.57,.69],[.52,.53,.55,.63],[.24,.24,.235,.31]][j][i]
 // 낮(j=0) 빛은 34판 값을 바탕으로(광수 12/27 "바깥벽이 회색"): 겨울 해가 29도로 낮고 파란 데다 흐린 날엔 1/3 로 줄어, 베이지 돌벽·보도·층 안이 다 회색으로 죽었음.
 // 계절 맛은 색 1/4 만 남기고, 해 높이는 52도 위(해 뜨고 질 무렵에만 낮아짐), 세기는 34판(1.03 · 0.56). 저녁·밤은 그대로.
 if(!j){
  sun.color.lerp(col(0xfff5e8),.75);sun.intensity=[1.03,1.07,1.04,1.03][i]
  ambient.color.lerp(col(0xdce8ff),.75);ambient.intensity=.56
 }
 const grey=G.Season40?.overcast.value||0
 if(grey&&!j){sun.intensity*=1-.16*grey;sun.color.lerp(col(0xe9ecef),grey*.3);ambient.intensity*=1+.16*grey}
 else if(grey){sun.intensity*=1-.67*grey;sun.color.lerp(col(0xbfcce3),grey*.63);ambient.intensity*=1+.24*grey;ambient.color.lerp(col(0xc0cddd),grey*.52)}
 fillD.copy(ambient);keyD.color.copy(sun.color);keyD.intensity=sun.intensity;keyD.position.copy(d34.value).multiplyScalar(264)
 K.roadLight?.();R.shadowMap.needsUpdate=true
}
function vista(m){
 if(!m.fragmentShader.includes('ridge26('))return
 Object.assign(m.uniforms,U)
 m.fragmentShader='uniform float s34,rain34;uniform vec3 d34;\n'+m.fragmentShader
 .replace(/vec3 sun=normalize\(daylight26\([^\n]+;/,'vec3 sun=d34.xzy;')
 .replace(/vec2 solar=normalize\(daylight26\([^\n]+;/,'vec2 solar=normalize(d34.xz);')
 .replace('vec3 sky=mix(light,upper,smoothstep(.02,.79,h));',`
 vec3 high34=s34<.5?vec3(.38,.655,.875):s34<1.5?vec3(.119,.443,.829):s34<2.5?vec3(.083,.37,.75):vec3(.49,.625,.81);
 upper=mix(upper,high34,minute26<.5?.88:0.);
 if(minute26<.5)light=mix(light,s34>2.5?vec3(.945,.959,.98):s34>1.5?vec3(.73,.84,.96):s34<.5?vec3(1.,.891,.841):vec3(.74,.865,.935),.51);
 if(minute26>.5&&minute26<1.5)light=mix(light,s34>2.5?vec3(.99,.72,.77):s34>1.5?vec3(1.,.56,.33):vec3(1.,.748,.64),.57);
 vec3 sky=mix(light,upper,smoothstep(.02,s34>1.5&&s34<2.5?.55:.78,h));
 sky=mix(sky,vec3(.43,.53,.63)*(1.-.42*minute26),rain34*.4);`)
 .replace('vec3 mist=daylight26',`
 float mass34=smoothstep(.21,.93,dem.g*.53+dem.r*.47);
 vec3 coat34=s34<.5?mix(vec3(.49,.647,.34),vec3(.937,.695,.696),mass34):
 s34<1.5?vec3(.119,.347,.274):s34<2.5?mix(vec3(.588,.247,.115),vec3(.949,.674,.176),mass34):
 mix(vec3(.38,.46,.54),vec3(.894,.921,.962),smoothstep(.3,.72,dem.g+lit*.38));
 col=mix(col,coat34*(.85+lit*.5)*daylight26(vec3(1.),vec3(.96,.63,.54),vec3(.16,.22,.32)),.76-.59*depth);
 vec3 mist=daylight26`)
 .replace('col=mix(land,fog,haze);',`
 float grass34=smoothstep(-.017,.051,land.g-land.r)*smoothstep(.0,.057,land.g-land.b);
 vec3 mat34=s34<.5?vec3(1.16,1.07,.92):s34<1.5?vec3(.78,.96,.88):s34<2.5?vec3(1.55,.92,.55):vec3(1.);
 land*=mix(vec3(1.),mat34,grass34);
 if(s34>2.5)land=mix(land,daylight26(vec3(.88,.914,.95),vec3(.82,.71,.756),vec3(.234,.297,.412)),(.24+.51*grass34)*smoothstep(.02,.37,land.g*2.));
 col=mix(land,fog,haze);`)
 s38?.vista(m)
 if(G.Season40){
  m.uniforms.cover40=G.Season40.overcast
  m.fragmentShader='uniform float cover40;\n'+m.fragmentShader.replace('return mix(sky,cloud,alpha*',`
  vec3 storm40=daylight26(vec3(.55,.60,.65),vec3(.45,.43,.46),vec3(.085,.112,.158));
  storm40+=daylight26(vec3(.145),vec3(.114),vec3(.042))*(atm.g-.31-h*.57);
  sky=mix(sky,storm40,cover40);
  cloud=mix(cloud,storm40+.036,cover40);
  return mix(sky,cloud,alpha*`)
 }
}
// Each quarter of the 1024 atlas holds four deterministic sprays. The same
// cutouts are sampled by the colour and shadow passes.
function atlas(){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=1024
 const g=cvs.getContext('2d'),R=rng(314159)
 function line(x,y,u,v,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function pet(x,y,r,t,l,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,t,l,0,tau);g.fill()}
 for(let i=0;i<16;i++){
  const q=i>>2;g.save();g.translate(i%4*256,q*256);g.beginPath();g.rect(3,3,250,248);g.clip()
  const buds=[]
  function branch(x,y,dx,dy,d,w){
   let X=x+dx,Y=y+dy
   line(x,y,X,Y,w,q>=2?'#684f43':'#855841')
   if(q>=2&&abs(dx)>.3*abs(dy))line(x,y-w*.44,X,Y-w*.43,w*.78+.35,'#eff4fb')
   if(d>0){
    const rot=R()*.38-.19
    for(let k of [-1,1]){
     let a=rot+k*(.24+.44*R()),z=.56+R()*.24
     branch(X,Y,(dx*cos(a)-dy*sin(a))*z,(dy*cos(a)+dx*sin(a))*z,d-1,w*.66)
    }
   }
   if(d<=2)buds.push([X,Y,dx,dy])
  }
  branch(128,254,(R()-.5)*29,-74,5,q===2?5:4)
  for(let j of [-1,1])branch(128,224,j*(28+15*R()),-40,4,3)
  for(const [X,Y,dx,dy] of buds){
   if(q===2)continue
   if(q===3){
    for(let j=0;j<20;j++){
     let a=Math.atan2(dy,dx)+(R()-.5)*2.8,z=10+R()*24
     line(X,Y,X+cos(a)*z,Y+sin(a)*z,.9+R(),['#173d2e','#354e39','#315c48','#476d51'][j%4])
    }
    if(R()<.58)pet(X,Y-5,13*R()+3,3+5*R(),R()*.45-.2,'#edf4ff')
    continue
   }
   for(let k=0;k<4;k++){
    let x=X+R()*33-16,y=Y+R()*32-16,a=R()*tau,r=2.3+R()*(q?3.3:4.5)
    if(k===0&&R()<.53){pet(x,y,8,3,a,q?'#8aab31':'#91a444');continue}
    const color=(q?['#ffdc17','#ffc406','#ffd52f','#ffe753']:['#fbaabb','#ffe4e8','#fff5f2','#ffc3d2','#ffd7dd'])[Math.floor(R()*(q?4:5))]
    for(let j=0;j<(q?4:5);j++){
     let b=a+j*tau/(q?4:5);pet(x+cos(b)*r*.85,y+sin(b)*r*.85,r,r*(q?.47:.73),b,color)
    }
    pet(x,y,r*.36,r*.36,a,q?'#d89307':'#d67283')
   }
  }
  g.restore()
 }
 const t=new T.CanvasTexture(cvs);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=2;t.name='S34 / 꽃과 눈가지';return t
}
// Compose with the r147 material hooks. Never share or edit the facade glass.
function patch(m,id,fn){
 if(!m||skins.has(m))return
 skins.add(m)
 const key=m.customProgramCacheKey(),old=m.onBeforeCompile
 m.customProgramCacheKey=()=>key+'|S34-'+id
 m.onBeforeCompile=function(sh,R){
  old.call(this,sh,R);if(sh.fragmentShader.includes("uniform float s34,rain34;"))return
  Object.assign(sh.uniforms,U,{atlas34:{value:tex}})
  sh.fragmentShader='uniform float s34,rain34;uniform sampler2D atlas34;\n'+sh.fragmentShader
  fn(sh);s38?.shade(sh,id)
 }
 m.needsUpdate=true
}
function plant(o){
 const g=o.geometry
 if(!bound.has(o)){
  const v=[],a=[],uv=g.attributes.uv,kind=o.name.split(' ')[1]
  // The wood atlas has an inset UV. The leaf quads have exact grid corners.
  for(let i=0;i<uv.count;i++)v.push(abs(uv.getY(i)*4-Math.round(uv.getY(i)*4))>.01?0:1)
  for(let j=0;j<o.count;j++){
   const [x,y,z]=o.instanceMatrix.array.subarray(j*16+12,j*16+15)
   const f=abs(Math.round(x*3.11+z*2.87))%11
   const isTree=!['shrub','flowers'].includes(kind)
   const k=isTree?(z>32&&z<37?(x<269?1:x<275?2:x<282?1:x<287?3:x<293?1:3):kind==='upright'&&f<7?4:f<5?1:f<8?2:3):kind==='flowers'?6:5
   a.push(k);audit.roots.push([x,y,z,k])
  }
  g.setAttribute('spray34',new T.Float32BufferAttribute(v,1))
  g.setAttribute('kind34',new T.InstancedBufferAttribute(new Float32Array(a),1))
  bound.add(o)
 }
 for(const m of [o.material,o.customDepthMaterial])patch(m,'leaf',sh=>{
  const header='varying vec3 leaf34;\n'
  sh.vertexShader='attribute float kind34,spray34;\n'+header+sh.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  leaf34=vec3(spray34,kind34,normal.y);`)
  sh.fragmentShader=header+sh.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
  #include <map_fragment>
  #include <color_fragment>
  float k34=leaf34.y;
  if(leaf34.x>.5){
   bool head34=vUv.x>.5&&vUv.x<.75&&vUv.y>.75;
   bool pine34=k34>3.5&&k34<4.5;
   float q34=-1.;
   if(s34>2.5){if(head34)discard;q34=pine34?3.:2.;}
   if(s34<.5&&(k34<1.5||k34>4.5)&&!head34)q34=k34>4.5?1.:0.;
   if(head34&&s34>1.5)discard;
   if(q34>=0.){
    vec4 new34=texture2D(atlas34,vec2(vUv.x,(q34+fract(vUv.y*4.))*.25));
    diffuseColor.a=new34.a;
    diffuseColor.rgb=new34.rgb*(.76+.30*max(0.,leaf34.z));
   }else if(!head34){
    float l=clamp(diffuseColor.g*3.95,.24,1.35);
    if(s34<.5)diffuseColor.rgb=vec3(.284,.54,.061)*l;
    else if(s34<1.5)diffuseColor.rgb*=vec3(.59,.88,.74);
    else if(!pine34)diffuseColor.rgb=(k34>2.5&&k34<3.5?vec3(.97,.60,.019):k34>1.5&&k34<2.5?vec3(.72,.046,.012):vec3(.88,.233,.012))*l;
   }
  }else if(s34>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.854,.934),smoothstep(.14,.73,leaf34.z));
  `)
 })
}
function court(o){
 const m=o.material
 if(skins.has(m))return
 audit.yard++
 patch(m,'court',sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('float maskY=texture2D(map,vUv).a;',`
   float maskY=texture2D(map,vUv).a;
   float tree34=mod(floor((pY.y-17.9)/3.)+step(40.,pY.x),3.);
   bool bud34=s34<.5&&(tree34<.5||hY<2.6);
   vec4 shot34=vec4(0.);
   if(s34>2.5||bud34){
    vec2 u34=vec2(mod(floor(pY.x*.23)+tree34,4.),s34>2.5?2.:hY<2.6?1.:0.);
    shot34=texture2D(atlas34,(u34+.003+vUv*.994)*.25);maskY=shot34.a;
   }`)
  .replace('float uplightY=',`
   float L34=clamp(diffuseColor.g*3.25,.21,1.35);
   if(s34>2.5||bud34)diffuseColor.rgb=shot34.rgb*(.62+.38*L34);
   else if(s34<.5)diffuseColor.rgb=vec3(.31,.55,.055)*L34;
   else if(s34<1.5)diffuseColor.rgb*=vec3(.56,.94,.68);
   else diffuseColor.rgb=(tree34<.5?vec3(.87,.049,.008):tree34<1.5?vec3(1.,.562,.013):vec3(.96,.24,.012))*L34;
   float uplightY=`)
  .replace('float facingY=',`if(s34>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.94,.97),smoothstep(.42,.82,abs(normalize(cross(dFdx(planYard),dFdy(planYard))).z)));
   float facingY=`)
  .replace('float closeY=',`diffuseColor.rgb=s34<.5?vec3(.31,.48,.084):s34<1.5?vec3(.081,.246,.029):s34<2.5?vec3(.47,.29,.054):vec3(.77,.84,.9);
   float closeY=`)
  .replace('float kY=yardNight',`if(s34>2.5&&hY<2.25&&ch==6.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.91,.99),1.-smoothstep(.18,.43,abs(abs(pY.x-40.)-16.75)));
   float kY=yardNight`)
 })
}
function pasture(o){
 let id=o.name==='grass'?0:o.name==='rim'?1:o.name.startsWith('Ground •')?2:o.name==='vc'?3:4
 patch(o.material,'shell'+id,sh=>{
  let v='varying vec4 terrace34;\n'
  sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   terrace34=vec4((modelMatrix*vec4(position,1.)).xyz,(mat3(modelMatrix)*normal).y);`)
  sh.fragmentShader=v+sh.fragmentShader.replace('#include <color_fragment>','\n#include <color_fragment>\n'+`
  vec3 p34=terrace34.xyz;
  float w34=.5+.18*sin(6.7*p34.x-1.2*p34.z)+.22*sin(8.3*p34.z+sin(3.3*p34.x));
  `+ (id===1||id===3?`
  if(s34>2.5&&p34.y>29.5&&terrace34.w>.38){
   float H=smoothstep(.38,.85,terrace34.w);
   // The helipad and the walkway between the two service cores are cleared.
   float free34=1.-smoothstep(4.,4.35,length(p34.xz-vec2(300.,-50.8)));
   if(p34.y>79.5&&abs(p34.z+50.8)<1.4)free34=1.;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.85,.94),H*(.74+.24*w34)*(1.-free34));
  }`:id===4?`
  if(s34>2.5&&terrace34.w>.85){
   float edge34=min(abs(p34.z-42.21),abs(p34.z-69.1));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.894,.96),1.-smoothstep(.06,.21+.21*w34,edge34));
  }`:`
  if(`+(id===0?'true':'diffuseColor.g>diffuseColor.r*1.12&&diffuseColor.g>diffuseColor.b*1.24')+`){
   diffuseColor.rgb*=s34<.5?vec3(1.28,1.14,.76):s34<1.5?vec3(.56,.79,.54):s34<2.5?vec3(1.75,.81,.4):vec3(1.);
   if(s34>2.5)diffuseColor.rgb=mix(vec3(.688,.755,.825),vec3(.834,.87,.916),w34);
  }`))
 })
}
function autoSnow(m){
 if(!m?.fragmentShader||skins.has(m))return
 let a='gl_FragColor=vec4(clamp(outC',b='gl_FragColor=vec4(1.-exp(-1.22*max(o'
 if(m.fragmentShader.includes(a)){
  patch(m,'car',sh=>{sh.fragmentShader=sh.fragmentShader.replace(a,`
    if(s34>2.5&&y>1.31&&N.y>.66)outC=mix(outC,vec3(.82,.88,.95)*(1.-night*.66),smoothstep(1.31,1.415,y)*(.89+.06*sin(x*38.+z*17.)));
    `+a)})
 }else if(m.fragmentShader.includes(b)){
  patch(m,'road',sh=>{sh.fragmentShader=sh.fragmentShader.replace(b,`
    if(s34>2.5&&outside>.5&&oP.y>1.10&&N.y>.63&&wP.y>1.1&&cls<1.5){
     float k=smoothstep(1.1,1.32,oP.y)*smoothstep(.63,.86,N.y);
     o=mix(o,vec3(.80,.9,.99)*light,k*(.90+.08*cos(34.*oP.x+oP.z*6.)));
    }
    `+b)})
 }else return
 audit.cars++
}
// Select only the foliage vertices in the labelled furnishings. Colours are
// always derived from the original stream, even after an arbitrary switch cycle.
function pot(o,office=false){
 const g=o.geometry,a=g.attributes[office?'coat':'color'],p=g.attributes.position
 if(!a||!p||a.isInstancedBufferAttribute||g.userData?.dye40)return
 const swatches=[0x7e9270,0x638254,0x497343,0x94a960,0x7d995c,0x537345]
 const cafe=o.name.startsWith("테라스 카페"), F=g.attributes.finish12
 let rec=colorData.get(a)
 if(!rec){
  let L=[]
  for(let j=0;j<a.count;j++){
   let r=a.getX(j),b=a.getZ(j),v=a.getY(j),y=p.getY(j)
   if(cafe&&(!F||F.getZ(j)!==0||F.getW(j)!==0||v<r*1.21||b>=.7*v))continue
   if(office){
    const id=(Math.round(r*255)<<16)|(Math.round(v*255)<<8)|Math.round(b*255)
    if(y>64.3&&y<67&&a.getW(j)===0&&swatches.includes(id))L.push(j)
    continue
   }
   if(v>r*1.045&&v>b*1.105&&v>.04)L.push(j)
  }
  colorData.set(a,rec={L:Uint32Array.from(L),rev:-1});if(office)audit.office+=L.length
  else if(L.length&&audit.deck.length<96)audit.deck.push([o.name,L.length])
 }
 if(rec.rev===stamp)return
 const pine=o.name.includes('반송'),side=o.name.startsWith('양측'),L=rec.L
 for(let k=0;k<L.length;k++){
  let i=L[k],u=p.getX(i),v=p.getZ(i),y=p.getY(i),j=s34.value
  let f=clamp(.84+.16*cos(u*4.3-v*7.8)+.14*sin(11*y),.59,1.07)
  let c=(office?[[.63,.764,.34],[.204,.443,.202],[.89,.44,.132],[.624,.53,.438]]:
   pine?[[.23,.399,.083],[.055,.177,.058],[.139,.263,.059],y>1.40?[.374,.47,.425]:[.052,.134,.093]]:
   [[.34,.53,.066],[.064,.247,.062],side?[.911,.441,.024]:[.686,.128,.021],[.618,.661,.713]])[j]
  if(!office&&j===3&&g.attributes.normal?.getY(i)>.20)c=[.8,.88,.97]
  if(s38)c=s38.tint(c,j,pine,office,g.attributes.normal?.getY(i)>.20,u,v)
  a.setXYZ(i,c[0]*f,c[1]*f,c[2]*f)
 }
 rec.rev=stamp;if(L.length)a.needsUpdate=true
}
function apply(root){
 root.traverse(o=>{
  if(!o.isMesh)return
  // Swap before WebGL builds the list of geometries, including in a paused frame.
  o.userData.refresh40?.()
  o.geometry.userData.refresh40?.()
  if(o.isInstancedMesh&&o.name.startsWith('Planting '))plant(o)
  if(o.geometry.attributes.finishYard)court(o)
  if(/^(grass$|rim$|Ground •|vc$|yard\.paving$)/.test(o.name))pasture(o)
  if(/^(양측 화단|올리브 ·|허브 화단|곡선 입구와 반송|테라스 카페 4–7F)/.test(o.name))pot(o)
  if(/^15F · /.test(o.name)&&o.geometry.attributes.coat)pot(o,true)
  autoSnow(o.material)
 })
}
// All natural debris and flower beds form one static mesh, rebuilt only on
// explicit season changes. Root positions, road paint and door clearances stay put.
function scatter(){
 const R=rng(17034),P=[],A=[],j=s34.value,tri=(a,b,c,h,k=1)=>{
  P.push(...a,...b,...c);const z=col(h).multiplyScalar(k)
  for(let n=0;n<3;n++)A.push(z.r,z.g,z.b)
 }
 function blade(x,y,z,w,l,a,h,r=.006){
  let u=sin(a)*w,v=cos(a)*w,d=cos(a)*l,e=-sin(a)*l
  const a0=[x-u,y,z-v],b=[x+u,y+r*.27,z+v]
  tri(a0,b,[x+d,y+r,z+e],h,1.08);tri(a0,[x-d*.83,y+r*.45,z-e*.83],b,h,.89)
 }
 function fall(x,y,z,i){
  const c=j===0?[0xffd0da,0xffb7c9,0xffeff6]:[0xbc491c,0xf4a713,0xe2b11a,0xc33412]
  blade(x,y+.005+R()*.003,z,.018+R()*.029,.042+R()*.045,R()*tau,c[i%c.length])
 }
 function drift(x,y,z,l,w,h){
  let prev
  for(let i=0;i<=24;i++){
   const f=i/24,t=sin(PI*f),Z=z+sin(10*f)*w*.13,X=x+l*f,H=h*t*(.74+.42*R())
   let q=[[X,y,Z-w*(.7+.3*R())*t],[X,y+H,Z-w*.35*t],[X,y+H*.85,Z+w*.25*t],[X,y,Z+w*t]]
   if(prev)for(let k=0;k<3;k++){
    tri(prev[k],prev[k+1],q[k],0xe7eff8);tri(q[k],prev[k+1],q[k+1],0xecf2fc)
   }
   prev=q
  }
 }
 if(j===0||j===2){
  for(const [x,y,z,k]of audit.roots){
   if(k>3)continue
   for(let i=0;i<110;i++){
    const a=R()*tau,r=.39+R()*2.48,X=x+sin(a)*r,Z=z+cos(a)*r
    if(z===35.25&&X>287.87&&X<288.17)continue
    // The top of the front planted border is 0.4. Paving is 0.3.
    if(z!==35.25&&r>1.01)continue
    fall(X,z===35.25&&X>288?.3:y,Z,i)
   }
  }
  for(let x of [283.25,316.75])for(let z of [-1.4,-4.4,-7.4,-10.4,-13.4])
   for(let i=0;i<53;i++){
    let a=R()*tau,r=.72+R()*1.27
    fall(x+sin(a)*r,17.321,z+cos(a)*r,i)
   }
  for(let x of [293.2,306.8])for(let i=0;i<68;i++)fall(x+R()*2.8-1.4,34.708,-42.51+1.7*R(),i)
 }
 if(j===3){
  // Banks remain in planting strips, away from crossings and exits.
  for(const [x,z,l]of [[266,39.63,21.94],[266,30.94,21.9],[266,68.7,25],[312.4,68.8,23.1],[347.1,63.8,28.3],[347,-62.54,29.6]])
   drift(x,.403,z,l,.31,.225)
  for(let x of [236.2,379.76])for(let z=-60;z<(s38&&x>370?38:60);z+=12)
   drift(x-.37,.402,z,.8,.66,.21)
  for(let x of [296.8,303.2])drift(x-1.99,35.315,-40.32,3.98,.153,.19)
  for(let x of [293.35,306.65])drift(x-.72,34.713,-42.50,1.45,.165,.159)
  for(let x of [280,316.4])for(let z of [-13,-8,-3])drift(x,17.325,z,3.22,.18,.129)
 }
 // Change small inflorescences on the *existing* 8F planters and the 4F beds.
 // 8층 벤치 화단(x 296.8·303.2)은 commons.js benches 의 z -40.21 과 같은 자리: 12/27 벤치를 0.65 m 옮길 때 꽃·눈만 남아 벤치 앞 허공에 떠 있었음(12/30)
 function sprout(x,y,z,t){
  let k=j===0?0xfed12e:j===1?0x91b3de:0xe17714
  if(j===0&&t)k=R()<.52?0xffbbb8:0xffefec
  const h=.04+R()*.106,H=y+h
  tri([x-.008,y-.09,z],[x+.008,y-.09,z],[x,H,z],0x665f32)
  for(let n=0;n<5;n++){
   const a=n*1.257,w=.019+R()*.018
   tri([x,H,z],[x+w*2*cos(a-.42),H+.014,z+w*2*sin(a-.42)],[x+w*2*cos(a+.42),H+.024,z+w*2*sin(a+.42)],k,.81+.45*R())
  }
 }
 if(j<3){
  for(let x of [296.8,303.2])for(let i=0;i<100;i++)sprout(x-1.85+3.7*R(),35.563,-40.21+R()*.23-.23,i%2)
  for(let x of [292.75,307.25])for(let i=0;i<148;i++)sprout(x+R()*.29-.145,35.60,-58.32+R()*9.2,i%3)
  for(let side of [-1,1])for(let i=0;i<63;i++){
   let a=i/63*1.57; sprout(300+side*(7.5-cos(a)*1.24),35.49,-44+sin(a)*1.24,i%3)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(A,3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 m.receiveShadow=true;m.name='S34 · 가로 화단과 꽃잎';return m
}
// One world-space point buffer. The shader moves the seeds, not a camera
// billboard. Static stone, vehicles, people and precipitation share depth.
function weather(){
 const P=[],A=[],R=rng(77210)
 function seed(x,y,z,h,n){P.push(x,y,z);A.push(h,R(),R(),n)}
 function cloud(x,X,y,z,Z,n,h){
  for(let i=0;i<n;i++)seed(x+(X-x)*R(),y,z+(Z-z)*R(),h*(.62+.67*R()),0)
 }
 cloud(220,390,.33,30,102,8800,12);cloud(220,390,.34,-114,-60,5400,14)
 cloud(220,264,.33,-60,30,2300,11);cloud(336,390,.33,-60,30,2600,11)
 cloud(280.5,319.5,17.39,-22,9,3700,12)
 cloud(282.6,317.4,34.79,-43.95,-34.1,1200,7)
 cloud(292.6,307.4,34.79,-59.45,-44,700,8)
 cloud(264,336,81.1,-60,-42,1370,13)
 cloud(264,279,77,-42,29,430,14);cloud(321,336,77,-42,29,430,14)
 function shower(x,y,z,w,h,n){
  for(let i=0;i<n;i++)seed(x+R()*w-w*.5,y,z+R()*w-w*.5,h*(.62+.38*R()),1)
 }
 for(let [x,y,z,k] of audit.roots)if(k<=3)shower(x,y+.04,z,5,5.35,42)
 for(let x of [283.25,316.75])for(let z of [-1.4,-4.4,-7.4,-10.4,-13.4])shower(x,17.36,z,4.85,5.53,43)
 for(let x of [293.3,306.7])shower(x,34.75,-42.6,4.2,1.63,43)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('flight',new T.Float32BufferAttribute(A,4))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,wind35:{value:new T.Vector2()},t:{value:0},ppm:{value:25},dim:{value:1}},
 vertexShader:`attribute vec4 flight;uniform vec2 wind35;uniform float s34,rain34,t,ppm,dim;varying vec3 tint;varying vec3 spin;
 void main(){
  bool foliage=s34==0.||s34==2.,rain=s34==1.;
  if((flight.w>.5)!=foliage||(rain&&rain34<.005)){gl_PointSize=1.;gl_Position=vec4(0.,0.,2.,1.);return;}
  vec3 p=position;float k=flight.z,ph=fract(flight.y+t*(rain?11.:foliage?.78:1.31)*(.72+k*.5)/flight.x);
  float a=k*99.+t*(.98+k*1.2);p.y+=flight.x*(1.-ph);
  p.x+=rain?ph*1.2:(.16+.52*k)*sin(a)+ph*.77;p.z+=rain?ph*.41:.52*cos(a*.69);
  p.xz+=wind35*(rain?.31:.85)*ph*(.66+.34*sin(t*.93+k*4.));
  if(position.y<3.&&p.x>264.&&p.x<336.&&p.z>-60.&&p.z<30.||p.x>292.&&p.x<308.&&p.z>29.&&p.z<34.8&&p.y<5.1){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(ppm*(rain?.315:foliage?.098:.058)*(.67+.76*k),rain?3.:1.3,42.);
  tint=s34==0.?mix(vec3(1.,.44,.59),vec3(1.),k):s34==2.?mix(vec3(.77,.042,.009),vec3(1.,.61,.017),k):vec3(.87,.943,1.);
  tint*=dim;spin=vec3(cos(a),sin(a),smoothstep(0.,.11,ph)*(1.-smoothstep(.91,1.,ph)));
 }`,fragmentShader:`uniform float s34,rain34;varying vec3 tint;varying vec3 spin;
 void main(){
  vec2 p=gl_PointCoord-.5;float opacity=spin.z;
  if(s34==1.)opacity*=rain34*.58*(1.-smoothstep(.015,.09,abs(p.x-p.y*.14)))*(1.-smoothstep(.21,.5,abs(p.y)));
  else if(s34==3.)opacity*=.87*(1.-smoothstep(.17,.5,length(p)));
  else{vec2 w=mat2(spin.x,-spin.y,spin.y,spin.x)*p;opacity*=1.-smoothstep(.32,.49,length(w*vec2(1.,1.58)));}
  if(opacity<.028)discard;
  gl_FragColor=vec4(tint,opacity);
  #include <encodings_fragment>
 }`})
 const o=new T.Points(g,mat);o.name='S34 · 꽃비 / 소나기 / 단풍 / 눈';o.frustumCulled=false;o.renderOrder=60
 return o
}
function breath(){
 const g=new T.BufferGeometry(),b=new T.BufferAttribute(new Float32Array(64*6*3),3)
 g.setAttribute('position',b);g.setAttribute('f',new T.BufferAttribute(new Float32Array(64*6),1))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{ppm:{value:1}},
 vertexShader:`attribute float f;uniform float ppm;varying float vanish;
 void main(){vanish=sin(f*3.141593);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=clamp(ppm*(.06+f*.24),1.,64.);}`,
 fragmentShader:`varying float vanish;void main(){gl_FragColor=vec4(.95,.98,1.,.2*vanish*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`})
 const m=new T.Points(g,mat);m.name='S34 · 입김';m.frustumCulled=false;m.renderOrder=62
 m.update=(time,ppm)=>{
  m.visible=s34.value===3
  if(!m.visible)return
  const list=G.Street26?.people?.living||K.traffic.walkers||[]
  let n=0,rank=-1
  for(const p of list){
   if(n>=64*6-5)break
   const i=p.id??(++rank),a=p.angle??p.yaw??(p.dir>0?0:PI),y=(p.y||0)+1.54*(p.actor?.stature||1)
   if(!Number.isFinite(p.x+p.z+y))continue
   for(let j=0;j<6;j++){
    const f=((time+i*7.13+j*.083)%3.37)/1.04
    if(f>=1)continue
    b.setXYZ(n,p.x+sin(a)*(.132+f*.286)+.048*sin(6*f+j),y+f*f*.145,p.z+cos(a)*(.143+f*.312))
    g.attributes.f.setX(n++,f)
   }
  }
  g.setDrawRange(0,n);audit.breath=n;b.needsUpdate=g.attributes.f.needsUpdate=true;mat.uniforms.ppm.value=ppm;m.visible=n>0
 }
 return m
}
// A grounds attendant at the edge of the planted strip. Both glove centres
// are on the shaft. Elbows follow, boots stay planted. Leaves move to the pan.
function cleaner(){
 const P=[],C=[],I=[],L=[],H=[],R=rng(351),Y=0x254866,D=0x1d2e46,J=0xf5b938,W=0xf5ebd5,S=0xd9a278
 function add(g,c,x,y,z,tag=0){
  const a=g.attributes.position,off=P.length/3,col0=col(c)
  for(let i=0;i<a.count;i++){P.push(a.getX(i)+x,a.getY(i)+y,a.getZ(i)+z);C.push(col0.r,col0.g,col0.b)}
  if(g.index){for(let i of g.index.array)I.push(off+i)}else for(let i=0;i<a.count;i++)I.push(off+i)
  g.dispose()
  return [off,a.count]
 }
 const egg=(x,y,z,a,b,c,h)=>add(new T.SphereGeometry(1,10,7).scale(a,b,c),h,x,y,z)
 function bar(A,B,r,t,c,live=false,n=8){
  const u=new V(...A),v=new V(...B),dir=v.clone().sub(u),mid=v.clone().add(u).multiplyScalar(.5)
  const g=new T.CylinderGeometry(t,r,dir.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()))
  const range=add(g,c,...mid.toArray())
  if(live)L.push([range,u,v])
 }
 for(let s of [-1,1]){
  let x=.126*s,z=s*.084
  egg(x,.065,z+.041,.078,.069,.153,0x252737);egg(x,.023,z+.04,.081,.026,.16,0x1b2331)
  bar([x,.094,z],[x,.49,z+.035],.075,.087,D);bar([x,.486,z+.035],[.088*s,.89,-.033],.086,.104,D)
  bar([x,.173,z],[x,.203,z],.079,.079,0xced8c0)
 }
 bar([0,.814,-.031],[0,1.31,.115],.187,.222,Y,false,12)
 bar([0,.905,-.006],[0,1.274,.11],.201,.237,J,false,12)
 for(let [h,z,w]of [[.971,.013,.221],[1.19,.082,.239]])bar([0,h,z],[0,h+.039,z+.012],w,w,0xffecac,false,12)
 bar([0,1.243,.084],[0,1.439,.132],.127,.063,D)
 egg(0,1.49,.155,.121,.151,.131,S);egg(0,1.543,.127,.131,.127,.135,D)
 egg(0,1.57,.15,.137,.086,.148,Y);egg(0,1.548,.263,.145,.017,.11,Y)
 for(let s of [-1,1])egg(.045*s,1.48,.277,.011,.008,.01,0x392a25)
 egg(0,1.435,.263,.102,.06,.032,W)
 const a=[.021,.024,.777],b=[-.145,1.357,.255],c=t=>a.map((v,i)=>v+(b[i]-v)*t)
 for(let s of [-1,1]){
  const anchor=[.197*s,1.287,.106],elbow=[.273*s,.99,.247],hand=c(s===1?.597:.811)
  egg(...anchor,.082,.079,.085,Y)
  bar(anchor,elbow,.081,.064,Y,true);bar(elbow,hand,.071,.048,Y,true)
  const q=egg(...hand,.06,.06,.065,W);H.push(q)
 }
 const from=P.length/3
 bar(a,b,.016,.015,0xd9c19a)
 bar(c(.71),c(.93),.02,.02,Y)
 for(let i=-4;i<=4;i++)bar([.024,.163,.726],[.021+i*.05,.007,.794],.018,.037,0xa46b36)
 bar([-.029,.155,.716],[.067,.155,.73],.03,.03,D)
 const to=P.length/3
 add(new T.BoxGeometry(.28,.025,.38),Y,-.524,.017,.816)
 for(let s of [-1,1])add(new T.BoxGeometry(.28,.081,.02),Y,-.524,.049,.816+s*.18)
 bar([-.646,.01,.817],[-.698,.68,.81],.014,.014,D)
 const leaves=[]
 for(let i=0;i<58;i++){
  let x=R()*.32-.51,z=.694+R()*.246
  const a=add(new T.OctahedronGeometry(.029+R()*.035,0).scale(1,.19,.72).rotateY(tau*R()).rotateX(R()*.31),[0xbd510a,0xe7a51d,0xaa2a08][i%3],x,.029+.085*R(),z)
  if(i<16)leaves.push(a)
 }
 const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(P,3)
 g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 g.boundingSphere=new T.Sphere(new V(0,.84,.4),1.27)
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.name='S34 · 가을 미화';m.position.set(289.15,.305,37.28);m.rotation.y=-1.23
 m.update=t=>{
  m.visible=(!s38||G.ANS_PEOPLE35)&&s34.value===2&&lastDay!==2
  if(!m.visible)return
  const phase=t*2.73,k=cos(phase),lift=.061*max(0,-sin(phase))
  const move=(i,w)=>{let a=i*3;p.setXYZ(i,P[a]+.362*k*w,P[a+1]+lift*w,P[a+2]-.038*k*k*w)}
  for(let i=from;i<to;i++)move(i,1-P[3*i+1]*.69)
  for(const [i,n] of H)for(let q=i;q<i+n;q++)move(q,1-P[q*3+1]*.69)
  for(const [[i,n]] of L)for(let q=i;q<i+n;q++)move(q,(1-P[q*3+1]*.69)*clamp((P[3*q+2]-.115)/.27))
  for(const [i,n] of leaves)for(let q=i;q<i+n;q++)move(q,.05*(1+k)+.16*max(0,sin(phase)))
  p.needsUpdate=true
 }
 return m
}
let revision=-1,sourceC,oldFloor=-1,floorT=0
function refreshScatter(){
 if(scat){scat.removeFromParent();scat.geometry.dispose();scat.material.dispose()}
 scat=scatter();s38?.strata(scat);K.S.add(scat)
}
function start(k){
 if(K)return
 K=k;tex=atlas();if(!s38)ui()
 G.Weather35?.ui(k)
 apply(k.S);apply(k.D);autoSnow(k.carFinish)
 refreshScatter();precip=weather();broom=cleaner();steam=breath()
 s38?.air(precip.material)
 k.D.add(broom,precip,steam);broom.update(0);steam.visible=false
 if(k.day()>=0)light(k.day())
 G.Season40?.sync()
}
function checkDate(){
 G.Season40?.sync()
 if(!manual&&Date.now()>next){next=Date.now()+30000;choose(null)}
}
function weatherAt(ppm){
 const j=s34.value,t=clock%100
 rain34.value=j!==1?0:shower==null?clamp(min((t-26)/3,(50-t)/4)):Number(shower)
 const u=precip.material.uniforms
 u.ppm.value=ppm;u.t.value=clock;u.dim.value=[1,.82,.57][max(0,lastDay)]
 precip.visible=j!==1||rain34.value>.002
 G.Weather35?.sky(precip,j,rain34,shower)
}
function frame(dt,cam,target,span){
 if(!K)return
 checkDate()
 if(oldFloor!==-1){
  oldFloor=-1;sourceC=null;K.D.add(precip);scat.visible=true;s38?.cut(scat,0);K.redraw()
 }
 if(lastDay!==K.day())light(K.day())
 if(revision!==stamp){
  // C.refresh selects the detailed 8F geometry on its first pass.
  const deck=G.CINEMA?.deck
  if(deck?.sky195?.lods)for(const [o,b,g]of deck.sky195.lods){
   if(/^(양측 화단|올리브 ·|허브 화단|곡선 입구와 반송)/.test(o.name))for(const a of [b,g])pot({name:o.name,geometry:a})
  }
  apply(K.S);apply(K.D);revision=stamp
 }
 clock+=max(0,dt||0)
 const was=rain34.value,ppm=K.R.domElement.height/span
 weatherAt(ppm)
 if(Math.floor(was*3)!==Math.floor(rain34.value*3))K.redraw()
 broom.update(clock);steam.update(clock,ppm)
}
// 비·꽃잎이 보이는 동안 층(4~8층) 그림이 매 장 바깥부터 통째로 다시 그려졌음(12/30: 한 장 11번 그리기, 차 고르기·그림 올리기까지).
// 비만 제 장면에 두고, 저장해 둔 바깥 그림 위에 매 장 얹음(commons.js environmentCache12). 끄기 &lag48=0
const air48=new T.Scene(),lag48=()=>G.ANS_LAG48!==false
air48.name='S34 · 날리는 것';air48.matrixAutoUpdate=false
function floor(C,cam,span,t,p,day){
 if(!K)return false
 checkDate()
 // Three r147 allocates a unique numeric id for each Object3D.
 const sceneKey39=G.ANS_MEMORY39?C.scene.id:C.scene
 const change=sourceC!==sceneKey39||oldFloor!==stamp
 if(change){
  floorT=t;sourceC=sceneKey39;oldFloor=stamp;apply(K.S);apply(K.D);apply(C.scene)
  const home=lag48()?air48:K.S;if(precip.parent!==home)home.add(precip)
  s38?.deck(C,pot)
  if(day!==lastDay)light(day)
 }
 if(s38&&day!==lastDay)light(day)
 const f=C.floor12,x=p[0],z=p[2]
 // Do not animate a cached indoor frame or draw through the section cut.
 const sky=(f>=4&&f<=8&&x>279&&x<321&&z>-44&&z<13&&(f===4?z>-21:f===8?z<-34:z>-19))
 if(sky){
  clock+=clamp((t-floorT)||0,0,.2)
  weatherAt(K.R.domElement.height/span)
 }else precip.visible=false
 floorT=t;if(s38)s38.cut(scat,C.photoExterior?0:f);else scat.visible=f>=4
 return change||!lag48()&&sky&&precip.visible
}
function atMinute(t){
 const n=t==null?null:clamp(Math.floor(t/5)*5,0,1440)
 if(n!==minutes){minutes=n;if(K){light(K.day());K.redraw()}}
}
function refresh40(){
 if(!K)return
 sourceC=null;oldFloor=-2
 if(precip)weatherAt(K.R.domElement.height/20)
 light(K.day());K.redraw()
}
G.ANSSeason34={get air48(){return lag48()&&K&&precip?.visible&&precip.parent===air48?air48:null},drop40(c){if(sourceC===c?.scene||sourceC===c?.scene?.id){sourceC=null;oldFloor=-2}},refresh40,start,light,vista,calendar,frame,floor,atMinute,audit,
 get automatic(){return !manual},rain(v){if(G.Weather35){G.Weather35.set(v==null?'자동':v?'비':'맑음');return}shower=v==null?null:!!v;if(K){weatherAt(K.R.domElement.height/20);K.redraw()}},
 pauseAt(t){clock=+t;K?.redraw()}}
})(window)
