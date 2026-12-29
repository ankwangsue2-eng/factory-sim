/* AN'S · ci/19 c783bae2 · metres and cumulative game minutes. No clock of its own.
   Load with Supply33 D, Moments17 v06 and Motions30 E. No mutation of floor or engine files. */
;(function(G){
'use strict'
const config={"floor":"14F","ground":59.9,"units":[{"id":"직원식당","name":"직원 식당","dayId":"직원식당","h":[[690,794,794],[910,936,936],[1020,1098,1098]],"points":{"hot":{"x":306.7,"z":-58.18,"yaw":3.1416,"top":1.01,"gap":0.32,"label":"볶음 화구"},"side":{"x":309.1,"z":-58.18,"yaw":3.1416,"top":1.01,"gap":0.32,"label":"솥"},"cold":{"x":309.53,"z":-55.65,"yaw":1.5708,"top":0.91,"gap":0.32,"label":"냉장고"},"wash":{"x":307.05,"z":-51.28,"yaw":3.1416,"top":0.91,"gap":0.32,"label":"세척 싱크"},"dish":{"x":308.625,"z":-48.67,"yaw":0,"top":0.91,"gap":0.32,"label":"퇴식 세척"},"raw":{"x":308.12,"z":-53.825,"yaw":-1.5708,"top":0.91,"gap":0.32,"label":"전처리대"},"pass":{"x":302.63,"z":-52.236,"yaw":0,"top":0.91,"gap":0.32,"label":"배식대"},"rice":{"x":304.27,"z":-51.95,"yaw":-1.5708,"top":0.91,"gap":0.32,"label":"배식대"},"soup":{"x":304.27,"z":-52.87,"yaw":-1.5708,"top":0.91,"gap":0.32,"label":"배식대"},"banchan":{"x":304.27,"z":-54.86,"yaw":-1.5708,"top":0.91,"gap":0.32,"label":"배식대"}},"prep":["창고보충","냉장고꺼내기","서랍열고닫기","쌀씻기","밥짓기","채소씻기","다지기","육수","국끓이기","계란말기","양념장","배식준비","상차리기"],"dishes":[{"name":"제육 백반","items":["쌀","돼지고기","고추장","달걀","김치","다시마"],"seq":["제육볶기","밥담기","국뜨기","반찬배식","내기"]},{"name":"생선 백반","items":["쌀","고등어","달걀","김치","다시마"],"seq":["생선굽기","밥담기","국뜨기","반찬배식","내기"]},{"name":"나물 비빔밥","items":["쌀","나물","달걀","고추장","다시마"],"seq":["나물무치기","밥담기","국뜨기","반찬배식","내기"]},{"name":"저녁 덮밥","items":["쌀","소고기","양파","달걀","다시마"],"seq":["센불볶기","밥담기","국뜨기","반찬배식","내기"]}],"codes":{"창고보충":3001,"냉장고꺼내기":3002,"서랍열고닫기":3003,"쌀씻기":3004,"밥짓기":3005,"채소씻기":3006,"다지기":3007,"육수":3008,"국끓이기":3009,"계란말기":3010,"양념장":3011,"배식준비":3012,"상차리기":3013,"재료씻기":3014,"내기":3015,"설거지":3016,"기름닦기":3017,"물청소":3018,"음식물반출":3019,"제육볶기":3020,"밥담기":3021,"국뜨기":3022,"반찬배식":3023,"생선굽기":3024,"나물무치기":3025,"센불볶기":3026}}]}
const lines=`3001|직원식당/냉장/창고보충|carry30|bin33|-
3002|직원식당/냉장/냉장고꺼내기|coldDoor30|fridge33|-
3003|직원식당/찬조리/서랍열고닫기|drawer30|drawer33|-
3004|직원식당/세척/쌀씻기|glass30|sieve33|-
3005|직원식당/전용기기/밥짓기|tie30|pot33|-
3006|직원식당/세척/채소씻기|glass30|sieve33|-
3007|직원식당/찬조리/다지기|sign30|knife33|-
3008|직원식당/화구/육수|tie30|pot33|-
3009|직원식당/화구/국끓이기|tie30|pot33|-
3010|직원식당/화구/계란말기|tie30|pan33|-
3011|직원식당/찬조리/양념장|shelf30|sauce33|-
3012|직원식당/상차림/배식준비|plates30|tray33|-
3013|직원식당/상차림/상차리기|plates30|tray33|-
3014|직원식당/세척/재료씻기|glass30|sieve33|-
3015|직원식당/상차림/내기|offer30|plate33|-
3016|직원식당/퇴식/설거지|glass30|dish33|-
3017|직원식당/화구/기름닦기|iron30|cloth33|-
3018|직원식당/퇴식/물청소|mop30|mop33|-
3019|직원식당/퇴식/음식물반출|carry30|waste33|-
3020|직원식당/화구/제육볶기|tie30|pan33|-
3021|직원식당/밥/밥담기|plates30|plate33|-
3022|직원식당/국/국뜨기|tray30|jug33|-
3023|직원식당/찬/반찬배식|plates30|plate33|-
3024|직원식당/화구/생선굽기|tie30|pan33|-
3025|직원식당/찬조리/나물무치기|fold30|mix33|-
3026|직원식당/화구/센불볶기|tie30|pan33|-`
const tags=[[3001,"직원식당","cold","stock"],[3002,"직원식당","cold","door"],[3003,"직원식당","raw","drawer"],[3004,"직원식당","wash","wash"],[3005,"직원식당","side","boil"],[3006,"직원식당","wash","wash"],[3007,"직원식당","raw","cut"],[3008,"직원식당","hot","boil"],[3009,"직원식당","hot","boil"],[3010,"직원식당","hot","pan"],[3011,"직원식당","raw","fill"],[3012,"직원식당","pass","set"],[3013,"직원식당","pass","set"],[3014,"직원식당","wash","wash"],[3015,"직원식당","pass","give"],[3016,"직원식당","dish","dish"],[3017,"직원식당","hot","wipe"],[3018,"직원식당","dish","mop"],[3019,"직원식당","dish","waste"],[3020,"직원식당","hot","pan"],[3021,"직원식당","rice","plate"],[3022,"직원식당","soup","pour"],[3023,"직원식당","banchan","plate"],[3024,"직원식당","hot","pan"],[3025,"직원식당","raw","mix"],[3026,"직원식당","hot","pan"]]
const locations={"직원식당":{"cold":{"id":19,"x":310.25,"z":-55.65,"a":-1.5707963267948966,"w":1.1,"d":0.8,"h":1.9},"source":{"id":17,"yaw":1.5708,"s":2.6552,"p":[[309.65,-53.35],[308.98,-55.115],[309.53,-55.65]],"cost":2.6551732043637353,"mode":0},"doors":[],"pass":{"a":[302.63,-52.236],"b":[302.63,-51.384],"h":0.91,"yaw":0,"across":false},"routes":[{"end":[298.8,-50.017],"seat":3.1416,"chair":17,"r":0.21,"pre":[[302.63,-51.384]],"post":[[302.63,-51.384],[302.095,-49.715],[301.15,-49.715],[299.3689,-49.9038],[298.8,-50.017]]},{"end":[298.2,-50.017],"seat":3.1416,"chair":16,"r":0.21,"pre":[[302.63,-51.384]],"post":[[302.63,-51.384],[302.095,-49.715],[299.26,-49.58],[298.5222,-49.5347],[298.2,-50.017]]},{"end":[298.8,-51.383],"seat":0,"chair":21,"r":0.21,"pre":[[302.63,-51.384]],"post":[[302.63,-51.384],[302.095,-49.715],[300.61,-49.715],[299.3689,-51.2698],[298.8,-51.383]]},{"end":[298.2,-51.383],"seat":0,"chair":20,"r":0.21,"pre":[[302.63,-51.384]],"post":[[302.63,-51.384],[302.095,-49.715],[300.61,-49.715],[299.395,-51.74],[298.5222,-51.8653],[298.2,-51.383]]},{"end":[298.8,-52.917],"seat":3.1416,"chair":41,"r":0.21,"pre":[[302.63,-51.384]],"post":[[302.63,-51.384],[302.095,-49.715],[300.61,-49.715],[299.1222,-52.4347],[298.8,-52.917]]}]}}
const {floor,ground,units}=config,byId=new Map(units.map(m=>[m.id,m]))
const {sin,cos,PI,max,min,abs,hypot}=Math
const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
const rows=lines.split('\n').map((l,i)=>{
 const [idx,title,clip,prop,partner]=l.split('|'),[rank,id,role,kind]=tags[i],m=byId.get(id)
 if(+idx!==rank)throw Error('kitchen33 row')
 const p=m.points[role],tag=title.split('/').at(-1)
 return {rank,id,title,clip,prop,partner,role,kind,tag,p}
})
const table=new Map(rows.map(x=>[x.rank,x]))
const mealFloor=floor==='14F',dayKey='kitchen33/'+floor
function register(){
 if(!G.Moments17||G.Moments17.version!==6||!G.Motions30)throw Error('Moments17 06 + Motions30 E')
 // Own namespace keeps a customer in the aisle from being selected by the random dispatcher.
 const d=(G.MOMENTS17_DATA||={})[dayKey]||={key:dayKey,rows:[],models:{}},opts={places:{}}
 for(const r of rows){
  if(!G.Motions30.info[r.clip])throw Error(r.clip)
  opts.places[r.title]=[[r.p.x,r.p.z,0,0]]
  opts[r.rank]={title:r.title,r:.12,role:r.role,stage:{native:true,seconds:2.5,prop:r.prop,tools:false}}
 }
 G.Moments17.append(dayKey,lines,opts)
 const compiled=new Map(d.rows.map(x=>[x.rank,x]))
 for(const r of rows){
  r.row=compiled.get(r.rank)
  if(r.row?.clips[0]!==r.clip||r.row?.title!==r.title)throw Error('kitchen33 행 중복 '+r.rank)
 }
 return d.rows
}
const truck=k=>/얼음|냉동/.test(k)?'F':/쌀|보리|가루|전분|파스타|소금|식초|식용유|고추기름|장$|소스|참깨|원두|말차|생수|탄산수|통밀|진$|다시마|녹두|비스킷/.test(k)?'A':'C'
// 14F, one-way line. Eight marked positions on the existing six-metre serving rail.
// A Day33 minute stays a Day33 minute. The cover roster is staggered to fit the rail.
const pace=1.39,delta=.69,period=8*pace*delta+3.42
const slotX=302.395,slotZ=-51.57
// The old hand-off point was in the diners' line. Face the kitchen side
// of the counter between soup and banchan, using its existing raised ledge.
Object.assign(units[0].points.pass,{x:304.27,z:-53.86,yaw:-Math.PI/2,top:.984})
Object.assign(locations[units[0].id].pass,{a:[303.825,-54.286],b:[303.825,-53.434],across:true})
// Seats only. Keep every employee, uniform, haircut, wave and shift intact.
// The wardrobe uses a stable head key and the shift IDs start at 900001.
function seatOrder41(group){
 const W=G.ANS_WARDROBE
 const list=group.map(a=>{
  if(!W?.find||!W.hash)return {a}
  const seed=900000+a.id,n=W.hash(seed+'|identity')
  const hair=W.find({칸:'머리',누구:n%2?'남':'여',나이:20+n%37,계절:W.season()})
   .filter(x=>!/^(W34_|wm34_|k34_)/.test(x.id))
  return {a,h:hair[W.hash(seed+'|머리/0')%hair.length]?.id}
 })
 function cost(){
  let v=0
  for(let i=1;i<list.length;i++){
   const p=list[i-1],q=list[i],w=i===4?1:3
   if(p.a.job===q.a.job)v+=3*w
   if(p.h&&p.h===q.h)v+=2*w
  }
  return v
 }
 let score=cost()
 for(let pass=0;pass<list.length&&score;pass++){
  let x=-1,y=-1
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j]
   list[i]=b;list[j]=a
   const v=cost()
   if(v<score){x=i;y=j;score=v}
   list[i]=a;list[j]=b
  }
  if(x<0)break
  const a=list[x];list[x]=list[y];list[y]=a
 }
 return list.map(q=>q.a.id)
}
function groups(D){
 if(!D)return []
 if(D.canteen35)return D.canteen35.waves
 const waves=[],slots=new Map,which=(a,k)=>D.duty(a,a[k])==='14F'
 let t=610
 for(const [k,open]of [['meal',610],['dinner',944]]){
  t=max(t,open)
  const list=D.staff.filter(a=>which(a,k)).sort((a,b)=>a.leave-b.leave||a[k]-b[k]||a.id-b.id)
  if(k==='dinner')for(const a of D.staff.filter(a=>which(a,'meal')&&!slots.has(a.id)))list.push(a)
  let j=0
  while(list.length){
   const waiting=list.filter(a=>a.arrive<=t-15&&(slots.get(a.id)?.at(-1)?.out||0)<t-16)
   if(!waiting.length&&k==='meal'&&t>850){t=max(944,t);break}
   if(!waiting.length){t+=period;continue}
   const priority=waiting.find(a=>!slots.has(a.id)&&k==='dinner')
   if(priority){waiting.splice(waiting.indexOf(priority),1);waiting.unshift(priority)}
   const unique=[...new Set(waiting)].slice(0,8),people=seatOrder41(unique)
   const wave={id:k+'/'+j,k,t,end:t+5,people,menu:k==='dinner'?3:j%3,index:waves.length}
   for(const a of unique){
    list.splice(list.indexOf(a),1)
    if(!slots.has(a.id))slots.set(a.id,[])
    slots.get(a.id).push({in:t-14,out:t+61,key:wave.id,meal:slots.get(a.id).length?'dinner':'meal'})
   }
   waves.push(wave);j++;t+=period
  }
 }
 D.canteen35={slots,waves,on:(id,t)=>slots.get(id)?.some(q=>t>=q.in&&t<q.out)}
 return waves
}
function mealWindows(waves){
 const r=[]
 for(const w of waves){
  const last=r.at(-1)
  if(!last||last[2]+18<w.t)r.push([w.t,w.t+6,w.t+6])
  else last[1]=last[2]=w.t+6
 }
 return r
}
function walk35(points,first,last){
 const a=[]
 let t=0
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],l=dist(p,q)*pace
  if(l<.001)continue
  const yaw=Math.atan2(q[0]-p[0],q[1]-p[1])
  a.push({p,q,t,l,yaw});t+=l
 }
 for(let i=0;i<a.length;i++){
  const l=a[i];l.from=i?a[i-1].yaw:first;l.to=a[i+1]?.yaw??last
 }
 return {time:t,at(x){
  if(x<0)return poseAt(points[0],first)
  if(x>=t)return poseAt(points.at(-1),last)
  const l=a.find(q=>x<q.t+q.l),u=(x-l.t)/l.l,r=min(.57,l.l/2)
  let y=l.yaw
  if(x-l.t<r)y-=angle(l.from,l.yaw)*(i0(l)?1:.5)*(1-(x-l.t)/r)
  if(l.t+l.l-x<r)y+=angle(l.yaw,l.to)*(l===a.at(-1)?1:.5)*(1-(l.t+l.l-x)/r)
  return poseAt(mix(l.p,l.q,u),y,true)
 }}
 function i0(l){return l===a[0]}
}
function seat35(w,i,D,base){
 const a=D.staff.find(q=>q.id===w.people[i]),id=a.id
 const z=slotZ-i*delta,begin=w.t+base,end=begin+3.42
 const row=(w.index%3),j=i%4,side=i<4?-1:1
 const trayZ=-50.7-row*2.9
 const sx=297+j*.60,sz=trayZ+side*.683,az=trayZ+side*1.45
 const yaw=side>0?PI:0,seat=14+row*24+j+(side<0?4:0)
 // The staff lane fits eight. Use 32 cm chamfers so a 69 cm step also
 // clears shoulders around the end of the rail. Leave the aisle at x=300.45 free.
 const pre=walk35([[slotX,-58.53],[301.875,-57.51],[301.875,-57.06],[302.20,-56.84],[slotX,-56.57],[slotX,z]],0,0)
 const route=[[slotX,z],[slotX,-49.57],[slotX-.32,-49.25]]
 if(az!==-49.25)route.push([300.10,-49.25],[299.78,-49.57],[299.78,az+.32],[299.46,az])
 route.push([sx,az],[sx,sz])
 const post=walk35(route,0,yaw)
 const lane=0
 const drop=[293.94,-48.72]
 const ret=walk35([[sx,sz],[sx,az],[296.32,az],[296.32,-48.72],drop],yaw,-PI/2)
 const t=begin-pre.time-.08,sit=end+post.time,down=sit+2.15
 const put=begin+54+(row-1)*period+(i<4?i+4:i-4)*period/8,lift=put-ret.time,rise=lift-2.15
 const exit=walk35([drop,[292.78,-48.72],[292.78,-49.17],[289.74,-49.17]],-PI/2,-PI/2)
 const leave=put+exit.time
 const slot=D.canteen35.slots.get(id).find(u=>u.key===w.id)
 slot.in=t-base;slot.out=leave-base
 return {key:w.id+'/'+id,id:900000+id,staffId:id,meal:slot.meal,body:a.job,i,row,seat,pre,post,ret,exit,t,begin,end,sit,down,rise,lift,put,leave,yaw,sx,sz,z,drop,wave:w.id,
  phase(t){return t<begin?'줄서기':t<end?'배식':t<sit?'자리로':t<down?'앉기':t<rise?'식사':t<lift?'일어서기':t<put?'반납줄':t<put+1.30?'식판반납':'퇴장'}}
}
function diner35(a,t,nested=false){
 const {begin,end,down,lift,sit,rise,put}=a
 const stage=a.phase(t),eating=t>=down&&t<rise
 let p,g=0,y=1.02,z=.30,has=false,seat=0
 if(t<begin){p=a.pre.at(t-a.t-.08)}
 else if(t<end){
  const u=t-begin,s=smooth((u-.83)/.61),r=smooth((u-1.46)/1.02)
  p=poseAt([slotX,a.z],PI/2*smooth(u/.83)*(1-smooth((u-2.44)/.98)))
  g=s;z=lerp(.417,.30,r);y=lerp(.964,1.02,r);has=t>=begin+.83
 }else if(t<sit){p=a.post.at(t-end);g=1;has=true}
 else if(t<lift){
  p=poseAt([a.sx,a.sz],a.yaw);const u=min(t-sit,lift-t)
  const w=smooth(u/1.34)
  g=1-smooth((u-1.34)/.81);seat=smooth((u-1.34)/.81);has=true
  z=lerp(.30,.364,w);y=lerp(1.02,.814,w)
 }else if(t<put){p=a.ret.at(t-lift);g=1;has=true}
 else if(t<put+1.30){
  p=a.exit.at(t-put);has=true
  z=lerp(.30,.424,smooth((t-put)/.92));y=lerp(1.02,1.047,smooth((t-put)/.92))
  g=1-smooth((t-put-.36)/.81)
 }else p=a.exit.at(t-put)
 if(t>put-.94&&t<put+3.08)p={...p,yaw:-PI/2*(1-smooth((t-put+.94)/1.23)*(1-smooth((t-put-1.65)/1.43)))}
 // Carry over corners with both wrists on one rigid tray. Smooth only its
 // world trajectory, never the validated positions or the dining clock.
 if(nested)return {pose:p,depth:z}
 let cx=0,cy=z,theta=p.yaw
 if(!nested&&t>begin+1.6&&t<put+1.8&&!eating){
  const L=1.70*smooth((t-begin-1.6)/1.3)
  let ax=0,az=0,bx=0,bz=0,n=0
  for(let i=-12;i<=12;i++){
   const s=diner35(a,t+L*i/12,true)
   let h=s.pose,si=sin(h.yaw),co=cos(h.yaw),d=s.depth
   ax+=h.x+si*d;az+=h.z+co*d;bx+=si;bz+=co;n++
  }
  theta=Math.atan2(bx,bz)
  const dx=ax/n-p.x,dz=az/n-p.z
  cx=dx*cos(p.yaw)-dz*sin(p.yaw)
  cy=dx*sin(p.yaw)+dz*cos(p.yaw)
 }
 if(t>put-1.50&&t<put+1.5){
  const u=smooth((t-put+1.5)/1.72)
  const ax=-.052,az=.419
  cx=lerp(cx,ax*cos(p.yaw)-az*sin(p.yaw),u)
  cy=lerp(cy,ax*sin(p.yaw)+az*cos(p.yaw),u)
  theta+=angle(theta,0)*u
 }
 if(has&&g>0){
  const yaw=theta,twist=angle(p.yaw,yaw)
  const left=cx*cos(twist)-cy*sin(twist)
  cy=cx*sin(twist)+cy*cos(twist);cx=left
  p={...p,yaw}
 }
 const psi=theta-p.yaw,dx=.143*cos(psi),dz=.143*sin(psi)
 const pins={R:mix(rest33(-1),[cx-dx,y,cy+dz],g),L:mix(rest33(1),[cx+dx,y,cy-dz],g)}
 let plate=null
 if(has)plate={x:p.x+sin(p.yaw)*cy+cos(p.yaw)*cx+.066*sin(theta),z:p.z+cos(p.yaw)*cy-sin(p.yaw)*cx+.066*cos(theta),y,yaw:theta}
 else if(t>=begin-.65&&t<begin+.83)plate={x:slotX+.483,z:a.z,y:.964-.188*(1-smooth((t-begin+.65)/.9)),yaw:PI/2}
 else if(t>=put+1.30&&t<put+1.96)plate={x:a.drop[0]-.987,z:a.drop[1]+.485,y:1.047-.33*smooth((t-put-1.30)/.66),yaw:0}
 return {stage,depth:z,pose:p,grip:g,pins,plate,eating,seat}
}
// ci/19 builds these card leaves as static boxes in commons.js. Keep the frame and the label.
const staffLeaves=[...new Map(Object.values(locations).flatMap(v=>v.doors.filter(b=>b.k==='card').map(b=>[b.code,b]))).values()]
function staffDoor(code,x,z){return staffLeaves.some(d=>d.code===code&&hypot(x-d.x,z-d.z)<.012)}
function panel33(w,open){
 const g=G.Supply33.shapes(),{box}=g
 // Two telescoping sections slide into side pockets. Only the exposed span is drawn.
 const width=(w-.012)*(1-open)*.5
 if(width<.001)return []
 for(let s of [-1,1]){
  const x=s*((w-.012)*.5-width*.5)
  box(0x767f7c,x,1.105,0,width,2.21,.072)
  const l=s*((w-.012)*.5-width+min(width*.3,.082))
  box(0xbd9659,l,.992,0,min(.041,width*.41),.319,.138)
  box(0x39443f,s*((w-.012)*.5-width),1.106,0,min(.01,width*.1),2.21,.079)
 }
 return g.list
}
// Durations are Day33 minutes. All collision reservations are made on the same clock.
const rate=2.4,angle=(a,b)=>Math.atan2(sin(b-a),cos(b-a)),dist=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
const poseAt=(p,yaw,walk=false)=>({x:p[0],z:p[1],yaw,walk})
function path33(points,startYaw,finishYaw,speed=1.48,angular=3.12){
 const legs=[]
 let p=points[0],yaw=startYaw,time=0
 function turn(to){
  const d=angle(yaw,to)
  if(abs(d)<.0001)return
  const dt=abs(d)*rate/angular
  legs.push({start:time,dt,p,q:p,yaw,d});time+=dt;yaw+=d
 }
 for(const q of points.slice(1)){
  const length=dist(p,q)
  if(length<.0005)continue
  turn(Math.atan2(q[0]-p[0],q[1]-p[1]))
  const dt=length*rate/speed
  legs.push({start:time,dt,p,q,yaw,d:0});time+=dt;p=q
 }
 turn(finishYaw)
 const end=poseAt(p,finishYaw)
 return {time,legs,at(t){
  if(t<=0)return poseAt(points[0],startYaw)
  if(t>=time)return end
  const l=legs.find(l=>t<l.start+l.dt)
  if(!l)return end
  const f=clamp((t-l.start)/l.dt)
  return poseAt(mix(l.p,l.q,f),l.yaw+l.d*f,!l.d)
 }}
}
function journeyOrders(D,base){
 const out=[]
 for(const g of D.journey?.groups||[])for(const q of g.track.list){
  if(q.k!==floor||q.act!=='order')continue
  const m=units.find(m=>m.dayId===q.shop)
  if(!m)continue
  const eat=g.track.list.slice(q.n+1).find(e=>e.k===floor&&e.shop===q.shop&&e.act==='eat')
  const p=locations[m.id].pass,r=eat&&locations[m.id].routes.find(r=>dist(r.at,[q.x,q.z])<.025&&dist(r.end,[eat.x,eat.z])<.025)
  const id=g.members[0].id,t=base+q.a-(locations[m.id].earlier||0),key='journey33/'+base+'/'+id+'/'+q.n
  const a={id,t,key,shop:m.id,meal:(id+q.n)%m.dishes.length,people:g.members.map(x=>x.id),leave:base+(eat?.b||q.b)}
  if(r){
   a.path=r;a.yaw=q.yaw;a.pre=path33(r.pre,q.yaw,p.yaw+PI,1.55);a.post=path33(r.post,p.yaw+PI,r.seat,1.48)
   a.ready=t+1.4+a.pre.time
  }
  // Day33 supplies a party and time but no menu selection. A party with under
  // 34 minutes can order from the quick dishes that use the morning prep.
  if(r&&a.leave-a.t<34){
   a.quick=true
   a.meal=m.dishes.reduce((m,d,j,ar)=>d.seq.length<ar[m].seq.length?j:m,0)
   let path=r
   const prev=g.track.list[q.n-1]
   if(m.id==='7F-08'&&prev&&dist([prev.x,prev.z],[327.92,-37.24])<.01&&q.a-prev.a<1){
    path={...r,pre:[[prev.x,prev.z],...r.pre.slice(1)]}
    a.yaw=prev.yaw;a.t=base+prev.a
   }
   const bend=g.track.list[q.n-2]
   if(m.id==='B'&&bend&&dist([bend.x,bend.z],[317.84,-44.24])<.01&&q.a-bend.a<1){
    path={...r,pre:[[bend.x,bend.z],...r.pre.slice(1)]}
    a.yaw=g.track.list[q.n-3].yaw;a.t=base+bend.a
   }
   a.path=path
   a.pre=path33(path.pre,a.yaw,p.yaw+PI,1.93,5.78)
   a.post=path33(path.post,p.yaw+PI,r.seat,1.93,5.73)
   a.ready=a.t+.16+a.pre.time
  }
  out.push(a)
 }
 return out.sort((a,b)=>a.t-b.t)
}
function mealPick(D,base,wave,index=0){
 const u=units[0],v=locations[u.id],a=D.staff.find(o=>o.floor!==floor&&wave.people.includes(o.id)&&D.duty(o,wave.t+.01)===floor)
 if(!a)return
 const t=base+wave.t,p=v.routes[index%2]
 return {key:'day33/'+wave.id,id:900000+a.id,shop:u.id,t,ready:t,leave:base+wave.end,people:wave.people,path:p,
  pre:path33(p.pre,v.pass.yaw+PI,v.pass.yaw+PI),post:path33(p.post,v.pass.yaw+PI,p.seat,1.76,4.65),staff:true}
}
// Minimum visit requested from Journey33 at itinerary construction. Its own closing limit wins.
function dwell(shop,route){
 const m=units.find(q=>q.dayId===shop)
 if(!m||!route?.seat)return 0
 const v=locations[m.id],r=v.routes.find(r=>dist(r.end,route.seat.slice(0,2))<.025)
 if(!r)return 0
 const len=a=>a.slice(1).reduce((s,p,i)=>s+dist(p.slice(0,2),a[i].slice(0,2)),0)
 const before=path33(r.basePre||r.pre,route.angle,v.pass.yaw+PI,1.55),after=path33(r.basePost||r.post,v.pass.yaw+PI,r.seat)
 const walk=len(route.in)/5.3+len(route.out)/5.3
 return walk+max(before.time+1.4,18)+6+after.time+3.4+18
}
// Only use holding points with a checked line of sight to the next leg. Waiting changes no stock.
function lineUp(q,others,D,start,base,trips){
 if(q.staff)return
 const v=locations[q.shop],r=q.path,face=v.pass.yaw+PI
 let best=Infinity,take=q.pre
 const near=others.filter(o=>o.shop===q.shop&&o.leave>q.t)
 const crowd=[],around=[]
 const origin=r.pre[0],rail=trips.filter(t=>t.start<start&&t.end>q.t)
 // Include companions and other parties crossing the order zone before the server is free.
 for(const g of D.journey?.groups||[]){
  if(g.enter+base>=start||g.leave+base<q.t)continue
  if(!g.track.list.some(e=>e.k===floor&&e.a+base<start&&e.b+base>q.t&&hypot(origin[0]-e.x,origin[1]-e.z)<12))continue
  for(const m of g.members)if(m.id!==q.id&&!near.some(v=>v.id===m.id))around.push(m.id)
 }
 const staff=D.data.floors[floor].staff.slice(0,D.staff.filter(a=>a.floor===floor).length)
 for(let t=q.t;t<start;t+=.16){
  const list=[]
  for(const id of around){
   const z=D.journey.follow(id,t-base)
   if(z?.k===floor&&hypot(z.x-origin[0],z.z-origin[1])<11)list.push([z.x,z.z])
  }
  for(const trip of rail)if(t>=trip.start&&t<trip.end){
   const z=trip.at(t);list.push([z.x,z.z])
  }
  for(const o of near)if(t<o.leave){
   let p=t<o.start?o.pre.at(t-o.start+o.pre.time):t<o.end?poseAt(o.pass.b,0):o.post.at(t-o.end)
   list.push([p.x,p.z])
  }
  crowd.push({t,list})
 }
 function score(path,base=0){
  if(path.time>start-q.t+.0001)return
  let penalty=base
  for(const {t,list}of crowd){
   const u=path.at(t-start+path.time)
   for(const [x,z]of list){const a=(u.x-x)**2+(u.z-z)**2;if(a<.37)penalty+=a<.297?15:1}
   for(const [x,z]of staff)if((u.x-x)**2+(u.z-z)**2<.305)penalty+=9
   if(penalty>=best)return
  }
  if(penalty<best){best=penalty;take=path}
 }
 score(q.pre,4)
 for(const [pad,j]of v.places){
  const front=Math.atan2(r.pre[j][0]-pad[0],r.pre[j][1]-pad[1])
  const party=q.shop==="7F-01"&&q.people.length>1
  const arrive=path33([r.pre[0],pad],q.yaw,front,party?1.86:1.74,party?5.35:4.6)
  const leave=path33([pad,...r.pre.slice(j)],front,face,party?1.86:1.74,party?5.35:4.6)
  const dt=start-q.t,wait=dt-arrive.time-leave.time
  if(wait<.1)continue
  for(const pause of [0,min(1.62,wait),min(3.5,wait),wait*.5])
  score({time:dt,at(t){return t<arrive.time+pause?arrive.at(t-pause):leave.at(t-arrive.time-wait)}},(arrive.time+leave.time)*.1)
 }
 q.pre=take
}
// Check relative velocity over each overlapping interval of two linear paths.
function intersects(leg,begin,s){
 const u=begin+leg.start,l=max(u,s.a),h=min(u+leg.dt,s.b)
 if(l>=h)return false
 const vx=(leg.q[0]-leg.p[0])/leg.dt,vz=(leg.q[1]-leg.p[1])/leg.dt
 const dx=(s.X-s.x)/(s.b-s.a),dz=(s.Z-s.z)/(s.b-s.a)
 const a=leg.p[0]+vx*(l-u)-s.x-dx*(l-s.a),b=leg.p[1]+vz*(l-u)-s.z-dz*(l-s.a)
 const x=vx-dx,z=vz-dz,t=min(h-l,max(0,-(a*x+b*z)/(x*x+z*z||1)))
 return (a+x*t)**2+(b+z*t)**2<.644**2
}
function planTrip(m,start,others,traffic){
 const routes=[]
 const limit=m.windows[1]&&start<m.windows[1][0]-100?m.windows[1][0]-100:m.close
 for(const dwell of [0,9,19,33,48])for(const speed of [1.48,1.6,1.32,1.72,1.20]){
  const plan=optionTrip(m,start,others,traffic,speed,dwell)
  if(plan&&plan.end<limit&&plan.start<start+10)return plan
  if(plan)routes.push(plan)
  if(routes.length>=5&&routes.some(q=>q.start<start+30))return routes.sort((a,b)=>a.end-b.end)[0]
 }
 return routes.sort((x,y)=>x.end-y.end)[0]
}
function optionTrip(m,start,others,traffic,speed,dwell){
 const src=locations[m.id].source,home=m.points.cold
 const go=m.atRack?path33([src.p[0]],src.yaw,src.yaw,speed):path33([...src.p].reverse(),home.yaw,src.yaw,speed),back=path33(src.p,src.yaw,home.yaw,speed)
 const len=go.time+dwell+4.8+back.time+9
 const legs=[...go.legs,{start:go.time,dt:4.8+dwell,p:src.p[0],q:src.p[0]},...back.legs.map(v=>({...v,start:go.time+dwell+4.8+v.start}))]
 const position=t=>t<go.time?go.at(t):back.at(t-go.time-dwell-4.8)
 // Restrict the schedule search to intersecting swept rectangles. No per-frame path search.
 const tests=[]
 for(const u of legs){
  const r=.65,x0=min(u.p[0],u.q[0])-r,x1=max(u.p[0],u.q[0])+r,z0=min(u.p[1],u.q[1])-r,z1=max(u.p[1],u.q[1])+r
  function add(s){
   if(s.b<=start||max(s.x,s.X)<x0||min(s.x,s.X)>x1||max(s.z,s.Z)<z0||min(s.z,s.Z)>z1)return
   tests.push({u,s})
  }
  for(const trip of others)for(const seg of trip.timeline)add(seg)
  for(const seg of traffic)add(seg)
 }
 for(let attempt=0;attempt<860;attempt++){
  let ok=true
  for(const {u,s}of tests)if(intersects(u,start,s)){ok=false;break}
  if(ok)break
  start+=.47
  if(attempt===859)return
 }
 const timeline=legs.map(l=>({a:start+l.start,b:start+l.start+l.dt,x:l.p[0],z:l.p[1],X:l.q[0],Z:l.q[1]}))
 const pick=start+go.time+dwell+1.7,arrive=start+len-9
 return {id:m.id,timeline,speed,go,back,start,pick,depart:start+go.time+dwell+4.8,arrive,put:arrive+6.2,end:start+len,
  load:[],at(t){return position(t-start)},src,doors:locations[m.id].doors}
}

function install(s){
 if(!s.stock||!s.at||!s.reserve)throw Error('Supply33 D / stock33')
 const all=s.kitchens33||={}
 if(all[floor])return all[floor]
 const opt=s.opt.kitchen33||{},clock=opt.readClock||(()=>G.Day33.now),D=opt.day||G.Day33
 const base=s.base,A=s.stock,by=new Map,log=[],jobs=[],tickets=new Map,agents=[],waves=mealFloor?groups(D):[]
 let seq=0
 const logAt=(m,event,extra={})=>{log.push({t:s.now,id:m.id,event,...extra});opt.event?.(log.at(-1))}
 const at=(t,kind,fn)=>s.at(t,'k33/'+floor+'/'+kind,fn)
 const place=(m,k)=>m.site+'/'+k
 const count=(m,k,item)=>A.count(place(m,k),item)
 const ref=(m,leg)=>'k33/'+base+'/'+m.site+'/'+(++seq)+'/'+leg
 function move(m,src,dest,k,n){
  if(!n)return 0
  if(!A.move(place(m,src),place(m,dest),k,n,ref(m,src+'-'+dest)))throw Error([m.id,src,dest,k,n].join('/'))
  return n
 }
 function take(m,src,k,n,why){
  if(n&&!A.take(place(m,src),k,n,ref(m,why),why))throw Error('stock33 '+m.id+'/'+k)
 }
 const trips=[],pickup=new Map(),meets=[],omitted=[]
 const bites=[],binLog=[],perWave=new Map
 if(opt.staffMeals!==false)for(const w of waves){
  const list=w.people.map((_,i)=>seat35(w,i,D,base))
  bites.push(...list);perWave.set('day33/'+w.id,list)
 }
 const traffic=[]
 for(const g of D.journey?.groups||[])for(const a of g.track.list){
  if(a.k!==floor||!a.len)continue
  traffic.push({...a,a:base+a.a,b:base+a.b})
  if(g.members.length>1)traffic.push({...a,a:base+a.a+.17,b:base+a.b+.17})
 }
 const auto=!opt.preview&&opt.journey!==false
 const visits=auto&&!mealFloor?journeyOrders(D,base):[]
 for(const q of visits)pickup.set(q.key,q)
 // A load is reserved once. Neither a manifest nor goods in transit can feed the line.
 const kitchenQty=(m,k)=>count(m,stockRoom(k),k)+count(m,'조리대',k)+count(m,'준비',k)
 function request(m,goal,why,earliest=s.now){
  if(m.inbound){if(why==='교대준비')m.deferred=()=>request(m,goal,why);return m.inbound}
  const load=[]
  for(const k of m.ingredients){
   const n=min(count(m,'창고',k),max(0,(goal[k]||0)-kitchenQty(m,k)))
   if(n>0)load.push({k,n,room:stockRoom(k),tr:truck(k)})
  }
  if(!load.length)return null
  const crew=m.crew.cold
  m.atRack=!crew.trips?.length
  const q=planTrip(m,max(s.now,earliest,crew.end+.05),trips,traffic)
  if(!q||q.put>=m.close){
   logAt(m,'마감 전 운반 불가',{why,load});return null
  }
  const bin='운반함/'+trips.length
  Object.assign(q,{why,bin,load,rooms:[...new Set(load.map(x=>x.room))]})
  trips.push(q);(crew.trips||=[]).push(q);m.inbound=q
  if(m.atRack)crew.end=q.end
  for(const x of load)move(m,'창고',bin+'/출고대기',x.k,x.n)
  at(q.pick,'load',()=>{
   for(const x of load)move(m,bin+'/출고대기',bin,x.k,x.n)
   logAt(m,'창고 출발',{why,bin,load})
  })
  at(q.put,'unload',()=>{
   for(const x of load)move(m,bin,x.room,x.k,x.n)
   logAt(m,'주방 인수',{why,bin,load})
   m.inbound=null
   if(m.reprep!=null){const i=m.reprep;m.reprep=null;at(q.end,'ready',()=>prepare(m,i))}
   else retry(m)
   if(m.deferred){const fn=m.deferred;m.deferred=null;fn()}
  })
  return q
 }
 function goalFor(m,w){
  const q={}
  for(const k of m.ingredients){
   const n=mealFloor?waves.filter(a=>a.t+base>=w[0]&&a.t+base<min(w[0]+152,w[2])&&m.dishes[a.menu].items.includes(k)).reduce((n,g)=>n+g.people.length,0):
    visits.filter(a=>a.shop===m.id&&a.t>=w[0]&&a.t<w[1]&&m.dishes[a.meal].items.includes(k)).reduce((n,a)=>n+a.people.length,0)
   q[k]=mealFloor?n:max(3,n)
  }
  return q
 }
 function reorder(m,bill){
  if(m.inbound||m.preparing||mealFloor&&!bill)return
  if(!bill&&m.windows[1]&&s.now<m.windows[1][0])return
  const w=m.windows.find(h=>s.now<h[1]);if(!w)return
  const need={},low=[]
  for(const k of m.ingredients){
   const n=bill?.dish.items.includes(k)?bill.n:0
   const c=kitchenQty(m,k),buffer=mealFloor?0:2
   if(c<n||c<=buffer&&buffer&&count(m,'창고',k))low.push(k)
   need[k]=max(n,mealFloor?0:6)
  }
  if(m.id==='B'&&!bill&&s.now>m.open-50)return
  if(low.length)request(m,need,bill?'주문 부족':'안전재고 보충')
 }
 function queueHandover(m,bill,list){
  const q=pickup.get(bill.receipt),last=list.at(-1)
  if(!q)return
  if(!q.path){omitted.push({key:q.key,reason:'대응 좌석 없음'});return}
  let start=max(last.start,q.ready)
  if(!q.staff){
   const older=meets.findLast(a=>a.shop===m.id),clear=older?older.end+3.83:0
   if(clear>start&&clear+6+q.post.time+3.62<q.leave)start=clear
  }
  // Keep normal speed unless a previous table held the server longer than expected.
  const tight=start+6+q.post.time+3.4>q.leave-.16
  if(tight&&!q.staff)q.post=path33(q.path.post,locations[m.id].pass.yaw+PI,q.path.seat,1.93,5.73)
  const end=start+(q.staff?3.45:tight?3.23:6)
  const settle=tight?1.78:3.4,done=end+q.post.time+settle
  if(done>q.leave-.16){omitted.push({key:q.key,reason:'식사 종료 전 이동 시간 부족',need:done-q.leave});return}
  lineUp(q,meets,D,start,base,trips)
  last.start=start;last.end=end
  const who=m.crew[last.action.role];who.end=end
  Object.assign(q,{start,end,done,settle,menu:bill.dish.name,n:bill.n,pass:locations[m.id].pass})
  last.pair=q;meets.push(q)
 }
 function trace(q){
  const t=base+q.minute
  const v=meets.find(x=>x.id===q.id&&t>=x.t&&t<x.done)
  if(!v)return q
  const p=transfer(v,t).receiver.pose
  return {...q,...p,act:p.walk?'walk':'receive',tray33:v.key}
 }
 const par=mealFloor?64:3
 const stockRoom=k=>truck(k)==='F'?'냉동고':truck(k)==='A'?'건식장':'냉장고'
 const available=(m,k)=>count(m,'창고',k)+count(m,stockRoom(k),k)+count(m,'조리대',k)+count(m,'준비',k)
 for(const spec of units){
  const id=spec.id,site=floor+'/'+id
  const windows=(mealFloor&&waves.length?mealWindows(waves):D?.shops?.[spec.dayId]?.windows||spec.h).map(h=>h.map(v=>v+base))
  const m={...spec,site,windows,crew:{},ingredients:[...new Set(spec.dishes.flatMap(d=>d.items))],served:0,discarded:0,short:0,events:[],pending:[],ready:base+300,open:windows[0][0],close:windows.at(-1)[2]}
  by.set(id,m)
  for(const k of m.ingredients){
   const amount=mealFloor?waves.filter(g=>m.dishes[g.menu].items.includes(k)).reduce((sum,g)=>sum+g.people.length,0)+12:opt.quantity?.(site,k)??(truck(k)==='C'?16:20)
   if(amount>0){
    const expected=visits.filter(v=>v.shop===m.id&&m.dishes[v.meal].items.includes(k)).reduce((n,v)=>n+v.people.length,0)
    const supply=opt.quantity||mealFloor?amount:max(expected+6,amount)
    s.reserve(truck(k),site,floor,k,supply)
    // On day one only. Supply D deducts these lots from its inbound manifest.
    if(s.opt.opening?.k35){
     const opening=min(supply,goalFor(m,windows[0])[k])
     if(opening)s.opt.opening.carry.push({site,level:floor,tr:truck(k),sku:k,n:opening})
    }
   }
  }
  for(const [role,p]of Object.entries(spec.points)){
   if(!rows.some(r=>r.id===id&&r.role===role))continue
   const owner={id:site+'/'+role,m,role,p,end:base+300,list:[],i:agents.length}
   agents.push(owner);m.crew[role]=owner
  }
 }
 function plan(m,t,labels,phase,dish='',ticket=''){
  const batch=[]
  for(const tag of labels){
   const action=table.get(m.codes[tag]),who=m.crew[action.role]
   const start=max(t,who.end),end=start+(pickup.get(ticket)?.quick&&action.kind!=='give'?4.36:6)
   const job={start,end,owner:who.id,phase,ticket,dish,action}
   who.end=end;who.list.push(job);jobs.push(job);batch.push(job)
   t=end
  }
  return batch
 }
 function fill(m,items,n,dest){
  for(const k of items){
   const from=stockRoom(k),def=max(0,n-count(m,dest,k))
   if(!def)continue
   move(m,from,dest,k,min(def,count(m,from,k)))
  }
 }
 function prepare(m,i){
  const h=m.windows[i],start=s.now,phase=i?'재준비':'개점준비'
  const items=mealFloor&&waves.length?[...new Set(waves.filter(q=>q.t+base>=h[0]&&q.t+base<h[2]).flatMap(q=>m.dishes[q.menu].items))]:m.ingredients
  const need=goalFor(m,h),demand=k=>need[k]
  if(items.some(k=>kitchenQty(m,k)<need[k])){
   const q=request(m,need,phase)
   if(q){m.reprep=i;m.preparing=true;return}
   if(!items.some(k=>kitchenQty(m,k))){logAt(m,'입고대기');return}
  }
  const prep=m.prep
  let chain,end
  plan(m,start,['서랍열고닫기'],phase)
  if(mealFloor){
   chain=plan(m,start,['창고보충','냉장고꺼내기'],phase)
   plan(m,start+6,['재료씻기','쌀씻기','밥짓기'],phase)
   plan(m,start+18,['채소씻기','다지기','양념장'],phase)
   plan(m,start+12,['육수','국끓이기','계란말기'],phase)
   end=plan(m,start+30,['배식준비','상차리기'],phase).at(-1).end
  }else{
   chain=plan(m,start,['창고보충','냉장고꺼내기'],phase)
   // Clean cups and tableware have no dependency on the produce delivery.
   const independent=prep.filter(tag=>tag==='잔씻기'||tag==='상차리기')
   const food=prep.slice(3,-1).filter(tag=>tag!=='잔씻기')
   const drinks=food.every(tag=>tag.endsWith('채우기'))
   const solids=food.filter(tag=>!tag.endsWith('채우기'))
   const fillTags=food.filter(tag=>tag.endsWith('채우기'))
   const prepRun=plan(m,start+12,solids,phase)
   const stop=prepRun.at(-1)?.end??start+12
   const bottles=plan(m,drinks?start+6:max(start+12,stop-6),fillTags,phase)
   const finish=plan(m,start+6,independent,phase)
   end=max(stop,bottles.at(-1)?.end||0,finish.at(-1)?.end||0)

  }
  m.ready=end;m.preparing=true
  at(chain[1].end,'cold',()=>{for(const k of items)fill(m,[k],demand(k),'조리대')})
  at(end,'prep',()=>{
   for(const k of items)move(m,'조리대','준비',k,count(m,'조리대',k))
   m.preparing=false;logAt(m,phase);retry(m);reorder(m)
  })
 }
 function cook(m,bill){
  const {dish,n,receipt}=bill
  const missing=dish.items.filter(k=>kitchenQty(m,k)<n)
  if(missing.length){
   reorder(m,bill)
   if(!m.inbound&&!bill.wait){bill.wait=true;m.short++;logAt(m,'재료부족',{receipt,missing});opt.restock?.(m.site,missing,n)}
   if(!m.retryPlanned&&s.now+2<bill.deadline){
    m.retryPlanned=true;at(s.now+2,'pending',()=>{m.retryPlanned=false;retry(m)})
   }
   return false
  }
  const src='주문/'+bill.num,topup=dish.items.some(k=>count(m,'준비',k)<n)
  // Reserve all portions before scheduling. Lots retain their identity through transfer.
  const staged=[]
  for(const k of dish.items){
   let rest=n
   for(const depot of ['준비','조리대',stockRoom(k)]){
    const q=min(rest,count(m,depot,k))
    if(!q)continue
    if(depot==='준비'||depot==='조리대')move(m,depot,src,k,q)
    else{
     const target='인수대기/'+bill.num+'/'+depot
     move(m,depot,target,k,q);staged.push({k,q,target,depot})
    }
    rest-=q
    if(!rest)break
   }
   if(rest)throw Error('reservation '+k)
  }
  const extra=topup?['냉장고꺼내기','재료씻기']:[]
  const list=plan(m,s.now,[...extra,...dish.seq],'주문',dish.name,receipt)
  if(topup){
   at(list[extra.length-1].end,'restock',()=>{
    for(const v of staged)move(m,v.target,src,v.k,v.q)
    logAt(m,'조리대 보충',{receipt})
   })
  }
  const tray='내는곳/'+bill.num,last=list.at(-1)
  queueHandover(m,bill,list)
  reorder(m)
  bill.state='조리';bill.start=list[0].start;bill.end=last.end
  at(last.start,'plate',()=>{
   for(const k of dish.items)move(m,src,tray,k,n)
   bill.state='내기';logAt(m,'상차림',{receipt})
  })
  const line=perWave.get(receipt)
  if(line){
   bill.remaining=n
   for(const v of line){
    v.shop=m.id;v.menu=dish.name
    if(v.begin+1.45<last.start)throw Error('배식보다 늦은 조리 '+receipt+' '+(last.start-v.begin))
    at(v.begin+1.45,'individual',()=>{
     for(const k of dish.items)take(m,tray,k,1,'판매')
     v.received=s.now;m.served++;if(!--bill.remaining)bill.state='인계'
     logAt(m,'개별 배식',{receipt:v.key,n:1,employee:v.staffId})
     opt.serve?.({floor,id:m.id,receipt:v.key,n:1,meal:dish.name,people:[v.staffId],at:s.now,point:[slotX,v.z]})
    })
    at(v.down,'sit',()=>{v.ate=s.now})
    at(v.put+2.2,'return',()=>{v.returned=s.now;binLog.push({t:s.now,key:v.key,employee:v.staffId,seat:v.seat})})
   }
   return true
  }
  at(last.end,'serve',()=>{
   for(const k of dish.items)take(m,tray,k,n,'판매')
   bill.state='인계';m.served+=n;logAt(m,'내기',{receipt,n,dish:dish.name})
   opt.serve?.({floor,id:m.id,receipt,n,meal:dish.name,people:bill.people,at:s.now,point:last.action.p})
  })
  return true
 }
 function retry(m){
  if(m.preparing||s.now<m.ready)return
  const old=m.pending;m.pending=[]
  for(const b of old){
   if(s.now>=b.deadline){b.state='품절';logAt(m,'미제공',{receipt:b.receipt});continue}
   if(!cook(m,b))m.pending.push(b)
  }
 }
 function order(id,meal,receipt,n=1,people=[]){
  id=String(id).replace(floor+'/','').replace(/^16([RBC])$/,'$1').replace('직원 식당','직원식당')
  if(!receipt||!Number.isSafeInteger(n)||n<1)return false
  const prior=tickets.get(receipt)
  let m=by.get(id)
  if(!m)return false
  if(prior)return prior.request===id&&prior.choice===meal&&prior.n===n
  const request=id
  if(!pickup.has(receipt)&&id==='7F-39'&&opt.splitCafe!==false&&[...tickets.values()].filter(x=>x.request===id).length%2&&by.get('7F-40').windows.some(w=>s.now>=w[0]&&s.now<w[1]))m=by.get('7F-40')
  const due=people.length&&mealFloor?s.now+30:s.now
  const h=m.windows.find(w=>due>=w[0]&&due<w[1]),dish=typeof meal==='string'?m.dishes.find(d=>d.name===meal):m.dishes[meal??0]
  if(!dish||!h)return false
  let bill={request,choice:meal,id:m.id,dish,n,people,receipt,num:++seq,deadline:h[2],state:'대기',time:s.now}
  tickets.set(receipt,bill);m.pending.push(bill);retry(m)
  return true
 }
 function closing(m,final){
  retry(m)
  const start=max(s.now,...Object.values(m.crew).map(w=>w.end))
  const labels=final?['설거지','기름닦기','물청소','음식물반출']:['설거지','기름닦기']
  const chain=plan(m,start,labels,final?'마감':'휴식정리')
  at(chain[0].start,'leftovers',()=>{
   for(const k of m.ingredients)for(const from of ['준비','조리대']){
    const n=count(m,from,k)
    if(n)move(m,from,'잔반통',k,n)
   }
  })
  at(chain.at(-1).end,'clear',()=>{
   if(final){
    for(const k of m.ingredients){
     const n=count(m,'잔반통',k)
     if(!n)continue
     move(m,'잔반통','반출대',k,n);take(m,'반출대',k,n,'폐기');m.discarded+=n
    }
    opt.waste?.({site:m.site,count:m.discarded,at:s.now,point:chain.at(-1).action.p})
   }
   logAt(m,final?'반출완료':'쉬는시간')
  })
 }
 function frame(t=s.now,all=false){
  const out=[]
  for(const owner of agents){
   const a=owner.list
   let lo=0,hi=a.length
   while(lo<hi){let mid=(lo+hi)>>1;if(a[mid].start<=t)lo=mid+1;else hi=mid}
   const prev=a[lo-1],next=a[lo],job=prev?.end>t?prev:null
   if(!all&&!job)continue
   out.push({owner,job,prev,next,u:job?clamp((t-job.start)/(job.end-job.start)):0,t})
  }
  return out
 }
 const state=all[floor]={floor,bites,binLog,diner35,request,stockRoom,staffDoor,trace,links:{trips,visits,meets,omitted,pickup},by,jobs,log,agents,order,tickets,frame,waves,
  get now(){return s.now},
  sync(){const t=clock();if(!Number.isFinite(t))throw Error('Day33.now');if(t>s.now+1e-7)s.sync(t);return s.now},
  retry(id){const m=by.get(id);if(m)retry(m)},
  report:()=>[...by.values()].map(m=>({id:m.id,served:m.served,discard:m.discarded,short:m.short,pending:m.pending.length})),
  reserveNav(d){return reserveNav(d)},
  mount(T,scene){return mount(state,T,scene)}
 }
 ;(s.onPlan||=[]).push(()=>{
  for(const m of by.values()){
   const dockTime=(s.dispatch.find(q=>q.level===floor)?.to||s.ready)+2.01
   const firstTrip=s.opt.opening?.carry?.some(q=>q.site===m.site)?max(base+304,m.open-330):dockTime
   at(firstTrip,'first',()=>request(m,goalFor(m,m.windows[0]),'개점준비'))
   if(m.id==='B')at(m.open-170,'bar',()=>request(m,Object.fromEntries(m.ingredients.map(k=>[k,14])),'저녁 보충'))
   at(dockTime,'dock',()=>{if(m.reprep==null&&!m.inbound&&m.open<=s.now+90)reorder(m)})
   if(mealFloor){
    const first=m.windows[0][0]
    for(let start=first+152;start<m.close;start+=80){
     at(start-90,'reserve35',()=>{
      const target={}
      for(const k of m.ingredients)target[k]=kitchenQty(m,k)+waves.filter(a=>a.t+base>=start&&a.t+base<start+80&&m.dishes[a.menu].items.includes(k)).reduce((n,w)=>n+w.people.length,0)
      const q=request(m,target,'배식 보충')
      if(q)at(q.put,'batch35',()=>{
       for(const x of q.load)move(m,x.room,'준비',x.k,min(x.n,count(m,x.room,x.k)))
      })
     })
    }
   }
   m.windows.forEach((w,i)=>{
    const prev=i?m.windows[i-1][2]:firstTrip
    const t=max(prev+(i?12:0),w[0]-95)
    if(i&&!mealFloor)at(max(dockTime+.4,m.open-(m.id==='7F-34'?66:59)),'shift',()=>{
     const shift=goalFor(m,w)
     for(const k of m.ingredients)shift[k]+=kitchenQty(m,k)
     request(m,shift,'교대준비')
    })
    at(t,'prepare',()=>prepare(m,i))
    at(w[2],'close',()=>closing(m,i===m.windows.length-1))
    if(opt.preview&&!mealFloor){
     const start=w[0]+2
     const dishes=i?[0]:[0,1,2,3,0,0,0]
     dishes.forEach((x,j)=>at(start+j*28,'example',()=>order(m.id,x,'QA/'+m.site+'/'+i+'/'+j)))
    }
   })
  }
  for(const v of visits)at(v.t,'ticket',()=>{
   if(!order(v.shop,v.meal,v.key,v.people.length,v.people))omitted.push({key:v.key,reason:'영업시간 밖'})
  })
  if(mealFloor&&opt.staffMeals!==false)for(const q of waves)at(q.t+base-30,'meal',()=>order(units[0].id,q.menu,'day33/'+q.id,q.people.length,q.people))
 })
 return state
}
function reserveNav(d){
 const items=d.items.slice()
 if(items.some(v=>v[0]==='kitchen33'))return d
 for(const p of new Set(rows.map(r=>r.p)))items.push(['kitchen33',p.x,p.z,.57,.55,-p.yaw,1.75,-1])
 return {...d,items}
}

// Persistent trays and tools. The same local metric sockets drive the tools and the E hand solver.
const steel=0xa2b3b9,dark=0x293c47,white=0xfffcf1,wood=0xc7874b,blue=0x3e8195,raw=0xa94438,green=0x43836b
function sample(frame,height=1.70,sex='M',show=true){
 const {owner,job,u,t}=frame,p=owner.p,r=job?.action,kind=r?.kind||'',tag=r?.tag||''
 const y=p.top>1.1?.946:p.top,z=min(.458,p.gap+.079),g=G.Supply33.shapes(),{box,bar,tube,ball}=g
 const tools=owner.tools||(owner.tools=new Set(rows.filter(q=>q.id===owner.m.id&&q.role===owner.role).map(q=>q.kind)))
 const can=(...a)=>a.some(k=>tools.has(k)),is=(...a)=>a.includes(kind),E=(a,b)=>smooth((u-a)/(b-a))
 const touch=E(0,.19)*(1-E(.81,1)),grip=job?touch:0,work=E(.19,.38)*(1-E(.62,.81)),w=clamp((u-.19)/.62)
 const s=sin(w*PI*4)*work,c=cos(w*PI*4)*work
 const RH=[-.155,1.004,.268],LH=[.155,1.004,.268]
 let R=RH,L=LH,look=[0,y+.066,z],pins={},dynamics={}
 function grab(k,v){if(k==='R')R=v;else L=v;pins[k]=v}
 const both=(x,h,d,l)=>{grab('R',[x-l,h,d]);grab('L',[x+l,h,d])}
 const plate=(x,h,d,r,col=white)=>{
  tube(col,x,h+.012,d,r*.89,.018);tube(col,x,h+.023,d,r,.009);tube(blue,x,h+.026,d,r,.003);tube(white,x,h+.03,d,r*.91,.006)
 }
 const chilled=can('door')
 if(chilled){
  const trip=owner.trips?.find(q=>t>=q.start&&t<q.end)
  const v=door33(g,owner.m.id,p,is('door')?work:0,trip,t)
  if(is('door')){
   grab(v.side,v.handle)
   const out=E(.34,.5)*(1-E(.54,.67))
   const d=v.front+.054-.104*out,h=v.sy+.01+.012*out
   const bin=[v.cx,h,d]
   box(0xdedcc1,...bin,.129,.052,.078);box(blue,bin[0],bin[1]+.029,d,.136,.008,.081)
   const hand=v.side==='R'?'L':'R',j=hand==='R'?-1:1
   const goal=[v.cx+j*.048,h,d-.041],lock=E(.20,.34)*(1-E(.67,.81))
   if(lock===1)grab(hand,goal)
   else if(hand==='R')R=mix(RH,goal,lock)
   else L=mix(LH,goal,lock)
   look=v.handle
  }else{
   box(0xdedcc1,v.cx,v.sy+.01,v.front+.054,.129,.052,.078)
   box(blue,v.cx,v.sy+.039,v.front+.054,.136,.008,.081)
  }
  dynamics.door=v.angle;dynamics.hatch=v.angle/1.48
 }
 if(can('drawer')){
  const a=is('drawer')?work:0,d=p.gap-.107*a,h=max(.855,y-.058)
  box(steel,0,h,d-.008,.388,.095,.014);box(dark,-.075,h+.018,d-.034,.149,.018,.016)
  box(0x7d8582,0,h+.024,d+.12,.367,.013,.211)
  if(is('drawer')){grab('R',[-.075,h+.018,d-.034]);grab('L',[.135,h,d-.016]);look=R}
  dynamics.drawer=a
 }
 if(can('waste')){
  const waste=tools.has('waste'),active=is('waste'),f=active?work:0
  const v=active?sin(2*PI*w)*.062*f:0,d=(waste?.285:.28)+.047*f,h=(waste?.904:1.137)+.065*f
  const color=waste?0x578062:0xd9a653
  box(dark,0,(waste?.904:1.137)-.076,waste?.285:.28,.304,.011,.176)
  box(steel,0,(waste?.904:1.137)-.121,p.gap-.009,.21,.095,.024);box(color,v,h-.019,d,.267,.097,.161)
  box(white,v,h+.032,d,.279,.013,.169);box(0x304949,v,h+.039,d,.105,.006,.063)
  for(const side of [-1,1])box(dark,v+side*.134,h,d,.013,.023,.088)
  if(active){both(v,h,d,.134);look=[v,h,d]}
 }
 if(can('cut')){
  const active=is('cut'),f=active?work:0,k=active?clamp((u-.25)/.33)*(1-E(.84,.995)):0,put=active?E(.585,.752)*(1-E(.84,.995)):0
  const protein=/회|생선|고기|전복|참치|해산/.test(tag),piece=protein?0xda8465:/딸기|토마토/.test(tag)?0xc54031:0x91b855
  const a=active?E(.21,.31)*(1-E(.671,.81)):0
  const px=lerp(-.169,-.105+.169*k+.04*put,a),py=y+.067+f*(.031+.026*cos(k*PI*10)+.03*sin(PI*put)),pz=z-.069
  // The two boards are separate even when the same employee cleans the sink later.
  box(raw,0,y+.013,z,.40,.025,.188);box(0xd0ab78,-.034,y+.029,z,.267,.008,.155)
  plate(.135,y+.026,z,.076)
  const handle=[px,py,pz]
  box(dark,...handle,.026,.027,.092)
  box(steel,px,py-.016,pz+.106,.006,.058,.142)
  box(white,px,py-.045,pz+.115,.008,.003,.135)
  const lid=active?E(.09,.24)*(1-E(.754,.84)):0
  for(let i=0;i<6;i++){
   const split=smooth(k*6-i),f0=put
   let x=lerp(-.113+.031*i-.005*split,.104+(i%3)*.029,f0),d=lerp(z+(i%2?1:-1)*split*.019,z+(i<3?-.018:.018),f0)
   let h=y+.052+.034*f0+.039*sin(PI*f0)
   box(piece,x,h,d,.031-.004*split,.033,.071-.039*f0,0,.13*split*(i%2?1:-1))
   box(0xfbe7be,x,h+.017,d,.012,.002,.058-.035*f0)
  }
  // Opaque slide covers the feed and removal during each change of batch.
  box(steel,0,y+.097,z+.203*lid,.394,.012,.183)
  box(dark,0,y+.102,z+.203*lid,.074,.021,.019)
  if(active){grab('R',handle);grab('L',[.145,y+.095,z-.048]);look=[px,y+.05,z]}
  dynamics.portions=6;dynamics.cut=k;dynamics.plated=put;dynamics.cover=lid
 }
 if(can('wash','dish')){
  const a=is('wash','dish'),v=a?work:0
  const x=a?.036*s:0,h=y+.09+v*.03+(a?.012*c:0),d=z+(a?.025*c:0)
  box(blue,0,y+.024,z,.338,.042,.198);box(0x97d0d4,0,y+.048,z,.318,.006,.17)
  bar(steel,[.109,y+.04,z+.093],[.109,y+.235,z+.093],.012)
  bar(steel,[.109,y+.232,z+.093],[.05,y+.232,z],.012)
  bar(0x9edcee,[.05,y+.23,z],[.05,y+.23-.163*v,z],.006*v)
  if(can('dish'))plate(x,h-.026,d,.107)
  else tube(0xd9ded4,x,h-.015,d,.111,.038)
  for(let i=0;i<5;i++)ball(0xd9edcc,x-.071+i*.035,h+.011,d+.015*sin(2*i),.019,.011,.024)
  if(a){both(x,h,d,.104);look=[x,h,d]}
 }
 if(can('boil','pan','fry','heat','oven')){
  const a=is('boil','pan','fry','heat','oven'),v=a?work:0
  const hot=owner.role==='hot'||owner.role==='side'
  const color=hot?0x364851:0x647a80
  tube(dark,0,y+.012,z,.143,.019)
  const flame=is('oven','heat')||/밥|찜|찌기/.test(tag)?0xf59f37:0x3ea9ff
  for(let i=0;i<10;i++){
   const b=i*PI/5,ca=cos(b),sa=sin(b)
   ball(flame,.113*ca,y+.032,z+.113*sa,.018*v,v*(.019+.009*sin(27*u+i)),.017*v)
   const f=(w*1.87+.41*i)%1,bub=sin(PI*f)*v
   ball(0xdfe5dd,.058*sa+.019*f,y+.166+f*.183,z+.056*ca,.011*bub,.024*bub,.011*bub)
  }
  tube(color,0,y+.089,z,.121,.103);tube(steel,0,y+.14,z,.125,.009)
  tube(0xb6723b,0,y+.145,z,.112,.006)
  for(let i=0;i<6;i++)ball(i%2?0x729647:0xf1cf84,.068*sin(i*1.047),y+.15,z+.072*cos(i*1.047),.022,.009,.015)
  bar(dark,[.096,y+.106,z],[.185,y+.124,z-.045],.014)
  const a0=[-.134+(a?.043*s:0),y+.191+.055*v,z-.073+(a?.04*c:0)]
  const tip=[-.027+(a?.047*s:0),y+.153,z+(a?.05*c:0)]
  bar(wood,a0,tip,.009);ball(wood,...tip,.028,.008,.02)
  if(can('fry')){box(steel,.015,y+.149+.05*v,z,.122,.009,.113);for(let i=0;i<5;i++)box(0xd79a3a,-.03+i*.022,y+.163+.05*v,z,.018,.019,.085)}
  if(a){grab('R',a0);grab('L',[.173,y+.121,z-.039]);look=tip}
  dynamics.flame=v
 }
 if(can('mix','fill')){
  const a=is('mix','fill'),f=a?work:0
  const x=a?.047*s:0,d=z+(a?.032*c:0),h=y+.072+.052*f
  const far=can('cut','wash','door','dish'),slot=far?-.204:0
  const at=far?lerp(slot,x,f):x,D=far?lerp(z+.028,d,f):d
  const b0=[at-.072,h+(far?.094:.022),D-.018],b1=[at+.072,h+(far?.094:.022),D-.018]
  tube(wood,at,h+(far?.057:-.034),D,.080,.026)
  ball(0xe3c385,at,h+(far?.087:-.009),D,.066,.019+.012*f,.055-.012*f)
  bar(0x956039,b0,b1,.016)
  if(a){grab('R',b0);grab('L',b1);look=[at,h,D]}
  if(can('fill')){
   const pouring=is('fill')?work:0
   const bottle=[-.152+.051*pouring,y+.182+.071*pouring,z-.053]
   tube(0x8e4934,...bottle,.033,.125,0,-.72*pouring)
   tube(white,bottle[0]+.046*pouring,bottle[1]+.072-.022*pouring,bottle[2],.017,.027,0,-.72*pouring)
   if(is('fill')){grab('R',bottle);grab('L',b1);look=bottle}
  }
 }
 if((owner.role!=='pass'||job&&!job.pair)&&can('plate','pour','set','give')){
  const a=is('plate','pour','set','give'),v=a?work:0,wide=can('mix','wash','dish','cut')
  const D=wide?z+.055:z,h=y+(wide?.137:.019)+.064*v
  const x=0,d=D+(a?.043*sin(w*PI*2)*v:0)
  if(!wide)box(blue,0,y+.009,z,.368,.018,.234)
  box(0x906441,x,h+.007,d,.324,.014,.178);plate(x,h+.016,d,.088)
  const id=owner.m.id,menu=job?.dish||frame.prev?.dish||owner.m.dishes[0].name
  const cafe=['7F-39','7F-40','C','B'].includes(id),tall=cafe?.126:id==='7F-01'?.114:.084
  const service=id==='직원식당',H=h+.062
  if(/튀김|가라아게|스콘|케이크|티라미수/.test(menu)){
   const fried=/튀김|가라아게/.test(menu)
   box(0xf7e4bd,0,H-.012,d,.135,.016,.106)
   for(let i=0;i<5;i++)box(fried?0xdd923c:0xb98b59,-.05+i*.025,H+.008,d+.011*sin(i*PI/2),.021,fried?.025:.046,.073,0,fried?.12:0)
   if(!fried)box(0xffedce,0,H+.032,d,.127,.004,.07)
  }else if(cafe){
   const barGlass=id==='B'
   tube(barGlass?0x88a7ab:white,0,H+.016,d,.048,.091)
   tube(barGlass?0xc6d6d4:0x976344,0,H+.02,d,.049,.032)
   tube(/말차|모히토/.test(menu)?0x87ac67:barGlass?0xe5ad53:0x764022,0,H+.064,d,.045,.004)
   if(barGlass){tube(0xfce273,.027,H+.079,d+.034,.025,.008,1.24);bar(0x5e7e57,[-.017,H+.06,d],[-.03,H+.109,d],.003)}
   else for(let i=0;i<4;i++)ball(0xf8debd,.017*sin(i*1.6),H+.067,d+.016*cos(i*1.6),.011,.002,.007)
  }else if(id==='7F-02'){
   for(let i=0;i<4;i++){
    const tx=(i%2-.5)*.071,tz=d+(i<2?-.027:.027)
    ball(white,tx,H-.012,tz,.03,.014,.017)
    box([0xd77662,0xb7433a,0xe9cfad,0xe69268][i],tx,H+.001,tz,.06,.009,.033,0,.17)
   }
  }else if(id==='7F-03'){
   tube(wood,0,H-.009,d,.086,.043)
   for(let i=0;i<5;i++){let X=.052*cos(i*1.257),Z=d+.052*sin(i*1.257)
    ball(0xffe4ae,X,H+.016,Z,.022,.018,.021);ball(0xe99152,X,H+.031,Z,.01,.005,.009)}
  }else if(id==='7F-35'&&!/파스타|파파르델레/.test(menu)){
   tube(0xd29a4e,0,H-.01,d,.084,.018);tube(0xd15036,0,H+.001,d,.071,.007)
   for(let i=0;i<6;i++)ball(i%2?0x6b9241:0xffeec7,.046*cos(i*PI/3),H+.008,d+.046*sin(i*PI/3),.017,.006,.012)
  }else if(id==='7F-34'||id==='R'){
   ball(0x99573a,0,H-.005,d,.068,.016,.042)
   for(let j=-2;j<3;j++)box(0x663521,j*.02,H+.009,d,.005,.002,.048,0,.32)
   for(let i=0;i<3;i++)ball(i%2?0xd8613f:0x749e41,-.027+i*.025,H-.003,d+.048,.013,.013,.014)
  }else{
   const dessert=id==='7F-01',broth=['7F-29','7F-05'].includes(id)
   tube(white,x,H-.013,d,.078,.037)
   tube(broth?0xb27b49:0xffeed1,x,H+.006,d,.072,.009)
   if(dessert)ball(0xf2f7ff,x,H+.018,d,.072,.036,.072)
   const accent=dessert?0xbc4943:broth?0xeabe7b:0x70a34c
   for(let i=0;i<6;i++)ball(i%2?accent:0xe0b26b,.043*cos(i*PI/3),H+(dessert?.046:.017),d+.043*sin(i*PI/3),.018,.011,.013)
   if(service){tube(steel,-.111,H-.015,d,.032,.04);tube(0x996340,-.111,H+.006,d,.029,.004)
    for(let i=0;i<3;i++)box([0xf4c454,0xd14a38,0x79a15c][i],.116,H-.009,d+(i-1)*.044,.046,.03,.034)}
  }
  const cap=1-(a?E(.16,.38)*(1-E(.62,.84)):0)
  tube(steel,0,h+tall*.5+.025+.16*(1-cap),d+.205*(1-cap),.099,tall+.024)
  ball(dark,0,h+tall+.046+.16*(1-cap),d+.205*(1-cap),.016,.013,.016)
  for(let k of [-1,1])box(dark,k*.152,h+.029,d,.016,.022,.08)
  if(a){both(0,h+.029,d,.152);look=[0,h+.09,d]}
  if(can('pour')){
   const pour=is('pour')?work:0,b=[-.187+.063*pour,y+.159+.079*pour,z-.061]
   tube(0xd6e2e1,...b,.043,.129,0,-.84*pour)
   bar(0xf2d4a7,[b[0]+.063,b[1]+.034,b[2]],[b[0]+.075,b[1]+.034-pour*.095,b[2]],.006*pour)
   if(is('pour'))grab('R',b)
  }
 }
 if(can('wipe')){
  const f=is('wipe')?work:0,x=-.176+.089*f+(is('wipe')?.116*s:0)
  const a=[x,y+.038,z-.101-.05*f]
  box(0x80979b,...a,.114,.025,.054);box(0xcce4e2,a[0],a[1]+.012,a[2],.097,.009,.033)
  if(is('wipe')){grab('R',a);grab('L',[.172,y+.122,z-.039]);look=a}
 }
 if(can('mop')){
  const f=is('mop')?work:0,x=-.213*(1-f)+(is('mop')?.172*s:0)
  const foot=[x,.028,.216],top=[x*.66-.036,1.157,.197]
  box(0x65a3a6,...foot,.154,.039,.068);bar(steel,foot,top,.013)
  const upper=mix(foot,top,.916),lower=mix(foot,top,.763)
  bar(0x31445c,mix(foot,top,.721),top,.016)
  if(is('mop')){grab('R',upper);grab('L',lower);look=foot}
 }
 const clip=r?.row?.clips[0]||r?.clip||'tray30'
 // Link points are in the actor frame. At both ends the native clip is at rest.
 const span=G.Motions30.info[clip].duration
 const phase=sin(PI*u)**2*(is('door','drawer','mop','waste','stock')?.218:.72)
 const pin=(v,rest)=>({at:mix(rest,v,grip),reach:.100,weight:1,grip:.19+.62*grip,item:r?.prop||''})
 let pose=null
 if(show){
  pose=G.Motions30.sample(clip,span*phase,{height,sex,walk:true,targets:{R:pin(R,RH),L:pin(L,LH),look:mix([0,1,.4],look,grip)}})
  pose.tools=[]
  const H=height/1.7,root=pose.joints[1],head=pose.joints[2],at=(o,x,y,z)=>o.position.map((p,i)=>p+H*(x*o.axes[0][i]+y*o.axes[1][i]+z*o.axes[2][i]))
  // Native cook uniform stays selected. Glove cuffs, bib and the cap use the same joints at every distance.
  for(const hand of Object.values(pose.hands)){
   const a=mix(hand.wrist,hand.position,.11),b=mix(hand.wrist,hand.position,.79)
   bar(0xedf3e7,a,b,.034*H);ball(0xf5f6f0,...b,.038*H,.032*H,.038*H)
  }
  const col=owner.role==='raw'?0x893f32:owner.role==='dish'?0x356769:0x273e4b
  const patch=at(root,0,.16,.122)
  box(col,...patch,.292*H,.402*H,.027*H,pose.chest.pitch,pose.chest.yaw,pose.chest.roll)
  for(const j of [-1,1])bar(col,at(root,j*.093,.327,.119),at(root,j*.083,.431,.015),.011*H)
  tube(white,...at(head,0,.249,-.012),.112*H,.079*H,pose.head.pitch+pose.chest.pitch,pose.head.roll)
  ball(white,...at(head,0,.282,-.008),.119*H,.058*H,.116*H)
 }
 return {parts:g.list,pose,grip,pins,dynamics,clip,origin:[p.x,ground,p.z],yaw:p.yaw}
}

// Hinged insulated leaves. Central folds have a real moving joint and a fixed outer hinge.
// Coordinates belong to a cook facing the appliance. The cabinet never moves with the porter.
function door33(g,id,p,op,trip,t){
 const c=locations[id].cold,{box,bar}=g
 const x=(c.x-p.x)*cos(p.yaw)-(c.z-p.z)*sin(p.yaw)
 const z=(c.x-p.x)*sin(p.yaw)+(c.z-p.z)*cos(p.yaw)
 const W=c.w,H=c.h,d=c.d,front=z-d*.5,small=H<1.1
 const near=!!trip&&t>=trip.arrive-2.2&&t<trip.end
 const latch=near?smooth((t-trip.arrive+2.2)/2.2)*(1-smooth((t-trip.put)/2.4)):0
 const a=1.48*max(op,latch),cs=cos(a),sn=sin(a)
 const cx=max(x-W/2+.195,min(.011,x+W/2-.195)),side='R',sy=small?.793:1.105,half=.176
 const edge=cx+half,low=.105,high=H-.123,mid=(low+high)*.5,dz=front+.013
 box(0x829499,x,.058,z,W-.015,.105,d-.021)
 box(dark,x,mid,z+d/2-.025,W-.018,high-low,.034)
 box(steel,x,H-.065,z,W,.126,d)
 for(const j of [-1,1]){
  const outer=x+j*W*.5,inner=cx+j*half
  box(0xc5cfcf,outer-.012*j,mid,z,.024,high-low,d-.005)
  box(0xd0d7d6,(inner+outer)*.5,mid,dz,max(.004,abs(outer-inner)-.006),high-low-.007,.024)
 }
 for(let i=0;i<4;i++)box(dark,x,H-.091+i*.016,dz-.013,W*.72,.006,.007)
 box(0x63e8ab,x-.18*W,H-.033,dz-.016,.044,.019,.012)
 // Retain shelves, food and the seal when the cabinet is viewed at a distance.
 for(let y=sy-.022;y>.17;y-=.285){
  box(0xd7e6e5,cx,y,front+d*.49,.359,.014,d-.069)
  for(let j=-1;j<=1;j++){
   box(j===1?0xbf8254:0x83ab93,cx+j*.098,y+.065,front+.26,.082,.115,.119)
   box(white,cx+j*.098,y+.067,front+.198,.067,.044,.006)
  }
 }
 const fold=edge-half*cs,tail=edge-2*half*cs
 for(let i=0;i<2;i++){
  let X=edge-(i+.5)*half*cs,yaw=(i?-1:1)*(-a)
  box(0xcdd7d8,X,mid,dz-half*.5*sn,half-.003,high-low-.009,.018,0,yaw)
  box(0x96a8aa,X,high-.035,dz-half*.5*sn-.011,half-.01,.014,.004,0,yaw)
 }
 for(const [X,Z]of [[edge,dz],[fold,dz-half*sn],[tail,dz]])bar(dark,[X,low,Z],[X,high,Z],.005)
 const handle=[tail+.024,small?.851:1.162,dz-.047]
 for(const j of [-1,1])bar(dark,[handle[0],handle[1]+.044*j,dz-.044],[tail,handle[1]+.044*j,dz],.008)
 bar(dark,[handle[0],handle[1]-.058,handle[2]],[handle[0],handle[1]+.058,handle[2]],.012)
 return {handle,angle:a,front,sy,cx,side}
}
const rest33=(side)=>[side*.155,1.004,.268]
function hands33(v,f=1,span=.138){return {R:mix(rest33(-1),[v[0]-span,v[1],v[2]],f),L:mix(rest33(1),[v[0]+span,v[1],v[2]],f)}}
function workPose(q,name,targets,look,weight,height=1.70,sex='M',employee=false){
 const g=G.Supply33.shapes(),{bar,ball,box,tube}=g
 const pin=at=>({at,reach:.10,weight:1,grip:.19+.62*weight})
 const pose=G.Motions30.sample(name,0,{height,sex,walk:true,targets:{R:pin(targets.R),L:pin(targets.L),look}})
 pose.tools=[]
 if(employee)uniform33(g,pose,height)
 return {parts:g.list,pose,pins:targets,grip:weight,origin:[q.x,ground,q.z],yaw:q.yaw,walk:q.walk}
}
function tote33(v){
 const g=G.Supply33.shapes(),{box,bar}=g,[x,h,z]=v
 box(0x305e63,x,h-.018,z,.247,.113,.149)
 for(let s of [-1,1]){
  box(0x7ea9a8,x,h-.013,z+s*.076,.242,.057,.006)
  box(0x1d3f47,x+s*.131,h,z,.021,.027,.087)
  bar(steel,[x+s*.138,h,z-.049],[x+s*.138,h,z+.049],.011)
 }
 box(0xebeee7,x,h+.044,z,.258,.016,.16)
 box(0xe6ae4d,x,h+.054,z,.121,.004,.067)
 for(let j=0;j<4;j++)box(0x3d5557,x-.038+.016*j,h+.057,z,.006,.002,.053)
 return g.list
}
function port(trip,t){
 const pose=trip.at(t),start=trip.pick-1.7,h=locations[trip.id].cold.h<1.1?.815:1.01
 const lift=smooth((t-trip.pick)/2.15),put=smooth((t-trip.arrive-1.25)/4.95)
 const grip=trip.load.length?smooth((t-start)/1.7)*(1-smooth((t-trip.put)/1.92)):0
 const home=[0,1.008,.275],shelf=[0,.972,.384],inside=[.015,h,.433]
 const box=mix(mix(shelf,home,lift),inside,put)
 // After release the receiving rack lowers the tote behind the opaque door.
 if(h<.86&&t>trip.end)box[1]-=.205*smooth((t-trip.end)/2.4)
 const going=t<trip.pick,standing=t>=trip.put+1.92
 const pins=hands33(box,grip)
 return {pose,box,pins,grip,going,standing}
}
function transfer(v,t){
 const p=v.pass,D=dist(p.a,p.b),u=clamp((t-v.start)/(v.end-v.start)),r=(a,b)=>smooth((u-a)/(b-a))
 const h=max(1.012,p.h+.079),lift=r(.19,.41),back=r(.60,.87),hold=r(0,.185)*(1-r(.60,.82))
 const y=h+.039*lift-.039*back,center=lerp(.336,D/2,lift)+(D/2-.336)*back
 const actor=poseAt(p.a,p.yaw)
 const giver={pose:actor,pins:hands33([0,y,center-.066],hold,.143),grip:hold}
 let q,grip=0,pos=[0,1.006,.27]
 if(t<v.start){
  q=v.pre.at(t-v.start+v.pre.time)
 }else if(t<v.end){
  q=poseAt(p.b,p.yaw+PI)
  grip=r(.18,.40)
  pos=[0,y,D-center-.066]
 }else{
  q=v.post.at(t-v.end)
  const lay=smooth((t-v.done+v.settle)/(v.settle*.60))
  grip=1-smooth((t-v.done+v.settle*.4)/(v.settle*.4))
  pos=[0,lerp(h,.814,lay),.27+.094*lay]
 }
 const receiver={pose:q,pins:hands33(pos,grip,.143),grip}
 // Exactly one transform owns the tray, even when both pairs of hands are gripping.
 const a=t<v.end?actor:q,L=t<v.end?center:pos[2]+.066
 let z=L,H=t<v.end?y:pos[1]
 const yaw=t<v.end?actor.yaw:q.yaw+PI
 const plate={x:a.x+sin(a.yaw)*z,z:a.z+cos(a.yaw)*z,y:H,yaw}
 return {giver,receiver,plate,joint:hold===1&&grip===1}
}
// Keep the same tray, bowl, spoon and handles on the way back.
function contents35(a,t){
 const full=a.parts||=tray33(a)
 if(t<=a.down)return full
 const eaten=clamp((t-a.down)/(a.rise-a.down))
 let j=0
 return full.map((part,i)=>{
  if(i<11||i===18)return part
  const u=1-smooth(eaten*3-j++*.14)
  return {...part,s:part.s.map(v=>v*max(.001,u))}
 })
}
function tray33(v){
 const id=v.shop,menu=v.menu,service=id==='직원식당',cafe=['7F-39','7F-40','C','B'].includes(id)
 const g=G.Supply33.shapes(),{box,bar,tube,ball}=g,x=0,d=0,h=-.028,H=h+.062
 box(0x80563b,0,h+.008,0,.333,.016,.196)
 tube(white,0,h+.023,0,.09,.013)
 tube(blue,0,h+.03,0,.091,.003)
 tube(white,0,h+.033,0,.085,.005)
 for(let j of [-1,1]){
  box(0xae7850,j*.163,h+.023,0,.008,.035,.187)
  for(let i of [-1,1])box(dark,j*.143,0,i*.066,.027,.016,.048)
 }
   if(/튀김|가라아게|스콘|케이크|티라미수/.test(menu)){
   const fried=/튀김|가라아게/.test(menu)
   box(0xf7e4bd,0,H-.012,d,.135,.016,.106)
   for(let i=0;i<5;i++)box(fried?0xdd923c:0xb98b59,-.05+i*.025,H+.008,d+.011*sin(i*PI/2),.021,fried?.025:.046,.073,0,fried?.12:0)
   if(!fried)box(0xffedce,0,H+.032,d,.127,.004,.07)
  }else if(cafe){
   const barGlass=id==='B'
   tube(barGlass?0x88a7ab:white,0,H+.016,d,.048,.091)
   tube(barGlass?0xc6d6d4:0x976344,0,H+.02,d,.049,.032)
   tube(/말차|모히토/.test(menu)?0x87ac67:barGlass?0xe5ad53:0x764022,0,H+.064,d,.045,.004)
   if(barGlass){tube(0xfce273,.027,H+.079,d+.034,.025,.008,1.24);bar(0x5e7e57,[-.017,H+.06,d],[-.03,H+.109,d],.003)}
   else for(let i=0;i<4;i++)ball(0xf8debd,.017*sin(i*1.6),H+.067,d+.016*cos(i*1.6),.011,.002,.007)
  }else if(id==='7F-02'){
   for(let i=0;i<4;i++){
    const tx=(i%2-.5)*.071,tz=d+(i<2?-.027:.027)
    ball(white,tx,H-.012,tz,.03,.014,.017)
    box([0xd77662,0xb7433a,0xe9cfad,0xe69268][i],tx,H+.001,tz,.06,.009,.033,0,.17)
   }
  }else if(id==='7F-03'){
   tube(wood,0,H-.009,d,.086,.043)
   for(let i=0;i<5;i++){let X=.052*cos(i*1.257),Z=d+.052*sin(i*1.257)
    ball(0xffe4ae,X,H+.016,Z,.022,.018,.021);ball(0xe99152,X,H+.031,Z,.01,.005,.009)}
  }else if(id==='7F-35'&&!/파스타|파파르델레/.test(menu)){
   tube(0xd29a4e,0,H-.01,d,.084,.018);tube(0xd15036,0,H+.001,d,.071,.007)
   for(let i=0;i<6;i++)ball(i%2?0x6b9241:0xffeec7,.046*cos(i*PI/3),H+.008,d+.046*sin(i*PI/3),.017,.006,.012)
  }else if(id==='7F-34'||id==='R'){
   ball(0x99573a,0,H-.005,d,.068,.016,.042)
   for(let j=-2;j<3;j++)box(0x663521,j*.02,H+.009,d,.005,.002,.048,0,.32)
   for(let i=0;i<3;i++)ball(i%2?0xd8613f:0x749e41,-.027+i*.025,H-.003,d+.048,.013,.013,.014)
  }else{
   const dessert=id==='7F-01',broth=['7F-29','7F-05'].includes(id)
   tube(white,x,H-.013,d,.078,.037)
   tube(broth?0xb27b49:0xffeed1,x,H+.006,d,.072,.009)
   if(dessert)ball(0xf2f7ff,x,H+.018,d,.072,.036,.072)
   const accent=dessert?0xbc4943:broth?0xeabe7b:0x70a34c
   for(let i=0;i<6;i++)ball(i%2?accent:0xe0b26b,.043*cos(i*PI/3),H+(dessert?.046:.017),d+.043*sin(i*PI/3),.018,.011,.013)
   if(service){tube(steel,-.111,H-.015,d,.032,.04);tube(0x996340,-.111,H+.006,d,.029,.004)
    for(let i=0;i<3;i++)box([0xf4c454,0xd14a38,0x79a15c][i],.116,H-.009,d+(i-1)*.044,.046,.03,.034)}
  }

 return g.list
}
function uniform33(g,pose,height){
 const {box,bar,tube,ball}=g
 const owner={role:'cold'}
   const H=height/1.7,root=pose.joints[1],head=pose.joints[2],at=(o,x,y,z)=>o.position.map((p,i)=>p+H*(x*o.axes[0][i]+y*o.axes[1][i]+z*o.axes[2][i]))
  // Native cook uniform stays selected. Glove cuffs, bib and the cap use the same joints at every distance.
  for(const hand of Object.values(pose.hands)){
   const a=mix(hand.wrist,hand.position,.11),b=mix(hand.wrist,hand.position,.79)
   bar(0xedf3e7,a,b,.034*H);ball(0xf5f6f0,...b,.038*H,.032*H,.038*H)
  }
  const col=owner.role==='raw'?0x893f32:owner.role==='dish'?0x356769:0x273e4b
  const patch=at(root,0,.16,.122)
  box(col,...patch,.292*H,.402*H,.027*H,pose.chest.pitch,pose.chest.yaw,pose.chest.roll)
  for(const j of [-1,1])bar(col,at(root,j*.093,.327,.119),at(root,j*.083,.431,.015),.011*H)
  tube(white,...at(head,0,.249,-.012),.112*H,.079*H,pose.head.pitch+pose.chest.pitch,pose.head.roll)
  ball(white,...at(head,0,.282,-.008),.119*H,.058*H,.116*H)
}

// The visible list belongs to Day33. Reposition its existing recipient; do not spawn a double.
function mount(state,T,scene){
 register()
 const props=G.Supply33.view(T,scene),bodyIds=976000+parseInt(floor)*100
 const work=new Map,objects=[],openLast=new Map
 let conflicts=0
 const add=(parts,pos,yaw)=>objects.push({parts,pos,yaw})
 const stands=units.map(m=>{
  const p=locations[m.id].pass,g=G.Supply33.shapes(),h=max(1.012,p.h+.079)-.028
  const c=dist(p.a,p.b)*.5
  // A narrow pass shelf. Keep its base visible when there is no ticket.
  const base=p.across?p.h:.04
  g.box(steel,0,h-.013,c,.408,.026,.268)
  g.box(dark,0,base+(h-.026-base)/2,c,.15,max(.01,h-.026-base),.137)
  if(!p.across)g.box(steel,0,.022,c,.337,.04,.20)
  return {p,parts:g.list}
 })
 const frameAt=(q,y=ground)=>[q.x,y,q.z]
 function collect(list,visible=()=>true,C){
  state.sync();work.clear();objects.length=0
  const t=state.now,actors=new Map(list.map(q=>[q.id,q])),active=new Map,opening=new Map
  for(const {p,parts}of stands)if(visible(...p.a,ground)||visible(...p.b,ground))add(parts,[p.a[0],ground,p.a[1]],p.yaw)
  for(const a of state.bites){
   if(t<a.t||t>=a.leave)continue
   const v=diner35(a,t),p=v.pose
   const who=actors.get(a.id)||{id:a.id,staff:true,body:a.body}
   if(!actors.has(a.id)){actors.set(a.id,who);list.push(who)}
   Object.assign(who,p,{act:v.eating?'eat':p.walk?'walk':'receive',shop:'직원식당',sitting:v.seat,seat35:.44,phase35:v.stage,u:clamp((t-a.down)/(a.rise-a.down))})
   if(!v.eating&&v.grip>0&&visible(p.x,p.z,ground))work.set(a.id,{paired:v,employee:false})
   if(v.plate&&(visible(v.plate.x,v.plate.z,ground)||visible(p.x,p.z,ground))){
    const b=v.plate
    // 배식 내역이 아직 없더라도 두 손으로 잡은 빈 식판은 남긴다. 음식은 장부가 있을 때만.
    const pieces=a.menu?contents35(a,t):(a.empty38||=tray33({shop:'직원식당',menu:''}).slice(0,11))
    add(pieces,[b.x,ground+b.y,b.z],b.yaw)
   }
  }
  // The serving ledge and return rollers stay in the room between meals.
  if(visible(302.7,-54.1,ground)||visible(294,-48.4,ground)){
   const deck=G.Supply33.shapes()
   deck.box(0xb9bfc0,302.913,.925,-53.985,.322,.025,5.7)
   for(let i=0;i<8;i++)deck.box(0x465e59,302.81,.94,slotZ-delta*i,.118,.004,.013)
   deck.box(0x636762,294,1.006,-48.275,1.55,.039,.35)
   for(let i=0;i<15;i++)deck.tube(0xb6bcba,293.31+i*.098,1.017,-48.28,.019,.338,PI/2)
   add(deck.list,[0,ground,0],0)
  }
  const done=new Map()
  for(const v of state.links.meets){
   // 같은 직원이 식판을 들고 있으면 일반 인계가 그 위치를 다시 덮어쓸 수 없다.
   if(t<v.t||actors.get(v.id)?.phase35)continue
   if(t>=v.leave){done.set(v.path.chair,v);continue}
   if(t>=v.done-.5)done.delete(v.path.chair)
   const x=transfer(v,t),r=actors.get(v.id)
   if(r&&t<v.done){
    const q=x.receiver.pose
    Object.assign(r,q,{act:q.walk?'walk':'receive',tray33:v.key,kitchen33:v.key})
    if(!v.staff&&G.Day33?.picking)for(const b of G.Day33.picking)if(b.id===v.id)Object.assign(b,{x:q.x,z:q.z,act:r.act})
    if(t>=v.start&&visible(q.x,q.z,ground))work.set(r.id,{paired:x.receiver,employee:false})
    if(t>=v.start&&t<v.end)active.set(v.shop,x.giver)
   }
   if(v.staff&&t>=v.done&&r)Object.assign(r,{x:v.path.end[0],z:v.path.end[1],yaw:v.path.seat,act:'eat',u:(t-v.done)/(v.leave-v.done),shop:'직원식당'})
   if(t>=v.start-1.5&&visible(x.plate.x,x.plate.z,ground)){
    const b=x.plate
    // The pass drawer rises to its stop before the serving hands engage.
    if(t<v.start)b.y-=.188*(1-smooth((t-v.start+1.5)/1.5))
    add(v.parts||=tray33(v),[b.x,ground+b.y,b.z],b.yaw)
   }
  }
  for(const v of done.values()){
   const b=v.path.end
   if(visible(b[0],b[1],ground)){
    const pos=transfer(v,v.done).plate
    add(v.parts||=tray33(v),[pos.x,ground+pos.y,pos.z],pos.yaw)
   }
  }
  for(const f of state.frame(t,true)){
   const {owner:w}=f,{m}=w,trip=w.trips?.find(q=>t>=q.start&&t<q.end),p=w.p,cold=w.role==='cold'
   const moving=trip&&t>=trip.start&&t<trip.end
   let carrying=null
   if(trip){
    const z=port(trip,t)
    const rack=trip.src.p[0]
    if(trip.load.length&&t>=trip.start&&t<trip.pick&&visible(rack[0],rack[1],ground)){
     add(tote33([0,.972,.384]),[rack[0],ground,rack[1]],trip.src.yaw)
    }
    if(moving){
     carrying=z
     for(const door of trip.doors){
      const dst=hypot(z.pose.x-door.x,z.pose.z-door.z)
      const openness=smooth((2.11-dst)/.91)
      if(openness>0)opening.set(door.code,{door,value:max(openness,opening.get(door.code)?.value||0)})
     }
    }
    if(t>=trip.pick&&trip.load.length&&visible(z.pose.x,z.pose.z,ground))
     add(tote33(z.box),frameAt(z.pose),z.pose.yaw)
   }
   const giver=w.role==='pass'?active.get(m.id):null
   const q=carrying?.pose||giver?.pose||p
   let fixed
   if(visible(p.x,p.z,ground)){
    // Off-screen bodies need only the stationary props when the pass itself is visible.
    if(carrying||giver||!visible(q.x,q.z,ground)){
     fixed||=sample(f,1.70,'M',false);add(fixed.parts,fixed.origin,fixed.yaw)
    }
   }
   if(!visible(q.x,q.z,ground))continue
   const id=bodyIds+w.i
   const alive=moving||!!f.job||t>=m.open-116&&t<max(m.close+25,w.end+1)
   const clash=alive&&list.some(a=>hypot(q.x-a.x,q.z-a.z)<.561)
   if(!alive||clash&&!carrying&&!giver&&!f.job){
    if(clash)conflicts++
    if(!carrying&&!giver){fixed||=sample(f,1.70,'M',false);add(fixed.parts,fixed.origin,fixed.yaw)}
    continue
   }
   const a={id,staff:true,body:'cook',act:q.walk?'walk':'work',walk:!!q.walk,x:q.x,z:q.z,yaw:q.yaw,kitchen33:w.i}
   list.push(a)
   work.set(id,carrying||giver?{paired:carrying||giver,employee:true}: {frame:f})
  }
  // Open only the indexed staff leaves. A shared door follows the largest demand.
  for(const [key,v] of openLast)if(!opening.has(key))opening.set(key,{door:v.door,value:0})
  for(const [key,v]of opening){
   const b=v.door
   if(key.startsWith('a25/'))C?.deck25?.setDoor?.(key.slice(4),v.value)
   if(v.value)openLast.set(key,v);else openLast.delete(key)
  }
  for(const d of staffLeaves)if(visible(d.x,d.z,ground)){
   const frac=opening.get(d.code)?.value||0
   add(frac?panel33(d.w,frac):(d.closed||=panel33(d.w,0)),[d.x,ground,d.z],d.angle)
  }
  props.root.visible=true
  return api
 }
 function draw(batch,people){
  props.start()
  for(const b of objects)props.add(b.parts,b.pos,b.yaw,0,true)
  for(let j=0;j<people.length;j++){
   const a=people[j],entry=work.get(a.id)
   if(!entry)continue
   const h=(a.stature||1)*1.70,sex=G.STAFF6_DATA?.models?.[a.body6]?.sex||'M',f=entry.frame
   let o
   if(entry.paired){
    const {pose,pins,grip,box}=entry.paired
    o=workPose(pose,box?'carry30':entry.employee?'offer30':'tray30',pins,[0,1.02,.46],grip,h,sex,entry.employee)
   }else if(f.job)o=sample(f,h,sex)
   else{
    const w=f.owner
    if(!w.idle||w.idle.height!==h||w.idle.sex!==sex)w.idle={height:h,sex,o:sample({...f,prev:null},h,sex)}
    o=w.idle.o
   }
   G.Motions30.write(batch,j,o.pose,o.origin,o.yaw,a,1,!!o.walk)
   props.add(o.parts,o.origin,o.yaw)
  }
  props.end()
  for(const mesh of props.root.children)if(!mesh.material.isMeshBasicMaterial){
   const old=mesh.material;mesh.material=new T.MeshBasicMaterial({toneMapped:false});old.dispose()
   const geo=mesh.geometry
   if(geo.type==='SphereGeometry')mesh.geometry=new T.SphereGeometry(1,7,5)
   if(geo.type==='CylinderGeometry')mesh.geometry=new T.CylinderGeometry(1,1,1,9)
   if(geo!==mesh.geometry)geo.dispose()
  }
 }
 const api={collect,draw,root:props.root,dispose:props.dispose,get conflicts(){return conflicts},work,objects}
 return api
}
function scene33(s,k,T,scene,list,visible,C){
 const key='__kitchen33View',old=scene.userData[key],state=s?.kitchens33?.[k]
 if(old&&old.state!==state){old.view.dispose();delete scene.userData[key]}
 if(!state)return null
 const rec=scene.userData[key]||={state,view:state.mount(T,scene)}
 return rec.view.collect(list,visible,C)
}
G.Kitchen33Scene=scene33
// Optional bootstrap for an unmodified Day33 B host. A pre-existing factory should add
// the three install callbacks to its own plugin array instead of creating a second ledger.
G.Kitchen33Connect??=function(A){
 const seed=A.seed,loaded=Object.values(G.Kitchen33Floors),host=G.supply33
 const plugins=[G.Kitchen35B1||G.Kitchen33,G.Stores33,G.Close33,G.Cart34,...loaded].filter(Boolean).map(x=>x.install)
 if(host&&!loaded.every(f=>host.kitchens33?.[f.floor]))throw Error('Supply33.create plugins: add Kitchen33Floors before creating the ledger')
 const build=base=>G.Supply33.create({plugins,seed,start:base+240,simulate:false,opening:{carry:[],k35:true},kitchen33:{day:A,readClock:()=>A.now}})
 let ledger=host
 const sync=()=>{
  const target=A.now,base=1440*Math.floor((target-240)/1440)
  if(!ledger||ledger.base!==base||target<ledger.now-1e-6){
   ledger=build(base);G.supply33=ledger;G.Cart34?.use(ledger)
  }
  if(target>ledger.now)ledger.sync(target)
  return ledger
 }
 sync()
 return sync
}

const K={tote33,diner35,groups,seat35,hands33,poseAt,staffDoor,staffLeaves,panel33,dwell,transfer,port,door33,workPose,tray33,locations,path33,floor,units,ground,rows,lines,register,install,reserveNav}
if(typeof sample==='function')K.sample=sample
;(G.Kitchen33Floors||={})[floor]=K
if(typeof module==='object'&&module.exports)module.exports=K
})(globalThis)
