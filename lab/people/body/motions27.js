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
