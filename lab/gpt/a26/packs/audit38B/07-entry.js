;(function(G){
'use strict'
const A=G.Audit36,B=G.Audit37,C=G.Audit38B;if(!C)return
const {abs,min,max,hypot,cos,sin,atan2}=Math
C.queueCell=(f,id)=>{
 const n=f.nav,prior=f.spawn36||[],v=f.spread38??=[]
 if(!f.extended38){
  const seen=new Uint8Array(n.N)
  for(const p of prior){
   const k=n.nearest(p[0],p[1],.85)
   if(k>=0&&!seen[k]){v.push([k,0,p]);seen[k]=1}
  }
  for(let i=0;i<v.length;i++){
   const [k,d,p]=v[i];if(d>=13)continue
   for(let j=8*k;j<8*k+n.deg[k];j++){
    const h=n.links[j]
    if(!seen[h]){seen[h]=1;v.push([h,d+1,p])}
   }
  }
  f.extended38=true
 }
 for(let r=0;r<v.length;r++){
  const [i,,p]=v[(r+(f.last38||0))%v.length],x=n.X[i],z=n.Y[i]
  if(!n.free(x,z,.39)||n.near(x,z,null,.85)||(f.p.keep6||[]).some(q=>hypot(q[0]-x,q[1]-z)<1.2))continue
  f.last38=(r+1+(f.last38||0))%v.length
  return [x,z,atan2(p[0]-x,p[1]-z)]
 }
}
const first=B.startCell
B.startCell=(f,id)=>first(f,id)||C.queueCell(f,id)
// A physical gap between the drawer face and the cabinet. Do not alter merchandise or UVs.
B.face=o=>{
 if(o.face38)return o.face38
 const a=o.m?.elements
 if(!a||o.item||o.merchandisingRow)return o.m
 const w=hypot(a[0],a[1],a[2]),h=hypot(a[4],a[5],a[6]),d=hypot(a[8],a[9],a[10]),s=min(w,d)
 if(h<.09||h>1.55||s<.001||s>.032||max(w,d)<.19||max(w,d)>2.55)return o.m
 const q=o.m.clone(),axis=w<d?0:8
 for(let j=0;j<3;j++)q.elements[axis+j]*=1+.0042/s
 return o.face38=q
}
C.handles=new Map();C.resetters.push(()=>C.handles.clear())
C.handle=(a,q,m,p,floor,t,sit)=>{
 const id=q.id37??=++B.serial,prev=C.handles.get(id)
 if(prev&&prev.key!==B.key(a))return p
 let origin=q.rest38
 if(!origin&&sit>.77)origin=q.rest38={at:t,p:floor.slice(),x:a.rx,z:a.ry}
 let target=p
 if(origin){
  const dist=hypot(origin.x-a.rx,origin.z-a.ry)
  let v=C.ease((.86-sit)/.75)
  if(sit<.84&&origin.start==null)origin.start=t
  if(sit>=.86)origin.start=null
  if(origin.start!=null)v=max(v,C.ease((t-origin.start)/.85))
  target=C.mix(origin.p,p,v)
  if(v>=1||dist>1)q.rest38=null
 }
 if(prev&&t>prev.t&&t-prev.t<.32){
  // 짐이 움직일 수 있는 거리는 몸을 기준으로 잼: 몸이 가고 돈 만큼은 그대로 따라감(세상 기준이면 느린 화면에서 멈춰 돌 때 짐이 손에서 0.2 m 떨어졌음, 12/27)
  let from=prev.p
  if(!origin&&sit<.05&&prev.x!=null&&hypot(a.rx-prev.x,a.ry-prev.z)<1.2){
   const w=a.ra-prev.ra,c=cos(w),n=sin(w),u=prev.p[0]-prev.x,v=prev.p[2]-prev.z
   from=[a.rx+c*u+n*v,prev.p[1],a.ry-n*u+c*v]
  }
  const l=hypot(...target.map((x,j)=>x-from[j]))
  if(l>(t-prev.t)*1.68)target=C.mix(from,target,(t-prev.t)*1.68/l)
 }
 C.handles.set(id,{key:B.key(a),t,x:a.rx,z:a.ry,ra:a.ra,p:target.slice(),mode:q.rest38?'chair':'hand',floor:a.f?.key})
 if(C.handles.size>8192)C.handles.delete(C.handles.keys().next().value)
 return target
}
// Retain the speed limit even when another prop controller changes the actor's arm state.
const wrist=B.wrist
B.wrist=(a,m,w,d,socket,old,dt,t,...args)=>{
 const prev=old.world37&&Array.from(old.world37)
 ;[w,d]=wrist(a,m,w,d,socket,old,dt,t,...args)
 if(prev&&dt>0&&dt<.22){
  const p=C.world(a,w),r=hypot(...p.map((q,i)=>q-prev[i]))
  if(r>1.925*dt)w=C.local(a,C.mix(prev,p,1.925*dt/r))
 }
 return [w,d]
}
})(globalThis)
