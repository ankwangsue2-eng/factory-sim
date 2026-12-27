;(function(G){
'use strict'
const E=G.Audit38,A=G.Audit36,B=G.Audit37
if(!E)return
const {hypot}=Math
// External ownership finishes only after insertion in the indoor spatial index.
const handed=new WeakMap()
E.passages=[]
E.front=p=>{
 const world=B.identity(),sim=B.sim()?.frames['1F']?B.sim():world?.rooms.get('1F')?.sim
 if(handed.has(p))return true
 if(!sim?.admit38){
  if(B.sim()?.frames['1F'])return false
  // The 1F owner is cold. Keep the profile and entry location until the floor boots.
  if(E.cold.length>=24)return false
  E.cold.push(p);handed.set(p,'waiting');return true
 }
 const a=sim.admit38(p)
 if(!a)return false
 handed.set(p,a)
 const room=world?.rooms.get('1F')
 if(room&&room.sim===sim){
  const r=world.add(48000000+p.id,'street38',[48000000+p.id],{},a.body6,a.stature)
  r.actor=world.tag(r,a);r.home='1F';r.staff=false;r.firstBags=0
  r.initial={face:a.face6,height:a.stature,head:a.work6};r.own=a.carry6||[]
  room.people.push(r)
 }
 const q={id:p.id,inside:a.id,body:a.body6,gap:hypot(p.x-a.rx,p.z-a.ry),angle:a.ra-p.angle,t:sim.clock}
 E.passages.push(q);if(E.passages.length>256)E.passages.shift()
 B.visit(a,'정문');A.emit('threshold38',a,q)
 return true
}
E.cold=[]
A.observers.push(()=>{
 const p=E.cold[0]
 if(!p||!B.sim()?.frames['1F'])return
 handed.delete(p)
 if(E.front(p))E.cold.shift()
})
E.port=(a,available,f)=>{
 const t=a.transit
 if(a.swap36!=null)return available.find(x=>x.id===a.swap36)
 const same=available.filter(x=>x.type===t.type)
 const port=same.find(x=>x.id===t.port)
 if(port)return port
 if(t.type!=='escalator'||f.moves.some(x=>x.id===t.port&&x.into&&x.path))return null
 // An up-only run has no return path. Its mate must be adjacent, never a random bank.
 const src=f.moves.find(x=>x.id===t.port&&x.path)?.path?.[0]
 if(!src)return null
 const dist=v=>hypot(v.path.at(-1)[0]-src[0],v.path.at(-1)[1]-src[1])
 return same.sort((a,b)=>dist(a)-dist(b)).find(x=>dist(x)<4)
}
// The whole journey is booked once by Journey33 + Lift35. Sample every member
// at the leader's clock, keeping their individual offsets, looks and receipts.
E.partyFrame=(j,id,t)=>{
 const leader=j.follow(id,t)
 if(!leader)return []
 const list=leader.party.map(i=>i===id?leader:j.follow(i,t))
 if(list.some(x=>!x||x.k!==leader.k||x.via!==leader.via))return []
 return list
}
E.member=(g,p,q)=>{
 const phase=g.track.list[q.n]
 if(phase&&phase.k===q.k&&['liftIn','lift','alight','waitLift'].includes(phase.act)){
  q.via=phase.via;q.car38=phase.via;q.dest38=phase.to
 }
 q.party38=g.members.map(u=>u.id).join('/')
 return q
}
})(globalThis)
