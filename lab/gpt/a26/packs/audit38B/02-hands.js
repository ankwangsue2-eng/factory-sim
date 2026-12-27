;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B
if(!C)return
const {cos,sin,hypot,min,max,abs}=Math,{mix,world,local,ease,clamp}=C
const norm=v=>{let d=hypot(...v)||1;return v.map(x=>x/d)}
const watched=a=>/^(chef|cash|host|server|patrol)$/.test(a.role)||a.hands7||a.restock36||a.sale7||a.target
C.seatCost=(q,x,z)=>1.45*abs(hypot(q[0]+.387*sin(q[2])-x,q[1]+.387*cos(q[2])-z)-.59)
// Match the desk in the same oriented rectangles that buildNav uses.
// Water and rag may overhang, but the grip stays inside the rag.
C.surface38=(a)=>{
 const j=a.job,q=j?.seat
 if(!q)return null
 if(j.desk38!==undefined)return j.desk38
 const X=q[0]+.385*sin(q[2]),Z=q[1]+.385*cos(q[2])
 let best=.14,box=null
 for(const o of a.f?.nav?.objects||[]){
  if(o.type!=='solid'||o.u<.2||o.v<.2)continue
  const x=X-o.x,z=Z-o.y,l=o.c*x-o.s*z,b=o.s*x+o.c*z
  const d=hypot(max(0,abs(l)-o.u),max(0,abs(b)-o.v))+.002*hypot(x,z)
  if(d<best)best=d,box=o
 }
 j.desk38=box
 return box
}
C.wipeForward=(a,t)=>{
 if(a.state!=='clean'||!a.job?.seat)return 0
 if(a.f.key==='B1')return a.wipe8||0
 const u=(t-a.since)/max(.01,a.due-a.since),[x,z,r]=a.job.seat
 const d=hypot(x+.37*sin(r)-a.rx,z+.37*cos(r)-a.ry)
 return ease(u/.339)*ease((1-u)/.264)*ease((d-.71)/.23)
}
C.padCenter=(a,p,w)=>{
 const o=C.surface38(a)
 if(!o||w<=0)return p
 const x=p[0]-o.x,z=p[2]-o.y
 const u=clamp(o.c*x-o.s*z,-o.u+.065,o.u-.065)
 const v=clamp(o.s*x+o.c*z,-o.v+.065,o.v-.065)
 const X=u*o.c+v*o.s-x,Z=v*o.c-u*o.s-z,c=cos(a.ra),s=sin(a.ra)
 const dx=clamp(c*X-s*Z,-.073,.073)*w,dz=clamp(s*X+c*Z,-.051,.051)*w
 return [p[0]+c*dx+s*dz,p[1],p[2]+c*dz-s*dx]
}
C.bend=(a,t,p)=>{
 if((a.state!=='clean'||!a.job?.seat||a.f.key==='B1')&&a.state!=='serve')return p
 const u=(t-a.since)/max(.01,a.due-a.since)
 const k=ease(u/.33)*ease((1-u)/.25)
 return p*(1-k)+k*(a.state==='serve'?.615:.731+.22*C.wipeForward(a,t))
}
C.touch=(a,m,t)=>{
 const f=a.f,u=(t-a.since)/max(.01,a.due-a.since)
 const j=a.job
 if(!m&&a.state==='clean'&&j?.seat){
  const [x,z,r]=j.seat,ty=f.key==='B1'?.7425:.744
  const w=j.wipe!=null&&f.key==='B1'?a.wipe8||0:ease(u/.37)*ease((1-u)/.29)
  if(w<.001)return
  const q=.101*sin(5.1*t)
  const tx=x+.37*sin(r),tz=z+.37*cos(r)
  const l=hypot(tx-a.rx,tz-a.ry)||1,L=min(l,(f.key==='B1'?.455:.922)*a.stature)
  let p=[a.rx+(tx-a.rx)*L/l+q*cos(a.ra),ty+.019,a.ry+(tz-a.ry)*L/l-q*sin(a.ra)]
  if(f.key==='B1'&&a.reach6?.tip&&a.wipe8){
   const t0=world(a,a.reach6.tip);p[0]=t0[0];p[2]=t0[2]
  }
  return {p,dir:[0,-.9,.436],w,ty,tag:'cloth'}
 }
 if(a.state==='serve'&&a.ticket?.a?.slot?.q){
  const [x,z,r]=a.ticket.a.slot.q
  const X=x+.387*sin(r),Z=z+.387*cos(r),l=hypot(X-a.rx,Z-a.ry)||1
  const u0=ease((u-.03)/.35)*ease((.95-u)/.23)
  const span=m?.129:-.129
  const reach=min(l-.105,.428*a.stature)
  const p=[a.rx+(X-a.rx)*reach/l+span*cos(a.ra),.801,a.ry+(Z-a.ry)*reach/l-span*sin(a.ra)]
  return {p,w:u0,dir:[0,-.46,.888],tag:'course'}
 }
 return C.otherTouch?.(a,m,t,u)
}
const wrist=B.wrist
B.wrist=(a,m,w,d,socket,old,dt,t,h,exch,phase,H)=>{
 const work=C.touch(a,m,t)
 if(work){
  const {p,dir,w:k,tag}=work
  const pt=local(a,p),axis=norm(pt.map((v,i)=>v-socket[i]))
  h={tip:pt,dir:tag==='course'||tag==='cloth'?axis:norm(dir),k:clamp(k),phase:tag}
  ;(a.trace38??=[])[m]={...work,t}
 }else if(a.trace38)a.trace38[m]=null
 const prev=old.world37?.slice()
 ;[w,d]=wrist(a,m,w,d,socket,old,dt,t,h,exch,phase,H)
 const v=old.frame37
 if(v?.within&&v.goal){
  const goal=local(a,v.goal),line=norm(goal.map((v,i)=>v-socket[i]))
  const peak=ease((phase-.065)/.292)*ease((.925-phase)/.29)
  d=norm(mix(d,line,peak));w=mix(w,goal.map((v,i)=>v-d[i]*.137),peak)
 }
 const high=h?.phase==='grab'&&h.tip?.[1]>socket[1]+.02&&a.role==='guest'
 const capped=watched(a)&&!high&&!a.wave6&&!a.phone6
 if(capped&&w[1]>socket[1]-.032)w[1]=socket[1]-.032
 // Keep the rag on the fingertips when approaching the tabletop and withdrawing.
 if(!m&&a.state==='clean'&&a.job?.seat){
  const top=a.f.key==='B1'?.7425:.744
  const lift=(top+.019)/H-.137*d[1]
  // Intersect the arm sphere with the tabletop first. A radial clamp alone
  // can leave the tip floating near the far edge during a wiping stroke.
  const on=ease(((work?.w||0)-.64)/.30)
  w[1]=max(lift,w[1]*(1-on)+lift*on)
  const dy=w[1]-socket[1],r=Math.sqrt(max(0,.5476*.5476-dy*dy))
  const len=hypot(w[0]-socket[0],w[2]-socket[2])
  if(len>r&&len>1e-8)for(const i of [0,2])w[i]=socket[i]+(w[i]-socket[i])*r/len
 }
 const span=w.map((v,i)=>v-socket[i]),n=hypot(...span)
 if(n>.548)w=mix(socket,w,.548/n)
 if(prev&&dt>0&&dt<.25){
  const p=world(a,w),dist=hypot(...p.map((v,i)=>v-prev[i]))
  if(dist>1.974*dt)w=local(a,mix(prev,p,1.974*dt/dist))
 }
 old.cap38=capped?socket[1]*H:null
 return [w,d]
}
const final=B.final
B.final=(a,m,w,d,old,dt,t)=>{
 final(a,m,w,d,old,dt,t)
 const q=a.trace38?.[m],p=world(a,w.map((v,i)=>v+d[i]*.137))
 if(q?.t===t)q.tip=p
 if(C.measure)C.measure(a,m,{t,p,wp:old.world37,shoulder:old.cap38,q})
}
C.palm=(j,M,n,m=0,pin=.137)=>{
 const i=j*n+(m?14:11)*12,l=hypot(M[i+1],M[i+5],M[i+9])||1
 return [3,7,11].map(k=>M[i+k]+M[i+k-2]*pin/l)
}
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 if(a.state==='clean'&&a.job?.seat){
  const q=a.trace38?.[0],pad=C.padCenter(a,C.palm(j,M,n),ease(((q?.w||0)-.45)/.52)),[x,y,z]=pad,top=g+(a.f.key==='B1'?.7425:.744)
  const Y=q?.w>.98&&abs(y-top-.019)<.018?top+.0095:max(top+.0095,y-.0095)
  part(x,Y,z,.165,.019,.115,a.ra,0x197984)
  for(const r of [-1,1])part(x+.061*r*cos(a.ra),Y+.01,z-.061*r*sin(a.ra),.009,.002,.114,a.ra,0xe5f7ea)
 }
 if(a.load38&&a.restock36){
  const [x,y,z]=C.palm(j,M,n,0,.086)
  part(x,y-.072,z,.184,.145,.156,a.ra,0xb78352)
  part(x,y+.001,z,.035,.004,.156,a.ra,0xf6dfa4)
 }
})
// One carrying pose and one lowering pose share a single dish ID.
// For a long reach, keep the dish supported by the table during the slide.
C.place=(g,a,hand,seat,phase,blend)=>{
 const h=ease((phase-.27)/.48),p=a.trace38?.filter(v=>v?.tag==='course'&&v.tip)
 if(!p?.length)return blend(hand,seat,h,.026)
 const x=p.reduce((s,q)=>s+q.tip[0],0)/p.length,z=p.reduce((s,q)=>s+q.tip[2],0)/p.length
 const v=hand.slice(),t=ease((phase-.14)/.29)
 v[3]=v[3]*(1-t)+x*t;v[11]=v[11]*(1-t)+z*t
 v[7]=v[7]*(1-t)+(seat[7]+.038)*t
 return blend(v,seat,ease((phase-.46)/.28),.006)
}
})(globalThis)
