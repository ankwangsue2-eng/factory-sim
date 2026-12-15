const portraits=generatePeople(), portraitCanvas=document.getElementById('portrait')
function disposeBust(obj){
 if(!obj)return
 obj.removeFromParent()
 obj.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}if(o.geometry)o.geometry.dispose()})
}
function makeViewer(){
 const renderer=new T.WebGLRenderer({canvas:portraitCanvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.outputEncoding=T.sRGBEncoding;renderer.setClearColor(0xf4efe9,0)
 const scene=new T.Scene,cam=new T.OrthographicCamera(-240,240,240,-240,10,6000)
 scene.add(new T.HemisphereLight(0xfff9f4,0xf9ecdf,.62))
 for(const [c,k,x,y,z] of [[0xfff9f1,.56,-2350,3840,2450],[0xf4f4ff,.22,2800,1845,2065],[0xffead7,.63,1323,2560,-1920]]){
  let light=new T.DirectionalLight(c,k);light.position.set(x,y,z);scene.add(light)
 }
 let model,key
 function paint(s,w=500,h=600,lod=0,yaw=0,pitch=0,bare=false,full=false){
  let uniform=s.group==='uniform', stamp=[s.seed,s.index,lod,bare].join(':')
  if(!model||stamp!==key){
   disposeBust(model);key=stamp;model=group(scene,'portrait')
   if(!bare)model.add(faceBust(s,uniform))
   model.add(portraitHead(s,lod))
  }
  const span=(bare?315:uniform||full?498:351),y=bare?64:uniform||full?-21:52
  Object.assign(cam,{left:-span*w/h/2,right:span*w/h/2,top:span/2,bottom:-span/2})
  cam.position.set(1600*Math.sin(yaw)*Math.cos(pitch),y+1600*Math.sin(pitch),1600*Math.cos(yaw)*Math.cos(pitch))
  cam.lookAt(0,y,0);cam.updateProjectionMatrix()
  if(portraitCanvas.width!==w||portraitCanvas.height!==h)renderer.setSize(w,h,false)
  renderer.render(scene,cam)
  const {triangles,calls}=renderer.info.render
  return {triangles,calls}
 }
 return {paint,renderer,scene,cam,clear(){disposeBust(model);model=null}}
}
let portraitStudio
function renderPortrait(...args){return(portraitStudio||(portraitStudio=makeViewer())).paint(...args)}
function shot(i,w,h,lod=0,yaw=0,bare=false,full=false){
 const stat=renderPortrait(portraits[i],w,h,lod,yaw,0,bare,full)
 if(portraitStudio.renderer.getContext().isContextLost()||portraitStudio.renderer.getContext().getError())throw Error('WebGL')
 return {...stat,img:portraitCanvas.toDataURL('image/png')}
}
window.ANSFaces={generate:generatePeople,describe:describeFace,head:portraitHead,identity:faceKey,render:renderPortrait}
