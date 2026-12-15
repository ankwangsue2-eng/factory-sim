// 단면 뚜껑(절단면, 진갈색 #3A2F25) 넓이·조각 재기
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url')
const floors=['1F','2F','3F','4F']
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844}})
 await pg.route(/^https?:/,r=>r.abort())
 await pg.goto(pathToFileURL('/tmp/cut14/a14/index.html').href+'?debug',{timeout:300000})
 await pg.evaluate(async()=>{await window.ready;paused=true})
 const all={}
 for(const k of floors){
  all[k]=await pg.evaluate(async(k)=>{
   await enterFloor(k);B5.setInside(false);B5.render(9.91)
   const C=B5.C,pieces=[];C.scene.updateMatrixWorld(true)
   for(const m of C.scene.children){
    if(!m.name.startsWith('절단면')||!m.visible)continue
    const P=m.geometry.attributes.position,V=THREE.Vector3,a=new V(),bq=new V(),c=new V()
    const par=[],cells=new Map(),tris=[]
    const find=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x}
    for(let i=0;i<P.count;i+=3){
     a.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);bq.fromBufferAttribute(P,i+1).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(P,i+2).applyMatrix4(m.matrixWorld)
     const area=new V().subVectors(bq,a).cross(new V().subVectors(c,a)).length()/2
     const x0=Math.min(a.x,bq.x,c.x),x1=Math.max(a.x,bq.x,c.x),z0=Math.min(a.z,bq.z,c.z),z1=Math.max(a.z,bq.z,c.z)
     const id=tris.length;tris.push([x0,a.y,z0,x1,z1,area]);par.push(id)
     for(let cx=Math.floor(x0/.5);cx<=Math.floor(x1/.5);cx++)for(let cz=Math.floor(z0/.5);cz<=Math.floor(z1/.5);cz++){const key=cx*100000+cz;if(cells.has(key)){const p=find(cells.get(key)),q=find(id);if(p!==q)par[p]=q}else cells.set(key,id)}
    }
    const comp=new Map()
    tris.forEach((t,i)=>{const r=find(i);let q=comp.get(r);if(!q)comp.set(r,q=[t[0],t[2],t[3],t[4],0,t[1]]);q[0]=Math.min(q[0],t[0]);q[1]=Math.min(q[1],t[2]);q[2]=Math.max(q[2],t[3]);q[3]=Math.max(q[3],t[4]);q[4]+=t[5]})
    for(const q of comp.values())pieces.push({key:m.name,x0:q[0],z0:q[1],x1:q[2],z1:q[3],area:q[4],y:q[5]})
   }
   const blocks=[]
   for(const m of C.scene.children){if(!m.name.startsWith('절단면')||!m.visible)continue
    const P=m.geometry.attributes.position
    for(let i=0;i<P.count;i+=6){let xs=[],zs=[];for(let j=0;j<6;j++){xs.push(P.getX(i+j)+C.scene.position.x);zs.push(P.getZ(i+j)+C.scene.position.z)}
     const V=THREE.Vector3,a=new V(P.getX(i),0,P.getZ(i)),b=new V(P.getX(i+1),0,P.getZ(i+1)),c=new V(P.getX(i+2),0,P.getZ(i+2))
     const area=2*new V().subVectors(b,a).cross(new V().subVectors(c,a)).length()/2
     if(area>3)blocks.push({key:m.name,area,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),y:P.getY(i)+C.scene.position.y})}}
   return {cut:C.cutHeight,pieces,blocks}
  },k)
  const P=all[k].pieces;console.log(k,all[k].cut,P.length,Math.round(P.reduce((s,p)=>s+p.area,0)))
 }
 fs.writeFileSync('/tmp/cut14/caps_blocks.json',JSON.stringify(all))
 await b.close()
})()
