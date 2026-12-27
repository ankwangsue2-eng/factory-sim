;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {min,max,hypot,sin,cos}=Math
// The coat-check party has a separate A11/A12 prop path in foodhall.js.
// Keep that actual prop in its owner's array even while the adjacent seat is held.
let held=new WeakMap()
C.resetters.push(()=>held=new WeakMap())
C.reserve=g=>{
 if(!g?.q||!g.b||!g.c||!g.own)return false
 const q=g.q
 q.id37??=++B.serial
 g.stable38=true;g.by=B.key(g.b);held.set(q,g)
 C.log('set-aside',{id:q.id37,by:g.by,kind:q.kind,at:g.t0,seat:[g.c.x,g.c.z]})
 return true
}
C.collectBag=(g,t)=>{
 if(held.get(g.q)===g&&g.end38==null)g.end38=t
}
C.bench=(a,q,P,H,base,t)=>{
 const g=held.get(q)
 if(!g||g.b!==a)return
 const c=g.c,r=g.own,sign=(c.x-r.x)*cos(r.a)-(c.z-r.z)*sin(r.a)>.1?1:-1
 const h=(q.floor??0)-base*H+.013
 const chair=[c.x+c.back[0]*(c.off??0),h+.445,c.z+c.back[1]*(c.off??0)]
 const feet=[r.x+cos(r.a)*sign*.29-r.back[0]*.17,h,r.z-sin(r.a)*sign*.29-r.back[1]*.17]
 const set=C.ease((t-g.t0+.83)/1.12),floor=g.t1==null?0:C.ease((t-g.t1)/1.15)
 const get=g.end38==null?0:C.ease((t-g.end38)/1.08)
 let v=C.mix(P,C.mix(chair,feet,floor),set*(1-get))
 v[1]+=.089*sin(Math.PI*set)+.111*sin(Math.PI*floor)+.082*sin(Math.PI*get)
 if(g.last&&t>=g.time&&t-g.time<.23){
  const near=[g.last[0]+a.rx-g.body[0],g.last[1],g.last[2]+a.ry-g.body[1]],far=p=>hypot(...v.map((x,j)=>x-p[j]))
  if(far(near)<far(g.last))g.last=near // 걷는 몸을 따라간 만큼은 빼고 잼
  const l=far(g.last)
  if(l>(t-g.time)*1.72)v=C.mix(g.last,v,1.72*(t-g.time)/l)
 }
 const err=hypot(...v.map((x,j)=>x-P[j]))
 g.time=t;g.last=v;g.body=[a.rx,a.ry]
 if(get>=1&&err<.006){
  held.delete(q)
  C.log('worn-again',{id:q.id37,kind:q.kind,by:g.by,t})
 }
 for(let j=0;j<3;j++)P[j]=v[j]
}
})(globalThis)
