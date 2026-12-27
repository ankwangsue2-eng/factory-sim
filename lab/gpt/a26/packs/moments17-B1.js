/* AN'S B1 | kw/gpt41 fc2c7b58 | original row numbers from 지하1층_상호작용.md
 * Distances in m, hand paths in cm (Motions30). Model inputs already ship with a26.
 * Never replace the supply33 rows, existing chair owners or shopping state. */
;(function(G){
'use strict'
const key='B1',all=G.MOMENTS17_DATA||=(Object.create(null))
const data=all[key]||={key,rows:[],models:{}}
if(data.b1v41)return
const {abs,sin,cos,min,max,hypot,atan2,PI}=Math
const plan={
 S:{
  map:[[286.48,-51.15,0,0,3222,287.34,-51.15,-1.571],[313.52,-51.15,0,0,3228,312.66,-51.15,1.571]],
  lift:[[287.15,-50.155,0,0],[287.15,-53.705,0,0],[271.35,-11.78,0,0],[271.35,-15.78,0,0],[271.35,-26.58,0,0],[292.52,17.35,0,0],[286.45,6.82,0,0],[312.85,-48.595,0,0],[312.85,-52.145,0,0],[328.65,-10.22,0,0],[328.65,-14.22,0,0],[328.65,-25.02,0,0],[305.92,17.35,0,0],[313.55,8.38,0,0]],
  cold:[[293.03,-38.7,0,0,142,292.69,-38.7,1.571],[294.57,-38.7,0,0,143,294.91,-38.7,-1.571],[293.03,-37.5,0,0,144,292.69,-37.5,1.571],[294.57,-37.5,0,0,145,294.91,-37.5,-1.571],[293.03,-36.3,0,0,146,292.69,-36.3,1.571],[294.57,-36.3,0,0,147,294.91,-36.3,-1.571],[293.03,-35.1,0,0,148,292.69,-35.1,1.571],[294.57,-35.1,0,0,149,294.91,-35.1,-1.571],[293.03,-31.9,0,0,150,292.69,-31.9,1.571],[294.57,-31.9,0,0,151,294.91,-31.9,-1.571]],
  meal:[[283.7,-2.883,0,0],[285.5,-2.883,0,0],[288.5,-2.883,0,0],[291.5,-2.883,0,0],[294.5,-2.883,0,0],[296.3,-2.883,0,0],[304.9,-2.883,0,0],[307.9,-2.883,0,0],[310.9,-2.883,0,0],[312.7,-2.883,0,0],[315.7,-2.883,0,0],[284.3,0.017,0,0],[287.3,0.017,0,0],[289.1,0.017,0,0],[292.1,0.017,0,0],[295.1,0.017,0,0],[303.7,0.017,0,0],[305.5,0.017,0,0],[308.5,0.017,0,0],[311.5,0.017,0,0],[314.5,0.017,0,0],[316.3,0.017,0,0],[284.9,2.917,0,0],[287.9,2.917,0,0],[290.9,2.917,0,0],[292.7,2.917,0,0],[295.7,2.917,0,0],[304.3,2.917,0,0],[307.3,2.917,0,0],[309.1,2.917,0,0],[312.1,2.917,0,0],[315.1,2.917,0,0],[307.3,5.817,0,0],[309.1,5.817,0,0],[308.5,8.717,0,0],[284.3,12.317,0,0],[307.3,12.317,0,0],[309.1,12.317,0,0],[312.1,12.317,0,0],[315.1,12.317,0,0],[305.06,22.28,0,0],[307.24,24.92,0,0],[300.3,-2.883,0,0],[299.7,0.017,0,0],[299.1,2.917,0,0],[300.9,2.917,0,0],[300.3,12.317,0,0],[287.9,12.317,0,0],[290.9,12.317,0,0],[292.7,12.317,0,0],[295.7,12.317,0,0],[304.3,12.317,0,0]],
  pair:[[286.48,-45.36,0,0],[285.788,-46.109,0,0],[301.32,5.88,0,0],[302.067,5.185,0,0],[278.36,-29.68,0,0],[277.9,-30.59,0,0],[271.36,-19.88,0,0],[270.34,-19.856,0,0],[298.24,-13.72,0,0],[297.428,-13.103,0,0],[292.92,15.12,0,0],[293.839,14.677,0,0],[284.24,-13.72,0,0],[283.259,-14.001,0,0],[317.56,15.12,0,0],[318.551,14.879,0,0],[276.96,-11.2,0,0],[277.132,-12.205,0,0],[320.64,-37.52,0,0],[321.137,-38.411,0,0],[286.48,-45.36,0,0],[304.68,-28.28,0,0],[317.56,15.12,0,0],[308.04,-24.92,0,0],[295.72,-35.84,0,0],[273.04,-45.64,0,0],[317,-46.76,0,0],[285.64,-28,0,0],[315.04,10.08,0,0],[287.32,-56,0,0],[321.2,5.6,0,0],[281.16,-8.96,0,0],[276.4,-7.84,0,0],[296.28,-23.24,0,0]],
  deli:[[325.18,-33.027,0,0,2740,325.18,-32.717,3.142],[301.342,24.16,0,0,2773,301.032,24.16,1.571]],
  coffee:[[317.792,21.72,0,0,2758,317.482,21.72,1.571]],
  stalls:[[286.09,-10.808,0,0],[288.691,-10.808,0,0],[292.99,-10.808,0,0],[296.041,-10.808,0,0],[285.86,-5.792,0,0],[288.961,-5.792,0,0],[293.36,-5.792,0,0],[296.161,-5.792,0,0],[303.69,-10.808,0,0],[307.541,-10.808,0,0],[311.39,-10.808,0,0],[313.991,-10.808,0,0],[303.91,-5.792,0,0],[306.811,-5.792,0,0],[311.36,-5.792,0,0],[314.111,-5.792,0,0]],
  clean:[[286.48,-45.36,0,0],[278.36,-29.68,0,0],[298.24,-13.72,0,0],[292.92,15.12,0,0],[292.36,-12.88,0,0],[317.56,15.12,0,0],[276.96,-11.2,0,0],[320.64,-37.52,0,0],[317.56,-27.16,0,0],[286.48,-41.72,0,0],[295.72,-35.84,0,0],[322.88,-40.6,0,0],[294.6,-45.08,0,0],[274.16,-13.16,0,0],[319.8,-13.72,0,0],[317,-46.76,0,0],[299.92,-17.08,0,0],[303,16.52,0,0],[316.72,-4.76,0,0],[306.92,17.36,0,0],[315.04,10.08,0,0],[300.48,-4.48,0,0],[287.6,15.96,0,0],[294.32,5.88,0,0],[308.88,-7.84,0,0],[321.2,5.6,0,0],[318.68,9.24,0,0],[300.76,-31.64,0,0],[303.56,10.36,0,0],[282,10.08,0,0],[276.4,-7.84,0,0],[304.68,-33.6,0,0],[301.88,-25.2,0,0],[285.08,-17.64,0,0],[323.72,-8.4,0,0]],
  taste:[[322.88,10.16,0,0,1,322.88,9.8,0],[308.32,-46.4,0,0,3,308.32,-46.76,0]],
  wine:[[329.678,-5.35,0,0,292,329.678,-5.01,3.142],[328.678,-5.35,0,0,293,328.678,-5.01,3.142],[327.678,-5.35,0,0,294,327.678,-5.01,3.142],[326.678,-5.35,0,0,295,326.678,-5.01,3.142],[325.678,-5.35,0,0,296,325.678,-5.01,3.142],[324.678,-5.35,0,0,297,324.678,-5.01,3.142],[324.15,-4.014,0,0,301,324.49,-4.014,-1.571]],
  pack:[[284.48,-16.36,0,0,56,284.48,-15.99,3.142],[315.52,-16.36,0,0,57,315.52,-15.99,3.142],[286.48,-16.36,0,0,58,286.48,-15.99,3.142],[313.52,-16.36,0,0,59,313.52,-15.99,3.142],[288.48,-16.36,0,0,60,288.48,-15.99,3.142]],
  bread:[[321.049,20.005,0,0,2761,321.389,20.005,-1.571],[321.049,21.014,0,0,2762,321.389,21.014,-1.571],[323.201,20.147,0,0,2763,322.968,19.899,0.755]],
  fruit:[[283.13,-39.9,0,0,80,282.79,-39.9,1.571],[284.67,-39.9,0,0,81,285.01,-39.9,-1.571],[283.13,-38.7,0,0,82,282.79,-38.7,1.571],[284.67,-38.7,0,0,83,285.01,-38.7,-1.571],[283.13,-37.5,0,0,84,282.79,-37.5,1.571],[284.67,-37.5,0,0,85,285.01,-37.5,-1.571],[283.13,-36.3,0,0,86,282.79,-36.3,1.571],[284.67,-36.3,0,0,87,285.01,-36.3,-1.571],[283.13,-35.1,0,0,88,282.79,-35.1,1.571],[284.67,-35.1,0,0,89,285.01,-35.1,-1.571]],
  audit:[[283.313,-19.76,0,0,4,283.608,-19.76,-1.571],[287.413,-19.76,0,0,10,287.708,-19.76,-1.571],[289.463,-19.76,0,0,13,289.758,-19.76,-1.571],[293.563,-19.924,0,0,19,293.858,-19.924,-1.571],[295.613,-19.924,0,0,22,295.908,-19.924,-1.571],[299.713,-19.924,0,0,28,300.008,-19.924,-1.571],[303.813,-19.924,0,0,34,304.108,-19.924,-1.571],[305.863,-19.924,0,0,37,306.158,-19.924,-1.571],[309.963,-19.76,0,0,43,310.258,-19.76,-1.571],[312.013,-19.76,0,0,46,312.308,-19.76,-1.571],[316.313,-19.76,0,0,52,316.608,-19.76,-1.571]]
 },
 L:[[284.48,-15.99,3.142,-1,0],[315.52,-15.99,3.142,-1,0],[321.389,20.005,-1.571,-1,6],[321.389,21.014,-1.571,-1,6],[287.34,-51.15,-1.571,-1,0],[312.66,-51.15,1.571,-1,0]],
 pay:[["pay0",278.237,-41.4,-1.571],["pay1",278.237,-31.4,-1.571],["pay3",321.763,-41.4,1.571],["pay4",321.763,-31.4,1.571],["pay6",289.1,13.803,0],["pay7",309.6,13.803,0]],
 tanks:[[272.32,-43.365,1.8,0.87,1.25],[274.18,-43.365,1.8,0.87,1.25]]
}
const sites=plan.S,rows=[],registered=new WeakSet()
const itemNames=new Set()
function phonePose(a){
 return !!(a.sale7||a.grasp7||a.hand7||a.slide7||a.door7||a.host6||a.wc33||a.target||a.touch7||a.hands7||a.handOver||a.carry6?.some(h=>!h.off&&['cup','hand','phone','forearm','umbrella'].includes(h.how)))
}
function seat(a) {
 if(!(a.sit4>=.88)||a.chair==null||a.chair<0||a.goal||a.pull4||a.exitChair>=0)return false
 const q=a.slot?.q
 return !!q&&q[3]===a.chair&&hypot(q[0]-a.rx,q[1]-a.ry)<.23
}
const wrap=a=>atan2(sin(a),cos(a))
function safe(a,point,row,peer,live){
 if(!a.f||!isFinite(a.rx+a.ry+a.ra)||a.goal||a.ride6||a.cart7||a.pram6||a.wave6||a.seat9||a.blend6?.busy)return false
 if(row.seated){
  if(!seat(a))return false
 }else if(a.sit4>.035||a.chair>=0||a.pull4||a.exitChair>=0)return false
 const role=a.role,st=a.state,n=a.f.nav,k=a.stature||1
 if(!n||!n.line||!n.near||!n.free||k<.82||k>1.18)return false
 if(/^(?:at_|xSale|xTake|xReturn|pay|collect|giveBack|act|gate|clean|order|return|transfer|outside|load|queue|slide|push|serve|pickup|bag|bring|fetch)/.test(st))return false
 if(phonePose(a)||a.tray&&!row.seated||a.act7||a.basket7||a.hands7||a.held||a.touch7||a.together6||a.trolley)return false
 if(row.spot==='lift'&&a.slot?.type!=='elevator')return false
 if(row.job&&row.job!==role)return false
 if(row.kind&&row.kind!==a.kind6)return false
 if(row.only&& !row.only.includes(st))return false
 if(row.cash&&(!a.station||String(a.station.id)!==String(point[4])||a.station.order||a.station.fifo?.length||a.station.approach||a.away7||a.station.shut))return false
 if(row.local&&hypot(a.rx-point[5],a.ry-point[6])>row.local)return false
 if(row.local&&abs(wrap(point[7]-a.ra))>.66)return false
 if(peer){
  if(peer.goal||peer.pram6||peer.cart7||peer.pull4||peer.seat9||peer.sit4>.03||peer.chair>=0||peer.exitChair>=0||phonePose(peer)||peer.tray||peer.basket7)return false
  const r=hypot(a.rx-peer.rx,a.ry-peer.ry)
  if(r<.7||r>(row.close||1.25)||!n.line(a.rx,a.ry,peer.rx,peer.ry,.10,-1))return false
  if(row.family&&(!a.party29||peer.party29!==a.party29)&&(!a.pair||peer.pair!==a.pair))return false
 }
 if(row.spot==='pair'&&peer&&(abs(wrap(atan2(peer.rx-a.rx,peer.ry-a.ry)-a.ra))>.64||abs(wrap(atan2(a.rx-peer.rx,a.ry-peer.ry)-peer.ra))>.64))return false
 if(!row.seated&&!n.free(a.rx,a.ry,.19,-1))return false
 const yaw=peer?atan2(peer.rx-a.rx,peer.ry-a.ry):row.local?point[7]:a.ra
 const w=row.width||.21,dist=row.depth||.31
 if(!peer&&!row.local&&hypot(point[0]-a.rx,point[1]-a.ry)>.18&&row.spot!=='fire'&&row.spot!=='clean'&&row.spot!=='stalls'&&row.spot!=='lift'&&row.spot!=='meal')return false
 // No position changes. Test the swept palm and the width of the prop against
 // the same occupied grid as the walking model, on every displayed frame.
 const sn=sin(yaw),cs=cos(yaw)
 for(const u of [-w,0,w]){
  const x=a.rx+sn*dist+cs*u,z=a.ry+cs*dist-sn*u
  if(!row.seated&&!n.line(a.rx,a.ry,x,z,.045,-1))return false
  const hit=n.near(x,z,a,.31)
  if(hit&&hit!==peer&&hit.master!==a)return false
 }
 if(row.seated&&!seat(a))return false
 return true
}
// Only small props are converted, on their first use. The stock mesh decoder
// expects signed tenths of a millimetre about the actual palm socket.
function model(name){
 const q=name.split('@'),lib=[G.Props27,G.Props28,G.Props29].find(p=>p?.info?.[q[0]])
 const o=lib.build(q[0],{lod:0,filled:true,full:true,inside:true,wrapped:true})
 const pivot=(q[1]==='L'?o.grip_L:o.grip_R)||[0,0,0]
 let nv=0,ni=0
 for(const p of o.parts){nv+=p.position.length/3;ni+=p.index.length}
 const bytes=new Uint8Array(9*nv+2*ni),view=new DataView(bytes.buffer)
 let v=0,j=9*nv
 for(const p of o.parts){
  const P=p.position,C=p.color,step=C.length===P.length?3:4
  for(const t of p.index){view.setUint16(j,v+t,true);j+=2}
  for(let i=0;i<P.length/3;i++,v++)for(let a=0;a<3;a++){
   view.setInt16(v*9+a*2,Math.round((P[i*3+a]-pivot[a])*1e4),true)
   bytes[v*9+6+a]=Math.round(255*Math.sqrt(min(1,max(.001,C[i*step+a]??.57))))
  }
 }
 let encoded=''
 for(let i=0;i<bytes.length;i+=4096)encoded+=String.fromCharCode(...bytes.subarray(i,i+4096))
 return [nv,btoa(encoded)]
}
function prop(id){
 const name='b1/'+id
 if(!itemNames.has(name)){
  itemNames.add(name)
  Object.defineProperty(data.models,name,{configurable:true,get(){
   const val=model(id)
   Object.defineProperty(data.models,name,{value:val,configurable:true})
   return val
  }})
 }
 return name
}
function action(rank,spot,clip,what,peer,config){
 const {R,L,other,seconds=4.2,high,tools,items=[],turn,priority=1,...rest}=config
 const stage={native:true,seconds,priority,items:items.map(([id,...a])=>[prop(id),...a])}
 if(R){stage.R=R;stage.L=L}
 if(tools){stage.tools=true;stage.prop=tools}
 if(high)stage.high=high
 if(turn)stage.turn=turn
 if(peer){stage.partner=peer;stage.other=other}
 rows.push({rank,spot,title:what,clips:[clip],prop:stage.items[0]?.[0]||'',style:'flow',
  points:sites[spot],mode:(config.job?'E':'G')+(config.seated?'S':'')+(peer?'P':''),r:.62,
  stage,...rest,okB1:safe})
}
const C={job:'cash',cash:true,local:.14,only:['ready'],depth:.226,width:.19}
const V={local:.16,only:['view','look','waitPair'],depth:.225,width:.19}
const hand=[[-19,98,15],[-17,104,24],[-15,108,27],[-20,99,18]]
const rest=[[17,97,13],[17,98,15],[18,99,13]]
const tap=[[-16,99,16],[-11,115,24],[-4,121,31],[-10,117,27],[-5,121,31],[-16,99,16]]
const read=[[11,98,17],[6,109,25],[6,115,29],[5,113,27],[11,98,17]]


// 11–30. Photos, bowing, questions, tastings and checkout run in sim/serve26.
action(11,'map','help30','층 안내판을 보고 목적지 가리키기','',{
 local:.38,r:1.88,depth:.44,width:.22,only:['look','view','waitPair','partyWalk'],seconds:3.6,
 R:[[-15,102,19],[-14,122,31],[-3,128,43],[8,129,41],[-2,127,43],[-15,102,19]],L:rest})
action(12,'lift','holdOpen30','승강기에서 내리는 사람에게 차례 양보','',{
 r:1.65,depth:.29,width:.32,only:['liftWait'],seconds:2.8,
 R:[[-19,101,11],[-27,111,22],[-36,117,23],[-35,117,23],[-20,102,12]],L:rest})
// The loan counter (395) and rental/return path are owned by Audit38.04.
action(14,'audit','tablet30','유휴 계산대에서 앞줄 보충 내역을 태블릿으로 확인','',{
 ...C,seconds:3.6,tools:'tablet'})
action(21,'cold','shelf30','낮은 냉장 섬에서 두 팩을 번갈아 골라 보기','',{
 ...V,local:.22,seconds:3.8,R:[[-17,109,19],[-14,111,32],[-10,106,39],[-15,119,26],[-16,109,35],[-19,104,16]],
 L:[[17,98,14],[15,110,26],[14,112,32],[11,107,38],[14,115,28],[17,98,12]]})
action(28,'meal','help30','실제 의자에 앉아 자리 맡고 일행 부르기','',{
 seated:true,only:['sit','menu','billWait','waitPair'],r:1.72,seconds:3.2,high:'wave',
 R:[[-17,109,18],[-18,135,26],[-27,152,24],[-14,154,25],[-28,150,25],[-18,119,21]],L:[[15,105,24],[16,105,24]]})


// In public pair scenes each partner keeps their own reservation.
const receive={clip:'exchange30',R:hand,L:[[18,99,18],[10,109,26],[-5,106,49],[-6,106,48],[15,99,23]]}
action(32,'pair','exchange30','일행이 쇼핑백을 대신 받아 들기','손님',{
 r:.45,seconds:4.6,close:1.048,family:true,other:receive,
 R:[[-19,93,15],[-14,106,25],[-6,106,49],[-7,105,49],[-15,101,28],[-18,92,14]],L:rest,
 items:[['pickupBag','transfer',.74]]})
action(36,'deli','pack30','반찬 통을 정돈하고 뚜껑을 눌러 건네기','',{
 ...C,seconds:4.2,R:[[-15,110,14],[-11,113,24],[-9,112,28],[-6,111,33],[-12,111,26],[-16,103,16]],
 L:[[14,111,16],[10,117,23],[0,118,27],[9,110,33],[11,110,25],[13,97,16]],items:[['deliBox','R',.92]]})
action(38,'stalls','help30','팝업에서 받은 꼬치를 서서 한입 먹기','',{
 only:['view','waitPair','look'],seconds:4,r:2.45,depth:.35,
 R:[[-17,104,22],[-11,120,25],[-7,128,21],[-6,129,20],[-13,113,23],[-17,101,19]],L:read,
 items:[['skewer','R',.78,-.83]]})
action(40,'clean','mop30','미화 담당자가 멈춘 자리에서 밀대로 바닥 닦기','',{
 job:'patrol',kind:'미화',only:['view','idle'],r:4.2,depth:.93,width:.46,seconds:4.2,tools:'mop'})
// #42 runs in sim.touchTick as lowShelf.
action(43,'wine','tablet30','와인 라벨을 돌려 읽고 직원 쪽에 보여 주기','',{
 ...V,seconds:5,items:[['wineBottle','R',.88,-.08]],
 R:[[-15,112,23],[-12,119,25],[-8,119,29],[-10,117,31],[-16,118,24],[-16,108,19]],L:read,turn:[[0],[0],[6],[-8],[0]]})
action(44,'taste','exchange30','와인·차 시음 잔을 받아 맛본 뒤 돌려주기','손님',{
 job:'host',only:['ready'],local:.12,close:.9,seconds:6.3,
 R:[[-16,108,17],[-11,108,29],[-6,108,39],[-12,107,30],[-12,107,31],[-6,108,39],[-14,108,21]],
 L:rest,items:[['wineGlass','transfer',.78]],
 other:{clip:'help30',R:hand,L:[[12,99,15],[11,109,30],[6,108,39],[8,123,22],[6,128,18],[10,118,24],[6,108,39],[12,100,17]]}})
action(46,'pack','pack30','포장대에서 장본 물건 나누어 담기','',{
 ...V,seconds:4.7,items:[['fruitBag','L',.74]],
 R:[[-17,103,18],[-19,105,34],[-8,120,27],[3,118,24],[-18,104,32],[-3,119,26],[-15,108,17]],
 L:[[16,115,22],[11,117,25],[10,118,24],[9,114,24],[10,116,23],[10,116,24],[18,115,17]]})
action(47,'coffee','offer30','밀결에서 커피 잔을 받고 뚜껑을 얹어 내기','',{
 ...C,seconds:4.4,items:[['steelCup','R',.82]],
 R:[[-16,110,16],[-17,111,24],[-11,110,25],[-5,111,35],[-11,110,24],[-15,103,17]],
 L:[[17,108,17],[12,119,24],[-5,119,25],[6,115,33],[10,110,22],[17,100,13]]})
action(56,'bread','shelf30','밀결에서 쟁반을 받쳐 집게로 빵 고르기','',{
 ...V,seconds:5,items:[['tongs','R',.85,.36],['breadTray@L','L',.71,0,PI/2]],
 R:[[-16,115,16],[-13,124,24],[-10,126,27],[-6,119,21],[3,116,17],[-12,118,15]],
 L:[[19,103,13],[18,105,13],[18,107,14],[18,106,13],[18,106,13],[18,101,12]]})
action(60,'fruit','pack30','과일을 살펴 비닐 봉지에 두 번 나눠 담기','',{
 ...V,seconds:5.4,items:[['fruitBag','L',.74]],
 R:[[-16,103,16],[-15,106,36],[-7,118,29],[2,117,25],[-15,108,35],[-5,119,27],[3,117,24],[-18,106,14]],
 L:[[17,110,16],[15,112,23],[11,113,23],[10,113,23],[13,113,23],[12,113,23],[10,113,23],[15,110,17]]})

// #45. Inside water volumes 2720/2721. One indexed buffer, two fish per tank.
// The two depth bands and the aerator column are disjoint. Use the floor clock.
function tankLife(T,scene,batch,ground){
 if(!G.Props27?.info?.flounder||!G.Props27?.info?.rockfish||!scene||!batch)return
 const update=batch.update,dispose=batch.dispose
 let fish
 function create(){
  const src=[],col=[],ix=[],units=[]
  const shapes=['flounder','rockfish'].map((kind)=>G.Props27.build(kind,{lod:0}).parts)
  for(const [x,z,w,d,h] of plan.tanks){
   for(let l=0;l<2;l++){
    const start=src.length
    for(const q of shapes[l]){
     const off=src.length/3
     for(const i of q.index)ix.push(off+i)
     const C=q.color,b=C.length===q.position.length?3:4
     for(let i=0;i<q.position.length;i++){
      src.push(q.position[i]);col.push(C[((i/3)|0)*b+i%3]??.42)
     }
    }
    const end=src.length,box=new T.Box3().setFromArray(src.slice(start,end))
    const center=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3())
    const along=span.x>span.z,scale=min(.34/max(span.x,span.z),.125/span.y)
    for(let j=start;j<end;j+=3){
     const X=(src[j]-center.x)*scale,Z=(src[j+2]-center.z)*scale
     src[j]=along?X:Z;src[j+1]=(src[j+1]-center.y)*scale;src[j+2]=along?Z:-X
    }
    units.push({start,end,x,z,y:ground+(l?1.039:.773),l})
   }
   for(let j=0;j<9;j++){
    const start=src.length,k=start/3,r=.007+.002*(j%3)
    for(let a=0;a<3;a++)for(const t of [-r,r]){
     src.push(a===0?t:0,a===1?t:0,a===2?t:0);col.push(.63,.96,1)
    }
    for(const b of [k+2,k+3])for(const [l,r] of [[0,4],[4,1],[1,5],[5,0]])ix.push(b,k+l,k+r)
    units.push({start,end:src.length,x:x-.738,z:z+.06,y:ground+.647,j})
   }
  }
  const g=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(src,3).setUsage(T.DynamicDrawUsage)
  g.setIndex(ix);g.setAttribute('position',attr);g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),mesh=new T.Mesh(g,mat)
  mesh.name='B1 · 물비늘 2720/2721'
  const a=plan.tanks[0],b=plan.tanks[1]
  g.boundingSphere=new T.Sphere(new T.Vector3((a[0]+b[0])*.5,ground+.93,a[1]),2.1)
  scene.add(mesh)
  let prev
  return {tri:ix.length/3,dispose(){scene.remove(mesh);g.dispose();mat.dispose()},tick(t){
   if(t===prev)return
   prev=t
   const dst=attr.array
   for(const u of units){
    let {start,end,x,y,z,l,j}=u,cs=1,sn=0,sway=0
    if(j!=null){y+=.536*((t*.39+j*.417)%1);x+=sin(j*21+t*4)*.018;z+=cos(j*11+t*2)*.02}
    else{
     const v=t*(l?.73:.48)+x*1.73+2*l,dx=-.474*sin(v),dz=.156*cos(v),s=hypot(dx,dz)
     x+=.474*cos(v);y+=.036*sin(2*v);z+=.156*sin(v);cs=dx/s;sn=dz/s;sway=.016*sin(13*v)
    }
    for(let j=start;j<end;j+=3){
     const r=src[j],w=src[j+2]+sway*(r/.17)**2
     dst[j]=x+cs*r-sn*w;dst[j+1]=y+src[j+1];dst[j+2]=z+sn*r+cs*w
    }
   }
   attr.needsUpdate=true
  }}
 }
 batch.update=function(list,hi,t,mid){
  const info=update.call(this,list,hi,t,mid)
  fish??=create()
  fish.tick(t);info.triangles+=fish.tri;info.calls++
  return info
 }
 batch.dispose=function(){fish?.dispose();batch.update=update;batch.dispose=dispose;return dispose?.call(this)}
}

// Only add approach slots. The existing engine still owns navigation, checkout,
// reach chains, chair occupancy, contact with props and machine reservations.
for(const r of rows)if(!data.rows.some(c=>c.rank===r.rank))data.rows.push(r)
function install(F){
 if(!F||registered.has(F))return
 registered.add(F)
 for(const q of plan.L){
  if(F.look&&!F.look.some(v=>hypot(v[0]-q[0],v[1]-q[1])<.6))F.look.push(q.slice())
 }
 if(F.gear)for(const [name,x,z,a] of plan.pay){
  if(!F.gear.some(m=>m.kind==='pay'&&hypot(m.x-x,m.z-z)<.45))
   F.gear.push({kind:'pay',id:'B1-'+name,label:'주차 정산기',x,z,a,w:.48,d:.27,h:1.65})
 }
}
data.b1v41=true
data.mount=function(T,scene,batch,bodies,F,ground){
 install(F)
 tankLife(T,scene,batch,ground??G.PEOPLE_FLOOR?.B1?.ground??.022)
 return false
}
install(G.PEOPLE_FLOOR?.B1?.F)
})(window)
