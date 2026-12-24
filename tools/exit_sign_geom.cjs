// 유도등 모형(packs/sign26.js)이 정말 표의 자리에 그려지는지: node tools/exit_sign_geom.cjs
// 층 묶음(260,0,18)에 넣고 세계 좌표로 재어, 판마다 게임 X=260+x·Z=18-y 에서 0.6 m 안인지, 앞면이 표의 각을 보는지 셈 (12/25 좌표를 두 번 더해 건물 밖에 그려진 일)
const path=require('path'),fs=require('fs'),A=path.join(__dirname,'../lab/gpt/a26'),T=require(path.join(A,'B5/src/three.js'))
const pen=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{},set:()=>true})
global.document={createElement:()=>({getContext:()=>pen})}
Function('window',fs.readFileSync(path.join(A,'packs/sign26.js'),'utf8'))(global)
const S=global.Sign26,H=[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5];let bad=0
for(const key of Object.keys(S.SIGNS)){
 const park=/^B[2-5]$/.test(key),scene=new T.Group();if(!park)scene.position.set(260,0,18)
 let y0=0;S.fire(key,40,60,0,'ext',.4,0)
 if(park)S.mount(T,key,scene);else{const C={scene,groups:{slice:scene}};global.Unit21={scene};S.install({C,dispose(){}},key,T);y0=key==='B1'?.022:H[parseInt(key)-1]}
 scene.updateMatrixWorld(true);const m=scene.children[0],p=m.geometry.attributes.position,ix=m.geometry.index.array,v=new T.Vector3(),P=[]
 for(let i=0;i<p.count;i++)P.push(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray())
 const L=[...S.SIGNS[key].map(q=>[q[1],q[2],q[3],q[4],q[0],q[7]]),[40,60,.3,0,'소화기',.1]];let off=0
 for(const [x,y,z,n,k,o]of L){
  const near=P.some(w=>Math.hypot(w[0]-260-x,w[2]-18+y)<.6&&Math.abs(w[1]-y0-z)<.3)
  let face=k==='F'||k==='소화기'
  if(!face)for(let i=0;i<ix.length&&!face;i+=3){const [a,b,c]=[P[ix[i]],P[ix[i+1]],P[ix[i+2]]],cx=(a[0]+b[0]+c[0])/3-260-x,cy=18-(a[2]+b[2]+c[2])/3-y
   if(Math.hypot(cx-Math.cos(n)*o,cy-Math.sin(n)*o)>.12||Math.abs((a[1]+b[1]+c[1])/3-y0-z)>.1)continue
   const N=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3(...c).sub(new T.Vector3(...a))).normalize();face=N.x*Math.cos(n)-N.z*Math.sin(n)>.99}
  if(!near||!face)off++
 }
 bad+=off;console.log(key,'판',L.length-1,'제자리 아님',off,'삼각형',ix.length/3)
}
console.log(bad?'어긋남 '+bad:'합격');process.exit(bad?1:0)
