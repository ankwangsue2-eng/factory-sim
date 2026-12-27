// R11 uses game coordinates and text. A table record describes a wall point
// rounded to 1 cm. Its protection rectangle stores the exact face (+45 mm).
const DirectionBoards=(()=>{
 const table=__EXIT_ROWS__
 const rows=table[LEVEL],name='출구방향표지'
 const refs=PRINT.protect.filter(p=>p.n===name)
 const tips=[]
 if(JSON.stringify(rows)!==JSON.stringify(PRINT.exitDir||[])||refs.length!==rows.length)throw Error('출구방향표지 자료 불일치')
 function place({A,plate,face,V3,LABELS,RSIGN,watt,mark}){
  for(const [i,r] of rows.entries()){
   const {w,h,y,fx:nx,fz:nz,arrow}=r,doc=refs[i]
   const ux=nz,uz=-nx,x=doc.x-nx*.045,z=doc.z-nz*.045
   if(Math.hypot(x-r.x,z-r.z)>.0051||Math.hypot(nx,nz)!==1||
      w!==2.7||h!==.9||y!==2.2||!['left','right'].includes(arrow))throw Error(LEVEL+' 출구방향표지 '+i)
   const side=arrow==='right'?1:-1
   const px=x+nx*.045,pz=z+nz*.045
   const panel=(depth,width,height,c)=>plate(A.solid,x+nx*(depth-.01),y,z+nz*(depth-.01),nx,nz,width,height,.02,c)
   panel(.03,w,h,'#C9AE7C');panel(.04,w-.046,h-.046,'#17191C')
   // Keep the trim and the white shaft within the plate's outline.
   const v=(u,t)=>V3(px+ux*side*u,y+t,pz+uz*side*u)
   const quad=(a,b,c,d)=>face(A.glow,[a,b,c,d],[nx,0,nz],'#ffffff')
   quad(v(.38,-.05),v(1.045,-.05),v(1.045,.05),v(.38,.05))
   for(const s of [1,-1])quad(v(1.125,0),v(.852,.264*s),v(.779,.191*s),v(.977,0))
   const lx=px-ux*side*.22,lz=pz-uz*side*.22
   LABELS.push({t:'출 구',x:lx,z:lz,y:y+.1,w:2.4,kind:'wall',nx,nz,fg:'#ffffff'})
   LABELS.push({t:'EXIT · 出口',x:lx,z:lz,y:y-.25,w:1.5,kind:'wall',nx,nz,fg:'#C9AE7C'})
   watt(name,x,z,ux,uz,w/2);mark(name,x,y,z,nx,nz)
   RSIGN.push({n:name,x:px,z:pz,fx:nx,fz:nz,w,h,y,kind:'direction'})
   tips.push([px+ux*side*1.125,y,pz+uz*side*1.125])
  }
 }
 function fit(){
  const q=window.b5Quality,count=rows.length,errors=[],report=q.exitBoards={
   state:count?'반영':'a10 유지',rows,count,errors,arrowTips:tips,
   left:rows.filter(r=>r.arrow==='left').length,right:rows.filter(r=>r.arrow==='right').length}
  if(count!==({B2:5,B3:0,B4:13,B5:0})[LEVEL]||tips.length!==count)errors.push('출구방향표지 수량')
  const walls=SPEC.walls
  for(const [i,{x,z,y,fx,fz,w,h,arrow}] of rows.entries()){
   // Light-wall direction boards stay attached during FLOORVIEW transitions.
   if(!FLOORVIEW.wallAt(game.fvw,x,y,z,DEPT_BUILD.WALLH))errors.push('출구판 벽면 '+i)
   // Check an unobstructed line towards the aisle at three positions.
   for(const u of [-.48,0,.48])for(const wall of walls){
    const {cx,cz,dx,dz,length_m,thick_m}=wall
    const X=x+fz*w*u-cx,Z=z-fx*w*u-cz
    const spans=[[X*dx+Z*dz,fx*dx+fz*dz,length_m/2],
                 [-X*dz+Z*dx,-fx*dz+fz*dx,thick_m/2]]
    let lo=.08,hi=3
    for(const [a,b,t] of spans){
     if(Math.abs(b)<1e-8){if(Math.abs(a)>t)hi=-1;continue}
     const l=(-t-a)/b,r=(t-a)/b
     lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r))
    }
    if(lo<hi)errors.push('출구판 앞 가림 '+i+'/'+u)
   }
  }
  report.pass=errors.length===0
  q.errors.push(...errors);q.pass=q.pass&&report.pass
 }
 return {place,fit}
})()
