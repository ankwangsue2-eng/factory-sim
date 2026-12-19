// Local steering uses a separate occupancy grid. Bresenham-like eye rays use the wall mask only.
function unpackSpace(data,w,h){
 let a=new Uint8Array(w*h/8),s=atob(data),j=0;
 for(let i=0;i<s.length;){let b=s.charCodeAt(i++);if(b===242){let n=s.charCodeAt(i++);a.fill(s.charCodeAt(i++),j,j+n);j+=n}else a[j++]=b}
 if(j!==a.length)throw Error('보행 여유 폭 자료')
 return (x,y)=>{let ix=round(x*8),iy=round(y*8),k=iy*w+ix;return ix<0||iy<0||ix>=w||iy>=h||(a[k>>3]&(128>>(k&7)))}
}
const obstacle=unpackSpace(walkMask,2112,1884),blind=unpackSpace(sightMask,136,120)
const actLog={tags:0,countdowns:0,hides:0,found:0,seekerChanges:0,bandJumps:0,bandRaised:0,bandSwitch:0,throws:0,hops:0,skipped:0,recovered:0,turns:0,miss:0,tickets:0,entered:0,purchases:0,greetings:0,passes:0,choices:0,redStops:0,collisionWaits:0}
function underEye(p,q){
 let n=Math.ceil(dist(p,q)*14)
 for(let k=1;k<n;k++)if(blind(mix(p[0],q[0],k/n)-14,mix(p[1],q[1],k/n)-111))return false
 return true
}
function face(a,d,dt){
 let d0=d-a.dir;a.dir+=cl(atan2(sin(d0),cos(d0)),-10.1*dt,10.1*dt)
}
function rest(a,dt){a.gait=max(0,(a.gait||0)-dt*6.9)}
const nearPeople=[]
function nearest(a,p,rx){
 for(let o of actors)if(o!==a&&!o.riding&&o.pos&&abs(o.pos[0]-p[0])<rx&&dist(o.pos,p)<rx)return o
}
function stride(a,target,dt,v,exclude=false){
 let p=a.pos,d=dist(p,target)
 if(d<.015){rest(a,dt);return true}
 if(!dt)return false
 let D=angle(p,target),step=min(d,dt*v),pause=a.stuck||0;
 nearPeople.length=0
 for(let b of actors)if(a!==b&&!b.riding&&b.pos&&abs(p[0]-b.pos[0])<1.36&&abs(p[1]-b.pos[1])<1.36)nearPeople.push(b)
 let best=-100,candidate,dir,dev=0
 for(let off of [0,-.52,.52,-.98,.98,-1.43,1.43,-1.82,1.82,-2.32,2.32,PI]){
  let d0=D+off,x=p[0]+step*cos(d0),y=p[1]+step*sin(d0)
  if(obstacle(x,y))continue
  if(!trafficCheck([x,y]))continue
  if(x>23.91&&x<24.77&&y>118.585&&y<119.213)continue
  if(x>26.33&&x<30.04&&y>119.05&&y<119.66&&a.index>=12)continue
  let cost=cos(off)-abs(off)*.064+(off<0?.052:0)
  for(let b of nearPeople){
   let X=x-b.pos[0],Y=y-b.pos[1],r=X*X+Y*Y
   if(r>.904)continue
   let rr=b.index<12&&a.index<12?.369:.426;
   if(r<rr*rr){cost=-200;break}
   let u=(p[0]-b.pos[0])**2+(p[1]-b.pos[1])**2
   if(u>r&&r<.5625)cost-=min(3,(u-r)/step*1.79*(.5625-r)*2.6)
  }
  if(cost>best){candidate=[x,y];dir=d0;best=cost;dev=off}
  if(!off&&cost>.921)break
 }
 if(best<-.105&&pause<.724||!candidate){
  a.stuck=pause+dt;face(a,D,dt);rest(a,dt);if(!pause)actLog.collisionWaits++;return false
 }
 if(dev&&!a.ceding)actLog.passes++;a.ceding=!!dev
 a.stuck=abs(dev)>1.3?pause+dt:0
 let [x,y]=candidate;a.pos=[x,y,a.index<12?.077:ground(x,y)]
 face(a,dir,dt);a.steps+=step/(.68*a.scale*(v>1.6?1.26:1));a.gait=min(v>1.55?1.282:1,(a.gait||0)+dt*9)
 return dist(candidate,target)<.015
}
// A front step, bus bay, counter and narrow game passage have one queue each.
// A resident's reservation expires on arrival, a change of task or giving way.
const portals=new Map()
const districtLog={alleyStarts:0,alleyPasses:0,deliveries:0,returns:0,eastErrands:0,leases:0,portalWaits:0,reroutes:0}
const eastVisits=[['P305','보건약국 들르기'],['P390','신흥이용원 들르기'],['P288','진솔상회 장보기']].filter(([k])=>named[k]!=null)
const rounds=(plan.w.alleys||[]).map(r=>({id:r.id,route:r.route,tries:0,seen:false,owner:null}))
let pending=rounds.length,walkClock=0
const byEndpoint=new Map()
let maxHistory=2
for(let r of rounds){
 if(r.route.length<2||r.route.some((j,k)=>!nodes[j]||k&&!paths[j].some(e=>e[0]===r.route[k-1])))throw Error('연결 안 된 골목 '+r.id)
 maxHistory=max(maxHistory,r.route.length)
 for(let track of [r.route,r.route.slice().reverse()]){
  let tail=track.at(-1)
  if(!byEndpoint.has(tail))byEndpoint.set(tail,[])
  byEndpoint.get(tail).push({r,track})
 }
}
function crossedStep(a,id){
 if(!pending)return
 let list=a.traces
 if(!list)list=a.traces=[a.from]
 if(list.at(-1)!==id)list.push(id)
 if(list.length>maxHistory)list.shift()
 let choices=byEndpoint.get(id)
 if(!choices)return
 for(let {r,track} of choices){
  if(r.seen||list.length<track.length)continue
  if(track.every((x,j)=>x===list[list.length-track.length+j])){
   r.seen=true;r.owner=null;r.time=walkClock;r.by=a.index;pending--;districtLog.alleyPasses++
  }
 }
}
function leavePortal(a){
 if(a.counter!=null&&portals.get(a.counter)===a)portals.delete(a.counter)
 a.counter=null
 if(a.round?.owner===a)a.round.owner=null
 a.round=null
}
function blockedDoor(id,a){
 return portals.has(id)&&portals.get(id)!==a||actors.some(b=>b!==a&&!b.game&&!b.riding&&((b.walk&&b.goal===id)||dist(b.pos,nodes[id])<.49))
}
function reserve(a,id){
 if(id==null||portals.has(id))return
 a.counter=id;portals.set(id,a);districtLog.leases++
}
function serviceLane(p){
 const [x,y]=p
 // The game occupies the north part of the paved alley. Keep to its south
 // shoulder, even if a map waypoint lies directly under the rubber band.
 if(x>26.25&&x<30.89&&y>118.18&&y<119.88)return [x,118.0625]
 if(x>25.2&&x<25.71&&y>118.8&&y<119.09)return [x,118.224]
 return p
}
function startRound(a){
 if(!pending)return false
 let task,course,best=Infinity
 for(let r of rounds){
  if(r.seen||r.owner&&walkClock-r.since<230)continue
  let u=r.route[0],v=r.route.at(-1),du=dist(nodes[u],a.pos),dv=dist(nodes[v],a.pos)
  // Prefer the nearer entrance. If that doorway is in use, try another loop first.
  let cost=min(du,dv)+min(3,r.tries)*19
  if(cost>=best)continue
  let dest=du<dv?v:u
  if(blockedDoor(dest,a))continue
  best=cost;task=r;course=du<dv?r.route:r.route.slice().reverse()
 }
 if(!task)return false
 let offset=a.from===course[0]?1:0
 if(!begin(a,course[offset],'동네 한 바퀴'))return false
 for(let j=offset+1;j<course.length;j++){a.nodes.push(course[j]);a.p.push(serviceLane(nodes[course[j]]))}
 a.goal=course.at(-1);a.to=a.goal
 reserve(a,a.goal)
 a.round=task;task.since=walkClock;task.owner=a;task.tries++;districtLog.alleyStarts++
 return true
}
function merchantBreak(a,t){
 const m=a.merchant
 if(t<m.next||a.customer||actors.some(b=>b.visit===a||b!==a&&b.merchant&&!b.shop))return false
 let candidates=shops4.filter(v=>dist(nodes[v],a.pos)>44&&dist(nodes[v],a.pos)<105&&!blockedDoor(v,a)&&!a.trail?.includes(v))
 if(!candidates.length){m.next=t+8;return false}
 a.from=m.stall
 if(!begin(a,pick(candidates),'이웃 가게 배달'))return false
 a.shop=null;a.arm=null;a.elbow=null;a.lean=0;a.look=0;m.away=true
 reserve(a,a.goal);districtLog.deliveries++
 return true
}
function returnToStall(a,t){
 let m=a.merchant
 if(a.from===m.stall&&dist(a.pos,nodes[m.stall])<.67){
  a.shop=m.shop;a.dir=m.dir;a.task='가게 지기';a.look=0;a.gait=0;a.pos[2]=.107
  m.away=false;m.next=t+310+a.index%4*11
  districtLog.returns++
 }else if(!begin(a,m.stall,'가게로 돌아가기'))a.idle=.8
}

// A waypoint cursor keeps every crossing on the designated painted arm. No navigation through a wall.
function begin(a,id,label){
 if(!to(a,id))return false
 leavePortal(a);a.p=a.p.map(serviceLane);a.traces=[a.from];a.marker=a.pos;a.detained=0;a.held=0
 a.around=null;a.allowCar=null;a.next=1;a.task=label;a.walk=true;a.idle=0;a.stuck=0;a.goal=id
 a.trail=(a.trail||[]).concat(id).slice(-12);return true
}
// When a walker and a stopped vehicle share a bend, search around the bumper within the same paved surface.
function clearBumper(a){
 let c=traffic.find(b=>b.v<.26&&inHull(a.pos,b,b.pos,b.dir,1.86))
 let lane=a.pos[0]>17&&a.pos[0]<36&&a.pos[1]>116&&a.pos[1]<127
 if(!c&&!lane)return false
 if(!c)c={pos:a.pos,dir:0,hw:20,half:3}

 let start=a.pos,n=a.next,limit=0
 // Pick a free pocket beside the lane, never force a vehicle through an actor.
 let ca=cos(c.dir),sa=sin(c.dir),gap=w=>abs((w[0]-c.pos[0])*sa-(w[1]-c.pos[1])*ca)
 let ahead=w=>(w[0]-c.pos[0])*ca+(w[1]-c.pos[1])*sa
 let pocket=-1,least=1e4
 let swept=c.p?[0,.9,1.8,2.7,3.6,4.5,5.4].map(d=>placeCar(c,c.s+d)):null
 while(n+1<a.p.length&&dist(a.p[n],start)<3.7)n++
 let q=a.p[n],key=(x,y)=>round(x*4)*2048+round(y*4),open=[start],links=[-1],seen=new Set([key(...start)])
 let best=0,score=dist(start,q)
 for(let j=0;j<open.length&&j<480;j++){
  let t=open[j]
  for(let [u,v] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   let x=t[0]+u*.25,y=t[1]+v*.25,w=[x,y],k=key(x,y)
   if(seen.has(k))continue;seen.add(k)
   if(obstacle(x,y)||obstacle((x+t[0])/2,(y+t[1])/2)||!trafficCheck(w)||nearest(a,w,.46)||!trafficCheck(mid(t,w)))continue
   if(lane&&x>26.27&&x<30.04&&y>118.96&&y<119.74)continue
   if(x>23.84&&x<24.82&&y>118.51&&y<119.3)continue
   let d=dist(q,w)
   if(d<score){best=open.length;score=d}
   let lateral=gap(w)
   if(swept&&lateral>c.hw+.77&&ahead(w)>-c.half-.41&&!swept.some(([p,d])=>inHull(w,c,p,d,.62))){
    let price=dist(w,start)+d*.15+.48*abs(lateral-1.68)
    if(price<least){least=price;pocket=open.length}
   }
   open.push(w);links.push(j)
   if(score<.23)break
  }
  if(score<.23)break
 }
 if(pocket<0&&(!best||score>.61))return false
 let turn=[]
 if(pocket>=0){best=pocket;n=a.next;a.allowCar={c,at:c.s,age:0}}else turn.push(q)
 while(best){turn.push(open[best]);best=links[best]}
 a.dodgeTime=0;a.around=turn;a.rejoin=n;a.detained=0;a.marker=a.pos;return true
}
// An oscillating walk can keep resetting the ordinary 3.7s dead-end timer.
// Detect lack of displacement separately. Flood only the neighbourhood on the
// same 12.5 cm obstacle raster used for steering. Every detour is actually walked.
const pocketSpan=161,pocketMid=80,pocketCentre=pocketMid*(pocketSpan+1),
 pocketPrev=new Int16Array(pocketSpan*pocketSpan),pocketQueue=new Int16Array(pocketSpan*pocketSpan),
 pocketXY=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
function findYield(a){
 let reach=a.yieldCount>1?10:5
 let [u,v]=a.pos,originX=round(u*8),originY=round(v*8)
 let other=nearest(a,a.pos,1.45),wait=other&&!other.game&&!other.sit&&!other.shop
 if(wait&&other.yieldUntil>walkClock){a.priorityUntil=walkClock+2;return false}
 const blocking=actors.filter(b=>b!==a&&!b.riding&&abs(b.pos[0]-u)<reach+.5&&abs(b.pos[1]-v)<reach+.5)
 const closeCars=traffic.filter(c=>abs(c.pos[0]-u)<reach+8&&abs(c.pos[1]-v)<reach+8)
 let p=[0,0]
 pocketPrev.fill(-1);pocketPrev[pocketCentre]=pocketCentre;pocketQueue[0]=pocketCentre
 let end=1
 for(let j=0;j<end;j++){
  let k=pocketQueue[j],x0=k%pocketSpan,y0=floor(k/pocketSpan)
  for(let [dx,dy] of pocketXY){
   let ix=x0+dx,iy=y0+dy,h=ix+iy*pocketSpan
   if(abs(ix-pocketMid)>reach*8||abs(iy-pocketMid)>reach*8||pocketPrev[h]!==-1)continue
   let x=(originX+ix-pocketMid)/8,y=(originY+iy-pocketMid)/8
   if(obstacle(x,y))continue
   if(x>23.88&&x<24.81&&y>118.54&&y<119.26||x>26.28&&x<30.08&&y>118.99&&y<119.73)continue
   if(dx&&dy&&(obstacle(x-dx/8,y)||obstacle(x,y-dy/8)))continue
   p[0]=x;p[1]=y
   let hit=false
   for(let b of blocking)if((x-b.pos[0])**2+(y-b.pos[1])**2<.45*.45){hit=true;break}
   if(hit)continue
   for(let b of closeCars)if(inHull(p,b,b.pos,b.dir,.42)){hit=true;break}
   if(hit)continue
   pocketPrev[h]=k;pocketQueue[end++]=h
  }
 }
 // Prefer a free graph junction outside the bottleneck, not an unattached
 // point. Never re-anchor until the person has physically reached that node.
 let winner=-1,idx=-1,best=Infinity
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i]
  if(abs(n[0]-u)>reach||abs(n[1]-v)>reach||paths[i].length<1)continue
  let q=serviceLane(n),ix=round(q[0]*8)-originX,iy=round(q[1]*8)-originY
  if(abs(ix)>pocketMid||abs(iy)>pocketMid)continue
  let k=pocketCentre+ix+iy*pocketSpan,d=dist(q,a.pos)
  if(pocketPrev[k]<0||d<1.53||blocking.some(b=>dist(b.pos,q)<.68))continue
  let cost=.54*d+(paths[i].length>2?0:1.03)
  if(other)cost-=min(3,dist(q,other.pos)*.91)
  if(i===a.from)cost+=1.68
  if(!other&&a.p?.[a.next])cost+=.58*dist(q,a.p[a.next])
  if(cost<best){best=cost;winner=i;idx=k}
 }
 if(winner<0)return false
 let via=[],lastStep=0
 for(let k=idx;k!==pocketCentre;k=pocketPrev[k]){
  let parent=pocketPrev[k]
  if(k!==idx&&k-parent===lastStep)continue
  lastStep=k-parent
  via.push([(originX+k%pocketSpan-pocketMid)/8,(originY+floor(k/pocketSpan)-pocketMid)/8])
 }
 leavePortal(a)
 a.task='비켜 걷기';a.goal=winner;a.visit=null;a.traces=[];a.allowCar=null
 a.nodes=[a.from,winner];a.p=[a.pos,serviceLane(nodes[winner])]
 a.next=1;a.around=via;a.rejoin=1;a.dodgeTime=0;a.edge=null;a.stuck=0;a.detained=0;a.marker=a.pos
 if(wait){a.yieldUntil=walkClock+4.25;other.priorityUntil=walkClock+4.25}
 districtLog.reroutes++
 return true
}
function watchProgress(a,dt){
 if(!a.watch||dist(a.pos,a.watch)>1.32){a.watch=a.pos;a.watchFor=0;a.yieldCount=0}
 else if((a.watchFor+=dt)>8.1+a.index%6*.32&&!(a.priorityUntil>walkClock)){
  a.watchFor=0;a.yieldCount++;findYield(a)
 }
}

function follow(a,dt,speed=a.speed){
 watchProgress(a,dt)
 if(a.around?.length){
  let t=a.around.at(-1)
  if(stride(a,t,dt,speed,true))a.around.pop()
  if(!a.around.length){a.next=a.rejoin;a.around=null}
  if((a.dodgeTime=(a.dodgeTime||0)+dt)>8||a.stuck>1.17){a.around=null;a.allowCar=null}
  return false
 }
 if(a.allowCar){
  let v=a.allowCar,c=v.c
  if((v.age+=dt)<5.7&&c.s-v.at<c.half*2+1.8&&c.s>=v.at&&dist(a.pos,c.pos)<c.half+4){
   rest(a,dt);face(a,angle(a.pos,c.pos),dt);return false
  }
  a.allowCar=null
 }
 if(a.next>=a.nodes.length)return true
 let q=a.p[a.next],p=a.p[a.next-1],d=dist(p,q),point=a.pos;
 let along=d?cl(((point[0]-p[0])*(q[0]-p[0])+(point[1]-p[1])*(q[1]-p[1]))/(d*d),0,1):0
 a.edge=mid(p,q,along)
 let length=dist(q,point),goal=length<.57?q:mid(p,q,min(1,along+.578/max(.001,d)))
 let blocked=false
 if(a.next===a.p.length-1&&length<.68&&nearest(a,q,.429)&&a.task!=='극장 입장')blocked=true
 if(blocked){a.held=(a.held||0)+dt;rest(a,dt)}
 else{a.held=0;stride(a,goal,dt,speed)}
 if(dist(q,a.pos)<.081||(length<.659&&a.held>1.64)){
  let id=a.nodes[a.next];a.next++;crossedStep(a,id);a.from=id;footfall[id]++;a.held=0
  if(gateMap.has(id))eventCount.trips++
 }
 if(a.next<a.nodes.length){
  if(!a.marker||dist(a.marker,a.pos)>.79){a.marker=a.pos;a.detained=0}
  else if((a.detained+=dt)>3.67+a.index%3*.31){
   if(clearBumper(a))return false
   // On a single-file link one walker backs up to the previous branching point.
   let j=max(0,a.next-1)
   while(j>0&&paths[a.nodes[j]].length<3)j--
   if(a.nodes[j]!==a.from||a.next===1){
    let rev=a.nodes.slice(j,a.next).reverse()
    if(rev.length){
     leavePortal(a);a.nodes=[a.nodes[a.next],...rev];a.p=a.nodes.map(i=>serviceLane(nodes[i]));a.next=1;a.task='양보';a.visit=null
    }
   }else if(a.next>1){a.next--;a.edge=null}
   a.detained=0;a.stuck=0;a.marker=a.pos;actLog.retreats=(actLog.retreats||0)+1
  }
  return false
 }
 leavePortal(a);a.journeys++;a.gait=0;a.walk=false;return true
}
const filmLine=[],marketHalls=Object.keys(named).filter(k=>/^B\d/.test(k)),homes4=fronts.map(h=>h.node),shops4=Object.keys(named).filter(k=>/^P/.test(k)&&!homes4.includes(named[k])).map(k=>named[k])
// Use recent visits, street junctions and occupied destinations to spread daily errands across the existing walking network.
const footfall=new Uint16Array(nodes.length),booked=new Uint16Array(nodes.length)
function errand(a){
 let best=-1e7,selected
 let broad=((a.journeys||0)+a.index)%4===1||walkClock>1500
 let ix=(a.index*13+footfall[a.from]+(a.journeys||1)*7)%homes4.length
 for(let k=0;k<homes4.length;k++){
  let i=homes4[(ix+37*k)%homes4.length],p=nodes[i],d=dist(a.pos,p)
  if(d<6||!broad&&d>88||a.trail?.includes(i))continue
  let occupied=actors.some(b=>b!==a&&(b.walk&&b.goal===i||b.from===i))
  if(occupied)continue
  let unvisited=paths[i].some(z=>!footfall[z[0]])
  let score=36*unvisited-32*booked[i]-18*footfall[i]-(broad?.176:.61)*d+10*sin(k*7.21+a.index*3.91)
  if(walkClock>1220&&!footfall[i]&&!portals.has(i))score+=550
  if(score>best){selected=i;best=score}
 }
 return selected
}
function wish(a){
 let targets=[],k=rand(),j=a.from
 if(a.merchant)return returnToStall(a,walkClock)
 if(pending&&([17,19,20,27,29,33].includes(a.index)||walkClock>1320||k<.19)&&startRound(a))return
 if((k>.42&&k<.505||dist(a.pos,[183,151])<61&&k>.93)&&eastVisits.length){
  let [key,label]=pick(eastVisits)
  if(!a.trail?.includes(named[key]))targets.push([named[key],label])
 }
 let roam=errand(a)
 if(roam!=null&&(!pending&&!footfall[roam]&&k>.24||k>.48||[17,19,20,27,29,33].includes(a.index)&&k>.14))targets.push([roam,'이웃집 방문'])
 if(a.home==null)a.home=pick(homes4.filter(i=>dist(nodes[i],nodes[j])<58))
 if(a.bought&&a.home!==j&&rand()<.58){a.bought=false;targets.push([a.home,'귀가'])}
 if(k<.21&&dist(a.pos,nodes[named.queue])<135&&filmLine.length<5)targets.push([named.east,'극장 가는 길'])
 else if(k<.41&&a.index<34){
  let n=dist(a.pos,nodes[named.BS1])<dist(a.pos,nodes[named.BS2])?0:1
  if(!actors.some(b=>b.station===n||b.goal===named['BS'+(n+1)]&&b.walk))targets.push([named['BS'+(n+1)],'버스 타러 가는 길'])
 }else if(k<.71){
  let near=actors.filter(b=>b.shop&&!b.customer&&dist(a.pos,b.pos)<113)
  if(near.length){let vendor=pick(near);targets.push([customerNode[vendor.shop],'장 보러 가는 길']);a.visit=vendor}
 }
 let options=(rand()<.49?shops4:homes4),ix=options.filter(n=>n!==j&&dist(nodes[n],a.pos)<76&&dist(nodes[n],a.pos)>5&&!a.trail?.includes(n))
 if(ix.length)targets.push([pick(ix),options===shops4?'가게 방문':'이웃집 방문'])
 targets.push([pick(homes4),'이웃집 방문'])
 for(let [i,l]of targets){
  if(i==null||i===a.from)continue
  if(l!=='극장 가는 길'&&blockedDoor(i,a)){districtLog.portalWaits++;continue}
  if(!begin(a,i,l))continue
  if(l!=='극장 가는 길')reserve(a,i)
  if(eastVisits.some(x=>l===x[1]))districtLog.eastErrands++
  booked[i]++;if(l!=='장 보러 가는 길')a.visit=null;actLog.choices++;return
 }
 a.visit=null;a.idle=.37
}
function newGuest(i,from,toKey,label,advance=0){
 let n=k=>named[k]??k,a=spawn(i,at(nodes[n(from)],.055));a.from=n(from)
 if(!begin(a,n(toKey),label))throw Error(label)
 a.dir=angle(a.p[0],a.p[1]);if(fronts.some(h=>h.node===a.from))a.home=a.from
 for(let n=0;n<advance*20;n++)if(follow(a,.05))break
 return a
}
function dropIn(a,dt,t){
 if(a.ticketed||a.inLine)return lineStep(a,dt,t)
 if(a.shop&&merchantBreak(a,t))return
 if(a.sit||a.shop)return neighbour(a,dt,t)
 if(passenger(a,dt))return
 if(a.walk){
  if(!follow(a,dt))return
  if(a.task==='극장 가는 길'){a.inLine=true;filmLine.push(a);a.task='극장 줄';return}
  if(a.task==='버스 타러 가는 길'&&(a.from===named.BS1||a.from===named.BS2)){
   let i=a.from===named.BS1?0:1
   if(!actors.some(b=>b.station===i)){a.station=i;a.task='버스 대기';a.dir=i?PI:0;return}
  }
  if(a.visit&&a.from===customerNode[a.visit.shop]){a.task='값을 치르는 중';a.idle=3.5+rand()*2.1;a.visit.customer=a;a.dir=angle(a.pos,a.visit.pos)}
  else {a.idle=1.6+rand()*4.16;a.task=homes4.includes(a.from)?'마당에서 인사':'둘러보기'}
 }else if((a.idle-=dt)<=0){
  if(a.task==='값을 치르는 중'){a.visit.customer=null;a.visit=null;actLog.purchases++;a.bought=true}
  a.arm=null;a.elbow=null;a.lean=0;a.spread=0;a.look=null;wish(a)
 }else{
  let paying=a.task==='값을 치르는 중'
  a.arm=paying?[-.49,-.955-.14*sin(2.6*t)]:a.task==='마당에서 인사'?[.06,-.67]:null
  a.lean=paying?.126:.041*sin(t*3.7)
  if(paying){
   let m=a.index%3,reach=cl(1.37-abs(a.idle-1.372),0,1),pick=cl(a.idle-2.3,0,1)
   a.look=.28*pick+.044*sin(t*2.134);a.lean=.061+.158*pick+.067*reach
   a.spread=.055*pick;a.arm=[-.206-.31*pick,-.376-reach*.773-pick*.32]
   a.elbow=[-.48-.22*m,-1.054+reach*.778]
   if(m===2){a.arm.reverse();a.elbow.reverse()}
  }
 }
}
const usherPos=n=>[95.11739+.74*n,155.85275-.14*n]
function lineStep(a,dt,t){
 let ix=filmLine.indexOf(a)
 if(ix>=0){
  if(!ix&&a.payTime>0){
   a.arm=[-.116,-1.13];a.lean=.156;a.payTime-=dt;a.task='매표 중'
   if(a.payTime<=0){
    a.arm=null;a.lean=0;a.task='극장 입장';actLog.tickets++;filmLine.shift();a.inLine=false;a.ticketed=1
   }
  }else{
   let q=usherPos(ix)
   if(ix&&!a.queued&&a.pos[0]>99.32&&a.pos[1]<154.5)q=[99.2,154.68]
   else a.queued=true
   if(stride(a,q,dt,.941)&&dist(q,usherPos(ix))<.01){
    face(a,PI-.17,dt);a.task='극장 줄'
    if(!ix)a.payTime=2.54+rand()*2.9
   }
  }
 }else{
  const stages=[[95.65,155.063],[95.51,153.12],[94.49,153.331],nodes[named.T01],[93.39,152.39],[94.77,152.096],nodes[named.fore]]
  if(a.ticketed===5&&a.idle>0){a.idle-=dt;rest(a,dt);return}
  if(a.ticketed<=stages.length){
   if(stride(a,stages[a.ticketed-1],dt,1.07)){a.ticketed++;if(a.ticketed===5){a.idle=1.2+rand()*.91;actLog.entered++}}
  }else{
   a.ticketed=0;a.from=named.fore;a.walk=false;a.task='영화관 앞';a.idle=.66
  }
 }
}
function neighbour(a,dt,t){
 if(a.sit){
  let friend=actors[a.partner]
  if(a.nextTurn==null||t>a.nextTurn){a.nextTurn=t+2.52+rand()*3.13;a.speak=!friend.speak&&rand()<.86;actLog.greetings++}
  let target=actors.find(o=>!o.sit&&!o.shop&&!o.riding&&dist(a.pos,o.pos)<3.37)
  let d=angle(a.pos,target?.pos||friend.pos)-a.dir
  a.look=cl(atan2(sin(d),cos(d)),-.79,.79)+.061*sin(t*4.1)
  a.arm=[-.64-.16*sin(t*.91),a.speak?-.794-.22*sin(t*3.427):-.44];a.elbow=[-.734,a.speak?-.864-.24*cos(t*4.71):-.71]
  a.lean=(a.speak?.067:.013)*sin(t*4.02)
 }else{
  let sell=a.customer||nearest(a,a.pos,1.84)
  a.look=sell?.197*sin(t*3):.35*cos(t*.85+a.index);a.lean=sell?.222:.062*sin(t*2)
  let offer=a.customer?cl(1.47-abs(a.customer.idle-1.54),0,1):0,point=sin(.94*t+a.index)
  a.lean=sell?.09+.066*offer:.094+.068*point
  a.elbow=sell?[-.533,-.927+.619*offer]:[-.365-.19*point,-.242]
  a.arm=sell?[-.262,-.425-.571*offer+.055*point]:[-.326-.112*point,-.122]
  if(a.index%2){a.elbow.reverse();a.arm.reverse()}
 }
}
