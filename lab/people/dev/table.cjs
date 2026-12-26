const fs=require('fs'),[v='6',dur=60]=process.argv.slice(2),m=require('./load.cjs')(v),s=m.build(),solve=m.createRig()
const o=new Float32Array(m.ROW),buf=new Float32Array(20),prev=new Map(),lifts=[],knees=[],trouble=[],mouth=[],dips=[],wrists=[],hip=[],air=[],service=[],witness=[]
const point=(j,x=0,y=0,z=0)=>[0,4,8].map(k=>{let n=j*12+k;return o[n+3]+x*o[n]+y*o[n+1]+z*o[n+2]})
const distance=(a,b)=>Math.hypot(...a.map((q,i)=>q-b[i]))
const box=(a,k=1e5)=>{let t=a.sort((p,q)=>p-q);return [a.length,t[0],t[Math.floor(a.length*.5)],t[Math.floor(a.length*.95)],t.at(-1),t.filter(q=>q>k).length].map(q=>q==null?null:+q.toFixed(3))}
const knee=j=>Math.acos(Math.max(-1,Math.min(1,[1,5,9].reduce((q,k)=>q+o[j*12+k]*o[(j+1)*12+k],0)/(.432*.413*H*H))))*180/Math.PI
let H
for(let i=0;i<dur*30;i++){
 s.advance(1/30,'B1');const t=s.clock
 for(let a of s.active){
  if(a.f!==s.frames.B1||a.role!=='guest')continue
  if(a.state!=='eat'&&a.pose!==14&&!prev.has(a.id))continue
  solve(a,t,o,0,buf);H=a.stature
  const old=prev.get(a.id),left=a.due-t,kind=Math.floor(.5*buf[18])%8
  if(a.state!=='eat'){
    if(old?.eat) {
      if(a.pose===14&&old.lastKind!==1){
        const dist=[0,1].map(j=>100*distance(point(16,(j?1:-1)*.169,-.008,-.086),point(11+3*j,0,.562)))
        if(Math.min(...dist)>6.5)air.push(a.id)
      }
      lifts.push(old.height!=null?t-old.height:0)
      knees.push(old.knee);hip.push(old.hip)
      if(old.fail&&trouble.length<7)trouble.push(old.fail)
      for(let row of old.meals.values()){
        if(row.dip<99)dips.push(row.dip)
        if(row.lip<99)mouth.push(row.lip)
      }
    }
    if(a.pose===14){prev.set(a.id,{eat:false,tray:point(16)})}else prev.delete(a.id)
    continue
  }
  let b=old?.eat?old:{eat:true,meals:new Map(),tray:old?.tray}
  const p=point(16),q=point(19,0,.043),r=point(18),lip=point(2,0,.056,.102)
  let peak=Math.max(knee(3),knee(6)),Y=p[1]
  const gaps=[0,1].map(j=>100*distance(point(16,(j?1:-1)*.169,-.008,-.086),point(11+3*j,0,.562)))
  if(a.id===143&&left<2.1&&i%3===0)witness.push([t,left,Y,a.sit4,peak,gaps[0],gaps[1],kind].map(q=>+q.toFixed(3)))
  if(a.state==='eat'&&left<1.45){
    if(Y>.79&&kind===1){
      if(!b.height)b.height=t
      wrists.push(Math.max(...gaps))
      if(Math.min(...gaps)>6.5){b.fail=[a.id,t,gaps];air.push(a.id)}
    }
    if(kind!==1&&left<.4||Y>1.2&&kind!==1&&left<.4) b.empty=true
    if(left<.16&&left>.048){
      b.knee=peak;b.hip=o[7]/H
    }
  }
  const piece=a.mouth6
  if(v==='6'&&kind===6&&piece&&left>2.6&&a.sit4>.98){
   let b0=b.meals.get(piece.index)||{lip:99,dip:99}
   if(piece.lift>.965)b0.lip=Math.min(b0.lip,100*distance(r,lip))
   if(piece.scoop>.89)b0.dip=Math.min(b0.dip,100*distance(r,q))
   b.meals.set(piece.index,b0)
  }
  b.lastKind=kind;b.tray=p;prev.set(a.id,b)
 }
}
let res={ver:v,seconds:dur,fields:['samples','min','median','p95','max','over'],risingLead:box(lifts),kneeAtRise:box(knees,8),hipAtRise:box(hip),lipCM:box(mouth,3),dishCM:box(dips,5),handCM:box(wrists,6.5),floating:new Set(air).size,trouble,witness}
fs.writeFileSync('qa/table-'+v+'.json',JSON.stringify(res,null,1))
delete res.witness;delete res.trouble;console.log(res)
