// Test the actual shipping pose solver and its metric transforms, with the v2 gait fixture.
require('./common.cjs')(`
const solve=createRig(),m=new Float32Array(ROW),styles=new Float32Array(20)
function point(j,x=0,y=0,z=0){
 let i=j*12
 return [0,4,8].map(k=>m[i+k]*x+m[i+k+1]*y+m[i+k+2]*z+m[i+k+3])
}
function gait(abrupt){
 const random=rng32(44135),res={walkers:0,frames:0,knees:0,maxPositiveDegrees:0,positive:0,backward:0,plantSamples:0,contacts:0,peakSlipMM:0,nonfinite:0,minShoeY:1,poseTable:0,armPhaseErrors:0}
 for(let group=0;group<20;group++)for(let w=0;w<4;w++){
   let a={rx:285,ry:-20,ra:random()*6,pose:10,blend:1,walk:1}
   dress(a,'guest','',random);res.walkers++
   let pins=[null,null,null,null]
   for(let i=0;i<384;i++){
      let d=a.speed/60;a.ra+=Math.sin(i*.018+group)*.012
      if(abrupt){
        if(i%105<16)a.ra+=.093*(w%2?1:-1)
        if(i%123>=90&&i%123<108){d=0;a.walk=0}else a.walk=1
      }
      a.rx+=d*Math.sin(a.ra);a.ry+=d*Math.cos(a.ra);strideFoot(a,d)
      if(i>345){a.pose=11;a.walk=0;a.blend=clamp((i-345)/26);strideFoot(a,0)}
      solve(a,i/60,m,0,styles);res.frames++
      if(!m.every(Number.isFinite)||!styles.every(Number.isFinite))res.nonfinite++
      for(let s=0;s<2;s++){
        let base=3+s*3
        const hip=point(base),knee=point(base+1),foot=point(base+1,0,1),co=Math.cos(a.ra),si=Math.sin(a.ra)
        const f=p=>si*(p[0]-hip[0])+co*(p[2]-hip[2])
        const u=f(knee),v=knee[1]-hip[1],y=foot[1]-knee[1],z=f(foot)-u
        const bend=Math.atan2(u*y-v*z,u*z+v*y)*180/PI
        // Forward knee when hip→knee has more forward component than knee→ankle.
        res.maxPositiveDegrees=Math.max(res.maxPositiveDegrees,bend)
        if(bend>0)res.positive++
        // Same 0.005 radian tolerance as v2, signed in the opposite Y convention.
        if(bend>.005*180/PI)res.backward++
        res.knees++
        for(let h=0;h<2;h++){
           const p=point(base+2,0,0,h?.169:-.05170),b=s*2+h
           res.minShoeY=Math.min(res.minShoeY,p[1])
           if(!a.foot[s].on||Math.abs(p[1])>.00002){pins[b]=null;continue}
           if(!pins[b]){pins[b]=p;res.contacts++}
           res.plantSamples++
           res.peakSlipMM=Math.max(res.peakSlipMM,1000*Math.hypot(p[0]-pins[b][0],p[2]-pins[b][2]))
        }
      }
   }
 }
 for(let j=0;j<10;j++){
  const p=poses[j];res.poseTable++
  if(p[0][0]*(p[1][0]-p[2][0])<=0)res.armPhaseErrors++
 }
 return res
}
function handoffs(){
 let checks=0,worst=0,trayPiercing=0,traySamples=0,gap=0
 const rand=rng32(44)
 for(let i=0;i<70;i++){
   for(let job of ['pickup','bag','pay']){
     for(let s=0;s<2;s++){
       let a={rx:284,ry:s?-3.46:-4.54,ra:s?PI:0,a:s?PI:0,state:(s?'at_':'')+job,blend:1,pose:(s===1)===(job==='pay')?20:12,walk:0,handover:s?.49:.51,target:[284,-4,1.105]}
       dress(a,s?'cashier':'guest','B',rand)
       solve(a,0,m,0,styles)
       let j=job==='pay'?18:16
       let p=point(j),rise=job==='pickup'?.039:job==='bag'?.202:.038
       worst=Math.max(worst,Math.hypot(p[0]-284,p[1]-1.105-rise,p[2]+4))
       checks++
       if(job==='pickup')for(let part of [11,14]){
         let palm=point(part,0,.56,.029)
         if(palm[1]>p[1]-.0106)trayPiercing++
         gap=Math.max(gap,Math.abs(palm[1]-p[1]+.011))
         traySamples++
       }
     }
   }
 }
 return {checks,maxAnchorErrorMM:worst*1000,traySamples,trayPiercing,peakTrayGapMM:gap*1000}
}
const audit={straight:gait(false),turn:gait(true),handoff:handoffs()}
fs.writeFileSync('qa/rig.json',JSON.stringify(audit,null,2));console.log(audit)
for(let a of [audit.straight,audit.turn])if(a.backward||a.nonfinite||a.armPhaseErrors||a.peakSlipMM>20||!a.contacts)throw Error('gait failure')
if(audit.handoff.maxAnchorErrorMM>1||audit.handoff.trayPiercing)throw Error('handoff failure')
`,'body','attention','rig','render')
