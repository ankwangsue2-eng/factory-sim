/* AN'S 1–7F · moments17 · a26 classic */
;(function(G){'use strict';const motions=new Map(),extra={};(function(window){
/* AN'S Motions29 • 8F to 17F • 24-slot sampler shared with Motions28 • 26 Dec 2026 • classic script, no imports
   Local metres, seconds, radians. Right is -X, up +Y, face +Z.
   All samples are seekable, without frame history or engine mutations. */
(function (win) {
'use strict'
const {sin,cos,sqrt,PI,abs,min,max,acos,floor,atan2}=Math, TAU=2*PI,D=PI/180
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],DOWN=[0,-1,0],O=[0,0,0]
const clamp=(a,l=0,h=1)=>max(l,min(h,a)), lerp=(a,b,t)=>a+(b-a)*t
function ease(t){t=clamp(t);return t*t*t*(10+t*(6*t-15))}
function smooth(a,b,t){return ease((t-a)/(b-a))}
function pulse(t,a,b,c,d){return smooth(a,b,t)*(1-smooth(c,d,t))}
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],add=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]]
const sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const len=a=>sqrt(dot(a,a)),unit=(a,f=X)=>{let n=len(a);return n>1e-8?mul(a,1/n):f.slice()}
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
const reject=(p,n)=>add(p,n,-dot(p,n))
function rotate(v,ang){let c=cos(ang),s=sin(ang);return [v[0]*c+v[2]*s,v[1],v[2]*c-v[0]*s]}
function basis(p,y,r=0){
 const a=cos(p),b=sin(p),c=cos(r),d=sin(r)
 return [rotate([c,-d,0],y),rotate([a*d,a*c,b],y),rotate([-b*d,-b*c,a],y)]
}
const apply=(m,v)=>add(add(mul(m[0],v[0]),m[1],v[1]),m[2],v[2])
const product=(m,n)=>n.map(v=>apply(m,v))
function sdir(a,b,t,via=Z){
 let c=clamp(dot(a,b),-1,1)
 if(c>.998)return unit(mix(a,b,t),b)
 if(c<-.98){let m=unit(reject(via,a),Y);return t<.5?sdir(a,m,2*t):sdir(m,b,t*2-1)}
 let w=acos(c);return add(mul(a,sin((1-t)*w)/sin(w)),b,sin(t*w)/sin(w))
}
function demographics(p,base){
 p=p||{}
 const age=clamp(Number(p.age??base[2]),3,100),female=/^(f|w|woman|female|여|여성|여자)$/i.test(String(p.sex??p.gender??base[1]))
 let h=Number(p.height??p.heightM??(p.stature?1.7*p.stature:base[0]));if(h>3)h/=100
 if(!Number.isFinite(h+age))throw new TypeError('Finite age and height required')
 const k=clamp(h,.83,2.16)/1.7,old=smooth(55,80,age),young=1-smooth(8,17,age)
 const w=clamp(p.build??1,.8,1.24)
 const shoulder=p.shoulderX??(female ? .147:.171)*w,hip=p.hipX??shoulder*(.086/.169)
 return {k,age,old,young,female,w,shoulder,hip,depth:1-.19*old+.04*young,tempo:1-.16*old+.105*young+(female ? .016:-.006),seed:(p.seed?? .13)*2.417}
}
// Analytical two-link projection. The soft shoulder stop changes only a target,
// never a bone length. The planted heel stays fixed through the leg solve.
function limitReach(x,lo,hi,e){
 if(x>hi-e)return hi-e*Math.exp((hi-e-x)/e)
 if(x<lo+e)return lo+e*Math.exp((x-lo-e)/e)
 return x
}
function ik(start,end,a,b,pole,arm){
 let line=sub(end,start),d=len(line),axis=unit(line,DOWN)
 if(arm){let near=sqrt(a*a+b*b+2*a*b*cos(144.8*D))
  d=limitReach(d,near,a+b-.0007,.006);end=add(start,axis,d)}
 const c=clamp((d*d-a*a-b*b)/(2*a*b),-1,1)
 const u=(a*a-b*b+d*d)/(2*max(d,1e-6)),h=sqrt(max(0,a*a-u*u))
 const bend=unit(reject(pole,axis),unit(reject(X,axis),Z))
 return {mid:add(add(start,axis,u),bend,h),end,flex:acos(c),pole:bend}
}
function swingAxis(from,to,n){
 const k=cross(from,to),c=dot(from,to)
 if(c<-.98){
   const mid=unit(reject(Z,from),Y)
   return swingAxis(mid,to,swingAxis(from,mid,n))
 }
 return add(add(n,cross(k,n)),cross(k,cross(k,n)),1/(1+c))
}
function limb(a,b){
 const y=unit(sub(a,b),Y),q=1+y[1]
 if(q<.000001)return [X.slice(),y,[0,0,-1]]
 const x=unit([1-y[0]*y[0]/q,-y[0],-y[0]*y[2]/q])
 return [x,y,cross(x,y)]
}

// Lengths in metres at the model's bind height. 21–24 from family_5/QA/joints_mm.csv.
const families={
 21:[1.10,.555,.248,.059,.269,.334571,.108,.061,.181,.166,.0505],
 22:[1.20,.616,.276,.062,.292,.370,.111,.062,.204,.182,.0623],
 23:[1.39,.729,.331,.069,.339,.429812,.135,.071,.242,.206,.065],
 24:[1.39,.731,.329,.069,.334,.427812,.129,.070,.238,.205,.064],
 26:[1.70,.925,.432,.081,.404,.517,.146,.0743,.293,.256,.077],
 27:[1.70,.925,.432,.081,.404,.517,.171,.087,.293,.256,.077]
}
function fitBones(p={},bones=p.bones||p.boneLengths||{}){
 const code=Number(String(p.guest??p.guestId??'').replace(/\D/g,''))
 let h=p.height??p.heightM??(p.stature?1.70*p.stature:0)
 if(h>3)h/=100
 const isKid=p.age<15||(!p.age&&h&&h<1.5)
 const id=families[code]?code:isKid?(h&&h<=1.15?21:h&&h<1.30?22:/^f|여/i.test(p.sex||p.gender)?24:23):0
 const row=families[id]||families[27],w=clamp(p.build??1,.8,1.24)
 const [bind,H,T,a,sh,head,sx,hx,a1,a2,palm]=row
 let factor=(h||bones.height||bind)/(bones.height||bind)
 const alt=(!id&&/^f|여|^w/i.test(p.sex||p.gender))?.147:.171
 const b={height:bind,pelvis:H,thigh:T,ankle:a,shin:H-T-a,shoulderY:sh,headY:head,shoulderX:id?sx:alt*w,hipX:id?hx:alt*w*.086/.169,upperArm:a1,forearm:a2,palm}
 for(let k in b){
  const n=Number(bones[k]??b[k])
  if(!(n>0&&Number.isFinite(n)))throw new RangeError('Invalid bone '+k)
  b[k]=n*factor
 }
 b.height=h||bones.height||bind
 if(p.shoulderX)b.shoulderX=p.shoulderX*b.height/1.7
 if(p.hipX)b.hipX=p.hipX*b.height/1.7
 b.pelvis=b.thigh+b.shin+b.ankle
 return b
}
function character(p,defaults){
 p=p||{}
 let [height,sex,age]=defaults
 const code=Number(String(p.guest??p.guestId??'').replace(/\D/g,''))
 const b=fitBones({...p,age:p.age??age,sex:p.sex??p.gender??sex,height:p.height??p.heightM??(p.stature?1.7*p.stature:p.bones?.height??p.boneLengths?.height??families[code]?.[0]??height)})
 const k=b.height/1.70
 const C=demographics({...p,height:b.height},defaults)
 for(let key in b)C[key]=b[key]/k
 C.shoulder=C.shoulderX;C.hip=C.hipX;C.bones=b
 return C
}
const L=[],lookup=Object.create(null)
function define(id,name,label,upper,variants,roles){
 const modes=variants.map(([key,title,duration,loop=false])=>Object.freeze({key,title,duration,loop}))
 const m=Object.freeze({id,name,label,upper,variants:modes.length,duration:modes[0].duration,loop:modes[0].loop,pair:!!roles,roles:Object.freeze(roles||[]),modes:Object.freeze(modes)})
 L.push(m)
 for(const key of [id,name,label])lookup[String(key).toLowerCase()]=m
}
// The 26 numbers refer to the brief. Legacy samples are delegated by name, never copied.
define(6,'photoFinder','카메라 눈에 대기',false,[['frame','시선 맞추기·초점·두 컷·내리기',5.8]])
define(8,'spreadDuvet','이불 털어 펴기',false,[['snap','잡고 털어 편 뒤 놓기',5.9]])
define(9,'walkBehindBack','뒷짐 지고 걷기',false,[['stroll','천천히 둘러보며 걷기',1.66,true]])
define(10,'leanRail','난간에 기대 내려다보기',false,[['look','짚고 좌우로 보기',6.7]])
define(11,'sketchSeated','앉아 그림 그리기',false,[['sketch','연필 선과 관찰',6.8,true],['paint','붓칠',5.6,true]])
define(13,'playGuitar','기타 치기',false,[['strum','화음 전환과 엇박자',4.6,true]])
define(14,'playCello','첼로 켜기',false,[['bow','활 왕복과 왼손 이동',6.2,true]])
define(17,'aisleStep','줄 사이 게걸음',false,[['side','객석 앞 통과',1.43,true]])
define(19,'bowPhone','전화하며 꾸벅',false,[['nod','통화 중 두 번 인사',5.1]])
define(21,'shakeCocktail','칵테일 흔들기',false,[['shake','양손으로 흔들고 멈추기',4.8]])
define(22,'cutSteak','스테이크 썰기',false,[['cut','포크로 고정하고 두 번 썰기',5.4,true]])
define(24,'highStool','높은 의자 오르내리기',false,[['climb','발걸이 딛고 앉았다 내려오기',8.3]])
define(25,'massageRest','안마의자에 누워 있기',false,[['rest','기대서 발받침에 다리 올리기',9.5]])
define(26,'serveTongs','배식 집게질',false,[['pick','찬통에서 집어 식판에 놓기',4.5,true]])
const legacy={1:'tryBed',2:'tryBed',3:'openFridge',4:'petDog',5:'headphones',7:'vacuum',12:'playPiano',15:'standingOvation',16:'dozeOff',18:'typeKeys',20:'carryPlates',23:'propose'}
const requests=Object.freeze(Array.from({length:26},(_,j)=>{
 const i=j+1
 return Object.freeze({id:i,library:legacy[i]?'Motions28':'Motions29',name:legacy[i]||lookup[i].name})
}))
const heights=Object.freeze({bed8:.509,stool8:.6442,ring8:.222,stool9:.65,ring9:.21,stool14:.75,ring14:.2745,bench10:.454,piano10:.500,rail12:1.244,chair12:.46,chair13:.46,chair14:.45,massage14:.500,food14:.934,chair15:.4755,chair16:.45,table16:.75,stool16:.75,ring16:.27325,round16:.752,roundRing16:.2723923,stool17:.76,ring17:.284})
const floorNo=p=>parseInt(p.floor||p.level,10)||0
function reuse(key,t,p,out){
 const name=legacy[key]||key, i=Number(key)||+Object.keys(legacy).find(j=>legacy[j]===name)
 if(!i||!legacy[i])throw new RangeError('Unknown motion '+key)
 const M=win.Motions28
 if(!M)throw new Error(name+' requires the existing motions28.js')
 const J=M.sample(name,t,p,out),H=heights,F=floorNo(p),k=J.scale
 // Adapt established seat clips to the actual contact surface. Keep hands fixed on keys.
 if([1,2,12,15,16,18].includes(i)){
  const bed=i<=2,keys=i===12||i===18
  const base=bed?.475:.45,top=bed?(p.bedHeight??H.bed8):(p.seatHeight??(i===12?(F===13?H.chair13:H.piano10):F===15||i===18?H.chair15:F===13?H.chair13:.45))
  const delta=top-base,ramp=bed?max(J.sit,smooth(2,3,min(J.time,J.duration-J.time))):J.sit
  const j=J.joints,b=J.bones
  const offset=bed?lerp(0,top+.091*k+.014*k*(1-J.sit)-j[0].position[1],smooth(1.18,2.08,min(J.time,J.duration-J.time)))+delta*J.sit*(1-smooth(1.18,2.08,min(J.time,J.duration-J.time))):delta*ramp
  J.support.center[1]=top;J.support.height=top
  if(bed){J.support.size[1]=top;J.prop.position[1]=top}
  const up=q=>add(q,Y,offset)
  for(let n of [0,1,2,3,6,9,12,15,21,22,23])j[n].position=up(j[n].position)
  J.pelvis.position=j[0].position;J.pelvis.move=up(J.pelvis.move);J.head.mouth=up(J.head.mouth)
  for(let a=0;a<=1;a++){
   const side=a?'L':'R',f=J.feet[side],h=J.hands[side],n=3+3*a,l=n+6
   const lift=bed?smooth(0,.28*k,f.position[1]):0
   const old=f.position
   let pos=add(old,Y,lift*delta)
   if(bed){
    // The pelvis turns before the second heel lifts. Cancel that rotation during stance.
    const stance=[(a?1:-1)*(b.hipX+.009*k),0,(a?-.024:.024)*k]
    pos=mix(rotate(sub(stance,J.root.position),-J.root.yaw),pos,smooth(0,.046*k,old[1]))
    f.yaw-=(1-smooth(0,.046*k,old[1]))*J.root.yaw
    j[n+2].axes=basis(f.pitch,f.yaw)
   }
   if(bed){
    const d=add(sub(pos,j[n].position),j[n+2].axes[1],b.ankle)
    const reach=sqrt(b.thigh*b.thigh+b.shin*b.shin+2*b.thigh*b.shin*cos(138*D))
    if(len(d)<reach)pos=add(pos,Z,sqrt(max(0,reach*reach-d[0]*d[0]-d[1]*d[1]))-d[2])
   }
   j[n+2].position=f.position=pos;f.ankle=add(pos,j[n+2].axes[1],b.ankle)
   const leg=ik(j[n].position,f.ankle,b.thigh,b.shin,f.pole,false)
   j[n+1].position=f.knee=leg.mid;f.kneeFlexion=leg.flex
   j[n].axes=limb(j[n].position,f.knee);j[n+1].axes=limb(f.knee,f.ankle)
   h.shoulder=j[l].position
   if(keys){
    const arm=ik(h.shoulder,h.wrist,b.upperArm,b.forearm,h.elbowPole,true)
    j[l+1].position=h.elbow=arm.mid;h.elbowFlexion=arm.flex
    j[l].axes=limb(h.shoulder,h.elbow);j[l+1].axes=limb(h.elbow,h.wrist)
   }else{
    j[l+1].position=h.elbow=up(h.elbow);j[l+2].position=h.wrist=up(h.wrist)
    h.position=up(h.position);h.contact=up(h.contact)
   }
  }
 }
 return J
}
// Non-destructive deformation for the Props28 duvet, from base coordinates.
function duvetPoint(p,v){
 const t=clamp((v[2]+.97)/1.94),lift=p.edge-p.base,dist=v[0]/.76
 const wave=sin(PI*clamp((t-p.front+.46)/.87))**2*p.billow
 return [p.position[0]+v[0]*(1-.19*(1-t)*p.gather),p.base+lift*(1-smooth(0,.78,t))+wave+(v[1]-.03)*.68+.05*dist*dist*p.gather,p.position[2]+t*p.length]
}

const list=Object.freeze(L)
function sample(name,t,person={},out={}){
 const p=person||{},key=typeof name==='object'?name.name:name
 const M=lookup[String(key).toLowerCase()]||lookup[Number(key)]
 if(!M)return reuse(key,t,p,out)
 if(!Number.isFinite(t))throw new TypeError('Motion time must be seconds')
 const id=M.id,paired=false,second=false,C=character(p,[1.70,"M",32]),K=C.k,pace=C.tempo
 const mode=p.mode??p.variant??1
 const V=M.modes[Number(mode)-1]||M.modes.find(v=>v.key===mode||v.title===mode)||M.modes[0]
 const variant=M.modes.indexOf(V)+1,loop=V.loop
 const period=V.duration/(loop&&id!==0?pace:1),time=loop?t-period*floor(t/period):clamp(t,0,period)
 const u=time/period,T=V.duration,clock=T*(u+(loop?0:(pace-1)*sin(TAU*u)/TAU))
 let otherPosition=null,otherYaw=0,meeting=null,engaged=false,pairPoints=[],post=null,freeLegs=false,legPole=null,chestOverride=null,hipOverride=null
 const S=(a,b,d=0)=>smooth(a+d,b+d,clock)
 const P=(a,b,c,d,delay=0)=>pulse(clock,a+delay,b+delay,c+delay,d+delay)
 const wave=(a,b)=>sin(TAU*(u*a+b))
 const gate=loop?1:P(0,min(.58,T*.18),T-min(.64,T*.18),T)
 const slow=loop?t/period:clock/4.95
 const sway=Math.tanh(1.51*sin(TAU*slow+C.seed))
 const breath=sin(TAU*slow+.61+C.seed)
 const restGrip=clamp(.265+.041*sway+.018*breath+.027*C.old,.21,.37)
 const root=[0,0,0];let facing=0,stepLength=0,phase=u
 let hp=0,hy=.027*sway,hr=.023*sway,cp=.012+.008*breath,cy=-.022*sway,cr=-.022*sway,neckP=.013+.009*breath,neckY=.019*sway,neckR=.009*sway
 let dx=.033*sway,dy=C.pelvis-.010+.002*breath-.002*sway*sway,dz=.003*breath,sit=0
 let prop=null,cue='',overlay=gate,goal=[],support=null,carry=null,chair=null,signals={},tools=[]
 const targets=[],hipWidth=C.hip+.009,defaultFoot=i=>[(i?1:-1)*hipWidth,0,i?-.024:.024]
 let st=[0,1].map(i=>({pos:defaultFoot(i),yaw:(i?1:-1)*.055,roll:0,on:true}))
 function hand(i,f,pos,direction,normal,shape='open',pole,absolute=false,grip){
  goal[i]={f:clamp(f),pos,direction:unit(direction),normal:unit(normal),shape,pole,absolute,grip}
 }
 function worldPoint(a){return add(root,rotate(mul(a,K),facing))}
 function localPoint(a){return mul(rotate(sub(a,root),-facing),1/K)}
 function foot(i,pos,yaw,lift=0,roll=0){st[i]={pos,yaw,roll,on:lift<=1e-28,air:true}}
 function reach(i,f,world,dir,n,shape='grip',pole,grip,kind='palm',contact=null){
  hand(i,f,localPoint(world),dir,n,shape,pole,true,grip)
  if(f>=1-1e-9)targets.push({hand:i?'L':'R',kind,position:contact||world})
 }
 function tool(type,position,rotation=[0,0,0],weight=1,extra={}){
  const x={type,position,rotation,weight:clamp(weight),...extra}
  tools.push(x);if(!prop)prop=x;return x
 }
 const depth=C.depth,rise=q=>4*q*(1-q)
 function path(z,k){
   return k?[(1-cos(z*k))/k,0,sin(z*k)/k]:[0,0,z]
 }
 // Each planted shoe has a persistent position AND heading in event space, even on a bend.
 function gait(q,stride,curve=0,stop=0){
  let z=q*stride;phase=q;stepLength=stride*.5
  facing=z*curve;const rr=path(z,curve);root[0]=rr[0];root[2]=rr[2]
  const g=TAU*q
  for(let i=0;i<2;i++){
   const sign=i?1:-1,off=i*.5,f=q+off-floor(q+off),v=clamp((f-.55)/.45)
   const up=sin(PI*v)**2,anchor=stride*(floor(q+off)-off+.275+v-sin(TAU*v)/TAU)
   const point=add(path(anchor,curve),rotate([sign*hipWidth*K,0,0],curve*anchor))
   let pos=localPoint(point)
   pos[0]+=sign*.013*up;pos[1]=(.054+.006*sin(TAU*v))*up
   foot(i,pos,sign*.055+curve*(anchor-z),up,(.215*sin(TAU*v)+.048)*up)
  }
  const mov=1-stop
  dx=.022*sin(g-.28)*mov+.025*sway*stop;dy=C.pelvis-.054-.009*cos(2*g-.51)+.021*stop;dz=.011
  hy=-.079*cos(g-.24)*mov;hr=.023*sin(g-.26)*mov
  cy=.067*cos(g+.26)*mov;cr=-.018*sin(g-.34)*mov;cp=.079+.006*cos(g)
  neckY=-cy*.71;neckP=-.03+.008*sin(g-.51);neckR=.013*sin(g)
 }
 function palm(i,f,q,grip=.32,d=null,n=null,el=null,arc=null,global=false){
   const s=i?1:-1
   const args=[i,f,q,d||[-s*.18,.10,1],n||[-s,-.14,-.1],grip>.53?'grip':'open',el||[s*.834,-.78,-.56]]
   if(global)reach(...args,grip)
   else hand(...args,false,grip)
   if(arc)goal[i].arc=arc
 }
 function touch(i,q,f=1,grip=.82,d,n,el,arc){palm(i,f,q,grip,d,n,el,arc,true)}
 function seatPose(v,height,lean=0,back=.338){
   sit=v;dy=lerp(dy,height/K+.091,v);dz=lerp(dz,-back,v)+.112*lean
   hp+=.158*v+.203*lean;cp+=.094*v+.55*lean*depth;neckP+=.113*v+.172*lean
   dx*=1-.76*v;hr*=1-.7*v
 }
 const H=heights,F=floorNo(p)
 const anchored=(type,pos,ax,extra={})=>tool(type,pos,[0,0,0],1,{axes:ax,grips:{},...extra})
 const place=(obj,point)=>add(obj.position,apply(obj.axes,point))
 function hold(obj,i,pt,g,d,n,el){
  const q=place(obj,pt);obj.grips[i?'L':'R']=q
  touch(i,q,1,g,d,n,el)
 }
 function seated(y,type='chair',back=.338){
  const h=p.seatHeight??y
  seatPose(1,h,0,back);dx=.005*sway;dz=-back
  support={type,height:h,center:[0,h,dz*K]};return h
 }
 const Id=basis(0,0)
 switch(id){
 case 6:{
  const raise=P(.44,1.85,4.39,5.65),focus=P(1.89,2.43,3.9,4.32)
  const click=P(2.52,2.615,2.655,2.74)+P(3.668,3.76,3.802,3.89)
  const pan=.172*P(.8,1.95,2.7,3.68)-.116*P(2.83,3.61,4.12,5.17)
  dx-=.039*raise;cy+=pan*.61;neckY+=pan*.39;cp+=.047*raise;neckP-=.104*raise
  carry=(hip,mouth,ax)=>{
   const eyepiece=worldPoint(add(mouth,apply(ax,[-.033,.054,.016])))
   const m=product(ax,basis(.449*(1-raise),0,.044*(1-focus)))
   const origin=mix(worldPoint(add(hip,[-.012,.088,.307])),sub(eyepiece,apply(m,[.013,.084,-.035])),raise)
   origin[2]+=.124*sin(PI*raise)
   // The stock camera's right grip is at +X. Mirror its geometry in model space only.
   const c=anchored('camera',origin,m,{scale:[-1,1,1],trigger:click,flash:click>.95})
   hold(c,0,[-.055,.048,.022],.78+.14*click,[.16,.91,.52],[1,0,.21],[-.89,-.99,-.18])
   hold(c,1,[.03,.045,.079],.57,[-.62,.42,.51],[0,1,0],[.68,-1,-.43])
   signals={focus,click,eye:eyepiece,lens:place(c,[.013,.05,.116])}
  }
  cue=click>.45?'shutter':focus>.4?'focus':raise>.2?'frame':'check';break
 }
 case 8:{
  const y=p.bedHeight??H.bed8,grab=P(.15,1.04,4.49,5.56),snap=P(1.07,2.05,2.147,3.174)
  const b=P(1.37,2.36,2.88,4.446),forward=P(2.105,2.88,3.771,4.603)
  const reach=grab*(1-snap)
  cp+=.914*reach;hp+=.41*reach;dy-=.214*reach;dz-=.092*reach
  neckP+=.199*grab-.329*reach;dx*=1-.91*grab
  const edge=y+.041+(.73*K)*snap+.085*forward
  const obj=tool('duvet',[0,y+.041,.345*K+.14*forward],O.slice(),1,{edge,base:y+.041,front:S(1.55,4.068),length:1.94-.46*b-.12*forward,gather:snap,billow:.387*b,grips:{}})
  for(let i=0;i<2;i++){
   const s=i?1:-1,q=duvetPoint(obj,[s*.352*K,.03,-.97])
   obj.grips[i?'L':'R']=q
   touch(i,q,grab,.76,[s*.08,-.85+.81*snap,1],[0,-1,-.68],[s*.54,-.39,-1],[0,.071,.004])
  }
  support={type:'bed',height:y,center:[0,y,1.315]};signals={grab,billow:b,release:S(4.49,4.84)}
  cue=snap>.49?'snap':b>.03?'settle':grab>.1?'grasp':'rest';break
 }
 case 9:{
  gait(t/period,(p.stride??.872)*K,p.curvature??0)
  cp+=.018;neckY+=.24*wave(1,.15);neckP-=.076+.06*wave(1,-.12)
  const a=[.026,.034,-.197],b=[-.034,.067,-.224]
  palm(0,1,a,.39,[.898,-.386,0],[0,0,-1],[-.83,-.755,-.91])
  palm(1,1,b,.56,[-.861,-.465,.07],[0,.05,1],[.82,-.755,-1])
  cue='stroll';signals.look=neckY;break
 }
 case 10:{
  const rail=p.railHeight??H.rail12,on=P(.21,1.39,5.268,6.41),look=P(1.21,2.01,4.81,5.58)
  const height=rail+.022*K,dist=.36*K
  hp+=.133*look;cp+=.409*look;neckP+=.726*look;neckY+=.359*P(2.02,2.84,3.25,4.67)-.19*P(3.59,4.63,4.94,5.65)
  dz-=.049*look;dx+=.031*wave(1,.12)*look
  for(let i=0;i<2;i++){
   const s=i?1:-1
   touch(i,[s*.257*K,height,dist],P(.21+.147*i,1.195+.18*i,5.268+.121*i,6.41+.125*i),.39,[-s*.12,-.24,1],[0,-1,-.22],[s*.65,-.51,-.72],[0,.145,.02])
  }
  support={type:'rail',center:[0,rail,dist],height:rail};signals={on,look};cue=look>.35?'lookDown':'brace';break
 }
 case 11:{
  const h=seated(F===13?H.chair13:H.chair12)
  const read=P(2.95,3.62,4.16,4.96),paint=variant===2
  cp+=.235-.175*read;neckP+=.472-.599*read;neckY+=.13*read;cr+=.04*wave(2,.11)
  const book=anchored('sketchbook',[.018*K,h+.233*K,.041*K],basis(-.365,.097,.056))
  hold(book,1,[.1395,.00975,.04],.54,[-.479,.288,.821],[-.14,.956,.122])
  const stroke=TAU*u*(paint?6:11),lift=(.5+.5*cos(stroke))**6
  const tip=[-.028+.057*wave(3,.19)+.014*sin(stroke),.027+.019*lift+.07*read,.045*wave(2,.22)+.022*cos(stroke)]
  const a=anchored(paint?'brush':'pencil',place(book,tip),product(book.axes,basis(-.36,.11,-.581+.058*sin(stroke))))
  hold(a,0,[0,paint?.08:.053,0],.74,[.54,-.63,.63],[.82,.17,.09])
  signals={ink:(1-read)*(1-lift),tip:a.position,uv:[.5+tip[0]/.311,.5-tip[2]/.224]}
  cue=read>.25?'observe':'draw';break
 }
 case 13:{
  const h=seated(F===13?H.chair13:H.bench10)
  const pull=wave(8,0),change=.5+.5*wave(2,.16)
  cp+=.079;neckP+=.254+.089*wave(4,0);neckY+=.34*change
  const g=anchored('guitar',[-.156*K,h+.122*K,-.052*K],basis(-.09,-.046,.214+.015*wave(2,.04)),{strum:pull})
  hold(g,0,[.005,.186+.062*pull,.065],.49,[.59,-.803,.139],[.207,0,-1],[-.68,-.037,-1])
  hold(g,1,[.492+.056*change,.184,-.014],.78,[-.154,.97,.19],[0,.3,1],[.83,-.974,-.469])
  signals={pick:pull,fret:change};cue='strum';break
 }
 case 14:{
  const h=seated(H.chair13,'bench',.324)
  cp+=.108;cy+=.045*wave(3,0);neckP+=.261;neckY+=.14
  for(let i=0;i<2;i++)foot(i,[(i?1:-1)*.274,0,i?.07:.012],(i?1:-1)*.299)
  legPole=[[-.59,.09,1],[.59,.09,1]]
  const c=anchored('cello',[.002,0,.237*K],basis(-.322,.034,.192))
  const bow=wave(3,.05),bridge=place(c,[0,.558,.106]),rise=.104*wave(2,.16)
  hold(c,1,[0,1.012+.045*wave(4,.04),.05],.77,[.082,.88,.212],[-1,0,-.31])
  const axes=basis(.08,-.09,rise),slide=.113*bow+.061
  const w=anchored('bow',sub(bridge,apply(axes,[-slide,.004,0])),axes,{hairAt:-slide})
  hold(w,0,[-.28002,.02295,0],.81,[.65,-.128,.76],[0,-1,-.04],[-.89,-.63,-.67])
  signals={bridge,slide,h};cue=cos(TAU*(3*u+.05))>0?'downBow':'upBow';break
 }

 case 17:{
  const q=t/period,stride=(p.direction===-1?-1:1)*.273,dir=Math.sign(stride)
  root[0]=stride*q*K;phase=q;stepLength=abs(stride)*K/2
  for(let i=0;i<2;i++){
   const s=i?1:-1,shift=s===dir?.5:0,half=q+shift
   const v=clamp((half-floor(half)-.555)/.445),lift=sin(PI*v)**2
   const at=stride*(floor(half)-shift+.2775+ease(v))
   foot(i,[s*.128+at-q*stride,.043*lift,s*.011-.024*lift],.037*s,lift)
   palm(i,1,[s*(.123+.017*wave(1,0)),.124+.014*wave(2,i*.3),.224],.416,[-s*.73,.474,.456],[0,-.17,-1])
  }
  dx=.017*dir*wave(1,.02);dy-=.049+.016*wave(2,.25);cp+=.242
  cy+=.172*dir;neckY+=.48*dir;neckP+=.216
  cue='pass';break
 }
 case 19:{
  const bow=P(.636,1.71,1.96,2.954)+.411*P(3.06,3.59,3.72,4.36)
  hp+=.25*bow;cp+=.684*bow;neckP+=.117*bow;neckR-=.121
  dz-=.112*bow;dy-=.033*bow
  carry=(hip,mouth,ax)=>{
   const ear=worldPoint(add(mouth,apply(ax,[-.086,.029,-.092])))
   const phone=anchored('phone',ear,product(ax,basis(-.329,PI/2)))
   hold(phone,0,[.003,-.023,-.017],.815,[.075,.991,.078],[1,0,.14],[-.571,-1,-.27])
   palm(1,1,[.106,.015-.096*bow,.161+.044*bow],.196,[-.81,-.52,.18],[0,0,-1])
  }
  signals.bow=bow;cue=bow>.22?'bow':'listen';break
 }
 case 21:{
  const x=P(.19,1.14,3.717,4.58),j=P(.889,1.39,3.36,3.939),r=TAU*(12*u+.063*sin(6*PI*u))
  const snap=j*sin(r),tw=j*cos(r)
  dy-=.041*x+.012*snap;dx-=.036*x;cy-=.261*x-.033*tw;cp+=.048*x;neckY+=.13*x;neckP+=.174*(1-x)
  const m=basis(.172+.51*x-.232*tw,-.253*x,.456*x+.134*snap)
  const c=[(-.193*x+.019*tw)*K,(1.013+.323*x+.069*snap)*K,(.275-.047*x+.085*snap)*K]
  const obj=anchored('shaker',sub(c,apply(m,[0,.124,0])),m)
  hold(obj,0,[-.022,.039,.006],.78,[.51,.603,.62],[1,.18,0],[-.82,-1,-.533])
  hold(obj,1,[.018,.216,.001],.736,[-.56,.584,.66],[-.94,-.34,0],[.91,-.781,-.27])
  signals={shake:j,stroke:snap};cue=j>.03?'shake':'hold';break
 }
 case 22:{
  const h=seated(H.chair16),surface=p.tableHeight??H.table16
  const press=P(.298,.934,4.15,4.866),saw=P(.91,1.38,3.63,4.106)
  const cut=.038*saw*wave(5,.116),lift=.064*(1-press),shift=.016*S(2.35,2.863)-.016*S(4.55,5.3)
  cp+=.224+.124*press;neckP+=.318+.05*press;cy+=.054*wave(1,0)
  const plate=anchored('courseSteak',[.002,surface,.136*K],Id)
  const fork=anchored('fork',[.034,surface+.035+lift,.133*K],basis(-.566,-.14,.265))
  const knife=anchored('steakKnife',[-.026+shift,surface+.019+.014*(1-saw)+lift,.155*K+cut],basis(-.99+.053*wave(5,.116),.083,-.18))
  hold(fork,1,[0,.139,0],.81,[-.077,-.54,.823],[-.81,-.36,-.12])
  hold(knife,0,[0,.152,0],.838,[.072,-.54,.86],[.81,-.38,-.12])
  signals={press,saw,stroke:cut};support.tableTop=surface;cue=saw>.15?'slice':'pin';break
 }
 case 24:{
  // 16F seatId means furniture.index, not its (different) array offset.
  const seat=Number(p.seatId??p.itemId), round=F===16&&seat>=48&&seat<=58
  const y=p.seatHeight??(round?H.round16:H['stool'+F]??H.stool16)
  const footY=p.ringHeight??(round?H.roundRing16:F===8&&seat===255?.21:F===8&&seat===256?.206:H['ring'+F]??H.ring16)
  const sideX=F===8&&seat===255?.024:Math.min(.105,.098*K)
  const front=p.ringForward??(F===17||round?sqrt((F===17?.1915:.157)**2-sideX**2):F===8?(seat===255?.025:seat===256?.045:.129):F===9?.138:F===14?.115:.112)
  const q=min(clock,T-clock),step=smooth(.19,1.22,q),up=pulse(q,.82,1.605,1.652,2.531)
  const back=smooth(.856,2.496,q),second=smooth(1.157,2.57,q)
  sit=smooth(1.62,2.585,q);dx+=.066*step*(1-sit);dx*=1-.8*sit
  dz=lerp(dz,-.295,back);dy=lerp(dy-.079*step+.132*up,y/K+.091,sit)
  hp+=.109*step;cp+=.382*step*(1-sit)+.073*sit;neckP+=.322*step-.242*sit
  for(let i=0;i<2;i++){
   const sign=i?1:-1,f=i?step:second,bump=rise(f)
   const to=[sign*sideX/K,footY/K,-.295+front/K-.052]
   const a=mix(defaultFoot(i),to,f);a[1]+=.084*bump;a[2]+=.076*bump
   foot(i,a,.055*sign,bump,.153*bump)
   const brace=pulse(q,1.4,2.2,2.5,3.13)
   const loc=mix([sign*.209,.038,.246],[sign*.16-dx,(y+.018)/K-dy,-.206-dz],brace)
   palm(i,smooth(.015,1.1,q),loc,.269,[sign*.134,-.48,.87],[0,-1,-.3])
  }
  support={type:'stool',center:[0,y,-.295*K],height:y,ring:footY,ringForward:front}
  signals={step,up,second};cue=sit>.999?'sit':clock>T*.5?'descend':'ascend';break
 }
 case 25:{
  const h=seated(H.massage14,'massage',.26)
  const recline=P(.259,2.958,6.814,9.289),rest=P(2.387,3.59,6.368,7.599)
  hp-=.494*recline;cp=lerp(.079,-(PI/2-.96),recline)+.006*rest*wave(19,0)
  neckP=.176-.133*rest;neckY+=.066*rest;neckR+=.073*rest;dx*=.214
  for(let i=0;i<2;i++){
   const s=i?1:-1,leg=P(.66+.145*i,3.081,6.613,8.88+.08*i)
   const alpha=1.184*leg,lever=.421
   const end=[s*.105,h/K+.032-lever*cos(alpha),.071+lever*sin(alpha)]
   const a=mix(defaultFoot(i),end,smooth(0,.22,leg))
   foot(i,a,s*.055,leg,-alpha)
   palm(i,1,[s*.303,.093-.046*rest,.25-.111*recline],.24,[.063*s,-.036,1],[0,-1,0])
  }
  signals={recline,blink:rest,motor:rest*wave(19,0)};cue=rest>.63?'rest':'tilt';break
 }
 case 26:{
  const pinch=P(.683,1.066,2.602,2.978),down=P(.094,.643,1.059,1.691),over=P(1.251,2.366,3.395,4.469),drop=P(2.171,2.667,2.988,3.486)
  const foodY=p.foodHeight??H.food14,top=p.trayHeight??.903
  cp+=.214*down+.107*drop;neckP+=.349+.135*drop;neckY+=-.214+.43*over;cy+=.144*over-.061
  const tray=anchored('mealTray',[.142,top,.181],Id)
  hold(tray,1,[.19039,.031,0],.47,[-.292,-.24,.853],[-1,-.07,0])
  const tip=[lerp(-.168,.047,over),lerp(foodY+.013,top+.072,over)+.217*(1-down-drop)+.067*pinch*(1-down-drop),lerp(.414,.202,over)]
  const ax=basis(.971-.304*pinch+.205*drop,.041+.4*over)
  const obj=anchored('tongs',sub(tip,apply(ax,[0,.022,.1135])),ax,{close:pinch})
  hold(obj,0,[0,.021,-.045],.49+.382*pinch,[.33,-.514,.813],[.879,-.1,0])
  signals={pinch,tip,foodHeld:clock>=.942&&clock<2.829,release:S(2.723,2.911)}
  support={type:'serve',height:foodY,tray:top};cue=drop>.27?'release':over>.13?'transfer':pinch>.31?'pinch':'reach';break
 }
 }


 // Lift only the swinging foot. Roll about the heel or the ball of the foot.
 const pelvisAxes=hipOverride||basis(hp,hy,hr),chestAxes=chestOverride||basis(cp,cy,cr)
 const cap=(a,b,w=.007)=>{let h=max(w-abs(a-b),0);return min(a,b)-h*h/(4*w)}
 for(let i=0;i<2;i++){
  let f=st[i],s=i?1:-1
  f.axis=f.custom||basis(f.roll,f.yaw)
  const pivot=f.roll>=0 ? .184:-.074
  f.sole=f.air?f.pos:add(f.pos,rotate([0,pivot*sin(f.roll),pivot*(1-cos(f.roll))],f.yaw))
  f.ankle=add(f.sole,f.axis[1],C.ankle)
  f.base=mul(pelvisAxes[0],s*C.hip)
  let d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle),lat2=d[0]*d[0]+d[2]*d[2]
  const ceiling=f.ankle[1]-f.base[1]+sqrt(max(.00001,(C.thigh+C.shin-.0012)**2-lat2))
  if(!freeLegs)dy=cap(dy,ceiling,.021)
 }
 for(let i=0;i<2;i++){
  let f=st[i],d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle)
  let h=f.ankle[1]-f.base[1]+sqrt(max(0,(C.thigh**2+C.shin**2+2*C.thigh*C.shin*cos(139.7*D))-d[0]**2-d[2]**2))
  if(!freeLegs)dy=-cap(-dy,-h,.006)
 }
 const hip=[dx,dy,dz]
 const body=q=>add(hip,apply(chestAxes,q))
 neckY=clamp(neckY,-69.8*D,69.8*D)
 const headAxes=product(chestAxes,basis(neckP,neckY,neckR)),head=body([0,C.headY,.007/K])
 const mouth=add(head,apply(headAxes,[0,.058,.103]))
 if(carry)carry(hip,mouth,headAxes)
 const joints=out.joints||(out.joints=Array(24))
 const J=(id,p,m)=>{
  const j=joints[id]||(joints[id]={})
  j.position=mul(p,K);j.axes=m
 }
 J(0,hip,pelvisAxes);J(1,hip,chestAxes);J(2,head,headAxes)
 J(21,hip,product(chestAxes,basis(.24*neckP,.32*neckY,.24*neckR)))
 const hands=out.hands||(out.hands={}),feet=out.feet||(out.feet={})
 let hem=0
 for(let pass=0;pass<2;pass++){
  const i=pass
  let s=i?1:-1,f=st[i],side=i?'L':'R',h=goal[i],j=3+3*i,l=9+3*i
  const k=add(hip,f.base),pole=legPole?legPole[i]:rotate([s*(.071+.155*clamp((.89-dy)/.44)),0,1],.41*hy+.59*f.yaw)
  const leg=ik(k,f.ankle,C.thigh,C.shin,pole,false)
  const legOrient=(v,w)=>product(basis(0,f.yaw*.58),limb(O,rotate(sub(w,v),-f.yaw*.58)))
  J(j,k,legOrient(k,leg.mid));J(j+1,leg.mid,legOrient(leg.mid,f.ankle));J(j+2,f.sole,f.axis)
  hem+=.5*atan2(leg.mid[2]-k[2],k[1]-leg.mid[1])
  const footOut=feet[side]||(feet[side]={})
  Object.assign(footOut,{position:joints[j+2].position,yaw:f.yaw,pitch:f.roll,planted:f.on,ankle:mul(f.ankle,K),knee:joints[j+1].position,kneeFlexion:leg.flex,pole})
  const shoulder=body([s*C.shoulder,C.shoulderY+.002*breath,-.004])
  const origin=add(hip,[s*(C.shoulder+.075)+.007*sway,C.shoulderY-C.upperArm-C.forearm-C.palm+.033+.004*breath+.005*s*sway,.092+.005*breath+.013*s*sway])
  let dir=unit([s*.034,-1,.226+.04*sway]),normal=[-s,-.06,.193],q=origin,weight=0,shape='open'
  let poleArm=[s*.322,-.51,-.96]
  if(h){
   weight=h.f
   let goalPos=h.absolute?h.pos:add(hip,h.pos)
   q=mix(origin,goalPos,weight)
   if(h.arc)q=add(q,h.arc,sin(PI*weight))
   const origDir=dir,flat=unit(reject(normal,dir))
   dir=sdir(origDir,h.direction,weight)
   const goalNormal=unit(reject(h.normal,h.direction),flat)
   if(weight>=1)normal=goalNormal
   else{
    const transported=swingAxis(origDir,h.direction,flat)
    const angle=atan2(dot(cross(transported,goalNormal),h.direction),dot(transported,goalNormal))*weight
    const ref=swingAxis(origDir,dir,flat)
    normal=add(mul(ref,cos(angle)),cross(dir,ref),sin(angle))
   }
   if(h.pole)poleArm=mix(poleArm,h.pole,weight)
   if(weight>.46)shape=h.shape
  }
  let wrist=add(q,dir,-C.palm)
  let arm=ik(shoulder,wrist,C.upperArm,C.forearm,poleArm,true)
  // Move the wrist around the same palm centre when gripping a tool at a large angle.
  // Index tips and open-palm reference planes are fixed and must not be re-aimed here.
  if(h&&h.shape!=='point'&&!h.still){
   const bend=acos(clamp(dot(dir,unit(sub(arm.end,arm.mid))),-1,1))
   const f=.57*smooth(.73,1.95,bend)*smooth(.188,.257,len(sub(q,shoulder)))
   if(f>0){
     const alt=sdir(dir,unit(sub(q,arm.mid)),f)
     normal=swingAxis(dir,alt,normal);dir=alt
     wrist=add(q,dir,-C.palm);arm=ik(shoulder,wrist,C.upperArm,C.forearm,poleArm,true)
   }
  }
  if(h&&!h.still){
    // Swivel around the palm before the wrist would enter the elbow stop.
    const delta=sub(q,shoulder),d=len(delta),u=unit(delta),a=C.upperArm,b=C.forearm,l=C.palm
    const lo=sqrt(a*a+b*b+2*a*b*cos(143*D))+.007,hi=a+b-.009
    const minCos=(d*d+l*l-hi*hi)/(2*d*l),maxCos=(d*d+l*l-lo*lo)/(2*d*l)
    const prev=dot(dir,u)
    if(prev>maxCos||prev<minCos){
      const proj=clamp(prev,minCos,maxCos),c=clamp(proj,-1,1)
      const alt=unit(add(mul(u,c),unit(reject(dir,u),unit(reject(mul(poleArm,-1),u))),sqrt(1-c*c)))
      normal=swingAxis(dir,alt,normal);dir=alt
      wrist=add(q,dir,-C.palm);arm=ik(shoulder,wrist,a,b,poleArm,true)
    }
  }
  const palm=add(arm.end,dir,C.palm)
  normal=unit(reject(normal,dir),unit(reject([-s,0,0],dir),Z))
  const ax=mul(normal,-s),ay=mul(dir,-1),az=cross(ax,ay)
  J(22+i,shoulder,chestAxes);J(l,shoulder,limb(shoulder,arm.mid));J(l+1,arm.mid,limb(arm.mid,arm.end));J(l+2,arm.end,[ax,ay,az])
  const handOut=hands[side]||(hands[side]={})
  Object.assign(handOut,{position:mul(palm,K),palm:normal,direction:dir,elbowPole:poleArm,elbow:joints[l+1].position,
   wrist:joints[l+2].position,shoulder:joints[l].position,elbowFlexion:arm.flex,shape,
   grip:lerp(restGrip,h?.grip??(h&&h.shape==="grip" ? .91 : .04),weight),relaxed:1-weight,point:h&&h.shape==='point'?weight:0,
   contact:mul(add(palm,normal,.017),K),targetCorrection:len(sub(q,palm))*K})
 }
 if(post)post(hands,feet,hip)
 J(15,hip,basis(-sit*hem-(1-sit)*.036,hy*(1-sit)*.84))
 for(let i=16;i<=20;i++)joints[i]=null
 Object.assign(out,{id,name:M.name,time,duration:period,loop,upper:M.upper,weight:overlay,role:paired?M.roles[+second]:null,variant,mode:V.key,
  root:{position:root,yaw:facing},pelvis:{position:joints[0].position,move:mul([dx,dy-C.pelvis,dz],K),pitch:hp,yaw:hy,roll:hr},
  chest:{pitch:cp,yaw:cy,roll:cr},head:{pitch:neckP,yaw:neckY,roll:neckR,mouth:mul(mouth,K)},
  pair:paired?{otherPosition,otherYaw,meeting,engaged,points:pairPoints,distance:len(sub(root,otherPosition))}:null,targets,chair,signals,tools,
  prop,cue,sit,support,stepLength,phase:phase-floor(phase),scale:K,build:C.w,bones:C.bones})
 return out
}
win.Motions29=Object.freeze({list,sample,fitBones,requests,heights,duvetPoint})
})(typeof window==='undefined'?globalThis:window)
})(extra);
// 1·7층에서 일행이 모퉁이를 돌 때 화면의 상체 중심이 보행 선분에서 멀어지는 것을 제한한다.
// 이번 표시분만 건드리며 실제 보행 좌표, 의자 예약과 시계는 그대로 둔다.
function align(key,list,t){
 if(key!=='1F'&&key!=='7F')return
 let alpha=t*8-Math.floor(t*8+1e-7);if(alpha<0)alpha=0
 const put=G.People6Kit?.shift6||((a,x,z)=>{a.rx=x;a.ry=z}) // 몸만 옮기면 발이 뒤에 남음(광수 12/27)
 for(const a of list){
   if(!a.f||a.ride6||a.f.key!==key)continue
   const u=a.px+(a.x-a.px)*alpha,v=a.py+(a.y-a.py)*alpha
   const n=a.f.nav,c=a.chair>=0?a.chair:a.pull4?.index??-1
   const x=a.rx-u,z=a.ry-v,d=Math.sqrt(x*x+z*z)
   const safe=(x,z)=>n.free(x,z,n.tight(x,z,c)?.165:.19,c)
   if((d<.042||a.pull4?.stand38)&&safe(a.rx,a.ry))continue
   const r=d>.042?.042/d:1
   if(safe(u+x*r,v+z*r)){put(a,u+x*r,v+z*r);continue}
   // 의자 모서리의 소유권 교대 순간만 보행 선분에 더 가까운 빈 위치로 되돌린다.
   let found=false
   for(let j=0;j<5&&!found;j++)for(let k=0;k<(j?12:1);k++){
     const x=u+.01*j*Math.sin(k*Math.PI/6),z=v+.01*j*Math.cos(k*Math.PI/6)
     if(safe(x,z)){put(a,x,z);found=true;break}
   }
   if(!found)for(let j=1;j<=16;j++){
     const x=u+(a.x-u)*j/16,z=v+(a.y-v)*j/16
     if(safe(x,z)&&!n.near(x,z,a,.46)){put(a,x,z);break}
   }
 }
}
// 한눈표의 동작을 이미 그 자리에 있는 사람에게만 배정한다. 가입·퇴장, 계산과 상품 소유권은 그대로 둔다.
const PI=Math.PI, {sin,cos,hypot,abs,min,max}=Math
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const clamp=(x,a,b)=>min(b,max(a,x)), angle=x=>Math.atan2(sin(x),cos(x))
const pairDist=(a,b)=>(a.rx-b.rx)**2+(a.ry-b.ry)**2
// Building events supplement the floor's rows. No additional spawn or
// navigation request. Keep real reservations, carriers and seats in charge.
function buildingRowsBLD(key,old){
 if(!G.MomBLD||!(key==='1F'||key==='9F'))return old
 const rows=old.slice()
 function add(id,title,points,r,mode,clip,R,L,items,opt={}){
  rows.push({rank:100+id,title,points,r,mode,clips:[clip],style:'flow',prop:'',bld:id,
   stage:{seconds:4.2,priority:5,R,L,items,adult:true,...opt}})
 }
 if(key==='1F'){
  // F.hosts.info (q and to) at the two sides of the real curved desk.
  const host=[[299.619,15.627,.16,.12],[300.381,15.627,.16,.12]]
  const guest=[[299.66,17.014,.18,.18],[300.34,17.014,.18,.18]]
  const service=guest.concat([[283.95,19.585,.45,.275],[283.88,15.55,.52,.30]])
  const left=[[14,102,20],[11,109,26],[12,112,29],[15,102,20]]
  // R01's open lobby, outside the privacy door. Check the bottle at the wrist.
  add(27,'수유실 앞에서 분유 온도 확인',[[281.16,14.28,.31,.16],[282,13.72,.31,.21]],1.3,'W','tray30',
   [[-16,104,22],[-13,114,26],[-6,115,26],[-5,115,26],[-15,103,21]],
   [[16,101,18],[12,103,24],[6,103,28],[6,103,28],[14,102,19]],
   [['BLDmilk','R']],{seconds:3.3})
  add(32,'분실물 장갑을 한 짝씩 대조',service,1.52,'W','exchange30',
   [[-17,103,21],[-10,117,23],[-12,111,25],[-17,106,22]],
   [[16,105,20],[13,110,26],[9,119,26],[17,105,22]],
   [['BLDglove','R'],['BLDpair','L']],{seconds:4.6})
  // Lost-wallet ownership and serial numbers are already handled by Audit38.
  add(50,'북측 직원 출입구에서 따뜻한 캔으로 손 녹이기',
   [[266.29,-50.98,1.03,.82],[333.69,-51.01,1.02,.86],[268.5,-48.15,.37,.53],[331.5,-48.15,.37,.53]],
   1.78,'E','tray30',[[-10,104,21],[-4,116,25],[-4,124,22],[-4,112,25],[-10,104,21]],
   [[12,104,21],[4,116,25],[4,124,22],[4,112,25],[12,104,21]],[['BLDcan','R']],{seconds:5.3})
  add(34,'상품권 확인 후 달력에 도장 찍어 건네기',host,.39,'E','sign30',
   [[-11,113,19],[-5,124,22],[0,116,23],[-5,124,22],[-10,112,28],[-10,112,23]],
   [[12,111,21],[11,111,22],[11,111,22],[11,111,22],[11,112,28],[11,112,23]],
   [['BLDstamp','R'],['BLDcalendar','L']],{seconds:5.1})
  add(35,'번역 화면과 안내지로 길 설명',host,.44,'E','tablet30',
   [[-13,110,22],[-12,123,23],[-7,118,27],[-15,117,26],[-12,109,21]],left,
   [['BLDphone','R'],['BLDmap','L']],{seconds:5.4})
  add(21,'유모차를 보고 승강기 방향 안내',host,.48,'E','help30',
   [[-14,109,22],[-19,121,23],[-21,119,27],[-15,111,22]],left,
   [['BLDmap','L']],{open:true,priority:20})
  add(36,'보호자 안내 무전',host,.46,'E','radio30',
   [[-14,103,19],[-12,128,17],[-12,129,17],[-15,108,19]],left,
   [['BLDradio','R']],{seconds:3,priority:200})
 }
 // The actual bridge's south rail is the 39.90 x .15 solid at z = -5.575.
 if(key==='9F')add(40,'중정 다리에서 내려다보다 일행에게 손인사',[[300,-5.575,13.85,.075]],1.31,'W','help30',
  [[-16,108,24],[-16,103,31],[-13,129,23],[-23,128,24],[-13,130,25],[-16,106,22]],
  [[15,109,24],[15,105,30],[15,105,30],[15,104,24]],[],{open:true,seconds:4.1})
 return rows
}
function canBLD(a,c,list,found){
 const m=G.Day33?.minute
 if(!(m>=630&&m<1200)||a.ride6||a.wc33||a.sit4>.05||a.tray||a.carry6?.some(p=>!p.off&&/^(hand|phone|cup|umbrella|forearm)$/.test(p.how)))return false
 if(a.recover38||a.wallet38||a.station?.busy36||a.host6||a.sale7||a.f?.incident38&&c.bld===32)return false
 if(c.bld===36&&(m<899||m>=910))return false
 if(c.bld===21&&!list.some(v=>(v.pram6||v.fam6?.plan?.belt)&&pairDist(a,v)<25))return false
 if(c.bld===40&&(a.ry> -5.99||cos(a.ra)<.45))return false
 if(c.bld===27&&a.pram6)return false
 const nav=a.f?.nav,amt=(a.stature||1),s=sin(a.ra),d=cos(a.ra)
 if(!nav?.line||!nav.near)return false
 // Check the hand envelope repeatedly, including while the visitor is moving.
 // On the desk side the 97 cm countertop is below the hand-held documents.
 const fixed=c.mode==='E'&&abs(a.rx-300)<.7&&abs(a.ry-15.607)<.38
 if(fixed&&(a.ry>15.665||abs(a.rx-300)>.414||d<.90))return false
 const forward=fixed?.114:.427*amt
 for(let l=-1;l<=1;l++){
  const side=l*(fixed?.103:.173*amt)
  const x=a.rx+d*side+s*forward,z=a.ry-s*side+d*forward
  if(!nav.line(a.rx,a.ry,x,z,.073,-1)||nav.near(x,z,a,.302)||fixed&&nav.near(x+.16*s,z+.16*d,a,.308))return false
 }
 if(found&&(fixed||a.goal))found.yaw=a.ra
 return true
}

// Home38 moves the crew to a separate list after the last sale. Decorate
// a stationary member only, without reserving a seat, a path, or a doorway.
function closingBLD(key,list,t,live){
 const H=G.Home38?.live,A=G.Day33
 if(!A||H?.key!==key||!key.endsWith('F')||H.last==null||!H.snav||live.size>=5)return
 const elapsed=G.Home38.localTime(key,A.minute)-H.last
 if(elapsed<.1||elapsed>18)return
 const f=G.PEOPLE_FLOOR?.[key]?.F
 if(!f)return
 let added
 for(const a of list){
  if(a.state!=='tidy38'||a.homeBody38!==key||!a.staff38||a.goal||a.tray||a.hands7||a.sit4>.05||a.reach6?.k>.08||a.wc33||a.seat9||occupiedCue17(a)||live.has(a))continue
  const shift=(a.id%4)*.23,v=elapsed-shift
  const cash=f.counters.some(q=>q.staff&&hypot(q.staff[0]-a.rx,q.staff[1]-a.ry)<.79)
  const cloth=/^[345]F$/.test(key)
  const food=/^(7|14|16)F$/.test(key)
  const g=cloth&&v>=.2&&v<4.5?54:cash&&v>=4.6&&v<10.6?55:food&&v>=11&&v<16.4?58:0
  if(!g||added?.some(v=>live.get(v).c.bld===g))continue
  const cs=cos(a.ra),sn=sin(a.ra)
  let free=true
  for(const d of [-.155,0,.155]){
   const x=a.rx+cs*d+sn*.186,z=a.ry-sn*d+cs*.186
   if(!H.snav.line(a.rx,a.ry,x,z,.052,-1)||list.some(p=>p!==a&&hypot(p.rx-x,p.ry-z)<.37)){free=false;break}
  }
  if(!free)continue
  const c=closingRowsBLD[g]
  if(occupied17(a,c))continue
  const u=(g===54?(v-.2)/4.3:g===55?(v-4.6)/6:(v-11)/5.4)
  live.set(a,{start:t-u*c.stage.seconds,length:c.stage.seconds,c,found:{yaw:a.ra},sit:false,walk:false})
  ;(added??=[]).push(a)
  if(live.size>=6)break
 }
 return added
}
const closingRowsBLD={
 54:{rank:154,style:'flow',bld:54,clips:['fold30'],stage:{seconds:4.3,
   R:[[-12,112,17],[-16,118,18],[-12,118,18],[-8,118,18],[-12,112,17]],
   L:[[12,112,17],[16,118,18],[12,118,18],[8,118,18],[12,112,17]],
   items:[['BLDhanger','R'],['BLDhanger','L']]}},
 55:{rank:155,style:'flow',bld:55,clips:['drawer30'],stage:{seconds:6,
   R:[[-14,109,24],[-5,114,28],[-12,112,22],[-4,114,28],[-15,102,22],[-12,119,23],[-7,114,26]],
   L:[[12,108,23],[10,108,26],[12,108,23],[10,108,26],[12,108,23],[11,108,25],[9,108,26]],
   items:[['BLDcoin','R'],['BLDnotes','L']]}},
 58:{rank:158,style:'flow',bld:58,clips:['offer30'],stage:{seconds:5.4,
   R:[[-12,108,19],[-15,112,21],[-17,117,22],[-18,117,21],[-15,122,21]],
   L:[[11,108,19],[13,112,21],[15,117,22],[16,109,21],[16,109,21]],
   items:[['BLDroll','R'],['BLDroll','L']]}}
}

// Small hand props, in metres from the contact point. Decode once, only on
// the first actual gesture. Use the resident Moments17 colour/position batch.
function articleBLD(name){
 const out=[],paper=0xf9f1db,navy=0x263a50,rose=0xaf4e40,teal=0x367d76,metal=0xe8c37d
 function box(c,x,y,z,w,h,d){
  const rgb=[16,8,0].map(n=>((c>>n&255)/255)**2)
  for(const i of [0,2,1,1,2,3,4,5,6,6,5,7,0,4,6,0,6,2,1,3,7,7,5,1,0,1,4,4,1,5,2,6,3,3,6,7])
   out.push(x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d,...rgb)
 }
 function disc(c,x,y,z,r,h){
  const rgb=[16,8,0].map(n=>((c>>n&255)/255)**2)
  for(let i=0;i<16;i++){
   const p=PI*i/8,q=p+PI/8
   for(const [a,l,t]of [[p,-1,1],[q,-1,1],[q,1,1],[q,1,1],[p,1,1],[p,-1,1],[p,1,0],[p,1,1],[q,1,1],[p,-1,0],[q,-1,1],[p,-1,1]])
    out.push(x+t*r*cos(a),y+l*h/2,z+t*r*sin(a),...rgb)
  }
 }
 switch(name){
  case 'BLDmilk':
   disc(paper,0,0,0,.032,.114);disc(teal,0,.057,0,.035,.019)
   disc(metal,0,.074,0,.016,.017);disc(0xe8c69a,0,.088,0,.008,.014)
   for(let i=0;i<5;i++)box(teal,.003,i*.013-.03,.032,i%2?.009:.018,.002,.002)
   break
  case 'BLDglove':case 'BLDpair':{
   const s=name==='BLDpair'?-1:1
   box(0x28242a,0,.036,0,.077,.093,.023);box(navy,0,-.011,0,.072,.025,.026)
   for(let j=0;j<4;j++)box(0x28242a,s*(j-1.5)*.019,.096,0,.016,.048-.006*abs(j-1),.018)
   box(0x30292a,s*.046,.052,0,.019,.05,.02);box(s<0?metal:paper,0,.003,.013,.056,.004,.002)
   break
  }
  case 'BLDcan':
   disc(teal,.033,0,0,.033,.105);disc(metal,.033,.055,0,.032,.005)
   disc(paper,.033,.007,0,.0335,.035);disc(navy,.033,.058,.009,.009,.002)
   break
  case 'BLDhanger':
   // Hangers face the same way. The long axis runs along the employee's depth.
   box(metal,0,-.033,0,.008,.071,.008)
   for(let i=0;i<8;i++){
    const a=PI*i/7
    box(metal,0,.022*sin(a),.022-.022*cos(a),.009,.011,.011)
    for(const side of [-1,1])box(0x99683b,0,-.062-i*.008,side*(i+.5)*.013,.016,.018,.021)
   }
   box(0x885837,0,-.12,0,.012,.009,.207)
   break
  case 'BLDcoin':
   disc(metal,.006,0,0,.018,.006);disc(paper,.006,.003,0,.011,.002);break
  case 'BLDnotes':
   for(let i=0;i<4;i++){
    box(i%2?0x547779:teal,.022,.003*i,i*.006,.121,.003,.056)
    box(paper,.061,.003*i+.002,i*.006,.023,.002,.046)
   }
   box(metal,0,.007,.009,.018,.016,.078);break
  case 'BLDroll':
   box(0xb17a4c,0,-.097,0,.144,.156,.103)
   for(const side of [-1,1])box(0xdca671,.04*side,-.017,0,.01,.055,.012)
   box(metal,0,.004,0,.083,.009,.012);box(paper,0,-.096,.053,.104,.053,.004)
   for(let i=0;i<12;i++)disc(0xd59149,.041*sin(PI*i/6),-.027,.041*cos(PI*i/6),.018,.035)
   break
  case 'BLDstamp':
   disc(rose,0,0,0,.015,.057);disc(navy,0,-.027,0,.022,.014);break
  case 'BLDcalendar':
   box(paper,-.084,.008,0,.195,.018,.137);box(rose,-.084,.019,.057,.193,.004,.02)
   for(let i=0;i<7;i++){
    box(navy,-.158+i*.025,.018,-.061,.005,.017,.018)
    for(let j=0;j<5;j++)box(i===0?rose:teal,-.151+i*.023,.018,-.038+j*.018,.012,.002,.009)
   }
   break
  case 'BLDphone':case 'BLDradio':{
   const radio=name==='BLDradio'
   box(navy,0,.031,0,.069,.142,radio?.038:.012)
   for(const s of [-1,1]){
    const z=s*(radio?.021:.007)
    box(teal,0,.036,z,.059,radio?.033:.108,.002)
    for(let k=0;k<3;k++)box(paper,0,.055-k*.014,z*1.22,.045-k*.008,.005,.002)
   }
   if(radio)disc(navy,-.022,.129,0,.004,.072)
   break
  }
  case 'BLDmap':
   box(paper,0,.017,0,.137,.159,.008)
   for(const s of [-1,1]){
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(i===1&&j?rose:teal,j*.063-.031,.062-i*.033,.005*s,.048,.022,.002)
    box(metal,0,.014,.006*s,.009,.15,.002)
   }
   break
 }
 return new Float32Array(out)
}

// Only rotate the existing head frame about its own origin. Leave the
// pelvis, lift reservation, stair spacing, contact points and gait intact.
function lookBLD(batch,list,live,t){
 const B=batch.matrices,m=G.Day33?.minute
 if(!(m>=620&&m<1460))return
 for(let j=0;j<list.length;j++){
  const a=list[j],i=j*288+24
  if(i+12>B.length||live.has(a)||a.sit4>.1||a.target||a.hands7||a.reach6?.k>.08||a.play6||a.cue29)continue
  const r=a.ride6,s=a.slot,id=a.id|0
  let yaw=0,pitch=0
  if(m>=902&&m<906&&!r&&!a.wc33){
   const k=G.MomBLD.wave(m-902-(id%7)*.16,1.35)
   pitch=-.258*k;yaw=.23*k*(id%2?1:-1)
  }else if(a.state==='liftWait'&&s?.type==='elevator'){
   // G14. Follow the indicator on the actual landing during a call.
   const u=.5-.5*cos((t-(a.since||0))*2.3)
   pitch=-.29*u;yaw=(id%2?.31:-.31)*(1-u)
  }else if(r?.port?.type==='escalator'&&/^ESC/.test(r.port.id)){
   const f=r.q/max(.01,r.l.at(-1)),g=ease((f-.18)/.19)*ease((.82-f)/.19)
   if(g&&list.some(v=>v!==a&&v.ride6?.port?.id===r.port.id&&v.ride6.q<r.q&&pairDist(a,v)<2.89)){
    yaw=(id%2?1:-1)*.97*g;pitch=.08*sin(4*PI*f)*g
   }
  }else if(s?.type==='escalator'&&s.out&&/^ESC/.test(s.id)&&a.goal&&id%4===1){
   const d=hypot(a.rx-s.out[0],a.ry-s.out[1])
   if(d<2.45)pitch=.27*ease(d/.35)*ease((2.45-d)/.35)*(.68-.32*cos(PI*d*2.5))
  }else if(a.wc33?.role==='waiter'&&!a.goal&&a.wc33.wait==='bag'){
   const k=G.MomBLD.wave((t+id)%8,.83);pitch=.16*k;yaw=.33*k
  }
  if(!(abs(pitch)+abs(yaw)>.0001))continue
  const c=cos(pitch),s1=sin(pitch),d=cos(yaw),v=sin(yaw)
  for(let l=i;l<i+12;l+=4){
   const x=B[l],y=B[l+1],z=B[l+2]
   B[l]=x*d-z*v;B[l+1]=y*c+(x*v+z*d)*s1;B[l+2]=(x*v+z*d)*c-y*s1
  }
  if(batch.data)batch.data.needsUpdate=true
 }
}

function slots17(rows){
 const bins=new Map(),id=(x,z)=>Math.floor(x/4)*1000+Math.floor(z/4)
 for(const c of rows)for(const p of c.points){
   const [x,z,w,d]=p
   for(let i=Math.floor((x-c.r-w)/4);i<=Math.floor((x+c.r+w)/4);i++)
    for(let j=Math.floor((z-c.r-d)/4);j<=Math.floor((z+c.r+d)/4);j++){
     const k=i*1000+j
     let cell=bins.get(k)
     if(!cell)bins.set(k,cell=new Map())
     let list=cell.get(c)
     if(!list)cell.set(c,list=[])
     list.push(p)
    }
 }
 return a=>bins.get(id(a.rx,a.ry))
}
function near17(a,L,r){
 let q=null,best=r*r
 for(const p of L){
   const x=abs(a.rx-p[0])-p[2];if(x>r)continue
   const z=abs(a.ry-p[1])-p[3];if(z>r)continue
   const d=max(0,x)**2+max(0,z)**2
   if(d<=best){best=d;q=p;if(!d)break}
 }
 if(!q)return null
 const yaw=Math.atan2(q[0]-a.rx,q[1]-a.ry)
 return {point:q,d:Math.sqrt(best),yaw}
}
// 05. 배경 대기는 손을 쓰는 사건이 아니다. 결제, 물건 잡기, 진짜 짝 동작은 계속 보호한다.
function idle17(q){
 const n=typeof q==='string'?q:q?.name||q?.clip||q?.sample?.name
 return !!q&&(/^(?:idle|stand|standby|standWait|waitIdle|idleWait|waitStand|waiting|wait|idleStand|standIdle|standingIdle|idle30|stand30|wait30)$/i.test(n)||q.idle===true)
}
function occupiedCue17(a){
 return a.play6&&!idle17(a.play6)||a.cue29&&!a.cue29.add17&&!idle17(a.cue29)
}
function blocked17(a){
 return !a.f||a.wc33||a.o35||a.v36||a.errand36||a.duty36||a.ride6||occupiedCue17(a)||a.act7||a.reach6?.k>.08||a.hands7||a.target||a.tap7||a.wave6||a.cart7||a.grasp7||a.hand7||a.sale7||
 a.state==='act'&&!(idle17(a.play6)||idle17(a.cue29))||a.state==='outside'||a.state==='liftIn'||a.state==='gate'&&a.foot?.ride||a.slide7||a.sit4>.1&&a.sit4<.75
}
function junior17(a){
 // 6층만 여섯에 하나를 아이 몸(guest_11)으로 바꿔 그림. 다른 층에서도 아이로 쳐서 어른이 어른에게 아이 달래는 장면을 했음(12/27)
 // 아이인지는 몸 차례가 아니라 사람 번호로(번호 장부가 있을 때): 다른 층에서 온 어른이 그 차례의 몸을 받으면 아이로 바뀌었고, 타고 오는 동안은 어른이다가 내리면 아이가 됐음(12/29)
 const p=a.person34,six=Number.isFinite(p)?p>1080000&&p<1088000&&p%6===2:a.f?.key==='6F'&&a.id%6===2
 return a.role==='guest'&&(a.age29>0&&a.age29<=14||a.face6===10||six)
}
// 컵·쇼핑백이 든 손은 새 소품과 함께 쓸 수 없다. 배낭과 어깨끈은 그대로 허용한다.
const oneHand17=new Set(['fan','read','pay','husband','wait','nap','sniff','wipe','bag'])
function occupied17(a,c){
 if(!a.carry6?.length)return false
 if(a.goal&&a.carry6.some(v=>v.how==='cup'&&!v.off)&&!oneHand17.has(c.style))return true
 if(!c.prop&&!c.stage?.items?.length)return false
 const double=c.stage?!c.stage.single:!oneHand17.has(c.style)
 return a.carry6.some(v=>!v.off&&(v.side<0||double&&v.side>0)&&
     (v.how==='cup'||v.how==='hand'||v.how==='phone'||v.how==='umbrella'||v.how==='forearm'))
}
function apparel38(a,c){
 const garment=k=>['shirt','knit','dress','pants','garment'].includes(k)
 if(!garment(c.prop)&&!c.stage?.items?.some(q=>garment(q[0])))return true
 if(a.goal||a.sit4>.05||a.chair>=0||a.state==='line'||a.state==='queue'||a.target)return false
 const nav=a.f?.nav,cs=cos(a.ra),sn=sin(a.ra)
 if(nav)for(const l of [-.31,0,.31]){
   const x=a.rx+cs*l+sn*.37,z=a.ry-sn*l+cs*.37
   if(!nav.line(a.rx,a.ry,x,z,.058)||nav.near(x,z,a,.31))return false
 }
 return true
}
// 앞에 식탁이 있으면 다리를 꼬지 않음: 올린 무릎이 식탁 위로 솟음(광수 12/27 14층)
function table17(a){
 const L=a.f?.src?.items;if(!L)return false
 // 동작 하나하나마다 같은 사람을 또 재던 것(7층에서 한 번에 50~70 ms 멈칫, 12/29): 그 자리 그대로면 지난 답
 const q=a.table47;if(q&&q[0]===a.rx&&q[1]===a.ry&&q[2]===a.ra&&q[3]===L)return q[4]
 const hit=tableAt17(a,L);a.table47=[a.rx,a.ry,a.ra,L,hit];return hit
}
function tableAt17(a,L){
 const s=sin(a.ra),c=cos(a.ra)
 for(const o of L){
  if(!(o[6]>.55&&o[6]<1.2)||abs(o[1]-a.rx)>3||abs(o[2]-a.ry)>3)continue
  const k=cos(o[5]||0),t=sin(o[5]||0)
  for(const u of [.35,.5,.65,.8])for(const v of [-.25,0,.25]){const p=a.rx+s*u+c*v-o[1],q=a.ry+c*u-s*v-o[2];if(abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2)return true}
 }
 return false
}
function accepts17(a,c){
 if(!apparel38(a,c))return false
 if((c.clips||[]).some(k=>/^cross/.test(k))&&table17(a))return false
 // 아기 보는 장면은 아이 데리고 온 가족만(어른끼리 온 일행이 없는 아기를 어르던 것, 광수 12/27 7층)
 if(c.stage?.partner!=='아이'&&(c.baby17??(c.baby17=/젖병|이유식|기저귀|아기 (?:어르|의자)/.test(c.title||'')))&&!a.fam6)return false
 const m=c.mode,s=a.sit4>.45,staff=a.role!=='guest'
 if((m.includes('E'))!==staff)return false
 if(c.stage&&!G.Motions30)return false
 if(c.stage?.kid&&!junior17(a))return false
 if(c.stage?.adult&&junior17(a))return false
 if(m.includes('R'))return !!a.tray&&!s
 if(a.tray&&!s)return false
 if(m.includes('T'))return s&&(a.state==='eat'||a.state==='menu'||a.state==='billWait')
 if(m.includes('S'))return s
 if(s&&!m.includes('H'))return false
 if(m.includes('M')&&a.sex17==='F')return false
 if(a.goal&&!m.includes('W')&&a.state!=='partyWalk')return false
 if(a.state==='partyWalk'&&a.goal&&!m.includes('W')&&!m.includes('P'))return false
 if(!staff&&a.state==='queue'&&a.goal&&!m.includes('W'))return false
 if(c.style==='swing'&&(a.goal||a.chair>=0))return false
 return true
}
// 현재 방향에서 클럽 헤드가 지날 가로 구간을 걷기 자료 위에서 검사한다.
// 진열대가 가까우면 짧은 어드레스 동작으로 줄이고, 짧게도 못 움직이면 시작하지 않는다.
function swingExtent17(a){
 const s=sin(a.ra),c=cos(a.ra),nav=a.f?.nav
 if(!nav?.free)return 0
 for(const w of [.72,.42,.195]){
   let ok=true
   for(let i=-5;i<=5;i++){
     const x=(1.32*w+.07)*i/5-.085,z=.202-.082*(i/5)**2
     if(!nav.free(a.rx+x*c+z*s,a.ry-x*s+z*c,.096,-1)){ok=false;break}
   }
   if(ok)return w
 }
 return 0
}
// 06 · 층 자료의 한 줄을 옮긴다. 아직 준비되지 않은 층이나 중복 번호에서는 기존 동작을 유지한다.
function append17(key,lines,settings={}){
 const d=G.MOMENTS17_DATA?.[key]
 if(!d)throw Error('먼저 읽을 층 자료 '+key)
 const F=G.PEOPLE_FLOOR?.[key]?.F
 const ids=new Set(d.rows.map(c=>c.rank)),extra=[]
 const places=Object.assign({'신발의자':F?.rests,'벤치':F?.rests,'식탁':F?.seats,'계산대':F?.counters?.map(x=>x.counter)},d.places,settings.places)
 for(const l of lines.trim().split(/\r?\n/)){
   if(!l.trim()||l.trim().startsWith('#'))continue
   const [n,spot,clip,id='-',peer='-']=l.split('|').map(x=>x.trim()),rank=Number(n)
   if(ids.has(rank))continue
   const q=settings[rank]||{},points=q.points||places[spot]||d.rows.find(c=>c.title===spot)?.points
   if(!Number.isInteger(rank)||rank<1||rank>4096||!points?.length||!clip)throw Error('행동과 자리를 확인하세요 '+l)
   const pair=peer!=='-',seat=['신발의자','벤치','식탁'].includes(spot)
   const native=/30$/.test(clip)
   const prop=id==='-'?'':id,has=d.models?.[prop]||settings.models?.[prop]
   const row={rank,title:q.title||spot+' '+clip,points:points.map(p=>[p[0],p[1],...(points===places[spot]&&!d.places?.[spot]&&!settings.places?.[spot]?[0,0]:[p[2]||0,p[3]||0])]),r:q.r||2.5,
    mode:(seat?'S':'')+(pair?'P':''),clips:[clip],prop:has?prop:'',style:'flow',...q}
   if(native&&!row.stage)row.stage={native:true,prop,partner:pair?peer:'',seconds:G.Motions30?.info[clip]?.duration||5.6,tools:!!prop&&!has}
   ids.add(rank);extra.push(row)
 }
 Object.assign(d.models||(d.models={}),settings.models);d.rows.push(...extra)
 return extra
}
function path17(path,u){
 const x=clamp(u,0,1)*(path.length-1),i=max(0,min(path.length-2,Math.floor(x))),a=path[i],b=path[i+1]||a,t=ease(x-i)
 return a.map((v,k)=>(v+(b[k]-v)*t)*.01)
}
function play17(a,m,t){
 const u=clamp((t-m.start)/m.length,0,1),r=m.c.stage,D=G.Motions30,k=a.stature||1,peer=m.peer
 const follow=!!m.follow,other=follow&&r.other,rr=other||r
 let clip=follow?(other?.clip||'clasp30'):m.c.clips[0]
 const sit=m.sit,seat=a.seatH||.45
 if(sit&&(!['shoes30','cross30','sleep30'].includes(clip)))clip='cross30'
 const info=D.info[clip]
 const param={sex:a.sex17,stature:k,walk:true,seatHeight:seat,seed37:a.id,relocate37:rr.relocate37,reason37:rr.high,fit37:!!rr.R&&!r.tools}
 const strength=ease(u/.14)*ease((1-u)/.14)
 const w=follow&&r.native&&!other?0:1
 if(rr.R&&w){
  const target=(ar,side)=>{
    const p=path17(ar,u),high=rr.high
    if(!high)p[1]=min(1.307,p[1])
    return {at:[p[0]*k,(sit?seat-.842*k:0)+p[1]*k,p[2]*k-(sit?.346*k:0)],weight:1,grip:rr.open?.32:.84,reach:.084}
  }
  param.targets={R:target(rr.R,-1),L:target(rr.L,1)}
  param.targets.look=peer?[0,1.36*k-(sit?.39:0),1.2]:param.targets.R.at
 }
 const phase=rr.native?u:clamp(.09+.82*u,0,1)
 const o=D.sample(clip,phase*info.duration,param,m.out||{})
 const off=m.sit?.346*k:0
 let yaw=peer?Math.atan2(peer.rx-a.rx,peer.ry-a.ry):m.found.yaw
 let f=angle(yaw-a.ra)
 if(!peer)f=clamp(f,-.62,.62)
 if(sit)f=clamp(f,-.07,.07) // 앉은 몸은 의자와 10도 안. 나머지는 고개가 돎
 let turn=rr.turn&&!sit?path17(rr.turn,u)[0]:0
 if(rr.jump){const dy=rr.jump*.01*Math.sin(PI*clamp((u-.26)/.5,0,1)*2)**2;for(const j of o.joints)if(j)j.position=[j.position[0],j.position[1]+dy,j.position[2]]}
 if(peer){o.head.yaw=clamp(f,-.36,.36);o.head.pitch=.09*sin(u*PI*4)}
 // 동작이 유지되는 동안에는 같은 상대를 본다. 보행 좌표나 예약은 변경하지 않는다.
 const h=clamp(u/.16,0,1)*clamp((1-u)/.16,0,1)
 let ori=a.ra+(f+turn)*ease(h)
 const high=rr.high||''
 for(const [b,n]of [[o.hands.R,9],[o.hands.L,12]]){
  if(!high&&b.wrist[1]>b.shoulder[1]-.006){
    const yy=b.shoulder[1]-.006,dy=b.wrist[1]-yy
    b.wrist[1]=yy;b.position[1]-=dy
  }
 }
 return {add17:true,track:true,sample:o,weight:strength,peer,face:f,name:'acts17',start:m.start,u,yaw:ori,off,clip,high,seconds:m.length}
}
// Adapt the pre-30 clips to staffBatch. Keep the engine's foot and seat constraints.
function legacy37(M,key,batch,i,a,m,t){
 const cue=a.cue29,src=cue?.sample
 if(!src?.hands)return
 const k=a.stature||1,s=m.sit,held=!!m.c.prop&&!m.follow
 const which=m.c.style,high=/^(hat|helm|photo|mirror|scarf|keeper|swing|wave|sniff)$/.test(which)
 const angle0=a.ra+clamp(cue.face||0,-.55,.55)*cue.weight
 const target=(n,h)=>{
  const d=h.direction,z=h.wrist,q=.084/(hypot(...d)||1)
  const at=z.map((v,j)=>(v+q*d[j])*k)
  if(!high)at[1]=min(at[1],(s?.90:1.29)*k)
  return {at,weight:1,reach:.084,grip:held&&(n===0||!oneHand17.has(which))?max(.66,h.grip||0):h.grip??.18}
 }
 let R=target(0,src.hands.R),L=target(1,src.hands.L)
 const face=m.peer?[0,(s?1.04:1.38)*k,1.04]:held?R.at:[0,1.22*k,1.1]
 const o=M.sample('tablet30',2.85,{sex:a.sex17,stature:k,targets:{R,L,look:face},
  adapt37:{pitch:src.chest?.pitch,yaw:src.chest?.yaw,head:src.head,reason:high?which:'',seat:s?a.seatH||.45:0},seed37:a.id})
 const origin=[a.rx,(G.PEOPLE_FLOOR?.[key]?.ground??a.f?.ground??0)+(a.lift6||0),a.ry]
 M.write(batch,i,o,origin,angle0,a,cue.weight,true)
 const prev=m.previous||(m.previous=[]),dt=t-m.last
 for(let j=0;j<2;j++)prev[j]=M.palm37(batch.matrices,i*288+(11+j*3)*12,k,prev[j],dt)
 m.last=t
}

// 들 것이 실제로 그려질 때만 팔을 듦(광수 12/27: 17층 안락의자·13층 교실에서 빈팔을 든 채 멈춤). 그릴 물건이 없는 장면은 몸·팔·다리는 원래 자세 그대로 두고 고개만 장면을 따름. 손뼉·손 흔들기는 그대로
const show17=/^(?:clap30|wave)$/
function bare17(m){
 const c=m.c,r=c.stage
 if(!r)return !(c.prop&&!m.follow)&&!/^(wave|photo)$/.test(c.style)
 const q=m.follow?r.other:r
 if(!m.follow&&(r.tools||c.prop&&!r.items)||q?.items?.length)return false
 return !show17.test(m.follow?(q?.clip||'clasp30'):c.clips[0])
}
function place17(M,key,batch,i,a,m,t,fixed){
 const cue=a.cue29,o=cue.sample,k=a.stature||1,ang=cue.yaw
 const z=cue.off,origin=[a.rx+sin(ang)*z,(fixed??G.PEOPLE_FLOOR?.[key]?.ground??a.f?.ground??0)+(a.lift6||0),a.ry+cos(ang)*z]
 const B=batch.matrices
 const weight=fixed!=null?1:cue.weight
 // 앉은 사람은 어떤 동작이든 다리(관절 3~8)와 치마(15)는 앉은 그대로 둠: 장면의 다리는 한 가지 의자에 맞춘 것이라 식탁 앞에서는 무릎이 솟고, 안락의자·벤치에서는 무릎이 들리고 발이 떴음(광수 12/27)
 const legs=m.sit||a.sit4>.45?B.slice(i*288+36,i*288+108):null,hem=legs&&B.slice(i*288+180,i*288+192)
 const bare=fixed==null&&(m.bare??=bare17(m)),keep=bare&&B.slice(i*288,i*288+288)
 M.write(batch,i,o,origin,ang,a,weight,!!a.goal&&!m.sit)
 if(keep){const k0=i*288;for(let j=0;j<288;j++){const joint=j/12|0,head=joint===2||joint===21;if(!head||j%4===3)B[k0+j]=keep[j]}}
 else if(legs){B.set(legs,i*288+36);B.set(hem,i*288+180)}
 m.ori=origin;m.row=i
 // 시작, 끝, 방향 전환에서 두 표본 사이 실제 손바닥 이동량을 제한한다.
 const prev=m.previous||(m.previous=[]),dt=t-m.last
 for(let j=0;j<2;j++){
   const off=i*288+(11+j*3)*12
   if(!cue.high)B[off+7]=min(B[off+7],B[off-24+7]-.004)
   prev[j]=M.palm37(B,off,k,prev[j],dt)
 }
 m.last=t
 return o
}
// 손바닥, 발, 어깨와 대상물의 좌표를 같은 변환에서 구한다.
function articles17(T,mats,actor,m,cue,put){
 const s=m.c.stage,a=m.follow?s.other:s
 if(!a)return
 const V=T.Vector3,ang=cue.yaw,k=actor.stature||1,u=cue.u,base=m.row*288
 const toWorld=v=>new V(...G.Motions30.worldPoint(v,m.ori,ang))
 const pt=(j,palm=false)=>{
  const i=base+j*12,d=palm?.084/.137:0
  return new V(...[0,4,8].map(l=>mats[i+l+3]+mats[i+l+1]*d))
 }
 const R=pt(11,true),L=pt(14,true)
 m.sockets={R,L};m.pins=[]
 const time=ease(min(1,u/.13,(1-u)/.13))
 for(const item of a.items||[]){
   const [name,bone,size=1,pitch=0,tilt=0,path]=item
   let at=bone==='L'?L:R,scale=k*size,ry=ang,rx=pitch,roll=tilt,aim=null
   const contact=bone==='L'||bone==='R'||bone==='both'
   if(bone==='tool'){
     const tool=cue.sample.tools.find(t=>t.kind===path)
     if(!tool)continue
     at=toWorld(tool.position);rx+=tool.rotation[0];ry+=tool.rotation[1];roll+=tool.rotation[2]
   }else if(bone==='foot'||bone==='leftFoot'){
     at=pt(bone==='foot'?5:8);at.x+=sin(ang)*.046*k;at.z+=cos(ang)*.046*k;at.y-=.024*k
   }else if(bone==='coat'){
     at=pt(9).lerp(pt(12),.5);at.x-=sin(ang)*.104*k;at.z-=cos(ang)*.104*k;at.y+=.038*k
   }else if(bone==='back'){
     at=pt(1);at.x-=sin(ang)*.221*k;at.z-=cos(ang)*.221*k;at.y+=.314*k;ry+=PI
   }else if(bone==='waist')at=pt(0)
   else if(bone==='head'){at=pt(2);at.y+=.186*k}
   else if(bone==='arc'||bone==='fixed'){
     const p=path17(path,u);at=toWorld([p[0]*k,p[1]*k,p[2]*k])
   }else if(bone==='both')aim=L
   if(a.rock&&contact)roll+=a.rock*sin(PI*4*u)
   if(bone==='float'){at=R.clone();const drift=path17(path,u);at.add(new V(...drift).applyAxisAngle(new V(0,1,0),ang))}
   if(bone==='roll')roll+=PI*2*u
   if(bone==='spin')ry+=u*PI*2
   if(bone==='transfer'){
     const other=m.peer?.cue29?.sample
     if(other&&m.peer&&Number.isInteger(m.partnerRow)&&m.partnerRow>=0){
       const i=m.partnerRow*288+14*12
       const B=new V(...[0,4,8].map(j=>mats[i+j+3]+mats[i+j+1]*.084/.137))
       at=R.clone().lerp(B,ease((u-.42)/.16)*ease((.91-u)/.14))
     }
   }
   if(name==='BLDmilk')roll+=2.28*ease((u-.16)/.33)*ease((.91-u)/.32)
   const pivot=contact?at:null
   if(pivot)m.pins.push({name,bone,hand:pivot.toArray(),second:aim?.toArray()})
   put(name,at,ry,rx,roll,scale,aim,aim?path:0)
 }
}


// 장면이 이름대로 보이려면: 그 물건 앞에 · 그쪽을 보고 · 상대와 함께 · 끝까지. 아래 세 가지를 모든 장면이 같이 씀(27일).
// ① 걸으며 하는 장면만 걷는 사람에게 ② 끝날 때까지 그 자리에 있음 ③ 없으면 근처를 거닐던 사람을 그 자리로 걸어오게 함
const walkRow17=c=>c.walk17??(c.walk17=c.mode.includes('W')&&/걷|밀며|밀기|밀고|끌|산책|옮기|나르|들고 (?:가|오|나|돌)|메고|따라|달려|되돌아|도망|헤매|이사|챙겨|양보|뛰어|행진|지나/.test(c.title||''))
const withRow17=c=>c.with17??(c.with17=!c.mode.includes('P')&&(!!c.stage?.kid||/건네|주기$|주기 |보여 주|물어|괜찮|묻|나눠|서로|커플|둘이|같이|함께|일행|추천|설명|권하|맞이|응대|부탁|상담|말다툼|화해|토론|자랑|시음|시식|혼나|깨울|부르기|불러/.test(c.title||'')))
const still17=/^(?:look|view|sit|rest|idle|ready|famRest|applause|stockCheck)$/
const lead17=a=>a.kid6?a.fam6?.lead:null
function canStay17(a,t,sec){
 if(a.goal)return false
 const g=lead17(a);if(g&&(g.goal||!still17.test(g.state)))return false
 return still17.test(a.state)||a.due-t>=sec+.15&&!/^(?:liftWait|liftIn|rideIn|rideOut)$/.test(a.state)
}
function stay17(a,until){for(const p of [a,lead17(a)])if(p&&!p.goal&&still17.test(p.state)&&p.due<until)p.due=until}
// 물건(가운데와 반 너비)에서 몸까지의 거리와, 물건 쪽 방향
function edge17(x,z,p){const u=clamp(x,p[0]-(p[2]||0),p[0]+(p[2]||0)),v=clamp(z,p[1]-(p[3]||0),p[1]+(p[3]||0));return {d:hypot(x-u,z-v),yaw:Math.atan2(u-x,v-z)}}
const room17=(n,x,z,r=.275)=>n.free(x,z,r)&&!n.privyAt?.(x,z)&&!n.inWC38?.(x,z)&&n.nearest(x,z,.5)>=0
function stands17(f,c,p){
 // 층 틀(f)마다 따로 외움. 자료(c)에 바로 달면 떠난 층 사람이 통째로 남고, 다시 왔을 때 옛 사람이 앉은 옛 자리를 봄(12/28)
 const all=c.stands17||(c.stands17=new WeakMap());let cell=all.get(f);if(!cell)all.set(f,cell=new Map());const old=cell.get(p);if(old)return old
 const n=f.nav,out=[]
 if(c.mode.includes('S')){for(const v of f.rests||[])if(hypot(v.q[0]-p[0],v.q[1]-p[1])<=max(.35,min(c.r,1.4)))out.push({v,q:v.q,seat:true})
 }else{
  const own=hypot(p[2]||0,p[3]||0)<.02&&room17(n,p[0],p[1])
  for(const v of f.visits||[]){const q=v.q;if(q[3]>=0)continue
   const e=edge17(q[0],q[1],p);if(e.d>(own?.3:.95)||e.d>.12&&cos(e.yaw-q[2])<.6)continue
   out.push({v,q,d:e.d})}
  if(!out.length&&own){// 서 있는 자리 자체: 가장 가까운 물건·벽을 봄
   let yaw=0,best=9;for(let i=0;i<16;i++){const w=i*PI/8;let d=.3;while(d<2&&n.free(p[0]+sin(w)*d,p[1]+cos(w)*d,.05))d+=.1;if(d<best){best=d;yaw=w}}
   out.push({v:{q:[p[0],p[1],yaw,-1],owner:null},d:0})
  }
  if(!out.length)for(const d of [.40,.50,.62,.78]){for(let i=0;i<20;i++){const w=i*PI/10,s=sin(w),k=cos(w)
    const a=min((p[2]||.001)/max(.001,abs(s)),(p[3]||.001)/max(.001,abs(k)))+d,x=p[0]+s*a,z=p[1]+k*a;if(!room17(n,x,z))continue
    const e=edge17(x,z,p);if(e.d<.3||e.d>1)continue;out.push({v:{q:[x,z,e.yaw,-1],owner:null},d:e.d})}if(out.length)break}
  for(const o of out)o.q||(o.q=o.v.q)
  out.sort((a,b)=>a.d-b.d)
 }
 out.length=min(out.length,6);cell.set(p,out);return out
}
// 상대가 설 자리: 옆 → 비스듬히 앞 → 계산대 건너
function beside17(f,q,mode,other){
 const n=f.nav,front=mode.includes('E')
 for(const [w,d]of front?[[0,1.25],[.35,1.3],[-.35,1.3],[0,1.5],[.8,1],[-.8,1],[1.4,.8],[-1.4,.8]]:[[1.25,.76],[-1.25,.76],[.8,.85],[-.8,.85],[1.6,.9],[-1.6,.9],[0,1],[2.1,.85],[-2.1,.85]]){
  const x=q[0]+sin(q[2]+w)*d,z=q[1]+cos(q[2]+w)*d
  if(!room17(n,x,z)||!n.same(other.x,other.y,[x,z,0,-1])||n.near(x,z,other,.5)||!front&&!n.line(q[0],q[1],x,z,.05,-1)&&!mode.includes('S'))continue
  return {q:[x,z,angle(q[2]+w+PI),-1],owner:null}}
 return null
}
function free17(a,c,guest,kid){
 if(!a.goal||a.state!=='stroll'&&a.state!=='browse'||a.party29||a.fam6||a.kid6||a.pair||a.pram6||a.wheel36||a.cart7||a.s||a.group29||a.owned38||a.homeBody38||a.scenePlan||a.trip?.buy&&a.hand7||a.follows||a.station||a.moment17||a.touch7||a.home36!=null||a.slot?.type||blocked17(a))return false
 if((a.role==='guest')!==guest||a.role!=='guest'&&a.role!=='patrol'&&a.role!=='employee')return false
 return kid==null||junior17(a)===kid
}
function send17(a,v,t){
 if(a.slot)a.slot.owner=null
 a.slot=v;v.owner=a;a.trip=null;a.moment17=true
 const S9=G.People6?.live?.sim?.seats9,q=v.q
 a.f.prefetch31?.(q)
 a.state=q[3]>=0?'toBench':'browse';a.goal=q;a.due=Infinity;a.pose=a.hasBag?21:10;a.tray=false;a.target=null;a.best=Infinity;a.via=null;a.field=null
 a.frozen=a.blocked=a.tryAt=0;a.depart=t;a.blend=1
 if(a.chair<0&&q[3]>=0&&!(S9&&!S9.off(a)&&S9.plan(a.f,q)))a.chair=q[3]
}

function director17(key,rows,data17){
 const plans=new Map()
 const size=rows.reduce((v,c)=>max(v,c.rank),12)
 const get=slots17(rows),live=new Map(),next=new WeakMap(),totals=new Array(size).fill(0),paired=new Array(size).fill(0)
 let prior=-1,step=-1,turn=0
 const stats={totals,paired,completed:totals.slice(),peak:0,samples:0,objects:0,errors:0,grip:0}
 function clear(a,t){
   const m=live.get(a);if(!m)return
   if(a.cue29?.add17)a.cue29=null;a.moment17=false;live.delete(a);next.set(a,t+2.1+(a.id%8)*.42)
   if(m.peer&&live.get(m.peer)?.peer===a)clear(m.peer,t)
 }
 // 아직 덜 나온 장면부터 자리를 정하고, 가까이서 거닐던 사람을 걸어오게 함. 다 와서 그쪽을 보면 시작.
 function drop(a,t){const p=plans.get(a);if(!p)return;plans.delete(a);a.moment17=false;next.set(a,t+3);if(p.peer){p.peer.moment17=false;next.set(p.peer,t+3)}stats.missed=(stats.missed||0)+1}
 const there=(a,v)=>a.slot===v&&!a.goal&&(v.q[3]>=0?a.sit4>.95:abs(angle(v.q[2]-a.ra))<.3&&hypot(a.rx-v.q[0],a.ry-v.q[1])<.25)
 function cast(list,t,limit){
  if(!data17||data17.mount||/^B/.test(key))return
  for(const [a,p]of plans){
   // 길이 막혀 딴 데로 가려 하면 두 번까지 다시 부름
   for(const [x,v]of p.peer?[[a,p.v],[p.peer,p.pv]]:[[a,p.v]])if(x.slot!==v&&(!v.owner||v.owner===x)&&(p.again=(p.again||0)+1)<4){x.moment17=false;if(free17(x,p.c,x.role==='guest',null))send17(x,v,t);else x.moment17=true}
   if(!list.includes(a)||a.slot!==p.v||p.peer&&(!list.includes(p.peer)||p.peer.slot!==p.pv)||t>p.t+40){drop(a,t);continue}
   const A=there(a,p.v),B=!p.peer||there(p.peer,p.pv);stats.waits=(stats.waits||0)+1
   if(A)stay17(a,t+1.5);if(p.peer&&B)stay17(p.peer,t+1.5)
   if(!A||!B||live.size>=limit||blocked17(a)||p.peer&&blocked17(p.peer))continue
   plans.delete(a)
   const c=p.c,length=c.stage?.seconds||5.6,found={point:p.p,d:0,yaw:a.ra},put=(x,peer,follow)=>{x.moment17=true;stay17(x,t+length+.2);live.set(x,{c,peer,follow,arc:c.style==='swing'?swingExtent17(x):0,start:t,length,walk:false,sit:x.sit4>.45,origin:{rx:x.rx,ry:x.ry},found,out:{},cast:true})}
   if(!apparel38(a,c)||c.style==='swing'&&!swingExtent17(a)){a.moment17=false;if(p.peer)p.peer.moment17=false;continue}
   put(a,p.peer,false);if(p.peer){put(p.peer,a,true);paired[c.rank-1]++}totals[c.rank-1]++;stats.casted=(stats.casted||0)+1
  }
  if(plans.size>=4||live.size+plans.size>=limit+1||turn%3)return
  const using=new Set([...live.values(),...plans.values()].map(v=>v.c.rank))
  const order=rows.filter(c=>!using.has(c.rank)&&!c.bld&&!c.okB1&&!walkRow17(c)&&!/[TR]/.test(c.mode)&&c.points.length&&!(c.stage&&!G.Motions30)&&!(c.wait17>t)).sort((a,b)=>totals[a.rank-1]-totals[b.rank-1]||(b.stage?.priority||0)-(a.stage?.priority||0))
  for(const c of order.slice(0,5)){
   const E=c.mode.includes('E'),kid=c.stage?.kid?true:c.stage?.adult?false:null,want=c.mode.includes('P')?c.stage?.partner||'손님':withRow17(c)?'함께':''
   c.wait17=t+4
   const who=list.filter(a=>free17(a,c,!E,kid)&&!(next.get(a)>t)&&!(c.mode.includes('M')&&a.sex17==='F')&&!occupied17(a,c));if(!who.length||want==='식탁')continue
   let best=null
   for(let i=0;i<5;i++){const p=c.points[(turn*7+i*13+c.rank*5)%c.points.length]
    for(const o of stands17(who[0].f,c,p)){const v=o.v;if(v.owner||v.only||v.reserved38||v.off6||v.hall||v.courtBusy38||who[0].f.nav.near(v.q[0],v.q[1],null,.56))continue
     for(const a of who){const d=hypot(a.x-v.q[0],a.y-v.q[1]);if(d<1||d>(E?48:12)||best&&d>=best.d||!a.f.nav.same(a.x,a.y,v.q))continue;best={a,v,p,d}}
     break}}
   if(!best)continue
   const {a,v,p}=best;let b=null,pv=null
   if(want){
    const pk=want==='아이'?true:want==='보호자'||c.stage?.kid?false:null
    pv=beside17(a.f,v.q,c.mode,a)
    if(pv){let near=12;for(const q of list){if(q===a||next.get(q)>t||!free17(q,c,want!=='직원',pk)||!q.f.nav.same(q.x,q.y,pv.q))continue;const d=hypot(q.x-pv.q[0],q.y-pv.q[1]);if(d<near&&d>.8){near=d;b=q}}}
    if(!b&&want!=='함께')continue
   }
   send17(a,v,t);if(b)send17(b,pv,t)
   plans.set(a,{c,v,p,peer:b,pv,t});break
  }
 }
 // 판(8~10층) 장면: 주인공이 자리에 온 뒤 상대를 옆자리로 부름. 'here' 가 되어야 시작
 const guests=new Map(),peerRow={rank:0,title:'',mode:'',style:'flow',clips:['clasp30'],prop:'',points:[],stage:{native:true,seconds:5.7,items:[]}}
 function dismiss(a,t){const g=guests.get(a);if(!g)return;guests.delete(a);if(!live.has(g.b))g.b.moment17=false;next.set(g.b,t+4)}
 const met=stats.met={}
 function invite(list,a,t,o){const r=call17(list,a,t,o);met[r]=(met[r]||0)+1;return r}
 function call17(list,a,t,{slots=[],mode='G',kid=null,staff=false}={}){
  let g=guests.get(a);if(g&&(g.at!==a.slot||!list.includes(g.b))){dismiss(a,t);g=null}
  if(!g){
   if(guests.size>=4||!a.f?.nav)return 'busy'
   for(const v of slots){const b=v.owner;if(b&&b!==a&&b.slot===v&&there(b,v)&&!b.moment17&&!blocked17(b)&&!b.touch7&&!b.play6&&!b.carry6?.some(q=>!q.off&&/^(hand|cup|phone|umbrella)$/.test(q.how))){stay17(b,t+7);return 'here'}}
   const pv=slots.find(v=>v&&!v.owner&&!v.reserved38&&!v.off6)||beside17(a.f,a.slot.q,mode,a);if(!pv)return met.자리없음=(met.자리없음||0)+1,'none'
   let b=null,near=15;for(const q of list){if(q===a||next.get(q)>t||!free17(q,null,!staff,kid)||!q.f.nav.same(q.x,q.y,pv.q))continue;const d=hypot(q.x-pv.q[0],q.y-pv.q[1]);if(d<near&&d>.6){near=d;b=q}}
   if(!b)return met.사람없음=(met.사람없음||0)+1,'none'
   send17(b,pv,t);met.부름=(met.부름||0)+1;guests.set(a,{b,pv,t,at:a.slot,again:0,own:slots.includes(pv)});return 'coming'}
  if(there(g.b,g.pv)){stay17(g.b,t+7);if(!g.ok){g.ok=1;met.옴=(met.옴||0)+1}return 'here'}
  if(g.b.slot!==g.pv&&(!g.pv.owner||g.pv.owner===g.b)&&g.again++<4){g.b.moment17=false;if(free17(g.b,null,!staff,null))send17(g.b,g.pv,t);else g.b.moment17=true}
  if(t>g.t+24||g.b.slot!==g.pv){met.못옴=(met.못옴||0)+1;dismiss(a,t);return 'none'}
  return 'coming'}
 // 시작할 때: 옆에 선 상대는 주인공을 보며 듣는 자세
 function join(a,t,sec){const g=guests.get(a);if(!g)return null;const b=g.b;stay17(b,t+sec+.2)
  if(!g.own&&!live.has(b)&&!blocked17(b)&&there(b,g.pv)&&b.sit4<.05&&G.Motions30)live.set(b,{c:peerRow,peer:a,follow:true,arc:0,start:t,length:sec,walk:false,sit:false,origin:{rx:b.rx,ry:b.ry},found:{point:g.pv.q,d:0,yaw:b.ra},out:{}})
  return b}
 function run(list,t){
   if(t<prior){for(const a of live.keys())clear(a,t-12);for(const a of plans.keys())drop(a,t-12);step=-1}
   prior=t
   const limit=7 // 다른 동작이 많다고 하던 장면을 끊지 않음(전에는 층에 딴 동작이 여섯만 있어도 모든 장면이 곧바로 끊겼음)
   for(const [a,m] of live){
    if(!m.follow&&m.c.okB1&&!m.c.okB1(a,m.found.point,m.c,m.peer,true)){clear(a,t);continue}
    if(t>=m.start+m.length&&!m.follow)stats.completed[m.c.rank-1]++
    if(t>=m.start+m.length||blocked17(a)||m.c.bld&&!canBLD(a,m.c,list,m.found)||(!m.follow&&(occupied17(a,m.c)||!apparel38(a,m.c)))||!list.includes(a)||m.sit!==(a.sit4>.45)||m.peer&&pairDist(a,m.peer)>12.96||
       pairDist(a,m.origin)>(m.walk?10:2.4)||m.c.style==='swing'&&(a.goal||swingExtent17(a)<m.arc||list.some(b=>a!==b&&pairDist(a,b)<1.44))||!m.walk&&a.goal)clear(a,t)
   }
   if(live.size<limit&&(step<0||t>=step+.36)){
     step=t;turn++
     cast(list,t,limit)
     const offers=[],taken=new Set([...live.values()].map(v=>v.c.rank))
     for(const a of list){
       if(a.moment17||a.touch7||live.has(a)||blocked17(a)||next.get(a)>t)continue
       const cell=get(a);if(!cell)continue
       for(const [c,L]of cell){
         if(a.post41&&c.rank!==a.post41)continue
         if(taken.has(c.rank)||!accepts17(a,c))continue
        const found=near17(a,L,c.r);if(!found||c.bld&&!canBLD(a,c,list,found))continue
        if(c.okB1&&!c.okB1(a,found.point,c,null,false))continue
        if(c.okB1&&!c.local)found.yaw=a.ra
         const w=walkRow17(c),fixed=c.bld||c.okB1||c.post41||data17?.mount,seat=c.mode.includes('S')||c.mode.includes('T')||c.mode.includes('R')
         if(!fixed){
          if(a.goal?!w:!canStay17(a,t,c.stage?.seconds||5.6))continue
          if(found.d<.3&&!seat)found.yaw=a.ra
          if(!seat&&!w&&(found.d>1.1||cos(found.yaw-a.ra)<.3))continue
         }
         const relative=abs(angle(found.yaw-a.ra))
         // 서서 몸을 앞으로 내미는 장면은 앞 0.95 m 에 사람이 없을 때만(7층: 젖병 데우는 장면이 줄 앞사람 몸 위로 숙여 겹쳤음, 12/27)
         if(!seat&&!c.mode.includes('P')&&!c.stage?.partner&&/^(whisper30|measure30|lift30|shelf30|glass30)$/.test(c.clips?.[0])&&list.some(b=>b!==a&&pairDist(a,b)<.9025&&cos(Math.atan2(b.rx-a.rx,b.ry-a.ry)-found.yaw)>.2))continue
         if(occupied17(a,c))continue
         if(c.style==='swing'&&(list.some(b=>a!==b&&pairDist(a,b)<1.44)||!swingExtent17(a)))continue
         if(c.style==='child'&&junior17(a))continue
         const p=c.rank-1,noise=((a.id*431+p*997+turn*103)%919)/919
         const score=(c.stage?(c.stage.priority||0)*.1+(stats.completed[p]?0:.85):0)+(c.style==='swing'?2.6:0)+(c.style==='child'?6:0)+(totals[p]===0?14:0)-Math.log(1+totals[p])*1.8+(a.goal?-.8:.55)+noise*.81+(.5-found.d/c.r)*1.65-.28*relative+(c.prop?.length?.42:0)
         offers.push({a,c,found,score,w})
       }
     }
     offers.sort((a,b)=>b.score-a.score)
     for(const {a,c,found,w} of offers){
       if(live.size+(data17?.mount?1:plans.size)>=limit-1)break // 걸어오는 사람 몫을 남겨 둠
       if(taken.has(c.rank)||live.has(a))continue
       const id=c.rank-1,walk=!!a.goal||w, length=c.stage?.seconds||(walk?2.9:5.6),
         add=(person,peer,follow)=>{person.moment17=true;live.set(person,{c,peer,follow,arc:c.style==='swing'?swingExtent17(person):0,start:t,length,walk:!!person.goal||walk,sit:person.sit4>.45,origin:{rx:person.rx,ry:person.ry},found,out:{}})}
       let b=null
       const share=!c.mode.includes('P')&&!a.goal&&!data17?.mount&&!c.okB1&&!c.bld&&withRow17(c)
       if((c.mode.includes('P')||share)&&live.size+1<limit){
         let cost=9
         for(const v of list){
           if(v===a||v.moment17||v.touch7||(c.stage?.partner==='직원'?v.role==='guest':v.role!=='guest')||blocked17(v)||live.has(v)||next.get(v)>t||v.tray)continue
           const d=pairDist(a,v)
           if(d<.2||c.clips[0]==='measure30'&&!(a.sit4>.3)&&!(v.sit4>.3)&&d<.5/* 무릎 꿇고 앞으로 숙이는 장면(청혼·발 재기)은 0.7 m 넘게 떨어진 선 상대하고만: 0.5 m 옆 사람과 하면 머리가 상대 몸에 닿음(2층·5층) */||d>2.4||!canStay17(v,t,c.stage?.seconds||5.6)&&!a.goal)continue
           if(c.stage){
             if(c.stage.partner==='아이'&&!junior17(v))continue
             if(c.stage.partner==='보호자'&&junior17(v))continue
             if(c.stage.partner==='식탁'&&v.sit4<.75)continue
             if(c.stage.other?.items?.length&&occupied17(v,{stage:c.stage.other}))continue
             if(a.f.nav?.line&&a.sit4<.5&&v.sit4<.5&&!a.f.nav.line(a.rx,a.ry,v.rx,v.ry,.045,-1))continue
           }
           if(c.style==='child'&&(!junior17(v)||v.sit4>.3||d>2.25))continue
           if(c.style==='share'&&v.sit4<.7)continue
           if(c.okB1&&!c.okB1(a,found.point,c,v,false))continue
           const vCost=d-(a.party29&&a.party29===v.party29?4:0)
           if(vCost<cost){b=v;cost=vCost}
         }
       }
       if((c.style==='child'||c.stage?.partner)&&!b)continue
       // 무릎 꿇고 숙이면 머리가 몸 앞·옆으로 나감: 상대 말고 다른 사람(같이 온 일행도)이 0.8 m 안에 있으면 시작하지 않음(2층 청혼에서 옆 일행과 0.24 m 로 닿았음, 12/30)
       if(c.clips?.[0]==='measure30'&&!(a.sit4>.3)&&list.some(v=>v!==a&&v!==b&&pairDist(a,v)<.64))continue
       if(share&&!b&&(c.alone17=(c.alone17||0)+1)<9)continue // 상대가 있어야 하는 이름이면 상대가 올 때까지 미룸
       add(a,b,false);if(b){add(b,a,true);paired[id]++}
       if(!a.goal&&!data17?.mount){stay17(a,t+length+.2);if(b)stay17(b,t+length+.2)}
       taken.add(c.rank);totals[id]++
     }
   }
   stats.samples++;stats.peak=max(stats.peak,live.size)
   return live
 }
 return {run,stats,live,clear,get,invite,join,dismiss,stay:stay17,wants:withRow17}
}
// 실제 동작 묶음의 상체와 손목을 쓴다. 발과 의자는 원래 보행 엔진에 맡긴다.
function pose17(a,m,t){
 if(m.c.stage)return play17(a,m,t)
 const u=clamp((t-m.start)/m.length,0,1),c=m.c,style=c.style,s=m.sit?.39:0,phase=u*PI*2
 const peer=m.peer,face=peer?angle(Math.atan2(peer.rx-a.rx,peer.ry-a.ry)-a.ra):angle(m.found.yaw-a.ra)
 const stages=m.follow?([c.mode.includes('T')?'toast':style==='judge'?'mirrorTurn':style==='photo'?'photoPose':style==='pay'?'offerToPay':style==='wave'?'wave':'doubleTake']):c.clips
 const at=Math.min(stages.length-1,Math.floor(u*stages.length)),v=u*stages.length-at,k=stages[at]
 const group=motions.get(k)
 if(!group)throw Error('동작 자료 없음 '+k)
 const o=group.lib.sample(k,(.11+.78*v)*group.sec,{stature:1,height:1.70,sex:a.sex17||'F',seed:a.id*.157,age:31,seatHeight:a.seatH||.45,tableHeight:.74},m.out)
 const alpha=ease(u*8)*ease((1-u)*8)
 const chest=o.chest,head=o.head,arms=[o.hands.R,o.hands.L]
 const hand=(i,x,y,z,dir=[0,.15,1])=>{
  const h=arms[i];h.wrist=[x,y-s,z];h.direction=dir;h.grip=.85
 }
 for(const h of arms)h.wrist=[h.wrist[0],clamp(h.wrist[1]-o.pelvis.move[1],.68,1.78)-s,h.wrist[2]]
 const double=(y,z,d=.164)=>{hand(0,-d,y,z);hand(1,d,y,z)}
 if(!m.follow){
   const pulse=sin(phase),lift=Math.sin(PI*u)
   switch(style){
    case 'cream':hand(1,.038,1.152,.304,[-.82,.22,.52]);hand(0,-.108+.039*sin(phase*3),1.215,.317,[.86,-.34,.34]);head.pitch=.34;break
    case 'sniff':hand(0,-.11,1.19+.26*lift,.34-.16*lift,[.62,.68,.38]);head.pitch=.25;break
    case 'mirror':hand(0,-.11,1.37+.05*pulse,.37,[.3,.95,.18]);hand(1,.127,1.39+.08*lift,.12,[-.36,.86,.33]);break
    case 'photo':hand(0,-.077,1.43,.25,[.36,.81,.42]);hand(1,.073,1.43,.25,[-.36,.81,.42]);break
    case 'wipe':hand(0,-.14+.16*pulse,1.1+.085*cos(phase*2),.48,[.2,-.31,.94]);chest.pitch=.18;break
    case 'watch':case 'ring':
     hand(1,.056,1.18,.331,[-.91,.41,.10]);hand(0,-.109+.023*sin(phase*2),1.236,.34,[.93,-.24,0]);head.pitch=.36;break
    case 'hat':case 'helm':
     double(1.22+.43*lift,.3-.22*lift,.119);break
    case 'cloth':case 'fold':case 'fabric':case 'brush':case 'match':case 'hug':case 'tiny':case 'fit':
     double(1.281+.063*pulse,.217+.05*cos(phase),style==='tiny'?.097:.178);chest.yaw+=.26*pulse;break
    case 'compare':hand(0,-.29,1.19+.108*pulse,.272);hand(1,.29,1.19-.108*pulse,.272);head.yaw=-.42*pulse;break
    case 'child':{
     const angle=clamp(face,-1.16,1.16),dx=sin(angle),dz=cos(angle)
     const reach=.41+.11*lift
     for(let i=0;i<2;i++){
       const side=i===0?-.126:.126
       hand(i,dx*reach+dz*side,1.062+.06*pulse,dz*reach-dx*side,[dx,.1,dz])
     }
     head.pitch=.26;chest.pitch=.19;chest.yaw=angle*.68;break}
    case 'swing':{
     const w=sin((u-.19)*PI*2)*(m.arc||.72),up=Math.pow(abs(w),2)
     hand(0,w*.53,.969+.67*up,(m.arc<.3?.286:.356)-.12*up);hand(1,w*.53+.046,1.047+.67*up,(m.arc<.3?.286:.356)-.12*up)
     chest.yaw=w*.91;chest.pitch=.25-.14*up;head.pitch=.27;break}
    case 'shoe':case 'lace':{
     const lower=lift*.119
     chest.pitch=.28+.165*lift;head.pitch=.49
     hand(0,-.119+.032*sin(phase*3),.999-lower,.394+.057*lift,[.4,-.71,.55])
     hand(1,.099-.028*sin(phase*3),1.015-lower,.389+.05*lift,[-.4,-.71,.55]);break}
    case 'measure':
     chest.pitch=.36;double(1.015-.078*lift,.385+.03*sin(phase*2),.121);head.pitch=.45;break
    case 'scarf':double(1.46+.24*lift,.18,.318);break
    case 'read':case 'pay':hand(0,-.116,1.123+.09*pulse,.34+.082*lift);break
    case 'toy':case 'doll':case 'blocks':case 'gift':case 'trayStack':case 'stack':case 'pairshoe':
     double(1.128+.063*pulse,.337,style==='doll'||style==='toy'?.104:.176);break
    case 'keeper':hand(0,-.41,1.43+.156*pulse,.23);hand(1,.41,1.43-.156*pulse,.23);break
    case 'share':hand(0,-.1,1.17+.17*pulse,.36-.12*pulse);break
    case 'fan':hand(0,-.18,1.29+.048*sin(phase*4),.24);break
   }
 }
 for(const h of arms)if(!h.elbowPole||!h.direction||!h.wrist.every(Number.isFinite))throw Error('손 좌표 '+k)
 if(m.follow&&style==='child'){chest.yaw=-clamp(face,-.4,.4)*.72;head.yaw=clamp(face,-.88,.88)}
 const weight=(m.bare??=bare17(m))?0:alpha*(stages.length<2?1:.58+.42*ease(Math.min(v,1-v)*10)) // 빈손이면 원래 자세
 return {add17:true,sample:o,weight,peer,face,name:k==='camera'?'photo17':k,start:m.start,u}
}
// 층별 그림 데이터는 grip_R을 원점으로 구운 삼각형이다. 모델을 처음 손에 들 때만 푼다.
function mesh17(T,scene,models,stats){
 const cache=new Map(),geo=new T.BufferGeometry(),P=new Float32Array(9*6*4800),C=new Float32Array(P.length/3*4)
 const pos=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),col=new T.BufferAttribute(C,4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',col)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:false,depthWrite:true}),mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.name='moments17';mesh.visible=false;scene.add(mesh)
 function decode(name){
   if(cache.has(name))return cache.get(name)
   if(name.startsWith('BLD')){const buf=articleBLD(name);cache.set(name,buf);return buf}
   const [count,code]=models[name],v=new DataView(Uint8Array.from(atob(code),c=>c.charCodeAt(0)).buffer)
   const buf=new Float32Array((v.byteLength-count*9)*3)
   let w=0
   for(let i=count*9;i<v.byteLength;i+=2){
     const at=v.getUint16(i,true)*9
     for(let k=0;k<3;k++)buf[w++]=v.getInt16(at+k*2,true)*.0001
     for(let k=0;k<3;k++)buf[w++]=(v.getUint8(at+6+k)/255)**2
   }
   cache.set(name,buf);return buf
 }
 const V=T.Vector3
 let n=0,cn=0
 function emit(name,H,yaw,xr=0,zr=0,s=1,L=null,span=0,ox=0,oy=0){
   const b=decode(name),q=new T.Quaternion().setFromEuler(new T.Euler(xr,yaw,zr,'YXZ'))
   const X=new V(1,0,0).applyQuaternion(q)
   let sx=s
   if(L){
     const axis=L.clone().sub(H),d=axis.length()
     if(d>.001){q.premultiply(new T.Quaternion().setFromUnitVectors(X,axis.multiplyScalar(1/d)));/* 두 손으로 맞잡는 물건: 손 사이가 물건 너비와 조금 다르면 맞춰 주되, 손이 아직 안 모였으면(시작·끝에 팔이 오가는 동안) 제 크기 그대로 오른손에 듦. 전에는 두 손 사이로 3~4배 늘어났음(7층 컵·3층 안경·16층 계산서, 12/30) */sx=min(max(d/span,s*.85),s*1.2)}
   }
   const M=new T.Matrix4().makeRotationFromQuaternion(q).elements
   const x0=M[0]*sx,y0=M[1]*sx,z0=M[2]*sx,x1=M[4]*s,y1=M[5]*s,z1=M[6]*s,x2=M[8]*s,y2=M[9]*s,z2=M[10]*s
   if(!(min(sx,s)<=1.7&&max(sx,s)<=3)){G.Big6?.log('장면 소품/'+name,[sx,s,s],[H.x,H.y,H.z]);stats.errors++;return}
   if(n+b.length/2>P.length||![H.x,H.y,H.z,x0,y0,z0,x1,y1,z1,x2,y2,z2].every(Number.isFinite)){stats.errors++;return}
   if(L)stats.grip=max(stats.grip,hypot(H.x+span*x0-L.x,H.y+span*y0-L.y,H.z+span*z0-L.z))
   for(let i=0;i<b.length;){
     const x=b[i++]+ox,y=b[i++]+oy,z=b[i++]
     P[n]=H.x+x0*x+x1*y+x2*z;C[cn++]=b[i++];n++
     P[n]=H.y+y0*x+y1*y+y2*z;C[cn++]=b[i++];n++
     P[n]=H.z+z0*x+z1*y+z2*z;C[cn++]=b[i++];n++;C[cn++]=1
   }
   stats.objects++
 }
 function draw(mats,list,live,t=0){
   n=0;cn=0
   for(const [a,m]of live){
     const c=m.c,name=c.prop,cue=a.cue29
     m.shown=false
     if(!cue?.add17||(!cue.track&&(!name||m.follow)))continue
     // 양 끝에서도 손과 같은 행렬을 쓴다. 상체의 blend 가중치나 클립 사이 구분으로 자르지 않는다.
     const begin=n
     m.shown=true
     const row=list.indexOf(a)
     if(row<0||row*288+288>mats.length){m.shown=false;continue}
     const at=row*288
     function hand(j,palm=true){
       const k=at+j*12,r=new V(mats[k+3],mats[k+7],mats[k+11])
       if(palm)for(const col of [1,0]){
         const h=k+col
         r.addScaledVector(new V(mats[h],mats[h+4],mats[h+8]).normalize(),(a.stature||1)*(col?.083:j===11?.016:-.016))
       }
       return r
     }
     const R=hand(11),L=hand(14),yaw=a.ra,phase=2*PI*cue.u,k=c.style
     if(cue.track&&c.stage.tools!==true){
       m.partnerRow=m.peer?list.indexOf(m.peer):null
       articles17(T,mats,a,m,cue,emit)
       m.shown=n>begin
     }else if(cue.track)continue
     else if(k==='compare'){
       emit(name,R,yaw-.19,.08,-.14,.66);emit(name==='shirt'?'knit':'shirt',L,yaw+.19,.08,.14,.66)
     }else if(['shirt','knit','dress','pants'].includes(name)&&k!=='wait'){
       const size=k==='child'||k==='tiny'?.57:k==='fold'?.71:1
       emit(name,R,yaw,-.08,0,size,L,.39,.195,.099)
     }else if(k==='hat'||k==='helm')emit(name,R,yaw,0,0,1,L,.19,.095)
     else if(k==='photo')emit(name,R,yaw+PI,0,0,1)
     else if(k==='share'){emit(name,R,yaw,.64);emit('pizzaSlice',L,yaw+.52)}
     else if(k==='watch')emit(name,hand(14,false),yaw+PI/2)
     else if(k==='ring'){
       emit('ringBox',R,yaw,-.22,.1,.91)
       emit('gem',R.clone().lerp(L,ease((cue.u-.1)/.2)*ease((.9-cue.u)/.2)),yaw+PI/2,.22)
     }
     else if(name==='smallDoll')emit(name,R,yaw,0,0,.90,L,.19)
     else if(name==='mealTray')emit(name,R,yaw,0,0,1,L,.38)
     else if(k==='swing')emit(name,R,yaw,.19,(m.arc||.72)*sin(phase-1.194))
     else if(k==='mirror'||k==='fan')emit(name,R,yaw,-1.22,.14)
     else if(k==='scent'||k==='sniff')emit(name,R,yaw,-.26)
     else if(name==='tapeMeasure')emit(name,R,yaw,0,0,1,L,.83)
     else if(name==='shoeBox')emit(name,R,yaw,0,0,1,L,.30)
     else if(name==='giftBox')emit(name,R,yaw,0,0,1,L,.32)
     else if(name==='oxfords'||name==='sneakers')emit(name,R,yaw,0,0,1,L,.17)
     else emit(name,R,yaw)
     // 끝난 동작의 절대 좌표를 남기면 빈 의자와 지나가는 사람 위에 잔상이 붙는다.
     m.shown=n>begin
   }
   mesh.visible=n>0;geo.setDrawRange(0,n/3)
   if(n)for(const attr of [pos,col]){attr.updateRange.offset=0;attr.updateRange.count=attr===pos?n:cn;attr.needsUpdate=true}
   return n/9
 }
 return {draw,dispose(){scene.remove(mesh);geo.dispose();mat.dispose();cache.clear()}}
}
function attach(key,T,scene,batch,bodies){
 const data=G.MOMENTS17_DATA?.[key]
 if(!data||!batch.matrices||batch.update.moments17)return
 for(const lib of [G.Motions26,G.Motions27,G.Motions28,G.Motions29||extra.Motions29,G.Motions30]){
   if(lib?.list)for(const clip of lib.list)motions.set(clip.name,{lib,sec:clip.duration})
 }
 // 층 자료보다 나중에 도착한 동작표도 좌석·전시 이동을 반영한 뒤 공간 색인을 만든다.
 G.Shops26?.way41f?.align?.(key)
 const rows=buildingRowsBLD(key,data.rows)
 const D=director17(key,rows,data),stats=D.stats,props=mesh17(T,scene,data.models,stats)
 const views=new Map()
 // locate() and run() only read these bins. Do not build a second
 // spatial index for the same rows on floor entry.
 const base=batch.update,dispose=batch.dispose,get=G.MomBLD&&key.endsWith('F')?D.get:slots17(rows)
 function locate(list,want=[]){
   let best=null
   for(const a of list){
     if(blocked17(a))continue
     const b={rx:a.x,ry:a.y},cell=get(b);if(!cell)continue
     for(const [c,L]of cell){
       if(!accepts17(a,c)||occupied17(a,c))continue
       const p=near17(b,L,c.r);if(!p)continue
       if(c.okB1&&!c.okB1(a,p.point,c,null,false))continue
       const i=want.indexOf(c.rank),bonus=i<0?0:5-i
       const score=bonus*8+(a.goal?0:3)+(c.prop?1:0)+cos(a.ra)-p.d
       if(!best||score>best.score)best={x:a.x,z:a.y,score,bonus,rank:c.rank,id:a.id}
     }
   }
   return best
 }
 function report(){
   const now=[]
   for(const [a,m] of D.live)now.push({actor:a.id,rank:m.c.rank,style:m.c.style,prop:m.shown?m.c.prop:'',peer:m.peer?.id,follow:!!m.follow,start:m.start,length:m.length})
   return {now,...stats}
 }
 const obj={key,report,locate,stage:D}
 G.Moments17.current=obj
 batch.update=function(list,high,t,medium){
   if(data.inFrameB1)list=data.inFrameB1(list,t)
   align(key,list,t)
   for(const a of list)a.sex17=(bodies||[])[a.face6]||''
   const junior=[]
   // 6F에서만 기존 142 cm 손님 몸을 우선 배정한다. 예약과 이동 목표는 건드리지 않는다.
   if(key==='6F'&&batch.models?.guest_11)for(const a of list){
     if(!a.work6&&junior17(a)){junior.push([a,a.work6]);a.work6='guest_11';if(a.body6==='guest_11')a.work7=a.work6/* 다녀온 아이의 키·보폭을 다시 정하지 않음 */}
   }
   const live=D.run(list,t),saved=[]
   const shift=G.MomBLD&&G.Motions30&&closingBLD(key,list,t,live)
   try{
     for(const [a,m]of live){
       saved.push([a,a.play6,a.cue29])
       if(idle17(a.play6))a.play6=null
       a.cue29=pose17(a,m,t)
     }
     const info=base.call(this,list,high,t,medium)
     for(const [a,v] of views)if(!live.has(a)||!live.get(a).c.stage?.tools){v.dispose();views.delete(a)}
     for(const [a,m]of live)if(!m.c.stage&&!data.mount&&G.Motions30?.palm37){
       const i=list.indexOf(a)
       if(i>=0&&!m.bare)legacy37(G.Motions30,key,batch,i,a,m,t)
     }else if(m.c.stage){
       const i=list.indexOf(a);if(i<0||!a.cue29?.sample)continue
       place17(G.Motions30,key,batch,i,a,m,t)
       if(m.c.stage.tools&&!m.follow&&G.Props30){
         if(!views.has(a))views.set(a,G.Props30.view(scene))
         views.get(a).update(a.cue29.sample.tools.filter(e=>e.kind===m.c.stage.prop),m.ori,a.cue29.yaw)
       }
     }
     if(G.MomBLD&&key.endsWith('F'))lookBLD(batch,list,live,t)
     const tris=props.draw(batch.matrices,list,live,t)
     if(tris){info.calls++;info.triangles+=tris}
     return info
   }finally{
     if(shift)for(const a of shift)live.delete(a)
     for(const [a,work]of junior)a.work6=work
     for(const [a,p,q]of saved){if(!a.play6&&p)a.play6=p;if(a.cue29?.add17)a.cue29=q}}
 }
 batch.update.moments17=true
 batch.dispose=function(){
   for(const v of views.values())v.dispose();views.clear();props.dispose();for(const a of D.live.keys())a.moment17=false;D.live.clear()
   if(G.Moments17.current===obj)G.Moments17.current=null
   batch.update=base;batch.dispose=dispose
   return dispose?.call(this)
 }
}
G.Moments17={attach,current:null}
G.Moments17.version=6
G.Moments17.append=append17
})(window);
