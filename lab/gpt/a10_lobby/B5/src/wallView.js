// The wall IDs, 8 bearings, hysteresis and transition all come from the game's
// FLOORVIEW. The offscreen cache needs refreshing while those uniforms move.
const wallBuilding={}
let wallState=null
function configureWalls(){
 const M=T.__deptM,materials=new Set([M.solid,M.glow,M.metal,M.mep].filter(Boolean))
 const mDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 const registered=new Set()
 let count=0,text=0
 for(const group of [S,D])group.traverse(o=>{
  if(!o.isMesh)return
  const tag=o.geometry.attributes.fvw
  if(!tag)return
  if(Array.isArray(o.material))for(const m of o.material)materials.add(m)
  if(o.castShadow){o.customDepthMaterial=mDepth;materials.add(mDepth)}
  if(o.userData.entries)text+=tag.array.reduce((n,v)=>n+!!v,0)/4
  else for(let i=0;i<tag.count;i++){
    const v=tag.getX(i)
    if(v>0){registered.add(v);count++}
  }
 })
 wallState=FLOORVIEW.walls(wallBuilding,{mats:Array.from(materials),y0:DEPT_BUILD.WALLH,far:.55})
 wallState.depth=mDepth
 const q=window.b5Quality
 const faces=game.fvw.filter(v=>v.ya==null)
 const result=q.cameraWalls={count:faces.length,lintels:game.fvw.length-faces.length,vertices:count,textQuads:text,errors:[],fullHeights:{},groups:registered.size}
 for(const [i,r] of faces.entries()){
   result.fullHeights[r.h]=(result.fullHeights[r.h]||0)+1
   const [x,z,dx,dz,len,th]=game.nav.wseg[i]
   if(!registered.has(r.v)||Math.abs(r.h-(r.v<16?plan.h:Math.min(plan.h,2.4)))>1e-6||
      [x-r.x,z-r.z,dx-r.dx,dz-r.dz,len-r.L,th-r.t].some(v=>Math.abs(v)>.00051))result.errors.push('벽 좌표 또는 방위 '+i)
 }
 if(!text||!count||faces.length!==SPEC.walls.length)result.errors.push('벽 보기 태그 누락')
 result.pass=!result.errors.length
 q.errors.push(...result.errors);q.pass=q.pass&&result.pass
 stepWalls(true)
}
const wallsInMotion=()=>!!wallState&&wallState.cur.some((v,i)=>v!==(wallState.isFar?0:wallState.tgt[i]))
function stepWalls(settle=false){
 if(!wallState)return
 const W=wallState
 if(!dirty&&!settle&&!wallsInMotion()){W.t=performance.now();return}
 updateCamera()
 const eye={position:cam.position,zoom:(innerWidth<700?68:52)/size}
 const old=W.cur.slice()
 FLOORVIEW.wallStep(wallBuilding,eye,{target})
 if(settle){
  for(let i=0;i<12;i++)W.cur[i]=W.isFar?0:W.tgt[i]
  FLOORVIEW.wallStep(wallBuilding,eye,{target})
 }
 if(W.cur.some((v,i)=>old[i]!==v)){
  dirty=true
  shadowFocus=null
 }
}
function wallInfo(){
 const w=wallState
 if(!w)return null
 return {bearing:w.q,front:w.front.slice(),far:w.isFar,scale:w.cur.slice(),goal:w.tgt.slice(),transition:wallsInMotion(),uniforms:['fvS','fvK0','fvK1'].flatMap(k=>w.U[k].value.toArray())}
}
