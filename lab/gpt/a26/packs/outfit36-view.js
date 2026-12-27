/* AN'S · 실제 상품 접점과 인물 장면에 붙이는 표시. 별도 손님 복제나 고정된 거울 사진은 사용하지 않는다. */
;(function(G){
'use strict'
const O=G.Outfit35,D=G.O36_DATA
if(!O||!G.Outfit36)return
const {sin,cos,PI,min,max,hypot}=Math
function mount(L,{T,scene}){
 const parts=new Map(),reserved=new Map(),mirrors=new Map(),active=new Set(),quality=new Map()
 const ground=G.PEOPLE_FLOOR?.[L.key]?.ground??G.PEOPLE_TOUCH?.[L.key]?.ground??0
 const root=new T.Group();root.name='체험 품목 · '+L.key;scene.add(root)
 if(['8F','9F','10F'].includes(L.key)){
  const light=new T.DirectionalLight(0xfff8e8,.64);light.position.set(3,6,4)
  root.add(light,new T.HemisphereLight(0xfffbf4,0xeee0cf,.52))
 }
 const shelfCache=new T.Box3(),sz=new T.Vector3()
 function add(k,o){
  if(!parts.has(k)){const m=o();root.add(m);parts.set(k,m)}
  const m=parts.get(k);m.visible=true;active.add(k);m.scale.setScalar(1);m.rotation.set(0,0,0)
  return m
 }
 function goods(k,it){
  const g=add(k+'-'+it.sku.id+'-'+it.sku.색,()=>O.object(T,it.kind,it.sku,it.p))
  g.userData.outfit36={serial:it.serial,id:it.sku.id,ink:it.sku.색}
  return g
 }
 function box(w,h,d,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.72}));return m
 }
 function shelf(it,view){
  const s=it.s
  if(!it.u&&s.who!=null&&it.place==='shelf')return
  if(view&&s){
   const row=reserved.get(s)
   if(!row||row.view!==view||!view.hidden?.has(s)){
    if(!view.can(s)){quality.set(s.i,'stamp unavailable');return}
    view.move(s,'hand')
    const mesh=view.held?.get(s)?.mesh
    if(mesh)mesh.visible=false
    reserved.set(s,{view});quality.set(s.i,view.hidden?.has(s)?'masked':'unmapped')
   }
  }
  if(it.place!=='shelf')return
  const obj=goods('shelf'+s.i,it),a=s.yaw??0
  // 원점은 물건을 잡는 곳이다. 바닥이 선반 상면과 맞도록 가방·신발·소품의 높이를 잰다.
  obj.position.set(0,0,0);obj.rotation.y=a
  if(it.kind==='옷')obj.rotation.y=a+PI/2
  shelfCache.setFromObject(obj);shelfCache.getSize(sz)
  const top=s.at[1]-s.size[1]*.5,yy=it.kind==='옷'?s.at[1]+min(.22,s.size[1]*.35):top-shelfCache.min.y+.003
  obj.position.set(s.at[0],yy,s.at[2])
  if(['시계','반지'].includes(it.kind)){
   const holder=add('pad'+s.i,()=>box(.119,.014,.106,0x43424a))
   holder.position.set(s.at[0],top-.005,s.at[2]);holder.rotation.y=a
  }
 }
 function makeMirror(id,w,h,small){
  const group=new T.Group(),rim=box(w+.03,h+.03,.017,0x987551)
  const rtt=new T.WebGLRenderTarget(288,small?336:648,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
  const geom=new T.PlaneGeometry(w,h)
  const attr=geom.attributes.uv;for(let i=0;i<attr.count;i++)attr.setX(i,1-attr.getX(i))
  const face=new T.Mesh(geom,new T.MeshBasicMaterial({map:rtt.texture,color:0xf2f8fb,side:T.DoubleSide,toneMapped:false}))
  face.position.z=.011;group.add(rim,face)
  if(small){const stem=box(.026,.31,.03,0xb29d7b);stem.position.y=-h*.5-.145;group.add(stem)}
  group.name='실시간 거울 '+id;root.add(group)
  const cam=new T.OrthographicCamera(-w*.5,w*.5,h*.5,-h*.5,.025,3.3)
  const obj={rtt,group,cam,face};mirrors.set(id,obj);return obj
 }
 function reflect(ctx,u){
  const {s,a,kind}=u,q=D.mirrors.find(v=>v[0]===L.key&&v[1]===s.i)
  if(!q)return
  let [,,x,z,angle,w,h,small]=q
  const wrist=kind==='시계'||kind==='반지'
  if(wrist||small||hypot(x-a.rx,z-a.ry)>2.48){
   small=1;angle=s.a+PI
   x=s.x+.73*sin(s.a);z=s.z+.73*cos(s.a);h=wrist?.375:.614;w=wrist?.416:.48
  }
  const idx=s.i,entry=mirrors.get(idx)||makeMirror(idx,w,h,small)
  const {group,cam,rtt}=entry
  const Y=ground+(small?(wrist?1.21:1.463):.161+h*.5),nx=sin(angle),nz=cos(angle)
  group.position.set(x,Y,z);group.rotation.y=angle;group.visible=true
  if(!ctx.renderer||!ctx.camera)return
  const world=new T.Vector3(x,Y,z).applyMatrix4(ctx.camera.matrixWorldInverse).applyMatrix4(ctx.camera.projectionMatrix)
  if(Math.abs(world.x)>2.1||Math.abs(world.y)>2.2||Math.abs(world.z)>2.1)return
  // 같은 프레임의 실제 스켈레톤과 소품을 거울 반대편의 카메라로 한 번 더 그린다.
  const cx=(a.rx-x)*nz-(a.ry-z)*nx,side=max(-.18,min(.18,cx))
  cam.position.set(x+.019*nx+side*nz,Y,z+.019*nz-side*nx)
  if(kind==='신발'&&!small){
   const visible=max(h,1.74*(a.stature||1)+.065)
   cam.top=.5*visible;cam.bottom=-cam.top;cam.left=-w*visible/(2*h);cam.right=-cam.left
   cam.position.y=ground+cam.top-.032;cam.updateProjectionMatrix()
  }
  cam.lookAt(cam.position.x+nx,cam.position.y,cam.position.z+nz)
  if(wrist){
   const target=new T.Vector3(a.rx+.31*sin(a.ra),ground+1.175,a.ry+.31*cos(a.ra))
   cam.position.copy(target).add(new T.Vector3(-.24*nx,.36,-.24*nz))
   cam.lookAt(target)
  }
  cam.updateMatrixWorld()
  const R=ctx.renderer,old=R.getRenderTarget(),bg=scene.background,clear=R.autoClear
  const vis=[]
  for(const e of mirrors.values()){vis.push([e.group,e.group.visible]);e.group.visible=false}
  try{
   R.autoClear=true;scene.background=new T.Color(0xcedad9)
   R.setRenderTarget(rtt);R.clear();R.render(scene,cam)
  }finally{
   R.setRenderTarget(old);R.autoClear=clear;scene.background=bg
   for(let [m,v] of vis)m.visible=v
  }
  entry.serial=u.serial36;entry.frame=R.info.render.frame
 }
 function staffPiece(a,v,hand){
  if(!v.employee||!v.carry)return
  const u=v.u,sku=v.carry,k='staff'+a.id
  const m=sku.id==='매장 견본'?add(k+'sample',()=>box(.13,.11,.022,sku.색)):
    goods(k,{kind:u.kind,sku,p:u.p,serial:v.fill?'보충중':u.serial36+'-색'})
  m.position.copy(hand(11,0,.69,0));m.rotation.y=a.ra
  if(v.task==='직원 진열'&&u.s){
    const z=min(1,max(0,(v.t-v.from-.38)/1.03));m.position.lerp(new T.Vector3(...u.s.at),z*z*(3-2*z))
  }
 }
 function packageItem(a,j,it,hand){
  const k='bag'+a.id,pos=hand(it.p.상태==='팔걸이'?11:14,0,.61,0)
  const bag=add(k,()=>O.object(T,'쇼핑백',it.sku,it.p));bag.rotation.y=a.ra+1.22
  bag.children.at(-2).visible=false;bag.position.copy(pos);bag.userData.outfit36={serial:it.serial,id:it.sku.id,ink:it.sku.색}
  const obj=goods(k+'in',it);obj.position.set(0,0,0)
  shelfCache.setFromObject(obj);shelfCache.getSize(sz)
  const c=shelfCache.getCenter(new T.Vector3())
  const sc=new T.Vector3(min(1,.296/max(.001,sz.x)),min(1,.253/max(.001,sz.y)),min(1,.114/max(.001,sz.z)))
  obj.scale.copy(sc);obj.rotation.copy(bag.rotation)
  obj.position.copy(c.multiply(sc).applyEuler(bag.rotation).negate()).add(pos)
  obj.position.y-=.126+min(.253,sz.y)*.5
 }
 function trial(a,v,hand,t){
  if(v.task!=='체험'||v.u.shop.r[3]!=='touch')return
  const r=v.u.shop.r,d=r[2],p=r[5],angle=r[4][2],z=t-v.from
  const contact=hand(11,0,.73,0)
  if(/누르기|조절|넘기기|펜|건반/.test(d)&&!d.includes('책장')){
    const elem=add('power'+a.id,()=>box(/건반/.test(d)?.021:.068,.022,.019,0x519dae))
    elem.position.set(p[0]-.01*sin(angle),p[1]+.041,p[2]-.01*cos(angle));elem.rotation.y=angle
    elem.material.emissive.setHex(z>1.32&&z<5.16?0x41837b:0x120f0b)
    if(/펜/.test(d)){const pen=add('pen'+a.id,()=>box(.008,.132,.008,0x252b3d));pen.position.copy(contact);pen.rotation.z=-.31}
  }
  if(/장난감|털결|블록|책장|바퀴/.test(d)){
   const toy=add('demo'+a.id,()=>d.includes('장난감')?new T.Mesh(new T.SphereGeometry(.055,20,16),new T.MeshStandardMaterial({color:0xcf7049})):box(.09,.031,.085,0x977653))
   toy.position.set(...p);toy.rotation.y=angle
   if(z>.65&&z<5.87)toy.position.lerp(contact,min(1,(z-.65)*1.8,(5.87-z)*1.8))
  }
 }
 function paint(ctx,list,t){
  active.clear()
  for(const m of parts.values())m.visible=false
  for(const e of mirrors.values())e.group.visible=false
  for(const it of L.stock.values())shelf(it,ctx.view)
  const reflectList=[]
  for(let j=0;j<list.length;j++){
   const a=list[j],v=a.v36,u=a.o35?.u,M=ctx.batch.matrices
   const hand=(b,x,y,z)=>{
    const q=j*288+b*12
    const at=i=>M[q+i+3]+x*M[q+i]+y*M[q+i+1]+z*M[q+i+2]
    return new T.Vector3(at(0),at(4),at(8))
   }
   if(v){v.t=t;staffPiece(a,v,hand);trial(a,v,hand,t)}
   if(a.packed36&&a.hasBag)packageItem(a,j,a.packed36,hand)
   if(u&&!a.o35.hidden&&['비춰 보기','색 비교','대 보기'].includes(u.phase))reflectList.push(u)
  }
  for(const u of reflectList)reflect(ctx,u)
  for(const [k,m] of parts)if(!active.has(k)){O.dispose(m);parts.delete(k)}
 }
 function dispose(){
  for(const [s,o] of reserved)try{o.view.move(s,'shelf')}catch{}
  for(const m of mirrors.values())m.rtt.dispose()
  O.dispose(root);parts.clear();reserved.clear();mirrors.clear()
 }
 return {paint,dispose,root,mirrors,quality,parts}
}
G.Outfit36View={mount}
})(window)
