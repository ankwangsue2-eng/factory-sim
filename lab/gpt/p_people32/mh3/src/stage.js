'use strict'
const T = THREE
const params = new URLSearchParams(location.search)
const hostMode = !!window.chrome?.webview && location.hostname==='ans-fixture.example'
const isCapture = params.has('capture') && hostMode
const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.012,25)
const rend=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:false})
rend.outputEncoding=T.sRGBEncoding
rend.autoClear=false
rend.setClearColor(0xffffff)
const keyLight=new T.DirectionalLight(0xfff9f3,.235)
keyLight.position.set(2,4,3)
sc.add(new T.HemisphereLight(0xffffff,0xdcdfe0,.805),keyLight)
const canvas=rend.domElement, deg=Math.PI/180
const limit=(x,a,b)=>Math.min(Math.max(a,x),b)
const pendingBlobs=new Map()
window.receiveModel=(id,data)=>pendingBlobs.get(id)?.resolve(data)
function fetchData(id) {
 if(pendingBlobs.has(id))return pendingBlobs.get(id).promise
 const req={}
 req.promise=new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  req.resolve=resolve;tag.src='models/'+id+'.js'
  tag.onerror=()=>reject(Error('모형 파일을 열 수 없습니다. 압축을 푼 폴더에서 다시 열어 주세요.'))
  const release=()=>{tag.remove();pendingBlobs.delete(id)}
  tag.onload=release;tag.addEventListener('error',release)
  document.head.append(tag)
 })
 pendingBlobs.set(id,req)
 return req.promise
}
function dispose(item) {
 if(!item)return
 const m=item.m
 m.removeFromParent()
 m.skeleton.dispose()
 m.material.map.dispose()
 m.material.dispose()
 m.geometry.dispose()
}
async function openModel(person,version){
 const asset=await buildModel(await fetchData(person+'_'+version))
 asset.refH=records[person].H
 return asset
}
function sizeStage(w,h){
 if(canvas.width!==w||canvas.height!==h)rend.setSize(w,h,false)
 rend.setViewport(0,0,w,h);rend.setScissorTest(false);rend.clear(true,true,true)
}
function paint(item,left,bottom,w,h,angle,pitch,span,focus,mode='rest',phase=-1,offset=0) {
 const H=item.refH,d=H*span/2,y=H*focus
 const yaw=angle*deg,tilt=pitch*deg
 cam.top=d;cam.bottom=-d;cam.left=-d*w/h;cam.right=-cam.left;cam.updateProjectionMatrix()
 const dx=Math.cos(yaw)*offset*H,dz=-Math.sin(yaw)*offset*H
 cam.position.set(dx+4*Math.sin(yaw)*Math.cos(tilt),y+4*Math.sin(tilt),dz+4*Math.cos(yaw)*Math.cos(tilt))
 cam.lookAt(dx,y,dz)
 movePose(item,mode,phase)
 sc.add(item.m)
 rend.setViewport(left,bottom,w,h);rend.setScissor(left,bottom,w,h);rend.setScissorTest(true)
 rend.render(sc,cam)
 sc.remove(item.m)
 return rend.info.render
}

