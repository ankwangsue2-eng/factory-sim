// 손 뻗기: 두 마디 팔 + 몸통 숙임·돌림 + 무릎 굽힘으로 손끝을 목표점에 정확히 댐. 화면·three.js 없이 도는 순수 계산.
// 좌표 = rig.js 와 같은 사람 기준(원점 두 발 가운데 바닥, +x 그 사람의 왼쪽, +y 위, +z 앞), 길이 단위는 m ÷ 키 배율(a.stature).
// 뼈 길이도 rig.js 와 같음. rig 의 뒷단계가 어깨~손목을 .533 에서 자르므로 여기서는 .528 까지만 씀.
const REACH={up:.293,fore:.256,hand:.137,arm:.528,hip:.925,shoulder:[.169,.404,-.004],head:.61,thigh:.432,shin:.413,ankle:.081,
 max:{pitch:.98,yaw:.62,drop:.50,elbow:2.53,wrist:.96,knee:2.36}}
function reachKit(){
 const {sin,cos,hypot,max,min,acos,sqrt,abs}=Math,R=REACH
 const cl=(x,a,b)=>x<a?a:x>b?b:x,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],sub=(a,b)=>add(a,b,-1),len=a=>hypot(a[0],a[1],a[2])
 const unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 const angle=(a,b)=>acos(cl(dot(unit(a),unit(b)),-1,1))
 // rig 의 spine(): 앞으로 숙임 → 좌우 돌림
 const spine=(v,p,y)=>{const Y=cos(p)*v[1]-sin(p)*v[2],Z=sin(p)*v[1]+cos(p)*v[2];return [cos(y)*v[0]+sin(y)*Z,Y,cos(y)*Z-sin(y)*v[0]]}
 // 무릎을 굽히거나 숙이면 엉덩이가 뒤로 빠져 무게가 발 위에 남음
 const back=(drop,pitch)=>-.17*(1-(1-min(1,drop/.46))**2)-.115*sin(pitch)
 const hipAt=b=>[0,R.hip-b.drop,back(b.drop,b.pitch)]
 const socketAt=(b,s,W=1)=>add(hipAt(b),spine([s*R.shoulder[0]*W,R.shoulder[1],R.shoulder[2]],b.pitch,b.yaw))
 // 다리: 발목(발 가운데에서 .081 위)까지 두 마디. 무릎은 앞쪽
 function kneeAt(b){
  const h=hipAt(b),d=[0,R.ankle-h[1],-h[2]],l=min(len(d),R.thigh+R.shin-1e-4),ax=unit(d)
  const m=(R.thigh**2-R.shin**2+l*l)/(2*l),e=sqrt(max(0,R.thigh**2-m*m)),pole=unit(add([0,0,1],ax,-ax[2]))
  return {p:add(add(h,ax,m),pole,e),flex:Math.PI-acos(cl((R.thigh**2+R.shin**2-l*l)/(2*R.thigh*R.shin),-1,1))}
 }
 // 팔꿈치: 아래·바깥으로. rig.js 의 (.74,-.65,-.69) 는 위·앞으로 뻗으면 팔과 나란해져 팔꿈치가 휙 뒤집히므로 뒤쪽을 뺌
 function elbowAt(sock,wrist,s){
  const v=sub(wrist,sock),l=cl(len(v),abs(R.up-R.fore)+.002,R.up+R.fore-.0009),ax=unit(v),m=(R.up**2-R.fore**2+l*l)/(2*l)
  const pole=[s*.9,-.72,-.12];let e=add(pole,ax,-dot(ax,pole));if(dot(e,e)<1e-7)e=add([0,-1,0],ax,ax[1])
  return add(add(sock,ax,m),unit(e),sqrt(max(0,R.up**2-m*m)))
 }
 const slerp=(a,b,t)=>{const w=angle(a,b),n=sin(w);return n<1e-5?unit(mix(a,b,t)):add(a.map(v=>v*sin((1-t)*w)/n),b,sin(t*w)/n)}
 // 어깨에서 본 두 자리 사이를 둥글게 이음(곧게 이으면 손이 어깨를 뚫고 지나감)
 const swing=(a,b,t)=>slerp(unit(a),unit(b),t).map(v=>v*(len(a)+(len(b)-len(a))*t))
 // 손끝이 tip 에 오도록 손 방향을 고름: 바라던 방향에서 시작해 손목이 꺾이는 한계까지만 아래팔 쪽으로 돌림
 function arm(sock,tip,s,want){
  let dir=unit(want),wrist,elbow,bend
  for(let k=0;k<14;k++){
   wrist=add(tip,dir,-R.hand);elbow=elbowAt(sock,wrist,s);const f=unit(sub(wrist,elbow));bend=angle(f,dir)
   if(bend<=R.max.wrist*.93)break
   dir=unit(mix(dir,f,min(1,(bend-R.max.wrist*.86)/bend)))
  }
  const far=len(sub(wrist,sock)),elbowFlex=Math.PI-angle(sub(sock,elbow),sub(wrist,elbow))
  return {tip,dir,wrist,elbow,bend,far,elbowFlex}
 }
 const head=b=>add(hipAt(b),spine([0,R.head,.06],b.pitch,b.yaw))
 // 집기에 몸이 닿나: 집기 앞면이 z=front, 높이 top. 그보다 낮은 몸 부분은 앞면을 못 넘음
 function hits(b,front,top){
  if(front==null)return 0
  let bad=0;const h=head(b),k=kneeAt(b).p,c=add(hipAt(b),spine([0,.36,.09],b.pitch,b.yaw))
  if(h[1]-.13<top)bad=max(bad,h[2]+.105-front)
  if(c[1]-.05<top)bad=max(bad,c[2]+.035-front)
  if(k[1]-.05<top)bad=max(bad,k[2]+.035-front)
  return max(0,bad)
 }
 /* 자세 하나 정하기.  tip=[x,y,z] 손끝 목표(사람 기준, 키 배율로 나눈 값), hand 1 왼손/-1 오른손/0 알아서(오른손 먼저, 물건이 왼쪽에 있으면 왼손),
    front·top = 집기 앞면까지 거리와 윗면 높이(사람 기준), want = 손이 향할 방향. 못 닿으면 ok:false 와 모자란 거리 */
 function solve({tip,hand=0,front=null,top=9,want=null,W=1,two=null,stiff=1}){// two = 반대쪽 손끝 목표(두 손으로 집을 때)
  const s=hand||(tip[0]>.07?1:-1)
  let best=null
  const test=(drop,pitch,yaw,sharp=0)=>{
   const b={drop,pitch,yaw},knee=kneeAt(b);if(knee.flex>R.max.knee)return
   const sock=socketAt(b,s,W),w=want||unit(add(mix([0,0,1],unit(sub(tip,sock)),.45),[-s*.16,0,0])),a=arm(sock,tip,s,w)
   const over=max(0,a.far-R.arm)+max(0,.17-a.far)+max(0,a.bend-R.max.wrist)*.3+max(0,a.elbowFlex-R.max.elbow)*.3
   const off=two?max(0,len(sub(add(two,unit([-w[0],w[1],w[2]]),-R.hand),socketAt(b,-s,W)))-R.arm):0
   const push=hits(b,front,top)
   // 편한 자세일수록 값이 작음. 팔이 .47 쯤 뻗을 때가 자연스러움
   const cost=over*4000+off*4000+push*2600+(drop*drop*4.2+drop*2.3)*stiff+pitch*pitch*2+yaw*yaw*1.5+(a.far-.45)**2*7+a.bend*a.bend*.32
   if(!best||cost<best.cost)best={cost,over:over+off,push,b,a,sock,knee,sharp}
  }
  for(const drop of [0,.03,.08,.15,.22,.29,.36,.43,.49])for(const pitch of [0,.09,.2,.33,.47,.62,.78,.95])for(const yaw of [0,.16,.34,.55])test(drop,pitch,-s*yaw)
  for(const yaw of [.12,.25])test(0,.06,s*yaw)
  let st=[.05,.09,.11];for(let n=0;n<9;n++){// 가까운 값으로 다듬기
   const {drop,pitch,yaw}=best.b
   for(const [i,j,k] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[1,-1,0],[-1,1,0]])test(cl(drop+i*st[0],0,R.max.drop),cl(pitch+j*st[1],0,R.max.pitch),cl(yaw+k*st[2],-R.max.yaw,R.max.yaw))
   if(best.b.drop===drop&&best.b.pitch===pitch&&best.b.yaw===yaw)st=st.map(v=>v*.5)
  }
  const {b,a,over,push,sock,knee}=best
  return {ok:over<1e-6&&push<.012,short:over,push,side:s,drop:b.drop,pitch:b.pitch,yaw:b.yaw,tip:tip.slice(),dir:a.dir,wrist:a.wrist,elbow:a.elbow,socket:sock,bend:a.bend,far:a.far,elbowFlex:a.elbowFlex,knee:knee.flex,cost:best.cost}
 }
 // 몸 자세 b 와 손끝·손 방향이 주어졌을 때 온 팔을 다시 세움(프레임마다 부름). 닿지 않으면 손끝을 어깨 쪽으로 당김
 function pose(b,s,tip,dir,W=1){
  const sock=socketAt(b,s,W);let d=unit(dir),w=add(tip,d,-R.hand),v=sub(w,sock),l=len(v),cut=0
  if(l>R.arm){cut=l-R.arm;w=add(sock,v,R.arm/l)}else if(l<.13){cut=.13-l;w=add(sock,unit(v),.13)}
  const elbow=elbowAt(sock,w,s),f=unit(sub(w,elbow)),over=angle(f,d);if(over>R.max.wrist)d=slerp(f,d,R.max.wrist/over) // 손목은 한계까지만 꺾임
  return {socket:sock,wrist:w,elbow,tip:add(w,d,R.hand),dir:d,cut,bend:angle(sub(w,elbow),d),elbowFlex:Math.PI-angle(sub(sock,elbow),sub(w,elbow)),knee:kneeAt(b).flex}
 }
 const toLocal=(p,x,z,a,H=1)=>{const u=p[0]-x,w=p[2]-z;return [(cos(a)*u-sin(a)*w)/H,p[1]/H,(sin(a)*u+cos(a)*w)/H]}
 const toWorld=(p,x,z,a,H=1)=>[x+(p[0]*cos(a)+p[2]*sin(a))*H,p[1]*H,z+(p[2]*cos(a)-p[0]*sin(a))*H]
 const turn=(v,a)=>[v[0]*cos(a)+v[2]*sin(a),v[1],v[2]*cos(a)-v[0]*sin(a)]
 return {solve,pose,arm,socketAt,hipAt,kneeAt,head,hits,toLocal,toWorld,turn,add,sub,mix,unit,len,cl,angle,slerp,swing}
}
// 물건을 잡을 때 손끝이 갈 곳(물건 틀 기준). 좁은 물건은 옆을 감싸고, 넓적한 물건은 앞 모서리를 쥠
// 폭 12 cm 까지는 한 손으로 옆을 감싸고, 그보다 크거나 키 큰 상자는 두 손바닥으로 양옆을 받침
// up = 깊은 통에서 위로 꺼내는 것: 위에서 손끝으로 쥠
function gripOf(size,side,up=0){
 const [w,h,d]=size;if(up)return {off:[0,h*.5+.012,0],kind:'위에서 쥠',two:false}
 const two=w>.12||h>.3&&w>.10
 return {off:[side*(w*.5+(two?.013:.011)),two?-h*.08:0,two?-d*.5+Math.min(.075,d*.6):0],kind:two?'두 손':'감싸 쥠',two}
}
if(typeof module!=='undefined')module.exports={REACH,reachKit,gripOf}
