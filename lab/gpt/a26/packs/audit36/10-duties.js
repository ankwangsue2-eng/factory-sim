/* Museum/store service routines. The simulated drill ends at a walkable approach.
   No lift, door or vehicle state is written here. */
;(function(G){
const A=G.Audit36;if(!A?.on)return
const jobs={lost:['미아 예방 안내','보호자를 찾는 데 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'],found:['분실물 접수','주인을 찾는 물건을 고객센터에 맡겼습니다.'],aid:['응급 지원','지원 직원은 가까운 안내대로 와 주십시오.'],drill:['모의 대피','모의 훈련입니다. 직원 안내에 따라 이동해 주세요.']}
A.drill=A.flags.get('drill')==='1'
A.requests=new Map()
A.call=(kind,k=G.People6?.live?.key)=>{
 if(!jobs[kind]||!k)return false
 if(kind==='drill')A.drill=true
 A.requests.set(k,kind)
 A.notify(Math.floor(A.now),k,kind,jobs[kind][1]);A.emit(kind,null,{floor:k});return true
}
A.endDrill=()=>{A.drill=false;for(let [k,v]of A.requests)if(v==='drill')A.requests.delete(k)}
const scheduled=new Set()
A.observers.push(()=>{
 const key=G.People6?.live?.key
 if(!key||A.drill||A.requests.size>4)return
 const when=[[682,'found'],[857,'lost'],[1005,'aid'],[1110,'found']]
 for(let [t,e]of when)if(A.now>=t&&A.now<t+1&&!scheduled.has(t)){scheduled.add(t);A.call(e,key)}
})
A.plans.push((key,q)=>{
 let f=q.F
 if(!f.walk?.length)return
 const ws=f.walk.slice(),slots=(f.patrol??=[]),hosts=(f.hosts??=[])
 const fresh=(x,z)=>{
  ws.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))
  let u=ws.find(v=>[...slots,...hosts].every(s=>Math.hypot(v[0]-s.q[0],v[1]-s.q[1])>1.5))
  return u?.slice(0,4)
 }
 const tech=fresh(325,-48);if(tech)slots.push({q:tech,kind:'시설'})
 const desk=(x,z,duty36)=>{
   const q=fresh(x,z)
   if(!q)return
   const [X,Z,r]=q
   const to=[X+.87*Math.sin(r),Z+.87*Math.cos(r),r+Math.PI,-1]
   hosts.push({q,to,kind:'serve',duty36,room:-95})
 }
 if(!f.closed36){
  if(['B1','1F'].includes(key))desk(key==='1F'?282:330,key==='1F'?11:-14,'locker')
  if(key==='8F'){desk(306,11,'delivery');const p=fresh(316,-35);if(p)slots.push({q:p,kind:'배송'})}
 }
 // Stair approach only, selected from the same floor's public walkable points.
 const targets=[[281,-49.8],[319,-49.8],[300,20.6]]
 f.route36=targets.map(([x,z])=>f.walk.slice().sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0].slice())
 if(A.drill)A.call('drill',key)
})
const staff=A.staffAction
A.staffAction=(a,t,stop,play)=>{
 if(a.dutyAt36>t)return false
 if(a.kind6==='시설'||a.kind6==='배송'){
  a.dutyAt36=t+18;a.duty36=a.kind6==='시설'?'maintenance':'delivery'
  stop(a,'inspect36',17,6);A.emit(a.duty36,a,{x:a.x,z:a.y});return true
 }
 return staff(a,t,stop,play)
}
const prior=A.inspection
A.inspection=(a,t)=>{
 if(!a.f)return
 const f=a.f,kind=A.requests.get(f.key)
 if(a.role==='patrol'&&a.kind6==='보안'&&kind){
  a.dutyCall36=kind
  if(kind!=='drill')A.requests.delete(f.key)
  return kind==='drill'?f.p.route36[a.id%3]:f.p.walk[Math.floor(f.p.walk.length*.5)]
 }
 return prior(a,t)
}
A.nextDuty=(a,t,go)=>{
 if(a.wc33||a.o35||a.moment17||a.ride6)return false
 if(!a.f||a.role!=='guest'||a.s||a.pair||a.party29||a.fam6||a.cart7||a.basket7||a.hand7||a.wheel36||a.restock36||a.lift6||a.act7||a.station||a.goal||a.chair>=0)return false
 const f=a.f
 if(A.drill){
  const p=f.p.route36?.filter(u=>!f.nav.near(u[0],u[1],a,.73)).sort((u,v)=>Math.hypot(u[0]-a.x,u[1]-a.y)-Math.hypot(v[0]-a.x,v[1]-a.y))[0]
  if(p&&Math.hypot(a.x-p[0],a.y-p[1])>1.4){a.errand36='drill';go(a,'toDuty36',p);return true}
  return false
 }
 if(a.errandTime36>t||a.errand36)return false
 const bag=a.carry6?.find(b=>b.how==='hand'||b.how==='forearm')
 const kind=a.ticket36?'locker':f.key==='8F'&&a.id%5===0?'delivery':bag&&a.id%6===0?'locker':''
 const desk=kind&&f.hosts.find(h=>h.duty36===kind&&!h.busy36&&h.agent&&!h.agent.wc33&&!h.agent.moment17&&h.agent.state==='ready')
 if(!desk||f.nav.near(desk.to[0],desk.to[1],a,.56)||!f.nav.free(desk.to[0],desk.to[1],.3))return false
 desk.busy36=a;a.desk36=desk;a.errand36=kind
 go(a,'toDuty36',desk.to);return true
}
A.accept=(a,t,stop)=>{
 const d=a.desk36
 if(a.errand36==='drill'){stop(a,'duty36',15,5);return}
 if(!d)return
 if(a.errand36==='delivery'){
   const f=a.f;f.deliveries36??=[];f.deliveries36.push({id:a.id,time:t,desk:d.q.slice(),state:'accepted'})
   A.emit('delivery-order',a)
 }else if(a.ticket36){
   (a.carry6??=[]).push(a.ticket36.item);a.hasBag=true;A.emit('locker-out',a,{ticket:a.ticket36.id});a.ticket36=null
 }else{
   let i=a.carry6?.findIndex(v=>v.how==='hand'||v.how==='forearm')??-1
   if(i>=0){
    const [item]=a.carry6.splice(i,1);a.ticket36={id:a.id+'-'+Math.floor(t),item}
    A.emit('locker-in',a,{ticket:a.ticket36.id});a.hasBag=a.carry6.some(v=>v.how==='hand')
   }
 }
 stop(a,'duty36',15,3.5)
}
A.endDuty=(a,t)=>{
 if(a.desk36?.busy36===a)a.desk36.busy36=null
 a.desk36=null;a.errand36=null;a.errandTime36=t+(a.ticket36?20:95)
}
const visuals=A.props36
A.props36=(a,j,M,part,g,n,t)=>{
 visuals(a,j,M,part,g,n,t)
 const arm=a.trolley7?a.armr7??a.ra:a.ra,vx=Math.cos(arm),vz=-Math.sin(arm) // 수레는 엔진이 정한 쪽(남에게 안 닿는 자리)에 그림
 if(a.kind6==='시설'||a.kind6==='배송'){
  const x=a.rx+vx*.44,z=a.ry+vz*.44,r=arm
  part(x,g+.17,z,.39,.092,.51,r,0x3b4a4b)
  for(let s of [-1,1])for(let u of [-1,1])part(x+s*.14*vx-u*.18*vz,g+.083,z+s*.14*vz+u*.18*vx,.044,.15,.105,r,0x282c2f)
  if(a.kind6==='시설'){
   part(x,g+.32,z,.34,.19,.403,r,0x994733)
   part(x,g+.436,z,.144,.036,.046,r,0x323538)
   for(let s of [-1,1])part(x+s*.138*vx,g+.91,z+s*.138*vz,.028,1.38,.038,r,0xc5c7c6)
   for(let b=0;b<5;b++)part(x,g+.51+.206*b,z,.285,.028,.04,r,0xc5c7c6)
  }else for(let u=0;u<2;u++){
   const y=g+.332+.23*u
   part(x,y,z,.356,.223,.432,r,u?0x935226:0x77401c)
   part(x,y+.113,z,.048,.004,.432,r,0xca915a)
   part(x-.2165*vz,y,z+.2165*vx,.048,.224,.004,r,0xca915a)
   part(x+.099*vx-.218*vz,y+.018,z+.099*vz+.218*vx,.091,.059,.004,r,0xc7bdaa)
   part(x+.099*vx-.221*vz,y+.014,z+.099*vz+.221*vx,.059,.012,.004,r,0x232327)
  }
  // The cart handle follows the palm on the side facing the cart, without moving the wrist.
  const grip=q=>{
    const h=j*n+12*q
    return [M[h+3]+.54*M[h+1],M[h+7]+.54*M[h+5],M[h+11]+.54*M[h+9]]
  }
  const [X,Y,Z]=[grip(11),grip(14)].sort((u,v)=>(v[0]-u[0])*vx+(v[2]-u[2])*vz)[0]
  const sx=x-.182*vx,sz=z-.182*vz
  if(part.rod&&Y-g>.25&&Y-g<1.5){
   part.rod(sx,g+.21,sz,sx,Y,sz,.025,0x272f35)
   part.rod(sx,Y,sz,X,Y,Z,.026,0x272f35)
   part(X,Y,Z,.045,.031,.093,r,0x1d2529)
  }
 }
 if(a.dutyCall36==='aid'){
  const h=j*n+11*12
  part(M[h+3],M[h+7]-.118,M[h+11],.255,.194,.12,a.ra,0xa13835)
 }
}
})(globalThis)
