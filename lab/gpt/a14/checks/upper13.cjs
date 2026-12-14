// node checks/upper13.cjs. CPU + Three.js scene checks only. No web requests.
// Perspective metrics and plan arrays [draw calls, triangles] exclude the
// lower building. Timings are Node construction times, not actual phone FPS.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..')+'/'
global.window=global;global.T=require(root+'B5/src/three.js');global.V=T.Vector3
const read=p=>fs.readFileSync(root+p,'utf8')
require(root+'src/source/jyp_data.js')
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
global.innerWidth=1680;global.innerHeight=960
const parts=['plan','kit','finish12','batch','section12','wc13','decor13'].map(k=>read('cinema/'+k+'.js'))
const [create,section,pack,floors,photo]=new Function(parts.join('\n')+'\nreturn [kit11,section12,pack11,sectionFloors12,photoCamera12]')()
const result=[]
// R13 instructions and 13–17F §3, world X,-Z. Duplicate office pairs are one
// physical door. Deleted D6,D15 stay out of the landing schedule.
function schedule(f){
 let doors=[]
 const add=(x,z,k='open',w=1.8)=>doors.push([x,-z,k,w])
 if(f===11){
  for(let x of [264.95,268.35,334.35+.7,331.65])add(x,16,'wc',1.4)
  return doors
 }
 if(f>=13){
  let k=f===14||f===15?'card':'open'
  for(let p of [[300,47.6],[292,49.57],[308,[13,17].includes(f)?49.57:49.58]])add(...p,k)
  for(let p of ({
   13:[[274.5,43.55],[270.25,44.6],[273.34,41.6],[274.5,33.74],[271.24,39],[274.5,26.02],[325.5,26.02],[325.5,33.5],[328.74,39],[329.75,44.6],[326.61,41.6]],
   14:[[275.6,42.5],[267.86,42.5],[270.25,44.6],[274.41,41.6],[276.6,34.28],[272.32,39],[323.4,34.49],[331.98,42.52],[327.47,39],[324.39,42.5],[329.75,44.6],[325.52,41.6]],
   15:[[276.24,42.5],[267.86,42.5],[270.25,44.6],[273.64,41.6],[276.6,36.98],[272.42,39],[323.39,37.56],[331.98,42.52],[327.58,39],[323.75,42.5],[329.75,44.6],[326.3,41.6]],
   16:[[276.26,42.5],[270.25,44.6],[329.57,41.94],[323.75,42.5],[329.75,44.6]],
   17:[[274.5,46.45],[333.2,46.1]]
  })[f])add(...p,k)
  if(f===17)add(332.1,47.6,'slide',1.2)
  if(f<=15)for(let x of [268,332])add(x,40.3,'ev')
  if(f===13){add(264,40.3,'ev');add(335.992,40.3,'ev');add(274.7,40.3,'auto');add(325.31,40.3,'auto')}
  if(f===14){add(276.86,40.33,'auto');add(323.17,40.34,'auto')}
  if(f===15){add(264.05,40.3,'ev');add(335.994,40.3,'ev')}
 }
 for(let side of [0,1]){
  const X=x=>side?600-x:x
  if(f!==12&&(f!==17||side)){
   add(X(273.5),47,'wc',1.4);add(X(270.4),47.6,'wc',1.4)
   if(f>=13)add(X(274.5),45.8)
  }
  if(f>=13){
   add(X(279.2),49.6,'fire');add(X(277.2),47.6,'fire')
   add(X(277.2),51.6,'ev');add(X(287.6),47.6,'auto',3)
   for(let z of [53.325,56.875]){
    if(f===13)add(X(286.29),z,'ev',1.1)
    if(f===13||f>=16)add(X(288.91),z,'ev',1.1)
   }
  }
 }
 return doors
}
function metrics(C,camera,span){
 camera.updateMatrixWorld(true)
 C.refresh(camera,span)
 let calls=0,tris=0
 C.scene.traverseVisible(mesh=>{if(!mesh.geometry)return;calls++;let g=mesh.geometry; tris+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)*(mesh.isInstancedMesh?mesh.count:1)/3})
 return [calls,tris]
}
async function check(f){
 const level=f+'F',start=performance.now(),C=create(level),S=section(C,level)
 const d=floors[f-1],get=k=>typeof d[k]==='number'?floors[d[k]][k]:d[k],doors=get('doors')
 const checks=[],issues=[],ray=new T.Raycaster()
 const expected=schedule(f),seen=f<13?doors.filter(q=>q[4]==='wc'):doors
 if(seen.length!==expected.length)issues.push(['door count',seen.length,expected.length])
 for(let [x,z,k,w]of expected)if(!seen.some(([X,Z,a,W,K])=>Math.hypot(x-X,z-Z)<.00011&&Math.abs(w-W)<.00011&&K===k&&Number.isFinite(a)))issues.push(['missing',x,z,k,w])
 if(f>12){
  for(let [key,values]of Object.entries({height:[55.7,59.9,64.1,68.3,72.5],extinguishers:[12,10,9,9,7],emergencyLights:[26,22,20,24,18],cars:[12,4,4,6,6]}))if(S[key]!==values[f-13])issues.push([key,S[key]])
  if(S.hydrants!==2||S.sprinklers<1||S.detectors<1||S.escalators!==0)issues.push(['building services'])
  const keys=d.labels.filter(([s])=>s.startsWith('@')&&s!=='@run')
  if(keys.length)issues.push(['unknown label key',keys])
 }
 C.scene.updateMatrixWorld(true)
 const all=C.groups.slice.children,wall=all.filter(o=>o.userData?.divider13)
 C.scene.traverse(o=>{if(o.geometry&&!o.matrixWorld.elements.every(Number.isFinite))issues.push(['matrix',o.name])})
 function horizontal(X,Z,a,w,k,expect,objects){
  let blocked=[],samples=k==='wc'||objects===wall?[0,-.36,.36]:[0]
  for(let j of samples){
   let u=Math.cos(a)*w*j,v=-Math.sin(a)*w*j,dx=Math.sin(a),dz=Math.cos(a)
   ray.set(new V(X+u-dx*.27,d.h+1.21,Z+v-dz*.27),new V(dx,0,dz));ray.far=.54
   const hits=ray.intersectObjects(objects,false)
   if(hits.length)blocked.push([j,hits[0].object.position.toArray(),hits[0].object.scale.toArray()])
  }
  if(blocked.length!==expect)issues.push([k,X,Z,blocked])
  checks.push([k,X,Z])
 }
 for(let [X,Z,a,w,k]of doors){
  if(k==='wc'||k==='open'&&f>12)horizontal(X,Z,a,w,k,0,all)
  else if(f>12)horizontal(X,Z,a,w,k,0,wall)
 }
 if(f===11){
  for(let X of [270.5,329.5])horizontal(X,-14.5,Math.PI/2,1,'closed',1,all)
  for(let X of [267.27,332.73])horizontal(X,-16,0,1,'closed',1,all)
 }
 if(f===14||f===15)for(let X of [269,331])horizontal(X,-51.1,Math.PI/2,1,'closed',1,all)
 if(f===14)for(let X of [264.05,335.95])horizontal(X,-40.3,Math.PI/2,1,'closed',1,all)
 const createTime=performance.now()-start
 await pack(C,['slice','sliceLid'])
 const packTime=performance.now()-start-createTime
 const camera=new T.OrthographicCamera(-45,45,26,-26,.06,680);camera.up.set(0,0,-1);camera.position.set(300,d.h+81,-42);camera.lookAt(300,d.h,-42)
 C.groups.sliceLid.visible=false
 const plan=metrics(C,camera,52)
 const close=[]
 if(f>12){
  C.groups.sliceLid.visible=true
  for(let k of ['a','b','c'])close.push(metrics(C,photo(f+k),10))
 }
 console.log(level,checks.length,issues.length,JSON.stringify(issues.slice(0,8)),plan,close)
 if(f>12&&[plan,...close].some(([calls,tris])=>calls>20||tris>120000))issues.push(['triangle/draw budget'])
 result.push({level,doorsChecked:expected.length,checks:checks.length,issues,section:S,plan,close,createTime,packTime})
 C.free()
}
;(async()=>{
 for(let n=1;n<=17;n++)await check(n)
 fs.writeFileSync(path.join(__dirname,'upper13.json'),JSON.stringify(result,null,2))
 if(result.some(r=>r.issues.length))process.exitCode=1
})()
