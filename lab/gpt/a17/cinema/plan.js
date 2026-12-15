// All future yard modules consume this one public contract. Plan y increases north.
const PLAN = window.CINEMA_PLAN = Object.freeze({
  origin:[260,0,18],world:(x,y,h=0)=>[260+x,h,18-y],local:(X,Y,Z)=>[X-260,18-Z,Y],
  gate:-5,main:0,second:6,upper:7,third:12,rear:10.75,soffit:16.4,roof:17,
  arc:x=>14-10*Math.sqrt(Math.max(0,1-((x-40)/20)**2)),
  boundary:[...Array.from({length:81},(_,i)=>[40-20*Math.cos(i*Math.PI/80),14-10*Math.sin(i*Math.PI/80)]),[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]],
  alley:[20.3,22.5,13,58], gallery:[50.5,59.5,14,56],
  lift:[[54,56.2,9.8,12.8],[56.2,58.4,9.8,12.8]],liftDoors:[[55.1,12.8,1.1],[57.3,12.8,1.1]],
  terrace:[17,21.5,26,30.5],stairs:[47.48,50.35,43.95,47.65],secondLift:[47.95,50.35,56,58.5],coreLift:[47.95,50.35,49.3,52.45],coreDoor:[50.5,44,1.8],
  ports:[[20,54,3],[20,34,3.6],[20,17,3],[60,45,2.4],[60,25,2.4]],bridges:[17,22.5],
  egress:[[20.3,22.5,42.9,45.1],[60,64,33.4,35.6]]
})
function buildRoofYard(scene,opts){
 const {C,exterior=false,floor=4}=opts
 if(C.scene!==scene)throw Error('마당 원점')
 const cfg={plan:PLAN,exterior,floor,layer:C.layer,add:C.add}
 yard12(C,cfg)
 cafe12(C,cfg)
 terraceService12(C,cfg)
 guests12(C,cfg)
}
window.buildRoofYard=buildRoofYard
function shape11(C,contour,holes,h,depth,color){
 const sh=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y)))
 for(const [x,r,y,t] of holes)sh.holes.push(new T.Path([[x,y],[x,t],[r,t],[r,y]].map(a=>new T.Vector2(...a))))
 const g=depth?new T.ExtrudeGeometry(sh,{bevelEnabled:false,depth}):new T.ShapeGeometry(sh)
 g.rotateX(-Math.PI/2);g.translate(0,h-depth,0)
 const m=new T.Mesh(g,C.mtl(color));C.add(m);return m
}
function buildRoof(C,opts={}){
 const p=PLAN,k=p.roof
 C.layer('roof')
 // The southeast shaft corner crosses the curved edge. Use an actual notch
 // through that edge instead of a self-intersecting polygon hole.
 const xcut=40+20*Math.sqrt(1-((14-9.8)/10)**2)
 const shell=[...p.boundary.filter(([x,y])=>x<xcut&&y<=14),[xcut,9.8],[54,9.8],[54,12.8],[58.4,12.8],[58.4,p.arc(58.4)],...p.boundary.filter(([x,y])=>x>58.4||y>14)]
 const holes=[p.alley,[p.lift[0][0],p.lift[1][1],p.lift[0][2],p.lift[0][3]],p.stairs,p.coreLift,p.secondLift]
 shape11(C,shell,[p.alley,p.stairs,p.coreLift,p.secondLift],k,k-p.soffit,'#D9D0C2')
 for(const [x,r,y,t] of [holes[1],holes[3],holes[4]]){
  C.box((x+r)/2,(y+t)/2,k-3,r-x,t-y,.03,'#413e3b')
  for(let j=0;j<3;j++)C.box(x+.18,(y+t)/2,k-2+j*.52,.04,t-y,.04,'#b6a586')
 }
 // Flush landing sills only. No heads, canopies, railings or furniture above the slab.
 for(const [x,y,w] of p.liftDoors)C.box(x,y+.015,k-.085,w,.08,.085,'#a98b62')
 for(const [x,y,w] of [p.coreDoor,...p.ports])C.box(x,y,k-.11,.19,w,.11,'#b29874')
 window.buildRoofYard(C.scene,{C,...opts})
}
function outline11(C,k){
 const p=PLAN,h=k==='2F'?p.second:p.third
 C.layer('outline')
 shape11(C,p.boundary,[p.alley],h,.36,'#bdb5a6')
 const seg=(a,b,w,m)=>C.box((a[0]+b[0])*.5,(a[1]+b[1])*.5,h,Math.hypot(a[0]-b[0],a[1]-b[1])+.01,w,.035,m,Math.atan2(b[1]-a[1],b[0]-a[0]))
 p.boundary.forEach((a,i)=>seg(a,p.boundary[(i+1)%p.boundary.length],.14,'#4f4a43'))
 for(const [x,r,y,t] of [[22.5,46,13,36.4],[22.5,40,42,58],[50,60,13.5,37.5],[46,50.5,40,56],[50.5,60,46,57.5]]){
  let v=[[x,y],[x,t],[r,t],[r,y]];v.forEach((a,i)=>seg(a,v[(i+1)%4],.068,'#867868'))
 }
 if(k==='2F') bridges11(C,true)
}
function bridges11(C,highlight=false){
 for(const [x,r,y,t] of PLAN.egress)for(let i=0;i<6;i++){
  let east=x>45,dx=(r-x)/6,xx=x+(east?i+.5:5.5-i)*dx,h=PLAN.upper-(i+1)/6
  C.box(xx,(y+t)/2,h-.25,dx+.002,t-y,.25,highlight?'#C98E3E':'#bda889')
  for(let yy of [y,t])C.box(xx,yy,h,dx,.075,1.1,highlight?'#C98E3E':'#807263')
 }
}
