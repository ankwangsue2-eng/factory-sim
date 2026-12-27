/* AN'S 건물 장면(2026-12-27): G16 만원 승강기 · G17 유모차 두 번 보내기 · G18 단추 다 누르기 · G22 계단 내기 · G39 흩어졌다 모이기.
   시간표 사람(Day33)으로만 만듦. 손님 엔진·걷기·앉기는 안 건드리고, 장면 사람 자리만 '비켜 갈 곳'으로 알려 줌.
   시각이 정해진 함수라 층을 바꾸거나 시각을 옮겨도 같은 때 같은 곳. 1초 = 0.3분('보통' 빠르기), 자리는 m. */
;(function(G){
'use strict'
const B=G.MomBLD
if(!B||/[?&]tales41=0(?:&|$)/.test(G.location?.search||''))return
const {min,max,abs,PI,sin,cos,hypot,atan2,floor}=Math
const cap=x=>min(1,max(0,x)),ease=x=>(x=cap(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),MIN=.3
const turn=(a,b,u)=>a+wrap(b-a)*ease(u)
const live=k=>{const S=G.People6?.live?.sim;return S?.frames?.[k]}
const walk=(k,a,b)=>{const p=live(k)?.nav&&G.Audit38?.crewPath?.(k,a,b);return p||[a,b]}

// ── 길과 시간표 ──────────────────────────────────────────
function line(pts){const l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],(pts[i][2]||0)-(pts[i-1][2]||0)));return l}
function at(s,d){
 const P=s.pts,l=s.l;d=min(l.at(-1),max(0,d));let i=0;while(i<P.length-2&&d>l[i+1])i++
 const u=(d-l[i])/max(1e-6,l[i+1]-l[i]),a=P[i],b=P[i+1]
 return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,(a[2]||0)+((b[2]||0)-(a[2]||0))*u]
}
// 몸은 앞뒤 0.3 m 를 잇는 쪽을 봄: 꺾는 곳에서 한 번에 안 돌게
function face(s,d){const L=s.l.at(-1),a=at(s,max(0,d-.3)),b=at(s,min(L,d+.3));return atan2(b[0]-a[0],b[1]-a[1])}
// 한 사람: 시작 자리에서 걸음을 차례로 이어 붙임(초). go 걷기 · stay 머물기 · till 그때까지 · ride 에스컬레이터 · path 정한 길
class Actor{
 constructor(id,body,p,t){this.id=id;this.body=body;this.p=p;this.t=t;this.from=t;this.S=[]}
 add(s,dur){s.a=this.t;this.t+=dur;s.b=this.t;this.S.push(s);return this}
 stay(dur,yaw,act='wait',o){return this.add({kind:'stay',x:this.p[0],z:this.p[1],lift:this.p[3]||0,yaw:yaw??this.p[2],act,o},max(0,dur))}
 till(t,yaw,act,o){return t>this.t?this.stay(t-this.t,yaw,act,o):this}
 path(pts,v=1.2,o){
  const s={kind:'go',pts,l:line(pts),v,o},L=s.l.at(-1);if(L<.02)return this
  const e=pts.at(-1);this.p=[e[0],e[1],face(s,L),e[2]||0];return this.add(s,L/v)
 }
 go(k,b,v,o){return this.path(walk(k,this.p.slice(0,2),b),v,o)}
 // 디딤판에 서면 실려 감(0.427 m/s, 손님 엔진과 같은 빠르기)
 ride(q,out,v=1){
  const P=q.path,n=out?q.still??2:q.stillIn??2,A=P.slice(0,n+1),C=P.slice(n);this.lock=(this.lock||[]);this.lock.push([q,this.t])
  if(out){if(hypot(P[0][0]-this.p[0],P[0][1]-this.p[1])>.05)A[0]=[this.p[0],this.p[1],0];this.path(A,v);this.carry(C)}else{this.p=[...P[0].slice(0,2),0,P[0][2]];this.carry(A);this.path(C,v)}
  return this
 }
 carry(pts){const s={kind:'carry',pts,l:line(pts),v:.427};const e=pts.at(-1),L=s.l.at(-1);this.p=[e[0],e[1],face(s,L),e[2]||0];return this.add(s,L/.427)}
 end(){this.to=this.t;return this}
 at(t){
  if(t<this.from||t>=this.to)return null
  let i=0;while(i<this.S.length-1&&t>=this.S[i].b)i++
  const s=this.S[i],d=t-s.a
  if(s.kind==='stay'){
   const p=this.S[i-1],n=this.S[i+1],y0=p?.pts?face(p,p.l.at(-1)):p?.yaw??s.yaw,y1=n?.pts?face(n,0):s.yaw,L=s.b-s.a,w=min(.55,L*.4)
   let yaw=turn(y0,s.yaw,d/w);if(n?.pts&&!s.o?.keep)yaw=turn(yaw,y1,(d-L+w)/w)
   return {x:s.x,z:s.z,lift:s.lift,yaw,walk:false,act:s.act,u:d/max(.01,L),d,left:s.b-t,o:s.o}
  }
  const q=at(s,d*s.v),yaw=face(s,d*s.v)
  return {x:q[0],z:q[1],lift:q[2],yaw:s.o?.back?yaw+PI:yaw,walk:s.kind==='go',dist:d*s.v,v:s.v,act:s.o?.act,o:s.o,d,u:d/max(.01,s.b-s.a),left:s.b-t}
 }
}

// ── 고객 승강기 B2(문 313.7,-52.925, 서쪽을 봄). 여정 손님은 안 쓰는 칸이라 하루 내내 비어 있음. 장면이 쓰는 동안은 이 층 손님이 안 탐 ──
const CAR='B.고객 EV 2',DX=313.7,DZ=-52.925,E=-PI/2,DOOR=1.77,X=x=>600-x // 아래 자리는 거울(서쪽 승강기) 좌표로 적고 X 로 뒤집음
const LV=['2F','3F','4F','5F','6F','7F','8F','9F','10F']
const seat=(r,c)=>[X(285.62-.62*r),DZ-1.14+.76*c+(r%2?.12:-.12),E]
const OUT=[X(287.25),DZ],SILL=[X(286.55),DZ]
const bodies=['guest_01','guest_12','guest_13','guest_04','guest_05','guest_08','guest_17','guest_14','guest_03','guest_20','guest_19','guest_10','guest_15']
// 구경할 자리: 승강기 앞에서 5~20 m 안의 원래 구경 자리
function sights(k,n,x=310,z=-47){
 const f=live(k);if(!f)return null
 const L=(f.p.look||[]).filter(q=>!q.off6&&f.nav.free(q[0],q[1],.26)).map(q=>[hypot(q[0]-x,q[1]-z),q]).filter(v=>v[0]>3).sort((a,b)=>a[0]-b[0]),out=[]
 for(const [,q]of L)if(out.every(p=>hypot(p[0]-q[0],p[1]-q[1])>1.3)){out.push(q);if(out.length===n)break}
 return out.length===n?out:null
}
const near=(k,x,z)=>{const n=live(k)?.nav;for(let r=0;r<1.6;r+=.1)for(let j=0;j<12;j++){const p=[x+r*sin(j*PI/6),z+r*cos(j*PI/6)];if(n.free(p[0],p[1],.26))return p}return [x,z]}

// G16. 다 타고 '삐' → 다들 천장을 봄 → 마지막 사람이 웃으며 내림 → 다음 칸을 탐
function full16(k){
 const sp=sights(k,3);if(!sp)return null
 const L=[],crowd=(a,b,n,id=0)=>{for(let i=0;i<n;i++)L.push(new Actor(928100+id+i,bodies[i],seat(1+floor(i/4),i%4),a-2).till(6,E).till(8.4,E,'up').till(b,E).end())}
 crowd(-1.5,14,12)
 const hold=[near(k,X(287.75),-52.2),near(k,X(287.8),-53.65),near(k,X(288.6),-52.95)],goal=[[X(285.7),-52.15],[X(285.7),-53.75],[X(285.86),DZ]]
 for(let i=0;i<3;i++){
  const a=new Actor(928140+i,['guest_07','guest_09','guest_16'][i],[X(285.3-.3*i),DZ+[-.35,.4,0][i],E],-74)
  a.till(-69.4+i*1.1,E).path([a.p.slice(0,2),SILL,OUT]).go(k,sp[i].slice(0,2))
  const back=walk(k,sp[i].slice(0,2),hold[i]),l=line(back).at(-1)/1.2
  a.till(max(a.t+3,-7+i*.8-l),sp[i][2],'browse').path(back).till(1.9+i*1.15,-E)
  a.path([a.p.slice(0,2),[X(286.75),DZ+[.12,-.12,0][i]],goal[i]])
  if(i<2)a.till(6,E).till(8.4,E,'up').till(14,E)
  else {
   a.till(6,E).till(7.8,E,'up').till(9.2,E,'laugh').path([a.p.slice(0,2),[X(286.9),DZ],[X(287.95),DZ]],1.05,{act:'laughWalk'})
   a.stay(2.6,-E,'sorry').till(20,-E).till(21.6,-E,'call',{x:X(286.45),y:1.19,z:DZ+.751}).till(38.4,-E,'phone').path([a.p.slice(0,2),[X(286.75),DZ],[X(285.4),DZ+.1]]).till(46,E)
  }
  L.push(a.end())
 }
 for(let i=0;i<2;i++)L.push(new Actor(928150+i,bodies[i+6],seat(3,i*3),32).till(46,E).end())
 return {L,sign:[6,11.5]}
}
// G17. 두 번 꽉 차서 고개를 젓고 보냄 → 세 번째에 앞사람 둘이 내려 자리를 내 줌 → 유모차가 탐
function pram17(k){
 const sp=sights(k,2),f=live(k);if(!sp)return null
 const L=[],esc=f.moves.filter(q=>q.out&&q.type==='escalator'&&/\.D$/.test(q.id)&&q.path).sort((a,b)=>hypot(a.out[0]-312,a.out[1]+50)-hypot(b.out[0]-312,b.out[1]+50))[0]
 const crowd=(id,a,b,n)=>{for(let i=0;i<n;i++)L.push(new Actor(id+i,bodies[(i+id)%13],seat(1+floor(i/4),i%4),a-2).till(b,E).end())}
 crowd(928200,-1.5,9,12);crowd(928220,21,31,12);crowd(928240,45,66,10)
 for(const [j,a,b]of[[0,-1.5,9],[1,21,31]])for(let i=0;i<4;i++)L.push(new Actor(928260+j*4+i,bodies[(i*3+j)%13],seat(0,i),a-2).till(b,E).end())
 // 유모차 가족: 이 칸으로 이 층에 내려 조금 둘러보고 돌아와 기다림
 const dadAt=near(k,X(288.35),-52.85),momAt=near(k,X(288.1),-51.75),q=sp[0]
 const dad=new Actor(928280,'guest_02',[X(285.05),DZ,E],-64).till(-60.4,E,'pram').path([[X(285.05),DZ],SILL,[X(287.6),DZ]],.95,{act:'pram'}).go(k,q.slice(0,2),.95,{act:'pram'})
 const mom=new Actor(928281,'guest_05',[X(285.2),DZ-.75,E],-64).till(-59.4,E).path([[X(285.2),DZ-.75],[X(286.6),DZ-.12],OUT],1.05).go(k,sp[1].slice(0,2),1.05)
 for(const [a,p,s,v]of[[dad,dadAt,q,.95],[mom,momAt,sp[1],1.05]]){
  const pr=a===dad?'pram':null,W=walk(k,s.slice(0,2),p),l=line(W).at(-1)/v
  a.till(max(a.t+3,-5-l),s[2],pr||'browse').path(W,v,pr?{act:pr}:undefined)
  a.till(2.2,-E,pr||'wait').till(6.6,-E,pr?'pramNo':'no').till(24,-E,pr||'wait').till(28.4,-E,pr?'pramNo':'no').till(47,-E,pr||'wait')
 }
 dad.till(53.6,-E,'pramThanks').path([dad.p.slice(0,2),[X(286.9),DZ],[X(285.55),DZ]],.9,{act:'pram'}).till(66,-E,'pram',{keep:1}).end()
 mom.till(54.4,-E,'thanks').path([mom.p.slice(0,2),[X(286.85),DZ+.2],[X(285.75),DZ+.95]],1.05).till(66,E).end()
 L.push(dad,mom)
 // 자리를 내 준 둘
 for(let i=0;i<2;i++){
  const a=new Actor(928290+i,['guest_08','guest_19'][i],seat(0,1+i),42).till(48+i*.9,E).path([seat(0,1+i).slice(0,2),SILL,[X(287.35),DZ-.75-.5*i]],1.15).stay(2.6,E-.5,'please')
  if(esc)a.go(k,esc.out.slice(0,2)).ride(esc,true)
  else a.go(k,sp[i].slice(0,2)).stay(20,sp[i][2],'browse')
  L.push(a.end())
 }
 return {L}
}
// G18. 층마다 문이 열리고, 아이가 까치발로 단추를 다 누름 → 불이 다 켜짐 → 어른 한숨. 2층부터 10층까지 한 층씩 올라감
const PANEL=[X(286.168),DZ+.738]
function kid18(){
 return {L:[
  new Actor(928300,'guest_22',[X(285.72),DZ+.72,E],-3.4).till(.5,E).till(1.5,E,'reach').till(7.4,E,'press').till(9.5,E+.2,'grin').end(),
  new Actor(928301,'guest_03',[X(285.35),DZ+.1,E],-3.4).till(3.4,E-.35,'lookKid').till(6.2,E-.35,'sigh').till(9.5,E-.35,'stopKid').end(),
  new Actor(928302,'guest_14',[X(284.75),DZ-.75,E],-3.4).till(4.2,E).till(7,E-.35,'watch').till(9.5,E).end(),
  new Actor(928303,'guest_13',[X(284.45),DZ+.55,E],-3.4).till(5,E).till(9.5,E,'cross').end()
 ],lamp:t=>t<1.5?1:min(6,1+floor((t-1.5)/1.12)+1)}
}
// 하루 장면표: 칸 하나로 G18 한 바퀴 → G16 한 층 → G17 한 층을 돌아가며
let plan=null
function cabs(A){
 const day=floor(((A.now??A.minute)-240)/1440)
 if(plan?.day===day)return plan
 const rows=[]
 for(let m=662,n=day*2;m<1080;n++){
  LV.forEach((k,i)=>rows.push({id:18,k,t:m+.6+i*3.75,make:kid18,from:-3.4,to:9.5,stops:[[0,8]]}));m+=35
  for(const [id,make,lead,tail,stops]of[[16,full16,74,46,[[-70,9],[0,12.6],[36,9]]],[17,pram17,64,100,[[-60.5,10],[0,8],[22,8],[46,17]]]]){
   rows.push({id,k:LV[(n*4+(id===17?3:0)+72)%9],t:m+lead*MIN,make,from:-lead,to:tail,stops});m+=(lead+66)*MIN+1
  }
 }
 return plan={day,rows}
}
// 칸은 아래에서 올라와 서고(사람도 같이), 문을 닫으면 위로 감. 위로 가는 칸은 원래 안 그림
const RISE=3.2,sink=(t,a)=>t>=a-.15?0:-4.4*(1-ease((t-a+RISE)/(RISE-.15)))
const secs=(r,m)=>(m-r.t)/MIN
// 칸의 문과 높이. 참이면 이 장면이 칸을 맡음
B.cab=(car,id,k,h,A)=>{
 if(id!==CAR||!LV.includes(k)||!A)return false
 const m=A.minute;if(m<655||m>1200||G.Audit38?.run)return false
 for(const r of cabs(A).rows){
  const t=secs(r,m);if(t<r.stops[0][0]-3||t>r.stops.at(-1)[0]+r.stops.at(-1)[1]+1)continue
  if(r.k!==k)continue
  for(const [a,L]of r.stops)if(t>=a-RISE&&t<=a+L+.3){car.h=h+sink(t,a);car.open=ease((t-a)/DOOR)*ease((a+L-t)/DOOR);car.light35=t>=a-.4;car.label35=k;car.direction35=1;return true}
  car.h=h+4;car.open=0;car.light35=false;return true
 }
 return false
}

// ── G22 계단 내기 ─────────────────────────────────────────
const FL=['1F','2F','3F','4F','5F','6F','7F','8F','9F','10F']
const port=(f,out,up,x)=>f.moves.filter(q=>q.type==='escalator'&&q.path&&(out?q.out:q.into)&&(out?up?/\.U$/.test(q.id):/\.D$/.test(q.id):up?q.path[0][2]<0:q.path[0][2]>0)).sort((a,b)=>abs(a.path.at(-1)[0]-x)-abs(b.path.at(-1)[0]-x))[0]
const stand=(k,q,side,ahead=1.5)=>{const [x,z,a]=q.into;return near(k,x+ahead*sin(a)+side*cos(a),z+ahead*cos(a)-side*sin(a))}
const BET=[928400,928401],T1=44 // 갈라선 뒤 44초에 에스컬레이터가 위층에 닿음, 계단은 그 뒤 9초
function betGo(k){ // 아래층: 올라와서 → "내가 더 빨라" → 하나는 계단, 하나는 에스컬레이터
 const f=live(k),inn=port(f,false,true,277),up=port(f,true,true,277),to=FL[FL.indexOf(k)+1],st=G.Audit38?.stairway?.(k,to)
 if(!inn||!up||!st)return null
 const L=[]
 for(let i=0;i<2;i++){
  const p=stand(k,inn,i?-.42:.42,1.5+.1*i),q=stand(k,inn,i?.42:-.42,1.5),y=atan2(q[0]-p[0],q[1]-p[1])
  const lead=line(inn.path).at(-1)/.427*.62+i*2.6 // 타고 올라오는 데 걸리는 시간(어림)
  const a=new Actor(BET[i],i?'guest_16':'guest_12',[0,0,0],-lead-6);a.ride(inn,false);a.path([a.p.slice(0,2),p],1)
  const shift=-1.5-a.t+i*.9;a.from+=shift;a.t+=shift;for(const s of a.S){s.a+=shift;s.b+=shift}for(const l of a.lock)l[1]+=shift
  a.till(3.2,y,i?'boast':'wait').till(6.4,y,i?'pointUp':'laugh').till(7.4,y,'ready')
  if(i){a.go(k,[st.door[0],st.door[1]+1.1],2.3,{act:'run'}).path([a.p.slice(0,2),st.door],2,{act:'run',door:1});stairs(a,st,k,true)}
  else a.go(k,up.out.slice(0,2),1.35).ride(up,true,1.2)
  L.push(a.end())
 }
 return {L}
}
function stairs(a,st,k,up){ // 계단에서 이 층에 속한 토막만(다른 층 토막은 안 그림)
 const P=[];for(let i=0;i<=160;i++){const q=st.read(i/160);const base=q.k===k?q.lift:q.lift+(up?4.5:-4.5);if(up?q.k===k||base<2.6:q.k===k||base>-2.6)P.push([q.x,q.z,q.k===k?q.lift:null])}
 const R=P.filter(p=>p[2]!=null).filter((p,i,L)=>!i||hypot(p[0]-L[i-1][0],p[1]-L[i-1][1])>.02)
 if(R.length>2)a.path(R,1.05,{act:'climb',door:1});return a
}
function betCome(k){ // 위층: 에스컬레이터가 먼저 내려 기다리고, 계단이 헐떡이며 나옴
 const f=live(k),inn=port(f,false,true,277),up=port(f,true,true,277),fr=FL[FL.indexOf(k)-1],st=G.Audit38?.stairway?.(fr,k)
 if(!inn||!st)return null
 const shift=(a,to)=>{const d=to-a.t;a.from+=d;a.t+=d;for(const s of a.S){s.a+=d;s.b+=d}for(const l of a.lock||[])l[1]+=d;return a}
 const p=stand(k,inn,.45,1.7),q=stand(k,inn,-.45,1.7),sy=atan2(st.door[0]-p[0],st.door[1]-p[1]),y=atan2(q[0]-p[0],q[1]-p[1])
 const a=new Actor(BET[0],'guest_12',[0,0,0],0).ride(inn,false);shift(a,T1);a.path([a.p.slice(0,2),p],1.1).stay(3.4,sy,'cheer').till(T1+11,sy,'cross')
 const b=new Actor(BET[1],'guest_16',[0,0,0],0);stairs(b,st,k,false);if(!b.S.length)return null
 b.p=[...st.door,0,0];b.path([st.door,[st.door[0],st.door[1]+1.1]],1.6,{act:'run',door:1}).go(k,q,1.7,{act:'run'});shift(b,T1+12)
 a.till(T1+17,y,'laugh').till(T1+21,y,'pat');b.till(T1+18.5,y+PI,'pant').till(T1+21,y+PI,'laugh')
 if(up)for(const [i,v]of[a,b].entries())v.till(T1+21.5+i*3,v.p[2]).go(k,up.out.slice(0,2),1.1).ride(up,true)
 return {L:[a.end(),b.end()]}
}
// ── G39 흩어졌다 모이기: 6층에서 갈라져 엄마는 3층 옷, 아빠는 9층 가전, 아이는 6층 장난감 → 아빠만 늦음 ──
const FAM=[[928500,'guest_04'],[928501,'guest_03'],[928502,'guest_23']],BACK=[340,276,284]
const shiftTo=(a,to)=>{const d=to-a.t;a.from+=d;a.t+=d;for(const s of a.S){s.a+=d;s.b+=d}for(const l of a.lock||[])l[1]+=d;return a}
function famHome(k){
 const f=live(k),inn=port(f,false,true,323),up=port(f,true,true,323),down=port(f,true,false,323),fromUp=port(f,false,false,323),toys=sights(k,3,322,-20)
 if(!inn||!up||!down||!fromUp||!toys)return null
 const c=stand(k,inn,0,2.6),[X,Z]=c,ring=[0,1,2].map(i=>near(k,X+.62*sin(i*2.094),Z+.62*cos(i*2.094))),yaw=p=>atan2(X-p[0],Z-p[1]),L=[]
 for(let i=0;i<3;i++){
  const a=new Actor(FAM[i][0],FAM[i][1],[0,0,0],0).ride(inn,false).path([[inn.into[0],inn.into[1]],ring[i]],1);shiftTo(a,-2+i*2.4)
  a.till(6.5,yaw(ring[i]),['wait','wait','hop'][i]).till(11,yaw(ring[i]),['nod','watch','nod'][i]).till(14,yaw(ring[i]),['pointUp','pointDown','hop'][i]).till(15+i*.7,yaw(ring[i]),'wave')
  if(i===0){a.go(k,up.out.slice(0,2)).ride(up,true);L.push(a.end())}
  if(i===1){a.go(k,down.out.slice(0,2)).ride(down,true);L.push(a.end())}
  if(i===2){
   const back=walk(k,toys[2].slice(0,2),ring[2]),t=BACK[2]-line(back).at(-1)/1.1
   a.go(k,toys[0].slice(0,2),1.1).till(100,toys[0][2],'browse').go(k,toys[1].slice(0,2),1.1).till(190,toys[1][2],'browse').go(k,toys[2].slice(0,2),1.1).till(t-4,toys[2][2],'browse').till(t,toys[2][2],'toy').path(back,1.1,{act:'toyWalk'})
   a.till(318,yaw(ring[2]),'toy').till(330,yaw(ring[2]),'toyHop').till(352,yaw(ring[2]),'toy')
   a.go(k,down.out.slice(0,2),1.05,{act:'toyWalk'}).ride(down,true);L.push(a.end())
  }
 }
 // 엄마는 3층에서 먼저, 아빠는 9층에서 늦게 뛰어옴
 const mom=new Actor(FAM[1][0]+10,FAM[1][1],[0,0,0],0).ride(inn,false).path([[inn.into[0],inn.into[1]],ring[1]],1.1);shiftTo(mom,BACK[1])
 mom.till(290,yaw(ring[1])).till(300,yaw(ring[1]),'watch').till(312,yaw(ring[1]),'lookFar').till(338,yaw(ring[1]),'watch').till(346,yaw(ring[1]),'cross').till(353.5,yaw(ring[1]),'laugh').go(k,down.out.slice(0,2),1.1).ride(down,true)
 const dad=new Actor(FAM[0][0]+10,FAM[0][1],[0,0,0],0).ride(fromUp,false);dad.go(k,ring[0],2,{act:'run'});shiftTo(dad,BACK[0])
 dad.till(347,yaw(ring[0]),'sorry').till(355,yaw(ring[0]),'laugh').go(k,down.out.slice(0,2),1.1).ride(down,true)
 L.push(mom.end(),dad.end())
 return {L}
}
const famAway=(i,up)=>k=>{ // 엄마 3층(위에서 내려와 옷을 봄) · 아빠 9층(아래에서 올라와 가전을 봄)
 const f=live(k),inn=port(f,false,up,323),out=port(f,true,!up,323),see=sights(k,2,322,-20);if(!inn||!out||!see)return null
 const a=new Actor(FAM[i][0],FAM[i][1],[0,0,0],0).ride(inn,false);shiftTo(a,86)
 a.go(k,see[0].slice(0,2)).till(i?126:150,see[0][2],i?'hold':'browse').go(k,see[1].slice(0,2)).till(i?165:238,see[1][2],i?'browse':'absorbed')
 if(!i)a.till(241,see[1][2],'late').go(k,out.out.slice(0,2),2,{act:'run'}).ride(out,true,1.3)
 else a.go(k,out.out.slice(0,2)).ride(out,true)
 return {L:[a.end()]}
}
const fixed=[]
for(let i=1;i<9;i++)for(const d of[0,250]){const t=676+((i*53)%240)+d;fixed.push({id:22,k:FL[i],t,make:betGo,from:-40,to:110},{id:22,k:FL[i+1],t,make:betCome,from:0,to:170})}
for(const t of[690,850,1010])fixed.push({id:39,k:'6F',t,make:famHome,from:-40,to:420},{id:39,k:'3F',t,make:famAway(1,false),from:60,to:260},{id:39,k:'9F',t,make:famAway(0,true),from:40,to:330})

// ── 층 보기에 얹기 ────────────────────────────────────────
const made=new Map(),ghosts=new Map();let made4=null
function troupe(r,k){ // 층 자료(길)가 있어야 만듦. 한 번 만들면 그 층을 보는 동안 그대로
 const nav=live(k)?.nav;if(!nav)return null
 if(made4!==nav){made.clear();made4=nav}
 const id=r.id+k+r.t;if(!made.has(id))made.set(id,r.make(k));return made.get(id)
}
const doors=new Map()
function door(C,k,x,z,v){
 const same=d=>typeof d.setOpen==='function'&&[hypot(d.x-x,(d.z??d.y)-z),hypot(260+d.x-x,18-d.y-z),hypot(d.X-x,d.Z-z)].some(v=>v<.7)
 const d=C?.doors?.find(same)||C?.unit21?.doors?.find(same);if(!d||d.kind==='open')return
 if(!doors.has(d))doors.set(d,{base:d.open||0,v:0});const s=doors.get(d);s.v=max(s.v,v);s.at=k
}
const lock={ride6:{out:true}},locked=new Set()
const old=B.crew
B.now41=[]
B.crew=(k,m,list,A,C)=>{
 old?.(k,m,list,A)
 const f=live(k),now=new Set(),ports=new Set();B.now41.length=0
 if(f&&m>=640&&m<1215&&FL.includes(k)&&!G.Audit38?.run){
  for(const r of [...cabs(A).rows,...fixed]){
   const t=secs(r,m);if(r.k!==k)continue
   if(r.stops&&t>r.stops[0][0]-14&&t<r.stops.at(-1)[0]+r.stops.at(-1)[1]+1)for(const q of f.moves)if(q.id===CAR)ports.add(q)
   if(t<r.from||t>r.to)continue
   const T=troupe(r,k);if(!T)continue
   for(const a of T.L){
    for(const [q,s]of a.lock||[])if(t>s-2.2&&t<s+3.4)ports.add(q)
    const p=a.at(t);if(!p)continue
    if(r.stops&&p.x>313.8&&p.x<316.9&&p.z<-51.1){const s=r.stops.find(([a,L])=>t>=a-RISE&&t<=a+L+.3);if(!s)continue;p.lift=sink(t,s[0])}
    const q={id:a.id,staff:false,body:a.body,act:'view',x:p.x,z:p.z,yaw:p.yaw,lift:p.lift||0,walk:p.walk,move362:true,path362:p.dist||0,speed362:p.v||0,tale41:p,t41:t,troupe41:T,rank41:r.id}
    if(p.act==='pant'||p.act==='sorry')q.salute38=p.act==='pant'?.9:.55*(ease(p.d/.5)*ease((2.2-p.d)/.5))
    if(p.o?.door)door(C,k,p.x,p.z<-49?-49.8:-47.6,1)
    list.push(q);B.now41.push([r.id,a.id,p.act||(p.walk?'걷기':'탐'),+p.x.toFixed(2),+p.z.toFixed(2)])
    if(abs(q.lift)<.4&&!(p.x>313.1&&p.x<316.9&&p.z<-51)){now.add(a.id);ghost(f.nav,q)}
   }
  }
 }
 for(const [id,g]of ghosts)if(!now.has(id)){g.nav.remove(g);ghosts.delete(id)}
 for(const q of ports)if(!q.rider){q.rider=lock;locked.add(q)}
 for(const q of locked)if(!ports.has(q)){if(q.rider===lock)q.rider=null;locked.delete(q)}
 for(const [d,s]of doors){const v=s.at===k?s.v:0,o=d.open||0,n=v>o?min(v,o+.09):max(s.base,o-.05);if(abs(n-o)>1e-4)d.setOpen(n);if(!v&&abs(n-s.base)<1e-4)doors.delete(d);s.v=0}
}
// 손님 엔진에 '여기 사람 있음'만 알림(영화관·중정 사람과 같은 방식)
function ghost(nav,q){
 let g=ghosts.get(q.id);if(g&&g.nav!==nav){g.nav.remove(g);g=null}
 if(!g){g={id:q.id,ghost:1,path6:1,still7:true,role:'ghost',tray:false,bin:-1,park:null,born:-1,stamp:0,master:{stamp:0},nav};ghosts.set(q.id,g)}
 g.px=g.x??q.x;g.py=g.y??q.z;g.x=q.x;g.y=q.z;g.a=q.yaw;g.way6=q.walk;nav.path6=true;nav.insert(g)
}

// ── 손과 물건 ────────────────────────────────────────────
const ink=0x26343f,metal=0xb3bfc4,mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),pin=v=>({at:v,weight:1,reach:.12})
const REST=[[-.20,.90,.13],[.20,.90,.13],[0,1.42,1.4]]
const S=(t,w,p=0)=>sin(t*w+p)
// 손 자리: 몸 앞 m(오른쪽 -x). [오른손, 왼손, 보는 곳, 숙임]
const POSE={
 up:t=>[,,[0,2.75,.42]],
 laugh:(t)=>[[-.17,1.60+.01*S(t,9),.10],,[.25*S(t,1.7),1.36,1],.05+.03*S(t,11)],
 laughWalk:t=>[[-.17,1.60,.10],,[0,1.36,1]],
 sorry:(t)=>[[-.03,1.16,.30],[.03,1.16,.30],[0,1.1,1]],
 thanks:(t)=>[[-.03,1.14,.30],[.03,1.14,.30],[0,1.2,1],.16*abs(S(t,1.1))],
 no:t=>[[-.17+.07*S(t,7),1.20,.40],,[.75*S(t,5),1.42,1]],
 please:t=>[[-.36,1.02+.02*S(t,3),.42],,[-.7,1.3,1],.12],
 browse:t=>[[-.10+.05*S(t,1.3),1.10+.08*S(t,.9),.44],,[0,1.12,.6],.05],
 hold:t=>[[-.17,1.28+.02*S(t,2),.36],[.17,1.28+.02*S(t,2),.36],[0,1.2,.5]],
 absorbed:t=>[[-.04,1.42,.17],[.05,1.10,.22],[.35*S(t,.35),1.35,1]],
 late:t=>[[.10,1.17,.27],[.05,1.14,.27],[0,1.12,.35],.06],
 phone:t=>[[-.07,1.22,.29],[.14,1.0,.2],[0,1.2,.36],.04],
 watch:t=>[[.0,1.17,.25],[.05,1.16,.28],[.02,1.13,.34],.05],
 cross:t=>[[.13,1.16,.21],[-.13,1.12,.23],[.25*S(t,1.1),1.40,1]],
 sigh:t=>[[-.03,1.57,.15],,[0,1.1,.6],.15],
 lookKid:t=>[,,[-.55,.95,.45],.05],
 stopKid:t=>[[-.36,1.05+.02*S(t,4),.36],,[-.55,.95,.45],.12],
 grin:t=>[,,[.6,1.6,.5]],
 boast:t=>[[-.06,1.18+.03*S(t,8),.18],,[0,1.42,1]],
 pointUp:t=>[[-.26,1.66+.03*S(t,7),.30],,[-.2,1.9,.9]],
 pointDown:t=>[[-.22,.88+.03*S(t,7),.42],,[-.1,.9,.9]],
 ready:t=>[[-.24,1.02,.24],[.24,1.02,.10],[0,1.4,1.2],.16],
 cheer:t=>[[-.21,1.86+.07*S(t,10),.13],[.21,1.86+.07*S(t,10),.13],[0,1.6,1]],
 pat:t=>[[-.10,1.36+.035*S(t,9),.44],,[0,1.32,1]],
 pant:t=>[[-.15,.69,.36],[.15,.69,.36],[0,.6,.9],.40+.03*S(t,7)],
 nod:t=>[,,[0,1.42-.18*max(0,S(t,5)),1]],
 hop:t=>[[-.19,1.5+.06*S(t,9),.18],[.19,1.5+.06*S(t,9),.18],[0,1.75,.9]],
 wave:t=>[[-.27+.07*S(t,9),1.72,.20],,[0,1.45,1]],
 lookFar:t=>[[-.10,1.58,.17],,[.9*S(t,.8),1.5,1]],
 toy:t=>[[-.12,1.02,.30],[.12,1.02,.30],[0,1.1,.5]],
 toyWalk:t=>[[-.12,1.02,.30],[.12,1.02,.30],[0,1.4,1]],
 toyHop:t=>[[-.13,1.45+.05*S(t,8),.30],[.13,1.45+.05*S(t,8),.30],[0,1.7,.8]],
 pram:()=>[[-.17,.95,.36],[.17,.95,.36],[0,1.3,1]],
 pramNo:t=>[[-.17+.08*S(t,7),1.22,.40],[.17,.95,.36],[.75*S(t,5),1.42,1]],
 pramThanks:t=>[[-.17,.95,.36],[.17,.95,.36],[0,1.2,1],.18*abs(S(t,1.1))]
}
// 유모차: 손잡이 0.36 m 앞, 차체는 그 앞. 아기 하나
function pram(g){
 const c=0x537973,z=.36
 for(const s of[-1,1]){
  for(const w of[.36,.86])g.tube(ink,s*.235,.1,z+w-.1,.1,.036,0,PI/2)
  g.bar(ink,[s*.215,.93,z],[s*.215,.42,z+.36],.013);g.bar(metal,[s*.215,.14,z+.26],[s*.215,.46,z+.62],.012);g.bar(metal,[s*.215,.42,z+.36],[s*.215,.12,z+.76],.012)
 }
 g.bar(ink,[-.225,.95,z],[.225,.95,z],.017);g.box(c,0,.42,z+.48,.38,.13,.5);g.box(c,0,.62,z+.27,.38,.36,.06,-.25)
 g.box(0x63878d,0,.84,z+.36,.40,.05,.32,.22);g.box(0x63878d,0,.76,z+.53,.40,.17,.03,.5)
 g.ball(0xefc9ae,0,.66,z+.40,.15,.16,.15);g.box(0xf3ead8,0,.53,z+.55,.29,.09,.34)
}
B.tale=(props,a,batch,j,q,h)=>{
 const M=G.Motions30,p=q.tale41,t=q.t41,T=q.troupe41;if(!M)return
 const base=[q.x,h+(q.lift||0),q.z],back=(x,y,z)=>{const u=x-q.x,w=z-q.z,c=cos(q.yaw),s=sin(q.yaw);return [u*c-w*s,y-(q.lift||0),u*s+w*c]}
 let act=p.act,P=POSE[act],k=a.stature||1,world=null,tip=0
 if(act==='press'||act==='reach'){ // 까치발로 단추를 아래부터 하나씩
  const n=act==='reach'?0:min(5,floor(p.d/1.12)),v=act==='reach'?ease(p.d/1):p.d/1.12-n
  const y0=1.036+.076*max(0,n-(act==='press'?1:0)),y1=1.036+.076*n,y=y0+(y1-y0)*ease(v*2.6),hit=.045*(1-ease(abs(v-.62)*6))
  tip=.05*ease((y-1.0)/.18);world=back(PANEL[0]-.012-.05+hit,y,PANEL[1]);P=()=>[world,[.16,.80,.12],back(PANEL[0],y,PANEL[1])]
 }
 if(act==='call')P=()=>[back(p.o.x+.05-.03*ease(1-abs(p.u-.5)*4),p.o.y,p.o.z),,back(p.o.x,p.o.y,p.o.z)]
 if(P){
  const [R,L,look,pitch=0]=P(t+(q.id%7)*.9),w=ease(p.d/.28)*ease(p.left/.28),s=world||act==='call'?1:k
  const hand=(v,r)=>pin(mix(r.map(x=>x*k),v?v.map(x=>x*(s===1?1:k)):r.map(x=>x*k),1))
  const o=M.sample('help30',M.info.help30.duration*.4,{stature:k,walk:true,seed37:q.id,adapt37:{pitch,yaw:0},targets:{R:hand(R,REST[0]),L:hand(L,REST[1]),look:(look||REST[2]).map(v=>v*(s===1?1:k))}})
  const hold=/^(toy|pram)/.test(act)?1:w
  M.write(batch,j,o,[base[0],base[1]+tip,base[2]],q.yaw,a,hold,!!q.walk||act==='pant'||act==='sorry')
 }
 if(/^pram/.test(act)){const g=G.Supply33.shapes();pram(g);props.add(g.list,base,q.yaw)}
 if(/^toy/.test(act)){const g=G.Supply33.shapes(),y=(act==='toyHop'?1.5+.05*S(t+(q.id%7)*.9,8):1.05)*k;g.box(0xd9574a,0,y,.32*k,.2,.17,.15);g.box(0xf6d36b,0,y,.32*k,.205,.03,.155);g.box(0xf6d36b,0,y,.32*k,.03,.175,.155);props.add(g.list,base,q.yaw)}
 if(act==='late'||act==='phone'){const g=G.Supply33.shapes();g.box(ink,-.06*k,1.25*k,.33*k,.072,.145,.01,-.5);props.add(g.list,base,q.yaw)}
 // 칸의 단추 불(원래 단추 자리)과 만원 경고등
 if(q.id===928300){const g=G.Supply33.shapes(),n=T.lamp(t);for(let i=0;i<n;i++)g.box(0xffb63d,PANEL[0]-.006,1.036+.076*i,PANEL[1],.012,.046,.066);props.add(g.list,[0,h,0],0)}
 if(q.id===928142&&T.sign&&t>T.sign[0]&&t<T.sign[1]&&(t*3.2)%1<.6){const g=G.Supply33.shapes();for(const x of[DX+.19,DX-.12])g.box(0xff4a38,x,2.06,DZ,.03,.12,.42);props.add(g.list,[0,h,0],0)}
}
B.tales41={cabs,fixed,secs,troupe}
})(globalThis)
