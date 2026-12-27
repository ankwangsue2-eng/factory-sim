/* AN’S · a26. Korean local minutes. Closing belongs to the previous business
   date until 04:00. The same functions run in the browser and the audit. */
;(function(G){
'use strict'
const clamp=v=>Math.max(0,Math.min(1,v)),mod=t=>(t%1440+1440)%1440
// 건물 G10·12·52·57·59. A.minute is the only time input, including seeks.
// No resource load at floor entry. Reuse the existing faces of every lamp.
function buildingDay(){
 const smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const wave=(x,w=1)=>smooth(x/w)*smooth((2*w-x)/w)
 const power={value:new Float32Array(17).fill(1)}
 function light(f,m){
  const open=570+2*(f-1),end=1290+2*(17-f)
  const dim=1-.25*smooth((m-1200)/3)
  const house=smooth((m-open)/1.7)*(1-smooth((m-end)/2))*dim
  // Late restaurants and the A/E lift lobby keep independent circuits.
  const late=f===11?1455:f===7?1320:f===16?1380:0
  const tail=late?.91*smooth((m-1198)/3)*(1-smooth((m-late)/4)):0
  return .105+.895*Math.max(house,tail)
 }
 function sync(m){
  let changed=false
  for(let i=0;i<17;i++){
   const v=Math.round(light(i+1,m)*32)/32
   if(power.value[i]!==v){power.value[i]=v;changed=true}
  }
  if(changed)api.repaint?.()
 }
 // Use the surveyed grade changes (6/6/5/4.5/4.5/4.5 m, then 4.2 m).
 // Constant subscripts also work on ES 2 hardware.
 function lamps(sh,levels,code){
  const test=levels.slice(1,17).map((y,i)=>'if(y<'+y.toFixed(3)+')return bldL['+i+'];').join('')
  sh.uniforms.bldL=power
  sh.vertexShader='varying float bldV;uniform float bldL[17];float bldLevel(float y){'+test+'return bldL[16];}\n'+
   sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbldV=bldLevel(position.y);')
  sh.fragmentShader='varying float bldV;\n'+sh.fragmentShader.replace('#include <output_fragment>',code+'\n#include <output_fragment>')
 }
 // G12. Two lines beside D2 / D3. Enter from inside the vestibule one by
 // one, outermost position first. Return in reverse order through the same door.
 function front(m){
  const out=[]
  if(m<606||m>=647)return out
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const arrive=606+1.9*i,leave=638+1.9*(2-i),t=Math.min(m-arrive,leave-m)
   if(t<0)continue
   const z=33.3+(2-i)*1.32,d=Math.min(z-26,t*3.86)
   const f=smooth((d-4.65)/2.6),u=d+26
   const v=Math.min(1,Math.max(0,(d-4.65)/2.6))
   const turn=Math.atan2(side*1.28*6*v*(1-v)/2.6,1)
   const returning=m>leave-4
   const face=-side*1.13
   const e=smooth((t-(z-26)/3.86)/.6)
   const from=turn+(returning?-side*Math.PI:0)
   const delay=(2-i)*.15+(side===1?.06:0)
   const bow=.57*wave(m-612-delay,.8)+wave(m-630-delay,.68)
   out.push({id:927000+(side+1)*3+i,staff:true,body:'brand',act:'farewell',bld:true,
    x:300+side*(3.4+1.28*f),z:u,lift:.29,walk:u<z-1e-5,yaw:from+(face-from)*e,
    salute38:bow})
  }
  return out
 }
 function door(m,x,z){
  if(!api.atFront(m))return 0
  let v=0
  for(const p of api.front(m))if(Math.abs(p.x-x)<1.14)v=Math.max(v,clamp((2.75-Math.abs(p.z-z))/1.62))
  return v
 }
 function notice(m){
  if(m>=629&&m<630)return '정문 개방까지 '+Math.ceil((630-m)*60)+'초'
  if(m>=630&&m<631.5)return '어서 오세요. 정문을 열었습니다.'
  if(m>=902&&m<910)return "보호자 안내  ·  노란 모자를 쓴 어린이와 1층 안내데스크에서 기다리고 있습니다."
  if(m>=1190&&m<1200)return '♫  마감 안내  ·  매장 영업은 오후 8시까지입니다.'
  return ''
 }
 const api={sync,lamps,front,door,notice,light,power,smooth,wave}
 return api
}
if(!/[?&]momBLD=0(?:&|$)/.test(G.location?.search||''))G.MomBLD=buildingDay()

// G44. Use the D3 vestibule, then the open strip east of the plaza tree.
// Different departures at the same door, last arrival returns first.
if(G.MomBLD){
 const B=G.MomBLD,greeters=B.front,{smooth,wave}=B
 // G52. A small share of unaccompanied shoppers hurry during the local
 // last call. Keep the route, collision solver and stride controller intact.
 // Never carry an override across a change of task, time or floor.
 B.lastCall=(v,f,active,m)=>{
  const pending=v.tempoBLD
  if(pending?.size){
   for(const [a,q] of pending)if(a.speed===q.fast)a.speed=q.base
   pending.clear()
  }
  if(m<1190||m>=1210||!f.key.endsWith('F')||f.p.upper?.staffOnly)return
  for(const a of active){
   if(a.f!==f||a.role!=='guest'||a.state!=='stroll'||!a.goal||a.id%13!==0)continue
   if(a.s||a.fam6||a.pram6||a.group29||a.party||a.pair||a.party29||a.master||a.sit4>.02||a.ride6||a.wc33||a.wheel6||a.seat9||a.chair>=0||a.tray||a.cart7||a.speed7||a.hands7||a.target||a.hand7||a.sale7||a.owned38||a.moment17)continue
   if(!(a.speed>=.92&&a.speed<=1.29))continue
   const fast=Math.min(1.32,a.speed*(1+.08*smooth((m-1190)/2)*smooth((1210-m)/2)))
   ;(v.tempoBLD??=new Map()).set(a,{base:a.speed,fast})
   a.speed=fast
  }
 }

 B.atFront=m=>m>=606&&m<647||m>=850&&m<953
 B.front=m=>{
  if(m<850||m>=953)return greeters(m)
  const out=[]
  for(let i=0;i<3;i++){
   const t=m-850-i*3.2,back=952-i*8.2-m
   if(Math.min(t,back)<0)continue
   const along=i?18.83:21.7,x=[302.6,301.97,303.23][i]
   const d=Math.min(along,.58*Math.min(t,back)),v=clamp((d-5)/11)
   const yaw=Math.atan2((x-303.4)*6*v*(1-v)/11,1)
   const arrived=smooth((t-along/.58)/2.3),returning=smooth(1-(back-along/.58)/2.3)
   const turn=i?(i===1?.17:-.17):Math.PI
   const facing=yaw+turn*arrived+(Math.PI-turn)*returning
   out.push({id:927010+i,staff:false,act:'view',body:['guest_03','guest_02','guest_05'][i],
    x:303.4+(x-303.4)*smooth(v),z:26+d,yaw:facing,lift:.29,walk:d<along-1e-5,
    salute38:.75*wave(m-900-i*.38,2.3),cameraBLD:i===0})
  }
  return out
 }
 // G60. Renew bay 22 twice per 30-day simulation. Hide the work behind
 // the bay's own folding curtain. Keep the finished design after 04:00.
 B.windowAt=(now,m)=>{
  const cycle=Math.floor((now-240)/1440),day=(cycle%30+30)%30
  const work=day%15===0
  const cover=work?smooth((m-1520)/4)-smooth((m-1576)/4):0
  const motif=Number(((day+(m-1550)/1440+30)%30)<15)
  return {cover,motif,light:1-.66*(smooth((m-1460)/4)+1-smooth((m-500)/4))+.84*cover}
 }
 B.display=()=>G.Day33?B.windowAt(G.Day33.now,G.Day33.minute):null

 // G8 아침 조회 · G9 에스컬레이터 켜기 · G61 순찰하다 마네킹에 깜짝.
 // 사람과 자리는 시간표(Night36) 그대로, 걷는 길은 층 사람 길(Audit38.crewPath)로만 냄. 1분 = 4 m(걸음 1.2 m/s, '보통' 빠르기).
 // 정한 시각 밖에서는 첫 줄에서 바로 끝남. 안 연 층은 길 자료가 없어 원래 시간표대로 둠.
 const ways=new Map(),teams=new Map(),PACE=4
 const navOf=k=>G.People6?.live?.sim?.frames?.[k]?.nav
 function way(id,k,a,b){
  let p=ways.get(id)
  if(p===undefined){
   const pts=navOf(k)&&G.Audit38?.crewPath?.(k,a,b)
   if(pts==null)return null
   p=pts?{pts,L:pts.reduce((n,q,i)=>i?n+Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1]):0,0)}:false
   ways.set(id,p)
  }
  return p||null
 }
 function along(w,d){
  const P=w.pts;d=Math.max(0,Math.min(w.L,d))
  for(let i=1;i<P.length;i++){
   const [x,z]=P[i-1],[X,Z]=P[i],l=Math.hypot(X-x,Z-z)
   if(d<=l&&l>1e-6||i===P.length-1){const u=l?Math.min(1,d/l):1;return [x+(X-x)*u,z+(Z-z)*u,Math.atan2(X-x,Z-z)]}
   d-=l
  }
 }
 const turn=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(u)
 // 가서(길 w) → at 부터 till 까지 머묾 → 돌아옴. 도는 데 0.35분(약 1초).
 function trip(w,yaw,m,at,till,v=PACE){
  const go=w.L/v
  if(m<at){const q=along(w,w.L-(at-m)*v);return {x:q[0],z:q[1],yaw:q[2],walk:m>at-go,home:m<=at-go}}
  if(m<till){const q=along(w,w.L);return {x:q[0],z:q[1],yaw:turn(turn(q[2],yaw,(m-at)/.35),q[2]+PI,(m-till+.35)/.35),walk:false,u:(m-at)/(till-at)}}
  const q=along(w,w.L-(m-till)*v);return {x:q[0],z:q[1],yaw:q[2]+PI,walk:m<till+go,home:m>=till+go}
 }
 const PI=Math.PI
 const FREE=new Set(['근무','진열','가격','시식']) // 하던 진열·가격표 일을 두고 모였다가 제자리로 돌아감
 function team(k,N,n){
  let T=teams.get(k);if(T!==undefined)return T
  T=null;teams.set(k,null)
  const post=(N.frame(567)[k]||[]).filter(q=>FREE.has(q.c)&&!q.owned&&!q.walk&&q.body!=='security')
  const end=new Map((N.frame(599)[k]||[]).map(q=>[q.id,q]))
  const L=post.filter(q=>{const e=end.get(q.id);return e&&FREE.has(e.c)&&Math.hypot(e.x-q.x,e.z-q.z)<.05})
  // 둥글게 설 빈 자리: 서는 자리와 가운데가 다 비고 막힌 것이 없는 곳 가운데, 모일 사람(가까운 넷)의 걸음이 가장 적은 곳
  const ring=(x,z,c)=>{const o=[];for(let j=0;j<c;j++){const t=2*PI*j/c,p=[x+1.05*Math.sin(t),z+1.05*Math.cos(t),t+PI];if(!n.free(p[0],p[1],.33,-1)||!n.line(x,z,p[0],p[1],.25,-1))return null;o.push(p)}return o}
  let best=null
  if(L.length>=3)for(let i=0;i<n.N;i+=5){
   const x=n.X[i],z=n.Y[i],near=L.map(q=>[Math.hypot(q.x-x,q.z-z),q]).sort((a,b)=>a[0]-b[0]).slice(0,5)
   const cost=near[0][0]+near[1][0]+near[2][0]*1.5
   if(best&&cost>=best.cost||!n.free(x,z,.6,-1)||!ring(x,z,3)||!ring(x,z,4))continue
   if(post.some(q=>Math.hypot(q.x-x,q.z-z)<1.75))continue
   best={cost,x,z,near:near.map(v=>v[1])}
  }
  if(!best)return null
  // 13분(52 m) 안에 걸어올 수 있는 사람만
  const come=best.near.filter(q=>{const w=way('조회전'+k+q.id,k,[q.x,q.z],[best.x,best.z]);return w&&w.L<52}).slice(0,5)
  const left=come.length>=3&&(ring(best.x,best.z,come.length)||come.pop()&&ring(best.x,best.z,come.length)),mates=[]
  if(left)for(const q of come){
   left.sort((a,b)=>Math.hypot(a[0]-q.x,a[1]-q.z)-Math.hypot(b[0]-q.x,b[1]-q.z))
   const p=left.shift(),w=p&&way('조회'+k+q.id,k,[q.x,q.z],p)
   if(w)mates.push([q.id,w,p[2],mates.length])
  }
  if(mates.length>=3)T={x:best.x,z:best.z,n:mates.length,by:new Map(mates.map(v=>[v[0],v]))}
  teams.set(k,T);return T
 }
 // 층 보기의 시간표 사람 목록을 다듬음
 B.crew=(k,m,list,A)=>{
  if(m>=567&&m<600){
   const N=A.night36,n=N&&k!=='14F'&&k!=='15F'&&navOf(k)
   const T=n&&team(k,N,n)
   if(T)for(const q of list){
    const v=T.by.get(q.staffId?q.id:-1)
    if(!v||!FREE.has(q.c))continue
    const p=trip(v[1],v[2],m,582,590.4)
    if(p.home)continue
    q.c='근무';q.night36=null
    q.x=p.x;q.z=p.z;q.yaw=p.yaw;q.walk=p.walk
    if(p.u!=null){
     const f=.33*smooth((p.u-.70)/.05)*smooth((.95-p.u)/.05) // 손 모을 때 한 발 안으로
     q.x+=f*Math.sin(v[2]);q.z+=f*Math.cos(v[2]);q.sceneBLD='meet';q.uBLD=p.u;q.mateBLD=v[3]
     q.salute38=2.1*(wave(p.u-.42,.06)+wave(p.u-.55,.06));if(p.u>.40&&p.u<.68)q.act='farewell' // 두 번 허리 굽혀 인사(약 30도)
    }
   }
  }
  if(m>=608&&m<632){
   const e=A.night36?.F[k]?.esc,ev=A.data.floors[k]?.ev,E=A.data.floors[k]?.esc
   if(!e||!ev?.length||!E?.length||!navOf(k))return
   // 여는 줄(벨벳 줄)이 아직 걸려 있으므로 줄 바깥 0.75 m 에 섬. 에스컬레이터 쪽을 봄
   const g=E.reduce((a,b)=>Math.hypot(b[0]-e[0],b[1]-e[1])<Math.hypot(a[0]-e[0],a[1]-e[1])?b:a),out=g[2]?1:-1
   const side=Math.sign(e[0]-g[0])||1,x=[.3,-.3,.55,-.55,0].find(d=>navOf(k).free(g[0]+d*side,g[1]+out*.75,.25,-1))
   if(x==null)return
   const p=[g[0]+x*side,g[1]+out*.75,out>0?PI:0]
   const from=ev.reduce((a,b)=>Math.hypot(b[0]-p[0],b[1]-p[1])<Math.hypot(a[0]-p[0],a[1]-p[1])?b:a)
   const w=way('켜기'+k,k,[from[0],from[1]],p);if(!w)return
   const q=trip(w,p[2],m,618.4,623.6)
   if(!q.home)list.push({id:927200+parseInt(k),staff:true,body:'tech',act:'work',x:q.x,z:q.z,yaw:q.yaw,walk:q.walk,sceneBLD:q.u==null?null:'esc',uBLD:q.u,poleBLD:p})
  }
 }
 // G43 저녁(17:00~19:30) 손님 물결. 위층은 볼일이 끝난 손님이 2초에 한 명꼴로 더 나서고 내려가는 에스컬레이터를 먼저 고름,
 // 지하 1층은 내려오는 에스컬레이터로 들어옴. 길·줄·탈 자리는 원래 규칙(todo·load·port)이 그대로 함.
 let flowAt=-1,flowOn=false,portBLD=null
 B.flow=m=>{
  const S=G.People6?.live?.sim,k=G.People6?.live?.key,on=m>=1020&&m<1170
  if(!S||!on&&!flowOn)return
  if(on&&!portBLD&&G.Audit38?.port){
   const old=portBLD=G.Audit38.port
   G.Audit38.port=(a,list,f)=>{
    const d=flowOn&&f.key==='B1'&&a.id%3?list.filter(q=>q.type==='escalator'&&/\.U$/.test(q.id)):[]
    return old(a,d.length?d:list,f)
   }
  }
  if(on===flowOn&&S.clock-flowAt>=0&&S.clock-flowAt<2)return
  flowOn=on;flowAt=S.clock
  for(const f of Object.values(S.frames))if(!/^B/.test(f.key))for(const q of f.moves||[]){
   if(q.type!=='escalator'||!q.out||!/\.D$/.test(q.id))continue
   const d=on?-2:0;q.load=(q.load||0)+d-(q.flowBLD||0);q.flowBLD=d
  }
  const f=S.frames[k]
  if(!on||!f||!/^([2-9]|10)F$/.test(k)||f.p.upper?.staffOnly)return
  for(const a of S.active){
   if(a.f!==f||a.role!=='guest'||a.state!=='stroll'||!a.goal||!(a.todo>0)||(a.id+Math.floor(S.clock/2))%7)continue
   if(a.s||a.fam6||a.pram6||a.group29||a.party||a.pair||a.party29||a.master||a.ride6||a.wc33||a.wheel6||a.wheel36||a.seat9||a.chair>=0||a.tray||a.cart7||a.basket7||a.hand7||a.sale7||a.owned38||a.moment17||a.errand36)continue
   a.todo=0;break
  }
 }
 // G61. 4층 자정 순찰 한 번(24:03~24:37)은 에스컬레이터 앞을 도는 대신 동쪽 마네킹까지 갔다 옴(편도 69 m, 1.4 m/s).
 // 시간표 자료(walk362)의 그 구간 안에서 떠나고 돌아오므로 앞뒤 순찰·승강기 시각은 그대로. 손전등 불빛도 이 자리를 따라감
 B.round=q=>{
  const F=G.Night36Data?.[q.k],now=q.phase36,s0=now-q.age362/60,s1=now+q.remaining362/60
  if(!F?.model||s0<1400||s1>1550||!navOf(q.k))return
  const w=way('순찰'+q.k,q.k,F.patrol[0],F.model),v=w&&2*w.L/(s1-s0-4.7)
  if(!w||v>4.9)return
  const p=trip(w,F.model[2],now,s0+w.L/v+.05,s1-w.L/v-.05,v)
  q.x=p.x;q.z=p.z;q.yaw=p.yaw;q.walk=p.walk;q.c='순찰';q.tag=null;q.speed362=p.walk?1.4:0
  if(p.u!=null){q.sceneBLD='scare';q.uBLD=p.u}
 }
 // G43 저녁(17:00~19:30) 손님 물결. 위층은 볼일이 끝난 손님이 2초에 한 명꼴로 더 나서고 내려가는 에스컬레이터를 먼저 고름,
 // 지하 1층은 내려오는 에스컬레이터로 들어옴. 길·줄·탈 자리는 원래 규칙(todo·load·port)이 그대로 함.
 let flowAt=-1,flowOn=false,portBLD=null
 B.flow=m=>{
  const S=G.People6?.live?.sim,k=G.People6?.live?.key,on=m>=1020&&m<1170
  if(!S||!on&&!flowOn)return
  if(on&&!portBLD&&G.Audit38?.port){
   const old=portBLD=G.Audit38.port
   G.Audit38.port=(a,list,f)=>{
    const d=flowOn&&f.key==='B1'&&a.id%3?list.filter(q=>q.type==='escalator'&&/\.U$/.test(q.id)):[]
    return old(a,d.length?d:list,f)
   }
  }
  if(on===flowOn&&S.clock-flowAt>=0&&S.clock-flowAt<2)return
  flowOn=on;flowAt=S.clock
  for(const f of Object.values(S.frames))if(!/^B/.test(f.key))for(const q of f.moves||[]){
   if(q.type!=='escalator'||!q.out||!/\.D$/.test(q.id))continue
   const d=on?-2:0;q.load=(q.load||0)+d-(q.flowBLD||0);q.flowBLD=d
  }
  const f=S.frames[k]
  if(!on||!f||!/^([2-9]|10)F$/.test(k)||f.p.upper?.staffOnly)return
  for(const a of S.active){
   if(a.f!==f||a.role!=='guest'||a.state!=='stroll'||!a.goal||!(a.todo>0)||(a.id+Math.floor(S.clock/2))%7)continue
   if(a.s||a.fam6||a.pram6||a.group29||a.party||a.pair||a.party29||a.master||a.ride6||a.wc33||a.wheel6||a.wheel36||a.seat9||a.chair>=0||a.tray||a.cart7||a.basket7||a.hand7||a.sale7||a.owned38||a.moment17||a.errand36)continue
   a.todo=0;break
  }
 }
 // 4층 밤 순찰(58분)을 마네킹까지 다녀오는 길로 바꿈. 손전등 불빛도 같은 자리를 따라가게 시간표 쪽(C.frame)에서 부름
 B.round=(q,m)=>{
  const s=q.night36
  if(s?.c!=='순찰'||s.a<1270||s.b>1550)return q
  const k=s.k,F=G.Night36Data?.[k]
  if(!F?.model||!navOf(k))return q
  const w=way('순찰'+k,k,s.path[0],F.model)
  const at=s.a+3+(w?w.L/PACE:99),till=at+4.6
  if(!w||till+w.L/PACE>s.b)return q
  if(q.phase36<s.a+3)return q
  const p=trip(w,F.model[2],q.phase36,at,till)
  q.x=p.x;q.z=p.z;q.yaw=p.yaw;q.walk=p.walk;q.c='순찰';q.tag=null
  if(p.u!=null){q.sceneBLD='scare';q.uBLD=p.u}
  return q
 }
}

function parse(x){if(typeof x==='string'&&x.includes(':')){let [h,m]=x.split(':').map(Number);x=h*60+m}
 x=Number(x);if(!Number.isFinite(x))throw TypeError('시각');return x}
const civil=x=>{const m=mod(parse(x));return m<240?m+1440:m}
const hh=(m,late=false)=>[Math.floor((late?m:mod(m))/60),Math.floor(mod(m)%60)].map(n=>('0'+n).slice(-2)).join(':')
function create(data,{start=data.start,seed=1286}={}){
 const shops=Object.fromEntries(data.roster.map(s=>[s.id,s]))
 let elapsed=civil(start),rate=1,last=1500,journey=null,hold=false
 const staff=[]
 for(const [k,n] of Object.entries(data.staff))for(let i=0;i<n;i++){
  const id=staff.length+1,ids=data.floors[k].shops
  let shop=ids[i%ids.length]||null
  if(k==='1F')shop=i<4?'cinema':k
  if(k==='B1'&&i>=24)shop=k
  let job=/^B[2-5]/.test(k)?(k==='B2'?'valet':'parking'):shop==='cinema'?'cinema':(k==='7F'||k==='16F'||k==='B1'&&shop!=='B1')?i%2?'cook':'cinema':i===0?'clean':i===1?'office':'brand'
  const w=shops[shop]?.windows,open=w?.[0][0]||540,close=w?.at(-1)[2]||1200
  const tail=close>1230||/^B[2-5]/.test(k),early=job==='clean'||(job==='cook'&&i>=11)||k==='15F'||k==='14F'
  let arrive=Math.min(open-14,early?420+id*17%70:536+id*29%68),leave=close+25+id*41%49
  if(/^B[2345]$/.test(k))arrive=475+id%5
  else if(tail&&!early){arrive=Math.max(arrive,close-620);if(i<ids.length||k==='1F'&&i<2)arrive=open-40}
  if(early&&i>10)leave=980+id*41%90
  const meal=Math.max(arrive+60,690+(id%4)*26),dinner=1020+(id%3)*28
  staff.push({id,job,floor:k,shop,arrive,leave,meal,dinner,gate:id%6===3||id%2===0?'staffE':'staffW',mode:id%6===3?'car':'walk'})
 }
 function shopState(id,x=A.minute){
  const s=shops[id];if(!s)throw RangeError('영업장 '+id)
  const m=civil(x),w=s.windows.find(w=>m>=w[0]&&m<w[2]),next=s.windows.find(w=>m<w[0])
  const order=!!w&&m<w[1],end=s.windows.at(-1)[2],after=m-end
  const phase=w?order?'open':'last':next?m<s.windows[0][0]?'before':'break':'closed'
  const sign=({open:'영업 중',last:'주문 마감',before:'준비 중',break:'준비 중',closed:'영업 종료'})[phase]
  const action=w?m>=w[2]-7?'farewell':order?'serve':'turn':after>=0&&after<6?'chairs':after>=6&&after<24?'mop':phase==='break'?'prep':'off'
  return {id,phase,sign,open:!!w,order,lights:w?1:next&&next[0]-m<=10?.62:phase==='break'?.39:after>=0&&after<5?.25:.1,
    cover:w?0:next?clamp((next[0]-m)/6):clamp((after-14)/8),action,chair:next?clamp((next[0]-m)/12):clamp(after/5),window:w||null,next:next?.[0]??null}
 }
 function floor(k,x=A.minute){
  const m=civil(x),retail=m>=630&&m<1200,park=/^B[2345]$/.test(k),crew=k==='14F'||k==='15F'
  const d=data.floors[k],open=d.shops.filter(id=>shopState(id,m).open)
  // 20:00 뒤 손님이 다 나갈 때까지(20:35) 불·에스컬레이터·승강기를 켜 둠. 직원이 정리하는 21:00까지는 반만 켬
  const run=m>=620&&m<1235,dim=x=>Math.max(x,m>=1200&&m<1235?1:m>=1235&&m<1260||m>=540&&m<630?.6:0)
  const allowed=park?m>=485&&m<last:!crew&&open.length>0
  const zone=k==='1F'||k==='B1'?shops[k]:null
  return {allowed,open,retail,lights:park||crew?1:dim(zone?shopState(k,m).lights:Math.max(.1,...d.shops.map(id=>shopState(id,m).lights))),rope:!run&&(!!zone||k==='17F'||k==='13F'?!open.includes(k)&&!open.includes('course'):!crew&&!park&&!allowed),
   escalator:run,night:!retail,lift:run?'all':allowed?'A.고객 EV 1':'staff',nightDoor:!retail&&m>=485&&m<last}
 }
 function admit(id,x=A.minute,out=false){
  const m=civil(x),s=shops[id],q=shopState(id,m)
  const night=m<630||m>=1200
  const exempt=s.kind==='course'||s.kind==='show'
  // 13F ticket holders already inside can leave at night. No fresh 13F admission after retail closes.
  const yes=out?m<last:q.order&&!(exempt&&m>=1200)
  return {ok:yes,reason:yes?'통과':q.open?'접수 마감':q.sign,
   via:!yes?'return':night?'night':'main',gate:!yes?null:night?'N1':out?'D2':'D3',lift:!yes?null:night?'A.고객 EV 1':'all',escalator:yes&&!night}
 }
 function duty(a,x=A.minute){
  const m=civil(x),gap=last,garage=/^B[2-5]$/.test(a.floor)
  const until=garage?gap+5:a.leave
  if(m<a.arrive||m>=until)return null
  if(A.canteen35&&!garage)return A.canteen35.on(a.id,m)?'14F':a.floor
  return !garage&&((m>=a.meal&&m<a.meal+26)||(m>=a.dinner&&m<a.dinner+22))?'14F':a.floor
 }
 function state(x=A.minute){
  const m=civil(x),retail=m>=630&&m<1200,park=m>=485&&m<last
  return {text:hh(m),minute:m,retail,escalator:m>=620&&m<1235,nightDoor:park&&!retail,parking:park,valet:park,cleanup:m>=last||m<365,security:m>=last||m<420,sky:G.Season40?.sunlight(m)??(m<390||m>=1170?2:m<440||m>=1050?1:0),
  phase:m>=last?'야간 순찰':m>=1470?'마지막 출차':m>=1440?'심야 영화':m>=1320?'바 · 영화관':m>=1200?'야간 출입구':m>=1190?'폐점 안내':retail?'영업 중':m>=540?'영화관 개장':'영업 준비'}
 }
 const A={data,seed,easy:false,shops,staff,shop:shopState,floor,admit,state,duty,hh,
  get minute(){return civil(elapsed)},get now(){return elapsed},get journey(){return journey},get lastExit(){return last},
  set speed(n){if(n>=0&&n<=64)rate=n},get speed(){return rate},get paused(){return hold},set paused(x){hold=!!x},
  connect(v){journey=v;last=Math.max(1470,v.lastExit);return A},
  count(k,m=A.minute){return {guests:journey?.ledger(m).floors[k]||0,staff:staff.reduce((n,a)=>n+(duty(a,m)===k),0)}},
  seek(x){elapsed=civil(x);A.sync?.(true);return A},
  advance(dt){if(!hold&&Number.isFinite(dt)&&dt>0){const m=civil(elapsed),r=A.easy&&(m>=1188&&m<1235||m>=626&&m<640||globalThis.Home38&&(m>=600&&m<650||m>=1235&&m<1270||globalThis.Home38.slow?.(m)))?Math.min(rate,.125):rate;elapsed+=dt*1440*(A.easy&&globalThis.Home38?.lateShift?.(m)?Math.min(r,.078):A.easy&&globalThis.Home38?.movie&&m>=1340&&m<1550?Math.min(r,m<1470?.078:.05):r)/data.seconds;if(Math.abs(elapsed-Math.round(elapsed))<1e-8)elapsed=Math.round(elapsed);A.sync?.(false)}return A.minute}}
 return A
}
const core={create,civil,hh}
if(typeof module==='object'&&module.exports)module.exports=core
if(!G.document||new URLSearchParams(location.search).get('people')!=='1')return
const args=new URLSearchParams(location.search)
G.Day33Boot=async function(hooks){
 const load=async n=>{
  const f=n+'.json',url='packs/'+f+'?v='+G.packV26(f)
  if(G.Open45?.active)return G.Open45.json(n,url)
  const r=await fetch(url);if(!r.ok)throw Error(f+' '+r.status)
  return r.json()
 }
 const d=await load('day33'),A=G.Day33=create(d,{start:args.get('at')||d.start,seed:Number(args.get('seed'))||1286})
 if(G.Journey33)A.connect(G.Journey33.create(A,await load('journey33')))
 await Loader18.run('폐점·개점 근무',['night36-data','night36','night36Scene'])
 G.Night36?.prepare(A)
 if(args.get('back40')!=='0'&&G.Kitchen33Connect){
  await Loader18.run('입고와 마감',['back40'])
  G.Back40?.prepare(A)
 }
 const syncKitchen=G.Kitchen33Connect?.(A)
 G.Night36?.finish(A)
 G.Back40?.bind(A)
 if(G.ANS37?.on('night362')!==false)await Loader18.run('직원 이동·영화관·문화홀',['cinema6','walk362-data','yield362','walk362','reel362','stage362'])
 G.Walk362?.bind(A,{realtime:args.get('walk36')==='real'})
 const radio36=G.Night36Scene?.sound(A)
 G.supply33Active=!!syncKitchen
 const id36=G.Identity36?.prepare(A) /* identity36 */
 const view=await G.Day33Scene(A,hooks)
 if(id36)G.Identity36.boot(A)
 A.paint=view.paint;A.outside=view.outside;A.drop=view.drop
 let sky=-1
 A.sync=force=>{G.MomBLD?.sync(A.minute);G.MomBLD?.flow?.(A.minute);if(force)A.lift35?.resetLocal();syncKitchen?.();G.Audit36?.clock(0);radio36?.sync();let s=A.state();G.Cars26?.clock(s.minute,!!force);G.ANSSeason34?.atMinute(s.minute);G.ANS_WARDROBE?.world?.sync();if(G.CINEMA)G.CINEMA.minutes=s.minute;if(force||sky!==s.sky){sky=s.sky;hooks.sky(s.sky)}if(force)hooks.redraw()}
 A.sync(true)
 return A
}
})(globalThis)
