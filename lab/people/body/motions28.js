/* AN'S winter gestures • 2F to 17F • 26 Dec 2026 • classic script, no imports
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

define(1,'rackCheck','옷걸이에서 꺼내 살피기',false,[['inspect','꺼내서 펴 보고 다시 걸기',7.8]])
define(2,'mirrorTurn','거울 앞에서 옷맵시 보기',false,[['turn','좌우로 비추고 등 확인',8.4]])
define(3,'shoeWalk','신발 시험 걸음',false,[['try','신고 세 걸음',9.4]])
define(4,'tryOn','착용해 보기',false,[['hat','모자',5.8],['glasses','안경',5.6]])
define(5,'carryCoat','팔에 옷을 걸고 걷기',true,[['walk','팔 위에 받치고 이동',1.32,true]])
define(6,'measure','줄자로 치수 재기',false,[['shoulders','등 쪽 어깨너비',5.8]],['staff','customer'])
define(7,'fittingRoom','피팅룸 출입',false,[['curtain','젖히고 들어갔다 나오기',12.5]])
define(8,'tryBed','침대에 누워 보기',false,[['roll','앉기·눕기·뒤척이기·일어나기',15.6]])
define(9,'sofaDrop','소파에 털썩 앉기',false,[['sink','쿠션이 눌린 뒤 자리 잡기',4.8]])
define(10,'vacuum','청소기 밀기',false,[['sweep','밀고 당기며 방향 바꾸기',4.4,true]])
define(11,'openFridge','냉장고 열어 보기',false,[['peek','문 열고 숙여 본 뒤 닫기',6.7]])
define(12,'carryTogether','둘이 큰 상자 옮기기',false,[['side','마주 보고 옆걸음',3.6,true]],['left','right'])
define(13,'headphones','헤드폰 청음',false,[['nod','양쪽을 쓰고 박자 타기',6.9]])

define(14,'catchChild','달려가는 아이 손잡기',false,[['catch','뛰어가서 속도를 맞추고 손잡기',5.9]],['adult','child'])
define(15,'liftChild','아이 들어 올리기',false,[['arms','안아서 올렸다 내리기',7.6],['shoulders','목말 태우고 내려 주기',10.8]],['adult','child'])
define(16,'comfortChild','주저앉은 아이 달래기',false,[['comfort','발 구르고 앉기·눈높이 맞추기',8.1]],['adult','child'])
define(17,'petDog','쪼그려 강아지 쓰다듬기',false,[['pat','손등을 보여 주고 머리 쓰다듬기',5.6]])
define(18,'walkDog','목줄 잡고 걷기',true,[['walk','반려견과 나란히 걷기',1.42,true]])
define(19,'pushStroller','유모차와 산책',false,[['push','유모차 밀기',1.39,true],['look','멈춰 아이 들여다보기',6.55]])
define(20,'carryPlates','접시 세 개 나르기',true,[['serve','한 팔에 둘, 다른 손에 하나',1.49,true]])
define(21,'toast','둘이 건배',false,[['clink','잔을 맞대고 한 모금',5.3]],['host','guest'])
define(22,'offerToPay','서로 계산하기',false,[['insist','카드 내밀기·팔 막기',5.6]],['first','second'])
define(23,'standingOvation','차례로 기립 박수',false,[['applaud','시차를 두고 일어나 박수',7.4]])
define(24,'playPiano','피아노 연주',false,[['play','저음과 고음을 나눠 연주',6.4,true]])
define(25,'viewArt','그림 감상',false,[['observe','뒷짐을 지고 갸웃하기',7.2]])
define(26,'typeKeys','앉아서 타자 치기',false,[['type','번갈아 누르고 화면 확인',5.6,true]])
define(27,'propose','한쪽 무릎으로 청혼',false,[['ring','상자를 열고 상대가 놀라기',8.5]],['proposer','partner'])
define(28,'dozeOff','졸다 깜짝 깨기',false,[['startle','고개가 두 번 떨어지고 깨어남',7.35]])

// Reuse the underlying standing pose during long gaps between actions.
define(0,'idle','편하게 서 있기',false,[['rest','호흡과 체중 이동',4.95,true]])
L.pop() // The event list contains only 1..28.
const list=Object.freeze(L)
function sample(name,t,person={},out={}){
 const p=person||{},key=typeof name==='object'?name.name:name
 const M=lookup[String(key).toLowerCase()]||lookup[Number(key)]
 if(!M)throw new RangeError('Unknown motion '+key)
 if(!Number.isFinite(t))throw new TypeError('Motion time must be seconds')
 const id=M.id,paired=M.pair,kids=id>=14&&id<=16
 const second=paired&&(p.role===1||p.role==='B'||p.role===M.roles[1]||(kids&&p.role==null&&p.age<15))
 const A=character(second?p.partner:p,paired?[1.72,'M',34]:[1.70,'M',32])
 const B=paired?character(second?p:p.partner,kids?[1.20,'F',7]:[1.625,'F',32]):A
 const C=second?B:A,K=C.k,pace=paired?.5*(A.tempo+B.tempo):C.tempo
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
 // Step positions are floor coordinates; the root interpolates separately from the shoes.
 function steps(start,seq,now,heading=0,lift=.057){
  const legs=[0,1].map(i=>add(start,mul(defaultFoot(i),K)))
  const body=start.slice()
  for(const [i,a,b,x,z] of seq){
   const v=smooth(a,b,now),h=rise(v)
   const dest=add([x,0,z],mul(defaultFoot(i),K))
   legs[i]=mix(legs[i],dest,v);legs[i][1]+=lift*K*h
  }
  const center=mul(add(legs[0],legs[1]),.5)
  for(let j of [0,2])root[j]=center[j]
  facing=heading
  for(let i=0;i<2;i++)foot(i,localPoint(legs[i]),(i?1:-1)*.055-facing,legs[i][1])
  let diff=(legs[1][1]-legs[0][1])/K
  dy-=.029*abs(diff)/lift;dx-=diff*.62;hr+=.28*diff
 }


 // The moving actor and the partner always use the same event space.
 function at(v,yaw=0){for(let j=0;j<3;j++)root[j]=v[j];facing=yaw}
 function duo(a,b,ya=0,yb=0){at(second?b:a,second?yb:ya);otherPosition=second?a:b;otherYaw=second?ya:yb}
 function contact(points,on=true){pairPoints=points;meeting=points[0];engaged=on}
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
 function armSwing(i,amount=1,step=phase){
   let s=i?1:-1,g=TAU*step+i*PI,sw=-.205*cos(g-.26)
   palm(i,amount,[s*(C.shoulder+.082),-.129+.053*sin(g-.3)**2,.081+sw],restGrip,[.013*s,-.91,.22+sw*2],[-s,-.06,.066],[s*.392,-.444,-.941])
 }
 // Rotate a planted stance using successive footfalls, leaving the opposite heel in place.
 function swivel(atTime,start,duration,direction){
   const each=duration/6
   facing=direction*smooth(start,start+duration,atTime)
   for(let i=0;i<2;i++){
    let yaw=0,lift=0
    for(let j=0;j<6;j++)if((j%2)===(1-i)){
      let w=smooth(start+j*each,start+(j+1)*each,atTime)
      yaw=lerp(yaw,direction*ease(min(1,(j+2.01)/6)),w)
      lift+=.056*rise(w)
    }
    const r=rotate(defaultFoot(i),yaw-facing);r[1]+=lift
    foot(i,r,yaw-facing+(i?1:-1)*.055,lift)
    dx-=lift*(i?1:-1)*.74
   }
 }
 switch(id){

 case 1:{
   const take=P(.256,1.081,6.56,7.51),lift=P(1.11,1.52,1.61,2.12)+P(5.41,5.89,6.09,6.48)
   const off=P(1.455,2.41,5.025,6.045),look=P(1.63,2.6,4.79,5.88),fan=P(2.31,3.09,4.175,4.941)
   const rail=[-.124*K,1.516*K,.51*K],angle=.35*fan-.217*P(3.766,4.423,4.526,5.002)
   const hook=add(rail,[.095*off,.084*lift-.135*off,-.209*off],K)
   const neck=add(hook,[0,-.083*K,0])
   const grip=add(neck,rotate([.207*K,-.098*K,.012*K],angle))
   cp+=.113*take-.106*off;cy-=.156*take-.23*look;hy+=.079*look;dx-=.032*take
   neckY-=.235*P(.014,.659,1.502,2.523)-.236*fan+.245*P(4.801,5.581,6.743,7.427)
   neckP+=.343*look-.172*take+.124*fan
   touch(0,neck,take,.86,[.17,.627,.805],[.86,-.17,-.246],null,[-.084,0,.156])
   touch(1,grip,fan,.6,[-.28,.56,.811],[-.93,.13,-.3],null,[.084,0,.11])
   tool('hanger',hook,[0,angle,0],1,{grip:neck,hemGrip:grip,rail,onRail:off<.001&&lift<.01,spread:fan})
   support={type:'rack',rail};cue=off>.75?'inspect':clock<3?'unhook':'hang'
   break
 }
 case 2:{
   const l=P(.112,.957,1.437,2.213),r=P(1.724,2.599,2.968,3.646)
   const turn=P(3.073,5.106,5.701,7.878),tilt=P(4.216,5.26,5.641,6.127)
   const q=min(clock,11.11-clock)
   swivel(q,3.207,2.207,2.501)
   cy+=.499*(l-r)-.458*turn;hy+=.217*(l-r)-.138*turn;neckY+=.143*P(.01,.567,.721,1.31)-.383*l+.366*r-1.117*P(3.637,4.854,5.847,7.544)
   neckR+=.115*tilt;neckP+=.163*P(.163,.859,1.214,2.16)-.036*tilt;dx+=.039*(l-r)
   for(let i=0;i<2;i++){let s=i?1:-1
    palm(i,(i?l:r)+.42*turn,[s*.184,.046,.131],.278,[-s*.714,-.37,.193],[-s,.059,-.419],[s*.95,-.73,-.811],[s*.041,0,.063])}
   support={type:'mirror',z:1.01*K};cue=turn>.6?'overShoulder':l>r?'left':'right'
   break
 }
 case 3:{
   const riseUp=S(3.005,4.48),bend=P(.123,.815,2.313,2.984)
   const spring=P(2.674,3.381,3.587,4.754),ready=S(4.41,4.803)
   const sequence=[[0,4.815,5.634,0,.318*K],[1,5.78,6.636,0,.681*K],[0,6.782,7.663,0,1.007*K]]
   steps(O,sequence,clock)
   seatPose(1-riseUp,.444,spring)
   let up=P(.245,.907,2.117,2.92),lace=P(.324,.972,2.135,2.883),test=P(7.661,8.17,8.414,9.338)
   let ankle=[-.193*K,.151*K,.273*K]
   let footPos=mix(defaultFoot(0),mul(ankle,1/K),up)
   if(clock<3)foot(0,footPos,-.055-.21*up,up,-.113*up)
   cy-=.226*bend;cp+=.832*bend+.147*test;hp+=.231*bend;dz+=.111*bend;dx-=.084*bend
   neckP+=.279*P(.015,.544,2.297,3.235)+.353*P(4.626,5.154,8.56,9.347)
   const tug=P(.95,1.414,1.536,1.769)+P(1.761,2.033,2.131,2.352)
   for(let i=0;i<2;i++){
    const s=i?1:-1
    const pt=add(ankle,[s*(.071+.028*tug),.149+.037*tug,.074-.016*tug],K)
    if(clock<4.5){
     let w=1-S(3.14,4.442)
     let v=add([s*.188*K,.681,.094*K],[s*.075,.026,.154],spring*K)
     const target=mix(v,pt,lace);target[2]+=.195*sin(PI*lace)+.11*up*(1-lace);target[1]+=.126*sin(PI*lace)+.076*up*(1-lace)
     palm(i,w,localPoint(target),.31+.41*lace,[-.132*s,-.773,.68],[-s,-.23,0],mix([s*.92,-.91,-.039],[s*.66,-.289,.904],smooth(.01,.698,lace)),null,false)
     goal[i].absolute=true
    }else armSwing(i,P(4.54,5.177,7.331,8.01),.17+(clock-4.846)*.51)
   }
   dy-=.021*test;dx-=.056*test
   support={type:'bench',height:.444,seat:[0,.444,-.33*K]}
   const worn=S(.222,1.167)
   post=(hands,feet)=>{const foot=worldPoint(mul(feet.R.position,1/K))
    tool('shoe',mix([-.19*K,0,.344*K],foot,worn),[feet.R.pitch,feet.R.yaw,0],1,{worn,tug})}
   cue=clock<2.76?'fit':clock<4.62?'stand':clock<7.66?'walk':'test'
   break
 }
 case 4:case 13:{
   const hat=id===4&&variant===1,hpSet=id===13
   const up=P(.053,.786,T-.891,T-.023)
   const raise=P(.876,2.19,T-2.223,T-.836)
   const seat=P(1.81,2.571,T-2.577,T-1.808)
   const released=hpSet?P(2.31,3.334,T-3.304,T-2.301):0
   const fit=clamp(up-released),look=P(2.031,2.781,T-2.812,T-1.831)
   const beat=hpSet?sin(TAU*1.47*(clock-2.203))*look:0
   cp+=.077*up-.067*raise+.037*beat
   neckP+=.288*up-.252*raise+.148*beat+.15*(raise-seat)*(hat?1:.13)
   neckY+=.33*look*sin((clock-T/2)*3.25);neckR+=.096*look*cos((clock-T/2)*3.11)
   cy+=.069*look*sin(3.25*(clock-T/2)-.6)
   carry=(hip,mouth,axes)=>{
     const off=hat?[0,.178,-.003]:hpSet?[0,.088,0]:[0,.098,.12]
     const fixed=add(head,apply(axes,off))
     const high=hat?.146:hpSet?.108:.018
     const q=mix([0,1.068,.377],add(fixed,[0,high*(1-seat),(.285-.085*(!hat&&!hpSet))*(1-seat)]),raise)
     q[2]+=.097*sin(PI*raise)
     const span=hat?.132:hpSet?.12+.036*(1-seat):.108
     const gripPoints=[]
     for(let i=0;i<2;i++){
      const s=i?1:-1,target=add(q,mix([s*span,0,0],apply(axes,[s*span,hat?.017:0,hpSet?.006:-.012]),seat))
      const pt=worldPoint(target)
      gripPoints.push(pt)
      const f=1-released
      touch(i,pt,fit,.642,[-s*.393,.713,.63],[-s,-.12,-.24],[s*.902,-.913,-.353],[s*.116,.018,.193])
     }
     tool(hat?'hat':hpSet?'headphones':'glasses',worldPoint(q),[(cp+neckP)*seat, (cy+neckY)*seat,-(cr+neckR)*seat],up,{fitted:seat,grips:gripPoints,axes:seat>.999?axes:null,span:span*K})
   }
   signals.beat=beat;cue=seat>.9?(hpSet?'listen':'check'):clock<T/2?'putOn':'remove'
   break
 }
 case 5:{
   gait(t/period,.942*K)
   armSwing(0)
   palm(1,1,[.085,.123+.015*cos(TAU*u),.355],.337,[-.699,.364,.616],[-.256,.85,-.213],[1,-.715,-.514])
   post=hands=>{
    let h=hands.L,axis=unit(sub(h.wrist,h.elbow))
    tool('coat',add(root,mix(h.elbow,h.wrist,.61)),[.062*sin(TAU*u),atan2(axis[0],axis[2]),-.051*cos(TAU*u)],1,{axis})
   }
   cue='walk';break
 }
 case 6:{
   const prep=P(.129,1.269,4.417,5.482),across=P(1.173,2.322,3.62,4.388),read=P(2.09,2.926,3.315,4.261)
   const sink=max(0,B.k-A.k)*.096
   const y=(B.pelvis-.026+B.shoulderY)*B.k-sink
   const dist=.433*A.k+.035*B.k-.082*max(0,B.k-A.k)
   duo([0,0,-dist],O.slice())
   let span=B.shoulder*B.k,one=[-span,y,-.112*B.k],two=[lerp(-span+.148*A.k,span,across),y,-.112*B.k]
   contact([one,two],prep>.999999&&across>.999999)
   support={type:'tailor',width:2*span}
   if(!second){
    cp+=prep*(.113+.739*max(0,A.k-B.k));cy+=.143*read-.116*(prep-across)
    neckP+=.143*prep+.37*(A.k-B.k)*prep;neckY+=-.317*prep+.624*read;dx+=.03*read
    for(let i=0;i<2;i++)touch(i,i?two:one,prep,.613,[i?.26:-.12,.16+1.42*(B.k-A.k),.88],[0,.09,1],[i?.89:-.89,-.88,-.521],[i?.059:-.059,0,.092])
   }else{
    dy=lerp(dy,y/K-C.shoulderY-.002*breath,prep);dx*=1-prep;dz*=1-prep;cr*=1-prep;cy*=1-prep;cp*=1-prep
    neckY+=.281*P(.011,.63,.94,1.61)-.193*read;neckP+=.079*read
    for(let i=0;i<2;i++)palm(i,prep,[(i?1:-1)*.339,-.119,.135],.273,[(i?1:-1)*.32,-.967,.245])
   }
   tool('tape',one,[0,0,0],prep,{end:two,length:len(sub(two,one)),measured:2*span})
   cue=read>.55?'read':clock<2?'stretch':'release';break
 }
 case 7:{
   const q=min(clock,T-clock),turn=smooth(4.8,7.68,clock)*PI
   const pull=pulse(q,.183,.828,3.029,3.919),open=clock<T/2?pulse(q,.884,1.624,2.978,4.403):pulse(q,.135,1.536,3.073,3.868)
   const zz=.414*K,edge=[(.091-.49*open)*K,1.201*K,zz]
   const walk=[[0,1.561,2.302,-.035*K,.339*K],[1,2.324,3.112,0,.711*K],[0,3.133,3.891,0,1.085*K],[1,3.904,4.614,0,1.085*K]]
   steps(O,walk,q)
   if(q>=4.614){
     at([0,0,1.085*K])
     swivel(clock,4.813,2.872,PI)
   }else if(clock>T/2){
     // Reversed path with swapped feet, keeping world contacts through the turn.
     facing=PI
     const v=st.map(x=>({...x,pos:x.pos.slice()})).reverse()
     for(let i=0;i<2;i++){let f=v[i];st[i]={...f,pos:[-f.pos[0],f.pos[1],-f.pos[2]],yaw:-f.yaw}}
   }
   const going=clock<T/2,side=going?0:1,s=side?1:-1
   const engage=going?pulse(q,.137,.815,2.475,3.035):pulse(q,2.553,3.073,3.868,4.367)
   const glance=pulse(q,.019,.632,2.104,2.923)
   neckY+=s*(.43*open-.363*glance);cy+=s*(.32*open-.36*pull);cp+=.133*engage
   neckY+=.535*P(4.285,5.196,6.264,7.437);cy+=.236*P(4.418,5.429,6.356,7.655)
   const pivotWalk=pulse(q,4.37,4.83,6.26,6.86)
   for(let i=0;i<2;i++)palm(i,pivotWalk,[(i?1:-1)*.263,-.111,.195],.302,[(i?1:-1)*.043,-.944,.243])
   if(engage>0){
     touch(side,edge,engage,.69,[s*.115,.669,.77],[-s,.08,-.2],[s*.74,-.82,-.195],[s*.103,0,.191])
   }
   tool('curtain',edge,[0,0,0],1,{rail:[-.541*K,2.08,zz],fraction:open,startX:-.541*K,edge,hem:.06})
   support={type:'fitting',plane:zz,opening:open*.490*K};cue=clock<3?'enter':clock<8?'inside':'exit'
   break
 }
 case 8:{
   const q=min(clock,T-clock)
   const sitDown=smooth(.457,2.026,q),fold=pulse(q,.068,.891,1.205,2.043)
   const rollIn=smooth(2.372,4.33,q),lie=smooth(3.398,5.649,q),raise=smooth(2.208,3.41,q)
   const turn=P(5.64,6.914,8.508,9.987)-.11*P(9.747,10.29,10.448,11.014)
   const look=P(5.426,6.732,8.326,9.628)
   const y=.475
   seatPose(sitDown,y,fold)
   const pivot=[0,0,-.338*K]
   const ang=PI*.5*rollIn
   at(add(pivot,rotate([0,0,.338*K],ang)),ang)
   root[0]-=.338*K*rollIn;root[2]-=.452*K*rollIn
   dz+=.338*rollIn;dx*=1-.87*raise
   dy+=.014*lie
   hp-=1.29*lie;cp-=1.674*lie+.253*pulse(q,2.562,3.553,4.138,5.127)
   neckP+=.148*lie-.117*smooth(4.779,5.816,q);neckY+=.581*look-.312*pulse(q,1.867,2.446,3.456,4.271)
   cy-=.169*pulse(q,2.106,3.072,3.536,4.572)
   chestOverride=product(basis(cp,cy,cr),basis(0,.756*turn))
   hipOverride=product(basis(hp,hy,hr),basis(0,.476*turn))
   legPole=[]
   for(let i=0;i<2;i++){
     let s=i?1:-1,f=smooth(2.063+.28*i,3.87+.28*i,q),straight=smooth(3.27+.21*i,4.97+.21*i,q)
     const footPitch=-1.184*straight-.366*f
     let sole=mix(defaultFoot(i),[s*.109+.085*turn,(y/K+.074)+.156*(1-straight),.524+.51*straight-.174*max(0,turn)*(1-i)],f)
     sole[1]+=.105*rise(f)
     sole[2]-=.159*straight
     legPole.push([s*.092+.517*turn,.967*f,1-.947*f])
     foot(i,sole,s*.055,f,footPitch)
     const brace=pulse(q,.327,1.767,2.528,3.458)
     const relax=smooth(2.341,4.627,q)
     let propPt=[s*.306,-.034,.152]
     let rest=[s*.247+.095*turn,.014+.236*turn*(1-i),.023]
     const p1=mix([s*.249,.075,.316],propPt,brace)
     const w=clamp(smooth(.235,1.211,q))
     palm(i,w,mix(p1,rest,relax),.239,[-s*.126,-.69+.74*relax,.86],[0,-1,-.217],mix([s*.32,-.667,-.821],[s*.941,.141,-.581],relax),[s*.061,.065,0])
   }
   sit*=1-lie;support={type:'bed',height:y,pivot,center:[0,y,-.806*K],size:[2.17*K,.475,1.456*K]}
   tool('bed',support.center,[0,0,0],1,{sink:.021*sitDown,turn})
   cue=clock>T-4.66?'getUp':look>.35?'turnOver':lie>.35?'lie':rollIn>.2?'feetUp':'sit'
   break
 }
 case 9:{
   const drop=S(.634,1.79),fold=P(.263,.942,1.191,1.953)
   const bounce=clock<1.372?0:sin((clock-1.372)*8.71)**2*Math.exp(-2.61*(clock-1.372))
   const sink=.043*drop+.089*bounce
   seatPose(drop,.463-sink,fold,.341)
   cp-=.329*S(1.356,2.483)+.074*bounce;neckP+=.084*S(1.59,2.45)-.097*bounce
   dx+=.038*S(2.027,3.42);cr+=.088*P(1.688,2.873,3.726,4.795)
   for(let i=0;i<2;i++){
    const s=i?1:-1,belly=S(1.132+i*.236,2.358+i*.183)
    palm(i,S(.235+i*.085,1.306+i*.104),mix([s*.304,.165,.286],[s*.149,.144,.334],belly),.308,[-s*.273,-.256,.956],[0,-1,-.211],[s*.512,-.522,-.967],[s*.106,.05,.075])
   }
   support={type:'sofa',seat:[0,.463-sink,-.341*K],height:.463-sink}
   tool('sofa',support.seat,[0,0,0],1,{sink});cue=drop<.75?'drop':'settle';break
 }
 case 10:{
   const g=TAU*u,stroke=sin(2*g-.19),head=[(-.183+.281*sin(g))*K,.046,(.833+.192*stroke)*K]
   const pivot=[-.168*K,1.06*K,(.368+.101*stroke)*K]
   const axis=unit(sub(pivot,head)),grip=add(head,axis,1.093*K)
   cp+=.191+.109*stroke;cy+=.221*sin(g+.169);hy+=.105*sin(g-.193)
   neckP+=.324-.097*stroke;neckY+=.228*sin(g+.368);dx+=.059*sin(g-.32);dz+=.053*stroke;dy-=.034+.024*stroke
   touch(0,grip,1,.844,[.125,-.236,.93])
   palm(1,1,[.233,-.051,.197-.052*stroke],.314,[-.27,-.814,.491])
   tool('vacuum',head,[0,.183*sin(g+.31),0],1,{axis,grip,base:head});support={type:'floor'}
   cue=cos(2*g)>.04?'push':'pull';break
 }
 case 11:{
   const open=P(.701,2.209,4.592,6.063),retreat=P(.416,1.707,5.013,6.314)
   const lean=P(2.143,3.169,3.818,4.645),pull=P(.046,.657,6.104,6.647)
   const z=.484*K,pivot=[-.425*K,0,z],angle=1.597*open
   let handle=add(pivot,rotate([.49,1.203*K,-.047],angle))
   const q=min(clock,T-clock)
   steps(O,[[0,.42,1.241,+.077*K,-.364*K],[1,1.257,1.99,+.186*K,-.288*K]],q)
   cp+=.147*pull+.618*lean+.58*max(0,K-1.06)*open;cy-=.348*open-.359*lean;hy-=.178*open
   dx-=.031*open;dz-=.083*lean;dy-=.103*lean
   neckY-=.383*open-.491*lean;neckP+=.176*pull+.093*lean-.231*P(2.252,2.884,3.081,3.631)
   const release=P(2.21,2.783,4.008,4.551)
   touch(0,handle,pull*(1-release),.873,[.049-.648*open,.294+.391*(1-K),.78],[.93,-.178,.201],[-1,-.51,-.35],[-.149,0,.098])
   palm(1,lean,[.28,.008,.306],.262,[-.122,-.861,.571])
   tool('fridge',pivot,[0,angle,0],1,{angle,handle,width:.548})
   support={type:'fridge',plane:z,handle,angle};cue=lean>.21?'peek':clock<T/2?'open':'close';break
 }
 case 12:{
   const run=floor(t/period),step=.262*min(A.k,B.k),w=.452,off=.334
   const lift=.014*sin(4*PI*u-.154),base=.769*min(A.k,B.k)+.127*max(A.k,B.k)
   const z=step*(2*run+S(.17,.906)+S(1.094,1.795)+S(1.988,2.734)+S(2.915,3.565))*.5+run*step
   const origin=[0,base+lift,z],rho=second?1:-1
   const x=[-w-off*A.k,w+off*B.k]
   duo([x[0],0,z],[x[1],0,z],PI*.5,-PI*.5)
   let footZ=step*run*2
   for(let i=0;i<2;i++){
     let s=i?1:-1,front=s===rho
     let a=front?.17:1.094,b=front?.906:1.795,c=front?1.988:2.915,d=front?2.734:3.565
     let v=S(a,b),q=S(c,d),h=.058*(rise(v)+rise(q))
     foot(i,[s*hipWidth+rho*(footZ+step*(v+q)-z)/K,h,.018*s],s*.055,h)
     dx-=h*s*.73
   }
   const diff=K-min(A.k,B.k)
   cp+=.107+.831*diff;dy-=.036+.36*diff-lift*.48;dz+=.018
   neckY+=rho*(.54+.143*cos(TAU*u));cy+=.118*rho;neckP+=.085
   let grips=[]
   for(let sd of [-1,1])for(let side of [-1,1])grips.push(add(origin,[sd*(w+.009),-.013,side*.166]))
   for(let i=0;i<2;i++){
    const s=i?1:-1,q=add(origin,[rho*(w+.009),-.013,rho*s*.166])
    touch(i,q,1,.828,[-s*.16,.17,.964],[0,.925,.19])
   }
   contact(grips);tool('largeBox',origin,[0,0,0],1,{size:[2*w,.392,.493],grips,travel:z})
   support={type:'load',height:base};cue='sidestep';break
 }

 case 14:{
   const gap=.237*A.k+.292*B.k+.094,za=2.81,zb=za+.121
   const lead=P(.012,.367,2.313,3.342),catchUp=P(.336,.805,2.51,3.57)
   const bind=S(2.736,3.829)
   function runner(D,small,applyFeet){
    const duration=small?.296:.335,count=small?9:8,begin=small?.015:.333
    const start=small?.534:0,end=small?zb:za,step=(end-start)/(count-1)
    let legs=[],bounce=0
    for(let i=0;i<2;i++){
     let z=start,h=0,pitch=0
     for(let j=i;j<count;j+=2){
      const b=begin+duration*j,v=smooth(b,b+duration*(j===count-1?1.185:1.323),clock)
      z=lerp(z,start+min(j+1,count-1)*step,v);h+=rise(v)*(.111+.021*small)
      pitch+=rise(v)*(.46-.793*v)
     }
     legs.push([z,h,pitch]);bounce+=h
    }
    const center=(legs[0][0]+legs[1][0])/2
    if(applyFeet){
      for(let i=0;i<2;i++){
       const [z,h,pitch]=legs[i],p0=defaultFoot(i)
       foot(i,[p0[0],h,p0[2]+(z-center)/K],(i?1:-1)*.067,h,pitch)
      }
      phase=(clock-begin)/(duration*2);stepLength=step
      dy+=.232*bounce-.063*(small?lead:catchUp)
      dx-=.146*(legs[1][1]-legs[0][1])
    }
    return [(small?1:-1)*gap/2,0,center]
   }
   const ra=runner(A,false,!second),rb=runner(B,true,second)
   duo(ra,rb)
   const meet=[-.043*max(0,A.k-B.k),B.bones.height*.604+.20*A.k,za+.323*B.k+.064]
   contact([meet],bind>=1)
   const run=second?lead:catchUp,side=second?0:1,sign=second?-1:1
   const g=TAU*phase
   const stoop=clamp((A.bones.height-B.bones.height-.156)/.73)
   cp+=.228*run+(second?0:.291*stoop*bind)
   cy+=.184*sin(g+.109)*run+.243*sign*bind;hy-=.129*sin(g-.261)*run
   neckY+=sign*(second?-.083*run+.93*P(1.434,2.086,2.657,4.287):.316*catchUp)+sign*.42*bind
   neckP+=second?-.329*bind:.372*bind+.151*run
   if(!second){dy-=.135*stoop*bind;dx+=.044*bind}
   for(let i=0;i<2;i++){
     const s=i?1:-1,w=run*(1-bind)
     let pose=[s*(C.shoulder+.101),.075+.104*s*sin(g),.176+.193*s*cos(g)]
     if(i===side){
       const blend=run*(1-bind)+bind,f=blend?bind/blend:0
       const dest=mix(add([dx,dy,dz],pose),localPoint(meet),f)
       touch(i,worldPoint(dest),blend,.454+.317*bind,mix([-.084*s,-.166,.834],[.194*s,second?.85:-.58,.694],bind),[-s,.04,.131],[s*.52,-.811,-.95])
       if(bind<1&&targets.length)targets.pop()
     }else palm(i,w,pose,.454,[-.084*s,-.166,.834],[-s,.04,.131],[s*.52,-.811,-.95])
   }
   support={type:'run',joined:bind};signals.hold=bind;cue=bind>.987?'hold':clock<1.81?'chase':'catch';break
 }
 case 15:{
   const ride=variant===2,q=min(clock,T-clock)
   const grab=smooth(.084,1.482,q),dip=pulse(q,.13,1.379,1.682,3.177)
   const lift=smooth(1.693,3.283,q),tuck=smooth(1.699,2.767,q)
   const over=ride?smooth(2.65,4.156,q):0,crest=ride?pulse(q,2.073,2.98,3.851,4.641):0
   const release=ride?smooth(3.981,4.698,q):0
   const settle=ride?release:lift
   const wobble=sin(TAU*clock*.535)*settle
   const low=A.bones.pelvis-.012*A.k,rest=B.bones.pelvis-.012*B.k
   const delta=A.k-B.k
   const seat=ride?A.bones.pelvis+A.bones.shoulderY+.002*A.k+.043*B.k:low+.051*A.k
   const height=lerp(rest,seat,lift)+(ride?.362*A.k*crest:.028*rise(lift))+.006*wobble
   const z=ride?lerp(.329*A.k+.024,.272*A.k,tuck)-.458*A.k*over+.069*rise(lift)+.043*(1-lift):.321*A.k-.059*tuck+.066*(1-lift)
   const ra=O.slice(),rb=[0,height-rest,z]
   const split=ride?pulse(q,1.77,2.759,4.073,4.89):0
   duo(ra,rb)
   // Child legs are driven by joint angles when carried. Both shoes then leave the floor.
   const thigh=1.36*tuck+.233*settle+.054*wobble
   const shin=thigh-(1.31*tuck+.19*settle)
   const hipArc=atan2(A.bones.shoulderX-B.bones.hipX,.174*A.k)
   const spread=.127*tuck+.65*split+(ride?clamp(hipArc-.127,.197,.568):.035)*settle
   const seatTilt=.079*tuck
   const held=ride?smooth(1.654,2.818,q):smooth(1.817,3.041,q)
   let legMarks=[]
   for(let i=0;i<2;i++){
    const s=i?1:-1,base=[s*B.bones.hipX,height,z]
    const v=rotate([0,-cos(thigh),sin(thigh)],s*spread)
    const knee=add(base,v,B.bones.thigh)
    const u=rotate([0,-cos(shin),sin(shin)],s*spread)
    const ankle=add(knee,u,B.bones.shin)
    const side=add(base,[s*(B.bones.shoulderX+.014),.692*B.bones.shoulderY,.036])
    const sling=add(mix(base,knee,ride?.49:.271),[s*.045,-.006,.003])
    let brace=mix(sling,add(mix(knee,ankle,.965),[s*.048,.006,.061]),release)
    brace[0]+=s*.146*rise(release);brace[2]+=.148*rise(release)
    legMarks.push(mix(side,brace,held))
    if(second){
     const pos=localPoint(add(ankle,[0,-B.bones.ankle,0]))
     let ground=defaultFoot(i)
     let f=mix(ground,pos,tuck)
     f[1]=max(-root[1]/K,f[1])
     foot(i,f,s*(.055+.639*spread),max(0,root[1]+f[1]*K))
    }
   }
   contact(legMarks,grab>=1)
   if(second){
     dx=0;dz=0;dy=rest/K;hp=seatTilt;hy=hr=0;cy+=.051*wobble
     legPole=[-1,1].map(s=>rotate([0,.667*tuck,1],s*spread))
     cp+=.119*tuck-.051*crest;neckY+=.44*P(.071,.851,1.317,2.446)-.278*settle;neckP+=.091*tuck-.126*crest
     sit=tuck
     for(let i=0;i<2;i++){
      const s=i?1:-1
      palm(i,grab,[s*(.29+.116*crest),.049+.23*tuck+.076*s*wobble,.251+.041*settle],.34,[.33*s,.38,.886],[-s,.03,.17])
     }
   }else{
     const bend=clamp(.155+1.38*delta,.13,.977)
     dy-=(.081+.343*bend)*dip+.047*crest+.011*settle;dz-=.123*dip+.019*settle
     dx*=1-.833*grab;hy*=1-grab;cy*=1-grab
     cp+=(.291+.449*bend)*dip-.062*lift+.101*crest+.144*release
     hp+=.192*dip;neckP+=.362*dip+(ride?-.225:.292)*lift+.539*crest+.267*release;neckY+=.087*wobble
     for(let i=0;i<2;i++){
      const s=i?1:-1
      const d=[-.131*s,-.536*dip+.732*crest-.491*release,.863]
      touch(i,legMarks[i],grab,.718,d,[-s,.484*held,.01],mix([s*1.094,-.64,-.326],[s*.895,-1.17,-1.946],ride?smooth(3.847,4.321,q):0),[s*.082,.132,.116])
     }
   }
   support={type:'lift',height,z,ride,carried:lift,grips:legMarks}
   cue=q<1.677?'brace':q<3.267?'lift':ride?'ride':'hold';break
 }
 case 16:{
   const protest=P(.061,.584,2.013,4.136),down=P(.51,1.633,5.823,7.344)
   const adult=P(.956,2.468,5.763,7.492),soothe=P(.374,2.745,5.474,7.997)
   const z=.402*A.k+.116*B.k
   const pos=[0,0,z],childH=lerp(B.bones.pelvis-.012*B.k,.127*B.k,down)
   const back=.158*down*B.k
   const beat=TAU*1.67*clock,pats=.016*sin(beat*.58)*soothe
   duo(O.slice(),pos,0,PI)
   const anchors=[-1,1].map(s=>[s*(B.bones.shoulderX+.023),childH+.897*B.bones.shoulderY+pats,z+back-.097*B.k])
   contact(anchors,soothe>=1)
   if(second){
    legPole=[-1,1].map(s=>[s*.356,.531*down,1])
    const scuff=.09*protest*(1-down)
    dy=childH/K;dz=-.158*down;dx*=.65;cp+=.144*down-.114*protest;hp+=.161*down
    neckP+=.11*protest-.189*soothe;neckY+=.411*protest*sin(.66*beat)-.155*soothe
    for(let i=0;i<2;i++){
     const s=i?1:-1,f=defaultFoot(i),up=scuff*max(0,s*sin(beat))**2
     f[2]+=.329*down;f[1]+=up+.061*rise(down);foot(i,f,s*.107,f[1])
     const tired=down*(1-.746*protest)
     const path=mix([s*(.312+.066*down),.262+.159*down+(.174-.109*down)*s*sin(beat)*protest,.168],[s*.212,.449,.366],tired)
     palm(i,clamp(protest+P(1.25,1.67,7.149,7.96)),path,.58-.206*tired,[-s*.156,.26*protest-.29*tired,.886])
    }
    sit=down
   }else{
    for(let i=0;i<2;i++)st[i].pos[0]=(i?1:-1)*.257
    legPole=[-1,1].map(s=>[s*(.17+.917*adult),0,1])
    dy=lerp(dy,.436+.09*(B.k-A.k),adult);dz-=.027*adult
    cp+=.598*adult;hp+=.299*adult;neckP+=.321*P(.221,1.248,2.818,4.463)-.104*soothe;neckY+=.105*sin(6.1*clock)*soothe
    for(let i=0;i<2;i++)touch(i,anchors[i],soothe,.319,[-.163*(i?1:-1),-.621,.937],[(i?1:-1)*-.861,.066,.27],[(i?1:-1)*.414,-.68,.602],[(i?1:-1)*.04,.261,.142])
   }
   support={type:'comfort',down,soothe};cue=clock<1.71?'protest':clock<5.81?'calm':'rise';break
 }
 case 17:{
   const low=P(.135,1.568,4.203,5.514),offer=P(.392,1.617,4.057,5.311)
   const pat=P(1.492,2.09,3.998,4.497),stroke=sin(TAU*(clock-1.89)*1.326)*pat
   const dog=[-.263*K,0,.511*K+.195]
   const top=p.dogHead||add(dog,[0,.496,-.195])
   const pt=add(top,[.03*stroke,.022+.019*(1-stroke*stroke),.067*stroke])
   const target=mix(add(top,[0,-.073,-.094]),pt,pat)
   dy=lerp(dy,.446+.08*(1-K),low);dz-=.177*low;dx-=.05*low
   cp+=.722*low;hp+=.324*low;cy-=.158*offer;neckY-=.249*P(.012,.623,4.318,5.419)
   neckP+=.334*offer-.194*low+.041*stroke
   touch(0,target,offer,.178,[.186,-.17,.914],[0,-1,-.059],[-.771,-.429,.276],[-.186,.189,.121])
   palm(1,low,[.26,.133,.332],.319,[-.214,-.67,.796],[-.127,-.952,-.292],[.979,-.511,-.267],[.11,.076,.104])
   tool('dog',dog,[0,PI,0],1,{clip:'stand',crown:top,stroke,touch:pt})
   cue=pat>.773?'stroke':offer>.5?'offerHand':'squat';break
 }
 case 18:{
   const z=t/period*.853*K
   gait(t/period,.853*K)
   const g=TAU*u
   const dog=add(root,[-.633*K-.06*sin(g),0,.53*K+.033*cos(g)])
   const knot=p.leashWorld||add(dog,[0,.342828,.1042258])
   const lead=sin(g-.459)
   cy-=.086;neckY-=.311+.151*cos(g+.26);neckP+=.203+.06*lead
   palm(0,1,[-.314,.064+.021*lead,.326+.051*cos(g)],.813,[-.481,.173,.771],[.915,-.135,-.51])
   armSwing(1)
   post=h=>{
    const grip=add(root,h.R.position),sag=clamp(.209-.096*len(sub(knot,grip)),.041,.163)
    const bend=add(mix(grip,knot,.56),[0,-sag,.017])
    tool('leash',grip,[0,0,0],1,{grip,knot,bend})
    tool('dog',dog,[0,0,0],1,{clip:'trot',travel:z,cycles:z/(p.dogStride||.306555)})
   }
   cue='walk';break
 }
 case 19:{
   const peek=variant===2
   const lean=peek?P(.867,2.361,4.226,5.683):0,look=peek?P(.388,1.716,4.426,6.093):0
   if(!peek)gait(t/period,.871*K)
   const dist=.371*K,origin=add(root,[0,0,dist+.4215])
   const peekSide=P(1.37,2.59,4.134,5.184)*lean
   dx+=.184*lean;dy-=.092*lean;dz-=.093*lean
   cp+=.073+.647*lean;hp+=.214*lean;cy+=.199*lean;hy+=.078*lean
   neckP+=.114+.194*look+.043*peekSide*sin(6.48*clock);neckY-=.356*peekSide
   for(let i=0;i<2;i++){
     const s=i?1:-1,bar=add(origin,[s*.16,1.008,-.4215])
     touch(i,bar,1,.808,[-s*.135,-.444,.855],[0,-.931,-.41],[s*.885,-.701,-.584])
   }
   tool('stroller',origin,[0,0,0],1,{travel:root[2],wheelFront:root[2]/.083,wheelRear:root[2]/.108,peek:look,seat:add(origin,[0,.51,.0525])})
   cue=peek?(lean>.51?'check':'rest'):'push';break
 }
 case 20:{
   // Three dishes. Keep their bases level while the shoulder girdle counter-rotates.
   gait(t/period,.854*K)
   const pulse=wave(2,-.074),turn=wave(1,.093)
   cp*=.407;cy*=.459;hr*=.526;cr*=.417;neckY+=.152*turn;neckP+=.064+.034*pulse
   for(let i=0;i<2;i++){
    const s=i?1:-1
    const mid=[s*(i?.303:.266)+.009*turn,(i?1.143:1.096)+pulse*.004,(i?.423:.36)+.009*s*turn]
    touch(i,worldPoint(mid),1,.196,[-s*.106,.041,1],Y,[s*.592,-1,-.693])
    goal[i].still=true
   }
   post=h=>{
    const put=(q,lift,part)=>tool('plate',add(add(root,q),[0,lift,0]),O.slice(),1,{part,radius:.109})
    put(h.R.position,.021,'R');put(h.L.position,.021,'L')
    const fore=mix(h.L.wrist,h.L.elbow,.681)
    put(add(fore,[.041*K,0,-.002*K]),.046,'forearmL')
   }
   cue='serve';break
 }
 case 21:{
   const toast=P(.308,1.701,1.851,2.884),sip=P(2.261,3.213,3.894,4.932,second?.139:0)
   const angle=-.843*P(3.014,3.563,3.768,4.309,second?.139:0)
   const y=.643*(A.k+B.k),rim=[0,y+.107,0],z=.438
   duo([0,0,-z*A.k],[0,0,z*B.k],0,PI)
   contact([rim],toast>=1)
   dx*=1-.75*toast;hp+=.084*toast;cp+=.106*toast;cy+=.113*toast
   neckY-=.157*sip;neckP+=.179*P(.118,.721,1.896,2.29)+angle*.206+.043*P(4.34,4.7,4.821,5.282)
   carry=(hip,mouth)=>{
    const base=worldPoint(add(hip,[-.234,.101,.287]))
    const g=mix(base,[0,y,second?.04:-.04],toast)
    const lip=[-.009,.107*cos(angle)+.04*sin(angle),.107*sin(angle)-.04*cos(angle)]
    const q=mix(g,worldPoint(add(mouth,mul(lip,-1/K))),sip)
    touch(0,q,1,.759,[.549,.138+.685*sip,.849-.39*sip],[1,-.065,-.328],[-.712,-.94,-.311])
   }
   post=h=>{
    const grip=add(root,rotate(h.R.position,facing))
    const edge=add(grip,rotate([0,.107*cos(angle)-.04*sin(angle),.107*sin(angle)+.04*cos(angle)],facing))
    tool('glass',grip,[angle,facing,0],1,{rim:edge,sip,clink:toast>=1})
   }
   cue=toast>=1?'clink':sip>.23?'sip':'raise';break
 }
 case 22:{
   const offer=P(.262,1.45,3.974,5.486),block=P(.831,1.971,3.718,4.721)
   const secondOffer=P(1.398,2.664,3.857,5.465)
   const give=P(1.973,2.426,2.931,3.511)
   duo([.341*A.k,0,.05],[-.337*B.k,0,0])
   const y=.563*(A.k+B.k)
   const lead=[.066+.053*give,y+.055*give,.52-.106*give]
   const surface=add(lead,[-.029,0,-A.bones.palm])
   contact([surface],block>=1&&offer>=1)
   const watch=P(.386,.912,3.598,4.976,second?.22:.53)
   neckY+=(second?1:-1)*(.687*watch-.407*secondOffer)
   neckP+=.218*P(.122,.777,4.263,5.124)
   cy+=(second?1:-1)*.163*watch;cp+=.113*(second?block:offer)
   hp+=.071*(second?secondOffer:offer)
   if(!second){
    touch(0,lead,offer,.527,Z,[0,-1,.056],[-.62,-.84,-.38],[-.027,.152,.099])
    goal[0].still=true
   }else{
    touch(1,add(surface,[-.017*K,0,0]),block,.239,[0,.358,.925],X,[.704,-1,-.1],[-.004,.217,.049])
    goal[1].still=true
    touch(0,[-.251*B.k,y-.041,.475*B.k],secondOffer,.538,[.285,.057,.945],[0,-1,.134],[-.791,-1,-.4],[.033,.078,.081])
   }
   post=h=>{
    const grip=add(root,h.R.position)
    tool('card',add(grip,h.R.direction,.043),[0,atan2(h.R.direction[0],h.R.direction[2]),0],second?secondOffer:offer,{grip,block,reader:[-.14,.977,.665]})
   }
   cue=block>=1?'block':secondOffer>.341?'insist':'offer';break
 }
 case 23:{
   const n=max(1,floor(p.count||1)),i=clamp(floor(p.index||0),0,n-1)
   const delay=i*min(.607,2.277/max(1,n-1)),now=time-delay,leg=1-smooth(.39,1.69,now)
   const lean=pulse(now,.09,.633,.762,1.851),ready=pulse(now,.148,1.239,4.627,5.102)
   const clap=pulse(now,1.16,1.866,4.63,5.173),fall=1-smooth(4.836,5.55,now)
   const cycle=(now-1.665)*(2.184+.106*sin(i*8.2)),open=.5-.5*cos(cycle*TAU)
   const freeGap=max(0,(sqrt(open)-.157)/.843),gap=.146*(1-clap)+.153*clap*freeGap**2,hit=clap*(1-open)
   at([.704*(i-(n-1)*.5),0,0])
   seatPose(leg,.45,lean*.577)
   neckP-=.21*lean+.143*clap-.052*hit
   cr+=.023*clap*wave(3,.08)
   for(let j=0;j<2;j++){
     let s=j?1:-1
     const q=[s*(.017+gap),.178+.179*ready+.025*hit,.323+.056*ready+.037*lean]
     palm(j,fall,q,.089,[0,.705,.788],[-s,0,0],[s*.829,-.912,-.187],[s*.067,.066,.082])
     goal[j].still=true
   }
   signals={clap:hit,contact:clap>.999&&open<.024,delay,index:i,count:n,rising:1-leg}
   support={type:'chair',center:[root[0],.45,-.338*K]}
   cue=leg>.96?'sit':leg>.01?'rise':clap>.002?'clap':'stand';break
 }
 case 24:
 case 26:{
   const piano=id===24,focus=.5+.5*wave(2,-.117),read=piano?0:P(2.86,3.624,4.021,4.709)
   const height=piano?.745:.759
   seatPose(1,.45,.139+.044*focus-.066*read)
   dx+=.036*wave(1,-.132)*(piano?1:.381)
   cp+=.048*wave(2,-.068);cy+=.058*wave(1,-.101)
   neckY+=.187*wave(1,-.06)*(piano?1:.37);neckP+=.334-.306*read+.041*wave(4,-.037)
   const keys=[],taps=[]
   for(let i=0;i<2;i++){
    const s=i?1:-1,beat=u*(piano?(i?13:15):(i?18:17))+i*.473+.077*wave(3,.23*i)
    const tap=(.5+.5*cos(TAU*beat))**2*(1-read),x=s*(piano?.21:.098)
    const q=[x*K+(piano?.107:.043)*wave(i?2:3,i*.439)+.017*wave(1,.2),height+.032*(1-tap)+.021*read,.194*K+.028*wave(5,.21*i)]
    const d=unit([-.21*s,-.32-.136*tap,1]),palm=add(q,d,-.074*K)
    touch(i,palm,1,.224+.19*tap,d,[0,-1,-.16],[s*.511,-.693,-.949])
    goal[i].still=true
    keys.push(q);taps.push(tap)
   }
   tool(piano?'piano':'keyboard',[0,height,.203*K],O.slice(),1,{keys,taps})
   signals={taps,read};support={type:'bench',center:[0,.45,-.338*K]}
   cue=read>.51?'read':piano?'play':'type';break
 }
 case 25:{
   const ready=P(.378,1.72,5.732,7.014),tilt=P(2.861,3.766,4.662,5.617)
   const scan=P(.11,.976,1.81,3.89)-.66*P(3.37,4.36,5.675,6.86)
   const lean=P(3.147,4.11,4.976,6.18)
   neckY-=.242*scan;neckR+=.266*tilt;neckP-=.154*ready+.078*scan
   cy-=.093*P(.368,1.267,2.046,4.097);cr+=.058*tilt;cp+=.139*lean;hp+=.083*lean
   dz-=.039*lean;dx+=.037*tilt
   palm(0,ready,[.025,.055,-.233],.493,[.766,-.607,.09],[0,0,-1],[-.813,-1.19,-.933],[-.101,.028,-.136])
   palm(1,P(.56,1.966,5.499,6.805),[-.039,.101,-.265],.559,[-.787,-.52,.11],[0,.031,1],[.815,-1.203,-.908],[.094,.032,-.138])
   support={type:'art',center:[0,1.535,1.043],size:[1.18,.858,.073]};signals.tilt=tilt
   cue=tilt>.4?'tilt':ready>.446?'behindBack':'scan';break
 }
 case 27:{
   const down=P(.836,2.586,6.553,8.229),present=P(1.068,3.362,6.068,8.117)
   const open=P(3.063,3.648,5.826,6.298),reaction=P(3.168,3.996,5.812,7.927)
   const lift=1-P(1.912,2.653,6.373,7.143)
   duo([0,0,-.571*A.k],[0,0,.408*B.k],0,PI)
   const point=[0,.961*A.k,-.158*A.k]
   contact([point],open>=1)
   if(!second){
    // Rear heel rises as the right knee descends. Keep the ball of that foot stationary.
    const front=P(.074,.793,7.941,8.497),rear=P(.819,2.03,6.997,8.071)
    const pitch=1.243*rear,ar=.09*rise(rear),af=.052*rise(front)
    foot(0,[-hipWidth,.184*sin(pitch)+ar,.024-.568*rear],-.055*(1-rear),ar,pitch)
    foot(1,[hipWidth,af,-.024+.301*front],.055+.025*front,af)
    dy=lerp(dy,.477,down);dz=lerp(dz,-.082,down);dx*=1-down
    dx+=.071*rise(rear)-.061*rise(front)
    hr*=1-down;hy*=1-down
    hp+=.101*down;cp+=.26*down*lift+.085*down
    neckP+=.266*P(.011,.893,1.725,3.087)-.392*P(1.896,3.586,5.829,7.693)
    neckY+=.059*open*sin(clock*3)
    for(let i=0;i<2;i++){
      const s=i?1:-1
      touch(i,add(point,[s*.047,-.039*A.k,0]),present,.521,[-s*.413,.437,.828],[-s,.847,.041],[s*.92,-.698,-.521],[s*.137,.245,.167])
    }
    post=h=>{
     const center=add(add(root,mix(h.R.position,h.L.position,.5*smooth(.62,1,present))),[0,.039*K,0])
     tool('ringBox',center,[-1.81*open,0,0],present,{open,hinge:add(center,[0,.021,-.052])})
    }
   }else{
    const gasp=P(3.024,3.636,3.821,4.793),look=P(.387,2.058,6.402,8.298)
    dz-=.061*gasp;dy-=.059*gasp;cr+=.061*reaction;cp+=.154*look-.221*gasp
    neckP+=.292*look-.131*gasp;neckY+=.127*P(3.717,4.163,5.2,6.384)
    carry=(hip,mouth,ax)=>{
     for(let i=0;i<2;i++){
       const s=i?1:-1,f=P(3.133+.161*i,3.973+.211*i,5.899-.21*i,7.556+.204*i)
       const q=add(mouth,apply(ax,[s*.088,-.049-.071*(1-reaction),.059]))
       palm(i,f,worldPoint(q),.256,[-s*.326,.931,-.183],[-s*.542,.084,-.811],[s*.741,-.875,-.246],[s*.064,.064,.241],true)
     }
    }
    signals.surprise=gasp
   }
   support={type:'proposal',knee:down,open}
   cue=open>.45?(second?'surprise':'openBox'):down>.5?'kneel':'stand';break
 }
 case 28:{
   const nod=P(.329,1.791,1.938,2.61)+P(2.594,4.188,4.656,5.089)
   const sag=P(.523,2.003,2.181,2.837)+P(2.812,4.501,4.709,5.27)
   const jolt=P(4.598,5.078,5.196,6.247)
   const glance=P(5.011,5.653,5.946,6.817)-.47*P(5.926,6.43,6.639,7.283)
   seatPose(1,.45,.115*sag)
   cp+=.218*sag-.235*jolt;cr+=.059*sag
   neckP+=.516*nod-.364*jolt;neckR-=.195*nod;neckY+=.563*glance
   dx+=.043*sag;dz+=.053*sag
   for(let i=0;i<2;i++){
    const s=i?1:-1,lift=P(4.738+i*.055,5.139+i*.085,5.349,6.548+.127*i)
    palm(i,1,[s*(.139+.132*lift),.149-.011*nod+lift*(i?.219:.161),.303+.048*lift],.332-.192*lift,[s*.086,-.241+.556*lift,.914],[0,-.942,.124],[s*.63,-.593,-1])
   }
   support={type:'chair',center:[0,.45,-.338*K]}
   signals={blink:clamp(nod+P(5.544,5.621,5.648,5.726)),startle:jolt}
   cue=jolt>.22?'wake':nod>.23?'doze':glance>.193?'look':'rest';break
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
win.Motions28=Object.freeze({list,sample,fitBones})
})(typeof window==='undefined'?globalThis:window)
