// Approach positions are in metres. Positive normals face a driver arriving on a one-way aisle.
const DirectionBoards=(()=>{
 const name='출구벽표지'
 const rows=(__WALL_SIGNS20__)[LEVEL]||[]
 const tips=[]
 function place({A,plate,face,V3,LABELS,RSIGN,mark,WSEG,regAt}){
  for(const r of rows){
   const {y,fx:nx,fz:nz,w,h,arrow}=r,ux=nz,uz=-nx
   const x=r.x+nx*r.faceOffset,z=r.z+nz*r.faceOffset
   // Continue the backing wall to the lintel for low parapets. No posts in the lane.
   const bottom=LEVEL==='B5'?0:1.113
   plate(A.solid,x-nx*.092,(2.786+bottom)/2,z-nz*.092,nx,nz,2.861,2.786-bottom,.15,'#A3A5A0')
   const panel=(a,b,d,c)=>plate(A.solid,x+nx*d,y,z+nz*d,nx,nz,a,b,.026,c)
   panel(w,h,0,'#C9AE7C');panel(w-.045,h-.045,.019,'#151B21')

   const side=arrow==='right'?1:-1,px=x+nx*.042,pz=z+nz*.042
   const v=(u,t)=>V3(px+ux*side*u,y+t,pz+uz*side*u)
   const add=(...p)=>{if(arrow==='up')p=p.map(([u,t])=>[.87-t*.75,(u-.79)*.75]);const a=p.map(([u,t])=>v(u,t));face(A.glow,a,[nx,0,nz],'#ffffff');face(A.glow,a.reverse(),[nx,0,nz],'#ffffff')}
   add([.43,-.051],[1.16,-.051],[1.16,.051],[.43,.051])
   for(const s of [1,-1])add([1.185,0],[.927,.243*s],[.839,.162*s],[1.029,0])
   const X=px-ux*side*.28,Z=pz-uz*side*.28
   LABELS.push({t:'출 구',x:X,z:Z,y:y+.122,w:2.14,kind:'wall',nx,nz,fg:'#ffffff'},{t:'EXIT · 出口',x:X,z:Z,y:y-.185,w:1.41,kind:'wall',nx,nz,fg:'#ECD2A8'})
   mark(name,x,y,z,nx,nz);RSIGN.push({n:name,x:px,z:pz,fx:nx,fz:nz,w,h,y,kind:'exitwall'});tips.push([px,y,pz])
  }
 }
 function fit(){
  const errors=[],records=[],q=window.b5Quality
  for(const r of [...rows,...game.nav.hangs.filter(t=>/층남은대수판|램프출입구판/.test(t.n)).map(t=>({...t,fx:t.nx,fz:t.nz}))]){
   const {x,z,y,fx,fz,w}=r
   const clear=(len,u)=>{
    const ax=x+fz*u,az=z-fx*u
    for(const b of SPEC.walls){
     const {cx,cz,dx,dz,length_m:L,thick_m:T}=b
     const X=ax-cx,Z=az-cz,U=x+len*fx-ax,V=z+len*fz-az
     let lo=(r.faceOffset||0)/len+.05/len,hi=1
     for(const [c,d,t]of [[X*dx+Z*dz,U*dx+V*dz,L/2],[-X*dz+Z*dx,-U*dz+V*dx,T/2]]){
      if(Math.abs(d)<1e-6){if(Math.abs(c)>t)hi=-1;continue}
      let a=(-t-c)/d,b=(t-c)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
     }if(hi>lo)return false
    }
    return true
   }
   const distances=[10,12,15,18,20].filter(D=>[-.4,0,.4].every(t=>clear(D,t*w)))
   records.push({x,z,fx,fz,y,kind:r.n||name,viewY:1.19,distances})
   if(!distances.length)errors.push('안내판 시야 '+[x,z])
  }
  if(rows.length!==1||tips.length!==1)errors.push('층마다 벽표지 한 개')
  for(const {x,z,fx,fz,arrow,approach:[X,Z],exitAxis:[u,v]} of rows){
   const dist=Math.hypot(X-x,Z-z)
   if(dist<10||dist>20||Math.abs((X-x)*fz-(Z-z)*fx)>.01||(X-x)*fx+(Z-z)*fz<.99*dist)errors.push('차로 정면 아님')
   if((u*fz-v*fx)*(arrow==='left'?-1:1)<.99)errors.push('출구 회전 오류')
  }
  if(tips.length!==rows.length)errors.push('표지 누락')
  q.exitBoards={rows,count:rows.length,errors,records,arrowTips:tips,pass:!errors.length}
  q.errors.push(...errors);q.pass=q.pass&&!errors.length
 }
 return {place,fit}
})()
;
