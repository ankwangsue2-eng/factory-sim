// Audit the occupied shops without overriding timers or action targets.
// time windows are expressed in world seconds. Keep a witness for each failure.
const fs=require('fs'),[version='5',floor='B1',total='90']=process.argv.slice(2)
const m=require('./load.cjs')(version),s=m.build(),solve=m.createRig(),o=new Float32Array(m.ROW),sty=new Float32Array(20)
const samples=new Map(),releases=[],chairs=[],late=[],idle=new Map(),flat=[],zombie=[],dangling=[],stand=[],chorus=[]
let cnt=0,states={},p0=0,smax=0
const deg=a=>180*a/Math.PI
function bin(arr,lo=0,hi=1000){
 if(!arr.length)return []
 let x=arr.slice().sort((a,b)=>a-b),N=x.length
 return [N,x[0],x[Math.round((N-1)*.50)],x[N-1],arr.filter(z=>z<lo-.0001||z>hi+.0001).length].map(v=>+v.toFixed(4))
}
s.advance(0,floor)
for(let i=-240;i<+total*30;i++){
 s.advance(1/30,floor)
 let now=s.clock
 for(let a of s.active){
  if(a.f!==s.frames[floor])continue
  let u=samples.get(a.id)
  if(!u||u.i!==i-1){u={};samples.set(a.id,u)}
  u.i=i
  if(!a.target&&!u.job&&!['eat','consult','line','returnWait','queue','toSeat','fitting','ready','cook'].includes(a.state)&&!u.chair){u.previous=a.state;u.cont=false;continue}
  solve(a,now,o,0,sty)
  const dx=j=>o[j*12+3]-o[3],dz=j=>o[j*12+11]-o[11]
  const f=j=>(dx(j)*Math.sin(a.ra)+dz(j)*Math.cos(a.ra))/a.stature
  const h=j=>(o[j*12+7]-o[7])/a.stature
  const pitch=deg(Math.atan2(o[13]*Math.sin(a.ra)/a.stature+o[21]*Math.cos(a.ra)/a.stature,o[17]/a.stature))
  const seated=['eat','consult'].includes(a.state)
  if(seated&&u.previous!==a.state&&i>=0&&a.since>0){
    u.chair={id:a.id,type:a.state,T:a.since,stop:a.due,front:-100,rear:-100,walkPose:u.previous}
  }
  if(u.chair){
    const c=u.chair
    if(now-c.T<1.35){
      c.front=Math.max(c.front,pitch)
      if(a.sit4>=.999&&!c.sat)c.sat=now-c.T
    }
    if(c.stop-now<1.63&&seated){
     c.rear=Math.max(c.rear,pitch)
     if(c.stop-now<1.38&&a.sit4>=.01){
      cnt++
      if(f(14)>.30&&f(11)>.30&&h(14)>.05&&h(11)>.05)zombie.push([a.id,a.state,now])
     }
     if(c.stop-now<.20&&a.sit4<.001&&!c.rose)c.rose=1.64-(c.stop-now)
    }
    if(!seated){if(!c.rose&&a.sit4<.01)c.rose=1.64-(c.stop-now);chairs.push(c);u.chair=null}
  }
  if(a.target&&a.pose!==20&&i>=0&&a.since!==u.didB){
   let k=a.state
   const serve=k==='serve',frac=serve?.81:.5
   if(!u.job||u.job.B!==a.since){
    let meet=a.since+(a.due-a.since)*frac
    u.job={k,id:a.id,B:a.since,D:a.due,meet,A:a.due-a.since,y:-2,z:-2,served:false}
   }
   if(Math.abs(now-u.job.meet)<=.09){u.job.y=Math.max(u.job.y,h(14));u.job.z=Math.max(u.job.z,f(14))}
  }
  if(u.job){
    const j=u.job
    if(now>=j.meet&&j.y>-.7){
     const reach=j.k==='at_pickup'?Math.max(h(14),h(11)):h(14)
     if(reach<=.0 || now-j.meet>.61){
       j.val=now-j.meet;j.cur=a.state
       if(j.val>.30001)late.push(j)
       releases.push(j);u.didB=j.B;u.job=null
     }
    }
  }
  if(i>=0&&a.state==='line'&&a.walk<.01){
    let q=idle.get(a.id)
    if(!q||q.at!==i-1){
     if(q&&q.n>=60)chorus.push(q)
     idle.set(a.id,q={at:i,n:0,mn:10,mx:-10})
    }
    let lateral=(Math.cos(a.ra)*(o[3]-a.rx)-Math.sin(a.ra)*(o[11]-a.ry))/a.stature
    q.mn=Math.min(q.mn,lateral);q.mx=Math.max(q.mx,lateral);q.n++;q.at=i
  }
  u.previous=a.state
 }
}
for(let q of idle.values())if(q.n>=60)chorus.push(q)
let r={version,floor,seconds:+total,stats:'N, min, median, max, outside limits',seats:chairs.length,sitting:bin(chairs.map(s=>s.sat||0),1,1.2),rising:bin(chairs.map(s=>s.rose||0),1.4,1.8),pitchIn:bin(chairs.map(s=>s.front),38,42),pitchOut:bin(chairs.map(s=>s.rear),38,42),zombie:zombie.length,zombieFrames:cnt,shiftCM:bin(chorus.map(s=>(s.mx-s.mn)*100)),release:bin(releases.map(s=>s.val),0,.30)}
for(let k of ['pay','at_bag','at_pickup','serve'])r[k]=bin(releases.filter(s=>s.k===k).map(s=>s.val),0,.30)
console.log(r);r.late=late.slice(0,4);r.suspect=chairs.filter(c=>!c.rose||c.front<37.99).slice(0,5)
fs.writeFileSync('qa/live-'+version+'-'+floor+'.json',JSON.stringify(r,null,1))
