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
 const geom=(id,list,n)=>kit.define(id,l=>new T.LatheGeometry(list.map(([r,y])=>new T.Vector2(max(.00001,r),y)),l===0?n:l===1?max(5,n>>1):4))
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
  let g=new T.BoxGeometry(1,1,1,l?1:4,l?1:3,l?1:4),v=g.attributes.position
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
   let mesh=new T.InstancedMesh(geo[0],shared,list.length)
   mesh.frustumCulled=false;mesh.visible=false;mesh.name='R19 · '+id
   mesh.setColorAt(0,rgb(milk));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   C.groups.slice.add(mesh);summary.groups[id]=list.length
   parts.push({list,geo,mesh})
  }
  C.upper19View=(camera,span)=>{
   C.scene.updateMatrixWorld(true)
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
   const lod=span<=6?0:span<=20?1:2
   let total=0,tri=0
   for(let {list,geo,mesh} of parts){
    mesh.geometry=geo[lod]
    let j=0
    for(let obj of list){
     if(obj.range<span)continue
     sphere.center.set(...obj.p);sphere.radius=obj.r
     if(!frustum.intersectsSphere(sphere))continue
     mesh.setMatrixAt(j,obj.mat);mesh.setColorAt(j++,obj.c)
    }
    mesh.count=j;mesh.visible=j>0;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    total+=j;tri+=j*(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3
   }
   Object.assign(summary,{visible:total,instancedTriangles:tri,lod})
  }
  C.upper19Free=()=>kit.dispose()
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
  const o=(u,v,z,w,d,t,c,range=18,rot=0)=>r('bulb',u,v,z,w,d,t,c,range,rot)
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
 function kitchen(F,name,key,color){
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
  glassCase(F,-.465,.766,.917,1.184,name)
  pos(F,.546,.731,.917)
  for(let s of pm){
   b(s*1.102,-.985,.886,.043,.045,1.357,brass)
   b(s*1.073,.78,.917,.051,.53,.058,brass)
  }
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
  b(0,-.162,.775,.923,.053,.745,mat)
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
  display(F,.921,3.342,.924,accent,ink)
  b(0,.446,.139,3.255,.012,.035,brass)
  for(let i=-28;i<=28;i++)box(i*.056,.448,.186,.027,.033,.632,accent,33)
  b(0,.451,.833,3.258,.027,.014,lit)
  for(let s of pm)b(1.441*s,-1.172,.012,.066,.074,2.454,ink)
  b(0,-1.172,1.963,3.22,.117,.944,bronze)
  b(0,-1.17,1.979,3.186,.13,.91,ink)
  art('11F_매점_메뉴판',0,-1.1,2.434,3.125,.86)
  b(0,-1.09,2.88,3.19,.162,.032,black)
  b(0,-1.043,2.874,3.11,.036,.007,lit)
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
 function fit(x,y,a,k,type,pal,name){
  if(f===7){
   if(!name&&type==='fnb')table(frame(x,y,a),'야외',k,true)
   else if(restaurants[name]){
    const [part,index,facing,color,tx,ty,ta,dx=0,dy=0]=restaurants[name]
    if(k===index){
     kitchen(frame(x+dx,y+dy,facing),name,part,color)
     hanging(frame(tx,ty,ta),'7F_'+part+'_간판',1.8,.27)
    }else table(frame(x,y,a),name,k)
   }else return false
  }else if(f>=8&&f<=10){
   if(type!=='shop'&&name!=='반려동물 카페')return false
   if(k===0&&entrances[name]){
    let [brand,tx,ty,ta]=entrances[name]
    hanging(frame(tx,ty,ta),f+'F_'+brand+'_간판')
   }
   const F=frame(x,y,x>40&&a>0?a-PI:a)
   if(f===8)home(F,name,k)
   else if(f===9)appliances(F,name,k)
   else if(name==='서점')books(F,k)
   else if(name==='문구')stationery(F,k)
   else if(name==='취미·악기')music(F)
   else if(name==='반려동물 카페')petCafe(F)
   else if(name.includes('반려동물'))pet(F,k,name)
   else return false
  }else if(f===11){
   if(name==='매점 로비(서)'||name==='대기 라운지(동)'){
    // The west family WC extends beyond its source zone (local x = 6.319 m).
    if(x<40)x=8.418
    snack(frame(x,y,a),x>40)
   }
   else if(name==='대기')sofa(frame(x,y,a),x>40?teal:claret)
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


