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

 const limits1971={"0": 3.74, "1": 6.0, "2": 7.09, "4": 3.6954, "5": 1.8476, "6": 1.8476, "7": 4.4, "8": 6.0, "9": 1.88, "10": 3.7407, "11": 3.1305, "12": 7.85, "13": 1.76, "14": 3.6947, "15": 3.7, "16": 5.0};let serial1971=0
 const letter197=batch(),tiles197=batch(),print197=document.createElement('canvas')
 print197.width=2048;print197.height=1920
 const paint197=print197.getContext('2d')
 function card1971(idx,key,name,W,H,size,turn=false){
  const left=idx%4*512,top=Math.floor(idx/4)*160,ah=H===.30?150:156
  glyph1971(paint197,key,name,left+2,top+2,508,ah,W,H,size,'#40332D','#FFEDC4',key==='front',turn)
  const u=(left+2)/2048,v=1-(top+ah+2)/1920,U=(left+510)/2048,V=1-(top+2)/1920
  return [u,v,U,v,U,V,u,V]
 }
 for(const row of rows){
  const [lx,ly,lz,nx,nz,w,h]=row.logo,[fx,fy,fz,dx,dz,fw]=row.food
  const isMenu=row.type==='menu',deli=row.name==='오늘찬 델리'
  const shift=(fw+.064)*.5
  const targets=isMenu||deli?[[lx+shift*nz+.048*nx,lz-shift*nx+.048*nz,nx,nz]]:gates197[row.name]
  if(!targets)continue
  const index=serial1971++,W=Math.min(2.12,Math.floor(limits1971[row.id]*59.75)*.01)
  const H=.40,Y=2.65,[X,Z,rx,rz]=targets[0]
  const mag=Math.hypot(rx,rz),u=rx/mag,v=rz/mag
  const p=(a,b,t)=>[X+v*a+u*t,Y+b,Z-u*a+v*t]
  const uv=card1971(index,'front',row.name,W,H,.30)
  const floor=card1971(index+16,'floor',row.name,W,.30,.18)
  const aux=card1971(index+32,'side',row.name,.30,.90,.16,true)

  const isSplit=row.id===5||row.id===6
  const side=isSplit?(row.id===5?1:-1):row.id===9?-1:1
  const edge=isMenu?W*.5+.115:deli?.70:row.id===9?.73:Math.max(1.02,W*.5-.034)
  const sill=0
  box(p,0,0,W,H,-.032,.064,brass)
  if(edge>W*.5-.025)box(p,0,.158,2*edge+.026,.042,-.068,.03,susp)
  for(const q of [-1,1]){
   const top=edge>W*.5-.025?2.81:2.45
   box(p,q*edge,(sill+top)*.5-Y,.031,top-sill,-.047,.046,susp)
   box(p,q*edge,sill+.035-Y,.059,.07,-.047,.073,brass)
  }
  for(const sign of [1,-1]){
   const a=sign*W*.5,b=H*.5,t=sign>0?.001:-.065
   quad(letter197,[p(-a,-b,t),p(a,-b,t),p(a,b,t),p(-a,b,t)],null,uv)
  }
  // A slim vertical plate on the return of the existing entrance jamb.
  const A=side*(edge+.015),B=1.70-Y
  const face=(i,j,t)=>p(A+t*side,B+j,-.047-side*i)
  box(face,0,0,.30,.90,.015,.030,brass)
  quad(letter197,[face(-.15,-.45,.031),face(.15,-.45,.031),face(.15,.45,.031),face(-.15,.45,.031)],null,aux)
  const q=(a,t)=>[X+v*a+u*t,.025,Z-u*a+v*t],a=W*.5
  const c=isMenu?1.265:deli?1.165:.286,b=.15
  quad(tiles197,[q(-a,c+b),q(a,c+b),q(a,c-b),q(-a,c-b)],null,floor)
  signs197.push({id:row.id,room:row.room,name:row.name,x:X,y:Y,z:Z,nx:u,nz:v,width:W,mode:'front'})
  const xyz=face(0,0,.031)
  signs197.push({id:row.id,room:row.room,name:row.name,x:xyz[0],y:1.70,z:xyz[2],nx:v*side,nz:-u*side,width:.30,mode:'side'})
 }
 if(signs197.length!==32)errors.push('B1 정면 간판 수량 '+signs197.length)
 const script197=new T.CanvasTexture(print197);script197.encoding=T.sRGBEncoding;script197.anisotropy=4
 add('storefront197',letter197,new T.MeshBasicMaterial({map:script197,toneMapped:false}))
 add('thresholdB197',tiles197,new T.MeshBasicMaterial({map:script197,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 add('trim',metal,new T.MeshLambertMaterial({vertexColors:true}))
 return {items,signs197,errors,triangles,pass:errors.length===0}
}
