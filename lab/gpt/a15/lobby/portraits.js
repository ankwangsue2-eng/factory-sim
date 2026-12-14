// A set of local portrait poses. Body, head, wrists and props have separate frames.
// Garment sections are lofted around the skeleton, including the seated poses.
function westPeople(A,cart){
 const {PI,cos,sin,hypot}=Math,tau=PI*2,brass=0xd3b477,cream=0xe6d8bd,ink=0x24212a,sole=0x292531
 const plus=(a,b)=>a.map((x,i)=>x+b[i]),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 const dark=(c,m=.75)=>((Math.floor((c>>16)*m)<<16)+(Math.floor((c>>8&255)*m)<<8)+Math.floor((c&255)*m))
 const report={people:[],links:[],props:[]}
 // Swept fabric has continuous sleeve and trouser contours at the joints.
 function sweep(g,rows,color,n=7){
  let U=new T.Vector3(1,0,0)
  const sections=rows.map(([x,y,z,w,h=w],i)=>{
   const axis=new T.Vector3(...rows[Math.min(i+1,rows.length-1)]).sub(new T.Vector3(...rows[Math.max(i-1,0)])).normalize()
   const V=axis.clone().cross(U).normalize()
   U=V.clone().cross(axis).normalize()
   return Array.from({length:n},(_,j)=>{
    let u=cos(tau*j/n)*w,v=sin(tau*j/n)*h
    return [x+U.x*u+V.x*v,y+U.y*u+V.y*v,z+U.z*u+V.z*v]
   })
  })
  g.strip(sections,color,true)
 }
 function face(g,o){
  const {hair:C,skin:S,style,hat,child}=o
  const high=dark(C,1.35),bronze=0x925142
  // Chin, cheekbones and temples. The gaze follows the head pivot.
  g.loft([[-.119,.044,.049,.037],[-.086,.079,.077,.022],[-.027,.098,.098,.007],
   [.041,.102,.105,0],[.084,.077,.09,-.008],[.106,.042,.05,-.013]],S,10)
  for(const i of [-1,1]){
   g.oval(.094*i,-.018,-.004,.016,.031,.022,S,5,3)
   if(o.earrings)g.oval(.10*i,-.05,.007,.011,.014,.011,brass,4,3)
   g.oval(.036*i,-.016,.099,.0095,.0065,.0065,0x2e2021,5,3,i*.25)
   g.rod([i*.017,-.001,.105],[i*.058,-.002,.086],.004,C,4,.002)
   if(o.glasses){
    for(let j=0;j<6;j++){
     const Q=k=>[i*(.04+.031*cos(k*PI/3)),-.018+.023*sin(k*PI/3),.11-.009*cos(k*PI/3)]
     g.rod(Q(j),Q(j+1),.0027,ink,3)
    }
    g.rod([i*.07,-.018,.101],[i*.101,.004,-.005],.0035,ink,3)
   }
  }
  if(o.glasses)g.rod([-.01,-.012,.118],[.01,-.012,.118],.003,ink,3)
  g.oval(0,-.04,.101,.014,.02,.019,S,5,3)
  g.rod([-.022,-.067,.102],[0,-.071,.105],.003,bronze,4,.005)
  g.rod([.022,-.067,.102],[0,-.071,.105],.003,bronze,4,.005)
  const long=['bob','waves'].includes(style)
  g.loft([[-.082,.075,.06,-.045],[-.015,.113,.09,-.031],[.045,.116,.122,-.015],
   [.097,.102,.111,-.006],[.129,.060,.068,-.003],[.135,.022,.026]],C,10)
  // Fringe breaks the outline at the forehead. Crown locks follow the side part.
  const full=style==='waves'?.028:0
  for(let s of [-1,1]){
   g.oval(s*.091,.006,.039,.017,.049,.044,C,6,3,s*.36)
   const M=g.local(.01*s,.061,.076,s*.28,1,-.02,s*.34)
   if(!hat)M.oval(s*.031,0,0,.069,s>0?.034:.041,.048,s===1?high:C,7,4)
   if(long){
    const d=style==='waves'?.289:.154
    sweep(g,[[s*.075,.064,-.04,.031,.064],[s*.092,.002,-.032,.036,.079],[s*.103,-.098,-.042,.031+full,.069],[s*.116,-d,-.058,.032,.057],[s*.10,-d-.024,-.061,.018,.029]],C,6)
   }
  }
  if(long)g.oval(0,style==='waves'?-.13:-.064,-.087,.121,style==='waves'?.207:.133,.085,C,8,4)
  if(style==='bun'){
   g.oval(0,.094,-.092,.06,.053,.057,0x956344,6,3)
   g.oval(.006,.126,-.111,.076,.068,.076,C,8,4)
   g.oval(.022,.146,-.092,.061,.046,.057,high,7,3)
   g.rod([-.081,.118,-.154],[.107,.137,-.06],.005,brass,4)
  }
  if(style==='pony'){
   g.oval(0,.034,-.122,.051,.046,.055,0x885548,6,3)
   sweep(g,[[0,.047,-.128,.047],[.008,.013,-.152,.060],[.021,-.087,-.161,.052],[.066,-.20,-.179,.034],[.066,-.224,-.165,.011]],C,7)
  }
  for(let s of [-1,1]){
   if(child)g.oval(.098*s,-.039,-.079,.05,.064,.058,C,6,4)
   if(!hat)g.rod([.022*s,.134,0],[.087*s,.091,-.062],.007,high,4,.004)
  }
  if(hat){
   g.loft([[.013,.122,.124,-.005],[.064,.13,.134,-.008],[.118,.112,.112,-.016],[.157,.076,.078,-.021],[.163,.031,.038,-.026]],hat,10)
   g.loft([[.013,.131,.134,-.004],[.046,.137,.142,-.004],[.063,.134,.138,-.004]],dark(hat,.88),10)
   if(child)g.oval(0,.183,-.026,.045,.045,.046,cream,7,4)
  }
 }

 function guest(g,o){
  const before=g.count()
  const sit=!!o.seat,child=!!o.child,Y=sit?.621:.911
  const k=o.coat,inner=o.shirt||cream,p=o.pants,t=o.trim||dark(k,.82),R=o.scarf,S=o.skin
  const h=o.hip||0,b=o.build||1,lean=o.lean||0,shoulder=Y+.409
  const width=(o.wide?.225:.194)*b,base=sit?Y-.056:(o.long?.562:.79)
  const front=y=>h+lean*Math.max(0,(y-Y)/.52)
  const row=(y,u,v,w=0)=>[y,b*u,v,w+front(y)]
  for(let side of [-1,1]){
   const tilt=o.step||0
   const ankle=[side*(o.stance||.101),.088,sit?.484+side*.084:side*tilt],knee=[side*(sit?.131:.095),sit?.551:.484,sit?.402:tilt*side*.46+.023]
   const hip=[side*.094,Y,h]
   if(sit){
    ankle[0]+=.042+side*.019
    sweep(g,[[...hip,.094,.10],[...mix(hip,knee,.40),.096,.093],[...mix(hip,knee,.83),.085,.088],
     [...knee,.083,.081],[...mix(knee,ankle,.18),.075,.071],[...mix(knee,ankle,.74),.061,.064],
     [...mix(knee,ankle,.94),.065,.061]],p,7)
   }else{
    const c=o.long?.614:.17
    sweep(g,[[...mix(hip,knee,c),.079,.081],[...mix(hip,knee,.88),.076,.079],[...knee,.071,.074],
      [...mix(knee,ankle,.25),.071,.076],[...mix(knee,ankle,.81),.060,.062],[...mix(knee,ankle,.97),.062,.069]],p,7)
   }
   foot(g,side,ankle,0,o.boot,o.shoe,o.white?0xe3dcca:sole)
  }
  // A shaped coat with folded revers, a separate neck layer and a line of buttons.
  g.loft([[base,b*(o.long?.225:.201),o.long?.205:.159,h,0,.67],[base+.036,b*(o.long?.223:.199),o.long?.202:.159,h,0,.70],
   row(Y+.045,.19,.141),row(Y+.139,.167,.121),row(Y+.274,.186,.144),
   row(Y+.37,width,.124),row(Y+.414,width*.83,.093),row(Y+.461,.087,.076)],k,10)
  g.rod([0,Y+.406,front(Y+.406)],[0,Y+.56,front(Y+.56)+.002],.063,S,8,.052)
  const chest=(x,y,z)=>[x*b,Y+y,z+front(Y+y)]
  g.tri(chest(-.088,.432,.089),chest(0,.175,.145),chest(.088,.432,.089),inner)
  if(!child){
   for(let i of [-1,1]){
    g.quad(chest(.081*i,.458,.066),chest(.136*i,.356,.10),chest(.026*i,.156,.141),chest(.012*i,.214,.149),t)
    g.tri(chest(.144*i,.37,.096),chest(.082*i,.437,.083),chest(.022*i,.295,.148),o.lapel||k)
    if(!sit)g.rod(chest(.105*i,.032,.111),chest(.16*i,.076,.08),.008,t,4,.01)
   }
   if(!sit){
    g.rod(chest(.008,.172,.127),chest(.009,.045,.139),.005,t,4,.004)
    g.rod(chest(.009,.045,.139),[.01,base+.011,(o.long?.201:.158)+h],.004,t,4,.004)
    for(let j=0;j<(o.long?5:3);j++)g.oval(.027,Y+.119-j*.085,front(Y+.12-j*.085)+(o.long?[.122,.141,.154,.167,.18]:[.122,.141,.149])[j],.010,.010,.007,brass,4,3)
   }
  }else for(let j=0;j<3;j++){
   const y=Y-.02+.093*j
   g.loft([[y,.199,.142],[y+.04,.198,.15],[y+.1,.187,.136]],k,8)
  }
  if(R){
   g.loft([row(Y+.377,.137,.144,.01),row(Y+.407,.157,.156,.016),row(Y+.461,.145,.14,.014),row(Y+.494,.115,.116,.009)],R,10)
   const tail=g.local(-.073,Y+.413,front(Y+.413)+.125,0,1,-.192,.066)
   tail.box(0,-.114,0,.084,.234,.031,R)
   for(let j of [0,1])tail.box(0,-.208+j*.023,.001,.086,.009,.033,o.stripe||dark(R,.67))
  }
  if(o.purse)purse(g,o.purse,o.leather||0x6b3829)
  const head=g.local(0,Y+.594,front(Y+.594)+.024,o.look||0,child?1.31:1.025,o.down||0,o.roll||0)
  face(head,o)
  // Arms are authored at the point of contact with each object.
  for(let i=0;i<2;i++){
   const s=i?1:-1,should=[s*width*.858,shoulder-.017,front(shoulder)]
   const hand=o.hands[i],elbow=o.elbows[i]
   const wrist=mix(elbow,hand,.827),cuff=mix(elbow,hand,.74)
   sweep(g,[[should[0]*.86,should[1]+.017,should[2],.057,.054],
    [...mix(should,elbow,.198),.079,.082],[...mix(should,elbow,.814),.064,.065],
    [...elbow,.065,.067],[...mix(elbow,hand,.27),.061,.061],[...cuff,.057,.055]],k,7)
   g.rod(cuff,wrist,.057,t,7,.052,true)
   g.rod(wrist,hand,.033,S,6,.035)
   g.oval(...hand,.04,.052,.042,S,6,4)
   g.oval(hand[0]-s*.027,hand[1]+.01,hand[2]+.022,.017,.032,.02,S,4,3)
  }
  if(o.phone){
   const a=mix(...o.hands,.5),q=g.local(...a,0,1,-.77)
   q.box(0,.025,0,.085,.16,.013,ink)
   q.glow(0,.024,-.008,.074,.142,.004,0xb5cfce)
   q.box(.024,.082,.008,.022,.021,.006,brass)
  }
  if(o.book){
   const a=mix(...o.hands,.5)
   for(const i of [-1,1]){
    const book=g.local(a[0],a[1]+.018,a[2],0,1,-.46,-.19*i)
    book.box(.093*i,0,0,.183,.018,.224,0x603531)
    book.box(.093*i,.012,0,.176,.012,.214,0xf1e1c7)
    book.box(.104*i,.019,-.035,.103,.001,.083,i===1?0xb18d68:0x92796c)
   }
  }
  if(o.bag)bag(g,o.hands[o.bag.side],o.bag.col,o.bag.a,o.bag.w,o.bag.h,o.bag.d)
  if(o.extra)o.extra(g)
  g.blob(0,sit?.36:.014,.424,.445,.29,0,.009)
  report.people.push({role:o.role,origin:g.map([0,0,0]),hands:o.hands.map(g.map),triangles:g.count()-before})
  return o.hands.map(g.map)
 }
 function foot(g,side,heel,Y,boot,shoe,soleColor){
  const f=g.local(heel[0],Y,heel[2],side*.11)
  f.loft([[.002,.066,.142,.054,0,.67],[.028,.069,.145,.054,0,.71]],soleColor,8)
  f.loft([[.025,.068,.142,.054,0,.71],[.069,.064,.138,.052,0,.72],[.106,.068,.099,.012],[boot?.226:.136,boot?.081:.066,boot?.099:.079,.001]],shoe,8)
  if(boot)f.loft([[.202,.081,.10],[.222,.084,.103]],dark(shoe,.85),8)
  else for(const z of [.077,.1])f.rod([-.042,.099,z],[.042,.099,z],.005,soleColor,4)
  f.blob(0,.057,.133,.261,.82,0,.01-Y)
 }
 function bag(g,hand,c,yaw=0,width=.332,h=.275,depth=.146,handle=.137,lateral=0){
  const q=g.local(...hand,yaw)
  const hook=[-lateral*cos(yaw),0,-lateral*sin(yaw)]
  const a=width*.5,b=depth*.5
  let top=-handle
  const side=dark(c,.77),cord=c===cream?0x6c4d3a:0xd2b481
  for(const i of [-1,1]){
   const z=i*b
   q.quad([-i*a,top-h,z],[i*a,top-h,z],[i*a*.99,top,z*.88],[-i*a*.99,top,z*.88],c)
   q.box(0,top-.025,z*.906,width,.007,.004,cord)
   q.quad([a*i,top-h,i*b],[a*i,top-h,-i*b],[a*.99*i,top,-i*.88*b],[a*.99*i,top,i*.88*b],side)
   for(const s of [-1,1]){
    const arch=[a*.247*s+.72*hook[0],-.032,z*.19+.72*hook[2]]
    q.rod([a*.48*s,top-.012,z*.916],arch,.007,cord,4)
    q.rod(arch,[hook[0],0,z*.13+hook[2]],.007,cord,4)
   }
  }
  q.box(0,top-h+.004,0,width,.011,depth,side)
  q.box(0,top-.042,0,width*.974,.015,depth*.8,side)
  for(let i of [-1,1])q.tri([0,top-.05,.68*b*i],[i*a*.87,top+.046,.2*b],[i*a*.82,top-.04,-i*b*.78],0xf5ebda)
  report.props.push({type:'paper-bag',grip:q.map(hook)})
 }
 function wrapped(q,c,r,w=.353){
  q.box(0,.091,0,w,.182,.246,c)
  q.box(0,.18,0,w+.009,.05,.26,0xf3e7d0)
  q.box(0,.105,0,.029,.214,.265,r);q.box(0,.106,0,w+.015,.212,.031,r)
  for(let i of [-1,1]){
   let p=[0,.215,0],m=[.046*i,.26,-.031*i],n=[.062*i,.237,-.041*i]
   q.rod(p,m,.009,r,5,.013);q.rod(m,n,.013,r,5);q.rod(n,p,.013,r,5,.006)
  }
  q.blob(0,0,w*.88,.22,.59,0,.003)
 }
 function purse(g,side,k){
  let q=g.local(side*.209,.838,-.018,PI*.5)
  q.loft([[-.116,.147,.055,0,0,.24],[-.087,.152,.059,0,0,.24],[.079,.146,.049,0,0,.23],[.109,.119,.026]],k,8)
  q.box(0,.041,side*.052,.238,.095,.014,dark(k,.91))
  q.box(0,0,side*.062,.049,.029,.012,brass)
  for(let b of [-1,1]){
   const p=[side*.218,.924,b*.126-.016],q=[side*.16,1.187,b*.107],r=[side*.156,1.372,b*.04]
   g.rod(p,q,.012,k,5);g.rod(q,r,.011,k,5)
   g.rod(r,[side*.154,1.375,0],.011,k,4)
  }
 }
 // One continuous hand-over-hand contact, even when the child is rescaled.
 const link=(name,a,b)=>report.links.push({name,gapM:hypot(...a.map((v,k)=>v-b[k]))})
 const pair=A.local(271.05,.011,-32.73,1.03)
 const mother=pair.local(0,0,0)
 const mom=guest(mother,{role:'parent',style:'bun',hair:0x38231c,skin:0xe5ad84,earrings:true,
   coat:0x283d55,trim:0x455267,pants:0x403944,lapel:0x324963,shoe:0x5e372b,scarf:0xb34f3d,stripe:0xe5b479,
   long:true,boot:true,step:.119,look:.56,down:.29,roll:-.074,purse:-1,
   hands:[[-.347,.75,.112],[.436,.788,.12]],elbows:[[-.274,1.05,.012],[.292,1.059,.051]],
   bag:{side:0,col:0x97412e,a:1.53,w:.37,h:.316,d:.114},
   extra:q=>bag(q,[-.466,.75,.112],cream,1.53,.28,.237,.105,.156,-.119)})
 link('red-bag',mom[0],report.props[0].grip)
 link('cream-bag',mom[0],report.props[1].grip)
 const scale=.617,small=pair.local(.718,0,.096,0,scale)
 const kid=guest(small,{role:'child',style:'short',child:true,hair:0x452822,skin:0xf0bc90,
   coat:0xd59334,trim:0x935220,pants:0x3e5056,hat:0xad3928,scarf:cream,shoe:0x9d442f,white:true,
   step:-.175,look:-.53,down:-.28,build:1.09,
   hands:[[(.436-.718)/scale,.788/scale,(.12-.096)/scale],[.305,.787,.023]],
   elbows:[[-.305,1.135,-.021],[.254,1.04,-.048]],extra:q=>{
    q.oval(0,1.129,-.165,.202,.211,.123,0x4c766b,8,4)
    q.oval(0,1.107,-.249,.14,.098,.062,0x355244,7,4)
    q.box(0,1.12,-.307,.076,.028,.008,brass)
   }})
 link('family',mom[1],kid[0])
 const push=cart.local(0,0,-.977)
 const hands=guest(push,{role:'stroller',style:'pony',hair:0x3d2b25,skin:0xe2ad88,
   coat:0x964e39,pants:0x2e3444,scarf:0xf1e4ce,long:true,boot:true,shoe:0x5e372b,
   look:.16,down:.239,lean:.056,step:-.115,earrings:true,purse:-1,leather:0x472825,
   hands:[[-.176,1.018,.413],[.176,1.018,.413]],elbows:[[-.249,1.071,.166],[.249,1.071,.166]]})
 for(let i=0;i<2;i++)link('pram-'+i,hands[i],cart.map([i?.176:-.176,1.018,-.564]))
 const ticket=A.local(268.932,.011,-34.43,-PI/2)
 guest(ticket,{role:'parking-payment',style:'bob',hair:0x40291f,skin:0xe6af8a,coat:0x41655b,pants:0x402e33,
   long:true,shoe:0x54332a,scarf:0xb7906e,step:.05,lean:.066,look:-.106,down:.21,earrings:true,purse:1,
   hands:[[-.084,1.352,.494],[.286,.785,.07]],elbows:[[-.24,1.111,.25],[.257,1.05,-.002]],
   extra:q=>q.rod([-.089,1.357,.509],[-.079,1.377,.530],.014,0xe6af8a,5,.011,true)})
 guest(A.local(268.343,.011,-39.256,PI*.5),{role:'reader',style:'short',hair:0x797167,skin:0xcb9269,coat:0x344054,pants:0x8d7962,
   seat:true,wide:true,glasses:true,shoe:0x58362b,shirt:0xbdb8b0,scarf:0x8b4a35,lean:.089,down:.568,look:-.113,
   hands:[[-.165,.871,.381],[.164,.871,.381]],elbows:[[-.237,.781,.182],[.248,.784,.164]],book:true})
 const left=A.local(268.336,.011,-38.60,1.32)
 left.box(0,.568,0,.318,.105,.236,0x51312d)
 left.box(0,.61,0,.324,.042,.24,0x774332)
 left.box(0,.57,.121,.06,.034,.018,brass)
 left.blob(0,0,.29,.216,.75,0,.513)
 guest(A.local(271.969,.011,-37.395,1.377),{role:'messages',style:'bun',hair:0x542d20,skin:0xebb593,coat:0xf0dfc8,pants:0x314457,
   seat:true,earrings:true,white:true,shoe:0xeee2ca,scarf:0x8b3039,lean:.056,down:.55,look:-.16,roll:.05,
   hands:[[-.057,.989,.382],[.057,.971,.382]],elbows:[[-.205,.796,.153],[.201,.801,.152]],phone:true})
 const boxes=A.local(271.95,.011,-37.94,1.56)
 wrapped(boxes.local(0,.514,0),0xbd9165,0x8e452c,.38)
 wrapped(boxes.local(-.028,.721,.012,-.16,.76),0xa59375,0x9a7343,.37)
 const red=A.local(271.93,.011,-36.868,1.4)
 bag(red,[0,.963,0],0x7c293f,.016,.338,.311,.184,.133)
 red.blob(0,0,.293,.181,.8,0,.517)
 // Returning shopper and her companion at the end of the circulation aisle.
 guest(A.local(275.343,.011,-40.012,1.664),{role:'purchases',style:'waves',hair:0x35231c,skin:0xd89b72,
   coat:0xb57c50,trim:0x8c5531,pants:0x302f3e,shoe:0x463025,scarf:0xf4e5c9,boot:true,long:true,step:.105,
   hands:[[-.286,.774,.034],[.261,1.165,.27]],elbows:[[-.253,1.035,-.026],[.232,1.002,.075]],
   look:.56,roll:.049,bag:{side:0,col:0x512638,a:1.43,w:.396,h:.298,d:.185},
   extra:q=>{
    const cup=q.local(.264,1.158,.27)
    cup.rod([0,-.078,0],[0,.065,0],.039,0xf0dfc4,9,.052,true)
    cup.rod([0,.056,0],[0,.078,0],.055,0x46332c,9,.054,true)
   }})
 // The other A10 walkers retain their rig, animation clock and door response.
 // Each segment is local to the west room. Start offsets distribute both directions.
 const lanes=[
   [270.151,-41.82,7.67,0,4.445,0],[269.544,-35.4,5.42,PI,.46,1],
   [272.974,-43.14,4.48,0,1.067,6],[274.93,-31.46,2.08,PI,2.482,3],
   [270.759,-40.21,6.04,0,3.492,4],[273.783,-43.14,4.48,0,.523,5],null,[274.086,-31.46,2.08,PI,1.924,7]
 ]
 report.lanes=lanes
 const follow=westClothes(bag,report)
 return {report,move(i,q,t,walk,poses){
  let lane=lanes[i]
  if(!lane)return
  const [x,z,len,r,offset,id]=lane,at=walker({x,z,len,r,offset},t)
  poses[i]=at;follow(walk,id,at)
 }}
}
