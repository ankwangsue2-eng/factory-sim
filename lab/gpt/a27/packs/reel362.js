// 영화관 4개관은 하나의 절개 모형이다. B1은 EV-C1 연결, 2F는 상부 객석으로 같은 사람 번호를 사용한다.
;(function(G){
'use strict'
const {min,max,abs,hypot,sin,cos,PI,atan2}=Math
const job=[
 '01|D3·지하 전용 EV-C1|walk,ride|입장권|본인',
 '02|로비 무인기|queue,ticket,collect|종이표|발권기',
 '03|매점 유인 발권|order,collect|종이표|매표 직원',
 '04|매점 2열|scoop,fill,slide,receive|팝콘·음료|손님',
 '05|하부·상부|scan,guide|관람권|검표원',
 '06|지정 좌석|stairs,sit,settle|좌석 번호|일행',
 '07|객석|watch,nibble,laugh,sip|팝콘·음료|스크린',
 '08|출구|credits,stand,drop,release|빈 통|회수함',
 '09|화장실 입구|waitWC,wc,wash|세면대|앞사람',
 '10|상영관별|inspect,sweep,release,reset|빗자루|다음 회',
 '11|야간 귀가|walk,board,lift,exit|전용차|주차장·정문',
 '12|13F 안내대|ticket,collect,scan|좌석표|안내원',
 '13|13F 문화홀|sit,watch,clap,stand|객석|무대',
 '14|13F 양쪽 출구|waitWC,wash,sweep|밀대|청소 담당'
]
function create(A,api){
 const C=G.Cinema6;if(!C)throw Error('ci/23 cinema6.js가 먼저 필요합니다')
 const V=api.D.venues,W=C.create(121921),R=C.Route,rows=[],films=[],rides=[],jobs=[],events=[],H=api.D.h
 const point=([x,z],h=.034)=>[x-260,18-z,h],rad=PI/2
 const speed=1.24,to=t=>t*60,pair=(r,v)=>{for(let {p} of v)for(let q of p)r.go(...point(q,r.p[2]));return r}
 const cut=(r,s,t)=>{r.t=t;r.p=s.q;r.yaw=s.yaw;r.item=s.prop}
 function push(r,k,show){
  if(!r.steps.length)return
  r.stamp();r.floor=k;r.show=show;r.first=r.steps[0].a;r.last=r.steps.at(-1).b
  for(let a of r.steps)if(['ticket','counter','scan','collect','receive','sit','waitWC','inspect','sweep','board','watch','clap','drop','reset','wash','present','order'].includes(a.k))events.push([r.id,a.k,a.a,a.b,k,a.p,r.group])
  rows.push(r);return r
 }
 const mark=(r,k)=>{for(let s of r.steps)if(!s.floor)s.floor=k}
 function transit(r,id,from,to,front,back,backFace){
   const [x,y]=point(front),[X,Y]=point(back),a=r.t
   r.go(x,y,r.p[2]).stay(.8,'wait').go(x-1.43,y,r.p[2],'board',.82)
   mark(r,from);const start=r.t
   r.stay(7.4+abs(H[from]-H[to])*.34,'lift')
   mark(r,'EV');const end=r.t
   r.p=[X-1.43,Y,.034];r.go(X,Y,.034,'exit',.86).stay(.5,'wait')
   mark(r,to)
   rides.push({id,from,to,begin:a,start,end,finish:r.t,rider:r.id})
 }
 function setCopy(r,step,delta,k){
   let x={...step,a:step.a+delta,b:step.b+delta,k:k||step.k};r.steps.push(x);cut(r,x,x.b)
 }
 function film(source,j,slot){
   const g=source.group,i=source.id%10,id=362000+j*100+source.id
   const r=new R(id,'guest',source.start,g),start=to(slot[0]),end=to(slot[1]),steps=source.steps
   r.chair=source.chair;r.partner=source.partner;r.v=source.v
   const anchor=W.halls.at(-1).start,delta=start-anchor-12
   const settle=steps.findIndex(q=>q.k==='settle'),credits=steps.findIndex(q=>q.k==='credits')
   let from=0
   if(source.id===10){
     // 지하층에서 출발해 실제 1층 매표 대열과 합류. 승강기 내부도 동일 인물이다.
     const n=steps.findIndex(s=>abs(s.q[0]-43.66)<.02&&abs(s.q[1]-4.67)<.02)
     r.p=point(V.entry[0].p[0]);pair(r,V.entry)
     transit(r,'EV-C1','B1','1F',V.C1[0],V.C1[1]);pair(r,V.ground)
     let t=delta+steps[n].b-r.t;C.shift(r.steps,t)
     let v=rides.at(-1);for(let key of ['begin','start','end','finish'])v[key]+=t
     from=n+1
   }
   // 유인 발권 손님은 매점 직원과 같은 주문에 표를 함께 받는다.
   const human=i%4===2;r.human=human
   for(let a of steps.slice(from,settle)){
     let k=human&&['ticket','collect'].includes(a.k)?'wait':human&&a.k==='order'?'counter':a.k
     setCopy(r,a,delta,k)
     if(human&&a.prop==='ticket')r.steps.at(-1).prop=''
   }
   const face=g===4?C.N:C.W
   if(r.t<start)r.stay(start-r.t,'settle',face)
   // 같은 좌석에 그대로 있는 동안에만 관람 동작을 반복한다.
   for(let u=0;u<4;u++){
     let m=start+(end-start)*(.12+.22*u)+(i-4)*1.6
     r.stay(m-r.t,'watch',face).stay(3.08,['nibble','laugh','sip','nibble'][u],face)
   }
   r.stay(end-r.t,'watch',face)
   let late=end>=1200*60
   let d=end-W.halls[g-1].end+[0,0,69,145,208][g]
   r.stay(max(.01,steps[credits].b+d-r.t),'credits',face)
   for(let a of steps.slice(credits+1)){
     if(a.tag==='D2'||(late&&g>=3&&a.q[0]===37.91))break
     setCopy(r,a,d)
   }
   let z=r.t
   if(i<3&&g<=2){
     r.washroom=C.H.wc.sex
     // 로비를 되짚어 들어가고, 나올 때는 반대쪽 줄로 복귀한다.
     r.via([41.42,7.25],[41.54,11.83],[43.36,12.02],[47.13,12.11],[47.95,12.2],[48.2,15.6],[52.1,15.6],[52.1,12.3],[54.04,12.3],[54.04,13.12])
     jobs.push({r,z,t:r.t,g,i,late,j})
   }else endRoute(r,late,j,i)
   return r
 }
 function endRoute(r,late,j,i){
    if(late&&r.group===1&&i===6){
     r.go(37.25,3.42);pair(r,V.hallBack)
     transit(r,'A.고객 EV 1','1F','B2',V.A1[0],V.A1[1])
     r.go(27.8,67.375).go(27.8,65.6)
     for(let x of V.park[0].p.slice(3))r.go(...point(x))
     r.stay(2.5,'parking');r.destination='B2'
     mark(r,'B2')
    }else{
     if(late||r.t<630*60)r.via([41.42,7.25],[43.66,4.67],[43.66,2.13],[42.49,-.5],[42.5,-8],[42.95,-11],[42.95,-15])
     else r.via([37.25,3.42],[37.45,-3.35],[37.5,-8],[37.05,-11],[37.05,-15])
     r.destination='정문'
    }
    push(r,'1F',j)
 }
 function wc(){
   let next=0,service=[]
   for(let a of jobs.sort((a,b)=>a.t-b.t)){
    const {r,t,g,i,j,late}=a
    service=service.filter(x=>x>t)
    const depth=service.length
    // 칸의 퇴실 시각을 기준으로 한 칸씩 전진한다. 세면대 대기는 다음 칸 점유와 분리한다.
    r.go(54.04,14.9-.72*min(3,depth))
    for(let b=depth;b>0;b--){
     r.stay(max(.4,service[depth-b]-r.t),'waitWC',C.N)
     r.go(54.04,14.9-.72*min(3,b-1))
    }
    r.stay(max(.8,next-r.t),'waitWC',C.E)
    next=r.t+21.8;service.push(next)
    r.via([54.04,15.1],[55.75,15.1],[55.75,16.99],[57.38,16.99],[57.93,16.91])
    r.stay(6.4,'wc',C.E,'privacy').via([57.42,16.91],[57.42,15.12]).stay(3.2,'wash',C.W)
    r.via([57.42,16.99],[55.75,16.99],[55.75,15.44],[53.54,15.86],[52.16,16.16],[47.68,16.16],[47.23,12.82],[43.36,12.63],[40.97,12.42],[40.73,7.86],[37.91,6.11])
    endRoute(r,late,j,i)
   }
 }
 function crew(source){
   const r=new R(361000+source.id,source.role,source.start,source.group)
   r.t=to(A.data.cinema[0][0])-13*60
   if(source.role==='cleaner'){
     const g=r.group,q=source.steps
     const home=[[0],[45.99,16.55,0],[41.03,55.35,0],[40.98,44.96,7],[49.78,33.9,7]][g]
     r.p=home;r.pick('broom')
     for(let [j,slot] of A.data.cinema.entries()){
       let t=to(slot[1])+q[0].a-W.halls[g-1].end+[0,0,69,145,208][g]+12
       r.stay(t-r.t-C.dist(home,q[0].p),'ready',source.yaw).go(...q[0].p,'walk',1)
       for(let a of q)setCopy(r,a,t-q[0].a)
       r.stay(3.8,'reset',source.yaw)
       for(let a of [...q].reverse())if(a.walk>0)r.go(...a.p,'walk',1.28)
       r.go(...home)
     }
     r.stay(60,'ready')
   }else{
     const t=to(A.data.cinema.at(-1)[1])+8*60,q=source.steps[0]
     r.stay(t-r.t,source.role==='seller'?'ready':'guide',q.yaw)
   }
   push(r,'1F',-1)
 }
 for(let [j,slot] of A.data.cinema.entries()){
  for(let g=1;g<=4;g++)films.push({g,j,start:slot[0],end:slot[1]})
  for(let r of W.people)if(r.role==='guest')film(r,j,slot)
 }
 wc()
 for(let r of W.people)if(r.role!=='guest')crew(r)
 const show=A.shops.show?.windows||A.data.concerts.map(([a,b])=>[a,a+15,b])
 // 13층 문화홀 통로. 기둥 두 곳과 통로 끝 고정물을 돌아가며 객석·문턱은 유지한다.
 const connect=(r,list)=>pair(r,list.map(line=>({p:line.p.map(([x,z])=>{
   if(z===-49&&x===292.08)return [291.96,z]
   if(z===-49&&x===302.44)return [302.96,z]
   if(z===-56&&x===296.56)return [296.78,z]
   if(z===-55.72&&x===289.28)return [289.58,z]
   if(z===-55.72&&x===311.12)return [310.98,z]
   if(z===-44.24&&x===325.68)return [x,-44.16]
   return [x,z]
 })})))
 const sideDelay=side=>side?.85:0
 function hall(j,[open,start,end]){
  let back=[0,0]
  for(let [i,s] of V.seats.entries()){
    const counter=i%3===0,route=counter?V.desk:V.direct
    let r=new R(363000+j*100+i,'guest',point(route[0].p[0],0),13)
    r.t=to(open)+8+33*i;r.chair=[13, ...s.seat,0,s.id];r.v=1.21
    if(counter){connect(r,route.slice(0,1));r.stay(3.4,'counter',rad).pick('ticket').stay(1.3,'collect',rad)}
    else r.stay(2,'phone',C.S).pick('ticket')
    const lobby=route[counter?1:0].p
    const approach=counter?[[311.24,-45],[308.38,-45]]:[[311.92,-48.50],[311.92,-47.04],[311.24,-45],[308.38,-45]]
    pair(r,[{p:[lobby[0],...approach,...lobby.slice(counter?1:2)]}])
    r.stay(1.8,'scan',C.N).pick('');pair(r,route.slice(-1));connect(r,s.inside)
    r.go(...point(s.seat,0),'sit',.56,C.N)
    r.stay(to(start)-r.t,'settle',C.N).stay(4.8,'clap',C.N)
    r.stay(to(end)-r.t,'watch',C.N).stay(4.6+Math.floor(i/2)*2.25+sideDelay(s.side),'clap',C.N)
    r.go(...point(s.aisle,0),'stand',.62,C.N);connect(r,s.out)
    let side=s.side
    let lane=(side?V.exit:V.west)[0].p,ext=(side?V.back:V.backW)[0].p,xx=side?66.5:13.5,sgn=side?-1:1,row=i>>1
    pair(r,[{p:lane.slice(0,-1)}])
    let arr=xx+sgn*.76*row
    r.go(arr,65.1,0)
    if(row===0)back[side]=r.t+1.5
    for(let n=row;n>0;n--){
      r.stay(max(.1,back[side]+(row-n)*13-r.t+10.95),'waitWC',side?rad:-rad)
      r.go(xx+sgn*.76*(n-1),65.1,0)
    }
    r.stay(max(.1,back[side]+row*13-r.t),'waitWC',C.N)
    r.go(xx-.24,65.64,0).go(xx-.24,66.42,0).stay(4.8,'wc',C.N,'privacy').stay(2.8,'wash',C.N)
    r.go(xx-.24*sgn,65.62,0).go(xx-.24*sgn,64.37,0)
    if(!side)pair(r,[{p:[[290.3,-45],[300.65,-45.16],[311.12,-45]]}])
    r.go(side?53.65:51.12,64.37,0)
    pair(r,[{p:side?ext.slice(1):[ext[1],[311.92,-48.22],...ext.slice(2)]}])
    r.destination='13F EV';push(r,'13F',j)
  }
 }
 for(let [j,s] of show.entries())hall(j,s)
 const host=new R(363901,'usher',[34.12,76.1,0],13),broom=new R(363902,'cleaner',[39.1,65.1,0],13)
 host.t=broom.t=to(show[0][0])-60
 for(let [o,s,e] of show){
    host.stay(to(s)-host.t-10,'ready',C.S)
    for(let i=1;i<=4;i++)host.go(34.1+.225*i,76.1,.15*i,'stairs',.54)
    host.go(39.8,76.1,.6).stay(to(e)-host.t,'present',C.S).go(35,76.1,.6)
    for(let i=3;i>=0;i--)host.go(34.1+.225*i,76.1,.15*i,'stairs',.54)
    broom.stay(to(e)-broom.t+40,'guide',C.S)
    pair(broom,V.direct.slice(-1));broom.pick('broom')
    for(let i of [10,6,2]){
      let p=V.seats[i].inside
      connect(broom,p);broom.stay(4,'sweep',rad);connect(broom,p.map(q=>({p:[...q.p].reverse()})))
    }
    broom.stay(3,'reset',C.S).pick('');pair(broom,[{p:[...V.direct.at(-1).p].reverse()}]);broom.go(39.1,65.1,0)
 }
 push(host,'13F',-1);push(broom,'13F',-1)
 // 근무자는 근무대에서 생성하지 않는다. 사무실·창고 안에서 나와 일하고 같은 문으로 복귀한다.
 const backDoor=[]
 function ends(r,way,returning,arrive,depart){
   const head=r.steps[0],tail=r.steps.at(-1)
   const p=new R(r.id,r.role,way[0],r.group),q=new R(r.id,r.role,tail.q,r.group)
   p.v=1.16;q.v=1.14
   p.via(...way.slice(1)).go(...head.p)
   C.shift(p.steps,arrive-p.t)
   if(head.a>arrive){p.t=arrive;p.stay(head.a-arrive,'ready',head.yaw)}
   q.t=tail.b
   if(q.t<depart)q.stay(depart-q.t,'ready',tail.yaw)
   q.via(...returning)
   r.steps=[...p.steps,...r.steps,...q.steps]
   r.first=r.steps[0].a;r.last=r.steps.at(-1).b;r.start=r.steps[0].p;r.p=r.steps.at(-1).q;r.stamp()
 }
 const service=[[51.34,36,0],[50.35,36,0],[49.6,36,0],[46.93,36,0]]
 const lobby=[[47.15,26.04,0],[47.15,19.3,0],[46.58,18.3,0],[46.58,16.9,0],[47.15,15.9,0]]
 const hi=[[48.7,25.96,0],[48.7,25.21,0],[48.7,22.77,0],[48.7,10.65,7],[48.7,8.55,7],[48.7,7.32,7],[46.81,7.32,7],[46.81,14.62,7],[46.81,15.83,7]]
 const down=[[47.34,15.49,7],[47.33,14.24,7],[47.33,6.49,7],[50.23,6.49,7],[50.23,8.55,7],[50.23,10.65,7],[50.23,22.77,0],[50.14,25.21,0],[49.96,26.48,0],[47.13,26.48,0]]
 for(let [rank,id] of [101,100,203,204,104,202,103,201,102].entries()){
   let r=rows.find(q=>q.id===361000+id),way,reverse
   if(id<102)way=[[52.7,31.18,.034],[52.7,30.5,.034],[52.7,29.9,.034],[52.75,23.7,.034],[56.35,23.7,.034]]
   else if(id===102||id===201)way=service.concat(lobby)
   else if(id===103||id===202)way=service.concat([[46.83,40.35,0],[46.05,49.15,0],[46.05,54.53,0],[42.04,55.94,0]])
   else{
     let upper=id===104?[]:[[46.81,17.44,7],[47.43,18.84,7],[48.54,30.27,7],[48.54,32.08,7]]
     if(id===203)upper.push([47.29,38.42,7],[42.06,40.24,7],[42.06,44.12,7])
     if(id===204)upper.push([48.47,32.99,7],[49.27,32.99,7])
     way=service.concat([lobby[0]],hi,upper)
     reverse=[...upper].reverse().concat(down,[...service].reverse())
   }
   ends(r,way,reverse||[...way].reverse(),to(525)-(8-rank)*83,to(1481)+(8-rank)*83)
 }
 for(let r of rows)if(r.floor==='13F'){
   if(r.role==='guest'){
    let a=[54.29,70.925,0]
    ends(r,[a],[a],r.first,r.last)
    backDoor.push([r.first-1,r.first+2.1],[r.last-2.1,r.last+1])
   }else if(r.role==='cleaner'){
    let a=[[42,65.1,0],[40,65.1,0]]
    ends(r,a,[...a].reverse(),r.first,r.last)
   }else{
    // 무대 뒤 칸막이와 진열장 모서리를 피해 계단으로 들어온다.
    let a=[[33.36,76.74,0],[33.36,76.1,0]]
    ends(r,a,[...a].reverse(),r.first,r.last)
   }
 }
 const orders=[]
 for(let r of rows)if(r.role==='guest'&&r.group!==13){
   let q=r.steps.find(v=>v.k==='receive'),order=r.steps.find(v=>['counter','order'].includes(v.k))
   if(!q||!order)throw Error('누락된 주문 '+r.id)
   orders.push({who:r.id,lane:q.p[1]>26?1:0,a:order.a,b:q.a,end:q.b,p:q.p,counter:r.human})
 }
 const bySeller=orders.slice().sort((a,b)=>a.a-b.a)
 const lamps=(g,m)=>{
  let a=g===13?show.map(([o,s,e])=>[s,e]):A.data.cinema
  let v=0
  for(let [s,e] of a)v=max(v,C.ease(((m-s)*60+4)/4)*C.ease(((e-m)*60+4)/4))
  return g===13?1-.76*v:.4-.347*v
 }
 const baseLamp=api.C.lights
 api.C.lights=(k,m=A.minute)=>{
   let l=baseLamp(k,m);if(k==='13F')for(let z of l.zones)if(z.id==='show')z.v=min(z.v,lamps(13,m))
   if(['1F','2F','3F'].includes(k)&&m>=A.data.cinema[0][0]-13&&m<A.data.cinema.at(-1)[1]+10){
     for(let z of l.zones)if(z.id==='cinema')z.v=1
   }
   return l
 }
 let cache,stamp=-1
 const seats=new Set(['watch','nibble','sip','whisper','laugh','phone','call','settle','credits','clap'])
 function at(m=A.minute){
  let t=m*60;if(t<240*60)t+=86400
  if(stamp===t)return cache
  stamp=t;cache=[]
  for(let r of rows){
   if(t<r.first||t>=r.last)continue
   let o=C.locate(r,t,1e7);if(!o)continue
   let f=o.q.floor||r.floor
   o.level=f==='1F'?(o.h>4.9?2:1):f==='13F'?13:f
   o.floor=f;o.personId=o.id
   o.seatH=o.q.tag==='bench'?.45:r.group===13?.45:.475
   o.sit=seats.has(o.k)&&!(o.k==='phone'&&r.group===13)?1:o.k==='stand'?1-C.ease(o.u):o.k==='sit'?C.ease(o.u):0
   if(o.k==='counter')o.k='order'
   if(r.role==='seller'){
     let h=bySeller.find(h=>h.lane===r.group-1&&t>=h.a&&t<h.end)
     if(h){o.k='serve';o.order=h;o.u=(t-h.a)/(h.end-h.a)}
   }
   if(o.k==='receive')o.order=orders.find(q=>q.who===o.id)
   cache.push(o)
  }
  return cache
 }
 function visible(k,m,context){
   const level=parseInt(k)
   return at(m).filter(o=>{
     if(o.floor!=='1F')return o.floor===k
     if(!['1F','2F','3F'].includes(k))return false
     if(context?.cutHeight&&o.h>context.cutHeight-.12)return false
     return o.h<5?context?.groups?.low?.visible!==false:level>1&&context?.groups?.high?.visible!==false
   })
 }
 const screen={halls:W.halls,light:(g,t)=>lamps(g,t/60)}
 function lift(id,m){
   let t=m*60
   if(id==='B.고객 EV 2'){
    const c=backDoor.find(([a,b])=>t>a&&t<b)
    if(c)return {landing:'13F',open:C.ease(min(t-c[0],c[1]-t)/.62),h:H['13F'],load:1}
   }
   for(let q of rides){
     if(q.id!==id||t<q.begin-.9||t>=q.finish+.9)continue
     let a=q.start,b=q.end,x=t<a+.6,y=t>b-.6
     return {h:H[q.from]+(H[q.to]-H[q.from])*C.ease((t-a-.6)/(b-a-1.2)),landing:x?q.from:y?q.to:null,open:C.ease(min(t-q.begin+.9,q.finish+.9-t,max(a+.6-t,t-b+.6))/.6),load:1}
   }
 }
 function preview(k,m,Ctx){
   const list=visible(k,m,Ctx)
   if(['1F','2F','3F'].includes(k))C.sync(Ctx,list,screen,m*60)
   return list
 }
 // 기존 영사기만 전환한다. 회차 사이와 청소 중에는 영상을 끈다.
 function projector(id,m=A.minute){
   if(m<240)m+=1440
   let slot=A.data.cinema.find(([a,b])=>a<=m&&m<b)
   return slot?{file:'hall'+id,play:true,pos:((m-slot[0])*60)%8}:{file:'off'}
 }
 return {rows,orders,rides,events,show,films,source:W,at,preview,visible,sensors:visible,lift,lamps,projector}
}
G.Reel362={create,job}
})(globalThis)
