// Actual cabinet faces, with a recessed body and no floor base or sign post.
// Each record is on the finished face of a measured segment or parking pier.
function cabinets18(){
 const p=F.park.fire18
 if(!p)return
 for(const [x,z,nx,nz,column,index,hydrant] of p.points){
  if(column===2)continue // original stair-core cabinet drawn at the door
  const w=column?.38:hydrant?.68:.38,red='#A72D26',rim='#802820'
  const skin=(a,y,d,width,h,thick,color,acc=A.solid)=>
    plate(acc,x+nx*d+nz*a,y,z+nz*d-nx*a,nx,nz,width,h,thick,color)
  const title=(t,y,width)=>LABELS.push({t,x:+(x+nx*.036).toFixed(6),z:+(z+nz*.036).toFixed(6),
      y,w:width,kind:'wall',nx,nz,fg:'#ffffff',small:1})
  skin(0,.858,-.008,w,1.02,.04,rim)
  skin(0,.858,.018,w-.028,.984,.012,red)
  skin(0,1.486,.011,w,.161,.022,red)
  skin(0,1.486,.025,w-.025,.139,.006,'#B83329')
  title('소화기',1.486,w-.03)
  if(hydrant){
   skin(0,1.03,.026,w-.099,.29,.004,'#46525B')
   skin(0,.768,.027,w-.04,.013,.006,rim)
   title('소화전',1.252,w-.064)
   skin(.03,.641,.028,.069,.061,.008,'#F2E5CF')
   skin(-.064,.641,.032,.049,.049,.008,'#ed5751',A.glow)
  }else{
   skin(0,.925,.026,.132,.49,.005,'#4E4542')
   skin(0,.872,.030,.082,.306,.005,'#D25744')
   skin(0,1.067,.030,.064,.064,.005,'#D8D4C9')
  }
  skin(w*.5-.045,.568,.03,.021,.112,.013,'#CFD0CA')
 }
}
