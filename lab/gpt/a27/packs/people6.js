/* 사람 엔진 — lab/people/src 와 lab/people/body 를 tools/people_build.cjs 로 묶음(여기서 고치지 않음) */
;(function(){
"use strict";
// AN'S · 사람 6차 / coordinates in metres. Local +Z points forward.
// Ankle trajectory, shoulder and elbow angles, spine. One row per pose.
const PI=Math.PI,TAU=PI*2,clamp=(x,l=0,h=1)=>x<l?l:x>h?h:x,lerp=(a,b,t)=>a+(b-a)*t
const arc=x=>Math.atan2(Math.sin(x),Math.cos(x))
const POSE={IDLE:10,SIT:11,GIVE:12,CARD:13,TRAY:14,TALK:15,SIP:16,PREP:17,EAT:18,BROWSE:19,TAKE:20,BAG:21,INSPECT:22}
const STEPS=[ // forward / stride, lift in m, shoe pitch, hip height change, shoulder angle
 [.25,0,.155,-.019,-.40],[.15,0,0,-.004,-.313],[.05,0,0,.011,-.114],
 [-.05,0,0,.011,.112],[-.15,0,-.035,-.004,.31],[-.25,0,-.27,-.019,.40],
 [-.272,.048,-.43,-.004,.332],[-.134,.068,-.26,.011,.138],
 [.082,.057,-.04,.011,-.124],[.218,.034,.126,-.004,-.315]
]
const poses=STEPS.map(([z,h,r,y,a])=>[[z,h,r,y],[-a*.52+.09,.10+Math.max(-a,0)*.60,.090,0],[a*.52+.09,.10+Math.max(a,0)*.60,.090,0],[.033,a*.147,0,0]])
// Pre-sample periodic cubic tangents for the swing, spine and arms.
// Grounded coordinates are solved separately. Height is bounded at adjacent keys.
const STEPTABLE=(()=>{
 const v=new Float32Array(121*16)
 for(let k=0;k<=120;k++){
   const f=k/12,b=Math.floor(f),t=f-b
   for(let j=0;j<4;j++)for(let n=0;n<4;n++){
    const p=poses[(b+9)%10][j][n],q=poses[b%10][j][n],r=poses[(b+1)%10][j][n],s=poses[(b+2)%10][j][n]
    let x=q+.5*t*((r-p)+t*((2*p-5*q+4*r-s)+t*(3*(q-r)+s-p)))
    if(!j&&n===1)x=clamp(x,Math.min(q,r),Math.max(q,r))
    v[16*k+j*4+n]=x
   }
 }
 return v
})()
function sampleStep(f,ch,k){
 const x=(f-Math.floor(f))*120,i=Math.floor(x),b=i*16+ch*4+k
 return lerp(STEPTABLE[b],STEPTABLE[b+16],x-i)
}
function ease4(u){u=clamp(u);return u*u*(3-2*u)}
function ramp4(p){p=clamp(p);return p<.16?p*p/.2688:p>.84?1-(1-p)*(1-p)/.2688:(p-.08)/.84}
function stance(L,R,pitch=0,yaw=0,seat=0,nod=0){
 poses.push([[0,0,0,0],L,R,[pitch,yaw,seat,nod]])
}
const relaxed=[-.065,.16,.133,0],tray=[.21,1.26,.073,0],give=[.81,.71,.018,0]
stance(relaxed,relaxed)
stance([.22,1.1,.11,0],[.26,1.07,.11,0],.069,0,1,.1)
stance(tray,give,.122,-.04,0,.09)
stance(relaxed,[.635,1.04,.04,0],.087,-.045,0,.105)
stance(tray,tray,.025,0,0,.058)
stance([-.055,.23,.103,0],[.29,1.35,.21,.6],.01,-.086,0,.022)
stance([.22,1.22,.08,0],[.605,1.94,.01,0],.022,0,1,-.047)
stance([.28,1.25,.063,0],[.44,1.14,.105,.28],.143,.07,0,.27)
stance([.13,1.27,.084,0],[.5,1.85,.102,.23],.15,-.064,1,.22)
stance([.107,.4,.11,0],relaxed,.015,.22,0,-.075)
stance(give,tray,.124,.036,0,.106)
stance(relaxed,[.12,.17,.205,0],.015)
stance(relaxed,[.56,1.59,.22,.12],.11,0,0,.145)
const poseFloats=new Float32Array(poses.flat(2))
// Numeric wardrobe. Albedo values are stored as display RGB.
const clothes=[
 0x427264,0xb3684c,0x283d54,0xd4a265,0x62819a,0x8d4742,0xf4e9d2,0x79788d,
 0xd1bdb1,0x465e54,0x333944,0x9c785b,0x816174,0xa2b49a,0x355169,0x663d32,
 0x33404c,0x4c5664,0x294258,0x303233,0xb8a58e,0x657082,0x5e544c,0x443a41,
 0x97ad92,0xe2c8a2,0x263a47,0x7c4743,0xecd8b8,0x264943,0xf4eada,0x563f34,
 0xf0bea0,0xe1ab88,0xc78a66,0xf4c5a6,0xd09270,0x9e684b,0xf1b48e,0xb77b5a,
 0x2c201e,0x45302a,0x211e22,0x332323,0x694437,0x362d2a,0x463531,0x292529]
// 사람 물체의 꼴을 하나로(12/27): 속성이 사람마다 다른 차례로 붙으면 브라우저가 사람마다 다른 꼴로 보아 사람 계산이 모두 느린 길로 감(7층에서 98가지).
// 태어날 때 모든 이름을 같은 차례로 비워 둠. 새 속성을 많이 쓰게 되면 여기에 이름을 더함(검사 tools/actor_shape.py). 값은 전과 똑같이 undefined 에서 시작함
function Actor46(){
 this.id=this.todo=this.role=this.shop=this.station=this.pose=this.blend=this.state=this.due=this.side=this.target=this.goal=this.task=this.seatH=this.look=undefined
 this.stature=this.build=this.stride=this.swing=this.speed=this.phase=this.seed=this.lift=this.sway=this.bob=this.lean=this.elbow=this.span=this.asym=this.sat9=undefined
 this.hand10=this.rising9=this.floor=this.f=this.ra=this.pa=this.a=this.rx=this.px=this.x=this.ry=this.py=this.y=this.born=this.chair=this.exitChair=this.foot=undefined
 this.four=this.lock=this.pull4=this.motion4=this.actor4=this.blocked=this.frozen=this.walk=this.bin=this.park=this.tray=this.field=this.since=this.fold5=undefined
 this.free5=this.left6=this.lift5=this.exit5=this.back5=this.sit4=this.speech6=this.mouth6=this.look6=this.offer5=this.turn5=this.handover=this.prevChair=undefined
 this.stamp=this.seen6=this.rackWatch36=this.lx9=this.ly9=this.wqx=this.wqz=this.xs6=this.waitPose6=this.draw=this.act=this.best=this.via=this.tryAt=this.depart=undefined
 this.door9=this.wait9w=this.pivotX=this.pivotY=this.jam=this.yielding=this.edge29=this.wx=this.wz=this.detour31=this.slot=this.face6=this.lane6=this.reach6=undefined
 this.trip=this.lift6=this.carry6=this.xk6=this.hold6=this.hasBag=this.at7=this.body6=this.tier6=this.screenHeight=this.stride6=this.c6=this.k6=this.y6=undefined
 this.z6=this.t7=this.u7=this.g6=this.f6=this.hand6=this.t6=this.row6=this.wear6=this.work7=this.mat6=this.paint6=this.identity36=this.person34=this.look34=undefined
 this.party36=this.tier=this.tile38=this.sex17=this.focus29=this.chest38=this.stall37=this.wait9=this.gesture=this.act7=this.skin=this.avoid29=this.evade29=undefined
 this.idle29=this.intent29=this.jam29=this.look29=this.need29=this.ox29=this.oy29=this.party29=this.partyIndex29=this.path29=this.travel29=this.way29=this.yawAt29=undefined
 this.yaw29=this.cold29=this.coldStep31=this.aisle42=this.ate=this.scenePlan=this.land6=this.bend29=this.play6=this.contact37=this.attention=this.bearing=undefined
 this.record=this.homeBody38=this.stroll40=this.lastShop36=this.staff38=this.touch7=this.hand7=this.own7=this.body26=this.bow38=this.crew=this.down26=this.dressId38=undefined
 this.tread9=this.r0=this.trip33=this.post37=this.chain=this.s=this.moment17=this.got26=this.wait7=this.seat39=this.carKey39=this.assistant=this.follows=this.kind6=undefined
 this.night36=this.food8=this.last8q=this.wcExpiry33=this.wcNeed33=this.cue29=this.pair=this.act26=this.bag26=this.car26=this.hold26=this.k26=this.mode26=undefined
 this.momB2=this.pad38=this.pid41=this.q26=this.u0=this.u1=this.v26=this.was26=this.freeAt9=this.hold9=this.seat9=this.slide9=this.locale36=this.pass9=this.pass9t=undefined
 this.tour36=this.place41=this.preseated=this.ride41=this.sat6=this.skip36=this.stay9=this.fam6=this.work6=this.helmet26=this.momPose41=this.off26=this.play41=undefined
 this.job38=this.wc33=this.propB2=this.back9=this.drift40=this.jam9=this.kid6=this.lost9=this.slot9=this.board36=this.nod35=this.buys6=this.g7=this.grip7=undefined
 this.new6=this.store36=this.wait9t=this.mealWrists36=this.bow36=this.v36=this.coldGoal31=this.coldSeat31=this.round37=this.still40=this.phaseJob=this.assets=undefined
 this.clean33=this.frame39=this.duty36=this.dutyAt36=this.flee=this.plan9=this.returning=this.way=this.after6=this.cane36=this.palm7=this.senior37=this.washroom36=undefined
 this.center6Id=this.gave29=this.master=this.phone7=this.profile6=this.waitingFor42=this.escape29=this.o35=this.wheel36=this.wheelchair=this.bed36=this.home7=undefined
 this.pram6=this.route7=this.wand=this.job=this.heldB2=this.lastB2=this.put26=this.toolB2=this.turn9=this.away7=this.both5=this.cup6=this.door7=this.flee7=undefined
 this.give6=this.hand8=this.hand9=this.hands7=this.job7=this.mach7=this.parcel5=this.rack=this.rackAt36=this.release5=this.ride6=this.sale7=this.serve26=undefined
 this.serve43=this.sex33=this.since7=this.slide7=this.ticket=this.transit=this.uniform38=this.way7=this.wayAt=undefined
 this.host6=this.gave6=this.security37=this.watch37=this.desk36=this.errand36=this.origin38=this.origin37=this.name36=this.seat65=this.toolK=this.hold7=this.tray8=this.tool6=this.lodT=this.staffPlaces37=this.wc38=this.meal6=this.chair6=this.coat6=this.asked6=this.askT=this.party=this.hall=this.stash34=this.post41=this.lastFit35=undefined
}
const actor46=o=>globalThis.ANS_SHAPE46===false?o:Object.assign(new Actor46,o)
function dress(a,role,shop,rng){
 const uni=role!=='guest',sid=shop==='C'?0:shop==='B'?1:2
 a.look=[uni?[24,30,28][sid]:~~(rng()*16),uni?[23,19,16][sid]:16+~~(rng()*8),
   uni?.665:.335+~~(rng()*3)*.32,uni?.97:(rng()<.17?.48:.95),
   +(!uni&&rng()<.31),uni?[25,26,29][sid]:0,uni?sid+1:0,uni?(rng()<.52?2:0):~~(rng()*5),
   32+~~(rng()*8),40+~~(rng()*8),uni?0:+(rng()<.56)]
 a.stature=.89+rng()*.22;a.build=.875+rng()*.25
 a.stride=.906*(.89+.22*rng());a.swing=.87+.26*rng();a.speed=1.124*(.88+.24*rng())
 a.phase=rng();a.seed=TAU*rng()
 // Same random stream and travel speed as edition 03. Couple cadence to stature and pace.
 const variation=(a.stride/.906-1)/.11
 a.stride=1.248*Math.pow(a.speed/1.124,.46)*Math.pow(a.stature,-.42)*(1+.033*variation)
 a.lift=.94+.12*Math.cos(a.seed*4.1)
 a.sway=1+.19*Math.sin(a.seed*2.3)
 a.bob=1+.145*Math.sin(a.seed*3.7)
 a.lean=.009+.016*Math.sin(a.seed*6.3)
 a.elbow=.045*Math.sin(a.seed*1.79)
 a.span=.084*a.build*(1+.095*Math.cos(a.seed*3.8))
 a.asym=.063*Math.cos(a.seed*4.6)
}
function rawBody(T){
 const xyz=[],nor=[],part=[],idx=[],groups=[]
 const point=(x,y,z,nx,ny,nz,id,s,t,d=0)=>{xyz.push(x,y,z);nor.push(nx,ny,nz);part.push(id,s,t,d);return xyz.length/3-1}
 let fine=false
 // Cross sections have height, transverse radius, depth, forward offset and side offset.
 function tube(id,s,n,rows){
  const length=[1,1,1,1,.432,.413,.293,.256,1,.137,1,1,1,1,1,1,1,.137][id]||1
  const base=xyz.length/3
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz,z=0,x=0]=rows[j],before=rows[Math.max(j-1,0)],after=rows[Math.min(rows.length-1,j+1)]
   const dy=after[0]-before[0],ny=clamp((before[1]-after[1])/(dy||.001),-2.5,2.5)
   for(let k=0;k<n;k++){
    let a=TAU*(k+(n===4?.5:0))/n,l=Math.sin(a),f=Math.cos(a)
    let u=l,h=ny,w=f
    if(fine){
      if(id===8){
        l*=1.+.124*f-.138*Math.cos(4*a+.75)*Math.max(0.,1.-Math.abs(f)*2.)
        f=Math.sign(f)*Math.pow(Math.abs(f),.78)
      }
      const sc=Math.max(.0002,Math.sqrt(rx*rz)),d=length*dy
      u=l*sc/rx;w=f*sc/rz
      h=-(u*((after[1]-before[1])*l+((after[4]||0)-(before[4]||0)))+w*((after[2]-before[2])*f+((after[3]||0)-(before[3]||0))))/(d||.001)
      h=clamp(h,-5,5)
      if(id===1&&f>.75){
        if(j===5)h+=.07
        if(j===6)h-=.08
      }
      
      const len=Math.hypot(h,u,w)||1;h/=len;u/=len;w/=len
    }
    if((id===4||id===6||id===7)&&j===rows.length-1||(id===5||id===7||id===9)&&j===0)h=0
    if(id===13){
      if(n===8){
        l=[.89,1,1,.89,-.89,-1,-1,-.89][k]
        f=[1,.858,-.858,-1,-1,-.858,.858,1][k]
      }
      u=l*.64;h=j===0?-.8:j===1?.29:1;w=f*.64
    }
    // Taper the outer shoulder at the clavicle. Centre the pelvis behind the belt.
    let yy=y,zz=z+rz*f
    if(id===0&&y>.395){yy-=.032*Math.pow(Math.abs(l),1.6)*clamp((.485-y)/.055);zz-=.005*Math.max(f,0)*Math.abs(l)}
    if(id===0&&y<.08)zz-=.008*Math.max(0,-f)
    point(x+rx*l,yy,zz,u,h,w,id,s,j/(rows.length-1))
    if(j>0){
     let b=base+(j-1)*n+k,c=base+(j-1)*n+(k+1)%n
     // The limb frame has a downward Y axis. Orient those triangles outward.
     if((id>=4&&id<=7)||id===9||id===17)idx.push(c,b,b+n,c+n,c,b+n)
     else idx.push(b,c,b+n,c,c+n,b+n)
    }
   }
  }
  // Close surfaces visible from above and below. Openings at wrists and collar are internal.
  const capTop=id===2||(rows.length===2&&(id===13||id===14||id===22))
  const capBottom=id===0&&n>=10||id===8&&fine
  for(let k=1;k<n-1;k++){
   const end=base+(rows.length-1)*n
   if(capTop)idx.push(end,end+k,end+k+1)
   if((id===9||id===17)&&rows.length>=3)idx.push(end,end+k+1,end+k)
   if(capBottom)idx.push(base,base+k+1,base+k)
  }
 }
 function sheet(id,y,x,z){
   const v=xyz.length/3
   for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]])point(s*x,y,t*z,0,1,0,id,0,0)
   idx.push(v,v+1,v+2,v,v+2,v+3)
   if(id===15)idx.push(v,v+2,v+1,v,v+3,v+2)
 }
 // 0 torso, 1 face, 2 hair, 3 neck, 4/5 shin+thigh, 6/7 sleeve+forearm, 8 shoe,
 // 9 mitten, 10 nose, 11 bun, 12 skirt, 13 tray, 14 cup, 15 card, 16 shadow, 17 thumb.
 let first=0
 function body(detailed){
 fine=detailed
 if(fine){
   tube(0,0,12,[[-.074,.191,.143,-.009],[-.021,.19,.142,-.01],[.038,.164,.108,-.008],[.092,.147,.102],[.187,.14,.097],[.282,.156,.111,.002],[.353,.171,.115,.006],[.404,.191,.108,-.006],[.451,.154,.092,-.006],[.483,.069,.063]])
   tube(3,0,8,[[.447,.078,.068],[.503,.058,.055],[.577,.055,.054,.004]])
 }else{
 tube(0,0,10,[[-.071,.192,.144],[.028,.166,.109],[.18,.138,.095],[.339,.174,.115,.006],[.416,.193,.102],[.466,.117,.072],[.48,.055,.056]])
 tube(3,0,5,[[.45,.066,.058],[.58,.054,.057]])
 }
 // Head and garment template. Ears, temple locks and collar share the same batch.
 if(fine){
   tube(1,0,16,[[.011,.012,.016,.057],[.018,.038,.045,.039],[.039,.064,.066,.023],[.076,.083,.088,.01],[.101,.089,.094,.005],[.123,.09,.094],[.151,.091,.097],[.187,.082,.089],[.217,.056,.061],[.229,.008,.01]])
   tube(2,0,16,[[.052,.086,.094,-.007],[.079,.093,.101,-.005],[.129,.1,.104,-.005],[.171,.102,.111,-.006],[.201,.094,.101,-.008],[.226,.076,.086,-.009],[.245,.045,.049,-.009],[.25,.003,.003,-.009]])
   tube(10,0,8,[[.082,.006,.006,.098],[.09,.014,.012,.102],[.098,.011,.014,.104],[.139,.005,.005,.096]])
   tube(11,0,6,[[.17,.012,.012,-.077],[.207,.048,.052,-.094],[.236,.056,.056,-.099],[.263,.04,.044,-.094],[.271,.003,.003,-.086]])
   for(let s of [-1,1]){
     tube(18,s,6,[[.07,.004,.005,.001,s*.086],[.091,.015,.015,.002,s*.087],[.114,.015,.019,0,s*.088],[.129,.005,.007,-.004,s*.089]])
     tube(19,s,4,[[.094,.003,.004,.031,s*.08],[.129,.011,.018,.034,s*.083],[.165,.016,.025,.032,s*.078],[.205,.002,.003,.02,s*.076]])
   }
   tube(12,0,10,[[-.31,.203,.147,.016],[-.301,.208,.151,.016],[-.152,.193,.14],[-.048,.175,.125,-.005],[.044,.154,.113,-.003]])
   tube(20,0,8,[[.456,.092,.079],[.461,.093,.078],[.474,.076,.068],[.477,.069,.062]])
 }else{
 tube(1,0,10,[[.006,.009,.023,.058],[.031,.067,.072,.023],[.105,.096,.1,.004],[.178,.093,.094],[.222,.01,.01]])
 tube(2,0,10,[[.082,.097,.104,-.005],[.164,.108,.117,-.006],[.223,.085,.088,-.012],[.252,.004,.004,-.012]])
 tube(10,0,6,[[.085,.003,.005,.1],[.093,.016,.017,.108],[.127,.005,.005,.095]])
 tube(11,0,3,[[.18,.004,.004,-.062],[.233,.065,.061,-.078],[.267,.05,.047,-.075],[.278,.002,.003,-.075]])
 tube(12,0,8,[[-.31,.215,.153,.019],[-.18,.195,.13],[.044,.16,.123]])
 }
 for(const s of [-1,1]){
  if(fine){
   // Share the tangent and ring at each knee and elbow. Axis interpolation lives in the vertex shader.
   tube(4,s,8,[[0,.079,.093,-.003],[.23,.084,.093,-.005],[.54,.077,.082],[.84,.063,.068],[1,.061,.063]])
   tube(5,s,8,[[0,.061,.063],[.18,.063,.067,-.006,s*.001],[.41,.062,.07,-.012,-s*.002],[.81,.044,.052,-.006],[1,.043,.046,0]])
   tube(6,s,8,[[-.179,.025,.028,0,-s*.048],[-.123,.047,.053,0,-s*.026],[-.057,.061,.065,0,-s*.012],[.106,.069,.071],[.42,.061,.062],[.81,.05,.049],[1,.046,.045]])
   tube(7,s,8,[[0,.046,.045],[.205,.047,.046],[.333,.044,.043],[.68,.035,.036],[1,.028,.029]])
   tube(8,s,10,[[0,.051,.11035,.05865],[.019,.053,.111,.058],[.026,.052,.111,.058],[.051,.051,.106,.057],[.068,.048,.095,.047],[.102,.045,.055,.004],[.115,.032,.039,-.003]])
   tube(9,s,8,[[0,.028,.029],[.22,.033,.025],[.43,.032,.039,.004],[.7,.028,.038,.009],[.93,.018,.029,.014],[1,.004,.005,.017]])
   tube(17,s,6,[[.121,.012,.015,.001,-s*.018],[.29,.019,.018,.008,-s*.03],[.555,.013,.014,.027,-s*.043],[.633,.003,.004,.034,-s*.044]])
   continue
  }
  tube(4,s,5,[[0,.089,.091],[.48,.081,.078],[1,.064,.063]])
  tube(5,s,5,[[0,.064,.063],[.25,.063,.065,-.008],[.56,.055,.061,-.011],[1,.042,.046]])
  tube(6,s,5,[[-.137,.027,.024,0,-s*.03],[.02,.061,.071],[.29,.068,.07],[1,.046,.047]])
  tube(7,s,5,[[0,.046,.047],[.33,.047,.048],[1,.032,.034]])
  tube(8,s,5,[[0,.059,.122,.047],[.045,.067,.132,.043],[.1,.043,.062,-.002]])
  tube(9,s,5,[[0,.032,.034],[.44,.044,.033],[.88,.038,.028],[1,.003,.005]])
  tube(17,s,3,[[.162,.013,.019,0,-s*.022],[.63,.016,.016,.021,-s*.044]])
 }
 const lower=xyz.length/3
 tube(13,0,8,[[-.011,.199,.129],[.006,.215,.144],[.009,.001,.001]])
 const baseplate=point(0,-.011,0,0,-1,0,13,0,0)
 for(let i=0;i<8;i++)idx.push(baseplate,lower+(i+1)%8,lower+i)
 if(fine){
   tube(14,0,10,[[0,.03,.03],[.089,.038,.038],[.093,.04,.04],[.094,.001,.001]])
   tube(22,0,6,[[0,.058,.058],[.039,.086,.086],[.042,.08,.08],[.044,.001,.001]])
 }else{
   tube(14,0,5,[[0,.03,.03],[.092,.039,.039],[.093,.002,.002]])
   tube(22,0,4,[[0,.061,.061],[.043,.088,.088]])
 }
 // Spoon bowl at the end of the existing card quad. The handle becomes a
 // fine strip, with the same joint palette as a card in the hand.
 const tip=xyz.length/3
 for(const t of [[-.014,-.011],[.014,-.011],[-.012,.019],[.012,.019]])
    point(t[0],0,t[1],0,1,0,23,0,0)
 idx.push(tip,tip+2,tip+1,tip+1,tip+2,tip+3,tip+1,tip+2,tip,tip+3,tip+2,tip+1)
 // Shopping tote, two cloth loop handles. Bend into the palm in the exchange pose.
 for(const s of [-1,1]){
   let previous=-1
   for(const [x,y]of [[-.075,-.095],[-.065,-.021],[-.049,0],[.049,0],[.065,-.021],[.075,-.095]]){
     const i=xyz.length/3
     for(const edge of [-1,1])point(x+Math.sign(x)*.004*edge,y+.004*edge,s*(.034-.19*y+.0025*edge),0,.32,s,21,s,0)
     if(previous>=0)idx.push(previous,i,previous+1,i,i+1,previous+1,previous,previous+1,i,i,previous+1,i+1)
     previous=i
   }
 }
 sheet(15,0,.027,.043);sheet(16,.009,.37,.242)
 groups.push([first,idx.length-first]);first=idx.length
 }
 body(true);body(false)
 // Far tier: opaque tapered volumes, including side-on and seated legs.
 fine=false
 tube(0,0,6,[[-.068,.176,.131],[.198,.15,.103],[.411,.201,.12],[.475,.068,.057]])
 tube(3,0,4,[[.44,.071,.065],[.574,.068,.065]])
 tube(1,0,5,[[.004,.057,.076,.021],[.121,.107,.113],[.216,.067,.077]])
 tube(2,0,5,[[.078,.11,.122],[.205,.097,.104],[.246,.01,.01]])
 tube(12,0,4,[[-.301,.232,.158],[.042,.184,.127]])
 for(const s of [-1,1]){
   tube(4,s,4,[[0,.103,.106],[1,.076,.076]])
   tube(5,s,4,[[0,.076,.076],[1,.056,.057]])
   tube(6,s,3,[[-.085,.091,.096],[1,.064,.065]])
   tube(7,s,3,[[0,.064,.065],[1,.043,.043]])
   tube(9,s,3,[[0,.045,.045],[1,.024,.029]])
   tube(8,s,4,[[.0,.074,.143,.053],[.097,.065,.109,.039]])
 }
 tube(13,0,4,[[-.01,.22,.155],[.014,.22,.155]])
 tube(14,0,3,[[0,.041,.041],[.095,.035,.035]])
 sheet(16,.008,.326,.205);groups.push([first,idx.length-first])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('part',new T.Float32BufferAttribute(part,4));g.setIndex(idx)
 groups.forEach(([a,b],i)=>g.addGroup(a,b,i));return g
}
// Procedural decoration for all outfits, built once. Every colour comes from the numeric wardrobe.
// 16 small cells, one sampler. No readback, external assets or per-character canvases.
function surfaceMarks(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const g=canvas.getContext('2d'),cell=(i,paint)=>{
   g.save();g.translate(i%4*256,(i>>2)*256);g.beginPath();g.rect(3,3,250,250);g.clip()
   g.lineJoin=g.lineCap='round';paint();g.restore()
 }
 const path=(c,d,w)=>{
   let p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
 }
 const oval=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 const pool=(x,y,r,rgb,t)=>{
   let p=g.createRadialGradient(x,y,0,x,y,r)
   p.addColorStop(0,'rgba('+rgb+','+t+')');p.addColorStop(1,'rgba('+rgb+',0)')
   oval(p,x,y,r,r)
 }
 // Face shading on the actual curved cheeks. The eyelid has three states and no separate eyeball.
 for(let i=1;i<=3;i++)cell(i,()=>{
    for(let sign of [-1,1]){
      g.save();g.translate(128,0);g.scale(sign,1)
      pool(60,153,36,'205,76,48',.225)
      pool(41,122,24,'96,48,35',.23)
      g.restore()
    }
    pool(128,164,11,'132,60,44',.21)
 })
 const dye=n=>'#'+clothes[n].toString(16).padStart(6,'0')
 function shirt(i){
   let uniform=i>=5&&i<=7,colour=uniform?dye([25,26,29][i-5]):null
   path('#2c201d27','M26 36 Q68 65 48 147 M232 48 Q184 63 205 141',4)
   if(i===14){
    for(let j=6;j<256;j+=27){
     path('#f6eddc35','M'+j+' 4 v244 M3 '+j+' h250',5)
     path('#40271d33','M'+(j+7)+' 4 v244 M3 '+(j+7)+' h250',2)
    }
   }
   if(i===15)for(let j=59;j<201;j+=14)path('#faf5dd52','M8 '+j+' h240',4)
   path('#0000002c','M128 55 V192',2.6)
   path('#fcf7ea48','M130 55 V192',1.4)
   for(let j=56;j<190;j+=32)oval('#f8eddabc',132,j,2.45,2.45)


   if(uniform){
     path('#fff5dc59','M64 84H191 M97 142H157V165H97Z',1.3)
     oval('#b98748',81,82,2.3,2.3);oval('#b98748',175,82,2.3,2.3)
   }else{
     path('#14091230','M20 192Q139 198 240 192',6)
     path('#fff5db4a','M148 82H183V112L164 119L148 112Z',1.8)
   }
 }
 for(let k of [4,5,6,7,14,15])cell(k,()=>shirt(k))
 cell(8,()=>{
   path('#100f1563','M50 138H206L189 78H67Z')
   for(let i=0;i<4;i++){
     let t=85+i*15;path('#dbccb88c','M80 '+t+' l96 6 M80 '+(t+7)+' l96 -8',4)
   }
   path('#180f1640','M20 56Q100 80 230 56',2)
 })
 cell(9,()=>{
   for(let j=0;j<124;j++){
     let x=j*2.24
     path(j%3?'#0b06122a':'#ffa6791e','M'+x+' 2 q-24 54 -13 92 t10 161',j%5?1.1:3)
   }
 })
 cell(10,()=>{
   path('#64422a7e','M16 28H240 M15 222H240 M31 23V223 M223 23V223',2)
   path('#57352cbe','M107 145 L128 89 L149 145 M112 128 H144 M96 153H160',5)
 })
 cell(11,()=>{
   oval('#d29b62',128,128,100,100);oval('#a95729',128,128,96,96)
   oval('#fcde96',151,121,50,45);oval('#f1a639',161,113,29,28)
   for(let k=0;k<13;k++){
     let a=k*1.65;oval(k%2?'#779144':'#436239',90+36*Math.sin(a),122+61*Math.cos(a),8,7)
   }
 })
 cell(12,()=>{
   oval('#f7f4d9',128,128,122,122);oval('#6c321c',128,128,101,101)
   path('#ecd9af','M55 96 Q103 44 155 66',5)
 })
 cell(13,()=>{
   path('#1c3531','M36 5V250',38);path('#e1c67b','M116 48H173V84H116Z')
 })
 const tx=new T.CanvasTexture(canvas)
 tx.flipY=false;tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter
 return tx
}

// World-space points of interest. The tables and people are never navigation nodes.
// The renderer owns every field in this module. It does not draw from the simulation RNG.
function sense6(a,n,salt=0){
 let h=Math.imul(a.id+197*salt,0x51e39)+Math.imul(n|0,0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function register6(f){
 const targets=[],grid=new Map(),shops=new Map()
 const kinds=new Set(['stock','counter','pop','cabinet','display','island','show','bag','art','info','pos','kiosk','service'])
 for(const [type,x,z,w,d,angle,h,shop] of f.src.items){
   if(!kinds.has(type))continue
   const y=clamp(h*.83,.81,1.49)
   const q={type,x,z,w,d,angle,y,shop,index:targets.length}
   targets.push(q)
   const k=f.nav.bin(x,z)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(q)
   if(shop){if(!shops.has(shop))shops.set(shop,[]);shops.get(shop).push(q)}
 }
 for(const slot of f.visits){
   const [x,z,az]=slot.q
   let best=Infinity
   for(const p of targets){
     const dx=p.x-x,dz=p.z-z,front=dx*Math.sin(az)+dz*Math.cos(az)
     if(front<=0)continue
     const cross=dx*Math.cos(az)-dz*Math.sin(az),score=front*front+cross*cross*4
     if(score<best){best=score;slot.show6=p}
   }
 }
 f.sights6={targets,shops,grid}
}
// Look ahead along the already computed flow field. No path is popped, reserved or recomputed.
function bend6(a){
 const goal=a.goal,n=a.f?.nav,f=a.field
 if(!n||!goal||!f)return 0
 let face=a.ra,x=a.x,z=a.y
 const dest=Math.hypot(goal[0]-x,goal[1]-z)
 if(dest<.93){
   const target=goal[2]
   return Number.isFinite(target)?arc(target-face)*ease4((1.02-dest)/.42):0
 }
 if(a.via?.length>1){
   const k=a.via[Math.max(0,a.via.length-4)]
   return arc(Math.atan2(n.X[k]-x,n.Y[k]-z)-face)
 }
 let u=n.ids[n.grid(x,z)],sx=x,sz=z,ax=x,az=z
 if(!(u>=0))return 0
 const {deg,X,Y,links,cost}=n
 for(let step=0;step<5&&f[u]>0;step++){
   let best=1e10,v=-1
   for(let j=8*u;j<8*u+deg[u];j++){
     const k=links[j]
     if(f[k]>=f[u])continue
     const s=f[k]+cost[k]+.035*Math.hypot(X[k]-goal[0],Y[k]-goal[1])+.2*dsq(sx-X[k],sz-Y[k])
     if(s<best){best=s;v=k}
   }
   if(v<0)break
   u=v;x=X[v];z=Y[v]
   if(step===1){ax=x;az=z}
 }
 const full=arc(Math.atan2(x-sx,z-sz)-face)
 if(Math.hypot(x-ax,z-az)<.32)return full
 const tan=arc(Math.atan2(x-ax,z-az)-face)
 return Math.abs(tan)<2.6?full*.42+tan*.58:full
}
// Visit the nearest relevant bins only. Never seek a face behind the observer or across a wall.
function encounter6(a,t,g){
 const n=a.f.nav,sx=a.x,sz=a.y,s=Math.sin(a.ra),c=Math.cos(a.ra),k=n.bin(sx,sz)
 let best=1e5,target=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const list=n.bins[i];if(!list)continue
   for(let b of list){
    if(b===a||!b.goal)continue
    let x=b.x-sx,z=b.y-sz,d=x*x+z*z
    if(d>10.24||d<.28)continue
    const along=x*s+z*c,lat=x*c-z*s
    if(along<.32||Math.abs(lat)>1.28||Math.abs(lat)>along*1.47)continue
    const dx=(b.x-b.px)*8,dz=(b.y-b.py)*8
    if(dx*s+dz*c>-.44)continue
    const ahead=along/(a.speed-dx*s-dz*c)
    if(Math.abs(lat+(dx*c-dz*s)*ahead)>1.4)continue
    if(g.peer!==b&&sense6(a,b.id,421)>.38)continue
    const v=d+(g.peer===b?-.9:0)
    if(v<best&&n.line(sx,sz,b.x,b.y,.025)){best=v;target=b}
   }
 }
 return target
}
function display6(a){
 const f=a.f,s=f.sights6,k=f.nav.bin(a.x,a.y),si=Math.sin(a.ra),co=Math.cos(a.ra)
 let best=8,obj=null
 for(let j=k-270;j<=k+270;j+=90)for(let i=j-3;i<=j+3;i++){
   const arr=s.grid.get(i);if(!arr)continue
   for(const p of arr){
     const x=p.x-a.x,z=p.z-a.y,l=x*si+z*co,r=x*co-z*si
     if(l<.18||Math.abs(r)>1.65*l)continue
     const q=l*l+r*r*1.48
     if(q<best&&f.nav.line(a.x,a.y,a.x+x*.55,a.y+z*.55,.015)){best=q;obj=p}
   }
 }
 return obj
}
function glance6(a,t,dt){
 const f=a.f,c=a.motion4||a
 const g=c.attention||(c.attention={next:-1,until:-1,peer:null,desired:0,aim:0,pitch:0,shoulder:0,look:0,kind:'path',target:0})
 if(!f?.sights6)return g
 const k=a.state,walking=!!a.goal&&a.walk>.21,fade=clamp(t-a.since)
 if(g.next<=t||g.act!==k||g.next>t+.25){
   g.act=k;g.next=t+.12
   if(g.side==null||t>g.until){
     const num=(g.index||0)+1;g.index=num
     g.until=t+.56+1.68*sense6(a,num,13)
     g.side=2*sense6(a,num,14)-1;g.choice=sense6(a,num,15);g.shelf=null
   }
   g.turn=walking?bend6(a):0
   g.peer=walking&&Math.abs(g.turn)<.85?encounter6(a,t,g):null
   if(!g.shelf&&g.choice<.35&&(!walking||Math.abs(g.turn)<.25)&&!g.peer)g.shelf=display6(a)
 }
 let kind='path',d=(g.side||0)*.073,e=.035,bias=0,mark=0
 const aim=(x,z,h,label,id)=>{
   const l=x-a.rx,m=z-a.ry
   if(l*l+m*m<.002)return
   d=clamp(arc(Math.atan2(l,m)-a.ra),-.69,.69)
   e=clamp(Math.atan2((a.sit4>.65?.52+.66*a.stature:1.56*a.stature)-h,Math.hypot(l,m))*.62,-.15,.43)
   kind=label;mark=id||0
 }
 const person=(b,label)=>{if(b)aim(b.x,b.y,(b.state==='eat'||b.state==='consult'?.52:.922*b.stature)+.635*b.stature,label,b.id)}
 const wares=o=>{if(o)aim(o.x,o.z,o.y,'display',o.index+1)}
 if(a.reach6?.look){const q=a.reach6.look;aim(q[0],q[2],q[1],'product',9e3)}
 else if(a.target){
   kind='exchange';let other=a.s?.cash||a.station?.order
   if(k.includes('pickup'))other=a.s?.cook||a.station?.pass
   if(a.handover<.22||a.handover>.83)person(other,'customer')
   else aim(a.target[0],a.target[1],a.target[2],'object')
   d+=a.pose===20?-.074:.074
 }else if(k==='chat'){
   let other=a.pair?.list.find(b=>b!==a)
   if(a.speech6?.away){kind='aside';d=(g.side<0?-1:1)*(.31+.13*g.choice);e=.13}
   else{person(other,'partner');d+=g.side*.052}
 }else if(k==='look'||k==='browse'&&a.goal&&dsq(a.goal[0]-a.rx,a.goal[1]-a.ry)<.39){
   wares(a.slot?.show6);d+=g.side*.20
   if(a.pose===22){d=.12;e=.42;kind='product'}
 }else if(k==='eat'){
   if(a.service6&&t<a.service6.end){person(a.service6.who,'server');bias=.13*Math.sign(d)}
   else if(a.mouth6?.rest&&g.choice<.54){kind='room';d=g.side*.51;e=.028}
   else{kind='dish';e=.34-.21*(a.mouth6?.lift||0);d=.105+g.side*.09}
 }else if(k==='consult'||k==='at_consult'){
   person(k==='consult'?a.slot?.agent:a.station?.owner,'consult');d+=g.side*.095
 }else if(k==='order'||k.startsWith('at_')||k==='help'){
   person(a.s?.cash||a.station?.order,'customer')
   d+=g.side*.115;e+=g.choice<.25?.19:0
 }else if(k==='line'||k==='ready'){
   const list=a.s?.fifo||a.station?.fifo,pos=list?.indexOf(a)
   if(g.choice<.24&&g.shelf)wares(g.shelf)
   else{person(pos>0?list[pos-1]:a.s?.cash||list?.[0],'queue');d+=g.side*.143}
 }else if(walking){
   if(g.peer&&g.peer.f===f){
     person(g.peer,'passer')
     d=clamp(d*1.12,-.41,.41);e+=.015
   }else if(Math.abs(g.turn)>.225){
     d=clamp(g.turn*.97,-.435,.435);kind='bend';e=.022
   }else if(g.shelf&&g.choice<.18){wares(g.shelf);d*=.56}
   else d+=clamp(g.turn,-.09,.09)
 }else if(g.shelf)wares(g.shelf)
 else{kind='idle';d=g.side*.255;e=.046+.12*g.choice}
 // Approaching the final point, first check the clear path to the feet,
 // then look up at the counter, merchandise or chair as the last step begins.
 // This uses travel time, so a slow guest does not stare sideways for two steps.
 if(a.goal&&Number.isFinite(a.goal[2])){
   const x=a.goal[0]-a.rx,z=a.goal[1]-a.ry,l=Math.sqrt(x*x+z*z),eta=l/a.speed
   const facing=arc(a.goal[2]-a.ra)
   if(eta<1.74&&Math.abs(facing)>.42&&(l<.34||Math.abs(arc(Math.atan2(x,z)-a.ra))<.47)){
     const near=ease4((.87-eta)/.26),clear=ease4((1.74-eta)/.46)
     let turn=clamp(facing,-.43,.43)
     if(near>.2&&k==='browse'&&a.slot?.show6){
       const o=a.slot.show6
       const shelf=arc(Math.atan2(o.x-a.rx,o.z-a.ry)-a.ra)
       if(shelf*facing>0)turn=clamp(.72*facing+.28*shelf,-.43,.43)
       mark=o.index+1;kind='display'
     }else kind=near>.1?'bend':'path'
     d=lerp(d,turn*near,clear)
     e=lerp(e,.108-.07*near,clear*.75)
   }
 }
 const filter=(q,r,w,v)=>q+clamp((r-q)*(1-Math.exp(-dt*w)),-v*dt,v*dt)
 g.kind=kind;g.target=mark;g.desired=d
 g.aim=filter(g.aim,clamp(d,-.56,.56),12.4,2.55)
 g.pitch=filter(g.pitch,e,8.25,1.2)
 g.shoulder=filter(g.shoulder,bias+clamp(d,-.47,.47)*(walking?(kind==='bend'?.045:.19):.29),5.4,.75)
 return g
}

// A common clock is essential. Scene cuts, repeated frames and delayed cameras
// must find the same answer as a camera that watched the entire transaction.
function beat6(a,t){
 const k=a.state,life=a.due-t,age=Math.max(0,t-a.since),key=Math.round(a.since*8)
 let mode=a.pose
 if(k!=='chat')a.speech6=null
 if(k!=='eat')a.mouth6=null
 if(k!=='look')a.look6=null
 if(k==='eat'){
    let e=a.mouth6
    if(!e||e.key!==key){
      const ahead=a.since<0?1.5*sense6(a,key,71):0
      a.mouth6=e={key,index:0,start:1.65+1.9*sense6(a,key,63)-ahead,factor:.9+.22*sense6(a,0,69)}
    }
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++}
        const j=e.index+key
        const rest=(e.index%3===Math.floor(3*sense6(a,key,72)))
        const interval=rest?8.7+3.25*sense6(a,j,65):3.57+1.96*sense6(a,j,66)
        e.next=e.start+interval*e.factor
        e.duration=2.26+.60*sense6(a,j,68)
        e.sip=(e.index+Math.floor(sense6(a,key,70)*4))%4===3
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.duration)
    e.lift=ease4((u-.129)/.291)*ease4((.925-u)/.323)*ease4((life-2.13)/.61)
    e.scoop=ease4(u/.094)*ease4((.273-u)/.137)
    e.rest=u>=.988||u<.045
    a.gesture=u
    return e.sip?16:18
 }
 if(k==='chat'){
    let list=a.pair?.list||[a],primary=list[0]||a,side=list[1]===a?1:0
    let e=a.speech6
    if(!e||e.key!==key)a.speech6=e={key,start:.09,index:0,talker:+(sense6(primary,key,88)<.5)}
    if(e.next==null||age>e.next){
      do{
        if(e.next!=null){e.start=e.next;e.index++;e.talker^=1}
        const j=key+e.index
        const long=sense6(primary,j,91)
        e.length=1.26+2.53*long*long
        e.gap=.205+.461*sense6(primary,j,87)
        e.next=e.start+e.length+e.gap
        e.offset=.06+.24*sense6(a,j,93)
        e.gain=.077+.091*sense6(a,j,95)
      }while(age>e.next)
    }
    const u=clamp((age-e.start)/e.length),answer=e.talker===side
    const bye=life<.73,turn=answer&&age>=e.start&&u<1&&!bye
    e.away=!bye&&((answer&&u>.25+e.offset&&u<.61+e.offset)||(!answer&&u>.44-e.offset&&u<.71-e.offset))
    e.nod=bye?.139*Math.sin(PI*ease4(life/.73)):!answer?e.gain*ease4((u-.7)/.22)*ease4((e.next-age)/.34):.03*Math.sin(TAU*u)
    e.bye=bye?ease4(life/.19)*ease4((.73-life)/.19):0
    e.lift=turn?ease4(u/.22)*ease4((1-u)/.32):0
    e.intensity=.5+.5*Math.sin((1.35+.35*e.gain)*TAU*u+.3)
    a.gesture=u
    return turn||e.bye>.2&&side===0?15:10
 }
 if(k==='look'&&a.touch7)return 10
 if(k==='look'){
   let o=a.look6
   if(!o||o.key!==key){
      const span=a.due-a.since
      let start=Math.min(span*.4,.68+.84*sense6(a,key,111))
      a.look6=o={key,start,end:Math.min(span-.32,start+1.5+1.47*sense6(a,key,113)),take:sense6(a,key,115)>.15}
   }
   a.gesture=clamp((age-o.start)/(o.end-o.start))
   return o.take&&age>o.start&&age<o.end?22:19
 }
 if(k==='consult')return 11
 return mode
}

function floatMap(T,a,w,h){
 const tx=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType)
 tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true
 return tx
}
function haircut(a){
 const style=a.look[7]
 if(a.look[6]>0)return style===2?(a.seed>4.56?5:2):a.seed<1.62?6:a.seed>4.16?1:0
 if(style===0&&a.seed>2.95)return 6
 if(style===4&&a.seed<2.9)return 5
 if(style===1&&a.seed<3.)return 7
 return style
}
// One solve per drawn guest. Local metres: +Y up, +Z forward. 24 row-major affine frames.
// 0 pelvis, 1 chest, 2 head, 3..8 legs, 9..14 arms, 15 skirt, 16 tray/tote,
// 17 drink, 18 card, 19 bowl, 20 contact, 21 neck, 22/23 shoulder sockets.
const LEGMAX=.844705
const JOINTS=24, ROW=JOINTS*12
function createRig(){
 const {sin,cos,abs,sqrt,max,min,floor}=Math
 // Reuse temporaries across people. Only the affine palette is persistent.
 let ptr=0
 const pool=Array.from({length:640},()=>[0,0,0])
 function v(x=0,y=0,z=0){let a=pool[ptr++];a[0]=x;a[1]=y;a[2]=z;return a}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const add=(a,b,t=1)=>v(a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t)
 const diff=(a,b)=>add(a,b,-1),mul=(a,t)=>v(a[0]*t,a[1]*t,a[2]*t)
 const mix=(a,b,t)=>v(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t))
 const cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
 const unit=a=>mul(a,1/sqrt(max(.000000001,dot(a,a))))
 function smooth(l,h,x){let t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
 function rot(a,pitch,yaw){
   let s=sin(pitch),c=cos(pitch),z=s*a[1]+c*a[2],u=sin(yaw),w=cos(yaw)
   return v(w*a[0]+u*z,c*a[1]-s*a[2],w*z-u*a[0])
 }
 function ik(a,b,l,r,pole,arm){
   let dir=diff(b,a),d=sqrt(max(1e-9,dot(dir,dir))),axis=mul(dir,1/d)
   // Solve only on the reachable annulus. Alter the endpoint, never a bone.
   const reach=clamp(d,Math.abs(l-r)+.002,arm?l+r-.0009:LEGMAX)
   if(d!==reach){
     for(let n=0;n<3;n++)b[n]=a[n]+axis[n]*reach
     d=reach
   }
   let mid=(l*l-r*r+d*d)/(2*d),e=add(pole,axis,-dot(axis,pole))
   if(dot(e,e)<1e-7)e=add([0,-1,0],axis,axis[1])
   return add(add(a,axis,mid),unit(e),sqrt(max(0,l*l-mid*mid)))
 }
 // 14F dining chairs only. Match the chair to its real slab once per floor.
 const tables43=/[?&]people43=0(?:&|$)/.test(globalThis.location?.search||'')?null:new WeakMap()
 function chair43(f,j){
   let seats=tables43.get(f)
   if(!seats){
     seats=[];tables43.set(f,seats)
     const slabs=f.src.items.filter(b=>b[0]==='solid'&&b[3]===2.4&&b[4]===.8&&!b[5])
     for(const q of f.p.seats){
       const c=f.src.chairs[q[3]]
       if(!c)continue
       const dir=cos(c[2])<0?-1:1
       const t=slabs.find(b=>abs(b[1]-q[0])<b[3]/2&&(b[2]-q[1])*dir>b[4]/2&&(b[2]-q[1])*dir<1)
       // floor-14F: cushion centre +.009, depth d-.029. Measure from seated hips.
       if(t)seats[q[3]]={x:t[1],z:t[2],dir,lip:(c[1]-q[1])*dir+c[5]*.5-.0055}
     }
   }
   return seats[j]
 }
 const temps=[{},{}]
 const XX=[1,0,0],YY=[0,1,0],ZZ=[0,0,1]
 function solve(a,time,out,i){
   ptr=0
   const H=a.stature,W=a.build,root=a.ra,co=cos(root),si=sin(root),data=a.look
   const t=time+a.seed,walk=a.walk,q=a.phase,mode=a.pose,blend=a.blend,phase=a.handover||0
   const variant=(a.seed*4.734)%1,mc=a.motion4
   // The previous solved pose belongs to this person, never to an instance slot.
   const prev=a.actor4,delta=prev?time-prev.t:1
   const continuing=delta>=0&&delta<=.22
   const carry=continuing?prev:{arms:[{},{}]}
   const dt=continuing?delta:1
   const gaze=glance6(a,time,dt)
   const poseNow=mc?.channels
   const blendIn=mc?.lastMix??1
   const turnBack=continuing?arc(carry.yaw-root):0
   const track=(v0,v1,rate)=>continuing?v0+clamp(v1-v0,-rate*dt,rate*dt):v1
   const range=(v0,v1,rate)=>continuing?v0+clamp(arc(v1-v0),-rate*dt,rate*dt):v1
   function write(j,o,x,y,z,scale=H){
     let k=i*ROW+j*12
     for(let m=0;m<3;m++){
       let b=m===0?x:m===1?y:z
       out[k+m]=(b[0]*co+b[2]*si)*scale
       out[k+4+m]=b[1]*scale
       out[k+8+m]=(b[2]*co-b[0]*si)*scale
     }
     out[k+3]=a.rx+(o[0]*co+o[2]*si)*H;out[k+7]=o[1]*H;out[k+11]=a.ry+(o[2]*co-o[0]*si)*H
   }
   function frame(j,o,p=0,y=0,scale=H){write(j,o,rot(XX,p,y),rot(YY,p,y),rot(ZZ,p,y),scale)}
   function segment(j,start,end,width){
     let line=diff(end,start),ax=unit(line)
     let u=abs(ax[0])>.999?ZZ:XX
     // Use a stable frame near a horizontal forearm.
     let x=unit(add(u,ax,-dot(u,ax))),z=cross(ax,x)
     write(j,start,mul(x,width),line,mul(z,width))
   }
   function follow(key,goal,rate){
     const last=carry[key]
     if(!continuing)return carry[key]=goal
     return carry[key]=last+clamp((goal-last)*(1-Math.exp(-dt*11)),-rate*dt,rate*dt)
   }
   // The carrying hand remains under the tray. Release both arms by the
   // final step, once the tray has been placed on the reserved tabletop.
   const approach=mode===14&&a.state==='toSeat'&&a.goal
   const setDown=approach?smooth(.66,.22,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const gait=sampleStep
   function cmd(ch,k){
     let rest=poseNow?poseNow[4*ch+k]:lerp(poses[10][ch][k],poses[mode][ch][k],blend)
     return lerp(rest,gait(mc?.armPhase??q,ch,k)*(k===0&&ch!==3?a.swing*(1+(ch===1?1:-1)*(a.asym||0))*clamp(a.speed/1.124,.84,1.13):1),mode===14&&ch!==3?approach?(ch===1?setDown:1)*walk:0:mode===21&&ch===2?.19*walk:walk)
   }
   const breath=sin(time*(1.29+.48*variant)+a.seed),spring=sin(q*TAU)*walk
   const sit=a.sit4??cmd(3,2),lean=sin(t*(.841+.293*variant)+.17*sin(time*1.2))
   const line=['line','waitPair','rest','ready','bell','idle','view'].includes(a.state)
   const waiting=line&&a.role==='guest'&&!a.goal
   const tote=!!a.hasBag&&!a.target
   const slot=Math.floor(sense6(a,0,160)*5)
   const pose6=waiting?(tote?0:slot):-1
   const phone=pose6===1,armsFold=pose6===2
   const restSpan=17+17*sense6(a,0,161)
   const pattern=(time/restSpan+2*sense6(a,0,162))%2
   const restDir=sense6(a,0,163)>.5?1:-1
   const waitShift=smooth(0,.07,pattern)-smooth(1,1.07,pattern)-.5,stand6=line||a.state==='chat',guest6=a.role==='guest'
   const counter=carry.count6=track(carry.count6,(stand6?waitShift*restDir*(guest6?.7+.3*sense6(a,0,1632):.4):.34*lean)*(1-walk)*(1-sit)*(a.lift5?0:1),1.3)
   const step6=carry.step6=track(carry.step6,stand6&&guest6&&!a.lift5?2*waitShift*restDir*(1-walk)*(1-sit):0,1.6)
   const watchLine=line?clamp(gaze.aim,-.37,.37):0
   a.waitPose6=pose6
   if(phone){gaze.pitch=max(gaze.pitch,lerp(.60,.52,clamp(a.walk||0)));gaze.aim*=.35}
   const till6=a.station||a.s,bench6=!a.goal&&till6?.top&&till6.counter?[...till6.counter,till6.top]:null
   const exch=!!(a.target&&[12,13,20].includes(mode)),hand0=mode===20?0:1,xm=exch&&a.xs6?(a.xs6>0?1:0):hand0,mir=xm===hand0?1:-1 // xm = 주고받는 손(짐 없는 손)
   const tray=exch&&a.state.includes('pickup')&&!a.cup6,card=exch&&a.state.includes('pay'),bag=exch&&(a.state.includes('bag')||a.cup6)
   const serving=exch&&!tray&&!card&&!bag,received=mode===20,two=tray||mode===14
   const eat=mode===16||mode===18
   const dining=eat&&a.state==='eat'&&a.slot?.q
   const remain=dining?max(0,a.due-time):99
   const collect=dining?smooth(2.48,1.7,remain):0
   const clearing=dining?smooth(1.38,.27,remain):0
   const engaged=exch?(a.offer5??blend):0,free=a.free5||0
   const fold=a.fold5||0
   const presenting=exch?Math.max((a.turn5??blend),a.target?.kind37?smooth(.08,.39,phase)*(1-smooth(.60,.84,phase)):0):0
   const sip=a.mouth6?.lift||0
   const drink=mode===16?sip*sit:0,bite=mode===18?sip*sit:0
   const drive=clamp(gait(q,0,0)*4,-1,1)*walk,pelvis=-.075*drive+.057*counter
   let pitch=cmd(3,0)+(a.bow36||0)+(a.lean||0)*walk+.0075*breath+.016*abs(counter)
   if(eat)pitch=lerp(pitch,.121+.078*bite-.15*drink+.044*(a.mouth6?.scoop||0),sit)
   const chestDrive=sin(TAU*(q+.221))*.060
   let yaw=lerp(cmd(3,1),chestDrive,walk)-.063*counter+gaze.shoulder
   // Keep the support feet fixed. Offset the ribcage towards the partner,
   // away from the counter, or a little to one side of the plate.
   const bias6=sense6(a,0,164),sign6=bias6<.5?-1:1
   const relaxed6=sense6(a,0,1631)<.18
   if(line)yaw=(relaxed6?.016:sign6*(.128+.16*variant))+.53*gaze.shoulder-.071*counter
   if(a.state==='chat')yaw=sign6*(.155+.145*variant)+.51*gaze.shoulder+.049*(a.speech6?.lift||0)
   if(dining)yaw=((relaxed6?.012:sign6*(.102+.124*variant))+.34*gaze.shoulder)*(1-collect)
   if(a.bow38)pitch+=.245*a.bow38
   if(a.speech6)pitch+=a.speech6.nod*.21+.048*a.speech6.lift
   const bow=4*sit*(1-sit)
   const nextPay=a.state==='order'||a.state==='at_order'
   const beforePay=nextPay?smooth(.82,.3,a.due-time):
      a.state==='queue'&&!a.s?.food&&a.s?.fifo[0]===a&&a.goal?smooth(.73,.18,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry)):0
   const staff6=exch&&a.role!=='guest'
   if(exch){pitch=.026+(staff6?.214+.041*variant:.123)*presenting+(globalThis.Audit37&&a.target?.kind37?Math.min(staff6?.30:.435,Math.max(0,(Math.hypot(a.target[0]-a.rx,a.target[1]-a.ry)/H-.48)*1.36))*Math.max(presenting,smooth(.06,.39,phase)*(1-smooth(.61,.91,phase))):0);yaw=(received?.112:-.125)*presenting}
   if(beforePay)pitch=lerp(pitch,.075,beforePay)
   pitch=globalThis.Audit38B?.bend(a,time,pitch)??pitch
   const still=follow("pitch",pitch,exch||a.state==="serve"||a.state==="clean"?1.71:.69)
   pitch=lerp(still,.698,fold)
   yaw=follow("chest",yaw,1.07)*(1-.78*fold)
   // Stance, load transfer and swing are solved in that order. Leg lengths
   // are fixed. Breathing belongs above the hips, never in the support chain.
   const seq=a.four,u=seq?.tempo||0, power=seq?.power||0
   const hip=v(carry.shift=track(carry.shift,(counter*.090+.024*(a.sway||1)*spring)*(exch?1-blend:1),.195),0,-.091*(a.back5||0)+.053*(a.exit5||0)-.012*bow)
   const approach6=follow("forward6",(staff6?.038*presenting:0)+(a.target?.kind37?Math.min(.092,Math.max(0,(Math.hypot(a.target[0]-a.rx,a.target[1]-a.ry)/H-.53)*.47))*smooth(.04,.37,phase)*(1-smooth(.61,.93,phase)):0),.39)
   hip[2]+=approach6
   const bank=.0052*spring*power+.015*counter
   const feet=temps
   function ankleAt(f,r){
     const piv=r>0?-.0517:.169
     const o=add(v(f.x,f.h,f.z),rot(v(0,-piv*sin(r),piv*(1-cos(r))),0,f.tw))
     const ankle=add(o,rot(v(0,.081,0),-r,f.tw))
     f.r=r;f.o=o;f.ankle=ankle
     f.h2=(hip[0]+f.base[0]-ankle[0])**2+(hip[2]+f.base[2]-ankle[2])**2
   }
   function leg2(deg){return .432*.432+.413*.413+2*.432*.413*cos(deg*PI/180)}
   // A C1 soft endpoint on pelvis reach requests, never on a planted shoe.
   function soften(d){
      const start=.8438,tail=LEGMAX-start
      return d<=start?d:start+tail*(1-Math.exp((start-d)/tail))
   }
   const table43=sit>0&&tables43&&a.chair>=0&&!a.wheel36&&a.f?.key==='14F'&&chair43(a.f,a.chair)
   const tuck43=table43?smooth(.06,.78,sit):0
   for(let m=0;m<2;m++){
     const s=m?1:-1,ph=q+(m?0:.5),f=a.foot?.[m],foot=feet[m]
     foot.base=rot(v(.086*s*W,bank*s,0),0,pelvis)
     if(f){
       const dx=f.x-a.rx,dz=f.y-a.ry
       foot.x=(dx*co-dz*si)/H;foot.z=(dx*si+dz*co)/H;foot.h=f.h;foot.tw=f.yaw
     }else{
       foot.x=.089*s*W;foot.z=lerp(lerp(-.024*s,gait(ph,0,0)*a.stride,walk),.337,sit)
       foot.h=gait(ph,0,1)*walk;foot.tw=0
     }
     const ease6=smooth(.35,.95,-s*step6) // 쉬는 발
     foot.tw+=s*.20*ease6;foot.z+=.045*ease6;foot.h+=.08*ease6*(1-ease6)
     let roll=f?f.roll:gait(ph,0,2)*walk
     if(tuck43){
       // Place the shin ahead of the cushion. Keep the shoe clear of the .079 post
       // and support it on the .038-high base only where the sole overlaps it.
       const b=table43,depth=(b.z-a.ry)*b.dir,x=.089*s*W
       const z=min(b.lip+.078*H*W,depth-.050-.176*H)*sit
       const post=abs(abs(a.rx+x*H*b.dir-b.x)-.25)
       const stand=(1-smooth(.1525+.067*H,.159+.067*H,post))*smooth(-.03,0,z+.175*H-(depth-.274))
       foot.x=lerp(foot.x,x,tuck43);foot.z=lerp(foot.z,z/H,tuck43)
       foot.h=lerp(foot.h,.038*stand/H,tuck43)
       foot.tw*=1-tuck43;roll*=1-tuck43
     }
     ankleAt(foot,roll)
   }
   const loaded=seq?.leader||0
   const stanceLeg=feet[loaded],personal=.72*cos(3*a.seed+.8)
   let hipY=.925-.019*Math.abs(counter)
   if(power>.00001){
     // 0 = new heel, .23 = end of double support, .70 = mid to terminal extension.
     const kneeDeg=5.35+personal+11.6*smooth(0,.27,u)-11.85*smooth(.27,.727,u)+12.05*smooth(.733,1,u)
     const length=soften(sqrt(leg2(kneeDeg)))
     const g=stanceLeg
     const height=g.ankle[1]+sqrt(max(.035,length*length-g.h2))-g.base[1]
     const endStep=Math.min(seq.length*.499/H,.32)
     // Above a normal shopping pace the front step reaches the 32 cm
     // projection cap. Let the rear heel lift a little earlier as the new
     // heel arrives. Fade in over speed, with no change to the route.
     const earlyLift=.012*smooth(1.26,1.54,a.speed)
     const touchdown=.0929+earlyLift+sqrt(max(.05,.8441*.8441-(endStep-.0355)**2))
     const landing=smooth(.753,1,u)
     hipY=lerp(hipY,lerp(Math.min(.922,height),touchdown,landing*.80),power)
   }
   hipY=lerp(hipY,(a.seatH||.451)/H+.069,sit)
   // During transfer the old foot rolls about its fixed ball. Solve the
   // ankle arc for the unloading knee, rather than dropping both hips.
   if(power>.01&&seq.ds>0&&(u<=seq.ds||u>.60)){
     const trail=feet[u>.60?loaded:1-loaded],ax=sin(trail.tw),az=cos(trail.tw)
     const dx=hip[0]+trail.base[0]-trail.x-.169*ax,dz=hip[2]+trail.base[2]-trail.z-.169*az
     const dy=hipY+trail.base[1],proj=dx*ax+dz*az
     if(proj>-.15){
      const A=.169*proj-.081*dy,B=.081*proj+.169*dy
      const k=u>.60?5.3+personal+13.15*smooth(.724,1,u):17.4+22.6*smooth(-.15,1,u/seq.ds)
      const D=leg2(k)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
      const arcRoll=Math.acos(clamp(D/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
      ankleAt(trail,lerp(trail.r,-clamp(arcRoll,0,1.08),power))
     }
   }
   let limit=hipY
   for(let m=0;m<2;m++){
     const foot=feet[m]
     if(a.foot&&!a.foot[m].on)continue
     const ceiling=foot.ankle[1]+sqrt(max(.01,LEGMAX*LEGMAX-foot.h2))-foot.base[1]
     if(ceiling<limit)limit=ceiling
   }
   hipY=hip[1]=carry.hip=track(carry.hip,max(hipY-.048,limit),.85/H)
   // Keep weight on the loaded leg during an abrupt reversal. If a toe
   // roll alone cannot reach, move the pelvis toward the pivot first.
   let offsetX=0,offsetZ=0
   if(a.foot && sit<.17){
     for(let m=0;m<2;m++)if(a.foot[m].on){
       const f=feet[m],p=f.base
       const u=hip[0]+p[0]-f.x,w=hip[2]+p[2]-f.z
       if(u*u+w*w<.086)continue
       // A pivot may point away from the intended travel vector. At that
       // angle the optimum ball roll can be much smaller than 54 degrees.
       const along=u*sin(f.tw)+w*cos(f.tw)-.169,height=hipY+p[1]
       const best=clamp(Math.atan2(.081*along+.169*height,.081*height-.169*along),.06,1.051)
       const sh=.169*(1-cos(best))+.081*sin(best)
       const dx=u-sin(f.tw)*sh,dz=w-cos(f.tw)*sh
       const dy=height-.169*sin(best)-.081*cos(best)
       const lateral=sqrt(dx*dx+dz*dz)
       const reach=sqrt(max(.01,(LEGMAX-.0001)*(LEGMAX-.0001)-dy*dy))-(along<-.255?.034:0)
       if(lateral>reach){
         const q=min(.165,lateral-reach)/lateral
         offsetX=-q*dx;offsetZ=-q*dz
       }
     }
   }
   hip[0]+=(carry.ox=track(carry.ox,offsetX,.88))
   hip[2]+=(carry.oz=track(carry.oz,offsetZ,.88))
   // The neck follows the support change with a damped chest rotation.
   if(continuing&&carry.prevPitch!=null&&dt>0){
      const v=(pitch-carry.prevPitch)/dt,z=carry.vPitch||0
      const next=z+clamp(v-z,-dt*17.8,dt*17.8)
      pitch=carry.prevPitch+dt*next
      carry.vPitch=next
   }else if(!continuing)carry.vPitch=0
   carry.prevPitch=pitch
   const R7=a.reach6,k7=R7?R7.k:0
   if(k7){pitch=lerp(pitch,R7.pitch,k7);yaw=lerp(yaw,R7.yaw,k7);hipY=hip[1]=lerp(hipY,.925-R7.drop,k7);hip[0]*=1-k7;hip[2]=lerp(hip[2],R7.back,k7);carry.prevPitch=pitch;carry.vPitch=0;carry.pitch=pitch;carry.chest=yaw;carry.hip=hipY;carry.shift=hip[0]}
   if(globalThis.Audit38B?.waist&&a.f){
     ;[pitch,yaw]=globalThis.Audit38B.waist(a,time,hip,pitch,yaw)
     hipY=hip[1];carry.prevPitch=pitch
   }
   let roll=(1-k7)*follow("roll",((a.motion4?.tilt||0)-.016*spring+.050*counter)*(1-sit),.32)
   if(exch)roll=globalThis.Audit38B?.bagRoll?.(a,xm,phase,roll)??roll
   function spine(u){
     let d=rot(u,pitch,0)
     return rot(v(d[0]*cos(roll)+d[1]*sin(roll),d[1]*cos(roll)-d[0]*sin(roll),d[2]),0,yaw)
   }
   write(0,hip,rot(v(1,bank/.086,0),0,pelvis),rot(v(-bank/.086,1,0),0,pelvis),rot(ZZ,0,pelvis));write(1,hip,spine(XX),spine(YY),spine(ZZ))
   const body=(x,y,z)=>add(hip,spine(v(x,y,z)))
   const focus=exch?presenting:mode===15?.81:mode===14?.55:sit>.5?.69:walk*.52
   const glance=clamp((gaze.desired-gaze.aim)*3,-1,1)
   const nod=(a.nod35||0)+(a.speech6?.nod||0)+.009*breath-.009*spring
   let headPitch=lerp(gaze.pitch-.62*pitch+nod,-.32,fold)
   let headYaw=clamp(gaze.aim-yaw+(gaze.kind==='path'?.24*(mc?.lead||0):0),-.68,.68)
   if(dining)headPitch+=.19*bite // 국자 손만 올리지 않고 고개를 살짝 숙임
   headPitch=carry.hp=track(carry.hp,headPitch,1.13)
   headYaw=carry.hy=range(carry.hy,headYaw,2.13)
   const headAxis=u=>spine(rot(u,headPitch,headYaw))
   write(2,body(0,.517,.007),headAxis(XX),headAxis(YY),headAxis(ZZ))
   frame(21,hip,pitch,yaw+.32*headYaw)
   // Flare the hem towards the leading thigh without displacing its waistband.
   let kneeAngle=0;frame(20,v())
   const plane=exch?arc(a.a-root):0,forward=rot(ZZ,0,plane)
   let anchor=v(.004*spring,hipY+.114+.003*breath,.371)
   if(approach){
     anchor=v(-.119*W,hipY+.128+.002*breath,.349)
     const angle=approach[2]||0
     const x=approach[0]+.501*sin(angle)-a.rx,z=approach[1]+.501*cos(angle)-a.ry
     anchor=mix(anchor,v((co*x-si*z)/H,.759/H,(si*x+co*z)/H),setDown)
   }
   if(bag||card)anchor=v((card?.136:-.136)*mir,hipY+(bag?.225:.166),.359)
   if(serving)anchor=v(.094,hipY+.116,.33)
   if(exch){
     let u=a.target[0]-a.rx,w=a.target[1]-a.ry
     let target=v((co*u-si*w)/H,(a.target[2]+(tray?.039:bag?.105:card?.030:0))/H,(si*u+co*w)/H)
     anchor=mix(anchor,target,globalThis.Audit37&&phase>=.42&&phase<=.58?1:smooth(0,1,blend))
   }
   // At a deep counter the guest presents the card and withdraws it on the same side.
   const show37=card&&Math.hypot(a.target[0]-a.x,a.target[1]-a.y)>.681
   const owner=show37?!received:serving?phase<.81:received===(phase>=.5)
   let prop=two&&(!exch||owner)?1:mode===21||bag&&owner?2:card&&owner?3:serving&&owner?4:eat?(mode===16?5:6):mode===22?7:0
   let orientation=approach?setDown*arc((approach[2]||0)-root):plane-(received?PI*smooth(0,1,blend):0)
   // Seat-local anchor: the bowl, cup and tray never appear at separate times.
   // Move the hands in first, then lift the tray off the table after the lean.
   if(dining){
     const u=dining[0]+.419*sin(dining[2])-a.rx,w=dining[1]+.419*cos(dining[2])-a.ry
     const seat=v((co*u-si*w)/H,.759/H,(si*u+co*w)/H)
     anchor=mix(seat,v(.004*spring,hipY+.114+.003*breath,.371),clearing)
     anchor[1]=max(.759/H,anchor[1]+.052*sin(PI*clearing))
     // Draw the loaded tray towards the waist before lifting it.
     anchor[2]-=(.135/H)*smooth(1.86,1.43,remain)*(1-.64*clearing)
     orientation=arc(dining[2]-root)*(1-clearing)
     if(collect>.6||a.sit4<.92)prop=1
   }
   const onTray=(x,y,z)=>add(anchor,rot(v(x,y,z),0,orientation),1/H)
   if(phone)prop=3
   if(globalThis.ANSArm41&&(a.ride6||a.state==='gate'||a.state==='liftWait'||a.state==='liftIn')&&!a.tray&&!a.hand7&&!a.target&&!phone)prop=0
   if(tote&&prop===2)prop=0
   const plate=onTray(.043,.011,-.012),cup=onTray(-.119,.011,.016)
   const lip=add(body(0,.517,.007),headAxis(v(0,.056,.102)))
   // Utensil hand is the one nearest the bowl. Use a small arc over the rim.
   const serveSpoon=unit(mix(v(-.72,-.43,.54),v(-.49,.96,-.42),bite))
   const dip=a.mouth6?.scoop||0
   const spoonTip=mix(add(plate,v(.006,.030+.081*(1-dip),-.010)),lip,bite)
   spoonTip[1]+=.054*sin(PI*bite)
   const spoonGrip=add(spoonTip,serveSpoon,-.128)
   const sipBase=mix(cup,add(lip,v(-.036,-.066,.076)),drink)
   sipBase[1]+=.048*sin(PI*drink)
   let offPalm
   let palm,grip
   for(let m=0;m<2;m++){
     let s=m?1:-1,k=3+m*3,ph=q+(m?0:.5),f=a.foot?.[m]
     let {ankle,o,tw}=feet[m];const base=add(hip,feet[m].base)
     let r=feet[m].r
     // Use one continuous flexion peak instead of three independent height
     // keys. The free ankle follows the arc, without changing support height.
     if(f && f.swing>=0 && power>0){
       const fLocal=feet[m],t=f.swing
       const theta=t<.395 ? 40+(21+personal)*smooth(0,.395,t) : 61+personal-55.65*smooth(.395,.993,t)
       const clearance=.0023+.007*smooth(0,.19,t)*(1-smooth(.79,1,t))
       // Recover the foot first, keeping the toe clear without folding the
       // knee twice. If the ankle arc is low, reduce the shoe pitch.
       if(r<0){
         const dx=base[0]-fLocal.x-.169*sin(tw),dz=base[2]-fLocal.z-.169*cos(tw)
         const dy=base[1]-clearance,along=dx*sin(tw)+dz*cos(tw)
         const A=.169*along-.081*dy,B=.081*along+.169*dy
         const val=leg2(theta)-dx*dx-dy*dy-dz*dz-.169*.169-.081*.081
         const bound=Math.acos(clamp(val/(2*sqrt(A*A+B*B)),-1,1))-Math.atan2(B,A)
         if((r < -bound || t<.19) && along>-.11) {
            r=lerp(r,-clamp(bound,0,1.08),power*(r < -bound?1:1-smooth(.006,.19,t)))
            ankleAt(fLocal,r);o=fLocal.o;ankle=fLocal.ankle
         }
       }
       const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
       const aim=base[1]-sqrt(max(.01,leg2(theta)-horizontal))
       const delta=max(-o[1],aim-ankle[1])
       const diff=max(delta,clearance-f.h)*power
       ankle[1]+=diff;o[1]+=diff
     }
     // At a loaded contact lift the heel around a fixed toe. The pivot is
     // still the same point on the ground even when the body turns away.
     if(f?.on&&(r<.10||!power)&&(base[0]-ankle[0])**2+(base[1]-ankle[1])**2+(base[2]-ankle[2])**2>LEGMAX*LEGMAX){
       const src=feet[m],ax=sin(tw),az=cos(tw)
       const u=(base[0]-src.x)*ax+(base[2]-src.z)*az-.169
       let lo=0,hi=clamp(Math.atan2(.081*u+.169*base[1],.081*base[1]-.169*u),.06,1.051)
       for(let pass=0;pass<8;pass++){
         const u=(lo+hi)*.5,sh=.169*(1-cos(u))+.081*sin(u)
         const square=(base[0]-src.x-ax*sh)**2+(base[1]-.169*sin(u)-.081*cos(u))**2+(base[2]-src.z-az*sh)**2
         if(square>(LEGMAX-.00005)*(LEGMAX-.00005))lo=u;else hi=u
       }
       r=-hi
       o[0]=src.x+ax*.169*(1-cos(hi));o[1]=.169*sin(hi);o[2]=src.z+az*.169*(1-cos(hi))
       ankle[0]=o[0]+ax*.081*sin(hi);ankle[1]=o[1]+.081*cos(hi);ankle[2]=o[2]+az*.081*sin(hi)
     }
     // If an avoidance turn strands the old foot, unweight it early. Release
     // it vertically and take a recovery step instead of stretching the shin.
     const horizontal=(base[0]-ankle[0])**2+(base[2]-ankle[2])**2
     const release=max(0,base[1]-ankle[1]-sqrt(max(.01,LEGMAX*LEGMAX-horizontal)))
     ankle[1]+=release;o[1]+=release
     const heel=diff(o,ankle),knee=ik(base,ankle,.432,.413,ZZ)
     o[0]=ankle[0]+heel[0];o[2]=ankle[2]+heel[2]
     kneeAngle+=.5*Math.atan2(knee[2]-base[2],base[1]-knee[1]);segment(k,base,knee,W);segment(k+1,knee,ankle,W);frame(k+2,o,-r,tw)
     let j=m+1,theta=cmd(j,0)+.012*sin(t*1.43+s),phi=theta+cmd(j,1)+(a.elbow||0)*walk+cmd(j,3)*sin(t*4.71)
     if(free>0||exch){
       const soft=exch?1:free
       theta=lerp(theta,-.088-.068*fold,soft)
       phi=lerp(phi,.148+.196*fold,soft)
     }
     if(line){theta+=.058*counter*s;phi+=.051*watchLine*s}
     if(mode===22)theta+=blendIn*sin(t*2.6)*.19
     if(mode===17)theta+=blendIn*.113*sin(t*3.6+s)
     if(a.speech6){
       const e=a.speech6
       if(m){phi+=.215*e.lift*e.intensity+.335*e.bye;theta+=.09*e.lift+.19*e.bye}
       else theta-=.113*e.lift*e.intensity
     }else if(mode===15&&m)phi+=blendIn*.12*sin(t*3.3)
     const socket=body(s*.169*W,.404+(1-k7)*(.0025*breath+.009*s*spring+.007*s*counter),-.004)
     if(exch&&m===xm)globalThis.Audit38B?.upperGrip?.(a,socket,phase)
     write(22+m,socket,spine(XX),spine(YY),spine(ZZ))
     let elbow=add(socket,unit(v(s*cmd(j,2),-cos(theta),sin(theta))),.293)
     let dir=unit(v(-s*(mode===10&&walk<.01?.05:.23),-cos(phi),sin(phi)))
     let wrist=add(elbow,dir,.256),goal,aimed=forward,reach=1
     if(beforePay&&(a.role==='guest'?m:!m)){
        goal=v(.101*s,1.116/H,.352)
        aimed=unit(v(-s*.232,.1,.94))
        reach=beforePay
     }else if(approach){
        if(!m){
          goal=add(anchor,v(-.004,-.044,-.049))
          reach=1-smooth(.46,.97,setDown)
          if(reach<.05)goal=null
        }
     }else if(two){
        goal=add(anchor,rot(v(s*.141,-.011-.029*H,-.092),0,plane),1/H)
        if(exch)reach=owner&&(received||tray)?1:engaged
     }
     else if(exch&&m===xm){
       let rel=bag?v(.032,-.010,-.039):card?v(.005,-.012,-.040):v(.047,.041,-.016)
       rel[0]*=mir;goal=add(anchor,rot(rel,0,plane),1/H)
       reach=owner&&(received||tray)?1:engaged
     }else if(eat){
       if(dining){
         // The tray changes hands with a continuous blend before rising.
         const take=max(collect,smooth(.96,.61,sit)),hold=onTray(s*.169,-.008,-.086)
         goal=m?spoonGrip:onTray(-.173,.039,-.084)
         aimed=unit(m?v(-.49,-.036,.90):v(.281,-.068,.945))
         if(mode===16){
            if(!m){goal=add(sipBase,v(-.036,.039,.005));aimed=unit(v(.7,.066,.68))}
            else goal=onTray(.158,.037,-.068)
         }
         goal=mix(goal,hold,take)
         aimed=unit(mix(aimed,v(-s*.36,.036,.94),take))
       }else{reach=blend;goal=v(.159*s,hipY+.289,.316);aimed=unit(v(-s*.32,-.044,1))}
     }else if(tote&&!m){
       goal=v(-.301*W,hipY-.158,.041-.08*drive+.014*lean)
       aimed=unit(v(.026,-.87,.43))
     }else if(phone&&m){
       goal=body(.085,.315,.285);aimed=unit(v(-.42,.52,.60))
     }else if(armsFold){
       goal=body(-s*.137,m?.232:.171,.163);aimed=unit(v(-s,.21,-.265))
     }else if(pose6===3){
       goal=body(.030*s,-.015,.150+.020*s);aimed=unit(v(-.62*s,-.62,.42))
     }else if(pose6===4&&!m){
       goal=body(-.199*W,.077,.041);aimed=unit(v(.26,-.44,.65))
     }
     if(goal){
       dir=unit(mix(dir,aimed,reach))
       wrist=mix(wrist,add(goal,dir,-.077),reach)
       
     }
     if((!goal||reach<.53)&&wrist[1]<hipY+.12&&Math.abs(wrist[2])<.25){
       let clear=.246*W*smooth(hipY+.12,hipY-.08,wrist[1])
       wrist[0]=s*max(clear,s*wrist[0]);elbow[0]=s*max(clear*.94,s*elbow[0])
       dir[0]=s*.012
     }
     // Blend in a translating pelvis frame. Reconstruct elbow from the
     // smoothed wrist so no interpolated matrix can scale a forearm.
     const old=carry.arms[m]
     // Release over a known time window even when the till switches to its
     // next transaction mid-gesture. A new order never pulls the empty hand up.
     const age=time-(a.release5??-20)
     const lower=(m||a.both5)&&age>=-.005&&age<.388
     if(lower){
       const r=1-smooth(.268,.388,age)
       wrist=mix(wrist,add(hip,v(s*.233*W,-.157,.109)),r)
       dir=unit(mix(dir,v(s*.013,-.968,.248),r))
     }
     if(continuing){
       // Brake in the reachable volume, before projecting to a locked elbow.
       const wdir=diff(wrist,socket),wlen=sqrt(dot(wdir,wdir))
       if(wlen>.546)wrist=add(socket,wdir,.546/wlen)
       const from=rot(v(old.x,old.y,old.z),0,turnBack)
       const wish=diff(wrist,hip),travel=diff(wish,from)
       // A short controlled reach has a different speed limit to a resting arm.
       if(exch)old.settle=time+.29
       const quick=lower||exch||time<(old.settle||-1)
       const speed=lower?2.3:quick?2.2:eat?1.25:free>.005?1.76:.895+1.38*walk
       const dv=rot(v(old.vx,old.vy,old.vz),0,turnBack)
       const mag=sqrt(dot(travel,travel))
       // Brake before reaching the target. Limit change of velocity as well
       // as speed, so reversing a waving hand cannot cause a one-frame snap.
       const accel=lower?(a.parcel5?19:17):quick?16:14.3+4.2*walk
       const stopAt=accel*dt*.65
       const vNext=sqrt(1.25*accel*mag*H+stopAt*stopAt)-stopAt
       let wt=dt>0?min((1-Math.exp(-dt*(quick?50:19)))/dt,min(speed,vNext)/(mag*H+1e-7)):0
       const difference=diff(mul(travel,wt),dv)
       const gain=min(1,dt*accel/(sqrt(dot(difference,difference))*H+1e-7))
       const vel=add(dv,difference,gain)
       wrist=add(hip,add(from,vel,dt))
       const prior=rot(v(old.dx,old.dy,old.dz),0,turnBack)
       dir=unit(mix(prior,dir,min(1,dt*10)))
     }
     let lifted=0
     // 계산대 위로 뻗은 손은 상판보다 5 cm 위로(상판 가장자리 12 cm 앞에서부터 미리 들어 올림)
     if(bench6){
       const [bx,bz,bw,bd,ba,top]=bench6,wx=a.rx+(wrist[0]*co+wrist[2]*si)*H,wz=a.ry+(wrist[2]*co-wrist[0]*si)*H,p=wx-bx,q=wz-bz,cb=cos(ba),sb=sin(ba)
       const out=Math.hypot(max(0,abs(cb*p-sb*q)-bw/2),max(0,abs(sb*p+cb*q)-bd/2)),near=1-smooth(.03,.24,out)
       if(near>0){const need=(top+.05+.03)/H;if(wrist[1]<need){lifted=1;wrist[1]=lerp(wrist[1],need,near)};const low=(top+.05-wrist[1]*H)/(H*.137);if(dir[1]<low){dir[1]=lerp(dir[1],low,near);dir=unit(dir)}}
     }
     // Resting hands follow the lap before the elbow IK. Leave held objects,
     // family grips, serving, eating and transaction targets to their own solver.
     if(globalThis.ANSLap38!==false&&mode===11&&sit>.01&&!a.hold6?.[m]?.k&&!a.target&&!a.reach6?.k&&!a.tray&&!a.mouth6){
       const weight=smooth(.06,.77,sit)
       const shelf=hipY+.15-.030*clamp(wrist[2]/.43)
       wrist[1]+=max(0,shelf-wrist[1])*weight
       dir=unit(mix(dir,v(-s*.24,-.055,1),weight))
     }
     const o7=a.hold6?a.hold6[m]:null;if(o7&&o7.k){dir=unit(mix(dir,o7.dir,o7.k));const w=o7.q?v(o7.wrist[0],o7.wrist[1]+min(0,hipY-.905),o7.wrist[2]):o7.wrist;wrist=mix(wrist,w,o7.k)} // 앉거나 숙이면 든 컵도 골반만큼 내려옴(전에는 선 높이에 남아 앉을 때 팔꿈치가 솟았음)
     const h7=k7?R7.side===s?R7:R7.other&&R7.other.k?R7.other:null:null,w7=h7?h7.k:0
     if(w7){dir=unit(mix(dir,h7.dir,w7));wrist=mix(wrist,h7.wrist,w7)}
     // 결제·이동 시에만. 높은 선반 등 작업 지시는 원래 손 목표를 따른다.
     const cup38=a.goal&&!a.target&&a.carry6?.some(p=>p.how==='cup'&&!p.off)
     if(cup38&&!w7)wrist[1]=min(wrist[1],socket[1]-.125)
     // 몸에서 잰 손목 이동 한도. 교환 중에는 양팔 길이도 함께 제한.
     if(eat&&dt>0&&dt<.2){
       const saved=a.mealWrists36??=[null,null],p=saved[m]
       if(p&&time-p.time>0&&time-p.time<.2){
        const d=diff(wrist,p.wrist),len=sqrt(dot(d,d)),maxStep=1.68*(time-p.time)/H
        if(len>maxStep)wrist=add(p.wrist,d,maxStep/len)
       }
       saved[m]={time,wrist:wrist.slice()}
     }
     if(a.role!=='guest'&&a.f?.key==='B1'&&(a.hands7||a.reach6||a.hand8)){
       const cap36=socket[1]-.025
       if(wrist[1]>cap36)wrist[1]=cap36
     }
     if(continuing&&dt>1e-6){const b=add(hip,rot(v(old.x,old.y,old.z),0,turnBack)),g=diff(wrist,b),n=sqrt(dot(g,g))*H,lim=(exch||beforePay?1.89:cup38?2:2.6)*dt;if(n>lim)wrist=add(b,g,lim/n)}
     if(globalThis.Audit37)[wrist,dir]=globalThis.Audit37.wrist(a,m,wrist,dir,socket,old,dt,time,h7,exch&&m===xm&&!tray,phase,H)
     // 먹을 때는 팔꿈치를 아래로 내림(옆으로 벌리면 어깨보다 높아졌음)
     const pole=eat?v(s*(.74-.40*sit),-.65-.55*sit,-.69+.42*sit):v(s*.74,-.65,-.69)
     if(w7){pole[0]=lerp(pole[0],s*.9,w7);pole[1]=lerp(pole[1],-.72,w7);pole[2]=lerp(pole[2],-.12,w7)}
     if((exch||cup38)&&!w7){
       const reach=diff(wrist,socket),len=sqrt(dot(reach,reach))
       if(len>.543)wrist=add(socket,reach,.543/len)
     }
     if(dining&&!w7&&!o7?.k){
       // 손을 입 높이로 치켜들지 않는다. 식기의 끝이 입을 향하도록 손목과 자루의 각도를 나눈다.
       wrist[1]=min(wrist[1],socket[1]+.039)
       if(m&&bite>.05)dir=unit(mix(dir,v(-.36,.34,.86),bite))
     }
     if(exch||beforePay||a.state==='pay')wrist[1]=min(wrist[1],socket[1]-.026)
     if(globalThis.ANSArm41){
       const d=Math.hypot(wrist[0]-socket[0],wrist[1]-socket[1],wrist[2]-socket[2])
       if(!Number.isFinite(d)||d<1e-6||((walk>.035||a.ride6)&&!a.hands7&&!a.play6&&!a.wc33&&
          (wrist[1]>=socket[1]||d>.549&&!o7?.k&&!w7&&!a.target&&!a.cart7&&!a.pram6))){
         const z=.04+s*.102*walk*sin(2*Math.PI*q)
         wrist=add(socket,v(s*.068,-.492,z));dir=unit(v(s*.055,-.92,.31))
       }
     }
     elbow=ik(socket,wrist,.293,.256,pole,true)
     globalThis.Audit37?.final(a,m,wrist,dir,old,dt,time)
     if(globalThis.ANSArm41){
       const d=Math.hypot(wrist[0]-socket[0],wrist[1]-socket[1],wrist[2]-socket[2])
       if(!(d>.04&&d<.549))wrist=add(socket,v(s*.07,-.49,.07))
       elbow=ik(socket,wrist,.293,.256,pole,true)
     }
     if(continuing&&dt>1e-6){
        const last=rot(v(old.x,old.y,old.z),0,turnBack)
        old.vx=(wrist[0]-hip[0]-last[0])/dt;old.vy=(wrist[1]-hip[1]-last[1])/dt;old.vz=(wrist[2]-hip[2]-last[2])/dt
        // 상판 위로 들어 올린 높이나 손 시킴(w7)이 끝날 때의 움직임을 다음 틀의 빠르기로 넘기지 않음(넘기면 팔이 머리 위로 튀어 오름)
        if(lifted)old.vy=clamp(old.vy,-1.2,.12)
        const sp=sqrt(old.vx*old.vx+old.vy*old.vy+old.vz*old.vz)*H,lim=(w7||o7&&o7.k)?.9:3.2;if(sp>lim){const r=lim/sp;old.vx*=r;old.vy*=r;old.vz*=r}
     }else if(!continuing){old.vx=old.vy=old.vz=0}
     old.x=wrist[0]-hip[0];old.y=wrist[1]-hip[1];old.z=wrist[2]-hip[2]
     old.dx=dir[0];old.dy=dir[1];old.dz=dir[2]
     let n=9+m*3
     segment(n,socket,elbow,lerp(1,W,.6));segment(n+1,elbow,wrist,lerp(1,W,.6))
     segment(n+2,wrist,add(wrist,dir,.137),1)
     if(m)palm=add(wrist,dir,.077);else offPalm=add(wrist,dir,.077)
     if(card&&owner&&m===xm){
       grip=add(wrist,dir,.115)
       grip=add(grip,v(0,.012,.011))
     }
   }
   carry.t=time;carry.yaw=root;a.actor4=carry
   frame(15,hip,-sit*kneeAngle-(1-sit)*(.033+.118*walk),pelvis*(1-sit)*.84)
   if(tote){
      anchor=add(offPalm,v(-.015,-.006,.013))
      orientation=-.19+.123*drive
   }
   frame(16,anchor,0,orientation,1)
   let ticket=anchor
   if(grip&&!(globalThis.Audit37&&exch&&phase>=.42&&phase<=.58)){
      const offset=diff(anchor,grip),dist=sqrt(dot(offset,offset))
      ticket=add(grip,offset,min(1,.014/(dist*H+1e-9)))
   }
   frame(18,ticket,card?-.245*(a.target?.kind37?1-smooth(.23,.41,phase)*(1-smooth(.59,.77,phase)):1):0,orientation,1)
   if(phone)frame(18,add(palm,v(-.008,.035,.015)),-.846,.235,1)
   frame(19,plate,0,orientation,1)
   if(prop===5)frame(17,add(offPalm,v(.036,-.039,-.005)),-.74*drink,0,1)
   else if(prop===6){
     frame(17,cup,0,orientation,1)
     const endpoint=add(palm,serveSpoon,.128)
     const x=unit(cross(YY,serveSpoon))
     write(18,endpoint,x,cross(serveSpoon,x),serveSpoon)
   }
   else if(prop===7)frame(17,add(palm,v(-.03,-.05,.013)))
   else frame(17,prop===1?cup:anchor,0,orientation,1)
   const blink=smooth(.002,.024,abs((time*(.208+.135*variant)+.4*a.seed+.194)%1-.44))
   // 그리는 쪽(batch)이 옷·손에 든 것을 고를 때 쓰는 값. 관절 행렬(out)과 이것만 넘어간다.
   const w=a.draw||(a.draw={});w.sit=sit;w.blink=blink;w.tote=tote;w.phone=phone;w.prop=prop;w.variant=variant;w.glance=.0036*glance
   globalThis.ANSArm41?.apply(out,i,a)
 }
 return solve
}

// Final palette pass. Joints 9..14 store world-space start points and
// length-bearing Y columns. Never infer bone lengths from a displaced grip.
;(function(G){
 'use strict'
 if(/[?&]arm41=0(?:&|$)/.test(G.location?.search||''))return
 const {sin,cos,sqrt,abs,min,max,hypot}=Math
 const audit=G.ANSArm41={count:0,lowered:0,repaired:0,tooLong:0,checked:0,failed:0}
 // Rebuild orthogonal bases using the previous sleeve/palm roll.
 function set(B,k,x,y,z,u,v,w,r){
  const d=hypot(u,v,w),a=u/d,b=v/d,c=w/d
  let l=B[k],m=B[k+4],n=B[k+8],p=l*a+m*b+n*c
  l-=p*a;m-=p*b;n-=p*c
  let s=hypot(l,m,n)
  if(!(s>1e-6)){l=abs(a)<.85?1:0;m=1-l;n=0;p=l*a+m*b;l-=a*p;m-=b*p;n-=c*p;s=hypot(l,m,n)}
  l*=r/s;m*=r/s;n*=r/s
  B[k]=l;B[k+4]=m;B[k+8]=n
  B[k+1]=u;B[k+5]=v;B[k+9]=w
  B[k+2]=b*n-c*m;B[k+6]=c*l-a*n;B[k+10]=a*m-b*l
  B[k+3]=x;B[k+7]=y;B[k+11]=z
 }
 function length(B,k){return hypot(B[k+1],B[k+5],B[k+9])}
 function gap(B,k){return hypot(B[k+3]+B[k+1]-B[k+15],B[k+7]+B[k+5]-B[k+19],B[k+11]+B[k+9]-B[k+23])}
 function apply(B,j,a){
  if(!B||!a||j*288+288>B.length)return
  const H=a.stature||1,L=.293*H,F=.256*H,T=.137*H
  const heading=a.ra||0,si=sin(heading),co=cos(heading)
  const cabin=a.ride6?.port?.type==='elevator'||a.state==='liftWait'||a.state==='liftIn'||a.state==='gate'&&a.slot?.type==='elevator'
  const moving=cabin||a.walk>.035||a.ride6||a.goal||a.act==='walk'||a.act==='staffWalk'
  const push=a.cart7||a.pram6||a.tray||a.hands7||a.bag7||a.hand9||a.wc33||a.tray6||a.crate||a.play6
  for(let m=0;m<2;m++){
   const s=m?1:-1,k=j*288+108+36*m,h=k+24
   const x=B[k+3],y=B[k+7],z=B[k+11]
   if(!Number.isFinite(x+y+z)||length(B,k)===0&&length(B,h)===0)continue
   let u=B[h+3]-x,v=B[h+7]-y,w=B[h+11]-z,d=hypot(u,v,w)
   const free=!push&&!a.hold6?.[m]?.k&&!a.carry6?.some(o=>o.side===s&&!o.off&&/^(hand|cup|umbrella|forearm)$/.test(o.how))
   const up=moving&&v>-.012*H&&!a.wc33&&!a.play6
   const stiff=moving&&free&&v>-.265*H&&d>.453*H&&!a.target
   const far=!(d<=L+F+.00001)
   const occupied=cabin&&(a.hold6?.[m]?.k||a.carry6?.some(o=>o.side===s&&!o.off&&/^(cup|umbrella|hand|forearm)$/.test(o.how)))
   const lower=occupied&&v>-.225*H||up||stiff||!Number.isFinite(d)||far&&free&&moving||d<.00001
   const hand=length(B,h)
   audit.count++
   if(far)audit.tooLong++
   if(!lower&&!far&&d>=abs(L-F)&&abs(length(B,k)-L)<.00004&&abs(length(B,k+12)-F)<.00004&&
    abs(hand-T)<.00004&&gap(B,k)<.00005&&gap(B,k+12)<.00005)continue
   if(lower){
    const swing=occupied?.265:.045+s*.108*min(1,a.walk||0)*sin((a.phase||0)*Math.PI*2)
    u=(co*s*.072+si*swing)*H;v=(occupied?-.34:-.493)*H;w=(co*swing-si*s*.072)*H
    d=hypot(u,v,w);audit.lowered++
   }
   const D=min(L+F-.002*H,max(abs(L-F)+.003*H,d)),ax=u/d,ay=v/d,az=w/d
   const f=(D*D+L*L-F*F)/(2*D),r=sqrt(max(0,L*L-f*f))
   let px=B[k+15]-x,py=B[k+19]-y,pz=B[k+23]-z,t=px*ax+py*ay+pz*az
   px-=ax*t;py-=ay*t;pz-=az*t
   if(lower||!(hypot(px,py,pz)>1e-5)){
    px=s*.47*co-.84*si;py=-.66;pz=-s*.47*si-.84*co
    t=px*ax+py*ay+pz*az;px-=ax*t;py-=ay*t;pz-=az*t
    if(hypot(px,py,pz)<1e-6){px=0;py=-az;pz=ay}
   }
   const q=r/hypot(px,py,pz),ex=f*ax+px*q,ey=f*ay+py*q,ez=f*az+pz*q
   const dx=D*ax,dy=D*ay,dz=D*az,width=H*(1+.6*((a.build||1)-1))
   set(B,k,x,y,z,ex,ey,ez,width)
   set(B,k+12,x+ex,y+ey,z+ez,dx-ex,dy-ey,dz-ez,width)
   const down=lower&&!occupied||!(hand>1e-5),b=T/(down?F:hand)
   set(B,h,x+dx,y+dy,z+dz,b*(down?dx-ex:B[h+1]),b*(down?dy-ey:B[h+5]),b*(down?dz-ez:B[h+9]),H)
   audit.repaired++
   if(!(hypot(B[h+3]-x,B[h+7]-y,B[h+11]-z)<=L+F+.00002))audit.failed++
  }
 }
 audit.apply=apply
 audit.finish=(batch,list,n=list.length)=>{
  const B=batch?.matrices
  if(!B||batch.freeze)return
  const r=audit.repaired
  // 한 장에 서너 번 불림: 바로 앞에 본 뒤로 팔 여섯 뼈(9~14)가 그대로면 다시 재지 않음(12/27)
  if(!(batch.arms46?.length>=n*72))batch.arms46=new Float32Array(72*Math.max(n,batch.cap||n))
  const S=batch.arms46,W=batch.whose46??=[],now=typeof turn6==='undefined'?0:turn6
  for(let j=0;j<n;j++){
   const a=list[j],k=j*288+108,q=j*72
   if(W[j]===a&&batch.turn46===now&&G.ANS_CALC46!==false){let i=0;while(i<72&&S[q+i]===B[k+i])i++;if(i===72)continue}
   apply(B,j,a);W[j]=a
   for(let i=0;i<72;i++)S[q+i]=B[k+i]
  }
  batch.turn46=now;W.length=n
  if(audit.repaired!==r&&batch.data)batch.data.needsUpdate=true
 }
})(globalThis)

// 3 nearest-filtered reads per rigid vertex. One optional second frame at a seam.
// Garment and skin attributes are uniforms. The ID mask is compiled only when testing.
const vertexPerson=`
precision highp float;
uniform sampler2D bones;
uniform sampler2D wear;
#define wardrobe(n) texture2D(wear,vec2((n+.5)/5.,(row+.5)/ROWS))
uniform float block;
attribute float rid;
attribute vec4 part;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
#ifdef IDPASS
varying vec3 maskId;
#endif
void transform(float j,float row,vec3 p,vec3 n,out vec3 P,out vec3 N){
 vec2 addr=vec2((3.*j+.5)/72.,(row+.5)/ROWS);
 vec4 x=texture2D(bones,addr);
 vec4 y=texture2D(bones,addr+vec2(1./72.,0.));
 vec4 z=texture2D(bones,addr+vec2(2./72.,0.));
 vec4 h=vec4(p,1.);
 P=vec3(dot(x,h),dot(y,h),dot(z,h));
 vec3 a=vec3(x.y,y.y,z.y);
 N=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n))+a*n.y*(inversesqrt(max(.0001,dot(a,a)))-1.));
}
void main(){
 float row=rid+block;
 vec4 top=wardrobe(0.),pants=wardrobe(1.),skin=wardrobe(2.),hair=wardrobe(3.),garment=wardrobe(4.);
 float id=part.x,s=part.y,k=step(.5,s),W=skin.w,style=top.w;
 float seated=fract(garment.z)*4.;
 float shoe=mod(floor(garment.z),2.),prop=mod(floor(garment.z*.5),8.),uni=mod(floor(garment.z/16.),4.);
 float printID=mod(floor(garment.z/64.),4.);
 bool meal=prop==5.||prop==6.;
 #ifdef NOTOTE
 bool tote=false;if(id==15.&&garment.z>=512.){gl_Position=vec4(2.,2.,2.,1.);return;}
 #else
 bool tote=prop==2.||mod(floor(garment.z/256.),2.)==1.;
 #endif
 #ifdef NOTRAY
 if(id==13.||id==22.||id==23.||(id==14.||id==15.)&&(prop==1.||meal)){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 #ifdef NOSERVE
 if(id==14.&&prop==4.){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 bool hidden=(id==11.&&style!=2.&&style!=5.)||(id==12.&&pants.w==0.&&uni==0.&&seated<=.0001)||(id==19.&&style==7.)||
  (id==13.&&prop!=1.&&!tote&&!meal)||(id==14.&&prop!=1.&&prop<4.)||(id==15.&&prop!=3.&&prop!=6.)||
  (id==21.&&!tote)||(id==22.&&prop!=1.&&!meal)||(id==23.&&prop!=6.);
 if(hidden){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=position,n=normal,c=top.xyz,second=skin.xyz,p2=p;
 float j=1.,j2=0.,w=0.,ao=1.,mask=0.,boundary=1.,surface=0.;
 vec2 uv=vec2(.5);
 float cell=0.;
 vec3 apron=uni==1.?vec3(.83,.706,.54):uni==2.?vec3(.142,.213,.263):vec3(.115,.253,.218);
 meta=vec4(id,uni,hair.w,garment.w);
 feature=vec4(position,1.);
 if(id==0.||id==3.||id==12.||id==20.){
   p.x*=W;p.z*=.5+.5*W;
   if(id==0.){
     j=1.;j2=0.;w=1.-smoothstep(.03,.27,p.y);
     if(uni==0.&&pants.w==0.){float edge=1.-smoothstep(-.034,.049,p.y);p.xz*=1.+.066*edge;p.z+=.013*edge;}
     // Tuck the hem at the waist before the legs swing under it.
     float tuck=(1.-smoothstep(-.03,.103,p.y))*(pants.w>.5||uni>.5?.754:seated);
     p.xz*=1.-(pants.w>.5||uni>.5?.226:.102)*tuck;
     p.y+=.081*tuck;
     p2=p;second=apron;
     cell=uni>0.?4.+uni:printID>0.?13.+printID:4.;
     uv=vec2(.5+position.x/.414,(.5-position.y)/.6);
     mask=smoothstep(-.01,.031,position.z);
     ao-=.173*smoothstep(.12,.175,abs(position.x))*(1.-smoothstep(.032,.116,abs(p.y-.316)));
     ao-=.09*(1.-smoothstep(.022,.115,abs(p.y-.027)))+.14*smoothstep(.39,.475,p.y);
   }else if(id==3.){j=21.;surface=1.;c=skin.xyz;ao=.79-.16*smoothstep(.48,.573,p.y);}
   else if(id==12.){
     j=15.;c=pants.xyz;
     float flare=1.-smoothstep(-.26,.04,p.y);
     p.z*=1.04+.16*flare;p.x*=1.+.042*flare;
     if(uni>0.){c=apron;p.xz*=vec2(1.105,1.21);p.y*=.57;}
     // Lay the skirt over the two thighs and tuck its underside above the seat.
     float lap=clamp((.044-position.y)/.354,0.,1.);
     vec3 folded=vec3(position.x*W*1.075,.046-lap*(uni>.5?.292:.398),
          max(-.048,position.z*.91+.018-.019*smoothstep(.84,1.,lap)));
     // The last ring is the curved front edge over the lap.
     float hem=smoothstep(.972,1.,lap);
     folded.z=mix(folded.z,max(-.041,position.z*.30+.003),hem);
     folded.y-=.024*hem;
     p=mix(p,folded+vec3(0.,.008*lap,.014*sin(3.14159*lap)),smoothstep(.0,.88,seated));
     if(pants.w==0.&&uni==0.){
       // Reuse the unused skirt rings as a curved trouser seat. The thighs
       // rotate independently and would otherwise expose their open top.
       float t=clamp((position.y+.31)/.354,0.,1.);
       float width=.744+.256*smoothstep(.0,.38,t);
       j=0.;
       p=vec3(position.x*W*width*.93,-.069+.13*t,
          position.z*width*.85-.012-.009*(1.-t))*smoothstep(.015,.58,seated);
     }
     ao-=.13*smoothstep(-.12,.037,p.y);
   }else{
     p.y-=.021*smoothstep(.017,.075,p.z)*(1.-part.z);p.z+=.005*step(.01,p.z);
     c=mix(c,vec3(.994,.943,.86),uni>.5?.33:.16);
   }
 }else if(id==1.||id==2.||id==10.||id==11.||id==18.||id==19.){
    j=2.;
    if(id==1.||id==10.||id==18.){
      c=skin.xyz;second=hair.xyz;surface=1.;
      if(id==1.){
        p.x*=mix(.963+.09*fract(7.3*W),1.,smoothstep(.021,.11,p.y));
        p.z+=.0045*smoothstep(.078,.094,p.z)*(1.-smoothstep(.005,.022,abs(p.x)));
        p.z-=.002*smoothstep(.107,.118,p.y)*(1.-smoothstep(.126,.135,p.y))*step(.05,p.z);
        cell=1.;uv=vec2(.5+position.x/.224,1.-position.y/.233);mask=smoothstep(.02,.06,p.z);
        ao-=.149*(1.-smoothstep(.014,.054,p.y))+.077*smoothstep(.13,.173,p.y);
        feature.w=style;
      }else if(id==18.)c*=vec3(.966,.866,.824);
      else ao=.95;
    }else{
      c=hair.xyz;surface=2.;
      float drape=1.-part.z,front=smoothstep(-.018,.08,p.z),u=p.x/.10;
      float bob=style==3.?1.:0.,longH=style==4.?1.:0.,wave=style==6.?1.:0.;
      if(id==11.&&style==5.){p.y=(p.y-.262)*1.93+.16;p.z-=.033+(.14-p.y)*.24;p.x*=.83;}
      if(id==19.){
        p.y+=drape*((style==0.?.042:style==1.?.034*(s+1.):.012)-.05*bob-.094*longH+.017*wave);
        p.x+=s*drape*(-.003+.012*(bob+longH));
      }
      if(id==2.){
        float t=clamp((.197-p.y)/.118,0.,1.);
        float edge=style==0.?.173:style==1.?.154+.032*u:style==7.?.198:style==3.?.15:.172;
        float drop=(1.-front)*(.093*bob+.215*longH+(style==5.?.012:0.));
        float hairline=edge+.009*sin(3.1*u+style)+.0045*wave*sin(u*17.);
        p.y+=t*front*(hairline-.076)-drape*drape*drop;
        p.y+=step(part.z,.02)*(.016+.021*abs(u))*(1.-front);
        p.z-=drape*drape*drop*.24;
        p.xz*=1.-.108*t*(1.-front)*(1.-longH-bob)+.016*front;
        p.x*=1.+.107*drape*(longH+bob);
        p.x+=.012*sin(part.z*3.14)*float(style==1.);
        if(wave>.5){p.xz*=1.+.055*sin(u*13.+p.z*84.);p.y+=.018*part.z;}
        if(style==7.)p.y-=.018*part.z;
      }
      cell=9.;uv=vec2(.5+p.x*3.74+p.z*.42,.91-p.y*3.19);mask=.74;
      c*=.926+.193*max(0.,1.-abs(p.y-.183)*18.);
    }
 }else if(id>=4.&&id<=7.){
   bool arm=id>=6.,upper=id==4.||id==6.;
   float t=p.y,prox=arm?9.+3.*k:3.+3.*k;
   j=upper?prox:prox+1.;j2=upper?prox+1.:prox;
   float cut=arm?garment.x:(pants.w>.5?.305:garment.y);
   boundary=(upper?0.:.5)+.5*t-(cut>.91?1.5:cut);
   c=arm?top.xyz:pants.xyz;
   if(arm&&upper&&p.y<.06){
     w=.56*(1.-smoothstep(-.15,.06,t));j2=22.+k;
     p2=vec3(p.x,-.293*t,p.z);
   }else{
     w=.5*(upper?smoothstep(.66,1.,t):1.-smoothstep(.0,.34,t));
     if(arm&&!upper&&t>.76){
        w=smoothstep(.76,1.,t);j2=prox+2.;
        p2=vec3(p.x,(t-1.)*1.87,p.z);
     }else{
        p2=vec3(p.x,t+(upper?-1.:1.),p.z);
     }
   }
   if(arm)ao-=.11*(1.-smoothstep(0.,.48,t))*float(upper);
   else if(upper)ao-=.174*(1.-smoothstep(0.,.52,t));
   else ao-=.123*smoothstep(.78,1.,t);
   float sc=1.+.104*(1.-smoothstep(.0,.051,abs(boundary)))-.056*smoothstep(.011,.071,boundary);
   if(id==7.)sc=mix(sc,1.,smoothstep(.78,1.,t));
   if(id==4.)sc*=.918+.082*smoothstep(0.,.24,t);
   p.xz*=sc;p2.xz*=sc;
   if(boundary>0.)surface=1.;
   feature.w=boundary;
 }else if(id==8.){
   j=5.+k*3.;
   c=mix(vec3(.166,.155,.154),vec3(.94,.913,.852),shoe);
   ao-=.2*(1.-smoothstep(.018,.068,p.y));
   cell=8.;uv=vec2(.5+p.x/.146,(.166-p.z)*4.46);
   mask=smoothstep(.04,.068,p.y);
   if(p.z<-.022)c*=.88;
 }else if(id==9.||id==17.){
   j=11.+k*3.;c=skin.rgb;surface=1.;
   if(id==17.){p.x+=s*.005*part.z;p.z+=.009*part.z;}
   if(prop==1.&&p.y>0.)p.z=min(p.z,.029);
   if(tote&&id==9.&&k<.5)p.z-=.015*smoothstep(.47,1.,p.y);
   ao-=.119*(1.-smoothstep(.04,.35,p.y));
 }else if(id==16.){
   j=20.;c=vec3(.33,.274,.242);
 }else{
   if(id==13.||id==21.){
     j=16.;c=part.z<.25?vec3(.264,.148,.096):vec3(.546,.352,.219);
     if(part.z>.9)c=vec3(.653,.444,.275);
     if(tote){
       if(id==13.){
         p.y=(p.y+.011)*8.9-.246;p.xz*=vec2(.626,.393);
         c=part.z<.25?vec3(.706,.392,.193):vec3(.946,.762,.525);
         cell=10.;uv=vec2(.5+p.x/.29,(-.048-p.y)/.214);mask=1.;
       }else c=vec3(.22,.146,.114);
     }
   }else if(id==14.){
     j=17.;c=vec3(.422,.696,.619);
     if(prop==6.){c=vec3(.36,.58,.61);}
     else if(prop==7.){p*=vec3(.78,1.29,.78);c=p.y>.09?vec3(.88,.7,.33):vec3(.462,.232,.206);}
     else {cell=12.;uv=.5+p.xz*11.63;mask=step(.091,p.y);if(prop!=1.)c=vec3(.872,.923,.869);}
   }else if(id==23.||(id==15.&&prop==6.)){
     j=18.;c=vec3(.79,.805,.78);if(id==15.){p.x*=.20;p.z=p.z*1.95-.082;}
   }else if(id==15.&&garment.z>=512.){
     j=18.;p.xz*=vec2(1.38,1.72);c=(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57):vec3(.089,.105,.131);
   }else if(id==15.){j=18.;c=vec3(.101,.395,.381);cell=13.;uv=vec2(.5)+p.xz*vec2(16.,10.);mask=1.;}
   else{j=19.;c=vec3(.942,.89,.774);cell=11.;uv=.5+p.xz*5.62;mask=step(.041,p.y);}
 }
 vec3 world,N;
 transform(j,row,p,n,world,N);
 if(w>.0001){
    vec3 other,M;transform(j2,row,p2,n,other,M);
    world=mix(world,other,w);N=normalize(mix(N,M,w));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 ink=vec3((vec2(mod(cell,4.),floor(cell*.25))+clamp(uv,.023,.977))*.25,mask);
 base=c;aux=second;
 #ifdef IDPASS
 maskId=vec3((row+1.)/255.,(id+1.)/255.,(j+1.)/255.);
 #endif
 float sun=dot(N,vec3(-.423,.793,.441));
 float hemi=.5+.5*N.y;
 vec3 illum=mix(vec3(.661,.636,.625),vec3(.886,.901,.948),hemi);
 illum+=vec3(1.,.904,.827)*(.219*max(0.,sun+.21)+.061*sun);
 if(surface==1.)illum+=vec3(.04,.018,.011);
 light=ao*illum;bounce=vec3(.022,.018,.016);
 #ifdef HIGH
 vec3 V=normalize(cameraPosition-world);
 float rim=1.-clamp(abs(dot(N,V)),0.,1.);
 float gleam=max(0.,dot(N,normalize(V+vec3(-.33,.72,.59))));
 gleam*=gleam;gleam*=gleam;gleam*=gleam;
 float soft=surface==1.?.044:surface==2.?.03:.007;
 bounce+=vec3(1.,.88,.76)*(.079*rim*rim*hemi+gleam*soft*ao);
 #endif
}
`
const fragmentPerson=`
precision highp float;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
uniform sampler2D marks;
#ifdef IDPASS
varying vec3 maskId;
#endif
float edge(float d){float w=max(.00008,.63*fwidth(d));return smoothstep(-w,w,d);}
float stroke(float d,float r){float aa=max(.00008,fwidth(d));return 1.-smoothstep(max(r,.64*aa)-.54*aa,max(r,.64*aa)+.54*aa,abs(d));}
void main(){
 #ifdef IDPASS
 gl_FragColor=vec4(maskId,1.);return;
 #endif
 float id=meta.x;
 vec3 p=feature.xyz;
 if(abs(id-16.)<.4){
   vec2 q=p.xz/vec2(.36,.24);
   #ifdef LINEAR
   gl_FragColor=vec4(pow(base,vec3(2.2)),.42*(1.-smoothstep(.035,1.,dot(q,q))));return;
   #endif
   gl_FragColor=vec4(base,.312*(1.-smoothstep(.035,1.,dot(q,q))));return;
 }
 vec3 c=base;
 #if !defined(FAR) && !defined(PLAIN)
 // The decision is uniform per surface. No atlas samples on arms, hands or plain trousers.
 if(id<2.5||abs(id-8.)<.4||abs(id-11.)<.4||abs(id-13.)<.4||abs(id-14.)<.4||abs(id-15.)<.4||abs(id-19.)<.4||abs(id-22.)<.4){
   vec4 mark=texture2D(marks,ink.xy);
   c=mix(c,mark.rgb,mark.a*ink.z);
 }
 #endif
 float x=abs(p.x);
 if(id<.5){
    float apron=meta.y;
    float bib=min(.118-x,.338-p.y);
    float straps=min(.008-abs(x-.087),.467-p.y);
    float cloth=max(.057-p.y,min(p.z-.003,max(bib,straps)));
    float aw=max(.00005,.36*fwidth(cloth));float blendIn=step(.5,apron)*smoothstep(-aw,aw,cloth);
    float seam=stroke(p.y-.043,.002)*.06;
    c=mix(c,aux*(.99+seam),blendIn);
    #ifdef HIGH
    float front=step(.026,p.z);
    float v=stroke(p.y-.389-x*.68,.0025)*front*step(x,.07);
    c=mix(c,mix(vec3(.96,.904,.825),vec3(.34,.291,.212),step(1.81,c.r+c.g+c.b)),v*.42);
    // Stitched waist pocket and enamel name badge. Do not fade through the apron.
    float badge=max(abs(p.x-.048)-.037,abs(p.y-.296)-.016);
    float admin=front*step(.5,apron);
    vec3 badgeInk=mix(vec3(.96,.852,.675),vec3(.196,.248,.193),.7*stroke(p.y-.296,.002)*step(abs(p.x-.046),.022));
    c=mix(c,badgeInk,admin*(1.-edge(badge)));
    float pocket=max(abs(p.x)-.086,abs(p.y-.114)-.043);
    c+=admin*vec3(.101,.094,.062)*stroke(pocket,.00113);
    float trim=front*step(.5,apron)*stroke(cloth-.004,.00125);
    c*=1.+.097*trim;
    c+=vec3(.46,.324,.154)*step(.5,apron)*front*(1.-edge(length(vec2(x-.087,p.y-.319))-.0049));
    #endif
 }else if(id<1.5){
   float style=feature.w;
   float hairLine=.063+.066*smoothstep(-.049,.041,p.z)+.056*smoothstep(.034,.084,p.z);
   hairLine+=.023*step(6.5,style);
   float h=min(p.y-hairLine,.053-p.z);
   c=mix(c,aux,edge(h));
   #ifndef FAR
   float visible=smoothstep(.035,.058,p.z);
   float dx=abs(p.x-meta.w)-.037;
   float ey=.117+.002*clamp(p.z*10.,0.,1.);
   float brow=p.y-.141+10.2*(x-.037)*(x-.037)+.068*(x-.038);
   float b=stroke(brow,.00284)*(1.-smoothstep(.014,.024,abs(x-.038)));
   float opening=meta.z;
   #ifdef HIGH
   float tilt=.0016*clamp(dx/.011,-1.,1.);
   float e=p.y-ey-tilt;
   float lid=stroke(e-.003+dx*dx*20.,.00125)*(1.-smoothstep(.009,.013,abs(dx)));
   float eye=1.-edge(length(vec2(dx*.943,e))-.00642);
   float lash=mix(stroke(e-.001,.00185)*(1.-smoothstep(.008,.013,abs(dx))),max(eye,lid),opening);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.198,.115,.085),b*.84*visible);
   c=mix(c,vec3(.103,.061,.052),lash*visible);
   c+=vec3(.23,.177,.141)*(1.-smoothstep(.0003,.00193,length(vec2(dx+.0017,e-.0021))))*visible*opening;
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   c+=vec3(.033,.012,.008)*(1.-smoothstep(.002,.018,length(p.xy-vec2(0.,.044))))*visible;
   #else
   float eye=1.-edge(length(vec2(dx,p.y-ey))-.0062);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.146,.075,.056),max(eye*opening,b*.82)*visible);
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   #endif
   #endif
 }else if(id>3.5&&id<7.5){
   float d=feature.w;
   c=mix(c,aux,edge(d));
   c*=1.-.133*stroke(d+.012,.004);
 }else if(abs(id-8.)<.4){
   c=mix(c,vec3(.322,.286,.239),1.-edge(p.y-.022));
   c*=1.-.18*stroke(p.y-.024,.0017);
 }
 gl_FragColor=vec4(c*light+bounce,1.);
 #ifdef LINEAR
 gl_FragColor.rgb=pow(max(vec3(.001),gl_FragColor.rgb),vec3(2.2));
 #endif
}
`

// ── 사람 그림 부품(batch) 규격 ── staffBatch 처럼 다른 모형으로 바꿔 끼울 때 이 꼴만 맞추면 됨.
//  mesh   : 장면에 넣을 것(자리 0, 크기 1)      cap : 한 번에 그릴 수 있는 사람 수(CAP6)
//  costs()→ [가까이,중간,멀리] 한 사람 세모 수   (없으면 full·mid·far 를 씀)
//  update(people,high,time,medium) → {triangles,calls}. people 은 가까운 모양 high명, 중간 medium명, 나머지 멀리 차례.
//    사람마다 solve(a,time,matrices,i,styles) 를 한 번 부르면 채워지는 것:
//      matrices[i*ROW + 관절*12 …] = 3×4 행렬(세계 좌표 m, 바닥 높이까지 더한 값), styles[i*20 …] = 옷·살·머리 색
//      a.rx,a.ry(자리) a.ra(방향) a.walk a.phase(걸음) a.act(동작 이름) a.draw{sit,prop,tote,phone,blink}(손에 든 것)
const CAP6=400
function personBatch(T,W=CAP6){
 const raw=rawBody(T),styles=new Float32Array(20*W),matrices=new Float32Array(ROW*W),data=floatMap(T,matrices,JOINTS*3,W),solve=createPose()
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const u={marks:{value:surfaceMarks(T)},bones:{value:data},wear:{value:floatMap(T,styles,5,W)}}
 const variants={}
 function mats(type){
   return variants[type]||(variants[type]=[0,1,2].map(i=>new T.ShaderMaterial({
    uniforms:{...u,block:{value:0}},
    defines:{...(LINEAR6?{LINEAR:1}:{}),ROWS:W.toFixed(1),...(i===0?{HIGH:1}:i===2?{FAR:1}:{}),...(type==='plain'?{PLAIN:1}:type==='ids'?{IDPASS:1}:{})},
    vertexShader:vertexPerson,fragmentShader:fragmentPerson,side:T.FrontSide,
    depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    toneMapped:false
   })))
 }
 const mesh=new T.InstancedMesh(raw,mats('normal'),W)
 mesh.name='AN’S • People 06';mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false
 const costs=raw.groups.map(g=>g.count/3),[full,mid,far]=costs,counts=[0,0,0]
 mesh.onBeforeRender=(renderer,scene,camera,g,m,group)=>{mesh.count=counts[group.materialIndex]}
 const batch={mesh,cap:W,full,mid,far,data,styles,matrices,solve,wear:u.wear.value,update,mode:'normal',freeze:false,solveCount:0}
 function update(ordered,high,time,medium=0){
    const n=Math.min(W,ordered.length)
    counts[0]=Math.min(n,high);counts[1]=Math.min(n-counts[0],medium);counts[2]=n-counts[0]-counts[1]
    const matsNow=mats(batch.mode);mesh.material=matsNow
    let triangles=0,calls=0
    for(let j=0,end=0;j<3;j++){
       matsNow[j].visible=counts[j]>0;matsNow[j].uniforms.block.value=end;end+=counts[j]
       if(counts[j]){calls++;triangles+=counts[j]*costs[j]}
    }
    mesh.visible=n>0;mesh.count=n
    if(n&&!batch.freeze){
      for(let j=0;j<n;j++)solve(ordered[j],time,matrices,j,styles)
      batch.solveCount+=n;data.needsUpdate=true;batch.wear.needsUpdate=true
    }
    return {near:counts[0],mid:counts[1],far:counts[2],triangles,calls}
 }
 batch.dispose=()=>{raw.dispose();data.dispose();batch.wear.dispose();u.marks.value.dispose();for(const k in variants)variants[k].forEach(m=>m.dispose())}
 return batch
}
const ACTS={10:'idle',11:'sit',12:'give',13:'card',14:'tray',15:'talk',16:'drink',17:'work',18:'eat',19:'browse',20:'take',21:'carry',22:'inspect'}
// 관절 계산 + 바닥 높이 + 옷 표. 그림 부품은 이 하나만 부르면 됨.
let GROUND6=0,LINEAR6=false // LINEAR6: 위층은 장면을 빛 값으로 모은 뒤 한 번에 색을 바꾸므로 사람도 빛 값으로 냄
// 작게 보이는 사람(키 60픽셀 아래)은 관절을 매번 다시 풀지 않고 지난 관절을 그 사람이 옮겨 간 만큼만 옮겨 씀.
//  · 한 틀 걸러 절반씩(전부터) · 손발이 화면에서 반 점 남짓도 못 움직일 짧은 동안(12/27): 걷는 사람은 1.5 m/s, 서 있는 사람은 0.5 m/s 로 봄
//  · 자세·상대·동작이 바뀌면 바로 다시 풂
let turn6=0
const all6=a=>!!a.target||a.pose===14||a.state==='eat'
const kind6=a=>a.pose+(a.target?64:0)+(a.play6?128:0)+(a.goal?256:0)+(a.sit4>=.99?1024:a.sit4>.01?512:0)/* 선 몸(0)과 다 앉은 몸(1)이 같은 값이라, 앉은 사람을 서 있던 관절로 한 장 그렸음(16층 메뉴 보는 손님) */
function reuse6(a,i,out,styles,time){
 const m=a.mat6,h=a.screenHeight;if(!m||a.cue29)return false
 if(m.pre48===time&&m.kind===kind6(a)&&Math.abs((a.sit4||0)-m.sit)<1e-6&&a.rx===m.x&&a.ry===m.z&&(a.lift6||0)===m.y){out.set(m.o,i*ROW);styles.set(m.s,i*20);m.used=time;return true} // 앞 장들에서 미리 풀어 둔 관절(rest26.js Flow48)
 if(h>=60)return false
 const past=time-m.t;if(!(past>=0&&past<.6))return false
 // 자세가 바뀌었으면 한 틀 거르는 동안(0.12초)에도 다시 풂: 앉은 것으로 바뀐 손님이 선 관절로 한 장 그려졌음(16층 메뉴 보는 손님 80·77)
 if(m.kind!==kind6(a))return false
 // 앉거나 일어나는 도중에는 같은 칸(512)이라도 다시 풂: 거의 다 일어난 사람(0.03)을 반쯤 앉은 관절(0.6)로 한 장 그렸음
 if(Math.abs((a.sit4||0)-m.sit)>.04)return false
 const calm=globalThis.ANS_CALC46!==false,turn=(a.id+turn6)&1
 // 전체 보기(키 16점 아래)는 느린 폰에서도 절반씩: 손발은 두어 점 안에서만 늦고 몸은 제자리로 옮겨짐
 if(!(past<.12&&turn)){
  if(!calm||!(h<16&&turn&&(m.used<0||m.used===time)/* 느린 폰에서 두 장을 이어 옮겨 쓰면 다리가 굳은 채 미끄러짐 */)&&!(past<.25&&past<(.75+.25*(a.id*.618%1))*.9/((a.walk>.03||m.walk>.03?1.5:.5)*h)))return false
 }
 // 1 m 넘게 옮겨 간 사람은 다시 풂: 전에는 지난 자리에 그대로 그려 남과 겹쳤음(3층 일행 둘 0.08 m)
 if(Math.abs(a.rx-m.x)+Math.abs((a.lift6||0)-m.y)+Math.abs(a.ry-m.z)>=1)return false
 const at=i*ROW;out.set(m.o,at);styles.set(m.s,i*20)
 if(calm){const x=a.rx-m.x,z=a.ry-m.z,y=(a.lift6||0)-m.y;if((x||y||z)&&Math.abs(x)+Math.abs(y)+Math.abs(z)<1)for(let k=at+3,e=at+ROW;k<e;k+=12){out[k]+=x;out[k+4]+=y;out[k+8]+=z}}
 m.used=time
 return true
}
function keep6(a,i,out,styles,time,pre=false){
 if(a.screenHeight>=60&&!pre)return
 const m=a.mat6||(a.mat6={o:new Float32Array(ROW),s:new Float32Array(20),t:0,x:0,y:0,z:0,walk:0,kind:0,sit:0,used:-1})
 globalThis.Calc46?.(a,m,out,i*ROW,time) // 재기용: 다시 풀기 바로 전의 어긋남(tools/pose_gap.py)
 m.o.set(out.subarray(i*ROW,i*ROW+ROW));m.s.set(styles.subarray(i*20,i*20+20));m.t=time
 m.x=a.rx;m.y=a.lift6||0;m.z=a.ry;m.walk=a.walk;m.kind=kind6(a);m.sit=a.sit4||0;m.used=-1;m.pre48=pre?time:undefined
}
function createPose(){
 const rig=createRig()
 function chroma(st,i,id,w){let c=clothes[id];st[i]=(c>>16&255)/255;st[i+1]=(c>>8&255)/255;st[i+2]=(c&255)/255;st[i+3]=w}
 return function(a,time,out,i,styles){
   if(a.carry6){const r=a.reach6?.k>.01?a.reach6:null,xs=xside6(a),all=!!a.target&&!xs||a.pose===14||a.state==='eat';hold6(a,time,[all||xs<0||!!r&&(r.side<0||!!r.other?.k),all||xs>0||!!a.draw?.phone||!!r&&(r.side>0||!!r.other?.k)])}else a.xs6=0
   if(a.hand7||a.cart7||a.grasp7)grasp7(a,time)
   if(!a.homeBody38)holdFeet(a)
   rig(a,time,out,i)
   if(a.carry6?.some(q=>q.how==='hand'&&q.side<0))a.draw.tote=!all6(a)
   if(a.bed36)globalThis.Outfit36?.bedPose(a,out,i*ROW)
   // 바닥 높이: 그 사람이 자기 바닥(a.ground6)을 들고 있으면 그것을 씀. GROUND6 는 묶음 전체가 같이 쓰는 값이라(People6Kit.setup 을 부르는 곳이 여럿) 다른 쪽이 바꾸면 그만큼 뜨거나 가라앉음
   //  12/27 장부 20: 영화관·마당 사람(cinema6)이 0 으로 맞춰 두고 높이를 통째로 lift6 에 넣었는데, 뒤이어 그 층 매장 사람이 GROUND6 를 층 바닥으로 바꿔 7층 마당 사람 전부가 30.5 m 떠 그려짐
   const up=(a.ground6??GROUND6)+(a.lift6||0);if(up)for(let k=i*ROW+7,e=k+ROW;k<e;k+=12)out[k]+=up
   a.act=a.walk>.3?'walk':ACTS[a.pose]||'idle'
   if(!styles)return
   const o=20*i,data=a.look,w=a.draw
   chroma(styles,o,data[0],haircut(a));chroma(styles,o+4,data[1],data[4]);chroma(styles,o+8,data[8],a.build);chroma(styles,o+12,data[9],w.blink)
   styles[o+16]=data[2];styles[o+17]=data[3]
   styles[o+18]=(w.tote?256:0)+(w.phone?512:0)+w.sit*.25+data[10]+2*w.prop+16*data[6]+64*(data[6]===0&&w.variant>.66?(w.variant>.84?2:1):0)
   styles[o+19]=w.glance
 }
}
// 마지막 안전줄: 어떤 까닭으로든 ① 발이 다리가 닿는 거리(키의 0.6)를 넘거나 ② 두 발의 가운데가 몸에서 키의 MID6 넘게 벗어나면(두 발이 다 뒤에 남음) 그만큼 끌어옴
const MID6=.27
function holdFeet(a){
 const F=a.foot;if(!F||a.stool||a.wheel36||a.bed36)return
 const H=a.stature,cx=(F[0].x+F[1].x)/2-a.rx,cy=(F[0].y+F[1].y)/2-a.ry,c=Math.hypot(cx,cy),k=c>MID6*H&&!(a.sit4>.02)&&!a.seat9?1-MID6*H/c:0,held=a.kid6||a.play6?.name==='holdHands',m=(held&&!(a.sit4>.02)&&!a.seat9?a.kid6?.26/* 아이는 선 골반이 키의 0.84(어른 0.92)라 0.31 만 뻗어도 0.75 로 꺼짐(16층 110, 화장실 가는 부모 손을 잡고 걷는 아이) */:.34/* 손잡고 걷는 아이·어른: 한 발이 키의 0.41~0.44 까지 뻗어 골반이 0.75 아래로 꺼졌음(6·10·13층) */:!(a.sit4>.02)&&!a.seat9&&a.pose!==11?.38/* 서둘러 걷는 어른도 0.46 까지 뻗어 주저앉은 모양(5층 330) */:.6)*H
 // 두 발 사이가 가장 큰 보통 걸음(키의 0.74)을 넘으면 가운데로 모음: 느린 화면에서 서둘러 걷는 아이가 다리를 찢은 모양이 됐음(12/27 5층)
 const wx=F[1].x-F[0].x,wy=F[1].y-F[0].y,W=Math.hypot(wx,wy);const w7=(a.kid6?.48:held?.56:.62)*H/* 아이는 다리를 더 모음: 골반이 기어가는 높이까지 낮아지던 것(7층 12/28) */;if(W>w7&&!(a.sit4>.02)){const q=(1-w7/W)/2;F[0].x+=wx*q;F[0].y+=wy*q;F[1].x-=wx*q;F[1].y-=wy*q}
 for(const f of F){if(k){f.x-=cx*k;f.y-=cy*k}const p=f.x-a.rx,w=f.y-a.ry,e=Math.hypot(p,w);if(e>m){f.x=a.rx+p*m/e;f.y=a.ry+w*m/e}}
}
// 그림 자리만 옮길 때는 꼭 이것으로: 몸과 발을 같이 옮김(몸만 옮기면 발이 뒤에 남아 다리가 뻗음)
function shift6(a,x,y){
 const dx=x-a.rx,dy=y-a.ry;if(!dx&&!dy)return
 if(a.foot)for(const f of a.foot){f.x+=dx;f.y+=dy}
 const q=a.four;if(q){q.sx+=dx;q.tx+=dx;q.sz+=dy;q.tz+=dy}
 a.rx=x;a.ry=y
}
// Contact state lives on the actor, not the visible instanced mesh. Losing a draw slot
// must never restart a stride. Coordinates are world metres until the IK pass.
// The heel is at -.0517m, the ball at +.169. The clock starts at a
// contralateral heel strike, not at toe-off. s is the leg about to leave.
function strideFoot(a,dist,dt=1/60,dx=dist*Math.sin(a.ra),dz=dist*Math.cos(a.ra),turn=0){
 const H=a.stature, seat=a.sit4||0,si=Math.sin(a.ra),co=Math.cos(a.ra)
 const forward=(a.lift5?ease4((a.left6-.94)/.67):seat)*.337*H,spd=dist/Math.max(1e-6,dt),move=spd>.19&&seat<.22
 const speed=clamp(spd/a.speed,.02,1.05),siV=dx/Math.max(dist,1e-7),coV=dz/Math.max(dist,1e-7)
 const front=clamp(siV*si+coV*co),straight=ease4((front-.44)/.52)
 const side=H*a.span*(1-.24*a.walk)
 const tx=i=>a.rx+(i?1:-1)*side*co+si*forward,tz=i=>a.ry-(i?1:-1)*side*si+co*forward
 if(!a.foot||!a.four){
   a.foot=[0,1].map(i=>({x:tx(i),y:tz(i),angle:a.ra,on:true,yaw:0,roll:0,h:0}))
   a.four={s:-1,u:0,next:a.phase>.5?1:0,rolling:false,carry:0,power:undefined,sx:undefined,sz:undefined,tx:undefined,tz:undefined,sa:undefined,ta:undefined,sp:undefined,px:undefined,cruise:undefined,length:undefined,ds:undefined,fw:undefined,left:undefined,tempo:undefined,leader:undefined}
   a.phase=a.four.next*.5
 }
 const q=a.four,F=a.foot, off=i=>Math.hypot(F[i].x-tx(i),F[i].y-tz(i))
 const l=Math.min((a.homeBody38?.458:.712)*H,H*a.stride*.5)*Math.sqrt(speed)
 const strideGain=move?straight*ease4((speed-.15)/.73):0
 if(q.s<0){
    const d0=off(0),d1=off(1),r0=Math.abs(arc(a.ra-F[0].angle)),r1=Math.abs(arc(a.ra-F[1].angle))
    if(!move&&Math.max(d0,d1)<.037*H&&Math.max(r0,r1)<.32){
      for(const f of F){f.roll*=Math.max(0,1-dt*17);f.yaw=arc(f.angle-a.ra);f.on=true;f.swing=-1;f.h=0}
      q.rolling=false;q.power=0;q.carry=0
      return
    }
    if(!move||!q.rolling||Math.max(d0,d1)>.41*H&&Math.abs(d0-d1)>.12*H){
      const w=d0-d1+.09*(r0-r1)
      if(Math.abs(w)>.018)q.next=w>0?0:1
    }
    const i=q.s=q.next,b=F[i],g=F[1-i]
    q.sx=b.x;q.sz=b.y;q.tx=b.x;q.tz=b.y;q.ta=q.sa=b.angle
    q.sp=b.roll;q.px=g.roll
    q.cruise=q.rolling&&move&&g.roll>.035&&straight>.62
    q.length=move?(a.tread9?a.tread9.go:q.cruise?l:Math.min(l,Math.max(.23*H,l*.56+dist))):.19*H
    q.ds=q.cruise?clamp(.232+.11*(1-speed)-.83*Math.max(0,l/H-.635),.16,.32):0
    q.u=q.carry||0;q.rolling=move;q.carry=0
    q.fw=forward;q.left=false
 }
 const i=q.s,s=i?1:-1,b=F[i],g=F[1-i]
 const inc=move?Math.max(dt*1.36,dist/q.length):dt*(seat>.01?4.25:4.5)
 let rate=Math.max(inc,Math.abs(turn)/.92)
 if(off(1-i)>.39*H&&(a.homeBody38||!q.cruise||straight<.7||off(1-i)>.5*H))rate=Math.max(rate,Math.min(dt*5.2,dist/Math.max(.03*H,.48*H-off(1-i))*(1-q.u)))
 q.u+=rate
 const u=Math.min(1,q.u)
 if(!move||straight<.3){q.ds=Math.min(q.ds,Math.max(0,u-.06));q.cruise=false}
 const v=clamp((u-q.ds)/(1-q.ds)),sw=ease4(v)
 const power=q.power=q.cruise?a.walk*strideGain:0
 q.tempo=u>=1?0:u;q.leader=u>=1?i:1-i
 // Forecast a footfall relative to the hip at that instant. The first
 // few centimetres of travel belong to a toe roll at a stationary pivot.
 const step=q.length,proj=move?Math.min(l*.499,.32*H):0
 let lead=proj+Math.min(.45,1-q.u)*step
 if(!move)lead=0
 if(a.goal)lead=Math.min(lead,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
 const along=clamp((si*siV+co*coV)*lead,-.177*H,.59*H)
 const cross=s*Math.max(-.035*H,s*clamp((co*siV-si*coV)*lead,-.132*H,.132*H))
 const nx=tx(i)+along*si+cross*co,nz=a.tread9?a.tread9.snap(tz(i)+along*co-cross*si,co):tz(i)+along*co-cross*si
 let ux=nx-q.tx,uz=nz-q.tz
 const w=v<.35?1:Math.min(1,dt*(v>.84?1.3:3.3)/Math.max(1e-6,Math.hypot(ux,uz)))
 q.tx+=w*ux;q.tz+=w*uz
 q.ta+=arc(a.ra+clamp(turn*3,-.20,.20)-q.ta)*Math.min(1,dt*20)
 let ax=q.tx-tx(i),az=q.tz-tz(i),radius=Math.hypot(ax,az),edge=H*(.323+Math.max(0,1-q.u)*.68+.05*seat)
 if(radius>edge){q.tx-=ax*(1-edge/radius);q.tz-=az*(1-edge/radius)}
 const bend=s*.014*H*Math.sin(PI*sw)
 // A late turn can shrink the remaining swing by several simulation ticks.
 // Pay off only the available swing arc this frame. On landing, plant at
 // the reachable point and let the following step absorb the difference.
 const stepX=lerp(q.sx,q.tx,sw)+co*bend-b.x,stepZ=lerp(q.sz,q.tz,sw)-si*bend-b.y
 const factor=Math.min(1,4.88*dt/(Math.hypot(stepX,stepZ)+1e-9))
 b.x+=factor*stepX;b.y+=factor*stepZ
 b.angle=q.sa+arc(q.ta-q.sa)*sw;b.yaw=arc(b.angle-a.ra);g.yaw=arc(g.angle-a.ra)
 let heel=clamp(.314+.22*(spd-1.124),.16,.39)*strideGain
 const dsEnd=-.85*power
 let release=lerp(q.sp,dsEnd,ease4(u/Math.max(.001,q.ds)))
 if(!power)release=q.sp
 b.roll=v<=0?release:lerp(power?dsEnd:q.sp,heel,ease4((v-.055)/.77))
 const rollBack=.184*ease4((u-.601)/.399)*power
 g.roll=q.px*(1-ease4(u/.26))-rollBack
 b.on=v<=0||u>=1;g.on=true;g.h=0
 b.swing=b.on?-1:v;g.swing=-1
 b.h=b.on?0:.0023+ease4(v/.125)*ease4((1-v)/.16)*(.0197+.017*(a.lift||1)*Math.sin(PI*v))
 if(!a.homeBody38)holdFeet(a)
 a.phase=(i*.5+.5*u)%1
 if(u>=1){
   b.h=0;q.s=-1;q.next=1-i;q.carry=move?Math.min(.18,q.u-1):0
 }
}
// 서 있는 사람이 자로 잰 듯 동서남북을 보지 않게 조금씩 튼다. 걷기·앉기·물건 주고받기는 그대로.
// 대화는 둘이 비스듬히(한 사람 15~38도), 줄·기다림은 10~30도, 계산대 앞은 4~9도, 물건 볼 때 8~22도.
function standTurn(a){
 if(a.tuck6)return 0 // 의자를 넣는 동안은 의자를 똑바로 봄(비스듬히 선 채 밀면 옆걸음)
 if(a.goal||a.sit4>.02||a.stool||a.touch7||a.hands7||a.cart7||a.play6)return 0
 const k=a.state,key=Math.round((a.since||0)*8),s=sense6(a,key,167),sign=s<.5?-1:1,u=sense6(a,key,168),deg=PI/180
 if(k==='eat'||k==='sit'||k==='consult'||k==='returnWait'||k==='giveBack')return 0
 if(k==='chat'){// 짝끼리 같은 쪽으로 틀면 서로 비켜 봄
   const list=a.pair?.list,lead=list?.[0]||a,q=Math.round((lead.since||0)*8),side=sense6(lead,q,167)<.5?-1:1
   return side*(15+11*sense6(a,key,168))*deg
 }
 if(a.target||k==='order'||k==='pay'||k==='bag'||k==='pickup'||k.startsWith('at_'))return sign*(4+5*u)*deg
 if(k==='look')return sign*(8+14*u)*deg
 return sign*(10+20*u)*deg
}
// Rendering-only integrator. Store/queue coordinates, costs and the 125 ms routing
// ticks stay unchanged. Suppress the 4.1 cm probe as a steering instruction.
// 몸을 돌리는 만큼만 나아감: 가려는 쪽이 몸과 어긋나면 걸음을 줄여 먼저 돎(옆걸음 막기). 1 = 그대로
const TURN6=.52 // 한 걸음(0.125초)에 돌 수 있는 각: 240도/초
function headStep6(off){off=Math.max(0,Math.abs(off)-TURN6);return off<.02?1:off<.42?1-(off-.02)*2.25:.1}
// 이만큼까지 비어도 걸음을 이어 감(초당 2장). 전에는 0.32초만 넘으면 발을 모은 선 자세로 되돌려, 아주 느린 화면에서 선 채 미끄러졌음
const GAP6=.65
function updateMotion(a,x,y,dt,alpha,clock){
 const grip42=a.cart7?.steer42
 const seg=Math.hypot(a.x-a.px,a.y-a.py),small=seg>1e-6&&seg<.049
 const fresh=!a.motion4||clock-a.motion4.t>GAP6||Math.hypot(x-a.rx,y-a.ry)>.55+1.7*Math.max(0,clock-a.motion4.t-.3)
 if(fresh){
  a.motion4={t:clock,face:a.a,run:0,tilt:0,lead:0,bend6:0,tx:undefined,ty:undefined,strength6:0,armPhase:undefined,poseStart:undefined,duration:undefined,channels:undefined,from:undefined,mode:undefined,lastMix:undefined,dx:undefined,dz:undefined,brake:undefined,attention:undefined}
  a.foot=a.four=a.actor4=null;a.walk=0;a.rx=x;a.ry=y;a.ra=a.a
 }
 const c=a.motion4,step=Math.min(GAP6,dt),n=Math.max(1,Math.ceil(step*30-.00001)),h=step/n
 // 느린 화면: 지난 장의 자리에서 이번 자리까지를 1/30초 걸음으로 나눠 따라감(전에는 끝 자리만 좇다 6~10 cm 모자란 채 끝나고, 모자란 만큼 몸만 옮겨져 발이 남음)
 const ox=n>1?c.tx??x:x,oy=n>1?c.ty??y:y
 c.t=clock
 // 도착하는 마지막 걸음은 걷던 쪽을 보고 디딘 뒤, 다 서고 나서 볼 쪽(줄 앞·의자)으로 돎
 let face=a.pa+(a.land6!=null&&a.land6===a.stamp&&seg>.02?0:arc(a.a-a.pa)*alpha)+standTurn(a)
 // 계산하는 쪽이 이미 '가는 쪽으로 몸을 돌린 만큼만 나아가므로' 그 방향을 그대로 따름.
 // 전에는 한 번에 4.9 cm 못 미치게 움직이면 방향을 안 바꿔서, 한 화면씩 잘게 옮기는 바깥 인도에서는 몸이 끝까지 안 돌았음(광수 12/27 옆걸음)
 // 자리에 닿은 뒤에도 그리는 몸은 조금 늦게 따라옴: 다 올 때까지는 오던 쪽을 보고 걸음(닿자마자 돌면 마지막 반걸음이 옆걸음이 됨)
 if(!a.goal&&!(a.chair>=0)&&!a.cart7&&!a.ride6&&!(a.sit4>.01)&&a.land6!=null&&a.stamp-a.land6<6){const u=x-a.rx,v=y-a.ry;if(Math.hypot(u,v)>.05){const w=Math.atan2(u,v);if(Math.abs(arc(w-a.ra))<1.2)face=w}}
 // 의자를 돌아 들어가고 나올 때는 그리는 길이 계산한 길과 조금 다름: 몸은 그리는 길을 봄
 if(a.goal&&(a.chair>=0||a.exitChair>=0)&&!a.cart7&&!a.seat9&&c.tx!=null){const u=x-c.tx,v=y-c.ty;if(Math.hypot(u,v)>.012*Math.max(1,step*20)){const o=arc(Math.atan2(u,v)-face);if(Math.abs(o)<.8)c.bend6=o}else c.bend6=(c.bend6||0)*.8;face+=c.bend6||0}else c.bend6=0
 c.tx=x;c.ty=y
 // The cart solver already limits speed and swivel. During a straight
 // pull, drive the feet from that same displacement instead of braking.
 if(grip42)face=a.pa+arc(a.a-a.pa)*alpha
 c.face=face
 for(let k=0;k<n;k++){
   const v=1/(n-k),q=(k+1)/n,wx=ox+(x-ox)*q,wy=oy+(y-oy)*q
   const mu=a.homeBody38||grip42?1:1-Math.exp(-h*(small&&a.goal?5.5:23))
   let dx=(wx-a.rx)*mu,dz=(wy-a.ry)*mu
   // Damp the translation when sharply reversing. The simulation body still
   // owns the lane. Limit lag and pay it back over the next recovery step.
   if(a.seat9){dx=(x-a.rx)*v;dz=(y-a.ry)*v} // 의자 대본: 정한 자리를 그대로 밟음
   let d=Math.hypot(dx,dz)
   if(d>0&&!a.seat9){
     const cap=(a.speed+.255)*h
     let gain=Math.min(1,cap/d)
     if(c.dx!=null&&seg>.049){
       let dot=(c.dx*dx+c.dz*dz)/d
       if(dot<-.12)c.brake=.102
     }
     if(c.brake>0){gain*=1-.68*c.brake/.102;c.brake-=h}
     // Plant and pivot for a sharp about-face. Bound visual delay so that
     // the agent cannot move a full body width away from the simulated centre.
     const back=(Math.sin(a.ra)*dx+Math.cos(a.ra)*dz)/d
     if(back<.905&&seg>.02){// 몸이 25도 넘게 덜 돌았으면 먼저 돎(늦어지는 것은 18 cm까지)
       const spare=Math.max(0,(Math.hypot(wx-a.rx,wy-a.ry)-.18)/d)
       gain=Math.min(gain,Math.max(spare,h*.11/d))
     }
     if(d>.001){c.dx=dx/d;c.dz=dz/d}
     if(a.homeBody38||grip42)gain=1 // 8Hz 보행로에서 속도와 제동을 이미 적용함
     d*=gain;dx*=gain;dz*=gain
   }
   a.rx+=dx;a.ry+=dz
   const speed=d/Math.max(h,.00001)
   c.run=clamp(c.run+h*(speed>.26?1/.34:-1/.30))
   // Match the v5 world position and steering exactly. The gait envelope
   // anticipates the final planted step and eases the arms and spine first.
   const stopping=a.goal&&!a.homeBody38&&a.state!=='approach'&&a.state!=='gate'
   const remain=stopping?Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry):4
   const desired=speed>.26?(stopping?.26+.74*ease4(remain/(.73*a.speed)):1):0
   const strength=c.strength6||0
   c.strength6=strength+clamp(desired-strength,-h/.52,h/.85)
   a.walk=ease4(c.strength6)
   const want=arc(c.face-a.ra),rate=(330+50*ease4(c.run))*PI/180
   const yaw=grip42?want*v:clamp(want*(1-Math.exp(-h*20)),-h*rate,h*rate)
   a.ra+=yaw
   const lead=clamp(want*.83,-.31,.31)
   c.lead+=(lead-c.lead)*(1-Math.exp(-h*(Math.abs(lead)>.089?21:7)))
   c.tilt+= (clamp(yaw/Math.max(.0001,h)*.014,-.044,.044)*a.walk-c.tilt)*Math.min(1,h*6.7)
   strideFoot(a,d,h,dx,dz,yaw)
   if(c.armPhase==null||!a.walk)c.armPhase=a.phase
   else{
     const gap=arc(TAU*(a.phase-c.armPhase))/TAU
     c.armPhase=(c.armPhase+clamp(gap,-.28*h,1.13*h)+1)%1
   }
 }
}
function rng32(seed){
 let s=seed|0
 return ()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}
}

// 화면에 쓴 행만 보낸다. GPU 텍스처는 최초 크기에서 두 배씩만 커진다.
// 원본 배열 전체는 poses / reach가 그대로 쓰므로 인덱스와 CPU 정밀도는 바뀌지 않는다.
function rows31(t,used){
  const im=t.image
  if(!t.full31)t.full31=im.data
  let h=t.height31||16
  if(!t.height31||used>h){
    const cols=im.width*4,cap=t.full31.length/cols
    while(h<used)h*=2
    h=Math.min(h,cap)
    if(im.height!==h){t.dispose();im.height=h;im.data=t.full31.subarray(0,h*cols)}
    t.height31=h
  }
  // 한 장에 층·시간표·주차 사람이 같은 표를 차례로 씀: 이번에 쓴 줄까지만 보냄
  if(globalThis.Rows46)globalThis.Rows46(t,used,h);else t.needsUpdate=true
}
function bytes31(text){
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text)
  const s=atob(text),out=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i)
  return out
}
// 2개 모형의 그림을 먼저 준비하고, 순서대로 조립한다. 한 단계의 작은 조각은 함께 푼다.
async function blocks31(s,bin,inflate){
  const b={},keys=Object.keys(s.b)
  await Promise.all(keys.map(async k=>{
    const p=s.b[k];b[k]=await inflate(bin.subarray(p[0],p[0]+p[1]))
  }))
  return b
}
async function rest31(){
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
  else await new Promise(ok=>setTimeout(ok,0))
}
async function stock31(T,D,uni,fill,flip){
  const image=async()=>{
    if(!D.atlas||typeof Image==='undefined')return
    const im=new Image();im.src=D.atlas;await im.decode()
    const t=new T.Texture(im);if(flip)t.flipY=false
    t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t
  }
  const unpack=async()=>{
    if(D.open48){fill();return}
    if(D.raw){fill(D.raw);return}
    const stream=new Blob([globalThis.Memory39?.bin44?.(D,bytes31)??bytes31(D.bin)]).stream().pipeThrough(new DecompressionStream('deflate'))
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
    await rest31()
    fill(bytes)
  }
  await Promise.all([image(),unpack()])
}

;/* AN'S winter gestures • 26 Dec 2026 • classic script, no imports
   Local metres, seconds, radians. Right is -X, up +Y, face +Z.
   All samples are seekable, without frame history or engine mutations. */
(function (win) {
'use strict'
const {sin,cos,sqrt,PI,abs,min,max,acos,floor,atan2}=Math, TAU=2*PI,D=PI/180
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],DOWN=[0,-1,0],O=[0,0,0]
const clamp=(a,l=0,h=1)=>max(l,min(h,a)), lerp=(a,b,t)=>a+(b-a)*t
function ease(t){t=clamp(t);return t*t*t*(10+t*(6*t-15))}
function smooth(a,b,t){return ease((t-a)/(b-a))}
function pulse(t,a,b,c,d){return smooth(a,b,t)*(1-smooth(c,d,t))}
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],add=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]]
const sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const len=a=>sqrt(dot(a,a)),unit=(a,f=X)=>{let n=len(a);return n>1e-8?mul(a,1/n):f.slice()}
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
const reject=(p,n)=>add(p,n,-dot(p,n))
function rotate(v,ang){let c=cos(ang),s=sin(ang);return [v[0]*c+v[2]*s,v[1],v[2]*c-v[0]*s]}
function basis(p,y,r=0){
 const a=cos(p),b=sin(p),c=cos(r),d=sin(r)
 return [rotate([c,-d,0],y),rotate([a*d,a*c,b],y),rotate([-b*d,-b*c,a],y)]
}
const apply=(m,v)=>add(add(mul(m[0],v[0]),m[1],v[1]),m[2],v[2])
const product=(m,n)=>n.map(v=>apply(m,v))
function sdir(a,b,t,via=Z){
 let c=clamp(dot(a,b),-1,1)
 if(c>.998)return unit(mix(a,b,t),b)
 if(c<-.98){let m=unit(reject(via,a),Y);return t<.5?sdir(a,m,2*t):sdir(m,b,t*2-1)}
 let w=acos(c);return add(mul(a,sin((1-t)*w)/sin(w)),b,sin(t*w)/sin(w))
}
function character(p,base){
 p=p||{}
 const age=clamp(Number(p.age??base[2]),3,100),female=/^(f|w|woman|female|여|여성|여자)$/i.test(String(p.sex??p.gender??base[1]))
 let h=Number(p.height??p.heightM??(p.stature?1.7*p.stature:base[0]));if(h>3)h/=100
 if(!Number.isFinite(h+age))throw new TypeError('Finite age and height required')
 const k=clamp(h,.83,2.16)/1.7,old=smooth(55,80,age),young=1-smooth(8,17,age)
 const w=clamp(p.build??1,.8,1.24)
 const shoulder=p.shoulderX??(female ? .147:.171)*w,hip=p.hipX??shoulder*(.086/.169)
 return {k,age,old,young,female,w,shoulder,hip,depth:1-.19*old+.04*young,tempo:1-.16*old+.105*young+(female ? .016:-.006),seed:(p.seed?? .13)*2.417}
}
// Analytical two-link projection. The soft shoulder stop changes only a target,
// never a bone length. The planted heel stays fixed through the leg solve.
function limitReach(x,lo,hi,e){
 if(x>hi-e)return hi-e*Math.exp((hi-e-x)/e)
 if(x<lo+e)return lo+e*Math.exp((x-lo-e)/e)
 return x
}
function ik(start,end,a,b,pole,arm){
 let line=sub(end,start),d=len(line),axis=unit(line,DOWN)
 if(arm){let near=sqrt(a*a+b*b+2*a*b*cos(144.8*D))
  d=limitReach(d,near,a+b-.0007,.006);end=add(start,axis,d)}
 const c=clamp((d*d-a*a-b*b)/(2*a*b),-1,1)
 const u=(a*a-b*b+d*d)/(2*max(d,1e-6)),h=sqrt(max(0,a*a-u*u))
 const bend=unit(reject(pole,axis),unit(reject(X,axis),Z))
 return {mid:add(add(start,axis,u),bend,h),end,flex:acos(c),pole:bend}
}
function swingAxis(from,to,n){
 const k=cross(from,to),c=dot(from,to)
 if(c<-.98){
   const mid=unit(reject(Z,from),Y)
   return swingAxis(mid,to,swingAxis(from,mid,n))
 }
 return add(add(n,cross(k,n)),cross(k,cross(k,n)),1/(1+c))
}
function limb(a,b){
 const y=unit(sub(a,b),Y),q=1+y[1]
 if(q<.000001)return [X.slice(),y,[0,0,-1]]
 const x=unit([1-y[0]*y[0]/q,-y[0],-y[0]*y[2]/q])
 return [x,y,cross(x,y)]
}
const L=[]
function define(id,name,label,duration,upper,roles,variants){
 L.push(Object.freeze({id,name,label,duration,upper:!!upper,loop:id===5||id===6,pair:!!roles,roles:Object.freeze(roles||[]),variants:variants||1}))
}
define(1,'camera','사진 찍기',6,true)
define(3,'wave','크게 부르기',4,true)
define(4,'stroller','유모차 아이 봐주기',10)
define(5,'holdHands','어른과 아이 손잡고 걷기',2.56,false,['adult','child'])
define(8,'showClothes','옷 대 보고 보여주기',9,true)
define(10,'lowShelf','쪼그려 아래 칸 보기',8)
define(12,'bow','직원 인사',3)
define(13,'giveBag','두 손으로 쇼핑백 전달',5,false,['giver','receiver'])
define(2,'photoPose','사진 찍히기',6,false,null,3)
define(6,'linkArms','팔짱 끼고 걷기',1.27,false,['inside','companion'])
define(7,'takeOffCoat','외투 벗어 팔에 걸기',9)
define(9,'tryShoes','신발 신어 보기',18)
define(11,'guide','방향 안내',6,true)
define(14,'taste','시식 건네고 먹기',7,false,['server','taster'])
define(15,'directory','안내판에서 찾기',8,true)
define(16,'turnBack','멈춰 돌아서기',3)

const list=Object.freeze(L.sort((a,b)=>a.id-b.id))
const lookup=Object.create(null)
for(const m of list)for(let k of [m.id,m.name,m.label])lookup[String(k).toLowerCase()]=m
function sample(name,t,person={},out={}){
 const p=person||{},key=typeof name==='object'?name.name:name
 const M=lookup[String(key).toLowerCase()]||lookup[Number(key)]
 if(!M)throw new RangeError('Unknown motion '+key)
 if(!Number.isFinite(t))throw new TypeError('Motion time in seconds')
 const id=M.id,loop=M.loop,T=M.duration,paired=M.pair
 const second=paired&&(p.role===1||p.role==='B'||p.role===M.roles[1]||(!p.role&&p.role!==0&&id===5&&p.age<15))
 const aa=[1.72,'M',34],bb=id===5?[1.16,'F',7]:[1.625,'F',32]
 const A=character(second?p.partner:p,aa),B=character(second?p:p.partner,bb)
 const C=second?B:A,K=C.k,kg=min(A.k,B.k),scale=(A.k+B.k)*.5
 const variant=clamp(Math.round(p.variant||1),1,M.variants)
 const pace=paired?(A.tempo+B.tempo)/2:C.tempo
 const period=loop?T/pace:T,time=loop?t-period*floor(t/period):clamp(t,0,T)
 // Paired paths share one clock. Profile warping never changes either boundary.
 const u=time/period,clock=loop?T*u:time+(pace-1)*T*sin(TAU*u)/TAU
 const gate=loop?1:pulse(clock,0,.58,T-.64,T)
 const breath=gate*sin((loop?TAU*u:1.83*time)+C.seed),sway=gate*sin((loop?TAU*u:1.33*time)+1.6*C.seed)
 const root=[0,0,0];let facing=0,stepLength=0,phase=0
 let space=0,meeting=null,engaged=false,otherPosition=null,otherYaw=0
 let hp=0,hy=0,hr=0,cp=.008*breath,cy=0,cr=0,neckP=.006*breath,neckY=0,neckR=0
 let dx=.008*sway,dy=.923,dz=.002*breath,sit=0
 let prop=null,cue='',overlay=gate,goal=[],support=null,carry=null
 let st=[-1,1].map(s=>({pos:[s*(C.hip+.008),0,-s*.024],yaw:s*.052,roll:0,on:true,phase:0}))
 const S=(a,b,delay=0)=>smooth(a+delay,b+delay,clock)
 const P=(a,b,c,d,delay=0)=>pulse(clock,a+delay,b+delay,c+delay,d+delay)
 function hand(i,f,pos,direction,normal,shape='open',pole,absolute=false){
  goal[i]={f:clamp(f),pos,direction:unit(direction),normal:unit(normal),shape,pole,absolute}
 }
 function worldPoint(a){return add(root,rotate(mul(a,K),facing))}
 function localPoint(a){return mul(rotate(sub(a,root),-facing),1/K)}
 function place(a,b,yawA=0,yawB=0){
   const v=second?b:a;root[0]=v[0];root[1]=v[1];root[2]=v[2]
   facing=second?yawB:yawA;otherPosition=second?a:b;otherYaw=second?yawA:yawB;space=len(sub(a,b))
 }
 function item(type,pos,angles=[0,0,0],visibility=1){
  prop={type,position:worldPoint(pos),rotation:[angles[0],angles[1]+facing,angles[2]],weight:clamp(visibility)}
 }
 function foot(i,pos,yaw,lift=0,roll=0){
   st[i]={pos,yaw,roll,on:lift<=1e-28,phase:lift}
 }
 // A foot lands at one world point. During stance only the advancing root changes.
 function walk(cycles,total){
  const stride=total/cycles,stance=.55
  phase=cycles*u;stepLength=stride/2
  for(let i=0;i<2;i++){
   const s=i?1:-1,q=phase+(i ? .5:0),f=q-floor(q),v=clamp((f-stance)/(1-stance))
   const lift=sin(PI*v)**2,z=stride*(stance*.5-f+v-sin(TAU*v)/TAU)
   const heel=(.066+.006*sin(TAU*v))*lift
   foot(i,[s*(C.hip+.007+.014*lift),heel,z/K],s*.057,lift,(.26*sin(TAU*v)+.062)*lift)
   st[i].air=true
  }
  const g=TAU*phase
  dx=.021*sin(g-.28);dy=.861-.011*cos(2*g-.51);dz=.008
  hy=-.091*cos(g-.24);hr=.027*sin(g-.28)
  cy=.099*cos(g+.26);cr=-.018*sin(g-.34);cp+=.048
  neckY=-cy*.73;neckP-=.026
  for(let i=0;i<2;i++){
   let s=i?1:-1,w=s*cos(g-.28)
   hand(i,1,[s*(C.shoulder+.094),-.146+.033*w,.079+.159*w],[s*.055,-.932,.26+.36*w],[-s,.02,.09],'open',[s*.52,-.36,-.99])
  }
 }
 // A and B face each other. Both use a physical palm surface, with opposite
 // normals on the contact plane. Retraction starts after the recipient settles.
 function facePair(gap){
   place([0,0,-gap/2],[0,0,gap/2],0,PI)
 }
 function touch(i,f,c,dir,normal,shape,pole){
   let n=unit(normal),d=unit(reject(dir,n),Y)
   hand(i,f,add(localPoint(c),n,-.017),d,n,shape,pole,true)
 }
 const depth=C.depth
 switch(id){

 case 1:{
   const look=P(.05,.68,5.19,5.83),load=P(.19,1.36,4.85,5.91),lift=P(1.04,2.23,4.01,5.11)
   const aim=P(1.55,2.56,4.0,4.9),snap=P(3.04,3.16,3.23,3.38),inspect=P(4.23,4.85,5.17,5.76)
   neckP+=.32*look-.30*lift+.09*inspect;neckY+=.09*P(.01,.44,.49,1.4)-.067*aim
   cp+=.063*P(.23,1.07,4.88,5.71)-.044*lift;cy-=.069*P(.27,1.25,4.32,5.44)
   hy-=.037*P(.46,1.47,4.61,5.69);dx+=.023*P(.45,1.44,4.52,5.89)
   let x=-.014-.024*aim,y=.211+.289*lift-.005*snap+.003*breath,z=.354+.057*lift-.042*inspect
   for(let i=0;i<2;i++){
    let s=i?1:-1,q=i?P(.36,1.45,4.8,5.83):load
    hand(i,q,[x+s*.084/K,y+(i?0:-.006*snap),z],[-s*.04,.62+.25*lift,.62-.34*lift],[-s,0,.06],'grip',[s*.63,-1,-.36])
   }
   carry=hip=>{item('phone',add(hip,[x,y,z]),[-.42*(1-lift),PI,PI/2],load);prop.shutter=snap}
   cue=clock<1.5?'prepare':clock<3.04?'frame':clock<3.36?'shutter':clock<4.28?'hold':'review'
   break
 }
 case 3:{
   let a=P(.06,.64,3.12,3.89),b=P(.2,.85,3.04,3.79),w=P(.32,1.14,2.85,3.94)
   let wave=P(.93,1.31,2.58,3.05),fast=TAU*(clock-1.26)*1.21
   let side=sin(fast)*wave
   neckY-=.38*a;neckP-=.105*a-.09*P(.9,1.3,1.38,1.72)
   cy-=.19*b;hy-=.077*P(.43,1.1,3.17,3.96);cr+=.067*b;dx-=.043*P(.41,1.24,3.12,3.94)
   dy-=.016*sin(fast-.48)*wave
   let liftEdge=4*w*(1-w)
   hand(0,w,[-.369+.146*side,.842+.017*cos(fast*2)*wave,.172+.161*liftEdge],[.36*sin(fast+.5)*wave,1,.115],[0,.03,1],'open',[-.91,-.3,-.42])
   hand(1,b,[C.shoulder+.122,-.172,.132],[.18,-1,.22],[-1,-.1,0])
   cue=wave>.1?'wave':'lift'
   break
 }
 case 4:{
   const look=P(.03,.9,8.84,9.89),lean=P(.24,2.42,7.57,9.77),sink=P(.45,2.56,7.79,9.97)
   const lean2=P(3.68,4.66,5.31,6.68),tap=P(2.35,3.66,6.87,7.89)
   const stroke=sin(4.35*clock)*tap
   neckP+=.38*look+.052*stroke-.085*lean;neckY+=.14*look-.18*lean2
   cp+=depth*(.691*lean+.084*lean2);cy+=.069*lean-.095*lean2
   hp=.166*sink;dz-=.089*sink;dx+=.026*sink;dy-=.137*sink*depth+.115*max(0,K-.96)*sink
   const front=.713+.099*(K-1)-.31*max(0,.83-K),height=min(.683,.683*K+.07)
   hand(1,P(.49,2.31,7.72,9.62),mul([.173,height,front-.247],1/K),[.05,-.82,.78],[0,-1,-.75],'grip',[1,-.62,-.39],true)
   hand(0,P(.71,2.84,7.01,9.4),mul([-.075+.036*stroke,.825+.059*tap+.012*stroke,front-.215+.054*tap],1/K),[.54,-.21,.80],[0,-1,-.44],'open',[-.94,-.49,-.62],true)
   item('stroller',[0,0,front/K],[0,PI,0]);cue=tap>.2?'comfort':'check'
   break
 }
 case 5:{
   const total=min(1.94*A.k,2.775*B.k)
   const spacing=.285*(A.k+B.k)+.028+.045*smooth(1.50,1.68,A.k/B.k)
   place([-spacing/2,0,t*total/period],[spacing/2,0,t*total/period])
   walk(second?3:2,total)
   const top=1.279*B.k,low=.725*A.k
   const useful=clamp((.804*A.k+1.08*B.k)*.5,low,min(1.675*B.k,1.12*A.k))
   const shift=TAU*u*2
   const at=[-spacing/2+.29*A.k+.013*sin(shift),useful+.016*kg*sin(shift+.7),t*total/period+(.123+.077*sin(shift-.8))*kg]
   let n=second?1:-1
   const meetSide=second?0:1,side=second?1:-1
   const delta=clamp((useful-top)/B.k,-.8,.6)
   const pointing=second?[0,delta+.25,.34]:[0,-1,.28]
   touch(meetSide,1,at,pointing,[-side,0,0],'grip',[second?-.17:.26,-.33,-1])
   const glance=pulse(u,.04,.21,.44,.66)
   neckY+=-n*.51*glance;neckP+=n*(-.38)*glance
   meeting=[at];engaged=true;cue='hold'
   break
 }
 case 8:{
   const down=P(.05,.85,3.52,4.35),take=P(.21,1.45,7.63,8.93)
   const fit=P(1.17,2.51,6.42,7.72),show=P(3.67,4.95,6.02,7.5)
   const check=P(2.03,2.43,2.94,3.5)
   neckP+=.405*down+.1*check-.064*show;neckY+=.636*P(3.46,4.31,6.51,7.31)
   cp+=.146*P(.26,1.15,1.44,2.65)+.067*down
   cy+=.44*show;hy+=.254*P(3.86,5.12,6.18,7.72)
   dx+=.048*P(3.89,5.29,6.32,7.83);hr=.03*show
   const r=.373*show,g=[.028*show,.118+.239*fit+.014*check,.429-.204*fit+.038*show]
   for(let i=0;i<2;i++){
    let s=i?1:-1
    let v=add(g,rotate([s*.173,s*.015*show,0],r))
    hand(i,i?P(.32,1.52,7.57,8.82):take,v,[-s*.68,.55,.56],[-s,.05,.48],'grip',[s*.86,-.73,-.46])
   }
   carry=hip=>item('garment',add(hip,g),[0,r,.077*show],take)
   cue=show>.35?'show':fit>.2?'fit':'lift';break
 }
 case 10:{
   const neck=P(.02,.98,6.86,7.66),bend=P(.25,1.65,6.44,7.76),squat=P(.45,2.35,5.88,7.96)
   const reach=P(2.06,3.01,4.9,6.05),scan=P(3.2,4.2,4.66,5.39)
   let a=depth*squat
   neckP+=.358*neck-.445*squat+.13*scan;neckY-=.29*neck-.47*scan
   cp+=.707*bend-.09*squat;hp=.427*a;cy-=.095*bend-.16*scan;hy-=.065*squat
   dx-=.035*a;dy-=.493*a;dz-=.232*a
   hand(0,P(.59,1.85,6.60,7.85),[-.383+.085*reach+.035*scan,.16-.155*reach,.471+.195*reach],[.015,-.73+.45*reach,.81],[.84,-.58,.08],'open',[-1,-.47,-.46])
   hand(1,P(.7,2.1,6.04,7.55),[.194,.136,.399],[-.34,-.52,.81],[-.52,-.82,-.19],'open',[.85,-.2,-.72])
   cue=reach>.25?'inspect':'lower';break
 }
 case 12:{
   const prep=P(.06,.65,2.38,2.98),a=P(.09,.79,1.58,2.55),b=P(.24,1.08,1.71,2.76),h=P(.39,1.2,1.89,2.94)
   neckP+=.173*a-.077*b;cp+=.55*depth*b;hp=.103*h;dy-=.006*h;dz-=.053*h
   cr*=.2;dx*=.34
   for(let i=0;i<2;i++){
    let s=i?1:-1
    hand(i,prep,[s*.034,-.041-.07*b+(i ? .009:0),.174+.055*b+(i ? .038:0)],[-s*1.13,-.57,-.065],[0,.03,-1],'open',[s*.74,-.64,-.82])
   }
   cue=b>.8?'hold':'bow';break
 }
 case 13:{
   const gap=.805*scale
   facePair(gap)
   const send=P(.39,2.07,2.91,4.27),take=P(.76,2.34,3.22,4.92)
   const weight=second?take:send,f=second?P(1.04,2.37,4.18,4.96):P(.14,1.18,2.68,3.95)
   const nod=P(.11,.66,.86,1.6,second ? .45:0)+P(3.03,3.41,3.54,4.26,second ? .14:0)
   neckP+=.143*nod+.202*weight;cp+=.152*depth*weight;hp=.073*weight;dz+=.027*weight;dy-=.019*weight
   const z=lerp(-gap*.208,0,S(.63,2.17))+gap*.208*S(2.96,4.21)
   const y=1.062*scale-.093*(1-S(.32,1.81))-.13*S(3.31,4.51)-.014*P(2.31,2.62,2.85,3.14)
   meeting=[[-.064,y,z],[.064,y,z]];engaged=clock>=2.37&&clock<=2.68
   for(let i=0;i<2;i++){
    let s=i?1:-1,c=meeting[second?1-i:i]
    touch(i,f,c,second?[-s*.5,-.34,.846]:[-s*.56,.51,.803],[0,second ? .82:-.82,.56],'grip',[s*.73,-.98,-.41])
   }
   prop={type:'bag',position:[0,y,z],rotation:[0,0,0],weight:P(.15,1,4.12,4.98),owner:clock<2.54?'giver':'receiver'}
   cue=engaged?'both':clock<2.4?'offer':'take'
   break
 }

 case 2:{
   const look=P(.04,.79,4.98,5.67),ch=P(.22,1.16,4.63,5.82),load=P(.4,1.37,4.49,5.99)
   const lift=P(.43,1.7,4.49,5.84),smile=P(1.26,1.88,4.37,4.99)
   const v=variant===2?1:-1
   neckY-=v*.27*look;neckR+=v*.139*smile;neckP+=.054*smile-.032*look
   cy+=v*.281*ch;cp+=.059*ch+.036*smile
   hy+=v*.169*load;hr=.032*load;dx+=v*.037*load;dy-=.014*load
   let footMove=P(.57,1.36,4.34,5.29),left=v>0?0:1,s=left?1:-1
   const rise=.036*sin(PI*footMove)**2
   foot(left,[s*(C.hip+.008+.049*footMove),rise,-.024*s+.112*footMove],s*(.052+.17*footMove),rise)
   if(variant===1){
    hand(0,lift,[-.147,.559,.214],[.30,.94,.22],[.12,-.09,1],'point',[-.48,-1,-.13])
    hand(1,load,[.213,-.046,.154],[-.43,-.87,.21],[-.83,.15,-.5],'open',[1,-.25,-.41])
   }else if(variant===2){
    for(let i=0;i<2;i++){
     const a=i?1:-1
     hand(i,P(.45,1.56,4.39,5.73,i ? .109:0),[a*.13+.047,.553+a*.012,.217],[-a*.45,.94,-.14],[-a,-.34,.11],'open',[a*.36,-1,-.044])
    }
   }else{
    const rock=.23*sin(6.6*clock)*P(1.54,2.21,3.57,4.28)
    hand(1,lift,[.328+rock*.43,.549+smile*.069,.186],[rock,1,.06],[.06,-.05,1],'open',[.87,-.91,-.32])
    hand(0,load,[-.19,.042,.151],[.48,-.88,.16],[.99,.39,-.45],'open',[-1,-.35,-.71])
   }
   cue=smile>.8?'holdPose':'prepare';break
 }
 case 6:{
   const total=.974*kg,g=TAU*u
   const gap=.531*scale
   place([-gap*.5,0,t*total/period],[gap*.5,0,t*total/period+.042*scale])
   walk(1,total)
   const i=second?0:1,s=second?-1:1
   let a=sin(g+.4),b=cos(g)
   const c=[(-.044+.007*a)*scale,(1.089+.014*sin(2*g))*scale,t*total/period+(.258+.019*b)*scale]
   // The companion reaches across the crook, while the inside arm folds up.
   touch(i,1,c,second?[-.53,-.171,1]:[.06,1.24,1],[s,-.32*s,0],'grip',second?[-.11,-.91,-.22]:[.177,-1,-.68])
   cy=cy*.45+s*.084;dx=dx*.6+.007*s;hy*=.73
   neckY+=s*(.153+.15*sin(g-.9));neckP+=.031*sin(g+.3)
   meeting=[c];engaged=true;cue='linked';break
 }
 case 7:{
   const tilt=P(.05,.92,5.62,8.53)
   const peel=P(1.22,2.57,3.26,4.41),free=P(3.23,4.66,5.38,6.62),fold=P(5.09,6.74,7.39,8.77)
   const start=S(.12,1.15),end=S(7.06,8.98)
   neckP+=.29*tilt+.139*fold;neckY+=-.5*peel+.52*free+.21*fold
   cy+=-.257*P(1.4,2.75,3.39,4.53)+.32*P(3.41,4.87,5.38,6.84)+.151*fold
   cp+=.099*tilt+.072*fold;hy+=-.14*P(1.59,2.97,3.52,4.68)+.159*P(3.55,5.02,5.64,6.87)
   dx+=.036*peel-.039*free;dy-=.018*(peel+free);cr+=.063*(peel-free)
   const pull=S(1.24,2.75),unhook=S(3.19,4.53),gather=S(4.81,6.03),placeCoat=S(6.09,7.43)
   let right=mix([-.078,.335,.213],[-.36,-.093,-.071],pull)
   right[0]-=.127*sin(PI*pull)
   right=mix(right,[-.035,.036,.326],unhook)
   right[0]-=.099*sin(PI*unhook)
   right=mix(right,[-.139,.281,.406],gather)
   right=mix(right,[.166,.2,.381],placeCoat)
   const left=mix(mix(mix([.093,.35,.224],[-.137,.222,.336],pull),[.396,-.091,-.016],unhook),[.291,.109,.308],gather)
   left[0]+=.117*sin(PI*gather);left[2]+=.101*sin(PI*unhook)
   const rd=mix(mix([.39,.61,.41],[-.3,-1,.02],pull),[.81,-.13,.62],unhook)
   const ld=mix(mix(mix([-.28,.65,.31],[-.82,.21,.45],pull),[.21,-1,.21],unhook),[-.32,.17,1],gather)
   hand(0,start*(1-end),right,rd,[.75,-.1,-.51],'grip',[-1,-.75,-.49+.43*placeCoat])
   hand(1,start,left,ld,[-1,.01,-.49],'grip',[.91,-.85,-.37+.69*peel])
   support={type:'coat',open:S(.5,1.83),rightFree:S(1.69,3.18),leftFree:S(3.61,5.02),drape:placeCoat}
   cue=clock<1.35?'collar':clock<3.35?'freeR':clock<5.16?'freeL':clock<6.34?'gather':clock<7.56?'drape':'carry'
   break
 }
 case 11:{
   const side=p.side==='L'?1:-1,i=side===1?1:0
   const look=P(.12,1.12,3.32,4.63),ch=P(.29,1.34,3.77,5.25)
   const arm=P(.41,1.79,3.83,5.76),indicate=P(1.12,2.07,3.65,4.51)
   const sweep=P(2.12,3.04,3.56,4.48)
   neckY+=side*(.577*look+.125*sweep-.23*P(3.76,4.46,4.94,5.46))
   neckP-=.076*look-.131*P(4.54,4.89,5.01,5.43)
   cy+=side*.382*ch;hy+=side*.136*P(.49,1.55,3.97,5.71);dx+=side*.023*ch
   cp+=.059*ch
   hand(i,arm,[side*(.386+.187*indicate+.084*sweep),.208+.178*indicate+.032*sweep,.351-.085*sweep],[side*.797,.114,.608],[-side*.32,-.65,.41],'point',[side*.61,-1,-.67])
   hand(1-i,P(.68,1.7,4.36,5.65),[-side*.105,.097,.237],[side*.62,.05,.71],[0,1,0])
   cue=indicate>.64?'indicate':look>.4?'look':'return';break
 }
 case 15:{
   const scan=P(.1,1.27,6.37,7.62),raise=P(.52,1.98,6.39,7.88)
   const across=S(2.2,3.8),down=S(3.89,4.62),seek=S(4.71,5.71),tap=P(5.47,5.92,6.01,6.23)
   let x=-.28+.181*across+.19*seek,y=1.44-.214*down-.11*seek
   neckY+=scan*(-.397+.36*S(2.01,3.62)+.262*S(4.51,5.54))
   neckP+=scan*(.055+.262*S(3.68,4.51)+.157*S(4.44,5.5))
   cp+=.123*P(.29,1.53,6.48,7.81)
   cy+=(-.132+.26*S(4.62,5.87))*P(.29,1.57,6.58,7.84)
   dx+=(-.052+.108*S(4.74,5.98))*P(.47,1.73,6.62,7.96);dz+=.047*raise
   const dir=unit([.018+.193*seek,.191-.28*down,1])
   const tip=[x,y,.603+.02*tap]
   hand(0,raise,add(tip,dir,-.06),dir,[1,-.3,.02],'point',[-.63,-.78,-.12],true)
   support={type:'board',point:worldPoint(tip),planeZ:.623*K}
   cue=tap>.35?'found':scan>.55?'trace':'look';break
 }

 case 9:{
   const lower=P(.74,2.86,10.44,12.76)
   sit=lower
   const down=P(.04,1.03,11.86,13.5),toe=P(4.67,6.49,8.34,9.89)
   const lean=P(2.7,3.94,4.67,5.96),check=P(6.05,6.96,8.29,9.64)
   const rise=P(9.89,10.73,11.24,12.97),hinge=P(.29,1.22,1.39,2.62)
   const step1=S(13.74,14.64),step2=S(14.79,15.79)
   const path=.237*S(13.27,14.78)+.272*S(14.29,16.1)
   const adjust=P(2.83,3.81,4.70,5.77)
   const tighten=P(3.21,4.01,4.57,5.49)
   const footUp=sin(PI*toe)**2
   const swingA=sin(PI*step1)**2,swingB=sin(PI*step2)**2
   const bob=P(13.18,13.95,15.78,16.66)
   const length=.509
   root[2]=path*K;stepLength=length*K
   // A short heel test followed by a deliberate step and a closing step.
   let fx=C.hip+.008
   foot(0,[-fx-.053*toe-.086*adjust,.081*footUp+.065*swingA+(.158+.22*(1-depth))*adjust,.024+.027*adjust+.234*toe+length*step1-path],-.052-.204*toe-.12*check*sin(4.7*clock),
        footUp+swingA+toe+adjust,-.268*toe+.13*swingA)
   foot(1,[fx,.067*swingB,-.024+length*step2-path],.052,swingB,.127*swingB)
   dy-=.383*lower+.027*rise+.041*bob-.011*(swingA+swingB)
   dz-=.359*lower-.054*rise;dx+=.022*lean+.047*P(13.17,13.93,14.1,14.68)-.057*P(14.49,14.97,15.39,16.23)
   hp=.17*lower+.106*hinge+.165*rise
   cp+=.168*lower+depth*(.414*hinge+.691*lean+.453*rise+.23*check)+.063*bob
   cy-=.135*lean+.036*check-.092*(swingB-swingA);hy+=.083*(swingA-swingB)-.066*lean
   neckY-=.24*P(2.33,3.22,8.64,9.56)
   neckP+=.344*down-.064*lean+.128*check+.177*P(12.44,13.18,15.76,16.98)
   hand(0,P(.39,2.44,10.35,12.73),[-.328+.017*lean+.050*tighten-.031*sin(PI*tighten),.143-.227*lean+.034*check-(.207-.22*(1-depth))*tighten,.313+.182*lean+.105*check-.042*tighten],
         [.17+.24*tighten,-.78,.48+.32*check-.48*tighten],[.9,.05,.12],'open',[-.86,-.68,-.65])
   hand(1,P(.36,2.52,10.43,12.88),[.285-.023*lean,.159-.037*lean,.291+.18*lean],[-.24,-.62,.88],[-.39,-.91,-.62],'open',[.86,-.63,-.64])
   if(clock>13){
    let arm=.151*(step1-2*step2+S(15.63,16.76))
    for(let i=0;i<2;i++){
     let s=i?1:-1
     hand(i,bob,[s*(C.shoulder+.101),-.156+s*arm*.21,.094+s*arm],[.02*s,-.98,.23+s*arm*2],[-s,0,.07])
    }
   }
   support={type:'seat',position:[0,.45*K,-.39*K],height:.45*K,steps:+(clock>=14.64)+ +(clock>=15.79),shoe:'R'}
   cue=clock<2.86?'sitDown':clock<5.13?'adjustShoe':clock<9.5?'extendFoot':clock<12.82?'stand':clock<14.72?'step1':clock<15.82?'step2':'settled'
   break
 }
 case 14:{
   const gap=.824*scale
   facePair(gap)
   const offer=P(.34,1.96,2.72,4.25),receive=P(.94,2.25,2.85,3.89)
   const bite=P(3.25,4.31,4.77,5.68),eat=P(2.76,3.45,4.77,6.27)
   const rock=P(4.84,5.15,5.93,6.43)
   const bow=P(.7,1.34,1.66,2.13,second ? .15:0)
   const nod=P(5.01,5.34,5.44,5.95,second?0:.39)
   const pull=S(2.81,3.75)
   const at=[-.133*scale,1.137*scale-.065*(1-S(.49,1.76))+.015*pull,-.161*(1-S(.34,1.98))+.096*scale*pull]
   const present=second?receive:offer
   cp+=.155*depth*present+.046*nod;hp=.069*present;dy-=.013*present
   dz+=.023*present;cy+=.129*(second?-1:1)*present
   neckP+=.15*bow+.178*present+.175*nod+(second ? .081*bite+.023*sin(clock*12.6)*rock:0)
   neckY+=.12*present*(second?1:-1)
   meeting=[at];engaged=clock>=2.26&&clock<=2.68
   if(!second){
    touch(0,P(.28,1.81,2.68,3.96),at,[.25,.54,.78],[-.12,-.81,.55],'grip',[-.77,-.83,-.26])
    hand(1,P(.15,1.01,3.09,4.78),[.113,.127,.305],[-.33,.061,.99],[0,1,-.059])
   }else{
    touch(1,P(.7,2.26,5.32,6.37),at,[-.35,-.031,.92],[-.12,.81,.55],'grip',[.68,-.91,-.25])
    hand(0,P(2.24,3.68,4.83,6.37),[-.076,.155+.123*bite,.268], [.62,.13,.81],[0,1,-.13])
   }
   carry=(hip,mouth)=>{
     const lip=add(mouth,[.006,-.082,.068])
     const stand=second?goal[1].pos:localPoint(at)
     const target=mix(mix(stand,[.132,1.235,.334],eat),lip,bite)
     if(second){
       const h=goal[1]
       h.pos=target
       const start=h.direction,end=unit([-.71,.697,-.121])
       const axis=unit(reject([-.51,-.16,-.85],end))
       const endN=swingAxis(start,end,h.normal)
       const twist=atan2(dot(cross(endN,axis),end),dot(endN,axis))*eat
       h.direction=sdir(start,end,eat)
       const base=swingAxis(start,h.direction,h.normal)
       h.normal=add(mul(base,cos(twist)),cross(h.direction,base),sin(twist))
       prop={type:'taste',owner:clock<2.56?'server':'taster',position:mix(add(at,[0,.045,0]),worldPoint(add(target,[0,.056,-.038])),eat),rotation:[-.74*eat,facing*eat,0],weight:P(.47,1.1,4.53,4.79)}
     }else prop={type:'taste',owner:clock<2.56?'server':'taster',position:add(at,[0,.045,0]),rotation:[0,0,0],weight:P(.47,1.1,4.53,4.79)}
   }
   cue=engaged?'transfer':clock<2.34?'offer':clock<3.53?'take':clock<4.87?'bite':clock<6.17?'chew':'return'
   break
 }
 case 16:{
   const brake=P(.01,.4,.54,.98)
   const sign=p.side==='R'?-1:1
   const look=S(.047,1.96),torso=S(.218,2.153),hipTurn=S(.392,2.33)
   const headLead=P(.052,.61,1.23,2.23)
   // Footfalls have their own event-space anchors. No spin on a loaded foot.
   const first=S(.049,.54),a=S(.64,1.24),b=S(1.24,1.88),c=S(1.89,2.49)
   const adv=.269*S(0,.715)+.079*S(1.36,2.28)
   root[2]=adv*K;facing=sign*PI*hipTurn
   const r=C.hip+.008
   const right=sign>0?0:1,left=1-right
   const lift=q=>4*q*(1-q)
   function plant(i,loc,y,phase,height){
     const h=lift(phase)
     const local=rotate([sign*loc[0],h*height,loc[1]-adv],-facing)
     foot(i,local,sign*y-facing,h,.122*h)
   }
   let r1=mix([ -r,.024],[-r,.32],first)
   let p1=mix(r1,[r,.348-.024*sign],b)
   p1[1]+=.105*lift(b)
   plant(right,p1,lerp(-.052,PI-.052,b),clock<.98?first:b,.082)
   let p2=mix(mix([r,.159],[.006,.032],a),[-r,.348+.024*sign],c)
   p2[0]+=.057*lift(a)-.108*lift(c)
   plant(left,p2,lerp(lerp(.052,1.779,a),PI+.052,c),clock<1.58?a:c,.077)
   dx+=sign*(.041*lift(first)-.042*lift(a)+.032*lift(b)-.035*lift(c))
   dy-=.054*brake+.043*P(.4,.91,2.27,2.81);dz+=.039*brake
   cp+=.133*brake+.057*headLead;cy+=sign*PI*(torso-hipTurn)
   neckY+=sign*(PI*(look-torso)+.386*headLead)
   neckP-=.087*headLead;hy+=sign*.038*brake
   for(let i=0;i<2;i++){
    const s=i===right?-1:1
    hand(i,P(0,.38,2.27,2.98),[s*sign*(C.shoulder+.124+.073*headLead),-.109+.048*brake+.052*headLead,.129-s*.118*brake+s*.098*headLead],
        [s*.09*sign,-1,.282+s*.15*headLead],[-s*sign,0,0])
   }
   cue=clock<.615?'stop':clock<1.87?'pivot':clock<2.5?'close':'settle'
   break
 }

 }
 // Lift only the swinging foot. Roll about the heel or the ball of the foot.
 const pelvisAxes=basis(hp,hy,hr),chestAxes=basis(cp,cy,cr)
 const cap=(a,b,w=.007)=>{let h=max(w-abs(a-b),0);return min(a,b)-h*h/(4*w)}
 for(let i=0;i<2;i++){
  let f=st[i],s=i?1:-1
  f.axis=basis(f.roll,f.yaw)
  const pivot=f.roll>=0 ? .184:-.074
  f.sole=f.air?f.pos:add(f.pos,rotate([0,pivot*sin(f.roll),pivot*(1-cos(f.roll))],f.yaw))
  f.ankle=add(f.sole,f.axis[1],.081)
  f.base=mul(pelvisAxes[0],s*C.hip)
  let d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle),lat2=d[0]*d[0]+d[2]*d[2]
  const ceiling=f.ankle[1]-f.base[1]+sqrt(max(.00001,.8438**2-lat2))
  dy=cap(dy,ceiling,loop ? .037:id===16 ? .010+.027*P(.08,.29,2.50,2.85):id===9 ? .010+.027*P(13.04,13.46,16.48,17.16):.010)
 }
 for(let i=0;i<2;i++){
  let f=st[i],d=sub([dx+f.base[0],0,dz+f.base[2]],f.ankle)
  let h=f.ankle[1]-f.base[1]+sqrt(max(0,.291**2-d[0]**2-d[2]**2))
  dy=-cap(-dy,-h,.006)
 }
 const hip=[dx,dy,dz]
 const body=q=>add(hip,apply(chestAxes,q))
 neckY=clamp(neckY,-69.8*D,69.8*D)
 const headAxes=product(chestAxes,basis(neckP,neckY,neckR)),head=body([0,.517,.007])
 const mouth=add(head,apply(headAxes,[0,.058,.103]))
 if(carry)carry(hip,mouth,headAxes)
 const joints=out.joints||(out.joints=Array(24))
 const J=(id,p,m)=>{
  const j=joints[id]||(joints[id]={})
  j.position=mul(p,K);j.axes=m
 }
 J(0,hip,pelvisAxes);J(1,hip,chestAxes);J(2,head,headAxes)
 J(21,hip,product(chestAxes,basis(.24*neckP,.32*neckY,.24*neckR)))
 const hands=out.hands||(out.hands={}),feet=out.feet||(out.feet={})
 let hem=0
 for(let i=0;i<2;i++){
  let s=i?1:-1,f=st[i],side=i?'L':'R',h=goal[i],j=3+3*i,l=9+3*i
  const k=add(hip,f.base),pole=rotate([s*(.071+.155*clamp((.89-dy)/.44)),0,1],.41*hy+.59*f.yaw)
  const leg=ik(k,f.ankle,.432,.413,pole,false)
  const legOrient=(v,w)=>product(basis(0,f.yaw*.58),limb(O,rotate(sub(w,v),-f.yaw*.58)))
  J(j,k,legOrient(k,leg.mid));J(j+1,leg.mid,legOrient(leg.mid,f.ankle));J(j+2,f.sole,f.axis)
  hem+=.5*atan2(leg.mid[2]-k[2],k[1]-leg.mid[1])
  const footOut=feet[side]||(feet[side]={})
  Object.assign(footOut,{position:joints[j+2].position,yaw:f.yaw,pitch:f.roll,planted:f.on,ankle:mul(f.ankle,K),knee:joints[j+1].position,kneeFlexion:leg.flex,pole})
  const shoulder=body([s*C.shoulder,.404+.002*breath,-.004])
  const origin=add(hip,[s*(C.shoulder+.082)+.007*sway,-.192+.004*breath,.080+.005*breath])
  let dir=unit([s*.025,-1,.219]),normal=[-s,0,.06],q=origin,weight=0,shape='open'
  let poleArm=[s*.53,-.55,-.91]
  if(h){
   weight=h.f
   let goalPos=h.absolute?h.pos:add(hip,h.pos)
   q=mix(origin,goalPos,weight)
   if(id===2)q[2]+=(variant===2 ? .171:.088)*sin(PI*weight)
   const origDir=dir,flat=unit(reject(normal,dir))
   dir=sdir(origDir,h.direction,weight)
   const goalNormal=unit(reject(h.normal,h.direction),flat)
   if(weight>=1)normal=goalNormal
   else{
    const transported=swingAxis(origDir,h.direction,flat)
    const angle=atan2(dot(cross(transported,goalNormal),h.direction),dot(transported,goalNormal))*weight
    const ref=swingAxis(origDir,dir,flat)
    normal=add(mul(ref,cos(angle)),cross(dir,ref),sin(angle))
   }
   if(h.pole)poleArm=mix(poleArm,h.pole,weight)
   if(weight>.46)shape=h.shape
  }
  const wrist=add(q,dir,-.077)
  const arm=ik(shoulder,wrist,.293,.256,poleArm,true)
  const palm=add(arm.end,dir,.077)
  normal=unit(reject(normal,dir),unit(reject([-s,0,0],dir),Z))
  const ax=mul(normal,-s),ay=mul(dir,-1),az=cross(ax,ay)
  J(22+i,shoulder,chestAxes);J(l,shoulder,limb(shoulder,arm.mid));J(l+1,arm.mid,limb(arm.mid,arm.end));J(l+2,arm.end,[ax,ay,az])
  const handOut=hands[side]||(hands[side]={})
  Object.assign(handOut,{position:mul(palm,K),palm:normal,direction:dir,elbowPole:poleArm,elbow:joints[l+1].position,
   wrist:joints[l+2].position,shoulder:joints[l].position,elbowFlexion:arm.flex,shape,
   grip:h&&h.shape==='grip'?weight:0,point:h&&h.shape==='point'?weight:0,
   contact:mul(add(palm,normal,.017),K),targetCorrection:len(sub(q,palm))*K})
 }
 if(id===7){
  const p=hands.L,d=sub(p.wrist,p.elbow),base=add(p.elbow,d,.59)
  const handover=add(hands.R.position,[-.013,-.012,.036])
  const q=mix(handover,add(base,[.016,.048,.009]),support.drape)
  prop={type:"coat",position:add(root,rotate(q,facing)),rotation:[0,atan2(d[0],d[2])*.66*support.drape,.046*sway],weight:support.leftFree,owner:"L"}
  hands.L.grip*=1-support.drape;hands.L.shape=hands.L.grip>.5?"grip":"open"
 }
 J(15,hip,basis(-sit*hem-(1-sit)*.036,hy*(1-sit)*.84))
 for(let i=16;i<=20;i++)joints[i]=null
 Object.assign(out,{id,name:M.name,time,duration:period,loop,upper:M.upper,weight:overlay,role:paired?M.roles[+second]:null,variant,
  root:{position:root,yaw:facing},pelvis:{position:joints[0].position,move:mul([dx,dy-.925,dz],K),pitch:hp,yaw:hy,roll:hr},
  chest:{pitch:cp,yaw:cy,roll:cr},head:{pitch:neckP,yaw:neckY,roll:neckR,mouth:mul(mouth,K)},
  pair:paired?{distance:space,otherPosition,otherYaw,meeting,engaged}:null,
  prop,cue,sit,support,stepLength,phase:phase-floor(phase),scale:K,build:C.w})
 return out
}
win.Motions26=Object.freeze({list,sample})
})(typeof window==='undefined'?globalThis:window)


;
// 반려동물·아기·유모차·아기띠를 많이 그리는 작은 묶음. 뼈는 매 순간 풀고, 같은 모양은 한 번에 그림. 자료 window.HERD6 (없으면 아무것도 안 함)
function herdBatch(T,FS,cfg){
 const D=window.HERD6,group=new T.Group,MAX=48,JN=26,{sin,cos,min,max,abs,sqrt,hypot,floor,PI}=Math;group.name='AN’S • 떼'
 const stat={triangles:0,calls:0,n:0};let ready=false
 const list=[],api={mesh:group,list,stat,ready:()=>ready,update(){stat.triangles=stat.calls=stat.n=0;return stat}}
 if(!D)return api
 const rows=new Float32Array(JN*3*MAX*4),tex=new T.DataTexture(rows,JN*3,MAX,T.RGBAFormat,T.FloatType);tex.needsUpdate=true
 const inflate=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r},un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
 const VS=`precision highp float;precision highp int;uniform highp sampler2D bones;attribute vec3 aP;attribute vec2 aN,aT;attribute vec4 aC,aJ,aW;attribute float iR;
varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
vec3 un(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void main(){int r=int(iR+.5);vec3 p=aP*(32767./16000.);vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);float s=0.;
 for(int i=0;i<4;i++){float w=aW[i];if(w<.004)continue;s+=w;int j=int(aJ[i]+.5)*3;x+=w*texelFetch(bones,ivec2(j,r),0);y+=w*texelFetch(bones,ivec2(j+1,r),0);z+=w*texelFetch(bones,ivec2(j+2,r),0);}
 x/=s;y/=s;z/=s;vec4 l=vec4(p,1.);vec3 P=vec3(dot(x,l),dot(y,l),dot(z,l)),n=un(aN);vX=P;vN=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n)));vC=pow(aC.rgb,vec3(2.2))*1.3;vM=vec4(.8,0.,aC.a>.5?.68:1.,aC.a>.5?.33:0.);vT=vec3(aT,0.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true
 const M={}
 // 3×4 행렬(줄 우선) 곱
 const mul=(a,b,o,k=0)=>{for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[k+r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c]+(c===3?a[r*4+3]:0)}return o}
 const qt=(q,t,o)=>{const [x,y,z,w]=q;o[0]=1-2*(y*y+z*z);o[1]=2*(x*y-z*w);o[2]=2*(x*z+y*w);o[3]=t[0];o[4]=2*(x*y+z*w);o[5]=1-2*(x*x+z*z);o[6]=2*(y*z-x*w);o[7]=t[1];o[8]=2*(x*z-y*w);o[9]=2*(y*z+x*w);o[10]=1-2*(x*x+y*y);o[11]=t[2];return o}
 api.loaded=(async()=>{const bin=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0)),get=e=>inflate(bin.subarray(e[0],e[0]+e[1]))
  for(const k in D.models){const s=D.models[k],m=M[k]={...s,tiers:[],J:s.bones?s.bones.map(()=>new Float32Array(12)):s.wheels.map(()=>new Float32Array(12)),clip:{}};let map=white
   if(s.atlas){const im=new Image;im.src=s.atlas;await im.decode();map=new T.Texture(im);map.flipY=false;map.needsUpdate=true}
   for(const c in s.clips||{}){const e=s.clips[c],W=e.ch.reduce((n,[,r])=>n+(r?4:3),0),d=un16(await get(e.b),W);for(let i=W;i<d.length;i++)d[i]+=d[i-W];m.clip[c]={...e,W,d}}
   for(const l of s.lods){const B={};for(const q in l.b)B[q]=await get(l.b[q]);const n=B.I.length/3,I=new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const z=B.I[i]|B.I[i+n]<<8|B.I[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
    const g=new T.InstancedBufferGeometry,A={aP:[un16(B.P,3),3,true],aN:[un8(B.N,2),2,true],aC:[un8(B.C,4),4,true],aJ:[un8(B.J,4),4,false],aW:[un8(B.W,4),4,true],aT:[new Uint16Array(un16(B.U,2).buffer),2,true]};g.setIndex(new T.BufferAttribute(I,1));for(const q in A)g.setAttribute(q,new T.BufferAttribute(...A[q]));g.setAttribute('position',g.attributes.aP)
    const inst=new T.InstancedBufferAttribute(new Float32Array(MAX),1);inst.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',inst)
    const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{bones:{value:tex},map:{value:map}},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,defines:{TWO:1},toneMapped:false}));mesh.frustumCulled=false;mesh.visible=false;mesh.name=k+m.tiers.length;group.add(mesh);m.tiers.push({mesh,g,inst,n:0,tri:n/3})}
   if(k==="baby")for(const {mesh} of m.tiers)globalThis.ANS_CLOTH40?.baby(mesh.material)
   if(s.bones){m.at={};const R=s.bones.map(()=>new Float32Array(12)),L=new Float32Array(12);s.bones.forEach((b,i)=>{qt(b.q,b.t,L);if(b.p<0)R[i].set(L);else mul(R[b.p],L,R[i]);if(b.k<0)m.at[b.n]={i,rest:[R[i][3],R[i][7],R[i][11]]}})}}
  ready=true})().catch(e=>console.warn('떼 자료',e))
 // 목줄: 두 점 사이에 늘어진 줄
 const SG=14,SD=5,lp=[],li=[];for(let i=0;i<=SG;i++)for(let k=0;k<SD;k++)lp.push(i/SG,cos(k/SD*2*PI),sin(k/SD*2*PI));for(let i=0;i<SG;i++)for(let k=0;k<SD;k++){const a=i*SD+k,b=i*SD+(k+1)%SD;li.push(a,a+SD,b,b,a+SD,b+SD)}
 const lg=new T.InstancedBufferGeometry,lA=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),lB=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));lg.setIndex(li);lg.setAttribute('iA',lA);lg.setAttribute('iB',lB)
 const leash=new T.Mesh(lg,new T.ShaderMaterial({uniforms:{map:{value:white}},vertexShader:'precision highp float;attribute vec4 iA,iB;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;void main(){float t=position.x;vec3 d=iB.xyz-iA.xyz;vec3 p=iA.xyz+d*t-vec3(0.,iA.w*4.*t*(1.-t),0.);vec3 g=normalize(d-vec3(0.,iA.w*4.*(1.-2.*t),0.)+vec3(1e-5));vec3 u=normalize(cross(g,abs(g.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),v=cross(g,u);vec3 n=u*position.y+v*position.z;p+=n*iB.w;vX=p;vN=n;vC=vec3(.20,.035,.035);vM=vec4(.8,0.,1.,0.);vT=vec3(.5,.5,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:FS,side:T.DoubleSide,defines:{TWO:1},toneMapped:false}));leash.frustumCulled=false;leash.visible=false;leash.name='목줄';group.add(leash)
 // 바닥 그림자
 const sg=new T.InstancedBufferGeometry,sA=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),sB=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);sg.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));sg.setIndex([0,1,2,0,2,3]);sg.setAttribute('iA',sA);sg.setAttribute('iB',sB)
 const shade=new T.Mesh(sg,new T.ShaderMaterial({vertexShader:'attribute vec4 iA;attribute vec3 iB;varying vec2 q;void main(){q=position.xz;vec2 p=q*iB.xy;float c=cos(iA.w),s=sin(iA.w);gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+c*p.x+s*p.y,iA.y+.012,iA.z+c*p.y-s*p.x,1.);}',fragmentShader:'varying vec2 q;void main(){float d=dot(q,q);gl_FragColor=vec4(.33,.274,.242,.30*(1.-smoothstep(.05,1.,d)));}',transparent:true,depthWrite:false,toneMapped:false}));shade.frustumCulled=false;shade.visible=false;shade.name='떼 그림자';group.add(shade)
 const Q=[],P=[],Q2=[],P2=[],L=new Float32Array(12),W0=new Float32Array(12),TMP=new Float32Array(12)
 function sample(m,c,ph,q,p){const e=m.clip[c];m.bones.forEach((b,i)=>{(q[i]||(q[i]=[0,0,0,1]));(p[i]||(p[i]=[0,0,0]));for(let k=0;k<4;k++)q[i][k]=b.q[k];for(let k=0;k<3;k++)p[i][k]=b.t[k]});if(!e)return
  const f=min(1,max(0,ph))*(e.n-1),i0=min(e.n-2,floor(f)),u=f-i0,a=i0*e.W,b=a+e.W;let w=0;for(const [i,r] of e.ch){if(r){let n=0;for(let k=0;k<4;k++){const v=(e.d[a+w+k]*(1-u)+e.d[b+w+k]*u);q[i][k]=v;n+=v*v}n=1/sqrt(n);for(let k=0;k<4;k++)q[i][k]*=n;w+=4}else{for(let k=0;k<3;k++)p[i][k]=(e.d[a+w+k]*(1-u)+e.d[b+w+k]*u)/20000;w+=3}}}
 const LOOP={stand:1,walk:1,trot:1,sniff:1,shake:1,tail:1,wiggle:1}
 function play(e,c){if(e.c===c)return;e.c0=e.c;e.h0=e.h;e.f=0;e.c=c;e.h=0}
 // 뼈 풀기: 한 마리 → rows의 한 줄
 function solve(e,m,row,dt){const base=row*JN*12
  if(m.wheels){m.wheels.forEach((w,i)=>{const J=m.J[i];if(!i)J.set(e.M);else{const t=(e.roll||0)/w[3],c=cos(t),s=sin(t),l=[1,0,0,0,0,c,-s,w[1]-(c*w[1]-s*w[2]),0,s,c,w[2]-(s*w[1]+c*w[2])];mul(e.M,l,J)}rows.set(J,base+i*12)});return}
  const C=m.clip[e.c];if(C){const T0=C.T;if(e.c==='walk'||e.c==='trot')e.h=(e.h+(e.v||0)*dt/(e.c==='walk'?m.step:m.trot)/(e.scale||1))%1;else e.h=LOOP[e.c]?(e.h+dt/T0)%1:min(1,e.h+dt/T0)}
  sample(m,e.c,e.h||0,Q,P);e.f=min(1,(e.f??1)+dt/.2);if(e.f<1&&e.c0){sample(m,e.c0,e.h0||0,Q2,P2);const w=e.f*e.f*(3-2*e.f);for(let i=0;i<m.bones.length;i++){let d=0;for(let k=0;k<4;k++)d+=Q[i][k]*Q2[i][k];const s=d<0?-1:1;let n=0;for(let k=0;k<4;k++){Q[i][k]=Q2[i][k]*s*(1-w)+Q[i][k]*w;n+=Q[i][k]**2}n=1/sqrt(n);for(let k=0;k<4;k++)Q[i][k]*=n;for(let k=0;k<3;k++)P[i][k]=P2[i][k]*(1-w)+P[i][k]*w}}
  m.bones.forEach((b,i)=>{qt(Q[i],P[i],L);mul(b.p<0?e.M:m.J[b.p],L,m.J[i]);if(b.k>=0){mul(m.J[i],m.ibm[b.k],TMP);rows.set(TMP,base+b.k*12)}})}
 const arc=x=>Math.atan2(sin(x),cos(x)),place=(e,x,y,z,ra,s=1)=>{const c=cos(ra)*s,n=sin(ra)*s;(e.M||(e.M=new Float32Array(12))).set([c,0,n,x,0,s,0,y,-n,0,c,z])}
 let last=null
 // people: 사람 줄 찾기. at(a) → 이번 틀 관절 줄 번호(없으면 -1), mat 관절 표, hand(a,j,m,점,손가락 방향,손바닥 방향,쥠)
 api.update=(time,at,mat,ROW,hand,freeze)=>{stat.triangles=stat.calls=stat.n=0;if(!ready)return stat;const dt=last==null||freeze?0:min(.1,max(0,time-last));last=time;for(const k in M)for(const t of M[k].tiers)t.n=0;let row=0,lines=0,sh6=0
  for(const e of list){const m=M[e.kind];if(!m)continue;const a=e.owner,j=a?at(a):-1;e.shown=false
   if(a&&j<0){e.lost=true;continue}
   const y0=a?(a.lift6||0)+(cfg.ground?cfg.ground():0):e.y||0,H=a?a.stature:1,co=a?cos(a.ra):1,si=a?sin(a.ra):0
   if(e.mode==='leash'){const s=e.side,tx=a.rx+co*s*.46+si*.50,tz=a.ry-si*s*.46+co*.50;if(e.lost||e.x==null||hypot(tx-e.x,tz-e.z)>3){e.x=tx;e.z=tz;e.ra=a.ra;e.v=0;e.lost=false;e.c=e.c||'stand';e.idle=0}
    if(dt>0){const k=1-Math.exp(-dt*3.2),dx=(tx-e.x)*k,dz=(tz-e.z)*k,d=hypot(dx,dz),v=d/dt;e.v+=(v-e.v)*min(1,dt*9);const go=e.v>.10;if(go){e.x+=dx;e.z+=dz;e.ra+=max(-6*dt,min(6*dt,arc(Math.atan2(dx,dz)-e.ra)));e.idle=0}else{e.idle+=dt;e.ra+=max(-1.5*dt,min(1.5*dt,arc(a.ra+s*-.25-e.ra)))}
     const turn=(e.seed||0)*7+floor(e.idle/7);play(e,go?(e.v/m.step>2.1?'trot':'walk'):e.idle<2.5?'stand':['sit','sniff','tail','stand','shake'][floor(turn)%5])}
    place(e,e.x,y0,e.z,e.ra)}
   else if(e.mode==='push'){if(e.lost||e.ra==null){e.ra=a.ra;e.lost=false;e.px=null}e.ra=a.pram6?a.pram6.ry:e.ra+arc(a.ra-e.ra)*(1-Math.exp(-dt*7));const f=.39*H+.421,x=a.rx+sin(e.ra)*f,z=a.ry+cos(e.ra)*f;if(e.px!=null)e.roll=(e.roll||0)+(x-e.px)*sin(e.ra)+(z-e.pz)*cos(e.ra);e.px=x;e.pz=z;place(e,x,y0,z,e.ra)
    for(let q=0;q<2;q++){const s=q?1:-1,gx=s*.13,gz=-.421,c=cos(e.ra),n=sin(e.ra);hand(a,j,q,[x+c*gx+n*gz,y0+1.012,z+c*gz-n*gx],[n*.86-c*s*.10,-.42,c*.86+n*s*.10],[0,-1,0],.8)}}
   else if(e.mode==='belt'){const o=j*ROW+12;for(let i=0;i<12;i++)W0[i]=mat[o+i];mul(W0,[1,0,0,0,0,1,0,-.925,0,0,1,0],e.M||(e.M=new Float32Array(12)))}
   else if(e.mode==='seat'){const p=e.on;if(!p.M||!p.shown&&p.owner&&at(p.owner)<0)continue;const c=cos(e.tilt||0),s=sin(e.tilt||0),q=e.seat;mul(p.M,[1,0,0,q[0],0,c,-s,q[1],0,s,c,q[2]],e.M||(e.M=new Float32Array(12)));if(!e.c)e.c=e.clip||null}
   else if(e.mode==='hold'){const s=e.side,q=s>0?1:0,hx=a.rx+co*s*.33*H+si*.03,hz=a.ry-si*s*.33*H+co*.03,hy=y0+.70*H,b=m.at.handle.rest;hand(a,j,q,[hx,hy,hz],[si*.12,-.99,co*.12],[-s*co,0,s*si],.95);e.c=e.c||'sit';if(e.c==='sit'&&e.h==null)e.h=1;const c=co,n=si;place(e,hx-(c*b[0]+n*b[2]),hy-b[1]-.004,hz-(c*b[2]-n*b[0]),a.ra)}
   else{if(e.clip)play(e,e.clip);else if(!e.c)e.c='stand';place(e,e.x,y0,e.z,e.ra||0,e.scale||1)}
   if(e.h==null)e.h=0;if(row>=MAX)break
   solve(e,m,row,dt);const sh=(a&&a.screenHeight)||e.screenHeight||(e.on&&e.on.owner&&e.on.owner.screenHeight)||api.px||200;const l=sh>430?0:sh>130?1:2,t=m.tiers[min(l,m.tiers.length-1)];t.inst.array[t.n++]=row++;e.shown=true
   if(e.mode!=='seat'&&e.mode!=='belt'&&sh6<MAX){const z=m.wheels?[.34,.52]:(m.size||(m.size=[max(.10,m.step*.62),max(.18,m.step*1.35)]));sA.array.set([e.M[3],y0,e.M[11],Math.atan2(e.M[2],e.M[0])],sh6*4);sB.array.set([z[0],z[1],0],sh6*3);sh6++}
   if(e.mode==='leash'&&lines<MAX){const q=e.side>0?1:0,A=[a.rx+co*e.side*.22*H+si*.20*H,y0+.70*H+.012*sin((a.phase||0)*2*PI),a.ry-si*e.side*.22*H+co*.20*H],B=m.J[m.at.leash.i],bx=B[3],by=B[7],bz=B[11];hand(a,j,q,A,[si*.62,-.77,co*.62],[-e.side*co,0,e.side*si],.95)
    const d=hypot(bx-A[0],by-A[1],bz-A[2]),sag=min(min(A[1],by)-y0-.05+abs(A[1]-by)*.5,sqrt(max(0,1.15*1.15-d*d))*.36);lA.array.set([A[0],A[1]-.01,A[2],max(.01,sag)],lines*4);lB.array.set([bx,by,bz,sh>200?.0045:.007],lines*4);lines++}}
  for(const k in M)for(const t of M[k].tiers){t.mesh.visible=t.n>0;if(!t.n)continue;t.g.instanceCount=t.n;t.inst.updateRange.count=t.n;t.inst.needsUpdate=true;stat.calls++;stat.triangles+=t.n*t.tri}
  leash.visible=lines>0;if(lines){lg.instanceCount=lines;lA.needsUpdate=lB.needsUpdate=true;stat.calls++;stat.triangles+=lines*li.length/3}
  shade.visible=sh6>0;if(sh6){sg.instanceCount=sh6;sA.needsUpdate=sB.needsUpdate=true;stat.calls++;stat.triangles+=sh6*2}
  stat.n=row;if(row)tex.needsUpdate=true;return stat}
 const add=e=>{e.seed=e.seed??((list.length*.37+.13)%1);list.push(e);return e}
 // 부르는 말: PETS6.walk(사람,'maltese') 목줄 산책 · push(사람,{baby:true}) 유모차 · wear(사람) 아기띠 · hold(사람,'cat') 이동장 들기 · add({kind,x,z,ra,clip}) 그냥 놓기 · drop(사람) 모두 뗌
 window.PETS6={list,add,kinds:Object.keys(D.models),loaded:api.loaded,
  walk:(owner,kind,o={})=>add({kind,owner,mode:'leash',side:1,...o}),
  hold:(owner,kind='cat',o={})=>add({kind,owner,mode:'hold',side:-1,...o}),
  push(owner,o={}){const s=add({kind:'stroller',owner,mode:'push'});if(o.baby!==false)add({kind:o.pet||'baby',owner,mode:'seat',on:s,seat:o.pet?[0,.52,.02]:[0,.545,.040],tilt:o.pet?0:-.30,clip:o.pet?'sit':'wiggle',c:o.pet?'sit':'wiggle',h:o.pet?1:0});return s},
  wear(owner){const s=add({kind:'carrier',owner,mode:'belt'});add({kind:'baby',owner,mode:'seat',on:s,seat:[0,.984,.227]});return s},
  drop(owner){for(let i=list.length;i--;)if(list[i].owner===owner)list.splice(i,1)}}
 return api}
// AN'S 직원 모형(p_body) × 사람 엔진 6차 관절. personBatch(T)와 같은 꼴: staffBatch(T).update(ordered,high,time,medium)
// 필요한 것: 엔진의 createRig·floatMap·rawBody·surfaceMarks·vertexPerson·fragmentPerson·ROW·JOINTS, window.STAFF6_DATA
globalThis.ANSLap38=new URLSearchParams(globalThis.location?.search||'').get('lap38')!=='0'
function staffBatch(T,opt={}){
 const {sqrt,min,max,floor,abs,sin,cos}=Math,W=opt.max||120,D=window.STAFF6_DATA,cfg=Object.assign({up:[620,300,110,44],down:[560,262,95,37],guestTint:true,pick:null,lip:[.080,.082],tray:[.222,-.012,-.135],swing:.15,rest:.055,only:null,tex:1024,own:.42,hem:.8,bag:[.070,.026],wrist:35,staff:null,far:256,height:.03,near:null,nearBase:'',keep:14,spoon:.092,phone:[.80,.092,.030,.022,0],budget:180000},opt,window.STAFF6_OPT||{})
 window.STAFF6_CFG=cfg;const old=personBatch(T,W),solve=createPose(),matrices=new Float32Array(ROW*W),styles=new Float32Array(20*W),data=floatMap(T,matrices,JOINTS*3,W),ward=floatMap(T,styles,5,W) // 관절 계산은 엔진 createRig 그대로
 const group=new T.Group;group.name='AN’S • Staff 6';old.mesh.visible=false;group.add(old.mesh)
 // 기준 자세: 원점과 길이(엔진 rig.js). w<0 = 아래로 뻗은 팔다리
 const R=[[0,.925,0,1],[0,.925,0,1],[0,1.442,.007,1],[-.086,.925,0,-1/.432],[-.086,.493,0,-1/.413],[-.086,0,0,1],[.086,.925,0,-1/.432],[.086,.493,0,-1/.413],[.086,0,0,1],
  [-.169,1.329,-.004,-1/.293],[-.169,1.036,-.004,-1/.256],[-.169,.78,-.004,-1/.137],[.169,1.329,-.004,-1/.293],[.169,1.036,-.004,-1/.256],[.169,.78,-.004,-1/.137],
  [0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,.925,0,1],[-.169,1.329,-.004,1],[.169,1.329,-.004,1]]
 const per=new Float32Array(W*24),perT=floatMap(T,per,6,W)
 const rest={value:new Float32Array(R.flat())},bones={value:data}
 const VS=`
${globalThis.ANSLap38===false?'':'#define LAP38 1'}
${new URLSearchParams(globalThis.location?.search||'').get('seam38')==='0'?'':'#define SEAM38 1'}
precision highp float;precision highp int;
uniform highp sampler2D bones;uniform vec4 rest[24];uniform vec3 ref[8];
attribute vec3 aP,aD;attribute vec4 aJ,aW,aN,aC,aM;attribute vec2 aT;
#ifdef PACK
attribute float aS;uniform highp sampler2D rowT,refT;uniform vec2 grid;
#define REF(z) texelFetch(refT,ivec2(z,int(aS+.5)),0).rgb
#else
#define REF(z) ref[z]
#endif
attribute float iR;uniform highp sampler2D per;vec4 iA,iE,iT,iB,iS,iH; // 사람마다 6칸(per 표): iA 줄,너비,앉음,비틈R  iE 팔꿈치R,L 쥠R,L  iT 윗옷+색바꿈 iB 아래옷+비틈L iS 살 iH 머리
varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
vec3 unoct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void bone(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 x=texelFetch(bones,ivec2(j*3,r),0),y=texelFetch(bones,ivec2(j*3+1,r),0),z=texelFetch(bones,ivec2(j*3+2,r),0),o=rest[j];
 float B=iA.y,a=B,b=1.;
 float tall=1.;if(j==2){a=iE.x;tall=iE.y;}else if(j==3||j==4||j==6||j==7){a=1.;b=1./B;}else if(j==9||j==10||j==12||j==13){float q=mix(1.,B,.6);a=B/q;b=1./q;}
 vec4 l=vec4((p.x-o.x)*a,(p.y-o.y)*o.w*tall,(p.z-o.z)*b,1.);
 P+=w*vec3(dot(x,l),dot(y,l),dot(z,l));
 vec3 ay=vec3(x.y,y.y,z.y);vec3 m=vec3(n.x,0.,n.z);
 N+=w*(vec3(dot(x.xyz,m),dot(y.xyz,m),dot(z.xyz,m))+ay*(n.y*sign(o.w)*inversesqrt(max(1e-6,dot(ay,ay)))));}
// 팔: 두 뼈를 섞지 않고 팔꿈치에서 둥글게 휜 중심선을 따라 소매를 놓음(꺾임·뿔 없음)
void arm(int j,vec3 p,vec3 n,float w,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);vec4 a=texelFetch(bones,ivec2(j*3,r),0),b=texelFetch(bones,ivec2(j*3+1,r),0),c=texelFetch(bones,ivec2(j*3+2,r),0);
 vec4 d=texelFetch(bones,ivec2(j*3+3,r),0),e=texelFetch(bones,ivec2(j*3+4,r),0),f=texelFetch(bones,ivec2(j*3+5,r),0),o=rest[j];
 vec3 Y=vec3(a.y,b.y,c.y),Q=vec3(d.y,e.y,f.y),E=vec3(d.w,e.w,f.w);float h=length(Y)/.293,s=1.036-p.y;const float R=.085;
 vec3 U=normalize(Y),F=normalize(Q),C,T;float t=clamp((s+R)/(2.*R),0.,1.);
 if(s<=-R)C=E+U*s*h;else if(s>=R)C=E+F*s*h;else C=E+h*R*(t*t*F-(1.-t)*(1.-t)*U);
 T=normalize(mix(U,F,t));vec3 L=mix(normalize(vec3(a.x,b.x,c.x)),normalize(vec3(d.x,e.x,f.x)),t);L=normalize(L-T*dot(L,T));vec3 Z=cross(T,L);
 P+=w*(C+h*(L*((p.x-o.x)*iA.y)+Z*(p.z-o.z)));N+=w*(L*n.x+Z*n.z-T*n.y);}
// Long41. Use posed landmarks in the very same bones texture as the body.
// Everything below is relative to the pelvis in metres, never screen space.
vec3 anchor41(int joint){
 int k=joint*3,r=int(iA.x+.5);
 return vec3(texelFetch(bones,ivec2(k,r),0).w,texelFetch(bones,ivec2(k+1,r),0).w,texelFetch(bones,ivec2(k+2,r),0).w);
}
vec3 unit41(vec3 a){return a*inversesqrt(max(.0000001,dot(a,a)));}
void follow41(int part,vec3 q,vec3 normal,inout vec3 P,inout vec3 N){
 int r=int(iA.x+.5);
 vec4 ax=texelFetch(bones,ivec2(0,r),0),ay=texelFetch(bones,ivec2(1,r),0),az=texelFetch(bones,ivec2(2,r),0);
 vec3 o=vec3(ax.w,ay.w,az.w);
 vec3 f=vec3(ax.z,ay.z,az.z);
 float h=length(f); if(h<.05)return;
 vec3 U=vec3(0.,1.,0.),X=unit41(vec3(f.z,0.,-f.x)),Z=cross(X,U);
 mat3 world=mat3(X,U,Z);
 vec3 before=(P-o)*world/h,local=before,n=unit41(N)*world;
 float sit=smoothstep(.025,.975,iA.z),width=iA.y;
 if(part==1||part==2||part==8){
   // A soft across-body blend keeps the centre line joined even at full stride.
   bool coat=part!=1;
   float side=smoothstep(-.088,.088,q.x),around=smoothstep(-.091,.091,q.z);
   float depth=.925-q.y;
   vec3 kR=(anchor41(4)-o)*world/h,kL=(anchor41(7)-o)*world/h;
   vec3 aR=(anchor41(5)-o)*world/h,aL=(anchor41(8)-o)*world/h;
   vec3 knee=mix(kR,kL,side),ankle=mix(aR,aL,side);
   float low=clamp((depth-.432)/.493,0.,1.);
   float left=mix(kR.z,aR.z,low),right=mix(kL.z,aL.z,low);
   float envelope=mix(min(left,right),max(left,right),around);
   float sail=mix(mix(left,right,side),envelope,1.-smoothstep(.022,.143,abs(q.x)));
   float x=q.x*width,drift=clamp(mix(knee.x,ankle.x,low)-mix(-.086,.086,side)*width,-.09,.09);
   float span=smoothstep(.018,.41,depth);
   float fan=abs(left-right)*span;
   vec3 walk=vec3(x+drift*span+clamp(x*8.,-1.,1.)*.046*fan,
     -depth+min(.10,fan*.096)*(.56+.44*around),
     q.z+mix(0.,sail,clamp(depth/.432,0.,1.))+.020*fan*(around-.6));
   // Move the fabric with the thighs, then roll the cross-section into
   // a downward curtain around the knees. A rim on the underside clears the seat.
   float bend=clamp(knee.z,.27,.463);
   // On knee-length shells the front starts at the waist, ahead of the hip.
   // Feed this allowance round the knee without extending the standing hem.
   float ease=part==8?.123*smoothstep(.022,.32,depth)*(.79+.21*around):0.;
   float d=max(0.,depth)+ease+.027*around*smoothstep(.02,.235,depth);
   float backTurn=.082*(1.-smoothstep(-.091,.003,q.z));
   float turn=smoothstep(bend-.100-backTurn,bend+.068-backTurn,d);
   float s=clamp(d/bend,0.,1.);
   float hLap=clamp(q.z*(coat?1.06:1.02),-.068,coat?.155:.139);
   float ridge=smoothstep(.035,.12,q.z)*(.014+.005*cos(q.x*46.));
   float seatFloor=coat?-.060:-.063;
   float surface=max(seatFloor,knee.y*s+hLap+ridge);
   float drop=max(0.,d-bend);
   float shin=clamp(drop/.472,0.,1.);
   float apron=mix(knee.z,ankle.z,shin*.60);
   // Clear the back of the calf and never press the inside panel into the seat rim.
   float target=max(.312,apron+clamp(q.z,-.096,.151));
   vec3 lap=vec3(x*(1.+.056*span)+drift*.56*span,
     mix(surface,knee.y-(d-bend)-backTurn*(1.-smoothstep(bend-.015,bend+.128,d)),turn),
     mix(d,target,turn));
   lap.y=max(lap.y,mix(seatFloor,-.590,smoothstep(.289,.320,lap.z)));
   // A back seam can span a long triangle between waist and knee. Hold
   // the inner fold up until BOTH ends have reached the front of the seat.
   float release=max(smoothstep(-.118,-.025,q.z),smoothstep(.394,.478,d));
   lap.y=max(lap.y,mix(seatFloor,-.590,release));
   if(depth<.15){
     float t=smoothstep(-.002,.146,depth);
     lap=mix(vec3(x,-depth,q.z),lap,t);
     lap.y=max(lap.y,seatFloor);
   }
   vec3 normalLap=vec3(normal.x,mix(normal.z,normal.y,turn),mix(-normal.y,normal.z,turn));
   float weight=smoothstep(-.052,.085,depth);
   local=mix(before,mix(walk,lap,sit),weight);
   n=unit41(mix(n,mix(normal,normalLap,sit),weight));
 }
 else if(part==5){
   // Keep only the hanging locks outside the coat. Root, fringe, face and crown stay rigid.
   float tip=1.-smoothstep(1.342,1.515,q.y);
   if(tip>0.){
     vec3 neck=(anchor41(2)-o)*world/h;
     float t=clamp(local.y/.517,0.,1.);
     float centre=neck.z*t;
     float along=local.x-neck.x*t;
     float back=1.-smoothstep(-.045,.025,q.z);
     float band=1.-smoothstep(.095,.176,abs(along));
     float d=.107+.041*smoothstep(.247,.53,local.y);
     float rear=centre-d+.34*abs(along)-.18*abs(q.z);
     float clearBack=mix(-.203,-.161,sit);
     float z=back>.5?max(clearBack,min(local.z,rear)):max(local.z,centre+.105-.22*abs(along));
     local.z=mix(local.z,z,tip*band);
   }
 }else if(part==4){
   // A two-strap bag rides round the outside shoulder before settling on the lap.
   // Rotate the pack as one, taking in the slack in its two fabric straps.
   float t=smoothstep(.035,.935,sit),ang=3.14159265*t;
   float ca=cos(ang),sa=sin(ang);
   float strap=smoothstep(-.161,-.067,q.z);
   vec3 rel=vec3(q.x*width,q.y-1.141,q.z+.196);
   rel.z-=t*strap*max(0.,rel.z-.086);
   rel.y*=1.-t*.23*strap;
   vec3 base=vec3(sa*.389,.22+.098*t+.14*sa,-ca*mix(.218,.296,t));
   vec3 rotated=vec3(ca*rel.x-sa*rel.z,rel.y,sa*rel.x+ca*rel.z);
   vec3 worn=before;
   worn.z-=.026*(1.-strap);
   local=mix(worn,base+rotated,smoothstep(.0,.25,t));
   n=vec3(ca*n.x-sa*n.z,n.y,sa*n.x+ca*n.z);
 }else if(part==3){
   // Side tote. Let its strap move continuously from the shoulder.
   float slack=1.-smoothstep(.963,1.365,q.y);
   local.x+=slack*(.029+sit*.043);
   local.z+=slack*.202*sit;
   local.z=max(local.z,-.152);
 }else if(part==6){
   // Front satchel: lift the pouch, leaving its strap on the shoulder.
   float pouch=smoothstep(.035,.127,q.z)*(1.-smoothstep(1.15,1.325,q.y));
   local.z+=pouch*(.019+.088*sit);
   local.y+=pouch*sit*max(0.,.134-(q.y-.925))*.92;
   local.z=max(local.z,-.153);
 }else if(part==7){
   // Keep the rigid handle attached at the outside of the carrying hand.
   vec3 hand=(anchor41(14)-o)*world/h;
   // 손잡이는 늘 손에. 전에는 몸 가운데에서 28.5 cm 밖으로 밀어 두어, 팔을 몸 옆에 붙인 뒤로(12/26) 가방만 손에서 10~20 cm 떨어져 떠 다녔음(3·5층, 바깥, 12/28). 앉으면 의자 밖으로
   vec3 hang=vec3(hand.x,hand.y-.055,hand.z);
   hang.x=mix(hang.x,max(hang.x,.299),sit);
   hang.z=max(hang.z,.081*sit);
   local=hang+q-vec3(.142,.712,.004);
   n=normal;
 }
 P=o+world*local*h;
 N=world*n;
}
void main(){
 float RR=iR;
 #ifdef PACK
 RR=texelFetch(rowT,ivec2(int(aS+.5),int(iR+.5)),0).x;if(RR<-.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 {int r=int(RR+.5);iA=texelFetch(per,ivec2(0,r),0);iE=texelFetch(per,ivec2(1,r),0);iT=texelFetch(per,ivec2(2,r),0);iB=texelFetch(per,ivec2(3,r),0);iS=texelFetch(per,ivec2(4,r),0);iH=texelFetch(per,ivec2(5,r),0);}
 vec3 p=aP*(32767./16000.),n=unoct(aN.xy),d=aD*(32767./16000.);
 int cls=int(aN.w*255.+.5);
 // Wardrobe uses the unused high nibble only on flexible pieces. The other
 // four bits keep the original skinning and sitting blend of the artist.
 int panel41=cls/16;cls-=16*panel41;
 vec3 q41=p;
 int zone41=(int(aC.a*255.+.5)%128)/10;
 if(panel41==0){
   if(cls==7)panel41=1;
   if(zone41==2&&int(aJ.x+.5)==2&&q41.y<1.515&&q41.z<-.023)panel41=5;
   if((zone41==3||zone41==4)&&cls==1&&q41.y<.966&&abs(q41.x)<.26)panel41=2;
 }
 #ifdef SEAM38
 // The inverted ink shell has a 54/255 expansion tag and an unlit, high-bit
 // colour. All three vertices share the tag. Keep the underlying cloth intact.
 if((cls==1||cls==2||cls==3)&&aN.z>.20&&aC.a>.5&&aM.z<.001){
  gl_Position=vec4(2.,2.,2.,1.);return;
 }
 #endif
 float k=cls==1?iA.z:cls==4?iE.z:cls==5?iE.w:0.;
 bool tri=cls==6;if(tri){cls=4;k=iE.z;vec2 q=floor(aT*65535.+.5);float a=floor(q.x/1024.),b=floor(q.y/1024.);d=mix(d*k,(vec3(q-vec2(a,b)*1024.,a+b*64.)/1023.-.5)*.2,iH.w);k=1.;} // 오른손: 쥔 모양 ↔ 엄지·검지로 집은 모양
 p+=d*k;
 vec2 flat41=p.xz;
 // Coat hem only. Apply the seated bend gradually under the lap.
 // 웃옷(30)·겉옷(40)만. 바지(50)에도 걸려 앉으면 정강이가 0.155 m 앞으로 밀려 허벅지가 1.4배 길어 보였음(광수 12/27 22:00 15층 벤치)
 q41.xz+=p.xz-flat41;
 if(cls==1&&iA.z>0.&&(zone41==3||zone41==4)){
  float bend=smoothstep(.02,.88,clamp(iA.z,0.,1.));
  float hem=(1.-smoothstep(.62,.875,p.y))*smoothstep(.24,.41,p.y)*bend;
  float front=smoothstep(-.08,.02,p.z);
  float lap=hem*front;
  float drop=max(0.,.665-p.y);
  p.y+=hem*(.032+.070*front)+lap*drop*.46;
  p.z+=hem*(.012+.043*front)+lap*drop*.38;
 }
 if(cls>=2){ // 아래팔이 도는 만큼 소매와 손을 비틂(손바닥 방향)
  bool R=cls==2||cls==4;float t=(R?iA.w:iB.w)*(1.-smoothstep(.80,1.02,aP.y*2.0479));if(cls<4)t=clamp(t,-1.2,1.2);
  if(abs(t)>.001){float s=sin(t),c=cos(t),ox=(R?-.169:.169);vec2 q=vec2((p.x-ox)*iA.y,p.z+.004);q=vec2(q.x*c+q.y*s,q.y*c-q.x*s);p.x=ox+q.x/iA.y;p.z=q.y-.004;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}}
 vec3 P=vec3(0.),N=vec3(0.);
 if(cls==2||cls==3){arm(cls==2?9:12,p,n,aW.y,P,N);if(aW.x>0.)bone(int(aJ.x+.5),p,n,aW.x,P,N);}else{
 bone(int(aJ.x+.5),p,n,aW.x,P,N);
 if(aW.y>0.)bone(int(aJ.y+.5),p,n,aW.y,P,N);
 if(aW.z>0.)bone(int(aJ.z+.5),p,n,aW.z,P,N);
 if(aW.w>0.)bone(int(aJ.w+.5),p,n,aW.w,P,N);}
 // 38A3, 동14. The sitting morph has already been skinned. Resolve just
 // the lap panel against the current hip-to-knee axes in world space.
 #ifdef LAP38
 vec3 rest38=aP*(32767./16000.);
 if(cls==1&&iA.z>.0001&&rest38.y>.280&&rest38.y<.96&&rest38.z>.012){
  int row38=int(iA.x+.5);
  vec3 origin38,axis38,width38;
  float side38=clamp((rest38.x+.086)/.172,0.,1.);
  for(int h38=0;h38<3;h38++){
   vec4 lHip=texelFetch(bones,ivec2(9+h38,row38),0);
   vec4 rHip=texelFetch(bones,ivec2(18+h38,row38),0);
   vec4 track38=mix(lHip,rHip,side38);
   width38[h38]=rHip.w-lHip.w;
   origin38[h38]=track38.w;axis38[h38]=track38.y;
  }
  float l38=max(1.e-6,dot(axis38,axis38));
  float t38=clamp(dot(P-origin38,axis38)/l38,0.,1.);
  vec3 offset38=P-origin38-t38*axis38;
  float d38=max(.00001,length(offset38));
  float radius38=(.096-.019*t38)*sqrt(l38)/.432;
  if(d38<radius38){
   vec3 up38=cross(axis38,width38);
   up38*=inversesqrt(max(1.e-9,dot(up38,up38)));
   float bias38=.042*smoothstep(.035,.095,rest38.z)*(1.-smoothstep(.13,.195,abs(rest38.x)))
              *smoothstep(.35,.68,rest38.y)*(1.-smoothstep(.25,1.,d38/radius38));
   vec3 ray38=offset38+up38*bias38;
   P+=(ray38*(radius38/max(.00001,length(ray38)))-offset38)*smoothstep(0.,.10,iA.z);
  }
 }
 #endif
 if((panel41>2&&panel41<=7)||(panel41>0&&q41.y<.977))
   follow41(panel41,q41,n,P,N);
 N=N*inversesqrt(max(1.e-8,dot(N,N)));
 float shoulder=(cls==2||cls==3)?smoothstep(.82,1.26,p.y):0.;
 P+=N*(aN.z*255./60.*.001+((cls==2||cls==3)?.00065:0.)+.00044*shoulder);
 vN=N;vX=P;vM=aM;
 vec3 c=pow(aC.rgb,vec3(2.2))*1.3;int z=int(aC.a*255.+.5);if(z>127)z-=128;int zone=z/10;
 if(iT.w>.5&&zone>0&&zone<6){vec3 to=zone==1?iS.rgb:zone==2?iH.rgb:zone==3||zone==4?iT.rgb:iB.rgb;vec3 f=REF(zone);float lum=dot(c,vec3(.3,.55,.15))/max(.004,dot(f,vec3(.3,.55,.15)));c=to*clamp(lum,.25,1.7);}
 if(iT.w>.5&&zone==8)c*=mix(vec3(1.),clamp(iS.rgb/REF(1),vec3(.35),vec3(1.4)),.85);
 vC=c;vT=vec3(tri?vec2(.003):aT,float(z-zone*10));
 #ifdef PACK
 vT.xy=(vec2(mod(aS,grid.x),floor(aS/grid.x))+clamp(vT.xy,.0025,.9975))/grid;
 #endif

 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
 const L=(h,i,x,y,z)=>{const c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4*1),l=Math.hypot(x,y,z);return {c:'vec3('+c.map(v=>(v*i).toFixed(4))+')',d:'vec3('+[x/l,y/l,z/l].map(v=>v.toFixed(4))+')'}}
 const l1=L(0xfff9f1,.60,-2350,3840,2450),l2=L(0xf4f4ff,.24,2800,1845,2065),l3=L(0xffead7,.50,1323,2560,-1920),sk=L(0xfff9f4,.66,0,1,0).c,gr=L(0xf9ecdf,.60,0,1,0).c
 const FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;
void main(){
 vec4 t=texture2D(map,vT.xy);if(vT.z>.5&&t.a<.3)discard;
 vec3 al=vC*pow(t.rgb,vec3(2.2)),N=normalize(vN);
 #ifdef TWO
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 li=mix(${gr},${sk},.5+.5*N.y)+${l1.c}*max(0.,dot(N,${l1.d}))+${l2.c}*max(0.,dot(N,${l2.d}))+${l3.c}*max(0.,dot(N,${l3.d}));
 vec3 c=al*(vM.z*li+vM.w);
 #ifdef NEAR
 vec3 V=normalize(cameraPosition-vX),hv=V+${l1.d};
 vec3 h=hv*inversesqrt(max(1.e-7,dot(hv,hv)));float r=max(.2,vM.x),e=2./(r*r*r*r);
 c+=vM.z*mix(vec3(.04),al,vM.y)*${l1.c}*(e+2.)*.125*pow(clamp(dot(N,h),0.,1.),max(.001,e))*max(0.,dot(N,${l1.d}));
 #endif
 ${LINEAR6?"gl_FragColor=vec4(c,1.);":`gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)),1.);`}
}`
 // 물건(쟁반·컵·카드·그릇·쇼핑백·바닥 그림자)은 엔진 모양을 그대로 빌림
 const raw=rawBody(T),part=raw.attributes.part,ix=raw.index.array,keep=new Set([13,14,22]),si=[],pi=[],pg=[]
 for(const gi of [0,1,2]){const g=raw.groups[gi],a=pi.length;for(let i=g.start;i<g.start+g.count;i+=3)if(keep.has(part.getX(ix[i])))pi.push(ix[i],ix[i+1],ix[i+2]);pg.push([a,pi.length-a])}
 // 숟가락·쇼핑백 끈·휴대폰(카드)은 새로 만든 모양. 자리는 엔진 관절 18·16에 그대로 탐
 {const g=raw.groups[0];for(let i=g.start;i<g.start+g.count;i+=3)if(part.getX(ix[i])===16)si.push(ix[i],ix[i+1],ix[i+2])}
 const xt={position:[],normal:[],part:[]},pt=(p,n,id,s=0,t=0)=>{xt.position.push(...p);const l=Math.hypot(...n)||1;xt.normal.push(n[0]/l,n[1]/l,n[2]/l);xt.part.push(id,s,t,0);return raw.attributes.position.count+xt.position.length/3-1}
 const net=(R,flip,closed,out)=>{for(let i=1;i<R.length;i++)for(let k=0;k<R[0].length-(closed?0:1);k++){const n=R[0].length,a=R[i-1][k],b=R[i-1][(k+1)%n],c=R[i][k],d=R[i][(k+1)%n];out.push(...(flip?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}}
 function spoon(out,n,m){const P=(u,v,o)=>{const q=u*u,w=.0195*(1+.10*Math.cos(v)),z=.0285;return [w*u*sin(v),-.0068*(1-q)-(o?.0014*(1-.6*q):0)+.0010*u*u*max(0,Math.cos(v)),z*u*Math.cos(v)]}
  for(const o of [0,1]){const R=[];for(let i=0;i<=m;i++){const r=[],u=max(.02,i/m);for(let k=0;k<n;k++){const v=k/n*2*Math.PI;r.push(pt(P(u,v,o),o?[-u*sin(v)*.8,-1,-u*Math.cos(v)*.6].map(x=>x*1).map((x,i)=>i===1?x:-x):[-u*sin(v)*.75,1,-u*Math.cos(v)*.5],23))}R.push(r)}net(R,!!o,true,out)}
  const R=[];for(const [z,w,y] of [[-.026,.0052,-.0004],[-.040,.0032,.0022],[-.075,.0030,.0052],[-.120,.0044,.0060],[-.158,.0060,.0040],[-.166,.0036,.0034]])R.push([[-w,.0009,-.5,1],[w,.0009,.5,1],[w,-.0011,.5,-1],[-w,-.0011,-.5,-1]].map(([x,h,a,b])=>pt([x,y+h,z],[a,b,0],23)));net(R,true,true,out);out.push(R[5][0],R[5][1],R[5][2],R[5][0],R[5][2],R[5][3])}
 function cord(out,n){for(const s of [-1,1]){const C=[[-.080,-.100,.050],[-.074,-.055,.034],[-.062,-.020,.017],[-.046,-.004,.007],[0,0,.0035],[.046,-.004,.007],[.062,-.020,.017],[.074,-.055,.034],[.080,-.100,.050]],R=[]
  C.forEach((c,i)=>{const a=C[max(0,i-1)],b=C[min(8,i+1)],t=[b[0]-a[0],b[1]-a[1],s*(b[2]-a[2])],l=Math.hypot(...t),u=[-t[1]/l,t[0]/l,0],q=Math.hypot(u[0],u[1]);u[0]/=q;u[1]/=q;const v=[(t[1]*u[2]-t[2]*u[1])/l,(t[2]*u[0]-t[0]*u[2])/l,(t[0]*u[1]-t[1]*u[0])/l],r=[];for(let k=0;k<n;k++){const g=k/n*2*Math.PI,x=[0,1,2].map(e=>u[e]*Math.cos(g)+v[e]*sin(g));r.push(pt([c[0]+x[0]*.0034,c[1]+x[1]*.0034,s*c[2]+x[2]*.0034],x,21,s))}R.push(r)});net(R,false,true,out)}}
 function slab(out){const w=.027,h=.043,c=.004,O=[[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h]],A=O.map(p=>pt([p[0],.0006,p[1]],[0,1,0],15)),B=O.map(p=>pt([p[0],-.0006,p[1]],[0,-1,0],15)),D2=O.map(p=>pt([p[0],.0006,p[1]],[p[0],0,p[1]],15)),E2=O.map(p=>pt([p[0],-.0006,p[1]],[p[0],0,p[1]],15))
  for(let k=1;k<7;k++){out.push(A[0],A[k+1],A[k],B[0],B[k],B[k+1])}net([D2,E2],true,true,out);const Q=[[-.0245,-.0395],[-.0245,.0395],[.0245,.0395],[.0245,-.0395]].map(p=>pt([p[0],.0009,p[1]],[0,1,0],15,0,1));out.push(Q[0],Q[1],Q[2],Q[0],Q[2],Q[3])}
 function base(out,n){const c=pt([0,.0015,0],[0,-1,0],14),q=[];for(let k=0;k<n;k++)q.push(pt([.03*sin(k/n*2*Math.PI),.0015,.03*Math.cos(k/n*2*Math.PI)],[0,-1,0],14));for(let k=0;k<n;k++)out.push(c,q[(k+1)%n],q[k])} // 엔진 컵은 바닥이 뚫려 있음
 {const add=[[],[],[]];base(add[0],10);base(add[1],5);spoon(add[0],14,4);cord(add[0],6);slab(add[0]);spoon(add[1],8,2);cord(add[1],3);slab(add[1]);const all=[],g2=[];pg.forEach(([a,n],i)=>{const st=all.length;for(let k=a;k<a+n;k++)all.push(pi[k]);for(const k of add[i])all.push(k);g2.push([st,all.length-st])});pi.length=0;for(const k of all)pi.push(k);g2.forEach((g,i)=>pg[i]=g)
  for(const k in xt){const o=raw.attributes[k],a=new Float32Array(o.array.length+xt[k].length);a.set(o.array);a.set(xt[k],o.array.length);raw.setAttribute(k,new T.BufferAttribute(a,o.itemSize))}}
 raw.setIndex(pi);raw.clearGroups();pg.forEach(([a,n],i)=>raw.addGroup(a,n,i))
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const pv=vertexPerson.replaceAll('/ROWS','/float(textureSize(bones,0).y)');0&&vertexPerson.replace('uniform vec4 wardrobe[200];','uniform highp sampler2D ward;').replace('/40.)','/'+W+'.)').replace('int i=int(row+.5)*5;','int i=int(row+.5);').replace(/wardrobe\[i(?:\+(\d))?\]/g,(m,k)=>'texelFetch(ward,ivec2('+(k||0)+',i),0)')
 const sw=(s,a,b)=>{if(!s.includes(a))console.warn('staff6: 엔진 셰이더가 바뀜',a);return s.replace(a,b)}
 const own6=code=>[['(id==15.&&prop!=3.&&prop!=6.)','(id==15.&&prop!=3.)'],['id==23.||(id==15.&&prop==6.)','id==23.'],['p.xz*=vec2(1.38,1.72);','p*=vec3(1.38,7.,1.72);'],['(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57)','part.z>.5?vec3(.66,.78,.88)']].reduce((s,[a,b])=>sw(s,a,b),code)
 const pm=[0,1,2].map(i=>{const m=old.mesh.material[i].clone();m.vertexShader=pv;m.defines.ROWS=W.toFixed(1);if(typeof PROPS6_DATA!=='undefined')m.defines.NOTOTE=1;if(NOTRAY6)m.defines.NOTRAY=1;if(NOTRAY6===2)m.defines.NOSERVE=1;m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,wear:{value:ward},block:{value:0}};m.vertexShader=own6(m.vertexShader);return m})
 const props=new T.InstancedMesh(raw,pm,W),pc=[0,0,0];props.frustumCulled=false;props.name='props';props.onBeforeRender=(r,s,c,g,m,q)=>{props.count=pc[q.materialIndex]};group.add(props)
 // 소품을 하나도 안 든 사람(셰이더가 통째로 감추던 사람)은 소품 줄에 넣지 않음. 보이는 것은 그대로, 세모만 줄어듦(12/27 빠름공통)
 const rowA=new T.InstancedBufferAttribute(new Float32Array(W),1).setUsage(T.DynamicDrawUsage),dF=pm[0].defines,held7=g=>{const p=floor(g/2)%8,eats=p===5||p===6,tote=dF.NOTOTE===undefined&&(p===2||floor(g/256)%2===1),bare=dF.NOTRAY!==undefined
  return tote||!bare&&(p===1||eats)||p===3&&!(dF.NOTOTE!==undefined&&g>=512)||p>=4&&!(bare&&eats)&&!(dF.NOSERVE!==undefined&&p===4)}
 const sg6=new T.BufferGeometry();for(const k in raw.attributes)sg6.setAttribute(k,raw.attributes[k]);sg6.setIndex(si);raw.setAttribute('rid',rowA);const sm6=pm[2].clone();sm6.uniforms={...pm[0].uniforms,block:{value:0}};sm6.depthWrite=false;const shade6=new T.InstancedMesh(sg6,sm6,W);shade6.frustumCulled=false;shade6.renderOrder=-1;shade6.name='발밑 그림자';group.add(shade6)
 // 옷장 화면은 attach가 0단계를 전부 확인한 후에만 열린다.
 // attach가 없는 배치와 일반 보기의 중간 몸·대체 경로는 그대로 둔다.
 const mem44=globalThis.ANS_MEMORY39===true&&globalThis.ANS_MEM44!==false
 let only44=false
 const M={},far6=[null,null,null,{n:0,parts:[]},{n:0,parts:[]}],IDS=Object.keys(D.models).filter(i=>!cfg.only||cfg.only.includes(i));let ready=false,ease=1
 const inflate=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 const un16=(u,C)=>{const N=u.length/2,n=N/C,r=new Int16Array(N);for(let c=0;c<C;c++)for(let i=0;i<n;i++){const s=c*n+i;r[i*C+c]=u[s]|u[s+N]<<8}return r}
 const un8=(u,C)=>{const n=u.length/C,r=new Uint8Array(u.length);for(let c=0;c<C;c++)for(let i=0;i<n;i++)r[i*C+c]=u[c*n+i];return r}
 let bytes=0
 // three의 그리기 한 번을 '몸마다 몇 명씩'으로 바꿔치기. 세모·그리기 수도 실제 값으로 맞춤
 const multi6=window.MULTI6??=(()=>{try{return !!document.createElement('canvas').getContext('webgl2').getExtension('WEBGL_multi_draw')}catch(e){return false}})()
 function pack6(F,K){let gl=null,ext=null;const o=new Int32Array(F.S),c=new Int32Array(F.S),m=new Int32Array(F.S)
  F.mesh.onBeforeRender=rr=>{if(gl!==rr.getContext()){gl=rr.getContext();ext=cfg.multi===false?null:gl.getExtension('WEBGL_multi_draw')}
   gl.drawElementsInstanced=(mode,n,type)=>{let k=0;for(let i=0;i<F.S;i++)if(F.num[i]){o[k]=F.off[i];c[k]=F.cnt[i];m[k++]=F.num[i]}
    if(ext)ext.multiDrawElementsInstancedWEBGL(mode,c,0,type,o,0,m,0,k);else for(let i=0;i<k;i++)WebGL2RenderingContext.prototype.drawElementsInstanced.call(gl,mode,c[i],type,o[i],m[i]);F.calls=ext?1:k}}
  F.mesh.onAfterRender=rr=>{delete gl.drawElementsInstanced;rr.info.render.triangles+=F.tris-K/3;rr.info.render.calls+=F.calls-1}
  F.many=()=>cfg.multi!==false&&multi6}
 const mk=(u,two,l,pack,id)=>{const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:two?T.DoubleSide:T.FrontSide,defines:{...(two?{TWO:1}:{}),...(l<3?{NEAR:1}:{}),...(pack?{PACK:1}:{})},toneMapped:false});globalThis.ANS_CLOTH40?.native(m,id);return m}
 far6.canvas=document.createElement('canvas');far6.canvas.width=6*cfg.far;far6.canvas.height=Math.ceil(IDS.length/6)*cfg.far;far6.cv=far6.canvas.getContext('2d');far6.cv.imageSmoothingQuality='high';far6.ref=new Float32Array(IDS.length*32)
 function picture(im){let img=im;if(cfg.tex<im.width){img=document.createElement('canvas');img.width=img.height=cfg.tex;const g=img.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,cfg.tex,cfg.tex)}const map=new T.Texture(img);map.flipY=false;map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;bytes+=img.width*img.height*5.33;map.b6=img.width*img.height*5.33;return map}
 async function build(id,lods,base,bin,prepared31){const u=M[id].u;let near0=null
   for(let i=0;i<(only44?1:lods.length);i++){const l=i+base,s=lods[i],B=await (prepared31?prepared31[i]:blocks31(s,bin,inflate))
    const n=B.I.length/3,I=s.nv>65535?new Uint32Array(n):new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const z=B.I[i]|B.I[i+n]<<8|B.I[i+2*n]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
    const A=s.ref===0?near0:{aP:[un16(B.P,3),3,true],aD:[un16(B.D,3),3,true],aT:[new Uint16Array(un16(B.UV,2).buffer),2,true],aJ:[un8(B.J,4),4,false],aW:[un8(B.W,4),4,true],aN:[un8(B.N,4),4,true],aC:[un8(B.C,4),4,true],aM:[un8(B.MT,4),4,true]}
    // Original people-near skirts use class 1, just like trousers. Mark only
    // their lower fabric, never the actor's legs. Ref LODs reuse the same bytes.
    if(s.ref!==0){
     const skirt41=id==='guest_03'||id==='guest_05'||id==='guest_11'
     const knee41=id==='guest_07'||id==='guest_14'
     if(skirt41||knee41){
      const skin=A.aN[0],colour=A.aC[0],pos=A.aP[0],region=skirt41?5:4,flag=skirt41?16:128
      for(let v=0;v<s.nv;v++){
       const b=v*4+3
       if(skin[b]===1&&pos[3*v+1]<15632&&Math.floor((colour[b]%128)/10)===region)skin[b]|=flag
      }
     }
    }
    const t={n:0,tri:(s.front+s.dbl)/3};M[id].tiers[l]=t
    if(l>2){far6[l].parts.push({A,I,Q:M[id].Q,nv:s.nv});continue} // 먼 단계는 모아서 한 덩어리로
    const g=new T.InstancedBufferGeometry;let b6=I.byteLength;g.setIndex(new T.BufferAttribute(I,1))
    for(const k in A){if(!A[k].gpu){A[k].gpu=new T.BufferAttribute(...A[k]);b6+=A[k][0].byteLength}g.setAttribute(k,A[k].gpu)}if(l===0)near0=A
    g.setAttribute('position',g.attributes.aP);const inst=new T.InstancedBufferAttribute(new Float32Array(W),1);inst.setUsage(T.DynamicDrawUsage);g.setAttribute('iR',inst)
    const mats=[];if(s.front){g.addGroup(0,s.front,0);mats.push(mk(u,false,l,false,id))}g.addGroup(s.front,s.dbl,mats.length);mats.push(mk(u,true,l,false,id))
    const mesh=new T.Mesh(g,mats);mesh.frustumCulled=false;mesh.visible=false;mesh.name=id+l;group.add(mesh);bytes+=b6
    Object.assign(t,{mesh,g,inst,calls:mats.length,b6})}}
 // 가까운 몸(0·1단계와 큰 그림)은 그 사람이 크게 보일 때 하나씩 받음. 오기 전이나 못 받으면 중간 몸으로 계속 그림
 const script6=id=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=(cfg.nearBase||'near/')+'people-near-'+id+'.js';e.onload=ok;e.onerror=()=>no(Error('못 받음 '+id));document.head.append(e)})
 let queue6=Promise.resolve(),clock6=0
 function want6(id,time){const m=M[id];m.use=time;if(m.near===2)return true;if(m.near===1||m.retry>time)return false;m.near=1
  queue6=queue6.then(async()=>{try{if(!window.STAFF6_NEAR?.[id])await (cfg.near||globalThis.People6Kit?.nearBody||script6)(id);const N=window.STAFF6_NEAR&&window.STAFF6_NEAR[id];if(!N)throw Error('빈 자료 '+id);const im=new Image;im.src=N.atlas;await im.decode();const map=picture(im),old=m.u.map.value;await build(id,N.lods,0,globalThis.Memory39?.bin44?.(N,bytes31)??bytes31(N.bin));delete window.STAFF6_NEAR[id];m.small=old;m.u.map.value=map;m.near=2;if(only44&&N.lods[1])m.tiers[1].tri=(N.lods[1].front+N.lods[1].dbl)/3;batch.bytes=bytes;tidy6()}catch(e){m.near=0;m.retry=clock6+30;console.info('가까운 몸을 못 받아 중간 몸으로 그림',id)}})
  return false}
 // 가까운 몸을 너무 많이 쥐고 있지 않게: 오래 안 쓴 것부터 버림(다시 필요하면 다시 받음)
 function tidy6(){if(only44||globalThis.Audit36?.on)return;const L=IDS.filter(i=>M[i].base&&M[i].near===2&&!M[i].tiers[0].n&&!M[i].tiers[1].n).sort((a,b)=>M[a].use-M[b].use);let n=IDS.filter(i=>M[i].base&&M[i].near===2).length;while(n>cfg.keep&&L.length){const m=M[L.shift()];if(clock6-m.use<10)break;for(const l of [0,1]){const t=m.tiers[l];group.remove(t.mesh);t.g.dispose();t.mesh.material.forEach(x=>x.dispose());bytes-=t.b6;m.tiers[l]={n:0,tri:12000,calls:0}}bytes-=m.u.map.value.b6;m.u.map.value.dispose();m.u.map.value=m.small;m.near=0;n--}batch.bytes=bytes}
 const loaded=(async()=>{
  if(mem44){
   // staffBatch()와 이어지는 동기 attach()가 같은 배치임을 확인한다.
   await Promise.resolve()
   only44=!!batch.wardrobe34||!!opt.street44
  }
  if(only44){
   far6.canvas.width=far6.canvas.height=1
   let raw
   // 한 사람씩 사진을 풀고 → 몸 조각을 풀고 → 조립하던 것을, 푸는 일은 네 사람 앞까지 미리 걸어 둠(12/30: 기다리기만 하던 1.5초). 조립 차례는 그대로
   const due48=IDS.filter(id=>!D.models[id].base),ahead48=new Map(),go48=()=>{while(due48.length&&ahead48.size<4){const id=due48.shift(),src=D.models[id],im=new Image;im.src=src.atlas;const t=Promise.all([im.decode(),blocks31(src.lods[0],raw??=bytes31(D.bin),inflate)]).then(v=>[im,v[1]]);t.catch(()=>{});ahead48.set(id,t)}}
   go48()
   for(let Q=0;Q<IDS.length;Q++){
    const id=IDS[Q],src=D.models[id],base=src.base||0
    const ref={value:src.ref.map(c=>new T.Vector3(...c))}
    const u={bones,rest,per:{value:perT},map:{value:null},ref}
    const tiers=Array.from({length:5},(_,l)=>{
     const s=src.lods[l-base]
     return {n:0,tri:s?(s.front+s.dbl)/3:12000,calls:0}
    })
    M[id]={W0:src.W0,wide:src.wide||0,slim:src.slim||0,Q,u,base,near:base?0:2,tiers}
    if(base)continue // 별도 가까운 원본은 기존 4개씩 받는 큐를 따른다.
    const [im,first48]=await ahead48.get(id);ahead48.delete(id);go48()
    u.map.value=picture(im)
    await build(id,src.lods,0,raw,[first48])
   }
   // 거리 전용 JSON은 이 배치 밖에서 다시 쓰지 않는다.
   if(opt.street44){delete D.bin;for(const id of IDS)delete D.models[id].atlas}
   ready=true;batch.bytes=bytes
   return
  }
  const bin=bytes31(D.bin),images=[],queue=[]
  let since31=performance.now()
  const preload=i=>{
    if(i>=IDS.length)return
    const src=D.models[IDS[i]],im=images[i]=new Image;im.src=src.atlas
    // 풀린 조각은 두 사람분까지만 유지. 화면에 올리는 순서는 원래대로.
    const task=Promise.all(src.lods.map(l=>blocks31(l,bin,inflate)))
    task.catch(()=>{});queue[i]=task
  }
  preload(0);preload(1)
  for(let j=0;j<IDS.length;j++){
   const id=IDS[j],src=D.models[id],im=images[j]
   const [prepared31]=await Promise.all([queue[j],im.decode()]);
   const u={bones,rest,per:{value:perT},map:{value:picture(im)},ref:{value:src.ref.map(c=>new T.Vector3(...c))}},Q=IDS.indexOf(id),base=src.base||0
   M[id]={W0:src.W0,wide:src.wide||0,slim:src.slim||0,Q,u,base,near:base?0:2,tiers:Array.from({length:base},()=>({n:0,tri:12000,calls:0}))}
   far6.cv.drawImage(im,Q%6*cfg.far,floor(Q/6)*cfg.far,cfg.far,cfg.far);for(let z=0;z<8;z++)far6.ref.set([...src.ref[z],1],(Q*8+z)*4)
   await build(id,src.lods,base,bin,prepared31)
   images[j]=queue[j]=null;preload(j+2)
   if(performance.now()-since31>5){await rest31();since31=performance.now()}
  }
  // 먼 단계(110픽셀 아래): 모든 몸을 한 덩어리로 두고 한 번에 그림(WEBGL_multi_draw). 없는 폰은 같은 상태에서 몸마다 나눠 그림
  {const S=IDS.length,map=new T.CanvasTexture(far6.canvas);map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter;bytes+=far6.canvas.width*far6.canvas.height*4;const refT=floatMap(T,far6.ref,8,S)
   for(const l of [3,4]){const F=far6[l],N=F.parts.reduce((n,p)=>n+p.nv,0),K=F.parts.reduce((n,p)=>n+p.I.length,0),I=N>65535?new Uint32Array(K):new Uint16Array(K),g=new T.InstancedBufferGeometry,slot=new Uint8Array(N);let v=0,q=0;F.off=new Int32Array(S);F.cnt=new Int32Array(S);F.num=new Int32Array(S)
    for(const p of F.parts){for(let i=0;i<p.I.length;i++)I[q+i]=p.I[i]+v;slot.fill(p.Q,v,v+p.nv);p.at=v;F.off[p.Q]=q*I.BYTES_PER_ELEMENT;F.cnt[p.Q]=p.I.length;v+=p.nv;q+=p.I.length}
    for(const k in F.parts[0].A){const [a0,c,nm]=F.parts[0].A[k],a=new a0.constructor(N*c);for(const p of F.parts)a.set(p.A[k][0],p.at*c);g.setAttribute(k,new T.BufferAttribute(a,c,nm));bytes+=a.byteLength}
    g.setIndex(new T.BufferAttribute(I,1));g.setAttribute('aS',new T.BufferAttribute(slot,1));g.setAttribute('position',g.attributes.aP);g.setAttribute('iR',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1));bytes+=I.byteLength+N
    F.S=S;F.H=min(W,160);F.rows=new Float32Array(S*F.H*4).fill(-1);F.rowT=floatMap(T,F.rows,S,F.H);F.used=F.H
    F.g=g;F.mesh=new T.Mesh(g,mk({bones,rest,per:{value:perT},map:{value:map},ref:{value:Array.from({length:8},()=>new T.Vector3)},rowT:{value:F.rowT},refT:{value:refT},grid:{value:new T.Vector2(6,far6.canvas.height/cfg.far)}},true,l,true));F.mesh.frustumCulled=false;F.mesh.visible=false;F.mesh.name='far'+l;group.add(F.mesh);F.parts=null;g.instanceCount=1;pack6(F,K)}}
  if(globalThis.Audit36?.on&&typeof document!=='undefined'&&document.head){
   for(const id of IDS)if(M[id].base)want6(id,0)
   await queue6
  }
  ready=true;batch.bytes=bytes})()
 // 누구에게 어떤 몸: 직원 = 매장별, 손님 = 옷 색을 바꾼 몸 (cfg.pick으로 바꿀 수 있음)
 const JOB={판매:'brand',안내:'desk',보안:'security',미화:'clean',시설:'tech',발렛:'valet',주차:'parking',조리:'cook',매점:'cinema',사무:'office'} // a.work6='보안'처럼 적으면 그 옷
 const STAFF=cfg.staff||[['cook'],['cinema'],['brand','desk','office']],has=IDS.filter(i=>D.models[i].sex),gs=x=>has.filter(i=>D.models[i].sex===x),F=gs('F').length?gs('F'):IDS,G=gs('M').length?gs('M'):IDS
 function model(a){if(window.STAFF_FORCE&&a.body6!==window.STAFF_FORCE||a.body6&&a.work6!==a.work7)a.body6=a.wear6=a.paint6=null;if(a.body6)return a.body6;a.work7=a.work6;let id=window.STAFF_FORCE||JOB[a.work6]||(D.models[a.work6]?a.work6:null)||cfg.pick&&cfg.pick(a);if(!id&&a.role!=='guest'){const L=STAFF[(a.look[6]||1)-1];id=L[a.id%L.length]}
  if(!id){const L=a.stature+.05*Math.sin(a.seed*9)>1?G:F;id=L[floor(a.seed*7.3)%L.length]}
  if(!M[id])id=IDS[0];a.build=M[id].W0*(1+(a.build-1)*.35);
  // 키: 몸(나이·성별)마다 평균 키 ±3%. 보폭은 엔진과 같은 식으로 맞춤
  const h=D.models[id].h;if(h&&cfg.height!==false&&!window.STAFF_FORCE){const old=a.stature,q=h/170*(1+cfg.height*(2*hash(a,31)-1));a.stature=q;const k=(old/q)**.42*(D.models[id].leg?D.models[id].leg[2]/.925:1);a.stride*=k;if(a.stride6)a.stride6*=k}
  return a.body6=id}
 const HAIR6=[[1,1,1],[1,1,1],[1,1,1],[.4,.42,.5],[.4,.42,.5],[1.9,1.5,1.2],[1.9,1.5,1.2],[3,2.2,1.6]],lin=(a,o,s,k)=>{for(let i=0;i<3;i++)a[o+i]=s[k+i]**2.2}
 // 손님 옷 색: 한국 겨울 차림. 검정·남색·베이지·회색 80%, 포인트 20%. 살·머리는 한국 사람 범위
 const HEX=a=>a.map(h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)),
  TOPS=HEX([0x232326,0x2b2c30,0x1f2a3f,0x28354d,0x8f8d89,0x63646a,0xb9aa94,0xd3c7b3,0xe6dfd2,0x7b6a58]),POP=HEX([0x6d2f35,0x8a5a3c,0x5f7690,0xb08a96,0xa98544,0x59616f,0x7a4a50,0x3f5a4b]),
  BOT=HEX([0x202124,0x28292d,0x1f293b,0x33425a,0x55565b,0x8b7c69,0xa89a84,0x3a332e]),SKN=HEX([0xf3d3bb,0xefcab0,0xe9c1a4,0xe3b797,0xdcae8d]),HAR=HEX([0x1c1817,0x211b19,0x2a211d,0x17171a,0x3a2a22])
 const hash=(a,k)=>{const x=sin((a.id+1+a.seed*31)*12.9898+k*78.233)*43758.5453;return x-floor(x)}
 function wear(a){if(a.wear6)return a.wear6;const p=(L,k)=>L[floor(hash(a,k)*L.length)];const own=D.models[a.body6]&&D.models[a.body6].paint&&hash(a,21)<cfg.own?D.models[a.body6].ref:null;const j6=(c,k)=>{const g=.86+.28*hash(a,k),w=.96+.08*hash(a,k+1);return [c[0]*g*w,c[1]*g,c[2]*g/w]};return a.wear6=[...j6(own?(own[4].every(v=>v===1)?own[3]:own[4]):hash(a,1)<.8?p(TOPS,2):p(POP,2),11),...j6(own?own[5]:p(BOT,3),13),...p(SKN,4),...(hash(a,5)<.09&&a.stature>.96?HEX([0x8b8885])[0]:p(HAR,5))]}
 // 쟁반을 든 동안 보폭을 줄임(그림만. 동선·속도는 그대로)
 function carry(a,time){if(a.stride6==null)a.stride6=a.stride;const on=a.state==='toSeat'||a.pose===14,f=min(1,max(0,time-(a.c6??-9))*4);a.c6=time;a.k6=(a.k6||0)+((on?1:0)-(a.k6||0))*f;a.stride=a.stride6*(1-.24*a.k6)}
 // 엔진이 푼 뒤 팔만 다듬음: 팔꿈치가 옆으로 벌어지지 않게 아래로, 늘어뜨린 손은 몸 가까이, 쟁반은 두 손으로
 const X=[0,0,0],FX=[0,0,0]
 const v3=()=>[0,0,0],get=(j,q,o)=>{const k=j*ROW+q*12;o[0]=matrices[k+3];o[1]=matrices[k+7];o[2]=matrices[k+11];return o},move=(j,q,x,y,z)=>{const k=j*ROW+q*12;matrices[k+3]+=x;matrices[k+7]+=y;matrices[k+11]+=z}
 const S=v3(),Wr=v3(),O=v3(),E=v3(),B=v3()
 function limb6(j,q,s,e,X,w,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[2]*az;let ux=X[0]-ax*d,uy=-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12,g=w*H,vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux
  matrices[k]=ux*g;matrices[k+4]=uy*g;matrices[k+8]=uz*g;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=vx*g;matrices[k+6]=vy*g;matrices[k+10]=vz*g;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 손바닥 쪽(X) 방향까지 세 방향 다 정해서 손을 놓음
 function limb7(j,q,s,e,X,H){let x=e[0]-s[0],y=e[1]-s[1],z=e[2]-s[2];const l=sqrt(x*x+y*y+z*z),ax=x/l,ay=y/l,az=z/l,d=X[0]*ax+X[1]*ay+X[2]*az;let ux=X[0]-ax*d,uy=X[1]-ay*d,uz=X[2]-az*d;const m=sqrt(ux*ux+uy*uy+uz*uz)+1e-9;ux/=m;uy/=m;uz/=m
  const k=j*ROW+q*12;matrices[k]=ux*H;matrices[k+4]=uy*H;matrices[k+8]=uz*H;matrices[k+1]=x;matrices[k+5]=y;matrices[k+9]=z;matrices[k+2]=(ay*uz-az*uy)*H;matrices[k+6]=(az*ux-ax*uz)*H;matrices[k+10]=(ax*uy-ay*ux)*H;matrices[k+3]=s[0];matrices[k+7]=s[1];matrices[k+11]=s[2]}
 // 어깨와 손목 사이에서 팔꿈치 자리
 let slim6=0
 function elbow6(m,S,W3,H,co,si,hip,f6,o){const s=m?1:-1;let x=W3[0]-S[0],y=W3[1]-S[1],z=W3[2]-S[2],d=sqrt(x*x+y*y+z*z)+1e-9;const l=.293*H,r=.256*H,dd=min(d,l+r-.0008);x/=d;y/=d;z/=d
  const up=SM(.02,.30,(W3[1]-hip)/H),ou=s*((.42-.22*up)*(slim6?.5:1)+.5*f6),bk=-.55+.25*up;let px=ou*co+bk*si,py=-1,pz=bk*co-ou*si;const dt=px*x+py*y+pz*z;px-=x*dt;py-=y*dt;pz-=z*dt;const pl=sqrt(px*px+py*py+pz*pz)+1e-9
  const mid=(l*l-r*r+dd*dd)/(2*dd),hh=sqrt(max(0,l*l-mid*mid))/pl;o[0]=S[0]+x*mid+px*hh;o[1]=S[1]+y*mid+py*hh;o[2]=S[2]+z*mid+pz*hh}
 // 손목이 한계보다 꺾이면 손을 아래팔 쪽으로 돌려 놓음(손바닥 방향은 유지)
 function wrist6(j,m,lim){const A=9+m*3,f=j*ROW+(A+1)*12,h=f+12;let fx=matrices[f+1],fy=matrices[f+5],fz=matrices[f+9],hx=matrices[h+1],hy=matrices[h+5],hz=matrices[h+9];const lf=sqrt(fx*fx+fy*fy+fz*fz)+1e-9,lh=sqrt(hx*hx+hy*hy+hz*hz)+1e-9;fx/=lf;fy/=lf;fz/=lf;hx/=lh;hy/=lh;hz/=lh
  const c=fx*hx+fy*hy+fz*hz,ang=Math.acos(min(1,max(-1,c)));if(ang<=lim)return;let ax=hy*fz-hz*fy,ay=hz*fx-hx*fz,az=hx*fy-hy*fx;const la=sqrt(ax*ax+ay*ay+az*az);if(la<1e-5)return;ax/=la;ay/=la;az/=la;const t=ang-lim,co=cos(t),si=sin(t)
  for(let q=0;q<3;q++){const x=matrices[h+q],y=matrices[h+4+q],z=matrices[h+8+q],d=(ax*x+ay*y+az*z)*(1-co);matrices[h+q]=x*co+(ay*z-az*y)*si+ax*d;matrices[h+4+q]=y*co+(az*x-ax*z)*si+ay*d;matrices[h+8+q]=z*co+(ax*y-ay*x)*si+az*d}}

 const U7=[0,0,0],V7=[0,0,0],lerp6=(a,b,t)=>a+(b-a)*t
 const SM=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
 // 아이: 다리만 어른 비율보다 짧음. 디딘 발은 엔진 자리 그대로 두고 골반을 낮춘 뒤 다리를 다시 풂. 앉으면 발이 바닥에 안 닿고 늘어짐
 const TH6=[.432,.413]
 function kid6(a,j,leg){const H=a.stature,k0=j*ROW,sit=min(1,max(0,a.sit4||0)),r=leg[2]/.925,co=cos(a.ra),si=sin(a.ra),y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),hy=matrices[k0+7]-y0;let ny=hy*(r+(1-r)*sit);const reach=(leg[0]+leg[1])*H*.9985
  // 디딘 발이 닿는 높이까지만
  for(let m=0;m<2;m++){const h=k0+(3+m*3)*12,f=k0+(5+m*3)*12,ax=matrices[f+3]+matrices[f+1]*.081,ay=matrices[f+7]+matrices[f+5]*.081-y0,az=matrices[f+11]+matrices[f+9]*.081,dx=matrices[h+3]-ax,dz=matrices[h+11]-az,q=dx*dx+dz*dz,top=ay+sqrt(max(.0001,reach*reach-q))-(matrices[h+7]-matrices[k0+7]);if(matrices[f+7]-y0<.02&&sit<.5)ny=min(ny,top)}
  const d=ny-hy;for(const q of [0,1,2,3,6,9,10,11,12,13,14,15,16,17,18,19,21,22,23])if(!(q>15&&q<20&&sit>.5))matrices[k0+q*12+7]+=d
  X[0]=co;X[1]=0;X[2]=-si
  if(sit>0)for(let m=0;m<2;m++){const h=k0+(3+m*3)*12,f=k0+(5+m*3)*12,L=leg[0]*H*.99,w=sit,sh=(leg[1]+.081)*H,x=matrices[h+3]+si*L,z=matrices[h+11]+co*L,y=max(y0,matrices[h+7]-.05*H-sh);matrices[f+3]+=(x+si*.03*H-matrices[f+3])*w;matrices[f+7]+=(y-matrices[f+7])*w;matrices[f+11]+=(z+co*.03*H-matrices[f+11])*w}
  TH6[0]=leg[0];TH6[1]=leg[1];for(let m=0;m<2;m++)leg6(j,m,a,a.build);TH6[0]=.432;TH6[1]=.413}
 function tune(a,j,time){slim6=D.models[a.body6].slim||0;const m6=D.models[a.body6],leg=m6.leg;if(leg)kid6(a,j,leg);const H=a.stature,co=cos(a.ra),si=sin(a.ra),W1=a.build;X[0]=co;X[2]=-si
  const g=styles[j*20+18],prop=floor(g/2)%8,tote=floor(g/256)%2,phone=g>=512,k0=j*ROW,hip=matrices[k0+7]
  // 윗옷은 가슴을 따라 돎: 골반 틀을 가슴 쪽으로 돌려 앞섶이 배에서 꺾이지 않게(다리·발은 그대로)
  {const q=k0+12,sit=a.sit4||0;let d=Math.atan2(matrices[q+2],matrices[q+10])-Math.atan2(matrices[k0+2],matrices[k0+10]);d=Math.atan2(sin(d),cos(d))*cfg.hem*(1-sit);const c=cos(d),z=sin(d);for(let i=0;i<3;i++){const u=matrices[k0+i],w=matrices[k0+8+i];matrices[k0+i]=c*u+z*w;matrices[k0+8+i]=c*w-z*u}}
  const eat6=a.state==='eat'&&(prop===5||prop===6||prop===1),kt0=k0+16*12
  if(prop===1||eat6){const ax=matrices[kt0],ay=matrices[kt0+4],az=matrices[kt0+8],n=ax*ax+ay*ay+az*az,ox=matrices[kt0+3],oy=matrices[kt0+7],oz=matrices[kt0+11]
   const mir=(x,y,z,pt,o)=>{const d=2*((x-(pt?ox:0))*ax+(y-(pt?oy:0))*ay+(z-(pt?oz:0))*az)/n;o[0]=x-d*ax;o[1]=y-d*ay;o[2]=z-d*az;return o}
   for(const q of eat6&&prop!==1?[17,18,19]:[17,19]){const k=k0+q*12;for(let c=0;c<4;c++){mir(matrices[k+c],matrices[k+4+c],matrices[k+8+c],c===3,E);const g=c===0?-1:1;for(let i=0;i<3;i++)matrices[k+4*i+c]=E[i]*g}}
   if(eat6){const kr=k0+11*12,kl=k0+14*12;for(let c=0;c<4;c++){mir(matrices[kr+c],matrices[kr+4+c],matrices[kr+8+c],c===3,E);mir(matrices[kl+c],matrices[kl+4+c],matrices[kl+8+c],c===3,B);for(let i=0;i<3;i++){matrices[kl+4*i+c]=E[i]*(c===0?-1:1);matrices[kr+4*i+c]=B[i]*(c===0?-1:1)}}
    // 한 입과 한 입 사이에는 숟가락을 그릇 가까이 내려 둠
    if(prop===6&&a.mouth6){const dn=-cfg.rest*H*(1-SM(0,.4,a.mouth6.lift))*(1-(a.mouth6.scoop||0));move(j,18,0,dn,0);move(j,11,0,dn,0)}}}
  // 쟁반: 두 손이 양옆 가장자리를 잡음(엄지 위, 손가락 아래). 내려놓을 때와 주고받을 때는 엔진 손으로 돌아감
  let two=0;{const on=prop===1&&!a.target&&(a.sit4||0)<.05?1:0,f=min(1,max(0,time-(a.y6??-9))*5);a.y6=time;a.z6=(a.z6||0)+(on-(a.z6||0))*f;two=a.z6;if(a.state==='toSeat'&&a.goal)two*=SM(.62,1.15,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
   if(two>.002){get(j,16,O);const cx=(O[0]-a.rx)*co-(O[2]-a.ry)*si;for(const q of [16,17,19])move(j,q,-cx*co*two,-.02*two,cx*si*two)
    get(j,16,O);const kt=k0+16*12;const all8=two;for(let m=0;m<2;m++){const s=m?1:-1,q=11+m*3,kh=k0+q*12;two=a.reach6?.k&&(a.reach6.side===s||a.reach6.other?.k)?all8*(1-a.reach6.k):all8;get(j,q,Wr);const d=[-s*.16,.05,1],tx=s*cfg.tray[0],ty=cfg.tray[1],tz=cfg.tray[2];let n=0
     for(let i=0;i<3;i++){const c=kt+4*i;E[i]=O[i]+matrices[c]*tx+matrices[c+1]*ty+matrices[c+2]*tz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
     move(j,q,(E[0]-Wr[0])*two,(E[1]-Wr[1])*two,(E[2]-Wr[2])*two);get(j,q,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-two)+B[i]*n*two;limb6(j,q,Wr,E,X,1,H)}}}
  // 숟가락·컵이 정말 입에 닿게: 엔진은 조금 모자란 곳에서 멈추므로 남은 거리만큼 손과 물건을 함께 옮김
  if((prop===5||prop===6)&&a.mouth6&&a.state==='eat'){const w=SM(.55,.93,a.mouth6.lift);if(w>0){const kh=k0+24,q=prop===5?17:18,kq=k0+q*12
    for(let i=0;i<3;i++){const lip=matrices[kh+4*i+3]+matrices[kh+4*i+1]*(cfg.lip[0]+(m6.lip?m6.lip[0]:0))+matrices[kh+4*i+2]*(cfg.lip[1]+(m6.lip?m6.lip[1]:0));E[i]=lip-(matrices[kq+4*i+3]+(q===17?.09*matrices[kq+4*i+1]-.034*matrices[kq+4*i+2]:0))}
    const l=sqrt(E[0]*E[0]+E[1]*E[1]+E[2]*E[2]),g=w*min(1,.12/(l+1e-6));for(const y of [q,prop===5?14:11])move(j,y,E[0]*g,E[1]*g,E[2]*g)}}
  // 숟가락: 엄지·검지로 집은 손. 뜨는 끝이 엔진의 길을 그대로 가고, 손은 아래팔과 가장 덜 꺾이는 쪽에서 자루를 잡음
  const gr=D.models[a.body6].grip,on7=eat6&&prop===6&&gr?1:0;a.t7=on7?(a.t7||0)+(1-(a.t7||0))*min(1,max(0,time-(a.u7??-9))*6):0;a.u7=time
  if(on7){const w=a.t7,b=SM(.05,.95,a.mouth6?a.mouth6.lift:0),bx=.36+.26*b,by=-.72+.80*b,bz=.45-1.15*b,l=Math.hypot(bx,by,bz),dx=(co*bx+si*bz)/l,dy=by/l,dz=(co*bz-si*bx)/l;get(j,18,O);get(j,22,S);get(j,11,Wr)
   const cb=-gr[4],sb=sqrt(max(1e-6,1-cb*cb)),cg=gr[3]/sb,sg=gr[5]/sb;let fx=co*.3+si*.9,fy=.2,fz=co*.9-si*.3,hx,hy,hz,ux,uy,uz,vx,vy,vz,qx,qy,qz
   for(let t=0;t<4;t++){let q=fx*dx+fy*dy+fz*dz;let ex=fx-dx*q,ey=fy-dy*q,ez=fz-dz*q;q=sqrt(ex*ex+ey*ey+ez*ez)+1e-6;hx=cb*dx+sb*ex/q;hy=cb*dy+sb*ey/q;hz=cb*dz+sb*ez/q
    q=dx*hx+dy*hy+dz*hz;ex=(dx-hx*q)/sb;ey=(dy-hy*q)/sb;ez=(dz-hz*q)/sb;ux=cg*ex-sg*(hy*ez-hz*ey);uy=cg*ey-sg*(hz*ex-hx*ez);uz=cg*ez-sg*(hx*ey-hy*ex);vx=hy*uz-hz*uy;vy=hz*ux-hx*uz;vz=hx*uy-hy*ux
    qx=O[0]-dx*cfg.spoon-H*(ux*gr[0]-hx*gr[1]+vx*gr[2]);qy=O[1]-dy*cfg.spoon-H*(uy*gr[0]-hy*gr[1]+vy*gr[2]);qz=O[2]-dz*cfg.spoon-H*(uz*gr[0]-hz*gr[1]+vz*gr[2])
    elbow6(0,S,[qx,qy,qz],H,co,si,hip,0,E);fx=qx-E[0];fy=qy-E[1];fz=qz-E[2];q=sqrt(fx*fx+fy*fy+fz*fz)+1e-6;fx/=q;fy/=q;fz/=q}
   const kh=k0+132;for(let i=0;i<3;i++){const g=[hx,hy,hz][i],c=[ux,uy,uz][i],t=[qx,qy,qz][i]-Wr[i];FX[i]=X[i]*(1-w)+c*w;B[i]=matrices[kh+1+4*i]*(1-w)+g*.137*H*w;E[i]=t*w}
   move(j,11,E[0],E[1],E[2]);get(j,11,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+B[i];limb7(j,11,Wr,E,FX,H)}
  // 휴대폰: 화면이 눈을 보고, 손바닥이 뒤를 받침
  if(phone){const kh=k0+14*12,kd=k0+24;get(j,14,Wr);let nx=matrices[kd+3]+matrices[kd+1]*.10+matrices[kd+2]*.08,ny=matrices[kd+7]+matrices[kd+5]*.10+matrices[kd+6]*.08,nz=matrices[kd+11]+matrices[kd+9]*.10+matrices[kd+10]*.08
   nx-=Wr[0]+matrices[kh+1]*.8;ny-=Wr[1]+matrices[kh+5]*.8+.03;nz-=Wr[2]+matrices[kh+9]*.8;let q=sqrt(nx*nx+ny*ny+nz*nz);nx/=q;ny/=q;nz/=q;let lx=-nx*ny,ly=1-ny*ny,lz=-nz*ny;q=sqrt(lx*lx+ly*ly+lz*lz);lx/=q;ly/=q;lz/=q
   const mx=ny*lz-nz*ly,my=nz*lx-nx*lz,mz=nx*ly-ny*lx,sg=(mx*co-mz*si)<0?1:-1,c=cfg.phone[0],d=sqrt(1-c*c)*sg;FX[0]=-nx;FX[1]=-ny;FX[2]=-nz;E[0]=Wr[0]+(lx*c+mx*d)*.137*H;E[1]=Wr[1]+(ly*c+my*d)*.137*H;E[2]=Wr[2]+(lz*c+mz*d)*.137*H;limb7(j,14,Wr,E,FX,H)}
  // 팔짱: 손을 반대쪽 위팔에 얹음(엔진 자세는 손이 배 앞 공중에 뜸)
  const fo=a.waitPose6===2&&!a.goal&&!a.target&&!tote&&prop===0?1:0,ff=min(1,max(0,time-(a.g6??-9))*4);a.g6=time;a.f6=(a.f6||0)+(fo-(a.f6||0))*ff
  if(a.f6>.002)for(let m=0;m<2;m++){const s=m?1:-1,w=a.f6,kc=k0+12,kh=k0+(11+m*3)*12,lx=-s*.050*W1,ly=m?.262:.222,lz=m?.178:.150;get(j,11+m*3,Wr);let n=0;const d=[-s*.90,.16,-.40];FX[0]=X[0]*(1-w)+s*si*w;FX[2]=X[2]*(1-w)+s*co*w /* 손바닥이 몸 쪽, 엄지가 위 */
    for(let i=0;i<3;i++){const c=kc+4*i;E[i]=matrices[c+3]+matrices[c]*lx+matrices[c+1]*ly+matrices[c+2]*lz;B[i]=matrices[c]*d[0]+matrices[c+1]*d[1]+matrices[c+2]*d[2];n+=B[i]*B[i]}n=.137*H/sqrt(n)
    move(j,11+m*3,(E[0]-Wr[0])*w,(E[1]-Wr[1])*w,(E[2]-Wr[2])*w);get(j,11+m*3,Wr);for(let i=0;i<3;i++)E[i]=Wr[i]+matrices[kh+1+4*i]*(1-w)+B[i]*n*w;limb6(j,11+m*3,Wr,E,FX,1,H)}
  {for(let m=0;m<2;m++){const s=m?1:-1,A=9+m*3;get(j,22+m,S);get(j,A+2,Wr)
   let lw=0;const bag=tote&&!m
   const free=!(a.reach6?.k>.01)&&!(a.hold6?.[m]?.k>.01)&&!(a.f6>.1)&&!(phone&&m)&&two<.5
   if(free){const lx=(Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si,out=s*lx-.169*W1*H,lo=SM(.10,-.06,(Wr[1]-hip)/H);if(out>0&&lo>0){const dx=-s*out*(bag?.12:.65)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}
    if(lo>0){const q=s*((Wr[0]-a.rx)*co-(Wr[2]-a.ry)*si),need=min(.262,M[a.body6].wide+(bag?.075:M[a.body6].slim?.014:.030))*H;if(q<need){const dx=s*(need-q)*lo;move(j,A+2,co*dx,0,-si*dx);get(j,A+2,Wr)}}
    // 걸을 때 팔을 더 흔듦
    if(a.walk>.05&&lo>.3){const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(lz-.03*H)*(bag?-.4:cfg.swing)*a.walk*lo;move(j,A+2,si*dz,abs(dz)*.18,co*dz);get(j,A+2,Wr)}
    // 쉬는 팔: 앞으로 뜬 손을 내리고 팔꿈치를 거의 폄
    if(lo>0){lw=lo;const lz=(Wr[0]-S[0])*si+(Wr[2]-S[2])*co,dz=(min(lz,.045*H)-lz)*lo*(1-a.walk);move(j,A+2,si*dz,0,co*dz);get(j,A+2,Wr);const vx=Wr[0]-S[0],vy=Wr[1]-S[1],vz=Wr[2]-S[2],dg=sqrt(vx*vx+vy*vy+vz*vz),fw=(vx*si+vz*co)/H,el=(bag?10:lerp6(17+5*sin(a.seed*5+m),13+17*SM(-.06,.17,fw),a.walk))*.01745,k=(H*sqrt(.151385+.150016*cos(el))/dg-1)*lo;move(j,A+2,vx*k,vy*k,vz*k);get(j,A+2,Wr)}}
   // 팔꿈치 다시 풀기
   elbow6(m,S,Wr,H,co,si,hip,a.f6||0,E)
   const w=1+(W1-1)*.6;limb6(j,A,S,E,X,w,H);limb6(j,A+1,E,Wr,X,w,H)
   // 쉬는 손은 아래팔과 한 줄
   if(lw>0){const kh=k0+(A+2)*12,fx=Wr[0]-E[0],fy=Wr[1]-E[1],fz=Wr[2]-E[2],n=.137/.256,u=lw*.92;B[0]=Wr[0]+matrices[kh+1]*(1-u)+fx*n*u;B[1]=Wr[1]+matrices[kh+5]*(1-u)+fy*n*u;B[2]=Wr[2]+matrices[kh+9]*(1-u)+fz*n*u;limb6(j,A+2,Wr,B,X,1,H)}
   if(!globalThis.Audit37?.pinned(a,m,time))if(!(a.reach6?.k>.01))wrist6(j,m,cfg.wrist*.01745)}}
  if(on7){const kh=k0+132,ks=k0+216,h=1/H;get(j,11,Wr);const L=(x,y,z,i)=>(matrices[kh+4*i]*x-matrices[kh+1+4*i]*(y/.137)+matrices[kh+2+4*i]*z);for(let i=0;i<3;i++){B[i]=L(gr[3],gr[4],gr[5],i)*h;E[i]=Wr[i]+L(gr[0],gr[1],gr[2],i)}
   // 뜨는 쪽이 하늘을 봄
   let q=B[1],x=-B[0]*q,y=1-q*q,z=-B[2]*q;const n=sqrt(x*x+y*y+z*z)+1e-6;x/=n;y/=n;z/=n;const U=[x,y,z],V=[y*B[2]-z*B[1],z*B[0]-x*B[2],x*B[1]-y*B[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=V[i];matrices[ks+4*i+1]=U[i];matrices[ks+4*i+2]=B[i];matrices[ks+4*i+3]=E[i]+B[i]*cfg.spoon-U[i]*.005}}
  if(phone){const kh=k0+168,ks=k0+216,c=cfg.phone[0],d=sqrt(1-c*c),h=1/H;get(j,14,Wr);for(let i=0;i<3;i++){const n=-matrices[kh+4*i]*h,f=matrices[kh+4*i+1]/(.137*H),t=matrices[kh+4*i+2]*h;U7[i]=f*c+t*d;V7[i]=n;E[i]=Wr[i]+f*cfg.phone[1]*H+n*cfg.phone[2]*H+U7[i]*cfg.phone[3]+t*cfg.phone[4]}
   const w=[V7[1]*U7[2]-V7[2]*U7[1],V7[2]*U7[0]-V7[0]*U7[2],V7[0]*U7[1]-V7[1]*U7[0]];for(let i=0;i<3;i++){matrices[ks+4*i]=w[i];matrices[ks+4*i+1]=V7[i];matrices[ks+4*i+2]=U7[i];matrices[ks+4*i+3]=E[i]}}
  // 쇼핑백: 끈을 굽힌 손가락에 걸고, 넓은 면이 다리와 나란히
  if(tote){const kh=k0+132,kc=k0+192;get(j,11,Wr);let fx=matrices[kh+2],fz=matrices[kh+10],q=sqrt(fx*fx+fz*fz)+1e-6;fx/=q;fz/=q;if(fx*si+fz*co<0){fx=-fx;fz=-fz}
   for(let i=0;i<3;i++)matrices[kc+4*i+3]=Wr[i]+matrices[kh+4*i+1]*(cfg.bag[0]/.137)+matrices[kh+4*i]*cfg.bag[1];matrices[kc]=fx;matrices[kc+4]=0;matrices[kc+8]=fz;matrices[kc+1]=0;matrices[kc+5]=1;matrices[kc+9]=0;matrices[kc+2]=-fz;matrices[kc+6]=0;matrices[kc+10]=fx}}
 // ───── 사건 동작(Motions26)을 엔진 관절 위에 얹기. a.play6={name,t0,…} 는 PLAY6.start 가 만든다 ─────
 const old6=new Float32Array(ROW),PF=v3(),PA=v3(),PB=v3(),PC=v3(),UP6=new Set(['camera','wave','showClothes','guide','directory','photoPose'])
 const mats6=[],pin6={},play6props=['phone','garment','bag','taste',...(window.Upper26?.items()||[])].map(k=>{const g=new T.BufferGeometry,p=[],n=[],c=[];const box=(x0,x1,y0,y1,z0,z1,h)=>{const col=HEX([h])[0],F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const f of F){const a=f[0]?0:f[1]?1:2,u=(a+1)%3,v=(a+2)%3,lo=[x0,y0,z0],hi=[x1,y1,z1],q=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const e=[0,0,0];e[a]=f[a]>0?hi[a]:lo[a];e[u]=i?hi[u]:lo[u];e[v]=j?hi[v]:lo[v];return e});for(const i of f[a]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){p.push(...q[i]);n.push(...f);c.push(...col)}}}
  window.Upper26?.fill(k,p,n,c);if(k==='phone'){box(-.037,.037,-.075,.075,-.004,.004,0x1d2126);box(-.033,.033,-.069,.069,.0041,.0048,0xa9c6dc);box(-.030,-.012,.045,.069,-.0062,-.004,0x33383f)}
  // 납작한 다각형(앞·뒤·옆): 옷 모양
  const flat=(L,z,h)=>{const col=HEX([h])[0],V=(q,zz,f)=>{p.push(q[0],q[1],zz);n.push(...f);c.push(...col)};for(let i=1;i<L.length-1;i++){for(const q of[L[0],L[i],L[i+1]])V(q,z,[0,0,1]);for(const q of[L[0],L[i+1],L[i]])V(q,-z,[0,0,-1])}for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),f=[dy/l,-dx/l,0];V(a,z,f);V(a,-z,f);V(b,-z,f);V(a,z,f);V(b,-z,f);V(b,z,f)}}
  if(k==='garment'){const K7=0x5d7f97,R7=0x4a677c;flat([[-.075,.012],[-.18,-.012],[-.185,-.20],[-.19,-.50],[.19,-.50],[.185,-.20],[.18,-.012],[.075,.012],[.04,-.022],[-.04,-.022]],.012,K7);flat([[-.19,-.50],[-.185,-.54],[.185,-.54],[.19,-.50]],.013,R7);for(const s of[-1,1]){const o=[[.17,-.008],[.215,-.03],[.315,-.40],[.255,-.42],[.175,-.17]].map(q=>[q[0]*s,q[1]]),u=[[.315,-.40],[.325,-.445],[.268,-.463],[.255,-.42]].map(q=>[q[0]*s,q[1]]);flat(s>0?o.reverse():o,.0135,K7);flat(s>0?u.reverse():u,.0145,R7)}flat([[-.075,.012],[-.04,-.022],[.04,-.022],[.075,.012],[.045,-.002],[-.045,-.002]],.0145,R7)}
  if(k==='bag'){box(-.13,.13,-.42,-.12,-.05,.05,0xe9dcc3);box(-.06,.06,-.31,-.24,.0501,.0515,0x7a5a3a);for(const z of[-.03,.03]){box(-.064,-.058,-.12,.0,z-.003,z+.003,0x3a2a20);box(.058,.064,-.12,.0,z-.003,z+.003,0x3a2a20);box(-.064,.064,-.003,.003,z-.003,z+.003,0x3a2a20)}}
  if(k==='taste'){box(-.022,.022,-.030,-.026,-.022,.022,0xf3ead8);for(const [a,b,e,f]of[[-.024,.024,-.024,-.021],[-.024,.024,.021,.024],[-.024,-.021,-.024,.024],[.021,.024,-.024,.024]])box(a,b,-.030,.006,e,f,0xf3ead8);box(-.014,.014,-.004,.018,-.012,.012,0xc98a45);box(-.0012,.0012,.014,.075,-.0012,.0012,0xd8b98a)}
  for(const [q,a]of[['position',p],['normal',n],['tone',c]])g.setAttribute(q,new T.Float32BufferAttribute(a,3));if(!pin6.white){pin6.white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);pin6.white.needsUpdate=true}
  const m=new T.ShaderMaterial({uniforms:{map:{value:pin6.white}},vertexShader:'precision highp float;attribute vec3 tone;varying vec3 vC,vN,vX;varying vec4 vM;varying vec3 vT;void main(){vec4 p=instanceMatrix*vec4(position,1.);vX=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);vC=tone;vM=vec4(.7,0.,1.,0.);vT=vec3(.5,.5,0.);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:FS,toneMapped:false}),h=new T.InstancedMesh(g,m,24);h.frustumCulled=false;h.visible=false;h.count=0;h.name='play '+k;group.add(h);return pin6[k]={mesh:h,n:0,tri:p.length/9}})
 const loc6=(a,q,y0,o)=>{const co=cos(a.ra),si=sin(a.ra);o[0]=a.rx+co*q[0]+si*q[2];o[1]=y0+q[1];o[2]=a.ry+co*q[2]-si*q[0];return o},dir6=(a,q,o)=>{const co=cos(a.ra),si=sin(a.ra);o[0]=co*q[0]+si*q[2];o[1]=q[1];o[2]=co*q[2]-si*q[0];return o}
 // 두 마디 다리: 발은 엔진 자리 그대로, 무릎은 앞으로
 function leg6(j,m,a,W1){const H=a.stature,h=j*ROW+(3+m*3)*12,f=j*ROW+(5+m*3)*12,l=TH6[0]*H,r=TH6[1]*H;for(let i=0;i<3;i++){PA[i]=matrices[h+4*i+3];PB[i]=matrices[f+4*i+3]+matrices[f+4*i+1]*.081}
  let x=PB[0]-PA[0],y=PB[1]-PA[1],z=PB[2]-PA[2],d=sqrt(x*x+y*y+z*z);const dd=min(d,l+r-.0006);x/=d;y/=d;z/=d;let px=matrices[f+2]+.35*sin(a.ra),py=.0,pz=matrices[f+10]+.35*cos(a.ra);const t=px*x+py*y+pz*z;px-=x*t;py-=y*t;pz-=z*t;const n=sqrt(px*px+py*py+pz*pz)+1e-9,u=(l*l-r*r+dd*dd)/(2*dd),v=sqrt(max(0,l*l-u*u))/n
  PC[0]=PA[0]+x*u+px*v;PC[1]=PA[1]+y*u+py*v;PC[2]=PA[2]+z*u+pz*v;limb6(j,3+m*3,PA,PC,X,W1,H);limb6(j,4+m*3,PC,PB,X,W1,H);return Math.acos(min(1,max(-1,(PA[1]-PC[1])/l)))}
 const less6=(a,b)=>a.stature<b.stature
 function hold6play(a,j,time,q){ // 손잡고 걷기: 걸음은 엔진, 손만 맞잡음
  const b=q.with,H=a.stature;if(!b||b.f!==a.f||!b.play6){PLAY6.stop(a);return}const dx=b.rx-a.rx,dz=b.ry-a.ry,dist=Math.hypot(dx,dz),busy=floor(styles[j*20+18]/2)%8===1||a.pose===14||b.pose===14||a.sit4>.05||b.sit4>.05,k=busy?0:SM(1.05,.80,dist)*SM(.20,.30,dist),dt=min(.1,max(0,time-(q.k0??time)));q.k0=time;q.k=(q.k||0)+(k-(q.k||0))*min(1,dt*5);const w=q.k;if(w<.003)return
  const co=cos(a.ra),si=sin(a.ra),s=(dx*co-dz*si)>0?1:-1,m=s>0?1:0,ad=less6(a,b)?b:a,ch=ad===a?b:a,A=ad.stature,B2=ch.stature,y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),hy=min(max((.804*A+1.08*B2)*.5,.725*A),min(1.675*B2,1.12*A)),fr=.29*A/(.285*(A+B2)+.028),wx=sin(ad.ra)+sin(ch.ra),wz=cos(ad.ra)+cos(ch.ra),wl=Math.hypot(wx,wz)+1e-6,sw=sin((ad.phase||0)*2*Math.PI)
  const g=.10+.05*sw*(ad.walk||0),px=ad.rx+(ch.rx-ad.rx)*fr+wx/wl*g,pz=ad.ry+(ch.ry-ad.ry)*fr+wz/wl*g,py=y0+hy+.012*sw,nx=dx/dist,nz=dz/dist,de=min(.6,max(-.8,(hy-1.279*B2)/B2)),dy=a===ad?-1:de+.25,df=a===ad?.28:.34,l=Math.hypot(dy,df),hx=si*df/l,hyy=dy/l,hz=co*df/l,Q=11+m*3
  X[0]=co;X[2]=-si;get(j,22+m,S);get(j,Q,Wr);const kh=j*ROW+Q*12,tx=px-nx*.017*H-hx*.077*H-Wr[0],ty=py-hyy*.077*H-Wr[1],tz=pz-nz*.017*H-hz*.077*H-Wr[2];for(let i=0;i<3;i++){B[i]=matrices[kh+1+4*i]*(1-w)+[hx,hyy,hz][i]*.137*H*w;FX[i]=(matrices[kh+4*i]/H)*(1-w)+(m?-1:1)*[nx,0,nz][i]*w}
  move(j,Q,tx*w,ty*w,tz*w);get(j,Q,Wr);elbow6(m,S,Wr,H,co,si,matrices[j*ROW+7],0,E);const ww=1+(a.build-1)*.6;limb6(j,9+m*3,S,E,X,ww,H);limb6(j,10+m*3,E,Wr,X,ww,H);for(let i=0;i<3;i++)E[i]=Wr[i]+B[i];limb7(j,Q,Wr,E,FX,H);wrist6(j,m,.75);q.grip=m?[0,.5*w]:[.5*w,0]}
 function play(a,j,time){const q=a.play6,M=window.Motions26;if(!q||!M)return;const H=a.stature,W1=a.build,k0=j*ROW,sk=j*20+18
  if(q.name==='holdHands')return hold6play(a,j,time,q)
  const t=time-q.t0;if(!(t<q.T)){PLAY6.stop(a);return}if(t<0)return
  const P=q.p,o=q.out=M.sample(q.name,t,P,q.out||{}),w=SM(0,.4,t)*SM(q.T,q.T-.45,t),y0=(typeof GROUND6==='undefined'?0:GROUND6)+(a.lift6||0),J=o.joints,upper=UP6.has(q.name)||P.upperScene,own=q.name==='tryShoes'
  q.w=w;old6.set(matrices.subarray(k0,k0+ROW));X[0]=cos(a.ra);X[1]=0;X[2]=-sin(a.ra)
  const leg=D.models[a.body6].leg;let ox=0,oy=0,oz=0;if(leg&&!upper)oy=J[0].position[1]*(leg[2]/.925-1)
  if(upper){loc6(a,J[0].position,y0,PA);ox=matrices[k0+3]-PA[0];oy=matrices[k0+7]-PA[1];oz=matrices[k0+11]-PA[2]}
  const at=(p,out)=>{loc6(a,p,y0,out);out[0]+=ox;out[1]+=oy;out[2]+=oz;return out}
  const frame=(n,p,ax)=>{const k=k0+n*12;at(p,PA);for(let c=0;c<3;c++){dir6(a,ax[c],PB);for(let i=0;i<3;i++)matrices[k+4*i+c]=PB[i]*H}for(let i=0;i<3;i++)matrices[k+4*i+3]=PA[i]}
  for(const n of upper?[1,2,21,22,23]:[0,1,2,21,22,23])frame(n,J[n].position,J[n].axes);if(own)for(const n of[5,8])frame(n,J[n].position,J[n].axes)
  if(!upper)for(let m=0;m<2;m++){const k=k0+(3+m*3)*12;at(J[3+m*3].position,PA);for(let i=0;i<3;i++)matrices[k+4*i+3]=PA[i]}
  const ww=1+(W1-1)*.6;for(let m=0;m<2;m++){const n=9+m*3,h=o.hands[m?'L':'R'];at(J[n].position,S);at(J[n+1].position,E);at(J[n+2].position,Wr);limb6(j,n,S,E,X,ww,H);limb6(j,n+1,E,Wr,X,ww,H);dir6(a,h.direction,PB);dir6(a,h.palm,FX);if(m)for(let i=0;i<3;i++)FX[i]=-FX[i];for(let i=0;i<3;i++)PB[i]=Wr[i]+PB[i]*.137*H;limb7(j,n+2,Wr,PB,FX,H)}
  // 시작과 끝은 엔진 자세와 섞음
  if(w<1)for(const n of [0,1,2,3,5,6,8,9,10,11,12,13,14,21,22,23]){const k=k0+n*12;for(let i=0;i<12;i++)matrices[k+i]=old6[k-k0+i]*(1-w)+matrices[k+i]*w}
  if(leg){TH6[0]=leg[0];TH6[1]=leg[1]}
  let bend=0;if(!upper){for(let m=0;m<2;m++)bend+=.5*leg6(j,m,a,W1)}TH6[0]=.432;TH6[1]=.413;q.seat=own?(o.sit||0)*w:SM(.45,1.45,bend)*w
  if(q.name==='lowShelf'||q.name==='stroller')q.seat*=.75
  // 엔진이 들고 있던 것은 잠깐 감춤
  const g=styles[sk];styles[sk]=g-2*(floor(g/2)%8)-(g>=512?512:0);if(a.draw){a.draw.phone=false}if(a.carry6)for(const c of a.carry6)if(['cup','phone','umbrella'].includes(c.how)){if(c.off==null||c.off===false){c.off=true;(q.hid||(q.hid=[])).push(c)}}
  q.grip=[o.hands.R.grip*.8*w,o.hands.L.grip*.8*w]
  // 물건: 두 사람이 같은 것을 돌려받으므로 주인만 그림
  const p=P.upperScene?window.Upper26.prop(P,o,t,q.T):o.prop,Z=p&&pin6[p.type];if(Z&&p.weight>.5&&(!p.owner||p.owner===o.role)&&Z.n<24&&(a.screenHeight||999)>40){let c=p.position;if((o.pair||own)&&!P.item){const r=o.root,x=c[0]-r.position[0],z=c[2]-r.position[2],cy=cos(-r.yaw),sy=sin(-r.yaw);c=[x*cy+z*sy,c[1]-r.position[1],z*cy-x*sy]}at(c,PA)
   if(!pin6.o)pin6.o=new T.Object3D,pin6.o.rotation.order='YXZ';const O6=pin6.o,ry=p.rotation[1]-(o.pair&&!P.item?o.root.yaw:0);O6.position.set(PA[0],PA[1],PA[2]);O6.rotation.set(p.rotation[0],ry+a.ra,p.rotation[2]);if(p.type==='bag'&&a.new6&&typeof PROPS6_DATA!=='undefined')a.give8={t:time,P:PA.slice(),yaw:ry+a.ra};else{O6.scale.setScalar(H);O6.updateMatrix();Z.mesh.setMatrixAt(Z.n++,O6.matrix)}}}
 const PLAY6=window.PLAY6={
  names:{camera:'사진 찍기',photoPose:'사진 찍히기',wave:'크게 부르기',stroller:'유모차 아이 봐주기',holdHands:'손잡고 걷기',showClothes:'옷 대 보기',tryShoes:'신발 신어 보기',lowShelf:'쪼그려 아래 칸 보기',guide:'방향 안내',bow:'인사',giveBag:'쇼핑백 건네기',taste:'시식',directory:'안내판 보기'},
  who(a){const D0=D.models[a.body6]||{},h=D0.h||170;return {stature:a.stature,sex:D0.sex||({cook:'M',security:'M',tech:'M',valet:'M',parking:'M'}[a.body6]||'F'),age:a.age||(h<150?10:['guest_06','guest_07','guest_10','guest_16'].includes(a.body6)?70:33),shoulderX:.169*a.build,hipX:.086*a.build,seed:(a.seed||1)%1}},
  // 한 사람: start(a,'wave',시각). 두 사람: start([a,b],'giveBag',시각) (a=주는 쪽·어른)
  start(who,name,time,o={}){const L=Array.isArray(who)?who:[who];if(!this.names[name]&&!window.Upper26?.has(name))throw Error('없는 동작 '+name);for(const a of L){if(!a.body6)model(a);this.stop(a)}const P=L.map(a=>this.who(a)),roles=(window.Motions26.list.find(m=>m.name===name)||{}).roles||[];let T0=0
   L.forEach((a,i)=>{const p={...P[i],...o};if(L[1]){p.role=roles[i];p.partner=P[1-i]}const d=name==='tryShoes'?13.2:window.Motions26.sample(name,0,p,{}).duration;T0=name==='holdHands'?1e9:d;a.play6={name,t0:time,T:T0,p,with:L[1-i]};this.live.add(a)});return T0},
  stop(a){const q=a.play6;if(q&&q.hid)for(const c of q.hid)c.off=false;a.play6=null;this.live.delete(a)},live:new Set,
  // 두 사람이 서 있어야 할 자리: 가운데 (x,z), a가 바라보는 방향 yaw → [[x,z,방향],[x,z,방향]]
  place(name,A,B2,x,z,yaw){const roles=window.Motions26.list.find(m=>m.name===name).roles,P=[this.who(A),this.who(B2)];return P.map((p,i)=>{const r=window.Motions26.sample(name,0,{...p,role:roles[i],partner:P[1-i]},{}).root,c=cos(yaw),s=sin(yaw);return [x+c*r.position[0]+s*r.position[2],z+c*r.position[2]-s*r.position[0],r.yaw+yaw]})}}
 const herd=herdBatch(T,FS,{ground:()=>typeof GROUND6==='undefined'?0:GROUND6});group.add(herd.mesh);let now6=0
 // 손 하나를 잡을 곳에 놓음: 점 = 잡는 것의 가운데, d = 손가락 방향, p = 손바닥이 보는 쪽
 function hand7(a,j,m,pt,d,p,gr){const H=a.stature,Q=11+m*3,co=cos(a.ra),si=sin(a.ra);let l=Math.hypot(...d);d=d.map(v=>v/l);let t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];p=p.map((v,i)=>v-d[i]*t);l=Math.hypot(...p);p=p.map(v=>v/l);X[0]=co;X[1]=0;X[2]=-si;get(j,22+m,S)
  for(let i=0;i<3;i++)Wr[i]=pt[i]-p[i]*.030*H-d[i]*.082*H;const dx=Wr[0]-S[0],dy=Wr[1]-S[1],dz=Wr[2]-S[2],L=Math.hypot(dx,dy,dz),R=.546*H;if(L>R)for(let i=0;i<3;i++)Wr[i]=S[i]+[dx,dy,dz][i]*R/L
  elbow6(m,S,Wr,H,co,si,matrices[j*ROW+7],0,E);const ww=1+(a.build-1)*.6;limb6(j,9+m*3,S,E,X,ww,H);limb6(j,10+m*3,E,Wr,X,ww,H);for(let i=0;i<3;i++){B[i]=Wr[i]+d[i]*.137*H;FX[i]=m?-p[i]:p[i]}limb7(j,Q,Wr,B,FX,H);wrist6(j,m,.79);(a.grip7||(a.grip7=[0,0]))[m]=gr;a.g7=now6}
 function update(ordered,high,time,medium=0){now6=clock6=time
  if(!ready){old.mode=batch.mode;old.freeze=batch.freeze;const c=old.cap||40,L=ordered.length>c?ordered.slice(0,c):ordered,h=min(high,L.length);return old.update(L,h,time,min(medium,L.length-h))}
  const n=min(W,ordered.length)
  old.mesh.visible=false
  for(const id of IDS)for(const t of M[id].tiers)t.n=0
  if(!only44)for(const l of [3,4]){const F=far6[l];F.rows.fill(-1,0,F.used*F.S*4);F.n=F.tris=0;F.num.fill(0)}
  for(const Z of play6props)Z.n=0
  // 화면 밖에서 끝난 것도 지움. 이 묶음은 여러 무리(매장·영화관·마당·거리)가 저마다 다른 시계로 같이 씀: 지금 그리는 무리의 것만 봄.
  // 전에는 다른 무리가 그려질 때마다 제 시계로 재어 '끝났다'며 남의 동작을 지워, 쪼그려 아래 칸을 보던 손님이 8초 가운데 1.6초 만에 벌떡 선 자세로 튀었음(4층 128·10층 64, 12/30)
  {const own=ordered[0]?.f;if(n)for(const a of PLAY6.live)if(!a.play6||a.f===own&&!(time-a.play6.t0<a.play6.T))PLAY6.stop(a)}
  let tris=0,calls=0;const seen=[0,0,0,0,0]
  for(let j=0;j<n;j++){const a=ordered[j],id=model(a)
   if(!batch.freeze){if(!reuse6(a,j,matrices,styles,time)){carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time);keep6(a,j,matrices,styles,time)}}if(!a.wc33&&a.play6&&!batch.freeze)play(a,j,time)
   const px=a.wc33?Infinity:(a.screenHeight||0)/ease;let l=0;a.tier6=l;if(l<2&&M[id].near!==2){want6(id,time);l=2}else if(l<2)M[id].use=time;seen[l]++ // 화면 키만 보고 정함. 오를 때와 내릴 때 문턱이 달라 깜빡이지 않음
   const t=M[id].tiers[l];if(l>2){const F=far6[l];if(t.n<F.H){F.rows[(t.n*F.S+M[id].Q)*4]=j;F.num[M[id].Q]=++t.n;F.tris+=t.tri;if(t.n>F.n)F.n=t.n}}else t.inst.array[t.n++]=j;const o=j*24,s=j*20,g=styles[s+18],prop=floor(g/2)%8,seated=a.play6?max((g%1)*4,a.play6.seat||0):(g%1)*4,tote=floor(g/256)%2,phone=g>=512
   const two6=a.z6||0;const clasp=!a.goal&&!tote&&(a.waitPose6===2||a.waitPose6===3||a.waitPose6===4)&&!a.target;const h=a.hand6||(a.hand6=[0,0,0,0]),ex=a.target?1:0,both=prop===1&&!(seated>.6&&a.state==='eat')
   const P2=!!(a.state==='eat'&&!both),sp=P2&&(prop===6),cp=P2&&prop===5,arms6=clasp&&a.waitPose6===2 // [오른손 쥠, 왼손 쥠, 오른손 비틂, 왼손 비틂] 비틂 + = 오른손 손등 위
   const goal=[tote?1:sp?1:cp?.3:prop===7?.35:two6>.5?.85:both?.3:0,phone?.15:cp?1:sp?.35:prop===7?.85:two6>.5?.85:both?.3:0,
    two6>.5?-.25:both||ex?-1.15:prop===3?-.7:sp?0:cp?.45:arms6?0:clasp||a.state==='cook'?1.2:.12,two6>.5?.25:both||ex?1.15:phone?0:prop===3?.7:cp?0:sp?-.6:arms6?0:clasp||a.state==='cook'?-1.2:-.12]
   if(a.target&&[12,13,20].includes(a.pose)){const hand=a.xs6?(a.xs6>0?1:0):a.pose===20?0:1;goal[hand]=Math.max(goal[hand],.67);goal[hand+2]*=.36}
   if(a.grip7&&time-a.g7<.3)for(let q=0;q<2;q++)if(a.grip7[q]){goal[q]=a.grip7[q];goal[q+2]=0}
   if(a.play6&&a.play6.grip){goal[0]=max(a.play6.grip[0],a.play6.name==='holdHands'?goal[0]:0);goal[1]=max(a.play6.grip[1],a.play6.name==='holdHands'?goal[1]:0);if(a.play6.name!=='holdHands')goal[2]=goal[3]=0}
   if(a.own7)for(let m=0;m<2;m++){const o=a.own7[m];if(o?.k>.2){goal[m]=o.grip;goal[m+2]=0}}if(a.reach6?.k>.2){const r=a.reach6,i=r.side<0?0:1;goal[i]=r.grip;goal[i+2]=0;if(r.other?.k>.2){goal[1-i]=r.other.grip;goal[3-i]=0}}const f=batch.freeze?0:min(1,max(0,time-(a.t6??-9))*9);a.t6=time;a.row6=j;for(let k=0;k<4;k++)h[k]+=(goal[k]-h[k])*f
   per[o]=j;per[o+1]=styles[s+11];per[o+2]=seated;per[o+3]=h[2];per[o+4]=.96+.08*hash(a,31);per[o+5]=.97+.06*hash(a,32);per[o+6]=h[0];per[o+7]=h[1]
   let c=wear(a);if(D.models[id].paint&&a.role==='guest'&&!a.paint6){const f=D.models[id].ref,v=.90+.16*hash(a,6);c=a.wear6=c.slice();for(let i=0;i<3;i++){c[6+i]=f[1][i]*(v+(1-v)*.25*i);c[9+i]=f[2][i]*(.85+.3*hash(a,7))*(f[2][0]>.12?1:HAIR6[floor(hash(a,8)*HAIR6.length)][i])}a.paint6=1}
   // 바깥의 인물이 들어오거나 정렬 순서가 바뀌어도 다른 손님의 옷 색으로 채우지 않는다.
   if(a.ink38)for(let i=0;i<6;i++)c[i]=a.ink38[i]
   for(let q=0;q<4;q++)for(let i=0;i<3;i++)per[o+8+q*4+i]=c[q*3+i];per[o+11]=a.role==='guest'&&!a.fam6&&cfg.guestTint?1:0;per[o+15]=h[3];per[o+23]=a.t7||0}
  for(const id of IDS)M[id].tiers.forEach((t,l)=>{if(t.mesh)t.mesh.visible=t.n>0;if(!t.n)return;tris+=t.n*t.tri;if(l>2)return;t.g.instanceCount=t.n;calls+=t.calls;t.inst.updateRange.count=t.n;t.inst.needsUpdate=true})
  if(!only44)for(const l of [3,4]){const F=far6[l];F.mesh.visible=F.n>0;F.used=max(F.n,1);if(F.n){rows31(F.rowT,F.used);calls+=F.many()?1:F.num.reduce((n,x)=>n+(x>0),0)}}
  for(const Z of play6props){Z.mesh.visible=Z.n>0;Z.mesh.count=Z.n;if(Z.n){Z.mesh.instanceMatrix.needsUpdate=true;calls++;tris+=Z.n*Z.tri}}
  // 세모가 몫을 넘으면 문턱 전체를 천천히 올림(누구를 고를지 순위를 매기지 않음 → 화면을 밀어도 사람이 안 바뀜)
  ease=tris>cfg.budget?min(3,ease*1.04):tris<cfg.budget*.6?max(1,ease/1.01):ease
  {const Z=herd.update(time,a=>!(a.wc33&&a.pram6)&&a.t6===time&&ordered[a.row6]===a?a.row6:-1,matrices,ROW,hand7,batch.freeze);tris+=Z.triangles;calls+=Z.calls}
  if(n&&!batch.freeze)window.Motions30?.settle37?.(batch,ordered,n,time)
  if(n&&!batch.freeze)globalThis.Audit39?.finish?.(ordered,time,matrices,ROW,per,hand7)
  if(!batch.freeze||batch.replay47)globalThis.Wallet38?.paint(T,group,ordered,time,matrices,ROW,per,hand7)
  if(n&&!batch.freeze)globalThis.ANSArm41?.finish(batch,ordered,n)
  if(n&&!batch.freeze){batch.solveCount+=n;rows31(data,n)}else if(n&&batch.replay47){const q=batch.replay47;matrices.set(q.m);per.set(q.p);rows31(data,n)}
  if(n){rows31(perT,n);rows31(ward,n)}
  pc[0]=high;pc[1]=medium;pc[2]=n-high-medium;props.visible=shade6.visible=n>0;props.count=shade6.count=n;if(n){calls++;tris+=n*si.length/3}pm[1].uniforms.block.value=high;pm[2].uniforms.block.value=high+medium
   {const A=rowA.array;let k=0;for(let j=0;j<n;j++)if(held7(styles[j*20+18]))A[k++]=j;pc[0]=k;pc[1]=pc[2]=0 // 든 사람 모두 온 모양 하나로(줄 번호를 그대로 적으므로 묶음 밀기 없음)
  rowA.updateRange.count=k;rowA.needsUpdate=true}
 for(let i=0;i<3;i++){pm[i].visible=pc[i]>0;if(pc[i]){calls++;tris+=pc[i]*pg[i][1]/3}}
  return {near:seen[0]+seen[1],mid:seen[2],far:seen[3]+seen[4],tiers:seen,triangles:tris,calls,fullCost:M[IDS[0]].tiers[1].tri,midCost:M[IDS[0]].tiers[2].tri,farCost:M[IDS[0]].tiers[3].tri}}
 function kill6(){if(window.PETS6&&window.PETS6.list===herd.list)window.PETS6=null;PLAY6.live.clear();if(window.PLAY6===PLAY6)window.PLAY6=null;if(window.STAFF6_CFG===cfg)window.STAFF6_CFG=null/* 옵션 속 함수가 엔진 전체를 붙잡고 있었음 */;old.dispose?.();const X=new Set();group.traverse(m=>{if(m.geometry)X.add(m.geometry);for(const t of [].concat(m.material||[])){X.add(t);for(const k in t.uniforms||{}){const v=t.uniforms[k].value;if(v&&v.isTexture)X.add(v)}}});for(const id in M){const m=M[id];if(m.u?.map?.value)X.add(m.u.map.value);if(m.small)X.add(m.small);delete M[id]}for(const x of X)x.dispose();group.clear()}
 const batch={dispose:kill6,play6:PLAY6,herd,prefetch:ids=>{ids.forEach(i=>M[i]&&want6(i,clock6));return queue6},near:()=>IDS.filter(i=>M[i].base&&M[i].near===2),mesh:group,full:old.full,mid:old.mid,far:old.far,data,styles,matrices,per47:per,replay47:null,pre48(a,time){model(a);const m=a.mat6,j=W-1;if(m&&m.pre48===time&&m.kind===kind6(a))return;now6=clock6=time;carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time);keep6(a,j,matrices,styles,time,true)},solve,update,max:W,cap:W,mode:'normal',freeze:false,solveCount:0,loaded,models:M,props}
 return batch}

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


// 마트 식품 설비(market_food.js)의 상품을 손으로 집는 곳. shelfView 를 감싸 같은 이름의 함수로 답함 — 부르는 쪽은 어느 매대인지 몰라도 됨.
// 설비의 칸 하나 = 상품 하나. 손에 들거나 바구니에 담기면 같은 모양을 사람 장면에 그림(든 것이 있을 때만 그리기 1~2회).
function foodView(view,F,{scene,touch,redraw=()=>{}}){
 if(!F?.layer)return view
 const {sin,cos,hypot}=Math,held=new Map(),slots=new Map(),L=F.layer(scene),leaves=new Set(),gone=new Set()
 function slot(s){// 자리 자료(가구 번호·물건 가운데) → 칸 번호. 이 칸이 이 자리의 상품
  if(slots.has(s))return slots.get(s);const q=F.units.get(s.fixture);let r=null
  if(q){let bd=.02;q.U.slots.forEach((o,i)=>{const p=F.world(q,[o[0],o[1],o[2]]),d=hypot(p[0]+260-s.at[0],p[1]+o[8]/2-s.at[1],p[2]+18-s.at[2]);if(d<bd){bd=d;r={q,i,k:F.nameOf(q,i),h:o[4]?o[9]:o[8],yaw:q.a+o[3],pitch:o[4]}}})}
  slots.set(s,r);return r}
 let px=60
 const own=s=>F.units.has(s.fixture),out={group:view.group,hidden:view.hidden,held:view.held,again:view.again,
  can:s=>own(s)?!!slot(s):view.can(s),
  hide(s){if(!own(s))return view.hide(s);const q=slot(s);if(q&&F.hide(q.q.id,q.i))redraw();if(q)gone.add(q);return !!q},
  show(s){if(!own(s))return view.show(s);const q=slot(s);if(q&&F.show(q.q.id,q.i))redraw();gone.delete(q)},
  move(s,w){if(!own(s))return view.move(s,w);if(w==='hand'){if(out.hide(s)){const q=slot(s);held.set(s,q)}}else{held.delete(s);if(w==='shelf')out.show(s);else out.hide(s)}},
  loose(s,key){if(!own(s))return view.loose(s,key);const h=held.get(s);if(h){held.delete(s);held.set(key,h)}return !!h},
  drop(s){held.has(s)?held.delete(s):view.drop(s)},
  // 직원이 건네는 물건: 모양 이름과 놓인 높이만 주고 열쇠를 받음
  give(key,k,size){held.set(key,{k,h:size[1],yaw:key.yaw,pitch:0})},
  name:(id,i)=>F.nameOf(F.units.get(id),i),
  unlist(key){if(key)held.delete(key)},
  lend(s,key){const h=held.get(key);if(h)held.set(s,h);held.delete(key)}, // 건네받은 것도 매대에서 집은 것처럼 loose() 로 넘어가게
  food(id,i,on){if(on?F.show(id,i):F.hide(id,i))redraw()},
  px(v){px=v},
  update(list){const mine=[],rest=[];for(const v of list){const h=held.get(v[0]);if(!h){rest.push(v);continue}
    // v = [열쇠, 가운데 자리, 물건이 보는 방향]
    const [,p,yaw]=v,a=h.yaw+yaw-(v[0].yaw??0),c=cos(a),s=sin(a),k=cos(h.pitch),t=sin(h.pitch),m=h.h/2;mine.push([h.k,[c,s*t,s*k,p[0]-s*t*m,0,k,-t,p[1]-k*m,-s,c*t,c*k,p[2]-c*t*m]])}
   view.update(rest);for(const d of leaves)mine.push(F.leaf(d.fixture,d.name26));L.draw(mine.concat(out.extra||[]),px)},
  // 유리문·뚜껑: 여닫기(doors.js)가 적는 0~1 을 읽음. 열려 있는 동안만 배경에서 빼고 여기서 그림
  doors(){if(!touch)return;let any=false;for(const d of touch.doors){const q=F.units.get(d.fixture);if(!q)continue;d.name26??=q.doors[0].type==='slide'?(d.side<0?'lid_back':'lid_front'):d.side<0?'door_L':'door_R'
    const v=d.open||0,on=v>.001;q.doors.find(o=>o.name===d.name26).open=v;if(on!==leaves.has(d)){any=F.lift(d.fixture,d.name26,on)||any;on?leaves.add(d):leaves.delete(d)}}if(any)redraw()},
  stats:L.stats,
  dispose(){for(const q of gone)F.show(q.q.id,q.i);held.clear();L.dispose();for(const d of leaves){F.units.get(d.fixture).doors.find(o=>o.name===d.name26).open=0;F.lift(d.fixture,d.name26,false)}view.dispose()}}
 return out}


// 정육·수산에서 직원이 담아 건네주기: 손님이 앞에 서서 가리킴 → 직원이 진열대에서 하나 꺼냄 → 저울 → 종이에 쌈 → 건네줌 → 바구니·카트·손.
// 물건은 things.js 장부로만 옮김('case' 진열대 → 직원 손 → 대 위 → 손님 손 → 바구니). 비면 직원이 밑 냉장고에서 꺼내 채움.
// store6.js 를 고치지 않고 그 앞에서 먼저 답함: serve26(store) 를 ext 로 넘기면 plan·arrive·frame… 이 여기를 거쳐 감.
const SERVE26={on:true,ask:.38,fish:.8,butcher:{deck:1.114,lay:-.27,scale:[.46,-.27,1.25],gate:.93,size:[.215,.058,.16],wrap:'p_wrapM_0'},seaIce:{gate:1.07,size:[.112,.062,.27],wrap:'p_wrapF_0'}}
function serve26(store,{ground=0,on=SERVE26.on}={}){
 if(!on)return store.ext
 const {X,things:T,hands:H}=store,{sin,cos,atan2,hypot,PI,min,max}=Math,G=ground,cfg=SERVE26,scripts=new Map(),hosts=[],stat={served:0,filled:0,late:0};let S=null,f=null,now=0
 const run=(a,g)=>scripts.set(a,{g,at:now}),view=()=>store.view?.give?store.view:null
 const say=(a,k)=>{S.stop(a,k,10);a.hands7=true},done=a=>{a.hands7=false}
 const box=a=>a.basket7||a.cart7||a.park7||null
 const used=(a,s)=>!!a.carry6?.some(q=>q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm'||q.how==='umbrella')||q.strap&&s===q.side)||a.hand7?.side===s
 const hand=(a,side)=>a.hand8&&a.hand8.side===side?a.hand8:a.hand8=H.make(a,side)
 // 진열대 틀: u 옆, y 바닥에서, v 앞(손님 쪽)
 const P=(h,u,y,v)=>[h.at[0]+cos(h.at[2])*u+sin(h.at[2])*v,G+y,h.at[1]-sin(h.at[2])*u+cos(h.at[2])*v]
 const add=(p,q)=>p.map((v,i)=>v+q[i]),flat={dir:[0,-.25,.97],grip:.35}
 const free=h=>!h.cust&&!h.busy&&h.agent&&h.agent.state==='ready'&&hypot(h.agent.x-h.q[0],h.agent.y-h.q[1])<.02&&h.stock.size>1
 function choose(a,ware){let b=null,bd=45;for(const h of hosts)if(h.ware===ware&&free(h)&&!f.nav.near(h.to[0],h.to[1],a,.6)){const d=hypot(h.to[0]-a.x,h.to[1]-a.y);if(d<bd){bd=d;b=h}}return b}
 function start(a,h){a.serve26=h;h.cust=a;S.go(a,'xServe',[...h.to],a.hasBag?21:10);return true}
 function drop(a){const h=a.serve26;if(h?.cust===a&&!h.busy)h.cust=null;a.serve26=null}
 // ───── 직원
 function* sell(h){const c=h.agent,a=h.cust,w=cfg[h.ware],meat=h.ware==='butcher';h.busy=true;say(c,'xServing');c.a=h.q[2];yield .9
  const L=[...h.stock].sort((p,q)=>q[3]-p[3]||0),s=L[~~(S.random()*L.length)],size=[s[4],s[5],s[6]],p=P(h,s[1],s[2]+s[5]/2,s[3]),c1=hand(c,-1),face={front:.36,top:meat?.62:.95}
  const into=add(p,[0,s[5]*.5+.012,0]),lift=P(h,s[1]*.6,w.gate,-.50)
  c1.to(now,.5,{at:lift,...flat,tag:'꺼냄'});yield .52;c1.to(now,.45,{at:into,dir:[0,-.5,.87],grip:.4,tag:'꺼냄'});yield .47
  const g=T.take('case','goods','hand:'+c.id,{size,name:s[7],key:{at:p.slice(),yaw:h.at[2],size}});if(!g){h.busy=false;h.cust=null;a.serve26=null;done(c);return}
  h.stock.delete(s);h.out.push(s);const V=view(),k=V?.name?.(h.unit,s[0]);if(V){V.food(h.unit,s[0],false);V.give(g.key,k,size)}g.seen=!!V
  g.hold={a:c,h:c1,off:[0,size[1]*.5+.012,0]};c1.to(now,.42,{at:P(h,s[1]*.5,w.gate+.04,-.52),dir:[0,-.2,.98],grip:.45,tag:'꺼냄'});yield .44
  const place=function*(u,y,v,t=.5){c1.to(now,t,{at:P(h,u,y+g.size[1]+.012,v),dir:[0,-.35,.94],grip:.45,tag:'올림'});yield t+.02}
  const rest=(u,y,v)=>{g.hold=null;g.pos=P(h,u,y+g.size[1]/2,v);T.move(g,'hand:'+c.id,'belt:serve'+h.unit)},grab=()=>{T.move(g,'belt:serve'+h.unit,'hand:'+c.id);g.hold={a:c,h:c1,off:[0,g.size[1]*.5+.012,0]}}
  let spot
  if(meat){// 저울에 올림 → 종이 위로 옮겨 쌈
   const [su,sv,sy]=w.scale;c1.to(now,.4,{at:P(h,su*.55,1.36,-.56),dir:[0,-.1,.99],grip:.45,tag:'저울'});yield .42;yield* place(su,sy,sv);rest(su,sy,sv);c1.to(now,.3,{at:P(h,su-.05,1.40,sv-.16),...flat});yield 1.0
   T.shift('paper','종이');h.sheet=[-.12,w.deck,w.lay];c1.to(now,.3,{at:P(h,su,sy+g.size[1]+.012,sv),dir:[0,-.35,.94],grip:.45,tag:'저울'});yield .32;grab();yield* place(-.12,w.deck+.004,w.lay,.55);rest(-.12,w.deck+.004,w.lay);spot=[-.12,w.deck,w.lay]
  }else{// 얼음대 뒤 끝에 종이를 받쳐 두 손으로 쌈
   T.shift('paper','종이');h.sheet=[0,.955,-.44];yield* place(0,.96,-.44,.5);rest(0,.96,-.44);spot=[0,.955,-.44]}
  const q=P(h,...spot),W=g.size[0]/2+.05;for(let i=0;i<3;i++){const e=W-(i%2)*.035;c1.to(now,.26,{at:P(h,spot[0]-e,spot[1]+.05+(i===1?.05:0),spot[2]-.02),dir:[.25,-.35,.9],grip:.3,other:{at:P(h,spot[0]+e,spot[1]+.05+(i===1?.05:0),spot[2]-.02),dir:[-.25,-.35,.9],grip:.3},tag:'쌈'});yield .30
   if(i===1){const old=g.key;g.size=w.size.slice();g.key={at:g.pos.slice(),yaw:h.at[2],size:g.size};if(V){V.unlist(old);V.give(g.key,w.wrap,g.size)}g.pos=P(h,spot[0],spot[1]+g.size[1]/2,spot[2]);h.sheet=null;T.shift('종이','싼 종이')}}
  // 건네줌
  const u=-.05,y=meat?w.deck:1.10,v=meat?.03:-.02;c1.to(now,.34,{at:add(g.pos,[0,g.size[1]*.5+.012,0]),dir:[0,-.35,.94],grip:.4,tag:'건넴'});yield .36;grab();yield* place(u,y+.02,v,.6);h.at7=P(h,u,y+.02+g.size[1]/2,v);h.give=g
  let n=0;while(h.give&&n++<60)yield .1;if(h.give){stat.late++;h.give=null}
  c1.to(now,.55);yield .57;done(c);h.busy=false;h.cust=null;stat.served++
  S.stop(c,'ready',10,h.out.length>=3?1.5:4)}
 // 빈 칸 채우기: 허리를 숙여 밑 칸에서 하나 꺼내 놓음
 function* fill(h){const c=h.agent;h.busy=true;say(c,'xServing');const c1=hand(c,-1),V=view()
  while(h.out.length){const s=h.out.shift(),size=[s[4],s[5],s[6]],p=P(h,s[1],s[2]+s[5]/2,s[3]);c1.to(now,.7,{at:P(h,-.12,.46,-.56),dir:[0,-.6,.8],grip:.4,tag:'채움'});yield .75
   const g=T.take('store','goods','hand:'+c.id,{size,name:s[7],key:{at:p.slice(),yaw:h.at[2],size}});if(V)V.give(g.key,V.name(h.unit,s[0]),size);g.seen=!!V;g.hold={a:c,h:c1,off:[0,size[1]*.5+.012,0]}
   c1.to(now,.6,{at:P(h,s[1]*.6,cfg[h.ware].gate+.03,-.52),...flat,tag:'채움'});yield .62;c1.to(now,.45,{at:add(p,[0,size[1]*.5+.012,0]),dir:[0,-.5,.87],grip:.4,tag:'채움'});yield .47
   g.hold=null;g.seen=false;T.put(g,'hand:'+c.id,'case');if(V){V.drop(g.key);V.food(h.unit,s[0],true)}h.stock.add(s);stat.filled++;c1.to(now,.35,{at:P(h,s[1]*.6,cfg[h.ware].gate+.03,-.52),...flat});yield .36;if(h.cust)break}
  c1.to(now,.5);yield .52;done(c);h.busy=false;S.stop(c,'ready',10,4)}
 // ───── 손님
 function* buy(a,h){say(a,'xServe');a.a=h.to[2];const b=box(a),side=!used(a,1)&&b?.kind==='basket'?1:!used(a,-1)?-1:1,h1=hand(a,side);yield .5
  while(h.busy&&h.sheet===undefined)yield .1
  const look=P(h,-.1,h.ware==='butcher'?1.20:1.05,.40);h1.to(now,.55,{at:look,dir:[0,-.2,.98],grip:.2,tag:'가리킴'});yield 1.3;h1.to(now,.5);yield .5
  let n=0;while(!h.give&&n++<200)yield .1;const g=h.give;if(!g){done(a);a.serve26=null;S.decide(a,'look');return}
  const o=[0,g.size[1]*.5+.014,0];h1.to(now,.6,{at:add(h.at7,o),dir:[0,-.3,.95],grip:.45,tag:'받음'});yield .64
  const c=h.agent;T.move(g,'hand:'+c.id,'hand:'+a.id);g.hold={a,h:h1,off:o};h.give=null;yield .15;h1.to(now,.55,{at:H.world(a,[side*.10,1.10,.36]),dir:[0,-.2,.98],grip:.45,tag:'받음'});yield .6
  // 바구니·카트·손: 매대에서 집은 것과 같은 길
  const at=h1.tip(),s={at:add(at,[0,-o[1],0]),yaw:g.key.yaw,size:g.size,g7:g,i:-1,fixture:h.unit};g.hold=null;done(a);a.serve26=null;a.got26=true;view()?.lend(s,g.key)
  X.moved(s,'bag',{id:a.id,side,end:b?'bag':'carry'});if(a.hand7)a.hand8=null;else h1.to(now,.45);S.decide(a,'look')}
 // ───── store6 앞에서 먼저 답함
 const wrap=(k,mine)=>{const old=X[k];X[k]=(...v)=>mine(...v)||old?.(...v)}
 function hook(){
  wrap('plan',(a,why)=>{if(why==='arrive')a.got26=false;if(a.serve26&&!a.serve26.parked26){const h=a.serve26;if(a.park7&&h.cust===a)return start(a,h);drop(a)}
   if(a.role!=='guest'||a.got26||a.s||a.hand7||a.touch7)return false;const b=box(a),t=a.trip,room=t?.room
   if(b&&a.park7)return false
   if(b&&t&&room===X.market&&b.items.length<b.cap&&S.random()<cfg.ask){const h=choose(a,'butcher');if(!h)return false
    if(b.kind!=='cart')return start(a,h);const s=h.park26||(h.park26={x:h.to[0],z:h.to[1],a:h.to[2],size:[.1,.1,.1]});if(!X.fits(a,s)||!s.park7)return false
    a.serve26=h;h.cust=a;S.go(a,'xPark',s.park7);return true}
   if(!b&&t?.buy&&room===hosts.find(h=>h.ware==='seaIce')?.room&&(!used(a,-1)||!used(a,1))&&!a.hasBag&&S.random()<cfg.fish){const h=choose(a,'seaIce');if(h)return start(a,h)}
   return false})
  wrap('arrive',(a,k)=>{if(k!=='xServe')return false;const h=a.serve26;if(!h||!h.agent||h.agent.state!=='ready'||h.busy){drop(a);S.decide(a,'look');return true}h.give=null;run(h.agent,sell(h));run(a,buy(a,h));return true})
  wrap('retry',(a,k)=>{if((k==='xServe'||k==='xPark')&&a.serve26){drop(a);if(k==='xServe'){S.decide(a,'look');return true}}return false})
  wrap('finished',(a,k)=>{if(a.role!=='host'||a.station?.kind!=='serve')return false;const h=a.station;if(h.busy)return true;if(k==='ready'&&!h.cust&&h.out?.length>=3){run(a,fill(h));return true}return false})
  const tick=X.tick;X.tick=t=>{for(const h of hosts){const a=h.cust;if(a&&!h.busy&&(a.serve26!==h||a.f!==f))h.cust=null}tick?.(t)}
  const frame=X.frame;X.frame=t=>{now=t;for(const [a,q] of [...scripts]){let n=0;while(scripts.get(a)===q&&now>=q.at&&n++<20){const r=q.g.next();if(r.done){if(scripts.get(a)===q)scripts.delete(a);break}q.at=max(q.at,now-.05)+(r.value||0)}}
   const V=view();if(V)V.extra=hosts.filter(h=>h.sheet).map(h=>{const [u,y,v]=h.sheet,p=P(h,u,y+.001,v),c=cos(h.at[2]),s=sin(h.at[2]);return ['p_sheet_0',[c,0,s,p[0],0,1,0,p[1],-s,0,c,p[2]]]})
   frame?.(t)}
  const setup=X.setup;X.setup=()=>{setup?.();f=Object.values(S.frames)[0];let n=0;for(const h of f.hosts)if(h.kind==='serve'&&h.pool?.length){h.stock=new Set(h.pool);h.out=[];h.sheet=null;n+=h.pool.length;hosts.push(h)}T.stock('case',n);T.stock('종이',0)}
 }
 hook();X.serveStat=stat
 return s=>{S=s;return store.ext(s)}}


// 2~6층 상품은 매대와 다른 방식으로 묶여 있다. 선반에서 뺀 낱개만 손 장면으로 옮긴다.
// 사람을 켠 층에서만 사용. 원본 위치 배열과 가구 배치는 건드리지 않는다.
function retailView6(T,root,scene,data,redraw,unit){
 const held=new Map(),hidden=new Map(),group=new T.Group()
 group.name='손에 든 상품';scene.add(group)
 const stock=data.floor==='4F'?retailRows6(T,unit.stock4,data):
    data.floor==='5F'||data.floor==='6F'?retailStream6(T,root,data):retailStock6(T,root,data)
 let dirty=false
 function move(s,where){
  if(where==='hand'&&!held.has(s)&&stock.can(s)){
   const piece=stock.take(s)
   if(!piece)return
   piece.mesh.frustumCulled=false
   held.set(s,piece);hidden.set(s,piece);group.add(piece.mesh);dirty=true
  }else if(where!=='hand'){
   // 'bag' = 들고 가 버림: 선반 자리는 직원이 채울 때('shelf')까지 빈 채로 둠
   const p=held.get(s);if(p){group.remove(p.mesh);held.delete(s);dirty=true}
   if(where==='shelf'&&hidden.has(s)){hidden.get(s).restore();hidden.delete(s);dirty=true}
  }
 }
 // 손에 든 것을 계산할 물건으로 넘김(열쇠가 바뀜). 계산대·봉투까지 같은 모양을 그림
 function loose(s,key){const p=held.get(s);if(!p)return false;held.delete(s);held.set(key,p);return true}
 function drop(key){const p=held.get(key);if(p){group.remove(p.mesh);held.delete(key)}}
 function update(list){
  for(const q of held.values())q.mesh.visible=false
  for(const [s,p,yaw] of list){
   const q=held.get(s);if(!q)continue
   q.mesh.visible=true
   q.mesh.position.set(...p);q.mesh.rotation.y=yaw-s.yaw
  }
  if(dirty){dirty=false;redraw()}
 }
 function dispose(){
  for(const p of held.values())group.remove(p.mesh)
  held.clear();for(const p of hidden.values())p.restore()
  hidden.clear()
  scene.remove(group);stock.dispose()
 }
 return {held,hidden,group,move,loose,drop,unlist:drop,dispose,update,again:()=>stock.sync?.(),can:s=>!s.lift||stock.can(s)}
}
function retailStock6(T,root,data){
 let mesh
 root.traverse(m=>{if(m.isMesh&&/individual merchandise/.test(m.name))mesh=m})
 if(!mesh||!data.shapes)throw Error('층의 상품 모형을 찾지 못했습니다 '+data.floor)
 const src=mesh.geometry,mat=mesh.material,old=mat.onBeforeCompile,prior=mat.customProgramCacheKey
 const mask=new T.BufferAttribute(new Uint8Array(src.attributes.position.count),1)
 src.setAttribute('inHand26',mask)
 mat.onBeforeCompile=function(sh,r){
  old.call(this,sh,r)
  sh.vertexShader='attribute float inHand26;\n'+sh.vertexShader.replace('void main(){','void main(){if(inHand26>.5){gl_Position=vec4(2.,2.,2.,1.);return;}')
 }
 mat.customProgramCacheKey=()=>prior.call(mat)+'_retail26';mat.needsUpdate=true
 const can=s=>data.ref[s.i]>=0
 function take(s){
  if(!can(s))return
  const text=atob(data.shapes[data.ref[s.i]]),hit=new Map(),idx=[]
  let v=0,k=0
  while(k<text.length){
   let code=0,shift=0,b
   do{b=text.charCodeAt(k++);code|=(b&127)<<shift;shift+=7}while(b&128)
   v+=(code>>>1)^-(code&1)
   if(!hit.has(v))hit.set(v,hit.size)
   idx.push(hit.get(v))
  }
  const geom=new T.BufferGeometry()
  for(const name of ['position','uv','paint2','from26','to26']){
   const a=src.attributes[name];if(!a)continue
   const w=a.itemSize,buf=new Float32Array(w*hit.size)
   if(name!=='from26'&&name!=='to26')for(const [j,i] of hit)for(let c=0;c<w;c++){
     const delta=name==='position'?[260,data.ground,18][c]-s.at[c]:0
     buf[i*w+c]=a.array[j*w+c]+delta
   }
   geom.setAttribute(name,new T.BufferAttribute(buf,w))
  }
  geom.setIndex(idx)
  const hide=b=>{for(const j of hit.keys())mask.array[j]=b;mask.needsUpdate=true}
  hide(1)
  return {mesh:new T.Mesh(geom,mat),restore:()=>hide(0)}
 }
 return {can,take,dispose(){mat.onBeforeCompile=old;mat.customProgramCacheKey=prior;mat.needsUpdate=true;src.deleteAttribute('inHand26')}}
}


// 4층. 한 상품이 여러 인스턴스(몸체, 끈, 장식 등)를 가진다.
// 기본 단계의 행과 같은 행을 다른 단계에서도 찾아 원본을 보존한 채 목록을 다시 건넨다.
function retailRows6(T,store,data){
 const active=new Map(),base=new Map()
 function select(s){
  const [r,z,rows]=data.rows4[s.i],zone=store.racks[r].zones[z]
  const chosen=[]
  for(const [extra,g,i] of rows){
   const group=extra?zone.extras:zone.fine,source=base.get(group[0])||group[0].parts
   const a=source[g]
   if(!a||!Number.isFinite(a[i]))throw Error('4층 상품 행 '+s.i)
   const same=(b,k)=>a[i]===b[k]&&a[i+1]===b[k+1]&&a[i+2]===b[k+2]&&a[i+4]===b[k+4]&&a[i+5]===b[k+5]&&a[i+6]===b[k+6]&&a[i+15]===b[k+15]
   const matches=[]
   for(const block of group){
    const parts=base.get(block)||block.parts
    for(let h=0;h<parts.length;h++)if(parts[h])for(let k=0;k<parts[h].length;k+=28)if(same(parts[h],k))matches.push([block,h,k])
   }
   chosen.push({a:a.slice(i,i+28),matches})
  }
  return chosen
 }
 function rebuild(){
  for(const [b,parts] of base)b.parts=parts
  base.clear()
  for(const p of active.values())for(const {matches} of p.rows)for(const [block,h,k] of matches){
   if(!base.has(block)){base.set(block,block.parts);block.parts=block.parts.slice()}
   if(block.parts[h]===base.get(block)[h])block.parts[h]=block.parts[h].slice()
   block.parts[h].fill(0,k+4,k+7)
  }
 }
 function draw(p){
  // 같은 화면에서 이미 준비한 형태와 재질을 그대로 쓴다.
  for(const row of p.rows){
   if(row.mesh||row.a[15]===18)continue
   const h=row.matches.find(([,g])=>store.meshes[g]?.geometry.attributes.position)
   if(!h)continue
   const b=store.meshes[h[1]],g=new T.InstancedBufferGeometry(),a=row.a.slice()
   g.setIndex(b.geometry.index)
   for(const k of ['position','normal'])g.setAttribute(k,b.geometry.attributes[k])
   a[0]+=260-p.s.at[0];a[1]+=data.ground-p.s.at[1];a[2]+=18-p.s.at[2]
   const buf=new T.InstancedInterleavedBuffer(a,28,1)
   ;['loc','extent','axes','base26','trim26','uv26','lots'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(buf,4,i*4)))
   g.instanceCount=1
   const m=row.mesh=new T.Mesh(g,b.material);m.frustumCulled=false;p.mesh.add(m)
  }
 }
 function take(s){
  const p={s,mesh:new T.Group(),rows:select(s)}
  p.restore=()=>{active.delete(s);rebuild();for(const m of p.mesh.children)m.geometry.dispose()}
  active.set(s,p);rebuild();draw(p);return p
 }
 return {can:s=>!!data.rows4[s.i],take,sync(){for(const p of active.values())draw(p)},dispose(){active.clear();rebuild()}}
}

// 5·6층. 화면 바깥으로 나간 가구는 GPU 목록에서 빠진다. 목록이 갱신될 때만
// 다시 찾는다. 선반 원본의 꼭짓점은 못 움직이게 두고 해당 세모 번호만 일시적으로 접는다.
function retailStream6(T,root,data){
 let mesh
 root.traverse(m=>{if(m.isMesh&&/^(5F · individual merchandise|6F · stock · local section)/.test(m.name))mesh=m})
 if(!mesh)throw Error(data.floor+' 상품 그리기 묶음 없음')
 let last,version=-1,count=0,boxes=[]
 const active=new Map()
 function collect(piece){
  const g=mesh.geometry,idx=g.index,I=idx.array,p=g.attributes.position,B=p.data,A=B.array,n=B.stride
  const s=piece.s,c=Math.cos(s.yaw),t=Math.sin(s.yaw),x=s.at[0]-260,y=s.at[1]-data.ground,z=s.at[2]-18
  const [w,h,d]=s.size.map(v=>v*.5+.003)
  const radius=Math.hypot(w,h,d),ok=v=>{
   const i=v*n,dx=A[i]-x,dz=A[i+2]-z
   return Math.abs(A[i+1]-y)<h&&Math.abs(c*dx-t*dz)<w&&Math.abs(t*dx+c*dz)<d
  }
  let start=-1,end=-1,from=-1,to=-1
  const best=()=>{if(to-from>end-start){start=from;end=to}from=to=-1}
  for(const b of boxes){
   if(x+radius<b[2]||x-radius>b[3]||y+radius<b[4]||y-radius>b[5]||z+radius<b[6]||z-radius>b[7])continue
   for(let i=b[0];i<b[1];i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2])){
    if(i!==to)best()
    if(from<0)from=i
    to=i+3
   }
  }
  best()
  if(start<0||end-start<6)return
  const save=I.slice(start,end)
  if(!piece.mesh){
   const verts=new Map(),geo=new T.BufferGeometry(),local=[]
   for(const i of save){if(!verts.has(i))verts.set(i,verts.size);local.push(verts.get(i))}
   const copy=new Float32Array(n*verts.size)
   for(const [i,j] of verts){
    copy.set(A.subarray(i*n,i*n+n),j*n)
    copy[j*n]-=x;copy[j*n+1]-=y;copy[j*n+2]-=z
   }
   const attr=new T.InterleavedBuffer(copy,n)
   for(const [key,a] of Object.entries(g.attributes))geo.setAttribute(key,new T.InterleavedBufferAttribute(attr,a.itemSize,a.offset,a.normalized))
   geo.setIndex(local)
   piece.mesh=new T.Mesh(geo,mesh.material);piece.mesh.frustumCulled=false
   piece.node.add(piece.mesh)
  }
  piece.save={start,save,idx}
  I.fill(I[start],start,end);upload(idx)
 }
 function upload(idx){
  idx.updateRange.offset=0;idx.updateRange.count=count;idx.needsUpdate=true;version=idx.version
 }
 function sync(){
  if(!active.size)return
  const geo=mesh.geometry,idx=geo.index
  if(!idx||!mesh.visible||!geo.drawRange.count)return
  if(idx!==last||idx.version!==version||count!==geo.drawRange.count){
   last=idx;version=idx.version;count=geo.drawRange.count;boxes=[]
   for(const p of active.values())p.save=null
   const v=geo.attributes.position.data,a=v.array,n=v.stride
   for(let i=0;i<count;i+=768){
    const end=Math.min(count,i+768)
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
    for(let j=i;j<end;j++){
     const l=idx.array[j]*n
     x=Math.min(x,a[l]);X=Math.max(X,a[l]);y=Math.min(y,a[l+1]);Y=Math.max(Y,a[l+1]);z=Math.min(z,a[l+2]);Z=Math.max(Z,a[l+2])
    }
    boxes.push([i,end,x,X,y,Y,z,Z])
   }
  }
  for(const p of active.values())if(!p.save)collect(p)
 }
 function take(s){
  const node=new T.Group(),piece={node,s}
  active.set(s,piece);sync()
  return {mesh:node,restore(){
   const q=piece.save
   if(q&&q.idx===mesh.geometry.index&&q.idx.version===version){q.idx.array.set(q.save,q.start);upload(q.idx)}
   piece.mesh?.geometry.dispose();active.delete(s)
   if(!active.size){last=null;boxes=[]}
  }}
 }
 return {can:()=>true,take,sync,dispose(){active.clear();boxes=[]}}
}

// 물건 장부: 움직이는 물건 하나하나가 지금 어디 있나. 옮기는 길은 move 하나뿐이고, 있던 곳이 다르면 거절.
// 곳 = 'shelf' 'store' 는 수로만 세고(수만 개), 나머지는 물건마다 적음: 'hand:사람' 'cart:번호' 'belt:계산대' 'bag:사람' 'stand:보관대' 'bin:통' 'out'(건물 밖) …
function createThings(){
 const items=new Map(),bulk={};let next=1,bad=0,total=0;const log=[]
 const kind=w=>w.split(':')[0]
 return {items,bulk,log,
  // 처음 있던 것(카트·장바구니·선반의 상품 수)
  seed(kindName,where,data={}){const o={id:next++,kind:kindName,where,...data};items.set(o.id,o);total++;return o},
  stock(where,n){bulk[where]=(bulk[where]||0)+n;total+=n},
  // 수로 세던 곳에서 하나 꺼내 물건으로 만듦(선반 → 손)
  take(from,kindName,where,data={}){if(!(bulk[from]>0)){bad++;log.push('없는 곳에서 꺼냄 '+from);return null}bulk[from]--;const o={id:next++,kind:kindName,where,...data};items.set(o.id,o);return o},
  move(o,from,to){if(!items.has(o.id)||o.where!==from){bad++;log.push(`${o.kind}#${o.id} ${o.where} ≠ ${from} → ${to}`);if(log.length>40)log.shift();return false}o.where=to;return true},
  // 물건을 다시 수로 셈(선반에 되돌림·건물 밖으로)
  put(o,from,to){if(!this.move(o,from,to))return false;items.delete(o.id);bulk[to]=(bulk[to]||0)+1;return true},
  shift(from,to,n=1){if(!(bulk[from]>=n)){bad++;log.push('모자람 '+from);return false}bulk[from]-=n;bulk[to]=(bulk[to]||0)+n;return true},
  at(where){const L=[];for(const o of items.values())if(o.where===where)L.push(o);return L},
  audit(){let n=items.size;const by={};for(const k in bulk){n+=bulk[k];by[k]=(by[k]||0)+bulk[k]}for(const o of items.values()){const k=kind(o.where);by[k]=(by[k]||0)+1}return {ok:n===total&&!bad,total,now:n,bad,by}}}
}


// 움직이는 것 그리기: 카트·장바구니·봉투·문짝… 을 드는 물건(props6)과 같은 한 묶음에 얹음 → 그리기 횟수가 늘지 않음.
// 물건 하나 = {kind, x,y,z, yaw, pitch, roll(바퀴 각), size[3](늘림), tint, show}. 자리는 부르는 쪽이 바꾸고 여기는 보이는 것만 골라 넘김.
function createMoving(){
 const all=new Set(),out=[],{sin,cos}=Math
 function add(kind,o={}){const q={kind,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,size:null,tint:null,show:true,r:.75,M:new Float32Array(12),...o};all.add(q);return q}
 function matrix(q){// 3×4 줄 우선: 도는 차례 = 앞뒤 기울기 → 좌우 돌기
  const c=cos(q.yaw),s=sin(q.yaw),p=cos(q.pitch),t=sin(q.pitch),[a,b,d]=q.size||[1,1,1],M=q.M
  M[0]=c*a;M[1]=s*t*b;M[2]=s*p*d;M[3]=q.x;M[4]=0;M[5]=p*b;M[6]=-t*d;M[7]=q.y;M[8]=-s*a;M[9]=c*t*b;M[10]=c*p*d;M[11]=q.z;return M}
 // see(x,y,z,r) = 화면에 보이나
 function list(see){out.length=0;for(const q of all){if(!q.show||see&&!see(q.x,q.y+.4,q.z,q.r))continue;if(!q.free)matrix(q);out.push(q)}return out}
 return {all,add,drop:q=>all.delete(q),list,matrix}
}
// 놓인 물건 틀에서 한 점의 세상 자리
function spotOf(q,x,y,z){const c=Math.cos(q.yaw),s=Math.sin(q.yaw);return [q.x+c*x+s*z,q.y+y,q.z-s*x+c*z]}


// 손 하나하나 시키기: hand.to(...) 로 "이 점에 손끝을 대라"고 하면 지금 자세에서 부드럽게 옮겨 감. 결과는 rig.js 가 읽는 a.reach6 (touch.js 와 같은 꼴).
// 어깨 기준으로 섞으므로 두 끝이 닿으면 가는 길도 닿음. 점은 세상 좌표(m)로 들고 있어 몸이 조금 돌아도 손끝은 그 점에 붙어 있음. 서 있는 동안만 씀.
function createHands(ground=0){
 const K=reachKit(),{min,max}=Math,mj=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u),lp=(a,b,t)=>a+(b-a)*t
 const N={drop:0,pitch:0,yaw:0},stat={n:0,miss:0,worst:0,far:{}}
 const mixB=(p,q,u)=>({drop:lp(p.drop,q.drop,u),pitch:lp(p.pitch,q.pitch,u),yaw:lp(p.yaw,q.yaw,u)})
 const local=(a,p)=>K.toLocal([p[0],p[1]-ground,p[2]],a.rx,a.ry,a.ra,a.stature),world=(a,p)=>{const q=K.toWorld(p,a.rx,a.ry,a.ra,a.stature);q[1]+=ground;return q}
 const rest=(s,W)=>({p:[s*.225*W,.72,.13],d:K.unit([0,-.96,.28]),g:0})
 function make(a,side=-1,from=null){ // from = 이미 손을 들고 있을 때 그 자세 {p,d,g}(사람 기준)
  const W=a.build,H=a.stature,S=side,h0=rest(S,W),o0=rest(-S,W)
  const one=(b,m,s)=>({at:m.at||null,rel:K.sub(m.p,K.socketAt(b,s,W)),d:m.d,g:m.g}),relOf=(m,b,s)=>m.at?K.sub(local(a,m.at),K.socketAt(b,s,W)):m.rel
  let B={b:N,m:one(N,from||h0,S),o:one(N,o0,-S),k:from?1:0,ok:0},A=B,t0=0,t1=0,look=null;const out={},V={side:S,to,sample,out,miss:0,tip:(pin=0)=>out.tip&&world(a,K.add(out.tip,out.dir,-pin/H)),done:t=>t>=t1,get end(){return t1},get k(){return B.k||out.k}}
  function now(t){const u=t>=t1?1:mj((t-t0)/(t1-t0)),fast=min(1,u*2.4)
   const x=(p,q,s)=>({rel:u>=1?relOf(q,B.b,s):K.swing(relOf(p,A.b,s),relOf(q,B.b,s),u),d:u>=1?q.d:K.unit(K.mix(p.d,q.d,u)),g:lp(p.g,q.g,u)})
   return {b:u>=1?B.b:mixB(A.b,B.b,u),m:x(A.m,B.m,S),o:x(A.o,B.o,-S),k:B.k>A.k?lp(A.k,B.k,fast):lp(A.k,B.k,max(0,u*2.4-1.4)),ok:B.ok>A.ok?lp(A.ok,B.ok,fast):lp(A.ok,B.ok,max(0,u*2.4-1.4))}}
  /* t 지금, dur 걸릴 초. at = 큰손 손끝 자리(없으면 내림), dir = 손 방향(사람 기준), grip 0~1, other = 다른 손 {at,dir,grip}, front/top = 앞 집기 */
  function to(t,dur,{at=null,dir=null,grip=0,other=null,look:lk=null,front=null,top=9,tag='',pin=0}={}){ // pin = 손잡이가 손끝에서 이만큼(m) 안쪽에 걸림: at 은 그때 손잡이 자리
   const f=now(t),want=dir&&K.unit(dir),oat=other?.at||null;let b=N,m=h0,o=o0,cut=0
   if(at||oat){
    let p=at?local(a,at):null,q=oat?local(a,oat):null,F=front==null?null:front/H,r,p0=p
    for(let i=0;i<(pin?2:1);i++){if(pin&&p)p=K.add(p0,i?r.dir:want||[0,-.4,.9],pin/H);r=K.solve({tip:p||q,hand:p?S:-S,front:F,top:top/H,want:p?want:other.dir&&K.unit(other.dir),W,two:p&&q?q:null,stiff:p&&p[1]>.62?5:1})}if(pin&&p){p=K.add(p0,r.dir,pin/H);at=world(a,p)}b={drop:r.drop,pitch:r.pitch,yaw:r.yaw}
    if(p){const v=K.pose(b,S,p,r.dir,W);m={p,at,d:v.dir,g:grip};cut=max(cut,K.len(K.sub(v.tip,p)))}
    if(q){const v=K.pose(b,-S,q,p?other.dir?K.unit(other.dir):K.unit([-r.dir[0],r.dir[1],r.dir[2]]):r.dir,W);o={p:q,at:oat,d:v.dir,g:other.grip??0};cut=max(cut,K.len(K.sub(v.tip,q)))}
    stat.n++;if(cut*H>.02){stat.miss++;stat.worst=max(stat.worst,cut*H);const L=stat.far[tag]||(stat.far[tag]=[0,0]);L[0]++;L[1]=max(L[1],+(cut*H).toFixed(3))}
   }
   A={b:f.b,m:{rel:f.m.rel,d:f.m.d,g:f.m.g},o:{rel:f.o.rel,d:f.o.d,g:f.o.g},k:f.k,ok:f.ok};B={b,m:one(b,m,S),o:one(b,o,-S),k:at||oat?1:0,ok:oat?1:0};t0=t;t1=t+dur;look=lk;V.miss=cut*H;return V}
  function sample(t){const q=now(t),R=K.pose(q.b,S,K.add(K.socketAt(q.b,S,W),q.m.rel),q.m.d,W)
   out.phase='hand';out.k=q.k;out.grip=q.m.g;out.side=S;out.drop=q.b.drop;out.pitch=q.b.pitch;out.yaw=q.b.yaw;out.back=K.hipAt(q.b)[2];out.tip=R.tip;out.dir=R.dir;out.wrist=R.wrist;out.elbow=R.elbow
   const v=K.pose(q.b,-S,K.add(K.socketAt(q.b,-S,W),q.o.rel),q.o.d,W),o=out.other||(out.other={});o.k=q.ok;o.tip=v.tip;o.dir=v.dir;o.wrist=v.wrist;o.elbow=v.elbow;o.grip=q.o.g;out.look=look;return out}
  return V}
 return {make,stat,K,local,world}
}
// 위에서·옆에서 쥐는 자리(물건 가운데에서 손끝까지, 세상 좌표). s 손, ra 사람 방향
function holdOf(size,s,ra){
 const [w,h]=size,c=Math.cos(ra),n=Math.sin(ra),R=(x,y,z)=>[x*c+z*n,y,z*c-x*n]
 return w>.12?{off:R(0,h*.5+.012,-.01),dir:[-s*.06,-.62,.78],grip:.35}:{off:R(s*(w*.5+.011),Math.min(.05,h*.12),.012),dir:[-s*.42,-.18,.9],grip:Math.min(.9,Math.max(.3,1.1-w*7))}
}
// 걸으면서도 쥐고 있는 것: 카트 손잡이(두 손) · 손에 든 물건 하나. props6 의 hold6 뒤에 덮어 씀
const PUSH7={back:.815,rail:.465} // 카트 가운데 ↔ 사람, 카트 가운데 ↔ 손잡이
function grasp7(a,t){
 const L=a.hold6||(a.hold6=[null,null]),O=a.own7||(a.own7=[null,null]),H=a.stature
 const set=(m,wrist,dir,grip)=>{const h=L[m]=O[m]||(O[m]={k:a.hand7?1:0,t});h.k=Math.min(1,h.k+Math.max(0,t-h.t)*3.4);h.t=t;h.wrist=wrist;h.dir=dir;h.grip=grip}
 if(a.cart7){const k=a.cart7,q=k.obj,y=(k.high??.975)/H,w=k.wide??.178,b=k.rail??PUSH7.rail,cs=Math.cos(q.yaw),sn=Math.sin(q.yaw),ca=Math.cos(a.ra),sa=Math.sin(a.ra) // 그려진 손잡이의 진짜 자리(몸이 덜 돌았어도 손은 손잡이에)
  for(let m=0;m<2;m++){const s=m?1:-1,u=q.x+cs*s*w-sn*b-a.rx,v=q.z-sn*s*w-cs*b-a.ry,x=(ca*u-sa*v)/H,z=(sa*u+ca*v)/H,d=[-s*.10,-.30,.95],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;set(m,[x-d[0]*.088,y+.022-d[1]*.088,z-d[2]*.088],d,.85)}}
 else if(a.hand7){const q=a.hand7,s=q.side,d=[-s*.42,.14,.9],l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;const tip=[s*.05,1.13-q.size[1]*.2/H,.39];set(s>0?1:0,tip.map((v,i)=>v-d[i]*.137),d,q.grip)}
}


// 지하 1층에서 사람과 물건이 주고받는 일: 장바구니·카트에 담기 → 줄 → 계산대(올리고·찍고·담고·카드·봉투) → 바구니·카트 돌려놓기, 계산대 여닫기.
// 움직임(길·줄)은 sim.js 가 하고, 여기는 sim 이 물어보는 곳(X.plan·arrive·finished·retry·sale…)에서 답함. 물건은 things.js 장부로만 옮김.
// 한 사람의 일은 차례대로 적은 대본(function*)이고, yield 초 만큼 기다림. 손은 hands.js.
const STORE6={pull:2.2,open:[4,11],each:.42,cart:.5,buy:.8,pitch:.30,nest:.062,L:PUSH7.back,cartSpeed:.92,
 bag:{'CAVELIAN(와인)':'A06_wine','보드레(과자)':'A02_paper_small','다온(차·건강식품)':'A02_paper_small','CRÉMOLLE(디저트)':'A02_paper_small'},
 low:{A03_grocery:.384,A06_wine:.437,A02_paper_small:.311}}
function createStore6(F,{ground=0,moving=createMoving(),floor='B1'}={}){
 const {sin,cos,PI,min,max,abs,hypot,atan2,ceil,round,floor:fl}=Math,G=ground,H=createHands(G),T=createThings(),names=F.roomNames||[]
 let S=null,f=null,view=null,now=0,cart=null,mach=null,door=null;const scripts=new Map(),lanes=[],stands=[],towers=[],X={},active7=new Set(),cfg=STORE6
 const isMarket=r=>/마켓/.test(names[r]||'')
 // ───── 대본 돌리기
 function run(a,g){stopRun(a);scripts.set(a,{g,at:now})}
 function stopRun(a){scripts.delete(a)}
 function step(a){const q=scripts.get(a);let n=0;while(q&&scripts.get(a)===q&&now>=q.at&&n++<20){const r=q.g.next();if(scripts.get(a)!==q)return;if(r.done){scripts.delete(a);return}q.at=r.value==null?Infinity:max(q.at,now-.05)+r.value}}
 const wake=a=>{const q=scripts.get(a);if(q)q.at=now}
 const say=(a,k,pose=10)=>{S.stop(a,k,pose);a.hands7=true}
 function hand(a,side=-1){if(a.hand8&&a.hand8.side!==side&&a.hand8.out.k>.02)return a.hand8;if(!a.hand8||a.hand8.side!==side)a.hand8=H.make(a,side);return a.hand8}
 const rand=(a,b)=>a+(b-a)*S.random()
 // ───── 계산대 틀: u 옆(+ 나가는 쪽), f 앞(+ 손님 쪽), h 상판에서 위로
 const P=(s,u,v,h)=>{const [x,z,,,a]=s.counter;u+=s.mid7||0;return [x+sin(a)*v+cos(a)*u,G+s.top+h,z+cos(a)*v-sin(a)*u]} // mid7 = 두 사람이 마주 선 자리(모니터 옆 빈 곳)가 가운데에서 얼마나 옆인가
 // ───── 줄: 카트를 밀고 온 사람은 자리를 더 차지함. 줄은 바닥에 그린 줄 자리를 따라가고 뒤로 조금 더 이어짐
 function layLane(s){const q=s.queue,n=f.nav,L=[q[0].slice(0,2),...q.slice(1).map(p=>p.slice(0,2))],e=L.at(-1),p=L.at(-2),d=hypot(e[0]-p[0],e[1]-p[1]),v=[(e[0]-p[0])/d,(e[1]-p[1])/d]
  for(let k=.2;k<=1.4;k+=.2){const o=[e[0]+v[0]*k,e[1]+v[1]*k];if(!n.free(o[0],o[1],.29)||n.nearest(o[0],o[1],1.25)<0)break;if(k>1.39||k>=.99)L[q.length]=o}
  const cum=[0];for(let i=1;i<L.length;i++)cum.push(cum[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]))
  const a=s.counter[4],side=(L[1][0]-L[0][0])*cos(a)-(L[1][1]-L[0][1])*sin(a)>0?-1:1 // 줄이 온 쪽의 반대가 나가는 쪽
  s.lane7={L,cum,len:cum.at(-1),out:[cos(a)*side,-sin(a)*side],side,memo:new Map(),first:cum[1]}}
 function along(s,D,cartGoal,face){const l=s.lane7,d=cartGoal?D-cfg.L:D,k=round(d*40)*4+(cartGoal?1:0)+(face?2:0);let m=l.memo.get(k);if(m)return m
  let x,z,yaw;if(d<=0){x=l.L[0][0]-l.out[0]*d;z=l.L[0][1]-l.out[1]*d;yaw=atan2(l.out[0],l.out[1])}
  else{let i=1;while(i<l.cum.length-1&&l.cum[i]<d)i++;const u=min(1,(d-l.cum[i-1])/(l.cum[i]-l.cum[i-1])),A=l.L[i-1],B=l.L[i];x=A[0]+(B[0]-A[0])*u;z=A[1]+(B[1]-A[1])*u;yaw=atan2(A[0]-B[0],A[1]-B[1])}
  if(d===0&&!cartGoal)yaw=s.queue[0][2]
  l.memo.set(k,m=[x,z,yaw,-1]);return m}
 function depth(s,i,a){let D=0;for(let j=1;j<=i;j++){const w=j<i?s.fifo[j]:a;D+=j===1?max(s.lane7.first,w?.cart7?1.7:0):w?.cart7?1.68:.79}return D}
 X.place=(s,i,a)=>{if(!s.lane7)return null;if(i<0)i=s.fifo.length;return along(s,depth(s,i,a),!!a.cart7)}
 X.full=(s,a)=>{if(!s.lane7)return s.fifo.length+s.approach>=s.queue.length;if(s.shut)return true;let D=depth(s,s.fifo.length,a);if(s.fifo.length+s.approach===0)return false;D+=s.approach*(a.cart7?1.7:1.1);return D>s.lane7.len+.02}
 // ───── 담기
 const box=a=>a.cart7||a.park7||a.basket7||null
 X.fits=(a,s)=>{if(a.role!=='guest')return true;const b=box(a);if(b)return b.items.length<b.cap&&max(s.size[0],s.size[2])<.24&&s.size[1]<.30&&(b.kind!=='cart'||!!cart.parkFor(s));return true}
 // 무엇을 하러 집나: 담기 / 손에 들고 감 / 보고 놓기
 X.want=(a,s)=>{if(a.role!=='guest')return 'feel';const b=box(a);if(b)return b.items.length<b.cap&&S.random()<cfg.buy?'bag':'back'
  if(a.trip?.buy&&!a.hand7&&itemized(a.trip.room)&&(a.trip.left<=0||S.random()<(F.retail?.85:.6))&&oneHand(s,a))return 'carry';return a.carry6?.some(q=>q.how==='hand'&&q.side<0)?'back':null}
 const tiny=s=>F.retail&&Math.max(...s.size)<.07 // 손에 들어도 안 보이는 단추·꼬리표 조각은 안 삼
 const oneHand=(s,a)=>s.lift&&!tiny(s)&&s.size[0]<=.12&&s.size[1]<=(F.retail?.27:.34)&&!gripOf(s.size.map(v=>v/a.stature),1).two&&freeSide(a)
 const sideTaken=(a,s)=>!!a.carry6?.some(q=>q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm'||q.how==='umbrella')||q.strap&&s===q.side)||!!a.hand7&&a.hand7.side===s
 const freeSide=a=>!sideTaken(a,-1)?-1:!sideTaken(a,1)?1:0,cartable=a=>!a.hand7&&!a.carry6?.some(q=>q.how==='cup'||q.how==='forearm'||q.how==='umbrella')&&!((a.carry6||[]).filter(q=>q.how==='hand').length>1),empty=a=>!sideTaken(a,-1)&&!sideTaken(a,1)
 X.pick=(a,s)=>{const b=box(a);if(b&&b.kind==='cart'){const c=b,p=cart.slot(c,c.items.length);return {bag:false,one:false,into:spotOf(c.obj,p[0]*.6,.93,p[2]+.02)}}return b?{bag:true}:null}
 // 바구니(밑이 좁아 안쪽 0.34×0.22)에서는 옆면 밖으로 안 나오게, 이미 담긴 것 위에 얹힘: 네 귀퉁이 가운데 가장 낮은 곳
 const foot=g=>g.spin?[g.size[2]/2,g.size[0]/2]:[g.size[0]/2,g.size[2]/2]
 const lay=(b,g)=>{const [w,h,d]=g.size;g.spin=b.kind==='cart'||max(w,d)<.13?S.random()<.5?0:PI/2:w>=d?0:PI/2;if(b.kind==='cart')return cart.slot(b,b.items.length,g.size)
  const [u,v]=foot(g),X=max(0,.168-u),Z=max(0,.108-v);let best=null;for(let c=0;c<4;c++){const x=(c%2?1:-1)*min(.098,X),z=(c<2?1:-1)*min(.062,Z);let y=-.372;for(const o of b.items){const [p,q]=foot(o);if(abs(o.slot[0]-x)<u+p-.012&&abs(o.slot[2]-z)<v+q-.012)y=max(y,o.slot[1]+o.size[1]/2)}if(!best||y<best[1]-.001)best=[x,y,z]}
  return [best[0],best[1]+h/2,best[2]]}
 // touch.js 가 물건의 주인이 바뀔 때마다 부름(그림 쪽 view.move 보다 먼저)
 X.moved=(s,where,q)=>{const a=q&&S.roster[q.id-1]
  if(where==='hand'){s.g7=T.take('shelf','goods','hand:'+q.id,{size:s.size,name:s.name,spot:s.i,key:{at:s.at.slice(),yaw:s.yaw,size:s.size}})}
  else if(where==='shelf'&&q){if(s.g7)T.put(s.g7,'hand:'+q.id,'shelf');s.g7=null}
  else if(where==='shelf')T.shift('store','shelf')
  else if(where==='bag'){const g=s.g7,b=a&&box(a);s.g7=null;if(!g)return
   if(b){T.move(g,'hand:'+a.id,b.where);g.seen=view?view.loose(s,g.key):true;const r=a.reach6;g.fly={t:now,from:r?.item?.slice()||s.at.slice(),yaw:r?.itemYaw??s.yaw};g.slot=lay(b,g);b.items.push(g)}
   else if(a&&q.end==='carry'){g.seen=view?view.loose(s,g.key):true;a.hand7={g,side:q.side,size:g.size,grip:min(.95,max(.3,1.12-g.size[0]*7))};a.own7=null}
   else T.move(g,'hand:'+q.id,'bag:'+q.id)}}
 // ───── 무엇을 살까
 const itemized=r=>S.touch&&X.rooms7?.has(names[r])
 X.mayBuy=(a,t)=>!itemized(t.room)||!!a.hand7
 X.shop=a=>{// 매장 하나를 고름(sim 의 고르기와 같은 비율)
  if(a.hasBag&&!freeSide(a))return false
  const wt=q=>Math.sqrt(q.n)*(isMarket(q.room)?cfg.pull:1);let sum=f.rooms.reduce((n,q)=>n+wt(q),0)*S.random(),room=f.rooms.at(-1);for(const q of f.rooms)if((sum-=wt(q))<0){room=q;break}
  a.trip={room:room.room,tills:room.tills,left:1+~~(S.random()*4),buy:S.random()<.72}
  if(isMarket(room.room)&&a.trip.buy&&!globalThis.Home38?.shortTrip(a)){const e=empty(a);if((!e||S.random()<cfg.cart)&&cartable(a)&&cart?.fetch(a)){a.trip.left=3+~~(S.random()*4);return true}
   if(e&&fetchBasket(a)){a.trip.left=2+~~(S.random()*3);return true}}
  if(S.look(a,room.room))return true;a.trip=null;return false}
 X.plan=(a,why)=>{
  if(why==='arrive'){a.hand7=null;a.own7=null;a.wait7=0}
  if(a.park7)return cart.back(a)
  if(mach?.plan(a,why))return true
  if(F.retail&&!a.hand7&&a.trip?.buy&&a.trip.left<=0&&a.trip.tills.length&&itemized(a.trip.room)&&!sideTaken(a,1)&&(a.trip.more=(a.trip.more||0)+1)<4){must=true;const ok=S.look(a,a.trip.room);must=false;if(ok)return true}
  const b=box(a);if(!b){if(a.hand7)return buyOne(a);return why!=='arrive'&&S.random()<.06&&!!door?.seek(a)}
  const t=a.trip;if(!t){if(b.items.length)a.trip={room:X.market,tills:lanes,left:0,buy:true};else return giveBack(a)}
  if(globalThis.Audit37?.wantsReturn(a,b)){a.trip=null;return giveBack(a)}
  const n=b.items.length
  if(!globalThis.Home38?.shortTrip(a)&&a.trip.left-->0&&n<b.cap)for(let i=0;i<3;i++){if(S.look(a,a.trip.room)){if(b.kind!=='cart')return true;if(a.touch7){cart.park(a);return true}S.release(a)}}
  if(!n){a.trip=null;return giveBack(a)}
  if(S.queue(a,null,lanes))return true
  a.wait7=(a.wait7||0)+1;if(a.wait7%3===0)a.trip.left=1;X.roam(a);return true}
 function buyOne(a){const tills=(f.rooms.find(r=>r.room===a.trip?.room)?.tills||lanes),list=isMarket(a.trip?.room)?lanes:tills
  if(list.length&&S.queue(a,null,list)){return true}
  // 마감할 때 구매할 물건이 남았으면 같은 층의 문을 연 계산대에서 마지막 결제를 한다.
  if(globalThis.Home38?.finalSale(a,{food:false})&&S.queue(a,null,f.stalls.filter(s=>!s.food&&s.sequence.includes('pay'))))return true
  X.roam(a);return true}
 const giveBack=a=>a.cart7?cart.giveBack(a):toTower(a)
 // 늘어뜨린 손을 상판 위로 뻗거나 거둘 때: 먼저 몸 앞에서 들어 올림(상판·바구니 옆면을 뚫지 않게)
 const lift=(a,h,s,up=.14)=>({at:H.world(a,[h.side*.20,min((s.top+up)/a.stature,1.17),up>.2?.21:.26]),dir:[-h.side*.1,-.1,.99],grip:.2})
 function* over(a,h,s,dur,opt,up){h.to(now,dur*.42,lift(a,h,s,up));yield dur*.42;h.to(now,dur*.58,opt);yield dur*.58+.02}
 function* away(a,h,s,dur=.5,up){h.to(now,dur*.45,lift(a,h,s,up));yield dur*.45;h.to(now,dur*.55)}
 // 카트·바구니·계산 안 한 물건을 든 사람은 마켓 안에서만 거닒(푸드홀이나 다른 매장으로 끌고 가지 않게)
 let roams=null
 X.roam=a=>{if(!box(a)&&!a.hand7||a.hand7&&!isMarket(a.trip?.room))return S.walk(a);const n=f.nav;if(!roams){roams=[];const L=f.visits.filter(v=>isMarket(v.room)).map(v=>v.q),b=[min(...L.map(q=>q[0])),max(...L.map(q=>q[0])),min(...L.map(q=>q[1])),max(...L.map(q=>q[1]))];for(let i=0;i<n.N;i+=7)if(!n.cost[i]&&n.X[i]>b[0]&&n.X[i]<b[1]&&n.Y[i]>b[2]&&n.Y[i]<b[3])roams.push([n.X[i],n.Y[i],0,-1])}
  // 막혀서 다른 데로 가는 카트는 앞쪽·뒤쪽을 번갈아 고름(push.js meet8)
  const c8=a.cart7,side8=c8&&S.time<(c8.rest8||0)?c8.turn8?-1:1:0
  for(let k=0;k<20;k++){const q=roams[~~(S.random()*roams.length)],d=hypot(q[0]-a.x,q[1]-a.y);if(d<3||d>12||n.near(q[0],q[1],a,.9)||side8&&k<16&&side8*Math.cos(Math.atan2(q[0]-a.x,q[1]-a.y)-c8.yaw)<.35)continue;S.go(a,'stroll',[...q],a.hasBag?21:10);return}S.stop(a,'xWait',10,1.5)}
 // ───── 장바구니 탑
 function setTowers(){for(const g of F.gear||[])if(g.kind==='basket'){const spots=[];for(let k=0;k<4;k++)for(const o of [.30,.36,.42,.5]){const a=g.a+k*PI/2,x=g.x+sin(a)*(g.w/2+o),z=g.z+cos(a)*(g.w/2+o);if(f.nav.free(x,z,.27)&&f.nav.nearest(x,z,1.25)>=0&&openTo(x,z,g)){spots.push([x,z,a+PI,-1]);break}}
   if(!spots.length)continue;const t={...g,spots,list:[]};for(let i=0;i<9;i++){const q=T.seed('basket','tower:'+g.id);q.obj=moving.add('M01_flat',{x:g.x,z:g.z,yaw:g.a,y:top(i)});t.list.push(q)}towers.push(t);gone(g.id)}}
 // 서는 자리에서 그 물건까지 사이에 유리벽 같은 것이 없나
 const openTo=(x,z,g)=>{const d=hypot(g.x-x,g.z-z),R=min(g.w,g.d)/2+.05;for(let t=.05;t<d-R;t+=.05)if(!f.nav.free(x+(g.x-x)*t/d,z+(g.z-z)*t/d,.015))return false;return true}
 const top=i=>G+.04+.385+cfg.nest*i,gone=id=>(X.gone||(X.gone=[])).push(id)
 function nearTower(a,back){let best=null,bd=1e9;for(const t of towers)for(const q of t.spots){if(back?t.list.length>=14:t.list.length<2)continue;const d=hypot(q[0]-a.x,q[1]-a.y)+S.random()*4;if(d<bd){bd=d;best=[t,q]}}return best}
 function fetchBasket(a){const q=nearTower(a,false);if(!q)return false;a.goto7=q[0];S.go(a,'xBasket',q[1]);return true}
 function toTower(a){const q=nearTower(a,true);a.goto7=q[0];S.go(a,'xBasketBack',q[1],21);return true}
 const lying={dir:[0,-.92,.38],grip:.95} // 손잡이를 위에서 쥠. 손끝 = 손잡이에서 5 cm 더
 const ahead={dir:[0,-.42,.907],grip:.95} // 앞으로 뻗어 쥠
 function* takeBasket(a){const t=a.goto7;say(a,'xTake');yield .3;const q=t.list.at(-1);if(!q){yield* leave(a);return}
  const h=hand(a),o=q.obj;t.list.pop();h.to(now,.6,{pin:.049,at:[o.x,o.y,o.z],...lying,tag:'탑'});yield .62
  o.kind='M01_basket';moving.drop(o);T.move(q,'tower:'+t.id,'arm:'+a.id);q.obj=null;const b=a.basket7={kind:'basket',cap:8,items:[],where:'basket:'+q.id,q};a.carry6=(a.carry6||[]).concat(b.prop={kind:'M01_basket',how:'hand',side:-1,floor:G,turn:0})
  h.to(now,.6);yield .6;done(a);S.decide(a,'look')}
 function* putBasket(a){const t=a.goto7,b=a.basket7;say(a,'xPut');yield .3;const y=top(t.list.length),h=hand(a);h.to(now,.65,{pin:.049,at:[t.x,y,t.z],...lying,tag:'탑'});yield .66
  a.carry6=a.carry6.filter(q=>q!==b.prop);const o=b.q.obj=moving.add('M01_flat',{x:t.x,z:t.z,yaw:t.a,y});t.list.push(b.q);T.move(b.q,'arm:'+a.id,'tower:'+t.id);a.basket7=null
  h.to(now,.5);yield .5;done(a);a.trip=null;S.decide(a,'sold')}
 function* leave(a){done(a);a.trip=null;S.decide(a,'look')}
 function done(a){a.hands7=false;if(a.hand8&&a.hand8.k>.02&&a.hand8.done(now)===false);}
 // ───── 계산
 const face=(a,s)=>{a.a=atan2(s.staff[0]-a.x,s.staff[1]-a.y)}
 X.sale=(s,a)=>{const b=box(a),goods=b?b.items.slice():a.hand7?[a.hand7.g]:null;if(!goods?.length||s.food)return false
  if(!s.cash||s.cash.away7)return true
  s.order=a;a.sale7={s,b,goods};say(a,'xSale');say(s.cash,'at_xSale');s.cash.a=s.staff[2];if(b?.kind==='cart'){cart.leave(a);a.a=s.queue[0][2]+s.lane7.side*.62}else face(a,s)
  run(a,b?.kind==='cart'?fromCart(a,s):b?fromBasket(a,s):fromHand(a,s));run(s.cash,scan(s,a));return true}
 // 손님 쪽
 function* fromBasket(a,s){const q=a.sale7,b=q.b,h=hand(a);q.belt=[];q.total=q.goods.length;yield .35
  const p=P(s,-.31,.03,.402);h.to(now,.85,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'벨트'});yield .87
  a.carry6=a.carry6.filter(v=>v!==b.prop);b.obj=moving.add('M01_basket',{x:p[0],y:p[1],z:p[2],yaw:a.ra+PI/2*-1});b.obj.roll=0;q.from=b;q.ready=true
  yield* away(a,h,s,.5,.42);yield null}
 function* fromHand(a,s){const q=a.sale7,g=q.goods[0],v=a.hand7;q.belt=[];q.total=1;yield .3
  const tp=[v.side*.05,1.13-g.size[1]*.2/a.stature,.39],h=a.hand8=H.make(a,v.side,{p:tp,d:H.K.unit([-v.side*.42,.14,.9]),g:v.grip}),p=P(s,s.lane7?-.12:.05,s.lane7?.10:.17,g.size[1]/2+.02),o=holdOf(g.size,v.side,a.a);h.to(now,.7,{at:add(p,o.off),dir:o.dir,grip:v.grip,front:.31,top:s.top,tag:'올림'});a.own7=null
  {const tip=H.world(a,[v.side*.05,1.13-g.size[1]*.2/a.stature,.39]);g.hold={a,h,o0:a.palm7?a.palm7.map((x,i)=>tip[i]-x):o.off,off:o.off,t:now,d:.7}};yield .72;a.hand7=null;a.own7=null;if(!a.carry6)a.hold6=null;g.hold=null;g.pos=p;T.move(g,'hand:'+a.id,'belt:'+s.id);q.belt.push({g,u:s.lane7?-.12:.05,ready:true,fixed:!s.lane7});q.ready=true
  yield* away(a,h,s,.5);yield null}
 function* fromCart(a,s){const q=a.sale7,b=q.b;q.belt=[];q.total=q.goods.length;q.ready=true;yield .5
  // 손 하나로 하나씩: 카트에서 집어 벨트 앞쪽에 놓음. 벨트가 차 있으면 기다림
  const sd=s.lane7.side>0?-1:1,h=hand(a,sd);const L=b.items.slice().sort((x,y)=>x.slot[2]-y.slot[2]||y.slot[1]-x.slot[1])
  for(const g of L){while(q.belt.length>=3)yield .2
   const o=holdOf(g.size,sd,a.ra),at=spotOf(b.obj,...g.slot);h.to(now,.42,{at:add(at,o.off),dir:o.dir,grip:o.grip,tag:'카트'});yield .43
   b.items.splice(b.items.indexOf(g),1);T.move(g,b.where,'hand:'+a.id);const bu=max(-.46,min(-.20,(q.belt.at(-1)?.u??0)-.19)),p=P(s,bu,.10,g.size[1]/2+.02);g.hold={a,h,off:o.off};h.to(now,.5,{at:add(p,o.off),dir:o.dir,grip:o.grip,front:.31,top:s.top,tag:'올림'});yield .52
   g.hold=null;g.pos=p;T.move(g,'hand:'+a.id,'belt:'+s.id);q.belt.push({g,u:bu,v:.10,ready:true})}
  h.to(now,.45);yield null}
 // 직원 쪽: 봉투를 펴 놓고, 하나씩 집어 찍고 담음
 function* scan(s,a){const c=s.cash,q=a.sale7,sd=s.bagU>0?1:-1,h=hand(c,sd),kind=cfg.bag[names[s.room]]||(F.retail?'A02_paper_small':'A03_grocery'),low=X.bagLow(kind),wide=!!s.lane7,bu=wide?.31:s.bagU??-.30,bf=wide?-.08:s.bagU!=null?-.10:0,bagAt=P(s,bu,bf,low+.014)
  const bag=T.take('paper','bag','till:'+s.id,{prop:kind});yield .25
  const st=P(s,wide?-.20:sd*.20,-.38,low+.014);h.to(now,.42,{pin:.049,at:st,...ahead,tag:'봉투'});yield .43
  const o=bag.obj=moving.add(kind,{x:st[0],y:st[1],z:st[2],yaw:s.counter[4]+PI/2*0,size:[1,1,.1]});if(wide)o.yaw=s.counter[4]
  o.till38=s;o.low38=low;o.hold={h,a:c,open:now};h.to(now,.6,{pin:.049,at:add(bagAt,[0,.03,0]),...ahead,front:.31,top:s.top,tag:'봉투'});yield .62;o.hold=null;o.size=null;[o.x,o.y,o.z]=bagAt
  while(!q.ready)yield .1
  for(let i=0;i<q.total;i++){let g,at
   if(q.from){g=q.from.items.at(-1);at=spotOf(q.from.obj,...g.slot)}else{while(!q.belt[0]||q.belt[0].u<-.21&&!q.belt[0].fixed)yield .1;g=q.belt[0].g;at=g.pos}
   const k=holdOf(g.size,sd,c.ra);h.to(now,.36,{at:add(at,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'집음'});yield .37
   if(q.from){q.from.items.pop();T.move(g,q.from.where,'hand:'+c.id)}else{q.belt.shift();T.move(g,'belt:'+s.id,'hand:'+c.id)}
   g.hold={a:c,h,off:k.off};const sc=P(s,wide?.11:.10,wide?-.04:.02,g.size[1]/2+.12);h.to(now,.34,{at:add(sc,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'찍음'});yield .36;s.beep7=now;yield .16
   const m=P(s,bu,bf,low-(wide||!F.retail?.02:.07)+min(.07,g.size[1]/2));h.to(now,.34,{at:add(m,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'담음'});yield .35
   const m2=P(s,bu,bf,low-.14);h.to(now,.2,{at:add(m2,k.off),dir:k.dir,grip:k.grip,front:.31,top:s.top,tag:'담음'});yield .2
   g.hold=null;T.move(g,'hand:'+c.id,'bag#'+bag.id);bag.goods=(bag.goods||[]).concat(g);if(g.seen)view?.drop(g.key);g.seen=false}
  yield* away(c,h,s,.5,.3);yield .28
  // 카드: 원래 있던 주고받기 자세. 끝나면 X.finished('pay') 가 이어 줌
  a.hands7=c.hands7=false;q.bag=bag;stopRun(a);face(a,s);q.t0=now;S.timed(a,'pay',13,c)}
 function* takeBag(a,s){const q=a.sale7,b=q.b,bag=q.bag,o=bag.obj;say(a,'xSale');say(s.cash,'at_xSale');a.a=s.queue[0][2];yield .3
  // 직원이 봉투를 손님 앞으로 밀어 줌
  {const c=s.cash,hc=hand(c,s.bagU>0?1:-1),to=P(s,s.lane7?.22:s.bagU!=null?s.bagU*.5:-.22,s.bagU!=null?.04:c.stature<.95?-.013:.14,o.y-G-s.top);yield* over(c,hc,s,.6,{pin:.049,at:[o.x,o.y,o.z],...ahead,front:.31,top:s.top,tag:'봉투'},.34);o.hold={h:hc,a:c};hc.to(now,.45,{pin:.049,at:to,...ahead,front:.31,top:s.top,tag:'봉투'});yield .47;o.hold=null;[o.x,o.y,o.z]=to;q.back=[hc,c]}
  // 빈 바구니를 먼저 오른손에(바구니 든 손님), 봉투는 다른 손에
  let sd=freeSide(a)||-1
  if(b?.kind==='basket'){const h=hand(a,-1),p=[b.obj.x,b.obj.y,b.obj.z];if(q.back){const [v,c]=q.back;v.to(now,.25,lift(c,v,s,.34));q.back=[v,c,1]}yield* over(a,h,s,.7,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'바구니'},.40);moving.drop(b.obj);b.obj=null;a.carry6=(a.carry6||[]).concat(b.prop);if(q.back?.[2]){q.back[0].to(now,.3);q.back=null}yield* away(a,h,s,.55,.40);yield .3;a.hand8=null;sd=1}
  const h=hand(a,sd),p=[o.x,o.y,o.z];if(q.back)q.back[0].to(now,.45);yield* over(a,h,s,.65,{pin:.049,at:p,...ahead,front:.31,top:s.top,tag:'받음'},.34)
  if(b?.kind==='cart'){// 봉투를 카트에 실음
   T.move(bag,'till:'+s.id,'arm:'+a.id);bag.obj=null;const p={kind:bag.prop,how:'hand',side:-1,floor:G,turn:0,thing:bag},w=spotOf(b.obj,0,1.10,0);o.hold={h,a};h.to(now,.55,{pin:.049,at:w,...ahead,tag:'봉투 실음'});yield .56;o.hold=null;cart.loadBag(b,p,false,o);h.to(now,.45);yield .4}
  else{a.last8={P:[o.x,o.y,o.z],yaw:o.yaw,t:now,station:s}
   moving.drop(o);bag.obj=null;T.move(bag,'till:'+s.id,'arm:'+a.id);a.carry6=(a.carry6||[]).concat({kind:bag.prop,how:'hand',side:sd,floor:G,turn:0,thing:bag,fresh6:true});yield* away(a,h,s,.6,.34);yield .33}
  done(a);a.sale7=null;s.cash.hands7=false;S.idleStaff(s.cash);s.order=null;s.fifo.shift();S.nextInLine(s);a.s=null;a.chain=0;a.hasBag=true;a.trip=null;S.stats.sales++
  X.log?.push(['판매',names[s.room],q.goods.length,now-q.start]);X.sold=(X.sold||0)+q.goods.length
  if(b?.kind==='basket'){toTower(a);return}
  if(b){cart.back(a);return}
  S.decide(a,'sold')}
 const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]
 // ───── 계산대 여닫기: 줄이 길면 매대 앞줄을 맞추던 직원이 와서 염. 한가하면 다시 매대로
 let laneAt=0
 function lanesTick(t){if(t<laneAt||!lanes.length)return;laneAt=t+1
  const on=lanes.filter(s=>!s.shut),load=on.reduce((n,s)=>n+s.fifo.length+s.approach,0),wait=S.active.reduce((n,a)=>n+ +(a.f===f&&a.wait7>0&&!!box(a)),0),want=min(cfg.open[1],lanes.length,max(cfg.open[0],ceil((load+wait)*1.05)+1)),coming=lanes.filter(s=>s.shut&&s.coming7).length
  if(on.length+coming<want){let best=null,bs=-1;for(const s of lanes)if(s.shut&&!s.coming7&&s.cash.away7){const v=lanes.reduce((n,o)=>n+(o.shut?0:(o.fifo.length+o.approach)/(1+abs(o.lane-s.lane))),0);if(v>bs){bs=v;best=s}}if(best)best.coming7=true}
  else if(on.length>want){const s=on.find(s=>!s.fifo.length&&!s.approach&&!s.order&&t-(s.last7||0)>25&&t-(s.open7||-99)>40&&s.cash.state==='ready');if(s){s.shut=true;s.cash.away7=true;door?door.exit(s.cash):tidy(s.cash)}}
  for(const s of on)if(s.fifo.length||s.approach)s.last7=t}
 function tidy(c){// 매대 앞줄 맞추기
  const s=c.station;if(s.coming7)return door?door.enter(c):S.go(c,'xTill',s.staff)
  c.touch7&&S.untouch(c);const q=S.touch?.pick(c.x,c.y,{range:16,room:names[s.room],rnd:S.random,ok:q=>!c.f.nav.privyAt(q.x,q.z)&&q.lift&&q.level>0&&globalThis.Audit38B?.frontRow?.(c,q,ground)!==false&&!(c.flee7&&hypot(q.x-c.flee7[0],q.z-c.flee7[1])<3)&&f.nav.free(q.x,q.z,.27)&&!f.nav.near(q.x,q.z,c,.7)&&f.nav.nearest(q.x,q.z,1.25)>=0})
  if(q&&S.touch.reserve(q,c.id)){c.touch7=q;c.flee7=null;S.go(c,'xTidy',[q.x,q.z,q.a,-1]);return}
  S.stop(c,'xRest',10,2)}
 // ───── sim 이 물어보는 곳
 X.arrive=(a,k)=>{
  if(k==='xBasket'){run(a,takeBasket(a));return true}
  if(k==='xBasketBack'){run(a,putBasket(a));return true}
  if(k==='xTidy'){S.stop(a,'xLook',19,30);a.since7=now;return true}
  if(k==='xTill'){const s=a.station;s.shut=false;s.coming7=false;s.open7=now;s.last7=now;a.away7=false;a.a=s.staff[2];S.idleStaff(a);hop(s);return true}
  if(door?.arrive(a,k))return true
  return mach?.arrive(a,k)||cart?.arrive(a,k)||false}
 function hop(s){for(const o of lanes)if(o!==s&&!o.shut&&o.fifo.length>=3&&abs(o.lane-s.lane)<7){const a=o.fifo.at(-1);if(a.state!=='line'&&a.state!=='queue'||o.order===a)continue;o.fifo.pop();a.s=null;a.chain=0;S.queue(a,s);if(s.fifo.length+s.approach>=2)break}}
 X.finished=(a,k)=>{
  if(a.sale7&&k==='pay'){run(a,takeBag(a,a.sale7.s));return true}
  if(a.role!=='guest'){if(k==='xLook'){if(a.touch7){S.touch.cancel(a.id);S.touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}tidy(a);return true}if(k==='xRest'){tidy(a);return true}return false}
  if(k==='look'&&a.act7?.end==='carry'){S.touch.settle(a.id,S.clock);a.touch7=a.act7=null;a.reach6=null;S.decide(a,'look');return true}
  if(k==='outside')clear(a)
  if(k==='xWait'){S.decide(a,'look');return true}
  return cart?.finished(a,k)||false}
 X.retry=(a,k)=>{
  if(k==='xBasket'){a.trip=null;X.roam(a);return true}
  if(k==='xBasketBack'){X.roam(a);return true}
  if(k==='stroll'&&box(a)&&!a.cart7&&!a.park7){X.roam(a);return true}
  if(k==='xTidy'){S.stop(a,'xRest',10,1);return true}
  if(k==='xTill'){S.go(a,'xTill',a.station.staff);return true}
  if(k==='xGate'||k==='xGateOut'){k==='xGate'?door.enter(a):door.exit(a);return true}
  return mach?.retry(a,k)||cart?.retry(a,k)||false}
 // 건물 밖으로 나감: 산 것도 같이 나감
 function clear(a){mach?.clear(a);const w='bag:'+a.id,bags=new Set((a.carry6||[]).map(q=>q.thing).filter(Boolean));for(const o of [...T.items.values()])if(o.where===w)T.put(o,w,'out');for(const b of bags){for(const g of b.goods||[])T.put(g,'bag#'+b.id,'out');T.put(b,'arm:'+a.id,'out')}for(const q of a.carry6||[])q.thing=null;a.hand7=a.basket7=a.cart7=a.park7=a.trip=null;a.own7=null}
 X.tick=t=>{lanesTick(t)
  for(const s of lanes)if(s.shut&&s.coming7&&s.cash.state==='xLook'&&s.cash.act7&&t<s.cash.act7.T.grab)s.cash.due=t
  cart?.tick(t)
  // 안전장치: 길을 가는 중인데 45초 동안 0.35 m 도 못 움직인 사람은 다른 데로 보냄(카트는 18초, 그 뒤 4초 동안 사람 사이 거리를 조금 덜 따짐(0.435 m). 벽·매대는 그대로 지킴)
  if(t>=guard7){guard7=t+1;for(const a of S.active){if(!a.goal||a.party29||a.role!=='guest'||!a.f||a.s||a.slide7){a.at7=null;continue}const q=a.at7;if(!q||hypot(q[0]-a.x,q[1]-a.y)>.35){a.at7=[a.x,a.y,t];continue}
   if(t-q[2]>(a.cart7?18:45)){a.at7=null;X.freed=(X.freed||0)+1;if(a.cart7){a.cart7.pass7=t+4;a.cart7.back29=16}if(a.touch7)S.untouch(a);S.release(a);if(a.state==='xCartBack'){a.blocked=9;continue}if(a.pair||a.rack||a.park7){a.blocked=9;continue}X.roam(a)}}}}
 let guard7=0
 const scripts31=[]
 X.frame=t=>{now=t
  for(const s of f.shops)if(s.cash?.state==='xLook'){const c=s.cash,q=c.touch7;if(q&&!c.act7&&now-c.since7>.5&&c.due>now+20){c.act7=S.touch.begin(q,c.id,now,{x:c.rx,z:c.ry,a:c.ra,H:c.stature,W:c.build,rnd:S.random,end:'feel',look:3+3*S.random()});c.due=c.act7?1e9:now+1.5}if(c.act7&&now>=c.act7.T.end){c.act7=null;c.due=now}}
  scripts31.length=0;for(const a of scripts.keys())scripts31.push(a)
  for(let i=0;i<scripts31.length;i++)step(scripts31[i])
  for(const s of f.shops){const q=s.order?.sale7;if(q&&q.belt){q.start??=now;let lim=-.10;for(const b of q.belt){if(b.fixed)continue;const dt=min(.1,now-(b.t||now));b.t=now;b.u=min(max(b.u,lim),b.u+.42*dt);if(b.u>lim)b.u=lim;lim=b.u-.17;b.g.pos=P(s,b.u,b.v??.10,b.g.size[1]/2+.02)}}}
  // 손 자세를 관절 계산에 넘김
  for(const a of S.active)if(a.hand8){if(a.act7)continue;const r=a.hand8.sample(now);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.hands7)a.hand8=null}}
  cart?.frame(t);mach?.frame(t);door?.frame(t)
  for(const q of moving.all)if(q.hold){const h=q.hold,p=h.h.tip(h.cup?.055:h.pin??.049);if(p){[q.x,q.y,q.z]=p
   if(q.till38){
    const st=q.till38,[x,z,w,d,a]=st.counter,l=q.x-x,r=q.z-z
    if(abs(cos(a)*l-sin(a)*r)<w*.5+.20&&abs(sin(a)*l+cos(a)*r)<d*.5+.11)
      q.y=max(q.y,G+st.top+q.low38+.014)
    else if(!h.open&&h.a!==st.cash)q.till38=null
   }
   if(h.cup){const d=h.h.out.dir,l=hypot(d[0],d[2])||1,s=h.h.side,u=-s*d[2]/l*.044,w=s*d[0]/l*.044,c=cos(h.a.ra),n=sin(h.a.ra);q.x+=c*u+n*w;q.z+=c*w-n*u;q.yaw=h.a.ra}}if(h.yaw!=null){q.yaw=h.a.ra+h.yaw;q.pitch=h.pitch||0;if(h.up&&p)q.y+=h.up}if(h.open!=null)q.size=[1,1,min(1,.1+(now-h.open)*2.2)]}}
 // 그릴 상품들: [열쇠, 자리, 방향]. slots = 드는 물건의 자리 행렬(손에 든 바구니 안)
 X.goods=(slots,latest)=>{const out=[],mine=latest&&new Set(latest)
  for(const g of T.items.values()){if(g.kind!=='goods'||!g.seen)continue;const k=g.where.split(':')[0];let p=null,yaw=g.key.yaw
   if(g.hold){const h=g.hold;p=h.h.tip();if(!p)continue;const u=h.o0?min(1,(now-h.t)/h.d):1;p=p.map((x,i)=>x-(h.o0?h.o0[i]*(1-u):0)-h.off[i]*u)}
   else if(k==='belt')p=g.pos
   else if(k==='basket'||k==='cart'){const b=g.box||(g.box=find(g));if(!b)continue;let q=null
    if(b.obj){q=spotOf(b.obj,...g.slot);yaw=b.obj.yaw+g.spin}
    else if(b.prop){if(b.prop.slot==null||!slots||b.owner&&!mine.has(b.owner))continue;const o=b.prop.slot*16,m=slots,c=1/(hypot(m[o],m[o+4],m[o+8])||1);q=[0,1,2].map(i=>m[o+i*4]*g.slot[0]+m[o+i*4+1]*g.slot[1]+m[o+i*4+2]*g.slot[2]+m[o+i*4+3]);yaw=atan2(-m[o+8]*c,m[o]*c)+g.spin}
    if(!q)continue;p=q;if(g.fly){const u=(now-g.fly.t)/.28;if(u>=1)g.fly=null;else{const e=u*u*(3-2*u);p=q.map((v,i)=>g.fly.from[i]+(v-g.fly.from[i])*e)}}}
   else if(k==='hand'){const a=S.roster[+g.where.split(':')[1]-1];if(a?.hand7?.g!==g||!a.palm7)continue;p=a.palm7;yaw=a.ra}
   if(p)out.push([g.key,p,yaw])}
  return out}
 function find(g){for(const a of S.active){const b=box(a);if(b&&b.items.includes(g)){b.owner=a;return b}}return null}
 // 손에 든 물건 하나의 자리: 그린 손(관절 행렬)에서
 X.palms=(people,M)=>{for(let j=0;j<people.length;j++){const a=people[j];if(!a.hand7)continue;const s=a.hand7.side,o=j*288+(s>0?14:11)*12,h=a.stature,d=[M[o+1],M[o+5],M[o+9]],l=hypot(...d)||1,x=[cos(a.ra),0,-sin(a.ra)],z=[sin(a.ra),0,cos(a.ra)]
   const lx=(d[0]*x[0]+d[2]*x[2])/l,lz=(d[0]*z[0]+d[2]*z[2])/l,m=hypot(lx,lz)||1,n=[-s*lz/m,s*lx/m],w=a.hand7.size[0]/2+.014,q=[n[0]*w-lx*.052,a.hand7.size[1]*.1-d[1]/l*.052,n[1]*w-lz*.052]
   a.palm7=[0,1,2].map(i=>M[o+i*4+3]+d[i]/l*.137*h+q[0]*x[i]+q[1]*(i===1)+q[2]*z[i])}}
 X.setup=()=>{f=Object.values(S.frames)[0];X.market=names.findIndex(n=>/마켓/.test(n));X.rooms7=new Set(S.touch?S.touch.spots.map(s=>s.room):[])
  T.stock('shelf',S.touch?S.touch.spots.length:0);T.stock('store',20000);T.stock('paper',5000);T.stock('out',0)
  // 걸리는 시간(1 = 1.25초): 식당 주문 3~6초+카드 3~5초, 마켓 카드 4~8초, 그 밖 3~6초
  for(const s of f.shops)if(!s.loan36)s.times=s.food?{order:[2.4,3.4,4.6],pay:[2.4,3.2,4.2]}:s.lane!=null?{pay:[3.4,4.8,6.6]}:{pay:[2.4,3.3,4.6],bag:[1.8,2.6,3.6]}
  for(const s of f.shops)if(s.lane!=null){s.lane=+s.lane;layLane(s);lanes.push(s)}
  if(f.key==='1F')return
  for(const s of f.shops)if(!s.lane7){const [x,z,,,a]=s.counter,u=q=>cos(a)*(q[0]-x)-sin(a)*(q[1]-z);s.mid7=(u(s.queue[0])+u(s.staff))/2}
  if(f.key==='1F')return
  if(F.retail)return retail()
  setTowers();cart=typeof createCarts6==='function'?createCarts6({S,f,T,H,X,cfg,moving,ground:G,F,run,wake,say,done,hand,rand,box,names,lanes,gone,get now(){return now}}):null
  mach=typeof createMachines6==='function'?createMachines6({S,f,T,H,X,moving,ground:G,F,run,wake,say,done,box,sideTaken,hand,get now(){return now}}):null
  door=X.door=typeof createDoors6==='function'?createDoors6({S,f,moving,ground:G,run,hand,sideTaken,lanes,say,tidy,gone,slide:cart?.slide,get now(){return now}}):null}
 // 2~6층 매장: 집은 물건 가운데 한 손에 드는 것은 들고 계산대로 감(카트·바구니·기계·유리문 없음)
 let must=false // 살 사람이 마지막까지 못 골랐으면 한 손에 드는 것 가운데서 고르게 함
 function retail(){const t=S.touch,b=t?.begin,p=t?.pick;if(!b)return;t.pick=(x,z,o)=>p(x,z,must?{...o,ok:s=>s.lift&&!tiny(s)&&s.size[0]<=.12&&s.size[1]<=(F.retail?.27:.34)&&(!o.ok||o.ok(s))}:o);t.begin=(s,id,at,o={})=>{const a=S.roster[id-1];return b(s,id,at,o.end==='back'&&!sideTaken(a,1)&&X.want(a,s)==='carry'?{...o,end:'carry',bag:sideTaken(a,-1),one:true}:o)}}
 X.bagLow=k=>({...cfg.low,A01_paper_large:.406,A04_fold_tote:.462,A05_cake:.277}[k]||.40)
 X.init=()=>{
  lanes.forEach((s,i)=>{if(i%2===0&&i<9)return;s.shut=true;const c=s.cash;c.away7=true
   const v=f.nav.cost;for(let k=0;k<200;k++){const j=~~(S.random()*f.nav.N),x=f.nav.X[j],z=f.nav.Y[j];if(z<-41||z>-27||x<284||x>316||v[j]||f.nav.near(x,z,null,.8))continue;c.x=c.px=c.rx=x;c.y=c.py=c.ry=z;f.nav.insert(c);break}
   tidy(c)})}
 X.cartStat=()=>({...cart?.stat,기계:mach?.use,문:door?.use,누름:mach?.touched})
 const ext=s=>{S=s;return X}
 return {ext,X,things:T,hands:H,moving,lanes,towers,set view(v){view=v;if(v&&globalThis.Unit21?.scene)door?.attach(v,globalThis.Unit21.scene)},get view(){return view},get gone(){return X.gone||[]}}
}


// 밀고 가기: 카트(나중에 유모차·휠체어·청소 카트도 같은 부품). 길은 카트 가운데가 앞장서 찾고, 사람은 손잡이 뒤에 매달려 따라옴(끌려가는 점) → 카트가 먼저 돌고 사람이 뒤따라 돎.
// 한 걸음마다 카트 네모와 사람이 벽·매대·남과 겹치지 않는지 보고, 겹치면 그 걸음은 안 디딤. 뒤로 갈 일이면 사람이 제자리에서 카트를 돌림.
function createCarts6(o){
 const {S,f,T,H,X,cfg,moving,ground:G,F,run,wake,say,done,hand,rand,box,names,lanes,gone}=o,now=()=>o.now,nav=f.nav,{sin,cos,PI,min,max,abs,hypot,atan2,round,sign}=Math,L=cfg.L,carts=[],yards=[],api={}
 const arcOf=x=>atan2(sin(x),cos(x)),stat=api.stat={taken:0,back:0,hit:0,pivot:0,stuck:0,retry:{}}
 // The store-only runner can load push.js without the floor packs.
 const flags42=new URLSearchParams(globalThis.location?.search||'')
 const steer42=globalThis.People40?.on42??(flags42.get('people40')!=='0'&&flags42.get('people42')!=='0')
 const axial42=(dx,dz,w)=>abs(dx*cos(w)-dz*sin(w))<=hypot(dx,dz)*.373+1e-9
 // ───── 카트가 다니기 좋은 길: 좁은 데는 비싸게
 const cost=new Uint8Array(nav.N);for(let i=0;i<nav.N;i++){const x=nav.X[i],z=nav.Y[i];cost[i]=nav.free(x,z,.86)?0:nav.free(x,z,.66)?2:nav.free(x,z,.5)?6:nav.free(x,z,.4)?12:nav.free(x,z,.30)?20:28}
 // 안내 직원이 늘 서 있는 자리 옆은 카트가 못 돎(벽과 직원 사이 0.7 m 로 들어가 267초 걸림, 지하 1층 307,-42) → 길값을 올리고, 곧장 가는 줄도 그 옆은 안 씀
 const posts=(f.hosts||[]).filter(h=>h.q&&h.agent!==null).map(h=>h.q);for(let i=0;i<nav.N;i++)if(posts.some(q=>hypot(q[0]-nav.X[i],q[1]-nav.Y[i])<.86))cost[i]=28
 const byPost=(x,z,y,w)=>posts.some(q=>{const u=y-x,v=w-z,t=max(0,min(1,((q[0]-x)*u+(q[1]-z)*v)/(u*u+v*v||1))),d=hypot(x+u*t-q[0],z+v*t-q[1]);return d<.86&&d<hypot(x-q[0],z-q[1])-.02})
 const cache=new Map(),buckets=Array.from({length:32},()=>[])
 const N2={...nav,cost,cache,free:(x,y,r,c)=>nav.free(x,y,max(r,.29),c),line:(x,z,y,w,r,id)=>!byPost(x,z,y,w)&&nav.line(x,z,y,w,max(r||0,.29),id),flow(node){let q=cache.get(node);if(q)return q;q=distanceMap(nav.N,nav.links,nav.deg,cost,nav.X,nav.Y,buckets,node,nav.privy);if(cache.size>=160)cache.delete(cache.keys().next().value);cache.set(node,q);return q}}
 const R=routing(N2)
 // 카트 네모(0.56×0.97)와 사람이 그 자리에 들어가나
 function rect(x,z,yaw,m=0){const s=sin(yaw),c=cos(yaw);for(const u of [-.2,0,.2])if(!nav.free(x+s*u,z+c*u,.272+m))return false;for(const u of [-.475,.475])for(const v of [-.26,.26])if(!nav.free(x+s*u+c*v,z+c*u-s*v,.02+m))return false;return true}
 const bodyOk=(x,z)=>nav.free(x,z,.252)
 const mates=(a,x,z,yaw,bx,bz)=>{const tight=S.time<a.cart7.pass7,lim=tight?.435:.51;const s=sin(yaw),c=cos(yaw),t=(p,q,r,px,pz)=>{const n=nav.near(p,q,a,.57);return n&&(!tight&&(n.ghost||n.cart7)||hypot(n.x-p,n.y-q)<(n.ghost||n.cart7?r:max(r,.506)))&&hypot(n.x-p,n.y-q)<hypot(n.x-px,n.y-pz)+1e-6};const k=a.cart7;return t(x,z,lim,k.x,k.z)||t(x+s*.27,z+c*.27,lim,k.x+sin(k.yaw)*.27,k.z+cos(k.yaw)*.27)||t(x-s*.2,z-c*.2,lim,k.x-sin(k.yaw)*.2,k.z-cos(k.yaw)*.2)||t(bx,bz,.54,k.bx,k.bz)}
 // 남이 피해 갈 자리표: 카트 코·꼬리(와 사람). 임자(master)는 자기 것을 안 봄
 function ghosts(k,a){for(const g of k.g){g.master=a||k.own||k;g.stamp=a?a.stamp:0}
  const s=sin(k.yaw),c=cos(k.yaw),P=a?[[k.x+s*.27,k.z+c*.27],[k.bx,k.bz]]:[[k.x+s*.24,k.z+c*.24],[k.x-s*.24,k.z-c*.24]]
  P.forEach((p,i)=>{const g=k.g[i];g.px=g.x??p[0];g.py=g.y??p[1];g.x=p[0];g.y=p[1];nav.insert(g)})}
 const unghost=k=>{for(const g of k.g){nav.remove(g);g.x=g.y=undefined}}
 const back=(p,yaw,d)=>[p[0]-sin(yaw)*d,p[1]-cos(yaw)*d]
 const ghost=()=>({ghost:1,role:'ghost',tray:false,a:0,bin:-1,park:null,born:-1})
 function make(where,x,z,yaw){const q=T.seed('cart',where),k={kind:'cart',cap:9,items:[],load:[],where:'cart:'+q.id,q,x,z,yaw,px:x,pz:z,pyaw:yaw,bx:0,bz:0,g:[ghost(),ghost()],roll:0};k.obj=moving.add('B01_market_cart',{x,z,y:G,yaw,r:.9});carts.push(k);return k}
 const place=(k,x,z,yaw)=>{k.x=k.px=x;k.z=k.pz=z;k.yaw=k.pyaw=yaw;Object.assign(k.obj,{x,z,yaw,y:G})}
 // ───── 붙잡기·놓기
 function hold(a,k){// 사람이 손잡이 뒤에 서 있음 → 카트를 잡음
  if(globalThis.People40)k.follow40=null
  k.bx=k.bpx=a.x;k.bz=k.bpz=a.y;k.yaw=k.pyaw=atan2(k.x-a.x,k.z-a.y);k.trail30=[];k.anchor30=null;k.undo30=0;k.plan8=null;k.next8=false;k.rest8=k.try8=k.in8=0;k.remain31=k.phase31=0;k.ease=0;k.px=k.x;k.pz=k.z
  // A script may attach the cart after interpolation. Keep the grip and
  // basket in the same pose from the very first frame.
  if(steer42){
   k.steer42=true
   a.ra=a.face38=k.yaw
   if(globalThis.People40)k.follow40={length:L,w:k.yaw,visible:k.yaw,offset:0}
   k.obj.x=a.rx+sin(k.yaw)*L;k.obj.z=a.ry+cos(k.yaw)*L;k.obj.yaw=k.yaw
  }
  a.park7=null;a.cart7=k;k.by=k.own=a;a.x=a.px=k.x;a.y=a.py=k.z;a.a=a.pa=k.yaw;a.route7={move:mover};a.speed7??=a.speed;a.speed=min(a.speed7,cfg.cartSpeed);a.lane7=a.lane6;a.lane6=0;nav.insert(a);ghosts(k,a);a.own7=null;a.field=null}
 api.leave=a=>{const k=a.cart7;if(!k)return;a.cart7=null;a.park7=k;k.by=null;a.x=a.px=k.bx;a.y=a.py=k.bz;a.a=a.pa=k.yaw;a.route7=null;a.speed=a.speed7??a.speed;a.lane6=a.lane7;a.field=null;nav.insert(a);k.px=k.x;k.pz=k.z;k.pyaw=k.yaw;k.ease=now()+.6;ghosts(k,null);a.own7=null;if(a.hold6)a.hold6=null}
 const NUDGE=[[0,0],[-.055,0],[.055,0],[0,.028],[0,-.028],[-.045,.028],[-.045,-.028],[.045,.028],[.045,-.028]] // 옆으로는 조금만(크면 옆걸음)
 // 카트가 22초 동안 같은 반경 안에서 재탐색만 할 때. 기존에 지나온
 // 궤도가 이미 막혔다면 손잡이도 함께 옮길 수 있는 짧은 우회로를 찾는다.
 // 여섯 방향씩 검사한다. 이동 때는 매번 현재 이웃과 다시 대조한다.
 function clear31(a,k,x,z,w){
   const bx=x-sin(w)*L,bz=z-cos(w)*L
   return nav.free(x,z,.271)&&nav.free(bx,bz,steer42?.252:.225)&&rect(x,z,w)&&
     !nav.near(x,z,a,.512)&&!nav.near(bx,bz,a,.515)&&!mates(a,x,z,w,bx,bz)
 }
 function yield31(a,k){
   if(!k.remain31){
     let best=0
     const start=k.phase31||0
     k.phase31=(start+1)%4
     for(let j=start%2;j<24;j++){
       if(steer42&&j%12)continue
       const angle=k.yaw+j*PI/12,dx=.065*sin(angle),dz=.065*cos(angle);if(abs(sin(j*PI/12))>.3)continue
       for(let h=-1;h<=1;h++){
         if((globalThis.People40||steer42)&&h)continue
         const w=arcOf(k.yaw+h*.065)
         if(!clear31(a,k,k.x+dx/2,k.z+dz/2,k.yaw+h*.0325))continue
         for(let m=1;m<=14;m++){
           if(!clear31(a,k,k.x+dx*m,k.z+dz*m,w))break
           const score=m-.2*abs(h)+.09*abs(cos(angle-w))
           if(score>best){best=score;k.dx31=dx;k.dz31=dz;k.w31=w;k.remain31=m}
         }
       }
     }
     if(!best)return false
   }
   const x=k.x+k.dx31,z=k.z+k.dz31,w=k.w31
   if(!clear31(a,k,x,z,w)){k.remain31=0;return false}
   k.how6='비킴31';k.remain31--;k.undo30=0;k.back29=0;k.spin7=0
   k.x=a.x=x;k.z=a.y=z;k.bx=x-sin(w)*L;k.bz=z-cos(w)*L;k.yaw=a.a=w
   nav.insert(a);ghosts(k,a);a.via=null;a.frozen=0
   stat.yield31=(stat.yield31||0)+1
   return true
 }
 // 카트끼리 마주쳤을 때의 규칙 하나(12/29, 자리마다 따로 막던 것 대신):
 //  ① 좁은 데(둘레 1.05 m 가 안 빔)에 먼저 들어온 카트가 우선. 세워 둔 카트는 안 비키므로 늘 이쪽이 양보
 //  ② 양보하는 카트는 5초 막히면 제가 지나온 길을 거꾸로 2.4 m(또는 넓은 데까지) 물러난 뒤 다른 데로 감
 //  ③ 누구든 9초 넘게 제자리면 조금 물러나고 다른 데로 감. 앞쪽·뒤쪽을 번갈아 고름
 const wide8=(x,z)=>nav.free(x,z,1.05)
 function meet8(a,k,held){
  if(wide8(k.x,k.z))k.in8=0;else if(!k.in8)k.in8=S.time
  if(k.undo30||S.time<(k.rest8||0))return
  let other=null,bd=2.1;for(const c of carts){if(c===k||!c.own)continue;const d=hypot(c.x-k.x,c.z-k.z);if(d<bd){bd=d;other=c}}
  const give=other&&(!other.by||!!other.in8&&(!k.in8||other.in8<k.in8||other.in8===k.in8&&other.own.id<a.id))
  if(!(held>=5&&give||held>=9))return
  const L8=k.trail30,far=give?2.4:1.2;let j=L8.length-1
  while(j>0&&hypot(k.x-L8[j].x,k.z-L8[j].z)<far&&!(give&&hypot(k.x-L8[j].x,k.z-L8[j].z)>1&&wide8(L8[j].x,L8[j].z)))j--
  k.undo30=max(0,L8.length-j);k.back29=0;k.rest8=S.time+6;k.turn8=!k.turn8;stat.give8=(stat.give8||0)+1
  k.next8=true;if(!k.undo30)divert8(a,k)
 }
 //  ④ 4초 막히면 먼저 앞뒤로 밀고 손잡이 자리에서 돌리는 차례를 1.2 m 앞까지 미리 풀어 봄(지금 둘레 사람·벽 그대로). 풀리면 그대로 디딤. 안 풀리면 ②③
 const pose8=(a,x,z,w)=>{const X=x+sin(w)*L,Z=z+cos(w)*L;return bodyOk(x,z)&&nav.free(X,Z,.271)&&rect(X,Z,w)&&!mates(a,X,Z,w,x,z)}
 function solve8(a,k){
  const g=a.goal,node=g.node??nav.nearest(g[0],g[1],1.25);if(!(node>=0))return null
  const F8=N2.flow(node),val=(x,z)=>{const i=nav.ids[nav.grid(x,z)];return i>=0?F8[i]:65535},x0=k.x,z0=k.z,v0=val(x0,z0)
  const open=[{x:k.bx,z:k.bz,w:k.yaw,c:0,f:0,p:null,m:0}],seen=new Set()
  for(let n=0;n<900&&open.length;n++){
   let b=0;for(let i=1;i<open.length;i++)if(open[i].f<open[b].f)b=i
   const q=open[b];open[b]=open[open.length-1];open.pop()
   const id=round(q.x/.09)+','+round(q.z/.09)+','+round(arcOf(q.w)/.2);if(seen.has(id))continue;seen.add(id)
   const X=q.x+sin(q.w)*L,Z=q.z+cos(q.w)*L,v=val(X,Z)
   if(q.m===1&&hypot(X-x0,Z-z0)>1.2&&(v<v0||v0===65535)){const out=[];for(let s=q;s.p;s=s.p)out.push([s.x,s.z,s.w],s.mid);return out.reverse()}
   for(const [m,d,t,cost] of [[1,.07,0,1],[2,-.06,0,1.8],[3,0,.1,1.3],[4,0,-.1,1.3]]){
    const w1=q.w+t,mid=[q.x+sin(w1)*d,q.z+cos(w1)*d,w1],w2=q.w+2*t,x=q.x+2*sin(w2)*d,z=q.z+2*cos(w2)*d
    if(hypot(x-k.bx,z-k.bz)>2.6||!pose8(a,...mid)||!pose8(a,x,z,w2))continue
    const c=q.c+cost+(q.m&&q.m!==m?.8:0),V=val(x+sin(w2)*L,z+cos(w2)*L);open.push({x,z,w:w2,c,f:c+(V===65535?40:V-v0)*.9,p:q,m,mid})
   }
  }
  return null
 }
 function divert8(a,k){
  k.next8=false;const st=a.state
  if(st==='xCartBack'){a.tries7=(a.tries7||0)+1;a.rowMissN7=2;a.rowMiss7=a.row7;api.giveBack(a)}
  else if(st==='stroll'||st==='xPark'||st==='browse'){if(a.touch7)S.untouch?.(a);S.release(a);X.roam(a)}
 }
 function mover(a){const k=a.cart7;if(hypot(k.x-a.x,k.z-a.y)>1e-6){stat.off=(stat.off||0)+1;stat.offAt=[a.id,a.state,+(k.x-a.x).toFixed(2),+(k.z-a.y).toFixed(2)];a.x=k.x;a.y=k.z;nav.insert(a)}
if(a.frozen>1.4||a.blocked>3)for(const y of lanes){const c=y.cash;if(c.state==='xLook'&&hypot(c.x-a.x,c.y-a.y)<1.3&&c.act7&&S.time<c.act7.T.end-.6&&c.act7.T.grab<S.time){c.act7.T.end=c.act7.T.drop=S.time;c.flee7=[a.x,a.y]}} // 앞줄 맞추던 직원이 길을 비켜 줌
  const ox=a.x,oy=a.y,oa=a.a,fz=a.frozen;k.t7=S.time;k.px=k.x;k.pz=k.z;k.pyaw=k.yaw;k.bpx=k.bx;k.bpz=k.bz
  // 회전할 곳이 없는 막다른 틈. 최근 통과한 자세를 거꾸로 한 걸음씩 따른다.
  // 장부·목적지·정체 판정에는 손대지 않는다. 뒤에 새로 사람이 들어오면 멈춘다.
  const path=k.trail30,prev=path[path.length-1],anchor=k.anchor30
  if(!anchor||hypot(ox-anchor.x,oy-anchor.z)>.39)k.anchor30={x:ox,z:oy,t:S.time}
  else if(!k.undo30&&S.time-anchor.t>=18&&path.length&&!k.next8){
    let j=path.length-1
    while(j>0&&hypot(ox-path[j].x,oy-path[j].z)<1.08)j--
    k.undo30=path.length-j;k.back29=0
    stat.retrace=(stat.retrace||0)+1
  }
  const held8=k.anchor30?S.time-k.anchor30.t:0
  if(!k.plan8)meet8(a,k,held8);if(a.cart7!==k||!a.goal)return false
  if(k.next8&&!k.undo30){divert8(a,k);return false}
  if(k.plan8){const q=k.plan8[0]
   if(!q||k.wait8>10){k.plan8=null;k.wait8=0}
   else if(pose8(a,...q)){k.plan8.shift();k.wait8=0;k.undo30=0;k.how6='풀이';step(a,k,...q);a.frozen=a.blocked=0;a.via=null;return false}
   else{k.wait8++;a.frozen=fz;return false}}
  if(held8>=4&&!k.undo30&&!(S.time<k.try8)){k.try8=S.time+2.5;const L8=solve8(a,k);stat[L8?'solve8':'fail8']=(stat[L8?'solve8':'fail8']||0)+1;if(L8){k.plan8=L8;k.wait8=0;return false}}
  k.how6='앞으로'
  if((k.remain31||anchor===k.anchor30&&S.time-anchor.t>=22)&&yield31(a,k))return false
  if(k.undo30&&prev){
    const {x,z,yaw,bx,bz}=prev
    if((!steer42||axial42(bx-k.bx,bz-k.bz,k.yaw)&&axial42(bx-k.bx,bz-k.bz,yaw))&&
       (!globalThis.People40||People40.axial(bx-k.bx,bz-k.bz,yaw))&&hypot(ox-x,oy-z)<(globalThis.People40?.166:.18)&&hypot(k.bx-bx,k.bz-bz)<.21&&abs(arcOf(yaw-k.yaw))<.34&&
       nav.free(x,z,.272)&&nav.free(bx,bz,steer42?.252:.225)&&rect(x,z,yaw)&&!mates(a,x,z,yaw,bx,bz)){
      k.how6='되밟기';a.x=k.x=x;a.y=k.z=z;k.bx=bx;k.bz=bz;k.yaw=a.a=yaw;nav.insert(a);ghosts(k,a)
      path.pop();k.undo30--;a.frozen=a.blocked=0;a.via=null;k.spin7=0
      return false
    }
    k.undo30=0;k.back29=16
  }
  if(!prev||hypot(ox-prev.x,oy-prev.z)>.002||abs(arcOf(k.yaw-prev.yaw))>.005){
    // 제자리에서 앞뒤로 되풀이한 부분은 버려 실제 통과한 길을 남긴다.
    let j=path.length-2
    for(;j>=max(0,path.length-32);j--){
      const q=path[j]
      if(abs(q.x-ox)<.012&&abs(q.z-oy)<.012&&abs(arcOf(q.yaw-k.yaw))<.015){path.length=j;break}
    }
    if(path.length>=128)path.shift()
    path.push({x:ox,z:oy,yaw:k.yaw,bx:k.bx,bz:k.bz})
  }
  // 막힌 카트는 충돌 검사를 유지한 채 전후·옆 중 여유가 긴 쪽으로 짧게 비킨다.
  if(k.back29>0){
    if(k.back29===16){
      let best=0
      for(let j=0;j<16;j++){
        const r=k.yaw+PI+j*PI/8,dx=.065*sin(r),dz=.065*cos(r);if(steer42&&j%8||abs(sin(j*PI/8))>.4||globalThis.People40&&!People40.axial(dx,dz,k.yaw))continue // 카트는 옆으로 못 밂: 앞뒤로만(22도까지)
        for(let i=1;i<=16;i++){
          const x=k.x+dx*i,z=k.z+dz*i,bx=k.bx+dx*i,bz=k.bz+dz*i
          if(!nav.free(x,z,.29)||!bodyOk(bx,bz)||!rect(x,z,k.yaw)||mates(a,x,z,k.yaw,bx,bz))break
          if(i>best){best=i;k.dx29=dx;k.dz29=dz}
        }
      }
      k.back29=best
    }
    if(k.back29>0){
      const x=k.x+k.dx29,z=k.z+k.dz29,bx=k.bx+k.dx29,bz=k.bz+k.dz29
      if(nav.free(x,z,.29)&&bodyOk(bx,bz)&&rect(x,z,k.yaw)&&!mates(a,x,z,k.yaw,bx,bz)){
        k.how6='비킴29';k.back29--;step(a,k,bx,bz);a.frozen=0;a.via=null;return false
      }
      k.back29=0
    }
  }
  if(!nav.free(a.x,a.y,.27)&&unstick(a,k)){stat.stuck++;return false}
  let there=false;try{there=R.move(a)}catch(e){// 좁은 데 끼어 길 칸을 못 찾음: 가까운 넓은 자리로 조금씩
   stat.stuck++;if(!unstick(a,k))a.frozen=fz+.125;return false}
  const dx=a.x-ox,dy=a.y-oy,d=hypot(dx,dy);a.a=k.yaw
  if(d<1e-9){for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}return there}
  const undo=()=>{a.x=ox;a.y=oy;nav.insert(a);a.a=k.yaw;for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}}
  const set=(x,z,yaw,bx,bz)=>{a.x=x;a.y=z;nav.insert(a);k.x=x;k.z=z;k.yaw=yaw;k.bx=bx;k.bz=bz;a.a=yaw;ghosts(k,a)}
  const turn=arcOf(atan2(dx,dy)-k.yaw)
  if(abs(turn)>1.25&&d>.03){// 뒤쪽으로 갈 일: 사람이 거의 제자리에서 카트를 휙 돌림(1초에 60~75도)
   // 좁은 데서는 조금씩 앞뒤·옆으로 비키며 돌림. 돌 때마다 남은 각이 줄어드니 제자리에서 맴돌지 않음
   undo();stat.pivot++;const s0=sin(k.yaw),c0=cos(k.yaw)
   if(!(S.time<k.rev6))for(const g of [sign(turn),-sign(turn)]){if(k.spin7&&k.spin7!==g&&S.time<k.spinT)continue
    for(const w of [.155,.10])for(const [u,v] of NUDGE){if((u||v)&&w>.1||(globalThis.People40||steer42)&&v)continue;const yaw=arcOf(k.yaw+g*w),bx=k.bx+s0*u+c0*v,bz=k.bz+c0*u-s0*v,x=bx+sin(yaw)*L,z=bz+cos(yaw)*L
     if((u||v)&&!nav.free(bx,bz,steer42?.252:.225)||hypot(x-ox,z-oy)>.166||!nav.free(x,z,.285)||!rect(x,z,yaw)||mates(a,x,z,yaw,bx,bz))continue
     k.how6='돌림';k.spin7=g;k.spinT=S.time+4;set(x,z,yaw,bx,bz);a.frozen=0;a.blocked=max(0,a.blocked-.125);return false}}
   // 좁은 통로라 돌 수 없으면, 보는 쪽은 그대로 두고 천천히 뒤로 물러나 넓은 데서 돎(전에는 양쪽으로 까딱이며 묶여 있었음)
   if(abs(turn)>1.75&&(fz>.6||S.time<k.rev6))for(const u of [0,.05,-.05,.1,-.1]){const yaw=arcOf(k.yaw+u),s=sin(yaw),c=cos(yaw),bx=k.bx-s*.062,bz=k.bz-c*.062,x=bx+s*L,z=bz+c*L
    if(!nav.free(bx,bz,.252)||!nav.free(x,z,.271)||!rect(x,z,yaw)||mates(a,x,z,yaw,bx,bz))continue
    k.how6='물러남';if(!(S.time<k.rev6))k.rev6=S.time+1.2;set(x,z,yaw,bx,bz);a.frozen=0;a.blocked=max(0,a.blocked-.125);return false}
   a.frozen=fz+.125;return false}
  // 앞으로: 사람은 길이 L 의 막대 끝처럼 끌려옴
  const base=atan2(a.x-k.bx,a.y-k.bz),x=a.x,z=a.y
  // 사람은 늘 카트가 보는 쪽(yaw)으로만 나아감. 전에는 비켜 돌 때 카트 앞을 그대로 두고 손잡이 쪽만 옆으로 휙 옮겨, 사람이 옆으로 미끄러졌음(광수 12/27 옆걸음)
  for(const u of [0,.05,-.05,.1,-.1,.16,-.16,.24,-.24,.34,-.34]){const yaw=arcOf(base+u);if(abs(arcOf(yaw-k.yaw))>.30)continue;const s=sin(yaw),c=cos(yaw),oz=oy,go=u?max(0,(x-s*L-k.bx)*s+(z-c*L-k.bz)*c):0,bx=u?k.bx+s*go:x-s*L,bz=u?k.bz+c*go:z-c*L,X1=bx+s*L,Z1=bz+c*L
   if((!u||nav.free(X1,Z1,.271)&&hypot(X1-ox,Z1-oz)<.163)&&bodyOk(bx,bz)&&rect(X1,Z1,yaw)&&!mates(a,X1,Z1,yaw,bx,bz)){set(X1,Z1,yaw,bx,bz);return there&&!u}}
  // 모퉁이를 일찍 틀어 카트 옆구리가 걸림: 보는 쪽으로 곧게 조금 더 나간 뒤 돎(계산대 사이에서 나오며 44초 되밟기만 함, 지하 1층 314,-18)
  if(fz>.4)for(const u of [0,.1,-.1,.2,-.2]){const yaw=arcOf(k.yaw+u),s=sin(yaw),c=cos(yaw),bx=k.bx+s*.07,bz=k.bz+c*.07,X1=bx+s*L,Z1=bz+c*L
   if(!bodyOk(bx,bz)||!nav.free(X1,Z1,.271)||!rect(X1,Z1,yaw)||mates(a,X1,Z1,yaw,bx,bz)||hypot(X1-ox,Z1-oy)>.166)continue
   k.how6='곧게';set(X1,Z1,yaw,bx,bz);a.frozen=fz;return false}
  undo();a.frozen=fz+.125;stat.hit++;return false}
 function unstick(a,k){
  if(steer42){
   // Back off or steer the nose about the planted handle. Check both
   // the driver and the basket before accepting even a recovery step.
   for(const turn of [0,.08,-.08,.14,-.14])for(const d of (turn?[0,-.05,.05]:[-.05,.05])){
    const w=k.yaw+turn,s=sin(w),c=cos(w),x=k.bx+s*d,z=k.bz+c*d
    if(!bodyOk(x,z)||!clear31(a,k,x+s*L,z+c*L,w)||nav.nearest(x+s*L,z+c*L,.6)<0)continue
    const h=k.yaw+turn*.5
    if(!clear31(a,k,k.bx+sin(h)*(L+d*.5),k.bz+cos(h)*(L+d*.5),h))continue
    k.how6='끼임';step(a,k,x,z,w);return true
   }
   return false
  }
  for(let q=.05;q<=.6;q+=.05)for(let i=0;i<16;i++){const x=a.x+q*sin(i*PI/8),z=a.y+q*cos(i*PI/8);if(!nav.free(x,z,.30)||nav.nearest(x,z,.6)<0)continue;const u=min(1,.05/q);if(k)k.how6='끼임';step(a,k,k.bx+(x-a.x)*u,k.bz+(z-a.y)*u);return true}return false}
 // 그리는 몸: 사람은 손잡이 뒤, 카트는 그려진 사람 앞에 붙임(손과 안 떨어짐)
 X.walk=(a,dt,al,clock)=>{const k=a.cart7,keep=[a.x,a.y,a.px,a.py,a.a,a.pa],lp=(p,q)=>p+(q-p)*al,x=lp(k.bpx,k.bx),z=lp(k.bpz,k.bz),yaw=k.pyaw+arcOf(k.yaw-k.pyaw)*al
  a.x=k.bx;a.y=k.bz;a.px=k.bpx;a.py=k.bpz;a.a=k.yaw;a.pa=k.pyaw;const g=a.goal;if(hypot(a.x-a.px,a.y-a.py)>.049&&cos(atan2(a.x-a.px,a.y-a.py)-k.yaw)<.6)a.goal=null // 물러설 때 돌아서지 않게
  updateMotion(a,x,z,dt,al,clock);a.goal=g;[a.x,a.y,a.px,a.py,a.a,a.pa]=keep
  if(globalThis.People40)return People40.cart(a,k,dt,al,clock,L)
  if(steer42){a.rx=x;a.ry=z;a.ra=a.face38=yaw}
  const q=k.obj,ox=q.x,oz=q.z;q.yaw=yaw+arcOf(a.ra-yaw)*.5;q.x=a.rx+sin(q.yaw)*L;q.z=a.ry+cos(q.yaw)*L;k.roll=(k.roll+((q.x-ox)*sin(q.yaw)+(q.z-oz)*cos(q.yaw))/.061)%(2*PI);q.roll=k.roll||1e-4}
 // ───── 카트에 실은 봉투: 아이 자리(가져온 가방) · 바닥(계산한 봉투). 카트에 붙어 움직임
 const LOW={A01_paper_large:.406,A02_paper_small:.311,A03_grocery:.384,A04_fold_tote:.462,A05_cake:.277,A06_wine:.437}
 const bagSpot=(k,p,seat)=>seat?[0,.70+LOW[p.kind],-.21]:[(k.load.filter(q=>!q.seat).length%2)*.0,.392+LOW[p.kind],.10+.13*k.load.filter(q=>!q.seat).length]
 const reachBag={dir:[0,-.42,.907],grip:.95}
 api.loadBag=(k,p,seat,o=null)=>{const l=bagSpot(k,p,seat),q={p,seat,l,o:o||moving.add(p.kind,{r:.6,tint:p.tint}),at:o?{t:now(),p:[o.x,o.y,o.z],yaw:o.yaw}:null};k.load.push(q);ride(k,q);return q}
 function ride(k,q){const w=spotOf(k.obj,...q.l),yaw=k.obj.yaw;let u=1;if(q.at){u=min(1,(now()-q.at.t)/.3);if(u>=1)q.at=null}if(q.at){const e=u*u*(3-2*u);q.o.x=q.at.p[0]+(w[0]-q.at.p[0])*e;q.o.y=q.at.p[1]+(w[1]-q.at.p[1])*e;q.o.z=q.at.p[2]+(w[2]-q.at.p[2])*e;q.o.yaw=q.at.yaw+arcOf(yaw-q.at.yaw)*e}else{[q.o.x,q.o.y,q.o.z]=w;q.o.yaw=yaw}}
 function* unload(a,k){// 봉투를 다시 손에
  let side=-1;for(const q of k.load.splice(0)){const h=hand(a,side);h.to(now(),.55,{pin:.049,at:[q.o.x,q.o.y,q.o.z],...reachBag,tag:'봉투 꺼냄'});yield .57;moving.drop(q.o);const mine=(a.carry6||[]).filter(v=>v.side===side&&v.how==='hand').length;a.carry6=(a.carry6||[]).concat({...q.p,how:'hand',side,n:mine||undefined});h.to(now(),.45);yield .47;a.hand8=null;side=-side;if(a.carry6.some(v=>v.strap&&v.side===side))side=-1}}
 // ───── 세워 두는 곳. 줄(row) 하나 = 바닥 자리 + 앞으로 겹쳐 넣는 방향
 function yard(g){
  const long=g.d>g.w,rows=[];gone(g.id)
  if(/보관대/.test(g.label)){// 긴 쪽을 따라 한 줄. 막히지 않은 끝으로 드나듦
   for(const s of [1,-1]){const u=long?[sin(g.a)*s,cos(g.a)*s]:[cos(g.a)*s,-sin(g.a)*s],len=max(g.w,g.d),yaw=atan2(-u[0],-u[1]),at=q=>[g.x+u[0]*q,g.z+u[1]*q],e=len/2
    if([.2,.6,1,1.4].every(q=>nav.free(...at(e+q+.1),.285))&&nav.nearest(...at(e+1.1),1.2)>=0){rows.push({u,yaw,len,edge:at(e),root:at(-e+.5),cap:Math.floor((len-.98)/cfg.pitch)+1,list:[],in:true});break}}}
  else{// 짧은 쪽으로 여러 줄(한 줄에 두 대까지)
   const n=max(1,round(max(g.w,g.d)/.7));for(const s of [-1,1]){const u=long?[cos(g.a)*s,-sin(g.a)*s]:[sin(g.a)*s,cos(g.a)*s],v=[u[1],-u[0]],W=max(g.w,g.d),D=min(g.w,g.d),yaw=atan2(-u[0],-u[1]),ok=[]
    for(let i=0;i<n;i++){const w=((i+.5)/n-.5)*W,at=q=>[g.x+v[0]*w+u[0]*q,g.z+v[1]*w+u[1]*q];if([.35,.7,1.05].every(q=>nav.free(...at(D/2+q),.285)))ok.push({u,yaw,len:D,edge:at(D/2),root:at(-D/2+.50),cap:2,list:[],in:false})}
    if(ok.length){rows.push(...ok);break}}}
  if(!rows.length)return;const y={...g,rows,where:'stand:'+g.id};yards.push(y)
  for(const r of rows){r.yard=y;r.g=[ghost(),ghost()];const n=r.in?r.cap-1:0;for(let i=0;i<n;i++)r.list.push(make(y.where,...slotAt(r,i),r.yaw))}}
// 두 대째는 줄 밖으로 조금 나와 있으므로 남이 피해 가게 표시
 const guard=r=>{const g=r.g[0];if(!r.in&&r.list.length>1){const p=back(slotAt(r,1),r.yaw,.34);g.x=g.px=p[0];g.y=g.py=p[1];g.master=null;g.still7=true;nav.insert(g)}else nav.remove(g)}
 const slotAt=(r,i)=>[r.root[0]+r.u[0]*cfg.pitch*i,r.root[1]+r.u[1]*cfg.pitch*i]
  const gate=r=>r.in?[r.edge[0]+r.u[0]*.42,r.edge[1]+r.u[1]*.42]:[r.edge[0]+r.u[0]*.55,r.edge[1]+r.u[1]*.55] // 줄 앞에서 기다리는 자리
 const sum=n=>n.rows.reduce((s,r)=>s+r.list.length,0)
 api.fetch=a=>{let b=null,bd=1e9;for(const y of yards)for(const r of y.rows){if(!r.list.length||r.busy||r.wait7&&r.wait7.row7===r||!r.in)continue;const e=gate(r),d=hypot(e[0]-a.x,e[1]-a.y)+S.random()*6;if(d<bd&&nav.nearest(e[0],e[1],1.25)>=0){bd=d;b=r}}
  if(!b)return false;a.row7=b;b.wait7=a;b.gate??=[...gate(b),b.yaw,-1];S.go(a,'xCart',b.gate);return true}
 // 곧은 줄에서 앞뒤로 움직임(보관대 안은 걷는 칸 밖이라 길찾기를 안 씀). 걸음은 sim 의 박자(api.tick)에 맞춰 디딤
 function auto(a,fn){a.auto7=fn}
 function step(a,k,x,z,yaw=null){if(k){const c=[k.x-k.bx,k.z-k.bz];k.t7=S.time;k.px=k.x;k.pz=k.z;k.bpx=k.bx;k.bpz=k.bz;k.pyaw=k.yaw;k.bx=x;k.bz=z;if(yaw==null){k.x=x+c[0];k.z=z+c[1]}else{k.yaw=yaw;if(globalThis.People40||steer42){k.x=x+L*sin(yaw);k.z=z+L*cos(yaw)}}a.x=k.x;a.y=k.z;a.a=k.yaw;nav.insert(a);ghosts(k,a)}else{a.x=x;a.y=z;nav.insert(a)}}
 function* slide(a,to,v){let n=0;const was=a.slide7;a.slide7=true
  auto(a,()=>{const k=a.cart7,x=k?k.bx:a.x,z=k?k.bz:a.y,d=hypot(to[0]-x,to[1]-z);if(d<1e-4)return true
   const s=min(d,abs(v)*.125),ux=(to[0]-x)/d,uz=(to[1]-z)/d,nx=x+ux*s,nz=z+uz*s,q=k&&v>0?L+.25:.2,who=nav.near(x+ux*q,z+uz*q,a,.50);if(who&&!who.still7&&n++<240)return false
   // 보관대 안에서는 앞코만 보던 탓에, 뒤따르는 손잡이 쪽 사람이
   // 일행의 안전 간격 안으로 들어가 양쪽 모두 다음 걸음을 못 찾았다.
   // 그 한 걸음만 양보하고, 통로가 열린 뒤 같은 속도로 계속 민다.
   if(k&&v>0){
     const o=nav.near(nx,nz,a,.556)
     if(o?.party29&&hypot(o.x-nx,o.y-nz)<hypot(o.x-x,o.y-z)){
       o.escape29=atan2(o.x-nx,o.y-nz);o.evade29=o.stamp+4
       return false
     }
   }
   if(k&&n<240)for(const g of [...k.g,a]){const o=nav.near(g.x+ux*s,g.y+uz*s,a,.525);if(o&&!o.still7&&!o.ghost&&hypot(o.x-g.x-ux*s,o.y-g.y-uz*s)<hypot(o.x-g.x,o.y-g.y)-1e-6){n++;return false}} // 옆에 선 사람이 지나갈 때까지 기다림
   step(a,k,nx,nz);return false});yield null;a.slide7=was}
 function* take(a){const r=a.row7;if(r.busy&&r.busy!==a){a.row7=null;a.trip=null;X.roam(a);return} // 누가 넣고 나오는 중이면 자리를 비켜 줌
  const k=r.list.at(-1);if(!k){a.row7=null;yield* quit(a);return}
  r.busy=a;say(a,'xTakeCart');a.slide7=true;a.a=r.yaw;yield .35
  const c=slotAt(r,r.list.length-1),h=back(c,r.yaw,L);yield* slide(a,h,.8);yield .3
  {const p=a.carry6?.find(q=>q.how==='hand');if(p){const g=hand(a,p.side),w=spotOf(k.obj,...bagSpot(k,p,true));g.to(now(),.6,{pin:.049,at:w,...reachBag,tag:'가방 실음'});yield .6;a.carry6=a.carry6.filter(q=>q!==p);k.seat=true;api.loadBag(k,p,true);yield .05;g.to(now(),.3);yield .2}}
  r.list.pop();T.move(k.q,r.yard.where,'use:'+a.id);k.x=k.px=c[0];k.z=k.pz=c[1];hold(a,k);a.hands7=false;yield .45
  // 뒤로 빼기: 카트 코가 줄 밖으로 나올 때까지
  yield* slide(a,back([r.edge[0]+r.u[0]*.62,r.edge[1]+r.u[1]*.62],r.yaw,L),-.62)
  r.busy=null;a.row7=null;a.slide7=false;stat.taken++;globalThis.Audit36?.cartLog?.(a,'borrow');guard(r);yield .1;S.decide(a,'look')}
 function* quit(a){a.hands7=false;a.trip=null;S.decide(a,'look')}
 // ───── 매대 앞: 카트를 옆에 세움. 서는 자리 s 에서 매대와 나란히, 사람은 손잡이 뒤에서 몸만 돌림
 api.parkFor=s=>{if(s.park7!==undefined)return s.park7;s.park7=null;for(const g of [1,-1])for(const b of [0,.06,.12]){const t=[cos(s.a)*g,-sin(s.a)*g],n=[-sin(s.a)*b,-cos(s.a)*b],yaw=atan2(t[0],t[1]),x=s.x+n[0]+t[0]*L,z=s.z+n[1]+t[1]*L;if(rect(x,z,yaw,.012)&&nav.free(x,z,.29)&&!posts.some(q=>hypot(q[0]-x,q[1]-z)<.95||hypot(q[0]-s.x,q[1]-s.z)<.95)&&nav.nearest(x,z,1.25)>=0&&nav.free(s.x+n[0],s.z+n[1],.262))return s.park7=[x,z,yaw,-1]}return null}
 api.park=a=>{const s=a.touch7,p=api.parkFor(s);S.go(a,'xPark',p)}
 // 카트를 줄 방향에 맞춤: 손잡이 자리에서 제자리 돌기 → 곧게 밀기 → 줄 방향으로 돌기. 줄까지 거리를 가까운 것부터 여럿 봄.
 // 화면은 people40.js 것을, 시험은 거리 하나만 보는 다른 것을 써서 시험에서만 줄 앞에 100초씩 서 있었음(지하 1층 281,-39) → 여기 하나로
 function align42(k,r,L,clear){
  const {yaw:to,edge:e,u}=r
  for(const n of [.56,.66,.79,1,1.22,1.48,1.7,2.1,2.5]){
   let x=k.bx,z=k.bz,w=k.yaw,frames=[]
   const tx=e[0]+u[0]*n-sin(to)*L,tz=e[1]+u[1]*n-cos(to)*L,d=hypot(tx-x,tz-z),h=atan2(tx-x,tz-z)
   const turn=v=>{const m=Math.ceil(abs(v)/.105);for(let j=0;j<m;j++){w=arcOf(w+v/m);if(!clear(x,z,w))return false;frames.push([x,z,w])}return true}
   // 짧은 쪽으로 못 돌면(보관대 옆 벽) 반대쪽으로 크게 돎
   const pivot=yaw=>{const v=arcOf(yaw-w),w0=w,n0=frames.length;if(turn(v))return true;if(abs(v)<1.2)return false;w=w0;frames.length=n0;return turn(v-sign(v)*2*PI)}
   if(!pivot(h))continue
   const count=Math.ceil(d/.073);let ok=true
   for(let j=0;j<count;j++){x=k.bx+(tx-k.bx)*(j+1)/count;z=k.bz+(tz-k.bz)*(j+1)/count;if(!clear(x,z,h)){ok=false;break}frames.push([x,z,h])}
   if(ok&&pivot(to))return frames
  }
  return null
 }
 function* straighten(a,yaw){let n=0;a.slide7=true
  if(globalThis.People40||steer42){
   const k=a.cart7,clear=(x,z,w)=>bodyOk(x,z)&&rect(x+sin(w)*L,z+cos(w)*L,w)&&!mates(a,x+sin(w)*L,z+cos(w)*L,w,x,z)
   let stages=null,j=0,ready=false
   auto(a,()=>{
    if(n++>130)return true
    if(!stages){if(n%6!==1)return false;stages=align42(k,a.row7,L,clear);if(!stages)return false}
    if(j===stages.length){ready=true;return true}
    const [x,z,w]=stages[j]
    if(!clear(x,z,w))return false
    step(a,k,x,z,w);j++
    return false
   })
   yield null;a.slide7=false;return ready
  }
  auto(a,()=>{const k=a.cart7,t=arcOf(yaw-k.yaw);if(abs(t)<.004||n++>70)return true
   const y=arcOf(k.yaw+sign(t)*min(abs(t),.12)),bx=k.x-sin(y)*L,bz=k.z-cos(y)*L;if(!nav.free(bx,bz,.19)||!rect(k.x,k.z,y,-.015)||mates(a,k.x,k.z,y,bx,bz))return false
   step(a,k,bx,bz,y);return false});yield null;a.slide7=false;return abs(arcOf(yaw-a.cart7.yaw))<.02}
 api.back=a=>{const k=a.park7,h=back([k.x,k.z],k.yaw,L);S.go(a,'xGrab',[h[0],h[1],k.yaw,-1]);return true}
 api.giveBack=a=>{if(globalThis.Audit38B?.parkingAsk(a,S))return true;for(const y of yards)for(const r of y.rows)if(r.in&&r.busy&&r.busy!==a&&hypot(r.edge[0]-a.x,r.edge[1]-a.y)<2){X.roam(a);return true}/* 보관대에서 카트를 빼는 사람의 뒷길을 막고 서 있으면 30초 뒤 카트가 몸을 지나갔음(281,-39) → 잠깐 비켰다 옴 */
  const c7=a.cart7,narrow=c7&&(!nav.free(a.x,a.y,.75)||S.time<(c7.rest8||0)),behind=e=>narrow&&cos(atan2(e[0]-a.x,e[1]-a.y)-c7.yaw)<-.2/* 좁은 길에서 등 뒤의 줄을 고르면 카트를 못 돌려 137초 서 있었음(계산대 뒤 288,-18) */;let b=null,bd=1e9;for(const y of yards)for(const r of y.rows){if(r.list.length>=r.cap||r.busy&&r.busy!==a||r.in&&(a.tries7||0)<6)continue;const e=gate(r),d=hypot(e[0]-a.x,e[1]-a.y)+S.random()*3+r.list.length*2+(a.tries7||0)*(r.in?-6:4)+(r===a.rowMiss7&&a.rowMissN7>1?24:0)+(behind(e)?S.time<(c7.rest8||0)?40:16:0)/* 방금 못 넣은 줄은 뒤로: 같은 줄 앞에서 100초 되풀이했음(지하 1층 281,-39) */;if(d<bd){bd=d;b=r}}
  if(!b){S.stop(a,'xWait',10,1.5+S.random());return true}a.row7=b;{const q=b.in?.66:.56;b.aim??=[b.edge[0]+b.u[0]*q,b.edge[1]+b.u[1]*q,b.yaw,-1]};S.go(a,'xCartBack',b.aim);return true}
 function* put(a){const r=a.row7,k=a.cart7;say(a,'xPutCart');a.hands7=false
  if(r.busy||r.list.length>=r.cap){a.tries7=(a.tries7||0)+1;api.giveBack(a);return}
  r.busy=a;if(!(yield* straighten(a,r.yaw))){r.busy=null;a.rowMissN7=a.rowMiss7===r?(a.rowMissN7||0)+1:1;a.rowMiss7=r;a.tries7=(a.tries7||0)+1;api.giveBack(a);return}
  const c=slotAt(r,r.list.length);// 옆으로 조금 어긋난 것은 밀어 넣으며 맞춤
  yield* slide(a,back(c,r.yaw,L),.62);api.leave(a);a.slide7=a.hands7=true;yield* unload(a,k);k.seat=false;a.hands7=false;unghost(k);k.own=null;a.park7=null;place(k,c[0],c[1],r.yaw);r.list.push(k);T.move(k.q,'use:'+a.id,r.yard.where);k.items.length=0;stat.back++;globalThis.Audit36?.cartLog?.(a,'return');guard(r);yield .35
  if(r.in){const e=gate(r);yield* slide(a,e,-.8)}else if(!nav.free(a.x,a.y,.25)||nav.nearest(a.x,a.y,1.25)<0)yield* slide(a,back(r.edge,r.yaw,.8),-.7)
  r.busy=null;a.row7=null;a.slide7=false;a.tries7=0;a.rowMiss7=null;a.trip=null;S.decide(a,'sold')}
 // ───── sim 이 물어보는 곳
 // 카트를 세우는 순간부터는 카트 가운데가 아니라 손잡이 뒤의 몸으로 셈 → 그 자리에 남이 반 미터 안에 있으면 지나갈 때까지 카트를 잡고 기다림
 const leavePark=a=>{const c=a.cart7,o=c&&nav.near(c.bx,c.bz,a,.68);if(o&&!o.ghost&&Math.min(hypot(o.x-c.bx,o.y-c.bz),hypot(o.px-c.bx,o.py-c.bz))<.51&&(a.parkWait=(a.parkWait||0)+1)<24){S.stop(a,'xParkWait',10,.25);return true}a.parkWait=0;const s=a.touch7;api.leave(a);if(!s)S.decide(a,'look');else S.go(a,'browse',[s.x,s.z,s.a,-1]);return true}
 api.arrive=(a,k)=>{
  if(k==='xGarage38'){run(a,globalThis.Audit38B.travel(a,S,api.giveBack));return true}
  if(k==='xCart'){run(a,take(a));return true}
  if(k==='xPark')return leavePark(a)
  if(k==='xGrab'){hold(a,a.park7);S.decide(a,'look');return true}
  if(k==='xCartBack'){run(a,put(a));return true}
  if(a.cart7)a.a=a.cart7.yaw
  return false}
 api.finished=(a,k)=>k==='xParkWait'&&leavePark(a)
 api.retry=(a,k)=>{stat.retry[k]=(stat.retry[k]||0)+1
  if(k==='xGarage38'){globalThis.Audit38B.abortTrip(a);return api.giveBack(a)}
  if(k==='xCart'){a.row7=null;a.trip=null;X.roam(a);return true}
  if(k==='xCartBack'){a.tries7=(a.tries7||0)+1;S.stop(a,'xWait',10,.8+1.6*S.random());return true} // 계산 뒤에는 마켓 안으로 되돌아가지 않음(계산대 길에서 마주 막힘)
  if(k==='xPark'){X.roam(a);return true}
  if(k==='xGrab'){S.go(a,'xGrab',a.goal);return true}
  if(a.park7){S.release(a);return api.back(a)}
  if(a.cart7&&k==='stroll'){X.roam(a);return true}
  return false}
 api.slot=(k,i,size)=>{const h=size?size[1]/2:.06,c=k.seat?2+i%4:i%6,l=(i/(k.seat?4:6)|0)*.12;return [(c%2?1:-1)*.10,(c<2?.695:.392)+l+h,[-.205,-.205,-.01,-.01,.17,.17][c]]}
 api.tick=()=>{for(const a of S.active){
   if(a.state==='xGrab'&&a.goal&&(a.frozen>.2||a.blocked>1)&&hypot(a.goal[0]-a.x,a.goal[1]-a.y)<.14){a.goal=null;a.field=null;a.via=null;hold(a,a.park7);S.decide(a,'look');continue} // 손잡이 바로 뒤가 좁아 몇 cm 못 간 때
   if(a.auto7&&a.auto7()){a.auto7=null;wake(a)}const k=a.cart7;if(k&&k.t7!==S.time){k.t7=S.time;k.px=k.x;k.pz=k.z;k.bpx=k.bx;k.bpz=k.bz;k.pyaw=k.yaw;for(const g of k.g){g.px=g.x;g.py=g.y;g.stamp=a.stamp}}}}
 // 세운 카트는 그려진 자리에서 정한 자리로 스르르 맞춤(몇 cm)
 api.frame=t=>{for(const k of carts)for(const q of k.load)ride(k,q);for(const k of carts)if(k.ease&&!k.by){const q=k.obj,u=t>k.ease?1:.14;q.x+=(k.x-q.x)*u;q.z+=(k.z-q.z)*u;q.yaw+=arcOf(k.yaw-q.yaw)*u;if(u===1)k.ease=0}}
 api.slide=slide;api.carts=carts;api.yards=yards
 for(const g of F.gear||[])if(g.kind==='cart')yard(g)
 return api
}


// 기계 누르기: 주문 기계 · 주차 정산기 · 물품 보관함 · 물 받는 곳 · 분리수거. 기계 하나 = {종류, 자리틀 P(옆, 앞, 높이), 서는 자리, 쓰는 사람}. 한 기계에는 한 사람만.
// 손은 hands.js 로 화면의 진짜 자리를 짚음. 나온 종이·컵·맡긴 가방은 things.js 장부에 적힘.
function createMachines6(o){
 const {S,f,T,H,X,moving,ground:G,F,run,wake,say,done,box,sideTaken,hand}=o,{sin,cos,PI,min,max,hypot,abs}=Math,now=()=>o.now,M=[],lockers=[],api={use:{}},nav=f.nav
 const press={dir:[0,-.10,1],grip:.72},soft={dir:[0,-.25,.97],grip:.5}
 // ───── 기계 찾기
 function frame(g,a){return (u,v,h)=>[g.x+sin(a)*v+cos(a)*u,G+h,g.z+cos(a)*v-sin(a)*u]}
 function clearTo(x,z,a,v,edge){for(let t=.04;t<v-edge-.03;t+=.05)if(!nav.free(x-sin(a)*t,z-cos(a)*t,.012))return false;return true}
 function spot(P,a,u,vs,edge){for(const v of vs){const p=P(u,v,0);if(nav.free(p[0],p[2],.262)&&nav.nearest(p[0],p[2],1.25)>=0&&clearTo(p[0],p[2],a,v,edge))return [p[0],p[2],a+PI,-1]}return null}
 for(const g of F.gear||[]){let a=g.a,q=null
  if(g.kind==='kiosk'){const P=frame(g,a),st=spot(P,a,0,[.74,.8,.86],.33);if(st)q={P,st,front:.325}}
  else if(g.kind==='pay'){const P=frame(g,a),st=spot(P,a,0,[.46,.52,.58],.10);if(st)q={P,st,front:.06}}
  else if(g.kind==='lockpay'){const P=frame(g,a),st=spot(P,a,0,[.62,.66,.72],.17);if(st)q={P,st,front:.13}}
  else if(g.kind==='water'&&/수저/.test(g.label)){a=g.x<300?-PI/2:PI/2;const P=frame(g,a),st=spot(P,a,-.40,[.74,.8,.88],.41);if(st)q={P,st,front:.41}}
  else if(g.kind==='bin'){const P=frame(g,a),st=spot(P,a,.30,[.54,.6,.66],.22);if(st)q={P,st,front:.22}}
  else if(g.kind==='locker'){const P=frame(g,a);for(const i of [0,1]){const x=g.w*(i-.5)*.49,st=spot(P,a,x+.06,[.80,.86,.92],.30);if(st)for(const j of [1,2])lockers.push({type:'cell',P,st,a,x,j,z:.064+j*(g.h-.101)/3,wd:g.w*.477,hd:(g.h-.101)/3-.013,face:g.d/2,own:null,g})}continue}
  if(q)M.push({type:g.kind,g,a,user:null,...q})}
 const pick=(a,type,far=60)=>{let b=null,bd=far;for(const m of M)if(m.type===type&&!m.user){const d=hypot(m.st[0]-a.x,m.st[1]-a.y)+S.random()*5;if(d<bd){bd=d;b=m}}return b}
 function go(a,m,k){if(!m)return false;m.user=a;a.mach7=m;S.go(a,'xMach',[...m.st],a.hasBag?21:10);a.job7=k;return true}
 const free=a=>{for(const s of [-1,1])if(!sideTaken(a,s))return s;return 0}
 // ───── 언제 쓰나
 api.plan=(a,why)=>{
  if(why==='arrive'){a.park6=S.random()<.35;a.paid7=false;a.thirst7=S.random()<.22;a.lockWish=S.random()<.30}
  if(a.s||a.pair||box(a)||a.hand7||a.trip)return false
  const cup=a.carry6?.find(q=>q.how==='cup')
  if(cup&&S.random()<(cup.kind==='M04_cup'?.45:.16)&&go(a,pick(a,'bin',cup.kind==='M04_cup'?70:34),'bin'))return true
  if(a.lockWish&&why==='arrive'){a.lockWish=false;const q=a.carry6?.find(q=>q.how==='hand'&&!q.thing);if(q&&hypot(a.x-268,a.y+23)<48&&go(a,pick(a,'lockpay'),'keep'))return true}
  if(a.todo<=0){
   if(a.lock7)return go(a,pick(a,'lockpay',200),'fetch')||(S.walk(a),true) // 맡긴 것을 찾아야 나감
   if(a.park6&&!a.paid7&&free(a)&&go(a,pick(a,'pay'),'pay'))return true}
  if(a.thirst7&&free(a)&&!cup&&S.random()<.35){a.thirst7=false;if(go(a,pick(a,'water',40),'water'))return true}
  if(!a.ate&&!a.hasBag&&free(a)&&S.random()<.14&&f.shops.some(s=>s.food&&s.wait.some(p=>!p.owner))&&go(a,pick(a,'kiosk',45),'kiosk'))return true
  return false}
 // ───── 손으로 하는 것들
 const near=(m,st)=>({front:max(.02,hypot(st.rx-m.g.x,st.ry-m.g.z)-m.front),top:9})
 function* raise(a,h,d=.35){h.to(now(),d,{at:H.world(a,[h.side*.17,1.18,.30]),...soft});yield d}
 function* tap(a,h,m,L,rest=.35){for(const [u,hh] of L){const p=m.P(u,m.front+.010,hh),q=m.P(u,m.front+.09,hh+.02);h.to(now(),.34,{at:q,...press,tag:'화면'});yield .36;h.to(now(),.13,{at:p,...press,tag:'화면'});yield .17;api.touched=(api.touched||0)+1;m.lit=now();h.to(now(),.13,{at:q,...press});yield .15+S.random()*rest}}
 function* lower(h,d=.5){h.to(now(),d);yield d+.02}
 function* card(a,h,m,u,v,hh){// 카드를 꺼내 대고 도로 넣음
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.98,.10]),dir:[0,-.7,.7],grip:.8});yield .42;const c=moving.add('M03_card',{r:.2});c.hold={h,a,pin:.034,yaw:0,pitch:-.35,up:.022};h.to(now(),.5,{at:m.P(u,v+.03,hh),dir:[0,-.2,.98],grip:.8,tag:'카드'});yield .52+.9
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.98,.10]),dir:[0,-.7,.7],grip:.8});yield .42;moving.drop(c)}
 function* slip(a,h,m,u,v,hh,yaw){// 종이가 나와 집어 넣음
  const s=T.take('slips','slip','slot:'+m.g.id),p=m.P(u,v,hh),q=moving.add('M02_slip',{x:p[0],y:p[1]+.05,z:p[2],yaw,pitch:.25,size:[1,.05,1],r:.2});q.grow={t:now(),d:.7,y:p[1]+.05,to:p[1]-.03};yield .75;q.grow=null;q.size=null
  h.to(now(),.42,{at:[p[0],p[1]-.10,p[2]],dir:[0,-.35,.94],grip:.85,tag:'종이'});yield .44;q.hold={h,a,pin:.045,yaw:0,pitch:-.45,up:.065};T.move(s,'slot:'+m.g.id,'hand:'+a.id)
  h.to(now(),.5,{at:H.world(a,[h.side*.10,1.12,.32]),dir:[-h.side*.3,.35,.88],grip:.85});yield .5+1.1 // 들여다봄
  h.to(now(),.4,{at:H.world(a,[h.side*.19,.95,.10]),dir:[0,-.8,.6],grip:.8});yield .42;moving.drop(q);T.move(s,'hand:'+a.id,'pocket:'+a.id)}
 const count=k=>api.use[k]=(api.use[k]||0)+1
 function leave(a,m){m.user=null;a.mach7=null;done(a)}
 // ① 주문 기계 → 번호표 → 음식 나오기를 기다리는 자리로(그 뒤는 푸드홀 그대로)
 function* kiosk(a,m){const h=hand(a,free(a)||-1);yield .35;yield* raise(a,h);yield* tap(a,h,m,[[-.14,1.30],[.14,1.12],[.15,.90],[.2,.86]].map(([u,q])=>[u,q]),.5)
  yield* card(a,h,m,.0,m.front+.02,.86);yield* slip(a,h,m,-.05,m.front+.05,.60,m.a);yield* lower(h);count('주문 기계');leave(a,m)
  const s=f.shops.filter(s=>s.food&&s.wait.some(p=>!p.owner)).sort((p,q)=>(p.fifo.length+p.waiting.length)-(q.fifo.length+q.waiting.length)+S.random()*2-1)[0]
  if(!s){S.decide(a,'look');return}const w=s.wait.find(p=>!p.owner);a.s=s;a.chain=7;a.ate=true;a.hasBag=false;S.book(a,w);S.go(a,'findBell',w)}
 // ② 주차 정산기: 차 번호 네 자리 → 카드 → 영수증
 function* pay(a,m){const h=hand(a,free(a)||-1);yield .35;yield* raise(a,h);yield* tap(a,h,m,[0,1,2,3].map(()=>[.107+(~~(S.random()*3))*.036,1.355+~~(S.random()*3)*.045]),.15);yield* tap(a,h,m,[[-.06,1.31]],.3)
  yield* card(a,h,m,-.12,.06,1.06);yield* slip(a,h,m,0,.05,.83,m.a);yield* lower(h);a.paid7=true;count('정산기');leave(a,m);S.decide(a,'look')}
 // ③ 보관함: 기계에서 칸을 고르고 → 그 칸 문이 열림 → 넣고 닫음 / 찾을 때는 거꾸로
 function* lockpay(a,m,k){const h=hand(a,free(a)||1);yield .35;yield* raise(a,h);yield* tap(a,h,m,k==='keep'?[[-.08,1.32],[.08,1.20],[0,1.12]]:[[-.09,1.30],[0,1.22],[.09,1.30],[0,1.12]],.3)
  if(k==='keep')yield* card(a,h,m,-.08,m.front+.01,.95);yield* lower(h,.4);leave(a,m)
  if(k==='keep'){const L=lockers.filter(c=>!c.own&&!lockers.some(d=>d!==c&&d.g===c.g&&d.busy)&&(c.j===1||a.stature>1.02)),c=L[~~(S.random()*L.length)];if(!c){S.decide(a,'look');return}c.own=a;a.lock7={c,q:null}}
  const c=a.lock7.c;c.busy=a;S.go(a,'xLock',[...c.st]);a.job7=k}
 const cellAt=(c,u,v,h)=>c.P(c.x+u,c.face+v,c.z+h)
 function* cell(a,k){const c=a.lock7.c,q=k==='keep'?a.carry6?.find(q=>q.how==='hand'&&!q.thing):null,bs=k==='keep'?(q?.side||-1):-1,h=hand(a,-bs);say(a,'xLock');yield .35
  // 열린 자리는 검은 안쪽, 문짝은 왼쪽 경첩으로 돌아 열림
  const w=c.wd,H1=c.hd,yaw=c.a,hin=cellAt(c,-w/2,.006,0),dark=moving.add('M07_slab',{size:[w-.012,H1-.012,.004],yaw,tint:[.012,.014,.018,1],show:false}),door=moving.add('M07_slab',{size:[w,H1,.018],yaw,tint:[.40,.485,.52,1],show:false}),pad=moving.add('M07_slab',{size:[.061,.115,.03],yaw,tint:[.03,.05,.12,1],show:false})
  const D={dark,door,pad,c,t:now(),from:0,to:0,d:.5,hin,w,yaw};;[dark.x,dark.y,dark.z]=cellAt(c,-w/2+.006,.004,.006);c.door=D;const edge=(ang,pull=.045)=>{const u=-w/2+(w*.86)*cos(ang),v=.02+pull+(w*.86)*sin(ang);return cellAt(c,u,v,.32)}
  h.to(now(),.5,{at:edge(0,.03),dir:[0,-.1,1],grip:.7,tag:'보관함 문'});yield .5;dark.show=door.show=pad.show=true;D.t=now();D.from=0;D.to=1.75;D.d=.75;for(let i=1;i<=3;i++){h.to(now(),.25,{at:edge(1.75*i/3*.72),dir:[-.1*h.side,-.1,.99],grip:.7});yield .25}
  h.to(now(),.35);yield .3
  if(k==='keep'&&q){const g=hand2(a,bs),low=X.bagLow(q.kind),mid=cellAt(c,0,.17,low+.06),deep=cellAt(c,0,-.30,low+.03);g.to(now(),.6,{pin:.049,at:mid,dir:[0,-.3,.95],grip:.95,tag:'보관함'});yield .62
   a.carry6=a.carry6.filter(v=>v!==q);const b=moving.add(q.kind,{x:mid[0],y:mid[1],z:mid[2],yaw,tint:q.tint,r:.6});b.slide={t:now(),d:.55,from:mid,to:deep};g.to(now(),.5,{pin:.049,at:cellAt(c,0,-.02,low+.05),dir:[0,-.3,.95],grip:.95});yield .56;moving.drop(b);a.lock7.q=q;count('보관함에 맡김');g.to(now(),.45);yield .45;a.hand8=null}
  else if(a.lock7.q){const q2=a.lock7.q,s=free(a)||-1,g=hand2(a,s),low=X.bagLow(q2.kind),mid=cellAt(c,0,.17,low+.06),deep=cellAt(c,0,-.30,low+.03);g.to(now(),.55,{pin:.049,at:cellAt(c,0,-.02,low+.05),dir:[0,-.3,.95],grip:.95,tag:'보관함'});yield .57
   const b=moving.add(q2.kind,{x:deep[0],y:deep[1],z:deep[2],yaw,tint:q2.tint,r:.6});b.slide={t:now(),d:.5,from:deep,to:mid};g.to(now(),.5,{pin:.049,at:mid,dir:[0,-.3,.95],grip:.95});yield .52;moving.drop(b);a.carry6=(a.carry6||[]).concat({...q2,side:s});g.to(now(),.5);yield .5;a.hand8=null;count('보관함에서 찾음')}
  const h2=hand2(a,-bs);h2.to(now(),.45,{at:edge(1.2),dir:[0,-.1,1],grip:.4});yield .45;D.t=now();D.from=1.75;D.to=0;D.d=.6;for(let i=1;i<=3;i++){h2.to(now(),.2,{at:edge(1.26*(1-i/3),.03),dir:[0,-.1,1],grip:.3});yield .2}
  yield .05;h2.to(now(),.4);yield .15;c.door=null;for(const v of [dark,door,pad])moving.drop(v);yield .25;c.busy=null;if(k!=='keep'){c.own=null;a.lock7=null}else if(!a.lock7.q){c.own=null;a.lock7=null}
  done(a);S.decide(a,'look')}
 function hand2(a,s){return a.hand8=a.hand8&&a.hand8.side===s?a.hand8:H.make(a,s)}
 // 컵을 옆에서 감싸 쥠: 컵 가운데가 p 에 오게. 컵은 손 방향을 따라 같이 옮겨 다님(store6 의 hold.cup 과 같은 셈)
 const CUP={back:.055,side:.044}
 function cupHold(a,s,p,d,tag){const l=hypot(d[0],d[2])||1,n=[-s*d[2]/l*CUP.side,s*d[0]/l*CUP.side],c=cos(a.ra),q=sin(a.ra);return {pin:CUP.back,at:[p[0]-(c*n[0]+q*n[1]),p[1],p[2]-(c*n[1]-q*n[0])],dir:d,grip:.55,tag}}
 // ④ 물: 컵을 하나 집어 받고, 두 모금 마신 뒤 들고 감(다 마시면 분리수거로)
 function* water(a,m){const s=!sideTaken(a,-1)?-1:1,h=hand(a,s);yield .35;const c0=m.P(-.235,.21,1.058),T0=T.take('cups','cup','hand:'+a.id),D0=[-s*.25,-.05,.97],cupTo=(p,d=D0,tag='컵')=>cupHold(a,s,p,d,tag)
  yield* raise(a,h);h.to(now(),.45,cupTo(c0));yield .47;const o6=moving.add('M04_cup',{x:c0[0],y:c0[1],z:c0[2],yaw:a.ra,r:.2});o6.hold={h,a,cup:1}
  const tap0=m.P(-.63,.345,1.02);h.to(now(),.3,cupTo([c0[0],c0[1]+.12,c0[2]]));yield .3;h.to(now(),.5,cupTo(tap0,D0,'물 꼭지'));yield .55
  const w=m.P(-.63,.345,1.115),wj=moving.add('M09_water',{x:w[0],y:w[1],z:w[2],size:[1,.085,1],r:.2});yield 1.7;moving.drop(wj)
  for(let i=0;i<2;i++){h.to(now(),.6,cupTo(H.world(a,[0,1.478,.168]),[-s*.72,.42,.55],'마심'));o6.drink=now();yield .6+.7;h.to(now(),.45,cupTo(H.world(a,[s*.12,1.12,.34])));yield .7}
  moving.drop(o6);a.carry6=(a.carry6||[]).concat({kind:'M04_cup',how:'cup',side:s,cup7:T0});h.to(now(),.25,{at:H.world(a,[s*.165,1.085,.375]),dir:[-s*.24,.10,.96],grip:.5});yield .3;a.hand8=null;a.reach6=null;count('물');leave(a,m);S.decide(a,'look')}
 // ⑤ 분리수거: 든 컵을 구멍 위에서 놓음
 function* bin(a,m){const q=a.carry6?.find(q=>q.how==='cup');yield .35;if(!q){leave(a,m);S.decide(a,'look');return}const s=q.side,h=a.hand8=H.make(a,s,{p:[s*.165,1.085,.375],d:H.K.unit([-s*.24,.10,.96]),g:.5})
  const hole=m.P(.30,.0,1.16),o6=moving.add(q.kind,{yaw:a.ra,r:.2});o6.hold={h,a,cup:1};a.carry6=a.carry6.filter(v=>v!==q);h.to(now(),.7,cupHold(a,s,hole,[-s*.24,-.05,.96],'분리수거'))
  yield .74;o6.hold=null;o6.fall={t:now(),y:o6.y};if(q.cup7)T.move(q.cup7,'hand:'+a.id,'bin:'+m.g.id);else T.shift('컵','버린 컵');h.to(now(),.5);yield .5;moving.drop(o6);yield .05;m.n=(m.n||0)+1;count('분리수거');leave(a,m);S.decide(a,'look')}
 const JOB={kiosk,pay,water,bin}
 api.arrive=(a,k)=>{if(k==='xMach'){const m=a.mach7;say(a,'xMach');a.a=m.st[2];run(a,m.type==='lockpay'?lockpay(a,m,a.job7):JOB[m.type](a,m));return true}if(k==='xLock'){run(a,cell(a,a.job7));return true}return false}
 api.retry=(a,k)=>{if(k==='xMach'){if(a.mach7)a.mach7.user=null;a.mach7=null;S.walk(a);return true}if(k==='xLock'){S.go(a,'xLock',a.goal);return true}return false}
 api.clear=a=>{if(a.mach7)a.mach7.user=null;a.mach7=null;for(const q of a.carry6||[])if(q.cup7){T.put(q.cup7,'hand:'+a.id,'out');q.cup7=null}for(const v of [...T.items.values()])if(v.where==='pocket:'+a.id)T.put(v,v.where,'out')}
 // 움직이는 조각들
 const ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
 api.frame=t=>{
  for(const c of lockers){const D=c.door;if(!D)continue;const ang=D.from+(D.to-D.from)*ez((t-D.t)/D.d),y=D.yaw-ang;D.door.yaw=y;[D.door.x,D.door.y,D.door.z]=D.hin;D.pad.yaw=y;const e=D.w*.72;D.pad.x=D.hin[0]+cos(y)*e;D.pad.z=D.hin[2]-sin(y)*e;D.pad.y=D.hin[1]+.196}
  for(const q of moving.all){
   if(q.slide){const u=ez((t-q.slide.t)/q.slide.d);[q.x,q.y,q.z]=q.slide.from.map((v,i)=>v+(q.slide.to[i]-v)*u)}
   if(q.fall){const u=t-q.fall.t;q.y=q.fall.y-4.9*u*u;if(q.y<G+.6)q.show=false}
   if(q.grow){const u=ez((t-q.grow.t)/q.grow.d);q.size=[1,.05+.95*u,1];q.y=q.grow.y+(q.grow.to-q.grow.y)*u}
   if(q.drink!=null){const u=t-q.drink;q.pitch=u>.45&&u<1.35?-.75*Math.sin(PI*(u-.45)/.9):0}}}
 T.stock('slips',9999);T.stock('cups',9999);T.stock('컵',9999)
 api.list=M;api.lockers=lockers
 return api
}


// 배경에 굳어 있는 문짝 떼기(4~17층). 문 자리 안의 그림 조각 가운데 문짝만 골라 제자리에서 돌리거나 밀어 둠 → 그리기 횟수·모양·색 그대로, 층 파일은 안 고침.
// b = 조각의 네모 [문 길이 쪽 T0, 두께 쪽 D0, 높이 Y0, T1, D1, Y1](문 가운데·바닥 기준 m). 문틀·위 가로대·바닥 레일·표지·벽 조각이면 false
function leafPart6(w,b){
 const [t0,d0,y0,t1,d1,y1]=b,h=w/2,{abs,max,min}=Math,edge=max(abs(t0),abs(t1)),inner=t0<=0&&t1>=0?0:min(abs(t0),abs(t1)),D=max(abs(d0),abs(d1)),W=t1-t0
 if(edge>h+.0015||y1<.03||y1>2.42||D>.18)return false // 문틀·벽·바닥 레일
 if(W<.004&&inner>h-.013)return false // 문틀에 붙은 벽 마감 면
 const full=t0<-h+.004&&t1>h-.004 // 문 폭을 다 덮는 것: 위 가로대·바닥 레일
 if(full&&(y0>1.9||y1<.05))return false
 if(y0>=2.05&&(W<.4*h||D>.056||d1-d0>.09))return false // 표지·매다는 고리
 if(d1-d0<.002&&y1-y0<.002&&y0>1.1)return false // 문틀 밑면
 return true}

// 화면: C = 층 장면(B5.C), L = [{q, e}] 움직일 문. 돌려주는 것 = 문마다 set(각 또는 열린 정도), 배경이 다시 채워질 때 again(), 되돌리기 dispose()
function createLeaves6(T,C,L,G){
 const {sin,cos,abs,min,max,hypot,floor,sign,round}=Math,M=new T.Matrix4(),V=new T.Vector3(),cells=new Map(),cell=(x,z)=>(floor(x/2)+512)*4096+floor(z/2)+512,rows=[]
 const loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]],wld=(q,t,n)=>[q.x+q.u[0]*t+q.n[0]*n,q.z+q.u[1]*t+q.n[1]*n]
 for(const q of L){const r={q,parts:[],key:''},R=q.w/2+.3;rows.push(r);const seen=new Set();for(let a=-R;a<=R;a+=.5)for(const n of [-.4,0,.4]){const [x,z]=wld(q,a,n),k=cell(x,z);if(seen.has(k))continue;seen.add(k);(cells.get(k)||cells.set(k,[]).get(k)).push(r)}}
 const boxOf=(q,P)=>{const b=[9,9,9,-9,-9,-9];for(const p of P){const [t,n]=loc(q,p[0],p[2]),y=p[1]-G;b[0]=min(b[0],t);b[1]=min(b[1],n);b[2]=min(b[2],y);b[3]=max(b[3],t);b[4]=max(b[4],n);b[5]=max(b[5],y)}return b}
 const isLeaf=(q,b)=>leafPart6(q.w,b)
 const near=(x,z)=>cells.get(cell(x,z))
 // ── 묶인 그림(꼭짓점)
 function verts(mesh,ids,r,b,item){const P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal,n=ids.length,p=new Float32Array(n*3),m=N&&new Float32Array(n*3);ids.forEach((v,i)=>{p[i*3]=P.getX(v);p[i*3+1]=P.getY(v);p[i*3+2]=P.getZ(v);if(m){m[i*3]=N.getX(v);m[i*3+1]=N.getY(v);m[i*3+2]=N.getZ(v)}});r.parts.push({mesh,ids,p,m,b,item,o:mesh.matrixWorld.elements})}
 function soup(mesh,from,to){// 같은 자리 꼭짓점을 나눠 가진 세모끼리 한 조각
  const g=mesh.geometry,P=g.attributes.position,I=g.index?.array,o=mesh.matrixWorld.elements,tris=new Map(),W=i=>[P.getX(i)*o[0]+o[12],P.getY(i)+o[13],P.getZ(i)*o[10]+o[14]]
  for(let i=from;i+2<to;i+=3){const a=I?I[i]:i;if(I&&a===I[i+1])continue;const H=near(P.getX(a)+o[12],P.getZ(a)+o[14]);if(!H)continue;const y=P.getY(a)+o[13]-G;if(y<-.05||y>2.6)continue;for(const r of H)(tris.get(r)||tris.set(r,[]).get(r)).push([a,I?I[i+1]:i+1,I?I[i+2]:i+2])}
  for(const [r,list] of tris){const id=new Map(),par=[],fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},of=v=>{const k=round(P.getX(v)*1000)+','+round(P.getY(v)*1000)+','+round(P.getZ(v)*1000);let j=id.get(k);if(j==null){j=par.length;par.push(j);id.set(k,j)}return j}
   for(const t of list){const a=fd(of(t[0]));for(const v of [t[1],t[2]]){const c=fd(of(v));if(c!==fd(a))par[c]=fd(a)}}
   const S=new Map();for(const t of list){const k=fd(of(t[0])),s=S.get(k)||S.set(k,new Set()).get(k);for(const v of t)s.add(v)}
   for(const s of S.values()){const ids=[...s],b=boxOf(r.q,ids.map(W));if(isLeaf(r.q,b))verts(mesh,ids,r,b,null)}}}
 C.scene.updateMatrixWorld(true)
 const packed=new Set()
 for(const {mesh,g,indices,ranges} of C.packed||[]){packed.add(mesh);if(!/^R11 (solid|glass)/.test(mesh.name))continue;const P=g.attributes.position,o=mesh.matrixWorld.elements
  for(const a of ranges){const H=near(a.x+o[12],a.z+o[14]);if(!H||a.y+o[13]-G>3.9||a.y+o[13]-G<-.2)continue
   const s=new Set();for(let i=a.start;i<a.start+a.L;i++)s.add(indices[i]);const ids=[...s];for(const r of H){const b=boxOf(r.q,ids.map(v=>[P.getX(v)+o[12],P.getY(v)+o[13],P.getZ(v)+o[14]]));if(isLeaf(r.q,b))verts(mesh,ids,r,b,a)}}}
 // ── 상자 여러 개를 한 번에 그리는 것: 자리표가 다시 채워질 때마다 닫힌 자리를 지금 자리로 바꿔 넣음
 const banks=[]
 function bank(mesh){mesh.geometry.computeBoundingBox();const B=mesh.geometry.boundingBox,A=mesh.instanceMatrix.array,k={mesh,by:new Map(),old:mesh.setMatrixAt,no:new Set()},W=mesh.matrixWorld,iv=new T.Matrix4().copy(W).invert(),key=(a,i)=>round(a[i+12]*500)+','+round(a[i+13]*500)+','+round(a[i+14]*500)+','+round((a[i]+a[i+2])*300)+','+round(a[i+5]*500)
  k.look=(a,i)=>{const H=near(a[i+12]+W.elements[12],a[i+14]+W.elements[14]);if(!H)return null;const id=key(a,i);let p=k.by.get(id);if(p)return p;if(k.no.has(id))return null
   M.fromArray(a,i).premultiply(W);const pts=[];for(let c=0;c<8;c++){V.set(c&1?B.max.x:B.min.x,c&2?B.max.y:B.min.y,c&4?B.max.z:B.min.z).applyMatrix4(M);pts.push([V.x,V.y,V.z])}
   for(const r of H){const b=boxOf(r.q,pts);if(!isLeaf(r.q,b))continue;p={bank:k,b,C:Float32Array.from(a.subarray?a.subarray(i,i+16):a.slice(i,i+16)),now:null,W,iv};p.now=p.C;r.parts.push(p);r.fit=null;k.by.set(id,p);return p}k.no.add(id);return null}
  const boxes=mesh.userData.boxes27;if(boxes){for(const b of boxes){const p=k.look(b.arr,0);if(p)(p.box??=[]).push([b,b.v.clone()])}}/* 같은 자리 상자가 목록에 여러 번 든 것(가까이·멀리 보기용)도 모두 */else for(let j=0;j<mesh.count;j++)k.look(A,j*16)
  mesh.setMatrixAt=function(j,m){const p=k.look(m.elements,0);if(!p||p.now===p.C)return k.old.call(this,j,m);M.fromArray(p.now);k.old.call(this,j,M)};banks.push(k)}
 // ── 이름 없는 낱 그림 하나가 통째로 문짝인 것(11층 42번·5층 51번 직원 카드문: 묶음에도 상자 목록에도 안 든 판 하나 → 전에는 못 찾아 '못 이은 문'이었음, 12/27). 그림 자체의 자리를 옮김
 function whole(mesh){const g=mesh.geometry;if((g.index?g.index.count:g.attributes.position.count)>432)return;let up=mesh;for(;up;up=up.parent)if(!up.visible)return;if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox,W=mesh.matrixWorld,pts=[];for(let c=0;c<8;c++){V.set(c&1?B.max.x:B.min.x,c&2?B.max.y:B.min.y,c&4?B.max.z:B.min.z).applyMatrix4(W);pts.push([V.x,V.y,V.z])}
  const H=near((pts[0][0]+pts[7][0])/2,(pts[0][2]+pts[7][2])/2);if(!H)return;for(const r of H){const b=boxOf(r.q,pts);if(!isLeaf(r.q,b)||b[5]-b[2]<.6)continue;r.parts.push({whole:mesh,b,W0:W.clone(),L0:mesh.matrix.clone(),auto:mesh.matrixAutoUpdate});r.fit=null;return}}
 C.scene.traverse(o=>{if(!o.isMesh||packed.has(o))return;if(o.isInstancedMesh){if(/cabinetry|cube|finishes/.test(o.name))bank(o)}else if(/^\d+F · (glass|finish|pane)/.test(o.name)&&o.geometry.attributes.position)soup(o,0,o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count);else if(!o.name&&o.geometry?.attributes?.position)whole(o)})
 // ── 짝 나누기·미닫이 거리
 function fit(r){const q=r.q,mid=p=>(p.b[0]+p.b[3])/2,slab=r.parts.filter(p=>p.b[5]-p.b[2]>1&&p.b[3]-p.b[0]>.3*q.w/2);r.fit=true;r.two=q.pair>1
  for(const p of r.parts){p.j=r.two?mid(p)<0?-1:1:0;if(!(q.slide||q.kind==='slide'))continue;const dir=r.two?p.j:q.go||1
   const own=slab.filter(s=>!r.two||(mid(s)<0?-1:1)===p.j).sort((a,b)=>{const A=mid(p)<a.b[0]-.02||mid(p)>a.b[3]+.02?1:0,B=mid(p)<b.b[0]-.02||mid(p)>b.b[3]+.02?1:0,D=s=>abs((s.b[1]+s.b[4])/2-(p.b[1]+p.b[4])/2);return A-B||D(a)-D(b)})[0]
   p.shift=own?dir*(q.w/2+(own.b[3]-own.b[0])/2-.03)-mid(own):dir*q.w*.95/(r.two?2:1)}
  if(q.half){r.slab=r.parts.find(p=>p.ids&&p.b[0]<-q.w/2+.02&&p.b[3]>q.w/2-.02&&p.b[5]>2);r.line=r.parts.find(p=>p.ids&&p!==r.slab&&p.b[5]>2&&p.b[3]-p.b[0]<.05&&p.ids.length===r.slab?.ids.length)}}
 // 조각을 돌리거나 밂: th 라디안(여닫이, 부호 = 열리는 쪽) 또는 미닫이 0~1
 const mover=(q,j,p,v)=>{if(q.slide||q.kind==='slide'){return [(t,n)=>[t+p.shift*v,n],0]}
  const l=j||q.leaf||q.h||-1,h=q.hu??l*(q.w/2-.042),c=cos(v),s=sin(v);return [(t,n)=>{const a=(h-t)*l;return [h-l*(a*c-n*s),a*s+n*c]},(a,n)=>{a*=-l;return [-l*(a*c-n*s),a*s+n*c]}]}
 const dirty=new Set()
 function place(p,q,j,v){const zero=!(abs(v)>1e-4),[F,R]=mover(q,j,p,v)
  if(p.whole){const m=p.whole;if(zero){m.matrix.copy(p.L0);m.matrixAutoUpdate=p.auto}else{const O=wld(q,...F(...loc(q,0,0))),X=wld(q,...F(...loc(q,1,0))),Z=wld(q,...F(...loc(q,0,1)));M.set(X[0]-O[0],0,Z[0]-O[0],O[0],0,1,0,0,X[1]-O[1],0,Z[1]-O[1],O[1],0,0,0,1);const c=new T.Matrix4().copy(p.W0).premultiply(M);if(m.parent)c.premultiply(new T.Matrix4().copy(m.parent.matrixWorld).invert());m.matrixAutoUpdate=false;m.matrix.copy(c)}m.updateMatrixWorld(true);return}
  if(p.ids){const g=p.mesh.geometry,P=g.attributes.position,N=g.attributes.normal,o=p.o;if(p.item){p.item.closed0??=p.item.closed;p.item.closed=zero&&p.item.closed0}
   for(let i=0;i<p.ids.length;i++){const k=i*3,id=p.ids[i];if(zero){P.setXYZ(id,p.p[k],p.p[k+1],p.p[k+2]);if(p.m)N.setXYZ(id,p.m[k],p.m[k+1],p.m[k+2]);continue}
    const [t,n]=loc(q,p.p[k]+o[12],p.p[k+2]+o[14]),[x,z]=wld(q,...F(t,n));P.setXYZ(id,x-o[12],p.p[k+1],z-o[14])
    if(p.m&&R){const a=p.m[k]*q.u[0]+p.m[k+2]*q.u[1],b=p.m[k]*q.n[0]+p.m[k+2]*q.n[1],[c,d]=R(a,b);N.setXYZ(id,c*q.u[0]+d*q.n[0],p.m[k+1],c*q.u[1]+d*q.n[1])}}
   dirty.add(P);if(p.m&&R)dirty.add(N)}
  else{const was=p.now;if(zero)p.now=p.C;else{const O=wld(q,...F(...loc(q,0,0))),X=wld(q,...F(...loc(q,1,0))),Z=wld(q,...F(...loc(q,0,1)));M.set(X[0]-O[0],0,Z[0]-O[0],O[0],0,1,0,0,X[1]-O[1],0,Z[1]-O[1],O[1],0,0,0,1);const c=new T.Matrix4().fromArray(p.C).premultiply(p.W).premultiply(M).premultiply(p.iv);p.now=Float32Array.from(c.elements)}
   if(p.box){const N=p.now;for(const [b,v0] of p.box){for(let i=0;i<16;i++)b.arr[i]=N[i];b.v.set(v0.x+N[12]-p.C[12],v0.y+N[13]-p.C[13],v0.z+N[14]-p.C[14])}return} // 층이 장마다 자리표를 새로 쓰는 상자(15층): 원본 자리와 가려 빼기용 가운데를 고침 → 앞면 고르기·칸 바꾸기는 층의 같은 코드가 함
   const A=p.bank.mesh.instanceMatrix.array,n=p.bank.mesh.count,hit=i=>abs(A[i+12]-was[12])<2e-4&&abs(A[i+13]-was[13])<2e-4&&abs(A[i+14]-was[14])<2e-4&&abs(A[i+5]-was[5])<2e-4&&abs(A[i]-was[0])<2e-4;let j=p.at??-1;if(!(j>=0&&j<n&&hit(j*16))){j=-1;for(let i=0;i<n;i++)if(hit(i*16)){j=i;break}}p.at=j;if(j>=0){A.set(p.now,j*16);dirty.add(p.bank.mesh.instanceMatrix)}}}
 // 두 짝이 한 판으로 그려진 카드문: 가운데 줄 조각을 여는 짝으로 쓰고, 큰 판은 남은 반쪽으로 줄임
 function halves(r,j,v){const {slab:s,line:l,q}=r;if(!s||!l)return;const g=s.mesh.geometry,at=g.attributes,cp=['color','finish'].map(k=>at[k]).filter(Boolean);l.keep??=cp.map(a=>l.ids.map(i=>Array.from({length:a.itemSize},(_,c)=>a.array[i*a.itemSize+c])))
  const half=(p,k)=>{const o=p.o,t=loc(q,p.p[k]+o[12],p.p[k+2]+o[14]);return t}
  if(!v){place(s,q,0,0);place(l,q,0,0);cp.forEach((a,c)=>{l.ids.forEach((i,k)=>a.array.set(l.keep[c][k],i*a.itemSize));dirty.add(a)});return}
  const set=(p,k,t,n,y)=>{const [x,z]=wld(q,t,n);p.mesh.geometry.attributes.position.setXYZ(p.ids[k],x-p.o[12],y,z-p.o[14])},[F]=mover(q,j,s,v)
  for(let k=0;k<s.ids.length;k++){const [t,n]=half(s,k*3);set(s,k,t*j>0?-.003*j:t,n,s.p[k*3+1]);const [a,b]=half(l,k*3),T0=a>0?1:-1,t2=T0*j>0?j*(q.w/2-.006):.003*j,n2=(b>0?1:-1)*.037;set(l,k,...F(t2,n2),l.p[k*3+1]);cp.forEach(a=>{for(let c=0;c<a.itemSize;c++)a.array[l.ids[k]*a.itemSize+c]=a.array[s.ids[k]*a.itemSize+c]})}
  for(const i of [s,l])if(i.item){i.item.closed0??=i.item.closed;i.item.closed=false}dirty.add(at.position);cp.forEach(a=>dirty.add(a))}
 // th = [왼짝, 오른짝] 각(부호 = 열리는 쪽) 또는 미닫이 열린 정도
 function set(r,th){if(!r.fit)fit(r);const q=r.q,key=th.map(v=>v.toFixed(3)).join()+'/'+r.parts.length;if(key===r.key)return false;r.key=key;r.th=th
  for(const p of r.parts){if(p===r.slab||p===r.line)continue;const j=p.j,v=r.two?th[j>0?1:0]:max(th[0],th[1])||min(th[0],th[1]);place(p,q,j,v)}
  if(r.slab)halves(r,abs(th[1])>abs(th[0])?1:-1,abs(th[1])>abs(th[0])?th[1]:th[0])
  return true}
 const flush=()=>{for(const a of dirty)a.needsUpdate=true;dirty.clear()}
 return {rows,set,flush,has:q=>{const r=rows.find(r=>r.q===q);return !!r&&r.parts.length>0},of:q=>rows.find(r=>r.q===q),dispose(){for(const r of rows)if(r.th){r.key='';set(r,[0,0])}flush();for(const k of banks)k.mesh.setMatrixAt=k.old}}}

// 문 열기: 유리 냉장문(손잡이를 당기면 문짝이 손을 따라 돌고, 놓으면 끝까지 열렸다가 저절로 닫힘), 자동문(다가오면 열림), 계산대 옆 막이.
// 문짝 그림은 moving.js(드는 물건과 한 묶음)로 그려 그리기 횟수가 안 늘고, 배경에 굳어 있는 손잡이·유리 반쪽은 열린 동안만 감춤.
const DOOR6={wide:.058,y0:.474,y1:2.02,open:1.6,pull:.62,tint:[.30,.345,.40,1]}
function createDoors6(C){
 const {S,f,moving,ground:G,run,hand,sideTaken}=C,{sin,cos,atan2,hypot,abs,min,max,exp}=Math,cfg=DOOR6,nav=f.nav,now=()=>C.now,use={'유리문':0,'뚜껑':0,'못 엶':0}
 const ghost=(x,y)=>({ghost:1,role:'ghost',still7:true,tray:false,a:0,bin:-1,park:null,born:-1,x,y,px:x,py:y,stamp:0,master:null})
 // ───── 유리 냉장문: u 경첩→손잡이, n 통로 쪽
 const doors=(S.touch?.doors||[]).map(d=>{const u0=[d.at[0]-d.hinge[0],d.at[2]-d.hinge[1]],n=[-sin(d.a),-cos(d.a)],out=u0[0]*n[0]+u0[1]*n[1],r=u0[0]*-n[1]+u0[1]*n[0],s=r<0?-1:1,u=[-n[1]*s,n[0]*s],R=abs(r),P=(k,o)=>[d.hinge[0]+u[0]*k+n[0]*o,d.hinge[1]+u[1]*k+n[1]*o]
  return {d,i:d.i,u,n,R,out,W:R+cfg.wide,th:0,goal:0,user:null,ready:false,grab:null,parts:null,hy:[d.at[1]-.18,d.at[1]+.18],spots:[P(.03,.22),P(.03,.50)],sweep:d.slide?[]:[P(.03,.22),P(.03,.50),P(.36,.36)],g:null}}) // d.slide = 미닫이: 다 열렸을 때 손잡이가 옮겨 간 거리
 const dirs=q=>{const c=cos(q.th),s=sin(q.th);return [[q.u[0]*c+q.n[0]*s,q.u[1]*c+q.n[1]*s],[q.n[0]*c-q.u[0]*s,q.n[1]*c-q.u[1]*s]]}
 const knob=(q,th)=>{if(q.d.slide){const u=th/cfg.open;return q.d.at.map((v,i)=>v+q.d.slide[i]*u)}const c=cos(th),s=sin(th),k=q.R*c-q.out*s,o=q.R*s+q.out*c;return [q.d.hinge[0]+q.u[0]*k+q.n[0]*o,q.d.at[1],q.d.hinge[1]+q.u[1]*k+q.n[1]*o]}
 function draw(q){
  if(q.th<=.002){if(q.parts){for(const p of q.parts)moving.drop(p.o);q.parts=null}return}
  if(!q.parts){const H=cfg.y1-cfg.y0,b=(ox,oy,oz,w,h,t,kind='M07_slab')=>({ox,oy,oz,o:moving.add(kind,{size:[w,h,t],tint:kind==='M07_slab'?cfg.tint:null,r:1.3})}),W=q.W
   q.parts=[b(0,cfg.y0,0,W,H,1,'M08_pane'),b(0,cfg.y0,0,W,.026,.018),b(0,cfg.y1-.026,0,W,.026,.018),b(0,cfg.y0,0,.02,H,.018),b(W-.02,cfg.y0,0,.02,H,.018),b(q.R-.013,q.hy[0],q.out,.026,q.hy[1]-q.hy[0],.022),b(q.R-.009,q.hy[0]+.03,q.out/2,.018,.02,abs(q.out)),b(q.R-.009,q.hy[1]-.05,q.out/2,.018,.02,abs(q.out))]}
  const [e,m]=dirs(q),yaw=atan2(-e[1],e[0]);for(const p of q.parts){const o=p.o;o.x=q.d.hinge[0]+e[0]*p.ox+m[0]*p.oz;o.z=q.d.hinge[1]+e[1]*p.ox+m[1]*p.oz;o.y=p.oy;o.yaw=yaw}}
 const guard=q=>{if(q.g||q.d.slide)return;q.g=q.spots.map(p=>ghost(...p));for(const g of q.g){g.master=q.user;nav.insert(g)}},unguard=q=>{if(q.g)for(const g of q.g)nav.remove(g);q.g=null}
 const blocked=(q,a)=>q.sweep.some(p=>nav.near(p[0],p[1],a,.5))
 const ahead=[0,-.30,.95],above=[0,-.72,.69]
 function* pull(a,q){a.hands7=true;const t0=now();while(blocked(q,a)){if(now()-t0>5){use['못 엶']++;a.hands7=false;q.bad=true;return}yield .3}
  guard(q);const h=hand(a,q.d.hand),side=q.d.hand;h.to(now(),.6,{pin:.05,at:knob(q,0),dir:q.d.slide?above:ahead,grip:.9,tag:'문'});yield .62
  q.grab=h;h.to(now(),.62,{pin:.05,at:knob(q,q.d.slide?cfg.open*.6:cfg.pull),dir:q.d.slide?above:[side*.1,-.22,.97],grip:.9,tag:'문 당김'});yield .60
  q.grab=null;q.goal=cfg.open;use[q.d.slide?'뚜껑':'유리문']++;h.to(now(),.5);yield .5;a.hands7=false;q.ready=true}
 // sim 이 물어보는 곳: 이 자리는 어디 서서 하나 / 문이 열렸나(true = 아직 기다림)
 const at=s=>{const q=doors[s.door];return q&&[q.d.x,q.d.z,q.d.a,-1]}
 const fits=(a,s)=>{const q=doors[s.door];return !!q&&!q.user&&q.th<=.002&&a.role==='guest'&&!sideTaken(a,q.d.hand)&&!a.cart7&&!a.park7&&!nav.near(q.d.x,q.d.z,a,.62)&&reachable(s,q)&&!blocked(q,a)}
 // 문 앞 자리에서 그 물건에 팔이 닿나(물건마다 한 번만)
 const K=reachKit(),memo=new Map();function reachable(s,q){if(memo.has(s))return memo.get(s);let ok=0;for(const H of [.9,1,1.07]){const c=K.toLocal([s.at[0],s.at[1]-G,s.at[2]],q.d.x,q.d.z,q.d.a,H),size=s.size.map(v=>v/H),a=K.toLocal([s.x,0,s.z],q.d.x,q.d.z,q.d.a,H);for(const h of [1,-1]){const g=gripOf(size,h,s.up);if((!s.up||K.solve({tip:K.add(c,[0,g.off[1]+s.up/H,0]),want:UP7,hand:h,front:a[2]+s.front/H,top:s.top/H,W:1}).ok)&&K.solve({tip:K.add(c,g.off),want:g.two?K.unit([-h*.05,-.12,1]):s.up?UP7:null,two:g.two?K.add(c,[-g.off[0],g.off[1],g.off[2]]):null,hand:h,front:a[2]+s.front/H,top:s.top/H,W:1}).ok){ok++;break}}}
  memo.set(s,ok===3);return ok===3}
 const go=(a,s)=>{const q=doors[s.door];q.user=a;q.spot=s;q.ready=q.bad=q.began=false;return at(s)}
 function wait(a,s){const q=doors[s.door];if(q.user!==a||q.bad){S.untouch(a);a.due=S.time;return true}if(q.ready)return false;if(!q.began){q.began=true;run(a,pull(a,q))}return true}
 // 냉장고로 곧장 가는 손님. 한꺼번에 네 명까지
 let near7=null
 function seek(a){if(doors.reduce((n,q)=>n+ +!!q.user,0)>=4)return false;near7??=S.touch.spots.filter(s=>s.door>=0&&(!S.can||S.can(s))&&reachable(s,doors[s.door]));for(let k=0;k<6&&near7.length;k++){const s=near7[~~(S.random()*near7.length)];if(S.touch.free(s)&&fits(a,s)&&S.touch.reserve(s,a.id)){a.touch7=s;a.act7=null;S.go(a,'browse',go(a,s));return true}}return false}
 let last=null
 function frame(t){const dt=last==null?0:min(.3,max(0,t-last));last=t // 느린 화면(한 장 0.25초)에서도 문이 제 시간만큼 움직임
  gateFrame(dt)
  for(const q of doors){const a=q.user
   if(a){const T=a.act7?.T,e=a.act7?.end,gone=a.touch7!==q.spot
    if(q.ready&&(gone||T&&t>(e==='back'||e==='feel'?T.drop+.45:T.hold+.1))){q.goal=0;q.ready=false;q.shut=true;if(q.g)for(const g of q.g)g.master=q}
    if(gone&&q.th<=.002&&!q.ready){q.user=null;q.shut=false;q.grab=null;q.goal=0;unguard(q)}
    else if(gone&&!q.shut){q.goal=0;q.grab=null;q.shut=true}}
   if(q.grab){const p=q.grab.tip(.05),v=q.d.slide;if(p&&v)q.th=max(q.th,min(cfg.open,cfg.open*v.reduce((n,x,i)=>n+x*(p[i]-q.d.at[i]),0)/v.reduce((n,x)=>n+x*x,0)));else if(p){const x=p[0]-q.d.hinge[0],z=p[2]-q.d.hinge[1],w=atan2(x*q.n[0]+z*q.n[1],x*q.u[0]+z*q.u[1])-atan2(q.out,q.R);q.th=max(q.th,min(1,max(0,w)))}}
   else if(q.goal>q.th)q.th=min(q.goal,q.th+max(.25,(q.goal-q.th)*5)*dt)
   else if(q.goal<q.th)q.th=max(0,q.th-(.35+min(1.5,q.th*2.2))*dt)
   q.d.open=q.th/cfg.open;if(q.d.art){if(q.th<=.002&&q.g&&!q.user)unguard(q);continue} // art = 문짝 그림이 남의 것(open 0~1 을 읽어 그림)
   const show=q.th>.002;if(show!==!!q.hid){q.hid=show;pane?.set(q,show)}
   if(show||q.parts){draw(q);if(!show&&q.g&&!q.user)unguard(q)}}}
 // ───── 계산대 옆 막이: 직원이 계산대를 열러 들어가고 닫고 나올 때 밀고 지나감(양쪽으로 열림, 저절로 닫힘)
 const gates=(C.lanes||[]).map(L=>{const [cx,cz,w]=L.counter,s=L.staff[0]>cx?1:-1,zh=cz-w/2,q={L,cx,s,z:zh-.38,d:{hinge:[cx,zh],at:[cx,G+.95,zh-.46]},u:[0,-1],n:[s,0],R:.46,out:0,th:0,goal:0,grab:null,user:null,parts:null,rest:null};L.gate7=q;return q})
 const inner=q=>[q.cx+q.s*.73,q.z,q.s>0?-Math.PI/2:Math.PI/2,-1],outer=q=>[q.cx-q.s*.73,q.z,q.s>0?Math.PI/2:-Math.PI/2,-1]
 const LIN=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)).concat(1)
 function drawGate(q){
  if(!q.id)return;if(!q.parts){const W=.76,b=(ox,oy,oz,w,h,t,c,fix)=>({ox,oy,oz,fix,o:moving.add('M07_slab',{size:[w,h,t],tint:LIN(c),r:1})})
   q.parts=[b(0,.007,0,.043,.99,.153,'#a9b4ba',1),b(W-.043,.007,0,.043,.99,.153,'#a9b4ba',1),b(.046,.289,0,W-.092,.68,.038,'#604131'),b(.046,.935,0,W-.092,.065,.062,'#ad7952')]
   for(const s of [1,-1])q.parts.push(b(W-.18,.80,s*.045,.083,.036,.05,'#b78d51'))}
  for(const p of q.parts){const [e,m]=dirs(p.fix?{...q,th:0}:q),o=p.o;o.x=q.d.hinge[0]+e[0]*p.ox+m[0]*p.oz;o.z=q.d.hinge[1]+e[1]*p.ox+m[1]*p.oz;o.y=G+p.oy;o.yaw=atan2(-e[1],e[0])}}
 function* pass(a,q,inward,next){const sg=inward?q.s:-q.s,to=inward?inner(q):outer(q);C.say(a,'xPass');a.a=atan2(sg,0);yield .25
  const t0=now();while(q.user||q.th>.01||nav.near(to[0],to[1],a,.55)){if(now()-t0>12)break;yield .3}
  q.user=a;q.n=[sg,0];a.door7=true;yield* C.slide(a,[q.cx-sg*.44,q.z],.7);const h=hand(a,sg>0?-1:1);h.to(now(),.42,{at:[q.cx-sg*.03,G+.95,q.d.hinge[1]-.46],dir:[0,-.25,.97],grip:.15,tag:'막이'});yield .44
  q.grab=h;const p=knob(q,.5);h.to(now(),.42,{at:[p[0]-sg*.03,G+.95,p[2]],dir:[0,-.25,.97],grip:.15,tag:'막이'});yield .42;q.grab=null;q.goal=1.5;h.to(now(),.4);yield .38
  yield* C.slide(a,to,.8);a.door7=false;a.hands7=false;a.slide7=false;use['막이']=(use['막이']||0)+1;q.away=a;next()}
 const enter=c=>S.go(c,'xGate',outer(c.station.gate7)),exit=c=>S.go(c,'xGateOut',inner(c.station.gate7))
 function arrive(a,k){if(k==='xGate'){run(a,pass(a,a.station.gate7,true,()=>S.go(a,'xTill',a.station.staff)));return true}if(k==='xGateOut'){run(a,pass(a,a.station.gate7,false,()=>C.tidy(a)));return true}return false}
 function gateFrame(dt){for(const q of gates){const o=q.th,a=q.user;if(!a&&globalThis.Home38?.live?.snav)q.goal=globalThis.Home38.staffGate(q.cx,q.z)?1:0
   if(q.grab){const p=q.grab.tip(0);if(p)q.th=max(q.th,min(1,atan2((p[0]-q.d.hinge[0])*q.n[0]+.03,-(p[2]-q.d.hinge[1]))))}
   else if(q.goal>q.th)q.th=min(q.goal,q.th+max(.3,(q.goal-q.th)*6)*dt)
   else if(q.goal<q.th)q.th=max(0,q.th-(.5+min(1.8,q.th*2.4))*dt)
   if(q.goal&&q.away===a&&a&&hypot(a.rx-q.d.hinge[0],a.ry-q.d.hinge[1])>.99&&!nav.near(q.cx+q.n[0]*.4,q.z,a,.45))q.goal=0
   if(a&&q.away===a&&!q.goal&&q.th===0)q.user=q.away=null
   if(q.th!==o||!q.parts)drawGate(q)}}
 // ───── 배경에 굳어 있는 문짝 감추기(화면에서만)
 let pane=null
 function attach(view,root){
  const recs=new Map(),find=re=>{let m=null;root.traverse(o=>{if(!m&&o.isMesh&&re.test(o.name)&&!o.geometry.isInstancedBufferGeometry)m=o});return m},stamp=p=>p.isInterleavedBufferAttribute?p.data:p
  function pick(m,test,to){if(!m)return null;const p=m.geometry.attributes.position,d=stamp(p),A=d.array,st=p.isInterleavedBufferAttribute?d.stride:3,of=p.offset||0,o=m.matrixWorld.elements,L=[];for(let i=0,k=of;i<p.count;i++,k+=st){const v=test(A[k]+o[12],A[k+1]+o[13],A[k+2]+o[14]);if(v)L.push([k,A[k],A[k+1],A[k+2],...to(A[k],A[k+1],A[k+2],v)])}return {d,A,st,L}}
  const put=(r,j)=>{if(!r||!r.L.length)return;let lo=1e9,hi=0;for(const q of r.L){r.A[q[0]]=q[j];r.A[q[0]+1]=q[j+1];r.A[q[0]+2]=q[j+2];lo=min(lo,q[0]);hi=max(hi,q[0]+r.st)}const d=r.d;d.updateRange.offset=0;d.updateRange.count=max(hi,d.updateRange.count>0?d.updateRange.count:0);if(d.touch7!==d.version){d.needsUpdate=true;d.touch7=d.version}r.v=d.version}
  const made=q=>{const h=q.d.hinge,loc=(x,z)=>[(x-h[0])*q.u[0]+(z-h[1])*q.u[1],(x-h[0])*q.n[0]+(z-h[1])*q.n[1]],W=q.W+.006
   const bar=pick(find(/fittings/),(x,y,z)=>{if(abs(y-q.d.at[1])>.32)return 0;const [k,o]=loc(x,z);return abs(k-q.R)<.03&&o>-.03&&o<q.out+.05},()=>[0,-9,0])
   const glass=pick(find(/glazing/),(x,y,z)=>{if(y<.3||y>2.3)return 0;const [k,o]=loc(x,z);return abs(k)<.03&&abs(o)<.03},(x,y,z)=>[x+q.u[0]*W,y,z+q.u[1]*W])
   if(bar?.L.length){let a=9,b=0;for(const v of bar.L){a=min(a,v[2]);b=max(b,v[2])}if(b-a>.1&&b-a<.7)q.hy=[a,b]}
   return [bar,glass]}
  const redraw=()=>(globalThis.B5?.inner46||globalThis.B5?.resize)?.()
  pane={recs,set(q,on){if(on){const L=made(q);recs.set(q,L);for(const r of L)put(r,4)}else{for(const r of recs.get(q)||[])if(r&&r.L.every(v=>r.A[v[0]]===Math.fround(v[4])))put(r,1);recs.delete(q)}redraw()}}
  // 화면이 움직여 배경이 새로 채워졌으면 다시 감춤
  for(const q of gates){const o=(globalThis.Unit21?.data?.objs||[]).find(v=>v.kind==='gate'&&v.basis&&hypot(v.basis[0]+260-q.cx,18-v.basis[1]-q.z)<.12);if(o){q.id=o.id;C.gone(o.id)}}
  const old=view.again,end=view.dispose;view.again=()=>{old();for(const [q,L] of recs)if(L.some(r=>r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]+1]!==Math.fround(r.L[0][5])||r&&r.L.length&&r.d.version!==r.v&&r.A[r.L[0][0]]!==Math.fround(r.L[0][4]))){const N=made(q);recs.set(q,N);for(const r of N)put(r,4)}}
  view.dispose=()=>{for(const q of [...recs.keys()])pane.set(q,false);pane=null;end()}}
 return {doors,fits,seek,enter,exit,arrive,gates,go,wait,frame,attach,use}
}
// ═════ 층마다 있는 문: 자동문(감지기) · 직원 카드문. 자리·종류는 층 자료(F.doors, tools/people_floor.cjs 가 뽑음)만 보고 돎 → 다른 층도 자료만 있으면 됨.
// 틀: T = 문 길이 쪽, N = 문이 열려 나오는 쪽(+). 여닫이 문짝은 경첩에서 0~1.534 라디안, 미닫이는 0~1.
const WAY6={near:1.5,hold:1.5,open:.62,shut:1.15,turn:1.534,rate:.32}
function createDoorways6({frames,active,riders,random,lift,ground:G=0,clock,stop,go,walk,release,free:clear}){
 const {sin,cos,abs,min,max,hypot,atan2,asin}=Math,cfg=WAY6,H=createHands(G),moving=typeof createMoving==='function'?createMoving():null,scripts=new Map(),stat={'자동문 열림':0,'문 앞 기다림':0,'카드문':0,'당김':0,'밂':0,'어깨':0},all=[]
 let now=0,last=null
 for(const f of Object.values(frames)){f.ways=(f.p.doors||[]).map(d=>({...d,f,v:0,goal:0,seen:-9,th:[0,0],user:null,stuck:0,dir:1}));f.cards=f.ways.filter(q=>q.kind==='card');f.autos=f.ways.filter(q=>q.kind==='slide'||q.kind==='swing');all.push(...f.ways)}
 const loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]],at=(q,t,n)=>[q.x+q.u[0]*t+q.n[0]*n,q.z+q.u[1]*t+q.n[1]*n]
 const open=q=>q.kind==='held'?1:q.kind==='card'?max(...q.th)/cfg.turn:q.v
 const frameOf=a=>a.f||a.ride6&&frames[a.ride6.key]
 // 문짝이 도는 자리(sg 쪽) 안인가
 const inArc=(q,x,z,sg,pad)=>{const [T,N]=loc(q,x,z),lw=(q.w-.084)/q.pair;if(N*sg<.04)return false;for(const j of q.pair>1?[-1,1]:[q.h||-1])if(hypot(T-j*(q.w/2-.042),N)<lw+pad&&(T-j*(q.w/2-.042))*-j>-.25)return true;return false}
 // ───── 감지기: 문 앞 1.5 m(문짝이 나오는 쪽은 문짝 길이만큼 더)에 문 쪽으로 오는 사람, 또는 문턱에 있는 사람
 function sense(q,L,t){let need=false,block=false;if(!q.born){q.born=1;if(L.some(a=>{const [T,N]=loc(q,a.x,a.y);return abs(T)<q.w/2+.2&&abs(N)<.7})){q.v=1;q.goal=1;q.seen=t}}
  const reach=q.kind==='swing'?q.w/q.pair+.05:0
  // 미는 문은 먼저 온 사람이 맡음(1.9 m 앞): 문은 그 사람 반대쪽으로 열리고, 건너편 사람은 문짝이 도는 자리 밖에서 기다림
  if(q.rev7){q.goal=0;if(q.v>0)return;const b=q.rev7,N=loc(q,b.x,b.y)[1];q.rev7=null;q.ok7=false;if(L.includes(b)&&abs(N)<2){q.claim={a:b,sg:N>0?1:-1,t};q.dir=N>0?-1:1}}
  if(q.free){const c=q.claim;if(c){const [T,N]=loc(q,c.a.x,c.a.y);if(!L.includes(c.a)||N*c.sg<-.35||hypot(T,N)>2.4||t-c.t>8/* 15초 동안 문에 닿지도 못한 사람이 차례를 쥐고 있으면, 문 바로 앞에 선 사람까지 못 열고 36초 섰음(15층 여닫이 26, 12/30) → 8초면 가까운 사람에게 넘김 */||q.v>.96)q.claim=null
    // 차례를 쥔 사람은 아직 멀리 있는데 문 바로 앞에서 그 차례를 기다리며 선 사람이 있으면 그 사람에게 넘김: 서로 길을 막아 14초씩 서 있었음(13층 여닫이 41, 32·54, 12/30)
    else if(t-c.t>1.5&&q.v<.05&&!q.goal&&!q.opener){let d=abs(N)-.3,b=null;for(const a of L)if(a!==c.a&&t-(a.preAt??-9)<.3){const [T2,N2]=loc(q,a.x,a.y);if(N2*c.sg>0&&abs(T2)<q.w/2+.3&&abs(N2)<d){d=abs(N2);b=a}}if(b){q.claim={a:b,sg:c.sg,t};stat['차례 넘김']=(stat['차례 넘김']||0)+1}}}
   if(!q.claim&&q.v<.05&&!q.goal){const C=[];for(const a of L){const [T,N]=loc(q,a.x,a.y),d=abs(N),v=(a.wx||0)*q.n[0]+(a.wz||0)*q.n[1];if(d<1.9&&N*v<-.25*d&&abs(T+((a.wx||0)*q.u[0]+(a.wz||0)*q.u[1])*d/abs(v))<q.w/2+.3)C.push([d,a,N>0?1:-1])}
    C.sort((a,b)=>a[0]-b[0]);const b=C.find(c=>!L.some(o=>o!==c[1]&&inArc(q,o.x,o.y,-c[2],.24)))||C.length&&(q.wait7=(q.wait7||0)+.125)>6&&C[0];if(b){q.claim={a:b[1],sg:b[2],t};q.dir=-b[2];q.wait7=0}else if(!C.length)q.wait7=0}}
  for(const a of L){const [T,N]=loc(q,a.x,a.y),out=abs(N);if(out>2.7||abs(T)>q.w/2+.45)continue
   const v=(a.wx||0)*q.n[0]+(a.wz||0)*q.n[1],to=N*v<-.25*out&&out<(q.free?(q.v>.05&&N*q.dir>0?reach+.8:.75):cfg.near+(N*q.dir>0?reach:0)+.15)&&abs(T+((a.wx||0)*q.u[0]+(a.wz||0)*q.u[1])*out/abs(v))<q.w/2+.5
   if(out<.55||to)need=true
   if(a.wrx!=null&&!need){const [T2,N2]=loc(q,a.wrx,a.wry);if(abs(N2)<.9&&abs(T2)<q.w/2+.2&&hypot(a.wrx-a.x,a.wry-a.y)>.35)need=true} // 그려진 몸이 계산 자리와 떨어져 걷는 사람(옷 갈아입으러 가는 대본 등: 계산 자리는 이미 건너가 있어 감지기가 못 보고 문이 몸 위로 닫혔음 — 1층 54번, 12/27)
   if(reach&&N*q.dir>.05&&N*q.dir<reach+.22){if(q.v>.05)need=true;if(!to&&out<reach+.2)block=true}}
  q.block7=block
  if(need&&block&&q.v<.05&&q.stuck<3){q.stuck+=.125;need=false}else if(!block)q.stuck=0 // 문짝이 나올 자리에 서 있는 사람이 비킬 때까지
  if(need&&q.free&&!q.goal&&q.v<.05&&!q.ok7)need=false // 미는 문: 손이 닿아야(카드문이면 카드를 대야) 열림
  if(need){if(!q.goal){q.goal=1;stat['자동문 열림']++}q.seen=t}else if(t-q.seen>cfg.hold)q.goal=0}
 const leaves=q=>{const L=[],lw=(q.w-.084)/q.pair;if(q.kind==='card'){for(const i of [0,1])if(q.th[i]>.1)L.push([q.hu??(i?1:-1)*(q.w/2-.042),q.pair>1?(i?1:-1):q.leaf,q.th[i],1])}else if(q.v>.07)for(const j of q.pair>1?[-1,1]:[q.h||-1])L.push([j*(q.w/2-.042),j,q.v*cfg.turn,q.dir]);return L}
 const toLeaf=(q,h,j,th,dir,T,N)=>{const lw=(q.w-.084)/q.pair,a=-j*cos(th),b=sin(th)*dir,k=max(0,min(lw,(T-h)*a+N*b));return hypot(T-h-a*k,N-b*k)}
 const touches7=(q,v)=>{const lw=(q.w-.084)/q.pair;for(const a of active)if(a.f===q.f){const [T,N]=loc(q,a.rx,a.ry);if(N*q.dir<-.3||abs(N)>lw+.35||abs(T)>q.w/2+.4)continue;const [X,M]=loc(q,a.x,a.y);for(const j of q.pair>1?[-1,1]:[q.h||-1]){const h=j*(q.w/2-.042),e=min(toLeaf(q,h,j,v*cfg.turn,q.dir,T,N),toLeaf(q,h,j,v*cfg.turn,q.dir,X,M));if(e<.27&&e<toLeaf(q,h,j,q.v*cfg.turn,q.dir,T,N)-1e-4)return true}}return false}
 // 열리는 문짝에 닿을 자리에 선 사람은 한두 걸음 물러섬
 const back7=(a,q,N,v=.055)=>{const sg=N>0?1:-1;if(sg!==q.dir)return;for(const [u,n] of [[0,1],[.6,.8],[-.6,.8],[.95,.3],[-.95,.3]]){const x=a.x+(q.u[0]*u+q.n[0]*sg*n)*v,z=a.y+(q.u[1]*u+q.n[1]*sg*n)*v;if(a.f&&a.f.nav.free(x,z,.26)&&!a.f.nav.near(x,z,a,.52)/* 끝 자리만 0.5 m 로 보면 걷던 사람과 엇갈리는 도중 스침(13층 6·36, 12/30) */){a.x=a.wqx=x;a.y=a.wqz=z;a.f.nav.insert(a);stat['물러섬']=(stat['물러섬']||0)+.125;return}}}
 // 그려진 몸(rx,ry)이 문턱 위에 있나: 닫히는 문이 몸을 훑지 않게
 const inDoor7=q=>{for(const a of active)if(a.f===q.f){const [T,N]=loc(q,a.wrx??a.rx??a.x,a.wry??a.ry??a.y);if(abs(N)<.3&&abs(T)<q.w/2+.05)return true}for(const a of riders)if(a.ride6?.key===q.f.key){const [T,N]=loc(q,a.rx??a.x,a.ry??a.y);if(abs(N)<.3&&abs(T)<q.w/2+.05)return true}return false}
 const inArcAny=(q,me,sg)=>active.some(o=>o!==me&&o.f===q.f&&inArc(q,o.x,o.y,sg,.24))
 // 문짝이 돌 자리에 다른 사람이 있나
 const arcBusy=(q,me)=>{const j=q.leaf,h=q.hu??j*(q.w/2-.042),lw=(q.w-.084)/q.pair;for(const a of active)if(a.f===q.f&&a!==me){const [T,N]=loc(q,a.rx,a.ry);if(N>-.05&&hypot(T-h,N)<lw+.26&&(T-h)*-j>-.2)return true}return false}
 // 문이 덜 열렸으면 문짝이 닿지 않는 데서 멈춰 기다림
 function hold(a){const R=a.ride6;if(R?.out&&R.port.type==='elevator'&&R.q>R.l[1]-.25&&R.q<R.l[1]+.12&&lift.open(R.port.id)<.75){lift.call(R.port.id);if(!R.shut7){R.shut7=1;stat['닫힌 승강기 앞 기다림']=(stat['닫힌 승강기 앞 기다림']||0)+1}return true} // 타기 전에 문이 닫혔으면 다시 부르고 문 앞에서 기다림
  const f=frameOf(a);if(!f?.ways.length||a.way7&&a.slide7)return false
  // 열려 나와 선 문짝 쪽으로 걷는 중이면 문짝이 비킬 때까지 잠깐 섬(길면 5초)
  if(a.wx||a.wz)for(const q of f.ways){if(q.kind!=='card'&&!q.free||q.slide||abs(q.x-a.x)+abs(q.z-a.y)>3.4||a===q.user)continue;for(const [h,j,th,dir] of leaves(q)){if(th>1.45&&!q.hit7)continue;/* 다 열려 벽 쪽에 붙어 선 문짝 옆은 그냥 지나감: 문짝 가까이(0.3 m)로 지나는 사람이 5초씩 되풀이해 서서 30초 갇힘이 됐음(12층 40·41번, 12/27) */const [T,N]=loc(q,a.x,a.y),d=toLeaf(q,h,j,th,dir,T,N),x=loc(q,a.x+a.wx*.3,a.y+a.wz*.3),e=toLeaf(q,h,j,th,dir,...x);if(e<(q.hit7?.23:.32)&&e<d-.02&&(a.leaf9=(now-(a.leafAt??-99)>12?0:a.leaf9||0)+.125)<(q.hit7?12:5)){a.leafAt=now;if(q.hit7)back7(a,q,N);return true}}}
  if(!f.autos.length)return false
  // 미는 문이 다 열리기 전에는 맡은 사람만 다가가고, 나머지는 문짝이 도는 자리 밖에서 기다림
  if(a.wx||a.wz)for(const q of f.autos){if(!q.free||q.v>.96||a===q.claim?.a||a===q.opener?.a)continue;const [T,N]=loc(q,a.x,a.y);if(abs(N)>2||abs(T)>q.w+.3)continue;const sg=N>0?1:-1,v=a.wx*q.n[0]+a.wz*q.n[1],to=N*v<-.25*abs(N)&&abs(T+(a.wx*q.u[0]+a.wz*q.u[1])*abs(N)/abs(v))<q.w/2+.4
   if((to||(q.claim||q.opener||q.v>0)&&sg===q.dir)&&!inArc(q,a.x,a.y,sg,.3)&&(inArc(q,a.x+a.wx*.25,a.y+a.wz*.25,sg,.34)||to&&(q.claim||q.opener)&&sg===q.dir&&abs(N)>=q.w/q.pair+.27&&abs(N)<q.w/q.pair+.47/* 문짝이 나올 쪽이면 그 띠에 들기 전에 섬: 들었다가 뒷걸음으로 나오면 옆걸음이 됨(15층, 12/30) */)&&(a.pre9=(now-(a.preAt??-99)>9?0:a.pre9||0)+.125)<14){a.preAt=now;if(q.opener&&q.opener.a!==a&&sg===q.dir&&abs(N)<q.w/q.pair+.27)back7(a,q,N,.028/* 문을 보며 반 발씩 천천히: 빨리 물러나면 뒤로 걷는 것처럼 보임(14층) */)/* 감지기가 '문짝 자리에 사람 있음'으로 보는 띠 안에 서서 기다리면 건너편 사람이 12초 동안 못 엶 → 띠 밖으로 물러나 기다림 */;return true}}
  for(const q of f.autos){if(q.v>(q.free&&loc(q,a.x,a.y)[1]*q.dir>0?.96:.84))continue;const [T,N]=loc(q,a.x,a.y),out=abs(N);if(out>1.6||abs(T)>q.w/2+.5)continue
   const h=a.wx||a.wz?[a.wx,a.wz]:[sin(a.a),cos(a.a)],v=h[0]*q.n[0]+h[1]*q.n[1];if(N*v>-.2*out)continue
   const L=q.kind==='swing'&&N*q.dir>0?q.w/q.pair+.33:q.free?.58:.52;if(out>L||out<.12)continue
   const cross=T+(h[0]*q.u[0]+h[1]*q.u[1])*out/abs(v);if(abs(cross)>q.w/2+.2)continue
   if(a.wait9w!==q){a.wait9w=q;stat['문 앞 기다림']++}q.seen=now;if(q.free&&q.v<.05&&!q.goal)knock(a,q,N);else if(!q.rev7)q.goal=1;if(q.free&&(q.hit7&&q.jam>.3||(q.claim||q.opener)&&q.claim?.a!==a&&q.opener?.a!==a&&(inArc(q,a.x,a.y,q.dir,.3)||N*q.dir>.05&&out<q.w/q.pair+.3/* 감지기가 '문짝 자리에 사람 있음'으로 보는 띠(sense 의 block)와 같은 넓이: 띠 끝에 선 사람이 안 물러나 양쪽이 30초 마주 서 있던 것(12층 41번, 12/27) */)))back7(a,q,N);return true}
  // 어느 쪽에서 오든 다음 걸음이 덜 열린 문턱에 닿으면 멈춤(비스듬히 오거나 문 옆을 따라 걷다 드는 사람이 위 조건을 비켜 가던 것, 12/27)
  for(const q of f.autos){if(q.v>.84)continue;const [T,N]=loc(q,a.x,a.y),out=abs(N);if(out>.8||out<.1||abs(T)>q.w/2+.7)continue
   const h=a.wx||a.wz?[a.wx,a.wz]:[sin(a.a),cos(a.a)],[T2,N2]=loc(q,a.x+h[0]*.34,a.y+h[1]*.34);if(!(N*N2<=0||abs(N2)<.24&&abs(N2)<out-.02))continue
   const Tc=N*N2<0?T+(T2-T)*out/(out+abs(N2)):T2;if(abs(Tc)>q.w/2+.25)continue
   if(a.wait9w!==q){a.wait9w=q;stat['문 앞 기다림']++}q.seen=now;if(q.free&&q.v<.05&&!q.goal)knock(a,q,N);else if(!q.rev7)q.goal=1;return true}
  a.wait9w=null;return false}
 // 미는 문(13~15층·전시실 나가는 문…): 다가온 사람이 (카드를 대고) 손으로 밀면 반대쪽으로 열림. 양손에 짐이면 어깨로
 function knock(a,q,N){if(q.opener&&now-q.opener.t<13)return;const sg=N>0?1:-1;if(q.claim&&q.claim.a!==a||!q.claim&&(q.wait7||0)<6&&inArcAny(q,a,-sg))return;q.dir=-sg;const T=loc(q,a.x,a.y)[0],j=q.pair>1?(T<0?-1:1):q.h||-1,lw=(q.w-.084)/q.pair,full=bothFull(a),p={...q,leaf:j,hu:null},o={a,t:now,sg,p,lw,go:now+(full?.12:.34)};q.opener=o;q.ok7=false
  const rp=q.badge&&[q.x+q.u[0]*q.rd+q.n[0]*sg*.17,0,q.z+q.u[1]*q.rd+q.n[1]*sg*.17]
  if(q.badge&&!full&&!a.hand9&&hypot(rp[0]-a.rx,rp[2]-a.ry)<.74){const r=reader(q,sg),side=(cos(a.ra)*(rp[0]-a.rx)-sin(a.ra)*(rp[2]-a.ry))>0?1:-1,h=hand(a,side);h.to(clk,.36,{at:[rp[0],G+1.115,rp[2]],dir:[0,-.1,.99],grip:.8,tag:'카드'});o.h=h;o.led=r;o.card=now+.5;o.go=now+.78;stat['카드문']++}
  else if(q.badge){o.led=reader(q,sg);o.card=now+.3;o.go=now+.45;stat['카드문']++}}
 function pushing(q,t){const o=q.opener;if(!o)return;const {a,p,lw}=o,N=loc(q,a.rx,a.ry)[1]
  if(o.card&&now>=o.card&&o.led){o.led.led.tint=[.05,.75,.2,1];q.beep=clk;o.card=0}
  if(!o.on&&now>=o.go-.3&&!o.h2){o.h2=1;if(bothFull(a)){stat['어깨']++;o.arm=1}else{if(!o.h||a.hand9!==o.h){const c=q.x+q.u[0]*p.leaf*.1-a.rx,d=q.z+q.u[1]*p.leaf*.1-a.ry;if(!a.hand9)o.h=hand(a,cos(a.ra)*c-sin(a.ra)*d>0?1:-1)}stat['밂']++}}
  if(o.h&&o.h2&&t>=(o.next||0)&&!o.off){o.next=t+.1;const th=q.v*cfg.turn;if(th<.75&&abs(N)>.12){const at=leafAt({...p,n:[q.n[0]*q.dir,q.n[1]*q.dir]},th+.05,max(.24,min(lw-.07,abs(hinge(p)-loc(q,a.rx,a.ry)[0]-p.leaf*.12))),-.045,1.04);if(hypot(at[0]-a.rx,at[2]-a.ry)<.7)o.h.to(t,o.on?.13:.28,{at,dir:[0,.1,.99],grip:.15,tag:'문판'});else{o.off=1;o.h.to(t,.3)}}else{o.off=1;o.h.to(t,.4)}}
  if(!o.on&&now>=o.go&&q.block7&&now-o.t<12)o.go=now+.1
  if(!o.on&&now>=o.go){o.on=1;q.ok7=true;q.goal=1;q.seen=now;stat['자동문 열림']++}
  if(o.on&&q.v===0&&now-o.t>2||now-o.t>14){if(o.h&&!o.off)o.h.to(t,.3);if(o.led)o.led.led.tint=[.8,.05,.04,1];q.opener=null;q.ok7=false}}
 function tick(t){now=t
  for(const S of [active,riders])for(const a of S){if(a.wqx!=null){const x=a.x-a.wqx,z=a.y-a.wqz,l=hypot(x,z);if(l>.012&&l<.6){a.wx=x/l;a.wz=z/l}else if(l>=.6)a.wx=a.wz=0}a.wqx=a.x;a.wqz=a.y}
  for(const f of Object.values(frames)){if(!f.autos.length)continue;const L=[];for(const a of active)if(a.f===f)L.push(a);for(const a of riders)if(a.ride6?.key===f.key)L.push(a);for(const q of f.autos)sense(q,L,t)}
  // 대본에 따라 걷는 직원
  for(const [a,r] of scripts){const m=r.move;if(!m)continue;const d=hypot(m.to[0]-a.x,m.to[1]-a.y);if(d<1e-3){r.move=null;r.at=0;continue}
   const s=min(d,m.v*.125),x=(m.to[0]-a.x)/d,z=(m.to[1]-a.y)/d,V=a.f.nav,open=(ux,uz)=>{const nx=a.x+ux*s,nz=a.y+uz*s,o=V.near(nx,nz,a,.515);return !V.near(a.x+ux*.3,a.y+uz*.3,a,.46)&&(!o||hypot(o.x-nx,o.y-nz)>hypot(o.x-a.x,o.y-a.y)+1e-6)}
   let ux=x,uz=z;if(!open(x,z)){m.wait+=.125;let ok=false
    if(m.wait>1.5&&m.face==null){const w=atan2(x,z),k=m.side||=random()<.5?1:-1;for(const u of [.5,-.5,.95,-.95,1.4,-1.4]){const p=sin(w+u*k),q=cos(w+u*k);if(V.free(a.x+p*s,a.y+q*s,.265)&&open(p,q)){ux=p;uz=q;ok=true;if(u<0)m.side=-k;break}}}
    if(!ok)continue}
   let k6=1;if(m.face==null){const o=arc(atan2(ux,uz)-a.a);k6=headStep6(o);a.a+=clamp(o,-TURN6,TURN6)}a.x+=ux*s*k6;a.y+=uz*s*k6;V.insert(a)}}
 // ───── 직원 카드문: 카드 → 삑 → 손잡이를 당기거나 밀고 지나감 → 저절로 닫힘
 const hinge=q=>q.hu??q.leaf*(q.w/2-.042)
 const leafAt=(q,th,r,off,y)=>{const c=cos(th),s=sin(th),h=hinge(q),t=h-q.leaf*r*c+q.leaf*off*s,n=r*s+off*c,p=at(q,t,n);return [p[0],G+y,p[1]]}
 const readers=new Map()
 function reader(q,sg){const k=q.i+'/'+sg;if(readers.has(k)||!moving)return readers.get(k);const p=at(q,q.rd,sg*.115),yaw=atan2(q.n[0]*sg,q.n[1]*sg),c=cos(yaw),s=sin(yaw),add=(u,y,o,w,h,d,tint)=>moving.add('M07_slab',{x:p[0]+c*(u-w/2)+s*o,y:G+y,z:p[1]-s*(u-w/2)+c*o,yaw,size:[w,h,d],tint,r:.2})
  const r={p,yaw,box:add(0,1.05,0,.078,.13,.022,[.035,.04,.05,1]),led:add(0,1.145,.012,.05,.012,.004,[.8,.05,.04,1])};readers.set(k,r);return r}
 for(const q of all)if(q.kind==='card')reader(q,q.s);else if(q.badge){reader(q,1);reader(q,-1)}
 const run=(a,g)=>scripts.set(a,{g,at:now,move:null})
 function* walkTo(a,to,v=1.0,face=null){const r=scripts.get(a);r.move={to,v,face,wait:0};if(face!=null)a.a=face;yield Infinity}
 const hand=(a,s)=>a.hand9=H.make(a,s)
 const bothFull=a=>[1,-1].every(s=>a.carry6?.some(c=>c.side===s&&/hand|cup|forearm/.test(c.how)))
 function* cross(a,q,inward){const sg=inward?q.s:-q.s,pull=sg>0,face=atan2(-q.n[0]*sg,-q.n[1]*sg),rh=q.rh??q.lw-.126,hy=q.hy??.93,full=bothFull(a),b=cos(face),c=sin(face)
  const sideOf=p=>{const x=p[0]-a.rx,z=(p[2]??p[1])-a.ry;return cos(a.ra)*x-sin(a.ra)*z>0?1:-1}
  stop(a,'xWay',10);a.hands7=true;a.a=face;yield .45;let h
  if(inward){const r=reader(q,sg);if(r&&!full){h=hand(a,sideOf(r.p));const hip={at:H.world(a,[h.side*.19,.98,.13]),dir:[0,-.6,.8],grip:.8};h.to(clk,.32,hip);yield .34;const card=moving.add('M03_card',{r:.2});card.hold={h,a,pin:.034,pitch:-.35,up:.022}
     h.to(clk,.45,{at:[r.p[0]+q.n[0]*sg*.05,G+1.115,r.p[1]+q.n[1]*sg*.05],dir:[0,-.1,.99],grip:.8,tag:'카드'});yield .62;r.led.tint=[.05,.75,.2,1];q.beep=clk;stat['카드문']++;yield .28;h.to(clk,.30,hip);yield .30;moving.drop(card)}else{q.beep=clk;stat['카드문']++;yield .5}}
  if(!q.slide){for(let n=0;n<(inward?30:300)&&arcBusy(q,a);n++)yield .1;if(inward&&arcBusy(q,a)){const r=readers.get(q.i+'/'+q.s);if(r)r.led.tint=[.8,.05,.04,1];return false}/* 문짝이 돌 자리에 손님이 서 있으면(화장실 줄 등) 안 열고 돌아감 — 열면 문짝이 그 몸에 닿은 채 못 닫힘(12/27) */}
  a.slide7=a.door7=true;const j=q.leaf>0?1:0
  if(q.slide){q.goalT=cfg.turn;stat['미닫이']=(stat['미닫이']||0)+1;while(q.th[j]<1.2)yield .1;yield* walkTo(a,at(q,0,-sg*.95),.95)}
  else if(pull){const p=leafAt(q,0,rh,.085,hy);h=hand(a,sideOf(p));h.to(clk,.45,{pin:.04,at:p,dir:[0,-.15,.98],grip:.9,tag:'손잡이'});yield .47;q.grab={h,rh};h.to(clk,.62,{pin:.04,at:leafAt(q,.62,rh,.085,hy),dir:[0,-.15,.98],grip:.9,tag:'당김'});yield .60;q.grab=null;q.goalT=cfg.turn;stat['당김']++;h.to(clk,.45);yield .55
   while(q.th[j]<1.2)yield .1;yield* walkTo(a,at(q,q.mid,.95),.95);yield* walkTo(a,at(q,q.mid,-.95),1.0)}
  else{const p=leafAt(q,0,rh-.06,-.045,1.02);if(full){stat['어깨']++;a.a=face+(q.leaf*sg>0?.7:-.7)}else{h=hand(a,sideOf(p));h.to(clk,.42,{at:p,dir:[0,.1,.99],grip:.15,tag:'문판'});yield .44}
   stat['밂']++;q.goalT=cfg.turn;if(h)h.to(clk,.35,{at:leafAt(q,.45,rh-.06,-.045,1.02),dir:[0,.1,.99],grip:.15,tag:'문판'});for(let n=0;n<60&&q.th[j]<1.25;n++)yield .1;if(h)h.to(clk,.4);/* 밀어서 문이 0.8 넘게 열린 뒤에 문턱을 넘음(전에는 걸으면서 밀어, 느린 화면에서 0.33 열린 문턱을 넘었음 — 12층 29번, 12/27) */yield* walkTo(a,at(q,q.mid,-sg*.95),.78,full?a.a:face)}
  q.goalT=0;const r=readers.get(q.i+'/'+q.s);if(r&&inward)r.led.tint=[.8,.05,.04,1]}
 function* trip(a,q){if((yield* cross(a,q,true))===false){a.slide7=a.door7=a.hands7=false;a.way7=null;q.user=null;walk(a);return}yield* walkTo(a,q.far,.95);globalThis.Audit38?.logged(a,q);stop(a,'xWayIn',10);a.a=atan2(q.n[0]*-q.s,q.n[1]*-q.s);a.hands7=false;yield 9+random()*14
  yield* walkTo(a,q.inn,.9);yield* cross(a,q,false);yield* walkTo(a,q.near,1.0);let n=0;while(!clear(a,q)&&n++<40)yield .25
  a.slide7=a.door7=a.hands7=false;a.way7=null;q.user=null;walk(a)}
 const finished=(a)=>{if(a.role!=='patrol'||a.way7||!a.f?.cards.length||!(a.wayAt==null?(a.wayAt=now+random()*40,0):now>a.wayAt))return false
  let b=null,bd=70;for(const q of a.f.cards)if(!q.user&&!(V&&V.shows(q)<0)/* 문짝 그림을 못 이은 카드문은 안 드나듦(닫힌 문을 뚫게 됨, 12/27) */&&!q.busy6/* 영화관·마당 사람 길목 */&&!a.f.nav.near(q.stand[0],q.stand[1],a,.7)){const d=hypot(q.stand[0]-a.x,q.stand[1]-a.y)+random()*25;if(d<bd){bd=d;b=q}}
  b=globalThis.Audit38?.guard?.(a,b)||b;a.wayAt=now+20+random()*50;if(!b)return false;b.user=a;a.way7=b;release(a);go(a,'xWay',[...b.stand,atan2(-b.n[0]*b.s,-b.n[1]*b.s),-1]);return true}
 const arrive=(a,k)=>{if(k!=='xWay')return false;run(a,trip(a,a.way7));return true}
 const retry=(a,k)=>{if(k!=='xWay')return false;a.way7.user=null;a.way7=null;walk(a);return true}
 // ───── 프레임마다
 let clk=0
 function frame(t){clk=t;const DT=last==null?0:min(2,max(0,t-last)),steps=max(1,Math.ceil(DT/.1-1e-9)),dt=DT/steps;last=t // 느린 화면에서 문만 느려져 몸이 먼저 지나가던 것(12/27): 지난 시간만큼 다 움직임
  for(const [a,r] of [...scripts]){let n=0;while(scripts.get(a)===r&&t>=r.at&&n++<12){const q=r.g.next();if(q.done){scripts.delete(a);break}r.at=q.value===Infinity?Infinity:max(r.at===0?t:r.at,t-.05)+q.value}
   }
  for(let k7=0;k7<steps;k7++)for(const q of all){if(q.kind==='held')continue;if(q.opener&&!k7)pushing(q,t);if(q.kind!=='card'){let g=q.goal&&!q.rev7?1:0;if(!g&&q.v>0&&!q.rev7&&inDoor7(q)){g=1;q.goal=1;q.seen=now}/* 그려진 몸이 문턱에 있으면 안 닫힘 */if(q.free&&q.v!==g){// 문짝이 누구에게 닿으려 하면 그 자리에서 멈춤
    const v=g>q.v?min(1,q.v+dt/cfg.open):max(0,q.v-dt/(cfg.shut*1.25));q.hit7=touches7(q,v);if(q.hit7&&(q.jam=(q.jam||0)+dt)<12){if(q.v<.02&&q.jam>1.5&&!q.flip7){q.flip7=1;q.dir=-q.dir}
     // 오래 막히면 도로 닫고 건너편 사람에게 차례를 줌
     if(g&&q.jam>2.5&&q.v>=.02&&!q.rev7){const b=active.find(a=>a.f===q.f&&inArc(q,a.x,a.y,q.dir,.3)&&a.goal);if(b){q.rev7=b;q.opener=q.claim=null;stat['차례 바꿈']=(stat['차례 바꿈']||0)+1}}
     if(!q.rev7)continue}if(!q.hit7)q.jam=0;if(!q.hit7)q.flip7=0}
   if(q.v!==g)q.v=g>q.v?min(1,q.v+dt/cfg.open):max(0,q.v-dt/(q.kind==='swing'?cfg.shut*1.25:cfg.shut));continue}
   const j=q.leaf>0?1:0,o=q.th[j];if(q.home38&&!q.user)q.goalT=q.home38()>0?cfg.turn:0;if(q.grab){const p=q.grab.h.tip(.04);if(p){const h=at(q,hinge(q),0),x=p[0]-h[0],z=p[2]-h[1],T=-(x*q.u[0]+z*q.u[1])*q.leaf,N=x*q.n[0]+z*q.n[1];q.th[j]=max(o,min(1.1,max(0,atan2(N,T)-atan2(.085,q.grab.rh))))}}
   else if(q.push){const {a,sg,h,rh,reach}=q.push,N=loc(q,a.rx,a.ry)[1]*sg,k=(reach-N)/rh;q.th[j]=max(o,k<=0?0:k>=.97?min(cfg.turn,o+dt*2.6):asin(k));if(h&&t>=(q.push.t||0)){q.push.t=t+.1;if(q.th[j]<1.15&&N>-.05)h.to(t,.13,{at:leafAt(q,min(1.3,q.th[j]+.06),rh,-.045,1.02),dir:[0,.1,.99],grip:.15,tag:'문판'});else if(!q.push.off){q.push.off=1;h.to(t,.45)}}}
   else if(q.goalT&&o<cfg.turn)q.th[j]=min(cfg.turn,o+max(.25,(cfg.turn-o)*4.5)*dt)
   else if(!q.goalT&&o>0){// 닫힘 장치: 천천히, 문턱이나 문짝이 도는 자리에 사람이 있으면 멈춤
     let who=null;const c=at(q,q.mid,.25);who=q.f.nav.near(c[0],c[1],null,.62);if(!who)q.th[j]=max(0,o-(cfg.rate+min(.75,o*.7))*dt)}}
  for(const a of active)if(a.hand9){const r=a.hand9.sample(t);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.way7||!a.hands7)a.hand9=null}}
  if(moving)for(const q of moving.all)if(q.hold){const h=q.hold,p=h.h.tip(h.pin);if(p){[q.x,q.y,q.z]=p;q.y+=h.up;q.yaw=h.a.ra;q.pitch=h.pitch}}}
 // ───── 화면: 문짝만 사람 장면으로 옮겨 그림(움직이는 동안만). 배경은 열리기 시작할 때와 다 닫혔을 때 두 번만 다시 그림
 let V=null
 function attach(T,unit,scene,redraw){
  if(!unit?.leaf26||V)return null;const root=new T.Group();root.name='움직이는 문짝';unit.scene.updateWorldMatrix(true,false);root.position.setFromMatrixPosition(unit.scene.matrixWorld);scene.add(root)
  const make=(m,order)=>{const g=new T.BufferGeometry(),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=order;root.add(mesh);let cap=0,buf,b,ix;return {mesh,set(L){let nv=0,ni=0;for(const p of L){nv+=p.V.length/9;ni+=p.I.length}mesh.visible=ni>0;if(!ni)return;const two=m.side!==T.DoubleSide?2:1
    if(nv>cap){cap=Math.ceil(nv*1.4)+200;g.dispose();buf=new Float32Array(cap*9);b=new T.InterleavedBuffer(buf,9).setUsage(T.DynamicDrawUsage);g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));g.setAttribute('uv',new T.InterleavedBufferAttribute(b,2,3));g.setAttribute('finish',new T.InterleavedBufferAttribute(b,4,5));ix=null}
    if(!ix||ix.length<ni*two){ix=new Uint32Array(Math.ceil(ni*two*1.4)+600);g.setIndex(new T.BufferAttribute(ix,1).setUsage(T.DynamicDrawUsage))}
    let v=0,k=0;for(const p of L){buf.set(p.V,v*9);for(let i=0;i<p.I.length;i++)ix[k++]=p.I[i]+v;v+=p.V.length/9}if(two>1){ix.copyWithin(ni,0,ni);for(let j=0;j<ni;j+=3){const a=ix[j+1];ix[j+1]=ix[j+2];ix[j+2]=a}k*=2}
    b.updateRange.count=nv*9;b.needsUpdate=true;g.index.updateRange.count=k;g.index.needsUpdate=true;g.setDrawRange(0,k)},free(){g.dispose()}}}
  const A=make(unit.ink26.solid,0),B=make(unit.ink26.blend,22),find=q=>{let b=-1,bd=.12;unit.doors.forEach((d,i)=>{const e=hypot(d.x+260-q.x,18-d.y-q.z);if(e<bd){bd=e;b=i}});return b}
  let list=all.map(q=>({q,i:find(q),on:false,key:'',parts:null})).filter(o=>o.i>=0),kept=list.filter(o=>o.q.kind==='held');list=list.filter(o=>o.q.kind!=='held')
  for(const o of kept)unit.doors[o.i].setOpen(1) // 평소 열어 두는 방화문은 열린 채로 그림
  V={stats:{calls:0,triangles:0},shows:q=>{const o=list.find(o=>o.q===q);return o?o.on&&o.parts?1:0:-1},update(){let dirty=false,ch=false;for(const o of list){const q=o.q,p=q.kind==='card'?q.th.map(v=>v/cfg.turn):[q.v,q.v],on=p[0]>.001||p[1]>.001;if(on!==o.on){o.on=on;dirty=unit.lift26(o.i,on)||dirty;ch=true}
     const key=on?p.map(v=>v.toFixed(3)).join()+unit.wallHeight:'';if(key!==o.key){o.key=key;o.parts=on?unit.leaf26(o.i,p):null;ch=true}}
    if(ch){const s=[],g=[];for(const o of list)if(o.parts)o.parts.forEach((p,k)=>p&&(k===2?g:s).push(p));A.set(s);B.set(g);V.stats.calls=+(s.length>0)+ +(g.length>0);V.stats.triangles=s.concat(g).reduce((n,p)=>n+p.I.length/3,0)}
    if(dirty)redraw()},
   dispose(){for(const o of kept)unit.doors[o.i].setOpen(0);for(const o of list)if(o.on)unit.lift26(o.i,false);A.free();B.free();scene.remove(root);V=null}}
  return V}
// 2층부터: 게임이 만든 문은 그 문을 그대로 여닫고(C.doors·autoWC193·2·3층 unit.setDoor·14·16·17층 제 문짝), 나머지는 배경에 굳은 문짝을 떼어 움직임(leaf6.js). 움직이는 동안만 배경을 1초에 16번까지 다시 그림
 function game(key){if(V||!all.length||/^(B\d|1F)$/.test(key))return V;const B=globalThis.B5,C=B?.C;if(!C?.scene||B.level!==key)return null
  const unit=C['unit'+parseInt(key)],near=(q,x,y)=>hypot(260+x-q.x,18-y-q.z)<.3,list=[],rest=[],sw=q=>q.kind==='swing'?q.v*q.dir:q.v
  for(const q of all){if(q.kind==='held')continue;if(q.kind==='card'&&q.live){if(unit?.leaves?.has?.(q.live))list.push({q,set:v=>unit.setDoor(q.live,v)});continue}
   const d=q.kind==='slide'&&[...C.doors||[],...C.autoWC193||[]].find(d=>q.live?d.id===q.live:d.setOpen&&near(q,d.x,d.y)&&abs((d.h??G)-G)<1.2);if(d){list.push({q,d,own:d.portal195,set:v=>d.setOpen(v)});if(d.portal195)d.portal195=false;continue}
   const L=C.staff14?.leaves?.filter(t=>!t.inside&&near(q,t.x,t.y));if(L?.length){list.push(staff14(q,L));continue}
   const v=Object.values(C.vip17?.doors||{}).find(d=>near(q,d.x,d.y));if(v){list.push({q,set:t=>{v.value=v.target=t}});continue}
   // 16층: 문짝이 닫힌 자리(home)로 찾음(center 는 열리면 옮겨 감). 여닫이는 엔진이 미는 쪽(q.dir) 그대로 두 쪽으로 엶 — 층은 +가 방 안쪽(into)이라 문 법선과 견줘 부호를 맞춤(전에는 음수가 0 으로 잘려 닫힌 그림을 뚫고 감, 12/27 16층 14번)
   const c=C.deck25&&Object.entries(C.deck25.doors.reduce((m,d)=>((m[d.id]??=[]).push(d),m),{})).find(([,g])=>near(q,g.reduce((s,d)=>s+(d.home||(d.at7??=[...d.center]))[0],0)/g.length,g.reduce((s,d)=>s+(d.home||d.at7)[1],0)/g.length));if(c){const I=c[1][0].into,k=q.kind==='swing'&&I?(I[0]*q.n[0]-I[1]*q.n[1]<0?-1:1)*cfg.turn/(Math.PI/2):1;list.push({q,id25:c[0],set:t=>C.deck25.setDoor(c[0],t*k)});continue}
   rest.push(q)}
  const M=rest.length?createLeaves6(globalThis.THREE,C,rest,G):null;for(const q of rest){const r=M.of(q);list.push({q,r,set:(v,th)=>M.set(r,th)})}
  const pose=q=>q.kind==='card'?q.slide?[q.th[0]/cfg.turn,q.th[1]/cfg.turn].map(v=>min(1,v)):q.th.slice():q.kind==='swing'?[q.v*cfg.turn*q.dir,q.v*cfg.turn*q.dir]:[q.v,q.v]
  let top=C.scene;while(top.parent)top=top.parent;const mine=M?function(...v){mine.prev?.apply(this,v);M.flush()}:null;if(mine){mine.prev=top.onBeforeRender;top.onBeforeRender=mine}
  let at=0,late=false;for(const o of list)o.v=0
  V={stats:{calls:0,triangles:0},list,leaves:M,shows:q=>{const o=list.find(o=>o.q===q);return !o||o.r&&!o.r.parts.length?-1:+(abs(o.v)>.02)},update(){let ch=false;for(const o of list){const q=o.q,v=q.kind==='card'?max(...q.th)/(Math.PI/2):sw(q);if(abs(v-o.v)>.002||v===0&&o.v!==0||o.r&&v&&o.n!==o.r.parts.length){o.v=v;o.n=o.r?.parts.length;o.set(v,pose(q));ch=true}}if(!ch&&!late)return;const t=performance.now();late=true;if(t-at>60){at=t;late=false;M?.flush();(B.inner46||B.resize)?.()}},
   dispose(){for(const o of list){try{if(!o.r)o.set(0,[0,0])}catch(e){}if(o.d&&o.own)o.d.portal195=true;o.end?.()}try{M?.dispose()}catch(e){}if(mine){if(top.onBeforeRender===mine)top.onBeforeRender=mine.prev;else for(let h=top.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}mine.prev=null}/* 끼운 차례와 다르게 빠져도 사슬에서 자기만 빠짐. 전에는 남아서 떠난 층이 통째로 붙들렸음(12/31) */V=null}}
  return V}
 // 14층: 층이 스스로 가진 문짝 그림을 빌려 씀(평소엔 숨겨 두고 큰 그림에 합쳐 그리는 것 → 움직이는 동안만 제 그림으로)
 function staff14(q,L){const U=globalThis.THREE.Object3D.prototype.updateMatrix,o={q,v:0,set(v){o.v7=v}};for(const t of L){let vis=t.mesh.visible;const m=t.mesh,auto=m.matrixAutoUpdate
    Object.defineProperty(m,'visible',{configurable:true,get:()=>vis||abs(o.v7||0)>.001,set:v=>{vis=v}})
    m.matrixAutoUpdate=true;m.updateMatrix=function(){const v=o.v7||0;if(abs(v)>.001){if(t.sliding){this.position.x=t.P[0]+t.sign*v*t.W*cos(t.a);this.position.z=t.P[1]-t.sign*v*t.W*sin(t.a)}else{const lu=[cos(t.a)*t.sign,-sin(t.a)*t.sign],n=[q.n[0],q.n[1]];/* 경첩에서 문짝 끝으로 가는 쪽이 n 쪽으로 돎 */const d=-lu[0],e=-lu[1],s=(e*n[0]-d*n[1])>0?1:-1;this.rotation.y=t.a+s*v*cfg.turn}}U.call(this)}
    const p=o.end;o.end=()=>{p?.();delete m.updateMatrix;Object.defineProperty(m,'visible',{configurable:true,writable:true,enumerable:true,value:vis});m.matrixAutoUpdate=auto}}
  return o}
 // 한 장을 다 그린 뒤의 몸 자리를 적어 둠(sim.advance 끝에서 부름): 문 계산(frame)은 대본들이 몸 자리를 고치기 전에 돌아서 rx·ry 를 그대로 보면 옛 자리임
 const drawn=()=>{for(const a of active){a.wrx=a.rx;a.wry=a.ry}}
 return {drawn,game,hold,tick,frame,finished,arrive,retry,attach,all,open,stat,moving,hands:H,get view(){return V}}
}


// 손물건·음식의 RGBA32UI 원본은 같은 꼭짓점과 0 패딩이 여러 번 나온다.
// GPU에는 전과 같은 네 단어를 보내고, CPU에는 원래 점과 참조 번호만 남긴다.
function stockRows44(W,H,nv,compact){
 const remap=compact&&nv>=65536?new Uint32Array(nv):null
 const ids=compact?new (remap?Uint32Array:Uint16Array)(W*H):null
 const B=new Uint32Array((ids?nv+1:W*H)*4)
 let used=0
 return {B,
  at(offset,i){
   if(!ids)return offset
   const id=remap?(remap[i]||(remap[i]=++used)):i+1 // 0 = 패딩
   ids[offset/4]=id
   return id*4
  },
  texture(T,s){return stockTexture44(T,s,remap?B.slice(0,(used+1)*4):B,remap&&used<65536?new Uint16Array(ids):ids)}
 }
}
function stockTexture44(T,s,words,ids){
 let data=ids?null:words
 const t=new T.DataTexture(data,s.W,s.H,T.RGBAIntegerFormat,T.UnsignedIntType)
 t.internalFormat='RGBA32UI';t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true
 if(!ids){s.B=data;return t}
 // 첫 업로드, 문맥 복구, 검사기의 table.B 읽기 모두 같은 표를 얻는다.
 function read(){
  if(!data){
   data=new Uint32Array(ids.length*4)
   for(let i=0;i<ids.length;i++){
    const a=i*4,b=ids[i]*4
    data[a]=words[b];data[a+1]=words[b+1];data[a+2]=words[b+2];data[a+3]=words[b+3]
   }
  }
  return data
 }
 const access={enumerable:true,configurable:true,get:read,set(v){if(v!==data){data=v;words=ids=null;t.onUpdate=null}}}
 Object.defineProperty(s,'B',access);Object.defineProperty(t.image,'data',access)
 t.onUpdate=()=>{data=null}
 return t
}

// 푸드홀에서 움직이는 것(쟁반·그릇·물컵·숟가락·의자·진동벨) 그리기. 자료: tools/food_pack.cjs 가 만든 FOODS6_DATA.
// props6 와 같은 방법: 세모 32개 조각을 표 하나에 두고 찍음 → 불투명 1번 + 비치는 것 1번. 단계는 화면에 보이는 크기로만 고름(의자·쟁반 모두 같은 잣대).
// 먹으면 줄어드는 모습은 모양을 바꾸지 않고 점마다 적힌 차례표와 '남은 양' 하나로 셰이더가 정함.
function createFoods6(T,D,{max=1400,linear=false}={}){
 const chair38=new URLSearchParams(globalThis.location?.search||'').get('chair38')!=='0'
 const contact38=chair38?'#define CONTACT38 1':''
 const CH=32,WD=20,V3=CH*3,{min,max:mx,ceil,floor}=Math,items=D.items,uni={stock:{value:null},slot:{value:null},range:{value:D.range},bowl:{value:new T.Vector3(...D.bowl)},map:{value:null}}
 const slots=new Float32Array(max*16),slotT=new T.DataTexture(slots,4,max,T.RGBAFormat,T.FloatType);slotT.magFilter=slotT.minFilter=T.NearestFilter;slotT.generateMipmaps=false;uni.slot.value=slotT
 const VS=`
precision highp float;precision highp int;precision highp usampler2D;
uniform highp usampler2D stock;uniform highp sampler2D slot;uniform float range;uniform vec3 bowl;
attribute vec2 aI;varying vec3 vC,vN;varying vec2 vT;varying float vM;varying float vA;
int s16(uint v){return int(v<<16u)>>16;}
void main(){
 int c=int(aI.x+.5),r=int(aI.y+.5),v=int(position.x+.5);
 uvec4 t=texelFetch(stock,ivec2((c%${WD})*${V3}+v,c/${WD}),0);
 vec4 a=texelFetch(slot,ivec2(0,r),0),b=texelFetch(slot,ivec2(1,r),0),d=texelFetch(slot,ivec2(2,r),0),k=texelFetch(slot,ivec2(3,r),0);
 vec4 p=vec4(vec3(float(s16(t.x&65535u)),float(s16(t.x>>16u)),float(s16(t.y&65535u)))/32767.*range,1.);
 vT=vec2(float(t.y>>16u),float(t.z&65535u))/65535.;vC=pow(vec3(float(t.z>>16u&255u),float(t.z>>24u),float(t.w&255u))/255.,vec3(2.2));
 vec2 e=vec2(float(t.w>>8u&255u),float(t.w>>16u&255u))/255.*2.-1.;int m=int(t.w>>24u);vM=float(m);vA=k.x;bool gone=false;
 if(m>=192){p.y*=k.w;p.xz*=mix(.88,1.,k.w);gone=k.w<.03;vM=float(m-64);} // 컵의 물: k.w = 남은 물
 else if(m>=8&&m<128){int q=m/8;vM=float(m-q*8);              // k = 남은 양, 그릇 깊이, 바닥 폭, 다 먹었나
  if(q==15)gone=k.w<.5;else if(q==14)gone=k.w>.5||k.x<.03;else if(q>=12)gone=k.x<(q==12?.35:.7);
  else{if(q>1)gone=k.x<=float(q-2)*.092+.05;float u=max(k.x,.10);p.xz=bowl.xz+(p.xz-bowl.xz)*mix(k.z,1.,u);p.y-=k.y*(1.-u);if(q==1&&k.x<=0.)gone=true;}}
 if(m==154)vC=vec3(.512,.691,.734);
 if(m==218)vC=vec3(.312,.527,.645);
 if(m==5)vC*=k.xyz; // 색 바꾸는 물건(가방·진동벨 불빛)
 vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float q=max(-n.z,0.);n.x+=n.x>=0.?-q:q;n.y+=n.y>=0.?-q:q;
 vN=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));
 gl_Position=gone?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(dot(a,p),dot(b,p),dot(d,p),1.);
 ${contact38}
 #ifdef CONTACT38
 if(m==6)gl_Position.z-=.000002*gl_Position.w;
 #endif
}`,OUT=linear?'c':'mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c))',FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN;varying vec2 vT;varying float vM;varying float vA;
void main(){
 vec3 N=vN*inversesqrt(max(1.e-7,dot(vN,vN)));if(!gl_FrontFacing)N=-N;vec3 c=vC;float o=1.;vec3 pic=pow(texture2D(map,vT).rgb,vec3(2.2));if(vM<4.5&&vT.x<.985)c*=pic;vec3 base=c;
 if(vM>6.5&&vM<7.5){}                                  // 의자: 층 그림과 같은 밝기가 이미 들어 있음
 ${contact38}
 #ifdef CONTACT38
 else if(vM>5.5&&vM<6.5){
  // A radial contact has no bright diagonal, regardless of the winding of the two faces.
  float r=length((vT-.49949)*2.002);
  o=.32*(1.-smoothstep(.38,.92,r))*clamp(vA,0.,1.);
  if(o<.002)discard;
  c=vec3(.024,.018,.013);
 }
 #else
 else if(vM>5.5&&vM<6.5){vec2 b=abs(vT-.5)*2.;o=.35*(1.-smoothstep(.55,1.,max(b.x,b.y)))*(1.-.37*length(b))*vA;}
 #endif // 바닥 그늘
 else{
  vec3 li=mix(vec3(.5648,.5040,.4185),vec3(.66,.6252,.5970),.5+.5*N.y)+vec3(.6,.5684,.5270)*max(0.,dot(N,vec3(-.4649,.7597,.4847)))+vec3(.2168,.2168,.24)*max(0.,dot(N,vec3(.7120,.4691,.5251)))+vec3(.5,.4110,.3430)*max(0.,dot(N,vec3(.3821,.7393,-.5545)));
  bool clear=vM>127.5;float s=clear?.22:vM<.5?0.:vM<1.5?.03:vM<2.5?.07:vM<3.5?.14:vM<4.5?.3:.04;
  vec3 h=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])+vec3(-.4649,.7597,.4847));
  c=base*li+(vM>3.5&&vM<4.5?vC*2.+.1:vec3(1.))*s*pow(max(0.,dot(N,h)),vM>1.5?40.:14.);if(clear){
   if(abs(vM-154.)<.51)c=mix(base,c,.13);
   o=clamp((vM-128.)/63.+.10,0.,1.);
  }
 }
 gl_FragColor=vec4(${OUT},o);
}`
 const group=new T.Group();group.name='AN’S • 푸드홀'
 const passes=[0,1].map(k=>{const g=new T.InstancedBufferGeometry(),p=new Float32Array(V3*3);for(let i=0;i<V3;i++)p[i*3]=i;g.setAttribute('position',new T.BufferAttribute(p,3))
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,toneMapped:false,transparent:!!k,depthWrite:!k});m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=k?-1:-2;group.add(mesh);return {g,mesh,a:null,list:[],cap:0}})
 function commit(p){const n=p.list.length/2;p.mesh.visible=n>0;if(!n)return 0
  if(n>p.cap){p.cap=ceil(n*1.4)+64;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}
  p.a.array.set(p.list);p.a.updateRange.count=n*2;p.a.needsUpdate=true;p.g.instanceCount=n;return 1}
 let ready=false
 function fill(u){const nv=D.nv,ni=D.ni,V=[];let o=0
  for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
  const I=new Uint32Array(ni);let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
  // The four legs ended at 374 mm (381 on the third mesh), below the 382 mm base.
  // Move their top ring only, in the per-load decoded copy. Never mutate packed data.
  if(chair38)for(const level of items.chair?.l||[])for(const [a,n,pass] of level)if(pass===0){
   for(let j=a*3;j<(a+n)*3;j++){
    const i=I[j],y=V[1][i]*D.range/32767
    if(V[10][i]===7&&V[5][i]<65&&(Math.abs(y-.374)<.0003||Math.abs(y-.381)<.0003))
     V[1][i]=Math.round(.384*32767/D.range)
   }
  }
  // 아래 put와 lod는 음식의 원본(0번)만 사용한다. 손물건은 모든 단계를 보존.
  const compact=globalThis.ANS_MEM44!==false&&globalThis.ANS_MEMORY39===true
  const levels=k=>compact?[items[k].l[0]]:items[k].l
  let chunks=0;for(const k in items)for(const l of levels(k))for(const r of l){r[3]=chunks;r[4]=ceil(r[1]/CH);chunks+=r[4]}
  const W=WD*V3,H=ceil(chunks/WD),layout=stockRows44(W,H,nv,compact),B=layout.B
  for(const k in items)for(const l of levels(k))for(const r of l)for(let t=0;t<r[1]*3;t++){const i=I[r[0]*3+t],c=r[3]+floor(t/V3),at=layout.at((floor(c/WD)*W+(c%WD)*V3+t%V3)*4,i)
   B[at]=(V[0][i]|V[1][i]<<16)>>>0;B[at+1]=(V[2][i]|V[3][i]<<16)>>>0;B[at+2]=(V[4][i]|V[5][i]<<16|V[6][i]<<24)>>>0;B[at+3]=(V[7][i]|V[8][i]<<8|V[9][i]<<16|V[10][i]<<24)>>>0}
  api.table={W,H};uni.stock.value=layout.texture(T,api.table);ready=true}
 const UP=[0,0],DOWN=[0,0],stats={props:0,calls:0,triangles:0};let n=0,tri=0,px=0,E=null,mark=0
 const api={mesh:group,items,passes,slots,uniforms:uni,shaders:[VS,FS],stats,get ready(){return ready},
  // pxm = 1 m 가 화면 몇 점인지, view = 카메라 곱(화면 밖은 안 그림)
  begin(pxm,view){n=tri=0;px=pxm;E=view?.elements||null;for(const p of passes)p.list.length=0;return ready},
  get right(){if(!E)return 0;return Math.atan2(-E[8],E[0])}, // 화면 오른쪽을 보는 각(김을 늘 화면 쪽으로)
  sees(x,y,z,r=.6){if(!E)return true;const w=E[3]*x+E[7]*y+E[11]*z+E[15],m=1+r*(Math.hypot(E[0],E[4],E[8]))/w,q=1+r*(Math.hypot(E[1],E[5],E[9]))/w;return w>0&&Math.abs((E[0]*x+E[4]*y+E[8]*z+E[12])/w)<m&&Math.abs((E[1]*x+E[5]*y+E[9]*z+E[13])/w)<q},
  lod(o,size,key='lod'){o[key]=0;return 0},
  /* kind = 물건 이름(하나 또는 여럿: 같은 자리에 겹쳐 그림), M = 3×4 줄 차례 12칸, k = [남은 양, 깊이, 폭, 물/다 먹음] */
  put(kinds,l,M,k0=1,k1=0,k2=1,k3=0){if(n>=max)return;const o=n*16;for(let i=0;i<12;i++)slots[o+i]=M[i];slots[o+12]=k0;slots[o+13]=k1;slots[o+14]=k2;slots[o+15]=k3
   for(const kind of kinds)for(const r of items[kind].l[0]){const p=passes[r[2]].list;for(let c=0;c<r[4];c++)p.push(r[3]+c,n);tri+=r[1]}n++},
  end(){if(n){if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true}let c=0;for(const p of passes)c+=commit(p);stats.props=n;stats.calls=c;stats.triangles=tri;return stats},
  dispose(){for(const p of passes){p.g.dispose();p.mesh.material.dispose()}slotT.dispose();uni.stock.value?.dispose();uni.map.value?.dispose()}}
 api.loaded=typeof stock31==='function'?stock31(T,D,uni,fill,false):(async()=>{if(D.atlas&&typeof Image!=='undefined'){const im=new Image();im.src=D.atlas;await im.decode();const t=new T.Texture(im);t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t}
  if(D.raw){fill(D.raw);return}const raw=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0));fill(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()))})()
 return api
}


// 푸드홀 살림: 주문 → 조리·담기 → 내주기 → 먹기(줄어듦) → 반납대에 쌓임 → 직원이 치움, 그리고 의자 하나하나.
// 손님·직원의 움직임은 sim.js 가 정하고, 여기는 그 상태를 매 걸음(tick) 읽어 물건을 옮김. 물건은 늘 어느 한 자리에만 있음: 주방·담는 곳·내주는 곳·손·식탁·반납대·치우는 손·설거지 통.
// 숫자(비율·초)는 HALL6 한 곳. 전부 어림값(제미나이 12/26).
const HALL6={
 menu:{무쇠솥:['gomtang','gomtang','bibimbap'],면가락:['kalguksu','kalguksu','jjamppong'],도롱:['tteokbokki','gimbap','skewers'],유즈나미:['ramen'],붉은등:['jajang','jjamppong','jajang'],사테라:['pho','pho','grill'],BUN:['burger']},
 plate:2.3,           // 담는 데 걸리는 초
 leftover:.35,        // 음식을 남기는 손님
 push:{women:.48,men:.32,full:.36}, // 의자를 넣는 비율(여·남), 넣는 사람 가운데 끝까지 넣는 몫 → 전체의 15% 아래
 party:.5,            // 둘이 온 몫(한 사람은 자리, 한 사람은 주문)
 water:.32,           // 빈 컵으로 받아 앉은 뒤 물 뜨러 가는 몫(나머지는 물이 찬 컵)
 mess:.6,             // 떠난 자리에 구긴 휴지·물 얼룩이 남는 몫 → 닦을 때까지 그 자리는 안 줌
 full:-.33,part:[-.265,-.135],leave:[.06,.30],pull:[.20,.30], // 앉는 자리 기준 앞뒤(m). - 가 식탁 밑. part = 식탁 밖으로 15~30 cm
 pile:5}              // 반납대 한 더미
function createFoodhall(D,P,{ground=0,female=()=>false,seed=7}={}){
 const {sin,cos,min,max,abs,hypot,PI,floor}=Math,A6=(u)=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t
 let rs=seed*7919+13;const rnd=()=>((rs=Math.imul(rs,1664525)+1013904223>>>0)>>>8)/16777216
 const L={ordered:0,served:0,returned:0,washed:0,seeded:0},meals=new Set(),chairs=new Map(),shops=new Map(),racks=[],tubs=[],crew=[],mess=new Map(),taps=[];let F=null,S=null,now=0,last=null,events=[]
 const log=(k,o)=>{if(api.trace)events.push([+now.toFixed(2),k,o])}
 // 3×4 행렬: 자리와 도는 각, 또는 뼈 행렬에서 크기만 뺀 것
 const at=(x,y,z,a=0,o=new Float32Array(12))=>{const c=cos(a),s=sin(a);o[0]=c;o[1]=0;o[2]=s;o[3]=x;o[4]=0;o[5]=1;o[6]=0;o[7]=y;o[8]=-s;o[9]=0;o[10]=c;o[11]=z;return o}
 const bone=(M,k,p,o=new Float32Array(12))=>{for(let c=0;c<3;c++){const l=hypot(M[k+c],M[k+4+c],M[k+8+c])||1;for(let r=0;r<3;r++)o[r*4+c]=M[k+r*4+c]/l}for(let r=0;r<3;r++)o[r*4+3]=M[k+r*4+3]+o[r*4]*p[0]+o[r*4+1]*p[1]+o[r*4+2]*p[2];return o}
 const off=(M,p,o=new Float32Array(12))=>{o.set(M);for(let r=0;r<3;r++)o[r*4+3]=M[r*4+3]+M[r*4]*p[0]+M[r*4+1]*p[1]+M[r*4+2]*p[2];return o}
 const blend=(A,B,t,lift=0)=>{if(t<=0)return A;if(t>=1)return B;const o=new Float32Array(12);for(let i=0;i<12;i++)o[i]=ln(A[i],B[i],t);for(let c=0;c<3;c++){const l=hypot(o[c],o[4+c],o[8+c])||1;o[c]/=l;o[4+c]/=l;o[8+c]/=l}o[7]+=lift*sin(PI*t);return o}
 const api={mess,crew,ledger:L,meals,chairs,racks,shops,tubs,events,trace:false}
 // ───── 처음 한 번: sim 의 층·사람을 받음
 api.rest9=(f,j)=>{const c=chairs.get(j);return c?[0,-c.rest,0]:null}
 api.start=o=>{S=o;F=Object.values(o.frames).find(f=>f.shops.some(s=>s.food));if(!F)return
  const G=ground
  for(const s of F.shops)if(s.food){const [x,z,,,a]=s.counter,r=[cos(a),-sin(a)],f=[sin(a),cos(a)],key=Object.keys(HALL6.menu).find(k=>s.title.includes(k)),p=(u,v)=>[x+r[0]*u+f[0]*v,z+r[1]*u+f[1]*v]
   const y=(s.top??.95)+G+.004,m=(v,h=0)=>{const q=p(.105,v);return at(q[0]-f[0]*-.086,y+h,q[1]-f[1]*-.086,a+PI)} // 쟁반 앞쪽(손 닿는 쪽)이 손님을 봄
   const side=Math.sign((s.pickup[0]-x)*r[0]+(s.pickup[1]-z)*r[1])||1,g=p(-side*0+side*1.815,-.62)
   const q={s,menu:HALL6.menu[key]||['kalguksu'],plateM:m(-.17),passM:m(key==='도롱'?-.17:.13),stack:{x:p(0,-.66)[0],z:p(0,-.66)[1],a:a+PI/2,n:12},passAt:[...p(.105,key==='도롱'?-.05:.13),y+.03],board:{x:p(-.30,.20)[0],y:y-.004,z:p(-.30,.20)[1],a},plate:null,pass:null,tub:{x:g[0],z:g[1],a,list:[],door:p(side*1.815,.74)}};shops.set(s,q);tubs.push(q.tub)}
  // 반납대: 앞쪽 자리만(뒤쪽은 판으로 막혀 있음). 칸 두 개, 칸마다 두 더미
  const bays=new Map();F.returns=F.returns.filter(o=>{const [x,z,a]=o.q;if(cos(a)>-.5&&F.returns.some(v=>cos(v.q[2])<-.5))return false;return true})
  for(const o of F.returns){const [x,z,a]=o.q,cx=F.returns.filter(v=>abs(v.q[1]-z)<.1&&abs(v.q[0]-x)<2).reduce((n,v,i,l)=>n+v.q[0]/l.length,0),bx=cx+Math.sign(x-cx||1)*.578;const r={o,cx,x:bx,z:z-.75,a:0,y:.823+G+.004,piles:[-.235,.235].map(u=>({x:bx+u,list:[],who:null}))};racks.push(r);o.food6=r
   // 줄은 바깥쪽으로 비스듬히: 가운데는 미화 직원과 통 자리
   const e=Math.sign(x-cx)||1,L6=[o.q];for(let j=1;j<6;j++){const px=x+e*.60*j,pz=z+.46*j,b=L6[j-1];if(!F.nav.free(px,pz,.285)||!F.nav.line(b[0],b[1],px,pz,.269))break;L6.push([px,pz,Math.atan2(b[0]-px,b[1]-pz),-1])}if(L6.length>1)o.line=L6}
  // 반납대마다 미화 직원 한 명과 바퀴 달린 통 하나. 통이 차면 가까운 주방으로 밀고 가서 비움
  for(const cx of new Set(racks.map(r=>r.cx))){const R=racks.filter(r=>r.cx===cx),z=R[0].o.q[1],base=[cx,z+.02,PI,-1]
   // 문 열기 전(첫 화면 전)에 그 자리에 서 있던 손님은 빈 데로 옮겨 세움
   for(const [px,pz] of [[cx,z],[cx,z+.95]])for(const b of S.active)if(b.f===F&&(b.role==='guest'||b.role==='patrol')&&b.chair<0&&hypot(b.x-px,b.y-pz)<.85)for(let i=0;i<400;i++){const k=floor(rnd()*F.nav.N),x=F.nav.X[k],y=F.nav.Y[k];if(hypot(x-b.x,y-b.y)>9||hypot(x-px,y-pz)<1.6||!F.nav.free(x,y,.39)||F.nav.near(x,y,b,.8))continue;b.x=b.px=b.rx=x;b.y=b.py=b.ry=y;b.field=null;F.nav.insert(b);break}
   const a=S.make(F,'server',base,{id:'미화',home:base});a.hall=1;S.stop(a,'idle',10)
   const door=[...shops.values()].map(q=>q.tub).filter(t=>F.nav.free(t.door[0],t.door[1],.27)&&F.nav.nearest(t.door[0],t.door[1],1.25)>=0).sort((p,q)=>hypot(p.door[0]-cx,p.door[1]-z)-hypot(q.door[0]-cx,q.door[1]-z))[0]
   const b2=[cx+(cx<300?3:-3),z+4.5];{const k=F.nav.nearest(b2[0],b2[1],1.6);if(k>=0){const q=[F.nav.X[k],F.nav.Y[k],0,-1];if(!F.nav.near(q[0],q[1],null,.7)){const h2=S.make(F,'server',q,{id:'홀',home:q});h2.due=1+2*rnd()}}} // 식탁 닦고 의자 넣는 직원 한 명 더
   crew.push({a,R,base,spot:[cx,z+.02,PI,-1],cart:{x:cx,z:z+.95,a:0,list:[]},door,phase:'idle',t:0,hold:[],block:{x:cx,y:z+.95,px:cx,py:z+.95,a:0,stamp:0,born:-1,id:-1,f:F}});F.nav.insert(crew.at(-1).block)}
  for(const [x,z] of [[281.4,4.8],[318.6,4.8]])for(const [u,v,a] of [[0,1.22,PI],[-.76,.35,PI/2],[-.76,-.35,PI/2],[.76,.35,-PI/2],[.76,-.35,-PI/2]])if(F.nav.free(x+u,z+v,.27)&&F.nav.nearest(x+u,z+v,1.25)>=0)taps.push({q:[x+u,z+v,a,-1],who:null,x,z})
  // 의자: 좌석표에 있는 것만. 처음에는 누군가 넣어 둔 모습 그대로 섞음
  const obj=new Map();for(const k of F.nav.objects)if(k.type==='chair')obj.set(k.id,k)
  for(const {q} of F.open){const i=q[3],[x,z,a,,w=.43,d=.44]=F.src.chairs[i],u=rnd(),c={i,x,z,a,w,d,k:obj.get(i),rest:0,shift:0,cx:0,cz:0,yaw:0,ty:0,user:null,cap:HALL6.pull[1],mode:'rest',since:0}
   c.rest=S.nine?-.02-.08*u:u<.35?HALL6.full+.05*rnd():u<.86?ln(...HALL6.part,rnd()):.02;c.back=[-sin(a),-cos(a)];chairs.set(i,c)}
  F.jobs.push=function(j){const q=j.q;if(q&&q.node===undefined){const k=F.nav.ids[F.nav.grid(q[0],q[1])];if(k>=0)q.node=k}return Array.prototype.push.call(this,j)}
  room()
  // 갈 곳의 길 칸은 의자가 움직이기 전에 정해 둠(나온 의자에 가려 못 찾는 일 막기)
  const pin=q=>{if(q&&q.node===undefined){const k=F.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0);if(k>=0)q.node=k}};for(const q of [...F.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.home]),...F.p.walk,...F.p.look,...F.p.pairs.flat(),...F.p.seats,...(F.p.rests||[]),...F.returns.flatMap(r=>r.line),...F.moves.map(m=>m.out),...taps.map(t=>t.q),...crew.flatMap(h=>[h.base,h.spot,h.door.door])])pin(q)
  for(const c of chairs.values()){if(c.rest>0)c.rest=min(c.rest,c.cap);place(c);c.off=c.rest;c.yaw=c.ty=c.rest>0?.05:0}
  for(const a of S.active)if(a.f===F&&a.role==='guest'&&a.state==='eat'){const s=[...shops.keys()][floor(rnd()*shops.size)],m=make(a,s);L.seeded++;m.loc='table';a.due=now+(a.due-now)*1.5;m.start=now;m.from=.35+.65*rnd();m.amt=m.from;m.water=.3+.6*rnd();m.dry=false;m.seat=a.slot.q;seat(a)}
 }
 // 의자가 얼마나 나와도 되나: 모두 한꺼번에 나와도 길이 안 끊기고 다른 것과 안 겹치는 만큼만
 function room(){const n=F.nav,list=[...chairs.values()],hit=(c,v)=>{const x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;for(const k of n.objects){if(k===c.k||abs(k.x-x)>3&&k.u<1&&k.v<1)continue;const o=chairs.get(k.id),far=k.type==='chair'&&o?o.cap:0,kx=k.x+(far?o.back[0]*far:0),kz=k.y+(far?o.back[1]*far:0);if(sat(x,z,c.a,c.w/2,c.d/2,kx,kz,k))return true}return false}
  for(const c of list)while(c.cap>0&&hit(c,c.cap))c.cap=max(0,c.cap-.05)
  const goals=F.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup]).concat(F.returns.map(r=>r.q),F.p.walk,F.p.look).filter(Boolean),keep=()=>{// 막힌 칸을 빼고도 목적지가 다 이어지나
   for(const c of list){c.k.x=c.x+c.back[0]*c.cap;c.k.y=c.z+c.back[1]*c.cap}
   const ok=new Uint8Array(n.N);for(let i=0;i<n.N;i++)ok[i]=+n.free(n.X[i],n.Y[i],.27);let best=0,seen=null
   const start=n.nearest(goals[0][0],goals[0][1],1.25);const q=[start];seen=new Uint8Array(n.N);seen[start]=1;for(let h=0;h<q.length;h++){const v=q[h];for(let j=v*8,e=j+n.deg[v];j<e;j++){const w=n.links[j];if(!seen[w]&&ok[w]){seen[w]=1;q.push(w)}}}
   for(const c of list){c.k.x=c.x;c.k.y=c.z}
   const cut=[];for(let i=0;i<n.N;i++)if(ok[i]&&!seen[i])cut.push(i);return cut}
  for(let t=0;t<6;t++){const cut=keep();if(!cut.length)break;let any=0;for(const c of list)if(c.cap>0&&cut.some(i=>hypot(n.X[i]-c.x,n.Y[i]-c.z)<1.1)){c.cap=max(0,c.cap-.1);any=1}if(!any)break}
  n.shut=new Uint8Array(n.N)
 }
 function sat(x,z,a,u,v,X,Z,k,gap=0){const c=cos(a),s=sin(a),dx=X-x,dz=Z-z,ax=[[c,-s,u,v,1],[s,c,u,v,2],[k.c,-k.s,0,0,3],[k.s,k.c,0,0,4]];for(const q of ax){const ra=abs(q[0]*c-q[1]*s)*u+abs(q[0]*s+q[1]*c)*v,rb=abs(q[0]*k.c-q[1]*k.s)*k.u+abs(q[0]*k.s+q[1]*k.c)*k.v;if(abs(dx*q[0]+dz*q[1])>=ra+rb+gap-1e-4)return false}return true}
 // 길 찾기에 알림: 뒤로 나온 의자는 그 자리의 네모를 옮기고, 둘레 칸을 막힌 칸으로 표시
 const late=new Set();function place(c,who=c.user){const v=max(0,c.rest);if(abs(v-c.shift)<1e-4){late.delete(c);return}if(v>c.shift&&!clearAt(c,v,who)){late.add(c);return}late.delete(c);const n=F.nav;c.shift=v;c.k.x=c.x+c.back[0]*v;c.k.y=c.z+c.back[1]*v
  const g=n.grid(c.x,c.z);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const k=n.ids[g+i+j*nx];if(k>=0)n.shut[k]=+!n.free(n.X[k],n.Y[k],.262)}}
 const clearAt=(c,v,who)=>{const x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;for(const b of S.active)if(b!==who&&b.f===F&&hypot(b.x-x,b.y-z)<.60)return false;return true}
 function make(a,s){const q=shops.get(s),dry=rnd()<HALL6.water*1.4&&!a.carry6?.some(q=>q.how==='hand'||q.how==='cup'||q.how==='forearm'),m={id:++L.ordered,a,dry,shop:q,dish:q.menu[floor(rnd()*q.menu.length)],amt:0,water:dry?0:1,loc:'kitchen',born:now,start:0,from:1,left:rnd()<HALL6.leftover?.12+.22*rnd():0,rate:1+1.1*rnd()**2,fin:0};a.meal6=m;meals.add(m);return m}
 function seat(a){const c=chairs.get(a.chair);if(c){c.user=a;c.mode='seat';c.rest=0;place(c)}}
 // ───── 층을 떠났다 돌아온 손님(life27.js): 처음 장면의 음식을 거두고(clear), 먹던 그 음식을 먹던 만큼 다시 놓음(plant). where = table 식탁 · hand 든 쟁반 · kitchen 아직 주방
 api.clear=a=>{if(!F)return;if(a.meal6){meals.delete(a.meal6);a.meal6=null}const c=a.chair6||chairs.get(a.chair);if(c&&c.user===a){c.user=null;c.mode='rest';if(!(c.rest<0))c.rest=-.02-.08*rnd();place(c)}a.chair6=null;a.party=null}
 api.plant=(a,q,where,amt=1)=>{if(!F)return null;const s=shops.has(F.shops[q.shop])?F.shops[q.shop]:[...shops.keys()][floor(rnd()*shops.size)],m=make(a,s);if(q.dish)m.dish=q.dish
  if(where==='kitchen')return m;m.loc=where;m.start=now;m.dry=false;m.from=m.amt=min(1,max(0,amt));m.water=q.water??.3+.6*m.amt
  if(where==='table'){m.seat=a.slot.q;seat(a)}else if(m.amt<.35){m.fin=1;m.lift=now}return m}
 // ───── 매 걸음
 api.tick=time=>{if(!F)return;now=time
  for(const a of S.active){if(a.f!==F){if(a.meal6)L.lost=(L.lost||0)+1;continue}
   if(a.role==='server'){server(a);continue}
   if(a.role!=='guest')continue
   let m=a.meal6
   if(!m&&a.state==='findBell'&&shops.has(a.s)){m=make(a,a.s);log('주문',[m.id,a.id,m.dish])}
   if(m){
    if(a.state==='pickup'){const q=m.shop
     if(m.loc==='kitchen'||m.loc==='plate'||m.loc==='pass'&&!m.t1){if(m.loc==='pass'&&now-m.set>.35){m.t1=now;const k=q.s.cook;a.since=k.since=now;a.due=k.due=now+2.0;if(globalThis.Audit38B)globalThis.Audit38B.release(a,k,m,now,q.passAt);else a.target=k.target=q.passAt.slice()}else{a.due=q.s.cook.due=now+.6}}
     else if(m.t1&&m.loc==='pass'&&now>=m.t1+1.0){m.loc='hand';q.pass=null;L.served++;log('내줌',[m.id])}
    }else if(m.loc==='pass'&&m.t1&&a.state!=='pickup'){m.loc='hand';m.shop.pass=null;L.served++}
    if(a.state==='eat'){if(m.loc==='hand'||m.back){m.loc='table';m.back=0;m.start=now;m.from=m.amt;m.w0=m.water;m.seat=a.slot.q;a.due+=40+90*rnd();log('앉음',[m.id])}
     if(a.party)together(a,m);if(m.dry&&now-m.start>2.6&&!(a.party&&a.party.b.meal6!==m&&!a.party.done))fetchWater(a,m);else if(!m.wait)eat(m,a)}
    else if(m.loc==='table'&&!a.tap7){m.loc='hand';m.fin=1;m.lift=now;if(rnd()<HALL6.mess){const v=F.open.find(v=>v.q===m.seat);if(v&&(!v.owner||v.owner===a))dirty(v,a)}}
    if(a.tap7)tap(a,m)
    if(a.state==='giveBack'&&m.loc==='hand'){const r=a.rack?.food6,u=now-a.since
     if(r&&!m.pile){const p=r.piles.filter(p=>p.list.length<HALL6.pile&&!(p.who?.id)).sort((x,y)=>x.list.length-y.list.length)[0];if(p){m.pile=p;m.level=p.list.length;p.list.push(m);m.t2=now;a.due=now+1.5}else a.due=max(a.due,now+.5)}
     if(m.pile&&now>=m.t2+.75){m.loc='rack';m.a=null;a.meal6=null;a.tray=false;a.pose=10;L.returned++;log('반납',[m.id,m.level+1])}}
   }
   if(a.party||!m&&a.state==='approach'&&shops.has(a.s))party(a)
   chair(a)
  }
  for(const q of shops.values())kitchen(q)
  for(const r of racks){const f=r.o.fifo;let any=false;for(let i=1;i<f.length;i++){const a=f[i-1],b=f[i],d=v=>hypot(v.x-r.o.q[0],v.y-r.o.q[1]);if(a.state==='return'&&b.state!=='giveBack'&&d(a)>d(b)+.6){f[i-1]=b;f[i]=a;any=true}}if(any)S.rackLine(r.o)}
  for(const h of crew)hall(h)
  for(const c of late)place(c)
  bagTick();grill()
  tidy()
  for(const j of F.jobs)if(j.kind==='clean'&&!j.pile&&!j.six){j.six=1;aim(j)}
 }
 // 물 뜨러 다녀오기: 쟁반은 식탁에 두고 컵만 들고 감
 function fetchWater(a,m){const t=taps.filter(t=>!t.who).sort((p,q)=>hypot(p.q[0]-a.x,p.q[1]-a.y)-hypot(q.q[0]-a.x,q.q[1]-a.y))[0];m.dry=false;if(!t||hypot(t.q[0]-a.x,t.q[1]-a.y)>26){m.nowater=1;return}
  t.who=a;const v=a.slot;v.owner=m;a.slot=null;a.tap7={t,v,t0:now,phase:'go',keep:max(20,a.due-now)};S.leaveChair(a);S.go(a,'browse',t.q,10);log('물 뜨러',[m.id]);L.taps=(L.taps||0)+1}
 function tap(a,m){const w=a.tap7,end=()=>{w.t.who=null;w.v.owner=a;a.slot=w.v;w.phase='back';if(a.chair!==w.v.q[3])a.chair=a.exitChair=-1;S.go(a,'toSeat',w.v.q,10)}
  if(w.phase==='go'){if(a.state==='look'){w.phase='fill';w.at=now;a.due=now+30;a.target=null}else if(a.state!=='browse'){if(a.slot){a.slot.owner=null;a.slot=null}S.go(a,'browse',w.t.q,10);if((w.tries=(w.tries||0)+1)>3)end()}}
  if(w.phase==='fill'){m.water=min(1,max(0,(now-w.at-.7)/1.6));if(now-w.at>2.9)end()}
  else if(w.phase==='back'){if(a.state==='eat'){m.back=1;a.due=now+w.keep;a.tap7=null;L.tapsBack=(L.tapsBack||0)+1}
   else if(a.state!=='toSeat'){if(a.slot&&a.slot!==w.v)a.slot.owner=null;w.v.owner=a;a.slot=w.v;a.chair=a.exitChair=-1;S.go(a,'toSeat',w.v.q,10)}
   else if(a.slot!==w.v){if(a.slot)a.slot.owner=null;w.v.owner=a;a.slot=w.v;S.go(a,'toSeat',w.v.q,10)}}}
 // 떠난 자리: 닦을 때까지 임자를 '치울 자리'로 둠
 function dirty(v,a){if(mess.has(v))return;const s=v.q,o={v,t:now,x:s[0]+.40*sin(s[2]),z:s[1]+.40*cos(s[2]),a:s[2]+rnd()*6,tissue:rnd()<.7,stain:rnd()<.55,wipe:0,asked:0};mess.set(v,o)}
 function tidy(){for(const [v,o] of mess){if(!v.owner)v.owner=o;if(o.wipe>=1){mess.delete(v);if(v.owner===o)v.owner=null;L.wiped=(L.wiped||0)+1;continue}
   if(v.owner===o&&!o.by&&!F.jobs.some(j=>j.seat===v.q)&&F.jobs.length<22&&!S.active.some(a=>a.role==='server'&&a.job?.seat===v.q&&(a.state==='serverWalk'||a.state==='clean'))){const j={q:v.q,seat:v.q,kind:'clean',for:0,deadline:now+120};F.jobs.unshift(j)}}}
 // 둘이 옴: 하나(b)는 자리를 맡고 외투를 옆 의자에 걸어 둠, 하나(a)는 주문. a 가 오면 손을 흔들고, 이어서 b 가 주문하러 감. 먼저 받은 사람은 기다렸다 같이 먹음
 const bagOf=b=>b.carry6?.find(q=>q.kind==='A11_shoulder'||q.kind==='A12_backpack')
 const bags=new Set() // 의자에 올려 둔 가방: 그 사람 어깨에서 내려 빈 의자 → 일행이 오면 바닥으로 → 일어날 때 다시 멤
 function bagTick(){for(const g of bags){const b=g.b;if(b.f!==F||!(b.state==='sit'||b.state==='eat'||b.party&&b.party===g.P)){globalThis.Audit38B?.collectBag?.(g,now);g.q.off=false;bags.delete(g);continue}if(!g.t1&&(g.P.a.state==='toSeat'&&hypot(g.P.a.x-g.c.x,g.P.a.y-g.c.z)<1.9||g.P.a.state==='eat'&&g.P.a.slot===g.P.va||b.party!==g.P))g.t1=now}}
 function party(a){const P=a.party
  if(!P){if(a.asked6===a.s&&now-a.askT<30)return;a.asked6=a.s;a.askT=now;if(rnd()>HALL6.party)return
   const b=S.active.filter(b=>b.f===F&&b!==a&&b.role==='guest'&&!b.party&&!b.party29&&!b.hands7&&!b.sale7&&!b.slide7&&!b.row7&&!b.meal6&&!b.pair&&!(b.cart7||b.park7||b.basket7||b.hand7||b.mach7||b.lock7?.c.busy)&&(b.state==='stroll'||b.state==='view'||b.state==='browse'&&!b.touch7)&&b.face6!==a.face6&&hypot(b.x-a.x,b.y-a.y)<22).sort((p,q)=>hypot(p.x-a.x,p.y-a.y)-hypot(q.x-a.x,q.y-a.y)+(bagOf(q)?9:0)-(bagOf(p)?9:0))[0];if(!b)return
   let best=null,err=1e9;for(const v of F.open)if(!v.owner&&!v.shop&&!mess.has(v))for(const w of F.open)if(w!==v&&!w.owner&&!w.shop&&!mess.has(w)){const d=hypot(v.q[0]-w.q[0],v.q[1]-w.q[1]);if(d<1.40&&d>.5){const e=hypot(v.q[0]-b.x,v.q[1]-b.y)+(d>1?0:2)+rnd()*4;if(e<err&&!F.nav.near(v.q[0],v.q[1],b,.56)){err=e;best=[v,w]}}}
   if(!best)return;const p={a,b,va:best[1],vb:best[0],phase:'hold',t:now};S.release(b);b.record=null;p.vb.owner=b;b.slot=p.vb;p.va.owner=p;a.party=b.party=p;L.parties=(L.parties||0)+1;S.go(b,'toBench',p.vb.q,10);log('일행',[a.id,b.id]);return}
  if(P.a!==a)return partner(P,a)
  const m=a.meal6;P.live=now
  if(!m&&a.s==null){return split6(P)}                         // 주문을 그만둠
  if(a.state==='toSeat'&&m&&a.slot!==P.va&&!a.tap7){if(a.slot)a.slot.owner=null;P.va.owner=a;a.slot=P.va;a.chair=a.exitChair=-1;a.chair6&&(a.chair6.user=null,a.chair6=null);S.go(a,'toSeat',P.va.q,14)}
  if(!m&&P.phase!=='hold'&&a.state!=='eat')split6(P)}
 function partner(P,b){const a=P.a
  if(P.phase==='hold'){if(b.state==='sit'){b.due=now+30;if(!P.sat){P.sat=now;const q=bagOf(b),c=chairs.get(P.va.q[3]);if(q&&c&&!c.user){const entry38={b,P,q,c,t0:now+.9,own:chairs.get(P.vb.q[3])};q.off=!globalThis.Audit38B?.reserve?.(entry38);c.rest=max(c.rest,.0);bags.add(entry38)}}if(a.state==='eat'&&a.party===P&&now-a.since>2.5&&!b.meal6){ // 이제 내 차례
      const v=b.slot;S.leaveChair(b);b.slot=null;v.owner=P;P.phase='order';if(!S.queue(b,null,F.shops.filter(s=>shops.has(s)))){b.slot=v;v.owner=b;P.phase='hold';b.exitChair=-1;return split6(P)}}}
   else if(b.state!=='toBench'){return split6(P)}}
  else if(P.phase==='order'){const m=b.meal6;if(!m&&b.s==null)return split6(P)
   if(b.state==='toSeat'&&m&&b.slot!==P.vb&&!b.tap7){if(b.slot)b.slot.owner=null;P.vb.owner=b;b.slot=P.vb;b.chair=b.exitChair=-1;b.chair6&&(b.chair6.user=null,b.chair6=null);S.go(b,'toSeat',P.vb.q,14)}
   if(b.state==='eat'){P.done=1;P.phase='eat'}}}
 function together(a,m){const P=a.party;if(P.a===a&&!P.done&&P.phase!=='eat'){m.wait=1;m.start=now;m.from=m.amt;a.due=now+30;if(now-(P.w0??(P.w0=now))>150){m.wait=0;P.done=1}return}
  if(P.done){m.wait=0;const b=P.a===a?P.b:P.a,n=b.meal6;if(n&&n.loc==='table'&&m.loc==='table'){n.wait=0;const end=now+100+80*rnd();for(const [x,y] of [[a,m],[b,n]]){x.due=end+rnd()*2;y.start=now;y.from=y.amt;x.party=null}L.together=(L.together||0)+1}else if(!n)a.party=null}}
 function split6(P){for(const x of [P.a,P.b])if(x.party===P){x.party=null;if(x.meal6)x.meal6.wait=0;if(x===P.b&&x.state==='sit')x.due=now+1;if(x.state==='eat'&&x.due-now<40)x.due=now+90}for(const v of [P.va,P.vb])if(v.owner===P)v.owner=null}
 // 다 먹은 자리를 치우러 가는 자리: 의자 뒤에서 손이 닿는 빈 칸
 function aim(j){const c=chairs.get(j.seat[3]);if(!c)return;j.chair=c;let k;const n=F.nav,v=max(0,c.rest)+c.d/2+.36;for(const [b,s] of [[v,0],[v+.08,.22],[v+.08,-.22],[v+.2,0]]){const x=c.x+c.back[0]*b+cos(c.a)*s,z=c.z+c.back[1]*b-sin(c.a)*s;if(n.free(x,z,.27)&&(k=n.nearest(x,z,1.25))>=0){j.q=[x,z,Math.atan2(c.x-x,c.z-z),-1];j.q.node=k;return}}}
 function eat(m,a){if(!isFinite(a.due))return;const u=min(1,max(0,(now-m.start-1.2)*m.rate/max(1,a.due-5-m.start))) /* 먹는 빠르기는 사람마다: 먼저 다 먹은 사람은 물을 마시며 기다림 */,t=ln(m.from,m.left,u);m.goal=t;m.wet=ln(m.w0??(m.w0=m.water),.16,min(1,u*1.05))
  if(!a.mouth6||a.mouth6.lift>.4||a.screenHeight<60||t<m.amt-.12){m.amt=min(m.amt,t);m.water=min(m.water,m.wet)}if(u>=1&&a.due-now<6){m.fin=1}if(u>=1)m.amt=m.left}
 // 담기: 다음에 나갈 한 그릇만. 주방 아래에서 쟁반을 꺼내 담고, 앞이 비면 앞으로 밂
 function kitchen(q){const s=q.s
  if(!q.plate){let best=null;for(const a of [s.pass,...s.ready,...s.wait.map(w=>w.owner)])if(a?.meal6?.loc==='kitchen'&&(a.state!=='bell'||a.due-now<HALL6.plate+1.4)&&a.state!=='findBell'&&(!best||(a===s.pass?-1:a.due===Infinity?a.since:a.due+1e3)<(best===s.pass?-1:best.due===Infinity?best.since:best.due+1e3)))best=a
   if(best){const m=q.plate=best.meal6;m.loc='plate';m.set=now;log('담기',[m.id,m.dish])}}
  if(q.plate){const m=q.plate;m.amt=min(1,max(0,(now-m.set-.55)/(HALL6.plate-.75)));if(now-m.set>=HALL6.plate&&!q.pass){m.loc='pass';m.amt=1;m.set=now;q.pass=m;q.plate=null}}
  const t=q.tub;if(t.list.length>=8||t.list.length&&now-t.t>70){for(const m of t.list){m.loc='washed';meals.delete(m);L.washed++}t.list=[]}}
 // ───── 의자: 앉을 때 빠지고, 일어나면 넣는 사람·덜 넣는 사람·그냥 가는 사람
 function chair(a){const i=a.chair;let c=a.chair6
  if(S.nine){// 의자는 앉고 일어나는 대본(seats9.js)이 움직임. 여기는 누가 쓰는지만 적음
   if(i>=0&&chairs.has(i)&&(!c||c.i!==i)){if(c){c.user=null;c.mode='rest';place(c)}c=a.chair6=chairs.get(i);c.user=a;c.mode='in'}
   if(!c)return
   if((a.state==='eat'||a.state==='sit')&&c.mode==='in'&&!a.seat9)seat(a)
   if(a.seat9?.way==='out'&&c.mode!=='out'){c.mode='out';c.rest=-.02-.08*rnd()}
   if(a.chair<0){a.chair6=null;c.user=null;c.mode='rest';c.since=now;place(c);L.in9=(L.in9||0)+1}
   return}
  if(i>=0&&chairs.has(i)&&(!c||c.i!==i)){c=a.chair6=chairs.get(i);c.user=a;c.mode='in';c.was=c.rest;c.pull=min(c.cap+.02,ln(...HALL6.pull,rnd()))}
  if(!c)return
  if((a.state==='eat'||a.state==='sit')&&c.mode!=='seat')seat(a)
  if(c.mode==='seat'&&a.exitChair>=0){// 일어나 나감: 뒤로 뺀 만큼 길에도 알림
   c.pull=min(c.cap,ln(...HALL6.pull,rnd()));if(clearAt(c,c.pull,a)){c.mode='out';c.rest=c.pull;place(c)}else c.pull=min(c.pull,.04)}
  if(a.chair<0){// 몸이 다 빠짐
   a.chair6=null;c.user=null;const w=female(a),p=HALL6.push[w?'women':'men'],u=a.tap7||a.party?1:rnd();c.mode='rest';c.since=now
   if(a.state==='toSeat'||a.state==='seatWait'||a.state==='toBench'){c.rest=min(c.cap,c.off??c.was??c.rest);place(c);return}
   if(u<p){c.next=u<p*HALL6.push.full?HALL6.full:ln(...HALL6.part,rnd());const k=u<p*HALL6.push.full?'full':'part';c.rest=max(c.rest,.02);a.tuck6=c.tk={c,k,t0:now,from:c.rest};L[k]=(L[k]||0)+1}
   else{L.leave=(L.leave||0)+1;c.ty=(rnd()-.5)*.30;place(c)}
   log('의자',[c.i,u<p?(c.next).toFixed(2):'그대로',a.id])}}
 // 참이면 그 사람은 이번 걸음에 서 있음(의자 넣는 중, 쟁반 더미 드는 중)
 api.hold=(a,time)=>{const t=a.tuck6
  if(t){const c=t.c,n=F.nav,face=w=>{const o=arc(w-a.a);a.a+=max(-TURN6,min(TURN6,o));return min(headStep6(o),a.seen6?headStep6(max(0,abs(arc(w-a.ra))-.35)+TURN6):1)}
   if(t.go)face(Math.atan2(c.x-a.x,c.z-a.y))
   // 그리는 몸이 아직 뒤따라오는 중이면 다 오고 나서 의자 쪽으로 돎
   if(!t.go&&a.seen6&&hypot(a.rx-a.x,a.ry-a.y)>.07&&time-t.t0<1.6)return true
   if(!t.go){const v=max(.52,t.from+c.d/2+.33),x=c.x+c.back[0]*v,z=c.z+c.back[1]*v,d=hypot(x-a.x,z-a.y),far=d>.17,k6=face(far?Math.atan2(x-a.x,z-a.y):Math.atan2(c.x-a.x,c.z-a.y)),h=min(d,far?.12*k6:.03) // 멀면 몸을 돌려 걸어가고, 다 와서는 의자를 보며 반걸음씩
    if(d<.02){t.go=time;return true}
    let X=a.x+(x-a.x)/d*h,Z=a.y+(z-a.y)/d*h;if(!n.free(X,Z,.256)){X=a.x+c.back[0]*.03;Z=a.y+c.back[1]*.03} // 모서리에 걸리면 먼저 뒤로 한 발
    if(time-t.t0>3.4||n.near(X,Z,a,.545)||!n.free(X,Z,.256)||!n.free((X+a.x)/2,(Z+a.y)/2,.254)){a.tuck6=null;L[t.k]--;if(t.done)a.due=time+30;else L.leave=(L.leave||0)+1;c.rest=t.from;c.ty=.1;place(c);return false}
    a.x=X;a.y=Z;n.insert(a);return true}
   const u=A6((time-t.go-.4)/.85),want=ln(t.from,c.next,u),e=max(c.d/2+.27,want+c.d/2+.36),x=c.x+c.back[0]*e,z=c.z+c.back[1]*e,d=hypot(x-a.x,z-a.y),h=min(d,.09);c.rest=want;place(c)
   if(d>.01){const X=a.x+(x-a.x)/d*h,Z=a.y+(z-a.y)/d*h;if(!n.near(X,Z,a,.545)&&n.free(X,Z,.256)){a.x=X;a.y=Z;n.insert(a)}}
   if(time-t.go>=1.55){c.rest=c.next;c.ty=0;place(c);a.tuck6=null;a.reach6=null;a.frozen=a.blocked=0;if(t.done)a.due=time+30}return true}
  // 일을 고르기 바로 전: 가까운 일을 맨 앞으로(치울 자리가 먼저)
  if(a.role==='server'&&!a.hall&&!a.goal&&a.due<=time&&F.jobs.length>1){let k=0,e=1e9;F.jobs.forEach((j,i)=>{const d=hypot(j.seat[0]-a.x,j.seat[1]-a.y)-(j.for===0?9:0)-(j.old??(j.old=0));if(d<e){e=d;k=i}});if(k)F.jobs.unshift(...F.jobs.splice(k,1));for(const j of F.jobs)j.old+=2}
  if(a.hall){const h=crew.find(h=>h.a===a);if(a.goal){if(a.state!=='home')S.go(a,'home',h.to,h.hold.length||h.push?14:10);return false}return true}
  return false}
 function server(a){if(a.hall)return;const j=a.job
  // 닦기: 의자를 두 손으로 넣으며 다가섬 → 몸을 숙여 행주로 식탁을 문지름(휴지는 행주와 함께 쥐어 감)
  if(a.state==='clean'&&j&&j.chair){const c=j.chair,o=[...mess.values()].find(o=>o.v.q===j.seat)
   if(!j.on){j.on=now;a.due=now+30;j.push=!c.user&&c.rest>(S.nine?.03:-.1);if(!c.user&&hypot(a.x-c.x-c.back[0]*max(0,c.rest),a.y-c.z-c.back[1]*max(0,c.rest))<.95){const from=j.push?max(c.rest,.02):c.rest;c.rest=from;c.next=j.push?ln(HALL6.full,HALL6.part[1],rnd()):from;a.tuck6=c.tk={c,k:'tidy',t0:now,from,done:1};if(j.push)L.tidy=(L.tidy||0)+1}else{j.wipe=now;a.due=now+4.4}}
   else if(!a.tuck6&&!j.wipe){j.wipe=now;a.due=now+4.4}
   if(j.wipe||a.tuck6)a.a+=max(-.4,min(.4,arc(j.seat[2]-a.a)))
   if(j.wipe&&o){o.by=a;o.job=j;o.wipe=min(1,max(.001,(now-j.wipe-.5)/3.2));if(now>=a.due-.3)o.wipe=1}
  }
 }
 // 미화 직원 한 바퀴: 더미 들기 → 통에 넣기 → 차면 주방으로 밀고 가기 → 돌아오기
 function hall(h){const a=h.a,c=h.cart,there=q=>hypot(a.x-q[0],a.y-q[1])<.02,to=(q,ph,pose=10)=>{h.to=q;h.phase=ph;h.t=now;if(there(q)){S.stop(a,'idle',pose);a.a=q[2]}else S.go(a,'home',q,pose)}
  // 빈 카트 복귀. 자리를 떠나는 손님의 발이 마지막 한 걸음까지
  // 빠져나간 뒤에만 그 자리에 카트를 세운다.
  if(h.wait&&!F.nav.near(h.block.x,h.block.y,a,.56)){
    const p=h.block
    let free=true
    for(const b of S.active){
      if(b===a||b.f!==F||Math.abs(b.x-p.x)>1||Math.abs(b.y-p.y)>1)continue
      const x=b.px-p.x,z=b.py-p.y,dx=b.x-b.px,dz=b.y-b.py
      const t=max(0,min(1,-(x*dx+z*dz)/max(1e-9,dx*dx+dz*dz)))
      if((x+t*dx)**2+(z+t*dz)**2<.505**2){free=false;break}
    }
    if(free){h.wait=0;c.x=p.x;c.z=p.y;c.a=0;p.born=a.stamp;F.nav.insert(p)}
  }
  if(a.goal)return;const u=now-h.t
  if(a.state!=='idle'&&a.state!=='clean')S.stop(a,'idle',10)
  if(['toPile','toCart','toDoor','back'].includes(h.phase)&&!there(h.to))return to(h.to,h.phase,h.hold.length||h.push?14:10)
  switch(h.phase){
   case 'idle':{const p=h.R.flatMap(r=>r.piles).filter(p=>p.list.length&&p.list.every(m=>m.loc==='rack')).sort((x,y)=>y.list.length-x.list.length)[0]
    if(c.list.length>=14||c.list.length>7&&!p&&now-c.t>30){h.push=1;F.nav.remove(h.block);const q=[...h.door.door,Math.atan2(h.door.x-h.door.door[0],h.door.z-h.door.door[1]),-1];q.node=h.door.door.node;return to(q,'toDoor',14)}
    if(p&&p.list.length>=2){h.p=p;return to(h.spot,'toPile')}
    if(!there(h.base))to(h.base,'idle');break}
   case 'toPile':h.phase='take';h.t=now;S.stop(a,'clean',14);a.a=PI;h.p.who=a;h.n=0;break
   case 'take':if(u>.3+h.n*.42){const m=h.p.list.at(-1);if(m?.loc==='rack'&&h.n<HALL6.pile){h.p.list.pop();m.loc='pile';m.t3=now;m.k=h.n++;m.h=h;h.hold.push(m)}else if(u>h.n*.42+.9){h.p.who=null;to(h.base,'toCart',14)}}break
   case 'toCart':h.phase='drop';h.t=now;S.stop(a,'clean',14);a.a=0;for(const m of h.hold){m.loc='cart';m.t4=now;m.n=c.list.length;c.list.push(m)}c.t=now;break
   case 'drop':if(u>.8){h.hold=[];h.phase='idle';S.stop(a,'idle',10)}break
   case 'toDoor':h.phase='empty';h.t=now;S.stop(a,'clean',14);for(const m of c.list){m.loc='tub';m.t4=now;m.from6=[c.x,c.z,c.a];m.n=h.door.list.length;m.tub=h.door;h.door.list.push(m)}h.door.t=now;c.list=[];log('주방으로',[h.door.list.length]);break
   case 'empty':if(u>1.6)to(h.base,'back',14);break
   case 'back':h.push=0;h.phase='idle';S.stop(a,'idle',10);c.x=h.base[0];c.z=h.base[1]+.93;c.a=0;h.wait=1;break
  }}
 // ───── 그리기: 엔진이 관절을 푼 뒤 부름. R = createFoods6, people = 그린 사람 차례, M = 그 관절 행렬
 let stock=null;const DISH=(k,amt=1)=>{const n='dish_'+k;if(!stock[n].stages)return n;const s=amt>.83?0:amt>.5?1:amt>.16?2:3;return s?n+'_'+s:n},D6=[-.043,.019,.074]
 api.draw=(R,people,M,clock,ROW6=288)=>{if(!F||!R.ready)return R.end();api.last=R.stats;stock=R.items;const G=ground,I=R.items,dt=last==null?0:min(.2,max(0,clock-last));last=clock
  const diners38=[]
  for(const m of meals)if(m.seat&&m.loc==='table')diners38.push({q:m.seat,id:m.id,tray:true})
  globalThis.Audit38?.arrange?.(diners38,.415)
  const idx=new Map();for(let j=0;j<people.length;j++)idx.set(people[j],j)
  const size=.43
  function full(m,B,cup=null,spoon=null){const l=R.lod(m,size),d=I[DISH(m.dish)];R.put(['tray',DISH(m.dish,m.amt)],l,B,m.amt,d.deep||0,d.narrow||1,m.fin);R.put(['cup'],l,cup||off(B,I.cup.at),1,0,1,m.water);R.put(['spoon'],l,spoon||off(B,I.spoon.at))
   const hot=m.loc==='table'?1-(clock-(m.hot??(m.hot=m.loc==='table'&&m.id<=L.seeded?clock-50*(m.id%3):clock)))/110:1;if(l<2&&hot>.05&&m.amt>.3&&(d.deep||m.dish==='tteokbokki'))for(let i=0;i<3;i++){const f=(clock*.38+i*.333+m.id*.37)%1,X=off(B,[D6[0]+.02*sin(f*5+m.id+i*3),D6[1]+.05+f*.12,D6[2]]),y=R.right,z=.8+f*1.0,o=at(X[3],X[7],X[11],y);for(const c of [0,4,8,1,5,9])o[c]*=z;R.put(['steam'],l,o,.95*sin(PI*f)*hot)}}
  for(const m of meals){let B=null,a=m.a,j=a?idx.get(a):null,q=m.shop,cup=null,spoon=null
   if(m.loc==='kitchen'||m.loc==='washed')continue
   if(m.loc==='plate')B=blend(at(q.stack.x+.086*-sin(q.stack.a),.845+G+q.stack.n*.0135,q.stack.z-.086*cos(q.stack.a),q.stack.a),q.plateM,A6((clock-m.set)/.55),.10)
   else if(m.loc==='pass')B=blend(q.plateM,q.passM,A6((clock-m.set)/.4))
   if(m.loc==='rack'||m.pile&&m.loc==='hand'){const r=racks.find(r=>r.piles.includes(m.pile)),p=m.pile;B=at(p.x,r.y+m.level*.113,r.z+.086,PI)}
   if(m.loc==='hand'||m.loc==='table'||m.loc==='pass'&&m.t1){
    if(j==null){if(m.loc==='pass'){}else if(m.loc==='rack'){}else if(m.seat&&m.loc==='table'){const s=m.seat,x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]);B=at(x,.762+G+.004-.002,z,s[2])}else continue}
    else{const k=j*ROW6;let H=bone(M,k+16*12,[0,-.008,-.086]);if(a.tray8)H=blend(H,a.tray8.M,a.tray8.k);let E=H
     if(m.loc==='table'&&(a.state!=='eat'||m.back)){const s=m.seat,x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]);E=at(x,.740+G+.004,z,s[2]);if(a.tap7){const h=k+14*12,D0=[M[h+1],M[h+5],M[h+9]],l=hypot(...D0),bx=[M[h],M[h+4],M[h+8]],n=hypot(...bx);cup=blend(off(E,I.cup.at),at(M[h+3]+D0[0]/l*.085-bx[0]/n*.045,M[h+7]+D0[1]/l*.085-.045,M[h+11]+D0[2]/l*.085-bx[2]/n*.045,a.ra),A6((clock-a.tap7.t0)/.5))}}
     if(m.loc==='table'&&a.state==='eat'&&!m.back){const s=m.seat;if(s){const x=s[0]+(s.reach38??.415)*sin(s[2]),z=s[1]+(s.reach38??.415)*cos(s[2]),W=at(x,.740+G+.004,z,s[2]);E=blend(H,W,A6((clock-m.start)/.35)*(a.due-clock<1.9?A6((a.due-clock-1.2)/.6):1))}
      const pr=a.draw?.prop;if(pr===5||pr===6){const w=A6((clock-(m.pt??(m.pt=clock)))/.3);cup=bone(M,k+17*12,[0,0,0]);const rest=off(E,I.cup.at);cup=pr===5?cup:blend(rest,cup,0);if(pr===6){const u=bone(M,k+18*12,[0,0,0]),o=new Float32Array(12);for(let r=0;r<3;r++){o[r*4]=u[r*4+2];o[r*4+1]=u[r*4+1];o[r*4+2]=-u[r*4];o[r*4+3]=u[r*4+3]-u[r*4+2]*.144}spoon=o}}else m.pt=null}
     if(m.loc==='pass')B=blend(B,E,A6((clock-m.t1-.62)/.38));else if(m.pile)B=blend(E,B,A6((clock-m.t2-.15)/.6),.05);else{B=E;if(m.t1&&clock-m.t1<1.02)B=blend(q.passM,E,A6((clock-m.t1-.62)/.38))}}}
   if(m.loc==='pile'){const h=m.h,s=idx.get(h.a);if(s==null)continue;const p=m.pile,r=racks.find(r=>r.piles.includes(p)),A=at(p.x,r.y+m.level*.113,r.z+.086,PI),T=bone(M,s*ROW6+16*12,[0,-.008,-.086]);stack(m,A6((clock-m.t3)/.55),A,T,m.k,h.hold.length,1);continue}
   if(m.loc==='cart'||m.loc==='tub'){const h=m.h,c=m.loc==='cart'?h.cart:m.tub,s=idx.get(h.a),T=off(at(c.x,.475+G,c.z,c.a),[0,0,-.086]);if(!R.sees(c.x,.7,c.z,1))continue
    const A=m.loc==='tub'?off(at(m.from6[0],.475+G,m.from6[1],m.from6[2]),[0,0,-.086]):s==null?T:bone(M,s*ROW6+16*12,[0,-.008,-.086]);stack(m,A6((clock-m.t4-(m.k||0)*.05)/.6),A,T,m.n,m.loc==='tub'?m.tub.list.length:c.list.length,2);continue}
   if(!B||!R.sees(B[3],B[7],B[11])&&!(cup&&R.sees(cup[3],cup[7],cup[11])))continue
   full(m,B,cup,spoon)}
  // 겹쳐 든 더미: 쟁반은 쟁반끼리, 그릇은 그릇끼리, 컵은 컵끼리
  function stack(m,u,A,T,k,N,cols){const l=R.lod(m,size),d=I[DISH(m.dish)],lift=.18*(u<1);R.put(['board'],l,blend(A,off(T,[0,k*.0135,0]),u,lift));const c=k%cols,h=floor(k/cols),X=off(T,[cols>1?c*.215-.065:0,N*.0135-.0135+h*.030,0])
   R.put([DISH(m.dish,0)],l,blend(A,X,u,lift),min(m.amt,.04),d.deep||0,d.narrow||1,0);R.put(['cup'],l,blend(off(A,I.cup.at),off(T,[I.cup.at[0]-c*.0,N*.0135-.0135+.019+k*.026,c*.09]),u,lift),1,0,1,0)}
  for(const q of shops.values()){const t=q.stack;if(!R.sees(t.x,.9,t.z))continue;const l=R.lod(t,size),B=off(at(t.x,.822+G,t.z,t.a),[0,0,-.086]);R.put(['stand'],l,at(t.x,G,t.z,t.a));for(let i=l===2?t.n-1:0;i<t.n;i++)R.put(['board'],l,off(B,[0,i*.0135,0]))}
  for(const g of bags){if(g.stable38)continue;const c=g.c,o=g.own,A=at(c.x+c.back[0]*(c.off??0),G-.022+(1-A6((clock-g.t0)/.6))*.35,c.z+c.back[1]*(c.off??0),c.a+c.yaw),s=(c.x-o.x)*cos(o.a)-(c.z-o.z)*sin(o.a)>.1?-1:1,B=at(o.x+cos(o.a)*s*.30-o.back[0]*.16,G-.43,o.z-sin(o.a)*s*.30-o.back[1]*.16,o.a);if(clock<g.t0||!R.sees(A[3],.6,A[11]))continue
   const t=g.q.tint||[.2,.15,.12];R.put([g.q.kind==='A12_backpack'?'pack':'bag'],R.lod(g,.4),g.t1?blend(A,B,A6((clock-g.t1)/.9),.10):A,t[0]*1.6,t[1]*1.6,t[2]*1.6)}
  // 진동벨: 계산하고 받아 손에 쥠 → 울리면 빨간 불이 깜빡임 → 받을 때 카운터에 돌려놓음
  for(const m of meals)if(m.a&&(m.loc==='kitchen'||m.loc==='plate'||m.loc==='pass')){const a=m.a,j=idx.get(a);if(j==null)continue;const r=a.bellSide===1?14:11,h=j*ROW6+r*12,D0=[M[h+1],M[h+5],M[h+9]],n=hypot(...D0),bx=[M[h],M[h+4],M[h+8]],e=hypot(...bx),w=r===11?1:-1,ring=a.state==='passWait'||a.state==='collect',f=ring&&(clock*3+m.id)%1<.55?1:0
   const H=at(M[h+3]+D0[0]/n*.10+w*bx[0]/e*.028,M[h+7]+D0[1]/n*.10+w*bx[1]/e*.028,M[h+11]+D0[2]/n*.10+w*bx[2]/e*.028,a.ra),p=m.shop.passAt,s=m.shop.s,C=at(p[0]+(s.staff[0]-s.chef[0])*.34,p[2]-.03,p[1]+(s.staff[1]-s.chef[1])*.34,0)
   const B=m.t1?blend(H,C,A6((clock-m.t1)/.45),.04):blend(C,H,A6((clock-m.born-.05)/.5),.04);if(R.sees(B[3],B[7],B[11]))R.put(['bell'],R.lod(m,.12,'lodB'),B,.25+f*3,.03+f*.1,.03+f*.08)}
  for(const o of mess.values())if(R.sees(o.x,.75,o.z)){const u=1-o.wipe,l=R.lod(o,.12),y=.7425+G+.002;if(o.stain&&u>.05){const B=at(o.x,y,o.z,o.a);for(const i of [0,2,4,6,8,10])B[i]*=u;R.put([o.a%1<.5?'ring':'stain'],l,B)}if(o.tissue){const T=at(o.x+.1*cos(o.a),y,o.z+.1*sin(o.a),o.a),j=o.by?idx.get(o.by):null;let B=T;if(o.wipe>.18&&j!=null){const h=j*ROW6+11*12;B=blend(T,at(M[h+3]+M[h+1]*.95,M[h+7]+M[h+5]*.95+.012,M[h+11]+M[h+9]*.95,o.a),A6((o.wipe-.18)/.08))}if(o.wipe<.97)R.put(['tissue'+(1+floor(o.a*7)%3)],l,B)}}
  for(const t of tubs)if(R.sees(t.x,.5,t.z))R.put(['tub'],R.lod(t,.5),at(t.x,G,t.z,t.a+PI/2))
  for(const h of crew){const a=h.a,c=h.cart,j=idx.get(a);if(h.push||h.wait){const x=a.rx??a.x,z=a.ry??a.y,y=a.ra??a.a,near=h.phase==='toDoor'&&!a.goal?1:0;c.x=x+sin(y)*.60;c.z=z+cos(y)*.60;c.a=y}
   if(R.sees(c.x,.5,c.z))R.put(['tub'],R.lod(h,.5),at(c.x,G,c.z,c.a))}
  for(const a of people){const q=a.carry6?.find(q=>q.kind==='A13_overcoat'),c=a.chair6;if(!q)continue;const on=c&&a.state==='eat'&&clock-a.since>.7&&a.due-clock>1.7;if(!on){if(a.coat6){q.off=false;a.coat6=0}continue}
   if(!a.coat6){a.coat6=a.since<0?clock-9:clock;q.off=true}const v=c.off??0,x=c.x+c.back[0]*v,z=c.z+c.back[1]*v;if(!R.sees(x,.7,z))continue;const t=q.tint||[.3,.2,.12],B=at(x,G+.22*(1-A6((clock-a.coat6)/.45)),z,c.a+c.yaw);R.put([a.id%3?'coat':'puffer'],R.lod(q,.6,'lodC'),B,t[0]*1.5,t[1]*1.5,t[2]*1.5)}
  // 번호판: 다 된 음식이 앞에 나오면 그 번호가 켜짐. 정리 중 표지: 닦는 동안만 식탁에 세움
  for(const q of shops.values()){const b=q.board,m=q.pass;if(!R.sees(b.x,1.1,b.z))continue;const l=R.lod(b,.33),B=at(b.x,b.y,b.z,b.a);R.put(['call'],l,B);if(m){const n=m.id%100;R.put(['nt'+floor(n/10),'no'+n%10],l,B)}}
  for(const o of mess.values())if(o.by&&o.wipe>0&&o.wipe<1&&R.sees(o.x,.8,o.z)){const s=o.v.q,f=o.wipe<.5?A6(o.wipe/.15):A6((1-o.wipe)/.12),j=idx.get(o.by),T=at(s[0]+cos(s[2])*.20+sin(s[2])*.36,.7425+G+.002,s[1]-sin(s[2])*.20+cos(s[2])*.36,s[2]+PI);let B=T;if(j!=null){const h=j*ROW6+14*12;B=blend(at(M[h+3]+M[h+1]*.9,M[h+7]+M[h+5]*.9-.08,M[h+11]+M[h+9]*.9,s[2]+PI),T,f,.06)}R.put(['sign'],R.lod(o,.16,'lodS'),B)}
  for(const a of people)if(a.role==='server'&&!a.hall&&(a.state==='clean'||a.state==='serverWalk'&&a.job?.kind==='clean')){const h=idx.get(a)*ROW6+11*12,f=a.state==='clean'?(a.wipe8||0):0;if(!R.sees(M[h+3],M[h+7],M[h+11]))continue;if(a.state!=='clean'||!globalThis.Audit38B)R.put(['cloth'],R.lod(a,.19,'lodW'),blend(at(M[h+3]+M[h+1]*.72,M[h+7]+M[h+5]*.72-.03,M[h+11]+M[h+9]*.72,a.ra),at(M[h+3]+M[h+1]*.9,max(.7425+G,M[h+7]+M[h+5]*.95-.028),M[h+11]+M[h+9]*.9,a.ra),f))}
  tools(R,people,M,ROW6)
  // 의자 312개: 앉고 서는 만큼 앞뒤로
  if(S.nine)for(const c of chairs.values()){const P=S.nine.chair(F,c.i),k=cos(c.a),n=sin(c.a),x=c.x+k*P[0]+n*P[1],z=c.z-n*P[0]+k*P[1];c.off=-P[1];c.yaw=P[2];if(R.sees(x,.5,z))R.put(['chair'],R.lod(c,.85),at(x,0,z,c.a+P[2]))}
  else for(const c of chairs.values()){const a=c.user;let v=c.rest,y=c.ty
   if(a){const s=a.sit4||0,d=hypot((a.rx??a.x)-c.x,(a.ry??a.y)-c.z);if(c.mode==='in')v=ln(max(c.was,ln(c.was,c.pull,A6((1.05-d)/.4))),.02,A6(s/.8));else if(c.mode==='seat')v=.02+(c.pull??.28)*(1-A6((s-.1)/.75));else v=c.rest;y=0;a.seatPull6=v}
   if(c.tk){if(c.tk.go){v=slide(c.tk,clock);c.off=v;if(clock>c.tk.go+1.6)c.tk=null}else if(clock>c.tk.t0+3)c.tk=null}
   if(c.off==null)c.off=v;const w=a?2.2:9;c.off+=max(-w*dt,min(w*dt,v-c.off));c.yaw+=max(-.6*dt,min(.6*dt,y-c.yaw))
   const x=c.x+c.back[0]*c.off,z=c.z+c.back[1]*c.off;if(!R.sees(x,.5,z))continue;R.put(['chair'],R.lod(c,.85),at(x,0,z,c.a+c.yaw))}
  return R.end()}
 const slide=(t,clock)=>t.go?ln(t.from,t.c.next,A6((clock-t.go-.4)/.85)):t.from
 // 의자를 미는 손: 등받이 위쪽 모서리를 짚음(엔진의 물건 집기와 같은 규격 a.reach6)
 let K=null
 api.hands=(clock)=>{if(!F)return;K??=reachKit();for(const a of S.active){if(a.f!==F)continue;let c=null,k=0
   if(a.tuck6){c=a.tuck6.c;const g=a.tuck6.go;k=g?A6((clock-g+.05)/.38)*A6((g+1.55-clock)/.25):0}
   const Q=a.party;if(Q&&Q.b===a&&a.state==='sit'&&a.sit4>.95&&Q.a.state==='toSeat'){const d=hypot(Q.a.rx-a.rx,Q.a.ry-a.ry);if(d<6&&d>1.4&&!(a.wave6&&clock-a.wave6.t>2.6)){const w=a.wave6||(a.wave6={t:clock}),u=A6((clock-w.t)/.45)*A6((d-1.4)/.8)*A6((w.t+2.6-clock)/.5)/* 가까이 왔을 때 잠깐만. 전에는 먼 데서부터 내내 손을 들고 있었음 */,H=1,b={drop:.44,pitch:.02,yaw:0},s=-1,r=K.pose(b,s,[s*(.30+.09*sin((clock-w.t)*7.5)),1.38,.10],[s*.12+.22*sin((clock-w.t)*7.5+.5),1,.05],a.build||1),z=-K.hipAt(b)[2],m=v=>[v[0],v[1],v[2]+z]
    a.reach6=Object.assign(a.reach6||{},{k:u,grip:.05,side:s,...b,yaw:0,back:0,tip:m(r.tip),dir:r.dir,wrist:m(r.wrist),elbow:m(r.elbow),cut:0,bend:r.bend,other:{k:0},look:[Q.a.rx,1.5,Q.a.ry]});a.push6={wave:1};continue}}else if(a.wave6)a.wave6=null
   const wj=a.role==='server'&&!a.tuck6&&a.state==='clean'&&a.job?.wipe?a.job:null
   if(wj){const u=clock-wj.wipe,f=A6((u-.05)/.55)*A6((4.25-u)/.55),s=wj.seat,fx=sin(s[2]),fz=cos(s[2]),z=sin((u-.6)*5.2)*A6((u-.6)/.3)*A6((3.7-u)/.3),P=a.push6||(a.push6={}),e=.36+.035*sin(u*2.1),tip=K.toLocal([s[0]+fx*e+fz*z*.15,.762,s[1]+fz*e-fx*z*.15],a.rx,a.ry,a.ra,a.stature)
    if(f<=.01){a.push6=null;a.reach6=null;a.wipe8=0;continue}if(!P.w||clock-P.t>.05){const r=K.solve({tip,hand:-1,W:a.build||1,want:[0,-.55,.83]});P.w=1;P.b={drop:r.drop,pitch:r.pitch,yaw:r.yaw};P.d=r.dir;P.t=clock}
    const r=K.pose(P.b,-1,tip,P.d,a.build||1),o=K.pose(P.b,1,[.17,.875,.36],[0,-.4,.9],a.build||1);a.wipe8=f;a.cut8=r.cut;a.reach6=Object.assign(a.reach6||{},{k:f,grip:.2,side:-1,...P.b,back:K.hipAt(P.b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:r.cut,bend:r.bend,other:{k:f,side:1,grip:.3,tip:o.tip,dir:o.dir,wrist:o.wrist,elbow:o.elbow},look:[s[0]+fx*.45,.76,s[1]+fz*.45]});continue}
   const W7=a.tap7&&(a.state==='browse'||a.state==='look'||a.state==='toSeat');if((a.state==='bell'||a.state==='passWait'||W7)&&a.meal6){const f=s=>!a.carry6?.some(q=>!q.off&&q.side===s&&(q.how==='hand'||q.how==='cup'||q.how==='forearm')),s=W7?1:f(-1)?-1:f(1)?1:0;if(s){const e=a.hold7||(a.hold7={t:clock}),b={drop:0,pitch:.03,yaw:0},r=K.pose(b,s,[s*.05,1.04+.006*sin(clock*1.3),.36],[-s*.42,.10,.9],a.build||1);a.bellSide=s
     a.reach6=Object.assign(a.reach6||{},{k:A6((clock-e.t)/.6),grip:.25,side:s,...b,back:K.hipAt(b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:0,bend:r.bend,other:{k:0},look:a.state==='passWait'||(clock+a.id)%7<2?K.toWorld(r.tip,a.rx,a.ry,a.ra,a.stature):null});a.push6={bell:1};continue}}else a.hold7=null
   if(a.seat9?.tray&&a.meal6?.loc==='hand'&&a.reach6?.k>.01){const w=a.seat9.tray,t=K.toWorld([-w*.30,1.0,.33],a.rx,a.ry,a.ra,a.stature);a.tray8={k:a.reach6.k,M:off(at(t[0],t[1]+ground+.022,t[2],a.ra),[0,0,-.086])};continue}
   if(!c||k<=.01){a.tray8=null;if(a.push6){a.push6=null;a.reach6=null}continue}
   const H=a.stature,v=slide(a.tuck6,clock),P=a.push6||(a.push6={}),bx=c.x+c.back[0]*(v+.165),bz=c.z+c.back[1]*(v+.165),rx=cos(c.a),rz=-sin(c.a),two=!a.meal6||a.meal6.loc!=='hand',w=a.push6?.s||-1,tilt=cos(a.ra-c.a)<0?-1:1,T=s=>K.toLocal([bx+rx*s*.15*tilt,.853,bz+rz*s*.15*tilt],a.rx,a.ry,a.ra,H),tip=T(w)
   if(!P.b||clock-P.t>.04){const r=K.solve({tip,hand:w,W:a.build||1,want:[0,-.35,.94],two:two?T(-w):null});P.b={drop:min(.05,r.drop),pitch:min(two?.44:.40,r.pitch),yaw:two?0:max(-.3,min(.3,r.yaw))};P.s=r.side;P.d=r.dir;P.t=clock}
   const r=K.pose(P.b,P.s,tip,P.d,a.build||1),o=two?K.pose(P.b,-P.s,T(-w),[-P.d[0],P.d[1],P.d[2]],a.build||1):K.pose(P.b,-P.s,[-P.s*.30,1.0,.37],[P.s*.12,.12,.98],a.build||1);if(!two){const t=K.toWorld([-P.s*.30,1.0,.33],a.rx,a.ry,a.ra,H);a.tray8={k,M:off(at(t[0],t[1]+ground+.022,t[2],a.ra),[0,0,-.086])}} // 쟁반은 다른 손으로 받쳐 옆으로 비켜 듦(미는 팔이 쟁반을 안 뚫게)
   a.reach6=Object.assign(a.reach6||{},{k,grip:.45,side:P.s,...P.b,back:K.hipAt(P.b)[2],tip:r.tip,dir:r.dir,wrist:r.wrist,elbow:r.elbow,cut:r.cut,bend:r.bend,other:o?{k,side:-P.s,grip:.45,tip:o.tip,dir:o.dir,wrist:o.wrist,elbow:o.elbow}:{k:0},look:k>.5?[bx,.85,bz]:null})}}
 // 포장마차에서 굽는 직원: 손님이 없을 때 철판 위로 몸을 숙이고 도구로 뒤집음(전에는 빈손으로 서 있음)
 const GRILL6=/노을 마당|해돋이 마당/,toolOf=s=>({2573:'pick',2567:'ladle',2585:'ladle',2609:'ladle',2612:'ladle'})[s.id]||'tongs'/* 타코야끼 송곳 · 떡볶이·아이스크림·음료 국자 · 나머지 집게 */
 function grill(){for(const s of F.shops){const c=s.cash;if(!c||s.food||!GRILL6.test(s.title))continue;const on=c.state==='ready'&&!c.goal&&!c.hands7&&!s.fifo.length;c.tool6=on?toolOf(s):null;if(c.state==='ready'&&!c.goal){const p=on?17:10;if(c.pose!==p)c.pose=p}}}
 function tools(R,people,M,ROW6){for(let j=0;j<people.length;j++){const a=people[j];if(!a.tool6){a.toolK=0;continue}const k=j*ROW6+11*12;if(!R.sees(M[k+3],M[k+7],M[k+11]))continue
   const D=[M[k+1],M[k+5],M[k+9]],e=hypot(...D)||1,y=[D[0]/e,D[1]/e-.75,D[2]/e],l=hypot(...y);for(let i=0;i<3;i++){y[i]/=l;D[i]/=e}let x=[cos(a.ra),0,-sin(a.ra)],d=x[0]*y[0]+x[2]*y[2];x=x.map((v,i)=>v-d*y[i]);const n=hypot(...x)||1;x=x.map(v=>v/n);const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],o=new Float32Array(12);for(let r=0;r<3;r++){o[r*4]=x[r];o[r*4+1]=y[r];o[r*4+2]=z[r];o[r*4+3]=M[k+r*4+3]+D[r]*.095*(a.stature||1)+y[r]*.03-(r===1?.018:0)}
   R.put([a.tool6],R.lod(a,.25,'lodT'),o)}}
 // ───── 셈 맞추기: 주문 = 주방 + 나간 것, 나간 것 = 먹는 중 + 반납
 api.check=()=>{const n={kitchen:0,plate:0,pass:0,hand:0,table:0,rack:0,pile:0,cart:0,tub:0};for(const m of meals)n[m.loc]++;const out=n.hand+n.table,back=n.rack+n.pile+n.cart+n.tub+L.washed
  let clash=0,held=0;for(const a of S.active)if(a.meal6){held++;if(a.meal6.a!==a)clash++}
  const list=[...chairs.values()];let over=0,deep=0;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const p=list[i],q=list[j],f=(c)=>c.off??c.rest,x=p.x+p.back[0]*f(p),z=p.z+p.back[1]*f(p),X=q.x+q.back[0]*f(q),Z=q.z+q.back[1]*f(q);if(hypot(x-X,z-Z)>.7)continue;if(sat(x,z,p.a+p.yaw,p.w/2,p.d/2,X,Z,{c:cos(q.a+q.yaw),s:sin(q.a+q.yaw),u:q.w/2,v:q.d/2}))over++}
  return {...n,...L,out,back,ok:L.ordered===n.kitchen+n.plate+n.pass+L.served+L.seeded&&L.served+L.seeded===out+L.returned&&L.returned===back&&!clash&&!L.lost,chairOver:over}}
 return api
}


// 위층 식당(7층·11층·14층·16층)의 음식 그리기: 가게마다 다른 음식, 쟁반·컵·숟가락은 푸드홀과 같은 자료(FOODS6_DATA).
// 사람이 하는 일(sim.js)은 바꾸지 않고, 그 상태를 읽어 물건만 그림: 직원이 나름 → 식탁에 놓음 → 먹을수록 줄어듦 → 떠난 자리에 남은 그릇 → 직원이 치움.
// 지하 1층 푸드홀은 foodhall.js 가 따로 맡음(주문부터 반납까지 장부가 있음). 여기 음식 이름은 간판(retail/매장_브랜드표.md)에 맞춤.
const TABLE6={'7F-01':['naengmyeon'],'7F-02':['sushi'],'7F-03':['dimsum'],'7F-05':['ramen'],'7F-08':['bibimbap'],'7F-29':['pasta'],'7F-32':['sotbap'],'7F-34':['grill'],'7F-35':['pizza','pizza','pasta'],'7F-39':['cake'],
 '아트 카페':['cake'],'직원 식당':['gomtang','bibimbap','donkatsu','jajang'],R:['pasta','grill','sushi'],C:['cake'],B:['cake','pizza']},HOT6=/ramen|dimsum|pasta|sotbap|gomtang|jajang|kalguksu/
function createTable6({ground=0}={}){
 const {sin,cos,min,max,hypot,floor,PI}=Math,A6=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t
 const at=(x,y,z,a=0,o=new Float32Array(12))=>{const c=cos(a),s=sin(a);o[0]=c;o[1]=0;o[2]=s;o[3]=x;o[4]=0;o[5]=1;o[6]=0;o[7]=y;o[8]=-s;o[9]=0;o[10]=c;o[11]=z;return o}
 const bone=(M,k,p,o=new Float32Array(12))=>{for(let c=0;c<3;c++){const l=hypot(M[k+c],M[k+4+c],M[k+8+c])||1;for(let r=0;r<3;r++)o[r*4+c]=M[k+r*4+c]/l}for(let r=0;r<3;r++)o[r*4+3]=M[k+r*4+3]+o[r*4]*p[0]+o[r*4+1]*p[1]+o[r*4+2]*p[2];return o}
 const off=(M,p,o=new Float32Array(12))=>{o.set(M);for(let r=0;r<3;r++)o[r*4+3]=M[r*4+3]+M[r*4]*p[0]+M[r*4+1]*p[1]+M[r*4+2]*p[2];return o}
 const blend=(A,B,t,lift=0)=>{if(t<=0)return A;if(t>=1)return B;const o=new Float32Array(12);for(let i=0;i<12;i++)o[i]=ln(A[i],B[i],t);for(let c=0;c<3;c++){const l=hypot(o[c],o[4+c],o[8+c])||1;o[c]/=l;o[4+c]/=l;o[8+c]/=l}o[7]+=lift*sin(PI*t);return o}
 const seatAt=(q,y)=>at(q[0]+(q.reach38??.387)*sin(q[2]),y+ground,q[1]+(q.reach38??.387)*cos(q[2]),q[2]),left=new Map(),D6=[-.043,.019,.074],size=.43
 const shopOf=a=>{if(a.slot?.shop)return a.slot.shop;const s=a.s?.food?a.s:a.eatery6;if(s)return s;let b=null,bd=1e9;for(const o of a.f?.shops||[])if(o.food){const d=hypot(o.counter[0]-a.x,o.counter[1]-a.y);if(d<bd){bd=d;b=o}}return b}
 function meal(a){const s=shopOf(a),k=TABLE6[s?.title]||['bibimbap'];return {dish:k[((a.id*48271+(stamp++)*16807)>>>4)%k.length],id:a.id,amt:1,water:1,tray:!s?.table,t0:0}}let stamp=0
 // meal27 = 층을 떠났다 돌아온 손님이 먹던 음식과 남은 양(life27.js)
 const hold=a=>{if(a.meal27){const q=a.meal27,m=a.food8=meal(a);a.meal27=null;if(q.dish)m.dish=q.dish;m.from=m.amt=q.amt;m.water=q.water;if(a.state==='eat'){m.since=a.since;m.at=a.due-(m.end=Math.max(20,a.due));m.t0=0}else if(q.amt<.35)m.fin=1}return a.food8||(a.food8=meal(a))}
 const api={mess:left,last:null,sim:null}
 // 앉은 손님·나르는 직원의 그릇을 관절에서 읽은 자리에
 api.draw=(R,people,M,clock,ROW=288)=>{if(!R.ready)return R.end();const I=R.items;api.last=R.stats
  const diners38=[]
  for(const a of api.sim?.active||people)if(a.state==='eat'&&a.slot?.q&&a.chair>=0){
    const m=hold(a);diners38.push({q:a.slot.q,id:a.id,dish:m.dish,tray:m.tray})
  }
  globalThis.Audit38?.arrange?.(diners38,.387)
  const DISH=(k,amt)=>{const n='dish_'+k;if(!I[n]?.stages)return n;const s=amt>.83?0:amt>.5?1:amt>.16?2:3;return s?n+'_'+s:n}
  function full(m,B,cup,spoon,extra=true){if(!R.sees(B[3],B[7],B[11]))return;const l=R.lod(m,size),n=DISH(m.dish,m.amt),d=I[n];R.put(m.tray?['tray',n]:[n],l,m.tray?B:off(B,[0,-.0175,0]),m.amt,d.deep||0,d.narrow||1,m.fin||0)
   if(extra){const c=m.tray?0:-.0175;R.put(['cup'],l,cup||off(B,[I.cup.at[0],I.cup.at[1]+c,I.cup.at[2]]),1,0,1,m.water);R.put(['spoon'],l,spoon||off(B,[I.spoon.at[0]+(m.tray?0:.085),I.spoon.at[1]+c,I.spoon.at[2]-(m.tray?0:.10)]))}
   const hot=HOT6.test(m.dish)&&m.t0?1-(clock-m.t0)/90:0;if(l<2&&hot>.05&&m.amt>.3)for(let i=0;i<3;i++){const f=(clock*.38+i*.333+m.id*.37)%1,X=off(B,[D6[0]+.02*sin(f*5+m.id+i*3),D6[1]+.05+f*.12,D6[2]]),z=.8+f,o=at(X[3],X[7],X[11],R.right);for(const c of [0,4,8,1,5,9])o[c]*=z;R.put(['steam'],l,o,.9*sin(PI*f)*hot)}}
  for(let j=0;j<people.length;j++){const a=people[j],k=j*ROW,pr=a.draw?.prop||0,eater=a.role==='guest'||a.role==='employee'
   if(eater){
    if(a.state==='eat'&&a.slot?.q&&a.chair>=0){const m=hold(a),q=a.slot.q
     if(m.since!==a.since){m.since=a.since;m.from=a.since<0?.4+.6*((a.id*37%100)/100):m.amt;m.at=clock;m.t0=a.since<0?0:clock;m.water=min(m.water,.4+.6*m.from);m.end=max(20,a.due-clock)}
     const u=min(1,(clock-m.at)/m.end);m.amt=max(m.dish==='cake'?.0:.06,m.from*(1-u*.97));m.water=min(m.water,ln(1,.25,u));if(pr===6||pr===5)m.pt??=clock;else m.pt=null
     let E=seatAt(q,.744);if(m.tray&&clock-m.at<.5&&a.since>=0)E=blend(bone(M,k+16*12,[0,-.008,-.086]),E,A6((clock-m.at)/.45))
     let cup=null,spoon=null;if(pr===5)cup=blend(off(E,[I.cup.at[0],I.cup.at[1]-(m.tray?0:.0175),I.cup.at[2]]),bone(M,k+17*12,[0,0,0]),1)
     if(pr===6){const w=bone(M,k+18*12,[0,0,0]);spoon=new Float32Array(12);for(let r=0;r<3;r++){spoon[r*4]=w[r*4+2];spoon[r*4+1]=w[r*4+1];spoon[r*4+2]=-w[r*4];spoon[r*4+3]=w[r*4+3]-w[r*4+2]*.144}}
     full(m,E,cup,spoon);a.last8q=q;left.delete(q);continue}
    if((a.state==='billWait'||a.state==='returnWait'&&pr!==1)&&a.food8&&a.slot?.q){a.food8.fin=1;full(a.food8,seatAt(a.slot.q,.744));continue}
    if(pr===1){const m=hold(a);full(m,bone(M,k+16*12,[0,-.008,-.086]));continue}
   }else if(a.state==='serve'&&(a.ticket||a.job)){// 식탁에 내려놓기
    const L=a.ticket?[a.ticket,...(a.ticket.more||[])].map(t=>t.a):[],h=A6(((a.handover||0)-.42)/.34);if(!L.length){const g=a.job?.seat;if(g){const m=a.food8||(a.food8=meal(a));full({...m,tray:false},blend(bone(M,k+16*12,[0,.02,-.086]),seatAt(g,.744),h),null,null,false)}continue}
    L.forEach((g,i)=>{const q=g.slot?.q;if(!q)return;const m=hold(g);full(m,globalThis.Audit38B?.place(g,a,bone(M,k+16*12,[0,.02,-.086]),seatAt(q,.744),a.handover||0,blend)||blend(bone(M,k+16*12,[i*.05,.02+i*.03,-.086]),seatAt(q,.744),h,.03))});a.food8=null;continue
   }else if(pr===1){const g=a.ticket?.a,m=g&&g.state==='menu'?hold(g):a.food8||(a.food8=meal(a));full(m.tray?m:{...m,tray:true},bone(M,k+16*12,[0,-.008,-.086]));continue}
   if(a.food8&&eater&&a.state!=='menu'&&!a.tray){// 자리를 뜸: 그릇이 식탁에 남음
    if(a.last8q&&!a.food8.tray)left.set(a.last8q,{m:Object.assign(a.food8,{fin:1}),t:clock,f:a.f});a.food8=null;a.last8q=null}
   if(!eater&&!pr&&a.food8)a.food8=null
   if(a.state==='clean'&&a.job?.seat){const r=left.get(a.job.seat);if(r&&!r.go)r.go=clock}
  }
  for(const [q,r] of left){if(clock-r.t>80||r.go&&clock-r.go>1.6||r.t>clock){left.delete(q);continue}full(r.m,seatAt(q,.744))}
  return R.end()}
 return api
}


// 손에 들고 몸에 거는 물건(쇼핑백·컵·전화·숄더백·백팩·외투…). 자료: tools/props_pack.cjs 가 만든 PROPS6_DATA(그림 한 장 + 모양 한 덩어리).
// 그리기: 모든 물건·모든 단계를 세모 32개짜리 조각으로 잘라 표(텍스처) 하나에 두고 조각을 찍음 → 불투명 1번 + 비치는 것 1번. 품질은 화면에 보이는 크기로만 고름.
// 관절 행렬은 엔진이 푼 것(matrices, 24관절 3×4)을 그대로 읽음. 필요한 것: ROW(=288), sense6(a,n,salt).
const CHUNK7=32,WIDE7=20,NONE7=[]
// 지나치게 큰 물건을 안 그린 기록. 이름마다 한 번만 콘솔에 남김: window.Big6.list
const Big6=globalThis.Big6||(globalThis.Big6={list:[],n:0,seen:new Set()})
function big6(name,size,at,a){Big6.n++;if(Big6.seen.has(name))return;Big6.seen.add(name);const r={name,크기:size.map(v=>+(+v).toFixed(2)),자리:at.map(v=>+(+v).toFixed(2)),사람:a?[a.id,a.role,a.state,a.cue29?.name||'']:null,층:globalThis.People6?.live?.key,시각:globalThis.Day33?.minute};Big6.list.push(r);console.warn('[큰 물건 막음]',JSON.stringify(r))}
Big6.log=big6
function createProps6(T,D,{max=960}={}){
 const {sin,cos,min,max:mx,hypot,sqrt,PI,atan2,exp,floor,ceil,abs}=Math,V3=CHUNK7*3
 const api={},group=new T.Group();group.name='AN’S • 손에 든 것';const kinds=Object.keys(D.items),IT={};let ready=false,stats={props:0,calls:0,triangles:0}
 const slots=new Float32Array(max*16),slotT=new T.DataTexture(slots,4,max,T.RGBAFormat,T.FloatType);slotT.magFilter=slotT.minFilter=T.NearestFilter;slotT.generateMipmaps=false
 const uni={stock:{value:null},slot:{value:slotT},map:{value:null},range:{value:D.range},slab:{value:new T.Vector2(-1,-1)}},VS=`
precision highp float;precision highp int;precision highp usampler2D;
uniform highp usampler2D stock;uniform highp sampler2D slot;uniform float range;uniform vec2 slab;
attribute vec2 aI;varying vec3 vC,vN;varying vec2 vT;varying float vM;
int s16(uint v){return int(v<<16u)>>16;}
void main(){
 int c=int(aI.x+.5),r=int(aI.y+.5),v=int(position.x+.5);
 uvec4 t=texelFetch(stock,ivec2((c%${WIDE7})*${V3}+v,c/${WIDE7}),0);
 vec4 a=texelFetch(slot,ivec2(0,r),0),b=texelFetch(slot,ivec2(1,r),0),d=texelFetch(slot,ivec2(2,r),0),k=texelFetch(slot,ivec2(3,r),0);
 vec4 p=vec4(vec3(float(s16(t.x&65535u)),float(s16(t.x>>16u)),float(s16(t.y&65535u)))/32767.*range,1.);
 vT=vec2(float(t.y>>16u),float(t.z&65535u))/65535.;
 vec3 g=pow(vec3(float(t.z>>16u&255u),float(t.z>>24u),float(t.w&255u))/255.,vec3(2.2));
 vec2 e=vec2(float(t.w>>8u&255u),float(t.w>>16u&255u))/255.*2.-1.;vM=float(t.w>>24u);
 vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float q=max(-n.z,0.);n.x+=n.x>=0.?-q:q;n.y+=n.y>=0.?-q:q;
 if(k.w>0.&&abs(vM-4.)>.5)g=mix(g,k.rgb*clamp(dot(g,vec3(.3,.55,.15))/k.w,.3,1.8),1.); // 색 바꾸기(쇠붙이는 그대로)
 // 본디 1 m 짜리 단위 판(M07_slab)이 줄여지지 않은 채(세 변 모두 0.45 m 넘게) 그려지는 장은 버림: 복도의 새하얀 큰 상자(12/27)
 if(aI.x>slab.x-.5&&aI.x<slab.y+.5&&min(length(vec3(a.x,b.x,d.x)),min(length(vec3(a.y,b.y,d.y)),length(vec3(a.z,b.z,d.z))))>.45){gl_Position=vec4(2.,2.,2.,1.);return;}
 vC=g;vN=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));
 gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,p),dot(b,p),dot(d,p),1.);
}`,FS=`
precision highp float;uniform sampler2D map;varying vec3 vC,vN;varying vec2 vT;varying float vM;
void main(){
 vec4 t=texture2D(map,vT);vec3 al=vC*pow(t.rgb,vec3(2.2)),N=normalize(vN);if(!gl_FrontFacing)N=-N;
 // 빛은 사람 몸(staff6)과 같은 값
 vec3 li=mix(vec3(.5648,.5040,.4185),vec3(.66,.6252,.5970),.5+.5*N.y)+vec3(.6,.5684,.5270)*max(0.,dot(N,vec3(-.4649,.7597,.4847)))+vec3(.2168,.2168,.24)*max(0.,dot(N,vec3(.7120,.4691,.5251)))+vec3(.5,.4110,.3430)*max(0.,dot(N,vec3(.3821,.7393,-.5545)));
 float glow=step(4.5,vM)*step(vM,5.5),clear=step(127.5,vM);
 vec3 c=al*mix(li,vec3(1.15),glow);
 float s=vM<.5?0.:vM<1.5?.03:vM<2.5?.07:vM<3.5?.14:.3;if(clear>.5)s=.25;
 vec3 h=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])+vec3(-.4649,.7597,.4847));
 c+=(vM>3.5&&vM<4.5?al*2.+.1:vec3(1.))*s*(1.-glow)*pow(max(0.,dot(N,h)),vM>1.5?40.:14.);
 gl_FragColor=vec4(${LINEAR6?"c":`mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c))`},clear>.5?clamp((vM-128.)/127.+.12,0.,1.):1.);
}`
 const passes=[0,1].map(k=>{const g=new T.InstancedBufferGeometry(),p=new Float32Array(V3*3);for(let i=0;i<V3;i++)p[i*3]=i;g.setAttribute('position',new T.BufferAttribute(p,3))
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,toneMapped:false,transparent:!!k,depthWrite:!k});m.forceSinglePass=true
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=k;group.add(mesh);return {g,mesh,a:null,list:[],old:-1,cap:0}})
 function commit(p){const n=p.list.length/2;p.mesh.visible=n>0;if(!n)return 0
  if(n>p.cap){p.cap=ceil(n*1.5)+32;p.g.dispose();p.a=new T.InstancedBufferAttribute(new Float32Array(p.cap*2),2);p.a.setUsage(T.DynamicDrawUsage);p.g.setAttribute('aI',p.a)}
  let same=p.old===n;const A=p.a.array;if(same)for(let i=0;i<n*2;i++)if(A[i]!==p.list[i]){same=false;break}
  if(!same){A.set(p.list);p.a.updateRange.count=n*2;p.a.needsUpdate=true}p.old=n;p.g.instanceCount=n;return n}
 // ── 자료 풀기
 function unpack(u){const nv=D.nv,ni=D.ni,V=[];let o=0;for(let c=0;c<11;c++){const w=c<5,lo=u.subarray(o,o+nv);o+=nv;const hi=w?u.subarray(o,o+nv):null;if(w)o+=nv;const R=new Uint16Array(nv);let p=0;for(let i=0;i<nv;i++){p=p+(lo[i]|(w?hi[i]<<8:0))&(w?65535:255);R[i]=p}V.push(R)}
  const I=new Uint32Array(ni);let p=0;for(let i=0;i<ni;i++){const z=u[o+i]|u[o+i+ni]<<8|u[o+i+2*ni]<<16;p+=(z>>>1)^-(z&1);I[i]=p}
  let chunks=0;for(const k of kinds)for(const l of D.items[k].l)for(const v of l)for(const r of v.runs){r[5]=chunks;r[6]=ceil(r[1]/CHUNK7);chunks+=r[6]}
  const W=WIDE7*V3,H=ceil(chunks/WIDE7),layout=stockRows44(W,H,nv,globalThis.ANS_MEM44!==false&&globalThis.ANS_MEMORY39===true),B=layout.B
  for(const k of kinds){let lum=0,n=0;for(const l of D.items[k].l)for(const v of l)for(const r of v.runs)for(let t=0;t<r[1]*3;t++){const i=I[r[0]*3+t],at=layout.at((floor((r[5]+floor(t/V3))/WIDE7)*W+((r[5]+floor(t/V3))%WIDE7)*V3+t%V3)*4,i)
     B[at]=(V[0][i]|V[1][i]<<16)>>>0;B[at+1]=(V[2][i]|V[3][i]<<16)>>>0;B[at+2]=(V[4][i]|V[5][i]<<16|V[6][i]<<24)>>>0;B[at+3]=(V[7][i]|V[8][i]<<8|V[9][i]<<16|V[10][i]<<24)>>>0
     if(l===D.items[k].l[0]&&V[10][i]!==4){lum+=.3*(V[5][i]/255)**2.2+.55*(V[6][i]/255)**2.2+.15*(V[7][i]/255)**2.2;n++}}
   const q=D.items[k];IT[k]={...q,id:k,lum:q.lum??lum/mx(1,n),h:mx(q.max[1]-q.min[1],q.max[0]-q.min[0]),mid:q.max.map((v,i)=>(v+q.min[i])/2)}}
  return {layout,W,H,chunks}}
 // 손물건 표는 어느 층이나 같음: 컴퓨터에서는 한 번 푼 것을 두고 다시 씀(12/30, 층마다 0.1초). 폰은 기억을 아끼려 예전처럼
 function fill(u){const old=D.open48,{layout,W,H,chunks}=old||unpack(u);if(old)for(const k in old.IT)IT[k]={...old.IT[k]};else if(!/Android|iPhone|iPad|Mobi/i.test(globalThis.navigator?.userAgent||""))D.open48={layout,W,H,chunks,IT:Object.fromEntries(Object.entries(IT).map(([k,v])=>[k,{...v}]))}
  api.table={W,H,chunks};uni.stock.value=layout.texture(T,api.table);stats.bytes=W*H*16;ready=true}
 const loaded=(typeof stock31==='function'&&typeof Image!=='undefined')?stock31(T,D,uni,fill,true):
  (async()=>{if(typeof Image==='undefined'||D.raw){if(D.raw)fill(D.raw);return}
   const im=new Image();im.src=D.atlas;await im.decode();const t=new T.Texture(im);t.flipY=false;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t
   const raw=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0));fill(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()))})()
 // ── 한 사람 것 자리 잡기: out = 3×4 (줄마다 4칸)
 const nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lp=(a,b,t)=>a+(b-a)*t
 const col=(M,o,c)=>[M[o+c],M[o+4+c],M[o+8+c]]
 function write(n,X,Y,Z,P,H,anchor,tint){const o=n*16;for(let i=0;i<3;i++){slots[o+i*4]=X[i]*H;slots[o+i*4+1]=Y[i]*H;slots[o+i*4+2]=Z[i]*H;slots[o+i*4+3]=P[i]-H*(X[i]*anchor[0]+Y[i]*anchor[1]+Z[i]*anchor[2])}
  if(tint){slots[o+12]=tint[0];slots[o+13]=tint[1];slots[o+14]=tint[2];slots[o+15]=tint[3]}else slots[o+15]=0}
 // 끈에 매달린 것의 흔들림: 거는 점이 빨라지고 느려진 만큼 뒤처졌다 돌아옴
 function swing(m,P,t,len,damp){const dt=m.t==null?1:t-m.t;if(!(dt>0)&&m.t!=null)return m;if(dt>.25||m.t==null){m.t=t;m.p=P.slice();m.v=[0,0];m.a=[0,0];m.w=[0,0];return m}
  const v=[(P[0]-m.p[0])/dt,(P[2]-m.p[2])/dt],n=mx(1,ceil(dt*60)),h=dt/n
  for(let i=0;i<2;i++){let acc=min(6,mx(-6,(v[i]-m.v[i])/dt));m.v[i]+=(v[i]-m.v[i])*min(1,dt*14);for(let k=0;k<n;k++){m.w[i]+=(-9.8/len*m.a[i]-acc/len-damp*m.w[i])*h;m.a[i]=min(.17,mx(-.17,m.a[i]+m.w[i]*h))}}
  m.p=P.slice();m.t=t;return m}
 function hang(n,P,yaw,m,lean,H,anchor,tint){const down=nrm([m.a[0]+lean[0],-1,m.a[1]+lean[1]]),Y=[-down[0],-down[1],-down[2]];let X=[cos(yaw),0,-sin(yaw)];const d=X[0]*Y[0]+X[1]*Y[1]+X[2]*Y[2];X=nrm([X[0]-Y[0]*d,X[1]-Y[1]*d,X[2]-Y[2]*d]);write(n,X,Y,crs(X,Y),P,H,anchor,tint)}
 function support38(n,it,floor,s){
  const k=n*16
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y0=Infinity
  const [x,z,w,d,r]=s?.counter||[0,0,0,0,0],c=cos(r),u=sin(r)
  for(let i=0;i<8;i++){
   const a=(i&1?it.max:it.min)[0],b=(i&2?it.max:it.min)[1],e=(i&4?it.max:it.min)[2]
   const dot=j=>slots[k+j]*a+slots[k+j+1]*b+slots[k+j+2]*e+slots[k+j+3]
   y0=min(y0,dot(4))
   if(!w)continue
   const l=dot(0)-x,h=dot(8)-z,q=c*l-u*h,v=u*l+c*h
   x0=min(x0,q);x1=mx(x1,q);z0=min(z0,v);z1=mx(z1,v)
  }
  const over=w&&x0<w/2+.012&&x1>-w/2-.012&&z0<d/2+.012&&z1>-d/2-.012
  const base=over?(api.ground||0)+(s.top??.95)+.014:floor+.004
  if(base>y0)slots[k+7]+=base-y0
  return !!over
 }
 if(globalThis.Audit37)globalThis.Audit37.bounds38=q=>IT[q.kind]
 if(globalThis.Audit37)globalThis.Audit37.bagDepth=q=>-(IT[q.kind]?.min[1]||0)
 function place(n,q,a,M,j,t){
  if(q.how==='set'){write(n,q.X,[0,1,0],q.Z,q.P,q.H,[0,0,0],q.tint);return}// 손에서 놓아 어딘가(차 짐칸 등)에 둔 것: 자리·방향을 밖에서 정함
  const k0=j*ROW,H=a.stature,it=IT[q.kind]
  if(q.how==='give'){// 주고받는 중인 봉투: 엔진이 정한 자리(관절 16) 또는 '건네기' 동작의 자리. 계산대 위에서는 바닥이 상판에 안 묻히게 올림
   const g=a.give8?.t===t?a.give8:null,c=k0+16*12,Z=col(M,c,2),P=g?g.P.slice():col(M,c,3),yaw=g?g.yaw:atan2(Z[0],Z[2]),S=a.station?.counter?a.station:a.s,W=q.H||H
   if(S?.counter){const [bx,bz,bw,bd,ba]=S.counter,p=P[0]-bx,r=P[2]-bz,far=hypot(mx(0,abs(cos(ba)*p-sin(ba)*r)-bw/2),mx(0,abs(sin(ba)*p+cos(ba)*r)-bd/2)),k=1-min(1,mx(0,(far-.05)/.25)),up=(globalThis.Audit38?.support?.(a.f?.key||S.f?.key,S,P[0],P[2],yaw,it,W)??S.top??.95)+(api.ground||0)+.012-(P[1]+it.min[1]*W);if(up>0)P[1]+=up*k*k*(3-2*k)}
   hang(n,P,yaw,{a:[0,0]},[0,0],W,[0,0,0],q.tint)
   support38(n,it,api.ground||0,S)
   P[1]=slots[n*16+7];a.last8={t,P,yaw,station:S}
   return}
  const s=q.side,B=s>0?12:9,hand=k0+(B+2)*12,ra=a.ra,ri=[cos(ra),0,-sin(ra)],fo=[sin(ra),0,cos(ra)],m=q.m||(q.m={}),W=a.build||1
  const wrist=col(M,hand,3),D0=nrm(col(M,hand,1)),bx=nrm(col(M,hand,0)),palm=bx.map(v=>-s*v),at=(y,p)=>wrist.map((v,i)=>v+H*(D0[i]*y+palm[i]*p))
  if(q.how==='hand'){// 손가락에 걸어 듦. 넓은 면이 옆을 보게(다리에 안 부딪힘). 앉으면 바닥에 내려놓음, 쟁반을 들면 팔꿈치 안쪽
   const sit=a.sit4??a.draw?.sit??0,two=a.pose===14||a.draw?.prop===1||a.lift48?.t===t&&a.lift48.s.includes(s)/* 비 오는 마당에서 우산·잔을 든 팔 */||!!a.target&&a.xs6===s||!!a.play6&&!a.goal,F=m.t==null?1:min(1,mx(0,t-m.t)*5);const rest=min(1,mx(0,(sit-.15)/.69));m.sit=rest*rest*(3-2*rest);m.two=lp(m.two??+(two&&sit<.5),+(two&&sit<.5),F)
   let P=at(.088,.016);const deep=(q.n||0)*.113;P=P.map((v,i)=>v+ri[i]*s*deep*H)
   if(m.two>.001){const e=col(M,k0+(B+1)*12,3),f=col(M,k0+(B+1)*12,1);P=P.map((v,i)=>lp(v,e[i]+f[i]*.35+ri[i]*s*.05*H-(i===1?.035*H:0),m.two))}
   swing(m,P,t,.34,4.2);// 앉으면 길을 막지 않게: 밥 먹을 때는 식탁 밑 발 옆, 쉴 때는 의자 앞면에 붙여 종아리 옆
   const eat=a.state==='eat'||a.state==='stand',gx=s*(eat?.20:.245)+(q.n||0)*s*.10,gz=eat?.42:.17,g=[a.rx+(ri[0]*gx+fo[0]*gz)*H,(q.floor||0)+(a.lift6||0)-it.min[1]*H,a.ry+(ri[2]*gx+fo[2]*gz)*H];if(m.sit>.001)P=P.map((v,i)=>lp(v,g[i],m.sit))
   const o=1-m.sit,nn=(q.n||0)*.30,lean=[(ri[0]*s*(.045+nn)+fo[0]*(q.n?.10:0))*o,(ri[2]*s*(.045+nn)+fo[2]*(q.n?.10:0))*o];let yaw=ra+PI/2*(s>0?1:-1)+(q.turn||0)
   if(q.fresh6){q.fresh6=false;const g=a.last8;if(g&&t-g.t<.7){q.f8={...g,t};q.station38=g.station;if(abs(atan2(sin(yaw-g.yaw),cos(yaw-g.yaw)))>PI/2){q.turn=(q.turn||0)+PI;yaw+=PI}}}
   if(q.f8){const g=q.f8,u=min(1,(t-g.t)/.72),e=u*u*(3-2*u);if(u>=1)q.f8=null;P=P.map((v,i)=>lp(g.P[i],v,e));yaw=g.yaw+atan2(sin(yaw-g.yaw),cos(yaw-g.yaw))*e} // 건네받은 자리에서 손에 걸린 자리로 이어짐
   if(m.pos36&&t>m.stamp36&&t-m.stamp36<.2){
    const D=hypot(...P.map((v,i)=>v-m.pos36[i])),u=min(1,(t-m.stamp36)*1.75/(D||1))
    P=P.map((v,i)=>lp(m.pos36[i],v,u))
   }
   P=globalThis.Audit38B?.handle(a,q,m,P,g,t,sit)||P
   m.pos36=P.slice();m.stamp36=t
   const floor38=(q.floor??api.ground??0)+(a.lift6||0)
   hang(n,P,yaw,{a:[m.a[0]*o,m.a[1]*o]},lean,H,[0,0,0],q.tint)
   const station=a.s?.counter?a.s:q.station38
   if(!support38(n,it,floor38,station)&&!q.f8)q.station38=null
   if(m.sit>.99)slots[n*16+7]=floor38-it.min[1]*H+.004
   return}
  if(q.how==='shoulder'){
   const joint=col(M,k0+12*(s>0?23:22),3),up=nrm(col(M,k0+12,1))
   const P=joint.map((v,i)=>v+H*(up[i]*.053-ri[i]*s*.022*W-fo[i]*.012))
   globalThis.Audit38B?.bench?.(a,q,P,H,it.min[1],t)
   swing(m,P,t,.4,6)
   const lean=[ri[0]*s*.14*W-fo[0]*.095,ri[2]*s*.14*W-fo[2]*.095]
   hang(n,P,ra+PI/2*(s>0?1:-1),{a:[m.a[0]*.26,m.a[1]*.26]},lean,H,(it.a.shoulder||[0,-.005,0]).slice(0,3),q.tint);return}
  if(q.how==='back'){const c=k0+12,O=col(M,c,3),X=nrm(col(M,c,0)),Y=nrm(col(M,c,1)),Z=nrm(col(M,c,2)),P=O.map((v,i)=>v+H*(Y[i]*.342-Z[i]*.081));globalThis.Audit38B?.bench?.(a,q,P,H,it.min[1],t);swing(m,P,t,.5,6)
   // 착석 중에는 등받이 뒤에 배낭을 끼우지 않고 몸 옆 바닥에 놓는다.
   const u=min(1,mx(0,((a.sit4||0)-.05)/.87)),tuck=u*u*(3-2*u)
   if(tuck>0){
    const r=ri,front=fo,sg=a.carry6?.some(v=>v.side===1&&v.how!=='back')?-1:1
    const local=[a.rx+(r[0]*sg*.332+front[0]*.137)*H,(api.ground||0)+(a.lift6||0)+(-it.min[1]+(it.a.back?.[1]??-.145))*H+.004,a.ry+(r[2]*sg*.332+front[2]*.137)*H]
    const side=min(1,tuck*2)
    for(let i=0;i<3;i++)P[i]=lp(P[i],local[i],i===1?tuck*tuck:side)
    if(tuck>=.999){write(n,r,[0,1,0],front,P,H,it.a.back||[0,-.145,.144],q.tint);return}
   }
   // 등에 붙어 있되 걸을 때 아래쪽이 조금 떴다 붙음
   const f=min(.05,mx(-.015,-(m.a[0]*fo[0]+m.a[1]*fo[2])*.35)),y=nrm(Y.map((v,i)=>v+Z[i]*f)),z=nrm(crs(X,y));write(n,X,y,z,P,H,it.a.back||[0,-.145,.144],q.tint);return}
  const table=a.state==='eat',G6=q.floor??api.ground??0
  // 밥 먹을 때: 외투는 의자 등받이에 걸치고, 컵은 식탁 위 쟁반 옆에 둠(팔에 걸친 채면 식탁을 뚫음)
  if(table&&q.how==='forearm'){write(n,fo.map(v=>-v),[0,1,0],ri,[a.rx-fo[0]*.235*H,G6+.90,a.ry-fo[2]*.235*H],H,[0,0,0],q.tint);return}
  if(table&&q.how==='cup'){write(n,ri,[0,1,0],fo,[a.rx+(ri[0]*s*.285+fo[0]*.43)*H,G6+.745-it.min[1]*H,a.ry+(ri[2]*s*.285+fo[2]*.43)*H],H,[0,0,0],q.tint);return}
  if(q.how==='forearm'){const c=k0+(B+1)*12,E=col(M,c,3),L=col(M,c,1),up6=mx(0,.55-hypot(L[0],L[2])/(hypot(L[0],L[1],L[2])||1))*2,z0=nrm([L[0]+fo[0]*up6*H,L[1]*.35*(1-min(1,up6)),L[2]+fo[2]*up6*H]),P=E.map((v,i)=>v+L[i]*.52+(i===1?.030*H:0));swing(m,P,t,.45,3)
   const side=nrm(crs([0,1,0],z0)),w=(m.a[0]*side[0]+m.a[1]*side[2])*.7,x=nrm(side.map((v,i)=>v*cos(w)+(i===1?sin(w):0)));write(n,x,crs(z0,x),z0,P,H,[0,0,0],q.tint);return}
  if(q.how==='cup'){const r=.038,P=at(.082,.006+r),y=nrm([D0[0]*-.04,1,D0[2]*-.04]),x=nrm(crs(y,[D0[0],0,D0[2]]));write(n,x,y,crs(x,y),P,H,[0,0,0],q.tint);return}
  if(q.how==='phone'){const hd=col(M,k0+24,3),up=col(M,k0+24,1),P=at(.098,.012),z=nrm(hd.map((v,i)=>v+up[i]*.09-P[i])),d=D0[0]*z[0]+D0[1]*z[1]+D0[2]*z[2],y=nrm(D0.map((v,i)=>v-z[i]*d));write(n,crs(y,z),y,z,P,H,[0,-.012,-.006],q.tint);return}
  if(q.how==='umbrella'){const P=at(.082,.02);swing(m,P,t,.3,4);hang(n,P,ra,m,[fo[0]*.32,fo[2]*.32],H,[0,0,0],q.tint)}
 }
 // 화면에 보이는 물건 크기(점)로만 단계를 고름. 오를 때·내릴 때 문턱이 달라 안 깜빡임
 const UP=[0,0],DOWN=[0,0],UPF=[0,0],DOWNF=[0,0]
 /* people = 이번에 그리는 사람(엔진이 관절을 푼 차례 그대로), matrices = 그 행렬. a.carry6 = carry6(a,…) 결과 */
 // free = 사람 몸에 안 붙은 것(moving.js): 자리 행렬 M 을 그대로 씀. 바퀴(wheel_*)는 roll 만큼 따로 돌림. px = 1 m 가 몇 점인가
 // 큰 물건 막기: 그리기 직전 줄(slots)에서 실제 크기를 재서, 그 종류의 본디 크기보다 1.35배 넘게 커졌거나(손에 든 단위 판은 0.6 m) 숫자가 깨졌으면 그 장은 안 그리고 이름을 남김(Big6.list)
 const UNIT=/^M0[5-9]_/
 function tooBig(n,q,it,held,a){const o=n*16,e=[0,1,2].map(c=>hypot(slots[o+c],slots[o+4+c],slots[o+8+c])),d=e.map((v,c)=>v*(it.max[c]-it.min[c]))
  const ok=UNIT.test(q.kind)?held?mx(...d)<=.6:!(q.kind==='M07_slab'&&min(...d)>.45)&&mx(...d)<4:mx(...e)<=1.35
  if(ok&&Number.isFinite(slots[o+3]+slots[o+7]+slots[o+11]))return false
  big6('손에 든 것/'+q.kind+'/'+(q.how||(q.free?'묶음':'놓임')),d,[slots[o+3],slots[o+7],slots[o+11]],a);return true}
 function loose(q,n,px){const it=IT[q.kind];if(!it)return 0;const M=q.M,o=n*16,big=px*it.h*(q.size?mx(...q.size):1);let l=q.lod??2;while(l>0&&big>=UPF[l-1])l--;while(l<2&&big<DOWNF[l])l++;q.lod=l
  slots.set(M,o);if(tooBig(n,q,it,false))return 0
  const c=q.tint;if(c){slots[o+12]=c[0];slots[o+13]=c[1];slots[o+14]=c[2];slots[o+15]=c[3]||.6}else slots[o+15]=0
  const f45=globalThis.Fine45?.level(D.err,px*(q.size?mx(...q.size):1))||0,v=it.l[f45].find(v=>v.variant===(q.variant||''))||it.l[f45][0];let used=1,tri=0
  for(const r of v.runs){let k=n;if(r[3]&&q.roll&&n+used<max){k=n+used++;const w=k*16,p=r[4],cs=cos(q.roll),sn=sin(q.roll);// 축(+x) 둘레로 돌림
    for(let i=0;i<3;i++){const a=M[i*4],b=M[i*4+1],d=M[i*4+2];slots[w+i*4]=a;slots[w+i*4+1]=b*cs+d*sn;slots[w+i*4+2]=d*cs-b*sn;slots[w+i*4+3]=M[i*4+3]+a*p[0]+b*p[1]+d*p[2]-(a*p[0]+(b*cs+d*sn)*p[1]+(d*cs-b*sn)*p[2])}slots[w+15]=0}
   const p=passes[r[2]];for(let c=0;c<r[6];c++)p.list.push(r[5]+c,k);tri+=r[1]}
  loose.tri=tri;return used}
 function update(people,matrices,t,{hide=2.2,free=null,px=60}={}){
  for(const p of passes)p.list.length=0;let n=0,tri=0;if(!ready){for(const p of passes)p.mesh.visible=false;return stats}
  for(let j=0;j<people.length&&n<max;j++){const a=people[j];let L=a.carry6||NONE7;if(a.draw?.phone)L=[...L,a.phone7||(a.phone7={kind:'A09_phone',how:'phone',side:1})];if(a.new6&&(a.give8?.t===t||a.target&&a.draw?.prop===2)){const g=a.sack6||(a.sack6={how:'give'});Object.assign(g,{kind:a.new6.kind,tint:a.new6.tint,H:a.new6.H});L=[...L,g];a.got6=null}
   else if(a.new6&&a.role==='guest'&&a.state==='act'&&a.last8&&t-a.last8.t<1.6)L=[...L,a.got6||(a.got6={...a.new6,fresh6:true})] // 건네받고 동작이 끝날 때까지도 손에 있음
   if(globalThis.Audit39?.claimItems)L=globalThis.Audit39.claimItems(a,L,j,matrices,ROW,t)
   if(!L.length)continue;const px=(a.screenHeight||100)/1.72
   for(const q of L){const it=IT[q.kind];if(!it||n>=max||q.off)continue;const see=px*it.h*a.stature;if(see<hide)continue
    let l=q.lod??2;while(l>0&&see>=UP[l-1])l--;while(l<2&&see<DOWN[l])l++;q.lod=l
    const f45=globalThis.Fine45?.level(D.err,px*(q.how==='give'&&q.H||a.stature))||0/* 화면에 비친 오차가 반 점(기기 점)보다 작은 벌만 고름(index.html Fine45) */;slots.fill(0,n*16,n*16+16);place(n,q,a,matrices,j,t);if(tooBig(n,q,it,true,a)){q.slot=null;continue}if(q.tint&&!q.tint[3])slots[n*16+15]=it.lum||.6/* 물건 원래 밝기: 0 이면 색 바꾸기가 꺼져 가방이 모두 한 색이었음 */;const v=it.l[f45].find(v=>v.variant===(q.variant||''))||it.l[f45][0];for(const r of v.runs){const p=passes[r[2]];for(let c=0;c<r[6];c++)p.list.push(r[5]+c,n);tri+=r[1]}
    q.slot=n;n++}}
  stats.free=0;if(free)for(const q of free){if(n>=max)break;const k=loose(q,n,px);if(k){n+=k;tri+=loose.tri;stats.free++}}
  if(n){if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true}let calls=0;for(const p of passes)if(commit(p))calls++;stats.props=n;stats.calls=calls;stats.triangles=tri;return stats}
 loaded.then(()=>{const r=(D.items.M07_slab?.l||[]).flat().flatMap(v=>v.runs);if(r.length&&r[0][6])uni.slab.value.set(min(...r.map(v=>v[5])),mx(...r.map(v=>v[5]+v[6]-1)))})
 Object.assign(api,{show48:n=>{if(typeof rows31==='function')rows31(slotT,n);else slotT.needsUpdate=true},mesh:group,update,loaded,stats,items:IT,passes,slots,uniforms:uni,shaders:[VS,FS],dispose(){for(const p of passes){p.g.dispose();p.mesh.material.dispose()}slotT.dispose();uni.stock.value?.dispose();uni.map.value?.dispose()}})
 return api
}
// ───── 누가 무엇을 드나 ─────
const LIN7=h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)
// 매장 층마다 받는 봉투 비율. 식품관 = 식품 봉투·장바구니·케이크·와인
const BAGS7={B1:[['A03_grocery',.46],['A04_fold_tote',.30],['A05_cake',.14],['A06_wine',.10]],'1F':[['A02_paper_small',.58],['A01_paper_large',.42]],'10F':[['A02_paper_small',.62],['A01_paper_large',.30],['A04_fold_tote',.08]],shop:[['A01_paper_large',.60],['A02_paper_small',.40]]}
const COAT7=[0x23242a,0x2d3648,0x8d7c68,0x5d5e63,0xb39f86,0x3b322c],PURSE7=[0x232326,0x3b2a22,0x7d5a3d,0xb9a78e,0x6d2432,0x4a4d55],PACK7=[0x212225,0x2b3750,0x4c5058,0x5a4a3b,0x39463c]
/* a = 사람, floor = 'B1'·'1F'…, minutes = 백화점에 머문 시간(분). 같은 사람·같은 입장이면 늘 같은 답.
   bag:true = 방금 계산을 마침(짐이 꼭 있음). female 은 몸 모형(a.face6 → bodies[])으로 엔진이 넘겨줌. 앞 층에서 산 것도 들고 다니므로 산 층은 섞음 */
// 이번에 산 봉투 하나: 가게마다 봉투 색이 하나로 정해져 있음. 든 손은 짐이 적은 쪽
const SACK7=[0xf1ece2,0x26272b,0x6e1f2c,0x25375a,0xb38d55,0xdcb9b6,0x31503f,0x8f949b,0xe0cfae,0x56426a,0xc8643c,0x7fa3b5]
const sackOf=id=>{let h=7;for(const c of String(id))h=h*31+c.charCodeAt(0)>>>0;return [...LIN7(SACK7[h%SACK7.length]),0]}
function newBag6(a,floor,ground){
 const s=a.s,u=k=>sense6(a,Math.round((a.seed||0)*1000)+(a.buys6=(a.buys6||0)+1),760+k),took=s?.takeout,L=a.carry6||[]
 const load=d=>bags6(a,d)+(L.some(q=>q.strap&&q.side===d)?.5:0)/* 가방끈 잡은 손은 놓고 받을 수 있음(가방은 어깨에 그대로) */,sides=[-1,1].filter(d=>!full6(a,d)),side=sides.sort((p,q)=>load(p)-load(q))[0]??(full6(a,1)?-1:1),n=Math.min(3,bags6(a,side))
 if(took)return {kind:u(1)<.5?'A08_iced':'A07_coffee',how:'cup',side}
 const title=s?.title||'',kind=floor==='B1'?(/CRÉMOLLE|밀결|보드레/.test(title)?'A05_cake':/CAVELIAN/.test(title)?'A06_wine':'A03_grocery'):u(1)<.55?'A01_paper_large':'A02_paper_small'
 return {kind,how:'hand',side,floor:ground,turn:(u(2)-.5)*.3,n:n||undefined,tint:/^A0[12]/.test(kind)?sackOf(floor+(s?.room??s?.id)):undefined}
}
function carry6(a,{floor='1F',minutes=null,female=a.stature<.99,rain=0,ground=0,bag=false}={}){
 if(bag==='next'){const q=newBag6(a,floor,ground);return globalThis.Audit36?.slot?.(a,q)||q} // 건네받을 봉투(직원 손에 있을 때부터 이 봉투를 그림)
 if(bag&&!a.carry6)a.carry6=carry6(a,{floor,minutes:minutes??0,female,rain,ground}) // 짐이 아직 없는 사람(주차장으로 돌아온 손님)은 메는 가방·외투부터 정함
 if(bag){const q=a.new6||newBag6(a,floor,ground);globalThis.Audit36?.slot?.(a,q);a.new6=null;return (a.carry6||[]).concat({...q,fresh6:true})} // 산 만큼 늘어남. 들고 있던 것은 그대로
 const u=k=>sense6(a,Math.round((a.seed||0)*1000),700+k),out=[],pickOf=(L,r)=>{for(const [k,w] of L)if((r-=w)<=0)return k;return L[0][0]}
 const tone=(L,k,id)=>{const c=LIN7(L[Math.floor(u(k)*L.length)]);return [...c,id]}
 if(a.role!=='guest')return out
 const min=minutes??u(1)*150,kid=a.stature<.8
 if(kid)return out
 const student=u(2)<(female?.13:.24)&&(a.look?.[6]===0),free={1:true,'-1':true} // 1 왼손, -1 오른손
 if(student)out.push({kind:'A12_backpack',how:'back',side:0,tint:tone(PACK7,3,0)})
 else if(female&&u(4)<.6/(1-.13))out.push({kind:'A11_shoulder',how:'shoulder',side:1,tint:tone(PURSE7,5,0),strap:u(6)<.4})
 // 짐: 30분 넘은 손님 65%, 그 전에는 9%(빈 장바구니를 가져온 식품관 손님은 22%)
 if(u(7)<(min>=30?.65:floor==='B1'?.22:.09)){
  const from=u(8)<.62?floor:['B1','1F','shop'][Math.floor(u(9)*3)],L=BAGS7[from]||BAGS7.shop,k=min<30&&floor==='B1'?'A04_fold_tote':pickOf(L,u(10))
  out.push({kind:k,how:'hand',side:-1,floor:ground,turn:(u(11)-.5)*.3,tint:/^A0[12]/.test(k)?sackOf(u(18)):undefined});free[-1]=false
  if(min>=90&&u(12)<.34)out.push({kind:u(13)<.6?'A02_paper_small':pickOf(BAGS7[floor]||BAGS7.shop,u(14)),how:'hand',side:u(15)<.5&&!out.some(q=>q.strap)?1:-1,floor:ground,turn:.12,n:1,tint:sackOf(u(19))})
  if(out.some(q=>q.how==='hand'&&q.side===1))free[1]=false
 }
 if(out.some(q=>q.strap))free[1]=false
 // 커피 12%·외투 10%: 빈손이 있는 사람에게만 가므로, 두 손이 찬 몫만큼 확률을 올려 전체 비율을 맞춤
 const hand=free[1]?1:free[-1]?-1:0
 if(hand){const r=u(16);if(r<.128)out.push({kind:u(17)<.45?'A08_iced':'A07_coffee',how:'cup',side:hand});else if(r<.248)out.push({kind:'A13_overcoat',how:'forearm',side:hand,tint:tone(COAT7,18,0)});else if(rain&&r<.248+.5*rain)out.push({kind:'A10_umbrella',how:'umbrella',side:hand})}
 return out
}
// 카드·봉투를 주고받는 손: 외투나 컵을 안 든 손. 두 손이 다 찼으면 봉투 든 손(봉투는 팔꿈치 안쪽으로 밀림). -1 오른손, 1 왼손, 0 = 두 손으로 받음(쟁반)
const full6=(a,s)=>!!a.carry6?.some(q=>!q.off&&q.side===s&&(q.how==='cup'||q.how==='forearm'||q.how==='umbrella')),bags6=(a,s)=>(a.carry6||[]).filter(q=>q.how==='hand'&&q.side===s).length
function xside6(a){
 if(!a.target||a.role!=='guest'||a.pose===14||a.state==='pickup'&&!a.cup6){a.xk6=null;return a.xs6=0}
 if(a.xk6!==a.since){const w=a.state==='pay'?1:-1,free=s=>!full6(a,s)&&!bags6(a,s);a.xk6=a.since;a.xs6=a.state!=='pay'&&a.new6?a.new6.side/* 받을 것이 갈 손 */:free(w)?w:free(-w)?-w:full6(a,w)?-w:w}
 return a.xs6
}
/* 든 것 때문에 팔이 있어야 할 자리(사람 기준, 키 배율로 나눈 값). a.hold6 = [오른손, 왼손], rig.js 가 그대로 씀.
   busy = 밥 먹기·주고받기·쟁반·전화·물건 만지기처럼 손을 쓰는 중(그 손은 0 으로 풀림). busy 는 참/거짓 또는 [오른손, 왼손] */
function hold6(a,t,busy=false){
 const L=a.carry6;if(!L?.length)return a.hold6=null
 const out=a.hold6||(a.hold6=[null,null]),w=Math.sin((a.phase||0)*2*Math.PI)*(a.walk||0),W=a.build||1
 for(let m=0;m<2;m++){const s=m?1:-1,mine=L.filter(q=>q.side===s),q=mine.find(q=>q.how==='cup'||q.how==='forearm')||mine.find(q=>q.how==='hand')||mine.find(q=>q.strap);if(!q){out[m]=null;continue}
  const h=out[m]?.q===q?out[m]:out[m]={q,k:0,t},b=Array.isArray(busy)?busy[m]:busy,want=b||a.draw?.sit>.4&&q.how!=='cup'?0:1,f=Math.min(1,Math.max(0,t-h.t)*4);h.t=t;h.k+=(want-h.k)*f;if(h.k<.004)h.k=0
  const deep={M01_basket:.145,A01_paper_large:.028,A03_grocery:.078,A05_cake:.092,A04_fold_tote:.062}[q.kind]||.015
  const [p,d]=q.how==='cup'?[[s*.165,1.085+.008*w,.375+.012*w],[-s*.24,.10,.96]]:q.how==='forearm'?[[s*.045,1.035+.006*w,.345],[-s*.62,.03,.78]]:q.how==='hand'?[[s*(.205*W+.035+deep),.652+.004*w,.035-s*.055*w],[-s*.03,-.995,.10]]:[[s*.150,1.262,.135],[-s*.16,.80,-.10]]
  const l=Math.hypot(...d);h.dir=d.map(v=>v/l);h.tip=p;h.wrist=p.map((v,i)=>v-h.dir[i]*.137)}
 return out}


// Plan units are metres. The geometry index tests rounded corners of oriented rectangles.
const U=.28, SX=261,SY=-63, nx=282,ny=344,steps=[1,nx,-1,-nx,nx+1,nx-1,-nx-1,1-nx]
const rad=.25,dsq=(x,y)=>x*x+y*y,sq=(a,b)=>dsq(a[0]-b[0],a[1]-b[1])
const V=(x,y)=>({x,y})
function inside(p,x,y){
 let b=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const u=p[i],v=p[j]
  if((u[1]>y)!==(v[1]>y)&&x<((v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]))b=!b
 }
 return b
}
// inside 와 똑같은 답을 여러 점에 빨리(12/29): 같은 가로줄(y)이면 둘레가 그 줄을 지나는 자리를 한 번만 셈
function fence47(p){
 let a=1/0,b=1/0,c=-1/0,d=-1/0,row=NaN,n=0;const X=[]
 for(const q of p){if(q[0]<a)a=q[0];if(q[0]>c)c=q[0];if(q[1]<b)b=q[1];if(q[1]>d)d=q[1]}
 a-=1e-6;b-=1e-6;c+=1e-6;d+=1e-6
 return (x,y)=>{
  if(x<a||x>c||y<b||y>d)return false
  if(y!==row){
   row=y;n=0
   for(let i=0,j=p.length-1;i<p.length;j=i++){const u=p[i],v=p[j];if((u[1]>y)!==(v[1]>y))X[n++]=(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]}
  }
  let o=false;for(let i=0;i<n;i++)if(x<X[i])o=!o
  return o
 }
}
function buildNav(d,key){
 const objects=[],boxes=Array.from({length:90*103},()=>[]),bins=Array.from({length:90*103},()=>[])
 const bin=(x,y)=>Math.floor(x-256)+Math.floor(y+66)*90
 const [x0,y0,x1,y1]=d.limits
 function add(x,y,w,h,a,type,id){
   const c=Math.cos(a),s=Math.sin(a),k={x,y,u:w/2,v:h/2,c,s,type,id}
   objects.push(k)
   const dx=(Math.abs(w*c)+Math.abs(h*s))*.5+.76,dy=(Math.abs(w*s)+Math.abs(h*c))*.5+.76
   for(let j=Math.floor(y-dy);j<=y+dy;j++)for(let i=Math.floor(x-dx);i<=x+dx;i++)boxes[bin(i,j)]?.push(k)
 }
 // 12층 북쪽은 2개 동 사이에 보행판이 없다. 바깥 윤곽은 양쪽을 한꺼번에 감싼다.
 // floor-12F.plate의 안쪽 끝은 x=33.28 / 46.72, 북측 시작은 y=61.75(세계 좌표 260+x,18-y).
 if(key==='12F')add(300,-52.875,13.44,18.25,0,'court38',-1)
 // Retain the 12F fire leaves in both the public and the staff graph.
 // The latter is rebuilt from a list that drops generic door records.
 // No leaf controller means the pictured slab stays shut.
 const lock41=globalThis.ANSArm41&&key==='12F'
 const fire41=lock41?[
  [281.2,-49.8,0],[318.8,-49.8,0],[277.2,-47.6,0],[322.8,-47.6,0],
  [281.2,-47.6,0],[318.8,-47.6,0],[266,-31,0],[334,-31,0],
  [268,-29.5,Math.PI/2],[332,-29.5,Math.PI/2]
 ]:[]
 const isFire=(x,z)=>fire41.some(p=>Math.abs(x-p[0])<.015&&Math.abs(z-p[1])<.015)
 for(let [k,x,y,w,h,a,,id]of d.items){
  if(k==='door'&&lock41&&isFire(x,y))continue
  add(x,y,w,h,a,k,id)
 }
 for(const [x,z,a] of fire41){
  add(x,z,1.4,.14,a,'fire41',-1)
  const p=objects.at(-1)
  p.open41=()=>{
   const h=globalThis.ANSArm41?.leaves?.get(key+'|'+x+'|'+z)
   return !!h&&h.open>=.985
  }
 }
 for(const p of d.cores)for(let j=0;j<p.length;j++){
   let [x,y]=p[j],[a,b]=p[(j+1)%p.length]
   add((x+a)/2,(y+b)/2,Math.hypot(x-a,y-b),.025,Math.atan2(y-b,a-x),'core',null)
 }
 for(let i=0;i<d.chairs.length;i++){
   let [x,y,a,,w=.43,h=.44]=d.chairs[i];add(x,y,w,h,a,'chair',i)
 }
 const chairs=d.chairs.length
 // 건물 둘레 밖은 못 디딤. 벽 물건이 없는 앞면(7층 휜 유리)에서 긴 의자 뒤로 빠져나가 건물 밖에 갇히던 것. 칸마다 0 안 · 1 둘레가 지나감 · 2 밖
 const zone=new Uint8Array(90*103),B=d.boundary,edge47=fence47(B),core47=d.cores.map(fence47);for(let k=0;k<zone.length;k++)zone[k]=edge47(256+k%90+.5,-66+(k/90|0)+.5)?0:2
 for(let i=0;i<B.length;i++){const p=B[i],q=B[(i+1)%B.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.05)||1;for(let j=0;j<=n;j++){const k=bin(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n);if(k>=0&&k<zone.length)zone[k]=1}}
 // bench: 앉은 채 같은 긴 의자 위를 옆으로 옮길 때만 참(seats9.js) — 이어진 앉는 칸끼리는 한 물건으로 봄
 function free(x,y,r=.258,owner=-1,bench=false){
   if(x<x0+r||y<y0+r||x>x1-r||y>y1-r)return false
   const cell=bin(x,y);if(zone[cell]&&(zone[cell]===2||!edge47(x,y)))return false
   let row=boxes[cell]
   for(let i=0;i<row.length;i++){
    const k=row[i];if(k.type==='fire41'&&k.open41())continue
    if(k.type==='chair'&&(k.id===owner||bench&&owner>=0&&d.chairs[k.id][8]&&d.chairs[owner][8]&&dsq(k.x-x,k.y-y)<1.3))continue
    const a=x-k.x,b=y-k.y,l=Math.abs(k.c*a-k.s*b)-k.u,t=Math.abs(k.s*a+k.c*b)-k.v
    if(l>=r||t>=r)continue
    if(l<=0||t<=0||l*l+t*t<r*r)return false
   }
   return true
 }
 function line(x,z,y,w,r=.26,id=-1){
   let n=Math.max(1,Math.ceil(Math.hypot(y-x,w-z)/.099))
   for(let i=1;i<=n;i++)if(!free(x+(y-x)*i/n,z+(w-z)*i/n,r,id))return false
   return true
 }
 const grid=(x,y)=>Math.round((x-SX)/U)+nx*Math.round((y-SY)/U),gx=i=>SX+(i%nx)*U,gy=i=>SY+Math.floor(i/nx)*U
 const total=nx*ny,mask=new Uint8Array(total),ids=new Int32Array(total),queue=new Int32Array(total)
 for(let i=0;i<total;i++){
   let x=gx(i),y=gy(i)
   if(!free(x,y,.279)||!edge47(x,y))continue
   let busy=false;for(let j=0;j<core47.length;j++)if(core47[j](x,y)){busy=true;break}
   if(!busy)mask[i]=1
 }
 // 손님이 다니는 덩어리 = 계산대 앞·문 앞 자리(anchors)가 가장 많이 든 덩어리. 없으면 가장 넓은 것.
 const wish=new Map();for(const [x,y] of d.anchors||[]){const m=grid(x,y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=m+i+j*nx;wish.set(k,(wish.get(k)||0)+1)}}
 let largest=[],regions=[],top=-1;const parts=[]
 for(let k=0;k<total;k++){
   if(mask[k]!==1)continue
   let n=1;queue[0]=k;mask[k]=2
   for(let i=0;i<n;i++){
    let a=queue[i]
    for(let j=0;j<4;j++){
     let b=a+steps[j]
     if(mask[b]===1){mask[b]=2;queue[n++]=b}
    }
   }
   let score=n/total;if(wish.size)for(let i=0;i<n;i++)score+=wish.get(queue[i])||0
   if(score>top){top=score;largest=queue.slice(0,n)}
   if(n>1200&&score>=2)parts.push(queue.slice(0,n))
   if(n>230)regions.push([n,gx(k).toFixed(1),gy(k).toFixed(1)])
 }
 // 가운데가 뚫려 두 쪽으로 나뉜 층(12층): 승강기가 있는 넓은 쪽은 모두 씀. 서로 걸어서 오갈 수는 없으므로 자리를 고를 때 같은 쪽만 고름(same)
 const halves=parts.length>1&&d.halves?parts:null;if(halves){const all=new Int32Array(halves.reduce((n,p)=>n+p.length,0));let at=0;for(const p of halves){all.set(p,at);at+=p.length}largest=all}
 mask.fill(0);ids.fill(-1)
 for(let i=0;i<largest.length;i++){ids[largest[i]]=i;mask[largest[i]]=1}
 const N=largest.length,X=Float32Array.from(largest,gx),Y=Float32Array.from(largest,gy)
 const part=halves?Uint8Array.from({length:N},(_,i)=>{let s=0;for(let k=0;k<halves.length;k++){s+=halves[k].length;if(i<s)return k}return 0}):null
 const links=new Int32Array(N*8),deg=new Uint8Array(N)
 for(let a=0;a<N;a++){
   let i=largest[a]
   for(let j=0;j<8;j++){
    let b=i+steps[j]
    if(!mask[b])continue
    if(j>3&&(!mask[i+steps[j-4]]||!mask[i+steps[(j-3)%4]]))continue
    if(!free((X[a]+gx(b))*.5,(Y[a]+gy(b))*.5,.266))continue
    links[8*a+deg[a]++]=ids[b]
   }
 }
 // 화장실·탈의실·수유실 칸: 거닐거나 비켜 서거나 처음 자리를 정할 때 안 들어감. 값 = 누가 쓰는 곳인가(F 여자 · M 남자 · A 가족 · N 수유실 · S 스크린 앞과 의자 줄 사이: 앉으러 가고 나오는 사람만, 광수 12/29)
 const room47=(d.privy||[]).map(q=>[fence47(q.p),q]),privyAt=(x,y)=>{let r='';for(const [at,q] of room47)if(at(x,y)&&(!r||q.sex!=='A'))r=q.sex;return r},privy=new Uint8Array(N);if(d.privy?.length)for(let i=0;i<N;i++){const w=privyAt(X[i],Y[i]);if(w)privy[i]=' FMANS'.indexOf(w)}
 // body: 의자에 드나들 때는 몸을 옆으로 틀어 .18 m 로 봄(식탁 밑에 밀어 넣은 의자)
 function nearest(x,y,r=.9,chair=-1,body=0){
   const strict=true
   if(x<x0||y<y0||x>x1||y>y1)return -1
   let best=-1,err=r*r,k=grid(x,y),m=Math.ceil(r/U)
   if(ids[k]>=0&&(!strict||line(x,y,X[ids[k]],Y[ids[k]],body||.255,chair)))return ids[k]
   for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
     let a=ids[k+j*nx+i];if(a<0)continue
     let e=dsq(X[a]-x,Y[a]-y);if(e>err)continue
     if(strict&&!line(x,y,X[a],Y[a],body||.257,chair))continue
     err=e;best=a
   }
   return best
 }
 const same=(x,y,p)=>{if(!part||!x&&!y)return true;const a=nearest(x,y,1.6),b=nearest(p[0],p[1],1.25,p[3]??-1,p[3]>=0?.18:0);return a<0||b<0||part[a]===part[b]}
 // Dial buckets keep per-destination flow fields cheap. Leave the half-metre
 // behind the chairs to their occupants. Prefer a through aisle passable both ways.
 const cache=new Map(),cost=new Uint8Array(N),buckets=Array.from({length:32},()=>[])
 // 의자에 앉은 사람의 무릎·발이 놓이는 자리(의자 가운데서 보는 쪽 0.42 m 앞): 길이 되도록 비켜 감. 앉은 사람 몸 가운데에서 0.52 m 만 지키면 바로 앞을 지날 때 무릎을 0.1 m 앞에서 스쳤음(7층 의자 430·11층 의자 88, 12/30)
 const KNEE48=.42,knee48=new Uint8Array(N);for(const c of d.chairs){const x=c[0]+KNEE48*Math.sin(c[2]),y=c[1]+KNEE48*Math.cos(c[2]),k=grid(x,y);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const v=ids[k+j*nx+i];if(v>=0&&dsq(X[v]-x,Y[v]-y)<.1225)knee48[v]=1}}
 for(let i=0;i<N;i++)cost[i]=(free(X[i],Y[i],.665)?0:free(X[i],Y[i],.52)?1:free(X[i],Y[i],.411)?3:8)+(knee48[i]?3:0)+(privy[i]===5?8:0)/* 스크린 앞·의자 줄 사이: 앉았다 나올 때 다른 줄 앞으로 질러가지 않고 가까운 끝으로 나와 돌아감 */
 // 39 · active walkers already own their fields. Cache only a small hot set strongly.
 const cap39=globalThis.ANS_MEMORY39?Math.max(8,globalThis.ANS_NAV47!==true?Math.min(64,Math.floor(2097152/(N*2))):Math.min(320,Math.floor(12582912/(N*2)))/* 12/30: 320장으로 늘리면 셈은 줄지만 일행 옆걸음이 1층 5번·7층 17번 생겨(몸 검사) 꺼 둠 */):420
 const live39=globalThis.ANS_MEMORY39&&typeof WeakRef==='function'?new Map():null
 function remember39(node,field){
    if(cache.size>=cap39)cache.delete(cache.keys().next().value)
    cache.set(node,field)
    if(live39){
      if(live39.size>1024)for(const [k,ref] of live39)if(!ref.deref())live39.delete(k)
      live39.set(node,new WeakRef(field))
    }
    return field
 }
 function flow(node){
    let field=cache.get(node);if(field)return field
    if(node<0)throw Error('destination missing')
    field=live39?.get(node)?.deref()||distanceMap(N,links,deg,cost,X,Y,buckets,node,privy)
    return remember39(node,field)
 }
 // 1m 칸. 주변 9칸의 비어 있지 않은 칸만, 기존과 같은 행·열 순서로 방문한다.
 const busy31=new Uint16Array(bins.length),offs31=new Int16Array([-91,-90,-89,-1,0,1,89,90,91])
 function change31(k,on){
   for(let j=0;j<9;j++){
    const r=k-offs31[j]
    if(on)busy31[r]|=1<<j
    else busy31[r]&=~(1<<j)
   }
 }
 function insert(a){
   const k=bin(a.x,a.y)
   if(a.bin===k&&a.park===bins)return
   remove(a);if(!bins[k].length)change31(k,true);bins[k].push(a);a.bin=k;a.park=bins
 }
 function remove(a){
   if(!a.park)return
   const list=a.park[a.bin],i=list.indexOf(a)
   if(i>=0){list[i]=list[list.length-1];list.pop();if(!list.length)change31(a.bin,false)}
   a.park=null
 }
 function near(x,y,self,range=.54){
   const k=bin(x,y);let best=range*range,out=null
   let m=busy31[k]
   while(m){
    const bit=m&-m,j=k+offs31[31-Math.clz32(bit)],q=bins[j];m^=bit
    for(let i=0;i<q.length;i++){
     const a=q[i]
     if(a===self||self&&a.master===self)continue
     const t=dsq(a.x-x,a.y-y)
     if(t<best){best=t;out=a}
    }
   }
   return out
 }
 // (x,y)에 서면 몸이 앉은 사람의 무릎·발에 닿나. 이미 그 안이면 멀어지는 걸음은 됨. 제 의자에 드나드는 사람·음식 나르는 직원은 몸이 닿지 않는 데까지만(0.25 m)
 // 앉으러 들어가는 중이면 앉을 의자 앞을 미리 비워 둠. 일어나는 중이면 다 일어날 때까지(앉음값 절반) 셈
 function legs(x,y,a,R=a&&(a.chair>=0||a.exitChair>=0||a.role==='server')?.25:.30){
   const h=bin(x,y)
   for(let m=busy31[h];m;m&=m-1){const q=bins[h+offs31[31-Math.clz32(m&-m)]];for(let i=0;i<q.length;i++){const o=q[i]
     if(!(o.chair>=0)||o===a||a&&a.fam6&&a.fam6===o.fam6)continue
     const s9=o.seat9,c=s9?.way==='in'?d.chairs[s9.p.j]:null
     if(!c&&(o.goal||o.exitChair>=0||s9)&&!(o.sit4>.5&&!(o.goal&&!s9)))continue
     const u=(c?c[0]:o.x)+KNEE48*Math.sin(c?c[2]:o.a),v=(c?c[1]:o.y)+KNEE48*Math.cos(c?c[2]:o.a),e=dsq(u-x,v-y);if(e<R*R&&(!a||e<dsq(u-a.x,v-a.y)-1e-6))return o}}
   return null
 }
 // 이 의자에 앉으면 무릎이 앞에 선 사람에게 닿나
 const kneeRoom=(p,a)=>{const o=near(p[0]+KNEE48*Math.sin(p[2]),p[1]+KNEE48*Math.cos(p[2]),a,.31);return !o||!!o.goal||!!o.ghost||o.chair>=0&&dsq(o.x-p[0]-KNEE48*Math.sin(p[2]),o.y-p[1]-KNEE48*Math.cos(p[2]))>.0625/* 마주 붙은 의자: 지하 1층 740·742 는 앞사람 엉덩이까지 0.59 m */}
 // 사람이 아닌 '비켜 갈 것'(짐수레·손수레)을 만들고 옮기는 곳은 여기 하나. 필요한 칸을 모두 채우고, 길 칸 밖(하역장 등)이면 빼 둠(전에는 칸이 없어 그 층 사람이 모두 꺼졌음: 지하 1층)
 function thing7(g,id,x,y,yaw,master){g=g||{id,ghost:1,thing7:true,role:'ghost',state:'thing',tray:false,chair:-1,sit4:0,goal:null,bin:-1,park:null,born:-1,stamp:0,master:master||{stamp:0}}
  if(g.home7&&g.home7!==api7)g.home7.remove(g);g.home7=api7;g.px=g.x??x;g.py=g.y??y;g.x=g.rx=x;g.y=g.ry=y;g.a=yaw;if(Number.isFinite(x+y)&&bins[bin(x,y)]&&x>x0&&x<x1&&y>y0&&y<y1)insert(g);else remove(g);return g}
 // 서로 모르는 사람 사이의 편한 거리: 갈 자리가 남(일행·가족·카트 짝 빼고)에게서 r 안이면서 지금보다 더 가까워지면 참. 딱딱한 몸 크기(0.52~0.54 m)와 따로, 돌아갈 데가 있을 때만 지킴
 const kin=(a,o)=>o.ghost||a.party29&&a.party29===o.party29||a.fam6&&a.fam6===o.fam6||a.pair&&a.pair===o.pair||a.s&&o.s===a.s||o.wc33||o.ride6
 function snug(x,y,a,r=.8,cap=9){const h=bin(x,y);for(let m=busy31[h];m;m&=m-1){const q=bins[h+offs31[31-Math.clz32(m&-m)]];for(let i=0;i<q.length;i++){const o=q[i];if(o===a||o.master===a||o.chair>=0&&!o.goal)continue;const d=dsq(o.x-x,o.y-y),R=Math.min(cap,o.goal&&a.goal?(Math.cos(o.a-a.a)<-.4?1:.95):r);if(d<R*R&&!kin(a,o)&&d<dsq(o.x-a.x,o.y-a.y)-1e-6)return true}}return false}
 // 둘레 r m(3 m 까지) 안에 걷거나 선 남의 수
 function throng(x,y,a,r=1.6){const h=bin(x,y),w=Math.ceil(r);let n=0;for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const q=bins[h+j*90+i];if(q)for(let k=0;k<q.length;k++){const o=q[k];if(o!==a&&!o.ghost&&!(o.chair>=0)&&!(a&&kin(a,o))&&dsq(o.x-x,o.y-y)<r*r)n++}}return n}
 // 직원이 끄는 손수레가 놓인 쪽(arm7). 몸이 돈다고 수레가 휙 따라 돌지 않고, 남에게 닿지 않는 만큼만 따라옴(전에는 제자리에서 돌 때 수레가 곁의 사람을 쓸고 지나감). 닿지 않을 자리가 없으면 null → 그 걸음은 안 디딤
 const ARM7=.44
 function swing7(a,x,y,yaw){
  const cur=a.arm7,ox=a.x+ARM7*Math.cos(cur),oy=a.y-ARM7*Math.sin(cur),was=free(ox,oy,.26),w=arc(yaw-cur),v=Math.max(-.3,Math.min(.3,w));let out=null,rest=9
  for(const d of [v,v/2,0,.15,-.15,.3,-.3]){const e=Math.abs(arc(w-d));if(e>=rest)continue;const X=x+ARM7*Math.cos(cur+d),Y=y-ARM7*Math.sin(cur+d),o=near(X,Y,a,.52);if(o&&dsq(o.x-X,o.y-Y)<=dsq(o.x-ox,o.y-oy)||was&&!free(X,Y,.26))continue;rest=e;out=cur+d}
  return out
 }
 function haul7(a,step){
  if(a.arm7==null||a.armF7!==api7){let s=-9;for(let i=0;i<24;i++){const w=a.a+i*Math.PI/12,X=a.x+ARM7*Math.cos(w),Y=a.y-ARM7*Math.sin(w),o=near(X,Y,a,.6),q=(free(X,Y,.26)?1:0)+(o?0:2)-.02*Math.min(i,24-i);if(q>s){s=q;a.arm7=w}}a.arm7p=a.arm7;a.armF7=api7;a.armS7=step}
  if(a.armS7!==step){a.armS7=step;a.arm7p=a.arm7;let w=swing7(a,a.x,a.y,a.a);if(w==null){let far=-1;for(const d of [0,.2,-.2,.4,-.4,.6,-.6]){const X=a.x+ARM7*Math.cos(a.arm7+d),Y=a.y-ARM7*Math.sin(a.arm7+d),o=near(X,Y,a,.8),e=(o?dsq(o.x-X,o.y-Y):.64)+(free(X,Y,.26)?.1:0);if(e>far){far=e;w=a.arm7+d}}}a.arm7=w}
  a.cart8=thing7(a.cart8,85000+a.id,a.x+ARM7*Math.cos(a.arm7),a.y-ARM7*Math.sin(a.arm7),a.arm7,a)
 }
 // 자기 의자 바로 곁(0.6 m)에서만 몸을 옆으로 틀어 .178 m 로 지나감. 그 밖의 의자 사이는 .212 m
 const tight=(x,y,c,r=.6)=>{const q=d.chairs[c];return !!q&&dsq(x-q[0],y-q[1])<r*r}
 const api7={key,N,part,same,privy,privyAt,tight,regions,objects,boxes,bins,busy31,offs31,bin,insert,remove,near,legs,kneeRoom,snug,throng,thing7,swing7,haul7,free,line,mask,grid,X,Y,ids,links,deg,flow,cache,nearest,cost,cap39,remember39}
 return api7
}

// privy: 화장실·탈의실을 지름길로 쓰지 않음. 그 안에서 나오는 길과 그 안이 갈 곳인 길만 이어 줌
function distanceMap(N,links,deg,cost,X,Y,buckets,node,privy=null){
  const own6=privy?privy[node]:0
  // 한 칸의 가중치는 최대 31. 더 짧은 길을 찾으면 이전 통에서 즉시 꺼낸다.
  // 같은 그래프의 다음 목적지는 작업 배열을 공유한다. 결과 표는 목적지별로 소유한다.
  let w=buckets.work31
  if(!w||w.links!==links){
    const delta=new Uint8Array(links.length)
    for(let k=0;k<N;k++)for(let j=k*8,end=j+deg[k];j<end;j++){
      const a=links[j];delta[j]=(X[a]!==X[k]&&Y[a]!==Y[k])?3:2
    }
    w=buckets.work31={links,delta,head:new Int32Array(32),prev:new Int32Array(N),next:new Int32Array(N)}
  }
  const {head,prev,next,delta}=w,field=new Uint16Array(N)
  head.fill(-1);field.fill(65535);head[0]=node;field[node]=0;next[node]=-1;prev[node]=-1
  let v=0,pending=1
  while(pending){
    const k=head[v&31]
    if(k<0){v++;continue}
    const n=next[k];head[v&31]=n;if(n>=0)prev[n]=-1;pending--
    const base=v+cost[k]
    for(let j=k*8,end=j+deg[k];j<end;j++){
      const a=links[j],val=base+delta[j],old=field[a]
      if(old<=val||privy&&privy[k]&&privy[k]!==own6&&privy[a]!==privy[k])continue
      if(old!==65535){
        const p=prev[a],q=next[a]
        if(p<0)head[old&31]=q;else next[p]=q
        if(q>=0)prev[q]=p
      }else pending++
      const h=head[val&31];next[a]=h;prev[a]=-1
      if(h>=0)prev[h]=a
      head[val&31]=a;field[a]=val
    }
  }
  return field
}
// Optional, local route preparation. Never blocks offline file: use. No external
// worker or assets required. An immediate cache miss uses the very same solver.
function routeWarmup(sim){
  if(typeof Worker==='undefined')return
  const requests=[]
  for(let f of Object.values(sim.frames)){
    let {N,links,deg,cost,X,Y}=f.nav,p=f.p
    let points=[...sim.active.filter(a=>a.f===f&&a.goal).map(a=>a.goal),
      ...f.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.server&&s.home]),
      ...p.portals.flatMap(s=>[s.out]),...f.returns.flatMap(v=>v.line),
      ...p.desks.map(o=>o.seat),...p.walk,...p.pairs.flat(),...p.look,...p.seats]
    let pending=new Set()
    for(let q of points){
      if(!q||q.off6)continue
      // Only prime graph targets. Child, fitting and WC curves may carry a
      // temporary goal outside the public graph when a parked floor resumes.
      // Do not stamp the point with a failed lookup. Real route requests
      // still go through the strict anchor() check in motion.js.
      let node=q.node
      if(node===undefined)node=f.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0)
      if(node>=0&&!f.nav.cache.has(node))pending.add(node)
    }
    requests.push({key:f.key,N,links,deg,cost,X,Y,privy:f.nav.privy,nodes:[...pending]})
  }
  // 한 차례에 최대 두 목적지만 준비. 실제 새 목적지는 미리 읽을 목록보다 우선한다.
  function workerTask(e){
    const maps=e.data,urgent=[]
    for(const p of maps){p.at=0;p.pending=new Set(p.nodes);p.work={}}
    let scheduled=false
    function schedule(){if(!scheduled){scheduled=true;setTimeout(pump,3)}}
    onmessage=e=>{
      const {key,n}=e.data,p=maps.find(q=>q.key===key)
      if(!p)return
      p.pending.delete(n);urgent.push([p,n]);schedule()
    }
    function send(p,n,live){
      const {key,N,links,deg,cost,X,Y,work,privy}=p
      const field=distanceMap(N,links,deg,cost,X,Y,work,n,privy)
      postMessage({key,n,field,live},[field.buffer])
    }
    function pump(){
      scheduled=false
      for(let i=0;i<2;i++){
        if(urgent.length){const q=urgent.shift();send(q[0],q[1],true);continue}
        const p=maps.find(p=>p.at<p.nodes.length)
        if(!p)return
        const n=p.nodes[p.at++]
        if(p.pending.delete(n))send(p,n,false)
      }
      schedule()
    }
    schedule()
  }
  let url,worker,closed=false
  function end(){
    if(closed)return
    closed=true
    if(worker)worker.terminate()
    if(url)URL.revokeObjectURL(url)
    for(const f of Object.values(sim.frames))f.prefetch31=null
  }
  try{
    url=URL.createObjectURL(new Blob([distanceMap.toString(),'\nonmessage=',workerTask.toString()],{type:'text/javascript'}))
    worker=new Worker(url)
    worker.onerror=e=>{e.preventDefault();end()}
    const jobs=new Set()
    worker.onmessage=e=>{
      const {key,n,field,live}=e.data,f=sim.frames[key],m=f.nav.cache
      if(live)jobs.delete(key+':'+n)
      if(closed||m.has(n))return
      if(m.size>=f.nav.cap39&&!live)return
      f.nav.remember39(n,field)
    }
    for(const r of requests){
      const f=sim.frames[r.key]
      // 기동 후 실제로 필요하지 않은 수백 장을 한꺼번에 만들지 않는다.
      r.nodes=r.nodes.slice(0,f.nav.cap39)
      f.prefetch31=p=>{
        if(closed||jobs.size>=24||!p)return
        let n=p.node
        if(n===undefined)n=f.nav.nearest(p[0],p[1],1.25,p[3],p[3]>=0?.18:0)
        if(!(n>=0)||f.nav.cache.has(n))return
        const tag=f.key+':'+n
        if(!jobs.has(tag)){jobs.add(tag);worker.postMessage({key:f.key,n})}
      }
    }
    worker.postMessage(requests)
    return end
  }catch(e){end()}
}

// The integration step is 125 ms. Reuse a bounded local search when a pedestrian
// blocks the descending direction. Navigation and drawing never use screen pixels.
const SQ7=1.6,CAP7=.74 // 둘째 바퀴에서 기다리는 초·지키는 거리
const STEP=.125,bufferRadius=.537
function routing(n){
 const {ids,X,Y,grid,deg,links,near,free,line,nearest,busy31,offs31}=n
 const small31=[0,.50,-.50],wide31=[0,.46,-.52,.92,-.99,1.43,-1.43,1.86,-1.92,2.33,-2.35,2.83,-2.86,3.14],radii31=[.16,.1,.04]
 const mark=new Uint32Array(n.N),parent=new Int32Array(n.N),stack=new Int32Array(1984)
 let stamp=0
 function anchor(p){
  if(p.node===undefined){
   p.node=nearest(p[0],p[1],1.25,p[3],p[3]>=0?.18:0)
   if(p.node<0&&globalThis.Audit38)p.node=nearest(p[0],p[1],2.15,p[3],.19)
   // 딱 맞게 닿는 길이 없으면 가장 가까운 길까지만 감. 전에는 여기서 멈춰 그 층 사람이 모두 꺼졌음(지하 1층)
   if(p.node<0){n.lost=(n.lost||0)+1;let e=1e9;for(let i=0;i<n.N;i++){const d=dsq(X[i]-p[0],Y[i]-p[1]);if(d<e){e=d;p.node=i}}}
   if(p.node<0)throw Error('No approach '+p)
  }
  return p.node
 }
 function detour(a,start,f){
  const goal=a.goal,own6=n.privy[anchor(goal)],base=f[start],radius= a.blocked>1.35?25:11
  let end=start,head=0,tail=1,best=Infinity,escape=start,open=-10000
  stack[0]=start;mark[start]=++stamp;parent[start]=-1
  while(head<tail&&tail<1960){
   let u=stack[head++]
   for(let i=u*8,e=i+deg[u];i<e;i++){
    let v=links[i];if(mark[v]===stamp||f.bar&&f.bar[v]&&!f.bar[u]&&f[v]>0||n.shut&&n.shut[v]||n.privy[v]&&!n.privy[start]&&n.privy[v]!==own6)continue
    mark[v]=stamp
    let x=X[v],y=Y[v],dd=dsq(x-a.x,y-a.y)
    if(dd>radius*radius*.08||dd<24&&(near(x,y,a,.555)||n.legs(x,y,a)))continue
    if(u===start&&!line(a.x,a.y,x,y,a.chair>=0?.212:.264,a.chair))continue
    parent[v]=u;stack[tail++]=v
    let score=f[v]+Math.sqrt(dsq(x-goal[0],y-goal[1]))*.25
    let exitScore=Math.min(dd,7)-n.cost[v]*.9-(near(x,y,a,.81)?2:0)+.3*Math.sin((x+y)*5+a.seed)
    if(exitScore>open){escape=v;open=exitScore}
    if(score<best){best=score;end=v}
   }
   if((best<base-8&&head>65)||f[end]===0)break
  }
  if(a.blocked>=1.5&&best>base-1&&f[end]>0)end=escape
  if(end===start)return null
  let nodes=a.detour31||(a.detour31=[]);nodes.length=0
  for(let j=end;j!==start;j=parent[j])nodes.push(j)
  return nodes
 }
 const work44={}
 function around44(a,goal,was){
  const L=[],h=n.bin(a.x,a.y);for(let k=h-360;k<=h+360;k+=90)for(let j=k-4;j<=k+4;j++){const q=n.bins[j];if(q)for(const o of q)if(o!==a&&o.master!==a&&!(a.party29&&o.party29===a.party29)&&(!o.goal||o.chair>=0&&!(o.exitChair>=0)&&!o.goal)&&!o.cart7)L.push(o)}
  if(!L.length)return null
  const bar=Uint8Array.from(was||n.privy);let m=0
  for(const o of L)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=ids[grid(o.x,o.y)+y*nx+x];if(i>=0&&i!==goal&&!bar[i]&&(dsq(X[i]-o.x,Y[i]-o.y)<.27||o.chair>=0&&dsq(X[i]-o.x-.42*Math.sin(o.a),Y[i]-o.y-.42*Math.cos(o.a))<.09/* 무릎·발 */)){bar[i]=9;m++}}
  if(!m)return null
  const w=distanceMap(n.N,links,deg,n.cost,X,Y,work44,goal,bar);w.bar=bar;return w
 }
 // 같은 걸음 안에서 먼저 움직인 사람과 엇갈리는 순간의 거리까지 봄(지나치며 스치는 것 막기)
 function passing(a,x,y){
  const h=n.bin(a.x,a.y)
  for(let bits=busy31[h];bits;bits&=bits-1){
   const q=n.bins[h+offs31[31-Math.clz32(bits&-bits)]]
   for(let ix=0;ix<q.length;ix++){const o=q[ix]
   if(o===a||o.master===a||dsq(o.x-x,o.y-y)>1)continue
   const now=o.stamp===a.stamp,u=a.x-(now?o.px:o.x),v=a.y-(now?o.py:o.y),dx=x-o.x-u,dy=y-o.y-v,t=clamp(-(u*dx+v*dy)/Math.max(1e-9,dx*dx+dy*dy))
   // Only an outward step from an already narrow gap. The derivative
   // of squared separation is nonnegative for the entire swept segment.
   // Begin outside 50 cm and end outside the normal 53.7 cm envelope.
   if(route42&&(a.frozen>.25||a.blocked>1)&&!o.ghost&&!a.cart7&&!o.cart7&&dsq(u,v)>=.25&&dsq(u,v)<.2626&&
      u*dx+v*dy>=0&&dsq(x-o.x,y-o.y)>=bufferRadius*bufferRadius)continue
   if(dsq(u+t*dx,v+t*dy)<.2626&&!((o.ghost||o.cart7||a.cart7)&&dsq(o.x-x,o.y-y)>dsq(u,v)))return o
  }}
  return null
 }
 // 이미 너무 가까우면(카트가 옆에 서거나 돌 때) 멀어지는 걸음은 디딜 수 있음
 function crowd(a,x,y){const leg=n.legs(x,y,a);if(leg)return leg;const o=near(x,y,a,bufferRadius),soft=o=>o.ghost||o.seat9||o.cart7||a.cart7||o.party29||a.party29/* 일행은 0.52 m 까지 붙어 걸으므로, 그 옆에 선 사람이 멀어지는 걸음은 디딜 수 있어야 함 */;if(!o||!soft(o))return o;const away=o=>soft(o)&&dsq(o.x-x,o.y-y)>dsq(o.x-a.x,o.y-a.y)+1e-5
  if(!away(o))return o;const h=n.bin(x,y) // 카트는 앞뒤 두 점이라, 한 점에서 멀어지며 다른 점에 다가가는 걸음도 막음
  for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const q=n.bins[j];if(q)for(const v of q)if(v!==o&&v!==a&&v.master!==a&&dsq(v.x-x,v.y-y)<bufferRadius*bufferRadius&&!away(v))return v}
  return null}
 // 쟁반 든 사람은 앞으로 0.34 m 더 나와 있음: 내 쟁반이 남에게, 내 몸이 남의 쟁반에 더 가까워지는 걸음은 안 디딤
 const REACH=.34,TRAY=.42*.42
 const carry43=(n.key==='7F'||n.key==='14F')&&!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 // 회전할 때는 마지막 방향까지 한 걸음에 못 돈다. 그 걸음에 실제로
 // 지나는 쟁반 중심과 상대의 이동 선분을 같은 시각에 비교한다.
 function crossing43(a,o,x,y,w){
   const turn=arc(w-a.a),end=a.a+clamp(turn,-TURN6,TURN6)
   const k=headStep6(turn),same=o.stamp===a.stamp
   const u=a.x+.40*Math.sin(a.a)-(same?o.px:o.x),v=a.y+.40*Math.cos(a.a)-(same?o.py:o.y)
   const dx=a.x+(x-a.x)*k+.40*Math.sin(end)-o.x-u,dy=a.y+(y-a.y)*k+.40*Math.cos(end)-o.y-v
   const t=clamp(-(u*dx+v*dy)/Math.max(1e-9,dx*dx+dy*dy))
   return t>0&&dsq(u+t*dx,v+t*dy)<.345*.345
 }
 function trays(a,x,y,w){
  const h=n.bin(x,y),sx=Math.sin(w)*REACH,sy=Math.cos(w)*REACH,ox=Math.sin(a.a)*REACH,oy=Math.cos(a.a)*REACH
  for(let bits=busy31[h];bits;bits&=bits-1){
   const q=n.bins[h+offs31[31-Math.clz32(bits&-bits)]]
   for(let ix=0;ix<q.length;ix++){const o=q[ix]
   if(o===a||o.master===a||!a.tray&&!o.tray||dsq(o.x-x,o.y-y)>1.4)continue
   if(a.tray){const d=dsq(x+sx-o.x,y+sy-o.y);if(d<TRAY&&d<dsq(a.x+ox-o.x,a.y+oy-o.y))return o}
   if(carry43&&a.tray&&!o.ghost&&!(o.chair>=0)&&crossing43(a,o,x,y,w))return o
   if(o.tray){const tx=o.x+Math.sin(o.a)*REACH,ty=o.y+Math.cos(o.a)*REACH,d=dsq(x-tx,y-ty);if(d<TRAY&&d<dsq(a.x-tx,a.y-ty))return o}
  }}
  return null
 }
 // 일어서서 옆 의자 뒤의 막힌 홈에 들어가면 같은 길을 계속 다시 찾게 된다.
 // 출발 의자 80 cm 밖에서, 통로까지 닿던 선이 끊기는 한 걸음만 막는다.
 const route42=globalThis.People40?.on42??!/(?:^|[?&])people(?:40|42)=0(?:&|$)/.test(globalThis.location?.search||'')
 function blind31(a,x,y){
   if(a.party29?.passage43&&!a.party29.passage43(a,x,y))return true
   // Family routes need a visible connection to the grid. Use that
   // boundary on detours to keep the way back accessible.
   // 가족만 지키던 것을 모두에게: 길이 하나도 안 보이는 홈으로 한 걸음 들어가면 되나올 길을 못 찾아 끝까지 갇혔음(13층 옷걸이 뒤 586초)
   if(route42&&(a.fam6||!(a.exitChair>=0))&&a.chair<0&&!(ids[grid(x,y)]>=0)&&nearest(x,y,1.25)<0&&nearest(a.x,a.y,1.25)>=0)return true
   // 비켜 서다 길이 안 놓인 구석으로 들어가지 않음: 가장 가까운 길 칸에서 0.45 m 넘게 더 멀어지는 걸음은 안 디딤(갈 자리가 바로 거기인 사람은 빼고).
   // 13층 순찰 직원이 60 cm 틈으로 비켜 들어갔다가 되나올 각이 안 맞아 90초 갇혔음(292,-58, 12/30)
   if(route42&&a.chair<0&&!(a.exitChair>=0)&&!a.door7&&!(ids[grid(x,y)]>=0)&&!(a.goal&&!(a.yielding>0)&&dsq(a.goal[0]-x,a.goal[1]-y)<1.8)){
     const k=nearest(x,y,1.25),d=k<0?9:dsq(X[k]-x,Y[k]-y)
     if(d>.2025){const c=nearest(a.x,a.y,1.25);if(c>=0&&d>dsq(X[c]-a.x,Y[c]-a.y)+1e-6)return true}
   }
   const seat=a.exitChair
   if(!(seat>=0)||n.tight(x,y,seat,.8)||ids[grid(x,y)]>=0||free(x,y,.265))return false
   return nearest(x,y,1.25,seat,.21)<0&&nearest(a.x,a.y,1.25,seat,.21)>=0
 }
 // Doorway priority. If the straight path is blocked for a full second,
 // search behind as well as ahead and commit to a short sidestep.
 // 영화관·마당 사람(packs/cinema6.js)은 정해진 때에 정해진 길로 옴: 그 앞길(1.6초 앞까지, path6)에 걸리면 먼저 옆으로 비켜 줌
 function giveWay(a){
   let L=null;const h=n.bin(a.x,a.y)
   for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const q=n.bins[j];if(q)for(const o of q)if(o.way6&&dsq(o.x-o.px,o.y-o.py)>.000025&&dsq(o.x-a.x,o.y-a.y)<.36)(L||=[]).push(o)}
   if(!L)return false
   // 오는 길에서 옆으로 0.5 m 넘게 비켜 있으면 지나갈 때까지 그대로 섬. 아니면 길과 직각인 쪽으로 비킴(앞서 달아나면 계속 밀려감)
   let near6=L[0],lat=9;for(const o of L){lat=Math.min(lat,Math.abs((a.x-o.x)*Math.cos(o.a)-(a.y-o.y)*Math.sin(o.a)));if(dsq(o.x-a.x,o.y-a.y)<dsq(near6.x-a.x,near6.y-a.y))near6=o}
   if(lat>=.5)return false // allow crowd(), passing() and trays() to check this path
   let best=0,w=0
   for(let i=0;i<16;i++){
     const u=i*TAU/16,s=Math.sin(u),c=Math.cos(u);let room=0
     for(let j=1;j<=5;j++){const x=a.x+s*.13*j,y=a.y+c*.13*j;if(!free(x,y,.265,-1))break
       let m=.5;for(const o of L)m=Math.min(m,dsq(o.x-x,o.y-y));room+=m
       if(j===1&&(crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,u)||a.party29?.passage43&&!a.party29.passage43(a,x,y))){room=0;break}}
     if(room>0)room+=1.2*Math.abs(Math.sin(u-near6.a))
     if(room>0&&a.gave6!=null&&Math.cos(u-a.gave6)>.9)room+=.3
     if(room>best){best=room;w=u}
   }
   if(!best)return false
   a.gave6=w;{const o=arc(w-a.a),k=.13*headStep6(o);a.a+=clamp(o,-TURN6,TURN6);a.x+=k*Math.sin(w);a.y+=k*Math.cos(w)};n.insert(a);a.frozen=0;a.via=null
   return true
 }
 // 두 손님 사이로 정면 진입하면 쟁반 끝이 먼저 닿는다. 같은 서빙 지점에
 // 비스듬히 들어갈 마지막 두 직선만 찾는다. 걸음과 회전은 원래 속도를 지킨다.
 const serve43=carry43&&n.key==='14F'
 function serveLeg43(a,x,z,u,v){
   const d=Math.hypot(u-x,v-z)
   if(d<.001)return true
   const dx=(u-x)*REACH/d,dz=(v-z)*REACH/d,m=Math.ceil(d/.045)
   for(let i=0;i<=m;i++){
     const X=x+(u-x)*i/m,Z=z+(v-z)*i/m
     if(!free(X,Z,.265)||near(X,Z,a,bufferRadius+.001)||near(X+dx,Z+dz,a,.422))return false
   }
   return true
 }
 function serveTurn43(a,x,z,start,end){
   const short=arc(end-start)
   for(const turn of [short,short>0?short-TAU:short+TAU]){
     let clear=true
     const count=Math.ceil(Math.abs(turn)/.12)
     for(let i=1;i<=count;i++){
       const w=start+turn*i/count
       if(near(x+REACH*Math.sin(w),z+REACH*Math.cos(w),a,.422)){clear=false;break}
     }
     if(clear)return turn
   }
   return null
 }
 function servePath43(a,g){
   let point=a.serve43
   if(point?.goal!==g)point=a.serve43=null
   if(point&&dsq(a.x-point.x,a.y-point.z)<1e-9)point=a.serve43={x:g[0],z:g[1],goal:g}
   if(point&&!serveLeg43(a,a.x,a.y,point.x,point.z))point=a.serve43=null
   if(point||serveLeg43(a,a.x,a.y,g[0],g[1])||near(g[0],g[1],a,bufferRadius))return point
   let best=Infinity
   for(let i=0;i<72;i++){
     const w=i*TAU/72,dx=Math.sin(w),dz=Math.cos(w)
     if(near(g[0]+REACH*dx,g[1]+REACH*dz,a,.422))continue
     for(const r of [.12,.22,.32,.40]){
       const x=g[0]-r*dx,z=g[1]-r*dz,h=Math.atan2(x-a.x,z-a.y)
       const cost=r+Math.hypot(x-a.x,z-a.y)
       if(cost>=best||!serveLeg43(a,x,z,g[0],g[1])||!serveLeg43(a,a.x,a.y,x,z))continue
       const t=serveTurn43(a,a.x,a.y,a.a,h),s=serveTurn43(a,x,z,h,w)
       if(t==null||s==null)continue
       const score=cost+.16*(Math.abs(t)+Math.abs(s))
       if(score<best){best=score;point={x,z,goal:g}}
     }
   }
   return a.serve43=point
 }
 function move(a){
   if(n.path6&&!a.cart7&&(!(a.chair>=0)||!(a.exitChair>=0)&&dsq(a.goal[0]-a.x,a.goal[1]-a.y)>1.2)&&giveWay(a))return false
   if(a.pivotX==null||dsq(a.x-a.pivotX,a.y-a.pivotY)>.49){
     a.pivotX=a.x;a.pivotY=a.y;a.jam=0;a.yielding=0
   }else a.jam=(a.jam||0)+STEP
   if(a.jam>1.25&&a.yielding<=0&&((a.id*13+Math.floor(8*a.jam))%11===0)){
      let best=-1e4,bearing=0
      const out47=!a.out47&&a.goal&&n.privyAt(a.x,a.y)!=='S'&&n.privyAt(a.goal[0],a.goal[1])!=='S' // 스크린 앞이 가장 트였다고 그리로 비켜서려다 모서리에 갇히던 것
      for(let i=0;i<28;i++){
        let w=TAU*(i/28)+.07*a.seed,x=a.x,y=a.y,score=0
        for(let j=0;j<14;j++){
          x+=.09*Math.sin(w);y+=.09*Math.cos(w)
          if(!free(x,y,.265,a.chair)||near(x,y,a,bufferRadius)||out47&&n.privyAt(x,y)==='S')break
          score+=1
          if(free(x,y,.45))score+=.58
          if(!near(x,y,a,.67))score+=.58
        }
        score+=Math.sin(i*123.3+a.seed*2.12)*.18
        if(score>best){best=score;bearing=w}
      }
      if(best>.50){a.yielding=5+(a.id%4);a.bearing=bearing}
   }

   let g=a.goal,dx=g[0]-a.x,dy=g[1]-a.y,dist=Math.hypot(dx,dy),goal=anchor(g)
   if(goal<0){
     globalThis.Audit38.log('replan',{floor:a.f?.key,id:a.id,goal:g.slice(0,2),state:a.state})
     a.blocked=7;return false
   }
   const edge47=(x,y)=>[[.2,0],[-.2,0],[0,.2],[0,-.2]].some(q=>n.privyAt(x+q[0],y+q[1])!=='S')
   let chair=a.chair,field=a.field||(a.field=n.flow(goal))
   let c=ids[grid(a.x,a.y)];const off6=!(c>=0)&&!(chair>=0)
   // 의자 옆 0.9 m 안에서는 몸을 틀어 좁게 지나감
   const slim=chair>=0&&(a.exitChair>=0||dist<.9||!free(a.x,a.y,.262,chair)),tight9=slim&&n.tight(a.x,a.y,chair,.5);let R1=tight9?.178:slim?.212:.265,R2=tight9?.176:slim?.21:.261
   // 물건에서 몇 mm 모자라게 선 때(의자에서 막 나옴 등): 그만큼 몸을 틀어 빠져나옴. 전에는 어느 쪽으로도 못 디뎌 그대로 굳었음
   if(!slim&&!free(a.x,a.y,.265,chair)){R1=.252;R2=.251;if(!free(a.x,a.y,.252,chair)){R1=.215;R2=.213}}
   if(off6&&!slim&&R1>.252){R1=.254;R2=.252}
   if(slim&&!tight9&&!free(a.x,a.y,.212,chair)){const near6=n.tight(a.x,a.y,chair);R1=near6?.178:.206;R2=near6?.176:.206}
   if(!(c>=0))c=nearest(a.x,a.y,1.25,chair,slim?R2:0)
   if(c<0)for(const r of radii31)if(c<0)c=nearest(a.x,a.y,1.6,chair,r)
   // 격자 밖 작은 홈에 들어가 가장 가까운 길까지 곧은 줄이 막힌 때: 걸어 들어온 쪽으로 되돌아 나옴(자리를 옮겨 놓지 않음). 전에는 여기서 멈춰 그 층 사람이 모두 꺼졌음
   let reverse=false
   if(c<0){n.strays=(n.strays||0)+1;c=a.edge29??-1;if(c<0){let e=1e9;for(let i=0;i<n.N;i++){const d=dsq(X[i]-a.x,Y[i]-a.y);if(d<e){e=d;c=i}}}if(c<0){a.frozen+=STEP;a.blocked+=STEP;return false}reverse=true}else a.edge29=c
   // 스크린 앞·의자 줄 사이(5)의 가장자리에 걸친 사람은 바로 옆 바깥 칸에서 길을 셈: 안으로 질러가려다 모서리에 갇히지 않게
   // 그 안의 의자에서 막 일어난 사람(out47)은 밖에 나올 때까지 가까운 쪽으로 그대로 나감
   const was47=n.privy[c]===5&&n.privy[goal]!==5;if(chair>=0&&n.privy[c]===5)a.out47=true;else if(a.out47&&n.privyAt(a.x,a.y)!=='S')a.out47=false;if(was47&&!a.out47&&(n.privyAt(a.x,a.y)!=='S'||edge47(a.x,a.y))){let e=.5,q=-1;for(let i=c*8,z=i+deg[c];i<z;i++){const v=links[i],m=dsq(X[v]-a.x,Y[v]-a.y);if(n.privy[v]!==5&&m<e&&line(a.x,a.y,X[v],Y[v],R2,chair)){e=m;q=v}}if(q>=0)c=q}
   let d=field[c]+Math.min(1,dist)
   if(d<a.best-.30){a.best=d;a.blocked=0}
   else a.blocked+=STEP
   // 좁은 좌석에서 나가는 한 걸음도 도착점에서 다시 설 수 있어야 한다.
   const standingRadius=(x,y)=>R1<.2&&!n.tight(x,y,chair)?a.f.p.upper?.212:.207:R1
   // 2.5초 넘게 못 나아감: 앉아 있거나 가만히 선 사람이 길목을 막은 것 → 그 사람들 둘레를 막은 것으로 치고 다른 길을 셈(12/27: 7층에서 뒤 의자 손님이 막은 틈으로 77초 동안 되풀이해 들어감. 전에는 길이 사람을 몰라 늘 같은 틈으로 이끎)
   if(a.blocked>2.5&&dist>.8&&!a.cart7&&(!a.party29||n.key==='7F'/* 일행까지 돌아가는 것은 식당층만: 다른 층(15층)에서는 되레 막혔음 */)&&!a.fam6&&!((a.wait44=(a.wait44||0)-STEP)>0)){a.wait44=4;const w=around44(a,goal,field.bar);if(w&&w[c]<65535){a.field=field=w;a.best=Infinity;a.blocked=0;a.via=null;a.yielding=0;n.around44=(n.around44||0)+1}}
   let b=0,high=Math.min(dist,a.speed*STEP),doDirect=dist<1.35&&line(a.x,a.y,g[0],g[1],tight9?.177:slim?.211:.258,chair)
   if(dist<.00001)return true
   if(a.blocked>=.5&&!a.via&&a.tryAt<=0&&dist>.215){
     a.via=detour(a,c,field);a.tryAt=a.via?Math.min(6,.38*a.via.length+.25):.3
   }
   a.tryAt-=STEP
   if(a.via){
    while(a.via.length&&dsq(a.x-X[a.via.at(-1)],a.y-Y[a.via.at(-1)])<.026)a.via.pop()
    if(!a.via.length||a.tryAt<0||a.frozen>1.125){a.via=null;a.tryAt=0}
   }
   if(!doDirect||a.via&&dist>.28){
    let u=c
    if(a.via){u=a.via.at(-1);if(u>=0)high=Math.min(high,Math.max(.055,Math.hypot(X[u]-a.x,Y[u]-a.y)))}
    else if(field[c]>0){
     for(let step=0;step<4;step++){
      let dest=-1,score=Infinity
      for(let i=u*8,e=i+deg[u];i<e;i++){
        let v=links[i]
        if(field[v]>=field[u]||n.shut&&n.shut[v]||field.bar&&field.bar[v]&&!field.bar[u]&&v!==goal)continue // 막은 칸은 안에 있는 사람이 나올 때만 씀. 전에는 값이 낮다고 그리로 끌려가 어귀에서 몇 분씩 서 있었음(7층 490초)
        let l=field[v]+n.cost[v]+.035*Math.hypot(X[v]-g[0],Y[v]-g[1])+.2*dsq(a.x-X[v],a.y-Y[v])
        if(l<score){score=l;dest=v}
      }
      // 걷는 칸 밖(좁은 틈)에 들어가 있으면 다음 칸이 아니라 가장 가까운 칸으로 곧게 되돌아 나옴. 전에는 비스듬히 가려다 틈 벽에 막혀 몇십 초씩 굳었음
      if(step===0&&off6&&dest>=0&&!line(a.x,a.y,X[dest],Y[dest],R2,chair))break
      if(dest<0||step>0&&!line(a.x,a.y,X[dest],Y[dest],tight9?.18:slim?.215:.272,chair))break
      u=dest
     }
    }
    dx=X[u]-a.x;dy=Y[u]-a.y;doDirect=false
   }
   if(reverse){dx=X[c]-a.x;dy=Y[c]-a.y;doDirect=false;a.yielding=0}
   b=Math.atan2(dx,dy)
   // 넓은 길에서는 사람마다 다르게 조금씩 오른쪽으로 비켜 걸음(한 줄로 행진하지 않고, 마주 오는 사람과 갈라짐)
   if(!doDirect&&!a.via&&dist>2.2&&a.lane6){const lane=a.door9?Math.max(.3,a.lane6):n.count7>200?Math.max(.34,a.lane6):a.lane6/* 입구에서는 모두 오른쪽으로 비켜 걸음 */;const w=b,ox=a.x-Math.cos(w)*lane+Math.sin(w)*1.1,oy=a.y+Math.sin(w)*lane+Math.cos(w)*1.1;if(free(ox,oy,.42)&&line(a.x,a.y,ox,oy,.3,chair))b=Math.atan2(ox-a.x,oy-a.y)}
   // 앞 1.3 m 에 사람이 몰려 있으면 같은 통로의 빈 쪽으로 돌아감(모두 가장 짧은 한 줄로만 다녀 넓은 복도에서도 뭉치던 것). 고른 쪽은 1초 지킴
   if(!doDirect&&!a.via&&!reverse&&dist>2.4&&chair<0&&!a.cart7&&!(a.yielding>0)){
     if(a.wide7&&(a.wide7.n-->0))b+=a.wide7.o
     else{a.wide7=null
       const see=o=>{const x=a.x+1.3*Math.sin(b+o),y=a.y+1.3*Math.cos(b+o),k=ids[grid(x,y)];return !(k>=0)||n.shut&&n.shut[k]||n.privy[k]||!free(x,y,.4)||o&&!line(a.x,a.y,x,y,.29)?99:n.throng(x,y,a,1.15)+Math.abs(o)*.7+Math.max(0,field[k]-field[c])*.12}
       const s0=see(0);if(s0>1.5&&s0<99){let best=s0-.6,q=0;for(const o of [.5,-.5,.95,-.95,1.35,-1.35]){const s=see(o);if(s<best){best=s;q=o}}if(q){a.wide7={o:q,n:8};b+=q}}}
   }
   // 비켜 서다가 남의 화장실 입구로 들어서지 않음
   let in6=null;const own6=n.privy[goal],shy6=(x,y)=>{const k=ids[grid(x,y)];if(in6??=!!n.privyAt(a.x,a.y))return own6!==5&&!a.out47&&a.blocked<6&&n.privyAt(a.x,a.y)==='S'&&n.privyAt(x,y)==='S'&&edge47(a.x,a.y)&&!edge47(x,y)/* 스크린 앞 가장자리에 걸친 사람은 더 안쪽으로는 안 비킴 */;if(k>=0&&n.privy[k]===5)return own6!==5&&(!was47||n.privyAt(x,y)==='S'/* 선 칸은 걸쳤어도 몸은 아직 밖: 안으로는 안 디딤 */);if(n.privyAt(x,y)==='S')return false/* 스크린 앞·의자 줄 사이는 칸으로만 봄(선과 칸이 어긋난 모서리에 40초 갇힘) */;if(k>=0&&n.privy[k]>0&&n.privy[k]!==own6&&!(n.privy[k]===n.privy[c]/* 문턱에 이미 서 있으면 나오는 걸음은 디딤: 점검 마친 직원이 1층 화장실 문턱(314,18)에서 223초 서 있었음 */))return true;const w=n.privyAt(x,y);return !!w&&' FMANS'.indexOf(w)!==own6}
   let nextX=a.x,nextY=a.y,scale=high
   let side=a.side;{const o=arc(a.a-b);if(Math.abs(o)>.3&&Math.abs(o)<2.6)side=o<0?-1:1}// 이미 튼 쪽으로 마저 비켜 감(좌우로 까딱거리지 않게)
   if(a.yielding>0){a.yielding--;b=a.bearing;high=a.speed*STEP*.77;doDirect=false}
   // While stepping out of an unmapped recess, follow the first visible
   // bend of the family's shared route instead of turning back into it.
   const guide42=a.fam6?.ahead42
   if(guide42&&a===a.fam6.lead&&a.state==='famWalk'&&line(a.x,a.y,guide42.x,guide42.z,.265)){
     b=Math.atan2(guide42.x-a.x,guide42.z-a.y);doDirect=false
   }
   // 직원층 좁은 카드문에서 정면이 막히면 비켜 설 수 있는 통로 쪽으로 먼저 향한다.
   if(n.key==='14F'&&route42&&a.role==='employee'&&chair<0&&
      !a.cart7&&!a.party29&&!a.door7&&a.jam>10&&dist>1.2&&Math.abs(a.x-268.47)<.65&&Math.abs(a.y+47.60)<.68){
     let best=-1,heading
     for(let i=0;i<32;i++){
       const w=i*TAU/32,vx=Math.sin(w),vy=Math.cos(w)
       let score=0
       for(let j=1;j<=16;j++){
         const x=a.x+j*.075*vx,y=a.y+j*.075*vy
         if(!free(x,y,.265)||shy6(x,y)||near(x,y,a,bufferRadius))break
         const k=ids[grid(x,y)]
         if(k>=0&&field[k]<field[c])score=j+Math.min(8,.45*(field[c]-field[k]))
       }
       if(score>best){best=score;heading=w}
     }
     if(best>3){b=heading;a.yielding=0}
   }
   if(serve43&&a.tray&&a.role==='server'&&a.state==='bring'&&chair<0&&dist<.65){
     const p=servePath43(a,g)
     if(p){
       const h=Math.atan2(p.x-a.x,p.z-a.y),turn=serveTurn43(a,a.x,a.y,a.a,h)
       if(turn==null)a.serve43=null
       else{
         if(Math.abs(turn)>TURN6){a.a+=Math.sign(turn)*TURN6;return false}
         b=h;scale=Math.min(a.speed*STEP,Math.hypot(p.x-a.x,p.z-a.y))
         a.yielding=0;doDirect=true
       }
     }
   }
   const offsets=doDirect&&dist<.45?small31:wide31
   // 첫 바퀴는 남에게서 0.74 m 떨어지는 걸음만(앞쪽 ±82도), 없으면 둘째 바퀴에서 예전처럼 몸 크기만 지킴
   const roomy=(free(a.x,a.y,.42)||a.blocked<.75)/* 한 줄 통로에서는 서로 기다리다 굳으므로(15층 책상 사이 40초) 넓은 데서만 */&&!(chair>=0)&&!a.cart7&&!a.wheel36&&a.blocked<1.5&&a.frozen<.4&&!a.yielding&&offsets===wide31,turns=roomy?offsets.length+7:offsets.length
   for(let k=roomy?-7:0;k<turns-(roomy?7:0);k++){
     const i=k<0?k+7:k
     let ang=b+offsets[i]*side,v=i<3?scale:scale*.91,x=a.x+v*Math.sin(ang),y=a.y+v*Math.cos(ang)
     if(a.wheel36&&globalThis.Audit37?.inBounds(a,x,y)===false||!free(x,y,standingRadius(x,y),chair)||!free((a.x+x)*.5,(a.y+y)*.5,R2<.2&&!n.tight((a.x+x)*.5,(a.y+y)*.5,chair)?.2065:R2/* 의자에서 나오는 걸음의 가운데도 끝점과 같은 여유로(9층 소파 앞 탁자 모서리를 2 mm 스치던 것) */,chair))continue
     if(globalThis.Audit38?.queueStep?.(a,x,y)===false)continue
     if(a.role==="server"&&a.state==="serverWalk"&&globalThis.Audit37?.clearQueue(a.f,x,y,a.x,a.y)===false&&globalThis.Audit37.clearQueue(a.f,a.x,a.y))continue
     if(shy6(x,y)||k<0&&n.snug(x,y,a)||k>=0&&roomy&&a.blocked<SQ7&&n.snug(x,y,a,CAP7,CAP7))continue // 둘째 바퀴도 1.6초 동안은 0.74 m 를 지키고 기다림(붐비는 목에서 비집고 들어가 뭉치던 것)
     if(a.trolley7&&a.arm7!=null&&n.swing7(a,x,y,a.a+clamp(arc(ang-a.a),-TURN6,TURN6))==null)continue // 끌고 가는 손수레가 남에게 닿는 쪽은 안 디딤
     let other=crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,ang)
     if(other){
       if(i===0&&!a.via){
        // Yield on the right for oncoming traffic. Never push a seated customer.
        let cross=(other.x-a.x)*Math.cos(ang)-(other.y-a.y)*Math.sin(ang)
        if(Math.abs(cross)>.09)side=cross<0?1:-1
       }
       continue
     }
     if(blind31(a,x,y))continue
     nextX=x;nextY=y;break
   }
   if(nextX===a.x&&nextY===a.y&&a.frozen>.25){
     for(let i=0;i<18;i++){
       let w=b+TAU*i/18,x=a.x+.041*Math.sin(w),y=a.y+.041*Math.cos(w)
       if(free(x,y,standingRadius(x,y),chair)&&!shy6(x,y)&&!crowd(a,x,y)&&!passing(a,x,y)&&!trays(a,x,y,w)&&!blind31(a,x,y)){nextX=x;nextY=y;break}
     }
   }
   // 의자에서 나오는 도중 반경 50 cm 경계에 걸리면, 원래 허용된
   // 60 cm 범위 안에서만 몸을 틀어 반 발 물러나 통로를 다시 찾는다.
   if(nextX===a.x&&nextY===a.y&&a.frozen>=2&&a.exitChair>=0&&chair>=0&&
      !tight9&&n.tight(a.x,a.y,chair)&&!free(a.x,a.y,.21,chair)){
     let best=-1e6
     for(let j=0;j<32;j++){
       const w=j*TAU/32,x=a.x+.083*Math.sin(w),y=a.y+.083*Math.cos(w)
       const mx=(a.x+x)*.5,my=(a.y+y)*.5
       if(!free(x,y,n.tight(x,y,chair)?.18:.213,chair)||!free(mx,my,n.tight(mx,my,chair)?.178:.21,chair))continue
       if(crowd(a,x,y)||passing(a,x,y)||trays(a,x,y,w))continue
       const score=(free(x,y,.222,chair)?4:0)+(n.tight(x,y,chair,.49)?2:0)+Math.cos(b-w)
       if(score>best){best=score;nextX=x;nextY=y}
     }
   }
   if(a.wheel36&&globalThis.Audit37?.inBounds(a,nextX,nextY)===false){a.frozen+=STEP;return false}
   if(globalThis.Audit38?.queueStep?.(a,nextX,nextY)===false){nextX=a.x;nextY=a.y}
   let delta=dsq(nextX-a.x,nextY-a.y)
   if(delta>1e-10){
     const to6=Math.atan2(nextX-a.x,nextY-a.y),off=arc(to6-a.a)
     // 그려진 몸이 아직 덜 돌았으면(서 있다 돌아서는 때) 그만큼 더 기다렸다 디딤
     // 카트는 앞머리가 갈 곳만 정하고, 돌면서 나아가는 것은 push.js 가 맡음(여기서도 줄이면 카트가 돌 만큼 못 움직여 제자리에 묶임)
     const k6=a.cart7?1:Math.min(headStep6(off),a.seen6?headStep6(Math.max(0,Math.abs(arc(to6-a.ra))-.75)+TURN6):1)
     if(k6<1){// 돌면서 짧게 디딤. 짧은 걸음도 남과 부딪히지 않을 때만
       const x=a.x+(nextX-a.x)*k6,y=a.y+(nextY-a.y)*k6
       if(free(x,y,standingRadius(x,y),chair)&&!crowd(a,x,y)&&!passing(a,x,y)&&!trays(a,x,y,a.a+off)&&!blind31(a,x,y)){nextX=x;nextY=y}
       else{
         if(carry43&&a.tray&&trays(a,a.x,a.y,a.a+clamp(off,-TURN6,TURN6))){a.frozen+=STEP;return false}
         a.a+=clamp(off,-TURN6,TURN6);return false
       }// 짧게도 못 디디면 제자리에서 몸만 돌림
     }
     a.a+=clamp(off,-TURN6,TURN6)
     if(a.trolley7&&a.arm7!=null){const w=n.swing7(a,nextX,nextY,a.a);if(w==null){a.frozen+=STEP;return false}a.armS7=a.stamp;a.arm7p=a.arm7;a.arm7=w}
     a.x=nextX;a.y=nextY;n.insert(a)
     if(a.trolley7)n.haul7(a,a.stamp)
     a.frozen=0
     if(a.exitChair>=0&&free(a.x,a.y,.273,-1)&&(ids[grid(a.x,a.y)]>=0||nearest(a.x,a.y,1.25,-1,.25)>=0)/* 의자 등 뒤 틈처럼 몸은 들어가도 길이 끊긴 데서는 아직 '의자에서 나오는 중' */){a.exitChair=-1;a.chair=a.goal?.[3]??-1/* 다음 갈 곳도 의자면 그 의자로 */}
   }else a.frozen+=STEP
   return dsq(a.x-g[0],a.y-g[1])<1e-9
 }
 return {move,anchor}
}

// 앉기·일어나기 대본: 의자에 닿기 전에 서서 → 등받이를 잡고 뒤로 빼고 → 옆으로 돌아 의자 앞에 섬 → 앉으면서 의자를 당겨 들어감. 일어날 때는 거꾸로 하고 의자를 밀어 넣음.
// 붙박이(소파·벤치·객석·부스)는 앞에서 돌아서서 앉고, 식탁이 바짝 붙은 부스는 빈 앞에서 앉은 채 옆으로 옮겨 앉음.
// 자리마다 길을 한 번 찾아(plan9) 두고(층 자료 F.sit9 에 구워 둠, 없으면 그때 찾음), 걷는 계산(sim.js)이 그 길을 8분의 1초마다 디딤 → 그림과 벽·겹침 검사가 같은 자리를 봄.
// 의자 틀: 가운데가 0, v = 앞(앉아 보는 쪽), u = 앉은 사람 왼쪽. 의자 자세 = [u, v, 돈 각].
const SEAT9={body:.165,edge:.13,near:.502,step:.0577,span:48}
// kind 0 붙박이 · 1 움직이는 의자 · 2 등 없는 높은 의자 · 3 바퀴 의자.  others = 앉을 수 있는 다른 자리 [x,z] (그 사람과 0.5 m 는 떨어져 지나감)
// stand = 직원이 늘 서 있는 자리(그 곁 0.5 m 는 못 지나감)
function planner9(nav,chairs,others=[],stand=[]){
 const {sin,cos,hypot,abs,max,min,PI,sqrt,atan2}=Math,S=SEAT9.step,M=SEAT9.span,W=2*M+1,C=M*W+M,INF=1e9
 const heapN=new Int32Array(W*W*8),heapD=new Float64Array(W*W*8)
 // 네모(의자)까지 거리: p = [u,v,yaw], w·d = 폭·깊이
 const gap=(u,v,p,w,d)=>{const x=u-p[0],z=v-p[1],c=cos(p[2]),s=sin(p[2]),a=abs(c*x-s*z)-w/2,b=abs(s*x+c*z)-d/2;return a<0&&b<0?max(a,b):hypot(max(0,a),max(0,b))}
 // 의자를 뺄 데가 없으면 앞으로 걸어 들어가 앉고, 앞이 막힌 큰 의자는 뒤로 빼고 앉음
 return function plan(j,q,kind=1,deep=true){for(const [hard,far] of [[true,.45],[true,1.7]]){ // 옆자리가 비어야만 지나는 길은 안 씀(둘이 서로 못 나와 굳음)
  const p=(!kind||far<1&&far!==.13||!hard&&far===.13?seek(j,q,kind,deep,hard,far):null)||(kind?seek(j,q,0,deep,hard,far):chairs[j][8]?null:seek(j,q,1,deep,hard,far));if(p){if(!hard)p.soft=1;return p}}return null}
 // hard = 옆자리 사람 0.5 m 안으로는 안 지나는 길만. 그런 길이 없으면 옆자리가 비었을 때만 지나는 길(soft)
 function seek(j,q,kind,deep,hard,far){
  const ch=chairs[j],[X,Z,A]=ch,w=ch[4]??.43,d=ch[5]??.44,c=cos(A),s=sin(A),at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const qu=c*(q[0]-X)-s*(q[1]-Z),qv=s*(q[0]-X)+c*(q[1]-Z)
  const crowd=others.filter(o=>hypot(o[0]-q[0],o[1]-q[1])>.12&&hypot(o[0]-X,o[1]-Z)<2.6).map(o=>[c*(o[0]-X)-s*(o[1]-Z),s*(o[0]-X)+c*(o[1]-Z)])
  const base=new Uint8Array(W*W).fill(2),fixed=stand.filter(o=>hypot(o[0]-X,o[1]-Z)<3.5)
  // 옆 사람 자리에서 0.5 m 안인가
  const press=(u,v)=>{for(const o of crowd)if(hypot(o[0]-u,o[1]-v)<SEAT9.near)return true;return false}
  const open=(u,v)=>{const [x,z]=at(u,v);if(!nav.free(x,z,hypot(x-X,z-Z)<.6?.182:.222,j))return false;for(const o of fixed)if(hypot(o[0]-x,o[1]-z)<.52)return false;return !hard||!press(u,v)}
  const U=i=>(i%W-M)*S,V=i=>((i/W|0)-M)*S,free=i=>base[i]===2?(base[i]=open(U(i),V(i))?1:0):base[i]
  // 길까지 0.3 m 넘게 떨어져 있으면 그 사이가 정말 지나갈 만한가: 몸통 0.262 m 가 촘촘히 다 지나고, 옆자리에 누가 앉아 있어도 0.56 m 는 떨어질 것. 전에는 0.1 m 마다만 봐서 식탁·의자·벽에 싸인 구석으로 일어나 2분씩 갇혔음(7층 327.6,2.9)
  const leave=(x,z,X,Y)=>{const D=hypot(X-x,Y-z);if(D<=.3)return true;for(let t=0;t<=D;t+=.02)if(!nav.free(x+(X-x)*t/D,z+(Y-z)*t/D,.262,-1))return false
   if(hard)for(const o of others){if(hypot(o[0]-q[0],o[1]-q[1])<=.12)continue;const t=max(0,min(1,((o[0]-x)*(X-x)+(o[1]-z)*(Y-z))/(D*D)));if(hypot(x+(X-x)*t-o[0],z+(Y-z)*t-o[1])<.56)return false}return true}
  // 서 있는 자리에서 걷는 길(엔진 격자)로 바로 나갈 수 있나
  const door=new Int8Array(W*W).fill(-1),exit=i=>{if(door[i]<0){const [x,z]=at(U(i),V(i));const g=nav.free(x,z,.272,-1)?nav.nearest(x,z,1.25):-1;door[i]=g>=0&&!nav.sealed?.[g]&&leave(x,z,nav.X[g],nav.Y[g])?1:0}return door[i]===1}
  const DI=[1,-1,W,-W,W+1,W-1,-W+1,-W-1],DL=[1,1,1,1,1.4142,1.4142,1.4142,1.4142]
  function flood(from,pose,r,limit=INF,stop=null){ // from = [[칸, 처음 값]…] → 거리표·온 칸
   const D=new Float64Array(W*W).fill(INF),P=new Int32Array(W*W).fill(-1);let n=0
   const push=(i,v)=>{let k=n++;while(k){const p=(k-1)>>1;if(heapD[p]<=v)break;heapD[k]=heapD[p];heapN[k]=heapN[p];k=p}heapD[k]=v;heapN[k]=i}
   const pop=()=>{const i=heapN[0],v=heapD[--n],m=heapN[n];let k=0;for(;;){let e=2*k+1;if(e>=n)break;if(e+1<n&&heapD[e+1]<heapD[e])e++;if(heapD[e]>=v)break;heapD[k]=heapD[e];heapN[k]=heapN[e];k=e}heapD[k]=v;heapN[k]=m;return i}
   const clear=i=>free(i)&&(!pose||gap(U(i),V(i),pose,w,d)>=r)
   for(const [i,v] of from)if(clear(i)&&v<D[i]){D[i]=v;push(i,v)}
   while(n){const dv=heapD[0],i=pop();if(dv>D[i]+1e-9||dv>limit)continue
    if(stop&&stop(i))return {D,P,clear,hit:i}
    const cx=i%W,cy=i/W|0;if(!cx||!cy||cx===W-1||cy===W-1)continue
    for(let k=0;k<8;k++){const e=i+DI[k];if(D[e]<INF&&D[e]<=dv||!clear(e))continue
     const g=pose?gap(U(e),V(e),pose,w,d):1,v=dv+DL[k]*S*(1+(g<r+.05?.5:0)+(press(U(e),V(e))?2.5:0));if(v<D[e]-1e-9){D[e]=v;P[e]=i;push(e,v)}}}
   return {D,P,clear}}
  // 칸 길을 곧은 줄 몇 개로 줄임
  const trail=(F,i)=>{const L=[];for(let k=i;k>=0;k=F.P[k])L.push(k);return L}
  const line=(a,b,pose,r)=>{const n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.04));for(let i=1;i<n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;if(!open(u,v)||pose&&gap(u,v,pose,w,d)<r)return false}return true}
  const pull=(L,pose,r)=>{const o=[L[0]];let i=0;while(i<L.length-1){let k=L.length-1;while(k>i+1&&!line(L[i],L[k],pose,r))k--;o.push(L[k]);i=k}return o}
  const cell=(u,v)=>{const a=Math.round(u/S)+M,b=Math.round(v/S)+M;return a>=0&&b>=0&&a<W&&b<W?b*W+a:-1}
  const r3=v=>Math.round(v*1000)/1000,out=(o)=>{for(const k of ['pre','go'])o[k]=o[k].flatMap(p=>p.map(r3));o.q=[r3(qu),r3(qv)];return o}
  // 앉은 채 옮길 때 엉덩이 밑에 이어진 의자가 있나(줄 끝 통로 위 허공에 앉지 않게)
  const over=(x,z)=>{if(gap(c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z),[0,0,0],max(w,ch[8]||0),d)<.18)return true;if(ch[8])for(const b of chairs)if(b[8]&&abs(b[0]-x)<1&&abs(b[1]-z)<1){const k=cos(b[2]),n=sin(b[2]);if(gap(k*(x-b[0])-n*(z-b[1]),n*(x-b[0])+k*(z-b[1]),[0,0,0],max(b[4],b[8]),b[5])<.18)return true}return false}
  if(!kind){ // 붙박이: 앞에 서서 돌아 앉음. 앞이 막혔으면 옆칸 앞에서 앉아 미끄러져 옴
   const front=[];for(const u of [0,...(deep?[.12,-.12,.25,-.25,.34,-.34,.4,-.4,.5,-.5,.6,-.6,.8,-.8,1.05,-1.05,1.3,-1.3,1.37,-1.37,1.6,-1.6]:[])])for(const g of [.23,.2,.17,.14,.12,.105])front.push([qu+u,d/2+g])
   let best=null
   for(const [u,v] of front){if(abs(u-qu)>far+.01)break;if(best&&!best.over&&(best.slide===0||abs(u-qu)>abs(best.slide)+.13))break;if(!open(u,v))continue
    // 앞이 막힌 부스: 의자 끝에 서서 비스듬히 엉덩이를 걸치고(sl) 앉은 채 제자리로 옮김
    let sl=u-qu;if(sl){let t=0,m=0;for(t=.05;t<=abs(sl)+1e-6;t+=.05){const [x,z]=at(qu+Math.sign(sl)*t,qv);if(!nav.free(x,z,.178,j,true)||!over(x,z))break;m=t}if(abs(sl)-m>.24)continue;sl=Math.sign(sl)*min(abs(sl),m)}
    {let ok=true;for(let t=.1;t<.95;t+=.1){const [x,z]=at(qu+sl+(u-qu-sl)*t,qv+(v-qv)*t);if(!nav.free(x,z,.176,j,true)){ok=false;break}}if(!ok)continue} // 선 자리에서 앉는 자리까지 비스듬히 가는 길
    const i=cell(u,v),near=[i,...DI.map(k=>i+k)].filter(k=>k>=0&&k<W*W&&free(k)&&gap(U(k),V(k),[0,0,0],w,d)>=SEAT9.edge-.02).map(k=>[k,hypot(U(k)-u,V(k)-v)]);if(!near.length)continue
    const F=flood(near,[0,0,0],SEAT9.edge-.02,9,exit),e=F.hit??-1
    if(e<0)continue;const L=trail(F,e).map(k=>[U(k),V(k)]);L.push([u,v]);let over9=0;for(let t=.2;t<1.01;t+=.2)if(press(qu+sl*t,qv))over9=6 // 옆자리 위로 지나는 길은 다른 길이 없을 때만
    const score=F.D[e]+(abs(u-qu)>.13?3:0)+abs(u-qu)*2.5+over9;if(!best||score<best.score)best={score,over:over9,slide:sl,k:0,pre:[],go:pull(L,[0,0,0],SEAT9.edge-.025)}}
   if(!best)return null;delete best.score;delete best.over;best.slide=r3(best.slide);return out(best)}
  // 움직이는 의자
  const objects=nav.objects,fits=p=>{const cc=cos(p[2]),ss=sin(p[2]);for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){if(a&&b&&a<4&&b<4&&(a+b)%2)continue;const x=(a/4-.5)*(w-.03),z=(b/4-.5)*(d-.03),[u,v]=at(p[0]+cc*x+ss*z,p[1]-ss*x+cc*z);if(!nav.free(u,v,.012,j))return false}return true}
  // 의자 앞에 설 자리: 식탁 쪽으로 가장 붙은 데
  let front=null;for(let v=.42;v>=-.3;v-=.03)if(open(qu,v)){front=v;break}
  if(front==null)return null
  const R=SEAT9.body,home=flood([],null,0),pre=(()=>{const L=[];for(let i=0;i<W*W;i++)if(hypot(U(i),V(i))<1.75&&free(i)&&gap(U(i),V(i),[0,0,0],w,d)>=.262/* 자기 의자에서도 걸을 만큼 떨어진 데서 끝남(14층 2·9번) */&&exit(i))L.push([i,0]);return flood(L,[0,0,0],R,1.4)})()
  const hold=kind===2?.02:-d/2+.03,grip=(p,x)=>{const cc=cos(p[2]),ss=sin(p[2]);return [p[0]+cc*x+ss*(-d/2+.03),p[1]-ss*x+cc*(-d/2+.03)]}
  let best=null
  for(const D of deep?[.4,.33,.45,.5,.56,.62,.7,.78,.88]:[.45,.6,.8]){
   if(best)break
   for(const yaw of deep?[0,.35,-.35,.7,-.7]:[0,.5,-.5])for(const side of yaw?[-Math.sign(yaw)*.08]:[0,.12,-.12]){
    const pose=[side,-D,yaw];if(!fits(pose)||!fits([side*.5,-D*.5,yaw*.5]))continue
    const v0=min(front,.3),dS=max(.10,d/2+.105-v0);if(dS>D+.02)continue
    if([.35,.7,1].some(t=>{const [x,z]=at(qu,v0+(qv-dS-v0)*t);return !nav.free(x,z,.175,j)||fixed.some(o=>hypot(o[0]-x,o[1]-z)<.545)/* 바로 뒤에 늘 선 직원(16층 45번) */}))continue // 뺀 의자에 엉덩이를 내릴 자리(16층 170번: 뒤 물건에 몸이 닿던 것)
    const i0=cell(qu,v0),near=[i0,...DI.map(k=>i0+k)].filter(k=>k>=0&&k<W*W&&free(k)).map(k=>[k,hypot(U(k)-qu,V(k)-v0)])
    const F=flood(near,pose,R-.02,2.6);if(!near.length)continue
    for(let i=0;i<W*W;i++){if(!(F.D[i]<2.4))continue
     const u=U(i),v=V(i);if(v>-d/2+.06||v<-1.15)continue
     // 두 손이 닿는 곳: 뺄 때 처음과 끝의 등받이
     const a=grip([0,0,0],Math.sign(u)*min(.13,abs(u))),b=grip(pose,Math.sign(u)*min(.13,abs(u)));let k=0,A1=i
     if(!(pre.D[i]<INF))continue
     const l0=hypot(a[0]-u,a[1]-v),l1=hypot(b[0]-u,b[1]-v);if(l0>.60||l0<.24||l1>.58||l1<.16)continue
     let ok=true;for(const t of [.25,.5,.75,1])if(gap(u,v,[pose[0]*t,pose[1]*t,pose[2]*t],w,d)<R){ok=false;break}if(!ok)continue
     const score=F.D[i]+pre.D[i]*.6+abs(yaw)*.5+D+abs(l0-.42)*.8+abs(l1-.34)*.5;if(!best||score<best.score)best={score,i,F,pose,v0,dS,D}}
    // 옆이 막힌 자리: 등받이 바로 뒤에서 잡고 뒷걸음으로 뺌
    if(!best)for(const g of [.30,.34,.38]){const A0=[side*0,-d/2-g],B=[pose[0],-D-d/2-g];if(yaw||!open(...A0)||!open(...B)||!line(A0,B,null,0))continue
     const i=cell(...B),e=cell(...A0);if(!(F.D[i]<INF)||!(pre.D[e]<INF)&&!exit(e))continue
     const score=F.D[i]+D*2+1;if(!best||score<best.score)best={score,i,F,pose,v0,dS,D,back:[A0,B],e}}
   }}
  if(!best)return null
  const {i,F,pose,v0,dS}=best,P1=best.back?best.back[1]:[U(i),V(i)],P0=best.back?best.back[0]:P1
  const go=trail(F,i).map(k=>[U(k),V(k)]);go[0]=P1;go.push([qu,v0])
  const e=best.e??i,L=trail(pre,e).map(k=>[U(k),V(k)]).reverse();L[L.length-1]=P0
  return out({k:kind,pre:pull(L,[0,0,0],R-.02),go:pull(go,pose,R-.035),chair:pose.map(r3),sit:r3(dS),hold:best.back?1:0})
 }
}
// 엉덩이 밑에 정말 자기 의자가 있나(그려진 의자 자리로 봄: 뒤로 뺀 만큼·돈 만큼 포함). 휠체어·계산대 붙박이 의자·침대·화장실은 다른 부품이 받침을 그림
function seated9(a){
 if(a.wheel36||a.stool||a.bed36||a.wc33)return true
 const f=a.f,j=a.chair>=0?a.chair:a.exitChair??-1;if(!f||!(j>=0))return false
 const C=f.src.chairs,x=a.rx,z=a.ry,gap=(c,p)=>{const k=Math.cos(c[2]),n=Math.sin(c[2]),w=c[2]+p[2],u=x-c[0]-k*p[0]-n*p[1],v=z-c[1]+n*p[0]-k*p[1],q=Math.cos(w),s=Math.sin(w);return Math.hypot(Math.max(0,Math.abs(q*u-s*v)-Math.max(c[4]??.43,c[8]||0)/2),Math.max(0,Math.abs(s*u+q*v)-(c[5]??.44)/2))}
 if(!C[j])return false
 const lim=a.seat9||!a.goal||Math.hypot(a.x-a.px,a.y-a.py)<.004?.35:.12 // 대본 없이 걷는 사람은 의자 판 바로 곁에서만
 if(gap(C[j],f.nine9?f.nine9.chair(f,j):[0,0,0])<=lim)return true
 if(a.slide9&&C[j][8])for(const c of C)if(c[8]&&Math.abs(c[0]-x)<1.2&&Math.abs(c[1]-z)<1.2&&gap(c,[0,0,0])<=.35)return true
 return false
}
// 의자 자리에 있을 때만 앉은 자세, 아니면 무조건 선 자세(손님·직원·가족 모두). 고친 횟수는 a.f.air9 에 세어 시험에서 0 이어야 함
function stand9(a){
 // 대본대로 막 앉기 시작하거나 거의 다 일어난 때(12 % 까지, 엉덩이 몇 cm)는 아직 의자 앞에 선 몸이라 그대로 둠: 여기서 0 으로 고치면 오히려 몸이 튐(14층 11번)
 if(!(a.sit4>(a.seat9?.12:.02))||seated9(a))return false
 a.sit4=0;a.fold5=a.free5=a.back5=a.exit5=0;a.lift5=false;if(a.pose===11)a.pose=10;if(a.f)a.f.air9=(a.f.air9||0)+1
 return true
}
// 대본 실행: sim.js 가 걸음(0.125초)마다 tick(a) 를 부르고, 참이면 그 사람은 대본대로 움직인 것
function createSeats9({frames,active,arrive,retry,ground=0,rest=null}){
 const {sin,cos,hypot,abs,max,min,PI,atan2,sign}=Math,ez=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t,mix=(p,q,t)=>[ln(p[0],q[0],t),ln(p[1],q[1],t),ln(p[2],q[2],t)]
 const support43=!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 const H=createHands(ground),live=new Set(),stat={in:0,out:0,wait:0,turn:0,none:0,longest:0},Z3=[0,0,0]
 for(const f of Object.values(frames)){const C=f.src.chairs,q=[...f.p.seats||[],...f.p.rests||[],...(f.p.desks||[]).map(d=>d.seat)].filter(q=>q&&q[3]>=0)
  f.stand9=[...(f.p.counters||[]).flatMap(o=>[o.staff,o.chef,o.home,o.home2]),...(f.p.desks||[]).map(o=>o.staff),...(f.p.hosts||[]).map(o=>o.q)].filter(Boolean)
  f.seat9={plan:new Map(),user:new Map(),pose:new Map(),find:null,q}}
 // 자리 하나의 길. 구워 둔 것이 있으면 그것을 씀
 function plan(f,q){const j=q?.[3];if(!(j>=0)||f.nine===false)return null
  const S=f.seat9,k=j+':'+Math.round(q[0]*50)+':'+Math.round(q[1]*50);let p=S.plan.get(k);if(p!==undefined)return p
  const ch=f.src.chairs[j],b=f.p.sit9?.[j];p=null
  if(b&&b!==1&&hypot(...local(ch,q[0],q[1]).map((v,i)=>v-b.q[i]))<.03)p={...b}
  else if(b!==1){S.find??=planner9(f.nav,f.src.chairs,S.q,f.stand9);p=S.find(j,q,ch[6]||0,false)}
  if(p){p.j=j;p.q0=q;p.pre2=pts(ch,p.pre);p.go2=pts(ch,p.go);p.body=local(ch,q[0],q[1]);p.at=[...(p.pre2[0]||p.go2[0]),0,-1];const n=p.pre2[1]||p.go2[1]||q;p.at[2]=atan2(n[0]-p.at[0],n[1]-p.at[1])
   // 1인용은 옆에서 접근해도 좌판이 시작되는 곳까지는 선 채로 비킨다.
   // 이어 붙인 벤치의 옆칸은 앉은 채 이동할 수 있다. 구워 둔 경로도 같은 기준으로 읽는다.
   if(support43&&!p.k&&p.slide&&!ch[8]){
    const edge=(ch[4]??.43)*.5-sign(p.slide)*p.body[0]
    if(edge>0&&edge<abs(p.slide)){
     p.edge43=edge
     p.walk43=ch[2]+atan2(p.body[0]+p.slide-p.go.at(-2),p.body[1]-p.go.at(-1))
    }
   }
   const c=p.chair&&world(ch,p.chair[0],p.chair[1]);p.zone=[...p.pre2,...p.go2,...(c?[c]:[])];p.side=[];if(abs(p.slide||0)>.13)for(let t=.2;t<1.01;t+=.2)p.side.push(world(ch,p.body[0]+p.slide*t,p.body[1]))
   for(const L of [p.pre2,p.go2])for(let i=1;i<L.length;i++){const d=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);for(let t=.3;t<d;t+=.3)p.zone.push([ln(L[i-1][0],L[i][0],t/d),ln(L[i-1][1],L[i][1],t/d)])}}
  else stat.none++
  S.plan.set(k,p);return p}
 const world=(ch,u,v)=>{const c=cos(ch[2]),s=sin(ch[2]);return [ch[0]+c*u+s*v,ch[1]-s*u+c*v]},local=(ch,x,z)=>{const c=cos(ch[2]),s=sin(ch[2]),a=x-ch[0],b=z-ch[1];return [c*a-s*b,s*a+c*b]}
 const pts=(ch,L)=>{const o=[];for(let i=0;i<L.length;i+=2)o.push(world(ch,L[i],L[i+1]));return o}
 const home=(f,j)=>rest?rest(f,j)||Z3:Z3
 // 의자 뒤로 뺀 자리를 다른 사람이 비켜 가게 점 하나를 둠
 function ghost(a,x,z){const k={ghost:1,still7:1,role:'ghost',master:a,tray:false,seed:a.seed,side:1,stride:1,id:a.id,state:'chair',bin:-1,park:null,born:-1,chair:-1,exitChair:-1,speed:0,x,y:z,px:x,py:z,a:0,stamp:a.stamp,f:a.f};a.f.nav.insert(k);return k}
 const bare=(s,on)=>{const f=s.f;if(on&&s.p.chair&&!s.ghost){const c=world(s.ch,s.p.chair[0],s.p.chair[1]);if(!f.nav.near(c[0],c[1],s.a,.52))s.ghost=ghost(s.a,...c)}else if(!on&&s.ghost){f.nav.remove(s.ghost);s.ghost=null}}
 const leaving=new Set(),sideTaken=(a,p,f)=>p.side.some(z=>f.nav.near(z[0],z[1],a,.4998))
 // 길 위에 남이 없나, 남의 대본과 안 겹치나
 function clear(a,p,f,r=.5){for(const z of p.zone){const o=f.nav.near(z[0],z[1],a,r);if(o&&!(o.chair===p.j))return false}
  {const o=f.nav.near(p.q0[0],p.q0[1],a,r);if(o&&!(o.chair>=0))return false}
  for(const b of active)if(b!==a&&b.f===f&&b.chair>=0&&(b.chair===p.j&&(b.sat9===p.j||b.sit4>.3)||hypot(b.x-p.q0[0],b.y-p.q0[1])<.42&&!b.goal))return false // 이미 앉은 사람이 있는 자리에는 안 앉음(다 돌아가면 다른 자리를 고름)
  if(sideTaken(a,p,f))return false
  if(!(a.sit4>.5)&&!f.nav.kneeRoom([p.q0[0],p.q0[1],f.src.chairs[p.j][2]],a))return false // 무릎이 놓일 자리에 누가 서 있으면 기다렸다 앉음
  // 안쪽 자리 사람이 나오려고 기다리면 그 길 위 자리에 새로 앉지 않음
  if(a.chair<0)for(const o of leaving)if(o!==a&&o.f===f&&o.rising9&&!o.seat9&&o.goal){const w=o.plan9||null;if(w)for(const u of [...w.side,...w.zone])if(hypot(u[0]-p.q0[0],u[1]-p.q0[1])<.499)return false}
  for(const s of live)if(s.f===f&&s.a!==a&&hypot(s.p.q0[0]-p.q0[0],s.p.q0[1]-p.q0[1])<4.5)for(const u of [...s.p.zone,...s.p.side,s.p.q0])for(const v of [...p.zone,...p.side])if(hypot(u[0]-v[0],u[1]-v[1])<.52)return false
  return true}
 // 이 대본을 안 쓰는 사람: 화장실·승강기·가족·일행·카트·휠체어·밖으로 나가는 중(다른 부품이 몸을 맡음)
 const off=a=>!!(a.wc33||a.ride6||a.fam6||a.kid6||a.party29||a.cart7||a.wheel36||a.owned38||a.homeBody38)
 const tray=a=>a.pose===14||!!a.tray
 function begin(a,p,f,way){const ch=f.src.chairs[p.j],s={a,p,f,ch,way,n:0,t:0,i:1,sit0:way==='in'?0:1,sit1:way==='in'?0:1,wait:0,pose:home(f,p.j).slice(),prev:null,free:0,since:a.stamp}
  s.prev=s.pose;a.seat9=s;live.add(s);a.chair=p.j;f.seat9.user.set(p.j,a);f.seat9.pose.set(p.j,s);stat[way]++
  s.list=way==='in'?(p.k?['pre','face','pull','go','turn','sit','scoot']:['go','turn','sit',...(p.slide?['slide']:[])]):(p.k?['back','rise','og','hand','push','erp']:[...(p.slide?['slide']:[]),'rise','og']);a.exitChair=way==='in'?-1:p.j;return s}
 function end(s){const a=s.a,f=s.f;bare(s,false);live.delete(s);a.seat9=null;a.slide9=0;s.pose=s.prev=s.way==='in'?Z3:home(f,s.p.j);if(s.hand)s.hand.to(clk,.22)
  if(s.way==='out'){a.chair=a.exitChair=-1;a.sat9=-1;f.seat9.user.delete(s.p.j);f.seat9.pose.delete(s.p.j);a.field=a.via=null;a.best=Infinity;a.frozen=a.blocked=0;a.pivotX=null}else{a.sat9=s.p.j;a.plan9=s.p}}
 const face=(a,w,k=1)=>{const o=arc(w-a.a);a.a+=clamp(o,-TURN6*k,TURN6*k);return abs(arc(w-a.a))}
 // 그 자리로 가면 너무 가까워지는 사람. 가장 가까운 한 사람만 보면, 그 사람에게서 멀어지면서 둘째 사람에게 붙는 걸음을 놓침(16층: 둘이 48 cm 로 굳어 겹침이 쌓이던 것) → 둘레 모두 봄
 function tooNear(a,n,x,z,sitR,upR){const h=n.bin(x,z);for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){const L=n.bins[j];if(L)for(const o of L){if(o===a||o.master===a||o.ghost&&!o.cart7&&o.state==='chair')continue
   const d=hypot(o.x-x,o.y-z);if(d<(o.chair>=0?o.seat9?max(sitR,.5):sitR:upR)&&d<hypot(o.x-a.x,o.y-a.y)-1e-6)return o
   // 끝 자리만 보면 같은 걸음에 엇갈리는 도중 0.5 m 안으로 스침(13층 객석) → 지나는 선 전체로도 봄
   const now=o.stamp===a.stamp,u=a.x-(now?o.px:o.x),v=a.y-(now?o.py:o.y),dx=x-o.x-u,dz=z-o.y-v,t=clamp(-(u*dx+v*dz)/max(1e-9,dx*dx+dz*dz));if(t>0&&!o.ghost&&hypot(u+t*dx,v+t*dz)<min(.4998,hypot(u,v)-1e-6))return o}}return null}
 // 한 걸음 디딤. 남이 앞에 있으면 기다림
 function put(s,x,z,ask=true){const a=s.a,n=s.f.nav;if(ask){if(tooNear(a,n,x,z,.4998,.54)){s.wait+=STEP;stat.wait++;stat.longest=max(stat.longest,s.wait);return false}}s.wait=0;a.x=x;a.y=z;n.insert(a);return true}
 function walk(s,L,last=null){const a=s.a,to=L[s.i];if(!to)return true
  // 나가는 길에 누가 막고 섰는데 여기서도 걷는 길로 나갈 수 있으면 대본을 끝내고 돌아서 감
  if(s.wait>1.5&&s.list[s.n]==='erp'&&s.f.nav.free(a.x,a.y,.272,-1)&&s.f.nav.nearest(a.x,a.y,1.25)>=0){s.n=s.list.length;return false}
 const d=hypot(to[0]-a.x,to[1]-a.y);if(s.wait>1.5&&d<.13&&s.i===L.length-1&&s.list[s.n]==='og'&&s.f.nav.free(a.x,a.y,.262,-1)&&s.f.nav.nearest(a.x,a.y,1.25)>=0){s.wait=0;return true}
  if(d<.004){s.i++;return s.i>=L.length}
  const w=atan2(to[0]-a.x,to[1]-a.y),off=arc(w-a.a),end=s.i===L.length-1,short=d<.10&&abs(off)>1.2;if(!short){a.a+=clamp(off,-TURN6,TURN6)}
  const lag=a.seen6?headStep6(max(0,abs(arc(w-a.ra))-.75)+TURN6):1,h=min(d,short?.028:min(a.speed,.92)*STEP*min(headStep6(off),lag)*(end?max(.35,min(1,d/.22)):1))
  if(put(s,a.x+sin(w)*h,a.y+cos(w)*h)&&h>=d-1e-6)s.i++;return s.i>=L.length}
 const at=(s,u,v)=>world(s.ch,u,v)
 // 손: 등받이 위 모서리(등받이 없는 의자는 앉는 판 모서리)
 const top=s=>{const h=s.ch[7]||.85;return min(.92,max(.42,h-.012))}
 function grips(s,P){const d=s.ch[5]??.44,w=min(.17,(s.ch[4]??.43)*.36),c=cos(P[2]),n=sin(P[2]),v=-d/2+.02;return [1,-1].map(k=>{const [x,z]=at(s,P[0]+c*k*w+n*v,P[1]-n*k*w+c*v);return [x,ground+top(s),z]})}
 function reach(s,P,dt){const a=s.a,G=grips(s,P),loc=G.map(g=>{const x=g[0]-a.rx,z=g[2]-a.ry;return [cos(a.ra)*x-sin(a.ra)*z,sin(a.ra)*x+cos(a.ra)*z,hypot(x,z)]}),two=!tray(a)&&!full(a)&&loc.every(l=>l[2]<.62&&l[1]>.05)
  const near=loc[0][2]<loc[1][2]?0:1,m=s.side??=two?1:loc[near][0]>0?1:-1;if(!s.hand)s.hand=a.hand10=H.make(a,m)
  if(two){const L=loc[0][0]>loc[1][0]?0:1;s.hand.to(clk,dt,{at:G[m>0?L:1-L],dir:[-m*.1,-.45,.88],grip:.55,other:{at:G[m>0?1-L:L],dir:[m*.1,-.45,.88],grip:.55}})}
  else{const held=a.meal6?.loc==='hand';s.tray=held?m:0 // 푸드홀 쟁반: 다른 손으로 받쳐 옆으로 비켜 듦(foodhall.js 가 쟁반을 그 손에 그림)
   s.hand.to(clk,dt,{at:G[near],dir:[-m*.12,-.4,.9],grip:.55,other:held?{at:H.world(a,[-m*.30,1.0,.37]),dir:[m*.12,.12,.98],grip:.45}:null})}}
 const full=a=>{const L=a.carry6;return !!L&&[1,-1].every(k=>L.some(c=>!c.off&&c.side===k&&/hand|cup|forearm/.test(c.how)))}
 let clk=0
 const TIME={face:.35,pull:.95,sit:1.15,scoot:.55,slide:.5,back:.55,rise:1.1,hand:.35,push:.9}
 function step(s){const a=s.a,p=s.p,f=s.f,name=s.list[s.n],yaw=s.ch[2],T=TIME[name],R=home(f,p.j),q=p.body,next=()=>{s.n++;s.t=0;s.i=1;s.from=null};s.prev=s.pose;s.sit0=s.sit1
  if(T){s.t+=STEP}
  const u=T?min(1,s.t/T):0,done=T&&s.t>=T-1e-6
  // 앉는 쪽으로 가는 도중 마음이 바뀜(갈 곳이 달라짐): 온 길로 되돌아 나감
  if(s.way==='in'&&!s.back9&&(a.goal?.[3]!==p.j||s.wait>5&&/^(pre|face|go|turn)$/.test(name))){s.back9=1;s.fail=a.goal?.[3]===p.j;s.wait=0;stat.turn++
   if(name==='go'||name==='turn'){s.way='out';s.list=p.k?['og','hand','push','erp']:['og'];s.n=0;s.t=0;const L=p.go2.slice().reverse(),k=name==='turn'?1:max(1,p.go2.length-s.i);s.i=k;a.exitChair=p.j;return step(s)}
   if(name==='pre'){s.way='out';s.list=['erp'];s.n=0;s.i=max(1,p.pre2.length-s.i);return step(s)}
   if(name==='face'||name==='pull'){s.way='out';s.list=['push','erp'];s.n=0;s.t=0;s.i=1;s.from=s.pose.slice();return step(s)}}
  // 5초 넘게 막히면 서로 마주 버티지 않게 온 길로 되돌아감: 앉던 사람은 도로 나가고, 나가던 사람은 도로 앉았다가 길이 비면 다시 나감
  if(s.wait>5){const T0={slide:max(.4,abs(p.slide||0)/.32),rise:TIME.rise,sit:TIME.sit,back:TIME.back,scoot:TIME.scoot},flip={slide:'slide',rise:'sit',sit:'rise',back:'scoot',scoot:'back',og:'go'}[name]
   if(flip&&!(name==='og'&&s.way==='in')){const all=s.way==='in'?(p.k?['back','rise','og','hand','push','erp']:[...(p.slide?['slide']:[]),'rise','og']):(p.k?['go','turn','sit','scoot']:['go','turn','sit',...(p.slide?['slide']:[])])
    if(name==='og')s.i=max(1,p.go2.length-s.i);else{const D=T0[name],E9=T0[flip];s.t=max(0,(1-min(1,s.t/D))*E9)}
    s.wait=0;stat.turn++;s.fail=s.way==='in';s.way=s.way==='in'?'out':'in';s.back9=1;s.list=all.slice(all.indexOf(flip));s.n=0;s.from=null;a.exitChair=s.way==='out'?p.j:-1;return null}}
  switch(name){
   case 'pre':if(p.pre2.length<2||walk(s,p.pre2)){next();bare(s,true)}break
   case 'face':case 'hand':{const P=name==='face'?R:p.chair,c=at(s,P[0]-sin(P[2])*.15,P[1]-cos(P[2])*.15),w=atan2(c[0]-a.x,c[1]-a.y),o=face(a,w);if(s.t>STEP*1.5&&o<.5)reach(s,P,.3);if(done&&o<.12&&abs(arc(a.a-a.ra))<.35||s.t>1.6){next()}break}
   case 'pull':case 'push':{const A=name==='pull'?R:s.from||p.chair,B=name==='pull'?p.chair:R,e=ez(u),P=mix(A,B,e);let ok=true
    if(p.hold){const L=p.go2[0],z=p.pre2.at(-1),k=name==='pull'?e:1-e;ok=put(s,ln(z[0],L[0],k),ln(z[1],L[1],k))}
    if(!ok){s.t-=STEP;break}s.pose=P;const c=at(s,P[0]-sin(P[2])*.15,P[1]-cos(P[2])*.15);if(!p.hold)face(a,atan2(c[0]-a.x,c[1]-a.y),.5);reach(s,mix(A,B,ez((s.t+STEP)/T)),STEP*1.02)
    if(done){s.hand.to(clk,.32);s.off=clk+.32;next();if(name==='push')bare(s,false)}break}
   case 'go':if(p.go2.length<2||walk(s,p.go2))next();break
   case 'turn':{const w=p.walk43??yaw,o=face(a,w);if(o<.06&&abs(arc(a.ra-w))<.22||(s.t+=STEP)>1.5)next();break}
   case 'sit':case 'rise':{const e=name==='sit'?u:1-u,g=at(s,p.go.at(-2)+0,p.go.at(-1)),back=p.k?p.sit:0,Q=at(s,q[0]+(p.slide||0),q[1]-back)
    // 엉덩이가 먼저 뒤로 가고, 몸은 그만큼 낮아짐
    const high=p.k===2,m=high?ez((e-.06)/.9):ez((e-.02)/.80),h=high?ez(e/.7):ez((e-.06)/.94);if(!put(s,ln(g[0],Q[0],m),ln(g[1],Q[1],m))){s.t-=STEP;break}
    if(p.edge43){
     // 좌판 옆을 걸을 때는 진행 방향을 보고, 발을 멈추며 안쪽으로 돈다.
     const inward=yaw-sign(p.slide)*PI/2
     face(a,name==='rise'?p.walk43+PI:e<.78?p.walk43:inward)
     s.sit1=0;s.fold=.28*ez(e);if(done)next();break
    }
    face(a,yaw,.6);s.sit1=h;a.slide9=p.slide?1:0;if(p.k){const k=ez((e-.0)/.5);s.pose=mix(p.chair,[0,-p.sit-.02,0],k)}
    s.fold=ez(e/.5)*ez((1.06-e)/.5);if(done){s.sit1=name==='sit'?1:0;s.fold=0;next()}break}
   case 'scoot':case 'back':{const R=Z3,e=name==='scoot'?1-ez(u):ez(u),Q=at(s,q[0],q[1]-p.sit*e);if(!put(s,Q[0],Q[1])){s.t-=STEP;break}s.sit1=1;s.pose=mix(R,[0,-p.sit-.02,0],e);if(done)next();break}
   case 'slide':{const L=abs(p.slide),D=max(.4,L/.32),e=ez(min(1,s.t/D)),k=s.way==='in'?1-e:e,Q=at(s,q[0]+p.slide*k,q[1])
    if(!p.edge43){s.sit1=1;a.slide9=1}
    if(tooNear(a,f.nav,Q[0],Q[1],.4998,.56)){s.t-=STEP;s.wait+=STEP;break}
    put(s,Q[0],Q[1],false)
    if(p.edge43){
     // 들어올 때와 나갈 때 모두 실제 좌판 위에 들어온 거리로 무릎과 허리를 굽힌다.
     const h=ez(1-L*k/p.edge43)
     const side=(s.way==='in'?-1:1)*sign(p.slide)*PI/2
     face(a,s.way==='out'&&k>.9?p.walk43+PI:yaw+side*(1-ez(h/.65)))
     s.sit1=h;s.fold=(1-h)*(.28+1.6*h)
    }
    if(s.t>=D){next();if(s.way==='in')a.slide9=2}break}
   case 'og':{s.rev??=p.go2.slice().reverse();if(p.go2.length<2||walk(s,s.rev))next();break}
   case 'erp':{s.rep??=p.pre2.slice().reverse();if(p.pre2.length<2||walk(s,s.rep))next();break}
  }
  if(s.n>=s.list.length){const out=s.way==='out';if(out&&s.fail&&a.goal){end(s);retry(a);return 'out'}if(!out){a.x=p.q0[0];a.y=p.q0[1];f.nav.insert(a)}end(s);return out?'out':'in'}
  return null}
 function tick(a){
  const f=a.f;let s=a.seat9;if(!f||!s&&off(a))return false
  if(s){a.chair=s.p.j;if(s.way==='out')a.exitChair=s.p.j;const r=step(s);if(r==='in'){if(a.goal?.[3]===s.p.j)arrive(a);return true} // 앉는 사이 갈 곳이 바뀌었으면 다음 걸음에 일어나는 대본이 시작됨
   return true}
  if(!a.goal)return false
  const j=a.goal[3]
  if(a.sat9>=0&&a.chair<0)a.chair=a.sat9
  // 앉아 있던(또는 처음부터 앉은) 사람이 갈 곳이 생김 → 일어남
  if(a.chair>=0){const q=f.seat9.q.find(q=>q[3]===a.chair&&hypot(q[0]-a.x,q[1]-a.y)<.12);const p=q&&plan(f,q)||a.plan9?.j===a.chair&&a.plan9
   // 일어나는 길을 못 찾은 자리: 앉은 표시를 그대로 둔 채 걸어가 1 m 까지 '의자 없이 앉은 몸'으로 미끄러졌음(7층 12/28) → 그 자리에서 1초 동안 일어선 뒤 걸음
   if(!p){if(a.sat9>=0||a.sit4>.3&&!(a.up9>0)&&hypot(a.x-a.px,a.y-a.py)<.03){a.sat9=-1;a.up9=9}if(a.up9>0){a.up9--;a.frozen=a.blocked=0;return true}return false}
   if(j===a.chair&&hypot(a.goal[0]-a.x,a.goal[1]-a.y)<.12){a.exitChair=-1;a.sat9=a.chair;arrive(a);return true}
   if(!clear(a,p,f,.47)&&((a.hold9=(a.hold9||0)+STEP)<14||sideTaken(a,p,f))){a.exitChair=a.chair;a.frozen=a.blocked=0;a.rising9=1;a.plan9=p;leaving.add(a);return true}
   a.hold9=0;a.rising9=0;leaving.delete(a);begin(a,p,f,'out');bare(a.seat9,true);step(a.seat9);return true}
  if(!(j>=0))return false
  const p=plan(f,a.goal);if(!p)return false
  const d=hypot(p.at[0]-a.x,p.at[1]-a.y);let who=f.seat9.user.get(j);if(who&&(who.f!==f||who.chair!==j||!who.seat9&&hypot(who.x-p.q0[0],who.y-p.q0[1])>1)){f.seat9.user.delete(j);who=null}
  if(who&&who!==a&&d<2.1&&d>.9){a.frozen=a.blocked=0;if((a.hold9=(a.hold9||0)+STEP)>12){a.hold9=0;retry(a)}return true} // 앞사람이 다 일어나 나갈 때까지 조금 떨어져 기다림
  if(d<.03&&(!who||who===a)){if(clear(a,p,f)){a.hold9=0;begin(a,p,f,'in');step(a.seat9);return true}
   a.hold9=(a.hold9||0)+STEP;a.frozen=0;face(a,p.at[2]);if(a.hold9>9){a.hold9=0;retry(a)}return true}
  return false}
 // 앉아 있는 사람의 의자 번호를 다른 부품이 지웠으면 되돌림(일어나는 대본을 거쳐야 의자를 떠남). 멀리 옮겨졌으면 앉은 표시를 지움
 // 벤치에 앉은 사람의 발 앞(의자 가운데에서 0.38 m)에 점 하나를 둠: 지나거나 기다리는 사람이 무릎에 붙어 서지 않게(광수 12/27 7층 벤치). 앞이 1 m 넘게 트인 벤치만
 const toes=new Map(),footOff=a=>{const k=toes.get(a);if(k){k.f.nav.remove(k);toes.delete(a)}}
 function feet(){
  for(const [a,k] of toes)if(!(a.sat9>=0)||a.seat9||a.goal||a.f!==k.f||a.rising9||a.state!=='sit')footOff(a)
  for(const a of active){if(!(a.sat9>=0)||a.seat9||a.goal||toes.has(a)||a.state!=='sit'||!a.f)continue
   const f=a.f,c=f.src.chairs[a.sat9];if(!c||!c[8]||c[6]||c[7]>=.6&&!f.p.toe9)continue
   if(c.toe9===undefined){c.toe9=[.75,1.05,1.35].every(v=>{const q=world(c,0,v);return f.nav.free(q[0],q[1],.25)})?world(c,0,.38):null}
   if(!c.toe9||f.nav.near(c.toe9[0],c.toe9[1],a,.56))continue
   const k=ghost(a,...c.toe9);k.f=f;toes.set(a,k)}
 }
 const keep=()=>{for(const a of active)if(a.sat9>=0&&a.f&&!a.seat9){if(off(a)){a.sat9=-1;continue}const c=a.f.src.chairs[a.sat9];if(!c||hypot(c[0]-a.x,c[1]-a.y)>1.1||a.goal&&!a.rising9&&hypot(c[0]-a.x,c[1]-a.y)>.3&&hypot(a.x-a.px,a.y-a.py)>.004/* 대본 없이 걷기 시작했으면 앉은 몸이 아님 */)a.sat9=-1;else if(a.chair<0)a.chair=a.sat9}}
 // 걷는 계산이 갈 곳: 의자가 아니라 의자 앞 첫 자리
 const target=a=>{const p=a.goal&&a.goal[3]>=0&&!off(a)&&plan(a.f,a.goal);return p&&!(a.chair>=0)?p.at:null}
 function frame(t){clk=t;for(const s of [...live])if(s.a.f!==s.f||s.a.owned38||s.a.ride6)drop(s.a);for(const a of active)if(a.hand10){const r=a.hand10.sample(t);if(r.k>.002)a.reach6=r;else{if(a.reach6===r)a.reach6=null;if(!a.seat9)a.hand10=null}}}
 // 그릴 의자 자세 [u,v,각]
 const chair=(f,j,alpha=api.alpha)=>{const s=f.seat9.pose.get(j);return s?mix(s.prev,s.pose,alpha):home(f,j)}
 function drop(a){const s=a.seat9;if(s){bare(s,false);live.delete(s);s.f.seat9.user.delete(s.p.j);s.f.seat9.pose.delete(s.p.j);a.seat9=null}a.sat9=-1;a.hand10=null;a.rising9=0;leaving.delete(a)}
 // 앉은 채 더 있기: 나갈 길에 앉아 있는 사람이 비킬 때까지(길어도 40초 더)
 const stay=a=>{if(!(a.sat9>=0)||a.seat9||a.chair!==a.sat9||!/^(sit|eat|consult)$/.test(a.state)||a.showEnd)return false;const f=a.f,q=f.seat9.q.find(q=>q[3]===a.chair&&hypot(q[0]-a.x,q[1]-a.y)<.12),p=q&&plan(f,q);if(!p||clear(a,p,f,.47)){a.stay9=0;return false}return (a.stay9=(a.stay9||0)+1)<(p.soft||p.side.length?600:40)}
 const api={alpha:1,keep,feet,off,stay,tick,plan,target,frame,chair,stat,live,drop,seat(a){if(a.chair>=0&&a.f&&!off(a)&&plan(a.f,[a.x,a.y,a.a,a.chair])){a.f.seat9.user.set(a.chair,a);a.sat9=a.chair}}}
 for(const f of Object.values(frames))f.nine9=api
 return api
}
if(typeof module!=='undefined')module.exports={planner9,createSeats9}

// 움직이는 의자 그리기: 층 그림에 통째로 구워진 의자만 떼어 사람 장면으로 옮김. 모양·색·재질·자리는 그대로이고, 앉고 일어날 때(seats9.js)만 자리를 고침.
// 떼어 낸 뒤에는 층 배경을 다시 그릴 일이 없음(의자는 사람과 함께 그림). 그리기 횟수 = 의자가 들어 있던 재질 수(1~3).
// 층 그림은 보이는 덩어리의 세모 번호·낱개 목록만 그때그때 담아 그리므로(층마다 다름), 배경을 그리기 바로 전에 새로 담긴 의자를 거둬 옴.
function chairView9(T,root,f,seats,{ground=0,scene,redraw=()=>{},skip=null}={}){
 const {sin,cos,abs,floor,min,max,round}=Math,C=f.src.chairs,ids=[],grid=new Map(),v=new T.Vector3(),M=new T.Matrix4(),group=new T.Group(),stats={calls:0,triangles:0,chairs:0,scans:0,ms:0};group.name='움직이는 의자'
 const used=f.p.sit9||{};for(const j in used)if(used[j]&&used[j]!==1&&used[j].k&&!skip?.has(+j))ids.push(+j)
 if(!ids.length)return null
 for(const j of ids){const c=C[j];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(floor(c[0])+a)*4096+floor(c[1])+b;let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(j)}}
 const box=C.map(c=>[c[0],c[1],cos(c[2]),sin(c[2]),(c[4]??.43)/2+.035,(c[5]??.44)/2+.045,(c[7]??.85)+.12])
 const of=(x,y,z)=>{const L=grid.get(floor(x)*4096+floor(z));if(!L||y<-.01||y>1.25)return -1;for(const j of L){const b=box[j],p=x-b[0],q=z-b[1],u=b[2]*p-b[3]*q,w=b[3]*p+b[2]*q;if(abs(u)<b[4]&&abs(w)<b[5]&&y<b[6]&&!(w>.02&&y>.70&&b[6]<1.1))return j}return -1}
 // 벌어진 다리 끝까지 드는 넉넉한 네모(가장 가까운 의자). 이어진 조각이 통째로 이 안에 있고 가운데가 of 안일 때만 의자로 봄 → 식탁 받침은 안 딸려 옴
 const wide=(x,y,z)=>{if(y<-.02||y>1.3)return -1;const L=grid.get(floor(x)*4096+floor(z));if(!L)return -1;let e=.15,r=-1;for(const j of L){const b=box[j],p=x-b[0],q=z-b[1],k=max(abs(b[2]*p-b[3]*q)-b[4]+.035,abs(b[3]*p+b[2]*q)-b[5]+.045);if(k<e&&y<b[6]){e=k;r=j}}return r}
 const E=new Map(),tops=new Map(),was=new Map();let next=0,changed=false
 const shown=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 // 한 그림 덩어리에서 의자에 드는 점을 한 번만 찾음
 function first(o){const g=o.geometry,p=g.attributes.position,W=o.matrixWorld,e=W.elements,q={o,g,p,mesh:null,ver:-1,tris:new Map(),span:new Map(),zero:false};E.set(o,q)
  if(o.isInstancedMesh){q.inst=true;q.kept=new Map();g.boundingBox||g.computeBoundingBox();return q}
  if(o.isSkinnedMesh||abs(e[1])+abs(e[4])+abs(e[6])+abs(e[9])>1e-4)return q
  const n=p.count,own=new Int16Array(n).fill(-1);let any=false
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(W);const j=wide(v.x,v.y-ground,v.z);if(j>=0){own[i]=j;any=true}}
  if(any){q.own=own;q.at=[e[12],e[14]];q.sy=e[5];q.ty=e[13];q.wait=new Set(ids.filter(j=>own.includes(j)))}return q}
 // 번호 목록에 담긴 의자를 거둠. 거둔 의자의 점은 원래 그림에서 한 점으로 모아 안 보이게 함
 function harvest(q){const {o,p,own}=q,g=o.geometry,I=g.index,m=I?I.count:p.count,D=g.drawRange,end=min(m,D.start+(D.count===Infinity?m:D.count)),groups=Array.isArray(o.material)?g.groups:[{start:0,count:m,materialIndex:-1}],got=new Map(),cand=[]
  for(const G of groups)for(let k=max(G.start,D.start),K=min(end,G.start+G.count);k+2<K;k+=3){const a=I?I.array[k]:k;if(own[a]<0&&own[I?I.array[k+1]:k+1]<0&&own[I?I.array[k+2]:k+2]<0)continue;const b=I?I.array[k+1]:k+1,c=I?I.array[k+2]:k+2;if(a===b&&b===c)continue;cand.push(a,b,c,G.materialIndex)}
  const key=new Map(),up=[],bad=[],B6=[],id=i=>{const k=round(p.getX(i)*5e3)+','+round(p.getY(i)*5e3)+','+round(p.getZ(i)*5e3);let n=key.get(k);if(n===undefined){key.set(k,n=up.length);up.push(n);const x=p.getX(i)+q.at[0],y=p.getY(i)*q.sy+q.ty-ground,z=p.getZ(i)+q.at[1];bad.push(own[i]);B6.push([x,y,z,x,y,z])}return n},root9=n=>{while(up[n]!==n)n=up[n]=up[up[n]];return n}
  const join=(a,b)=>{a=root9(a);b=root9(b);if(a===b)return;up[b]=a;if(bad[a]!==bad[b])bad[a]=-1;const A=B6[a],C=B6[b];for(let t=0;t<3;t++){A[t]=min(A[t],C[t]);A[t+3]=max(A[t+3],C[t+3])}}
  for(let i=0;i<cand.length;i+=4){const a=id(cand[i]);join(a,id(cand[i+1]));join(a,id(cand[i+2]))}
  const fine=new Map();for(let i=0;i<cand.length;i+=4){const n=root9(id(cand[i]));let j=fine.get(n);if(j===undefined){const b=B6[n];j=bad[n];if(j>=0&&(b[4]<.016||of((b[0]+b[3])/2,min(.69,(b[1]+b[4])/2),(b[2]+b[5])/2)!==j))j=-1;fine.set(n,j)}if(j<0||q.tris.has(j))continue
   let L=got.get(j);if(!L)got.set(j,L=new Map());let P=L.get(cand[i+3]);if(!P)L.set(cand[i+3],P=[]);P.push(cand[i],cand[i+1],cand[i+2])}
  if(!got.size)return false
  q.src??={P:p.clone?new Float32Array(p.count*3):null};const S=q.src.P,done=new Set()
  for(const [j,L] of got){q.tris.set(j,L);q.wait.delete(j);for(const P of L.values())for(const i of P)if(!done.has(i)){done.add(i);S[i*3]=p.getX(i);S[i*3+1]=p.getY(i);S[i*3+2]=p.getZ(i)}}
  for(const i of done)p.setXYZ(i,C[own[i]][0]-q.at[0],S[i*3+1],C[own[i]][1]-q.at[1])
  // 같은 높이의 세모가 납작하게 남지 않게 한 점으로
  for(const i of done)p.setY(i,-50);const u=p.isInterleavedBufferAttribute?p.data:p;if(u.updateRange)u.updateRange.count=-1;u.needsUpdate=true;q.hidden=(q.hidden||[]).concat([...done]);build(q);return true}
 // 거둔 뒤에 담긴 같은 의자의 세모(보는 쪽이 바뀌어 새로 그리는 뒷면): 점 몇 개는 이미 50 m 밑이라 길게 늘어나 아래층 유리로 초록·검은 기둥처럼 보였음(8층, 12/29) → 마저 거둠
 function late(q){const {o,p,own}=q,g=o.geometry,I=g.index;if(!I)return false
  if(!q.dead){q.dead=new Uint8Array(p.count);q.have=new Set();for(const i of q.hidden)q.dead[i]=1;for(const L of q.tris.values())for(const P of L.values())for(let k=0;k<P.length;k+=3)q.have.add(P[k]*p.count+P[k+1])}
  const D=g.drawRange,A=I.array,end=min(I.count,D.start+(D.count===Infinity?I.count:D.count)),S=q.src.P,dead=q.dead,add=[]
  for(let k=D.start;k+2<end;k+=3){const a=A[k],b=A[k+1],c=A[k+2];if(!dead[a]&&!dead[b]&&!dead[c]||a===b&&b===c||q.have.has(a*p.count+b))continue;const j=own[a];if(j<0||own[b]!==j||own[c]!==j||!q.tris.has(j))continue
   q.have.add(a*p.count+b);let mi=-1;if(Array.isArray(o.material))for(const G of g.groups)if(k>=G.start&&k<G.start+G.count)mi=G.materialIndex
   const L=q.tris.get(j);let P=L.get(mi);if(!P)L.set(mi,P=[]);P.push(a,b,c);add.push(a,b,c)}
  if(!add.length)return false
  for(const i of add)if(!dead[i]){dead[i]=1;q.hidden.push(i);S[i*3]=p.getX(i);S[i*3+1]=p.getY(i);S[i*3+2]=p.getZ(i);p.setXYZ(i,C[own[i]][0]-q.at[0],-50,C[own[i]][1]-q.at[1])}
  const u=p.isInterleavedBufferAttribute?p.data:p;if(u.updateRange)u.updateRange.count=-1;u.needsUpdate=true;build(q);for(const j of f.seat9.pose.keys())if(q.tris.has(j))move(j,seats.chair(f,j));return true}
 function build(q){const {o,g}=q,mats=new Set();for(const L of q.tris.values())for(const k of L.keys())mats.add(k);q.parts?.forEach(m=>{group.remove(m.mesh);m.mesh.geometry.dispose()});q.parts=[]
  for(const mi of mats){const map=new Map(),order=[],own=[],idx=[],span=new Map();for(const [j,L] of q.tris){const P=L.get(mi);if(!P)continue;const a=order.length;for(const i of P){let n=map.get(i);if(n===undefined){map.set(i,n=order.length);order.push(i)}idx.push(n)}span.set(j,[a,order.length])}
   const ng=new T.BufferGeometry(),S=q.src.P;for(const [name,a] of Object.entries(g.attributes)){const s=a.itemSize,A=a.isInterleavedBufferAttribute?a.data.array:a.array,st=a.isInterleavedBufferAttribute?a.data.stride:s,o0=a.isInterleavedBufferAttribute?a.offset:0
     if(name==='position'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{P[k*3]=S[i*3];P[k*3+1]=S[i*3+1];P[k*3+2]=S[i*3+2]});ng.setAttribute(name,new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));continue}
     if(name==='normal'){const P=new Float32Array(order.length*3);order.forEach((i,k)=>{v.set(a.getX(i),a.getY(i),a.getZ(i));const l=v.length()>1.5?v.length():1;P[k*3]=v.x/l;P[k*3+1]=v.y/l;P[k*3+2]=v.z/l});ng.setAttribute(name,new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));continue}
     const B=new A.constructor(order.length*s);order.forEach((i,k)=>{for(let t=0;t<s;t++)B[k*s+t]=A[i*st+o0+t]});ng.setAttribute(name,new T.BufferAttribute(B,s,a.normalized))}
   ng.setIndex(order.length>65535?new T.BufferAttribute(new Uint32Array(idx),1):new T.BufferAttribute(new Uint16Array(idx),1))
   const mesh=new T.Mesh(ng,mi<0?o.material:o.material[mi]);mesh.name='의자 '+o.name;mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld);mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;if(Object.prototype.hasOwnProperty.call(o,'onBeforeRender'))mesh.onBeforeRender=o.onBeforeRender;group.add(mesh)
   q.parts.push({mesh,span,P:ng.attributes.position.array.slice(),N:ng.attributes.normal?.array.slice()})
   for(const [j,[a,b]] of span){let t=0;const e=o.matrixWorld.elements,A=ng.attributes.position.array;for(let k=a;k<b;k++)t=max(t,A[k*3+1]*e[5]+e[13]-ground);if(t>.4&&t<1.2){tops.set(j,max(tops.get(j)||0,t));C[j][7]=tops.get(j)}}}
  stats.chairs=max(stats.chairs,q.tris.size);was.clear();changed=true}
 // 낱개 목록: 목록이 새로 담길 때마다 의자에 드는 낱개를 안 보이게 하고, 처음 본 것은 거둠
 function pick(q){const {o,g}=q,B=g.boundingBox,W=o.matrixWorld;let hit=false,fresh=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const e=M.elements;if(!e[0]&&!e[5]&&!e[10]&&!e[1]&&!e[2])continue;M.premultiply(W);const cx=e[12],cy=e[13]-ground,cz=e[14];if(cy<-.3||cy>1.4||!grid.has(floor(cx)*4096+floor(cz)))continue
    let j=-2;for(let k=0;k<8&&j!==-1;k++){v.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(M);const n=wide(v.x,v.y-ground,v.z);j=j===-2||j===n?n:-1}if(j<0||of(e[12],min(.69,max(0,cy)),e[14])!==j||v.set(0,B.max.y,0).applyMatrix4(M).y-ground<.016)continue
    const key=j+':'+[e[12],e[13],e[14],e[0],e[5],e[10]].map(x=>round(x*2e3)).join();if(!q.kept.has(key)){const a={};for(const [n,A] of Object.entries(g.attributes))if(A.isInstancedBufferAttribute)a[n]=Array.from({length:A.itemSize},(_,t)=>A.array[i*A.itemSize+t]);const c=o.instanceColor?[0,1,2].map(t=>o.instanceColor.array[i*3+t]):null;q.kept.set(key,{i,j,m:M.clone(),a,c});fresh=true}
    o.instanceMatrix.array.fill(0,i*16,i*16+15);hit=true}
  if(hit){const r=o.instanceMatrix.updateRange;if(r)r.count=-1;o.instanceMatrix.needsUpdate=true}
  if(fresh){q.parts?.forEach(m=>{group.remove(m.mesh);m.mesh.dispose()});const L=[...q.kept.values()],G=new T.BufferGeometry();G.setIndex(g.index);for(const n of g.groups)G.addGroup(n.start,n.count,n.materialIndex);G.setDrawRange(g.drawRange.start,g.drawRange.count)
   for(const [n,a] of Object.entries(g.attributes)){if(!a.isInstancedBufferAttribute){G.setAttribute(n,a);continue}const s=a.itemSize,A=new a.array.constructor(L.length*s);L.forEach((k,i)=>A.set(k.a[n],i*s));G.setAttribute(n,new T.InstancedBufferAttribute(A,s,a.normalized))}
   const mesh=new T.InstancedMesh(G,o.material,L.length);mesh.name='의자 '+o.name;mesh.frustumCulled=false;mesh.renderOrder=o.renderOrder;L.forEach((k,i)=>{mesh.setMatrixAt(i,k.m);if(k.c)mesh.setColorAt(i,new T.Color(...k.c))});group.add(mesh);q.parts=[{mesh,inst:L}];was.clear();changed=true}}
 // 배경을 그리기 바로 전: 새로 담긴 것만 봄
 function scan(){const t=performance.now();root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;let q=E.get(o)
   if(!q){if(!shown(o))return;q=first(o)}const G=o.geometry;if(q.g!==G&&(q.inst||G.attributes.position!==q.p))return
   if(q.inst){const n=o.instanceMatrix.version+o.count*1e7;if(n===q.ver||!shown(o))return;pick(q);q.ver=o.instanceMatrix.version+o.count*1e7;return}
   if(!q.own||!q.wait.size&&!(q.hidden&&(q.calm||0)<60))return;const n=(G.index?.version||0)+(G.drawRange.count===Infinity?0:G.drawRange.count)*1e5+G.id*1e13;if(n===q.ver||!shown(o))return;q.ver=n;if(q.wait.size&&harvest(q))q.dead=null;if(q.hidden)q.calm=late(q)?0:(q.calm||0)+1})
  stats.scans++;stats.ms=max(stats.ms,performance.now()-t)}
 const mine=function(...a){mine.prev?.apply(this,a);try{scan()}catch(e){console.warn('[사람] 의자 떼기',e)}};mine.prev=root.onBeforeRender;root.onBeforeRender=mine
 scene.add(group);redraw()
 function move(j,p){const c=C[j],k=cos(c[2]),s=sin(c[2]),dx=k*p[0]+s*p[1],dz=-s*p[0]+k*p[1],a=cos(p[2]),b=sin(p[2])
  for(const q of E.values())for(const r of q.parts||[]){
   if(r.inst){r.inst.forEach((h,n)=>{if(h.j!==j)return;M.makeTranslation(c[0]+dx,0,c[1]+dz).multiply(new T.Matrix4().makeRotationY(p[2])).multiply(new T.Matrix4().makeTranslation(-c[0],0,-c[1])).multiply(h.m);r.mesh.setMatrixAt(n,M);r.mesh.instanceMatrix.needsUpdate=true});continue}
   const w=r.span.get(j);if(!w)continue;const A=r.mesh.geometry.attributes.position,N=r.mesh.geometry.attributes.normal,X=c[0]-q.at[0],Z=c[1]-q.at[1]
   for(let i=w[0]*3;i<w[1]*3;i+=3){const x=r.P[i]-X,z=r.P[i+2]-Z;A.array[i]=X+dx+a*x+b*z;A.array[i+2]=Z+dz-b*x+a*z;if(N&&(p[2]||r.turned)){const u=r.N[i],l=r.N[i+2];N.array[i]=a*u+b*l;N.array[i+2]=a*l-b*u}}
   if(p[2])r.turned=true;for(const B of N&&r.turned?[A,N]:[A]){r.lo=min(r.lo??1e9,w[0]*3);r.hi=max(r.hi??0,w[1]*3);B.updateRange.offset=r.lo;B.updateRange.count=r.hi-r.lo;B.needsUpdate=true}}}
 return {group,stats,tops,E,scan,get ready(){return stats.scans>0},update(){
   stats.calls=stats.triangles=0;for(const q of E.values())for(const r of q.parts||[]){r.lo=r.hi=undefined;const s=r.mesh.visible=shown(q.o);if(s){stats.calls++;const g=r.mesh.geometry;stats.triangles+=(r.inst?min(g.index?.count??1e9,g.drawRange.count)/3*r.inst.length:g.index.count/3)}}
   for(const [j] of f.seat9.pose)if(!was.has(j))was.set(j,'')
   for(const [j,key] of was){const p=seats.chair(f,j),k=p[0].toFixed(4)+p[1].toFixed(4)+p[2].toFixed(4);if(k===key){if(!f.seat9.pose.has(j))was.delete(j);continue}was.set(j,k);move(j,p)}},
  dispose(){if(root.onBeforeRender===mine)root.onBeforeRender=mine.prev;else for(let h=root.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}
   for(const q of E.values()){if(q.hidden){const S=q.src.P,p=q.p;for(const i of q.hidden)p.setXYZ(i,S[i*3],S[i*3+1],S[i*3+2]);(p.isInterleavedBufferAttribute?p.data:p).needsUpdate=true}
    if(q.inst&&q.kept.size)for(const h of q.kept.values()){const inv=new T.Matrix4().copy(q.o.matrixWorld).invert().multiply(h.m);const e=q.o.instanceMatrix.array;for(let t=-1;t<q.o.count;t++){const i=t<0?h.i:t;if(e[i*16+15]&&!e[i*16]&&!e[i*16+5]&&!e[i*16+10]&&!e[i*16+1]&&!e[i*16+2]&&!e[i*16+12]&&!e[i*16+13]&&!e[i*16+14]){q.o.setMatrixAt(i,inv);break}}q.o.instanceMatrix.needsUpdate=true}
    for(const r of q.parts||[]){if(!r.inst)r.mesh.geometry.dispose();else r.mesh.dispose()}}
   E.clear();scene.remove(group)}}
}
if(typeof module!=='undefined')module.exports={chairView9}

// 가족 일곱(주소에 &family=1 일 때만): 아빠·엄마·아이 넷·아기가 한 층에 한 번. 어른은 보통 손님처럼 길을 찾고, 아이는 어른 옆(좁으면 뒤)을 따라 걸음.
// 유모차는 유모차 가운데가 앞장서 길을 찾고 어른이 손잡이 뒤에 매달려 따라감(지하 마트 카트와 같은 셈법) → 벽·매대·남과 겹치는 걸음은 안 디딤.
// 일행으로 매장을 도는 것은 아직 아님: 걷고, 잠깐 서고, 다시 걸음.
const FAMILY6={guest_21:1.10,guest_22:1.20,guest_23:1.39,guest_24:1.39,guest_26:1.609,guest_27:1.736} // 키(m). lab/people/손님모형 치수표와 같음
function createFamily6(f,S){
 const nav=f.nav,{sin,cos,atan2,hypot,PI,min,max,abs}=Math,arcOf=x=>atan2(sin(x),cos(x)),groups=[],api={groups,stat:{wait:0,again:0,pivot:0}}
 // 층마다 번갈아: 유모차를 미는 아빠 / 아기띠를 한 아빠
 const N=parseInt(f.key)||0,plans=N%2||f.key==='B1'?[{lead:'guest_27',belt:true,hand:'guest_22',more:['guest_23'],speed:.80},{lead:'guest_26',hand:'guest_21',more:['guest_24'],speed:.72}]
  :[{lead:'guest_27',pram:true,more:['guest_22','guest_23'],speed:.76},{lead:'guest_26',hand:'guest_21',more:['guest_24'],speed:.72}]
 const ok=(x,z,r=.27)=>nav.free(x,z,r)&&nav.ids[nav.grid(x,z)]>=0
 function person(id,x,z,yaw){const a=S.make(f,'guest',[x,z,yaw,-1]),old=a.stature;a.work6=id;a.stature=FAMILY6[id]/1.70;a.stride*=Math.pow(a.stature/old,-.42);a.carry6=null;a.hasBag=false;a.face6=null;a.lane6=.12;return a}
 // 유모차가 다닐 넓은 길: 폭 1.5 m 넘는 칸끼리 이어진 가장 큰 덩어리
 let broad=null
 function wideCells(){if(broad)return broad;const id=new Int32Array(nav.N).fill(-1),ok=Uint8Array.from({length:nav.N},(_,i)=>nav.free(nav.X[i],nav.Y[i],.76)?1:0);let best=-1,top=0
  for(let s=0;s<nav.N;s++){if(!ok[s]||id[s]>=0)continue;const q=[s];id[s]=s;for(let h=0;h<q.length;h++){const u=q[h];for(let i=u*8,e=i+nav.deg[u];i<e;i++){const v=nav.links[i];if(ok[v]&&id[v]<0){id[v]=s;q.push(v)}}}if(q.length>top){top=q.length;best=s}}
  return broad=(x,z)=>{const c=nav.ids[nav.grid(x,z)];return c>=0&&id[c]===best}}
 globalThis.Audit37?.families(f,plans)
 for(const p of plans){
  const kids=[p.hand,...p.more].filter(Boolean);let at=null
  for(let n=0;n<4000&&!at;n++){const i=~~(S.random()*nav.N),x=nav.X[i],z=nav.Y[i],yaw=S.random()*2*PI,spot=[[x,z]];if(!nav.free(x,z,p.pram?.86:.6)||p.pram&&!wideCells()(x,z)||f.gates.some(g=>hypot(g.x-x,g.z-z)<3))continue
   kids.forEach((k,j)=>{const s=j%2?-1:1;spot.push([x+cos(yaw)*s*.6,z-sin(yaw)*s*.6])});if(p.pram)spot.push([x+sin(yaw)*.82,z+cos(yaw)*.82],[x+sin(yaw)*1.2,z+cos(yaw)*1.2])
   if((!globalThis.People40||People40.start(f,i))&&spot.every(q=>!nav.inWC38?.(...q,.30)&&!nav.privyAt(...q)&&ok(...q,.30)&&nav.line(x,z,...q,.27)&&!nav.near(...q,null,.62)&&!(f.p.keep6||[]).some(([X,Z])=>hypot(q[0]-X,q[1]-Z)<1.5)))at=[x,z,yaw]}
  if(!at)continue // 자리가 없으면 그 무리는 안 나옴
  const [x,z,yaw]=at,g={visit36:0,plan:p,kids:[],trail:[],side:1,wide:true,hold:0,rest:0,room:0},a=g.lead=person(p.lead,x,z,yaw);a.fam6=g;a.speed=p.speed
  kids.forEach((id,j)=>{const s=j%2?-1:1,b=person(id,x+cos(yaw)*s*.6,z-sin(yaw)*s*.6,yaw);b.fam6=g;b.kid6=true;b.jam9=0;b.slot9=[0,0,0,-1];b.speed=p.speed+.35;b.state='famKid';b.due=Infinity;g.kids.push(b)})
  g.trail.push([x,z]);if(p.pram)harness(a,yaw)
  g.next38=()=>next(g);groups.push(g);next(g)}
 // ───── 어른: 갈 곳 고르기. 둘째 무리는 첫째 무리가 가는 곳 가까이로
 function next(g){const a=g.lead,o=groups[0]!==g&&groups[0]?.lead.slot,target36=globalThis.Audit36?.familySpot?.(f,g,wideCells)||[],W=target36.length&&(g.priority37||!(g.visit36++%3))?target36:f.p.walk;S.release(a)
  let best=null,sc=1e9;for(const v of W){if(v.owner||globalThis.People40&&!People40.same(f,a,v[0],v[1])||g.last===v&&!g.bay38)continue;const d=hypot(v[0]-a.x,v[1]-a.y);if(d<((globalThis.Audit36?.drill||g.bay38)&&g.priority37 ? .28 : 3)||g.plan.pram&&!wideCells()(v[0],v[1]))continue;const s=(o?hypot(v[0]-o[0],v[1]-o[1])*1.5:d*.6)+S.random()*(o?5:22);if(s<sc){sc=s;best=v}}
  if(!best){S.stop(a,'famRest',10,2+S.random());return}g.last=best;S.book(a,best);S.go(a,'famWalk',best,10)}
 api.arrive=a=>{globalThis.Audit36?.atFamily?.(a,f,S,harness,wideCells);S.stop(a,'famRest',10,5+8*S.random())}
 api.finished=a=>{if(a.fam6?.bay38&&a.fam6.plan.rent37&&a.fam6.priority37)globalThis.Audit37.loan(a,a.fam6,S,harness,wideCells);next(a.fam6)}
 api.retry=a=>{api.stat.again++;next(a.fam6)}
 // 아이가 많이 떨어지면 어른이 기다림(길어도 20초)
 api.wait=a=>{const g=a.fam6;if(recover42&&!a.pram6&&nav.ids[nav.grid(a.x,a.y)]<0&&a.state==='famWalk'&&
    (g.path42?.length||g.depart42||nav.nearest(a.x,a.y,1.25)<0)&&!(S.time<g.retry42))return true
  if(!g.mouth42)globalThis.People40?.familyTurn(a,g,S);let far=0;for(const b of g.kids)far=max(far,hypot(b.x-a.x,b.y-a.y));if(g.hold){if(far>1.6&&S.time<g.hold)return true;g.hold=0;g.room=S.time+6}else if(far>2.8&&S.time>g.room){g.hold=S.time+20;api.stat.wait++;return true}return false}
 // ───── 유모차. 길은 넓은 데를 고름(좁은 데는 비싸게)
 let wideRoute=null
 function routeWide(){if(wideRoute)return wideRoute;const cost=new Uint8Array(nav.N),cache=new Map(),buckets=Array.from({length:32},()=>[]);for(let i=0;i<nav.N;i++){const x=nav.X[i],z=nav.Y[i];cost[i]=nav.free(x,z,.95)?0:nav.free(x,z,.75)?3:nav.free(x,z,.6)?9:nav.free(x,z,.45)?18:28}
  return wideRoute=routing({...nav,cost,cache,free:(x,y,r,c)=>nav.free(x,y,max(r,.29),c),line:(x,z,y,w,r,id)=>nav.line(x,z,y,w,max(r||0,.29),id),flow(node){let q=cache.get(node);if(q)return q;q=distanceMap(nav.N,nav.links,nav.deg,cost,nav.X,nav.Y,buckets,node,nav.privy);if(cache.size>=24)cache.delete(cache.keys().next().value);cache.set(node,q);return q}})}
 function harness(a,yaw){const L=.39*a.stature+.421,k=a.pram6={L,yaw,bad:0},h=k.head={ghost:1,role:'ghost',master:a,tray:false,seed:a.seed,side:1,stride:1,id:a.id,state:'pram',bin:-1,park:null,born:-1,chair:-1,exitChair:-1,speed:a.speed,x:a.x+sin(yaw)*L,y:a.y+cos(yaw)*L,a:yaw,frozen:0,blocked:0,tryAt:0,best:Infinity,via:null,field:null,lane6:0};h.px=h.x;h.py=h.y;a.master=h;nav.insert(h)
  const rect=(x,z,w)=>{const s=sin(w),c=cos(w);for(const u of [-.2,0,.2])if(!nav.free(x+s*u,z+c*u,.272))return false;for(const u of [-.475,.475])for(const v of [-.26,.26])if(!nav.free(x+s*u+c*v,z+c*u-s*v,.02))return false;return true}
  // 남과 0.52 m 안으로 더 가까워지는 자리는 안 됨
  const hit=(x,z,px,pz,r)=>{const h0=nav.bin(x,z);for(let q=h0-90;q<=h0+90;q+=90)for(let j=q-1;j<=q+1;j++){const B=nav.bins[j];if(B)for(const o of B){if(o===a||o===h||o.master===a)continue;const d=hypot(o.x-x,o.y-z);if(d<r&&d<hypot(o.x-px,o.y-pz)+1e-6)return true}}return false}
  const crowd=(x,z,w,bx,bz)=>hit(x,z,h.x,h.y,.53)||hit(x+sin(w)*.3,z+cos(w)*.3,h.x+sin(k.yaw)*.3,h.y+cos(k.yaw)*.3,.53)||hit(bx,bz,a.x,a.y,.53)
  const set=(x,z,w,bx,bz)=>{h.x=x;h.y=z;h.a=w;nav.insert(h);k.yaw=w;a.x=bx;a.y=bz;a.a=w;nav.insert(a)}
  k.was=yaw;k.ry=yaw;k.still=()=>{h.px=h.x;h.py=h.y;h.stamp=a.stamp}
  a.route7={move(){
   if(h.goal!==a.goal){h.goal=a.goal;h.best=Infinity;h.via=h.field=null;h.blocked=h.frozen=h.tryAt=0}
   const ox=h.x,oz=h.y,fz=h.frozen;h.px=ox;h.py=oz;h.stamp=a.stamp;h.speed=a.speed
   const stay=()=>{h.x=ox;h.y=oz;h.a=k.yaw;nav.insert(h);h.frozen=fz+.125;a.frozen=h.frozen;a.blocked=h.blocked;return false}
   if(globalThis.People40?.backOut(a,S.time,k,rect,crowd,set))return false
   let there;try{there=routeWide().move(h)}catch(e){return stay()}
   const dx=h.x-ox,dz=h.y-oz;if(hypot(dx,dz)<1e-9){h.a=k.yaw;a.frozen=h.frozen;a.blocked=h.blocked;return there}
   const x=h.x,z=h.y,turn=arcOf(atan2(dx,dz)-k.yaw);h.x=ox;h.y=oz
   if(abs(turn)>1.2){ // 돌아설 때: 어른이 거의 제자리에서 유모차를 돌림
    api.stat.pivot++;for(const s of [Math.sign(turn),-Math.sign(turn)]){if(k.spin&&k.spin!==s&&S.time<k.until)continue;for(const w of [.15,.10])for(const back of [0,.05,.1]){const y=arcOf(k.yaw+s*w),bx=a.x-sin(k.yaw)*back,bz=a.y-cos(k.yaw)*back,X=bx+sin(y)*L,Z=bz+cos(y)*L;if(back&&!nav.free(bx,bz,.262)||!nav.free(X,Z,.285)||!rect(X,Z,y)||crowd(X,Z,y,bx,bz))continue;k.spin=s;k.until=S.time+4;set(X,Z,y,bx,bz);h.frozen=a.frozen=0;h.blocked=max(0,h.blocked-.125);a.blocked=(k.turns=(k.turns||0)+1)>30?(k.turns=0,9):h.blocked/* 돌기만 하면 다른 데로 */;return false}}
    return stay()}
   const base=atan2(x-a.x,z-a.y);for(const u of [0,.05,-.05,.1,-.1,.16,-.16,.24,-.24]){const y=arcOf(base+u);if(abs(arcOf(y-k.yaw))>.30)continue;const bx=x-sin(y)*L,bz=z-cos(y)*L;if(hypot(bx-a.x,bz-a.y)>.16||!nav.free(bx,bz,.262)||!nav.free((bx+a.x)/2,(bz+a.y)/2,.258)||!rect(x,z,y)||crowd(x,z,y,bx,bz))continue;set(x,z,y,bx,bz);h.frozen=a.frozen=0;a.blocked=h.blocked;k.turns=max(0,(k.turns||0)-.5);return there}
   return stay()}}}
 api.draw=(a,u)=>{const k=a.pram6;if(k)k.ry=k.was+arcOf(k.yaw-k.was)*u} // 그려지는 유모차 방향
 const recover42=globalThis.People40?.on42??!/(?:^|[?&])people(?:40|42)=0(?:&|$)/.test(globalThis.location?.search||'')
 // An old route can end just beyond the grid around a curved wall.
 // Search short physical steps back to a public cell; never substitute
 // a nearest cell on the other side of a wall for the person's position.
 function rejoin42(g,a){
  if(a.pram6||!['famWalk','famRest'].includes(a.state)||a.ride6||a.stamp===g.joinStamp42||
     a.px!==a.x||a.py!==a.y||nav.ids[nav.grid(a.x,a.y)]>=0||S.time<g.retry42)return
  if(!g.path42?.length){
   if(!g.depart42&&!g.mouth42&&nav.nearest(a.x,a.y,1.25)>=0)return
   const queue=[{u:0,v:0,x:a.x,z:a.y}],seen=new Set([0])
   for(let i=0;i<queue.length&&i<900;i++){
    const p=queue[i],j=nav.ids[nav.grid(p.x,p.z)]
    if(j>=0&&nav.deg[j]&&!nav.privy[j]&&!nav.shut?.[j]&&nav.line(p.x,p.z,nav.X[j],nav.Y[j],.265)){
     const path=[]
     for(let b=p;b.prev;b=b.prev)path.push([b.x,b.z])
     g.path42=path
     // Children already at the mouth move into the public aisle in
     // their current order. Each uses the regular guarded follow step.
     const order=g.kids.slice().sort((b,c)=>hypot(b.x-a.x,b.y-a.y)-hypot(c.x-a.x,c.y-a.y))
     const entrance=[nav.X[j],nav.Y[j]],spots=[],used=new Set([j]),cells=[j]
     for(let h=0;h<cells.length&&h<160;h++){
      const k=cells[h],x=nav.X[k],z=nav.Y[k]
      if(nav.line(...entrance,x,z,.265)&&nav.free(x,z,.272)&&hypot(x-a.x,z-a.y)<3.08){
       const d=hypot(x-entrance[0],z-entrance[1])
       if(d>.70&&d<2.25)spots.push({x,z,d})
      }
      for(let i=8*k;i<8*k+nav.deg[k];i++){
       const m=nav.links[i]
       if(used.has(m)||nav.privy[m]||nav.shut?.[m]||nav.inWC38?.(nav.X[m],nav.Y[m],.27))continue
       used.add(m);cells.push(m)
      }
     }
     for(const b of order){
      let winner,top=-Infinity
      for(const q of spots){
       const score=q.d-.36*hypot(q.x-b.x,q.z-b.y)
       if(score>top&&nav.line(b.x,b.y,q.x,q.z,.264)){top=score;winner=q}
      }
      if(winner){
       b.aside42=winner
       for(let i=spots.length-1;i>=0;i--)if(hypot(spots[i].x-winner.x,spots[i].z-winner.z)<.64)spots.splice(i,1)
      }
     }
     g.mouth42=entrance;break
    }
    for(let u=p.u-1;u<=p.u+1;u++)for(let v=p.v-1;v<=p.v+1;v++){
     const id=u*128+v
     if(abs(u)>49||abs(v)>49||seen.has(id))continue
     const x=a.x+u*.05,z=a.y+v*.05
     if(!nav.free(x,z,.265)||!nav.free((x+p.x)/2,(z+p.z)/2,.265)||nav.privyAt(x,z)||
        nav.inWC38?.(x,z,.27))continue
     seen.add(id);queue.push({u,v,x,z,prev:p})
    }
   }
   if(!g.path42?.length){g.retry42=S.time+.75;return}
  }
  const [x,z]=g.path42.at(-1),dx=x-a.x,dz=z-a.y
  if(nav.near(x,z,a,.53)?.fam6===g)return
  if(f.wayHold?.(a)||hypot(dx,dz)>.071||!nav.free(x,z,.265)||!nav.free(x-dx/2,z-dz/2,.265)||
     nav.shut?.[nav.ids[nav.grid(x,z)]]||nav.near(x,z,a,.53)||!clearStep42(a,x,z)){
   g.path42=null;g.retry42=S.time+.375;return
  }
  const turn=arcOf(atan2(dx,dz)-a.a)
  a.a=arcOf(a.a+max(-.48,min(.48,turn)))
  g.joinStamp42=a.stamp
  if(abs(turn)>.63)return
  a.x=x;a.y=z;nav.insert(a);g.path42.pop()
 }
 // Stay in single file until the adult has also cleared the narrow part.
 function file42(g,a){
  const k=nav.nearest(a.goal[0],a.goal[1],1.25)
  if(k<0||nav.privy[k])return
  const field=nav.flow(k)
  let i=nav.ids[nav.grid(a.x,a.y)]
  if(!(i>=0)||field[i]===65535)return
  if(!g.order42)g.order42=g.kids.slice().sort((u,v)=>field[nav.nearest(u.x,u.y)]-field[nav.nearest(v.x,v.y)])
  const points=[]
  for(let j=0;j<8;j++){
   let next=i
   for(let p=8*i;p<8*i+nav.deg[i];p++){
    const m=nav.links[p]
    if(field[m]<field[next]&&!nav.privy[m]&&!nav.shut?.[m]&&nav.free(nav.X[m],nav.Y[m],.265))next=m
   }
   if(next===i)break
   i=next;points.push({x:nav.X[i],z:nav.Y[i]})
  }
  for(let j=min(3,points.length-1);j>=0;j--){
   const p=points[j]
   if(nav.line(a.x,a.y,p.x,p.z,.265)){g.ahead42=p;break}
  }
  g.order42.forEach((b,j)=>{
   for(let p=points.length-1-j*3;p>=0;p--){
    const q=points[p]
    if(nav.line(b.x,b.y,q.x,q.z,.265)){b.aside42=q;break}
   }
  })
 }
 // ───── 아이 한 걸음
 const TRY=[0,.4,-.4,.82,-.82,1.27,-1.27,1.7,-1.7,2.2,-2.2,2.7,-2.7,PI]
 function safe(b,x,z){const dx=x-b.x,dz=z-b.y;if(!nav.free(x,z,.264)||!nav.free(x-dx/2,z-dz/2,.259)||!(nav.ids[nav.grid(x,z)]>=0))return false
  return clearStep42(b,x,z)}
 function clearStep42(b,x,z){if(nav.legs(x,z,b))return false // 앉은 사람 무릎·발(17층 47번 아이, 12/30)
  const dx=x-b.x,dz=z-b.y
  const h=nav.bin(x,z);for(let q=h-90;q<=h+90;q+=90)for(let j=q-1;j<=q+1;j++){const B=nav.bins[j];if(B)for(const o of B){if(o===b)continue;const u=x-o.x,v=z-o.y,d=u*u+v*v;if(d>1.2)continue
   const same=o.stamp===b.stamp,rx=same?dx-(o.x-o.px):dx,rz=same?dz-(o.y-o.py):dz,s=u*rx+v*rz,t=s>0?min(1,s/(rx*rx+rz*rz)):0,r=o.ghost||o.cart7?.556:.522
   if(hypot(u-t*rx,v-t*rz)<r&&!(d>(dx-u)**2+(dz-v)**2+1e-5&&d>.255))return false
   if(o.tray&&hypot(u-.34*sin(o.a),v-.34*cos(o.a))<.44)return false}}return true}
 function step(b,x,z){if(f.wayHold?.(b)){b.goal=null;return false}let u=x-b.x,w=z-b.y,d=hypot(u,w);if(d<.05&&!(b.flee>S.time)){b.goal=null;return true}
  let want=atan2(u,w),r=min(.155,b.speed*.125,max(.03,d));if(b.flee>S.time){want=b.way;r=.11}
  // 거의 다 왔는데 바로 앞이 막혔으면 옆·뒤로 돌지 않고 섬(전에는 10 cm 를 앞뒤로 오가며 몸이 팽이처럼 돎, 12/29 7층)
  const tries=d<.4&&!(b.flee>S.time)?5:TRY.length
  for(let i=0;i<tries;i++){const y=want+TRY[i]*(b.side||1),q=i<3?r:r*.7,X=b.x+sin(y)*q,Z=b.y+cos(y)*q;if(!safe(b,X,Z))continue
   b.a=arcOf(b.a+max(-.6,min(.6,arcOf(y-b.a))));b.x=X;b.y=Z;nav.insert(b);const g=b.goal=b.slot9;g[0]=x;g[1]=z;g[2]=b.a;return false}
  b.goal=null;return false}
 const line=(p,q,x,z)=>nav.line(p,q,x,z,.262)
 function follow(g,j){const b=g.kids[j],a=g.lead,yaw=a.pram6?a.pram6.yaw:a.a,s=sin(yaw),c=cos(yaw),side=(j?-1:1)*g.side,hand=!j&&g.plan.hand,gap=hand?.53:.62
  b.px=b.x;b.py=b.y;b.pa=b.a;b.prevChair=-1;b.stamp=a.stamp
  // 쪼그려 노는 동안(놀이대 lowShelf 8초)은 그 자리에 있고, 어른이 1.2 m 넘게 떠나면 0.5초에 일어선 뒤 따라감: 쪼그린 채 바닥을 미끄러져 걸었음(6층 204·205, 12/30)
  {const q=b.play6,t=q?S.time-q.t0:0;if(q&&q.name!=='holdHands'&&t<q.T){if(hypot(a.x-b.x,a.y-b.y)>1.2)q.T=min(q.T,max(t,0)+.5);b.goal=null;return}}
  
  if(g.mouth42&&b.aside42&&hypot(b.x-a.x,b.y-a.y)<3.2){
   step(b,b.aside42.x,b.aside42.z);return
  }
  if(globalThis.People40?.releaseChild(b,g,S.time,step))return
  const far=hypot(b.x-a.x,b.y-a.y)
  // 많이 뒤처지면 보통 손님처럼 길을 찾아 따라잡음
  if(far>3.2||b.lost9&&far>1.9){if(!b.lost9||S.time>b.lost9){b.lost9=S.time+3;b.flee=0;S.go(b,'famKid',[a.x,a.y,a.a,-1],10)}b.speed=1.2;if(b.frozen>2){b.lost9=S.time;b.side=-(b.side||1)}
   try{f.route.move(b)}catch(e){b.lost9=0}return}
  b.lost9=0
  let x=a.x+c*side*gap,z=a.y-s*side*gap
  if(b.back9&&!hand){x=a.x+c*side*(gap+.06);z=a.y-s*side*(gap+.06)}
  const room=ok(x,z,.266)&&line(a.x,a.y,x,z);b.back9=!room
  if(!room||far>1.6){ // 옆이 좁거나 뒤처짐: 어른이 지나온 길로 따라감
   const T=g.trail;let left=hand?.63:.95+j*.72,i=T.length-1,px=a.x,pz=a.y;for(;i>0&&left>0;i--){left-=hypot(T[i][0]-px,T[i][1]-pz);[px,pz]=T[i]}
   if(far>1.6||!line(b.x,b.y,px,pz)){let k=T.length-1;while(k>0&&!line(b.x,b.y,T[k][0],T[k][1]))k--;if(k>i||far>1.6)[px,pz]=T[k]}x=px;z=pz}
  const walking=a.goal&&!g.hold;if(!walking&&far<1.15&&hypot(b.x-a.x,b.y-a.y)>.52&&b.jam9>8&&!(b.flee>S.time)){b.goal=null;b.jam9++}
  else{b.speed=min(1.2,g.plan.speed+.12+.5*max(0,hypot(x-b.x,z-b.y)-.15));step(b,x,z)}
  if(hypot(b.x-b.px,b.y-b.py)<.01)b.jam9++;else if(b.goal)b.jam9=max(0,b.jam9-2)
  if(!b.goal){const t=arcOf((walking||hand?yaw:atan2(a.x-b.x,a.y-b.y))-b.a);b.a=arcOf(b.a+max(-.18,min(.18,t)))}
  // 막히면 트인 쪽으로 몇 걸음 비킴. 어른이 꼼짝 못 하고 있으면(아이가 둘러싼 때) 바로 비켜 줌
  const boxed=a.goal&&!a.wait9&&!g.hold&&a.frozen>1&&far<.9
  if((b.jam9>14&&(walking||far>1.3)||boxed)&&!(b.flee>S.time)){let top=0;for(let k=0;k<16;k++){const w=k*PI/8+.1*b.id;if(boxed&&cos(w-atan2(b.x-a.x,b.y-a.y))<.3)continue;const q=[1,2,3,4,5,6].findIndex(n=>!nav.free(b.x+sin(w)*.12*n,b.y+cos(w)*.12*n,.27)||nav.near(b.x+sin(w)*.12*n,b.y+cos(w)*.12*n,b,.53)),n=(q<0?6:q)+S.random();if(n>top){top=n;b.way=w}}if(top>1)b.flee=S.time+.5+S.random()*.5;b.side=S.random()<.5?1:-1;b.jam9=4}}
 api.follow37=follow
 api.step=()=>{for(const g of groups){if(g.lead.wc33||g.lead.owned38)continue;const a=g.lead;if(recover42){
   g.ahead42=null
   if(g.mouth42&&nav.ids[nav.grid(a.x,a.y)]>=0){
    g.path42=null
    if(hypot(a.x-g.mouth42[0],a.y-g.mouth42[1])>2.35&&nav.free(a.x,a.y,.74)&&(!g.depart42||a.goal&&hypot(a.x-a.goal[0],a.y-a.goal[1])<3.2)){
     g.mouth42=null;g.order42=null;for(const b of g.kids)b.aside42=null
    }else if(a.goal)file42(g,a)
   }
   rejoin42(g,a)
  }
  const T=g.trail,l=T[T.length-1],k=a.pram6;if(k){if(k.head.stamp!==a.stamp)k.still();k.was=k.now??k.yaw;k.now=k.yaw}if(hypot(l[0]-a.x,l[1]-a.y)>.22){T.push([a.x,a.y]);if(T.length>140)T.shift()}
  // 손잡은 아이는 자리가 더 넓은 쪽에
  if(S.time>(g.look||0)){g.look=S.time+1.5;const yaw=a.a,w=s=>{let n=0;for(const d of [.55,.75,.95])n+=ok(a.x+cos(yaw)*s*d,a.y-sin(yaw)*s*d,.27)?1:0;return n},l=w(1),r=w(-1);if(l<1&&r>2&&g.side>0)g.side=-1;else if(r<1&&l>2&&g.side<0)g.side=1}
  g.kids.forEach((b,j)=>{follow(g,j);const d=hypot(b.x-a.x,b.y-a.y);api.stat.far=max(api.stat.far||0,d);if(d>3)api.stat.apart=(api.stat.apart||0)+.125})}}
 return api
}

// Party29의 보행 부분. 바퀴, 쟁반, 매장 재고는 기존 push / foodhall / store6가 소유한다.
// 같은 층의 이동 격자와 점유 칸을 쓴다. a.party는 식사 예약용이므로 건드리지 않는다.
function partyCount29(n){const k=Math.round(n*.45);return k>=2?k:0}
function createParty29(f,count,make,seed,kids=false){
 const n=f.nav,{X,Y,N,free,line,bin,bins,insert,near}=n
 const {sin,cos,atan2,sqrt,abs,min,max,floor,PI}=Math
 const groups=[],members=[],stats={abreast:0,file:0,wait:0,nearPlans:0,farPlans:0,visits:0}
 let state=(seed^0x73622b^f.key.charCodeAt(0))>>>0,frame=0,view=0
 function random(){state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 const arc=x=>x>PI?x-2*PI:x< -PI?x+2*PI:x,limit=(x,v)=>x>v?v:x< -v?-v:x
 const sq=(x,y)=>x*x+y*y
 const angles=[0,.40,-.40,.82,-.82,1.27,-1.27,1.66,-1.66,2.12,-2.12,2.68,-2.68,PI]
 const positions=[0,1,-1,2],styles=['couple','friends','family','friends','couple','family','friends']
 const anchors=f.p.look||[],dest=f.p.walk||[]
 // 한 사람 폭의 막다른 틈(벽과 식탁 의자 사이 등): 일행이 어슬렁 들어가 서면 안쪽 자리에서 나오는 사람이 갇힘(7층 30초 갇힘) → 일행은 안 들어감
 const dead=new Uint8Array(N);{
  const near6=new Uint8Array(N),stack=[],seen=new Uint8Array(N)
  for(let i=0;i<N;i++)if(free(X[i],Y[i],.5)){near6[i]=1;stack.push(i)}
  // 두 사람이 비킬 수 있는 넓은 칸 바로 옆 칸은 어귀로 봄
  let L=stack.slice();for(let k=0;k<1;k++){const next=[];for(const u of L)for(let e=u*8;e<u*8+n.deg[u];e++){const v=n.links[e];if(!near6[v]){near6[v]=2;next.push(v)}}L=next}
  for(let i=0;i<N;i++){if(near6[i]||seen[i])continue
   const part=[i],mouth=[];seen[i]=1
   for(let h=0;h<part.length;h++)for(let e=part[h]*8;e<part[h]*8+n.deg[part[h]];e++){const v=n.links[e];if(near6[v])mouth.push(v);else if(!seen[v]){seen[v]=1;part.push(v)}}
   // 끝이 트였어도 1.6 m 넘게 이어지는 한 사람 폭 길에서는 마주 온 두 일행이 서로 못 비킴(7층 서쪽 벽 옆 0.8 m × 15 m)
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of part){x0=min(x0,X[v]);x1=max(x1,X[v]);y0=min(y0,Y[v]);y1=max(y1,Y[v])}
   if(max(x1-x0,y1-y0)>1.6||mouth.every(v=>sq(X[v]-X[mouth[0]],Y[v]-Y[mouth[0]])<1.7))for(const v of part)dead[v]=1}
 }
 // 화장실 안과 문턱 0.3 m: 일행이 서성이지 않음
 const lobby6=new Uint8Array(N);for(let i=0;i<N;i++)if(n.sealed?.[i]||n.privy[i]||[[.3,0],[-.3,0],[0,.3],[0,-.3]].some(q=>n.privyAt(X[i]+q[0],Y[i]+q[1])))lobby6[i]=1
 // 계산대 뒤·식당 직원이 서 있는 자리 사이: 직원이 서면 나갈 길이 0.62 m 도 안 남는 구석은 일행이 안 들어감(12/27: 1층 계산대 뒤 31초, 7층 직원 둘 사이 39초 갇힘). 혼자 온 손님은 sim.js 의 sealed 가 맡음
 if(f.p.portals?.length){
  const S6=[...(f.p.counters||[]).flatMap(o=>[o.staff,o.chef,o.home,o.home2]),...(f.p.desks||[]).map(o=>o.staff)].filter(Boolean),wall=new Uint8Array(N),far=new Uint8Array(N).fill(1),q=[]
  for(const o of S6)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=n.ids[n.grid(o[0],o[1])+y*nx+x];if(i>=0&&sq(X[i]-o[0],Y[i]-o[1])<.62*.62)wall[i]=1}
  for(const o of f.p.portals)for(const z of [o.into,o.out]){const i=z?n.nearest(z[0],z[1],1.25):-1;if(i>=0&&far[i]){far[i]=0;q.push(i)}}
  for(let h=0;h<q.length;h++)for(let e=q[h]*8;e<q[h]*8+n.deg[q[h]];e++){const v=n.links[e];if(far[v]&&!wall[v]){far[v]=0;q.push(v)}}
  let m=0;for(let i=0;i<N;i++)m+=far[i]
  if(q.length&&m<N*.2){for(let i=0;i<N;i++)if(far[i])lobby6[i]=1;stats.staff44=m}
 }
 const quiet=f.p.quiet6,hush=(x,y)=>dead[n.ids[n.grid(x,y)]]===1||lobby6[n.ids[n.grid(x,y)]]===1||!!quiet&&quiet.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])
 // 일반 걸음과 우회 걸음 모두 공개 통로 위에 둔다. 벽과 의자 사이의
 // 격자 밖 홈으로는 들어가지 않고, 이미 홈에 있는 사람은 나올 수 있다.
 const aisle43=f.key==='7F'&&!/(?:^|[?&])people43=0(?:&|$)/.test(globalThis.location?.search||'')
 function passage43(a,x,y){
   // 화장실 방문 등 별도 동선은 그 담당이 검사한다.
   if(a.wc33||a.v36||a.o35)return true
   const k=n.ids[n.grid(x,y)]
   if(!(k>=0))return !(n.ids[n.grid(a.x,a.y)]>=0)&&free(x,y,.265)
   if((n.shut?.[k]||n.sealed?.[k])&&k!==n.ids[n.grid(a.x,a.y)])return false
   if(lobby6[k]&&!lobby6[n.ids[n.grid(a.x,a.y)]])return false
   return !hush(x,y)||hush(a.x,a.y)&&(!n.privy[k]||n.privyAt(a.x,a.y))
 }
 // passage43 이 안 들여보내는 외길로 길찾기가 이끌면 그 어귀에서 40초씩 서 있었음(7층 북쪽 외길) → 일행의 길은 처음부터 그 칸들을 지나지 않게 셈. 안에 있는 사람은 나올 수 있음
 const bar43=/* 12/27 전 층: 7층만 피하면 다른 층 일행이 계산대 뒤·막다른 틈으로 이끌려 갇힘(1층 64초) */N?Uint8Array.from({length:N},(_,i)=>hush(X[i],Y[i])?9:0):null,work43={},maps43=new Map()
 function map43(k){let q=maps43.get(k);if(!q){if(maps43.size>23)maps43.delete(maps43.keys().next().value);maps43.set(k,q=distanceMap(N,n.links,n.deg,n.cost,X,Y,work43,k,bar43));q.bar=bar43}return q}
 // 전원이 한쪽 벽에 몰리지 않게 최대 4자리의 가로와 세로를 모두 시도한다.
 function spawn(size,kind){
   const id=groups.length+1
   for(let attempt=0;attempt<2600;attempt++){
     const j=floor(random()*N),x=X[j],y=Y[j],yaw=random()*2*PI-PI
     if(!free(x,y,attempt<550?.64:.35)||near(x,y,null,.78)||attempt<2000&&(f.gates||[]).some(q=>sq(q.x-x,q.z-y)<12.3)||attempt<1200&&packed(x,y,null)>1)continue
     const s=sin(yaw),c=cos(yaw),file=attempt>150&&attempt%2
     let ok=true,points=[]
     for(let k=0;k<size;k++){
       const d=(kind==='couple'?.61:.685)*positions[k],z=file?-.69*k:0
       const u=x+s*z+(file?0:c*d),v=y+c*z-(file?0:s*d)
       if(n.inWC38?.(u,v,.30)||!free(u,v,.323)||hush(u,v)||f.p.quiet6?.some(q=>u>q[0]-.3&&u<q[2]+.3&&v>q[1]-.3&&v<q[3]+.3)||f.p.keep6?.some(q=>sq(q[0]-u,q[1]-v)<.85)||near(u,v,null,.75)||!line(x,y,u,v,.29)||!(n.ids[n.grid(u,v)]>=0)){ok=false;break}
       points.push([u,v,yaw,-1])
     }
     if(!ok)continue
     const g={id,kind,list:[],heading:yaw,across:false,spread:file?0:1,wayX:x,wayY:y,aim:null,
       speed:(kind==='couple'?.908:kind==='family'?.943:.985)+random()*.134,child:null,childSlot:kind==='family'?1:-1,
       tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:0,waiting:0,rest:0,seen:-50,side:1}
     if(aisle43)g.passage43=passage43
     g.hx[0]=x;g.hy[0]=y
     for(let i=0;i<points.length;i++){
       const a=make(f,'guest',points[i])
       a.party29=g;a.partyIndex29=i;a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity
       a.intent29='walk';a.look29=null;a.travel29=0;a.avoid29=random()>.5?1:-1
       a.yawAt29=-9;a.way29=a.need29=null;a.tray=false;a.lane6??=.1;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.idle29=0;a.evade29=0;a.path29=[a.x,a.y,a.a,-1]
       a.speed=g.speed;a.chair=a.exitChair=-1
       if(kids&&i===g.childSlot){
         // 가족 몸 파일 없이 쓸 수 있는 시험용 키와 보폭. 기본판엔 어른만 만든다.
         g.child=a;a.age29=10;a.familyBody29=23;a.stature=1.42/1.70;a.stride*=1.09
         a.carry6=null;g.speed=min(.93,g.speed)
       }
       members.push(a);g.list.push(a)
     }
     g.lead=g.list[0];groups.push(g);return true
   }
   return false
 }
 for(let left=count;left>=2;){
   let kind=styles[groups.length%styles.length],size=min(left,kind==='couple'?2:kind==='family'?3+(groups.length%2):2+floor(random()*3))
   if(left-size===1)size=left<=4?left:left-2
   if(size!==2&&kind==='couple')kind='friends'
   if(!spawn(size,kind))throw Error('일행 출발 공간 부족 '+f.key)
   left-=size
 }
 // 벽, 움직이는 의자, 가구 틈. 매대 양쪽의 다른 통로를 지름길로 쓰지 않는다.
 function surface(x,y,r){return !hush(x,y)&&n.ids[n.grid(x,y)]>=0&&free(x,y,r)}
 function safe(a,x,y,dx,dy){
   // 이미 좁은 틈·문턱에 들어선 사람은 거기서 걸어 나올 수 있음
   // 앞사람이 좁은 길목(dead)을 지나가 버렸으면 뒤처진 사람도 그 길목을 지나 따라감: 전에는 길목 앞에서 혼자 30초 넘게 서 있었음(지하 1층 와인 줄 34초, 1층 31초)
   if(!surface(x,y,.264)&&!(!aisle43&&a!==a.party29?.lead&&a.party29?.waiting&&n.ids[n.grid(x,y)]>=0&&!lobby6[n.ids[n.grid(x,y)]]&&free(x,y,.264))&&!(hush(a.x,a.y)&&n.ids[n.grid(x,y)]>=0&&free(x,y,.264)&&(!n.privy[n.ids[n.grid(x,y)]]&&!n.privyAt(x,y)||n.privyAt(a.x,a.y)))||!free(x-.5*dx,y-.5*dy,.259))return false
   if(aisle43){
     const k=n.ids[n.grid(x,y)]
     if((n.shut?.[k]||lobby6[k])&&!passage43(a,x,y))return false
   }
   if(n.legs(x,y,a))return false // 앉은 사람 무릎 앞
   const h=bin(x,y)
   for(let bits=n.busy31[h];bits;bits&=bits-1){
     const row=bins[h+n.offs31[31-Math.clz32(bits&-bits)]]
     for(let j=0;j<row.length;j++){
       const o=row[j];if(o===a)continue
       let u=x-o.x,v=y-o.y,d=u*u+v*v
       if(d>1.16)continue
       const same=o.stamp===frame
       const rx=same?dx-(o.x-o.px):dx,ry=same?dy-(o.y-o.py):dy
       const s=u*rx+v*ry,t=s>0?min(1,s/(rx*rx+ry*ry)):0
       const r=(o.ghost||o.cart7) ? .556 : o.basket7 ? .548 : .520
       if(sq(u-t*rx,v-t*ry)<r*r){
         // A visitor stalled in a doorway asks for space. Only a step
         // that is strictly separating for its entire length may yield.
         if(o.wc33?.yield37&&s>rx*rx+ry*ry+1e-6)continue
         if(o.path6&&d>sq(u-rx,v-ry)+1e-5)continue // 정해진 길로 오는 사람(영화관·마당)에게서 멀어지는 걸음
         // 카트가 옆에 세워져 완충 간격 안에서 시작한 경우. 오래 막혔을 때만
         // 실제 접촉은 없고 선분 전체에서 거리가 계속 증가하는 한 걸음을 허용.
         if(a.jam29<=24||!(o.ghost||o.cart7)||s<=rx*rx+ry*ry||
            sq(u-rx,v-ry)<(o.ghost?(o.still7?.16:.185):.25))return false
       }
       if(o.tray&&sq(u-.34*sin(o.a),v-.34*cos(o.a))<.44*.44)return false
     }
   }
   return true
 }
 function turn(a,yaw,rate=TURN6){a.a=arc(a.a+limit(arc(yaw-a.a),rate))}
 function watch(a,b,k){
   a.goal=null;a.look29=b;a.intent29=k
   if(b)turn(a,atan2(b.x-a.x,b.y-a.y),.34)
 }
 // 막혔을 때 가는 길: 다른 손님과 같은 길찾기(nav.js 길 + motion.js 비켜 걷기). 전에는 눈앞만 보고 방향을 이리저리 바꿔 모퉁이에서 몇 분씩 제자리였음(12/27)
 // 한자리에 있은 틀 수: jam29 는 앞사람이 바뀔 때마다 0 이 되어 오래 굳은 것을 못 봄(6층 143초)
 const still9=a=>{const q=a.stay9;if(q&&frame-q.f<=1&&sq(a.x-q.x,a.y-q.y)<.16){q.f=frame;return frame-q.t}a.stay9={x:a.x,y:a.y,t:frame,f:frame};return 0}
 function begin(a,x,y,long=0,raw=false){
   const k=n.nearest(x,y,1.25);a.need29=null
   if(k<0||n.privy[k]||n.part&&!n.same(a.x,a.y,[X[k],Y[k],0,-1]))return a.way29=null
   let map=null;if(bar43&&!raw){const c=n.nearest(a.x,a.y,1.25);if(bar43[k]||c<0||(map=map43(k))[c]===65535)return a.way29=null}
   const q=[X[k],Y[k],0,-1];q.node=k
   a.best=Infinity;a.blocked=a.frozen=a.tryAt=a.jam=a.yielding=0;a.via=a.pivotX=null;a.field=map;a.bend29=null
   stats.routes=(stats.routes||0)+1
   return a.way29={q,x,y,long,until:frame+(long?240:96)}
 }
 function route(a,x,y,v){
   let w=a.way29
   if(!w.long&&sq(x-w.x,y-w.y)>2.2&&!(w=begin(a,x,y)))return false
   const d=sq(a.x-w.q[0],a.y-w.q[1])
   const joined=!aisle43||n.ids[n.grid(a.x,a.y)]>=0
   if(frame>w.until||a.blocked>5||joined&&(d<.09||!w.long&&d<1.7&&line(a.x,a.y,x,y,.29)&&!near((a.x+x)/2,(a.y+y)/2,a,.5))){a.way29=null;return false}
   a.goal=w.q;a.speed=v
   // 길찾기 걸음은 좁은 데 서 있으면 몸을 틀어 더 좁은 데도 디딤 → 비스듬한 두 벽 사이 25 cm 틈으로 한 걸음씩 파고들어 굳었음(7층 북쪽 79초). 일행은 온몸이 서는 데서 못 서는 데로는 안 디딤
   const ox=a.x,oy=a.y,room=free(ox,oy,.255)
   const done=f.route.move(a)
   if(room&&!free(a.x,a.y,still9(a)>160?.235:.255)){a.x=ox;a.y=oy;insert(a);a.way29=null;return false}
   if(done)a.way29=null
   return true
 }
 function drift(a,x,y,v,tol){
   if(a.gave29===frame)return true// 이번 걸음은 이미 비켜 줌
   const give=frame<a.evade29
   if(f.wayHold?.(a)){a.jam29=0;a.need29=null;return false}// 자동문이 덜 열렸으면 문 앞에서 기다림(문 담당의 doors.js)
   if(a.way29&&!give&&route(a,x,y,v))return true
   let u=x-a.x,w=y-a.y,d=sqrt(u*u+w*w)
   if(d<=tol&&!give){a.need29=null;return false}
   // 가까워지고 있나: 3초 동안 25 cm 도 안 가까워졌거나 1.5초 동안 30 cm 도 못 움직였으면 길찾기로(제자리를 왔다 갔다 하는 것도 막힌 것)
   const q=a.need29
   if(!q)a.need29={x:a.x,y:a.y,t:frame,gx:x,gy:y,best:d,b:frame}
   else{
     if(sq(q.gx-x,q.gy-y)>1){q.gx=x;q.gy=y;q.best=d;q.b=frame}// 앞사람이 움직였으면 가까워진 정도만 다시 잼(못 움직인 시간은 이어서 셈)
     if(sq(q.x-a.x,q.y-a.y)>.09){q.x=a.x;q.y=a.y;q.t=frame}
     if(d<q.best-.25){q.best=d;q.b=frame}
     if(!give&&d>.5&&(frame-q.t>12||frame-q.b>24)&&begin(a,x,y)&&route(a,x,y,v))return true
   }
   let desired=atan2(u,w),stride=min(.163,v*.125,d)
   if(give){desired=a.escape29;stride=.118}
   const L=a.party29.list,last=frame-a.yawAt29<4?a.yaw29:null,C=[]
   // 갈 쪽에 가깝고, 지금 몸이 보는 쪽·방금 고른 쪽에 가까운 걸음부터. 걸음마다 다른 쪽을 고르면 몸만 뱅뱅 돎
   for(let j=0;j<(give?14:9);j++){const yaw=desired+a.avoid29*angles[j];C.push([abs(angles[j])+(j&&!(j%2)?.03:0)+.3*abs(arc(yaw-a.a))-(last!=null&&abs(arc(yaw-last))<.3?.4:0),yaw,stride*(j<3?1:j<7?.88:.63)])}
   C.sort((p,q)=>p[0]-q[0])
   for(let near7=give||a.jam29>12?2:a.jam29>6?1:0;near7<(a.jam29>4||give?3:2);near7++)for(const [,yaw,full] of C){
     if(!near7&&abs(arc(yaw-desired))>1.45)continue// 첫 바퀴: 모르는 사람에게서 0.74 m 떨어지는 걸음만
     const r=full*headStep6(arc(yaw-a.a)),dx=r*sin(yaw),dy=r*cos(yaw),X=a.x+dx,Y=a.y+dy
     let close=true
     for(let q=0;q<L.length;q++)if(L[q]!==a&&sq(X-L[q].x,Y-L[q].y)>max(5.46**2,sq(a.x-L[q].x,a.y-L[q].y))){close=false;break}
     if(!close||near7<2&&n.snug(X,Y,a,near7?.7:.8,near7?.7:9)||!safe(a,X,Y,dx,dy)||f.visit36?.leash?.(a,X,Y)||f.wheelLeash38?.(a,X,Y)||r<full*.5&&!safe(a,a.x+full*sin(yaw),a.y+full*cos(yaw),full*sin(yaw),full*cos(yaw)))continue// 몸을 돌리는 동안에도 다 돌고 나서 디딜 자리가 있는 쪽만
     a.yaw29=yaw;a.yawAt29=frame
     turn(a,yaw);a.x=X;a.y=Y;insert(a);a.travel29+=r;a.speed=v
     const goal=a.goal=a.path29;goal[0]=X+dx*3;goal[1]=Y+dy*3;goal[2]=a.a
     return true
   }
   return false
 }
 // 갈 자리 p 에 길로 가까운 차례로 다시 줄 섬(맨 앞이 앞사람). 길을 못 재면 flip 일 때만 순서를 뒤집음
 function lineup(g,p,flip=false){
   const L=g.list,to=p&&bar43?n.nearest(p[0],p[1],1.25):-1,map=to>=0&&!bar43[to]?map43(to):null
   if(map){const far=new Map(L.map(b=>{const c=n.nearest(b.x,b.y,1.25);return [b,c<0?65535:map[c]]}));L.sort((p,q)=>far.get(p)-far.get(q))}else if(flip)L.reverse()
   g.lead=L[0]
   L.forEach((b,i)=>{b.partyIndex29=i;b.jam29=0;b.way29=b.need29=b.bend29=null;const k=L.length-1-i;g.hx[k]=b.x;g.hy[k]=b.y});g.tail=L.length-1;g.length=L.length
   return g.lead
 }
 // 둘레가 막힌 일행: 6~16 m 떨어진 구경·거닐기 자리 하나로 길을 찾아 걸어 나감
 // 앞사람이 구석에 들어가면 뒤따르던 사람이 입구를 막고 있음 → 돌아서서 맨 뒷사람이 앞장섬
 function away(g){
   // 새 앞사람 = 갈 자리에 길로 가장 가까운 사람, 나머지도 가까운 차례. 순서만 뒤집으면 가운데 섰던 사람이 앞장서 제 일행과 서로 마주 막았음(7층 식탁 사이 셋이 36초)
   const L=g.list,o=g.lead;let best=null,k=-9
   for(let i=0;i<24;i++){const L=random()<.5&&anchors.length||!dest.length?anchors:dest,p=L[floor(random()*L.length)];if(!p||p.off6)continue
     const d=sqrt(sq(p[0]-o.x,p[1]-o.y));if(d<5||d>17||!surface(p[0],p[1],.277))continue
     const c=random()*3-packed(p[0],p[1],g)-.1*d;if(c>k){k=c;best=p}}
   const a=lineup(g,best,true);stats.about=(stats.about||0)+1
   g.rest=g.waiting=0;g.spread=0;g.across=false;g.next=frame+10
   if(!best||!begin(a,best[0],best[1],1))return false
   g.wayX=best[0];g.wayY=best[1];g.aim=null;g.until=frame+240;return true
 }
 // 그 둘레 3 m 에 걷거나 선 사람 수(자기 일행·앉은 사람 빼고). 많은 데는 덜 고름: 식당 안·매장 입구에 몰리던 것
 function packed(x,y,g){let m=0;const h=bin(x,y);for(let k=h-270;k<=h+270;k+=90)for(let b=k-3;b<=k+3;b++){const row=bins[b];if(row)for(const o of row)if(o.party29!==g&&!o.ghost&&!(o.chair>=0)&&sq(o.x-x,o.y-y)<9)m++}return max(0,m-1)}
 // 매장 입구 앞뒤가 이미 찼으면(셋 넘음) 그 문으로는 안 가고 돌아섬. 사람 수는 sim.js countGates 가 셈
 function full(g){if(g.away>frame)return false;const a=g.lead;for(const q of f.gates||[]){if(q.n<2)continue;const u=q.x-a.x,v=q.z-a.y,d=sq(u,v);if(d<5.3||d>16)continue;const x=g.wayX-a.x,y=g.wayY-a.y,l=sqrt(sq(x,y));if(l>.3&&u*x+v*y>.75*l*sqrt(d)&&u*x+v*y>.4*d){g.shut=q;return true}}return false}
 function plan(g){
   const a=g.lead,s=sin(g.heading),c=cos(g.heading)
   const choose=anchors.length&&random()<.64?anchors:dest
   let x=a.x,y=a.y,score=-Infinity,target=null
   // 통로를 따라 시야에 들어온 매대 / 보행 지점과 짧은 우회 후보를 비교한다.
   for(let i=0;i<min(16,choose.length);i++){
     const p=choose[floor(random()*choose.length)],u=p[0]-a.x,v=p[1]-a.y,d=sq(u,v)
     if(d>81||d<3.4||f.landing7?.(p[0],p[1])||!surface(p[0],p[1],.277))continue
     const cost=4.8+.29*sqrt(d)+.37*(s*u+c*v)-2.8*packed(p[0],p[1],g)
     if(cost>score&&line(a.x,a.y,p[0],p[1],.298)){score=cost;x=p[0];y=p[1];target=p}
   }
   const angle=g.heading
   for(let k=0;k<7;k++){
     const q=angle+angles[k]*a.avoid29+.34*(random()-.5),u=sin(q),v=cos(q)
     let i=1
     for(;i<=19;i++){
       const X=a.x+i*.29*u,Y=a.y+i*.29*v
       if(!surface(X,Y,.342))break
     }
     if(i<=5)continue // 1.4 m 도 안 되는 짧은 걸음은 안 고름(30 cm 씩 옮겨 서며 한자리에 30초 넘게 있던 것). 갈 데가 없으면 아래에서 길을 찾아 나감
     let cost=.29*(i-1)+1.2*cos(q-angle)+.67*random()-2.4*packed(a.x+(i-1)*.29*u,a.y+(i-1)*.29*v,g)
     if(f.landing7?.(a.x+(i-1)*.29*u,a.y+(i-1)*.29*v))cost-=4
     if(cost>score){score=cost;x=a.x+(i-1)*.29*u;y=a.y+(i-1)*.29*v;target=null}
   }
   if(!isFinite(score)){if(away(g))return;x=a.x-s;y=a.y-c}
   g.wayX=x;g.wayY=y;if(target){const v=g.aim31||(g.aim31={});v.x=target[0]+.6*sin(target[2]||0);v.y=target[1]+.6*cos(target[2]||0);g.aim=v}else g.aim=null;g.until=frame+48+floor(24*random())
 }
 function formation(g){
   const a=g.lead,s=sin(g.heading),c=cos(g.heading)
   let l=0,r=0
   for(let j=1;j<=14;j++){
     if(l===j-1&&surface(a.x-.196*j*c,a.y+.196*j*s,.272))l=j
     if(r===j-1&&surface(a.x+.196*j*c,a.y-.196*j*s,.272))r=j
     if(l<j&&r<j||l>=7&&r>=7)break
   }
   const width=(l+r)*.196+.544
   const wide=width>3&&max(l,r)>= (g.list.length===4?7:4)&&(g.list.length===2||min(l,r)>=4)
   if(wide!==g.across){stats[wide?'abreast':'file']++;g.across=wide;if(wide)g.side=l>r?-1:1}
   g.aisle=width
 }
 function trail(g){
   let i=g.tail,a=g.lead
   if(sq(a.x-g.hx[i],a.y-g.hy[i])<.0025)return
   i=g.tail=(i+1)&63;g.length=min(g.length+1,64);g.hx[i]=a.x;g.hy[i]=a.y
 }
 function follow(g,i){
   const b=g.list[i],a=g.lead,spread=g.spread,s=sin(g.heading),c=cos(g.heading)
   let x=a.x,y=a.y,d=.69*i
   if(spread<.995){
     let p=g.tail
     for(let h=1;h<g.length&&d>.001;h++){
       p=(p+63)&63
       const u=g.hx[p]-x,v=g.hy[p]-y,t=sqrt(u*u+v*v)
       if(t<1e-6)continue
       const k=min(1,d/t);x+=k*u;y+=k*v;d-=k*t
     }
     if(d>0){x-=s*d;y-=c*d}
   }
   let w=spread*g.side*positions[i]*(g.kind==='couple'?.61:b===g.child?.538:.659)
   let gx=x+(a.x-x)*spread+c*w,gy=y+(a.y-y)*spread-s*w
   const gap=sq(b.x-a.x,b.y-a.y)
   if(gap>6.25||!surface(gx,gy,.269)){gx=a.x;gy=a.y}
   if((frame+i+g.id)%4===0||gap>4){
     b.bend29=null
     if(!line(b.x,b.y,gx,gy,.261)){
       for(let j=0;j<g.length;j+=2){
         const p=(g.tail-j)&63
         if(line(b.x,b.y,g.hx[p],g.hy[p],.266)){b.bend29=p;break}
       }
     }
   }
   if(b.bend29!=null){gx=g.hx[b.bend29];gy=g.hy[b.bend29]}
   // 뒤처진 채 6초째 제자리: 앞사람까지, 안 되면 앞사람이 지나온 자리까지 길을 찾아 나옴. 전에는 앞사람이 천천히 움직이는 동안 혼자 35초 서 있었음(4층 계산대 뒤 276,18)
   if(gap>4&&still9(b)>48&&!b.way29&&(frame+i)%16===0){let ok=begin(b,a.x,a.y,1);for(let j=0;j<g.length&&!ok;j+=4){const p=(g.tail-j)&63;ok=begin(b,g.hx[p],g.hy[p],1)}if(!ok&&still9(b)>120)begin(b,a.x,a.y,1,true)}
   // 얇은 유리나 매대를 사이에 두고 가까운 경우도 통로로 돌아와야 한다.
   if(gap<.54&&gx===a.x&&gy===a.y&&b.evade29<=frame&&
      (!aisle43||n.ids[n.grid(b.x,b.y)]>=0&&line(b.x,b.y,a.x,a.y,.261))){watch(b,a,'follow');return}
   const speed=b===g.child?1.05:min(1.297,g.speed+.11+.20*sqrt(sq(gx-b.x,gy-b.y)))
   if(!drift(b,gx,gy,speed,.085))watch(b,g.rest>frame?g.aim:a,'follow')
 }
 function run(g){
   const a=g.lead,L=g.list
   if(f.visit36?.follow(g,frame,{trail,follow,watch,drift}))return
   let far=0,last=null
   for(let i=1;i<L.length;i++){
     const b=L[i],d=sq(b.x-a.x,b.y-a.y)
     if(d>far){far=d;last=b}
   }
   const here=g.seen>=frame-8||!view&&g.id%5===0
   if(frame>=g.next){
     formation(g);g.next=frame+(here?3:10)
     stats[here?'nearPlans':'farPlans']++
   }
   const dest37=globalThis.Audit37?.partyGoal(g);if(dest37){g.wayX=dest37[0];g.wayY=dest37[1];g.rest=0;g.until=frame+2}
   if(far>12.25&&!g.waiting){g.waiting=frame;stats.wait++}
   if(far<7.56)g.waiting=0
   g.spread+=limit((g.across&&!g.waiting?1:0)-g.spread,.11)
   if(g.waiting){
     // 뒤처진 사람을 15초 넘게 못 만나고 앞사람도 9초째 제자리(서로 길이 막힘): 갈 자리에 길로 가까운 사람이 앞장서 넓은 데로 나감(3층 넷이 51초)
     if(still9(a)>72&&frame-(g.away29??-999)>120){g.away29=frame;away(g);return}
     if(frame-g.waiting<11)watch(a,last,'wait')
     else{drift(a,last.x,last.y,.86,.78);a.look29=last;a.intent29='wait';g.until=0}
   }else if(g.rest>frame+3&&(frame+g.id)%8===0&&frame>(g.shift7||0)&&(packed(a.x,a.y,g)>2||f.landing7?.(a.x,a.y))){g.shift7=frame+200;g.rest=0;g.until=0;if(!away(g))plan(g);return// 쉬는데 둘레가 붐비면 자리를 옮김
   }else if(g.rest>frame&&a.evade29<=frame){
     g.knot=null
     a.way29=a.need29=null;a.jam29=0
     if(g.rest-frame>31)watch(a,last,'pause')
     else watch(a,g.aim||last,'browse')
   }
   else{
     // 앞사람이 1.5초 제자리인데 바로 곁(0.8 m)에 제 일행이 있음: 갈 자리에 길로 더 가까운 사람이 있으면 그 사람이 앞장서고, 아니면 곁의 일행이 한 걸음씩 물러나 자리를 내줌(7층 36초·77초)
     if(a.jam29>12&&frame>(g.swap9||0)&&g.until>frame&&L.some(b=>b!==a&&sq(b.x-a.x,b.y-a.y)<.64)){
       g.swap9=frame+32
       if(lineup(g,[g.wayX,g.wayY])!==a){g.spread=0;g.across=false;g.next=frame+10;begin(g.lead,g.wayX,g.wayY,1);return}
       begin(a,g.wayX,g.wayY,1);for(const b of L)if(b!==a&&sq(b.x-a.x,b.y-a.y)<.64){b.escape29=atan2(b.x-a.x,b.y-a.y);b.evade29=frame+9}}
     // 14초 동안 앞사람 자리가 0.9 m 도 안 바뀌고 쉬는 것도 아니면 한데 엉킨 것: 모두 가운데에서 바깥으로 1.5초 흩어졌다가 새로 줄 서서 딴 데로(7층 식당 통로 32초)
     if(!(g.knot&&sq(a.x-g.knot.x,a.y-g.knot.y)<.81))g.knot={x:a.x,y:a.y,t:frame}
     else if(frame-g.knot.t>112){
       let x=0,y=0;for(const b of L){x+=b.x/L.length;y+=b.y/L.length}
       g.knot=null;away(g);g.swap9=g.away29=frame+40
       for(const b of L)if(b!==g.lead){b.escape29=atan2(b.x-x,b.y-y);b.evade29=frame+12}
       return}
     // 3초 동안 0.4 m 도 못 갔으면 눈앞 자리 말고 길을 찾아 딴 데로
     if((!a.way29||aisle43&&a.jam29>48/* 길은 있는데 6초째 제자리: 뒤따르는 제 일행이 나갈 쪽을 막은 것 → 돌아서서 맨 뒷사람부터 나감(7층 211초) */)&&a.jam29>24&&frame-(g.away29??-99)>32){g.away29=frame;if(!away(g))plan(g);return}
     else if(!a.way29&&(!g.until||g.until<=frame))plan(g)
     if(g.lead!==a)return // 방금 앞사람이 바뀜: 이번 걸음은 돌아서기만
     if(sq(g.wayX-a.x,g.wayY-a.y)<.16){
       g.until=0;g.rest=frame+((g.aim||g.id%4===1)&&a.jam29<9?44:3)+floor(random()*10);stats.visits++
       watch(a,last,'pause')
     }else if(full(g)){g.heading=arc(atan2(a.x-g.shut.x,a.y-g.shut.z)+(random()-.5));g.away=frame+40;plan(g);if(g.lead!==a)return}
     else drift(a,g.wayX,g.wayY,g.speed*(far>8?.52:1),.05)
   }
   if(a.goal)g.heading=arc(g.heading+limit(arc(a.a-g.heading)*.5,.285))
   trail(g)
   for(let i=1;i<L.length;i++)follow(g,i)
 }
 // 영화관·마당 사람(packs/cinema6.js)은 정해진 때에 정해진 길로 옴. 그 앞길(1.6초 앞까지, path6)에 서 있으면 옆으로 비켜 줌
 function giveWay(a){
   let L=null;const h=bin(a.x,a.y)
   for(let b=h-90;b<=h+90;b+=90)for(let k=b-1;k<=b+1;k++){const row=bins[k];if(row)for(const o of row)if((o.way6||o.wc33?.yield37)&&sq(o.x-a.x,o.y-a.y)<.42)(L||=[]).push(o)}
   if(!L)return
   let near6=L[0],lat=9;for(const o of L){lat=min(lat,abs((a.x-o.x)*cos(o.a)-(a.y-o.y)*sin(o.a)));if(sq(o.x-a.x,o.y-a.y)<sq(near6.x-a.x,near6.y-a.y))near6=o}
   if(lat>=.5){a.gave29=frame;return}// 옆으로 비켜 있으면 지나갈 때까지 섬
   let best=-1,w=0
   for(let k=0;k<16;k++){
     const q=k*PI/8,s=sin(q),c=cos(q);let room=0
     for(let j=1;j<=5;j++){const x=a.x+s*.15*j,y=a.y+c*.15*j;if(!surface(x,y,.265))break;let m=.5;for(const o of L)m=min(m,sq(o.x-x,o.y-y));room+=m;if(j===1&&!safe(a,x,y,s*.15,c*.15)){room=-1;break}}
     if(room>0)room+=1.2*abs(sin(q-near6.a))
     if(room>0&&a.gave29>frame-6&&cos(q-a.escape29)>.9)room+=.3// 비키던 쪽으로 마저
     if(room>best){best=room;w=q}
   }
   if(best>0){a.escape29=w;a.evade29=frame+1;stats.giveWay=(stats.giveWay||0)+1;if(drift(a,a.x+sin(w),a.y+cos(w),1.25,0))a.gave29=frame}
 }
 function step(stamp){
   frame=stamp
   for(let i=0;i<members.length;i++){
     const a=members[i]
     if(a.wc33||a.o35||a.v36)continue
     still9(a);a.px=a.x;a.py=a.y;a.pa=a.a;a.stamp=frame;a.prevChair=-1;a.goal=null;a.look29=null;a.intent29='walk'
   }
   for(let i=0;i<members.length;i++)if(!members[i].wc33&&!members[i].o35&&!members[i].v36)giveWay(members[i])
   for(let j=0;j<groups.length;j++){
     const g=groups[(frame+j)%groups.length]
     if(g.list.some(a=>a.wc33))continue
     run(g)
     if(g.lead.o35||g.lead.v36)continue
     for(let i=0;i<g.list.length;i++){
       const a=g.list[i]
       if(sq(a.x-a.ox29,a.y-a.oy29)>.15){a.jam29=0;a.ox29=a.x;a.oy29=a.y}
       else a.jam29++
     }
   }
 }
 function visible(actors){view=1;for(let i=0;i<actors.length;i++){const g=actors[i].party29;if(g)g.seen=frame}}
 // 문 닫을 때: 무리를 풀어 한 사람씩 나가게
 function release(g){const L=g.list.slice();groups.splice(groups.indexOf(g),1);for(const a of L){members.splice(members.indexOf(a),1);a.party29=null;a.look29=null;a.intent29=null}return L}
 // 층을 옮겨 온 일행(life27.js): 먼저 내린 사람으로 무리를 만들고, 뒤에 내리는 사람은 한 사람씩 붙음. 앞사람은 내리는 곳에서 비켜서서 기다림
 function join(g,a){
   a.party29=g;a.partyIndex29=g.list.length;a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity;a.intent29='walk';a.look29=null;a.travel29=0;a.avoid29=random()>.5?1:-1
   a.yawAt29=-9;a.way29=a.need29=a.bend29=null;a.tray=false;a.lane6??=.1;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.idle29=0;a.evade29=0;a.stay9=null;a.path29=[a.x,a.y,a.a,-1];a.speed=g.speed;a.chair=a.exitChair=-1
   members.push(a);g.list.push(a);if(!g.lead)g.lead=a;else begin(a,g.lead.x,g.lead.y,1)
 }
 function gather(L,kind,speed){
   const a=L[0],g={id:groups.reduce((n,g)=>max(n,g.id),0)+1,kind,list:[],lead:null,heading:a.a,across:false,spread:0,wayX:a.x,wayY:a.y,aim:null,speed,child:null,childSlot:-1,
     tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:frame+10,until:0,waiting:0,rest:0,seen:-50,side:1}
   if(aisle43)g.passage43=passage43
   g.hx[0]=a.x;g.hy[0]=a.y;groups.push(g);for(const b of L)join(g,b);away(g);return g
 }
 return {groups,members,stats,step,visible,free:release,gather,join,hush/* 일행이 못 들어가는 좁은 틈·구석(life27.js 가 놓을 때 봄) */}
}

// 하루 일정표(광수 12/29 "일정표 방식으로"): 누가 몇 시에 어느 층 어느 길로 들고 나는지를 아침에 한 번 셈해 둠. 화면·엔진을 모름(숫자만). 설계 docs/사람이어지기_설계.md, 검사 tools/daybook_check.cjs
// 때 = 시계의 분(day33 과 같음, 6시 = 360). 보통 빠르기에서 1분 = 걷는 3⅓초. 모두 같은 날(seed)이면 늘 같은 표.
// 무리(unit) = 혼자·일행. 줄(row) = {k 층, a 들어온 때, b 나가는 때, by 들어온 길, out 나가는 길, act 'stay'|'pass'}. 줄과 줄 사이는 옮기는 중.
const Daybook=globalThis.Daybook=(()=>{
 const SEC=.3,HOP=9*SEC,ORDER=['B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','16F','17F']
 // quiet = 식당이 쉬는 때(그동안 층을 열면 손님이 그만큼만 나옴, 게임 화면에서 10분마다 잰 값)
 // 층 자료(손님 수·일행 수·이어진 에스컬레이터). 엔진에서 뽑음: node tools/daybook_check.cjs --새로 가 다르면 알려 줌
 const FLOORS=[
  {"k":"B1","n":320,"h":[630,1200,1200],"sizes":{"2":27,"3":14,"4":12},"up":"1F"},
  {"k":"1F","n":160,"h":[630,1200,1200],"sizes":{"2":14,"3":4,"4":8},"up":"2F","down":"B1"},
  {"k":"2F","n":310,"h":[630,1200,1200],"sizes":{"2":21,"3":14,"4":14},"up":"3F","down":"1F"},
  {"k":"3F","n":310,"h":[630,1200,1200],"sizes":{"2":20,"3":12,"4":16},"up":"4F","down":"2F"},
  {"k":"4F","n":310,"h":[630,1200,1200],"sizes":{"2":24,"3":16,"4":11},"up":"5F","down":"3F"},
  {"k":"5F","n":310,"h":[630,1200,1200],"sizes":{"2":21,"3":14,"4":14},"up":"6F","down":"4F"},
  {"k":"6F","n":170,"h":[630,1200,1200],"sizes":{"2":14,"3":7,"4":7},"up":"7F","down":"5F"},
  {"k":"7F","n":330,"quiet":[[900,1020,0.785]],"h":[630,1290,1320],"sizes":{"2":23,"3":17,"4":13},"up":"8F","down":"6F"},
  {"k":"8F","n":104,"h":[630,1200,1200],"sizes":{"2":9,"3":3,"4":5},"up":"9F","down":"7F"},
  {"k":"9F","n":119,"h":[630,1200,1200],"sizes":{"2":10,"3":6,"4":4},"up":"10F","down":"8F"},
  {"k":"10F","n":123,"h":[630,1200,1200],"sizes":{"2":9,"3":7,"4":4},"up":"11F","down":"9F"},
  {"k":"11F","n":80,"h":[630,1170,1200],"sizes":{"2":7,"3":2,"4":4},"down":"10F"},
  {"k":"12F","n":69,"h":[630,1170,1200],"sizes":{"2":7,"3":3,"4":2}},
  {"k":"13F","n":112,"h":[600,1230,1230],"sizes":{"2":9,"3":4,"4":5}},
  {"k":"16F","n":93,"quiet":[[630,700,0.48],[700,900,0.89],[900,1020,0.48],[1020,1050,0.58]],"h":[630,1350,1380],"sizes":{"2":4,"3":2,"4":7}},
  {"k":"17F","n":33,"h":[630,1200,1200],"sizes":{"2":4,"3":1,"4":1}}]
 // 층마다 그 시각에 있을 손님 비율. audit36/01-hours.js entry() 가 층을 여는 순간 쓰는 셈과 같음
 function crowd(k,m,h,ramp=120,quiet=null){const [a,,z]=h,rest=quiet?.find(q=>m>=q[0]&&m<q[1]);if(rest)return rest[2]*crowd(k,m,h,ramp)
  if(m<a||m>=z)return 0
  if(k==='16F'&&m>=1230)return Math.max(.15,1-.85*(m-1230)/90) // 지금 셈은 22시에 93명 → 14명으로 뚝 끊겼다가 23시에 93명으로 돌아감. 일정표에서는 20:30부터 22시까지 천천히 줄어 닫을 때까지 14명
  if(m>=z-50)return .5+.5*(z-m)/50
  if(m<a+ramp)return (m-a+4)/(ramp+4)
  if(k==='7F'&&m>=1230)return Math.min(.65,(1320-m)/150)
  if(k==='B1'&&m>=1170)return (1200-m)/45
  return 1}
 // floors: [{k,n 손님 수,h [여는,마지막 주문,닫는],sizes {2:무리 수,…},up,down 에스컬레이터로 이어진 층(없으면 빠짐)}] · stay = 한 층에 머무는 가운데 값(걷는 초)
 // 지나가는 사람(문 ↔ 승강기, 에스컬레이터 갈아타기)도 그 층 손님 수에 듦: 그만큼 덜 둠. 다 정한 뒤에야 알므로 네 번 되풀이해 맞춤
 // 한 번에 셈하면 0.4초쯤 화면이 멎으므로 steps() 로 조금씩 나눠 셈할 수 있음(life27.js warm). make() 는 한 번에
 function* steps(o){let q=null;for(let i=0;i<4;i++){const b=yield* once(o,q);if(i===3)return b;q=q?q.map((L,f)=>L.map((v,j)=>(v+b.lobby[f][j])/2)):b.lobby}}
 const make=o=>{const g=steps(o);let r;while(!(r=g.next()).done);return r.value}
 function* once({floors,stay=360,seed=1,trips=[2,3,3,4,5],car=.6,pass=50,slack=.02,ramp=120,long={'12F':2,'13F':2.5,'16F':2.5,'17F':2},climb=3,step=25},before){
  let s=seed>>>0||1;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  const F=new Map(floors.map((f,i)=>[f.k,{...f,i,here:new Int32Array(9),n1:0,h0:f.h[0],h5:f.h[1]-5}])),units=[],STEP=.25,T0=600,T1=1470,N=Math.ceil((T1-T0)/STEP)+1
  const ends=Array.from({length:N+1},()=>[]),near=(a,b)=>F.get(a)?.up===b||F.get(a)?.down===b
  const slot=m=>Math.min(N,Math.max(0,Math.ceil((m-T0)/STEP-1e-9))),i0=m=>Math.min(N-1,Math.max(0,Math.round((m-T0)/STEP)))
  for(const f of F.values()){const party=Object.entries(f.sizes).reduce((q,[n,c])=>q+n*c,0);f.all=new Float64Array(9);for(const [n,c] of Object.entries(f.sizes))f.all[n]=c;f.all[1]=Math.max(0,f.n-party);f.full=new Float32Array(N);f.free=new Float32Array(N);for(let i=0;i<N;i++){const c=f.full[i]=crowd(f.k,T0+i*STEP,f.h,ramp,f.quiet);f.free[i]=before&&c?c*Math.max(0,1-before[f.i][i]/Math.max(1,f.n*c)):c}}
  const room=(f,n,m)=>f.all[n]*f.free[i0(m)],held=(f,n,d)=>{f.here[n]+=d;f.n1+=n*d} // 그 무리 크기가 그 층에 몇 무리 있어야 하나(지나는 사람 몫은 뺌)
  const add=(u,row)=>{u.rows.push(row);return row},want=(f,m)=>{const z=f.h[2],mid=stay*SEC*(long[f.k]||1)*(.5+rnd());let b=Math.min(m+mid,z-.5-rnd()*8);const u=rnd()*f.full[i0(m)];for(let t=m;t<b;t+=6)if(f.full[i0(t)]<u){b=Math.max(m+1,Math.min(b,t+6*rnd()));break}return b} // 저녁·식당 쉬는 때에 손님이 줄어드는 만큼 일찍 일어남
  // 걸어온 무리는 지하 1층~2층부터, 차로 온 무리는 주차장 승강기로 위층부터
  const list=[...F.values()],L=F.get('1F'),low=f=>f===L||f.k===L?.up||f.k===L?.down,size=[1,...new Set(floors.flatMap(f=>Object.keys(f.sizes).map(Number)))].filter((n,i,a)=>a.indexOf(n)===i)
  const settle=(u,k,m,by)=>{const f=F.get(k),row=add(u,{k,a:m,b:want(f,m),by,out:null,act:'stay'});held(f,u.n,1);ends[Math.max(slot(m)+1,slot(row.b))].push(u);u.left--;u.wait=5;return row}
  const go=(u,m)=>{const r=u.rows.at(-1),f=F.get(r.k);if(r.act==='stay')held(f,u.n,-1)}
  // 에스컬레이터로 몇 층을 이어 감: 사이 층은 지나는 줄(pass)로 남김. 이어지지 않거나 climb 층보다 멀면 승강기. 돌려주는 값 = 닿는 때
  const chain=(a,b)=>{for(const way of ['up','down']){const L=[];let k=a;while(L.length<climb&&(k=F.get(k)?.[way])){if(k===b)return L;L.push(k)}}return null}
  const move=(u,m,to,m1=1e9)=>{const r=u.rows.at(-1),L=rnd()<.92&&chain(r.k,to);if(!L){r.out='승강기';return [Math.min(m+HOP,m1),'승강기']}
   r.out='에스컬';let t=m+HOP;if(t+L.length*(step*SEC+HOP)>=m1){r.out='승강기';return [m1,'승강기']}
   for(const k of L){add(u,{k,a:t,b:t+step*SEC,by:'에스컬',out:'에스컬',act:'pass'});t+=step*SEC+HOP}return [t,'에스컬']}
  // 집으로: 차로 온 무리는 승강기로 주차장, 걸어온 무리는 1층을 지나 문으로
  const home=(u,m)=>{const r=u.rows.at(-1);u.end=m;if(r.k==='1F'){r.out=u.car?'승강기':'문';return}
   if(u.car)r.out='승강기';else{const [a,by]=move(u,m,'1F'),q=add(u,{k:'1F',a,b:a+pass*SEC,by,out:'문',act:'pass'});u.end=q.b}}
  // 그 층에 n 명 무리가 모자란 수(음수 = 넘침)
  const lack=(f,n,m)=>m>=f.h5||m<f.h0?-99:room(f,n,m)-f.here[n]
  // 한 층을 마친 무리가 갈 층: 이어진 에스컬레이터 층을 먼저, 넘쳐도 slack(5 %)까지는 받음. 안 가 본 층만
  function choose(u,m){const r=u.rows.at(-1);let best=null,top=0;for(const q of floors){const f=F.get(q.k),all=room(f,u.n,m),gap=lack(f,u.n,m);if(all<.5||gap<=-99||gap<=0&&(gap<-Math.max(1,all*.15)||f.n1+u.n>f.n*f.free[i0(m)]*(1+slack))||u.rows.some(q=>q.k===f.k&&q.act==='stay'))continue;const v=(near(r.k,f.k)?14:chain(r.k,f.k)?5:1)*(.2+rnd())*Math.sqrt(all)*(gap>0?1.6:.7);if(v>top){top=v;best=f}}return best}
  for(let i=0;i<N;i++){const m=T0+i*STEP;if(i%60===59)yield
   const free=[];for(const u of ends[i]){u.rows.at(-1).b=m;go(u,m);if(u.left>0&&m<1195)free.push(u);else home(u,m)}
   const f0=(u,d)=>held(F.get(u.rows.at(-1).k),u.n,d)
   for(const u of free){const f=choose(u,m);if(!f){if(u.wait-->0){const j=i+4;u.rows.at(-1).b=T0+j*STEP;f0(u,1);ends[Math.min(N,j)].push(u)}else home(u,m);continue}const [a,by]=move(u,m,f.k,f.h[2]-1);settle(u,f.k,a,by)}
   for(const n of size)for(let j=0;j<list.length;j++){const f=list[(j*7+i)%list.length];if(m>=f.h5||m<f.h0)continue;const full=f.all[n]*f.free[i]
    for(let gap=Math.floor(full-f.here[n]-full*slack*.5+.5);gap>0;gap--){ // 빈 자리는 새로 온 무리. 2 %는 옮겨 올 사람 몫으로 비워 둠
     const u={id:units.length+1,n,car:rnd()<(low(f)?car*.4:Math.min(1,car*1.35)),rows:[],left:trips[Math.floor(rnd()*trips.length)],start:m,end:0};units.push(u)
     if(f===L)settle(u,'1F',m,u.car?'승강기':'문')
     else if(u.car)settle(u,f.k,m,'승강기')
     else{const a=m-pass*SEC-HOP,by=(f.k===L.up||f.k===L.down)&&rnd()<.85?'에스컬':'승강기';u.start=a;add(u,{k:'1F',a,b:m-HOP,by:'문',out:by,act:'pass'});settle(u,f.k,m,by)}}}}
  const b=book(units,floors);b.lobby=list.map(f=>{const A=new Float32Array(N);for(const {u,r} of b.rows(f.k))if(r.act==='pass')for(let i=i0(r.a);i<i0(r.b);i++)A[i]+=u.n;
   const C=new Float32Array(N+1),W=80;for(let i=0;i<N;i++)C[i+1]=C[i]+A[i];return A.map((v,i)=>{const a=Math.max(0,i-W),z=Math.min(N,i+W+1);return (C[z]-C[a])/(z-a)})}) // 앞뒤 20분 평균: 되풀이마다 물결 자리가 바뀌므로 고른 값에 맞춤
  return b}
 function book(units,floors){
  const by=new Map(floors.map(f=>[f.k,[]]));for(const u of units)for(const r of u.rows)by.get(r.k)?.push({u,r});for(const L of by.values())L.sort((a,b)=>a.r.a-b.r.a)
  return {units,floors,on(k,m){const L=by.get(k)||[],out=[];for(const q of L){if(q.r.a>m)break;if(m<q.r.b)out.push(q)}return out},where(u,m){const r=u.rows.find(r=>r.a<=m&&m<r.b);return r?r.k:m<u.start||m>=u.end?'OUT':'LIFT'},rows:k=>by.get(k)||[],drop(r){for(const L of by.values()){const i=L.findIndex(q=>q.r===r);if(i>=0){L.splice(i,1);return}}},/* 줄의 때나 층이 바뀜: 그 층 목록에서 자리를 다시 잡음 */move(u,r){this.drop(r);const L=by.get(r.k);if(!L)return;let i=L.length;while(i&&L[i-1].r.a>r.a)i--;L.splice(i,0,{u,r})},people:units.reduce((n,u)=>n+u.n,0)}}
 return {make,steps,crowd,FLOORS,SEC,HOP,ORDER}
})()
if(typeof module!=='undefined')module.exports=Daybook

// 층을 떠났다 돌아와도 같은 사람이 이어 살게(광수 12/27 20:38 "2층 보다가 3층 보다가 다시 2층 보면 그 500명이 똑같이 움직일 거야").
// 층을 닫을 때 손님마다 '지금 어디서 무엇을 · 몇 초 남았나 · 다음 볼일'을 한 줄로 적고 엔진은 버림. 안 보는 동안은 계산하지 않음.
// 다시 열 때 흐른 초만큼 일을 하나씩 넘긴 뒤(일 하나 = 셈 한 번, 20 Hz 로 돌리지 않음), 새 엔진의 손님을 그 자리에 놓음. 놓는 자리는 벽·겹침·찬 자리를 엔진의 검사로 봄.
// 번호·얼굴·옷·산 물건은 identity36.js 가 그대로 가짐. 기본 켬 — 끄기 &life27=0. 설계·상태·남은 일 docs/사람이어지기_설계.md, 검사 tools/life_check.cjs · life_ride.cjs · life_look.py
const Life27=globalThis.Life27=(()=>{
 const book=new Map(),stats={saved:0,resumed:0,ms:0,last:null},FLOORS=/^(B1|\d+F)$/
 const on=()=>!globalThis.location||!/[?&]life27=0(&|$)/.test(globalThis.location.search||'')/* 화면 없는 시험(node)에서는 늘 켬 */
 let T=0,wired=null
 // 흐른 초 = 그동안 보고 있던 층의 사람들이 걸은 초와 같음(identity36 elapsed 와 같은 규칙): 보통은 화면 시계 차이 그대로, 시계를 늦춰 보여 주는 때(개점·폐점 앞뒤)는 실제 걸은 초.
 // 멈춘 동안은 안 흐르고, 시계를 건너뛰면 그만큼 흐른 것으로 봄
 let last=null
 const tide=(dt=0)=>{const A=globalThis.Day33;if(A?.now==null){T+=dt;return T}const c=civil(),d=last==null?0:Math.max(0,c-last);last=c;T+=A.easy&&A.speed<=1?Math.max(dt,d):d;return T} // 사람이 걸은 초의 시계
 const clock=()=>tide(),since=rec=>clock()-rec.clock
 function wire(){const A=globalThis.Day33;if(!A?.advance||wired===A)return;wired=A;tide();const old=A.advance;A.advance=function(dt){const r=old.call(this,dt);tide(!A.paused&&dt>0?Math.min(dt,1):0);return r}}
 const day=()=>{const A=globalThis.Day33;return A?.now==null?0:Math.floor((A.now-240)/1440)},civil=()=>{const A=globalThis.Day33;return A?.now==null?0:A.now*(A.data?.seconds||600)/1440}
 // 그 층이 문 연 지 15분 뒤부터 닫기 15분 전까지만(식당가·라운지는 백화점보다 늦게까지). 그 밖에는 원래 방식
 const open=key=>{const m=globalThis.Day33?.minute;if(m==null)return true;const h=globalThis.Audit36?.on&&globalThis.Audit36.hours?.(key)||[630,0,1200];return m>=h[0]+15&&m<h[2]-15}
 const kept=a=>!!(a.fam6||a.wheel36||a.kid6),odd=a=>kept(a)||a.swap36,mans=a=>a.role==='guest'||a.role==='employee'
 // 실제로 돌린 층과 줄·출구 붐빔이 같아지게 맞춘 값(tools/life_check.cjs --비율)
 const BUY=()=>+(globalThis.LIFE_BUY??.35),LEAVE=()=>+(globalThis.LIFE_LEAVE??.4)
 const who=a=>a.person34??a.id
 const hyp=Math.hypot
 const gate=(a,q)=>q&&a.role==='guest'?{id:q.id,type:q.type,path:[q.path.at(-1)],who:looks(a)}:null
 const plate=(a,E)=>{const m=a.meal6||a.food8;return m?{dish:m.dish,amt:m.amt,water:m.water??1,shop:m.shop?.s?E.shopAt(m.shop.s):-1}:null}
 function save(key,sim){
  book.delete(key);if(!on())return false;wire();const f=sim?.frames?.[key],E=sim?.life27
  if(!E||!f?.p.auto||!FLOORS.test(key)||!open(key))return false
  newday();for(const a of sim.roster)if(a.identity36!=null)faces.set(a.identity36,looks(a))
  if(dayOn()&&sheet&&sheetDay===day()){const gone=new Set(),I36=id36(),off=(a,q,L=[a])=>{const u=tie.get(a.identity36)||(q?.path&&I36.records.get(a.identity36)?.actor===a?adopt(L,key,minute()):null);if(u&&q?.path&&!gone.has(u)){gone.add(u);reroute(u,key,minute(),q)}} // 타고 가던 중에 층을 닫음: 그 문으로 간 것으로
   for(const a of sim.roster)if(!a.f&&!a.convoy27&&a.ride6?.out)off(a,a.ride6.port)
   for(const C of f.crews27||[])if(C.phase==='out'&&C.list.some(a=>!a.f))off(C.list[0],C.port,C.list)}
  if(dayOn()&&sheet&&sheetDay===day())settle(key,sim,E.random)
  const now=E.time,rows=new Map(),groups=[],room=(x,y)=>{let b=null,d=1e9;for(const v of f.visits){const k=(v.q[0]-x)**2+(v.q[1]-y)**2;if(k<d){d=k;b=v}}return b?.room??null},scene=a=>a.scenePlan?f.p.upper?.choices?.indexOf(a.scenePlan)??-1:a.play6?f.p.upper?.choices?.findIndex(c=>c.name===a.play6.name)??-1:-1
  for(const a of sim.roster){
   if(!mans(a)||a.party29||a.convoy27)continue
   if(odd(a)&&!a.swap36){rows.set(who(a),null);continue}
   const s=a.state,r={act:'walk',go:false,left:1+Math.max(0,Math.min(40,(a.due-now)||0)),x:a.x,y:a.y,a:a.a,to:null,todo:Math.max(0,a.todo||0),trip:a.trip?{room:a.trip.room,left:Math.max(0,a.trip.left||0),buy:!!a.trip.buy}:null,ate:!!a.ate,fed:a.ate&&a.ateAt!=null?now-a.ateAt:0,sold:0,steps:0,crew:a.role==='employee'}
   const left=lo=>Number.isFinite(a.due)?Math.max(lo,a.due-now):8,shop=a.s||(a.meal6?.shop?.s)||a.eatery6
   if(!a.f){r.act='out';r.left=s==='outside'?Math.max(.5,a.due-now):4;r.back=s==='liftIn'||s==='rideIn';if(s==='rideOut')r.exit=gate(a,a.ride6?.port)}
   else if(a.wc33){r.act='walk'}
   else if(a.tap7){r.act='eat';r.v=f.open.indexOf(a.tap7.v);r.left=a.tap7.keep;r.meal=plate(a,E)} // 물 뜨러 간 사람: 자리는 그대로 맡아 둠
   else if(s==='eat'||s==='returnWait'&&a.chair>=0||s==='billWait'){r.act='eat';r.v=f.open.indexOf(a.slot);r.left=s==='eat'?left(.6):.6;r.meal=plate(a,E);if(s!=='eat'&&r.meal)r.meal.amt=0}
   else if(s==='toTable'||s==='menu'){r.act='menu';r.go=s==='toTable';r.v=f.open.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.left=r.go?travel(r,r.to):8}
   else if(s==='toSeat'){r.act='eat';r.go=true;r.v=f.open.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.left=travel(r,r.to);r.meal=plate(a,E)}
   else if(/^(return|rackWait|returnWait|giveBack)$/.test(s)){r.act='tray';const o=a.rack||f.returns[0];if(o)r.to=o.line[0].slice(0,3);r.go=s!=='giveBack';r.left=r.go&&o?travel(r,r.to):1.5;r.meal=plate(a,E)}
   else if(/^(bell|findBell|passWait|collect|pickup)$/.test(s)&&shop){r.act='bell';r.shop=E.shopAt(shop);r.v=a.slot?shop.wait.indexOf(a.slot):-1;r.left=(s==='bell'||s==='pickup'?left(.6):3)+3;r.meal=plate(a,E)}
   else if(a.showEnd&&(s==='sit'||s==='toBench')){r.act='show';r.go=s==='toBench';r.v=f.rests.indexOf(a.slot);r.to=a.slot?.q.slice(0,3);r.end=a.showEnd-now;r.left=r.go?travel(r,r.to):Math.max(.6,r.end)}
   else if(a.v36||a.o35||/^(browse|look|xSale|hands7|xTake|xTakeCart|xWait|xPark)$/.test(s)||a.serve26){
    r.act='look';r.go=!!a.goal;r.v=f.visits.indexOf(a.slot);r.touch=a.touch7&&!(a.touch7.door>=0)?E.touch.spots.indexOf(a.touch7):-1;r.scene=scene(a)
    if(a.goal)r.to=[a.goal[0],a.goal[1],a.goal[2]||0]
    r.trip??={room:room(a.x,a.y),left:0,buy:!!(a.hand7||a.basket7||a.cart7)};if(a.hand7||a.basket7||a.cart7)r.trip.buy=true
    r.left=r.go?travel(r,r.to):Math.min(r.scene>=0?60:20,Math.max(.6,left(.6)))
   }else if(/^(approach|queue|line|pay|bag|help|order)$/.test(s)&&a.s){
    r.act=a.s.food&&!a.s.table?'food':'till';r.shop=f.shops.indexOf(a.s);r.place=a.s.fifo.indexOf(a);r.left=(s==='pay'||s==='bag'||s==='order'?Math.max(1,a.due-now):6)+9*Math.max(0,r.place<0?a.s.fifo.length:r.place)
    if(s==='approach'){r.go=true;r.to=a.s.queue.at(-1).slice(0,3);r.left=travel(r,r.to)} // 줄까지 아직 걸어가는 중: 먼 데서 갑자기 음식을 들고 있지 않게
   }else if(/^(toBench|sit)$/.test(s)){r.act='sit';r.go=s==='toBench';r.v=f.rests.indexOf(a.slot);r.seat=r.v<0?f.open.indexOf(a.slot):-1;r.scene=scene(a);r.to=a.slot?.q?.slice(0,3);r.left=r.go?travel(r,r.to):left(.6);if(!r.to){r.act='walk';r.go=false}}
   else if(/^(meet|waitPair|chat)$/.test(s)&&a.pair){r.act='chat';r.pair=f.pairs.indexOf(a.pair);r.side=a.pair.list.indexOf(a);r.go=s!=='chat';r.to=a.pair.pair[r.side];r.left=s==='chat'?Math.max(.6,a.due-now):6}
   else if(s==='consult'||s==='fitting'){r.act='consult';r.go=s==='fitting';r.v=f.desks.indexOf(a.slot);r.to=a.slot?.seat;r.left=r.go?travel(r,r.to):left(.6)}
   else if(/^(gate|liftWait|ride)$/.test(s)){r.act='leave';r.go=true;r.port=a.slot?.id;r.to=a.slot?.out?.slice(0,3);r.left=(r.to?travel(r,r.to):3)+(s==='liftWait'?4:0);if(a.slot?.path)r.exit=gate(a,a.slot)}
   else if(a.goal){r.go=true;r.to=[a.goal[0],a.goal[1],a.goal[2]||0];r.left=travel(r,r.to)}
   if(!r.to)r.go=false
   if(a.origin38)r.extra=looks(a) /* 거리에서 정문으로 걸어 들어온 사람: 새로 연 1층 명부에는 없으므로 모습을 같이 적음 */
   r.was=r.act;r.at0=[r.x,r.y];rows.set(who(a),r)
  }
  for(const C of f.crews27||[]){const a=C.g?.lead||C.list.find(a=>a.f),q=C.port,at=a?[a.x,a.y,a.a]:(q?.out||C.q?.into||[0,0,0]),rode=C.phase==='out'&&C.list.some(a=>!a.f);groups.push({ids:C.list.map(who),x:at[0],y:at[1],a:at[2]||0,list:[],speed:C.speed,kind:C.kind,exit:rode?{id:q.id,type:q.type,path:[q.path.at(-1)],who:C.list.map(looks)}:null})}
  for(const g of f.party29?.groups||[])if(!g.crew27)groups.push({kind:g.kind,ids:g.list.map(who),x:g.lead.x,y:g.lead.y,a:g.heading,list:g.list.map(a=>[a.x,a.y,a.a]),speed:g.speed})
  book.set(key,{clock:clock(),day:day(),rows,groups});stats.saved++
  return true
 }
 const SLOW=()=>+(globalThis.LIFE_SLOW??2.8),travel=(r,q)=>q?.6+SLOW()*hyp(q[0]-r.x,q[1]-r.y)/1.02:1 // 돌아가는 길·비켜 서기·매장 입구 기다림까지 친 걸음(엔진을 돌려 잰 값)
 // ── 흐른 초만큼 일을 넘김. 고르는 규칙과 비율은 sim.js plan() 과 같음. seats = 지금 밥자리에 있는 사람 수(모두가 같이 셈)
 function evolve(r,dt,f,E,rnd,did={},seats={n:0}){
  const n=f.nav,part=n.part?(q,s=q[3]??-1)=>{const i=n.nearest(q[0],q[1],1.6,s,s>=0?.18:0);return i<0?-1:n.part[i]}:null,mine=part?part([r.x,r.y]):0
  const near=q=>!part||mine<0||part(q)===mine
  const pick=(L,at)=>{if(!L.length)return null;if(!part)return L[Math.floor(rnd()*L.length)];for(let i=0;i<12;i++){const v=L[Math.floor(rnd()*L.length)];if(near(at?at(v):v))return v}return null}
  const eating=k=>k==='eat'||k==='menu'||k==='food'||k==='bell'
  const send=(act,to,left,x={})=>{seats.n+=eating(act)-eating(r.act);Object.assign(r,{v:-1,touch:-1,shop:-1,port:null,pair:-1,scene:-1,seat:-1,meal:null,place:null},x,{act,to,go:true,fx:r.x,fy:r.y});r.total=r.left=travel(r,to)+(left||0)}
  const good=v=>!v.only&&!v.reserved38&&!n.shut37?.(v.q[0],v.q[1]),up=f.p.upper,A=f.life27||={walk:null,sit:f.rests.filter(v=>!v.hall&&good(v)),foods:null,room:new Map()}
  A.foods||=f.shops.filter(o=>o.food&&!o.shut&&E.order(f,o))
  const looking=room=>{let L=A.room.get(room);if(!L)A.room.set(room,L=f.visits.filter(v=>v.room===room&&v.only!=='X'));const v=pick(L,v=>v.q);if(!v)return false;send('look',v.q,0,{v:f.visits.indexOf(v)});return true}
  const walk=()=>send('walk',pick(f.p.walk)||[r.x,r.y,0])
  const time=()=>-dt // 지금(이어 놓는 때)을 0 으로 본 때
  function show(){const o=up.performance,S=o.schedule37,t=time(),q=S?S.find(z=>t>=z.entry&&t<=z.begin+12):o.live===false?null:{begin:Math.floor(t/o.period)*o.period+o.begin,end:Math.floor(t/o.period)*o.period+o.end};if(!q||t>q.begin+12||r.seen===q.end||rnd()>.86)return false
   const v=pick(f.audience.filter(v=>!v.only),v=>v.q);if(!v)return false;r.seen=q.end;send('show',v.q,0,{v:f.rests.indexOf(v),until:q.end});return true}
  function dine(){const o=pick(A.foods,o=>o.pickup);if(!o)return false
   if(o.table){const v=pick(o.slots.filter(good),v=>v.q);if(!v)return false;send('menu',v.q,0,{v:f.open.indexOf(v),shop:f.shops.indexOf(o)})}else send('food',o.queue.at(-1),0,{shop:f.shops.indexOf(o)})
   r.ate=true;return true}
  function next(){
   r.steps++
   const t=r.trip
   if(t){if(t.left-->0&&looking(t.room))return;r.trip=null
    if(t.buy&&rnd()<BUY()){const L=f.shops.filter(o=>o.retail&&o.room===t.room),s=pick(L,s=>s.queue[0]);if(s){send('till',s.queue.at(-1),0,{shop:f.shops.indexOf(s)});return}}}
   if(r.crew&&f.key==='15F'&&rnd()<.74){const v=pick(E.deskSeats(f),v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(r.todo--<=0&&!r.stay&&rnd()<LEAVE()){const L=f.moves.filter(q=>q.out),q=pick(L,q=>q.out);if(q){send('leave',q.out,3,{port:q.id});return}}
   if(f.audience&&show())return
   if(f.outing&&!r.crew&&rnd()<.11){const v=pick(f.outing.filter(good),v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(up&&rnd()<(f.b?.33:.69)){const L=A.scenes||=up.choices.map((c,i)=>[c,i]).filter(([c])=>!/show|worker/.test(c.flags)&&c.points.length);const e=pick(L,([c])=>{const k=c.points[0];return (k<0?f.rests[-1-k]:f.visits[k])?.q||[0,0]})
    if(e){const P=e[0].points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(v=>v&&good(v)),v=pick(P,v=>v.q);if(v){const sit=v.q[3]>=0;send(sit?'sit':'look',v.q,0,{v:(sit?f.rests:f.visits).indexOf(v),scene:e[1]});return}}}
   const roomy=f.open.length>=60&&seats.n<f.open.length*.45,K=[['food',A.foods.length&&(!r.ate||(r.fed||0)>45&&roomy)&&f.open.length?(seats.n<f.open.length*.56?3.2:.12):0],['shop',f.rooms.length?.46:0],['stall',f.stalls.length?.10:0],['consult',f.desks.length?.12:0],['rest',A.sit.length?(f.rooms.length?.07:.22):0],['walk',f.rooms.length?.13:.24]]
   let k=rnd()*K.reduce((s,q)=>s+q[1],0),name='walk';for(const [q,w] of K)if((k-=w)<0){name=q;break}
   if(name==='food'&&dine())return
   if(name==='stall'){const s=pick(f.stalls.filter(s=>!s.lane7&&s.sequence[0]!=='pay'||f.key!=='1F'),s=>s.queue[0]);if(s){send('till',s.queue.at(-1),0,{shop:f.shops.indexOf(s)});return}}
   if(name==='consult'){const v=pick(f.desks,v=>v.seat);if(v){send('consult',v.seat,0,{v:f.desks.indexOf(v)});return}}
   if(name==='rest'){const v=pick(A.sit,v=>v.q);if(v){send('sit',v.q,0,{v:f.rests.indexOf(v)});return}}
   if(name!=='shop')return walk()
   let sum=f.rooms.reduce((n,q)=>n+(q.width||1),0)*rnd(),q=f.rooms.at(-1);for(const o of f.rooms)if((sum-=o.width||1)<0){q=o;break}
   r.trip={room:q.room,left:Math.floor(rnd()*4),buy:rnd()<.72};if(!looking(q.room))walk()
  }
  // 다 와서 그 일을 하는 동안
  const stay=()=>{const g=E.gTime,s=f.shops[r.shop];switch(r.act){
   case 'look':return r.scene>=0?up.choices[r.scene].seconds+1.6:g('look')
   case 'sit':return r.scene>=0?up.choices[r.scene].seconds+1.6:g('sit')+(r.crew&&f.key==='15F'?180+rnd()*300:f.rests[r.v]?.out8?40+60*rnd():0)
   case 'show':return Math.max(.6,(r.until??0)-time())
   case 'consult':return g('consult')
   case 'till':return 6+g('pay')+(s?.food?0:g('bag'))
   case 'food':return 8+g('order')+g('pay')
   case 'bell':return g('bell')+4+g('pickup')
   case 'menu':return 12+7*rnd()
   case 'eat':return g('eat')+(E.food?.plant?40+90*rnd():0)+(f.open.length>=60&&seats.n<f.open.length*.45?70+130*rnd():0)/* 자리가 넉넉하면 더 앉아 있음(sim.js linger9) */
   case 'tray':return g('giveBack')
   case 'chat':return g('chat')}return g('view')}
  // 한 가지 일에 이어지는 다음 일(주문 → 음식 받기 → 먹기 → 식판 내기·계산). 없으면 새로 고름
  function follow(){const s=f.shops[r.shop];r.go=false
   if(r.act==='food'&&s){seats.n+=0;r.act='bell';r.v=-1;r.steps++;r.left=stay();return true}
   if(r.act==='bell'&&s){const L=(s.slots.length?s.slots:f.open.filter(v=>!v.shop)).filter(good),v=pick(L,v=>v.q);if(!v)return false;r.steps++;send('eat',v.q,0,{v:f.open.indexOf(v),shop:f.shops.indexOf(s)});return true}
   if(r.act==='menu'){r.act='eat';r.meal=null;r.steps++;r.whole=r.left=stay();return true}
   if(r.act==='eat'){const o=f.open[r.v]?.shop;r.ate=true;r.fed=0;if(o?.table){r.steps++;send('till',o.queue.at(-1),0,{shop:f.shops.indexOf(o)});return true}
    if(f.returns.length){r.steps++;let b=null,d=1e9;for(const q of f.returns){const k=hyp(q.q[0]-r.x,q.q[1]-r.y)+8*rnd();if(k<d){d=k;b=q}}send('tray',b.line[0],0);return true}}
   return false}
  for(let i=0;i<600&&dt>0;i++){
   if(r.fed!=null)r.fed+=Math.min(dt,r.left);if(r.left>dt){r.left-=dt;break}
   dt-=r.left
   if(r.go){ // 다 왔음 → 그 일을 함
    r.x=r.to[0];r.y=r.to[1];r.a=r.to[2]||0;r.go=false;did[r.act]=(did[r.act]||0)+1
    if(r.act==='leave'){r.act='out';r.gone=true;r.via=f.moves.find(q=>q.id===r.port&&q.out);r.ago=dt;r.sold=0;r.back=false;r.left=E.gTime('outside');continue}
    r.whole=r.left=stay();continue
   }
   if(r.act==='out'){if(!r.door)r.gone=true;r.sold=0;const q=r.door||pick(f.moves.filter(q=>q.into));if(q){r.x=q.into[0];r.y=q.into[1];r.a=q.into[2]||0}r.door=null;r.todo=1+Math.floor(rnd()*(f.b?2:3));r.trip=null;r.ate=false}
   if(r.act==='till'&&!f.shops[r.shop]?.food)r.sold++
   if(!follow())next()
  }
  if(r.go&&r.fx!=null){const u=Math.max(0,Math.min(1,1-r.left/r.total));r.x=r.fx+(r.to[0]-r.fx)*u;r.y=r.fy+(r.to[1]-r.fy)*u}
  else if(r.go){const d=hyp(r.to[0]-r.x,r.to[1]-r.y),w=Math.min(d,Math.max(0,d-(r.left-.6)*1.02/SLOW())),u=d>1e-6?w/d:0;r.x+=(r.to[0]-r.x)*u;r.y+=(r.to[1]-r.y)*u}
 }
 // ── 볼일이 끝나 나간 사람과 새로 온 사람. 층의 사람 수는 그대로 두고 그 자리의 사람(번호·얼굴·옷·짐)만 바뀜.
 // 나간 사람은 '오가는 사람' 목록에 남음: 어느 문으로 탔는지 → 갈 층(dest)과 닿는 때(at). 그 층을 보면 그 문에서 나오고, 아니면 볼일을 마친 뒤 다른 층의 새 손님으로 나옴. 목록에 맞는 사람이 없으면 밖에서 새 손님이 옴.
 const KEEP='face6 work6 work7 look stature build stride swing speed seed sway bob age29 body6 wear6 paint6'.split(' '),pool=[],level=k=>/^B/.test(k)?1-k.slice(1):+k.slice(0,-1),SHUT=/^(B[2-5]|14F|15F)$/ // 로비·주차장, 직원 층
 let minted=0,poolDay=0;const rides=[] // 최근에 층을 옮긴 사람(시험이 문이 맞는지 봄)
 const id36=()=>globalThis.Identity36?.current,HOP=9 // 타고 가서 내리는 데 드는 초
 // ── 일정표(daybook.js): 누가 몇 시에 어느 층에 있나를 아침에 정해 둠. 무리(unit)는 처음 눈에 띌 때 그 자리 사람의 번호를 가짐(u.ids). 기본 켬(12/30) — 끄기 &day27=0
 const dayOn=()=>on()&&typeof Daybook!=='undefined'&&(globalThis.DAY27??!/[?&]day27=0(&|$)/.test(globalThis.location?.search||''))
 let sheet=null,sheetDay=-1;const cast27=new WeakSet() /* 일정표 사람을 놓은 엔진 */;let faceDay=-1;const tie=new Map(),faces=new Map() // 번호 → 무리 · 안 보이는 동안의 모습
 const minute=()=>globalThis.Day33?.minute??900+T*Daybook.SEC
 const newday=()=>{if(faceDay!==day()){faceDay=day();faces.clear()}} // 모습 장부는 하루치. 첫 층을 보는 동안 떠난 사람의 모습도 남게, 닫을 때가 아니라 그날 처음 쓸 때 비움(닫을 때 비우면 그 사람이 다음 층에 나올 때 오류로 모두 꺼졌음, 12/30)
 function plan(){if(!dayOn())return null;newday();if(sheet&&sheetDay===day())return sheet;sheetDay=day();tie.clear()
  const t0=globalThis.performance?.now?.()||0,g=job?.key===want()?job.g:Daybook.steps(ask());job=null;let r;while(!(r=g.next()).done);sheet=r.value;stats.sheet=Math.round((globalThis.performance?.now?.()||0)-t0);return sheet}
 // 하루 표는 처음 층을 열기 전에 미리, 한 번에 5 ms 씩 나눠 셈해 둠(한꺼번에 셈하면 첫 층이 0.5초 늦게 열림). 덜 됐을 때 층을 열면 남은 만큼만 그때 셈함
 let job=null;const ask=()=>({floors:Daybook.FLOORS.map(f=>({...f,h:globalThis.Audit36?.hours?.(f.k)||f.h})),stay:360,ramp:45/* 끈 판(audit36 entry)과 같이 문 연 뒤 45분에 참 */,seed:((globalThis.Day33?.seed||1)*31+day()*7919)>>>0||1}),want=()=>{const o=ask();return o.seed+'/'+o.floors.map(f=>f.h.join()).join()}
 function warm(n=0){if(!globalThis.document||!dayOn()||sheet&&sheetDay===day())return;if(globalThis.Day33?.now==null){if(n<600)setTimeout(warm,250,n+1);return}
  const k=want();if(job?.key!==k)job={key:k,g:Daybook.steps(ask())};const t=performance.now();while(performance.now()-t<5)if((job.r=job.g.next()).done){sheet=job.r.value;sheetDay=day();tie.clear();job=null;return}
  setTimeout(warm,12)}
 globalThis.setTimeout?.(warm,400)
 const row=(u,k,m)=>u.rows.find(r=>r.k===k&&r.a<=m&&m<r.b)||null
 const bind=(u,ids)=>{u.ids=ids;for(const id of ids)tie.set(id,u)}
 // 이 층에 곧 올(또는 와 있어야 하는데 자리가 없던) n 명 무리
 function due(P,key,n,m,way=null,L=P.rows(key)){let best=null,d=1e9;for(const {u,r} of L){if(r.a>m+18)break;if(u.n!==n||u.gone||u.on===key||u.ids?.some(id=>id36()?.records.get(id)?.actor)||r.b<m+6||r.act!=='stay')continue;const q=(r.a>=m-3?Math.abs(r.a-m-3):20+m-r.a)+(way&&(r.by==='에스컬')!==(way==='escalator')?12:0)/* 나간 문과 같은 종류로 올 무리 먼저: 에스컬레이터로 나간 만큼 승강기로만 들어오면 승강기 앞에 몰림 */;if(q<d){d=q;best={u,r}}}return best}
 const last27=k=>(globalThis.Audit36?.hours?.(k)||[0,0,1200])[2],cut=(u,i)=>{for(const r of u.rows.splice(i))sheet.drop(r)}
 // i 번째 줄부터 d 분 뒤로 밈. 닫을 때가 다 된 층은 그만두고 집으로
 function slide(u,i,d){for(let j=i;j<u.rows.length;j++){const q=u.rows[j];q.a+=d;q.b+=d;const z=last27(q.k);if(q.a>=z-8){cut(u,j);break}q.b=Math.min(q.b,z-1);sheet.move(u,q)}
  if(!u.rows.length){u.gone=true;u.end=minute()}else u.end=Math.max(u.end,u.rows.at(-1).b)}
 // 층을 닫을 때: 본 것이 먼저. 일정으로는 벌써 나갔어야 하는데 아직 여기 있는 무리는 나갈 때를 뒤로 미루고(한 층 머무는 시간 안에 고르게),
 // 일정으로는 와 있어야 하는데 자리가 없어 못 나온 무리는 그 무리가 나가는 때에 오는 것으로 함 → 돌아왔을 때 보던 사람이 까닭 없이 사라지거나 못 보던 사람이 무더기로 서 있지 않고, 사람 수도 그대로
 function settle(key,sim,rnd){if(!cast27.has(sim))return // 일정표 사람을 놓지 않은 층(문 닫는 때 따위): 여기서 맞추면 그 층 무리가 모두 '못 온 무리'로 뒤로 밀려 층이 텅 비었음
  const I=id36(),m=minute(),here=new Set(),late=[];for(const a of sim.roster){const u=tie.get(a.identity36);if(u&&!u.gone&&u.on===key&&I.records.get(a.identity36)?.actor===a)here.add(u)}
  for(const u of here){const i=u.rows.findLastIndex(r=>r.k===key&&r.a<=m+HOP*Daybook.SEC+.05);if(i<0)continue;const r=u.rows[i];if(r.b>m+1)continue
   const b=Math.min(last27(key)-1,m+Daybook.SEC*(4+(r.act==='pass'?25:360)*rnd())),d=b-r.b;if(d<=0)continue;r.b=b;slide(u,i+1,d);u.end=Math.max(u.end,b);late.push(u)}
  for(const {u,r} of sheet.on(key,m).slice()){if(here.has(u)||u.gone||u.on||u.ids?.some(id=>I.records.get(id)?.actor))continue
   const i=u.rows.indexOf(r),j=late.findIndex(v=>v.n===u.n),v=j<0?null:late.splice(j,1)[0],at=v?v.rows.findLast(q=>q.k===key).b+HOP*Daybook.SEC:m+Daybook.SEC*(6+150*rnd()),d=at-r.a,w=u.rows[i-1]
   if(w&&!w.done&&w.k!==key&&w.b+d<last27(w.k)-1){w.b+=d}/* 그동안은 앞 층에 더 있음 */slide(u,i,d)}}
 // 보고 있던 무리가 일정과 다른 때·다른 길로 나감: 본 것이 먼저이므로 뒤 일정을 거기에 맞춤
 function reroute(u,key,m,port,dest=null){
  u.on=null;let i=u.rows.findIndex(r=>r.k===key&&r.a<=m+HOP*Daybook.SEC&&m<=r.b+200&&!r.done)
  // 일정에 없는 층에서 나감(층을 바꾸는 1.5초 사이 두 층 손님이 번호를 맞바꾸면 생김, identity36 pairRooms): 이 층에 있던 줄을 새로 끼움.
  // 전에는 맨 끝 줄(아직 안 온 때)을 '지난 줄'로 적어, 뒤에 그 줄의 때만 바뀌고 층 목록에서는 자리를 안 옮겨 목록 차례가 깨졌음 → 그 뒤 사람을 못 세어 2층이 307명에서 18명으로 비어 보임(12/30)
  if(i<0){i=u.rows.findIndex(r=>r.b>m);if(i<0)i=u.rows.length;const p=u.rows[i];if(p&&p.a<m){p.b=m-.02;p.done=true;i++}u.rows.splice(i,0,{k:key,a:m-.01,b:m,by:'승강기',out:null,act:'stay'})}
  const r=u.rows[i];r.b=Math.max(r.a+.01,m);r.done=true;const next=u.rows[i+1],to=dest||whither(key,port,u.ids?.[0]||u.id)
  if(!to||to==='OUT'){cut(u,u.rows.indexOf(r)+1);u.end=m;u.gone=true;return 'OUT'}
  u.gone=false;u.last={from:key,to,port:port.id,type:port.type,end:port.path?.at(-1)} // 실제로 탄 문: 도착 층에서 이어진 문으로 나오게
  const at=m+HOP*Daybook.SEC,by=port.type==='escalator'?'에스컬':'승강기';r.out=by
  if(next&&next.k===to){const d=at-next.a;for(const q of u.rows.slice(i+1)){q.a+=d;q.b+=d;sheet.move(u,q)}}
  else{const z=(globalThis.Audit36?.hours?.(to)||[0,0,1200])[2],q={k:to,a:at,b:Math.min(z-1,at+Math.max(30,(q=>q?q.b-q.a:0)(next&&u.rows.slice(u.rows.indexOf(next)).find(q=>q.act==='stay')),next?0:60)),by,out:'승강기',act:'stay'};cut(u,u.rows.indexOf(r)+1);u.rows.push(q);u.end=q.b;if(q.b<=q.a){u.rows.pop();u.gone=true;return 'OUT'}}
  sheet.move(u,r);const q=u.rows[i+1];if(q)sheet.move(u,q);return to}
 // 두 층이 겹치는 1.5초 사이 두 층의 손님이 번호를 맞바꿈(identity36 pairRooms): 일정표에도 그 층으로 간 것으로 적음
 function swapped(id,from,to,port){const u=dayOn()&&sheet&&sheetDay===day()&&tie.get(id);if(!u||u.on===to)return;reroute(u,from,minute(),port,to);u.on=to;u.last=null}
 // 일정표에 없던 사람(남는 자리·1층에 걸어 들어온 사람)이 층을 떠남: 그때부터 일정을 가짐
 function adopt(L,key,m){const u={id:sheet.units.length+1,n:L.length,car:false,rows:[],left:0,start:m-30,end:m+90},r={k:key,a:m-30,b:m,by:'승강기',out:null,act:'stay'};u.rows.push(r);sheet.units.push(u);sheet.move(u,r);bind(u,L.map(a=>a.identity36));return u}
 const send=r=>{if(r.actor&&r.actor.identity36===r.id&&!faces.has(r.id))faces.set(r.id,looks(r.actor));r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT'}
 // 적어 둔 모습. 없으면(번호가 맞바뀐 뒤 층이 닫힌 사람) 번호 장부의 얼굴·키 — 없는 채로 입히면 오류로 모두 꺼졌음
 const mien=(id,I)=>{const q=faces.get(id);if(q)return q;const v=I.records.get(id)?.initial,d={};if(v?.face!=null)d.face6=v.face;if(Number.isFinite(v?.height))d.stature=v.height;return {d,own:[]}}
 // 배우 L 의 번호·모습을 무리 u 의 것으로(처음 보이는 무리면 새 번호). 자리 사람이 아직 아무 무리도 아니면(fresh) 그대로 씀
 // idx = 배우 → 장부 자리(cast 가 줌). 번호를 거둔 배우(vac)는 장부에 옛 줄이 남아 있으므로 꼭 새로 입힘
 function wear(L,u,key,I,E,R,idx=null,vac=null){
  const old=L.map(a=>vac?.has(a)?null:I.records.get(a.identity36)),seat=L.map((a,i)=>idx?idx.get(a)??-1:R.people.indexOf(old[i]));if(seat.some(i=>i<0)||u.ids?.some((id,i)=>{const b=I.records.get(id)?.actor;return b&&b!==L[i]}))return null
  if(u.ids&&old.every((r,i)=>r?.id===u.ids[i])){u.on=key;return 'same'}
  if(!u.ids&&old.every(r=>r&&!tie.has(r.id))){bind(u,old.map(r=>r.id));u.on=key;return 'first'}
  L.forEach((a,i)=>{const r=old[i];if(r?.actor===a){faces.set(r.id,looks(a));send(r)}vac?.delete(a)})
  let ids=u.ids,mint=null;if(!ids){ids=L.map(()=>3000000+ ++minted);mint=ids}
  L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],mint?{mint:[ids[i],ids]}:{r:I.records.get(ids[i]),...mien(ids[i],I),row:true}))
  bind(u,L.map(a=>a.identity36));u.on=key;return mint?'mint':'moved'}
 // 층을 열기 전에(game.js open): 그 시각에 층에 있어야 할 손님 수(끈 판과 같은 q.guests)에 일정표를 맞추고, 그만큼 몸을 만듦.
 // 보고 있던 층의 일이 먼저라 뒤 일정을 밀다 보면 안 보는 층이 비거나 넘침 → 아직 아무도 못 본 무리를 빼거나 더해 맞추므로 보던 사람은 안 바뀜
 function crowd(key,q){const P=plan();if(!P||!P.rows(key).length||!open(key)||q.F.closed36||q.F.upper?.staffOnly||!(q.guests>0))return;q.guests=Math.max(4,level27(P,key,minute(),q.guests))}
 let die=1;const roll=()=>((die=(Math.imul(die,1664525)+1013904223)>>>0)/4294967296)
 function level27(P,key,m,want){
  const L=P.on(key,m).filter(q=>!q.u.gone),rec=book.get(key),seen=new Set(rec?.day===day()?[...rec.rows.keys(),...rec.groups.flatMap(g=>g.ids)]:[]),away=seen.size?since(rec):1e9;let n=L.reduce((n,q)=>n+q.u.n,0);const n0=n
  if(n>want){ // 넘침: 아무도 못 본 무리(지나가는 사람부터) → 다른 층에서 본 무리는 늦게 옴 → 곧 나갈 무리가 조금 먼저 나감(떠나 있던 지 1분이 안 되면 5 %까지는 그대로 둠)
   const kind=({u})=>!u.ids?0:!u.ids.some(id=>seen.has(id))?1:2
   for(const {u,r} of L.sort((p,q)=>kind(p)-kind(q)||(q.r.act==='pass')-(p.r.act==='pass')||p.r.b-q.r.b)){if(n<=want)break;if(n-u.n<want-1)continue;const k=kind({u}),i=u.rows.indexOf(r);if(k===2&&(away<10||away<60&&n<=want*1.05))break
    if(!k){u.rows.splice(i,1);P.drop(r);if(!u.rows.length)u.gone=true}else if(k===1)slide(u,i,m+18+40*roll()-r.a);else{const d=m-.01-r.b;r.b=m-.01;r.done=true;slide(u,i+1,d)}
    n-=u.n}
  }
  if(n<want){ // 모자람: 떠나 있던 사이에 들어온 무리를 더함. 크기는 그 층의 일행 비율대로
   const F=P.floors.find(f=>f.k===key),have={};for(const {u} of L)have[u.n]=(have[u.n]||0)+1
   const size=Object.entries(F?.sizes||{}).map(([k,c])=>[+k,c*want/Math.max(1,F.n)]),z=last27(key)
   while(n<want){const S=size.map(([k,c])=>[k,c-(have[k]||0)]).filter(([k,c])=>c>=.5&&n+k<=want).sort((p,q)=>q[1]-p[1])[0],k=S?.[0]||1,a=m-Math.min(100,away*Daybook.SEC)*roll(),b=Math.max(m+1,Math.min(z-1,m+4+110*roll())),u={id:P.units.length+1,n:k,car:true,rows:[],left:0,start:a,end:b},r={k:key,a,b,by:'승강기',out:'승강기',act:'stay'}
    u.rows.push(r);P.units.push(u);P.move(u,r);have[k]=(have[k]||0)+1;n+=k}}
  if(n!==n0){const e=stats.level||={더함:0,뺌:0};if(n>n0)e.더함+=n-n0;else e.뺌+=n0-n}
  return n}
 // 아직 타고 오는 일행: 자리에서 거두어 그 문으로 한 사람씩 들임
 function enterLater(f,E,g,q){const L=f.party29.free(g);for(const a of L)if(a.f){f.nav.remove(a);f.total--;a.f=null}crewEnter(f,E,L,{dest:f.key,at:clock()-q.since,day:q.door},g.kind,g.speed)}
 const portFor=(f,by,from,key)=>{const L=f.moves.filter(q=>q.into&&q.path&&!q.reserve38);if(by==='문')return L.filter(street)
  if(by==='승강기')return L.filter(q=>q.type==='elevator');const up=Math.sign(level(key)-level(from));return L.filter(q=>q.type==='escalator'&&!street(q)&&Math.sign(q.path[0][2])===-up)}
 const cameBy=(f,u,r,key,E)=>{if(u.last?.to===key){const q=door(f,u.last);if(q){for(const id of u.ids||[])rides.push({id,...u.last});if(rides.length>200)rides.splice(0,rides.length-200);u.last=null;return q}}const p=u.rows[u.rows.indexOf(r)-1],L=portFor(f,r.by,p?.k||'1F',key),A=L.length?L:f.moves.filter(q=>q.into&&q.path&&!q.reserve38);return calm27(A,key,E)}
 // 문마다 고르게: 그 문으로 들어오려고 기다리는 사람이 가장 적은 문
 const calm27=(A,key,E)=>{const busy=new Map();for(const {actor:a} of id36()?.rooms.get(key)?.people||[])if(a&&!a.f&&a.transit&&/^(outside|liftIn)$/.test(a.state))busy.set(a.transit.port,(busy.get(a.transit.port)||0)+1);const least=Math.min(...A.map(q=>busy.get(q.id)||0)),B=A.filter(q=>(busy.get(q.id)||0)===least);return B[Math.floor(E.random()*B.length)]||null}
 const way27=(f,port)=>{const A=f.moves.filter(q=>q.into&&q.path&&!q.reserve38),B=A.filter(q=>q.type===port?.type);return B.length?B:A}
 const easy=a=>/^(stroll|browse|view)$/.test(a.state)&&!(a.scenePlan||a.ride6||a.wc33||a.s||a.pair||a.host6||a.chair>=0||a.v36||a.o35) // 지금 자리에서 거두어도 되는 사람
 // 층을 열 때: 지금 있어야 할 무리를 자리에 앉힘. 돌려주는 값 = 방금 온 사람의 줄(배우 → 줄)
 function cast(key,sim,f,E,I,R){
  const P=plan(),m=minute(),come=new Map(),n={있음:0,같음:0,처음:0,옮겨옴:0,새로:0,자리없음:0,남는자리:0,바뀐사람:0};if(!P)return null
  const was=new Map(sim.roster.map(a=>[a,a.identity36])),idx=new Map(R.people.map((r,i)=>[r.actor,i])),vac=new Set()
  // 층을 다시 만들 때 손님 수가 다르면 같은 번호의 키·얼굴이 달라짐 → 떠날 때 적어 둔 모습으로
  for(const a of sim.roster){const q=a.role==='guest'&&!kept(a)&&faces.get(a.identity36);if(q&&(q.d.stature!==a.stature||q.d.face6!==a.face6)){const own=a.carry6;Object.assign(a,q.d);for(const k of ['hand6','hold6','stride6'])a[k]=null;a.k6=0;a.carry6=own;n.모습되돌림=(n.모습되돌림||0)+1}}
  const mine=a=>I.records.get(a.identity36)?.actor===a,okA=a=>a.f&&!a.ride6&&!a.wc33&&!a.v36&&!a.o35&&I.records.get(a.identity36)?.actor===a,groups=new Map([[1,sim.roster.filter(a=>a.role==='guest'&&!kept(a)&&!a.party29&&!a.convoy27&&mine(a)&&I.records.get(a.identity36).party.length===1).map(a=>[a])]])
  for(const g of f.party29?.groups||[]){if(!g.list.every(mine)||g.list.some(kept))continue;const k=g.list.length;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(g.list)}
  const now=P.on(key,m).filter(q=>!q.u.gone),in27=new Set(now.map(q=>q.u)),here=now.concat(P.rows(key).filter(({u,r})=>r.a>m&&r.a<m+HOP*Daybook.SEC+.05&&r.act==='stay'&&!u.gone&&!in27.has(u)));/* 지금 타고 오는 무리까지 */for(const {u} of here)u.on=null
  for(const [k,S] of groups){const free=new Set(S),U=here.filter(q=>q.u.n===k).sort((p,q)=>+!!q.u.ids- +!!p.u.ids),later=[],calm=L=>L.every(a=>vac.has(a)||okA(a))&&(k===1||whole(L)) // 화장실·옷 입어 보기·탈것에 있는 사람은 바꾸지 않음(번호를 갖게 하는 것만)
   const byId=new Map(S.map(L=>[L[0].identity36,L]))
   for(const q of U){const L=q.u.ids&&byId.get(q.u.ids[0]);if(L&&free.has(L)&&L.length===q.u.ids.length&&L.every((a,i)=>a.identity36===q.u.ids[i])&&wear(L,q.u,key,I,E,R,idx)==='same'){free.delete(L);n.같음++}else later.push(q)}
   // 일정에 있는데 이 자리 것이 아닌 번호는 모두 거둠(손님 수가 다르게 열리면 일행이 딴 사람끼리 묶여 있음)
   for(const L of free)if(calm(L))for(const a of L){const r=I.records.get(a.identity36);if(tie.has(r.id)){send(r);vac.add(a)}}
   const own=[...free].filter(L=>L.every(a=>!tie.has(a.identity36))).sort((p,q)=>+calm(p)- +calm(q)),spare=[...free].filter(L=>!own.includes(L)&&calm(L)),swap=()=>{const i=own.findIndex(calm);return i<0?null:own.splice(i,1)[0]}
   later.sort((p,q)=>q.r.a-p.r.a) // 막 온 무리부터: 문에서 나와야 하므로 거두기 쉬운 자리를 줌
   const ease=A=>{const i=A.findIndex(L=>L.every(easy)&&calm(L));return i<0?null:A.splice(i,1)[0]}
   for(const q of later){if(q.u.ids?.some(id=>I.records.get(id)?.actor)){n.자리없음++;continue} // 다른 데(타는 중 따위)에 아직 몸이 있음
    const L=k===1&&m-q.r.a<15*Daybook.SEC&&(ease(spare)||ease(own))||(q.u.ids?spare.shift()||swap():own.shift()||spare.shift());if(!L){n.자리없음++;continue}
    const w=wear(L,q.u,key,I,E,R,idx,vac);if(!w){n.자리없음++;continue}n[w==='first'?'처음':w==='mint'?'새로':'옮겨옴']++;free.delete(L);if(q.r.act==='stay')for(const a of L)come.set(a,{u:q.u,r:q.r,since:(m-q.r.a)/Daybook.SEC,door:cameBy(f,q.u,q.r,key,E)})}
   n.있음+=U.length
   for(const L of free){n.남는자리++;if(L.some(a=>tie.has(a.identity36))&&calm(L)){const seat=L.map(a=>idx.get(a)),ids=L.map(()=>3000000+ ++minted);L.forEach((a,i)=>{if(!vac.delete(a))send(I.records.get(a.identity36));newcomer(a,key,I,E,R,seat[i],{mint:[ids[i],ids]})})}}}
  for(const a of vac)if(idx.has(a)){const id=3000000+ ++minted;newcomer(a,key,I,E,R,idx.get(a),{mint:[id,[id]]})} // 남은 빈 몸
  // 일정에 없는 사람도 이제부터 일정을 가짐(다음에 돌아와도 그 사람)
  for(const a of sim.roster)if(a.role==='guest'&&!kept(a)&&mine(a)&&!tie.has(a.identity36)){const L=a.party29?.list||[a];if(L.every(b=>mine(b)&&!kept(b)&&!tie.has(b.identity36)))enrol(L,key,m,E.random)}
  const had=new Set(was.values());for(const [a] of was)if(!had.has(a.identity36))n.바뀐사람++
  stats.cast=n;cast27.add(sim);return come}
 // 새 엔진이 처음 장면에 잡아 둔 자리·줄·약속·음식을 놓고 층에서 거둠(몸만 남음)
 function strip(L,f,E){const n=f.nav,hall=E.food?.plant?E.food:null
  for(const a of L){if(a.state==='consult'&&a.slot?.agent)E.idleStaff(a.slot.agent);hall?.clear(a);a.food8=a.last8q=null;if(a.play6){globalThis.PLAY6?.stop?.(a);a.play6=null}if(a.touch7||a.pair||a.goal&&/^(approach|queue)$/.test(a.state)){if(a.chair>=0)a.chair=a.exitChair=-1;E.retry(a)}}
  for(const a of L){E.release(a);a.pair=a.trip=a.goal=a.s=a.eatery6=a.scenePlan=null;a.chain=a.showEnd=0;a.preseated=false;a.follows=false;a.sat6=a.pin9=a.stay9=a.shut9=null;a.seatTry9=0;if(a.f){n.remove(a);f.total--;a.f=null}}}
 // 일정에 없는데 층에 있는 사람(남는 몸): 그때부터 일정을 가짐 → 다음에 돌아와도 그 사람
 function enrol(L,key,m,rnd){const b=Math.max(m+1,Math.min(last27(key)-1,m+Daybook.SEC*(20+340*rnd()))),u={id:sheet.units.length+1,n:L.length,car:false,rows:[],left:0,start:m-1,end:b},r={k:key,a:m-1,b,by:'승강기',out:'승강기',act:'stay'};u.rows.push(r);sheet.units.push(u);sheet.move(u,r);bind(u,L.map(a=>a.identity36));u.on=key;return u}
 // 몸 L 을 한 무리로. party.js gather 와 같지만 길은 안 찾음(곧 party() 가 자리를 정함): gather 로 45무리를 묶으면 길 지도를 그때마다 새로 그려 층 여는 데 90 ms 가 더 들었음
 function band(f,E,L,kind,speed,passage){const G=f.party29,g={id:G.groups.reduce((n,g)=>Math.max(n,g.id),0)+1,kind,list:L,lead:L[0],heading:0,across:false,spread:0,wayX:0,wayY:0,aim:null,speed,child:null,childSlot:-1,tail:0,length:1,hx:new Float64Array(64),hy:new Float64Array(64),next:0,until:0,waiting:0,rest:0,seen:-50,side:1};if(passage)g.passage43=passage
  L.forEach((a,i)=>{Object.assign(a,{party29:g,partyIndex29:i,travel29:0,avoid29:E.random()>.5?1:-1,tray:false,idle29:0,stay9:null,chair:-1,exitChair:-1});a.lane6??=.1;G.members.push(a)});G.groups.push(g);return g}
 // 다시 여는 층: 보던 그 사람들을 빠짐없이 놓음. 새 엔진의 '일행 묶음'은 손님 수가 조금만 달라도 딴 사람끼리 묶여 있어, 예전에는 크기가 맞는 묶음이 모자라면
 // 보던 일행이 통째로 사라지고 새 사람이 섰음(2층 300명 가운데 46명, 12/29) → 묶음을 모두 풀고 몸에 번호를 입힌 뒤 일정표의 무리대로 다시 묶음
 function recast(key,sim,f,E,I,R,rec){
  const P=plan(),m=minute(),come=new Map(),n={있음:0,같음:0,처음:0,옮겨옴:0,새로:0,자리없음:0,남는자리:0,바뀐사람:0},rnd=E.random,g29=f.party29,mine=a=>I.records.get(a.identity36)?.actor===a
  const stuck=a=>a.ride6||a.wc33||a.v36||a.o35||a.convoy27,all=sim.roster.filter(a=>a.role==='guest'&&!kept(a)&&mine(a)),tight=new Set(all.filter(stuck));for(const g of g29?.groups||[])if(g.list.some(a=>stuck(a)||kept(a)||a.role!=='guest'||!mine(a)))for(const a of g.list)tight.add(a) // 막 타고 오는·화장실에 있는 몸은 그대로 둠
  const body=all.filter(a=>!tight.has(a)),was=new Map(all.map(a=>[a,a.identity36])),idx=new Map(R.people.map((r,i)=>[r.actor,i])),native=new Map() // 아직 아무 일정도 없는 새 묶음(번호·옷이 서로 짝): 처음 오는 무리가 그대로 씀
  for(const g of g29?.groups?.slice()||[])if(!tight.has(g.list[0])){const L=g.list.slice();if(L.every(a=>!tie.has(a.identity36))){if(!native.has(L.length))native.set(L.length,[]);native.get(L.length).push([L,g.kind,g.speed])}}
  const passage=g29?.groups.find(g=>g.passage43)?.passage43;strip(body,f,E);for(const g of g29?.groups?.slice()||[])if(!tight.has(g.list[0]))g29.free(g)
  const now=P.on(key,m).filter(q=>!q.u.gone),in27=new Set(now.map(q=>q.u)),U=now.concat(P.rows(key).filter(({u,r})=>r.a>m&&r.a<m+HOP*Daybook.SEC+.05&&r.act==='stay'&&!u.gone&&!in27.has(u)))
  const seen=new Set([...rec.rows.keys(),...rec.groups.flatMap(g=>g.ids)]),rank=q=>!q.u.ids?2:q.u.ids.some(id=>seen.has(id))?0:1;U.sort((p,q)=>rank(p)-rank(q)||p.r.a-q.r.a) // 보던 사람 → 다른 층에서 본 사람 → 처음 오는 사람
  const at=new Map(body.map(a=>[a.identity36,a])),free=new Set(body),wide=new Set(tight);for(const {u} of U)u.on=null
  // 몸 나누기: 제 번호를 가진 몸이 있으면 그 몸
  const plan27=[];let room=body.length
  for(const q of U){const u=q.u;if(u.ids?.some(id=>{const b=I.records.get(id)?.actor;return b&&!at.has(id)})){if(u.ids.every(id=>wide.has(I.records.get(id)?.actor))){u.on=key;n.같음++}else n.자리없음++;continue}
   if(room<u.n){n.자리없음++;const i=u.rows.indexOf(q.r);slide(u,i,m+Daybook.SEC*(6+60*rnd())-q.r.a);continue}room-=u.n;const L=u.ids?.map(id=>{const a=at.get(id);if(a)free.delete(a);return a})||null;plan27.push({q,L})}
  for(const p of plan27)if(!p.L){const N=p.q.u.n===1?null:native.get(p.q.u.n),i=N?N.findIndex(([L])=>L.every(a=>free.has(a))):-1;if(i>=0){const [L,kind,speed]=N.splice(i,1)[0];p.L=L;p.kind=kind;p.speed=speed;p.own=true;for(const a of L)free.delete(a)}else if(p.q.u.n===1){for(const a of free)if(!tie.has(a.identity36)&&I.records.get(a.identity36).party.length===1){p.L=[a];p.own=true;free.delete(a);break}}}
  const spare=[...free].sort((a,b)=>+!tie.has(a.identity36)- +!tie.has(b.identity36));for(const p of plan27){p.L||=p.q.u.ids?[]:Array(p.q.u.n).fill(null);if(!p.L.length)p.L=Array(p.q.u.n).fill(null);p.L=p.L.map(a=>a||(p.fresh=true,spare.shift()))}
  // 번호 입히기: 딴 번호가 될 몸의 번호를 먼저 모두 거둠
  const off=a=>{const r=I.records.get(a.identity36);if(r?.actor===a)send(r)}
  for(const {q,L,own} of plan27)if(!own)L.forEach((a,i)=>{if(a.identity36!==q.u.ids?.[i])off(a)});for(const a of spare)if(tie.has(a.identity36))off(a)
  for(const p of plan27){const {q,L}=p,u=q.u,ids=u.ids||(p.own?L.map(a=>a.identity36):L.map(()=>3000000+ ++minted));if(u.n>1&&g29){p.kind||=u.kind||'friends';p.speed||=u.speed||(p.kind==='couple'?.908:.985)+rnd()*.134;band(f,E,L,p.kind,p.speed,passage);u.kind=p.kind;u.speed=p.speed}
   let w=u.ids?'같음':'처음';L.forEach((a,i)=>{if(I.records.get(ids[i])?.actor===a){const t=faces.get(ids[i]);if(u.ids&&t&&(t.d.stature!==a.stature||t.d.face6!==a.face6)){const own=a.carry6;Object.assign(a,t.d);for(const k of ['hand6','hold6','stride6'])a[k]=null;a.k6=0;a.carry6=own}return}
    if(!u.ids){w='새로';newcomer(a,key,I,E,R,idx.get(a),{mint:[ids[i],ids]})}else{if(!ids.every(id=>seen.has(id)))w='옮겨옴';newcomer(a,key,I,E,R,idx.get(a),{r:I.records.get(ids[i]),...mien(ids[i],I),row:true})}})
   bind(u,L.map(a=>a.identity36));u.on=key;n[w]++;if(!ids.every(id=>seen.has(id))&&q.r.act==='stay')for(const a of L)come.set(a,{u,r:q.r,since:(m-q.r.a)/Daybook.SEC,door:cameBy(f,u,q.r,key,E)})}
  for(const a of spare){n.남는자리++;const r=I.records.get(a.identity36);if(r?.actor!==a||r.party.length>1){if(r?.actor===a)send(r);const id=3000000+ ++minted;newcomer(a,key,I,E,R,idx.get(a),{mint:[id,[id]]})}const u=enrol([a],key,m,rnd);come.set(a,{u,r:u.rows[0],since:4+30*rnd(),door:cameBy(f,u,u.rows[0],key,E)})}
  n.있음=U.length;const had=new Set(was.values());for(const a of all)if(!had.has(a.identity36))n.바뀐사람++
  stats.cast=n;cast27.add(sim);come.body=body;return come}
 // 그 자리에 올 무리는 일정의 그 시각까지(길면 1분) 문밖에서 기다리지 않고 곧 옴: 그만큼 일정을 앞당김.
 // 전에는 나간 자리가 그동안 비어, 한 층을 계속 보고 있으면 손님이 차츰 줄었음(11층 90분에 82 → 56명, 12/30)
 function hurry(u,r,at){const d=at-r.a;if(!(d<0))return;let i=u.rows.indexOf(r);slide(u,i,d);const end=at-HOP*Daybook.SEC
  for(let w;i&&(w=u.rows[i-1])&&!w.done&&w.b>end;){if(w.a<end-.01){w.b=end;break}u.rows.splice(--i,1);sheet.drop(w)}}
 // 보고 있는 층에서 한 사람(또는 일행)이 떠난 뒤 그 자리에 올 무리
 function follow27(L,key,I,E,R,port){
  const P=plan(),m=minute(),f=port.f||L[0].transit&&null,u=tie.get(L[0].identity36)||adopt(L,key,m);for(const a of L)faces.set(a.identity36,looks(a))
  if(u)reroute(u,key,m,port);const q=due(P,key,L.length,m,port.type)
  if(q&&wear(L,q.u,key,I,E,R)){stats.dayIn=(stats.dayIn||0)+1;hurry(q.u,q.r,m+Daybook.SEC*3);return q}
  const old=L.map(a=>I.records.get(a.identity36)),seat=old.map(r=>R.people.indexOf(r)),ids=L.map(()=>3000000+ ++minted);if(seat.some(i=>i<0))return null;for(const r of old)send(r);L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],{mint:[ids[i],ids]}));stats.dayExtra=(stats.dayExtra||0)+1;return null}
 const crews=[],fresh=()=>{if(poolDay!==day()){poolDay=day();pool.length=crews.length=0}} // 날이 바뀌면 번호 장부가 새것이라 목록도 버림
 const looks=a=>{const d={};for(const k of KEEP){const v=a[k];if(typeof v==='string'||typeof v==='boolean'||Number.isFinite(v))d[k]=v;else if((k==='look'||k==='wear6')&&Array.isArray(v)&&v.every(Number.isFinite))d[k]=v.slice()}if(!d.body6)delete d.wear6;if(Number.isFinite(a.stride6))d.stride=a.stride6/* 쟁반을 든 동안은 보폭이 잠깐 24% 짧음: 그 값을 적으면 다녀올 때마다 또 줄었음 */;return {d,own:(a.carry6||[]).filter(q=>q.how!=='hand').map(q=>({...q}))}}
 // 그린 몸(키·보폭·살빛·머리빛)은 그리는 쪽이 '몇 번째 몸인가'로 정하고, 다시 열 때마다 보폭·품을 한 번 더 곱했음 → 떠날 때 모습을 그대로 돌려줌(가족·휠체어·직원도)
 const redress=(sim,I)=>{for(const a of sim.roster){const q=faces.get(a.identity36);if(!q?.d.body6||I?.records.get(a.identity36)?.actor!==a)continue;Object.assign(a,q.d);a.stride6=null;a.k6=0;if(q.d.wear6)a.wear6=q.d.wear6.slice();a.work7=a.work6}}
 // 그 문으로 가면 몇 층인가: 에스컬레이터는 바로 위·아래, 승강기는 번호로 정한 한 층(문 연 층 가운데)
 function whither(key,port,id){
  const F=globalThis.Identity36?.FLOORS||[],i=F.indexOf(key);if(!port||i<0)return null
  if(/^ESC-20-B\./.test(port.id))return null // 영화관으로 가는 것: 이어진 매장 층이 없음
  if(port.type==='escalator'){const h=port.path?.at(-1)[2]||0;if(!h)return 'OUT' /* 1층 정문·옆문: 귀가 */;return F[i+Math.sign(h)]||null}
  if(port.type!=='elevator')return null
  const L=F.filter(k=>k!==key&&!SHUT.test(k)&&open(k));return L.length?L[(Math.imul(id,2654435761)>>>8)%L.length]:null
 }
 // 도착 층에서 내릴 문: 같은 승강기, 또는 탄 에스컬레이터의 끝과 이어진 쪽
 function door(f,e){const L=f.moves.filter(q=>q.into&&q.path&&!q.reserve38);if(e.type==='elevator')return L.find(q=>q.id===e.port)||null
  if(!e.end)return null;const up=Math.sign(level(f.key)-level(e.from));let b=null,d=5;for(const q of L)if(q.type==='escalator'&&Math.sign(q.path[0][2])===-up){const k=hyp(q.path[0][0]-e.end[0],q.path[0][1]-e.end[1]);if(k<d){d=k;b=q}}
  return b||L.find(q=>q.type==='escalator'&&Math.sign(q.path[0][2])===-up)||null} // 이어진 쪽이 그 층에서 막혀 있으면 같은 방향의 다른 에스컬레이터
 const street=q=>q.type==='escalator'&&q.path&&!q.path[0][2]&&!q.path.at(-1)[2] // 걸어서 드나드는 바깥문
 function away(r,q,key,port,at){pool.push({r,...q,T:clock(),from:key,port:port?.id,type:port?.type,end:port?.path?.at(-1),dest:whither(key,port,r.id),at});r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT';if(pool.length>1200){const i=pool.findIndex(q=>q.dest==='OUT');pool.splice(i<0?0:i,1)}}
 function depart(a,key,I,port=null,at=clock()+HOP){const r=I.records.get(a.identity36);if(r)away(r,looks(a),key,port,at)}
 function minting(a,key,I,E,id=3000000+ ++minted,party=[id]){
  E.renew(a);const W=globalThis.ANS_WARDROBE,d={...W?.actor?.(a,key,id)};let r=null
  // 옷장의 커플 열쇠는 '층/무리 번호' 라 앞사람들이 이미 씀(셋째부터 '커플은 두 사람만' 오류로 사람이 모두 꺼졌음, 12/29) → 새 일행은 새 열쇠
  if(d.커플!=null)d.커플=party.length===2?'새/'+party[0]:null;if(d.보호자!=null)d.보호자=party[0]
  for(const q of [d,{...d,커플:null,보호자:null}])try{r=I.add(id,'new/'+key,party,q,null,a.stature);break}catch(e){if(!q.커플&&!q.보호자&&q!==d)throw e}
  r.initial={face:a.face6,height:a.stature,head:a.work6}
  const h=(a.carry6||[]).filter(q=>q.how==='hand');r.bags=h.map((q,i)=>Object.freeze({token:id+'/'+i,kind:q.kind,color:null,tint:q.tint&&Object.freeze([...q.tint]),how:'hand',side:q.side||-1,n:q.n||0,turn:q.turn||0,at:0,prior:true}));r.firstBags=h.length;stats.fresh=(stats.fresh||0)+1;return r
 }
 function newcomer(a,key,I,E,room,at,e=null){
  const now=clock();let best=1e9
  if(!e)for(const q of pool){if(q.dest==='OUT')continue;if(q.dest===key&&q.at<=now+HOP){e=q;break}if(q.dest&&now<q.at+60||q.from===key&&(minted<900||now-q.T<300))continue;const s=Math.abs(level(q.from)-level(key))*10-Math.min(9,(now-q.T)/60);if(s<best){best=s;e=q}}
  for(const k of ['hand6','hold6','stride6','wear6','body6','paint6','work7','give8','new6'])a[k]=null;a.k6=0
  let r=null
  const own=e?.mint;if(own)e=null
  if(!e){try{r=own?minting(a,key,I,E,...own):minting(a,key,I,E)}catch(err){minted=Math.max(minted,900);stats.worn=(stats.worn||0)+1;e=pool.filter(q=>!q.dest||q.at<=now).sort((p,q)=>p.T-q.T)[0]||pool[0];if(!e)throw err}} // 옷 조합이 모자라면 먼저 나갔던 사람이 다시 옴
  if(e){const i=pool.indexOf(e);if(i>=0)pool.splice(i,1);r=e.r;Object.assign(a,e.d);if(a.body6)a.work7=a.work6;const g=globalThis.PEOPLE_FLOOR?.[key]?.ground||0;a.carry6=e.own.concat(globalThis.Identity36.props(r.bags,g));stats.moved=(stats.moved||0)+1;if(e.dest===key&&!e.row){stats.rode=(stats.rode||0)+1;rides.push({id:r.id,from:e.from,port:e.port,type:e.type,end:e.end,to:key});if(rides.length>200)rides.shift()}}
  a.hasBag=!!r.bags?.length;I.tag(r,a);r.actor=a;r.home=key;r.staff=false;r.own=(a.carry6||[]).filter(q=>q.how!=='hand');r.carry=a.carry6;room.people[at]=r;I.visit(r,key,room.minute||630)
  return e
 }
 const lone=(a,I)=>a.role==='guest'&&!odd(a)&&!a.party29&&I?.records.get(a.identity36)?.party.length===1
 // 보고 있는 층에서 누가 에스컬레이터·승강기를 타고 떠남(문이 닫힌 뒤): 그 사람은 갈 층으로, 이 자리에는 다른 층에서 온 손님
 function moved(a,port,E){
  if(!on())return;const key=port.f?.key,I=id36(),R=I?.rooms.get(key);if(a.convoy27){if(a.convoy27.phase==='out'&&!E.closing(port.f))E.stop(a,'outside',10,1e6);return}
  if(!R||!FLOORS.test(key)||!open(key)||!lone(a,I)||E.closing(port.f)||E.late(port.f))return
  const i=R.people.findIndex(r=>r.actor===a);if(i<0)return;fresh()
  if(plan()){const q=follow27([a],key,I,E,R,port),d=q?cameBy(port.f,q.u,q.r,key,E):calm27(way27(port.f,port),key,E);if(d){a.swap36=d.id;a.transit.type=d.type;a.transit.port=d.id}/* 들어오는 때(a.due)는 엔진이 정한 그대로: 끈 판과 같은 틈으로 한 사람씩 */return}
  depart(a,key,I,port);const e=newcomer(a,key,I,E,R,i),all=port.f.moves.filter(q=>q.into&&q.path&&!q.reserve38),side=all.filter(q=>street(q)===!e),L=side.length?side:all,q=e?.dest===key&&door(port.f,e)||L[Math.floor(E.random()*L.length)]
  if(q){a.swap36=q.id;a.transit.type=q.type;a.transit.port=q.id;if(e?.dest===key)a.due=E.time+Math.max(.2,e.at-clock())}
 }
 const where=id=>{if(dayOn()&&sheet&&tie.has(id)){const u=tie.get(id),k=sheet.where(u,minute());return k==='OUT'?null:{k,act:k==='LIFT'?'lift':'walk'}}const e=pool.find(q=>q.r.id===id)||crews.find(c=>c.list.some(q=>q.r.id===id));return e?.dest&&e.dest!=='OUT'?{k:clock()<e.at-4?'LIFT':e.dest,act:'lift'}:null} // 옮기는 중인 사람이 있는 곳
 // ── 일행이 함께 층을 옮김: 무리를 풀어 같은 에스컬레이터로 → 모두 타면 한 묶음(crews)으로 → 도착 층에서 한 사람씩 내려 다시 한 무리(party.js gather·join). 나간 자리에는 같은 수의 다른 일행이 들어옴
 const GO=globalThis.LIFE_GO||600 // 한 일행이 층을 옮기기까지 평균 초
 const whole=L=>!L.some(a=>a.wc33||a.o35||a.v36||a.kid6||a.wheel36||a.moment17||a.play6||a.age29<18)
 function crewAway(L,key,I,port,at,kind,speed){
  const list=L.map(a=>{const r=I.records.get(a.identity36);return {r,...looks(a)}});for(const {r} of list){r.actor=r.carry=r.own=null;r.home='OUT';r.k='OUT'}
  const e={list,kind,speed,n:list.length,T:clock(),from:key,port:port?.id,type:port?.type,end:port?.path?.at(-1),dest:whither(key,port,list[0].r.id),at};crews.push(e);if(crews.length>300)crews.shift();return e}
 // 자리의 배우 L 에게 오는 일행(없으면 밖에서 온 새 일행)의 번호·모습을 입힘
 function crewIn(L,key,I,E,R,e=null){
  const now=clock(),n=L.length
  e||=crews.find(c=>c.n===n&&c.dest===key&&c.at<=now+HOP)||crews.find(c=>c.n===n&&c.dest!=='OUT'&&!(c.dest&&now<c.at+60)&&!(c.from===key&&now-c.T<300&&crews.length<250))||null
  const seat=L.map(a=>R.people.findIndex(r=>r.actor===a||r.id===a.identity36));if(e)crews.splice(crews.indexOf(e),1)
  const ids=e?null:L.map(()=>3000000+ ++minted)
  L.forEach((a,i)=>newcomer(a,key,I,E,R,seat[i],e?{...e.list[i],from:e.from,port:e.port,type:e.type,end:e.end,dest:e.dest,at:e.at}:{mint:[ids[i],ids]}))
  if(e?.dest===key)stats.crews=(stats.crews||0)+1
  return e}
 // 문밖에 있는 L 을 그 문으로 한 사람씩 들임
 function crewEnter(f,E,L,e,kind,speed,left=null){
  const key=f.key,all=f.moves.filter(q=>q.into&&q.path&&!q.reserve38),side=all.filter(q=>q.type==='escalator'&&street(q)===!e),q=e?.day||e?.dest===key&&door(f,e)||(side.length?side:all)[Math.floor(E.random()*(side.length||all.length))]
  const C={phase:'in',f,list:L.slice(),kind,speed,g:null,got:0,q,t:E.time};left??=e?.dest===key?Math.max(.2,e.at-clock()):3+4*E.random()
  L.forEach((a,i)=>{a.convoy27=C;a.trip=null;outside(a,{door:q,gate:q.id,rode:true,left:left+i*1.9},key,f,E)});(f.crews27||=[]).push(C);return C}
 function landed(a,E){const C=a.convoy27;if(!C)return false
  if(C.phase!=='in'||!a.f?.party29){a.convoy27=null;return false}
  if(C.g&&a.f.party29.groups.includes(C.g)&&hyp(a.x-C.g.lead.x,a.y-C.g.lead.y)>4)return false/* 앞사람이 벌써 멀리 있거나 딴 문에서 내림: 멀리서 묶으면 굳음 → 걸어가 붙음(gatherUp) */
  if(C.g&&a.f.party29.groups.includes(C.g))a.f.party29.join(C.g,a);else{C.g=a.f.party29.gather([a],C.kind,C.speed);C.g.crew27=C}
  if(++C.got>=C.list.length){for(const b of C.list)b.convoy27=null;C.g.crew27=null;C.f.crews27.splice(C.f.crews27.indexOf(C),1)}
  return true}
 // 흩어진 일행: 떨어진 사람이 앞사람 곁으로 걸어가 붙음
 function gatherUp(C,f,E){const g=C.g;if(!g||!f.party29.groups.includes(g))return
  for(const a of C.list){if(!a.f||a.party29||a.ride6||a.wc33)continue;const v=g.lead,d=hyp(a.x-v.x,a.y-v.y)
   if(d<2.4&&f.nav.line(a.x,a.y,v.x,v.y,.2)){E.release(a);if(a.touch7)E.retry(a);a.trip=a.goal=null;landed(a,E);continue}
   if(a.to27&&a.goal===a.to27&&hyp(a.to27[0]-v.x,a.to27[1]-v.y)<3)continue
   let p=null;for(let i=0;i<16&&!p;i++){const t=(i+a.id)*2.399,R=.9+.05*i,x=v.x+R*Math.sin(t),y=v.y+R*Math.cos(t);if(f.nav.free(x,y,.3)&&f.nav.nearest(x,y,1.25)>=0&&f.nav.line(x,y,v.x,v.y,.2))p=[x,y,0,-1]}
   if(p){E.release(a);if(a.touch7)E.retry(a);a.trip=null;E.go(a,'stroll',p,10);a.to27=a.goal}}}
 function tick(f,E){ // 1초에 한 번
  if(!on()||!f.party29)return;const key=f.key,I=id36(),R=I?.rooms.get(key),shut=E.closing(f)
  for(const C of (f.crews27||[]).slice()){if(C.phase!=='out'){if(!shut)gatherUp(C,f,E);continue}
   if(shut){for(const a of C.list){a.convoy27=null;if(!a.f&&a.state==='outside')a.due=E.time+4}f.crews27.splice(f.crews27.indexOf(C),1);continue}
   const gone=a=>!a.f&&!a.ride6&&a.state==='outside'
   if(C.list.every(gone)&&R){f.crews27.splice(f.crews27.indexOf(C),1);fresh();if(plan()){const q=follow27(C.list,key,I,E,R,C.port),d=q&&cameBy(f,q.u,q.r,key,E);crewEnter(f,E,C.list,q?{dest:key,at:clock(),day:d}:null,C.kind,C.speed,3+4*E.random());continue}crewAway(C.list,key,I,C.port,clock()+HOP/2,C.kind,C.speed);const e=crewIn(C.list,key,I,E,R);crewEnter(f,E,C.list,e,C.kind,C.speed);continue}
   const lost=E.time-C.t>80
   for(const a of C.list)if(a.f&&!a.ride6&&!a.wc33&&!(a.slot===C.port&&/^(gate|liftWait)$/.test(a.state))&&!lost){E.release(a);a.trip=null;E.transfer(a,null,C.port)}
   if(lost&&!C.list.some(a=>a.ride6||a.wc33)){ // 붐벼서 못 탐: 남은 사람끼리 다시 모이고, 이미 탄 사람은 되돌아와 붙음
    // 떨어져 있는 채로 묶으면 뒤따르는 사람이 길을 못 찾아 몇 분씩 굳었음(12층) → 앞사람 곁에 있는 사람만 바로 묶고, 먼 사람은 걸어와서 붙음(아래 gatherUp)
    stats.lost27=(stats.lost27||0)+1;const all=C.list.filter(a=>a.f),lead=all[0],here=all.filter(a=>hyp(a.x-lead.x,a.y-lead.y)<2.4);C.phase='in';C.got=here.length
    for(const a of all){E.release(a);if(a.touch7)E.retry(a);a.goal=null;if(!here.includes(a))E.stop(a,'stroll',10,3)/* 문 앞 상태로 남기면 자리 없는 채 문을 물어 오류로 모두 꺼짐 */}
    if(here.length){C.g=f.party29.gather(here,C.kind,C.speed);C.g.crew27=C}
    C.list.filter(a=>!a.f).forEach((a,i)=>{const q=f.moves.find(q=>q.into&&q.path&&q.type==='escalator')||f.moves.find(q=>q.into&&q.path);outside(a,{door:q,gate:q.id,rode:true,left:.5+i*2},key,f,E)})
    if(C.got>=C.list.length){for(const b of C.list)b.convoy27=null;C.g.crew27=null;f.crews27.splice(f.crews27.indexOf(C),1)}}}
  if(shut||E.late(f)||!R||!FLOORS.test(key)||!open(key)||(f.crews27?.length||0)>3||E.random()>f.party29.groups.length/GO)return
  const G=f.party29.groups.filter(g=>!g.crew27&&!g.home36&&whole(g.list)),g=G[Math.floor(E.random()*G.length)];if(!g)return
  const L=g.list,a=g.lead,P=f.moves.filter(q=>q.out&&q.path&&q.type==='escalator'&&!q.stair/* 한 줄로 내려가는 물길 계단은 일행이 다 타기 전에 흩어짐 */&&!q.reserve38&&(q.load||0)+L.length<=5&&(!f.nav.part||f.nav.same(a.x,a.y,q.out))&&goes(key,q)).map(q=>[q,hyp(q.out[0]-a.x,q.out[1]-a.y)+25*E.random()]).sort((p,q)=>p[1]-q[1]);if(!P.length)return
  const C={phase:'out',f,list:L.slice(),kind:g.kind,speed:g.speed,port:P[0][0],t:E.time};f.party29.free(g);(f.crews27||=[]).push(C)
  for(const a of C.list){a.goal=null;a.slot=null;a.chair=a.exitChair=-1;a.trip=null;a.convoy27=C;E.stop(a,'stroll',10,.01);E.transfer(a,null,C.port)}
 }
 const goes=(key,q)=>{const k=whither(key,q,0);return !!k&&(k==='OUT'||!SHUT.test(k)&&open(k))}
 function calledCrews(key,I){
  const now=clock()
  for(const [k,rec] of book){if(k===key||rec.day!==day())continue
   for(const g of rec.groups){if(!g.exit||g.taken)continue;const at=rec.clock+HOP*.8;if(at>now+HOP||whither(k,g.exit,0)!==key)continue
    const list=g.ids.map((id,i)=>({r:I.records.get(id),...g.exit.who[i]}));if(list.some(q=>!q.r||q.r.actor))continue
    g.taken=true;crews.push({list,kind:g.kind,speed:g.speed,n:list.length,T:now,from:k,port:g.exit.id,type:g.exit.type,end:g.exit.path[0],dest:key,at});for(const {r} of list){r.home='OUT';r.k='OUT'}}}
  return crews.filter(c=>c.dest===key&&c.at<=now+HOP)}
 // 다른 층 장부에서 '이 층으로 오는 문을 탄' 사람을 데려옴
 function called(key,I){
  const now=clock()
  for(const [k,rec] of book){if(k===key||rec.day!==day())continue
   for(const [id,r] of rec.rows){if(!r?.exit||r.taken)continue;const at=rec.clock+r.left+(r.act==='out'?0:HOP);if(at>now+HOP||whither(k,r.exit,id)!==key)continue
    const p=I.records.get(id);if(!p||p.actor||p.party.length!==1)continue;r.taken=true;away(p,r.exit.who,k,r.exit,at)}}
  return pool.filter(q=>q.dest===key&&q.at<=now+HOP).sort((a,b)=>b.at-a.at).slice(0,16)
 }
 // 가장 가까운 '서 있을 수 있는' 칸. 벽·물건·사람·화장실·입구 앞을 피함
 function finder(f,E){
  // 칸이 좋은지는 물어볼 때 한 번만 셈(모든 칸을 미리 재면 층 여는 데 25 ms)
  const n=f.nav,quiet=(f.p.keep6||[]),cell=new Map(),S=1.5,ok27=new Uint8Array(n.N),at=(i,j)=>(i+4096)*8192+j+4096
  for(let i=0;i<n.N;i++){if(n.privy[i]||n.sealed?.[i]||n.shut?.[i])continue;const k=at(Math.floor(n.X[i]/S),Math.floor(n.Y[i]/S));let L=cell.get(k);if(!L)cell.set(k,L=[]);L.push(i)}
  const fine=i=>{if(!ok27[i]){const x=n.X[i],y=n.Y[i];ok27[i]=!n.free(x,y,.33)||n.inWC38?.(x,y,.3)||quiet.some(q=>(q[0]-x)**2+(q[1]-y)**2<.85)?2:1}return ok27[i]===1}
  return (x,y,ok,gap=.72,max=30)=>{let best=-1,d=1e9;const cx=Math.floor(x/S),cy=Math.floor(y/S)
   for(let r=0;r<=max;r++){if(best>=0&&(r-1)*S>Math.sqrt(d))break
    for(let i=cx-r;i<=cx+r;i++)for(let j=cy-r;j<=cy+r;j++){if(r&&Math.max(Math.abs(i-cx),Math.abs(j-cy))!==r)continue;const L=cell.get(at(i,j));if(!L)continue
     for(const k of L){const q=(n.X[k]-x)**2+(n.Y[k]-y)**2;if(q<d&&fine(k)&&!n.near(n.X[k],n.Y[k],null,gap)&&(!ok||ok(n.X[k],n.Y[k]))){d=q;best=k}}}}
   return best<0?null:[n.X[best],n.Y[best],Math.sqrt(d)]}
 }
 const has=key=>book.has(key)
 const arrival=(f,e)=>{const q=door(f,e)||f.moves.filter(q=>q.into&&q.path)[e.r.id%Math.max(1,f.moves.filter(q=>q.into&&q.path).length)]||null;return {act:'out',go:false,left:Math.max(0,e.at-clock()),x:q?.into[0]??0,y:q?.into[1]??0,a:q?.into[2]||0,to:null,door:q,gate:q?.id,todo:1,trip:null,sold:0,steps:1,rode:true}}
 // 처음 여는 층: 다른 층에서 이 층으로 오던 사람만 들임. 어슬렁거리던 손님(아직 아무도 못 본 사람)과 자리를 바꿈
 function arrivals(key,sim,f,E){
  const I=id36(),R=I?.rooms.get(key);if(!R||R.sim!==sim||!FLOORS.test(key)||!open(key)||f.p.closed36||E.closing(f)||E.late(f))return null
  fresh();if(plan()){const c=cast(key,sim,f,E,I,R),seat=finder(f,E),done=new Set();let rode=0
   for(const [a,q] of c)if(q.since<15&&q.door&&a.f&&!done.has(a)){ // 막 온 사람은 그 문에서 나오거나 문 가까이
    const g=a.party29;if(g){for(const b of g.list)done.add(b);if(q.since<0&&!g.crew27){enterLater(f,E,g,q);rode+=g.list.length}continue}
    if(!easy(a))continue // 이야기 짝·줄·의자에 묶인 사람은 그대로 둠
    if(a.touch7)E.retry(a);E.release(a);a.trip=a.goal=null;f.nav.remove(a);f.total--;a.f=null;rode++
    outside(a,{door:q.door,gate:q.door.id,rode:true,left:Math.max(.2,-q.since)},key,f,E)
    if(q.since>2){const r=q.door.into,p=seat(r[0]+Math.sin(r[2]||0)*q.since*.6,r[1]+Math.cos(r[2]||0)*q.since*.6,null);if(p){E.spawn(a,f,[p[0],p[1],r[2]||0]);a.floor=key;a.transit=null;a.swap36=null;a.born=0;a.motion4=null;if(a.tile38)a.tile38.live=false;a.todo=2;E.walk(a)}}}
   stats.last={first:true,rode,day:stats.cast};return stats.last}
  const come=called(key,I),rnd=E.random,info={first:true,rode:0,crews:0}
  for(const e of f.party29?calledCrews(key,I):[]){const q=f.party29.groups.find(q=>q.list.length===e.n&&!q.crew27&&whole(q.list)&&q.list.every(a=>a.f));if(!q)continue
   const L=f.party29.free(q);for(const a of L){const old=I.records.get(a.identity36);f.nav.remove(a);f.total--;a.f=null;if(old){old.actor=old.carry=old.own=null;old.home='OUT';old.k='OUT'}}
   crewIn(L,key,I,E,R,e);crewEnter(f,E,L,e,e.kind,e.speed);info.crews++}
  if(!come.length){stats.last=info;return info}
  const L=sim.roster.filter(a=>a.f&&/^(stroll|browse|view)$/.test(a.state)&&!a.scenePlan&&!a.ride6&&!a.wc33&&!a.s&&!a.pair&&!a.host6&&!(a.chair>=0)&&!a.v36&&!a.o35&&lone(a,I)),seat=finder(f,E)
  for(const e of come){const a=L.shift();if(!a)break;const i=R.people.findIndex(r=>r.actor===a);if(i<0)continue
   const old=I.records.get(a.identity36);if(a.touch7)E.retry(a);E.release(a);a.trip=a.goal=null;f.nav.remove(a);f.total--;a.f=null;old.actor=old.carry=old.own=null;old.home='OUT';old.k='OUT'
   newcomer(a,key,I,E,R,i,e);const r=arrival(f,e);outside(a,r,key,f,E);info.rode++
   const ago=clock()-e.at;if(ago>2&&r.door){const p=seat(r.x+Math.sin(r.a)*Math.min(12,ago*.6),r.y+Math.cos(r.a)*Math.min(12,ago*.6),null);if(p){E.spawn(a,f,[p[0],p[1],r.a]);a.floor=key;a.transit=null;a.swap36=null;a.born=0;a.motion4=null;if(a.tile38)a.tile38.live=false;a.todo=1;E.walk(a)}}}
  stats.last=info;return info
 }
 function outside(a,r,key,f,E){const q=r.door||f.moves.find(q=>q.id===r.gate&&q.into)||f.moves.find(q=>q.into)||f.moves[0];a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};a.chair=a.exitChair=-1;if(r.rode&&r.gate)a.swap36=r.gate;E.stop(a,'outside',10,r.back?.2:Math.max(.2,r.left))}
 function resume(key,sim,seconds=null){
  const rec=book.get(key);book.delete(key)
  const f=sim?.frames?.[key],E=sim?.life27;if(!on()||!E||!f)return null
  wire();newday();redress(sim,id36())
  if(!rec)return arrivals(key,sim,f,E)
  fresh()
  const dt=seconds??since(rec)
  if(!open(key)||f.p.closed36||rec.day!==day()||!(dt>=0)||E.closing(f))return null
  const t0=globalThis.performance?.now?.()||0,rnd=E.random,n=f.nav,hall=E.food?.plant?E.food:null
  const mine=[],byId=new Map(),info={dt,people:0,same:0,moved:0,walkers:0,lost:0,groups:0,groupsLost:0,acts:{}}
  const busy=a=>!a.f&&!lift27||odd(a)||a.party29||a.wc33||a.v36||a.o35||a.ride6;let lift27=false /* recast 는 몸을 먼저 층에서 거둠 */
  const I0=id36(),R0=I0?.rooms.get(key),sheet27=R0?.sim===sim&&f.p.upper?.staffOnly!==true&&plan(),come27=sheet27?recast(key,sim,f,E,I0,R0,rec):null
  lift27=!!come27;for(const a of sim.roster)if(mans(a))byId.set(who(a),a)
  // 1. 새 엔진이 잡아 둔 자리·줄·약속·음식을 모두 놓음
  for(const [id,r] of rec.rows){const a=byId.get(id);if(!r||!a||busy(a))continue
   if(come27&&!r.crew){if(come27.has(a))continue;r.stay=true;if(r.act==='leave'||r.act==='out')Object.assign(r,{act:'walk',go:false,left:1,to:null})}mine.push([a,r])}
  if(come27)for(const [a,q] of come27)if(!busy(a)){const d=q.door,r={act:'out',go:false,left:0,x:d?.into[0]??a.x,y:d?.into[1]??a.y,a:d?.into[2]||0,to:null,door:d,gate:d?.id,todo:1+Math.floor(3*rnd()),trip:null,sold:0,steps:1,rode:true,stay:true,since:q.since};if(q.since<0){r.left=-q.since;r.since=0}mine.push([a,r])}
  // 떠난 뒤 다른 층 사람과 자리를 바꾼 사람(identity36 pairRooms): 곧 들어올 새 손님으로 봄
  const known=new Set(rec.groups.flatMap(g=>g.ids));for(const [id,a] of byId)if(!rec.rows.has(id)&&!busy(a)&&!known.has(id)&&!come27?.has(a))mine.push([a,{act:'out',go:false,left:1+9*rnd(),x:a.x,y:a.y,a:0,to:null,todo:1,trip:null,sold:0,steps:1,crew:a.role==='employee'}])
  const teams=[];for(const g of rec.groups){const L=g.ids.map(i=>byId.get(i)),q=L[0]?.party29;if(!q||L.length!==q.list.length||L.some(a=>!a?.f&&!lift27||a.party29!==q||a.v36||a.o35||a.wc33))continue;teams.push([q,g,L])}
  for(const q of f.party29?.groups||[])if(!teams.some(t=>t[0]===q)&&q.list.every(a=>(a.f||lift27)&&!a.ride6&&!a.convoy27&&!a.wc33&&!a.o35&&!a.v36)){const d=f.moves.filter(q=>q.into),c=come27?.get(q.list[0]),p=c?.door?.into||d[Math.floor(rnd()*d.length)]?.into||[q.lead.x,q.lead.y,0];teams.push([q,{ids:q.list.map(who),x:p[0],y:p[1],a:p[2]||0,list:[],speed:q.speed,strange:true,since:c?.since},q.list.slice()])} // 떠난 일행의 자리: 아무도 못 본 새 일행
  if(come27)for(const t of teams.slice()){const q=come27.get(t[2][0]);if(q&&q.since<0&&q.door&&!t[0].crew27){enterLater(f,E,t[0],q);teams.splice(teams.indexOf(t),1)}}
  if(come27){const put=new Set(mine.map(m=>m[0]).concat(teams.flatMap(t=>t[2])));for(const a of come27.body)if(!put.has(a)&&!a.f&&!a.convoy27){const q=f.moves.filter(q=>q.into&&q.path&&!q.reserve38)[0];if(a.party29)f.party29.free(a.party29);mine.push([a,{act:'out',go:false,left:.5+3*rnd(),x:q.into[0],y:q.into[1],a:q.into[2]||0,to:null,door:q,gate:q.id,todo:2,trip:null,sold:0,steps:1,rode:true,stay:true,since:0}])}} // 거둔 몸은 하나도 빠짐없이 놓음
  strip(mine.map(m=>m[0]),f,E)
  for(const [,,L] of teams)for(const a of L)if(a.f){n.remove(a);f.total--;a.f=null}
  for(const p of f.pairs)p.list=p.list.filter(a=>a.f)
  for(const s of f.shops)if(s.tickets.length)s.tickets=s.tickets.filter(t=>t.a.f)
  // 2. 흐른 시간만큼 넘김
  info.did={};const seats={n:mine.reduce((n,[,r])=>n+/^(eat|menu|food|bell)$/.test(r.act),0)};for(const [,r] of mine){if(r.act==='show')r.until=r.end-dt;evolve(r,r.since??dt,f,E,rnd,info.did,seats);if(r.stay)r.gone=false}
  delete f.life27
  const seat=finder(f,E),free=q=>n.free(q[0],q[1],.2,q[3]??-1)&&!n.near(q[0],q[1],null,.56)
  const count=k=>{info.acts[k]=(info.acts[k]||0)+1;info.people++}
  // 나간 사람을 먼저 모두 내보낸 뒤 새 손님을 받음(같은 사람이 되돌아오지 않게). 직원은 늘 그 사람
  const I=id36(),R=I?.rooms.get(key);info.left=sheet27?stats.cast.바뀐사람:0;info.sold=0;if(sheet27)info.day=stats.cast
  if(R?.sim===sim&&!sheet27){const L=mine.filter(([a,r])=>r.gone&&!r.crew&&I.records.get(a.identity36)?.party.length===1).map(([a])=>[a,R.people.findIndex(r=>r.actor===a)]).filter(([,i])=>i>=0),old=pool.length;for(const [a] of L){const r=mine.find(m=>m[0]===a)[1];depart(a,key,I,r.via||r.exit&&f.moves.find(q=>q.id===r.exit.id&&q.out)||null,clock()-(r.ago||0)+HOP)}
   // 이 층으로 오는 에스컬레이터·승강기를 탄 사람: 빈 자리부터, 모자라면 곧 나갈 사람과 바꿈
   for(const [id,r] of rec.rows){const p=r?.extra&&!byId.has(id)&&!r.taken&&I.records.get(id);if(p&&!p.actor&&p.home===key){r.taken=true;away(p,r.extra,key,null,clock());Object.assign(pool.at(-1),{dest:key,row:r})}}
   const come=called(key,I),spare=mine.filter(m=>!m[1].gone&&/^(leave|out)$/.test(m[1].act)&&!m[1].back&&lone(m[0],I)).sort((p,q)=>p[1].left-q[1].left).map(m=>[m[0],R.people.findIndex(r=>r.actor===m[0]),1]).filter(m=>m[1]>=0),room=L.concat(spare);info.rode=0
   for(const e of come){const s=room.shift();if(!s)break;const [a,i,swap]=s,m=mine.find(m=>m[0]===a);if(swap)depart(a,key,I,f.moves.find(q=>q.id===m[1].port&&q.out)||null);else L.shift();newcomer(a,key,I,E,R,i,e);const r=e.row||arrival(f,e);if(r.act==='show')r.until=(r.end??0)-dt;evolve(r,e.row?dt:Math.max(0,clock()-e.at),f,E,rnd,info.did,seats);r.gone=false;m[1]=r;info.rode++}
   for(const [a,i] of L)newcomer(a,key,I,E,R,i);info.left=L.length+info.rode;info.from=old}
  // 일행: 그동안 층을 옮긴 일행을 내보내고, 같은 수의 다른 일행을 들임. 이 층으로 오던 일행이 먼저
  if(R?.sim===sim&&teams.length&&!sheet27){const come=calledCrews(key,I),out=[];info.crews=0
   for(const t of teams)if(t[1].exit||!t[1].strange&&whole(t[2])&&rnd()<1-Math.exp(-dt/GO))out.push(t)
   for(const e of come)if(!out.some(t=>t[2].length===e.n&&!t.for27)){const t=teams.find(t=>!out.includes(t)&&whole(t[2])&&t[2].length===e.n);if(t){t.for27=e;out.push(t)}}else out.find(t=>t[2].length===e.n&&!t.for27).for27=e
   for(const t of out){const [q,g,L]=t,P=f.moves.filter(q=>q.out&&q.path&&q.type==='escalator'&&!q.stair&&goes(key,q)),port=g.exit?f.moves.find(q=>q.id===g.exit.id&&q.out):P[Math.floor(rnd()*P.length)];if(!port&&!t.for27)continue
    if(!g.strange)crewAway(L,key,I,port||null,g.exit?rec.clock+HOP*.8:clock()-rnd()*dt+HOP,q.kind,q.speed)
    const e=crewIn(L,key,I,E,R,t.for27||null);info.crews++;info.left+=L.length
    if(e?.dest===key&&e.at>clock()-2){f.party29.free(q);crewEnter(f,E,L,e,e.kind,e.speed);teams.splice(teams.indexOf(t),1)}
    else{const d=e&&door(f,e)||f.moves.filter(q=>q.into)[0],p=d?.into||[g.x,g.y,0];t[1]={...g,x:p[0],y:p[1],a:p[2]||0,list:[]}}}}
  // 3. 자리가 정해진 사람부터: 앉은 사람 → 보고 있는 사람 → 이야기 → 줄 → 걷는 사람. 일행은 자리를 많이 쓰므로 맨 먼저
  for(const [q,g,L] of teams){if(party(q,g,L,g.list.length?dt:g.since!=null?Math.max(g.since,1.5):Math.max(dt,20),f,E,seat,rnd))info.groups++;else{info.groupsLost++;if(come27)enterLater(f,E,q,{since:0,door:f.moves.find(q=>q.into&&q.path&&!q.reserve38)})/* 설 데를 못 찾은 일행: 문으로 들어옴 */}}
  const rank=r=>r.act==='out'?99:(r.go?60:({sit:0,eat:0,menu:0,show:0,consult:0,bell:5,chat:10,look:20,till:30,food:30}[r.act]??50))+(r.steps?1:0)
  mine.sort((p,q)=>rank(p[1])-rank(q[1])||(p[1].place??99)-(q[1].place??99))
  const pairs=new Map();for(const [a,r] of mine)if(r.act==='chat'&&!r.go&&r.steps===0){let L=pairs.get(r.pair);if(!L)pairs.set(r.pair,L=[]);L.push([a,r])}
  const LIST={sit:f.rests,show:f.rests,eat:f.open,menu:f.open,consult:f.desks,look:f.visits},at=v=>v.q||v.seat
  const good=v=>v&&!v.owner&&!v.reserved38&&!v.off9&&free(at(v))&&!(at(v)[3]>=0&&E.seatBusy(f,at(v)))
  // 그 자리가 찼으면 같은 종류의 다른 빈 자리. 하던 일을 그대로 잇는 사람(steps 0)은 남의 자리로 옮기지 않음
  function slot(a,r){const L=r.seat>=0?f.open:LIST[r.act],v=L?.[r.seat>=0?r.seat:r.v];if(good(v))return v
   if(!L||r.steps===0||r.act==='consult')return null
   const w=r.act==='eat'||r.act==='menu'?(v?.shop?v.shop.slots:f.open.filter(o=>!o.shop)):r.act==='show'?f.audience||[]:r.act==='look'?f.visits.filter(o=>o.room===v?.room):f.rests.filter(o=>!o.hall&&!o.out8)
   for(let i=0,k=Math.floor(rnd()*w.length);i<w.length;i++){const o=w[(i+k)%w.length];if(!o.only&&!o.blockedExit29&&!n.shut37?.(at(o)[0],at(o)[1])&&(!n.part||n.same(r.x,r.y,at(o)))&&good(o))return o}return null}
  const meal=(a,r,where,amt)=>{const m=r.meal;if(hall)hall.plant(a,m||{shop:r.shop},where,amt);else if(where!=='kitchen'&&(m||where==='table')){a.food8=null;a.meal27={dish:m?.dish||null,amt,water:m?.water??.3+.6*amt}}}
  const sitDown=(a,r,v)=>{E.spawn(a,f,at(v));E.book(a,v);a.sat6=-9;const left=Math.max(.6,r.left)
   if(r.act==='consult'){E.timed(a,'consult',11,v.agent);a.due=v.agent.due=E.time+left}
   else if(r.act==='eat'){a.ate=true;a.chain=63;a.s=v.shop?.table?v.shop:null;E.stop(a,'eat',18,left);a.since=-1;const part=r.steps&&r.whole?Math.min(1,Math.max(.05,r.left/r.whole)):r.meal?.amt??.6;meal(a,r,'table',part)}
   else if(r.act==='menu'){a.ate=true;a.chain=1;a.s=v.shop;E.stop(a,'menu',11);a.since=-1;v.shop.tickets.push({a,at:E.time+Math.max(.5,left)})}
   else if(r.act==='show'){a.showEnd=E.time+Math.max(.6,r.until??left);a.lastShow=a.showEnd+9;E.takeShowSeat(a)}
   else if(r.scene>=0)E.eventStart(a,f.p.upper.choices[r.scene],true,true)
   else E.stop(a,'sit',11,left)
   a.preseated=true}
  for(const [a,r] of mine){
   a.todo=Math.max(0,r.todo);a.pair=null;a.ate=!!r.ate;a.ateAt=r.ate?E.time-(r.fed||0):undefined
   if(r.trip&&r.trip.room!=null)a.trip={room:r.trip.room,tills:f.shops.filter(o=>o.retail&&o.room===r.trip.room),left:r.trip.left,buy:r.trip.buy}
   const s0=r.shop>=0?f.shops[r.shop]:null
   if(r.act==='out'){ // 층 밖: 이 층에는 없고 남은 초 뒤에 들어옴
    outside(a,r,key,f,E);sell(a,r,f,E);count('밖');continue
   }
   let ok=false
   if(!r.go){
    if(/^(sit|consult|eat|menu|show)$/.test(r.act)){const v=slot(a,r);if(v&&(r.act!=='menu'||v.shop)){sitDown(a,r,v);ok=true}}
    else if(r.act==='bell'&&s0){const q=[s0.wait[r.v],...s0.wait].find(q=>q&&!q.owner&&free(q));if(q){E.spawn(a,f,[q[0],q[1],q[2],-1]);E.book(a,q);a.s=s0;a.ate=true;a.hasBag=false;a.chain=7;meal(a,r,'kitchen',1);E.timed(a,'bell',19);a.due=E.time+Math.max(.6,r.left-3);ok=true}}
    else if(r.act==='chat'){const L=pairs.get(r.pair),p=f.pairs[r.pair];if(L?.length===2&&p&&p.list.length<2&&L.every(([b])=>b===a||!b.f||b.pair===p)&&free(p.pair[r.side])){E.spawn(a,f,p.pair[r.side]);a.pair=p;p.list.push(a);E.stop(a,'chat',15,r.left);a.record='chat';ok=true}}
    else if(r.act==='look'){const v=slot(a,r);if(v){E.spawn(a,f,v.q);E.book(a,v);if(r.scene>=0)E.eventStart(a,f.p.upper.choices[r.scene],true,true);else E.stop(a,'look',19,r.left);ok=true}
     else if(r.steps===0&&free([r.x,r.y])&&n.nearest(r.x,r.y,1.25)>=0){E.spawn(a,f,[r.x,r.y,r.a]);E.stop(a,'look',19,r.left);ok=true}}
   }
   if(!ok){
    const p=r.steps===0&&dt<.5&&free([r.x,r.y,0,-1])&&n.free(r.x,r.y,.27)&&n.nearest(r.x,r.y,1.25)>=0?[r.x,r.y,0]:seat(r.x,r.y,n.part?(x,y)=>n.same(r.x,r.y,[x,y]):null)
    if(!p){info.lost++;const q=f.moves.find(q=>q.into);a.floor='OUT';a.transit={from:key,to:key,port:q.id,type:q.type,id:a.id};E.stop(a,'outside',10,3+5*rnd());continue}
     E.spawn(a,f,[p[0],p[1],r.to?Math.atan2(r.to[0]-p[0],r.to[1]-p[1]):r.a])
    if(r.act==='look'){const v=f.visits[r.v],t=r.touch>=0?E.touch?.spots[r.touch]:null
     if(t&&!(E.can&&t.lift&&!E.can(t))&&n.free(t.x,t.z,.27)&&!n.near(t.x,t.z,a,.62)&&E.touch.reserve(t,a.id)){a.touch7=t;a.act7=null;E.go(a,'browse',[t.x,t.z,t.a,-1]);ok=true}
     else if(good(v)){E.book(a,v);if(r.scene>=0)a.scenePlan=f.p.upper.choices[r.scene];E.go(a,'browse',v.q);ok=true}
     else if(r.trip?.room!=null&&E.look(a,r.trip.room))ok=true}
    else if(/^(sit|show|eat|menu)$/.test(r.act)&&(r.go||r.act!=='show')){const v=slot(a,r);if(v){E.book(a,v);ok=true
      if(r.act==='sit'){if(r.scene>=0)a.scenePlan=f.p.upper.choices[r.scene];E.go(a,'toBench',v.q,a.hasBag?21:10)}
      else if(r.act==='show'){a.showEnd=E.time+(r.until??30);a.lastShow=a.showEnd+9;E.go(a,'toBench',v.q)}
      else if(v.shop?.table){a.s=v.shop;a.chain=1;a.ate=true;E.go(a,'toTable',v.q)}
      else{a.eatery6=f.shops[r.meal?.shop??r.shop]||null;a.chain=31;a.ate=true;a.hasBag=false;meal(a,r,'hand',r.meal?.amt||1);E.go(a,'toSeat',v.q,14)}}}
    else if(r.act==='tray'&&f.returns.length){a.ate=true;a.hasBag=false;a.chain=63;meal(a,r,'hand',Math.min(.3,r.meal?.amt??.1));E.returnTray(a);ok=true}
    else if(s0&&!s0.shut&&(!s0.food||E.order(f,s0))&&(s0.food?s0.fifo.length+s0.approach<s0.queue.length:s0.fifo.length+s0.approach<s0.queue.length-1)&&E.queue(a,s0)){a.ate=a.ate||!!s0.food;ok=true}
    else if(r.act==='leave'&&E.transfer(a,null))ok=true
    if(!ok){if(r.to&&r.act==='walk'&&r.go&&n.nearest(r.to[0],r.to[1],1.25)>=0&&!n.near(r.to[0],r.to[1],null,.56))E.go(a,'stroll',[r.to[0],r.to[1],r.to[2]||0,-1],a.hasBag?21:10);else E.walk(a)}
    info.walkers++
   }
   sell(a,r,f,E)
   count(r.act);if(r.steps===0)info.same++;else info.moved++
  }
  for(const a of mine.map(m=>m[0]).concat(teams.flatMap(t=>t[2]))){a.born=0;a.motion4=null;a.sit4=a.f&&a.chair>=0&&!a.goal?1:0;/* 처음 장면에서 앉아 있던 몸이 남아 걷는 사람이 앉은 채 시작하지 않게 */if(a.tile38)a.tile38.live=false/* 그림 몸이 처음 장면 자리에서 새 자리까지 미끄러져 오지 않게(home38) */}
  const ms=(globalThis.performance?.now?.()||0)-t0;Object.assign(info,{ms});stats.resumed++;stats.ms=ms;stats.last=info
  return info
 }
 // 안 보는 동안 계산을 마친 사람은 봉투를 들고 있음(identity36 영수증까지)
 function sell(a,r,f,E){if(!r.sold)return;stats.last27=(stats.last27||0)+1;const s=a.s;a.s=f.shops.find(o=>o.retail)||null;E.bagged(a);a.s=s}
 function party(q,g,L,dt,f,E,seat,rnd){
  const n=f.nav,pos=[0,1,-1,2],W=(q.kind==='couple'?.61:.685)
  const fits=(x,y,yaw,file)=>{const s=Math.sin(yaw),c=Math.cos(yaw),P=[];for(let i=0;i<L.length;i++){const d=W*pos[i],z=file?-.69*i:0,u=x+s*z+(file?0:c*d),v=y+c*z-(file?0:s*d);if(!clear(u,v)||!n.line(x,y,u,v,.29))return null;P.push([u,v,yaw,-1])}return P}
  const tight=f.party29?.hush,clear=(u,v)=>{const i=n.ids[n.grid(u,v)];return i>=0&&(dt<1||!tight?.(u,v))&&!n.privy[i]&&!n.sealed?.[i]&&!n.privyAt(u,v)&&!n.inWC38?.(u,v,.3)&&n.free(u,v,.323)&&!n.near(u,v,null,.74)}
  let P=dt<1&&g.list.every(([x,y])=>clear(x,y))?g.list.map(([x,y,a])=>[x,y,a,-1]):null,file=false
  // 서서 쉬는 시간까지 쳐서 초당 0.45 m 남짓 감
  const reach=Math.min(45,dt*.45*(g.speed||1)),spots=f.p.walk.concat(f.p.look||[])
  if(!P){const L2=spots.map(p=>[p,Math.abs(hyp(p[0]-g.x,p[1]-g.y)-reach*(.5+.5*rnd()))]).sort((a,b)=>a[1]-b[1]).slice(0,24)
   for(const [p] of [...(reach<2?[[[g.x,g.y,g.a]]]:[]),...L2]){const o=seat(p[0],p[1],null,.9,3);if(!o||!n.free(o[0],o[1],.6)||!clear(o[0],o[1]))continue/* 첫 사람이 설 수 없으면 어느 쪽을 봐도 안 됨 */;for(const k of [0,1])for(let j=0;j<8&&!P;j++){P=fits(o[0],o[1],g.a+j*Math.PI/4,k===1);file=k===1}if(P)break}}
  // 그래도 없으면 있던 데서 가까운 칸부터(예전에는 층 아무 데나 놓아 10초 만에 49 m 옆에 서 있었음, 12/29)
  if(!P){const S=[];for(let i=0;i<n.N;i++){const d=hyp(n.X[i]-g.x,n.Y[i]-g.y);if(d<reach+22)S.push([i,Math.abs(d-reach*.7)])}S.sort((a,b)=>a[1]-b[1]);for(let i=0;i<S.length&&i<6000&&!P;i+=1+(i>>8))if(clear(n.X[S[i][0]],n.Y[S[i][0]]))for(const j of [0,1,2,3]){file=j%2===1;if(P=fits(n.X[S[i][0]],n.Y[S[i][0]],g.a+j*Math.PI/4,file))break}}
  for(let i=0;i<1500&&!P;i++){const k=Math.floor(rnd()*n.N),yaw=rnd()*6.283;file=i%2===1;P=clear(n.X[k],n.Y[k])?fits(n.X[k],n.Y[k],yaw,file):null}
  if(!P)return false
  const [x,y,yaw]=P[0]
  L.forEach((a,i)=>{E.spawn(a,f,P[i]);a.state='partyWalk';a.pose=10;a.goal=null;a.due=Infinity;a.way29=a.need29=a.bend29=null;a.jam29=0;a.ox29=a.x;a.oy29=a.y;a.evade29=0;a.yawAt29=-9;a.look29=null;a.intent29='walk';a.aisle42=null;a.path29=[a.x,a.y,a.a,-1];a.speed=q.speed;a.born=0})
  Object.assign(q,{heading:yaw,across:false,spread:file?0:1,wayX:x,wayY:y,aim:null,tail:0,length:1,next:0,waiting:0,rest:0,until:0,away29:undefined,clearUntil42:0});q.hx[0]=x;q.hy[0]=y
  return true
 }
 return {save,resume,moved,swapped,landed,tick,crews,crowd,where,has,evolve,whither,book,stats,pool,rides,skip(s){T+=s},clear(){sheet=job=null;setTimeout(warm,50);tie.clear();faces.clear();book.clear();pool.length=crews.length=0;minted=0},get clock(){return T},get sheet(){return sheet},tie,get minute(){return minute()}}
})()

// 층 자료(P.floors[층], D[층])만 보고 돈다. 층 이름으로 갈라지는 줄은 없음.
// The service station owns its FIFO, pager slots, staff and pass.
// A transfer removes an ID from the source grid before it can enter the other.
function simulation(D,P,count=420,seed=121921,audit=false,lift=null,bodies=null,{food=null,touch=null,can=null,carry=null,ext=null,play=null,family=false,kids=false,parties=true}={}){
 const random=rng32(seed),any=v=>v[Math.floor(random()*v.length)]
 const A36=globalThis.Audit36?.on?globalThis.Audit36:null
 const frames={},active=[],roster=[],stats={done:0,customers:new Set(),sales:0,face:0,offers:0,times:{},events:{},recent:[],transfer:{},swept:0,maxPhase:{},offices:{},passports:0,sample:[],replans:{},freeze:0,jump:0,wall:0,touch:0,over1:0,stall:0,peakWait:0,invalid:0,stuck:[],peakBodies:0,peakStep:0,held:0,pending:0,badId:0,visits:0}
 let time=0,acc=0,step=0,roles=0,clock=0,X=null // X = 바깥 부품(b1.js): 아래 X?. 줄에서 먼저 물어봄. 없으면 그대로
 const minute=P.minutesPerSecond,inc=(dict,key)=>dict[key]=(dict[key]||0)+1
 const gTime=(k,s=null)=>{
  let [l,m,h]=s?.times?.[k]||P.times[k],r=random()
  return (r<(m-l)/(h-l)?l+Math.sqrt(r*(h-l)*(m-l)):h-Math.sqrt((1-r)*(h-l)*(h-m)))/minute
 }
 function record(k,dt){
  let slot=stats.times[k]||(stats.times[k]={n:0,total:0,lo:Infinity,hi:0})
  slot.n++;slot.total+=dt*minute;slot.lo=Math.min(slot.lo,dt*minute);slot.hi=Math.max(slot.hi,dt*minute)
 }
 for(let key of Object.keys(P.floors).filter(k=>D[k])){
   let p=P.floors[key],d=D[key],src={...d,items:d.items.concat(p.extras||[]),chairs:d.chairs.concat(p.chairs||[])}
   // 직원 식당의 배식 예약과 일반 손님용 의자는 같은 실물이다.
   // 시간표 미사용 판에서는 원래 70석과 한 줄을 그대로 둔다.
   const meals38=key==='14F'&&globalThis.supply33?.kitchens33?.[key]?.bites
   const booked38=meals38?.length?new Set(meals38.map(b=>b.seat)):null
   if(booked38)p={...p,counters:p.counters.map(c=>({...c}))}
   if(booked38)for(const c of p.counters)if(c.id==='28-직원 식당'&&c.queue.length===3){
     c.queue=c.queue.map((q,i)=>[i===1?301.27:i===2?300.45:q[0],...q.slice(1)])
   }
   let nav=buildNav(src,key)
   if(p.retail||p.upper){
    // 일반 계산 줄의 중심 간격은 원래 약 79 cm. 줄을 통로로 늘리지 않고 마지막 대기 칸 수를 줄인다.
    const spread38=(L,step)=>{
      const out=[L[0]]
      let d=0
      for(let i=1;i<L.length;i++){
       const a=L[i-1],b=L[i],l=Math.hypot(a[0]-b[0],a[1]-b[1])
       if(l<=1e-5)continue
       for(;d+l>=step;d-=step){
        const t=(step-d)/l,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)
        if(Math.hypot(x-out.at(-1)[0],y-out.at(-1)[1])>=.978&&nav.free(x,y,.245)&&nav.line(out.at(-1)[0],out.at(-1)[1],x,y,.18))
          out.push([x,y,...b.slice(2)])
       }
       d+=l
      }
      return out
    }
    p={...p,counters:p.counters.map(o=>{
     if(o.queue.length<3||o.food||o.sequence[0]!=='pay'||o.lane!=null)return o
     const q=spread38(o.queue,1.035)
     return q.length>1?{...o,queue:q}:o
    })}
   }
   // 최초 위치만 검사한다. 실제 이용·청소 동선과 수유실 안의 대여 직원은 그대로 둔다.
   const wc38=globalThis.Restroom33?.data?.get(key)?.rooms.filter(r=>r.type!=='nurse'&&!r.overlap)||[]
   nav.inWC38=(x,z,m=0)=>wc38.length?wc38.some(({bounds:[l,t,r,b]})=>x>l-m&&x<r+m&&z>t-m&&z<b+m):
     ['F','M','A'].includes(nav.privyAt(x,z))
   let f=frames[key]={key,nav,src,p,b:!!p.counters.some(c=>c.food??c.sequence.includes('bell')),route:routing(nav),total:0,dirty:[],moves:[],jobs:[],pairs:[],line:[],shops:[],desks:[],open:[],returns:[],visits:[]}
   for(let q of p.counters.flatMap(v=>[...v.queue,...v.wait,v.pickup,v.staff,v.home,v.home2]).filter(Boolean).concat(p.desks.map(v=>v.staff))){
     if(!q)continue
     const j=nav.grid(q[0],q[1])
     for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
       let i=nav.ids[j+y*nx+x];if(i<0)continue
       const dd=dsq(nav.X[i]-q[0],nav.Y[i]-q[1])
       if(dd<.3721)nav.cost[i]=Math.max(nav.cost[i],dd<.21?10:5)
     }
   }
   nav.f7=f;f.landing7=(x,y)=>landing7(f,x,y);nav.count7=count // 손님이 많은 층은 모두 오른쪽으로 비켜 걸음(motion.js)
   f.shops=p.counters.map(o=>({...o,f,food:o.food??o.sequence.includes('bell'),retail:!(o.food??o.sequence.includes('bell')),fifo:[],approach:0,waiting:[],ready:[],order:null,pass:null,tickets:[]}))
   f.desks=p.desks.map(o=>({...o,f}))
   if(booked38)for(let i=0;i<nav.N;i++){
    // 고정 배식 동선의 비용을 높여 서빙 직원이 지름길로 택하지 않게 한다.
    if(nav.X[i]>301.8&&nav.X[i]<302.81&&nav.Y[i]>-58.54&&nav.Y[i]<-49.2)nav.cost[i]=Math.max(18,nav.cost[i])
   }
   f.pairs=p.pairs.map(pair=>({pair,list:[]}))
   f.hosts=(p.hosts||[]).map(o=>({...o,f}));globalThis.Audit38?.repair?.(f,f.hosts);f.acts=new Set()
   nav.shut37=A36?.shutAt?(x,y)=>A36.shutAt(key,x,y):null/* 영업표로 문 닫은 식당·바 안의 자리는 새로 고르지 않음(12/27 장부 37). 이미 앉은 사람은 마저 먹고 나감 */;f.open=p.seats.map(q=>({q,reserved38:!!booked38?.has(q[3])||p.sit9?.[q[3]]===1/* 물건을 안 뚫고는 앉을 수 없는 자리 */}));for(const s of f.shops)s.slots=(s.tables||[]).map(i=>{f.open[i].shop=s;return f.open[i]});f.returns=p.returns.map(q=>{
     let line=[q]
     for(let j=1;j<P.returnCapacity;j++){
        let z=q[1]-.82*j*Math.cos(q[2])/* 0.76 이면 뒷사람 식판(0.34 m 앞)이 앞자리와 꼭 0.42 m 라 앞자리에 마저 못 들어감 */
        if(!nav.free(q[0],z,.285)||!nav.line(q[0],q[1],q[0],z,.269))break
        line.push([q[0],z,q[2],-1])
     }
     return {q,fifo:[],line}
   })
   // 놀이 자리(moments17)는 그려진 물건을 모르고 찍은 점이라 물건 속일 수 있음: 가장 가까운 빈 곳으로 0.7 m 까지 옮기고, 없으면 그 놀이를 뺌
   if(key==='15F')for(const q of p.rests||[]){
    if(q[3]<0)continue
    const si=Math.sin(q[2]),co=Math.cos(q[2])
    for(const side of [-.11,.11]){
     const x=q[0]+si*.51+co*side,z=q[1]+co*.51-si*side
     // 책상(counter)은 밑이 비어 무릎이 들어감 → 막힌 것으로 안 침. 전에는 책상 앞 의자 18개가 모두 빠져 사무실에 앉은 직원이 없었음
     if(nav.objects.some(o=>{if(o.type==='counter'||o.type==='chair'&&o.id===q[3]||Math.abs(o.x-x)>4||Math.abs(o.y-z)>4)return false;for(const k of [.5,1]){const X=q[0]+(x-q[0])*k-o.x,Y=q[1]+(z-q[1])*k-o.y,l=Math.abs(o.c*X-o.s*Y)-o.u,t=Math.abs(o.s*X+o.c*Y)-o.v;if(l<.075&&t<.075&&(l<=0||t<=0||l*l+t*t<.0056))return true}return false}))q.off6=1
    }
   }
   if(p.upper)for(const q of p.rests||[])if(q[3]>=0&&nav.nearest(q[0],q[1],1.25,q[3],.18)<0)q.off6=1
   if(p.upper?.choices){const ok=(x,y)=>nav.free(x,y,.285)&&nav.nearest(x,y,1.2)>=0;p.upper.choices=p.upper.choices.filter(c=>c.points.every(k=>{const q=k>=0&&p.look[k];if(!q)return !p.rests[-1-k]?.off6;if(nav.free(q[0],q[1],.262)&&nav.nearest(q[0],q[1],1.25)>=0)return true
     for(let r=.08;r<=.72;r+=.08)for(let j=0;j<24;j++){const x=q[0]+r*Math.sin(j*TAU/24),y=q[1]+r*Math.cos(j*TAU/24);if(ok(x,y)){q[0]=x;q[1]=y;return true}}
     q.off6=1;return false}))}
   f.visits=p.look.map((q,i)=>({q,room:q[4],only:q.off6?'X':p.only?.look?.[i]}));// 직원이 홀 대기 위치에 복귀했을 때 벤치에서 빠져나올 1보가 막히는 자리 제외.
   const homes=f.shops.flatMap(s=>[s.home,s.home2]).filter(Boolean)
   f.rests=(p.rests||[]).map((q,i)=>{
     const [x,y,yaw]=q
     return {q,only:q.off6?'X':p.only?.rests?.[i],blockedExit29:homes.some(h=>dsq(x+.58*Math.sin(yaw)-h[0],y+.58*Math.cos(yaw)-h[1])<.51**2)}
   })
   if(booked38){
    for(const v of f.rests)if(booked38.has(v.q[3]))v.reserved38=true
    for(const o of f.shops)o.slots=o.slots.filter(v=>!v.reserved38)
    f.open=f.open.filter(v=>!v.reserved38)
   }
   // 영상·샘을 보는 자리(미디어아트관 11·12층): 문 연 동안 늘 want 명이 앉거나 앉으러 오고, near 명이 서서 봄
   if(p.film){const seats=f.rests.filter(v=>p.linger?.includes(v.q[3])),stand=p.film.stand.map(i=>f.visits[i]).filter(Boolean);for(const v of [...seats,...stand])v.film=true;f.film={want:p.film.want,near:p.film.near,seats,stand}}
   f.outing=p.outing?.length?p.outing.map(i=>f.rests[i]):null;for(const v of f.outing||[])v.out8=true // 매장 밖 쉼터(8층 하늘 마당): 멀어도 일부러 걸어가 앉음
   f.rooms=[...new Set(f.visits.map(v=>v.room))].filter(r=>r!=null).map(room=>({room,n:f.visits.filter(v=>v.room===room).length,tills:f.shops.filter(o=>o.retail&&o.room===room)}))
   if(p.retail)for(const room of f.rooms){
     room.width=p.entrance[room.room]||1
     room.places=f.visits.filter(v=>v.room===room.room)
   }
   f.stalls=f.shops.filter(o=>o.retail&&!f.rooms.some(r=>r.room===o.room))
   if(p.upper?.performance){
     const o=p.upper.performance
     f.audience=o.audience.map(i=>f.rests[i]);for(const v of f.audience)v.hall=true
   }
   // 거닐 자리가 70곳뿐이라 손님 320명이면 가까운 자리는 늘 임자가 있어 건물 끝에서 끝으로 걸었음 → 넓은 통로에 3.2 m 넘게 떨어뜨려 손님 수의 반까지 더 놓음
   if(!p.more7&&(p.retail||p.upper||p.auto)&&!p.closed36&&!p.upper?.staffOnly&&key!=='B2'){
     const eats7=[...(p.seats||[]),...(p.upper?.performance?.audience||[]).map(i=>p.rests[i]).filter(Boolean)]
     p.more7=true;const base=p.walk.length,want=Math.min(170,Math.round(count*.5)),keep=[...f.shops.flatMap(s=>[...(s.queue||[]),s.pickup,s.home,s.home2].filter(Boolean)),...p.portals.flatMap(o=>[o.into,o.out].filter(Boolean)),...(p.gates||[]).map(g=>[g.x,g.z])]
     for(let k=0,i=7919%nav.N;k<nav.N&&p.walk.length<want;k++,i=(i+7919)%nav.N){const x=nav.X[i],y=nav.Y[i]
       if(nav.privy[i]||nav.sealed?.[i]||!nav.free(x,y,1.05)||nav.inWC38?.(x,y,.6)||p.walk.some(q=>dsq(q[0]-x,q[1]-y)<10.2)||keep.some(q=>dsq(q[0]-x,q[1]-y)<3.6)||eats7.some(q=>dsq(q[0]-x,q[1]-y)<9)||p.quiet6?.some(q=>x>q[0]-.4&&x<q[2]+.4&&y>q[1]-.4&&y<q[3]+.4))continue
       p.walk.push([x,y,((i*2654435761>>>0)%6283)/1000,-1])}
     f.walkMore=p.walk.length-base}
   f.moves=p.portals.filter(o=>o.type!=='elevator'||!lift?.accept||lift.accept(o.id)).map(o=>({...o,f}))
   // 늘 한자리에 서 있는 직원(계산대·상담·안내) 뒤로만 드나들 수 있는 구석: 손님이 들어가거나 거기서 시작하면 못 나옴(1층 상담 자리 뒤에서 10분 내내 갇힘)
   // → 직원 둘레 0.53 m 를 막고 드나드는 곳에서 걸어 닿는 칸만 씀
   {const fixed=[...p.counters.flatMap(o=>[o.staff,o.chef]),...p.desks.map(o=>o.staff),...(p.hosts||[]).map(o=>o.q)].filter(Boolean),wall=new Uint8Array(nav.N),far=new Uint8Array(nav.N).fill(1),q=[]
    for(const o of fixed){const j=nav.grid(o[0],o[1]);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const i=nav.ids[j+y*nx+x];if(i>=0&&dsq(nav.X[i]-o[0],nav.Y[i]-o[1])<.53*.53)wall[i]=1}}
    for(const o of p.portals)for(const z of [o.into,o.out]){const i=z?nav.nearest(z[0],z[1],1.25):-1;if(i>=0&&far[i]){far[i]=0;q.push(i)}}
    for(let h=0;h<q.length;h++)for(let e=q[h]*8,end=e+nav.deg[q[h]];e<end;e++){const v=nav.links[e];if(far[v]&&!wall[v]){far[v]=0;q.push(v)}}
    let n=0;for(let i=0;i<nav.N;i++)n+=far[i]
    if(q.length&&n<nav.N*.2){nav.sealed=far;const bad=z=>{const i=nav.nearest(z[0],z[1],1.25,z[3]??-1,z[3]>=0?.18:0);return i>=0&&far[i]===1};let k=0;for(const v of [...f.visits,...f.rests,...f.open,...p.walk])if(v.q?bad(v.q):bad(v)){v.only='X';k++}f.sealed6=[n,k]}
   }
   f.gates=(p.gates||[]).map(([x,z,a,w])=>({x,z,w,n:0}))
   register6(f)
 }
 // 새 손님: 옷·키·몸을 다시 고름(그림 쪽이 기억해 둔 것도 지움)
 // 몸(얼굴·머리)은 bodies(=['F','M',…])에서 고르고 키를 거기에 맞춤. 가까이 앉거나 이야기하는 둘은 되도록 다른 몸(same6)
 const looks=bodies||['F','F','M']
 function person(a,f=null,x=0,z=0){
  // 둘레 9 m 에 가장 드문 얼굴을 고름(가까울수록 무겁게). 같은 값이면 아무나
  const w=looks.map(()=>random()*.8);if(f)for(const b of active)if(b!==a&&b.f===f&&b.face6!=null){const d=Math.sqrt(dsq(b.x-x,b.y-z));if(d<9)w[b.face6]+=d<3?9:d<6?3:1-(d-6)/3}
  const k=w.indexOf(Math.min(...w));a.face6=k;const old=a.stature;a.stature=looks[k]==='M'?.965+.105*random():.895+.095*random();a.stride*=Math.pow(a.stature/old,-.42);a.speed=Math.min(1.32,a.speed*(.95+.1*random()));a.lane6=.04+.34*random()}
 const same6=(a,x,y,r,f)=>{let n=0;for(const b of active)if(b!==a&&b.f===f&&b.face6===a.face6&&b.face6!=null&&dsq(b.x-x,b.y-y)<r*r)n++;return n}
 function renew(a,f,p){if(a.identity36)return;if(A36?.keep?.(a,f,p))return;a.packed36=a.bagContents36=null;dress(a,a.role,'A',random);if(a.role==='guest')person(a,f,p[0],p[1]);a.carry6=null;if(carry&&a.role==='guest')a.carry6=carry(a,false);a.body6=a.wear6=a.stride6=a.hand6=null;a.k6=0}
 function spawn(a,f,p){
   S9?.drop(a)
   a.floor=f.key;a.f=f;f.total++;a.a=a.pa=a.ra=p[2];a.x=a.px=a.rx=p[0];a.y=a.py=a.ry=p[1]
   a.born=step;a.chair=p[3]??-1;a.exitChair=-1;a.foot=null;a.four=null;a.lock=null;a.pull4=null;a.motion4=null;a.actor4=null;a.goal=null;a.frozen=a.blocked=0;a.walk=0
   f.nav.insert(a);S9?.seat(a)
 }
 function make(f,role,q,s){
   let a=actor46({id:roster.length+1,todo:1,role,shop:s?.id,station:s,pose:10,blend:1,state:'idle',due:Infinity,side:1,target:null,goal:null,task:null,seatH:.451})
   dress(a,role,role==='chef'?'C':role==='server'?'B':'A',random);if(role==='guest'){person(a,f,q[0],q[1]);if(carry)a.carry6=carry(a,false)}
   if(role==='employee'){
     a.uniform38=['office','desk','brand','tech'][a.id%4]
     a.sex33=a.sex||STAFF_SEX[a.uniform38]
   }
   spawn(a,f,q)
   active.push(a);roster.push(a)
   return a
 }
 function go(a,to,p,pose=10){
   if(a.role==='server'&&to==='serverWalk'&&A36?.outOfQueue?.(a,p)){
    const u=a.f.p.walk.filter(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1.35&&!A36.outOfQueue(a,q)&&a.f.nav.free(q[0],q[1],.33))
    if(u.length&&!a.job&&!a.ticket)p=u[0]
   }
   if(!p)throw Error(to+' missing')
   if(!a.cart7&&a.f?.prefetch31)a.f.prefetch31(p)
   a.state=to;a.goal=p;a.due=Infinity;a.pose=pose;a.tray=pose===14;a.target=null;a.best=Infinity;a.via=null;a.field=null
   a.frozen=a.blocked=a.tryAt=0;a.depart=time;a.blend=1
   if(a.chair<0&&p[3]>=0&&!(S9&&!S9.off(a)&&S9.plan(a.f,p)))a.chair=p[3] // 의자 앞에 설 때까지는 그 의자도 막힌 물건(seats9.js)
 }
 function stop(a,k,pose=10,dt=null){
   if(pose===17)pose=10 // 일하는 자세(두 팔 앞으로)는 손에 든 것이 그려질 때만: 조리·서빙 물건은 주방 부품이 손을 따로 맡음(hold6). 빈손으로 두 팔 뻗고 서 있었음(광수 12/27)
   a.state=k;a.pose=pose;a.tray=pose===14;a.target=null;a.blend=1;a.goal=null;a.field=null;a.since=time
   a.due=dt===null?Infinity:time+dt
 }
 function timed(a,k,pose,staff){
   if(staff&&['pay','bag','pickup'].includes(k))A36?.freeHand?.(a)
   if(a.tour36&&k==='consult')A36?.notify?.(a.id,a.f.key,'visitor',A36.visitorMessage[a.locale36])
   let s=gTime(k,a.s||(k==='consult'?a.slot:null))
   if(a.role==='guest'&&a.f?.p.retail&&count>200&&/^(look|view|rest|chat)$/.test(k))s*=2.2 // 옷 매장 층: 한자리에서 더 오래 봐서 복도를 오가는 사람이 줄어듦
   stop(a,k,pose,s);a.record=k
   if(staff){
     inc(stats.offices,staff.shop+'/'+k)
     a.a=Math.atan2(staff.x-a.x,staff.y-a.y);staff.a=a.a+PI
     let mid=[(a.x+staff.x)*.5,(a.y+staff.y)*.5,1.105]
     if(k==='order')A36?.pointMenu?.(a,a.s)
     let hand=['pay','bag','pickup'].includes(k)
     const cup=k==='pickup'&&!!a.s?.takeout;a.cup6=staff.cup6=cup;if(carry&&(k==='bag'||cup)){a.new6=carry(a,'next');a.new6.H=a.stature;staff.new6=a.new6}
     if(k==='bag'&&a.new6){
       const it=globalThis.PROPS6_DATA?.items?.[a.new6.kind]
       const top=a.s?.top??staff.station?.top??.95
       mid[2]=Math.max(mid[2],top-(it?.min?.[1]??-.32)*a.stature+.014-.105)
     }
     stop(staff,'at_'+k,hand?(k==='pay'?20:12):15,s)
     if(hand){
      if(a.f?.key==='B1'&&a.s?.counter&&!a.s.lane&&k==='bag'){
        const [x,z,w,d,r]=a.s.counter
        const u=Math.min(.23,w*.24)*Math.sign((a.x-x)*Math.cos(r)-(a.y-z)*Math.sin(r)||1)
        mid=[x+u*Math.cos(r)+.09*Math.sin(r),z-u*Math.sin(r)+.09*Math.cos(r),Math.max(1.105,a.s.top+.22)]
      }
      staff.target=a.target=globalThis.Audit37?.exchange(a,staff,k,mid)||mid
      let x=staff.x-a.x,y=staff.y-a.y
      stats.offers++
      if(Math.cos(a.a-staff.a)<-.98&&(Math.sin(a.a)*x+Math.cos(a.a)*y)>.48&&Math.hypot(x,y)<1.76)stats.face++
     }
   }
   globalThis.Audit38B?.timed(a,k,time,s,staff)
 }
 function idleStaff(a){
  stop(a,a.role==='chef'?'cook':'ready',a.role==='chef'?17:10)
 }
 // 남·여가 정해진 자리(탈의실·화장실·수유실)는 그 사람만 고름. who6 = 지금 자리를 고르는 사람
 let who6=null
 const STAFF_SEX={office:'F',desk:'F',brand:'F',tech:'M'},sexOf=a=>a.kid6||a.familyBody29?null:
   a.sex33||a.sex||({guest_26:'F',guest_27:'M'})[a.work6]||(a.role==='guest'?looks[a.face6]:null)
 const lonely=(nav,p)=>{for(const a of active)if(a.f?.nav===nav&&(dsq(a.x-p[0],a.y-p[1])<36||a.goal&&dsq(a.goal[0]-p[0],a.goal[1]-p[1])<36))return false;return true}
 // 멈춰 서면 안 되는 자리: 에스컬레이터 타고 내리는 곳 2.5 m, 승강기·매장 문 앞 1.2 m
 const landing7=(f,x,y)=>{const L=f.land7??=[...(f.p.portals||[]).filter(o=>o.type==='escalator').flatMap(o=>[o.into,o.out]).filter(Boolean).map(p=>[p[0],p[1],6.25]),...(f.p.gates||[]).map(g=>[g.x,g.z,1.44])];for(const q of L)if(dsq(q[0]-x,q[1]-y)<q[2])return true;return false}
 // 그 자리 1.7 m 안에 서 있거나 그리로 가는 남이 넷이면 찬 곳
 // 사무실 바퀴 의자(긴 의자·쉼터 의자 말고)
 const deskSeats=f=>f.desk15??=f.rests.filter(v=>{const c=v.q[3]>=0&&D[f.key].chairs[v.q[3]];return c&&!c[8]&&c[4]>=.58&&c[4]<=.66&&!v.only&&!v.q.off6})
 // 의자 한 자리에 한 사람: 같은 의자를 다른 목록(쉬는 자리·장면·나들이)이 따로 예약해 둘이 앉던 것을 여기 하나로 막음(장부 25, 5·12층). 앉아 있거나, 그리로 가는 중이거나, 예약한 사람이 있으면 참
 function seatBusy(f,p,self=null){
   if(!f||!(p?.[3]>=0))return false
   for(const b of active){if(b===self||b.f!==f)continue
     const g=b.goal,q=b.slot&&(b.slot.q||b.slot.seat)
     if(b.chair===p[3]&&!(b.exitChair>=0&&!b.seat9)||g?.[3]===p[3]||q?.[3]===p[3])return true
     if(b.chair>=0&&(b.x-p[0])**2+(b.y-p[1])**2<.2025||g?.[3]>=0&&(g[0]-p[0])**2+(g[1]-p[1])**2<.2025)return true
   }
   return false
 }
 const full7=(f,x,y,a)=>{let n=0;for(const b of active)if(b!==a&&b.f===f&&!(b.chair>=0)&&!(a?.party29&&b.party29===a.party29)&&(b.goal?dsq(b.goal[0]-x,b.goal[1]-y):dsq(b.x-x,b.y-y))<2.9&&++n>3)return true;return false}
 // 붐빔 표(5 m 칸, 5초쯤 뒤따름): 갈 곳을 고를 때 거기까지의 길목이 붐비면 덜 고름
 function heat7(f){const H=f.heat7||(f.heat7=new Float32Array(20*22));for(let i=0;i<H.length;i++)H[i]*=.8;for(const a of active)if(a.f===f&&!(a.chair>=0)){const i=((a.x-256)/5|0)+20*((a.y+66)/5|0);if(H[i]!==undefined)H[i]+=.2}}
 const jam7=(f,x,y,u,v)=>{const H=f?.heat7;if(!H)return 0;const d=Math.hypot(u-x,v-y),n=Math.max(1,Math.ceil(d/5));let s=0;for(let i=1;i<=n;i++){const h=H[((x+(u-x)*i/n-256)/5|0)+20*((y+(v-y)*i/n+66)/5|0)]||0;s+=Math.max(0,h-3)}return s}
 // full7 과 같은 답. 자리 수백 곳을 이어 물을 때는 사람들이 가는 곳을 한 번만 모아 둠(자리마다 전원을 다시 훑지 않게)
 const spots7=(f,a)=>{const L=[];for(const b of active)if(b!==a&&b.f===f&&!(b.chair>=0)&&!(a?.party29&&b.party29===a.party29))b.goal?L.push(b.goal[0],b.goal[1]):L.push(b.x,b.y);return L}
 const thick7=(L,x,y)=>{let n=0;for(let i=0;i<L.length;i+=2){const u=L[i]-x,v=L[i+1]-y;if(u*u+v*v<2.9&&++n>3)return true}return false}
 function freeSlot(arr,nav,x,y,range=0,filter=null){
   if(!arr.length)return null
   let at7=null
   let start=Math.floor(random()*arr.length),best=null,score=1e9
   for(let i=0;i<arr.length;i++){
     let v=arr[(start+i)%arr.length],p=v.q||v.seat||v
     if(v.reserved38||v.courtBusy38||v.owner||nav.shut37?.(p[0],p[1])||v.only&&(!who6||v.only!==sexOf(who6))||filter&&!filter(v)||nav.part&&!nav.same(x,y,p)||nav.near(p[0],p[1],null,range?.74:.56)||(p[3]>=0?!nav.kneeRoom(p,null)||nav.legs(p[0],p[1],null,.25):nav.legs(p[0],p[1],null))||!(p[3]>=0)&&nav.f7&&(landing7(nav.f7,p[0],p[1])||range&&thick7(at7||=spots7(nav.f7,who6),p[0],p[1]))||p[3]>=0&&seatBusy(frames[nav.key],p,who6))continue
     if(!range){if(!v.blockedExit29&&!nav.inWC38(p[0],p[1]))return v;continue}
     // 대기 위치와 겹치는 벤치만 건너뛴다. 다른 자리의 추첨 순서는 유지한다.
     let s=dsq(p[0]-x,p[1]-y)+random()*range
     if(range&&s-420<score&&nav.count7>100)s+=120*jam7(nav.f7,x,y,p[0],p[1])/* 14 → 120, 칸(5 m)에 4명 → 3명부터: 5층 기둥 앞 통로에 6명 넘게 붙는 사람 9.9 → 5.2 % (12/29) */
     if(s-420<score&&lonely(nav,p))s-=420 // 둘레 6 m 에 아무도 없고 가는 사람도 없는 자리는 20 m 밖에서도 찾아감(남쪽 휴게실·마당이 늘 비던 것)
     if(!v.blockedExit29&&s<score){best=v;score=s}
   }
   return best
 }
 // 에스컬레이터는 여럿이 줄지어 타므로 임자 대신 가는 사람 수(load)만 셈
 function book(a,v){a.slot=v;if(v.type==='escalator')v.load=(v.load||0)+1;else if(v.type==='elevator'&&a.home36!=null&&A36?.leave(a.f)){v.load=(v.load||0)+1;a.car36=true}else v.owner=a}
 function release(a){const v=a.slot;if(v){
   // 체험 자리 예약을 풀면 그 자리의 동작과 동행 약속도 함께 끝낸다.
   if(flow42&&a.scenePlan){a.scenePlan=null;a.follows=false}
   a.line9=0;if(v.type==='escalator')v.load--;else if(a.car36){v.load--;a.car36=false}else v.owner=null;a.slot=null}}
 function leaveChair(a){
   a.sat6=null;if(a.chair>=0){a.exitChair=a.chair}
 }
 function walk(a){
   who6=a
   const to36=A36?.inspection?.(a,time)
   if(to36&&a.f.nav.privyAt(to36[0],to36[1])!=='S')return go(a,'stroll',to36) // 상영 중인 스크린 앞·의자 줄 사이로는 점검하러 안 들어감
   if(a.wheel36&&a.f.p.wheels&&random()<.35){const w=freeSlot(a.f.p.wheels,a.f.nav,a.x,a.y);if(w){book(a,w);go(a,'stroll',w,10);return}} // 보는 자리로 그려 둔 휠체어 칸(12층 샘 둘레)
   let v=freeSlot(a.f.p.walk,a.f.nav,a.x,a.y,115, q=>dsq(q[0]-a.x,q[1]-a.y)>10&&(!a.wheel36||a.f.nav.free(q[0],q[1],.51)))
   if(a.wheel36&&globalThis.Audit37)v=globalThis.Audit37.wideWalk(a,v)
   if(!v){stop(a,'rest',10,.75+random());return}
   book(a,v);go(a,'stroll',v,a.hasBag?21:10)
 }
 // 물건 하나를 골라 그 앞으로 감. 서는 자리가 남과 겹치거나 길이 안 닿으면 안 고름
 function reachFor(a,room){
   const nav=a.f.nav,name=room==null?null:a.f.p.roomNames?.[room]??null,busy=a.carry6?.some(q=>q.how==='hand') // 짐이 있으면 한 손에 쥘 만한 것만
   if(room!=null&&name==null)return false
   const s=touch.pick(a.x,a.y,{range:14,room:name,rnd:random,doors:!!X?.door,ok:s=>!nav.privyAt(s.x,s.z)&&!nav.sealed?.[nav.ids[nav.grid(s.x,s.z)]]&&(s.door<0||X.door.fits(a,s))&&(!can||!s.lift||can(s))&&(!X||X.fits(a,s))&&!(busy&&s.lift&&gripOf(s.size,1,s.up).two)&&dsq(s.x-a.x,s.z-a.y)>.8&&nav.free(s.x,s.z,.27)&&!nav.near(s.x,s.z,a,.74)&&!landing7(a.f,s.x,s.z)&&!full7(a.f,s.x,s.z,a)&&nav.nearest(s.x,s.z,1.25)>=0&&!a.f.visits.some(v=>v.owner&&dsq(v.q[0]-s.x,v.q[1]-s.z)<.4)&&!same6(a,s.x,s.z,2.6,a.f)})
   if(!s||!touch.reserve(s,a.id))return false
   a.touch7=s;a.act7=null;go(a,'browse',s.door<0?[s.x,s.z,s.a,-1]:X.door.go(a,s));return true
 }
 function untouch(a){if(!a.touch7)return;if(a.act7)touch.cancel(a.id);touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}
 // 다 와서 몸이 매대를 향하면 손을 뻗기 시작. 팔이 안 닿으면 그냥 보기
 function touchTick(a){
   if(a.act7){if(time>=a.act7.T.end)a.due=time;return}
   const s=a.touch7,wait=time-a.since
   if(wait<.4||wait<2&&(Math.abs(arc(a.ra-s.a))>.06||a.walk>.02||dsq(a.rx-a.x,a.ry-a.y)>.0004))return
   if(s.door>=0&&X.door.wait(a,s))return // 유리문이 열릴 때까지
   // 옷은 대보고, 맨 아래 칸은 쪼그려 봄
   if(play&&!(s.door>=0)&&(s.kind==='옷'&&(!a.f.p.retail||!s.lift||random()<.2)||s.level===0&&random()<.6)&&roomy(a)&&act(a,s.kind==='옷'?'showClothes':'lowShelf',''))return
   const bags=a.carry6?.filter(q=>q.how==='hand')||[],right=bags.some(q=>q.side<0),full=a.carry6?.some(q=>q.side<0&&q.how!=='back')&&a.carry6.some(q=>q.side>0&&q.how!=='back'&&q.how!=='shoulder')
   const q=full?null:touch.begin(s,a.id,clock,{x:a.rx,z:a.ry,a:a.ra,H:a.stature,W:a.build,rnd:random,bag:right,one:bags.length>0,look:(1.8+2.6*random())*(a.f.p.retail&&count>200?1.9:1),...X?.pick(a,s),end:a.f.p.retail?'back':can&&!can(s)?'feel':X?.want(a,s)||(right&&random()<.45?'bag':'back')})
   if(!q){touch.release(s,a.id);a.touch7=null;a.due=time+gTime('look');return}
   a.act7=q;a.due=time+60;inc(stats.events,'만짐 '+q.end)
 }
 function look(a,room=null){
  if(touch&&random()<.85&&reachFor(a,room))return true
  let v=freeSlot(a.f.visits,a.f.nav,a.x,a.y,room==null?100:26,q=>(room==null||q.room===room)&&dsq(q.q[0]-a.x,q.q[1]-a.y)>1.7)
  if(!v)return false
  book(a,v);go(a,'browse',v.q);return true
 }
 function consult(a){
   let v=freeSlot(a.f.desks,a.f.nav,a.x,a.y,260)
   if(!v)return false
   book(a,v);go(a,'fitting',v.seat);return true
 }
 function chat(a){
   let f=a.f
   let s=f.pairs.find(t=>t.list.length===1&&t.list[0]!==a&&(!f.nav.part||f.nav.same(a.x,a.y,t.pair[1]))&&t.list[0].face6!==a.face6&&dsq(t.pair[1][0]-a.x,t.pair[1][1]-a.y)<310)
   if(!s)s=f.pairs.find(t=>!t.list.length&&(!f.nav.part||f.nav.same(a.x,a.y,t.pair[0]))&&dsq(t.pair[0][0]-a.x,t.pair[0][1]-a.y)<260)
   if(!s)return false
   a.pair=s;go(a,'meet',s.pair[s.list.length]);s.list.push(a)
   if(f.p.auto&&s.list.length===1){// 가까이서 거니는 사람을 불러 둘이 이야기
     const b=active.find(b=>b.f===f&&b!==a&&b.role==='guest'&&(b.state==='stroll'||b.state==='view')&&(!f.nav.part||f.nav.same(b.x,b.y,s.pair[1]))&&!(b.cart7||b.park7||b.basket7||b.hand7)&&b.face6!==a.face6&&!b.pair&&dsq(b.x-s.pair[1][0],b.y-s.pair[1][1])<200)
     if(b){release(b);b.record=null;b.pair=s;go(b,'meet',s.pair[1]);s.list.push(b)}
   }
   return true
 }
 // ── 가끔 하는 동작(play = PLAY6): 사진 찍기·손 흔들기·옷 대보기·신발·아래 칸 보기·시식·인사·안내·쇼핑백 건네기.
 // 둘레 9 m 안에 이미 둘이 하고 있으면 안 함 → 한 화면에 두세 명
 function roomy(a){let n=0;for(const b of a.f.acts){if(b.f!==a.f||b.state!=='act'){a.f.acts.delete(b);continue}if(dsq(b.x-a.x,b.y-a.y)<81)n++}return n<2}
 function act(who,name,after,face=null){
   if(!play)return false
   const L=Array.isArray(who)?who:[who];let T
   if(L.some(a=>a.hands7||a.cart7||a.park7||a.basket7||a.hand7||a.sale7))return false // 카트·장바구니·계산대 손을 쓰는 중
   if(name==='showClothes'&&L.some(a=>a.chair>=0||a.sit4>.04||a.carry6?.some(q=>['cup','hand','phone','umbrella'].includes(q.how))))return false
   try{T=play.start(who,name,clock+.45)}catch(e){return false}
   for(const a of L){stop(a,'act',10,T+.5);a.after6=after;if(face!=null&&L.length===1)a.a=face;a.f.acts.add(a)}
   inc(stats.events,'동작 '+name);return true
 }
 function gesture(a){// 거닐다 멈춘 손님
   if(!play||a.f.b&&random()<.5||random()>.24||!roomy(a))return false
   if(random()<.55)return act(a,'camera','')
   const b=active.find(b=>b!==a&&b.f===a.f&&b.role==='guest'&&(A36?.waveNear?A36.waveNear(a,b):dsq(b.x-a.x,b.y-a.y)>9&&dsq(b.x-a.x,b.y-a.y)<100));if(!b)return false
   return act(a,'wave','',Math.atan2(b.x-a.x,b.y-a.y))
 }
 // 매장에 나와 서 있는 직원: 지나는 손님에게 인사 · 시식 권하기 · 길 안내 · 쇼핑백 건네기
 function hostTick(a){
   const h=a.station,f=a.f
   if(dsq(a.x-h.q[0],a.y-h.q[1])>.01)return go(a,'home',h.q)
   if(h.guest){if(h.guest.state!=='hostTo'||h.guest.host6!==h)h.guest=null;else return stop(a,'ready',10,1)}
   a.a=h.q[2]
   if(h.duty36==='고객센터'&&globalThis.Wallet38?.reserve(h,time,active,go,stop,release))return
   if(play&&h.kind!=='serve'&&roomy(a)){
     const near=active.filter(b=>b.f===f&&b.role==='guest'&&!b.s&&!b.pair&&!b.cart7&&!b.wheel36&&b.state==='stroll'&&dsq(b.x-a.x,b.y-a.y)<64)
     if(near.length&&random()<.75){const b=near[~~(random()*near.length)];if(!(b.hostMiss9>time)&&!f.nav.near(h.to[0],h.to[1],b,.6)){release(b);b.record=null;b.host6=h;h.guest=b;h.does=h.kind==='taste'&&random()<.75?'taste':'guide';go(b,'hostTo',h.to);return stop(a,'ready',10,1.5)}}
     if(active.some(b=>b.f===f&&b.role==='guest'&&b.goal&&dsq(b.x-a.x,b.y-a.y)<6.5))if(random()<.35&&act(a,'bow',''))return
   }
   stop(a,'ready',10,4+6*random())
 }
 function meetHost(b){// 손님이 직원 앞에 섬
   const h=b.host6,a=h.agent;h.guest=null
   if(a.state!=='ready'||dsq(a.x-h.q[0],a.y-h.q[1])>.01){b.host6=null;return stop(b,'view',10,1)}
   if(globalThis.Wallet38?.meet(h,b,time,stop))return
   if(h.does==='guide'){if(act(a,'guide',''))return stop(b,'view',10,6.2)}
   else if(act([a,b],h.does,h.does))return
   if(h.does==='giveBag')bagged(b);b.host6=null;stop(b,'view',10,1)
 }
 function bagged(a){a.hasBag=true;if(carry)a.carry6=carry(a,true);if(a.identity36)globalThis.Identity36?.current?.receipt(a,a.s)}
 // ── 앉아서 주문하는 식당(자료의 table): 빈자리에 앉음 → 직원이 주방에서 받아 식탁에 놓아 줌 → 먹고 → 계산대에서 계산
 function dine(a){
   let s=null,best=1e9
   for(const o of a.f.shops)if(o.table&&(!A36||A36.order(a.f,o))){const n=o.slots.reduce((n,v)=>n+ +!!v.owner,0);if(n>=o.slots.length*.92)continue
     const k=Math.hypot(o.pickup[0]-a.x,o.pickup[1]-a.y)*.5+30*n/o.slots.length+26*random();if(k<best){best=k;s=o}}
   if(!s)return false
   const v=seatIn(a,s.slots);if(!v)return false
   book(a,v);a.s=s;a.chain=1;go(a,'toTable',v.q);return true
 }
 // 두 점 사이에 벽이 있나(유리벽 너머 복도에 서지 않게)
 function walled(f,x,z,X,Z){
   const L=f.walls||(f.walls=f.nav.objects.filter(o=>o.type==='wall'||o.type==='door'||o.type==='core'))
   for(const o of L){if(Math.abs(o.x-x)>o.u+2.5||Math.abs(o.y-z)>o.u+2.5)continue
     for(let t=0;t<=1;t+=.06){const a=x+(X-x)*t-o.x,b=z+(Z-z)*t-o.y;if(Math.abs(o.c*a-o.s*b)<o.u+.02&&Math.abs(o.s*a+o.c*b)<o.v+.07)return true}}
   return false
 }
 function beside(f,seat,a){// 앉은 손님 옆에 직원이 설 자리
   const n=f.nav,U=.125;let best=null,err=9
   for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){const k=n.ids[n.grid(seat[0]+i*U,seat[1]+j*U)];if(!(k>=0))continue
     const x=n.X[k],z=n.Y[k],d=Math.hypot(x-seat[0],z-seat[1]),cost38=d+(globalThis.Audit38B?.seatCost?.(seat,x,z)||0);if(d<.58||d>1.7||cost38>=err||globalThis.Audit37?.clearQueue(f,x,z)===false||walled(f,seat[0],seat[1],x,z)||!n.free(x,z,.27)||n.near(x,z,a,.56))continue
     err=cost38;best=[x,z,Math.atan2(seat[0]+.387*Math.sin(seat[2])-x,seat[1]+.387*Math.cos(seat[2])-z),-1]}
   return best
 }
 function waiterTick(a){// 할 일이 있으면 참
   const s=a.station,f=a.f;let t=a.ticket
   if(t&&(t.a.state!=='menu'||t.a.s!==s))t=a.ticket=null
   if(t&&a.state==='serve'){
     globalThis.Audit37?.serve(a,time)
     for(const o of [t,...t.more])if(o.a.state==='menu'&&o.a.s===s){timed(o.a,'eat',18);linger9(o.a);o.a.chain=63}
     a.ticket=null;return waiterTick(a)
   }
   if(t&&a.state!=='fetch'){// 주방에서 받았거나 길이 막혀 다시: 식탁 옆으로
     const q=beside(f,t.a.slot.q,a);if(!q){stop(a,'idle',14,.8);return true}
     go(a,'bring',q,14);return true
   }
   if(!t){t=s.tickets.find(t=>time>=t.at);if(!t)return false
     s.tickets.splice(s.tickets.indexOf(t),1);t.more=globalThis.Audit38B?[]:s.tickets.filter(o=>time>=o.at-3&&dsq(o.a.x-t.a.x,o.a.y-t.a.y)<3.6).slice(0,1)
     for(const o of t.more)s.tickets.splice(s.tickets.indexOf(o),1);a.ticket=t}
   go(a,'fetch',s.pass6||s.pickup);return true
 }
 function settleUp(a){// 다 먹음: 계산 줄에 자리가 날 때까지 앉아 있다가 일어남
   const s=a.s;if(s.fifo.length+s.approach>=s.queue.length)return stop(a,'billWait',11,2+2*random())
   if(random()<.7)requestService(a,'clean')
   leaveChair(a);release(a);queue(a,s)
 }
 function queue(a,force,list=a.f.shops){
   if(P.schedule==='day'&&((P.open+time*minute)%1440<P.open||(P.open+time*minute)%1440>=P.last))return false
   let s=force,best=1e6
   if(!s)for(let o of list){
     if(A36&&(!A36.order(a.f,o)&&!globalThis.Home38?.finalSale(a,o)||a.f.key==='1F'&&!o.food&&o.sequence[0]==='pay'&&!a.hand7)||o.shut||(X?X.full(o,a):o.fifo.length+o.approach>=o.queue.length))continue
     let p=o.queue[Math.min(o.fifo.length,o.queue.length-1)],q=Math.hypot(p[0]-a.x,p[1]-a.y)+(o.fifo.length+o.approach)*3.2+random()*14
     if(q<best){s=o;best=q}
   }
   if(!s)return false
   a.s=s;a.phaseJob=0;if(s.food&&!s.table)a.hasBag=false;a.chain=1
   s.approach++;go(a,'approach',X?.place(s,-1,a)||s.queue.at(-1))
   return true
 }
 function nextInLine(s){
   for(let i=0;i<s.fifo.length;i++){
    let a=s.fifo[i];if(a===s.order)continue
    let v=X?.place(s,i,a)||s.queue[i]
    if(a.goal===v||dsq(v[0]-a.x,v[1]-a.y)<1e-9&&a.state==='line')continue
    go(a,'queue',v)
   }
 }
 function lineTick(s){
   let a=s.fifo[0]
   if(A36&&!s.order&&a?.state==='line'&&s.food&&!s.table&&!A36.order(s.f,s)){
     s.fifo.shift();a.s=null;a.chain=0;nextInLine(s);decide(a,'cutoff');return
   }
   if(!s.order&&a?.state==='line'&&globalThis.Audit37?.ready(a,s,s.sequence[0])!==false&&!X?.sale(s,a)&&(!s.food||s.table||s.wait.some(p=>!p.owner))){
     s.order=a
     let k=s.sequence[0]
     timed(a,k,k==='pay'?13:15,s.cash)
   }
   if(!s.pass&&s.ready.length){
     let a=s.pass=s.ready.shift()
     release(a);go(a,'collect',s.pickup)
   }
 }
 function checkOut(a){
   let s=a.s
   s.order=null;s.fifo.shift();nextInLine(s)
   if(s.table){stats.sales++;stats.done++;stats.customers.add(a.id);a.s=null;a.chain=0;return decide(a,'meal')}
   if(!s.food){
    A36?.loan?.(a,s)
    const h=a.give6;a.give6=null;const got=a.state==='bag'||!!h;a.hasBag=got||a.hasBag&&!!carry;if(h&&carry){a.new6=carry(a,'next');a.new6.H=a.stature;h.agent.new6=a.new6}
    if(got){stats.sales++;if(!h)bagged(a);if(a.o35)outfit35.paid(a)}
    a.s=null;a.chain=0
    if(h){a.hasBag=false;a.host6=h;h.guest=a;h.does='giveBag';return go(a,'hostTo',h.to)}
    return decide(a,'sold')
   }
   a.chain|=4
   let q=s.wait.find(p=>!p.owner)
   if(!q)throw Error('reserved pager lost')
   book(a,q);go(a,'findBell',q)
 }
 // 자리 열 곳을 골라 보고, 둘레 6 m 에 같은 몸이 가장 적은 곳에 앉음
 function seatIn(a,list,ok=null){
  let v=null,few=99;for(let i=0;i<10&&few;i++){const o=freeSlot(list,a.f.nav,a.x,a.y,380,ok);if(!o)break;const n=same6(a,o.q[0],o.q[1],3,a.f)*3+same6(a,o.q[0],o.q[1],6,a.f);if(n<few){few=n;v=o}}
  return v
 }
 function findSeat(a){
  const o=a.eatery6,own=!!o?.slots.length,skip=a.avoidSeat29
  const v=seatIn(a,own?o.slots:a.f.open,slot=>slot!==skip&&(own||!slot.shop))
  a.avoidSeat29=null
  // 좌석이 적은 전시층 카페는 만석이면 포장해 간다. 다음 손님에게 픽업 면을 내준다.
  // 다른 층도 20초 넘게 자리가 안 나면 포장(쟁반을 든 채 받는 곳에 43초 넘게 서 있었음, 7층 314,24)
  a.seatTry9=v?0:(a.seatTry9||0)+1
  if(!v&&(a.f.p.upper||a.seatTry9>14)&&!o?.table){
    a.seatTry9=0;a.chain=0;a.eatery6=null;inc(stats.events,'takeout')
    if(carry&&!a.identity36)a.carry6=carry(a,false)
    return walk(a)
  }
  if(!v){stop(a,'seatWait',14,1);return}
  book(a,v);go(a,'toSeat',v.q,14)
 }
 function rackLine(o){
  o.fifo.forEach((a,i)=>{
    if(a.state==='giveBack')return
    let q=o.line[i]
    if(a.goal===q||i>0&&a.state==='rackWait'&&dsq(a.x-q[0],a.y-q[1])<1e-8)return
    go(a,'return',q,14)
  })
 }
 function returnTray(a){
   let inSeat=a.chair>=0&&a.exitChair<0
   stop(a,'returnWait',inSeat?11:14)
   a.rackAt36=time;a.bump9=0;a.f.dirty.push(a)
 }
 function dispatch(f){
  // Wait at the reserved seat until an actual tray-return position is free.
  // FIFO prevents one customer losing out on repeated random retries.
  // 식판을 들고 서 있는 사람 먼저, 그다음 앉아 기다리는 사람을 먼저 다 먹은 차례로(전에는 돌아가며 아무나 집혀 선 사람이 50초 넘게 기다림)
  if(f.dirty.length>1)f.dirty.sort((a,b)=>(a.chair>=0)-(b.chair>=0)||(a.rackAt36||0)-(b.rackAt36||0))
  let budget37=f.dirty.length
  while(f.dirty.length&&budget37-->0){
   let a=f.dirty[0],best=1e6,rack=null
   // 식판을 든 채 반납대 코앞에 선 사람이 줄에 없으면 줄 전체가 그 사람에 막힘(지하 1층: 반납대 바로 앞에 183초) → 가까이 선 사람은 바로 그 줄에, 거리 차례로. 줄이 찼으면 가장 멀리서 오는 사람이 양보
   if(a.chair<0){
    let o=null,d0=2.6;for(const r of f.returns){const d=Math.hypot(r.q[0]-a.x,r.q[1]-a.y);if(d<d0){d0=d;o=r}}
    if(o){
     const far=v=>Math.hypot(v.x-o.q[0],v.y-o.q[1])
     if(o.fifo.length>=o.line.length){let w=null;for(const v of o.fifo)if(v.state==='return'&&!v.bump9/* 한 번 양보한 사람은 다시 안 밀림(식판 든 채 50초씩 서 있었음) */&&far(v)>d0+1&&(!w||far(v)>far(w)))w=v
      if(w){o.fifo.splice(o.fifo.indexOf(w),1);w.rack=null;stop(w,'returnWait',14);w.bump9=1;f.dirty.push(w)}}
     if(o.fifo.length<o.line.length){f.dirty.splice(f.dirty.indexOf(a),1);let k=o.fifo.length;while(k>0&&o.fifo[k-1].state==='return'&&far(o.fifo[k-1])>d0)k--
      a.rack=o;o.fifo.splice(k,0,a);rackLine(o);continue}
    }
   }
   for(let o of f.returns){
    if(o.fifo.length>=o.line.length)continue
    let q=o.line[o.fifo.length]
    if(A36&&globalThis.Audit37?.blocked(a,o,q,time))continue
    let score=Math.hypot(q[0]-a.x,q[1]-a.y)+2.8*o.fifo.length+(o===a.skipRack36&&a.skipUntil36>time?1000:0)
    if(globalThis.People40&&f.key==='B1')score+=People40.rackCost(f,a,o,q,time)
    if(score<best){best=score;rack=o}
   }
   if(!rack){f.dirty.push(f.dirty.shift());continue}
   f.dirty.shift()
   if(a.slot){
    if(random()<.8)requestService(a,'clean')
    leaveChair(a);release(a)
   }
   a.rack=rack;rack.fifo.push(a);rackLine(rack)
  }
 }
 function requestService(a,kind){
   let f=a.f,seat=a.slot.q
   let node=f.route.anchor(seat),q=[f.nav.X[node],f.nav.Y[node],0,-1]
   if(kind==='clean'&&globalThis.Audit38B&&f.key!=='B1'){
     const X=seat[0]+.37*Math.sin(seat[2]),Z=seat[1]+.37*Math.cos(seat[2])
     let best=Infinity
     for(let i=0;i<f.nav.N;i++){
       const x=f.nav.X[i],z=f.nav.Y[i]
       if(Math.abs(x-X)>1.05||Math.abs(z-Z)>1.05)continue
       const cost=Math.abs(Math.hypot(x-X,z-Z)-.555)
       if(cost<best&&Math.hypot(x-seat[0],z-seat[1])>=.56&&f.nav.free(x,z,.29)&&!f.nav.near(x,z,a,.5)){q=[x,z,0,-1];best=cost}
     }
   }
   if(sq(q,seat)<.55**2)return
   q[2]=Math.atan2(seat[0]-q[0],seat[1]-q[1])
   if(f.jobs.length<24)f.jobs.push({q,seat,kind,for:a.id,deadline:time+(kind==='clean'?66:32)})
 }
 // A waiter returning to a station beside an aisle must not keep a
 // departing guest boxed in. Keep the order and the station unchanged.
 const flags42=new URLSearchParams(globalThis.location?.search||'')
 const flow42=globalThis.People40?.on42??(flags42.get('people40')!=='0'&&flags42.get('people42')!=='0')
 function yieldStation42(a,home){
   const f=a.f,n=f.nav,[x,z]=home,i=n.bin(x,z)
   let b=a.waitingFor42
   if(!b||b.f!==f||!b.goal||dsq(b.x-x,b.y-z)>1.35**2){
     a.waitingFor42=null
     if(dsq(a.x-x,a.y-z)>.15)return false
     b=null
     for(let v=i-90;v<=i+90;v+=90)for(let j=v-1;j<=v+1;j++)for(const o of n.bins[j]||[]){
       if(o.role==='guest'&&o.goal&&!o.ghost&&o.f===f&&dsq(o.x-x,o.y-z)<.82**2&&
           time-o.depart>2&&!(o.wait9||o.owned38||o.wc33||o.ride6))b=o
     }
     if(!b)return false
     a.waitingFor42=b
   }
   if(dsq(a.x-x,a.y-z)>.35&&dsq(a.x-b.x,a.y-b.y)>1.1**2){
     stop(a,'idle',17,1+random()*2);return true
   }
   const heading=Math.atan2(x-b.x,z-b.y)
   let best,score=0
   for(const offset of [0,.48,-.48,.95,-.95,1.41,-1.41])for(const r of [.86,1.16]){
     const w=heading+offset,X=x+r*Math.sin(w),Z=z+r*Math.cos(w)
     if(dsq(X-b.x,Z-b.y)<1.1**2||n.near(X,Z,a,.66)||!n.free(X,Z,.33)||!n.line(a.x,a.y,X,Z,.27)||
        n.privyAt(X,Z)||n.inWC38?.(X,Z,.28)||n.nearest(X,Z,.54)<0||f.gates.some(q=>dsq(q.x-X,q.z-Z)<1.21)||
        a.station.queue?.some(q=>dsq(q[0]-X,q[1]-Z)<.49)||globalThis.Audit37?.clearQueue(f,X,Z)===false)continue
     const value=2+Math.cos(offset)-r*.31+(n.free(X,Z,.48)?.35:0)
     if(value>score){score=value;best=[X,Z,home[2],-1]}
   }
   if(!best)return false
   go(a,'home',best);return true
 }
 function serverTick(a){
   let f=a.f,s=a.station
   if(s.patrol){
     // 계산 중인 직원은 자리를 지키고, 안내 직원은 자기 매장의 진열대와 계산대 옆을 오간다.
     release(a)
     const room=f.rooms.find(r=>r.room===s.room)
     const place=room&&freeSlot(room.places,f.nav,a.x,a.y,70,v=>dsq(v.q[0]-a.x,v.q[1]-a.y)>1.25)
     if(!a.returning&&place){book(a,place);a.returning=true;go(a,'inspect',place.q);return}
     a.returning=false
     if(!f.nav.near(s.home[0],s.home[1],a,.61)&&dsq(a.x-s.home[0],a.y-s.home[1])>.2)go(a,'home',s.home)
     else stop(a,'idle',10,1+random()*2)
     return
   }
   if(s.table&&waiterTick(a))return
   while(f.jobs.length){
     let j=f.jobs.shift()
     if(time>j.deadline||j.kind==='serve'&&roster[j.for-1].state!=='eat')continue
     if(f.nav.near(j.q[0],j.q[1],a,.55)||globalThis.Audit37?.clearQueue(f,j.q[0],j.q[1])===false)continue
     a.job=j;go(a,'serverWalk',j.q,j.kind==='serve'?14:10);return
   }
   const home=a.home7||s.home
   if(flow42&&s.table&&yieldStation42(a,home))return
   if(dsq(a.x-home[0],a.y-home[1])>.1)go(a,'home',home)
   else stop(a,'idle',17,1+random()*2)
 }
 // 문 닫는 때(광수 12/27 "일정 시간이 되면 사람들이 나가는 거, 귀가하는 것까지 다"): 둘러보던 손님부터 한 사람씩 하던 일을 놓고 내려가는 에스컬레이터·승강기로. 계산·식사 중이면 끝내고 나감
 const HOME36=new Set(['browse','stroll','look','view','rest','toBench','sit','chat','meet'])
 function goHome(f){
  if(globalThis.Home38?.opening(f)||!A36?.leave(f)){f.home36=0;return}
  f.home36||=time
  for(const g of f.party29?.groups||[])if(!g.home36&&time-f.home36>(g.id*7)%(f.p.home38?27:42)&&!g.list.some(a=>a.wc33||a.kid6)){// 일행은 흩어지지 않고 같은 문으로
   g.home36=time;const list=f.party29.free(g);let port=null
   for(const a of list){a.goal=null;a.slot=null;stop(a,'stroll',10,.01);a.home36=time;a.chair=a.exitChair=-1;if(transfer(a,null,port))port=a.slot?.type==='escalator'?a.slot:null}
  }
  for(const a of active){
   if(a.f!==f||a.role!=='guest'||a.party29||a.wc33||a.ride6||a.kid6||a.fam6)continue
   a.home36??=a.wheel36?time:time+(a.id*2654435761>>>0)%4096/4096*(f.p.home38?18:48)
   if(time<a.home36||!HOME36.has(a.state)||a.hand7||a.cart7||a.basket7||a.pair||a.hands7||a.host6||a.s)continue
   a.home36=time+3
   if(a.state==='sit'||a.state==='rest'&&a.chair>=0){leaveChair(a)}
   if(a.play6&&a.play6.T<20)continue
   release(a);a.trip=null;a.scenePlan=null;a.follows=false;a.showEnd=0;if(!transfer(a,null)&&a.goal==null)walk(a)
  }
 }
 // 승강기 앞에 여럿이 서서 기다림: 문 앞 자리 둘레의 빈 곳
 function standBy(a,v){
  const [x,z]=v.out,n=a.f.nav,k=v.load-1;if(!k)return v.out
  for(let r=.8;r<3.4;r+=.42)for(let i=0;i<12;i++){const t=(i+k*5)*PI/6,u=x+Math.sin(t)*r,w=z+Math.cos(t)*r;if(n.free(u,w,.3)&&n.ids[n.grid(u,w)]>=0&&n.line(x,z,u,w,.2)&&!active.some(b=>b!==a&&b.f===a.f&&b.goal&&dsq(b.goal[0]-u,b.goal[1]-w)<.42)&&!n.near(u,w,a,.6))return [u,w,Math.atan2(x-u,z-w),-1]}
  return v.out
 }
 const LOAD36=f=>A36?.leave(f)?70:5
 function transfer(a,main,port){
   // A wheelchair can leave by passenger lift or a level street exit, never by escalator.
   if(a.ticket36||a.wheel36&&!(a.f?.p.home38&&A36?.leave(a.f))||a.errand36||A36?.drill)return false
  let f=a.f,out36=A36?.leave(f),up36=/^B/.test(f.key),opts=f.moves.filter(q=>q.out&&!q.reserve38&&!(q.stair&&!out36&&f.film?.start&&f.total-f.staff<f.film.start*.88)/* 안 계단이 생겨 층이 더 빨리 비지 않게: 처음 손님의 88 % 아래면 계단으로는 안 나감 */&&!(f.p.home38&&out36&&q.type==='escalator'&&q.path?.length&&(up36?-1:1)*q.path.at(-1)[2]>.8)&&(!a.wheel36||q.type==='main'||q.type==='elevator'&&q.id.includes('고객'))&&(!A36?.orderEsc||q.type!=='escalator'||q.stair||A36.orderEsc(f.key))&&(main==null||(q.type==='main')===main)&&(!f.nav.part||f.nav.same(a.x,a.y,q.out))&& !q.owner&&!(q.load>=(q.type==='elevator'?(out36&&f.p.home38?(a.wheel36?11:10):5):q.line?(out36?q.line.length:3)/* 안 계단 위 끝은 좁아 셋까지만, 문 닫는 때는 줄 자리만큼 */:LOAD36(f)))&&!(!a.wheel36&&a.noCar36&&q.type==='elevator'&&f.moves.some(o=>o.out&&o.type==='escalator'&&(!o.stair||!f.nav.part||f.nav.same(a.x,a.y,o.out)))/* 12층 동쪽에서는 서쪽 계단에 못 감 */)&&!(out36&&q.type==='escalator'&&/\.[UD]$/.test(q.id)&&/\.U$/.test(q.id)!==up36))
  let best=Infinity,v=port
  if(!v)for(let q of opts){
    let k=dsq(a.x-q.out[0],a.y-q.out[1])+(a.wheel36?0:240*random())+(q.load||0)*(out36?(f.p.home38&&q.type==='escalator'?45:24):90)
    if(k<best){best=k;v=q}
  }
  if(!v||v.owner)return false
  book(a,v);go(a,'gate',a.car36?standBy(a,v):v.out,a.hasBag?21:10);return true
 }
 function ride(a){
   let f=a.f,q=a.slot,to=q.type!=='main'&&Object.keys(frames).find(k=>k!==f.key),main=!to
   a.transit={from:f.key,port:q.id,type:q.type,to:to||f.key,id:a.id}
   release(a);f.nav.remove(a);f.total--;a.floor=main?'OUT':'MOVE';a.f=null
   stop(a,main?'outside':'ride',10,gTime(main?'outside':'ride'))
   inc(stats.events,'depart_'+q.type)
 }
 function enter(a){
   let t=a.transit,f=frames[t.to],q=f.moves.find(q=>q.id===t.port)
   // 나간 사람은 다른 입구로 새 손님이 되어 들어온다.
   if((!A36&&t.to===t.from)||!q?.into){let k=f.moves.filter(q=>q.into);q=k[~~(random()*k.length)]}
   let p=q.into
   if(f.nav.near(p[0],p[1],null,.705)){a.due=time+STEP;return}
   if(t.to===t.from)renew(a,f,p)
   if(t.id!==a.id||a.park)stats.badId++
   spawn(a,f,p)
   inc(stats.transfer,t.from+'>'+t.to+' '+t.type)
   stats.recent.unshift([a.id,t.port,t.from,t.to,time]);stats.recent.length=Math.min(stats.recent.length,12)
   if(stats.sample.length<30)stats.sample.push([a.id,t.port,t.from,t.to,time])
   a.transit=null;a.chain=0;a.hasBag=!!a.carry6?.some(b=>b.how==="hand")
   if(f.p.auto)return decide(a,'arrive')
   if(f.b&&queue(a))return
   walk(a)
 }
 // 자동으로 뽑은 층: 들어옴 → 할 일 1~3가지(밥 · 한 매장 둘러보고 계산 · 간식 가판 · 긴 의자 · 이야기 · 거닐기) → 나감
 // 식탁 절반이 찰 때까지는 온 손님이 밥부터 먹음(줄 선 사람까지 셈)
 // 밥 먹은 뒤 45초(가게 시계로 13분)가 지났고 그 층 자리가 45 % 도 안 차 있으면 또 먹거나 마실 수 있음. 전에는 한 번 먹은 손님이 층을 나갔다 올 때까지 안 먹어, 처음 앉혀 둔 사람이 다 일어나면 푸드홀·16층이 비었음(8분에 134 → 15명, 12/29)
 const idle9=f=>f.open.length>=60&&f.open.reduce((n,v)=>n+ +!!v.owner,0)<f.open.length*.45
 // 자리가 넉넉하면 더 오래 앉아 있음(붐빌 때는 그대로)
 const linger9=a=>{if(idle9(a.f))a.due+=70+130*random()}
 const again9=a=>!a.ate||time-(a.ateAt??time)>45&&idle9(a.f)
 const hungry=f=>{const n=f.open.reduce((n,v)=>n+ +!!v.owner,0)+f.shops.reduce((n,o)=>n+(o.food?o.fifo.length+o.approach+o.waiting.length:0),0);return n<f.open.length*.56?3.2:.12}
 // 매장까지 거리: 가까운 매장을 먼저(25 m 마다 무게가 1/e). 전에는 건물 반대쪽 매장을 똑같이 골라 온 층이 같은 모퉁이로 오갔음(2층 동쪽 모퉁이에 스무 명)
 const farRoom=(q,a)=>{if(!a)return 1;q.hub??=(()=>{const L=a.f.visits.filter(v=>v.room===q.room).map(v=>v.q);return L.length?[L.reduce((n,p)=>n+p[0],0)/L.length,L.reduce((n,p)=>n+p[1],0)/L.length]:[a.x,a.y]})();return (.06+Math.exp(-Math.hypot(q.hub[0]-a.x,q.hub[1]-a.y)/25))/(1+.25*jam7(a.f,a.x,a.y,q.hub[0],q.hub[1]))}
 function pickRoom(f,a=null){
   // 이미 그 매장을 도는 손님이 많을수록 덜 고름(한 문으로 몰리지 않게)
   const load=new Map();if(f.p.retail)for(const b of active)if(b.f===f&&b.trip)load.set(b.trip.room,(load.get(b.trip.room)||0)+1)
   const weight=q=>(q.width||Math.sqrt(q.n))/(1+2.5*(load.get(q.room)||0)/q.n)*farRoom(q,a)
   let sum=f.rooms.reduce((n,q)=>n+weight(q),0)*random()
   for(const q of f.rooms)if((sum-=weight(q))<0)return q
   return f.rooms.at(-1)
 }
 // 매장 입구 앞뒤 2 m 안에는 지나는 사람을 서넛까지만: 3.8 m 밖에서 들어갈 차례를 받고(받은 사람도 셈), 차면 그 자리에서 잠깐 섬(나오는 사람이 먼저 빠짐). 길어도 14초.
 // 이미 셋이 기다리면 구경·거닐기 손님은 다른 데로 감
 const GATE9=3,passing6=a=>a.role==='guest'&&(a.goal&&!a.wait9||a.state==='view'||a.state==='rest'||a.state==='chat')
 function countGates(f){
   if(!f.gates.length)return
   for(const g of f.gates)g.n=g.wait=0
   for(const a of active)if(a.f===f){
     if(a.wait9)a.wait9.wait++
     if(!passing6(a))continue
     for(const g of f.gates){const d=dsq(a.x-g.x,a.y-g.z);if(d<4){g.n++;if(a.pass9===g)a.pass9t=0}else if(a.pass9===g&&time<a.pass9t&&d<16)g.n++}
   }
 }
 function holdAtGate(a){
   const f=a.f;a.door9=false;if(!f.gates.length||a.role!=='guest')return false
   for(const g of f.gates){const dx=g.x-a.x,dz=g.z-a.y,d=dx*dx+dz*dz;if(d<12)a.door9=true;if(d<5.3||d>14.4)continue
     if(a.wait9===g){if(g.n>=GATE9&&time<a.wait9t||g.n>GATE9&&time<a.wait9t+5)return true;a.wait9=null;a.pass9=g;a.pass9t=time+11/* 한 번 기다린 사람은 곧바로 또 기다리지 않음 */;g.n++;return false}
     if(a.pass9===g&&time<a.pass9t)continue
     const vx=a.x-a.lx9,vz=a.y-a.ly9,v=Math.hypot(vx,vz);if(!(v>.02&&vx*dx+vz*dz>.8*v*Math.sqrt(d)))continue
     const gx=a.goal[0]-a.x,gz=a.goal[1]-a.y;if(gx*dx+gz*dz<.25*d)continue
     if(g.n<GATE9){a.pass9=g;a.pass9t=time+5;g.n++;continue}
     if(g.wait>=3&&(a.state==='browse'||a.state==='stroll')&&!(time<a.turn9)){a.turn9=time+12;release(a);a.trip=null;inc(stats.events,'붐벼서 다른 데로');walk(a);return false}
     a.wait9=g;g.wait++;a.wait9t=time+3+6*random();inc(stats.events,'입구에서 비켜 기다림');return true}
   a.wait9=null;return false
 }
 // 자리는 일반 휴식·구경과 같은 owner를 쓴다. 시뮬레이션과 화면의 점유 시간은 같다.
 // 공연 시계는 층을 연 뒤의 경과 초. 이동이 늦어도 좌석으로 순간 이동하지 않는다.
 function hallTrip(a){
   const f=a.f,show=f.p.upper.performance,sessions=show.schedule37
   const o=sessions?sessions.find(z=>time>=z.entry&&time<=z.begin&&time+7<z.end):show
   if(!o)return false
   const t=sessions?time:time%o.period
   if(o.live===false&&time<o.begin-250||t>o.begin+12||a.lastShow>time||random()>.86)return false
   const v=freeSlot(f.audience,f.nav,a.x,a.y,45)
   if(!v)return false
   a.showEnd=time-t+o.end;a.lastShow=a.showEnd+9
   book(a,v);go(a,'toBench',v.q);return true
 }
 function takeShowSeat(a){
   if(a.showEnd<=time+(a.f.p.upper.performance.schedule37 ? .12 : 7)){a.showEnd=0;return timed(a,'sit',11)}
   stop(a,'sit',11,a.showEnd-time+(a.id%7)*.12);inc(stats.events,'audience')
   if(a.id%4===0){
     const c=a.f.p.upper.choices[0]
     play?.start(a,c.name,Math.max(time+1,a.showEnd-39+a.id%18),{upperScene:true,seat:true,item:c.item})
     inc(stats.events,'scene1')
   }else if(a.id%3===0){
     play?.start(a,'makeRoom',time+.68,{upperScene:true,seat:true});inc(stats.events,'scene5')
   }
 }
 function eventSpot(f,worker=false,x=0,z=0,start=false){
   const u=f.p.upper,events=u.choices
   for(let i=0;i<events.length;i++){
     const key=worker?'assistantIndex':'customerIndex',j=f[key]||0,c=events[j]
     f[key]=(j+1)%events.length
     if(c.flags.includes('show')||!c.points.length||worker!==c.flags.includes('worker'))continue
     const list=c.points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(v=>v&&!(v.film&&v.q[3]>=0))
     let v=freeSlot(list,f.nav,x,z,start?0:108)
     if(v)return {c,v}
   }
 }
 function eventTrip(a,worker=false){
   who6=a;const m=eventSpot(a.f,worker,a.x,a.y)
   if(!m)return false
   const {c,v}=m;a.scenePlan=c;book(a,v);go(a,v.q[3]>=0?'toBench':'browse',v.q)
   return true
 }
 function eventStart(a,c,start=false,follow=false){
   const f=a.f,sit=a.slot.q[3]>=0
   a.scenePlan=null
   stop(a,sit?'sit':'look',sit?11:10,c.seconds+(start?.45:1.6))
   if(sit&&start)a.preseated=true
   if(!sit&&c.flags.includes('floor'))a.a+=.35
   play?.start(a,c.name,time+(start?.05:sit?.98:.34),{upperScene:true,seat:sit,item:c.item,flags:c.flags})
   inc(stats.events,'scene'+c.rank)
   if(c.flags.includes('group')&&!follow){
     // 가까운 두 번째 판매대나 같은 소파의 옆칸만 사용한다.
     const alt=c.points.map(k=>k<0?f.rests[-1-k]:f.visits[k]).filter(b=>b&&b!==a.slot&&!b.only&&sq(b.q,a.slot.q)<(sit?1:2.9))
     const v=freeSlot(alt,f.nav,a.x,a.y,.08)
     const b=v&&active.find(b=>b!==a&&b.f===f&&(b.role==='guest'||b.role==='employee')&&b.state==='stroll'&&!b.s&&!b.pair&&dsq(b.x-v.q[0],b.y-v.q[1])<12)
     if(b){release(b);b.scenePlan=c;b.follows=true;book(b,v);go(b,sit?'toBench':'browse',v.q);inc(stats.events,'group'+c.rank)}
   }
 }
 // 빈자리가 나면 가까이서 거닐거나 구경하던 손님 한 사람이 보러 옴(1초마다 봄). 곧 일어날 사람은 빼고 셈: 걸어오는 동안 자리가 안 비게
 const FILM9=new Set(['stroll','view','look','browse','rest'])
 const film9ok=b=>!(b.role!=='guest'||b.slot?.film||b.chair>=0||time<(b.film9||0)||b.wheel36||b.kid6||b.fam6||b.party29||b.wc33||b.scenePlan||b.play6||b.act7||b.touch7||b.pair||b.s||b.hand7||b.cart7||b.home36!=null)
 function fillFilm(f,me=null){ // me = 막 층에 왔거나 다음 일을 고르는 손님
   const q=f.film;if(!q||A36?.leave(f)||me&&!film9ok(me))return false
   for(const [l,n,state] of [[q.seats,q.want,'toBench'],[q.stand,q.near,'browse']]){
     if(n-l.reduce((n,v)=>n+ +!!(v.owner&&!(v.owner.due-time<32&&(v.owner.state==='sit'||v.owner.state==='look'))),0)<=0||l.reduce((n,v)=>n+ +!v.owner,0)<2)continue
     let a=me,near=1600
     if(!me)for(const b of active){if(b.f!==f||!FILM9.has(b.state)||!film9ok(b))continue;const d=dsq(b.x-q.seats[0].q[0],b.y-q.seats[0].q[1]);if(d<near){near=d;a=b}}
     if(!a)continue
     who6=a;const v=freeSlot(l,f.nav,a.x,a.y);if(!v)continue
     release(a);a.trip=null;a.film9=time+100;book(a,v);go(a,state,v.q,a.hasBag&&state==='toBench'?21:10);return true
   }
   return false
 }
 function plan(a,why){
   let f=a.f;who6=a// 남의 차례에 불려도 자리는 이 사람 성별로 고름
   if(why==='arrive'){a.todo=1+~~(random()*(f.b?2:3));a.trip=null;a.ate=false}
   if(globalThis.Home38?.returning(a)){
     a.trip=null
     if(!transfer(a,null))stop(a,'stroll',10,.65)
     return
   }
   if(X?.plan(a,why))return
   if(A36?.leave(f)&&!a.hand7&&!a.cart7&&transfer(a,null))return
   if(a.trip){
     let t=a.trip
     if(t.left-->0&&look(a,t.room))return
     a.trip=null
     if(t.buy&&(!A36||a.f.key!=='1F'||!!a.hand7)&&t.tills.length&&(!X||X.mayBuy(a,t))&&queue(a,null,t.tills))return
   }
   if(a.role==='employee'&&a.f.key==='15F'&&f.rests.length&&random()<.74){const v=freeSlot(deskSeats(f),f.nav,a.x,a.y,400,v=>dsq(v.q[0]-a.x,v.q[1]-a.y)<900);if(v){book(a,v);go(a,'toBench',v.q);return}}
   if(a.todo--<=0&&transfer(a,null))return
   if(f.film&&fillFilm(f,a))return
   if(f.audience&&hallTrip(a))return
   if(f.outing&&a.role==='guest'&&random()<.11&&f.outing.reduce((n,v)=>n+(v.owner?1:0),0)<f.outing.length*.45){const v=freeSlot(f.outing,f.nav,0,0);if(v){book(a,v);go(a,'toBench',v.q,a.hasBag?21:10);return}}
   if(f.p.upper&&random()<(f.b?.33:.69)&&eventTrip(a))return
   let food=f.shops.filter(o=>o.food),kinds=[['food',food.length&&!a.hasBag&&again9(a)?hungry(f):0],['shop',f.rooms.length?.46:0],['stall',f.stalls.length?.10:0],['consult',f.desks.length?.12:0],['rest',f.rests.length?(f.rooms.length?.07:.22):0],['chat',f.pairs.length?.08:0],['walk',f.rooms.length?.05:.16]]
   for(let tries=0;tries<4;tries++){
     let r=random()*kinds.reduce((n,k)=>n+k[1],0),k='walk'
     for(const [n,w] of kinds){if((r-=w)<0){k=n;break}}
     if(k==='food'&&(dine(a)||queue(a,null,food.filter(o=>!o.table)))){a.ate=true;return}
     if(k==='stall'&&queue(a,null,A36&&f.key==='1F'?f.stalls.filter(s=>s.sequence[0]!=='pay'||a.hand7):f.stalls))return
     if(k==='chat'&&chat(a))return
     if(k==='consult'&&consult(a))return
     if(k==='rest'&&play&&f.shoes===undefined){const S=touch?touch.spots.filter(s=>s.kind==='신발'):[];f.shoes=f.rests.filter(v=>S.some(s=>dsq(s.x-v.q[0],s.z-v.q[1])<200))}
     if(k==='rest'&&play&&f.shoes.length&&random()<.4&&roomy(a)){const v=freeSlot(f.shoes,f.nav,a.x,a.y,200);if(v){const q=v.q,p=[q[0]+Math.sin(q[2])*.39,q[1]+Math.cos(q[2])*.39,q[2],q[3]];for(const g of [.39,.43,.48]){const x=q[0]+Math.sin(q[2])*g,z=q[1]+Math.cos(q[2])*g;if(f.nav.free(x,z,.262)&&f.nav.nearest(x,z,1.25)>=0){p[0]=x;p[1]=z;p[3]=-1;break}}/* 의자를 뚫지 않고 앞으로 걸어감. 설 데가 없는 의자는 신발 신어 보기를 안 함 */if(p[3]<0){book(a,v);go(a,'shoes',p);return}}}
     if(k==='rest'){let v=freeSlot(f.rests,f.nav,a.x,a.y,200,v=>!v.hall&&!v.film);if(v){book(a,v);go(a,'toBench',v.q,a.hasBag?21:10);return}}
     if(k==='shop'&&X?.shop(a))return
     if(k==='shop'){
       const room=pickRoom(f,a)
       a.trip={room:room.room,tills:room.tills,left:1+~~(random()*4),buy:random()<.72}
       if(look(a,room.room))return
       a.trip=null
     }
     if(k==='walk')break
   }
   walk(a)
 }
 // ── 승강기·에스컬레이터 타고 내리기. 자리표의 path = 걷는 점들 [x,z,높이], still = 그 점부터 서서 실려 감.
 // 승강기는 게임의 진짜 칸(lift.open/call)이 문을 열었을 때만 탄다. 화면 없는 검사에서는 4초 뒤 열리는 칸으로 대신함.
 const demo={},riders=new Set()
 lift=lift||{open:id=>time>=demo[id]&&time<demo[id]+4.6?Math.min(1,(time-demo[id])/.8+.05):0,call:id=>{if(!(demo[id]>time-6))demo[id]=time+4}}
 function doorway(q){// 방금 열린 문인가
   if(lift.pass)return lift.pass(q,false)
   const o=lift.open(q.id)
   if(o>.95){if(q.openAt==null)q.openAt=time}else q.openAt=null
   if(!(o>0)&&!(q.callAt>time-9)){q.callAt=time;lift.call(q.id)}
   return q.openAt!=null&&time-q.openAt<1.2&&!q.rider
 }
 // 들어오는 손님은 문이 열리기 시작할 때 이미 칸 안에 서 있음
 // 문 닫는 때는 한 칸에 여섯까지 차례로 탐
 function boarding(q){
  const o=lift.open(q.id);if(o>.95){if(q.open36==null){q.open36=time;q.n36=0;q.next36=0}}else if(!(o>0))q.open36=null
  if(!(o>0)&&!(q.callAt>time-(q.f?.p.home38?3:9))){q.callAt=time;lift.call(q.id)}
  return q.open36!=null&&o>.95&&time-q.open36<(q.f?.p.home38?4.85:4.2)&&q.n36<6&&time>=q.next36&&!q.rider
 }
 function arriving(q){if(lift.pass)return lift.pass(q,true);const o=lift.open(q.id),was=q.was??1;q.was=o;if(!(o>0)&&!(q.callAt>time-9)){q.callAt=time;lift.call(q.id)}return o>was&&o<.95&&!q.rider}
 function waitRide(a){stop(a,'liftWait',a.hasBag?21:10);a.due=time+(a.car36&&!a.wheel36&&a.f.moves.some(q=>q.out&&q.type==='escalator'&&(!q.stair||!a.f.nav.part||a.f.nav.same(a.x,a.y,q.out)))?22:60)}
 function path6(pts){let l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]));return l}
 function board(a,q,out){
   let pts=out&&(q.type==='escalator'||a.car36)?[[a.x,a.y,0],...q.path.slice(q.stair?0:1)]:q.path;if(out&&a.car36){const n=q.n36++,e=pts.at(-1),d=pts.at(-2),L=Math.hypot(e[0]-d[0],e[1]-d[1])||1,s=(e[0]-d[0])/L,c=(e[1]-d[1])/L,w=(home38?[0,-.548,.548,0,-.548,.548]:[0,-.48,.48,0,-.48,.48])[n],h=n<3?.28:-.3;q.next36=time+.55;pts=[...pts.slice(0,-1),[e[0]+c*w+s*h,e[1]-s*w+c*h,e[2]]]}
  if(home38&&out)pts=home38.carPath(a,q,pts,a.car36?q.n36-1:0)
  const l=path6(pts)
   a.ride6={key:a.f?a.f.key:q.f.key,q:0,pts,l,still:q.still??99,port:q,out}
   if(out){release(a);a.f.nav.remove(a);a.f.total--;a.floor='OUT';a.transit={from:a.f.key,to:a.f.key,port:q.id,type:q.type,id:a.id};a.f=null;inc(stats.events,'depart_'+q.type)}
   else{const p=pts[0],h=Math.atan2(pts[1][0]-p[0],pts[1][1]-p[1]);a.x=a.px=a.rx=p[0];a.y=a.py=a.ry=p[1];a.a=a.pa=a.ra=h;a.motion4=null;a.foot=a.four=a.actor4=null;a.walk=0;a.pose=10}
   a.lift6=pts[0][2];a.state=out?'rideOut':'rideIn';a.goal=null;a.due=Infinity;a.sit4=0;a.free5=a.fold5=a.exit5=a.back5=a.turn5=a.offer5=0;a.target=null;a.blend=1
   q.rider=a;riders.add(a)
 }
 function comeIn(a){// 다음 손님: 승강기나 에스컬레이터로 들어옴
   const f=frames[a.transit.to];if(A36?.leave(f)||A36?.late?.(f)){a.due=time+4;return}a.home36=undefined;a.noCar36=false;let k=f.moves.filter(q=>q.into&&!q.reserve38&&(!A36?.orderEsc||q.type!=='escalator'||A36.orderEsc(f.key))&&q.path&&!q.rider&&!q.booked&&!(q.pair&&f.moves.some(o=>o.id===q.id&&o.owner)))
   if(!k.length){a.due=time+1;return}
   let q=globalThis.Audit38?.port?globalThis.Audit38.port(a,k,f):a.swap36?k.find(o=>o.id===a.swap36):(A36&&k.find(v=>v.id===a.transit.port))||(A36&&k.find(v=>v.type===a.transit.type))||k[~~(random()*k.length)];
   // 나갈 때 탄 문이 나가기만 하는 문(되돌아오는 짝 없음)이면 영영 못 돌아와 층 손님이 줄었음(지하 1층 10분에 30명, 12/29). 20초 기다린 뒤에는 같은 종류, 없으면 아무 문으로
   if(!q&&a.swap36==null&&time-(a.shut9??=time)>20){const same=k.filter(o=>o.type===a.transit.type);q=(same.length?same:k)[~~(random()*(same.length||k.length))]}
   // 들어올 문이 정해진 손님(다른 층에서 옴): 그 문이 계속 붐비면 같은 종류의 빈 문으로, 20초 넘으면 아무 문으로. 전에는 그 문만 바라보다 승강기 하나에 열몇이 묶여 몇 분씩 못 들어왔음(12층, 12/30)
   if(!q&&a.swap36!=null){const w=time-(a.shut9??=time),same=w>(a.convoy27?25:5)/* 같이 오는 일행은 되도록 같은 문으로 */?k.filter(o=>o.type===a.transit.type):[],L=same.length?same:w>30?k:[];if(L.length)q=L[~~(random()*L.length)]}
   if(!q){a.due=time+1;return}a.shut9=null;a.swap36=null;q.booked=a;a.port6=q
   renew(a,f,q.into);a.hasBag=!!a.carry6?.some(b=>b.how==="hand");a.chain=0
   stop(a,'liftIn',10);a.due=time+45
 }
 // 안 계단 앞의 줄(자리표 line): 먼저 온 차례로 서고 앞이 비면 한 자리씩 당김. 멀리서 오는 사람은 줄 끝으로. 전에는 모두 첫 자리 한 점으로 몰려 폐점 때 굳었음
 let turn9=0
 function lineUp(q){
   const L=active.filter(a=>a.slot===q&&(a.state==='gate'||a.state==='liftWait'));q.head9=null;if(!L.length)return
   const n=L.filter(a=>a.line9).length,tail=q.line[Math.min(n,q.line.length-1)]
   for(const a of L)if(!a.line9&&(dsq(a.x-tail[0],a.y-tail[1])<3||dsq(a.x-q.line[0][0],a.y-q.line[0][1])<1))a.line9=++turn9
   const row=L.filter(a=>a.line9).sort((a,b)=>a.line9-b.line9);q.head9=row[0]||null
   for(const a of L){const i=row.indexOf(a),p=q.line[Math.min(i<0?row.length:i,q.line.length-1)]
     if(a.state==='liftWait'){a.due=time+60;if(dsq(a.x-p[0],a.y-p[1])>.12)go(a,'gate',p,a.pose)}
     else if(a.goal!==p){a.goal=p;a.field=null;a.via=null;a.best=Infinity;a.blocked=0}}
 }
 function rideTick(a){
   if(a.state==='liftWait'){const q=a.slot;if(a.car36){if(boarding(q)&&(!home38||home38.canRide(q)))board(a,q,true)}else if(q.type==='elevator'?doorway(q):!q.rider&&(!q.line||q.head9===a))board(a,q,true)}
   else if(a.state==='liftIn'){const q=a.port6;if(q.type==='elevator'?arriving(q):!q.rider){q.booked=null;board(a,q,false)}}
 }
 // 계단(자리표 stair): 몸은 비스듬한 선을 따라 오르내리고, 두 발은 저마다 제 단의 윗면에. 올라갈 때는 발을 먼저 들고, 내려갈 때는 늦게 내림
 const treads=new Map()
 function treadOf(s){let t=treads.get(s);if(!t){const at=z=>{if(z<=s.end[0])return [s.end[1],null];for(let i=s.run.length;i--;){const [z0,h]=s.run[i];if(z<=z0){const j=Math.floor((z0-z)/s.go+1e-6);return j<s.n-1?[h+s.top+s.rise*(j+1),z0-(j+.5)*s.go]:[h+s.top+s.rise*s.n,null]}}return [0,null]};treads.set(s,t={h:z=>s.base+at(z)[0],go:s.go,snap:(z,c)=>{const m=at(z)[1];return m==null?z:m-c*.05/* 발 기준점은 뒤꿈치 쪽 */}})}return t}
 function stepFeet(a){const t=a.tread9,F=a.foot,q=a.four,H=a.stature;if(!F||!q)return
   for(let i=0;i<2;i++){const f=F[i],v=f.swing;let y
     if(v>=0){const s=t.h(q.sz),e=t.h(q.tz),k=clamp(e>s?v*1.9:(v-.42)/.58);y=s+(e-s)*k*k*(3-2*k)}else y=t.h(f.y)
     f.h+=(y-a.lift6)/H}}
 function rideStep(a,dt){
   const r=a.ride6,n=r.pts.length;let i=0;while(i<n-2&&r.q>=r.l[i+1])i++
   const last=r.l[n-1]
   const walking=r.out?i<r.still:i>=(r.port.stillIn??0)
   const ahead=r.port.pace&&[...riders].some(o=>o!==a&&o.ride6.port===r.port&&o.ride6.q>r.q&&o.ride6.q-r.q<.85) // 계단: 앞사람과 세 단 넘게 떨어져 같은 빠르기로
   const lag=r.port.stair&&home38&&a.tile38?.live&&Math.hypot(a.x-a.tile38.x,a.y-a.tile38.z)>.35 // 계단: 그려진 몸이 붐벼 못 따라오면 기다림(폐점 때 몸만 위에 남아 열다섯이 굳었음)
   const v=W6?.hold(a)||ahead||lag?0:walking?Math.min(r.port.pace??1.12,a.speed):.427,q0=r.q
   if(!r.done&&!(!r.out&&r.q===0&&r.port.type==='elevator'&&lift.open(r.port.id)<(lift.pass?1:.9)))r.q=home38?home38.followRamp(a,r,Math.min(last,r.q+v*dt)):Math.min(last,r.q+v*dt)
   i=0;while(i<n-2&&r.q>r.l[i+1])i++
   const u=(r.q-r.l[i])/Math.max(1e-6,r.l[i+1]-r.l[i]),A=r.pts[i],B=r.pts[i+1],x=lerp(A[0],B[0],u),z=lerp(A[1],B[1],u),face=Math.atan2(B[0]-A[0],B[1]-A[1])+(r.done&&r.out&&r.port.type==='elevator'?PI:0)
   a.lift6=lerp(A[2],B[2],u)
   a.pa=a.a=face
   if(walking&&r.q>q0){const s=v*STEP;a.px=x-Math.sin(face)*s;a.py=z-Math.cos(face)*s;a.x=x;a.y=z;a.goal=[B[0],B[1],face,-1]
     a.tread9=r.port.stair?treadOf(r.port.stair):null;updateMotion(a,x,z,dt,1,clock);if(a.tread9)stepFeet(a)}
   else{// 실려 감: 발까지 통째로 옮김
     const dx=x-a.x,dz=z-a.y;a.x=a.px=x;a.y=a.py=z;a.rx+=dx;a.ry+=dz;a.goal=null
     if(a.foot)for(const f of a.foot){f.x+=dx;f.y+=dz}
     if(a.four){a.four.sx+=dx;a.four.tx+=dx;a.four.sz+=dz;a.four.tz+=dz}
     updateMotion(a,x,z,dt,1,clock)
   }
   if(r.port.rider===a&&r.q>(home38&&r.out&&home38.key!=="B1"&&r.port.id.startsWith("ESC")?Math.max(.95,r.l[1]+.25):1.25))r.port.rider=null
   if(r.q>=last-1e-6)r.done=true
 }
 function rideDone(a){
   const r=a.ride6,q=r.port
   // 그림 몸(tile38)이 내리는 점까지 못 갔으면 기다림. 단, 올라온 사람끼리 한 점을 두고 서로 막아 내리는 곳에 뭉쳐 굳었으므로(5층 서쪽), 1초 넘게 못 가면 지금 선 자리에서 바로 걸어 나감
   const b9=home38&&a.tile38?.live?a.tile38:null,far9=b9?Math.hypot(a.x-b9.x,a.y-b9.z):0;let p9=null
   if(!r.out&&b9&&q.type==='escalator'){r.wait9??=time;const n=q.f.nav,i=q.into;if(time-r.wait9>1&&far9<1.3&&n.free(b9.x,b9.z,.27)&&n.line(b9.x,b9.z,i[0],i[1],.25))p9=[b9.x,b9.z,i[2]]}
   if(far9>.2&&!p9)return
   if(r.out&&q.type==='elevator'){r.end??=time;if(lift.open(q.id)>.02&&time-r.end<9)return}// 문이 닫힐 때까지 칸 안에 서 있음
   if(r.out){riders.delete(a);if(q.rider===a)q.rider=null;a.ride6=a.tread9=null;a.lift6=0;a.goal=null;stop(a,'outside',10,gTime('outside'));globalThis.Life27?.moved(a,q,life27)/* 층을 옮긴 손님은 그 층으로, 이 자리에는 다른 층에서 온 손님(life27.js) */;return}
   const f=q.f,p=p9||q.into
   if(f.nav.near(p[0],p[1],null,q.type==='elevator'?.78:p9?.45:.62))return
   riders.delete(a);if(q.rider===a)q.rider=null;a.ride6=a.tread9=null;a.lift6=0;a.goal=null
   const keep=[a.rx,a.ry,a.ra,a.motion4,a.foot,a.four,a.actor4,a.walk]
   spawn(a,f,p);[a.rx,a.ry,a.ra,a.motion4,a.foot,a.four,a.actor4,a.walk]=keep;a.a=a.pa=p[2]
   inc(stats.transfer,'in '+q.type);a.transit=null;if(globalThis.Life27?.landed(a,life27))return/* 같이 옮겨 온 일행 */;decide(a,'arrive')
 }
 function decide(a,why){
   if(!a.f)return // 이미 이 층을 떠난 사람
   if(a.party29&&a.f.visit36?.regroup(a))return
   release(a)
   if(why==='meal')a.ateAt=time
   if(A36?.nextDuty?.(a,time,go))return
   if(a.f?.p.lastEntry37&&a.role==="guest"&&!a.fam6&&!a.party29&&!a.s&&a.chair<0)return transfer(a,false)||walk(a)
   if(a.wheel36)return walk(a)
   if(a.f.p.auto)return plan(a,why)
   let f=a.f,r=random(),quota=(f.total-f.staff)/count,rate=clamp(.17+(quota-.5)*1.2,.02,.55)
   if(why!=='arrive'&&r<rate&&transfer(a,false))return
   if(!f.b&&random()<(why==='sold'?.25:.08)&&transfer(a,true))return
   if(random()<.15&&chat(a))return
   if(f.b){
     if(why!=='meal'&&random()<.64&&queue(a))return
   }else{
     if(random()<.19&&consult(a))return
     if(why!=='sold'&&random()<(why==='look'?.63:.30)&&queue(a))return
     if(random()<.74&&look(a))return
   }
   walk(a)
 }
 function arrive(a){
   let last=a.state
   if(a.state==='toSeat')a.seatLast31=null
   a.land6=a.stamp;a.a=a.goal[2];a.goal=null;a.field=null;a.via=null;a.blocked=a.frozen=0;a.pivotX=null;a.yielding=0
   if(court38?.arrive(a,last))return
   if(a.v36)return a.f.visit36.arrive(a)
   if(a.o35&&(!a.o35.u.native||a.o35.friend))return outfit35.arrive(a)
   if(a.fam6){a.f.family6.arrive(a);return}
   let s=a.s
   if(last==='toDuty36')return A36.accept(a,time,stop)
   if(a.stock38&&last==='source38')return globalThis.Audit38B.dispatch(a,time,go,stop)
   if(a.stock38&&last==='stock36')return globalThis.Audit38B.restock(a,touch,stop)
   if(a.restock36&&a.state==='stock36'){
     const s=a.restock36;s.runner36=null;a.restock36=null
     if(Math.hypot(a.x-s.x,a.y-s.z)<.39){if(!globalThis.Audit37?touch.fill(s):globalThis.Audit37.consume(a,s,touch))A36.emit('stock',a)}
     return stop(a,'ready',17,1.4)
   }
   if(W6?.arrive(a,last)||X?.arrive(a,last))return
   if(last==='toBench'&&a.showEnd)return takeShowSeat(a)
   if(a.scenePlan&&(last==='toBench'||last==='browse')){
     const partner=a.follows;a.follows=false
     return eventStart(a,a.scenePlan,false,partner)
   }
   switch(last){
    case 'approach':
      s.approach--;s.fifo.push(a);go(a,'queue',X?.place(s,s.fifo.length-1,a)||s.queue[s.fifo.length-1]);break
    case 'queue':stop(a,'line');break
    case 'findBell':if(a.back48){const q=a.back48;a.back48=null;go(a,'findBell',q);break}/* 길을 내주려 물러났던 자리: 거기서 벨을 기다리지 않고 제 기다리는 자리로 다시 감 */a.bell48=false;timed(a,'bell',19);break
    case 'collect':timed(a,'pickup',20,s.cook);break
    case 'toTable':stop(a,'menu',11);a.sat6=time;s.tickets.push({a,at:time+3+7*random()});break
    case 'fetch':timed(a,'pickup',20,a.station.cook);break
    case 'bring':timed(a,'serve',12);a.target=[a.ticket.a.x,a.ticket.a.y,.94];break
    case 'toSeat':
     timed(a,'eat',18);linger9(a);a.chain|=32
     if(random()<.34)requestService(a,'serve');break
    case 'return':if(a.rack.fifo[0]===a)timed(a,'giveBack',14);else stop(a,'rackWait',14);break
    case 'meet':
     stop(a,'waitPair',10,a.f.p.auto?30:11)
     if(a.pair.list.length===2&&a.pair.list.every(v=>v.state==='waitPair')){
       let [u,v]=a.pair.list,dt=gTime('chat')
       for(let m of [u,v]){stop(m,'chat',15,dt);m.record='chat'}
     }
     break
    case 'browse':timed(a,'look',19);if(a.touch7)a.due=time+60;else if(a.slot?.film){a.due+=12+random()*30;a.film9=a.due+40}break
    case 'toBench':timed(a,'sit',11);if(a.role==='guest'&&a.f.p.linger?.includes(a.slot?.q?.[3])){a.due+=90+random()*120;a.film9=a.due+40} // 영상·샘을 보러 앉은 사람은 더 오래 앉음
     if(a.role==='employee'&&a.f.key==='15F')a.due+=180+random()*300;if(a.slot?.out8&&!globalThis.Home38?.shortTrip(a))a.due+=40+random()*60;break
    case 'fitting':timed(a,'consult',11,a.slot.agent);break
    case 'stroll':if(!a.wheel36&&a.role==='guest'&&gesture(a))break;timed(a,'view',10);break
    case 'hostTo':meetHost(a);break
    case 'shoes':if(!act(a,'tryShoes','shoes'))stop(a,'view',10,2);break
    case 'gate':if(a.slot.path)waitRide(a);else ride(a);break
    case 'serverWalk':{
     let k=a.job.kind
     if(k==='serve'&&roster[a.job.for-1].state!=='eat')return serverTick(a)
     if(k==='clean'&&a.f.nav.near(a.job.seat[0],a.job.seat[1],a,.44))return serverTick(a)
     timed(a,k,k==='serve'?12:17)
     if(k==='serve')a.target=[a.job.seat[0],a.job.seat[1],.94]
     break
    }
    case 'inspect':stop(a,'stockCheck',19,3+random()*5);break
    case 'home':if(a.station?.patrol)stop(a,'idle',10,2+random()*4);else stop(a,'idle',17,.4+random());break
    default:throw Error('unknown destination '+last)
   }
 }
 function split(a){
  if(!a.pair)return
  let pair=a.pair;pair.list=pair.list.filter(b=>b!==a);a.pair=null
  let b=pair.list[0]
  if(b&&b.state!=='chat'){b.pair=null;pair.list=[];walk(b)}
 }
 function finished(a){
   if(a.fam6){a.f.family6.finished(a);return}
   let s=a.s,k=a.state
   if(k==='take38'&&a.stock38)return globalThis.Audit38B.dispatch(a,time,go,stop)
   if(k==='inspect36'&&a.wc38)globalThis.Audit38B.endWC(a,time)
   globalThis.Audit38B?.waste(a,time,k)
   if(globalThis.Audit37?.waiting(a,time))return
   if(k==="duty36"){A36.endDuty(a,time);return decide(a,'errand')}
   if(k==='sit'&&a.showEnd){
     a.showEnd=0;leaveChair(a);stop(a,'applause',10,8.4)
     play?.start(a,'standingOvation',time+.58,{upperScene:true})
     inc(stats.events,'clap');return
   }
   if(k==='applause'){
     release(a);inc(stats.events,'showExit');a.todo=0
     if(!transfer(a,null))walk(a)
     return
   }
   if(a.record===k){record(k,time-a.since);a.record=null}
   inc(stats.events,k)
   if(W6?.finished(a)||X?.finished(a,k))return
   if(k==='outside'&&frames[a.transit.to].moves.some(q=>q.path))return comeIn(a)
   if(k==='ride'||k==='outside')return enter(a)
   if(k==='liftWait'){
     inc(stats.replans,'승강기 안 옴')
     if(a.home36!=null&&!a.wheel36)a.noCar36=true
     release(a)
     if(a.f.p.home38&&a.home36!=null&&A36?.leave(a.f)&&transfer(a,null))return
     return walk(a)
    }
   if(k==='liftIn'){inc(stats.replans,'승강기 안 옴');a.port6.booked=null;return comeIn(a)}
   if(a.role==='server')return serverTick(a)
   if(a.role==='host')return hostTick(a)
   if(a.role==='patrol'){
     if(k!=='sit'&&k!=='inspect36'&&A36?.staffAction?.(a,time,stop,play))return
     if(k==='sit')leaveChair(a)
     release(a)
     if(a.assistant&&random()<.65&&eventTrip(a,true))return
     return walk(a)
   }
   if(a.role!=='guest'&&a.role!=='employee')return idleStaff(a)
   switch(k){
    case 'order':a.chain|=2;return timed(a,s.sequence[1],13,s.cash)
    case 'pay':if(s.table)return checkOut(a);if(!s.food){a.give6=play&&s.sequence[1]==='bag'&&a.f.hosts.find(h=>h.kind==='sell'&&!h.guest&&h.agent.state==='ready'&&dsq(h.q[0]-a.x,h.q[1]-a.y)<200)||null/* 매장 앞 직원이 건네줌: 계산대에서는 봉투를 안 줌(두 번 받던 것) */;return a.give6?checkOut(a):timed(a,s.sequence[1],20,s.cash)}
    case 'bag':case 'help':return checkOut(a)
    case 'bell':a.chain|=8;s.ready.push(a);return stop(a,'passWait',19)
    case 'pickup':a.chain|=16;s.pass=null;if(s.takeout){if(carry)a.carry6=carry(a,true);stats.done++;stats.customers.add(a.id);a.s=null;a.chain=0;return decide(a,'meal')}a.s=null;a.eatery6=s;return findSeat(a)
    case 'seatWait':return findSeat(a)
    case 'billWait':return settleUp(a)
    case 'eat':if(a.s?.table)return settleUp(a);if(!a.f.returns.length){leaveChair(a);if(a.chain&32){stats.done++;stats.customers.add(a.id)}a.chain=0;return decide(a,'meal')}return returnTray(a)
    case 'giveBack':a.rack.fifo.shift();rackLine(a.rack);a.rack=null;if(a.chain===63){stats.done++;stats.customers.add(a.id)}
       a.chain=0;return decide(a,'meal')
    case 'act':{const w=a.after6;a.after6=null;if(w==='giveBag')bagged(a);if(w==='shoes')leaveChair(a);if(a.touch7){touch.release(a.touch7,a.id);a.touch7=null}a.host6=null;return decide(a,w==='giveBag'?'sold':'look')}
    case 'consult':case 'sit':leaveChair(a);break
    case 'waitPair':case 'chat':split(a);break
    case 'look':if(a.touch7){touch.release(a.touch7,a.id);a.touch7=a.act7=null;a.reach6=null}break
   }
   decide(a,k)
 }
 // 서 있어도 남이 옆으로 지나갈 수 있는(둘레 0.8 m 가 빈) 가까운 칸. 이미 그런 데면 null
 // from: 이 사람(쟁반 든 손님)에게서 물러나 길을 내줄 자리 — 그 사람 곁을 지나지 않고 1.9 m 넘게 떨어진 가까운 빈 칸
 function aside48(a,from=null){
   const n=a.f.nav,ok=from?(x,y)=>n.free(x,y,.42)&&dsq(x-from.x,y-from.y)>3.6:(x,y)=>n.free(x,y,.8)&&!a.f.src.chairs.some(c=>dsq(c[0]-x,c[1]-y)<1.2)/* 의자 곁 1.1 m 는 드나드는 길: 거기 서서 음식을 기다리면 앉은 사람이 189초 못 나옴(11층 79, 12/30) */;if(!from&&ok(a.x,a.y))return null
   const c=n.nearest(a.x,a.y,1.25);if(c<0)return null
   const seen=new Set([c]),q=[c]
   for(let h=0;h<q.length&&h<700;h++){const u=q[h]
     if(h&&ok(n.X[u],n.Y[u])&&!n.near(n.X[u],n.Y[u],a,from?.6:.8)&&!n.legs(n.X[u],n.Y[u],null)&&!a.f.shops.some(s=>s.queue.some(p=>dsq(p[0]-n.X[u],p[1]-n.Y[u])<.5)))return [n.X[u],n.Y[u],a.a,-1]
     for(let e=u*8;e<u*8+n.deg[u];e++){const v=n.links[e];if(!seen.has(v)&&!n.privy[v]&&!n.shut?.[v]&&!n.sealed?.[v]&&!(from&&dsq(n.X[v]-from.x,n.Y[v]-from.y)<.6)){seen.add(v);q.push(v)}}}
   return null
 }
 // A changed intention releases its resources. Log these separately from stalls.
 function retry(a){
   if(court38?.retry(a))return
   if(a.v36)return a.f.visit36.retry(a)
   if(a.o35)return outfit35.retry(a)
   let k=a.state,s=a.s
   if(k==='toDuty36'){A36.endDuty(a,time);return walk(a)}
   a.scenePlan=null;a.follows=false
   if(a.showEnd){a.showEnd=0;a.lastShow=0}
   if(a.stock38){globalThis.Audit38B.cancelStock(a);return stop(a,'ready',10,1)}
   if(a.restock36){a.restock36.runner36=null;a.restock36=null}
   inc(stats.replans,k);if(a.fam6){a.f.family6.retry(a);return}if(audit===2)console.log('다시 정함',k,a.goal.slice(0,2),a.x.toFixed(2),a.y.toFixed(2),a.chair,a.slot?.id||'',a.blocked,a.frozen)
   // 쟁반 들고 나오는 사람·음식 받으러 가는 사람을 줄 선 손님이 막으면 줄도 음식도 못 나가 206초 굳었음(7층 313,23) → 같은 자리에서 세 번째면 곁의 줄 손님 하나가 줄을 떠나 비켜 줌
   if(k==='toSeat'&&a.tray||k==='collect'){const q=a.pin9;if(q&&dsq(a.x-q.x,a.y-q.y)<.16)q.n++;else a.pin9={x:a.x,y:a.y,n:1}
     if(a.pin9.n>1/* 세 번째까지 기다리면 33초: 11층 카페처럼 줄 옆이 한 사람 폭인 데서 쟁반 든 손님이 갇힘(12/30) */){const b=active.filter(b=>b.f===a.f&&b.state==='line'&&b.s&&b.s.order!==b&&dsq(b.x-a.x,b.y-a.y)<.81).sort((p,q)=>q.s.fifo.indexOf(q)-p.s.fifo.indexOf(p))[0]
       if(b){const o=b.s;o.fifo=o.fifo.filter(c=>c!==b);b.s=null;b.chain=0;b.ate=false;nextInLine(o);release(b);walk(b);a.pin9=null}}
     // 한 사람 폭 통로에서 쟁반 든 손님과 빈손으로 나오던 사람이 마주 보고 33초씩 서 있었음(11층 카페 60·17·82, 12/30) → 빈손인 쪽이 돌아서서 넓은 데로 물러나 길을 내줌
     if(a.tray)for(const b of active)if(b.f===a.f&&b!==a&&b.goal&&!b.tray&&/^(stroll|browse|findBell|gate)$/.test(b.state)&&/^(guest|patrol)$/.test(b.role)&&!b.party29&&!b.fam6&&!b.kid6&&!b.cart7&&!b.wheel36&&!b.trolley7&&!b.pair&&!b.touch7&&!b.v36&&!b.o35&&b.home36==null&&dsq(b.x-a.x,b.y-a.y)<2.9&&(a.x-b.x)*(b.goal[0]-b.x)+(a.y-b.y)*(b.goal[1]-b.y)>0){
       const p=aside48(b,a);if(!p)continue;inc(stats.events,'쟁반에 길을 내줌')
       if(b.state==='findBell'){b.back48??=b.goal;go(b,'findBell',p)}else{release(b);b.trip=null;go(b,'stroll',p,b.hasBag?21:10)}}}
   if(a.touch7)untouch(a)
   if(W6?.retry(a,k)||X?.retry(a,k))return
   if(k==='approach'){s.approach--;a.s=null;a.chain=0}
   if(k==='queue'){s.fifo=s.fifo.filter(b=>b!==a);nextInLine(s);a.s=null;a.chain=0}
   if(k==='meet')split(a)
   if(k==='fitting'||k==='toSeat'||k==='toBench'||k==='toTable')leaveChair(a)
   if(k==='toTable'){a.s=null;a.chain=0;a.ate=false}
   if(k==='hostTo'){const h=a.host6;h.guest=null;a.host6=null;a.hostMiss9=time+90/* 막혀 못 간 손님을 같은 직원이 바로 다시 불러 1분씩 서 있었음(지하 1층 297,22) */;if(h.does==='giveBag')bagged(a)}
   if(k==='shoes')leaveChair(a)
   if(k==='collect'){return go(a,'collect',s.pickup)}
   // 기다릴 자리까지 못 가면 그 자리에서 진동벨을 기다림. 그런데 한 사람 폭 길목이면 1분 넘게 마개가 되어 뒤의 두 일행이 30초씩 갇혔음(7층 317,18, 12/30) → 옆으로 남이 지나갈 만한 가까운 데로 비켜 가서 기다림
   if(k==='findBell'){a.back48=null;if(a.f.film&&a.slot&&(a.bell9=(a.bell9||0)+1)%4)return go(a,'findBell',a.slot)/* 11층 카페: 막힌 자리(한 사람 폭 통로)에서 그대로 기다려 길을 막던 것 → 기다리는 자리까지 다시 감 */;const p=a.bell48?null:aside48(a);if(p){a.bell48=true;return go(a,'findBell',p)}a.bell48=false;return timed(a,'bell',19)}
   // 푸드홀 외의 개별 좌석. 제자리에서 벗어나도 같은 의자 앞을 돌며
   // 같은 경로를 반복해서 버리는 경우가 있다. 세 번 실패하면 다음 추첨만 건너뛴다.
   if(!food&&k==='toSeat'&&a.slot&&a.f.nav.free(a.x,a.y,.26)){
     a.seatMiss31=a.seatLast31===a.slot?a.seatMiss31+1:1
     a.seatLast31=a.slot
     if(a.seatMiss31>=3){a.avoidSeat29=a.slot;a.seatLast31=null}
   }
   release(a)
   if(k==='return'){globalThis.Audit37?.skip(a,a.rack,time);a.skipRack36=a.rack;a.skipUntil36=time+12;let o=a.rack,place=o.fifo.indexOf(a);o.fifo.splice(place,1);rackLine(o);a.rack=null}
   if(k==='return'){stop(a,'returnWait',14);if(!a.f.dirty.includes(a))a.f.dirty.push(a);return}
   if(k==='toSeat'){
     if(a.chair>=0&&a.f.nav.free(a.x,a.y,.26)){a.chair=a.exitChair=-1}
     if(a.chair<0)return findSeat(a)
   }
   if(a.role==='server')return serverTick(a)
   if(a.role==='host')return hostTick(a)
   walk(a)
 }
 const outfit35=globalThis.Outfit35?.connect({frames,active,go,stop,release,decide,touch,book,leaveChair,queue,nextInLine,hands:createHands(GROUND6)})
 // An ordinary party step must end on the grid. At a recess, ask
 // the existing route solver for a short path to a visible public cell.
 // The front member changes only in the walking order, never in position.
 function leadOut42(g,n){
   let best=0,who,goal
   for(const a of g.list){
     if(a===g.child||step-a.aisle42.t<20||a.evade29>step)continue
     const edge=n.ids[n.grid(a.x,a.y)]<0
     for(let j=0;j<32;j++){
       const w=j*Math.PI/16,u=Math.sin(w),v=Math.cos(w)
       for(let i=1;i<=16;i++){
         const x=a.x+u*i*.11,y=a.y+v*i*.11,k=n.ids[n.grid(x,y)]
         if(!n.free(x,y,.266)||n.privyAt(x,y)||n.near(x,y,a,.53)||n.inWC38?.(x,y,.27)||n.shut?.[k])break
         if(!(k>=0)||i<6||n.privy[k]||n.sealed?.[k])continue
         const X=n.X[k],Y=n.Y[k],score=i+(n.free(X,Y,.46)?2:0)+(edge?5:0)
         if(score<=best||g.passage43&&!g.passage43(a,X,Y)||n.near(X,Y,a,.55)||n.inWC38?.(X,Y,.27)||!n.line(a.x,a.y,X,Y,.265))continue
         best=score;who=a;goal=[X,Y,0,-1];goal.node=k
       }
     }
   }
   if(!who)return false
   // Change walking order only. Keep the same people and reservations.
   if(g.lead!==who){
     const j=g.list.indexOf(who)
     g.list[j]=g.lead;g.lead.partyIndex29=j
     g.list[0]=g.lead=who;who.partyIndex29=0
     g.tail=0;g.length=1;g.hx[0]=who.x;g.hy[0]=who.y
     g.spread=0;g.next=step+10
     for(const b of g.list)b.way29=b.bend29=b.need29=null
   }
   g.wayX=goal[0];g.wayY=goal[1];g.until=step+32
   who.way29={q:goal,x:goal[0],y:goal[1],long:1,until:step+32}
   who.field=who.via=who.pivotX=null;who.best=Infinity
   who.blocked=who.yielding=0
   return true
 }
 // Let a member clear the mouth of a narrow passage first. Request
 // a bearing only. The group's usual step checks neighbours and doors.
 function openPath42(f){
   const n=f.nav
   for(const g of f.party29.groups){
     if(g.home36||g.rest>step||step<g.clearUntil42||g.list.some(a=>a.wc33||a.ride6||a.o35||a.v36||a.owned38))continue
     // Changing leaders clears jam29. Track travel independently of rank.
     let pinned=false,edge=false
     for(const a of g.list){
       const q=a.aisle42
       if(!q||dsq(a.x-q.x,a.y-q.y)>.16)a.aisle42={x:a.x,y:a.y,t:step}
       else{
         if(step-q.t>=88)pinned=true
         // 빈 통로에서도 일행끼리 서로 길을 막고 있으면 앞장설 사람을 다시 찾는다.
         if(g.passage43&&step-q.t>=152)edge=true
         // 격자 밖에서 4.5초, 폭이 좁은 칸에서 16초 넘게 막힌 일행만 길을 다시 찾는다.
         if(f.key==='7F'&&step-q.t>=36&&
            (n.ids[n.grid(a.x,a.y)]<0||step-q.t>=128&&!n.free(a.x,a.y,.46)))edge=true
       }
     }
     if(edge&&leadOut42(g,n)){g.clearUntil42=step+12;continue}
     if(!pinned)continue
     g.clearUntil42=step+12
     let best=0,who,yaw
     for(const a of g.list){
       if(step-a.aisle42.t<20||n.ids[n.grid(a.x,a.y)]<0||a.evade29>step)continue
       for(let j=0;j<24;j++){
         const w=j*Math.PI/12,u=Math.sin(w),v=Math.cos(w)
         for(let i=1;i<=13;i++){
           const x=a.x+u*i*.118,y=a.y+v*i*.118
           if(!(n.ids[n.grid(x,y)]>=0)||!n.free(x,y,.275)||n.privyAt(x,y)||n.near(x,y,a,.54)||n.inWC38?.(x,y,.27))break
           const score=i+(n.free(x,y,.46)?1:0)+(a.goal?0:1)
           if(i>=5&&score>best&&n.line(a.x,a.y,x,y,.268)){best=score;who=a;yaw=w}
         }
       }
     }
     if(who){who.escape29=yaw;who.evade29=step+12}
   }
 }
 // 1.6 m 안에 남이 다섯 넘으면(1.5초마다 봄) 그 무리의 반대쪽 한산한 자리로 발길을 돌림. 줄·계산·자리로 가는 사람은 그대로
 function crowded7(a){
   if(a.role!=='guest'||a.fam6||a.pair||a.wheel36||a.cart7||a.hand7||a.act7||a.chair>=0||a.home36!=null||a.errand36||!/^(stroll|browse|view|look)$/.test(a.state)||a.turn7>time||a.slot?.type)return false
   const n=a.f.nav;const stop7=!a.goal&&landing7(a.f,a.x,a.y);if(!stop7&&n.throng(a.x,a.y,a)<4)return false
   let cx=0,cy=0,m=0;for(const b of active)if(b!==a&&b.f===a.f&&dsq(b.x-a.x,b.y-a.y)<4){cx+=b.x-a.x;cy+=b.y-a.y;m++}
   const l=Math.hypot(cx,cy)||1;let best=-1e9,q=null
   const L=a.f.p.walk;for(let i=0;i<L.length;i++){const p=L[i];if(p.owner||n.part&&!n.same(a.x,a.y,p))continue;const u=p[0]-a.x,v=p[1]-a.y,d=Math.hypot(u,v);if(d<4||d>34)continue;if(landing7(a.f,p[0],p[1])||full7(a.f,p[0],p[1],a))continue;const s=-(u*cx+v*cy)/(l*d)*4-n.throng(p[0],p[1],a,2.5)*1.5-d*.08+random()*2;if(s>best&&!n.near(p[0],p[1],null,.74)){best=s;q=p}}
   a.turn7=time+20;if(!q)return false
   if(a.touch7)untouch(a);release(a);book(a,q);go(a,'stroll',q,a.hasBag?21:10);return true
 }
 // 시설·배송 직원이 오른쪽에 끌고 다니는 손수레(audit36/10-duties 가 그림): 길찾기에 없어 남이 뚫고 지나갔음 → 비켜 갈 것으로 올림
 // 물건 속에 놓인 사람 꺼내기: 14층을 열었을 때 직원 손님 하나가 주방 조리대 한가운데 놓여 2분 내내 제자리걸음함(걸음마다 막혀 스스로 못 나옴). 1초에 한 번 봐서 두 번 이어지면 가장 가까운 길로 옮김
 function dig9(){for(const a of active){if(!a.f||a.role!=='guest'&&a.role!=='employee'||a.ride6||a.wc33||a.wheel36||a.sit4>.02||a.seat9||a.chair>=0||a.slide7||a.door7||a.f.nav.free(a.x,a.y,.1,a.prevChair??-1)){a.in9=0;continue}
   if((a.in9=(a.in9||0)+1)<2)continue;const n=a.f.nav;let best=1e9,k=-1;for(let i=0;i<n.N;i++){const q=dsq(n.X[i]-a.x,n.Y[i]-a.y);if(q<best&&!n.near(n.X[i],n.Y[i],a,.6)){best=q;k=i}}
   if(k<0)continue;n.remove(a);a.x=a.px=a.rx=n.X[k];a.y=a.py=a.ry=n.Y[k];n.insert(a);a.motion4=a.foot=a.four=a.actor4=null;a.field=a.via=null;a.in9=0;if(a.tile38)a.tile38.live=false;inc(stats.events,'dig9')}}
 const carts7=new Set(),bows9=new Map()
 function trolleys7(){
   for(const a of active){
     const on=a.role==='patrol'&&(a.kind6==='시설'||a.kind6==='배송')&&a.f&&!a.ride6&&!a.wc33
     if(on){a.trolley7=true;carts7.add(a);a.f.nav.haul7(a,step)}
     else if(carts7.has(a)){a.cart8?.home7?.remove(a.cart8);carts7.delete(a);a.trolley7=false;a.arm7=null}
     // 깊이 숙여 집는 사람은 머리·팔이 몸 가운데보다 0.4 m 넘게 앞에 있음: 앞이 트인 바닥이면 그 자리도 비켜 갈 것으로 올림
     const r=a.reach6,low=a.f&&!a.ride6&&!a.wc33&&!a.goal&&!(a.sit4>.1)&&r&&(r.drop>.15||r.pitch>.55);let g=bows9.get(a)
     if(low){const n=a.f.nav,x=a.x+.42*Math.sin(a.a),y=a.y+.42*Math.cos(a.a);if(n.free(x,y,.2)&&(g?.park||!n.near(x,y,a,.5)))bows9.set(a,n.thing7(g,86000+a.id,x,y,a.a,a))}
     else if(g){g.home7?.remove(g);bows9.delete(a)}
   }
   for(const [a,g] of bows9)if(!active.includes(a)){g.home7?.remove(g);bows9.delete(a)}
 }
 // 걸음 하나(0.125초)를 여러 장에 나눔(rest26.js Flow48): 사람 사이에서만 끊음. tick() 은 전처럼 한 번에
 let gen48=null
 const tick=()=>{for(const _ of tick48());}
 function* tick48(){
   let at48=performance.now();const late48=()=>performance.now()-at48>(globalThis.Flow48?.slice||6)
   time=(++step)*STEP;if(step%8===0)for(const f of Object.values(frames))heat7(f)
   if(step%Math.round(1/STEP)===0)dig9()
   globalThis.Audit39?.service?.(frames,time)
   if(home38?.tick(time,step)){if(audit)check();return}
   for(const f of Object.values(frames))f.rr33?.tick(time,step)
   court38?.tick()
   for(const f of Object.values(frames))countGates(f)
   if(step%8===0&&globalThis.Life27?.tick)for(const f of Object.values(frames))Life27.tick(f,life27)
   if(A36&&step%12===0)for(const f of Object.values(frames))goHome(f)
  if(step%20===0)for(const f of Object.values(frames))if(f.film)fillFilm(f)
  if(step%4===0)for(const f of Object.values(frames))if(f.film)for(const q of f.moves)if(q.line)lineUp(q)
   if(step%8===0)for(const f of Object.values(frames))if(f.wait38?.count)f.wait38.feed()
   for(const f of Object.values(frames)){
     globalThis.People40?.yieldGroup(f,step)
     if(flow42&&f.party29&&step%4===0)openPath42(f)
     f.party29?.step(step)
   }
   for(let a of active){
    if(late48()){yield;at48=performance.now()}
    if(a.owned38||a.wc33||a.ride6||a.kid6||a.party29&&!a.o35&&!a.v36)continue
    a.px=a.x;a.py=a.y;a.pa=a.a;a.prevChair=a.chair;a.stamp=step;who6=a;a.seen6=!!a.motion4&&clock-a.motion4.t<(globalThis.Flow48?.on?1.2:.3)/* 나눠 셈할 때는 한 바퀴에 한 번만 이어짐: 화면에 있는 사람을 없는 사람으로 보고 딴 자리로 옮겼음 */// 화면에 그려지고 있는 사람
    if(!a.v36&&!a.o35&&(globalThis.Audit37?.redirect(a,time,go,release,stop)||globalThis.Audit37?.detour?.(a,time,go,retry)))continue
    if(a.state==='return'&&a.rack&&a.goal){
      const q=a.rackWatch36
      if(!q||dsq(a.x-q[0],a.y-q[1])>.10)a.rackWatch36=[a.x,a.y,time]
      else if(time-q[2]>8){a.rackWatch36=null;retry(a);continue}
    }else a.rackWatch36=null
    if(food?.hold(a,time))continue
    if(S9?.tick(a))continue // 의자 빼고 앉기·일어나 밀어 넣기 대본
    // 개별 좌석을 찾는 손님. 식당에서 두 좌석을 예약한 팀은 푸드홀이 관리한다.
    if(a.state==='toSeat'&&a.goal&&!food){
      const p=a.seatStart29
      if(!p||dsq(a.x-p[0],a.y-p[1])>.15)a.seatStart29=[a.x,a.y,time]
      else if(time-p[2]>16&&a.slot&&a.f.nav.free(a.x,a.y,.26)){
        // 같은 잔여 좌석이 계속 뽑혀도 접근 못 한 자리를 한 번 건너뛴다.
        a.avoidSeat29=a.slot;a.seatStart29=null;retry(a);continue
      }
    }else if(a.seatStart29)a.seatStart29=null
    if(a.state==='gate'&&a.car36&&a.f.p.home38&&a.slot.path){
     const q=a.slot,d=dsq(a.x-a.goal[0],a.y-a.goal[1])
     // Summon the next cabin on approach. Only the actual open door grants boarding.
     if(d<10&&!(lift.open(q.id)>0)&&!(q.callAt>time-3)){q.callAt=time;lift.call(q.id)}
     if(d<.32&&a.f.nav.line(a.x,a.y,a.goal[0],a.goal[1],.24)){waitRide(a);continue}
    }
    if(a.state==='gate'&&(!a.f.p.retail&&!a.f.p.upper||a.home36)&&a.slot.type==='escalator'&&a.slot.path&&!a.slot.rider&&(!a.slot.line||a.slot.head9===a)&&dsq(a.x-a.goal[0],a.y-a.goal[1])<(a.slot.stair?.16:a.home36?4.4:1.7)&&a.f.nav.line(a.x,a.y,a.goal[0],a.goal[1],a.slot.stair?.27:.2)){board(a,a.slot,true);continue}
    if(a.goal&&(holdAtGate(a)||W6?.hold(a)||a.fam6&&a.f.family6.wait(a))){a.blocked=a.frozen=0;continue}
    // 아래 칸을 집느라 깊이 숙인 채로는 안 걸음: 1.5초까지 몸을 편 뒤 떠남(지하 1층 직원이 쪼그린 채 0.4 m 씩 미끄러짐)
    if(a.goal&&!a.ride6&&a.reach6?.drop>.12&&(a.low9=(a.low9||0)+STEP)<1.5){a.px=a.x;a.py=a.y;a.pa=a.a;a.blocked=a.frozen=0;continue}
    if(!(a.reach6?.drop>.12))a.low9=0
    if((step+a.id)%12===0&&crowded7(a))continue
    globalThis.People40?.reroute(a,time,release,(a,p)=>a.f.nav.privyAt?.(p[0],p[1])==='S'?walk(a)/* 스크린 앞으로는 안 돌아감 */:go(a,'stroll',p,10))
    a.lx9=a.x;a.ly9=a.y
    if(a.goal){
      const to9=S9?.target(a)
      if(to9){const g=a.goal;a.goal=to9;(a.route7||a.f.route).move(a);a.goal=g;if(a.frozen>stats.freeze)stats.freeze=a.frozen;if(a.frozen===10)stats.stall++;if(a.blocked>6.75||a.frozen>3.25)retry(a);continue}
      if(a.state==='findBell'&&a.blocked>.375&&dsq(a.x-a.goal[0],a.y-a.goal[1])<.1225||(a.state==='return'||a.state==='xCartBack'/* 마지막 몇 cm 는 카트 줄에 넣으며 맞춤(push.js put). 0.2 m 로는 0.201 m 앞에서 자기 카트에 걸려 100초 서 있었음(지하 1층 12/29) */)&&a.blocked>.5&&dsq(a.x-a.goal[0],a.y-a.goal[1])<(a.state==='xCartBack'?.09:.04)||a.state==='approach'&&dsq(a.x-a.goal[0],a.y-a.goal[1])<7.84||(a.route7||a.f.route).move(a))arrive(a)
      else{
        if(a.frozen>stats.freeze)stats.freeze=a.frozen
        if(a.frozen===10)stats.stall++
        if(a.blocked>6.75||a.frozen>3.25)retry(a)
      }
    }else if(a.due<=time){if(S9?.stay(a))a.due=time+1;else finished(a)}
    else if(a.state==='look'&&a.touch7)touchTick(a)
    else if(a.state==='liftWait'||a.state==='liftIn')rideTick(a)
   }
   if(late48()){yield;at48=performance.now()}
   trolleys7()
   for(const f of Object.values(frames))f.family6?.step()
   for(const a of riders)if(a.ride6.done)rideDone(a)
   for(let f of Object.values(frames)){
    if(f.key==='1F')globalThis.Wallet38?.expire(time,f)
    for(let o of f.shops)lineTick(o)
    if(f.returns.length)dispatch(f)
    stats.peakBodies=Math.max(stats.peakBodies,f.total)
   }
   X?.tick(time);outfit35?.tick(time);for(const f of Object.values(frames))f.visit36?.tick(time)
   W6?.tick(time)
   food?.tick(time)
   S9?.keep();S9?.feet()
   if(audit)check()
 }
 function check(){
   let seen={};for(const k in frames)seen[k]=0
   for(let a of active){
     if(!a.f){if(a.park)stats.badId++;continue}
     stats.visits++
     seen[a.f.key]++
     let n=a.f.nav
     if(a.slide7)continue // 카트 보관대 안에서 밀고 당기는 중
     let delta=Math.hypot(a.px-a.x,a.py-a.y)
     stats.peakStep=Math.max(delta,stats.peakStep)
     if(!Number.isFinite(delta)||delta>.168){stats.jump++;if(audit===2)console.log('튐',time,a.id,a.role,a.state,!!a.cart7,delta.toFixed(3),a.px.toFixed(2),a.py.toFixed(2),a.x.toFixed(2),a.y.toFixed(2))}
     const own=a.chair>=0?a.chair:a.prevChair,slim=own>=0?(n.tight(a.x,a.y,own)||n.tight(a.px,a.py,own)?.17:.205):.25;if(!a.door7&&(!n.free(a.x,a.y,slim,a.chair,!!a.slide9)||!n.free((a.px+a.x)/2,(a.py+a.y)/2,slim,a.prevChair>=0?a.prevChair:a.chair,!!a.slide9))){if(stats.wall<(audit===2?30:3))console.log("wall",a.seat9?.way,a.seat9?.list[a.seat9.n],a.id,a.state,a.chair,a.prevChair,a.x,a.y,a.px,a.py);stats.wall++}
     if(delta>0){
       let h=n.bin(a.x,a.y)
       for(let k=h-90;k<=h+90;k+=90)for(let j=k-1;j<=k+1;j++){
         let bin=n.bins[j]
         for(let o of bin){
          if(a===o||o.ghost||a.born===step||o.born===step||dsq(a.x-o.x,a.y-o.y)>.67)continue
          const x=a.px-o.px,y=a.py-o.py,dx=a.x-o.x-x,dy=a.y-o.y-y
          let t=clamp(-(x*dx+y*dy)/Math.max(1e-9,dx*dx+dy*dy))
          if(dsq(x+t*dx,y+t*dy)<.2495){if(stats.swept<2)audit===2&&console.log('sweep',a.id,o.id,a.state,o.state,a.px,a.py,a.x,a.y,o.px,o.py,o.x,o.y,active.indexOf(a),active.indexOf(o),Math.hypot(x,y),Math.hypot(a.x-o.x,a.y-o.y));stats.swept++}
         }
       }
     }
     const hit=n.near(a.x,a.y,a,.5);if(hit&&(!hit.ghost||dsq(hit.x-a.x,hit.y-a.y)<(hit.still7?.16:.185))){// 카트: 반폭 .28 + 몸통 반두께 .15 = .43 m 안이면 진짜 닿은 것
     stats.touch++;if(audit===2&&(stats.touch<16||stats.touch%20===1))console.log('겹침',a.seat9?.way,a.seat9?.list[a.seat9.n],hit.seat9?.way,hit.seat9?.list[hit.seat9.n],a.id,a.state,!!a.cart7,a.role,hit.ghost?'카트':hit.id+' '+hit.state+' '+!!hit.cart7,a.x.toFixed(2),a.y.toFixed(2),Math.hypot(hit.x-a.x,hit.y-a.y).toFixed(3));a.hit=(a.hit||0)+1;if(a.hit===9)stats.over1++}else a.hit=0
     if(a.role==='guest'){
       if(a.waitMode!==a.state){a.waitMode=a.state;a.waitClock=time}
       stats.maxPhase[a.state]=Math.max(stats.maxPhase[a.state]||0,time-a.waitClock)
       if(!a.origin||a.origin[2]!==a.floor||dsq(a.x-a.origin[0],a.y-a.origin[1])>.07)a.origin=[a.x,a.y,a.floor,time]
       if(time-a.origin[3]>stats.held){stats.held=time-a.origin[3];stats.heldReason=[a.id,a.state,a.floor]}
       if(['returnWait','passWait','rackWait','line','menu'].includes(a.state)){
         if(!a.waiting)a.waiting=time
         if(time-a.waiting>stats.pending){stats.pending=time-a.waiting;stats.pendingReason=[a.id,a.state,a.floor]}
       }else a.waiting=0
     }
     // 갇힘: 갈 일이 있는데 최근 30초 동안 다닌 자리가 0.55 m 네모 안. 전에는 다시 정할 때(retry)마다 시계가 0이 되어 몇 분씩 제자리인 사람을 놓쳤음(지하 1층 일행 448초).
     // 도착해서 3초 넘게 무언가 하면(보기·앉기·줄 서기) 처음부터 다시 셈. 일행은 쉬는 시간이 7초를 안 넘으므로 자리만 봄
     const busy6=!a.goal&&!a.party29&&!/^(returnWait|seatWait)$/.test(a.state)||a.state==='returnWait'&&a.chair>=0||a.ride6||a.wc33||a.kid6||a.wait9/* 붐비는 입구 앞에서 차례를 기다리며 비켜 섬(14초까지) */
     a.did6=busy6?(a.did6||0)+STEP:0
     if(a.did6>3||a.ride6||a.wc33||a.lock&&a.lock.f!==a.f)a.lock=null
     else if(step%8===0){
       const q6=a.lock||(a.lock={f:a.f,p:[],log:null}),p=q6.p;p.push(a.x,a.y);if(p.length>62)p.splice(0,2)
       let k=p.length-2,u=a.x,U=a.x,w=a.y,W=a.y;for(;k>=0;k-=2){u=Math.min(u,p[k]);U=Math.max(U,p[k]);w=Math.min(w,p[k+1]);W=Math.max(W,p[k+1]);if(U-u>.55||W-w>.55)break}
       const t=q6.log&&k<0?time-q6.log.from:(p.length-4-k)/2;stats.peakWait=Math.max(stats.peakWait,t)
       if(k>=0)q6.log=null
       else if(p.length===62){let q=q6.log;if(!q){stats.invalid++;q=q6.log={from:time-30,id:a.id,role:a.role+(a.party29?' 일행':''),at:+time.toFixed(0),x:+a.x.toFixed(2),z:+a.y.toFixed(2),state:a.state,goal:a.goal&&[+a.goal[0].toFixed(2),+a.goal[1].toFixed(2)],chair:a.chair,exit:a.exitChair,칸:n.ids[n.grid(a.x,a.y)],near:[-91,-90,-89,-1,0,1,89,90,91].flatMap(k=>n.bins[n.bin(a.x,a.y)+k]).filter(o=>o!==a&&dsq(o.x-a.x,o.y-a.y)<.8).map(o=>(o.ghost?'카트'+(o.master?.id||''):o.id+' '+o.role+' '+o.state)+' '+(o.x-a.x).toFixed(2)+','+(o.y-a.y).toFixed(2)).join(' | ')};stats.stuck.push(q);if(audit===2)console.log('갇힘',JSON.stringify(q))}q.sec=Math.round(t)}
     }
   }
   for(const k in frames)if(seen[k]!==frames[k].total)stats.badId++
 }
 const ledger={get total(){return roster.length}}
 function init(){
   for(let f of Object.values(frames)){
    for(let s of f.shops){
      s.cash=make(f,s.id==='INFO'?'guide':'cash',s.staff,s);idleStaff(s.cash)
      if(s.chef){s.cook=make(f,'chef',s.chef,s);idleStaff(s.cook)}
      if(s.server!==false&&s.home){s.server=make(f,'server',s.home,s);s.server.due=2+random()*5}
      if(s.home2){const b=make(f,'server',s.home2,s);b.home7=s.home2;b.due=3+random()*5}
    }
    for(let s of f.desks){s.agent=make(f,'beauty',s.staff,s);idleStaff(s.agent)}
    for(const h of f.hosts){h.agent=make(f,'host',h.q,h);h.agent.kind6=h.kind;stop(h.agent,'ready',10,3+9*random())}
    for(const w of f.p.patrol||[]){
     const blocked=p=>f.nav.near(p[0],p[1],null,.62)||(f.p.keep6||[]).some(h=>Math.hypot(h[0]-p[0],h[1]-p[1])<1)
     let origin=w.q
     if(A36&&blocked(origin)){
      const score=p=>dsq(p[0]-w.q[0],p[1]-w.q[1])
      origin=f.p.walk.filter(p=>!blocked(p)).sort((a,b)=>score(a)-score(b))[0]||origin
     }
     const a=make(f,'patrol',origin);a.kind6=w.kind;a.assistant=w.assistant;if(!a.assistant||!eventTrip(a,true))walk(a)}
    f.visit36?.staff()
    f.staff=f.total
   }
   roles=active.length
   for(let f of Object.values(frames)){
    const many=Object.keys(frames).length>1,target=globalThis.Home38?.empty(f)?0:!many?count:f.b?Math.round(count*.53):count-Math.round(count*.53)
    f.partyCount29=parties&&f.p.auto&&typeof createParty29==='function'&&(f.visit36||['B1','1F','7F'].includes(f.key))?partyCount29(target):0
    if(A36&&parties)f.partyCount29=A36.groups(f,target,f.partyCount29)
    let left=target-f.partyCount29,guest=(q)=>{left--;return make(f,f.p.upper?.staffOnly?'employee':'guest',q)}
    // 15층 사무실: 책상 의자마다 한 사람씩 앉아서 시작(전체 인원의 셋에 하나까지, 사람 수는 그대로)
    if(f.key==='15F'&&f.p.upper?.staffOnly&&!many){let n=Math.min(deskSeats(f).length,Math.round(left*.36));for(const v of deskSeats(f)){if(n<=0||left<=0)break;if(v.owner||f.nav.near(v.q[0],v.q[1],null,.5))continue;const a=guest(v.q);book(a,v);stop(a,'sit',11,60+random()*420);n--}}
    if(f.p.auto)for(const s of f.desks)if(random()<.7&&left>0){const a=guest(s.seat);book(a,s);timed(a,'consult',11,s.agent);a.preseated=true;a.todo=1}
    if(f.p.auto){// 문 연 뒤 한창때 모습에서 시작: 앉아 먹는 사람 · 둘러보는 사람 · 걷는 사람
     for(let j=f.b?Math.floor(Math.min(target*(globalThis.Home38?.meal(f)??(f.p.meal36?.80:.66)),f.open.length*(f.p.meal36?.84:.5))):0;j>0&&left>0;j--){let v=freeSlot(f.open,f.nav,0,0);if(!v)break;let a=guest(v.q);book(a,v);if(v.shop?.table)a.s=v.shop;a.ate=true;a.chain=63;stop(a,'eat',18,3+random()*gTime('eat')*(f.open.length>=60?2.4:1)/* 처음 앉혀 둔 사람이 한꺼번에 일어나지 않게 넓게 */);a.since=-1}
     if(f.audience&&f.p.upper.performance.live!==false)for(let i=Math.floor(f.audience.length*(f.p.upper.performance.live?.68:.41));i>0&&left>0;i--){
       const v=freeSlot(f.audience,f.nav,0,0);if(!v)break
       const a=guest(v.q);book(a,v);a.showEnd=f.p.upper.performance.end;a.lastShow=a.showEnd+9
       a.preseated=true;takeShowSeat(a)
     }
     if(f.film)f.film.start=target
     if(f.film&&!A36?.leave(f)){who6=null
      const sit=(l,n,fn)=>{for(let i=0;i<n&&left>0;i++){const v=freeSlot(l,f.nav,0,0);if(!v)break;const a=guest(v.q);book(a,v);fn(a);a.film9=a.due+40}}
      sit(f.film.seats,f.film.want-1,a=>{stop(a,'sit',11,10+random()*200);a.preseated=true});sit(f.film.stand,f.film.near,a=>stop(a,'look',19,4+random()*40))}
     if(f.outing)for(let i=Math.floor(f.outing.length*.27);i>0&&left>0;i--){const v=freeSlot(f.outing,f.nav,0,0);if(!v)break;const a=guest(v.q);book(a,v);stop(a,'sit',11,6+random()*70);a.preseated=true}
     if(f.p.upper){
       const available=Math.floor(left*.50)
       for(let j=0;j<available;j++){
         const e=eventSpot(f,false,0,0,true);if(!e)break
         const a=guest(e.v.q);book(a,e.v);eventStart(a,e.c,true)
       }
     }
     for(let j=Math.floor(left*(f.p.upper?.21:.55));j>0&&left>0;j--){
       let v=(f.p.retail&&freeSlot(pickRoom(f).places,f.nav,0,0))||freeSlot(f.visits,f.nav,0,0);if(!v)break;let a=guest(v.q),q=f.rooms.find(r=>r.room===v.room);book(a,v);a.trip={room:v.room,tills:q.tills,left:~~(random()*3),buy:random()<.72};stop(a,'look',19,.25+random()*gTime('look'))}
    }else
    for(let s of f.shops){
     let k=(count<100?+(s===f.shops[0])*2+1:f.b?3+~~(random()*3):s.id==='B5'?5:1+~~(random()*4))
     for(let i=0;i<Math.min(s.queue.length,k)&&left>0;i++){
      let a=guest(s.queue[i]);a.s=s;s.fifo.push(a);a.chain=1;stop(a,'line')
     }
     lineTick(s)
    }
    if(count>=100&&!f.p.auto){
     for(let s of f.desks){
      let a=guest(s.seat);book(a,s);timed(a,'consult',11,s.agent);a.preseated=true
     }
     for(let o of f.pairs.slice(0,f.b?7:12)){
      let dt=.1+gTime('chat')
      for(let p of o.pair){let a=guest(p);o.list.push(a);a.pair=o;stop(a,'chat',15,dt)}
     }
     let full=f.b?f.open:f.visits,slots=Math.floor(target*(f.b?.42:.35))
     for(let j=0;j<slots&&left>0;j++){
       let v=freeSlot(full,f.nav,0,0);if(!v)break
       let a=guest(v.q);book(a,v)
       if(f.b){stop(a,'eat',18,3+random()*gTime('eat')*(f.open.length>=60?2.4:1)/* 처음 앉혀 둔 사람이 한꺼번에 일어나지 않게 넓게 */);a.since=-1}
       else stop(a,'look',19,.25+random()*gTime('look'))
     }
    }
    for(let portal of f.moves){
      if(left<=0)break
      if(globalThis.Home38?.reserve(f,portal)||!portal.into||f.nav.inWC38(...portal.into.slice(0,2))||f.nav.near(portal.into[0],portal.into[1],null,f.p.retail?.76:.84))continue // 먼저 선 사람 위에 겹쳐 세우지 않음
      let a=guest(portal.into);walk(a)
    }
    while(left>0){
      let spot=A36?.origin?.(f,left,random);if(spot&&f.nav.nearest(spot[0],spot[1],.3)<0)spot=null/* 비어 있어도 길에 안 이어진 칸이면 안 됨: 10층 손님 100이 막힌 틈(267,-17)에서 태어나 10분 내내 갇힘 */;spot||=globalThis.Audit37?.startCell(f,left)
      if(spot&&!f.nav.inWC38(spot[0],spot[1])){const next=guest(spot);decide(next,'arrive');continue}
      if(globalThis.Audit38B){
        f.wait38={count:left,feed(){
          const spot=globalThis.Audit38B.queueCell(f,left)
          if(!spot||f.nav.inWC38(spot[0],spot[1]))return
          const next=guest(spot);decide(next,'arrive');this.count=left
        }}
        break
      }
      let i=~~(random()*f.nav.N),x=f.nav.X[i],y=f.nav.Y[i]
      if(f.nav.privy[i]||f.nav.sealed?.[i]||f.nav.inWC38(x,y)||!f.nav.free(x,y,.39)||f.nav.near(x,y,null,.84))continue
      let a=guest([x,y,random()*TAU]);decide(a,'arrive')
    }
   }
 }
 // 가려진 사람도 자리·의자·계산·물건 시각은 계속 따라간다.
 // 화면에 들어온 첫 프레임에는 배치가 뼈를 읽기 전에 그 사람만 바로 푼다.
 let focusStamp=0,lastAlpha=0
 function focus29(f,list){
   focusStamp++
   for(let i=0;i<list.length;i++){
     const a=list[i]
     if(a.f!==f)continue
     a.focus29=focusStamp
     if(a.cold29){interpolatePerson(f,a,0,lastAlpha);globalThis.Audit39?.reface?.(a,clock)}
   }
   f.party29?.visible(list)
   home38?.face(list,true)
 }
 // part(나눠 셈하기, rest26.js Flow48): 몇 장에 걸쳐 사람을 나눠 잇고, 서로 견주는 셈은 마지막 몫에
 function interpolate(f,dt,alpha,part=null){
   lastAlpha=alpha;if(S9)S9.alpha=alpha
   const from=part?Math.floor(active.length*part.i/part.of):0,to=part&&part.i<part.of-1?Math.floor(active.length*(part.i+1)/part.of):active.length
   // 논리 좌표·예약은 8 Hz 그대로. 화면 밖의 정지 자세는 걸음당 한 번만,
   // 이동 중에는 두 좌표만 보간한다. 새로 보이는 사람은 focus29에서 즉시 푼다.
   for(let i=from;i<to;i++){
     const a=active[i]
     if(a.f!==f)continue
     if(a.trolley7)a.armr7=a.arm7p+arc(a.arm7-a.arm7p)*alpha
     if(!focusStamp||a.focus29===focusStamp||a.cart7||a.act7||a.hand8||a.tuck6||a.target||a.seat9){
       interpolatePerson(f,a,dt,alpha)
       continue
     }
     if(a.cold29&&a.coldStep31===step&&a.coldGoal31===a.goal&&a.ra===a.a&&a.coldSeat31===a.chair){
       if(a.px!==a.x||a.py!==a.y||a.rx!==a.x||a.ry!==a.y){
         a.rx=lerp(a.px,a.x,alpha);a.ry=lerp(a.py,a.y,alpha)
       }
       continue
     }
     a.rx=lerp(a.px,a.x,alpha);a.ry=lerp(a.py,a.y,alpha);a.ra=a.a
     a.cold29=true;a.coldStep31=step;a.coldGoal31=a.goal;a.coldSeat31=a.chair
     a.sit4=a.chair>=0&&(!a.goal||a.sat9===a.chair)?1:0;stand9(a)
     a.walk=a.goal?1:0
   }
   if(to<active.length)return
   // 보간 중 운반자의 몸만 늦게 돌면 쟁반이 옆 사람을 스친다.
   // 모두의 표시 위치가 나온 뒤, 몸을 틀 수 있는 가장 가까운 각도를 택한다.
   // 의자를 돌아 나오며 옆으로 비켜 그린 두 사람이 서로 파고들면, 둘 다 계산한 자리(서로 0.5 m 밖)로 되돌림
   if(f.p.retail||f.p.upper)for(const a of active){
     if(a.f!==f||a.sit4>.3||!(a.chair>=0||a.pull4))continue
     for(const b of active)if(b!==a&&b.f===f&&dsq(b.rx-a.rx,b.ry-a.ry)<.1764)for(const q of [a,b]){const x=lerp(q.px,q.x,alpha),y=lerp(q.py,q.y,alpha);if(f.nav.free(x,y,f.nav.tight(x,y,q.chair)?.165:.19,q.chair)){q.rx=x;q.ry=y}}
   }
   if(f.p.upper||f.key==='7F')for(const a of active){
     if(a.f!==f||!a.tray||a.sit4>=.3)continue
     const near=[]
     for(const b of active)if(b.f===f&&a!==b&&b.sit4<.3&&dsq(b.rx-a.rx,b.ry-a.ry)<.81)near.push(b)
     if(!near.length)continue
     const free=t=>{
       const x=a.rx+.4*Math.sin(t),z=a.ry+.4*Math.cos(t)
       for(const b of near)if(dsq(x-b.rx,z-b.ry)<.31*.31)return false
       return true
     }
     const base=a.ra,mv=!!a.goal
     if(free(base))continue
     for(let i=1;i<=(mv?9:72);i++){// 걷는 중에는 22도까지만 틂(더 틀면 옆걸음이 됨)
       const r=i*PI/72
       if(mv&&Math.abs(arc(base+r-a.a))>.4&&Math.abs(arc(base-r-a.a))>.4)break
       if(free(base+r)&&(!mv||Math.abs(arc(base+r-a.a))<=.4)){a.ra=base+r;break}
       if(free(base-r)&&(!mv||Math.abs(arc(base-r-a.a))<=.4)){a.ra=base-r;break}
     }
   }
 }
 function interpolatePerson(f,a,dt,alpha){
    if(a.cold29){a.motion4=null;a.cold29=false}
    let x=lerp(a.px,a.x,alpha),y=lerp(a.py,a.y,alpha)
    // The logical timetable is untouched. Begin rising before the reservation
    // expires. No incoming queue state can zero a partly seated pose.
    const s9=a.seat9,on9=!!s9||!a.stool&&a.sat9>=0&&a.chair===a.sat9 // 대본대로 앉고 일어남
    const seated=on9||a.state==='eat'||a.state==='consult'||a.state==='sit'||a.state==='menu'||a.state==='billWait'
    // Two independent timelines: flex the spine before loading/unloading the seat.
    // One timer drives both feet, hip, arms, head and the visual chair offset.
    const arrival=seated?(a.since<0||a.preseated&&a.since===0||a.stool?99:Math.max(0,clock-(a.sat6??a.since))):99 // sat6 = 앉아서 주문하는 식당: 음식이 와도 앉은 채 이어짐
    const stay=a.state==='menu'||a.s?.table&&seated&&a.s.fifo.length+a.s.approach>=a.s.queue.length // 음식 기다림·계산 줄이 참: 안 일어남
    const leftSeat=a.stool||stay?99:seated?Math.max(0,a.due-clock):99
    const down=ramp4((arrival-.043)/1.12),up=ramp4((leftSeat-.126)/1.37)
    const sit=s9?lerp(s9.sit0,s9.sit1,alpha):on9||a.stool?1:seated?Math.min(down,up):0
    const foldDown=ease4(arrival/.55)*ease4((1.18-arrival)/.55)
    const foldUp=ease4((1.64-leftSeat)/.535)*ease4((leftSeat-.06)/1.022)
    a.fold5=seated?Math.max(foldDown,foldUp):0
    a.free5=seated?Math.max(ease4((1.31-arrival)/.42),ease4((1.88-leftSeat)/.38)):0
    a.left6=leftSeat;a.lift5=seated&&leftSeat<1.65
    a.exit5=seated?foldUp:0
    a.back5=seated?foldDown:0
    if(on9){const k=s9?.fold||0,up9=s9?.way==='out';a.fold5=k*.8;a.free5=s9?1:Math.max(0,1-(clock-(a.freeAt9??-9))/.4);if(s9)a.freeAt9=clock;a.lift5=false;a.left6=99;a.exit5=up9?k:0;a.back5=0}
    if(on9||!a.motion4||dt>GAP6||clock-a.motion4.t>GAP6)a.sit4=sit
    else a.sit4+=clamp(sit-a.sit4,-1.14*dt,1.10*dt)
    if(a.wheel36){a.sit4=1;a.pose=11;a.walk=0;a.seatH=.47}
    if(a.state==='returnWait'&&a.sit4<.01)a.pose=14
    // A physical chair cannot share the standing footprint. Only the visual
    // path ducks around its edge. The booked anchor and business clock stay put.
    let j=a.chair>=0?a.chair:a.pull4?.index
    if(on9){a.pull4=null;if(f.p.upper)a.seatH=f.p.upper.chairs[a.chair]||.45;else if(f.p.seatH&&!a.stool)a.seatH=f.p.seatH[a.chair]||.451}
    else if(j>=0){
       if(f.p.upper)a.seatH=f.p.upper.chairs[j]||.45
       else if(f.p.seatH&&!a.stool)a.seatH=f.p.seatH[j]||.451
       let q=f.src.chairs[j],si=Math.sin(q[2]),co=Math.cos(q[2])
       let dx=x-q[0],dz=y-q[1],edge=dx*co-dz*si,back=-dx*si-dz*co
       let distance=Math.hypot(dx,dz)
       if(distance<1.01){
         if(!a.pull4||a.pull4.index!==j)a.pull4={index:j,side:edge<0?-1:1}
         const o=a.pull4,s=a.sit4
         if(seated&&s>.95)o.side=0
         if(f.p.upper&&!a.stool){
          const pos=(u,v)=>[q[0]+co*u+si*v,q[1]-si*u+co*v]
          const valid=(u,v)=>{
           const [l,r]=pos(u,v)
           return f.nav.free(l,r,.18,j)&&!f.nav.inWC38(l,r)&&!f.nav.near(l,r,a,.42)&&
             f.nav.line(q[0],q[1],l,r,.16,j)
          }
          if(s>.95)o.stand38=null
          if(!o.stand38&&(seated||distance<.7)){
           const k=edge<0?-1:1
           const opts=[[0,.50],[k*.18,.48],[-k*.18,.48],[k*.45,.26],[-k*.45,.26],[k*.51,.06],[-k*.51,.06]]
           o.stand38=opts.find(v=>valid(...v))
          }
          if(o.stand38){
           const [u,v]=o.stand38
           const w=ease4((1.01-distance)/.54)*ease4((.92-s)/.80)
           const [l,r]=pos(u,v),tx=lerp(x,l,w),tz=lerp(y,r,w)
           if(f.nav.free(tx,tz,.163,j)&&!f.nav.near(tx,tz,a,.393)&&f.nav.line(x,y,tx,tz,.16,j)){x=tx;y=tz}
          }
         }
         if(!o.side&&!seated&&a.goal)o.side=(a.goal[0]-x)*co-(a.goal[1]-y)*si<0?-1:1
         const away=ease4((1.01-distance)/.33)
         const side=o.side*away*ease4((.74-s)/.68)
         const lateral=-side*.115
         const depth=away*(.032+.36*ease4((.91-s)/.68))
         o.dx=co*lateral-si*depth;o.dz=-si*lateral-co*depth
         const around=f.b&&!f.p.upper?side*ease4((back-.067)/.25)*Math.max(0,.19-Math.abs(edge))*ease4((edge*o.side+.12)/.12):0
         x+=co*around;y-=si*around
       }else a.pull4=null
    }
    if(a.cart7)X.walk(a,dt,alpha,clock);else updateMotion(a,x,y,dt,alpha,clock)
    if(on9&&a.foot&&(a.seatH||0)>.58)for(const v of a.foot)v.h=(a.seatH-.45)*.35*a.sit4 // 높은 의자: 발을 발걸이에 올림(전에는 바닥까지 뻗은 허벅지가 앉는 판을 뚫음)
    if(!globalThis.People40||!a.cart7)globalThis.Audit38B?.checkoutPose(a,clock)
    if(a.pram6&&!a.wc33)f.family6.draw(a,alpha)
    if(f.p.retail||f.p.upper||f.key==='1F'){
      // 렌더 보간이 급회전 때 벽 안쪽으로 지름길을 만들거나 뒤 손님과 겹치지 않게 제한.
      const dx=a.rx-x,dz=a.ry-y,d=Math.hypot(dx,dz),r=f.nav.tight(x,y,j)?.165:.19
      const gain=d>.045?.045/d:1
      if(f.nav.free(x+dx*gain,y+dz*gain,r,j,!!a.slide9)){a.rx=x+dx*gain;a.ry=y+dz*gain}
      else {a.rx=x;a.ry=y}
      // 앉을 자리를 바꾸는 한 걸음에는 이전·다음 의자의 경계가 바뀐다.
      // 보간을 끝낸 위치에서 다시 확인하고, 남은 공간 안으로만 보정한다.
      const owner=a.chair>=0?a.chair:a.pull4?a.pull4.index:-1
      const clear=(u,v)=>f.nav.free(u,v,f.nav.tight(u,v,owner)?.165:.19,owner,!!a.slide9)
      if((f.key==='2F'||f.key==='1F')&&a.goal&&a.walk>.15&&owner<0&&!a.seat9&&!a.cart7&&!a.wc33){
       const n=f.nav,u=Math.cos(a.ra),v=-Math.sin(a.ra)
       const free=(x,y)=>n.free(x,y,.195)&&n.free(x+u*.196,y+v*.196,.071)&&n.free(x-u*.196,y-v*.196,.071)
       if(!free(a.rx,a.ry))for(const k of [.026,-.026,.052,-.052,.079,-.079]){
        const xx=x+u*k,zz=y+v*k
        if(free(xx,zz)&&n.line(x,y,xx,zz,.17)&&!n.near(xx,zz,a,.487)){a.rx=xx;a.ry=zz;break}
       }
      }
      if(!clear(a.rx,a.ry)){
        let found=false
        for(const radius of [0,.01,.02,.03,.04,.048]){
          for(let k=0;k<16;k++){
            const u=x+radius*Math.cos(k*PI/8),v=y+radius*Math.sin(k*PI/8)
            if(clear(u,v)){a.rx=u;a.ry=v;found=true;break}
          }
          if(found)break
        }
        // 소유권이 넘어가거나 의자를 돌아나갈 때도 실제 이동 선분 안에서만 전진.
        if(!found&&(f.p.upper||f.key==='1F'))for(let k=1;k<=20;k++){
          const u=lerp(x,a.x,k/20),v=lerp(y,a.y,k/20)
          if(clear(u,v)&&!f.nav.near(u,v,a,.446)){a.rx=u;a.ry=v;break}
        }
      }
    }
    if(a.foot&&!a.homeBody38)holdFeet(a) // 자리를 고쳐 잡은 뒤에도
    // 바닥이 조금 높은 곳(8층 하늘 마당의 비탈·쉼터): 선 자리의 바닥 높이만큼 몸을 올림. 비탈은 서쪽·동쪽 높이 사이를 고르게
    if(f.p.rise){a.lift6=0;for(const [x0,z0,x1,z1,h0,h1] of f.p.rise)if(a.rx>=x0&&a.rx<=x1&&a.ry>=z0&&a.ry<=z1){a.lift6=lerp(h0,h1,(a.rx-x0)/(x1-x0));break}}
    const c=a.motion4
    const mode=beat6(a,clock)
    if(a.state==='serve'&&a.job){
       const guest=roster[a.job.for-1]
       if(!guest.service6||guest.service6.start!==a.since)
         guest.service6={start:a.since,end:a.due+.35,who:a}
    }
    if(c.mode!==mode){
      c.poseStart=clock
      c.duration=mode===22||mode===19?.25:mode===18||mode===16?.4:.30
      if(!c.channels){
        c.channels=Float64Array.from(poses[mode].flat())
        c.from=c.channels.slice()
      }else c.from.set(c.channels)
      c.mode=mode
    }
    a.pose=mode
    const t=ease4((clock-c.poseStart)/c.duration)
    if(c.lastMix!==1||t!==1){
      const p=poses[mode]
      for(let j=4;j<16;j++)c.channels[j]=lerp(c.from[j],p[j>>2][j&3],t)
    }
    c.lastMix=t
    if(a.target){
       const dur=Math.max(.01,a.due-a.since),t=clamp(clock-a.since,0,dur),u=t/dur
       const get=mode===20, transfer=a.state==='serve'?.81:.50
       const meet=dur*transfer
       const cue=clock-a.since+.104
       const ready=Math.min(.18,(meet+.104)*.29)
       if(!get){
         a.release5=a.since+meet
         a.both5=a.state.includes('pickup')
         a.parcel5=a.state.includes('bag')
       }
       const hold=mode===20||a.state==='serve'?.035:.006
       const exit=Math.max(.19,Math.min(get?.51:.46,dur-meet-hold-.015))
       // The trunk starts first. The object stays put through the shared frame.
       a.turn5=ease4(cue/Math.min(.30,meet*.64))*ease4((meet+Math.min(.55,dur-meet)-t)/Math.min(.46,dur-meet))
       const enter=ease4((cue-ready)/Math.max(.085,Math.min(.69,meet+.104-.107)-ready))
       const retract=ease4((t-meet-hold)/exit)
       a.offer5=enter*(1-retract)
       a.blend=enter*(1-ease4((t-meet-.026)/exit))
       a.handover=u
    }else{
       a.turn5=a.offer5=0
       a.handover=0;a.blend=seated?a.sit4*(1-a.free5):1
    }
    stand9(a) // 의자 밖에서는 무조건 선 자세(seats9.js)
 }
 const cut48=()=>!!globalThis.Flow48?.busy&&!gen48
 let owed=0,drawn=0,held48=0
 function advance(dt,key='B1',draw=true){
   if(!(dt>=0)||!isFinite(dt))return
   const part=draw&&draw.of?draw:null
   if(!(part?.i>0))home38?.resetPose()
   acc+=dt;held48+=dt
   {const F=globalThis.Flow48,cut=draw===false&&!!F?.on&&F.step===0&&!F.whole
    while(gen48||acc>=STEP){
     if(cut){F.busy=false;gen48||=tick48();if(!gen48.next().done){F.busy=true;return}gen48=null}
     else if(gen48){while(!gen48.next().done);gen48=null;if(F)F.busy=false}
     else tick()
     acc-=STEP
     if(cut&&acc>=STEP){F.busy=true;return} // 걸음이 남았으면 다음 장에
    }}
   if(cut48())globalThis.Flow48.busy=false
   dt=held48;held48=0 // 걸음을 나누는 동안 못 준 시간도 탈것·몸에게
   clock=Math.max(0,time+acc-STEP)
   if(riders.size||riders.length)for(const a of riders)rideStep(a,dt)
   owed+=dt // 안 그리고 보낸 시간도 몸·발에게 줌: 게임은 한 장이 0.25초를 넘으면 나눠 부르고 마지막 조각만 그려서, 발이 그 조각만큼만 가고 몸만 앞서 나가던 것(광수 12/27)
   if(part){if(!part.i){drawn=owed;owed=0}if(part.i<part.of-1){if(frames[key])interpolate(frames[key],drawn,acc/STEP,part);return}}
   if(draw&&frames[key]){if(!part){drawn=owed;owed=0}interpolate(frames[key],drawn,acc/STEP,part);globalThis.Audit39?.heading?.(active,frames[key],clock)}
   S9?.frame(clock)
   X?.frame(clock)
   W6?.frame(clock);outfit35?.frame(clock);for(const f of Object.values(frames))f.visit36?.frame(clock)
   home38?.face(active,false,dt,draw?drawn:dt)
   if(draw&&frames[key]){globalThis.People40?.finish(active,frames[key],clock,drawn);globalThis.Audit39?.calm?.(active,frames[key],clock)}
   if(draw)W6?.drawn() // 문이 '그려진 몸'을 보게(doors.js)
 }
 function report(){
   return {...stats,customers:stats.customers.size,clock:time,roles,count,ledger,all:roster.length,distinct:new Set(roster.map(a=>a.id)).size}
 }
 const S9=typeof createSeats9==='function'&&globalThis.NO9!==1?createSeats9({frames,active,arrive,retry,ground:GROUND6,rest:food?.rest9||null}):null // 앉고 일어나는 대본(seats9.js)
 X=ext?ext({D,P,frames,active,roster,stats,random,seed,go,stop,timed,decide,release,book,queue,nextInLine,checkOut,transfer,walk,look,untouch,idleStaff,freeSlot,inc,touch,can,gTime,get time(){return time},get clock(){return clock}}):null
 const W6=typeof createDoorways6==='function'&&Object.values(frames).some(f=>f.p.doors?.length)?createDoorways6({frames,active,riders,random,lift,ground:GROUND6,stop,go,walk,release,free:(a,q)=>a.f.nav.nearest(a.x,a.y,1.25)>=0&&!a.f.nav.near(a.x,a.y,a,.5)}):null // 문(doors.js)
 if(W6)for(const f of Object.values(frames))f.wayHold=W6.hold
 for(const f of Object.values(frames))f.visit36=globalThis.Outfit36?.make({f,active,go,make,stop,release,decide,book,leaveChair,touch,outfit35,hands:createHands(GROUND6)})
 const court38=globalThis.CourtRain38?.link?.({frames,active,sexOf,go,stop,walk,book,release,leaveChair,untouch,decide,get time(){return time},closing:f=>!!A36?.leave(f)})
 X?.setup();init();X?.init()
 if(A36?.consume)for(const a of active)if(a.f&&a.state==='stroll'&&a.y>12)A36.consume(a,a.f)
 food?.start({nine:S9,frames,active,roster,go,stop,make,rackLine,queue,release,leaveChair})
 // 출입구 손님과 미화 직원·반납대 카트가 차지한 자리를 먼저 비운다.
 for(const f of Object.values(frames))if(f.partyCount29)f.party29=createParty29(f,f.partyCount29,make,seed,kids)
 if(A36?.assign)for(const f of Object.values(frames))A36.assign(f,active)
 if(family)for(const f of Object.values(frames))f.family6=createFamily6(f,{make,go,stop,book,release,random,get time(){return time}})
 // 배치 자료에 남은 고정 지점까지 검사. 자리가 유효한 사람은 난수와 좌표 모두 유지.
 for(const a of active){
   const f=a.f,n=f?.nav
   const void38=f?.key==='12F'&&a.x>293.28&&a.x<306.72&&a.y< -43.75
   if(!n||a.wc33||(!void38&&!n.inWC38(a.x,a.y)))continue
   let d=Infinity,k=-1
   for(let i=0;i<n.N;i++){
     const x=n.X[i],z=n.Y[i],q=dsq(x-a.x,z-a.y)
     if(q>=d||n.privy[i]||n.inWC38(x,z,.3)||!n.free(x,z,.39)||n.near(x,z,a,.84))continue
     k=i;d=q
   }
   if(k<0)throw Error('첫 배치 가능 위치 없음 '+f.key+' '+a.id)
   n.remove(a);release(a);a.x=a.rx=a.px=n.X[k];a.y=a.ry=a.py=n.Y[k]
   a.chair=a.exitChair=-1;a.preseated=false;n.insert(a)
   if(a.role==='guest'||a.role==='employee')stop(a,'stroll',10,.1)
 }
 function refill36(s){
  if(!s||s.runner36||!A36?.service)return
  const a=active.find(a=>a.f&&A36.service(a.f,a,time,s)&&!a.restock36)
  if(a&&globalThis.Audit38B)return globalThis.Audit38B.pickStock(a,s,go)
  if(a){s.runner36=a;a.restock36=s;go(a,'stock36',[s.x,s.z,s.a,-1])}
 }
 function admit38(p){
   const f=frames['1F'],x=p.x,z=p.z,src=p.actor
   if(!f||!src||!Number.isFinite(x+z+p.angle)||!f.nav.free(x,z,.25)||f.nav.near(x,z,null,.57)||f.nav.nearest(x,z,.45)<0)return null
   if(roster.filter(a=>a.origin38).length>=32)return null
   const a=make(f,'guest',[x,z,p.angle,-1])
   for(const k of 'face6 sex stature seed build stride speed skin coat top bottom hair tint wear6 carry6 hasBag style work6 look34'.split(' '))if(src[k]!==undefined)a[k]=src[k]
   a.body6=src.body6||src.skin;a.origin38=p.id;a.origin37='street-'+p.id;a.name36=a.origin37
   a.hand6=null;a.k6=0;walk(a)
   return a
 }
 const home38=globalThis.Home38?.attach({frames,active,make,go,stop,board,queue,release,spawn,decide,walk,lift,updateMotion,buildNav,stats,riders,get time(){return time}})
 /* 층을 떠났다 돌아올 때 사람을 이어 놓는 부품(life27.js)이 쓰는 함수 */const life27={renew:a=>{const keep=a.identity36;a.identity36=null;a.packed36=a.bagContents36=null;dress(a,a.role,'A',random);person(a);a.carry6=carry?carry(a,false):null;a.identity36=keep},go,stop,timed,book,release,retry,spawn,walk,look,queue,transfer,bagged,idleStaff,returnTray,takeShowSeat,eventStart,seatBusy,deskSeats,idle9,food,shopAt:s=>s.f.shops.indexOf(s),order:(f,o)=>!A36||A36.order(f,o),gTime,random,touch,can,closing:f=>!!A36?.leave(f),late:f=>!!A36?.late?.(f),frames,get time(){return time}}
 return {life27,seats9:S9,home38,sexOf,admit38,outfit35,refill36,focus29,ext:X,ways:W6,frames,roster,active,advance,stats,ledger,get clock(){return clock},report,roles}
}

// 움직임 계산(simulation) → 그림 부품(batch: 안에서 관절 계산을 부름) 을 잇는 곳. batch 는 makeBatch 로 바꿔 끼움. 규격은 render.js.
let NOTRAY6=false
function createEngine(T,D,P,count=420,{makeBatch=personBatch,cap=CAP6,seed=121921,ground=0,lift=null,bodies=null,linear=false,touchData=null,props=null,floorName=null,foods=null,family=false,kids=false}={}){
 NOTRAY6=foods?Object.keys(P.floors)[0]==='B1'?1:2:0 // 1 = 푸드홀(foodhall.js) · 2 = 위층 식당(table6.js): 몸에 붙은 쟁반·달걀 접시를 안 그림
 LINEAR6=linear
 let view=null,loose=null,moments=null
 const I36=globalThis.Identity36?.current||globalThis.Audit38B?.memo,old36=I36?.take(floorName),cell36=old36?.cell||I36?.bridge(floorName) /* identity36 */
 const keyF=Object.keys(P.floors)[0],store=old36?.store??(P.floors[keyF].gear&&touchData&&props?createStore6(P.floors[keyF],{ground,floor:floorName}):null) // 계산대·카트·기계(지하 1층)
 const touch=old36?.touch??(touchData?createTouch(touchData,{onMove:cell36?.moved||((s,w,q)=>{store?.X.moved(s,w,q);view?.move(s,w,q)})}):null),can=s=>!!view&&view.can(s)
 const carry=props?(a,bag)=>carry6(a,{floor:floorName,bag,female:(bodies||[])[a.face6]==='F',ground}):null
 const table=old36?.table||(foods&&keyF!=='B1'?createTable6({ground}):null)
 const hall=old36?.hall||(foods&&!table?createFoodhall(D,P,{ground,female:a=>(bodies||[])[a.face6]==='F'}):null)
 let floor=Object.keys(P.floors)[0],sim,publicList=[],more={visible:0}
 const batch=makeBatch(T,cap),limit=batch.cap||batch.max||40
 // 모양 단계는 화면에 보이는 크기로만 고른다(들어갈 때·나올 때 문턱이 달라 경계에서 안 깜빡임).
 const lod=new Map(),STEP2=[240,280],STEP1=[37,44]
 const control={budget:Infinity,drop:0,locked:null,latest:[],hide:false}
 const scene=new T.Scene(),projection=new T.Matrix4(),frustum=new T.Frustum(),test=new T.Sphere(new T.Vector3(),1.25),viewPos=new T.Vector3()
 let lastFloor='',level=0
 scene.add(batch.mesh);if(props){scene.add(props.mesh);props.ground=ground};if(foods)scene.add(foods.mesh);GROUND6=ground
 // 체험층은 자리표를 simulation 전에 설치하고 내부에서 공통 실행기를 한 번만 연결한다.
 // 하루를 되감으면 장부가 교체된다. 같은 자리를 새 장부에 다시 묶는다.
 let ledger35=globalThis.supply33
 let ops35,freight34,supplyView
 function bindSupply35(){
  ops35?.dispose?.();freight34?.dispose();supplyView?.dispose()
  ledger35=globalThis.supply33
  ops35=globalThis.Supply33.bind06(ledger35,keyF)
  freight34=globalThis.Cart34?.mount(T,scene,keyF,ledger35.opt.cartOptions34?.(keyF))
  supplyView=freight34?null:globalThis.Supply33.view(T,scene)
 }
 if(ledger35)bindSupply35()
 const acts=globalThis.MOMENTS17_DATA?.[keyF]
 if(acts?.rows?.length&&batch.matrices&&!acts.mount?.(T,scene,batch,bodies,P.floors[keyF],ground)){
   globalThis.Motions30.attach(keyF,T,scene,batch,bodies,a=>a.contact30||{ground})
 }
 let release31=null,disposed31=false
 const orderedA31=[],orderedB31=[],held31=[],holdPool31=[],tiers31=[0,0,0]
 const compare31=(a,b)=>b.tier-a.tier||a.id-b.id
 // B2의 차 승하차 몸도 staffBatch를 만든다. 로비는 층을 열 때 만든 재생기를 유지한다.
 const lobbyPlayer=keyF==='B2'&&P.floors[keyF].upper&&batch.models?globalThis.PLAY6:null
 if(cell36){cell36.open=lift;cell36.store=store;cell36.play=lobbyPlayer||batch.play6||globalThis.PLAY6;I36.attachBatch(T,batch,keyF,globalThis.STAFF6_CFG)}
 const ready=Promise.resolve(P.floors[keyF].upper?batch.loaded:undefined).then(async()=>{
    if(disposed31){if(old36)I36.park(keyF,old36);return}
    sim=old36?.sim||simulation(D,P,count,seed,false,cell36?.lift||lift,bodies,{family,kids,touch,can:cell36?.can||(s=>!view||view.can(s)),food:hall,carry,ext:store?(keyF==='1F'?store.ext:serve26(store,{ground})):undefined,play:cell36?.actions||(batch.models?{start:(...v)=>(lobbyPlayer||batch.play6||globalThis.PLAY6).start(...v)}:null)})
    globalThis.Restroom33?.attach(keyF,sim,T,scene,batch,bodies,{linear})
    if(I36)await I36.revive(keyF,sim,cell36,clock=>{hall?.hands(clock);touch?.advance(clock)})
    if(old36?.sim)globalThis.Life27?.book.delete(keyF);else globalThis.Life27?.resume(keyF,sim) // 떠나 있던 만큼 흐른 모습으로 사람을 이어 놓음(life27.js)
    publicList=sim.roster.map(a=>({id:a.id,get person34(){return a.person34},role:a.role,shop:a.shop||null,get floor(){return a.floor},get state(){return a.state},get x(){return a.f===sim.frames[floor]?a.rx:null},get z(){return a.f===sim.frames[floor]?a.ry:null}}))
    sim.advance(0)
    if(!disposed31)release31=routeWarmup(sim)
    // 가족: 손잡기 · 유모차와 아기 · 아기띠는 몸 부품이 그림(몸을 다 받은 뒤에)
    if(family)batch.loaded?.then(()=>{if(disposed31)return;for(const f of Object.values(sim.frames))for(const g of f.family6?.groups||[]){if(g.plan.hand)(batch.play6||globalThis.PLAY6)?.start([g.lead,g.kids[0]],'holdHands',sim.clock);if(g.bay38)globalThis.Audit38?.park(g);else if(g.plan.pram)globalThis.PETS6?.push(g.lead);if(g.plan.belt)globalThis.PETS6?.wear(g.lead)}})
 })
 function onFloor(id=floor){floor=id==='F1'?'1F':id;if(sim)sim.advance(0,floor);return floor}
 // 짐수레(cart34)와 미는 직원은 시간표대로 움직여 손님 길찾기에 없었음 → 사람이 뚫고 지나감. 수레 앞·뒤와 직원을 길의 '비켜 갈 것'으로 올림
 const truck38=[];let truckAt=null
 function trucks38(){
   const f=sim.frames[floor],p=freight34?.scan?.(),n=f?.nav;if(!n)return
   const on=p&&Number.isFinite(p.x+p.z+p.yaw),s=on?Math.sin(p.yaw):0,c=on?Math.cos(p.yaw):0,L=on?[[p.x+s*.2,p.z+c*.2],[p.x-s*.2,p.z-c*.2],...(Number.isFinite(p.wx+p.wz)?[[p.wx,p.wz]]:[])]:[]
   const move=on&&truckAt&&dsq(truckAt[0]-p.x,truckAt[1]-p.z)>1e-7;truckAt=on?[p.x,p.z]:null;if(on)n.path6=true
   for(let i=0;i<3;i++){const g=truck38[i];if(!L[i]){if(g?.home7)g.home7.remove(g);continue}
     const q=truck38[i]=n.thing7(g,84000+i,L[i][0],L[i][1],p.yaw);q.path6=1;q.way6=!!move}
   // 앞길 1.2 m 에 서서 구경만 하던 손님은 하던 일을 마치고 비켜 감
   if(move)for(const a of sim.active)if(a.f===f&&a.role==='guest'&&!a.goal&&!(a.chair>=0)&&!a.act7&&!a.play6&&/^(view|look|rest|chat|waitPair)$/.test(a.state)&&a.due>sim.clock+.3){const x=a.x-p.x,z=a.y-p.z,u=x*s+z*c,v=x*c-z*s;if(u>-.2&&u<1.5&&Math.abs(v)<.6)a.due=sim.clock+.1}
 }
 let wait48=null
 // part(rest26.js Flow48): 1 = 걸음 셈만(그릴 자리는 다음 장에), 2 = 자리 잇기만
 function advance(dt,part=0){
   if(!sim)return
   if(part===2){const F=Flow48;sim.advance(0,floor,{i:F.lerp,of:F.LERP});return ++F.lerp>=F.LERP}
   if(part!==3)trucks38()
   if(globalThis.Audit38B?.evacuating())return
   if(part===3)sim.advance(0,floor,false);else if(I36)I36.elapsed(floor,sim,dt,!part);else sim.advance(dt,floor,!part);if(part&&Flow48.busy)return;hall?.hands(sim.clock)
   if(!touch)return
   const t=sim.clock;touch.advance(t)
   if(t-(advance.t||0)>4){advance.t=t;for(const s of touch.needs(t,45)){if(!globalThis.Audit36?.service)touch.fill(s);else sim.refill36?.(s)}}// 빈자리는 45초 뒤 채워짐(채우는 직원은 다음 단계)
   const held=held31;held.length=0
   for(const [id,q] of touch.acts){const a=sim.roster[id-1];a.reach6=q.sample(t,a.reach6||{});if(q.took&&!q.left){const k=held.length,r=holdPool31[k]||(holdPool31[k]=[null,null,0]);r[0]=q.spot;r[1]=a.reach6.item;r[2]=a.reach6.itemYaw;held[k]=r}}
   if(store){store.held=held;return}
   if(part){wait48=held;return}
   view?.update(held)
 }
 // 층 장면이 다 선 뒤 선반과 잇기: 집은 물건은 선반에서 하나만 사라지고 손에 보임
 // 새 접촉표는 첫 화면 이후 life.advance에서만 신청한다. 나간 층은 응답을 받더라도 연결하지 않는다.
 let binding41=0
 async function open41(unit,redraw){
   const token=++binding41
   try{
     await globalThis.Loader18.load('people-touch-'+keyF)
     if(token!==binding41||disposed31||!sim||globalThis.B5?.C?.['unit'+parseInt(keyF)]!==unit.upper)return
     const d=globalThis.PEOPLE_TOUCH?.[keyF]
     if(!d?.adapter41||d.floor!==keyF||d.spots.length!==d.meta?.length)return
     if(!touch.installed41){
       // sim, Identity36이 쥔 객체는 유지한다. 다시 들어오면 봉투와 선반 상태도 그대로다.
       const onMove=cell36?.moved||((s,w,q)=>view?.move(s,w,q))
       Object.assign(touch,createTouch(d,{onMove}),{installed41:true})
     }
     view=upperTouch41(T,unit,scene,d,touch,sim,redraw)
     if(cell36)cell36.view=view
     loose=()=>{if(cell36?.view===view)cell36.view=null;view?.dispose();view=null}
   }catch(e){console.warn('손님 접촉표를 연결하지 못함',keyF,e)}
 }
 function shelves(unit,redraw){
   if(!touch||view||!unit?.scene)return
   if(touchData?.late41){open41(unit,redraw);return}
   view=unit.upper?retailView6(T,unit.scene,scene,touchData,redraw,unit.upper):foodView(shelfView(T,{root:unit.scene,market:unit.market26||null,scene,redraw}),unit.foods26,{scene,touch,redraw})
   sim.outfit35?.attach(T,scene,batch,view)
   if(cell36)cell36.view=view
   if(store){store.view=view;const M=globalThis.Moved26||(globalThis.Moved26={ids:new Set(),rev:0});for(const id of store.gone)M.ids.add(id);M.rev++;redraw()}
   if(props&&!unit.upper)sim.ways?.attach(T,unit,scene,redraw)
   let top=unit.scene;while(top.parent)top=top.parent
   const mine=function(...v){mine.prev?.apply(this,v);view?.again()};mine.prev=top.onBeforeRender;top.onBeforeRender=mine
   loose=()=>{if(top.onBeforeRender===mine)top.onBeforeRender=mine.prev;else for(let h=top.onBeforeRender,i=0;h&&i<40;h=h.prev,i++)if(h.prev===mine){h.prev=mine.prev;break}try{view.dispose()}catch(e){}view=null;sim.ways?.view?.dispose();const M=globalThis.Moved26;if(store&&M){for(const id of store.gone)M.ids.delete(id);M.rev++}}
 }
 const grade=(px,prev)=>I36?2:globalThis.ANS_HIGH35?2:px>=STEP2[prev===2?0:1]?2:px>=STEP1[prev>0?0:1]?1:0
 // 넓게 볼 때 한 장 걸러: 지난 장에 올린 몸을 그대로 두고 그리기만 함(rest26.js 의 두 박자)
 let held47=null
 const holds47=()=>globalThis.Flow48?.on&&!Flow48.manual()?Flow48.has===floor&&!Flow48.pose:held47!==null&&held47===floor&&!!batch.again47&&!control.hide&&!control.locked&&!globalThis.Audit38?.run&&!!globalThis.Lag47?.skip('무리')
 // 사이 장: 관절을 제 몫만큼 미리 풀고, 다 된 두 자세를 이어 놓음
 function hold48(){
   const F=Flow48
   if(F.step===2){
     const from=performance.now(),list=control.latest,t=sim.clock;let quota=F.share(list.length-pre48.at);batch.ready48?.()
     if(!batch.pre48)F.solved()
     else{let i=pre48.at;for(;i<list.length;i++){const a=list[i];if(a.f!==sim.frames[floor]||a.cold29||a.cue29||a.screenHeight<16&&!((a.id+turn6+1)&1)){if(--quota<=0){i++;break}continue}stand9(a);batch.pre48(a,t);F.stats.solved++;if(--quota<=0||performance.now()-from>F.part*1.8){i++;break}}
       if(i>=list.length){pre48.at=0;F.solved()}else pre48.at=i}
     F.ms+=performance.now()-from;F.did++
   }
   batch.show48?.();F.place(F.k)
 }
 const pre48={at:0}
 function paint(renderer,camera,filter=null){
   if(!sim)return
   const F48=globalThis.Flow48;F48?.manual();const pad48=F48?.pad||0;if(F48)F48.seen=F48.n
   const hold47=holds47()
   const begin=performance.now(),here=sim.frames[floor];let ordered=control.latest===orderedA31?orderedB31:orderedA31;ordered.length=0
   camera.updateMatrixWorld()
   const v38=globalThis.People6?.live
   if(globalThis.Audit38&&!globalThis.Audit38.run&&v38?.dt36){
    globalThis.Audit36.sidewalk(renderer,camera,v38.dt36);v38.dt36=0
   }
   if(!hold47){held47=null;if(globalThis.Audit38?.paint?.(T,scene,batch,control,camera,renderer,floor,ground))return}
   else{if(globalThis.Flow48?.on)hold48();else batch.again47();const auto=renderer.autoClear,reset=renderer.info.autoReset,move=scene.matrixWorldAutoUpdate;renderer.autoClear=false;renderer.info.autoReset=false;if(globalThis.Flow48?.on)scene.matrixWorldAutoUpdate=false/* 사이 장에는 묶음 자리만 바뀜: 물건 수백 개의 자리를 다시 셈하지 않음 */;try{renderer.render(scene,camera);if(v38?.dt36&&!globalThis.Audit38){globalThis.Audit36?.sidewalk?.(renderer,camera,v38.dt36);v38.dt36=0}}finally{scene.matrixWorldAutoUpdate=move;renderer.autoClear=auto;renderer.info.autoReset=reset}return}
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(lastFloor!==floor){lod.clear();control.drop=0;lastFloor=floor}
   const logicalH=renderer.domElement.clientHeight||renderer.domElement.height/renderer.getPixelRatio()
   // 게임 카메라는 원근이 없음: 거리로 나누지 않고, 키 1.72 m 가 몇 픽셀인지 하나로 모두 같은 단계.
   const e=camera.projectionMatrix.elements,ortho=e[15]===1,focal=.5*logicalH*e[5]
   if(ortho)level=grade(1.72*focal,level)
   const cast38=here&&globalThis.Audit38B?.cast(here,sim.clock),back38=here&&!cast38&&globalThis.Audit38B?.shift(here,sim.clock)
   if(!cast38&&here&&!sim.home38&&globalThis.Day33?.night36&&Day33.state().retail){
    const keep36=Day33.night36.live(floor,sim.active),prev36=filter
    filter=a=>keep36(a)&&(!prev36||prev36(a))
   }
   if(here)for(const a of cast38||(back38?.length?sim.active.concat(back38):sim.active)){
      if(back38?.[0]?.source38===a)continue
      if(a.o35?.hidden)continue
      if(a.f!==here&&a.ride6?.key!==floor&&a.homeBody38!==floor||filter&&!filter(a))continue
      test.center.set(a.rx,.88+ground+(a.lift6||0),a.ry)
      if(pad48){test.radius+=pad48;const v=frustum.intersectsSphere(test);test.radius-=pad48;if(!v)continue}else if(!frustum.intersectsSphere(test))continue
      if(ortho){a.tier=level;a.screenHeight=1.72*focal}
      else{const z=-viewPos.copy(test.center).applyMatrix4(camera.matrixWorldInverse).z;a.screenHeight=1.72*focal/Math.max(.1,z);a.tier=grade(a.screenHeight,lod.get(a.id)??0);lod.set(a.id,a.tier)}
      ordered.push(a)
   }
   if(control.locked){ordered.length=0;for(const a of control.locked)ordered.push(a)}
   if(here?.rr33){
    let n=0
    for(const a of ordered)if(here.rr33.visible(a,camera))ordered[n++]=a
    ordered.length=n
   }
   if(!cast38&&globalThis.Audit36?.on){let m=0;for(const a of ordered)if(globalThis.Audit36.visible(a,floor))ordered[m++]=a;ordered.length=m}
   if(control.hide)ordered.length=0
   // 세모 예산: 넘치면 모두 같이 한 단계 거칠게(넉넉해질 때까지 유지), 그래도 넘치면 보이는 사람 수를 줄임. 오류는 안 냄.
   const cost=batch.costs?.()||[batch.full,batch.mid,batch.far],sum=d=>ordered.reduce((n,a)=>n+cost[2-Math.max(0,a.tier-d)],0)
   while(control.drop<2&&sum(control.drop)>control.budget)control.drop++
   while(control.drop>0&&sum(control.drop-1)<control.budget*.75)control.drop--
   const tiers=tiers31;tiers[0]=tiers[1]=tiers[2]=0
   ordered.sort(compare31)
   let used=0,n=0
   for(const a of ordered){a.tier=Math.max(0,a.tier-control.drop);used+=cost[2-a.tier];if(used>control.budget||n>=limit)break;tiers[2-a.tier]++;n++}
   ordered.length=n
   if(F48){F48.restore();pre48.at=0;if(wait48){if(!store)view?.update(wait48);wait48=null}}
   if(ledger35!==globalThis.supply33)bindSupply35()
   if(freight34&&!control.hide&&!control.locked&&freight34.before(ordered,here,globalThis.ANS_HIGH35?1050:1.72*focal,dress,limit,tiers))n++
   ops35?.before()
   control.latest=ordered
   if(!cast38)I36?.pickList(floor,ordered,camera,ground)
   if(here&&!cast38){sim.focus29(here,ordered);for(const a of ordered)stand9(a)}
   moments?.paint(ordered,sim.clock)
   turn6++
   const oldGround=GROUND6
   let info
   if(lobbyPlayer)GROUND6=ground
   try{info=batch.update(ordered,tiers[0],sim.clock+(cast38?globalThis.Audit37.evac.reportTime():0),tiers[1]);globalThis.CourtRain38?.hands?.(batch,ordered,floor,sim.clock);globalThis.ANSArm41?.finish(batch,ordered)}
   finally{if(lobbyPlayer)GROUND6=oldGround}
   if(props){const px=ortho?focal:(ordered[0]?.screenHeight||100)/1.72,seen6=(x,y,z,r)=>{test.center.set(x,y,z);const k=test.radius;test.radius=r;const v=frustum.intersectsSphere(test);test.radius=k;return v},free=store||sim.ways?.moving?[...(store?.moving.list(seen6)||[]),...(sim.ways?.moving?.list(seen6)||[])]:null
     const q=props.update(ordered,batch.matrices,sim.clock,{hide:0,free,px});view?.doors?.();{const w=sim.ways?.view||sim.ways?.game(floor);if(w){w.update();info.calls+=w.stats.calls;info.triangles+=w.stats.triangles}}view?.px?.(px);if(store){store.X.palms(ordered,batch.matrices);view?.update(px<18?store.held||[]:(store.held||[]).concat(store.X.goods(props.slots,ordered)))}if(view?.stats){info.triangles+=view.stats.triangles;info.calls+=view.stats.calls}info.triangles+=q.triangles;info.calls+=q.calls;info.props=q.props}
   if(freight34)freight34.draw(batch,ordered,ops35.renderer?.(batch,ordered))
   else if(supplyView)supplyView.render(ledger35,keyF,ops35.renderer?.(batch,ordered))
   if(hall||table){foods.begin(focal,projection);const q=(hall||table).draw(foods,ordered,batch.matrices,sim.clock,ROW);info.triangles+=q.triangles;info.calls+=q.calls;info.foods=q.props}
   globalThis.Audit36?.dressFloor?.(T,scene,sim,ground)
   globalThis.Audit36?.accessibility?.(T,scene,ordered,ground)
   globalThis.Audit36?.detail?.(T,scene,ordered,batch.matrices,sim.clock,ground,ROW)
   sim.outfit35?.paint(ordered,batch.matrices)
   here?.visit36?.paint({T,scene,batch,view,renderer,camera},ordered,sim.clock)
   globalThis.ANSArm41?.finish(batch,ordered)
   if(self9.chair9&&!control.hide){self9.chair9.update();info.calls+=self9.chair9.stats.calls;info.triangles+=self9.chair9.stats.triangles}
   if(F48?.on&&!cast38&&batch.capture48?.()){
     F48.goods(keyF,F48.yard?[scene,F48.yard]:[scene],props?.slots?[[props,props.slots,Math.min(props.slots.length/16,info.props||0),()=>props.show48(info.props),performance.now()]]:[])
     F48.done(floor);batch.show48();F48.place(F48.k)
   }
   if(!cast38&&globalThis.Lag47?.beat.on)held47=batch.keep47?.()?floor:null
   const prep=performance.now()-begin,auto=renderer.autoClear,reset=renderer.info.autoReset
   renderer.autoClear=false;renderer.info.autoReset=false
   renderer.render(scene,camera)
   const live36=globalThis.People6?.live
   if(live36?.dt36&&!globalThis.Audit38){globalThis.Audit36?.sidewalk?.(renderer,camera,live36.dt36);live36.dt36=0}
   renderer.autoClear=auto;renderer.info.autoReset=reset
   more={...info,prep,drawn:n,visible:here?.total||0}
   if(held47!==null)globalThis.Lag47?.did('무리')
 }
 function stats(){return {...more,floor,time:sim?.clock||0,guests:P.floors[keyF].upper?.staffOnly?0:count,staff:(sim?.roles||0)+(P.floors[keyF].upper?.staffOnly?count:0),meals:sim?.stats.done,sales:sim?.stats.sales,transfers:sim?.stats.transfer}}
 const api={store,ready,onFloor,advance,get roster(){return publicList},stats}
 const self9={api,paint,holds47,control,scene,shelves,touch,store,hall,detach36(){binding41++;loose?.();loose=null},get shelf(){return view},loaded:Promise.all([batch.loaded,family?globalThis.PETS6?.loaded:null,props?.loaded,foods?.loaded]),dispose(){disposed31=true
   // Remove only this floor's owners from the shared wardrobe and live motions.
   if(sim&&batch.shared37){
    const actors=new Set([...sim.roster,...sim.active]),list=batch.herd?.list||globalThis.PETS6?.list
    const owned=a=>a&&(actors.has(a)||a.f&&a.f===sim.frames[keyF])
    if(list)for(let i=list.length-1;i>=0;i--)if(owned(list[i].owner)||owned(list[i].on?.owner))list.splice(i,1)
    const playing=(batch?.play6||globalThis.PLAY6)?.live
    if(playing)for(const a of playing)if(owned(a))playing.delete(a)
   }
   if(sim?.home38&&globalThis.Home38?.live===sim.home38)globalThis.Home38.live=null;if(cell36&&sim){cell36.view=cell36.play=cell36.open=null;cell36.paused=true;if(store)store.view=null;globalThis.Life27?.save(keyF,sim);I36.park(keyF,{sim,store,touch,table,hall,cell:cell36,rr:sim.frames[keyF].rr33,clock:I36.side(hall,touch)})}globalThis.Audit36?.releaseAccess?.(scene);globalThis.Audit36?.dispose36?.(scene);sim?.frames[keyF]?.visit36?.dispose();sim?.outfit35?.close();freight34?.dispose();ops35?.dispose?.();supplyView?.dispose();release31?.();loose?.();sim?.ways?.view?.dispose();props?.dispose();foods?.dispose();batch.dispose?.()},resetLOD(){lod.clear()},get sim(){return sim},batch}
 return self9
}

// 게임(a26)에 끼우는 곳. ?people=1 일 때만 이 묶음을 받는다(&n=손님 수, 기본 320).
// packs/people.js 의 빈 Life20 자리에 들어가고, 주차장 차가 쓰는 adapter·garage 는 그대로 둔다.
;(function(G,T){
 // 주차장처럼 움직임을 밖에서 계산하는 곳이 몸 그림만 빌려 쓰는 문(packs/cars26.js)
 G.People6Kit={rows31,nav38:buildNav,dress,actor46,updateMotion,shift6,staffBatch,personBatch,createProps6,carry6,rng32,reachKit,setup(linear,ground){LINEAR6=linear;GROUND6=ground}}
 const life=G.Life20,flags=new URLSearchParams(location.search)
 if(!life||life.engine6||flags.get('people')!=='1')return
 const rooms=new Map(),CAP=CAP6
 let live=null,off=false,food=null
 function fail(e){off=true;clear();console.warn('[사람] 껐습니다:',e&&e.stack||e)}// 사람만 꺼지고 백화점은 그대로
 // 게임의 진짜 승강기 칸: 이 층에서 문이 얼마나 열렸나 · 부르기
 function cars(key){
  if(G.Day33?.lift35)return G.Day33.lift35.adapter(key)
  const all=G.lifts18?.survey?.(key),at=all?all.heights[all.index]:0
  const car=id=>G.B5?.lifts18?.cars?.[id]
  return {open:id=>car(id)?.bays?.[at]?.open||0,call:id=>{const c=car(id);if(c?.call&&!(c.bays?.[at]?.open>0))c.call(at)}}
 }
 // 층을 떠나면 사람 것을 모두 버림(사람 없는 층·거리로 나갈 때도)
 function clear(){live=food=null;for(const [k,old] of rooms){rooms.delete(k);try{globalThis.Audit37?.park(k,old)}finally{try{old.dispose()}catch(e){console.warn('[사람] 치우기',e)}}}}
 // 가족 일곱(&family=1): 가족 몸을 보통 몸 뒤에 한 번만 이어 붙임(앞 자료 길이를 3바이트 단위로 맞춰 자리 번호를 옮김)
 function family(){
  const D=G.STAFF6_DATA,F=G.STAFF6_FAMILY;if(flags.get('family')==='0'||!D||!(F||D.family))return false;if(D.family)return true
  const cut=D.bin.endsWith('==')?2:D.bin.endsWith('=')?1:0,at=D.bin.length/4*3
  if(cut)D.bin=D.bin.slice(0,-4)+btoa(atob(D.bin.slice(-4))+'\0'.repeat(cut))
  D.bin+=F.bin;for(const k in F.models){for(const l of F.models[k].lods)for(const b in l.b)l.b[b][0]+=at;D.models[k]=F.models[k]}
  D.family=true;G.STAFF6_FAMILY=null;return true
 }
 const eats=q=>!!q?.F.counters.some(c=>c.food&&!c.takeout)
 const late41=key=>/^(8|9|10)F$/.test(key)&&flags.get('touch')!=='0'
 function open(key){
  const plan=G.PEOPLE_FLOOR?.[key];if(!plan)return null
  // 자리표는 베껴서 씀: 엔진이 자리마다 임자(owner)를 적어 두어, 원본에 적으면 층을 떠나도 앞 층 사람 전부가 붙잡혀 있고 다시 왔을 때 그 자리가 찬 것으로 보임
  const q=structuredClone(plan);G.Audit36?.entry(key,q);G.Life27?.crowd(key,q)
  let e=null
  const staff=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length+(q.F.hosts?.length||0)+(q.F.patrol?.length||0)
  const kin=!q.F.closed36&&!q.F.upper?.staffOnly&&key!=='B2'&&family()
  const want=Math.round(Number(flags.get('n'))||q.guests||320),guests=q.F.closed36?0:Math.max(1,Math.min(CAP-staff-(kin?6:0),want))
  const M=G.STAFF6_DATA?.models||{},sex=Object.keys(M).filter(k=>M[k].sex&&!M[k].kid),folk=sex.length?sex.map(k=>[k,M[k].sex]):[['brand','F'],['desk','F'],['office','M']]
  G.Upper26?.select(q.F.upper)
  e=createEngine(T,{[key]:q.D},{...q.P,floors:{[key]:q.F}},guests,{family:kin,seed:Number(flags.get('seed'))||undefined/* 시험용: 다른 시작값으로 열기 */,kids:flags.get('kids')==='1',cap:CAP,ground:q.ground,linear:key!=='B1'&&key!=='B2',floorName:key,touchData:flags.get('touch')==='0'?null:late41(key)?{floor:key,ground:q.ground,spots:[],late41:true}:G.PEOPLE_TOUCH?.[key]||null,props:G.PROPS6_DATA?createProps6(T,G.PROPS6_DATA):null,foods:(key==='B1'||eats(q))&&G.FOODS6_DATA&&flags.get('food')!=='0'?createFoods6(T,G.FOODS6_DATA,{linear:key!=='B1'}):null,lift:cars(key),bodies:folk.map(v=>v[1]),makeBatch:G.PEOPLE_BATCH||(G.STAFF6_DATA&&flags.get('body')!=='old'?(T,cap)=>G.Shared37.lease(T,{near:nearBody,max:cap,retail:!!q.F.retail,budget:G.ANS_HIGH35?Infinity:15e4,tex:512,pick:a=>a.role==='guest'?folk[a.face6]?.[0]:crew(a)},key,staffBatch):personBatch)})
  if(!G.Identity36?.current){
   const W=G.ANS_WARDROBE
   if(G.ANS_HIGH35)W?.bind(e,key)
   else if(W?.plan)e.loaded=Promise.all([e.loaded,e.api.ready.then(()=>{
    if(!e.sim)return
    const roster=e.sim.roster,plans=W.plan(roster.map(a=>W.actor(a,key)))
    // 기본 화면도 옷장의 고유 인물에 배정된 상·하의 색을 쓴다. 제복·가족은 보존.
    for(let i=0;i<roster.length;i++){
     const a=roster[i],p=plans[i]
     if(a.role!=='guest'||a.fam6||p.직원||p.아이||p.아기)continue
     const top=(p.상태!=='팔걸이'&&p.겉옷)||p.윗옷
     if(!Number.isInteger(top?.색)||!Number.isInteger(p.아래?.색))continue
     const rgb=c=>[c>>16&255,c>>8&255,c&255].map(v=>(v/255)**2.2)
     a.ink38=[...rgb(top.색),...rgb(p.아래.색)]
    }
   })])
  }
  G.Outfit35?.install(e,key)
  if(G.Identity36?.current)G.ANS_Crowd34?.bind(e)
  /* identity36 */ if(G.Identity36?.current)e.control.budget=Infinity
  e.key=key;Promise.all([e.api.ready,e.loaded]).then(()=>{e.on=true},fail)
  rooms.set(key,e);return e
 }
 // 가까이서 볼 때 그 사람의 큰 몸만 받음. 몸 부품은 쓰고 나서 자료를 지우고 묶음은 한 번만 실행되므로, 층을 옮겨 다시 쓸 것을 여기 남겨 둠
 const big=new Map()
 async function nearBody(id){
  const S=G.STAFF6_NEAR||(G.STAFF6_NEAR={});if(!big.has(id)){await Loader18.load('people-near-'+id);S[id]??=G.Day33?.near34?.[id];if(!S[id])throw Error('빈 자료 '+id);big.set(id,S[id])}
  S[id]=big.get(id)
 }
 // 직원 몸은 하는 일로 고름: 조리 · 홀 · 계산/안내. 옆자리 직원끼리는 다른 얼굴이 되게 차례로 돌림
 function crew(a){
  const has=G.STAFF6_DATA?.models||{},L=(a.role==='employee'?['office','desk','brand','tech']:a.assistant?['brand','desk','office']:a.role==='chef'?['cook']:a.station?.patrol?['brand','desk','office']/* 옷 매장을 도는 안내 직원 */:a.role==='server'||a.role==='cash'&&a.station?.food?['cinema']:a.role==='cash'&&/마당|델리|오늘찬|밀결|보드레|CRÉMOLLE|물비늘|HARUBON/.test(a.station?.title||'')?['cinema','cook']/* 먹을 것을 파는 곳은 앞치마 */:a.role==='beauty'?['brand','desk']:a.role==='patrol'?[a.kind6==='보안'?'security':['배송','시설','입고'].includes(a.kind6)?'tech':'clean']:a.role==='host'?(a.kind6==='serve'?['cook','cinema']:a.kind6==='taste'?['cinema','cook']:['brand','desk']):a.f?.key==='B1'?['desk','brand','cinema','office']:['desk','brand','office']).filter(k=>has[k])
  return a.uniform38&&has[a.uniform38]?a.uniform38:L.length?L[a.id%L.length]:null
 }
 life.engine6=true
 // 앉아서 먹는 위층(7층·11층·14층·16층)만 음식 자료를 그때 받음(지하 1층은 층 묶음에 들어 있음)
 life.onFloor=key=>{clear();if(off||!key)return;const go=()=>{try{live=open(key)}catch(e){fail(e)}}
  if(key==='B1'||G.FOODS6_DATA||flags.get('food')==='0'||!eats(G.PEOPLE_FLOOR?.[key]))return go()
  const t=food=Loader18.load('people-food').catch(e=>console.warn('[사람] 음식 자료',e)).then(()=>{if(food===t){food=null;go()}})}
 // 층 그림에 구워진 의자를 떼어 움직이게 함(chairs9.js). 푸드홀 의자는 foodhall.js 가 이미 따로 그림
 function chairs9(){const e=live;e.chair9=0;if(flags.get('chair9')==='0'||!e.sim?.seats9)return;const at=e.key==='B1'?G.Unit21?.scene:G.B5.C?.scene;if(!at){e.chair9=undefined;return}let root=at;while(root.parent)root=root.parent
  const V=e.chair9=chairView9(T,root,e.sim.frames[e.key],e.sim.seats9,{ground:G.PEOPLE_FLOOR[e.key].ground,scene:e.scene,redraw:()=>(G.B5?.inner46||G.B5?.resize)?.(),skip:e.hall?.chairs});if(V){const out=e.dispose;e.dispose=()=>{try{V.dispose()}catch(x){console.warn('[사람] 의자 되돌리기',x)}out()}}}
 life.advance=dt=>{if(G.Audit38?.advance(dt,live))return;if(!live?.on||!(dt>0))return;try{if(live.chair9===undefined&&G.B5?.level===live.key&&G.B5.resize)chairs9();G.Audit36?.clock(dt);live.dt36=(live.dt36||0)+dt;if(!live.wired&&G.B5?.level===live.key&&G.B5.resize){const upper=late41(live.key)||G.PEOPLE_FLOOR[live.key].F.retail,shop=upper&&G.B5.C?.['unit'+parseInt(live.key)]
    const u=upper?(shop?.root&&{scene:shop.root,upper:shop}):live.key==='B1'?G.Unit21:G.B5.C?.unit21;if(u?.scene){live.wired=true;live.shelves(u,()=>(G.B5?.inner46||G.B5?.resize)?.());if(live.hall){const M=G.Moved26||(G.Moved26={ids:new Set(),rev:0}),ids=G.FOODS6_DATA.items.chair.ids,out=live.dispose;for(const i of ids)M.ids.add(i);M.rev++;G.B5.resize();live.dispose=()=>{for(const i of ids)M.ids.delete(i);M.rev++;out()}}}}const L47=G.Lag47;const F48=G.Flow48;if(F48){if(dt>.12)F48.quick=0;else F48.quick++}const part48=F48?.on?F48.sim(live,dt):'all';if(part48!=='all'){if(!part48)return}else if(L47?.skip('셈')){live.owe47=(live.owe47||0)+dt;return}else{L47?.did('셈');live.api.advance(dt+(live.owe47||0)+(G.Flow48?.owe||0));live.owe47=0;if(G.Flow48)G.Flow48.owe=0}const t=live.api.stats().time;if(!(t-live.occ26<.25)){live.occ26=t;G.Occupied26?.tick(G.B5?.C)}}catch(e){fail(e)}}
 life.paint=(key,renderer,camera)=>{if(!live?.on||live.key!==key)return;try{live.paint(renderer,camera)}catch(e){fail(e)}}
 // 층에 들어갈 때 몸 그림까지 받은 뒤 보여 줌
 life.settle=()=>live||food?Promise.race([Promise.resolve(food).then(()=>live&&Promise.all([live.api.ready,live.loaded])).catch(()=>0),new Promise(r=>setTimeout(r,4000))]):null
 life.outside=()=>{clear()}// 거리에서는 안 그리고 안 셈
 const rest=life.stats
 life.stats=()=>live?.on?{...rest(),...live.api.stats()}:rest()
 Object.defineProperty(life,'roster',{get:()=>live?.on?live.api.roster:[]})
 G.People6Kit.nearBody=nearBody;G.People6Kit.family37=family
 G.People6={get live(){return live},get off(){return off}}
})(globalThis,THREE)

})();
