;(function(G){
'use strict'
const B=G.Audit37,A=G.Audit36;if(!B)return
const {sin,cos,hypot,min,max}=Math
// Integrate only existing consignments. Reading an event twice must not double stock.
const seen=new Set(),stock=B.stock=new Map()
B.deliver=(token,k,goods,n=1)=>{
 if(seen.has(token)||!token||!Number.isFinite(n)||n<=0)return false
 const name=k+'/'+goods
 seen.add(token);stock.set(name,(stock.get(name)||0)+n)
 A.emit('unload37',null,{token,k,goods,n});return true
}
B.receiving=now=>{
 const rows=G.Cart34?.api?.cart34?.rows
 if(!rows)return
 for(const [i,r]of rows.entries()){
  const end=r.arr??r.end??r.fin,tm=G.Cart34.api.now??now
  if(Number.isFinite(end)&&tm>=end)B.deliver('supply34/'+i+'/'+(r.key??''),r.level,r.item??r.goods??r.sku??'공용',Number(r.qty)||1)
 }
}
B.wrap(A,'waveNear',(old,a,b)=>!a.chair6&&!b.chair6&&a.sit4<.1&&b.sit4<.1&&old(a,b)&&hypot(a.x-b.x,a.y-b.y)<1.88)
B.menu=(a,t)=>{
 let q=a.slot?.q
 if(a.state==='order'&&a.menu36)return [a.menu36[0],a.menu36[2]-.012,a.menu36[1]]
 if(!q||a.state!=='menu')return
 const [x,z,r]=q,u=.08*sin(t*1.1+a.id)
 return [x+.375*sin(r)+cos(r)*u,.759,z+.375*cos(r)-sin(r)*u]
}
const wrist=B.wrist
B.wrist=(a,m,w,d,socket,old,dt,t,h,exchange,phase,H)=>{
 const p=!m&&!h&&B.menu(a,t)
 if(p){
  const x=(p[0]-a.rx)/H,z=(p[2]-a.ry)/H,c=cos(a.ra),s=sin(a.ra)
  h={tip:[c*x-s*z,p[1]/H,c*z+s*x],dir:[.24,-.68,.692],k:max(0,min(1,(t-a.since)*2.4,(a.due-t)*2.4)),phase:'menu'}
 }
 return wrist(a,m,w,d,socket,old,dt,t,h,exchange,phase,H)
}
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 const q=a.slot?.q
 if(a.state==='menu'&&q){
  const [x,z,r]=q
  const unit=(u,v,y,w,h,d,c)=>part(x+u*cos(r)+v*sin(r),g+y,z+v*cos(r)-u*sin(r),w,h,d,r,c)
  unit(0,.375,.748,.259,.012,.19,0x3f433b)
  unit(0,.375,.755,.248,.003,.18,0xfff4da)
  for(let i=0;i<4;i++)unit(-.023,.316+.037*i,.757,.154,.002,.006,r?0x464535:0x554a40)
  unit(.092,.37,.758,.04,.002,.126,0x9b502e)
 }
})
// Exclude an active till and the whole queue, including the spaces between customers.
B.clearQueue=(f,x,z,u=x,v=z)=>{
 const n=max(1,Math.ceil(hypot(u-x,v-z)/.23))
 for(const s of f.shops){
  const L=min(s.queue?.length||0,s.fifo.length+(s.order?1:0));if(!L)continue
  for(let i=0;i<L;i++){
   const [px,pz]=s.queue[i],q=s.queue[i+1<L?i+1:i],dx=q[0]-px,dz=q[1]-pz
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n-px,b=z+(v-z)*j/n-pz
    const k=max(0,min(1,(a*dx+b*dz)/(dx*dx+dz*dz||1)))
    if(hypot(a-dx*k,b-dz*k)<.59)return false
   }
  }
 }
 return true
}
B.ready=(a,s,k)=>{
 if(k!=='bag'&&k!=='pickup')return true
 const pass=G.Kitchen35Pass?.closest?.(a.f.key,a.x,a.y)
 if(pass)a.pass37=pass
 return !s.awaiting37
}
B.wrap(A,'order',(old,f,s)=>old(f,s)&&!s?.awaiting37)
B.wrap(B,'exchange',(old,a,b,k,q)=>{
 const v=old(a,b,k,q)
 const pass=G.Kitchen35Pass?.closest?.(a.f.key,q[0],q[1])
 if(pass&&Array.isArray(pass.at)&&pass.at.length>=2&&k!=='pay'&&String(a.s?.id)===String(pass.id)){
  const [x,z]=pass.at,y=pass.h
  if(hypot(x-a.x,z-a.y)<.66&&hypot(x-b.x,z-b.y)<.66&&hypot(x-v[0],z-v[1])<.12){v[0]=x;v[1]=z;v[2]=max(v[2],y+.07)}
 }
 return v
})
B.level=(k,t)=>{
 const d=G.Day33
 if(d?.data?.floors?.[k]?.shops&&d?.shops&&d?.state&&G.Night36)return G.Night36.lighting(d,k,t)
 const end=A.hours(k)[2],n=t-end-min(12,max(0,17-parseInt(k)||0)*.48)
 return {base:n<0?1:n<5?.82:n<15?.58:n<30?.32:.12}
}
B.lamp=(k,lights)=>{
 const r=B.level(k,A.now),v=Number(r.base)
 if(!Number.isFinite(v))return
 for(const l of lights)if(l.isLight&&!l.userData.exit37){
  l.userData.normal37??=l.intensity
  l.intensity=l.userData.normal37*max(.12,min(1,v))
 }
}
let stamp=-1
A.observers.push(()=>{
 const m=Math.floor(A.now)
 if(stamp===m)return
 stamp=m;B.receiving(A.now)
 const sim=B.sim();if(!sim)return
 for(const f of Object.values(sim.frames)){
  const end=A.hours(f.key)[2]
  if(m>=end-8&&m<end+6)for(const h of f.hosts||[]){
   const a=h.agent;if(a?.state==='ready'&&!h.guest)a.bye37=m
  }
  if(m===end-10)A.notify(m,f.key,'closing37','영업 종료 10분 전입니다. 이용해 주셔서 감사합니다.')
 }
})
})(globalThis)
