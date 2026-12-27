;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const binSize={"1F/bins/673":[0.9,0.42,1.0],"1F/bins/678":[0.9,0.42,1.0],"1F/bins/683":[0.9,0.42,1.0],"1F/bins/688":[0.9,0.42,1.0],"2F/bins/462":[0.9,0.45,0.75],"2F/bins/473":[0.9,0.45,0.75],"2F/bins/490":[0.9,0.42,1.0],"2F/bins/496":[0.9,0.42,1.0],"2F/bins/524":[0.9,0.42,1.0],"2F/bins/531":[0.9,0.42,1.0],"2F/bins/544":[0.9,0.42,1.0],"2F/bins/557":[0.9,0.42,1.0],"2F/bins/564":[0.9,0.42,1.0],"2F/bins/571":[0.9,0.42,1.0],"3F/bins/428":[0.9,0.45,0.75],"3F/bins/439":[0.9,0.45,0.75],"3F/bins/456":[0.9,0.42,1.0],"3F/bins/462":[0.9,0.42,1.0],"3F/bins/490":[0.9,0.42,1.0],"3F/bins/497":[0.9,0.42,1.0],"3F/bins/510":[0.9,0.42,1.0],"3F/bins/523":[0.9,0.42,1.0],"3F/bins/530":[0.9,0.42,1.0],"3F/bins/537":[0.9,0.42,1.0],"4F/bins/427":[0.9,0.45,0.75],"4F/bins/438":[0.9,0.45,0.75],"4F/bins/455":[0.9,0.42,1.0],"4F/bins/461":[0.9,0.42,1.0],"4F/bins/487":[0.9,0.42,1.0],"4F/bins/491":[0.9,0.42,1.0],"4F/bins/503":[0.9,0.42,1.0],"4F/bins/513":[0.9,0.42,1.0],"4F/bins/518":[0.9,0.42,1.0],"4F/bins/525":[0.9,0.42,1.0],"5F/bins/434":[0.9,0.45,0.75],"5F/bins/445":[0.9,0.45,0.75],"5F/bins/462":[0.9,0.42,1.0],"5F/bins/468":[0.9,0.42,1.0],"5F/bins/496":[0.9,0.42,1.0],"5F/bins/500":[0.9,0.42,1.0],"5F/bins/512":[0.9,0.42,1.0],"5F/bins/520":[0.9,0.42,1.0],"5F/bins/528":[0.9,0.42,1.0],"5F/bins/535":[0.9,0.42,1.0],"5F/bins/542":[0.9,0.42,1.0],"6F/bins/267":[0.9,0.45,0.75],"6F/bins/278":[0.9,0.45,0.75],"6F/bins/324":[1.2,0.45,1.0],"6F/bins/409":[1.2,0.45,1.0],"6F/bins/436":[1.2,0.45,1.0],"6F/bins/458":[0.9,0.42,1.0],"6F/bins/464":[0.9,0.42,1.0],"6F/bins/492":[0.9,0.42,1.0],"6F/bins/496":[0.9,0.42,1.0],"6F/bins/508":[0.9,0.42,1.0],"6F/bins/516":[0.9,0.42,1.0],"6F/bins/524":[0.9,0.42,1.0],"6F/bins/531":[0.9,0.42,1.0],"6F/bins/538":[0.9,0.42,1.0],"7F/bins/502":[0.9,0.42,1.0],"7F/bins/507":[0.9,0.42,1.0],"7F/bins/534":[0.9,0.42,1.0],"7F/bins/538":[0.9,0.42,1.0],"7F/bins/551":[0.9,0.42,1.0],"7F/bins/559":[0.9,0.42,1.0],"7F/bins/566":[0.9,0.42,1.0],"7F/bins/573":[0.9,0.42,1.0],"8F/bins/332":[0.9,0.45,1.0],"8F/bins/337":[0.9,0.45,1.0],"9F/bins/267":[0.9,0.45,1.0],"9F/bins/272":[0.9,0.45,1.0],"10F/bins/218":[0.45,0.9,1.0],"10F/bins/219":[0.45,0.9,1.0],"10F/bins/223":[0.45,0.9,1.0],"10F/bins/224":[0.45,0.9,1.0],"11F/bins/0":[0.5,0.9,0.9],"11F/bins/1":[0.5,0.9,0.9],"11F/bins/10":[0.5,0.9,0.9],"11F/bins/11":[0.5,0.9,0.9],"11F/bins/18":[0.6,0.45,0.9],"11F/bins/19":[0.6,0.45,0.9],"12F/bins/0":[0.5,0.9,0.9],"12F/bins/1":[0.5,0.9,0.9],"12F/bins/10":[0.5,0.9,0.9],"12F/bins/11":[0.5,0.9,0.9],"12F/bins/18":[0.6,0.45,0.9],"12F/bins/19":[0.6,0.45,0.9],"13F/bins/270":[0.45,0.9,0.9],"13F/bins/281":[0.45,0.9,0.9],"13F/bins/284":[0.45,0.9,0.9],"13F/bins/288":[0.45,0.9,0.9],"13F/bins/292":[0.9,0.45,0.9],"13F/bins/293":[0.9,0.45,0.9],"13F/bins/297":[0.9,0.45,0.9],"13F/bins/298":[0.9,0.45,0.9],"14F/bins/313":[0.45,0.9,0.9],"14F/bins/317":[0.45,0.9,0.9],"15F/bins/68":[0.45,0.85,0.8],"15F/bins/137":[0.9,0.45,0.9],"15F/bins/138":[0.9,0.45,0.9],"15F/bins/142":[0.9,0.45,0.9],"15F/bins/143":[0.9,0.45,0.9],"15F/bins/159":[0.45,0.9,0.9],"15F/bins/164":[0.45,0.9,0.9],"15F/bins/165":[0.45,0.9,0.9],"15F/bins/170":[0.45,0.9,0.9],"16F/bins/14":[0.45,0.82,0.9],"16F/bins/46":[0.6,0.55,0.9],"16F/bins/87":[0.45,0.9,0.9],"16F/bins/92":[0.45,0.9,0.9],"16F/bins/93":[0.85,0.45,0.9],"16F/bins/96":[0.45,0.9,0.9],"16F/bins/107":[0.45,0.9,0.9],"16F/bins/112":[0.45,0.9,0.9],"16F/bins/113":[0.85,0.45,0.9],"16F/bins/116":[0.45,0.9,0.9],"B1/bins/960":[0.8,1.2,1.1],"B1/bins/961":[0.8,1.2,1.1],"B1/bins/962":[0.8,1.2,1.1],"B1/bins/963":[0.8,1.2,1.1],"B1/bins/964":[0.8,1.2,1.1],"B1/bins/965":[0.8,1.2,1.1],"B1/bins/974":[1.2,0.8,1.1],"B1/bins/975":[1.2,0.8,1.1],"B1/bins/976":[1.2,0.8,1.1],"B1/bins/977":[1.2,0.8,1.1],"B1/bins/978":[1.2,0.8,1.1],"B1/bins/979":[1.2,0.8,1.1],"B1/bins/980":[0.8,1.2,1.1],"B1/bins/981":[0.8,1.2,1.1],"B1/bins/982":[0.8,1.2,1.1],"B1/bins/983":[0.8,1.2,1.1],"B1/bins/984":[0.8,1.2,1.1],"B1/bins/985":[0.8,1.2,1.1],"B1/bins/986":[0.8,1.2,1.1],"B1/bins/987":[1.2,0.8,1.1],"B1/bins/988":[1.2,0.8,1.1],"B1/bins/989":[1.2,0.8,1.1],"B1/bins/990":[1.2,0.8,1.1],"B1/bins/991":[1.2,0.8,1.1],"B1/bins/992":[1.2,0.8,1.1],"B1/bins/993":[1.2,0.8,1.1],"B1/bins/994":[1.2,0.8,1.1],"B1/bins/995":[1.2,0.8,1.1],"B1/bins/996":[1.2,0.8,1.1],"B1/bins/997":[1.2,0.8,1.1],"B1/bins/3208":[0.9,0.42,1],"B1/bins/3214":[0.9,0.42,1]}
const capacity=Q.capacity=new Map()
for(const [key,plan]of Object.entries(C.sites))for(const bin of plan.bins){
 const [id,x,z,count,h]=bin,dimensions=binSize[key+'/bins/'+id]
 const [w,d,H]=dimensions||[.45*max(1,Math.round(count/12)),.45,h]
 // Cuboid envelope, 58 percent usable volume, one standard game parcel = four litres.
 const litres=max(1,Math.floor(w*d*H*580))
 if(!Number.isFinite(litres))continue
 bin[3]=max(1,Math.floor(litres/4))
 capacity.set(key+'/bins/'+id,{key,id,x,z,w,d,H,litres,units:bin[3],model:!!dimensions})
}
const arrived=C.arrived
C.arrived=(a,t,stop)=>{
 const old=C.freight.length
 const ok=arrived(a,t,stop)
 if(ok&&C.freight.length>old){
  const parcel=C.freight.at(-1);parcel.arrive=Infinity
  parcel.status39='sealed';parcel.accept39=A.now
  Q.routeFreight(A.now,G.Day33?.night36?.freight)
 }
 return ok
}
Q.routeFreight=(minute,night)=>{
 for(const load of C.freight){
  if(load.unloaded||!load.status39)continue
  const level=load.level
  if(level==='B1'){
   load.arrive=load.sent;load.status39='dispatch';continue
  }
  if(!night?.loads||!night.where)continue
  const trip=load.trip39||night.loads.find(o=>o.levels.includes(level)&&o.enter.end>=load.sent)
  if(!trip)continue
  load.trip39=trip
  const stage=night.where(trip,minute)
  if(load.status39!==stage)C.log('waste-stage39',{id:load.id,level,stage,minute,worker:trip.enter.worker})
  load.status39=stage;load.ride39=trip.id
  if(stage==='B1 분리 인계'&&minute>=trip.exit.end&&trip.exit.k==='B1')load.arrive=minute
 }
}
Q.receive39=(worker,x,z,m)=>{
 const dock=C.sites.B1.freight.find(r=>hypot(x-r[1],z-r[2])<2.4)
 if(!dock||!Number.isFinite(m)||worker==null)return false
 let n=0
 for(const q of C.freight){
  if(q.unloaded||q.arrive>m||!Number.isFinite(q.arrive))continue
  q.unloaded=true;q.status39='checked'
  C.yard.push({...q,received:m,dock:dock[3],byDock:worker,x,z});n++
 }
 return n
}
const shift=Q.onShift
Q.onShift=(k,m,list,context,locals,local)=>{
 shift(k,m,list,context,locals,local)
 if(k==='B1')for(const a of list)if(a.staff&&!a.walk&&(a.staffTrip||a.staffId!=null))Q.receive39(a.staffId??a.id,a.x,a.z,m)
}
A.observers.push(()=>{if(!A.drill)Q.routeFreight(A.now,G.Day33?.night36?.freight)})

})(globalThis)
