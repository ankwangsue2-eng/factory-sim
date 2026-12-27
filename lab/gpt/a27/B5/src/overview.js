// First paint comes straight from the floor and wall tables. No fonts, images,
// lighting, shadow maps, offscreen buffers, or instanced geometry are required.
function b5Overview(){
 const pts=[],cols=[],idx=[],palette=new Map()
 function vertex(x,y,z,c,k=1){
  if(!palette.has(c))palette.set(c,new T.Color(c).convertSRGBToLinear())
  const v=palette.get(c)
  pts.push(x,y,z);cols.push(v.r*k,v.g*k,v.b*k)
 }
 function slab(x,z,dx,dz,l,w,y,h,c){
  const j=pts.length/3
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*dx*l-b*dz*w)/2,z+(a*dz*l+b*dx*w)/2])
  for(const [u,v] of corners)vertex(u,y+h,v,c)
  idx.push(j,j+1,j+2,j,j+2,j+3)
  if(!h)return
  for(const [u,v] of corners)vertex(u,y,v,c,.28)
  for(let i=0;i<4;i++){
   const a=j+i,b=j+(i+1)%4
   idx.push(a,b,b+4,a,b+4,a+4)
  }
 }
 slab(308.65,-10.45,1,0,133.42,164.02,-3.52,1.27,0x474349)
 slab(308.65,-10.45,1,0,133.1,163.7,-2.25,2.19,0xb8947c)
 slab(308.65,-10.45,1,0,132.3,162.9,-.06,.06,0x606b6a)
 for(const r of plan.rooms)if(r.c!=='parking')for(const poly of r.p){
  const [outer,...holes]=poly.map(ring=>ring.map(([x,z])=>new T.Vector2(x,z)))
  const j=pts.length/3
  for(const tri of T.ShapeUtils.triangulateShape(outer,holes))for(const i of tri)idx.push(i+j)
  for(const ring of [outer,...holes])for(const v of ring)vertex(v.x,.009,v.y,r.c==='lobby'?0xe0c299:0x989c98)
 }
 for(const {x,z,L,W,ux,uz,sx,sz} of MARKS.zebras){
  const n=Math.max(2,Math.floor(L/.9))
  for(let k=0;k<n;k++){
   const u=-L/2+(k+.5)*L/n
   slab(x+ux*u,z+uz*u,sx,sz,W,.45,.014,0,0xc0c6c2)
  }
 }
 for(const [i,{face:[dx,dz],c:[x,z],depth:d,width:w,type}] of MARKS.stalls.entries()){
  const tint={'전기차':0x4d8978,'임산부':0xb48193,'장애인':0x4a728e,'경차':0xb09860}[type]
  slab(x,z,dx,dz,d-.1,w-.1,.02,0,tint||0x505b5b)
  if(i%7===1||i%5===0||d<4.45||w<2.12)continue
  const offset=type==='전기차'?.12:0
  const px=x+dx*offset,pz=z+dz*offset
  slab(px,pz,dx,dz,4.29,1.85,.025,.79,0x434a52)
  slab(px-.15*dx,pz-.15*dz,dx,dz,2.7,1.66,.815,.6,[0xe4e3df,0x2a3038,0xb0b5bb,0x999e9e,0xd7d6d2][(i*13+Math.floor(i/7))%5])
 }
 for(const {cx,cz,dx,dz,length_m:l,thick_m:w,height_m:h} of SPEC.walls)
  slab(cx,cz,dx,dz,l,w,0,h,0xd7d2c5)
 for(const ring of plan.park.cols){
  const [x,z,w,d]=dims(ring)
  slab(x,z,1,0,w,d,0,1.2,0xc3beac)
 }
 const g=new T.BufferGeometry(),s=new T.Scene()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.setIndex(idx)
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 s.add(new T.Mesh(g,m))
 return {scene:s,dispose(){g.dispose();m.dispose()}}
}
