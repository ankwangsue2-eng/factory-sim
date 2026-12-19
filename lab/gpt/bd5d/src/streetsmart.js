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
let nearPeople=[]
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
  if(obstacle(x,y)&&(exclude||!a.edge||dist(a.edge,[x,y])>.109))continue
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
// A waypoint cursor keeps every crossing on the designated painted arm. No navigation through a wall.
function begin(a,id,label){
 let start=a.from
 if(!to(a,id))return false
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
   if(lateral>c.hw+.62&&ahead(w)>-c.half-.41){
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
function follow(a,dt,speed=a.speed){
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
  let id=a.nodes[a.next];a.next++;a.from=id;footfall[id]++;a.held=0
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
     a.nodes=[a.nodes[a.next],...rev];a.p=a.nodes.map(i=>nodes[i]);a.next=1;a.task='양보';a.visit=null
    }
   }else if(a.next>1){a.next--;a.edge=null}
   a.detained=0;a.stuck=0;a.marker=a.pos;actLog.retreats=(actLog.retreats||0)+1
  }
  return false
 }
 a.journeys++;a.gait=0;a.walk=false;return true
}
const filmLine=[],marketHalls=Object.keys(named).filter(k=>/^B\d/.test(k)),homes4=fronts.map(h=>h.node),shops4=Object.keys(named).filter(k=>/^P/.test(k)&&!homes4.includes(named[k])).map(k=>named[k])
// Use recent visits, street junctions and occupied destinations to spread daily errands across the existing walking network.
const footfall=new Uint16Array(nodes.length),booked=new Uint16Array(nodes.length)
function errand(a){
 let best=-1e7,selected
 let broad=((a.journeys||0)+a.index)%4===1
 let ix=(a.index*13+footfall[a.from]+(a.journeys||1)*7)%homes4.length
 for(let k=0;k<homes4.length;k++){
  let i=homes4[(ix+37*k)%homes4.length],p=nodes[i],d=dist(a.pos,p)
  if(d<6||!broad&&d>88||a.trail?.includes(i))continue
  let occupied=actors.some(b=>b!==a&&(b.walk&&b.goal===i||b.from===i))
  if(occupied)continue
  let unvisited=paths[i].some(z=>!footfall[z[0]])
  let score=36*unvisited-32*booked[i]-18*footfall[i]-(broad?.176:.61)*d+10*sin(k*7.21+a.index*3.91)
  if(score>best){selected=i;best=score}
 }
 return selected
}
function wish(a){
 let targets=[],k=rand(),j=a.from
 let roam=errand(a)
 if(roam!=null&&(k>.48||[17,19,20,27,29,33].includes(a.index)&&k>.14))targets.push([roam,'이웃집 방문'])
 if(a.home==null)a.home=pick(homes4.filter(i=>dist(nodes[i],nodes[j])<58))
 if(a.bought&&a.home!==j&&rand()<.58){a.bought=false;targets.push([a.home,'귀가'])}
 if(k<.21&&dist(a.pos,nodes[named.queue])<135&&filmLine.length<5)targets.push([named.east,'극장 가는 길'])
 else if(k<.41&&a.index<34){
  let n=dist(a.pos,nodes[named.BS1])<dist(a.pos,nodes[named.BS2])?0:1
  if(!actors.some(b=>b.station===n||b.goal===named['BS'+(n+1)]&&b.walk))targets.push([named['BS'+(n+1)],'버스 타러 가는 길'])
 }else if(k<.71){
  let near=actors.filter(b=>b.shop&&dist(a.pos,b.pos)<113)
  if(near.length){let vendor=pick(near);targets.push([customerNode[vendor.shop],'장 보러 가는 길']);a.visit=vendor}
 }
 let options=(rand()<.49?shops4:homes4),ix=options.filter(n=>n!==j&&dist(nodes[n],a.pos)<76&&dist(nodes[n],a.pos)>5&&!a.trail?.includes(n))
 if(ix.length)targets.push([pick(ix),options===shops4?'가게 방문':'이웃집 방문'])
 targets.push([pick(homes4),'이웃집 방문'])
 for(let [i,l]of targets)if(i!=null&&begin(a,i,l)){booked[i]++;if(l!=='장 보러 가는 길')a.visit=null;actLog.choices++;return}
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
 if(a.sit||a.shop)return neighbour(a,dt,t)
 if(passenger(a,dt))return
 if(a.walk){
  if(!follow(a,dt))return
  if(a.task==='극장 가는 길'){a.inLine=true;filmLine.push(a);a.task='극장 줄';return}
  if(a.from===named.BS1||a.from===named.BS2){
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
