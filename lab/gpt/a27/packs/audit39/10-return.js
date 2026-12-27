;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const seats=new Map(),clock=new WeakMap()
C.resetters.push(()=>seats.clear())
const attrs=['body26','face6','stature','build','look','seed','hair','wear6','tint','skin']
Q.person=(a,car,seat,inside=false)=>{
 if(!Number.isInteger(car)||car<0||!Number.isInteger(seat)||seat<0||seat>6||a.crew)return a
 let family=seats.get(car)
 if(!family)seats.set(car,family=new Map())
 let saved=family.get(seat)
 if(!saved){
  saved={};for(const key of attrs)if(a[key]!=null)saved[key]=a[key]
  family.set(seat,saved)
 }
 for(const key of attrs)if(saved[key]!=null)a[key]=saved[key]
 if(!inside){
  if(saved.carry6){a.carry6=saved.carry6;a.bag26=saved.bag26}
  if(saved.loading){a.restore39=saved.loading;delete saved.loading}
  saved.actor=a
 }
 a.carKey39=car;a.seat39=seat
 return a
}
Q.left=car=>seats.delete(car)
Q.remember=(a,t)=>{
 const s=seats.get(a.carKey39)?.get(a.seat39)
 if(!s||a!==s.actor)return
 s.carry6=a.carry6;s.bag26=a.bag26
 if(a.put26&&Number.isFinite(t))s.loading={...a.put26,car:null,elapsed:max(0,t-a.put26.t0)}
 else delete s.loading
 delete s.actor
}
Q.returnLoad=(a,car,t)=>{
 const r=a.restore39
 if(!r||a.carKey39!==car.id)return
 a.put26={...r,car,t0:t-r.elapsed};delete a.restore39
}
Q.seats=seats

})(globalThis)
