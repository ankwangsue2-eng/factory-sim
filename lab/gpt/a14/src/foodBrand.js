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
 add('trim',metal,new T.MeshLambertMaterial({vertexColors:true}))
 return {items,errors,triangles,pass:errors.length===0}
}
