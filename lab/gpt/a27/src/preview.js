// First paint uses the same measured perimeter and openings. One vertex-colored
// draw, no texture, text, render target, shadow map or small object buffers.
function roughModel(){
 const doc=window.JYP_DATA,Q=new T.Scene(),tones=new Map()
 // Shared quad corners keep the attribute upload below the old preview's
 // 14,196 vertices even with the yard, slope walls and arch lining.
 const v=new Float32Array(16384*3),c=new Uint8ClampedArray(v.length),ix=new Uint16Array(8192*3)
 let n=0,count=0
 function vertex(q,r,k){
  const i=3*n++
  v[i]=q[0]+260;v[i+1]=q[2];v[i+2]=18-q[1]
  c[i]=r.r*k*255;c[i+1]=r.g*k*255;c[i+2]=r.b*k*255
 }
 function add(a,b,d,key,k=1,e){
  let t=tones.get(key)
  if(!t){t=new T.Color(key).convertSRGBToLinear();tones.set(key,t)}
  const i=n
  vertex(a,t,k);vertex(b,t,k);vertex(d,t,k)
  ix[count++]=i;ix[count++]=i+1;ix[count++]=i+2
  if(e){vertex(e,t,k);ix[count++]=i;ix[count++]=i+2;ix[count++]=i+3}
 }
 function four(a,b,d,e,r,k){add(a,b,d,r,k,e)}
 function floor(x0,z0,x1,z1,h,col){four([x0-260,18-z0,h],[x1-260,18-z0,h],[x1-260,18-z1,h],[x0-260,18-z1,h],col)}
 const L=window.YARD_JSON||window.DEPT_YARD.L
 const row=(r,h,t)=>floor(r.x0,r.z0,r.x1,r.z1,h,t)
 const point=(x,z,y)=>[x-260,18-z,y]
 const holes=[L.IN_HOLE,L.RAMP_HOLE,L.STAFF_HOLE]
 // Carve through both grass and rough pavement. The cuts are small enough
 // for rectangle subtraction without triangulating the detailed stone slab.
 function panel(a,b,u,t,y,col){
  let boxes=[[a,b,u,t]]
  for(const h of holes){
   const next=[]
   for(const [l,r,n,s] of boxes){
    const x0=Math.max(h.x0,l),x1=Math.min(h.x1,r),z0=Math.max(h.z0,n),z1=Math.min(h.z1,s)
    if(x1<=x0||z1<=z0){next.push([l,r,n,s]);continue}
    if(l<x0)next.push([l,x0,n,s])
    if(x1<r)next.push([x1,r,n,s])
    if(n<z0)next.push([x0,x1,n,z0])
    if(z1<s)next.push([x0,x1,z1,s])
   }
   boxes=next
  }
  for(const [l,r,n,s] of boxes)floor(l,n,r,s,y,col)
 }
 panel(218,397,-112,73,-.05,0x8ea775)
 const corners=[[218,-112],[397,-112],[397,111],[218,111]]
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4]
  four(point(...a,-4.65),point(...a,-.05),point(...b,-.05),point(...b,-4.65),i%2?0x9e8a75:0xbaaa98)
 }
 floor(218,73,397,75.5,.15,0xc7c2b8)
 floor(218,103.5,397,111,.15,0xc7c2b8)
 floor(218,75.5,397,103.5,0,0x565d63)
 floor(218,88.5,397,90.5,.15,0xc5bfac)
 const road=L.ROADX.road
 floor(road.x0,road.z0,road.x1,73,.01,0x4a4d52)
 row(L.ROADX.apron,.012,0x55585d)
 // The entrance tunnel has bare lawn under the wood soffit in the game.
 const ceilZ=doc.prisms.find(p=>p.m==='woodceil').o.map(v=>18-v[1])
 holes.push({x0:260+doc.passage.x0,x1:260+doc.passage.x1,z0:Math.min(...ceilZ),z1:Math.max(...ceilZ)})
 for(const r of L.PED_IN)panel(r.x0,r.x1,r.z0,r.z1,.06,0xd6d0c3)
 for(const r of [...L.GREEN,...L.BAND])row(r,.3,0x719158)
 for(const r of L.LANES)if(r.z0<73)row(r,L.Y0,0x5b5e63)
 row(L.DECK,L.Y0+.002,0xa6a39c)
 // One color patch per stall, over the painted edges of its parking row.
 for(const [x,X,z,Z] of L.ROWS)floor(x,z,X,Z,L.Y0+.012,0xe5e4de)
 for(const s of L.STALLS){
  const deck=s.x1<=L.DECK.x1,t=s.t==='전기차'?0x4f9a6c:deck?0xa6a39c:0x5b5e63
  const a=s.hx===1?0:.06,b=s.hx===-1?0:.06,u=s.hz===1?0:.06,d=s.hz===-1?0:.06
  floor(s.x0+a,s.z0+u,s.x1-b,s.z1-d,L.Y0+.024,t)
 }
 for(const [hole,depth,e] of [[L.IN_HOLE,L.IN_D,0],[L.RAMP_HOLE,L.RAMP_D,1],[L.STAFF_HOLE,L.STAFF_D,2]]){
  const {x0:a,x1:b,z0:u,z1:t}=hole
  const side=e===1?[[a,t],[b,t],[b,u],[a,u]]:e===0?[[a,u],[a,t],[b,t],[b,u]]:[[b,u],[b,t],[a,t],[a,u]]
  const p=side.map((v,i)=>point(...v,L.Y0-(i<2?0:depth)))
  const left=point(...side[3],L.Y0),right=point(...side[2],L.Y0)
  four(...p,0x41444a);add(p[0],p[3],left,0x968f81);add(p[1],p[2],right,0xaba394)
  four(p[2],right,left,p[3],0x22252a)
 }
 // Only interior surfaces from the old CAD sheet are valid before fixJyp.
 const polys=[{o:doc.inner,h:[],z1:doc.levels[3]}]
 for(const p of polys){
  const shape=[p.o,...p.h].map(a=>a.map(([x,y])=>new T.Vector2(x,y)))
  const ids=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1)),q=shape.flat().map(a=>[a.x,a.y,p.z1])
  for(const [a,b,d] of ids)add(q[a],q[b],q[d],p.m==='grass2'?0x6d8957:0xd6d0c3)
 }
 // Split a perimeter segment only where it touches a passage jamb or
 // a measured point along the arch. The inclined roof remains continuous.
 const ar=doc.arch,ps=doc.passage,profile=ar.prof.slice(1,-1)
 function crown(x){
  let i=1
  while(i+1<profile.length&&profile[i][0]<x)i++
  const a=profile[i-1],b=profile[i]
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
 }
 const archX=profile.map(p=>p[0]),entryX=[ps.x0,ps.x1]
 for(const pts of [doc.outer,doc.inner]){
  const outside=pts===doc.outer
  const plan=window.ANS17
  const raise=p=>[p[0],p[1],outside?plan.up(p[2]):p[2]]
  const stone=outside?0xd8cbb4:0xf2ede3
  for(let i=0;i<pts.length;i++){
   const raw=pts[i],next=pts[(i+1)%pts.length],A=raise(raw),B=raise(next),dx=B[0]-A[0],dy=B[1]-A[1]
   const light=.74+.3*(.8*dy+.6*dx)/(Math.hypot(dx,dy)||1)
   const y=(A[1]+B[1])*.5,north=y>ar.ymin,south=y<ps.ymax
   const bands=outside?[[30.5,34.7],[47.3,51.5],[68.3,72.5]]:[]
   if(outside&&y>=plan.south)bands.push([plan.base+plan.low,plan.base+plan.high])
   const split=[0,1]
   if(dx&&(north||south)){
    for(const x of north?archX:entryX){
     const f=(x-A[0])/dx
     if(f>.00001&&f<.99999)split.push(f)
    }
    if(split.length>2)split.sort((a,b)=>a-b)
   }
   function at(f){return [A[0]+dx*f,A[1]+dy*f,A[2]+(B[2]-A[2])*f]}
   for(let j=1;j<split.length;j++){
    const a=at(split[j-1]),b=at(split[j]),x=(a[0]+b[0])*.5
    const cut=north&&x>ar.x0&&x<ar.x1
    let h=south&&x>ps.x0&&x<ps.x1?ps.h:0
    const ta=a[2]-doc.rim,tb=b[2]-doc.rim
    function wall(lo,hi,r){
     const ha=Math.min(hi,ta),hb=Math.min(hi,tb)
     if(ha<=lo&&hb<=lo)return
     let la=lo,lb=lo
     if(cut&&hi>ar.prof[0][1]){
      if(lo<ar.prof[0][1])wall(lo,ar.prof[0][1],r)
      la=Math.max(lo,crown(a[0]));lb=Math.max(lo,crown(b[0]))
      if(ha<=la&&hb<=lb)return
     }
     four([a[0],a[1],Math.min(la,ha)],[b[0],b[1],Math.min(lb,hb)],
       [b[0],b[1],hb],[a[0],a[1],ha],r,light)
    }
    for(const [lo,hi] of bands){wall(h,lo,stone);wall(lo,hi,0xa3b9c6);h=hi}
    wall(h,Infinity,stone)
    const topA=outside?a:[a[0],a[1],Math.min(a[2],plan.base)],topB=outside?b:[b[0],b[1],Math.min(b[2],plan.base)]
    four([a[0],a[1],ta],[b[0],b[1],tb],topB,topA,0xcabb9f,light)
   }
   if(outside)four(A,B,raise(doc.cap[(i+1)%pts.length]),raise(doc.cap[i]),0xeadcc5)
  }
 }
 {
  const {west,east,privateX,low,high,base,south}=window.ANS17
  const span=(a,b,l,h,color)=>four([a,south,base+l],[b,south,base+l],[b,south,base+h],[a,south,base+h],color)
  span(west,east,0,low,0xd8cbb4)
  span(west,privateX,low,high,0x809aa7)
  span(privateX,east,low,high,0x6c8292)
  span(west,east,high,4.2,0xd8cbb4)
 }
 for(let j=1;j<doc.lining.length;j++){
  const [x,h,a,b]=doc.lining[j-1],[X,H,A,B]=doc.lining[j]
  four([x,a,h],[x,b,h],[X,B,H],[X,A,H],0xc8b69f)
 }
 if(n*3>v.length||count>ix.length)throw Error('Preview geometry capacity')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(v.subarray(0,n*3),3))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(c.buffer,0,n*3),3,true))
 g.setIndex(new T.BufferAttribute(ix.subarray(0,count),1))
 const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 Q.add(o)
 return {scene:Q,dispose(){o.material.dispose();g.dispose()}}
}
async function firstView(){
 while(!innerWidth||!innerHeight)await boot.frame()
 const preview=roughModel()
 resize()
 select(0)
 R.info.reset();updateCamera()
 await boot.compile(R,preview.scene,cam)
 R.clear();R.render(preview.scene,cam)
 boot.first(R)
 $('load').hidden=true
 R6Health.stage='전경';R6Health.watch('첫 화면')
 let active=true
 dirty=false
 function refresh(){
  if(!active)return
  requestAnimationFrame(refresh)
  if(!dirty||R6Health.stopped||R6Health.lost)return
  const prev=R.getRenderTarget()
  updateCamera();R.setRenderTarget(null);R.clear();R.render(preview.scene,cam)
  R.setRenderTarget(prev);dirty=false
 }
 document.body.classList.add('preview')
 boot.stats.interactiveMs=performance.now()
 onresize=()=>{if(!innerWidth||!innerHeight)return;resize();if(!lower&&view>=0)select(view);else{dirty=true;updateCamera();if(lower)window.B5?.resize()}}
 await boot.frame();requestAnimationFrame(refresh)
 return ()=>{active=false;preview.dispose();dirty=true}
}
async function loadExterior(){
 const finishPreview=await firstPass
 const args18=new URLSearchParams(location.search)
 const direct=args18.has('valet')&&!args18.has('pose')&&!args18.has('level')
 boot.stats.directValet=direct
 R6Health.stage=direct?'발렛':'외부'
 const font=new FontFace('Pretendard','url("B5/src/P.woff2") format("woff2")',{weight:'100 900',display:'swap'})
 document.fonts.add(font)
 const face=font.load().then(()=>true,()=>false)
 await Loader18.run(direct?'발렛':'외부',['grounds','building','plaza','commons','people'])
 if(!direct){await Promise.all([vista26.load(),(async()=>{await loadArt18('street');await R19Art.open('street')})()])}
 R6Health.watch('글꼴 파일')
 if(!await face)throw Error('Pretendard 글꼴을 읽지 못했습니다. B5/src/P.woff2 파일을 확인해 주세요.')
 R6Health.watch('로고와 광고 사진')
 await boot.frame()
 await Promise.all([logoImage.decode(),onyvereImage.decode()])
 $('brand').style.backgroundImage='url('+logoImage.src+')'
 if(direct){
  finishPreview();day=0;boot.stats.directStart=performance.now()
  document.body.classList.remove('loading','preview');$('load')?.remove()
  window.quality={errors:[],full:false};R6Health.watch('발렛 주차장 연결')
  return true
 }
 R6Health.watch('건물 외벽')
 await assemble()
 R6Health.watch('정문과 지붕')
 await CINEMA.entrance()
 setDay(0);updateCamera();drawActors()
 R6Health.watch('건물 그래픽 준비')
 await boot.warm(R,S,cam)
 R6Health.watch('차와 사람 그래픽 준비')
 await boot.warm(R,D,cam)
 R6Health.watch('그림자와 화면 합성')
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
 boot.done(R);R6Health.done();R6Health.stage='지상'
 R6Health.onRestored=()=>{
  if(loadingFloor)throw Error('B5 interrupted')
  R.setRenderTarget(null);resize()
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
  if(window.B5)B5.resize()
  last=0;dirty=true
 }
 onresize=()=>{if(!innerWidth||!innerHeight)return;resize();if(!lower&&view>=0)select(view);else{dirty=true;updateCamera();if(lower)window.B5?.resize()}}
 $('load').remove();document.body.classList.remove('loading')
 return true
}
