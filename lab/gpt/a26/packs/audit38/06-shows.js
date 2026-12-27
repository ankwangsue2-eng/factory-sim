;(function(G){
'use strict'
const E=G.Audit38,B=G.Audit37,A=G.Audit36
if(!E)return
const {min,max,abs}=Math
B.sessions=[[1020,1105],[1120,1205],[1220,1320]]
A.firstFilm=580
E.cinema=(f,w,t,original)=>{
 if(f>3||A.now>=630||A.now<580||!w?.people||!G.Cinema6)return original
 // A complete lobby / ticket / scan / seat track, including early arrivals.
 // Only reroute booked guests, leaving the assigned employees on duty.
 const out=original.filter(v=>v.r?.role!=='guest')
 for(const r of w.people){
  if(!r.chair||r.role!=='guest'||r.sitting36)continue
  const open=B.shows[r.group-1]?.[0]?.start
  if(open==null||A.now<open-20)continue
  const settle=r.steps.find(s=>s.k==='settle')
  if(!settle)continue
  const clock=settle.b+(A.now-open)*60
  if(clock<r.steps[0].a)continue
  const o=G.Cinema6.locate(r,min(clock,settle.b+.12),w.period)
  if(!o)continue
  o.sit=['watch','settle'].includes(o.k)?1:o.k==='sit'?G.Cinema6.ease(o.u):0
  o.seatH=.475;o.level=o.h>4.9?2:1
  out.push(o)
 }
 return out
}
B.wrap(A,'centerList',(old,f,w,t,list)=>{
 const out=old(f,w,t,list)
 if(f<4)return E.cinema(f,w,t,out)
 for(const v of out)if(v.level===4&&v.k==='watch'&&v.y<14){
  v.sit=1;v.seatH=.45;v.yaw=Math.atan2(40-v.x,v.y-5)
 }
 return out
})
// Match the existing outdoor film reel, including the scheduled intervals.
// The poster remains on during the intervals and the bench routes continue.
E.showSlot=(s,minute)=>s.yard&&minute>=1020&&minute<1320&&!A.screening()?{file:'schedule',pos:0,play:false}:null
E.doorDemand=(id,people)=>{
 if(!['D2','D3'].includes(id)||!B.cinemaAccess('1F'))return 0
 const x=id==='D3'?42.95:37.05
 return people.some(o=>o.h<1&&abs(o.x-x)<1.8&&abs(o.y+10)<3.25)?1:0
}
})(globalThis)
