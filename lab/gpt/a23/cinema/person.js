/*
  Reusable visitors in metres. Y up, facing +Z, origin between both feet.
  makePerson(THREE, {id:1..10, shadow:true, castShadow:true, scale:1})
    .setPose({distance, speed, time, look, seated, hold, hand:[x,y,z]})
  Distance drives the gait and wheel rotation. Time is seconds. All animation
  runs on the caller's clock. No dependencies on the floor, scene or renderer.
  Change colours via options.coat/skin/hair/trousers/scarf/shoes (sRGB).
*/
function makePerson(THREE,options={}){
 const T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,{cos,sin,sqrt,min,max,hypot,atan2}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const id=1+(((Math.floor(+options.id||1)-1)%10)+10)%10
 const group=new T.Group()
 group.name='visitor.'+id
 const cast=[
 // scale, coat, trousers, scarf, hair, complexion, shoes, cut, hat, style
 [1.018,0x293d54,0x4b4249,0xb64934,0x392520,0xe5ae87,0x633935,'bun',0,'swing'],
 [.634,0xe8a238,0x385166,0xf1e2c6,0x402720,0xf0b891,0xb34d33,'tails',0xb63522,'puff'],
 [1.005,0xb9694e,0x303743,0xf1e6d2,0x3d2b25,0xd8a17e,0x5d3623,'pony',0,'belt'],
 [1.061,0x604633,0x34465d,0xdacfbc,0x241c1c,0xd89d74,0xe6ddcd,'wavy',0,'flight'],
 [.992,0x8e3545,0x423c46,0xf2e2c5,0x432721,0xedb792,0x453331,'waves',0,'swing'],
 [1.034,0xb09a7b,0x39404e,0x66322e,0x8d8077,0xc98c68,0x573525,'salt',0,'mac'],
 [1.009,0x39534d,0x513f38,0xe2cca8,0x482e24,0xf0ba93,0xf3e7cb,'bob',0,'varsity'],
 [.969,0xc5ae93,0x424759,0x53736a,0x291e1a,0xb77e59,0x9a4c39,'crop',0,'puff'],
 [1.067,0x344761,0x5e5143,0x944030,0x35231f,0xd99a70,0xf3ecd8,'crop',0x445b76,'varsity'],
 [.997,0xd0ab82,0x493d47,0x704053,0x4c3026,0xe7b188,0x48322a,'bob',0x782f3e,'belt']
 ][id-1]
 const child=id===2,push=id===3,masc=[4,6,8,9].includes(id)
 const [h,k,p,s,c,f,l,style,hat,cut]=cast,scale=h*(options.scale||1)
 const coat=options.coat??k,hair=options.hair??c,skin=options.skin??f,pants=options.trousers??p,scarf=options.scarf??s,shoe=options.shoes??l
 const bronze=0xcba563,metal=0x96836a,pearl=0xf3e8d6,ink=0x26252d,sole=0x29242a
 const winter=['belt','swing','mac'].includes(cut),pack=id===8||id===9||child
 const wide=masc?.217:child?.207:.19,boot=winter&&id!==6
 const {dark,light}=(()=>{const tone=(k,t)=>[16,8,0].reduce((q,i)=>q+(min(255,Math.round((k>>i&255)*t))<<i),0)
 return {dark:(k,t=.755)=>tone(k,t),light:(k,t=1.24)=>tone(k,t)}})()
 const trim=dark(coat,.785),cloth=light(coat,1.15)
 const bones=[],part={},points=[],colours=[],faces=[],joints=[],weights=[],palette=new Map()
 let joint=0
 function bone(name){
  const b=new T.Bone();b.name=name;part[name]=b;bones.push(b);return bones.length-1
 }
 function section(name){joint=bone(name);return joint}
 const color=k=>{
  if(!palette.has(k)){
   const c=new T.Color(k);c.lerp(c.clone().convertSRGBToLinear(),.967).multiplyScalar(1.16)
   palette.set(k,c.toArray())
  }
  return palette.get(k)
 }
 const vector=a=>new V(a[0],a[1],a[2])
 function frame(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,size=1,mat=null){
  const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
  M.scale(new V(size,size,size));M.setPosition(x,y,z);if(mat)M.premultiply(mat)
  const m=M.elements
  const local=(a,b,c,d,e,f,g)=>frame(a,b,c,d,e,f,g,M)
  function vertex(P,k,j=joint){
   const a=P[0],b=P[1],c=P[2],n=points.length/3
   points.push(a*m[0]+b*m[4]+c*m[8]+m[12],a*m[1]+b*m[5]+c*m[9]+m[13],a*m[2]+b*m[6]+c*m[10]+m[14])
   // The four lower corners drape independently over the moving knees.
   if(winter&&j===hem)j=hem+(points[n*3]>0?2:0)+(points[n*3+2]>0?1:0)
   colours.push(...color(k));joints.push(j,0,0,0);weights.push(1,0,0,0);return n
  }
  function tri(a,b,c,k){faces.push(vertex(a,k),vertex(b,k),vertex(c,k))}
  function quad(a,b,c,d,k){const i=vertex(a,k),j=vertex(b,k),l=vertex(c,k),t=vertex(d,k);faces.push(i,j,l,i,l,t)}
  function connect(rings,caps=true){
   const n=rings[0].length,A=rings[0],B=rings[rings.length-1]
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const h=(i+1)%n,a=rings[j-1],b=rings[j]
    faces.push(a[i],a[h],b[h],a[i],b[h],b[i])
   }
   if(caps)for(let i=1;i<n-1;i++)faces.push(A[0],A[i+1],A[i],B[0],B[i],B[i+1])
  }
  // Section rows are [local elevation, half width, depth, front, lateral,
  // superellipse exponent, optional bone, optional colour].
  function loft(rows,k,n=9,caps=true){
   connect(rows.map(([y,w,d,z=0,x=0,r=1,b=joint,col=k])=>Array.from({length:n},(_,i)=>{
    const a=tau*(i+.5)/n,warp=v=>Math.sign(v)*Math.pow(Math.abs(v),r)
    return vertex([x+w*warp(sin(a)),y,z+d*warp(cos(a))],col,b)
   })),caps)
  }
  function oval(x,y,z,w,h,d,k,n=8,slices=4){
   const a=vertex([x,y-h,z],k),b=vertex([x,y+h,z],k),rings=[]
   for(let j=1;j<slices;j++){
    const c=cos(pi*j/slices),s=sin(pi*j/slices)
    rings.push(Array.from({length:n},(_,i)=>vertex([x+w*s*sin(tau*i/n),y-h*c,z+d*s*cos(tau*i/n)],k)))
   }
   connect(rings,false)
   for(let i=0;i<n;i++){
    const t=(i+1)%n,A=rings[0],B=rings[rings.length-1]
    faces.push(a,A[t],A[i],B[i],B[t],b)
   }
  }
  function rod(a,b,r,k,n=5,R=r,caps=false){
   const A=vector(a),B=vector(b),ax=B.clone().sub(A).normalize()
   const u=Math.abs(ax.x)<.95?new V(1,0,0):new V(0,0,1)
   const v=u.clone().cross(ax).normalize();u.copy(ax).cross(v)
   connect([A,B].map((p,j)=>Array.from({length:n},(_,i)=>vertex(p.clone().addScaledVector(u,sin(tau*i/n)*(j?R:r)).addScaledVector(v,cos(tau*i/n)*(j?R:r)).toArray(),k))),caps)
  }
  function box(x,y,z,w,h,d,k){
   const A=[]
   for(const j of [-1,1])for(const [i,u] of [[-1,1],[1,1],[1,-1],[-1,-1]])A.push([x+i*w/2,y+j*h/2,z+u*d/2])
   for(const [a,b,c,d] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]])quad(A[a],A[b],A[c],A[d],k)
  }
  return {local,loft,oval,rod,tri,quad,box,blob:()=>{}}
 }
 const B=frame(),{loft,oval,rod,box,tri,quad,local}=B
 const centre=section('coat'),hem=bone('hem')
 if(winter)for(const name of ['front-left','back-right','front-right'])bone(name)
 const neck=bone('head')
 const length=winter?(cut==='mac'?.28:.251):cut==='puff'?.085:.078
 const hw=wide+.025,hd=winter?.183:.163
 loft([[-.006,hw,hd,0,0,.73,hem,trim],[.002,hw+.002,hd+.002,0,0,.73,hem],[.019,hw,hd,0,0,.75,hem],
  [-.013,wide+.011,.151,0,0,.76],[.109,wide-.018,.127],[.215,wide-.016,.137,.007],
  [.317,wide-.014,.141,.007],[.388,wide,.132,.005],[.418,wide-.027,.104,.005],[.452,.088,.082]],coat,12)
 rod([0,.403,0],[0,.547,.026],.061,dark(skin,.89),10,.057,true)
 // A shaped collar. The fronts are separate from the inner layer.
 if(cut==='puff'){
  for(let i=0;i<4;i++){
   const y=-.064+.105*i,w=wide+(i===0?.011:0),d=.167-(i>0?.018:0)
   loft([[y,w-.014,d-.01],[y+.026,w+.009,d+.003],[y+.076,w+.007,d],[y+.102,w-.009,d-.011]],coat,10)
  }
  rod([0,-.06,.175],[0,.336,.151],.007,trim,5)
  box(0,.314,.165,.017,.046,.009,bronze)
 }else if(winter){
  tri([-.089,.423,.083],[.005,.177,.154],[.096,.418,.083],pearl)
  for(let i of [-1,1]){
   quad([i*.076,.437,.079],[i*.145,.353,.101],[i*.017,.145,.145],[i*.011,.204,.154],trim)
   tri([i*.124,.353,.12],[i*.079,.437,.087],[i*.017,.245,.155],cloth)
   rod([i*.10,.014,.13],[i*.17,.061,.075],.009,trim,4)
  }
  if(cut==='belt'){
   loft([[.075,wide-.004,.142],[.112,wide-.008,.14]],trim,10)
   box(.03,.096,.14,.073,.044,.01,bronze);box(.027,.096,.147,.055,.024,.009,coat)
   const knot=local(-.074,.096,.129,0,-.22,-.23)
   knot.box(0,-.08,0,.042,.17,.014,trim)
  }
  for(const i of [-1,1])for(let j=0;j<2;j++)oval(.05*i,.044+.078*j,j?.124:.139,.010,.01,.008,bronze,5,3)
  joint=hem
  for(const i of [-1,1])oval(.05*i,.083,hd-.014,.01,.01,.008,bronze,5,3)
  joint=centre
 }else{
  loft([[-.07,hw+.004,.17],[-.02,hw,.16]],trim,10)
  for(let i of [-1,1])rod([i*.097,.021,.127],[i*.156,.103,.077],.011,trim,5)
  rod([0,-.06,.168],[0,.158,.13],.006,bronze,5)
  rod([0,.158,.13],[0,.38,.148],.006,bronze,5)
  box(0,.333,.157,.016,.044,.008,metal)
  if(cut==='varsity'){
   for(let j of [0,1])loft([[-.056+.019*j,hw+.004,.173],[-.048+.019*j,hw+.003,.172]],scarf,10,false)
   for(const y of [.02,.11,.203,.275,.342])oval(.015,y,.15,.008,.008,.006,bronze,4,3)
  }
 }
 if(id!==9&&id!==4){
  loft([[.364,.126,.144,.019],[.403,.157,.157,.022],[.46,.148,.15,.012],[.488,.112,.114,.007]],scarf,12)
  const tail=local(id%2?-.069:.064,.414,.149,0,-.073,id%2?-.099:.12)
  tail.box(0,-.117,.012,.077,.23,.024,scarf)
  for(let j of [0,1])tail.box(0,-.209+.017*j,.012,.078,.008,.027,j?dark(scarf):id===1?0xdca75f:light(scarf))
  if(id===1||id===10){
   for(let j=-2;j<=2;j++)tail.rod([j*.014,-.223,.009],[j*.014+.004,-.25,.009],.004,scarf,4)
  }
 }else{
  oval(0,.405,-.084,.2,.096,.121,scarf,9,4)
  for(let i of [-1,1]){
   rod([.149*i,.41,-.088],[i*.06,.395,.13],.045,scarf,7,.033,true)
   rod([i*.05,.383,.15],[i*.05,.26,.157],.004,scarf,4)
  }
 }
 if(pack){
  const material=child?0x326f65:id===8?0x72383a:0x53382e
  const q=local(0,.212,-.175)
  q.loft([[-.198,.115,.066,0,0,.56],[-.171,.152,.091,0,0,.54],[.104,.156,.103,0,0,.58],[.171,.136,.085],[.206,.079,.046]],material,9)
  q.loft([[-.151,.109,.044,-.087,0,.56],[-.107,.134,.058,-.089,0,.59],[-.021,.126,.049,-.089,0,.56],[.004,.104,.035,-.089]],dark(material,.85),8)
  q.box(0,-.041,-.142,.196,.009,.009,bronze)
  if(child){
   for(const d of [-1,1]){
    q.tri([.021*d,.102,-.285+.175-.005],[.079*d,.139,-.111],[.075*d,.065,-.112],0xc87237)
    q.tri([.06*d,.067,-.117],[0,.037,-.117],[0,.088,-.117],pearl)
    q.oval(.028*d,.068,-.121,.007,.009,.006,ink,4,3)
   }
   q.oval(0,.081,-.10,.079,.058,.02,0xc87237,8,4)
   q.oval(0,.032,-.116,.011,.008,.007,ink,4,3)
  }
  for(let i of [-1,1]){
   let last=[i*.117,.07,-.211]
   for(const a of [[i*.124,.339,-.19],[i*.13,.438,-.086],[i*.129,.442,.036],[i*.144,.338,.105],[i*.169,.147,.074],[i*.18,.085,-.051],[i*.14,.056,-.164]]){
    rod(last,a,.022,material,6,.021,true);last=a
   }
   box(.154*i,.275,.098,.042,.029,.017,bronze)
  }
 }

joint=neck
 const G=local(0,child?.019:0,.006,0,0,0,child?1.29:1.018)
 G.loft([[-.117,.039,.049,.034],[-.092,.072,.078,.026],[-.055,.09,.092,.015],
         [-.014,.098,.103,.006],[.034,.102,.107,0],[.079,.085,.095,-.006],[.105,.04,.05,-.005]],skin,12)
 const brow=dark(hair,.86),hairHi=light(hair,1.24),long=style==='waves'||style==='bob',specs=id===4||id===6||id===8
 for(const i of [-1,1]){
  G.oval(i*.093,-.02,-.002,.018,.03,.02,skin,6,4)
  if(!masc&&!child)G.oval(i*.101,-.049,.004,.009,.012,.009,id===7?pearl:bronze,5,3)
  if(id!==8){
   G.oval(.035*i,-.017,.101,.0105,.009,.007,0x322124,6,3)
   G.oval(.034*i,-.014,.107,.0027,.0027,.0024,pearl,4,3)
  }else G.rod([.022*i,-.017,.106],[.048*i,-.017,.1],.005,ink,4,.003)
  G.rod([i*.017,.004,.106],[i*.042,.009,.1],.0032,brow,4,.005)
  G.rod([i*.042,.009,.1],[i*.062,.004,.087],.005,brow,4,.002)
  if(child)G.oval(.055*i,-.042,.087,.013,.006,.006,0xe89a79,5,3)
  if(specs){
   const N=id===6?10:8
   for(let j=0;j<N;j++){
    const pt=k=>[i*(.041+.032*cos(k*tau/N)),-.018+.023*sin(k*tau/N),.112-.01*cos(k*tau/N)]
    G.rod(pt(j),pt(j+1),.0033,id===6?0x714331:ink,4)
   }
   G.rod([i*.073,-.018,.102],[i*.103,.007,-.008],.0032,ink,4)
  }
 }
 if(specs)G.rod([-.01,-.015,.121],[.01,-.015,.121],.003,ink,4)
 G.oval(0,-.042,.105,.015,.018,.015,skin,6,4)
 const lip=masc?0x894b3a:0xa14e44
 for(const i of [-1,1])G.rod([i*.022,-.064,.102],[0,-.069,.104],.0027,lip,4,.004)
 // Tapered hairline follows the temples. Locks form a soft, asymmetric part.
 G.loft([[-.09,.074,.059,-.051],[-.031,.112,.083,-.04],[.04,.118,.122,-.023],[.095,.108,.114,-.009],[.12,.08,.085,-.005],[.132,.035,.043,-.001]],hair,12)
 if(!hat||id===10){
  const broad=style==='wavy'
  for(let i=0;i<4;i++){
   const lock=G.local(-.065+.043*i,.071+(i===0||i===3?-.011:0),.078-.025*Math.abs(i-1),.3-i*.22,0,.67-i*.25)
   lock.oval(.002,-.002,0,.057,broad?.049:.039,.057,i===0||i===2?hair:hairHi,7,4)
  }
 }
 for(let i of [-1,1]){
  G.oval(i*.094,.012,.046,.016,.048,.036,hair,6,4)
  if(long){
   const d=style==='waves'?.245:.146
   const q=G.local(i*.092,0,0,i*-.135,.05,i*.08)
   q.loft([[-d,.026,.059,-.039],[-d+.038,.045,.078,-.037],[-.077,.032,.069,-.017],[.021,.034,.068,-.021],[.065,.021,.046,-.023]],i===1?hairHi:hair,8)
   if(id===5)q.oval(-.002,-.131,.044,.027,.12,.043,hair,6,4)
  }
  if(child){
   G.oval(.094*i,-.037,-.079,.055,.059,.062,hair,7,4)
   G.rod([.093*i,-.004,-.068],[.096*i,-.014,-.076],.033,0xd79749,6)
  }
 }
 if(long)G.oval(0,style==='waves'?-.094:-.056,-.084,.124,style==='waves'?.185:.117,.075,hair,9,5)
 if(style==='bun'){
  G.oval(0,.074,-.089,.065,.044,.064,0x875641,7,4)
  G.oval(-.009,.113,-.11,.075,.072,.077,hair,9,5)
  G.oval(.017,.139,-.104,.058,.049,.065,hairHi,7,4)
  G.rod([-.096,.114,-.154],[.102,.136,-.064],.005,bronze,5)
  G.oval(.102,.136,-.064,.01,.011,.01,pearl,5,3)
 }
 if(style==='pony'){
  G.oval(0,.038,-.124,.055,.044,.052,scarf,7,4)
  G.loft([[-.244,.018,.032,-.178,.059],[-.199,.049,.047,-.159,.059],[-.135,.054,.047,-.172,.044],[-.029,.065,.059,-.166,-.004],[.032,.056,.047,-.145],[.066,.031,.04,-.136]],hair,8)
 }
 if(hat){
  if(child){
   G.loft([[.012,.127,.127],[.059,.135,.138],[.113,.116,.116,-.011],[.153,.072,.077,-.022],[.164,.026,.027,-.026]],hat,11)
   G.loft([[.014,.136,.138],[.049,.14,.147],[.061,.136,.143]],dark(hat,.875),11)
   G.oval(0,.181,-.022,.047,.044,.048,pearl,8,5)
   G.box(.024,.04,.143,.031,.021,.008,0xf6d995)
  }else if(id===9){
   G.loft([[.009,.12,.132,.002],[.076,.126,.129],[.126,.094,.096],[.15,.026,.034]],hat,12)
   G.oval(0,.015,.121,.114,.011,.094,hat,10,4)
   G.oval(0,.151,0,.014,.009,.014,trim,5,3)
   G.box(0,.058,.137,.057,.018,.006,0xcfb68c)
  }else{
   const cap=G.local(.008,.035,0,0,.049,.201)
   cap.loft([[0,.118,.13],[.029,.143,.147],[.065,.153,.149,0,.017],[.105,.118,.123,.002,.021],[.118,.045,.049,.008,.02]],hat,12)
   cap.rod([.025,.107,0],[.032,.14,.008],.01,dark(hat),6,.007,true)
  }
 }
 if(id===8){
  for(let j=0;j<10;j++){
   const pt=i=>[.125*cos(i*pi/10),.012+.135*sin(i*pi/10),-.006]
   G.rod(pt(j),pt(j+1),.015,0x414340,5,.015,true)
  }
  for(const i of [-1,1]){
   G.oval(i*.12,-.01,-.001,.036,.064,.06,ink,8,5)
   G.rod([i*.141,-.01,-.001],[i*.157,-.01,-.001],.041,0x927961,9,.039,true)
  }
 }

// The moving limbs are continuous contours across the shoulder, elbow,
 // knee and shin. Every row is evaluated in a moving joint's local frame.
 const sides=[-1,1],shoeBand=boot?dark(shoe):id===6?0x343134:0xe9e1d7
 const bagSide=id===1||id===6?-1:id===10?1:0
 const hands=[],feet=[]
 function shopping(q,w,d,h,k,r,offset=0){
  const a=w*.5,b=d*.5,t=-r
  for(const i of sides){
   q.quad([-i*a,t-h,b*i],[i*a,t-h,b*i],[i*a*.995,t,b*i*.93],[-i*a*.995,t,b*i*.93],k)
   q.quad([a*i,t-h,i*b],[a*i,t-h,-i*b],[a*i*.995,t,-i*b*.93],[a*i*.995,t,i*b*.93],dark(k,.77))
   q.box(0,t-.026,b*i*.96,w,.005,.004,k===0xf0e1c4?0x907451:bronze)
   for(const j of sides){
    const grip=[0,0,-offset],bend=[j*a*.212,-.035,b*.16*i-.72*offset]
    q.rod([j*a*.44,t-.008,b*i*.943],bend,.0056,0xb39865,5)
    q.rod(bend,grip,.0056,0xb39865,5)
   }
  }
  q.box(0,t-h,0,w,.007,d,dark(k,.75))
  q.box(0,t-.048,0,w*.98,.016,d*.881,dark(k,.63))
  for(const i of sides)q.tri([i*a*.85,t-.035,-b*.74],[0,t-.024,b*.66],[i*a*.7,t+.046,b*.3],pearl)
 }
 for(const i of sides){
  const thigh=section('hip'+i),knee=bone('knee'+i),calf=bone('shin'+i),foot=bone('sole'+i)
  const seat=masc?.095:.089,calfW=masc?.071:.063
  loft([[.012,calfW+.002,.068,0,0,.87,calf,dark(pants,.88)],
   [.026,calfW+.003,.071,0,0,.91,calf],[.132,calfW,.07,0,0,.94,calf],
   [.309,calfW+.013,.081,-.009,0,.92,calf],
   [0,calfW+.009,.08,0,0,1,knee],[-.348,calfW+.014,.087,0,0,1,thigh],
   [-.187,seat-.005,winter?.079:.093],[-.068,seat-.008,.093],[.011,seat-.012,.091]],pants,8)
  joint=foot
  const F=local(0,-.083,0,i*.075)
  F.loft([[.001,.063,.138,.052,0,.7],[.012,.069,.147,.051,0,.69],[.03,.069,.144,.053,0,.66]],shoeBand,9)
  F.loft([[.029,.069,.142,.053,0,.68],[.068,.064,.139,.052,0,.73],[.097,.065,.105,.023],[.121,.067,.079,.003]],shoe,9)
  if(boot){
   joint=calf
   loft([[-.036,.063,.082,.003,0,.84],[.012,.075,.083],[.116,.08,.084],[.159,.083,.084]],shoe,9)
   loft([[.142,.087,.088],[.159,.087,.09]],shoeBand,9)
   if(id===1||id===10)box(i*.083,.117,.016,.012,.043,.029,bronze)
  }else{
   for(let j of [0,1,2]){
    const z=.069+j*.022,y=.104-.007*j
    F.rod([-.041,y,z],[.041,y,z],.0047,id===6?sole:pearl,4,.0047,true)
   }
   F.box(0,.067,-.085,.074,.027,.013,id===6?shoe:trim)
  }
  const upper=section('arm'+i),elbow=bone('elbow'+i),fore=bone('wrist'+i),hand=bone('grip'+i)
  const armColor=cut==='varsity'?id===9?0x51667f:0xdbd0ae:coat
  loft([[.051,.05,.052,0,0,1,fore],[.099,.056,.059,0,0,1,fore],[.203,.062,.064,0,0,1,fore],
   [0,.066,.067,0,0,1,elbow],[-.246,.067,.067],[-.129,.078,.081],
   [-.042,.087,.087],[.016,.08,.078],[.051,.051,.055]],armColor,8)
  joint=fore
  loft([[.042,.05,.051],[.073,.055,.056],[.087,.057,.057]],trim,8)
  if(cut==='varsity'||cut==='flight')loft([[.051,.056,.058],[.061,.057,.059]],pearl,8,false)
  rod([0,.015,0],[0,.047,0],.033,dark(skin,.91),7,.037,true)
  joint=hand
  oval(0,0,0,.038,.049,.041,skin,7,4)
  oval(-i*.027,.014,.023,.017,.026,.019,skin,5,3)
  if(bagSide===i){
   const q=local(0,0,0,i*pi*.5)
   if(id===6)shopping(q,.362,.134,.25,0x40574e,.134)
   else{
    shopping(q.local(0,0,.03),.356,.121,.284,id===10?0x672e3e:0x934334,.133,.03)
    shopping(q.local(0,0,.155),.263,.101,.22,0xf0e1c4,.156,.155)
   }
  }
  hands.push(part['grip'+i]);feet.push(part['sole'+i])
 }
 const carries=[4,5,7].includes(id)
 if(carries)section('parcel')
 if(id===4){
  // Popcorn in a pleated two-tone carton, no printed marks.
  const slices=14,pt=(i,t)=>[(.084+t*.03)*sin(i*tau/slices),-.107+t*.226,(.084+t*.03)*cos(i*tau/slices)]
  for(let j=0;j<slices;j++){
   quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),j%2?0xb94834:0xf3e6ce)
   tri(pt(j,0),[0,-.107,0],pt(j+1,0),0x8e3a29)
  }
  rod([0,.113,0],[0,.128,0],.117,pearl,14,.118,true)
  oval(0,.132,0,.113,.042,.111,0xf2d392,9,4)
  for(let j=0;j<15;j++){
   const a=j*2.4,r=.09*sqrt(j/14)
   oval(r*sin(a),.166-r*.21,r*cos(a),.025,.021+.009*(j%3===0),.026,[0xf8e5b6,0xe7bb6f,0xffefc9][j%3],5,3)
  }
 }else if(id===5){
  box(0,0,0,.08,.161,.013,0x432c32)
  box(0,0,-.008,.072,.145,.004,0x859fa9);box(0,0,.007,.075,.156,.003,0x803743)
  box(.02,.056,.012,.027,.026,.006,0x30272a)
  for(const i of sides)oval(.02+i*.006,.058,.016,.004,.004,.004,metal,4,3)
 }else if(id===7){
  box(0,-.023,0,.326,.146,.231,0xc67d46)
  box(0,.044,0,.336,.047,.241,0xe2ac75)
  box(0,-.014,0,.036,.172,.246,0x803747)
  box(0,-.014,0,.341,.174,.031,0x803747)
  for(const j of sides){
   const a=[0,.073,0],b=[j*.044,.121,-j*.034],c=[j*.069,.094,-j*.042]
   rod(a,b,.011,0x914459,5);rod(b,c,.011,0x914459,6);rod(c,a,.013,0x7f3944,5)
  }
 }

 if(push){
  section('pushchair'); buildPram(B)
 }
 function buildPram(B){
 const tyre='#29282a',frame='#454344',alloy='#b39771',edge='#d3ba93',leather='#875840',
   lining='#d8c8ac',cord='#b69c79',cloth='#435f5b',fold='#314a47',hem='#70877b',
   cap='#b76140',ivory='#f2dfba',skin='#dda67d',shoe='#8b6752'
 const flat=p=>p
 let tilt=flat
 const Q=(a,b,c,d,k)=>B.quad(tilt(a),tilt(b),tilt(c),tilt(d),k),
       tri=(a,b,c,k)=>B.tri(tilt(a),tilt(b),tilt(c),k),
       rod=(a,b,r,c,n=5,R=r,end=false)=>B.rod(tilt(a),tilt(b),r,c,n,R,end)
 const tau=2*Math.PI, {cos,sin}=Math
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 function join(A,C,c,loop=true){
  for(let i=0;i<A.length-(loop?0:1);i++){
   let j=(i+1)%A.length
   Q(A[i],A[j],C[j],C[i],typeof c==='function'?c(i):c)
  }
 }
 function disk(R,P,c){for(let i=0;i<R.length;i++)tri(P,R[i],R[(i+1)%R.length],c)}
 function hoop(x,y,z,a,b,n){
  return seq(n,i=>[x+a*cos(i*tau/n),y,z-b*sin(i*tau/n)])
 }
 function soft(x,y,z,rx,ry,rz,c,n=7){
  const r0=hoop(x,y-.47*ry,z,rx*.88,rz*.88,n),r1=hoop(x,y+.47*ry,z,rx*.88,rz*.88,n)
  disk(r0.slice().reverse(),[x,y-ry,z],c);join(r0,r1,c);disk(r1,[x,y+ry,z],c)
 }
 // Rubber tread, sidewall, wheel disc, nested offset hub, and chamfered cap.
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   const n=f<0?12:10,x=s*.262,z=f*.322,r=f<0?.147:.106
   const mount=joint
   section('wheel'+s+'_'+f)
   tilt=([X,Y,Z])=>[X-x,Y-r,Z-z]
   function ring(d,k){return seq(n,i=>[x+s*d,r*(1-k*cos(i*tau/n)),z+r*k*sin(i*tau/n)])}
   const inside=ring(-.023,1),outer=ring(.023,1),band=ring(.024,.68),hub=ring(.032,.28)
   disk(inside,[x-s*.024,r,z],frame)
   join(inside,outer,tyre);join(outer,band,'#343134')
   join(band,hub,(i)=>i%2?'#72726e':'#605e58')
   disk(hub,[x+s*.036,r,z],alloy)
   rod([x-s*.06,r,z],[x-s*.017,r,z],.021,frame,5)
   // Split polished spoke makes the direction of rotation visible at close range.
   for(let j of [-1,1])rod([x+s*.032,r,z],[x+s*.027,r-j*r*.59,z],.005,edge,4,.009)
   joint=mount;tilt=flat
  }
  const side=s*.208,H=[side,.499,-.011],grip=[side,1.018,-.564],elbow=[side,.759,-.294]
  // Crossing zinc-alloy chassis, steering forks, folding latch and leather grips.
  rod([side,.147,-.322],[side,.493,.132],.017,alloy,6)
  rod([s*.155,.493,.132],[s*.223,.493,.132],.022,frame,6,.024,true)
  rod([side,.106,.322],[side,.223,.301],.018,frame,5)
  rod([side,.223,.301],H,.018,alloy,6)
  rod(H,elbow,.016,frame,5);rod(elbow,grip,.014,alloy,5)
  rod([side,.17,-.293],elbow,.012,frame,5)
  rod([s*.176,.499,-.011],[s*.236,.499,-.011],.042,frame,8,.042,true)
  rod([s*.236,.499,-.011],[s*.241,.499,-.011],.026,edge,6,.023,true)
  rod([side,.606,-.065],H,.012,frame)
  rod([side,.954,-.498],grip,.017,leather)
  rod([side,.935,-.478],[side,.956,-.5],.018,edge)
  rod([side,.217,.303],[side,.248,.273],.022,frame)
  // Sling stays run from the four corners to the scissor frame.
  rod([side,.356,-.315],[s*.144,.182,-.257],.009,frame,4)
  rod([side,.325,.197],[s*.144,.182,.214],.009,frame,4)
 }
 rod([-.216,1.018,-.564],[.216,1.018,-.564],.018,leather,7,.018,true)
 rod([-.208,.147,-.322],[.208,.147,-.322],.014,frame)
 B.blob(0,.01,.32,.48,.24)
 // Sling under the seat with a folded blanket and a small kraft carrier.
 function basket(w,y,a,b){return [[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]]}
 const bottom=basket(.142,.177,-.259,.214),rim=basket(.182,.305,-.296,.245)
 Q(...bottom,frame);join(bottom,rim,fold);join(rim,basket(.183,.318,-.296,.245),hem)
 B.box(.06,.31,-.132,.165,.159,.17,'#967359')
 B.box(.06,.389,-.132,.169,.012,.174,'#d5b88e')
 for(const z of [-.16,-.104]){
  rod([.02,.39,z],[.06,.436,z],.005,leather,4)
  rod([.06,.436,z],[.10,.39,z],.005,leather,4)
 }
 soft(-.082,.304,-.138,.074,.085,.122,lining)
 // Continuous seat sling with contrasting piping around padded cheek bolsters.
 const pan=[[-.26,.894,.144],[-.213,.759,.168],[-.11,.512,.165],[-.042,.476,.165],
            [.193,.471,.164],[.226,.445,.157],[.291,.335,.136],[.358,.326,.13]]
 const seatContour=([z,y,w],i)=>{const a=i<5?.079:.023
  return [[-w-.015,y-.026,z],[-w-.015,y+a,z],[-w+.023,y+a+.009,z],
          [-w+.041,y+.023,z],[w-.041,y+.023,z],[w-.023,y+a+.009,z],
          [w+.015,y+a,z],[w+.015,y-.026,z]]}
 const rows=pan.map(seatContour)
 for(let i=1;i<rows.length;i++)
  join(rows[i-1],rows[i],j=>j===1||j===5?cord:j===3?(i<6?lining:fold):j===2||j===4?hem:cloth)
 for(const i of [0,rows.length-1]){const [z,y]=pan[i];disk(rows[i],[0,y+.017,z],cloth)}
 // Infant in footed trousers and a knit jacket. The hood opens toward the face.
 soft(0,.74,-.121,.141,.162,.107,'#c1ac8b',8)
 const lower=hoop(0,.532,.093,.102,.095,8),waist=hoop(0,.6,.079,.11,.09,8),
       chest=hoop(0,.711,.033,.10,.079,8),neck=hoop(0,.748,.023,.061,.055,8)
 join(lower,waist,'#6b635e');join(waist,chest,ivory);join(chest,neck,lining);disk(neck,[0,.757,.022],lining)
 for(const s of [-1,1]){
  rod([s*.048,.566,.128],[s*.056,.536,.224],.045,'#665955',6,.041)
  soft(s*.056,.539,.217,.046,.044,.047,'#665955',6)
  rod([s*.056,.554,.212],[s*.063,.413,.248],.041,'#72635d',6,.033)
  soft(s*.063,.399,.272,.043,.048,.062,shoe,6)
  soft(s*.063,.374,.282,.043,.021,.067,'#5a4b43',6)
  // Reclining arms, ribbed cuffs and small hands on the grab rail.
  rod([s*.078,.696,.034],[s*.115,.623,.129],.043,ivory,6,.033)
  rod([s*.115,.623,.129],[s*.102,.649,.189],.034,lining,5,.028)
  soft(s*.114,.625,.129,.037,.037,.039,ivory,6)
  soft(s*.105,.651,.195,.026,.023,.028,skin,5)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.002,.62,.173],[s*.025,.606,.176],fold)
  Q([s*.078,.721,.079],[s*.056,.721,.09],[s*.056,.751,.027],[s*.078,.741,.028],fold)
  Q([s*.078,.741,.028],[s*.056,.751,.027],[s*.056,.711,-.055],[s*.078,.701,-.055],fold)
  rod([s*.164,.552,.145],[s*.147,.644,.194],.013,frame)
 }
 B.box(0,.615,.174,.039,.031,.012,alloy)
 rod([-.15,.645,.196],[.15,.645,.196],.013,leather,6,.013,true)
 rod([0,.711,.016],[0,.781,-.018],.044,skin,7,.039)
 const bib=hoop(0,.742,.013,.079,.077,8)
 join(hoop(0,.727,.023,.073,.076,8),bib,'#b76c49')
 join(bib,hoop(0,.764,.001,.062,.069,8),'#dc9161')
 tri([-.047,.741,.09],[.047,.741,.09],[.013,.681,.133],'#dc9161')
 // Small, tipped-up face, ears and cap with turned brim and pom-pom.
 // Reclining against the seat, looking up over the grab rail.
 const cp=cos(.52),sp=sin(.52)
 tilt=([x,y,z])=>[x,.8+cp*(y-.79)+sp*(z-.036),-.024+cp*(z-.036)-sp*(y-.79)]
 const chin=hoop(0,.766,.044,.058,.058,8),cheeks=hoop(0,.821,.048,.085,.085,8),
       temples=hoop(0,.866,.037,.077,.085,8)
 disk(chin,[0,.747,.048],skin);join(chin,cheeks,skin);join(cheeks,temples,skin)
 for(const s of [-1,1]){
  soft(s*.081,.812,.044,.017,.022,.012,skin,5)
  soft(s*.031,.838,.125,.007,.006,.005,'#372826',6)
  soft(s*.051,.817,.116,.011,.009,.007,'#d89376',6)
 }
 soft(0,.822,.132,.012,.011,.011,'#d89673',6)
 rod([-.012,.797,.116],[.012,.797,.116],.003,'#994d3b',4)
 const hat0=hoop(0,.859,.037,.089,.094,10),hat1=hoop(0,.88,.037,.093,.097,10),
       hat2=hoop(0,.926,.022,.067,.071,10)
 join(hat0,hat1,'#d28250');join(hat1,hat2,cap);disk(hat2,[0,.954,.016],cap)
 soft(-.01,.96,.013,.031,.031,.031,ivory,6)
 tilt=flat
 // Canvas hood. Each bay meets the next along a sewn rib, with a lined opening.
 const bow=(w,z,y,h,flare=0)=>seq(11,i=>{
  const a=i*Math.PI/10,p=sin(a)
  return [w*cos(a),y+h*p,z+flare*p]
 })
 const hood=[bow(.179,-.195,.665,.125,-.085),bow(.193,-.155,.669,.317,-.125),
             bow(.198,-.107,.672,.438,-.113),bow(.202,-.069,.675,.504,-.037),
             bow(.20,-.036,.677,.493,-.015),bow(.194,-.03,.678,.479,-.012)]
 const panels=['#304946','#3f6059','#587568','#476961',cord]
 for(let i=1;i<hood.length;i++)join(hood[i-1],hood[i],panels[i-1],false)
 for(const s of [-1,1]){
  const p=[s*.194,.624,-.064]
  for(let i=1;i<hood.length;i++)tri(p,hood[i-1][s<0?10:0],hood[i][s<0?10:0],panels[i-1])
  rod([s*.174,.627,-.064],[s*.209,.627,-.064],.026,alloy,6,.026,true)
 }
 for(const j of [2,3])for(let i=0;i<10;i++){
   const lift=([x,y,z])=>[x*1.004,y+.003,z]
   const a=lift(hood[j][i]),b=lift(hood[j][i+1])
   Q(a,b,[b[0],b[1],b[2]+.006],[a[0],a[1],a[2]+.006],hem)
 }
 // A parent organiser on the back of the seat. Webbing loops thread onto
 // the handle uprights, leaving the full top crossbar free for both hands.
 const pouchA=hoop(0,.613,-.336,.143,.046,8),pouchB=hoop(0,.736,-.336,.164,.059,8)
 disk(pouchA,[0,.61,-.336],fold);join(pouchA,pouchB,cloth)
 const pouchC=hoop(0,.755,-.336,.164,.059,8)
 join(pouchB,pouchC,hem);disk(pouchC,[0,.761,-.336],fold)
 for(const s of [-1,1]){
  rod([s*.147,.73,-.341],[s*.21,.814,-.352],.011,leather,4)
  rod([s*.208,.803,-.34],[s*.208,.827,-.365],.019,leather)
 }
 B.box(0,.724,-.395,.04,.055,.009,leather)
 B.box(0,.703,-.402,.032,.014,.011,edge)
}

const g=new T.BufferGeometry()
 const field=(key,attr,size)=>g.setAttribute(key,new T.Float32BufferAttribute(attr,size))
 field('position',points,3);field('color',colours,3)
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));field('skinWeight',weights,4)
 g.setIndex(faces);g.computeVertexNormals()
 // Joint-local vertices need a posed bounding volume, not the bind-pose box.
 g.boundingBox=new T.Box3(new V(-.68,0,-.55),new V(.68,2.03,push?1.5:.95))
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x090807,shininess:19})
 material.shadowSide=T.DoubleSide
 const mesh=new T.SkinnedMesh(g,material);mesh.name='tailored figure'
 const rig=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 for(const j of bones)mesh.add(j)
 mesh.bind(rig,new T.Matrix4())
 mesh.castShadow=options.castShadow!==false;mesh.receiveShadow=options.receiveShadow!==false
 mesh.frustumCulled=true
 group.add(mesh);group.scale.setScalar(scale)
 let contact=null,coords=null,contactData=null
 if(options.shadow!==false){
  const count=push?8:3,i=[],uv=[],v=[]
  coords=new Float32Array(count*12);contactData=new Float32Array(count*4)
  for(let j=0;j<count;j++){
   const a=4*j
   i.push(a,a+1,a+2,a,a+2,a+3)
   uv.push(-1,1,1,1,1,-1,-1,-1)
  }
  const gg=new T.BufferGeometry()
  gg.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage))
  gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  gg.setAttribute('density',new T.BufferAttribute(contactData,1).setUsage(T.DynamicDrawUsage))
  gg.setIndex(i);gg.boundingSphere=g.boundingSphere
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'attribute float density; varying vec3 shade;void main(){shade=vec3(uv,density);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 shade; void main(){float r=dot(shade.xy,shade.xy);gl_FragColor=vec4(.075,.061,.098,shade.z*max(0.,exp(-3.8*r)-.024));}'
  })
  contact=new T.Mesh(gg,m);contact.name='sole contacts';group.add(contact)
 }
 function disk(j,x,z,w,d,t,lift=0){
  if(!contact)return
  const a=12*j,y=(options.shadowY??.017)/scale+lift
  coords[a]=x-w;coords[a+1]=y;coords[a+2]=z+d;coords[a+3]=x+w;coords[a+4]=y;coords[a+5]=z+d
  coords[a+6]=x+w;coords[a+7]=y;coords[a+8]=z-d;coords[a+9]=x-w;coords[a+10]=y;coords[a+11]=z-d
  contactData.fill(t,4*j,4*j+4)
 }
 const info=group.userData.r11={id,child,push,height:scale*(child?1.81:style==='bun'?1.735:1.67),scale,
  radius:scale*(child?.303:bagSide?.48:.302),front:scale*(push?1.41:.344),rear:scale*.29,
  triangles:faces.length/3+(contact?contact.geometry.index.count/3:0),draws:contact?2:1,
  palette:[coat,pants,hair,scarf,hat],hands:[[0,0,0],[0,0,0]],feet:[[0,0,0],[0,0,0]],planted:[false,false],seatY:.475}
 const axisY=new V(0,1,0),ground=options.footY||0
 const tmp=new V(),bend=new V(),base=new V(),pr=new V(),grip=new V(),from=new V(),to=new V()
 const rawHand=(child?[-.275,.803,.043]:[.425,.803,.083])
 const initialPhase=(id*.23606797)%1
 function align(b,origin,up){
  b.position.copy(origin)
  b.quaternion.setFromUnitVectors(axisY,tmp.copy(up).normalize())
 }
 function metrics(dest,v){
  dest[0]=v.x*scale;dest[1]=v.y*scale;dest[2]=v.z*scale
 }
 function step(pose={}){
  const {time=0,distance=0,speed=0,look=0}=pose
  const sit=clamp(pose.seatAlpha??(pose.seated?1:0),0,1),seated=sit>0
  const lean=(a,b)=>a+sit*(b-a),pushing=push&&pose.push!==false
  const walking=(!seated?clamp(Math.abs(speed)/.34,0,1):0)
  const d=distance/scale
  const cycle=pose.cycle?pose.cycle/scale:child?1.18:push?1.044:id===6?1.10:1.134
  let phase=pose.gait??(d/cycle+(options.phase??initialPhase));phase-=Math.floor(phase)
  const side=phase<.5?-1:1,u=phase*2%1,range=cycle*.25,arc=sin(pi*u),slow=sin(time*2.7+id)
  const stance=range*(1-2*u)
  const swing=range*(2*u*u*(3-2*u)-1)-.062*sin(tau*u)
  const hipX=-side*.016*arc*walking+(1-walking)*.006*slow
  const strideY=.083+sqrt(.857*.857-stance*stance-.00026)
  const hipY=ground+lean(.926+walking*(strideY-.926),.099+.475/scale)
  const sway=walking*cos(phase*tau)
  const theta=lean(pushing?.089:.037*walking,.128)+.007*slow+.189*sin(pi*sit)
  const yaw=push?.013*sway:.077*sway
  const chest=part.coat
  chest.position.set(hipX,hipY,0)
  chest.rotation.set(theta,yaw,.017*walking*sin(tau*phase)+.008*slow,'YXZ')
  if(!winter){
   part.hem.position.set(hipX,hipY-lean(length,.073),lean(-.006,.005))
   part.hem.rotation.set(lean(theta*.34,-.094),-.05*sway,walking*.021*sin(tau*phase),'YXZ')
  }
  const head=part.head
  head.position.set(0,.595+.003*slow,.031).applyQuaternion(chest.quaternion).add(chest.position)
  const glance=look+(id===1?.26:child?-.294:0)+.072*sin(time*1.41+id)+.021*sway
  const nod=id===5?.42:child?-.191:push?.213:id===1?.169:.036
  head.rotation.set(nod+.018*slow+.023*walking*(arc-.5),glance,.019*sin(time*1.31+id),'YXZ')
  disk(2,-.047,lean(.016,.281),.555,lean(.582,.68),.419,pose.terrain?pose.terrain(0,0)/scale:0)
  if(push){
   const z=.977
   part.pushchair.position.set(0,ground,z)
   let j=3
   for(const i of sides)for(const f of sides){
    const wheel=part['wheel'+i+'_'+f],r=f===-1?.147:.106
    wheel.position.set(i*.262,ground+r,z+f*.322);wheel.rotation.x=d/r
    disk(j++,i*.262,z+f*.322,.093,.164,.75)
   }
   disk(7,0,z,.483,.642,.311)
  }
  if(carries){
   const parcel=part.parcel
   parcel.position.set(0,hipY+(id===5?.251:.159),id===5?.369:.338)
   parcel.rotation.set(id===5?-.65:.044,.04*sway,0,'YXZ')
  }
  for(let j=0;j<2;j++){
   const i=sides[j],pass=side!==i,legX=i*lean(.094,.114)
   const z=lean(walking*(pass?swing:stance)+(1-walking)*i*.037,.431+i*.046)
   const rise=pass?walking*arc:0
   // Step on actual stair treads. The forward and rear portions of the
   // shoe are sampled independently so the toe clears the riser.
   const lift=pose.terrain?max(pose.terrain(legX*scale,(z-.078)*scale),pose.terrain(legX*scale,(z+.192)*scale))/scale:0
   const y=ground+.083+lift+(pose.terrain?.147:.104)*rise
   from.set(.094*i+hipX,hipY,0)
   to.set(legX,y,z)
   const dy=from.y-to.y,dz=z,norm=hypot(dy,dz)
   const b=pass||seated||lift>.025?sqrt(max(0,.857*.857-norm*norm))*.5:.005
   bend.set(lean((from.x+to.x)*.5,i*.115),lean((from.y+y)*.5+b*dz/norm,ground+.502),lean(z*.5+b*dy/norm,.425))
   if(winter){
    const drag=clamp(length*bend.z/(from.y-bend.y),-.116,.159)
    for(let f=0;f<2;f++){
     const edge=bones[hem+j*2+f]
     edge.position.set(hipX,hipY+lean(-length+.123*Math.abs(drag),f?.056:-.073),
       lean(drag*.61+(f?.025:-.032),f?.093:0))
     edge.rotation.x=lean(.01,f?-.49:0)
    }
   }
   align(part['hip'+i],from,base.subVectors(from,bend))
   align(part['shin'+i],to,base.subVectors(bend,to))
   align(part['knee'+i],bend,base.subVectors(from,to))
   const shoe=feet[j]
   shoe.position.copy(to)
   shoe.rotation.set(rise*(.16+.281*cos(pi*u)),0,0,'YXZ')
   disk(j,legX,z+.041,.181,.297,.89-.78*rise,lift)
   metrics(info.feet[j],to);info.planted[j]=rise<1e-6
   // Target wrists in the actor's own frame, with optional paired world contact
   // converted by the host. Elbows bend outward using a two-link pole vector.
   from.set(wide*i*.943,.37,.004).applyQuaternion(chest.quaternion).add(chest.position)
   const hold=pose.hold??options.hold
   const holding=hold!==false&&pose.hand!==null&&((typeof hold==='number'?hold:child?-1:id===1||hold||pose.hand?1:0)===i)
   const fixed=holding||pushing||carries
   if(holding){
    const h=pose.hand||options.hand||rawHand
    if(h.isVector3)grip.copy(h);else grip.fromArray(h)
    grip.multiplyScalar(1/scale)
   }else if(pushing){
    grip.set(i*.176,ground+1.018,.413)
   }else if(carries){
    grip.set(i*(id===5?.056:id===4?.112:.158),id===5?-.024:-.032,id===4?.004:.00)
    grip.applyQuaternion(part.parcel.quaternion).add(part.parcel.position)
   }else{
    const a=-z*(bagSide===i?.692:1.574)+.059
    grip.set(lean(i*(bagSide===i?.32:child?.28:.262)+hipX,i*(bagSide===i?.363:.139)),lean(from.y-.566*cos(a),bagSide===i?.55:.665),lean(.018+.546*sin(a),.326))
   }
   const len=from.distanceTo(grip),link=.295
   base.subVectors(grip,from).normalize()
   pr.set(i*(fixed?.59:.73),-.305,holding?-.56:-1)
   pr.addScaledVector(base,-pr.dot(base)).normalize()
   bend.lerpVectors(from,grip,.503).addScaledVector(pr,sqrt(max(.00026,link*link-len*len*.25)))
   align(part['arm'+i],from,base.subVectors(from,bend))
   align(part['wrist'+i],grip,base.subVectors(bend,grip))
   align(part['elbow'+i],bend,base.subVectors(from,grip))
   const hand=hands[j]
   hand.position.copy(grip)
   hand.rotation.set(bagSide===i?.087*sway:0,bagSide===i?.069*sway:0,0)
   metrics(info.hands[j],grip)
  }
  if(contact)for(const a of ['position','density'])contact.geometry.attributes[a].needsUpdate=true
  return group
 }
 group.setPose=step
 group.dispose=()=>{
  g.dispose();material.dispose();rig.dispose()
  if(contact){contact.geometry.dispose();contact.material.dispose()}
  group.removeFromParent()
 }
 return step(options)
}
