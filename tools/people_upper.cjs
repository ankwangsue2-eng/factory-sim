// 장면 하나는 별도 점유표를 만들지 않고 일반 구경·휴식 자리 번호를 쓴다.
// 양수와 0은 look, 음수 -1부터는 rests. 가구가 바뀌면 앞면부터 다시 찾는다.
const seconds={"camera":6,"photoPose":6,"wave":4,"stroller":10,"holdHands":2.56,"linkArms":1.27,"takeOffCoat":9,"showClothes":9,"tryShoes":18,"lowShelf":8,"guide":6,"bow":3,"giveBag":5,"taste":7,"directory":8,"turnBack":3,"pushCart":1.34,"kiosk":6,"scan":1.5,"carryBox":2,"mop":4,"glassDoor":3,"chair":9.2,"wipeTable":4,"cook":3,"breadTongs":3,"washHands":10,"showWay":3,"eat":4.3,"makeRoom":4.4,"peekLine":3.65,"doubleTake":3.4,"fixStrap":3.17,"warmHands":4.5,"checkTime":3.43,"checkPocket":3.2,"afterYou":3.38,"dustSleeve":3.6,"comeCloser":3.55,"rackCheck":7.8,"mirrorTurn":8.4,"shoeWalk":9.4,"tryOn":5.8,"carryCoat":1.32,"measure":5.8,"fittingRoom":12.5,"tryBed":15.6,"sofaDrop":4.8,"vacuum":4.4,"openFridge":6.7,"carryTogether":3.6,"headphones":6.9,"catchChild":5.9,"liftChild":7.6,"comfortChild":8.1,"petDog":5.6,"walkDog":1.42,"pushStroller":1.39,"carryPlates":1.49,"toast":5.3,"offerToPay":5.6,"standingOvation":7.4,"playPiano":6.4,"viewArt":7.2,"typeKeys":5.6,"propose":8.5,"dozeOff":7.35}
const plans={
 '8F': [104,8,[
 ['sofa','sofaDrop',null,'sit group'],
 ['주방 2|조리|프라이팬','cook','wok'],
 ['주방 2|조리','showWay','wok'],
 ['인테리어 소품','tryOn','basket','head'],
 ['sofa','guide',null,'sit'],
 ['그릇 1|접시','rackCheck','plate'],
 ['커피|주방 가전','taste','sampleCup','worker'],
 ['잠옷','showClothes','knit','group'],
 ['bed','lowShelf',null,'sit'],
 ['그릇 1|머그','toast','steelCup','group']]],
 '9F': [119,9,[
 ['^tv','viewArt',null,'group'],
 ['^tv','comeCloser',null,'group'],
 ['컴퓨터|게임|모니터','typeKeys','gamepad'],
 ['청소기|소형 가전','makeRoom','robotVacuum','floor'],
 ['@bridge','checkTime',null,'cross'],
 ['중정 다리','viewArt',null,'sit'],
 ['@bridge','wave',null,'group'],
 ['계산대|안내','guide','microphone','worker'],
 ['sofa','dozeOff',null,'sit'],
 ['컴퓨터|게임|모니터','peekLine']]],
 '10F': [123,8,[
 ['인형|장난감|아트박스','carryBox','largeDoll'],
 ['^gpart|미용대','peekLine'],
 ['책장|베스트','rackCheck','sketchbook','group'],
 ['베스트|신간','lowShelf','sketchbook'],
 ['책장|서점','directory','sketchbook'],
 ['^bookw|책장','showWay','sketchbook','worker'],
 ['문구|다이어리','doubleTake','sketchbook'],
 ['책 읽는|읽는 자리|서점','directory','sketchbook','sit'],
 ['읽는 골방','dozeOff','sketchbook','sit'],
 ['^capsule|뽑기','kiosk']]],
 '13F': [112,10,[
 ['^seat','checkPocket','phone','sit show'],
 ['@class','peekLine'],
 ['강좌실|문화센터','photoPose',null,'group'],
 ['강연대|문화홀|무대','showWay','microphone','worker'],
 ['^seat','makeRoom',null,'sit show'],
 ['강좌실','giveBag','tote','group'],
 ['강좌실','turnBack',null,'sit'],
 ['요리 교실','cook','wok','group'],
 ['대기 벤치|문화센터','checkTime',null,'sit'],
 ['@class','pushStroller',null,'group']]],
 '16F': [93,5,[
 ['창|전망|@window','camera',null,'group'],
 ['긴 의자|벤치|bench|sofa','sofaDrop',null,'sit'],
 ['@lift','wave',null,'group'],
 ['바 카운터|와인|^@bar','toast','wineGlass'],
 ['서비스 스테이션|안내|픽업','afterYou','dishcloth','worker'],
 ['계산|안내','offerToPay','bill','group'],
 ['창|@window|전망','standingOvation',null,'group'],
 ['안내|@lift','comeCloser',null,'group'],
 ['@window|전망','guide'],
 ['@window|전망','peekLine']]],
 '11F': [80,7,[
 ['@picture','camera'],
 ['@picture','camera',null,'guard'],
 ['미디어아트관','camera',null,'sit group'],
 ['미디어아트관','doubleTake',null,'sit group'],
 ['@picture','showWay',null,'worker'],
 ['벤치|긴 의자','dozeOff',null,'sit'],
 ['빨래터|우물가','guide',null,'group'],
 ['수련','photoPose',null,'group'],
 ['@arch|다리','viewArt',null,'cross'],
 ['@picture','viewArt','audioGuide','group']]],
 '12F': [69,6,[
 ['자화상','photoPose'],
 ['피아노 치는 두','playPiano',null,'group'],
 ['^rail|회랑','wave',null,'group'],
 ['@picture','comeCloser',null,'group'],
 ['물고기 유리 기둥|회랑','peekLine'],
 ['층 안내판|소개 글판','directory','sketchbook'],
 ['@guard|^@lift','afterYou',null,'worker'],
 ['학생|빛 전시실|작은 전시실','viewArt'],
 ['샘 둘레|벤치 쉼터|전시실','checkPocket','glasses','sit'],
 ['독서','directory','sketchbook']]],
 '17F': [33,7,[
 ['안내 데스크|VIP 라운지','carryTogether','tote','worker'],
 ['sofa|arm','sofaDrop',null,'sit'],
 ['프라이빗 룸|룸 전실|VIP 라운지','turnBack'],
 ['VIP 라운지','wave',null,'group'],
 ['sofa|arm','dozeOff','documents','sit'],
 ['안내 데스크','bow',null,'worker'],
 ['sofa|arm','guide',null,'sit group'],
 ['VIP 라운지|샴페인','fixStrap'],
 ['룸 전실|대기 2인','peekLine',null,'sit'],
 ['안내 데스크|바 카운터','giveBag','sampleCup']]],
 '14F': [73,3,[
 ['배식대 6|직원 식당','peekLine',null,'group'],
 ['배식대 6|직원 식당','doubleTake','mealTray','group'],
 ['직원 복도|안내|@lift','bow',null,'group'],
 ['@lift','wave'],
 ['직원 식당|배식대 6','turnBack','mealTray'],
 ['bench|sofa','comeCloser',null,'sit group'],
 ['bench|sofa','afterYou',null,'sit group'],
 ['마사지|안마|massage|recliner','checkTime'],
 ['커피|booth|정수기|^table_r','doubleTake',null,'group'],
 ['^vanity|거울','mirrorTurn']]],
 '15F': [48,2,[
 ['고객관리팀|영업지원','standingOvation',null,'sit'],
 ['탕비실','taste','sampleCup','group'],
 ['사무|팀|입구 홀','peekLine','tote'],
 ['게이트|입구 홀','checkPocket'],
 ['게이트|입구 홀','afterYou',null,'group'],
 ['상황판|CCTV|관제','viewArt'],
 ['회의실','comeCloser',null,'group'],
 ['고객관리팀|사무|팀','bow','phone','sit'],
 ['점장실|비서','checkTime','approvalBoard'],
 ['전망 쉼터|창가','turnBack','phone']]],
 'B2': [39,4,[
 ['화장품','photoPose',null,'group'],
 ['소파|bench','checkTime',null,'sit'],
 ['소파','wipeTable','dishcloth','worker'],
 ['안내 데스크','showWay',null,'worker'],
 ['베이커리','breadTongs','breadTray'],
 ['커피','taste','sampleCup'],
 ['현금인출기','kiosk'],
 ['대여','pushStroller'],
 ['화장품','taste'],
 ['화분|안내 데스크','giveBag','bouquet','worker']]],
}
const {cos,sin,PI,abs,hypot,atan2,round,min,max}=Math
function bounds(S,N,JYP,cores,ringOf){
 // 13층부터 중정 위에도 바닥이 있다. 12층의 소규모 개구부는 따로 뺀다.
 // 12층 샘의 방(plan.spring43): 허공 위에 바닥을 깔아 계단 자리·둥근 구멍만 남음. 샘 가운데는 도는 시계 밑이라 비움
 const deck=S.plan.spring43,on43=r=>deck&&r.some(([x,y])=>x===8)
 for(const v of S.plan.voids||[])for(const r of S.rings(v))if(!on43(r))cores.push({t:'void',p:ringOf(r)})
 if(deck){const [x,y,r]=deck['못'];for(const h of [...deck['구멍'],Array.from({length:16},(_,i)=>[x+r*cos(i*PI/8),y+r*sin(i*PI/8)])])cores.push({t:'void',p:ringOf(h)})}
 if(N>=13)return
 let court=JYP.inner
 const clip=(p,y,side)=>p.flatMap(([x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length],a=(z-y)*side>=0,b=(Z-y)*side>=0
  return [...(a?[[x,z]]:[]),...(a!==b?[[x+(X-x)*(y-z)/(Z-z),y]]:[])]
 })
 for(const b of S.plan.bridges||[]){
  const [a,d,e,h]=b
  if(abs(d[0]-e[0])<max(...court.map(p=>p[0]))-min(...court.map(p=>p[0]))-.15)continue
  cores.push({t:'court',p:ringOf(clip(court,d[1],-1))})
  court=clip(court,a[1],1)
  const k=court.findIndex((p,i)=>p[1]===a[1]&&court[(i+1)%court.length][1]===a[1])
  if(k>=0&&b.length>4)court.splice(k+1,0,...(court[k][0]>h[0]+.5?b.slice(4).reverse():b.slice(4)))
 }
 cores.push({t:'court',p:ringOf(court)})
}
function seat(c,N,S){
 if(N===13&&/^(seat|chair)$/.test(c.kind))return .46
 if(c.actual)return c.actual
 if(c.seen)return c.seen // 화면에 그려진 앉는 면
 if(N===17){
   if(c.kind==='stool')return .76
   if(c.kind==='arm'||c.kind==='sofa')return c.id===159?.45:.42
 }
 if(c.kind==='chair'&&N===8)return .431+.009*((S.unit.products?.[c.id]?.variant||c.id)%4)
 if(/^bed/.test(c.kind))return .509
 if(c.kind==='stool'||/높은 스툴|바 의자/.test(c.label))return N===17?.75:.65
 if(N===8&&/^sofa|^arm/.test(c.kind))return c.kind==='sofa2'?.405:.427
 if(c.h<=.54&&c.h>=.3)return c.h
 return .45
}
function places(ctx){
 const {FL,N,S,wide,items,nav,seats0,rests,seats,look,clearOf,take,P,reach,patrol,walk,counters,doors}=ctx
 const [count,helpers,events]=plans[FL],staffOnly=N===14||N===15
 const chairs=seats0.map(c=>+seat(c,N,S).toFixed(3))
 const refs=items.filter(q=>q.src==='plan'&&!/창고|뒷방|화장실/.test(q.room))
 if(FL==='B2')refs.push(...seats0.filter(q=>q.kind==='sofa'))
 for(const d of S.unit.openings||[])if(/강좌|요리/.test(d.to))refs.push({kind:'@class',x:260+d.x,z:18-d.y,w:d.w,d:.08,a:d.o==='h'?0:PI/2,room:'강의실 문 앞'})
 for(const gallery of S.plan.gallery20||[]){
   const [x,y]=gallery['지킴이']||[];if(x!=null)refs.push({kind:'@guard',x:260+x,z:18-y,w:.5,d:.1,a:0,room:gallery.id})
 }
 for(const [id,x,y,h,a,w,d,uv,label] of S.plan.pictures20||[]){
   refs.push({x:260+x,z:18-y,w,d:.06,a,kind:'@picture',label,room:id.split('-').slice(0,2).join('-')})
 }
 if(N===16)for(const q of seats0.filter(q=>q.area==='B'||q.area==='R'||q.area==='C')){
   const edge=S.plan.plate[0].some(([x,y])=>hypot(x+260-q.x,18-y-q.z)<2.1)
   if(edge||q.area==='B')refs.push({...q,kind:(edge?'@window ':'')+(q.area==='B'?'@bar':''),label:'창 쪽',a:q.a+PI})
 }
 if(N===16)for(const wall of S.unit.deck.walls.filter(q=>/glass_ext/.test(q.kind))){
   const [x,y]=wall.a,[X,Y]=wall.b
   refs.push({x:260+(X+x)/2,z:18-(Y+y)/2,w:hypot(X-x,Y-y),d:.07,a:atan2(Y-y,X-x),kind:'@window',room:'전망',label:wall.label})
 }
 if(N===11)for(const b of S.plan.bridges||[]){
   const center=i=>b.reduce((a,q)=>a+q[i],0)/b.length
   for(let j=1;j<=9;j++)refs.push({x:260+b[0][0]+(b[2][0]-b[0][0])*j/10,z:18-center(1),w:.2,d:.1,a:PI/2,kind:'@arch',label:'아치 다리',room:'다리'})
 }
 const bridge=S.plan.bridges?.find(p=>p.length>4)
 if(bridge){
  const [[x,y],[,z],[X]]=bridge
  for(let i=1;i<18;i++)refs.push({x:260+X+(x-X)*i/18,z:18-(y+z)/2,w:.06,d:.06,a:PI/2,kind:'@bridge',label:'중정 다리',room:'중정 다리'})
 }
 if(N===15)for(const [x,z,a,w,kind,zone] of S.plan.doors){
  const r=S.rooms.find(r=>r.t==='meeting'&&S.rings(r.p).some(q=>q.some(([a,b],i)=>{
    const [c,d]=q[(i+1)%q.length],len=(a-c)**2+(b-d)**2
    const t=max(0,min(1,((x-260-a)*(c-a)+(18-z-b)*(d-b))/(len||1)))
    return hypot(a+t*(c-a)-x+260,b+t*(d-b)-18+z)<.22
  })))
  if(r?.t==='meeting')refs.push({x,z,a,w,d:.1,label:r.n,kind:'@door',room:'회의실 출입문'})
 }
 for(const d of doors)if(d.ev)refs.push({...d,w:d.w,d:.16,a:atan2(d.tz,-d.tx),kind:'@lift',label:'승강기',room:'EV'})
 if(!counters.some(c=>c.food))rests.push(...seats.splice(0))
 function spots([pattern,name,item,flags=''],j){
  const re=new RegExp(pattern),points=[],match=o=>re.test([o.kind,o.label,o.room].join(' ')),sit=flags.includes('sit')
  if(sit)rests.forEach((q,i)=>{if(match(seats0[q[3]]))points.push(-i-1)})
  else for(const q of refs.filter(match)){
   // 서쪽 팝업은 같은 이름으로 뒷벽과 판매대가 함께 나온다. 쟁반·시향은 진열대에서만 쓴다.
   if(FL==='B2'&&(/화장품|베이커리/.test(q.room)&&q.kind!=='isle'||q.kind==='panel'))continue
   const head=q.kind==='@bridge',sides=head?[0,PI]:[0,PI,PI/2,-PI/2]
   let n=0
   for(const side of sides){
    const a=side+q.a,w=abs(sin(side))<.5?q.w:q.d,d=abs(sin(side))<.5?q.d:q.w
    const m=min(6,max(1,round(w/.84)))
    for(let l=0;l<m;l++)for(const dist of (head?[0]:q.kind==='@picture'?[1.47,1,.75,1.94]:[.46,.67,.98,1.32])){
     const u=((l+.5)/m-.5)*w,p=[q.x+sin(a)*(d/2+dist)+cos(a)*u,q.z+cos(a)*(d/2+dist)-sin(a)*u]
     if(!reach(p)||!clearOf(p,.72)||!nav.free(...p,.30))continue
     let k=look.findIndex(v=>hypot(v[0]-p[0],v[1]-p[1])<.59)
     if(k<0){k=look.length;look.push([...P([...p,a+PI]),q.room])}
     if(!points.includes(k))points.push(k)
     n++;break
    }
    if(n)break
   }
  }
  if(!seconds[name])throw Error('시간 정보 없음 '+name)
  return {rank:j+1,points,name,item,flags,seconds:seconds[name]}
 }
 const choices=events.map(spots)
 const taken=patrol.map(p=>p.q)
 for(let i=0;i<helpers;i++){
  const q=walk.find(u=>taken.every(v=>hypot(u[0]-v[0],u[1]-v[1])>1.2)&&clearOf(u,1.1))
  if(!q)break
  taken.push(q);patrol.push({q,kind:'도움',assistant:true})
 }
 console.log('장면별 도달 자리',choices.map(c=>c.points.length).join('/'))
 const performance=N===13?{period:210,begin:52,end:149,audience:rests.flatMap((v,i)=>seats0[v[3]].kind==='seat'?[i]:[])}:null
 return {chairs,choices,staffOnly,performance}
}
// 실제 식당의 계산·배식 가구에 7층과 같은 주문, 배달, 계산 줄 자료를 붙인다.
function dining({N,nav,items,seats0,rests,seats,counters,P,cells,clearOf,take,line}){
 if(N!==16&&N!==14)return
 const groups=N===16?['R','C','B']:['직원 식당']
 const links=new Map()
 // 판정 좌표는 파일에 내보낼 반올림과 벤치 앞쪽 보정을 모두 반영한다.
 const src=seats.splice(0).concat(rests.splice(0)).filter(p=>nav.nearest(p[0],p[1],1.25,p[3],.18)>=0)
 for(const v of src){
   const c=seats0[v[3]]
   const g=N===16?c.area:(/식당/.test(c.room)||!c.room&&/^(chair|stool)$/.test(c.kind)&&items.some(q=>/table|식탁/.test(q.kind+q.label)&&hypot(q.x-v[0],q.z-v[1])<max(q.w,q.d)/2+.83))?groups[0]:null
   if(groups.includes(g)&&(N!==16||c.surface)&&!c.staff&&!(N===14&&c.bench&&!c.room))links.set(v,g)
 }
 counters.splice(0)
 for(const g of groups){
   const got=src.filter(v=>links.get(v)===g)
   if(!got.length)continue
   const anchor=items.find(q=>g==='R'?/안내·계산/.test(q.label):g==='C'?/계산 단말/.test(q.label):g==='B'?/안내 포디움/.test(q.label):/배식대 6/.test(q.label))
   if(!anchor)continue
   const fetch=items.find(q=>g==='R'?/서비스 스테이션/.test(q.label):g==='C'?/^픽업$/.test(q.label):g==='B'?/픽업대/.test(q.label):false)||anchor
   const dist=(q,p)=>hypot(q.x-p[0],q.z-p[1])
   const pool=q=>cells.filter(i=>!nav.privy[i]&&abs(nav.X[i]-q.x)<8&&abs(nav.Y[i]-q.z)<8&&nav.free(nav.X[i],nav.Y[i],.32)).map(i=>[nav.X[i],nav.Y[i]]).sort((a,b)=>dist(q,a)-dist(q,b))
   const hold=[],reserve=(p,q)=>{hold.push(p);return P([...p,atan2(q.x-p[0],q.z-p[1])])}
   function find(q,r=.78,ref=null){
     const pts=pool(q).filter(p=>clearOf(p,r)&&hold.every(v=>hypot(p[0]-v[0],p[1]-v[1])>r))
     if(ref)pts.sort((p,b)=>dist(q,p)+.8*dist({x:ref[0],z:ref[1]},p)-dist(q,b)-.8*dist({x:ref[0],z:ref[1]},b))
     return pts.length&&reserve(pts[0],q)
   }
   // 직원 식당의 길쭉한 배식대에는 대기 난간이 있다. 난간을 막지 않도록
   // 열린 끝으로 계산을 빼고 배식·계산 직원은 주방 쪽에 둔다.
   const side=(u,v)=>({x:anchor.x+cos(anchor.a)*u+sin(anchor.a)*v,z:anchor.z-sin(anchor.a)*u+cos(anchor.a)*v})
   const bar=N===14,edge=anchor.w/2-.16
   const clearance=u=>pool(side(u,.88)).filter(p=>dist(side(u,.88),p)<1.55&&nav.free(...p,.52)).length
   const end=bar&&clearance(-edge)>clearance(edge)?-edge:edge
   const buyer=find(bar?side(end,.90):anchor)
   const staff=buyer&&find(bar?side(end,-1.02):anchor,.89,bar?null:buyer)
   const pickup=find(bar?side(end*.52,.87):fetch)
   const chef=pickup&&find(bar?side(end*.52,-1.03):fetch,.84,bar?null:pickup)
   if(!buyer||!staff||!pickup||!chef)continue
   const face=(a,b)=>a[2]=atan2(b[0]-a[0],b[1]-a[1])
   face(buyer,staff);face(staff,buyer);face(pickup,chef);face(chef,pickup)
   const queue=line(buyer,bar?anchor.a:buyer[2]+PI,bar?3:5).map(P).filter(p=>hold.slice(1).every(q=>hypot(p[0]-q[0],p[1]-q[1])>.67))
   if(!queue.length)queue.push(buyer)
   hold.push(...queue)
   const home=find(bar?side(end,2.6):fetch,.89),home2=got.length>12&&find(bar?side(end*.52,2.7):fetch,.89)
   if(!home)continue
   for(const p of hold)take(p)
   counters.push({id:anchor.id+'-'+g,title:g,room:g,food:true,table:1,queue,staff,chef,home,...(home2?{home2}:{}),pickup,wait:[],server:true,
    counter:[anchor.x,anchor.z,anchor.w,anchor.d,anchor.a],sequence:['pay'],tables:got.map(p=>seats.push(p)-1)})
 }
 for(const v of src)if(!seats.includes(v))rests.push(v)
 if(!counters.length)throw Error('식탁에 이어진 계산대가 없음')
 console.log('식당과 좌석',counters.map(c=>[c.id,c.tables.length,c.queue.length]))
}
// 발렛 구역과 주차 통로를 포함하지 않는 서 큰 로비. 주차 모형을 만드는 함수에 기록용 그리기 도구를 넣는다.
function lobby(text){
 const section=(a,b)=>{const i=text.indexOf(a),j=text.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return text.slice(i,j)}
 const west=new Function(section('const west={r:{p:','LOBBY_SEATS+=PK.westLobby')+';return west')()
 const [edge,...voids]=west.r.p[0],toPlan=([x,z])=>[x-260,18-z]
 const objs=[],add=(x,z,nx,nz,w,d,h,kind,label,room=label)=>objs.push([objs.length,{basis:[x-260,18-z,nx,-nz,w,d],h,kind,label,room}])
 const blank=()=>{},pin=(k,w,d)=>(H,x,z)=>add(x,z,0,1,w,d,1,'fixture',k)
 const bench=(H,{x,z,nx,nz})=>add(x+nx*.3,z+nz*.3,nx,nz,1.8,.54,.46,'bench','긴 의자')
 const helpers={bench,pendantL:blank,regKiosk:(H,q)=>pin('등록 기계',.82,.6)(H,q.x,q.z+.3),lobbyBoard:(H,q)=>pin('층 안내',.8,.5)(H,q.x,q.z+.25),payStation:blank,
  bigPot:pin('화분',.76,.76),pot:pin('화분',.6,.6),privacyDesk18:blank,
  adPillar:pin('광고판',.24,.92),strollerBay:(H,x,z,nx,nz)=>add(x+nx*.45,z+nz*.45,nx,nz,2.68,.98,.86,'rack','유모차 대여'),
  atm:(H,x,z,nx,nz)=>add(x+nx*.38,z+nz*.38,nx,nz,.9,.76,1.56,'kiosk','현금인출기'),
  infoDesk:(H,x,z,nx,nz)=>{add(x+nx*.61,z+nz*.61,nx,nz,3.25,.41,1.04,'counter','안내 데스크');for(const u of [-1.45,1.45])add(x-u*nz,z+u*nx,nx,nz,.3,1.2,1,'panel','데스크 옆')},
  ANS_ART:{face:blank},cylA:blank,cone:blank}
 const src=section('function rowLobby18(H){','return capacity')+'return capacity}\n'+section('function popup(H,x,z,nx,nz,L,D,kind)','// 유모차·휠체어 빌림대')+
   section('function sofaSet(H,x,z,ax,az,col)','// 매단 등')+section('function westLobby(H,L){','const API={setDoor,leafInfo')
 let room='',nx=0,nz=1
 const H={F:{n:'B2'},A:{},LABELS:[],PAL:{},FLOORC:{},pip:()=>true,plate:blank,stamp:blank,mark:blank,watt:blank,paintQ:blank,cylA:blank,cone:blank,
  obox(x,z,dx,dz,w,d,y,h){
   if(h<.12||y>1||w<.07||d<.07)return
   if(room==='소파'){
    if(h===.42){const fx=dz,fz=-dx;add(x,z,fx,fz,w,d,.5,'sofa','소파')}
    if(h===.38)add(x,z,dz,-dx,w,d,h,'table','낮은 탁자')
   }else if(room)add(x,z,nx,nz,w,d,h,h===.95?'counter':h>2?'panel':'isle',h===.95?'계산대':room,room)
  },
  cyl(x,z,r,y,h){if(y<.1&&r>.13)add(x,z,nx,nz,2*r,2*r,h||.5,'isle',room)}
 }
 const wrap=src.replace('function popup(H,x,z,nx,nz,L,D,kind){','function popup(H,x,z,nx,nz,L,D,kind){H.set(kind,nx,nz);').replace('function sofaSet(H,x,z,ax,az,col){','function sofaSet(H,x,z,ax,az,col){H.set("seat",ax,az);')
 H.set=(k,x,z)=>{room=k==='seat'?'소파':k==='beauty'?'화장품':'베이커리·커피';nx=x;nz=z}
 new Function(...Object.keys(helpers),wrap+";return westLobby")(...Object.values(helpers))(H,west)
 return {plan:{h:.022,plate:[edge.map(toPlan)],edges:[]},unit:{},cores:voids.map(p=>({t:'esc',p:p.map(toPlan)})),objs,doors:[],rooms:[]}
}
module.exports={plans,bounds,places,dining,lobby}
