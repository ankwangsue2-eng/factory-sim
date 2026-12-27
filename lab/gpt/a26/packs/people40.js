/* AN’S people40, world metres. ?people=1&people40=0 disables the whole pass. */
;(function(G){
'use strict'
const opt=new URLSearchParams(G.location?.search||'')
if(opt.get('people40')==='0'||opt.get('people')!=='1')return
const W=G.People40={on42:opt.get('people42')!=='0'}, {sin,cos,atan2,hypot,PI,max,min,abs,sqrt}=Math
const arc=d=>atan2(sin(d),cos(d))
// Keep both planted feet at a real stop. Never change the logical position, queue, motion timer or goal.
const planted=new WeakMap()
W.finish=(active,f,t,dt)=>{
 if(!(dt>0))return
 for(const a of active){
  if(a.f!==f)continue
  if(a.cart7?.follow40)W.neutral(a)
  let prev=planted.get(a)
  if(!prev||prev.f!==f||t<prev.t){planted.set(a,{f,x:a.rx,z:a.ry,t,phase:a.phase,stay:0});continue}
  const d=hypot(a.rx-prev.x,a.ry-prev.z)
  // Measure actual displacement after the final pose, not planned travel.
  if(d<=.001){
   prev.stay+=dt
   if(prev.stay>.038){
    const w=max(0,1-(prev.stay-.038)/.065)
    a.walk=min(a.walk||0,w)
    if(a.motion4){a.motion4.strength6=min(a.motion4.strength6||0,w);a.motion4.run=min(a.motion4.run||0,w)}
    if(w===0){
     if(Number.isFinite(prev.phase))a.phase=prev.phase
     if(a.motion4)a.motion4.armPhase=a.phase
     if(Array.isArray(a.foot))for(const ft of a.foot)if(ft){ft.on=true;ft.swing=-1}
    }
   }
  }else prev.stay=0
  prev.phase=a.phase;prev.x=a.rx;prev.z=a.ry;prev.t=t
 }
}

// A jammed group chooses a clear, reachable stretch, then uses the normal steering code.
// No writes to the stuck monitor, lock positions or diagnostic counters.
function corridor(a,range){
 const n=a.f.nav
 let choice,top=0
 for(let j=0;j<32;j++){
  const w=a.a+PI*j/16,s=sin(w),c=cos(w)
  for(let h=1;h<=range;h++){
   const x=a.x+.125*h*s,y=a.y+.125*h*c
   if(!n.free(x,y,.275)||n.near(x,y,a,.526)||n.inWC38?.(x,y,.27))break
   if(h<4)continue
   const score=h+.45*cos(w-a.a)+(n.free(x,y,.52)?2:0)
   if(score>top&&n.line(a.x,a.y,x,y,.265)){choice=[x,y,w,-1];top=score}
  }
 }
 return choice
}
W.familyTurn=(a,g,S)=>{
 if(!a.goal||a.owned38||a.wc33||a.state!=='famWalk')return
 let v=g.keep40
 if(!v||hypot(a.x-v.x,a.y-v.y)>.43){g.keep40={x:a.x,y:a.y,t:S.time};return}
 if(S.time-v.t<9||v.until>S.time)return
 v.until=S.time+3
 const q=corridor(a,15)
 if(q&&g.kids.every(b=>hypot(b.x-q[0],b.y-q[1])<=max(3.1,hypot(a.x-b.x,a.y-b.y)+.02))){
  S.release(a);S.go(a,'famWalk',q,10)
 }
}

// Cart geometry and person use the accepted nav step, including the handle, as one rigid pose.
W.cart=(a,k,dt,alpha,clock,L)=>{
 const r=k.pyaw+arc(k.yaw-k.pyaw)*alpha
 const x=k.bpx+(k.bx-k.bpx)*alpha,z=k.bpz+(k.bz-k.bpz)*alpha
 const q=k.obj,sx=sin(r),sz=cos(r),nx=x+sx*L,nz=z+sz*L
 k.roll=(k.roll+((nx-q.x)*sx+(nz-q.z)*sz)/.061)%(2*PI)
 a.rx=x;a.ry=z;a.ra=a.face38=r
 q.x=nx;q.z=nz;q.yaw=r;q.roll=k.roll||1e-4
 const y=k.follow40??={}
 y.length=L;y.w=r;y.offset=hypot(nx-k.px-(k.x-k.px)*alpha,nz-k.pz-(k.z-k.pz)*alpha)
}
W.axial=(dx,dz,yaw)=>abs(dx*cos(yaw)-dz*sin(yaw))<=hypot(dx,dz)*.373+1e-7


// Accessible service aisles omitted by the shop graph. Coordinates come from the 28
// surveyed restroom33 waiting lanes and their local zones. Never clear a WC boundary.
const lanes40={"B1":[["R04",[[256.38,-72.28],[256.38,-71.51]],[254.5,-79.4,258.25,-73],[255.28,-72.6,263.42,-69.93]],["R05",[[262.72,-74.33],[263.05,-75.09]],[258.25,-79.4,262,-73],[262.4,-78.9,263.42,-69.93]],["R06",[[342.43,21.72],[342.43,22.49]],[336,14,348.85,21],[336.54,21.71,359.36,23.28]],["R07",[[356.38,21.72],[356.38,22.49]],[348.85,14,357,21],[336.54,21.71,359.36,23.28]]],"B2":[["R01",[[270.55,-46.88],[271.36,-46.4]],[269,-59.7,272.1,-47.6],null],["R02",[[273.65,-46.88],[274.46,-46.4]],[272.1,-59.7,275.2,-47.6],null],["R03",[[329.45,-46.88],[330.26,-46.4]],[327.9,-59.7,331,-47.6],null],["R04",[[326.35,-46.88],[327.16,-46.4]],[324.8,-59.7,327.9,-47.6],null],["R05",[[286.12,17.48],[285.31,17]],[284.5,18.2,287.75,21.4],null]],"B3":[["R01",[[270.55,-46.88],[271.36,-46.4]],[269,-59.7,272.1,-47.6],null],["R02",[[273.65,-46.88],[274.46,-46.4]],[272.1,-59.7,275.2,-47.6],null],["R03",[[329.45,-46.88],[330.26,-46.4]],[327.9,-59.7,331,-47.6],null],["R04",[[326.35,-46.88],[327.16,-46.4]],[324.8,-59.7,327.9,-47.6],null],["R05",[[286.12,17.48],[285.31,17]],[284.5,18.2,287.75,21.4],null]],"B4":[["R01",[[270.55,-46.88],[271.36,-46.4]],[269,-59.7,272.1,-47.6],null],["R02",[[273.65,-46.88],[274.46,-46.4]],[272.1,-59.7,275.2,-47.6],null],["R03",[[329.45,-46.88],[330.26,-46.4]],[327.9,-59.7,331,-47.6],null],["R04",[[326.35,-46.88],[327.16,-46.4]],[324.8,-59.7,327.9,-47.6],null],["R05",[[286.12,17.48],[285.31,17]],[284.5,18.2,287.75,21.4],null]],"B5":[["R01",[[270.55,-46.88],[271.36,-46.4]],[269,-59.7,272.1,-47.6],null],["R02",[[273.65,-46.88],[274.46,-46.4]],[272.1,-59.7,275.2,-47.6],null],["R03",[[329.45,-46.88],[330.26,-46.4]],[327.9,-59.7,331,-47.6],null],["R04",[[326.35,-46.88],[327.16,-46.4]],[324.8,-59.7,327.9,-47.6],null],["R05",[[286.12,17.48],[285.31,17]],[284.5,18.2,287.75,21.4],null]],"6F":[["R08",[[284.9,-35.12],[284.9,-35.87]],[282.6,-34.4,285.75,-22.1],[283.08,-38.06,289.04,-34.76]],["R09",[[287.1,-35.12],[287.1,-35.87]],[285.85,-34.4,289.45,-22.1],[283.08,-38.06,289.04,-34.76]],["R10",[[311.7,-41.12],[311.7,-41.87]],[310.55,-40.4,312.85,-38.2],[310.95,-42.67,314.96,-40.75]],["R11",[[314.15,-41.12],[314.15,-41.87]],[313,-40.4,315.3,-38.2],[310.95,-42.67,314.96,-40.75]]]}
const patrols40=new Map()
const line40=(p,q,x,z)=>{
 const u=q[0]-p[0],v=q[1]-p[1],t=min(1,max(0,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)))
 return hypot(p[0]+t*u-x,p[1]+t*v-z)
}
W.clear40=(key,p,q,x,z,r)=>{
 if(!Number.isFinite(x+z)||!lanes40[key]||r>.31||line40(p,q,x,z)>.00001)return false
 for(const [,,b]of lanes40[key]){
  if(hypot(max(0,b[0]-x,x-b[2]),max(0,b[1]-z,z-b[3]))<r)return false
 }
 // Shop masks stop at the parking and back-office perimeter.
 const sim=G.People6?.live?.sim,n=sim?.frames[key]?.nav
 if(key==='6F'&&n&&!n.free(x,z,r))return false
 return true
}
W.cancel40=()=>{
 for(const s of patrols40.values())for(const a of s.crew)if(a.wc38){
  a.wc38.interrupted=true;G.Audit38B?.endWC(a,s.t)
 }
 patrols40.clear()
}
G.Audit38B?.resetters?.push(W.cancel40)
W.round=(key,m,list,C,stamp)=>{
 const rows=lanes40[key],B=G.Audit38B,Q=G.Audit39,A=G.Audit36
 if(!rows||!B||!Q?.visit||!A)return
 const sim=G.People6?.live?.sim,f=sim?.frames?.[key],t=stamp??(f?sim.clock:m/.3)
 let s=patrols40.get(key)
 if(!s||t<s.t||t-s.t>1||m<s.m||m-s.m>1){
  if(s)for(const a of s.crew)if(a.wc38){a.wc38.interrupted=true;B.endWC(a,s.t)}
  s={t,m,crew:[],f:f||{key}};patrols40.set(key,s)
  for(let j=0;j<rows.length;j+=2){
   const route=rows.slice(j,j+2),[x,y]=route[0][1][1]
   const id=941000+Object.keys(lanes40).indexOf(key)*10+j
   s.crew.push({id,kind6:'미화',role:'patrol',state:'patrol',f:s.f,x,y,a:0,walk:0,route,idx:0,step:0})
  }
 }
 const dt=t-s.t;s.t=t;s.m=m
 const obstructed=(a,x,z)=>{
  const near=(u,v)=>hypot(u-x,v-z)<.57&&hypot(u-a.x,v-a.y)+1e-8>hypot(u-x,v-z)
  if(list.some(b=>b.id!==a.id&&near(b.x,b.z)))return true
  if(sim?.active?.some(b=>(b.f===f||b.homeBody38===key||b.ride6?.key===key)&&near(b.rx,b.ry)))return true
  if(C?.people?.some?.(b=>near(b.x,b.z)))return true
  return false
 }
 for(const a of s.crew){
  a.walk=0
  const [id,l]=a.route[a.idx],row=Q.rooms[key].find(q=>q[0]===id),stop=l[0],base=l[1]
  const busy=A.drill||a.state==='inspect36'&&(!a.wc38||hypot(a.x-stop[0],a.y-stop[1])>.005)
  const test=(x,z,r)=>W.clear40(key,stop,base,x,z,r)
  if(busy){
   if(a.wc38){a.wc38.interrupted=true;B.endWC(a,t)}
   a.state='patrol';a.step=1
  }else if(a.wc38){
   if(t>=a.due){B.endWC(a,t);a.state='patrol';a.step=1}
  }else if(dt>0){
   const [,other]=a.route[(a.idx+1)%a.route.length]
   const via=key==='B1'&&(id==='R04'||id==='R05')?[263.05,-71.51]:null
   const dest=a.step===0?stop:a.step===1?base:a.step===2&&via?via:other[1]
   const dx=dest[0]-a.x,dz=dest[1]-a.y,d=hypot(dx,dz)
   if(d>.00001){
    const r=min(.095,dt*.78,d),x=a.x+r*dx/d,z=a.y+r*dz/d
    const ok=a.step>=2?W.clear40(key,a.step===3?via:base,dest,x,z,.31):test(x,z,.31)
    if(ok&&!obstructed(a,x,z)){
     a.x=x;a.y=z;a.a=atan2(dx,dz);a.walk=1
    }
   }else if(a.step===0){
    a.a=atan2(-row[4],-row[5])
    if(!Q.visit(a,key,id,t,test))a.step=1
   }else if(a.step===1)a.step=2
   else if(a.step===2&&via)a.step=3
   else{a.step=0;a.idx=(a.idx+1)%a.route.length}
  }
  list.push({id:a.id,staff:true,body:'clean',x:a.x,z:a.y,yaw:a.a,act:a.wc38?'mop':a.walk?'patrol':'work',walk:!!a.walk,board36:!!a.wc38,room40:id})
 }
}


// Resolve queue order *before* taking anyone out of navigation. A child on the
// cab side of an adult must not be asked to cross the adult on a narrow bend.
W.lineUp=(who,travellers,d,trip,hasPram)=>{
 const a=who.slice(),candidates=hasPram?[[0,1,2],[0,2,1]]:
  [[0,1,2],[0,2,1],[1,0,2],[2,0,1],[1,2,0],[2,1,0]]
 const target=who.map((_,i)=>trip.T(d+i*.60))
 let best=Infinity,order
 for(const ix of candidates){
  let cost=0
  for(let i=0;i<ix.length;i++){
   const q=a[ix[i]],p=target[i]
   cost+=(q.x-p[0])**2+(q.y-p[1])**2
  }
  if(cost<best){best=cost;order=ix}
 }
 for(let i=0;i<order.length;i++)who[i]=travellers[i]=a[order[i]]
}


// A child follows the same collision-tested step as in ordinary play.
// When a whole group is pinned, clear the children's side before the next adult step.
W.releaseChild=(a,g,t,step)=>{
 if(!a.f)return false
 if(!a.goal&&!(['1F','16F'].includes(a.f.key)&&g.lead.goal&&t-g.keep40?.t>=6)||a.flee>t||a.wc33||a.owned38||g.lead.owned38)return false
 let q=a.drift40
 if(!q||t<q.t||hypot(q.x-a.x,q.y-a.y)>.40){a.drift40={x:a.x,y:a.y,t};return false}
 if(t-q.t<12)return false
 if(q.until>t&&q.point){
  step(a,q.point[0],q.point[1]);return true
 }
 if(q.ask>t)return false
 q.ask=t+.8
 const p=corridor(a,8)
 if(!p||hypot(g.lead.x-p[0],g.lead.y-p[1])>2.55)return false
 q.until=t+.85;q.point=p
 step(a,p[0],p[1]);return true
}
W.reroute=(a,t,release,walk)=>{
 if(!a.goal||a.state!=='stroll'||a.cart7||a.fam6||a.wc33||a.owned38||a.party29||a.s)return
 let q=a.stroll40
 if(!q||t<q.t||hypot(q.x-a.x,q.z-a.y)>.40){a.stroll40={x:a.x,z:a.y,t};return}
 if(t-q.t<14||t<q.seek)return
 q.seek=t+4
 const p=corridor(a,12)
 if(!p)return
 release(a);walk(a,p)
}


// Cover both arcs and the connecting segment. The driver turns the FRONT of
// the cart about the stationary grip. Never orbit the handle around the basket.
W.square=(k,row,L,clear)=>{
 const {yaw:r,edge:e,u}=row
 for(const n of [.56,.66,.79,1,1.22,1.48,1.7,2.1,2.5]){
  let x=k.bx,z=k.bz,w=k.yaw,frames=[]
  const tx=e[0]+u[0]*n-sin(r)*L,tz=e[1]+u[1]*n-cos(r)*L
  const d=hypot(tx-x,tz-z),h=atan2(tx-x,tz-z)
  const pivot=yaw=>{
   const v=arc(yaw-w),m=Math.ceil(abs(v)/.105)
   for(let j=0;j<m;j++){w=arc(w+v/m);if(!clear(x,z,w))return false;frames.push([x,z,w])}
   return true
  }
  if(!pivot(h))continue
  const count=Math.ceil(d/.073)
  let ok=true
  for(let j=0;j<count;j++){
   x=k.bx+(tx-k.bx)*(j+1)/count;z=k.bz+(tz-k.bz)*(j+1)/count
   if(!clear(x,z,h)){ok=false;break}
   frames.push([x,z,h])
  }
  if(ok&&pivot(r))return frames
 }
 return null
}


// Free a blocked stroller along its current axis. Keep the same swept-corner
// and neighbour tests as the stroller controller, including every intermediate step.
W.backOut=(a,t,k,rect,crowd,set)=>{
 const h=k.head,n=a.f.nav
 let v=k.recover40
 if(!v||t<v.t||hypot(a.x-v.x,a.y-v.y)>.48&&!v.remaining){
   k.recover40={x:a.x,y:a.y,t};return false
 }
 if(t-v.t<10||t<v.again)return false
 const x=sin(k.yaw),z=cos(k.yaw)
 const clear=r=>{
  const bx=a.x+x*r,bz=a.y+z*r,X=h.x+x*r,Z=h.y+z*r
  return n.free(bx,bz,.265)&&n.free(X,Z,.285)&&rect(X,Z,k.yaw)&&!crowd(X,Z,k.yaw,bx,bz)
 }
 if(!v.remaining){
  for(const sign of [-1,1]){
   let r=0
   for(let j=1;j<=15&&clear(.067*j*sign);j++)r=j
   if(r<4)continue
   v.step=sign*.067;v.remaining=r;break
  }
  if(!v.remaining){v.again=t+.72;return false}
 }
 if(!clear(v.step)){v.remaining=0;return false}
 const u=x*v.step,w=z*v.step
 set(h.x+u,h.y+w,k.yaw,a.x+u,a.y+w)
 v.remaining--;if(!v.remaining)v.again=t+.95
 return true
}

// A child can be over 2 m behind, with a pillar on the direct segment.
// Explore the landing side first and walk only the checked first step.
W.gather=(from,d,safe)=>{
 const score=p=>hypot(p[0]-d[0],p[1]-d[1])
 const open=[{x:0,z:0,p:from,v:0,score:0}],seen=new Set([0])
 for(let i=0;i<1650&&open.length;i++){
  let j=0
  for(let h=1;h<open.length;h++)if(open[h].score<open[j].score)j=h
  const o=open[j]
  open[j]=open[open.length-1];open.pop()
  for(let x=o.x-1;x<=o.x+1;x++)for(let z=o.z-1;z<=o.z+1;z++){
   const code=x+96*z
   if(abs(x)>43||abs(z)>43||seen.has(code))continue
   const p=[from[0]+x*.082,from[1]+z*.082]
   if(!safe(p)||!safe([(p[0]+o.p[0])*.5,(p[1]+o.p[1])*.5]))continue
   seen.add(code)
   const first=o.first||p,dist=score(p)
   if(dist<.075)return first
   const v=o.v+((o.x-x)*(o.z-z)?1.414:1)*.082
   open.push({x,z,p,first,v,score:v+1.3*dist})
  }
 }
 return from
}

W.cartSource="// One surveyed clear run in the aisle beside a parked car. Reuse the car's own\n// boot, payment, passenger and door tasks. The return trip belongs to that driver.\nconst bank40=f=>f.bank40??=[]\nfunction blocked40(f,x,z,p){\n for(const c of f.bank40||[]){\n  if(c.owner===p)continue\n  if(hypot(c.x-x,c.z-z)<.72)return true\n }\n return false\n}\nfunction valid40(f,p,x,z,h){\n const u=sin(h),v=cos(h),cx=x+.484*u,cz=z+.484*v\n if(!f.walk[cell(x,z)]||crowdAt(f,x,z,p,WIDE)||carHere(f,x,z,p))return false\n for(const c of f.bank40||[])if(c!==p.cart40&&hypot(c.x-cx,c.z-cz)<.85)return false\n for(const k of [0,.29,-.29]){\n  const a=cx+u*k,b=cz+v*k\n  if(crowdAt(f,a,b,p,.56))return false\n  for(const l of [0,.235,-.235]){\n   const X=a+l*v,Z=b-l*u\n   if(!f.walk[cell(X,Z)]||f.walk[cell(X,Z)]===2||carHere(f,X,Z,p))return false\n  }\n }\n return true\n}\nfunction trip40(car,p,q){\n const f=car.stall.f\n if(!f||f.key==='B2'||!f.walk[cell(q.x,q.z)])return\n const bank=bank40(f)\n for(const side of [-1,1]){\n  const h=wrap(car.yaw+side*PI/2),dx=sin(h),dz=cos(h)\n  // Work parallel to the bumper. Both end circles must allow a full pivot.\n  for(const away of [.78,1.05,1.3,1.56,1.8,2.05]){\n   const ex=q.x-sin(car.yaw)*away-dx*.62,ez=q.z-cos(car.yaw)*away-dz*.61\n   for(const length of [4.2,3.2,2.4,1.8]){\n    const x=ex-dx*length,z=ez-dz*length\n    let c=bank.find(a=>!a.owner&&hypot(a.ox-x,a.oz-z)<.01&&abs(wrap(a.h-h))<.01)\n    if(!c&&bank.length>=10)continue\n    p.cart40=c\n    let ok=true\n    for(let i=0;i<=32&&ok;i++){\n     const a=x+(ex-x)*i/32,b=z+(ez-z)*i/32\n     ok=valid40(f,p,a,b,h)&&valid40(f,p,a,b,h+PI)\n    }\n    for(let j=0;j<32&&ok;j++){\n     const a=h+j*PI/16\n     ok=valid40(f,p,x,z,a)&&valid40(f,p,ex,ez,a)\n    }\n    p.cart40=null\n    if(!ok)continue\n    if(!c){\n     c={id:bank.length,ox:x,oz:z,h,x:x+.484*dx,z:z+.484*dz,yaw:h}\n     bank.push(c)\n    }\n    c.ex=ex;c.ez=ez;c.owner=p;c.stage='reserved'\n    return c\n   }\n  }\n }\n}\nfunction attach40(p,c,on){\n c.held=on\n p.cart40=on?c:null\n if(on){p.pose='walk';p.bag=false}\n}\nfunction cartStep40(p,t,dt){\n const c=t.cart,dx=t.x-p.x,dz=t.z-p.z,d=hypot(dx,dz),turn=wrap(t.h-p.yaw)\n const l=abs(turn)>.000001?0:min(d,dt*.82)\n const x=p.x+dx*l/(d||1),z=p.z+dz*l/(d||1),h=p.yaw+max(-dt*1.15,min(dt*1.15,turn))\n if(!valid40(p.f,p,x,z,h)){p.v=0;return false}\n p.x=x;p.z=z;p.yaw=wrap(h);p.walked+=l;p.v=l/dt;mark(p)\n c.x=p.x+.484*sin(h);c.z=p.z+.484*cos(h);c.yaw=h\n if(d-l>.0001||abs(wrap(t.h-h))>.0001)return false\n p.v=0;c.stage=t.phase40\n return true\n}\nfunction cartsBefore40(board,p,c){\n const h=c.h\n board.push(task('walk',{x:c.ox,z:c.oz}),task('face',{h}),task('wait',{t:.65}),\n  task('call',{f:()=>{attach40(p,c,true);c.goods=true;c.stage='outbound'}}),\n  task('haul40',{cart:c,x:c.ex,z:c.ez,h,phase40:'atCar'}),\n  task('call',{f:()=>{attach40(p,c,false);p.bag=true;c.goods=false}}))\n}\nfunction cartsAfter40(board,p,c){\n const h=c.h\n board.push(task('walk',{x:c.ex,z:c.ez}),task('face',{h}),\n  task('call',{f:()=>{attach40(p,c,true);c.stage='returning'}}),\n  task('haul40',{cart:c,x:c.ox,z:c.oz,h:wrap(h+PI),phase40:'atRack'}),\n  task('haul40',{cart:c,x:c.ox,z:c.oz,h,phase40:'parked'}),\n  task('call',{f:()=>{attach40(p,c,false);c.owner=null;c.cycles=(c.cycles||0)+1}}))\n}\n\n"

// Source is the game’s own drive.bin worker, transformed after Audit37.
W.drive=src=>src
 .replace(" const T={",()=>W.cartSource+"\n const T={\n  haul40:cartStep40,")
 .replace("    p.at0=q;board.push(task('walk'", "    const haul=trip40(car,p,q);if(haul)cartsBefore40(board,p,haul);p.at0=q;board.push(task('walk'")
 .replace("p.at0=null}}))","p.at0=null}}));if(haul)cartsAfter40(board,p,haul)")
 .replace("if(carHere(f,x,z,p)||carNear(f,x,z)", "if(blocked40(f,x,z,p)||carHere(f,x,z,p)||carNear(f,x,z)")
 .replace("for(const o of p.f.peds){if(o===p||abs(o.x-nx)", "if(blocked40(p.f,nx,nz,p)){p.v=0;p.stuck+=dt;return false}for(const o of p.f.peds){if(o===p||abs(o.x-nx)")
 .replace("const DOING={walk:", "const DOING={haul40:'카트 걷기',walk:")


 .replace('  const bagged=car.give?',`
  // Choose marked holding positions reachable without crossing the pay queue.
  const nearSide=s=>{
   const side=o=>(o.x-m.x)*m.nz-(o.z-m.z)*m.nx
   return (side(e)*side(s)<0?900:0)+s.d+max(0,1.7-hypot(s.x-m.x,s.z-m.z))*55
  }
  if(f.key==="B3")free.sort((a,b)=>nearSide(a)-nearSide(b))
  const bagged=car.give?`)

 .replace('const WIDE=.505','const WIDE=.552')
 .replaceAll('abs(o.x-nx)>.47||abs(o.z-nz)>.47','abs(o.x-nx)>WIDE||abs(o.z-nz)>WIDE')
 .replace('if(d<.47&&d<hypot(o.x-p.x,o.z-p.z)-1e-6&&!(o.car===p.car&&p.stuck>6&&d>.405))','if(d<WIDE&&d<hypot(o.x-p.x,o.z-p.z)-1e-6)')
 .replace('if(D<.02){p.x=x;p.z=z;p.v=0;mark(p);return true}', 'if(D<.02){if(crowdAt(p.f,x,z,p,WIDE))return false;p.x=x;p.z=z;p.v=0;mark(p);return true}')
 .replace('o.ox,o.oz,p,.45','o.ox,o.oz,p,WIDE')
 .replace('const o=locks.get(t.k);if(!o)locks.set(t.k,p);else if(o!==p){if(D<1.05','const o=locks.get(t.k);if(!o)locks.set(t.k,p);else if(o!==p){if(D<1.05||p.wait40!=null&&time-p.wait40>7')
 .replace("p.v=0;return false}}\n   if(p.stuck>9","p.wait40??=time;p.v=0;return false}}\n   p.wait40=null;if(p.stuck>9")
 .replace("if(t.fx!==undefined&&p.stuck>5","if(t.fx!==undefined&&p.stuck>3")
 .replace("if(p.stuck>9&&time>(p.rest||0))",`
   const z=p.pin40
   if(!z||hypot(p.x-z.x,p.z-z.z)>.43)p.pin40={x:p.x,z:p.z,t:time}
   if(z&&time>z.t+10&&time>(p.ask40||0)){
    p.ask40=time+3+(p.id%5)*.27
    const f=p.f
    let best=-1e6,point=null
    for(let j=0;j<24;j++){
     const a=j*PI/12,ux=sin(a)*.115,uz=cos(a)*.115
     for(let m=1;m<=13;m++){
      const x=p.x+ux*m,z=p.z+uz*m,w=f.walk[cell(x,z)]
      if(!w||carHere(f,x,z,p)||crowdAt(f,x,z,p,WIDE))break
      const value=m+(f.E[cell(x,z)]?3:0)-(w===2?3:0)-hypot(t.x-x,t.z-z)*.75
      if(m>=5&&value>best){best=value;point={x,z,t:3.6}}
     }
    }
    if(point){p.todo.unshift(task("wander",point));return false}
   }
   if(p.stuck>9&&time>(p.rest||0))`)
// 주차 보행 42. 기존 계산기에서만 적용. 끄면 기존 작업 목록과 배차가 그대로 돌아간다.
if(W.on42){
 const drive40=W.drive
 W.drive=src=>drive40(src)
 .replace('arrive,floors:F,_:{','arrive,floors:F,_:{seat42:true,')
 .replace('   const z=p.pin40',`   // 일행이 정산기 출구를 막으면 옆 대기점으로 걸어가 통로를 비워 준다.
   if(p.stuck>3&&p.car.haul42?.owner===p){
    for(const a of p.car.people)if(a!==p&&a.f===p.f&&a.todo[0]?.k0==='until'&&!a.yield42&&hypot(a.x-p.x,a.z-p.z)<.7){
     const s=a.f.spots.find(r=>!r.by&&hypot(a.x-r.x,a.z-r.z)<1.6&&hypot(p.x-r.x,p.z-r.z)>1.15&&!crowdAt(a.f,r.x,r.z,a,.85))
     if(s){
      s.by=a;a.yield42=true
      a.todo.splice(1,0,task('call',{f:()=>{s.by=null}}))
      a.todo.unshift(task('walk',{x:s.x,z:s.z}))
     }
    }
   }
   const z=p.pin40`)
 // 손잡이를 놓은 직후에도 운전자가 카트에서 멀어지는 발걸음은 허용한다.
 .replace('if(c.owner===p)continue',`if(c.owner===p&&c.held)continue
  if(c.owner===p||c.releasedBy===p){
   const d=hypot(c.x-x,c.z-z),before=hypot(c.x-p.x,c.z-p.z)
   if(before<.72&&d>before)continue
   if(c.owner===p&&((x-c.x)*sin(c.yaw)+(z-c.z)*cos(c.yaw))<-.45)continue
  }`)
 .replace('c.owner=null;c.cycles=', 'c.releasedBy=p;c.owner=null;c.cycles=')
 // 차를 피할 때도 대피 경로와 최종 위치 양쪽에서 카트를 장애물로 처리한다.
 .replace('const taken=k=>{const x=cx(k),z=cz(k);for(const o of still)', 'const taken=k=>{const x=cx(k),z=cz(k);if(blocked40(f,x,z,p))return true;for(const o of still)')
 .replace('if(ok&&hypot(cx(k)-p.x,cz(k)-p.z)>=deep', 'if(ok&&!blocked40(f,cx(k),cz(k),p)&&hypot(cx(k)-p.x,cz(k)-p.z)>=deep')
 // 다른 차량의 전체 예약이 아니라 내 자리에 걸친 예약이 끝났을 때 복귀한다.
 .replace('if(resv.length&&slots[e.r]', 'if(blocking(p)===e.r&&resv.length&&slots[e.r]')
 .replace('if(f.E[k]&&f.walk[k]!==2&&hypot(x-t.x,z-t.z)>1.12','if(f.E[k]&&f.walk[k]!==2&&hypot(x-p.x,z-p.z)>.95&&!blocked40(f,x,z,p)&&hypot(x-t.x,z-t.z)>1.12')
 // 같은 틈으로 타는 가족은 앞사람이 문을 닫은 뒤 정산대 옆 대기 자리에서 출발한다.
 .replace('const s=free[i-1];s.by=p;',`const s=free[i-1],gap=spot(car,p.seat).gap
    const previous=car.people.slice(0,i).filter(a=>spot(car,a.seat).gap===gap)
    s.by=p;`)
 .replace('return car.paid}}','return car.paid&&car.haul42?.owner?.car!==car&&!locks.has(gap)&&!previous.some(a=>a.todo.some(t=>t.k0==="unlock"&&t.k===gap))}}')
 // 후진 주차한 차는 뒷문으로 적재한다. 카트의 실제 반회전과 옆 통행로를 모두 검사한다.
 .replace(/function trip40\(car,p,q\)\{[\s\S]*?(?=function attach40)/, `// 주차칸 사이 문 열고 타는 자리는 다른 차가 들어와도 계속 비워 둔다.
function berth42(f,x,z){
 for(const s of f.stalls){
  const X=x-s.px,Z=z-s.pz
  if(abs(X)>3||abs(Z)>3)continue
  const normal=X*s.fx+Z*s.fz
  if(normal<-.95||normal>.78)continue
  const u=abs(X*s.sx+Z*s.sz-s.lat)
  if(u>.23&&u<2.22)return false
 }
 return true
}
// 거점은 원래의 층당 10개 한도. 적재점과 반납점 옆에 비켜 걷는 길을 확보한다.
function trip40(car,p,q,front=false){
 const f=car.stall.f
 if(!f||f.key==='B2'||!f.walk[cell(q.x,q.z)])return
 const bank=bank40(f)
 for(const side of [-1,1]){
  const yaw=car.yaw+(front?PI:0),h=wrap(yaw+side*PI/2),dx=sin(h),dz=cos(h)
  // 범퍼와 나란히 밀고 양 끝에서 통로 쪽으로만 돌아 나온다.
  for(const away of [-.2,-.12,0,.25,.5,.85,1.25])for(const offset of [.85,.62,1.10,1.35]){
   const ex=q.x-sin(yaw)*away+dx*offset,ez=q.z-cos(yaw)*away+dz*offset
   if(!berth42(f,ex+dx*.484,ez+dz*.484)||!valid40(f,p,ex,ez,h)||!valid40(f,p,ex,ez,h+PI))continue
   for(const length of [4.2,3.2,2.7,2.35,3.6,2.05,2.5,3.0,3.85]){
    const x=ex-dx*length,z=ez-dz*length
    let c=bank.find(a=>!a.owner&&hypot(a.ox-x,a.oz-z)<.01&&abs(wrap(a.h-h))<.01)
    if(!c&&(bank.length>=10||bank.some(r=>hypot(r.ox-x,r.oz-z)<8)))continue
    if(!berth42(f,x+dx*.484,z+dz*.484))continue
    const ux=-sin(yaw),uz=-cos(yaw)
    if(![-.5,.0,.5,1,1.5].every(t=>f.E[cell(x+t*dx+.9*ux,z+t*dz+.9*uz)]&&f.E[cell(ex+t*dx+.9*ux,ez+t*dz+.9*uz)]))continue
    p.cart40=c
    let ok=true
    for(let i=0;i<=32&&ok;i++){
     const a=x+(ex-x)*i/32,b=z+(ez-z)*i/32
     ok=valid40(f,p,a,b,h)&&valid40(f,p,a,b,h+PI)
    }
    for(let j=0;j<=32&&ok;j++){
     const a=h+side*j*PI/32
     ok=valid40(f,p,x,z,a)&&valid40(f,p,ex,ez,a)
    }
    p.cart40=null
    if(!ok)continue
    if(!c){
     c={id:bank.length,ox:x,oz:z,h,x:x+.484*dx,z:z+.484*dz,yaw:h}
     bank.push(c)
    }
    c.turn=side;c.ex=ex;c.ez=ez;c.owner=p;c.releasedBy=null;car.haul42=c;c.stage='reserved'
    return c
   }
  }
 }
}
`)
 .replace('turn=wrap(t.h-p.yaw)','turn0=wrap(t.h-p.yaw),turn=abs(turn0)>PI-.0001?t.phase40==="atRack"?c.turn*PI:-c.turn*PI:turn0')
 .replace("   board.push(task('walk',{x:o.fx,z:o.fz,k:o.gap,n:i})",`   const sideCart=!i&&bagged&&!rear&&trip40(car,p,{x:o.fx,z:o.fz},true)
   if(sideCart)cartsBefore40(board,p,sideCart)
   board.push(task('walk',{x:o.fx,z:o.fz,k:o.gap,n:i})`)
 .replace("   }\n   board.push(task('line',{x:o.ox,z:o.oz,...",`    if(sideCart){
     board.push(task('line',{x:o.fx,z:o.fz,out:1}),task('unlock',{k:o.gap}))
     cartsAfter40(board,p,sideCart)
     board.push(task('walk',{x:o.fx,z:o.fz,k:o.gap,n:i}),task('lock',{k:o.gap}))
    }
   }
   board.push(task('line',{x:o.ox,z:o.oz,...`)
 .replace('  const bagged=car.give?',`  if(f.fi&&need){
   const occupied=f.spots.filter(s=>s.by)
   for(let i=0;i<need;i++){
    const j=free.findIndex((s,j)=>j>=i&&occupied.every(r=>hypot(r.x-s.x,r.z-s.z)>1.25)&&!crowdAt(f,s.x,s.z,null,.8))
    if(j>=0)free.splice(i,0,...free.splice(j,1))
    occupied.push(free[i])
   }
  }
  const bagged=car.give?`)
 // 주차된 카트의 벽 쪽이 아니라 미리 확보한 통행로 쪽으로 안내한다.
 .replace('  const want=atan2(tx-p.x,tz-p.z),near=[]',`  for(const c of f.bank40||[]){
   if(c.held&&c.owner!==p){
    const o=c.owner
    // 카트가 돌아설 때 이미 들어온 보행자는 바구니가 지나가는 반원 밖으로 비킨다.
    if(!o.v&&hypot(p.x-o.x,p.z-o.z)<1.34&&(p.stuck>1.5||p.clear42===c)){
     const dx=sin(c.h),dz=cos(c.h),t=(p.x-o.x)*dx+(p.z-o.z)*dz<0?-1.35:1.35
     const x=o.x+dx*t+dz*c.turn*.9,z=o.z+dz*t-dx*c.turn*.9
     if(f.walk[cell(x,z)]&&!carHere(f,x,z,p)){
      p.clear42=c;tx=x;tz=z
     }
    }else if(p.clear42===c)p.clear42=null
   }
   if(c.held||c.owner===p||hypot(c.x-p.x,c.z-p.z)>1.8||hypot(gx-c.x,gz-c.z)<.79)continue
   const dx=sin(c.h),dz=cos(c.h),ux=dz*c.turn,uz=-dx*c.turn
   const s=(p.x-c.x)*dx+(p.z-c.z)*dz,k=(p.x-c.x)*ux+(p.z-c.z)*uz
   // 차 문이 카트 옆에 있으면 앞뒤로 비켜 지나간 다음 차 쪽으로 돌아선다.
   const along=(gx-c.x)*dx+(gz-c.z)*dz,across=(gx-c.x)*ux+(gz-c.z)*uz
   if(c.releasedBy===p&&abs(along)<.78&&across<-.73&&k>-.8){
    const t=s<0?-.94:.94,b=abs(s)<.78?k:-.9
    tx=c.x+dx*t+ux*b;tz=c.z+dz*t+uz*b
    continue
   }
   const e=(tx-c.x)*dx+(tz-c.z)*dz,u=e>s?1:-1
   if(s*u>.31||e*u<-.68||k>1.14||k<-.76)continue
   const t=k<.8?-.83*u:.8*u
   tx=c.x+dx*t+ux*.92;tz=c.z+dz*t+uz*.92
  }
  const want=atan2(tx-p.x,tz-p.z),near=[]`)
 .replace('if(!w||carHere(f,x,z,p)||crowdAt(f,x,z,p,WIDE))break','if(!w||blocked40(f,x,z,p)||carHere(f,x,z,p)||crowdAt(f,x,z,p,WIDE))break')
}
if(G.Audit37?.walkSource){
 const prior=G.Audit37.walkSource
 G.Audit37.walkSource=s=>W.drive(prior(s))
}

// Same geometry in every view. Keep parked assets when the owner gets in.
W.garage=(T,root)=>{
 const pieces=[],mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.52,metalness:.38}),640)
 mesh.frustumCulled=false;mesh.count=0;root.add(mesh)
 const g=new T.Object3D(),wire=0x929fa5
 function part(x,y,z,w,h,d,rgb=wire){pieces.push([x,y,z,w,h,d,rgb])}
 for(const sign of [-1,1]){
  for(const e of [-1,1]){
   part(sign*.191,.078,e*.223,.046,.125,.105,0x343b40)
   part(sign*.191,.153,e*.223,.027,.117,.029)
  }
  part(sign*.202,.535,-.181,.024,.85,.027)
  part(sign*.204,.19,0,.03,.033,.49)
  part(sign*.218,.77,0,.025,.026,.585)
  for(let j=-3;j<=3;j++)part(sign*.218,.626,j*.094,.009,.287,.008)
  for(let j=0;j<3;j++)part(sign*.218,.53+j*.084,0,.013,.011,.578)
  for(let j=-3;j<=3;j++)part(j*.066,.626,sign*.285,.01,.29,.012)
  part(0,.763,sign*.284,.442,.026,.027)
 }
 part(0,.49,0,.453,.025,.59)
 part(0,.975,-.18,.478,.036,.043,0xb84236)
 const m=new Map(),color=new T.Color()
 return {
  take(rows,list){
   for(const a of list.values())if(a.haul40){a.haul40=null;a.cartView38=null}
   for(const r of rows||[]){
    const [id,x,z,h,held,goods,worker]=r,last=m.get(id)
    const a=held&&list.get(worker),c={x,z,h,px:last?.x??x,pz:last?.z??z,ph:last?.h??h,goods,a}
    m.set(id,c)
    if(a){a.haul40=c;a.cartView38={view:null};a.carry6=null}
   }
  },
  paint(u){
   let i=0
   for(const c of m.values()){
    let h=c.ph+arc(c.h-c.ph)*u,x=c.px+(c.x-c.px)*u,z=c.pz+(c.z-c.pz)*u
    const a=c.a
    if(a&&!a.skip36){a.ra=h;x=a.rx+.484*sin(h);z=a.ry+.484*cos(h)}
    const cs=cos(h),ss=sin(h)
    function put(dx,dy,dz,w,H,d,t){
     g.position.set(x+cs*dx+ss*dz,dy,z+cs*dz-ss*dx);g.rotation.y=h;g.scale.set(w,H,d);g.updateMatrix()
     mesh.setMatrixAt(i,g.matrix);mesh.setColorAt(i++,color.setHex(t))
    }
    for(const item of pieces)put(...item)
    if(c.goods){put(0,.677,0,.315,.354,.28,0xc7a579);put(0,.889,0,.18,.035,.027,0x865e50)}
   }
   mesh.count=i;mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  },
  dispose(){m.clear();mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose?.()}
 }
}


// Connect family starts and destinations through the public walk graph.
// Mark components that have an actual passenger lift landing.
const networks40=new WeakMap()
function network40(f){
 const n=f.nav
 if(networks40.has(n))return networks40.get(n)
 const part=new Int32Array(n.N).fill(-1),size=[],land=new Set()
 const allowed=i=>i>=0&&!n.privy[i]&&!n.sealed?.[i]&&!n.inWC38(n.X[i],n.Y[i])
 for(let i=0;i<n.N;i++){
  if(part[i]>=0||!allowed(i))continue
  const queue=[i]
  part[i]=i
  for(let j=0;j<queue.length;j++){
   const k=queue[j]
   for(let e=8*k;e<8*k+n.deg[k];e++){
    const l=n.links[e]
    if(part[l]===-1&&allowed(l)){part[l]=i;queue.push(l)}
   }
  }
  size[i]=queue.length
 }
 const at=(x,z)=>part[n.nearest(x,z,1.25)]
 for(const q of f.moves)if(q.out&&q.type==='elevator'&&q.path&&q.id.includes('고객')){
  const [,b,c]=q.path,d=hypot(b[0]-c[0],b[1]-c[1])||1
  for(const r of [.55,1.2,1.65]){
   const k=at(b[0]+(b[0]-c[0])*r/d,b[1]+(b[1]-c[1])*r/d)
   if(size[k]>30)land.add(k)
  }
 }
 const out={part,size,land,at}
 networks40.set(n,out);return out
}
W.start=(f,i)=>{
 const {part,size,land}=network40(f),k=part[i]
 // On the rooftop deck long detours around the private lounge can strand
 // the entire party. Use a public departure bay near a second walk target.
 if(f.key==='17F'&&!f.p.walk.some(v=>{
  const d=hypot(v[0]-f.nav.X[i],v[1]-f.nav.Y[i])
  return d>=3&&d<15&&network40(f).at(v[0],v[1])===k
 }))return false
 return k>=0&&size[k]>max(30,f.nav.N*.06)&&(!land.size||land.has(k))&&f.p.walk.some(v=>network40(f).at(v[0],v[1])===k&&hypot(v[0]-f.nav.X[i],v[1]-f.nav.Y[i])>=3)
}
W.same=(f,a,x,z)=>{
 const {at}=network40(f),k=at(a.x,a.y)
 return k>=0&&k===at(x,z)
}


// Cinema and garden have their own clock. Keep the reservation, the rendered actor
// and the clock together. Check the swept segment against guests before inserting it.
W.center=(nav,o,g,dt,after=false)=>{
 if(!g||!(dt>0&&dt<=1)||!o.r||!nav?.bins)return
 const x=g.x,z=g.y,dx=260+o.x-x,dz=18-o.y-z
 if(dx*dx+dz*dz<1e-12)return
 const h=nav.bin(x,z)
 let hi=1
 function cut(X,Z,r){
  const ax=X-x,az=Z-z,v=ax*dx+az*dz
  if(!(v>0))return
  const b=ax*ax+az*az-r*r,l=dx*dx+dz*dz
  if(b<=0){hi=0;return}
  const rem=v*v-l*b
  if(rem>0)hi=min(hi,max(0,(v-sqrt(rem))/l-.0001))
 }
 for(let j=h-90;j<=h+90;j+=90)for(let b=j-1;b<=j+1;b++)for(const a of nav.bins[b]||[]){
  if(a.path6||a===g)continue
  cut(a.x,a.y,.571);cut(a.rx,a.ry,.539)
 }
 if(hi>=1)return
 o.x=x-260+dx*hi;o.y=18-z-dz*hi
 if(!after){
  o.r.lag=(o.r.lag||0)+(1-hi)*dt;o.r.halt=true
  if(hi<.001)o.speed=0
 }
}

// Home38 can move a rendered foot after the cart update. Apply the same
// correction to the grip, preserving the mechanical turn chosen by push.js.
W.neutral=a=>{
 const k=a.cart7,b=k.follow40,q=k.obj
 a.ra=b.w
 q.yaw=b.w
 q.x=a.rx+b.length*sin(b.w)
 q.z=a.ry+b.length*cos(b.w)
}
// Request a short yielding manoeuvre from the native Party29 stepper. Leave
// its steering, portal checks, accepted path and audit timers under its control.
W.yieldGroup=(f,t)=>{
 if(!f.party29||!['1F','16F'].includes(f.key))return
 for(const g of f.party29.groups){
  if(g.home36||g.list.some(a=>a.wc33||a.ride6||a.o35||a.v36))continue
  for(const a of g.list){
   let q=a.still40
   if(!q||t<q.t||hypot(a.x-q.x,a.y-q.y)>.425){
    a.still40={t,x:a.x,y:a.y,next:t+138}
    continue
   }
   if(t<q.next||t<g.rest||t<g.pull40)continue
   const p=corridor(a,14)
   q.next=t+22
   if(!p)continue
   g.pull40=t+8
   a.escape29=p[2];a.evade29=t+13
   if(a===g.lead){g.heading=p[2];g.until=0}
  }
 }
}

// Account for people already queued at the tray-return point and those
// trying to leave it. The native FIFO still owns the actual transaction.
W.rackCost=(f,a,o,q,t)=>{
 const n=f.nav
 let w=o.fifo.length*11
 if(n.near(q[0],q[1],a,.58))w+=38
 if(a.skipUntil36>t&&a.skipRack36&&(a.skipRack36.q[0]<300)===(q[0]<300))w+=65
 if(a.chair<0&&o.fifo.length&&hypot(q[0]-a.x,q[1]-a.y)<1.1)w+=12
 return w
}

const curve40={"2":[29,54,79],"3":[30,49,84],"4":[6,24,69],"5":[22,53,67],"7":[29,54,79],"8":[41,66,91],"10":[33,58,83],"11":[21,46,71],"81":[37,62,87],"82":[36,61,83],"83":[5,30,55],"84":[29,54,79],"154":[11,40,71],"155":[29,54,79],"157":[30,53,78],"158":[65,73,92],"159":[33,58,83],"161":[21,46,71],"162":[5,30,55],"163":[45,70,95],"164":[35,47,57],"165":[21,46,71],"166":[16,50,66],"167":[24,57,93],"213":[12,42,52],"214":[45,70,95],"215":[14,29,58],"216":[11,36,71],"217":[19,57,80],"233":[51,70,94],"234":[45,70,95],"235":[53,69,88],"236":[5,30,55],"237":[37,62,87],"238":[5,30,55],"239":[37,62,87],"240":[25,44,59],"241":[45,70,95],"242":[30,50,71],"243":[41,66,91],"244":[20,51,81],"264":[48,58,90],"265":[5,30,55],"266":[9,34,59],"345":[34,55,75],"346":[5,30,55],"347":[41,66,91],"348":[18,41,76],"383":[45,70,95],"384":[5,30,55],"385":[41,66,91],"386":[29,54,79],"387":[17,43,73],"404":[9,34,59],"406":[45,70,95],"421":[5,22,59],"422":[47,80,95],"424":[17,50,73],"435":[9,34,59],"464":[5,30,55],"466":[45,70,95],"467":[33,58,83],"475":[5,30,55],"480":[5,30,55],"481":[45,70,95],"482":[13,38,63],"507":[27,57,83],"508":[21,61,71],"509":[47,61,88],"511":[5,30,55],"512":[13,68,92],"543":[13,36,54],"544":[45,70,95],"545":[29,54,79],"547":[29,35,60],"560":[45,70,95],"561":[5,30,55],"572":[5,30,55],"573":[56,73,82],"603":[30,61,87],"617":[33,58,83],"619":[45,70,95],"620":[45,70,95],"621":[10,49,74],"631":[29,54,79],"632":[13,38,63],"633":[18,27,52],"657":[13,38,63],"658":[33,58,83],"659":[33,43,77],"682":[48,71,86],"683":[9,29,49],"684":[41,66,91],"685":[11,62,87],"686":[37,62,87],"697":[10,39,92],"698":[41,66,91],"699":[45,70,95],"716":[45,59,87],"719":[45,70,95],"720":[12,29,72],"730":[49,68,78],"731":[18,49,71],"732":[9,34,59],"740":[29,45,90],"741":[20,58,68],"742":[5,45,76],"743":[5,30,55],"758":[16,25,51],"761":[53,69,83],"762":[37,62,87],"766":[45,70,95],"767":[9,36,64],"768":[37,62,87],"769":[33,58,83],"770":[15,26,47],"771":[34,68,79],"772":[35,63,75],"773":[8,35,58],"774":[10,39,56],"795":[9,34,59],"796":[45,70,95],"806":[5,30,55],"811":[14,45,91],"812":[9,17,59],"816":[10,19,35],"818":[28,45,93],"819":[13,45,68],"820":[33,58,83],"821":[7,17,58],"822":[5,30,55],"823":[5,30,55],"824":[29,58,76],"841":[36,74,86],"842":[54,64,91],"849":[10,44,51],"853":[41,66,91],"854":[45,70,95],"855":[31,71,83],"856":[36,61,80],"873":[18,39,86],"874":[14,27,58],"883":[15,30,89],"892":[45,70,95],"893":[15,47,75],"894":[45,70,95],"895":[9,31,68],"896":[5,30,55],"897":[17,38,76],"916":[6,49,80],"917":[45,70,95],"918":[5,41,75],"919":[45,70,95],"920":[66,78,89],"921":[20,55,69],"922":[45,70,95],"946":[11,40,81],"948":[37,62,87],"959":[7,19,50],"960":[13,19,56],"961":[45,70,95],"985":[45,70,95],"986":[37,62,87],"990":[46,64,81],"991":[12,38,57],"993":[45,70,95],"994":[27,47,72],"995":[24,41,72],"1011":[5,30,55],"1021":[18,54,70],"1022":[41,66,91],"1025":[45,70,95],"1026":[45,70,95],"1027":[5,30,55],"1030":[7,16,54],"1031":[45,70,95],"1032":[6,34,87],"1033":[27,42,71],"1034":[30,61,79],"1046":[45,70,95],"1048":[7,48,63],"1049":[21,46,71],"1060":[17,48,56],"1064":[21,38,84],"1065":[16,33,91],"1068":[9,34,59],"1069":[33,58,83],"1075":[51,63,86],"1076":[9,34,59],"1077":[5,30,55],"1078":[55,63,80],"1079":[28,72,89],"1095":[21,37,51],"1104":[13,38,63],"1106":[5,30,55],"1107":[57,78,90],"1114":[11,44,91],"1124":[15,45,60],"1125":[37,62,87],"1130":[26,35,56],"1132":[22,29,60],"1133":[16,54,84],"1174":[51,59,80],"1175":[17,42,67],"1226":[9,25,37],"1228":[45,70,95],"1230":[13,38,63],"1252":[13,38,63],"1253":[33,58,83],"1275":[45,70,95],"1276":[26,39,53],"1292":[45,70,95],"1293":[22,50,88],"1294":[5,30,55],"1295":[19,47,90],"1296":[32,75,88],"1317":[14,39,88],"1318":[17,35,81],"1333":[9,34,59],"1334":[53,82,93],"1335":[5,30,55],"1336":[35,81,92],"1355":[21,46,71],"1357":[8,31,51],"1358":[32,76,94],"1373":[45,70,95],"1374":[7,63,76],"1375":[7,43,77],"1392":[41,66,91],"1393":[17,42,67],"1406":[29,54,79],"1408":[5,30,55],"1409":[33,58,83],"1421":[21,46,71],"1422":[9,18,37],"1424":[8,55,87],"1442":[45,70,95],"1443":[6,46,89],"1444":[45,65,88],"1445":[14,45,73],"1459":[5,30,55],"1460":[35,44,78],"1461":[24,64,93],"1478":[46,67,88],"1479":[7,41,82],"1490":[54,64,80],"1491":[5,30,55],"1493":[33,58,83],"1510":[46,64,80],"1511":[17,42,67],"1512":[5,30,55],"1528":[41,66,91],"1529":[45,70,95],"1530":[31,45,73],"1531":[5,30,55],"1532":[32,60,94],"1533":[41,66,91],"1535":[29,54,79],"1536":[21,46,71],"1557":[43,68,82],"1558":[29,54,79],"1559":[5,30,55],"1560":[19,34,56],"1575":[5,30,55],"1576":[13,38,63],"1577":[19,50,78],"1580":[41,66,91],"1582":[29,54,79],"1583":[21,46,71]}
// Business minutes. Within the booked ride, keep the first passenger ahead
// until everyone has cleared the staff lift throat. No shift to a public lift.
W.pulse=(j,m)=>{
 const tune=curve40[j.i]
 const ride=j.ride
 if(!ride)return m
 const [a,b,n]=ride,r=j.right,l=j.left
 if(m>=b-.13&&r.k==='B1'){
  const left=j.c==='W',i=(left?n%3:2-n%3)*2+(n>=3?1:0)
  const cross=b-.096+i*.0122,e=cross+.016
  if(m<=cross)return max(b-.12999,b-.0655-max(0,cross-m)*.0325/(.026+.008*(i>>1)))
  if(m<e)return b-.0655+(m-cross)*.0325/.016
  const span=j.b-e,d=r.d,mid=min(.075,d*.47/58),h=min(d*.47,mid*67)
  const u=max(0,min(1,(m-e-mid)/(span-mid)))
  const s=m-e<mid?(m-e)*h/mid:h+(d-h)*bend40(tune,u)
  return b+(j.b-b)*min(1,s/(d||1))
 }
 if(tune&&m<=a&&l.k==='B1')return j.a+(a-j.a)*bend40(tune,(m-j.a)/(a-j.a||1))
 return m
}
function bend40(t,u){
 if(!t)return u
 const n=min(3,max(0,Math.floor(u*4))),v=u*4-n
 return ((n?t[n-1]:0)*(1-v)+(n===3?100:t[n])*v)*.01
}
// Home38 settles the visible feet in a second collision pass. If it
// proposes an oblique step, swivel the front of the cart first. Hold
// back until both the next grip and the basket have room to move.
W.follow=(a,b,x,z,free,apart,nav,cap)=>{
 const k=a.cart7,c=k.follow40
 if(!c)return [x,z]
 const dx=x-b.x,dz=z-b.z,g=hypot(dx,dz),L=c.length
 let w=c.w
 const prev=c.visible??w
 const straight=h=>W.axial(dx,dz,h)&&(!W.on42||abs(dx*cos(h)-dz*sin(h))<=.02)
 if(abs(arc(w-prev))<.24&&straight(w)&&hypot(b.rx-x,b.rz-z)<(W.on42?1e-7:.015)){c.visible=w;return [x,z]}
 const fit=(X,Z,t)=>{
  if(!free(X,Z)||!apart(X,Z))return false
  const s=sin(t),d=cos(t)
  for(const l of [L-.25,L,L+.25]){
   const ox=X+s*l,oz=Z+d*l
   if(!nav.free(ox,oz,W.on42?.272:.236)&&!(W.on42&&a.slide7&&free(ox,oz))||!apart(ox,oz))return false
  }
  if(W.on42&&!a.slide7)for(const l of [L-.475,L+.475])for(const v of [-.26,.26])
   if(!nav.free(X+s*l+d*v,Z+d*l-s*v,.02))return false
  return true
 }
 if(g>.000001&&!straight(w)){
  const theta=atan2(dx,dz),turn=arc(theta-w)
  w=arc(theta+(abs(turn)>PI*.5?PI:0))
 }
 const diff=arc(w-prev)
 const h=prev+max(-.23,min(.23,diff))
 if(fit(b.x,b.z,h))c.w=h
 else c.w=prev
 c.visible=c.w
 if(g<=.000001)return [b.x,b.z]
 if(!straight(c.w)){
  // A sideways correction from the crowd solver cannot drag a held
  // trolley. Let the nose lead and accept only the axial component.
  if(W.on42){
   const s=sin(c.w),d=cos(c.w),q=dx*s+dz*d
   const step=Math.sign(q)*min(abs(q),cap||g,.115)
   if(abs(step)>.001&&fit(b.x+s*step,b.z+d*step,c.w))return [b.x+s*step,b.z+d*step]
  }
  return [b.x,b.z]
 }
 if(fit(x,z,c.w))return [x,z]
 for(const f of [.67,.35,.13]){
  const X=b.x+dx*f,Z=b.z+dz*f
  if(fit(X,Z,c.w))return [X,Z]
 }
 return [b.x,b.z]
}
})(globalThis)
