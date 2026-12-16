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
function portraitSurface(map,isNew){
 const mat=new T.MeshStandardMaterial({map,roughness:.76,metalness:0,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>isNew?'relief4':'mh3'
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec2 at=vUv*2048.;
    bool iris=${isNew?'true':'false'} && at.x>1807. && ((at.y>100.&&at.y<200.)||(at.y>412.&&at.y<510.));
    bool lip=${isNew?'true':'false'} && at.x>1807. && at.y>723. && at.y<994.;
    bool face=at.x<630. && at.y<1000.;
    bool hair=at.x>646.&&at.x<1778.&&at.y<1000.;
    roughnessFactor=iris?.29:(lip?.62:(face?.79:(hair?.68:.84))); 
   `).replace('#include <opaque_fragment>',`
    #include <opaque_fragment>
   `).replace('#include <output_fragment>',`
    vec3 eyeV=normalize(vec3(-.22,.27,.95));
    vec3 eyeH=normalize(vec3(.27,.18,.95));
    float fresh=pow(max(0.,dot(normal,eyeV)),490.)*.82+pow(max(0.,dot(normal,eyeH)),730.)*.30;
    if(iris) outgoingLight+=vec3(1.,.952,.88)*fresh;
    #include <output_fragment>
   `)
 }
 return mat
}
const keyLight=new T.DirectionalLight(0xfff5ed,.69)
keyLight.position.set(-3.15,4.4,4.3)
const edgeLight=new T.DirectionalLight(0xfff8f4,.46)
edgeLight.position.set(3.1,3,-3.0)
const fillLight=new T.DirectionalLight(0xf2f6ff,.159)
fillLight.position.set(2.5,.2,2.65)
sc.add(new T.HemisphereLight(0xfffdfa,0xead6d2,.496),keyLight,edgeLight,fillLight)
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

