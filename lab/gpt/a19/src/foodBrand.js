// Approved B1 artwork. The shop name lives in the original image.
// All positions are in the building's XZ frame and in metres above the food hall floor.
function placeFoodBrands(T,S,rows,atlas) {
 const items=[],errors=[],ids=new Set(),names=new Set()
 const batch=()=>({p:[],n:[],uv:[],c:[],idx:[]})
 const metal=batch(),logo=batch(),food=batch()
 const sheets={}
 for(const key of ['logo','food']){
  const one=atlas[key]
  const list=Array.isArray(one)?one:one?[one]:[0,1].map(i=>atlas[key+i]||atlas[key+i+'.jpg'])
  if(![1,2].includes(list.length)||list.some(t=>!(t?.image?.width&&t?.image?.height)))throw new Error('B1 그림 페이지 '+key)
  sheets[key]={list,cols:list.length===1?6:3}
 }
 const colour=s=>new T.Color(s).toArray()
 const brass=colour(0xc7a77b),edge=colour(0x473b32),side=colour(0x352f2b),susp=colour(0x6c635a),ink=colour(0x282520)
 function quad(g,pts,c,tex) {
  const base=g.p.length/3
  const a=new T.Vector3().fromArray(pts[0]),b=new T.Vector3().fromArray(pts[1]),d=new T.Vector3().fromArray(pts[3])
  const n=b.sub(a).cross(d.sub(a)).normalize()
  for(const p of pts) {g.p.push(...p);g.n.push(n.x,n.y,n.z);if(c)g.c.push(...c)}
  if(tex)g.uv.push(...tex)
  g.idx.push(base,base+1,base+2,base+2,base+3,base)
 }
 function frame(g,a,id) {
  const [x,y,z,nx,nz,w,h]=a
  const p=(u,v,t)=>[x+nz*u+nx*t,y+v,z-nx*u+nz*t]
  const panel=(r,d)=>[p(-w/2-r,-h/2-r,d),p(w/2+r,-h/2-r,d),p(w/2+r,h/2+r,d),p(-w/2-r,h/2+r,d)]
  const {list,cols}=sheets[g===logo?'logo':'food']
  const page=Math.floor(id/(cols*3)),cell=id%(3*cols)
  const x0=(cell%cols)/cols,x1=x0+1/cols,y1=1-Math.floor(cell/cols)/3,y0=y1-1/3
  // A subpixel border keeps adjacent photographs outside the bilinear footprint.
  const ex=.5/list[page].image.width,ey=.5/list[page].image.height
  const face=panel(0,0)
  quad(g,face,null,[x0+ex,y0+ey,x1-ex,y0+ey,x1-ex,y1-ey,x0+ex,y1-ey])
  const lip=panel(.012,.004),rim=panel(.027,-.002),back=panel(.027,-.049)
  for(let i=0;i<4;i++) {
   const j=(i+1)%4
   quad(metal,[lip[i],lip[j],face[j],face[i]],ink)
   quad(metal,[rim[i],rim[j],lip[j],lip[i]],brass)
   quad(metal,[back[i],back[j],rim[j],rim[i]],side)
  }
  quad(metal,back.slice().reverse(),edge)
 }
 function box(p,u,v,w,h,t,d,c) {
  const corners=s=>[p(u-w/2,v-h/2,s),p(u+w/2,v-h/2,s),p(u+w/2,v+h/2,s),p(u-w/2,v+h/2,s)]
  const f=corners(t+d/2),b=corners(t-d/2)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(metal,[b[i],b[j],f[j],f[i]],c)}
  quad(metal,f,c);quad(metal,b.reverse(),c)
 }
 for(const row of rows) {
  const {name,id,room,type}=row
  if(!Number.isInteger(id)||id<0||id>=18||ids.has(id)||names.has(name)){errors.push('B1 그림 번호 또는 매장 중복 '+name);continue}
  ids.add(id);names.add(name)
  const valid=a=>Array.isArray(a)&&a.length===7&&a.every(Number.isFinite)&&Math.abs(Math.hypot(a[3],a[4])-1)<1e-5&&a[1]-a[6]/2>2.1
  if(!valid(row.logo)||!valid(row.food)||Math.abs(row.logo[5]-row.logo[6])>1e-6||Math.abs(row.food[5]/row.food[6]-4/3)>1e-6){
   errors.push('B1 그림 크기 또는 좌표 '+name);continue
  }
  frame(logo,row.logo,id);frame(food,row.food,id)
  const [x,y,z,nx,nz,w,h]=row.logo
  const p=(u,v,t)=>[x+nz*u+nx*t,y+v,z-nx*u+nz*t]
  if(type==='menu') {
   // Short standoffs join the existing menu board and keep its small oak label clear.
   for(const u of [-w*.20,w+.064])box(p,u,0,.036,.044,-.169,.244,side)
  } else {
   const span=row.food[5]+w+.054+.064
   box(p,(row.food[5]+.064)*.5,h/2+.025,span,.028,-.034,.026,ink)
   for(const u of [-w*.28,w*.5+.064+row.food[5]*.8])box(p,u,h/2+.46,.017,.85,-.034,.017,susp)
  }
  items.push({id,name,room,logo:row.logo.slice(),food:row.food.slice(),type,basis:row.basis,kitchen:row.kitchen})
 }
 if(items.length!==18)errors.push('B1 그림 짝 수량 '+items.length)
 let triangles=0
 function add(name,b,mat) {
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
  if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
  g.setIndex(b.idx);g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mat)
  mesh.name='B1.brand.'+name;mesh.matrixAutoUpdate=false
  if(name!=='thresholdB197')mesh.userData.wallSign197=true
  triangles+=b.idx.length/3
  S.add(mesh)
  return g
 }
 for(const [key,data] of [['logo',logo],['food',food]]) {
  const {list,cols}=sheets[key]
  const mats=list.map(map=>new T.MeshBasicMaterial({map,toneMapped:false}))
  const g=add(key,data,mats.length===1?mats[0]:mats)
  if(mats.length>1)for(let i=0;i<items.length;i++){
   const page=Math.floor(items[i].id/(cols*3)),prev=g.groups[g.groups.length-1]
   if(prev&&prev.materialIndex===page)prev.count+=6
   else g.addGroup(i*6,6,page)
  }
  const {position:p,normal:n,uv}=g.attributes
  for(let i=0;i<items.length;i++){
   const row=items[i],a=row[key],j=i*4
   const mid=new T.Vector3(),u=new T.Vector2()
   for(let k=0;k<4;k++){
    mid.add(new T.Vector3().fromBufferAttribute(p,j+k))
    u.add(new T.Vector2().fromBufferAttribute(uv,j+k))
   }
   u.multiplyScalar(.25);mid.multiplyScalar(.25)
   const page=mats.length===1?0:g.groups.find(t=>i*6>=t.start&&i*6<t.start+t.count).materialIndex
   const uvId=page*cols*3+Math.floor(u.x*cols)+cols*Math.floor((1-u.y)*3)
   if(uvId!==row.id||mid.distanceTo(new T.Vector3(...a.slice(0,3)))>.00005||Math.hypot(n.getX(j)-a[3],n.getZ(j)-a[4])>.00001)errors.push('B1 그림 면 '+key+' '+row.name)
  }
 }
 // 19.7 · Names over actual customer doors, in the same world frame as the original artwork.
 // The seven individual food counters share six fronts. Keep the two Korean counters separate.
 const signs197=[]
 const gates197={
  '물비늘 수산':[[274.51,-38.32,1,0]],
  'CAVELIAN':[[323.81,3.07,-.934,-.357],[320.41,9.27,-.807,-.59]],
  '한상마루 푸드홀':[[277.07,5.12,.917,-.398]],
  '보드레 과자점':[[295.34,19.06,.173,-.985]],
  'CRÉMOLLE':[[300,19.49,0,-1]],
  '밀결 베이커리':[[312.02,16.47,-.434,-.901],[317.56,12.47,-.659,-.752]],
  '푸른장 신선마켓':[[281.85,-16.3,0,1],[280,-18.1,-1,0]],
  '새곳간 그로서리':[[314.1,-16.3,0,1],[320,-18.1,1,0]]
 }
 const letter197=batch(),tiles197=batch(),print197=document.createElement('canvas')
 print197.width=2048;print197.height=768
 const paint197=print197.getContext('2d')
 for(const row of rows){
  const [lx,ly,lz,nx,nz,w,h]=row.logo,[fx,fy,fz,dx,dz,fw]=row.food
  const isMenu=row.type==='menu',deli=row.name==='오늘찬 델리'
  const shift=(fw+.064)*.5
  const targets=isMenu||deli?[[lx+shift*nz+.048*nx,lz-shift*nx+.048*nz,nx,nz]]:gates197[row.name]
  if(!targets)continue
  const W=isMenu?(row.kitchen==='한식'||/칼국수|곰탕/.test(row.name)?1.46:1.9):deli?1.84:2.16
  const H=isMenu?.372:.428
  const Y=3.91
  const left=(row.id%4)*512,top=Math.floor(row.id/4)*150
  const g=paint197
  g.save();g.translate(left,top)
  g.fillStyle='#4b382c';g.fillRect(0,0,512,150)
  g.strokeStyle='#b89b6a';g.lineWidth=2.5;g.strokeRect(8,8,496,134)
  g.fillStyle='#ffebbf';g.textAlign='center'
  const isLatin=/^[A-Z]/.test(row.name)
  g.font=isLatin?'600 96px Georgia,serif':'600 96px Pretendard,"Malgun Gothic",sans-serif'
  let tm=g.measureText(row.name),ascent=tm.actualBoundingBoxAscent||79,descent=tm.actualBoundingBoxDescent||4
  g.translate(256,75)
  const th=Math.min(91,150*.228/H)
  g.scale(Math.min(455/tm.width,th*512/(150*W/H*(ascent+descent))),th/(ascent+descent))
  const bevel=g.createLinearGradient(0,-ascent*.37,0,ascent*.47)
  bevel.addColorStop(0,'#fff2cb');bevel.addColorStop(.6,'#deb677');bevel.addColorStop(1,'#ffeac6')
  g.fillStyle=bevel;g.shadowColor='rgba(252,196,115,.58)';g.shadowBlur=4;g.shadowOffsetY=.6
  g.fillText(row.name,0,(ascent-descent)*.5);g.restore()
  for(const [i,[X,Z,rx,rz]]of targets.entries()){
   const f=Math.hypot(rx,rz),u=rx/f,v=rz/f
   const p=(a,b,t)=>[X+v*a+u*t,Y+b,Z-u*a+v*t]
   box(p,0,0,W+.017,H+.017,-.035,.067,brass)
   // A cutaway has no ceiling. Counter boards share the header beneath them.
   if(isMenu||deli){
    const rise=Y-H*.5-ly-h*.5+.046
    for(const q of [-1,1])box(p,q*W*.346,-H*.5-rise*.5,.026,rise,-.068,.083,brass)
   }else{
    // Freestanding frame on the customer edge. The centre stays clear.
    const half=Math.max(1.02,W*.5-.048),rise=Y-H*.5
    for(const q of [-1,1]){
     box(p,q*half,-H*.5-rise*.5,.032,rise,-.04,.045,susp)
     box(p,q*half,.043-Y,.069,.086,-.04,.083,brass)
    }
   }
   const x0=(left+1)/2048,x1=(left+511)/2048,y1=1-(top+1)/768,y0=1-(top+149)/768
   for(const s of [1,-1]){
    const a=s*W*.5,b=H*.5,t=s>0?.001:-.071
    quad(letter197,[p(-a,-b,t),p(a,-b,t),p(a,b,t),p(-a,b,t)],null,[x0,y0,x1,y0,x1,y1,x0,y1])
   }
   if(!i){
    const q=(a,t)=>[X+v*a+u*t,.025,Z-u*a+v*t],a=W*.458
    const c=isMenu?1.265:deli?1.165:.286,b=H*.46
    quad(tiles197,[q(-a,c+b),q(a,c+b),q(a,c-b),q(-a,c-b)],null,[x0,y0,x1,y0,x1,y1,x0,y1])
   }
   signs197.push({id:row.id,room:row.room,name:row.name,x:X,y:Y,z:Z,nx:u,nz:v,width:W,mode:i?'side':'front'})
  }
 }
 if(signs197.length!==20)errors.push('B1 정면 간판 수량 '+signs197.length)
 const script197=new T.CanvasTexture(print197);script197.encoding=T.sRGBEncoding;script197.anisotropy=4
 add('storefront197',letter197,new T.MeshBasicMaterial({map:script197,toneMapped:false}))
 add('thresholdB197',tiles197,new T.MeshBasicMaterial({map:script197,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 add('trim',metal,new T.MeshLambertMaterial({vertexColors:true}))
 return {items,signs197,errors,triangles,pass:errors.length===0}
}
