const figures=new Map,images={},canvas=document.getElementById('stage'),scene=new T.Scene(),cam=new T.OrthographicCamera(-600,600,900,-900,10,18000)
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:location.search.includes('studio'),powerPreference:'high-performance'})
renderer.outputEncoding=T.sRGBEncoding
renderer.setClearColor(0xf4efe9,0)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
let key=new T.DirectionalLight(0xfff9f1,.56);key.position.set(-2350,3840,2450);scene.add(key)
key.castShadow=true;key.shadow.mapSize.set(1536,1536)
Object.assign(key.shadow.camera,{left:-1570,right:1570,top:2000,bottom:-1000,near:1500,far:7900})
key.shadow.normalBias=2;key.shadow.bias=-.00008;key.shadow.radius=3
scene.add(new T.HemisphereLight(0xfff9f4,0xf9ecdf,.62))
for(const [color,intensity,x,y,z] of [[0xf4f4ff,.22,2800,1845,2065],[0xffead7,.63,1323,2560,-1920]]){
 let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
}
const base=group(scene,'base'),slab=cylinder(base,mat(0xe7d8c1),0,-20,100,585,581,35,100)
cylinder(base,mat(0xf5efe4),0,-6,100,579,586,12,100)
cylinder(base,mat(0xbd9860,.4,.25),0,-26,100,583,583,4,100)
const aoMap=texture(96,96,(c,w,h)=>{const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(63,37,23,.54)');g.addColorStop(.5,'rgba(75,48,29,.19)');g.addColorStop(1,'rgba(94,64,35,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})
const shadows=[-1,1].map(s=>{let p=plane(base,unlit(0xffffff,{map:aoMap,transparent:true,depthWrite:false}),0,1,40,211,368);p.rotation.x=-PI/2;p.castShadow=false;return p})
function show(id,quality){
 const name=id+quality
 if(!figures.has(name)){
   const m=makeStaff(id,quality,images[id]);figures.set(name,m);scene.add(m)
 }
 for(let [k,g] of figures)g.visible=k===name
 return figures.get(name)
}
function draw({id='brand',time=0,active=false,lod=0,span=1930,yaw=.21,pitch=.07,y=818,x=0,z=0,bare=false}={}){
 const mod=show(id,lod),res=mod.userData.update(active,time)
 const ratio=canvas.width/canvas.height
 base.visible=!bare
 base.scale.x=base.scale.z=id==='cleaner'&&active?1.65:1
 for(let i=0;i<2;i++){
   const q=mod.userData.legs[i].shoe
   shadows[i].position.set(q.position.x*mod.scale.x/base.scale.x,1,((q.position.z+40)*mod.scale.z)/base.scale.z)
   shadows[i].material.opacity=sat(1-(q.position.y-95)/75)
 }
 Object.assign(cam,{left:-span*ratio/2,right:span*ratio/2,top:span/2,bottom:-span/2})
 cam.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(6000).add(V(x,y,z))
 cam.lookAt(x,y,z);cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 return {tri:renderer.info.render.triangles,calls:renderer.info.render.calls,...res}
}
async function imageFor(id){
 if(images[id])return images[id]
 const img=new Image;img.src=DATA[id];await img.decode()
 images[id]=img;return img
}
function dropStaff(keep){
 for(const [key,mod] of figures)if(key!==keep){
   scene.remove(mod);figures.delete(key)
   const done=new Set
   mod.traverse(m=>{if(m.geometry&&!done.has(m.geometry)){done.add(m.geometry);m.geometry.dispose()}
     if(m.material&&!done.has(m.material)){done.add(m.material);if(m.material.map)m.material.map.dispose();m.material.dispose()}
   })
 }
}
if(location.search.includes("studio"))window.go=true

