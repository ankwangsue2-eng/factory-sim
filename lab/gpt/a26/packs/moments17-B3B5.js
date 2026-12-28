// Parking floor coordinates are world x,z (metres). Garage grade is zero.
// Scheduled after the first floor frame. Cars26 owns walking and clock edges.
;(function(G){
'use strict'
const {sin,cos,abs,max,min,hypot,atan2,PI}=Math,L=PI/2
const sat=t=>min(1,max(0,t)),smooth=t=>(t=sat(t),t*t*(3-2*t)),mix=(a,b,u)=>a+(b-a)*u
const angle=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
const glow=0x7bf1cc,gold=0xe2b15d,red=0xf05734,blue=0x459bc8,white=0xfaf4de,metal=0xacbbc0,ink=0x203040,brown=0x91502e
// [slot, model, [[x,z,facing,seconds,scene,target...]], speed].
// Cabinet and plinth coordinates match counters() and the current parking pack.
// A second shopper stays outside the other shopper's reach, never on a chair.
function routes(floor){
 const n=+floor[1],west=n!==4,side=west?1:-1,X=x=>west?x:600-x
 const child=Object.keys(G.STAFF6_DATA?.models||{}).find(k=>/^guest_/.test(k)&&G.STAFF6_DATA.models[k].h<150)
 const list=[
  [1,'guest_03',[[288.36,-56,L,10,25,288.93,-56],[288.35,-55.76,-.9,6,25],[287.76,-54.54,2.7,4,20]]],
  [2,'guest_02',[[287.52,-55.24,2.33,10,25],[287.6,-55.18,2.19,6,25],[287.13,-54.08,2.54,5,20]]],

  [4,'clean',[[X(270.06),-41.9,-side*L,12,53,X(269.59),-41.9],[X(269.85),-39.96,-side*L,10,53,X(269.43),-39.96],[X(270.04),-37.9,-side*L,14,53,X(269.59),-37.9]],.86],
  [5,'guest_01',[[326.96,-34.3,0,14,42],[326.96,-33.94,0,22,59],[326.95,-32.5,-2,9,57]]],
  [6,child||'guest_05',[[327.95,-32.4,-2.45,12,57],[327.95,-34.1,-1.4,11,57],[327.95,-36.8,0,8,58],[327.95,-31.5,PI,8,58]],.98],
  [7,'security',[[322.25,32.25,L,6,54],[322.25,42.25,1.3,7,54],[322.25,45.4,1.9,9,19,328.5,43.7],[322.25,36.7,2,6,54]],1.12],
  [8,'guest_07',[[334.71,23.54,-1.23,7,19,328.5,25.7],[334.71,26.25,-1.67,10,20,328.5,25.7],[334.71,32.55,-1.26,8,19,328.5,34.7]],1.08],
  [9,'parking',[[284.40,52.73,L,28,56],[284.40,52.73,PI,12,56]]],
  [10,'parking',[[285.32,52.73,-L,28,56],[286.65,52.79,-L,10,56]]],
  [11,'guest_09',[[265.86,-.38,-L,23,14],[265.86,.42,-L,16,14],[265.86,-.93,-L,11,14]],.78],
  [12,'guest_01',[[271.61,57.72,L,26,26],[271.61,55.41,L,14,27],[271.61,54.45,-L,19,29]],.85],
  [13,'parking',[[270.51,54.45,L,26,28],[270.51,57.14,L,16,30],[270.51,54.45,L,17,29]],1.04],
  [14,'tech',[[293.716,52.99,0,21,55],[293.716,52.66,-L,14,54],[291.184,52.99,0,20,55]],.98],
  [15,'guest_02',[[281.059,52.68,PI,14,6],[282.25,52.41,L,18,20],[281.059,52.68,PI,14,6]]],
  [16,'guest_10',[[283.394,-44.17,L,32,18]],.87],
  [17,'guest_04',[[271.65,-35.09,0,34,17]],.76]
 ]
 return {floor,list}
}
let stage=null,pack=null,seq=null,takeAt=0,kit=null,lastFloor='',sent=null
const ids=new Map(),inCar=new Map(),nativeProps=[],allProps=[],seen=new Set()
function read(k,q,clock){
 if(lastFloor!==k)return
 takeAt=clock
 const prev=seq?.a||[]
 for(const a of q.a){
  const p=prev.find(v=>v.id===a.id)||a
  a.prev=[p.x,p.z,p.yaw,p.v]
 }
 seq=q;ids.clear();inCar.clear()
 for(const v of q.events)ids.set(v.key,v)
 for(const [id,n,t,count,x,z] of q.rides)inCar.set(id,[n,t,count,x,z])
}
// The same three instance buffers are reused until this garage is released.
// Shapes use local metres along +Z or a segment between two attachment points.
function create(parent){
 const T=G.THREE,root=new T.Group(),m=new T.MeshBasicMaterial(),cap=640
 const kinds=[new T.BoxGeometry(),new T.SphereGeometry(.5,10,7),new T.CylinderGeometry(.5,.5,1,9)]
 const buf=kinds.map(g=>{
  const q=new T.InstancedMesh(g,m,cap)
  q.count=0;q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(q);return q
 })
 root.name='B3–B5 · 주차장 현장 소품';parent.add(root)
 const mat=new T.Matrix4(),color=new T.Color(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0)
 const vec=new T.Vector3(),loc=new T.Vector3(),scale=new T.Vector3()
 return {root,draw(shapes){
  for(const q of buf)q.count=0
  for(const [kind,p,w,h,d,c,a,b] of shapes){
   const q=buf[kind]
   if(q.count>=cap)continue
   loc.set(...p);scale.set(w,h,d)
   if(b)quat.setFromUnitVectors(up,vec.set(...b).normalize())
   else quat.setFromAxisAngle(up,a||0)
   mat.compose(loc,quat,scale)
   const i=q.count++;q.setMatrixAt(i,mat);q.setColorAt(i,color.setHex(c))
  }
  for(const q of buf){
   q.visible=q.count>0
   if(q.visible){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
  }
 },dispose(){
  root.removeFromParent()
  for(const q of buf){q.dispose();q.geometry.dispose()}
  m.dispose()
 }}
}
let props=allProps
function box(p,w,h,d,c,a){props.push([0,p,w,h,d,c,a])}
function dot(p,d,c){props.push([1,p,d,d,d,c])}
function rod(a,b,w,c){
 const v=b.map((t,i)=>t-a[i]),l=hypot(...v)
 if(l>.0001)props.push([2,v.map((t,i)=>a[i]+t*.5),w,l,w,c,0,v])
}
function rel(p,a,x,y,z){return [p[0]+cos(a)*x+sin(a)*z,p[1]+y,p[2]-sin(a)*x+cos(a)*z]}
const wpos=(a,x,y,z)=>rel([a.rx,a.lift6||0,a.ry],a.ra,x,y,z)
// Use the same joint solver as Cars26. Never scale a limb. Car seats retain
// their pelvis, pedals and leg targets. Object transforms follow the solved hand.
function pose(a,tip,other=null,pitch=0,drop=0,dir=[0,0,1],dir2=dir,yaw=0){
 const K=kit,H=a.stature||1,W=a.build||1,chair=a.state==='ride26'
 const b={pitch,drop,yaw}
 if(chair){
  b.pitch=-.14;b.drop=.925-((a.seatH||.25)/H+.069)
 }
 function arm(s,t,d){
  const P=K.pose(b,s,t,d,W)
  const world=K.toWorld(P.tip,a.rx,a.ry,a.ra,H)
  world[1]+=a.lift6||0
  return {joint:{k:1,side:s,grip:.74,tip:P.tip,dir:P.dir,wrist:P.wrist,elbow:P.elbow},world}
 }
 const l=arm(1,tip,dir),r=other?arm(-1,other,dir2):null
 const next={...l.joint,...b,back:K.hipAt(b)[2],other:r?.joint||null}
 if(!a.play6){a.play6=1;a.play41=true}
 a.reach6=next;a.momPose41=next
 return [l.world,r?.world]
}
function phone(p,a,flash=false){
 box(p,.083,.155,.014,ink,a)
 box(rel(p,a,0,0,-.008),.071,.131,.005,flash?white:blue,a)
 dot(rel(p,a,.025,.052,.008),.018,flash?white:metal)
}
function bag(p,a,clr,rows=1){
 for(let i=0;i<rows;i++){
  const q=rel(p,a,0,-.22,(i-(rows-1)*.5)*.12)
  box(q,.225,.238,.107,i%2?gold:clr,a)
  box(rel(q,a,0,0,.055),.105,.035,.004,white,a)
  for(const s of [-1,1])rod(p,rel(q,a,.064*s,.119,0),.008,ink)
 }
}
function panel(x,z,y,a,count,c){
 for(let i=0;i<4;i++)box(rel([x,y,z],a,.056*(i-1.5),0,0),.043,.023,.004,i<count?c:ink,a)
}
function payment(a,t,u,x,z,id){
 // Head orientation and phone are independent of the payment queue lock.
 const H=a.stature||1,A=a.ra,dx=x-a.rx,dz=z-a.ry
 const normal=Math.round(A/L)*L,hit=Number.isFinite(x)&&hypot(dx,dz)<.735&&abs(sin(normal-A))<.2
 const sx=hit?x+.005*sin(normal):a.rx,sz=hit?z+.005*cos(normal):a.ry
 if(id===36){
  const read=u>.23&&u<.76,ear=u>.27&&u<.49
  const F=read?(ear?[.145,1.51,.045]:[.095,1.24,.35]):[.20,1.04,.22]
  const press=hit&&!read&&u>.03&&u<.97
  const target=press?kit.toLocal([sx,1.395+.032*sin(t*5),sz],a.rx,a.ry,A,H):[-.17,1.01,.23]
  const [p]=pose(a,F,target,.09,0,ear?[0,.92,0]:[0,.55,.82],[0,0,1])
  phone(p,A,read&&!ear)
  if(hit)panel(x,z,1.36,normal,read?0:Math.min(4,Math.floor((u<.23?u:u-.76)*24)),glow)
 }else{
  const v=u*2%1,w=smooth(v*4)*(1-smooth((v-.7)/.25))
  const dest=kit.toLocal([sx,1.05,sz],a.rx,a.ry,A,H)
  const [p,q]=pose(a,kit.mix([.2,1.04,.24],dest,w),[-.17,1.03,.24],.14)
  box(rel(p,A,0,0,.025),.088,.006,.1,white,A)
  if(u<.6)box(q,.09,.13,.006,white,A)
  if(hit)panel(x-.095*sin(normal),z-.095*cos(normal),1.345,normal,u<.19?0:u<.68?2:4,glow)
 }
}

function gesture(a,id,t,u,o){
 const A=a.ra,H=a.stature||1,X=(x,y,z)=>wpos(a,x*H,y*H,z*H)
 const w=sin(PI*u),wave=sin(t*5),s=smooth(u*5)*(1-smooth((u-.80)*5))
 if(id===19){ // raise camera, flash, review
  const h=1.055+.415*s,far=.25+.18*s
  const [p]=pose(a,[.055,h,far],[-.062,h-.035,far],.05,0,[0,.46,1])
  phone(p,A,abs(u-.48)<.025)
  if(abs(u-.48)<.025)dot(rel(p,A,.025,.05,.025),.047,white)
 }else if(id===20){
  const v=sin(u*PI*3)**2
  pose(a,[.11,1.21+.25*v,.30+.23*v],[-.18,1.02,.16],.035,0,[0,.26,1])
 }else if(id===21||id===39){
  const [p]=pose(a,[.17,1.06+.20*s,.29+.20*s],null,.04,0,[0,0,1])
  box(p,.048,.03,.082,ink,A);dot(rel(p,A,0,.017,.025),.012,abs(u-.47)<.06?red:metal)
 }else if(id===25){
  if(o.to.length===4){
   const p=[o.to[2]-.012,1.4-.39*(.5+.5*wave),o.to[3]]
   pose(a,kit.toLocal(p,a.rx,a.ry,A,H),[-.2,.95,.28],.16)
  }else{
   const v=sin(PI*min(1,u*1.4)*3)
   const [hand]=pose(a,[.10,1.16+v*.12,.29+.17*s],[-.17,.98,.29],.09,0,[0,.23,1])
   if(u>.76&&o.slot===2)for(let j of [-1,1])rod(hand,rel(hand,A,j*.022,.012,.064),.013,0xd59c74)
  }
 }else if(id===36||id===37){
  payment(a,t,u,o.to?.[2]??o.x,o.to?.[3]??o.z,id)
 }else if(id===42){
  const [p,q]=pose(a,[.32,.86+.17*s,.20],[-.32,.85+.16*(1-s),.2],.16+.085*wave,.04*(1+wave),[0,-1,.3])
  bag(p,A,red,3);bag(q,A,blue,3)
  box(X(.075,1.44,.20),.064,.024,.036,ink,A)
 }else if(id===59){
  const crouch=smooth((u-.18)*5)*(1-smooth((u-.82)*6)),n=sat((u-.35)/.45)*6,j=min(5,Math.floor(n))
  const pickup=i=>{
   const v=smooth((u-i*.017)*5),x=.076*(i%3-1)+.014*(i-2)
   return X(.13+x*v,.062+(.67-i*.041)*(1-v)**2,.28+(.106+(i%2)*.09)*v)
  }
  const drop=.45*crouch,pitch=.14+.72*crouch
  const reach=sin(PI*(n%1))**2
  const P=pickup(j),[p,q]=pose(a,kit.mix([.125,.81-.32*crouch,.26],kit.toLocal(P,a.rx,a.ry,A,H),reach),[-.22,.90-.40*crouch,.21],pitch,drop,[0,-1,.22])
  bag(q,A,gold)
  for(let i=0;i<6;i++){
   const v=smooth((n-i-.5)*2)
   const pt=kit.mix(pickup(i),i===j&&v<.8?p:rel(q,A,0,-.18,0),v)
   if(v<1)dot(pt,.079,0xf68a24)
  }
 }else if(id===53){
  const leaf=o.to[3]===-39.96
  const target=[o.to[2]+(o.to[2]<300?.038:-.038),leaf?.92+.12*wave:.516,o.to[3]+.14*sin(t*3)]
  const [p]=pose(a,kit.toLocal(target,a.rx,a.ry,A,H),[-.23,leaf?1:.77,.31],leaf?.29:.64,leaf?.075:.285,[0,-.58,.8])
  box(p,.136,.036,.14,0x65c6bc,A)
 }else if(id===54){
  const turn=sin(t*1.25),r=A+turn*.46
  const [p,q]=pose(a,[.18+.14*turn,1.04,.44],u>.64?[-.16,1.43,.20]:[-.2,.92,.18],.07,0,[0,-.3,1])
  const b=rel(p,r,0,-.05,.14)
  rod(p,b,.052,ink);dot(b,.047,white);box(q,.068,.118,.04,ink,A)
  const spot=rel(b,r,0,.035-b[1],1.22)
  props.push([1,spot,.48,.011,.64,0xe9d998,r])
 }else if(id===56){
  const lead=o.slot===9,handing=lead||o.to[0]<286&&abs(cos(A))<.15
  const f=handing?smooth((t-8)/2)*(1-smooth((t-13)/2)):0
  const warm=t<7
  const [p,q]=pose(a,[.047,1.17+(warm?.16+.038*wave:0),.27+.19*f],[-.052,1.16+.038*wave,.26],.09,warm?.022*(1+wave):0,[0,.6,1])
  if(warm)box(p,.092,.068,.034,brown,A)
  else if(lead?t<11:handing&&t>=11){
   rod(p,rel(p,A,0,.107,0),.037,ink);rod(rel(p,A,0,.107,0),rel(p,A,0,.41,0),.042,red)
  }else{rod(q,rel(q,A,0,.116,0),.075,metal)}
 }else if(id===57){
  const v=t%4.0/4,k=smooth(v*5)*(1-smooth((v-.55)*4))
  pose(a,[.24-k*.15,1.10+.4*k,.21],[-.24+.15*k,1.1+.4*k,.21],.11*k,0,[0,.75,.46])
  for(let i=0;i<3;i++){
   const r=v*1.5-.29-i*.122
   if(r<0||r>.58)continue
   const R=.09+r*.27
   let old=null
   for(let j=-3;j<=3;j++){
    const p=X(sin(j*.32)*R,1.48,.27+r+cos(j*.32)*R)
    if(old)rod(old,p,.011,0x73d8ee)
    old=p
   }
  }
 }else if(id===58){
  const jump=max(0,sin(t*6.28))
  a.lift6=(a.lift6||0)+.097*jump
  pose(a,[.28+.16*jump,.94+.31*jump,.24],[-.28-.16*jump,.94+.31*jump,.24],.07,.065*(1-jump))
  if(o.slot===6){
   for(const z of [-36.8,-35.75,-34.7,-33.65,-32.6,-31.55]){
    for(const s of [-1,1])rod([327.95,.029,z+.088],[327.95+s*.117,.029,z-.074],.028,gold)
   }
  }
 }else if(id===16){
  pose(a,[.17,1.16+.15*wave,.23],[-.11,1.16,.25],.12,0,[-.7,-.2,.1])
 }else if(id===24){
  const [p]=pose(a,[.08+.043*wave,1.48,.205],[-.092,1.47,.21],.048,0,[0,.81,.33])
  box(p,.085,.055,.014,white,A)
 }else if(id===12||id===22||id===23){
  const hand=id===12||id===22
  pose(a,hand?[.25+.11*wave,1.72,.21]:[.072,1.22,.18],[-.105,1.208,.21],.045,0,hand?[0,1,.1]:[-1,0,.2])
 }
}
function cabin(a,id,t,tag){
 const v=sin(t*3.7),driver=a.place41===0
 if(driver&&id===3)return
 if(id===3){ // follow the line of sight without moving the occupant off the seat
  pose(a,[.13,1.21,.40+.04*v],[-.15,.99,.20],0,0,[.22,.1,1])
 }else if(id===46){
  const k=smooth((12-tag)/4)
  pose(a,[.068+.026*v,1.17,.28],[-.055,1.16+.03*v,.28],0,0,[0,.7,.5])
  if(driver&&k>.2)pose(a,[.13,1.15,.35],[-.21,1.21,.36],0,0,[0,.2,.8])
 }else if(id===62){
  const k=smooth((18-tag)/4)*(1-smooth((7-tag)/3))
  const [p,q]=pose(a,[.13+(driver?0:.22)*k,1.066,.23],[-.13-(driver?.2:0)*k,1.07,.23])
  if(driver){
   box(p,.122,.15,.071,brown,a.ra)
   for(let i=-1;i<2;i++)dot(rel(p,a.ra,i*.031,.072,0),.04,0x9b6531)
   if(k>.25)dot(q,.042,0x824b2c)
  }
 }else if(id===4||id===12||id===13||id===50){
  if(!driver)return
  const sign=id!==13
  const [p]=pose(a,sign?[.17+.061*v,1.39,.24]:[.17,1.13,.34],[-.185,1.145,.34],0,0,sign?[0,1,.28]:[0,.1,1])
  if(!sign)a.reach6.look=wpos(a,.65,1.37,1.1)
 }
}

function wheel(p,r,a,rim=metal){
 const at=(s,t,d)=>rel(p,a,s,cos(t)*d,sin(t)*d)
 let last=at(0,0,r)
 for(let i=1;i<=12;i++){
  const q=at(0,i*PI/6,r)
  rod(last,q,r*.15,ink)
  if(i%2===0)rod(p,q,r*.061,rim)
  last=q
 }
 rod(at(-.05,0,0),at(.05,0,0),r*.27,rim)
}
function bike(t){
 // First 1.25 × 2.30 motorcycle stall, rack on its own fixed footprint.
 const base=[264.925,0,-.15],body=(x,y,z)=>rel(base,0,x,y,z)
 for(const s of [-1,1]){
  wheel(body(0,.28,s*.69),.259,0)
  rod(body(.065*s,.28,.69),body(.065*s,.89,.35),.041,metal)
  rod(body(.065*s,.28,-.69),body(.065*s,.41,.07),.05,metal)
  rod(body(s*.11,.66,.25),body(s*.11,.58,-.66),.041,ink)
 }
 box(body(0,.45,-.07),.298,.327,.419,ink)
 for(let i=0;i<4;i++)box(body(0,.34+i*.061,-.10),.319,.032,.21,metal)
 props.push([1,body(0,.704,.15),.4,.39,.58,red,0])
 box(body(0,.74,-.392),.339,.13,.61,ink)
 box(body(0,.707,-.713),.209,.05,.06,red)
 dot(body(0,.791,.531),.179,white)
 rod(body(.315,.965,.295),body(-.315,.965,.295),.035,ink)
 const d=smooth((t%50)/2)
 rod(body(0,.31,-.22),body(.28,.31-d*.296,-.33),.025,metal)
}
function pram(a,b,t,u){
 const A=a.ra,v=smooth((u-.10)*2.1),f=.17+.33*v
 const point=(x,y,z)=>[271.65+x,y,-34.32+z]
 for(const s of [-1,1]){
  for(const g of [-1,1])wheel(point(s*.226,.104,g*(.068+.19*v)),.093,0)
  rod(point(s*.207,.108,f*.5),point(s*.207,.89,-.337),.022,ink)
  rod(point(s*.207,.104,-f*.5),point(s*.207,.54,f*.52),.025,metal)
 }
 const handle=point(0,.89,-.337)
 rod(point(-.23,.89,-.337),point(.23,.89,-.337),.04,ink)
 box(point(0,.49,0),.386,.152,f,0x537973)
 box(point(0,.655,-f*.32),.39,.219,.093,0x477475)
 box(point(0,.59,.034),.35,.083,f*.59,white)
 props.push([1,point(0,.829,-.115),.451,.29,.17+.231*v,0x63878d,0])
 const grip=kit.toLocal(handle,a.rx,a.ry,A)
 pose(a,[.151,grip[1],grip[2]],[-.151,grip[1],grip[2]],.30+.08*sin(t*3),.058)
}
function mobility(a,b,t,u){
 // 12/28: 장애인 칸 N-36 앞(285.07)에 있어 들어가는 차에 치이던 것 → 서쪽 로비 문 옆, 어느 차도 안 닿는 걷는 길 구석으로
 const X=284.067,Z=-44.17,at=(x,y,z)=>rel([X,0,Z],L,x,y,z)
 for(const s of [-1,1]){
  wheel(at(.277*s,.308,-.066),.283,L)
  wheel(at(.204*s,.09,.335),.083,L)
  rod(at(.225*s,.20,-.19),at(.225*s,.962,-.19),.028,metal)
  rod(at(.225*s,.955,-.19),at(.225*s,.955,-.335),.032,ink)
  rod(at(.235*s,.367,-.06),at(.203*s,.09,.34),.028,metal)
  box(at(.248*s,.682,.01),.055,.045,.423,ink,L)
  box(at(.12*s,.085,.396),.19,.028,.144,metal,L)
 }
 box(at(0,.425,0),.424,.078,.424,0x42576e,L)
 box(at(0,.725,-.211),.438,.511,.045,0x445463,L)
 const p=kit.toLocal(at(0,.955,-.308),a.rx,a.ry,a.ra)
 pose(a,[.224,p[1],p[2]],[-.224,p[1],p[2]],.20+.036*sin(t*2),.04)
}
// Store shelves and the nested cart dock are on opposite walls. Use only
// the two surveyed straight runs in the middle. This room has no public nav.
function depot(out,k,t){
 const f=G.DEPT_FLOORS?.[k],row=f?.schedule1910?.find(q=>q[0]===(k==='B5'?'B5-설비창고':k+'-창고'))
 if(!row)return
 const [x,z,X,Z]=row[4],cx=(x+X)*.5
 const clear=(x0,z0,x1,z1)=>!f.decor1911?.some(q=>q.b&&q.b[0]<x1&&q.b[1]<z1&&q.b[2]>x0&&q.b[3]>z0)
 const v=t%28/28,d=(1-cos(v*2*PI))*.5
 if(clear(cx-1.05,z+.60,cx-.25,Z-.76)){
  out.push({staff:true,id:7460000+100*(+k[1])+45,x:cx-.68,z:z+1.18+d*(Z-z-4.93),yaw:0,body:'parking',act:'walk',walk:abs(sin(v*2*PI))>.065,
   show41:{slot:45,event:45,t,secs:1,reverse:v>.5,travel:d*(Z-z-4.93)}})
 }
 const u=t%64,n=u%32
 if(clear(cx-.31,z+.14,cx+1.394,Z-.14)){
  const along=n<28?n/28:1,turn=smooth((n-28)/4),r=u<32?0:1
  out.push({staff:true,id:7460000+100*(+k[1])+52,x:cx+.54,z:z+1.4+(r?1-along:along)*(Z-z-2.8),yaw:(r+turn)*PI,body:'clean',act:'sit',lift:.221,seat35:.455,
   show41:{slot:52,event:52,t,secs:1,trail:n>3&&n<27}})
 }
}
function trolley(a,b){
 const pt=(x,y,z)=>wpos(a,x,y,z)
 for(let i=0;i<9;i++){
  const z=.457+i*.231,h=.981
  for(const s of [1,-1]){
   const u=.256*s
   rod(pt(u,.147,z+.043),pt(u,h,z),.022,metal)
   rod(pt(u,.15,z+.04),pt(u,.15,z+.604),.023,metal)
   rod(pt(u,.838,z+.035),pt(u,.781,z+.64),.023,metal)
   rod(pt(u,.591,z+.042),pt(u,.86,z+.069),.019,metal)
   if(i===8||i===0)for(const d of [.06,.56])dot(pt(u,.082,z+d),.137,ink)
  }
  rod(pt(-.275,h,z),pt(.275,h,z),.04,i%2?0x4c8b84:gold)
  for(const y of [.54,.66,.8])rod(pt(-.26,y,z+.05),pt(.26,y,z+.05),.016,metal)
 }
 pose(a,[.16,.98,.447],[-.16,.98,.447],.17,.021,[0,-.4,.75])
}
function scrubber(a,b){
 const A=a.ra,pt=(x,y,z)=>rel([a.rx,0,a.ry],A,x,y,z)
 box(pt(0,.164,.065),.63,.114,1.116,ink,A)
 box(pt(0,.325,-.17),.49,.21,.52,blue,A)
 box(pt(0,.638,0),.476,.076,.453,ink,A)
 box(pt(0,.827,-.231),.48,.357,.082,ink,A)
 box(pt(0,.48,.579),.647,.622,.227,0x3a8087,A)
 for(const s of [1,-1]){
  rod(pt(.171*s,.025,.64),pt(.171*s,.154,.64),.339,blue)
  for(const d of [-.333,.53])dot(pt(.309*s,.12,d),.219,ink)
 }
 rod(pt(0,.74,.574),pt(0,.998,.386),.048,metal)
 rod(pt(-.207,.997,.388),pt(.207,.997,.388),.041,ink)
 if(b.trail){
  for(const x of [-.146,.146])box(pt(x,.025,-.766),.246,.006,.536,0x839c9e,A)
 }
 a.state='ride26'
 pose(a,[.156,.776,.388],[-.156,.776,.388],0,0,[0,.14,.89])
}

// A bay is captured by vehicle id, not by the ordinal number of a
// currently visible instance. Clear the task if the owner comes back.
function parked(a,b,t,u){
 const id=b.event,c=pack.car.stage.cars.get(b.to[2]),sg=b.to[3],A=a.ra
 if(!c||c.live||abs(c.y)>.08||abs(c.v)>.01)return false
 const model=G.Cars26.head.cars[c.type],H=model.size[1],W=model.size[0]/2
 const local=kit.toLocal([a.rx,0,a.ry],c.x,c.z,c.yaw)
 if(sg*local[0]<W+.31||sg*local[0]>W+.98||abs(local[2])>model.size[2]/2)return false
 const wave=sin(5*t),reach=smooth(u*5)*(1-smooth((u-.8)*5))
 const side=(z,y,d=0)=>rel([c.x,0,c.z],c.yaw,sg*(W+d),y,z)
 const grab=(p,len,pitch,drop)=>{
  const v=kit.toLocal(p,a.rx,a.ry,A),d=kit.unit([v[0],v[1]-1.29+drop,v[2]])
  const [hand]=pose(a,kit.add(v,d,-len),[-.18,.99-drop,.19],pitch,drop,d,[0,-.4,1],-.28)
  return hand
 }
 if(id===31){
  const P=side(local[2]+.10*sin(t*2),.86+.16*wave,.054)
  const cloth=u>.53,hand=grab(P,cloth?.09:.255,.705,.12)
  const end=kit.add(hand,kit.unit(kit.sub(P,hand)),min(cloth?.18:.24,kit.len(kit.sub(P,hand))))
  rod(hand,end,cloth?.027:.041,ink)
  if(cloth)box(end,.185,.116,.055,0x4db6b0,A)
  else{
   for(let j=0;j<7;j++){
    const v=(t*.85+j/7)%1
    const p=kit.mix(end,P,min(1,2*v))
    dot(rel(p,A,.072*sin(5*v+j),.28*v,-.095*v),.025+.07*sin(v*PI),0xebf2f2)
   }
  }
 }else if(id===32){
  const [x,y,z]=model.wheel[sg>0?2:3],r=min(.17,y*.54)
  const p=side(z+cos(t*6)*r,y+r*sin(t*6),.042),hand=grab(p,.255,.86,.42)
  const end=kit.add(hand,kit.unit(kit.sub(p,hand)),min(.36,kit.len(kit.sub(p,hand))))
  rod(hand,end,.022,gold);dot(end,.085,metal)
  for(let j=0;j<4;j++)dot(rel(end,A,.06*sin(j),-y*((t+j*.25)%1)*.66,-.037),.022,blue)
 }else if(id===33){
  const h=1.02+.16*reach
  const [p]=pose(a,[.12,h,.31+.23*reach],null,.29*reach)
  a.reach6.look=side(local[2]-.22,1.12)
  phone(p,A)
 }else if(id===34){
  const center=local[2]+.08,level=min(H*.78,1.22),R=.108
  const stroke=(v)=>side(center+cos(v)*R,level+sin(v)*R,.016)
  const lines=min(32,Math.floor(u*42)),target=stroke(PI*2*lines/32)
  const hand=grab(target,.01,.68,0)
  if(hypot(...kit.sub(hand,target))>.13)return false
  for(let j=0;j<lines;j++)rod(stroke(PI*2*j/32),stroke(PI*2*(j+1)/32),.01,white)
  if(u>.77){
   for(let i of [-1,1])dot(side(center+.04*i,level+.036,.016),.017,white)
   for(let i=-2;i<2;i++)rod(side(center+i*.025,level-.056+i*i*.007,.016),side(center+(i+1)*.025,level-.056+(i+1)**2*.007,.016),.009,white)
  }
 }else if(id===40){
  const p=side(.04,.873+.03*wave,.023)
  if(u<.52)grab(p,.015,.71,.09)
  else{
   pose(a,[.13,1.27,.28],[-.16,.8,.14],.48*reach)
   a.reach6.look=side(.16,1.16)
  }
 }else if(id===61){
  const [p,q]=pose(a,[.16,1.33+.16*reach,.12],[-.20,1.09,.43],.09,0,[0,1,.1])
  box(p,.068,.142,.043,ink,A);rod(p,rel(p,A,0,.151,0),.009,ink)
  if(u<.7){
   for(const s of [-1,1]){
    const lamp=rel([c.x,0,c.z],c.yaw,W*s*.7,.64,model.size[2]*.5+.012)
    box(lamp,.265,.069,.023,0xffffcc,c.yaw)
    props.push([1,rel(lamp,c.yaw,0,-.60,.54),.57,.015,.98,0xf3dea5,c.yaw])
   }
  }
 }else if(id===60){
  const [p]=pose(a,[.119,1.32+.19*reach,.19],[-.20,.9,.20],.058,0,[0,.8,.2])
  cup(p,A)
 }
 return true
}
function cup(p,A){
 rod(rel(p,A,0,-.06,0),rel(p,A,0,.082,0),.082,brown)
 rod(rel(p,A,0,.075,0),rel(p,A,0,.09,0),.091,white)
}
// Real charging row. Leads leave the housing inside the back margin and run
// around the nearest corner of the car. No lead across another bay or aisle.
function plugs(){
 const cars=pack.car.stage.cars
 for(const [x,z,fx,fz,d,id,used,power] of seq.bays){
  if(!power||!id)continue
  const c=cars.get(id)
  if(!c||c.live||abs(c.v)>.02||abs(c.y)>.08||hypot(c.x-x,c.z-z)>1)continue
  const q=G.Cars26.head.cars[c.type]
  const X=x-fx*(d/2-.2),Z=z-fz*(d/2-.2)
  const light=(color)=>box([X+fx*.13,1.32,Z+fz*.13],.148,.029,.012,color,atan2(fx,fz))
  if(q.key!=='ev6'){light(gold);continue}
  const r=(pack.clock+id*1.7)%90,u=smooth((r-5)/14)*(1-smooth((r-75)/10))
  const back=sin(c.yaw)*fx+cos(c.yaw)*fz>0
  const y=.81,A=atan2(fx,fz),W=q.size[0]/2+.044
  const f=(v,w,h)=>rel([X,0,Z],A,v,h,w)
  const offset=(c.x-X)*fz-(c.z-Z)*fx,delta=(c.x-X)*fx+(c.z-Z)*fz
  const gap=delta-q.size[2]*.5
  if(gap<.242||abs(offset)+W>1.23)continue
  const port=f(offset+W,gap+.52,y)
  const a=f(.079,.174,.85),b=f(.13,.194,.76)
  const corners=[b,f(.38,.196,1.04),f(offset+W,.19,1.04),f(offset+W,gap+.14,.87),port]
  const n=u*(back?4:2.7)
  let p=a
  for(let j=0;j<=Math.floor(n);j++){
   const end=kit.mix(corners[j],corners[min(4,j+1)],sat(n-j))
   rod(p,end,.024,ink);p=end
  }
  rod(p,rel(p,A,-.041,0,0),.053,metal)
  if(!back){light(r%1<.5?gold:ink);seen.add(27)}
  else if(r>67&&r<76){light(blue);seen.add(28)}
  else if(u>.98){light(glow);seen.add(26)}
 }
}
function forecourt(a,b,t,u){
 const id=b.event,A=a.ra,w=sin(t*5),s=smooth(5*u)*(1-smooth((u-.79)*5))
 const bay=seq.bays.find(e=>e[7]&&abs(e[0]-273.466)<.02)
 if(id===6){
  const spot=seq.bays.find(e=>abs(e[0]-281.059)<.02)
  if(!spot||spot[6])return false
  pose(a,[.28+.38*s,1.27,.147],[-.28-.38*s,1.27,.147],.15*(1-s),0,[1,.04,0],[-1,.04,0])
 }else if(id===14){
  const helm=b.to[1]<-.25
  const v=helm?smooth((u-.13)*2.8):1
  const [p,q]=pose(a,[.14,1.61-.62*v,.105+.34*v],[-.14,1.61-.62*v,.105+.34*v],.17*v,0,[-1,0,0],[1,0,0])
  const C=kit.mix(p,q,.5)
  props.push([1,C,.308,.316,.334,ink,A]);box(rel(C,A,0,.02,.138),.224,.11,.064,blue,A)
  if(!helm&&u>.56){rod(p,q,.015,metal);box(q,.063,.082,.04,gold,A)}
 }else if(id===26||id===27||id===28||id===29||id===30){
  if(!bay)return false
  const c=bay[5]&&pack.car.stage.cars.get(bay[5]),normal=c&&G.Cars26.head.cars[c.type]?.key!=='ev6'
  if(id===30&&!normal||id===28&&!seq.bays.some(b=>b[7]&&b[5]&&(pack.clock+b[5]*1.7)%90>67))return false
  if(id===28||id===30){
   const [p,q]=pose(a,[.165,1.45,.141],[-.14,1.17,.33],.085,0,[0,.75,.42])
   phone(p,A);box(q,.11,.134,.006,white,A)
  }else if(id===29){
   const [p,q]=pose(a,[.23,1.01+.36*s,.34],[-.13,1.05+.04*w,.31],.096)
   cup(q,A)
  }else{
   const [p,q]=pose(a,[.16,1.03+.15*s,.25+.13*s],[-.16,1.038,.235],.14+.07*w)
   if(id===26)box(p,.083,.054,.006,blue,A)
   else phone(p,A)
  }
 }else if(id===55){
  const [p,q]=pose(a,[.13,1.62+.07*w,.37],[-.052,1.21,.36],.035,0,[0,.8,.33])
  const h=(G.DEPT_FLOORS[pack.k]?.h||4.5)-.47
  const tip=[b.to[0],mix(2.24,h-.092,s),mix(53.41,54.05,s)]
  rod(q,p,.035,ink);rod(p,tip,.032,metal)
  dot(tip,.11,u>.5?glow:ink)
 }else return false
 return true
}

// Keep both people on their original paths. Only join when the two
// independent arm solutions meet between them. Bags have priority.
function together(a,b,id,t){
 if(a.bag26||b.bag26||a.carry6||b.carry6||cos(b.ra-a.ra)<.78)return false
 const dx=b.rx-a.rx,dz=b.ry-a.ry,wide=dx*cos(a.ra)-dz*sin(a.ra)
 if(abs(wide)<.54||abs(wide)>(id===22?1.04:.84)||abs(dx*sin(a.ra)+dz*cos(a.ra))>.31)return false
 const y=(id===22?1.01:1.18)*min(a.stature,b.stature)+.026*sin(t*4)
 const mid=[(a.rx+b.rx)*.5+.152*sin(a.ra),y,(a.ry+b.ry)*.5+.152*cos(a.ra)]
 function pair(o,s){
  const v=kit.toLocal(mid,o.rx,o.ry,o.ra,o.stature)
  if(v[0]*s<.229||v[2]<-.014)return null
  const socket=kit.socketAt({drop:0,pitch:.031,yaw:0},s,o.build)
  const d=kit.arm(socket,v,s,kit.sub(v,socket)).dir,idle=id===22?[.21,.94,.18]:[.074,1.203,.174]
  const both=pose(o,s>0?v:idle,s<0?v:[-idle[0],idle[1],idle[2]],.031,0,s>0?d:[0,-.52,.6],s<0?d:[0,-.52,.6])
  return both[s>0?0:1]
 }
 const s=wide>0?1:-1,p=pair(a,s),q=pair(b,-s)
 if(!p||!q||kit.len(kit.sub(p,q))>.032)return false
 return true
}
function cones41(post){
 for(const [x,z] of post.cones){
  box([x,.024,z],.202,.04,.202,ink,0)
  for(let i=0;i<6;i++){
   const h=.044+.044*i
   rod([x,h,z],[x,h+.044,z],.143-i*.021,i===3?white:0xf57729)
  }
 }
}
// Seat datum matches seat26. The toy is not another simulated passenger.
// Roof skin at (+.089, -.095), maximum of centre and four rim samples.
// Values match the 25 car meshes in the same order as Cars26.head.cars.
const roof41=[1.4182,1.4504,1.7522,1.6928,1.4797,1.6666,1.612,1.7224,1.5166,1.436,1.4616,1.6947,1.5707,1.4532,1.6339,1.5816,1.7731,1.4813,1.4656,1.4239,1.4569,1.4007,1.4257,1.4086,1.4274]
function rideProps(){
 const cars=pack.car.stage.cars
 for(const [id,key] of seq.extras||[]){
  const c=cars.get(key)
  if(!c||!c.live||abs(c.y)>.05||abs(c.pitch||0)>.015)continue
  const type=G.Cars26.head.cars[c.type],A=c.yaw,[w,h]=type.size
  if(id===43){
   if(c.in26!==1)continue
   const C=rel([c.x,c.y,c.z],A,-.195*w,max(.40,min(.82,h-1.02)),type.door[2][2]+.10)
   const P=(x,y,z)=>rel(C,A,x,y,z),tan=0xbb7946,cream=0xf1d5a4
   props.push([1,P(0,.195,.057),.31,.39,.26,tan,A])
   dot(P(0,.46,.041),.346,tan);dot(P(0,.429,.187),.14,cream)
   dot(P(0,.457,.258),.042,ink)
   for(const s of [-1,1]){
    dot(P(.071*s,.498,.191),.026,ink)
    dot(P(.125*s,.591,.043),.114,tan)
    dot(P(.125*s,.591,.078),.073,cream)
    dot(P(.176*s,.242,.119),.117,tan)
    dot(P(.103*s,.077,.206),.15,tan)
   }
   const strap=[P(-.216,.516,-.035),P(-.147,.383,.149),P(.108,.113,.232),P(.21,.05,.057)]
   for(let j=1;j<strap.length;j++)rod(strap[j-1],strap[j],.034,ink)
   box(strap.at(-1),.047,.062,.04,red,A)
  }else if(id===60){
   cup(rel([c.x,c.y,c.z],A,.089,(roof41[c.type]??h)+.06,-.095),A)
  }
  seen.add(id)
 }
}
// Existing customers and seated occupants stay in the Cars26 batch.
// Never submit them a second time to Service38A3.
function native(k,L,cars,t){
 if(k!==lastFloor||!kit)return
 props=nativeProps;nativeProps.length=0
 const pairs=[]
 for(const a of L){
  if(a.play41){a.play6=0;a.play41=false}
  if(a.momPose41&&a.reach6===a.momPose41)a.reach6=null
  if(a.crew===2&&seq?.post?.id===a.pid41){
   cones41(seq.post)
   if(!a.act26&&!(a.k26>.05)){
    const j=t%7,g=smooth((j-.6)*2)*(1-smooth((j-3)*2))
    pose(a,[.12+.426*g,1.37-.18*g,.31],[-.175,1.37,.308],j>4?.23*sin((j-4)*PI/3):0,0,[.8,-.2,.18],[0,1,.1])
   }
   seen.add(11)
  }
  if(a.crew||a.put26||a.wc33||a.k26>.05)continue
  const q=ids.get(a.pid41)
  if(q&&!a.sit4&&a.lift6===0&&!a.act26){
   if(![12,16,19,20,21,22,23,24,36,37,58].includes(q.id))continue
   if((q.id===36||q.id===37)&&hypot(q.x-a.rx,q.z-a.ry)>.82)continue
   if(q.id===22||q.id===23)pairs.push([a,q])
   gesture(a,q.id,t,q.u,q);seen.add(q.id)
  }else if(a.state==='ride26'&&a.sit4===1&&a.place41<2){
   const q=inCar.get(a.ride41)
   if(!q)continue
   const [id,v,count,x,z]=q,c=cars.get(a.ride41)
   if(!c)continue
   if(id===2||id===5||id===8||id===9){
    if(!a.place41&&a.reach6&&Number.isFinite(x)&&Number.isFinite(z)){
     a.reach6.look=[x,id===5?1.07:.79,z]
     seen.add(id)
    }else if(a.place41&&id===8&&count>1){
     const f=.057+.094*(.5+.5*sin(t*7))
     pose(a,[f,1.135,.278],[-f,1.135,.278],0,0,[-1,0,.25],[1,0,.25])
     seen.add(8)
    }
    continue
   }
   if(id!==3&&abs(c.v)>.1)continue
   if(id===3&&!a.place41||id!==3&&id!==46&&id!==62&&a.place41)continue
   if([3,4,12,13,46,50,62].includes(id)){cabin(a,id,t,v);seen.add(id)}
  }
 }
 for(const [a,q] of pairs){
  if(q.seat!==0&&!(q.id===22&&q.seat===1))continue
  for(const [b,r] of pairs){
   if(b===a||q.id!==r.id||q.car!==r.car||r.seat!==(q.id===22?2:1)||r.joined)continue
   const l=a.reach6,h=b.reach6
   if(together(a,b,q.id,t)){r.joined=true;break}
   a.reach6=a.momPose41=l;b.reach6=b.momPose41=h
  }
 }
 for(const [,q] of pairs)q.joined=false
 props=allProps
}
function frame(k,m,out,parent){
 const car=G.PARKING?.floor?.traffic
 if(!car||!G.Cars26?.worker)return false
 if(k!==lastFloor||car!==sent){
  if(lastFloor)leave(lastFloor)
  lastFloor=k;sent=car
  kit=G.People6Kit.reachKit()
  G.Cars26.worker.postMessage({cast41:routes(k)})
 }
 if(!seq)return false
 if(!stage)stage=create(parent)
 const clock=car.time,u=sat((clock-takeAt)*4)
 pack={k,m,clock,car}
 allProps.length=0
 for(const p of nativeProps)allProps.push(p)
 if(m>=540&&m<1270)depot(out,k,clock)
 for(const b of seq.a){
  const guard=b.body==='security',crew=guard||b.body==='parking'||b.body==='clean'||b.body==='tech'
  if(!guard&&(m<615||m>=1240))continue
  const [x0,z0,h0,v0]=b.prev
  const x=mix(x0,b.x,u),z=mix(z0,b.z,u),yaw=angle(h0,b.yaw,u)
  const moving=mix(v0,b.v,u)>.04||u<1&&hypot(x0-b.x,z0-b.z)>.02
  if(out.some(q=>hypot(q.x-x,q.z-z)<.51))continue
  if(b.slot===16){
   out.push({id:b.id+600,body:'guest_10',x:284.067,z:-44.17,yaw:L,act:'sit',seat35:.379,lift:.085,staff:false,walk:false})
  }
  out.push({staff:crew,body:b.body,id:b.id,x,z,yaw,walk:moving,act:moving?'walk':'look',show41:b})
 }
 return true
}
function finish(draw){
 props=allProps
 const {clock}=pack
 bike(clock);plugs();rideProps()
 for(const a of draw){
  const b=a.trip33?.show41
  if(!b)continue
  a.reach6=null;a.play6=0
  const kid=G.STAFF6_DATA?.models?.[b.body]?.h<150
  if(kid)a.stature=.81
  a.phase=(clock*(kid?1.22:1)+b.slot*.27)%1
  const id=b.slot===45?45:a.walk?(b.slot===6&&abs(a.rx-327.95)<.25?58:0):b.event
  if(!id)continue
  const t=b.t+min(.25,max(0,clock-takeAt)),u=sat(t/b.secs)
  if(b.slot>=20&&b.slot<=22){
   if(!parked(a,b,t,u))continue
  }else if(id===45){a.phase=(b.reverse?1-((b.travel/1.55)%1):(b.travel/1.55)%1);trolley(a,b)}
  else if(id===52)scrubber(a,b)
  else if(id===17)pram(a,b,t,u)
  else if(id===18)mobility(a,b,t,u)
  else if([6,14,26,27,28,29,30,55].includes(id)){
   if(!forecourt(a,b,t,u))continue
  }else gesture(a,id,t,u,b)
  seen.add(id)
 }
 stage.draw(allProps)
}
function leave(k){
 if(k!==lastFloor)return
 G.Cars26?.worker?.postMessage({clear41:k})
 stage?.dispose();stage=seq=pack=sent=null;lastFloor=''
 ids.clear();inCar.clear();nativeProps.length=allProps.length=0
}
G.MomB3B5={read,frame,native,finish,leave,seen}
})(globalThis)
