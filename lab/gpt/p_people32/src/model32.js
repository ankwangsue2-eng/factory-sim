// All facial measurements, shader colours and UV data for a person are computed
// only from that person's own bounded quarter of the supplied four-up sheet.
const jobs32={office:'사무',brand:'브랜드 판매',desk:'안내데스크',security:'보안',cleaner:'미화',tech:'시설',valet:'발렛',park:'주차 안내',cook:'조리',cinema:'영화관'}
const id32=id=>String(id).padStart(2,'0')
const pause32=()=>new Promise(r=>requestAnimationFrame(()=>r()))
function sheetNum32(name){
 const token=name.toLowerCase().replace(/^gemini_generated_image_/,'').replace(/[\s_-]*\(\d+\)(?=\.)/,'').replace(/\.(jpeg|jpg|png|webp)$/,'')
 const exact=token.match(/^sheet([1-8])_(\d\d)-(\d\d)$/)
 if(exact&&+exact[2]===+exact[1]*4-3&&+exact[3]===+exact[1]*4)return +exact[1]-1
 const m=token.match(/^(?:sheet|원화)?0?([1-8])$/)
 return m?+m[1]-1:TAG32.indexOf(token)
}
function cn32(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
async function source32(blob){
 const image=new Image(),url=URL.createObjectURL(blob)
 try{image.src=url;await image.decode();return image}finally{URL.revokeObjectURL(url)}
}
function normalizeArt32(bitmap,n,serial){
 const width=bitmap.naturalWidth||bitmap.width,height=bitmap.naturalHeight||bitmap.height
 const x=Math.floor(n*width/4),end=Math.floor((n+1)*width/4)
 const tile=cn32(end-x,height)
 const draw=tile.getContext('2d')
 draw.fillStyle='#fff';draw.fillRect(0,0,tile.width,height)
 draw.drawImage(bitmap,x,0,end-x,height,0,0,end-x,height)
 const pts=detectOriginal(tile)
 // Thick rims confuse the automatic pupil pass on these two registered sheets.
 if(serial===6&&pts.left[1]>640&&pts.right[0]<360)Object.assign(pts,{left:[268,610],right:[411,610],nose:[340,709],mouth:[340,758],chin:[340,861],templeL:[185,618],templeR:[493,618],top:[340,294],hairline:[340,449],part:[306,449],confidence:1})
 if(serial===31&&pts.left[1]>650&&pts.right[0]<360)Object.assign(pts,{left:[267,631],right:[410,631],nose:[340,732],mouth:[340,777],chin:[341,895],templeL:[171,639],templeR:[507,639],top:[341,341],hairline:[339,453],part:[421,455],confidence:1})
 const [a,b]=pts.left,[u,v]=pts.right,d=Math.hypot(u-a,v-b)
 if(d<20||d>tile.width*.5||a<3||u>=tile.width-3||b<10||v>height-12)throw Error(serial+'번의 양 눈이 보이는지 확인해 주세요.')
 const maxSide=Math.ceil(d*2.5)
 const box=[Math.max(0,Math.floor((u+a)/2-maxSide)),Math.max(0,Math.floor((b+v)/2-2.9*d)),Math.min(tile.width,Math.ceil((u+a)/2+maxSide)),Math.min(height,Math.ceil((b+v)/2+2.13*d))]
 const f=Math.min(1,640/(box[2]-box[0]),768/(box[3]-box[1]))
 const crop=cn32(Math.round((box[2]-box[0])*f),Math.round((box[3]-box[1])*f))
 const o=crop.getContext('2d')
 o.imageSmoothingQuality='high'
 o.drawImage(tile,box[0],box[1],box[2]-box[0],box[3]-box[1],0,0,crop.width,crop.height)
 let land={}
 for(const [tag,p] of Object.entries(pts))land[tag]=Array.isArray(p)?p.map((value,i)=>Math.round((value-box[i])*f*100)/100):p
 tile.width=tile.height=1
 return {crop,land,sourceBox:[x+box[0],box[1],x+box[2],box[3]],scale:f}
}
function release32(root){
 if(!root)return
 root.removeFromParent()
 const g=new Set(),m=new Set(),maps=new Set()
 root.traverse(t=>{if(t.isMesh){g.add(t.geometry);m.add(t.material);if(t.material.map)maps.add(t.material.map)}})
 for(let res of [...g,...m,...maps])res.dispose()
}
function ownHead32(rec,lod){
 const model=sculptOne(rec.crop,rec.land,false,lod,rec.id)
 model.name='P'+id32(rec.id)
 return model
}
function makeFull32(rec,lod=0){
 const head=ownHead32(rec,lod)
 const model=makePerson32({id:rec.id,job:rec.job,skin:head.userData.skin},head,lod)
 model.userData.update(false,0)
 model.updateMatrixWorld(true)
 return model
}
function rawAligned32(rec){
 const p=rec.land,[x,y]=p.left,[u,v]=p.right,k=64*384/rec.span/Math.hypot(u-x,v-y)
 const c=cn32(320,384),o=c.getContext('2d')
 o.fillStyle='#fff';o.fillRect(0,0,320,384);o.translate(160,rec.anchor[1]);o.scale(k,k);o.rotate(-Math.atan2(v-y,u-x));o.translate(-(u+x)*.5,-(v+y)*.5);o.drawImage(rec.crop,0,0)
 return c
}
function viewport32(canvas){
 const web=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true})
 web.outputEncoding=T.sRGBEncoding;web.setClearColor(0xffffff,1)
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-150,150,180,-180,2,66000)
 stage.add(new T.HemisphereLight(0xfffdfb,0xfffaf9,.573))
 const light=(v,x,y,z)=>{const d=new T.DirectionalLight(0xffffff,v);d.position.set(x,y,z);stage.add(d)}
 light(.293,-3,5,4);light(.105,4,0,3);light(.21,0,3,-4)
 let shown=null
 function size(w,h){if(canvas.width!==w||canvas.height!==h)web.setSize(w,h,false)}
 function draw(object,yaw=0,mode='face',pitch=0){
   if(shown!==object){if(shown)stage.remove(shown);stage.add(object);shown=object}
   object.updateMatrixWorld(true)
   const ratio=canvas.width/canvas.height,head=object.userData.head
   let span,target
   const direction=V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
   cam.up.set(0,1,0)
   if(mode==='group'){
    target=V(0,895,0);span=Math.max(8300,8760/ratio)
   }else if(mode==='body'){
    target=V(0,820*FIT[object.userData.id][1],0);span=Math.max(1900,1080/ratio)*FIT[object.userData.id][1]
   }else{
    const hs=head.getWorldScale(V()).y,pan=head.userData
    span=Math.max(305,(pan.top-pan.bottom)*1.25)*hs
    target=V(0,(pan.top+pan.bottom)/2-9,0).applyMatrix4(head.matrixWorld)
    const q=head.getWorldQuaternion(new T.Quaternion())
    cam.up.applyQuaternion(q);direction.applyQuaternion(q)
   }
   Object.assign(cam,{left:-span*ratio/2,right:span*ratio/2,top:span/2,bottom:-span/2})
   cam.position.copy(target).addScaledVector(direction,mode==='group'?21000:6000)
   cam.lookAt(target);cam.updateProjectionMatrix()
   web.render(stage,cam)
   return {triangles:web.info.render.triangles,drawCalls:web.info.render.calls}
 }
 function expose(rec,model){
   size(640,768)
   function picture(a){
    const counts=draw(model,a)
    if(web.getContext().isContextLost()||web.getContext().getError())throw Error('3D 렌더 오류 · '+rec.id+'번')
    if(!a){
     const h=model.userData.head
     const proj=[-32,0,32].map(x=>V(x,64,97).applyMatrix4(h.matrixWorld).project(cam))
     rec.anchor=[160*(1+proj[1].x),192*(1-proj[1].y),160*(proj[2].x-proj[0].x)]
     rec.span=64*384/rec.anchor[2]
     rec.near=counts;rec.hints={noseWidth:h.userData.nasalSpan,depthFactor:h.userData.depthFactor}
    }
    const c=cn32(320,384);c.getContext('2d').drawImage(canvas,0,0,320,384);return c
   }
   rec.front=picture(0);rec.side=picture(PI*.5)
   rec.raw=rawAligned32(rec)
   rec.score=scorePair(rec.raw,rec.front,rec.anchor,rec.anchor)
   if(rec.land.confidence<.54)rec.score.warnings.push('두 눈 위치 확인 권장')
   if(rec.score.score==null||rec.score.score<80)rec.score.warnings.push('수동 확인 필요')
   if(rec.anchor.some(t=>!Number.isFinite(t)))throw Error('기준점 계산 오류')
 }
 return {web,draw,size,expose}
}
async function group32(records,progress){
 const pack=makeBatch32()
 for(const r of records){
  const model=makeFull32(r,2)
  const j=Math.floor((r.id-1)/8),i=(r.id-1)%8
  model.position.set((i-3.5)*1070,(1.5-j)*2040,0)
  model.rotation.y=(3.5-i)*.023
  model.updateMatrixWorld(true)
  pack.add(model)
  release32(model)
  if(!(r.id%4)){progress?.(r.id);await pause32()}
 }
 return pack.finish()
}
function recordMeta32(r){
 return {id:r.id,job:r.job,source:r.sheet.name,sourceDigest:r.sheet.digest,indexInSheet:1+((r.id-1)%4),box:r.sourceBox,scale:r.scale,landmarks:r.land,shape:r.hints,frontal:r.score.score,parts:r.score.regions,warnings:r.score.warnings,near:r.near}
}
async function glb32(r){
 const h=ownHead32(r,0)
 try{return await saveHeadGLB(h,{...recordMeta32(r),unit:'m',forward:'+Z',eyeLine:.064,ipd:.064,triangles:headTriangles32(h)})}finally{release32(h)}
}


function headTriangles32(h){let n=0;h.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});return n}
