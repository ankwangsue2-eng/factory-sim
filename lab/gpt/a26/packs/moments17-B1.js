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
  gift:[[296.098,-49.495,0,0,402,296.408,-49.495,-1.571],[303.902,-50.475,0,0,434,303.592,-50.475,1.571],[298.658,24.14,0,0,2767,298.968,24.14,-1.571]],
  plant:[[288.854,-49.63,0,0,3220,288.854,-49.29,3.142],[288.854,-53.17,0,0,3221,288.854,-53.51,0],[311.146,-49.63,0,0,3226,311.146,-49.29,3.142],[311.146,-53.17,0,0,3227,311.146,-53.51,0],[280.78,-29.9,0,0,3552,281.12,-29.9,-1.571],[280.78,-28.2,0,0,3553,281.12,-28.2,-1.571]],
  fire:[[318.85,1.05,0,0,"ext",317.56,1.12,-1.88486],[305.373,-44.205,0,0,"ext",305.24,-45.64,-0.75462],[286.505,-55.397,0,0,"ext",287.32,-56,-0.16117],[287.955,18.649,0,0,"ext",287.6,15.96,2.22137],[281.049,-44.205,0,0,"ext",283.12,-45.64,-0.35921]],
  audit:[[283.313,-19.76,0,0,4,283.608,-19.76,-1.571],[287.413,-19.76,0,0,10,287.708,-19.76,-1.571],[289.463,-19.76,0,0,13,289.758,-19.76,-1.571],[293.563,-19.924,0,0,19,293.858,-19.924,-1.571],[295.613,-19.924,0,0,22,295.908,-19.924,-1.571],[299.713,-19.924,0,0,28,300.008,-19.924,-1.571],[303.813,-19.924,0,0,34,304.108,-19.924,-1.571],[305.863,-19.924,0,0,37,306.158,-19.924,-1.571],[309.963,-19.76,0,0,43,310.258,-19.76,-1.571],[312.013,-19.76,0,0,46,312.308,-19.76,-1.571],[316.313,-19.76,0,0,52,316.608,-19.76,-1.571]],
  wash:[[293.124,-64.705,0,0,"131hands",293.124,-65.077,0]],
  kettle:[[352.17,25.513,0,0,2792,352.17,25.885,3.1416]],
  vend:[[343.5,-19.077,0,0,1009,343.5,-18.705,3.1416]],
  desk:[[286.5,-66.703,0,0,555,286.5,-67.075,0]],
  mealLine:[[349.167,31.9,0,0,624,348.795,31.9,1.5708]],
  coldRack:[[310.813,-77.94,0,0,1955,311.185,-77.94,-1.5708]],
  sugar:[[296.98,28.058,0,0,1946,296.98,28.43,3.1416]],
  sort:[[345,-40.967,0,0,970,345,-40.595,3.1416]],
  washroom:[[373.805,-38.92,0,0,"149foldtable",373.433,-38.92,1.5708]],
  cubby:[[341.443,-30.84,0,0,1615,341.815,-30.84,-1.5708]],
  inspect:[[295.2,-66.567,0,0,583,295.2,-66.195,3.1416]],
  despatch:[[360.73,16.03,0,0,"144scan",361.102,16.03,-1.5708]],
  pick:[[360.843,-26.4,0,0,"140pick",361.215,-26.4,-1.5708]],
  bulk:[[344.314,-51.2,0,0,"138jack",343.992,-51.2,1.5708]],
  cooler:[[268.56,-3.185,0,0,2643,268.56,-3.645,0]],
  ladder:[[343.3,-58.11,0,0,2139,343.3,-58.5,0]]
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
 if(row.post||a.post41){
  return !!row.post&&a.role==='staff'&&a.post41===row.rank&&a.state==='duty'&&a.sit4===0&&
   !a.goal&&!a.target&&a.chair<0&&!a.carry6?.length&&hypot(a.rx-point[5],a.ry-point[6])<.012&&abs(wrap(a.ra-point[7]))<.02
 }
 if(!a.f||!isFinite(a.rx+a.ry+a.ra)||a.goal||a.ride6||a.cart7||a.pram6||a.wave6||a.seat9||a.blend6?.busy)return false
 if(row.seated){
  if(!seat(a))return false
 }else if(a.sit4>.035||a.chair>=0||a.pull4||a.exitChair>=0)return false
 const role=a.role,st=a.state,n=a.f.nav,k=a.stature||1
 if(!n||!n.line||!n.near||!n.free||k<.82||k>1.18)return false
 if(/^(?:at_|xSale|xTake|xReturn|pay|collect|giveBack|act|gate|clean|order|return|transfer|outside|load|queue|slide|push|serve|pickup|bag|bring|fetch)/.test(st))return false
 if(phonePose(a)||a.tray&&!row.seated||a.act7||a.basket7||a.hands7||a.held||a.touch7||a.together6||a.trolley)return false
 if(row.spot==='lift'&&a.slot?.type!=='elevator')return false
 if(a.seat65)return false
 if(row.job&&row.job!==role)return false
 if(row.kind&&row.kind!==a.kind6)return false
 if(row.only&& !row.only.includes(st))return false
 if(row.cash&&(!a.station||String(a.station.id)!==String(point[4])||a.station.order||a.station.fifo?.length||a.station.approach||a.away7||a.station.shut))return false
 if(row.local&&row.spot!=='map'&&row.spot!=='taste'){
  const d=(point[0]-a.rx)*sin(point[7])+(point[1]-a.ry)*cos(point[7])
  if(d<(row.cash ? .29 : .332)||d>.48)return false
 }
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
const V={local:.16,only:['view','look','waitPair','partyWalk'],depth:.225,width:.19}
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
 only:['view','waitPair','look','partyWalk'],seconds:3.5,r:2.45,depth:.35,
 R:[[-17,104,22],[-11,120,25],[-7,128,21],[-6,129,20],[-13,113,23],[-17,101,19]],L:read,
 items:[['skewer','R',.78,-.83]]})
action(40,'clean','mop30','미화 담당자가 멈춘 자리에서 밀대로 바닥 닦기','',{
 job:'patrol',kind:'미화',only:['view','idle'],r:4.2,depth:1.06,width:.55,seconds:2.05,tools:'mop'})
// #42 runs in sim.touchTick as lowShelf.
action(43,'wine','tablet30','와인 라벨을 돌려 읽고 직원 쪽에 보여 주기','',{
 ...V,seconds:5,items:[['wineBottle','R',.88,-.08]],
 R:[[-15,112,20],[-12,119,22],[-8,119,24],[-10,117,25],[-16,118,22],[-16,108,17]],L:read,turn:[[0],[0],[6],[-8],[0]]})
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
 R:[[-16,115,16],[-17,118,21],[-11,121,23],[-5,126,26],[-11,120,23],[-15,111,17]],
 L:[[17,108,17],[12,119,24],[-5,119,25],[6,115,33],[10,110,22],[17,100,13]]})
action(56,'bread','shelf30','밀결에서 쟁반을 받쳐 집게로 빵 고르기','',{
 ...V,seconds:5,items:[['tongs','R',.68,.48],['breadTray@L','L',.71]],
 R:[[-16,115,14],[-13,124,15],[-10,126,15],[-6,119,15],[3,116,14],[-12,118,14]],
 L:[[19,103,13],[18,105,13],[18,107,14],[18,106,13],[18,106,13],[18,101,12]]})
action(60,'fruit','pack30','과일을 살펴 비닐 봉지에 두 번 나눠 담기','',{
 ...V,seconds:5.4,items:[['fruitBag','L',.74]],
 R:[[-16,103,16],[-15,106,36],[-7,118,29],[2,117,25],[-15,108,35],[-5,119,27],[3,117,24],[-18,106,14]],
 L:[[17,110,16],[15,112,23],[11,113,23],[10,113,23],[13,113,23],[12,113,23],[10,113,23],[15,110,17]]})

action(61,'gift','tie30','차·과자 선물 상자의 리본을 매고 내밀기','',{
 ...C,seconds:5.6,items:[['giftBox','R',.72]],
 R:[[-16,114,15],[-13,120,17],[-13,120,17],[-13,120,17],[-11,124,19],[-15,113,15]],
 L:[[14,110,18],[-6,117,24],[7,117,25],[-2,118,24],[10,111,32],[13,108,17]]})
action(70,'fire','radio30','순찰 중 소화기함 점검 결과 무전','',{
 job:'patrol',kind:'보안',only:['idle','view'],r:3.1,depth:.23,seconds:2.35,tools:'radio'})
action(85,'plant','help30','승강장 화분과 꽃대에 물 주기','',{
 job:'patrol',kind:'미화',r:.65,local:.24,depth:.25,width:.18,seconds:4.2,
 R:[[-15,108,17],[-15,120,23],[-9,124,26],[0,124,26],[-12,120,23],[-17,107,19]],L:read,
 items:[['steelCup','R',.95,.79]]})
// These worktops are in staff rooms, outside the shopper graph. Distances
// come from the front faces of the fixtures, rather than a shop centroid.
// There is no call to walk(), chair booking, payment, inventory or spawn.
function post(rank,spot,body,clip,title,config){
 action(rank,spot,clip,title,'',{job:'dutyB1',post:body,r:.52,priority:-3,seconds:5.6,...config})
}
const hold=[[15,103,17],[14,103,21],[16,104,19]]
const clothR=[[-14,110,16],[-10,105,26],[1,105,32],[-11,105,35],[3,105,31],[-11,105,35],[-17,108,18]]
const cartonR=[[-14,103,16],[-13,106,20],[-12,114,24],[-12,112,23],[-14,102,18]]
const cartonL=cartonR.map(([x,y,z])=>[-x,y,z])
post(34,'wash','cook','glass30','검수장 개수대에서 손바닥과 손등 씻기',{
 seconds:10.6,R:[[-14,103,18],[-4,105,33],[-1,104,39],[3,102,35],[-5,105,32],[-2,104,38],[1,102,34],[-4,103,38],[-15,101,18]],
 L:[[14,103,18],[2,102,35],[4,101,36],[5,105,34],[0,103,35],[3,101,38],[-2,106,35],[4,104,38],[15,101,18]]})
post(68,'mealLine','office','tray30','든든 배식대에서 양손으로 식판을 받아 받치기',{
 R:[[-17,103,18],[-16,111,24],[-16,110,30],[-16,102,21],[-16,101,17]],
 L:[[17,103,18],[16,111,24],[16,110,30],[16,102,21],[16,101,17]],items:[['mealTray','both',.83,0,0,.38]]})
post(69,'vend','brand','tap30','휴게실 자판기 버튼을 누르고 컵을 들어 마시기',{
 seconds:6.8,R:[[-17,105,18],[-9,121,35],[-5,124,39],[-10,110,24],[-17,99,15],[-17,97,13],[-16,98,13]],
 L:[[16,102,16],[16,100,16],[18,101,16],[12,104,24],[6,126,20],[5,130,19],[16,101,14]],items:[['steelCup','L',.92]]})
post(71,'bulk','tech','pushPlate30','상온 창고에서 손 팔레트 트럭 손잡이를 잡아 손잡이와 브레이크 점검',{
 R:[[-16,107,16],[-9,119,30],[-10,124,37],[-10,124,37],[-10,124,37],[-9,120,30],[-16,103,17]],
 L:[[17,106,17],[9,120,30],[10,124,37],[10,124,37],[10,124,37],[9,120,30],[14,107,17]]})
post(76,'sugar','brand','carry30','보드레 창고 선반에서 과자 상자를 양손으로 꺼내 확인',{
 R:cartonR,L:cartonL,items:[['carton','both',.68,0,0,.4]]})
post(77,'inspect','tech','barcode30','검품대에서 라벨을 스캔하고 기록지 대조',{
 R:[[-13,110,18],[-13,115,23],[-13,119,27],[-1,114,25],[-2,111,26],[-13,109,15]],L:read,
 items:[['scanner','R',.84,.28],['printSheet@L','L',.62,-.15]]})
post(78,'despatch','tech','barcode30','출고 대기대에서 운송장과 바코드 대조',{
 R:[[-16,106,16],[-12,114,21],[-7,121,31],[4,120,27],[-10,117,30],[-16,105,17]],L:hold,
 items:[['scanner','R',.87,.22]]})
post(79,'sort','clean','tap30','분리수거장 압축기 앞에서 투입구와 조작 버튼 확인',{
 R:[[-18,101,19],[-12,109,31],[-10,118,37],[-10,118,32],[-10,118,37],[-18,103,17]],L:hold})
post(80,'cubby','office','locker30','직원 탈의실에서 사물함 잠금 확인 후 카드 수납',{
 R:[[-16,95,18],[-13,106,25],[-9,117,37],[-12,117,34],[-14,99,18],[-16,95,16]],L:rest,
 items:[['card','R',.86,1.43]]})
post(81,'coldRack','tech','shelf30','저온 식자재 선반에서 냉장 상자를 양손으로 받쳐 내리기',{
 R:[[-14,103,16],[-13,117,21],[-13,124,24],[-12,105,20],[-12,100,16]],
 L:[[14,103,16],[13,117,21],[13,124,24],[12,105,20],[12,100,16]],items:[['carton','both',.68,0,0,.40]]})
post(82,'pick','brand','pack30','온라인 주문지와 피킹 카트의 칸을 대조해 분류',{
 seconds:6.2,items:[['printSheet@L','L',.67]],R:[[-16,101,16],[-10,112,24],[-2,113,26],[-10,108,32],[-12,93,36],[-12,109,28],[-16,100,17]],L:read})
post(86,'desk','security','tablet30','관제 데스크에서 입력하고 관제 화면 확인',{
 R:[[-17,102,16],[-14,89,28],[-10,87,33],[-15,91,32],[-17,87,34],[-11,113,31],[-18,102,18]],
 L:[[17,102,16],[9,89,32],[8,91,32],[9,88,34],[9,91,33],[9,91,27],[17,102,18]]})
post(87,'kettle','cook','glass30','직원 식당 회전솥을 국자로 저어 한 국자 뜨기',{
 seconds:6.1,
 R:[[-13,124,16],[-12,121,24],[6,117,25],[8,118,16],[-10,118,18],[-12,121,24],[6,116,23],[5,125,20],[-14,124,18]],
 L:hold,items:[['ladle','R',.77,-.18]]})
post(88,'washroom','clean','fold30','세탁실 접이대에서 마른 수건을 펴서 접기',{
 R:[[-15,122,17],[-16,125,28],[-4,125,29],[-5,125,34],[-12,125,30],[-14,121,22]],
 L:[[14,122,17],[16,125,28],[5,125,29],[4,125,34],[10,125,30],[14,121,22]],items:[['dishcloth','R',.81]]})
// #66, #75. The hand paths and the door leaf, tub, carton come from one track,
// so the palm and the thing it holds cannot drift apart. Metres in plan.fix.
const fix=plan.fix={
 // 무쇠솥 곰탕 냉장고(2643). Hinge of the west leaf, grip on that leaf, tub on the shelf.
 door:{x:268.5,z:-2.65,hx:267.885,hz:-3.1485,r:.514,out:.0365,
  open:[0,0,0,0,26,52,78,78,78,78,78,52,26,0,0,0,0]},
 // 상온 창고 발판 사다리 on its second tread, in front of rack 2139.
 ladder:{x:343.3,z:-58.5,lift:.568}
}
function doorGrip(deg){
 const d=fix.door,p=sites.cooler[0],a=deg*PI/180,c=cos(a),s=sin(a)
 return [100*(d.hx+d.r*c-d.out*s-p[5]),105,100*(d.hz-d.r*s-d.out*c-p[6])]
}
const pull=fix.door.open.map(doorGrip)
pull[0]=[-17,99,14];pull[1]=[-16,103,32];pull[14]=[-17,103,33];pull[15]=[-17,100,20];pull[16]=[-17,98,14]
const tub=[[17,97,13],[17,97,13],[17,98,13],[17,98,14],[17,98,14],[16,100,18],[4,110,34],[-10,112,48],[4,113,34],[3,114,32],[-10,112,48],[4,110,34],[15,102,20],[17,98,14],[17,97,13],[17,97,13],[17,97,13]]
post(66,'cooler','cook','coldDoor30','푸드홀 주방 냉장고 문을 열고 재료 통을 꺼내 확인',{
 seconds:10.4,priority:-2,clear:1.12,R:pull,L:tub})
const boxR=[[-16,99,17],[-15,112,32],[-13,116,49],[-13,116,49],[-13,121,38],[-13,106,25],[-13,105,24],[-13,121,38],[-13,116,49],[-13,116,49],[-15,108,30],[-17,100,17],[-16,99,17]]
post(75,'ladder','tech','shelf30','상온 창고에서 사다리에 올라 맨 위 칸 상자를 내려 확인',{
 seconds:9.2,lift:fix.ladder.lift,R:boxR,L:boxR.map(([x,y,z])=>[-x,y,z])})
function along41(p,u,k){
 const x=min(1,max(0,u))*(p.length-1),i=min(p.length-2,Math.floor(x)),t=x-i,e=t*t*t*(10+t*(6*t-15))
 return k==null?p[i]+(p[i+1]-p[i])*e:p[i][k]+(p[i+1][k]-p[i][k])*e
}
// Only the rear workstations use these fixed workers. Reuse the live body
// batch and its clock. No walking, customer collision cells or chair claims.
// No model is allocated on floor open. The shared render frustum also culls
// the counter behind the camera. Never evict a shopper to fit a worker.
function workrooms(T,scene,batch,h){
 const K=G.People6Kit
 if(!K?.dress||!K.rng32||!batch.matrices||!T?.Frustum)return
 const jobs=rows.filter(row=>row.post),crew=new Map()
 const vp=new T.Matrix4(),fr=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),1.26)
 const old=scene.onBeforeRender,dispose=batch.dispose
 let camera=null
 function capture(renderer,s,c){
  old?.apply(this,arguments)
  if(c?.isCamera)camera=c
 }
 scene.onBeforeRender=capture
 function make(c){
  const q=c.points[0],id=941000+c.rank
  const a=K.actor46({id,role:'staff',f:{key:'B1',ground:h},post41:c.rank,side:1,todo:1,born:-100,
   due:Infinity,state:'duty',pose:10,blend:1,walk:0,frozen:0,blocked:0,
   chair:-1,exitChair:-1,sit4:0,lift6:0,seatH:.45,waitPose6:0,
   x:q[5],px:q[5],rx:q[5],y:q[6],py:q[6],ry:q[6],a:q[7],pa:q[7],ra:q[7],
   goal:null,target:null,slot:null,foot:null,carry6:[],hand6:[0,0,0,0],
   pull4:null,actor4:null,motion4:null})
  K.dress(a,'staff','A',K.rng32(id))
  a.work7=a.work6=a.body6=c.post
  a.stature=1;a.screenHeight=1050;a.tier=2;a.lift6=c.lift||0
  return a
 }
 function collect(L,t){
  const live=G.People6?.live,ctl=live?.control
  if(!camera||G.People6?.off||ctl?.hide||ctl?.locked||G.Audit36?.drill||G.Day33?.state?.()?.retail===false)return L
  const cap=min(batch.cap||Infinity,batch.max||Infinity,Math.floor(batch.matrices.length/288))
  if(L.length>=cap)return L
  fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let out=L
  for(const c of jobs){
   const p=c.points[0],x=p[5],z=p[6]
   sphere.center.set(x,h+.88,z)
   if(!fr.intersectsSphere(sphere)||batch.models&&!batch.models[c.post])continue
   if(out.some(a=>a.id===941000+c.rank||hypot(a.rx-x,a.ry-z)<(c.clear||.96)))continue
   let a=crew.get(c.rank)
   if(!a){a=make(c);crew.set(c.rank,a)}
   if(out===L)out=L.slice()
   a.phase=(t*.83+a.seed)%1
   out.push(a)
   if(out.length===cap)break
  }
  return out
 }
 data.inFrameB1=collect
 batch.dispose=function(){
  if(data.inFrameB1===collect)delete data.inFrameB1
  if(scene.onBeforeRender===capture)scene.onBeforeRender=old
  crew.clear();camera=null
  batch.dispose=dispose
  return dispose?.apply(this,arguments)
 }
}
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

// #66, #75. Two small merged sets, one draw each: fridge leaves + shelf + tub, and step
// ladder + carton. The clock is the live moment of the worker, read before their pose is
// written. A set is shown only while its own worker is in the drawn list (that list is
// already culled by the frustum), so nothing is drawn or computed off screen.
function fixtures(T,scene,batch,ground){
 if(!scene||!batch?.update||!T?.BoxGeometry)return
 const update=batch.update,dispose=batch.dispose,sets=[]
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const shade=[.80,.80,1.06,.5,.94,.94]
 function boxes(list){
  const pos=[],col=[]
  for(const [bx,by,bz,w,h,d,c,tx=0] of list){
   const g=new T.BoxGeometry(w,h,d).toNonIndexed(),P=g.getAttribute('position'),q=new T.Color(c).convertSRGBToLinear()
   if(tx)g.rotateX(tx)
   for(let i=0;i<P.count;i++){
    const l=shade[Math.floor(i/6)]
    pos.push(P.getX(i)+bx,P.getY(i)+by,P.getZ(i)+bz);col.push(min(1,q.r*l),min(1,q.g*l),min(1,q.b*l))
   }
   g.dispose()
  }
  return {pos,col}
 }
 // parts[i]: {pos,col,x,y,z,live}. Fixed parts are written once in floor metres.
 function merge(name,parts,cx,cy,cz,r){
  let n=0;for(const p of parts){p.at=n;n+=p.pos.length}
  const P=new Float32Array(n),C=new Float32Array(n),g=new T.BufferGeometry()
  for(const p of parts){
   C.set(p.col,p.at)
   for(let i=0;i<p.pos.length;i+=3){P[p.at+i]=p.pos[i]+p.x;P[p.at+i+1]=p.pos[i+1]+p.y;P[p.at+i+2]=p.pos[i+2]+p.z}
  }
  const at=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',at);g.setAttribute('color',new T.BufferAttribute(C,3))
  g.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),r)
  const m=new T.Mesh(g,mat);m.name=name;m.visible=false;scene.add(m)
  const set={m,at,tri:n/9,put(p,x,y,z,yaw=0){
   const c=cos(yaw),s=sin(yaw)
   for(let i=0;i<p.pos.length;i+=3){
    const X=p.pos[i],Z=p.pos[i+2]
    P[p.at+i]=x+X*c+Z*s;P[p.at+i+1]=y+p.pos[i+1];P[p.at+i+2]=z+Z*c-X*s
   }
   at.updateRange.offset=set.lo=min(set.lo??p.at,p.at);set.hi=max(set.hi??0,p.at+p.pos.length)
   at.updateRange.count=set.hi-set.lo;at.needsUpdate=true
  }}
  sets.push(set);return set
 }
 function fridge(){
  const D=fix.door
  // Leaf in its own hinge frame: +x along the leaf, -z toward the cook.
  const leaf=s=>[[s*.3,.95,0,.6,1.583,.033,'#c4cdcf'],[s*.514,.95,-.0365,.026,.62,.03,'#8b9497'],[s*.3,1.735,-.017,.4,.012,.004,'#454b4d']]
  const still={...boxes([...leaf(-1),...[-.627,.627,-.001].map(x=>[x-.615,.95,.022,.022,1.583,.06,'#a6acac']),[-.615,1.75,.022,1.27,.022,.06,'#a6acac'],[-.615,.15,.022,1.27,.022,.06,'#a6acac'],
   // 안쪽: 뒤판, 불, 선반 네 줄과 재료 통. All of it stays behind the shut leaf.
   [-.93,.95,.042,.6,1.57,.008,'#e9f1f2'],[-.93,1.70,.03,.5,.03,.02,'#ffffff'],
   ...[.42,.73,1.04,1.36].map(y=>[-.93,y,.027,.59,.014,.028,'#b7c2c6']),
   ...[[-1.12,.47,'#e4e0d2'],[-.90,.47,'#cf8a4a'],[-1.1,.78,'#6f9a58'],[-.82,.78,'#e4e0d2'],[-1.13,1.09,'#b8463c'],[-1.1,1.41,'#e4e0d2'],[-.85,1.41,'#7d9f63']].map(([x,y,c])=>[x,y+.02,.03,.17,.11,.02,c])]),x:D.x+.615,y:ground,z:D.hz}
  const door={...boxes(leaf(1)),x:D.hx,y:ground,z:D.hz}
  const pan={...boxes([[0,0,0,.17,.1,.13,'#dfe6e4'],[0,.054,0,.18,.012,.14,'#5f8a56']]),x:0,y:0,z:0}
  const set=merge('B1 · 냉장고 2643',[still,door,pan],D.x,ground+.95,D.hz,1.4),c=sites.cooler[0],n=tub.length-1
  return u=>{
   const deg=u<0?0:along41(D.open,u)
   set.put(door,D.hx,ground,D.hz,deg*PI/180)
   // The left palm carries the tub between the two marks where it touches the shelf.
   const w=u*n>=7&&u*n<=10?u:7/n
   // 문이 15도도 안 열렸을 때는 통이 문 두께에 걸쳐 앞으로 비치므로 바닥 밑에 둠
   set.put(pan,c[5]+along41(tub,w,0)/100-.075,ground+(deg<15?-3:along41(tub,w,1)/100-.03),c[6]+along41(tub,w,2)/100+.035)
   return set
  }
 }
 function ladder(){
  const S=fix.ladder,step=[]
  for(const s of [-1,1])step.push([s*.21,.70,.165,.03,1.42,.03,'#b4bcc0',.07],[s*.21,.28,-.10,.03,.58,.03,'#9aa3a8',-.10])
  step.push([0,.27,.0,.4,.028,.2,'#3a4246'],[0,.554,.03,.4,.028,.2,'#3a4246'],[0,1.40,.215,.42,.03,.03,'#a53a35'])
  const parts=[{...boxes(step),x:S.x,y:ground,z:S.z}],pos=[],col=[]
  for(const q of G.Props27?.info?.carton&&G.Props27.build('carton',{lod:0}).parts||[]){
   const b=q.color.length===q.position.length?3:4
   for(const i of q.index)for(let k=0;k<3;k++){pos.push(q.position[i*3+k]*.65);col.push(q.color[i*b+k])}
  }
  if(pos.length){
   for(let k=0;k<3;k++){
    let lo=9,hi=-9;for(let i=k;i<pos.length;i+=3){lo=min(lo,pos[i]);hi=max(hi,pos[i])}
    for(let i=k;i<pos.length;i+=3)pos[i]-=(lo+hi)/2
   }
   parts.push({pos,col,x:0,y:0,z:0})
  }
  const set=merge('B1 · 사다리 2139',parts,S.x,ground+1,S.z,1.5),m=boxR.length-1
  return v=>{
   const b=v*m>=3&&v*m<=8?v:3/m
   if(parts[1])set.put(parts[1],S.x,ground+S.lift+along41(boxR,b,1)/100+.01,S.z+along41(boxR,b,2)/100)
   return set
  }
 }
 const jobs=[[66,fridge],[75,ladder]].map(([rank,make])=>({rank,make,show:null,set:null,last:null}))
 batch.update=function(list,hi,t,mid){
  const info=update.call(this,list,hi,t,mid)
  for(const j of jobs){
   let a=null;for(const v of list)if(v.post41===j.rank){a=v;break}
   if(!a){if(j.set)j.set.m.visible=false;continue}
   const q=a.cue29,u=q?.add17&&q.track?q.u:-1
   if(!j.show)j.show=j.make()
   if(j.last!==u){j.set=j.show(u);j.last=u}
   j.set.m.visible=true
   if(info){info.calls++;info.triangles+=j.set.tri}
  }
  return info
 }
 batch.dispose=function(){
  for(const s of sets){scene.remove(s.m);s.m.geometry.dispose()}
  sets.length=0;mat.dispose()
  batch.update=update;batch.dispose=dispose
  return dispose?.apply(this,arguments)
 }
}

// #65. 손님이 없는 마켓 계산대 직원이 옆 의자(높이 0.6 m)에 앉아 쉬다가, 손님이 오면 일어나 제자리로 옴.
// 계산·줄·예약은 원래 직원 a 가 제자리에서 그대로 하고, 그림에 넣는 몸만 b 로 바꿈(시뮬레이션 값은 안 건드림).
// 의자를 등지고 돌기 → 뒤로 한 걸음 → 앉기 → 돌아앉기. 0.35 s 단위 시간표 하나를 앞뒤로 감음.
function tillSeats(T,scene,batch,F){
 const update=batch.update,dispose=batch.dispose,seats=new Map(),DOWN=3.1,smooth=u=>(u=min(1,max(0,u)),u*u*(3-2*u))
 for(const c of F?.counters||[]){
  if(!(c.lane>=0)||!c.staff)continue
  const q=(G.PEOPLE_FLOOR?.B1?.D.chairs||[]).find(q=>q[7]===.6&&abs(q[0]-c.staff[0])<.12&&abs(q[1]-c.staff[1]-.81)<.05)
  if(q)seats.set(String(c.id),{q,p:0,idle:0,b:null})
 }
 if(!seats.size)return
 let last=null
 batch.update=function(list,hi,t,mid){
  const dt=last==null?0:min(.2,max(0,t-last));last=t
  let out=list
  for(let i=0;i<list.length;i++){
   const a=list[i],o=a.station,s=o&&(a.role==='cash'||a.role==='staff')&&seats.get(String(o.id));if(!s)continue
   const calm=a.state==='ready'&&!o.order&&!o.fifo?.length&&!o.approach&&!o.shut&&!a.goal&&!a.target&&!a.moment17&&!a.play6&&!a.away7&&!a.homeBody38&&!(a.sit4>0)
   s.idle=calm?s.idle+dt:0
   // 둘에 하나꼴로만 앉음(번호로 정함). 손님이 오면 조금 빨리 일어남
   if(calm&&(s.p>0||s.idle>5+(a.id%5)&&(a.id*7+Math.floor(t/70))%2===0))s.p=min(1,s.p+dt/DOWN)
   else s.p=max(0,s.p-dt/(DOWN*.72))
   a.seat65=s.p>0
   if(!s.p){s.b=null;continue}
   const u=s.p*DOWN,[X,Z]=s.q,x=a.rx,z=a.ry,away=PI,sit=smooth((u-1.45)/.85)
   const step=smooth((u-.5)/.95)*.42,slide=.39*sit // 뒤로 0.42 m 걷고, 앉으며 0.39 m
   const b=s.b||(s.b={...a,foot:null,four:null,step4:null,cue29:null,play6:null,carry6:[],hand6:[0,0,0,0],hold6:null,reach6:null,hands7:false,hand7:null,hand8:null,hand9:null,grasp7:null,held:null,tray:null,mouth6:null,actor4:null,motion4:null,pull4:null,way7:null})
   const yaw=a.ra+wrap(away-a.ra)*smooth(u/.5)
   b.x=b.px=b.rx=x+(X-x)*smooth((u-.5)/1.6);b.y=b.py=b.ry=z+(Z-z)*(step+slide)/.81
   b.a=b.pa=b.ra=yaw+wrap(a.ra-away)*smooth((u-2.35)/.7)
   b.sit4=sit;b.seatH=.6;b.lift6=a.lift6;b.state='duty';b.pose=sit>.01?11:10;b.hold6=b.reach6=null;b.goal=b.target=b.slot=null;b.tier=a.tier;b.tier6=a.tier6;b.screenHeight=a.screenHeight
   b.walk=u>.5&&u<1.45?1:0;b.speed=b.walk*.5;b.stride=(a.stride||1.3)*.42;b.phase=((a.seed||0)%1+9-step/.6)%1
   if(out===list)out=list.slice()
   out[i]=b
  }
  return update.call(this,out,hi,t,mid)
 }
 batch.dispose=function(){seats.clear();batch.update=update;batch.dispose=dispose;return dispose?.apply(this,arguments)}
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
 fixtures(T,scene,batch,ground??G.PEOPLE_FLOOR?.B1?.ground??.022)
 tillSeats(T,scene,batch,F||G.PEOPLE_FLOOR?.B1?.F)
 workrooms(T,scene,batch,ground??G.PEOPLE_FLOOR?.B1?.ground??.022)
 return false
}
install(G.PEOPLE_FLOOR?.B1?.F)
})(window)
