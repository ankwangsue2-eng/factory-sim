;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const days=C.shops=[{"floor":"B1","name":"푸른장 마켓","id":"B1","kind":"retail","windows":[[630,1200,1200]]},{"floor":"1F","name":"1F 매장","id":"1F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"2F","name":"2F 매장","id":"2F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"3F","name":"3F 매장","id":"3F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"4F","name":"4F 매장","id":"4F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"5F","name":"5F 매장","id":"5F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"6F","name":"6F 매장","id":"6F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"8F","name":"8F 매장","id":"8F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"9F","name":"9F 매장","id":"9F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"10F","name":"10F 매장","id":"10F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"11F","name":"11F 매장","id":"11F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"12F","name":"12F 매장","id":"12F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"17F","name":"VIP 라운지","id":"17F","kind":"retail","windows":[[630,1200,1200]]},{"floor":"7F","name":"포실 디저트","id":"7F-01","kind":"dining","windows":[[630,1230,1260]]},{"floor":"7F","name":"스시 우미카제","id":"7F-02","kind":"dining","windows":[[660,870,900],[1020,1260,1320]]},{"floor":"7F","name":"운해루 딤섬","id":"7F-03","kind":"dining","windows":[[660,870,900],[1020,1245,1290]]},{"floor":"7F","name":"하루멘 라멘","id":"7F-05","kind":"dining","windows":[[630,1230,1260]]},{"floor":"7F","name":"들녘 쌈밥","id":"7F-08","kind":"dining","windows":[[660,870,900],[1020,1230,1260]]},{"floor":"7F","name":"하늘결 냉면","id":"7F-29","kind":"dining","windows":[[630,1230,1260]]},{"floor":"7F","name":"한소반 솥밥","id":"7F-32","kind":"dining","windows":[[660,870,900],[1020,1245,1290]]},{"floor":"7F","name":"참숯마루 한우","id":"7F-34","kind":"dining","windows":[[660,870,900],[1020,1260,1320]]},{"floor":"7F","name":"트라토리아 루첼로","id":"7F-35","kind":"dining","windows":[[660,870,900],[1020,1275,1320]]},{"floor":"7F","name":"숲창 카페 큰 칸","id":"7F-39","kind":"dining","windows":[[630,1290,1320]]},{"floor":"7F","name":"숲창 카페 작은 칸","id":"7F-40","kind":"dining","windows":[[630,1260,1290]]},{"floor":"B1","name":"무쇠솥 곰탕","id":"hall12","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"면가락 칼국수","id":"hall13","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"도롱 분식","id":"hall14","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"유즈나미 라멘","id":"hall15","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"붉은등 반점","id":"hall16","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"사테라 쌀국수","id":"hall17","kind":"food","windows":[[630,1170,1200]]},{"floor":"B1","name":"BUN & BRICK","id":"hall18","kind":"food","windows":[[630,1170,1200]]},{"floor":"16F","name":"전망 레스토랑","id":"16R","kind":"dining","windows":[[690,855,900],[1050,1260,1320]]},{"floor":"16F","name":"전망 카페","id":"16C","kind":"cafe","windows":[[630,1290,1320]]},{"floor":"16F","name":"전망 바","id":"16B","kind":"bar","windows":[[1020,1410,1440]]},{"floor":"13F","name":"문화센터","id":"course","kind":"course","windows":[[600,1230,1230]]},{"floor":"13F","name":"문화홀","id":"show","kind":"show","windows":[[840,855,925],[1080,1095,1180]]},{"floor":"1F","name":"영화관","id":"cinema","kind":"cinema","windows":[[540,1350,1470]]}]
const wc={"B5":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B4":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B3":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B2":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B1":[[256.38,-73.0],[262.0,-74.33],[342.43,21.0],[356.38,21.0],[271.38,-47.6],[272.82,-47.6],[328.62,-47.6],[327.18,-47.6]],"1F":[[311.3,-30.5],[315.8,-30.5],[315.0,2.9],[315.0,-2.9],[273.5,-47.6],[270.4,-47.6],[326.5,-47.6],[329.6,-47.6]],"2F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"3F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"4F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[286.5,-34.0],[284.8,-34.0]],"5F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"6F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[284.9,-34.4],[287.1,-34.4]],"7F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"8F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"9F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"10F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"11F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[272.0,-15.85],[272.0,-16.95],[328.0,-15.85],[328.0,-16.95]],"12F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"13F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"14F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"15F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"16F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"17F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]]}
// Date exceptions are shop, floor or '*' entries. An empty window list means closed.
// Undated play follows Day33's regular hours. Explicit dates enable weekend extensions.
const exceptions=new Map(),date=A.flags.get('date')||null
const norm=x=>String(x||'').replace(/[\s·_]/g,'').toLowerCase()
const byName=(key,shop)=>{
 const a=[shop?.id,shop?.title,shop?.name,shop?.shop].filter(Boolean)
 if(key==='16F')a.unshift('16'+(shop?.title||shop?.id))
 if(key==='13F'&&shop?.performance)a.unshift('show')
 const opts=days.filter(r=>r.floor===key)
 return opts.find(r=>a.some(k=>norm(k)===norm(r.id)||norm(k)===norm(r.name)))||
   opts.find(r=>a.some(k=>norm(k).length>=3&&norm(r.name).includes(norm(k))))||
   opts.find(r=>r.id===key)||null
}
C.exception=(day,id,list)=>{
 if(!/^\d{4}-\d\d-\d\d$/.test(day)||!id||!Array.isArray(list))return false
 let end=0
 for(const v of list){
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)||v[0]<end||v[0]>v[1]||v[1]>v[2]||v[2]>1680)return false
  end=v[2]
 }
 exceptions.set(day+'@'+id,list.map(x=>x.slice()));return true
}
for(const e of G.ANS_CALENDAR38||[])C.exception(e.date,e.shop,e.windows)
const hours=A.hours.bind(A)
C.windows=(key,s,when=date)=>{
 const r=byName(key,s),id=r?.id
 for(const v of new Set([s?.id,s?.title,id,key,'*']))if(v&&exceptions.has(when+'@'+v))return exceptions.get(when+'@'+v)
 let rows=G.Day33?.shops?.[id]?.windows||r?.windows
 if(!rows){
  const same=days.filter(o=>o.floor===key).flatMap(o=>o.windows)
  if(!same.length)return [hours(key,s)]
  rows=[[Math.min(...same.map(x=>x[0])),Math.max(...same.map(x=>x[1])),Math.max(...same.map(x=>x[2]))]]
 }
 const weekend=!!when&&[5,6,0].includes(new Date(when+'T12:00:00+09:00').getUTCDay())
 return rows.map(([a,b,c])=>{
  if(key==='B1'&&s?.food)b=Math.min(1170,b)
  if((key==='11F'||key==='12F')&&b===c)b-=30
  if(weekend&&/^[2-6]F$/.test(key)&&b===1200&&c===1200)b=c=1230
  return [a,b,c]
 })
}
A.hours=(key,s)=>{
 const rows=C.windows(key,s)
 if(!rows.length)return [0,0,0]
 if(s)return rows.find(x=>A.now<x[2])||rows.at(-1)
 return [rows[0][0],rows.at(-1)[1],rows.at(-1)[2]]
}
A.order=(f,s)=>C.windows(f.key,s).some(x=>A.now>=x[0]&&A.now<x[1])
// One sign-off per room and hour, following an uninterrupted 8-second visit.
for(const [k,pts]of Object.entries(wc)){
 const o=C.sites[k];if(!o||o.wc.length)continue
 pts.forEach(([x,z],i)=>o.wc.push(['p'+i,x,z,'화장실 '+(i+1)]))
}
const visits=C.inspections=new Map()
C.resetters.push(()=>visits.clear())
const key=u=>Math.floor(A.now/60)+'/'+u.id
C.inspection=(a,t,r,book)=>{
 const units=r.wc.filter(u=>u.q&&!visits.has(key(u))&&(!u.signed||u.signed<t))
 units.sort((x,y)=>(x.last||0)-(y.last||0)||Math.hypot(x.q[0]-a.x,x.q[1]-a.y)-Math.hypot(y.q[0]-a.x,y.q[1]-a.y))
 for(const u of units){
  const q=book(a,u,'wc',t)
  if(q){a.washroom36=null;return q}
 }
}
C.completeWC=(a,t,stop,u)=>{
 stop(a,'inspect36',17,8);a.duty36='mop';a.board36=true
 u.signed=t+8.5;a.wc38={u,start:t,slot:key(u)}
 return true
}
C.endWC=(a,t)=>{
 const p=a.wc38
 if(!p)return
 const {u,start,slot}=p;u.signed=0;a.wc38=null;a.board36=false
 if(t-start<7.99||Math.hypot(u.q[0]-a.x,u.q[1]-a.y)>.49||visits.has(slot))return false
 const line={id:u.id,room:u.n,at:A.now,duration:t-start,x:a.x,z:a.y,who:B.key(a)}
 visits.set(slot,line);u.last=A.now
 C.log('wc-signed',line);A.emit('wc-check38',a,line);return true
}
})(globalThis)
