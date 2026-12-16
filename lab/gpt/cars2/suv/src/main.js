const visitMode=true;
const T=THREE, scene=new T.Scene(),camera=new T.PerspectiveCamera(34,16/9,.045,74)
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const canvas=renderer.domElement;document.body.prepend(canvas)
const sat=x=>Math.min(1,Math.max(x,0)),ease=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t
const vec=(a)=>new T.Vector3(...a),lerp3=(a,b,t)=>a.map((s,i)=>mix(s,b[i],t)),pieces=['FL','FR','RL','RR']
const car=makeEV6(T,NEAR,FAR,FIT),garage=makeGarage(T),driver=makeRider(T,FIT)
scene.add(car.root,garage);car.root.add(driver.root)
driver.root.traverse(o=>{if(o.isSkinnedMesh){o.castShadow=true;o.frustumCulled=false}})
scene.background=new T.Color(0xd3dadd).convertSRGBToLinear()
const key=new T.DirectionalLight(0xfff6e9,.60),fill=new T.DirectionalLight(0xdceeff,.315)
const hemi=new T.HemisphereLight(0xf0f6ff,0x9fa6b1,.725)
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00027;key.shadow.normalBias=.015;Object.assign(key.shadow.camera,{left:-3.55,right:3.55,bottom:-3.55,top:3.55,near:1,far:17});key.shadow.camera.updateProjectionMatrix()
fill.position.set(-4,3,-2);scene.add(hemi,key,key.target,fill)
const durations={visit:21,entry:13,park:12,doors:10,spin:12}
let portrait=false,width=1280,height=720,orbit=0,tilt=0,zoom=1,forced=-1,manual=null,base='entry'
function size(w,h){width=w;height=h;portrait=w/h<1.1;camera.aspect=w/h;renderer.setSize(w,h,false)}
size(1280,720)
function shoot(from,at,fov){
 if(portrait&&driver.root.visible&&base==='entry')at=[at[0]*.51,at[1],at[2]-.055]
 const focus=vec(at),s=new T.Spherical().setFromVector3(vec(from).sub(focus))
 s.theta+=orbit;s.phi=Math.max(.09,Math.min(1.55,s.phi+tilt));s.radius*=zoom*(portrait&&base==='entry'?1.19:1)
 const span=Math.tan(fov*Math.PI/360)*Math.max(1,1.74/camera.aspect)
 camera.fov=Math.min(82,Math.atan(span)*360/Math.PI)
 camera.zoom=Math.min(1,Math.tan(41*Math.PI/180)/span)
 camera.position.setFromSpherical(s).add(focus);camera.lookAt(focus);camera.updateProjectionMatrix()
}
const wheels=[{FL:0,FR:0,RL:0,RR:0}]
for(let j=1;j<=1200;j++){
 const p=parkingPose((j-1)/100),q=parkingPose(j/100),diff=q.distance-p.distance,v={}
 for(let name of pieces){
  const d=diff-(q.yaw-p.yaw)*((name[1]==='L'?.5:-.5)*(name[0]==='F'?FIT.trackF:FIT.trackR))
  v[name]=wheels[j-1][name]+(name[0]==='F'?Math.sign(diff)*Math.hypot(d,(q.yaw-p.yaw)*FIT.wb):d)
 }wheels.push(v)
}
function frame(mode,t,special){
 const visitTime=t;base=mode;let path={x:0,z:0,yaw:0,distance:0,steer:0},phase=1,angles={FL:0,FR:0,RL:0,RR:0},roll=null
 scene.background.setRGB(...(mode==='spin'?[.915,.943,.952]:[.104,.127,.145]));garage.visible=true;studio.visible=mode==='spin';driver.root.visible=mode==='park'||mode==='entry'
 if(mode==='visit'){
    driver.root.visible=true
    const tDrive=t-2.4,tPark=Math.min(12,tDrive),exitElapsed=Math.max(0,t-14.4)
    path=parkingPose(tPark)
    if(tPark<0)roll={FL:path.distance,FR:path.distance,RL:path.distance,RR:path.distance}
    else{
     const u=tPark*100,i=Math.min(1199,Math.floor(u));roll={}
     for(const n of pieces)roll[n]=mix(wheels[i][n],wheels[i+1][n],u-i)
    }
    const follow=ease(t/3.18),high=ease((tDrive-1.28)/2.78),k=ease((tDrive-5.35)/5.9)
    let from=lerp3([-2.87,3.02,13.62],lerp3([path.x+3.75,2.29,11.66],lerp3([7.34,7.87,15.07],[5.4,3.3,7.9],k),high),follow)
    let target=lerp3([-3.4,.78,6.3],lerp3([path.x,.82,path.z],lerp3([2.82,.44,5.77],[0,.8,.1],k),high),follow)
    let fov=mix(34,mix(33.5,40,high),follow)
    const closer=ease((t-12.8)/3.55),tail=ease((t-18.05)/2.72),xh=FIT.height-1.55
    from=lerp3(from,lerp3([4.00,1.93+xh*.52,-1.37],[5.46,2.01+xh*.41,4.04],tail),closer)
    target=lerp3(target,lerp3([portrait?.48:.88,.88+xh*.35,FIT.seat[2]],[.52,.86,-.16],tail),closer)
    if(portrait) from=lerp3(target,from,1.0+.28*closer)
    shoot(from,target,mix(fov,39+tail*1.6,closer))
    phase=sat(1-exitElapsed/5.95)
    angles.FL=driver.door(phase)
 }else if(mode==='park'){

  path=parkingPose(t);const k=ease((t-5.35)/5.9)
  const high=ease((t-1.28)/2.78)
  shoot(lerp3([path.x+3.75,2.04,11.41],lerp3([7.34,7.87,15.07],[5.4,3.3,7.9],k),high),lerp3([path.x,.75,path.z],lerp3([2.82,.38,5.77],[0,.74,.1],k),high),mix(32,40,high))
  const u=Math.min(t*100,1200),i=Math.min(1199,Math.floor(u));roll={}
  for(let n of pieces)roll[n]=mix(wheels[i][n],wheels[i+1][n],u-i)
 }else if(mode==='entry'){
  phase=sat(Math.min(t,13-t)/5.95)
  angles.FL=driver.door(phase)
  const k=ease(t/3.65),exit=ease((t-6.1)/3.5),tail=ease((t-10.5)/2.5)
  const from=lerp3(lerp3(lerp3([5.45,2.02,4.55],[4.13,1.82,-1.89],k),[3.76,1.76,-1.32],exit),[5.61,1.95,3.81],tail)
  shoot(from,lerp3([.6,.84,-.08],[.89,.835,.075],k),mix(32,37.9,k)+2*tail+2.2*ease(t/1.9)*(1-ease((t-2.45)/.8)))
 }else if(mode==='doors'){
  const k=ease((t-.55)/1.55)*(1-ease((t-7.85)/1.55))
  for(const q of pieces)angles[q]=k*(q[0]==='F'?FIT.frontDoor:FIT.rearDoor)*Math.PI/180
  const a=1.32*Math.cos(t*Math.PI/10)
  shoot([6.5*Math.sin(a),2.55+1.95*Math.sin(t*Math.PI/10),6.5*Math.cos(a)],[0,.82,0],35)
 }else{
  const a=.69+t*Math.PI/6
  garage.visible=false;shoot([6.17*Math.sin(a),2.16,6.17*Math.cos(a)],[0,FIT.height*.49,0],32)
 }
 if(special)shoot(...special)
 if((tilt||orbit||zoom!==1)&&mode!=='spin'&&(camera.position.z< -2.53||camera.position.z>15.0||Math.abs(camera.position.x)>15.6)){garage.visible=false;studio.visible=true;scene.background.setRGB(.915,.943,.952)}
 if(manual)angles=manual
 car.root.position.set(path.x,0,path.z);car.root.rotation.y=path.yaw
 driver.pose(phase,path.steer*12.6,angles.FL,(mode==='entry'&&t>6.5)||(mode==='visit'&&t>=14.4))
 const dist=camera.position.distanceTo(car.root.position)
 const hi=forced<0?(mode==='entry'||mode==='doors'||(mode==='visit'&&t>13)||dist<(car.state.lod===0?18:16.75)):forced===0
 Object.assign(car.state,{lod:hi?0:1,angle:angles,steer:path.steer,distance:path.distance,roll});car.draw()
 garage.userData.parked(base==='visit'?visitTime>=13.65:mode!=='park'||t>=11.25)
 key.position.set(path.x+2.65,8,path.z+2.9);key.target.position.set(path.x,0,path.z)
 renderer.render(scene,camera)
}
const studio=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({color:new T.Color(0xc5c7c8).convertSRGBToLinear(),roughness:.95}));studio.rotation.x=-Math.PI/2;studio.position.y=-.006;studio.receiveShadow=true;scene.add(studio)

