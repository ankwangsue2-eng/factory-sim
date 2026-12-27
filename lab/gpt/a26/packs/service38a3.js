// ci/30 · All distances are metres. Time is Day33 business minutes.
// Paths are shared in both directions. Stairs retain the Stair1910 step heights.
;(function(G){
'use strict'
const D=G.Service38A3Data,enabled=!!D&&new URLSearchParams(G.location?.search||'').get('audit38a3')!=='0'
const {abs,hypot,min,max,atan2}=Math,cap=x=>min(1,max(x,0)),mix=(a,b,u)=>a+(b-a)*cap(u)
if(!enabled){G.Service38A3={enabled:false};return}
const H=Object.fromEntries(D.levels.map((k,i)=>[k,D.h[i]]))
const gateSet=new Map,live=new WeakMap,active=new Map
const triggers=(k,x,z)=>gateSet.get(k)?.some(g=>hypot(g[1]-x,g[2]-z)<.095)
for(const r of Object.values(D.routes)){
 let len=0,last
 r.axis=r.p.map(p=>{
  if(last)len+=hypot(p[0]-last[0],p[1]-last[1],r.f?0:H[p[2]]+p[3]-H[last[2]]-last[3])
  last=p;return len
 })
 r.d=len
 for(const g of r.g){
  const k=r.f||g[4]
  if(!gateSet.has(k))gateSet.set(k,[])
  if(!triggers(k,g[1],g[2]))gateSet.get(k).push(g)
 }
}
function chain(ids){
 let d=0
 const paths=ids.map(n=>{const r=D.routes[n],s=d;d+=r.d;return {s,r}})
 const last=paths.at(-1).r
 return {paths,d,k:last.f||last.p.at(-1)[2],end:last.p.at(-1)}
}
const serviceTime=m=>m>=240&&m<300?m+1440:m
for(const j of D.jobs){
 j.left=chain(j.u);j.right=chain(j.v)
}
function at(ch,s,rev,request){
 s=min(ch.d,max(0,s))
 const part=ch.paths.find(t=>t.s+t.r.d>=s)||ch.paths.at(-1),r=part.r
 let d=s-part.s,hold=false
 if(request)for(const [gx,x,z,w,fl]of r.g){
  const delta=(gx-d)*(rev?-1:1)
  if(abs(delta)>1.75)continue
  const asked=cap((1.75-abs(delta))/.91)
  if(request(r.f||fl,x,z,w,asked)<.97&&delta>=0&&delta<.60){
   d=min(r.d,max(0,gx+(rev?.6:-.6)));hold=true
  }
 }
 let i=0
 while(i<r.p.length-2&&r.axis[i+1]<d)i++
 const p=r.p[i],q=r.p[i+1]||p,k=r.f||p[2],u=(d-r.axis[i])/((r.axis[i+1]-r.axis[i])||1)
 return {k,x:mix(p[0],q[0],u),z:mix(p[1],q[1],u),yaw:atan2(q[0]-p[0],q[1]-p[1])+(rev?Math.PI:0),
  lift:r.f?0:mix(p[3],H[q[2]]+q[3]-H[k],u),walk:!hold,act:hold?'card':r.f?'staffWalk':'stair'}
}
function point(j,m,request){
 if(G.People40)m=G.People40.pulse(j,m)
 const {left:l,right:r,ride}=j
 const split=j.a+(j.b-j.a)*l.d/(l.d+r.d||1)
 const a=ride?ride[0]:split,b=ride?ride[1]:split
 if(m<=a)return at(l,l.d*cap((m-j.a)/(a-j.a||1)),false,request)
 if(m>=b)return at(r,r.d*cap((j.b-m)/(j.b-b||1)),true,request)
 const entry=m<a+.13,exit=m>=b-.13
 if(!entry&&!exit)return {k:null,act:'riding',car:j.c}
 const ch=entry?l:r,k=ch.k,left=j.c==='W',n=ride[2],p=ch.end
 const x=(left?266.025:333.975)+(n%3-1)*.55,z=-40.3+(n<3?.35:-.35)
 const door=k==='B1'?[left?264.05:335.95,-40.3]:[left?267.05:332.95,-41.6]
 const q=cap(((entry?m-a:b-m)-.033)/.065)*2
 const p0=q<1?p:door,p1=q<1?door:[x,z],t=q<1?q:q-1
 return {k,x:mix(p0[0],p1[0],t),z:mix(p0[1],p1[1],t),yaw:atan2(p1[0]-p0[0],p1[1]-p0[1])+(entry?0:Math.PI),walk:q>0&&q<2,act:entry?'board':'alight'}
}
function elevator(car,id,k,floor,m){
 if(!/^[WE]3\.직원 EV$/.test(id)||H[k]==null)return false
 m=serviceTime(m)
 const bank=D.cars[id[0]]
 let i=0,b=bank.length
 while(i<b){const u=(i+b)>>1;if(bank[u].a<=m)i=u+1;else b=u}
 const prev=bank[i-1],next=bank[i]
 let y=0,open=0
 if(prev&&m<=prev.b){
  const {a,b,u,v}=prev
  const d=min(m-a,b-m),t=cap((m-a-.13)/(b-a-.26))
  open=cap(min(d,.13-d)/.03)
  y=m<=a+.13?H[u]:m>=b-.13?H[v]:mix(H[u],H[v],t*t*(3-2*t))
 }else{
  const u=prev?.v||next.u,v=next?.u||u
  y=mix(H[u],H[v],prev&&next?(m-prev.b)/max(.0001,next.a-prev.b):1)
 }
 car.h=floor+(y-H[k]);car.open=open;return true
}
// Keep the original leaf meshes, trim, grips and card reader. Cart34 may own a matching leaf.
function card(C,f,x,y,a,children,existing){
 const k=f+'F',X=260+x,Z=18-y,g=gateSet.get(k)?.find(q=>hypot(q[1]-X,q[2]-Z)<.095)
 if(!g)return
 let list=live.get(C)
 if(!list)live.set(C,list=[])
 if(existing){list.push(existing);return}
 const w=g[3],u=Math.cos(a),v=-Math.sin(a),parts=[]
 for(const m of children){
  if(!m.isMesh||!m.userData.block)continue
  const ox=m.position.x,oz=m.position.z,dx=ox-x,dz=oz+y
  if(abs(dx*u+dz*v)>=w*.5-.04||abs(dz*u-dx*v)>.12||m.scale.x>w-.002||m.scale.y<.1&&m.scale.x<w*.5)continue
  m.userData.live11=true;parts.push({m,ox,oz})
 }
 if(!parts.length)return
 list.push({x:X,z:Z,open:0,setOpen(n){
  this.open=n
  for(const {m,ox,oz}of parts){
   m.position.x=ox+(w+.05)*u*n;m.position.z=oz+(w+.05)*v*n
   m.updateMatrix();m.userData.rewrite?.()
  }
 }})
}
let lastFloor='',lastMinute=0
const diag={missing:new Set,blocked:0},wait=new Map,history=new Map
// A blocked crossing keeps its own clock. A later frame must never put the actor on the far side.
function tracked(j,m,request){
 const t=wait.get(j.i),u=t?min(m,t.m):m
 const prev=history.get(j.i)
 history.set(j.i,m)
 // Substep short frame gaps too, before the actor can cross the door plane.
 if(!t&&prev!=null&&prev<u){
  for(let time=prev+.0018;time<u;time+=.0018){
   const probe=point(j,time,request)
   if(probe.act==='card'){wait.set(j.i,{m:time,last:m});return probe}
  }
 }
 let q=point(j,u,request)
 if(q.act==='card'||t){
  let next=u
  if(q.act!=='card'){
   next=min(m,u+min(.0025,max(0,m-t.last)))
   q=point(j,next,request)
  }
  wait.set(j.i,{m:next,last:m})
 }
 return q
}
function collect(k,m,out,C){
 m=serviceTime(m)
 if(k!==lastFloor||m<lastMinute||m>lastMinute+.6)release()
 lastFloor=k;lastMinute=m
 const list=live.get(C)||[],ask=new Map,ids=new Set
 const request=(fl,x,z,w,t)=>{
  if(fl!==k)return 1
  const key=fl+'/'+x+'/'+z
  let d=list.find(d=>hypot(d.x-x,d.z-z)<.1)
  const same=d=>typeof d.setOpen==='function'&&[hypot(d.x-x,(d.z??d.y)-z),hypot(260+d.x-x,18-d.y-z),hypot(d.X-x,d.Z-z)].some(v=>v<.15)
  d=d||C?.doors?.find(same)||(k==='B1'&&G.Unit21?.doors?.find(same))||C?.unit21?.doors?.find(same)||G.PARKING?.floor?.C?.unit21?.doors?.find(same)||G.PARKING?.doors?.find(same)
  if(d?.kind==='open'||d?.kind==='wc')return 1
  if(!d){diag.missing.add(key);return 0}
  const last=active.get(d)
  const base=ask.get(d)?.base??(last&&abs(d.open-last.value)<.001?last.base:d.open||0)
  const value=max(base,t,ask.get(d)?.value||0)
  if(abs((d.open||0)-value)>.0001)d.setOpen(value)
  ask.set(d,{value,base})
  return d.open??d.value??0
 }
 for(const j of D.jobs){
  if(m<j.a||m>=j.b&&!wait.has(j.i)||ids.has(j.id))continue
  ids.add(j.id)
  const q=tracked(j,m,request)
  if(wait.get(j.i)?.m>=j.b){wait.delete(j.i);continue}
  if(q.k!==k)continue
  if(q.act==='card')diag.blocked++
  out.push({...q,staff:true,body:D.seats[j.id],id:900000+j.id,staffTrip:j.i})
 }
 for(const [d,s]of active)if(!ask.has(d)&&abs(d.open-s.value)<.001){d.setOpen(s.base);d.release?.()}
 active.clear();for(const [d,s]of ask)active.set(d,s)
 return ids
}
function release(){
 wait.clear();history.clear()
 for(const [d,s]of active)if(abs(d.open-s.value)<.001){d.setOpen(s.base);d.release?.()}
 active.clear()
}
G.Service38A3={enabled,point,collect,elevator,card,release,diag,post:id=>D.posts[id],jobs:D.jobs}
})(globalThis)
