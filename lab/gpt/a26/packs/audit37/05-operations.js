;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37;if(!B)return
const {hypot,cos,sin,PI}=Math
const date=A.flags.get('date')||'2026-12-26',holiday=/-(12-2[456]|01-01)$/.test(date)
const slots=[['수채화',640,720],['영어',750,830],['만들기',870,950],['꽃꽂이',990,1080]]
B.lessons=m=>slots.map(([name,start,end])=>({name,start,end,status:m<start-15?'예정':m<start?'입장':m<end?'수업 중':'마감'}))
B.wrap(A,'orderEsc',(old,k)=>{
 if(old(k))return true
 return /^[2-6]F$/.test(k)&&A.now>=1200&&A.now<A.close(k)
})
B.wrap(A,'special',(old,k,s)=>{
 const d=G.Day33
 if(d?.shops&&s?.title){
  const x=Object.values(d.shops).find(u=>(u.floor===k||u.k===k)&&u.name===s.title)
  if(x?.windows?.length){
   const p=x.windows.find(q=>q[2]>A.now)||x.windows.at(-1)
   if(p.length>=3&&p.slice(0,3).every(Number.isFinite))return p
  }
 }
 return old(k,s)
})
B.wrap(A,'entry',(old,k,q)=>{
 const r=old(k,q)
 if(['11F','12F','17F'].includes(k)&&A.now>=A.hours(k)[1])r.F.lastEntry37=true
 if(k==='13F')r.F.lesson37=B.lessons(A.now)
 return r
})
B.wrap(A,'assign',(old,f,pool)=>{
 old(f,pool)
 for(const a of pool)if(a.f===f){
  if(a.cane36){a.senior37=true}
  if(a.role==='patrol'&&f.key==='B1'){
   const st=[[331,-35],[327,-18],[311,-41],[283,-45]]
   a.staffPlaces37=st.map(q=>B.near(f,q)).filter(Boolean)
  }
  if(f.key==='13F'&&a.role==='guest'&&a.id%7===0)a.course37=A.lesson(A.now)
 }
})
B.wrap(A,'inspection',(old,a,t)=>{
 const f=a.f
 if(!f)return
 if(A.drill)return old(a,t)
 const h=Math.floor(A.now/60),w=f.p.check36
 if(a.kind6==='미화'&&w&&f.done37!==h&&(!f.book37||f.book37.until<=t||f.book37.id===a.id)){
  if(!f.nav.near(w[0],w[1],a,.55)&&B.free(f,w)){
   f.book37={id:a.id,until:t+48};a.washroom36=w;a.checkHour36=h;return w
  }
 }
 const p=old(a,t)
 if(p)return p
 if(a.staffPlaces37?.length&&(a.stop37??0)<=t){
  a.stop37=t+45
  return a.staffPlaces37[(a.roundIndex37=(a.roundIndex37||0)+1)%a.staffPlaces37.length]
 }
})
B.wrap(A,'staffAction',(old,a,t,stop,play)=>{
 const f=a.f,v=a.washroom36,ok=old(a,t,stop,play)
 if(ok&&v&&a.board36){
  const hour=Math.floor(A.now/60)
  f.done37=hour;f.book37=null
  const line={hour,minute:A.now,by:B.key(a),x:v[0],z:v[1]}
  ;(f.reports37??=[]).push(line)
  if(f.reports37.length>24)f.reports37.shift()
  A.emit('점검표',a,line)
 }
 if(ok&&a.kind6==='미화'&&!a.board36){
  a.cycle37=(a.cycle37||0)+1
  if(a.cycle37%3===0){a.duty36='waste';A.emit('쓰레기 수거',a,{at:t})}
 }
 return ok
})
B.wrap(A,'props36',(old,a,j,M,part,g,n,t)=>{
 old(a,j,M,part,g,n,t)
 if(a.state==='inspect36'&&a.duty36==='waste'){
  const h=j*n+11*12,X=M[h+3]+.64*M[h+1],Y=M[h+7]+.64*M[h+5],Z=M[h+11]+.64*M[h+9]
  part(X,Y-.03,Z,.04,.06,.045,a.ra,0x29343a)
  part(X,Y-.167,Z,.236,.235,.211,a.ra,0x24323b)
  part(X,Y-.082,Z,.158,.066,.124,a.ra,0x33444c)
 }
 if(a.state==='inspect36'&&a.duty36==='maintenance'){
  const h=j*n+14*12
  part(M[h+3]+.665*M[h+1],M[h+7]+.665*M[h+5],M[h+11]+.665*M[h+9],.042,.034,.123,a.ra,0xdf8120)
 }
})
// Signs share the existing lit people scene and are disposed with that scene.
const sceneState=new WeakMap()
B.wrap(A,'dressFloor',(old,T,scene,sim,ground)=>{
 old(T,scene,sim,ground)
 if(!sim||!G.document?.body||sceneState.has(scene))return
 const f=Object.values(sim.frames)[0],root=new T.Group()
 scene.add(root);sceneState.set(scene,root)
 const label=(text,color='#07322c')=>{
  const c=G.document.createElement('canvas');c.width=512;c.height=128
  const p=c.getContext('2d');p.fillStyle=color;p.fillRect(0,0,512,128);p.fillStyle='#fff8de';p.font='bold 55px sans-serif';p.textAlign='center';p.fillText(text,256,83,484)
  const map=new T.CanvasTexture(c)
  const m=new T.Mesh(new T.PlaneGeometry(.86,.215),new T.MeshBasicMaterial({map,side:T.DoubleSide}));root.add(m);return m
 }
 let courseSign
 if(f.key==='13F'&&f.p.walk.length){
  const l=B.lessons(A.now).find(q=>/입장|수업/.test(q.status)),m=label(l?l.name+' '+l.status:'수업 시간 안내')
  const p=f.hosts?.[0]?.q||f.p.walk[0];courseSign=m;m.position.set(p[0],ground+1.98,p[1]);m.rotation.y=p[2]||0
 }
 if(holiday){
  const s=f.shops.find(o=>o.counter?.[2]>1.3&&!o.food)
  if(s){
   const [x,z,w,d,r]=s.counter
   for(let side of [-1,1]){
    const m=new T.Mesh(new T.BoxGeometry(.148,.124,.143),new T.MeshStandardMaterial({color:side===1?0x8e2333:0x19614e}))
    m.position.set(x+side*.118*cos(r),ground+(s.top||.92)+.062,z-side*.118*sin(r));m.rotation.y=r;root.add(m)
    const band=new T.Mesh(new T.BoxGeometry(.028,.127,.146),new T.MeshStandardMaterial({color:0xdcb265}));m.add(band)
   }
  }
 }
 const sign=label('청소 중 · 미끄럼 주의','#6b4111')
 sign.scale.set(.65,.72,1);sign.visible=false
 const lights=scene.children.flatMap(q=>q.children.filter(o=>o.isLight))
 let at=-1
 root.onBeforeRender=()=>{}
 root.userData.sync=()=>{
  const a=sim.active.find(a=>a.board36&&a.state==='inspect36')
  sign.visible=!!a
  if(a){sign.position.set(a.rx+.42,ground+.463,a.ry);sign.rotation.y=a.ra}
  if(Math.floor(A.now)!==at){at=Math.floor(A.now);B.lamp(f.key,lights)
    if(courseSign){
     const l=B.lessons(A.now).find(q=>/입장|수업/.test(q.status))
     const title=l?l.name+' '+l.status:'수업 시간 안내',q=courseSign.material.map
     if(q.name!==title){
      const c=q.image,p=c.getContext('2d')
      p.fillStyle='#07322c';p.fillRect(0,0,c.width,c.height);p.fillStyle='#fff8de'
      p.font='bold 55px sans-serif';p.textAlign='center';p.fillText(title,256,83,484)
      q.name=title;q.needsUpdate=true
     }
    }
    if(['11F','12F','17F'].includes(f.key))f.p.lastEntry37=A.now>=A.hours(f.key)[1]
    }
 }
 root.userData.sync()
})
B.wrap(A,'detail',(old,T,scene,...rest)=>{sceneState.get(scene)?.userData.sync();return old(T,scene,...rest)})
B.wrap(A,'dispose36',(old,scene)=>{
 const o=sceneState.get(scene)
 if(o){o.traverse(m=>{m.material?.map?.dispose();m.material?.dispose();m.geometry?.dispose()});o.removeFromParent();sceneState.delete(scene)}
 return old(scene)
})
// Wheelchair has a wider swept footprint than a walking shopper. Pick a
// corridor segment before committing to a waypoint. Turn at a free landing.
B.wideWalk=(a,request)=>{
 const f=a.f,n=f.nav,r=.391,x=a.x,z=a.y
 let u=request?Math.atan2(request[0]-x,request[1]-z):a.a
 if(request&&n.line(x,z,request[0],request[1],r)&&!n.near(request[0],request[1],a,.85))return request
 let best=-Infinity,p=null
 for(let i=0;i<32;i++){
  const angle=u+(i%2?-1:1)*Math.ceil(i*.5)*PI/16,dx=sin(angle),dz=cos(angle)
  for(let j=1;j<=23;j++){
   const d=j*.265,px=x+dx*d,pz=z+dz*d
   if(!n.line(px-.265*dx,pz-.265*dz,px,pz,r)||n.ids[n.grid(px,pz)]<0)break
   if(j<5||!n.free(px,pz,.47)||n.near(px,pz,a,.88))continue
   let score=d+.62*cos(angle-u)+.45*cos(angle-a.a)
   if(score>best){p=[px,pz,angle,-1];best=score}
  }
 }
 return p
}
B.inBounds=(a,x,z)=>{
 if(!a.wheel36)return true
 const n=a.f.nav
 return n.free(x,z,.38)||!n.free(a.x,a.y,.38)&&n.free(x,z,.34)
}
})(globalThis)
