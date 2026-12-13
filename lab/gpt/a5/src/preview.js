// First paint uses the same measured perimeter and openings. One vertex-colored
// draw, no texture, text, render target, shadow map or small object buffers.
function roughModel(){
 const doc=window.JYP_DATA,Q=new T.Scene(),v=[],c=[],tint=new T.Color
 const add=(a,b,d,r,k=1)=>{
  tint.set(r).convertSRGBToLinear().multiplyScalar(k)
  for(let q of [a,b,d]){
   v.push(q[0]+260,q[2],18-q[1]);c.push(tint.r,tint.g,tint.b)
  }
 }
 function four(a,b,d,e,r,k){add(a,b,d,r,k);add(a,d,e,r,k)}
 function floor(x0,z0,x1,z1,h,col){four([x0-260,18-z0,h],[x1-260,18-z0,h],[x1-260,18-z1,h],[x0-260,18-z1,h],col)}
 floor(218,-105,397,111,-.2,0x91a382)
 floor(218,71,397,111,-.16,0xc7c2b8)
 floor(218,75.5,397,103.5,-.12,0x565d63)
 floor(218,88.5,397,90.5,-.08,0xc5bfac)
 floor(218,-101.4,397,-94.4,-.1,0x555d63);floor(226,-105,235,71,-.14,0x555d63)
 const polys=doc.prisms.slice(0,11)
 for(const p of polys){
  const shape=[p.o,...p.h].map(a=>a.map(([x,y])=>new T.Vector2(x,y)))
  const ids=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1)),q=shape.flat().map(a=>[a.x,a.y,p.z1])
  for(const [a,b,d] of ids)add(q[a],q[b],q[d],p.m==='grass2'?0x6d8957:0xd6d0c3)
 }
 for(const pts of [doc.outer,doc.inner]){
  const outside=pts===doc.outer
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1]
   const light=.74+.3*(.8*dy+.6*dx)/(Math.hypot(dx,dy)||1)
   const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
   const bottom=y<20&&x>35&&x<45?6:0
   const cut=y>50&&x>32.5&&x<47.5
   const top=Math.min(a[2],b[2])-4.2
   function wall(lo,hi,r){
    if(hi<=lo)return
    const u=[a[0],a[1],lo],w=[b[0],b[1],lo]
    four(u,w,[b[0],b[1],hi],[a[0],a[1],hi],r,light)
   }
   let h=bottom
   const bands=outside?[[30.5,34.7],[47.3,51.5],[68.3,76.7]]:[]
   const stone=outside?0xd8cbb4:0xf2ede3
   function band(lo,hi,r){
    if(!cut)return wall(lo,hi,r)
    wall(lo,Math.min(hi,30.5),r);wall(Math.max(lo,48.2+sqrt(Math.max(0,56.25-(x-40)**2))),hi,r)
   }
   for(let [lo,hi] of bands){band(h,Math.min(top,lo),stone);band(lo,Math.min(hi,top),0xa3b9c6);h=hi}
   band(h,top,stone)
   four([a[0],a[1],top],[b[0],b[1],top],b,a,0xcabb9f,light)
   if(outside)four(a,b,doc.cap[(i+1)%pts.length],doc.cap[i],0xeadcc5)
  }
 }
 const g=new T.BufferGeometry
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 Q.add(o)
 return {scene:Q,dispose(){o.material.dispose();g.dispose()}}
}
async function firstView(){
 const preview=roughModel()
 resize()
 select(0)
 R.info.reset();updateCamera()
 await boot.compile(R,preview.scene,cam)
 R.clear();R.render(preview.scene,cam)
 boot.first(R)
 $('load').hidden=true
 $('status').textContent='세부 모형 준비 중'
 let active=true
 dirty=false
 function refresh(){
  if(!active)return
  requestAnimationFrame(refresh)
  if(!dirty)return
  const prev=R.getRenderTarget()
  updateCamera();R.setRenderTarget(null);R.clear();R.render(preview.scene,cam)
  R.setRenderTarget(prev);dirty=false
 }
 document.body.classList.add('preview')
 boot.stats.interactiveMs=performance.now()
 onresize=()=>{resize();if(view>=0)select(view)}
 await boot.frame();requestAnimationFrame(refresh)
 return ()=>{active=false;preview.dispose();dirty=true}
}
async function loadExterior(){
 const finishPreview=await firstView()
 await boot.frame()
 await Promise.all([logoImage.decode(),loadPearl()])
 $('brand').style.backgroundImage='url('+logoImage.src+')'
 await assemble()
 setDay(0);updateCamera();drawActors()
 await boot.warm(R,S,cam)
 await boot.warm(R,D,cam)
 if(!phone)await boot.compile(R,post,screen)
 await boot.compile(R,blit,screen)
 await boot.frame()
 // Generate the directional map once, in a different frame to full composition.
 finishPreview();R.shadowMap.needsUpdate=true
 drawStage()
 await boot.frame()
 draw()
 await boot.frame()
 dirty=true;draw()
 boot.done(R)
 onresize=()=>{resize();if(view>=0)select(view)}
 $('load').remove();document.body.classList.remove('loading')
 return true
}
