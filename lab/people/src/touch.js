// 물건 만지기: 다가가 선 뒤 → 물건을 봄 → 손 뻗음 → 집음 → 꺼내 들고 돌려 봄 → 제자리에 놓음 / 쇼핑백에 담음 / 들고 감.
// 물건은 언제나 한 곳에만 있음: 'shelf'(선반) · 'hand'(손) · 'bag'(담아 감, 선반은 빔) → 직원이 채우면 다시 'shelf'.
// 시간은 엔진 시계(초) 하나만 씀. 동작은 시작할 때 다 정해지고 sample(t) 은 시간만의 함수라 프레임을 건너뛰어도 안 튐.
// 필요한 것: reach.js(reachKit·gripOf). 자료: tools/people_touch.cjs 가 만든 touch-<층>.json. 화면 부품은 맨 아래 shelfView.
const UP7=[0,-.80,.60] // 위에서 아래로 뻗는 손
const TICK7=.25 // 선반 그림을 다시 그리는 박자. 집기·놓기를 이 박자에 맞춰 여러 사람 것을 한 번에 처리
function createTouch(data,{onMove=()=>{}}={}){
 const K=reachKit(),{sin,cos,min,max,ceil,atan2,PI,hypot}=Math,G=data.ground||0
 const mj=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u),lp=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a))
 const spots=data.spots.map((q,i)=>({i,x:q[0],z:q[1],a:q[2],at:[q[3],q[4],q[5]],size:[q[6],q[7],q[8]],yaw:q[9],level:q[10],kind:data.sorts[q[11]],name:data.names[q[12]],room:data.rooms[q[13]],fixture:q[14],hand:q[15],out:q[16],front:q[17],top:q[18]-G,door:q[19]??-1,lift:q[20]!==0,up:q[21]||0,where:'shelf',who:null,gone:0}))
 if(data.meta)for(const s of spots)s.action41=data.meta[s.i]?.action
 for(const i of data.handed||[])spots[i].handed=true // 보석·시계 유리장: 직원이 꺼내 장 위로 건네는 자리(끼워 보기 장면만 씀, 손님 혼자는 못 고름)
 const doors=(data.doors||[]).map((q,i)=>({i,fixture:q[0],at:[q[1],q[2],q[3]],x:q[4],z:q[5],a:q[6],hand:q[7],hinge:[q[8],q[9]],r:q[10],side:q[11],art:q[12]||0,slide:q[13]||null,open:0})) // 유리문 손잡이(문짝 그림이 아직 안 움직이므로 pick 은 문 달린 자리를 뺌)
 const bins=new Map(),cell=(x,z)=>Math.floor(x/4)+1000*Math.floor(z/4);for(const s of spots){const k=cell(s.x,s.z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s)}
 const acts=new Map(),empty=[]
 // 서는 자리가 겹치거나(0.62 m) 같은 물건이면 못 고름
 const free=s=>{if(s.action41&&(s.ready41===null||s.ready41&&!s.ready41()))return false;if(s.where!=='shelf'||s.who!=null)return false;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of bins.get(cell(s.x+i*4,s.z+j*4))||[])if(o.who!=null&&(hypot(o.x-s.x,o.z-s.z)<.74||s.action41&&s.fixture===o.fixture))return false;return true}
 function pick(x,z,{range=9,room=null,kind=null,rnd=Math.random,ok=null,doors=false}={}){// 가까운 것일수록, 편한 높이일수록 자주
  let best=null,score=1e9;const n=ceil(range/4)
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const s of bins.get(cell(x+i*4,z+j*4))||[]){
   const d=hypot(s.x-x,s.z-z);if(d>range||s.handed||room!=null&&s.room!==room||kind&&s.kind!==kind||s.door>=0&&!doors||!free(s)||ok&&!ok(s))continue
   const v=d+rnd()*range*1.3+[3.2,1,0,1.6][s.level];if(v<score){score=v;best=s}}
  return best}
 function reserve(s,id){if(!free(s)||s.ready41&&!s.ready41(id))return false;s.who=id;return true}
 function release(s,id){if(s.who===id&&!acts.has(id))s.who=null}
 /* 자리에 선 뒤 부름. end: 'back' 제자리 / 'bag' 쇼핑백에 / 'carry' 들고 감 / 'feel' 들지 않고 만져만 봄(걸린 옷·못 감추는 물건은 저절로 이것).  x,z,a = 그 사람이 지금 그려지는 자리와 방향, H = a.stature, W = a.build */
 function begin(s,id,t0,{x=s.x,z=s.z,a=s.a,H=1,W=1,end='back',look=3,rnd=Math.random,bag=false,one=bag,into=null}={}){ // into = 담을 곳의 세상 자리(카트). 없으면 배 앞의 쇼핑백·바구니
  if(s.who!==id||s.where!=='shelf'||acts.has(id))return null
  const mode41=s.action41
  if(mode41){
   if(s.ready41===null||s.ready41&&!s.ready41(id))return null
   if(s.lift&&end==='feel')return null
   if(mode41==='write'&&one)return null
   if(mode41==='headphone')look=max(look,4.85)
   if(['headphone','remote','write','squeeze'].includes(mode41))end='back'
  }
  if(!s.lift)end='feel'
  const c=K.toLocal([s.at[0],s.at[1]-G,s.at[2]],x,z,a,H),size=s.size.map(v=>v/H)
  // 쇼핑백은 오른손에 드니 그때는 왼손으로 집음
  // 상품 메시의 양쪽 표면에서 잰 손끝. 키로 크기를 바꾸지 않고 몸의 좌표로만 변환한다.
  const pin41=mode41&&data.meta[s.i].pin
  const off41=h=>K.turn(pin41[h>0?1:0].map(v=>v/H),s.a-a)
  const tries=bag?[1]:[s.hand,-s.hand];let r=null,g=null,off=null
  for(const h of tries){g=pin41?{off:off41(h),two:gripOf(s.size,h,s.up).two}:s.lift?gripOf(size,h,s.up):mode41?{off:[0,0,0],two:false}:{off:[0,min(0,1.2/H-c[1])*(size[1]>.5?.5:0),-size[2]/2+.03],two:false};const at=K.toLocal([s.x,0,s.z],x,z,a,H);if(g.two&&one)return null;const w2=g.two?K.unit([-h*.05,-.12,1]):s.up?UP7:null;r=K.solve({tip:K.add(c,g.off),want:w2,two:g.two?K.add(c,pin41?off41(-h):[-g.off[0],g.off[1],g.off[2]]):null,hand:h,front:at[2]+s.front/H,top:s.top/H,W});if(r.ok)break}
  if(!r.ok)return null // 다른 자리를 고르게 함(예약은 부른 쪽이 release)
  const S=r.side,B={drop:r.drop,pitch:r.pitch,yaw:r.yaw},N={drop:0,pitch:0,yaw:0},hand=r.tip,item=K.sub(c,hand)
  const heavy=g.two,I={drop:0,pitch:heavy?.07:.05,yaw:0}
  let pull=0,Bp=B // 물건이 선반 밖으로 다 나올 만큼 곧게 당김. 모자라면 당기면서 몸도 조금 일으킴
  for(const w of [0,.35,.7,1]){Bp={drop:B.drop,pitch:B.pitch*(1-w*.75),yaw:B.yaw*(1-w*.6)};pull=min(s.out/H+.05,max(.04,hand[2]-K.socketAt(Bp,S,W)[2]-.24));if(pull>s.out/H+.015)break}
  let P1=K.add(hand,[0,.012,-pull])
  if(s.up){P1=K.add(hand,[0,s.up/H,0]);pull=9;const q=K.solve({tip:P1,hand:S,W,want:UP7,front:K.toLocal([s.x,0,s.z],x,z,a,H)[2]+s.front/H,top:s.top/H});Bp={drop:q.drop,pitch:q.pitch,yaw:q.yaw}} // 깊은 통: 턱 위까지 곧게 들어 올림
  const delta41=pin41&&heavy?K.sub(off41(-S),off41(S)):null
  const hang=[S*.225*W,.72,.13],half=pin41&&heavy?S*g.off[0]:size[0]/2+.013,hold=heavy?[S*half,1.04-size[1]*.25,max(.33,.22+size[2]/2)+.06]:[S*.05,1.13-size[1]*.2,.39],hdir=heavy?K.unit([-S*.05,.06,1]):K.unit([-S*.42,.14,.9])
  // 높은 손님도 물건을 진열대 밖으로 빼서 돌려 본다. 회전 중 가장 먼 모서리까지 여유를 둔다.
  if(mode41&&s.lift)hold[2]=min(.34,max(.225,s.front/H-max(item[2],0)-hypot(size[0],size[2])*.5-.042))
  const down=K.unit([0,-.96,.28]),d0=r.dir,low=[1.35,1.05,.82,.95][s.level],rise=[1.15,.85,.62,.75][s.level],slow=.92+.2*rnd()
  // 때: 봄 → 뻗음 → 쥠 → 꺼냄 → 듦 → 살펴봄 → (놓음|담음|들고 감)
  const T={see:t0+.42*slow};T.reach=T.see+low*slow;T.grab=ceil((T.reach+.16)/TICK7)*TICK7;T.lift=T.grab+.34;T.hold=T.lift+rise*slow;T.study=T.hold+look
  if(end==='back'){T.pre=T.study+rise*slow;T.put=T.pre+.36;T.drop=ceil((T.put+.1)/TICK7)*TICK7;T.end=T.drop+(.35+low*.6)*slow}
  else if(end==='bag'){T.pre=T.study+.85*slow;T.put=T.pre+.3;T.drop=T.put+.06;T.end=T.drop+.62*slow}
  else if(end==='feel'){T.lift=T.hold=T.grab;T.study=T.pre=T.put=T.drop=T.grab+look;T.end=T.drop+(.35+low*.6)*slow}
  else T.end=T.study
  let mouth=[-S*.03,.89,.34],BM={drop:.02,pitch:.2,yaw:S*.16};if(into){mouth=K.toLocal([into[0],into[1]-G,into[2]],x,z,a,H);const q=K.solve({tip:mouth,hand:S,W,want:K.unit([mouth[0]*.6,-.55,.6])});BM={drop:q.drop,pitch:q.pitch,yaw:q.yaw}}
  const spin0=(rnd()<.5?-1:1),round=Math.abs(size[0]-size[2])<.02&&!heavy
  // 손에 든 동안 물건 가운데가 손끝에서 얼마나 떨어지나: 두 손이면 두 손바닥 사이, 한 손이면 손바닥에 옆면이 닿게. 집은 순간(m=0)은 선반 자리 그대로
  const inHand=dir=>{if(heavy)return [-S*half,size[1]*.08,-.06];const l=hypot(dir[0],dir[2])||1,n=[-S*dir[2]/l,0,S*dir[0]/l],w=size[0]/2+.014;return [n[0]*w-dir[0]*.052,size[1]*.1-dir[1]*.052,n[2]*w-dir[2]*.052]}
  const settle=t=>end==='carry'||t<T.study||end==='bag'?mj((t-T.grab)/(T.hold-T.grab)):1-mj((t-T.study)/(T.pre-T.study))
  const squeeze=heavy?.06:min(.95,max(.3,1.12-size[0]*7)) // 쥐는 정도 0 편 손 ~ 1 주먹. 손 모양은 몸 부품이 정함
  const act={spot:s,id,end,side:S,T,H,W,x,z,a,two:heavy,short:s.out/H-pull>0,phase:'see',done:false}
  const mixB=(p,q,u)=>({drop:lp(p.drop,q.drop,u),pitch:lp(p.pitch,q.pitch,u),yaw:lp(p.yaw,q.yaw,u)})
  // 어깨 기준으로 섞으면 두 끝이 닿는 한 가운데도 늘 닿음
  const rel=(p,b)=>K.sub(p,K.socketAt(b,S,W)),relH=rel(hang,N),relP=rel(P1,Bp),relG=rel(hand,B),relI=rel(hold,I),relM=rel(mouth,BM)
  // 접촉점은 사람이 멈춘 실제 위치에서 한 번 구하고 물건 기준으로 유지한다.
  // 손목이 꺾이면 팔 길이를 늘리는 대신 손 방향을 먼저 푼다.
  const pose41=(b,side,p,d,w)=>K.pose(b,side,p,mode41&&(heavy||!s.lift)?K.arm(K.socketAt(b,side,w),p,side,d).dir:d,w)
  function contact41(u){
    const v=sin(PI*u)**2
    if(mode41==='pan')return hand
    if(mode41==='mattress'||mode41==='cushion')return K.add(hand,[0,-(mode41==='cushion'?.022:.015)*sin(2*PI*u)**2/H,0])
    if(mode41==='linen'||mode41==='fabric')return K.add(hand,[.032*sin(2*PI*u)*v,-.005*v,0],1/H)
    if(mode41==='fridge'||mode41==='vacuum'){
      // 회전은 실제 문 경첩, 평행 이동은 실제 청소기 진행 방향. 그리는 쪽과 같은 시간축이다.
      const {pivot,angle,push}=data.meta[s.i]
      const at=push?K.add(s.at,push,sin(3*PI*u)**2):K.add(pivot,K.turn(K.sub(s.at,pivot),angle*v))
      return K.toLocal([at[0],at[1]-G,at[2]],x,z,a,H)
    }
    if(mode41==='press')return K.add(hand,[0,.013,-.008],sin(3*PI*u)**2/H)
    if(mode41==='touch')return K.add(hand,[.018*sin(2*PI*u),0,-.002],v/H)
    if(mode41==='mirror')return K.add(hand,[.012*sin(2*PI*u),.024,-.027],v/H)
    return hand
  }

  const stroke41=mode41==='vacuum'?K.solve({tip:contact41(1/6),hand:S,W,front:s.front/H,top:s.top/H}):null
  if(stroke41&&!stroke41.ok)return null
  function local(t){// 한순간의 몸·손끝·손 방향(사람 기준)
   let b=N,p,dir=d0,k=1,grip=1,phase='see',o={k:0}
   if(t<T.see){b=N;p=hang;dir=down;k=0;grip=0}
   else if(t<T.grab){phase=t<T.reach?'reach':'grab';const L=T.reach-T.see,u=(t-T.see)/L,m=mj(u/.86),q=mj((u-.55)/.45)
    b=mixB(mixB(N,Bp,mj(u/.8)),B,q);p=K.add(K.socketAt(b,S,W),K.mix(K.swing(relH,relP,m),relG,q));dir=K.unit(K.mix(down,d0,mj(u/.7)));k=mj(u/.34);grip=t<T.reach?0:mj((t-T.reach)/.14)}
   else if(end==='feel'&&t<T.drop){phase='feel';const u=(t-T.grab)/look;b=B;p=mode41?contact41(u):K.add(hand,[.045*sin(u*PI*3)*sin(PI*u),-.05*sin(PI*u)**2,0])}
   else if(t<T.hold){phase='lift';const m=mj((t-T.grab)/(T.lift-T.grab+.12)),u=(t-T.lift+.1)/(T.hold-T.lift+.1),q=mj(u)
    b=mixB(mixB(B,Bp,m),I,mj(u*1.02));const from=K.mix(relG,relP,m);p=K.add(K.socketAt(b,S,W),K.swing(from,relI,q));dir=K.unit(K.mix(d0,hdir,q))}
   else if(t<T.study||end==='carry'){phase=t<T.study?'study':'carry';b=I;p=hold;dir=hdir}
   else if(end==='back'||end==='feel'){
    if(t<T.drop){phase=t<T.pre?'return':'put';const u=(t-T.study)/(T.pre-T.study),q=mj(u),m=mj((t-T.pre+.1)/(T.put-T.pre+.1));b=mixB(mixB(I,Bp,mj(u*1.05)),B,m);p=K.add(K.socketAt(b,S,W),K.mix(K.swing(relI,relP,q),relG,m));dir=K.unit(K.mix(hdir,d0,q));grip=t<T.put?1:1-mj((t-T.put)/(T.drop-T.put))}
    else{phase='leave';const L=T.end-T.drop,m=mj((t-T.drop)/min(.42,L*.6)),u=(t-T.drop-.16)/(L-.16);b=mixB(mixB(B,Bp,m),N,mj(u));const from=K.mix(relG,relP,m);p=K.add(K.socketAt(b,S,W),K.swing(from,relH,mj(u)));dir=K.unit(K.mix(d0,down,mj(u)));k=1-mj((u-.6)/.4);grip=0}
   }else if(t<T.drop){phase='bag';const u=(t-T.study)/(T.pre-T.study),q=mj(u),m=mj((t-T.pre+.06)/(T.put-T.pre+.06));b=mixB(I,BM,q);p=K.add(K.add(K.socketAt(b,S,W),K.swing(relI,relM,q)),[0,-.1,0],m);dir=K.unit(K.mix(K.mix(hdir,[-S*.35,-.75,.55],q),[-S*.2,-.9,.35],m));grip=1-mj((t-T.put)/.06)}
   else{phase='leave';const u=(t-T.drop)/(T.end-T.drop);b=mixB(BM,N,mj(u));p=K.add(K.socketAt(b,S,W),K.swing(K.add(relM,[0,-.1,0]),relH,mj(u)));dir=K.unit(K.mix([-S*.2,-.9,.35],down,mj(u)));k=1-mj((u-.6)/.4);grip=0}
   // 다른 손: 넓은 물건은 반대쪽을 같이 쥐고, 담을 때는 쇼핑백 입을 앞으로 가져옴
   if(heavy&&t>T.see&&!(end==='bag'&&t>T.study)){const w=half*2;o={k:k*(t<T.grab?mj((t-T.see)/(T.reach-T.see)):t<T.drop||end==='carry'?1:1),tip:delta41?K.add(p,delta41):[p[0]-S*w,p[1],p[2]],dir:K.unit([-dir[0],dir[1],dir[2]])}}
   else if(end==='bag'&&!into&&t>T.study){const q=mj((t-T.study)/(T.pre-T.study))*(1-mj((t-T.drop-.1)/(T.end-T.drop-.1)));o={k:q,bag:true,tip:[-S*.15,.85,.31],dir:K.unit([S*.15,-.8,.5])}}
   return {phase,b,p,dir,k,grip,o}
  }
  const heading=d=>atan2(d[0],d[2]),h0=heading(d0)
  act.sample=(t,out={})=>{
   const q=local(t),held=end!=='feel'&&t>=T.grab&&(end==='carry'||t<T.drop),m=held?settle(t):0
   let mid=null,turn=0,spin=0
   const study41=mode41&&t>=T.hold&&t<T.study?(t-T.hold)/(T.study-T.hold):-1
   if(mode41)out.study41=study41
   if(mode41==='headphone'&&study41>=0){
     // 먼저 얼굴 앞으로 들어 올리고 정수리 위를 넘어 귀에 맞춘다. 양손 간격은 실물 폭을 유지한다.
     const u=2*min(study41,1-study41),ear=K.head(I)
     const approach=mj(u/.48),back=mj((u-.39)/.28),fit=mj((u-.64)/.23)
     const center=K.mix(K.add(hold,item),[0,1.818-.211*fit,.31+back*(ear[2]-.31)],approach)
     q.p=K.sub(center,item)
     q.dir=K.unit(K.mix(hdir,[-.17*S,.82,.56],approach))
     q.o.tip=delta41?K.add(q.p,delta41):[q.p[0]-S*2*half,q.p[1],q.p[2]]
     q.o.dir=[-q.dir[0],q.dir[1],q.dir[2]]
   }
   if(mode41==='mirror'&&study41>=0)q.b={...B,yaw:B.yaw+.08*sin(2*PI*study41)}
   if(stroke41&&study41>=0){
     const u=sin(3*PI*study41)**2
     q.b=mixB(B,stroke41,u)
     q.dir=K.unit(K.mix(d0,stroke41.dir,u))
   }
   if(mode41==='write'&&t>T.hold-.38&&t<T.study+.38){
     // 시필대의 펜촉과 같은 궤적. 반대 손이 고정된 시험지 아랫면을 받친다.
     const u=max(0,study41),k=mj((t-T.hold+.38)/.38)*mj((T.study+.38-t)/.38)
     const tip=K.turn(data.meta[s.i].tip,-a).map(v=>v/H)
     const support=K.add(K.add(K.add(hold,item),tip),[-S*.039,-.012,-.002])
     q.o={tip:support,dir:K.unit([S*.31,.09,.9]),k}
     if(study41>=0)q.p=K.add(q.p,[.025*sin(2*PI*u),0,.006*sin(8*PI*u)])
   }
   if(held){// 물건 가운데(사람 기준). 돌려 볼 때는 손과 물건이 물건 가운데를 축으로 같이 돎 → 손이 물건에서 안 떨어짐
    mid=K.add(q.p,K.mix(item,inHand(q.dir),m))
    if(mode41!=='write'&&mode41!=='headphone'&&t>T.hold-.2&&(t<T.study||end==='carry')){const L=max(.4,T.study-T.hold+.2),u=min(1,max(0,(t-T.hold+.2)/L));spin=spin0*sin(PI*min(1,u))**2*(heavy?.22:.34)*sin(PI*1.5*u+.25)
     const about=p=>K.add(mid,K.turn(K.sub(p,mid),spin));q.p=about(q.p);q.dir=K.turn(q.dir,spin);if(q.o.tip){q.o.tip=about(q.o.tip);q.o.dir=K.turn(q.o.dir,spin)}}
    turn=heavy||mode41==='write'?0:m*wrap(heading(hdir)-h0)
   }
   const R=mode41?pose41(q.b,S,q.p,q.dir,W):K.pose(q.b,S,q.p,q.dir,W);out.phase=q.phase;out.k=q.k;out.grip=q.grip*(end==='feel'?.12:squeeze);out.side=S;out.drop=q.b.drop;out.pitch=q.b.pitch;out.yaw=q.b.yaw;out.back=K.hipAt(q.b)[2]
   out.tip=R.tip;out.dir=R.dir;out.wrist=R.wrist;out.elbow=R.elbow;out.cut=R.cut;out.bend=R.bend;out.other=q.o
   if(q.o.k>0){const v=mode41?pose41(q.b,-S,q.o.tip,q.o.dir,W):K.pose(q.b,-S,q.o.tip,q.o.dir,W);q.o.wrist=v.wrist;q.o.tip=v.tip;q.o.elbow=v.elbow;q.o.dir=v.dir;q.o.grip=q.o.bag?.6:out.grip}
   out.held=held
   // 팔이 모자라 손끝이 당겨졌으면 물건도 같이 옴
   if(held){out.item=K.toWorld(mode41?K.add(R.tip,K.turn(item,turn+spin)):K.add(mid,K.sub(R.tip,q.p)),x,z,a,H);out.item[1]+=G;out.itemYaw=s.yaw+turn+spin}
   else if(mode41&&q.phase==='feel'){
    out.item=K.toWorld(R.tip,x,z,a,H);out.item[1]+=G;out.itemYaw=s.yaw
    if(mode41==='pan'||mode41==='vacuum'||mode41==='fridge')out.grip=.62*sin(PI*study41)**.5
   }else{out.item=s.at.slice();out.itemYaw=s.yaw}
   out.look=t>T.end-.3&&end!=='carry'?null:held||t<T.grab+.1?out.item:s.at // 고개는 물건을 따라감
   return out}
  act.local=local;acts.set(id,act);return act
 }
 // 주인 바꾸기는 여기 한 곳에서만. 프레임마다 한 번(건너뛴 시간이 길어도 순서대로)
 function advance(t){
  for(const [id,q] of acts){const s=q.spot
   if(q.end!=='feel'&&s.where==='shelf'&&!q.took&&t>=q.T.grab){globalThis.Audit37?.slotCheck(q,'grab',q.T.grab);q.took=true;s.where='hand';onMove(s,'hand',q)}
   if(q.took&&!q.left&&q.end!=='carry'&&t>=q.T.drop){if(q.end==='back')globalThis.Audit37?.slotCheck(q,'drop',q.T.drop);q.left=true;s.where=q.end==='back'?'shelf':'bag';if(s.where==='bag'){s.gone=t;empty.push(s)}onMove(s,s.where,q)}
   if(t>=q.T.end){q.done=true;if(q.end!=='carry'){acts.delete(id);s.who=null}}
  }}
 // 들고 가던 것을 계산대에서 봉투에 넣거나(bag) 마음이 바뀌어 빈 선반 앞에서 버릴 때(그 자리 직원이 채움)
 function settle(id,t){const q=acts.get(id);if(!q)return;const s=q.spot;if(s.where==='hand'){s.where='bag';s.gone=t;empty.push(s);onMove(s,'bag',q)}acts.delete(id);s.who=null}
 // 갑자기 그만둘 때(층을 나감·가게 닫음): 손에 있던 것은 선반으로 돌아감
 function cancel(id){const q=acts.get(id);if(!q)return;const s=q.spot;if(s.where==='hand'){s.where='shelf';onMove(s,'shelf',q)}acts.delete(id);s.who=null}
 // 직원이 채울 빈자리: 오래된 것부터. fill 은 직원이 그 앞에 섰을 때 부름
 const needs=(t,wait=40)=>empty.filter(s=>t-s.gone>=wait)
 function fill(s){const i=empty.indexOf(s);if(i<0)return false;empty.splice(i,1);s.where='shelf';onMove(s,'shelf',null);return true}
 function audit(){let bad=0;const hand=new Set([...acts.values()].filter(q=>q.took&&!q.left).map(q=>q.spot));for(const s of spots){if((s.where==='hand')!==hand.has(s))bad++;if((s.where==='bag')!==empty.includes(s))bad++}return bad}
 return {spots,doors,pick,free,reserve,release,begin,advance,settle,cancel,needs,fill,audit,acts}
}
/* 선반에서 하나만 감추고 손에 하나 보이기.  T = THREE, root = 그 층 장면(B5 층이면 unit21/unit1 의 scene), market = unit21.market26(지하 1층만)
   ① 지하 1층 진열대(market26): 낱개가 28칸짜리 행으로 따로 있음 → 그 행의 크기 3칸을 0으로(놓으면 되돌림). 올리는 자료도 그 행만.
   ② 나머지(한 덩어리로 합친 메시): 물건 상자 안 꼭짓점만 한 점으로 모음 → 세모가 안 보임. 화면이 새로 채워지면 다시 적용.
   손에 든 것은 같은 행/같은 세모를 옮겨 그리므로 모양·색이 똑같음. redraw = 배경 그림을 다시 그리게 하는 함수(예: ()=>B5.resize()) */
function shelfView(T,{root,market=null,scene,redraw=()=>{},max=24,origin=[260,0,18]}){
 const hidden=new Map(),held=new Map(),{sin,cos,abs}=Math;let dirty=false,seen=new Map()
 const inside=(s,x,y,z,e=.003)=>{const c=cos(s.yaw),n=sin(s.yaw),u=x-s.at[0],w=z-s.at[2];return abs(y-s.at[1])<=s.size[1]/2+e&&abs(c*u-n*w)<=s.size[0]/2+e&&abs(n*u+c*w)<=s.size[2]/2+e}
 // ── ① 행
 const racks=new Map(market?market.racks.map(r=>[r.num,r]):[])
 function rows(s){const r=racks.get(s.fixture);if(!r)return null;const L=[]
  for(const z of r.zones)for(const b of [z.fine,z.extras])for(let g=0;g<b.parts.length;g++){const v=b.parts[g];if(v)for(let i=0;i<v.length;i+=28){
   const ao=Math.floor(v[i+15]+.01)===18;if(inside(s,v[i]+origin[0],ao?s.at[1]:v[i+1]+origin[1],v[i+2]+origin[2],ao?-.004:.004)&&(!ao||abs(v[i+1]+origin[1]-(s.at[1]-s.size[1]/2))<.03))L.push({v,i,g,ao,z,main:b===z.fine,row:v.slice(i,i+28)})}}
  // 옆 물건의 뚜껑·끈이 상자 끝에 걸리면 빼 줌: 같은 칸에서 가장 가까운 몸통이 내 것일 때만
  const own=L.filter(q=>q.main);if(!own.length)return L
  return L.filter(q=>{if(q.main||q.ao)return true;let bd=1e9,mine=false;for(const a of q.z.fine.parts)if(a)for(let i=0;i<a.length;i+=28){const d=(a[i]-q.row[0])**2+((a[i+1]-q.row[1])*.5)**2+(a[i+2]-q.row[2])**2;if(d<bd-1e-9){bd=d;mine=own.some(o=>o.v===a&&o.i===i)}}return mine})}
 function live(q){const b=market.bins[q.g],at=b.mesh.geometry.attributes.loc;if(!at)return;let o=0
  for(const v of b.blocks){if(v.buffer===q.v.buffer&&q.i<v.length&&v.byteOffset===q.v.byteOffset){at.data.array.set(q.v.subarray(q.i+4,q.i+7),o+q.i+4);const u=at.data;
    // 이번 프레임에 이미 올릴 것이 있으면 범위를 넓히기만 함
    if(u.touch7===u.version){const a=Math.min(u.updateRange.offset,o+q.i),e=Math.max(u.updateRange.offset+u.updateRange.count,o+q.i+28);u.updateRange.offset=a;u.updateRange.count=e-a}else{u.updateRange.offset=o+q.i;u.updateRange.count=28;u.needsUpdate=true;u.touch7=u.version}
    dirty=true;return}o+=v.length}}
 // ── ② 꼭짓점
 const meshes=()=>{const L=[];root.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.geometry.isInstancedBufferGeometry&&/merchandise|four retail collections/.test(m.name))L.push(m)});return L}
 let merged=null
 // 꼭짓점 256개씩 묶은 상자 표: 백만 꼭짓점짜리 층에서도 한 물건 찾기가 짧게 끝나게(자료가 새로 채워지면 다시 만듦)
 const maps=new Map()
 function chunks(m,A,st,of,count){const v=stamp(m).version,c=maps.get(m);if(c&&c.v===v&&c.A===A&&c.count===count)return c.B
  const B=new Float32Array(Math.ceil(count/256)*6);for(let k=0,b=0;k<count;k+=256,b+=6){let a0=1e9,a1=1e9,a2=1e9,b0=-1e9,b1=-1e9,b2=-1e9;for(let i=k,e=Math.min(count,k+256);i<e;i++){const o=i*st+of,x=A[o],y=A[o+1],z=A[o+2];if(x<a0)a0=x;if(x>b0)b0=x;if(y<a1)a1=y;if(y>b1)b1=y;if(z<a2)a2=z;if(z>b2)b2=z}B[b]=a0;B[b+1]=a1;B[b+2]=a2;B[b+3]=b0;B[b+4]=b1;B[b+5]=b2}
  maps.set(m,{v,A,count,B});return B}
 // 차례표 1536칸마다 첫 점의 가장 작은·큰 번호: 물건 하나를 찾을 때마다 차례표 백만 칸을 다 훑던 것(한 번에 5~20 ms 멈칫, 12/29). 고르는 것은 똑같음
 const rows47=new Map()
 function spans(m,ix,n){
  if(!ix||globalThis.ANS_LAG47===false)return null
  const v=m.geometry.index.version,c=rows47.get(m);if(c&&c.ix===ix&&c.v===v&&c.n===n)return c.S
  const S=new Uint32Array(Math.ceil(n/1536)*2);for(let s=0,z=0;s<n;s+=1536,z+=2){let a=4294967295,b=0;for(let i=s,e=Math.min(n,s+1536);i<e;i+=3){const q=ix[i];if(q<a)a=q;if(q>b)b=q}S[z]=a;S[z+1]=b}
  rows47.set(m,{ix,v,n,S});return S
 }
 function verts(s,m){const p=m.geometry.attributes.position,A=p.isInterleavedBufferAttribute?p.data.array:p.array,st=p.isInterleavedBufferAttribute?p.data.stride:3,of=p.offset||0,ix=m.geometry.index?.array,range=m.geometry.drawRange.count,n=range===Infinity?ix?ix.length:p.count:range,o=m.getWorldPosition(new T.Vector3())
  const B=chunks(m,A,st,of,p.count),R=Math.hypot(...s.size)/2+.01,x=s.at[0]-o.x,y=s.at[1]-o.y,z=s.at[2]-o.z,H=[]
  for(let b=0,k=0;b<B.length;b+=6,k+=256)if(B[b]<x+R&&B[b+3]>x-R&&B[b+1]<y+R&&B[b+4]>y-R&&B[b+2]<z+R&&B[b+5]>z-R)for(let i=k,e=Math.min(p.count,k+256);i<e;i++){const v=i*st+of;if(inside(s,A[v]+o.x,A[v+1]+o.y,A[v+2]+o.z))H.push(i)}
  // 한 물건의 꼭짓점은 줄지어 있음 → 가장 긴 줄만 내 것(상자 안에 걸친 옆 물건·가격표 조각은 뺌)
  let best=[0,0],from=0;for(let i=1;i<=H.length;i++)if(i===H.length||H[i]-H[i-1]>2){if(i-from>best[1]-best[0])best=[from,i];from=i}
  const lo=H[best[0]],hi=H[best[1]-1],hit=H.slice(...best),own=new Set(hit),tri=[],S=hit.length?spans(m,ix,n):null;if(hit.length)for(let s=0,z=0;s<n;s+=1536,z+=2)if(!S||S[z]<=hi&&S[z+1]>=lo)for(let i=s,e=Math.min(n,s+1536);i<e;i+=3){const a=ix?ix[i]:i;if(a<lo||a>hi)continue;const b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;if(own.has(a)&&own.has(b)&&own.has(c))tri.push(a,b,c)}
  return {m,A,st,of,hit,tri,o,share:hit.length/Math.max(1,H.length)}}
 const stamp=m=>{const p=m.geometry.attributes.position;return p.isInterleavedBufferAttribute?p.data:p}
 function crush(h){const q=h.mesh;if(!q)return;h.keep=q.hit.map(i=>{const v=i*q.st+q.of;return [q.A[v],q.A[v+1],q.A[v+2]]});const c=h.keep[0];for(const i of q.hit)q.A.set(c,i*q.st+q.of);mark(q)}
 function mark(q){const d=stamp(q.m),old47=d.version,lo=Math.min(...q.hit)*q.st,hi=(Math.max(...q.hit)+1)*q.st;d.updateRange.offset=0;d.updateRange.count=Math.max(hi,d.updateRange.count>0?d.updateRange.count:0);if(d.touch7!==d.version){d.needsUpdate=true;d.touch7=d.version}
  // 상자 표(chunks)는 옮긴 점까지 넓히기만 하고 그대로 씀: 한 개 집을 때마다 층 물건 전체를 다시 재던 것(12/29)
  const c=maps.get(q.m);if(c&&c.v===old47&&c.A===q.A&&globalThis.ANS_LAG47!==false){for(const i of q.hit){const o=i*q.st+q.of,b=(i>>8)*6;for(let k=0;k<3;k++){const x=q.A[o+k];if(x<c.B[b+k])c.B[b+k]=x;if(x>c.B[b+3+k])c.B[b+3+k]=x}}c.v=d.version}
  seen.set(q.m,d.version);dirty=true}
 function find(s){merged||=meshes();for(const m of merged){const q=verts(s,m);if(q.tri.length)return q}return null}
 // 감출 수 있는 물건인가(못 감추면 begin 에 end:'feel' 을 줄 것). 물건마다 한 번만 셈
 const able=new Map();function can(s){if(!able.has(s))able.set(s,!!s.lift&&(!!rows(s)?.length||!racks.has(s.fixture)&&(find(s)?.share||0)>.8));return able.get(s)}
 function hide(s){if(hidden.has(s))return true;const L=rows(s)
  if(L?.length){for(const q of L){q.v.fill(0,q.i+4,q.i+7);live(q)}hidden.set(s,{rows:L});return true}
  if(L)return false
  const q=find(s);hidden.set(s,{mesh:q});if(q)crush(hidden.get(s));return !!q}
 function show(s){const h=hidden.get(s);if(!h)return;hidden.delete(s)
  if(h.rows)for(const q of h.rows){q.v.set(q.row.subarray(4,7),q.i+4);live(q)}
  else if(h.mesh){const q=h.mesh;q.hit.forEach((i,n)=>q.A.set(h.keep[n],i*q.st+q.of));mark(q)}}
 // 화면이 움직여 합친 메시가 새로 채워졌으면 감춘 것을 다시 감춤 — 그 장면을 그리기 직전에 부름(scene.onBeforeRender)
 function again(){if(market&&!merged&&![...hidden.values()].some(h=>!h.rows))return;let change=false;for(const m of merged||[])if(seen.has(m)&&seen.get(m)!==stamp(m).version)change=true
  if(!change)return;const list=[...hidden].filter(([,h])=>!h.rows);for(const m of merged)seen.set(m,stamp(m).version);for(const [s,h] of list){h.mesh=find(s);if(h.mesh)crush(h)}}
 // ── 손에 든 것
 const group=new T.Group();group.name='손에 든 물건';scene?.add(group)
 const pools=new Map()
 function pool(g){if(pools.has(g))return pools.get(g);const src=market.bins[g],G0=src.mesh.geometry,geo=new T.InstancedBufferGeometry();geo.setIndex(G0.index);for(const k of ['position','normal','lap'])if(G0.attributes[k])geo.setAttribute(k,G0.attributes[k])
  const buf=new T.InstancedInterleavedBuffer(new Float32Array(max*6*28),28,1).setUsage(T.DynamicDrawUsage);['loc','extent','axes','base26','trim26','uv26','lots'].forEach((k,i)=>geo.setAttribute(k,new T.InterleavedBufferAttribute(buf,4,i*4)))
  const l=src.levels?.[0];geo.setDrawRange(l?l.start:0,l?l.count:G0.index.count);const mesh=new T.Mesh(geo,src.mesh.material);mesh.frustumCulled=false;mesh.position.set(...origin);group.add(mesh);const p={mesh,geo,buf,n:0};pools.set(g,p);return p}
 function take(s){const h=hidden.get(s);if(!h)return
  if(h.rows){held.set(s,{rows:h.rows.filter(q=>!q.ao)});return}
  if(!h.mesh)return;const q=h.mesh,src=q.m.geometry,map=new Map(q.hit.map((v,i)=>[v,i])),geo=new T.BufferGeometry(),n=q.hit.length
  const P=new Float32Array(n*3);h.keep.forEach((v,i)=>{P[i*3]=v[0]+q.o.x-s.at[0];P[i*3+1]=v[1]+q.o.y-s.at[1];P[i*3+2]=v[2]+q.o.z-s.at[2]});geo.setAttribute('position',new T.BufferAttribute(P,3))
  for(const [k,a] of Object.entries(src.attributes))if(k!=='position'){const w=a.itemSize,A=new Float32Array(n*w);q.hit.forEach((v,i)=>{for(let j=0;j<w;j++)A[i*w+j]=[a.getX,a.getY,a.getZ,a.getW][j].call(a,v)});geo.setAttribute(k,new T.BufferAttribute(A,w))}
  geo.setIndex(q.tri.map(v=>map.get(v)));const mesh=new T.Mesh(geo,q.m.material);mesh.frustumCulled=false;group.add(mesh);held.set(s,{mesh})}
 function drop(s){const h=held.get(s);if(h?.mesh){group.remove(h.mesh);h.mesh.geometry.dispose()}held.delete(s)}
 // 손에서 떠나 다른 데 담긴 뒤에도 그리게 새 열쇠를 줌(선반 자리는 다시 채워질 수 있으므로)
 function loose(s,key){const h=held.get(s);if(h){held.delete(s);held.set(key,h)}return !!h}
 // 프레임마다: list = [[spot, 자리[x,y,z], 방향], …] (보이는 사람 것만 주면 됨)
 function update(list){
  for(const p of pools.values())p.n=0;for(const h of held.values())if(h.mesh)h.mesh.visible=false
  for(const [s,at,yaw] of list){const h=held.get(s);if(!h)continue
   if(h.mesh){h.mesh.visible=true;h.mesh.position.set(...at);h.mesh.rotation.y=yaw-s.yaw;continue}
   const t=yaw-s.yaw,c=cos(t),n=sin(t)
   for(const q of h.rows){const p=pool(q.g);if((p.n+1)*28>p.buf.array.length)continue;const A=p.buf.array,o=p.n++*28,r=q.row,u=r[0]+origin[0]-s.at[0],w=r[2]+origin[2]-s.at[2];A.set(r,o)
    A[o]=at[0]-origin[0]+c*u+n*w;A[o+1]=at[1]-origin[1]+r[1]+origin[1]-s.at[1];A[o+2]=at[2]-origin[2]-n*u+c*w;A[o+8]=r[8]*c+r[9]*n;A[o+9]=r[9]*c-r[8]*n}}
  for(const p of pools.values()){p.mesh.visible=p.n>0;p.geo.instanceCount=p.n;if(p.n){p.buf.updateRange.offset=0;p.buf.updateRange.count=p.n*28;p.buf.needsUpdate=true}}
  if(dirty){dirty=false;redraw()}}
 // createTouch 의 onMove 에 그대로 넣음
 function move(s,where){if(where==='hand'){if(hide(s))take(s)}else{drop(s);if(where==='shelf')show(s);else hide(s)}}
 function dispose(){for(const s of [...hidden.keys()])show(s);for(const s of [...held.keys()])drop(s);for(const p of pools.values())p.geo.dispose();scene?.remove(group)}
 return {can,hide,show,move,loose,drop,update,again,dispose,group,hidden,held}
}

// 8~10층. 장면의 손님과 재고는 기존 시뮬레이션이 소유한다. 그리는 쪽에는 가구와 면 범위만 연결한다.
function upperTouch41(T,unit,scene,data,touch,sim,redraw){
 const rows=data.adapter41(T,unit.upper,unit.scene,data,scene)
 const f=sim.frames[data.floor],locked=[],moving=new Set(),seen=new Set()
 for(const choice of f.p.upper?.choices||[]){
   if(!choice.flags?.includes('m17'))continue
   for(const i of choice.points){
     const a=i<0?f.rests[-i-1]:f.visits[i]
     if(a)locked.push(a)
   }
 }
 for(const s of touch.spots){
   // 실제 보행망에서 보정된 장면 자리도 제외한다. 침대의 다른 끝은 장면이 비어 있을 때만 쓴다.
   const near=v=>Math.hypot(s.x-v.q[0],s.z-v.q[1])
   const row=rows[s.i]
   if(!row||locked.some(v=>near(v)<.74)){s.ready41=null;rows[s.i]=null;continue}
   const adjacent=locked.filter(v=>near(v)<(s.action41==='mattress'?2.9:1.08))
   s.ready41=id=>{
     if(adjacent.some(v=>v.owner))return false
     if(id==null)return true
     const a=sim.roster[id-1]
     return a?.role==='guest'&&!a.cue29&&!a.play6&&!a.target&&!a.hands7&&!a.tray&&!a.ride6
   }
   const r=f.p.roomNames.indexOf(s.room)
   if(r>=0&&!f.rooms.some(v=>v.room===r))f.rooms.push({room:r,n:1,tills:[]})
 }
 let dirty=false
 function move(s,state){
   const p=rows[s.i];if(!p)return
   if(state==='hand')p.begin()
   else if(state==='bag')p.hide()
   else p.restore()
   dirty=true
 }
 function update(){
   seen.clear()
   for(const q of touch.acts.values()){
     const s=q.spot,p=rows[s.i]
     if(!p)continue
     const a=sim.roster[q.id-1],r=a?.act7===q&&a.reach6||q.sample(sim.clock)
     if(q.took&&!q.left)p.pose(r.item,r.itemYaw,r.study41,q)
     else if(!s.lift&&r.phase==='feel'){
       if(!moving.has(s)){p.begin();moving.add(s);dirty=true}
       seen.add(s);p.pose(r.item,r.itemYaw,r.study41,q)
     }
   }
   for(const s of moving)if(!seen.has(s)){rows[s.i].restore();moving.delete(s);dirty=true}
   if(dirty){dirty=false;redraw()}
 }
 function dispose(){
   for(const s of touch.spots){s.ready41=null;rows[s.i]?.dispose?.()}
   moving.clear();seen.clear()
 }
 for(const s of touch.spots)if(s.where!=='shelf')move(s,s.where)
 update()
 return {can:s=>!!rows[s.i],move,update,dispose}
}
if(typeof module!=='undefined')module.exports={createTouch,shelfView}
