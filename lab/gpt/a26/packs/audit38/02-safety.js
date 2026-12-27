;(function(G){
'use strict'
const E=G.Audit38,A=G.Audit36
if(!E)return
const {abs,hypot,min,max,sin,cos,atan2,PI}=Math
const clamp=x=>min(1,max(0,x))
const rigs=new Map()
function fixtures(T,k){
 const S=G.Stair1910,i=S.levels.indexOf(k),h=S.heights[i]
 const root=new T.Group(),materials=new Map(),solids=new Set()
 function mesh(parent,geo,color){
  if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color}))
  const obj=new T.Mesh(geo,materials.get(color));solids.add(geo);parent.add(obj);return obj
 }
 const cube=new T.BoxGeometry()
 function box(par,x,y,z,w,b,d,c){
  const o=mesh(par,cube,c)
  o.scale.set(w,b,d);o.position.set(x,y,z);return o
 }
 const lamps=[],shutters=[],doors=[],markers=[]
 for(const lane of ['A','B']){
  const x=lane==='A'?281.2:318.8
  // Vestibule opening is 1.40 m wide. The sliding pair parks against
  // the opaque wall, clear of both the stair and the landing.
  for(const z of [-47.60,-49.80]){
   for(const s of [-1,1]){
    let panel=new T.Group();root.add(panel)
    panel.position.set(x+.35*s,h,z)
    box(panel,0,1.12,0,.688,2.24,.046,0x465858)
    box(panel,0,1.47,.031,.44,.45,.027,0x9bc1bf)
    box(panel,0,1.47,-.031,.44,.45,.027,0x9bc1bf)
    box(panel,0,1,.058,.51,.052,.04,0xb9c9bd)
    box(panel,0,.25,.03,.65,.28,.014,0x9aa6a5)
    doors.push({x,z,s,panel,lane})
   }
   box(root,x,h+2.33,z,1.48,.14,.16,0x304747)
   box(root,x,h+2.5,z,.65,.21,.13,0x008361)
   for(const u of [-1,1])box(root,x+.04,h+2.5+.035*u,z+.075,.12,.024,.02,0xf3fff4).rotation.z=-u*.62
   box(root,x-.06,h+2.50,z+.075,.19,.027,.024,0xf3fff4)
   lamps.push(box(root,x+.53,h+2.49,z,.11,.11,.11,0xee6246))
  }
  for(let n=0;n<3;n++)for(let s of [-1,1])box(root,x+s*.13,h+.055,-46.91+.62*n,.041,.012,.39,0x2ca47a).rotation.y=s*.83
 }
 const data=G.sectionFloors12?.[parseInt(k)-1],local=data?.['unit'+parseInt(k)],layouts=local?.shutters||data?.plan197?.shutters||[]
 for(const e of layouts){
  const pts=e.line
  if(!pts)continue
  for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],[c,d]=pts[j],len=hypot(c-a,d-b)
   if(len<.06)continue
   const v=new T.Group()
   v.position.set(260+(a+c)*.5,h+3,18-(b+d)*.5);v.rotation.y=atan2(d-b,c-a);root.add(v)
   box(v,0,-1.5,0,len,2.99,.042,0x909b9c)
   for(let m=0;m<18;m++)box(v,0,-.16*m-.09,0,len,.012,.057,0x6e7877)
   box(v,0,-2.96,0,len,.062,.065,0x634842)
   shutters.push({v,len})
  }
 }
 const prop=(col,aid)=>{
  const v=new T.Group();root.add(v)
  if(aid){
   box(v,0,.52,-.305,.485,.56,.06,0xe59131)
   for(const s of [-1,1]){
    box(v,.217*s,.185,0,.058,.11,.88,0x453f39).rotation.x=-.32
    box(v,.206*s,.69,-.34,.042,.7,.04,0xdab454)
   }
  }else{
   box(v,0,1.04,-.17,.36,.11,.04,col)
   box(v,0,1.21,-.157,.34,.052,.04,0xf3f5bf)
   box(v,.32,.98,.16,.055,.48,.055,0xff7d31).rotation.x=1.1
  }
  return v
 }
 function update(d,here){
  const t=d.time
  for(const w of doors)w.panel.position.x=w.x+w.s*(.35+.74*clamp((t-.25)/1.15))
  // An obstruction anywhere in the shutter footprint keeps it above head height.
  for(const w of shutters){
   const a=w.v.rotation.y,p=w.v.position,blocked=here.some(q=>{
    const x=q.v.x-p.x,z=q.v.z-p.z
    return abs(x*cos(a)-z*sin(a))<w.len*.5+.52&&abs(x*sin(a)+z*cos(a))<.55
   })
   w.v.scale.y=max(.001,min(blocked?.24:1,clamp((t-2)/9)))
  }
  for(const lamp of lamps)lamp.visible=Math.floor(t*1.8)%2===0
  let j=0
  for(const o of markers)o.visible=false
  for(const q of here){
   const a=q.avatar
   if(q.chair||q.escort||d.guide[q.lane]===q.id){
    if(!markers[j])markers[j]=prop(0xe5be43,q.chair)
    let v=markers[j++]
    if(v.userData.chair!==q.chair){
     root.remove(v);v=markers[j-1]=prop(0xe5be43,q.chair);v.userData.chair=q.chair
    }
    v.visible=!q.chair||q.v.state==='stairs'||q.v.state==='landing'
    v.position.set(q.v.x,q.v.y,q.v.z);v.rotation.y=a.ra
   }
  }
 }
 return {root,update,doors,shutters,dispose(){for(const v of solids)v.dispose();for(const v of materials.values())v.dispose();root.removeFromParent()}}
}
E.fixtures=fixtures
E.clean=()=>{for(const rig of rigs.values())rig.dispose();rigs.clear()}
E.paint=(T,scene,batch,control,camera,renderer,key,ground)=>{
 const d=E.run
 if(!d)return false
 let rig=rigs.get(key)
 if(!rig){rig=fixtures(T,key);rigs.set(key,rig)}
 const S=G.Stair1910,h=S.heights[S.levels.indexOf(key)],list=[],here=[]
 const box=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const sphere=new T.Sphere(new T.Vector3(),1.3)
 for(const p of d.pax){
  const v=p.v,a=p.avatar
  if(!v||v.floor!==key&&!(v.state==='stairs'&&v.y>=h-.3&&v.y<h+3.1))continue
  here.push(p)
  sphere.center.set(v.x,v.y+.88,v.z)
  if(!box.intersectsSphere(sphere))continue
  a.lift6=v.y-ground;a.screenHeight=360;a.tier=2
  list.push(a)
 }
 rig.update(d,here)
 // Rendering borrows the current full body batch. Return it to its former
 // parent after this pass, including a switch from a basement floor.
 const old=batch.mesh.parent,R=renderer,ac=R.autoClear,ir=R.info.autoReset
 const overlay=rig.root
 try{
  G.People6Kit.setup(!key.startsWith('B'),ground)
  overlay.add(batch.mesh);control.latest=list
  batch.update(list,list.length,d.time,0)
  const chair=here.find(p=>p.chair)
  A.accessibility?.(T,overlay,chair&&chair.v.state!=='stairs'&&chair.v.state!=='landing'?[chair.avatar]:[],chair?.v.y||ground)
  R.autoClear=false;R.info.autoReset=false;R.render(overlay,camera)
 }finally{
  if(old)old.add(batch.mesh);else batch.mesh.removeFromParent()
  R.autoClear=ac;R.info.autoReset=ir
 }
 return true
}
E.locate=(id,t)=>{
 const p=E.run?.people.get(id)
 return !p?null:t==null?p.v:E.sample(p,t-p.start)
}
E.focus=async(id,width=5)=>{
 const b=E.locate(id)
 if(!b)return false
 if(G.People6?.live?.key!==b.floor)await G.enterFloor(b.floor)
 const a=E.locate(id)
 G.setPose([a.x,a.y+.92,a.z,-.82,.69,width]);return a
}
})(globalThis)
