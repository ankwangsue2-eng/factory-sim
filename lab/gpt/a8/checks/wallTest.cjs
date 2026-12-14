// Check the actual height uniforms used by the GPU, not just the selected camera.
module.exports=async p=>p.evaluate(async()=>{
 const old=readPose(),was=paused,t=b5Time,g=R.getContext()
 const result={level:PARKING.level,angles:[],errors:[]},check=(ok,m)=>{if(!ok)result.errors.push(m)}
 const pose=(n,h)=>[308.65,1,-10.45,Math.PI/2-n*Math.PI/4,.75,h]
 paused=true;dirty=false
 const uniforms=()=>{
  const rows=[]
  for(const pr of R.info.programs){
   const a=g.getUniformLocation(pr.program,'fvS')
   if(!a)continue
   const values=['fvS','fvK0','fvK1'].flatMap(k=>Array.from(g.getUniform(pr.program,g.getUniformLocation(pr.program,k))))
   rows.push(values)
  }
  return rows
 }
 try{
  for(let k=0;k<8;k++){
   B5.shot(pose(k,44),t)
   const u=B5.wallInfo(),sh=uniforms()
   const expect=Array.from({length:12},(_,i)=>i<4?+(Math.cos((k-2*i)*Math.PI/4)<=.5):+(Math.abs(((i-4-k+12)%8)-4)>1))
   check(u.bearing===k&&!u.far&&u.scale.every((v,i)=>v===expect[i]),'azimuth '+k)
   const programs=sh.filter(v=>v.every((x,i)=>x===expect[i])).length
   check(programs>=1,'active uniform '+k)
   result.angles.push({k,programs,front:u.front,scale:u.scale})
  }
  B5.shot(pose(7,171),t)
  let far=B5.wallInfo()
  result.far=far.scale
  check(far.far&&far.scale.every(v=>v===0)&&uniforms().some(a=>a.every(v=>v===0)),'far')
  B5.shot(pose(0,44),t)
  let start=performance.now()
  B5.pose(pose(4,44))
  B5.render(t)
  let d=B5.wallInfo()
  check(d.transition&&d.bearing===4,'rotation')
  result.mid=d.scale
  let n=0
  while(B5.wallBusy&&n++<25){await boot.frame();B5.render(t)}
  result.duration=performance.now()-start
  const end=B5.wallInfo()
  check(!end.transition&&end.scale.every((v,i)=>v===end.goal[i]),'settled')
  check(g.getError()===0,'GL')
 }finally{B5.shot(old,t);paused=was;dirty=true}
 result.pass=!result.errors.length
 return result
})
