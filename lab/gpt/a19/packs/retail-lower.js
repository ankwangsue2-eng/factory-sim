// West B2. The local u,v axes and millimetre offsets follow DEPT_PARK.popup.
// A store's family is uploaded as a single set of instance buffers, never per item.
window.Popup19=function(S){
 const T=THREE,art=R19Art,stores=[],matrix=new T.Object3D()
 const lit=new T.MeshStandardMaterial({roughness:.46,metalness:.14})
 const metal=new T.MeshStandardMaterial({roughness:.31,metalness:.56})
 const clear=new T.MeshPhongMaterial({color:0xcfe7eb,opacity:.123,transparent:true,depthWrite:false,shininess:42,side:T.DoubleSide})
 const acrylic=new T.MeshBasicMaterial()
 const boxG=new T.BoxGeometry(),ringG=new T.CylinderGeometry(1,1,1,12)
 const jarG=new T.LatheGeometry([[.01,0],[.89,0],[1,.07],[1,.76],[.96,.86],[.72,.95],[.44,.98],[.44,1],[.01,1]].map(([x,y])=>new T.Vector2(x,y)),11)
 const squeezeG=new T.CylinderGeometry(1,.58,1,10)
 const bunG=new T.SphereGeometry(1,10,7)
 const tinyG=new T.SphereGeometry(1,7,5)
 const stats=[]
 for(const beauty of [false,true]){
  const nz=beauty?1:-1,z0=beauty?-37.1:-16.5
  const root=new T.Group(),fine=new T.Group(),low=new T.Group()
  root.add(fine,low);root.position.set(290.4,0,z0);root.rotation.y=beauty?0:Math.PI
  root.name=beauty?'ESKAVÉ':'CRUMVEL';S.add(root)
  const group=new Map(),champ=beauty?0xb7836b:0xb68952,edge=beauty?0xe1bba5:0x905733,inner=beauty?0xfff9ef:0xb78250
  // Both meshes share the original product transforms and colours.
  const lowMap=new Map([
   [jarG,new T.LatheGeometry([[1,0],[1,.77],[.5,1],[.01,1]].map(p=>new T.Vector2(...p)),5)],
   [ringG,new T.CylinderGeometry(1,1,1,5)],
   [squeezeG,new T.CylinderGeometry(1,.58,1,5)],
   [bunG,new T.SphereGeometry(1,5,3)],[tinyG,new T.OctahedronGeometry(1).setIndex(Array.from({length:24},(_,i)=>i))]
  ])
  let front197=0;let count=0
  function part(g,u,y,v,w,h,d,c,mat=lit,level=0,rx=0,ry=0,rz=0){
   if(level===2)return
   const id=[g.id,mat.id,level].join('/')
   if(!group.has(id))group.set(id,{g,mat,level,items:[]})
   matrix.position.set(-u,y,v+front197);matrix.scale.set(w,h,d);matrix.rotation.set(rx,ry,rz);matrix.updateMatrix()
   group.get(id).items.push([matrix.matrix.clone(),new T.Color(c)])
  }
  const box=(...a)=>part(boxG,...a)
  const disc=(u,y,v,r,h,c,mat,level=0)=>part(ringG,u,y+h/2,v,r,h,r,c,mat,level)
  const face=(k,u,y,v,w,h)=>art.plane(root,k,-u,y,v,w,h)
  const blush=[0xdfa7a3,0xebe2d9,0x91404b,0x302931,0xd3ab8e,0xb37a81,0xf6deca,0x916450]
  function bottle(u,y,v,i,s=1){
   count++
   let c=blush[(i+16)%8],r=(i%4===0?.045:.028)*s,h=(i%4===0?.052:i%4===1?.118:.145)*s
   disc(u,y+.001,v,r*1.024,h*.093,0xe5c9b8,metal,1)
   part(jarG,u,y+.003*s,v,r,h,r,c,lit,1)
   disc(u,y+h*.946,v,r*(i%4?.61:1.017),s*.013,0xf2c18e,metal,1)
   disc(u,y+h*.946+s*.013,v,r*(i%4?.59:1.015),s*(i%4?.029:.014),i%3===0?0x282026:0xe3ba97,metal,1)
   if(i%4===2)box(u-.010*s,y+h*.946+.043*s,v,.046*s,.008*s,.012*s,0x2f2726,lit,1)
   if(i%4!==0){
    box(u,y+.48*h,v+r*.956,r*.975,.37*h,r*.104,0xf5ebe0,lit,1)
    box(u,y+.52*h,v+r*1.017,r*.68,.027*h,r*.032,0x72534d,lit,1)
   }
  }
  function sample(u,y,v,i,row){
   if(row===1&&i>=0){
    // Open powder case with four recessed pans and a hinged mirror.
    count++
    const c=i%2?champ:0x4b3437
    box(u,y+.008,v,.085,.016,.079,c)
    box(u,y+.016,v,.075,.003,.069,0x47302d,lit,1)
    for(let a of [-1,1])for(let b of [-1,1])box(u+.018*a,y+.018,v+.016*b,.033,.004,.029,blush[(i*2+(a+1)+(b+1)/2)%8],lit,1)
    for(let j=0;j<2;j++)box(u,y+.054,v-.053+j*.004,.085-.009*j,.079-.01*j,.006-.004*j,j===0?c:0xc8d2d5,j===0?metal:lit,1,-.365)
   }else if(row===2&&i<1){
    count++
    const c=[0x773847,0xe2b3aa,0xf6e6d9][2+i]
    disc(u,y,v,.022,.021,champ,metal)
    part(squeezeG,u,y+.083,v,.036,.124,.026,c,lit)
    box(u,y+.146,v,.071,.004,.012,c,lit,1)
    box(u,y+.086,v+.021,.027,.022,.002,0xfff9e8,lit,1,.09)
   }else bottle(u,y,v,(3+i+row)%8,.89)
  }
  function lip(u,y,v,i){
   count++;disc(u,y,v,.017,.05,0x28222a,lit)
   disc(u,y+.05,v,.014,.024,0xe8b578,metal,1)
   const red=[0xaa3845,0x76354d,0x8d283d,0xd87662,0xb95e6c][i%5]
   disc(u,y+.074,v,.011,.021,red,lit,1)
   part(tinyG,u,y+.094,v,.011,.008,.011,red,lit,1,0,0,.44)
  }
  function pastry(u,y,v,i){
   count++
   const t=i%4
   if(t===0){
    // Laminated crescent. Successive segments follow a bowed spine.
    for(let j=-3;j<=3;j++){
     let b=1-.068*j*j
     part(bunG,u+j*.027,y+.014+.019*b,v+j*j*.005,.042*b+.006,.035*b,.054*b,j%2?0xc87530:0xedaa56,lit,1,.1,j*.27,.035*j)
    }
   }else if(t===1){
    part(bunG,u,y+.042,v,.113,.046,.064,0xd69a50,lit,1)
    for(let j=-1;j<=1;j++)part(tinyG,u+j*.049,y+.087-.006*j*j,v,.008,.004,.034,0xf4d8a6,lit,1,.03,.44,0)
   }else if(t===2){
    for(let j=0;j<4;j++)box(u,y+.011+j*.022,v,.113,.022,.093,[0x945830,0xffefe2,0xedbc80,0xffebcb][j],lit,1)
    for(let j=-1;j<=1;j++)part(tinyG,u+.031*j,y+.096,v,.016,.018,.016,j===0?0x503246:0xbf3543,lit,1)
   }else{
    disc(u,y,v,.056,.046,0x965323,lit,1)
    disc(u,y+.046,v,.049,.009,0xecc182,lit,1)
    for(let j=0;j<6;j++)part(tinyG,u+Math.cos(j*1.047)*.028,y+.06,v+Math.sin(j*1.047)*.028,.016,.015,.016,j%2?0x5f2935:0xcc3441,lit,1)
   }
  }
  // The bottom of the card reader rests on the existing 1.01 m counter.
  const rear197=face('B2_'+(beauty?'ESKAVE':'CRUMVEL')+'_로고띠',0,2.15,-2.349,1.08,.20);rear197.userData.wallSign197=true
  face('B2_팝업_카드단말화면',1.2,1.16,-1.161,.30,.20)
  box(1.2,1.16,-1.191,.33,.23,.047,0x272c33);box(1.2,1.033,-1.23,.117,.048,.089,champ,metal)
  if(!beauty)face('B2_CRUMVEL_칠판메뉴판',-1.2,1.45,-2.347,1.05,.75).userData.wallSign197=true
  for(const u of [-2.4,2.4]){
   box(u,.99,-2.268,.894,1.73,.054,edge)
   box(u,.26,-2.05,.869,.40,.464,inner)
   for(let j of [-1,1]){
    box(u+j*.213,.277,-1.811,.408,.33,.018,inner)
    box(u+j*.064,.321,-1.797,.074,.013,.012,champ,metal)
    for(let v of [-2.273,-1.845])box(u+j*.422,1.141,v,.026,1.432,.026,champ,metal)
   }
   for(let r=0;r<=4;r++){
    let y=.46+r*.345
    box(u,y,-2.045,.89,.026,.475,inner)
    box(u,y,-1.804,.89,.018,.01,champ,metal)
    if(r===4)continue
    box(u,y+.317,-1.894,.786,.009,.039,0xffead5,acrylic)
    if(beauty){
     for(let j=-3;j<=3;j++)bottle(u+j*.113,y+.013,-1.97,(r*2+(j+3>>1))%8,1.08)
    }else{
     box(u,y+.024,-1.994,.815,.022,.269,0x66432d)
     for(let j=-1;j<=1;j++)pastry(u+j*.246,y+.035,-1.99,(r+j+5)%4)
    }
   }
  }
  front197=.31;box(-.6,.793,.2,1.828,.026,.934,champ,metal)
  box(-.6,.819,.2,1.829,.031,.937,inner)
  // Inset plinth and fluting on the approach side of the freestanding display.
  box(-.6,.137,.658,1.79,.133,.017,edge)
  for(let i=0;i<22;i++)box(-1.456+.0815*i,.49,.658,.013,.557,.016,edge,metal,1)
  if(beauty){
   // One strip of real price labels, from the approved cosmetics range.
   const cards=document.createElement('canvas');cards.width=768;cards.height=96
   const ctx=cards.getContext('2d',{willReadFrequently:true})
   ctx.fillStyle='#fff7e7';ctx.fillRect(0,0,768,96)
   ctx.font='600 39px Pretendard, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillStyle='#3e302d'
   for(let j=0;j<3;j++)ctx.fillText(P80_TABLES.cosme.prices[j],128+j*256,46,222)
   const labels=new T.CanvasTexture(cards);labels.encoding=T.sRGBEncoding;labels.anisotropy=4
   const labelMat=new T.MeshBasicMaterial({map:labels,toneMapped:false})
   for(let j=0;j<3;j++){
    const u=-1.17+.565*j
    const g=new T.PlaneGeometry(.134,.05),uv=g.attributes.uv
    for(let n=0;n<4;n++)uv.setX(n,(uv.getX(n)+j)/3)
    const card=new T.Mesh(g,labelMat)
    card.position.set(-u,.748,.673+front197);root.add(card)
    box(u,.748,.67,.141,.058,.004,champ,metal,1)
    for(let k=0;k<3;k++){
     const y=.856+.043*(2-k),v=-.082+k*.254
     box(u,(.835+y)/2,v,.532,y-.835,.246,j===1?0x493438:0xefd1be)
     for(let i=0;i<5;i++)sample(u+.098*(i-2),y,v,i-2,k+3*(j!==1?1:0))
    }
    box(u,.85,.573,.501,.031,.094,0x40323a)
    for(let i=0;i<8;i++)lip(u+(i-3.5)*.055,.866,.573,i+j)
   }
   disc(1.3,.84,.35,.552,.019,champ,metal)
   disc(1.3,.859,.35,.54,.017,inner)
   disc(1.3,.876,.35,.268,.175,0xdcbcb1)
   disc(1.3,1.051,.35,.272,.017,champ,metal)
   for(let i=0;i<18;i++)bottle(1.3+.414*Math.cos(.349*i),.876,.35+.414*Math.sin(.349*i),[1,2,3,5,6,7][i/3|0],1.32)
   for(let i=0;i<6;i++)bottle(1.3+.177*Math.cos(1.047*i),1.068,.35+.177*Math.sin(1.047*i),5,1.68)
   front197=.39;for(let i=0;i<4;i++)bottle(-2.3+i*.32,.06,1.95,i%2?6:5,5.02)
  }else{
   for(let j=0;j<3;j++){
    let u=-1.184+.585*j
    box(u,.85,.2,.543,.03,.796,0x714633)
    for(let k=-1;k<=1;k++)for(let i=0;i<2;i++)pastry(u+.24*(i-.5),.865,.17+k*.24,j+i)
   }
   box(1.3,1.289,.35,1.12,.018,.633,0xffffff,clear)
   for(let sign of [-1,1]){
    box(1.3,1.12,.35+sign*.304,1.10,.318,.009,0xffffff,clear)
    box(1.3+sign*.554,1.12,.35,.009,.318,.60,0xffffff,clear)
    for(let d of [-1,1])box(1.3+d*.541,1.124,.35+sign*.299,.016,.333,.016,champ,metal)
    box(1.3,1.279,.35+sign*.298,1.10,.016,.014,champ,metal)
   }
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const u=.913+.256*i,v=.223+j*.251
    disc(u,.96,v,.107,.012,0xede1d4,lit,1)
    pastry(u,.972,v,2+j)
   }
   front197=.39;for(let i=0;i<4;i++)for(let j=0;j<5+i;j++){
    const u=-2.3+i*.32,y=.06+j*.097
    box(u,y+.043,1.95,.276,.086,.273,0xb8885d)
    box(u,y+.092,1.95,.284,.011,.279,0xf0d2a5)
    box(u,y+.049,1.95,.043,.10,.285,0x617e73,lit,1);count++
   }
  }
  front197=0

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

  // westWall1971 · the auxiliary name is mounted outside the existing west jamb.
  const name197=root.name,base197=beauty?0xf2dddb:0xede2ca,rail197=0x846648,fx197=beauty?0:Math.PI
  const elements=[
   [0,2.65,2.30,3.40,.40,.098,base197],[-1.691,1.26,2.155,.035,2.40,.041,rail197],[1.691,1.26,2.155,.035,2.40,.041,rail197],
   [1.68,2.47,2.225,.046,.042,.19,rail197],[-1.68,2.47,2.225,.046,.042,.19,rail197],
   [0,2.843,2.30,3.41,.012,.099,champ],[0,2.457,2.30,3.41,.012,.099,champ],
   [0,2.15,-2.37,3.6,.36,.02,base197],[-1.2,1.45,-2.365,beauty?1.1:1.2,beauty?1.3:.9,.02,rail197],
   [nz*2.994,1.70,-2.272,.057,.90,.30,champ]
  ]
  const M=new T.InstancedMesh(boxG,lit,elements.length);M.name='B2 · '+name197
  for(const [i,[u,y,v,w,h,d,c]] of elements.entries()){
    M.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(-u,y,v))
    M.setColorAt(i,new T.Color(c))
  }
  M.userData.wallSign197=true;M.userData.signYaw197=fx197;root.add(M)
  const sheet1971=document.createElement('canvas');sheet1971.width=1024;sheet1971.height=512
  const ink1971=sheet1971.getContext('2d'),bg=beauty?'#F2DDDB':'#EDE2CA',fg=beauty?'#77463D':'#513722'
  glyph1971(ink1971,'side',name197,0,0,160,480,.3,.90,.155,bg,fg,false,true)
  glyph1971(ink1971,'floor',name197,164,0,850,150,1.65,.30,.18,bg,fg)
  const map1971=new T.CanvasTexture(sheet1971);map1971.encoding=T.sRGBEncoding;map1971.anisotropy=4
  const mat1971=new T.MeshBasicMaterial({map:map1971,toneMapped:false})
  function plate1971(W,H,x,y,w,h){
   const G=new T.PlaneGeometry(W,H),uv=G.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(x+w*uv.getX(i))/1024,1-(y+h*(1-uv.getY(i)))/512)
   const p=new T.Mesh(G,mat1971);root.add(p);return p
  }
  const aux1971=plate1971(.3,.9,0,0,160,480)
  aux1971.rotation.y=-nz*Math.PI/2;aux1971.position.set(-nz*3.024,1.70,-2.272)
  aux1971.name='서측 · '+name197;aux1971.userData.wallSign197=true;aux1971.userData.signYaw197=fx197
  const threshold197=plate1971(1.65,.30,164,0,850,150)
  threshold197.name='B2 · 입구 '+name197;threshold197.rotation.x=-Math.PI/2
  threshold197.position.set(0,.069,2.237)
  // Instances with identical cross sections are shared for all viewing distances.
  const all=[...group.values()],fade={value:0},pool=new Map()
  function dissolve(mat,side){
   const key=mat.id+'q'+side
   if(!pool.has(key)){
    const m=mat.clone();m.customProgramCacheKey=()=>'R197-'+side
    m.onBeforeCompile=s=>{
     s.uniforms.r197Blend=fade
     s.fragmentShader='uniform float r197Blend;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      float r197sample=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(r197sample${side===1?'<':'>='}r197Blend)discard;`)
    }
    pool.set(key,m)
   }
   return pool.get(key)
  }
  for(const r of all)if(r.level===1){
   if(lowMap.has(r.g)){
    const lowG=lowMap.get(r.g)
    group.set('far'+r.g.id+'-'+r.mat.id,{g:lowG,mat:dissolve(r.mat,2),level:2,items:r.items})
    r.mat=dissolve(r.mat,1)
   }else r.level=0
  }
  let tris=[0,0,0],calls=[0,0,0]
  for(let {g,mat,level,items} of group.values()){
   let mesh=new T.InstancedMesh(g,mat,items.length)
   for(let j=0;j<items.length;j++){mesh.setMatrixAt(j,items[j][0]);mesh.setColorAt(j,items[j][1])}
   mesh.frustumCulled=false
   ;[root,fine,low][level].add(mesh)
   tris[level]+=g.index.count*items.length/3;calls[level]++
  }
  stores.push({root,fine,low,fade,bounds:new T.Box3(new T.Vector3(287.36,0,z0-2.55),new T.Vector3(293.44,2.42,z0+2.55))})
  stats.push({name:root.name,count,tris,calls,labelPlanes:beauty?3:0,stable197:true,individualsNear:count,individualsFar:count})
 }
 S.userData.showPopup19=(size,frustum)=>{
  for(const b of stores){
   b.root.visible=frustum.intersectsBox(b.bounds)
   const k=Math.max(0,Math.min(1,(size-8)*.5))
   b.fade.value=k*k*(3-2*k)
   b.fine.visible=k<1
   b.low.visible=k>0
  }
 }
 return stats
}

