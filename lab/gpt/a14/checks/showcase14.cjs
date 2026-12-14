// Save measurements, not just a status flag. Node, no DOM or graphics driver.
// Project the unbatched storey parts into the facade's arclength coordinates.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const ref=process.argv.includes('--reference'),version=ref?'a13':'a14'
const root=path.resolve(__dirname,ref?'../../a13':'..')+'/',read=n=>fs.readFileSync(root+n,'utf8')
global.window=global;global.T=require(root+'B5/src/three.js');global.V=T.Vector3
require(root+'src/source/jyp_data.js')
global.FACADE_JSON=JSON.parse(read('src/source/외부_facade.json'))
const fake=new Proxy({measureText:x=>({width:x.length*36}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
global.document={createElement:()=>({getContext:()=>fake})}
global.innerWidth=1680;global.innerHeight=960
const parts=['plan','kit','finish12','batch','section12','wc13','decor13'].map(k=>read('cinema/'+k+'.js'))
const [create,section]=new Function(parts.join('\n')+'\nreturn [kit11,section12]')()
const {winS,doorS,ringS,ringAt}=new Function('const OX=260,OZ=18,D=window.JYP_DATA;\n'+read('src/source/jyp.js').split('\n').slice(345,362).join('\n')+';return {winS,doorS,ringS,ringAt}')()
if(!ref)require(root+'src/facade_fit.js')
const windows=global.ANS_BAYS14||winS().map(([s0,s1],i)=>({id:i+1,s0,s1,w:s1-s0,depth:1.2}))
const C=create('1F'),obs=[],fn=C.box
C.box=function(x,y,z,w,d,h,c,a=0){
 if(z<5.2&&z+h>.50&&w<40&&d<40)obs.push({x,y,z,w,d,h,a,c:typeof c==='string'?c:c?.color?.getHexString()})
 return fn.apply(C,arguments)
}
section(C,'1F')
const rows=[],errors=[]
function verify(ok,n){if(!ok)errors.push(n)}
const {abs,sin,cos,min,max,hypot}=Math
// Narrow-phase SAT against every segment of the curved recess. The two
// ends of a long oblique glass wall can project into different sectors.
function overlap(A,B){
 let intrusion=Infinity
 for(const poly of [A,B])for(let i=0;i<poly.length;i++){
  let [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],a=y-v,d=u-x,r=hypot(a,d)
  if(r<.000001)continue
  const p=A.map(([m,n])=>(a*m+d*n)/r),q=B.map(([m,n])=>(a*m+d*n)/r)
  intrusion=min(intrusion,max(...p)-min(...q),max(...q)-min(...p))
 }
 return max(0,intrusion)
}
for(const [i,b] of windows.entries()){
 const {s0,s1,depth}=b,m=(s0+s1)/2,[X,Y]=ringAt(m),half=(s1-s0)/2
 const jamb=Math.min(...doorS().map(d=>Math.max(d.s0-s1,s0-d.s1)-.25-(d.k==='g'?.95:0)))
 const scheme=i%3,span=scheme===0?3.6:scheme===1?3.5:3.2,factor=ref?1:min(1,(s1-s0-.84)/span)
 const mounts=([[-1.8,0,1.8],[-1.7,-.55,.6,1.75],[-1.6,0,1.6]])[scheme].map(u=>u*factor)
 const gaps=mounts.map((u,j)=>j?u-mounts[j-1]-.63:half+u-.315)
 gaps.push(half-mounts.at(-1)-.315)
 let intrusion=0,fail=[],count=0
 const edge=(s,d)=>{const [x,y,nx,ny]=ringAt(s);return [x-nx*d,y-ny*d]}
 const n=Math.ceil((s1-s0)/.5),body=[]
 for(let k=0;k<n;k++){
  const a=s0+(s1-s0)*k/n,d=s0+(s1-s0)*(k+1)/n
  body.push([edge(a,-.03),edge(d,-.03),edge(d,depth),edge(a,depth)])
 }
 const sample=(x,y)=>{
  let t=ringS(x,y),[p,q,f,g]=ringAt(t)
  return [t-m,(p-x)*f+(q-y)*g]
 }
 for(let [j,{x,y,z,w,d,h,a,c}] of obs.entries()){
  if(hypot(x-X,y-Y)>half+depth+hypot(w,d)/2)continue
  const pt=[]
  for(let u of [-w/2,w/2])for(let v of [-d/2,d/2])pt.push(sample(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)))
  count++
  const xx=pt.map(v=>v[0]),dd=pt.map(v=>v[1]),low=min(...dd),high=max(...dd),left=min(...xx),right=max(...xx)
  if(low>depth+.001||high<0||left>half||right< -half)continue
  // For a thin sheet wholly within the bay, distance to the nearest
  // outside face is the ejection distance, not thickness of the sheet.
  const rect=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2*cos(a)-v*d/2*sin(a),y+u*w/2*sin(a)+v*d/2*cos(a)])
  const dist=max(...body.map(outline=>overlap(rect,outline)))
  if(dist>.0201)fail.push({j,x,y,w,d,c,low,high,left,right,dist})
  intrusion=max(intrusion,dist)
 }
 const kiosk=ref?[263.25,-2.5]:[263.25,3.15],gap=hypot(kiosk[0]-260-X,18-kiosk[1]-Y)-half-.25-.62
 rows.push({i:i+1,center:[260+X,18-Y],width:b.w,depth,checks:count,intrusion,fail,clearance:{jamb,props:min(...gaps),kiosk:gap}})
 verify(!fail.length,'interior '+(i+1));verify(min(...gaps)>=-.02,'mounts '+(i+1));verify(jamb>=-.02,'door hardware '+(i+1));verify(gap>=1,'kiosk '+(i+1))
}
assert.equal(rows.length,11)
fs.writeFileSync(path.join(__dirname,'showcase14.'+version+'.json'),JSON.stringify({version,rows,errors},(_,v)=>typeof v==='number'?+v.toFixed(5):v,1))
console.log(version,errors, rows.map(q=>[q.i,q.fail.length,+q.intrusion.toFixed(3),+q.clearance.jamb.toFixed(3)]))
if(!ref)assert.deepEqual(errors,[])
