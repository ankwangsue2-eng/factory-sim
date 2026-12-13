()=>{
 const errors=[],assert=(a,b)=>{if(!a)errors.push(b)}
 const types={}
 for(let q of signs)types[q.k]=(types[q.k]||0)+1
 assert(document.fonts.check('600 64px Pretendard'),'font')
 assert(types.S7===232&&types.S3===4&&types.S8===8&&types.S4===7,'signs')
 assert(cubicles.length===12&&bathrooms.length===4,'wc')
 const standard=cubicles.filter(c=>c.k==='cabin'),slider=cubicles.filter(c=>c.k==='sliding')
 let gap=999,tr=0
 // Sample actual panel matrices. Conservative bowl bound extends .32 m from its reference.
 testDoors=false;doorStep=0
 for(let i=0;i<=100;i++){
 for(let c of cubicles)c.progress=i/100
 animate(.13)
 for(let c of standard){
 let m=c.matrix.elements,closestX=m[12]-(abs(m[0])+abs(m[8]))/2
 gap=Math.min(gap,closestX-c.fixtureX-.32)
 assert(closestX<=c.x+.0001,'inward')
 }
 for(let c of slider)tr=Math.max(tr,c.x-c.matrix.elements[12])
 }
 for(let c of cubicles)c.progress=0
 assert(gap>0&&tr>1.09,'cabin clearance')
 assert(doors.filter(d=>d.k==='wc'&&d.leaves.length===0).length===4,'wc leaf')
 let ratio=bathrooms.filter(b=>b.urinals===0).map(b=>b.standard+b.accessible)
 assert(ratio.every(q=>q>=4),'stall count')
 let zoneCount=new Set
 for(let q of baked.values())for(let z of q.zones){let m=q.ms[z.ids[0]].elements;zoneCount.add(Math.floor(m[12]/16)+','+Math.floor(m[14]/16))}
 return {errors,types,zoneCount:zoneCount.size,measuredDoorCount:doors.length,bathrooms,standard:standard.length,sliding:slider.length,minHorizontalGapM:gap,fullTravelM:tr,steps:101,signData:signs}
}
