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
