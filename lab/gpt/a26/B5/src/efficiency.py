"""Independent winding test for the parking viewer. Python 3 + Node.js."""
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parent
script = r"""
const fs=require('fs'),T=require('./three.js'),V=T.Vector3
const engine=fs.readFileSync('engine.js','utf8')
const viewer=fs.readFileSync('viewer.js','utf8')
const pi=Math.PI,H=pi/2,{sin,cos}=Math
const carFinish=new T.ShaderMaterial(),wheelFinish=new T.ShaderMaterial()
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,640)
const stalls=JSON.parse(fs.readFileSync('../../levels/B3_floor_marks.json','utf8')).stalls
const batches=new Map()
function add(g,m,o){
 let q=batches.get(g.uuid)
 if(!q)batches.set(g.uuid,q={m,g,n:0,ms:[],cs:[]})
 q.ms.push(o);q.cs.push(0);q.n++
}
eval(engine.slice(engine.indexOf('function carShell('),engine.indexOf('// View-dependent'))+'\n'+
     engine.slice(engine.indexOf('const rubberProfile='),engine.indexOf('const wheelFinish='))+'\n'+
     viewer.slice(viewer.indexOf('let fleetStats'),viewer.indexOf('function submit'))+'\n'+`
for(let [i,s] of stalls.entries()){
 const r=Math.atan2(...s.face),h=i%3===0?1.145:i%3===1?.927:1
 const root=new T.Matrix4().makeRotationY(r)
 add(carShells[i%3],carFinish,root.clone().scale(new V(1,h,1)))
 for(const side of [-1,1])add(tireMesh,wheelFinish,root.clone().multiply(new T.Matrix4().makeRotationZ(-side*H)))
}
splitParkedFleet()
if(batches.size!==20)throw Error('expected 12 body and eight wheel orientations')
const p1=new V,p2=new V,p3=new V,dir=new V()
let lostFront=0,kept=0,omitted=0,total=0,angles=0
const poses=[[.18,1.05],...[0,.045,.2,.45,1,1.45,1.57].flatMap(t=>Array.from({length:24},(_,i)=>[i*pi/12,t]))]
for(const [a,e] of poses){
 cam.position.set(sin(a)*cos(e),sin(e),cos(a)*cos(e)).multiplyScalar(250)
 cam.lookAt(0,0,0);cam.updateMatrixWorld()
 fleetStats={source:0,submitted:0,saved:0,groups:0}
 for(const low of [false,true])for(const q of batches.values()){
  const g=!low?q.g:q.g===tireMesh?tireSmall:carSmalls[carShells.indexOf(q.g)]
  q.o={geometry:g,material:q.m,count:q.n}
  trimParkedFleet(q)
  const v=q.o.geometry
  const id=g.index.array,out=v.index.array,p=g.attributes.position
  const mat=q.ms[0]
  dir.copy(cam.position).normalize()
  let n=0
  for(let i=0;i<id.length;i+=3){
   total++
   if(n<v.drawRange.count&&out[n]===id[i]&&out[n+1]===id[i+1]&&out[n+2]===id[i+2]){n+=3;kept++;continue}
   omitted++
   // Validate the world-space winding on the original vertices. This test
   // does not use the viewer's camera-in-local-space visibility criterion.
   p1.fromBufferAttribute(p,id[i]).applyMatrix4(mat)
   p2.fromBufferAttribute(p,id[i+1]).applyMatrix4(mat).sub(p1)
   p3.fromBufferAttribute(p,id[i+2]).applyMatrix4(mat).sub(p1)
   if(p2.cross(p3).dot(dir)>1e-12)lostFront++
  }
  if(n!==v.drawRange.count)throw Error('invalid triangle indices')
 }
 angles++
}
if(lostFront||omitted===0||kept===0||kept+omitted!==total)throw Error('winding')
console.log(JSON.stringify({passed:true,angles,detailLevels:2,orientations:batches.size,total,omitted,kept,lostFront},null,2))
`)
"""
if __name__ == '__main__':
    subprocess.run(['node', '-'], input=script, encoding='utf8', cwd=root, check=True)
