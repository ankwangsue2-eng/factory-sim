// B5 west lobby. u follows the finished wall (-Z), x is depth from its face.
// The two existing pay terminals, registration terminal, directory, and bench stay in place.
function westWall(B){
 const kit=B.fixture,PI=Math.PI
 const pt=(x,y,u)=>[268+x,y,-31-u]
 const draw=(group,kind)=>(u,y,w,h,x,d,c)=>group[kind](268+x,y,-31-u,d,h,w,c)
 const slab=draw(B,'box'),lit=draw(B,'glow')
 const bronze='#8b7051',champ='#bfa479',edge='#ebd5a6',dark='#47372d',hair='#302928',warm='#ffe9bd'
 const first=.035,last=10.565,hh=2.38
 // The atlas contains the book-matched stone, raked light, silk and a text-free painting.
 // Physical brass edges, picture lights, carved walnut flutes and kiosk fittings sit above it.
 const tile=document.createElement('canvas')
 tile.width=2048;tile.height=512
 const g=tile.getContext('2d',{alpha:false}),sx=tile.width/(last-first),sy=tile.height/hh
 let seed=771;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const line=(x,y,w,h,c)=>fill(x-w/2,y-h/2,w,h,c)
 const grad=(x,y,x1,y1,colors)=>{
  const gr=g.createLinearGradient(x,y,x1,y1)
  colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr
 }
 const wash=(x,y,rx,ry,hot)=>{
  g.save();g.translate(x,y);g.scale(rx,ry)
  const q=g.createRadialGradient(0,0,0,0,0,1)
  q.addColorStop(0,hot);q.addColorStop(1,'rgba(255,224,165,0)')
  fill(-1,-1,2,2,q);g.restore()
 }
 g.setTransform(sx,0,0,-sy,-first*sx,tile.height+.01*sy)
 fill(0,0,10.6,2.41,grad(0,0,0,2.4,['#9a8773','#c1ac92','#dbcebc','#ded1bd']))
 function stone(a,b){
  g.save();g.beginPath();g.rect(a,0,b-a,2.41);g.clip()
  fill(a,0,b-a,2.41,grad(a,0,b,.085,['#3a251d3a','#4e302013','#fff2d20b','#4e302012','#39272126']))
  for(let j=0;j<120;j++){
   const y=rand()*2.45
   g.beginPath();g.moveTo(a,y)
   g.bezierCurveTo(a+.19,y+rand()*.11,b-.18,y-.11+rand()*.16,b,y+rand()*.09)
   g.strokeStyle=j%3===1?'#f8ecce40':'#60462b13'
   g.lineWidth=.001+rand()*.008;g.stroke()
  }
  for(let j=0;j<142;j++)fill(a+rand()*(b-a),rand()*2.36,.007+rand()*.035,.002+rand()*.007,j%2?'#67534523':'#fff3d326')
  g.restore()
 }
 stone(.24,2.26);stone(4.17,5.14);stone(5.8,6.9);stone(9.47,10.32)
 function walnut(a,b,tone){
  fill(a,0,b-a,2.41,grad(0,0,0,2.4,tone||['#34291f','#554133','#6a513f','#83654a']))
  for(let i=0;i<(b-a)*144;i++)fill(a+rand()*(b-a),rand()*1.3,.004+rand()*.012,1.2+rand()*.83,i%2?'#251c1629':'#cba88029')
 }
 walnut(0,.24);walnut(2.26,4.17);walnut(5.14,5.8)
 walnut(6.9,9.47,['#42332b','#523d31','#604833','#805f43']);walnut(10.32,10.6)
 for(const u of [3.03,4.65,6.35])wash(u,2.33,.71,1.36,'#ffebc9d9')
 // Restrained warm wash on satin wood, including the gaps between the millwork.
 for(const u of [7.2,8.91]){
  wash(u,1.73,.54,1.25,'#fff2d9d0')
  wash(u,1.2,.38,.82,'#ffcf815a')
 }
 const woodcut=(u,w,y,h)=>{
  g.save();g.beginPath();g.rect(u-w/2,y-h/2,w,h);g.clip()
  g.translate(u-w/2,y-h/2);g.scale(w,h)
  fill(0,0,1,1,grad(0,0,.55,1,['#d4c8ae','#e2d6b9','#f4ebd7','#efe5cf']))
  // A camellia branch, gold leaf and the pale flecks of a silk ground.
  const gold=grad(.04,.44,.7,.8,['#ab8042','#e0be78','#d4aa61','#c4944c','#e9ce88'])
  const ell=(u,v,rx,ry,r,col)=>{
   g.beginPath();g.ellipse(u,v,rx,ry,r,0,2*PI);g.fillStyle=col;g.fill()
  }
  ell(.317,.639,.202,.202*w/h,0,gold)
  for(let j=0;j<126;j++){
   const yj=.415+rand()*.451,l=rand()*.12
   fill(.16+rand()*.228,yj,l,.002+rand()*.007,j%2?'#8d632819':'#ffebaa33')
  }
  for(let i=0;i<11;i++)fill(rand()*.35-.11,rand()*.45+.1,.05+rand()*.3,.0025,'#94733b75')
  function ink(a,b,c,d,weight,color){
   g.beginPath();g.moveTo(...a);g.bezierCurveTo(...b,...c,...d);g.lineWidth=weight;g.lineCap='round';g.strokeStyle=color;g.stroke()
  }
  const bark='#392f2a'
  ink([1.11,-.035],[.84,.055],[.56,.368],[.29,.252],.039,bark)
  ink([.821,.094],[.72,.17],[.65,.47],[.671,.626],.026,bark)
  ink([.81,.08],[.68,.21],[.705,.769],[.401,.818],.013,bark)
  ink([.54,.26],[.34,.389],[.22,.10],[.03,.31],.014,bark)
  ink([.32,.25],[.155,.19],[.08,.416],[-.02,.28],.007,bark)
  ink([.659,.529],[.756,.72],[.87,.597],[1.02,.837],.016,bark)
  ink([.512,.272],[.397,.344],[.422,.556],[.278,.52],.012,bark)
  const greens=['#253a38','#516351','#1e3836','#39453b','#64745d','#274941']
  const leaf=(u,v,r,l)=>{
   g.save();g.translate(u,v);g.rotate(r);g.scale(l,l*(.7+rand()*.6))
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.26,.34,.75,.19,1,.075)
   g.bezierCurveTo(.67,-.27,.25,-.28,0,0);g.fillStyle=greens[Math.floor(rand()*greens.length)];g.fill()
   ink([.025,0],[.32,.025],[.45,-.025],[.93,.07],.014,'#d3b36d87');g.restore()
  }
  const sprays=[[.139,.27],[.282,.245],[.39,.28],[.45,.33],[.428,.455],[.61,.31],[.69,.252],[.76,.162],[.65,.48],[.59,.666],[.492,.785],[.794,.666],[.888,.702],[.65,.608],[.87,.064]]
  for(const [x,y] of sprays) for(let j=0;j<4;j++)leaf(x,y,j*PI*.5+rand()*.84,.055+rand()*.123)
  const bloom=(u,v,s,cream=false)=>{
   const colors=cream?['#d4b993','#f0e2c9','#fff5db','#f1ead7']:['#853f3f','#b45549','#d37862','#db8f76']
   g.save();g.translate(u,v);g.scale(s,s*w/h)
   for(let j=0;j<14;j++){
    const a=j*2.39996,r=j<7?.49:.258,t=j<7?1:.68
    ell(Math.sin(a)*r,Math.cos(a)*r,.407*t,.57*t,-a,colors[Math.floor(j/3.5)])
   }
   ell(0,0,.269,.26,0,'#e2ac4b')
   for(let j=0;j<15;j++)ell((rand()-.5)*.35,(rand()-.5)*.35,.033,.032,0,j%3?'#ffe2a0':'#935f22')
   g.restore()
  }
  bloom(.685,.542,.099);bloom(.794,.72,.049,true);bloom(.499,.791,.054)
  bloom(.356,.255,.079,true);bloom(.469,.41,.056);bloom(.168,.263,.041)
  bloom(.831,.16,.078);bloom(.654,.346,.044,true)
  for(let i=0;i<700;i++)fill(rand(),rand(),.001+rand()*.004,.002,i%2?'#9c623b5c':'#ffefc68f')
  g.restore()
 }
 const au=1.23,ay=1.345,aw=1.75,ah=1.435
 line(au,ay,aw+.12,ah+.12,'#5e4937')
 woodcut(au,aw,ay,ah)
 wash(au,2.1,1.04,1.0,'#fff2c84a')
 fill(0,.135,10.6,.38,grad(0,.135,0,.515,['#1b111069','#1b111000']))
 fill(0,2.10,10.6,.27,grad(0,2.10,0,2.37,['#ffdfab00','#ffdfab36','#fff2d998']))
 fill(0,0,10.6,.135,'#2f2926')
 B.image(tile,pt(.009,1.20,(first+last)/2),last-first,hh,PI/2)
 // Millwork. The exposed return on each rib has a narrow polished arris.
 function flutes(a,b,n,gap=.028){
  const pitch=(b-a)/n,L=.156,U=2.337
  for(let j=0;j<n;j++){
   const u=a+(j+.5)*pitch,half=(pitch-gap)*.5,v=.012,h=.043+(j%3?.005:0)
   const a0=pt(v,L,u-half),b0=pt(h,L,u-half+.005),c0=pt(h,L,u+half-.005),d0=pt(v,L,u+half)
   const a1=pt(v,U,u-half),b1=pt(h,U,u-half+.005),c1=pt(h,U,u+half-.005),d1=pt(v,U,u+half)
   const stain=['#917053','#896949','#826349','#886747','#957357'][j%5]
   B.quad(a0,b0,b1,a1,'#604935');B.quad(b0,c0,c1,b1,stain);B.quad(c0,d0,d1,c1,'#66503a');B.quad(a1,b1,c1,d1,stain)
  }
 }
 flutes(.038,.235,3);flutes(2.283,2.352,1);flutes(3.83,4.15,5)
 flutes(5.159,5.775,9);flutes(6.918,9.457,34,.033);flutes(10.345,10.554,3)
 // Terminal bays and the 800 mm directory shoe keep their floor clear.
 // The light and the slim rail above the shoe do not need a break.
 for(const [a,b] of [[first,2.345],[3.805,last]]){
  for(const [lo,hi] of (a<5.94&&b>6.76?[[a,5.94],[6.76,b]]:[[a,b]]))
   slab((lo+hi)/2,.076,hi-lo,.133,.032,.044,'#382f2a')
  slab((a+b)/2,.143,b-a,.016,.04,.042,champ)
  lit((a+b)/2,.156,b-a,.012,.044,.008,'#f7d8a8')
 }
 for(const u of [.245,2.269,3.817,4.165,5.144,5.79,6.906,9.47,10.331]){
  slab(u,1.248,.026,2.19,.034,.044,bronze)
  slab(u,1.248,.012,2.19,.057,.005,edge)
 }
 // Thin cornice and recessed lighting.
 slab(5.30,2.367,10.52,.054,.046,.08,dark)
 slab(5.30,2.375,10.51,.016,.088,.009,champ)
 lit(5.30,2.329,10.49,.018,.069,.042,warm)
 // Satin double reveal surrounding the camellia picture.
 function outline(u,y,w,h,t,x,d,col,draw=slab){
  for(const m of [-1,1]){
   draw(u,y+m*(h+t)/2,w+2*t,t,x,d,col)
   draw(u+m*(w+t)/2,y,t,h,x,d,col)
  }
 }
 outline(au,ay,aw,ah,.017,.037,.052,champ)
 outline(au,ay,aw+.034,ah+.034,.034,.041,.065,hair)
 outline(au,ay,aw+.102,ah+.102,.014,.044,.074,champ)
 for(const k of [-.42,.42])slab(au+k,2.212,.026,.026,.073,.123,bronze)
 slab(au,2.211,1.262,.048,.132,.043,champ)
 lit(au,2.181,1.20,.012,.133,.034,'#ffe3ab')
 // Matched bronze and opal glass sconces over the long seat.
 for(const u of [7.195,8.915]){
  slab(u,1.665,.168,.715,.054,.042,dark)
  slab(u,1.665,.144,.666,.08,.02,bronze)
  lit(u,1.665,.093,.538,.117,.058,'#ffe6b4')
  for(const m of [-1,1]){
   slab(u,1.665+m*.293,.137,.056,.118,.079,champ)
   slab(u,1.665+m*.27,.14,.014,.12,.08,edge)
   slab(u+m*.052,1.665,.012,.528,.147,.012,bronze)
  }
 }
 // All lettering is supplied by the existing sign atlas, untouched.
 const K=draw(kit,'box'),L=draw(kit,'glow')
 for(const u of [2.70,3.45]){
  // Satin brass guard at the original glazing and high-contrast soft keys below the heading.
  outline(u,1.421,.45,.328,.009,.394,.006,champ,K)
  L(u,1.445,.325,.004,.394,.004,'#b49d7b')
  for(let j=-1;j<=1;j++){
   K(u+j*.124,1.366,.104,.072,.394,.004,j===1?'#b8975c':'#545559')
   L(u+j*.124,1.363,.057,.007,.398,.004,'#f4e6cf')
  }
  K(u,1.68,.576,.009,.389,.021,bronze)
  K(u,1.910,.60,.022,.21,.342,'#48403a')
  K(u,1.923,.561,.006,.21,.305,'#605852')
  for(const r of [-1,1]){
   K(u+r*.30,.998,.021,1.813,.488,.015,champ)
   K(u+r*.30,1.907,.024,.017,.298,.396,edge)
  }
  K(u,.086,.648,.022,.508,.016,bronze)
  // Stainless receipt ledge, card-slot bevels and vent slots.
  K(u,1.15,.535,.023,.494,.045,'#898077')
  K(u-.12,1.02,.156,.022,.50,.026,'#626366')
  K(u+.12,1.022,.188,.016,.5,.026,'#49484a')
  K(u,.827,.231,.026,.506,.045,'#aaa29a')
  K(u,.834,.2,.005,.528,.008,edge)
  for(let k=0;k<6;k++)K(u,.479+k*.025,.241,.008,.496,.006,'#746d62')
  K(u,.292,.459,.016,.497,.01,champ)
 }
 outline(4.65,1.18,.449,.296,.011,.369,.004,champ,K)
 K(4.65,1.367,.498,.018,.3,.121,bronze)
 K(4.65,.932,.477,.015,.399,.011,edge)
 outline(6.35,.92,.868,1.604,.013,.144,.008,edge,K)
 K(6.35,.086,.788,.014,.309,.014,bronze)
 K(6.35,1.746,.942,.017,.102,.068,edge)
 return {face:[268,-41.565,-31.035],top:2.394,lights:2}
}
