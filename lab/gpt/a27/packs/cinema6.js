/* AN'S · 가운데 마당과 극장 · +X 동쪽, +Y 북쪽, h 위. 게임 좌표로는 (260+x,h,18-y).
   출입부터 퇴장까지 이어진 길만 사용한다. time은 누적 초, 장면을 바꿔도 공용이다. */
;(function(G){
'use strict'
const {PI,sin,cos,atan2,sqrt,hypot,abs,min,max,floor}=Math,TAU=PI*2
const clip=x=>min(1,max(0,x)),ease=x=>(x=clip(x),x*x*(3-2*x)),rnd=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const lerp=(x,y,u)=>x+(y-x)*u,angle=(x,y,u)=>x+atan2(sin(y-x),cos(y-x))*u
const at=(s,t,i)=>lerp(s.p[i],s.q[i],clip((t-s.a)/(s.b-s.a)))
const pos=(s,t)=>[at(s,t,0),at(s,t,1),at(s,t,2)]
const dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
const heading=(p,q)=>atan2(q[0]-p[0],p[1]-q[1]), N=PI,E=PI/2,W=-PI/2,S=0
class Route {
 constructor(id,role,p,group=0){this.id=id;this.role=role;this.group=group;this.start=this.p=p;this.t=0;this.steps=[];this.item='';this.v=1.25;this.yaw=N;this.code='';this.spawn='staff';this.exit='staff'}
 line(q,dt,action,yaw,tag){
  if(!(dt>1e-6&&[...q,yaw,dt].every(Number.isFinite)))throw Error('bad step '+this.id+' '+action+' '+q)
  this.steps.push({a:this.t,b:this.t+dt,p:this.p,q,yaw,k:action,prop:this.item,tag:tag||this.code,walk:dist(q,this.p)/dt})
  this.t+=dt;this.p=q;this.yaw=yaw;return this
 }
 go(x,y,h=this.p[2],k='walk',v=this.v,yaw=null,tag){
  const q=[x,y,h],l=dist(this.p,q)
  return l<.00001?this:this.line(q,l/v,k,yaw??heading(this.p,q),tag)
 }
 via(...points){for(const q of points)this.go(...q);return this}
 stay(t,k='wait',a=this.yaw,tag){return this.line(this.p,t,k,a,tag)}
 pick(k){this.item=k;return this}
 mark(k){this.code=k;return this}
 sit(x,y,h,face,height,k='sit'){
  this.cushion=height;return this.go(x,y,h,k,.65,face)
 }
 stamp(){
  let length=0
  for(const s of this.steps){
   s.pace=length;s.seat=this.seatH||.45
   length+=s.k==='ride'?0:dist(s.p,s.q)
  }
  return this
 }
}
// Exact minimum planar separation of two linear trajectories over their common time.
// Intersect the height interval first, so the same x,y on another storey is not a collision.
function closest(a,b,ta=0,tb=0){
 let l=max(a.a+ta,b.a+tb),r=min(a.b+ta,b.b+tb);if(r<=l)return Infinity
 const diff=(i,t)=>at(a,t-ta,i)-at(b,t-tb,i)
 let h=diff(2,l),j=diff(2,r)
 if(min(h,j)>1.79||max(h,j)<-1.79)return Infinity
 const t=l,d=r-l
 if(abs(h)>1.79)l=t+d*(Math.sign(h)*1.79-h)/(j-h)
 if(abs(j)>1.79)r=t+d*(Math.sign(j)*1.79-h)/(j-h)
 const x=diff(0,l),y=diff(1,l),u=diff(0,r)-x,v=diff(1,r)-y,w=clip(-(x*u+y*v)/(u*u+v*v||1))
 return (x+w*u)**2+(y+w*v)**2
}
function planner(period=600,verified=false){
 const people=[],bins=Array.from({length:period},()=>[]),missing=[],gap=.535
 function hit(q){
  for(let i=floor(q.a);i<q.b;i++)for(const s of bins[(i%period+period)%period])
   if(closest(q,s,0,i-s.bin)<gap*gap)return true
  return false
 }
 function ok(steps){return !steps.some(hit)}
 function add(route,force=false){
  if(verified){people.push(route.stamp());return true}
  if(!force&&!ok(route.steps))return false
  const len=route.steps.length
  for(let n=0;n<len;n++){
   const q=route.steps[n]
   for(let i=floor(q.a);i<q.b;i++)bins[(i%period+period)%period].push({...q,bin:i})
  }
  people.push(route.stamp());return true
 }
 function station(id,role,p,a,group=0){let r=new Route(id,role,p,group).stay(period,'duty',a);if(!add(r))throw Error('staff collision '+id);return r}
 return {period,people,missing,add,ok,station}
}
function shift(list,t){for(const s of list){s.a+=t;s.b+=t}}
function locate(r,t,period){
 const steps=r.steps,t0=steps[0].a
 t=t0+((t-t0)%period+period)%period
 if(t>=steps.at(-1).b)return null
 let lo=0,hi=steps.length-1
 while(lo<hi){const m=(lo+hi)>>1;if(steps[m].b<=t)lo=m+1;else hi=m}
 const q=steps[lo],u=clip((t-q.a)/(q.b-q.a)),[x,y,h]=pos(q,t),prev=steps[lo-1],next=steps[lo+1]
 let yaw=q.yaw
 if(prev&&t-q.a<.15)yaw=angle(q.yaw,prev.yaw,.5*(1-ease((t-q.a)/min(.15,(q.b-q.a)/2))))
 if(next&&q.b-t<.15)yaw=angle(yaw,next.yaw,.5*(1-ease((q.b-t)/min(.15,(q.b-q.a)/2))))
 return {id:r.id,g:r.group,r,t,i:lo,q,u,x,y,h,yaw,k:q.k,item:q.prop,speed:q.walk,walk:q.pace+(t-q.a)*(q.k==='ride'?0:q.walk)}
}
function make(plan,seed,view,init){
 const world={...plan,seed,time:0,view,at(t){let a=[];for(const r of plan.people){let o=locate(r,t-(r.lag||0),plan.period);if(o){init(o,t);a.push(o)}}return a},advance(dt){return this.at(this.time+=max(0,dt))}}
 return world
}

// Drawn anchors are baked from the actual 1F section. Chair IDs are (hall,row,number).
const H={"tills":[{"x":45.9,"y":4.69799,"a":0.15316},{"x":47.05,"y":4.89628,"a":0.18616},{"x":48.2,"y":5.13538,"a":0.22109},{"x":49.35,"y":5.41866,"a":0.25851},{"x":50.5,"y":5.7506,"a":0.29917},{"x":51.65,"y":6.13726,"a":0.34406}],"staff":[[56.34,24.8],[56.34,28.96]],"wait":[[45.52,9.42],[45.52,10.02],[46.1,9.42],[46.1,10.02],[46.68,9.42],[46.68,10.02],[47.26,9.42],[47.26,10.02],[47.84,9.42],[47.84,10.02],[48.42,9.42],[48.42,10.02],[49,9.42],[49,10.02],[51.055,10.35],[51.055,10.95],[51.565,10.35],[51.565,10.95],[52.075,10.35],[52.075,10.95],[52.585,10.35],[52.585,10.95],[49.92,21.3],[49.92,21.9],[49.92,19.3],[49.92,19.9],[49.92,17.3],[49.92,17.9],[50.826,21.364],[50.826,22.236],[50.826,18.964],[50.826,19.836],[50.826,16.564],[50.826,17.436],[50.826,14.164],[50.826,15.036],[50.826,28.964],[50.826,29.836],[50.826,26.964],[50.826,27.836],[50.826,24.964],[50.826,25.836]],"wc":{"num":2,"sex":"F","bounds":[55,11.7,60,18],"entrance":[55,15.1,1.8],"stalls":[[58.34,12.8,59.842,13.83,"W"],[58.34,13.83,59.842,14.86,"W"],[58.34,14.86,59.842,15.89,"W"],[58.34,15.89,59.842,16.92,"W"],[58.34,16.92,59.842,17.95,"W"]],"urinals":[],"islands":[],"privacy":[56.32,13.96,56.48,16.27],"counter":[56.48,13.96,56.794,16.27],"basins":[[56.637,14.36],[56.637,15.12],[56.637,15.88]],"compact1910":true},"esc":[[48.7,25.21,22.77,10.65,8.55,0,7],[50.23,8.55,10.65,22.77,25.21,7,0]],"scan":[[46.36,14.48,0,1.57],[41.97,56.75,0,0],[49.37,15.73,7,-1.57]],"halls":[{"id":1,"base":0,"d":[[46,15.9,0],[22.5,24.7,0]],"bin":[20.255,26.7,0],"first":28.8,"aisle":16.305,"offset":0.689,"rows":[[[1,29.84,19.095,0,1],[1,29.84,19.955,0,2],[1,29.84,20.815,0,3],[1,29.84,21.675,0,4],[1,29.84,22.535,0,5],[1,29.84,23.395,0,6],[1,29.84,24.255,0,7],[1,29.84,25.115,0,8],[1,29.84,25.975,0,9],[1,29.84,26.835,0,10],[1,29.84,27.695,0,11],[1,29.84,28.555,0,12],[1,29.84,29.415,0,13],[1,29.84,30.275,0,14]],[[2,31.34,17.375,0.3,1],[2,31.34,18.235,0.3,2],[2,31.34,19.095,0.3,3],[2,31.34,19.955,0.3,4],[2,31.34,20.815,0.3,5],[2,31.34,21.675,0.3,6],[2,31.34,22.535,0.3,7],[2,31.34,23.395,0.3,8],[2,31.34,24.255,0.3,9],[2,31.34,25.115,0.3,10],[2,31.34,25.975,0.3,11],[2,31.34,26.835,0.3,12],[2,31.34,27.695,0.3,13],[2,31.34,28.555,0.3,14],[2,31.34,29.415,0.3,15],[2,31.34,30.275,0.3,16],[2,31.34,31.135,0.3,17],[2,31.34,31.995,0.3,18]],[[3,32.84,17.375,0.6,1],[3,32.84,18.235,0.6,2],[3,32.84,19.095,0.6,3],[3,32.84,19.955,0.6,4],[3,32.84,20.815,0.6,5],[3,32.84,21.675,0.6,6],[3,32.84,22.535,0.6,7],[3,32.84,23.395,0.6,8],[3,32.84,24.255,0.6,9],[3,32.84,25.115,0.6,10],[3,32.84,25.975,0.6,11],[3,32.84,26.835,0.6,12],[3,32.84,27.695,0.6,13],[3,32.84,28.555,0.6,14],[3,32.84,29.415,0.6,15],[3,32.84,30.275,0.6,16],[3,32.84,31.135,0.6,17],[3,32.84,31.995,0.6,18]],[[4,37.24,17.375,0.9,1],[4,37.24,18.235,0.9,2],[4,37.24,19.095,0.9,3],[4,37.24,19.955,0.9,4],[4,37.24,20.815,0.9,5],[4,37.24,21.675,0.9,6],[4,37.24,22.535,0.9,7],[4,37.24,23.395,0.9,8],[4,37.24,24.255,0.9,9],[4,37.24,25.115,0.9,10],[4,37.24,25.975,0.9,11],[4,37.24,26.835,0.9,12],[4,37.24,27.695,0.9,13],[4,37.24,28.555,0.9,14],[4,37.24,29.415,0.9,15],[4,37.24,30.275,0.9,16],[4,37.24,31.135,0.9,17],[4,37.24,31.995,0.9,18]],[[5,38.74,17.375,1.2,1],[5,38.74,18.235,1.2,2],[5,38.74,19.095,1.2,3],[5,38.74,19.955,1.2,4],[5,38.74,20.815,1.2,5],[5,38.74,21.675,1.2,6],[5,38.74,22.535,1.2,7],[5,38.74,23.395,1.2,8],[5,38.74,24.255,1.2,9],[5,38.74,25.115,1.2,10],[5,38.74,25.975,1.2,11],[5,38.74,26.835,1.2,12],[5,38.74,27.695,1.2,13],[5,38.74,28.555,1.2,14],[5,38.74,29.415,1.2,15],[5,38.74,30.275,1.2,16],[5,38.74,31.135,1.2,17],[5,38.74,31.995,1.2,18]],[[6,40.24,17.375,1.5,1],[6,40.24,18.235,1.5,2],[6,40.24,19.095,1.5,3],[6,40.24,19.955,1.5,4],[6,40.24,20.815,1.5,5],[6,40.24,21.675,1.5,6],[6,40.24,22.535,1.5,7],[6,40.24,23.395,1.5,8],[6,40.24,24.255,1.5,9],[6,40.24,25.115,1.5,10],[6,40.24,25.975,1.5,11],[6,40.24,26.835,1.5,12],[6,40.24,27.695,1.5,13],[6,40.24,28.555,1.5,14],[6,40.24,29.415,1.5,15],[6,40.24,30.275,1.5,16],[6,40.24,31.135,1.5,17],[6,40.24,31.995,1.5,18]],[[7,41.74,18.665,1.8,1],[7,41.74,19.525,1.8,2],[7,41.74,20.385,1.8,3],[7,41.74,21.245,1.8,4],[7,41.74,22.105,1.8,5],[7,41.74,22.965,1.8,6],[7,41.74,23.825,1.8,7],[7,41.74,24.685,1.8,8],[7,41.74,25.545,1.8,9],[7,41.74,26.405,1.8,10],[7,41.74,27.265,1.8,11],[7,41.74,28.125,1.8,12],[7,41.74,28.985,1.8,13],[7,41.74,29.845,1.8,14],[7,41.74,30.705,1.8,15]]]},{"id":2,"base":0,"d":[[40,56,0],[22.5,49.8,0]],"bin":[20.255,47.5,0],"first":28.4,"aisle":54.9475,"offset":0.72,"rows":[[[1,29.4,47.2725,0,1],[1,29.4,48.0455,0,2],[1,29.4,48.8185,0,3],[1,29.4,49.5915,0,4],[1,29.4,50.3645,0,5],[1,29.4,51.5545,0,6],[1,29.4,52.3275,0,7]],[[2,31,46.113,0.45,1],[2,31,46.886,0.45,2],[2,31,47.659,0.45,3],[2,31,48.432,0.45,4],[2,31,49.205,0.45,5],[2,31,50.395,0.45,6],[2,31,51.168,0.45,7],[2,31,51.941,0.45,8],[2,31,52.714,0.45,9],[2,31,53.487,0.45,10]],[[3,32.6,46.113,0.9,1],[3,32.6,46.886,0.9,2],[3,32.6,47.659,0.9,3],[3,32.6,48.432,0.9,4],[3,32.6,49.205,0.9,5],[3,32.6,50.395,0.9,6],[3,32.6,51.168,0.9,7],[3,32.6,51.941,0.9,8],[3,32.6,52.714,0.9,9],[3,32.6,53.487,0.9,10]],[[4,34.2,46.113,1.35,1],[4,34.2,46.886,1.35,2],[4,34.2,47.659,1.35,3],[4,34.2,48.432,1.35,4],[4,34.2,49.205,1.35,5],[4,34.2,50.395,1.35,6],[4,34.2,51.168,1.35,7],[4,34.2,51.941,1.35,8],[4,34.2,52.714,1.35,9],[4,34.2,53.487,1.35,10]],[[5,35.8,46.113,1.8,1],[5,35.8,46.886,1.8,2],[5,35.8,47.659,1.8,3],[5,35.8,48.432,1.8,4],[5,35.8,49.205,1.8,5],[5,35.8,50.395,1.8,6],[5,35.8,51.168,1.8,7],[5,35.8,51.941,1.8,8],[5,35.8,52.714,1.8,9],[5,35.8,53.487,1.8,10]],[[6,37.4,46.113,2.25,1],[6,37.4,46.886,2.25,2],[6,37.4,47.659,2.25,3],[6,37.4,48.432,2.25,4],[6,37.4,49.205,2.25,5],[6,37.4,50.395,2.25,6],[6,37.4,51.168,2.25,7],[6,37.4,51.941,2.25,8],[6,37.4,52.714,2.25,9],[6,37.4,53.487,2.25,10]]]},{"id":3,"base":7,"d":[[40,44.12,7],[25,42,7]],"bin":[27.6,41.66,7],"first":27.1,"aisle":44.4,"offset":0.816,"rows":[[[1,28.2,47.55,7,1],[1,28.2,48.35,7,2],[1,28.2,49.6,7,3],[1,28.2,50.4,7,4],[1,28.2,51.65,7,5],[1,28.2,52.45,7,6]],[[2,30.1,45.5,7.33,1],[2,30.1,46.3,7.33,2],[2,30.1,47.55,7.33,3],[2,30.1,48.35,7.33,4],[2,30.1,49.6,7.33,5],[2,30.1,50.4,7.33,6],[2,30.1,51.65,7.33,7],[2,30.1,52.45,7.33,8],[2,30.1,53.7,7.33,9],[2,30.1,54.5,7.33,10]],[[3,32,45.5,7.66,1],[3,32,46.3,7.66,2],[3,32,47.55,7.66,3],[3,32,48.35,7.66,4],[3,32,49.6,7.66,5],[3,32,50.4,7.66,6],[3,32,51.65,7.66,7],[3,32,52.45,7.66,8],[3,32,53.7,7.66,9],[3,32,54.5,7.66,10]],[[4,33.9,45.5,7.99,1],[4,33.9,46.3,7.99,2],[4,33.9,47.55,7.99,3],[4,33.9,48.35,7.99,4],[4,33.9,49.6,7.99,5],[4,33.9,50.4,7.99,6],[4,33.9,51.65,7.99,7],[4,33.9,52.45,7.99,8],[4,33.9,53.7,7.99,9],[4,33.9,54.5,7.99,10]],[[5,35.8,45.5,8.32,1],[5,35.8,46.3,8.32,2],[5,35.8,47.55,8.32,3],[5,35.8,48.35,8.32,4],[5,35.8,49.6,8.32,5],[5,35.8,50.4,8.32,6],[5,35.8,51.65,8.32,7],[5,35.8,52.45,8.32,8],[5,35.8,53.7,8.32,9],[5,35.8,54.5,8.32,10]],[[6,37.7,45.5,8.65,1],[6,37.7,46.3,8.65,2],[6,37.7,47.55,8.65,3],[6,37.7,48.35,8.65,4],[6,37.7,49.6,8.65,5],[6,37.7,50.4,8.65,6],[6,37.7,51.65,8.65,7],[6,37.7,52.45,8.65,8],[6,37.7,53.7,8.65,9],[6,37.7,54.5,8.65,10]]]},{"id":4,"base":7,"d":[[50,32.99,7],[50,35.65,7]],"bin":[47.18,31.34,7],"aisle":51.42,"rows":[[[1,52.83,31.335,7.15,1],[1,53.45,31.335,7.15,2],[1,54.07,31.335,7.15,3],[1,54.69,31.335,7.15,4],[1,55.31,31.335,7.15,5],[1,55.93,31.335,7.15,6],[1,56.55,31.335,7.15,7],[1,57.17,31.335,7.15,8]],[[2,52.83,30.185,7.45,1],[2,53.45,30.185,7.45,2],[2,54.07,30.185,7.45,3],[2,54.69,30.185,7.45,4],[2,55.31,30.185,7.45,5],[2,55.93,30.185,7.45,6],[2,56.55,30.185,7.45,7],[2,57.17,30.185,7.45,8]],[[3,52.83,29.035,7.75,1],[3,53.45,29.035,7.75,2],[3,54.07,29.035,7.75,3],[3,54.69,29.035,7.75,4],[3,55.31,29.035,7.75,5],[3,55.93,29.035,7.75,6],[3,56.55,29.035,7.75,7],[3,57.17,29.035,7.75,8]],[[4,52.83,27.885,8.05,1],[4,53.45,27.885,8.05,2],[4,54.07,27.885,8.05,3],[4,54.69,27.885,8.05,4],[4,55.31,27.885,8.05,5],[4,55.93,27.885,8.05,6],[4,56.55,27.885,8.05,7],[4,57.17,27.885,8.05,8]],[[5,52.83,26.735,8.35,1],[5,53.45,26.735,8.35,2],[5,54.07,26.735,8.35,3],[5,54.69,26.735,8.35,4],[5,55.31,26.735,8.35,5],[5,55.93,26.735,8.35,6],[5,56.55,26.735,8.35,7],[5,57.17,26.735,8.35,8]],[[6,52.83,25.585,8.65,1],[6,53.45,25.585,8.65,2],[6,54.07,25.585,8.65,3],[6,54.69,25.585,8.65,4],[6,55.31,25.585,8.65,5],[6,55.93,25.585,8.65,6],[6,56.55,25.585,8.65,7],[6,57.17,25.585,8.65,8]],[[7,52.83,24.435,8.95,1],[7,53.45,24.435,8.95,2],[7,54.07,24.435,8.95,3],[7,54.69,24.435,8.95,4],[7,55.31,24.435,8.95,5],[7,55.93,24.435,8.95,6],[7,56.55,24.435,8.95,7],[7,57.17,24.435,8.95,8]],[[8,52.83,23.285,9.25,1],[8,53.45,23.285,9.25,2],[8,54.07,23.285,9.25,3],[8,54.69,23.285,9.25,4],[8,55.31,23.285,9.25,5],[8,55.93,23.285,9.25,6],[8,56.55,23.285,9.25,7],[8,57.17,23.285,9.25,8]],[[9,52.83,22.135,9.55,1],[9,53.45,22.135,9.55,2],[9,54.07,22.135,9.55,3],[9,54.69,22.135,9.55,4],[9,55.31,22.135,9.55,5],[9,55.93,22.135,9.55,6],[9,56.55,22.135,9.55,7],[9,57.17,22.135,9.55,8]],[[10,52.83,20.985,9.85,1],[10,53.45,20.985,9.85,2],[10,54.07,20.985,9.85,3],[10,54.69,20.985,9.85,4],[10,55.31,20.985,9.85,5],[10,55.93,20.985,9.85,6],[10,56.55,20.985,9.85,7],[10,57.17,20.985,9.85,8]],[[11,52.83,20.046,10.15,1],[11,53.45,20.046,10.15,2],[11,54.07,20.046,10.15,3],[11,54.69,20.046,10.15,4],[11,55.31,20.046,10.15,5],[11,55.93,20.046,10.15,6],[11,56.55,20.046,10.15,7],[11,57.17,20.046,10.15,8]],[[12,52.83,19.185,10.45,1],[12,53.45,19.185,10.45,2],[12,54.07,19.185,10.45,3],[12,54.69,19.185,10.45,4],[12,55.31,19.185,10.45,5],[12,55.93,19.185,10.45,6],[12,56.55,19.185,10.45,7],[12,57.17,19.185,10.45,8]]]}],"slots":{"121921":{"10":[58.05799,278.98054],"11":[20.87881,273.58054],"12":[53.12438,282.74054],"13":[45.24695,291.11054],"14":[12.63515,290.55054],"15":[3.8455,297.30054],"16":[-0.59614,299.98054],"17":[-3.33705,306.73054],"20":[131.99159,377.43696],"21":[101.4154,372.03696],"22":[122.64503,380.38696],"23":[116.54623,379.03696],"30":[182.30705,479.93042],"31":[151.51447,474.53042],"32":[175.99058,483.69042],"36":[169.82482,488.78042],"40":[330.37682,598.79065],"41":[291.46774,609.59065],"42":[321.9574,598.50065],"43":[311.70484,609.30065],"44":[281.67189,616.03065],"45":[271.03784,618.73065],"46":[267.07237,625.46065],"47":[263.43829,628.16065],"201":[340.75456],"202":[413.74956],"203":[512.64006],"204":[656.48168]},"122898":{"10":[61.80488,280.11646],"11":[24.72106,274.71646],"12":[56.29942,283.87646],"13":[47.0181,290.62646],"14":[13.82029,290.06646],"15":[2.35196,296.81646],"17":[-3.77343,300.57646],"20":[125.78593,376.28969],"21":[96.88364,370.88969],"22":[118.78882,379.23969],"23":[117.02767,385.98969],"30":[187.82959,479.81036],"31":[154.34562,474.41036],"32":[178.04907,483.57036],"33":[174.8978,491.94036],"34":[134.04484,493.81036],"37":[168.65025,499.46036],"40":[325.89672,595.23561],"41":[285.92129,597.93561],"42":[316.70108,610.33561],"43":[308.2256,613.03561],"44":[275.59655,619.76561],"45":[266.33205,622.46561],"46":[262.48298,629.19561],"47":[258.73693,631.89561],"201":[335.30563],"202":[417.70847],"203":[521.2627],"204":[660.54293]},"123875":{"10":[61.8601,278.25237],"11":[22.93739,272.85237],"12":[51.70293,282.01237],"13":[46.69082,288.76237],"14":[12.90672,288.20237],"15":[3.36421,294.95237],"16":[-1.80803,297.63237],"17":[-3.10012,304.38237],"20":[126.86455,375.14243],"21":[98.96951,369.74243],"22":[117.22343,378.09243],"23":[115.88003,376.74243],"30":[182.69576,479.69031],"31":[150.10962,474.29031],"32":[174.53287,484.26031],"33":[172.9403,492.63031],"36":[133.07669,492.59031],"40":[325.75589,600.02058],"41":[285.44065,587.33058],"42":[316.19152,609.45058],"43":[307.59441,612.15058],"44":[275.94847,618.88058],"45":[265.64655,621.58058],"46":[261.39207,628.31058],"47":[260.31545,641.54058],"201":[338.67501],"202":[411.79227],"203":[516.15888],"204":[668.28588]}}}
const shows=[0,195,292,397,510],runtime=76
const atDoor=(r,d,off=0)=>r.go(d[0]+off,d[1],d[2])
function gate(r,up){
 const [x,a,b,c,d,h,k]=H.esc[up?0:1],angle=up?S:N
 r.mark(up?'ESC-20-B':'ESC-20-C').go(x,a,h)
 for(const [y,z] of [[b,h],[c,k],[d,k]]) r.go(!up&&y===d?x-.09:x,y,z,'ride',.5,angle)
 r.mark('')
}
function upstairs(r,g){
 pinch(r,true).via([47.15,25.96],[48.7,25.96]);gate(r,true)
 r.via([48.7,7.32],[46.81,7.32],[46.81,14.62],[46.81,15.83])
 r.stay(1.54,'scan',N,'check').via([46.81,17.44],[47.43,18.84],[48.54,30.27],[48.54,32.08])
 if(g===3)r.via([47.29,38.42],[42.06,40.24],[42.06,44.12])
 else r.via([48.47,32.99],[49.27,32.99])
}
function downstairs(r,g){
 if(g===3)r.via([25,40.68],[41.17,40.68],[45.31,39.44],[49.07,37.99],[49.07,31.1])
 else r.via([48.59,35.65],[48.59,32.18])
 r.via([48.79,30.26],[48.79,18.4],[48.12,17.62],[48.12,15.75],[47.34,15.49],[47.33,14.24])
 // 2층 에스컬레이터 위: 둥근 난간벽(아래층 쪽)에서 0.5 m 안쪽으로 돌아감. 전에는 난간벽을 밟고 넘어 허공을 걸었음(12/30). 걸리는 시간은 그대로(상영표 자리)
 for(const q of [[47.33,6.6],[50.23,7.45]])r.go(...q,r.p[2],'walk',r.v*.918)
 gate(r,false);r.via([49.96,25.63],[49.96,26.48],[47.13,26.48]);pinch(r,false).go(47.13,12.11)
}
function restroom(r){
 r.washroom=H.wc.sex
 const w=H.wc, [x,y]=w.entrance,[b,c]=w.basins[1]
 r.via([52.1,12.3],[54.04,12.3],[54.04,y],[x,y],[55.75,y],[55.75,16.99],[57.38,16.99],[57.93,16.91])
 r.stay(6.4,'wc',E,'privacy').via([57.42,16.91],[57.42,c]).stay(3.2,'wash',W)
 r.via([57.42,16.99],[55.75,16.99],[55.75,y],[54.06,y],[54.06,12.29])
}
// 지금 로비 가구(floor-1F.js: 긴 의자 629·620, 탁자 631~633, 카페 622·625, 검표기 47.45,17.57)에 맞춘 길.
// 검표기 서쪽 1 m 틈으로 지나감
const pinch=(r,up)=>{const L=[[47.15,15.9],[46.58,16.9],[46.58,18.3],[47.15,19.3]];return r.via(...(up?L:L.reverse()))}
// 기다리는 자리: 620 북쪽 줄 넷(북쪽 보고 앉음) + 629 탁자 사이 넷(동쪽 보고 앉음)
const lounge=[[47.84,10.02],[50.66,10.32],[46.68,10.02],[50.66,12.65],[47.26,10.02],[50.66,10.94],[46.1,10.02],[50.66,13.25]]
function lobby(r,i,g,R){
 r.spawn='D3';r.exit='D2'
 r.via([42.95,-11],[42.5,-8],[42.49,-.5],[43.66,2.13],[43.66,4.67],[44.34,6.86])
 const {x,y,a}=H.tills[(i+g)%3],tx=(d)=>[x-sin(a)*d,y+cos(a)*d]
 r.mark('ticket').go(...tx(1.65)).stay(1.8+R()*1.5,'queue',a).go(...tx(.79)).stay(3.55+R(),'ticket',a)
 r.pick('ticket').stay(1.17,'collect',a).go(...tx(1.38)).via([49.6,7.95],[51.6,8.15],[52.1,9.1])
 if(i===1)restroom(r)
 const lane=i%2,oy=H.staff[lane][1],side=lane?-1:1
 r.pick('').mark('snack').via([52.06,12.12],[52.07,23.68],[52.75,oy+side*.06])
 r.stay(2.6+R()*1.6,'queue',E).go(53.52,oy).stay(1.9+R(),'queue',E).go(54.36,oy)
 r.stay(3.1+R(),'order',E).pick('pop').stay(1.32,'receive',E).pick('set').go(54.27,oy+side*.96)
 r.via([52.19,oy+side*.96],[52.14,23.79],[52.15,15.6])
 // Each patron has an assigned lobby seat, not a new actor on arrival.
 const s=lounge[i],east=s[0]>50,face=east?E:N,p=east?[51.5,s[1]]:[s[0],11.27]
 if(east)r.go(52.1,s[1]);else r.via([48.2,15.6],[47.95,12.2])
 r.mark('bench').go(...p).sit(...s,.034,face,.45)
 r.stay(3.5+R()*2.5,'nibble',face).stay(3+R()*3,i%2?'phone':'sip',face).stay(1.38,'call',face)
 r.go(...p,.034,'stand',.69,face)
 if(east)r.via([52.1,s[1]],[52.1,15.45],[48.2,15.45],[47.3,14.8]).mark('');else r.go(s[0],12.07).go(47.14,12.14).mark('')
 if(g===1)r.go(47.15,14.33).stay(1.43,'scan',W,'check').go(46.75,15.9)
 if(g===2)pinch(r,true).via([47.15,26.04],[46.83,40.35],[46.05,49.15],[46.05,54.53],[42.04,55.94]).stay(1.58,'scan',W,'check')
 if(g>2)upstairs(r,g)
}
function through(r,g,clean=false){
 const m=H.halls[g-1];r.mark('in'+g)
 atDoor(r,m.d[0])
 if(g<4){
  const y=[0,14.43,56.58,43.05][g],x=[0,27.07,26.62,25.45][g]
  r.go(m.d[0][0]-.83,m.d[0][1]).go(m.d[0][0]-.83,y).go(x,y)
 }else r.go(51.42,32.99)
}
function stair(r,g,row,down=false){
 const m=H.halls[g-1],p=m.rows[row-1],h=p[0][3],side=m.aisle
 if(g===4){
  const y=p[0][2]+(row===12?.425:row===11?.469:.562)
  if(!down){r.go(side,32.29,7.014);for(let n=1;n<=row;n++){const s=m.rows[n-1][0];r.go(side,s[2]+(n===12?.425:n===11?.469:.562),s[3],'stairs',.82)}}
  else{for(let n=row-1;n>=1;n--){const s=m.rows[n-1][0];r.go(side,s[2]+(n===11?.469:.562),s[3],'stairs',.82)}
   r.go(side,32.29,7.014,'stairs',.86)}
  return [side,y,h]
 }
 const x=p[0][1]-m.offset
 const step=n=>{const s=m.rows[n-1][0];r.go(s[1]-m.offset,side,s[3],'stairs',.87)}
 if(!down){
  r.go(m.first-1.56,side,m.base);step(1)
  for(let n=2;n<=row;n++){
   if(g===1&&n===4)r.go(m.rows[2][0][1]+2.94,side,m.rows[2][0][3],'stairs',1.04)
   step(n)
  }
 }else{
  for(let n=row-1;n>=1;n--){
   if(g===1&&n===3)r.go(m.rows[2][0][1]+2.94,side,m.rows[2][0][3],'stairs',1.04)
   step(n)
  }
  r.go(m.first-1.56,side,m.base)
 }
 return [x,side,h]
}
function toSeat(r,g,seat,back){
 const [row,x,y,h,no]=seat,m=H.halls[g-1],a=g===4?N:W,leg=g===4?[x,y+(row===12?.425:row===11?.469:.562),h]:[x-m.offset,y,h]
 r.mark('row'+g+'-'+row);r.seatH=.475
 if(!back){
  stair(r,g,row)
  r.go(...leg,'side',.66,a).go(x-(g===4?0:.049),y+(g===4?.044:0),h,'sit',.51,a)
 }else{
  r.go(...leg,'stand',.51,a)
  r.go(g===4?m.aisle:leg[0],g===4?leg[1]:m.aisle,h,'side',.65,a)
  stair(r,g,row,true)
 }
}
function out(r,g,clean){
 const m=H.halls[g-1],[x,y,z]=m.d[1],b=m.bin;r.mark('out'+g)
 if(g===1)r.via([27.23,13.67],[23.45,13.67],[23.45,y])
 if(g===2)r.via([26.77,42.79],[23.48,42.79],[23.48,y])
 if(g===3)r.go(x,43.14)
 if(g===4)r.go(50.86,35.65)
 r.go(x,y,z)
 if(g<=2)r.go(21.27,y).go(21.26,b[1])
 if(g===3)r.go(25,41.04).go(b[0],40.88)
 if(g===4)r.go(48.06,35.65).go(48.06,32.08).go(b[0],32.08)
 r.stay(1.18,'drop',g<3?W:g===3?N:S).pick(clean?'broom':'').stay(.55,'release',g<3?W:g===3?N:S)
 if(g<=2)r.via([21.46,b[1]-.91],[21.46,12.6],[21.9,12.2],[26.1,12.2],[26.6,11.6],[26.6,9.1],[29.44,7.41],[34.4,6.65],[37.16,5.93])
 else{downstairs(r,g);r.via([43.36,12.02],[43.1,11.4],[43.1,7.5],[37.91,6.11])}
 r.mark('D2').via([37.25,3.42],[37.45,-3.35],[37.5,-8],[37.05,-11],[37.05,-15])
}
function create(seed=121921){
 const pl=planner(600,!!H.slots?.[seed]),rand=rnd(seed),saved=H.slots?.[seed],night=shows.map((s,i)=>s+(i?rand()*3:0))
 for(const [i,[x,y]]of H.staff.entries())pl.station(100+i,'seller',[x,y,.034],W,i+1)
 for(const [j,[x,y,h,a]]of H.scan.entries())pl.station(102+j,'usher',[x,y,h],a,j+1)
 G.Audit39?.post?.(pl)
 for(let g=1;g<=4;g++){
  const m=H.halls[g-1],show=night[g],end=show+runtime,face=g===4?N:W
  const rowSet=g===4?[2,3,4,5,6,7,8,9]:[2,2,3,3,4,4,5,5]
  let last=0
  for(let i=0;i<8;i++){
   const rand=rnd(seed+846237*(g*10+i)),slot=saved?.[g*10+i];if(saved&&!slot)continue
   const index=rowSet[i],row=m.rows[index-1],seat=row[g===2?row.length-1-(i%2?1:2):i%2?1:2]
   const r=new Route(g*10+i,'guest',[42.95,-15,.034],g);r.v=1.32+rand()*.09;r.chair=seat
   lobby(r,i,g,rand);through(r,g);toSeat(r,g,seat,false)
   const a=r.steps.length,arrival=r.t,base=r.p
   let t=show-3.4-(7-i)*2.1-rand(),found=false
   for(let n=0;n<136;n++){
    const enter=slot?slot[0]+arrival:t-.726*n
    if(enter<0)break
    const shiftBy=enter-arrival
    if(enter<show-83)break
    shift(r.steps,shiftBy)
    found=!!saved||pl.ok(r.steps)
    if(found){r.t=enter;break}
    shift(r.steps,-shiftBy)
   }
   if(!found){pl.missing.push([g,i,'entry',arrival]);continue}
   const begin=r.t
   r.stay(show-begin,'settle',face).stay(4.2+(i*11%16),'watch',face)
   r.stay(3.1,'nibble',face).stay(6+rand()*3,'watch',face)
   r.stay(2.26,'laugh',face).stay(11,'watch',face)
   r.stay(3.55,'whisper',face+(i%2?1:-1)*(g===2?-.49:.49)).stay(15,'watch',face).stay(2.45,'sip',face).stay(end-r.t,'watch',face)
   r.stay(1.12+(i%2?0:5.4)+floor(i/2)*2.95,'credits',face)
   const hold=r.steps.at(-1),from=r.steps.length
   toSeat(r,g,seat,true);out(r,g,false)
   let ok=false
   for(let k=0;k<104;k++){
    if(slot){const d=slot[1]-hold.b;hold.b+=d;shift(r.steps.slice(from),d)}
    if(pl.add(r,!!saved)){ok=true;break}
    hold.b+=.81;shift(r.steps.slice(from),.81)
   }
   if(!ok)pl.missing.push([g,i,'leave'])
   else last=max(last,r.steps.find(q=>q.k==='drop').b)
  }
  const m0=m.d[0],p=[m0[0]+(g===4?-1.16:1.03),m0[1]+(g===2?.3:0),m0[2]]
  let c=new Route(200+g,'cleaner',p,g);c.v=1.38;c.pick('broom')
  c.t=max(last+1.5,end+9);c.stay(.8,'inspect')
  through(c,g,true)
  for(let j=1;j<=m.rows.length;j++){
   const row=m.rows[j-1],y=m.aisle,h=row[0][3],s=g===4?[y,row[0][2]+(j===12?.425:j===11?.469:.562),h]:[row[0][1]-m.offset,y,h]
   if(j===1&&g!==4)c.go(m.first-1.56,y,m.base)
   if(g===1&&j===4)c.go(m.rows[2][0][1]+2.94,y,m.rows[2][0][3])
   c.go(...s,'stairs',.89).mark('clean'+g+'-'+j)
   const l=g===4&&j>=11?[51.84,s[1],h]:g===4?[row[0][1]+.26,s[1],h]:[s[0],row[g===2?row.length-1:0][2]+(g===2?-.35:.35),h]
   c.go(...l,'sweep',.75,face).stay(1.62+rand()*.5,'sweep',face).go(...s,'sweep',.8,face)
  }
  stair(c,g,m.rows.length,true)
  // Return to the service side of the exit through the waste station.
  out(c,g,true);c.steps.splice(c.steps.findIndex(s=>s.k==='release')+1)
  let ok=false
  for(let n=0;n<82;n++){if(saved)shift(c.steps,saved[c.id][0]-c.steps[0].a);if(pl.add(c,!!saved)){ok=true;break}shift(c.steps,.85)}
  if(!ok)pl.missing.push([g,'clean'])
 }
 const engine=make(pl,seed,'cinema',(o,t)=>{
  if(o.k==='whisper'&&!o.r.partner){o.k='watch';o.yaw=o.g===4?N:W}
  o.sit=(['watch','nibble','sip','whisper','laugh','phone','call','settle','credits'].includes(o.k)?1:o.k==='stand'?1-ease(o.u):o.k==='sit'?ease(o.u):0)
  o.seatH=o.q.tag==='bench'?.45:.475
  if(o.k==='duty')o.k=o.r.role==='seller'?'serve':'guide'
  o.level=o.h>4.9?2:1
 })
 for(const r of engine.people)if(r.chair){const p=engine.people.find(q=>q!==r&&q.group===r.group&&q.chair&&q.chair[0]===r.chair[0]&&abs(q.chair[4]-r.chair[4])===1);r.partner=p?.id}
 engine.halls=night.slice(1).map((start,j)=>({id:j+1,start,end:start+runtime}))
 engine.light=(id,t)=>{const d=(t%600)-night[id];return .4-.347*ease((d+2)/3)*ease((runtime+1-d)/3)}
 return engine
}


// 그림은 원래 24관절·얼굴·근접 로더를 공유. 따로 여는 층도 같은 리그를 쓴다.
function fittings(T,n){
 const root=new T.Group(),parts=new Map(),obj=new T.Object3D(),hand=new T.Vector3()
 function geometry(key){
  const p=[],c=[]
  function add(g,color,x,y,z,a=0,b=0,d=0){
   g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z)
   const v=g.attributes.position,col=new T.Color(color).convertSRGBToLinear()
   for(let i=0;i<(g.index?.count||v.count);i++){
    const j=g.index?g.index.getX(i):i
    p.push(v.getX(j),v.getY(j),v.getZ(j));c.push(col.r,col.g,col.b)
   }
   g.dispose()
  }
  const box=(k,x,y,z,w,h,d,a,b,f)=>add(new T.BoxGeometry(w,h,d),k,x,y,z,a,b,f)
  const cup=(k,x,y,z,r,h,bot=r,a=0,b=0,f=0)=>add(new T.CylinderGeometry(r,bot,h,10),k,x,y,z,a,b,f)
  const cream=0xffefd5,blue=0x214152,gold=0xf8ac42,red=0xaf3434
  if(key==='glasses37'||key==='frames38'){
   const rim=0x192125
   for(const side of [-1,1]){
    box(side<0?0x23404e:0x392f43,side*.034,0,.001,.061,.033,.004)
    for(const y of [-.018,.018])box(rim,side*.034,y,0,.067,.005,.007)
    for(const x of [-.031,.031])box(rim,side*.034+x,0,0,.004,.037,.007)
    box(rim,side*.068,.009,-.058,.005,.006,.121)
   }
   box(rim,0,.007,.002,.018,.006,.006)
  }else if(key==='pop'){
   cup(cream,0,0,0,.088,.158,.062)
   for(let j=0;j<10;j++){const a=.628319*j+.31416;box(red,.0715*sin(a),0,.0715*cos(a),.023,.159,.004,.16,a)}
   cup(red,0,.078,0,.09,.01)
   for(let i=0;i<16;i++){const a=i*2.4,d=.0185*sqrt(i);add(new T.IcosahedronGeometry(.023),[0xffd178,0xffefc2,0xffdb92][i%3],d*sin(a),.107-d*.27,d*cos(a),a,a,.1)}
  }else if(key==='soda'||key==='cup'){
   cup(key==='soda'?0x284664:cream,0,0,0,.042,.13,.032)
   cup(key==='soda'?gold:0x755044,0,-.003,0,.041,.046,.037)
   cup(key==='soda'?cream:0x312b2b,0,.068,0,.045,.013)
   if(key==='soda')cup(red,-.008,.111,0,.0039,.092,.0039,0,0,.17)
  }else if(key==='bell'||key==='buzz'){
   cup(blue,0,0,0,.053,.023);cup(key==='buzz'?0xff4031:0x70262c,0,.012,0,.05,.005)
   cup(cream,0,.016,0,.037,.005)
   for(let i=-1;i<=1;i++)box(blue,.012*i,.019,0,.006,.002,.023)
  }else if(key==='ticket'||key==='phone'){
   const t=key==='ticket'
   box(t?cream:blue,0,0,0,.076,t?.096:.132,t?.005:.012)
   box(t?red:0x9dedff,0,.007,-.006,.06,t?.017:.101,.005)
   box(t?blue:gold,0,-.035,.006,.055,.007,.003)
  }else if(key==='camera'){
   box(blue,0,0,0,.151,.091,.063);cup(0x21232c,0,0,.051,.04,.081,.044,PI/2)
   cup(0x6291ab,0,0,.093,.031,.004,.031,PI/2);box(cream,.021,.05,0,.06,.019,.052)
  }else if(key==='can'||key==='pour'){
   cup(0x42756b,0,-.14,0,.083,.143,.098)
   box(blue,0,0,0,.024,.024,.145)
   for(const z of [-.067,.067])box(0x255445,0,-.051,z,.019,.106,.016)
   cup(0x49776a,0,-.12,.16,.024,.208,.014,1.15)
   cup(gold,0,-.079,.257,.04,.03,.018,1.15)
   if(key==='pour')for(let i=-1;i<=1;i++)cup(0x85cedf,.019*i,-.24,.324,.003,.34,.005,-.4,0,.055*i)
  }else if(key==='broom'){
   cup(0xafc2bf,0,-.29,.088,.012,1.28,.012,-.29)
   box(blue,0,-.88,.265,.32,.034,.074)
   box(0xe69e4b,0,-.923,.265,.309,.058,.076)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
 }
 const material=new T.MeshLambertMaterial({vertexColors:true})
 function place(key,M,j,m,a,ground=0,rest,actor39){
  let part=parts.get(key)
  if(!part){part=new T.InstancedMesh(geometry(key),material,n);part.count=0;part.name='영화관 · 손에 든 것'/* 이름 없는 묶음은 Mesh45(kw/fl-1227)가 줄여서 팝콘 알이 사라지고 빨간 통만 남음 */;part.frustumCulled=false;parts.set(key,part);root.add(part)}
  if(key==='glasses37'){
   const i=j*288+24
   const H=rest.stature||1
   const M4=obj.matrix
   M4.set(M[i],M[i+1],M[i+2],M[i+3],M[i+4],M[i+5],M[i+6],M[i+7],M[i+8],M[i+9],M[i+10],M[i+11],0,0,0,1)
   M4.multiply(new T.Matrix4().makeTranslation(0,.104,.106))
   part.setMatrixAt(part.count++,M4);part.instanceMatrix.needsUpdate=true;return
  }
  const i=j*288+(m?14:11)*12
  for(let axis=0;axis<3;axis++){const k=i+4*axis;hand.setComponent(axis,M[k+3]+M[k+1]*.614)}
  const d=key==='pop'?-.068:key==='camera'?.101:key==='soda'?.023:key==='cup'?-.023:0
  if(rest)hand.set(rest.rx-.338*cos(a)+.097*sin(a),ground+rest.seatH+.285,rest.ry+.338*sin(a)+.097*cos(a))
  obj.position.copy(hand);obj.position.x+=cos(a)*d;obj.position.z-=sin(a)*d
  obj.rotation.set(key==='phone'?-.49:key==='ticket'?-.81:0,a,0,'YXZ')
  if(key==='frames38'&&actor39?.frame39)G.Audit39?.rim(obj,actor39)
  obj.scale.set(1,key==='broom'?max(.4,(hand.y-ground)/.953):1,1)
  obj.updateMatrix();part.setMatrixAt(part.count++,obj.matrix);part.instanceMatrix.needsUpdate=true
 }
 return {root,place,reset(){for(const m of parts.values())m.count=0},clear(){for(const m of parts.values()){m.geometry.dispose();m.dispose?.()}material.dispose();parts.clear()}}
}
const patrons=[1,2,3,4,5,7,8,9,10,13,15,16,18,19,20].map(i=>'guest_'+String(i).padStart(2,'0'))
const visitor=r=>r.washroom==='F'?['guest_01','guest_03','guest_05','guest_09'][r.group-1]:patrons[(r.id*7+floor(r.id/10))%patrons.length]
const models=[...patrons,'brand','cinema','clean','desk','tech','office']
const staffModel={cleaner:'clean',seller:'cinema',usher:'desk',keeper:'tech',barista:'cinema'}
function actor(K,o){
 const role=o.r.role,id=o.id+80000,a=K.actor46({id})
 K.dress(a,role==='guest'?'guest':'server','B',rnd(id*87263))
 const body6=staffModel[role]||visitor(o.r)
 return Object.assign(a,{stature:1,build:1,role:role==='guest'?'guest':'staff',body6,hand6:[0,0,0,0],due:Infinity,side:1,hasBag:false,waitPose6:0,state:'idle',pose:10,blend:1})
}
function direct(a,o,t,ground,px){
 const {x,y,h,yaw,k,item,u,sit}=o,w=o.speed>0&&k!=='ride'&&k!=='sit'&&k!=='stand',sw=sin(PI*u),b=o.r.role,staff=b!=='guest'
 a.a=a.ra=yaw;a.x=a.rx=260+x;a.y=a.ry=18-y;a.lift6=h-ground;a.screenHeight=px
 a.ride26=k==='ride';a.walk=w?min(1,o.speed/.91):0;a.speed=o.speed;a.sit4=sit||0;a.seatH=o.seatH||.45
 a.phase=(o.walk/1.225)%1;a.pose=sit>.1?11:({order:13,scan:13,receive:12,collect:12,sweep:17,serve:17,guide:15,wash:17,photo:19,lean:19,drop:12})[k]||10
 a.waitPose6=0;a.state=k==='whisper'||k==='laugh'?'chat':staff?'duty':sit>.1||item||k==='photo'?'center':'view'
 a.blend=1
 const lift=(sit||0)*(.79-a.seatH),liftCup=k==='sip'?sw**2:0,eat=k==='nibble'?sw**2:0
 const hands=[null,null],put=(m,X,Y,Z,dx=0,dy=.08,dz=1)=>{
  const d=hypot(dx,dy,dz),dir=[dx/d,dy/d,dz/d];hands[m]={k:1,dir,wrist:[X,Y-lift,Z].map((v,i)=>v-dir[i]*.085)}
 }
 a.assets=[]
 const give=(v,i)=>a.assets.push([v,i])
 if(item==='set'||item==='pop'){
  put(1,.217,1.048,.339,-.41,.1,1);give('pop',1)
  const z=k==='drop'?.19*sw:0
  put(0,-.197+.174*liftCup,1.08+.169*liftCup,.36-.18*liftCup+z,.3,.13,.92);if(item==='set')give('soda',0)
  if(k==='nibble'||k==='phone'){
   put(0,k==='phone'?-.125:.105-.145*eat,k==='phone'?1.26:1.222+.195*eat,k==='phone'?.42:.317-.14*eat,.31,.42,.58)
   a.assets[1]=['soda',0,true];if(k==='phone')give('phone',0)
  }
 }else if(item==='ticket'||item==='bell'){
  put(0,-.12,1.08,.42,.5,.21,.71);give(k==='buzz'&&sin(t*17)>0?'buzz':item,0)
 }else if(item==='cup'){
  put(0,-.165+.178*liftCup,1.082+.266*liftCup,.383-.188*liftCup,.2,.12,1);give('cup',0)
 }else if(item==='broom'){
  put(0,-.165,.967+.05*sin(5*t),.317+.135*sin(t*5));give('broom',0)
 }else if(item==='can'){
  put(0,-.286,.877+(k==='water'?.094:0),.262+.08*sin(4*t));give(k==='water'?'pour':'can',0)
 }
 if(k==='photo'){put(0,-.099,1.549,.196,.34,.15,.8);put(1,.097,1.55,.198,-.34,.15,.8);give('camera',0)}
 a.wave7=k==='wave' // 손 흔들기(일부러 든 팔): 몸 검사가 봄
 if(k==='wave')put(1,.33+.121*sin(t*6),1.673,.121,.25,.91,.32)
 if(k==='lean')for(let i=0;i<2;i++)put(i,(i?1:-1)*.21,1.13,.395,0,-.37,1)
 if(k==='laugh'){put(0,-.042,1.403,.188,.4,.8,.72);if(a.assets[1])a.assets[1][2]=true}
 if(k==='serve'||k==='guide'||k==='wash'||k==='order'||k==='ticket'){
  const v=k==='wash'?.895:1.092
  put(0,-.213,v,.39+.12*sin(t*2.84),.22,-.21,1)
 }
 if((k==='serve'||k==='order')&&!a.assets.length){a.pose=10;hands[0]=null} // 든 것이 없으면 팔을 내림(5층 카페 직원이 빈손으로 두 팔 뻗고 있었음, 12/27)
 a.speech6={lift:0,intensity:0,bye:0,nod:k==='lean'?.49*sw:k==='wave'?(o.level===4?-.35:.41)*sw:k==='laugh'?.13*sin(t*13):k==='buzz'?.41*sw:k==='water'?.29*sw:0}
 if(!a.speech6.nod)a.speech6=null
 a.attention={aim:k==='whisper'?.14*sw:0,desired:0,pitch:k==='phone'?.48:k==='watch'?-.084:k==='sip'?.035:0,shoulder:0,kind:'path'}
 G.Audit38B?.specs(a,o,put,give)
 if(o.glasses37&&sit>.3)a.assets.push(["glasses37",0,true])
 a.hold6=hands;a.foot=null
 if(w){
  const turn=o.r.yaw7!=null,dx=turn?sin(yaw):o.q.q[0]-o.q.p[0],dy=turn?cos(yaw):o.q.p[1]-o.q.q[1],d=hypot(dx,dy) // 비켜 걷는 동안은 몸이 보는 쪽으로 발을 디딤
  if(d>.001)a.foot=[-1,1].map((s,m)=>{
   const l=k==='side'?.59:1.175,f=(o.walk/l+.5*m)%1,z=(ease((f-.49)/.51)-f+.245)*l
   return {x:a.rx+.086*s*cos(yaw)+dx*z/d,y:a.ry-.086*s*sin(yaw)+dy*z/d,h:.073*sin(PI*clip((f-.49)/.51)),yaw:0,roll:0,on:f<.49,swing:f<.49?-1:(f-.49)/.51}
  })
 }
 return a
}


function makeView(T,K,world,level,batch=null,ground=0){
 const actors=new Map(),props=fittings(T,80),frustum=new T.Frustum(),vp=new T.Matrix4(),test=new T.Sphere(new T.Vector3(),1.25)
 const scene=new T.Scene();scene.add(props.root,new T.HemisphereLight(0xfff9ef,0xd5c5b8,1.08))
 const sun=new T.DirectionalLight(0xffefdc,.72);sun.position.set(-2,5,3);scene.add(sun)
 const own=!batch
 if(own){
  K.setup(true,ground) // 12/27: 전에는 0 을 넣고 사람 높이를 통째로 lift6 에 실었음 → 그 층 매장 사람 엔진이 같이 쓰는 값을 층 바닥으로 바꾸면 마당 사람이 그만큼 뜨고, 거꾸로 이쪽이 늦으면 매장 사람이 0 으로 가라앉음. 이제 층 바닥 그대로 넣어 누가 먼저든 같은 값
  batch=K.staffBatch(T,{only:models,max:80,guestTint:false,budget:100000,tex:512,near:id=>new Promise((ok,no)=>{
   const e=document.createElement('script'),url='people-near-'+id+'.js'
   e.src='packs/'+url+'?'+(G.PACKV?.[url]||'');e.onload=()=>{e.remove();ok()};e.onerror=()=>{e.remove();no(Error(url))};document.head.append(e)
  })})
  scene.add(batch.mesh)
 }
 let ready=false
 const loaded=batch.loaded.then(()=>{ready=true});let last47=0
 function paint(R,cam,list,t,base){
  if(!ready){base?.();return 0}
  if(!own&&G.Flow48?.on)G.Flow48.yard=scene // 손에 든 것도 몸과 같이 이어 그림(rest26.js)
  if(last47&&G.People6?.live?.holds47?.()){base?.();const auto=R.autoClear,reset=R.info.autoReset;R.autoClear=false;R.info.autoReset=false;try{R.render(scene,cam)}finally{R.autoClear=auto;R.info.autoReset=reset}return last47} // 두 박자: 쉬는 장
  cam.updateMatrixWorld();frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const H=R.domElement.clientHeight||R.domElement.height/R.getPixelRatio(),focal=H*.86*cam.projectionMatrix.elements[5],draw=[]
  props.reset()
  for(const o of list){
   test.center.set(260+o.x,.87+o.h,18-o.y)
   test.radius=1.25+(G.Flow48?.pad||0)
   if(!frustum.intersectsSphere(test))continue
   const px=cam.isOrthographicCamera?focal:focal/max(.1,-test.center.applyMatrix4(cam.matrixWorldInverse).z)
   if(!actors.has(o.id))actors.set(o.id,actor(K,o))
   let a=actors.get(o.id)
   const p=o.r.profile
   if(p&&p!==a.profile6){
    a.profile6=p;a.center6Id=p.id
    if(p.body6&&batch.models[p.body6]){
     a.body6=p.body6;a.wear6=p.wear6||null;a.stature=p.stature||1;a.build=p.build||1
    }
   }
   // ground6: 사람 엔진이 같이 쓰는 바닥 값(GROUND6)을 누가 바꾸든 이 사람은 ground + lift6 = o.h 에 그려짐(장부 20). direct 는 stage362 도 다른 뜻(층 바닥 기준 높이)으로 쓰므로 여기서만 붙임
   a.ground6=ground
   draw.push(direct(a,o,t,ground,px))
  }
  function finish(n,l){
   for(let j=0;j<l;j++)for(const [v,m,stow]of draw[j].assets)props.place(v,batch.matrices,j+n,m,draw[j].ra,ground+draw[j].lift6,stow&&draw[j],draw[j])
  }
  if(own){
   base?.();if(!draw.length)return 0
   batch.update(draw,draw.length,t);batch.props.visible=false;finish(0,draw.length)
  }else{
   // append only during this draw. Store-owned prop arrays and actor indices are untouched.
   const original=batch.update
   batch.update=function(a,n,time,m=0){
    const count=min(draw.length,max(0,batch.max-a.length))
    const info=original(a.concat(draw.slice(0,count)),n,time,m);finish(a.length,count);return info
   }
   try{base()}finally{batch.update=original}
  }
  const auto=R.autoClear,reset=R.info.autoReset
  R.autoClear=false;R.info.autoReset=false
  try{R.render(scene,cam)}finally{R.autoClear=auto;R.info.autoReset=reset}
  last47=draw.length
  return draw.length
 }
 function destroy(){
  actors.clear();props.clear()
  if(!own)return
  if(batch.dispose)batch.dispose()
  else loaded.then(()=>{batch.mesh.traverse(v=>{v.geometry?.dispose();for(let m of [].concat(v.material||[])){for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)u.value.dispose();m.dispose()}});batch.data.dispose()})
 }
 return {batch,scene,actors,paint,loaded,destroy}
}
const doorNames=new Set(['D2','D3','D40','D42','D10','H1-IN','H1-OUT','H2-OUT','H3-IN','H3-OUT','H4-IN','H4-OUT'])
function sync(C,list,w,t){
 if(!C||!w.halls)return
 for(const k of w.halls)C.hallDim?.(k.id,w.light(k.id,t))
 for(const d of C.doors||[]){
  if(!doorNames.has(d.id)||!d.setOpen)continue
  let v=0
  for(const o of list)if(abs(o.h-(d.h||0))<1.45&&o.k!=='guide')v=max(v,ease((2.02-hypot(d.x-o.x,d.y-o.y))/.92))
  if(v||d.center6)d.setOpen(v)
  d.center6=v>0
 }
}
// Take only the existing concession and duplicate doors out of the temporary shop plan.
// Never mutate the exported floor plan, or the guest's central inventory.
// 일행(party.js)이 안 들어가는 네모 [x0,z0,x1,z1]: 영화관 로비(표 사고 기다리는 데) · 정문 안 통로 · 1관 나가는 좁은 길 · 매점 앞 · 여자 화장실(영화관 남)
const quiet6=[[304.3,-13,313.4,13.5],[294.5,18,305.5,31],[280,-9.5,282.9,5.8],[313.4,-13,315.1,6.4],[315,-.5,320,6.4]]
// 마당·영화관 손님이 이 층에서 걷는 길에서 R m 안인가
function lanes6(scene,ground){
 const lanes=[]
 for(const r of scene.people)for(const b of r.steps){
  const [x,y,h]=b.p,dx=b.q[0]-x,dy=b.q[1]-y
  if(abs(h-ground)<1.42&&b.k!=='ride'&&b.k!=='stepoff')lanes.push([x,y,dx,dy,1/(dx*dx+dy*dy||1)])
 }
 return (X,Z,R)=>{const x=X-260,y=18-Z;return lanes.some(([a,b,u,v,l])=>{const w=clip(((x-a)*u+(y-b)*v)*l);return (x-a-w*u)**2+(y-b-w*v)**2<R*R})}
}
function reserved(plan,f,scene,now=125){
 const F=plan.F,cin=f===1
 const port=q=>cin?/^(?:문들 43\.4,-12|문 36\.6,-12|ESC-20-[BC]\.아래)$/.test(q.id):Object.values(G.Garden6.D[f]?.esc||{}).some(p=>q.id===p[0])
 const lane=lanes6(scene,plan.ground)
 function free([X,Z]){
  if(cin?X>304.8&&X<313&&Z<9.42&&Z>5.3:!F.outing&&X>282&&X<318&&Z<8&&Z>-42)return false // 8층 하늘 마당·쉼터(F.outing)는 매장 손님도 걸어가 앉음: 마당 사람 길에서 0.93 m 안만 뺌
  return !lane(X,Z,.93)
 }
 // Staff stand on the same anchors through the whole shift. Keep them off the shop's
 // random spawn grid, including the first frame before a navigation tick is available.
 const points=cin?[...H.staff,...H.scan.filter(p=>p[2]<1),...(G.Audit39?.returnPost?[G.Audit39.returnPost]:[])]:[]
 const D=points.length?{...plan.D,items:plan.D.items.concat(points.map(([x,y],j)=>['post6',260+x,18-y,.60,.60,0,0,-500-j]))}:plan.D
 // 8층부터의 장면 자료(F.upper)는 쉬는 자리를 번호로 가리킴: 빼면 번호가 밀리므로 그대로 두고, 겹치는 자리는 층을 연 뒤 임자 있는 자리로 막음
 if(F.upper)scene.held6=F.rests.map((q,i)=>free(q)?-1:i).filter(i=>i>=0)
 // 층을 여는 순간 이미 걷고 있는 사람과 그 1.5초 앞길: 일행이 거기서 시작하지 않게
 const keep6=[0,.5,1,1.5].flatMap(d=>scene.at(now+d).filter(o=>abs(o.h-plan.ground)<1.45).map(o=>[260+o.x,18-o.y]))
 return {...plan,D,F:{...F,keep6,...(cin?{quiet6}:{}),...(F.doors?{doors:F.doors.map(d=>d.kind==='card'&&d.stand&&!(free(d.stand)&&free(d.near||d.stand))?{...d,busy6:true}:d)}:{}),counters:cin?F.counters.filter(q=>q.title!=='매점 안쪽'||String(q.id)!=='646'):F.counters,
  portals:F.portals.filter(q=>!port(q)),rests:F.upper?F.rests:F.rests.filter(free),walk:F.walk.filter(free),
  pairs:F.pairs.filter(p=>p.every(free)),seats:cin&&!F.counters.some(c=>c.tables?.length)?F.seats.filter(free):F.seats}}
}
// Only appearance data crosses a portal, never an actor, seat, or list of meshes.
// .U/.D names describe the OTHER end of this escalator from the current floor.
function connections(){
 const waiting=new Map(),journeys=new Map(),tracked=new Set(),seen=new WeakSet()
 let serial=0
 const counters={fromShop:0,toShop:0,fromCenter:0,toCenter:0}
 function put(f,p,a,t,origin){
  if(!a?.body6)return
  const m=/^ESC-W\.(\d)\.([UD])$/.exec(p)
  let k
  if(m){
   const d=m[2]==='U'?1:-1,n=f+d
   if(n<1||n>9)return
   k=n+'/ESC-W.'+m[1]+'.'+(d>0?'D':'U')
  }else if(f===1&&p==='D2')k='1/문들 36.6,-12'
  else if(f===1&&p==='문 43.4,-12')k='1/D3'
  else return
  let list=waiting.get(k)
  if(!list)waiting.set(k,list=[])
  const profile={id:a.center6Id??a.id,body6:a.body6,wear6:a.wear6?.slice(),stature:a.stature,build:a.build}
  if(list.length>=32)list.shift()
  list.push({t,profile});counters[origin]++
 }
 function take(f,p,t,k,sex){
  const a=waiting.get(f+'/'+p)
  if(!a?.length)return
  while(a.length&&t-a[0].t>600)a.shift()
  const j=a.findIndex(b=>t-b.t>=1.5&&(!sex||G.STAFF6_DATA?.models?.[b.profile.body6]?.sex===sex))
  if(j>=0){counters[k]++;return a.splice(j,1)[0].profile}
 }
 function shop(f,live,t){
  const frame=live?.sim?.frames?.[f+'F']
  if(!frame)return
  for(const q of frame.moves){
   const a=q.rider,r=a?.ride6
   if(!r||a.role!=='guest'||seen.has(r))continue
   seen.add(r)
   if(r.out){tracked.add(a);continue}
   const who=take(f,q.id,t,'toShop')
   a.center6Id=who?.id??1000000+(++serial)
   if(!who||!live.batch?.models?.[who.body6])continue
   a.body6=who.body6;a.wear6=who.wear6||null;a.work7=a.work6
   if(who.stature)a.stature=who.stature
   if(who.build)a.build=who.build
  }
  for(const a of tracked){
   const r=a.ride6
   if(r&&!r.done)continue
   tracked.delete(a)
   const p=r?.port?.id||a.transit?.port
   if(p){const id=a.body6||Object.keys(G.STAFF6_DATA?.models||{}).filter(k=>G.STAFF6_DATA.models[k].sex&&!G.STAFF6_DATA.models[k].kid)[a.face6];put(f,p,{id:a.id,center6Id:a.center6Id,body6:id,wear6:a.wear6,stature:a.stature,build:a.build},t,'fromShop')}
  }
 }
 function arrive(f,o,t,first,host){
  const r=o.r,slot=(f<4?1:f)+'/'+r.id,cycle=Math.round((t-o.t)/600)
  let h=journeys.get(slot)
  if(!h||h.cycle!==cycle){
   const supplied=first?null:host()
   const a=first?null:supplied&&(!r.washroom||G.STAFF6_DATA?.models?.[supplied.body6]?.sex===r.washroom)?supplied:take(f,r.spawn,t,'toCenter',r.washroom)
   h={cycle,profile:a||{id:80000+r.id,body6:visitor(r)}}
   journeys.set(slot,h)
  }
  r.profile=h.profile
 }
 return {stats:counters,arrive,put,shop,leave:()=>tracked.clear()}
}


function install(){
 const L=G.Life20,K=G.People6Kit,T=G.THREE
 if(!L||!K||!T||new URLSearchParams(G.location.search).get('people')!=='1')return false
 if(L.center6)return L.center6
 // Save only the functions wrapped below. Reading L.roster pins the previous store and scene.
 const old=G.ANS_MEMORY39?{onFloor:L.onFloor,outside:L.outside,advance:L.advance,paint:L.paint,settle:L.settle,stats:L.stats}:{...L}
 let unDoor=null,unDim=null,key='',w,view,items=[],f=0,elapsed=125,drawn=0,nav
 const ghosts=new Map(),listeners=new Set(),link=connections()
 // Store walkers are updated every 125 ms. Take up the last few centimetres
 // of lateral clearance continuously, only in the shared corridors.
 const offsets=new Map()
 const flags42=new URLSearchParams(G.location?.search||'')
 const guard42=G.People40?.on42??(flags42.get('people40')!=='0'&&flags42.get('people42')!=='0')
 const garden42=()=>guard42&&f>=1&&f<=8
 function yieldLane(dt){
  if(!nav?.bins||!dt)return
  const h=G.PEOPLE_FLOOR[key].ground
  for(const o of items){
   const near=abs(h-o.h)<.6&&o.k==='walk'
   let [a,b]=offsets.get(o.id)||[0,0],u=0,v=0,d=.556
   if(!near&&!a&&!b)continue
   const X=260+o.x,Z=18-o.y
   if(near){
    const i=nav.bin(X,Z)
    for(let j=i-90;j<=i+90;j+=90)for(let l=j-1;l<=j+1;l++){
     for(const other of nav.bins[l]||[]){
      if(other.ghost||!other.f)continue
      const x=X-other.x,z=Z-other.y,r=x*x+z*z
      if(r>=d*d||r<1e-8)continue
      d=sqrt(r)
      const gap=min(.105,(.556-d)*.85)/d
      u=x*gap;v=z*gap
     }
    }
   }
   let pace=.393
   // 길 한가운데 선 매장 손님(화장실 줄·일행 기다림·구경)에 3초 넘게 막히면 옆으로 돌아감: 앞 1.4 m 가 빈 가장 가까운 옆줄(1.2 m 까지)로 옮겨 걷고, 제 줄이 비면 돌아옴.
   // 전에는 길이 정해진 채 기다리기만 해, 8층 복도에서 열다섯 명이 5분 넘게 서 있었음(12/30)
   if(near&&f>3&&f!==6&&(o.r.face6>3||o.r.side9)){ // 1~3층은 상영관 자리로 들어가는 차례가 바뀌고, 6층은 일행끼리 0.29 m 까지 붙어(시작값 121921) 줄대로 기다림
    const c=cos(o.q.yaw),n=sin(o.q.yaw),men=[]
    for(let j=nav.bin(X,Z)-180,e=j+360;j<=e;j+=90)for(let l=j-2;l<=j+2;l++)for(const w of nav.bins[l]||[])if(!w.ghost&&w.f)men.push([w.x,w.y])
    for(const w of items)if(w!==o&&(w.r.halt||w.r.still||w.speed<.01)&&abs(w.h-o.h)<1.2&&(w.x-o.x)*n-(w.y-o.y)*c>.1)men.push([260+w.x,18-w.y])
    const open=k=>[0,.35,.7,1.05,1.4].every(s=>{const p=X+n*s+c*k,q=Z+c*s-n*k;return nav.free(p,q,.267)&&!men.some(m=>(m[0]-p)**2+(m[1]-q)**2<.58**2)})
    if(open(0))o.r.side9=0
    else if(!o.r.side9||!open(o.r.side9))o.r.side9=[.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1,1.2,-1.2].find(open)||0
    if(o.r.side9){u=c*o.r.side9;v=-n*o.r.side9;pace=.6}
   }
   // 늦어진 사람은 시간표에서 어긋나 같은 편과 마주칠 수 있음: 서로 오른쪽으로 비켜 지나감
   if(near&&!o.r.side9)for(const w of items){
    if(garden42()&&(o.r.yield42===true||w.r.yield42===true)||w===o||w.k!=='walk'||!(o.r.lag||w.r.lag)||abs(w.h-o.h)>1.2||f<4&&Math.cos(w.q.yaw-o.q.yaw)>.3/* 같은 쪽으로 나란히 가는 일행은 비킬 까닭이 없음 */)continue
    const p=w.x-o.x,q=w.y-o.y,ahead=p*sin(o.yaw)-q*cos(o.yaw),side=-p*cos(o.yaw)-q*sin(o.yaw)
    if(ahead<-.2||ahead>1.3||abs(side)>.6)continue
    const go=min(.34,.58-abs(side))*(side>.05?-1:1);pace=.9
    u=-cos(o.yaw)*go;v=sin(o.yaw)*go
   }
   let t=min(1,dt*pace/(hypot(u-a,v-b)||1))
   if(!u&&!v&&hypot(a,b)<dt*.393){offsets.delete(o.id);continue}
   let x=lerp(a,u,t),z=lerp(b,v,t)
   // 비켜 서다가 매장 손님 쪽으로 파고들지 않게(전에는 같은 편만 봐서, 선 채로 옆 손님 몸속에 들어갔음)
   const touch=(x,z)=>{const k=nav.bin(X+x,Z+z);for(let j=k-90;j<=k+90;j+=90)for(let l=j-1;l<=j+1;l++)for(const q of nav.bins[l]||[])if(!q.ghost&&q.f){const d=(X+x-q.x)**2+(Z+z-q.y)**2;if(d<.25&&d<(X+a-q.x)**2+(Z+b-q.y)**2-1e-6)return true}return false}
   const clear=(x,z)=>nav.free(X+x,Z+z,.267)&&!touch(x,z)&&!items.some(w=>{if(w===o||abs(o.h-w.h)>=1.79)return false;const d=(o.x+x-w.x)**2+(o.y-z-w.y)**2;return o.r.lag||w.r.lag?d<.5**2&&d<(o.x+a-w.x)**2+(o.y-b-w.y)**2-1e-6/* 늦은 사람도 비켜 서다 일행 몸으로 들어가지 않게 */:d<.531**2})
   if(!clear(x,z)){
    const k=max(0,1-dt*.393/(hypot(a,b)||1))
    x=a*k;z=b*k
    if(!clear(x,z)){if(items.some(w=>w!==o&&abs(o.h-w.h)<1.2&&(o.x+a-w.x)**2+(o.y-b-w.y)**2<.6**2)){x=a;z=b}else if(hypot(a,b)<.12)x=z=0} // 일행이 곁에 있으면 제 줄로 돌아가지 않고 지나갈 때까지 비켜 선 채로
   }
   // 제 줄로 돌아가는 걸음도 매장 손님 몸 쪽이면 하지 않고 비켜 선 채로 기다림(선 채로 0.1 m 씩 끌려가 옆 일행과 0.25 m 까지 겹쳤음, 7층, 12/30)
   if((x!==a||z!==b)&&touch(x,z)&&nav.free(X+a,Z+b,.2)){x=a;z=b}
   // 비켜 서는 몇 걸음도 발로 걷게: 전에는 몸만 옆으로 미끄러지고 다리는 선 채였음(5층, 한 장 0.27 m). 느리게 가거나 선 사람은 비키는 쪽으로 몸도 돎
   {const mx=x-a,mz=z-b,d=hypot(mx,mz);if(dt>0&&d>.12*dt&&o.k!=='ride'&&o.k!=='sit'&&o.k!=='stand'&&!(o.sit>.1)){const own=o.r.halt||o.r.still?0:o.speed||0,vx=sin(o.yaw)*own+mx/dt,vz=cos(o.yaw)*own+mz/dt;o.r.step7=(o.r.step7||0)+d;o.speed=max(o.speed||0,d/dt)
     const want=atan2(vx,vz),was=o.r.yaw7??o.yaw,e=atan2(sin(want-was),cos(want-was));o.r.yaw7=was+max(-6*dt,min(6*dt,e));o.yaw=o.r.yaw7}
    else if(o.r.yaw7!=null){const e=atan2(sin(o.yaw-o.r.yaw7),cos(o.yaw-o.r.yaw7));if(abs(e)<6*dt)o.r.yaw7=null;else o.yaw=o.r.yaw7+=(e>0?6:-6)*dt}
    if(o.r.step7)o.walk=(o.walk||0)+o.r.step7}
   o.x+=x;o.y-=z;G.People40?.center(nav,o,ghosts.get(o.id),dt,true);offsets.set(o.id,[x,z])
   if(garden42()){
    const g=ghosts.get(o.id)
    if(g){g.x=260+o.x;g.y=18-o.y;nav.insert(g)}
   }
  }
 }


 function remove(){if(nav)for(const a of ghosts.values())nav.remove(a);ghosts.clear()}
 function leave(){
  link.leave();offsets.clear();unDoor?.();unDoor=null;unDim?.();unDim=null;remove();nav=null;view?.destroy();view=null;w=null;key='';items=[];f=drawn=0
 }
 function inCut(o,C){
  if(f>3)return true
  if(C?.cutHeight&&o.h>C.cutHeight-.12)return false
  return o.h<5?C?.groups?.low?.visible!==false:(f>1&&C?.groups?.high?.visible!==false)
 }
 // 바로 앞에 남이 서 있으면(비켜 줄 데가 없을 때) 뚫고 가지 않고 잠깐 멈췄다가, 길이 비면 조금 빨리 걸어 시간표를 따라잡음
 // The last metre on the moving walk is tagged 'stand'. Its ground
 // velocity still closes the gap to walkers waiting at the landing.
 const travels37=o=>o.k==='walk'||o.speed>.01
 // Look far enough past the next corner to let one walker clear the
 // crossing while the other still has a safe place to wait.
 function crossings42(h,dt){
  // 1~3층(영화관 로비): 표 사는 자리·검표기처럼 한 사람씩 서는 자리가 많아, 서 있는 사람도 같이 봄(앞사람이 나올 길에 바짝 붙어 서지 않고 줄 자리에서 기다림)
  const lobby=f<4,face=(a,b)=>Math.cos(a.q.yaw-b.q.yaw)
  const active=items.filter(o=>(lobby||travels37(o))&&abs(o.h-h)<1.2)
  const ahead=new Map()
  function path(o){
   let steps=ahead.get(o)
   if(steps)return steps
   steps=[]
   for(let j=1;j<=10;j++)steps.push(locate(o.r,o.t+j*.12,600))
   ahead.set(o,steps);return steps
  }
  for(const a of items){a.r.wait42=a.r.yield42==='pass'?(a.r.wait42||0)+dt:0;a.r.yield42=false}
  for(let i=1;i<active.length;i++)for(let j=0;j<i;j++){
   const a=active[i],b=active[j],dist=(u,v)=>(u.x-v.x)**2+(u.y-v.y)**2
   if(dist(a,b)>4.2**2||abs(a.h-b.h)>1.2)continue
   const go=travels37(a),run=travels37(b),near=go&&run?.56:.5
   // 매표 계산대 앞 한 줄 폭: 표를 산 사람이 돌아 나와 지나갈 때까지 다음 사람은 줄 자리에서 옆으로만 비켜 줌
   if(lobby&&go&&run&&a.q.tag==='ticket'&&b.q.tag==='ticket'&&face(a,b)<-.3&&dist(a,b)<1.4**2){
    const into=Math.cos(a.q.yaw)>Math.cos(b.q.yaw)?a:b,back=into===a?b:a
    if(back.y<into.y+.1)into.r.yield42='pass'
    continue
   }
   // 검표기 앞에 선 사람을 기다리던 사람은, 앞사람이 돌아 나와 곁을 지나갈 때까지 그대로 기다림(움직이자마자 마주 들어가 틈에서 부딪혔음)
   if(lobby&&go&&run){
    const held=(o,w)=>o.r.for42===w.id&&(o.r.wait42||0)<6&&dist(o,w)<2**2&&(w.x-o.x)*sin(o.q.yaw)-(w.y-o.y)*cos(o.q.yaw)>.1
    const o=held(a,b)?a:held(b,a)?b:null
    if(o){o.r.yield42='pass';continue}
   }
   // 마주 오는 둘은 한 줄에서 기다려도 못 지나감: 기다리지 않고 서로 오른쪽으로 비켜 지나감(yieldLane)
   // 에스컬레이터에 탄 사람끼리는 비탈에서 간격이 조금 줄 뿐 엇갈림이 아님(서로 양보하다 타는 곳에서 220초 멈췄음). 하루 종일 서 있는 직원은 길이 처음부터 비켜 감
   if(lobby&&(!go&&!run||a.k==='duty'||b.k==='duty'||a.k==='ride'&&b.k==='ride'||go&&run&&face(a,b)<-.7))continue
   const A=path(a),B=path(b)
   let p=Infinity,q=Infinity,conflict=false
   for(let k=0;k<A.length;k++){
    const u=A[k],v=B[k]
    if(!u||!v||abs(u.h-v.h)>1.2)break
    p=min(p,dist(u,b));q=min(q,dist(v,a))
    if(dist(u,v)<near**2&&(!lobby||dist(u,v)<dist(a,b)-.02))conflict=true // 한 줄로 같은 빠르기로 가면 간격이 그대로
   }
   if(!conflict||(!lobby||go&&run)&&max(p,q)<.57**2)continue // 계산대에 선 앞사람이 돌아 나올 때는 뒷사람이 다가서지 않고 줄 자리에서 끝까지 기다림
   // 한 줄로 앞뒤로 가는 둘은 언제나 뒷사람이 기다림: 에스컬레이터에 막 타려는 앞사람이 뒷사람에게 양보하느라 끝없이 서 있어, 뒤로 몇 명이 한 자리에 겹쳤음(8층 내려가는 곳, 12/30)
   const fore=go&&run&&face(a,b)>.7?(b.x-a.x)*sin(a.q.yaw)-(b.y-a.y)*cos(a.q.yaw):0
   const wait=!lobby&&abs(fore)>.3?fore>0?a:b:lobby&&go!==run?go?a:b:a.k!=='walk'&&q>.57**2?b:b.k!=='walk'&&p>.57**2?a:p<q?a:b
   wait.r.yield42=true
   if(lobby&&go!==run)wait.r.for42=(wait===a?b:a).id
  }
 }
 function linger(dt){
  if(!nav?.bins||!(dt>0)||dt>1)return
  const h=G.PEOPLE_FLOOR[key].ground
  if(garden42())crossings42(h,dt)
  for(const o of items){
   const r=o.r;if(!travels37(o)||abs(o.h-h)>1.45){r.halt=r.still=false;if(r.lag)r.lag=max(0,r.lag-dt*.5);continue}
   const lag=r.lag||0
   // 1~3층: 매장 일행과 5 cm 차이로 서로 못 지나가 4초 넘게 마주 서 있으면, 매장 손님끼리 지나는 간격(0.5 m)까지는 지나감(정문 안에서 111초 마주 서 있었음)
   const tight=f<4&&r.face6>4
   const stop=lag=>{
    const q=locate(r,elapsed-lag,600);if(!q)return false
    const w=offsets.get(o.id),X=260+q.x+(w?w[0]:0),Z=18-q.y+(w?w[1]:0),x=260+o.x,z=18-o.y,k=nav.bin(X,Z),shut=(a,b,R)=>{const d=(a-X)**2+(b-Z)**2;return d<R*R&&d<(a-x)**2+(b-z)**2-1e-6}
    if(w&&hypot(w[0],w[1])>.12&&!nav.free(X,Z,.2)&&nav.free(x,z,.2))return 2 // 비켜 선 채 나아가면 벽·화분에 닿음: 제 줄로 돌아올 때까지 섬
    for(let i=k-90;i<=k+90;i+=90)for(let j=i-1;j<=i+1;j++)for(const v of nav.bins[j]||[])if(!v.ghost&&v.f&&(shut(v.x,v.y,tight?.505:globalThis.Service38A3?.enabled===false?.537:.55)||shut(v.rx,v.ry,tight?.5:globalThis.Service38A3?.enabled===false?.51:.52)))return 2
    return items.some(v=>v!==o&&(v.k!=='walk'||v.r.halt||Math.cos(v.yaw-o.yaw)>.3/* 같은 쪽으로 가면 뒤가 기다림 */||(!!v.r.lag===!!r.lag?v.id<o.id:!v.r.lag))/* 늦어진 쪽이 양보 */&&abs(v.h-o.h)<1.2&&shut(260+v.x,18-v.y,.5))
   }
   const why=garden42()&&r.yield42?3:stop(lag);r.still=!!why;r.halt=why===2;r.face6=why===2||r.cut40?(r.face6||0)+dt:max(0,(r.face6||0)-dt*2);r.cut40=false// 매장 사람 때문에 선 이 뒤에는 일행도 같이 섬
   if(why){
    // The eight-second catch-up rule applies only to other scheduled routes.
    // Never advance into a floor visitor, including a stationary companion.
    if(garden42()&&why>=2||lag<90/* 20초를 다 쓰면 더 안 기다려, 에스컬레이터에 막 탄 앞사람 몸으로 걸어 들어갔음(7층 710·712, 0.33 m) */&&(why===2||lag<8||globalThis.Service38A3?.enabled!==false))r.lag=lag+dt
   }
   else if(lag>0){const less=max(0,lag-dt*.35);if(!stop(less))r.lag=less}
  }
 }
 function tick(dt){
  elapsed+=dt
  if(!w)return
  const cycle=w.halls&&G.Day33?.night362?.screen
  if(!cycle)linger(dt)
  // 한 걸음에 시간표가 거꾸로 가지 않게: 늦춤이 여러 곳(linger·문 앞 기다림·people40)에서 겹쳐 흐른 시간보다 커지면 뒤로 걸었음(5층 80514, 179도, 12/29)
  if(!cycle&&dt>0&&dt<1)for(const o of items){const r=o.r;if(r.lag&&r.lag8!=null)r.lag=min(r.lag,r.lag8+dt);r.lag8=r.lag||0}
  const items36=cycle?cycle.visible(key,G.Day33.minute,G.B5?.C):w.at(elapsed)
  let next=cycle?(G.Audit39?.cinema?.(items36,elapsed,w,true)||items36):G.Audit36?.centerList(f,w,elapsed,items36)||items36
  const previous=new Set(items.map(o=>o.id))
  for(const o of next)if(!previous.has(o.id))o.r.lag8=null
  // 나오는 문 앞에 먼저 나온 사람이 아직 서 있으면(매장 손님에 막힘) 그 위에 겹쳐 나타났음(5층 벤치 앞 5 cm, 12/27) → 자리가 빌 때까지 문 안에서 기다렸다 나옴
  if(!cycle&&previous.size&&dt>0&&dt<1){
   const put=next.filter(o=>previous.has(o.id)||o.r.role!=='guest'),late=next.filter(o=>!previous.has(o.id)&&o.r.role==='guest')
   if(late.length){for(const o of late)if((o.r.lag||0)<150/* 30초가 지나면 겹친 채 나왔음(5층 80502·80500 사이 0.05 m) */&&put.some(b=>abs(b.h-o.h)<1.2&&(b.x-o.x)**2+(b.y-o.y)**2<.56**2))o.r.lag=(o.r.lag||0)+dt;else put.push(o)
    if(put.length<next.length){const ok=new Set(put);next=next.filter(o=>ok.has(o))}}
  }
  const active=new Set(next.map(o=>o.id))
  if(!cycle&&dt>0&&dt<1)for(const o of items){
   if((w.floor&&w.floor!==o.level)||o.r.role!=='guest'||active.has(o.id))continue
   for(const fn of listeners)fn('out',o.r.exit,o.r.id,o.r.profile,o.r.p,key)
   link.put(f,o.r.exit,view.actors.get(o.id)||o.r.profile,elapsed,'fromCenter')
  }
  if(!cycle)for(const o of next){
   if(o.r.role!=='guest')continue
   if(!previous.has(o.id))link.arrive(o.level,o,elapsed,!dt||w.floor&&w.floor!==o.level,()=>{
    for(const fn of listeners){const profile=fn('in',o.r.spawn,o.r.id,null,o.r.start,key);if(profile)return profile}
   })
   o.personId=o.r.profile?.id??80000+o.id
  }
  items=next
  if(!nav)nav=G.People6?.live?.sim?.frames?.[key]?.nav
  if(nav?.insert){
   nav.path6=true
   const now=new Set(),h=G.PEOPLE_FLOOR?.[key]?.ground||0
   // The shop walker steers at 8 Hz. Reserve its approach for the next few steps
   // as well as the current footprint, without removing any shop walkers.
   function reserveAt(i,x,y,yaw,moving=true){
    const a=ghosts.get(i)||{id:80000+i,ghost:1,path6:1,role:'ghost',tray:false,bin:-1,park:null,born:-1,stamp:0,master:{stamp:0}}
    a.px=a.x??260+x;a.py=a.y??18-y;a.x=260+x;a.y=18-y;a.a=yaw;a.way6=moving/* 서 있는 사람 둘레에서는 안 멈춤 */;nav.insert(a)
    now.add(i);ghosts.set(i,a)
   }
   for(const o of items){
    if(abs(o.h-h)>1.45||o.k==='wc')continue
    // 비켜 선 만큼을 얹은 자리로 재고 도로 뺌: 전에는 안 얹고 재서, 막힌 장에서는 비킨 거리가 두 번 더해지고 풀린 장에서는 빠져 몸이 옆으로 튀었음(12/30)
    const side=offsets.get(o.id)||[0,0]
    o.x+=side[0];o.y-=side[1];G.People40?.center(nav,o,ghosts.get(o.id),dt);o.x-=side[0];o.y+=side[1]
    // 비켜 선 만큼(offsets) 옮긴 자리를 맡음: 전에는 시간표 자리를 맡아, 34 cm 비켜 선 사람 몸으로 매장 일행이 걸어 들어왔음(7층 277.5,-33.4, 0.26 m)
    reserveAt(o.id,o.x+side[0],o.y-side[1],o.yaw,travels37(o)&&!o.r.halt)
    if(cycle)continue
    if(o.speed<.01&&o.q.b-o.t>1.6||o.r.halt||o.r.still)continue// 멈춰 기다리는 동안은 앞길을 비워 줌: 앞사람이 빠져나갈 수 있게
    let x=o.x,y=o.y
    for(let j=1;j<=5;j++){
     const p=locate(o.r,elapsed-(o.r.lag||0)+j*.32,600)
     if(!p||abs(p.h-h)>1.45)break
     if((x-p.x)**2+(y-p.y)**2<.07)continue
     const X=260+p.x,Z=18-p.y,k=nav.bin(X,Z)
     let blocked36=false
     for(let u=k-90;u<=k+90&&!blocked36;u+=90)for(let m=u-1;m<=u+1;m++){
      if(nav.bins[m]?.some(v=>!v.path6&&((v.x-X)**2+(v.y-Z)**2<.60**2||(v.rx-X)**2+(v.ry-Z)**2<.53**2))){blocked36=true;break}
     }
     if(blocked36)break
     reserveAt(o.id+j*100000,p.x,p.y,p.yaw);x=p.x;y=p.y
    }
   }
   for(const [id,a]of ghosts)if(!now.has(id)){nav.remove(a);ghosts.delete(id)}
  }
  if(cycle)return
  if(G.B5?.level===key){
   const C=G.B5.C
   // commons' poster player also sends its own dim level after advance().
   if(C?.hallDim&&w.halls&&!unDim){
    const old=C.hallDim
    const schedule=(n,v)=>old.call(C,n,w?.halls?.[n-1]?w.light(n,elapsed):v)
    C.hallDim=schedule;unDim=()=>{if(C.hallDim===schedule)C.hallDim=old}
   }
   sync(C,items,w,elapsed)
  }
 }
 L.onFloor=function(s){
  leave()
  const i=parseInt(s),on=/^[1-8]F$/.test(s)&&(i<=3||G.Garden6)
  const plans=G.PEOPLE_FLOOR,original=plans?.[s],reserve=on&&original&&(i===1||i>=4)
  if(on)w=i<4?create():G.Garden6.create(i)
  if(on)G.Audit36?.center(i,w,G.Cinema6)
  if(on&&i<=3)G.Home38?.movie?.(w,G.Cinema6,{toSeat,out,downstairs,pinch,gate})
  if(reserve)plans[s]=reserved(original,i,w,elapsed)
  try{old.onFloor?.call(L,s)}finally{if(reserve)plans[s]=original}
  if(w?.held6){const f=G.People6?.live?.sim?.frames?.[s];if(f)for(const i of w.held6)f.rests[i].owner={id:80000,role:'ghost',state:'center6',f}}
  if(!on)return
  key=s;f=i;w.lane6=lanes6(w,original?.ground||0)
  // 층을 여는 순간(아직 안 그림) 걷고 있는 사람 자리에 혼자 온 손님이 놓였으면, 첫 그림 전에 가까운 빈 칸에서 시작하게 함
  {const F=G.People6?.live?.sim?.frames?.[s],n=F?.nav,keep=F?.p.keep6
   if(n&&keep?.length)for(const a of G.People6.live.sim.active){
    const hit=(x,z)=>keep.some(q=>(q[0]-x)**2+(q[1]-z)**2<.72)
    if(a.f!==F||a.role!=='guest'||a.party29||a.chair>=0||a.cart7||a.x!==a.px||!hit(a.x,a.y))continue
    let best=9,b=-1;for(let j=0;j<n.N;j++){const d=(n.X[j]-a.x)**2+(n.Y[j]-a.y)**2;if(d<best&&!hit(n.X[j],n.Y[j])&&n.free(n.X[j],n.Y[j],.3)&&!n.near(n.X[j],n.Y[j],a,.6)){best=d;b=j}}
    if(b>=0){a.x=a.px=a.rx=n.X[b];a.y=a.py=a.ry=n.Y[b];a.field=null;n.insert(a)}
   }}
  const live=G.People6?.live,batch=live?.batch?.models?live.batch:null
  view=makeView(T,K,w,i,batch,G.PEOPLE_FLOOR?.[key]?.ground||0)
  unDoor=G.AutoDoor26?.people?.(()=>items);tick(0)
 }
 L.outside=function(...args){leave();return old.outside?.apply(L,args)}
 L.advance=function(dt,...args){
  if(dt>0)tick(dt)
  const result=old.advance?.call(L,dt,...args)
  if(w&&dt>0&&!(w.halls&&G.Day33?.night362)){link.shop(f,G.People6?.live,elapsed);yieldLane(dt)}
  return result
 }
 L.paint=function(s,R,cam,C){
  const base=()=>old.paint?.call(L,s,R,cam,C)
  if(w?.halls&&G.Day33?.night362)return base()
  if(!view||key!==s||C?.photoExterior)return base()
  drawn=view.paint(R,cam,items.filter(o=>inCut(o,C)),elapsed,base)
 }
 L.settle=()=>view?Promise.all([old.settle?.(),view.loaded]):old.settle?.()
 L.stats=()=>{const s=old.stats?.()||{};return w?{...s,center:items.length,centerDrawn:drawn,visible:(s.visible||0)+items.length}:s}
 return L.center6={transfers:link.stats,get world(){return w},lane:(x,z,r)=>!!w?.lane6?.(x,z,r),get time(){return elapsed},get view(){return view},get poses(){return items},handoff(fn){listeners.add(fn);return ()=>listeners.delete(fn)}}
}

const api={direct,fittings,create,H,makeView,install,sync,closest,Route,make,locate,shift,planner,at,pos,rnd,heading,dist,ease,clip,N,E,W,S};G.Cinema6=api;if(typeof module!=="undefined")module.exports=api
})(globalThis)
