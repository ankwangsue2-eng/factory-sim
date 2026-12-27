/* ANS_courtrain38_B · ci/30 982b4c6d · Weather35 */
;(function linkPeople(G){
'use strict'
const CR=G.CourtRain38,{hypot,abs,min,max,atan2,PI}=Math
function link(ctx){
 if(!CR?.enabled?.())return
 const {frames,go,stop,book,release,leaveChair,active}=ctx,sim=CR.sim
 const handlers=[]
 for(const f of Object.values(frames)){
  const n=parseInt(f.key);if(!(n>=4&&n<=11)||f.p.closed36)continue
  const outside=v=>n===8?v.out8||sim.outside(8,v.q[0]-260,18-v.q[1])&&v.q[1]>=-44:
   n===9?sim.map.at9(v.q[0]-260,18-v.q[1]):n===4?sim.outside(n,v.q[0]-260,18-v.q[1]):false
  const open=f.rests.filter(outside),pool=f.rests.filter(v=>!outside(v)&&!v.hall&&!v.blockedExit29)
  const rain=()=>sim.status.phase!=='맑음'
  const used=new Set,workers=new Set,locked=new Set
  const log=f.court38={total:open.length,divert:0,inside:0,back:0,wait:0,retry:0,clean:0,working:0}
  let was=rain(),off=false,cleared=0
  for(const v of open)v.courtBusy38=was
  function inward(a,o){
   const sign=o.q[0]<300?-1:1
   const ref=n===8?[300+sign*8.5,-45.85]:n===9?[300+sign*21,-8.4]:[300+sign*21,1]
   const cost=q=>hypot(q[0]-ref[0],q[1]-ref[1])
   const room=q=>n===8?((q[0]-300)*sign>7.85&&q[1]<-44):n===9?((q[0]-300)*sign>20.5):!sim.outside(n,q[0]-260,18-q[1])
   const allowed=q=>(!f.nav.part||f.nav.same(a.x,a.y,q))
   const free=b=>allowed(b.q)&&(!b.only||b.only===ctx.sexOf(a))&&b!==a.court38?.exclude&&!b.owner&&!b.courtBusy38&&room(b.q)&&!f.nav.near(b.q[0],b.q[1],a,.54)
   const first=pool.filter(free).sort((u,v)=>cost(u.q)-cost(v.q))[0]
   if(first&&!sim.options.full)return first
   const w=f.p.walk.filter(q=>!q.owner&&allowed(q)&&room(q)&&!f.nav.near(q[0],q[1],a,.61)).sort((a,b)=>cost(a)-cost(b))[0]
   if(w)return w
   let p=null,d=Infinity
   for(let i=0;i<f.nav.N;i++){
    const q=[f.nav.X[i],f.nav.Y[i],sign<0?PI/2:-PI/2,-1],r=cost(q)
    if(r>1&&r<d&&allowed(q)&&room(q)&&!f.nav.near(q[0],q[1],a,.6)&&!active.some(b=>b.f===f&&b.goal&&hypot(b.goal[0]-q[0],b.goal[1]-q[1])<.7)){p=q;d=r}
   }
   return p
  }
  function send(a,out){
   const m=a.court38
   const v=out?m.source:inward(a,m.source)
   if(!v){m.next=ctx.time+.8;stop(a,'rest',10);m.stage='waiting';return}
   leaveChair(a);release(a);book(a,v)
   m.stage=out?'back':'in';m.depart=ctx.time
   const q=v.q||v
   go(a,q[3]>=0?'toBench':'stroll',q,a.hasBag?21:10)
  }
  function enter(a,v){
   if(a.court38||a.party29||a.fam6||a.wc33||a.ride6||a.hand7)return
   a.court38={source:v,stage:'rise',next:ctx.time+.55+(a.id%6)*.14,at:ctx.time}
   used.add(a);log.divert++;a.scenePlan=null;a.follows=false;a.showEnd=0;a.play6=null
   leaveChair(a);release(a);stop(a,'rest',10)
  }
  function finish(a){
   const m=a.court38
   if(m)m.source.courtBusy38=was
   delete a.court38;used.delete(a)
  }
  function arrive(a,k){
   if(a.f!==f)return false
   if(a.courtWork38)return workArrive(a)
   const m=a.court38
   if(!m)return false
   if(m.stage==='in'){
    const sit=a.slot?.q?.[3]>=0
    stop(a,sit?'sit':'rest',sit?11:10);if(!sit)log.wait++
    m.stage='inside';m.shelter=ctx.time;log.inside++;return true
   }
   if(m.stage==='back'){
    stop(a,'sit',11,44+(a.id%11)*2);log.back++;finish(a);return true
   }
   return false
  }
  // 같은 좌석을 우선한다. 입구가 막힌 채 경로 재탐색이 반복되면 같은 쪽의 빈 의자로 다시 걷는다.
  function rebook(a,m){
   const q=m.source.q
   const available=v=>v!==m.source&&!v.owner&&!v.courtBusy38&&!v.blockedExit29&&!m.misses?.has(v)&&
    (!v.only||v.only===ctx.sexOf(a))&&(!f.nav.part||f.nav.same(a.x,a.y,v.q))&&!f.nav.near(v.q[0],v.q[1],a,.56)
   const score=v=>hypot(q[0]-v.q[0],q[1]-v.q[1])+(n===8&&(q[0]-300)*(v.q[0]-300)<0?40:0)
   const next=open.filter(available).sort((x,y)=>score(x)-score(y))[0]
   if(!next)return false
   ;(m.misses??=new Set).add(m.source)
   m.source.courtBusy38=was
   m.source=next;next.courtBusy38=true
   log.alternate=(log.alternate||0)+1
   send(a,true)
   return true
  }
  function retry(a){
   if(a.f!==f)return false
   if(a.courtWork38)return workRetry(a)
   const m=a.court38
   if(!m)return false
   log.retry++
   if(m.stage==='back'&&ctx.time-m.depart>28&&hypot(a.x-m.source.q[0],a.y-m.source.q[1])<3&&rebook(a,m))return true
   if(m.stage==='in'&&ctx.time-m.depart>14){m.exclude=a.slot;send(a,false)}
   else if(a.goal){a.blocked=a.frozen=0;a.via=null;a.field=null;a.best=Infinity}
   return true
  }
  function tick(){
   const st=sim.status,wet=rain()
   if(ctx.closing(f)){
    for(const a of used){if(a.court38?.stage==='inside'||!a.goal)a.due=ctx.time+.1;finish(a)}
    for(const a of workers)endWork(a)
    jobs=[];shift='';for(const e of wing)e.controlled=false
    if(!off)for(const v of open)v.courtBusy38=true
    off=true;return
   }
   if(off||wet!==was){
    off=false;was=wet;if(!wet)cleared=ctx.time
    for(const v of open)v.courtBusy38=wet
   }
   if(!wet&&n===8&&(used.size||jobs.length||workers.size||locked.size)){
   locked.clear();for(const a of used)locked.add(a.court38?.source)
   for(const v of open){
    const busy=wing.some(e=>e.controlled&&e.progress>.01&&hypot(e.x+260-v.q[0],18-e.y-v.q[1])<1.25)
    v.courtBusy38=busy||locked.has(v)
   }}
   if(wet)for(const v of open){
    const a=v.owner
    if(a&&a.f===f&&a.slot===v&&['sit','toBench'].includes(a.state))enter(a,v)
   }
   for(const a of used){
    const m=a.court38
    if(a.f!==f||a.wc33||a.ride6||a.state==='gate'){finish(a);continue}
    m.source.courtBusy38=true
    if(m.stage==='rise'&&ctx.time>=m.next||m.stage==='waiting'&&ctx.time>=m.next||wet&&m.stage==='back')send(a,false)
    else if(!wet&&m.stage==='inside'&&(!wing.length||!workers.size&&!jobs.length||ctx.time-cleared>65&&wing.every(e=>!e.controlled||!e.progress))&&ctx.time>=max(cleared+(a.id%7)*.52,m.shelter+1.4))send(a,true)
   }
   workTick(st)
  }
  let shift='',jobs=[],atWet=false
  function node(x,y){
   let pick=-1,d=3
   for(let i=0;i<f.nav.N;i++){
    const dx=f.nav.X[i]-260-x,dz=f.nav.Y[i]-18+y,r=dx*dx+dz*dz
    if(r<d&&f.nav.free(f.nav.X[i],f.nav.Y[i],.268)){pick=i;d=r}
   }
   return pick<0?null:[f.nav.X[pick],f.nav.Y[pick],0,-1]
  }
  const wing=n===8?sim.sites.filter(e=>e.f===8&&e.kind!=='bistro'):[]
  const plan=new Map()
  for(let side of [-1,1]){
   const path=[]
   if(n===8)for(const e of wing.filter(e=>e.s===side).sort((a,b)=>b.y-a.y||a.x-b.x)){
    let q=node(e.kind==='lounge'?(e.s<0?31.75:48.25)+(e.x<(e.s<0?31.75:48.25)?-.37:.37):e.kind==='sofa'?47.46:e.x+(e.x<32?.71:-.71),e.y)
    if(q){q[2]=atan2(e.x+260-q[0],18-e.y-q[1]);path.push({q,e})}
   }
   if(!path.length){
    const d=sim.map.doors.find(d=>d.f===n&&(n>=8?d.id==='arch'+n+'/'+side:n===4?d.id==='yard17/'+side:d.id==='rear'+n))
    if(d){const q=node(d.x+d.nx*.92+(n<8?side*.88:0),d.y+d.ny*.97)
     if(q){q[2]=atan2(d.x+260-q[0],18-d.y-q[1]);path.push({q})}}
   }
   if(path.length)plan.set(side,path)
  }
  function workArrive(a){
   const w=a.courtWork38
   if(w.phase!=='walk')return false
   w.phase='service';w.at=ctx.time;w.until=ctx.time+(w.e?(w.e.kind==='lounge'?(w.close?1.55:2.8):(w.close?3.86:5.4)):3.2)
   stop(a,'idle',10);log.working++
   return true
  }
  function endWork(a){
   if(!a.courtWork38)return
   const w=a.courtWork38
   if(w.e)w.e.worker=null
   workers.delete(a);delete a.courtWork38
   if(a.f===f&&!a.wc33){release(a);ctx.walk(a)}
  }
  function next(a){
   const w=a.courtWork38,j=w.path[w.i++]
   if(!j){endWork(a);return}
   w.e=j.e;w.q=j.q;w.phase='walk';w.at=ctx.time;w.u=0
   if(j.e){j.e.worker=a;j.e.controlled=true;j.e.progress??=j.e.take*7.2}
   go(a,'stroll',j.q)
  }
  function workRetry(a){
   const w=a.courtWork38
   if(ctx.time-w.at<64){a.blocked=a.frozen=0;a.best=Infinity;a.field=null;a.via=null;return true}
   if(w.e){w.e.worker=null;w.e.controlled=false}
   log.skipped=(log.skipped||0)+1;next(a);return true
  }
  function workTick(st){
   const wet=st.rain||st.winter,kind=wet?(st.winter?'snow':'rain'):'clear'
   if(!shift&&!wet){shift=kind;return}
   if(shift!==kind){
    const change=atWet!==wet
    atWet=wet;shift=kind
    for(const a of workers)endWork(a)
    jobs=[]
    for(const [side,path] of plan)jobs.push({side,path,i:0,close:wet,kind})
    for(const e of wing){
     e.controlled=jobs.some(w=>w.path.some(v=>v.e===e))
     e.progress??=change&&wet?0:e.take*7.2
    }
   }
   for(let i=jobs.length-1;i>=0;i--){
    const w=jobs[i],q=w.path[0].q
    const distance=a=>hypot(a.x-q[0],a.y-q[1])+(a.kind6==='미화'?0:5)
    const a=active.filter(a=>a.f===f&&a.role==='patrol'&&(a.kind6==='미화'||a.assistant)&&!a.wc33&&!a.courtWork38&&!a.hand7&&!a.way7&&!a.cart7&&!a.court38&&['stroll','look','rest','browse','idle'].includes(a.state)).sort((a,b)=>distance(a)-distance(b))[0]
    if(!a)continue
    a.scenePlan=null;a.follows=false;a.play6=null;ctx.untouch(a);leaveChair(a);release(a)
    workers.add(a);a.courtWork38=w;jobs.splice(i,1);next(a)
   }
   for(const a of workers){
    const w=a.courtWork38
    if(a.f!==f||a.wc33){endWork(a);continue}
    if(w.phase==='walk')continue
    w.u=min(1,(ctx.time-w.at)/(w.until-w.at))
    if(w.e){
     const e=w.e
     const near=active.some(v=>v.f===f&&v.role==='guest'&&v.court38&&hypot(v.x-260-e.x,18-v.y-e.y)<1.18)
     if(w.close&&near&&w.u>.55&&ctx.time-w.at<10){w.until+=.125;continue}
     e.progress=w.close?max(e.progress,7.2*w.u):min(e.progress,7.2*(1-CR.step(w.u,.32,1)))
    }
    if(ctx.time>=w.until){
     log.clean++;if(w.e){w.e.progress=w.close?7.2:0;w.e.worker=null}
     next(a)
    }
   }
  }
  handlers.push({arrive,tick,retry})
 }
 if(!handlers.length)return
 return {tick(){for(const h of handlers)h.tick()},arrive(a,k){return handlers.some(h=>h.arrive(a,k))},retry(a){return handlers.some(h=>h.retry(a))}}
}
CR.link=link
})(globalThis)
