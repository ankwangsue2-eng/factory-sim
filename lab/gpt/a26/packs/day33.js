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
 const d=await load('day33'),A=G.Day33=create(d,{start:G.R6Health?.again?.minute??(args.get('at')||d.start),seed:Number(args.get('seed'))||1286})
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
 A.sync=force=>{G.MomBLD?.sync(A.minute);if(force)A.lift35?.resetLocal();syncKitchen?.();G.Audit36?.clock(0);radio36?.sync();let s=A.state();G.Cars26?.clock(s.minute,!!force);G.ANSSeason34?.atMinute(s.minute);G.ANS_WARDROBE?.world?.sync();if(G.CINEMA)G.CINEMA.minutes=s.minute;if(force||sky!==s.sky){sky=s.sky;hooks.sky(s.sky)}if(force)hooks.redraw()}
 A.sync(true)
 return A
}
})(globalThis)
