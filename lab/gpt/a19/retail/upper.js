// AN'S – R19. Existing occupied fixture footprints are the placement table.
// Units are metres. Section authoring y is north. Local v is forward, toward the customer.
// This module shares p80's profile library and the theatre's floor lighting & clipping.
;(function(){
'use strict'
window.R19Upper=function(C,{f,h,info,lamps,field,glass,lit,ring,fits,zones,cores,doors}){
 const {sin,cos,PI,min,max,abs,hypot,floor,round}=Math, E=PI/2,W=-E,N=PI,S=0,pm=[-1,1],T=C.THREE
 const kit=window.PRODKIT.create(T,{seed:211+f})
 const ivory='#f3ecde',milk='#faf6ee',linen='#d9c9ab',bronze='#a58352',brass='#ceb070',oak='#b78a5f',walnut='#614335',cherry='#874632',dark='#30251f',stone='#b8b4a9',steel='#b2bec1',alum='#d2d6d2',slate='#34444d',ink='#21262a',black='#16181b',blue='#486687',teal='#365e60',sage='#92a18b',emerald='#294637',olive='#708549',claret='#842f39',rose='#dba4a0',rust='#af5c39',plum='#5a364e',yellow='#e9ad45',red='#bf392e',orange='#e98344',salt='#e1d8ca',bread='#ca853c'
 const papers=[ivory,ink,teal,rust,'#c7ad77',claret,blue,linen,'#a3adbb',plum,'#526e4e',rose,oak,slate]
 const colorCache=new Map(),rgb=c=>{if(!colorCache.has(c))colorCache.set(c,new T.Color(c).convertSRGBToLinear());return colorCache.get(c)}
 const summary=C.upperStats19={f,fixtures:[],art:{},groups:{},repeated:0,surfaces:[],visible:0}
 const B=new Map(),parts=[],sphere=new T.Sphere(),frustum=new T.Frustum(),proj=new T.Matrix4(),p0=new T.Vector3(),tmp=new T.Object3D()
 // Distant optical surfaces. Keep one silhouette per original object.
 const geom=(id,list,n)=>kit.define(id,l=>new T.LatheGeometry((l===2&&list.length>5?
   [list[0],list[Math.floor(list.length*.34)],list.find(p=>p[0]>=.48)||list[2],list.find(p=>p[1]>=.99)||list[list.length-2],list[list.length-1]]:list).map(([r,y])=>new T.Vector2(max(.00001,r),y)),l===0?n:l===1?max(5,n>>1):4))
 // Diameters/heights are normalized. Wide rims and hollow centres remain separate surfaces.
 geom('bowl',[[0,0],[.26,0],[.29,.06],[.44,.49],[.5,.97],[.5,1],[.455,1],[.43,.68],[.245,.18],[0,.18]],12)
 geom('dish',[[0,0],[.25,0],[.32,.13],[.5,.82],[.5,1],[.467,1],[.335,.4],[0,.35]],12)
 geom('vase',[[.01,0],[.27,0],[.41,.13],[.5,.39],[.47,.61],[.25,.84],[.22,.98],[.26,1],[.18,1],[.15,.76]],10)
 geom('mug',[[.0,0],[.4,0],[.46,.1],[.5,1],[.46,1],[.405,.09],[0,.09]],9)
 geom('bulb',[[.02,0],[.36,.12],[.48,.33],[.5,.53],[.465,.7],[.33,.88],[.16,.97],[0,1]],9)
 geom('cone',[[0,0],[.49,0],[.5,.04],[.31,.98],[.31,1],[0,1]],10)
 geom('foot',[[.0,0],[.47,0],[.47,.054],[.16,.11],[.09,.18],[.075,.44],[.35,.55],[.5,.73],[.415,1],[.37,1],[.443,.75],[.3,.6],[.0,.54]],9)
 kit.define('ring',l=>new T.TorusGeometry(.428,.072,l?3:4,l?7:14))
 kit.define('pillow',l=>{
  let g=new T.BoxGeometry(1,1,1,l&&f!==11?1:2,l&&f!==11?1:2,l&&f!==11?1:2),v=g.attributes.position
  for(let j=0;j<v.count;j++){
   let x=v.getX(j),y=v.getY(j),z=v.getZ(j),r=.72+.22*sqrt01(1-4*y*y)
   v.setXYZ(j,x*(r+.06-abs(z)**4*1.37),.5+y*(1-.77*(x*x+z*z)),z*(r+.06-abs(x)**4*1.37))
  }
  g.computeVertexNormals();return g
 })
 function sqrt01(x){return Math.sqrt(max(0,x))}
 // Only 1 instanced mesh per shape. Three r147 needs explicit aggregate culling.
 // 'range' is the largest camera height in metres at which the feature is useful.
 function put(id,p,yaw,s,c,range=24,rx=0,rz=0){
  let list=B.get(id)
  if(!list)B.set(id,list=[])
  tmp.position.set(...p);tmp.rotation.set(rx,yaw,rz,'YXZ');tmp.scale.set(...s);tmp.updateMatrix()
  list.push({p,s,c:rgb(c),mat:tmp.matrix.clone(),range,r:hypot(...s)})
  summary.repeated++
 }
 function batch(){
  const shared=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:31,specular:0x211f1b})
  for(let [id,list] of B){
   const geo=[0,1,2].map(l=>kit.geo(id,l)||kit.geo(id,1)||kit.geo(id,0))
   const tiles=printed197.includes(id)?new T.InstancedBufferAttribute(new Float32Array(list.length),1):null
   if(tiles)for(const g of geo)g.setAttribute('tile197',tiles)
   let mesh=new T.InstancedMesh(geo[0],tiles?paint197():shared,list.length)
   mesh.frustumCulled=false;mesh.visible=false;mesh.name='R19 · '+id
   mesh.setColorAt(0,rgb(milk));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   C.groups.slice.add(mesh);summary.groups[id]=list.length
   parts.push({list,geo,mesh,tiles,id})
  }
  C.upper19View=(camera,span)=>{
   C.scene.updateMatrixWorld(true)
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
   const lod=span<=8?0:span<=30?1:2
   let total=0,tri=0
   camera.getWorldDirection(cameraVector197)
   local197.copy(C.scene.matrixWorld).invert()
   cameraVector197.transformDirection(local197).negate()
   for(let {list,geo,mesh,tiles,id} of parts){
    mesh.geometry=geo[lod]
    const plateQuarter=lod===2&&id==='plate195'&&f===8,
     cutPrint=lod===2&&!!tiles,
     camQuarter=round(Math.atan2(-cameraVector197.z,cameraVector197.x)/(PI*.5)),
     c4=round(cos(camQuarter*PI*.5)),s4=round(sin(camQuarter*PI*.5))
    let j=0
    for(let obj of list){
     // No change in stock or colour by distance. Only the profile tessellation changes.
     sphere.center.set(...obj.p);sphere.radius=obj.r
     if(!frustum.intersectsSphere(sphere))continue
     if(tiles)tiles.array[j]=obj.tile
     if(id==='box')setCarton197(mesh,j,obj.mat)
     else if(lod===2&&id==='rod197')setCarton197(mesh,j,obj.mat)
     else if(plateQuarter){
      mesh.setMatrixAt(j,obj.mat)
      const attrs=mesh.instanceMatrix.array,u=j*16,r=obj.s[0]
      attrs[u]=r*c4;attrs[u+2]=-r*s4
      attrs[u+8]=r*s4;attrs[u+10]=r*c4
     }else if(cutPrint){
      // Keep each printed face and the cover on its local axis. The long
      // edge of a book can turn towards a grazing camera without UV swaps.
      mesh.setMatrixAt(j,obj.mat)
      const v=mesh.instanceMatrix.array,u=j*16,e=obj.mat.elements
      const {x,y,z}=cameraVector197
      const l=e[0]*x+e[1]*y+e[2]*z, b=e[8]*x+e[9]*y+e[10]*z
      tiles.array[j]=obj.tile+(l<0?128:0)+(b<0?256:0)
      for(let k=0;k<3;k++){
       v[u+k]=(l<0?-1:1)*e[k]
       v[u+8+k]=(b<0?-1:1)*e[8+k]
      }
     }else mesh.setMatrixAt(j,obj.mat)
     mesh.setColorAt(j++,obj.c)
    }
    if(tiles)tiles.needsUpdate=true
    mesh.count=j;mesh.visible=j>0;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    total+=j;tri+=j*(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3
   }
   Object.assign(summary,{visible:total,instancedTriangles:tri,lod})
  }
  C.upper19Free=()=>{material197?.map?.dispose();material197?.dispose();shared.dispose();kit.dispose()}
 }
 const at=(x,y,a,u,v)=>[x+u*cos(a)+v*sin(a),y+u*sin(a)-v*cos(a)]
 function frame(x,y,a=0){
  const xy=(u=0,v=0)=>at(x,y,a,u,v)
  const p=(u,v,z)=>{const [X,Y]=xy(u,v);return [X,h+z,-Y]}
  const b=(u,v,z,w,d,t,c,rot=0)=>C.box(...xy(u,v),h+z,w,d,t,c,a+rot)
  const r=(id,u,v,z,w,d,t,c,range=24,rot=0,rx=0,rz=0)=>put(id,p(u,v,z),a+rot,[w,t,d],c,range,rx,rz)
  const box=(u,v,z,w,d,t,c,range=20,rot=0,rx=0,rz=0)=>r('box',u,v,z,w,d,t,c,range,rot,rx,rz)
  const tube=(u,v,z,d,t,c,range=24)=>r('cyl',u,v,z,d,d,t,c,range)
  const hoop=(u,v,z,w,d,t,c,range=18,rot=0)=>r('ring',u,v,z,w,d,t,c,range,rot)
  const o=(u,v,z,w,d,t,c,range=18,rot=0)=>r('mound197',u,v,z,w,d,t,c,range,rot)
  const bun=(u,v,z,w,d,t,c,range=35,rot=0)=>r('pillow',u,v,z,w,d,t,c,range,rot)
  const art=(key,u,v,z,w,t,rot=0)=>{
   const m=R19Art.plane(C.groups.slice,key,...p(u,v,z),w,t,a+rot)
   summary.art[key]=(summary.art[key]||0)+1
   summary.surfaces.push([key,...p(u,v,z),w,t,a+rot])
   return m
  }
  const bar=(u,v,z,U,V,Z,rad,c)=>C.bar(...xy(u,v),h+z,...xy(U,V),h+Z,rad,c,5)
  const sub=(u,v,ang=0)=>frame(...xy(u,v),a+ang)
  const ao=(u,v,z,w,d,opacity=.38)=>{const m=C.ao(...xy(u,v),h+z,w,d,opacity);m.rotation.z=a;return m}
  const text=(t,u,v,z,w,H,fg,bg,rot=0)=>C.text(t,...xy(u,v),h+z,w,H,a+rot,fg,bg)
  return {x,y,a,p,xy,b,r,tube,hoop,box,o,bun,art,bar,sub,ao,text}
 }
 function display(F,z,w,d,base,top=ivory,u=0,v=0){
  const {b,ao}=F
  ao(u,v,.024,w*1.76,d*1.82)
  b(u,v,.009,w-.135,d-.119,.068,dark)
  b(u,v,.077,w-.048,d-.048,z-.141,base)
  b(u,v,z-.064,w-.023,d-.022,.016,bronze)
  b(u,v,z-.048,w,d,.048,top)
 }
 // Acrylic price slips are physical tent cards. No invented prices, lettering or brands.
 function tag(F,u,v,z,c=slate){
  F.box(u,v,z,.082,.042,.005,c,11)
  F.box(u,v,z+.005,.079,.005,.046,milk,11,0,-.26)
  F.box(u,v+.001,z+.008,.075,.005,.009,c,11,0,-.26)
 }
 function pos(F,u,v,z,artKey){
  const {box,b,tube,art}=F
  b(u,v,z,.218,.161,.018,ink)
  b(u,v,z+.018,.059,.068,.17,steel)
  b(u,v,z+.152,.43,.055,.268,ink)
  if(artKey)art(artKey,u,v+.029,z+.286,.41,.25)
  else{
   b(u,v-.031,z+.166,.401,.008,.239,slate)
   box(u,v+.034,z+.247,.135,.016,.06,black)
   box(u,v+.045,z+.259,.107,.008,.036,steel)
   for(let i=0;i<4;i++)box(u+.172-i*.012,v+.029,z+.202,.006,.006,.013,brass)
  }
  box(u+.302,v+.037,z,.12,.17,.051,black)
  box(u+.302,v+.004,z+.051,.09,.064,.006,teal)
  for(let j=-1;j<=1;j++)for(let k=0;k<3;k++)box(u+.302+j*.022,v+.053+k*.021,z+.051,.016,.012,.008,k===2?emerald:steel,10)
 }
 function drink(F,u,v,z,kind=0){
  const {r,tube,hoop}=F
  if(kind===1){
   r('foot',u,v,z,.071,.071,.152,steel,12)
   tube(u,v,z+.115,.059,.013,claret,12)
  }else{
   r('mug',u,v,z,.078,.078,.081,kind?teal:milk,16)
   hoop(u+.041,v,z+.045,.055,.044,.059,kind?teal:milk,12)
   tube(u,v,z+.065,.067,.004,walnut,16)
  }
 }
 function food(F,u,v,z,id,scale=1,variant=0){
  const {r,tube,o,box}=F,s=scale
  const bowl=/식당 (3|4|9|11)$/.test(id)
  if(bowl){
   const rim=id==='식당 4'?ink:id==='식당 9'?oak:ivory
   r('bowl',u,v,z,.225*s,.225*s,.089*s,rim,19)
   tube(u,v,z+.067*s,.19*s,.008*s,id==='식당 11'?cherry:[linen,rust,'#dbc890',orange][variant%4],13)
   for(let i=0;i<4;i++)o(u+.049*s*cos(i*1.57+variant),v+.049*s*sin(i*1.57+variant),z+.074*s,.06*s,.054*s,.026*s,id==='식당 9'?milk:[red,olive,yellow,milk][(i+variant)%4],11)
   return
  }
  r('dish',u,v,z,.246*s,.246*s,.024*s,ivory,20)
  const sushi=/식당 8|KAIRO/.test(id),pastry=/카페|디저트/.test(id)
  if(sushi){
   for(let j=-1;j<=1;j++){
    F.bun(u+j*.062*s,v,z+.014*s,.058*s,.095*s,.039*s,milk,12)
    F.bun(u+j*.062*s,v,z+.043*s,.061*s,.101*s,.019*s,[orange,claret,'#fbb674'][j+1],12)
   }
  }else if(pastry){
   if(variant%3===1){
    for(let k=-1;k<=1;k++){
     let c=[rose,sage,bread][k+1],x=u+k*.053*s
     o(x,v,z+.015*s,.051*s,.061*s,.021*s,c,19)
     tube(x,v,z+.033*s,.047*s,.008*s,ivory)
     o(x,v,z+.041*s,.051*s,.061*s,.021*s,c,19)
    }
    return
   }
   if(variant%3===2){
    tube(u,v,z+.019*s,.126*s,.024*s,bread)
    tube(u,v,z+.043*s,.115*s,.012*s,milk)
    for(let k=0;k<7;k++)o(u+.039*s*sin(k*.91),v+.039*s*cos(k*.91),z+.055*s,.031*s,.026*s,.032*s,k%2?claret:red)
    return
   }
   box(u,v,z+.021*s,.102*s,.115*s,.068*s,variant>2?walnut:bread,19)
   box(u,v,z+.089*s,.102*s,.115*s,.018*s,milk,15)
   box(u,v,z+.051*s,.103*s,.116*s,.011*s,rose,15)
   o(u,v,z+.106*s,.04*s,.042*s,.039*s,red,14)
   o(u+.018*s,v,z+.129*s,.031*s,.015*s,.017*s,olive,14)
  }else{
   const pasta=/식당 7|FORNELLA/.test(id),cold=/식당 12|SORAE/.test(id)
   o(u,v,z+.012*s,.147*s,.115*s,.045*s,pasta?'#c78738':cold?olive:'#79412c',16)
   for(let j=0;j<4;j++){let a=j*1.56
    o(u+.066*s*cos(a),v+.064*s*sin(a),z+.027*s,.049*s,.028*s,.024*s,[olive,red,olive,bread][j],13,a)
   }
   if(pasta)for(let j=-1;j<=1;j++)box(u+j*.032*s,v,z+.055*s,.011*s,.09*s,.007*s,ivory,9,.22)
  }
 }
 function table(F,name,k,outside=false){
  const {b,r,tube,box,bun,bar,ao,sub}=F, dine=!name?.includes('카페')
  const style=outside?teal:dine?[claret,teal,walnut,olive][k%4]:rose
  ao(0,0,.019,2.83,1.56,.42)
  if(k%2===0){b(0,0,.71,.986,.783,.056,dine?oak:milk);b(0,0,.683,.928,.739,.027,bronze)}
  else{tube(0,0,.706,.925,.06,ivory,200);tube(0,0,.686,.882,.02,bronze,34)}
  tube(0,0,.016,.464,.045,ink,80);tube(0,0,.061,.078,.625,dark,100)
  for(const s of pm){
   const x=.744*s
   for(let j of pm)for(let i of pm)bar(x+.176*j,.171*i,.016,x+.129*j,.138*i,.405,.021,walnut)
   b(x,0,.387,.405,.455,.052,walnut)
   bun(x,0,.424,.438,.457,.078,style,110)
   for(let i of pm)bar(x+s*.156,.182*i,.429,x+s*.228,.182*i,.858,.019,walnut)
   bun(x+s*.217,0,.617,.079,.465,.255,style,99)
   if(k%3!==1){
    box(s*.284,0,.767,.311,.407,.004,salt,23)
    food(F,s*.271,.022,.772,name||'식당 12',.91)
    drink(F,s*.289,-.154,.772,dine?1:0)
    for(let i=0;i<2;i++)box(s*.284,.154+.017*i,.772,.19,.008,.008,brass,11)
   }else drink(F,s*.271,-.04,.767,0)
  }
  if(outside){
   tube(0,0,.767,.046,1.895,walnut,150)
   for(let j=0;j<10;j++){
    const a=PI*.2*j,b=a+PI*.2
    const G=new T.BufferGeometry(),verts=[[0,2.683,0],[1.025*cos(a),2.357,1.025*sin(a)],[1.025*cos(b),2.357,1.025*sin(b)]]
    G.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([x,z,v])=>F.p(x,v,z)),3))
    G.computeVertexNormals();C.add(new T.Mesh(G,C.mtl(j%2?sage:linen)))
    bar(0,0,2.667,1.023*cos(a),1.023*sin(a),2.344,.009,walnut)
   }
   tube(0,0,2.65,.083,.07,bronze,80)
  }else{
   r('vase',0,0,.767,.078,.078,.096,style,18)
   tube(0,0,.858,.009,.084,emerald,11);F.o(0,0,.931,.056,.051,.052,rose,11)
  }
 }

 // 7F. Name, art stem, work bay, facing, wall finish, customer entrance, minor centre adjustment.
 const restaurants={
  '식당 3':['식당3',2,S,'#3e5866',14.5,53.95,E],
  '식당 4':['식당4',2,E,'#5a4632',10.46,37.15,E],
  '식당 6':['식당6',3,E,'#3a2e2a',14.94,19.36,1.74],
  '식당 7':['식당7',3,E,'#6b3b2e',18.27,10.66,2.07,-.4],
  '카페(공원 전망)':['카페',1,N,'#4f6a4a',39.54,-1.58,N],
  '디저트 카페':['디저트',1,N,'#b9968a',51.91,1.24,N+.49,0,-.2],
  '식당 8':['식당8',4,W,'#2c3a45',61.8,10.8,1.03-PI,.4],
  '식당 9':['식당9',4,W,'#6e3a34',65.07,19.43,1.42-PI],
  '식당 11':['식당11',3,W,'#33363b',69.56,37.15,W],
  '식당 12':['식당12',2,S,'#6b7b4e',65.5,53.96,W]
 }
 function hanging(F,key,w=1.8,H=.3,height=2.523){
  const {b,art}=F
  for(let s of pm)b(s*w*.41,0,height+H/2+.026,.021,.022,3.64-height-H/2-.026,bronze)
  b(0,0,height-H/2-.027,w+.058,.124,H+.054,bronze)
  b(0,0,height-H/2-.018,w+.036,.129,H+.036,dark)
  b(0,0,height-H/2-.035,w-.084,.071,.008,lit)
  for(let s of pm)art(key,0,s*.067,height,w,H,s<0?PI:0)
 }
 function espresso(F,u,v,z){
  const {b,box,tube,r}=F
  b(u,v,z,.564,.372,.047,ink)
  b(u,v-.124,z+.047,.553,.116,.259,slate)
  b(u,v,z+.306,.582,.403,.131,alum)
  for(let s of pm){
   b(u+s*.253,v+.008,z+.047,.04,.328,.259,steel)
   tube(u+s*.115,v+.093,z+.255,.109,.051,ink)
   box(u+s*.122,v+.204,z+.268,.03,.194,.027,walnut)
   drink(F,u+s*.115,v+.048,z+.047)
   for(let i=0;i<3;i++)box(u+s*(.054+.026*i),v+.204,z+.378,.014,.008,.011,ink)
  }
  for(let j=-2;j<=2;j++)r('mug',u+j*.092,v,z+.437,.079,.079,.072,milk,15)
  b(u-.424,v,z,.193,.283,.105,ink)
  tube(u-.424,v-.05,z+.105,.131,.206,steel)
  r('cone',u-.424,v-.05,z+.311,.207,.207,.165,walnut,21)
  tube(u-.424,v-.05,z+.476,.144,.019,dark)
 }
 function glassCase(F,x,y,z,w,name){
  const {b,box,sub}=F
  b(x,y,z,w,.472,.055,bronze)
  for(let s of pm){
   b(x+s*(w/2-.009),y,z+.054,.018,.472,.515,glass)
   for(let j of pm)b(x+s*(w/2-.022),y+j*.225,z+.055,.018,.018,.514,bronze)
  }
  b(x,y+.229,z+.055,w-.045,.009,.512,glass)
  b(x,y,z+.303,w-.036,.438,.012,steel)
  b(x,y,z+.564,w,.475,.015,glass)
  for(let j of [0,1]){
   const Z=z+(j?.315:.055)
   b(x,y-.206,Z+.217,w-.044,.017,.013,lit)
   for(let i=-1;i<2;i++){
    let u=x+i*(w-.08)/3
    food(F,u,y-.016,Z,name,.86,i+1+j*3)
    tag(F,u,y+.17,Z)
   }
  }
 }
 // Service and order counters have distinct footprints; a trolley can roll between them.
 function prep197(name){
  return name==='식당 3'?.83:name==='식당 12'?-.83:0
 }
 function kitchen(F,name,key,color){
  if(!name.includes('카페')){
   const base=F,rear=F.sub(prep197(name),-.13),pass=F.sub(0,.13)
   F={...F}
   for(const code of ['b','box','tube','hoop','bun','sub']){
    F[code]=(u,v,...args)=>(v>0?pass:rear)[code](u,v,...args)
   }
   F.r=(id,u,v,...args)=>(v>0?pass:rear).r(id,u,v,...args)
   F.art=(...args)=>rear.art(...args)
   // ao belongs to the centre of the floor, and to each worktop, respectively.
   F.ao=(u,v,...args)=>(v===0?base:v>0?pass:rear).ao(u,v,...args)
  }
  const {b,box,bar,tube,r,hoop,bun,ao}=F,isCafe=name.includes('카페')
  display(F,.917,2.28,.566,color,ivory,0,.775)
  display(F,.886,2.28,.572,isCafe?walnut:steel,isCafe?oak:alum,0,-.781)
  for(let j=-14;j<=14;j++)b(j*.074,1.039,.118,.024,.019,.711,walnut)
  b(0,1.05,.831,2.157,.016,.017,lit)
  b(0,-1.034,.886,2.268,.062,1.341,color)
  for(let j=-10;j<=10;j++)box(j*.105,-.994,.89,.014,.014,1.251,isCafe?oak:slate,12)
  b(0,-.953,1.568,1.69,.082,.681,brass)
  b(0,-.906,1.587,1.644,.024,.645,ink)
  F.art('7F_'+key+'_메뉴판',0,-.891,1.91,1.6,.6)
  b(0,-.917,2.239,2.282,.283,.068,color)
  b(0,-.793,2.233,2.192,.023,.006,lit)
  // Kitchen worktop, extraction grille, raised pass and undercounter refrigerator.
  if(isCafe){
   espresso(F,-.299,-.746,.887)
   for(let j=0;j<4;j++){
    let u=.248+j*.164
    tube(u,-.792,.887,.125,.216,[walnut,bronze,linen,ink][j])
    tube(u,-.792,1.103,.13,.02,milk)
    box(u,-.727,.96,.064,.009,.042,ivory)
   }
  }else{
   b(-.516,-.766,.886,.991,.495,.029,ink)
   b(-.516,-.789,1.381,1.027,.453,.123,steel)
   for(let j=-7;j<=7;j++)box(-.516+j*.063,-.559,1.419,.045,.012,.029,slate)
   for(let s of pm){
    const u=-.516+s*.249
    tube(u,-.765,.915,.328,.012,dark)
    r('bowl',u,-.76,.927,.308,.308,.127,name==='식당 9'?oak:ink,28)
    tube(u,-.76,1.054,.308,.021,name==='식당 9'?oak:steel)
    tube(u,-.76,1.075,.062,.043,dark,13)
    for(let j of pm)box(u+j*.16,-.76,1.017,.064,.06,.021,bronze)
   }
   b(.394,-.756,.886,.544,.406,.022,slate)
   tube(.422,-.922,.908,.034,.246,steel)
   box(.422,-.851,1.143,.034,.18,.023,steel)
   for(let i=0;i<2;i++){
    const u=.833+.119*i
    tube(u,-.733,.889,.086,.153,i?cherry:walnut)
    tube(u,-.733,1.042,.038,.081,brass)
   }
   b(.58,-.505,.137,.915,.035,.638,alum)
   b(.58,-.475,.677,.763,.044,.038,dark)
  }
  // glassCase owns its own frame and translates the wares in local coordinates.
  glassCase(F,-.465,.766,.917,1.184,name)
  pos(F,.546,.731,.917)
  for(let s of pm){
   b(s*1.102,-.985,.886,.043,.045,1.357,brass)
   b(s*1.073,.78,.917,.051,.53,.058,brass)
  }
  if(!isCafe){ao(0,0,.02,3,2.7,.2);return}
  const side=F.sub(.943,-.15,E)
  side.b(0,0,.012,.62,.278,.348,color)
  side.bun(0,0,.36,.662,.327,.115,linen,80)
  ao(0,0,.02,3,2.7,.2)
 }
 function fridge(F,u,v,z,c=milk){
  const {b,box}=F
  b(u,v,z,.767,.641,1.747,slate)
  for(let j of pm){
   b(u+j*.191,v+.342,z+.082,.374,.073,1.059,c)
   b(u+j*.191,v+.342,z+1.166,.374,.073,.554,c)
   b(u+j*.191,v+.36,z+1.146,.358,.03,.012,ink)
   box(u+j*.054,v+.401,z+.686,.027,.043,.387,steel)
  }
  b(u+.209,v+.384,z+1.325,.173,.018,.229,ink)
  for(let i=0;i<3;i++)box(u+.158+.052*i,v+.395,z+1.457,.022,.007,.018,i?alum:blue,11)
  b(u-.197,v+.384,z+.621,.21,.011,.304,dark)
  b(u-.197,v+.41,z+.62,.224,.051,.026,steel)
  box(u-.197,v+.412,z+.851,.137,.041,.023,steel)
 }
 function washer(F,u,v,z,stove=false){
  const {b,box,r,hoop}=F
  b(u,v,z,.741,.617,.824,steel)
  b(u,v+.331,z+.02,.729,.052,.664,stove?ink:salt)
  if(stove){
   b(u,v+.365,z+.115,.61,.023,.379,slate)
   b(u,v+.388,z+.573,.586,.057,.032,steel)
   b(u,v,z+.824,.749,.639,.021,ink)
   for(let i of pm)for(let j of pm)F.tube(u+i*.181,v+j*.147,z+.846,.223,.009,dark)
  }else{
   hoop(u,v+.38,z+.355,.48,.408,.48,steel,58)
   hoop(u,v+.388,z+.355,.395,.423,.395,ink,36)
   r('cyl',u,v+.362,z+.355,.373,.373,.032,slate,60,0,E)
   r('cyl',u,v+.392,z+.355,.29,.29,.008,ink,15,0,E)
  }
  b(u,v+.332,z+.696,.73,.067,.113,alum)
  b(u+.2,v+.369,z+.709,.256,.008,.081,ink)
  for(let i=0;i<2;i++)r('cyl',u-.275+i*.105,v+.366,z+.75,.067,.067,.03,dark,25,0,E)
 }
 const screens=['9F_화면1_바탕화면','9F_화면2_사진보정','9F_화면3_게임','9F_화면4_소형가전','9F_화면5_스마트홈','9F_화면6_영상편집']
 function monitor(F,u,v,z,n,w=.54,laptop=false){
  const {b,box,art,bar}=F,t=w*.59,dy=laptop?.048:.151
  if(laptop)b(u,v+.127,z,w+.02,.28,.024,steel)
  else{
   b(u,v,z,w*.481,.173,.016,steel)
   b(u,v-.016,z+.016,w*.114,.043,dy+.09,ink)
  }
  b(u,v,z+dy,w+.026,.045,t+.028,ink)
  art(screens[n%6],u,v+.024,z+dy+t/2+.014,w,t)
  b(u,v+.146,z+(laptop?.025:0),w*.692,.127,.012,slate)
  for(let j=0;j<4;j++)box(u,v+.103+j*.029,z+(laptop?.037:.012),w*.63,.008,.004,stone,8)
  if(!laptop)F.o(u+w*.412,v+.146,z,.062,.101,.037,ink,13)
  else box(u,v+.233,z+.024,.118,.053,.002,stone)
  bar(u,v-.047,z+dy+.061,u+w*.274,v-.175,z+.007,.004,ink)
  tag(F,u-w*.409,v+.161,z+(laptop?.025:0))
 }
 function mobiles(F){
  const {r,b,box,bar,art}=F
  for(let i=0;i<7;i++){
   let u=(i-3)*.23
   b(u,.01,.821,.129,.139,.021,stone)
   box(u,.005,.842,.068,.017,.105,steel)
   if(i===0||i===6){
    b(u,.021,.916,.154,.082,.091,ink)
    r('cyl',u,.056,.958,.071,.071,.086,black,27,0,E)
    r('cyl',u,.142,.958,.053,.053,.008,teal,17,0,E)
    box(u-.053,.029,1.007,.027,.042,.017,dark)
   }else{
    b(u,.039,.889,.088,.015,.169,ink)
    b(u,.048,.901,.078,.003,.143,[teal,blue,slate,plum,bronze][i-1])
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)box(u+(j-1)*.021,.051,.913+k*.021,.013,.002,.013,papers[2*k+j],7)
    bar(u,.035,.892,u+.048,-.073,.84,.003,ink)
   }
   tag(F,u,.225,.821)
  }
 }

 // Convert a repeated display on its own plinth. No extra bay, opening or sign.
 function checkout(F,kind){
  const {b,box,bar,sub}=F,isTech=kind==='tech',z=isTech?.821:.893
  const base=isTech?slate:walnut
  display(F,z,isTech?2.033:1.91,isTech?.861:.754,base,ivory)
  b(0,isTech?.409:.36,z-.109,isTech?1.984:1.84,.022,.014,brass)
  if(!isTech)for(let j=-16;j<=16;j++)box(j*.054,.359,.123,.023,.022,.611,oak,38)
  pos(F,.116,-.048,z)
  // Receipt printer, paper slot and bag with folded gussets and two standing handles
  b(.575,-.126,z,.161,.198,.134,ink)
  b(.575,-.083,z+.132,.116,.028,.009,steel)
  box(.575,-.082,z+.14,.097,.006,.047,ivory,21,0,-.3)
  const G=sub(.754,.179,.123)
  G.box(0,0,z,.251,.137,.021,walnut)
  for(let i of pm){
   G.box(0,i*.065,z,.251,.009,.295,linen,48)
   G.box(i*.121,0,z,.009,.126,.293,oak,48)
   G.box(0,i*.065,z+.276,.25,.012,.019,bronze,27)
   for(let j of pm)G.bar(.068*j,i*.061,z+.264,.04*j,i*.037,z+.37,.005,dark)
   G.bar(-.04,i*.037,z+.37,.04,i*.037,z+.37,.005,dark)
  }
  if(isTech)monitor(F,-.522,-.088,z,5,.49,true)
  else if(kind==='china'){
   pottery(F,-.629,-.055,z,2,1)
   tag(F,-.633,.237,z)
  }else{
   lamp(F,-.711,-.071,z,brass,.9)
   for(let i=0;i<5;i++)box(-.48+.029*i,.102,z+.014*i,.176,.214,.014,[olive,oak,stone,claret,blue][i],23,.11*i)
  }
 }
 function demo(F,k){
  const {b,tube,bun,box}=F
  display(F,.78,2.02,.744,slate,ivory,0,-.139)
  b(0,.221,.654,1.961,.021,.02,brass)
  for(const i of pm){
   const u=i*.494
   monitor(F,u,-.188,.78,k?1:4,.593,i<0)
   tube(u,.449,.014,.367,.031,slate,83)
   tube(u,.449,.045,.071,.348,steel,83)
   tube(u,.449,.392,.26,.023,slate,74)
   bun(u,.449,.411,.415,.377,.092,k?teal:walnut,85)
   for(const j of pm)b(u+j*.145,.607,.426,.023,.027,.222,steel)
   bun(u,.608,.566,.406,.067,.202,k?teal:walnut,69)
  }
 }
 function connected(F){
  const {b,box,r,art}=F
  display(F,.101,1.939,.802,teal,steel)
  b(0,-.328,.101,1.868,.087,1.972,stone)
  // Wall unit, reversible air-guide vane and a connected appliance controller.
  b(-.299,-.183,1.628,1.114,.216,.324,ivory)
  b(-.299,-.072,1.663,1.041,.023,.061,slate)
  box(-.299,-.054,1.664,.976,.079,.014,steel,27,0,-.21)
  for(let i=0;i<17;i++)box(-.74+i*.055,-.056,1.679,.005,.024,.039,steel,11)
  b(.114,-.057,1.82,.081,.006,.024,ink)
  b(.471,-.219,1.07,.555,.112,.349,ink)
  art(screens[4],.471,-.159,1.244,.534,.323)
  washer(F,-.462,.004,.101)
  b(-.458,-.029,.929,.784,.569,.043,slate)
  // Tower air purifier on a separate circular plinth.
  F.tube(.458,-.017,.101,.426,.055,ink,72)
  F.tube(.458,-.017,.156,.41,.696,ivory,92)
  for(let j=0;j<12;j++)F.tube(.458,-.017,.235+.024*j,.413,.008,stone,24)
  F.tube(.458,-.017,.852,.408,.043,ink,76)
  for(let j=0;j<5;j++)F.tube(.458,-.017,.895+.002*j,.34-.048*j,.002,j%2?slate:steel)
  tag(F,.173,.236,.101)
 }
 function appliances(F,name,k){
  if(name==='스마트홈 가전')return connected(F)
  if(name.includes('체험관')&&k===3||name==='IT 1'&&k===4)return checkout(F,'tech')
  if(name.includes('체험관')&&k===0||name==='IT 1'&&k===3)return demo(F,k)
  const {b,box,bun,art,sub,tube}=F
  const tall=/대형|스마트홈/.test(name)
  if(tall){
   display(F,.102,2.012,.91,slate,steel)
   if(k===0||k===3){
    fridge(F,-.459,-.028,.102,k?alum:milk)
    washer(F,.455,-.061,.102)
    if(k===0)washer(F,.455,-.061,.935)
    else{
     b(.455,-.061,.928,.741,.627,.52,stone)
     b(.455,.254,.963,.69,.013,.453,ink)
     b(.455,.266,1.012,.491,.013,.338,slate)
     b(.743,.281,1.109,.076,.028,.16,steel)
    }
   }else if(k===1){
    b(0,-.273,.102,1.944,.088,1.773,walnut)
    b(0,-.191,.813,1.625,.106,.967,ink)
    art(screens[2],0,-.135,1.297,1.594,.935)
    b(0,-.11,.102,1.731,.287,.413,ivory)
    for(let i of pm)b(i*.435,.049,.142,.845,.051,.314,stone)
    b(0,-.057,.52,1.281,.152,.09,ink)
    for(let i=-8;i<=8;i++)box(i*.071,.022,.55,.026,.007,.031,slate,13)
    tube(-.762,.013,.522,.096,.166,black)
   }else{
    fridge(F,.469,-.038,.102,stone)
    washer(F,-.476,-.042,.102,true)
    b(-.476,-.255,.102,.811,.043,1.713,slate)
    b(-.476,.03,1.553,.784,.292,.245,ivory)
    for(let j=0;j<5;j++)box(-.476,.181,1.57+j*.013,.688,.018,.007,steel,14)
   }
   tag(F,-.906,.247,.102)
  }else{
   display(F,.821,2.033,.879,name.includes('체험관')?slate:stone,ivory)
   b(0,.421,.705,1.973,.017,.014,lit)
   if(name.includes('모바일')||(/IT/.test(name)&&k===2))mobiles(F)
   else if(name.includes('소형')&&k%2){
    espresso(F,-.358,-.057,.821)
    F.r('vase',.515,-.02,.894,.266,.266,.294,steel,36)
    tube(.515,-.02,.821,.297,.073,slate)
    F.hoop(.698,-.021,1.048,.151,.244,.209,ink)
    tag(F,.53,.26,.821)
   }else{
    const n=name.includes('체험관')?4:name.includes('소형')?3:k%6
    for(let j=-1;j<=1;j++)monitor(F,j*.629,-.095,.821,j===0?n:(2*k+j+6)%6,.522,!!((j+k+1)%2))
   }
  }
 }
 function lamp(F,u,v,z,c=bronze,s=1){
  F.tube(u,v,z,.177*s,.021*s,c);F.tube(u,v,z+.021*s,.028*s,.315*s,c)
  F.r('cone',u,v,z+.276*s,.264*s,.264*s,.182*s,ivory,55)
  F.tube(u,v,z+.459*s,.16*s,.009*s,brass,14)
  F.tube(u,v,z+.333*s,.08*s,.142*s,milk,14)
 }
 function sofa(F,c=teal,w=1.92){
  const {b,box,bun,ao}=F
  ao(0,0,.023,w*1.62,1.61)
  for(let j of pm)for(let i of pm)box(j*(w/2-.136),i*.246,.01,.056,.067,.114,walnut,55)
  b(0,0,.124,w-.082,.677,.199,walnut)
  bun(0,-.276,.288,w,.23,.552,c,165)
  for(let s of pm){
   bun(s*(w/2-.087),0,.212,.186,.741,.386,c,120)
   bun(s*(w-.288)/4,.081,.305,(w-.31)/2,.541,.168,c,125)
   bun(s*(w-.3)/4,-.153,.402,(w-.304)/2,.206,.431,c,120)
   F.r('pillow',s*(w*.5-.342),.015,.448,.274,.116,.272,s<0?linen:rust,45,.21*s,-.21,-s*.17)
  }
 }
 function bed(F,k){
  const {b,bun,box,ao,sub}=F
  const textile=[sage,blue,rose,linen][k%4],timber=k%2?walnut:oak
  ao(0,0,.024,3.22,2.04)
  for(let i of pm)for(let j of pm)box(i*.839,j*.436,.014,.069,.068,.126,timber,78)
  b(0,0,.14,2.042,1.169,.141,timber)
  bun(.01,0,.258,1.992,1.142,.253,ivory,144)
  b(-.977,0,.217,.111,1.2,.674,timber)
  for(let i of pm){
   bun(-.904,i*.278,.482,.092,.548,.366,stone,73)
   bun(-.617,i*.265,.497,.452,.493,.134,milk,118)
   bun(-.48,i*.247,.555,.279,.414,.139,textile,46)
  }
  bun(.338,0,.466,1.372,1.188,.152,textile,133)
  for(let i of pm)bun(.341,i*.558,.342,1.346,.104,.195,textile,62)
  bun(-.228,0,.566,.307,1.129,.098,milk,94)
  bun(.704,0,.565,.438,1.134,.095,k%2?linen:rust,82)
  for(let j=-2;j<=2;j++){
   const x=.704+j*.065
   box(x,0,.663-.0019*j*j,.011,1.014,.003,ivory,11)
  }
 }
 function textiles(F,k){
  const {b,box,bun,ao}=F,mat=k%2?walnut:oak
  b(0,-.245,.018,1.901,.075,1.792,mat)
  b(0,0,.018,1.897,.548,.117,mat)
  for(let i of [-1,0,1])b(i*.937,0,.135,.039,.547,1.675,mat)
  for(let j=0;j<4;j++){
   const z=.135+j*.414
   b(0,0,z,1.908,.55,.034,mat)
   for(let i of pm){
    for(let m=0;m<3;m++)bun(i*.469,.007,z+.035+m*.103,.724,.417,.131,[linen,sage,blue,ivory,rose,slate,stone][(j*3+m+i+k+7)%7],47)
    tag(F,i*.457,.246,z+.034)
   }
  }
  b(0,0,1.795,1.965,.578,.069,mat)
  b(0,.224,1.775,1.891,.026,.02,lit)
  ao(0,0,.024,3.16,1.24)
 }
 function diningSet(F,k){
  const {b,box,bun,ao}=F
  const mat=k%2?walnut:oak
  ao(0,0,.024,2.727,2.106)
  for(let j of pm){
   for(let i of pm)box(j*.606,i*.255,.011,.077,.068,.695,mat,120)
   for(let m of pm){
    const u=j*.361,v=.498*m
    box(u,v,.351,.404,.33,.055,mat,110)
    for(let r of pm)for(let w of pm)box(u+.149*r,v+.113*w,.014,.032,.032,.337,mat,65)
    bun(u,v,.399,.416,.339,.072,linen,120)
    b(u,v+.139*m,.405,.394,.052,.424,mat)
    F.r('dish',u,m*.183,.773,.223,.223,.033,ivory,19)
   }
  }
  b(0,0,.706,1.511,.71,.064,mat)
  b(0,0,.77,.282,.717,.003,teal)
  F.r('vase',0,0,.773,.168,.168,.265,stone,30)
 }
 function sideboard(F,k){
  const {b,box,ao,sub}=F
  const mat=k%2?walnut:oak
  display(F,.775,1.938,.524,mat,ivory)
  for(let j=-1;j<=1;j++){
   b(j*.607,.247,.135,.589,.036,.494,k%2?oak:linen)
   box(j*.607,.272,.526,.181,.028,.016,bronze)
  }
  b(0,-.162,.775,.923,.053,.711,mat)
  b(0,-.132,.813,.853,.012,.661,milk)
  // Framed, low-relief ceramic vessels instead of a painted decor substitute.
  for(let j=-1;j<=1;j++){
   F.r('vase',j*.205,.045,.775,[.114,.215,.174][j+1],.168,[.242,.351,.173][j+1],[rust,teal,linen][j+1],42)
  }
  for(let i of pm)lamp(F,i*.698,.042,.775,brass,.963)
 }
 function pottery(F,u,v,z,i,m){
  const {b,r,hoop,tube}=F
  const shade=[ivory,teal,slate,rose,stone,claret,olive][(i+m)%7]
  if(i===0||i===4){
   for(let t=0;t<3;t++)r('dish',u,v,z+.034*t,.244,.244,.033,t===1?shade:ivory,27)
   r('bowl',u,v,z+.103,.197,.197,.081,shade,33)
  }else if(i===1){
   for(let k of pm){
    r('mug',u+k*.074,v,z,.107,.107,.142,k===1?shade:milk,43)
    hoop(u+k*.137,v,z+.079,.066,.065,.091,shade,18)
   }
  }else if(i===2){
   r('bowl',u,v,z,.242,.242,.176,shade,63)
   tube(u,v,z+.176,.242,.024,steel)
   tube(u,v,z+.2,.056,.029,walnut)
   for(let j of pm)F.box(u+j*.133,v,z+.138,.066,.052,.029,walnut)
  }else{
   r('vase',u,v,z,.139,.139,.236,shade,51)
   for(let s of pm)F.bar(u,v,z+.192,u+.071*s,v,z+.299,.005,olive)
  }
 }
 function ceramics(F,k){
  let {b,box,sub,ao}=F
  if(k%3===0){
   display(F,.747,1.995,.895,slate,oak)
   b(0,-.169,.747,1.877,.431,.154,stone)
   for(let i=0;i<5;i++)for(let t of [0,1]){
    let x=(i-2)*.346
    pottery(F,x,t?-.177:.197,t?.901:.747,(i+2*t+k)%5,k+t)
    if(!t)tag(F,x,.378,.747)
   }
  }else{
   let mat=k%3===1?oak:walnut
   display(F,.413,1.879,.581,mat,mat)
   b(0,-.233,.413,1.814,.055,1.324,stone)
   for(let i of pm)b(i*.902,0,.413,.04,.557,1.363,mat)
   for(let j=0;j<4;j++){
    let z=.413+j*.444
    b(0,0,z,1.855,.563,.036,j===3?mat:alum)
    if(j===3)break
    b(0,.228,z+.427,1.724,.031,.017,lit)
    for(let i=0;i<5;i++){
     let u=(i-2)*.344
     pottery(F,u,.014,z+.036,(i+j+k)%5,k+j)
     tag(F,u,.232,z+.036)
    }
   }
   for(let i of pm)for(let j=0;j<3;j++)b(i*.877,.033,.449+j*.444,.009,.464,.408,glass)
  }
 }
 function cook(F){
  const {b,box}=F
  display(F,.115,2.03,.794,slate,steel)
  washer(F,-.46,-.029,.115,true)
  b(.458,0,.115,.827,.623,.813,steel)
  b(.455,.341,.179,.738,.061,.675,ivory)
  b(.455,.394,.763,.5,.052,.032,ink)
  b(.455,0,.928,.818,.631,.04,slate)
  b(.455,-.023,.968,.643,.388,.397,alum)
  b(.455,.185,.986,.592,.038,.332,ink)
  b(.409,.207,1.019,.414,.014,.258,slate)
  box(.674,.232,1.068,.047,.039,.188,steel)
  F.r('bowl',-.471,-.055,.961,.356,.356,.25,ivory,72)
  F.tube(-.471,-.055,1.211,.356,.028,slate)
  F.bun(-.471,-.055,1.236,.346,.346,.076,alum,43)
  tag(F,.451,.257,.968)
 }
 function home(F,name,k){
  if(name==='가구 3'&&k===10)return checkout(F,'wood')
  if(name==='주방 2'&&k===3)return checkout(F,'china')
  if(name.includes('침구')){
   if(k===2)textiles(F,k)
   else bed(F,k)
  }else if(name.includes('가구')){
   if(k%4===0){
    F.b(0,0,.012,2.011,1.249,.014,stone)
    F.b(0,0,.026,1.956,1.189,.008,salt)
    sofa(F.sub(0,-.2),[sage,teal,claret,linen][(k>>2)%4])
    F.b(0,.422,.312,1.161,.309,.049,oak)
    for(let i of pm)F.box(i*.45,.422,.033,.036,.225,.28,walnut,53)
    F.r('vase',.276,.422,.361,.081,.081,.143,emerald,18)
    for(let j=0;j<2;j++)F.box(-.268,.422,.361+.026*j,.194,.144,.026,j?slate:rose,16,j*.134)
   }else if(k%4===1)diningSet(F,k)
   else if(k%4===2)sideboard(F,k)
   else textiles(F,k)
  }else if(name.includes('가전'))cook(F)
  else if(name.includes('소품'))k%2?sideboard(F,k):ceramics(F,k)
  else ceramics(F,k)
 }
 // Book, pet and music shop counters share cabinetry but have individual merchandise.
 function shelf(F,n,depth,step,color,filled){
  const {b,box,ao}=F
  let width=1.926,H=.115+n*step
  b(0,0,.008,width-.062,depth-.04,.107,dark)
  b(0,-depth*.5+.012,.115,width-.032,.023,H-.115,color)
  for(let i of pm)b(.945*i,0,.115,.036,depth,H-.115,color)
  for(let j=0;j<=n;j++){
   const z=.115+j*step
   b(0,0,z,width,depth,.03,color)
   if(j===n)break
   b(0,depth*.41,z+step-.017,width-.083,.03,.017,lit)
   filled(j,z+.03)
  }
  b(0,0,H+.03,width+.024,depth+.017,.026,bronze)
  ao(0,0,.022,width*1.65,depth*2)
 }
 function books(F,k){
  const {b,box,r}=F
  if(k===0){
   display(F,.783,1.889,.914,walnut,oak)
   for(let q=-13;q<=13;q++)box(q*.065,.436,.107,.026,.036,.598,oak,24)
   b(0,-.146,.783,1.755,.458,.156,oak)
   for(let j=0;j<6;j++)for(let q=0;q<2;q++){
    let u=(j-2.5)*.269,v=q?-.146:.247,z=q?.939:.783
    for(let t=0;t<3+(j+q)%2;t++){
     const shade=papers[(j*5+q*3+t+1)%papers.length]
     box(u,v,z+t*.041,.209,.277,.041,shade,47)
     box(u-.005,v+.002,z+.005+t*.041,.201,.274,.031,linen,14)
     box(u,v+.035,z+.041+t*.041,.133,.033,.0007,ivory,11)
     box(u,v-.023,z+.041+t*.041,.058,.054,.0007,papers[(j+t+6)%14],11,j*.82)
    }
   }
  }else if(k===1){
   display(F,.885,1.994,.834,walnut,oak)
   pos(F,-.356,0,.885)
   for(let t=0;t<3;t++)box(.441,.032,.885+.046*t,.241,.339,.045,papers[t+5])
   for(let i of pm)F.b(i*.905,0,.885,.025,.457,.201,brass)
   F.bun(.21,-.54,.415,.48,.291,.128,teal,62)
   F.tube(.21,-.54,.013,.093,.402,walnut,42)
  }else{
   shelf(F,5,.451,.349,walnut,(j,z)=>{
    let u=-.914,i=0,last=''
    while(u<.86){
     let c=papers[(i*5+3*k+j*7)%papers.length]
     const t=.186+((i*3+j+k)%8)*.016,w=.032+((i+2*j)%5)*.009
     if(u+w>.918)break
     // Spine, individual volume, contrasting headband and title foil.
     box(u+w/2,.071,z,w-.003,.233,t,c,74)
     box(u+w/2,.186,z+.037,w*.71,.006,.009,brass,12)
     box(u+w/2,.186,z+t-.037,w*.65,.006,.015,ivory,9)
     box(u+w/2,.072,z+t,w-.016,.21,.001,linen,12)
     i++;u+=w
    }
   })
  }
 }
 function stationery(F,k){
  const {b,box,r,tube}=F
  if(k===0){display(F,.858,1.92,.807,slate,ivory);pos(F,.291,0,.858);return}
  if(k%2){
   shelf(F,4,.47,.381,oak,(j,z)=>{
    for(let i=-3;i<=3;i++){
     const u=i*.251
     if(j%2){
      box(u,.029,z,.22,.256,.082,linen,54)
      for(let n=-1;n<=1;n++)for(let t of pm){
       tube(u+n*.044,.021+t*.062,z+.082,.025,.123+.024*n,papers[(2*i+12+j+2*t+n)%14])
       tube(u+n*.044,.021+t*.062,z+.205+.024*n,.021,.024,brass,10)
      }
     }else{
      for(let n=0;n<4;n++)box(u,.029,z+n*.045,.198,.254,.043,papers[(n+2*i+6+j)%14],42)
      tag(F,u,.181,z)
     }
    }
   })
  }else{
   display(F,.793,1.9,.848,oak,linen)
   for(let i=-3;i<=3;i++)for(let j of pm){
    let u=i*.252,v=.19*j
    box(u,v,.793,.235,.333,.057,oak,51)
    for(let n=-2;n<=2;n++)box(u+.039*n,v,.85,.02,.221,.02,papers[(i+4+n+9*j+14)%14],19)
    tag(F,u,v+.14,.85,bronze)
   }
  }
 }
 function music(F){
  const {b,box,hoop,tube,o,bar,bun}=F
  display(F,.123,1.926,.581,walnut,oak)
  b(0,-.213,.123,1.895,.066,1.545,slate)
  for(let i=-8;i<=8;i++)b(i*.108,-.173,.157,.015,.021,1.50,walnut)
  for(let j=-1;j<=1;j++){
   const u=j*.583,shade=[bread,claret,oak][j+1]
   b(u,-.047,1.277,.109,.265,.051,brass)
   box(u,-.011,.635,.074,.075,.741,walnut,78)
   box(u,.016,1.285,.117,.07,.23,shade,44)
   o(u,-.036,.275,.414,.181,.407,shade,106)
   o(u,-.039,.553,.307,.166,.29,shade,88)
   F.r('cyl',u,.067,.615,.094,.094,.012,ink,18,0,E)
   hoop(u,.077,.615,.127,.093,.128,brass,22)
   box(u,.056,.43,.191,.021,.029,walnut,43)
   for(let k=0;k<10;k++)box(u,.032,.842+k*.041,.072,.008,.005,brass,10)
   for(let m=-1;m<=1;m++){
    box(u+m*.014,.082,.442,.002,.002,.963,ivory,12)
    for(let s of pm)box(u+s*.072,.016,1.389+m*.07,.038,.047,.032,steel,14)
   }
  }
  for(let i of pm)b(i*.766,.34,.01,.024,.231,.722,ink)
  b(0,.334,.732,1.701,.329,.081,ink)
  for(let i=0;i<39;i++){
   box((i-19)*.041,.379,.814,.038,.204,.023,milk,59)
   if(i%7!==2&&i%7!==6&&i!==38)box((i-18.5)*.041,.34,.837,.019,.123,.018,ink,16)
  }
 }
 function pet(F,k,name){
  const {b,tube,o,r,bun,box,hoop}=F
  const accent=name.endsWith('1')?sage:claret
  if(k===0){
   display(F,.101,1.979,.819,walnut,oak)
   // Cushioned wooden kennel with a circular doorway and pitched roof
   for(let s of pm){
    b(-.451+s*.36,0,.101,.046,.628,.475,oak)
    box(-.451+s*.218,0,.639,.552,.74,.048,accent,77,0,0,-s*.52)
   }
   b(-.451,-.296,.101,.685,.044,.479,walnut)
   bun(-.451,.051,.101,.723,.584,.145,salt,59)
   box(-.451,-.304,.578,.331,.029,.331,walnut,60,0,0,.7854)
   bun(.512,0,.102,.773,.622,.132,accent,63)
   for(let s of pm){
    bun(.512+s*.31,0,.149,.12,.621,.216,accent,64)
    bun(.512,s*.242,.149,.57,.134,.187,accent,64)
   }
   bun(.512,0,.204,.531,.35,.089,ivory)
   o(.535,.068,.291,.129,.129,.129,yellow)
   tag(F,.308,.367,.101)
  }else if(k===1){
   display(F,.104,1.971,.83,walnut,oak)
   for(let i=0;i<2;i++){
    const u=i?.403:-.44,zz=i?1.35:.834
    for(let s of pm){
     let x=u+s*.267,h=s<0?zz:zz*.6
     tube(x,0,.104,.1,h,linen,61)
     for(let j=0;j<h/.026;j++)tube(x,0,.105+.026*j,.104,.009,oak,8)
     tube(x,0,.104+h,.467,.052,accent,67)
     bun(x,0,.156+h,.451,.422,.078,ivory,45)
     tube(x,.181,h-.141,.007,.245,bronze)
     o(x,.181,h-.204,.089,.089,.089,orange)
    }
    b(u,.015,.104,.391,.455,.423,salt)
    o(u,.244,.214,.207,.016,.201,dark)
    hoop(u,.253,.317,.235,.061,.238,oak)
    tag(F,u,.337,.104)
   }
  }else if(k===2){
   shelf(F,4,.541,.367,oak,(j,z)=>{
    for(let i=-4;i<=4;i++){
     const c=papers[(i+4+j*3)%14],x=i*.197
     bun(x,-.023,z,.187,.27,.283,c,67)
     box(x,.043,z+.278,.145,.037,.019,c,32)
     box(x,.105,z+.094,.118,.014,.093,milk,27)
     o(x,.11,z+.122,.046,.011,.032,c,12)
     for(let t=-1;t<2;t++)o(x+.014*t,.11,z+.152-t*t*.006,.011,.008,.017,c,10)
     if(i%3===1)tag(F,x,.213,z)
    }
   })
  }else{
   display(F,.594,1.935,.726,walnut,oak)
   b(0,-.223,.594,1.909,.071,.985,linen)
   for(let j=0;j<=1;j++)for(let i=-4;i<=4;i++){
    const u=i*.204,z=1.063+j*.407,c=papers[(i+4+j*3)%14]
    box(u,-.114,z,.022,.142,.022,bronze,31)
    hoop(u,-.082,z-.081,.161,.211,.197,c,49)
    box(u,-.066,z-.164,.042,.041,.028,brass)
    if(j===0)for(let s of pm){
     box(u+s*.02,-.083,z-.272,.016,.035,.208,c,37)
     hoop(u+s*.02,-.085,z-.287,.032,.068,.037,steel,14)
    }
   }
   for(let i=-4;i<=4;i++){
    let u=i*.21,c=papers[i+6]
    if(i%2===0)r('bowl',u,.148,.594,.167,.167,.074,c,44)
    else{
     for(let s of pm)o(u+s*.04,.178,.594,.079,.093,.082,s===1?rose:yellow)
     tag(F,u,.308,.594)
    }
   }
  }
 }
 function pen(F){
  const {b,bun,box,tube,o,r}=F
  // Inside the pet café return. No partition or rail crosses the door approach.
  b(0,0,.017,1.213,.786,.019,olive)
  b(0,0,.036,1.15,.735,.011,sage)
  for(let i of pm){
   for(let j of pm){
    b(i*.58,j*.377,.018,.042,.043,.538,oak)
    box(i*.58,j*.377,.556,.047,.048,.016,brass)
   }
   for(const z of [.064,.491]){
    b(0,i*.377,z,1.119,.031,.036,oak)
    b(i*.58,0,z,.031,.712,.036,oak)
   }
   for(let j=-6;j<=6;j++)box(.082*j,i*.377,.099,.015,.017,.391,ivory,45)
   for(let j=-3;j<=3;j++)box(i*.58,j*.084,.099,.015,.017,.391,ivory,45)
  }
  bun(-.268,-.089,.047,.489,.431,.131,linen,59)
  o(.229,.141,.047,.132,.132,.132,orange,33)
  o(.137,.011,.047,.079,.078,.079,rose,23)
  r('bowl',.362,-.19,.047,.203,.203,.089,ivory,40)
  tube(.362,-.19,.114,.169,.008,steel)
 }
 function petCafe(F){
  pen(frame(71.654,70.008,E))
  display(F,.906,1.942,.818,teal,ivory)
  glassCase(F,-.483,.138,.906,.865,'디저트 카페')
  espresso(F,.368,-.128,.906)
  for(let i=0;i<4;i++)drink(F,.142+i*.174,.235,.906,i%2?2:0)
  // Keep the original two customer seats on a counter ledge within this café.
  F.b(-.086,.52,.792,1.53,.222,.039,oak)
  F.b(-.086,.621,.783,1.498,.016,.009,bronze)
  for(let j of pm){
   let u=-.086+j*.375
   F.b(u,.474,.737,.041,.152,.055,bronze)
   F.tube(u,.872,.017,.299,.027,slate,80)
   F.tube(u,.872,.044,.057,.475,bronze,80)
   F.tube(u,.872,.519,.32,.031,walnut,78)
   F.bun(u,.872,.55,.349,.336,.077,teal,81)
   F.tube(u,.513,.831,.128,.006,linen,24)
   drink(F,u,.513,.837,j<0?2:0)
  }
 }
 // 11F. Two staffed concessions. The coins, cups, warmers and kernels are models;
 // only the menu and the register screen receive the approved image surfaces.
 function snack(F,east){
  const {b,box,r,art,bar,tube,o,hoop}=F,accent=east?teal:claret
  // Scale the ink box, not the nominal CSS font. Layout includes Latin and Hangul.
  function ink1971(g,text,x,y,H,limit,ink,kind){
   g.save();g.font='700 120px Pretendard,"Malgun Gothic",sans-serif'
   g.textBaseline='alphabetic';g.textAlign='left'
   const b=g.measureText(text),bh=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent,
    bw=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,sy=H/Math.max(bh,1)
   g.translate(x,y);g.scale(Math.min(limit/Math.max(bw,1),sy),sy)
   const l=b.actualBoundingBoxLeft-bw*.5,t=b.actualBoundingBoxAscent-bh*.5
   if(kind==='front'){
    const bevel=g.createLinearGradient(0,-bh*.5,0,bh*.5)
    bevel.addColorStop(0,'#e1b36f');bevel.addColorStop(.43,'#fff7de');bevel.addColorStop(1,'#d7ae71')
    g.shadowColor='rgba(255,197,95,.64)';g.shadowBlur=2.6
    g.fillStyle=bevel
   }else g.fillStyle=ink
   g.fillText(text,l,t)
   g.restore()
  }
  // Section 19.7.1. Two menu uprights support the name and inward return.
  const faceY=-1.10,zSign=2.65,finish=dark,sideX=east?1.492:-1.492
  const upperSign197=m=>{
   m.userData.wallSign197=true
   m.userData.header195=true
   return m
  }
  const rail197=(G,u,v,z,w,d,t,tint)=>upperSign197(G.b(u,v,z,w,d,t,tint))
  const G=F.sub(0,faceY),L=F.sub(sideX,-1.172,east?E:W)
  const W197=1.864
  // Counter face is 3.342 m. Fascia sits directly on the metal menu header.
  rail197(G,0,0,2.45,W197,.069,.4,finish)
  for(let i of pm){
   rail197(G,0,0,2.65+.19*i-.006,W197,.079,.012,brass)
   rail197(G,(W197/2-.009)*i,0,2.468,.012,.079,.364,brass)
   upperSign197(C.label('concession1971',...G.xy(0,.041*i),h+zSign,1.2,.36,G.a+(i<0?N:S),(g,w,H)=>{
    ink1971(g,'매점',w/2,H/2,H*.30/.36,w*.94,ivory,'front')
   }))
  }
  // A narrow end cap on the inside post, entirely within the counter width.
  rail197(L,0,0,1.25,.30,.036,.90,finish)
  for(const i of pm){
   rail197(L,.143*i,0,1.25,.012,.041,.90,brass)
   rail197(L,0,0,1.70+i*.443-.006,.28,.041,.012,brass)
  }
  upperSign197(C.label('concession-side1971',...L.xy(0,.021),h+1.70,.28,.84,L.a,(g,w,H)=>{
   for(let i=0;i<2;i++)ink1971(g,'매점'[i],w*.5,H*(.319+.362*i),H*.213,w*.8,ivory,'front')
  }))
  const strip197=C.label('concession-threshold1971',...F.xy(0,.738),h+.0185,1.54,.30,'U',(g,w,H)=>{
   g.fillStyle='#cba876';g.fillRect(0,0,w,H)
   ink1971(g,'매점',w*.50,H*.5,H*.60,w*.36,'#493120','floor')
   g.fillStyle='#624327'
   for(const s of pm)g.fillRect(w*(s<0?.026:.676),H*.488,w*.298,H*.024)
  })
  strip197.rotation.z=F.a
  ;(stock.signs197||(stock.signs197=[])).push(['매점',...F.xy(0,faceY),F.a,W197,zSign])
  ;(stock.signs197aux||(stock.signs197aux=[])).push(['매점',...F.xy(sideX,-1.172),L.a,.30,1.70,...F.xy(0,.738)])
  display(F,.921,3.342,.924,accent,ink)
  b(0,.446,.139,3.255,.012,.035,brass)
  for(let i=-28;i<=28;i++)box(i*.056,.448,.186,.027,.033,.632,accent,33)
  b(0,.451,.833,3.258,.027,.014,lit)
  for(let s of pm)b(1.441*s,-1.172,.012,.066,.074,2.431,ink)
  b(0,-1.172,1.62,2.922,.117,.827,bronze)
  b(0,-1.17,1.634,2.881,.13,.796,ink)
  art('11F_매점_메뉴판',0,-1.1,2.032,2.794,.7689088)
  b(0,-1.125,2.431,2.92,.132,.019,black)
  b(0,-1.091,2.424,2.782,.034,.007,lit)
  pos(F,.349,.116,.921,'11F_매점_POS화면')
  // Glazed kettle with a brass warmer
  b(-1.127,-.033,.921,.843,.626,.157,accent)
  b(-1.127,-.031,1.074,.86,.637,.029,brass)
  b(-1.127,-.031,1.103,.797,.581,.014,bread)
  for(let i of pm){
   b(-1.127+i*.392,-.03,1.103,.008,.573,.608,glass)
   for(let j of pm)b(-1.127+i*.394,-.03+j*.279,1.103,.029,.031,.608,brass)
  }
  b(-1.127,.247,1.103,.785,.008,.608,glass)
  b(-1.127,-.028,1.708,.868,.631,.132,accent)
  b(-1.127,-.028,1.84,.891,.659,.029,brass)
  b(-1.127,.189,1.692,.674,.04,.015,lit)
  tube(-1.127,-.017,1.539,.032,.174,steel)
  tube(-1.127,-.017,1.394,.316,.151,steel)
  tube(-1.127,-.017,1.521,.343,.034,bronze)
  box(-.929,.004,1.42,.117,.052,.043,ink,28)
  for(let i=-8;i<=8;i++)for(let j=-5;j<=5;j++){
   const xx=i*.043+.009*sin(43*j+i),yy=j*.046
   const z=1.123+.086*(1-abs(i)/8)+.016*sin(14*i+j*71)
   if(i%2===0&&j%2===0)box(-1.127+xx,yy-.02,1.11,.085,.091,z-1.092,'#edc470',29)
   o(-1.127+xx,yy-.02,z,.06,.057,.046,[linen,'#ffdf83',ivory,'#efbc55'][abs(i*71+j)%4],11)
  }
  for(let i=0;i<3;i++){
   const u=-.561+.187*i,v=i===2?-.221:.106,z=.921
   r('mug',u,v,z,.164,.164,.194,milk,46)
   for(let j=0;j<4;j++)tube(u,v,z+j*.045,.133+j*.01,.024,red,32)
   tube(u,v,z+.17,.166,.017,red)
   for(let j=0;j<15;j++)o(u+.056*sin(j*1.86),v+.055*cos(j*2.13),z+.176,.04,.04,.046,j%2?linen:yellow,13)
  }
  // Soft drink dispenser with valves and removable drain tray
  b(1.219,-.134,.921,.674,.354,.673,steel)
  b(1.219,.131,.921,.665,.21,.024,ink)
  b(1.219,.047,1.381,.691,.294,.28,black)
  for(let j=-2;j<=2;j++){
   let u=1.219+j*.126
   box(u,.204,1.449,.11,.023,.162,[red,teal,orange,yellow,blue][j+2],46)
   tube(u,.124,1.31,.044,.072,slate)
   box(u,.115,1.183,.021,.011,.13,ink,23)
  }
  for(let j=-8;j<=8;j++)box(1.219+j*.037,.128,.945,.013,.202,.005,steel,17)
  for(let i=0;i<4;i++){
   let u=.889+i*.178
   r('mug',u,.336,.921,.106,.106,.154,i%2?orange:accent,36)
   for(let j=0;j<11;j++)tube(u,.336,1.066+j*.009,.114,.006,milk,18)
  }
 }

 function meal(x,y,a,z){
  const name=f===17?(x<20?'EMBERLY':'VERDANT'):x<20?'FORNELLA':x>60?'KAIRO':'SORAE'
  food(frame(x,y,a),0,0,z,name,.75)
 }
 function bottles(x,y,a,w,z,i){
  const {r,tube}=frame(x,y,a),n=floor((w-.08)/.122),step=(w-.08)/n
  for(let k=0;k<n;k++){
   let u=(k-(n-1)/2)*step,j=(i+floor(k/3))%6,s=.84+j*.022
   if(j===4){
    r('foot',u,0,z,.084,.084,.186,steel,21)
    continue
   }
   let c=[emerald,walnut,slate,'#785222',ink,'#43372e'][j]
   r('wineGlass',u,0,z,s,s,s,c,42)
   r('wineCap',u,0,z,s,s,s,[red,ink,bronze,brass,dark,claret][j],19)
   r('wineLabel',u,0,z,s,s,s,[ivory,bronze,milk,teal,ink,linen][j],22)
   tube(u,0,z+.128*s,.077*s,.008*s,j%2===0?bronze:claret,8)
  }
 }
 function pizza(x,y,a,z){
  const F=frame(x,y,a),{tube,o,box,r}=F
  tube(-.213,0,z,.613,.023,walnut)
  tube(-.213,0,z+.023,.53,.036,bread)
  tube(-.213,0,z+.059,.469,.006,'#b43e2d')
  tube(-.213,0,z+.065,.452,.006,'#efbf71')
  for(let i=0;i<12;i++){
   let angle=i*2.4,r=.05+.014*i,u=-.213+cos(angle)*r,v=sin(angle)*r
   tube(u,v,z+.071,.064,.005,i%2?ivory:rust)
   o(u,v,z+.078,.017,.049,.009,olive,13,angle)
  }
  for(let j=-1;j<=1;j++){
   r('bowl',.388,j*.194,z,.171,.171,.07,ivory)
   tube(.388,j*.194,z+.051,.14,.01,[red,olive,milk][j+1])
   for(let i=0;i<5;i++)o(.388+.039*cos(i*1.26),j*.194+.043*sin(i*1.26),z+.06,.049,.038,.024,[rust,emerald,ivory][j+1])
  }
  box(.583,0,z,.05,.327,.019,steel);box(.583,.238,z,.04,.15,.03,walnut)
 }
 const entrances={
  '침구 1':['NUAGEL',11.25,49,S],'가구 3':['OAKSTEDT',11.26,24,N],'그릇 1':['KILNMERE',68.74,24,N],'인테리어 소품':['NOOKERY',68.75,49,S],
  '대형 가전 1':['KELVARA',11.25,49,S],'가전·IT 체험관(통합, 중정 다리 앞)':['FLUXEN체험관',11.26,24,N],'IT 1':['ZENTRIQ',68.74,24,N],'소형 가전':['HUMMIO',68.75,49,S],
  '서점':['페이지뜰',11.25,49,S],'반려동물 1':['꼬리구름펫라운지',68.75,49,S]
 }
 // 7F. Plan-space checks are made against the full chair sweep and the
 // interior contours of the crescent. First row in each array is the pass.
 const meal195={"식당 3":[[10.415,58.176,0,0],[9.935,51.875,0,4],[9.935,54.59,0,4],[12.48,51.875,0,4],[12.48,54.59,0,4]],"식당 4":[[5.28,42.538,1.5707963267948966,0],[5.12,39.19,0,4],[7.23,39.19,0,4],[9.34,39.19,0,4],[5.12,36.47,0,4],[7.23,36.47,0,4]],"식당 6":[[5.823,17.852,1.7508,0],[9.674864,14.592832,0.18,4],[9.139864,17.533832,0.18,4],[8.604864,20.475832,0.18,4],[11.790864,14.977832,0.18,4],[11.254864,17.918832,0.18,4],[10.719864,20.860832,0.18,2],[13.905864,15.361832,0.18,4],[12.834864,21.245832,0.18,2]],"식당 7":[[10.299,6.043,2.1208,0],[14.555246,5.052808,0.55,4],[12.993246,7.601808,0.55,4],[11.430246,10.150808,0.55,4],[16.388246,6.175808,0.55,4],[14.825246,8.725808,0.55,4],[13.263246,11.274808,0.55,4],[18.221246,7.299808,0.55,4],[15.096246,12.397808,0.55,4]],"카페(공원 전망)":[[35.965,-10.345,3.14159,0],[23.2,-5.4,0.5,4],[38.968,-2.66,0,2],[38.968,-8.366,0,4],[38.968,-5.38,0,2],[41.104,-8.1,0,4],[41.104,-5.38,0,4],[41.104,-2.66,0,2],[43.204,-8.1,0,2],[43.204,-5.38,0,2],[43.204,-2.66,0,2],[20.011,-3.806,0.724,4],[18.011,-1.518,0.724,4],[21.716,-2.311,0.724,4],[19.716,-0.023,0.724,4],[21.424,1.482,0.724,4]],"디저트 카페":[[46.235,-8.888,2.0588,0],[49.826,-8.533,0.488,4],[48.593,-6.21,0.488,2],[51.734,-7.52,0.488,4],[50.501,-5.197,0.488,2],[53.642,-6.508,0.488,4],[52.409,-4.185,0.488,2],[55.55,-5.495,0.488,4],[54.317,-3.172,0.488,2],[59.365,-3.47,0.488,4],[58.132,-1.147,0.488,4],[61.273,-2.457,0.488,4],[60.04,-0.134,0.488,4],[63.181,-1.444,0.488,4],[61.948,0.879,0.488,4]],"식당 8":[[69.656,5.953,-2.1208,0],[65.444754,5.052808,-0.55,4],[67.006754,7.601808,-0.55,4],[68.569754,10.150808,-0.55,4],[63.611754,6.175808,-0.55,4],[65.174754,8.725808,-0.55,4],[66.736754,11.274808,-0.55,4],[61.778754,7.299808,-0.55,4],[64.903754,12.397808,-0.55,4]],"식당 9":[[74.177,17.852,-1.7508,0],[70.325136,14.592832,-0.18,4],[70.860136,17.533832,-0.18,4],[71.395136,20.475832,-0.18,4],[68.209136,14.977832,-0.18,4],[68.745136,17.918832,-0.18,4],[69.280136,20.860832,-0.18,2],[66.094136,15.361832,-0.18,4],[67.165136,21.245832,-0.18,2]],"식당 11":[[74.72,42.538,-1.5707963267948966,0],[74.88,39.19,0,4],[72.77,39.19,0,4],[70.66,39.19,0,4],[74.88,36.47,0,4],[72.77,36.47,0,4]],"식당 12":[[69.58500000000001,58.176,0,0],[70.065,51.875,0,4],[70.065,54.59,0,4],[67.52,51.875,0,4],[67.52,54.59,0,4]]}
 const set195=new Set()
 function fill195(name) {
  if(set195.has(name))return
  set195.add(name)
  const [part,,,color]=restaurants[name],list=meal195[name]
  const nav=C.navBlocks||(C.navBlocks=[]),dining=summary.dining195||(summary.dining195={})
  const stat=dining[name]={seats:0,tables:0,accessible:1,places:0,kitchens:0}
  for(const [k,[x,y,a,n]] of list.entries()){
   const F=frame(x,y,a)
   const reserve=(w,d)=>{
    nav.push({id:part+String(k),x,y,w,d,a,h:n?.83:2.31,role:n?'table':'kitchen'})
    ;(C.diningBlocks195||(C.diningBlocks195=[])).push([x,y,w,d,a])
   }
   if(n===0){
    kitchen(F,name,part,color);stat.kitchens++
    if(name.includes('카페'))reserve(2.30,2.16)
    else for(const [u,v,w,d,b,t] of [[prep197(name),-.911,2.30,.572,'prep',2.31],[0,.905,2.30,.566,'pass',1.51]]){
     const [X,Y]=at(x,y,a,u,v)
     nav.push({id:part+'-'+b,x:X,y:Y,w,d,a,h:t,role:'kitchen'})
     ;(C.diningBlocks195||(C.diningBlocks195=[])).push([X,Y,w,d,a])
    }
    lamps(x,y,2.8,2.64,a,.113,'pendants','255,222,181')
    field(x,y,3.18,2.22,a,.37,true)
   }else{
    const w=n===4?1.2:.70,d=n===4?.8:.7
    reserve(w,d+.88)
    stat.tables++;stat.seats+=n
    const {box,b,bun,tube,sub}=F
    const counter=part==='카페'||part==='디저트'
    const pale=counter||part==='식당7'||part==='식당12'
    b(0,0,.691,w,d,.049,pale?ivory:oak)
    box(0,0,.655,w-.078,d-.069,.036,walnut,26)
    // The ends of the first table stay open for a chair user.
    box(0,0,.033,.434,.353,.024,dark,36)
    box(0,0,.057,.081,.081,.634,ink,36)
    for(let side of pm)for(let dx of n===4?pm:[0]){
     const u=dx*.293,v=side*(d*.5+.192)
     if(k===1&&side===1&&dx<=0)continue
     box(u,v,.418,.427,.39,.062,color,140)
     box(u,v+side*.202,.618,.433,.037,.19,color,77,0,-side*.086)
     for(let b of pm){
      box(u+b*.176,v-side*.16,.033,.030,.031,.387,walnut,21,0,-side*.065,b*.061)
      box(u+b*.176,v+side*.167,.033,.029,.032,.637,walnut,34,0,side*.057,b*.037)
     }
     box(u,v,.39,.396,.361,.028,walnut,19)
     box(u,v+side*.207,.805,.432,.033,.02,pale?bronze:walnut,13)
     if((k+(dx>0?0:1)+(side>0?1:0))%2===0 && (k%5||n===2)){
      const dY=side*(d*.5-.175)
      box(u,dY,.741,.431,.298,.003,pale?linen:ivory,17)
      food(F,u,dY,.744,name,.88,k)
      drink(F,u-.155*side,dY-.07*side,.744,counter?0:1)
      for(let j of [0,1])box(u+side*(.154+.022*j),dY,.744,.007,.20,.007,counter?steel:brass,9)
      stat.places++
     }
    }
    if(n===4){
     F.r('vase',0,0,.741,.067,.067,.085,color,11)
     tube(0,0,.822,.006,.082,olive,9)
     F.o(0,0,.901,.05,.053,.041,pale?rose:sage,9)
    }
    if(k%2)field(x,y,2.48,2.1,a,.23,true)
    if(k%3===2)lamps(x,y,1.93,1.56,a,.083,'pendants','255,222,181')
   }
   summary.fixtures.push([name,k,x,y,a]);info.fixtures++
  }
 }

 // 19.7. Products retain their own transforms at every zoom, including the overview.
 // One procedurally painted atlas, linear-light tint per copy, no real publishers/brands.
 const sections197=["베스트셀러·신간", "소설", "에세이·시", "인문·역사", "경제경영", "자기계발", "어린이", "만화", "잡지", "외국서", "여행", "요리", "예술·디자인"],colors197=[["#F2E8D5", "#1F3A5F", "#C8102E", "#F4B400", "#2E7D6B", "#FFFFFF", "#111111"], ["#22313F", "#8E3B46", "#E8DCC4", "#4B6A88", "#D9A441", "#F5F1E8", "#2F4F4F"], ["#F7EFE5", "#E9C7C1", "#B7C9A8", "#A8C5DA", "#F2D7A6", "#FFFFFF"], ["#3B2F2F", "#7A5C3E", "#C9B79C", "#1C2833", "#6E2C00", "#ECE5D8"], ["#0B3D91", "#1A1A1A", "#E5E7E9", "#D4AC0D", "#922B21", "#FFFFFF"], ["#FF6F3C", "#FFD23F", "#1D3557", "#F1FAEE", "#E63946", "#2A9D8F"], ["#FFB703", "#8ECAE6", "#FB8500", "#90BE6D", "#F28482", "#FFFFFF", "#6A4C93"], ["#FFFFFF", "#E63946", "#1D1D1D", "#F4A261", "#457B9D", "#FFD166", "#06D6A0", "#EF476F"], ["#111111", "#FFFFFF", "#D62828", "#F77F00", "#003049", "#EAE2B7"], ["#F1E3C6", "#234E70", "#9B2226", "#005F73", "#EE9B00", "#FFFFFF"], ["#219EBC", "#8ECAE6", "#FFB703", "#2A9D8F", "#E9D8A6", "#FFFFFF"], ["#F4F1DE", "#E07A5F", "#81B29A", "#F2CC8F", "#3D405B", "#FFFFFF"], ["#000000", "#FFFFFF", "#C0C0C0", "#E63946", "#F1C40F", "#2B2D42"]]
 const titles197=['별을 세는 정류장','겨울의 우체통','머무는 창가','소금의 짧은 역사','일곱 개의 가게 법칙','하루 10분 정리하기','토리의 모험','스카이 러너 3','리빙 12월호','MIST HILL','바닷마을 길','해변의 국수','유리의 결','겨울 편지','나의 기록','하루 문구']
 const bands197=[70,50,40,30,50,60,20,10,0,5,30,20,10,0,0,0]
 const printed197=['leaf197','back197','flat197','wrap197']
 const cell197=(topic,n)=>topic*8+((n%4+4)%4)+(n*37%100<bands197[topic]?4:0)
 let material197
 function paint197(){
  if(material197)return material197
  let canvas=document.createElement('canvas');canvas.width=1024;canvas.height=2048
  const ctx=canvas.getContext('2d')
  for(let i=0;i<128;i++){
   let t=i>>3,n=i%8
   ctx.save();ctx.translate(n*128,t*128)
   ctx.fillStyle='#fff';ctx.fillRect(0,0,128,128)
   ctx.fillStyle='#17222a'
   ctx.font='bold 10px sans-serif';ctx.textAlign='center'
   if(t<13)ctx.fillText(titles197[t],63,24,81);else{ctx.fillRect(34,18,60,4);ctx.fillRect(43,25,42,2)}
   ctx.save();ctx.beginPath();ctx.rect(20,39,86,52);ctx.clip()
   ctx.fillStyle=['#645333','#426982','#6d8377','#bd7650'][n%4]
   if(t===13&&f===9){
    ctx.fillStyle='#2C323B';ctx.fillRect(28,41,71,40)
    ctx.fillStyle='#719CAC';ctx.fillRect(33,44,60,30)
    ctx.fillStyle='#131619';ctx.fillRect(60,81,8,8);ctx.fillRect(48,88,32,2)
   }else if(t===15&&f===10){
    ctx.fillStyle='#FEF6D2';ctx.beginPath();ctx.arc(63,64,26,0,2*PI);ctx.fill()
    ctx.fillStyle='#7C563D';ctx.beginPath();ctx.ellipse(63,69,12,9,0,0,2*PI);ctx.fill()
    for(let j=-1;j<=1;j++){
     ctx.beginPath();ctx.arc(63+10*j,53+j*j*3,4,0,2*PI);ctx.fill()
    }
   }else if(t>=13){
    ctx.fillRect(39,50,49,5);ctx.fillRect(47,59,34,3)
    ctx.fillRect(55,70,16,3)
   }else{
    ctx.beginPath();ctx.arc(45+(n%4)*12,61,16,0,PI*2);ctx.fill()
    for(let j=0;j<2;j++){
     ctx.fillStyle=j?'#203344':'#b8c7ba'
     ctx.beginPath();ctx.moveTo(20,91);ctx.lineTo(20,65+10*j);ctx.quadraticCurveTo(52,48+38*j,109,65+14*j);ctx.lineTo(109,91);ctx.fill()
    }
   }
   ctx.restore()
   ctx.fillStyle='#152531';ctx.fillRect(59,107,8,4)
   ctx.save();ctx.translate(10,12);ctx.scale(.87,1)
   for(let c of titles197[t]){ctx.fillText(c,0,7);ctx.translate(0,9)}
   ctx.restore()
   if(n>=4){
    ctx.fillStyle=['#c8102e','#f4b400','#1f3a5f'][n%3];ctx.fillRect(0,80,128,27)
    ctx.fillStyle='#fafafa';ctx.fillRect(25,90,75,3);ctx.fillRect(33,96,59,2);ctx.fillRect(5,90,10,3)
   }
   ctx.fillStyle='#202530';ctx.fillRect(6,109,8,4);ctx.restore()
  }
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;map.anisotropy=2
  material197=new T.MeshPhongMaterial({map,shininess:8,specular:0x101010,side:T.DoubleSide})
  material197.onBeforeCompile=s=>{
   s.vertexShader='attribute float tile197;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n float T197=mod(tile197,128.0), X197=mod(floor(tile197/128.),2.), Z197=floor(tile197/256.);\n if(X197>0.5 && abs(normal.x)<.5) vUv.x=1.-vUv.x; if(Z197>.5 && abs(normal.y)>.5) vUv.y=1.-vUv.y;\n vUv=vec2((vUv.x+mod(T197,8.))/8.,(vUv.y+15.-floor(T197/8.))/16.);')
   s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\\n if(abs(X197-Z197)>.5) objectNormal=-objectNormal;'.replace('\\n','\n'))
  }
  return material197
 }
 for(const id of printed197)kit.define(id,l=>{
  const g=new T.BoxGeometry(),uv=g.attributes.uv
  g.translate(0,.5,0)
  const h=id==='flat197',b=id==='back197',full=id==='leaf197'||h
  // Seal the exposed faces and spine only. Bound pages sit on a shelf, backs face wood.
  g.setIndex([...g.index.array].filter((x,i)=>l===2?
   (i<6)||(i>=12&&i<18)||(i>=24&&i<30):
   (i<18||i>=24&&(full||i<30))))
  for(let j=0;j<24;j++){
   const face=j>>2,U=uv.getX(j),V=uv.getY(j)
   if((h&&face===2)||(!h&&face===4))uv.setXY(j,b?.035+U*.097:.141+U*.776,.055+.89*V)
   else if(face===4&&h)uv.setXY(j,.04+V*.082,.06+U*.88)
   else if(!h&&face<2)uv.setXY(j,.14+.763*U,.05+V*.9)
   else uv.setXY(j,.76+U*.11,.91+.049*V)
  }
  return g
 })
 function issue197(F,id,x,v,z,w,d,t,c,cell,rx=0){
  F.r(id,x,v,z,w,d,t,c,1e6,0,rx)
  const ar=B.get(id);ar[ar.length-1].tile=cell
 }
 const sample197=(t,n)=>colors197[t][n%colors197[t].length]
 function bookshop197(){
  const west=[0,1,1,1,1,2,2,7,7],east=[0,4,4,5,5,3,3,3,9,10],back=[6,6,6,11,8,8,12]
  const stores=[],visible=[],D=.175
  const wall=(x,y,a,t)=>stores.push({F:frame(x,y,a),t,n:6,d:D*2,H:1.8,wall:true})
  for(let i=0;i<9;i++)wall(8.251,51.478+i*.901,E,west[i])
  // The corridor window has a 1.8 m clear opening. Two end bays turn onto the south return.
  for(let i=0;i<10;i++){
   if(i===4||i===5)wall(12.699+.901*(i-4),49.277,N,east[i])
   else wall(14.249+(i===9?.072:i===8?.02:0),(i<4?49.792:55.406-6*.901)+i*.901,E,east[i])
  }
  for(let i=0;i<4;i++)wall(8.525+i*.901,59.364,S,back[i])
  const angle=-Math.atan2(.73,3.12)
  for(let i=0;i<3;i++)wall(12.166+i*.901*cos(angle),59.251+i*.901*sin(angle),angle,back[4+i])
  
  // Two continuous double-sided runs. End tables are aligned with, not across, their axes.
  const runs=[[1,1,2,7,6],[1,1,2,7,6],[4,5,3,9,10],[4,5,3,9,11]]
  for(let s=0;s<4;s++){
   const q=s%2?1:-1,x=s<2?10.12:12.38
   for(let k=0;k<5;k++){
    const t=runs[s][k]
    stores.push({F:frame(x+q*.15,52.913+.901*k,q*E),n:4,H:t===6?1.2:1.49,t,d:.3})
   }
  }
  let tiers=0
  for(const {F,n,H,t,d,wall} of stores){
   if(wall||F.a===E)block(wall?F:F.sub(0,-d/2),.9,wall?d:.895,wall?'wallBook':'islandBook',H,'서점')
   const step=(H-.11)/n
   F.box(0,-d/2+.011,.021,.893,.019,H-.036,walnut)
   F.box(0,0,.019,.875,d-.04,.065,dark)
   for(let q of pm)F.box(.44*q,0,.085,.018,d,H-.085,oak)
   for(let j=0;j<n;j++){
    let z=.109+j*step
    F.box(0,0,z-.023,.882,d,.022,oak)
    F.box(0,d/2,z-.021,.877,.005,.016,bronze)
    stock.tiers++
    visible.push({F,t,d,z,j,step,seq:tiers++})
   }
   if(wall){
    F.box(0,-d*.43,H-.061,.88,.031,.061,bronze)
    if(t!==8)F.text(sections197[t],0,-d*.43+.017,H-.029,.363,.049,ivory,walnut)
   }else{
    F.box(0,-.096,H-.017,.878,.092,.017,oak)
    // Cantilevered display lip. Upright copies are moved off the flat stacks, not duplicated.
    F.box(0,d/2+.073,.084,.885,.146,.027,oak)
    F.box(0,d/2+.141,.111,.885,.01,.046,brass)
    for(let i=-1;i<=1;i++){
     const m=tiers+i+7
     issue197(F,'leaf197',i*.246,d/2+.096,.111,.152,.018,.226,sample197(t,m),cell197(t,m),-.202)
     take('bookCover')
    }
    for(let i=0;i<2;i++){
     let m=i+tiers
     issue197(F,'leaf197',.406*(i-.5),-.085,H,.152,.021,.225,sample197(t,m),cell197(t,m),-.133)
     F.box(.406*(i-.5),-.061,H,.175,.019,.021,brass)
     take('bookCover')
    }
   }
  }
  const rows=visible.filter(r=>r.t!==8)
  // Apportion 5,300 spines by section. Cover-facing issues occupy different shelf space.
  const rates=[23,34,34,27,27,27,18,41,0,28,24,24,23]
  let total=0,faces=0
  for(let [k,r] of rows.entries()){
   const t=r.t
   r.front=floor((k+1)*72/rows.length)>floor(k*72/rows.length)
   r.weight=rates[t]-(r.front?4:0);total+=r.weight
  }
  let allocated=0,seen=0
  for(const r of visible){
   const {F,t,d,z,j,step,seq,front}=r
   const tilt=t===8?-.24:j===0?-.044:0
   if(t!==8){seen+=r.weight;r.qty=round(seen*5300/total)-allocated;allocated+=r.qty}
   const count=r.qty||0,n=t===8?4:front?1:0
   for(let k=0;k<n;k++){
    let m=seq*7+k+(j%4),x=t===8?(k-1.5)*.208:.333
    issue197(F,'leaf197',x,d/2-.06,z+.001,t===8?.181:.152,t===8?.011:.02,t===8?.25:.217,sample197(t,m),cell197(t,m),tilt)
    F.box(x,d/2-.037,z,.16,.011,.021,brass)
    take('bookCover');faces++
   }
   if(!count)continue
   let widths=0
   const W=[.019,.017,.012,.021,.016,.016,.012,.011,0,.014,.014,.014,.017][t]
   const widths197=Array.from({length:count},(_,k)=>W*(.91+((k*7+seq*3)%13)*.032))
   widths=widths197.reduce((a,b)=>a+b,0)
   let gap=Math.min(.005,Math.max(.0007,((front?.653:.813)-widths)/count))
   let x=-(front?.084:0)-(widths+gap*count)*.5
   for(let k=0;k<count;k++){
    let m=seq*17+k,thin=t===7||t===2,deep=t===6||t>=10
    const w=widths197[k],b=thin?.128:deep?.176:.152,L=(thin?.182:deep?.228:.21)+.005*((m*7)%5)
    issue197(F,'back197',x+w*.5,d/2-.019-b*.5,z+.002,w,b,L,sample197(t,m),cell197(t,m),tilt)
    x+=w+gap
    take('bookSpine')
   }
   for(let q of pm)F.box(- (front?.084:0)+q*(widths+gap*count+.012)*.5,0,z,.007,.144,.129,steel)
  }
  for(let [i,x,y] of [[0,10.12,51.561],[1,12.38,51.561],[2,11.149,57.402]]){
   const F=frame(x,y,i===2?S:E),H=i===2?.5:.75
   flat197(F,H,'서점')
   for(let j=0;j<10;j++)for(let k=0;k<3;k++){
    const t=i===2?6:i===1?(j<5?4:5):0,m=i*30+j*3+k
    for(let a=0;a<(m%3?5:6);a++)issue197(F,'flat197',(j-4.5)*.176,(k-1)*.28,H+.018*a,.152,.225,.0171,sample197(t,m),cell197(t,m))
    take('bookCover',m%3?5:6)
   }
  }
  stock.books={wall:26,islandFaces:20,flat:3,spines:allocated,covers:stock.items.bookCover,sections:sections197}
 }
 function flat197(F,H,name){
  const endcap=H===.5;block(F,1.8,endcap?.84:.9,'flat',H,name)
  F.box(0,0,.035,1.72,.82,.085,walnut)
  F.box(0,0,.119,1.786,endcap?.82:.878,.04,oak)
  for(let q of pm)F.box(.84*q,0,.159,.049,.84,H-.202,oak)
  F.box(0,0,H-.043,1.798,endcap?.838:.897,.043,oak)
 } // Stationery bay plan. All positions are in the surveyed L room, door at (6,46).
 function paper197(){
  let qty=0,pegs=0,wall=0,points={}
  const pens=['#1D1D1D','#0B3D91','#C8102E','#2A9D8F','#F4B400','#FFFFFF'],
   journals=['#22313F','#8E3B46','#D9A441','#E9C7C1','#242324'],
   stationery=['#F5F1E8','#8ECAE6','#F28482','#90BE6D','#3D405B','#FFD166'],
   envelopes=['#F28482','#8ECAE6','#FFB703','#B7C9A8','#A8C5DA','#F7EFE5'],
   wrap=['#C8102E','#2E7D6B','#F4B400','#FFFFFF','#E9C7C1']
  function count(k,n=1){points[k]=(points[k]||0)+n;qty+=n;take('stationery',n)}
  
  const bay=(F,t,middle=false)=>{
   const d=middle?.3:.349,H=middle?1.482:1.8,peg=['gift','office','memo','tape'].includes(t),
    p=t==='gift'?wrap:t==='office'?pens:t==='memo'?envelopes:t==='file'?[blue,ivory,slate,teal,red]:t==='diary'?journals:stationery
   if(!middle){block(F,.9,d,peg?'wallHooks':'wallPaper',H,'문구');if(peg)pegs++;else wall++}
   const seed=round(F.x*27+F.y*41)
   F.box(0,0,.02,.875,d-.022,.08,dark)
   F.box(0,-d/2+.014,.101,.889,.024,H-.101,peg?salt:slate)
   for(let q of pm)F.box(.441*q,0,.101,.017,d,H-.102,peg?oak:walnut)
   if(peg){
    F.box(0,0,.101,.881,d,.027,oak)
    for(let row=0;row<5;row++){
     const z=.14+row*(H-.156)/5
     F.box(0,-d/2+.032,z+.224,.864,.015,.018,steel)
     for(let q=0;q<6;q++){
      const index=seed+row*13+q,u=(q-2.5)*.143
      F.box(u,-.019,z+.222,.007,.238,.008,steel)
      for(let j=0;j<5;j++){
       const v=.091-j*.037,T=.17+.012*(index%4)
       issue197(F,'wrap197',u,v,z+.224-T,.103,.013,T,p[index%p.length],cell197(13+row%2,index))
       
       if(j===0){
        if(t==='office'){
         F.box(u,v+.015,z+.085,.029,.017,.097,index%2?blue:claret);F.box(u,v+.015,z+.176,.031,.018,.025,salt)
        }else if(t==='gift'||t==='tape')F.hoop(u,v+.016,z+.115,.071,.065,.084,index%2?ivory:brass)
        else F.box(u,v+.016,z+.081,.069,.016,.071,p[(index+2)%p.length])
       }
      }
      count(t,5)
     }
    }
   }else{
    for(let j=0;j<4;j++){
     const z=.122+j*(H-.13)/4
     F.box(0,0,z-.022,.867,d,.022,oak)
     F.box(0,d/2,z-.018,.875,.007,.015,brass)
     if(t==='pen'){
      for(let c=0;c<15;c++){
       const x=(c-7)*.0565,k=c+j*17
       F.box(x,.015,z,.051,.139,.079,salt)
       for(let m=0;m<3;m++)F.r('rod197',x+(m-1)*.013,.017,z+.011,.011,.011,.169-.009*(k%4),pens[k%pens.length])
      }
      count(t,45)
     }else if(t==='file'){
      for(let i=0;i<25;i++){
       const x=(i-12)*.034,m=i+j
       F.box(x,0,z,.031,.22,.31,p[m%p.length])
       F.box(x,.111,z+.13,.022,.004,.139,ivory)
      }
      count(t,25)
     }else{
      let n=t==='pad'?6:5,r=t==='diary'?4:t==='pad'?5:10
      for(let i=0;i<n;i++){
       const x=(i-.5*(n-1))*.844/n,m=seed+j+i*7
       for(let a=0;a<r;a++)issue197(F,'wrap197',x,.09-a*(t==='diary'?.022:.013),z,t==='pad'?.117:.148,t==='diary'?.019:.011,t==='pad'?.157:.21,p[m%p.length],cell197(14,m),a===r-1?-.06:0)
       count(t,r)
      }
     }
    }
   }
  }
  const left=['gift','gift','gift','pen','pen','note','note','note'],right=['file','file','pad','tape','tape','tape','memo','memo','memo','memo']
  left.forEach((k,i)=>bay(frame(4.27,35.753+i*.901,E),k))
  right.forEach((k,i)=>bay(frame(10.253,32.996+i*.901,E),k))
  for(let [s,x,y] of [[0,6.153,38.626],[1,8.353,38.626],[2,8.353,39.527]]){
   block(frame(x,y,E),.9,.6,'doublePaper',1.482,'문구')
   for(let q of pm)bay(frame(x+.15*q,y,q*E),s===0?'diary':'office',true)
  }
  for(let [i,x,y] of [[0,7.366,42.53],[1,6.153,37.274],[2,8.353,37.274]]){
   const F=frame(x,y,E),palette=i?stationery:journals
   flat197(F,.75,'문구')
   for(let r of pm)for(let k=0;k<10;k++){
    let t=k+11+i*7+r
    for(let j=0;j<4;j++)issue197(F,'flat197',(k-4.5)*.175,.183*r,.75+j*.019,.148,.21,.018,palette[t%palette.length],cell197(14,t))
    count(i?'note':'diary',4)
   }
  }
  // White test pad and nib samples, clear of the centre passage.
  {
   let F=block(frame(6.153,39.68,E),1.2,.6,'test',.9,'문구')
   display(F,.9,1.2,.6,teal,oak)
   F.box(.158,.01,.9,.438,.299,.011,milk)
   for(let i=0;i<6;i++){
    let u=-.484+(i%3)*.129,v=floor(i/3)*.173-.08
    F.tube(u,v,.901,.119,.094,walnut)
    for(let j=0;j<5;j++)F.r('rod197',u+(j-2)*.016,v,.923,.011,.011,.147+j*.004,pens[i])
    count('pen',5)
   }
  }
  for(let [x,y] of [[4.58,42.809],[4.58,43.367]]){
   let G=block(frame(x,y,S),.513,.513,'cards',1.327,'문구')
   G.tube(0,0,.013,.407,.056,slate);G.tube(0,0,.069,.051,1.248,brass)
   for(let q=0;q<6;q++){
    const F=G.sub(0,0,q*PI/3)
    F.box(0,.094,.496,.108,.012,.763,oak)
    for(let j=0;j<4;j++){
     const z=.511+j*.183,m=j+3*q
     F.box(0,.14,z-.008,.112,.084,.008,brass)
     for(let k=0;k<10;k++)issue197(F,'wrap197',0,.172-k*.0074,z,.099,.005,.151,envelopes[m%envelopes.length],cell197(13,m))
     count('card',10)
    }
   }
  }
  {
   let F=block(frame(4.58,44.565,E),1.82,.81,'register',.9,'문구')
   display(F,.879,1.815,.81,teal,oak);F.box(.472,0,.88,.315,.215,.112,ink)
   F.box(.472,-.076,.986,.292,.054,.204,slate)
   F.box(.472,-.047,1,.27,.009,.167,blue)
   for(let i=0;i<6;i++){
    let x=(i%3)*.342-.69,v=floor(i/3)*.303-.155
    F.box(x,v,.879,.329,.283,.047,walnut)
    for(let u=0;u<5;u++)for(let k=0;k<6;k++)F.box(x+(u-2)*.057,v+(k-2.5)*.038,.926,.049,.025,.026,stationery[(k+i+u)%6])
    count('basket',30)
   }
   let G=block(frame(8.402,33.02),.573,.573,'rolls',.78,'문구')
   G.tube(0,0,.012,.523,.321,oak)
   for(let i=0;i<30;i++)G.r('rod197',(i%6-2.5)*.061,(floor(i/6)-2)*.064,.058,.056,.056,.7,wrap[i%5])
   count('roll',30)
  }
  stock.paper={pegboards:pegs,bays:wall,qty,points}
 }
 kit.define('rod197',l=>{
  if(l===2){const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);g.setIndex([...g.index.array].filter((x,i)=>i<6||(i>=12&&i<18)||(i>=24&&i<30)));return g}
  const g=new T.CylinderGeometry(.5,.5,1,5);g.translate(0,.5,0);g.setIndex([...g.index.array].slice(0,45));return g
 })
 // Fixture runs are independent of the lamp/fixture sample points exported in the floor packs.
 // Height and store identity accompany every footprint so the aisle audit has the built values.
 // Low coordinated suites: a sofa or dining group plus matching end pieces, on a shared rug.
 function suite197(F,k,dine){
  block(F,2.98,1.89,dine?'dining suite':'sofa suite',1.198,store197)
  F.box(0,0,.006,2.972,1.885,.006,k%2?sage:linen)
  for(let s of pm)F.box(0,.914*s,.012,2.965,.027,.003,k%2?teal:bronze)
  if(dine)diningSet(F,k)
  else home(F.sub(0,.136),'가구 1',k)
  for(let s of pm){
   const x=s*(dine?1.148:1.234),y=(dine?-.19:-.412)
   const a=dine?.627:.453
   F.box(x,y,.016,a-.048,.709,.079,dark)
   F.box(x,y,.095,a,.737,.519,k%2?walnut:oak)
   for(let i=0;i<3;i++){
    F.box(x,y+.371,.126+i*.15,a-.043,.021,.132,k%2?oak:walnut)
    F.box(x,y+.385,.183+i*.15,.179,.009,.016,brass)
   }
   F.box(x,y,.614,a+.01,.751,.021,salt)
   if(s===1){
    lamp(F,x,y,.637,brass,.914)
    take('lamp')
   }else{
    F.r('vase',x,y,.637,.176,.176,.24,k%2?teal:rust)
    for(let j=0;j<3;j++)F.box(x+.036*j,y+.21,.638+j*.026,.175,.126,.024,papers[j+k])
    take('vase')
   }
   if(dine){
    const v=.594
    F.box(x,v,.026,.486,.499,.325,walnut)
    F.bun(x,v,.352,.531,.536,.134,k%2?linen:blue)
    take('stool')
   }
   take('end')
  }
 }
 function feature197(F,k){
  block(F,2.958,1.545,'tableware set',1.41,store197)
  ceramics(F.sub(0,.313),k*3)
  const B=F.sub(0,-.459,N)
  display(B,.611,1.993,.622,walnut,stone)
  for(let j=-2;j<=2;j++)pottery(B,j*.356,.013,.611,(j+k+5)%5,k)
  for(let q of pm){
   const G=F.sub(q*1.237,0)
   display(G,.534,.475,1.535,slate,oak)
   for(let j=-1;j<=1;j++){
    G.tube(0,j*.499,.534,.281,.125*(j+1)+.105,stone)
    G.r('vase',0,j*.499,.639+.125*(j+1),.226,.226,.349,[ivory,teal,claret][j+1])
    take('vase')
   }
  }
 }
 function gallery197(F,k){
  block(F,2.94,1.694,'IT demo',1.419,store197)
  demo(F.sub(0,.154),k)
  for(let s of pm){
   let G=F.sub(1.244*s,-.174)
   display(G,.664,.427,1.313,slate,alum)
   for(let i=-1;i<=1;i++){
    let y=i*.421
    G.box(0,y,.664,.26,.212,.286,(k+i+s)%2?ivory:ink)
    G.box(0,y+.11,.67,.252,.014,.271,slate)
    G.r('cyl',0,y+.122,.782,.148,.148,.022,ink,120,0,E)
    G.r('cyl',0,y+.145,.782,.092,.092,.014,stone,120,0,E)
    G.box(0,y+.126,.897,.058,.016,.017,brass)
    take('speaker')
   }
  }
  display(F,.621,2.014,.402,teal,stone,0,-.622)
  for(let j=0;j<7;j++){
   F.box((j-3)*.262,-.61,.621,.177,.253,.025,ink)
   F.box((j-3)*.262,-.61,.646,.153,.222,.003,[teal,rose,slate][j%3])
   take('tablet')
  }
 }
 let store197=''
 const built197=new Set()
 // Clearance revision C
 function storePlan197(name){
  if(built197.has(name))return
  built197.add(name);store197=name
  const sx=(x,y,a,w,d,H,k)=>block(frame(x,y,a),w,d,k,H,name)
  const bay=(x,y,a,t,n=5,d=.46)=>bay195(frame(x,y,a),t,n,d)
  const side=(x,y,a,k)=>sideboard(sx(x,y,a,1.94,.574,1.49,'sideboard'),k)
  const sofaSet=(x,y,a,k)=>home(sx(x,y,a,2.02,1.26,1,'sofa'),'가구 1',k)
  const dining=(x,y,a,k)=>diningSet(sx(x,y,a,1.514,1.345,1.04,'dining'),k)
  const low=(x,y,a,k)=>ceramics(sx(x,y,a,2,.896,1.29,'ceramics'),k*3)
  const tech=(x,y,a,k)=>appliances(sx(x,y,a,2.034,.883,1.339,'techTable'),name,k)
  const pay=(x,y,a,k)=>checkout(sx(x,y,a,2.034,.865,1.355,'checkout'),k)
  const centred=(x,y,n,k)=>{
   for(let i=0;i<n;i++)for(let q of pm)bay(x+q*(x===68.79?.464:.367),y+1.191*i,q*E,k,3,x===68.79?.926:.731)
  }
  const corner=(west,c)=>{
   // The northern rooms taper to a point behind the WC cores. Keep the centre free.
   let F=sx(west?8.496:71.504,west?70.031:69.52,west?W:E,2.04,.844,west&&f===9?2.08:1.43,'corner')
   if(c===0)bedCorner197(F)
   if(c===1)cook(F)
   if(c===2)connected(F)
   if(c===3)appliances(F,name,0)
   let G=sx(west?8.654:71.347,west?71.614:71.114,west?W:E,1.087,.521,1.2,'samples')
   display(G,.811,1.084,.521,teal,oak)
   for(let q=-1;q<=1;q++){
    if(!c){
     for(let j=0;j<3;j++)G.bun(q*.335,0,.811+j*.084,.339,.391,.104,papers[6+q+j])
     take('linen',3)
    }else if(c===1){
     pottery(G,q*.335,0,.811,q===0?1:2,3);take('kitchen')
    }else{
     G.box(q*.326,0,.811,.23,.14,.135,q===0?ivory:slate)
     G.r('cyl',q*.326,.071,.879,.102,.102,.066,steel,120,0,E)
     G.r('cyl',q*.326,.137,.879,.083,.083,.014,ink,120,0,E)
     G.box(q*.326-.062,0,.946,.051,.046,.021,ink)
     take('camera')
    }
   }
  }
  if(name==='서점')bookshop197()
  else if(name==='문구')paper197()
  else if(name==='침구 2')corner(true,0)
  else if(name==='주방 가전')corner(false,1)
  else if(name==='스마트홈 가전')corner(true,2)
  else if(name==='모바일·카메라')corner(false,3)
  else if(name==='침구 1'){
   for(let [i,x,y,a] of [[0,9.107,52.13,S],[1,13.30,51.705,N],[2,9.107,55.853,S]])bedroom195(x,y,a,i)
   for(let i=0;i<3;i++)bay(14.116,55.546+1.191*i,E,'linen',4,.621)
   for(let i=0;i<3;i++)bay(8.68+1.191*i,59.123,S,'linen',4,.847)
   for(let k=0;k<2;k++){
    const F=sx(12.208,54.863+k*.608,S,.762,.603,.7,'bin')
    F.b(0,0,.026,.753,.602,.34,oak)
    for(let i of pm)for(let j=0;j<6;j++){
     F.r('pillow',(j-2.5)*.117,.141*i,.298,.119,.257,.348,papers[k+j],40,0,0,-.09)
     take('pillow')
    }
   }
  }else if(name==='가구 1'){
   for(let i=0;i<6;i++)bay(4.456,35.754+i*1.191,E,'linen',4,.729)
   textiles(sx(10.135,37.355,E,1.97,.578,1.866,'textiles'),0)
   side(10.106,39.34,E,2)
   sofaSet(7.216,37.136,S,4)
   let G=sx(7.216,36.153,N,2.02,.685,1.013,'matching seat')
   sofa(G,linen)
   let H=sx(7.266,40.04,S,2.425,1.963,1.23,'dining platform')
   H.box(0,0,.002,2.421,1.959,.009,linen)
   diningSet(H,5)
   for(let i of pm){
    display(H,.514,.371,1.947,oak,salt,i*.991,0)
    for(let j=-2;j<=2;j++)H.r('vase',.991*i,j*.368,.514,.227,.227,.332-.01*j,papers[j+4])
   }
   sofaSet(4.743,43.348,E,0)
   side(8.357,33.636,E,1);side(10.137,33.636,E,2)
   for(let q of [1]){
    let G=sx(7.269,42.99,N,1.144,.423,.74,'entry bench')
    display(G,.405,1.14,.421,walnut,oak)
    G.bun(0,0,.408,1.112,.403,.115,q>0?rose:teal)
   }
  }else if(name==='가구 3'){
   // Perimeter cabinets against the flat north and south returns only.
   for(let i=0;i<3;i++)textiles(sx(5.067+1.974*i,23.553+.018*i,S,1.97,.581,1.864,'textiles'),i)
   for(let i=0;i<4;i++)bay(15.798+i*1.191,6.662,N,'decor',5,.946)
   for(let i=0;i<2;i++)bay(9.39+i*1.191,6.662,N,'decor',5,.946)
   side(13.31,23.639,S,1)
   suite197(frame(10.03,9.805,S),0,false);suite197(frame(16.04,9.532,N),1,true)
   suite197(frame(8.673,13.073,S),8,false);suite197(frame(13.31,13.073,N),2,true)
   suite197(frame(7.725,16.388,S),3,true);suite197(frame(12.453,16.388,N),4,false)
   suite197(frame(8.093,19.884,N),0,false)
   pay(12.553,19.884,N,'wood')
   sofaSet(12.553,20.961,S,8)
   for(let i of pm){
    let G=sx(12.553+1.352*i,20.32,N,.64,2.166,1.46,'end shelves')
    display(G,.711,.635,2.165,walnut,oak)
    lamp(G,0,.645,.711,brass,.937)
    for(let j=0;j<3;j++)G.r('vase',0,-.868+j*.377,.711,.256,.256,.235+.1*j,papers[j])
   }
   side(4.932,20.131,1.72,2)
  }else if(name==='그릇 1'){
   // 122 shelves x 30 units = 3,660 dishes and cups. Mirrored islands have no lid.
   for(let i=0;i<9;i++)bay(60.811+i*1.191,6.692,N,'china',5,1.036)
   for(let i=0;i<4;i++)bay(70.824+i*1.191,23.647-.021*i,S,'china')
   for(let [x,y,n] of [[62.885,9.317,4],[65.414,12.958,3],[67.129,16.089,2]]){
    for(let i=0;i<n;i++)for(let q of pm)bay(x+1.191*i,y+.433*q,q===1?N:S,'china',3,.861)
   }
   bay(71.867,15.017,W,'china',3)
   feature197(frame(69.892,9.317,S),1)
   feature197(frame(71.167,12.169,N),0)
   feature197(frame(67.747,19.047,N),1);feature197(frame(72.298,19.174,N),0)
   pay(72.26,21.648,N,'china')
   feature197(frame(67.256,21.846,S),1)
   const P=sx(70.883,15.017,W,1.19,1.48,1.14,'cookware')
   display(P,.645,1.188,1.479,teal,oak)
   for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++)pottery(P,q*.373,r*.443,.645,(q+2*r+6)%4,2)
   take('kitchen',9)
   stock.dishRoom=stock.items.china||0
  }else if(name==='주방 2'||name==='반려동물 2'||name==='IT 2'){
   const kind=f===8?'kitchen':f===9?'tech':'pet'
   for(let i=0;i<7;i++)bay(75.524,35.737+i*1.191,W,kind,5,.789)
   for(let i=0;i<7;i++)bay(69.924,32.97+i*1.191,W,kind,5,.688)
   centred(72.803,36.841,3,kind)
   if(f===8)pay(75.433,44.523,W,'china')
   else if(f===9)tech(75.443,44.523,W,2)
   else pet(sx(75.42,44.523,W,1.985,.842,1.04,'kennel'),0,name)
   for(let i=0;i<2;i++)bay(72.458,41.653+1.191*i,E,kind,5,.774)
  }else if(name==='인테리어 소품'||name==='소형 가전'||name==='반려동물 1'){
   const kind=f===8?'decor':f===9?'appliance':'pet'
   for(let i=0;i<7;i++)if(i!==3&&i!==4)bay(65.946,(i<3?49.757:55.545-5*1.191)+i*1.191,W,kind,5,.723)
   for(let i=0;i<6;i++)bay(71.591,51.248+i*1.191,W,kind,5,.698)
   for(let i=0;i<3;i++)bay(68.68+1.191*i,59.304,S,kind,5,.469)
   centred(68.79,53.657,2,kind)
   if(f===8){low(68.79,51.319,S,1);side(68.79,57.398,S,1)}
   else if(f===9){tech(68.79,51.319,S,1);tech(68.79,57.398,N,3)}
   else{
    pet(sx(68.79,51.319,S,1.985,.837,1.04,'kennel'),0,name)
    pet(sx(68.79,57.398,N,1.985,.837,1.49,'cat'),1,name)
   }
   for(let y of [51.319,57.398])for(let q of pm){
    const G=sx(68.79+1.123*q,y,E,.898,.197,1.163,'wings')
    display(G,.731,.897,.196,slate,oak)
    for(let i=-1;i<=1;i++){
     if(f===8){G.r('vase',i*.294,0,.731,.174,.174,.26+.05*i,papers[i+5]);take('decor')}
     else {
      issue197(G,'wrap197',i*.294,0,.731,.224,.155,.326,papers[i+6],f===9?104:121)
      take(kind)
     }
    }
   }
  }else if(name.startsWith('대형 가전')){
   const one=name.endsWith('1')
   if(!one) {
    const G=sx(7.142,41.691,E,2.024,1.554,1.413,'kitchen gallery')
    cook(G.sub(0,.329))
    display(G,.564,2.02,.721,slate,oak,0,-.429)
    for(let i=-1;i<=1;i++)pottery(G,i*.528,-.401,.564,2,i+5)
   }
   if(!one){
    for(let i=0;i<2;i++){
     let G=sx(9.983,32.969+i*.95,E,.944,.871,1,'unit')
     display(G,.096,.941,.86,slate,steel)
     washer(G,0,-.03,.096,!!i);take('appliance')
    }
   }
   for(let q of pm)for(let i=0;i<(one?8:(q<0?9:6));i++){
    if(one&&q>0&&[2,3].includes(i))continue
    let x=one?(q<0?8.482:14.005+(i===7?.068:0)):q<0?4.534:9.983,y=one?(q<0?51.481:i<2?51.405:55.439-3.8)+i*.95:.951*i+(q<0?35.686:34.87)
    const ice=(q<0?i%3:i%2)!==0,F=sx(x,y,(one||x>9.3)?E:-q*E,.944,.871,ice?1.847:1,'unit')
    display(F,.096,.941,.86,slate,steel)
    if(ice)fridge(F,0,-.055,.096,[milk,stone,alum][i%3])
    else washer(F,0,-.03,.096,i%3===1)
    take('appliance');tag(F,-.303,.393,.096)
   }
   for(let i=0;i<(one?2:1);i++){
    let F=sx(one?11.25:7.218,one?52.445+i*3.713:38.368,E,2.02,1.825,1.462,'TV')
    display(F,.44,2.012,.91,slate,steel)
    F.box(0,-.018,.44,.428,.228,.049,ink)
    F.box(0,-.018,.483,.11,.075,.132,steel)
    F.box(0,-.018,.612,1.48,.066,.855,ink)
    F.art(screens[i+1],0,.017,1.04,1.443,.815)
    F.box(0,.248,.442,1.164,.101,.074,slate)
    F.box(0,-.061,.617,1.44,.007,.843,slate)
    F.art(screens[(i+3)%5],0,-.067,1.04,1.413,.812,PI)
    for(let q of pm){
     display(F,.263,2.011,.447,slate,oak,0,q*.687)
     for(let k=-2;k<=2;k++){
      const x=k*.393,v=q*.677
      F.box(x,v,.263,.307,.215,.287,k%2?teal:stone)
      F.r('cyl',x,v+q*.119,.391,.179,.179,.033,ink,70,0,q*E)
      F.r('cyl',x,v+q*.155,.391,.106,.106,.014,steel,70,0,q*E)
      F.box(x,v+q*.12,.509,.063,.011,.023,brass)
      take('speaker')
     }
    }
    take('TV')
   }
  }else if(name==='IT 1'||name.includes('체험관')){
   let east=name==='IT 1',X=x=>east?80-x:x
   for(let i=0;i<7;i++)bay(X(5.932+i*1.191),15.855,N,'tech',5,.65)
   for(let i=0;i<5;i++)bay(X(4.875+i*1.191),east?23.574:23.546,S,'tech',5,.643)
   for(let i=0;i<2;i++){
    let x=X(7.591+i*4.852)
    gallery197(frame(x,18.255,N),i)
    for(let q of pm){
     let G=sx(x+q*1.275,21.302,S,.496,1.38,1.19,'IT cases')
     display(G,.593,.493,1.378,slate,alum)
     for(let k=0;k<3;k++){
      for(let j=0;j<3;j++)G.box(0,(k-1)*.414,.593+j*.12,.325,.307,.114,[stone,ink,ivory][j])
      take('tech',3)
     }
    }
    if(i===1)pay(x,21.488,S,'tech')
    else tech(x,21.488,S,2)
    const G=sx(x,20.802,N,2.034,.471,.918,'wireless displays')
    display(G,.647,2.033,.47,slate,oak)
    for(let i=-3;i<=3;i++){
     G.box(i*.277,0,.647,.211,.249,.195,ivory)
     G.box(i*.277,.127,.665,.173,.013,.144,ink)
     G.box(i*.277,.137,.686,.151,.008,.09,[teal,rose,blue,slate][abs(i)])
     take('tech')
    }
   }
  }
  store197=''
 }
 function bedCorner197(F){
  display(F,.344,2.03,.829,walnut,oak)
  F.bun(0,0,.348,1.988,.811,.199,milk)
  F.bun(-.731,0,.517,.438,.755,.152,ivory)
  F.bun(.33,0,.542,1.321,.803,.141,sage)
  F.bun(.015,0,.684,.456,.712,.093,linen)
  take('single');take('pillow')
 }

 // Orthographic slicing. Three visible faces per opaque carton; never draw the hidden
 // twins. Odd reflections swap x/z so winding and inverse-transpose normals stay correct.
 const cameraVector197=new T.Vector3(),local197=new T.Matrix4()
 kit.define('box',()=>{
  const g=new T.BoxGeometry();g.translate(0,.5,0)
  g.setIndex([...g.index.array].filter((_,i)=>!(Math.floor(i/6)%2)));return g
 })
 function setCarton197(mesh,j,mat){
  const e=mat.elements,b=mesh.instanceMatrix.array,t=16*j
  const {x,y,z}=cameraVector197
  const X=e[0]*x+e[1]*y+e[2]*z>=0?1:-1,
   Y=e[4]*x+e[5]*y+e[6]*z>=0?1:-1,Z=e[8]*x+e[9]*y+e[10]*z>=0?1:-1,
   swap=X*Y*Z<0
  for(let i=0;i<3;i++){
   b[t+i]=swap?Z*e[i+8]:X*e[i]
   b[t+4+i]=Y*e[i+4]
   b[t+8+i]=swap?X*e[i]:Z*e[i+8]
   b[t+12+i]=e[i+12]+(Y<0?e[i+4]:0)
  }
  b[t+15]=1
 }
 // Single canister silhouette for the small pieces on wall shelves.
 kit.define('urn197',l=>new T.LatheGeometry((l===2?[[.29,0],[.49,.37],[.225,1]]:[[.29,0],[.49,.32],[.48,.55],[.201,.90],[.225,1]]).map(([x,y])=>new T.Vector2(x,y)),l===0?9:l===1?5:4))
 kit.define('mound197',l=>{
  const g=new T.IcosahedronGeometry(.5,l===0?1:0)
  g.translate(0,.5,0)
  return g
 })

 // R19.5C. Shelf inventory is per physical unit. One instance batch per profile.
 
 const stock=summary.stock195={items:{},blocks:[],seats:{},tiers:0}
 kit.define('packet195',()=>{
  const g=new T.BoxGeometry();g.translate(0,.5,0)
  g.setIndex([...g.index.array].filter((v,i)=>i<18||i>=24));return g
 })
 kit.define('plate195',l=>{
  if(l===2&&f===8){
   // Four tapered sides. Only the two camera-facing walls and the lid can
   // contribute from above. Partition by azimuth without moving the stock.
   const q=new T.CylinderGeometry(.5,.34,1,4,1,false)
   q.translate(0,.5,0)
   q.setIndex([...q.index.array].slice(0,12).concat([14,15,16,14,16,17]))
   return q
  }
  const n=l===0?12:l===1?6:5,g=new T.CylinderGeometry(.5,.34,1,n,1,false);g.translate(0,.5,0)
  g.setIndex([...g.index.array].slice(0,n*9));return g
 })
 function take(k,n=1){stock.items[k]=(stock.items[k]||0)+n}
 function block(F,w,d,k,H=.96,shop=store197){
  stock.blocks.push([k,F.x,F.y,F.a,w,d,H,shop]);return F
 }
 function bench195(F,n,c,key){
  const w=.56*n+.14
  block(F,w,.58,key)
  F.ao(0,0,.022,w*1.31,1.01,.32)
  F.b(0,0,.03,w-.14,.42,.29,walnut)
  F.b(0,0,.295,w,.57,.056,oak)
  for(const i of pm)F.b(i*(w/2-.037),-.033,.351,.054,.49,.164,walnut)
  for(let i=0;i<n;i++){
   let x=.56*(i-(n-1)*.5)
   F.bun(x,.062,.349,.556,.445,.113,c,65)
   F.r('pillow',x,-.203,.344,.555,.127,.408,c,65,0,-.055)
  }
  stock.seats[key]=(stock.seats[key]||0)+n
 }
 function bay195(F,kind,n=5,d=.46){
  const m=kind==='tech'?slate:kind==='pet'?sage:kind==='china'?teal:walnut,
    step=kind==='book'?.32:kind==='linen'?.368:.348,H=.117+step*n,
    fmt={kitchen:6,appliance:5,book:32,china:30,linen:5,paper:12,pet:8,tech:5,decor:6},K=fmt[kind],
    seed=Math.round(23*F.y+43*F.x),c=(j,i)=>papers[(i+seed+j*3)%papers.length],
    packet=(x,y,z,w,d,h,t,a=6)=>F.r('packet195',x,y,z,w,d,h,t,a)
  block(F,1.19,d,kind,H)
  F.ao(0,0,.025,1.76,d*1.94,.31)
  F.box(0,0,.013,1.14,d-.04,.102,dark,130)
  F.box(0,-d*.5+.015,.115,1.18,.028,H-.115,m,130)
  for(let s of pm)F.box(.581*s,0,.115,.028,d,H-.115,m,130)
  for(let j=0;j<=n;j++){
   const z=.116+j*step+.028
   F.box(0,j===n?-.5*d+.045:0,z-.028,1.19,j===n?.051:d,.028,j===n?oak:linen,130)
   if(j<n)F.box(0,d/2+.001,z-.027,1.19,.009,.022,m,21)
   if(j===n)break
   stock.tiers++
   const count=kind==='paper'||kind==='tech'?2:kind==='pet'?2:1
   take(kind,K*count)
   if(kind==='kitchen'||kind==='appliance'){
    for(let i=0;i<K;i++){
     const x=(i-(K-1)*.5)*1.08/K,col=[teal,claret,ivory,slate,sage][(i+j+seed)%5]
     if(kind==='kitchen'){
      F.r('plate195',x,d*.5-.118,z,.156,.156,.118,col)
      F.r('plate195',x,d*.5-.118,z+.118,.158,.158,.016,steel)
      F.box(x,d*.5-.118,z+.134,.061,.032,.019,walnut)
      for(let l=0;l<2;l++)F.r('plate195',x,-.104,z+.081*l,.162,.162,.081,l?col:ivory)
      take('kitchen',2)
     }else{
      F.box(x,.117,z,.189,.201,.218,col)
      F.box(x,.22,z+.02,.171,.011,.15,ink)
      F.box(x,.228,z+.021,.124,.008,.11,slate)
      F.box(x,.234,z+.147,.136,.019,.015,steel)
      F.box(x,-.139,z,.19,.198,.212,linen)
      F.box(x,-.139,z+.212,.14,.092,.005,ivory)
      take('appliance')
     }
    }
   }else if(kind==='china'){
    for(let i=0;i<4;i++)for(let k=0;k<6;k++)
     F.r('plate195',(i-1.5)*.259,d>.68?(k<3?.284:.016):.078,z+.024*(d>.68?k%3:k),.228,.228,.0235,k%3===0?[sage,rose,blue,stone][i]:(j+i+k)%4===0?linen:ivory,6)
    for(let i=0;i<6;i++){
     let x=(i-2.5)*.162
     F.r('plate195',x,d>.68?-.231:-.106,z,.118,.118,.139,c(j,i),6)
     F.r('plate195',x,d>.68?-.231:-.106,z+.139,.086,.086,.002,dark,4)
    }
   }else if(kind==='decor'){
    for(let i=0;i<6;i++){
     const x=(i-2.5)*.18,t=.125+.032*((i+j)%5)
     F.r('urn197',x,d*.5-.134,z,.152,.152,t,c(j,i),6)
     if(d>.59){F.r('plate195',x,-.121,z,.146,.146,.157,c(j+1,i));take('decor')}
     
    }
   }else{
    const w=1.094/K
    for(let i=0;i<K;i++)for(let r=0;r<count;r++){
     const h=.193+((i+seed+j)%3)*.033,x=(i-(K-1)/2)*w,v=count===1?.02:d*.5-.123-(d-.239)*r,t=c(j,i+(kind==='pet'?j:0))
     if(kind==='linen')F.bun(x,v,z,w*.98,.346,h,t)
     else {
      issue197(F,'wrap197',x,v,z,w*.945,.156,h,t,(kind==='pet'?120:104)+(i+seed+j)%4)
      if(!r&&j===n-1)F.box(x,v,z+h,w*.78,.064,kind==='pet'?.019:.004,kind==='pet'?t:ink)
     }
    }
   }
   F.box(-.363,d*.5+.009,z-.027,.119,.005,.024,ivory,9)
  }
  if(kind==='linen')for(let i=0;i<6;i++){F.bun((i-2.5)*.183,.016,H+.021,.188,.315,.262,c(i,1),22);take('pillow')}
 }
 function bedroom195(x,y,a,k){
  const F=block(frame(x,y,a),2.04,1.677,'queen'),t=[sage,blue,rose][k],m=k?walnut:oak
  take('queen');F.ao(.12,0,.026,3.26,2.56,.31)
  F.b(.229,0,.013,2.445,1.766,.015,k?stone:salt)
  F.b(0,0,.046,1.86,1.42,.158,dark)
  F.b(0,0,.204,2.024,1.675,.104,m)
  F.b(-.966,0,.297,.104,1.619,.736,m)
  F.bun(-.896,0,.529,.08,1.53,.451,linen,53)
  F.bun(.042,0,.28,1.975,1.665,.309,milk,139)
  F.bun(.288,0,.522,1.492,1.594,.184,t,136)
  for(let q of pm){
   F.bun(.302,.746*q,.366,1.39,.149,.235,t,72)
   for(let j=0;j<2;j++)F.bun(-.712+.197*j,.35*q,.58+j*.049,.396,.65,.163,j?milk:linen,63)
   F.r('pillow',-.335,.307*q,.662,.216,.373,.336,t,61,0,0,-.14)
   take('pillow',2);take('cushion')
   let G=block(F.sub(-.706,q*1.047),.466,.412,'night')
   G.b(0,0,.033,.409,.367,.448,m);G.b(0,0,.481,.463,.41,.038,oak)
   G.box(.21,0,.282,.015,.273,.158,stone,21)
   lamp(G,0,0,.519,brass,.79);tag(G,.148,.148,.52)
   take('night');take('lamp')
  }
  F.bun(-.163,0,.643,.299,1.466,.094,ivory,58)
  F.bun(.643,0,.64,.478,1.531,.087,k===0?rust:linen,69)
  for(let i of pm)F.box(.643+.156*i,0,.721,.013,1.258,.005,milk,7)
  const G=block(F.sub(1.225,0),.32,1.12,'end')
  G.b(0,0,.09,.255,1.025,.204,m)
  G.bun(0,0,.286,.332,1.123,.138,t,60);take('end')
 }
 function additions195(){
  if(f===10){
   for(let q of pm){
    const X=x=>q<0?x:80-x
    for(let [i,x] of [10.964,13.091,15.826,18.017].entries())bench195(frame(X(x),23.984,N),3,i===1?teal:slate,'vista')
    for(let i=0;i<2;i++)bench195(frame(X(19.262),26.59+2.789*i,q*E),4,claret,'vista')
   }
  }else if(f===11){
   for(let q of pm){
    const X=x=>q<0?x:80-x,c=q<0?claret:teal
    // A11 approved. The north rectangular lounge and the curved snack area
    // remain separate rooms. Mirror the furniture, never the wall or doors.
    for(let edge of pm){
     const face=edge===1?S:N,y=edge===1?56.257:49.779
     for(const [i,x] of (edge===1?[9.425,12.85,16.275]:[10.515,13.982,17.449]).entries()){
      if(edge<0&&i===2)continue
      const F=block(frame(X(x),y,face),2.225,.777,'lounge')
      sofa(F,i===1?linen:c,2.21)
      stock.seats.lounge=(stock.seats.lounge||0)+2
      const G=block(F.sub(0,1.101),1.28,.563,'lowTable')
      G.ao(0,0,.02,1.854,1.11,.27)
      for(let i of pm)G.box(i*.473,0,.028,.041,.373,.345,bronze,77)
      G.b(0,0,.373,1.262,.545,.037,walnut)
      G.b(0,0,.41,1.274,.552,.014,oak)
      G.box(-.247,.008,.424,.216,.273,.026,ivory,14,.088)
      G.box(-.239,.008,.45,.206,.266,.018,c,14,-.141)
      lamp(G,.363,.017,.425,brass,.68)
     }
    }
    // Two-person oak tables, paired chairs, cups and popcorn cartons.
    for(const [j,[x,y,a]] of [[6.552,66.601,0],[9.646,66.601,0],[12.614,66.601,0],[8.171,69.153,.215],[11.682,69.153,0],[11.782,72.126,.508]].entries()){
     const F=block(frame(X(x),y,-a*q),2.05,.865,'snackPair')
     stock.seats.snack=(stock.seats.snack||0)+2
     F.ao(0,0,.022,2.705,1.288,.39)
     F.tube(0,0,.016,.427,.028,dark,80)
     F.tube(0,0,.044,.068,.654,bronze,100)
     F.b(0,0,.698,.893,.718,.025,walnut)
     F.b(0,0,.723,.925,.743,.038,oak)
     for(const i of pm){
      let G=F.sub(.749*i,0,-i*E)
      for(let u of pm)for(let v of pm)
       G.box(.152*u,.152*v,.021,.036,.036,.365,dark,92)
      G.b(0,0,.386,.425,.424,.044,walnut)
      G.bun(0,.014,.419,.456,.421,.071,i===1?c:sage,74)
      for(let u of pm)G.box(.176*u,-.19,.43,.024,.029,.374,walnut,66)
      G.bun(0,-.187,.611,.45,.068,.233,i===1?c:sage,75)
      F.r('plate195',i*.289,i*.126,.761,.094,.094,.142,c,19)
      F.tube(.289*i,i*.126,.901,.099,.008,milk,19)
      F.box(.289*i,i*.126,.909,.007,.007,.078,brass,12)
     }
     if(j%3!==1){
      F.r('plate195',0,0,.761,.176,.176,.16,claret,24)
      for(let k=0;k<8;k++)F.o(cos(k*2.4)*.051,sin(k*2.4)*.051,.903+k%3*.011,.047,.047,.044,k%3?salt:milk,8)
     }
    }
    bench195(frame(X(8.784),41.20,S),5,c,'lobby')
    bench195(frame(X(4.503),42.471,-q*E),4,c,'waiting')
   }
  }
  C.stock195=stock
 }


 function fit(x,y,a,k,type,pal,name){
  if(f===7){
   if(!name&&type==='fnb')return true
   if(!restaurants[name])return false
   fill195(name);return true
  }else if(f>=8&&f<=10){
   if(type!=='shop'&&name!=='반려동물 카페')return false
   if(k===0&&entrances[name]){
    let [brand,tx,ty,ta]=entrances[name]
    // retailSigns195 replaces the suspended retail label with channel lettering.
   }
   const F=frame(x,y,x>40&&a>0?a-PI:a)
   if(f===8||f===9||name==='서점'||name==='문구'||name.startsWith('반려동물 ' )&&name!=='반려동물 카페')storePlan197(name)
   else if(name==='취미·악기')music(F)
   else if(name==='반려동물 카페')petCafe(F)
   else if(name.includes('반려동물'))pet(F,k,name)
   else return false
  }else if(f===11){
   if(name==='매점 로비(서)'||name==='대기 라운지(동)'){
    // The west family WC extends beyond its source zone (local x = 6.319 m).
    // counter198. North is the aisle. The counter front and menu both face it.
    x=x<40?8.397:71.603;y=39.11;a=Math.PI
    snack(frame(x,y,a),x>40)
   }
   else if(name==='대기'){
    // Keep both two-seat sofas. Parallel placement frees the entire
    // approach from the fire door and preserves the aisle by the WC.
    x=x<40?7.43:72.57;y=42.97;a=x<40?-Math.PI*.5:Math.PI*.5
    sofa(frame(x,y,a),x>40?teal:claret)
   }
   else return false
  }else return false
  if(name){
   const warm=f===7||f===8
   lamps(x,y,2.8,2.64,a,f===7?.113:.088,warm?'pendants':'displayBars',warm?'255,222,181':'249,250,249')
  }
  field(x,y,3.18,2.22,a,.37,true)
  summary.fixtures.push([name,k,x,y,a]);info.fixtures++;return true
 }
 // Paint only within the surveyed shop polygons. The floor bake uses additive
 // pools, so preserve the midtones of the original materials under spot lights.
 function finish(g){
  if(f===11&&!summary.fixtures.some(a=>a[0]==='매점 로비(서)'))fit(8.397,38.548,0,0,'lobby',null,'매점 로비(서)')
  if(f>=8&&f<=11)additions195()
  if(f<=11){
   for(const [type,name,polys] of zones){
    if(!['shop','fnb','lobby'].includes(type))continue
    g.save();g.beginPath()
    for(const q of polys){g.moveTo(...q[0]);for(let i=1;i<q.length;i++)g.lineTo(...q[i]);g.closePath()}
    g.clip('evenodd');g.fillStyle=f===7?'rgba(44,33,24,.092)':'rgba(47,36,33,.142)'
    g.fillRect(-8,-14,96,96)
    const timber=type==='fnb'||f===10||name.includes('가구')||name.includes('침구')
    if(timber){
     for(let i=-32;i<179;i++){
      g.fillStyle=i%3===0?'rgba(78,42,20,.055)':'rgba(230,202,142,.036)'
      g.fillRect(0,i*.452,80,.443)
      g.strokeStyle='rgba(94,61,27,.14)';g.lineWidth=.036;g.beginPath()
      g.moveTo(0,i*.452);g.lineTo(80,i*.452)
      for(let x=1.27*(i%3);x<80;x+=3.81){g.moveTo(x,i*.452);g.lineTo(x,i*.452+.452)}
      g.stroke()
     }
    }
    g.restore()
   }
  }
  batch()
 }
 return C.upper19={fit,frame,meal,bottles,pizza,finish}
}
})()

