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
   halo.visible=glyph.visible=H*.16>=entryState.span*6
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
  for(const plate of farFascias1971)plate.visible=span<=48
  light.value=night;show.value=screen;entryState.night=night;entryState.span=span;entryState.update?.()
  focused=span<11&&!exterior
  for(const level of levels)level.select(focused,eye,span)
 }
 // One local light and contact map. The off-screen lower levels only need
 // their window silhouettes and gardens. Lamp output never adds real lights.
 const contact=document.createElement('canvas');contact.width=contact.height=512
 const ctx=contact.getContext('2d');ctx.fillStyle='#ff0000';ctx.fillRect(0,0,512,512)
 ctx.setTransform(16,0,0,-16,-18*16,67*16)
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
    'bool out12=plan12.y<39.99+4.*floor12;',
    'float shade12=1.;float warm12=0.; vec2 p12=plan12.xy;',
    'float pix=max(.001,length(fwidth(plan12)));',
    'vec2 uv12=vec2(dot(plan12.xy,vec2(1.)),plan12.z);',
    'if(cell>0.5 && cell<5.5){',
    ' vec2 stamp=texture2D(contactCafe,(p12-vec2(18.,35.))/32.).rg;',
    ' if(abs(floor12-'+(top-4).toFixed(1)+')<.1){shade12=mix(1.,stamp.r,.8);warm12=stamp.g;}',
    '}',
    'if(pix<.10 && cell>.5){',
    ' float fine=1.-smoothstep(.035,.10,pix); vec3 paint12=diffuseColor.rgb;',
    ' if(cell<1.5){', // Flat top hexagons, 120 mm sides
    '  vec2 g=vec2(.36,.207846),a=mod(p12,g)-g*.5,b=mod(p12+g*.5,g)-g*.5;',
    '  vec2 d=dot(a,a)<dot(b,b)?a:b;float seed=noise12(floor((p12-d)*50.+.5));d=abs(d);',
    '  float dist=.103923-max(dot(d,vec2(.8660254,.5)),d.y);',
    '  paint12*=.82+.35*seed;paint12=mix(paint12,vec3(.815,.715,.58),.45*edge12(dist,.0016,max(.001,pix*.33)));',
    ' }else if(cell<2.5 || abs(cell-8.)<.3 || abs(cell-11.)<.3){',
    '  float pitch=cell>7.5?.14:.22;vec2 uv=vec2(p12.x,(cell>10.5?plan12.z:p12.y));',
    '  float plank=floor(uv.y/pitch);vec2 coord=vec2((uv.x+plank*.81)/2.1,uv.y/pitch);',
    '  vec2 seam=abs(fract(coord+.5)-.5)*vec2(2.1,pitch);',
    '  paint12*=.91+.18*noise12(floor(coord))+.055*(1.-smoothstep(.003,.009,pix))*sin(uv.y*382.+3.*sin(uv.x*3.+plank));',
    '  paint12*=1.-.48*edge12(min(seam.x,seam.y),.001,pix*.5);',
    ' }else if(cell<3.5){',
    '  float n=noise12(floor(p12*30.));float r=length(fract(p12*30.)-.5);',
    '  paint12=mix(paint12,n<.72?vec3(.49,.62,.37):n<.82?vec3(.7,.32,.35):vec3(.92,.88,.83),step(.59,n)*step(r,.09+.11*n)*(1.-smoothstep(.005,.022,pix)));',
    ' }else if(cell<4.5){',
    '  vec2 seam=abs(fract(p12/vec2(1.2,.6)+.5)-.5)*vec2(1.2,.6);',
    '  paint12*=.93+noise12(floor(p12*vec2(.833333,1.666666)))*.14-.48*edge12(min(seam.x,seam.y),.002,pix*.5);',
    ' }else if(abs(cell-6.)<.3){',
    '  float u=uv12.x/.12;paint12*=.77+.43*noise12(vec2(floor(u),1.))-.44*edge12(abs(fract(u)-.5),.02,.1);',
    ' }else if(abs(cell-7.)<.3){',
    '  float flute=fract(uv12.x/.12);paint12*=.94+.067*cos(flute*6.283)-.08*pow(abs(flute-.5)*2.,3.);',
    ' }else if(abs(cell-9.)<.3){',
    '  vec2 uv=uv12*10.;vec2 d=abs(fract(uv+.5)-.5);paint12*=.75+.46*noise12(floor(uv));',
    '  paint12=mix(paint12,vec3(.82,.715,.58),.6*edge12(min(d.x,d.y),.015,.02));',
    ' }else if(abs(cell-10.)<.3){',
    '  vec2 uv=uv12*48.;paint12*=.82+(1.-smoothstep(.004,.011,pix))*(.16*cos(uv.x*6.28+sin(uv.y*3.14))+.18*cos(uv.y*6.28));',
    ' }else if(abs(cell-12.)<.3){',
    '  float n=noise12(floor(p12*9.));paint12=mix(paint12,vec3(.33,.10,.075),step(.958,n)*.68);paint12*=.86+.3*n;',
    ' }',
    ' float grit=noise12(floor(uv12*169.+p12*73.));diffuseColor.rgb=mix(diffuseColor.rgb,paint12*(1.+.08*(grit-.5)*(1.-smoothstep(.001,.005,pix))),fine);',
    '}'].join('\n'))
   .replace('#include <output_fragment>',[
    'float lv12=floor12<.5?1.:floor12<1.5?.70:floor12<2.5?.90:.45-.15*filmCafe;',
    'vec3 tint12=floor12>2.5?vec3(1.,.51,.29):vec3(1.,.83,.63);',
    'float base12=out12?.68:lv12;',
    'vec3 lay12=mix(vec3(1.),tint12*base12,nightCafe);',
    'float sky12=out12?0.:.10;float low12=mix(.76,1.,smoothstep(.0,.35,ceiling12));',
    'outgoingLight=(outgoingLight+diffuseColor.rgb*sky12)*lay12*low12*shade12;',
    'outgoingLight+=diffuseColor.rgb*tint12*(.24+.68*nightCafe)*warm12*shade12;',
    'if(!out12){',
    ' float depth12=plan12.y-40.-floor12*4.;',
    ' float pane12=abs(fract((plan12.x+.46*depth12+.38*ceiling12)/1.5)-.5);',
    ' float light12=(1.-smoothstep(2.5,7.,depth12+.92*ceiling12))*smoothstep(.024,.094,pane12);',
    ' float sun12=light12*(1.-nightCafe);',
    ' float cove12=smoothstep(3.0,3.6,ceiling12);',
    ' float wall12=smoothstep(.0,.85,min(45.97-plan12.x,plan12.x-22.54));',
    // Protect highlights on the porcelain and tile. Window light falls away
    // towards the service wall, with occlusion along the high coves.
    ' float bounce12=mix(.48,.83,1.-smoothstep(.3,7.8,depth12));',
    ' outgoingLight*=mix(.75,1.0,wall12)*mix(1.,.73,cove12)*mix(bounce12,1.,nightCafe);',
    ' outgoingLight+=(.39*sun12+.085*cove12)*diffuseColor.rgb*vec3(1.,.89,.69);',
    ' if(floor12>2.5){float back12=1.-smoothstep(.05,1.2,abs(plan12.y-56.24));',
    ' outgoingLight+=back12*vec3(.16,.068,.018)*smoothstep(.65,2.5,ceiling12);}',
    '}',
    'outgoingLight+=diffuseColor.rgb*metalnessFactor*(.44+.22*nightCafe);',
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
  const isMetal=metal.has(c),r=isMetal?.4:kind===9?.3:kind===3?.35:kind===6?.95:kind===1?.8:kind===2?.75:kind===4?.85:kind===10?.85:lacquer.has(c)?.2:soft.has(c)?.9:c===hide?.55:.64
  const m=isMetal?c===black?.8:.85:0
  for(let i=0;i<pts.length;i++){
   const [x,y,z]=pts[i]
   buf.p.push(ox+x*cs-y*sn,z+h,-oy-x*sn-y*cs)
   buf.k.push(k[0]*tone,k[1]*tone,k[2]*tone)
   buf.s.push(r,m,kind,lit)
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
  const i=f-4,front=40+i*4,start=f===4?37.4:front-4,inside=f===top||exterior
  const accent=accents[i],name=names[i],floorColor=[clay,'#5E4630','#EBD3CF',coal][i]
  const wall=[cream,ivory,pink,cedar][i],shade=[milk,honey,milk,amber][i]
  const report=data[f]={level:17+i*4.5,front,indoor:0,outdoor:0,tables:0,seats:[],name}
  active=!exterior&&f===top
  randState=2404+f;h=report.level
  const portals=f===4?[[26,2.4],[34.5,3],[43,2.4]]:[[30,1.8],[40,1.8]]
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
   // Keep the crown on the cafe side of the 4F restroom wall.
   if(f===4&&tree&&Math.abs(x-29.995)<.001&&y===50.25)r=.235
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
     const a=j*2.399,d=r*(tree?1.52:1.1)*(.25+.8*rnd()),u=x+d*cos(a),v=y+d*sin(a)
     const t=z+H*(.62+.35*rnd())
     line(x,y,z+H*(tree?.56:.28),u,v,t,tree?.014:.006,tree?'#5B4A3C':c)
     for(let j=0;j<(tree?18:4);j++){
      let b=j*2.4+a,w=r*(tree?.72:.65)*(.5+.6*rnd()),q=tree?w*.37:w*.49
      let X=u+w*cos(b),Y=v+w*sin(b),Z=t+H*(rnd()-.5)*.27
      face([[u,v,t],[X-q*sin(b),Y+q*cos(b),Z],[X+w*cos(b),Y+w*sin(b),Z+q],[X+q*sin(b),Y-q*cos(b),Z]],j%3===0?(f===5?'#5E8A3E':'#9EA77A'):c,0,0,.66+.46*rnd())
     }
    }
   })
  }
  function pendant(x,y,z=2.26){
   const r=[.30,.125,.175,.105][i],rim=[rattan,brass,gold,copper][i]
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
   const seat=[olive,forest,rose,'#4A2E1E'][i],legs=f===6?gold:f===7?black:nut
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
   const body=wing?moss:[out?'#B8955E':rattan,out?moss:nut,out?white:rose,hide][i]
   const cushion=wing?'#4E6E49':[out?body:olive,moss,rose,hide][i]
   const leg=[out?'#957443':'#C49A6C',out?moss:nut,gold,black][i]
   const back=wing?1.06:[.76,.95,.86,.785][i]
   addSeat(x,y,a,seat,wing?'wing':['rattan','windsor','shell','lounge'][i],out)
   stain(x,y,d*1.75)
   at(x,y,a,()=>{
    detail(0,()=>{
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
   const c=[out?teak:oak,out?brass:nut,out?'#ECE6DD':white,coal][i]
   const leg=[out?teak:oak,out?brass:trim,gold,black][i]
   report.tables++;stain(x,y,r*1.84)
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
     turned(dx,u,z,.084,.012,white,8)
     turned(dx,u,z+.012,.045,.078,white,8,.054)
     face(ring(dx,u,z+.091,.045,8),nut)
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
   const c=[oak,nut,white][i],leg=[oak,trim,gold][i]
   report.tables++;stain(x,y,.82)
   detail(0,()=>{
    flat(x,y,.742,1.08,.72,c)
    for(const u of [-.364,.364])panel(x+u,y,.023,.052,0,.68,leg)
   })
   detail(2,()=>{
    box(x,y,.692,1.08,.72,.05,c,f<6?8:0)
    for(const u of [-.386,.386])for(const v of [-.244,.244])box(x+u,y+v,.021,.052,.052,.673,leg)
    for(const u of [-.297,.297]){
     turned(x+u,y+.142,.743,.076,.011,white,8)
     turned(x+u,y+.142,.754,.04,.074,white,8,.049)
     face(ring(x+u,y+.142,.829,.043,7),nut)
    }
    if(f===5)box(x-.136,y-.147,.742,.184,.228,.027,ivory)
   })
   for(const dx of [-.279,.279]){
    chair(x+dx,y-.599,0)
    chair(x+dx,y+.599,PI)
   }
   pendant(x,y)
  }
  function set(x,y,n=2,out=false,a=0){
   const r=n===4?.45:f===4?.35:.30,offset=n===4?.688:f===4?.547:f===7?.594:.511
   table(x,y,r,f===7?.48:.742,n===2&&f===4,out)
   for(let j=0;j<n;j++){
    const dir=a+j*TAU/n
    chair(x+cos(dir)*offset,y+sin(dir)*offset,dir+half,out)
   }
   if(!out&&f!==7)pendant(x,y)
  }
  function couch(...args){return routeFurniture('couch',draw_couch,args)}
  function draw_couch(x,y,a,N,w,out=false){
   const color=out?'#3A3735':clay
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
  function terrace(){
   if(f===4){
    flat(34.25,38.7,.024,23.5,2.6,teak,8)
    for(const x of [23.13,24.73,27.63,29.25,30.87,32.55,36.60,38.20,40.86,44.91])set(x,38.57,2,true,half)
    // Festooned on the front deck only. Two catenary runs, never over the lawn.
    for(const side of [-1,1]){
     const pos=j=>[22.55+23.4*j/47,38.2+side*1.58,3.05-.54*abs(sin(PI*j/11.75))]
     for(let n=0;n<=47;n++){
      const [x,y,z]=pos(n)
      if(n>0)line(...pos(n-1),x,y,z,.009,'#1A1A1A')
      if(side===-1&&[0,12,36,47].includes(n)){
       // Keep the 1.825 m landing and the centre of the stairs clear below.
       line(x,37.462,.021,x,37.462,3.06,.029,trim)
       line(x,37.462,3.048,x,y,z,.024,trim)
      }
      detail(0,()=>panel(x,y,z-.094,.084,0,.086,amber,0,3))
      detail(2,()=>orb(x,y,z-.066,.049,amber,3,5))
     }
     line(...pos(47),45.95,39.99,3.08,.022,trim)
    }
    return
   }
   box(34.25,start+2,-.886,23.5,4,.887,stone)
   flat(34.25,start+2,.016,23.5,4,base,5)
   box(34.25,start+.45,.006,23.5,.90,.441,stone)
   flat(34.25,start+.45,.45,23.32,.73,'#4A3A2C')
   panel(34.25,start-.004,.072,23.46,0,.026,honey,0,2)
   for(let j=0;j<=16;j++)line(22.58+j*1.46,start+.866,.41,22.58+j*1.46,start+.866,1.1,.025,trim)
   for(const z of [.56,1.065])box(34.25,start+.869,z,23.5,.051,.045,z>.6?bronze:trim)
   panel(34.25,start+.843,1.037,23.5,0,.026,honey,0,2)
   for(let y of [start+1.04,start+2.42,front-.09])line(22.54,y,0,22.54,y,1.12,.025,trim)
   box(22.54,start+2.36,1.09,.065,3.21,.05,bronze)
   for(let j=0;j<83;j++){
    const x=22.6+j*.281,y=start+.1+rnd()*.56,H=.19+rnd()*.44,r=.12+.12*rnd(),q=j%4?'#6E9A4E':'#A7A266'
    face([[x-r,y,.46],[x+r,y,.46],[x+r*.54,y+.071,.46+H],[x,y,.37+H]],q)
    detail(2,()=>{
     for(let k=0;k<7;k++){
      let u=x+(rnd()-.5)*.5,v=y+(rnd()-.5)*.42
      face([[u-.04,v,.43],[u+.05,v,.43],[u+.23*sin(k),v+.18*cos(k),.47+H*rnd()]],k%2?leaf:q)
     }
    })
    const L=.27+.78*Math.pow(rnd(),2),bend=.094*sin(j*1.23)
    face([[x-r,start+.03,.61],[x+r,start+.04,.56],[x+r*.64,start-.06,.39],[x+bend,start-.076,.55-L*.65],[x-r*.74,start-.054,.32]],j%5?leaf:'#6E9A4E')
    detail(0,()=>{
     const n=L>.62?5:3
     for(let k=0;k<n;k++){
      const X=x+bend*k/n,Z=.487-L*k/n,t=(k%2?1:-1)*(.125-.04*k/n)
      face([[X-t*.51,start-.084,Z+.089],[X+t,start-.107,Z+.071],[X+t*.6,start-.111,Z-.036],[X+t*.17,start-.114,Z-.16]],(k+j)%3?leaf:'#6E9A4E',0,0,.8+.058*k)
     }
    })
    detail(2,()=>{
     for(let k=1;k<8;k++){
      let z=.51-L*k/8,t=.091*(k%2?1:-1)
      face([[x,start-.098,z],[x+t,start-.115,z+.028],[x+t*1.2,start-.111,z-.071],[x,start-.11,z-.086]],k%3?leaf:'#6E9A4E')
     }
    })
   }
   entryBand([22.5,46],[start,start+.9])
   if(f===7){
    for(let x of [23.94,34.6,44.64]){
     couch(x,start+1.36,0,2,1.94,true);couch(x,start+3.45,PI,2,1.94,true)
     table(x,start+2.41,.43,.424,true,true)
    }
   }
   const xs=f===7?[27.02,31.87,37.28,41.92]:[23.92,25.99,28.06,31.95,34.51,37.82,42.02,44.39]
   for(const x of xs)for(const dy of (f===7?[1.49,3.43]:[1.54,3.39])){
    if(f!==7&&x===44.39&&dy>3)continue // wheelchair space on the right
    set(x,start+dy,2,true)
   }
  }
  function door(x,y,w,a,mall=false){
   const doorStart195=buf.p.length/3
   at(x,y,a,()=>{
    for(let j of [-1,1]){
     box(j*(w*.5+.041),0,.014,.078,.159,2.61,trim)
    }
    if(active)C.portal195('cafe-'+f+'-'+x+'-'+y,x,y,h,w,a,2.56,mall?(a===PI?.305:.305):.128)
    box(0,0,2.56,w+.18,.183,.126,trim)
    panel(0,-.092,2.567,w+.18,0,.018,honey,0,1)
    // 5F exterior and interior decks meet at y=44. A single load-bearing
    // saddle crosses that joint for both garden doors, under the brass sill.
    if(f===5&&!mall)box(0,0,-.146,w,1.96,.169,stone)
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
    panel(0,0,.025,w,0,3.57,wall,f===6?7:f===7?6:0)
    if(f===5){
     panel(0,-.014,.022,w,0,1.093,forest)
     for(let z of [.057,.21,.991,1.11])box(0,-.025,z,w,.059,.035,z<1?'#223629':'#3B5A48')
     detail(2,()=>{for(let j=-w*.5+.073;j<w*.5;j+=.60)panel(j,-.03,.21,.04,0,.815,'#3B5A48')})
    }
    if(f===6)panel(0,-.012,.023,w,0,.897,white)
    if(f>5)box(0,-.022,f===6?.91:1.09,w,.028,f===6?.032:.08,f===6?gold:copper)
   })
  }
  function shell(){
   // Leave the aisle y 56.8..58.6 and both 2.5 m landings clear.
   let last=22.5
   for(const [x,w] of portals){
    entryBand([last,x-w/2],[front-.046,front+.046]);last=x+w/2;door(x,front,w,0)
   }
   entryBand([last,46],[front-.046,front+.046])
   for(let j=0;j<=16;j++){
    const x=Math.min(45.958,22.55+j*1.5)
    if(!portals.some(([u,w])=>abs(u-x)<w/2+.12))box(x,front,.016,.065,.142,3.584,trim)
    else panel(x,front,2.67,.048,0,.93,trim)
   }
   box(34.25,front,2.575,23.5,.124,.085,trim)
   box(34.25,front,3.514,23.5,.153,.086,trim)
   if(!active){
    box(34.25,front-.19,3.594,23.5,.415,.253,stone)
    panel(34.25,front-.398,3.613,23.492,0,.026,honey,0,2)
   }
   if(!inside){
    flat(34.25,front+2,.02,23.5,4,floorColor,i+1)
    panel(34.25,front+3.99,.01,23.5,0,3.59,wall)
    for(let j=0;j<9;j++)pendant(23.55+j*2.66,front+2)
    return
   }
   const rect=(x,X,y,Y,c,k)=>{
    if(f>4)box((x+X)/2,(y+Y)/2,-.884,X-x,Y-y,.883,stone)
    flat((x+X)/2,(y+Y)/2,.02,X-x,Y-y,c,k)
   }
   if(f===4){
    rect(22.5,46,front,42,floorColor,i+1)
    rect(29.5,46,42,52,floorColor,i+1)
    rect(22.5,46,52,55.5,floorColor,i+1)
   }else rect(22.5,46,front,55.5,floorColor,i+1)
   rect(25.5,40.8,55.5,58.6,floorColor,i+1)
   rect(40.8,46,55.5,62,base,5)
   rect(25.5,30.5,58.6,62,base,5)
   rect(38.3,40.8,58.6,62,base,5)
   if(f===4)rect(30.5,38.3,58.6,62,base,5)
   if(f>4){
    box(21.25,54,-.3,2.5,3,.318,base)
    for(let y of [52.54,55.46]){
     box(21.25,y,.025,2.5,.07,1.1,'#F4F1EA')
     box(21.25,y,1.134,2.5,.095,.066,bronze)
     panel(21.25,y+.037,1.088,2.5,0,.038,honey,0,2)
    }
    door(20,54,3,half,true)
    C.exit(20.149,54,h+2.781,'E')
   }


   box(22.535,(52.5+front)/2,.01,.093,52.5-front,3.59,'#D8CBB4')
   box(45.957,60.24,.016,.084,3.48,3.584,stone)
   for(let [a,b] of [[25.5,41.6],[45.2,46]])box((a+b)/2,61.97,0,b-a,.083,3.6,stone)
   wallFinish(22.587,(52.5+front)/2,half,52.5-front)
   for(const [a,b] of [[front,44.06],[45.94,56.25]])if(b>Math.max(a,front))wallFinish(45.89,(Math.max(a,front)+b)/2,-half,b-Math.max(a,front))
   if(f===4)wallFinish(29.612,47,half,9.84)
   door(22.5,54,3,half,true);door(43.4,62,3.6,PI,true)
   C.exit(43.4,61.844,h+2.785,'S')
   C.exit(22.66,54,h+2.79,'E')

   // nameTerrace1971 · fixed to the entrance transom, not to the garden or the camera.
   const side1971=exterior?19.819:19.617
   if(!exterior)C.layer('slice')
   const jamb1971=C.add(new T.Group(),true)
   jamb1971.name='테라스 · '+name;jamb1971.userData.wallSign197=true;jamb1971.userData.signYaw197=-Math.PI*.5
   const north1971=C.add(new T.Group(),true)
   north1971.name='테라스 · 북쪽 '+name;north1971.userData.wallSign197=true;north1971.userData.signYaw197=Math.PI
   if(exterior)farFascias1971.push(jamb1971,north1971)
   function panel1971(x,y,z,w,H,face,part,size,lit=false,vertical=false){
    return C.label('terrace1971-'+part+f,x,y,z,w,H,face,(g,a,b)=>glyph1971(g,part,name,0,0,a,b,w,H,size,'#352E2B','#FFEDC4',lit,vertical))
   }
   // The 3.20 m opening is unchanged. Only 1.78 m (55.6%) is the name panel.
   jamb1971.add(C.box(side1971+.103,54,h+2.715,.208,3.2,.151,stone))
   for(const s of [-1,1])jamb1971.add(C.box(side1971+.093,54+1.54*s,h+.01,.186,.083,2.708,trim))
   jamb1971.add(C.box(side1971+.010,54,h+2.45,.046,1.78,.4,brass))
   jamb1971.add(panel1971(side1971-.015,54,h+2.65,1.78,.40,'W','front',.30,true))
   north1971.add(C.box(41.33,62.069,h+1.25,.30,.129,.90,brass))
   north1971.add(panel1971(41.33,62.135,h+1.70,.30,.90,'N','side',.16,false,true))
   if(!exterior&&inside){
    const key=panel1971(19.52,54,h+.046,1.68,.30,'U','floor',.18)
    key.rotation.set(-Math.PI*.5,-Math.PI*.5,0,'YXZ')
    key.name='테라스 · 서쪽 입구 바닥 상감'
    if(f===7){
     // Solid, unlit bronze blade; both faces use the same ink mask.
     const x=side1971-.207
     jamb1971.add(C.box(x,55.584,h+2.40,.45,.042,.45,brass))
     for(const s of [-1,1])jamb1971.add(panel1971(x,55.584+s*.023,h+2.625,.45,.45,s<0?'S':'N','blade',.106))
    }
   }
   C.tally('entryPlates195',2)
   if(!exterior)C.layer('roof')
   // R14. Move both freestanding guides to the east face of the enclosed
   // west stair. The bronze case and the sign move with their stone back.
   const landing=f===4||f===5,guideX=landing?25.552:40.77,guideY=landing?56.23:56.122
   box(guideX,guideY,.02,.104,1.23,2.45,stone)
   box(guideX+.0755,guideY,.327,.047,1.23,2.06,bronze)
   C.label('cafe12-guide'+f,guideX+.102,guideY,h+1.36,1.18,2,'E',(g,w,H)=>{
    g.fillStyle=ivory;g.fillRect(0,0,w,H)
    g.fillStyle=trim;g.font='bold '+w*.087+'px "Malgun Gothic",sans-serif'
    g.fillText('영화관 지붕 정원',w*.095,H*.096)
    for(let j=0;j<4;j++){
     const z=H*(.185+(3-j)*.202)
     g.fillStyle=accents[j];g.fillRect(.055*w,z,.025*w,H*.125)
     g.font='bold '+w*.08+'px "Malgun Gothic",sans-serif'
     g.fillText((j+4)+'F  '+names[j],w*.12,z+.05*H)
     g.font=w*.053+'px "Malgun Gothic",sans-serif';g.fillStyle=trim
     g.fillText(['마당 · 야외 스크린 · 화장실','서재 · 정원','디저트 · 화장실','바 · 정원'][j],w*.12,z+.1*H)
     if(i===j){g.fillStyle=accent;g.fillText('● 지금 여기',w*.57,z+.154*H)}
    }
    g.fillStyle=trim;g.fillText('↗ 에스컬레이터     ↕ 승강기',w*.1,H*.964)
   })
   C.text(f+'F',45.89,60.1,h+1.785,.77,.6,'W',accent,stone)
   ceiling()
  }
  function ceiling(){
   const keep=buf
   if(active)buf=getBuffer('roofLid')
   const color=['#F3EEE4','#2C4134','#F6EEE3',plum][i],y=(front+55.5)*.5
   flat(34.25,y,3.6,23.5,55.5-front,color)
   flat(33.15,57.05,3.6,15.30,3.10,color)
   flat(43.4,58.75,3.6,5.2,6.5,'#2E1E12')
   for(const x of [28,39.55])flat(x,60.3,3.6,x===28?5:2.5,3.4,color)
   if(f===7){
    flat(34.4,60.3,3.6,7.8,3.4,color)
    box(34.25,53.75,3.615,23.5,3.5,exterior?.052:.345,stone)
    box(35.75,58.75,3.615,20.5,6.5,exterior?.052:.345,stone)
    // The shared outdoor roof takes the build-up from 34.46 to 34.70.
    box(24,58.75,3.615,3,6.5,exterior?.052:.345,stone)
   }
   if(active){
    box(34.25,front-.19,3.594,23.5,.415,.253,stone)
    panel(34.25,front-.398,3.613,23.492,0,.026,honey,0,2)
   }
   detail(2,()=>{
    for(let x=40.85;x<45.99;x+=.1)box(x,58.73,3.521,.05,6.45,.077,'#5A3B26')
    for(let x of [42,44.7])flat(x,58.72,3.51,.046,6.3,milk,0,1)
   })
   if(f===4){
    for(let x=23.41;x<46;x+=2.4)box(x,y,3.3,.15,55.5-front,.30,oak,8)
   }
   if(f===5){
    for(let x=22.61;x<46;x+=1.2){
     box(x,y,3.483,.1,55.5-front,.117,'#26392E')
     flat(x,y,3.481,.022,55.5-front,brass)
    }
    for(let t=44.13;t<55.5;t+=1.2){
     box(34.25,t,3.479,23.5,.092,.119,'#26392E')
     flat(34.25,t,3.477,23.5,.021,brass)
    }
   }
   if(f===6)for(const [x,y,a,w] of [[34.25,48.36,0,23.5],[34.25,55.17,PI,23.5],[22.842,51.75,-half,7.5],[45.658,51.75,half,7.5]])at(x,y,a,()=>{
    box(0,0,3.423,w,.6,.174,'#EADFCF')
    flat(0,.309,3.511,w,.038,milk,0,1)
    detail(2,()=>{for(let u=-w/2+.32;u<w/2;u+=.60)face(ring(u,0,3.419,.30,10),'#F6EEE3')})
   })
   buf=keep
  }
  function counter(...args){return routeFurniture('counter',draw_counter,args)}
  function draw_counter(x,y,w,d,body,top,band,k=0){
   const xx=x+w*.5,yy=y+d*.5
   entryBand([x,x+w],[y,y+d])
   box(xx,yy,.043,w-.062,d-.09,.922,body,k)
   box(xx,yy,.071,w-.035,d-.054,.075,band)
   box(xx,yy,.958,w,d,.062,top,top===oak?8:0)
   panel(xx,y+.023,.913,w-.05,0,.035,band)
   panel(xx,y+.022,.152,w-.05,0,.017,shade,0,1)
   for(let X=x+.47;X<x+w;X+=.9)stain(X,y,.72)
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
  function niche(x,y,a){
   at(x,y,a,()=>{
    const arc=t=>[.6*cos(t),-.014,1.62+.60*sin(t)]
    let arch=[[.6,-.014,.56]]
    for(let j=0;j<=12;j++)arch.push(arc(j*PI/12))
    arch.push([-.6,-.014,.56]);face(arch,'#DCCDB5')
    box(0,-.149,.55,1.225,.30,.088,cream)
    detail(2,()=>{
     for(let j=0;j<12;j++)line(...arc(j*PI/12),...arc((j+1)*PI/12),.018,'#E3D5BF')
     for(const j of [-1,1])panel(j*.596,-.116,.607,0,.218,1.01,'#E3D5BF')
     plant(-.228,-.155,.641,.128,.65,olive)
     turned(.17,-.157,.644,.102,.196,'#E6DCCB',10,.148)
     turned(.17,-.157,.84,.148,.138,'#E6DCCB',10,.064)
     turned(.17,-.157,.978,.064,.055,'#CFC2A8',10,.087)
    })
    panel(0,-.031,2.099,.236,0,.024,milk,0,1)
   })
  }
  function market(){
   // Revised 4F west WC, with two accessible entries on its south face.
   // R19.3: keep the three places and extend the east sofa row, clear of the west WC.
   couch(45.584,49.343,half,3,1.9)
   for(const [x,n,w] of [[30.13,9,5.46],[38.9,9,5.45],[45.07,2,1.44]])couch(x,40.423,0,n,w)
   for(const [x,a,n] of [[41.88,-half,7],[43.91,half,7]])couch(x,53.143,a,n,5.384)
   for(let x of [42.895])for(let y of [51.51,53.24,54.88])table(x,y,.332,.46,true,false,true)
   // A 1.9 m central approach feeds a 1.81 m cross-aisle.
   for(const x of [30.99,32.98,36.05,38.35,40.65,44.62])
    for(const y of [41.84,43.72,47.22,49.10])if(!(x===44.62&&y>47))four(x,y)
   for(let [x,y] of [[29.958,41.042],[29.995,50.25]])plant(x,y,0,x<30||x>45?.235:.4,2.24,olive,true)
   for(let y of [43.38,46.49,49.456])niche(29.622,y,half)
   // East fire lane. Keep the wall reveal clear up to the service cabinet.
   for(let x of [30.777,39.22])niche(x,55.858,0)
   flat(35,51.1,.029,8,1,'#E9DCC8')
   detail(2,()=>{for(let x=31.4;x<39;x+=.4)flat(x,51.1,.03,.004,1,'#D6C7AE')})
   counter(30.92,52,8.16,.841,olive,oak,'#6F7C3B',9)
   // Morning rolls and fruit tarts. All trays sit on the existing countertop.
   for(let j=-1;j<=1;j++){
    const cx=35+j*.942
    box(cx,52.393,1.02,.896,.57,.029,nut,8)
    for(let d of [-1,1]){
     box(cx+d*.436,52.393,1.048,.024,.566,.024,oak,8)
     box(cx,52.393+d*.269,1.048,.853,.024,.024,oak,8)
    }
    detail(2,()=>{
     for(let k=-1;k<=1;k++)for(let r of [-1,1]){
      let X=cx+k*.261,Y=52.393+r*.119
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
   }
   box(35,55.93,.001,10,.119,3.59,cream)
   for(let x of [31,33,35,37,39])pendant(x,52.42,2.095)
   for(let x of [32.716,37.28]){
    box(x,55.51,.06,2.342,.682,.857,oak)
    box(x,55.485,.911,2.415,.742,.072,white)
    for(let z of [1.341,1.779,2.217,2.655])cupRack(x,55.658,z,2.29,oak)
    for(let j of [-1,1])box(x+j*1.154,55.658,.982,.048,.34,1.714,oak)
   }
   for(let j of [-1,1]){
    coffee(35+j*2.401,52.461,1.022)
    detail(2,()=>{
     const x=35+j*3.61
     turned(x,52.401,1.024,.304,.132,rattan,10,.372,0,10)
     for(let k of [-1,1])for(let r of [-1,1])orb(x+k*.139,52.41+r*.137,1.144,.128,oak,0,6)
    })
   }
   // Preparation island with two sinks and storage beneath, side aisles at both ends.
   box(35,54.044,.041,5.19,.716,.824,oak);box(35,54.044,.859,5.25,.773,.057,white)
   for(let x of [33.15,36.85]){
    flat(x,54.044,.917,.605,.45,trim)
    line(x,54.344,.917,x,54.344,1.226,.021,bronze)
    line(x,54.344,1.226,x,54.114,1.226,.021,bronze)
   }
   box(35,55.883,1.711,1.703,.033,.976,nut)
   C.media?.('S-CAFE4',35,55.86,h+2.2,1.6,.9,'S')
   barName197(C.text('마당 라운지',35,55.855,h+3.046,.90,.30,'S',clay,cream))
   if(window.R19Art?.has('4F_마당라운지_메뉴판'))C.add(R19Art.plane(null,'4F_마당라운지_메뉴판',35,h+1.34,-55.85,1.944,.407,0),true);else C.text('커피   ·   차   ·   오늘의 빵',35,55.856,h+1.34,1.944,.407,'S','#E8E4DA','#2B2E2A')
   views[f]=[...PLAN.world(35.3,49.6,h+1.4),-.41,.314,8.8]
  }
  function library(){
   for(const [a,b,n] of [[24.05,28.78,6],[31.17,38.8,9],[41.23,44.44,5] /* R19 #6. Retain all five chairs outside R12-W5. */]){
    box((a+b)/2,44.384,.725,b-a,.524,.066,nut,8)
    for(const x of [a+.086,b-.086])box(x,44.39,.019,.083,.491,.708,nut)
    for(let k=0;k<n;k++)chair(a+(b-a)*(k+.5)/n,45.034,PI)
    report.tables++
   }
   const long=()=>{box(33,51.965,.69,8,1,.086,nut,8);report.tables++
    for(let x of [29.239,32.989,36.761])for(let j of [-1,1])box(x,51.965+j*.364,.016,.113,.113,.676,nut)
    for(let j=0;j<8;j++){chair(29.5+j,51.171,0);chair(29.5+j,52.755,PI)}
    for(let x of [30.41,33,35.59])tableLamp(x,51.965,.779,true)
    for(let x of [29.63,31.69,34.26,36.56]){
     box(x,51.701,.78,.356,.241,.039,ivory)
     panel(x,51.705,.817,.316,.015,.003,brass)
    }
   }
   long()
   for(const x of [24.99,27.46,32.04,34.53,37.17,41.89,43.99])
    for(const y of [47.39,49.21]){
     if(x===43.99&&y===49.21)set(x,y,2,false,half)
     else four(x,y)
    }
   counter(28,54.5,8,.73,nut,nut,brass)
   for(let j=0;j<7;j++)stool(28.611+j*1.13,54.038,0)
   for(let x of [29.1,31.08,33.16,35])coffee(x,54.924,1.022)
   detail(2,()=>{
    for(let x of [30.08,32.12,34.087]){
     box(x,54.868,1.021,.703,.382,.023,oak,8)
     for(let i=-1;i<2;i++)for(let j of [-1,1]){
      const X=x+i*.208,Y=54.868+.09*j
      turned(X,Y,1.044,.047,.144,i===0?nut:cream,10,.066)
      turned(X,Y,1.08,.056,.061,i===0?cream:nut,10,.064)
      turned(X,Y,1.188,.069,.012,black,10)
      turned(X,Y,1.20,.065,.013,black,10,.058)
      box(X,Y-.042,1.213,.033,.011,.006,trim)
     }
    }
   })
   // The reserve storage now uses the lower shelf of the existing book wall.
   // The front edge and the clear north bypass stay where surveyed.
   const bookFront=56.626, lip=bookFront-.0485, height195=h
   box(34.4,56.7885,.02,12.8,.022,3.375,nut)
   let seed=5173,count=0,covers=0
   const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const inks=['#EFE0BB','#4D5E66','#884343','#BF7954','#D2AC63','#364835','#41558A','#6B4636','#B9B3A2','#243437','#D3D1C5','#C58D83']
   const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=512
   const G=sheet.getContext('2d'),V=[],K=[],B=[],P=[],UV=[],Q=[]
   let prev=-1
   for(let j=0;j<9;j++){
    let z=.201+j*.35
    box(34.4,lip+.10,z,12.8,.20,.04,nut)
    for(let i=0;i<10;i++){
     const start=28.086+1.272*i,limit=start+1.066
     let x=start
     const cover=(j*10+i)%3===0
     for(let m=0;x+.020<limit;m++){
      const show=cover&&m===12
      const w=show?.155:.019+.017*R(),d=show?.034:.139+R()*.047,b=lip+.004+R()*.009
      if(x+w>limit)break
      const H=show?.237:.18+R()*.11,c=(prev+1+Math.floor(R()*11))%12
      prev=c
      const color=inks[c],xx=x+w*.5,yy=b+d/2,zz=z+.04+H*.5
      V.push([xx,h+zz,-yy,w,H,d,color,show])
      count++;covers+=Number(show)
      const X=(x-28)*160,L=512-(j+.01)*56.88,W=160*w,M=H*175
      G.fillStyle=color;G.fillRect(X,L-M,W,M);G.fillStyle='rgba(21,13,10,.56)';G.fillRect(X,L-M,.8,M)
      G.fillStyle='#E0CA8D';G.fillRect(X,L-M*.84,W,1.3);if(show)G.fillRect(X+3,L-M*.68,W-6,M*.36)
      x+=w+.0017
     }
    }
    const H=h+z+.04,n=P.length/3,t=(j+.01)/9
    P.push(28,H,-lip-.009,40.8,H,-lip-.009,40.8,H+.308,-lip-.009,28,H+.308,-lip-.009)
    UV.push(0,t,1,t,1,t+.105,0,t+.105);Q.push(n,n+1,n+2,n,n+2,n+3)
   }
   report.books195={count,covers,bypass:1.8005,depth:.20}
   const ribbon=new T.BufferGeometry(),pat=new T.CanvasTexture(sheet)
   pat.encoding=T.sRGBEncoding
   ribbon.setAttribute('position',new T.Float32BufferAttribute(P,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(UV,2));ribbon.setIndex(Q);ribbon.computeVertexNormals()
   const band=C.add(new T.Mesh(ribbon,new T.MeshLambertMaterial({map:pat,alphaTest:.38})),true)
   band.name='5F · spine ribbons'
   if(active){
    const g=new T.BoxGeometry(),pick=Array.from(g.index.array)
    pick.splice(18,6);g.clearGroups();g.setIndex(pick)
    const mat=new T.MeshLambertMaterial({vertexColors:true}),cs=[]
    for(let i=0;i<24;i++){const k=i<8?.73:i<12?1.12:i>=16&&i%2===0?.7:1;cs.push(k,k,k)}
    g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
    const books=C.add(new T.InstancedMesh(g,mat,count),true)
    books.frustumCulled=false;books.visible=false;books.name='5F · bound volumes'
    const fr=new T.Frustum(),proj=new T.Matrix4(),probe=new T.Sphere(),transform=new T.Matrix4()
    for(let item of V){
     const [x,y,z,w,H,d,c,open]=item
     const M=new T.Matrix4().makeScale(w,H,d);M.setPosition(x,y,z)
     B.push([M,linear11(c),new T.Sphere(new T.Vector3(x,y,z),.21)])
     if(open)detail(2,()=>{
      const lip=-z-d/2-.0018
      panel(x,lip,y-h+.071,w*.76,0,.011,cream)
      panel(x,lip,y-h+.044,w*.45,0,.004,cream)
      panel(x,lip,y-h-.025,w*.53,0,.079,inks[Math.floor(R()*12)])
      panel(x,lip,y-h-.086,w*.47,0,.006,gold)
     })
    }
    levels.push({select(fine,eye,span){
     const near=eye&&(eye.isPerspectiveCamera||span<=6.01)
     band.visible=!near
     let k=0
     if(near){
      C.scene.updateMatrixWorld()
      fr.setFromProjectionMatrix(proj.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse).multiply(C.scene.matrixWorld))
      for(const [m,c,s] of B)if(fr.intersectsSphere(s)){books.setMatrixAt(k,m);books.setColorAt(k++,c)}
     }
     books.visible=k>0;books.count=k
     if(k){books.instanceMatrix.needsUpdate=true;books.instanceColor.needsUpdate=true}
     report.books195.visible=k
    }})
   }
   for(let j=0;j<=10;j++){
    let x=28.04+1.272*j
    box(x,lip+.1,.02,.081,.20,3.375,nut)
    if(j<10){
     panel(x+.632,bookFront-.077,3.17,.663,0,.048,honey,0,1)
     box(x+.632,bookFront-.052,3.216,.691,.158,.047,brass)
     detail(2,()=>{
      const span=.32+.54*rnd()
      for(let t=0;t<5;t++){
       const depth=.21+span*rnd(),dx=(rnd()-.5)*.67,az=t*2.14
       const node=u=>[x+.041+dx*u+.027*sin(u*8+az),bookFront-.122-.025*cos(az+u*5),3.45-u*depth]
       for(let q=0;q<9;q++){
        const a=node(q/9),b=node((q+1)/9)
        line(...a,...b,.005,'#2F5A2A')
        const [u,v,z]=b,l=(q%2?1:-1)*(.047+.071*rnd())
        face([[u,v,z],[u+l*.47,v-.016,z+.015],[u+l,v-.04,z-.062],[u+l*.31,v-.025,z-.054]],q%3?'#3F6B35':'#5E8A3E',0,0,.77+.40*rnd())
       }
      }
     })
    }
   }
   // Park the rolling ladder on the closed end of the bookcase.
   const lx=37.812
   for(let t of [-1,1])line(lx+t*.208,56.407,.035,lx+t*.208,56.549,3.01,.036,brass)
   for(let n=0;n<11;n++)line(lx-.209,56.404+n*.012,.211+n*.251,lx+.209,56.404+n*.012,.211+n*.251,.027,oak)
   box(31.951,56.523,2.957,.932,.05,.34,brass)
   barName197(C.text(name,31.951,56.492,h+3.126,.867,.284,'S',brass,forest))
   function nook(x,y,a,withSide){
    chair(x,y,a,false,true)
    if(withSide){
     let u=x+.549*cos(a),v=y+.549*sin(a)
     table(u,v,.195,.476,false,false,true)
     tableLamp(u,v,.478,true)
     detail(2,()=>{
      const X=x+.455*cos(a)+.32*sin(a),Y=y+.455*sin(a)-.32*cos(a)
      line(X,Y,.027,X,Y,1.49,.019,brass)
      turned(X,Y,1.342,.162,.158,brass,10,.09)
      face(ring(X,Y,1.339,.145,10),honey,0,1)
     })
    }
   }
   for(let j=0;j<6;j++)nook(23.223,46.11+j*1.073,-half,j%2===1)
   for(let j=1;j<5;j++)nook(45.338,47.12+j*1.015,half,false)
   for(let j=0;j<4;j++){
    if(j>=2)nook(36.851+j*1.08,55.907,PI,j%2===1)
    if(j>0)nook(37.692+j*1.068,52.89,0,j===2)
   }
   for(let x of [45.34])plant(x,x>45?53.12:45.017,0,.245,1.32,'#2F5A2A')
   for(let x of [23.95,27.36,32.13,35.33,38.17,44.61]){
    line(x,44.61,2.521,x,44.61,3.6,.011,trim)
    plant(x,44.61,2.405,.227,.596,'#3F6B35')
   }
   turned(35.597,56.246,.996,.228,.063,brass,10)
   orb(35.597,56.246,1.298,.245,forest)
   detail(2,()=>{
    for(let j=0;j<16;j++){
     let a=j*PI/8
     line(35.597+.279*cos(a),56.242,1.298+.279*sin(a),35.597+.279*cos(a+PI/8),56.242,1.298+.279*sin(a+PI/8),.014,brass)
    }
   })
   for(let y of [46.46,48.24,50.03,51.738]){
    box(22.647,y,1.484,.064,.766,1.016,nut)
    C.label('cafe-botany'+y,22.689,y,h+1.998,.669,.918,'E',(g,w,H)=>{
     g.fillStyle=ivory;g.fillRect(0,0,w,H);g.strokeStyle=moss;g.lineWidth=3
     g.beginPath();g.moveTo(w*.38,H*.9);g.lineTo(w*.64,H*.13);g.stroke()
     for(let j=1;j<9;j++){g.fillStyle=j%2?forest:olive;g.beginPath();g.ellipse(w*(.37+j*.031+(j%2?.107:-.107)),H*(.92-j*.089),w*.062,H*.116,j%2?.872:-.61,0,TAU);g.fill()}
    })
   }
   views[f]=[...PLAN.world(33,52.3,h+1.41),-.27,.254,8.1]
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
   pendant(x,y,2.301)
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
   for(const x of [26.17,28.25,31.75,33.85,36.01,38.15,41.8])
    for(const y of [49.15,52.15]){
     if(x===41.8&&y===52.15)set(x,y,2,false,half)
     else four(x,y)
     if(seq++%5===0)orchid(x,y,.744)
    }
   for(let pos of [[23.76,49.183,half],[23.76,51.405,half]])booth(...pos)
   counter(35.47,54.8,6,.831,pist,white,gold,7)
   for(let j=0;j<6;j++)stool(35.97+j,54.287,0)
   box(38.47,57.33,.015,6,.158,3.585,pink,7)
   for(let j of [0,1,2]){
    box(38.47,55.012+j*.232,1.02,5.596,.218,.064+j*.118,white)
    panel(38.47,54.902+j*.232,1.062+j*.118,5.57,0,.019,gold)
    for(let k=0;k<11;k++){
     const x=36.034+k*.48,y=55.023+j*.232,z=1.094+j*.118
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
   for(let x of [36.145,37.688,39.254,40.795])pendant(x,55.249,2.006)
   for(let x of [36.71,40.23])for(let z of [1.43,1.908,2.386])cupRack(x,57.058,z,2.05,white)
   const plaque=(x,y,z,r,a,c)=>{
    at(x,y,a,()=>{
     const disk=(r,o,c)=>face(Array.from({length:24},(_,i)=>[r*cos(i*TAU/24),o,z+r*sin(i*TAU/24)]),c)
     disk(r,0,gold);disk(r-.026,-.008,c)
    })
   }
   plaque(38.47,57.228,2.353,.30,0,'#E8B4B4')
   barName197(C.text(name,38.47,57.207,h+2.353,.485,.166,'S',gold,null))
   for(let [x,y,a] of [[22.629,49.185,half],[22.629,51.396,half],[45.853,52.69,-half],[45.853,54.911,-half]]){
    plaque(x,y,1.953,.492,a,pink)
    turned(x+sin(a)*.134,y,1.719,.134,.235,white,8,.184,1)
   }
   plant(41.32,55.191,1.021,.105,.652,'#9EA77A')
   views[f]=[...PLAN.world(39.06,52.577,h+1.367),.429,.237,7.81]
  }
  function lounge(){
   counter(28,55,12.5,.548,'#3A3633','#3A3633',copper)
   // The under-counter foot rail and wall-mounted back bar are separate.
   box(34.25,54.87,.23,12.15,.046,.042,copper)
   for(let j=0;j<12;j++)stool(28.65+j*1.02,54.667,0)
   box(34.25,57.26,.013,12.5,.144,3.58,cedar,6)
   for(let j=0;j<4;j++){
    const x=29.642+j*3.054
    pendant(x,55.3,2.029)
    for(let z of [.84,1.271,1.702,2.133]){
     box(x,57.094,z,2.647,.185,.04,'#2A1E16')
     panel(x,57.178,z+.046,2.629,0,.382,'#E39B4F',0,1)
     for(let k=0;k<11;k++){
      const X=x-1.163+k*.229+.038*(rnd()-.5),Y=57.068,Z=z+.044,c=['#5A2E1E','#2E4A2E','#8A6A2A'][Math.floor(rnd()*3)],H=.17+.163*rnd()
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
   }
   for(let x of [25.48,28.58,32.22,36.96,43.35]){
    table(x,52.71,.44,1.05,true)
    for(let j of [-1,1])for(let q of [-1,1])stool(x+j*.598,52.71+q*.285,j*half)
   }
   for(const [x,y] of [[34.59,52.58]]){
    table(x,y,.309,.461)
    chair(x-.613,y+.092,PI+.34);chair(x+.613,y+.092,PI-.34)
   }
   for(let x of [27.03,30.00,30.84,38.688])plant(x,52.57,0,.197,.51,'#A7A266')
   // Both ends of the counter remain open.
   flat(34.248,53.932,.027,19.147,.033,amber,0,1)
   flat(43.978,56.113,.027,3.293,.029,amber,0,1)
   barName197(C.label('cafe-halo7',34.25,57.162,h+2.985,1.424,.427,'S',(g,w,H)=>{
    g.font='600 '+H*.719+'px "Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle'
    g.shadowColor='#E39B4F';g.shadowBlur=10;g.fillStyle=copper;g.fillText(name,w*.5,H*.519,w*.96)
   }))
   views[f]=[...PLAN.world(37.167,54.42,h+1.376),.221,.224,6.065]
  }
  terrace();shell()
  if(inside){
   ;[market,library,dessert,lounge][i]()
   if(f>4){
    box(45.857,59.295,1.235,.063,.789,1.432,trim)
    if(window.R19Art?.has(f+'F_테라스카페_포스터'))C.add(R19Art.plane(null,f+'F_테라스카페_포스터',45.821,h+1.952,-59.295,.727,1.302,-Math.PI/2),true);else C.media?.('S-CAFE'+f,45.821,59.295,h+1.952,.727,1.302,'W')
   }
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
