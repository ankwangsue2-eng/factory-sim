/* 통행 기록은 새 장면이 그려지기 전에만 소비한다. 이동은 기존 통행 격자가 담당한다. */
;(function(G){
 const A=G.Audit36;if(!A?.on)return
 const out=[],fields=['face6','body6','stature','stride','speed','build','seed','sex','coat','top','bottom','hair','skin','tint','hasBag','wear6','carry6','style','name36','person34','identity36','party36','look34','origin37']
 const capture=a=>Object.fromEntries(fields.filter(k=>a[k]!=null).map(k=>[k,a[k]]))
 A.entry36=a=>{
  const p=capture(a);p.body6=p.skin=a.skin;p.name36=a.origin37||'street-'+a.id
  delete p.face6
  out.push(p);if(out.length>40)out.shift()
  A.emit('street-in',a,{skin:p.body6})
 }
 A.keep=(a,f,p)=>{
  if(!a.transit)return false
  const q=a.transit
  if(q.type==='main'&&f.key==='1F'&&out.length){
   const prof=out.shift();Object.assign(a,prof)
   a.wear6=prof.wear6||null;a.carry6=prof.carry6||null;a.hand6=null;a.k6=0
  }
  a.name36??=q.from+'-'+a.id
  A.emit('reenter',a,{from:q.from,port:q.port,to:f.key,body:a.body6})
  return true
 }
 A.consume=(a,f)=>{
  if(a.identity36)return
  if(f.key!=='1F'||!out.length||a.role!=='guest'||a.fam6||a.hand7||a.cart7||a.station)return
  const p=out.shift();Object.assign(a,p);a.hand6=null;a.k6=0
  A.emit('street-resume',a,{name:p.name36})
 }
 A.plans.push((k,q)=>{
  let f=q.F
  if(f.closed36)return
  if(k==='1F'){
   f.gear??=[]
   f.hosts??=[]
   f.hosts.push({kind:'guide',duty36:'고객센터',q:[280.88,15.96,2.36,-1],to:[281.44,15.4,-.78,-1],room:-9},
    {kind:'serve',duty36:'방재실 출입구',q:[269.68,-48.72,.0,-1],to:[269.68,-47.88,Math.PI,-1],room:-8})
  }
  for(const c of f.counters)if(/유모차|대여|분실물/.test(c.title)){
   c.sequence=['help'];c.loan36=true;c.food=false;c.times={...c.times,help:[6,10,15]}
  }
  for(const d of f.desks)if(k==='1F')d.service36=/화장품/.test(f.roomNames[d.room])?'색상 상담':'가방 상담'
 })
 A.loan=(a,s)=>{
   if(!s.loan36)return
   const token=s.loanNo36=(s.loanNo36||0)+1
   a.borrow36={token,desk:s.id,floor:s.f.key,issued:A.now}
   A.emit('loan-register',a,{desk:s.id,token})
 }
 A.familySpot=(f,g,w)=>{
  if(!g.plan.pram&&f.key==='6F')return [[318.96,12.32,-1.8,-1],[319.52,12.32,1,-1],[321.76,11.76,-2.55,-1]]
  if(!g.plan.pram&&f.key==='1F')return [[281.44,15.4,-.78,-1]]
  if(!g.plan.pram&&f.key==='B1')return [[328.16,-18.2,1.6,-1]]
  return []
 }
 A.atFamily=(a,f)=>{
  const g=a.fam6
  if(f.key==='6F'&&Math.hypot(a.x-319,a.y-12)<4){
    for(const child of g.kids)if(Math.hypot(child.x-a.x,child.y-a.y)<1.6&&!g.plan.hand)G.PLAY6?.start(child,'lowShelf',G.People6?.live?.sim?.clock||0)
    A.emit('playlab',a,{children:g.kids.length})
  }
 }
})(globalThis)
