;(function(G){
const A=G.Audit36;if(!A?.on)return
const layers=new WeakMap();let now36=null
A.detail=(T,scene,list,M,time,ground,ROW)=>{
 if(!M)return
 let q=layers.get(scene)
 if(!q){
  const box=new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0xffffff,roughness:.89}),96)
  mesh.name='audit36 / service equipment';mesh.frustumCulled=false;mesh.count=0
  scene.add(mesh)
  q={mesh,ob:new T.Object3D(),color:new T.Color()};layers.set(scene,q)
 }
 const {mesh,ob,color}=q;mesh.count=0
 function part(x,y,z,w,h,d,yaw,c,tilt=0){
  if(mesh.count===96||!Number.isFinite(x+y+z))return
  if(!(Math.min(w,h,d)<.45&&Math.max(w,h,d)<1.6)){G.Big6?.log('덧그린 상자/'+c.toString(16),[w,h,d],[x,y,z],now36);return}
  ob.position.set(x,y,z);ob.scale.set(w,h,d);ob.rotation.set(0,yaw,tilt,'YXZ');ob.updateMatrix()
  mesh.setMatrixAt(mesh.count,ob.matrix);mesh.setColorAt(mesh.count++,color.setHex(c))
 }
 const up=q.up??=new T.Vector3(0,1,0),axis=q.axis??=new T.Vector3()
 part.rod=(x,y,z,X,Y,Z,width,c)=>{
   if(mesh.count>=96)return
   axis.set(X-x,Y-y,Z-z);const length=axis.length()
   if(!(length>.001))return
   ob.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);ob.scale.set(width,length,width)
   ob.quaternion.setFromUnitVectors(up,axis.normalize());ob.updateMatrix()
   mesh.setMatrixAt(mesh.count,ob.matrix);mesh.setColorAt(mesh.count++,color.setHex(c))
 }
 for(const [j,a] of list.entries()){
  now36=a
  const w=j*ROW+11*12,x=M[w+3],y=M[w+7],z=M[w+11],b=a.ra,s=Math.sin(b),c=Math.cos(b)
  if(a.state==='clean'&&!G.Audit38B||a.state==='inspect36'&&a.duty36==='mop'){
    const X=x+M[w+1]*.076,Z=z+M[w+9]*.076,Y=y+M[w+5]*.076
    if(a.state==='clean'){
     part(X,Y-.024,Z,.146,.019,.097,b,0x317e86)
     part(X+.042*c,Y-.014,Z-.042*s,.012,.004,.097,b,0xffedde)
    }else{
     part(X,(Y+ground+.04)/2,Z,.024,Math.max(.1,Y-ground-.04),.024,b,0x627982)
     part(X,ground+.034,Z,.29,.043,.147,b,0x3a8793)
     part(X,ground+.011,Z,.31,.014,.16,b,0xe2ebea)
    }
  }
  if(a.state==='inspect36'&&a.duty36==='receive'){
   part(x,y-.092,z,.285,.175,.205,b,0xb78251)
   part(x,y,z,.043,.007,.205,b,0xe2cdab)
  }
  if(a.menu36&&a.state==='order'){
    const [xx,zz,hh]=a.menu36
    part(xx,ground+hh-.018,zz,.204,.009,.14,b,0xeae3d2)
    for(let i=-1;i<=1;i++)part(xx+i*.031*s,ground+hh-.012,zz+i*.031*c,.131,.002,.008,b,0x374c43)
  }
  A.props36?.(a,j,M,part,ground,ROW,time)
 }
 now36=null
 mesh.visible=mesh.count>0
 if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
}
A.dispose36=scene=>{let q=layers.get(scene);if(q){scene.remove(q.mesh);q.mesh.geometry.dispose();q.mesh.material.dispose();q.mesh.dispose?.();layers.delete(scene)}}
A.shot=(state,limit=10)=>{
 const r=G.People6?.live?.sim?.active.filter(a=>a.state===state&&a.f&&Number.isFinite(a.rx))||[]
 return r.slice(0,limit).map(a=>({floor:a.f.key,id:a.id,x:+a.rx.toFixed(3),z:+a.ry.toFixed(3),angle:a.ra-.95,width:4.4,action:a.state,time:a.since}))
}
A.outOfQueue=(a,o)=>a.f.shops.some(s=>s.fifo.length&&s.queue.slice(0,s.fifo.length+1).some(v=>Math.hypot(o[0]-v[0],o[1]-v[1])<.74))
})(globalThis)
