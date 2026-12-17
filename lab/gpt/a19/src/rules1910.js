// The same clearance predicate is used by each generator and the regression suite.
// Plan units are metres. yaw = 0 points along +Z. The width follows the jamb.
;(()=>{
 const norm=(t)=>[Math.cos(t),-Math.sin(t)],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]
 const axes=a=>[norm(a),[Math.sin(a),Math.cos(a)]]
 function conflict(a,b,pad=.001){
  const A=axes(a.a||0),B=axes(b.a||0),d=[a.x-b.x,a.z-b.z]
  const span=(v,U,s)=>.5*(s.w*Math.abs(dot(v,U[0]))+s.d*Math.abs(dot(v,U[1])))
  return A.concat(B).every(v=>Math.abs(dot(v,d))+pad<span(v,A,a)+span(v,B,b))
 }
 function landing(gate,objects,depth=1.5){
  const o={...gate,d:depth*2}
  return objects.filter(v=>v.h>.025&&(v.y||0)<2&&conflict(o,v)).map(v=>v.id)
 }
 function validate({level,doors=[],fixtures=[],stairs=[],shelves=[],ads=[],forms=[],ways,halls=[],bays=[],expected=0}={}){
  const faults=[],res={level,doors:doors.length,flights:0,forms:forms.length,shelves:shelves.length,posters:ads.length,cases:bays.length}
  const check=(v,n,key)=>{if(!v)faults.push([n,key])}
  for(const gate of doors){
   check(Math.abs(gate.grade||0)<.0001&&!gate.threshold,'grade',gate.id)
   for(const id of landing(gate,fixtures,gate.depth||1.5))check(false,'clearance '+gate.id,id)
  }
  for(const p of stairs){
   check(p.clear>=1.1999&&p.hand>=1,'guard',p.id)
   for(const q of [p.up,p.down].filter(Boolean)){
    res.flights++
    check(q.dy<=.18001&&q.going>=.25999&&q.degree<=35&&q.mid<=3.00001&&q.landing>=1.1999,'stair',p.id)
   }
  }
  for(const d of bays){
   const v=d.door,P=v.wall[v.slot],Q=v.wall[v.slot+1]
   check(Math.abs(Math.hypot(P[0]-Q[0],P[1]-Q[1])-.80)<.0002,'jamb',d.id)
   check(d.open>=0&&d.open<=1&&d.leaf?.end>d.leaf?.start,'pocket',d.id)
  }
  if(expected)check(bays.length===expected,'cases',bays.length)
  if(ways){
   res.led=ways.led.length;res.stickers=ways.floor.length;res.headers=ways.boards.length;res.ev=ways.ev.length
   check(res.led===2*res.stickers,'indicators',level)
   check(ways.floor.filter(q=>q.enter).length===res.headers,'headers',level)
   for(const p of ways.floor)check(ways.led.filter(q=>q.id===p.id&&q.enter===p.enter&&Math.hypot(q.x-p.x,q.z-p.z)<2).length>=2,'entry / exit',p.id)
  }
  for(const s of shelves)check(s.items>0,'stock',s.id)
  for(const a of ads)check(a.visible>0,'sightline',a.id)
  for(const m of forms)if(m.handbag)check(m.holding,'bag',m.id)
  for(const h of halls)for(const use of ['in','out'])check(h.doors.filter(d=>d.use===use).length===1,'hall '+use,h.name)
  return {...res,faults,ok:!faults.length}
 }
 function current(){
  const model=window.B5,level=model?.level||'OUT',isGround=level==='1F',index=parseInt(level,10)-1
  const F=Number.isInteger(index)?window.sectionFloors12?.[index]:null
  const stairs=F?.cores?window.Stair1910.retail(level,F.cores):[]
  return validate({level,stairs,ways:model?.lifts18?.way1910,bays:isGround?window.Show18.bays:[],expected:isGround?15:0})
 }
 globalThis.Rules1910={conflict,landing,validate,current}
})()

