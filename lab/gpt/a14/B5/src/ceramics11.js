// Room-scale views retain every original ring. On a whole-floor overview,
// a 40 cm washbasin spans at most four device pixels. Preserve all parts,
// profile ends, normals and painted finishes. Decimate angular segments and
// only skip intermediate rings within 12 mm of linear interpolation.
let ceramicLOD=null
function profileLOD(rings,verts,index){
 const count=rings[0].length
 function section(a,b){
  if(b===a+1){
   connect(a,b)
   return
  }
  let split=0,worst=.012*.012
  for(let i=a+1;i<b;i++){
   const q=(i-a)/(b-a)
   for(let k=0;k<count;k++){
    const l=rings[a][k]*3,r=rings[b][k]*3,j=rings[i][k]*3
    let d=0
    for(let h=0;h<3;h++)d+=(verts[j+h]-(verts[l+h]*(1-q)+verts[r+h]*q))**2
    if(d>worst){split=i;worst=d}
   }
  }
  if(split){section(a,split);section(split,b)}
  else connect(a,b)
 }
 function connect(a,b){
  const u=rings[a],v=rings[b]
  for(let i=0;i<count;i+=2){
   const j=(i+2)%count
   if(u[i]!==u[j])index.push(u[i],v[i],u[j])
   if(v[i]!==v[j])index.push(u[j],v[i],v[j])
  }
 }
 if(count%2)throw Error('profile segments')
 section(0,rings.length-1)
}
function adjustCeramics(){
 if(!ceramicLOD)return
 const {g,full,far}=ceramicLOD
 const coarse=R.domElement.height/size<=10
 if(coarse!==ceramicLOD.active){
  const data=coarse?far:full
  g.index.array.set(data)
  g.index.updateRange.count=data.length
  g.index.needsUpdate=true
  g.setDrawRange(0,data.length)
  R.shadowMap.needsUpdate=true
  ceramicLOD.active=coarse
 }
 fleetStats.ceramics={source:full.length/3,submitted:(coarse?far:full).length/3}
}
