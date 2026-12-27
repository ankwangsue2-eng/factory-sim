// AN’S · Day33와 같은 영업일(04:00 경계). 각 시간 구간은 시작을 포함하고 끝은 제외한다.
;(function(G){
'use strict'
const {min,max,PI,abs,hypot,atan2,sin,cos,floor}=Math,cap=v=>min(1,max(0,v)),smooth=x=>(x=cap(x),x*x*(3-2*x))
const day=m=>(m%1440+1200)%1440+240,dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
const codes='인계 교대 하역 검수 청소 유리 출입 탈의 조회 진열 옷 가격 시식 인사 개점 근무 휴게 식사 교번 안내 배웅 덮개 돈통 봉인 수령 폐기 분리 적재 점검 소등 순찰 태그 영화 퇴근 조리 운반'.split(' ')
const lines=`1|야간 경비 인계|radio30|무전기|주간 경비
2|교대 일지 확인|tablet30|근무일지|야간 경비
3|하역장 냉장차 후문|passCart30|냉장 대차|검수원
4|검수대 온도와 입고 수량 대조|barcode30|검수기|납품 기사
5|물걸레차로 바닥 청소|pramPush30|물걸레차|-
6|유리 닦기|glass30|극세사 천|-
7|직원 전용 출입구 카드 확인|access30|사원증|-
8|탈의실 사물함에서 제복 꺼내기|locker30|제복|-
9|근무 전 조회|tablet30|당직표|조장
10|진열 수량 대조와 채우기|shelf30|진열 상품|-
11|마네킹 겉옷 교체|jacket30|재킷|-
12|가격표 교체|receipt30|가격표|-
13|시식 접시 준비|tray30|시식 접시|-
14|개점 인사|clasp30|-|입장 손님
15|정문 개방 확인|holdOpen30|-|입장 손님
16|매장 근무|tablet30|업무 단말|-
17|직원 휴게실 소파|sofa30|-|-
18|직원 식당 식사|plates30|식판|배식원
19|교대 업무 확인|whisper30|-|다음 근무자
20|폐점 음악과 안내 방송|radio30|방송 단말|-
21|마지막 손님 배웅|clasp30|-|퇴장 손님
22|진열대 덮개 펼치기|fold30|덮개|-
23|돈통 마감 정산|drawer30|돈통|-
24|정산 봉투 봉인과 보안 인계|offer30|봉인 봉투|보안 담당
25|보안 봉투 수령|exchange30|봉인 봉투|정산 담당
26|일반 쓰레기 밀봉|tie30|회수 자루|-
27|빈 상자와 폐지 분리|pack30|재활용 상자|-
28|화물 승강기 회수 대차 적재|passCart30|회수 대차|하역장
29|정지한 에스컬레이터 점검|tablet30|점검표|-
30|점등 구역 확인 후 순차 소등|tap30|조명 스위치|-
31|손전등 야간 순찰|carry30|손전등|-
32|순찰점 태그 읽기|tap30|태그 단말|-
33|상영 종료 뒤 객석과 통로 청소|mop30|밀대|-
34|퇴근 카드 반납|access30|사원증|-
35|주방 준비와 마감|tray30|조리 도구|-
36|하역 재료 운반|passCart30|식자재 대차|-`
const actions={}
lines.split('\n').forEach((l,i)=>{const [id,name,clip,prop,peer]=l.split('|');actions[codes[i]]={id:+id,name,clip,prop,peer}})
function register(){
 const key='NIGHT36',d=(G.MOMENTS17_DATA||={})[key]||={key,rows:[],models:{}},opt={places:{}}
 if(d.rows.length)return d.rows
 const F=G.Night36Data
 for(const [c,a]of Object.entries(actions)){
  if(!G.Motions30.info[a.clip])throw Error('동작 누락 '+a.clip)
  let pts=c==='출입'?F['1F'].cards.staffW:c==='탈의'?F['14F'].lockers:c==='식사'?F['14F'].meals:c==='휴게'?F['14F'].rest:c==='옷'?Object.values(F).map(f=>f.model).filter(Boolean):Object.values(F).map(f=>f.posts[0])
  opt.places[a.name]=pts;opt[a.id]={title:a.name,stage:{native:true,prop:a.prop,seconds:G.Motions30.info[a.clip].duration,tools:false}}
 }
 G.Moments17.append(key,lines,opt);return d.rows
}
function level(A,id,m){
 const s=A.shops[id],v=A.shop(id,m),o=s.windows[0][0],e=s.windows.at(-1)[2]
 if(m>=1200&&v.open&&s.kind==='course')return [.48,'수강생 퇴장']
 if(v.open)return [1,v.order?'영업':'주문 마감·퇴장']
 if(v.phase==='break')return [.43,'준비']
 if(m<o)return m>=o-10?[.91,'입구 인사']:m>=max(420,o-90)?[.68,'진열·준비']:m>=420&&m<540?[.33,'미화']:[.075,'경비등']
 const d=m-e
 return d<5?[.72,'배웅']:d<14?[.49,'정산']:d<25?[.29,'청소']:d<34?[.18,'후방 인계']:[.075,'경비등']
}
function lighting(A,k,raw){
 const m=day(raw),g=A.data.floors[k],open=m>=630&&m<1200,garage=/^B[2-5]$/.test(k),crew=k==='14F'||k==='15F'
 const zones=g.shops.map(id=>{let [v,why]=level(A,id,m);return {id,v,why,name:A.shops[id].name}})
 // 공용부와 점포 전원은 분리한다. 출구·방재·야간 통로는 꺼지지 않는다.
 const late=zones.some(s=>s.v===1),i=parseInt(k)||0
 const halls=garage?m>=485&&m<A.lastExit?.58:.24:crew?m>=420&&m<1230?1/* 직원층(14·15)도 일하는 낮에는 다 켬: .64 면 바깥 마당·도로까지 화면 전체가 다른 층보다 어두웠음(12/27) */:.17:
    open?1:m>=1200?late?.32:m<1205+i*.32?.46:m<1220+i*.39?.27:.105:
    m>=620?.85:m>=540?.57:m>=420?.38:k==='B1'&&m>=300?.3:.11
 const base=zones.find(v=>v.id===k)?.v??halls
 const state=garage?'주차로·승강장':crew?'직원 구역':open?'공용부':late?'야간 출입 통로':'비상구·보안'
 return {k,m,base,halls,state,zones,esc:A.state(m).escalator,main:open}
}
function route(path,t,total){
 let ds=0;for(let j=1;j<path.length;j++)ds+=dist(path[j-1],path[j])
 let r=cap(t/total)*ds
 for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],len=dist(a,b)
   if(r<=len||j===path.length-1){
     let u=cap(r/(len||1));return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),atan2(b[0]-a[0],b[1]-a[1]),(a[2]||0)+u*((b[2]||0)-(a[2]||0))]
   }r-=len
 }
 return path[0]
}
function compile(A){
 const F=G.Night36Data,keys=Object.keys(F),roles=[],atFloor={}
 const byFloor=k=>A.staff.filter(a=>a.floor===k)
 const guards=byFloor('B1').slice(-12),night=guards.slice(0,6),early=guards.slice(6)
 const duties={},all=[]
 function push(r,k,a,b,c,p,opt={}){
  if(!p||!(b>a))return
  const s={k,a,b,c,p,...opt};r.spans.push(s);all.push([r.id,s]);return s
 }
 const occupied={}
 function book(name,arr,a,len,index=0,until=a+240,allowed=()=>true){
   const slots=occupied[name]||=arr.map(()=>[])
   for(let t=a;t<until;t+=.5)if(allowed(t))for(let q=0;q<arr.length;q++){
    const j=(q+index)%arr.length
    if(slots[j].every(([l,r])=>t>=r||t+len<=l)){slots[j].push([t,t+len]);return [t,arr[j],j]}
   }
   if(name==='rest')return [];throw Error('근무표 자리 부족 '+name)
 }
 for(const k of keys){
   const g=A.data.floors[k],f=F[k],group=byFloor(k),crew=atFloor[k]=[]
   const local=group.filter(x=>!guards.includes(x)),shops=new Map()
   for(const a of local){const key=a.shop||k;let b=shops.get(key)||[];b.push(a);shops.set(key,b)}
   const shopNumbers={}
   for(const [i,a] of group.entries()){
    const id=a.id,shop=a.shop,s=A.shops[shop],open=s?.windows[0][0]||540,close=s?.windows.at(-1)[2]||1200
    const r={id,home:k,shop,gate:a.gate,post:f.posts[i],index:i,body:a.job,open,close,spans:[],a}
    roles.push(r);duties[id]=r
    if(guards.includes(a)){
     r.body='security';r.team=night.includes(a)?'야간 경비':'아침 경비'
     const j=guards.indexOf(a)%6,n=night.includes(a)
     r.start=n?1190:295;r.stop=n?1745:816
     r.floors=keys.filter((l,x)=>x%6===j)
     push(r,'1F',n?1735:295,n?1745:305,n?'인계':'교대',F['1F'].handover[j][+n],{mate:(n?early:night)[j].id})
     a.arrive=r.start;a.leave=r.stop
     continue
    }
    crew.push(r)
    const team=shops.get(shop||k),j=shopNumbers[shop||k]=(shopNumbers[shop||k]??-1)+1
    const film=shop==='cinema',parking=/^B[2345]$/.test(k),isFood=k==='7F'||k==='16F'||shop?.startsWith('hall')
    const cleaner=!film&&!parking&&i===(k==='1F'?4:0)&&local.length>2&&k!=='16F'
    const earlyShift=cleaner||team.length>=3&&j%3===0,lateShift=team.length>=3&&j%3===2
    const dock=k==='B1'&&i===24
    const a0=dock?316:parking?450:cleaner?356+(i%4)*2:film?i<2?470:820:shop==='16B'?925:lateShift?675+i%7*5:480+(i*13+id*7)%40
    let [arrive,gate]=book(a.gate,F['1F'].cards[a.gate],a0,4.7,id%7)
    const [lock,lkr]=book('locker',F['14F'].lockers,arrive+13,6.5,id%15)
    r.start=arrive;r.stop=parking?A.lastExit+5:film?i<2?1030:max(1520,close+50):earlyShift&&!dock?max(976,arrive+510):dock?880:close+39+id%12
    r.team=parking?'주차':dock?'입고':cleaner?'미화':earlyShift?'준비조':lateShift?'마감조':'매장조'
    if(cleaner)r.body='clean'
    r.cleaner=cleaner;r.film=film;r.food=isFood;r.park=parking;r.dock=dock
    a.arrive=arrive;a.leave=r.stop
    push(r,'1F',arrive,arrive+4.7,'출입',gate)
    push(r,'14F',lock,lock+6.5,'탈의',lkr)
    push(r,k,lock+17,lock+24,'조회',r.post)
    r.ready=lock+24
    if(dock){push(r,'B1',360,381.6,'하역',[300.1,-71.5,PI],{owned:'supply33'});push(r,'B1',381.6,396,'운반',[300.1,-71.5,PI],{owned:'supply33'});push(r,'B1',396,406,'검수',[295.91,-67.29,PI],{owned:'supply33'})}
    if(cleaner){
      push(r,k,420,444,'청소',f.mop[0],{path:f.mop})
      push(r,k,444,464,'유리',[f.clean[0],f.clean[1],f.clean[2]+PI/2])
    }
    if(!parking&&!film&&r.ready<=open-14){
     const t=max(540,r.ready,open-95)
     if(k==='B1'&&i%4===0)push(r,k,t,t+24,'시식',r.post)
     else if(f.model&&i===1)push(r,k,t,t+24,'옷',f.model,{podium:f.podium})
     else push(r,k,t,t+24,isFood?'조리':'진열',r.post)
     push(r,k,t+24,t+40,'가격',r.post)
    }
   }
 }
 return {F,keys,roles,duties,atFloor,all,book,push,night,early}
}
function service(A,C){
 const {F,keys,roles,duties,atFloor,all,book,push,night,early}=C
 const meals=A.canteen35?.slots,rest=F['14F'].rest,tables=F['14F'].meals
 const reservations=new Map(),closePairs=[]
 const collides=(r,t,b)=>r.spans.some(s=>s.a<b&&s.b>t)
 const plan=(r,k,a,b,c,p,opt)=>{if(!collides(r,a,b))return push(r,k,a,b,c,p,opt)}
 for(const r of roles){
   const a=r.a
   if(night.includes(a))continue
   const food=meals?.get(r.id)||[]
   if(food.length){
    for(const x of food){
     r.stop=max(r.stop,x.out+6)
     let after=x.out+1
     for(const q of r.spans)if(q.a<x.out&&q.b>x.in){
       const duration=q.b-q.a
       q.a=after;q.b=after+duration;after=q.b
     }
     push(r,'14F',x.in,x.out,'식사',tables[r.id%tables.length],{owned:'kitchen35',meal:x.key})
    }
   }else if(!r.park||!meals){
    const wish=[max(r.start+62,660+((r.id*7)%8)*19),987+(r.id%8)*17]
    for(let t of wish)if(t+26<r.stop&&t>=r.start+50&&!collides(r,t,t+26)){
     let [s,p]=book('meal',tables,t,26,r.id%tables.length)
     if(s+26<r.stop)plan(r,'14F',s,s+26,'식사',p,{seat:p[3]})
    }
   }
   a.leave=r.stop
 }
 // 교대조도 기존 명부에서 고른다. 순찰자 한 명에게 한 번에 한 구역만 준다.
 for(let j=0;j<night.length;j++){
  const a=duties[night[j].id],b=duties[early[j].id],route=a.floors
  for(let [r,from,until]of [[a,1238,1734],[b,313,417]]){
   // 4층 밤 순찰만 24분 길게: 동쪽 마네킹까지 걸어갔다 옴(건물 G61, day33.js round)
   for(let t=from,n=0,w;;t+=w+(r===b?9:7),n++){
    let k=route[n%route.length],f=F[k]
    w=(r===b?28:34)+(r===a&&k==='4F'?24:0);if(t+w>until)break
    if(n===4&&r===a)continue;plan(r,k,t,t+w,'순찰',f.patrol[0],{path:f.patrol,tags:f.tags})
   }
  }
  const g=F['1F'].handover[j][0]
  plan(b,'1F',425,452,'근무',g)
  plan(b,'1F',475,535,'출입',g)
  plan(a,'1F',1190,1204,'근무',g)
 }
 // 손님 마지막 동선은 시뮬레이션이 기록한 퇴장 시각을 쓴다.
 const last={},film=[]
 for(const g of A.journey?.groups||[])for(const x of g.track.list){
   if(x.act==='film')film.push(x)
   if(x.shop&&x.k===A.shops[x.shop]?.floor&&x.b>(last[x.shop]?.b||0))last[x.shop]=x
 }
 const closeRooms=F['1F'].film,filmEnd=max(1440,...film.map(q=>q.b))
 for(const [k,L] of Object.entries(atFloor)){
   const f=F[k],g=A.data.floors[k]
   if(/^B[2-5]$/.test(k))continue
   const candidates=L.filter(r=>!r.park&&!r.dock)
   let turn=0,assigned=0
   for(const shop of g.shops.length?g.shops:[null]){
     const T=candidates.filter(r=>r.shop===shop),s=A.shops[shop],o=T[0]?.open,e=T[0]?.close
     if(!T.length)continue
     if(s){
       const door=shop==='cinema'?f.front[3]:s.gate?T[0].post:f.front[turn++%f.front.length]
       const avail=T.filter(r=>r.start<=o-10&&r.stop>o+4&&!collides(r,o-10,o+4))
       const lead=avail[0]||candidates.find(r=>r.ready<=o-10&&!collides(r,o-10,o+4))
       if(lead){
        plan(lead,k,o-10,o,'인사',s.gate?lead.post:door)
        plan(lead,k,o,o+4,'개점',s.gate?lead.post:door)
       }
       if(k==='1F'&&shop==='1F'&&avail[1])plan(avail[1],k,620,634,'인사',f.front[1])
       for(const [o1,l1,e1]of s.windows.slice(0,-1)){
        const rr=T.find(x=>x.start<=e1&&x.stop>e1+8&&!collides(x,e1,e1+8))
        if(rr)plan(rr,k,e1,e1+8,'교번',rr.post)
       }
       const who=T.find(r=>r.start<e-6&&r.stop>e+3&&!collides(r,e-6,e+3))
       if(who){
        plan(who,k,e-6,e+3,'배웅',s.gate?who.post:door,{guest:last[shop]?.b})
        // Keep each person's own post clear of the travelling doors and cashiers.
        for(const colleague of T){
          if(who===colleague||!colleague.post||colleague.start>e-5||colleague.stop<e+2)continue
          if(dist(colleague.post,s.gate?who.post:door)<.68)continue
          plan(colleague,k,e-5,e+2,'배웅',colleague.post,{guest:last[shop]?.b})
        }
       }
     }
     const end=T.filter(r=>r.stop>e+22)
     if(!end.length)continue
     const r=end[0],p=r.post
     plan(r,k,e+3,e+9,'덮개',p)
     plan(r,k,e+9,e+15,'돈통',p)
     const peer=end[1]||L.find(q=>q!==r&&q.stop>e+24&&!collides(q,e+15,e+21))
     if(peer&&assigned===0&&!collides(r,e+15,e+21)){
       const pair=f.pair
       if(pair&&!collides(peer,e+15,e+21)){
         plan(r,k,e+15,e+21,'봉인',pair[0],{mate:peer.id})
         plan(peer,k,e+15,e+21,'수령',pair[1],{mate:r.id,body:'security'})
         closePairs.push([k,r.id,peer.id,e+15]);assigned++
       }
     }
     plan(r,k,e+21,e+26,'폐기',p)
     plan(r,k,e+26,e+31,'분리',p)
     plan(r,k,e+31,e+36,'소등',p)
   }
   if(f.esc){
    const e=L.find(r=>r.start<1200&&r.stop>1210&&!collides(r,1200,1209))
    if(e)plan(e,k,1200,1209,'점검',f.esc,{body:'tech'})
   }
   if(k==='1F'){
    const e=L.find(r=>!r.film&&r.stop>=1204&&!collides(r,1191,1204))
    if(e)plan(e,k,1191,1204,'안내',e.post)
    const op=L.filter(r=>r.film&&r.stop>=1500),lobby=closeRooms[0]?.path
    if(op[0]&&lobby)plan(op[0],k,1440,1464,'영화',lobby[0],{path:lobby,area:'영화관 로비'})
    if(op[1]){
     const t=max(1470,filmEnd+4),path=C.aisle
     for(let i=0;i<2;i++){
      let z=op[1-i]
      if(z&&path[i])plan(z,k,t+(i?7:1),t+(i?25:19),'영화',path[i][0],{path:path[i],area:'객석 통로',tier:true})
     }
    }
   }
 }
 // 8인 소파를 시간대로 예약한다. 식사와 겹치는 시간은 건너뛴다.
 for(let r of roles.slice().sort((u,v)=>u.stop-v.stop)){
   const end=r.stop,t0=night.includes(r.a)?1238:r.start+82
   let [s,p]=book('rest',rest,t0,12,r.id%rest.length,end-40,t=>!collides(r,t-2,t+14)&&!r.spans.some(q=>q.k!=="14F"&&q.a<t+21&&q.b>t-9))
   if(p)push(r,'14F',s,s+12,'휴게',p,{seat:p[3]})
   if(!night.includes(r.a)&&!early.includes(r.a)){
     let [s,p]=book(r.gate,F['1F'].cards[r.gate],max(end-4,...r.spans.map(q=>q.b+(q.k==='1F'?0:10))),4,r.id%7)
     if(s<=end+45&&!collides(r,s,s+4)){push(r,'1F',s,s+4,'퇴근',p);r.stop=s+4;r.a.leave=r.stop}
   }
   r.spans.sort((a,b)=>a.a-b.a)
 }
 C.last=last;C.closePairs=closePairs;C.filmEnd=filmEnd
}
function patrol(s,t){
 const path=s.path,hold=3,duration=s.b-s.a,travel=duration-hold*s.tags.length
 let length=0
 for(let j=1;j<path.length;j++)length+=dist(path[j-1],path[j])
 for(let i=0;i<path.length-1;i++){
  const p=path[i],q=path[i+1],d=dist(p,q),sec=d/length*travel,y=atan2(q[0]-p[0],q[1]-p[1])
  if(s.tags.includes(i)){
   if(t<hold)return {p:[p[0],p[1],y],c:'태그',tag:i,u:t/hold}
   t-=hold
  }
  if(t<sec||i===path.length-2)return {p:route([p,q],t,sec),walk:true,c:'순찰',u:t/sec}
  t-=sec
 }
}
function person(A,C,r,m){
 let t=r.stop>=1680&&m<r.start?m+1440:m
 if(t<r.start||t>=r.stop)return null
 let s=r.spans.find(x=>x.a<=t&&x.b>t),p=s?.p||r.post,c=s?.c||'근무',k=s?.k||r.home
 let u=s?(t-s.a)/(s.b-s.a):0,walk=false,tag=null
 if(!s&&r.team.endsWith('경비')){
   k='1F';p=C.F[k].handover[r.team==='야간 경비'?C.night.indexOf(r.a):C.early.indexOf(r.a)][+(r.team==='야간 경비')]
 }
 if(!s&&r.ready&&t<r.ready)return {id:900000+r.id,staffId:r.id,k:'EV',c:'이동',staff:true,owned:'직원 EV'}
 if(s?.porter){
   let w=C.freight.read(k,t)
   if(w){p=[w.x-.59*sin(w.yaw),w.z-.59*cos(w.yaw),w.yaw];walk=w.walk}
 }
 if(s?.path){
   if(c==='순찰'){let v=patrol(s,t-s.a);p=v.p;walk=v.walk;c=v.c;tag=v.tag;u=v.u}
   else {p=route(s.path,t-s.a,s.b-s.a);walk=true}
 }
 let body=s?.body||r.body
 if(c==='영화'||c==='청소'||c==='유리')body='clean'
 if(c==='탈의'&&u<.42)body='office'
 const id=900000+r.id,act=c==='식사'?'eat':c==='휴게'?'sit':c==='인사'||c==='배웅'?'farewell':c==='영화'?'mop':'work'
 return {id,staffId:r.id,staff:true,k,x:p[0],z:p[1],yaw:p[2]||0,lift:walk?p[3]||0:0,body,c,act,walk,tag,u,shop:r.shop,night36:s||null,owned:s?.owned,seat:s?.seat,phase36:t}
}
// W2는 회수 전용으로 예약하고 동측 E2의 입고 시간은 건드리지 않는다.
function freight(A,C){
 const car='W2.화물 EV',bank=A.lift35||G.Lift35?.bank(),v=bank?.cars[car]
 const stops=[],loads=[],src=G.supply33,clock=G.Lift35?.travel||((i,j)=>.55+abs(A.data.floors[i].h-A.data.floors[j].h)*.045)
 let prev='B1',now=max(1210,(v?.list.at(-1)?.b||0)+2)
 const face=k=>v?.faces[k]||(k==='B1'?[264.45,-45.98,-1,0]:k==='16F'?[265.25,-47.6,0,-1]:[268,-46.1,1,0])
 function stop(k,t,n,unload){
   const a=max(t,now+clock(prev,k,'freight')),start=a+.53,end=start+(unload?5.6:3.85),b=end+.53
   const d={k,a,start,clear:unload?end:start,begin:unload?end:start,end,b,d:k==='B1'?-1:1,load:n,who:'night36',unload,face:face(k)}
   stops.push(d);if(v)v.list.push(d)
   now=b;prev=k;return d
 }
 for(let [time,group] of [[1218,['15F','14F','12F','11F','10F','9F','8F']],[1222,['6F','5F','4F','3F','2F','1F']],[1258,['13F']],[1346,['7F']],[1464,['16F']]]){
  let batch=[]
  for(let k of group){
   const levels=k==='16F'?[k,'17F']:[k],units=(src?.manifest||[]).filter(x=>levels.includes(x.level)).reduce((n,x)=>n+x.n,0)
   const row={id:'회수/'+k,levels,kind:'밀봉 일반·재활용 분리',units,enter:stop(k,time,batch.length+1,false)}
   batch.push(row);loads.push(row)
  }
  const exit=stop('B1',0,batch.length,true)
  for(let q of batch)q.exit=exit
 }
 function where(q,t){return t<q.enter.start?q.enter.k:t<q.enter.end?'승차':t<q.exit.start?car:t<q.exit.end?'하차':'B1 분리 인계'}
 function read(k,m){
  let d=stops.find(s=>s.k===k&&m>=s.a&&m<s.b)
  if(!d)return null
  let [x,z,dx,dz]=d.face,u=cap((m-d.start)/(d.end-d.start)),t=(d.unload?u:1-u)*2.25-1.05
  return {x:x+dx*t,z:z+dz*t,yaw:atan2(dx,dz)+(d.unload?0:PI),open:smooth(min(m-d.a,d.b-m)/.53),u,n:d.load,k,unload:d.unload,walk:u>0&&u<1}
 }
 function elevator(k,id,carBody,h){
  if(id!==car)return false
  if(A.lift35?.apply)return A.lift35.apply(id,k,carBody)
  let p=read(k,A.minute)
  if(!p)return false
  carBody.open=p.open;carBody.h=h;return true
 }
 // 회수조는 기존 마감 근무자다. 칸 안에서는 중복으로 그리지 않는다.
 let batch=[],used=new Set()
 for(let d of stops){
   batch.push(d);if(!d.unload)continue
   const a=batch[0].start,b=d.end
   const pool=C.roles.filter(r=>!r.team.endsWith('경비')&&!r.park&&r.start<a&&
     !r.spans.some(s=>s.c!=='퇴근'&&s.a<b+1&&s.b>a-1))
   const rank=r=>(r.home!==batch[0].k?32:0)+max(0,b-r.stop)+max(0,700-r.start)*.13+(used.has(r.id)?15:0)
   pool.sort((x,y)=>rank(x)-rank(y))
   const r=pool[0];if(!r)throw Error('화물 회수조 없음 '+a)
   used.add(r.id)
   if(b>r.stop-5){
     const out=r.spans.find(q=>q.c==='퇴근')
     if(out){
       let [start,p]=C.book(r.gate,C.F['1F'].cards[r.gate],max(r.stop,b+4),4,r.id%7)
       out.a=start;out.b=start+4;out.p=p;r.stop=out.b
     }else r.stop=b+5
     r.a.leave=r.stop
   }
   let prev=a
   for(let e of batch){
    e.worker=r.id
    if(prev<e.start)C.push(r,'EV',prev,e.start,'적재',[0,0,0],{owned:car})
    C.push(r,e.k,e.start,e.end,'적재',e.face,{porter:true,body:'tech'})
    prev=e.end
   }
   r.spans.sort((a,b)=>a.a-b.a);batch=[]
 }
 return {stops,loads,read,where,car,elevator,bank}
}
function prepare(A){
 if(A.night36)return A.night36
 if(G.Moments17)register()
 const C=compile(A)
 // Kitchen35는 한 번 배정한 식판 번호를 매일 재사용한다. 호출 간격을 좁혀 두 번 연속 재준비가 시작되는 일을 막는다.
 const groups=G.Kitchen33Floors?.['14F']?.groups
 if(groups&&!A.canteen35){
   const waves=groups(A)
   const tick=8*1.39*.69+3.42
   for(let i=1;i<waves.length;i++){
    const q=waves[i],gap=q.t-waves[i-1].t
    if(gap<tick+1e-4)continue
    let cut=gap-tick
    q.t-=cut;q.end-=cut
    for(let id of q.people){let slot=A.canteen35.slots.get(id).find(s=>s.key===q.id);slot.in-=cut;slot.out-=cut}
   }
 }
 C.aisle=[[[287.24,1.695,0],[289.151,1.695,0],[290.651,1.695,.30],[290.651,-1.095,.30]],[[296.551,-.235,.9],[296.551,1.695,.9],[292.151,1.695,.60]]]
 return A.night36=C
}
function finish(A){
 const C=prepare(A);if(C.frame)return C
 service(A,C);C.freight=freight(A,C)
 let stamp=-1,cache,byId
 C.covered=new Map()
 G.Audit38?.schedule?.(A,C)
 C.frame=raw=>{
  const m=day(raw??A.minute);if(stamp===m)return cache
  cache={};byId=new Map();stamp=m
  for(let r of C.roles){
   let q=person(A,C,r,m);if(C.move38)q=C.move38(r,m,q);if(!q)continue
   if(q.c==='순찰'||q.c==='태그')q=G.MomBLD?.round?.(q,m)||q // 건물 G61
   byId.set(r.id,q);(cache[q.k]||=[]).push(q)
  }
  return G.Audit38?.attendance?.(C,cache,m)||cache
 }
 C.at=(id,m)=>{C.frame(m);return byId.get(id)}
 const duty=A.duty
 C.baseDuty=duty
 A.duty=(a,m=A.minute)=>C.at(a.id,m)?.k||null
 const count=A.count.bind(A)
 A.count=(k,m=A.minute)=>({...count(k,m),staff:C.frame(m)[k]?.length||0})
 C.lights=(k,m=A.minute)=>lighting(A,k,m)
 C.localIds=(k,m= A.minute)=>(C.frame(m)[k]||[]).filter(x=>x.c==='근무'&&!x.owned)
 C.live=function(k,active){
   let L=C.localIds(k),ids=new Map()
   for(let a of active)if(a.role!=='guest'&&a.f?.key===k&&L.length){
     const i=L.findIndex(v=>v.body===a.body6),v=L.splice(i===-1?0:i,1)[0]
     ids.set(a,v.staffId)
   }
   C.covered.set(k,new Set(ids.values()))
   return a=>a.role==='guest'||ids.has(a)
 }
 C.locals=(k,m,out,local,walking)=>{
  const list=C.frame(m)[k]||[]
  for(let q of list){
   if(q.owned||walking?.has(q.staffId))continue
   if(local&&q.c==='근무'&&C.covered.get(k)?.has(q.staffId))continue
   if(q.c==='조리'&&G.supply33?.kitchens33?.[k])continue
   out.push({...q})
  }
 }
 C.cover=(id,raw)=>{
  const s=A.shops[id],m=day(raw),e=s.windows.at(-1)[2],o=s.windows[0][0]
  if(m<o)return 1-smooth((m-o+90)/10)
  if(m>=e)return smooth((m-e-3)/6)
  return A.shop(id,m).cover
 }
 C.tagLog=m=>{
  let rows=[]
  for(const [id,s] of C.all)if(s.c==='순찰'){
    let start=s.a
    let ds=s.path.slice(1).map((q,i)=>dist(q,s.path[i])),scale=(s.b-s.a-s.tags.length*3)/ds.reduce((v,n)=>v+n,0)
    for(let j=0;j<ds.length;j++){
     if(s.tags.includes(j)){
      const tick=start+1.5
      if(tick<=m)rows.push({id,k:s.k,tag:s.k+'-'+(s.tags.indexOf(j)+1),at:tick})
      start+=3
     }
     start+=ds[j]*scale
    }
  }
  return rows.sort((a,b)=>a.at-b.at)
 }
 return C
}
G.Night36={prepare,finish,actions,lines,register,day,lighting,person,patrol,route,level}
if(typeof module==='object'&&module.exports)module.exports=G.Night36
})(globalThis)
