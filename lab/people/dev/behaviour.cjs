// Re-solve the visible-floor population, downsample the measured bone axes to 10 Hz.
// Only numerical data read from pose matrices and real simulation events drive the scores.
const fs=require('fs'),[ver='6',sec='90',fps='30']=process.argv.slice(2)
const m=require('./load.cjs')(ver),D=180/Math.PI,ang=x=>m.arc(x)*D,A=Math.abs,mean=x=>x.length?x.reduce((p,q)=>p+q,0)/x.length:0
function stat(x){const n=mean(x),s=Math.sqrt(mean(x.map(z=>(z-n)**2)));return {n:x.length,mean:n,cv:100*s/(n||1),p50:x.slice().sort((a,b)=>a-b)[Math.floor(x.length/2)],min:Math.min(...x),max:Math.max(...x)}}
let result={ver,sec,fps},pass=[],bites=[],byPerson=[],cardinal={},partners=[],shifts=0,wait=0,sizes={},lead=[],allLead=[],headCorr=[],bags=0,lost=0,peak=[],timing=[],turns=[],stops=[],totals=0,faster=0,kinds={},waitingStyles={},changes=[],talkTime=[],gapTime=[],seenTurns=new Set(),late=[],response=[],swings=[],wakes=[],idle=[]
const shots=JSON.parse(fs.readFileSync('dev/shots.json')),examples=[]
function corr(x,y){let a=mean(x),b=mean(y),z=0,g=0,h=0;for(let k=0;k<x.length;k++){let u=x[k]-a,v=y[k]-b;z+=u*v;g+=u*u;h+=v*v}return z/(Math.sqrt(g*h)||1)}
for(let floor of ['1F','B1']){
 const s=m.build(),f=s.frames[floor],solve=m.createRig(),o=new Float32Array(m.ROW),st=new Float32Array(20)
 sizes[floor]=[f.sights6?.targets.length||0,f.visits.filter(v=>v.show6).length,f.visits.length]
 const yaw=j=>Math.atan2(o[12*j+2],o[12*j+10])
 const cache=new Map(),seen=new Map(),track=new Map()
 for(let i=0;i<sec*fps;i++){
  s.advance(1/fps,floor)
  const t=s.clock
  for(const a of s.active){
   if(a.f!==f)continue
   solve(a,t,o,0,st)
   if(i%(fps/10))continue
   const prev=cache.get(a.id),b=prev?.i===i-fps/10?prev:{x:[],turn:0}
   const state=a.state,ra=a.ra,head=ang(yaw(2)-ra),chest=ang(yaw(1)-ra),pitch=Math.asin(o[18]/a.stature)*-D
   // Common detector uses v5's unchanged locomotion signal on both builds.
   // Arm/torso easing in v6 must not delete approaches from the denominator.
   const run=a.motion4.run,walk=run*run*(3-2*run)
   const g=a.motion4?.attention,kind=g?.kind||'v5' 
   kinds[kind]=(kinds[kind]||0)+1
   if(shots.some(x=>x.ids.includes(a.id)&&A(x.at-t)<1.4)&&i%(fps/5)===0)examples.push([a.id,t,state,kind,head,chest,g?.target,pitch,a.gesture])
   if(state!==b.state||b.start!==a.since){
     if(b.pk!=null)peak.push(b.pk)
     b.pk=null;b.state=state;b.start=a.since;b.lastBite=null;b.up=false;b.present=false
     b.talk=false;b.lastT=null;b.since=t;b.gesture=null;b.gaze=0;b.side=0
   }
   if(a.role!=='guest'&&a.target)b.pk=Math.max(b.pk||0,pitch)
   const waiting=['line','bell','waitPair','ready','seatWait','rackWait'].includes(state)
   if((state==='eat'||state==='chat'||waiting)&&t-b.since>.55&&a.due-t>1.9&&walk<.025){
     const q=state==='eat'?'meal':state==='chat'?'chat':'wait',axis=A(ang(yaw(1)*4))*.25
     ;(cardinal[q]??=[]).push(+(axis<=3))
     if(waiting){
       const dress=a.waitPose6??'base'
       waitingStyles[dress]=(waitingStyles[dress]||0)+1
       wait+=.1
       let lat=((o[3]-a.rx)*Math.cos(ra)-(o[11]-a.ry)*Math.sin(ra))/a.stature
       let sign=lat>.015?1:lat<-.015?-1:0
       if(sign){if(b.side&&b.side!==sign)shifts++;b.side=sign}
     }
   }
   if(state==='chat'&&a.pair?.list.length===2&&t-b.since>.35){
     const speaker=a.speech6
     if(speaker&&speaker.talker===+!!(a.pair.list[1]===a)){
       const turnid=[a.id,a.since,speaker.index].join('_')
       if(!seenTurns.has(turnid)&&a.since+speaker.next<a.due-.73){
          seenTurns.add(turnid);talkTime.push(speaker.length);gapTime.push(speaker.gap)
       }
     }
     let p=a.pair.list.find(z=>z!==a)
     partners.push(+(A(ang(yaw(2)-Math.atan2(p.rx-a.rx,p.ry-a.ry)))<10))
     if(a.pose===15&&!b.talk){if(b.lastT&&a.due-t>1)timing.push(t-b.lastT);b.lastT=t}
     b.talk=a.pose===15
   }
   if(a.hasBag&&state==='look'){
     bags++
     if(st[18]<256&&Math.floor(st[18]*.5)%8!==2)lost++
   }
   if(state==='eat'&&a.sit4>.95&&a.due-t>1.6){
     const lift=(Math.max(o[14*12+7],o[11*12+7])-o[7])/a.stature
     if(lift>.44&&!b.up){
       if(b.lastBite!=null){const span=t-b.lastBite;bites.push(span);(byPerson[a.id]??=[]).push(span)}
       b.lastBite=t;b.up=true
     }
     if(lift<.35)b.up=false
   }
   const hist=b.x
   hist.push({i,t,ra,head,chest,walk,x:a.rx,y:a.ry,g:a.goal?.slice(0,3),state,kind})
   if(hist.length>26)hist.shift()
   if(b.v0!=null&&b.v0<=.1&&a.walk>.1)b.go=t
   if(b.v0!=null&&b.v0>=.9&&a.walk<.9)b.slow=t
   if(b.go!=null&&a.walk>=.9){turns.push(t-b.go);b.go=null}
   if(b.slow!=null&&a.walk<=.1){stops.push(t-b.slow);b.slow=null}
   if(a.walk<=.1)b.go=null
   if(a.walk>=.9)b.slow=null
   b.v0=a.walk
   if(walk>.75){
     const k=f.nav.bin(a.x,a.y),si=Math.sin(ra),co=Math.cos(ra)
     for(let j=k-270;j<=k+270;j+=90)for(let k2=j-3;k2<=j+3;k2++){
      for(let p of f.nav.bins[k2]||[]){
        if(p===a||p.motion4?.run<.674||Math.cos(p.ra-ra)>-.7)continue
        const x=p.rx-a.rx,y=p.ry-a.ry,u=x*si+y*co,v=x*co-y*si
        if(u<.50||u>2.7||A(v)<.33||A(v)>1.18)continue
        const key=a.id*500+p.id,theta=Math.atan2(v,u)*D
        if(!f.nav.line(a.x,a.y,p.x,p.y,.025))continue
        let item=seen.get(key)
        if(!item||t-item.last>1.45)seen.set(key,item={first:t,sgn:Math.sign(v),hits:0,observed:0})
        item.last=t;item.observed++
        if(head*Math.sign(v)>=8&&A(theta-head)<A(theta)-5)item.hits++
        if(item.observed===4)pass.push(item)
      }
     }
   }
   if(hist.length===26){
     const p=hist[14],before=hist[13],out=hist[22],delta=ang(out.ra-p.ra)
     const pre=hist.slice(5,15)
     if(A(delta)>36&&A(delta)<140&&p.walk>.64&&pre.every(u=>A(ang(p.ra-u.ra))<12)&&t-b.turn>1.25&&A(ang(before.ra-p.ra))<=6&&A(ang(hist[16].ra-p.ra))>=12){
       const dir=Math.sign(delta),window=hist.slice(2,15),q=window.find((h,z)=>z<window.length-1&&h.head*dir>7.8&&window[z+1].head*dir>7.8)
       let n=q?Math.round((p.t-q.t)*10)/10:0
       allLead.push(n);b.turn=t
       if(p.g&&Math.hypot(p.g[0]-p.x,p.g[1]-p.y)<.48&&Math.sign(ang(p.g[2]-p.ra))===dir&&A(ang(p.g[2]-p.ra))>36){
         lead.push(n);if(n<.3)late.push([a.id,p.t,p.state,delta,pre.map(h=>h.head|0)])
       }
     }
   }
   let m=track.get(a.id)
   if(!m)track.set(a.id,m=[])
   m.push([i,head,state])
   b.i=i;cache.set(a.id,b)
  }
 }
 for(const rows of track.values()){
  let x=[],y=[]
  for(let j=84;j<rows.length;j++){
   let a=rows[j-84],b=rows[j]
   if((b[0]-a[0])!==8.4*fps||a[2]!==b[2])continue
   x.push(a[1]);y.push(b[1])
  }
  if(x.length>=100)headCorr.push(corr(x,y))
 }
}
const ready=byPerson.filter(x=>x?.length>=4),pct=q=>100*mean(q)
Object.assign(result,{sizes,kinds,waitingStyles,talkTime:stat(talkTime),gapTime:stat(gapTime),passers:pass.length,passPct:pct(pass.map(v=>+(v.hits>=2))),predictable:stat(lead),predictableRate:pct(lead.map(x=>+(x>=.3&&x<=.9))),anyTurn:stat(allLead),anyTurnPct:pct(allLead.map(x=>+(x>=.3&&x<=.9))),headCorr:stat(headCorr),meal:stat(bites),personalCV:stat(ready.map(v=>stat(v).cv)),chat:stat(timing),partner:pct(partners),partnerN:partners.length,cardinal:Object.fromEntries(Object.entries(cardinal).map(([k,v])=>[k,pct(v)])),shifts,wait,perMinute:shifts*60/wait,bags,lost,gaitUp:stat(turns),gaitDown:stat(stops),staff:stat(peak),staffOK:pct(peak.map(x=>+(x>=10&&x<=18))),late:late.slice(0,10),examples})
const save=(k,v)=>typeof v==='number'?+v.toFixed(4):v
fs.writeFileSync('qa/behaviour-'+ver+'.json',JSON.stringify(result,save,1))
delete result.late;delete result.examples
console.log(JSON.stringify(result,save))
