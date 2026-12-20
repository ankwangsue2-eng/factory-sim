// B1 only. Apply to the previous survey, then retain the adjusted coordinates as the editable source.
module.exports = function marketSurvey(l){
 if(l.marketRevision==='19.11')return l
 const store=l.rooms['B1-48']
 store.p[0][0].forEach(p=>{if(p[1]===-44)p[1]=-47.6})
 store.to=['R','C'];store['넓이']=74.3
 l.rooms.C.p.push([[[297,-47.6],[303,-47.6],[303,-44],[297,-44],[297,-47.6]]])
 for(const q of l.walls)if(q[5]==='B1-48'&&q[4]===15.96){q[4]=12.36;if(q[1]===-44)q[1]=-47.6}
 for(const x of [297,300.9])l.walls.push([x,-47.6,1,0,2.1,'B1-48'])
 const north=l.doors.find(q=>q[0]==='B1-48'&&q[1]==='B1-12')
 north[0]='B1-12';north[1]='C'
 l.doors.push(['B1-48','C',300,-47.6,1,0,1.8,'staff'])
 // Full 1.8 m openings where the two marked branches meet the employee entrance and dispatch lobby.
 for(const q of l.doors)if(q.includes('B1-36')&&q[7]==='staff'){
  const [r,t,x,z,u,v]=q
  for(const w of l.walls){
   if(w[5]!=='B1-36')continue
   const [X,Z,U,V,L]=w
   if(Math.hypot(X-x,Z-z)<.55){
    w[0]=X+.4*U;w[1]=Z+.4*V;w[4]=L-.4
   }else if(Math.hypot(X+U*L-x,Z+V*L-z)<.55)w[4]=L-.4
  }
  q[6]=1.8
 }
 const yard=r=>r==='B1-25'||r==='B1-26'
 l.fixtures=l.fixtures.filter(([r,t,n,x,z])=>!(yard(r)&&(['table','chair'].includes(t)||n==='앉은 손님'||t==='walker'&&z>-5)||r==='B1-48'&&t==='machine'))
 const put=(r,t,n,x,z,w,d,a=0,f=0,b=1)=>l.fixtures.push([r,t,n,+x.toFixed(4),+z.toFixed(4),w,d,a,f,b])
 for(const z of [-55.55,-54.35,-53.15,-51.95])put('B1-48','handtruck','접이식 운반 대차',300,z,.64,1)
 l.light=l.light.filter(q=>q[0]!=='pend')
 // The two groups south of the lifts are offset exactly as on diagram 09.
 const rows=[[284.6,288.2,291.8,295.4,304.6,308.2,311.8,315.4]]
 rows.push(rows[0],rows[0],[308.2],[308.2],[284.6,308.2,311.8,315.4])
 let chair=0
 rows.forEach((xs,j)=>xs.forEach(x=>{
  const z=[-2.2,.7,3.6,6.5,9.4,12.3][j],r=x<300?'B1-25':'B1-26'
  l.light.push(['pend',x,z,[]])
  for(const s of [-1,1]){
   const cx=x+s*.60
   put(r,'table','4인 탁자 1.2×0.8',cx,z,1.2,.8)
   for(const u of [-.3,.3])for(const v of [-1,1]){
    put(r,'chair','의자',cx+u,z+v*.625,.43,.44,v<0?0:Math.PI)
    if((++chair*73)%240<93)put(r,'person','앉은 손님',cx+u,z+v*.625,.44,.44,0,0,0)
   }
  }
 }))
 for(const [x,z] of [[286.4,-.5],[290,2.9],[292,12.7],[293.6,-2.5],[300,3.55],[306,12.6],[306.4,-2.25],[310,3.55],[310,12.6],[313.6,-2.25],[311.8,9.35]])
   put(x<300?'B1-25':'B1-26','walker','걷는 손님',x,z,.44,.44,0,0,0)
 const ads={'05':[293.15,-47.42,0],'13':[306.85,-47.42,0],'21':[323.33,5.37,90],'12':[300,-16.1,0],'10':[272.22,-20.3,-90]}
 l.fixtures=l.fixtures.filter(([r,t])=>t!=='poster'||ads[r.slice(3)])
 for(const q of l.fixtures){
  const [r,t,n,x,z]=q,id=Number(r.slice(3))
  if(r==='B1-21'&&t==='wine'&&(x<324||z< -5.36&&x<329.5)){
   q[1]='winewindow';q[2]='와인 전면 낮은 진열대'
  }
  if(t==='poster'){const [xx,zz,angle]=ads[r.slice(3)];q[3]=xx;q[4]=zz;q[7]=angle*Math.PI/180}
  if(r==='B1-12'&&t==='partition'&&x>300){q[3]=318.86;q[5]=2.08}
  if(r==='B1-12'&&t==='cartbay'){
   if(z<-20)q[3]=x<300?280.57:319.43
   else {q[4]=-16.87;q[2]='카트 돌려놓는 곳 2.8×0.95 (9대, 출구 옆)'}
  }
  if(r==='B1-12'&&t==='basket')q[3]=x<300?280.46:319.54
  if(id>=14&&id<=18&&t==='queue')q[4]=l.fixtures.find(o=>o[0]===r&&o[1]==='counter')[4]
 }
 for(const x of [296.32,303.68])put('B1-12','basket','장바구니 탑',x,-16.78,.65,.65)
 l.marketRevision='19.11';return l
}
