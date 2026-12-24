// Rooftop cafés. Coordinates below are in metres, north = positive plan y.
// The shared shell and two alternative index ranges form one opaque draw per
// visible layer. Close views use turned furniture, distant views silhouettes.
function cafe12(C,opts={}){
 // Sightline 19.7.1 · rasterise the face once before any bevel or halo.
 // Original alpha bounds (including accents and the descenders) determine the ink height.
 const glyph1971=(()=>{
  const can=document.createElement('canvas');can.width=1280;can.height=192
  const raw=can.getContext('2d',{willReadFrequently:true}),measures=new Map()
  return function(g,k,label,x,y,w,h,W,H,height,bg,fg,halo=false,rotate=false){
   const face=/^[A-Z]/.test(label)?'bold 125px Georgia,serif':'600 125px Pretendard,"Malgun Gothic",sans-serif'
   raw.clearRect(0,0,1280,192);raw.textBaseline='alphabetic';raw.font=face;raw.fillStyle='#fff'
   raw.fillText(label,8,146,1256)
   let b=measures.get(label)
   if(!b){
    const px=raw.getImageData(0,0,1280,192).data
    let L=1280,U=192,R=-1,B=-1
    for(let j=0;j<192;j++)for(let i=0;i<1280;i++)if(px[(j*1280+i)*4+3]>=100){L=Math.min(L,i);R=Math.max(R,i);U=Math.min(U,j);B=Math.max(B,j)}
    if(L>R||U>B)throw Error('Ink '+label)
    b=[L,U,R-L+1,B-U+1];measures.set(label,b)
   }
   const [sx,sy,sw,sh]=b
   g.save();g.translate(x+w*.5,y+h*.5);if(rotate){g.rotate(-Math.PI*.5);[w,h]=[h,w];[W,H]=[H,W]}
   g.fillStyle=bg;g.fillRect(-w*.5,-h*.5,w,h)
   g.strokeStyle='#B69A70';g.lineWidth=2;g.strokeRect(-w*.5+4,-h*.5+4,w-8,h-8)
   const ph=Math.round(h*height/H),pw=Math.min(Math.floor(.925*w),Math.round(ph*sw/sh*w/h*H/W))
   raw.save();raw.globalCompositeOperation='source-in'
   let tone=raw.createLinearGradient(0,sy,0,sy+sh)
   tone.addColorStop(0,fg);tone.addColorStop(.62,fg==='#FFEDC4'?'#C8A464':fg);tone.addColorStop(1,fg)
   raw.fillStyle=tone;raw.fillRect(0,0,1280,192);raw.restore()
   if(halo){g.shadowColor='rgba(247,198,127,.58)';g.shadowBlur=4;g.shadowOffsetY=.85}
   g.drawImage(can,sx,sy,sw,sh,Math.round(-pw*.5),Math.round(-ph*.5),pw,ph)
   g.restore()
   const rise=ph*H/h,qa=globalThis.__Measured1971||(globalThis.__Measured1971={})
   qa[label+'/'+k]=[height,rise,sw,sh,pw,ph,rotate?H:W,rotate?W:H]
   if(Math.abs(rise-height)>.0021)throw Error('실측 글자 높이 '+label+' '+rise)
  }
 })()

 const T=C.THREE, exterior=!!opts.exterior, top=exterior?7:Number(opts.floor)||4
 const {sin,cos,PI,abs}=Math, TAU=PI*2, half=PI/2
 const bronze='#8C6A43',trim='#6E5A45',stone='#D8CBB6',base='#DCD3C4',teak='#8A6A4C'
 const clay='#B8613E',oak='#C9A577',olive='#7D8B45',cream='#EFE4D2',rattan='#D2B07A'
 const forest='#2F4A3A',nut='#4A3020',moss='#3E5A3A',ivory='#EDE3CF',brass='#B89B6A'
 const pink='#E8C4C0',rose='#D99AA0',pist='#B9CFA6',white='#F4EFEA',gold='#C2A06B'
 const plum='#4A2A3C',cedar='#2A2422',coal='#2E2B29',copper='#B26B3F',black='#1E1C1B',hide='#8A4B2A'
 const OAK26='#B58A5A',books26=[] // 5층 밝은 참나무
 const amber='#FFB46B',honey='#FFC98A',milk='#FFD6A5',leaf='#4F7A3A'
 const names=['마당 라운지','책 정원','디저트 바','노을 바'], accents=[clay,forest,rose,plum]
 const data=C.cafeMetrics={}, seats=C.cafeSeats=[], blocks=C.cafeBlocks=[], views=C.cafeViews={}
 const levels=[],colorMap=new Map(),light={value:0},show={value:0}

 // R19.5-08. Three substrates at each level, and both faces of the four
 // wayfinding blades. One common atlas, one matte shell and two glyph passes.
 function barName197(o){o.userData.live11=true;o.userData.wallSign197=true;o.userData.signYaw197=0;return o}
 const entryRows=[],entryState={night:0,span:30}
 function entrySign(C,{x,y,z,face,floor,name,sub,color,w,room=false,dir='',hanger=0}) {
  const a=typeof face==='number'?face:face11[face]
  const H=room?.12:dir?.365:.44
  entryRows.push({x,y,z,a,floor,name,sub,color,w,H,dir,room,hanger})
  C.tally(dir?'directionFaces195':room?'roomPlates195':'entryPlates195')
 }
 C.entrySign195=entrySign
 function finishEntries(){
  if(!entryRows.length)return
  const p=[],k=[],n=[],q=[],uv=[],ink=document.createElement('canvas'),bloom=document.createElement('canvas')
  ink.width=bloom.width=1024;ink.height=bloom.height=896
  const text=ink.getContext('2d'),mask=bloom.getContext('2d'),unit=new T.BoxGeometry(),indices=unit.index.array
  function paint(g,s,x,y,k,height,col,width,align='center'){
   g.save();g.font=k+' 100px Pretendard,"Malgun Gothic",sans-serif';g.textAlign=align
   let m=g.measureText(s),A=m.actualBoundingBoxAscent||79,D=m.actualBoundingBoxDescent||4
   const sy=height/(A+D),sx=Math.min(sy,width/m.width)
   g.translate(x,y);g.scale(sx,sy);g.fillStyle=col;g.fillText(s,0,(A-D)/2);g.restore()
  }
  const layers=new Map();let row=4
  for(const o of entryRows){
   const {x,y,z,a,floor,name,sub,color,w,H,dir,room}=o,u=cos(a),v=sin(a),halfW=w/2
   const base='#2B2D30',iv='#F4F1EA',champ='#A88B5E',sq=dir?.33:.44,dk=floor===6?base:iv
   const bar=dir?0:w*.044
   // Coordinates are measured from the visible face, with positive d toward the viewer.
   const put=(P,l,b,d)=>P.push(x+u*l+v*d,z+b,-y-v*l+u*d)
   function solid(l,b,d,W,Y,D,col){
    const c=linear11(col),r=unit.attributes.position,h=unit.attributes.normal
    for(let i of indices){
     put(p,l+r.getX(i)*W,b+r.getY(i)*Y,d+r.getZ(i)*D)
     k.push(c.r,c.g,c.b)
     n.push(u*h.getX(i)+v*h.getZ(i),h.getY(i),-v*h.getX(i)+u*h.getZ(i))
    }
   }
   if(!dir){
    solid(0,0,room?-.009:-.025,w,H,room?.018:.05,base)
    if(!room&&floor===4&&o.w===3.2){
     // The open bridge on 4F shares the vestibule's inner door. Its
     // outer sign needs an independent transom even in cutaway mode.
     solid(0,.01,-.162,3.14,.52,.232,'#D8CBB6')
     solid(0,-.311,-.162,3.18,.122,.183,'#6E5A45')
     for(const side of [-1,1])solid(side*1.541,-1.647,-.162,.078,2.578,.159,'#6E5A45')
    }
   }else if(o.hanger){
    solid(0,0,-.043,w,H,.086,base)
    for(const side of [-1,1])solid(side*.48,H/2+o.hanger/2,-.043,.016,o.hanger,.016,'#8C6A43')
   }
   if(!room){
    solid(-halfW+sq/2,0,.003,sq,sq,.006,color)
    for(const t of [-1,1])solid(0,t*(H/2-.006),.006,w,.012,.009,champ)
    if(!dir)solid(bar,0,.003,.008,.22,.006,'#B89B6A')
   }
   const id=room?'room':dir||String(w)
   if(!layers.has(id)){
    const W=room?192:dir?570:1024,Y=room?58:dir?142:140
    layers.set(id,{Y,W,row})
    text.save();text.translate(0,row+Y/2);text.scale(W/w,Y/H)
    if(room)paint(text,name,.20,0,600,.054,'#C9AE7C',.34)
    else {
     paint(text,floor+'F',sq/2,0,700,dir?.13:.20,dk,sq-.054)
     if(dir){
      paint(text,name+'  '+dir,.40,-.053,600,.102,'#C9AE7C',.828,'left')
      paint(text,sub,.40,.077,500,.056,'rgba(244,241,234,.85)',.819,'left')
     }else{
      paint(text,name,(sq+halfW+bar)/2,0,600,.16,'#C9AE7C',halfW+bar-sq-.15)
      paint(text,sub,(w+halfW+bar)/2,0,500,.08,'rgba(244,241,234,.85)',halfW-bar-.15)
     }
    }
    text.restore();row+=Y+12
   }
   const {W,Y,row:r}=layers.get(id)
   for(const [a,b]of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
    put(q,(a-.5)*w,(b-.5)*H,.015);uv.push(a*W/1024,1-(r+(1-b)*Y)/896)
   }
  }
  unit.dispose()
  mask.globalAlpha=.95;mask.filter='blur(3.8px)';mask.drawImage(ink,0,0)
  mask.filter='none';mask.globalCompositeOperation='source-in';mask.fillStyle='#FFE6C7';mask.fillRect(0,0,1024,896)
  const geom=new T.BufferGeometry(),letters=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(k,3))
  letters.setAttribute('position',new T.Float32BufferAttribute(q,3))
  letters.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  C.layer('roof')
  const shell=C.add(new T.Mesh(geom,new T.MeshStandardMaterial({roughness:.7,metalness:0,vertexColors:true})),true)
  shell.name='입구와 층 안내 · 차콜과 샴페인'
  const make=(canvas,name,order)=>{
   const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
   const mat=new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false,toneMapped:false})
   mat.addEventListener('dispose',()=>tex.dispose())
   const m=C.add(new T.Mesh(letters,mat),true);m.renderOrder=order;m.name=name
   return m
  }
  const halo=make(bloom,'입구 글자 뒤 간접광',6),glyph=make(ink,'입구 안내 · 층별 맞춤 활자',7)
  C.entries195=entryRows
  // Keep the halo and shell together when lowering the wall. Their internal range fade remains independent.
  if(!exterior)C.layer('slice')
  const cafeFront197=C.add(new T.Group(),true)
  cafeFront197.name='테라스 · 출입구와 유도판'
  cafeFront197.userData.wallSign197=true;cafeFront197.add(shell,halo,glyph)
  entryState.update=()=>{
   const H=C.viewHeight195||document.querySelector('canvas')?.clientHeight||window.innerHeight||720
   halo.visible=glyph.visible=H*.16>=entryState.span*1.2 // 0.16 m 글자가 한 점이 될 때까지
   halo.material.opacity=.25+.30*entryState.night
  }
  entryState.update()
 }

 C.finishEntry195=()=>C.pending.push(Promise.all([500,600,700].map(weight=>document.fonts.load(weight+' 64px Pretendard','4F마당라운지영화관지붕정원책디저트바노을').catch(()=>[]))).then(finishEntries))
 if(exterior)C.finishEntry195()
 let focused=false
 // The garden is also present in the background of high-floor slices.
 // Cull its exterior nameplates as a set when a 30 cm letter is < 5 px on an 800 px display.
 const farFascias1971=[]
 C.cafeLight=(night=0,screen=0,span=18,eye)=>{
  for(const plate of farFascias1971)plate.visible=true
  for(const fn of books26)fn(night)
  light.value=night;show.value=screen;entryState.night=night;entryState.span=span;entryState.update?.()
  focused=span<11&&!exterior
  for(const level of levels)level.select(focused,eye,span)
 }
 // One local light and contact map. The off-screen lower levels only need
 // their window silhouettes and gardens. Lamp output never adds real lights.
 const contact=document.createElement('canvas');contact.width=contact.height=512
 const ctx=contact.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#ff0000';ctx.fillRect(0,0,512,512)
 ctx.setTransform(512/44,0,0,-16,-18*512/44,67*16)
 const ao=new T.CanvasTexture(contact);ao.anisotropy=2
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.7})
 material.addEventListener('dispose',()=>ao.dispose())
 material.customProgramCacheKey=()=> 'terrace12-pbr'
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{nightCafe:light,filmCafe:show,contactCafe:{value:ao}})
  s.vertexShader='attribute vec4 finish12; varying vec4 mat12; varying vec3 plan12;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nmat12=finish12; plan12=vec3(position.x,-position.z,position.y);')
  s.fragmentShader=[
   'varying vec4 mat12; varying vec3 plan12; uniform float nightCafe,filmCafe; uniform sampler2D contactCafe;',
   'float noise12(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}',
   'float edge12(float d,float w,float pixel){return 1.-smoothstep(w,w+pixel,d);}',
   s.fragmentShader].join('\n')
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mat12.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=mat12.y;')
   .replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float cell=mat12.z, lamp=mat12.w, floor12=floor((plan12.z-16.94)/4.5);',
    'float ceiling12=mod(plan12.z-16.94,4.5);',
    'float facade12=(abs(plan12.x-40.)>10.44&&abs(floor12-2.)<.1)?40.:40.+4.*floor12;bool out12=plan12.y<facade12-.01;',
    'float shade12=1.;float warm12=0.; vec2 p12=plan12.xy;',
    'float pix=max(.001,length(fwidth(plan12)));',
    'vec2 uv12=vec2(dot(plan12.xy,vec2(1.)),plan12.z);',
    'if(cell>0.5 && cell<5.5){',
    ' vec2 stamp=texture2D(contactCafe,(p12-vec2(18.,35.))/vec2(44.,32.)).rg;',
    ' if(abs(floor12-'+(top-4).toFixed(1)+')<.1){shade12=mix(1.,stamp.r,.8);warm12=stamp.g;}',
    '}',
    'if(pix<.10 && cell>.5){',
    ' float fine=1.-smoothstep(.035,.10,pix); vec3 paint12=diffuseColor.rgb;',
    ' if(cell<1.5){', // Flat top hexagons, 120 mm sides
    '  vec2 g=vec2(.36,.207846),a=mod(p12,g)-g*.5,b=mod(p12+g*.5,g)-g*.5;',
    '  vec2 d=dot(a,a)<dot(b,b)?a:b;float seed=noise12(floor((p12-d)*50.+.5));d=abs(d);',
    '  float dist=.103923-max(dot(d,vec2(.8660254,.5)),d.y);',
    '  paint12=mix(vec3(0.485150,0.262251,0.147027) /*#B98C6B*/,vec3(0.630757,0.401978,0.258183) /*#D0AA8B*/,seed);paint12=mix(paint12,vec3(0.814847,0.715694,0.577580) /*#E9DCC8*/,edge12(dist,.003,max(.0001,pix*.23))*.72);',
    ' }else if(cell<2.5 || abs(cell-8.)<.3 || abs(cell-11.)<.3){',
    '  float pitch=cell>7.5?.14:.22;vec2 uv=vec2(p12.x,(cell>10.5?plan12.z:p12.y));',
    '  float plank=floor(uv.y/pitch);vec2 coord=vec2((uv.x+plank*.81)/2.1,uv.y/pitch);',
    '  vec2 seam=abs(fract(coord+.5)-.5)*vec2(2.1,pitch);',
    '  paint12*=.91+.18*noise12(floor(coord))+.055*(1.-smoothstep(.003,.009,pix))*sin(uv.y*382.+3.*sin(uv.x*3.+plank));',
    '  if(cell<2.5 || abs(cell-8.)<.25){bool deck198=cell>7.5;paint12=mix(paint12,deck198?vec3(0.155926,0.084376,0.039546) /*#6E5238*/:vec3(0.061246,0.033105,0.013702) /*#46331F*/,.13*noise12(floor(uv*vec2(7.,179.))));paint12=mix(paint12,deck198?vec3(0.042311,0.025187,0.014444) /*#3A2C20*/:vec3(0.027321,0.015209,0.007499) /*#2E2115*/,edge12(min(seam.x,seam.y),deck198?.004:.002,pix*.35));}',
    ' }else if(cell<3.5){',
    '  float n=noise12(floor(p12*20.));float r=length(fract(p12*20.)-.5);',
    '  paint12=mix(paint12,n<.38?vec3(0.485150,0.623960,0.381326) /*#B9CFA6*/:n<.73?vec3(0.693872,0.323143,0.351533) /*#D99AA0*/:vec3(0.904661,0.863157,0.822786) /*#F4EFEA*/,step(r,.03+.09*fract(n*6.7))*(1.-smoothstep(.005,.022,pix)));',
    ' }else if(cell<4.5){',
    '  vec2 seam=abs(fract(p12/vec2(1.2,.6)+.5)-.5)*vec2(1.2,.6);',
    '  paint12=mix(paint12,vec3(0.018500,0.016807,0.015209) /*#252321*/,step(.92,noise12(floor(p12*540.)))*(1.-smoothstep(.001,.003,pix)));paint12=mix(paint12,vec3(0.012983,0.011612,0.010960) /*#1E1C1B*/,edge12(min(seam.x,seam.y),.002,pix*.25));',
    ' }else if(abs(cell-5.)<.25 && abs(p12.y-54.)<=1.501 && abs(p12.x-40.)>17.48){',
    '  float a=noise12(floor(p12*31.));float d=length(fract(p12*31.)-.5);paint12=mix(paint12,a>.5?vec3(0.539479,0.467784,0.361307) /*#C2B6A2*/:vec3(0.854993,0.806952,0.723055) /*#EEE8DD*/,step(d,.047+.108*fract(a*3.7))*(1.-smoothstep(.003,.009,pix)));',
    ' }else if(abs(cell-6.)<.3){',
    '  float u=uv12.x/.12;paint12=mix(paint12,vec3(0.042311,0.031896,0.027321) /*#3A322E*/,.25*noise12(floor(uv12*vec2(85.,9.))));paint12=mix(paint12,vec3(0.006995,0.005605,0.005182) /*#141110*/,edge12(abs(fract(u)-.5),.02,.065));',
    ' }else if(abs(cell-7.)<.3){',
    '  bool plaster=paint12.r>paint12.g;float flute=fract(uv12.x/(plaster?.6:.06));paint12=mix(paint12,plaster?vec3(0.672443,0.428690,0.407240) /*#D6AFAB*/:vec3(0.366253,0.496933,0.274677) /*#A3BB8F*/,.5-.5*cos(flute*6.283));if(plaster&&ceiling12<.97)paint12=mix(vec3(0.904661,0.863157,0.822786) /*#F4EFEA*/,vec3(0.760525,0.701102,0.644480) /*#E2DAD2*/,.15+.15*sin(uv12.x*18.+sin(uv12.y*22.)));',
    ' }else if(abs(cell-9.)<.3){',
    '  vec2 uv=uv12*10.;vec2 d=abs(fract(uv+.5)-.5);paint12=mix(vec3(0.158961,0.201556,0.043735) /*#6F7C3B*/,vec3(0.262251,0.323143,0.084376) /*#8C9A52*/,noise12(floor(uv)));',
    '  paint12=mix(paint12,vec3(.82,.715,.58),.6*edge12(min(d.x,d.y),.015,.02));',
    ' }else if(abs(cell-10.)<.3){',
    '  vec2 uv=uv12*48.;paint12*=.82+(1.-smoothstep(.004,.011,pix))*(.16*cos(uv.x*6.28+sin(uv.y*3.14))+.18*cos(uv.y*6.28));',
    ' }else if(cell>14.5){',
    '  float n=.5+.5*sin(dot(uv12,vec2(9.4,4.7))+1.25*sin(uv12.x*14.+uv12.y*11.));',
    '  if(cell<15.5)paint12=mix(paint12,vec3(0.155926,0.138432,0.122139) /*#6E6862*/,smoothstep(.974,1.,n)*.69);',
    '  else if(cell<16.5)paint12=mix(paint12,vec3(0.035601,0.015996,0.004777) /*#35220F*/,.22*(.5+.5*sin(uv12.x*152.+n*5.)));',
    '  else if(cell<17.5)paint12=mix(paint12,mix(vec3(0.768151,0.665387,0.520996) /*#E3D5BF*/,vec3(0.921582,0.854993,0.745404) /*#F6EEE0*/,n),.30);',
    '  else if(cell<18.5)paint12=mix(paint12,vec3(0.018500,0.045186,0.028426) /*#253C2F*/,.22*n);',
    '  else{vec2 brick=uv12/vec2(1.5,.75);brick.x+=.5*mod(floor(brick.y),2.);vec2 edge=abs(fract(brick+.5)-.5)*vec2(1.5,.75);paint12=mix(vec3(0.814847,0.768151,0.672443) /*#E9E3D6*/,vec3(0.686685,0.597202,0.456411) /*#D8CBB4*/,edge12(min(edge.x,edge.y),.002,pix*.3));}',
    ' }else if(abs(cell-12.)<.3){',
    '  float n=noise12(floor(p12*9.));paint12=mix(paint12,vec3(.33,.10,.075),step(.958,n)*.68);paint12*=.86+.3*n;',
    ' }',
    ' float grit=noise12(floor(uv12*169.+p12*73.));diffuseColor.rgb=mix(diffuseColor.rgb,paint12*(1.+.08*(grit-.5)*(1.-smoothstep(.001,.005,pix))),fine);',
    '}'].join('\n'))
   .replace('#include <output_fragment>',[
    'float lv12=floor12<.5?1.:floor12<1.5?.95:floor12<2.5?.90:.75-.2*filmCafe;',
    'vec3 tint12=floor12>2.5?vec3(1.,.51,.29):vec3(1.,.83,.63);',
    'float base12=out12?.68:lv12;',
    'vec3 lay12=mix(vec3(1.),tint12*base12,nightCafe);',
    'float sky12=out12?0.:.10;float low12=mix(.76,1.,smoothstep(.0,.35,ceiling12));',
    'outgoingLight=(outgoingLight+diffuseColor.rgb*sky12)*lay12*low12*shade12;',
    'outgoingLight+=diffuseColor.rgb*tint12*(.24+.68*nightCafe)*warm12*shade12;',
    'if(!out12){',
    ' float depth12=plan12.y-facade12;',
    ' float pane12=abs(fract((plan12.x-40.+.46*depth12+.38*ceiling12)/1.5)-.5);',
    ' float light12=(1.-smoothstep(2.5,7.,depth12+.92*ceiling12))*smoothstep(.024,.094,pane12);',
    ' float sun12=light12*(1.-nightCafe);',
    ' float cove12=smoothstep(3.0,3.6,ceiling12);',
    ' float wall12=smoothstep(.0,.85,min(57.47-plan12.x,plan12.x-22.54));',
    // Protect highlights on the porcelain and tile. Window light falls away
    // towards the service wall, with occlusion along the high coves.
    ' float bounce12=mix(.48,.83,1.-smoothstep(.3,7.8,depth12));',
    ' outgoingLight*=mix(.75,1.0,wall12)*mix(1.,.73,cove12)*mix(bounce12,1.,nightCafe);',
    ' outgoingLight+=(.39*sun12+.085*cove12)*diffuseColor.rgb*vec3(1.,.89,.69);',
    ' if(floor12>2.5){float back12=1.-smoothstep(.05,1.2,abs(plan12.y-56.24));',
    ' outgoingLight+=back12*vec3(.16,.068,.018)*smoothstep(.65,2.5,ceiling12);}',
    '}',
    'outgoingLight+=diffuseColor.rgb*metalnessFactor*(.44+.22*nightCafe);',
    'if(abs(cell-13.)<.3)outgoingLight=mix(outgoingLight,vec3(1.,.675,.377),.35*nightCafe);',
    'if(lamp>.1){float dim=lamp>2.5?1.-.8*filmCafe:lamp>1.5?1.-.5*filmCafe:1.;',
    'outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.81+nightCafe*1.05)*dim,.91);}',
    'if(!out12&&lamp<.1){float lum12=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);',
    ' outgoingLight/=1.+.78*max(0.,lum12-.63);}',
    '#include <output_fragment>'].join('\n'))
 }
 const buffers={}
 function getBuffer(layer){
  if(!buffers[layer])buffers[layer]={p:[],k:[],s:[],i:[[],[],[]]}
  return buffers[layer]
 }
 let buf=getBuffer('roof'),mode=1,ox=0,oy=0,cs=1,sn=0,h=0,active=false,randState=1
 const rnd=()=>((randState=Math.imul(1664525,randState)+1013904223>>>0)/4294967296)
 const metal=new Set([gold,brass,bronze,trim,copper,black])
 const lacquer=new Set([white,'#FAF7F2','#3A3633'])
 const soft=new Set([rose,pist,moss,clay,rattan,olive,ivory,cream,leaf])
 const col=c=>{
  let a=colorMap.get(c)
  if(!a){a=linear11(c).toArray();colorMap.set(c,a)}
  return a
 }
 function at(x,y,a,fn){
  const u=ox,v=oy,c=cs,s=sn
  ox=x;oy=y;cs=cos(a);sn=sin(a)
  fn()
  ox=u;oy=v;cs=c;sn=s
 }
 // level of detail 0 wide, 1 shared, 2 close
 function detail(m,fn){
  const old=mode
  if(old!==1&&m!==old||!active&&m===2)return
  mode=active?m:1;fn();mode=old
 }
 function face(pts,c,kind=0,lit=0,tone=1){
  const a=buf.p.length/3,idx=buf.i[mode],k=col(c)
  const isMetal=metal.has(c),r=kind===13?.05:kind===14?.5:kind===8||c===stone?.8:c==='#F4EFE4'?.85:c===base?.45:c==='#F4F1EA'?.4:isMetal?c===brass||c===gold?.35:.4:kind===9?.3:kind===3?.35:kind===6?.95:kind===1?.8:kind===2?.75:kind===4?.85:kind===10?.85:lacquer.has(c)?.2:soft.has(c)?.9:c===hide?.55:.64
  const m=kind===14?.3:isMetal?c===black?.8:.85:0
  for(let i=0;i<pts.length;i++){
   const [x,y,z]=pts[i]
   buf.p.push(ox+x*cs-y*sn,z+h,-oy-x*sn-y*cs)
   const sky=kind===13?col('#A9BFC2'):k,t=kind===13?Math.min(1,z/3.6):0
   buf.k.push((k[0]*(1-t)+sky[0]*t)*tone,(k[1]*(1-t)+sky[1]*t)*tone,(k[2]*(1-t)+sky[2]*t)*tone)
   // Different surface finishes stay in the same interleaved mesh.
   const fin=kind||(c==='#3A3633'?15:c===nut||c===OAK26?16:c===forest?18:0)
   buf.s.push(fin===19?.8:fin===16||c===pist&&kind===7?.5:fin===18?.55:r,m,fin,lit)
   if(i>1)idx.push(a,a+i-1,a+i)
  }
 }
 function flat(x,y,z,w,d,c,k=0,l=0){
  const a=x-w/2,b=y-d/2
  face([[a,b,z],[a+w,b,z],[a+w,b+d,z],[a,b+d,z]],c,k,l)
 }
 function panel(x,y,z,w,d,Z,c,k=0,l=0){
  face([[x-w/2,y-d/2,z],[x+w/2,y+d/2,z],[x+w/2,y+d/2,z+Z],[x-w/2,y-d/2,z+Z]],c,k,l)
 }
 function box(x,y,z,w,d,Z,c,k=0,l=0){
  const X=x-w/2,Y=y-d/2
  flat(x,y,z+Z,w,d,c,k,l);flat(x,y,z,w,d,c,k,l)
  panel(x,Y,z,w,0,Z,c,k,l);panel(x,Y+d,z,-w,0,Z,c,k,l)
  panel(X+w,y,z,0,d,Z,c,k,l);panel(X,y,z,0,-d,Z,c,k,l)
 }
 function line(x,y,z,X,Y,Z,r,c,l=0){
  const u=X-x,v=Y-y,q=Z-z,len=Math.hypot(u,v)||1
  let a=abs(q)>.02&&Math.hypot(u,v)<.02?r:-v*r/len,b=a===r&&abs(q)>.02&&Math.hypot(u,v)<.02?0:u*r/len
  face([[x-a,y-b,z],[x+a,y+b,z],[X+a,Y+b,Z],[X-a,Y-b,Z]],c,0,l)
  const v0=abs(q)>Math.hypot(u,v)?r:0,t=v0?0:r
  face([[x,y-v0,z-t],[x,y+v0,z+t],[X,Y+v0,Z+t],[X,Y-v0,Z-t]],c,0,l)
 }
 function ring(x,y,z,r,n,ry=r){
  const a=[]
  for(let i=0;i<n;i++)a.push([x+r*cos(i*TAU/n),y+ry*sin(i*TAU/n),z])
  return a
 }
 function turned(x,y,z,r,H,c,n=10,rt=r,l=0,k=0){
  let a=ring(x,y,z,r,n),b=ring(x,y,z+H,rt,n)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([a[i],a[j],b[j],b[i]],c,k,l)
  }
  face(b,c,k,l);if(z>.08)face(a,c,k,l)
 }
 function orb(x,y,z,r,c,l=0,n=8){
  const a=ring(x,y,z,r,n)
  for(const d of [-1,1]){
   const b=ring(x,y,z+r*d*.72,r*.705,n)
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([a[i],a[j],b[j],b[i]],c,0,l);face([b[i],b[j],[x,y,z+r*d]],c,0,l)
   }
  }
 }
 function stain(x,y,r,lamp=false){
  if(!active||mode===0)return
  const a=ox+x*cs-y*sn,b=oy+x*sn+y*cs
  const grad=ctx.createRadialGradient(a,b,0,a,b,r)
  grad.addColorStop(0,lamp?'rgba(0,255,0,.92)':'rgba(0,0,0,.73)')
  grad.addColorStop(.48,lamp?'rgba(0,255,0,.33)':'rgba(0,0,0,.38)')
  grad.addColorStop(1,'rgba(0,0,0,0)')
  ctx.globalCompositeOperation=lamp?'lighter':'source-over';ctx.fillStyle=grad;ctx.fillRect(a-r,b-r,r*2,r*2)
 }
 C.layer('roof')
 for(let f=4;f<=top;f++){
  const i=f-4,front=40+i*4,start=f===4?37.4:40,inside=f===top||exterior
  const accent=accents[i],name=names[i],floorColor=['#C39A7A','#B99368','#EBD3CF','#A9805A'][i]
  const wall=[cream,ivory,pink,'#E2CBB2'][i],shade=[milk,honey,milk,amber][i]
  const report=data[f]={level:17+i*4.5,front,indoor:0,outdoor:0,tables:0,seats:[],name}
  active=!exterior&&f===top
  randState=2404+f;h=report.level
  const portals=f===4?[[40,4.8]]:f===6?[[40,1.8]]:[[26,1.8],[40,1.8],[54,1.8]]
  const bays=[[22.5,29.55,f===6?40:front],[33.95,46.05,front],[50.45,57.5,f===6?40:front]]
  const sage='#7E9270',glass='#CFE3E0'
  const dp=report.display198={entries:[],bays,portals,panes:[],lights:[],menus:[],showcases:[],counters:[],tables:[],shelves:[]}
  const eastWest=(left,right,fn)=>{for(const x of [left,right])fn(x)}
  const entryBand=(a,b)=>blocks.push([f,a,b])
  const addSeat=(x,y,a,z,type,out)=>{
   const v={floor:f,x,y,h:h+z,heading:a+half,type,outdoor:!!out}
   report[out?'outdoor':'indoor']++;report.seats.push(v);seats.push(v)
  }
  function routeFurniture(kind,draw,args){
   const [px,py]=args,G=window.ANS_Bridge1971
   if(!G.ends(f).some(z=>Math.abs(z.x-px)<6&&Math.abs(z.y-py)<6))return draw(...args)
   const b=buf,start=b.p.length,K=b.i.map(t=>t.length),N=seats.length,Q=report.tables
   draw(...args)
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
   for(let j=start;j<b.p.length;j+=3){const z=b.p[j+1]-h;if(z<.032||z>2.25)continue
    const x=b.p[j],y=-b.p[j+2];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   if(x1>x0&&y1>y0&&!G.allow(f,'cafe.'+kind,(x1+x0)/2,(y1+y0)/2,x1-x0,y1-y0)){
    b.p.length=b.k.length=start;b.s.length=start/3*4;b.i.forEach((t,i)=>t.length=K[i])
    while(seats.length>N){const v=seats.pop();report.seats.pop();report[v.outdoor?'outdoor':'indoor']--}report.tables=Q
   }
  }
  function plant(...args){return routeFurniture('plant',draw_plant,args)}
  function draw_plant(x,y,z,r,H,c=olive,tree=false){

   stain(x,y,r*1.75)
   const pot=f===4?clay:f===5?trim:f===6?white:copper
   turned(x,y,z,r*.69,H*.28,pot,8,r)
   if(tree)line(x,y,z+H*.24,x+.04,y,z+H*.79,.034,'#5B4A3C')
   detail(0,()=>{
    for(let j=0;j<3;j++){
     let a=j*2.1
     const X=x+r*.74*cos(a),Y=y+r*.74*sin(a),Z=z+H*(tree?.75:.6)+.06*j
     const crown=tree?.211:.26
     face([[X,Y,Z-H*crown],[X-r*sin(a),Y+r*cos(a),Z],[X-.32*r*sin(a),Y+.32*r*cos(a),Z+H*crown],[X+r*.57*sin(a),Y-r*.57*cos(a),Z+H*crown*.68],[X+r*sin(a),Y-r*cos(a),Z]],c,0,0,.82+.085*j)
    }
   })
   detail(2,()=>{
    turned(x,y,z+H*.25,r*1.04,H*.042,pot,12)
    face(ring(x,y,z+H*.293,r*.91,12),'#4A3A2C')
    for(let j=0;j<(tree?18:9);j++){
     const a=j*2.399,d=r*(tree?1.52:f===7?.43:1.1)*(.25+.8*rnd()),u=x+d*cos(a),v=y+d*sin(a)
     const t=z+H*(.62+.35*rnd())
     line(x,y,z+H*(tree?.56:.28),u,v,t,tree?.014:.006,tree?'#5B4A3C':c)
     for(let j=0;j<(tree?18:4);j++){
      let b=j*2.4+a,w=r*(tree?.72:f===7?.224:.65)*(.5+.6*rnd()),q=tree?w*.37:w*.49
      let X=u+w*cos(b),Y=v+w*sin(b),Z=t+H*(rnd()-.5)*.27
      face([[u,v,t],[X-q*sin(b),Y+q*cos(b),Z],[X+w*cos(b),Y+w*sin(b),Z+q],[X+q*sin(b),Y-q*cos(b),Z]],j%3===0?(f===5?'#5E8A3E':'#9EA77A'):c,0,0,.66+.46*rnd())
     }
    }
   })
  }
  function pendant(x,y,z=2.26){
   dp.lights.push([x,y,z]);const r=[.175,.125,.15,.15][i],rim=[rattan,brass,gold,copper][i]
   line(x,y,z+.15,x,y,3.6,.011,trim)
   detail(0,()=>{
    const c=f===6?'#FAF7F2':rim
    for(let a of [0,half])face([[x-r*cos(a),y-r*sin(a),z],[x+r*cos(a),y+r*sin(a),z],[x+r*.65*cos(a),y+r*.65*sin(a),z+r*1.13],[x-r*.65*cos(a),y-r*.65*sin(a),z+r*1.13]],c,0,f===6?1:0)
    face(ring(x,y,z-.005,r,6),shade,0,1)
   })
   detail(2,()=>{
    turned(x,y,3.54,.068,.05,rim,8)
    if(f===6){
     orb(x,y,z+.13,r,'#FAF7F2',1,12)
     turned(x,y,z+.295,.041,.055,gold,8)
    }else if(f===7){
     turned(x,y,z,r,.31,copper,12)
     turned(x,y,z-.009,r*.92,.01,amber,12,r*.92,1)
    }else{
     turned(x,y,z,r,r*.78,rim,12,r*.84,0,f===4?10:0)
     turned(x,y,z+r*.78,r*.84,r*.31,rim,12,r*.27,0,f===4?10:0)
     turned(x,y,z-.006,r*.91,.005,shade,12,r*.91,1)
     if(f===4)for(let j=0;j<12;j++){
      const a=j*TAU/12
      line(x+r*cos(a),y+r*sin(a),z,x+r*.86*cos(a),y+r*.86*sin(a),z+.23,.006,'#A88650')
     }
    }
   })
   stain(x,y,1.52,true)
  }
  function tableLamp(x,y,z,reading=false){
   const r=reading?.115:.072
   detail(0,()=>panel(x,y,z,.14,0,.24,shade,0,1))
   detail(2,()=>{
    if(f===6){orb(x,y,z+.134,.104,'#FAF7F2',1);turned(x,y,z,r,.044,gold,8);return}
    const frame=f===5?brass:copper
    turned(x,y,z,r*1.25,.024,frame,10)
    if(reading){
     line(x,y,z,x,y,z+.38,.019,brass)
     turned(x,y,z+.32,.174,.13,'#2F5A3E',10,.115)
     turned(x,y,z+.314,.15,.007,honey,10,.15,1)
    }else{
     turned(x,y,z+.025,r*.77,.174,shade,8,r*.77,1)
     turned(x,y,z+.202,r*1.19,.047,frame,8,r*.37)
     if(f===5)for(let t of [-1,1])line(x+t*r*.88,y,z,x+t*r*.88,y,z+.215,.009,brass)
    }
   })
   stain(x,y,.89,true)
  }
  function stool(...args){return routeFurniture('stool',draw_stool,args)}
  function draw_stool(x,y,a,out=false){
   addSeat(x,y,a,.76,'bar',out)
   const seat=[olive,'#4F7A5C',rose,'#9A5F3C'][i],legs=f===6?gold:f===7?black:f===5?OAK26:nut
   stain(x,y,.49)
   at(x,y,a,()=>{
    detail(0,()=>{face(ring(0,0,.76,.226,6),seat);panel(0,0,0,.1,0,.72,legs);panel(0,-.18,.72,.39,0,.21,seat)})
    detail(2,()=>{
     turned(0,0,.69,.23,.07,seat,10,.224)
     for(let q of [-1,1])for(let r of [-1,1])line(q*.19,r*.19,0,q*.118,r*.118,.7,.022,legs)
     panel(0,-.197,.724,.38,0,.24,seat)
     for(let n=0;n<8;n++){
      const a=n*PI/4
      line(.219*cos(a),.219*sin(a),.245,.219*cos(a+PI/4),.219*sin(a+PI/4),.245,.014,f===7?copper:f===6?gold:brass)
     }
    })
   })
  }
  function chair(...args){return routeFurniture('chair',draw_chair,args)}
  function draw_chair(x,y,a,out=false,wing=false){
   const low=f===7,seat=wing?.43:low?.38:.45,d=wing?.36:low?.32:.246
   const body=wing?'#55785A':[out?'#B8955E':rattan,out?moss:'#A87C4E',out?white:rose,hide][i]
   const cushion=wing?'#6F9270':[out?body:olive,out?moss:'#5F8765',rose,hide][i]
   const leg=[out?'#957443':'#C49A6C',out?moss:'#A87C4E',gold,black][i]
   const back=wing?1.06:[.76,.95,.86,.785][i]
   addSeat(x,y,a,seat,wing?'wing':['rattan','windsor','shell','lounge'][i],out)
   stain(x,y,d*1.75)
   at(x,y,a,()=>{
    detail(0,()=>{
     if(!wing&&f!==6){
      // a24 L: 멀리(바깥에서) 보는 의자도 진짜 의자 — 방석판 + 다리 4개 + 기운 등받이 기둥 2 + 등판 띠 2(옆 막힌 판 없음, 종이 상자처럼 안 보이게)
      const r=low?.03:.019,lean=low?.14:.07,top=back
      flat(0,0,seat,d*2,d*1.9,cushion);panel(0,d*.95,seat-.045,d*2,0,.045,cushion)
      for(const q of [-1,1])for(const v of [-1,1])line(q*d*.86,v*d*.84,0,q*d*.8,v*d*.78,seat-.045,r,leg)
      for(const q of [-1,1])line(q*d*.86,-d*.9,seat-.045,q*d*.88,-d*.9-lean,top,r*1.1,body)
      panel(0,-d*.9-lean*.92,top-.17,d*1.86,0,.15,body)
      if(top-seat>.3)panel(0,-d*.9-lean*.5,seat+(top-seat)*.42,d*1.8,0,.06,body)
      if(low)for(const q of [-1,1])line(q*d*1.02,d*.6,seat+.17,q*d*1.02,-d*.9,seat+.2,.024,body)
      return
     }
     flat(0,0,seat,d*2,d*1.93,cushion)
     for(const t of [-1,1])panel(t*d*.72,0,.012,.049,0,seat-.012,leg)
     if(f===5&&!wing){
      for(let j of [-1,1])panel(j*.146,-d,seat,.15,0,back-seat,body)
     }else if(f===6){
      for(let j=0;j<5;j++){
       const b=j*PI/5
       face([[0,-d*.6,seat],[-.34*cos(b),-d,seat+.4*sin(b)],[-.34*cos(b+PI/5),-d,seat+.4*sin(b+PI/5)]],j%2&&!out?'#C3848A':body)
      }
     }else{
      face([[-d,-d,seat],[d,-d,seat],[d,-d-(low?.14:0),back],[-d,-d-(low?.14:0),back]],body)
      if(!low)for(let j of [-1,1])face([[j*d,-d,seat],[j*d,.082,seat],[j*d,.082,seat+.157],[j*d,-d,back]],body)
     }
    })
    detail(2,()=>{
     if(low||wing)box(0,0,seat-.138,d*2,d*1.82,.138,cushion)
     else turned(0,0,seat-.078,d,.078,cushion,10,d*1.03)
     for(let q of [-1,1]){
      for(let v of [-1,1])line(q*d*.75,v*d*.78,.02,q*d*.55,v*d*.52,seat-.065,wing?.039:.023,leg)
      if(low)line(q*d*.75,-d*.78,.02,q*d*.75,d*.78,.02,.022,black)
     }
     if(wing){
      box(0,-.31,.3,.7,.16,.76,moss)
      for(let q of [-1,1]){
       box(q*.34,-.041,.27,.12,.58,.32,moss)
       box(q*.302,-.235,.55,.108,.27,.47,moss)
      }
     }else if(f===4){
      const rim=t=>[.282*cos(t),.048-.288*sin(t),.62+.142*sin(t)]
      for(let j=0;j<8;j++){
       let b=PI*j/8,p=rim(b),q=rim(b+PI/8)
       face([[p[0]*.87,p[1]*.91,.407],[q[0]*.87,q[1]*.91,.407],q,p],body,10)
       line(...p,...q,.017,body)
      }
     }else if(f===5){
      const bow=t=>[.247*cos(t),-.19-.074*sin(t),.706+.244*sin(t)]
      for(let j=0;j<10;j++)line(...bow(j*PI/10),...bow((j+1)*PI/10),.022,body)
      for(let j=-3;j<=3;j++)line(.05*j,-.15,.435,...bow(Math.acos(.244*j)),.012,body)
      for(let q of [-1,1]){
       line(.177*q,-.127,.405,.247*q,-.19,.71,.021,body)
       line(-.16,q*.148,.213,.16,q*.148,.213,.015,body)
      }
     }else if(f===6){
      const scallop=t=>[.342*cos(t),-.038-.256*sin(t),.612+.25*sin(t)]
      for(let j=0;j<7;j++){
       const a=PI*j/7,b=PI*(j+1)/7,p=scallop(a),q=scallop(b),m=scallop((a+b)*.5)
       m[2]+=.025;m[1]-=.016
       const l=[p[0]*.7,p[1]*.88,.42],r=[q[0]*.7,q[1]*.88,.42]
       face([l,r,q,m,p],body,0,0,j%2?.925:1.06)
       line(...p,...l,.007,out?white:'#C3848A')
      }
     }else{
      face([[-.35,-.26,.33],[.35,-.26,.33],[.35,-.425,.784],[-.35,-.425,.784]],hide)
      line(-.35,-.424,.784,.35,-.424,.784,.022,'#9E5C38')
      for(let q of [-1,1])line(.342*q,-.256,.34,.342*q,-.425,.78,.018,hide)
     }
    })
   })
  }
  function table(...args){return routeFurniture('table',draw_table,args)}
  function draw_table(x,y,r,z=.745,square=false,out=false,side=false){
   const c=[out?teak:oak,out?brass:OAK26,out?'#ECE6DD':white,out?'#6E5A48':'#9A6E48'][i]
   const leg=[out?teak:oak,out?brass:trim,gold,black][i]
   dp.tables.push([x,y,2*r,2*r]);report.tables++;stain(x,y,r*1.84)
   detail(0,()=>{
    if(square)flat(x,y,z,r*2,r*2,c)
    else face(ring(x,y,z,r,6),c)
    panel(x,y,0,.085,0,z,leg)
   })
   detail(2,()=>{
    if(square)box(x,y,z-.05,r*2,r*2,.05,c,8)
    else turned(x,y,z-.048,r*.985,.048,c,14,r,0,f<6?8:0)
    turned(x,y,.04,.047,z-.09,leg,6)
    if(f===4){
     box(x,y,.021,.56,.066,.058,leg);box(x,y,.019,.067,.56,.059,leg)
    }else turned(x,y,.012,r*.63,.038,leg,10,r*.51)
    if(!out&&!side&&rnd()<.82){
     const dx=x+r*.52,u=y+.018
     if(window.TABLE_FOOD){   // 손님이 없을 때는 잔도 없음(광수 12/23)
      turned(dx,u,z,.084,.012,white,8)
      turned(dx,u,z+.012,.045,.078,white,8,.054)
      face(ring(dx,u,z+.091,.045,8),nut)
     }
     if(f===5)box(x-.13,y+.05,z,.168,.236,.031,ivory)
     if(f===4&&rnd()<.61){
      turned(x-.087,y,z,.05,.15,'#E6DCCB',7,.026)
      for(let j=-1;j<=1;j++)line(x-.087,y,z+.149,x-.087+j*.083,y+.046*j,z+.285,.014,olive)
     }
    }
   })
   if(out&&f>4||f===7&&!side)tableLamp(x,y,z)
  }
  // R19.5 A06. Straight 1.08 x .72 m four-tops. Across from one another,
  // not with the chair backs poking diagonally into the approach lanes.
  function four(x,y){
   dp.tables.push([x,y,1.08,.72])
   const c=[oak,'#C39A68',white][i],leg=[oak,'#8C6A43',gold][i]
   report.tables++;stain(x,y,.82)
   detail(0,()=>{
    flat(x,y,.742,1.08,.72,c)
    for(const u of [-.364,.364])panel(x+u,y,.023,.052,0,.68,leg)
   })
   detail(2,()=>{
    box(x,y,.692,1.08,.72,.05,c,f<6?8:0)
    for(const u of [-.386,.386])for(const v of [-.244,.244])box(x+u,y+v,.021,.052,.052,.673,leg)
    if(window.TABLE_FOOD)for(const u of [-.297,.297]){
     turned(x+u,y+.142,.743,.076,.011,white,8)
     turned(x+u,y+.142,.754,.04,.074,white,8,.049)
     face(ring(x+u,y+.142,.829,.043,7),nut)
    }
    if(f===5)box(x-.136,y-.147,.742,.184,.228,.027,ivory)
   })
   for(const dx of (f===6?[-.352,.352]:[-.302,.302])){
    chair(x+dx,y-.599,0)
    chair(x+dx,y+.599,PI)
   }
  }
  function set(x,y,n=2,out=false,a=0){
   const r=n===4?.45:f===4?.35:.30,offset=n===4?.688:f===4?.547:f===7?.594:.511
   table(x,y,r,f===7?.48:.742,n===2&&f===4,out)
   for(let j=0;j<n;j++){
    const dir=a+j*TAU/n
    chair(x+cos(dir)*offset,y+sin(dir)*offset,dir+half,out)
   }

  }
  function couch(...args){return routeFurniture('couch',draw_couch,args)}
  function draw_couch(x,y,a,N,w,out=false){
   const color=out?'#9C8A76':clay
   at(x,y,a,()=>{
    box(0,0,.043,w,.565,.305,out?teak:clay)
    box(0,-.246,.295,w,.154,.465,color)
    for(let j=0;j<N;j++){
     const dx=w*((j+.5)/N-.5)
     stain(dx,0,.55)
     addSeat(x+cos(a)*dx,y+sin(a)*dx,a,.45,'sofa',out)
     detail(2,()=>{
      box(dx,.03,.349,w/N-.012,.476,.102,color)
      box(dx,-.166,.46,w/N-.02,.112,.272,color)
     })
    }
    detail(0,()=>flat(0,.04,.45,w,.47,color))
   })
  }
  function gardenBays(a,b,end){
   const w=b-a,x=(a+b)/2,d=end-40,y=40+d/2
   box(x,y,-.886,w,d,.887,stone)
   flat(x,y,.016,w,d,teak,8)
   box(x,40.404,.006,w,.808,.441,stone)
   flat(x,40.404,.45,w-.18,.65,'#4A3A2C')
   panel(x,39.996,.072,w-.04,0,.026,honey,0,2)
   const n=Math.ceil(w/1.5)
   for(let j=0;j<=n;j++)line(a+.04+j*(w-.08)/n,40.785,.41,a+.04+j*(w-.08)/n,40.785,1.1,.025,trim)
   for(const z of [.56,1.065])box(x,40.785,z,w,.051,.045,z>.6?bronze:trim)
   panel(x,40.758,1.037,w,0,.026,honey,0,2)
   if(a===22.5||b===57.5){
    const X=a===22.5?22.54:57.46
    for(let t=40.8;t<end;t+=1.45)line(X,t,0,X,t,1.12,.025,trim)
    for(const z of [.53,1.09])box(X,y+.4,z,.065,d-.8,.05,bronze)
   }
   const count=Math.ceil(w/.271)
   for(let j=0;j<count;j++){
    const X=a+(j+.5)*w/count,Y=40.14+rnd()*.47,H=.19+rnd()*.44,r=.12+.12*rnd()
    const L=.27+.78*Math.pow(rnd(),2),bend=.094*sin(j*1.23)
    face([[X-r,Y,.46],[X+r,Y,.46],[X+r*.54,Y+.071,.46+H],[X,Y,.37+H]],j%4?leaf:'#A7A266')
    face([[X-r,40.03,.61],[X+r,40.04,.56],[X+r*.64,39.94,.39],[X+bend,39.924,.55-L*.65],[X-r*.74,39.946,.32]],j%5?leaf:'#6E9A4E')
    for(let k=0;k<5;k++){
     const u=X+bend*k/5,z=.487-L*k/5,t=(k%2?1:-1)*(.125-.008*k)
     face([[u-t*.51,39.916,z+.089],[u+t,39.893,z+.071],[u+t*.6,39.889,z-.036],[u+t*.17,39.886,z-.16]],(k+j)%3?leaf:'#6E9A4E',0,0,.8+.058*k)
    }
    detail(2,()=>{for(let k=0;k<7;k++){
     const u=X+(rnd()-.5)*.36,v=Y+(rnd()-.5)*.26
     face([[u-.04,v,.43],[u+.05,v,.43],[u+.23*sin(k),v+.18*cos(k),.47+H*rnd()]],k%2?leaf:'#A7A266')
    }})
   }
   entryBand([a,b],[40,40.81])
  }
  function terrace(){
   if(f===4){
    flat(40,38.7,.024,35,2.6,teak,8)
    for(const dx of [4.35,6.65,10.14,13.18,16.16])for(const s of [-1,1])set(40+s*dx,38.54,2,true,half)
    for(const x of [52.2,57.4])box(x,40,0,.3,.3,3.6,sage,14)
    box(54,46,-.58,7.1,.46,.57,'#CFC2AA')
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    box(40,38.8,2.88,35,2.4,.096,stone)
    box(40,38.8,2.976,35,2.4,.024,sage,14)
    box(40,37.608,2.88,35,.018,.12,sage,14)
    box(40,37.55,2.84,35,.1,.07,sage,14) // J24 차양 앞 끝 작은 홈통(배수설계 3-2)
    for(let j=-29;j<=29;j++)flat(40+j*.6,38.8,3.001,.02,2.4,'#6A7C5E',14)
    for(const side of [-1,1])for(let j=0;j<6;j++)face(ring(40+side*(1.5+j*3),38.8,2.878,.06,10),milk,0,1)
    for(const y of [38.2,39.4]){
     const point=j=>[22.5+.5*j,y,2.875-.34*abs(sin(PI*j/10))]
     for(let j=0;j<=70;j++){
      const [x,v,z]=point(j)
      if(j)line(...point(j-1),x,v,z,.009,'#1A1A1A')
      detail(0,()=>panel(x,v,z-.094,.084,0,.086,amber,0,3))
      detail(2,()=>orb(x,v,z-.066,.049,amber,3,5))
     }
    }
    buf=keep
    // J24 차양 빗물 체인 2줄(배수설계 3-2: 양 끝 → 밑 TN 홈 쪽 자갈 받침): 멀리선 가는 줄, 가까이선 고리 하나하나 — 모양 같게
    for(const x of [23,57]){
     const y=37.55,top=2.84,bot=.09
     turned(x,y,top-.07,.035,.07,copper,10,.05) // 깔때기
     turned(x,y,.024,.2,.065,'#BDB6A9',14,.19) // 돌 받침
     face(ring(x,y,.09,.17,14),'#6B655C')
     for(let k=0;k<7;k++){const a=k*TAU/7;orb(x+.1*cos(a),y+.1*sin(a),.1,.022,'#8F887C',0,5)}
     // 고리 사슬(6 cm마다, 고리 방향 번갈아) — 멀리·가까이 같은 모양(바뀜 없음)
     const n=Math.floor((top-.07-bot)/.06)
     for(let k=0;k<n;k++){const z=bot+k*.06,pts=[[0,0],[.02,.035],[0,.07],[-.02,.035]]
      for(let j=0;j<4;j++){const p=pts[j],q=pts[(j+1)%4]
       if(k%2)line(x+p[0],y,z+p[1],x+q[0],y,z+q[1],.006,copper)
       else line(x,y+p[0],z+p[1],x,y+q[0],z+q[1],.006,copper)}}
     C.tally&&C.tally('rainChain24')
    }
    return
   }
   for(const bay of bays)if(bay[2]>40)gardenBays(...bay)
   if(f===7){
    for(const x of [24.1,28.0,36.5,43.5,52,55.9]){
     couch(x,42.5,0,2,1.94,true);couch(x,44.59,PI,2,1.94,true)
     table(x,43.55,.43,.424,true,true)
    }
    for(const x of [36.5,43.5])set(x,49.4,2,true)
   }else{
    const xs=f===6?[36.04,37.78,42.22,43.96]:[35.54,37.78,42.22,44.46]
    for(const x of xs)for(const y of f===5?[41.51,43.24]:[41.6,43.4,45.2,47.0]){
     if(x===xs[3]&&y===(f===5?43.24:47))continue // clear turning bay
     set(x,y,2,true)
    }
    if(f===5)for(const x of [24,28,52,56])for(const y of [41.51,43.24])set(x,y,2,true)
   }
  }
  function door(x,y,w,a,mall=false){
   const doorStart195=buf.p.length/3
   at(x,y,a,()=>{
    for(let j of [-1,1]){
     box(j*(w*.5+.041),0,.014,.078,.159,2.61,trim)
    }
    dp.entries.push([x,y,w,a])
    if(active)C.portal195('cafe-'+f+'-'+x+'-'+y,x,y,h,w,a,2.56,mall?(a===PI?.305:.305):.128)
    box(0,0,2.56,w+.18,.183,.126,trim)
    panel(0,-.092,2.567,w+.18,0,.018,honey,0,1)
    // 5F exterior and interior decks meet at y=44. A single load-bearing
    // saddle crosses that joint for both garden doors, under the brass sill.
    if(!mall)C.exit(x,y+.15,h+2.784,'N')
    flat(0,0,.035,w,.168,bronze)
    if(mall){
     box(0,.002,2.685,w+.17,.267,.914,stone)
     box(0,-.158,3.32,w+.19,.184,.253,'#6B6E72')
     panel(0,-.176,3.291,w+.09,0,.029,trim)
     // Portal plaques use entrySign only.
    }
   })
   ;(buf.door195??=[]).push([doorStart195,buf.p.length/3])
  }
  function wallFinish(x,y,a,w){
   at(x,y,a,()=>{
    panel(0,0,.025,w,0,3.57,wall,f===6?7:f===4?17:0)
    if(f===5){
     panel(0,-.014,.022,w,0,1.093,'#7C9A7E')
     for(let z of [.057,.21,.991,1.11])box(0,-.025,z,w,.059,.035,z<1?'#6B8A6E':'#8FAB8F')
     detail(2,()=>{for(let j=-w*.5+.073;j<w*.5;j+=.60)panel(j,-.03,.21,.04,0,.815,'#8FAB8F')})
    }
    if(f===6)panel(0,-.012,.023,w,0,.897,white)
    if(f>5)box(0,-.022,f===6?.91:1.09,w,.028,f===6?.032:.08,f===6?gold:copper)
   })
  }
  function shell(){
   // Each bay has its own front line. Only the centre is set back on 6F.
   const mullions=[22.55,...Array.from({length:23},(_,k)=>40+1.5*(k-11)),57.45]
   dp.mullions=mullions
   for(const [lo,hi,y] of bays){
    const w=hi-lo,x=(lo+hi)/2
    const cuts=portals.filter(([p])=>p>lo&&p<hi)
    // 4·6층 서쪽 = 화장실 뒤벽: 유리·초록 기둥을 걷고 옆 창고 벽과 같은 돌벽(cinema/service.js westStore198)
    const wall26=lo===22.5&&(f===4||f===6)
    // 카페 유리벽 (광수 12/25 "그린 게 아니고 입체적으로"): 이 층은 틀이 앞뒤로 8 cm 나오고, 맑은 유리가 그 사이로 들어감.
    // 유리는 칸마다 따로(안이 보임). 아래층·바깥 모습의 창은 옛 판 그대로(안을 안 그리니까).
    function sheet26(a,b,z,H){
     if(b-a<.05)return
     if(!active){panel((a+b)/2,y,z,b-a,0,H,glass,13);return}
     const g26=C.box((a+b)/2,y,h+z,b-a,.02,H,C.glass('#F4FBF9',.11));g26.name='카페 유리벽 · 맑은 유리';g26.userData.wall18='S' // 벽 낮춰 보기에서 틀과 같이 낮아짐
     box((a+b)/2,y,z,b-a,.16,z<.5?.10:.06,sage,14)
     if(z<.5&&H>1.3){box((a+b)/2,y,1.0,b-a,.12,.055,sage,14);box((a+b)/2,y-.115,.0,b-a,.09,.13,stone);box((a+b)/2,y+.115,.0,b-a,.09,.13,stone)}
    }
    function pane(a,b){
     if(a>=b)return
     entryBand([a,b],[y-.046,y+.046])
     if(wall26)return
     dp.panes.push([a,b,y])
     // Split out the actual service opening. Glazing and frame do not run through it.
     if(f===4&&a>50){
      sheet26(a,51,.02,3.58)
      sheet26(51,54,.02,1.04)
      sheet26(51,54,2.17,1.43)
      sheet26(54,b,.02,3.58)
      for(const X of [51,54])box(X,y,1.06,.069,.18,1.13,sage,14)
      box(52.5,y,2.14,3.05,.16,.065,sage,14)
      box(52.5,y,1.02,3.12,.54,.061,oak,8)
     }else{
      sheet26(a,b,.02,3.58)
     }
    }
    let prev=lo
    for(const [cx,w] of cuts){pane(prev,cx-w/2);door(cx,y,w,0);prev=cx+w/2}
    pane(prev,hi)
    if(!wall26)for(const X of mullions)if(X>=lo&&X<=hi){
     const bottom=cuts.some(([p,d])=>abs(X-p)<d/2+.12)?2.69:f===4&&X>51&&X<54?2.17:.016
     box(X,y,bottom,active?.075:.065,active?.19:.142,3.6-bottom,sage,14)
    }
    if(!wall26){
     box(x,y,2.603,w,active?.18:.124,.078,sage,14)
     box(x,y,3.514,w,active?.19:.153,.086,sage,14)
    }
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    box(x,y-.19,3.594,w,.415,.253,stone)
    panel(x,y-.398,3.613,w-.008,0,.026,honey,0,2)
    buf=keep
   }
   if(!inside)return
   const wing=bays[0][2],edge=62-2.5/6
   function plates(fn){
    fn(22.5,29.55,wing,55.5)
    fn(25.5,29.55,55.5,58.5)
    fn(33.95,46.05,front,58.5)
    fn(50.45,57.5,wing,58.5)
    fn(25.5,55,58.5,62)
    fn(55,57.5,58.5,edge)
   }
   const corner=[[55,edge],[57.5,edge],[55,62]],wedge=(z,c,k=0)=>face(corner.map(([x,y])=>[x,y,z]),c,k)
   plates((x,X,y,Y)=>{
    if(f>4)box((x+X)/2,(y+Y)/2,-.884,X-x,Y-y,.883,stone)
    flat((x+X)/2,(y+Y)/2,.02,X-x,Y-y,floorColor,f===7?2:i+1)
   })
   wedge(.02,floorColor,f===7?2:i+1)
   if(f>4){wedge(-.884,stone);panel(56.25,(62+edge)/2,-.884,-2.5,62-edge,.904,stone)}
   for(const side of [-1,1]){
    const X=40+18.75*side,x=40+20*side,a=-side*half
    if(f>4){
     box(X,54,-.30,2.5,3,.305,stone)
     flat(X,54,.018,2.5,3,base,5)
     for(const t of [-1,1]){
      const y=54+t*1.46
      box(X,y,.025,2.5,.07,1.1,'#F4F1EA')
      box(X,y,1.134,2.5,.095,.066,bronze)
      panel(X,y-t*.037,1.088,2.5,0,.038,honey,0,2)
      flat(X+t*1.232,54,.019,.02,3,bronze)
     }
     C.exit(x-side*.149,54,h+2.781,side>0?'W':'E')
    }
    door(x,54,3,a,true)
    door(40+side*17.5,54,3,-a,true)
    C.exit(40+side*17.34,54,h+2.79,side>0?'W':'E')
    box(40+side*17.455,(52.5+wing)/2,.01,.09,52.5-wing,3.59,'#F4EFE4')
    wallFinish(40+side*17.403,(52.5+wing)/2,a,52.5-wing)
   }
   box(57.455,(55.5+edge)/2,.01,.09,edge-55.5,3.59,'#E9E3D6',19)
   wallFinish(57.403,(55.5+edge)/2,-half,edge-55.5)
   for(const [a,b] of [[25.5,38.2],[41.8,55]])box((a+b)/2,61.97,0,b-a,.083,3.6,'#F4EFE4')
   at(56.25,(62+edge)/2-.035,-Math.atan(1/6),()=>box(0,0,0,Math.hypot(2.5,62-edge),.083,3.6,'#F4EFE4'))
   door(40,62,3.6,PI,true)
   C.exit(40,61.844,h+2.785,'S')
   // The perpendicular returns belong to the fixed service doors. Tag
   // their complete faces so lowering the glass cannot pull down one corner.
   const coreReturns198=buf.p.length/3
   // Preserve the paired 1.8 m clear openings on the service and lift faces.
   for(const [u,b] of [[front,44.04],[45.96,56.24],[58.16,58.5]]){
    const a=Math.max(u,front)
    if(b<=a)continue
    const w=b-a,y=(a+b)/2
    wallFinish(45.991,y,-half,w)
    if(f===5){
     panel(34.007,y,.02,0,w,3.58,'#7C9A7E')
     for(let z of [.15,1.12,3.42])panel(34.009,y,z,0,w,.035,brass)
    }else{
     wallFinish(34.007,y,half,w)
     if(f===4)panel(34.014,y,.024,0,w,2.376,olive,9)
    }
   }
   ;(buf.door195??=[]).push([coreReturns198,buf.p.length/3])
   // One face per approach. All three share a dimensionally measured glyph.
   if(!exterior)C.layer('slice')
   for(const [x,y,a] of [[19.819,54,-half],[60.181,54,half],[40,62.19,PI],[40,61.84,0]]){
    const room=y===61.84,W=room?1.2:1.78,H=room?.17:.4,z=h+(room?3.064:2.966)
    const g=C.add(new T.Group(),true)
    g.name='테라스 · '+name;g.userData.wallSign197=true;g.userData.signYaw197=a
    if(exterior)farFascias1971.push(g)
    g.add(C.box(x-.032*sin(a),y+.032*cos(a),z-H/2,W+.035,.061,H+.033,brass,a))
    g.add(C.label('terrace1971-'+(room?'room':'front')+f,x,y,z,W,H,a,(ctx,w,v)=>glyph1971(ctx,room?'room':'front',name,0,0,w,v,W,H,room?.09:.30,accent,'#F4F0E8',f===7)))
    C.tally(room?'roomPlates195':'entryPlates195')
   }
   if(!exterior)C.layer('roof')
   ceiling()
   function ceiling(){
    const keep=buf
    if(active)buf=getBuffer('roofLid')
    const c=['#F3EEE4','#2C4134','#F6EEE3',plum][i]
    plates((a,b,u,v)=>{
     const x=(a+b)/2,y=(u+v)/2,w=b-a,d=v-u
     flat(x,y,3.6,w,d,c)
     if(f===7)box(x,y,3.615,w,d,exterior?.052:.345,stone)
     if(f<=5){
      for(let j=-14;j<=14;j++){
       const X=40+j*(f===4?2.4:1.2)
       if(X<=a||X>=b)continue
       if(f===4)box(X,y,3.30,.15,d,.30,oak,8)
       else{box(X,y,3.483,.1,d,.117,'#26392E');flat(X,y,3.481,.022,d,brass)}
      }
      if(f===5)for(let t=u+.12;t<v;t+=1.2){
       box(x,t,3.479,w,.092,.119,'#26392E')
       flat(x,t,3.477,w,.021,brass)
      }
     }
     if(f===6&&d>4)for(const t of [u+.33,v-.33]){
      box(x,t,3.423,w,.6,.174,'#EADFCF')
      flat(x,t+.31,3.511,w,.038,milk,0,1)
      detail(2,()=>{for(let l=a+.32;l<b-.26;l+=.60)face(ring(l,t,3.419,.30,10),'#F6EEE3')})
     }
    })
    flat(40,58.75,3.597,5.2,.5,c)
    wedge(3.6,c)
    if(f===7){wedge(3.96,stone);box(24,58.7,3.615,3,6.4,exterior?.052:.345,stone)}
    buf=keep
   }
  }
  function counter(...args){return routeFurniture('counter',draw_counter,args)}
  function draw_counter(x,y,w,d,body,top,band,k=0){
   dp.counters.push([x,y,x+w,y+d]);const xx=x+w*.5,yy=y+d*.5
   entryBand([x,x+w],[y,y+d])
   box(xx,yy,.043,w-.062,d-.09,.922,body,k)
   box(xx,yy,.071,w-.035,d-.054,.075,band)
   box(xx,yy,.958,w,d,.062,top,top===oak?8:0)
   panel(xx,y+.023,.913,w-.05,0,.035,band)
   panel(xx,y+.022,.152,w-.05,0,.017,shade,0,1)
   if(w<d){
    panel(x+w-.023,yy,.913,0,d-.05,.035,band)
    panel(x+w-.02,yy,.152,0,d-.05,.017,shade,0,1)
    for(let Y=y+.47;Y<y+d;Y+=.9)stain(x+w,Y,.72)
   }else for(let X=x+.47;X<x+w;X+=.9)stain(X,y,.72)
  }
  function cupRack(x,y,z,w,color){
   box(x,y,z,w,.32,.041,color)
   detail(2,()=>{
    panel(x,y-.166,z-.006,w-.06,0,.014,shade,0,1)
    // Group the service pieces by use. Allow clear space beside each tray.
    for(let j=x-w*.5+.172;j<x+w*.5-.133;j+=.283+rnd()*.099){
     const height=.141+.096*rnd(),s=z+.043,t=rnd(),glaze=f===4?(rnd()<.49?'#E6DCCB':clay):(rnd()<.49?white:pist)
     if(t<.23){
      turned(j,y,s,.069,height*.64,glaze,9,.098)
      turned(j,y,s+height*.64,.098,height*.36,glaze,9,.041)
      turned(j,y,s+height,.042,.052,glaze,9)
     }else if(t<.46){
      for(let q=0;q<3;q++)turned(j,y,s+.038*q,.093,.034,white,9,.123)
     }else if(t<.72){
      turned(j,y,s,.076,height,nut,8)
      turned(j,y,s+height,.082,.023,color===oak?oak:gold,8)
      panel(j,y-.077,s+height*.31,.086,0,.056,ivory)
     }else{
      for(let q of [-1,1]){
       turned(j+q*.068,y,s,.043,.104,white,8,.056)
       face(ring(j+q*.068,y,s+.105,.043,8),'#CFC2A8')
       if(q===1)turned(j+q*.068,y,s+.106,.042,.085,white,8,.055)
      }
     }
    }
   })
  }
  function coffee(x,y,z){
   box(x,y,z,.752,.431,.125,black);box(x,y+.12,z+.125,.715,.146,.26,trim)
   box(x,y,z+.37,.789,.449,.146,bronze)
   for(let k of [-1,0,1]){
    const X=x+k*.216
    turned(X,y-.075,z+.124,.066,.107,white,7,.075)
    line(X,y-.075,z+.29,X,y-.075,z+.372,.035,black)
    panel(X,y-.225,z+.413,.118,0,.037,honey,0,1)
   }
  }
  // 12/24 눈검사 4층 6번: 7층 식당가 에스프레소 기계(espresso(0), 추출구 둘)와 그라인더, 4층 매장 계산대의 계산 화면·카드기를 같은 치수로 옮김(새 모양 아님)
  function espresso26(x,y,z){
   const w=.73,H=.47,col='#225A4D',tin='#C6D4D5',ink='#252528',iv='#FFF6DF',steel='#8E9DA1'
   box(x,y,z,w,.484,.052,ink);box(x,y+.113,z+.052,w*.93,.209,.017,tin)
   box(x,y-.118,z+.049,w,.238,H-.06,col)
   box(x,y+.001,z+H-.163,w,.467,.166,col)
   box(x,y+.233,z+H-.15,w*.934,.025,.112,tin)
   for(const n of [-1,1]){
    const u=x+n*.1325
    turned(u,y+.112,z+H-.212,.059,.055,tin,10)
    turned(u,y+.113,z+.074,.042,.085,iv,10,.045)
    detail(2,()=>{
     line(u,y+.14,z+H-.19,u+.067,y+.284,z+H-.199,.012,ink)
     face(ring(u,y+.113,z+.16,.038,10),'#613826')
     for(let j=-2;j<3;j++)line(u+j*.027,y+.245,z+H-.092,u+j*.027,y+.258,z+H-.092,.009,j?iv:'#C33F25')
    })
   }
   detail(2,()=>{
    for(let k=0;k<9;k++)box(x+w*(k-4)/10,y+.113,z+.07,w/21,.17,.005,steel)
    line(x-w*.386,y+.159,z+H-.168,x-w*.42,y+.249,z+.13,.009,'#F1F9F7')
    for(const a of [-1,1]){box(x,y+a*.1855,z+H,w,.009,.026,tin);box(x+a*(w-.009)*.5,y,z+H,.009,.362,.026,tin)}
    for(let j=0;j<3;j++)turned(x+(j-1)*.101,y,z+H,.039,.08,iv,9,.026)
   })
  }
  function grinder26(x,y,z){
   const col='#225A4D',ink='#252528',steel='#8E9DA1'
   box(x,y,z,.194,.302,.044,ink)
   turned(x,y-.041,z+.044,.094,.287,col,12,.086)
   turned(x,y-.041,z+.331,.052,.133,'#553729',12,.108)
   turned(x,y-.041,z+.464,.113,.022,ink,11)
   box(x,y+.079,z+.197,.106,.114,.072,steel)
   detail(2,()=>{turned(x,y+.109,z+.136,.026,.065,'#C6D4D5',8,.037);box(x,y+.089,z+.086,.094,.028,.015,steel)})
  }
  function till26(x,y,z){
   const ink='#2B2D30'
   box(x,y,z,.328,.23,.022,ink);box(x,y+.016,z+.022,.052,.06,.105,ink)
   box(x,y+.011,z+.123,.342,.037,.215,ink)
   panel(x,y-.009,z+.144,-.31,0,.178,'#588881',0,1)
   panel(x,y+.031,z+.2185,.209,0,.027,brass)
   box(x+.262,y+.137,z,.132,.165,.063,'#333A3B')
   flat(x+.262,y+.108,z+.0634,.108,.071,'#83B5AC',0,1)
  }
  // ── 카페에서 메뉴를 실제로 만드는 시설 (광수 12/25). 필요한 것·메뉴별 표 = lab/gpt/in/카페_메뉴별_필요시설.md
  // 뒷벽(급수·배수가 지나는 창고 쪽 벽 x 34.02)에 붙인 조리대 한 줄. 칸 이름과 폭만 적으면 이어서 놓음. 앞 주문대와 사이 직원 길 0.9 m.
  const TIN26='#D5DDDD',STEEL26='#93A1A5',INK26='#2A2D30',PORC26='#F4F6F2'
  function clear26(x,y,z,w,d,H,o=.16){ // 맑은 유리·투명통
   if(!active)return
   C.box(ox+x*cs-y*sn,oy+x*sn+y*cs,h+z,w,d,H,C.glass('#F1FAF9',o),Math.atan2(sn,cs))
  }
  function tap26(x,y,z,c=STEEL26){ // 수전: 벽에서 앞으로 굽은 목
   turned(x,y,z,.026,.03,c,8);line(x,y,z,x,y,z+.27,.024,c);line(x,y,z+.27,x,y-.15,z+.27,.024,c);line(x,y-.15,z+.27,x,y-.15,z+.2,.022,c)
   line(x+.03,y,z+.06,x+.1,y-.02,z+.09,.016,c)
  }
  function works26(y0,D,items){
   const Z=.9,F=-D
   at(34.02,0,half,()=>{let u=y0
    for(const [k,w,opt]of items){
     const x=u+w/2,L=u,R=u+w,m=-D/2
     const body=c=>{box(x,m+.02,.1,w-.012,D-.05,Z-.14,c);box(x,m+.05,0,w-.03,D-.12,.1,INK26)}
     const top=(c=TIN26)=>box(x,m,Z-.04,w,D,.04,c)
     const doors=(n,c)=>{for(let j=0;j<n;j++){const X=L+w*(j+.5)/n;box(X,F+.036,.14,w/n-.03,.022,Z-.22,c);box(X+(j%2?-1:1)*(w/n/2-.055),F+.018,.5,.018,.02,.24,STEEL26)}}
     // 개수대: 상판을 구멍 둘레로만 깔고 속이 파인 통을 넣음
     const sink=holes=>{let a=L;const v0=F+.075,v1=-.13
      box(x,(F+v0)/2,Z-.04,w,v0-F,.04,TIN26);box(x,v1/2,Z-.04,w,-v1,.04,TIN26)
      for(const [q,r]of holes){box((a+q)/2,(v0+v1)/2,Z-.04,q-a,v1-v0,.04,TIN26);a=r
       flat((q+r)/2,(v0+v1)/2,Z-.2,r-q,v1-v0,STEEL26)
       panel(q,(v0+v1)/2,Z-.2,0,v1-v0,.2,'#B4C0C2');panel(r,(v0+v1)/2,Z-.2,0,v1-v0,.2,'#A6B3B6');panel((q+r)/2,v0,Z-.2,r-q,0,.2,'#9EABAE');panel((q+r)/2,v1,Z-.2,r-q,0,.2,'#BDC8CA')
       turned((q+r)/2,(v0+v1)/2,Z-.199,.028,.006,INK26,8);tap26((q+r)/2,-.07,Z)}
      box((a+R)/2,(v0+v1)/2,Z-.04,R-a,v1-v0,.04,TIN26)}
     box(x,-.012,Z,w,.024,.16,TIN26) // 물막이 등판
     if(k==='hand'){body(PORC26);doors(1,PORC26);sink([[L+.07,R-.07]])
      turned(L+.17,-.075,Z,.026,.11,'#7FC4D8',8,.022);turned(L+.17,-.075,Z+.11,.01,.04,PORC26,6);turned(L+.07,-.075,Z,.03,.12,'#7FB08A',8,.024);line(L+.07,-.075,Z+.12,L+.07,-.13,Z+.15,.012,INK26)
      box(R-.1,-.06,1.12,.16,.1,.12,PORC26);panel(R-.1,-.112,1.07,.1,0,.06,'#FFFFFF')
      C.text('손 씻는 곳',34.05,x,h+1.42,.4,.12,'E','#F4F2EE','#1F2A44')
     }else if(k==='sink2'){body(TIN26);doors(3,TIN26);sink(w>.8?[[L+.05,L+w*.32],[L+w*.36,L+w*.63]]:[[L+.05,R-.05]])
      if(w>.8){for(let j=0;j<6;j++)box(L+w*.7+j*w*.05,m,Z,.012,D-.2,.012,STEEL26)
       for(let j=0;j<4;j++)turned(L+w*.72+(j%2)*.12,m-.08+(j>1?.16:0),Z+.014,.038,.085,j%3?PORC26:'#C98A5E',9,.03)}
      turned(R-.07,-.09,Z,.034,.13,'#5BA3D0',8,.03);box(R-.07,-.1,Z+.13,.03,.07,.05,PORC26);for(let j=0;j<3;j++)box(R-.17,-.1,Z+j*.018,.13,.11,.016,['#F4F6F2','#8FC0A8','#F0D58A'][j]) // 소독 분무기 · 행주 세 장
     }else if(k==='wash'){body(TIN26);top();box(x,F+.03,.15,w-.05,.03,.5,'#C3CDCF');line(L+.09,F-.012,.6,R-.09,F-.012,.6,.016,STEEL26);box(x,F+.03,.69,w-.05,.03,.12,INK26)
      for(let j=0;j<3;j++)panel(L+.14+j*.07,F+.013,.735,.03,0,.03,j?'#E8C27A':'#69D39A',0,1)
      const n=w>.5?4:3;box(x,m,Z,w-.09,D-.16,.012,STEEL26) // 세척 바구니: 컵 엎어 둠
      for(let i=0;i<n;i++)for(let j=0;j<3;j++)turned(L+.1+(w-.2)*i/(n-1),F+.14+j*(D-.28)/2,Z+.014,.042,.09,(i+j)%3?PORC26:'#DDE9E8',9,.032)
      for(const s of [-1,1]){line(x-(w-.09)/2,m+s*(D-.16)/2,Z+.09,x+(w-.09)/2,m+s*(D-.16)/2,Z+.09,.01,'#4C7FA8');line(x+s*(w-.09)/2,m-(D-.16)/2,Z+.09,x+s*(w-.09)/2,m+(D-.16)/2,Z+.09,.01,'#4C7FA8')}
     }else if(k==='ice'){body(TIN26);for(let j=0;j<5;j++)box(x,F+.03,.17+j*.05,w-.12,.02,.022,INK26)
      box(x,-.08,Z-.04,w,.16,.04,TIN26);box(x,F+.03,Z-.04,w,.06,.04,TIN26);for(const s of [-1,1])box(x+s*(w/2-.02),m,Z-.04,.04,D,.04,TIN26)
      flat(x,m-.04,Z-.13,w-.06,D-.2,'#CFE6EE')
      const nx=Math.round((w-.1)/.075);for(let i=0;i<nx;i++)for(let j=0;j<4;j++)at(L+.07+i*.075,F+.1+j*.075,rnd()*1.4,()=>box(0,0,Z-.12+.02*rnd(),.055,.055,.055,(i+j)%3?'#EAF6FA':'#BFDDE8'))
      line(R-.12,m,Z-.03,R-.05,m+.12,Z+.05,.022,'#C9A26B')
      C.text('제빙기',34.05,x,h+1.2,.3,.11,'E','#F4F2EE','#1F2A44')
     }else if(k==='fridge'){body('#8E9B9E');top()
      const n=w>.8?2:1;for(let j=0;j<n;j++){const X=L+w*(j+.5)/n,W=w/n-.05
       panel(X,F+.034,.15,W,0,.62,'#DDEBEA',0,.6);for(let r=0;r<3;r++){box(X,F+.03,.17+r*.2,W-.02,.006,.012,STEEL26)
        for(let q=0;q<Math.floor(W/.09);q++)panel(X-W/2+.06+q*.09,F+.03,.19+r*.2,.065,0,.13,[['#F7F6EF','#6FA6C9'],['#E79A4A','#B84D3C'],['#EFE4CF','#87A96A']][r][q%2])}
       box(X-W/2,F+.02,.14,.024,.03,.66,TIN26);box(X+W/2,F+.02,.14,.024,.03,.66,TIN26);box(X,F+.02,.76,W,.03,.03,TIN26);line(X+W/2-.05,F-.006,.35,X+W/2-.05,F-.006,.65,.014,INK26)}
      // 위: 믹서기(블렌더) + 시럽 줄 + 우유 피처
      if(opt==='bar'){ // 셰이커·계량컵·레몬 짜개·도마와 칼·탄산수 꼭지
       turned(L+.09,m-.05,Z,.042,.16,'#C9D2D3',10,.05);turned(L+.09,m-.05,Z+.16,.05,.05,'#B4C0C2',10,.025);turned(L+.2,m-.08,Z,.026,.05,copper,8,.018)
       box(L+.38,m-.06,Z,.26,.18,.022,oak,8);box(L+.36,m-.06,Z+.022,.09,.07,.04,'#F0CF6E');turned(L+.44,m-.02,Z+.022,.032,.03,'#E8DFA6',9);line(L+.29,m-.12,Z+.026,L+.45,m-.13,Z+.026,.012,'#C9D2D3')
       turned(R-.08,-.13,Z,.05,.3,'#C9D2D3',10);line(R-.08,-.13,Z+.27,R-.08,-.27,Z+.27,.022,brass)
      }else{
       box(L+.16,-.2,Z,.17,.19,.14,INK26);turned(L+.16,-.2,Z+.14,.062,.21,'#CFE0E2',10,.08);turned(L+.16,-.2,Z+.35,.083,.03,INK26,10);turned(L+.16,-.2,Z+.145,.055,.1,'#E9B9A8',10,.066)
       const c5=['#C9803A','#7A3B22','#D9B86A','#A4553F','#8FA765','#E0C9A0'];const nB=Math.min(6,Math.floor((w-.42)/.085))
       for(let j=0;j<nB;j++){const X=L+.33+j*.085;turned(X,-.13,Z,.032,.2,c5[j%6],8);turned(X,-.13,Z+.2,.014,.07,PORC26,6);line(X,-.13,Z+.265,X,-.19,Z+.255,.01,PORC26)}
       turned(L+.36,F+.13,Z,.05,.11,TIN26,10,.04);turned(L+.49,F+.13,Z,.04,.09,TIN26,10,.033);if(w>.9)box(R-.2,F+.14,Z,.2,.14,.012,'#3B4246')
      }
     }else if(k==='water'){body(PORC26);doors(1,PORC26);top() // 정수기(찬물·뜨거운 물) + 물받이
      box(x,-.2,Z,w-.12,.26,.42,PORC26);panel(x,-.332,Z+.27,w-.2,0,.1,INK26);panel(x-.06,-.334,Z+.3,.04,0,.04,'#5BB8E8',0,1);panel(x+.06,-.334,Z+.3,.04,0,.04,'#F07A55',0,1)
      for(const s of [-1,1])line(x+s*.06,-.33,Z+.22,x+s*.06,-.37,Z+.17,.022,STEEL26);box(x,-.385,Z,w-.16,.1,.02,INK26);turned(x+.06,-.385,Z+.02,.038,.085,'#FFFFFF',9,.045)
     }else if(k==='waste'){body('#6B7A70');top('#6B7A70')
      const n=w>.4?3:2;for(let j=0;j<n;j++){const X=L+w*(j+.5)/n;turned(X,F+.16,Z,w/n*.4,.014,['#4C7FA8','#C98B3D','#5E8F5A'][j],12);turned(X,F+.16,Z+.014,w/n*.29,.002,INK26,12);panel(X,F+.018,.45,w/n-.05,0,.16,['#4C7FA8','#C98B3D','#5E8F5A'][j])}
      box(x,-.13,Z,.16,.15,.1,INK26);line(x-.08,-.13,Z+.105,x+.08,-.13,Z+.105,.026,'#7A5233') // 커피 찌꺼기 터는 통
     }else if(k==='tea'){body(opt||nut);doors(2,opt||nut);top(oak) // 차 통 여섯 + 유리 주전자 + 전기 물끓이개
      const cs6=['#8FA765','#C98B3D','#6E8FA0','#B25C48','#DDBF72','#7A5C86'];for(let j=0;j<6;j++){const X=L+.09+(w-.2)*j/6;turned(X,-.12,Z,.05,.15,cs6[j],10);turned(X,-.12,Z+.15,.052,.02,brass,10);panel(X,-.175,Z+.04,.06,0,.06,ivory)}
      turned(L+.17,F+.16,Z,.075,.02,INK26,12);turned(L+.17,F+.16,Z+.02,.07,.16,TIN26,12,.05);line(L+.24,F+.16,Z+.08,L+.33,F+.16,Z+.2,.02,TIN26);line(L+.1,F+.16,Z+.17,L+.1,F+.16,Z+.06,.018,INK26)
      if(w>.6){turned(R-.2,F+.16,Z,.06,.1,'#C98B3D',12,.075);turned(R-.2,F+.16,Z+.1,.05,.03,PORC26,12,.02);line(R-.13,F+.16,Z+.05,R-.06,F+.16,Z+.11,.016,PORC26)}
     }else if(k==='freezer'){body('#A9B6BA');top();box(x,F+.032,.14,w-.04,.03,.66,PORC26);line(L+.07,F-.004,.62,L+.07,F-.004,.76,.018,INK26);panel(x+.05,F+.013,.66,.12,0,.05,'#4FA7D8',0,1)
      C.text('냉동 생지',34.05,x,h+1.2,.36,.11,'E','#F4F2EE','#1F2A44')
      for(let j=0;j<2;j++)box(x,m-.02,Z+j*.06,w-.12,D-.2,.012,STEEL26);for(let i=0;i<3;i++)for(let j=0;j<2;j++)orb(L+.13+i*(w-.26)/2,F+.17+j*.15,Z+.09,.04,'#F1DDB4',0,7)
     }else if(k==='mixer'){body(TIN26);doors(1,TIN26);top()
      box(x,m,Z,.2,.32,.035,'#C5574A');box(x,-.15,Z+.035,.11,.1,.26,'#C5574A');box(x,m-.03,Z+.27,.14,.34,.12,'#C5574A');line(x,m-.09,Z+.27,x,m-.09,Z+.17,.03,TIN26);turned(x,m-.09,Z+.036,.07,.15,'#C9D4D5',12,.105);face(ring(x,m-.09,Z+.16,.09,12),'#FBF3E2')
     }else if(k==='oven'){body(TIN26);doors(2,TIN26);top()
      // 전기 컨벡션 오븐(불 없음, 위에 응축 배기 후드): 유리문 안에 굽는 판 두 장
      const W=w-.08;box(x,-.03,Z+.02,W,.05,.42,STEEL26);box(x,m+.02,Z+.02,W,D-.12,.03,STEEL26);box(x,m+.02,Z+.41,W,D-.12,.03,TIN26);for(const s of [-1,1])box(x+s*(W/2-.015),m+.02,Z+.02,.03,D-.12,.42,TIN26)
      box(R-.13,m+.02,Z+.05,.14,D-.12,.36,TIN26);for(let j=0;j<3;j++)turned(R-.13,F+.05,Z+.11+j*.1,.024,.03,INK26,8)
      panel(x-.07,-.07,Z+.05,W-.2,0,.36,'#F3A65A',0,1)
      for(let r=0;r<2;r++){box(x-.07,m+.02,Z+.12+r*.15,W-.2,D-.2,.01,INK26);for(let i=0;i<4;i++)orb(L+.14+i*(W-.32)/3,F+.14,Z+.15+r*.15,.038,'#D08A3F',0,7)}
      line(L+.07,F+.03,Z+.38,R-.24,F+.03,Z+.38,.02,INK26);clear26(x-.07,F+.075,Z+.05,W-.2,.012,.36,.14)
      box(x,m,Z+.44,W,D-.04,.09,STEEL26);for(let j=0;j<5;j++)box(L+.12+j*.12,m,Z+.53,.05,D-.16,.008,INK26)
     }else if(k==='prep'){body(TIN26);doors(2,TIN26);top()
      box(x-.05,m-.03,Z,w-.3,D-.18,.024,oak,8);at(x-.05,m-.02,.3,()=>{line(-.17,0,Z+.05,.17,0,Z+.05,.028,'#C9A26B')});for(let j=0;j<3;j++)orb(x-.2+j*.13,F+.12,Z+.045,.036,'#F1DDB4',0,7)
      turned(R-.09,-.16,Z,.055,.09,'#C9D4D5',10,.075);box(R-.1,F+.13,Z,.14,.16,.05,PORC26);panel(R-.1,F+.048,Z+.012,.08,0,.028,'#7FD6B0',0,1) // 볼 · 저울
     }else if(k==='stock'){box(x,-.01,0,w-.02,.02,1.75,STEEL26) // 열린 선반: 원두·컵·뚜껑·냅킨 상자
      for(const s of [-1,1])for(const v of [-.03,F+.03])box(x+s*(w/2-.02),v,0,.03,.03,1.75,STEEL26)
      for(let r=0;r<4;r++){const z=.12+r*.44;box(x,m,z,w-.03,D-.03,.022,TIN26)
       for(let j=0;j<4;j++){const X=L+.12+j*(w-.24)/3;if(r===1)for(let q=0;q<3;q++)turned(X,m,z+.022+q*.075,.045,.07,q%2?'#F7F3EA':'#EFE4CF',9,.055);else if(r===2)box(X,m,z+.022,.13,.2,.26,['#7A4A2C','#3D5B4B','#7A4A2C','#B98A4B'][j]);else box(X,m,z+.022,.15,.3,.2+.05*(j%2),['#C89E67','#B98B55'][j%2])}}
     }
     dp.shelves.push([34.02,x,half,w,k]);u=R
    }
    entryBand([34.02,34.02+D],[y0,u])
   })
  }
  // 위생·손 도구 걸이 (광수 12/25 "각 매대마다 조리도구·위생도구 다"): 앞치마·위생모·위생 장갑·손 소독제·타이머
  function rail26(a,b,z=1.52){
   at(34.02,0,half,()=>{
    box((a+b)/2,-.02,z,b-a,.03,.03,STEEL26)
    let u=a+.14;const wide=b-a>.9
    for(let j=0;j<(wide?3:1);j++){ // 앞치마
     const c=[accent,'#3B4A44','#8C6A43'][j%3];face([[u-.1,-.05,z-.02],[u+.1,-.05,z-.02],[u+.15,-.065,z-.5],[u-.15,-.065,z-.5]],c);line(u-.09,-.045,z,u,-.045,z+.08,.012,c);line(u+.09,-.045,z,u,-.045,z+.08,.012,c);panel(u,-.07,z-.36,.15,0,.1,'#F3EBDC');u+=.34}
    for(const [w,h,c,d]of wide?[[.2,.09,'#4C8FC0','#FFFFFF'],[.2,.09,'#F2F4F2','#DCE9E8'],[.09,.2,'#F2F4F2','#7FC4D8']]:[[.2,.09,'#4C8FC0','#FFFFFF']]){ // 장갑 상자 · 위생모 상자 · 손 소독제
     if(u+w>b)break;box(u+w/2,-.06,z-.02,w,.1,h,c);panel(u+w/2,-.112,z,w*.6,0,h*.45,d);u+=w+.05}
    turned(b-.05,-.05,z+.04,.035,.02,INK26,10)
   })
  }
  function hand26(x,y){ // 커피 손 도구: 탬퍼·고무 매트, 저울, 온도계 꽂은 우유 주전자, 숟가락 통
   at(x,y,half,()=>{
    box(-.13,0,1.02,.17,.2,.012,INK26);turned(-.13,0,1.032,.029,.02,'#C9D4D5',10);turned(-.13,0,1.052,.014,.06,'#7A5233',8,.02)
    box(.06,0,1.02,.13,.15,.026,INK26);panel(.06,.06,1.028,.07,0,.014,'#9FF0C0',0,1);turned(.06,-.015,1.046,.04,.09,TIN26,10,.034);line(.06,-.015,1.1,.085,-.015,1.24,.007,STEEL26);turned(.087,-.015,1.23,.018,.008,PORC26,8)
    turned(.2,0,1.02,.036,.1,PORC26,10);for(let j=0;j<4;j++)line(.2+.01*(j-1.5),0,1.08,.2+.024*(j-1.5),.02,1.2,.009,'#C9D4D5')
   })
  }
  // 주문대 위 기구(손님은 동쪽, 직원은 서쪽)
  function case26(x,y,w,kind){ // 유리 진열장: 받침·선반·뒤 미닫이, 안에 빵 또는 케이크
   at(x,y,half,()=>{
    box(0,0,1.02,w,.44,.05,TIN26);box(0,0,1.355,w,.44,.022,TIN26);box(0,0,1.205,w-.03,.3,.012,'#E6EEEE');panel(0,-.215,1.36,w-.03,0,.012,honey,0,1)
    for(const a of [-1,1])for(const b of [-1,1])box(a*(w/2-.01),b*.21,1.07,.02,.02,.29,brass)
    clear26(0,-.215,1.07,w-.03,.01,.285);for(const a of [-1,1])clear26(a*(w/2-.008),0,1.07,.01,.41,.285)
    for(let r=0;r<2;r++)for(let i=0;i<Math.floor(w/.15);i++){const X=-w/2+.1+i*.15,z=r?1.217:1.07,q=(i+r)%3
     if(kind==='빵'){if(q===0){orb(X,-.04,z+.04,.05,'#D69A50',0,8)}else if(q===1){box(X,-.04,z,.09,.07,.035,'#C98238');box(X,-.04,z+.035,.075,.055,.02,'#E5B56C')}else for(let m=-2;m<=2;m++)orb(X+m*.02,-.04+m*m*.005,z+.03,.032-.004*Math.abs(m),'#DFA052',0,6)}
     else{const c=['#F2B8BE','#C3D6A6','#F6EEDD'][q];turned(X,-.04,z,.058,.01,'#FFFFFF',12);turned(X,-.04,z+.01,.048,.03,'#F3DDB0',12);turned(X,-.04,z+.04,.048,.03,c,12);orb(X,-.04,z+.082,.018,q===1?'#7F9D4F':'#CF3E45',0,6)}}
   })
  }
  function drip26(x,y){ // 핸드드립: 나무 받침대에 드리퍼 셋, 유리 서버, 목 긴 주전자
   at(x,y,half,()=>{
    box(0,.03,1.02,.74,.24,.022,oak,8);box(0,.03,1.27,.74,.15,.024,oak,8);for(const a of [-1,1])box(a*.35,.03,1.04,.025,.13,.23,oak,8)
    for(const a of [-1,0,1]){const X=a*.22;turned(X,.03,1.25,.03,.09,PORC26,12,.072);turned(X,.03,1.338,.064,.004,'#5A3622',12);turned(X,.03,1.043,.055,.05,'#6B3E22',12,.06);turned(X,.03,1.093,.06,.05,'#DCE9E8',12,.04)}
    turned(.27,-.16,1.02,.055,.1,'#3D5B4B',12,.045);line(.32,-.16,1.05,.40,-.16,1.16,.014,'#3D5B4B');line(.2,-.16,1.12,.2,-.16,1.03,.014,INK26)
   })
  }
  function pickup26(x,y){ // 픽업대: 쟁반에 나갈 잔, 뚜껑·빨대·냅킨 통
   at(x,y,half,()=>{
    box(-.1,-.03,1.02,.42,.3,.02,'#8C6A43');for(const a of [-1,1]){turned(-.1+a*.1,-.03,1.04,.036,.11,PORC26,10,.045);turned(-.1+a*.1,-.03,1.15,.047,.014,INK26,10)}
    for(let j=0;j<3;j++){box(.26,-.12+j*.12,1.02,.1,.1,.1,INK26);if(j<2)for(let q=0;q<5;q++)line(.23+q*.015,-.12+j*.12,1.08,.225+q*.017,-.12+j*.12,1.22,.007,j?'#F7F3EA':'#C98B3D');else box(.26,.12,1.12,.08,.08,.03,'#FFFFFF')}
   })
  }
  function signFace(id,x,y,z,w,H,face,bg,ink,title,lines=[],size=.4,halo=false){
   const key='terrace198-'+f+'-'+id
   const o=C.label(key,x,y,h+z,w,H,face,(g,W,V)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,V)
    g.strokeStyle=ink;g.lineWidth=Math.max(1,V*.012)
    g.strokeRect(4,4,W-8,V-8)
    const r=Math.min(V*.33,W*.148)
    g.save();g.translate(r*1.32,lines.length&&V>W?.17*V:.5*V);g.scale(r,r)
    g.lineWidth=.076;g.beginPath()
    if(f===5){
     g.moveTo(0,.58);g.lineTo(-.79,.28);g.lineTo(-.79,-.38);g.lineTo(0,-.07);g.lineTo(.79,-.38);g.lineTo(.79,.28);g.lineTo(0,.58);g.lineTo(0,-.07)
     g.ellipse(.175,-.48,.13,.34,.69,0,TAU)
    }else if(f===6){
     g.moveTo(-.76,.36);g.lineTo(.69,.36);g.lineTo(.69,-.37);g.lineTo(-.76,-.08);g.closePath()
     g.moveTo(-.76,.13);g.lineTo(.69,.13);g.moveTo(.12,.36);g.lineTo(.12,-.46)
     for(let v of [-1,1])g.ellipse(.12+v*.17,-.52,.22,.12,.61*v,0,TAU)
    }else{
     g.arc(-.1,-.10,.59,PI,TAU);g.closePath()
     if(f===4){g.moveTo(-.78,.48);g.bezierCurveTo(-.74,-.24,.64,-.24,.69,.48);g.closePath()}
     else{g.moveTo(-.20,-.22);g.lineTo(.84,-.22);g.lineTo(.32,.29);g.closePath();g.moveTo(.32,.29);g.lineTo(.32,.8);g.moveTo(.08,.8);g.lineTo(.56,.8)}
    }
    g.stroke();g.restore()
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    if(halo){g.shadowColor='rgba(227,155,79,.5)';g.shadowBlur=3;g.fillStyle='#F6B97A'}
    const left=r*2.5
    g.font='700 '+Math.round(V*size)+'px Pretendard,"Malgun Gothic",sans-serif'
    g.fillText(title,(left+W)*.5,V*(lines.length?.21:.52),W-left-10)
    if(halo){g.shadowColor='transparent';g.shadowBlur=0;g.fillText(title,(left+W)*.5,V*.52,W-left-10)}
    const high=V*.56/Math.max(1,lines.length)
    g.font='500 '+Math.round(high*.73)+'px Pretendard,"Malgun Gothic",sans-serif'
    lines.forEach((line,j)=>g.fillText(line,W*.5,V*.354+(j+.5)*high,W*.88))
   })
   o.userData.signYaw197=face11[face]
   return o
  }
  function menu(id,x,y,z,w,H,bg,ink,items,face='E'){
   dp.menus.push([id,x,y,z,w,H,face])
   const a=face11[face]
   at(x,y,a,()=>box(0,.022,z-H/2-.029,w+.054,.04,H+.058,[oak,brass,gold,copper][i]))
   if(window.R19Art?.has(id))C.add(R19Art.plane(null,id,x,h+z,-y,w,H,a),true)
   else signFace(id,x,y,z,w,H,face,bg,ink,name,items,.17)
  }
  function poster(x,y,face){
   const a=face11[face],id=f+'F_테라스카페_포스터'
   at(x,y,a,()=>box(0,.018,1.261,.79,.034,1.38,trim))
   if(window.R19Art?.has(id))C.add(R19Art.plane(null,id,x,h+1.952,-y,.727,1.302,a),true)
   else C.media?.('S-CAFE'+f,x,y,h+1.952,.727,1.302,face)
  }
  function niche(x,y,a){
   at(x,y,a,()=>{
    const pts=[[.3,-.014,.87]]
    for(let j=0;j<=12;j++)pts.push([.30*cos(j*PI/12),-.014,1.47+.3*sin(j*PI/12)])
    pts.push([-.3,-.014,.87]);face(pts,'#DCCDB5')
    box(0,-.111,.82,.617,.222,.05,cream)
    turned(0,-.108,.871,.068,.175,'#E6DCCB',10,.115)
    turned(0,-.108,1.046,.115,.112,clay,10,.051)
    turned(0,-.108,1.158,.048,.046,'#CFC2A8',10,.062)
    panel(0,-.031,1.691,.156,0,.016,milk,0,1)
   })
  }
  function queue(y,d){
   if(f===4){
    flat(35.975,y+d/2,.027,4.05,d,'#E9DCC8')
    detail(2,()=>{
     for(let x=34;x<38;x+=.4)flat(x,y+d/2,.029,.004,d,'#D6C7AE')
     for(let v=y;v<y+d;v+=.4)flat(35.975,v,.029,4.05,.004,'#D6C7AE')
    })
   }
   flat(37.15,y+d/2,.031,.036,d,bronze)
   for(let v=y+.3;v<y+d;v+=1.88){
    turned(37.15,v,.032,.096,.042,bronze,8)
    line(37.15,v,.064,37.15,v,.84,.02,brass)
    turned(37.15,v,.823,.031,.033,brass,8)
    if(v+1.88<y+d)panel(37.15,v+.94,.77,0,1.88,.05,trim)
   }
  }
  function market(){
   // Pairs of tables share a chair-back line. Retain the transverse route to R12-W.
   for(const x of [43.01,44.82])for(const y of [42.56,47.19,49.14,51.97,53.92])four(x,y)
   for(const y of [43.97,45.92,48.61,50.56,53.22,55.17])four(38.04,y)
   for(const y of [51.91,53.86,55.81])four(35.88,y)
   four(43.01,56.72)
   // 12/24 눈검사 4층 7번: 창가 바 의자 뒤 틈 0.78 → 1.06 m. 바 의자를 상판 쪽으로 0.13, 긴 의자 0.15·낮은 탁자 0.13 북쪽으로(식탁 줄은 동쪽 문 앞 띠에 걸려 못 옮김, 탁자 뒤 길 1.03 m)
   for(const x of [51.96,55.03])for(const y of [45.91,47.78,49.65,51.52])four(x,y)
   couch(54.27,42.99,0,6,4.02)
   for(const x of [52.94,54.27,55.60])table(x,43.69,.34,.475,true,false,true)
   for(const [x,y] of [[36.5,41],[43.5,41],[56.8,50.25],[56.8,46]])plant(x,y,0,.235,2.24,olive,true)
   for(const y of [43,46,49]){
    niche(57.386,y,-half)
    niche(29.483,y===43?55.96:y===46?56.96:57.96,-half)
   }
   queue(42,8.2)
   counter(35.45,42,.70,8.16,olive,oak,'#6F7C3B',9)
   works26(42.02,.53,[['hand',.4],['sink2',1.0],['wash',.58]])
   works26(46.03,.53,[['waste',.42],['ice',.48],['fridge',1.1,'milk'],['water',.42],['tea',.62,olive],['freezer',.55],['oven',.73]])
   rail26(42.45,43.98);hand26(35.8,49.2);pickup26(35.8,49.75)
   counter(50.6,40.3,6.7,.7,olive,oak,'#6F7C3B',9)
   for(let j=0;j<7;j++){
    stool(51.05+j*.965,41.38,PI)
    pendant(35.8,42.6+j*1.2,2.12) // 12/24 5번: 줄 서는 자리 위(36.4)에 매달려 위에서 보면 바 의자처럼 보이던 등을 바 상판 위로
   }
   for(const x of [52.6,55.4])pendant(x,40.91,2.16)
   for(let j=-1;j<=1;j++)at(35.8,45.5+j,half,()=>{
    const cx=0
    box(cx,0,1.02,.896,.57,.029,nut,8)
    for(let d of [-1,1]){
     box(cx+d*.436,0,1.048,.024,.566,.024,oak,8)
     box(cx,0+d*.269,1.048,.853,.024,.024,oak,8)
    }
    detail(2,()=>{
     for(let k=-1;k<=1;k++)for(let r of [-1,1]){
      let X=cx+k*.261,Y=0+r*.119
      if(j<0){
       for(let m=-3;m<=3;m++)orb(X+m*.027,Y+m*m*.006,1.071+.018*(1-Math.abs(m)/3),.045-.0028*m*m,m%2?'#bb652c':'#e9a457',0,7)
      }else if(j===0){
       turned(X,Y,1.049,.069,.036,'#b86b31',10,.081)
       turned(X,Y,1.085,.073,.009,'#ffe3aa',10)
       for(let m=0;m<7;m++)orb(X+cos(m*.898)*.042,Y+sin(m*.898)*.042,1.104,.018,(m+k)%3?'#a3313b':'#4a3042',0,5)
      }else{
       turned(X,Y,1.049,.058,.069,'#804835',9,.072)
       turned(X,Y,1.118,.074,.028,'#bf8359',9,.06)
       for(let m=0;m<3;m++)orb(X+cos(m*2.094)*.034,Y+sin(m*2.094)*.034,1.144,.012,'#532e24',0,5)
      }
     }
    })
   })
   // 12/24 눈검사 4층 6번: 작은 상자 기계 대신 에스프레소 기계+그라인더 2벌(직원 쪽을 봄), 바 남쪽 끝(데크 문·테이크아웃 표지 옆)에 계산 화면·카드기(카드기는 손님 쪽)
   for(const y of [43.15,48.3])at(35.78,y,half,()=>{espresso26(0,0,1.022);grinder26(.56,.03,1.022)})
   at(35.8,42.4,-half,()=>till26(-.1,0,1.022))
   // Recess the shelving behind the service finish. The clear staff route extends to the counter.
   for(const y of [47.5,49.5])at(34.028,y,half,()=>{
    for(const z of [1.01,1.406,2.628,3.014]){
     box(0,-.021,z,1.96,.042,.04,oak)
     for(let j=-4;j<=4;j++){
      const x=j*.203
      face([[x-.049,-.021,z+.041],[x+.049,-.021,z+.041],[x+.077,-.021,z+.191],[x-.077,-.021,z+.191]],j%3?white:clay)
      panel(x,-.023,z+.169,.144,0,.012,gold)
     }
    }
    for(const j of [-1,1])box(j*.976,0,1.026,.038,.045,1.731,oak)
   })
   // 12/24 광수: 장애인 화장실 칸을 계단실 모서리로 붙이고 문은 북쪽 복도로. 칸 등 벽 앞 = 그릇 선반, 동쪽 벽 = 화분 모음(길 2.8 m 남김)
   counter(50.78,55.72,1.9,.38,olive,oak,'#6F7C3B',9)
   cupRack(51.73,55.9,1.021,1.7,oak)
   C.text('장애인 화장실 →',52.1,56.09,h+2.42,1.2,.2,'S','#F4F2EE','#1F2A44')
   for(const y of [56.6,58.1])plant(56.85,y,0,.235,2.24,olive,true)
   plant(56.1,57.35,0,.22,.7,olive)
   plant(53.2,55.95,0,.2,.6,olive)
   menu('4F_마당라운지_메뉴판',34.098,47.2,2.2,2.4,.6,'#2B2E2A',cream,['아메리카노 4,500  ·  라떼 5,000  ·  플랫화이트 5,500','유자차 5,000  ·  보리차 4,000  ·  크루아상 3,800  ·  과일 타르트 6,500'])
   // 12/24 눈검사 4층 4번: 직원 자리가 없는 남동 창가에 붙어 있던 '테이크아웃' 표지·메뉴판을 바 남쪽 끝 앞 유리(데크 문 바로 서쪽)로 옮김
   menu('4F_마당라운지_테이크아웃',34.75,39.862,1.86,1.2,.512,clay,cream,['아메리카노 4,500  ·  라떼 5,000','유자차 5,000  ·  보리차 4,000'],'S')
   signFace('takeout',36.25,39.835,2.46,1.2,.4,'S',clay,cream,'테이크아웃')
   signFace('main',40,39.834,2.69,2.4,.48,'S',cream,clay,name)
   poster(50.557,52,'E')
   // 12/24 눈검사 4층 3번: 북쪽 입구 안 빈 띠(지나는 길이라 자리는 못 둠) — 입구 양옆 큰 화분, 북쪽 벽에 벽감·낮은 화분(길 2.8 m 넘게 남김)
   for(const x of [37.7,42.3])plant(x,61.42,0,.235,2.24,olive,true)
   for(const x of [31.5,34.5,45.5,48.5])niche(x,61.925,0)
   for(const x of [30,33,36,44,47,50])plant(x,61.5,0,.2,.62,olive)
   plant(28.2,61.42,0,.235,2.24,olive,true)
   views[f]=[...PLAN.world(38,46,h+1.4),-.41,.314,8.8]
  }
  function library(){
   // 광수 12/25 "왜 이렇게 어둡고": 거의 검은 갈색(#4A3020) 가구 → 밝은 참나무. 책장도 같은 나무
   const nut=OAK26
   // Reading rooms flank the garden entrances. Keep both bridge approaches clear.
   for(const x of [23.94,28.1])for(const y of [45.5,47.39,49.63,51.52])four(x,y)
   for(let j=0;j<4;j++)chair(25.96,47.54+j*1.23,-half,false,true)
   for(const x of [52.04,54.35])for(const y of [46.7,48.62,51.15])four(x,y)
   for(const x of [42.46,44.81])for(const y of [47.22,49.15,51.92])four(x,y)
   four(42.46,53.85)
   const tx=38.0,ty=51.7 // 주문대 뒤에 조리대 한 줄이 들어가 줄 자리를 비켜 줌
   box(tx,ty,.69,.9,7.16,.086,nut,8);report.tables++
   dp.tables.push([tx,ty,.9,7.16])
   for(const v of [ty-3.28,ty,ty+3.28])for(const j of [-1,1])box(tx+j*.33,v,.016,.113,.113,.676,nut)
   for(let j=-3;j<=3;j++){
    chair(tx-.73,ty+j,-half);chair(tx+.73,ty+j,half)
    if(j%2===0)detail(2,()=>box(tx-.19,ty+j,.78,.241,.356,.039,ivory))
   }
   for(const j of [-1,0,1])tableLamp(tx,ty+j*2.5,.779,true)
   // 12/24 눈검사: 주문대를 벽 쪽으로 0.3 m 붙임(긴 책상 의자 등과 주문대 사이 0.85 → 1.15 m, 줄 설 자리). 직원 자리는 0.8 m 남음
   counter(35.42,47,.58,8,forest,nut,brass)
   // 주문(남) → 핸드드립 → 에스프레소 → 픽업(북). 뒤 조리대 = works26
   case26(35.71,48.55,.9,'빵')
   for(const y of [49.75,50.75])drip26(35.71,y)
   for(const y of [52.4])at(35.70,y,half,()=>{espresso26(0,0,1.022);grinder26(.56,.03,1.022)})
   pickup26(35.71,54.5);hand26(35.71,53.6);rail26(46.5,47.45);rail26(52.9,54.3)
   works26(46.05,.5,[['hand',.42],['sink2',1.2],['wash',.6],['waste',.45],['ice',.5],['fridge',1.2,'milk'],['water',.45],['tea',.9,OAK26],['freezer',.6],['mixer',.55],['oven',.8],['prep',.8],['stock',.75]])
   for(const y of [47.6,49.4,51.2,53,54.6])pendant(35.71,y,2.2)
   // 식탁마다 위에서 내려오는 따뜻한 빛
   for(const [x,y] of [[23.94,46.4],[28.1,46.4],[23.94,50.6],[28.1,50.6],[52.04,47.6],[54.35,47.6],[53.2,51.1],[42.46,48.2],[44.81,48.2],[43.6,52.4],[tx,ty-2.4],[tx,ty],[tx,ty+2.4]])pendant(x,y,2.35)
   // 주문 · 픽업 글씨(뒷벽)와 반납대(남쪽 유리 앞, 직원 문을 피함. 그릇 선반은 4층 것 다시 씀)
   C.text('주문',34.062,47.75,h+1.95,.62,.24,'E','#EDE3CF','#2F4A3A')
   C.text('픽업',34.062,54.25,h+1.95,.62,.24,'E','#EDE3CF','#2F4A3A')
   counter(35.25,44.74,1.4,.45,nut,nut,brass)
   cupRack(35.95,44.965,1.021,1.2,nut)
   // Free-standing return sign in Fable24.
   // Wall bar. The return folds upward beyond y=58.5 so the north aisle stays clear.
   function bar(a,b,r=57.3){
    const x=(r+56.6)/2
    box(x,(a+b)/2,.972,r-56.6,b-a,.068,nut,8)
    panel(56.606,(a+b)/2,.949,0,b-a,.023,brass)
    for(let y=a+.16;y<b;y+=1.88)line(r,y,.48,56.66,y,.967,.027,brass)
   }
   bar(45,52);bar(56,57.7);bar(57.7,58.3,57.03);bar(58.3,58.5)
   box(57.354,59.25,1.032,.048,1.5,.7,nut,8)
   for(let j=0;j<7;j++)stool(56.058,45.48+j*1.003,-half)
   for(let y of [56.36,57.19,58.02])stool(56.058,y,-half)
   for(let y of [46,48,50,57,58.5,59.7]){
    const z=y>58?2.21:1.044
    if(y>58)line(57.39,y,z,56.95,y,z,.04,brass)
    tableLamp(56.95,y,z,true)
   }
   for(const x of [24,27.4,37,43,52.6,56]){
    line(x,44.61,2.521,x,44.61,3.6,.011,trim)
    plant(x,44.61,2.405,.227,.596,'#3F6B35')
   }
   for(const x of [38.2,41.8])plant(x,44.8,0,.245,1.32,'#2F5A2A')
   // 책장 (광수 12/25 "책들이 다 그림 같고"): 책 한 권 한 권이 입체. 두께·키·깊이가 다르고 앞뒤로 들쭉날쭉, 몇 권은 기울고 눕고 표지가 앞을 봄.
   // 그리기 2번(표지 하나·종이와 금띠 하나), 가까이·멀리 같은 책. 선반 안쪽은 책보다 4~8 cm 깊어 보임.
   const inks=['#8E3B35','#3F6A50','#C79B58','#EFE4CF','#4C6286','#7C6650','#DFCAAA','#A9583A','#6E8FA0','#B9C2A0','#D9A9A0','#54465E'],V=[]
   let covers=0
   const titles=['초록의 시간','작은 숲 일기','비 오는 오후의 정원','고양이와 차 한잔']
   function stack(x,y,a,w,baseRow=0,offset=0,open=false){
    dp.shelves.push([x,y,a,w,baseRow])
    const z0=.193+baseRow*.35,u=cos(a),v=sin(a),bays=Math.ceil(w/1.22)
    const point=(l,d,z)=>[x+l*u-d*v,h+z,-y-l*v-d*u]
    const put=(l,d,z,W,H,D,ink,tilt=0,face=false)=>V.push([point(l,d,z),a,W,H,D,ink,tilt,face])
    at(x,y,a,()=>{
     box(w/2,.245,z0-.17,w,.018,3.395-z0+.17,nut,16)
     box(w/2,.1,3.35,w,.3,.05,nut,16)
     panel(w/2,-.056,3.213,w,0,.037,honey,0,1)
     panel(w/2,-.056,z0-.008,w,0,.028,honey,0,1)
     for(let j=0;j<=bays;j++)box(w*j/bays,.1,z0-.17,.035,.3,3.56-z0,nut,16)
     for(let row=baseRow;row<9;row++){
      const z=.193+row*.35,s=z+.038
      box(w/2,.1,z,w,.29,.038,nut,16)
      panel(w/2,.232,z+.045,w,0,.3,'#E9CFA4',0,0) // 선반 안 간접등을 받는 밝은 뒤판
      for(let j=0;j<bays;j++){
       let t=w*j/bays+.022;const end=w*(j+1)/bays-.022
       while(end-t>.026){
        const q=rnd(),left=end-t
        if(q<.05&&left>.3){ // 눕혀 쌓은 책
         let up=s,n=3+Math.floor(rnd()*3)
         for(let k=0;k<n;k++){const T=.026+.02*rnd(),W=.19+.05*rnd();put(t+.125,.095+.02*rnd(),up+T/2,W,T,.15+.02*rnd(),inks[Math.floor(inks.length*rnd())],0,'flat');up+=T+.001}
         t+=.262
        }else if(q<.085&&left>.2){ // 표지가 앞을 보게 세운 책
         const H=.23+.04*rnd();put(t+.09,.03,s+H/2,.165,H,.028,inks[Math.floor(inks.length*rnd())],0,'front');t+=.19
        }else if(q<.13&&left>.22){ // 기운 책 두세 권
         const n=2+Math.floor(rnd()*2),lean=.16+.1*rnd(),H=.22+.03*rnd()
         for(let k=0;k<n;k++){const W=.028+.012*rnd();put(t+.055+k*.044,.03+.075,s+H/2+.004,W,H,.15,inks[Math.floor(inks.length*rnd())],lean);}
         t+=.09+n*.044
        }else{ // 같은 전집 2~5권 또는 낱권
         const set=rnd()<.45?2+Math.floor(rnd()*4):1,W0=.024+.032*rnd(),H0=.185+.1*rnd(),D0=.125+.05*rnd(),ink0=inks[Math.floor(inks.length*rnd())]
         for(let k=0;k<set&&end-t>W0+.003;k++){
          const front=.004+(set>1?.012:.05)*rnd();put(t+W0/2,front+D0/2,s+H0/2,W0,H0,D0,ink0);t+=W0+.0025
         }
         if(end-t<=W0+.003&&end-t>.03){const W=end-t-.006,H=.2+.06*rnd();put(t+W/2,.02+.07,s+H/2,W,H,.14,inks[Math.floor(inks.length*rnd())]);t=end}
         if(rnd()<.05)t+=.05
        }
       }
      }
     }
     if(open)for(let j=0;j<6;j++){
      const t=(j+.5)*w/6,id=covers++,ink=['#8E3B35','#3F6A50','#C79B58','#EFE4CF','#4C6286'][id%5]
      box(t,-.065,1.281,.15,.042,.22,ink)
      C.text(titles[id%4],x+t,y-.089,h+1.39,.138,.054,'S',id%5===3?forest:ivory,ink)
     }
    })
   }
   stack(34.2,56.60,0,.95,8);stack(35.15,56.60,0,2.45,0,0,true)
   stack(42.4,56.60,0,1.42,0,0,true);stack(43.82,56.60,0,1.98,8)
   // 동쪽 책장: 승강기 통로 뒷벽으로 열리던 두 짝 문을 없애고(cinema/service.js core) 책장을 이어 붙임. 소화전함 위만 위쪽 세 칸
   stack(50.723,46,half,5.07,0);stack(50.723,51.07,half,1.43,6)
   stack(50.723,52.5,half,4.5,0)
   stack(37.6,57.12,PI,2.45,0);stack(43.82,57.12,PI,1.42,0) // 북쪽 문으로 들어와 보이는 등 맞댄 책장
   report.books195={count:V.length,covers,bypass:1.8,depth:.29,visible:V.length}
   if(active){
    const pick=(quads,col)=>{const p=[],c=[],ix=[];quads.forEach(([v,k],i)=>{v.forEach((q,j)=>{p.push(...q);const s=Array.isArray(k)?k[j]:k;c.push(s*col[0],s*col[1],s*col[2])});ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)})
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
    const e=.5,m=.502,cover=pick([ // 앞(책등) · 윗면 · 두 옆면. 뒤·밑은 안 보여서 안 그림
      [[[-e,-e,e],[e,-e,e],[e,e,e],[-e,e,e]],[.88,.88,1.04,1.04]],[[[-e,e,e],[e,e,e],[e,e,-e],[-e,e,-e]],.92],
      [[[e,-e,e],[e,-e,-e],[e,e,-e],[e,e,e]],.6],[[[-e,-e,-e],[-e,-e,e],[-e,e,e],[-e,e,-e]],.7]],[1,1,1])
    const cream=linear11('#F3E8D0').toArray(),gilt=linear11('#E6C77E').toArray()
    const paper=pick([[[[-.4,m,.46],[.4,m,.46],[.4,m,-.5],[-.4,m,-.5]],.95]],cream),bands=pick([.80].map(z=>[[[-e,z-.5,.503],[e,z-.5,.503],[e,z-.47,.503],[-e,z-.47,.503]],1]),gilt)
    const mats=[]
    const lay=(g,list,name,tint)=>{const mt=new T.MeshBasicMaterial({vertexColors:true});mats.push(mt)
     const o=new T.InstancedMesh(g,mt,list.length);o.name=name;o.frustumCulled=false
     const q=new T.Matrix4(),r=new T.Matrix4()
     list.forEach(([p,a,w,H,d,c,tilt],i)=>{q.makeRotationY(a);if(tilt)q.multiply(r.makeRotationZ(-tilt));q.scale(new T.Vector3(w,H,d));q.setPosition(...p);o.setMatrixAt(i,q);if(tint)o.setColorAt(i,linear11(c))})
     C.add(o,true);return o}
    lay(cover,V,'5F · 책 표지',true);lay(paper,V.filter(v=>!v[7]),'5F · 책 종이');lay(bands,V.filter(v=>v[7]!=='flat'),'5F · 책등 금띠')
    books26.push(n=>{for(const m of mats)m.color.setScalar(1-.42*n)})
   }
   for(const [x,y,a] of [[43.54,56.4,0],[50.91,56.6,half]])at(x,y,a,()=>{
    for(let t of [-1,1])line(t*.208,0,.035,t*.208,.142,3.18,.036,brass)
    for(let n=0;n<11;n++)line(-.209,n*.012,.211+n*.264,.209,n*.012,.211+n*.264,.027,oak)
   })
   menu('5F_책정원_메뉴판',34.058,50.4,2.2,1.6,.682,forest,brass,['핸드드립 5,500  ·  밀크티 6,000','허브차 5,000  ·  스콘 4,000'])
   signFace('main',40,43.811,2.65,1.8,.45,'S',forest,brass,name)
   views[f]=[...PLAN.world(40,51,h+1.41),-.27,.254,8.1]
  }
  function booth(...args){return routeFurniture('booth',draw_booth,args)}
  function draw_booth(x,y,a){
   const pt=t=>[x+cos(t+a)*.746,y+sin(t+a)*.746]
   for(let k=0;k<4;k++){
    const b=.197+k*(PI-.394)/3
    addSeat(...pt(b),b+a+half,.458,'booth',false)
   }
   at(x,y,a,()=>{
    const arc=(t,r,z)=>[cos(t)*r,sin(t)*r,z]
    function arcSeat(count){
     for(let j=0;j<count;j++){
      const t=j*PI/count,s=(j+1)*PI/count
      face([arc(t,.55,.46),arc(t,1,.46),arc(s,1,.46),arc(s,.55,.46)],pist)
      face([arc(t,.55,.05),arc(t,.55,.46),arc(s,.55,.46),arc(s,.55,.05)],'#A9C094')
      face([arc(t,.94,.46),arc(t,1.01,1.087),arc(s,1.01,1.087),arc(s,.94,.46)],j%2?'#A9C094':pist)
      if(mode===2){
       face([arc(t,1.01,1.087),arc(t,1.07,1.087),arc(s,1.07,1.087),arc(s,1.01,1.087)],pist)
       face([arc(t,1.07,1.087),arc(t,1.03,.055),arc(s,1.03,.055),arc(s,1.07,1.087)],pist)
       line(...arc(t,.937,.462),...arc(t,1.005,1.09),.006,'#A9C094')
      }
      stain(.78*cos(t),.78*sin(t),.56)
     }
    }
    detail(0,()=>arcSeat(6));detail(2,()=>arcSeat(18))
    detail(2,()=>{
     for(let q of [-1,1]){
      box(q*.78,.336,.465,.307,.131,.278,rose)
      panel(q*.78,.267,.477,.038,0,.244,ivory)
      panel(q*.78,.266,.588,.306,0,.037,ivory)
     }
    })
   })
   table(x,y,.446,.719)

  }
  function orchid(x,y,z){
   detail(2,()=>{
    turned(x,y,z,.063,.116,white,9,.086)
    for(let j of [-1,1]){
     const t=z+.313+.035*j
     line(x,y,z+.11,x+j*.067,y,t,.007,olive)
     for(let q=0;q<5;q++)orb(x+j*.067+.032*cos(q*TAU/5),y,t+.032*sin(q*TAU/5),.029,white,0,5)
     orb(x+j*.067,y-.025,t,.02,gold,0,4)
    }
   })
  }
  function dessert(){
   let seq=0
   for(const x of [38.10,42.53,44.81])for(const y of [49.32,51.26,53.36,55.27]){
    four(x,y)
    if(seq++%5===0)orchid(x,y,.744)
   }
   for(const y of [41.48,43.87]){
    booth(51.78,y,half)
    four(54.27,y)
   }
   for(const x of [52.08,54.92])set(x,51.18,2,false,half)
   queue(50.5,5.2)
   counter(35.44,50.5,.70,5.2,pist,white,gold,7)
   works26(50.0,.52,[['waste',.4],['ice',.4],['wash',.6],['sink2',1.0],['fridge',1.05,'milk'],['freezer',.45],['mixer',.45],['oven',.6],['hand',.35]])
   // 주문(북) → 케이크 진열 → 커피 → 픽업(남)
   at(35.79,55.25,-half,()=>till26(0,0,1.022));case26(35.79,54.25,1.2,'케이크')
   box(35.79,53.1,1.02,.36,.5,.02,'#EFE4DA');turned(35.79,53.1,1.04,.05,.05,TIN26,10);turned(35.79,53.1,1.09,.16,.014,TIN26,16);turned(35.79,53.1,1.104,.12,.08,'#FFF6EE',16);for(let j=0;j<6;j++)orb(35.79+.09*cos(j*1.047),53.1+.09*sin(j*1.047),1.2,.02,'#CF3E45',0,6) // 케이크 돌림판
   at(35.77,51.95,half,()=>{espresso26(0,0,1.022);grinder26(.56,.03,1.022)})
   pickup26(35.79,50.85);hand26(35.79,51.35);rail26(50.05,51.35)
   counter(51,49,4,.9,pist,white,gold,7)
   dp.showcases.push([51,49,55,49.9])
   for(let j=0;j<12;j++){
    const x=51.24+j*.318,c=[pink,pist,cream,rose][j%4]
    box(x,49.28,1.02,.20,.21,.108,c)
    box(x,49.28,1.119,.205,.213,.014,c)
    box(x,49.28,1.133,.022,.212,.004,gold)
    C.text(name,x,49.173,h+1.075,.151,.052,'S',trim,c)
    detail(2,()=>{for(let q=0;q<3;q++){
     const X=x+(q-1)*.083
     for(let layer=0;layer<3;layer++)turned(X,49.63,1.023+.015*layer,.039,.015,layer===1?white:c,8)
    }})
   }
   // Case ends return before the employee and lift doors. Full-width upper
   // mouldings are supported on each cabinet, clear of the entry paths.
   for(const sign of [-1,1]){
    const a=sign<0?35.17:42.1,b=sign<0?37.9:43.83,w=b-a,X=(a+b)/2
    counter(a,56.72,w,.68,white,white,gold)
    dp.showcases.push([a,56.72,b,57.4])
    box(X,57.365,.017,w,.089,3.31,pink,7)
    box(40+sign*3.6,57.29,3.25,3,.25,.105,gold)
    for(let j=0;j<3;j++){
     const rowY=56.82+j*.2
     box(X,rowY,1.02,w-.05,.195,.064+j*.118,white)
     panel(X,rowY-.099,1.062+j*.118,w-.068,0,.019,gold)
     for(let k=0;k<6;k++){
      const x=a+(k+.5)*w/6,y=rowY,z=1.094+j*.118
     detail(0,()=>turned(x,y,z,.082,.125,[rose,pist,ivory][(j+k)%3],6))
     detail(2,()=>{
      turned(x,y,z-.01,.096,.017,'#FAF7F2',12,.105)
      const tint=[rose,pist,ivory][(j+k)%3]
      for(let l=0;l<5;l++)turned(x,y,z+.007+.021*l,.082,.021,l%2?white:tint,12)
      turned(x,y,z+.112,.083,.01,k%2?'#693d33':white,12)
      for(let m=0;m<6;m++)orb(x+.048*cos(m*1.047),y+.048*sin(m*1.047),z+.135,.019,m%2?ivory:k%2?'#972933':'#5c3335',0,5)
      orb(x,y,z+.15,.03,k%2?'#cc6143':rose,0,6)
     })
     }
    }
    for(const z of [1.605,2.083,2.561])cupRack(40+sign*3,57.06,z,1.86,white)
   }
   for(const x of [36,37.5,42.5,44])pendant(x,56.49,2.09)
   for(const x of [52,54])pendant(x,48.95,2.09)
   const plaque=(x,y,z,r,a,c)=>at(x,y,a,()=>{
    const disk=(R,o,C)=>face(Array.from({length:32},(_,i)=>[R*cos(i*TAU/32),o,z+R*sin(i*TAU/32)]),C)
    disk(r,0,gold);disk(r-.026,-.008,c)
   })
   for(const [x,y,z] of [[40,47.813,2.66],[37.48,57.18,3.02]]){
    plaque(x,y,z,.30,0,'#E8B4B4')
    barName197(C.text(name,x,y-.022,h+z,.485,.166,'S',gold,null))
   }
   for(const [x,y,a] of [[22.628,49.2,half],[22.628,51.4,half],[57.38,50,-half],[57.38,52,-half]]){
    plaque(x,y,1.953,.492,a,pink)
    at(x,y,a,()=>panel(0,-.025,1.92,.46,0,.023,gold))
   }
   // 12/24 광수: 화장실 2칸이 진열대 앞에서 북동쪽 복도 옆으로 감. 진열대 앞 빈 자리 = 선물 상자 둥근 진열 섬(줄 설 자리 1.8 m 남김)
   {
    const gx=53,gy=46.5,tints=[pink,pist,cream,rose]
    entryBand([gx-.68,gx+.68],[gy-.68,gy+.68])
    dp.showcases.push([gx-.65,gy-.65,gx+.65,gy+.65])
    stain(gx,gy,1.05)
    turned(gx,gy,.02,.54,.07,gold,16)
    turned(gx,gy,.09,.5,.66,pist,16)
    turned(gx,gy,.75,.65,.045,white,20)
    turned(gx,gy,.795,.17,.30,white,12)
    turned(gx,gy,1.095,.31,.03,white,16)
    turned(gx,gy,1.125,.3,.008,gold,16)
    for(let j=0;j<8;j++){
     const t=j*TAU/8+.2,c=tints[j%4],big=j%2?.2:.24
     at(gx+.45*cos(t),gy+.45*sin(t),t,()=>{
      box(0,0,.797,big,big,.11,c)
      detail(2,()=>{
       box(0,0,.798,.03,big+.004,.113,gold);box(0,0,.798,big+.004,.03,.113,gold)
       orb(0,0,.925,.022,gold,0,5)
      })
     })
    }
    for(let j=0;j<4;j++){
     const t=j*TAU/4+.6,c=tints[(j+1)%4]
     at(gx+.2*cos(t),gy+.2*sin(t),t,()=>{
      box(0,0,1.134,.13,.13,.08,c)
      detail(2,()=>{box(0,0,1.135,.022,.134,.082,gold);box(0,0,1.135,.134,.022,.082,gold)})
     })
    }
    orchid(gx,gy,1.133)
    pendant(gx-.42,gy,2.18);pendant(gx+.42,gy,2.32)
    plant(50.98,46.5,0,.26,1.75,'#A7A266',true)
    // 화장실 칸의 카페 쪽 등 벽: 문은 북쪽 복도에만. 카페에서는 분홍 벽 + 낮은 선물 진열 선반만 보임
    C.text('장애인 · 가족 화장실 →',54.42,56.09,h+2.42,1.5,.2,'S','#F4F2EE','#1F2A44')
    counter(51.33,55.7,3.2,.4,white,white,gold)
    dp.showcases.push([51.33,55.7,54.53,56.1])
    for(let j=0;j<9;j++){
     const x=51.6+j*.333,c=tints[j%4],tall=j%3===1
     box(x,55.9,1.02,.2,.2,tall?.2:.1,c)
     detail(2,()=>{
      box(x,55.9,1.021,.03,.204,tall?.203:.103,gold);box(x,55.9,1.021,.204,.03,tall?.203:.103,gold)
     })
    }
    for(const x of [50.93,54.93])plant(x,55.86,0,.195,.62,'#A7A266')
    // 서쪽 날개 북쪽 빈 바닥: 남·여 화장실 문 맞은편 = 유모차 두는 곳(아이 층). 계단 벽에 붙여 길 3 m 남김
    flat(26.03,58.75,.031,.94,3.1,pist)
    for(const [x,y,w,d] of [[26.03,57.2,.94,.04],[26.03,60.3,.94,.04],[26.5,58.75,.04,3.1]])flat(x,y,.033,w,d,white)
    entryBand([25.56,26.5],[57.2,60.3])
    C.text('유모차 두는 곳',25.53,58.3,h+1.72,1.2,.2,'E','#F4F2EE','#1F2A44')
    for(const [y,c] of [[57.75,rose],[58.75,pist],[59.75,cream]])at(26.02,y,0,()=>{
     stain(0,0,.5)
     box(.02,0,.36,.46,.4,.2,c)
     box(-.17,0,.56,.1,.4,.34,c)
     box(-.1,0,.9,.3,.42,.03,c)
     detail(2,()=>{
      for(const v of [-.2,.2]){
       line(-.2,v,.9,-.36,v,1.02,.012,gold);line(.22,v,.36,.3,v,.1,.012,gold);line(-.1,v,.36,-.24,v,.1,.012,gold)
       orb(.3,v,.09,.09,black,0,8);orb(-.24,v,.09,.09,black,0,8)
      }
      line(-.36,-.2,1.02,-.36,.2,1.02,.014,gold)
     })
     detail(0,()=>{for(const v of [-.2,.2])for(const u of [.3,-.24])panel(u,v,0,.16,0,.18,black)})
    })
    plant(25.95,61.35,0,.24,1.7,'#A7A266',true)
    // 카페 앞 복도 동쪽 끝 모서리: 화분 둘(화장실 문 앞·소화기 앞은 비움)
    plant(56.3,61.2,0,.26,1.8,'#A7A266',true)
    plant(55.45,61.5,0,.2,.62,'#A7A266')
   }
   // 12/24 눈검사: 주문 → 픽업 → 반납. 쇼케이스 쪽 = 주문·계산, 커피 기계 쪽 = 픽업, 덱 문으로 나가는 길 서쪽 벽 = 반납 선반(기존 counter 부품)
   C.text('주문 · 계산',34.09,55.0,h+2.42,1.0,.2,'E','#F4F2EE','#1F2A44')
   C.text('픽업',34.09,51.3,h+2.42,.6,.2,'E','#F4F2EE','#1F2A44')
   counter(34.1,48.55,.45,1.3,white,white,gold)
   C.text('반납',34.09,49.2,h+1.72,.6,.2,'E','#F4F2EE','#1F2A44')
   menu('6F_디저트바_메뉴판',34.076,53.5,2,1.2,.8,pink,trim,['딸기 생크림 케이크  7,500','피스타치오 무스  8,000','마카롱 3개  6,000','밀크티  5,500'])
   views[f]=[...PLAN.world(40,52.577,h+1.367),.429,.237,7.81]
  }
  function lounge(){
   counter(35.40,52.2,.5,3.5,'#7A563C','#A97C52',copper)
   works26(52.88,.48,[['waste',.25],['hand',.34],['sink2',.45],['ice',.42],['fridge',.6,'bar'],['wash',.36]])
   at(35.65,52.5,-half,()=>till26(0,0,1.022))
   rail26(54.74,55.3)
   // 바 위: 탄산수·토닉 꼭지, 고무 매트와 셰이커, 얼음 통, 치즈 덮개 접시
   at(35.65,53.7,half,()=>{turned(0,.05,1.02,.05,.28,brass,10,.035);line(-.14,.05,1.3,.14,.05,1.3,.04,brass);for(const a of [-1,0,1]){line(a*.12,.05,1.3,a*.12,-.06,1.26,.018,copper);turned(a*.12,.05,1.32,.016,.09,[cream,'#8FA765','#B25C48'][a+1],8)}
    box(.5,0,1.02,.5,.2,.01,INK26);turned(.38,0,1.03,.042,.15,'#C9D2D3',10,.05);turned(.38,0,1.18,.05,.05,'#B4C0C2',10,.025);turned(.52,0,1.03,.026,.05,copper,8,.018);turned(.66,0,1.03,.035,.12,'#DCE9E8',10,.04)})
   at(35.65,55.05,half,()=>{turned(0,0,1.02,.14,.02,oak,16);box(-.04,.02,1.04,.09,.06,.045,'#F0CF6E');turned(.05,-.03,1.04,.04,.03,'#F6EED6',10);for(let j=0;j<4;j++)orb(-.05+j*.03,-.075,1.055,.014,'#6B3A5A',0,5)
    clear26(0,0,1.04,.24,.24,.13,.13);turned(0,0,1.17,.02,.03,copper,8)})
   counter(53.75,57.95,3.5,.55,'#7A563C','#A97C52',copper)
   box(36.04,53.95,.23,.046,3.36,.042,copper)
   box(55.5,57.84,.23,3.36,.046,.042,copper)
   flat(35.97,53.95,.028,.034,3.5,amber,0,1)
   flat(55.5,57.88,.028,3.5,.034,amber,0,1)
   for(let j=0;j<4;j++){stool(36.5,52.8+.8*j,half);stool(54.3+.8*j,57.5,0)}
   for(let j=0;j<3;j++)pendant(35.65,52.4+j,2.12)/* 메뉴판 앞은 비움 */
   function cabinet(x,y,a,w,z0){
    dp.shelves.push([x,y,a,w,z0])
    at(x,y,a,()=>{
     for(let j=0;j<4;j++){
      const z=z0+.36*j
      if(z0===2.015&&z<2.6)continue
      box(0,-.094,z,w,.185,.04,'#7A563C')
      panel(0,-.008,z+.042,w,0,.318,'#E39B4F',0,1)
      const n=Math.floor(w/.226)
      for(let k=0;k<n;k++){
       const X=w*((k+.5)/n-.5)+.018*(rnd()-.5),Y=-.112,Z=z+.044,c=['#5A2E1E','#2E4A2E','#8A6A2A'][Math.floor(rnd()*3)],H=.156+.104*rnd()
      detail(0,()=>turned(X,Y,Z,.046,H,c,5,.028))
      detail(2,()=>{
       const R=.04+.018*rnd()
       turned(X,Y,Z,R,H*.65,c,9,R)
       turned(X,Y,Z+H*.16,R+.001,H*.30,k%3?'#DEC79B':'#362922',9)
       turned(X,Y,Z+H*.93+.038,.024,.015,k%2?copper:brass,8)
       turned(X,Y,Z+H*.65,R,.038,c,6,.024)
       turned(X,Y,Z+H*.65+.038,.022,H*.28,c,6)
       panel(X,Y-.025,Z+H*.93+.037,.047,0,.013,rnd()<.42?copper:brass)
       line(X-R*.55,Y-R*.8,Z+.036,X-R*.55,Y-R*.8,Z+H*.56,.005,'#B89B6A')
      })
      }
     }
    })
   }
   cabinet(34.047,53.505,half,2.41,1.20)
   cabinet(45.92,54.25,-half,3.5,1.91)
   // Continue the first cabinet above its menu. Never cross the staff doorway.
   cabinet(34.047,55.46,half,1.46,2.015)
   for(const x of [38.1,42.78])for(const y of [53.29,55.11,57.26]){
    table(x,y,.44,1.05,true)
    for(const j of [-1,1])for(const q of [-1,1])stool(x+j*.613,y+q*.302,j*half)
   }
   table(52.25,57.12,.309,.461)
   chair(51.62,57.12,-half);chair(52.88,57.12,half)
   for(const x of [23,37,43,57])plant(x,(x===23||x===57)?52.263:52.42,0,.195,.51,'#A7A266')
   menu('7F_노을바_메뉴판',34.09,55.3,1.9,1.05,1.4,plum,'#E39B4F',['노을 하이볼  12,000','자두 사워  13,000','무알코올 오미자 스프리츠  9,000','치즈 플레이트  18,000'])
   signFace('main',40,51.807,2.98,1.42,.43,'S',plum,copper,name,[],.62,true)
   views[f]=[...PLAN.world(40,54.42,h+1.376),.221,.224,6.065]
  }
  terrace();shell()
  if(inside){
   ;[market,library,dessert,lounge][i]()
   if(f>4)poster(46.48,58.548,'N')
   if(report.seats.some(v=>v.y>=58.5||v.x>=38.8&&v.x<=41.2||v.x>=29.55&&v.x<=33.95&&v.y>=40||v.x>=46.05&&v.x<=50.45&&v.y>=40||v.y>=52.5&&v.y<=55.5&&(v.x<29.55||v.x>50.45)))throw Error(f+'F 카페 통로 좌석 간섭')
   if(report.indoor!==[125,112,68,34][i])throw Error(f+'F 실내 좌석 '+report.indoor)
  }
  if(report.outdoor!==[20,30,30,28][i])throw Error(f+'F 정원 좌석 '+report.outdoor)
 }
 for(const [layer,b] of Object.entries(buffers)){
  if(!b.p.length)continue
  const geo=new T.BufferGeometry(),[far,shared,near]=b.i.map(v=>v.length)
  geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(b.k,3))
  geo.setAttribute('finish12',new T.Float32BufferAttribute(b.s,4))
  geo.setIndex(b.i[0].concat(b.i[1],b.i[2]));geo.computeVertexNormals();geo.computeBoundingSphere()
  const o=new T.Mesh(geo,material)
  o.userData.door195=!!b.door195;o.userData.spans195=b.door195
  // Retain the old art and all portal indices. Only submit occupied bins the eye can see.
  const I=geo.index,P=geo.attributes.position,fr=new T.Frustum(),M=new T.Matrix4()
  const cells=exterior?[]:b.i.map(indices=>{
   const cache=new Map(),v=new T.Vector3()
   for(let k=0;k<indices.length;k+=3){
    const id=indices[k],key=Math.floor(P.getX(id)/1.6)*10000+Math.floor(-P.getZ(id)/1.6)*100+Math.floor(P.getY(id)/2.5)
    let entry=cache.get(key)
    if(!entry)cache.set(key,entry={box:new T.Box3(),list:[]})
    for(let q=k;q<k+3;q++){entry.list.push(indices[q]);entry.box.expandByPoint(v.fromBufferAttribute(P,indices[q]))}
   }
   const bins=[...cache.values()]
   for(const b of bins){b.list=I.array.constructor.from(b.list);b.box.expandByScalar(.12)}
   return bins
  })
  let spatial=false
  const select=(fine,eye)=>{
   if(!eye||exterior){if(!spatial)geo.setDrawRange(fine?far:0,shared+(fine?near:far));return}
   spatial=true
   M.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
   C.scene.updateMatrixWorld();M.multiply(C.scene.matrixWorld);fr.setFromProjectionMatrix(M)
   let n=0
   const mode=eye.isPerspectiveCamera||fine?2:0
   function append(list){
    for(const {box,list:ids} of list)if(fr.intersectsBox(box)){
     I.array.set(ids,n);n+=ids.length
    }
   }
   append(cells[1]);append(cells[mode])
   I.updateRange.offset=0;I.updateRange.count=Math.max(1,n);I.needsUpdate=true
   geo.setDrawRange(0,n)
   o.userData.submitted195=n/3
  }
  levels.push({select})
  o.onBeforeRender=(renderer,scene,camera)=>{if(!spatial)select(focused||(!exterior&&camera.isPerspectiveCamera))}

  o.name='테라스 카페 '+(exterior?'4–7F':top+'F')+(layer==='roofLid'?' 천장':'')
  o.receiveShadow=true;o.castShadow=false
  C.layer(layer);C.add(o,true)
 }
 C.layer('roof')
 C.cafeLight(0,0,30)
 C.tally('cafeInside',seats.filter(q=>!q.outdoor).length)
 C.tally('cafeOutside',seats.filter(q=>q.outdoor).length)
 return {metrics:data,seats,navBlocks:blocks,update:C.cafeLight}
}

;
// A few of the cinema's original visitors. Resolve every pose against a real
// chair or beanbag. The coordinates below only select a seat, never create one.
