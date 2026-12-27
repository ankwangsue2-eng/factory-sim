/* AN'S 36. All times are minutes from the operating day's midnight.
   The next day starts at 04:00. After midnight the cinema uses 24:00–25:41. */
;(function(G){
'use strict'
const flags=new URLSearchParams(G.location?.search||''),on=flags.get('people')==='1'
const convert=s=>{const m=/^(\d{1,2}):(\d\d)$/.exec(s||'');return m&&+m[1]<28&&+m[2]<60?(+m[1]<4?1440:0)+60*m[1]+ +m[2]:null}
const none37=[],shut37={}
let minute=convert(flags.get('at'))??[900,1110,1210][+flags.get('sky')||0]??900
const A=G.Audit36={on,flags,convert,events:[],jobs:[],plans:[],views:[],tests:[],observers:[],filters:[],openers:[],rests:[],clothes:[],moves:[],counter:[],timed:[],exits:[],seats:[],loads:[],after:[],
 get now(){return minute},get label(){const t=Math.floor(minute)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')},
 seek(t,reset=true){
  let m=typeof t==='string'?convert(t):t
  if(!Number.isFinite(m)||m<0||m>=1680)return false
  if(m<240)m+=1440
  if(reset&&G.Day33?.seek&&Math.abs(G.Day33.minute-m)>1e-7){G.Day33.seek(m);return true}
  minute=m
  if(reset&&on&&G.People6?.live){const key=G.People6.live.key;G.Life20.onFloor(key)}
  return true
 },
 emit(name,a,q){A.events.push({name,t:minute,id:a?.id,f:a?.f?.key,...q});if(A.events.length>250)A.events.shift()},
 clock(dt){
  if(!on)return
  const d=G.Day33?.minute,rate=Number(flags.get('clock36')||.12)
  const next=Number.isFinite(d)?d:minute+dt*(Number.isFinite(rate)?Math.max(0,rate):.12)
  minute=next>=1680?next-1440:next<240?next+1440:next
  if(dt>0)for(const cb of A.observers)cb(minute,dt)
 },
 hours(k,s){
  const day=G.Day33,section=day?.data?.floors[k]
  if(section?.shops.length&&!/^B[2-5]$/.test(k)){
   const keys=day.shops[k]?[k]:section.shops
   const rows=keys.flatMap(id=>day.shops[id]?.windows||[])
   if(rows.length){
    const start=Math.min(...rows.map(r=>r[0])),end=Math.max(...rows.map(r=>r[2]))
    const sale=Math.max(...rows.map(r=>r[1]))
    return [start,k==='B1'&&s?.food?Math.min(1170,sale):k==='11F'||k==='12F'?Math.min(end-30,sale):sale,end]
   }
  }
  const close=A.close?.(k)??1200
  const special=A.special?.(k,s);if(special)return special
  if(k==='B1')return [630,s?.food?1170:1200,1200]
  if(k==='7F')return [630,1230,1320]
  if(k==='16F')return s?.title==='B'?[1020,1350,1380]:s?.title==='C'?[630,1290,1320]:[630,1275,1320]
  if(k==='13F')return [630,1180,1290]
  if(k==='14F'||k==='15F')return [360,1380,1410]
  return [630,close,close]
 },
 order(f,s){
  const day=G.Day33,key=f.key==='16F'?'16'+s?.title:s?.title
  if(day?.shops?.[key]&&day.shops[key].floor===f.key)
   return day.shop(key,minute).order
  const [start,last]=A.hours(f.key,s)
  return minute>=start&&minute<last
 },
 // 문 닫은(쉬는 시간 포함) 식당·바의 네모. 주문 마감 뒤 새 주문은 order 가 따로 막음(도면 → 세계 좌표). 식당가(7층)·16층만: 공연·강좌·층 전체 구역은 자기 시간표가 따로 맡음. 1분에 한 번만 셈
 shutBoxes(key){
  if(!on||key!=='7F'&&key!=='16F')return none37
  const m=Math.floor(minute),c=shut37[key];if(c?.m===m)return c.list
  const day=G.Day33,list=[];if(day?.shops)for(const [id,regions] of G.Night36Data?.[key]?.zones||[])if(day.shops[id]&&!day.shop(id,minute).open)for(const [x,y,X,Y] of regions)list.push([260+x,18-Y,260+X,18-y])
  shut37[key]={m,list};return list
 },
 shutAt(key,x,y){for(const b of A.shutBoxes(key))if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3])return true;return false},
 entry(key,q){
  const f=q.F,h=A.hours(key),late=key==='16F'&&minute>=1320&&minute<1380
  if(on){
   // Only the night schedule is painted before opening. Preload the roster
   // for the day without exposing it, even if the floor is parked until noon.
   const waiting=!!G.Day33?.night36&&minute<630
   const out=minute>=h[2]&&minute<h[2]+24&&!late,closed=!waiting&&!(minute>=h[0]&&minute<h[2]||late||out)
   if(closed)q.guests=0
   else if(out)q.guests=Math.round(q.guests*(h[2]+24-minute)/52)
   else if(minute>=h[2]-50)q.guests=Math.round(q.guests*(.5+.5*(h[2]-minute)/50))
   else if(minute<h[0]+45)q.guests=Math.max(4,Math.round(q.guests*(minute-h[0]+4)/49))
   else if(late)q.guests=Math.min(q.guests,14)
   else if(key==='7F'&&minute>=1230)q.guests=Math.max(6,Math.round(q.guests*Math.min(.65,(1320-minute)/150)))
   else if(key==='B1'&&minute>=1170)q.guests=Math.max(6,Math.round(q.guests*(1200-minute)/45))
   if(f.upper?.performance&&key==='13F'){
    // 문화홀의 별도 공연 여정이 선점한 곳에 층 손님을 또 배정하지 않는다.
    // 층을 열 때 받은 사본에만 표시한다. 객석 배치와 앉는 동작은 그대로다.
    const guests=G.Day33?.night362?.screen?.rows?.filter(r=>r.floor==='13F'&&r.role==='guest'&&r.chair)
    let o=f.upper.performance
    if(guests?.length)for(const i of o.audience){
     const p=f.rests[i]
     if(guests.some(({chair:c})=>Math.hypot(c[1]-p[0],c[2]-p[1])<.2))p.off6=1
    }
    const d=G.Day33,scale=d?.data?.seconds?d.data.seconds/1440:1/.12
    const windows=d?.shops?.show?.windows||[[1140,1170,1290]]
    // All times below are seconds since this floor was first opened. When a
    // parked simulation catches up, both matinee and evening sessions survive.
    const origin=waiting?630:minute
    o.schedule37=windows.map(([entry,b,end])=>({entry:(entry-origin)*scale,begin:(b-origin)*scale,end:(end-origin)*scale}))
    const live=o.schedule37.find(v=>v.entry<=0&&v.end>0)
    const slot=live||o.schedule37.find(v=>v.entry>0)||o.schedule37.at(-1)
    o.begin=slot.begin;o.end=slot.end;o.period=1440*scale
    o.live=!!live
   }
   if(closed)f.closed36=true
   // 문 닫은 가게 몫의 손님은 부르지 않음(복도에 몰리지 않게)
   else{const spots=[...f.seats||[],...f.rests||[]],n=spots.filter(v=>A.shutAt(key,v[0],v[1])).length;if(n)q.guests=Math.max(4,Math.round(q.guests*(1-.8*n/spots.length)))}
   for(const fn of A.plans)fn(key,q)
  }
  return q
 },
 groups(f,n,old){
  if(!on)return old
  if(f.p.upper?.staffOnly||f.p.closed36||n<6)return 0
  return old||Math.max(2,Math.round(n*(f.p.retail?.18:.13)))
 },
 // 닫기 50분 전부터 새 손님이 안 들어와 저절로 줄어듦
 late(f){const h=A.hours(f.key);return on&&minute>=h[2]-50&&minute<h[2]},
 leave(f){return on&&(minute>=A.hours(f.key)[2]-8||minute<A.hours(f.key)[0])&&!(f.key==='16F'&&minute<1380)},
 visible(a,k){
  if(!on)return true
  if(a.f?.p.closed36&&a.role!=='guest'&&!['patrol','employee'].includes(a.role)&&!a.night36)return false
  for(const fn of A.filters)if(fn(a,k)===false)return false
  return true
 },
 center(f,world,T){
  if(!on||!world)return
  if(f>3){for(const fn of A.seats)fn(f,world,T);return}
  const filled=[],routes=world.people
  // Clear every normal approach segment and occupied seat on the actual cinema plan.
  const paths=routes.flatMap(r=>r.steps).filter(q=>q.p&&q.q)
  function clear(x,y,h){
   for(const s of paths){
    const [a,b,c]=s.p,[u,v,z]=s.q
    if(h>Math.max(c,z)+1.75||h<Math.min(c,z)-1.75||x<Math.min(a,u)-.54||x>Math.max(a,u)+.54||y<Math.min(b,v)-.54||y>Math.max(b,v)+.54)continue
    const l=u-a,r=v-b,t=Math.min(1,Math.max(0,((x-a)*l+(y-b)*r)/(l*l+r*r||1)))
    if((x-a-t*l)**2+(y-b-t*r)**2<.54**2)return false
   }return true
  }
  for(const [i,hall] of T.H.halls.entries()){
   const g=i+1,face=g===4?T.N:T.W
   let n=0
   const chairs=hall.rows.flat().slice().sort((a,b)=>(a[4]*31+a[0]*71)%109-(b[4]*31+b[0]*71)%109)
   for(const seat of chairs){
    const [row,X,Y,h,j]=seat,x=X-(g===4?0:.049),y=Y+(g===4?.044:0)
    if(!clear(x,y,h))continue
    const r=new T.Route(5000+500*g+row*24+j,'guest',[x,y,h],g)
    r.seatH=.475;r.chair=seat;r.sitting36=true
    const p=(j*5+row*3)%11
    for(let k=0;k<10;k++)r.stay(18+p,'watch',face).stay(2.2,p%3?'watch':'laugh',face).stay(39.8-p,'watch',face)
    routes.push(r.stamp());n++
    if(n>=Math.ceil(chairs.length*.54))break
   }
   filled.push(n)
  }
  world.seated36=filled
 },
 centerList(f,w,t,list){
  if(!on)return list
  if(f<4){
   if(minute<(A.firstFilm??600)||minute>=(G.Home38?.movie?1550:1541))return []
   return list
  }
  return A.gardenHours&&!A.gardenHours(f)?[]:list
 }
}
})(globalThis)
