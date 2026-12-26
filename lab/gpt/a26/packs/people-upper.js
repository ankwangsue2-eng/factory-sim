/* AN'S winter gestures • B1 • 26 Dec 2026 • classic script, no imports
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

const L=[],lookup=Object.create(null)
function define(id,name,label,upper,variants){
 let modes=variants.map(([key,title,duration,loop=false])=>Object.freeze({key,title,duration,loop}))
 const m=Object.freeze({id,name,label,upper,variants:modes.length,duration:modes[0].duration,loop:modes[0].loop,pair:false,roles:Object.freeze([]),modes:Object.freeze(modes)})
 L.push(m)
 for(const key of [id,name,label])lookup[String(key).toLowerCase()]=m
}
define(1,'pushCart','카트 밀기',false,[['straight','직진',1.34,true],['left','왼쪽 회전',1.34,true],['right','오른쪽 회전',1.34,true],['stop','멈춤',1.65]])
define(2,'kiosk','화면 누르고 카드 대기',false,[['tap','네 번 누른 뒤 결제',6]])
define(3,'scan','계산대 스캔',false,[['scan','당기고 읽고 담기',1.5,true]])
define(4,'carryBox','상자 옮기기',false,[['lift','바닥에서 들기',2],['walk','들고 걷기',1.42,true],['place','선반에 놓기',2]])
define(5,'mop','바닥 밀대질',false,[['sweep','좌우로 왕복',4,true]])
define(6,'glassDoor','유리문 여닫기',false,[['pull','당기고 닫기',3]])
define(7,'chair','의자 다루기',false,[['sit','빼고 앉기',9.2],['push','일어나 두 손으로 정리',9.2],['half','한 손으로 가볍게 밀기',6.55],['leave','의자 두고 옆으로 나가기',3.68]])

define(8,'wipeTable','식탁 닦기',false,[['wipe','행주로 두 번 왕복',4,true]])
define(9,'cook','조리',false,[['wok','웍 흔들기',3,true],['ladle','국자로 젓기',3,true],['knife','칼질',3,true]])
define(10,'breadTongs','집게로 빵 담기',false,[['take','진열대에서 쟁반으로',3]])
define(11,'washHands','손 씻고 말리기',false,[['washDry','물로 씻고 종이타월로 닦기',10]])
define(12,'showWay','방향 알려 주기',true,[['right','오른손으로 안내',3],['left','왼손으로 안내',3]])
define(13,'eat','식탁에서 먹기',false,[['soup','국물 떠먹기',4.3,true],['noodles','면 집어 올리기',5.2,true],['share','가운데 접시에서 덜기',3.6,true]])
define(14,'makeRoom','통로 비켜 주기',false,[['yield','팔을 모으고 옆으로',4.4]])
define(15,'peekLine','줄 앞쪽 내다보기',false,[['peek','옆으로 기울여 확인',3.65]])
define(16,'doubleTake','진열대 다시 보기',true,[['lookBack','지나친 물건에 눈길',3.4]])
define(17,'fixStrap','가방끈 추켜올리기',true,[['strap','어깨를 들고 끈 당기기',3.17]])
define(18,'warmHands','추운 손 녹이기',false,[['warm','비비고 입김 불기',4.5]])
define(19,'checkTime','손목시계 확인',true,[['watch','손목 돌려 시간 보기',3.43]])
define(20,'checkPocket','주머니 확인',true,[['pat','양쪽 번갈아 톡톡',3.2]])
define(21,'afterYou','먼저 가시라고 권하기',false,[['invite','몸을 틀어 길 내주기',3.38]])
define(22,'dustSleeve','소매 먼지 털기',true,[['brush','반대편 팔을 두 번 쓸기',3.6]])
define(23,'comeCloser','아이 가까이 부르기',false,[['beckon','눈높이를 맞추고 두 번 손짓',3.55]])

// Reuse the underlying standing pose during long gaps between actions.
define(0,'idle','편하게 서 있기',false,[['rest','호흡과 체중 이동',4.95,true]])
L.pop() // The event list contains only 1..23.
const list=Object.freeze(L)
function sample(name,t,person={},out={}){
 const p=person||{},key=typeof name==='object'?name.name:name
 const M=lookup[String(key).toLowerCase()]||lookup[Number(key)]
 if(!M)throw new RangeError('Unknown motion '+key)
 if(!Number.isFinite(t))throw new TypeError('Motion time must be seconds')
 const id=M.id,C=character(p,[1.70,'M',33]),K=C.k
 const mode=p.mode??p.variant??(id===12&&p.side==='L'?2:1)
 const V=M.modes[Number(mode)-1]||M.modes.find(v=>v.key===mode||v.title===mode)||M.modes[0]
 const variant=M.modes.indexOf(V)+1,loop=V.loop,strideMode=id===1||id===4
 const period=V.duration/(strideMode&&loop?C.tempo:1),time=loop?t-period*floor(t/period):clamp(t,0,period)
 const u=time/period,T=V.duration,clock=id===11?time:T*(u+(strideMode?0:(C.tempo-1)*sin(TAU*u)/TAU))
 const S=(a,b,d=0)=>smooth(a+d,b+d,clock)
 const P=(a,b,c,d,delay=0)=>pulse(clock,a+delay,b+delay,c+delay,d+delay)
 const wave=(a,b)=>sin(TAU*(u*a+b))
 const gate=loop?1:P(0,min(.58,T*.18),T-min(.64,T*.18),T)
 // Continuous postural clock. A short scanning cycle takes three repetitions per shift cycle.
 const slow=loop?t/period/(id===3?3:1):(id===7&&variant===1?T-clock:id===4&&variant===1?clock-T:clock)/4.95
 const sway=Math.tanh(1.51*sin(TAU*slow+C.seed))
 const breath=sin(TAU*slow+.61+C.seed)
 const restGrip=clamp(.265+.041*sway+.018*breath+.027*C.old,.21,.37)
 const root=[0,0,0];let facing=0,stepLength=0,phase=u
 let hp=0,hy=.027*sway,hr=.023*sway,cp=.012+.008*breath,cy=-.022*sway,cr=-.022*sway,neckP=.013+.009*breath,neckY=.019*sway,neckR=.009*sway
 let dx=.033*sway,dy=.915+.002*breath-.002*sway*sway,dz=.003*breath,sit=0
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
  dx=.022*sin(g-.28)*mov+.025*sway*stop;dy=.871-.009*cos(2*g-.51)+.021*stop;dz=.011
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
 switch(id){

 case 1:{
   const sign=variant===2?1:variant===3?-1:0,stop=variant===4
   const bar=clamp(p.barHeight??.975,.95,1),dist=.393*K
   const v=stop?clamp(u/.87):u
   // Initial derivative matches the straight walk; the last double support is frozen.
   const q=stop?v*(.87*T/1.34)*(1-v*v+.5*v*v*v):t/period
   const k=sign/(2.25*K)
   gait(q,.94*K,k,stop?smooth(.05,.96,v):0)
   const bend=sign*.12;cy+=bend;neckY+=1.98*bend;neckP+=.059
   cp+=.011+max(0,K-1)*.35
   const z=dist+.4648379,m=add(root,rotate([0,0,z],facing))
   tool('cart',m,[0,facing,0],1,{barHeight:bar,travel:q*.94*K,wheelAngle:q*.94*K/.061,curvature:k,steer:Math.atan(.741*k)})
   for(let i=0;i<2;i++){
     const s=i?1:-1,pt=add(m,rotate([s*.178,bar,-.4648379],facing))
     reach(i,1,pt,[-s*.14,-.49,.91],[0,-1,-.61],'grip',[s*.74,-.66,-.81],.84)
   }
   cue=stop?(v>=1?'stopped':'brake'):V.key
   break
 }
 case 2:{
   const zz=.506*K,ctr=.9+.6*clamp((K-.62)/.33),heights=[ctr,.9+.70*(ctr-.9),.9+.35*(ctr-.9),.90]
   const keys=[-.184,-.042,.064,-.107],beats=[1.02,1.81,2.62,3.42]
   let x=keys[0]*K,y=heights[0],push=0,idx=0,hit=0
   for(let j=0;j<4;j++){
    if(j){let a=S(beats[j-1]+.136,beats[j]-.14);x=lerp(x,keys[j]*K,a);y=lerp(y,heights[j],a)}
    const h=P(beats[j]-.183,beats[j]-.02,beats[j]+.06,beats[j]+.235)
    push+=h
    if(h>.98)hit=j+1
    if(clock>=beats[j]+.06)idx=j+1
   }
   const look=P(.03,.66,4.94,5.88),active=P(.2,.82,3.68,4.46)
   const pay=P(3.43,4.53,5.26,5.95),read=P(4.34,4.73,5.08,5.4)
   const down=S(.94,3.38)
   neckP+=look*(.019+.342*down);neckY+=look*(-.23+.27*S(.92,1.81)+.21*S(3.2,4.54))
   cp+=(.096+.165*down)*look;cy-=.101*active-.112*pay
   dx+=.034*pay-.025*active;dz+=.031*look
   const dir=unit([.14+.16*down,.21-.58*down+1.9*max(0,1-K),1])
   let tip=[x,y,zz-(1-push)*.054*K]
   reach(0,active,add(tip,dir,-.060*K),dir,[1,-.37,0],'point',[-.71,-.77,-.23],.13,'index',tip)
   let pos=[.186*K,.949+.073*read,zz-(.095-.03*read)*K]
   reach(1,pay,pos,[-.26,.13,1],[-.8,.11,-.22],'grip',[.81,-.55,-.61],.62)
   const card=add(pos,[0,.02,.065*K])
   tool('card',card,[0,0,.124*(1-read)],pay,{reading:read})
   support={type:'panel',planeZ:zz,buttons:keys.map((x,j)=>[x*K,heights[j],zz]),reader:[.186*K,1.042,zz],count:idx,touch:hit,point:tip,pressure:push,card:read}
   signals.tap=hit;signals.payment=read;cue=read>.8?'readCard':pay>.31?'card':hit?'tap'+hit:'choose'
   break
 }
 case 3:{
   const take=S(.07,.66),bag=S(.74,1.16),release=1-S(1.076,1.489),pick=S(.015,.18)
   const beam=P(.47,.64,.72,.91),drop=S(1.06,1.32)
   const height=.89,bar=.896+.055*K
   let parcel=[(.358-.332*take-.017*bag)*K,bar+.094*take-.051*bag-.172*drop,(.36+.038*take+.222*bag)*K]
   const start=[.312*K,bar+.079,.31*K]
   const left=mix(start,add(parcel,[.049,.014+.171*drop,-.024]),pick*release)
   const scan=[(-.237+.102*beam)*K,bar+.13+.037*beam,(.316+.048*beam)*K]
   const load=P(.53,1.05,1.2,1.46)
   cp+=.215+.166*load;cy+=.109-.205*take+.096*bag+.109*S(1.22,1.5)
   neckY+=.22-.32*S(.02,.5)+.1*S(.8,1.04)+.22*S(1.12,1.43)
   neckP+=.344+.136*load;dz+=.037*load
   reach(1,1,left,[-.56,-.21,.86],[-1,.17,-.45],'grip',[.81,-.9,-.31],.26+.54*pick*release)
   reach(0,1,scan,[.24,.77,.661],[.88,-.29,-.11],'grip',[-.83,-.88,-.32],.89)
   tool('scanner',scan,[-.43,1.07,-.19],1,{beam,aim:parcel})
   tool('parcel',parcel,[0,-.22*bag,0],P(.003,.071,1.27,1.48),{holder:drop>.3?'bag':'L'})
   support={type:'counter',height,bag:[.018*K,.88,.635*K],index:floor(t/period),read:beam}
   signals.scan=beam;cue=clock<.5?'pull':clock<.8?'scan':clock<1.29?'bag':'reset'
   break
 }
 case 4:{
   const lift=variant===1,walk=variant===2,take=lift?S(.81,1.97):1,put=variant===3?S(.035,.753):0
   const dock=variant===3?S(1.172,1.37):0,release=variant===3?S(1.373,1.995):0
   const low=lift?P(.215,.85,.918,2):0,lowChest=lift?P(.096,.759,1.042,1.822):0
   const grip=lift?S(.341,.819):1-release
   const slide=variant===3?S(.691,1.206):0
   const pre=lift?1-take:variant===3?S(0,.54):0
   const distance=.778*K
   gait(walk?t/period:0,distance)
   if(!walk){
     const f=lift?1-take:put
     dx=lerp(dx,.012*sway,f);hy*=1-f;hr*=1-f;cy*=1-f;cr*=1-f
     dy=lerp(dy,.891-.508*low,f+low*(1-f));dz=lerp(dz,-.161*low+.035*put+.057*slide*(1-release),pre)
     cp=lerp(cp,.079+.895*lowChest+.153*put+.209*slide*(1-release),clamp(pre+lowChest))
     hp+=.382*low
     neckP=lerp(neckP,.09+.319*(lift?P(.009,.594,.949,1.82):0)-.218*lowChest-.14*put,clamp(pre+lowChest))
   }
   const width=.37,height=.26,depthBox=.283
   let y=lerp(.13,.953*K,take)+.033*sin(PI*take),z=.405*K+(.162+.017*(1-K))*(1-take)+.109*K*sin(PI*take)**2
   y=lerp(y,1.33+.042,put)-.042*dock
   z+=.315*slide
   const c=add(root,[0,y,z]),atShelf=variant===3
   tool('box',c,[0,0,0],1,{size:[width,height,depthBox],held:grip>.99,onShelf:dock>=.99})
   for(let i=0;i<2;i++){
    let s=i?1:-1
    const pos=add(c,[s*(.185+.012*K+.062*sin(PI*grip)),.012,-.03])
    reach(i,grip,pos,[-s*(.064+.304*low),-.053-.635*low,.992],[-s,0,0],'grip',[s*(.705+.92*low),-.91,-.464+.62*low],.67)
   }
   support={type:'shelf',height:1.2,active:atShelf,front:.405*K+.155,held:grip}
   cue=walk?'carry':lift?(clock<.81?'squat':'lift'):dock<.9?'raise':'place'
   break
 }
 case 5:{
   const a=TAU*u,x=.4*sin(a),z=(.787+.157*cos(a))*K
   const head=[x,.037,z]
   const near=[-.042*K+.029*sin(a-.24)*K,1.254*K,.35*K+.068*cos(a)]
   const axis=unit(sub(near,head)),base=add(head,axis,.965*K),top=add(head,axis,1.191*K)
   dx+=.069*sin(a-.29);dz+=.04*cos(a-.21);dy-=.037+.012*cos(a)
   hy+=.154*sin(a-.18);cy+=.254*sin(a+.04);cp+=.292+.119*cos(a-.05)
   neckP+=.356-.062*cos(a);neckY+=.299*sin(a+.34)
   for(let i=0;i<2;i++){
    const s=i?1:-1,q=i?base:top
    reach(i,1,q,i?[-.32,-.34,1]:[.04,-.54,1],[-s,.12,-.34],'grip',[s*.85,-.66,-.54],.86)
   }
   tool('mop',head,[0,.13*cos(a),0],1,{axis,end:add(head,axis,1.365*K),grips:[top,base]})
   support={type:'floor',width:.8};cue=cos(a)>0?'left':'right'
   break
 }
 case 6:{
   const reachIn=P(.036,.626,2.38,2.994)
   const open=P(.655,1.379,1.599,2.355)
   const retreat=S(.51,1.348),follow=S(1.87,2.518)
   const y=clamp(p.handleHeight??1.087,1,min(1.30,1.578*K)),angle=open*1.104
   const pivot=[-.135*K-.55,0,.487*K]
   const handle=add(pivot,rotate([.55,y,0],angle))
   const r=.408*K,step=.13*K
   // Right foot steps back, then the left settles under the shoulders as the latch closes.
   steps([0,0,0],[[0,.51,1.348,step,-r],[1,1.87,2.518,step*.25,-.059*K]],clock)
   const bring=P(.27,.625,.74,1.34),close=P(1.84,2.29,2.48,2.95)
   cp+=(.101+.78*max(0,K-1.04))*bring+.32*close;cy-=.206*open-.222*close;hy-=.108*open
   dx+=.016*retreat-.026*open;dz+=.097*close-.026*open
   neckY-=.236*P(.01,.56,1.54,2.41)+.179*open;neckP+=.193*reachIn
   const dir=unit([-.14-.64*open,.152,1-.201*open])
   reach(0,reachIn,handle,dir,[.92,.14,.25+.48*open],'grip',[-.97,-.79,-.53],.87)
   hand(1,open,[C.shoulder+.146,-.114,.136],[-.01,-.88,.367],[-1,0,0],'open',null,false,.31)
   tool('door',pivot,[0,angle,0],1,{handle,angle,radius:.55})
   support={type:'door',pivot,angle,handle,latched:open<.001,retreat}
   cue=clock<.65?'latch':clock<1.56?'open':clock<2.37?'close':'release'
   break
 }
 case 7:{
   const enter=variant===1,full=variant===2||enter,short=variant===3,leave=variant===4
   const tm=enter?T-clock:clock,A=(a,b)=>smooth(a,b,tm),H=(a,b,c,d)=>pulse(tm,a,b,c,d)
   const seatY=.45,r=.337*K,w=-.519,back=full?-.622:-.568+.32*max(0,.976-K)
   const side=[
    [0,1.61,2.09,w*.53,r],[1,2.09,2.54,w*.53,r],
    [0,2.54,3.04,w,r],[1,3.04,3.52,w,r]]
   if(!leave)side.push([0,3.52,3.99,w,.019],[1,3.99,4.50,w,-.265],[0,4.50,5.02,w,back],[1,5.02,5.39,w,back])
   if(full)side.push([1,5.39,5.84,w*.51,back],[0,5.84,6.29,w*.51,back],
     [1,6.29,6.71,0,back],[0,6.71,7.14,0,back],[1,7.46,8.13,0,back+.38],[0,8.13,8.78,0,back+.38])
   steps([0,0,r],side,tm)
   const getting=H(.005,.579,.743,1.618),heave=H(.142,.693,.818,1.564)
   sit=1-A(.426,1.497)
   dy=lerp(dy,(seatY+.091*K)/K,sit)-.023*heave
   dz+=-.336*sit+.095*heave;dx*=1-.75*sit;hp=.156*sit+.161*getting
   cp+=.108*sit+.51*heave*depth;neckP+=.12*sit+.22*getting
   const glance=H(1.08,1.61,2.743,3.53)
   neckY-=.629*glance;cy-=.202*H(1.22,1.85,2.87,3.64);hy-=.075*glance
   for(let i=0;i<2;i++){
     let s=i?1:-1
     hand(i,1-A(.94,1.74),[s*(.259-.127*sit*(1-getting)),.143-.043*heave-.063*sit*(1-getting),.39+.036*heave-.066*sit*(1-getting)],[-s*.27,-.661,.82],[-s*.32,-.83,-.394],'open',[s*.89,-.63,-.51],false,.185)
   }
   const stroll=H(1.456,1.96,3.25,3.861)
   if(tm>1.44)for(let i=0;i<2;i++){
     const s=i?1:-1
     if(goal[i])goal[i].pos[0]+=s*.077*stroll
   }
   const shift=full?A(7.44,8.764):short?A(5.383,6.006):0
   const move=(full?.45:.202)*shift
   if(!leave){
    const along=H(3.21,3.83,4.82,5.394)
    const handle=full?H(6.683,7.402,8.77,9.2):H(4.86,5.369,6.033,6.538)
    const turn=full?H(5.077,5.55,6.628,7.134):H(4.657,5.23,6.124,6.515)
    neckY+=.654*along+.532*turn;cy+=.225*along+.239*turn;hy+=.113*along
    cp+=.311*handle+.156*shift*handle;dy-=.024*handle;neckP+=.264*handle;dz+=.053*handle
    if(short){dx+=.076*handle;cy+=.207*handle}
    if(tm>4.37)for(let i=short?1:0;i<2;i++){
      const s=i?1:-1
      reach(i,handle,[short?-.177:s*.141,.86,move-.203],[-s*.126,-.42,.91],[0,-.91,-.4],'grip',[s*.77,-.65,-.64],.67)
    }
   }
   const displacement=enter?move-.45:move
   chair={position:[0,0,move],yaw:0,travel:displacement,offset:move-.45,inserted:move/.45,seatHeight:.45,backHeight:.86,seat:[0,.45,move],back:[0,.86,move-.203]}
   support={type:'chair',...chair}
   tool('chair',chair.position,[0,0,0],1,{travel:displacement})
   cue=tm<1.54?(enter?'sit':'rise'):tm<3.51?'side':tm<5.12?'beside':full&&tm<7.4?'behind':enter?'pull':short?'pushLight':'push'
   break
 }

 case 8:{
   const g=TAU*(2*u+.038*sin(TAU*u)),across=sin(g)
   const far=.5+.5*cos(g),handY=.74+.012+.017*K
   const towel=[(-.102+.288*across)*K,.746,(.456+.119*cos(g)+.039*cos(TAU*u))*K]
   const press=.71+.236*far
   dx+=.057*sin(g-.37);dy-=.019+.021*far+.42*max(0,K-.96);dz+=.037*far
   cp+=.573+.193*far;hp+=.098*far;hy+=.126*sin(g-.29);cy+=.211*sin(g+.091)
   neckP+=.30-.087*far;neckY+=.31*sin(g+.56)
   const pt=[towel[0],handY,towel[2]],dir=unit([.222+.51*cos(g),0,1])
   const brace=[.264*K,.74+.017*K,.321*K]
   reach(0,1,pt,dir,[0,-1,0],'open',[-.891,-.72,-.38],.143,'surface',add(pt,[0,-.017*K,0]))
   reach(1,1,brace,[-.12,0,1],[0,-1,0],'open',[.812,-.59,-.62],.182,'surface',add(brace,[0,-.017*K,0]))
   tool('cloth',towel,[0,atan2(dir[0],dir[2]),0],1,{pressure:press})
   support={type:'table',height:.74,edge:.209*K}
   cue=cos(g)>0?'across':'return'
   break
 }
 case 9:{
   const g=TAU*u,fast=3*g,breath2=cos(g+.27),board=.886
   support={type:'worktop',height:board}
   neckP+=.315+.041*breath2;cp+=.187+.037*breath2
   if(variant===1){
    const lift=.5-.5*cos(fast),snap=sin(fast),tilt=.31*snap-.125*lift
    const pan=[.029*K,.951+.101*lift,(.591+.063*snap)*K]
    const axis=unit([.79,.26+.57*lift,-.91])
    const handle=add(pan,axis,.27),spatula=add(pan,[-.235,.191+.048*cos(fast-.52),-.158])
    dx+=.032*sin(fast-.91);dy-=.024*(1-lift);dz+=.037*sin(fast-.42)
    cp+=.061*sin(fast-.26);cy-=.092*snap;neckP+=.05*cos(fast+.47)
    reach(1,1,handle,[-.36,.14,.941],[-1,-.11,-.23],'grip',[.868,-.617,-.42],.92)
    reach(0,1,spatula,[.371,.317,.849],[.956,-.11,-.28],'grip',[-.932,-.76,-.38],.86)
    tool('wok',pan,[tilt,0,-.072*snap],1,{handle,lift,toss:Math.max(0,-sin(fast+.36))**2})
    tool('spatula',spatula,[0,0,0],1,{tip:add(pan,[-.06,.031+.055*lift,-.012])})
    cue=snap>.16?'push':lift>.37?'toss':'catch'
   }else if(variant===2){
    const theta=g*2+.226*sin(g),pot=[.01,.982,.563*K]
    const tip=add(pot,[.088*cos(theta),.011+.027*sin(theta+.497),.088*sin(theta)])
    const xp=-.109*K+.049*cos(theta-.52)-tip[0],zp=(.469+.041*sin(theta-.34))*K-tip[2]
    const h=add(tip,[xp,sqrt(.272**2-xp*xp-zp*zp),zp]),axis=unit(sub(h,tip))
    const brace=add(pot,[.221,.054,-.04])
    dx+=.046*cos(theta-.76);cp+=.071*sin(theta);cy+=.13*cos(theta-.29);hy+=.069*cos(theta-.74)
    neckY+=.194*cos(theta+.51);neckP-=.041*sin(theta+.13)
    reach(0,1,h,[.253,.31,.936],[.97,-.1,-.29],'grip',[-.954,-.486,-.337],.84)
    reach(1,1,brace,[-.314,-.37,.81],[-.88,-.23,-.41],'grip',[.851,-.636,-.55],.85)
    tool('pot',pot,[0,0,0],1,{handle:brace})
    tool('ladle',h,[0,0,0],1,{tip,axis});cue='stir'
   }else{
    const beat=6*g+.24*sin(g),up=(.5-.5*cos(beat))**.86
    const x=(-.073+.037*cos(g))*K
    const cut=[x,.914+.078*up,(.544+.018*sin(beat))*K],h=add(cut,[-.033,.071+.052*up,-.118])
    const hold=[x+.132,.966,.552*K]
    cp+=.12;cy+=.046*cos(g)-.045;neckP+=.052;neckY+=.076*cos(g+.34)
    dy-=.023+.009*cos(beat-.68);dx+=.026*cos(g-.61)
    reach(0,1,h,[.185,-.064,1],[.959,-.21,-.156],'grip',[-.73,-.875,-.557],.91)
    reach(1,1,hold,[-.195,-.61,.75],[-.28,-.815,-.475],'grip',[.791,-.7,-.593],.68)
    tool('knife',h,[.141*up,0,0],1,{edge:cut,raised:up})
    tool('board',[0,.90,.547*K],[0,0,0],1,{hold,cutIndex:floor(t/period*6)})
    signals.chop=1-smooth(.001,.13,up);cue=up<.16?'cut':'liftBlade'
   }
   break
 }
 case 10:{
   const high=min(.95,.976*K)
   const tray=[.216*K,high+.042+.019*breath,.39*K]
   const pick=P(.046,.828,.94,1.603),toTray=P(1.008,2.119,2.409,2.986),lower=P(1.75,2.14,2.29,2.681)
   const lock=P(.677,.94,2.148,2.372),transfer=S(.958,2.14)
   const roll=[-.232*K,high+.039,.569*K]
   const dest=add(tray,[-.043,.053,.02])
   const base=[-.204*K,high+.156,.55*K]
   let tip=mix(mix(base,roll,pick),add(dest,[0,.106*(1-lower),0]),toTray)
   tip[1]+=.067*sin(PI*transfer)
   const dir=unit([.267+.566*toTray,-.84-.39*lower,1-.38*toTray]),h=add(tip,dir,-.157)
   let loaf=clock<.85?roll:clock<2.205?tip:dest
   neckY+=-.326*P(.012,.53,.83,1.613)+.251*P(1.023,1.871,2.48,2.953)
   neckP+=.281+.171*lower;cp+=.154+.152*pick;hy-=.071*pick;cy-=.124*pick-.231*toTray
   dx-=.047*pick-.029*toTray;dz+=.025*pick
   reach(0,1,h,[.38+.38*toTray,-.094,1-.37*toTray],[1,-.056,-.188],'grip',[-.916,-.629,-.491],.617+.255*lock)
   reach(1,1,add(tray,[.017,-.026*K,-.02]),[-.12,0,.99],[0,1,0],'open',[.86,-.85,-.51],.18)
   tool('tongs',h,[0,0,0],1,{tip,closure:lock})
   tool('tray',tray,[0,0,0],1,{size:[.331*K,.022,.236*K]})
   tool('bun',loaf,[0,0,0],1,{held:clock>=.85&&clock<2.205})
   support={type:'bakery',height:high,origin:roll,destination:dest}
   cue=clock<.85?'pick':clock<2.205?'transfer':'release';break
 }
 case 11:{
   const washing=clock<6,run=P(.291,.744,5.23,5.72),rub=P(.78,1.56,4.17,4.92)
   const dry=P(6.31,6.83,8.81,9.53),take=P(5.81,6.32,6.39,6.94)
   const lift=P(.156,.712,9.22,9.943),cloth=P(6.26,6.451,9.346,9.546)
   const tilt=P(.097,.729,9.259,9.972),r=sin(TAU*(clock-.64)*1.31)*rub
   const towel=sin(TAU*(clock-6.51)*1.02)*dry
   const g=cos(TAU*(clock-1.19)*.66)*rub+.71*towel
   const plane=min(.84,1.064*K)
   const mid=[(.017*r-.025*towel)*K,plane+.095+.096*dry+.027*g,(.477-.027*rub-.020*dry)*K]
   cp+=.19*tilt+.055*run;hp+=.079*run;neckP+=.329*P(.009,.443,8.921,9.57)-.113*take
   neckY+=.32*P(5.42,6.13,6.34,6.957)+.065*g
   dx+=.037*take+.017*g;cy+=.19*take+.048*r;dz+=.039*run
   let right,left
   const pickup=[.264*K,plane+.282,.533*K]
   for(let i=0;i<2;i++){
    let s=i?1:-1,axis=[cos(g*.969),sin(g*.969),0]
    let dest=add(mid,axis,s*K*(.041-.018*rub-.012*dry))
    dest[2]+=s*.041*K*(r+towel)
    if(i)dest=mix(dest,pickup,take)
    else dest=add(dest,[-.078*take,-.01*take,-.022*take])
    const wipe=smooth(9.055,9.658,clock)*(i?0:1)
    dest[0]-=.241*wipe*K
    if(i)left=dest;else right=dest
    const dir=[-.36*s*(1-rub),-.449+.39*dry+.32*take,1]
    reach(i,lift,dest,dir,mul(axis,-s),'open',[s*.82,-.66,-.56],.194+.163*rub+.255*dry+.39*take+.3*wipe)
   }
   const paper=mix(mul(add(left,right),.5),left,take)
   const dispose=S(9.071,9.567)
   tool('towel',mix(paper,right,dispose),[0,.364*towel,.707*g],cloth,{crumple:dispose})
   support={type:'sink',height:plane,jet:[0,plane+.232,.445*K],water:run,dispenser:pickup,stage:washing?'wash':'dry'}
   signals.water=run;signals.dry=dry
   cue=clock<1?'wet':clock<4.65?'lather':washing?'rinse':clock<6.63?'takeTowel':clock<9.02?'dry':'discard'
   break
 }
 case 12:{
   const i=variant===2?1:0,s=i?1:-1
   const glance=P(.023,.627,1.63,2.446),turn=P(.165,.892,1.771,2.662),show=P(.291,1.092,1.897,2.925)
   const sweep=P(.768,1.499,1.825,2.419)
   neckY+=s*(.622*glance+.158*sweep-.136*P(1.866,2.201,2.313,2.755))
   neckP+=-.073*glance+.103*P(1.96,2.35,2.512,2.858)
   cy+=s*.382*turn;hy+=s*.125*P(.383,1.09,1.91,2.941);cp+=.071*turn
   dx+=s*.031*turn
   hand(i,show,[s*(.427+.19*sweep),.25+.132*sweep,.371-.088*sweep],[s*.841,.133,.601],[-s*.25,1,.135],'open',[s*.663,-.923,-.621],false,.141)
   hand(1-i,P(.405,1.087,1.96,2.851),[-s*.126,.108,.232],[s*.69,.058,.603],[.02,1,-.19],'open',[-s*.798,-.79,-.515],false,.226)
   signals.indicate=show;cue=show>.81?'show':glance>.21?'look':'ease';break
 }
 case 13:{
   const soup=variant===1,noodle=variant===2,shared=variant===3
   const dip=pulse(u,.014,.133,.198,.317)
   const up=pulse(u,.184,.454,.635,.868)
   const mouthful=pulse(u,.397,.568,.642,.815)
   const extended=pulse(u,.099,.374,.496,.824)
   const grip=pulse(u,.344,.437,.77,.886)
   const bow=shared?pulse(u,.025,.29,.529,.876):pulse(u,.281,.493,.641,.866)
   const headLook=shared?pulse(u,.003,.226,.492,.781):pulse(u,.189,.417,.628,.796)
   const lean=shared?extended:mouthful
   const center=-.327*K
   sit=1;dy=.45/K+.091;dz=-.326+.036*bow;dx=.009*sway-.026*lean
   hp=.148;hy*=.38;hr*=.33;cr*=.38
   cp+=.168+(shared?.278:.187)*bow+.043*dip
   cy+=shared?.184*extended:-.056*dip;neckP+=.336-.134*headLook+.072*dip;neckY+=shared?.23*headLook:-.072*headLook
   const plane=.74
   const bowl=[-.028*K,plane+.033,center+.474*K]
   const dish=[.064*K,plane+.036,center+.725*K]
   const rest=[-.083*K,plane+.156,center+.402*K]
   const scoop=add(bowl,[-.037*K,.04,-.018*K])
   const from=add(dish,[-.062*K,.013,-.034*K])
   support={type:'dining',seat:[0,.45,center],tableHeight:plane,tableEdge:center+.221*K,bowl,dish}
   const brace=[.208*K,.774+.004*breath,center+.474*K]
   reach(1,1,brace,[-.58,-.184,1],[-.41,-.938,-.294],'open',[.73,-.727,-.477],.298)
   carry=(hip,mouth)=>{
    const foodAt=worldPoint(mouth),approach=add(foodAt,[-.013*K,-.007*K,.014*K])
    const tip0=mix(rest,scoop,dip)
    let tip,h
    if(shared){
     let take=mix(rest,from,extended)
     take[1]+=.071*sin(PI*extended)
     const settle=pulse(u,.645,.83,.863,.995)
     tip=mix(take,add(scoop,[0,.014,0]),settle)
     h=add(tip,[-.119*K,.127*K,-.088*K])
    }else{
     const high=add(bowl,[-.007,.214*K,.006])
     tip=mix(mix(tip0,high,up),approach,mouthful)
     const line=unit(mix([-.76,.634,-.516],[-1,-.337,.481],mouthful))
     h=add(tip,line,(soup?.147:.174)*K)
    }
    const dir=unit(sub(tip,h))
    reach(0,1,h,dir,[1,-.8,-.09],'grip',[-.88,-.74,-.427],.758)
    const ends=shared?grip:pulse(u,.124,.252,.603,.699)
    const threads=noodle?clamp((tip[1]-bowl[1]-.039)*ends,0,.332):0
    tool(soup?'spoon':'chopsticks',h,[0,0,0],1,{tip,closed:ends,noodleLength:threads,food:ends,mouth:foodAt})
   }
   signals.bite=shared?0:pulse(u,.526,.578,.634,.679)
   signals.take=shared?grip:up
   if(!shared)neckP+=.017*pulse(u,.662,.733,.871,.963)*sin(TAU*9*u)
   cue=shared?(extended>.78?'pick':'bringBack'):mouthful>.8?'bite':up>.31?'lift':dip>.41?'scoop':'rest';break
 }
 case 14:{
   const lean=P(.091,.757,2.72,3.611),tuck=P(.246,.868,2.943,4.282)
   const distance=.422*K,z=-.121*K
   steps([0,0,0],[[1,.536,1.191,distance,z],[0,1.229,1.973,distance,z],[0,2.653,3.383,0,0],[1,3.397,4.147,0,0]],clock)
   neckY-=.73*lean-.344*P(.203,.483,.623,1.107);neckP+=.131*tuck
   cy-=.353*P(.245,1.037,2.82,3.847);hy-=.149*P(.415,1.293,2.979,4.082)
   cp+=.088*tuck;cr-=.064*tuck;dx+=.025*lean
   hand(0,tuck,[-.102,.202,.261],[.362,.523,.762],[.45,.483,-1],'open',[-.67,-1,-.47],false,.288)
   hand(1,P(.34,1.171,3.046,4.33),[.123,.079,.236],[-.671,.121,.851],[-.483,.212,-.84],'open',[.86,-1,-.365],false,.34)
   signals.clearance=distance*tuck;cue=clock<1.96?'stepAside':clock<2.64?'wait':'return';break
 }
 case 15:{
   const eye=P(.018,.67,2.411,3.18),tilt=P(.193,1.199,2.219,3.487),load=P(.39,1.43,2.361,3.61)
   const see=P(1.194,1.708,1.865,2.278)
   neckY+=.423*eye-.32*see;neckR+=.154*eye;neckP-=.134*tilt-.101*see
   cr+=.273*tilt;cy+=.166*tilt;cp+=.165*tilt
   dx+=.046*load;dy-=.028*load;hr+=.037*load;hy+=.083*load
   hand(0,tilt,[-.23,-.123,.135],[.194,-1,.271],[.88,.057,-.29],'open',[-.32,-.54,-.89],false,.365)
   hand(1,tilt,[.333,-.211,.139],[.04,-1,.138],[-1,.03,.119],'open',[.29,-.512,-.952],false,.291)
   cue=see>.48?'check':'peek';break
 }
 case 16:{
   const a=P(.006,.586,1.065,1.618),b=P(1.176,1.796,2.533,3.264),look=.664*a+1.018*b
   const follow=P(.29,.923,1.342,1.883),hold=P(1.39,1.979,2.684,3.364)
   neckY-=look;neckP+=.062*a-.077*b;neckR-=.098*b
   cy-=.183*follow+.367*hold;cp+=.079*hold;hy-=.163*P(1.582,2.222,2.802,3.4)
   dx-=.036*hold;cr-=.074*hold
   hand(0,.73*hold,[-.283,-.159,.202],[.091,-1,.28],[1,.094,-.143],'open',[-1,-.826,-.67],false,.277)
   cue=clock<1.289?'glance':clock<2.614?'lookAgain':'resume';break
 }
 case 17:{
   const see=P(.018,.55,1.279,2.421),up=P(.337,1.146,2.026,2.962)
   const tug=P(.951,1.482,1.741,2.408),shrug=P(.812,1.308,1.615,2.263)
   const edge=P(.468,1.45,1.824,2.887)
   neckY+=.393*see;neckP+=.273*see;neckR-=.111*shrug
   cr-=.126*shrug;cy-=.176*up;hr+=.064*edge;dx-=.023*edge
   carry=hip=>{
    const top=worldPoint(body([C.shoulder+.056,.425+.023*shrug,-.043+.072*tug]))
    const r=[.22-.333*edge,PI/2-.105*up,.051+.149*tug]
    // Front edge of the A11 loop, in metres in the bag's own frame.
    const a=-.134,b=-.135,c=.021,d=sin(r[2])*a+cos(r[2])*b
    const v=rotate([cos(r[2])*a-sin(r[2])*b,cos(r[0])*d-sin(r[0])*c,sin(r[0])*d+cos(r[0])*c],r[1])
    const strap=add(top,v)
    reach(1,up,strap,[-.62,.64,.68],[-.956,-.08,-.281],'grip',[1,-.79,.096],.34+.45*shrug)
    tool('shoulderBag',top,r,1,{tug,strap})
   }
   cue=shrug>.501?'tug':'settle';break
 }
 case 18:{
   const meet=P(.204,1.084,3.608,4.428),blow=P(1.615,2.467,3.083,3.853)
   const warm=P(.889,1.382,1.747,2.251)+P(3.143,3.443,3.586,3.88)
   const a=sin(9.841*clock)*warm
   neckP+=.276*P(.04,.718,3.496,4.231)+.163*blow;cp+=.114*meet+.068*blow;hp=.048*meet
   dy-=.021*meet;dx+=.016*warm
   for(let i=0;i<2;i++){
    const s=i?1:-1
    hand(i,meet,[s*(.024+.017*blow),.213+.168*blow+.043*s*a,.351-.037*blow+.022*s*a],[-.12*s,.774+.188*blow,.533-.479*blow],[-s,.21,-.117],'open',[s*.843,-.91,-.517],false,.269+.124*blow)
   }
   signals.blow=blow;cue=blow>.53?'blow':'rub';break
 }
 case 19:{
   const glance=P(.02,.981,2.237,3.029),arm=P(.196,1.156,2.322,3.408),read=P(.83,1.37,2.117,2.74)
   neckP+=.452*glance;neckY+=.146*glance;cp+=.134*P(.192,1.067,2.42,3.213)
   cy+=.093*arm;dx-=.027*read;hy+=.053*read
   hand(1,arm,[.123-.105*read,.138+.106*read,.361+.026*read],[-.921,.147,.336],[.133,.94,.435-.693*read],'open',[1,-.82,-.414],false,.372)
   hand(0,.76*read,[-.092,.062,.228],[.653,.041,.69],[.125,.9,-.32],'open',[-.961,-.75,-.342],false,.263)
   signals.readTime=read;cue=read>.66?'read':'turnWrist';break
 }
 case 20:{
   const first=P(.028,.49,.951,1.419),last=P(1.261,1.728,2.284,2.938)
   neckY+=-.41*first+.465*last;neckP+=.421*first+.348*last
   cp+=.153*P(.187,.742,2.39,3.09);cy+=.174*(last-first);hy+=.103*(last-first)
   dx+=.032*(first-last);cr+=.079*(last-first)
   for(let i=0;i<2;i++){
    const s=i?1:-1,delay=i?1.181:0,feel=P(.184,.676,1.33,1.929,delay)
    const tap=P(.618,.786,.861,.974,delay)+P(.984,1.158,1.245,1.406,delay)
    hand(i,feel,[s*(.227-.056*tap),-.064+.017*tap,.137-.033*tap],[-s*.261,-.81,.308],[-s,.235,-.58],'open',[s*.921,-.653,-.743],false,.203+.184*tap)
   }
   cue=clock<1.413?'rightPocket':'leftPocket';break
 }
 case 21:{
   const turn=P(.159,.88,2.366,3.243),give=P(.349,1.177,2.146,3.336)
   const bow=P(.353,.872,1.22,1.83)
   neckY-=.505*P(.008,.574,1.793,2.912);neckP+=.242*bow-.064*give
   cp+=.204*bow;cy+=.369*turn;hy+=.179*give;dx+=.059*give;dz-=.046*give;dy-=.018*give
   hand(0,give,[-.482,.156+.064*bow,.351],[-.78,.053,.665],[.034,.985,-.131],'open',[-.77,-.83,-.651],false,.194)
   hand(1,turn,[.137,.086,.243],[-.736,-.14,.643],[.071,.95,-.171],'open',[.89,-1,-.566],false,.278)
   cue=bow>.49?'nod':'invite';break
 }
 case 22:{
   const arm=P(.134,1.047,2.697,3.59),brush=P(.498,1.16,2.52,3.394)
   const stroke=P(1.137,1.515,1.569,1.921)+P(1.95,2.295,2.38,2.711)
   neckY+=.304*P(.092,.79,2.629,3.291);neckP+=.382*P(.013,.785,2.72,3.378)
   cp+=.108*arm;cy+=.149*brush;hy+=.043*arm;dx+=.018*brush
   hand(1,arm,[-.036,.138,.384],[-.859,.091,.482],[.093,.902,-.289],'open',[.963,-.865,-.437],false,.328)
   hand(0,brush,[.146-.117*stroke,.205+.018*stroke,.343+.025*stroke],[.832,-.122,.398],[.006,-1,-.114],'open',[-.818,-.95,-.147],false,.146)
   signals.stroke=stroke;cue=stroke>.34?'brush':'check';break
 }
 case 23:{
   const look=P(.032,.619,2.26,3.143),invite=P(.302,1.094,2.49,3.459)
   const fold=P(.991,1.34,1.427,1.754)+P(1.782,2.114,2.257,2.628)
   neckY-=.478*look;neckP+=.247*look+.074*fold;cp+=.298*P(.191,1.047,2.443,3.377)*depth
   hp+=.162*invite;hy-=.121*invite;cy-=.235*invite;dy-=.137*invite*depth;dz-=.059*invite;dx-=.047*invite
   hand(0,invite,[-.394+.092*fold,.098+.14*fold,.47-.149*fold],[.171,-.084+.58*fold,.897-.384*fold],[.11,1,-.103],'open',[-.872,-.852,-.395],false,.148+.487*fold)
   hand(1,invite,[.253,.035,.205],[-.226,-.747,.643],[-.38,-.591,-.478],'open',[.72,-.631,-.71],false,.241)
   signals.beckon=fold;cue=fold>.44?'come':'wait';break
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
  dy=cap(dy,ceiling,.021)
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
 for(let pass=0;pass<2;pass++){
  const i=id===22?1-pass:pass
  let s=i?1:-1,f=st[i],side=i?'L':'R',h=goal[i],j=3+3*i,l=9+3*i
  const k=add(hip,f.base),pole=rotate([s*(id===4?.014:.071+.155*clamp((.89-dy)/.44)),0,1],.41*hy+.59*f.yaw)
  const leg=ik(k,f.ankle,.432,.413,pole,false)
  const legOrient=(v,w)=>product(basis(0,f.yaw*.58),limb(O,rotate(sub(w,v),-f.yaw*.58)))
  J(j,k,legOrient(k,leg.mid));J(j+1,leg.mid,legOrient(leg.mid,f.ankle));J(j+2,f.sole,f.axis)
  hem+=.5*atan2(leg.mid[2]-k[2],k[1]-leg.mid[1])
  const footOut=feet[side]||(feet[side]={})
  Object.assign(footOut,{position:joints[j+2].position,yaw:f.yaw,pitch:f.roll,planted:f.on,ankle:mul(f.ankle,K),knee:joints[j+1].position,kneeFlexion:leg.flex,pole})
  const shoulder=body([s*C.shoulder,.404+.002*breath,-.004])
  const origin=add(hip,[s*(C.shoulder+.069)+.007*sway,-.189+.004*breath+.005*s*sway,.092+.005*breath+.013*s*sway])
  let dir=unit([s*.034,-1,.226+.04*sway]),normal=[-s,-.06,.193],q=origin,weight=0,shape='open'
  let poleArm=[s*.322,-.51,-.96]
  if(h){
   weight=h.f
   let goalPos=h.absolute?h.pos:add(hip,h.pos)
   if(id===22&&i===0){
    // Follow the already solved forearm and sweep towards its cuff.
    const L=hands.L,a=mul(L.elbow,1/K),b=mul(L.wrist,1/K),D=unit(sub(b,a))
    const n=unit(reject(Y,D)),at=add(mix(a,b,.464+.467*signals.stroke),n,.071)
    goalPos=at
    if(weight>.999999999)targets.push({hand:'R',kind:'sleeve',position:worldPoint(at)})
   }
   q=mix(origin,goalPos,weight)
   if(id===22&&i===0)q[2]+=.129*sin(PI*weight)
   if(id===17&&i===1){
     q[0]+=(.033+.031*(1-K))*(1-weight)
     q[1]+=.049*(1-weight)
     q[2]+=.049*(1-weight)
     poleArm=[1,-.35,-.834]
     q[0]+=.099*sin(PI*weight)
     q[2]+=.063*sin(PI*weight)
   }
   if(id===4&&variant===3&&clock>1.37){
     const r=1-weight
     q[1]=lerp(goalPos[1],origin[1],smooth(1.547,1.995,clock))
     q[0]+=s*.106*rise(r)
   }
   if(id===2||id===6)q[2]+=.098*sin(PI*weight)
   if(id===7)q[0]+=s*.084*P(1.47,1.94,3.33,3.83,0)*(variant===1?0:1)+s*.084*(variant===1?P(5.37,5.87,7.26,7.73):0)
   if(id===7){
    const tm=variant===1?T-clock:clock
    q[1]+=.047*pulse(tm,1.43,1.87,3.37,3.91)
    if(tm>5.26&&variant<3){q[0]+=s*.073*pulse(tm,5.26,5.77,6.83,7.27);q[1]+=.045*pulse(tm,5.26,5.77,6.87,7.35)}
   }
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
  let wrist=add(q,dir,-.077)
  let arm=ik(shoulder,wrist,.293,.256,poleArm,true)
  // Move the wrist around the same palm centre when gripping a tool at a large angle.
  // Index tips and open-palm reference planes are fixed and must not be re-aimed here.
  if(h&&h.shape!=='point'&&id!==8&&id!==17){
   const bend=acos(clamp(dot(dir,unit(sub(arm.end,arm.mid))),-1,1))
   const f=.57*smooth(.73,1.95,bend)*smooth(.188,.257,len(sub(q,shoulder)))
   if(f>0){
     const alt=sdir(dir,unit(sub(q,arm.mid)),f)
     normal=swingAxis(dir,alt,normal);dir=alt
     wrist=add(q,dir,-.077);arm=ik(shoulder,wrist,.293,.256,poleArm,true)
   }
  }
  const palm=add(arm.end,dir,.077)
  normal=unit(reject(normal,dir),unit(reject([-s,0,0],dir),Z))
  const ax=mul(normal,-s),ay=mul(dir,-1),az=cross(ax,ay)
  J(22+i,shoulder,chestAxes);J(l,shoulder,limb(shoulder,arm.mid));J(l+1,arm.mid,limb(arm.mid,arm.end));J(l+2,arm.end,[ax,ay,az])
  const handOut=hands[side]||(hands[side]={})
  Object.assign(handOut,{position:mul(palm,K),palm:normal,direction:dir,elbowPole:poleArm,elbow:joints[l+1].position,
   wrist:joints[l+2].position,shoulder:joints[l].position,elbowFlexion:arm.flex,shape,
   grip:lerp(restGrip,h?.grip??(h&&h.shape==="grip" ? .91 : .04),weight),relaxed:1-weight,point:h&&h.shape==='point'?weight:0,
   contact:mul(add(palm,normal,.017),K),targetCorrection:len(sub(q,palm))*K})
 }
 if(id===19){const l=hands.L;tool("watch",add(root,add(l.wrist,sub(l.elbow,l.wrist),.142)),[0,0,0],1,{axis:unit(sub(l.wrist,l.elbow)),read:signals.readTime})}
 J(15,hip,basis(-sit*hem-(1-sit)*.036,hy*(1-sit)*.84))
 for(let i=16;i<=20;i++)joints[i]=null
 Object.assign(out,{id,name:M.name,time,duration:period,loop,upper:M.upper,weight:overlay,role:null,variant,mode:V.key,
  root:{position:root,yaw:facing},pelvis:{position:joints[0].position,move:mul([dx,dy-.925,dz],K),pitch:hp,yaw:hy,roll:hr},
  chest:{pitch:cp,yaw:cy,roll:cr},head:{pitch:neckP,yaw:neckY,roll:neckR,mouth:mul(mouth,K)},
  pair:null,targets,chair,signals,tools,
  prop,cue,sit,support,stepLength,phase:phase-floor(phase),scale:K,build:C.w})
 return out
}
win.Motions27=Object.freeze({list,sample})
})(typeof window==='undefined'?globalThis:window)

;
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

;
// Props27·28 L1 손잡이 중심 m. 좌표 0.1 mm, 법선 /126, 점 색 /255, 삼각형 Uint16.
window.UPPER26_DATA={"basket":[118,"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"],"wok":[173,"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"],"sampleCup":[85,"AABG/+8AAOh83nQWuwBG/5UAYehN3nQW8gC9AMEAYehN3nQWAAC9ADYBAOh83nQWuwBG/5UAYehN3nQW6QBG/8v/eejk3nQWLgG9ALv/eejk3nQW8gC9AMEAYehN3nQW6QBG/8v/eejk3nQWaABG/yn/NuiQ3nQWhwC9AOn+NuiQ3nQWLgG9ALv/eejk3nQWaABG/yn/NuiQ3nQWmP9G/yn/yuiQ3nQWef+9AOn+yuiQ3nQWhwC9AOn+NuiQ3nQWmP9G/yn/yuiQ3nQWF/9G/8v/h+jk3nQW0v69ALv/h+jk3nQWef+9AOn+yuiQ3nQWF/9G/8v/h+jk3nQWRf9G/5UAn+hN3nQWDv+9AMEAn+hN3nQW0v69ALv/h+jk3nQWRf9G/5UAn+hN3nQWAABG/+8AAOh83nQWAAC9ADYBAOh83nQWDv+9AMEAn+hN3nQWAAC9ADYBKlBYztrS8gC9AMEAKlBYztrS6QDLALoAKlBYztrSAAC9ADYBKlBYztrS6QDLALoAKlBYztrSAADLACoBKlBYztrS8gC9AMEAX1AWztrSLgG9ALv/X1AWztrSIgHLAL7/X1AWztrS8gC9AMEAX1AWztrSIgHLAL7/X1AWztrS6QDLALoAX1AWztrSLgG9ALv/TFDDztrShwC9AOn+TFDDztrSgQDLAPT+TFDDztrSLgG9ALv/TFDDztrSgQDLAPT+TFDDztrSIgHLAL7/TFDDztrShwC9AOn+AFCeztrSef+9AOn+AFCeztrSf//LAPT+AFCeztrShwC9AOn+AFCeztrSf//LAPT+AFCeztrSgQDLAPT+AFCeztrSef+9AOn+tFDDztrS0v69ALv/tFDDztrS3v7LAL7/tFDDztrSef+9AOn+tFDDztrS3v7LAL7/tFDDztrSf//LAPT+tFDDztrS0v69ALv/oVAWztrSDv+9AMEAoVAWztrSF//LALoAoVAWztrS0v69ALv/oVAWztrSF//LALoAoVAWztrS3v7LAL7/oVAWztrSDv+9AMEA1lBYztrSAAC9ADYB1lBYztrSAADLACoB1lBYztrSDv+9AMEA1lBYztrSAADLACoB1lBYztrSF//LALoA1lBYztrSAABG/+8AAH4A3nQWuwBG/5UAAH4A3nQW6QBG/8v/AH4A3nQWAABG/+8AAH4A3nQW6QBG/8v/AH4A3nQWaABG/yn/AH4A3nQWAABG/+8AAH4A3nQWaABG/yn/AH4A3nQWmP9G/yn/AH4A3nQWAABG/+8AAH4A3nQWmP9G/yn/AH4A3nQWF/9G/8v/AH4A3nQWAABG/+8AAH4A3nQWF/9G/8v/AH4A3nQWRf9G/5UAAH4A3nQWAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHwAgACEAIgAjACQAJQAmACcAKAApACoAKwAsAC0ALgAvADAAMQAyADMANAA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUARgBHAEgASQBKAEsATABNAE4ATwBQAFEAUgBTAFQA"],"steelCup":[85,"AABN/kgBAPZ+d46YAAFN/s0AYvZOd46YOQG5AfkAYvZOd46YAAC5AZABAPZ+d46YAAFN/s0AYvZOd46YQAFN/rf/evbkd46YhgG5Aaf/evbkd46YOQG5AfkAYvZOd46YQAFN/rf/evbkd46YjgBN/tj+NvaPd46YrgC5AZj+NvaPd46YhgG5Aaf/evbkd46YjgBN/tj+NvaPd46Ycv9N/tj+yvaPd46YUv+5AZj+yvaPd46YrgC5AZj+NvaPd46Ycv9N/tj+yvaPd46YwP5N/rf/hvbkd46Yev65Aaf/hvbkd46YUv+5AZj+yvaPd46YwP5N/rf/hvbkd46YAP9N/s0AnvZOd46Yx/65AfkAnvZOd46Yev65Aaf/hvbkd46YAP9N/s0AnvZOd46YAABN/kgBAPZ+d46YAAC5AZABAPZ+d46Yx/65AfkAnvZOd46YAAC5AZABMjRnztrSOQG5AfkAMjRnztrSLAHZAe8AMjRnztrSAAC5AZABMjRnztrSLAHZAe8AMjRnztrSAADZAYABMjRnztrSOQG5AfkAcDQaztrShgG5Aaf/cDQaztrSdgHZAav/cDQaztrSOQG5AfkAcDQaztrSdgHZAav/cDQaztrSLAHZAe8AcDQaztrShgG5Aaf/WjS4ztrSrgC5AZj+WjS4ztrSpwDZAab+WjS4ztrShgG5Aaf/WjS4ztrSpwDZAab+WjS4ztrSdgHZAav/WjS4ztrSrgC5AZj+ADSNztrSUv+5AZj+ADSNztrSWf/ZAab+ADSNztrSrgC5AZj+ADSNztrSWf/ZAab+ADSNztrSpwDZAab+ADSNztrSUv+5AZj+pjS4ztrSev65Aaf/pjS4ztrSiv7ZAav/pjS4ztrSUv+5AZj+pjS4ztrSiv7ZAav/pjS4ztrSWf/ZAab+pjS4ztrSev65Aaf/kDQaztrSx/65AfkAkDQaztrS1P7ZAe8AkDQaztrSev65Aaf/kDQaztrS1P7ZAe8AkDQaztrSiv7ZAav/kDQaztrSx/65AfkAzjRnztrSAAC5AZABzjRnztrSAADZAYABzjRnztrSx/65AfkAzjRnztrSAADZAYABzjRnztrS1P7ZAe8AzjRnztrSAABN/kgBAH4Ad46YAAFN/s0AAH4Ad46YQAFN/rf/AH4Ad46YAABN/kgBAH4Ad46YQAFN/rf/AH4Ad46YjgBN/tj+AH4Ad46YAABN/kgBAH4Ad46YjgBN/tj+AH4Ad46Ycv9N/tj+AH4Ad46YAABN/kgBAH4Ad46Ycv9N/tj+AH4Ad46YwP5N/rf/AH4Ad46YAABN/kgBAH4Ad46YwP5N/rf/AH4Ad46YAP9N/s0AAH4Ad46YAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHwAgACEAIgAjACQAJQAmACcAKAApACoAKwAsAC0ALgAvADAAMQAyADMANAA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUARgBHAEgASQBKAEsATABNAE4ATwBQAFEAUgBTAFQA"],"mealTray":[84,"qQDK/jz7AIIAd46YNw7K/jz7AIIAd46YNw7K/sQEAIIAd46YqQDK/jz7AIIAd46YNw7K/sQEAIIAd46YqQDK/sQEAIIAd46YqQDK/sQEALlod46YNw7K/sQEALlod46YJw8oALQFALlod46YqQDK/sQEALlod46YJw8oALQFALlod46Yuf8oALQFALlod46YNw7K/sQEaLkAd46YNw7K/jz7aLkAd46YJw8oAEz6aLkAd46YNw7K/sQEaLkAd46YJw8oAEz6aLkAd46YJw8oALQFaLkAd46YNw7K/jz7ALmYd46YqQDK/jz7ALmYd46Yuf8oAEz6ALmYd46YNw7K/jz7ALmYd46Yuf8oAEz6ALmYd46YJw8oAEz6ALmYd46YqQDK/jz7mLkAd46YqQDK/sQEmLkAd46Yuf8oALQFmLkAd46YqQDK/jz7mLkAd46Yuf8oALQFmLkAd46Yuf8oAEz6mLkAd46Yuf8oALQFAH4AztrSJw8oALQFAH4AztrS1w4oAGQFAH4AztrSuf8oALQFAH4AztrS1w4oAGQFAH4AztrSCQAoAGQFAH4AztrSJw8oALQFAH4AztrSJw8oAEz6AH4AztrS1w4oAJz6AH4AztrSJw8oALQFAH4AztrS1w4oAJz6AH4AztrS1w4oAGQFAH4AztrSJw8oAEz6AH4AztrSuf8oAEz6AH4AztrSCQAoAJz6AH4AztrSJw8oAEz6AH4AztrSCQAoAJz6AH4AztrS1w4oAJz6AH4AztrSuf8oAEz6AH4AztrSuf8oALQFAH4AztrSCQAoAGQFAH4AztrSuf8oAEz6AH4AztrSCQAoAGQFAH4AztrSCQAoAJz6AH4AztrSCQAoAGQFAD2Sd46Y1w4oAGQFAD2Sd46YNw4G/8QEAD2Sd46YCQAoAGQFAD2Sd46YNw4G/8QEAD2Sd46YqQAG/8QEAD2Sd46Y1w4oAGQFkj0Ad46Y1w4oAJz6kj0Ad46YNw4G/zz7kj0Ad46Y1w4oAGQFkj0Ad46YNw4G/zz7kj0Ad46YNw4G/8QEkj0Ad46Y1w4oAJz6AD1ud46YCQAoAJz6AD1ud46YqQAG/zz7AD1ud46Y1w4oAJz6AD1ud46YqQAG/zz7AD1ud46YNw4G/zz7AD1ud46YCQAoAJz6bj0Ad46YCQAoAGQFbj0Ad46YqQAG/8QEbj0Ad46YCQAoAJz6bj0Ad46YqQAG/8QEbj0Ad46YqQAG/zz7bj0Ad46YqQAG/8QEAH4A////Nw4G/8QEAH4A////Nw4G/zz7AH4A////qQAG/8QEAH4A////Nw4G/zz7AH4A////qQAG/zz7AH4A////AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMA"],"dishcloth":[144,"Gvo8AEwE7Xni////EfxsANMD7Xni////Y/wAAO4B7Xni////Gvo8AEwECH77////Y/wAAO4BCH77////bPolAGcCCH77////bPolAGcCB333////Y/wAAO4BB333////zfvl/wkAB333////bPolAGcCIHoG////zfvl/wkAIHoG////1vllAIIAIHoG////1vllAIIAIHoF////zfvl/wkAIHoF////+Pvs/yT+IHoF////1vllAIIAGXv+////+Pvs/yT+GXv+////AfpVAJ3+GXv+////AfpVAJ3+GHv7////+Pvs/yT+GHv7////avzB/z/8GHv7////AfpVAJ3+CHzp////avzB/z/8CHzp////c/r1/7j8CHzp////EfxsANMDH3oA////Cf7u/0kDH3oA////W/7X/2QBH3oA////EfxsANMDA3vl////W/7X/2QBA3vl////Y/wAAO4BA3vl////Y/wAAO4BDX0J////W/7X/2QBDX0J////xf0JAH//DX0J////Y/wAAO4B9n78////xf0JAH//9n78////zfvl/wkA9n78////zfvl/wkA/3sc////xf0JAH///3sc////8P12AJr9/3sc////zfvl/wkA3nn/////8P12AJr93nn/////+Pvs/yT+3nn/////+Pvs/yT+23fu////8P12AJr923fu////Yv5SALX723fu////+Pvs/yT+2Hbs////Yv5SALX72Hbs////avzB/z/82Hbs////Cf7u/0kD5nv+////AABYAK8D5nv+////UgBhAMoB5nv+////Cf7u/0kD4Xr1////UgBhAMoB4Xr1////W/7X/2QB4Xr1////W/7X/2QB3nkD////UgBhAMoB3nkD////vP9CAOX/3nkD////W/7X/2QB7nsS////vP9CAOX/7nsS////xf0JAH//7nsS////xf0JAH//8H0J////vP9CAOX/8H0J////5/9rAAD+8H0J////xf0JAH///Xsb////5/9rAAD+/Xsb////8P12AJr9/Xsb////8P12AJr9B3zq////5/9rAAD+B3zq////WQAMABv8B3zq////8P12AJr9En37////WQAMABv8En37////Yv5SALX7En37////AABYAK8DD335////9wEkAEcED335////SQIAAGICD335////AABYAK8DFnwG////SQIAAGICFnwG////UgBhAMoBFnwG////UgBhAMoBHnjq////SQIAAGICHnjq////swHM/30AHnjq////UgBhAMoBInju////swHM/30AInju////vP9CAOX/Inju////vP9CAOX/Engi////swHM/30AEngi////3gFNAJj+Engi////vP9CAOX/BH0L////3gFNAJj+BH0L////5/9rAAD+BH0L////5/9rAAD+BH4K////3gFNAJj+BH4K////UAJvALP8BH4K////5/9rAAD+8Hrl////UAJvALP88Hrl////WQAMABv88Hrl////9wEkAEcEFnka////7wPZ//cDFnka////QQQzABICFnka////9wEkAEcE8X30////QQQzABIC8X30////SQIAAGIC8X30////SQIAAGIC9X0J////QQQzABIC9X0J////qwNJAC0A9X0J////SQIAAGIC4Xr9////qwNJAC0A4Xr9////swHM/30A4Xr9////swHM/30A6XYm////qwNJAC0A6XYm////1gPvAEj+6XYm////swHM/30A33Yc////1gPvAEj+33Yc////3gFNAJj+33Yc////3gFNAJj+2Xj8////1gPvAEj+2Xj8////SAQEAWP82Xj8////3gFNAJj+3HkA////SAQEAWP83HkA////UAJvALP83HkA////7wPZ//cD6HsK////5gVJAFQD6HsK////OAaBAG8B6HsK////7wPZ//cD83wV////OAaBAG8B83wV////QQQzABIC83wV////QQQzABIC6nz2////OAaBAG8B6nz2////ogVAAIr/6nz2////QQQzABICBH4F////ogVAAIr/BH4F////qwNJAC0ABH4F////qwNJAC0AC3oc////ogVAAIr/C3oc////zQWrAKX9C3oc////qwNJAC0AHXMq////zQWrAKX9HXMq////1gPvAEj+HXMq////1gPvAEj+F3oW////zQWrAKX9F3oW////PwbrAMD7F3oW////1gPvAEj+CH0H////PwbrAMD7CH0H////SAQEAWP8CH0H////AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMAVABVAFYAVwBYAFkAWgBbAFwAXQBeAF8AYABhAGIAYwBkAGUAZgBnAGgAaQBqAGsAbABtAG4AbwBwAHEAcgBzAHQAdQB2AHcAeAB5AHoAewB8AH0AfgB/AIAAgQCCAIMAhACFAIYAhwCIAIkAigCLAIwAjQCOAI8A"],"ticket":[18,"R//9/0oAAH0T////qQH9/0oAAH0T////qQEsABf/AH0T////R//9/0oA/30S////qQEsABf//30S////R/8oABf//30S////R/8oABf//30Q////qQEsABf//30Q////qQFUAOT9/30Q////R/8oABf//n0P////qQFUAOT9/n0P////R/9MAOT9/n0P////R/9MAOT9/n3u////qQFUAOT9/n3u////qQEnALL8/n3u////R/9MAOT9/nzs////qQEnALL8/nzs////R/8bALL8/nzs////AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEA"],"breadTray":[84,"qAAk/3j7AIIAdi0NaA4k/3j7AIIAdi0NaA4k/4gEAIIAdi0NqAAk/3j7AIIAdi0NaA4k/4gEAIIAdi0NqAAk/4gEAIIAdi0NqAAk/4gEAKtddi0NaA4k/4gEAKtddi0NWA8oAHgFAKtddi0NqAAk/4gEAKtddi0NWA8oAHgFAKtddi0NuP8oAHgFAKtddi0NaA4k/4gEXasAdi0NaA4k/3j7XasAdi0NWA8oAIj6XasAdi0NaA4k/4gEXasAdi0NWA8oAIj6XasAdi0NWA8oAHgFXasAdi0NaA4k/3j7AKujdi0NqAAk/3j7AKujdi0NuP8oAIj6AKujdi0NaA4k/3j7AKujdi0NuP8oAIj6AKujdi0NWA8oAIj6AKujdi0NqAAk/3j7o6sAdi0NqAAk/4gEo6sAdi0NuP8oAHgFo6sAdi0NqAAk/3j7o6sAdi0NuP8oAHgFo6sAdi0NuP8oAIj6o6sAdi0NuP8oAHgFAH4AvGMXWA8oAHgFAH4AvGMXCA8oACgFAH4AvGMXuP8oAHgFAH4AvGMXCA8oACgFAH4AvGMXCAAoACgFAH4AvGMXWA8oAHgFAH4AvGMXWA8oAIj6AH4AvGMXCA8oANj6AH4AvGMXWA8oAHgFAH4AvGMXCA8oANj6AH4AvGMXCA8oACgFAH4AvGMXWA8oAIj6AH4AvGMXuP8oAIj6AH4AvGMXCAAoANj6AH4AvGMXWA8oAIj6AH4AvGMXCAAoANj6AH4AvGMXCA8oANj6AH4AvGMXuP8oAIj6AH4AvGMXuP8oAHgFAH4AvGMXCAAoACgFAH4AvGMXuP8oAIj6AH4AvGMXCAAoACgFAH4AvGMXCAAoANj6AH4AvGMXCAAoACgFAE+edi0NCA8oACgFAE+edi0NaA5g/4gEAE+edi0NCAAoACgFAE+edi0NaA5g/4gEAE+edi0NqABg/4gEAE+edi0NCA8oACgFnk8Adi0NCA8oANj6nk8Adi0NaA5g/3j7nk8Adi0NCA8oACgFnk8Adi0NaA5g/3j7nk8Adi0NaA5g/4gEnk8Adi0NCA8oANj6AE9idi0NCAAoANj6AE9idi0NqABg/3j7AE9idi0NCA8oANj6AE9idi0NqABg/3j7AE9idi0NaA5g/3j7AE9idi0NCAAoANj6Yk8Adi0NCAAoACgFYk8Adi0NqABg/4gEYk8Adi0NCAAoANj6Yk8Adi0NqABg/4gEYk8Adi0NqABg/3j7Yk8Adi0NqABg/4gEAH4A////aA5g/4gEAH4A////aA5g/3j7AH4A////qABg/4gEAH4A////aA5g/3j7AH4A////qABg/3j7AH4A////AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMA"],"bouquet":[126,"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"],"plate":[132,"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"],"knit":[124,"AADS+4YBHyR1nykNAADO+SYCHyR1nykNKgjO+QAAHyR1nykNAADS+4YBJVtPnykNKgjO+QAAJVtPnykNPgPS+wAAJVtPnykNPgPS+wAAG0OZnykNKgjO+QAAG0OZnykNAADO+dr9G0OZnykNPgPS+wAANCKSnykNAADO+dr9NCKSnykNAADS+3r+NCKSnykNAADS+3r+4SSLnykNAADO+dr94SSLnykN1vfO+QAA4SSLnykNAADS+3r+21uxnykN1vfO+QAA21uxnykNwvzS+wAA21uxnykNwvzS+wAA5UNnnykN1vfO+QAA5UNnnykNAADO+SYC5UNnnykNwvzS+wAAzCJunykNAADO+SYCzCJunykNAADS+4YBzCJunykNAADO+SYCHv56nykNAAAC8v4BHv56nykNPggC8gAAHv56nykNAADO+SYCIAB6nykNPggC8gAAIAB6nykNKgjO+QAAIAB6nykNKgjO+QAAHgCGnykNPggC8gAAHgCGnykNAAAC8gL+HgCGnykNKgjO+QAAIP6GnykNAAAC8gL+IP6GnykNAADO+dr9IP6GnykNAADO+dr94v6GnykNAAAC8gL+4v6GnykNwvcC8gAA4v6GnykNAADO+dr94ACGnykNwvcC8gAA4ACGnykN1vfO+QAA4ACGnykN1vfO+QAA4gB6nykNwvcC8gAA4gB6nykNAAAC8v4B4gB6nykN1vfO+QAA4P56nykNAAAC8v4B4P56nykNAADO+SYC4P56nykNAAAC8v4BIAR6nykNAAAd52ICIAR6nykNLgkd5wAAIAR6nykNAAAC8v4BHgN6nykNLgkd5wAAHgN6nykNPggC8gAAHgN6nykNPggC8gAAIAOGnykNLgkd5wAAIAOGnykNAAAd5579IAOGnykNPggC8gAAHgSGnykNAAAd5579HgSGnykNAAAC8gL+HgSGnykNAAAC8gL+4ASGnykNAAAd55794ASGnykN0vYd5wAA4ASGnykNAAAC8gL+4gOGnykN0vYd5wAA4gOGnykNwvcC8gAA4gOGnykNwvcC8gAA4AN6nykN0vYd5wAA4AN6nykNAAAd52IC4AN6nykNwvcC8gAA4gR6nykNAAAd52IC4gR6nykNAAAC8v4B4gR6nykNAAAd52ICIwJ5ZxsIAAAA4nYCIwJ5ZxsIcAjY4QAAIwJ5ZxsIAAAd52ICIPx6ZxsIcAjY4QAAIPx6ZxsILgkd5wAAIPx6ZxsILgkd5wAAI/uHZxsIcAjY4QAAI/uHZxsIAAAA4or9I/uHZxsILgkd5wAAIAKGZxsIAAAA4or9IAKGZxsIAAAd5579IAKGZxsIAAAd55793QKHZxsIAAAA4or93QKHZxsIkPfY4QAA3QKHZxsIAAAd55794PyGZxsIkPfY4QAA4PyGZxsI0vYd5wAA4PyGZxsI0vYd5wAA3ft5ZxsIkPfY4QAA3ft5ZxsIAAAA4nYC3ft5ZxsI0vYd5wAA4AJ6ZxsIAAAA4nYC4AJ6ZxsIAAAd52IC4AJ6ZxsI0vYI+Uz/IfSHnykNDvwI+bQAIfSHnykNM/hy7rQAIfSHnykN9/Jy7kz/IfSHnykNYPNy7mD/IviHnykNyvdy7qAAIviHnykNefVt5KAAIviHnykND/Ft5GD/IviHnykN8gMI+Uz/IQyHnykNLgkI+bQAIQyHnykNCQ1y7rQAIQyHnykNzQdy7kz/IQyHnykNNghy7mD/IgiHnykNoAxy7qAAIgiHnykN8Q5t5KAAIgiHnykNhwpt5GD/IgiHnykNJQA+/QAAAAB+ZTMU2//W/QAAAAB+ZTMUofhS+gAAAAB+ZTMU6/i6+QAAAAB+ZTMUJQDW/QAAAAB+ZTMU2/8+/QAAAAB+ZTMUFQe6+QAAAAB+ZTMUXwdS+gAAAAB+ZTMUyf+K/QAAAAB+d46YNwCK/QAAAAB+d46YNwBoAQAAAAB+d46Yyf9oAQAAAAB+d46YAAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMAVABVAFYAVwBYAFkAWgBbAFwAXQBeAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAeAB5AHoAeAB6AHsA"],"robotVacuum":[115,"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"],"gamepad":[82,"dP95/5QCAAB+AgwOeAV5/5QCAAB+AgwOeAX/AJQCAAB+AgwOdP//AJQCAAB+AgwOeAV5/5QCfgAAAgsNeAV5/4j/fgAAAgsNeAX/AIj/fgAAAgsNeAX/AJQCfgAAAgsNeAV5/4j/AACCAgsNdP95/4j/AACCAgsNdP//AIj/AACCAgsNeAX/AIj/AACCAgsNdP95/4j/ggAAAgsNdP95/5QCggAAAgsNdP//AJQCggAAAgsNdP//AIj/ggAAAgsNdP//AJQCAH4A////eAX/AJQCAH4A////eAX/AIj/AH4A////dP//AIj/AH4A////dP95/4j/AIIAAgkLeAV5/4j/AIIAAgkLeAV5/5QCAIIAAgkLdP95/5QCAIIAAgkLbABs/5ABBYMTBAkKr//1/6wBjtolBAkK5/59/77+jtolBAkKpP/0/qL+BYMTBAkKr//1/6wBjtolBAkK7P/SAHgBtGUEBAkKJP9aAIr+tGUEBAkK5/59/77+jtolBAkK7P/SAHgBtGUEBAkKzwDSADwBRGXeBAkKBwBaAE7+RGXeBAkKJP9aAIr+tGUEBAkKzwDSADwBRGXeBAkKHgH1/0oBddrnBAkKVgB9/1z+ddrnBAkKBwBaAE7+RGXeBAkKHgH1/0oBddrnBAkKbABs/5ABBYMTBAkKpP/0/qL+BYMTBAkKVgB9/1z+ddrnBAkKpP/0/qL+4O2IBAkK5/59/77+4O2IBAkKJP9aAIr+4O2IBAkKpP/0/qL+4O2IBAkKJP9aAIr+4O2IBAkKBwBaAE7+4O2IBAkKpP/0/qL+4O2IBAkKBwBaAE7+4O2IBAkKVgB9/1z+4O2IBAkKgARs/5AB+4MTBAkKzgP1/0oBi9rnBAkKlgR9/1z+i9rnBAkKSAX0/qL++4MTBAkKzgP1/0oBi9rnBAkKHQTSADwBvGXeBAkK5QRaAE7+vGXeBAkKlgR9/1z+i9rnBAkKHQTSADwBvGXeBAkKAAXSAHgBTGUEBAkKyAVaAIr+TGUEBAkK5QRaAE7+vGXeBAkKAAXSAHgBTGUEBAkKPQX1/6wBctolBAkKBQZ9/77+ctolBAkKyAVaAIr+TGUEBAkKPQX1/6wBctolBAkKgARs/5AB+4MTBAkKSAX0/qL++4MTBAkKBQZ9/77+ctolBAkKSAX0/qL+IO2IBAkKlgR9/1z+IO2IBAkK5QRaAE7+IO2IBAkKSAX0/qL+IO2IBAkK5QRaAE7+IO2IBAkKyAVaAIr+IO2IBAkKSAX0/qL+IO2IBAkKyAVaAIr+IO2IBAkKBQZ9/77+IO2IBAkKAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALwAwADEAMgAzADQANQA2ADcANQA3ADgAOQA6ADsAOQA7ADwAPQA+AD8APQA/AEAAQQBCAEMAQQBDAEQARQBGAEcARQBHAEgASQBKAEsATABNAE4ATwBQAFEA"],"microphone":[118,"AAD+/HgAAPp+BAUIcgD+/CUAePonBAUItQCKAjsAePonBAUIAACKAr4AAPp+BAUIcgD+/CUAePonBAUIRwD+/J//SvqaBAUIcACKAmb/SvqaBAUItQCKAjsAePonBAUIRwD+/J//SvqaBAUIuf/+/J//tvqaBAUIkP+KAmb/tvqaBAUIcACKAmb/SvqaBAUIuf/+/J//tvqaBAUIjv/+/CUAiPonBAUIS/+KAjsAiPonBAUIkP+KAmb/tvqaBAUIjv/+/CUAiPonBAUIAAD+/HgAAPp+BAUIAACKAr4AAPp+BAUIS/+KAjsAiPonBAUIjv/+/CUAAIIABAkKuf/+/J//AIIABAkKRwD+/J//AIIABAkKjv/+/CUAAIIABAkKRwD+/J//AIIABAkKcgD+/CUAAIIABAkKjv/+/CUAAIIABAkKcgD+/CUAAIIABAkKAAD+/HgAAIIABAkKAACKAr4AACN5vGMXtQCKAjsAcyMlvGMXogDQAjUAcyMlvGMXAADQAqoAACN5vGMXtQCKAjsAcyMlvGMXcACKAmb/RyOevGMXZADQAnb/RyOevGMXogDQAjUAcyMlvGMXcACKAmb/RyOevGMXkP+KAmb/uSOevGMXnP/QAnb/uSOevGMXZADQAnb/RyOevGMXkP+KAmb/uSOevGMXS/+KAjsAjSMlvGMXXv/QAjUAjSMlvGMXnP/QAnb/uSOevGMXS/+KAjsAjSMlvGMXAACKAr4AACN5vGMXAADQAqoAACN5vGMXXv/QAjUAjSMlvGMXAADQAqoAAL1r////ogDQAjUAZb0h////FAGOA1oAZb0h////AACOAyIBAL1r////ogDQAjUAZb0h////ZADQAnb/P72q////qgCOAxX/P72q////FAGOA1oAZb0h////ZADQAnb/P72q////nP/QAnb/wb2q////Vv+OAxX/wb2q////qgCOAxX/P72q////nP/QAnb/wb2q////Xv/QAjUAm70h////7P6OA1oAm70h////Vv+OAxX/wb2q////Xv/QAjUAm70h////AADQAqoAAL1r////AACOAyIBAL1r////7P6OA1oAm70h////AACOAyIBABt7////FAGOA1oAdRsm////5AB0BEoAdRsm////AAB0BPAAABt7////FAGOA1oAdRsm////qgCOAxX/SBuc////jQB0BD7/SBuc////5AB0BEoAdRsm////qgCOAxX/SBuc////Vv+OAxX/uBuc////c/90BD7/uBuc////jQB0BD7/SBuc////Vv+OAxX/uBuc////7P6OA1oAixsm////HP90BEoAixsm////c/90BD7/uBuc////7P6OA1oAixsm////AACOAyIBABt7////AAB0BPAAABt7////HP90BEoAixsm////AAB0BPAAAGpE////5AB0BEoAQWoV////QwDiBBYAQWoV////AADiBEYAAGpE////5AB0BEoAQWoV////jQB0BD7/KGrJ////KQDiBMf/KGrJ////QwDiBBYAQWoV////jQB0BD7/KGrJ////c/90BD7/2GrJ////1//iBMf/2GrJ////KQDiBMf/KGrJ////c/90BD7/2GrJ////HP90BEoAv2oV////vf/iBBYAv2oV////1//iBMf/2GrJ////HP90BEoAv2oV////AAB0BPAAAGpE////AADiBEYAAGpE////vf/iBBYAv2oV////AADiBEYAAH4Ad46YQwDiBBYAAH4Ad46YKQDiBMf/AH4Ad46YAADiBEYAAH4Ad46YKQDiBMf/AH4Ad46Y1//iBMf/AH4Ad46YAADiBEYAAH4Ad46Y1//iBMf/AH4Ad46Yvf/iBBYAAH4Ad46YAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFwAYABkAGgAbABwAHQAeAB8AHQAfACAAIQAiACMAIQAjACQAJQAmACcAJQAnACgAKQAqACsAKQArACwALQAuAC8ALQAvADAAMQAyADMAMQAzADQANQA2ADcANQA3ADgAOQA6ADsAOQA7ADwAPQA+AD8APQA/AEAAQQBCAEMAQQBDAEQARQBGAEcARQBHAEgASQBKAEsASQBLAEwATQBOAE8ATQBPAFAAUQBSAFMAUQBTAFQAVQBWAFcAVQBXAFgAWQBaAFsAWQBbAFwAXQBeAF8AXQBfAGAAYQBiAGMAYQBjAGQAZQBmAGcAZQBnAGgAaQBqAGsAaQBrAGwAbQBuAG8AcABxAHIAcwB0AHUA"],"wineGlass":[85,"AADG/V4BAH4Ad46YTQHG/WwAAH4Ad46YzgDG/eX+AH4Ad46YAADG/V4BAH4Ad46YzgDG/eX+AH4Ad46YMv/G/eX+AH4Ad46YAADG/V4BAH4Ad46YMv/G/eX+AH4Ad46Ys/7G/WwAAH4Ad46YAADQ/c7/kwDBLD9H1f/Q/RkAkwDBLD9H1f/MARkAkwDBLD9HAADQ/c7/kwDBLD9H1f/MARkAkwDBLD9HAADMAc7/kwDBLD9H1f/Q/RkAAAB+LD9HKwDQ/RkAAAB+LD9HKwDMARkAAAB+LD9H1f/Q/RkAAAB+LD9HKwDMARkAAAB+LD9H1f/MARkAAAB+LD9HKwDQ/RkAbQDBLD9HAADQ/c7/bQDBLD9HAADMAc7/bQDBLD9HKwDQ/RkAbQDBLD9HAADMAc7/bQDBLD9HKwDMARkAbQDBLD9HAADMAZYAAOh8TQkUdQDMAV4AYehNTQkUIQEiBucAYehNTQkUAAAiBnIBAOh8TQkUdQDMAV4AYehNTQkUkgDMAd//eOjkTQkUaQEiBq7/eOjkTQkUIQEiBucAYehNTQkUkgDMAd//eOjkTQkUQQDMAXn/NuiRTQkUoQAiBrP+NuiRTQkUaQEiBq7/eOjkTQkUQQDMAXn/NuiRTQkUv//MAXn/yuiRTQkUX/8iBrP+yuiRTQkUoQAiBrP+NuiRTQkUv//MAXn/yuiRTQkUbv/MAd//iOjkTQkUl/4iBq7/iOjkTQkUX/8iBrP+yuiRTQkUbv/MAd//iOjkTQkUi//MAV4An+hNTQkU3/4iBucAn+hNTQkUl/4iBq7/iOjkTQkUi//MAV4An+hNTQkUAADMAZYAAOh8TQkUAAAiBnIBAOh8TQkU3/4iBucAn+hNTQkUAAA6AgAAAAB+ztrSTQEsAwAAAAB+ztrSMAE1AwAAAAB+ztrSAAA6AgAAAAB+ztrSMAE1AwAAAAB+ztrSAABYAgAAAAB+ztrSTQEsAwAAAAB+ztrSzgCzBAAAAAB+ztrSvACbBAAAAAB+ztrSTQEsAwAAAAB+ztrSvACbBAAAAAB+ztrSMAE1AwAAAAB+ztrSzgCzBAAAAAB+ztrSMv+zBAAAAAB+ztrSRP+bBAAAAAB+ztrSzgCzBAAAAAB+ztrSRP+bBAAAAAB+ztrSvACbBAAAAAB+ztrSMv+zBAAAAAB+ztrSs/4sAwAAAAB+ztrS0P41AwAAAAB+ztrSMv+zBAAAAAB+ztrS0P41AwAAAAB+ztrSRP+bBAAAAAB+ztrSs/4sAwAAAAB+ztrSAAA6AgAAAAB+ztrSAABYAgAAAAB+ztrSs/4sAwAAAAB+ztrSAABYAgAAAAB+ztrS0P41AwAAAAB+ztrSAAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AGwAdAB4AHwAgACEAHwAhACIAIwAkACUAIwAlACYAJwAoACkAJwApACoAKwAsAC0AKwAtAC4ALwAwADEALwAxADIAMwA0ADUAMwA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUARgBHAEgASQBKAEsATABNAE4ATwBQAFEAUgBTAFQA"],"bill":[28,"iP/E//UAAAB+AgwOOATE//UAAAB+AgwOOAQoAPUAAAB+AgwOiP8oAPUAAAB+AgwOOATE//UAfgAAAgsNOATE/1P4fgAAAgsNOAQoAFP4fgAAAgsNOAQoAPUAfgAAAgsNOATE/1P4AACCAgsNiP/E/1P4AACCAgsNiP8oAFP4AACCAgsNOAQoAFP4AACCAgsNiP/E/1P4ggAAAgsNiP/E//UAggAAAgsNiP8oAPUAggAAAgsNiP8oAFP4ggAAAgsNiP8oAPUAAH4AAgwOOAQoAPUAAH4AAgwOOAQoAFP4AH4AAgwOiP8oAFP4AH4AAgwOiP/E/1P4AIIAAgkLOATE/1P4AIIAAgkLOATE//UAAIIAAgkLiP/E//UAAIIAAgkLCgBQAG4AAH4A////tgNQAG4AAH4A////tgNQAMr5AH4A////CgBQAMr5AH4A////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsA"],"largeDoll":[190,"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"],"sketchbook":[44,"Zf+f/9ACAAB+AgwOgQuf/9ACAAB+AgwOgQs0ANACAAB+AgwOZf80ANACAAB+AgwOgQuf/9ACfgAAAgsNgQuf/xD6fgAAAgsNgQs0ABD6fgAAAgsNgQs0ANACfgAAAgsNgQuf/xD6AACCAgsNZf+f/xD6AACCAgsNZf80ABD6AACCAgsNgQs0ABD6AACCAgsNZf+f/xD6ggAAAgsNZf+f/9ACggAAAgsNZf80ANACggAAAgsNZf80ABD6ggAAAgsNZf80ANACAH4AAgwOgQs0ANACAH4AAgwOgQs0ABD6AH4AAgwOZf80ABD6AH4AAgwOZf+f/xD6AIIAAgkLgQuf/xD6AIIAAgkLgQuf/9ACAIIAAgkLZf+f/9ACAIIAAgkL2P80AFgCAAB+/+e1Dgs0AFgCAAB+/+e1DgtJAFgCAAB+/+e12P9JAFgCAAB+/+e1Dgs0AFgCfgAA9d2tDgs0ANj6fgAA9d2tDgtJANj6fgAA9d2tDgtJAFgCfgAA9d2tDgs0ANj6AACC5dCj2P80ANj6AACC5dCj2P9JANj6AACC5dCjDgtJANj6AACC5dCj2P80ANj6ggAA8Nmq2P80AFgCggAA8Nmq2P9JAFgCggAA8Nmq2P9JANj6ggAA8Nmq2P9JAFgCAH4A////DgtJAFgCAH4A////DgtJANj6AH4A////2P9JANj6AH4A////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsA"],"approvalBoard":[48,"if/G/7AEAAB+MAsN1QjG/7AEAAB+MAsN1QgfALAEAAB+MAsNif8fALAEAAB+MAsN1QjG/7AEfgAALgsN1QjG/zD4fgAALgsN1QgfADD4fgAALgsN1QgfALAEfgAALgsN1QjG/zD4AACCKwoMif/G/zD4AACCKwoMif8fADD4AACCKwoM1QgfADD4AACCKwoMif/G/zD4ggAALQoMif/G/7AEggAALQoMif8fALAEggAALQoMif8fADD4ggAALQoMif8fALAEAH4AMAsN1QgfALAEAH4AMAsN1QgfADD4AH4AMAsNif8fADD4AH4AMAsNif/G/zD4AIIAJQkK1QjG/zD4AIIAJQkK1QjG/7AEAIIAJQkKif/G/7AEAIIAJQkKbQJSAFf5AH4Ad46Y8QVSAFf5AH4Ad46Y8QVSAHH4AH4Ad46YbQJSAHH4AH4Ad46Y/P8fAEwEAAB+/+e1YggfAEwEAAB+/+e1YggzAEwEAAB+/+e1/P8zAEwEAAB+/+e1YggfAEwEfgAA9d2tYggfAAz5fgAA9d2tYggzAAz5fgAA9d2tYggzAEwEfgAA9d2tYggfAAz5AACC5dCj/P8fAAz5AACC5dCj/P8zAAz5AACC5dCjYggzAAz5AACC5dCj/P8fAAz5ggAA8Nmq/P8fAEwEggAA8Nmq/P8zAEwEggAA8Nmq/P8zAAz5ggAA8Nmq/P8zAEwEAH4A////YggzAEwEAH4A////YggzAAz5AH4A/////P8zAAz5AH4A////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8A"],"glasses":[116,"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"],"audioGuide":[60,"tv7u/XgAAAB+AgwOSgHu/XgAAAB+AgwOSgG2A3gAAAB+AgwOtv62A3gAAAB+AgwOSgHu/XgAfgAAAgsNSgHu/Yj/fgAAAgsNSgG2A4j/fgAAAgsNSgG2A3gAfgAAAgsNSgHu/Yj/AACCAgsNtv7u/Yj/AACCAgsNtv62A4j/AACCAgsNSgG2A4j/AACCAgsNtv7u/Yj/ggAAAgsNtv7u/XgAggAAAgsNtv62A3gAggAAAgsNtv62A4j/ggAAAgsNtv62A3gAAH4AAgwOSgG2A3gAAH4AAgwOSgG2A4j/AH4AAgwOtv62A4j/AH4AAgwOtv7u/Yj/AIIAAgkLSgHu/Yj/AIIAAgkLSgHu/XgAAIIAAgkLtv7u/XgAAIIAAgkL7f4MA4cAAAB+vGMXEwEMA4cAAAB+vGMXEwGsA4cAAAB+vGMX7f6sA4cAAAB+vGMXEwEMA4cAfgAAtV8WEwEMA3n/fgAAtV8WEwGsA3n/fgAAtV8WEwGsA4cAfgAAtV8WEwEMA3n/AACCqVkU7f4MA3n/AACCqVkU7f6sA3n/AACCqVkUEwGsA3n/AACCqVkU7f4MA3n/ggAAsV0V7f4MA4cAggAAsV0V7f6sA4cAggAAsV0V7f6sA3n/ggAAsV0V7f6sA4cAAH4AvGMXEwGsA4cAAH4AvGMXEwGsA3n/AH4AvGMX7f6sA3n/AH4AvGMX7f4MA3n/AIIAk00SEwEMA3n/AIIAk00SEwEMA4cAAIIAk00S7f4MA4cAAIIAk00ScP+oAwAAAAB+BWNDoP+cAwAAAAB+BWNDGACuBQAAAAB+BWND6P+6BQAAAAB+BWNDYACcAwAAAAB+BWNDkACoAwAAAAB+BWNDGAC6BQAAAAB+BWND6P+uBQAAAAB+BWND8v4k/3wAAAB+////DgEk/3wAAAB+////DgH4AnwAAAB+////8v74AnwAAAB+////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsA"],"documents":[44,"if/V/rAEAAB+q6qa1QjV/rAEAAB+q6qa1QihALAEAAB+q6qaif+hALAEAAB+q6qa1QjV/rAEfgAApaOU1QjV/jD4fgAApaOU1QihADD4fgAApaOU1QihALAEfgAApaOU1QjV/jD4AACCmpmLif/V/jD4AACCmpmLif+hADD4AACCmpmL1QihADD4AACCmpmLif/V/jD4ggAAoZ+Rif/V/rAEggAAoZ+Rif+hALAEggAAoZ+Rif+hADD4ggAAoZ+Rif+hALAEAH4Aq6qa1QihALAEAH4Aq6qa1QihADD4AH4Aq6qaif+hADD4AH4Aq6qaif/V/jD4AIIAhoR41QjV/jD4AIIAhoR41QjV/rAEAIIAhoR4if/V/rAEAIIAhoR4/P+hAEwEAAB+/+e1YgihAEwEAAB+/+e1Ygi1AEwEAAB+/+e1/P+1AEwEAAB+/+e1YgihAEwEfgAA9d2tYgihAAz5fgAA9d2tYgi1AAz5fgAA9d2tYgi1AEwEfgAA9d2tYgihAAz5AACC5dCj/P+hAAz5AACC5dCj/P+1AAz5AACC5dCjYgi1AAz5AACC5dCj/P+hAAz5ggAA8Nmq/P+hAEwEggAA8Nmq/P+1AEwEggAA8Nmq/P+1AAz5ggAA8Nmq/P+1AEwEAH4A////Ygi1AEwEAH4A////Ygi1AAz5AH4A/////P+1AAz5AH4A////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsA"],"tote":[100,"pvkw7XL9AIIAci4TWgYw7XL9AIIAci4TWgYw7Y4CAIIAci4Tpvkw7XL9AIIAci4TWgYw7Y4CAIIAci4Tpvkw7Y4CAIIAci4Tpvkw7Y4CAP1+ci4TWgYw7Y4CAP1+ci4TWAeg9bwCAP1+ci4Tpvkw7Y4CAP1+ci4TWAeg9bwCAP1+ci4TqPig9bwCAP1+ci4TWgYw7Y4CffEAci4TWgYw7XL9ffEAci4TWAeg9UT9ffEAci4TWgYw7Y4CffEAci4TWAeg9UT9ffEAci4TWAeg9bwCffEAci4TWgYw7XL9AP2Cci4Tpvkw7XL9AP2Cci4TqPig9UT9AP2Cci4TWgYw7XL9AP2Cci4TqPig9UT9AP2Cci4TWAeg9UT9AP2Cci4Tpvkw7XL9g/EAci4Tpvkw7Y4Cg/EAci4TqPig9bwCg/EAci4Tpvkw7XL9g/EAci4TqPig9bwCg/EAci4TqPig9UT9g/EAci4TqPig9bwCABx7YCcRWAeg9bwCABx7YCcRowdw+BYCABx7YCcRqPig9bwCABx7YCcRowdw+BYCABx7YCcRXfhw+BYCABx7YCcRWAeg9bwCffMAYCcRWAeg9UT9ffMAYCcRowdw+Or9ffMAYCcRWAeg9bwCffMAYCcRowdw+Or9ffMAYCcRowdw+BYCffMAYCcRWAeg9UT9AByFYCcRqPig9UT9AByFYCcRXfhw+Or9AByFYCcRWAeg9UT9AByFYCcRXfhw+Or9AByFYCcRowdw+Or9AByFYCcRqPig9UT9g/MAYCcRqPig9bwCg/MAYCcRXfhw+BYCg/MAYCcRqPig9UT9g/MAYCcRXfhw+BYCg/MAYCcRXfhw+Or9g/MAYCcRXfhw+BYCAH4ABAkKowdw+BYCAH4ABAkKowdw+Or9AH4ABAkKXfhw+BYCAH4ABAkKowdw+Or9AH4ABAkKXfhw+Or9AH4ABAkKlQPU9679A+18ci4TMwTs9679A+18ci4TdQOz/HD+A+18ci4T1wKa/HD+A+18ci4T4wJ7/HD+CfJ9ci4TaQPT/HD+CfJ9ci4TdwHG/+j+CfJ9ci4T8QBu/+j+CfJ9ci4TNAFK/+j+AAB+ci4TNAHq/+j+AAB+ci4TzP7q/+j+AAB+ci4TzP5K/+j+AAB+ci4TD/9u/+j+9/J9ci4Tif7G/+j+9/J9ci4Tl/zT/HD+9/J9ci4THf17/HD+9/J9ci4TKf2a/HD+/e18ci4Ti/yz/HD+/e18ci4Tzfvs9679/e18ci4Ta/zU9679/e18ci4TlQPU91IC/RN8ci4TMwTs91IC/RN8ci4TdQOz/JAB/RN8ci4T1wKa/JAB/RN8ci4T4wJ7/JAB9w59ci4TaQPT/JAB9w59ci4TdwHG/xgB9w59ci4T8QBu/xgB9w59ci4TNAFK/xgBAAB+ci4TNAHq/xgBAAB+ci4TzP7q/xgBAAB+ci4TzP5K/xgBAAB+ci4TD/9u/xgBCQ59ci4Tif7G/xgBCQ59ci4Tl/zT/JABCQ59ci4THf17/JABCQ59ci4TKf2a/JABAxN8ci4Ti/yz/JABAxN8ci4Tzfvs91ICAxN8ci4Ta/zU91ICAxN8ci4TAAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAGwAcAB0AHgAfACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMARABFAEYARABGAEcASABJAEoASABKAEsATABNAE4ATABOAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AYABhAGIAYABiAGMA"],"laptop":[60,"ef+6/zUCAAB+LD9H7wu6/zUCAAB+LD9H7wtGADUCAAB+LD9Hef9GADUCAAB+LD9H7wu6/zUCfgAAKjxE7wu6/5P5fgAAKjxE7wtGAJP5fgAAKjxE7wtGADUCfgAAKjxE7wu6/5P5AACCJzlAef+6/5P5AACCJzlAef9GAJP5AACCJzlA7wtGAJP5AACCJzlAef+6/5P5ggAAKTtDef+6/zUCggAAKTtDef9GADUCggAAKTtDef9GAJP5ggAAKTtDef9GADUCAH4ALD9H7wtGADUCAH4ALD9H7wtGAJP5AH4ALD9Hef9GAJP5AH4ALD9Hef+6/5P5AIIAIjE37wu6/5P5AIIAIjE37wu6/zUCAIIAIjE3ef+6/zUCAIIAIjE3IwBJABD/AH4A////RQtJABD/AH4A////RQtJAIj6AH4A////IwBJAIj6AH4A////egNJAMwBAH4Ad46Y7gdJAMwBAH4Ad46Y7gdJADj/AH4Ad46YegNJADj/AH4Ad46Yef83CKb2AHbTAgwO7ws3CKb2AHbTAgwO7wsWCFL2AHbTAgwOef8WCFL2AHbTAgwO7ws3CKb2fgAAAgsN7wtYALH5fgAAAgsN7ws4AF35fgAAAgsN7wsWCFL2fgAAAgsN7wtYALH5AIotAgsNef9YALH5AIotAgsNef84AF35AIotAgsN7ws4AF35AIotAgsNef9YALH5ggAAAgsNef83CKb2ggAAAgsNef8WCFL2ggAAAgsNef84AF35ggAAAgsNef8WCFL2ANOKAgwO7wsWCFL2ANOKAgwO7ws4AF35ANOKAgwOef84AF35ANOKAgwOef9YALH5AC12AgkL7wtYALH5AC12AgkL7ws3CKb2AC12AgkLef83CKb2AC12AgkL2P+2AI/5AC12////kAu2AI/5AC12////kAu1B9r2AC12////2P+1B9r2AC12////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsA"],"camera":[82,"D/s+/psAAAB+BAkKpQA+/psAAAB+BAkKpQDCAZsAAAB+BAkKD/vCAZsAAAB+BAkKpQA+/psAfgAABAgKpQA+/q39fgAABAgKpQDCAa39fgAABAgKpQDCAZsAfgAABAgKpQA+/q39AACC////D/s+/q39AACC////D/vCAa39AACC////pQDCAa39AACC////D/s+/q39ggAABAgKD/s+/psAggAABAgKD/vCAZsAggAABAgKD/vCAa39ggAABAgKD/vCAZsAAH4ABAkKpQDCAZsAAH4ABAkKpQDCAa39AH4ABAkKD/vCAa39AH4ABAkKD/s+/q39AIIAAwcIpQA+/q39AIIAAwcIpQA+/psAAIIAAwcID/s+/psAAIIAAwcIYv1w/loAAIIALD9Hqv4O/1oAY7EALD9Hqv4O/2YDY7EALD9HYv1w/mYDAIIALD9Hqv4O/1oAY7EALD9H+/5xAFoAexwALD9H+/5xAGYDexwALD9Hqv4O/2YDY7EALD9H+/5xAFoAexwALD9HGP6OAVoAN3IALD9HGP6OAWYDN3IALD9H+/5xAGYDexwALD9HGP6OAVoAN3IALD9HrPyOAVoAyXIALD9HrPyOAWYDyXIALD9HGP6OAWYDN3IALD9HrPyOAVoAyXIALD9HyftxAFoAhRwALD9HyftxAGYDhRwALD9HrPyOAWYDyXIALD9HyftxAFoAhRwALD9HGvwO/1oAnbEALD9HGvwO/2YDnbEALD9HyftxAGYDhRwALD9HGvwO/1oAnbEALD9HYv1w/loAAIIALD9HYv1w/mYDAIIALD9HGvwO/2YDnbEALD9HYv1w/mYDAAB+LD9Hqv4O/2YDAAB+LD9H+/5xAGYDAAB+LD9HYv1w/mYDAAB+LD9H+/5xAGYDAAB+LD9HGP6OAWYDAAB+LD9HYv1w/mYDAAB+LD9HGP6OAWYDAAB+LD9HrPyOAWYDAAB+LD9HYv1w/mYDAAB+LD9HrPyOAWYDAAB+LD9HyftxAGYDAAB+LD9HYv1w/mYDAAB+LD9HyftxAGYDAAB+LD9HGvwO/2YDAAB+LD9HYv2s/nADAAB+////e/40/3ADAAB+////wf5kAHADAAB+////Yv2s/nADAAB+////wf5kAHADAAB+/////v1YAXADAAB+////Yv2s/nADAAB+/////v1YAXADAAB+////xvxYAXADAAB+////Yv2s/nADAAB+////xvxYAXADAAB+////A/xkAHADAAB+////Yv2s/nADAAB+////A/xkAHADAAB+////Sfw0/3ADAAB+////AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUARgBHAEgASQBKAEsATABNAE4ATwBQAFEA"],"cakeSlice":[38,"AACkAWj8AH4A////Vv6kAX8AAH4A////b/+kAckAAH4A////Vv5c/n8A4AB6////b/9c/skA4AB6////b/+kAckA4AB6////Vv6kAX8A4AB6////AABc/mj8AIIA/+e1b/9c/skAAIIA/+e1Vv5c/n8AAIIA/+e1AACkAWj8AH4A////b/+kAckAAH4A////kQCkAckAAH4A////b/9c/skAAAB+////kQBc/skAAAB+////kQCkAckAAAB+////b/+kAckAAAB+////AABc/mj8AIIA/+e1kQBc/skAAIIA/+e1b/9c/skAAIIA/+e1AACkAWj8AH4A////kQCkAckAAH4A////qgGkAX8AAH4A////kQBc/skAIAB6////qgFc/n8AIAB6////qgGkAX8AIAB6////kQCkAckAIAB6////AABc/mj8AIIA/+e1qgFc/n8AAIIA/+e1kQBc/skAAIIA/+e1AABc/mj8iwDQ////Vv5c/n8AiwDQ////Vv6kAX8AiwDQ////AACkAWj8iwDQ////AABc/mj8iwAw////qgFc/n8AiwAw////qgGkAX8AiwAw////AACkAWj8iwAw////AAABAAIAAwAEAAUAAwAFAAYABwAIAAkACgALAAwADQAOAA8ADQAPABAAEQASABMAFAAVABYAFwAYABkAFwAZABoAGwAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUA"]};

;
// 이 층에 필요한 물건만 staff6의 손 물건 인스턴스에 싣는다.
;(function(G){
 const src=[G.Motions27,G.Motions28],byName=new Map()
 for(const m of src)for(const d of m.list)byName.set(d.name,m)
 let items=[],orig
 G.Upper26={
   select(config){
     items=[...new Set((config?.choices||[]).map(v=>v.item).filter(k=>G.UPPER26_DATA[k]))]
     if(!orig){
       orig=G.Motions26
       G.Motions26={...orig,list:orig.list.concat(...src.map(s=>s.list)),
        sample:(k,...a)=>(byName.get(k)||orig).sample(k,...a)}
     }
   },
   items:()=>items,has:k=>byName.has(k)||!!orig?.list.some(v=>v.name===k),
   fill(k,p,n,c){
     const data=G.UPPER26_DATA[k];if(!data)return
     const [count,bin]=data,b=Uint8Array.from(atob(bin),v=>v.charCodeAt(0)),a=new DataView(b.buffer)
     for(let j=12*count;j<b.length;j+=2){
       const i=a.getUint16(j,true)*12
       for(let u=0;u<3;u++){p.push(a.getInt16(i+2*u,true)/10000);n.push(a.getInt8(i+6+u)/126);c.push(b[i+9+u]/255)}
     }
   },
   prop(P,o,t,T){
     const k=P.item,hand=o.hands.R.position,other=o.hands.L.position
     if(!k)return o.prop
     const mid=hand.map((x,i)=>(x+other[i])*.5)
     let position=hand,rotation=[0,0,0]
     if(k==='robotVacuum')position=[.38-.76*t/T,.007,.365]
     if(k==='basket'){const h=o.joints[2].position;position=[h[0],h[1]+.09,h[2]];rotation=[Math.PI,0,0]}
     if(k==='gamepad'||k==='sketchbook'||k==='largeDoll'||k==='mealTray')position=mid
     if(k==='wok')rotation=[Math.sin(6*t)*.24,0,.13*Math.sin(4*t)]
     if(k==='sketchbook')rotation=[1.05,0,0]
     if(k==='steelCup'||k==='wineGlass')rotation=[-.11,0,.18]
     if(k==='knit')position=o.prop?.position||mid
     return {type:k,position,rotation,weight:t>.18&&t<T-.18?1:0}
   }
 }
})(window)
