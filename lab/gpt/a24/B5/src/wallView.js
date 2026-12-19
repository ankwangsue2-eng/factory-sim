// The wall IDs, 8 bearings, hysteresis and transition all come from the game's
// FLOORVIEW. The offscreen cache needs refreshing while those uniforms move.
const view18=FLOORVIEW.section18(DEPT_BUILD.WALLH)
// B5-04 fixtures attach their materials after the main scene is packed.
const wallBuilding=view18.building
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
  for(const m of [].concat(o.material))materials.add(m)
  if(o.castShadow){o.customDepthMaterial=mDepth;materials.add(mDepth)}
  if(o.userData.entries)text+=tag.array.reduce((n,v)=>n+!!v,0)/4
  else for(let i=0;i<tag.count;i++){
    const v=tag.getX(i)
    if(v>0){registered.add(v);count++}
  }
 })
 wallState=view18.attach(materials)
 wallState.depth=mDepth
 const q=window.b5Quality
 globalThis.surveyLower195?.(LEVEL,game.fvw,S)
 const faces=game.fvw.filter(v=>v.ya==null&&!v.partition18),panels=game.fvw.filter(v=>v.partition18)
 const result=q.cameraWalls={count:faces.length,partitions:panels.length,lintels:game.fvw.length-faces.length-panels.length,vertices:count,textQuads:text,errors:[],fullHeights:{},groups:registered.size}
 for(const [i,r] of panels.entries()){
   if(!registered.has(r.v)||r.h<1.2||r.h>3.6||!(r.L>0&&r.t>0&&Math.hypot(r.dx,r.dz)===1&&Number.isFinite(r.x+r.z)))result.errors.push('가림벽 좌표 또는 방위 '+i)
 }
 for(const [i,r] of faces.entries()){
   result.fullHeights[r.h]=(result.fullHeights[r.h]||0)+1
   const segment=game.nav.wseg[i]
   if(!segment){result.errors.push('벽 기준선 누락 '+i);continue}
   const [x,z,dx,dz,len,th]=segment
   const cart=LEVEL!=='B2'&&x>=264.05&&x<=269&&z>=-47.7&&z<=-41.5&&SPEC.walls[i]?.height_m===2.7
   if(!registered.has(r.v)||Math.abs(r.h-(cart?2.7:r.v<16?plan.h:Math.min(plan.h,2.4)))>1e-6||
      [x-r.x,z-r.z,dx-r.dx,dz-r.dz,len-r.L,th-r.t].some(v=>Math.abs(v)>.00051))result.errors.push('벽 좌표 또는 방위 '+i)
 }
 if(!text||!count||faces.length!==SPEC.walls.length||faces.length!==game.nav.wseg.length)result.errors.push('벽 보기 태그 누락')
 result.pass=!result.errors.length
 q.errors.push(...result.errors);q.pass=q.pass&&result.pass
 stepWalls(true)
}
const wallsInMotion=()=>!!wallState&&view18.busy()
function stepWalls(settle=false){
 if(!wallState)return
 if(view18.update(angle,size,settle)){
  dirty=true
  shadowFocus=null
 }
}
function wallInfo(){return wallState?view18.info():null}
