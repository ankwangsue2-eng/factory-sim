// World-space points of interest. The tables and people are never navigation nodes.
// The renderer owns every field in this module. It does not draw from the simulation RNG.
function sense6(a,n,salt=0){
 let h=Math.imul(a.id+197*salt,0x51e39)+Math.imul(n|0,0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function register6(f){
 const targets=[],grid=new Map(),shops=new Map()
 const kinds=new Set(['stock','counter','pop','cabinet','display','island','show','bag','art','info','pos','kiosk','service'])
 for(const [type,x,z,w,d,angle,h,shop] of f.src.items){
   if(!kinds.has(type))continue
   const y=clamp(h*.83,.81,1.49)
   const q={type,x,z,w,d,angle,y,shop,index:targets.length}
   targets.push(q)
   const k=f.nav.bin(x,z)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(q)
   if(shop){if(!shops.has(shop))shops.set(shop,[]);shops.get(shop).push(q)}
 }
 for(const slot of f.visits){
   const [x,z,az]=slot.q
   let best=Infinity
   for(const p of targets){
     const dx=p.x-x,dz=p.z-z,front=dx*Math.sin(az)+dz*Math.cos(az)
     if(front<=0)continue
     const cross=dx*Math.cos(az)-dz*Math.sin(az),score=front*front+cross*cross*4
     if(score<best){best=score;slot.show6=p}
   }
 }
 f.sights6={targets,shops,grid}
}
// Look ahead along the already computed flow field. No path is popped, reserved or recomputed.
function bend6(a){
 const goal=a.goal,n=a.f?.nav,f=a.field
 if(!n||!goal||!f)return 0
 let face=a.ra,x=a.x,z=a.y
 const dest=Math.hypot(goal[0]-x,goal[1]-z)
 if(dest<.93){
   const target=goal[2]
   return Number.isFinite(target)?arc(target-face)*ease4((1.02-dest)/.42):0
 }
 if(a.via?.length>1){
   const k=a.via[Math.max(0,a.via.length-4)]
   return arc(Math.atan2(n.X[k]-x,n.Y[k]-z)-face)
 }
 let u=n.ids[n.grid(x,z)],sx=x,sz=z,ax=x,az=z
 if(!(u>=0))return 0
 const {deg,X,Y,links,cost}=n
 for(let step=0;step<5&&f[u]>0;step++){
   let best=1e10,v=-1
   for(let j=8*u;j<8*u+deg[u];j++){
     const k=links[j]
     if(f[k]>=f[u])continue
     const s=f[k]+cost[k]+.035*Math.hypot(X[k]-goal[0],Y[k]-goal[1])+.2*dsq(sx-X[k],sz-Y[k])
     if(s<best){best=s;v=k}
   }
   if(v<0)break
   u=v;x=X[v];z=Y[v]
   if(step===1){ax=x;az=z}
 }
 const full=arc(Math.atan2(x-sx,z-sz)-face)
 if(Math.hypot(x-ax,z-az)<.32)return full
 const tan=arc(Math.atan2(x-ax,z-az)-face)
 return Math.abs(tan)<2.6?full*.42+tan*.58:full
}
// Visit the nearest relevant bins only. Never seek a face behind the observer or across a wall.
function encounter6(a,t,g){
 const n=a.f.nav,sx=a.x,sz=a.y,s=Math.sin(a.ra),c=Math.cos(a.ra),k=n.bin(sx,sz)
 let best=1e5,target=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const list=n.bins[i];if(!list)continue
   for(let b of list){
    if(b===a||!b.goal)continue
    let x=b.x-sx,z=b.y-sz,d=x*x+z*z
    if(d>10.24||d<.28)continue
    const along=x*s+z*c,lat=x*c-z*s
    if(along<.32||Math.abs(lat)>1.28||Math.abs(lat)>along*1.47)continue
    const dx=(b.x-b.px)*8,dz=(b.y-b.py)*8
    if(dx*s+dz*c>-.44)continue
    const ahead=along/(a.speed-dx*s-dz*c)
    if(Math.abs(lat+(dx*c-dz*s)*ahead)>1.4)continue
    if(g.peer!==b&&sense6(a,b.id,421)>.38)continue
    const v=d+(g.peer===b?-.9:0)
    if(v<best&&n.line(sx,sz,b.x,b.y,.025)){best=v;target=b}
   }
 }
 return target
}
function display6(a){
 const f=a.f,s=f.sights6,k=f.nav.bin(a.x,a.y),si=Math.sin(a.ra),co=Math.cos(a.ra)
 let best=8,obj=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const arr=s.grid.get(i);if(!arr)continue
   for(const p of arr){
     const x=p.x-a.x,z=p.z-a.y,l=x*si+z*co,r=x*co-z*si
     if(l<.18||Math.abs(r)>1.65*l)continue
     const q=l*l+r*r*1.48
     if(q<best&&f.nav.line(a.x,a.y,a.x+x*.55,a.y+z*.55,.015)){best=q;obj=p}
   }
 }
 return obj
}
function glance6(a,t,dt){
 const f=a.f,c=a.motion4||a
 const g=c.attention||(c.attention={next:-1,until:-1,peer:null,desired:0,aim:0,pitch:0,shoulder:0,look:0,kind:'path',target:0})
 if(!f?.sights6)return g
 const k=a.state,walking=!!a.goal&&a.walk>.21,fade=clamp(t-a.since)
 if(g.next<=t||g.act!==k||g.next>t+.25){
   g.act=k;g.next=t+.12
   if(g.side==null||t>g.until){
     const num=(g.index||0)+1;g.index=num
     g.until=t+.56+1.68*sense6(a,num,13)
     g.side=2*sense6(a,num,14)-1;g.choice=sense6(a,num,15);g.shelf=null
   }
   g.turn=walking?bend6(a):0
   g.peer=walking&&Math.abs(g.turn)<.85?encounter6(a,t,g):null
   if(!g.shelf&&g.choice<.35&&(!walking||Math.abs(g.turn)<.25)&&!g.peer)g.shelf=display6(a)
 }
 let kind='path',d=(g.side||0)*.073,e=.035,bias=0,mark=0
 const aim=(x,z,h,label,id)=>{
   const l=x-a.rx,m=z-a.ry
   if(l*l+m*m<.002)return
   d=clamp(arc(Math.atan2(l,m)-a.ra),-.69,.69)
   e=clamp(Math.atan2((a.sit4>.65?.52+.66*a.stature:1.56*a.stature)-h,Math.hypot(l,m))*.62,-.15,.43)
   kind=label;mark=id||0
 }
 const person=(b,label)=>{if(b)aim(b.x,b.y,(b.state==='eat'||b.state==='consult'?.52:.922*b.stature)+.635*b.stature,label,b.id)}
 const wares=o=>{if(o)aim(o.x,o.z,o.y,'display',o.index+1)}
 if(a.reach6?.look){const q=a.reach6.look;aim(q[0],q[2],q[1],'product',9e3)}
 else if(a.target){
   kind='exchange';let other=a.s?.cash||a.station?.order
   if(k.includes('pickup'))other=a.s?.cook||a.station?.pass
   if(a.handover<.22||a.handover>.83)person(other,'customer')
   else aim(a.target[0],a.target[1],a.target[2],'object')
   d+=a.pose===20?-.074:.074
 }else if(k==='chat'){
   let other=a.pair?.list.find(b=>b!==a)
   if(a.speech6?.away){kind='aside';d=(g.side<0?-1:1)*(.31+.13*g.choice);e=.13}
   else{person(other,'partner');d+=g.side*.052}
 }else if(k==='look'||k==='browse'&&a.goal&&dsq(a.goal[0]-a.rx,a.goal[1]-a.ry)<.39){
   wares(a.slot?.show6);d+=g.side*.20
   if(a.pose===22){d=.12;e=.42;kind='product'}
 }else if(k==='eat'){
   if(a.service6&&t<a.service6.end){person(a.service6.who,'server');bias=.13*Math.sign(d)}
   else if(a.mouth6?.rest&&g.choice<.54){kind='room';d=g.side*.51;e=.028}
   else{kind='dish';e=.34-.21*(a.mouth6?.lift||0);d=.105+g.side*.09}
 }else if(k==='consult'||k==='at_consult'){
   person(k==='consult'?a.slot?.agent:a.station?.owner,'consult');d+=g.side*.095
 }else if(k==='order'||k.startsWith('at_')||k==='help'){
   person(a.s?.cash||a.station?.order,'customer')
   d+=g.side*.115;e+=g.choice<.25?.19:0
 }else if(k==='line'||k==='ready'){
   const list=a.s?.fifo||a.station?.fifo,pos=list?.indexOf(a)
   if(g.choice<.24&&g.shelf)wares(g.shelf)
   else{person(pos>0?list[pos-1]:a.s?.cash||list?.[0],'queue');d+=g.side*.143}
 }else if(walking){
   if(g.peer&&g.peer.f===f){
     person(g.peer,'passer')
     d=clamp(d*1.12,-.41,.41);e+=.015
   }else if(Math.abs(g.turn)>.225){
     d=clamp(g.turn*.97,-.435,.435);kind='bend';e=.022
   }else if(g.shelf&&g.choice<.18){wares(g.shelf);d*=.56}
   else d+=clamp(g.turn,-.09,.09)
 }else if(g.shelf)wares(g.shelf)
 else{kind='idle';d=g.side*.255;e=.046+.12*g.choice}
 // Approaching the final point, first check the clear path to the feet,
 // then look up at the counter, merchandise or chair as the last step begins.
 // This uses travel time, so a slow guest does not stare sideways for two steps.
 if(a.goal&&Number.isFinite(a.goal[2])){
   const x=a.goal[0]-a.rx,z=a.goal[1]-a.ry,l=Math.sqrt(x*x+z*z),eta=l/a.speed
   const facing=arc(a.goal[2]-a.ra)
   if(eta<1.74&&Math.abs(facing)>.42&&(l<.34||Math.abs(arc(Math.atan2(x,z)-a.ra))<.47)){
     const near=ease4((.87-eta)/.26),clear=ease4((1.74-eta)/.46)
     let turn=clamp(facing,-.43,.43)
     if(near>.2&&k==='browse'&&a.slot?.show6){
       const o=a.slot.show6
       const shelf=arc(Math.atan2(o.x-a.rx,o.z-a.ry)-a.ra)
       if(shelf*facing>0)turn=clamp(.72*facing+.28*shelf,-.43,.43)
       mark=o.index+1;kind='display'
     }else kind=near>.1?'bend':'path'
     d=lerp(d,turn*near,clear)
     e=lerp(e,.108-.07*near,clear*.75)
   }
 }
 const filter=(q,r,w,v)=>q+clamp((r-q)*(1-Math.exp(-dt*w)),-v*dt,v*dt)
 g.kind=kind;g.target=mark;g.desired=d
 g.aim=filter(g.aim,clamp(d,-.56,.56),12.4,2.55)
 g.pitch=filter(g.pitch,e,8.25,1.2)
 g.shoulder=filter(g.shoulder,bias+clamp(d,-.47,.47)*(walking?(kind==='bend'?.045:.19):.29),5.4,.75)
 return g
}

// A common clock is essential. Scene cuts, repeated frames and delayed cameras
// must find the same answer as a camera that watched the entire transaction.
function beat6(a,t){
 const k=a.state,life=a.due-t,age=Math.max(0,t-a.since),key=Math.round(a.since*8)
 let mode=a.pose
 if(k!=='chat')a.speech6=null
 if(k!=='eat')a.mouth6=null
 if(k!=='look')a.look6=null
 if(k==='eat'){
    let e=a.mouth6
    if(!e||e.key!==key){
      const ahead=a.since<0?1.5*sense6(a,key,71):0
      a.mouth6=e={key,index:0,start:1.65+1.9*sense6(a,key,63)-ahead,factor:.9+.22*sense6(a,0,69)}
    }
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++}
        const j=e.index+key
        const rest=(e.index%3===Math.floor(3*sense6(a,key,72)))
        const interval=rest?8.7+3.25*sense6(a,j,65):3.57+1.96*sense6(a,j,66)
        e.next=e.start+interval*e.factor
        e.duration=2.26+.60*sense6(a,j,68)
        e.sip=(e.index+Math.floor(sense6(a,key,70)*4))%4===3
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.duration)
    e.lift=ease4((u-.129)/.291)*ease4((.925-u)/.323)*ease4((life-2.13)/.61)
    e.scoop=ease4(u/.094)*ease4((.273-u)/.137)
    e.rest=u>=.988||u<.045
    a.gesture=u
    return e.sip?16:18
 }
 if(k==='chat'){
    let list=a.pair?.list||[a],primary=list[0]||a,side=list[1]===a?1:0
    let e=a.speech6
    if(!e||e.key!==key)a.speech6=e={key,start:.09,index:0,talker:+(sense6(primary,key,88)<.5)}
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++;e.talker^=1}
        const j=key+e.index
        const long=sense6(primary,j,91)
        e.length=1.26+2.53*long*long
        e.gap=.205+.461*sense6(primary,j,87)
        e.next=e.start+e.length+e.gap
        e.offset=.06+.24*sense6(a,j,93)
        e.gain=.077+.091*sense6(a,j,95)
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.length),answer=e.talker===side
    const bye=life<.73,turn=answer&&age>=e.start&&u<1&&!bye
    e.away=!bye&&((answer&&u>.25+e.offset&&u<.61+e.offset)||(!answer&&u>.44-e.offset&&u<.71-e.offset))
    e.nod=bye?.139*Math.sin(PI*ease4(life/.73)):!answer?e.gain*ease4((u-.7)/.22)*ease4((e.next-age)/.34):.03*Math.sin(TAU*u)
    e.bye=bye?ease4(life/.19)*ease4((.73-life)/.19):0
    e.lift=turn?ease4(u/.22)*ease4((1-u)/.32):0
    e.intensity=.5+.5*Math.sin((1.35+.35*e.gain)*TAU*u+.3)
    a.gesture=u
    return turn||e.bye>.2&&side===0?15:10
 }
 if(k==='look'&&a.touch7)return 10
 if(k==='look'){
   let o=a.look6
   if(!o||o.key!==key){
      const span=a.due-a.since
      let start=Math.min(span*.4,.68+.84*sense6(a,key,111))
      a.look6=o={key,start,end:Math.min(span-.32,start+1.5+1.47*sense6(a,key,113)),take:sense6(a,key,115)>.15}
   }
   a.gesture=clamp((age-o.start)/(o.end-o.start))
   return o.take&&age>o.start&&age<o.end?22:19
 }
 if(k==='consult')return 11
 return mode
}
