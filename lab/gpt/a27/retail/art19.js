// Only decode the illustration sheets used by the current floor.
// Atlas UVs are baked into the plane so pack11 can merge them without per-mesh state.
window.R19Art=(()=>{
 const groups=__PLATES19__,decoded=new Map(),sources={},keys=new Map(),hits=new Map(),active=new Set(),pending=new Map()
 const materials=new Map(),pinned=new Set()
 const clean=k=>String(k).normalize('NFC').replace(/\.png$/i,'')
 const receive=(name,manifest,url)=>{sources[name]={manifest,url}}
 async function ensure(name){
  if(decoded.has(name))return
  if(pending.has(name))return pending.get(name)
  let job=(async()=>{
   if(!sources[name])await Loader18.load(name)
   const {manifest,url}=sources[name],img=new Image()
   img.src=url;await img.decode()
   if(img.width!==manifest.width||img.height!==manifest.height)throw Error('R19 art '+name)
   let texture=new T.Texture(img)
   texture.encoding=T.sRGBEncoding;texture.needsUpdate=true;texture.anisotropy=4
   texture.name=name
   decoded.set(name,texture)
   for(const [id,m] of Object.entries(manifest.keys)){
    const [x,y,w,h]=m.rect
    keys.set(clean(id),{name,texture,x:x/img.width,y:1-(y+h)/img.height,w:w/img.width,h:h/img.height,rect:m.rect})
   }
  })()
  pending.set(name,job)
  try{await job}finally{pending.delete(name)}
 }
 async function open(key){
  const row=key==='street'?['1F','4F']:['VM',key]
  const wanted=new Set(row.flatMap(k=>groups[k]||[]))
  if(key==='street')for(let name of wanted)pinned.add(name)
  for(let name of decoded.keys())if(!pinned.has(name)&&!wanted.has(name)){
   for(const [key,q] of keys)if(q.name===name){q.clone?.dispose();keys.delete(key)}
   materials.get(name)?.dispose();materials.delete(name)
   decoded.get(name).dispose();decoded.delete(name)
  }
  active.clear()
  for(let n of wanted){await ensure(n);active.add(n)}
 }
 function use(k){
  let id=clean(k),q=keys.get(id)
  if(!q)throw Error('19차 그림을 준비하지 못했습니다. '+id)
  hits.set(id,1+(hits.get(id)||0))
  return q
 }
 function plane(parent,k,x,y,z,width,height,yaw=0){
  let q=use(k)
  if(!materials.has(q.name))materials.set(q.name,new T.MeshBasicMaterial({map:q.texture,toneMapped:false,side:T.FrontSide}))
  let mat=materials.get(q.name)
  let g=new T.PlaneGeometry(width,height),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,q.x+uv.getX(j)*q.w,q.y+uv.getY(j)*q.h)
  let m=new T.Mesh(g,mat)
  m.position.set(x,y,z);m.rotation.y=yaw;m.name=clean(k);m.userData.r19=clean(k)
  if(parent)parent.add(m)
  return m
 }
 function texture(k){
  const q=use(k)
  if(!q.clone){
   const [x,y,w,h]=q.rect,c=document.createElement('canvas')
   c.width=w;c.height=h;c.getContext('2d').drawImage(q.texture.image,x,y,w,h,0,0,w,h)
   q.clone=new T.CanvasTexture(c);q.clone.encoding=T.sRGBEncoding;q.clone.anisotropy=4
  }
  return q.clone
 }
 return {open,receive,plane,texture,use,has:k=>keys.has(clean(k)),get hits(){return Object.fromEntries(hits)},get loaded(){return [...decoded.keys()]}}
})()
