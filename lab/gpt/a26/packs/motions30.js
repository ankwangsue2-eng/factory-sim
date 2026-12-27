/* AN'S r147. Clip-space metres, seconds. R=-X, Y up, Z forward. Explicit activation only. */
(function(G){
'use strict'
const {sin,cos,PI,sqrt,abs,min,max,hypot,acos,atan2}=Math,D=PI/180
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],I=[X,Y,Z]
function add(a,b,t=1){return [a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]}
const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const len=a=>hypot(...a),unit=(a,alt=Y)=>len(a)>1e-9?mul(a,1/len(a)):alt
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const reject=(x,n)=>sub(x,mul(n,dot(n,x))),mix=(a,b,t)=>add(a,sub(b,a),t)
const lim=(x,l=0,h=1)=>min(h,max(l,x)),s=x=>(x=lim(x),x*x*(3-2*x)),e=(x,a,b)=>s((x-a)/(b-a)),pulse=(x,a,b,c,d)=>e(x,a,b)*(1-e(x,c,d))
const rot=(v,t)=>[v[0]*cos(t)+v[2]*sin(t),v[1],-v[0]*sin(t)+v[2]*cos(t)]
const basis=(p,y,r=0)=>[rot([cos(r),-sin(r),0],y),rot([cos(p)*sin(r),cos(p)*cos(r),sin(p)],y),rot([-sin(p)*sin(r),-sin(p)*cos(r),cos(p)],y)]
const vec=(m,p)=>add(add(mul(m[0],p[0]),m[1],p[1]),m[2],p[2]),prod=(a,b)=>b.map(x=>vec(a,x))
function along(t,...keys){
 for(let i=1;i<keys.length;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],e(t,keys[i-1][0],keys[i][0]))
 return keys[keys.length-1][1]
}
function ik(a,q,l,r,pole,stop){
 const n=unit(sub(q,a),[0,-1,0]),d=lim(len(sub(q,a)),sqrt(l*l+r*r+2*l*r*cos(stop*D)),l+r-.0001)
 const u=(l*l-r*r+d*d)/2/d,b=unit(reject(pole,n),Z)
 return [add(add(a,n,u),b,sqrt(max(0,l*l-u*u))),add(a,n,d),acos(lim((d*d-l*l-r*r)/(2*l*r),-1,1))]
}
function limb(a,b,x=X){
 const y=unit(sub(b,a)),u=unit(reject(x,y),unit(reject(Z,y),X))
 return [u,y,cross(y,u)]
}
const list=[],catalog=Object.create(null)
function group(g,rows){
 for(const [name,label,duration,prop,src='',mode='S',why=''] of rows){
  const m={id:list.length,name:name+'30',key:name,label,group:g,duration,prop,src,mode,why,walk:mode.includes('W'),pair:mode.includes('P'),upper:mode.includes('U')}
  catalog[m.name]=catalog[m.key]=m;list.push(m)
 }
}
group('가',[
 ['pushPlate','한 손 밀판',4.4,'swing','glassDoor'],['pushShoulder','어깨로 밀기',4.5,'swing','glassDoor'],
 ['pullBack','당기며 반걸음',4.8,'swing','glassDoor'],['holdOpen','뒤 사람 문 잡기',5.3,'swing','afterYou','SP'],
 ['passPram','유모차 문 통과',5.5,'pram','pushStroller','SW'],['passCart','카트 문 통과',5.5,'cart','pushCart','SW'],
 ['access','출입 카드',4.8,'card','kiosk'],['curtain','커튼 젖히기',4.6,'fittingCurtain','fittingRoom'],
 ['coldDoor','냉장고 열기',4.6,'fridgeDoors','openFridge'],['drawer','서랍 당기기',4.5,'drawer'],['locker','사물함 열기',4.3,'lockerDoor']
])
group('나',[
 ['wallet','지갑 꺼내기',4.2,'wallet','checkPocket'],['insert','카드 꽂고 회수',4.6,'card','kiosk'],
 ['tap','카드 대기',4.1,'card','kiosk'],['phonePay','휴대폰 대기',4.4,'phone','kiosk'],
 ['sign','서명하기',4.6,'stylus'],['receipt','영수증 받아 넣기',4.8,'receipt','giveBag','SP'],
 ['bag','두 손으로 봉투 받기',5,'pickupBag','giveBag','SP'],['barcode','바코드 읽기',4.4,'scanner','scan'],
 ['pack','접어 담기',5.3,'parcel'],['tie','리본 매기',5,'ribbon'],['offer','두 손 전달과 인사',5.4,'giftBox','giveBag','SP']
])
function frame(M,u,p,k,t){
 const S=(x,y,z)=>[k*x,k*y,k*z],w=/^f|^여/i.test(p.sex||'')?.147:.171
 const H=.916*k,F=.081*k
 const b={u,k,p,t,S,M,H,F,hip:[0,H,0],pitch:0,yaw:0,roll:0,hy:0,neck:0,nod:0,look:null,reason:M.why,
   sit:0,feet:[[-.103*k,F,0],[.103*k,F,0]],air:[false,false],fy:[0,0],goals:[null,null],tools:[],signals:{},sx:(p.shoulderX||w)*k*(p.build||1)}
 b.tool=(kind,pos,rot=O,owner='fixture',extra={})=>{
  const item={kind,id:extra.id||kind,position:pos,rotation:rot,owner,...extra}
  b.tools.push(item);return item
 }
 b.grab=(i,q,a=1,item=M.prop,grip=.82,tip=.084,palm)=>{
  if(a>0)b.goals[i]={q,a,item,grip,tip:tip*k,palm}
 }
 b.both=(c,x,a=1,item=M.prop,g=.83)=>{for(let i=0;i<2;i++)b.grab(i,add(c,X,(2*i-1)*x),a,item,g)}
 b.step=(delta,a,z,n=2,first=0)=>{
  let v=lim((u-a)/(z-a)),d=e(v,0,1)
  b.hip=add(b.hip,delta,d)
  for(let i=0;i<2;i++){
   let m=0,dy=0
   for(let j=i^first;j<n;j+=2){
    let l=j<2?0:s((j-1)/n),r=j+2>=n?1:s((j+1)/n)
    let phase=lim(v*n-j);m+=s(phase)*(r-l);dy+=.075*k*sin(PI*phase)**2
   }
   b.feet[i]=add(add(b.feet[i],delta,m),Y,dy);b.air[i] ||= dy>1e-9
  }
  return d
 }
 return b
}
function doors(b,n){
 const {p,k,u,S,H,grab,both,step,tool,signals:v}=b
 const U=(a,z)=>e(u,a,z),A=(a,z,c,d)=>pulse(u,a,z,c,d)
 const q=p.target||(n==="access"?[-.279,.99,.355]:[-.155,.99,.352]),active=A(.035,.27,.73,.94)
 const wheeled=n==='passPram'||n==='passCart',pull=n==='pullBack',stay=n==='holdOpen',access=n==='access',shoulder=n==='pushShoulder'
 if(n==='curtain'){
  const f=U(.30,.69)*.89,T=p.target||[.106,1.007,.317]
  const Q=add(T,[-.835*f,0,.0124*f]),anchor=add(T,[-.5,-1.007,-.02666])
  step([-.49,0,0],.29,.78,2);b.yaw=-.21*f
  grab(0,Q,active);b.look=Q;tool('fittingCurtain',anchor,[0,PI,0],'fixture',{open:f,mirror:true})
  v.open=f;v.canPass=f>.80;return
 }
 if(['coldDoor','locker','drawer'].includes(n)){
  const drawer=n==='drawer',cold=n==='coldDoor',a=U(.29,.665),f=a*(cold?.57:drawer?.67:.69)
  const grip=cold?[-.048,.8918,.086]:drawer?[0,.1008,.059]:[.132,1.0208,.0595]
  const pivot=cold?[-.46,0,0]:[-.196,0,.002],g=drawer?add(grip,Z,.3995*f):add(pivot,rot(sub(grip,pivot),-f*(cold?1.96:1.67)))
  const T=p.target||[-.134,drawer?.937:grip[1],.347],org=add(T,[-grip[0],-grip[1],grip[2]]),Q=add(org,[g[0],g[1],-g[2]])
  const delta=drawer?[0,0,-.195]:[cold?-.211:-.163,0,cold?-.304:-.246]
  step(delta,.23,.69,2);b.pitch=(.12+.2*lim((k-.87)*4))*active;b.yaw=-.21*a
  grab(0,Q,active);b.look=Q;tool(b.M.prop,org,[0,PI,0],'fixture',{open:f,mirror:true,joint:cold?'door_L':drawer?'drawer':'door'})
  v.open=f;v.canPass=false;return
 }
 if(wheeled||access){
  const f=U(access?.37:.06,access?.60:.36),z=access?q[2]+.025:1.35
  const d=step([0,0,access?.94:1.9],access?.6:.31,.99,access?4:8)
  if(access){
   const c=along(u,[.08,S(-.235,.853,.164)],[.277,q],[.399,q],[.58,S(-.24,.856,.166)])
   const card=add(c,Z,.94*d)
   grab(0,card,1,'card');tool('card',card,[PI/2,0,0],'R');tool('reader',q)
   b.look=u<.5?q:[0,H+.44,z+1];v.validated=u>=.35
  }else{
   const h=p.barHeight??(n==='passPram'?1.008:.975),bar=[0,h,.315+1.9*d];both(bar,n==='passPram'?.16:.178)
   tool(b.M.prop,bar,O,'RL',{travel:1.9*d});b.pitch=.14;b.look=[0,H+.28,z+1]
  }
  v.open=f;v.canPass=f>.91;tool('slideGate',[access?.21:0,0,z],O,'fixture',{open:f});return
 }
 const press=A(.028,.27,.461,.67)
 b.pitch=shoulder?.116*press:.128*A(.07,.27,.5,.75);b.yaw=shoulder?.624*press:0
 const T=shoulder?add([0,H,0],vec(basis(.116,.624),[-b.sx,.404*k,.066*k])):q
 const dir=p.hingeSide===-1?-1:1,r=p.radius||.76,angle=(pull?-1:1)*(p.angle||1.53),f=U(.269,stay?.622:.718)
 const pivot=add(T,X,dir*r),handle=add(pivot,rot([-dir*r,0,0],angle*dir*f))
 if(pull){
   step([-.232,0,-.389],.216,.525,4,1)
   grab(0,handle,A(.028,.265,.426,.607));b.yaw=.27*f
 }else if(shoulder){
   step([.17,0,.81],.55,.99,6,1)
   v.shoulder=T;v.shoulderPress=press
 }else if(stay){
   step([.408,0,.817],.423,.818,6,1)
   b.yaw=.38*f
   let pushing=A(.024,.257,.345,.522),waiting=A(.53,.792,.825,.999)
   const q0=add(pivot,rot([-dir*r,0,0],angle*dir*min(f,.163)))
   grab(0,waiting?handle:q0,pushing+waiting,'swing',.76)
   b.peer={offset:[-.034,0,-.745],yaw:0,height:p.peerHeight||1.64,targets:[],look:[0,1.1,1.8],adjust(a){a.step([0,0,1.46],.521,1,8)}}
 }else{
   step([.16,0,.99],.504,.997,6,1)
   grab(0,add(pivot,rot([-dir*r,0,0],angle*dir*min(f,.188))),A(.009,.254,.372,.579),'swing',.045,.118)
 }
 b.look=handle;v.open=f;v.angle=angle*dir*f;v.canPass=f>.91;v.hold=stay&&u>.77&&u<.997
 tool('swing',pivot,[0,v.angle,0],'fixture',{open:f,r,dir,contact:T[1],plate:!pull})
}

group('다',[
 ['outfit','옷을 앞에 대 보기',4.9,'shirt','showClothes'],['jacket','어깨에 겉옷 걸치기',5.5,'cape','tryOn','S','옷깃을 어깨 너머로 넘김'],
 ['mirror','거울 앞 돌아보기',5.4,'mirrorStand','mirrorTurn'],['shoes','앉아 신발 신기',5.5,'slipper','tryShoes','T'],
 ['measure','한 무릎 꿇고 발 재기',6.8,'gauge','measure','SP'],
 ['ring','반지 끼워 보기',5.1,'band','propose'],['watch','시계 채우기',5.1,'watch','checkTime'],
 ['cap','모자 써 보기',5.4,'cap','tryOn','S','모자 쓰기'],['specs','안경 써 보기',5.2,'glasses','tryOn','S','안경 다리를 귀에 걸기'],
 ['scent','향수 뿌려 맡기',5.5,'spray','taste','S','손목을 코 가까이 가져감'],['tester','손등에 발라 보기',4.8,'cosmetic','taste']
])
function seatAt(b,level,z,w=1,kind='chair',fixture=true){
 const {k,F}=b
 b.sit=w;b.hip=mix(b.hip,[b.hip[0],level+.083*k,z],w)
 b.seat={kind,height:level,center:[0,level,z],error:b.hip[1]-.083*k-level}
 if(fixture)b.tool(kind,[0,level,z])
}
function fit(b,n){
 const {p,k,u,S,grab,both,tool,signals:v}=b,U=(a,d)=>e(u,a,d),A=(a,d,c,f)=>pulse(u,a,d,c,f)
 const m=A(.025,.32,.72,.988),lift=U(.203,.544),end=U(.686,.966)
 const offset=S(-.18,.918,.254)
 b.pitch=m*.058
 if(n==='mirror'){
  const a=sin(2*PI*U(.055,.964))
  b.look=[0,1.39,.776];b.yaw=.84*a;b.hy=.45*a;b.pitch=.053*m
  b.neck=-.128*a;b.hip[0]=.046*k*a
  tool('mirrorStand',p.target||[0,0,.902])
  for(let i=0;i<2;i++)grab(i,add(b.hip,rot(S((i?1:-1)*.218,.017,.103),b.hy)),m,'waist',.23)
 }else if(n==='outfit'){
  const c=mix(p.target||S(-.051,1.049,.418),S(0,1.263,.223),lift-end)
  c[0]+=.04*k*sin(PI*2*U(.39,.813))
  const r=.16*(lift-end)*sin(PI*2*U(.404,.847))
  b.look=add(c,Y,-.196);b.yaw=r
  tool('shirt',c,[0,r,0],'RL',{at:[0,.755,0]})
  grab(0,add(c,rot([-.119,-.04,0],r)),1);grab(1,add(c,rot([.119,-.04,0],r)),1)
 }else if(n==='jacket'){
  const x=U(.13,.55),z=U(.356,.725)
  b.yaw=-.208*sin(2*PI*x);b.pitch=.133*A(.181,.373,.53,.82)
  const d=S(-.18*(1-x),1.13+.202*z+.134*sin(x*PI),.29-.402*z)
  const l=1-U(.727,.958),r=.49*(1-z)
  tool('cape',d,[.06,r,0],z===1?'shoulders':'RL',{scale:[k,k,k],custom:true,drape:z})
  for(let i=0;i<2;i++)grab(i,add(d,rot(S((2*i-1)*(.131+.078*z),-.079,.01+.333*z),r)),l)
  b.look=S(-.13*(1-z),1.22,.289)
 }else if(n==='shoes'){
  let h=p.seatHeight??.45
  seatAt(b,h,-.346*k)
  let f=A(.056,.316,.713,.966)
  b.pitch=.2+.855*f;b.yaw=-.113*f
  b.feet[0]=add(b.feet[0],S(-.037,.228,.104),f);b.air[0]=f>0
  b.fp=[-.177*f,0];b.fy[0]=-.3*f
  const foot=b.feet[0],a=U(.343,.646)
  const c=add(foot,S(-.016*(1-a),-.031+.09*(1-a),.114-.076*a))
  b.look=c
  tool('slipper',c,[b.fp[0],b.fy[0],0],a===1?'foot_R':'RL',{scale:[k,k,k]})
  grab(0,add(c,S(-.056,.047,-.048)),f);grab(1,add(c,S(.048,.05,.041)),f)
 }else if(n==='measure'){
  const f=A(.007,.344,.74,.997),h=p.seatHeight??.45
  const drop=[-.015,.356*k,.076*k]
  b.hip=mix(b.hip,drop,f);b.pitch=.18*f+.676*A(.252,.441,.706,.943)
  b.sit=.37*f;b.skipFit=true
  b.feet[0]=add(b.feet[0],S(-.051,0,-.436),f);b.feet[1]=add(b.feet[1],S(.065,0,.302),f)
  b.air=[f>0&&f<1,f>0&&f<1];b.fp=[1.08*f,0]
  b.legPole=[[0,-.86,.48],[.24,.07,1]]
  const c=p.target||[0,.039,.511],a=U(.449,.609),reach=A(.24,.48,.703,.949)
  tool('gauge',c,O,'fixture',{custom:true,read:a});b.look=c
  grab(0,add(c,[-.069,.046,-.113+.072*a]),reach)
  grab(1,add(c,[.06,.064,.104]),reach)
  const taller=p.peerHeight||1.69,H=taller/1.7
  const org=add(c,[-.105*H,-.039,.295])
  b.peer={height:taller,offset:org,yaw:PI,targets:[],look:c,adjust(a){seatAt(a,h,-.346*H,1,'chair',false);a.feet[0][2]=.222;a.pitch=.105}}
  tool('chair',add(org,[0,h,.346*H]),[0,PI,0])
 }else if(n==='cap'||n==='specs'){
  let hat=n==='cap',a=U(.176,.569),c=along(u,[.15,S(0,1.062,.312)],[.375,S(0,hat?1.676:1.552,.302)],[.508,S(0,hat?1.726:1.552,.159)],[.676,S(0,hat?1.594:1.545,hat?.025:.067)])
  const w=1-U(.58,.994)
  b.pitch=.015*m;b.nod=.037*m;b.look=S(0,1.563,.914)
  tool(b.M.prop,c,[-.19*(1-a),0,0],a===1?'head':'RL',{scale:[k,k,k]})
  for(let i=0;i<2;i++)grab(i,add(c,S((2*i-1)*(hat?.091:.066),hat?.019:.035,hat?.042:.041)),w)
 }else{
  const wrist=n==='watch',scent=n==='scent',makeup=n==='tester'
  const f=U(.22,.439),l=U(.078,.404),a=U(.49,.649),z=U(.747,.944)
  b.pitch=.12*m
  const left=along(u,[.074,S(.191,.898,.164)],[.408,S(.017,1.07,.298)],[.55,S(.017,1.07,.298)],[.737,scent?S(-.019,1.417,.202):S(.058,1.163,.301)],[.83,scent?S(-.019,1.417,.202):S(.071,1.16,.295)],[1,S(.195,.923,.178)])
  b.look=left
  grab(1,left,1,'hand_L',.123,.103)
  let at=add(left,wrist?S(.069,.031,-.047):makeup?S(.008,.025,.016):scent?S(-.089,.104,.003):S(-.021,.013,.03))
  const orig=p.target||offset
  if(makeup)at[2]+=.02*k*sin(4*PI*U(.42,.68))
  if(scent)at[1]-=.013*A(.433,.458,.486,.506)
  let c=mix(orig,at,f)
  if(scent||makeup)c=mix(c,orig,U(.521,.728))
  let w=scent||makeup?1:1-U(.55,.787)
  grab(0,add(c,[-.015,0,0]),w)
  tool(b.M.prop,c,[0,.15,wrist?-.45:0],w===0?'L':'R',{custom:true,press:A(.407,.462,.48,.519),spray:A(.45,.504,.525,.566),close:a})
 }
}
group('라',[
 ['chairPull','의자를 당겨 앉기',7.1,'chair','chair'],['sofa','소파 깊이 앉기',4.4,'sofa','sofaDrop'],
 ['bed','침대에 앉아 눕고 일어나기',10.6,'bed','tryBed','S','누운 자세에서 배에 손 얹기'],
 ['sleep','꾸벅 졸기',5.6,'chair','dozeOff','T'],['cross','다리 꼬고 풀기',5.5,'chair','','T'],
 ['stool','높은 의자 오르내리기',8.3,'barSeat','highStool']
])
function seats(b,n){
 const {k,u,p,t,H,S,grab,tool,signals:v}=b
 const U=(a,z)=>e(u,a,z),A=(a,z,c,d)=>pulse(u,a,z,c,d),q=min(u,1-u)
 const f=parseInt(p.floor)||16,id=p.seatId,round=f===16&&id>=48&&id<=58
 const hh=G.Motions29?.heights||{},h=p.seatHeight??(n==='sofa'?.464:n==='stool'?(round?.752:hh['stool'+f]??.75):hh['chair'+f]??.45)
 let z=-.347*k
 if(n==='bed'){
  const y=p.bedHeight??hh.bed8??.509,sit=e(q,.027,.173),up=e(q,.189,.346),lie=e(q,.278,.433)
  const hipZ=-k*(.344+.295*up),a=up*PI*.5
  const support=[0,y,-.644*k]
  seatAt(b,y,hipZ,sit,'bed',false)
  tool('bed',support,[0,PI/2,0],'fixture',{scale:[1.09*k,1,1.055*k]})
  b.hy=a;b.yaw=a;b.hp=-1.184*lie;b.pitch=.425*pulse(q,.04,.09,.124,.183)-1.548*lie
  b.nod=.057*lie;b.neck=-.176*sin(PI*lie)
  b.roll=.028*sin(PI*U(.437,.557))*lie
  for(let i=0;i<2;i++){
   const r=2*i-1,w=e(q,.175+i*.013,.357+i*.015)
   const ft=add(b.hip,rot(S(.093*r,.006,.432+.358*lie),a))
   ft[1]=y+.083*k+.117*k*(1-lie)
   b.feet[i]=add(mix(b.feet[i],ft,w),Y,.12*k*sin(PI*w))
   b.air[i]=w>0;b.fp=b.fp||[0,0];b.fp[i]=-1.39*lie;b.fy[i]=a
   b.legPole=b.legPole||[];b.legPole[i]=rot([r*.11,up,1-up*.96],a)
   const hand=add(b.hip,rot(S(r*(.275-.099*lie),-.018+.197*lie,.122-.078*lie),a))
   grab(i,hand,e(q,.02,.16),'bed',.19)
  }
  v.recline=lie;v.pivot=up
 }else if(n==='stool'){
  const foot=p.ringHeight??(round?.2723923:f===8&&id===255?.21:f===8&&id===256?.206:hh['ring'+f]??.27325)
  const rise=e(q,.131,.295),a=e(q,.032,.143),d=e(q,.14,.29),m=e(q,.198,.33)
  z=-.295*k
  seatAt(b,h,z,m,'barSeat',false);tool('barSeat',[0,h,z],O,'fixture',{foot})
  b.hip[0]=.058*sin(PI*d);b.hip[2]=z*rise
  b.hip[1]=H*(1-rise)+(h+.083*k)*rise-.081*k*sin(PI*rise)
  b.pitch=.278*sin(PI*rise)+.04*m;b.nod=.245*a*(1-m)
  for(let i=0;i<2;i++){
   let w=i?a:d,r=i*2-1
   b.feet[i]=add(mix(b.feet[i],[r*.103*k,foot+b.F,z+.145],w),Y,.091*k*sin(PI*w))
   b.air[i]=w>0&&w<1
   grab(i,add(b.hip,S(r*.168,.02,.19)),e(q,.009,.138),'lap',.14)
  }
  v.step=a;v.ring=foot
 }else{
  const pull=n==='chairPull',sofa=n==='sofa'
  const sit=pull?U(.56,.885):sofa?U(.134,.555):1
  const y=h-(sofa?.037*sit+.011*A(.44,.52,.544,.635):0)
  const move=pull?U(.196,.389):1
  seatAt(b,y,z,sit,sofa?'sofa':'chair',false)
  tool(sofa?'sofa':'chair',[0,y,z+.183*(1-move)])
  b.pitch=pull?.42*A(.46,.652,.702,.927):sofa?.492*A(.053,.302,.334,.578)-.241*U(.5,.671):.096
  if(pull){
   // Side of the backrest, not its centre. Approach from the right aisle.
   const side=1-U(.337,.57),shift=.46*side
   b.hip[0]=shift;b.yaw=-.96*A(.06,.206,.326,.566)
   for(let i=0;i<2;i++){
    let w=U(.301+i*.105,.438+i*.105)
    b.feet[i]=add(b.feet[i],X,.46*(1-w))
    b.feet[i][1]+=.11*k*sin(PI*w);b.air[i]=w>0&&w<1
   }
   const w=A(.009,.19,.394,.545)
   b.hip[2]-=.298*w;b.pitch+=.249*w
   b.feet.forEach((ft,i)=>{ft[2]-=.278*(1-U(.301+i*.105,.438+i*.105))})
   b.hip[2]-=.278*side*(1-w)
   if(u<.55){b.hip[0]=(b.feet[0][0]+b.feet[1][0])*.5;b.hip[2]=(b.feet[0][2]+b.feet[1][2])*.5}
   b.hip[1]-=.066*k*w
   const hand=[.211,h+.36,z+.183*(1-move)-.202]
   grab(0,hand,w);b.look=w>.03?hand:[0,.95,.721];v.draw=move
  }
  if(n==='sleep'){
   const w=A(.08,.357,.46,.547)+.79*A(.56,.838,.883,.988)
   b.nod=.491*w;b.roll=.071*w;b.tilt=.134*w;b.pitch=.11+.172*w
  }
  if(n==='cross'){
   const d=A(.146,.426,.626,.874),up=A(.044,.324,.755,.961)
   b.feet[0]=add(b.feet[0],S(.317*d,.301*up,.115*up))
   b.air[0]=up>0;b.fy[0]=.52*d;b.legPole=[[.19,.23,1],[.057,0,1]]
   b.hy=.091*d;b.roll=-.064*d
  }
  for(let i=0;i<2;i++){
   const r=2*i-1
   grab(i,add(b.hip,S(r*.159,.041+(n==='cross'?.135*(i?.5:1)*A(.037,.329,.747,.968):0),.203)),sit,'lap',.16)
  }
  v.sit=sit
 }
}

group('마',[
 ['link','나란히 팔짱 끼기',5.2,'partner','linkArms','SWP'],['clasp','손잡고 걷기',5.5,'partner','holdHands','SWP'],
 ['lift','아이 안아 올리기',6.2,'child','liftChild','SP'],['pramPush','유모차 밀기',5.7,'pram','pushStroller','SW'],
 ['pramWake','유모차 살펴 달래기',5.8,'pram','comfortChild','SP'],['help','팔을 받쳐 부축',6.4,'partner','linkArms','SWP'],
 ['wheel','휠체어 밀기',6.2,'wheelchair','pushCart','SWP'],['boxPair','둘이 상자 운반',6.9,'twoCase','carryTogether','SWP'],
 ['exchange','물건 건네고 받기',5.5,'giftBox','giveBag','SP'],['whisper','가까이 귓속말',5.3,'partner','turnBack','SP','입가를 가리고 귓가로 말함'],
 ['clap','손뼉 세 번',4.1,'palms','standingOvation','S']
])
function company(b,n){
 const {p,k,u,S,H,grab,both,step,tool,signals:v}=b,U=(a,z)=>e(u,a,z),A=(a,z,c,d)=>pulse(u,a,z,c,d)
 const f=A(.044,.282,.767,.989),m=U(.247,.764),h=p.peerHeight||1.67,r=h/1.7
 const pair=(offset,yaw,look,adjust)=>b.peer={height:h,sex:p.peerSex||'M',offset,yaw,targets:[],look,adjust}
 const walk=(b,z=.893)=>{if(p.walk)return 0;return b.step([0,0,z],.252,.784,6)*z}
 if(n==='exchange'){sale(b,n);return}
 if(n==='clap'){
  const contact=.5-.5*cos(6*PI*U(.227,.806)),x=.168-.147*contact
  both(S(0,1.21+.029*contact,.312),x*k,f,'palms',.04)
  b.pitch=.05*f;b.look=[0,1.35,1.6];v.clap=contact>.954
 }else if(n==='pramPush'||n==='wheel'||n==='pramWake'){
  const wheel=n==='wheel',wake=n==='pramWake',z=wake?0:walk(b,1.21)
  const c=p.target?add(p.target,Z,z):[0,wheel?.929:1.008,.317+z],x=wheel?.22:.16
  tool(b.M.prop,c,O,'RL',{travel:z})
  both(c,x);b.pitch=wake?.149+.354*f:.126;b.look=[0,wake?.788:1.23,z+1.1]
  if(wake){
   const w=A(.144,.352,.724,.92)
   const pt=add(c,[-.11,-.151+.029*cos(PI*6*m),.259])
   grab(0,mix(add(c,X,-x),pt,w),1,'pram',.65-.48*w)
   b.look=pt;v.rock=sin(PI*6*m)
   const h=p.childHeight??.735
   pair([0,0,c[2]+.506],0,[0,.8,c[2]+.93],a=>{
    seatAt(a,p.pramSeat??.489,0,1,'pram',false);a.pitch=-.237
    for(let i=0;i<2;i++){
     a.feet[i][2]=.214;a.feet[i][1]=.349+.024*cos(i*PI+u*21);a.air[i]=true
     a.grab(i,add(a.hip,a.S((2*i-1)*.187,.074,.201)),1,'lap',.34)
    }
   })
   b.peer.height=h
  }
  if(wheel){
   const off=add(c,[0,-.929,.738])
   pair(off,0,[0,1.08,1.82+z],a=>{
    seatAt(a,p.wheelSeat??.486,-.325*r,1,'wheelchair',false)
    a.feet.forEach((f,i)=>{f[1]+=.096;f[2]=.114*r;a.air[i]=true})
    a.pitch=.043
    for(let i=0;i<2;i++)a.grab(i,add(a.hip,a.S((i?1:-1)*.16,.036,.217)),1,'lap',.17)
   })
  }
 }else if(n==='boxPair'){
  const z=walk(b),h0=p.target||[0,.997,.529],c=add(h0,Z,z)
  const a=A(.154,.288,.759,.892)
  c[1]+=.055*a;b.pitch=.111+.124*(1-a);b.look=add(c,Y,.121)
  both(add(c,Z,-.204),.174,1,'twoCase')
  tool('carton',c,O,'RL+peer',{at:[0,.144,0],scale:[1,1.25,1.36]})
  const pin=[add(c,[.174,0,.204]),add(c,[-.174,0,.204])]
  pair([0,0,2*h0[2]],PI,c,q=>{
   walk(q,-.893)
   q.pitch=b.pitch
  })
  Object.assign(b.peer,{targets:pin,weight:1})
 }else if(n==='lift'){
   const kid=p.childHeight??1.049,ck=kid/1.70,lift=U(.346,.706),crouch=A(.034,.32,.343,.695)
   b.hip=add(b.hip,S(0,-.255,-.128),crouch)
   b.pitch=.757*crouch-.063*lift
   const base=[-.135*lift*k,(1.152*k-1.198*ck)*lift,.425-.128*lift]
   const chest=add(base,[0,1.198*ck,0])
   both(chest,.157*ck,U(.055,.328),'child',.6)
   b.look=add(chest,Y,.292*ck);v.lift=lift
   pair(base,PI,[0,1.427*k,0],a=>{
    a.pitch=.072+.104*lift;a.sit=lift*.53
    for(let i=0;i<2;i++){
     const s=i?1:-1
     a.feet[i]=add(a.feet[i],a.S(.218*s,.246,.191),lift)
     a.air[i]=lift>0
     a.grab(i,a.S(.227*s,1.23,.378),U(.192,.497),'adult',.27)
    }
   })
   b.peer.height=kid
 }else if(n==='whisper'){
  const m=A(.084,.341,.718,.957),deep=max(0,k-r),z=.493
  b.yaw=-.22*m;b.pitch=m*(.16+min(.55,deep*2))
  b.nod=-.091*m;b.neck=-.086*m
  let ear=[-.159,1.495*r,z];b.look=ear
  const head=add(b.hip,vec(basis(b.pitch,b.yaw),S(-.066,.563,.177)))
  grab(0,head,m,'mouth',.16,.098)
  pair([.032,0,z],PI,[-.065,1.495*k,0],a=>{a.yaw=-.41*m;a.neck=-.301*m;a.tilt=-.156*m;a.pitch=.096*m+.415*lim((r-k)*4)*m})
 }else{
  const clasp=n==='clasp',help=n==='help',sep=clasp?.704:help?.554:.521,dy=help?.027:0
  const z=walk(b,help?.643:.893),z2=help?.053:0
  const mid=clasp?.884:.987
  const hands=p.target?add(p.target,Z,z):[sep*.496,mid+.017*sin(PI*4*m),z+.163+.041*sin(PI*4*m)]
  b.yaw=.231*(1-m);b.pitch=.084;b.look=[sep,1.465*r,z+.34+2*m]
  const g=clasp?hands:add(hands,[0,dy,.012])
  grab(1,g,f,'partner',.73)
  if(help)grab(0,[.275,1.04,z+.243],f,'partner',.6)
  pair([sep,0,z2],0,[0,1.41*k,z+.61+m],a=>{
   walk(a,help?.643:.893);a.pitch=help?.21:.071;a.yaw=-.16*(1-m)
   a.grab(0,sub(add(hands,[0,0,.015]),b.peer.offset),f,'partner',.7)
   if(help)a.nod=.132*f
   if(!clasp){a.legPole=[[.023,0,1],[.17,0,1]]}
  })
  if(!clasp)b.armPoles=[null,[.93,-.5,-.19]]
  v.paired=f>.99
 }
}

group('바',[
 ['mop','바닥 밀걸레질',5.8,'mop','mop'],['glass','유리 원을 그리며 닦기',5.4,'dishcloth','wipeTable','S','높은 유리 닦기'],
 ['carry','상자 들어 나르기',6.1,'carton','carryBox','SW'],['shelf','진열 앞줄 맞추기',5.3,'stock','rackCheck','S','높은 선반에 놓을 때만'],
 ['fold','양쪽 소매 접기',5.1,'parcel','dustSleeve'],['iron','다림질',5.3,'iron'],
 ['radio','무전기로 연락',4.9,'radio','','SWU','무전기를 입 가까이 가져감'],['tablet','태블릿 읽고 넘기기',5.3,'tablet','directory','SWU'],
 ['tray','서빙 쟁반 나르기',5.9,'mealTray','carryPlates','SW'],['plates','손과 팔에 접시 세 개',5.9,'courseFish','carryPlates','SW']
])
function work(b,n){
 const {p,k,u,S,grab,step,both,tool,signals:v}=b,U=(a,z)=>e(u,a,z),A=(a,z,c,d)=>pulse(u,a,z,c,d)
 const f=A(.04,.247,.734,.976),m=U(.151,.844),pr=sin(PI*4*m),h=p.counterHeight??.896
 b.pitch=.082*f
 if(n==='mop'){
  const c=p.target||[0,0,.57],dx=.182*pr,dz=.078*cos(PI*4*m)
  const foot=add(c,[dx,0,dz]),a=-.334+.055*sin(PI*4*m),z=.452*pr
  b.pitch=.229+.064*cos(PI*4*m);b.yaw=.264*pr;b.look=foot
  tool('mop',foot,[0,z,0],'RL',{tilt:a})
  const axis=rot([0,cos(a),sin(a)],z),pivot=add(foot,Y,.05)
  grab(0,add(pivot,axis,1.138*k-.05));grab(1,add(pivot,axis,.926*k-.05))
 }else if(n==='glass'){
  let c=p.target||[-.114,1.218*k,.412*k]
  const p0=add(c,[.144*pr,.184*sin(PI*4*m+.537),0])
  b.yaw=.12*pr;b.look=p0
  tool('dishcloth',p0,[-PI*.5,0,.317*pr],'R')
  grab(0,add(p0,Z,-.022),1,'dishcloth',.23,.105,Z)
 }else if(n==='carry'||n==='tray'||n==='plates'){
  const z=p.walk?0:step([0,0,1.186],.183,.833,8)*1.186
  b.pitch=.093;b.look=[0,1.246*k,z+1.741]
  let center=add(S(0,1.051,.348),[0,.007*sin(PI*6*m),z])
  if(n==='carry'){
    let c=add(center,[0,-.12*(1-f),0])
    tool('carton',c,O,'RL',{at:[0,.115,0]});both(c,.2)
  }else if(n==='tray'){
    tool('mealTray',center,O,'RL',{at:[0,.031,0]})
    tool('bowl',add(center,[.073,-.011,.052]),O,'mealTray',{scale:[.78,.78,.78]})
    tool('steelCup',add(center,[-.108,-.012,-.061]),O,'mealTray')
    for(let i=0;i<2;i++)grab(i,add(center,X,(2*i-1)*.189),1,'mealTray',.41,.084,Y)
  }else{
    for(let i=0;i<2;i++)grab(i,add(center,S(i?.305:-.261,i?.085:.038,i?.093:.019)),1,'plate',.19,.083,Y)
    // 28번의 왼쪽 팔뚝 위 두 번째 접시 받침을 현재 팔 길이로 다시 계산.
    b.after=o=>{
     let l=o.hands.L,r=o.hands.R
     const plates=[r.position,l.position,add(mix(l.wrist,l.elbow,.71),S(.068,.046,-.036))]
     for(let [i,kind]of ['courseFish','courseSalad','courseSteak'].entries()){
      const at=add(plates[i],Y,.021)
      tool(kind,at,O,['R','L','forearm_L'][i],{scale:[.811,.811,.811]})
     }
    }
  }
 }else if(n==='shelf'){
  const c=p.target||[-.081,1.042,.39],e=.114*U(.237,.503),hi=c[1]>1.29*k
  const q=add(c,[0,.018*sin(PI*U(.237,.503)),-e])
  if(!hi)b.reason=''
  b.pitch=.167*f;b.look=q
  tool('stock',q,O,'fixture',{at:[0,.076,0]})
  tool('stock',add(c,[.224,0,-.114]),O,'fixture',{id:'neighbour',at:[0,.076,0]})
  grab(0,add(q,[-.101,0,-.046]),f,'stock',.4)
  grab(1,add(q,[.106,.012,-.031]),f,'stock',.46)
  v.aligned=e>=.114
 }else if(n==='fold'){
  const c=p.target||[0,h+.051,.32],l=U(.257,.48),r=U(.507,.72)
  b.pitch=f*.238;b.look=c
  for(let i=0;i<2;i++){
   const r0=i?r:l,angle=r0*2.929
   grab(i,add(c,[(2*i-1)*(.105+.079*cos(angle)),.009+.079*sin(angle),.012]),f,'parcel',.39)
  }
  tool('parcel',c,O,'table',{foldA:l,foldB:r})
 }else if(n==='iron'){
  const c=p.target||[-.101,h,.33]
  const q=add(c,[.051*pr,0,.087*cos(PI*4*m)])
  b.pitch=.243;b.look=q
  tool('pressCloth',add(c,[.063,-.006,0]),O,'table')
  tool('iron',q,[0,.19*pr,0],'R')
  grab(0,add(q,[0,.118,0]));grab(1,add(c,[.267,.013,-.075]),1,'pressCloth',.047,.091)
 }else if(n==='radio'){
  const c=along(u,[.102,S(-.205,.918,.135)],[.36,S(-.118,1.386,.255)],[.69,S(-.118,1.386,.255)],[.956,S(-.205,.918,.135)])
  c[2]+=.076*k*(sin(PI*U(.102,.36))+sin(PI*U(.69,.956)))
  b.look=S(-.25,1.266,.577);b.nod=.098*f+.04*pr
  grab(0,c,1);tool('radio',c,[-.224,-.35,.176*f],'R',{custom:true,anim:true,lit:u>.37&&u<.691})
 }else if(n==='tablet'){
  const c=add(S(0,1.11,.31),[0,.023*f,0]),a=-.826
  b.look=c
  const at=v=>add(c,vec(basis(a,0),v))
  tool('tablet',c,[-a,PI,0],'L')
  grab(1,at([.085,0,0]))
  const touch=U(.255,.495)
  grab(0,at([-.079+touch*.096,.028+.025*pr,-.011]),1,'tablet',.258,.121)
  v.page=touch
 }
}

function other(b,n){if(b.M.group==='다')fit(b,n);else if(b.M.group==='라')seats(b,n);else if(b.M.group==="마")company(b,n);else work(b,n)}

function sale(b,n){
 const {u,k,p,S,tool,grab,both,signals:v}=b,U=(a,d)=>e(u,a,d),A=(a,d,c,f)=>pulse(u,a,d,c,f)
 const pocket=S(-.215,.847,.14),focus=A(.04,.25,.73,.96)
 const h=p.counterHeight??.865
 b.pitch=(.11+.19*lim((k-.86)*3.4))*focus
 b.yaw=-.065*focus
 if(n==='wallet'){
   const pt=along(u,[.22,pocket],[.39,S(-.24,1,.201)],[.60,S(-.033,1.063,.317)],[.81,S(-.044,1.012,.31)],[1,S(-.1,.978,.26)])
   tool('wallet',pt,[0,-.25,.08],'R',{open:U(.54,.72)})
   grab(0,add(pt,X,-.051),U(0,.204));grab(1,add(pt,X,.056),U(.31,.562));b.look=pt;return
 }
 if(n==='bag'||n==='receipt'||n==='offer'||n==='exchange'){
  const outgoing=n==='offer'||n==='exchange',rec=n==='receipt',bag=n==='bag',g=b.M.prop
  const m=p.target||[0,1.016,.416],span=2*m[2],H=p.peerHeight??1.7
  const me=S(rec?-.189:0,rec?.89:1.056,rec?.174:.294)
  const other=[rec?.175:0,1.052*H/1.7,span-.274*H/1.7]
  const sender=outgoing?me:other,receiver=outgoing?other:me
  const c=along(u,[.04,sender],[.387,m],[.553,m],[.856,receiver])
  let released=u>=.53;const donor=1-U(.544,.796),take=U(.105,.375)
  let state=outgoing?!released:released
  const dx=bag?.052:rec?.023:.162,near=rec?.055:bag?.033:.046
  const pins=side=>[add(add(c,X,-dx),Z,side*near),add(add(c,X,dx),Z,side*near)]
  const dst=pins(-1),src=pins(1)
  grab(0,dst[0],outgoing?donor:take,g)
  if(!rec)grab(1,dst[1],outgoing?donor:take,g)
  let peer={height:H,sex:p.peerSex||'M',offset:[2*m[0],0,span],yaw:PI,targets:[src[1],rec?null:src[0]],weight:outgoing?take:donor,look:c,pitch:.117*focus}
  b.peer=peer
  b.pitch=focus*.12+(outgoing?.32*A(.589,.746,.77,.978):0)
  b.look=u>.66&&outgoing?[0,1.39,span]:c
  const owner=state?'RL':'peer',open=U(.334,.49)
  tool(g,c,O,owner,{at:bag?[0,.39,0]:rec?[0,0,0]:[0,.061,0],pins:[...dst,...src]})
  v.exchange=released;v.shared=u>=.375&&u<=.544
  return
 }
 const scan=n==='barcode',sign=n==='sign',fold=n==='pack',tie=n==='tie'
 if(fold||tie){
   const c=p.target||[0,h+(tie?.16:.067),.327]
   const foldA=U(.22,.38),foldB=U(.39,.53),lift=A(.512,.67,.7,.84)
   const center=fold?add(c,[0,lift*.19,.12*U(.55,.79)]):c
   const hand=A(.023,.212,.837,.994)
   for(let i=0;i<2;i++){
    let r=i*2-1,F=i?foldB:foldA
    let pt=fold?add(center,[r*(.19-.078*F),.008+.072*sin(F*PI),.012*r]):
      add(c,[r*(.129-.115*U(.23,.407)+.056*U(.566,.782)),.018+.071*A(.384,.512,.57,.72),r*.039*sin(PI*2*U(.25,.74))])
    grab(i,pt,hand,b.M.prop,.56)
   }
   tool(b.M.prop,center,O,'fixture',{foldA,foldB,progress:U(.22,.82),tips:b.goals.map(a=>a?.q||center)})
   if(fold)tool('boxBase',add(c,[0,-.07,.136]))
   b.look=center;return
 }
 const mobile=n==='phonePay',g=b.M.prop,ins=n==='insert'
 const target=p.target||[-.104,h+(scan?.225:sign?.115:ins?.119:.14),.36]
 const terminal=add(target,[0,-(ins?.118:.132),ins?.069:.019])
 const tool0=scan?[-.273,h+.068,.261]:sign?[-.22,h+.057,.291]:pocket
 const held=scan||sign?A(.016,.206,.835,.99):1
 const a=U(.212,.403),z=U(.66,.826),d=a-z
 let aim=add(target,[0,.02*sin(PI*a),ins?.047*A(.42,.49,.58,.64):0])
 if(sign)aim=add(target,[.101*(U(.407,.63)-.5),0,.017*sin(PI*6*U(.409,.646))])
 if(scan)aim=add(target,[.16*U(.36,.62)-.075,.018,.012])
 const c=add(mix(tool0,aim,d),Y,.078*sin(PI*d))
 const start=scan||sign?h:0
 const tilt=scan?-.115*d:sign?-.57:mobile?-1.52*d:.89*(1-d)+(ins?0:-.14)*d
 const fixed=scan?[0,.0676,.018]:sign?[0,.078,0]:mobile?[0,-.013,-.007]:[0,0,-.019]
 tool(g,c,[tilt,0,scan?-.15*d:0],scan||sign?(held===1?'R':'dock'):'R',{at:fixed})
 grab(0,c,held,g,sign?.74:.85,.087)
 if(scan){
  tool('stock',add(target,[.01,-.222,.058]),O,'counter',{lit:u>.48&&u<.61})
  grab(1,add(target,[.153,-.156,.043]),focus,'stock',.2)
 }else if(sign){
  tool('pad',add(target,[0,-.137,.042]),O,'counter',{progress:U(.407,.63)})
 }else tool('terminal',terminal,O,'counter',{insert:ins,lit:u>.446&&u<.68})
 b.look=aim;v.accepted=u>=.58;v.touch=d>.999
}
function pose(b,out={}){
 let {M,k,u,p,hip,fy,goals}=b
 // Only lower a free pelvis. Never drag the support ankle to fix leg stretch.
 if((!b.seat||!b.sit)&&!b.skipFit)for(let i=0;i<2;i++){
  let foot=b.feet[i],d=sub(add(hip,rot([(i?1:-1)*b.sx*.505,0,0],b.hy)),foot)
  hip[1]=min(hip[1],foot[1]+sqrt(max(0,(.841*k)**2-d[0]**2-d[2]**2)))
 }
 const chest=basis(b.pitch,b.yaw,b.roll),pel=basis(b.hp||0,b.hy),body=x=>add(hip,vec(chest,x))
 const head=body([0,.517*k,.007*k]),gaze=b.look||goals[0]?.q||goals[1]?.q
 let dy=0,dp=0
 if(gaze){
  let v=sub(gaze,head),x=dot(chest[0],v),z=dot(chest[2],v)
  dy=lim(atan2(x,max(.04,z)),-.85,.85)
  dp=lim(-atan2(dot(chest[1],v),max(.17,hypot(x,z))),-.5,.64)
 }
 const neck=b.nod+.77*dp,look=.76*dy+b.neck
 const j=Array(24),J=(i,position,axes)=>j[i]={position,axes}
 J(0,hip,pel);J(1,hip,chest);J(2,head,prod(chest,basis(neck,look,b.tilt||0)));J(21,hip,prod(chest,basis(neck*.24,look*.25)))
 J(15,hip,basis(-b.sit*1.18,b.hy))
 const hands={},feet={},height=k*1.7
 for(let i=0;i<2;i++){
  const l=i?1:-1,side=i?'L':'R',m=3+i*3,n=9+i*3,a=b.feet[i],base=add(hip,vec(pel,[l*b.sx*.505,0,0]))
  const [knee,ankle,kflex]=ik(base,a,.432*k,.412*k,b.legPole?.[i]||rot([l*(.092+.115*b.sit),0,1],fy[i]),153)
  J(m,base,limb(base,knee));J(m+1,knee,limb(knee,a));J(m+2,a,basis(b.fp?.[i]||0,fy[i]))
  feet[side]={ankle:a,knee,kneeFlexion:kflex,planted:!b.air[i],reachError:len(sub(ankle,a)),yaw:fy[i]}
  const sh=body([l*b.sx,.404*k,0]),h=goals[i],w=h?.a||0
  const relax=body([l*.242*k,(-.176+b.sit*.203)*k,(.112+.217*b.sit)*k])
  const desired=h?mix(relax,h.q,w):relax
  if((M.key==="cap"||M.key==="specs"||M.key==="whisper")&&w<1)desired[2]+=.275*k*sin(PI*w)
  const pole=b.armPoles?.[i]||vec(chest,(M.key==="specs"||M.key==="cap"||M.key==="whisper")?[l*.94,-.75,-.29]:[l*.47,-.83,-.81])
  const tip=.084*k+((h?.tip||.084*k)-.084*k)*w,up=.293*k,fore=.256*k
  let [elbow,pt,flex]=ik(sh,desired,up,fore+tip,pole,144)
  let dir=unit(sub(pt,elbow)),wrist=add(pt,dir,-tip)
  if(wrist[1]>sh[1]&&!b.reason){
   // A raised fingertip may pivot up while the wrist remains below its own socket.
   let low=sh[1]-.004*k
   let v=lim((desired[1]-low)/tip,-.98,.98)
   dir=unit(add(mul(unit([dir[0],0,dir[2]],Z),sqrt(1-v*v)),Y,v))
   ;[elbow,wrist,flex]=ik(sh,add(desired,dir,-tip),up,fore,pole,145)
   if(wrist[1]>low){let x=wrist.slice();x[1]=low;[elbow,wrist,flex]=ik(sh,x,up,fore,pole,145)}
   pt=add(wrist,dir,tip)
  }
  const norm=unit(reject(h?.palm||vec(chest,[-l,-.18,.04]),dir),unit(reject(Z,dir),Y))
  J(22+i,sh,chest);J(n,sh,limb(sh,elbow));J(n+1,elbow,limb(elbow,wrist));J(n+2,wrist,limb(wrist,pt,mul(norm,-l)))
  hands[side]={position:pt,contact:pt,wrist,elbow,shoulder:sh,direction:dir,palm:norm,elbowPole:pole,elbowFlexion:flex,
    grip:(1-w)*(.145+.125*(b.restGrips?.[i]||0))+w*(h?.grip??.2),shape:w>.5?'grip':'relax',point:0,relaxed:1-w,reach:tip,weight:w,item:h?.item,
    target:h?.q,error:w>=.999999?len(sub(h.q,pt)):0}
 }
 return Object.assign(out,{id:M.id,name:M.name,duration:M.duration,time:b.t,scale:k,height,upper:M.upper,weight:1,root:{position:O,yaw:0},
   chest:{pitch:b.pitch,yaw:b.yaw,roll:b.roll},pelvis:{position:hip,move:sub(hip,[0,.925*k,0]),yaw:b.hy,pitch:b.hp||0,roll:0},
   head:{yaw:look,pitch:neck,roll:b.tilt||0},joints:j,hands,feet,signals:b.signals,tools:b.tools,sit:b.sit,seat:b.seat,reason:b.reason,pair:null})
}
// Re-use the original actor's gaze cadence, breathing and unloaded hand shapes.
 // Cache normalized reference channels once, not a full IK pass on each person.
 const channels=new Map()
 function reference(b){
  const id=b.M.src;if(!id)return
  let track=channels.get(id)
  if(!track){
   for(let lib of [G.Motions26,G.Motions27,G.Motions28,G.Motions29]){
    const clip=lib?.list?.find(x=>x.name===id);if(!clip)continue
    track=Array.from({length:17},(_,i)=>{
     const x=lib.sample(id,i*clip.duration/16,{sex:'F',stature:1,height:1.70},{})
     return [x.head?.yaw||0,x.head?.pitch||0,x.head?.roll||0,x.hands.R.grip||0,x.hands.L.grip||0]
    })
    channels.set(id,track);break
   }
  }
  if(track){
   const i=min(15,Math.floor(b.u*16)),f=s(b.u*16-i),a=track[i].map((v,j)=>v+(track[i+1][j]-v)*f)
   b.neck+=lim(a[0],-.6,.6)*.17;b.nod+=lim(a[1],-.4,.4)*.17;b.tilt=(b.tilt||0)+a[2]*.48
   b.restGrips=a.slice(3)
  }
 }
// Optional override, in clip coordinates and metres. A moving socket must be
// evaluated for this frame. Supply a prop's transform and both pins together.
function pin(b){
 const p=b.p
 const custom=typeof p.targets==='function'?p.targets(b.t,b.tools,b.signals,b.goals):p.targets
 if(!custom)return
 for(const [i,name] of ['R','L'].entries()){
  const a=custom[name],w=b.goals[i]
  if(!a)continue
  const v=Array.isArray(a)?a:a.at
  if(v?.length!==3||!v.every(Number.isFinite))throw Error('local XYZ required for '+name)
  b.grab(i,v,lim(a.weight??w?.a??1),a.item||w?.item||b.M.prop,a.grip??w?.grip??.74,
    a.reach??(w?w.tip/b.k:.116),a.palm||w?.palm)
 }
 if(custom.look)b.look=custom.look
}
function localPoint(pt,origin,yaw){return rot(sub(pt,origin),-yaw)}
function worldPoint(pt,origin,yaw){return add(origin,rot(pt,yaw))}


function sample(name,t,p={},out={}){
 const M=typeof name==='number'?list[name]:catalog[name?.name||name]
 if(!M||!Number.isFinite(t))throw Error('Motions30 '+name+' @'+t)
 let k=(p.height??(p.stature||1)*1.7)/1.7;if(k>4)k/=100
 const u=lim(t/M.duration),b=frame(M,u,p,k,t)
 if(M.group==='가')doors(b,M.key)
 else if(M.group==='나')sale(b,M.key)
 else other(b,M.key)
 pin(b);reference(b);pose(b,out);if(b.after)b.after(out)
 if(b.peer){
   const q=b.peer,k2=q.height/1.7,a=frame(M,u,{sex:q.sex},k2,t)
   const local=v=>rot(sub(v,q.offset),-q.yaw)
   a.pitch=q.pitch||0;a.look=local(q.look)
   for(let i=0;i<2;i++)if(q.targets[i])a.grab(i,local(q.targets[i]),q.weight,M.prop,.76)
   if(q.adjust)q.adjust(a)
   if(p.peerTargets){a.p.targets=p.peerTargets;pin(a)}
   const j=pose(a);j.root={position:q.offset,yaw:q.yaw}
   out.pair={otherPosition:q.offset,otherYaw:q.yaw,meeting:q.look,other:j}
 }
 return out
}

// staff6: one row per visible actor. In this format limb column Y carries length.
function write(batch,index,o,origin=O,yaw=0,a=null,weight=1,walk=false){
 const B=batch.matrices,K=index*288,k=o.scale,L=o.joints,angle=yaw+o.root.yaw
 const base=add(origin,rot(o.root.position,yaw))
 if(!(K>=0&&K+288<=B.length))throw RangeError('staff6 row')
 for(let i=0;i<24;i++){
  if(!L[i]||walk&&(i===0||i>=3&&i<=8||i===15))continue
  let j=L[i],axes=j.axes.map(v=>mul(v,k)),q=add(base,rot(j.position,angle))
  if([3,4,6,7,9,10,11,12,13,14].includes(i)){
    axes[1]=i===11||i===14?mul(o.hands[i===11?'R':'L'].direction,.137*k):sub(L[i+1].position,j.position)
  }
  for(let l=0;l<4;l++){
   const x=l===3?q:rot(axes[l],angle)
   for(let r=0;r<3;r++){let m=K+12*i+4*r+l;B[m]=weight>=1?x[r]:B[m]+(x[r]-B[m])*weight}
  }
 }
 const per=batch.models?.[a?.body6]?.u?.per?.value,ps=per?.image?.data,m=index*24
 if(ps){if(!walk)ps[m+2]=o.sit;ps[m+6]=o.hands.R.grip;ps[m+7]=o.hands.L.grip;ps[m+11]=0;per.needsUpdate=true}
 if(batch.data)batch.data.needsUpdate=true
 return o
}
// Keep venue/prop ownership in the host, even when a person leaves the camera.
function action(name,start,p={}){
 const M=catalog[name];if(!M)throw Error('Unknown action '+name)
 let last=-1,done=false,cache,final
 return {name:M.name,start,params:p,get done(){return done},at(t){
  let v=lim(t-start,0,M.duration)
  if(done)return final
  if(v===last)return cache
  cache=sample(M.name,v,p,cache||{});last=v
  if(!done){
   p.drive?.(cache.signals,cache.tools,cache)
   if(v>=M.duration){done=true;final=cache;p.commit?.(final.tools,final.signals,final)}
  }
  return cache
 }}
}
// 빌려주는 이름표는 층 바깥에서 한 번만 만듦. attach 안에서 만들면 Moments17 이 그것을 계속 들고 있어 지나간 층 사람 전부가 안 지워졌음(층마다 100~200MB)
const lent=new WeakMap(),none={}
function lent30(orig){const k=orig||none;if(!lent.has(k))lent.set(k,{list:[...(orig?.list||[]),...list],sample:(n,...args)=>catalog[n]?.name===n?sample(n,...args):orig.sample(n,...args)});return lent.get(k)}
function attach(key,T,scene,batch,bodies,resolve){
 if(batch.__act30)return batch.__act30
 if(batch.update.moments17)throw Error('Install Motions30.attach at the original Moments17.attach call')
 const base=batch.update,end=batch.dispose,cache=new Map(),timed=new WeakMap()
 const api={play(a,name,t,p={}){const q=action(name,t,{stature:a.stature,sex:a.sex17,...p});timed.set(a,q);return q},
  finish(a){const q=timed.get(a);if(q)q.at(q.start+catalog[q.name].duration);timed.delete(a)},
  forget(a){const q=cache.get(a);q?.dispose();cache.delete(a);timed.delete(a)}}
 batch.__act30=api
 batch.update=function(L,hi,t,mid){
  const result=base.call(this,L,hi,t,mid),used=new Set()
  for(let j=0;j<L.length;j++){
   const a=L[j],cue=a.cue29,q=timed.get(a),M=catalog[q?.name||(cue?.name?.endsWith?.("30")?cue.name:"")]
   if(!M)continue
   const p=q?.params||resolve?.(a,M.name,cue)||{},start=q?.start??cue.start
   if(t<start)continue
   const dt=t-start,run=p.walk&&M.walk
   const o=q?q.at(t):sample(M.name,dt,{stature:a.stature,sex:a.sex17,...p})
   const offset=p.origin||[a.rx,(p.ground??G.PEOPLE_FLOOR?.[key]?.ground??0)+(a.lift6||0),a.ry],yaw=p.yaw??a.ra
   const weight=p.blend===false?1:e(dt,0,.17)
   write(batch,a.row6??j,o,offset,yaw,a,weight,run)
   const peer=p.peer
   if(o.pair&&peer&&L.includes(peer))write(batch,peer.row6??L.indexOf(peer),o.pair.other,offset,yaw,peer,weight,run)
   if(!q)p.drive?.(o.signals,o.tools,o)
   if(p.view&&G.Props30){
    let view=cache.get(a);if(!view){view=G.Props30.view(scene,p);cache.set(a,view)}
    view.update(o.tools,offset,yaw);used.add(a)
   }
   if(q?.done&&!p.hold)timed.delete(a)
  }
  for(const [a,v] of cache)if(!used.has(a)){v.dispose();cache.delete(a)}
  return result
 }
 batch.dispose=function(){for(const v of cache.values())v.dispose();cache.clear();delete batch.__act30;batch.update=base;batch.dispose=end;return end?.call(this)}
 // The director enumerates 26..29 synchronously; lend it only extra clip names.
 const orig=G.Motions28
 try{
   G.Motions28=lent30(orig)
   G.Moments17?.attach(key,T,scene,batch,bodies)
 }finally{if(orig)G.Motions28=orig;else delete G.Motions28}
 return api
}
G.Motions30={list,sample,attach,action,write,localPoint,worldPoint,info:catalog}
if(typeof module!=='undefined'&&module.exports)module.exports=G.Motions30
})(typeof window==='undefined'?globalThis:window)

;
/* AN'S 30 • persistent object tracks. r147, y-up metres. No timers, no scene hooks. */
(function(G){
'use strict'
const {cos,sin,PI}=Math, Z=[0,0,0]
const packed={phone:'A09_phone',pram:'B02_stroller',cart:'B01_market_cart',wheelchair:'B04_wheelchair',tablet:'D03_tablet',coat6:'A13_overcoat',tote6:'A04_fold_tote'}
const T=G.THREE
let packedReady,stock,texture,stockMaterials
async function unpack(){
 const D=G.PROPS6_DATA
 if(!D)return
 const im=new Image();im.src=D.atlas;await im.decode()
 texture=new T.Texture(im);texture.flipY=false;texture.encoding=T.sRGBEncoding;texture.needsUpdate=true
 const u=D.raw||new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const nv=D.nv,ni=D.ni,V=[];let o=0
 for(let c=0;c<11;c++){
  const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv
  const R=new Uint16Array(nv);let p=0
  for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}
  V.push(R)
 }
 const I=new Uint32Array(ni);let p=0
 for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+ni*2]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
 stock={I,V,D}
 stockMaterials=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture})
}
function ready(){
 if(!packedReady)packedReady=Promise.all([unpack(),...[G.Props27,G.Props28,G.Props29].map(P=>P?.ready?.())])
 return packedReady
}
function stockMesh(id,group){
 if(!stock)throw Error('await Props30.ready() with people-props.js')
 const {D,I,V}=stock,item=D.items[packed[id]]
 for(const [first,N,,wheel,pivot] of item.l[0][0].runs){
  let xyz=[],uv=[],rgb=[],g=new T.BufferGeometry()
  for(let j=first*3;j<(first+N)*3;j++){
   const i=I[j]
   for(let a=0;a<3;a++){xyz.push(((V[a][i]<<16)>>16)/32767*D.range-(pivot?.[a]||0));rgb.push((V[5+a][i]/255)**2.2)}
   uv.push(V[3][i]/65535,V[4][i]/65535)
  }
  for(const [name,value,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(value,n))
  g.computeVertexNormals()
  const m=new T.Mesh(g,stockMaterials);group.add(m)
  if(pivot){m.position.fromArray(pivot);m.userData.radius=pivot[1];m.name=wheel}
 }
 if(id==='pram'||id==='cart'||id==='wheelchair'){
  let q=item.a.grip_R;group.position.set(0,-q[1],-q[2])
 }
}
const cocoa=0x805538,espresso=0x392d2d,umber=0xa67845,berry=0xa43543,wine=0x722d3c,gold=0xe7b465,
 ink=0x233246,petrol=0x366563,fern=0x59a68a,slate=0x4e6170,alum=0xa3b3bf,cream=0xfff1d7,paper=0xfffbf1
function build(id,opt={}){
 const root=new T.Group(),g=new T.Group();root.add(g);root.name=id;root.userData.obj=g
 const lib=[G.Props27,G.Props28,G.Props29].find(p=>p?.info?.[id])
 if(packed[id])stockMesh(id,g)
 else if(lib){
  const m=lib.mesh(lib.build(id,{lod:opt.lod||0,inside:true,open:0,...(id==="mealTray"?{full:false}:{})}));g.add(m);root.userData.original=m;root.userData.lib=lib
 }else{
  const mats=new Map()
  const add=(geo,x,y,z,c,name='',parent=g)=>{
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,metalness:c===alum||c===gold?.43:.045,roughness:.55,side:T.DoubleSide}))
   const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);parent.add(m);m.name=name;m.userData.own=true;return m
  }
  const B=(x,y,z,w,h,d,c,name,parent)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,name,parent)
  const C=(x,y,z,r,h,c,name,parent)=>add(new T.CylinderGeometry(r,r,h,12),x,y,z,c,name,parent)
  const E=(x,y,z,w,h,d,c,name,parent)=>{let a=add(new T.SphereGeometry(1,12,8),x,y,z,c,name,parent);a.scale.set(w,h,d);return a}
  const line=(a,b,r,c,name,parent)=>{let v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=C(...b.map((s,i)=>(s+a[i])/2),r,v.length(),c,name,parent);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m}
  const ring=(x,y,z,r,t,c,name,parent)=>add(new T.TorusGeometry(r,t,5,20),x,y,z,c,name,parent)
  const P=(name,x,y,z,parent=g)=>{const q=new T.Group();q.name=name;q.position.set(x,y,z);parent.add(q);return q}
  const pane=(x,w,h,parent=g)=>{
   for(let i of [-1,1]){B(x+i*w/2,h/2,0,.032,h,.038,slate,'',parent);B(x,i===1?h:.036,0,w,.06,.042,ink,'',parent)}
   const glass=B(x,h/2,0,w-.032,h-.08,.012,0x97b5c8,'',parent)
   Object.assign(glass.material,{transparent:true,opacity:.19,depthWrite:false})
   B(x,1.084,0,w,.034,.017,cream,'',parent)
  }
  if(id==='swing'){
   let w=(opt.r||.76)+.119,x=-(opt.dir||1)*(opt.r||.76),h=opt.contact||1
   pane(-(opt.dir||1)*w/2,w,2.095);g.position.y=-h;g.position.z=opt.plate?.0385:.046
   if(opt.plate)B(x,h,-.026,.165,.29,.025,alum)
   else{C(x,h,-.046,.013,.31,gold);for(let i of [-1,1])B(x,h+i*.128,-.021,.019,.021,.06,slate)}
  }else if(id==='slideGate'){
   for(let i of [-1,1])pane(0,.723,2.096,P('leaf'+i,i*.362,0,0))
  }else if(id==='reader'){
   B(0,0,.032,.148,.217,.041,ink);B(0,.017,.008,.11,.107,.009,petrol);B(0,-.057,.005,.08,.011,.008,gold)
  }else if(id==='wallet'){
   B(-.052,0,0,.104,.091,.022,espresso);const flap=P('flap',0,0,0)
   B(.052,0,0,.104,.091,.022,cocoa,'',flap)
   for(let i=0;i<3;i++){B(.05,.018-i*.019,.012,.086,.029,.002,[alum,ink,gold][i],'',flap);B(.05,.009-i*.019,.014,.094,.018,.004,cocoa,'',flap)}
   B(-.054,0,.012,.079,.063,.004,umber)
  }else if(id==='terminal'||id==='pad'){
   B(0,.013,0,.179,.024,.218,ink);B(0,.045,0,.124,.066,.129,slate)
   const m=P('tilt',0,id==='pad'?.047:.095,0)
   B(0,0,0,.186,.035,.207,slate,'',m);B(0,.02,.018,.16,.006,.144,petrol,'',m)
   if(id==='terminal'){
    B(0,.02,-.074,.11,.007,.011,ink,'',m);B(0,.024,.071,.09,.006,.011,fern,'led',m)
    for(let j of [-1,0,1])ring(.036*j,.025,0,.012,.002,cream,'',m).rotation.x=PI/2
   }else{
    B(0,.023,0,.15,.004,.117,paper,'',m)
    for(let i=0;i<12;i++)B(-.05+i*.009,.026,.016*sin(i*1.6),.012,.002,.007,ink,'ink'+i,m)
   }
  }else if(id==='stylus'){
   C(0,.077,0,.005,.15,ink);C(0,.013,0,.0056,.012,alum);C(0,.15,0,.005,.004,gold)
  }else if(id==='stock'){
   B(0,.076,0,.21,.146,.148,cream);B(0,.071,0,.212,.094,.15,berry)
   B(0,.15,0,.089,.001,.048,paper)
   for(let i=-7;i<=7;i++)B(i*.004,.151,0,.0014+i%2*.0006,.001,.036,ink)
   B(0,.152,0,.112,.001,.003,0xf53123,'led')
  }else if(id==='parcel'){
   B(0,-.014,0,.212,.044,.119,petrol)
   for(let i of [-1,1]){
    let m=P('fold'+i,i*.105,.007,0)
    B(i*.055,0,0,.111,.019,.119,fern,'',m);B(i*.098,0,0,.015,.021,.12,cream,'',m)
   }
  }else if(id==='boxBase'){
   B(0,.003,0,.316,.008,.237,umber)
   for(let i of [-1,1]){B(.155*i,.043,0,.008,.085,.24,cocoa);B(0,.043,.118*i,.316,.085,.008,cocoa)}
  }else if(id==='ribbon'){
   B(0,-.08,0,.32,.16,.213,cream);B(0,-.032,0,.328,.054,.223,wine)
   B(0,-.073,0,.025,.16,.226,gold)
   for(let i of [-1,1]){let m=ring(i*.043,.023,0,.042,.007,gold,'loop'+i);m.scale.y=.51
    B(i*.067,.008,0,.133,.008,.021,gold,'tail'+i)}
   E(0,.018,0,.021,.016,.017,gold)
  }else extra(id,{B,C,E,P,line,ring},opt)
 }
 return root
}

function extra(id,r,opt){
 const {B,C,E,P,line,ring}=r
 if(id==='cape'){
  // Tailored half-shell over the shoulders, panels do not close across the face.
  const v=[],c=[],uv=[],g=P('collar',0,0,0)
  for(let i=0;i<=26;i++){
   const t=(i/26-.5)*4.52
   for(let j=0;j<5;j++){
    const w=[.139,.21,.241,.233,.271][j],h=[.029,-.036,-.172,-.37,-.582][j],d=[.11,.162,.177,.15,.163][j]
    v.push(w*sin(t),h-.017*sin(t)**2,.104-d*cos(t));uv.push(i/26,j/4)
    if(i&&j){let k=i*5+j;c.push(k-6,k-1,k,k-6,k,k-5)}
   }
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(c);geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x36526a,side:T.DoubleSide}));g.add(m);m.userData.own=true
  for(const i of [-1,1]){
    let q=P('lapel'+i,i*.146,-.041,.173,g)
    B(0,-.117,0,.067,.254,.036,0x698494,'',q).rotation.z=.26*i
    E(i*.059,-.213,-.056,.074,.234,.102,0x36526a,'',q)
    for(let j=0;j<3;j++)E(0,-.197-j*.09,.045,.01,.01,.008,gold,'',q)
    line([i*.17,-.248,.218],[i*.21,-.055,.14],.009,0x658096,'',g)
   }
 }else if(['chair','sofa','barSeat','bed'].includes(id)){
  const h=opt.position[1],bed=id==='bed',sofa=id==='sofa',bar=id==='barSeat'
  const w=sofa?1.41:bed?1.02:.487,l=bed?2.12:sofa?.62:.45
  B(0,-.041,0,w,.082,l,bed?paper:sofa?petrol:0xab7653)
  if(bar){
   C(0,-h/2,0,.04,h,slate);C(0,-h+.022,0,.204,.042,ink)
   ring(0,(opt.foot||.27325)-h,0,.228,.014,gold).rotation.x=PI/2
  }else{
   for(let i of [-1,1])for(let j of [-1,1])B(i*(w*.5-.048),-h/2,j*(l*.5-.052),.044,h,.044,cocoa)
   if(bed){B(0,-.206,0,w-.014,.268,l-.035,0xe8d9bf);B(0,.073,-1.054,w,.588,.084,cocoa);E(0,.059,-.823,.363,.082,.185,cream)}
   else if(sofa){
    B(0,-.179,0,w,.238,l,0x294949)
    B(0,.218,-.297,w,.552,.15,petrol).rotation.x=-.138
    for(let i of [-1,1])B(i*.663,.063,0,.147,.29,l,0x395956)
   }else{
    B(0,.286,-.219,w,.19,.053,cocoa)
    for(let i of [-1,1])B(i*.186,.171,-.219,.033,.365,.042,cocoa)
   }
  }
 }else if(id==='mirrorStand'){
  B(0,.928,0,.86,1.85,.057,ink);B(0,.93,-.035,.81,1.777,.018,0xa8bec7)
  for(let i of [-1,1])B(i*.405,.93,-.052,.018,1.83,.019,gold)
  for(let i of [-1,1])B(i*.097,1.25,-.047,.039,.52,.002,0xdbebee).rotation.z=-.63
 }else if(id==='slipper'){
  E(0,-.009,.009,.071,.052,.164,cream);E(0,-.034,.003,.073,.028,.166,slate)
  E(0,.027,.011,.069,.052,.108,petrol)
  for(let i=-1;i<=1;i++)line([-.05,.071,.034+i*.017],[.05,.071,.041+i*.017],.0045,paper)
  E(0,.041,-.093,.064,.042,.052,ink)
 }else if(id==='gauge'){
  B(0,-.02,0,.141,.023,.345,ink);B(0,.014,.134,.135,.067,.019,alum)
  B(0,.008,-.115,.14,.04,.022,gold,'slide')
  for(let i=0;i<27;i++)B(-.066,.001,-.139+i*.01,i%5?.009:.024,.003,.002,cream)
 }else if(id==='watch'){
  E(0,0,0,.043,.026,.05,cocoa)
  C(0,.017,0,.025,.013,gold);C(0,.026,0,.021,.005,ink)
  B(0,.03,.01,.002,.003,.018,cream);B(.005,.03,0,.01,.003,.002,paper)
 }else if(id==='band'){
  ring(0,0,0,.014,.0038,gold);E(0,.016,0,.006,.006,.007,0xd0e6ef)
 }else if(id==='cosmetic'){
  C(0,-.014,0,.019,.064,wine);C(0,.019,0,.017,.012,gold);C(0,-.046,0,.014,.012,0xe8b9a2)
 }else if(id==='spray'){
  B(0,-.025,0,.051,.069,.043,0xba7446);B(0,-.023,.022,.038,.023,.002,cream);C(0,.014,0,.014,.017,gold)
  C(0,.031,0,.01,.015,ink,'button')
  for(let i=0;i<12;i++)E(.022+i*.005,.027+.014*sin(3*i),.009*cos(2*i),.002,.002,.002,0xa4c4cc,'spray'+i)
 }else extended(id,r,opt)
}
function extended(id,{B,C,E,P,line,ring},opt){
 if(id==='iron'){
  E(0,.012,-.016,.069,.014,.116,alum);E(0,.029,-.006,.066,.034,.111,petrol)
  E(0,.059,-.038,.062,.047,.07,cream)
  line([0,.039,.059],[0,.119,.042],.012,ink)
  line([0,.117,-.067],[0,.117,.043],.015,wine)
  line([0,.117,-.067],[0,.055,-.071],.013,ink)
  C(0,.068,.03,.026,.014,gold)
 }else if(id==='pressCloth'){
  B(0,0,0,.414,.014,.416,0x83a0bb)
  for(let i=-4;i<5;i++)B(i*.044,.007,0,.004,.001,.411,0xc0d4d9)
  for(let i=0;i<4;i++)C(.157,.01,i*.066-.128,.006,.004,cream)
 }else if(id==='radio'){
  B(0,.017,0,.062,.135,.033,ink);C(-.018,.129,0,.005,.114,slate)
  B(0,.018,.018,.052,.054,.006,slate)
  for(let i=0;i<5;i++)B(0,.041-i*.009,.021,.044,.003,.004,ink)
  C(.014,.093,0,.009,.013,ink);B(.014,.066,.018,.011,.006,.004,fern,'led')
  B(-.033,.042,0,.009,.029,.021,wine)
 }else throw Error('Unknown Props30 '+id)
}
function tickMore(q,F){
 if(q.kind==='radio')F('led').material.emissive.setHex(q.lit?0x55d585:0)
}

function adjust(q,F,g){
 if(q.kind==='spray'){
  F('button').position.y=.031-.007*q.press
  for(let i=0;i<12;i++){let m=F('spray'+i);m.scale.setScalar(.0025*q.spray);m.position.x=.023+.064*q.spray*i/11}
 }
 if(q.kind==='gauge')F('slide').position.z=-.115+.072*q.read
 if(q.kind==='cape')for(let i of [-1,1])F('lapel'+i).rotation.z=.23*i*(1-q.drape)
 if(q.anim)tickMore(q,F,g)
}

function update(root,q){
 const d=root.userData,g=d.obj,f=q.open||0,F=n=>g.getObjectByName(n)
 root.position.fromArray(q.position);root.rotation.set(...q.rotation,'YXZ')
 const a=q.at
 if(a)g.position.set(-a[0],-a[1],-a[2])
 if(q.scale)g.scale.fromArray(q.scale)
 if(q.mirror)g.scale.x=-1
 if(d.original&&q.open!=null&&d.f!==f){d.lib.actuate?.(d.original,f,q.joint);d.f=f}
 if(q.kind==='mop')d.lib.pose(d.original,'pole',q.tilt)
 if(q.travel!=null)for(let m of g.children)if(m.userData.radius)m.rotation.x=q.travel/m.userData.radius
 if(q.kind==='slideGate')for(let i of [-1,1])F('leaf'+i).position.x=i*(.362+f*.692)
 if(q.kind==='wallet')F('flap').rotation.y=-2.96*(1-f)
 if(q.kind==='pad')for(let i=0;i<12;i++)F('ink'+i).scale.x=Math.max(.001,Math.min(1,q.progress*12-i))
 if(q.kind==='terminal'||q.kind==='stock')F('led').material.emissive.setHex(q.lit?0xa6471a:0)
 if(q.kind==='parcel'){F('fold1').rotation.z=q.foldB*2.93;F('fold-1').rotation.z=-q.foldA*2.91}
 if(q.kind==='ribbon')for(let i of [-1,1]){
  const t=q.progress;let m=F('loop'+i)
  m.scale.set(.06+.94*t,.06+.45*t,1);m.position.set(i*.043*t,.019*t,0)
  F('tail'+i).rotation.y=i*(1-t)*.39
 }
 if(q.custom)adjust(q,F,g)
 return root
}
function release(m){
 const seen=new Set()
 m.traverse(a=>{if(a.geometry)a.geometry.dispose();if(a.userData.own&&a.material&&!seen.has(a.material)){seen.add(a.material);a.material.dispose()}})
 m.removeFromParent()
}
function view(parent,opt={}){
 const nodes=new Map(),stage=new T.Group()
 parent.add(stage)
 return {stage,nodes,update(items,origin=Z,yaw=0){
  stage.position.fromArray(origin);stage.rotation.y=yaw
  const use=new Set()
  for(let q of items){
   if(opt.bind?.(q,stage)===true)continue
   let m=nodes.get(q.id)
   if(!m){m=build(q.kind,q);nodes.set(q.id,m);stage.add(m)}
   use.add(q.id);update(m,q)
  }
  for(const [id,m] of nodes)if(!use.has(id)){release(m);nodes.delete(id)}
 },dispose(){for(const m of nodes.values())release(m);nodes.clear();stage.removeFromParent()}}
}
G.Props30={build,view,update,ready,release,packed}
})(typeof window==='undefined'?globalThis:window)
