// 20. Geometry checks use physical positions, floor schedules and measured
// pedestrian cells. A changed lane layout must not inherit R19.9.1 counts.
function auditMarks(game,reference,print,mesh){
 const n=game.nav,errors=[],counts={},source=plan.park.stalls
 const eq=(x,z)=>Math.abs(x-z)<.005
 const overlap=(a,b)=>Math.min((a.w+b.w)/2-Math.abs(a.x-b.x),(a.d+b.d)/2-Math.abs(a.z-b.z))>.025
 const crosses=n.zebras.map(q=>({...q,w:Math.abs(q.ux)*q.L+Math.abs(q.uz)*q.W,d:Math.abs(q.uz)*q.L+Math.abs(q.ux)*q.W}))
 const entry=n.xwDoor||[],exception=entry.filter(q=>q.res==='예외')
 const joints=plan.park.links20.cross
 if(joints.length!==n.xw.length)errors.push('모서리 누락')
 for(const [i,q] of n.xw.entries()){
  if(q.why?.startsWith('문 ')||!joints.some(c=>eq(c.x,q.x)&&eq(c.z,q.z)&&eq(c.L,q.L)&&eq(c.ux,q.ux)))errors.push('모서리 아님 '+i)
  for(let sign of [-1,1])for(let l=-.9;l<.901;l+=.05){
   let x=q.x+sign*q.ux*(q.L/2+.012)-q.uz*l,z=q.z+sign*q.uz*(q.L/2+.012)+q.ux*l
   if(!n.bandQ.some(([a,b,u,v,L,W])=>Math.abs((x-a)*u+(z-b)*v)<=L/2+.002&&Math.abs((z-b)*u-(x-a)*v)<=W/2+.002)){errors.push('끝 띠 틈 '+i);break}
  }
 }
 let stripes=0
 for(const [i,q] of crosses.entries()){
  if(!Number.isFinite(q.x+q.z+q.W+q.L)||q.W<1.799||q.L<2||q.L>12.11||!eq(q.sx,-q.uz)||!eq(q.sz,q.ux)||!eq(Math.hypot(q.ux,q.uz),1))errors.push('건널목 축 또는 폭 '+i)
  stripes+=Math.max(2,Math.round((q.L-.45)/.90)+1)
  for(const [j,r] of crosses.slice(0,i).entries()){
   if(overlap(q,r)||Math.hypot(q.x-r.x,q.z-r.z)<2.999)errors.push('건널목 중복 '+j+' '+i)
  }
 }
 for(const z of n.zebraBad||[])errors.push('건널목 장애물 '+JSON.stringify(z))
 for(const [i,c]of n.xw.entries()){
  if(c.why!=='발렛 확정'&&!c.why.startsWith('문 ')&&!c.why.startsWith('코너 '))errors.push('분류 없는 건널목 '+i)
  if(c.why.startsWith('코너 ')){
   const [x,z]=c.why.slice(3).split(',').map(Number),lines=plan.park.oneway
   const isAxis=axis=>lines.some(([p,q])=>Math.abs(p[axis]-q[axis])<.01&&Math.abs(p[axis]-[x,z][axis])<.02&&[x,z][1-axis]>=Math.min(p[1-axis],q[1-axis])-.4&&[x,z][1-axis]<=Math.max(p[1-axis],q[1-axis])+.4)
   const offset=Math.abs((x-c.x)*c.uz-(z-c.z)*c.ux)
   if(!isAxis(0)||!isAxis(1)||offset<2.349||offset>6.201||Math.abs((x-c.x)*c.ux+(z-c.z)*c.uz)>Math.min(c.L/2,2.5)+.005||Math.min(Math.abs(c.ux),Math.abs(c.uz))>.001)errors.push('교차로 코너·직각 '+i)
  }
  if(c.stop?.some(v=>v>0))errors.push('횡단보도 옆 흰 선 '+i)
  for(const q of n.xw.slice(0,i))if(Math.abs(c.ux)===Math.abs(q.ux)&&Math.abs((c.x-q.x)*q.ux+(c.z-q.z)*q.uz)<1.52&&Math.abs((c.x-q.x)*q.uz-(c.z-q.z)*q.ux)<3+(q.W+c.W)/2)errors.push('3m 이내 중복 '+i)
  if(c.why.startsWith('문 ')&&!entry.some(t=>c.why==='문 '+t.id&&c.W>=Math.max(t.w,1.8)&&Math.abs((t.p[0]-c.x)*c.uz-(t.p[1]-c.z)*c.ux)<.21&&Math.abs(c.ux*t.out[0]+c.uz*t.out[1])>.99))errors.push('문폭·방향 '+i)
 }
 if(n.F==='B2'){
  const cross=n.xw.filter(q=>q.x>303&&q.x<332&&q.z>-46&&q.z< -38)
  if(cross.length!==1||!eq(cross[0].x,310)||!eq(cross[0].z,-40.35)||!eq(cross[0].L,3.5)||!eq(cross[0].W,1.8)||cross[0].uz!==1)errors.push('발렛 횡단보도')
  const bays=plan.park.dropoff1910||plan.park.dropoff_bays
  if(bays.length!==8)errors.push('발렛 총수')
  bays.forEach(({bb:[a,b,c,d],label},i)=>{
   if(!eq(c-a,5.5)||!eq(d-b,2.5)||label!=='VALET 0'+(i+1))errors.push('발렛 규격 '+i)
   for(const {bb:[A,B,C,D]} of bays.slice(0,i))if(Math.min(c,C)-Math.max(a,A)>.001&&Math.min(d,D)-Math.max(b,B)>.001)errors.push('발렛 칸 겹침 '+i)
   for(const [x,z,u,v,L,w] of n.bandQ)if(Math.abs(x-(a+c)/2)<2.749+(Math.abs(u)*L+Math.abs(v)*w)/2&&Math.abs(z-(b+d)/2)<1.249+(Math.abs(v)*L+Math.abs(u)*w)/2)errors.push('발렛 보행띠 겹침 '+i+' '+x+','+z)
  })
 }
 const lot=plan.park.perimeter1911.lot
 const here=(x,z)=>lot.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
 for(const [x,z,u,v,L,w,,,curve] of n.bandQ){
  if(!curve&&Math.abs(w-1.8)<.01&&!here(x,z)&&[1,-1].some(s=>here(x+v*s*.97,z-u*s*.97)))errors.push('외곽 보행 띠 '+x+','+z)
 }
 for(const e of entry)if(e.bandM==null&&e.crossing==null)errors.push('문 연결 없음 '+e.id)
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
 const byType={}
 for(const t of game.labels)if(t.kind==='paint'){const k=t.t.replace(/[0-9]+/g,'#');byType[k]=(byType[k]||0)+1}
 const ref=({B2:{'VALET #':8,'S-#':34,'N-#':13,'E-#':77,'진입금지':5},B3:{'W-#':126,'E-#':93,'S-#':64,'N-#':61,경차:10,임산부:6,'@wheel':12,'@ev':18,진입금지:8},B4:{'W-#':37,'E-#':97,'S-#':64,'N-#':60,경차:10,임산부:6,'@wheel':12,'@ev':18,진입금지:8},B5:{'W-#':31,'E-#':97,'S-#':64,'N-#':61,경차:10,임산부:6,'@wheel':12,'@ev':18,VIP:6,진입금지:8}})[game.nav.F]
 for(const [k,n]of Object.entries(ref))if((byType[k]||0)<n)errors.push('a19 바닥 표시 감소 '+k)
 if(game.nav.arrows.length<(game.nav.F==='B2'?24:25))errors.push('a19 화살표 감소')
 return {errors,count:game.labels.length,paint:byType,a19:ref}
}
