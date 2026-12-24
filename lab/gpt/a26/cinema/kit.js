// r147 in legacy color-management mode. Vertex and texture values use a linear working space.
const linear11=c=>c?.isColor?c.clone():new T.Color(c).convertSRGBToLinear()
const face11={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2}
function kit11(mode){
 let layerName='main',scene=new T.Group(),groups={},stats={},obstacles=[],seats=[],hooks=[],doors=[],screens=[],pending=[],cache=new Map(),geos=new Map(),lights=[],flecks=[],sheets={}
 scene.position.set(...PLAN.origin)
 const layer=name=>{layerName=name;if(!groups[name]){let o=groups[name]=new T.Group();o.name=name;scene.add(o)}return groups[name]}
 layer(layerName)
 function add(mesh,dyn=false){
  if(dyn)mesh.userData.live11=true
  groups[layerName].add(mesh);return mesh
 }
 function dynamic(obj){obj.userData.live11=true;return obj}
 function tally(k,n=1){stats[k]=(stats[k]||0)+n}
 function memo(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function geo(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
 function mtl(c,o=1){
  if(c?.isMaterial)return c
  return memo('M'+(c?.isColor?c.getHexString():c)+'/'+o,()=>new T.MeshLambertMaterial({color:linear11(c),opacity:o,transparent:o<1,depthWrite:o>=1,side:T.DoubleSide}))
 }
 function glow(c,p=.8){return memo('G'+c+'/'+p,()=>new T.MeshBasicMaterial({color:linear11(c).multiplyScalar(p+.2),side:T.DoubleSide}))}
 function glass(c='#cfe3e8',o=.25){return mtl(c,o)}
 function box(x,y,h,w,d,H,c,a=0,o=1){
  let m=new T.Mesh(geo('cube',()=>new T.BoxGeometry()),mtl(c,o));m.scale.set(w,H,d);m.position.set(x,h+H/2,-y);m.rotation.y=a;m.userData.block=true;return add(m)
 }
 function cyl(x,y,h,r,H,c,n=12,rTop=r){
  const t=rTop/(r||1);let m=new T.Mesh(geo('c'+n+'_'+t,()=>new T.CylinderGeometry(t,1,1,n)),mtl(c))
  m.scale.set(r,H,r);m.position.set(x,h+H/2,-y);return add(m)
 }
 function sphere(x,y,h,rx,ry,rh,c,n=10){
  let m=new T.Mesh(geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.6)))),mtl(c))
  m.scale.set(rx,rh,ry);m.position.set(x,h,-y);return add(m)
 }
 function bar(x,y,h,u,v,z,r,c,n=8){
  let dir=new T.Vector3(u-x,z-h,y-v),m=cyl((x+u)/2,(y+v)/2,0,r,dir.length(),c,n);m.position.y=(z+h)/2
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
 }
 function obstacle(x,y,w,d){if(!['high','gate','roof','highLid','mainLid','lowLid'].includes(layerName))obstacles.push([x,y,Math.abs(w),Math.abs(d)])}
 function wall(x,y,u,v,h,H,c,t=.14){
  if(h>=-.03&&h<.13&&H>.2)obstacle((x+u)/2,(y+v)/2,Math.abs(x-u)||t,Math.abs(y-v)||t)
  const mesh=box((x+u)/2,(y+v)/2,h,Math.hypot(u-x,v-y),t,H,c,Math.atan2(v-y,u-x))
  mesh.userData.wall18=true
  return mesh
 }
 function plane(x,y,h,w,H,face,m){
  let o=new T.Mesh(geo('plane',()=>new T.PlaneGeometry()),m);o.position.set(x,h,-y);o.scale.set(w,H,1)
  if(face==='U'||face==='D')o.rotation.x=face==='U'?-Math.PI/2:Math.PI/2
  else o.rotation.y=typeof face==='number'?face:face11[face]||0
  return add(o)
 }
 // A single page for legible wall plates, pictograms & sign lettering.
 function label(key,x,y,h,w,H,face,draw){
  let iw=Math.min(1400,Math.max(90,Math.ceil(Math.abs(w)*250))),ih=Math.min(600,Math.max(48,Math.ceil(Math.abs(H)*250)))
  if(/^C[012]\d(\.|$)/.test(key)){
   iw=Math.max(iw,key==='C01'?400:key[1]==='2'?360:198)
   ih=Math.round(iw/(key==='C23'?Math.abs(w/H):key==='C01'?2:key.startsWith('C10.')?1.52:/^C2[123]$/.test(key)?4:3))
  }
  let ref=sheets[key]
  if(!ref){
   let page=sheets._page
   if(page&&page.x+iw+6>2048){page.y+=page.line;page.x=3;page.line=0}
   if(!page||page.y+ih+6>2048){
    let c=document.createElement('canvas');c.width=c.height=2048
    let tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
    page=sheets._page={c,tex,mat:Object.assign(new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.FrontSide}),{userData:{text24:true}})/* L2 12/20: 글씨는 앞면만(text24) — 뒤·안에서 보면 거꾸로 된 글씨가 보이던 것(매단 판·실명판) 없앰. 양면 판은 앞뒤에 글씨를 따로 붙임. batch.js도 text24는 앞면만 */,x:3,y:3,line:0}
   }
   let g=page.c.getContext('2d');g.save();g.translate(page.x,page.y);g.beginPath();g.rect(0,0,iw,ih);g.clip();draw(g,iw,ih);g.restore()
   page.tex.needsUpdate=true
   ref=sheets[key]={mat:page.mat,uv:[page.x/2048,1-(page.y+ih)/2048,iw/2048,ih/2048]}
   page.x+=iw+6;page.line=Math.max(page.line,ih+6)
  }
  let o=plane(x,y,h,w,H,face,ref.mat);o.geometry=o.geometry.clone()
  let attr=o.geometry.attributes.uv,[u,v,a,b]=ref.uv
  for(let i=0;i<4;i++)attr.setXY(i,u+a*attr.getX(i),v+b*attr.getY(i))
  return o
 }
 function text(str,x,y,h,w,H,face,ink='#ffe0aa',bg='#17253a'){
  const art11=globalThis.ANSPlate11,key11=art11?.lookup(str,w,H)
  if(key11)return label(key11,x,y,h,w,H,face,(g,a,b)=>art11.print(g,key11,0,0,a,b))
  return label([str,ink,bg,w,H].join('|'),x,y,h,w,H,face,(g,a,b)=>{
   const css=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;if(bg){g.fillStyle=css(bg);g.fillRect(0,0,a,b)}
   g.fillStyle=css(ink);g.textAlign='center';g.textBaseline='middle'
   let lines=String(str).split('\n');let fs=b*.81/lines.length
   g.font='650 '+fs+'px Pretendard, "Malgun Gothic", sans-serif'
   let wide=Math.max(1,...lines.map(s=>g.measureText(s).width))
   fs*=Math.min(1,a*.95/wide)
   g.font='650 '+fs+'px Pretendard, "Malgun Gothic", sans-serif'
   lines.forEach((s,i)=>g.fillText(s,a/2,b*(i+.54)/lines.length,a*.98))
  })
 }
 function art(name,x,y,h,w,H,face){
  let file=cinemaAssets[name]
  if(!file&&name.startsWith('포스터_예정_'))file=cinemaAssets[name.replace('포스터_예정_','upcoming_').replace('.png','.jpg')]
  if(!file)return plane(x,y,h,w,H,face,glow('#1f2a44',.8))
  const mat=memo('a'+name,()=>{
   const image=new Image();image.src=file
   const tex=new T.Texture(image);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
   const material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.05})
   pending.push(image.decode().then(()=>{tex.needsUpdate=true}).catch(()=>{material.map=null;material.color.copy(linear11('#1f2a44'));material.needsUpdate=true}))
   return material
  })
  const o=plane(x,y,h,w,H,face,mat);o.userData.art11=name
  pending.push(Promise.resolve().then(async()=>{if(mat.map){let im=mat.map.image;try{await im.decode()}catch{return}
   let k=Math.min(w/im.width,H/im.height);o.scale.set(im.width*k,im.height*k,1)}}))
  return o
 }
 function pool(x,y,h,w,d,c,o,dark){
  const tex=memo('fade',()=>{
   let can=document.createElement('canvas');can.width=can.height=96;let g=can.getContext('2d')
   let f=g.createRadialGradient(48,48,0,48,48,48);for(let [i,s] of [[0,1],[.4,.48],[.78,.075],[1,0]])f.addColorStop(i,'rgba(255,255,255,'+s+')')
   g.fillStyle=f;g.fillRect(0,0,96,96);return new T.CanvasTexture(can)
  })
  const m=memo('pool'+[c,o,dark].join(','),()=>new T.MeshBasicMaterial({color:linear11(c),map:tex,depthWrite:false,transparent:true,opacity:o,blending:T.NormalBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  return plane(x,y,h+.012,w,d,'U',m)
 }
 function light(x,y,h,w,d,c='#ffcb79',o=.35){return pool(x,y,h,w,d,c,o,false)}
 function ao(x,y,h,w,d,o=.5){return pool(x,y,h,w,d,'#1b1213',o,true)}
 function exit(x,y,h,face){
  if(window.Sign26?.here(C,h,x,y))return window.Sign26.note(C,x,y,h,typeof face==='number'?face:face11[face]||0)/* 12/25 유도등은 packs/sign26.js 한 곳에서 */
  return label('exit',x,y,h,.36,.12,face,(g,a,b)=>{
   g.scale(a/360,b/120);g.fillStyle='#008f47';g.fillRect(0,0,360,120);g.fillStyle='#fff';g.fillRect(129,11,87,98)
   g.fillStyle='#008f47';g.beginPath();g.arc(186,29,10,0,7);g.fill()
   g.strokeStyle='#008f47';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(144,58);g.lineTo(163,41);g.lineTo(178,48);g.lineTo(164,68);g.lineTo(185,75);g.lineTo(193,98);g.moveTo(164,68);g.lineTo(142,94);g.moveTo(178,48);g.lineTo(190,60);g.lineTo(204,58);g.stroke()
   // 문 위 피난구유도등 = 화살표 없음(12/25)
  })
 }
 function door(id,x,y,h,w,face,kind='hall',neutral1911=false){
  let a=face11[face]||0,u=Math.cos(a),v=Math.sin(a),r=kind==='auto'||kind==='glass',s=kind==='staff',H=r?2.6:2.3
  const exit1912=kind==='escape1910'&&id==='EX1912'
  let frame=exit1912?'#3B4045':'#9b7950',pan=exit1912?'#23252A':r?(neutral1911?glass('#F4F3EE',.085):glass('#F4FBF9',.10)):kind==='fire'?'#554f4b':'#473025'
  function block(l,b,q,width,d,z,c){const m=box(x+u*l+v*q,y+v*l-u*q,h+b,width,d,z,c,a);m.userData.door195=true;return m}
  for(let k of [-1,1])block(k*(w/2+.034),0,0,.068,exit1912?.09:.22,H+.06,frame)
  block(0,H,0,w+.15,.23,.075,frame)
  let leaves=[]
  for(let k of (s?[1]:[-1,1])){
   let parts=[],width=s?w:w/2
   function part(l,b,q,W,d,z,c){
    let m=block(k*(w/2-l),b,q,W,d,z,c);parts.push({m,l,q})
   }
   part(width/2,.038,0,r?width-.012:width-.018,.064,H-.053,pan)
   for(let l of (r?[.022,width-.022]:[.032,width-.032]))part(l,0,0,.044,.083,H,frame)
   for(let b of [0,H-.058])part(width/2,b,0,exit1912?width-.02:width,.095,.065,frame)
   if(!r&&!exit1912)for(let i=0;i<4;i++)part(width*(.2+i*.18),.16,.035,.016,.02,H-.32,'#69503b')
   if(r)part(width/2,1.36,0,width-.085,.086,.038,'#edded0')
   else if(!exit1912)for(let q of [-.08,.08])part(width-.11,.85,q,.031,.033,.39,'#cfa977')
   leaves.push({k,parts,width})
  }
  if(kind==='hall'||/^(H3W|H4E|D9|D11)/.test(id))exit(x-.126*v,y+.126*u,h+H+.17,{E:'W',W:'E',N:'S',S:'N'}[face]);else if(kind==='fire'&&id!=='D12'&&id!=='C-ST')exit(x+.126*v,y-.126*u,h+H+.17,face)
  if(s)text('직원 전용',x+.067*v,y-.067*u,h+1.56,.41,.13,face)
  let handle={id,x,y,h,w,face,kind,open:0,leaves,setOpen(value){
   let t=this.open=Math.max(0,Math.min(1,value))
   for(let {k,parts,width} of leaves)for(let {m,l,q} of parts){
    let b=kind==="auto"?0:-k*t*1.55,L=k*w/2-k*l*Math.cos(b)+Math.sin(b)*q+(kind==="auto"?k*width*t:0),Q=q*Math.cos(b)+k*l*Math.sin(b)
    
    m.rotation.y=a+b;m.position.x=x+u*L+v*Q;m.position.z=-y-v*L+u*Q;m.updateMatrix()
    m.userData.rewrite?.()
   }
  }}
  doors.push(handle);return handle
 }
 // The terrace is a different batch from the ground-floor pedestrian simulation.
 // Put its two real, full-width leaves in pack11's moving streams, outside the wall.
 function portal195(id,x,y,h,w,a,H,offset,solid26){
  let u=Math.cos(a),v=Math.sin(a),leaves=[],W=w/2
  for(const k of [-1,1]){
   const parts=[]
   function part(l,b,width,t,c,d=.035,q=0){
    const m=box(x,y,h+b,width,d,t,c,a)
    m.userData.door195=true
    parts.push({m,l,q:q+offset})
   }
   part(W/2,.081,W-.072,H-.138,solid26||glass('#F4FBF9',.10),solid26?.03:.018)
   for(const s of [-1,1])part(.105,.82,.024,.62,'#D9BE8C',.022,s*.045) // 세로 손잡이(두 문짝이 만나는 가운데 쪽)
   for(const l of [.021,W-.021])part(l,.035,.042,H-.04,'#6E4D32',.05)
   part(W/2,.032,W,.064,'#7C573A',.052)
   part(W/2,H-.064,W,.059,'#7C573A',.052)
   part(W/2,1.086,W-.084,.037,'#E9DAC1',.024)
   leaves.push({k,parts,width:W})
  }
  const handle={id,x,y,h,w,kind:'auto',leaves,open:0,portal195:true,setOpen(t){
   this.open=Math.min(1,Math.max(0,t))
   for(const {k,parts} of leaves)for(const {m,l,q} of parts){
    const L=k*(l+W*this.open)
    m.position.x=x+u*L+v*q;m.position.z=-y-v*L+u*q
    m.updateMatrix();m.userData.rewrite?.()
   }
  }}
  // 위 레일: 닫힌 문짝과 옆으로 열린 문짝이 같이 걸리는 길이
  box(x+v*offset,y-u*offset,h+H-.004,w*1.98,.075,.07,'#6E4D32',a).userData.door195=true
  handle.setOpen(0);doors.push(handle);return handle
 }
 const C={portal195,THREE:T,scene,groups,stats,obstacles,pending,hooks,doors,screens,lights,seats,flecks,mode,layer,add,dynamic,tally,mtl,glow,glass,box,cyl,sphere,bar,obstacle,wall,plane,art,text,label,light,ao,door,exit,
  screen:(...args)=>screen11(C,...args),flicker:(id,m)=>{m.userData.hall=id;flecks.push([id,m]);return m}}
 C.media=(...args)=>board12(C,...args); C.yardScreen=o=>board12(C,'S-OUT',40,5,24.25,28,12.5,'N',o)
 return C
}
