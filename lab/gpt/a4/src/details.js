function exhibit(x,z,w,d){
 for(let [y,h,extra,c] of [[-.278,.29,.8,0xa59e92],[-.51,.19,.91,0x4b4f55],[-1.13,1.05,.77,0xae8871],[-1.95,.63,.83,0x6e5545],[-2.74,.96,1.15,0x37383c],[-3.37,.29,.63,0x232627]]){
 B(x,y,z,w+extra,h,d+extra,c)
 }
 for(let a of [-1,1]){
 B(x+a*(w/2+.205),-.081,z,.41,.162,d+.80,0x96897a)
 B(x,-.081,z+a*(d/2+.20),w,.162,.4,0x96897a)
 }
 for(let j=0;j<9;j++)B(x,-.67-j*.11,z,w+.795,.014+.024*rand(),d+.795,[0x886958,0xc59b7f,0x926e57][j%3])
 let c=canvas(1024,1024);c.fillStyle='#252338ba';c.filter='blur(23px)';c.fillRect(89,89,846,846)
 plane(new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}),x-1.25,-3.53,z+1.32,w*1.226,d*1.226,0,-H)
}
function shadeStrip(x,z,w,d,a,opacity){
 F.save();F.translate(x,z);F.rotate(-a)
 for(let j=0;j<7;j++)rect(0,0,w+j*.042,d+j*.039,opacity)
 F.restore()
}
// Spatial bins share draw calls by packing only visible entries of each material.
function groupZones(q){
 let map=new Map()
 q.g.computeBoundingSphere()
 for(let i=0;i<q.total;i++){
 let m=q.ms[i],e=m.elements,k=Math.floor(e[12]/16)+'/'+Math.floor(e[14]/16)
 if(!map.has(k))map.set(k,{ids:[],bounds:new T.Box3()})
 let part=map.get(k);part.ids.push(i)
 let sphere=q.g.boundingSphere.clone().applyMatrix4(m)
 if(q.layer==='walls')sphere.radius+=4.5
 part.bounds.union(sphere.getBoundingBox(new T.Box3()))
 }
 q.zones=Array.from(map.values())
}
