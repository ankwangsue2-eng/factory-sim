;/* AN'S winter gestures • 26 Dec 2026 • classic script, no imports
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
function character(p,base){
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
const L=[]
function define(id,name,label,duration,upper,roles,variants){
 L.push(Object.freeze({id,name,label,duration,upper:!!upper,loop:id===5||id===6,pair:!!roles,roles:Object.freeze(roles||[]),variants:variants||1}))
}
define(1,'camera','사진 찍기',6,true)
define(3,'wave','크게 부르기',4,true)
define(4,'stroller','유모차 아이 봐주기',10)
define(5,'holdHands','어른과 아이 손잡고 걷기',2.56,false,['adult','child'])
define(8,'showClothes','옷 대 보고 보여주기',9,true)
define(10,'lowShelf','쪼그려 아래 칸 보기',8)
define(12,'bow','직원 인사',3)
define(13,'giveBag','두 손으로 쇼핑백 전달',5,false,['giver','receiver'])
define(2,'photoPose','사진 찍히기',6,false,null,3)
define(6,'linkArms','팔짱 끼고 걷기',1.27,false,['inside','companion'])
define(7,'takeOffCoat','외투 벗어 팔에 걸기',9)
define(9,'tryShoes','신발 신어 보기',18)
define(11,'guide','방향 안내',6,true)
define(14,'taste','시식 건네고 먹기',7,false,['server','taster'])
define(15,'directory','안내판에서 찾기',8,true)
define(16,'turnBack','멈춰 돌아서기',3)

const list=Object.freeze(L.sort((a,b)=>a.id-b.id))
const lookup=Object.create(null)
for(const m of list)for(let k of [m.id,m.name,m.label])lookup[String(k).toLowerCase()]=m
function sample(name,t,person={},out={}){
 const p=person||{},key=typeof name==='object'?name.name:name
 const M=lookup[String(key).toLowerCase()]||lookup[Number(key)]
 if(!M)throw new RangeError('Unknown motion '+key)
 if(!Number.isFinite(t))throw new TypeError('Motion time in seconds')
 const id=M.id,loop=M.loop,T=M.duration,paired=M.pair
 const second=paired&&(p.role===1||p.role==='B'||p.role===M.roles[1]||(!p.role&&p.role!==0&&id===5&&p.age<15))
 const aa=[1.72,'M',34],bb=id===5?[1.16,'F',7]:[1.625,'F',32]
 const A=character(second?p.partner:p,aa),B=character(second?p:p.partner,bb)
 const C=second?B:A,K=C.k,kg=min(A.k,B.k),scale=(A.k+B.k)*.5
 const variant=clamp(Math.round(p.variant||1),1,M.variants)
 const pace=paired?(A.tempo+B.tempo)/2:C.tempo
 const period=loop?T/pace:T,time=loop?t-period*floor(t/period):clamp(t,0,T)
 // Paired paths share one clock. Profile warping never changes either boundary.
 const u=time/period,clock=loop?T*u:time+(pace-1)*T*sin(TAU*u)/TAU
 const gate=loop?1:pulse(clock,0,.58,T-.64,T)
 const breath=gate*sin((loop?TAU*u:1.83*time)+C.seed),sway=gate*sin((loop?TAU*u:1.33*time)+1.6*C.seed)
 const root=[0,0,0];let facing=0,stepLength=0,phase=0
 let space=0,meeting=null,engaged=false,otherPosition=null,otherYaw=0
 let hp=0,hy=0,hr=0,cp=.008*breath,cy=0,cr=0,neckP=.006*breath,neckY=0,neckR=0
 let dx=.008*sway,dy=.923,dz=.002*breath,sit=0
 let prop=null,cue='',overlay=gate,goal=[],support=null,carry=null
 let st=[-1,1].map(s=>({pos:[s*(C.hip+.008),0,-s*.024],yaw:s*.052,roll:0,on:true,phase:0}))
 const S=(a,b,delay=0)=>smooth(a+delay,b+delay,clock)
 const P=(a,b,c,d,delay=0)=>pulse(clock,a+delay,b+delay,c+delay,d+delay)
 function hand(i,f,pos,direction,normal,shape='open',pole,absolute=false){
  goal[i]={f:clamp(f),pos,direction:unit(direction),normal:unit(normal),shape,pole,absolute}
 }
 function worldPoint(a){return add(root,rotate(mul(a,K),facing))}
 function localPoint(a){return mul(rotate(sub(a,root),-facing),1/K)}
 function place(a,b,yawA=0,yawB=0){
   const v=second?b:a;root[0]=v[0];root[1]=v[1];root[2]=v[2]
   facing=second?yawB:yawA;otherPosition=second?a:b;otherYaw=second?yawA:yawB;space=len(sub(a,b))
 }
 function item(type,pos,angles=[0,0,0],visibility=1){
  prop={type,position:worldPoint(pos),rotation:[angles[0],angles[1]+facing,angles[2]],weight:clamp(visibility)}
 }
 function foot(i,pos,yaw,lift=0,roll=0){
   st[i]={pos,yaw,roll,on:lift<=1e-28,phase:lift}
 }
 // A foot lands at one world point. During stance only the advancing root changes.
 function walk(cycles,total){
  const stride=total/cycles,stance=.55
  phase=cycles*u;stepLength=stride/2
  for(let i=0;i<2;i++){
   const s=i?1:-1,q=phase+(i ? .5:0),f=q-floor(q),v=clamp((f-stance)/(1-stance))
   const lift=sin(PI*v)**2,z=stride*(stance*.5-f+v-sin(TAU*v)/TAU)
   const heel=(.066+.006*sin(TAU*v))*lift
   foot(i,[s*(C.hip+.007+.014*lift),heel,z/K],s*.057,lift,(.26*sin(TAU*v)+.062)*lift)
   st[i].air=true
  }
  const g=TAU*phase
  dx=.021*sin(g-.28);dy=.861-.011*cos(2*g-.51);dz=.008
  hy=-.091*cos(g-.24);hr=.027*sin(g-.28)
  cy=.099*cos(g+.26);cr=-.018*sin(g-.34);cp+=.048
  neckY=-cy*.73;neckP-=.026
  for(let i=0;i<2;i++){
   let s=i?1:-1,w=s*cos(g-.28)
   hand(i,1,[s*(C.shoulder+.094),-.146+.033*w,.079+.159*w],[s*.055,-.932,.26+.36*w],[-s,.02,.09],'open',[s*.52,-.36,-.99])
  }
 }
 // A and B face each other. Both use a physical palm surface, with opposite
 // normals on the contact plane. Retraction starts after the recipient settles.
 function facePair(gap){
   place([0,0,-gap/2],[0,0,gap/2],0,PI)
 }
 function touch(i,f,c,dir,normal,shape,pole){
   let n=unit(normal),d=unit(reject(dir,n),Y)
   hand(i,f,add(localPoint(c),n,-.017),d,n,shape,pole,true)
 }
 const depth=C.depth
 switch(id){

 case 1:{
   const look=P(.05,.68,5.19,5.83),load=P(.19,1.36,4.85,5.91),lift=P(1.04,2.23,4.01,5.11)
   const aim=P(1.55,2.56,4.0,4.9),snap=P(3.04,3.16,3.23,3.38),inspect=P(4.23,4.85,5.17,5.76)
   neckP+=.32*look-.30*lift+.09*inspect;neckY+=.09*P(.01,.44,.49,1.4)-.067*aim
   cp+=.063*P(.23,1.07,4.88,5.71)-.044*lift;cy-=.069*P(.27,1.25,4.32,5.44)
   hy-=.037*P(.46,1.47,4.61,5.69);dx+=.023*P(.45,1.44,4.52,5.89)
   let x=-.014-.024*aim,y=.211+.289*lift-.005*snap+.003*breath,z=.354+.057*lift-.042*inspect
   for(let i=0;i<2;i++){
    let s=i?1:-1,q=i?P(.36,1.45,4.8,5.83):load
    hand(i,q,[x+s*.084/K,y+(i?0:-.006*snap),z],[-s*.04,.62+.25*lift,.62-.34*lift],[-s,0,.06],'grip',[s*.63,-1,-.36])
   }
   carry=hip=>{item('phone',add(hip,[x,y,z]),[-.42*(1-lift),PI,PI/2],load);prop.shutter=snap}
   cue=clock<1.5?'prepare':clock<3.04?'frame':clock<3.36?'shutter':clock<4.28?'hold':'review'
   break
 }
 case 3:{
   let a=P(.06,.64,3.12,3.89),b=P(.2,.85,3.04,3.79),w=P(.32,1.14,2.85,3.94)
   let wave=P(.93,1.31,2.58,3.05),fast=TAU*(clock-1.26)*1.21
   let side=sin(fast)*wave
   neckY-=.38*a;neckP-=.105*a-.09*P(.9,1.3,1.38,1.72)
   cy-=.19*b;hy-=.077*P(.43,1.1,3.17,3.96);cr+=.067*b;dx-=.043*P(.41,1.24,3.12,3.94)
   dy-=.016*sin(fast-.48)*wave
   let liftEdge=4*w*(1-w)
   hand(0,w,[-.369+.146*side,.842+.017*cos(fast*2)*wave,.172+.161*liftEdge],[.36*sin(fast+.5)*wave,1,.115],[0,.03,1],'open',[-.91,-.3,-.42])
   hand(1,b,[C.shoulder+.122,-.172,.132],[.18,-1,.22],[-1,-.1,0])
   cue=wave>.1?'wave':'lift'
   break
 }
 case 4:{
   const look=P(.03,.9,8.84,9.89),lean=P(.24,2.42,7.57,9.77),sink=P(.45,2.56,7.79,9.97)
   const lean2=P(3.68,4.66,5.31,6.68),tap=P(2.35,3.66,6.87,7.89)
   const stroke=sin(4.35*clock)*tap
   neckP+=.38*look+.052*stroke-.085*lean;neckY+=.14*look-.18*lean2
   cp+=depth*(.691*lean+.084*lean2);cy+=.069*lean-.095*lean2
   hp=.166*sink;dz-=.089*sink;dx+=.026*sink;dy-=.137*sink*depth+.115*max(0,K-.96)*sink
   const front=.713+.099*(K-1)-.31*max(0,.83-K),height=min(.683,.683*K+.07)
   hand(1,P(.49,2.31,7.72,9.62),mul([.173,height,front-.247],1/K),[.05,-.82,.78],[0,-1,-.75],'grip',[1,-.62,-.39],true)
   hand(0,P(.71,2.84,7.01,9.4),mul([-.075+.036*stroke,.825+.059*tap+.012*stroke,front-.215+.054*tap],1/K),[.54,-.21,.80],[0,-1,-.44],'open',[-.94,-.49,-.62],true)
   item('stroller',[0,0,front/K],[0,PI,0]);cue=tap>.2?'comfort':'check'
   break
 }
 case 5:{
   const total=min(1.94*A.k,2.775*B.k)
   const spacing=.285*(A.k+B.k)+.028+.045*smooth(1.50,1.68,A.k/B.k)
   place([-spacing/2,0,t*total/period],[spacing/2,0,t*total/period])
   walk(second?3:2,total)
   const top=1.279*B.k,low=.725*A.k
   const useful=clamp((.804*A.k+1.08*B.k)*.5,low,min(1.675*B.k,1.12*A.k))
   const shift=TAU*u*2
   const at=[-spacing/2+.29*A.k+.013*sin(shift),useful+.016*kg*sin(shift+.7),t*total/period+(.123+.077*sin(shift-.8))*kg]
   let n=second?1:-1
   const meetSide=second?0:1,side=second?1:-1
   const delta=clamp((useful-top)/B.k,-.8,.6)
   const pointing=second?[0,delta+.25,.34]:[0,-1,.28]
   touch(meetSide,1,at,pointing,[-side,0,0],'grip',[second?-.17:.26,-.33,-1])
   const glance=pulse(u,.04,.21,.44,.66)
   neckY+=-n*.51*glance;neckP+=n*(-.38)*glance
   meeting=[at];engaged=true;cue='hold'
   break
 }
 case 8:{
   const down=P(.05,.85,3.52,4.35),take=P(.21,1.45,7.63,8.93)
   const fit=P(1.17,2.51,6.42,7.72),show=P(3.67,4.95,6.02,7.5)
   const check=P(2.03,2.43,2.94,3.5)
   neckP+=.405*down+.1*check-.064*show;neckY+=.636*P(3.46,4.31,6.51,7.31)
   cp+=.146*P(.26,1.15,1.44,2.65)+.067*down
   cy+=.44*show;hy+=.254*P(3.86,5.12,6.18,7.72)
   dx+=.048*P(3.89,5.29,6.32,7.83);hr=.03*show
   const r=.373*show,g=[.028*show,.118+.239*fit+.014*check,.429-.204*fit+.038*show]
   for(let i=0;i<2;i++){
    let s=i?1:-1
    let v=add(g,rotate([s*.173,s*.015*show,0],r))
    hand(i,i?P(.32,1.52,7.57,8.82):take,v,[-s*.68,.55,.56],[-s,.05,.48],'grip',[s*.86,-.73,-.46])
   }
   carry=hip=>item('garment',add(hip,g),[0,r,.077*show],take)
   cue=show>.35?'show':fit>.2?'fit':'lift';break
 }
 case 10:{
   const neck=P(.02,.98,6.86,7.66),bend=P(.25,1.65,6.44,7.76),squat=P(.45,2.35,5.88,7.96)
   const reach=P(2.06,3.01,4.9,6.05),scan=P(3.2,4.2,4.66,5.39)
   let a=depth*squat
   neckP+=.358*neck-.445*squat+.13*scan;neckY-=.29*neck-.47*scan
   cp+=.707*bend-.09*squat;hp=.427*a;cy-=.095*bend-.16*scan;hy-=.065*squat
   dx-=.035*a;dy-=.493*a;dz-=.232*a
   hand(0,P(.59,1.85,6.60,7.85),[-.383+.085*reach+.035*scan,.16-.155*reach,.471+.195*reach],[.015,-.73+.45*reach,.81],[.84,-.58,.08],'open',[-1,-.47,-.46])
   hand(1,P(.7,2.1,6.04,7.55),[.194,.136,.399],[-.34,-.52,.81],[-.52,-.82,-.19],'open',[.85,-.2,-.72])
   cue=reach>.25?'inspect':'lower';break
 }
 case 12:{
   const prep=P(.06,.65,2.38,2.98),a=P(.09,.79,1.58,2.55),b=P(.24,1.08,1.71,2.76),h=P(.39,1.2,1.89,2.94)
   neckP+=.173*a-.077*b;cp+=.55*depth*b;hp=.103*h;dy-=.006*h;dz-=.053*h
   cr*=.2;dx*=.34
   for(let i=0;i<2;i++){
    let s=i?1:-1
    hand(i,prep,[s*.034,-.041-.07*b+(i ? .009:0),.174+.055*b+(i ? .038:0)],[-s*1.13,-.57,-.065],[0,.03,-1],'open',[s*.74,-.64,-.82])
   }
   cue=b>.8?'hold':'bow';break
 }
 case 13:{
   const gap=.805*scale
   facePair(gap)
   const send=P(.39,2.07,2.91,4.27),take=P(.76,2.34,3.22,4.92)
   const weight=second?take:send,f=second?P(1.04,2.37,4.18,4.96):P(.14,1.18,2.68,3.95)
   const nod=P(.11,.66,.86,1.6,second ? .45:0)+P(3.03,3.41,3.54,4.26,second ? .14:0)
   neckP+=.143*nod+.202*weight;cp+=.152*depth*weight;hp=.073*weight;dz+=.027*weight;dy-=.019*weight
   const z=lerp(-gap*.208,0,S(.63,2.17))+gap*.208*S(2.96,4.21)
   const y=1.062*scale-.093*(1-S(.32,1.81))-.13*S(3.31,4.51)-.014*P(2.31,2.62,2.85,3.14)
   meeting=[[-.064,y,z],[.064,y,z]];engaged=clock>=2.37&&clock<=2.68
   for(let i=0;i<2;i++){
    let s=i?1:-1,c=meeting[second?1-i:i]
    touch(i,f,c,second?[-s*.5,-.34,.846]:[-s*.56,.51,.803],[0,second ? .82:-.82,.56],'grip',[s*.73,-.98,-.41])
   }
   prop={type:'bag',position:[0,y,z],rotation:[0,0,0],weight:P(.15,1,4.12,4.98),owner:clock<2.54?'giver':'receiver'}
   cue=engaged?'both':clock<2.4?'offer':'take'
   break
 }

 case 2:{
   const look=P(.04,.79,4.98,5.67),ch=P(.22,1.16,4.63,5.82),load=P(.4,1.37,4.49,5.99)
   const lift=P(.43,1.7,4.49,5.84),smile=P(1.26,1.88,4.37,4.99)
   const v=variant===2?1:-1
   neckY-=v*.27*look;neckR+=v*.139*smile;neckP+=.054*smile-.032*look
   cy+=v*.281*ch;cp+=.059*ch+.036*smile
   hy+=v*.169*load;hr=.032*load;dx+=v*.037*load;dy-=.014*load
   let footMove=P(.57,1.36,4.34,5.29),left=v>0?0:1,s=left?1:-1
   const rise=.036*sin(PI*footMove)**2
   foot(left,[s*(C.hip+.008+.049*footMove),rise,-.024*s+.112*footMove],s*(.052+.17*footMove),rise)
   if(variant===1){
    hand(0,lift,[-.147,.559,.214],[.30,.94,.22],[.12,-.09,1],'point',[-.48,-1,-.13])
    hand(1,load,[.213,-.046,.154],[-.43,-.87,.21],[-.83,.15,-.5],'open',[1,-.25,-.41])
   }else if(variant===2){
    for(let i=0;i<2;i++){
     const a=i?1:-1
     hand(i,P(.45,1.56,4.39,5.73,i ? .109:0),[a*.13+.047,.553+a*.012,.217],[-a*.45,.94,-.14],[-a,-.34,.11],'open',[a*.36,-1,-.044])
    }
   }else{
    const rock=.23*sin(6.6*clock)*P(1.54,2.21,3.57,4.28)
    hand(1,lift,[.328+rock*.43,.549+smile*.069,.186],[rock,1,.06],[.06,-.05,1],'open',[.87,-.91,-.32])
    hand(0,load,[-.19,.042,.151],[.48,-.88,.16],[.99,.39,-.45],'open',[-1,-.35,-.71])
   }
   cue=smile>.8?'holdPose':'prepare';break
 }
 case 6:{
   const total=.974*kg,g=TAU*u
   const gap=.531*scale
   place([-gap*.5,0,t*total/period],[gap*.5,0,t*total/period+.042*scale])
   walk(1,total)
   const i=second?0:1,s=second?-1:1
   let a=sin(g+.4),b=cos(g)
   const c=[(-.044+.007*a)*scale,(1.089+.014*sin(2*g))*scale,t*total/period+(.258+.019*b)*scale]
   // The companion reaches across the crook, while the inside arm folds up.
   touch(i,1,c,second?[-.53,-.171,1]:[.06,1.24,1],[s,-.32*s,0],'grip',second?[-.11,-.91,-.22]:[.177,-1,-.68])
   cy=cy*.45+s*.084;dx=dx*.6+.007*s;hy*=.73
   neckY+=s*(.153+.15*sin(g-.9));neckP+=.031*sin(g+.3)
   meeting=[c];engaged=true;cue='linked';break
 }
 case 7:{
   const tilt=P(.05,.92,5.62,8.53)
   const peel=P(1.22,2.57,3.26,4.41),free=P(3.23,4.66,5.38,6.62),fold=P(5.09,6.74,7.39,8.77)
   const start=S(.12,1.15),end=S(7.06,8.98)
   neckP+=.29*tilt+.139*fold;neckY+=-.5*peel+.52*free+.21*fold
   cy+=-.257*P(1.4,2.75,3.39,4.53)+.32*P(3.41,4.87,5.38,6.84)+.151*fold
   cp+=.099*tilt+.072*fold;hy+=-.14*P(1.59,2.97,3.52,4.68)+.159*P(3.55,5.02,5.64,6.87)
   dx+=.036*peel-.039*free;dy-=.018*(peel+free);cr+=.063*(peel-free)
   const pull=S(1.24,2.75),unhook=S(3.19,4.53),gather=S(4.81,6.03),placeCoat=S(6.09,7.43)
   let right=mix([-.078,.335,.213],[-.36,-.093,-.071],pull)
   right[0]-=.127*sin(PI*pull)
   right=mix(right,[-.035,.036,.326],unhook)
   right[0]-=.099*sin(PI*unhook)
   right=mix(right,[-.139,.281,.406],gather)
   right=mix(right,[.166,.2,.381],placeCoat)
   const left=mix(mix(mix([.093,.35,.224],[-.137,.222,.336],pull),[.396,-.091,-.016],unhook),[.291,.109,.308],gather)
   left[0]+=.117*sin(PI*gather);left[2]+=.101*sin(PI*unhook)
   const rd=mix(mix([.39,.61,.41],[-.3,-1,.02],pull),[.81,-.13,.62],unhook)
   const ld=mix(mix(mix([-.28,.65,.31],[-.82,.21,.45],pull),[.21,-1,.21],unhook),[-.32,.17,1],gather)
   hand(0,start*(1-end),right,rd,[.75,-.1,-.51],'grip',[-1,-.75,-.49+.43*placeCoat])
   hand(1,start,left,ld,[-1,.01,-.49],'grip',[.91,-.85,-.37+.69*peel])
   support={type:'coat',open:S(.5,1.83),rightFree:S(1.69,3.18),leftFree:S(3.61,5.02),drape:placeCoat}
   cue=clock<1.35?'collar':clock<3.35?'freeR':clock<5.16?'freeL':clock<6.34?'gather':clock<7.56?'drape':'carry'
   break
 }
 case 11:{
   const side=p.side==='L'?1:-1,i=side===1?1:0
   const look=P(.12,1.12,3.32,4.63),ch=P(.29,1.34,3.77,5.25)
   const arm=P(.41,1.79,3.83,5.76),indicate=P(1.12,2.07,3.65,4.51)
   const sweep=P(2.12,3.04,3.56,4.48)
   neckY+=side*(.577*look+.125*sweep-.23*P(3.76,4.46,4.94,5.46))
   neckP-=.076*look-.131*P(4.54,4.89,5.01,5.43)
   cy+=side*.382*ch;hy+=side*.136*P(.49,1.55,3.97,5.71);dx+=side*.023*ch
   cp+=.059*ch
   hand(i,arm,[side*(.386+.187*indicate+.084*sweep),.208+.178*indicate+.032*sweep,.351-.085*sweep],[side*.797,.114,.608],[-side*.32,-.65,.41],'point',[side*.61,-1,-.67])
   hand(1-i,P(.68,1.7,4.36,5.65),[-side*.105,.097,.237],[side*.62,.05,.71],[0,1,0])
   cue=indicate>.64?'indicate':look>.4?'look':'return';break
 }
 case 15:{
   const scan=P(.1,1.27,6.37,7.62),raise=P(.52,1.98,6.39,7.88)
   const across=S(2.2,3.8),down=S(3.89,4.62),seek=S(4.71,5.71),tap=P(5.47,5.92,6.01,6.23)
   let x=-.28+.181*across+.19*seek,y=1.44-.214*down-.11*seek
   neckY+=scan*(-.397+.36*S(2.01,3.62)+.262*S(4.51,5.54))
   neckP+=scan*(.055+.262*S(3.68,4.51)+.157*S(4.44,5.5))
   cp+=.123*P(.29,1.53,6.48,7.81)
   cy+=(-.132+.26*S(4.62,5.87))*P(.29,1.57,6.58,7.84)
   dx+=(-.052+.108*S(4.74,5.98))*P(.47,1.73,6.62,7.96);dz+=.047*raise
   const dir=unit([.018+.193*seek,.191-.28*down,1])
   const tip=[x,y,.603+.02*tap]
   hand(0,raise,add(tip,dir,-.06),dir,[1,-.3,.02],'point',[-.63,-.78,-.12],true)
   support={type:'board',point:worldPoint(tip),planeZ:.623*K}
   cue=tap>.35?'found':scan>.55?'trace':'look';break
 }

 case 9:{
   const lower=P(.74,2.86,10.44,12.76)
   sit=lower
   const down=P(.04,1.03,11.86,13.5),toe=P(4.67,6.49,8.34,9.89)
   const lean=P(2.7,3.94,4.67,5.96),check=P(6.05,6.96,8.29,9.64)
   const rise=P(9.89,10.73,11.24,12.97),hinge=P(.29,1.22,1.39,2.62)
   const step1=S(13.74,14.64),step2=S(14.79,15.79)
   const path=.237*S(13.27,14.78)+.272*S(14.29,16.1)
   const adjust=P(2.83,3.81,4.70,5.77)
   const tighten=P(3.21,4.01,4.57,5.49)
   const footUp=sin(PI*toe)**2
   const swingA=sin(PI*step1)**2,swingB=sin(PI*step2)**2
   const bob=P(13.18,13.95,15.78,16.66)
   const length=.509
   root[2]=path*K;stepLength=length*K
   // A short heel test followed by a deliberate step and a closing step.
   let fx=C.hip+.008
   foot(0,[-fx-.053*toe-.086*adjust,.081*footUp+.065*swingA+(.158+.22*(1-depth))*adjust,.024+.027*adjust+.234*toe+length*step1-path],-.052-.204*toe-.12*check*sin(4.7*clock),
        footUp+swingA+toe+adjust,-.268*toe+.13*swingA)
   foot(1,[fx,.067*swingB,-.024+length*step2-path],.052,swingB,.127*swingB)
   dy-=.383*lower+.027*rise+.041*bob-.011*(swingA+swingB)
   dz-=.359*lower-.054*rise;dx+=.022*lean+.047*P(13.17,13.93,14.1,14.68)-.057*P(14.49,14.97,15.39,16.23)
   hp=.17*lower+.106*hinge+.165*rise
   cp+=.168*lower+depth*(.414*hinge+.691*lean+.453*rise+.23*check)+.063*bob
   cy-=.135*lean+.036*check-.092*(swingB-swingA);hy+=.083*(swingA-swingB)-.066*lean
   neckY-=.24*P(2.33,3.22,8.64,9.56)
   neckP+=.344*down-.064*lean+.128*check+.177*P(12.44,13.18,15.76,16.98)
   hand(0,P(.39,2.44,10.35,12.73),[-.328+.017*lean+.050*tighten-.031*sin(PI*tighten),.143-.227*lean+.034*check-(.207-.22*(1-depth))*tighten,.313+.182*lean+.105*check-.042*tighten],
         [.17+.24*tighten,-.78,.48+.32*check-.48*tighten],[.9,.05,.12],'open',[-.86,-.68,-.65])
   hand(1,P(.36,2.52,10.43,12.88),[.285-.023*lean,.159-.037*lean,.291+.18*lean],[-.24,-.62,.88],[-.39,-.91,-.62],'open',[.86,-.63,-.64])
   if(clock>13){
    let arm=.151*(step1-2*step2+S(15.63,16.76))
    for(let i=0;i<2;i++){
     let s=i?1:-1
     hand(i,bob,[s*(C.shoulder+.101),-.156+s*arm*.21,.094+s*arm],[.02*s,-.98,.23+s*arm*2],[-s,0,.07])
    }
   }
   support={type:'seat',position:[0,.45*K,-.39*K],height:.45*K,steps:+(clock>=14.64)+ +(clock>=15.79),shoe:'R'}
   cue=clock<2.86?'sitDown':clock<5.13?'adjustShoe':clock<9.5?'extendFoot':clock<12.82?'stand':clock<14.72?'step1':clock<15.82?'step2':'settled'
   break
 }
 case 14:{
   const gap=.824*scale
   facePair(gap)
   const offer=P(.34,1.96,2.72,4.25),receive=P(.94,2.25,2.85,3.89)
   const bite=P(3.25,4.31,4.77,5.68),eat=P(2.76,3.45,4.77,6.27)
   const rock=P(4.84,5.15,5.93,6.43)
   const bow=P(.7,1.34,1.66,2.13,second ? .15:0)
   const nod=P(5.01,5.34,5.44,5.95,second?0:.39)
   const pull=S(2.81,3.75)
   const at=[-.133*scale,1.137*scale-.065*(1-S(.49,1.76))+.015*pull,-.161*(1-S(.34,1.98))+.096*scale*pull]
   const present=second?receive:offer
   cp+=.155*depth*present+.046*nod;hp=.069*present;dy-=.013*present
   dz+=.023*present;cy+=.129*(second?-1:1)*present
   neckP+=.15*bow+.178*present+.175*nod+(second ? .081*bite+.023*sin(clock*12.6)*rock:0)
   neckY+=.12*present*(second?1:-1)
   meeting=[at];engaged=clock>=2.26&&clock<=2.68
   if(!second){
    touch(0,P(.28,1.81,2.68,3.96),at,[.25,.54,.78],[-.12,-.81,.55],'grip',[-.77,-.83,-.26])
    hand(1,P(.15,1.01,3.09,4.78),[.113,.127,.305],[-.33,.061,.99],[0,1,-.059])
   }else{
    touch(1,P(.7,2.26,5.32,6.37),at,[-.35,-.031,.92],[-.12,.81,.55],'grip',[.68,-.91,-.25])
    hand(0,P(2.24,3.68,4.83,6.37),[-.076,.155+.123*bite,.268], [.62,.13,.81],[0,1,-.13])
   }
   carry=(hip,mouth)=>{
     const lip=add(mouth,[.006,-.082,.068])
     const stand=second?goal[1].pos:localPoint(at)
     const target=mix(mix(stand,[.132,1.235,.334],eat),lip,bite)
     if(second){
       const h=goal[1]
       h.pos=target
       const start=h.direction,end=unit([-.71,.697,-.121])
       const axis=unit(reject([-.51,-.16,-.85],end))
       const endN=swingAxis(start,end,h.normal)
       const twist=atan2(dot(cross(endN,axis),end),dot(endN,axis))*eat
       h.direction=sdir(start,end,eat)
       const base=swingAxis(start,h.direction,h.normal)
       h.normal=add(mul(base,cos(twist)),cross(h.direction,base),sin(twist))
       prop={type:'taste',owner:clock<2.56?'server':'taster',position:mix(add(at,[0,.045,0]),worldPoint(add(target,[0,.056,-.038])),eat),rotation:[-.74*eat,facing*eat,0],weight:P(.47,1.1,4.53,4.79)}
     }else prop={type:'taste',owner:clock<2.56?'server':'taster',position:add(at,[0,.045,0]),rotation:[0,0,0],weight:P(.47,1.1,4.53,4.79)}
   }
   cue=engaged?'transfer':clock<2.34?'offer':clock<3.53?'take':clock<4.87?'bite':clock<6.17?'chew':'return'
   break
 }
 case 16:{
   const brake=P(.01,.4,.54,.98)
   const sign=p.side==='R'?-1:1
   const look=S(.047,1.96),torso=S(.218,2.153),hipTurn=S(.392,2.33)
   const headLead=P(.052,.61,1.23,2.23)
   // Footfalls have their own event-space anchors. No spin on a loaded foot.
   const first=S(.049,.54),a=S(.64,1.24),b=S(1.24,1.88),c=S(1.89,2.49)
   const adv=.269*S(0,.715)+.079*S(1.36,2.28)
   root[2]=adv*K;facing=sign*PI*hipTurn
   const r=C.hip+.008
   const right=sign>0?0:1,left=1-right
   const lift=q=>4*q*(1-q)
   function plant(i,loc,y,phase,height){
     const h=lift(phase)
     const local=rotate([sign*loc[0],h*height,loc[1]-adv],-facing)
     foot(i,local,sign*y-facing,h,.122*h)
   }
   let r1=mix([ -r,.024],[-r,.32],first)
   let p1=mix(r1,[r,.348-.024*sign],b)
   p1[1]+=.105*lift(b)
   plant(right,p1,lerp(-.052,PI-.052,b),clock<.98?first:b,.082)
   let p2=mix(mix([r,.159],[.006,.032],a),[-r,.348+.024*sign],c)
   p2[0]+=.057*lift(a)-.108*lift(c)
   plant(left,p2,lerp(lerp(.052,1.779,a),PI+.052,c),clock<1.58?a:c,.077)
   dx+=sign*(.041*lift(first)-.042*lift(a)+.032*lift(b)-.035*lift(c))
   dy-=.054*brake+.043*P(.4,.91,2.27,2.81);dz+=.039*brake
   cp+=.133*brake+.057*headLead;cy+=sign*PI*(torso-hipTurn)
   neckY+=sign*(PI*(look-torso)+.386*headLead)
   neckP-=.087*headLead;hy+=sign*.038*brake
   for(let i=0;i<2;i++){
    const s=i===right?-1:1
    hand(i,P(0,.38,2.27,2.98),[s*sign*(C.shoulder+.124+.073*headLead),-.109+.048*brake+.052*headLead,.129-s*.118*brake+s*.098*headLead],
        [s*.09*sign,-1,.282+s*.15*headLead],[-s*sign,0,0])
   }
   cue=clock<.615?'stop':clock<1.87?'pivot':clock<2.5?'close':'settle'
   break
 }

 }
 // Lift only the swinging foot. Roll about the heel or the ball of the foot.
 const pelvisAxes=basis(hp,hy,hr),chestAxes=basis(cp,cy,cr)
 const cap=(a,b,w=.007)=>{let h=max(w-abs(a-b),0);return min(a,b)-h*h/(4*w)}
 for(let i=0;i<2;i++){
  let f=st[i],s=i?1:-1
  f.axis=basis(f.roll,f.yaw)
  const pivot=f.roll>=0 ? .184:-.074
  f.sole=f.air?f.pos:add(f.pos,rotate([0,pivot*sin(f.roll),pivot*(1-cos(f.roll))],f.yaw))
  f.ankle=add(f.sole,f.axis[1],.081)
  f.base=mul(pelvisAxes[0],s*C.hip)
  let d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle),lat2=d[0]*d[0]+d[2]*d[2]
  const ceiling=f.ankle[1]-f.base[1]+sqrt(max(.00001,.8438**2-lat2))
  dy=cap(dy,ceiling,loop ? .037:id===16 ? .010+.027*P(.08,.29,2.50,2.85):id===9 ? .010+.027*P(13.04,13.46,16.48,17.16):.010)
 }
 for(let i=0;i<2;i++){
  let f=st[i],d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle)
  let h=f.ankle[1]-f.base[1]+sqrt(max(0,.291**2-d[0]**2-d[2]**2))
  dy=-cap(-dy,-h,.006)
 }
 const hip=[dx,dy,dz]
 const body=q=>add(hip,apply(chestAxes,q))
 neckY=clamp(neckY,-69.8*D,69.8*D)
 const headAxes=product(chestAxes,basis(neckP,neckY,neckR)),head=body([0,.517,.007])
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
 for(let i=0;i<2;i++){
  let s=i?1:-1,f=st[i],side=i?'L':'R',h=goal[i],j=3+3*i,l=9+3*i
  const k=add(hip,f.base),pole=rotate([s*(.071+.155*clamp((.89-dy)/.44)),0,1],.41*hy+.59*f.yaw)
  const leg=ik(k,f.ankle,.432,.413,pole,false)
  const legOrient=(v,w)=>product(basis(0,f.yaw*.58),limb(O,rotate(sub(w,v),-f.yaw*.58)))
  J(j,k,legOrient(k,leg.mid));J(j+1,leg.mid,legOrient(leg.mid,f.ankle));J(j+2,f.sole,f.axis)
  hem+=.5*atan2(leg.mid[2]-k[2],k[1]-leg.mid[1])
  const footOut=feet[side]||(feet[side]={})
  Object.assign(footOut,{position:joints[j+2].position,yaw:f.yaw,pitch:f.roll,planted:f.on,ankle:mul(f.ankle,K),knee:joints[j+1].position,kneeFlexion:leg.flex,pole})
  const shoulder=body([s*C.shoulder,.404+.002*breath,-.004])
  const origin=add(hip,[s*(C.shoulder+.082)+.007*sway,-.192+.004*breath,.080+.005*breath])
  let dir=unit([s*.025,-1,.219]),normal=[-s,0,.06],q=origin,weight=0,shape='open'
  let poleArm=[s*.53,-.55,-.91]
  if(h){
   weight=h.f
   let goalPos=h.absolute?h.pos:add(hip,h.pos)
   q=mix(origin,goalPos,weight)
   if(id===2)q[2]+=(variant===2 ? .171:.088)*sin(PI*weight)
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
  const wrist=add(q,dir,-.077)
  const arm=ik(shoulder,wrist,.293,.256,poleArm,true)
  const palm=add(arm.end,dir,.077)
  normal=unit(reject(normal,dir),unit(reject([-s,0,0],dir),Z))
  const ax=mul(normal,-s),ay=mul(dir,-1),az=cross(ax,ay)
  J(22+i,shoulder,chestAxes);J(l,shoulder,limb(shoulder,arm.mid));J(l+1,arm.mid,limb(arm.mid,arm.end));J(l+2,arm.end,[ax,ay,az])
  const handOut=hands[side]||(hands[side]={})
  Object.assign(handOut,{position:mul(palm,K),palm:normal,direction:dir,elbowPole:poleArm,elbow:joints[l+1].position,
   wrist:joints[l+2].position,shoulder:joints[l].position,elbowFlexion:arm.flex,shape,
   grip:h&&h.shape==='grip'?weight:0,point:h&&h.shape==='point'?weight:0,
   contact:mul(add(palm,normal,.017),K),targetCorrection:len(sub(q,palm))*K})
 }
 if(id===7){
  const p=hands.L,d=sub(p.wrist,p.elbow),base=add(p.elbow,d,.59)
  const handover=add(hands.R.position,[-.013,-.012,.036])
  const q=mix(handover,add(base,[.016,.048,.009]),support.drape)
  prop={type:"coat",position:add(root,rotate(q,facing)),rotation:[0,atan2(d[0],d[2])*.66*support.drape,.046*sway],weight:support.leftFree,owner:"L"}
  hands.L.grip*=1-support.drape;hands.L.shape=hands.L.grip>.5?"grip":"open"
 }
 J(15,hip,basis(-sit*hem-(1-sit)*.036,hy*(1-sit)*.84))
 for(let i=16;i<=20;i++)joints[i]=null
 Object.assign(out,{id,name:M.name,time,duration:period,loop,upper:M.upper,weight:overlay,role:paired?M.roles[+second]:null,variant,
  root:{position:root,yaw:facing},pelvis:{position:joints[0].position,move:mul([dx,dy-.925,dz],K),pitch:hp,yaw:hy,roll:hr},
  chest:{pitch:cp,yaw:cy,roll:cr},head:{pitch:neckP,yaw:neckY,roll:neckR,mouth:mul(mouth,K)},
  pair:paired?{distance:space,otherPosition,otherYaw,meeting,engaged}:null,
  prop,cue,sit,support,stepLength,phase:phase-floor(phase),scale:K,build:C.w})
 return out
}
win.Motions26=Object.freeze({list,sample})
})(typeof window==='undefined'?globalThis:window)


;
// 반려동물·아기·유모차·아기띠를 많이 그리는 작은 묶음. 뼈는 매 순간 풀고, 같은 모양은 한 번에 그림. 자료 window.HERD6 (없으면 아무것도 안 함)
function herdBatch(T,FS,cfg){
 const D=window.HERD6,group=new T.Group,MAX=48,JN=26,{sin,cos,min,max,abs,sqrt,hypot,floor,PI}=Math;group.name='AN’S • 떼'
 const stat={triangles:0,calls:0,n:0};let ready=false
 const list=[],api={mesh:group,list,stat,ready:()=>ready,update(){stat.triangles=stat.calls=stat.n=0;return stat}}
 if(!D)return api
 const rows=new Float32Array(JN*3*MAX*4),tex=new T.DataTexture(rows,JN*3,MAX,T.RGBAFormat,T.FloatType);tex.needsUpdate=true
 const inflate=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r},un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
 const VS=`precision highp float;precision highp int;uniform highp sampler2D bones;attribute vec3 aP;attribute vec2 aN,aT;attribute vec4 aC,aJ,aW;attribute float iR;
varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
vec3 un(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void main(){int r=int(iR+.5);vec3 p=aP*(32767./16000.);vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);float s=0.;
 for(int i=0;i<4;i++){float w=aW[i];if(w<.004)continue;s+=w;int j=int(aJ[i]+.5)*3;x+=w*texelFetch(bones,ivec2(j,r),0);y+=w*texelFetch(bones,ivec2(j+1,r),0);z+=w*texelFetch(bones,ivec2(j+2,r),0);}
 x/=s;y/=s;z/=s;vec4 l=vec4(p,1.);vec3 P=vec3(dot(x,l),dot(y,l),dot(z,l)),n=un(aN);vX=P;vN=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n)));vC=pow(aC.rgb,vec3(2.2))*1.3;vM=vec4(.8,0.,aC.a>.5?.68:1.,aC.a>.5?.33:0.);vT=vec3(aT,0.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true
 const M={}
 // 3×4 행렬(줄 우선) 곱
 const mul=(a,b,o,k=0)=>{for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[k+r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c]+(c===3?a[r*4+3]:0)}return o}
 const qt=(q,t,o)=>{const [x,y,z,w]=q;o[0]=1-2*(y*y+z*z);o[1]=2*(x*y-z*w);o[2]=2*(x*z+y*w);o[3]=t[0];o[4]=2*(x*y+z*w);o[5]=1-2*(x*x+z*z);o[6]=2*(y*z-x*w);o[7]=t[1];o[8]=2*(x*z-y*w);o[9]=2*(y*z+x*w);o[10]=1-2*(x*x+y*y);o[11]=t[2];return o}
 api.loaded=(async()=>{const bin=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0)),get=e=>inflate(bin.subarray(e[0],e[0]+e[1]))
  for(const k in D.models){const s=D.models[k],m=M[k]={...s,tiers:[],J:s.bones?s.bones.map(()=>new Float32Array(12)):s.wheels.map(()=>new Float32Array(12)),clip:{}};let map=white
   if(s.atlas){const im=new Image;im.src=s.atlas;await im.decode();map=new T.Texture(im);map.flipY=false;map.needsUpdate=true}
   for(const c in s.clips||{}){const e=s.clips[c],W=e.ch.reduce((n,[,r])=>n+(r?4:3),0),d=un16(await get(e.b),W);for(let i=W;i<d.length;i++)d[i]+=d[i-W];m.clip[c]={...e,W,d}}
   for(const l of s.lods){const B={};for(const q in l.b)B[q]=await get(l.b[q]);const n=B.I.length/3,I=new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const z=B.I[i]|B.I[i+n]<<8|B.I[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
    const g=new T.InstancedBufferGeometry,A={aP:[un16(B.P,3),3,true],aN:[un8(B.N,2),2,true],aC:[un8(B.C,4),4,true],aJ:[un8(B.J,4),4,false],aW:[un8(B.W,4),4,true],aT:[new Uint16Array(un16(B.U,2).buffer),2,true]};g.setIndex(new T.BufferAttribute(I,1));for(const q in A)g.setAttribute(q,new T.BufferAttribute(...A[q]));g.setAttribute('position',g.attributes.aP)
    const inst=new T.InstancedBufferAttribute(new Float32Array(MAX),1);inst.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',inst)
    const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{bones:{value:tex},map:{value:map}},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,defines:{TWO:1},toneMapped:false}));mesh.frustumCulled=false;mesh.visible=false;mesh.name=k+m.tiers.length;group.add(mesh);m.tiers.push({mesh,g,inst,n:0,tri:n/3})}
   if(k==="baby")for(const {mesh} of m.tiers)globalThis.ANS_CLOTH40?.baby(mesh.material)
   if(s.bones){m.at={};const R=s.bones.map(()=>new Float32Array(12)),L=new Float32Array(12);s.bones.forEach((b,i)=>{qt(b.q,b.t,L);if(b.p<0)R[i].set(L);else mul(R[b.p],L,R[i]);if(b.k<0)m.at[b.n]={i,rest:[R[i][3],R[i][7],R[i][11]]}})}}
  ready=true})().catch(e=>console.warn('떼 자료',e))
 // 목줄: 두 점 사이에 늘어진 줄
 const SG=14,SD=5,lp=[],li=[];for(let i=0;i<=SG;i++)for(let k=0;k<SD;k++)lp.push(i/SG,cos(k/SD*2*PI),sin(k/SD*2*PI));for(let i=0;i<SG;i++)for(let k=0;k<SD;k++){const a=i*SD+k,b=i*SD+(k+1)%SD;li.push(a,a+SD,b,b,a+SD,b+SD)}
 const lg=new T.InstancedBufferGeometry,lA=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),lB=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));lg.setIndex(li);lg.setAttribute('iA',lA);lg.setAttribute('iB',lB)
 const leash=new T.Mesh(lg,new T.ShaderMaterial({uniforms:{map:{value:white}},vertexShader:'precision highp float;attribute vec4 iA,iB;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;void main(){float t=position.x;vec3 d=iB.xyz-iA.xyz;vec3 p=iA.xyz+d*t-vec3(0.,iA.w*4.*t*(1.-t),0.);vec3 g=normalize(d-vec3(0.,iA.w*4.*(1.-2.*t),0.)+vec3(1e-5));vec3 u=normalize(cross(g,abs(g.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),v=cross(g,u);vec3 n=u*position.y+v*position.z;p+=n*iB.w;vX=p;vN=n;vC=vec3(.20,.035,.035);vM=vec4(.8,0.,1.,0.);vT=vec3(.5,.5,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:FS,side:T.DoubleSide,defines:{TWO:1},toneMapped:false}));leash.frustumCulled=false;leash.visible=false;leash.name='목줄';group.add(leash)
 // 바닥 그림자
 const sg=new T.InstancedBufferGeometry,sA=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),sB=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);sg.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));sg.setIndex([0,1,2,0,2,3]);sg.setAttribute('iA',sA);sg.setAttribute('iB',sB)
 const shade=new T.Mesh(sg,new T.ShaderMaterial({vertexShader:'attribute vec4 iA;attribute vec3 iB;varying vec2 q;void main(){q=position.xz;vec2 p=q*iB.xy;float c=cos(iA.w),s=sin(iA.w);gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+c*p.x+s*p.y,iA.y+.012,iA.z+c*p.y-s*p.x,1.);}',fragmentShader:'varying vec2 q;void main(){float d=dot(q,q);gl_FragColor=vec4(.33,.274,.242,.30*(1.-smoothstep(.05,1.,d)));}',transparent:true,depthWrite:false,toneMapped:false}));shade.frustumCulled=false;shade.visible=false;shade.name='떼 그림자';group.add(shade)
 const Q=[],P=[],Q2=[],P2=[],L=new Float32Array(12),W0=new Float32Array(12),TMP=new Float32Array(12)
 function sample(m,c,ph,q,p){const e=m.clip[c];m.bones.forEach((b,i)=>{(q[i]||(q[i]=[0,0,0,1]));(p[i]||(p[i]=[0,0,0]));for(let k=0;k<4;k++)q[i][k]=b.q[k];for(let k=0;k<3;k++)p[i][k]=b.t[k]});if(!e)return
  const f=min(1,max(0,ph))*(e.n-1),i0=min(e.n-2,floor(f)),u=f-i0,a=i0*e.W,b=a+e.W;let w=0;for(const [i,r] of e.ch){if(r){let n=0;for(let k=0;k<4;k++){const v=(e.d[a+w+k]*(1-u)+e.d[b+w+k]*u);q[i][k]=v;n+=v*v}n=1/sqrt(n);for(let k=0;k<4;k++)q[i][k]*=n;w+=4}else{for(let k=0;k<3;k++)p[i][k]=(e.d[a+w+k]*(1-u)+e.d[b+w+k]*u)/20000;w+=3}}}
 const LOOP={stand:1,walk:1,trot:1,sniff:1,shake:1,tail:1,wiggle:1}
 function play(e,c){if(e.c===c)return;e.c0=e.c;e.h0=e.h;e.f=0;e.c=c;e.h=0}
 // 뼈 풀기: 한 마리 → rows의 한 줄
 function solve(e,m,row,dt){const base=row*JN*12
  if(m.wheels){m.wheels.forEach((w,i)=>{const J=m.J[i];if(!i)J.set(e.M);else{const t=(e.roll||0)/w[3],c=cos(t),s=sin(t),l=[1,0,0,0,0,c,-s,w[1]-(c*w[1]-s*w[2]),0,s,c,w[2]-(s*w[1]+c*w[2])];mul(e.M,l,J)}rows.set(J,base+i*12)});return}
  const C=m.clip[e.c];if(C){const T0=C.T;if(e.c==='walk'||e.c==='trot')e.h=(e.h+(e.v||0)*dt/(e.c==='walk'?m.step:m.trot)/(e.scale||1))%1;else e.h=LOOP[e.c]?(e.h+dt/T0)%1:min(1,e.h+dt/T0)}
  sample(m,e.c,e.h||0,Q,P);e.f=min(1,(e.f??1)+dt/.2);if(e.f<1&&e.c0){sample(m,e.c0,e.h0||0,Q2,P2);const w=e.f*e.f*(3-2*e.f);for(let i=0;i<m.bones.length;i++){let d=0;for(let k=0;k<4;k++)d+=Q[i][k]*Q2[i][k];const s=d<0?-1:1;let n=0;for(let k=0;k<4;k++){Q[i][k]=Q2[i][k]*s*(1-w)+Q[i][k]*w;n+=Q[i][k]**2}n=1/sqrt(n);for(let k=0;k<4;k++)Q[i][k]*=n;for(let k=0;k<3;k++)P[i][k]=P2[i][k]*(1-w)+P[i][k]*w}}
  m.bones.forEach((b,i)=>{qt(Q[i],P[i],L);mul(b.p<0?e.M:m.J[b.p],L,m.J[i]);if(b.k>=0){mul(m.J[i],m.ibm[b.k],TMP);rows.set(TMP,base+b.k*12)}})}
 const arc=x=>Math.atan2(sin(x),cos(x)),place=(e,x,y,z,ra,s=1)=>{const c=cos(ra)*s,n=sin(ra)*s;(e.M||(e.M=new Float32Array(12))).set([c,0,n,x,0,s,0,y,-n,0,c,z])}
 let last=null
 // people: 사람 줄 찾기. at(a) → 이번 틀 관절 줄 번호(없으면 -1), mat 관절 표, hand(a,j,m,점,손가락 방향,손바닥 방향,쥠)
 api.update=(time,at,mat,ROW,hand,freeze)=>{stat.triangles=stat.calls=stat.n=0;if(!ready)return stat;const dt=last==null||freeze?0:min(.1,max(0,time-last));last=time;for(const k in M)for(const t of M[k].tiers)t.n=0;let row=0,lines=0,sh6=0
  for(const e of list){const m=M[e.kind];if(!m)continue;const a=e.owner,j=a?at(a):-1;e.shown=false
   if(a&&j<0){e.lost=true;continue}
   const y0=a?(a.lift6||0)+(cfg.ground?cfg.ground():0):e.y||0,H=a?a.stature:1,co=a?cos(a.ra):1,si=a?sin(a.ra):0
   if(e.mode==='leash'){const s=e.side,tx=a.rx+co*s*.46+si*.50,tz=a.ry-si*s*.46+co*.50;if(e.lost||e.x==null||hypot(tx-e.x,tz-e.z)>3){e.x=tx;e.z=tz;e.ra=a.ra;e.v=0;e.lost=false;e.c=e.c||'stand';e.idle=0}
    if(dt>0){const k=1-Math.exp(-dt*3.2),dx=(tx-e.x)*k,dz=(tz-e.z)*k,d=hypot(dx,dz),v=d/dt;e.v+=(v-e.v)*min(1,dt*9);const go=e.v>.10;if(go){e.x+=dx;e.z+=dz;e.ra+=max(-6*dt,min(6*dt,arc(Math.atan2(dx,dz)-e.ra)));e.idle=0}else{e.idle+=dt;e.ra+=max(-1.5*dt,min(1.5*dt,arc(a.ra+s*-.25-e.ra)))}
     const turn=(e.seed||0)*7+floor(e.idle/7);play(e,go?(e.v/m.step>2.1?'trot':'walk'):e.idle<2.5?'stand':['sit','sniff','tail','stand','shake'][floor(turn)%5])}
    place(e,e.x,y0,e.z,e.ra)}
   else if(e.mode==='push'){if(e.lost||e.ra==null){e.ra=a.ra;e.lost=false;e.px=null}e.ra+=arc(a.ra-e.ra)*(1-Math.exp(-dt*7));const f=.39*H+.421,x=a.rx+sin(e.ra)*f,z=a.ry+cos(e.ra)*f;if(e.px!=null)e.roll=(e.roll||0)+(x-e.px)*sin(e.ra)+(z-e.pz)*cos(e.ra);e.px=x;e.pz=z;place(e,x,y0,z,e.ra)
    for(let q=0;q<2;q++){const s=q?1:-1,gx=s*.13,gz=-.421,c=cos(e.ra),n=sin(e.ra);hand(a,j,q,[x+c*gx+n*gz,y0+1.012,z+c*gz-n*gx],[n*.86-c*s*.10,-.42,c*.86+n*s*.10],[0,-1,0],.8)}}
   else if(e.mode==='belt'){const o=j*ROW+12;for(let i=0;i<12;i++)W0[i]=mat[o+i];mul(W0,[1,0,0,0,0,1,0,-.925,0,0,1,0],e.M||(e.M=new Float32Array(12)))}
   else if(e.mode==='seat'){const p=e.on;if(!p.M||!p.shown&&p.owner&&at(p.owner)<0)continue;const c=cos(e.tilt||0),s=sin(e.tilt||0),q=e.seat;mul(p.M,[1,0,0,q[0],0,c,-s,q[1],0,s,c,q[2]],e.M||(e.M=new Float32Array(12)));if(!e.c)e.c=e.clip||null}
   else if(e.mode==='hold'){const s=e.side,q=s>0?1:0,hx=a.rx+co*s*.33*H+si*.03,hz=a.ry-si*s*.33*H+co*.03,hy=y0+.70*H,b=m.at.handle.rest;hand(a,j,q,[hx,hy,hz],[si*.12,-.99,co*.12],[-s*co,0,s*si],.95);e.c=e.c||'sit';if(e.c==='sit'&&e.h==null)e.h=1;const c=co,n=si;place(e,hx-(c*b[0]+n*b[2]),hy-b[1]-.004,hz-(c*b[2]-n*b[0]),a.ra)}
   else{if(e.clip)play(e,e.clip);else if(!e.c)e.c='stand';place(e,e.x,y0,e.z,e.ra||0,e.scale||1)}
   if(e.h==null)e.h=0;if(row>=MAX)break
   solve(e,m,row,dt);const sh=(a&&a.screenHeight)||e.screenHeight||(e.on&&e.on.owner&&e.on.owner.screenHeight)||api.px||200;const l=sh>430?0:sh>130?1:2,t=m.tiers[min(l,m.tiers.length-1)];t.inst.array[t.n++]=row++;e.shown=true
   if(e.mode!=='seat'&&e.mode!=='belt'&&sh6<MAX){const z=m.wheels?[.34,.52]:(m.size||(m.size=[max(.10,m.step*.62),max(.18,m.step*1.35)]));sA.array.set([e.M[3],y0,e.M[11],Math.atan2(e.M[2],e.M[0])],sh6*4);sB.array.set([z[0],z[1],0],sh6*3);sh6++}
   if(e.mode==='leash'&&lines<MAX){const q=e.side>0?1:0,A=[a.rx+co*e.side*.22*H+si*.20*H,y0+.70*H+.012*sin((a.phase||0)*2*PI),a.ry-si*e.side*.22*H+co*.20*H],B=m.J[m.at.leash.i],bx=B[3],by=B[7],bz=B[11];hand(a,j,q,A,[si*.62,-.77,co*.62],[-e.side*co,0,e.side*si],.95)
    const d=hypot(bx-A[0],by-A[1],bz-A[2]),sag=min(min(A[1],by)-y0-.05+abs(A[1]-by)*.5,sqrt(max(0,1.15*1.15-d*d))*.36);lA.array.set([A[0],A[1]-.01,A[2],max(.01,sag)],lines*4);lB.array.set([bx,by,bz,sh>200?.0045:.007],lines*4);lines++}}
  for(const k in M)for(const t of M[k].tiers){t.mesh.visible=t.n>0;if(!t.n)continue;t.g.instanceCount=t.n;t.inst.updateRange.count=t.n;t.inst.needsUpdate=true;stat.calls++;stat.triangles+=t.n*t.tri}
  leash.visible=lines>0;if(lines){lg.instanceCount=lines;lA.needsUpdate=lB.needsUpdate=true;stat.calls++;stat.triangles+=lines*li.length/3}
  shade.visible=sh6>0;if(sh6){sg.instanceCount=sh6;sA.needsUpdate=sB.needsUpdate=true;stat.calls++;stat.triangles+=sh6*2}
  stat.n=row;if(row)tex.needsUpdate=true;return stat}
 const add=e=>{e.seed=e.seed??((list.length*.37+.13)%1);list.push(e);return e}
 // 부르는 말: PETS6.walk(사람,'maltese') 목줄 산책 · push(사람,{baby:true}) 유모차 · wear(사람) 아기띠 · hold(사람,'cat') 이동장 들기 · add({kind,x,z,ra,clip}) 그냥 놓기 · drop(사람) 모두 뗌
 window.PETS6={list,add,kinds:Object.keys(D.models),loaded:api.loaded,
  walk:(owner,kind,o={})=>add({kind,owner,mode:'leash',side:1,...o}),
  hold:(owner,kind='cat',o={})=>add({kind,owner,mode:'hold',side:-1,...o}),
  push(owner,o={}){const s=add({kind:'stroller',owner,mode:'push'});if(o.baby!==false)add({kind:o.pet||'baby',owner,mode:'seat',on:s,seat:o.pet?[0,.52,.02]:[0,.545,.040],tilt:o.pet?0:-.30,clip:o.pet?'sit':'wiggle',c:o.pet?'sit':'wiggle',h:o.pet?1:0});return s},
  wear(owner){const s=add({kind:'carrier',owner,mode:'belt'});add({kind:'baby',owner,mode:'seat',on:s,seat:[0,.984,.227]});return s},
  drop(owner){for(let i=list.length;i--;)if(list[i].owner===owner)list.splice(i,1)}}
 return api}
// AN'S 직원 모형(p_body) × 사람 엔진 6차 관절. personBatch(T)와 같은 꼴: staffBatch(T).update(ordered,high,time,medium)
// 필요한 것: 엔진의 createRig·floatMap·rawBody·surfaceMarks·vertexPerson·fragmentPerson·ROW·JOINTS, window.STAFF6_DATA
globalThis.ANSLap38=new URLSearchParams(globalThis.location?.search||'').get('lap38')!=='0'
function staffBatch(T,opt={}){
 const {sqrt,min,max,floor,abs,sin,cos}=Math,W=opt.max||120,D=window.STAFF6_DATA,cfg=Object.assign({up:[620,300,110,44],down:[560,262,95,37],guestTint:true,pick:null,lip:[.080,.082],tray:[.222,-.012,-.135],swing:.15,rest:.055,only:null,tex:1024,own:.42,hem:.8,bag:[.070,.026],wrist:35,staff:null,far:256,height:.03,near:null,nearBase:'',keep:14,spoon:.092,phone:[.80,.092,.030,.022,0],budget:180000},opt,window.STAFF6_OPT||{})
 window.STAFF6_CFG=cfg;const old=personBatch(T),solve=createRig(),matrices=new Float32Array(ROW*W),styles=new Float32Array(20*W),data=floatMap(T,matrices,JOINTS*3,W),ward=floatMap(T,styles,5,W) // 관절 계산은 엔진 createRig 그대로
 const group=new T.Group;group.name='AN’S • Staff 6';old.mesh.visible=false;group.add(old.mesh)
 // 기준 자세: 원점과 길이(엔진 rig.js). w<0 = 아래로 뻗은 팔다리
 const R=[[0,.925,0,1],[0,.925,0,1],[0,1.442,.007,1],[-.086,.925,0,-1/.432],[-.086,.493,0,-1/.413],[-.086,0,0,1],[.086,.925,0,-1/.432],[.086,.493,0,-1/.413],[.086,0,0,1],
  [-.169,1.329,-.004,-1/.293],[-.169,1.036,-.004,-1/.256],[-.169,.78,-.004,-1/.137],[.169,1.329,-.004,-1/.293],[.169,1.036,-.004,-1/.256],[.169,.78,-.004,-1/.137],
  [0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,.925,0,1],[-.169,1.329,-.004,1],[.169,1.329,-.004,1]]
 const per=new Float32Array(W*24),perT=floatMap(T,per,6,W)
 const rest={value:new Float32Array(R.flat())},bones={value:data}
 const VS=`
${globalThis.ANSLap38===false?'':'#define LAP38 1'}
${new URLSearchParams(globalThis.location?.search||'').get('seam38')==='0'?'':'#define SEAM38 1'}
precision highp float;precision highp int;
uniform highp sampler2D bones;uniform vec4 rest[24];uniform vec3 ref[8];
attribute vec3 aP,aD;attribute vec4 aJ,aW,aN,aC,aM;attribute vec2 aT;
#ifdef PACK
attribute float aS;uniform highp sampler2D rowT,refT;uniform vec2 grid;
#define REF(z) texelFetch(refT,ivec2(z,int(aS+.5)),0).rgb
#else
#define REF(z) ref[z]
#endif
attribute float iR;uniform highp sampler2D per;vec4 iA,iE,iT,iB,iS,iH; // 사람마다 6칸(per 표): iA 줄,너비,앉음,비틈R  iE 팔꿈치R,L 쥠R,L  iT 윗옷+색바꿈 iB 아래옷+비틈L iS 살 iH 머리
varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
vec3 unoct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void bone(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 x=texelFetch(bones,ivec2(j*3,r),0),y=texelFetch(bones,ivec2(j*3+1,r),0),z=texelFetch(bones,ivec2(j*3+2,r),0),o=rest[j];
 float B=iA.y,a=B,b=1.;
 if(j==2)a=1.;else if(j==3||j==4||j==6||j==7){a=1.;b=1./B;}else if(j==9||j==10||j==12||j==13){float q=mix(1.,B,.6);a=B/q;b=1./q;}
 vec4 l=vec4((p.x-o.x)*a,(p.y-o.y)*o.w,(p.z-o.z)*b,1.);
 P+=w*vec3(dot(x,l),dot(y,l),dot(z,l));
 vec3 ay=vec3(x.y,y.y,z.y);vec3 m=vec3(n.x,0.,n.z);
 N+=w*(vec3(dot(x.xyz,m),dot(y.xyz,m),dot(z.xyz,m))+ay*(n.y*sign(o.w)*inversesqrt(max(1e-6,dot(ay,ay)))));}
// 팔: 두 뼈를 섞지 않고 팔꿈치에서 둥글게 휜 중심선을 따라 소매를 놓음(꺾임·뿔 없음)
void arm(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 a=texelFetch(bones,ivec2(j*3,r),0),b=texelFetch(bones,ivec2(j*3+1,r),0),c=texelFetch(bones,ivec2(j*3+2,r),0);
 vec4 d=texelFetch(bones,ivec2(j*3+3,r),0),e=texelFetch(bones,ivec2(j*3+4,r),0),f=texelFetch(bones,ivec2(j*3+5,r),0),o=rest[j];
 vec3 Y=vec3(a.y,b.y,c.y),Q=vec3(d.y,e.y,f.y),E=vec3(d.w,e.w,f.w);float h=length(Y)/.293,s=1.036-p.y;const float R=.085;
 vec3 U=normalize(Y),F=normalize(Q),C,T;float t=clamp((s+R)/(2.*R),0.,1.);
 if(s<=-R)C=E+U*s*h;else if(s>=R)C=E+F*s*h;else C=E+h*R*(t*t*F-(1.-t)*(1.-t)*U);
 T=normalize(mix(U,F,t));vec3 L=mix(normalize(vec3(a.x,b.x,c.x)),normalize(vec3(d.x,e.x,f.x)),t);L=normalize(L-T*dot(L,T));vec3 Z=cross(T,L);
 P+=w*(C+h*(L*((p.x-o.x)*iA.y)+Z*(p.z-o.z)));N+=w*(L*n.x+Z*n.z-T*n.y);}
// Long41. Use posed landmarks in the very same bones texture as the body.
// Everything below is relative to the pelvis in metres, never screen space.
vec3 anchor41(int joint){
 int k=joint*3,r=int(iA.x+.5);
 return vec3(texelFetch(bones,ivec2(k,r),0).w,texelFetch(bones,ivec2(k+1,r),0).w,texelFetch(bones,ivec2(k+2,r),0).w);
}
vec3 unit41(vec3 a){return a*inversesqrt(max(.0000001,dot(a,a)));}
void follow41(int part,vec3 q,vec3 normal,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);
 vec4 ax=texelFetch(bones,ivec2(0,r),0),ay=texelFetch(bones,ivec2(1,r),0),az=texelFetch(bones,ivec2(2,r),0);
 vec3 o=vec3(ax.w,ay.w,az.w);
 vec3 f=vec3(ax.z,ay.z,az.z);
 float h=length(f); if(h<.05)return;
 vec3 U=vec3(0.,1.,0.),X=unit41(vec3(f.z,0.,-f.x)),Z=cross(X,U);
 mat3 world=mat3(X,U,Z);
 vec3 before=(P-o)*world/h,local=before,n=unit41(N)*world;
 float sit=smoothstep(.025,.975,iA.z),width=iA.y;
 if(part==1||part==2||part==8){
   // A soft across-body blend keeps the centre line joined even at full stride.
   bool coat=part!=1;
   float side=smoothstep(-.088,.088,q.x),around=smoothstep(-.091,.091,q.z);
   float depth=.925-q.y;
   vec3 kR=(anchor41(4)-o)*world/h,kL=(anchor41(7)-o)*world/h;
   vec3 aR=(anchor41(5)-o)*world/h,aL=(anchor41(8)-o)*world/h;
   vec3 knee=mix(kR,kL,side),ankle=mix(aR,aL,side);
   float low=clamp((depth-.432)/.493,0.,1.);
   float left=mix(kR.z,aR.z,low),right=mix(kL.z,aL.z,low);
   float envelope=mix(min(left,right),max(left,right),around);
   float sail=mix(mix(left,right,side),envelope,1.-smoothstep(.022,.143,abs(q.x)));
   float x=q.x*width,drift=clamp(mix(knee.x,ankle.x,low)-mix(-.086,.086,side)*width,-.09,.09);
   float span=smoothstep(.018,.41,depth);
   float fan=abs(left-right)*span;
   vec3 walk=vec3(x+drift*span+clamp(x*8.,-1.,1.)*.046*fan,
     -depth+min(.10,fan*.096)*(.56+.44*around),
     q.z+mix(0.,sail,clamp(depth/.432,0.,1.))+.020*fan*(around-.6));
   // Move the fabric with the thighs, then roll the cross-section into
   // a downward curtain around the knees. A rim on the underside clears the seat.
   float bend=clamp(knee.z,.27,.463);
   // On knee-length shells the front starts at the waist, ahead of the hip.
   // Feed this allowance round the knee without extending the standing hem.
   float ease=part==8?.123*smoothstep(.022,.32,depth)*(.79+.21*around):0.;
   float d=max(0.,depth)+ease+.027*around*smoothstep(.02,.235,depth);
   float backTurn=.082*(1.-smoothstep(-.091,.003,q.z));
   float turn=smoothstep(bend-.100-backTurn,bend+.068-backTurn,d);
   float s=clamp(d/bend,0.,1.);
   float hLap=clamp(q.z*(coat?1.06:1.02),-.068,coat?.155:.139);
   float ridge=smoothstep(.035,.12,q.z)*(.014+.005*cos(q.x*46.));
   float seatFloor=coat?-.060:-.063;
   float surface=max(seatFloor,knee.y*s+hLap+ridge);
   float drop=max(0.,d-bend);
   float shin=clamp(drop/.472,0.,1.);
   float apron=mix(knee.z,ankle.z,shin*.60);
   // Clear the back of the calf and never press the inside panel into the seat rim.
   float target=max(.312,apron+clamp(q.z,-.096,.151));
   vec3 lap=vec3(x*(1.+.056*span)+drift*.56*span,
     mix(surface,knee.y-(d-bend)-backTurn*(1.-smoothstep(bend-.015,bend+.128,d)),turn),
     mix(d,target,turn));
   lap.y=max(lap.y,mix(seatFloor,-.590,smoothstep(.289,.320,lap.z)));
   // A back seam can span a long triangle between waist and knee. Hold
   // the inner fold up until BOTH ends have reached the front of the seat.
   float release=max(smoothstep(-.118,-.025,q.z),smoothstep(.394,.478,d));
   lap.y=max(lap.y,mix(seatFloor,-.590,release));
   if(depth<.15){
     float t=smoothstep(-.002,.146,depth);
     lap=mix(vec3(x,-depth,q.z),lap,t);
     lap.y=max(lap.y,seatFloor);
   }
   vec3 normalLap=vec3(normal.x,mix(normal.z,normal.y,turn),mix(-normal.y,normal.z,turn));
   float weight=smoothstep(-.052,.085,depth);
   local=mix(before,mix(walk,lap,sit),weight);
   n=unit41(mix(n,mix(normal,normalLap,sit),weight));
 }
 else if(part==5){
   // Keep only the hanging locks outside the coat. Root, fringe, face and crown stay rigid.
   float tip=1.-smoothstep(1.342,1.515,q.y);
   if(tip>0.){
     vec3 neck=(anchor41(2)-o)*world/h;
     float t=clamp(local.y/.517,0.,1.);
     float centre=neck.z*t;
     float along=local.x-neck.x*t;
     float back=1.-smoothstep(-.045,.025,q.z);
     float band=1.-smoothstep(.095,.176,abs(along));
     float d=.107+.041*smoothstep(.247,.53,local.y);
     float rear=centre-d+.34*abs(along)-.18*abs(q.z);
     float clearBack=mix(-.203,-.161,sit);
     float z=back>.5?max(clearBack,min(local.z,rear)):max(local.z,centre+.105-.22*abs(along));
     local.z=mix(local.z,z,tip*band);
   }
 }else if(part==4){
   // A two-strap bag rides round the outside shoulder before settling on the lap.
   // Rotate the pack as one, taking in the slack in its two fabric straps.
   float t=smoothstep(.035,.935,sit),ang=3.14159265*t;
   float ca=cos(ang),sa=sin(ang);
   float strap=smoothstep(-.161,-.067,q.z);
   vec3 rel=vec3(q.x*width,q.y-1.141,q.z+.196);
   rel.z-=t*strap*max(0.,rel.z-.086);
   rel.y*=1.-t*.23*strap;
   vec3 base=vec3(sa*.389,.22+.098*t+.14*sa,-ca*mix(.218,.296,t));
   vec3 rotated=vec3(ca*rel.x-sa*rel.z,rel.y,sa*rel.x+ca*rel.z);
   vec3 worn=before;
   worn.z-=.026*(1.-strap);
   local=mix(worn,base+rotated,smoothstep(.0,.25,t));
   n=vec3(ca*n.x-sa*n.z,n.y,sa*n.x+ca*n.z);
 }else if(part==3){
   // Side tote. Let its strap move continuously from the shoulder.
   float slack=1.-smoothstep(.963,1.365,q.y);
   local.x+=slack*(.029+sit*.043);
   local.z+=slack*.202*sit;
   local.z=max(local.z,-.152);
 }else if(part==6){
   // Front satchel: lift the pouch, leaving its strap on the shoulder.
   float pouch=smoothstep(.035,.127,q.z)*(1.-smoothstep(1.15,1.325,q.y));
   local.z+=pouch*(.019+.088*sit);
   local.y+=pouch*sit*max(0.,.134-(q.y-.925))*.92;
   local.z=max(local.z,-.153);
 }else if(part==7){
   // Keep the rigid handle attached at the outside of the carrying hand.
   vec3 hand=(anchor41(14)-o)*world/h;
   // 손잡이는 늘 손에. 전에는 몸 가운데에서 28.5 cm 밖으로 밀어 두어, 팔을 몸 옆에 붙인 뒤로(12/26) 가방만 손에서 10~20 cm 떨어져 떠 다녔음(3·5층, 바깥, 12/28). 앉으면 의자 밖으로
   vec3 hang=vec3(hand.x,hand.y-.055,hand.z);
   hang.x=mix(hang.x,max(hang.x,.299),sit);
   hang.z=max(hang.z,.081*sit);
   local=hang+q-vec3(.142,.712,.004);
   n=normal;
 }
 P=o+world*local*h;
 N=world*n;
}
void main(){
 float RR=iR;
 #ifdef PACK
 RR=texelFetch(rowT,ivec2(int(aS+.5),int(iR+.5)),0).x;if(RR<-.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 {int r=int(RR+.5);iA=texelFetch(per,ivec2(0,r),0);iE=texelFetch(per,ivec2(1,r),0);iT=texelFetch(per,ivec2(2,r),0);iB=texelFetch(per,ivec2(3,r),0);iS=texelFetch(per,ivec2(4,r),0);iH=texelFetch(per,ivec2(5,r),0);}
 vec3 p=aP*(32767./16000.),n=unoct(aN.xy),d=aD*(32767./16000.);
 int cls=int(aN.w*255.+.5);
 // Wardrobe uses the unused high nibble only on flexible pieces. The other
 // four bits keep the original skinning and sitting blend of the artist.
 int panel41=cls/16;cls-=16*panel41;
 vec3 q41=p;
 int zone41=(int(aC.a*255.+.5)%128)/10;
 if(panel41==0){
   if(cls==7)panel41=1;
   if(zone41==2&&int(aJ.x+.5)==2&&q41.y<1.515&&q41.z<-.023)panel41=5;
   if((zone41==3||zone41==4)&&cls==1&&q41.y<.966&&abs(q41.x)<.26)panel41=2;
 }
 #ifdef SEAM38
 // The inverted ink shell has a 54/255 expansion tag and an unlit, high-bit
 // colour. All three vertices share the tag. Keep the underlying cloth intact.
 if((cls==1||cls==2||cls==3)&&aN.z>.20&&aC.a>.5&&aM.z<.001){
  gl_Position=vec4(2.,2.,2.,1.);return;
 }
 #endif
 float k=cls==1?iA.z:cls==4?iE.z:cls==5?iE.w:0.;
 bool tri=cls==6;if(tri){cls=4;k=iE.z;vec2 q=floor(aT*65535.+.5);float a=floor(q.x/1024.),b=floor(q.y/1024.);d=mix(d*k,(vec3(q-vec2(a,b)*1024.,a+b*64.)/1023.-.5)*.2,iH.w);k=1.;} // 오른손: 쥔 모양 ↔ 엄지·검지로 집은 모양
 p+=d*k;
 vec2 flat41=p.xz;
 // Coat hem only. Apply the seated bend gradually under the lap.
 // 웃옷(30)·겉옷(40)만. 바지(50)에도 걸려 앉으면 정강이가 0.155 m 앞으로 밀려 허벅지가 1.4배 길어 보였음(광수 12/27 22:00 15층 벤치)
 q41.xz+=p.xz-flat41;
 if(cls==1&&iA.z>0.&&(zone41==3||zone41==4)){
  float bend=smoothstep(.02,.88,clamp(iA.z,0.,1.));
  float hem=(1.-smoothstep(.62,.875,p.y))*smoothstep(.24,.41,p.y)*bend;
  float front=smoothstep(-.08,.02,p.z);
  float lap=hem*front;
  float drop=max(0.,.665-p.y);
  p.y+=hem*(.032+.070*front)+lap*drop*.46;
  p.z+=hem*(.012+.043*front)+lap*drop*.38;
 }
 if(cls>=2){ // 아래팔이 도는 만큼 소매와 손을 비틂(손바닥 방향)
  bool R=cls==2||cls==4;float t=(R?iA.w:iB.w)*(1.-smoothstep(.80,1.02,aP.y*2.0479));if(cls<4)t=clamp(t,-1.2,1.2);
  if(abs(t)>.001){float s=sin(t),c=cos(t),ox=(R?-.169:.169);vec2 q=vec2((p.x-ox)*iA.y,p.z+.004);q=vec2(q.x*c+q.y*s,q.y*c-q.x*s);p.x=ox+q.x/iA.y;p.z=q.y-.004;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}}
 vec3 P=vec3(0.),N=vec3(0.);
 if(cls==2||cls==3){arm(cls==2?9:12,p,n,aW.y,P,N);if(aW.x>0.)bone(int(aJ.x+.5),p,n,aW.x,P,N);}else{
 bone(int(aJ.x+.5),p,n,aW.x,P,N);
 if(aW.y>0.)bone(int(aJ.y+.5),p,n,aW.y,P,N);
 if(aW.z>0.)bone(int(aJ.z+.5),p,n,aW.z,P,N);
 if(aW.w>0.)bone(int(aJ.w+.5),p,n,aW.w,P,N);}
 // 38A3, 동14. The sitting morph has already been skinned. Resolve just
 // the lap panel against the current hip-to-knee axes in world space.
 #ifdef LAP38
 vec3 rest38=aP*(32767./16000.);
 if(cls==1&&iA.z>.0001&&rest38.y>.280&&rest38.y<.96&&rest38.z>.012){
  int row38=int(iA.x+.5);
  vec3 origin38,axis38,width38;
  float side38=clamp((rest38.x+.086)/.172,0.,1.);
  for(int h38=0;h38<3;h38++){
   vec4 lHip=texelFetch(bones,ivec2(9+h38,row38),0);
   vec4 rHip=texelFetch(bones,ivec2(18+h38,row38),0);
   vec4 track38=mix(lHip,rHip,side38);
   width38[h38]=rHip.w-lHip.w;
   origin38[h38]=track38.w;axis38[h38]=track38.y;
  }
  float l38=max(1.e-6,dot(axis38,axis38));
  float t38=clamp(dot(P-origin38,axis38)/l38,0.,1.);
  vec3 offset38=P-origin38-t38*axis38;
  float d38=max(.00001,length(offset38));
  float radius38=(.096-.019*t38)*sqrt(l38)/.432;
  if(d38<radius38){
   vec3 up38=cross(axis38,width38);
   up38*=inversesqrt(max(1.e-9,dot(up38,up38)));
   float bias38=.042*smoothstep(.035,.095,rest38.z)*(1.-smoothstep(.13,.195,abs(rest38.x)))
              *smoothstep(.35,.68,rest38.y)*(1.-smoothstep(.25,1.,d38/radius38));
   vec3 ray38=offset38+up38*bias38;
   P+=(ray38*(radius38/max(.00001,length(ray38)))-offset38)*smoothstep(0.,.10,iA.z);
  }
 }
 #endif
 if((panel41>2&&panel41<=7)||(panel41>0&&q41.y<.977))
   follow41(panel41,q41,n,P,N);
 N=N*inversesqrt(max(1.e-8,dot(N,N)));
 float shoulder=(cls==2||cls==3)?smoothstep(.82,1.26,p.y):0.;
 P+=N*(aN.z*255./60.*.001+((cls==2||cls==3)?.00065:0.)+.00044*shoulder);
 vN=N;vX=P;vM=aM;
 vec3 c=pow(aC.rgb,vec3(2.2))*1.3;int z=int(aC.a*255.+.5);if(z>127)z-=128;int zone=z/10;
 if(iT.w>.5&&zone>0&&zone<6){vec3 to=zone==1?iS.rgb:zone==2?iH.rgb:zone==3||zone==4?iT.rgb:iB.rgb;vec3 f=REF(zone);float lum=dot(c,vec3(.3,.55,.15))/max(.004,dot(f,vec3(.3,.55,.15)));c=to*clamp(lum,.25,1.7);}
 if(iT.w>.5&&zone==8)c*=mix(vec3(1.),clamp(iS.rgb/REF(1),vec3(.35),vec3(1.4)),.85);
 vC=c;vT=vec3(tri?vec2(.003):aT,float(z-zone*10));
 #ifdef PACK
 vT.xy=(vec2(mod(aS,grid.x),floor(aS/grid.x))+clamp(vT.xy,.0025,.9975))/grid;
 #endif

 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
 const L=(h,i,x,y,z)=>{const c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4*1),l=Math.hypot(x,y,z);return {c:'vec3('+c.map(v=>(v*i).toFixed(4))+')',d:'vec3('+[x/l,y/l,z/l].map(v=>v.toFixed(4))+')'}}
 const l1=L(0xfff9f1,.60,-2350,3840,2450),l2=L(0xf4f4ff,.24,2800,1845,2065),l3=L(0xffead7,.50,1323,2560,-1920),sk=L(0xfff9f4,.66,0,1,0).c,gr=L(0xf9ecdf,.60,0,1,0).c
 const FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
void main(){
 vec4 t=texture2D(map,vT.xy);if(vT.z>.5&&t.a<.3)discard;
 vec3 al=vC*pow(t.rgb,vec3(2.2)),N=normalize(vN);
 #ifdef TWO
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 li=mix(${gr},${sk},.5+.5*N.y)+${l1.c}*max(0.,dot(N,${l1.d}))+${l2.c}*max(0.,dot(N,${l2.d}))+${l3.c}*max(0.,dot(N,${l3.d}));
 vec3 c=al*(vM.z*li+vM.w);
 #ifdef NEAR
 vec3 V=normalize(cameraPosition-vX),hv=V+${l1.d};
 vec3 h=hv*inversesqrt(max(1.e-7,dot(hv,hv)));float r=max(.2,vM.x),e=2./(r*r*r*r);
 c+=vM.z*mix(vec3(.04),al,vM.y)*${l1.c}*(e+2.)*.125*pow(clamp(dot(N,h),0.,1.),max(.001,e))*max(0.,dot(N,${l1.d}));
 #endif
 gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`
 // 물건(쟁반·컵·카드·그릇·쇼핑백·바닥 그림자)은 엔진 모양을 그대로 빌림
 const raw=rawBody(T),part=raw.attributes.part,ix=raw.index.array,keep=new Set([13,14,16,22]),pi=[],pg=[]
 for(const gi of [0,1,2]){const g=raw.groups[gi],a=pi.length;for(let i=g.start;i<g.start+g.count;i+=3)if(keep.has(part.getX(ix[i])))pi.push(ix[i],ix[i+1],ix[i+2]);pg.push([a,pi.length-a])}
 // 숟가락·쇼핑백 끈·휴대폰(카드)은 새로 만든 모양. 자리는 엔진 관절 18·16에 그대로 탐
 const xt={position:[],normal:[],part:[]},pt=(p,n,id,s=0,t=0)=>{xt.position.push(...p);const l=Math.hypot(...n)||1;xt.normal.push(n[0]/l,n[1]/l,n[2]/l);xt.part.push(id,s,t,0);return raw.attributes.position.count+xt.position.length/3-1}
 const net=(R,flip,closed,out)=>{for(let i=1;i<R.length;i++)for(let k=0;k<R[0].length-(closed?0:1);k++){const n=R[0].length,a=R[i-1][k],b=R[i-1][(k+1)%n],c=R[i][k],d=R[i][(k+1)%n];out.push(...(flip?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}}
 function spoon(out,n,m){const P=(u,v,o)=>{const q=u*u,w=.0195*(1+.10*Math.cos(v)),z=.0285;return [w*u*sin(v),-.0068*(1-q)-(o?.0014*(1-.6*q):0)+.0010*u*u*max(0,Math.cos(v)),z*u*Math.cos(v)]}
  for(const o of [0,1]){const R=[];for(let i=0;i<=m;i++){const r=[],u=max(.02,i/m);for(let k=0;k<n;k++){const v=k/n*2*Math.PI;r.push(pt(P(u,v,o),o?[-u*sin(v)*.8,-1,-u*Math.cos(v)*.6].map(x=>x*1).map((x,i)=>i===1?x:-x):[-u*sin(v)*.75,1,-u*Math.cos(v)*.5],23))}R.push(r)}net(R,!!o,true,out)}
  const R=[];for(const [z,w,y] of [[-.026,.0052,-.0004],[-.040,.0032,.0022],[-.075,.0030,.0052],[-.120,.0044,.0060],[-.158,.0060,.0040],[-.166,.0036,.0034]])R.push([[-w,.0009,-.5,1],[w,.0009,.5,1],[w,-.0011,.5,-1],[-w,-.0011,-.5,-1]].map(([x,h,a,b])=>pt([x,y+h,z],[a,b,0],23)));net(R,true,true,out);out.push(R[5][0],R[5][1],R[5][2],R[5][0],R[5][2],R[5][3])}
 function cord(out,n){for(const s of [-1,1]){const C=[[-.080,-.100,.050],[-.074,-.055,.034],[-.062,-.020,.017],[-.046,-.004,.007],[0,0,.0035],[.046,-.004,.007],[.062,-.020,.017],[.074,-.055,.034],[.080,-.100,.050]],R=[]
  C.forEach((c,i)=>{const a=C[max(0,i-1)],b=C[min(8,i+1)],t=[b[0]-a[0],b[1]-a[1],s*(b[2]-a[2])],l=Math.hypot(...t),u=[-t[1]/l,t[0]/l,0],q=Math.hypot(u[0],u[1]);u[0]/=q;u[1]/=q;const v=[(t[1]*u[2]-t[2]*u[1])/l,(t[2]*u[0]-t[0]*u[2])/l,(t[0]*u[1]-t[1]*u[0])/l],r=[];for(let k=0;k<n;k++){const g=k/n*2*Math.PI,x=[0,1,2].map(e=>u[e]*Math.cos(g)+v[e]*sin(g));r.push(pt([c[0]+x[0]*.0034,c[1]+x[1]*.0034,s*c[2]+x[2]*.0034],x,21,s))}R.push(r)});net(R,false,true,out)}}
 function slab(out){const w=.027,h=.043,c=.004,O=[[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h]],A=O.map(p=>pt([p[0],.0006,p[1]],[0,1,0],15)),B=O.map(p=>pt([p[0],-.0006,p[1]],[0,-1,0],15)),D2=O.map(p=>pt([p[0],.0006,p[1]],[p[0],0,p[1]],15)),E2=O.map(p=>pt([p[0],-.0006,p[1]],[p[0],0,p[1]],15))
  for(let k=1;k<7;k++){out.push(A[0],A[k+1],A[k],B[0],B[k],B[k+1])}net([D2,E2],true,true,out);const Q=[[-.0245,-.0395],[-.0245,.0395],[.0245,.0395],[.0245,-.0395]].map(p=>pt([p[0],.0009,p[1]],[0,1,0],15,0,1));out.push(Q[0],Q[1],Q[2],Q[0],Q[2],Q[3])}
 function base(out,n){const c=pt([0,.0015,0],[0,-1,0],14),q=[];for(let k=0;k<n;k++)q.push(pt([.03*sin(k/n*2*Math.PI),.0015,.03*Math.cos(k/n*2*Math.PI)],[0,-1,0],14));for(let k=0;k<n;k++)out.push(c,q[(k+1)%n],q[k])} // 엔진 컵은 바닥이 뚫려 있음
 {const add=[[],[],[]];base(add[0],10);base(add[1],5);spoon(add[0],14,4);cord(add[0],6);slab(add[0]);spoon(add[1],8,2);cord(add[1],3);slab(add[1]);const all=[],g2=[];pg.forEach(([a,n],i)=>{const st=all.length;for(let k=a;k<a+n;k++)all.push(pi[k]);for(const k of add[i])all.push(k);g2.push([st,all.length-st])});pi.length=0;for(const k of all)pi.push(k);g2.forEach((g,i)=>pg[i]=g)
  for(const k in xt){const o=raw.attributes[k],a=new Float32Array(o.array.length+xt[k].length);a.set(o.array);a.set(xt[k],o.array.length);raw.setAttribute(k,new T.BufferAttribute(a,o.itemSize))}}
 raw.setIndex(pi);raw.clearGroups();pg.forEach(([a,n],i)=>raw.addGroup(a,n,i))
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const pv=vertexPerson.replace('uniform vec4 wardrobe[200];','uniform highp sampler2D ward;').replace('/40.)','/'+W+'.)').replace('int i=int(row+.5)*5;','int i=int(row+.5);').replace(/wardrobe\[i(?:\+(\d))?\]/g,(m,k)=>'texelFetch(ward,ivec2('+(k||0)+',i),0)')
 const sw=(s,a,b)=>{if(!s.includes(a))console.warn('staff6: 엔진 셰이더가 바뀜',a);return s.replace(a,b)}
 const own6=code=>[['(id==15.&&prop!=3.&&prop!=6.)','(id==15.&&prop!=3.)'],['id==23.||(id==15.&&prop==6.)','id==23.'],['p.xz*=vec2(1.38,1.72);','p*=vec3(1.38,7.,1.72);'],['(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57)','part.z>.5?vec3(.66,.78,.88)']].reduce((s,[a,b])=>sw(s,a,b),code)
 const pm=[0,1,2].map(i=>{const m=old.mesh.material[i].clone();m.vertexShader=pv;m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,ward:{value:ward},block:{value:0}};m.vertexShader=own6(m.vertexShader);return m})
 const props=new T.InstancedMesh(raw,pm,W),pc=[0,0,0];props.frustumCulled=false;props.name='props';props.onBeforeRender=(r,s,c,g,m,q)=>{props.count=pc[q.materialIndex]};group.add(props)
 const M={},far6=[null,null,null,{n:0,parts:[]},{n:0,parts:[]}],IDS=Object.keys(D.models).filter(i=>!cfg.only||cfg.only.includes(i));let ready=false,ease=1
 const inflate=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r}
 const un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
 let bytes=0
 // three의 그리기 한 번을 '몸마다 몇 명씩'으로 바꿔치기. 세모·그리기 수도 실제 값으로 맞춤
 const multi6=(()=>{try{return !!document.createElement('canvas').getContext('webgl2').getExtension('WEBGL_multi_draw')}catch(e){return false}})()
 function pack6(F,K){let gl=null,ext=null;const o=new Int32Array(F.S),c=new Int32Array(F.S),m=new Int32Array(F.S)
  F.mesh.onBeforeRender=rr=>{if(gl!==rr.getContext()){gl=rr.getContext();ext=cfg.multi===false?null:gl.getExtension('WEBGL_multi_draw')}
   gl.drawElementsInstanced=(mode,n,type)=>{let k=0;for(let i=0;i<F.S;i++)if(F.num[i]){o[k]=F.off[i];c[k]=F.cnt[i];m[k++]=F.num[i]}
    if(ext)ext.multiDrawElementsInstancedWEBGL(mode,c,0,type,o,0,m,0,k);else for(let i=0;i<k;i++)WebGL2RenderingContext.prototype.drawElementsInstanced.call(gl,mode,c[i],type,o[i],m[i]);F.calls=ext?1:k}}
  F.mesh.onAfterRender=rr=>{delete gl.drawElementsInstanced;rr.info.render.triangles+=F.tris-K/3;rr.info.render.calls+=F.calls-1}
  F.many=()=>cfg.multi!==false&&multi6}
 const mk=(u,two,l,pack,id)=>{const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:two?T.DoubleSide:T.FrontSide,defines:{...(two?{TWO:1}:{}),...(l<3?{NEAR:1}:{}),...(pack?{PACK:1}:{})},toneMapped:false});globalThis.ANS_CLOTH40?.native(m,id);return m}
 far6.canvas=document.createElement('canvas');far6.canvas.width=6*cfg.far;far6.canvas.height=Math.ceil(IDS.length/6)*cfg.far;far6.cv=far6.canvas.getContext('2d');far6.cv.imageSmoothingQuality='high';far6.ref=new Float32Array(IDS.length*32)
 function picture(im){let img=im;if(cfg.tex<im.width){img=document.createElement('canvas');img.width=img.height=cfg.tex;const g=img.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,cfg.tex,cfg.tex)}const map=new T.Texture(img);map.flipY=false;map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;bytes+=img.width*img.height*5.33;map.b6=img.width*img.height*5.33;return map}
 async function build(id,lods,base,bin){const u=M[id].u;let near0=null
   for(let i=0;i<lods.length;i++){const l=i+base,s=lods[i],B={};for(const k in s.b)B[k]=await inflate(bin.subarray(s.b[k][0],s.b[k][0]+s.b[k][1]))
    const n=B.I.length/3,I=s.nv>65535?new Uint32Array(n):new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const z=B.I[i]|B.I[i+n]<<8|B.I[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
    const A=s.ref===0?near0:{aP:[un16(B.P,3),3,true],aD:[un16(B.D,3),3,true],aT:[new Uint16Array(un16(B.UV,2).buffer),2,true],aJ:[un8(B.J,4),4,false],aW:[un8(B.W,4),4,true],aN:[un8(B.N,4),4,true],aC:[un8(B.C,4),4,true],aM:[un8(B.MT,4),4,true]}
    // Original people-near skirts use class 1, just like trousers. Mark only
    // their lower fabric, never the actor's legs. Ref LODs reuse the same bytes.
    if(s.ref!==0){
     const skirt41=id==='guest_03'||id==='guest_05'||id==='guest_11'
     const knee41=id==='guest_07'||id==='guest_14'
     if(skirt41||knee41){
      const skin=A.aN[0],colour=A.aC[0],pos=A.aP[0],region=skirt41?5:4,flag=skirt41?16:128
      for(let v=0;v<s.nv;v++){
       const b=v*4+3
       if(skin[b]===1&&pos[3*v+1]<15632&&Math.floor((colour[b]%128)/10)===region)skin[b]|=flag
      }
     }
    }
    const t={n:0,tri:(s.front+s.dbl)/3};M[id].tiers[l]=t
    if(l>2){far6[l].parts.push({A,I,Q:M[id].Q,nv:s.nv});continue} // 먼 단계는 모아서 한 덩어리로
    const g=new T.InstancedBufferGeometry;let b6=I.byteLength;g.setIndex(new T.BufferAttribute(I,1))
    for(const k in A){if(!A[k].gpu){A[k].gpu=new T.BufferAttribute(...A[k]);b6+=A[k][0].byteLength}g.setAttribute(k,A[k].gpu)}if(l===0)near0=A
    g.setAttribute('position',g.attributes.aP);const inst=new T.InstancedBufferAttribute(new Float32Array(W),1);inst.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',inst)
    const mats=[];if(s.front){g.addGroup(0,s.front,0);mats.push(mk(u,false,l,false,id))}g.addGroup(s.front,s.dbl,mats.length);mats.push(mk(u,true,l,false,id))
    const mesh=new T.Mesh(g,mats);mesh.frustumCulled=false;mesh.visible=false;mesh.name=id+l;group.add(mesh);bytes+=b6
    Object.assign(t,{mesh,g,inst,calls:mats.length,b6})}}
 // 가까운 몸(0·1단계와 큰 그림)은 그 사람이 크게 보일 때 하나씩 받음. 오기 전이나 못 받으면 중간 몸으로 계속 그림
 const script6=id=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=(cfg.nearBase||'near/')+'people-near-'+id+'.js';e.onload=ok;e.onerror=()=>no(Error('못 받음 '+id));document.head.append(e)})
 let queue6=Promise.resolve(),clock6=0
 function want6(id,time){const m=M[id];m.use=time;if(m.near===2)return true;if(m.near===1||m.retry>time)return false;m.near=1
  queue6=queue6.then(async()=>{try{if(!window.STAFF6_NEAR?.[id])await (cfg.near||globalThis.People6Kit?.nearBody||script6)(id);const N=window.STAFF6_NEAR&&window.STAFF6_NEAR[id];if(!N)throw Error('빈 자료 '+id);const im=new Image;im.src=N.atlas;await im.decode();const map=picture(im),old=m.u.map.value;await build(id,N.lods,0,Uint8Array.from(atob(N.bin),c=>c.charCodeAt(0)));delete window.STAFF6_NEAR[id];m.small=old;m.u.map.value=map;m.near=2;batch.bytes=bytes;tidy6()}catch(e){m.near=0;m.retry=clock6+30;console.info('가까운 몸을 못 받아 중간 몸으로 그림',id)}})
  return false}
 // 가까운 몸을 너무 많이 쥐고 있지 않게: 오래 안 쓴 것부터 버림(다시 필요하면 다시 받음)
 function tidy6(){if(globalThis.Audit36?.on)return;const L=IDS.filter(i=>M[i].base&&M[i].near===2&&!M[i].tiers[0].n&&!M[i].tiers[1].n).sort((a,b)=>M[a].use-M[b].use);let n=IDS.filter(i=>M[i].base&&M[i].near===2).length;while(n>cfg.keep&&L.length){const m=M[L.shift()];if(clock6-m.use<10)break;for(const l of [0,1]){const t=m.tiers[l];group.remove(t.mesh);t.g.dispose();t.mesh.material.forEach(x=>x.dispose());bytes-=t.b6;m.tiers[l]={n:0,tri:12000,calls:0}}bytes-=m.u.map.value.b6;m.u.map.value.dispose();m.u.map.value=m.small;m.near=0;n--}batch.bytes=bytes}
 const loaded=(async()=>{const bin=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))
  for(const id of IDS){const src=D.models[id],im=new Image;im.src=src.atlas;await im.decode();const u={bones,rest,per:{value:perT},map:{value:picture(im)},ref:{value:src.ref.map(c=>new T.Vector3(...c))}},Q=IDS.indexOf(id),base=src.base||0
   M[id]={W0:src.W0,wide:src.wide||0,slim:src.slim||0,Q,u,base,near:base?0:2,tiers:Array.from({length:base},()=>({n:0,tri:12000,calls:0}))}
   far6.cv.drawImage(im,Q%6*cfg.far,floor(Q/6)*cfg.far,cfg.far,cfg.far);for(let z=0;z<8;z++)far6.ref.set([...src.ref[z],1],(Q*8+z)*4)
   await build(id,src.lods,base,bin)}
  // 먼 단계(110픽셀 아래): 모든 몸을 한 덩어리로 두고 한 번에 그림(WEBGL_multi_draw). 없는 폰은 같은 상태에서 몸마다 나눠 그림
  {const S=IDS.length,map=new T.CanvasTexture(far6.canvas);map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter;bytes+=far6.canvas.width*far6.canvas.height*4;const refT=floatMap(T,far6.ref,8,S)
   for(const l of [3,4]){const F=far6[l],N=F.parts.reduce((n,p)=>n+p.nv,0),K=F.parts.reduce((n,p)=>n+p.I.length,0),I=N>65535?new Uint32Array(K):new Uint16Array(K),g=new T.InstancedBufferGeometry,slot=new Uint8Array(N);let v=0,q=0;F.off=new Int32Array(S);F.cnt=new Int32Array(S);F.num=new Int32Array(S)
    for(const p of F.parts){for(let i=0;i<p.I.length;i++)I[q+i]=p.I[i]+v;slot.fill(p.Q,v,v+p.nv);p.at=v;F.off[p.Q]=q*I.BYTES_PER_ELEMENT;F.cnt[p.Q]=p.I.length;v+=p.nv;q+=p.I.length}
    for(const k in F.parts[0].A){const [a0,c,nm]=F.parts[0].A[k],a=new a0.constructor(N*c);for(const p of F.parts)a.set(p.A[k][0],p.at*c);g.setAttribute(k,new T.BufferAttribute(a,c,nm));bytes+=a.byteLength}
    g.setIndex(new T.BufferAttribute(I,1));g.setAttribute('aS',new T.BufferAttribute(slot,1));g.setAttribute('position',g.attributes.aP);g.setAttribute('iR',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1));bytes+=I.byteLength+N
    F.S=S;F.H=min(W,160);F.rows=new Float32Array(S*F.H*4).fill(-1);F.rowT=floatMap(T,F.rows,S,F.H);F.used=F.H
    F.g=g;F.mesh=new T.Mesh(g,mk({bones,rest,per:{value:perT},map:{value:map},ref:{value:Array.from({length:8},()=>new T.Vector3)},rowT:{value:F.rowT},refT:{value:refT},grid:{value:new T.Vector2(6,far6.canvas.height/cfg.far)}},true,l,true));F.mesh.frustumCulled=false;F.mesh.visible=false;F.mesh.name='far'+l;group.add(F.mesh);F.parts=null;g.instanceCount=1;pack6(F,K)}}
  if(globalThis.Audit36?.on&&typeof document!=='undefined'&&document.head){
   for(const id of IDS)if(M[id].base)want6(id,0)
   await queue6
  }
  ready=true;batch.bytes=bytes})()
 // 누구에게 어떤 몸: 직원 = 매장별, 손님 = 옷 색을 바꾼 몸 (cfg.pick으로 바꿀 수 있음)
 const JOB={판매:'brand',안내:'desk',보안:'security',미화:'clean',시설:'tech',발렛:'valet',주차:'parking',조리:'cook',매점:'cinema',사무:'office'} // a.work6='보안'처럼 적으면 그 옷
 const STAFF=cfg.staff||[['cook'],['cinema'],['brand','desk','office']],has=IDS.filter(i=>D.models[i].sex),gs=x=>has.filter(i=>D.models[i].sex===x),F=gs('F').length?gs('F'):IDS,G=gs('M').length?gs('M'):IDS
 function model(a){if(window.STAFF_FORCE&&a.body6!==window.STAFF_FORCE||a.body6&&a.work6!==a.work7)a.body6=a.wear6=a.paint6=null;if(a.body6)return a.body6;a.work7=a.work6;let id=window.STAFF_FORCE||JOB[a.work6]||(D.models[a.work6]?a.work6:null)||cfg.pick&&cfg.pick(a);if(!id&&a.role!=='guest'){const L=STAFF[(a.look[6]||1)-1];id=L[a.id%L.length]}
  if(!id){const L=a.stature+.05*Math.sin(a.seed*9)>1?G:F;id=L[floor(a.seed*7.3)%L.length]}
  if(!M[id])id=IDS[0];a.build=M[id].W0*(1+(a.build-1)*.35);
  // 키: 몸(나이·성별)마다 평균 키 ±3%. 보폭은 엔진과 같은 식으로 맞춤
  const h=D.models[id].h;if(h&&cfg.height!==false&&!window.STAFF_FORCE){const old=a.stature,q=h/170*(1+cfg.height*(2*hash(a,31)-1));a.stature=q;const k=(old/q)**.42*(D.models[id].leg?D.models[id].leg[2]/.925:1);a.stride*=k;if(a.stride6)a.stride6*=k}
  return a.body6=id}
 const lin=(a,o,s,k)=>{for(let i=0;i<3;i++)a[o+i]=s[k+i]**2.2}
 // 손님 옷 색: 한국 겨울 차림. 검정·남색·베이지·회색 80%, 포인트 20%. 살·머리는 한국 사람 범위
 const HEX=a=>a.map(h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)),
  TOPS=HEX([0x232326,0x2b2c30,0x1f2a3f,0x28354d,0x8f8d89,0x63646a,0xb9aa94,0xd3c7b3,0xe6dfd2,0x7b6a58]),POP=HEX([0x6d2f35,0x8a5a3c,0x5f7690,0xb08a96,0xa98544,0x59616f,0x7a4a50,0x3f5a4b]),
  BOT=HEX([0x202124,0x28292d,0x1f293b,0x33425a,0x55565b,0x8b7c69,0xa89a84,0x3a332e]),SKN=HEX([0xf3d3bb,0xefcab0,0xe9c1a4,0xe3b797,0xdcae8d]),HAR=HEX([0x1c1817,0x211b19,0x2a211d,0x17171a,0x3a2a22])
 const hash=(a,k)=>{const x=sin((a.id+1)*12.9898+k*78.233)*43758.5453;return x-floor(x)}
 function wear(a){if(a.wear6)return a.wear6;const p=(L,k)=>L[floor(hash(a,k)*L.length)];const own=D.models[a.body6]&&D.models[a.body6].paint&&hash(a,21)<cfg.own?D.models[a.body6].ref:null;const j6=(c,k)=>{const g=.86+.28*hash(a,k),w=.96+.08*hash(a,k+1);return [c[0]*g*w,c[1]*g,c[2]*g/w]};return a.wear6=[...j6(own?(own[4].every(v=>v===1)?own[3]:own[4]):hash(a,1)<.8?p(TOPS,2):p(POP,2),11),...j6(own?own[5]:p(BOT,3),13),...p(SKN,4),...(hash(a,5)<.09&&a.stature>.96?HEX([0x8b8885])[0]:p(HAR,5))]}
 // 쟁반을 든 동안 보폭을 줄임(그림만. 동선·속도는 그대로)
 function carry(a,time){if(a.stride6==null)a.stride6=a.stride;const on=a.state==='toSeat'||a.pose===14,f=min(1,max(0,time-(a.c6??-9))*4);a.c6=time;a.k6=(a.k6||0)+((on?1:0)-(a.k6||0))*f;a.stride=a.stride6*(1-.24*a.k6)}
 // 엔진이 푼 뒤 팔만 다듬음: 팔꿈치가 옆으로 벌어지지 않게 아래로, 늘어뜨린 손은 몸 가까이, 쟁반은 두 손으로
 const X=[0,0,0],FX=[0,0,0]
 const v3=()=>[0,0,0],get=(j,q,o)=>{const k=j*ROW+q*12;o[0]=matrices[k+3];o[1]=matrices[k+7];o[2]=matrices[k+11];return o},move=(j,q,x,y,z)=>{const k=j*ROW+q*12;matrices[k+3]+=x;matrices[k+7]+=y;matrices[k+11]+=z}
 const S=v3(),Wr=v3(),O=v3(),E=v3(),B=v3()
 function limb6(j,q,s,e,X,w,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[2]*az;let ux=X[0]-ax*d,uy=-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12,g=w*H,vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux
  matrices[k]=ux*g;matrices[k+4]=uy*g;matrices[k+8]=uz*g;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=vx*g;matrices[k+6]=vy*g;matrices[k+10]=vz*g;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 손바닥 쪽(X) 방향까지 세 방향 다 정해서 손을 놓음
 function limb7(j,q,s,e,X,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[1]*ay+X[2]*az;let ux=X[0]-ax*d,uy=X[1]-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12;matrices[k]=ux*H;matrices[k+4]=uy*H;matrices[k+8]=uz*H;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=(ay*uz-az*uy)*H;matrices[k+6]=(az*ux-ax*uz)*H;matrices[k+10]=(ax*uy-ay*ux)*H;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 어깨와 손목 사이에서 팔꿈치 자리
 let slim6=0
 function elbow6(m,S,W3,H,co,si,hip,f6,o){const s=m?1:-1;let x=W3[0]-S[0],y=W3[1]-S[1],z=W3[2]-S[2],d=sqrt(x*x+y*y+z*z)+1e-9;const l=.293*H,r=.256*H,dd=min(d,l+r-.0008);x/=d;y/=d;z/=d
  const up=SM(.02,.30,(W3[1]-hip)/H),ou=s*((.42-.22*up)*(slim6?.5:1)+.5*f6),bk=-.55+.25*up;let px=ou*co+bk*si,py=-1,pz=bk*co-ou*si;const dt=px*x+py*y+pz*z;px-=x*dt;py-=y*dt;pz-=z*dt;const pl=sqrt(px*px+py*py+pz*pz)+1e-9
  const mid=(l*l-r*r+dd*dd)/(2*dd),hh=sqrt(max(0,l*l-mid*mid))/pl;o[0]=S[0]+x*mid+px*hh;o[1]=S[1]+y*mid+py*hh;o[2]=S[2]+z*mid+pz*hh}
 // 손목이 한계보다 꺾이면 손을 아래팔 쪽으로 돌려 놓음(손바닥 방향은 유지)
 function wrist6(j,m,lim){const A=9+m*3,f=j*ROW+(A+1)*12,h=f+12;let fx=matrices[f+1],fy=matrices[f+5],fz=matrices[f+9],hx=matrices[h+1],hy=matrices[h+5],hz=matrices[h+9];const lf=sqrt(fx*fx+fy*fy+fz*fz)+1e-9,lh=sqrt(hx*hx+hy*hy+hz*hz)+1e-9;fx/=lf;fy/=lf;fz/=lf;hx/=lh;hy/=lh;hz/=lh
  const c=fx*hx+fy*hy+fz*hz,ang=Math.acos(min(1,max(-1,c)));if(ang<=lim)return;let ax=hy*fz-hz*fy,ay=hz*fx-hx*fz,az=hx*fy-hy*fx;const la=sqrt(ax*ax+ay*ay+az*az);if(la<1e-5)return;ax/=la;ay/=la;az/=la;const t=ang-lim,co=cos(t),si=sin(t)
  for(let q=0;q<3;q++){const x=matrices[h+q],y=matrices[h+4+q],z=matrices[h+8+q],d=(ax*x+ay*y+az*z)*(1-co);matrices[h+q]=x*co+(ay*z-az*y)*si+ax*d;matrices[h+4+q]=y*co+(az*x-ax*z)*si+ay*d;matrices[h+8+q]=z*co+(ax*y-ay*x)*si+az*d}}

 const U7=[0,0,0],V7=[0,0,0],lerp6=(a,b,t)=>a+(b-a)*t
 const SM=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
 // 아이: 다리만 어른 비율보다 짧음. 디딘 발은 엔진 자리 그대로 두고 골반을 낮춘 뒤 다리를 다시 풂. 앉으면 발이 바닥에 안 닿고 늘어짐
 const TH6=[.432,.413]
 function kid6(a,j,leg){const H=a.stature,k0=j*ROW,sit=min(1,max(0,a.sit4||0)),r=leg[2]/.925,co=cos(a.ra),si=sin(a.ra),y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),hy=matrices[k0+7]-y0;let ny=hy*(r+(1-r)*sit);const reach=(leg[0]+leg[1])*H*.9985
  // 디딘 발이 닿는 높이까지만
  for(let m=0;m<2;m++){const h=k0+(3+m*3)*12,f=k0+(5+m*3)*12,ax=matrices[f+3]+matrices[f+1]*.081,ay=matrices[f+7]+matrices[f+5]*.081-y0,az=matrices[f+11]+matrices[f+9]*.081,dx=matrices[h+3]-ax,dz=matrices[h+11]-az,q=dx*dx+dz*dz,top=ay+sqrt(max(.0001,reach*reach-q))-(matrices[h+7]-matrices[k0+7]);if(matrices[f+7]-y0<.02&&sit<.5)ny=min(ny,top)}
  const d=ny-hy;for(const q of [0,1,2,3,6,9,10,11,12,13,14,15,16,17,18,19,21,22,23])if(!(q>15&&q<20&&sit>.5))matrices[k0+q*12+7]+=d
  X[0]=co;X[1]=0;X[2]=-si
  if(sit>0)for(let m=0;m<2;m++){const h=k0+(3+m*3)*12,f=k0+(5+m*3)*12,L=leg[0]*H*.99,w=sit,sh=(leg[1]+.081)*H,x=matrices[h+3]+si*L,z=matrices[h+11]+co*L,y=max(y0,matrices[h+7]-.05*H-sh);matrices[f+3]+=(x+si*.03*H-matrices[f+3])*w;matrices[f+7]+=(y-matrices[f+7])*w;matrices[f+11]+=(z+co*.03*H-matrices[f+11])*w}
  TH6[0]=leg[0];TH6[1]=leg[1];for(let m=0;m<2;m++)leg6(j,m,a,a.build);TH6[0]=.432;TH6[1]=.413}
 function tune(a,j,time){slim6=D.models[a.body6].slim||0;const m6=D.models[a.body6],leg=m6.leg;if(leg)kid6(a,j,leg);const H=a.stature,co=cos(a.ra),si=sin(a.ra),W1=a.build;X[0]=co;X[2]=-si
  const g=styles[j*20+18],prop=floor(g/2)%8,tote=floor(g/256)%2,phone=g>=512,k0=j*ROW,hip=matrices[k0+7]
  // 윗옷은 가슴을 따라 돎: 골반 틀을 가슴 쪽으로 돌려 앞섶이 배에서 꺾이지 않게(다리·발은 그대로)
  {const q=k0+12,sit=a.sit4||0;let d=Math.atan2(matrices[q+2],matrices[q+10])-Math.atan2(matrices[k0+2],matrices[k0+10]);d=Math.atan2(sin(d),cos(d))*cfg.hem*(1-sit);const c=cos(d),z=sin(d);for(let i=0;i<3;i++){const u=matrices[k0+i],w=matrices[k0+8+i];matrices[k0+i]=c*u+z*w;matrices[k0+8+i]=c*w-z*u}}
  const eat6=a.state==='eat'&&(prop===5||prop===6||prop===1),kt0=k0+16*12
  if(prop===1||eat6){const ax=matrices[kt0],ay=matrices[kt0+4],az=matrices[kt0+8],n=ax*ax+ay*ay+az*az,ox=matrices[kt0+3],oy=matrices[kt0+7],oz=matrices[kt0+11]
   const mir=(x,y,z,pt,o)=>{const d=2*((x-(pt?ox:0))*ax+(y-(pt?oy:0))*ay+(z-(pt?oz:0))*az)/n;o[0]=x-d*ax;o[1]=y-d*ay;o[2]=z-d*az;return o}
   for(const q of eat6&&prop!==1?[17,18,19]:[17,19]){const k=k0+q*12;for(let c=0;c<4;c++){mir(matrices[k+c],matrices[k+4+c],matrices[k+8+c],c===3,E);const g=c===0?-1:1;for(let i=0;i<3;i++)matrices[k+4*i+c]=E[i]*g}}
   if(eat6){const kr=k0+11*12,kl=k0+14*12;for(let c=0;c<4;c++){mir(matrices[kr+c],matrices[kr+4+c],matrices[kr+8+c],c===3,E);mir(matrices[kl+c],matrices[kl+4+c],matrices[kl+8+c],c===3,B);for(let i=0;i<3;i++){matrices[kl+4*i+c]=E[i]*(c===0?-1:1);matrices[kr+4*i+c]=B[i]*(c===0?-1:1)}}
    // 한 입과 한 입 사이에는 숟가락을 그릇 가까이 내려 둠
    if(prop===6&&a.mouth6){const dn=-cfg.rest*H*(1-SM(0,.4,a.mouth6.lift))*(1-(a.mouth6.scoop||0));move(j,18,0,dn,0);move(j,11,0,dn,0)}}}
  // 쟁반: 두 손이 양옆 가장자리를 잡음(엄지 위, 손가락 아래). 내려놓을 때와 주고받을 때는 엔진 손으로 돌아감
  let two=0;{const on=prop===1&&!a.target&&(a.sit4||0)<.05?1:0,f=min(1,max(0,time-(a.y6??-9))*5);a.y6=time;a.z6=(a.z6||0)+(on-(a.z6||0))*f;two=a.z6;if(a.state==='toSeat'&&a.goal)two*=SM(.62,1.15,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
   if(two>.002){get(j,16,O);const cx=(O[0]-a.rx)*co-(O[2]-a.ry)*si;for(const q of [16,17,19])move(j,q,-cx*co*two,-.02*two,cx*si*two)
    get(j,16,O);const kt=k0+16*12;for(let m=0;m<2;m++){const s=m?1:-1,q=11+m*3,kh=k0+q*12;get(j,q,Wr);const d=[-s*.16,.05,1],tx=s*cfg.tray[0],ty=cfg.tray[1],tz=cfg.tray[2];let n=0
     for(let i=0;i<3;i++){const c=kt+4*i;E[i]=O[i]+matrices[c]*tx+matrices[c+1]*ty+matrices[c+2]*tz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
     move(j,q,(E[0]-Wr[0])*two,(E[1]-Wr[1])*two,(E[2]-Wr[2])*two);get(j,q,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-two)+B[i]*n*two;limb6(j,q,Wr,E,X,1,H)}}}
  // 숟가락·컵이 정말 입에 닿게: 엔진은 조금 모자란 곳에서 멈추므로 남은 거리만큼 손과 물건을 함께 옮김
  if((prop===5||prop===6)&&a.mouth6&&a.state==='eat'){const w=SM(.55,.93,a.mouth6.lift);if(w>0){const kh=k0+24,q=prop===5?17:18,kq=k0+q*12
    for(let i=0;i<3;i++){const lip=matrices[kh+4*i+3]+matrices[kh+4*i+1]*(cfg.lip[0]+(m6.lip?m6.lip[0]:0))+matrices[kh+4*i+2]*(cfg.lip[1]+(m6.lip?m6.lip[1]:0));E[i]=lip-(matrices[kq+4*i+3]+(q===17?.09*matrices[kq+4*i+1]-.034*matrices[kq+4*i+2]:0))}
    const l=sqrt(E[0]*E[0]+E[1]*E[1]+E[2]*E[2]),g=w*min(1,.12/(l+1e-6));for(const y of [q,prop===5?14:11])move(j,y,E[0]*g,E[1]*g,E[2]*g)}}
  // 숟가락: 엄지·검지로 집은 손. 뜨는 끝이 엔진의 길을 그대로 가고, 손은 아래팔과 가장 덜 꺾이는 쪽에서 자루를 잡음
  const gr=D.models[a.body6].grip,on7=eat6&&prop===6&&gr?1:0;a.t7=on7?(a.t7||0)+(1-(a.t7||0))*min(1,max(0,time-(a.u7??-9))*6):0;a.u7=time
  if(on7){const w=a.t7,b=SM(.05,.95,a.mouth6?a.mouth6.lift:0),bx=.36+.26*b,by=-.72+.80*b,bz=.45-1.15*b,l=Math.hypot(bx,by,bz),dx=(co*bx+si*bz)/l,dy=by/l,dz=(co*bz-si*bx)/l;get(j,18,O);get(j,22,S);get(j,11,Wr)
   const cb=-gr[4],sb=sqrt(max(1e-6,1-cb*cb)),cg=gr[3]/sb,sg=gr[5]/sb;let fx=co*.3+si*.9,fy=.2,fz=co*.9-si*.3,hx,hy,hz,ux,uy,uz,vx,vy,vz,qx,qy,qz
   for(let t=0;t<4;t++){let q=fx*dx+fy*dy+fz*dz;let ex=fx-dx*q,ey=fy-dy*q,ez=fz-dz*q;q=sqrt(ex*ex+ey*ey+ez*ez)+1e-6;hx=cb*dx+sb*ex/q;hy=cb*dy+sb*ey/q;hz=cb*dz+sb*ez/q
    q=dx*hx+dy*hy+dz*hz;ex=(dx-hx*q)/sb;ey=(dy-hy*q)/sb;ez=(dz-hz*q)/sb;ux=cg*ex-sg*(hy*ez-hz*ey);uy=cg*ey-sg*(hz*ex-hx*ez);uz=cg*ez-sg*(hx*ey-hy*ex);vx=hy*uz-hz*uy;vy=hz*ux-hx*uz;vz=hx*uy-hy*ux
    qx=O[0]-dx*cfg.spoon-H*(ux*gr[0]-hx*gr[1]+vx*gr[2]);qy=O[1]-dy*cfg.spoon-H*(uy*gr[0]-hy*gr[1]+vy*gr[2]);qz=O[2]-dz*cfg.spoon-H*(uz*gr[0]-hz*gr[1]+vz*gr[2])
    elbow6(0,S,[qx,qy,qz],H,co,si,hip,0,E);fx=qx-E[0];fy=qy-E[1];fz=qz-E[2];q=sqrt(fx*fx+fy*fy+fz*fz)+1e-6;fx/=q;fy/=q;fz/=q}
   const kh=k0+132;for(let i=0;i<3;i++){const g=[hx,hy,hz][i],c=[ux,uy,uz][i],t=[qx,qy,qz][i]-Wr[i];FX[i]=X[i]*(1-w)+c*w;B[i]=matrices[kh+1+4*i]*(1-w)+g*.137*H*w;E[i]=t*w}
   move(j,11,E[0],E[1],E[2]);get(j,11,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+B[i];limb7(j,11,Wr,E,FX,H)}
  // 휴대폰: 화면이 눈을 보고, 손바닥이 뒤를 받침
  if(phone){const kh=k0+14*12,kd=k0+24;get(j,14,Wr);let nx=matrices[kd+3]+matrices[kd+1]*.10+matrices[kd+2]*.08,ny=matrices[kd+7]+matrices[kd+5]*.10+matrices[kd+6]*.08,nz=matrices[kd+11]+matrices[kd+9]*.10+matrices[kd+10]*.08
   nx-=Wr[0]+matrices[kh+1]*.8;ny-=Wr[1]+matrices[kh+5]*.8+.03;nz-=Wr[2]+matrices[kh+9]*.8;let q=sqrt(nx*nx+ny*ny+nz*nz);nx/=q;ny/=q;nz/=q;let lx=-nx*ny,ly=1-ny*ny,lz=-nz*ny;q=sqrt(lx*lx+ly*ly+lz*lz);lx/=q;ly/=q;lz/=q
   const mx=ny*lz-nz*ly,my=nz*lx-nx*lz,mz=nx*ly-ny*lx,sg=(mx*co-mz*si)<0?1:-1,c=cfg.phone[0],d=sqrt(1-c*c)*sg;FX[0]=-nx;FX[1]=-ny;FX[2]=-nz;E[0]=Wr[0]+(lx*c+mx*d)*.137*H;E[1]=Wr[1]+(ly*c+my*d)*.137*H;E[2]=Wr[2]+(lz*c+mz*d)*.137*H;limb7(j,14,Wr,E,FX,H)}
  // 팔짱: 손을 반대쪽 위팔에 얹음(엔진 자세는 손이 배 앞 공중에 뜸)
  const fo=a.waitPose6===2&&!a.goal&&!a.target&&!tote&&prop===0?1:0,ff=min(1,max(0,time-(a.g6??-9))*4);a.g6=time;a.f6=(a.f6||0)+(fo-(a.f6||0))*ff
  if(a.f6>.002)for(let m=0;m<2;m++){const s=m?1:-1,w=a.f6,kc=k0+12,kh=k0+(11+m*3)*12,lx=-s*.050*W1,ly=m?.262:.222,lz=m?.178:.150;get(j,11+m*3,Wr);let n=0;const d=[-s*.90,.16,-.40];FX[0]=X[0]*(1-w)+s*si*w;FX[2]=X[2]*(1-w)+s*co*w /* 손바닥이 몸 쪽, 엄지가 위 */
    for(let i=0;i<3;i++){const c=kc+4*i;E[i]=matrices[c+3]+matrices[c]*lx+matrices[c+1]*ly+matrices[c+2]*lz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
    move(j,11+m*3,(E[0]-Wr[0])*w,(E[1]-Wr[1])*w,(E[2]-Wr[2])*w);get(j,11+m*3,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-w)+B[i]*n*w;limb6(j,11+m*3,Wr,E,FX,1,H)}
  {for(let m=0;m<2;m++){const s=m?1:-1,A=9+m*3;get(j,22+m,S);get(j,A+2,Wr)
   let lw=0;const bag=tote&&!m
   const free=!(a.f6>.1)&&!(phone&&m)&&two<.5
   if(free){const lx=(Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si,out=s*lx-.169*W1*H,lo=SM(.10,-.06,(Wr[1]-hip)/H);if(out>0&&lo>0){const dx=-s*out*(bag?.12:.65)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}
    if(lo>0){const q=s*((Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si),need=min(.262,M[a.body6].wide+(bag?.075:M[a.body6].slim?.014:.030))*H;if(q<need){const dx=s*(need-q)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}}
    // 걸을 때 팔을 더 흔듦
    if(a.walk>.05&&lo>.3){const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(lz-.03*H)*(bag?-.4:cfg.swing)*a.walk*lo;move(j,A+2,si*dz,abs(dz)*.18,co*dz);get(j,A+2,Wr)}
    // 쉬는 팔: 앞으로 뜬 손을 내리고 팔꿈치를 거의 폄
    if(lo>0){lw=lo;const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(min(lz,.045*H)-lz)*lo*(1-a.walk);move(j,A+2,si*dz,0,co*dz);get(j,A+2,Wr);const vx=Wr[0]-S[0],vy=Wr[1]-S[1],vz=Wr[2]-S[2],dg=sqrt(vx*vx+vy*vy+vz*vz),fw=(vx*si+vz*co)/H,el=(bag?10:lerp6(17+5*sin(a.seed*5+m),13+17*SM(-.06,.17,fw),a.walk))*.01745,k=(H*sqrt(.151385+.150016*cos(el))/dg-1)*lo;move(j,A+2,vx*k,vy*k,vz*k);get(j,A+2,Wr)}}
   // 팔꿈치 다시 풀기
   elbow6(m,S,Wr,H,co,si,hip,a.f6||0,E)
   const w=1+(W1-1)*.6;limb6(j,A,S,E,X,w,H);limb6(j,A+1,E,Wr,X,w,H)
   // 쉬는 손은 아래팔과 한 줄
   if(lw>0){const kh=k0+(A+2)*12,fx=Wr[0]-E[0],fy=Wr[1]-E[1],fz=Wr[2]-E[2],n=.137/.256,u=lw*.92;B[0]=Wr[0]+matrices[kh+1]*(1-u)+fx*n*u;B[1]=Wr[1]+matrices[kh+5]*(1-u)+fy*n*u;B[2]=Wr[2]+matrices[kh+9]*(1-u)+fz*n*u;limb6(j,A+2,Wr,B,X,1,H)}
   if(!globalThis.Audit37?.pinned(a,m,time))wrist6(j,m,cfg.wrist*.01745)}}
  if(on7){const kh=k0+132,ks=k0+216,h=1/H;get(j,11,Wr);const L=(x,y,z,i)=>(matrices[kh+4*i]*x-matrices[kh+1+4*i]*(y/.137)+matrices[kh+2+4*i]*z);for(let i=0;i<3;i++){B[i]=L(gr[3],gr[4],gr[5],i)*h;E[i]=Wr[i]+L(gr[0],gr[1],gr[2],i)}
   // 뜨는 쪽이 하늘을 봄
   let q=B[1],x=-B[0]*q,y=1-q*q,z=-B[2]*q;const n=sqrt(x*x+y*y+z*z)+1e-6;x/=n;y/=n;z/=n;const U=[x,y,z],V=[y*B[2]-z*B[1],z*B[0]-x*B[2],x*B[1]-y*B[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=V[i];matrices[ks+4*i+1]=U[i];matrices[ks+4*i+2]=B[i];matrices[ks+4*i+3]=E[i]+B[i]*cfg.spoon-U[i]*.005}}
  if(phone){const kh=k0+168,ks=k0+216,c=cfg.phone[0],d=sqrt(1-c*c),h=1/H;get(j,14,Wr);for(let i=0;i<3;i++){const n=-matrices[kh+4*i]*h,f=matrices[kh+4*i+1]/(.137*H),t=matrices[kh+4*i+2]*h;U7[i]=f*c+t*d;V7[i]=n;E[i]=Wr[i]+f*cfg.phone[1]*H+n*cfg.phone[2]*H+U7[i]*cfg.phone[3]+t*cfg.phone[4]}
   const w=[V7[1]*U7[2]-V7[2]*U7[1],V7[2]*U7[0]-V7[0]*U7[2],V7[0]*U7[1]-V7[1]*U7[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=w[i];matrices[ks+4*i+1]=V7[i];matrices[ks+4*i+2]=U7[i];matrices[ks+4*i+3]=E[i]}}
  // 쇼핑백: 끈을 굽힌 손가락에 걸고, 넓은 면이 다리와 나란히
  if(tote){const kh=k0+132,kc=k0+192;get(j,11,Wr);let fx=matrices[kh+2],fz=matrices[kh+10],q=sqrt(fx*fx+fz*fz)+1e-6;fx/=q;fz/=q;if(fx*si+fz*co<0){fx=-fx;fz=-fz}
   for(let i=0;i<3;i++)matrices[kc+4*i+3]=Wr[i]+matrices[kh+4*i+1]*(cfg.bag[0]/.137)+matrices[kh+4*i]*cfg.bag[1];matrices[kc]=fx;matrices[kc+4]=0;matrices[kc+8]=fz;matrices[kc+1]=0;matrices[kc+5]=1;matrices[kc+9]=0;matrices[kc+2]=-fz;matrices[kc+6]=0;matrices[kc+10]=fx}}
 // ───── 사건 동작(Motions26)을 엔진 관절 위에 얹기. a.play6={name,t0,…} 는 PLAY6.start 가 만든다 ─────
 const old6=new Float32Array(ROW),PF=v3(),PA=v3(),PB=v3(),PC=v3(),UP6=new Set(['camera','wave','showClothes','guide','directory','photoPose'])
 const mats6=[],pin6={},play6props=['phone','garment','bag','taste'].map(k=>{const g=new T.BufferGeometry,p=[],n=[],c=[];const box=(x0,x1,y0,y1,z0,z1,h)=>{const col=HEX([h])[0],F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const f of F){const a=f[0]?0:f[1]?1:2,u=(a+1)%3,v=(a+2)%3,lo=[x0,y0,z0],hi=[x1,y1,z1],q=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const e=[0,0,0];e[a]=f[a]>0?hi[a]:lo[a];e[u]=i?hi[u]:lo[u];e[v]=j?hi[v]:lo[v];return e});for(const i of f[a]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){p.push(...q[i]);n.push(...f);c.push(...col)}}}
  if(k==='phone'){box(-.037,.037,-.075,.075,-.004,.004,0x1d2126);box(-.033,.033,-.069,.069,.0041,.0048,0xa9c6dc);box(-.030,-.012,.045,.069,-.0062,-.004,0x33383f)}
  // 납작한 다각형(앞·뒤·옆): 옷 모양
  const flat=(L,z,h)=>{const col=HEX([h])[0],V=(q,zz,f)=>{p.push(q[0],q[1],zz);n.push(...f);c.push(...col)};for(let i=1;i<L.length-1;i++){for(const q of[L[0],L[i],L[i+1]])V(q,z,[0,0,1]);for(const q of[L[0],L[i+1],L[i]])V(q,-z,[0,0,-1])}for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),f=[dy/l,-dx/l,0];V(a,z,f);V(a,-z,f);V(b,-z,f);V(a,z,f);V(b,-z,f);V(b,z,f)}}
  if(k==='garment'){const K7=0x5d7f97,R7=0x4a677c;flat([[-.075,.012],[-.18,-.012],[-.185,-.20],[-.19,-.50],[.19,-.50],[.185,-.20],[.18,-.012],[.075,.012],[.04,-.022],[-.04,-.022]],.012,K7);flat([[-.19,-.50],[-.185,-.54],[.185,-.54],[.19,-.50]],.013,R7);for(const s of[-1,1]){const o=[[.17,-.008],[.215,-.03],[.315,-.40],[.255,-.42],[.175,-.17]].map(q=>[q[0]*s,q[1]]),u=[[.315,-.40],[.325,-.445],[.268,-.463],[.255,-.42]].map(q=>[q[0]*s,q[1]]);flat(s>0?o.reverse():o,.0135,K7);flat(s>0?u.reverse():u,.0145,R7)}flat([[-.075,.012],[-.04,-.022],[.04,-.022],[.075,.012],[.045,-.002],[-.045,-.002]],.0145,R7)}
  if(k==='bag'){box(-.13,.13,-.42,-.12,-.05,.05,0xe9dcc3);box(-.06,.06,-.31,-.24,.0501,.0515,0x7a5a3a);for(const z of[-.03,.03]){box(-.064,-.058,-.12,.0,z-.003,z+.003,0x3a2a20);box(.058,.064,-.12,.0,z-.003,z+.003,0x3a2a20);box(-.064,.064,-.003,.003,z-.003,z+.003,0x3a2a20)}}
  if(k==='taste'){box(-.022,.022,-.030,-.026,-.022,.022,0xf3ead8);for(const [a,b,e,f]of[[-.024,.024,-.024,-.021],[-.024,.024,.021,.024],[-.024,-.021,-.024,.024],[.021,.024,-.024,.024]])box(a,b,-.030,.006,e,f,0xf3ead8);box(-.014,.014,-.004,.018,-.012,.012,0xc98a45);box(-.0012,.0012,.014,.075,-.0012,.0012,0xd8b98a)}
  for(const [q,a]of[['position',p],['normal',n],['tone',c]])g.setAttribute(q,new T.Float32BufferAttribute(a,3));if(!pin6.white){pin6.white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);pin6.white.needsUpdate=true}
  const m=new T.ShaderMaterial({uniforms:{map:{value:pin6.white}},vertexShader:'precision highp float;attribute vec3 tone;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;void main(){vec4 p=instanceMatrix*vec4(position,1.);vX=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);vC=tone;vM=vec4(.7,0.,1.,0.);vT=vec3(.5,.5,0.);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:FS,toneMapped:false}),h=new T.InstancedMesh(g,m,24);h.frustumCulled=false;h.visible=false;h.count=0;h.name='play '+k;group.add(h);return pin6[k]={mesh:h,n:0,tri:p.length/9}})
 const loc6=(a,q,y0,o)=>{const co=cos(a.ra),si=sin(a.ra);o[0]=a.rx+co*q[0]+si*q[2];o[1]=y0+q[1];o[2]=a.ry+co*q[2]-si*q[0];return o},dir6=(a,q,o)=>{const co=cos(a.ra),si=sin(a.ra);o[0]=co*q[0]+si*q[2];o[1]=q[1];o[2]=co*q[2]-si*q[0];return o}
 // 두 마디 다리: 발은 엔진 자리 그대로, 무릎은 앞으로
 function leg6(j,m,a,W1){const H=a.stature,h=j*ROW+(3+m*3)*12,f=j*ROW+(5+m*3)*12,l=TH6[0]*H,r=TH6[1]*H;for(let i=0;i<3;i++){PA[i]=matrices[h+4*i+3];PB[i]=matrices[f+4*i+3]+matrices[f+4*i+1]*.081}
  let x=PB[0]-PA[0],y=PB[1]-PA[1],z=PB[2]-PA[2],d=sqrt(x*x+y*y+z*z);const dd=min(d,l+r-.0006);x/=d;y/=d;z/=d;let px=matrices[f+2]+.35*sin(a.ra),py=.0,pz=matrices[f+10]+.35*cos(a.ra);const t=px*x+py*y+pz*z;px-=x*t;py-=y*t;pz-=z*t;const n=sqrt(px*px+py*py+pz*pz)+1e-9,u=(l*l-r*r+dd*dd)/(2*dd),v=sqrt(max(0,l*l-u*u))/n
  PC[0]=PA[0]+x*u+px*v;PC[1]=PA[1]+y*u+py*v;PC[2]=PA[2]+z*u+pz*v;limb6(j,3+m*3,PA,PC,X,W1,H);limb6(j,4+m*3,PC,PB,X,W1,H);return Math.acos(min(1,max(-1,(PA[1]-PC[1])/l)))}
 const less6=(a,b)=>a.stature<b.stature
 function hold6play(a,j,time,q){ // 손잡고 걷기: 걸음은 엔진, 손만 맞잡음
  const b=q.with,H=a.stature;if(!b||b.f!==a.f||!b.play6){PLAY6.stop(a);return}const dx=b.rx-a.rx,dz=b.ry-a.ry,dist=Math.hypot(dx,dz),busy=floor(styles[j*20+18]/2)%8===1||a.pose===14||b.pose===14||a.sit4>.05||b.sit4>.05,k=busy?0:SM(1.05,.80,dist)*SM(.20,.30,dist),dt=min(.1,max(0,time-(q.k0??time)));q.k0=time;q.k=(q.k||0)+(k-(q.k||0))*min(1,dt*5);const w=q.k;if(w<.003)return
  const co=cos(a.ra),si=sin(a.ra),s=(dx*co-dz*si)>0?1:-1,m=s>0?1:0,ad=less6(a,b)?b:a,ch=ad===a?b:a,A=ad.stature,B2=ch.stature,y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),hy=min(max((.804*A+1.08*B2)*.5,.725*A),min(1.675*B2,1.12*A)),fr=.29*A/(.285*(A+B2)+.028),wx=sin(ad.ra)+sin(ch.ra),wz=cos(ad.ra)+cos(ch.ra),wl=Math.hypot(wx,wz)+1e-6,sw=sin((ad.phase||0)*2*Math.PI)
  const g=.10+.05*sw*(ad.walk||0),px=ad.rx+(ch.rx-ad.rx)*fr+wx/wl*g,pz=ad.ry+(ch.ry-ad.ry)*fr+wz/wl*g,py=y0+hy+.012*sw,nx=dx/dist,nz=dz/dist,de=min(.6,max(-.8,(hy-1.279*B2)/B2)),dy=a===ad?-1:de+.25,df=a===ad?.28:.34,l=Math.hypot(dy,df),hx=si*df/l,hyy=dy/l,hz=co*df/l,Q=11+m*3
  X[0]=co;X[2]=-si;get(j,22+m,S);get(j,Q,Wr);const kh=j*ROW+Q*12,tx=px-nx*.017*H-hx*.077*H-Wr[0],ty=py-hyy*.077*H-Wr[1],tz=pz-nz*.017*H-hz*.077*H-Wr[2];for(let i=0;i<3;i++){B[i]=matrices[kh+1+4*i]*(1-w)+[hx,hyy,hz][i]*.137*H*w;FX[i]=(matrices[kh+4*i]/H)*(1-w)+(m?-1:1)*[nx,0,nz][i]*w}
  move(j,Q,tx*w,ty*w,tz*w);get(j,Q,Wr);elbow6(m,S,Wr,H,co,si,matrices[j*ROW+7],0,E);const ww=1+(a.build-1)*.6;limb6(j,9+m*3,S,E,X,ww,H);limb6(j,10+m*3,E,Wr,X,ww,H);for(let i=0;i<3;i++)E[i]=Wr[i]+B[i];limb7(j,Q,Wr,E,FX,H);wrist6(j,m,.75);q.grip=m?[0,.5*w]:[.5*w,0]}
 function play(a,j,time){const q=a.play6,M=window.Motions26;if(!q||!M)return;const H=a.stature,W1=a.build,k0=j*ROW,sk=j*20+18
  if(q.name==='holdHands')return hold6play(a,j,time,q)
  const t=time-q.t0;if(!(t<q.T)){PLAY6.stop(a);return}if(t<0)return
  const P=q.p,o=q.out=M.sample(q.name,t,P,q.out||{}),w=SM(0,.4,t)*SM(q.T,q.T-.45,t),y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),J=o.joints,upper=UP6.has(q.name),own=q.name==='tryShoes'
  q.w=w;old6.set(matrices.subarray(k0,k0+ROW));X[0]=cos(a.ra);X[1]=0;X[2]=-sin(a.ra)
  const leg=D.models[a.body6].leg;let ox=0,oy=0,oz=0;if(leg&&!upper)oy=J[0].position[1]*(leg[2]/.925-1)
  if(upper){loc6(a,J[0].position,y0,PA);ox=matrices[k0+3]-PA[0];oy=matrices[k0+7]-PA[1];oz=matrices[k0+11]-PA[2]}
  const at=(p,out)=>{loc6(a,p,y0,out);out[0]+=ox;out[1]+=oy;out[2]+=oz;return out}
  const frame=(n,p,ax)=>{const k=k0+n*12;at(p,PA);for(let c=0;c<3;c++){dir6(a,ax[c],PB);for(let i=0;i<3;i++)matrices[k+4*i+c]=PB[i]*H}for(let i=0;i<3;i++)matrices[k+4*i+3]=PA[i]}
  for(const n of upper?[1,2,21,22,23]:[0,1,2,21,22,23])frame(n,J[n].position,J[n].axes);if(own)for(const n of[5,8])frame(n,J[n].position,J[n].axes)
  if(!upper)for(let m=0;m<2;m++){const k=k0+(3+m*3)*12;at(J[3+m*3].position,PA);for(let i=0;i<3;i++)matrices[k+4*i+3]=PA[i]}
  const ww=1+(W1-1)*.6;for(let m=0;m<2;m++){const n=9+m*3,h=o.hands[m?'L':'R'];at(J[n].position,S);at(J[n+1].position,E);at(J[n+2].position,Wr);limb6(j,n,S,E,X,ww,H);limb6(j,n+1,E,Wr,X,ww,H);dir6(a,h.direction,PB);dir6(a,h.palm,FX);if(m)for(let i=0;i<3;i++)FX[i]=-FX[i];for(let i=0;i<3;i++)PB[i]=Wr[i]+PB[i]*.137*H;limb7(j,n+2,Wr,PB,FX,H)}
  // 시작과 끝은 엔진 자세와 섞음
  if(w<1)for(const n of [0,1,2,3,5,6,8,9,10,11,12,13,14,21,22,23]){const k=k0+n*12;for(let i=0;i<12;i++)matrices[k+i]=old6[k-k0+i]*(1-w)+matrices[k+i]*w}
  if(leg){TH6[0]=leg[0];TH6[1]=leg[1]}
  let bend=0;if(!upper){for(let m=0;m<2;m++)bend+=.5*leg6(j,m,a,W1)}TH6[0]=.432;TH6[1]=.413;q.seat=own?(o.sit||0)*w:SM(.45,1.45,bend)*w
  if(q.name==='lowShelf'||q.name==='stroller')q.seat*=.75
  // 엔진이 들고 있던 것은 잠깐 감춤
  const g=styles[sk];styles[sk]=g-2*(floor(g/2)%8)-(g>=512?512:0);if(a.draw){a.draw.phone=false}if(a.carry6)for(const c of a.carry6)if(['hand','cup','forearm','phone','umbrella'].includes(c.how)){if(c.off==null||c.off===false){c.off=true;(q.hid||(q.hid=[])).push(c)}}
  q.grip=[o.hands.R.grip*.8*w,o.hands.L.grip*.8*w]
  // 물건: 두 사람이 같은 것을 돌려받으므로 주인만 그림
  const p=o.prop,Z=p&&pin6[p.type];if(Z&&p.weight>.5&&(!p.owner||p.owner===o.role)&&Z.n<24&&(a.screenHeight||999)>40){let c=p.position;if(o.pair||own){const r=o.root,x=c[0]-r.position[0],z=c[2]-r.position[2],cy=cos(-r.yaw),sy=sin(-r.yaw);c=[x*cy+z*sy,c[1]-r.position[1],z*cy-x*sy]}at(c,PA)
   if(!pin6.o)pin6.o=new T.Object3D,pin6.o.rotation.order='YXZ';const O6=pin6.o,ry=p.rotation[1]-(o.pair?o.root.yaw:0);O6.position.set(PA[0],PA[1],PA[2]);O6.rotation.set(p.rotation[0],ry+a.ra,p.rotation[2]);O6.scale.setScalar(H);O6.updateMatrix();Z.mesh.setMatrixAt(Z.n++,O6.matrix)}}
 const PLAY6=window.PLAY6={
  names:{camera:'사진 찍기',photoPose:'사진 찍히기',wave:'크게 부르기',stroller:'유모차 아이 봐주기',holdHands:'손잡고 걷기',showClothes:'옷 대 보기',tryShoes:'신발 신어 보기',lowShelf:'쪼그려 아래 칸 보기',guide:'방향 안내',bow:'인사',giveBag:'쇼핑백 건네기',taste:'시식',directory:'안내판 보기'},
  who(a){const D0=D.models[a.body6]||{},h=D0.h||170;return {stature:a.stature,sex:D0.sex||({cook:'M',security:'M',tech:'M',valet:'M',parking:'M'}[a.body6]||'F'),age:a.age||(h<150?10:['guest_06','guest_07','guest_10','guest_16'].includes(a.body6)?70:33),shoulderX:.169*a.build,hipX:.086*a.build,seed:(a.seed||1)%1}},
  // 한 사람: start(a,'wave',시각). 두 사람: start([a,b],'giveBag',시각) (a=주는 쪽·어른)
  start(who,name,time,o={}){const L=Array.isArray(who)?who:[who];if(!this.names[name])throw Error('없는 동작 '+name);for(const a of L){if(!a.body6)model(a);this.stop(a)}const P=L.map(a=>this.who(a)),roles=(window.Motions26.list.find(m=>m.name===name)||{}).roles||[];let T0=0
   L.forEach((a,i)=>{const p={...P[i],...o};if(L[1]){p.role=roles[i];p.partner=P[1-i]}const d=name==='tryShoes'?13.2:window.Motions26.sample(name,0,p,{}).duration;T0=name==='holdHands'?1e9:d;a.play6={name,t0:time,T:T0,p,with:L[1-i]};this.live.add(a)});return T0},
  stop(a){const q=a.play6;if(q&&q.hid)for(const c of q.hid)c.off=false;a.play6=null;this.live.delete(a)},live:new Set,
  // 두 사람이 서 있어야 할 자리: 가운데 (x,z), a가 바라보는 방향 yaw → [[x,z,방향],[x,z,방향]]
  place(name,A,B2,x,z,yaw){const roles=window.Motions26.list.find(m=>m.name===name).roles,P=[this.who(A),this.who(B2)];return P.map((p,i)=>{const r=window.Motions26.sample(name,0,{...p,role:roles[i],partner:P[1-i]},{}).root,c=cos(yaw),s=sin(yaw);return [x+c*r.position[0]+s*r.position[2],z+c*r.position[2]-s*r.position[0],r.yaw+yaw]})}}
 const herd=herdBatch(T,FS,{ground:()=>typeof GROUND6==='undefined'?0:GROUND6});group.add(herd.mesh);let now6=0
 // 손 하나를 잡을 곳에 놓음: 점 = 잡는 것의 가운데, d = 손가락 방향, p = 손바닥이 보는 쪽
 function hand7(a,j,m,pt,d,p,gr){const H=a.stature,Q=11+m*3,co=cos(a.ra),si=sin(a.ra);let l=Math.hypot(...d);d=d.map(v=>v/l);let t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];p=p.map((v,i)=>v-d[i]*t);l=Math.hypot(...p);p=p.map(v=>v/l);X[0]=co;X[1]=0;X[2]=-si;get(j,22+m,S)
  for(let i=0;i<3;i++)Wr[i]=pt[i]-p[i]*.030*H-d[i]*.082*H;const dx=Wr[0]-S[0],dy=Wr[1]-S[1],dz=Wr[2]-S[2],L=Math.hypot(dx,dy,dz),R=.546*H;if(L>R)for(let i=0;i<3;i++)Wr[i]=S[i]+[dx,dy,dz][i]*R/L
  elbow6(m,S,Wr,H,co,si,matrices[j*ROW+7],0,E);const ww=1+(a.build-1)*.6;limb6(j,9+m*3,S,E,X,ww,H);limb6(j,10+m*3,E,Wr,X,ww,H);for(let i=0;i<3;i++){B[i]=Wr[i]+d[i]*.137*H;FX[i]=m?-p[i]:p[i]}limb7(j,Q,Wr,B,FX,H);wrist6(j,m,.79);(a.grip7||(a.grip7=[0,0]))[m]=gr;a.g7=now6}
 function update(ordered,high,time,medium=0){now6=clock6=time
  if(!ready){old.mode=batch.mode;old.freeze=batch.freeze;const c=old.cap||40,L=ordered.length>c?ordered.slice(0,c):ordered,h=min(high,L.length);return old.update(L,h,time,min(medium,L.length-h))}
  const n=ordered.length;if(n>W)throw Error('People budget exceeded')
  old.mesh.visible=false
  for(const id of IDS)for(const t of M[id].tiers)t.n=0
  for(const l of [3,4]){const F=far6[l];F.rows.fill(-1,0,F.used*F.S*4);F.n=F.tris=0;F.num.fill(0)}
  for(const Z of play6props)Z.n=0
  // 화면 밖에서 끝난 것도 지움. 이 묶음은 여러 무리(매장·영화관·마당·거리)가 저마다 다른 시계로 같이 씀: 지금 그리는 무리의 것만 봄.
  // 전에는 다른 무리가 그려질 때마다 제 시계로 재어 '끝났다'며 남의 동작을 지워, 쪼그려 아래 칸을 보던 손님이 8초 가운데 1.6초 만에 벌떡 선 자세로 튀었음(4층 128·10층 64, 12/30)
  {const own=ordered[0]?.f;if(n)for(const a of PLAY6.live)if(!a.play6||a.f===own&&!(time-a.play6.t0<a.play6.T))PLAY6.stop(a)}
  let tris=0,calls=0;const seen=[0,0,0,0,0]
  for(let j=0;j<n;j++){const a=ordered[j],id=model(a)
   if(!batch.freeze){carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time)}if(a.play6&&!batch.freeze)play(a,j,time)
   const px=(a.screenHeight||0)/ease;let l=0;a.tier6=l;if(l<2&&M[id].near!==2){want6(id,time);l=2}else if(l<2)M[id].use=time;seen[l]++ // 화면 키만 보고 정함. 오를 때와 내릴 때 문턱이 달라 깜빡이지 않음
   const t=M[id].tiers[l];if(l>2){const F=far6[l];if(t.n<F.H){F.rows[(t.n*F.S+M[id].Q)*4]=j;F.num[M[id].Q]=++t.n;F.tris+=t.tri;if(t.n>F.n)F.n=t.n}}else t.inst.array[t.n++]=j;const o=j*24,s=j*20,g=styles[s+18],prop=floor(g/2)%8,seated=a.play6?max((g%1)*4,a.play6.seat||0):(g%1)*4,tote=floor(g/256)%2,phone=g>=512
   const two6=a.z6||0;const clasp=!a.goal&&!tote&&(a.waitPose6===2||a.waitPose6===3||a.waitPose6===4)&&!a.target;const h=a.hand6||(a.hand6=[0,0,0,0]),ex=a.target?1:0,both=prop===1&&!(seated>.6&&a.state==='eat')
   const P2=!!(a.state==='eat'&&!both),sp=P2&&(prop===6),cp=P2&&prop===5,arms6=clasp&&a.waitPose6===2 // [오른손 쥠, 왼손 쥠, 오른손 비틂, 왼손 비틂] 비틂 + = 오른손 손등 위
   const goal=[tote?1:sp?1:cp?.3:prop===7?.35:two6>.5?.85:both?.3:0,phone?.15:cp?1:sp?.35:prop===7?.85:two6>.5?.85:both?.3:0,
    two6>.5?-.25:both||ex?-1.15:prop===3?-.7:sp?0:cp?.45:arms6?0:clasp||a.state==='cook'?1.2:.12,two6>.5?.25:both||ex?1.15:phone?0:prop===3?.7:cp?0:sp?-.6:arms6?0:clasp||a.state==='cook'?-1.2:-.12]
   if(a.target&&[12,13,20].includes(a.pose)){const hand=a.xs6?(a.xs6>0?1:0):a.pose===20?0:1;goal[hand]=Math.max(goal[hand],.67);goal[hand+2]*=.36}
   if(a.grip7&&time-a.g7<.3)for(let q=0;q<2;q++)if(a.grip7[q]){goal[q]=a.grip7[q];goal[q+2]=0}
   if(a.play6&&a.play6.grip){goal[0]=max(a.play6.grip[0],a.play6.name==='holdHands'?goal[0]:0);goal[1]=max(a.play6.grip[1],a.play6.name==='holdHands'?goal[1]:0);if(a.play6.name!=='holdHands')goal[2]=goal[3]=0}
   const f=batch.freeze?0:min(1,max(0,time-(a.t6??-9))*9);a.t6=time;a.row6=j;for(let k=0;k<4;k++)h[k]+=(goal[k]-h[k])*f
   per[o]=j;per[o+1]=styles[s+11];per[o+2]=seated;per[o+3]=h[2];per[o+4]=0;per[o+5]=0;per[o+6]=h[0];per[o+7]=h[1]
   let c=wear(a);if(D.models[id].paint&&a.role==='guest'&&!a.paint6){const f=D.models[id].ref,v=.90+.16*hash(a,6);c=a.wear6=c.slice();for(let i=0;i<3;i++){c[6+i]=f[1][i]*(v+(1-v)*.25*i);c[9+i]=f[2][i]*(.85+.3*hash(a,7))}a.paint6=1}
   // 바깥의 인물이 들어오거나 정렬 순서가 바뀌어도 다른 손님의 옷 색으로 채우지 않는다.
   if(a.ink38)for(let i=0;i<6;i++)c[i]=a.ink38[i]
   for(let q=0;q<4;q++)for(let i=0;i<3;i++)per[o+8+q*4+i]=c[q*3+i];per[o+11]=a.role==='guest'&&cfg.guestTint?1:0;per[o+15]=h[3];per[o+23]=a.t7||0}
  for(const id of IDS)M[id].tiers.forEach((t,l)=>{if(t.mesh)t.mesh.visible=t.n>0;if(!t.n)return;tris+=t.n*t.tri;if(l>2)return;t.g.instanceCount=t.n;calls+=t.calls;t.inst.updateRange.count=t.n;t.inst.needsUpdate=true})
  for(const l of [3,4]){const F=far6[l];F.mesh.visible=F.n>0;F.used=max(F.n,1);if(F.n){F.rowT.needsUpdate=true;calls+=F.many()?1:F.num.reduce((n,x)=>n+(x>0),0)}}
  for(const Z of play6props){Z.mesh.visible=Z.n>0;Z.mesh.count=Z.n;if(Z.n){Z.mesh.instanceMatrix.needsUpdate=true;calls++;tris+=Z.n*Z.tri}}
  // 세모가 몫을 넘으면 문턱 전체를 천천히 올림(누구를 고를지 순위를 매기지 않음 → 화면을 밀어도 사람이 안 바뀜)
  ease=tris>cfg.budget?min(3,ease*1.04):tris<cfg.budget*.6?max(1,ease/1.01):ease
  {const Z=herd.update(time,a=>a.t6===time&&ordered[a.row6]===a?a.row6:-1,matrices,ROW,hand7,batch.freeze);tris+=Z.triangles;calls+=Z.calls}
  if(n&&!batch.freeze)window.Motions30?.settle37?.(batch,ordered,n,time)
  if(n&&!batch.freeze)globalThis.Audit39?.finish?.(ordered,time,matrices,ROW,per,hand7)
  if(!batch.freeze)globalThis.Wallet38?.paint(T,group,ordered,time,matrices,ROW,per,hand7)
  if(n&&!batch.freeze)globalThis.ANSArm41?.finish(batch,ordered,n)
  if(n&&!batch.freeze){batch.solveCount+=n;data.needsUpdate=true}
  perT.needsUpdate=ward.needsUpdate=true
  pc[0]=high;pc[1]=medium;pc[2]=n-high-medium;props.visible=n>0;props.count=n;pm[1].uniforms.block.value=high;pm[2].uniforms.block.value=high+medium
  for(let i=0;i<3;i++){pm[i].visible=pc[i]>0;if(pc[i]){calls++;tris+=pc[i]*pg[i][1]/3}}
  return {near:seen[0]+seen[1],mid:seen[2],far:seen[3]+seen[4],tiers:seen,triangles:tris,calls,fullCost:M[IDS[0]].tiers[1].tri,midCost:M[IDS[0]].tiers[2].tri,farCost:M[IDS[0]].tiers[3].tri}}
 const batch={herd,prefetch:ids=>{ids.forEach(i=>M[i]&&want6(i,clock6));return queue6},near:()=>IDS.filter(i=>M[i].base&&M[i].near===2),mesh:group,full:old.full,mid:old.mid,far:old.far,data,styles,matrices,solve,update,max:W,mode:'normal',freeze:false,solveCount:0,loaded,models:M,props}
 return batch}
