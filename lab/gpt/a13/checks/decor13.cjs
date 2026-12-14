const fs=require('fs')
const T=require('../B5/src/three.js')
const base=require('path').resolve(__dirname,'../cinema')+'/'
const report=[],data13=JSON.parse(fs.readFileSync(base+'section12.js','utf8').split('const sectionFloors12=')[1].trim())
const unit=fs.readFileSync(base+'kit.js','utf8')+'\n'+fs.readFileSync(base+'decor13.js','utf8')
global.window=global
const cc=new Proxy({measureText:s=>({width:s.length*25})},{get:(o,k)=>o[k]||(()=>cc)})
global.document={createElement:()=>({getContext:()=>cc})}
const {kit11,upperDecor13}=new Function('T','PLAN',unit+'\nreturn {kit11,upperDecor13}')(T,{origin:[260,0,18]})
const {cos,sin,abs}=Math
function sat([id,x,y,a,w,d],[id2,u,v,b,W,D]){
 const m=[a,b,a+Math.PI/2,b+Math.PI/2].map(q=>.5*(abs(cos(q-a))*w+abs(sin(q-a))*d+abs(cos(q-b))*W+abs(sin(q-b))*D)-abs(cos(q)*(x-u)+sin(q)*(y-v)))
 return Math.min(...m)
}
for(let f of [13,14,15,16,17]){
 const C=kit11('slice')
 C.decorAudit=[]
 const data=data13[f-1]
 const st=Date.now(),M=upperDecor13(C,f,{h:data.h})
 let near=0,far=0,inst=new Map(),size=0
 for(let m of Object.values(C.groups).flatMap(g=>g.children)){
  const l=g=>(g.index?.count||g.attributes.position.count)/3
  near+=l(m.geometry);far+=l(m.userData.farGeo||m.geometry)
  if(m.userData.cinemaSeat)inst.set(m.userData.cinemaSeat,l(m.geometry))
  if(!m.position.toArray().every(Number.isFinite))throw Error('Bad position')
  if(!m.geometry.attributes.position.array.every(Number.isFinite))throw Error('Bad geometry')
  size++
 }
 console.log(f,M.specSeats,JSON.stringify(M.seats),JSON.stringify(M.counters),near,far,Date.now()-st,inst.size,size)
 function desc([id,x,y]){return id+'@'+x.toFixed(2)+','+y.toFixed(2)}
 let ed=data.edges.map(([x,z,a,w,d])=>['edge',x,-z,a,w,abs(d)])
 let dr=data.doors.map(([x,z,a,w,k])=>['door',x,-z,a,w,f===15||k==='ev'||(f===17&&Math.abs(x-300)<8.1&&z< -47)?4.4:.9])
 let bad=[]
 for(let k of C.decorAudit){
  for(let p of [...ed,...dr])if(sat(k,p)>.008)bad.push([desc(k),desc(p),sat(k,p).toFixed(3)])
 }

 for(let i=0;i<C.decorAudit.length;i++)for(let j=0;j<i;j++){
  let p=C.decorAudit[i],q=C.decorAudit[j]
  if(sat(p,q)>.008)bad.push([desc(p),desc(q),sat(p,q)])
 }
 report.push({f,areas:C.decorAudit.length,bad,seats:M.seats,counters:M.counters})
 console.log(f,bad.length,bad.slice(0,5))
 if(bad.length)process.exitCode=1
}
fs.writeFileSync(__dirname+'/decor13.json',JSON.stringify(report,null,2))
