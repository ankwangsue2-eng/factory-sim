const staticBatches=baked,frustum=new T.Frustum,projection=new T.Matrix4,sphere=new T.Sphere
const reductions=new Map([[box,new T.BoxGeometry()],[orb,new T.SphereGeometry(.5,6,4)],[cyl,new T.CylinderGeometry(.5,.5,1,7)]])
const micro=new T.SphereGeometry(.5,5,3),medium=new T.SphereGeometry(.5,8,5),smallTube=new T.CylinderGeometry(.5,.5,1,6)
const coarseLeg=loft([[-.5,.75,.78],[0,1,1],[.5,.72,.77]],5)
const coarseCoat=loft([[0,.17,.12],[.35,.18,.124],[.46,.09,.08]],6)
function submit(q,total){
 let o=q.o
 if((q.layer==='services'&&!ceiling)||(q.layer==='fine'&&size>65)||(q.layer==='tiny'&&size>32)||(q.layer==='carFine'&&size>52)){o.visible=false;return}
 o.geometry=size>17?(reductions.get(q.g)||q.g):q.g
 if(size>42){
  if(q.g===orb)o.geometry=micro
  if(q.g===cyl)o.geometry=smallTube
  if(q.g===limb)o.geometry=coarseLeg
  if(q.g===coat)o.geometry=coarseCoat
 }else if(size>7&&size<=17&&q.g===orb)o.geometry=medium
 if(!q.g.boundingSphere)q.g.computeBoundingSphere()
 let n=0
 for(let i=0;i<total;i++){
 if(size>42&&q.ms[i].getMaxScaleOnAxis()*innerHeight/size<.89&&q.layer!=='walls')continue
 sphere.copy(q.g.boundingSphere).applyMatrix4(q.ms[i])
 if(!frustum.intersectsSphere(sphere))continue
 if(ceiling&&q.layer==='walls'&&q.ms[i].elements[5]===1.2){
 const m=q.ms[i].clone();m.elements[5]=4.5;m.elements[13]=2.25;o.setMatrixAt(n,m)
 }else o.setMatrixAt(n,q.ms[i]);o.setColorAt(n++,tint.set(q.cs[i]))
 }
 o.count=n;o.visible=n>0
 o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
}
const views=[[284,-31,22,.74,.81,1],[273,-37,14,.55,.93,1],[272,-37,8.6,.84,.62,1],[272.5,-20.5,13,-1.06,.86,2],[271.81,-36.93,4.9,.56,.44,.93],[283.2,-50.4,18,.49,.86,1],[308.65,-10.45,169,.18,.98,1]]
let target=new V,angle,pitch,size,dirty=true,view=0,rt,base={},paused=false,clock=0,last=0,fps=0,n=0,prev=0
const bg=new T.Scene,copy=new T.ShaderMaterial({uniforms:{col:{value:null},dep:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D col,dep;void main(){gl_FragColor=linearToOutputTexel(texture2D(col,v));gl_FragDepth=texture2D(dep,v).x;}'})
bg.add(new T.Mesh(new T.PlaneGeometry(2,2),copy));const screen=new T.Camera
function resize(){
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,1700/w)
 R.setPixelRatio(d);R.setSize(w,h);let a=R.domElement.width,b=R.domElement.height
 rt?.dispose();rt=new T.WebGLRenderTarget(a,b,{depthTexture:new T.DepthTexture(a,b),samples:2});rt.texture.encoding=T.sRGBEncoding
 copy.uniforms.col.value=rt.texture;copy.uniforms.dep.value=rt.depthTexture;dirty=true
}
function select(i){
 view=i;let [x,z,s,a,p,y]=views[i];target.set(x,y,z);angle=a;pitch=p;size=s*Math.max(1,1.45*innerHeight/innerWidth);dirty=true
 Array.from(nav.children).forEach((b,j)=>b.classList.toggle('on',i===j))
}
function draw(t){
 let I=R.info
 if(dirty){
 let w=size*innerWidth/innerHeight
 Object.assign(cam,{left:-w/2,right:w/2,top:size/2,bottom:-size/2});cam.updateProjectionMatrix()
 cam.position.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(250).add(target);cam.lookAt(target)
 cam.updateMatrixWorld();frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(let q of staticBatches.values())submit(q,q.total);I.reset();R.setRenderTarget(rt);R.clear();R.render(S,cam);base={...I.render};R.setRenderTarget(null);dirty=false
 }
 animate(t);I.reset();R.clear();R.render(bg,screen);R.render(D,cam)
 meter.textContent=(fps||'—')+' FPS   '+(base.triangles+I.render.triangles)+' △   '+(base.calls+I.render.calls)+' calls'
}
function tick(now){
 let delta=(now-last)/1000
 if(!paused){if(last)clock+=Math.min(.5,(now-last)/1000);n++}last=now
 if(!paused&&now-prev>=1000){fps=Math.round(1000*n/(now-prev));prev=now;n=0}
 doorStep=Math.min(.16,delta)*1.8
 if(!paused||dirty||doors.some(o=>abs((testDoors||o.manual?1:0)-o.progress)>.0001))draw(clock);requestAnimationFrame(tick)
}
'주차장 서 로비근접 에스컬레이터 인물 코어 전체 Ⅱ 천장 문검사'.split(' ').forEach((s,i)=>{let b=document.createElement('button');b.textContent=i===1?'서 로비':s;b.onclick=()=>{if(i<7)select(i);else if(i===8){ceiling=!ceiling;dirty=true;b.classList.toggle('on',ceiling)}else if(i===9){testDoors=!testDoors;b.classList.toggle('on',testDoors);dirty=true}else{paused=!paused;b.textContent=paused?'▶':'Ⅱ'}};nav.append(b)})
let el=R.domElement,dist=0
el.addEventListener('dblclick',e=>{
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam)
 let spot=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V)
 if(spot){target.copy(spot);target.y=.8;size=Math.max(4,Math.min(24,size*.48));dirty=true}
})

el.addEventListener('touchmove',e=>{
 if(e.touches.length===2){let [a,b]=e.touches,l=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 if(dist){size=Math.min(360,Math.max(3,size*dist/l));dirty=true}dist=l}
},{passive:true})
el.ontouchend=()=>dist=0
el.onpointerdown=e=>el.setPointerCapture(e.pointerId);el.oncontextmenu=e=>e.preventDefault()
el.onpointermove=e=>{if(dist||!el.hasPointerCapture(e.pointerId))return
if(e.buttons===2||e.shiftKey){let dx=e.movementX*size/innerHeight,dz=e.movementY*size/innerHeight/sin(pitch);target.x-=dx*cos(angle)+dz*sin(angle);target.z+=dx*sin(angle)-dz*cos(angle)}
else{angle-=e.movementX*.008;pitch=Math.min(1.54,Math.max(.2,pitch+e.movementY*.007))}dirty=true}
el.onwheel=e=>{size=Math.max(3,Math.min(360,size*Math.exp(e.deltaY*.001)));dirty=true}
let startPointer
el.addEventListener('pointerdown',e=>startPointer=[e.clientX,e.clientY])
el.addEventListener('pointerup',e=>{
 if(!startPointer||Math.hypot(e.clientX-startPointer[0],e.clientY-startPointer[1])>5)return
 let best=.72,hit
 for(let d of doors){
 let p=new V(d.x,1.2,d.z).project(cam),dx=(p.x+1)*innerWidth/2-e.clientX,dy=(1-p.y)*innerHeight/2-e.clientY
 let distance=Math.hypot(dx,dy)*size/innerHeight
 if(d.k!=='open'&&distance<best){best=distance;hit=d}
 }
 if(hit){hit.manual=!hit.manual;dirty=true}
})
onresize=resize;resize();select(6);requestAnimationFrame(tick)
