;(function(G){
'use strict'
const E=G.Audit38,A=G.Audit36,B=G.Audit37
if(!E)return
const {sin,cos,hypot,atan2,PI}=Math
const room=q=>q&&hypot(q.x-268.50,q.z+47.6)<.12
E.receipts=[]
E.guard=(a,q)=>{
 if(a.f?.key!=='1F'||!a.f.cards||a.way7||a.hands7||A.drill||a.kind6!=='보안')return
 const door=a.f.cards.find(room)
 if(!door||door.user||door.busy6||a.f.nav.near(...door.stand.slice(0,2),a,.7))return
 if(a.f.incident38&&!a.f.incident38.owner||!a.scan38||A.now-a.scan38>20)return door
}
E.logged=(a,q)=>{
 if(a.f?.key!=='1F'||!room(q))return
 a.scan38=A.now
 const r=a.f.incident38
 if(r&&!r.owner){r.owner=a;r.step=1;r.serial='L'+(++B.serial);a.recover38=r}
 A.emit('security-room38',a,{door:q.i,item:r?.serial})
}
E.claims=new WeakMap()
E.registerLoss=(f,a)=>{
 if(!a||!f||a.f!==f||a.role!=='guest'||f.incident38)return false
 const ticket=Object.freeze({key:B.key(a),floor:f.key,at:A.now})
 E.claims.set(a,ticket)
 f.incident38={step:0,at:A.now,ticket}
 return true
}
B.wrap(A,'call',(old,k,key,reporter)=>{
 const ok=old(k,key)
 if(ok&&k==='found'){
  const f=B.sim()?.frames[key||G.People6?.live?.key]
  if(f?.key==='1F'&&!f.incident38){
   const who=reporter||B.sim().active.find(q=>q.f===f&&q.role==='guest'&&!q.fam6&&!q.party29&&!q.cart7&&!q.wc33&&!q.s&&!q.station&&!q.errand36)
   if(!E.registerLoss(f,who))return false
  }
 }
 return ok
})
B.wrap(A,'inspection',(old,a,t)=>{
 const f=a.f,r=f?.incident38
 if(r?.owner===a&&r.step===1&&!A.drill){
  const d=f.hosts.find(h=>h.duty36==='고객센터'&&h.agent)
  if(d&&!d.busy36&&f.nav.free(...d.to.slice(0,2),.26)&&!f.nav.near(...d.to.slice(0,2),a,.56)){
   if(hypot(a.x-d.to[0],a.y-d.to[1])>.34)return [...d.to]
   a.recover38=null;r.owner=d.agent;r.step=2;d.agent.recover38=r
   A.emit('reception38',a,{serial:r.serial})
  }
 }
 return old(a,t)
})
B.wrap(A,'nextDuty',(old,a,t,go)=>{
 const f=a.f,r=f?.incident38
 if(r?.step===2&&r.ticket===E.claims.get(a)&&r.ticket.key===B.key(a)&&!A.drill&&a.role==='guest'&&!a.s&&!a.fam6&&!a.party29&&!a.cart7&&!a.restock36&&!a.wheel36&&!a.wc33&&!a.station&&!a.errand36){
  const d=f.hosts.find(h=>h.agent===r.owner)
  if(d&&!d.busy36&&!f.nav.near(d.to[0],d.to[1],a,.56)&&f.nav.free(d.to[0],d.to[1],.27)){
   d.busy36=a;a.desk36=d;a.errand36='claim38'
   go(a,'toDuty36',d.to);return true
  }
 }
 return old(a,t,go)
})
B.wrap(A,'accept',(old,a,t,stop)=>{
 if(a.errand36!=='claim38')return old(a,t,stop)
 const f=a.f,r=f.incident38
 if(r?.owner===a.desk36.agent&&r.ticket===E.claims.get(a)&&r.ticket.key===B.key(a)&&r.step===2&&hypot(a.x-r.owner.x,a.y-r.owner.y)<1.18){
  r.owner.recover38=null;r.owner=a;r.step=3;a.recover38=r
  E.receipts.push({serial:r.serial,reporter:r.ticket.key,who:B.key(a),at:t});E.claims.delete(a)
  f.incident38=null;A.emit('claim38',a,{serial:r.serial})
 }
 stop(a,'duty36',17,4)
})
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 if(a.recover38?.owner!==a)return
 const k=j*n+11*12,x=M[k+3],y=M[k+7]-.038,z=M[k+11]
 part(x,y,z,.124,.079,.032,a.ra,0xa55a38)
 part(x,y+.008,z,.126,.012,.034,a.ra,0xf4cc83)
})
// A parked object is the same HERD6 instance used on the walk. No dummy baby.
B.wrap(B,'families',(old,f,p)=>{
 old(f,p)
 if(f.key==='B1'&&p[1]&&f.p.counters.some(v=>v.loan36&&String(v.id)==='395'))p[1].rent37=true
})
E.bay=(f,g,wide)=>{
 if(g.bay38)return g.bay38
 const till=f.p.counters.find(v=>v.loan36&&String(v.id)==='395')
 const [cx,cz]=f.key==='B1'&&till?till.queue[0]:[281.44,15.4]
 const n=f.nav,isWide=wide(),l=.39*g.lead.stature+.421
 let best=Infinity,spot=null
 for(let i=0;i<n.N;i++){
  const x=n.X[i],z=n.Y[i],d=hypot(x-cx,z-cz)
  if(d>5||d>=best||!isWide(x,z)||!n.free(x,z,.65))continue
  for(let j=0;j<8;j++){
   const a=j*PI/4,u=sin(a),v=cos(a),p=x+l*u,q=z+l*v
   if(!n.free(p,q,.61)||!n.line(x,z,p,q,.42)||!n.free(x-l*u,z-l*v,.51))continue
   if(n.near(p,q,null,.68))continue
   spot={x:p,z:q,ra:a,y:G.PEOPLE_FLOOR?.[f.key]?.ground||0,point:[x,z,a,-1],phase:'parked'}
   best=d;break
  }
 }
 return g.bay38=spot
}
E.park=g=>{
 const c=g.bay38,herd=G.PETS6
 if(!c||!herd)return
 if(!c.model||!herd.list.includes(c.model))c.model=herd.add({kind:'stroller',x:c.x,z:c.z,y:c.y,ra:c.ra})
 if(g.lead.rent37&&!g.lead.rent37.back){c.model.owner=g.lead;c.model.mode='push'}
}
B.wrap(A,'familySpot',(old,f,g,wide)=>{
 if(!g.plan.rent37||!wide||!['1F','B1'].includes(f.key))return old(f,g,wide)
 const c=E.bay(f,g,wide)
 if(!c){g.priority37=false;return []}
 const a=g.lead
 E.park(g)
 g.desk37=c.point
 g.priority37=!a.rent37||(B.sim()?.clock??0)-a.rent37.at>=30
 if(g.priority37)return [c.point]
 return []
})
B.wrap(B,'loan',(old,a,g,S,harness,wide)=>{
 const c=g.bay38
 if(!c)return old(a,g,S,harness,wide)
 const n=a.f.nav
 const limit=a.pram6&&a.rent37?1.06:.39
 if(hypot(a.x-c.point[0],a.y-c.point[1])>limit||!g.kids.every(x=>hypot(a.x-x.x,a.y-x.y)<1.95))return
 E.park(g)
 if(a.pram6&&a.rent37&&S.time-a.rent37.at>=30){
  const k=a.pram6,x=k.head.x,z=k.head.y
  if(!n.free(x,z,.4)||hypot(x-c.x,z-c.z)>1.96)return
  n.remove(k.head);a.master=null;a.pram6=null;if(G.People40)a.route7=null;g.plan.pram=false
  B.rentals.delete(a.rent37.no);a.rent37.back=S.time
  Object.assign(c,{x,z,ra:k.ry??k.yaw,phase:'returned'})
  if(c.model)Object.assign(c.model,{x,z,ra:c.ra,mode:null,owner:null})
  g.plan.rent37=false;g.priority37=false
  B.visit(a,'유모차 반납');return
 }
 if(a.pram6||a.rent37||B.rentals.size>=4)return
 const yaw=atan2(c.x-a.x,c.z-a.y),L=.39*a.stature+.421
 for(let r=.53;r<=L+.35;r+=.12){
  const x=a.x+sin(yaw)*r,z=a.y+cos(yaw)*r
  if(!n.free(x,z,.40)||n.near(x,z,a,.53))return
 }
 g.plan.pram=true;g.plan.hand=null
 const r=a.rent37={no:++B.serial,at:S.time,owner:B.key(a)}
 B.rentals.set(r.no,r);c.phase='moving';harness(a,yaw);a.pram6.ry=yaw
 G.PLAY6?.stop?.(a);E.park(g);B.visit(a,'유모차 대여')
})
})(globalThis)
