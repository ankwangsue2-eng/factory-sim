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
    if(id==='bakeTitle'){
     // Reuse the two hanging faces and the original width of the fixing rail.
     // Do not add a second sign, blade or lettering at foot level.
     const crumvel195=brand('bake').text
     const cv=document.createElement('canvas');cv.width=1536;cv.height=256
     const g=cv.getContext('2d')
     g.font='bold 246px Georgia,"Times New Roman",serif'
     g.textAlign='center';g.textBaseline='alphabetic'
     const t=g.measureText(crumvel195),y0=128+(t.actualBoundingBoxAscent-t.actualBoundingBoxDescent)/2
     g.shadowBlur=28;g.shadowColor='#ffe2b5';g.fillStyle='#ffe2b5'
     g.fillText(crumvel195,768,y0+4,1470);g.shadowBlur=0;g.fillStyle='#fff';g.fillText(crumvel195,768,y0,1470)
     const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
     const h195=.22*256/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent)
     // Cast lettering. Coordinates are local profile units, cap height 100.
     const glyphs=[
      'M88 98 L88 65 L84 65 Q79 94 52 94 Q20 94 20 49 Q20 6 52 6 Q73 6 87 30 L92 28 Q82 0 50 0 C-14 0 -15 100 51 100 Q65 100 77 94 L85 98 Z',
      'M0 1 L0 5 L12 8 L12 92 L0 95 L0 99 L52 99 C100 99 101 58 61 49 L94 7 L103 5 L103 1 L75 1 L40 47 L30 47 L30 8 L43 5 L43 1 Z M30 53 L45 53 C79 53 78 93 49 93 L30 93 Z',
      'M0 99 L43 99 L43 95 L30 92 L30 35 Q30 8 55 8 Q81 8 81 35 L81 92 L68 95 L68 99 L102 99 L102 95 L90 92 L90 34 Q90 0 52 0 Q12 0 12 33 L12 92 L0 95 Z',
      'M0 1 L0 5 L12 8 L12 92 L0 95 L0 99 L33 99 L65 26 L95 99 L127 99 L127 95 L115 92 L115 8 L127 5 L127 1 L84 1 L84 5 L97 8 L97 84 L61 1 L56 1 L20 84 L20 8 L33 5 L33 1 Z',
      'M0 99 L43 99 L43 95 L31 92 L58 23 L84 92 L71 95 L71 99 L104 99 L104 95 L94 92 L55 0 L49 0 L10 92 L0 95 Z',
      'M0 1 L0 5 L12 8 L12 92 L0 95 L0 99 L82 99 L84 75 L80 75 Q77 92 62 92 L30 92 L30 55 L53 55 Q64 55 66 69 L70 69 L70 35 L66 35 Q65 48 53 48 L30 48 L30 8 L63 8 Q79 8 86 27 L90 27 L83 1 Z',
      'M0 1 L0 5 L12 8 L12 92 L0 95 L0 99 L43 99 L43 95 L30 92 L30 8 L58 8 Q76 8 83 30 L87 30 L80 1 Z'
     ],profiles=[]
     for(const [j,data] of glyphs.entries()){
      const x=[0,101,212,323,459,570,669][j],shape=new T.Shape(),seq=data.match(/[A-Z]|-?[0-9]+/g)
      let pen=null
      for(let u=0;u<seq.length;){
       const op=seq[u++],X=()=>x+Number(seq[u++]),Y=()=>Number(seq[u++])
       if(op==='M'){if(!pen)pen=shape;else shape.holes.push(pen=new T.Path());pen.moveTo(X(),Y())}
       if(op==='L')pen.lineTo(X(),Y())
       if(op==='C')pen.bezierCurveTo(X(),Y(),X(),Y(),X(),Y())
       if(op==='Q')pen.quadraticCurveTo(X(),Y(),X(),Y())
       if(op==='Z')pen.closePath()
      }
      profiles.push(shape)
     }
     const solid=new T.ExtrudeGeometry(profiles,{depth:.03,curveSegments:5,bevelEnabled:false})
     solid.clearGroups();solid.translate(-378,-50,0);solid.scale(.0022,.0022,1)
     const finish=new T.MeshPhongMaterial({color:0x4d4036,specular:0xb89b6a,shininess:26,emissive:0x130d08})
     const raised=new T.Mesh(solid,finish);raised.name='B2 · '+crumvel195+' · S15'
     raised.position.set(x,2.71,z+nz*.02);raised.rotation.copy(mesh.rotation);S.add(raised)
     mesh.scale.set(h195*6/w,h195/h,1);mesh.position.y=2.71;mesh.updateMatrix()
     const face=new T.MeshBasicMaterial({map,color:0xffe2b5,transparent:true,opacity:.2,depthWrite:false,toneMapped:false})
     face.name=mat.name;mesh.material=face
     a.crumvel195={x,y:2.71,z,ink:.22,width:1.6632,thickness:.03,clear:.02,both:true}


    }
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
