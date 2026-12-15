let scene,camera,renderer,model,people,display,platform,floor,shadow0,footprints,displayStill
function world(){
 scene=new T.Scene()
 renderer=new T.WebGLRenderer({canvas:document.querySelector('#stage'),alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false)
 renderer.setClearColor(0xf6f3ed,0)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.outputEncoding=T.sRGBEncoding
 camera=new T.OrthographicCamera(-900,900,900,-900,10,18000)
 let hemi=new T.HemisphereLight(0xfff9f4,0xf9ecdf,.62);scene.add(hemi)
 let key=new T.DirectionalLight(0xfff9f1,.56);key.position.set(-2350,3840,2450);scene.add(key)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-1570,right:1570,top:1980,bottom:-1000,near:1500,far:7900})
 key.shadow.normalBias=2;key.shadow.bias=-.00008;key.shadow.radius=3
 let fill=new T.DirectionalLight(0xf4f4ff,.22);fill.position.set(2800,1845,2065);scene.add(fill)
 let rim=new T.DirectionalLight(0xffead7,.63);rim.position.set(1323,2560,-1920);scene.add(rim)
 people=[0,1,2].map(lod=>makePerson(lod))
 for(let p of people){scene.add(p);p.visible=false}
 makeStage()
}
function draw(view){
 let {mode='idle',time=0,lod=0,span=1775,yaw=0,pitch=.07,y=795,x=0,z=0}=view
 let canvas=renderer.domElement,aspect=canvas.width/canvas.height
 model=people[lod];for(let p of people)p.visible=p===model
 let data=model.userData.update(mode,time)
 if(view.portrait){
   model.updateMatrixWorld(true)
   const q=model.userData.upper.localToWorld(V(0,541,-8))
   x+=q.x;y+=q.y-1387;z+=q.z
 }
 if(display)display(mode,time,data,view)
 Object.assign(camera,{left:-span*aspect/2,right:span*aspect/2,top:span/2,bottom:-span/2})
 camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(6300).add(V(x,y,z))
 camera.lookAt(x,y,z);camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 return data
}
