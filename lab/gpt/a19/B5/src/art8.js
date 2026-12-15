// standBoard 층 목록은 아래 표만 편집합니다. null은 현재 지하층입니다.
// 층별 문구는 원본 게임의 *_signs_objects.json과 대조합니다. 승인 후 목록을
// 편집할 때는 해당 게임의 승인 명세와 검사 기준 해시도 별도로 갱신하세요.
// 판의 위치, 행 높이, 마감은 게임에서 읽습니다. 새 안내판을 생성하지 않습니다.
const ANS_ART=(()=>{
 const DIRECTORY=[
  ['RF','옥상 정원'],
  ['13F','문화홀'],
  ['7F','식당가'],
  ['1F','명품·화장품'],
  ['B1','식품관'],
  [null,'주차장']
 ]
 const sheets=LEVEL==='B2'?__B2_MEDIA__:null
 const boards=[],faces=[],cache=new Map()
 function directory(level,{x,z,nx,nz}){
  boards.push({x,z,nx,nz})
  return DIRECTORY.map(([k,t])=>[k??level,t])
 }
 function face(id,x,y,z,nx,nz,w,h,d){
  // dept_build.plate on basement floors uses the front face at depth / 2.
  faces.push({id,x:x+nx*d/2,y,z:z+nz*d/2,nx,nz,w,h})
 }
 function brand(id){return sheets.brands[id]}
 function nameplate(id){
  const {text,bg,fg}=brand(id)
  const cv=document.createElement('canvas')
  cv.width=1000;cv.height=200
  const g=cv.getContext('2d')
  g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height)
  g.textAlign='center';g.textBaseline='alphabetic'
  g.font=id==='bake'?'bold 151px Georgia, "Times New Roman", serif':'400 154px Pretendard, sans-serif'
  g.fillStyle=fg
  const sz=g.measureText(text)
  g.fillText(text,cv.width/2,cv.height/2+((sz.actualBoundingBoxAscent||110)-(sz.actualBoundingBoxDescent||0))/2,cv.width*.94)
  return cv
 }
 async function load(id,report,w,h){
  if(cache.has(id))return cache.get(id)
  const isTitle=id.endsWith('Title')
  let image
  if(isTitle){
   image=nameplate(id.slice(0,-5))
  }else{
   const f=sheets.media[id]
   const im=new Image()
   im.decoding='async'
   await new Promise((ok,fail)=>{
    im.onload=ok
    im.onerror=()=>fail(Error('이미지 읽기 실패 '+f.path))
    im.src='data:image/jpeg;base64,'+f.b64
   })
   image=im
   const log=report.images[id]={file:f.path,source:[im.naturalWidth,im.naturalHeight],bytes:f.bytes,sha256:f.sha256}
   if(boot.debug&&globalThis.crypto?.subtle){
    const bytes=Uint8Array.from(atob(f.b64),v=>v.charCodeAt(0))
    const hash=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes))
    log.verified=Array.from(hash,v=>v.toString(16).padStart(2,'0')).join('')===f.sha256&&bytes.length===f.bytes
    if(!log.verified)report.errors.push('원본 JPEG 불일치 '+f.path)
   }
   const cap=Math.min(R.capabilities.maxTextureSize,boot.mobile?2048:Infinity)
   const aw=im.naturalWidth,ah=im.naturalHeight
   const frameW=Math.max(aw,ah*w/h),frameH=Math.max(ah,aw*h/w)
   const ratio=Math.min(1,cap/Math.max(frameW,frameH))
   if(ratio<1||Math.abs(aw*h-ah*w)>1e-6){
    // The JPEG stays byte-for-byte intact. Fit the entire source inside its
    // original game panel, with no cropping or non-uniform scale.
    const c=document.createElement('canvas')
    c.width=Math.max(1,Math.round(frameW*ratio))
    c.height=Math.max(1,Math.round(frameH*ratio))
    const g=c.getContext('2d')
    const dw=c.width*(aw/frameW),dh=c.height*(ah/frameH)
    if(sheets.brands[id]){
     g.fillStyle=brand(id).bg
     g.fillRect(0,0,c.width,c.height)
    }
    g.imageSmoothingQuality='high';g.drawImage(im,(c.width-dw)/2,(c.height-dh)/2,dw,dh)
    image=c
   }
   log.contentM=[w*aw/frameW,h*ah/frameH]
   if(Math.abs(log.contentM[0]/log.contentM[1]-aw/ah)>1e-7||log.contentM[0]>w+1e-7||log.contentM[1]>h+1e-7)report.errors.push('원본 그림 비율 '+f.path)
   log.upload=[image.width,image.height]
  }
  const map=new T.Texture(image)
  map.encoding=T.sRGBEncoding
  map.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy()||1)
  map.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map,toneMapped:false,side:T.FrontSide})
  mat.name=LEVEL+'.art.'+id
  cache.set(id,mat)
  return mat
 }
 function expected(id,nx,nz){
  // Independent coordinates derived from the unmodified westLobby anchors.
  const ad=id.startsWith('ad')
  if(ad)return [293.9-.076,1.12,id==='ad1'?-21.6:-31.8,-1,0,.68,1.7]
  const bake=id.startsWith('bake'),sign=id.endsWith('Title')
  const z=bake?-16.5:-37.1,dir=bake?-1:1
  if(sign)return [290.4,2.78,z+dir*2.3+nz*.05,0,nz,1.2,.24]
  return [290.4+dir*1.2,1.45,z+dir*(-2.5+.152),0,dir,bake?1.05:.9,bake?.75:1.1]
 }
 async function fit(){
  const q=window.b5Quality
  const a=q.art={directory:boards.length,rows:DIRECTORY.length,faces:[],images:{},names:[],errors:[]}
  const check=(b,msg)=>{if(!b)a.errors.push('로비 '+msg)}
  const headers=PRINT.labels.filter(l=>l.t==='층 안내')
  check(headers.length===boards.length,'층 안내판 개수')
  for(const b of boards){
   for(const [i,[k,t]] of DIRECTORY.entries()){
    const text=(k??LEVEL)+'  '+t+((k??LEVEL)===LEVEL?'  (지금)':'')
    const match=game.labels.some(l=>l.t===text&&l.nx===b.nx&&l.nz===b.nz&&Math.abs(l.y-(1.48-.13*i))<1e-6&&Math.hypot(l.x-b.x-b.nx*.152,l.z-b.z-b.nz*.152)<1e-5)
    check(match,'층 안내판 '+text)
   }
  }
  if(LEVEL==='B2'){
   await b5Step('서쪽 로비','art')
   await document.fonts.load('400 154px Pretendard',brand('beauty').text)
   const ids=new Set();let bakePoster19=null
   for(const f of faces){
    const {id,x,y,z,nx,nz,w,h}=f
    const key=id+':'+nx+','+nz
    check(!ids.has(key),'중복 '+key);ids.add(key)
    const title=id.endsWith('Title')
    const mat=await load(id,a,w,h)
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    mesh.name=mat.name
    if(id==='bake')bakePoster19=mesh
    mesh.position.set(x,y,z);mesh.rotation.y=Math.atan2(nx,nz)
    mesh.updateMatrix();mesh.matrixAutoUpdate=false
    S.add(mesh)
    const n=new T.Vector3(0,0,1).applyQuaternion(mesh.quaternion)
    const actual=[...mesh.position.toArray(),n.x,n.z,mesh.geometry.parameters.width,mesh.geometry.parameters.height]
    const target=expected(id,nx,nz)
    const delta=Math.max(...target.map((v,i)=>Math.abs(actual[i]-v)))
    check(delta<1e-6,'화면 위치 '+key)
    const right=new T.Vector3(1,0,0).applyQuaternion(mesh.quaternion)
    check(Math.abs(right.x-nz)+Math.abs(right.z+nx)<1e-6&&mat.map.flipY,'앞면 방향 '+key)
    a.faces.push({...f,delta})
    if(title)a.names.push({id,...brand(id.slice(0,-5)),nz})
   }
   const poster=bakePoster19
   if(!poster||!globalThis.Popup19)throw Error("팝업 실물 진열 누락 "+[!!poster,!!globalThis.Popup19])
   {
    // R19 deploys the approved chalk menu on the original frame. The original print
    // moves to its own spot on the same wall, clear of the till and cabinet.
    poster.position.x=290.58;poster.updateMatrix()
    a.print19=poster.position.toArray()
    q.popups19=globalThis.Popup19(S)
   }
   check(faces.length===8,'승인 화면과 간판 수')
   check(['ad1','ad2','bake','beauty'].every(k=>a.images[k]),'원본 이미지 수')
   for(const id of ['bakeTitle','beautyTitle'])check([1,-1].every(n=>ids.has(id+':0,'+n)),'양면 '+id)
  }else check(!faces.length,'다른 층에 팝업 광고')
  a.pass=!a.errors.length
  q.errors.push(...a.errors)
  q.pass=q.pass&&a.pass
  B5Atlas.status(q.errors)
 }
 return {face,directory,brand,fit}
})()
