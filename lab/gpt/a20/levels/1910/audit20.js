// 20. Geometry checks use physical positions, floor schedules and measured
// pedestrian cells. A changed lane layout must not inherit R19.9.1 counts.
function auditMarks(game,reference,print,mesh){
 const n=game.nav,errors=[],counts={},source=plan.park.stalls
 const eq=(x,z)=>Math.abs(x-z)<.005
 const overlap=(a,b)=>Math.min((a.w+b.w)/2-Math.abs(a.x-b.x),(a.d+b.d)/2-Math.abs(a.z-b.z))>.025
 const crosses=n.zebras.map(q=>({...q,w:Math.abs(q.ux)*q.L+Math.abs(q.uz)*q.W,d:Math.abs(q.uz)*q.L+Math.abs(q.ux)*q.W}))
 const entry=n.xwDoor||[],exception=entry.filter(q=>q.res==='예외')
 let stripes=0
 for(const [i,q] of crosses.entries()){
  if(!Number.isFinite(q.x+q.z+q.W+q.L)||q.W<1.799||q.L<2||q.L>12.11||!eq(q.sx,-q.uz)||!eq(q.sz,q.ux)||!eq(Math.hypot(q.ux,q.uz),1))errors.push('건널목 축 또는 폭 '+i)
  stripes+=Math.max(2,Math.floor(q.L/.9))
  for(const [j,r] of crosses.slice(0,i).entries()){
   if(overlap(q,r)||Math.hypot(q.x-r.x,q.z-r.z)<2.999)errors.push('건널목 중복 '+j+' '+i)
  }
 }
 for(const z of n.zebraBad||[])errors.push('건널목 장애물 '+JSON.stringify(z))
 const seen=new Set()
 if(n.stalls.length!==source.length)errors.push('주차면 수 '+n.stalls.length+' / '+source.length)
 for(const q of n.stalls){
  counts[q.t]=(counts[q.t]||0)+1
  if(seen.has(q.num))errors.push('주차 번호 중복 '+q.num)
  seen.add(q.num)
  if(!source.some(s=>s.posted===q.num&&s.t===(q.t0??q.t)))errors.push('도면 밖 주차면 '+q.num)
 }
 if(n.arrowL.length!==n.arrows.length)errors.push('화살표 수')
 for(const [i,[x,z,a,b,u,v]] of n.arrowL.entries()){
  if(!Number.isFinite(x+z+a+b+u+v)||!eq(Math.hypot(u,v),1)||!eq(n.arrows[i][0],x)||!eq(n.arrows[i][1],z))errors.push('화살표 축 '+i)
  if(crosses.some(q=>overlap(q,{x,z,w:u?2.45:.68,d:v?2.45:.68})))errors.push('화살표와 건널목 '+i)
 }
 for(const [i,q]of (n.noEntry||[]).entries())if(crosses.some(c=>overlap(c,{x:q.x,z:q.z,w:1.8,d:1.8})))errors.push('진입금지와 건널목 '+i)
 for(const q of entry)if(!['예외','건널목'].includes(q.res))errors.push('통행 검토 '+q.id)
 return {errors,stalls:n.stalls.length,classes:counts,zebras:crosses.length,stripes,arrows:n.arrowL.length,noEntry:n.noEntry.length,doorRecords:entry,exceptions:exception.length}
}
function auditSigns20(game,mesh){
 const errors=[]
 for(const [i,t]of game.labels.entries()){
  if(!Number.isFinite(t.x+t.z+t.y)||!String(t.t||'').trim())errors.push('표지 좌표·문자 '+i)
  if(t.kind==='paint'&&t.t==='진입금지'&&game.nav.zebras.some(q=>Math.abs((t.x-q.x)*q.ux+(t.z-q.z)*q.uz)<q.L/2+.46&&Math.abs((t.z-q.z)*q.ux-(t.x-q.x)*q.uz)<q.W/2+.46))errors.push('진입금지 가림 '+i)
 }
 return {errors,count:game.labels.length}
}
