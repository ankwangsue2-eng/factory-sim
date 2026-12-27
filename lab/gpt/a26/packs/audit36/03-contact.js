;(function(G){
const A=G.Audit36;if(!A?.on)return
// Closed treads keep their phase. Re-start at exactly the same phase.
A.treads=(level)=>{
 let tick=0,prev
 return t=>{
  if(prev===undefined)tick=t
  else if(A.orderEsc(level))tick+=Math.max(0,t-prev)
  prev=t
  return tick
 }
}
A.orderEsc=k=>A.now>=630&&A.now<1200
const fr=()=>new G.THREE.Frustum()
let clip,mat
A.sidewalk=(r,camera,dt)=>{
 const v=G.Street26,foot=v?.people,batch=foot?.actors
 if(!batch||!v.sim||!camera.isOrthographicCamera||dt<=0)return
 if(!mat){mat=new G.THREE.Matrix4();clip=fr()}
 clip.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const span=(camera.right-camera.left)/camera.zoom
 v.sim.step(dt)
 foot.update(dt,clip,span,camera.position,A.now>=1200?2:A.now>1080?1:0)
 if(!batch.mesh.visible||!batch.mesh.parent)return
 const scene=batch.mesh.parent,old=r.autoClear
 const seen=[]
 for(const node of scene.children)if(node!==batch.mesh&&node.visible&&!node.isLight&&!node.isCamera){seen.push(node);node.visible=false}
 const bg=scene.background
 try{scene.background=null;r.autoClear=false;r.render(scene,camera)}
 finally{r.autoClear=old;scene.background=bg;for(const node of seen)node.visible=true}
}
// Use a free hand. Put a folded coat on the same forearm as the cup if both hands are busy.
A.freeHand=a=>{
 const all=(a.carry6||[]).filter(q=>!q.off)
 const cup=all.find(q=>q.how==='cup'),coat=all.find(q=>q.how==='forearm')
 if(cup&&coat&&cup.side!==coat.side){coat.side=cup.side;coat.fold36=true}
 for(const q of all)if(q.how==='hand'){
  const busy=all.some(p=>p!==q&&p.side===q.side&&p.how==='cup')
  if(busy&&!all.some(p=>p!==q&&p.side===-q.side&&p.how==='hand'))q.side=-q.side
 }
}
A.slot=(a,q)=>{
 if(!q||q.how!=='hand')return q
 const v=a.carry6||[],cost=s=>v.reduce((n,p)=>n+(p.side!==s||p.off?0:p.how==='cup'?50:p.how==='hand'?3:p.how==='forearm'?2:.1),0)
 if(cost(q.side)>cost(-q.side))q.side=-q.side
 q.n=v.filter(p=>p.how==='hand'&&p.side===q.side).length
 return q
}
})(globalThis)
