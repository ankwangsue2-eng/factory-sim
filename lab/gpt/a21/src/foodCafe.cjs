'use strict'
// Geometric verification on the actual B1 vertex buffers. Metres, rounded to the nearest 0.1 millimetre
// before comparisons because world positions are Float32 (e.g. X=340.2000122).
module.exports=(group,d)=>{
 const mm=v=>Math.round(v*1000)
 const key=(y,x0,z0,x1,z1)=>[y,x0,z0,x1,z1].map(v=>Math.round(v*10000)/1e4).join(',')
 const surfaces=new Map()
 for(const obj of group.children){
   if(!obj.geometry)continue
   const p=obj.geometry.attributes.position.array,idx=obj.geometry.index?.array
   for(let i=0;i<(idx?idx.length:p.length/3);i+=3){
     const a=3*(idx?idx[i]:i),b=3*(idx?idx[i+1]:i+1),c=3*(idx?idx[i+2]:i+2)
     const x=p[a],y=p[a+1],z=p[a+2]
     if(x<326||x>352||z<24||z>42||p[b+1]!==y||p[c+1]!==y)continue
     if(![745,472,830,900,25].includes(mm(y)))continue
     const x0=Math.min(x,p[b],p[c]),x1=Math.max(x,p[b],p[c]),z0=Math.min(z,p[b+2],p[c+2]),z1=Math.max(z,p[b+2],p[c+2])
     const k=key(y,x0,z0,x1,z1)
     const area=((p[b+2]-z)*(p[c]-x)-(p[c+2]-z)*(p[b]-x))/2
     if(area<=0)continue
     const item=surfaces.get(k)||{triangles:0,area:0};item.triangles++;item.area+=area
     surfaces.set(k,item)
   }
 }
 const misses=[],counts={}
 function test(kind,y,x,z,w,l){
   const k=key(y,x-w/2,z-l/2,x+w/2,z+l/2)
   const v=surfaces.get(k)
   if(!v||v.triangles!==2||Math.abs(w*l-v.area)>.0003)misses.push({kind,k,found:v})
   else counts[kind]=(counts[kind]||0)+1
 }
 for(const t of d.tables)test('tables',.745,t.x,t.z,2.48,.68)
 for(const t of d.chairs){
   test('seats',.472,t.x,t.z,.444,.36)
   test('backs',.830,t.x,t.z-.161*t.face[1],.444,.038)
 }
 test('counter',.90,(d.counter.x[0]+d.counter.x[1])/2,31.45,.75,12)
 test('return',.90,328.95,24.38,2,.72)
 for(const q of d.queues){
   for(let j=0;j<=q.cells;j++)test('queueBars',.025,q.entry[0],q.entry[1]+q.direction[1]*.72*j,1.05,j?.031:.065)
 }
 const required={tables:28,seats:224,backs:224,counter:1,return:1,queueBars:14}
 const sePaint=require('./foodPaint.cjs')(group)
 return {sePaint,pass:sePaint.pass&&!misses.length&&Object.entries(required).every(([k,n])=>counts[k]===n),counts,required,misses,heights:{tables:.745,seats:.472,backs:.83,counter:.90,return:.90,queueBars:.025},units:'m'}
}
