;(function(G){
'use strict'
const E=G.Audit38,B=G.Audit37,A=G.Audit36
if(!E)return
const {hypot,min,max,sin,cos,PI,atan2}=Math
// Night36 owns employment, breaks, meals, kitchen reservations and greeting windows.
// Reserve spare time on either side. Never move a kitchen-owned interval.
const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const mix=(a,b,u)=>a+(b-a)*min(1,max(0,u))
const segment=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),atan2(b[0]-a[0],b[1]-a[1])]
const pathAt=(p,u)=>{
 const ds=p.slice(1).map((x,j)=>dist(x,p[j]))
 let d=min(1,max(0,u))*ds.reduce((a,b)=>a+b,0)
 for(let i=0;i<ds.length;i++){if(d<=ds[i])return segment(p[i],p[i+1],d/(ds[i]||1));d-=ds[i]}
 return p.at(-1)
}
const approach=E.crewPath=(k,a,b,nav)=>{
 const n=nav||B.sim()?.frames[k]?.nav||B.identity()?.rooms.get(k)?.sim?.frames[k]?.nav
 if(!n)return null
 const r=.21,chair=a[3]??-1,last=b[3]??-1
 if(n.free(a[0],a[1],r,chair)&&n.line(a[0],a[1],b[0],b[1],r,last))return [a,b]
 const i=n.nearest(a[0],a[1],1.5,chair,r),j=n.nearest(b[0],b[1],1.5,last,r)
 if(i<0||j<0)return false
 const path=E.trace(n,[n.X[i],n.Y[i]],[n.X[j],0,n.Y[j]],-1,r)
 if(!path?.length)return false
 const pts=path.map(p=>[p[0],p[2]])
 for(let i=1;i<pts.length;i++){
  const u=pts[i-1],v=pts[i]
  if(!n.line(u[0],u[1],v[0],v[1],r))return false
 }
 return [a,...pts,b]
}
function transitPath(s,tag,k,a,b,u){
 // No untested straight line across the store. When the floor is not loaded
 // keep the native shift record; retry after its navigation data arrives.
 if(s[tag]===undefined){
  const path=approach(k,a,b)
  if(path===null)return null
  s[tag]=path
 }
 return s[tag]?pathAt(s[tag],u):null
}
// A booked employee never uses an emergency car as a way around a full bank.
// The two directions use opposite stairs. Times are absolute business minutes.
const lines=new Map()
function stairway(from,to){
 const S=G.Stair1910
 if(!S||!E.stairs)return
 const i=S.levels.indexOf(from),j=S.levels.indexOf(to),dir=Math.sign(j-i)
 if(i<0||j<0||!dir)return
 const id=from+'|'+to
 if(lines.has(id))return lines.get(id)
 const lane=dir>0?'A':'B',x=dir>0?281.2:318.8,door=[x,-47.08]
 const points=[],axis=[]
 let length=0
 function add(p){
  const q=points.at(-1)
  if(q)length+=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
  points.push(p);axis.push(length)
 }
 const land=(z,n,x0=x)=>add([x0,S.heights[n],z,'landing',S.levels[n]])
 land(door[1],i);land(-49.84,i);land(-51.54,i)
 for(let k=i;k!==j;k+=dir){
  const origin=k<5||k===5&&dir<0?min(k,k+dir):max(k,k+dir)
  const p=E.stairs(S.levels[origin],lane)
  if(!p?.length)return
  if(origin!==k)p.reverse()
  if(k!==i)land(-52.27,k,points.at(-1)[0])
  land(-52.27,k,p[0][0])
  p.forEach(add)
 }
 land(-52.16,j,points.at(-1)[0]);land(-51.52,j);land(-49.76,j);land(door[1],j)
 function read(u){
  let a=0,b=points.length-1
  const d=min(length,max(0,u*length))
  while(b>a+1){const m=(a+b)>>1;if(axis[m]>d)b=m;else a=m}
  const p=points[a],q=points[b],s=(d-axis[a])/(axis[b]-axis[a]||1)
  const k=p[4],ground=S.heights[S.levels.indexOf(k)]
  return {k,x:mix(p[0],q[0],s),z:mix(p[2],q[2],s),lift:mix(p[1],q[1],s)-ground,yaw:atan2(q[0]-p[0],q[2]-p[2])}
 }
 const t={lane,door,length,read}
 lines.set(id,t);return t
}

E.stairway=stairway
E.schedule=(day,c)=>{
 if(c.trips38||!G.Lift35||!c.roles?.length)return
 const L=day.lift35||G.Lift35.setup(day,{}),entries=new Map(),all=[],failed=[],jobs=[]
 const survey=G.Lift35.survey
 function job(r,from,to,p,q,a,b,kind){
  if(!p||!q||a>=b||from===to)return
  jobs.push({from,to,a,b,p,q,r,kind,token:'crew38/'+r.id+'/'+jobs.length})
 }
 for(const r of c.roles){
  const l=r.spans.slice().sort((a,b)=>a.a-b.a)
  // A nearby meal and break on 14F form a single stay. Allocate the gap
  // to walking across the floor, not a round trip to the employee's shop.
  const stay=z=>!!z&&(z.c==='식사'||z.c==='휴게')
  for(let i=0;i<l.length;i++){
   let z=l[i],prev=l[i-1],next=l[i+1]
   if(stay(z)&&z.k!==r.home){
    const linked=stay(prev)&&prev.k===z.k&&z.a-prev.b<36
    const onward=stay(next)&&next.k===z.k&&next.a-z.b<36
    const depart=prev&&z.a-prev.b<27,back=next&&next.a-z.b<27
    if(linked&&prev.b<z.a){
     const rec=entries.get(r.id)||[]
     rec.push({local:true,r,from:z.k,to:z.k,p:prev.p,q:z.p,a:prev.b,b:z.a,kind:'구내 이동'})
     entries.set(r.id,rec)
    }else if(!linked)job(r,depart?prev.k:r.home,z.k,depart?prev.path?.at(-1)||prev.p:r.post,z.p,max(prev?.b??r.start,z.a-18),z.a,z.c==='식사'?'식당행':'휴게실행')
    if(!onward)job(r,z.k,back?next.k:r.home,z.p,back?next.path?.[0]||next.p:r.post,z.b,min(next?.a??r.stop,z.b+18),z.c==='식사'?'식사복귀':'휴게복귀')
   }
   if(!prev||stay(z)||stay(prev))continue
   const attend=prev.c==='출입'&&z.c==='탈의'||prev.c==='탈의'&&z.c==='조회'
   if(attend||z.c==='순찰'||z.c==='교대'||prev.c==='순찰'){
    const a=prev.b-(attend?min(2,(prev.b-prev.a)*.48):0)
    const b=z.a+(attend?min(2,(z.b-z.a)*.45):0)
    job(r,prev.k,z.k,prev.path?.at(-1)||prev.p,z.path?.[0]||z.p,a,b,attend?'출근':'교대순찰')
   }
  }
 }
 // Same stops and matching clocks share a car, under Lift35 capacity.
 const groups=new Map()
 for(const j of jobs){
  const key=[j.from,j.to,Math.floor(j.a/5),j.kind].join('|')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(j)
 }
 for(const group of [...groups.values()].sort((a,b)=>a[0].a-b[0].a)){
  for(let i=0;i<group.length;i+=12){
   const list=group.slice(i,i+12),j=list[0],{from,to}=j,a=max(...list.map(x=>x.a)),b=min(...list.map(x=>x.b))
   const reserve=(role)=>{
    if(b-a<=1.4)return null
    const t=L.tx()
    const v=L.request({id:j.token,role,from,to,time:a+.7,by:b-.7,n:list.length,rate:.32,solo:false},t)
    if(v)L.commit(t)
    return v
   }
   const v=reserve('staff')
   for(const [slot,k] of list.entries()){
    const rec=entries.get(k.r.id)||[]
    if(!v&&!rec.some(p=>p.a<k.b&&p.b>k.a)){
     const stairs=stairway(from,to)
     if(stairs){
      const start={out:stairs.door},end=start
      const entry=k.a+(dist(k.p,start.out)*1.28+3)/73+slot*.024
      const exit=k.b-(dist(k.q,end.out)*1.28+3)/73
      const run=stairs.length/55
      if(exit-entry>=run){
       const begin=entry+(exit-entry-run)*.5
       const row={...k,stairs,begin,finish:begin+run,start,end}
       rec.push(row);entries.set(k.r.id,rec);all.push(row);continue
      }
     }
    }
    if(!v||rec.some(p=>p.a<k.b&&p.b>k.a)){
     failed.push({id:k.r.id,from,to,a,b,kind:k.kind,why:v?'overlap':'no staff slot'});continue
    }
    const ip=v.seat+slot,side=(ip%4-1.5)*.39,d=.4+.39*Math.floor(ip/4)
    const station=f=>{
     const [x,z,nx,nz]=survey.items[v.car].faces[f]
     return {in:[x-nx*d-nz*side,z-nz*d+nx*side],out:[x+nx*(1.2+d)-nz*side,z+nz*(1.2+d)+nx*side]}
    }
    let start=station(from),end=station(to)
    const row={...k,v,start,end}
    rec.push(row);entries.set(k.r.id,rec);all.push(row)
   }
  }
 }
 c.trips38=E.shiftReport={all,failed,jobs:jobs.length,entries}
 c.move38=(r,m,base)=>{
  const t=r.stop>=1680&&m<r.start?m+1440:m
  const s=entries.get(r.id)?.find(s=>t>=s.a&&t<s.b)
  if(!s||!base||base.owned&&base.owned!=='직원 EV')return base
  const {v,start,end}=s
  const actor={...base,body:r.body,act:'work',id:r.id+900000,c:s.kind,owned:null,night36:null,walk:true,ride38:v?.id||s.token}
  let k=s.from,p
  if(s.local){

   p=transitPath(s,'path',s.from,s.p,s.q,(t-s.a)/(s.b-s.a))
  }else if(s.stairs){
   actor.stair38=s.stairs.lane
   if(t>=s.begin&&t<s.finish)return {...actor,...s.stairs.read((t-s.begin)/(s.finish-s.begin))}
   if(t<s.begin){

    p=transitPath(s,'outPath',s.from,s.p,start.out,(t-s.a)/(s.begin-s.a))
   }else{
    k=s.to

    p=transitPath(s,'inPath',k,end.out,s.q,(t-s.finish)/(s.b-s.finish))
   }
  }else if(t<v.pick){

   p=transitPath(s,'outPath',s.from,s.p,start.out,(t-s.a)/(v.pick-s.a))
  }else if(t<v.depart)p=segment(start.out,start.in,(t-v.pick)/(v.depart-v.pick))
  else if(t<v.alight){
   k='EV';actor.owned='직원 EV';actor.walk=false
   p=segment(start.in,end.in,(t-v.depart)/(v.alight-v.depart))
  }else{
   k=s.to
   if(t<v.leave)p=segment(end.in,end.out,(t-v.alight)/(v.leave-v.alight))
   else{

    p=transitPath(s,'inPath',k,end.out,s.q,(t-v.leave)/(s.b-v.leave))
   }
  }
  if(!p)return base
  return {...actor,k,x:p[0],z:p[1],yaw:p[2]||0,lift:0}
 }
}
E.attendance=(c,frame,m)=>{
 const seen=new Set()
 for(const [k,rows] of Object.entries(frame)){
  for(let i=0;i<rows.length;i++){
   const q=rows[i]
   if(seen.has(q.id)){(c.duplicates38??=new Set).add(q.id);rows.splice(i--,1);continue}
   seen.add(q.id)
   if(q.c==='배웅'||q.c==='인사'){
    q.act='farewell';q.salute38=.5-.5*cos(2*PI*((m*4+q.id*.31)%1))
   }
  }
 }
 return frame
}
})(globalThis)
