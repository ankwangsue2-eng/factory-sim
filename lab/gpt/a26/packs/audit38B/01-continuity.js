/* Keep only simulation records in memory after a floor closes.
   Identity36 remains the authority whenever the day controller is running. */
;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B
if(!C)return
const {abs,hypot,sin,cos,min,max,atan2}=Math
const fallback39=B.park,restore39=B.restore,history=C.events=[]
C.log=(type,data)=>{if(history.length>=768)history.splice(0,128);history.push({type,m:A.now,...data})}
C.memo={
 take(){return null},
 park(k,r){r.rr?.dispose?.();return true},
 bridge(k){
  const c={k,can:s=>!c.view||c.view.can(s),actions:{start:(...p)=>c.play?.start(...p)},
   moved:(s,w,q)=>{c.store?.X.moved(s,w,q);c.view?.move(s,w,q)},
   lift:{call:id=>c.open?.call(id),open:id=>c.open?.open(id)||0}}
  return c
 },
 pickList(){},attachBatch(){},revive(k,sim,c){c.paused=false},side(){},elapsed(k,sim,dt){sim.advance(dt,k)}
}
C.resetters=[()=>{B.stays.clear();history.length=0}]
B.wrap(A,'seek',(old,t,reset=true)=>{if(reset)for(const dispose of C.resetters)dispose();return old(t,reset)})
// The fallback stores only Audit37's walking records. Identity36 manages its own ledger.
B.park=(k,v)=>{if(v?.sim){C.log('park',{k,count:v.sim.roster.length,at:v.sim.clock});if(!B.identity())fallback39?.(k,v)}}
B.restore=(f,pool)=>{if(!B.identity())restore39?.(f,pool)}
C.clamp=(t,l=0,h=1)=>min(h,max(l,t))
C.ease=t=>{t=C.clamp(t);return t*t*(3-2*t)}
C.mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))
C.local=(a,[x,y,z])=>[(cos(a.ra)*(x-a.rx)-sin(a.ra)*(z-a.ry))/a.stature,y/a.stature,(sin(a.ra)*(x-a.rx)+cos(a.ra)*(z-a.ry))/a.stature]
C.world=(a,[x,y,z])=>[a.rx+a.stature*(x*cos(a.ra)+z*sin(a.ra)),y*a.stature,a.ry+a.stature*(z*cos(a.ra)-x*sin(a.ra))]
C.near=(f,x,z,limit=7,r=.33,box=null)=>{
 const n=f.nav
 let d=limit,q=null
 for(let i=0;i<n.N;i++){
  const u=n.X[i],v=n.Y[i]
  if(abs(u-x)>=d||abs(v-z)>=d||box&&(u<box[0]||v<box[1]||u>box[2]||v>box[3]))continue
  const l=hypot(u-x,v-z)
  if(l<d&&n.deg[i]>=2&&n.free(u,v,r)){q=[u,v,atan2(x-u,z-v),-1];d=l}
 }
 return q
}
C.path=(n,x,z,u,v,r=.26)=>{
 const i=n.nearest(x,z,1),j=n.nearest(u,v,1)
 if(i<0||j<0)return
 const q=new Int32Array(n.N),back=new Int32Array(n.N).fill(-1)
 let l=0,h=1;q[0]=i;back[i]=i
 while(l<h&&back[j]<0){
  const k=q[l++]
  for(let p=k*8;p<k*8+n.deg[k];p++){
   const b=n.links[p]
   if(b>=0&&back[b]<0&&n.line(n.X[k],n.Y[k],n.X[b],n.Y[b],r)){back[b]=k;q[h++]=b}
  }
 }
 if(back[j]<0)return
 const arr=[]
 for(let k=j;;k=back[k]){arr.push([n.X[k],n.Y[k]]);if(k===i)break}
 return arr.reverse()
}
C.focus=(actor,others,objects=[],width=3)=>{
 const T=G.THREE,a=actor,b=others?.[0],g=G.PEOPLE_FLOOR?.[a.f.key]?.ground||0
 const Y=g+1.1,x=(a.rx+(b?.rx??a.rx))*.5,z=(a.ry+(b?.ry??a.ry))*.5
 const subjects=[a,...(others||[])],points=subjects.flatMap(o=>[.91,1.46].map(h=>new T.Vector3(o.rx,g+h,o.ry)))
 let best,loss=Infinity
 for(const diff of [1.42,-1.42,.92,-.92,1.97,-1.97,.44,-.44,2.44,-2.44,0,Math.PI])for(const tilt of [.36,.58,.83,1.05]){
  let score=tilt,angle=a.ra+diff,v=new T.Vector3(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt))
  for(const p of points){
   const ray=new T.Raycaster(p,v,.095,40)
   if(ray.intersectObjects(objects,true).some(h=>{
    let o=h.object
    if((o.material?.opacity??1)<.52)return false
    for(;o;o=o.parent)if(!o.visible)return false
    return true
   }))score+=50
   for(const o of B.sim()?.active||[])if(o.f===a.f&&!subjects.includes(o)&&ray.ray.distanceToPoint(new T.Vector3(o.rx,Y,o.ry))<.31)score+=1
  }
  if(score<loss){loss=score;best=[x,Y,z,angle,tilt,width]}
 }
 return loss>=50?null:best
}
B.camera=(a,objects,w=3)=>C.focus(a,a.staff38?[a.staff38]:[],objects,w)
C.observe=(mode,key=B.sim()?.active?.[0]?.f?.key)=>{
 const sim=B.sim()
 if(!sim)return
 return sim.active.find(a=>a.f?.key===key&&Number.isFinite(a.rx)&&
   (mode==='lift'?a.ride6||a.lift6||/^lift(In|Wait|Out)/.test(a.state):
    mode==='sit'?a.sit4>.9&&a.chair>=0:mode==='order'?a.state==='order'&&a.s?.cash:a.state===mode))
}
C.timed=(a,k,t,dt,staff)=>{
 if(!a.f)return
 a.staff38=staff||null
 if(staff)staff.staff38=a
 if(k==='serve'||k==='clean')a.work38=null
 if(!staff||!['bag','pickup','pay'].includes(k))return
 const dish=a.meal6,waiting=k==='pickup'&&dish&&!dish.t1&&dish.loc!=='hand'
 const parcel={id:B.key(a),item:dish?.dish||a.new6?.kind||a.s?.id||k,at:t,kind:k,done:!waiting}
 a.handOff38=staff.handOff38=parcel
 if(waiting){a.pose=staff.pose=10;a.target=staff.target=null}
 C.log(waiting?'wait':'ready',parcel)
}
C.release=(a,b,m,t,pass)=>{
 a.pose=20;b.pose=12
 const h=a.handOff38
 if(h){h.at=t;h.done=true;h.item=m.dish;C.log('ready',h)}
 a.target=b.target=B.exchange(a,b,'pickup',pass.slice())
}
})(globalThis)
