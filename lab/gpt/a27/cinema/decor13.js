// Furniture for 13F–17F. Authoring plan uses X and NORTH distance (-Z), in metres.
// Heading zero faces south, +pi/2 faces east. All heights refer to finished floor.
function upperDecor13(C,f,data){
 if(f<13||f>17)return
 C.layer('slice')
 const T=C.THREE,H=data.h,{sin,cos,PI,abs,min,max,round}=Math,N=PI,E=PI/2,W=-E,S=0,pm=[-1,1]
 const at=(x,y,a,u=0,v=0)=>[x+u*cos(a)+v*sin(a),y+u*sin(a)-v*cos(a)]
 const place=(x,y)=>[x-260,18+y]
 const B=(x,y,h,w,d,t,c,a=0)=>C.box(...place(x,y),H+h,w,d,t,c,a)
 const D=(x,y,h,r,t,c,n=10,q=r)=>C.cyl(...place(x,y),H+h,r,t,c,n,q)
 const L=(x,y,h,w,d,s=.22)=>C.light(...place(x,y),H+h,w,d,'#ffcf8a',s)
 const A=(x,y,w,d,a=0,h=.033,s=.54)=>{let m=C.ao(...place(x,y),H+h,w,d,s);m.rotation.z=a;return m}
 const sign=(x,y,h,w,t,a,s,c,b)=>C.text(s,...place(x,y),H+h,w,t,a,c,b)
 const offset=(x,y,a)=>(u,v,h,w,d,t,c,r=0)=>B(...at(x,y,a,u,v),h,w,d,t,c,a+r)
 const gold='#B89B6A',walnut='#6B4A33',oak='#C8AE86',cream='#F2F0EB',birch='#DCC7A3',steel='#C9CBCC',ink='#212327',white='#F4F3EF',cherry='#8E4B32',green='#3E4A3D',navy='#26375A'
 const glow=C.glow('#FFE1AA',1.05),fire=C.glow('#FF9940',1.26),ivory=C.glow('#FFEFDC',1.05)
 // R19: upper retail
 const R19high=C.upper19
 const M=C.decorMetrics={floor:f,counters:{},seats:{},totalSeats:0}
 const tick=(k,n=1)=>M.counters[k]=(M.counters[k]||0)+n
 const seat=(k,n=1)=>{M.totalSeats+=n;M.seats[k]=(M.seats[k]||0)+n}
 const loc=(id,x,y,a,w,d)=>{if(C.decorAudit)C.decorAudit.push([id,x,y,a,w,d])}
 let seed=456+f
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Indexed horizontal rings: softly rolled upholstery, underside in local occlusion.
 const cache=new Map()
 // Subpixel details get an empty far range in pack11. Major silhouettes and
 // dishes survive the department-wide view; the model stays resident.
 const none=new T.BufferGeometry()
 for(let attr of ['position','normal'])none.setAttribute(attr,new T.Float32BufferAttribute([],3))
 const detail=o=>{o.userData.farGeo=none;return o}
 function mold(){
  const pos=[],rgb=[],ix=[]
  function ring(rows,color){
   const c=linear11(color);let start=pos.length/3,n
   rows.forEach(([z,x,y,w,d,r,light],j)=>{
    const prev=pos.length/3
    for(let [sx,sy]of [[1,1],[-1,1],[-1,-1],[1,-1]]){
     const points=r?[[sx*w/2,sy*(d/2-r)],[sx*(w/2-r),sy*d/2]]:[[sx*w/2,sy*d/2]]
     if(sx*sy<0)points.reverse()
     for(let [X,Y] of points){pos.push(x+X,z,y+Y);rgb.push(c.r*light,c.g*light,c.b*light)}
    }
    n=pos.length/3-prev
    if(j)for(let k=0;k<n;k++){let u=prev+k,v=prev+(k+1)%n;ix.push(u-n,u,v,v,v-n,u-n)}
   })
   let last=pos.length/3-n
   for(let k=1;k<n-1;k++)ix.push(start,start+k,start+k+1,last,last+k+1,last+k)
  }
  function roll(x,y,z,w,d,t,r,c,lean=0){
   r=min(r,w*.24,d*.24);const bevel=min(r*.68,t*.27)
   ring([[z,x,y,w-r,d-r,r*.55,.58],[z+bevel,x,y,w,d,r,.87],
    [z+t-bevel,x,y+lean,w,d,r,1.09],[z+t,x,y+lean,w-r,d-r,r*.55,1.12]],c)
  }
  function pole(x,y,z,w,d,t,c,u=0,v=0){ring([[z,x,y,w,d,0,.62],[z+t,x+u,y+v,w,d,0,.98]],c)}
  function bake(){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();return g
  }
  return {roll,pole,bake}
 }
 function stamp(id,x,y,h,a,build,inst=true){
  if(!cache.has(id))cache.set(id,[false,true].map(far=>{const m=mold();build(m,far);return m.bake()}))
  const [near,far]=cache.get(id),o=new T.Mesh(near,C.mtl('#FFFFFF'))
  o.position.set(x-260,H+h,-18-y);o.rotation.y=a;o.userData.farGeo=far
  if(inst)o.userData.cinemaSeat='r13'+id
  return C.add(o)
 }
 function chair(x,y,a,c,k,type='',scale=1){
  const desk=type==='office',high=type==='bar',lecture=type==='hall',w=lecture?.51:high?.45:desk?.49:.437,d=desk?.47:.43,t=high?.72:.445
  const leg=desk||lecture?ink:f===14||f===13?cream:high?gold:'#332C26'
  const o=stamp(type+c,x,y,0,a,({roll,pole},far)=>{
   if(far){pole(0,0,t-.09,w,d,.09,c);pole(0,-.19,t,w,.07,high?.24:.39,c);pole(0,0,0,.089,.09,t-.09,leg);return}
   roll(0,0,t-.084,w,d,.084,.052,c)
   roll(0,-.182,t+.035,w,.063,desk?.46:high?.23:.34,.062,c,-.065)
   for(let s of pm)pole(s*w*.36,-.178,t-.074,.022,.026,.204,leg,0,-.03)
   if(desk||high){
    pole(0,0,.055,.052,.052,t-.12,leg)
    if(high){
     pole(0,0,.018,.303,.303,.041,leg)
     pole(0,.16,.238,.3,.026,.022,gold)
     pole(0,.076,.238,.025,.16,.022,gold)
    }else{
     for(let s of pm){
      pole(0,s*.12,.009,.039,.26,.063,leg)
      pole(s*.12,0,.009,.26,.041,.063,leg)
      pole(s*.245,-.012,t,.043,.065,.164,leg)
      pole(s*.245,-.012,t+.16,.045,.215,.032,leg)
     }
    }
   }else for(let i of pm)for(let j of pm)pole(i*w*.42,j*.184,.011,.027,.026,t-.082,leg,-i*.021,-j*.034)
  },f!==16||type==='bar'||c==='#E4DCCD')
  o.scale.setScalar(scale);seat(k);loc('chair '+k,x,y,a,w*scale,.46*scale);A(x,y,.95*scale,.78*scale,a)
 }
 function sofa(x,y,a,w,d,n,c,key,k,arms=true){
  loc(key,x,y,a,w,d);tick(key);seat(k,n);A(x,y,w*1.56,d*1.8,a)
  const p=offset(x,y,a),pad=arms?.116:.022,t=d<.58?.7:.85
  stamp('sofa'+[w,d,c,n,arms],x,y,0,a,({roll,pole},far)=>{
   if(far){pole(0,0,.008,w,d,.422,c);pole(0,-d*.38,.4,w,d*.22,t-.4,c);return}
   pole(0,0,.007,w-.16,d-.15,.21,ink)
   roll(0,0,.197,w-.04,d-.04,.144,.056,c)
   const width=(w-pad*2)/n
   for(let i=0;i<n;i++){
    const u=width*(i-(n-1)/2)
    roll(u,.044,.316,width-.009,d-.127,.139,.064,c)
    roll(u,-d/2+.15,.371,width-.016,.181,t-.373,.06,c,-.062)
   }
   if(arms)for(let i of pm)roll(i*(w-pad)*.5,0,.213,pad,d,.436,.048,c)
  },false)
  p(0,0,.128,w-.135,d-.135,.031,gold)
  if(f===17&&arms&&w>1.9){
   for(let i of pm){
    const [U,V]=at(x,y,a,(w*.5-.382)*i,-.076)
    const cushion=stamp('pip'+i,U,V,.443,a-.13*i,({roll},far)=>{
     if(far)return
     roll(0,0,0,.39,.175,.365,.07,i===1?'#B89B6A':'#8C7A66',-.123)
    },false)
    cushion.rotation.order='YXZ';cushion.rotation.z=-i*.12
   }
  }
  if(key==='booth'){
   for(let i=0;i<8;i++)detail(p(-.704+i*.2,-.11,.469,.012,.011,.305,walnut))
  }
 }
 function bench(x,y,a,w,c,k,back=true,n=3){
  let p=offset(x,y,a);seat(k,n);tick('bench');loc('bench',x,y,a,w,.44)
  A(x,y,w*1.52,.95,a)
  p(0,0,.39,w,.414,.065,c)
  for(let s of pm){p(s*w*.37,0,.02,.064,.34,.37,ink);if(back)p(s*w*.37,-.187,.421,.04,.034,.31,ink)}
  if(back)p(0,-.174,.514,w,.065,.254,c)
 }
 function table(x,y,a,w,d,c,leg=ink,t=.755){
  const p=offset(x,y,a);loc('table',x,y,a,w,d)
  A(x,y,w*1.82,d*1.86,a)
  p(0,0,t-.049,w,d,.049,c);p(0,0,t-.066,w-.033,d-.036,.018,f>=16?gold:walnut)
  if(w<.9||t<.6){
   D(x,y,.009,.192,.055,leg);D(x,y,.045,.036,t-.094,leg,8)
  }else for(let u of pm)for(let v of pm)p(u*(w/2-.089),v*(d/2-.079),.01,.041,.041,t-.072,leg)
 }
 function lcd(x,y,a,h=.755){
  let p=offset(x,y,a)
  p(0,0,h,.26,.136,.023,ink);p(0,0,h,.054,.059,.228,ink)
  p(0,0,h+.16,.558,.042,.32,ink)
  p(0,.024,h+.176,.534,.008,.29,C.glow('#536879'))
  if(f===15){
   // A low-contrast dashboard with no fictitious names or readable text.
   const [u,v]=at(x,y,a,0,.029)
   C.label('desk'+Math.floor((x+y)%4),...place(u,v),H+h+.32,.528,.286,a,(g,w,z)=>{
    g.fillStyle='#9baeb6';g.fillRect(0,0,w,z)
    g.fillStyle='#526473';g.fillRect(0,0,w,z*.117)
    g.fillStyle='#dedfdd';g.fillRect(w*.045,z*.176,w*.91,z*.77)
    g.fillStyle='#829394'
    for(let i=0;i<5;i++)g.fillRect(w*.084,z*(.253+.113*i),w*(.15+rand()*.22),z*.05)
    for(let i=0;i<6;i++){let n=.158+rand()*.425;g.fillStyle=i%2?'#57867c':'#ad845e';g.fillRect(w*(.493+.067*i),z*(.815-n),w*.044,z*n)}
   })
  }
  p(-.068,.331,h,.415,.142,.023,'#434548')
  p(.22,.33,h,.066,.093,.025,ink)
 }
 function lamp(x,y,h,style='table'){
  const hanging=style==='pendant',r=hanging?.216:style==='floor'?.24:.117
  if(hanging){C.layer('sliceLid');D(x,y,h+.18,.012,3.04-h,gold,6)}
  else{D(x,y,h,r*.7,.022,gold,12);D(x,y,h,.014,style==='floor'?r*5.4:r*3,gold,6);h+=(style==='floor'?r*5.12:r*2.36)}
  D(x,y,h,r,r*1.09,hanging?gold:glow,12,r*.55)
  D(x,y,h-.015,r*.95,.024,ivory,12)
  if(hanging)C.layer('slice')
  L(x,y,style==='table'?.446:.04,r*11,r*11,.34);tick(style+'Lamps')
 }
 function plant(x,y,t=1.4){
  tick('plant');A(x,y,1.3,1.3);loc('plant',x,y,0,.46,.46)
  D(x,y,.01,.174,.405,cream,12,.23);D(x,y,.414,.22,.013,walnut,10)
  D(x,y,.41,.032,t*.57,walnut,6,.013)
  const pos=[],rgb=[],ix=[]
  const twigs=f===17?24:12
  for(let i=0;i<twigs;i++){
   const a=2.4*i,r=.204+rand()*.179,h=.488+(t-.62)*i/twigs
   let [u,v]=at(x,y,a,r*.86)
   C.bar(...place(x,y),H+min(h,.409+t*.54),...place(u,v),H+h+.162,.011,walnut,4)
   for(let j=0;j<10;j++){
    const b=a+j*2.17,l=.078+rand()*.092,p=rand()*.15,q=rand()*.126
    const [X,Y]=at(u,v,b,p*.46-.046,q*.56),z=h+.104+rand()*.134,k=pos.length/3
    const color=linear11(['#7E8A5A','#5A7840','#6F8F4E','#4E6B3A'][j%4])
    for(let [dx,dy,dz] of [[0,0,0],[l*.48,.036,.043],[l,0,.01+q],[l*.48,-.036,.041]]){
     pos.push(X-x+dx*cos(b)-dy*sin(b),z+dz,-Y+y-dx*sin(b)-dy*cos(b))
     const s=.65+dz*3.6;rgb.push(color.r*s,color.g*s,color.b*s)
    }
    ix.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals()
  const o=new T.Mesh(g,C.mtl('#ffffff'));o.position.set(x-260,H,-y-18);C.add(o)
 }


 function lock(x,y,a,cols,base=0){
  const w=.3*cols,p=offset(x,y,a)
  loc('locker',x,y,a,w,.5);tick('locker',cols*4)
  // R19.5. Door panels, catches and the two vents are separate solids.
  // Keep the pre-existing serial labels on their own thin transparent decal.
  p(0,0,.011,w,.459,1.458,'#757B7E')
  p(0,0,.018,w-.04,.485,.064,ink)
  for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
   const u=(i-(cols-1)/2)*.3,b=.09+.34*(3-j)
   stamp('C195locker'+((j+i)%3),...at(x,y,a,u,.232),b,a,({pole},far)=>{
    pole(0,.007,.004,.295,.024,.332,(j+i)%3?'#D7D7D3':'#C7D0CB')
    pole(.106,.028,.145,.031,.021,.058,ink)
    if(!far)for(let z of [.058,.079])pole(0,.021,z,.138,.004,.006,'#757C80')
   })
  }
  C.label('locker'+cols+'/'+base,...place(...at(x,y,a,0,.254)),H+.77,w,1.36,a,(g,u,v)=>{
   g.clearRect(0,0,u,v)
   const dx=u/cols,dy=v/4
   for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
    const X=i*dx,Y=j*dy
    g.fillStyle='#576065';g.fillRect(X+dx*.29,Y+8,dx*.42,16)
    g.fillStyle='#f3f1ea';g.font='bold 13px Arial';g.textAlign='center';g.fillText(String(base+j*cols+i+1).padStart(3,'0'),X+dx*.5,Y+20)
   }
  })
  A(x,y,w*1.44,1.02,a)
 }
 function queue(x,y,a,width,len){
  tick('queue');loc('queue',x,y,a,width+.218,len+.218)
  const n=Math.ceil(len/1.6),p=offset(x,y,a)
  for(let j of pm){
   for(let i=0;i<=n;i++){
    const [u,v]=at(x,y,a,j*width/2,len*(i/n-.5))
    D(u,v,.009,.134,.064,ink,8);D(u,v,.06,.028,.847,gold,7)
    D(u,v,.85,.044,.08,ink,7);A(u,v,.47,.47)
   }
   p(j*width/2,0,.842,.016,len,.056,navy)
  }
 }
 function cabinet(x,y,a,w,d,t,c,top,legs=false){
  const p=offset(x,y,a),n=max(1,round(w/.56))
  loc('counter',x,y,a,w,d);A(x,y,w*1.48,d*1.68,a)
  p(0,0,0,w-.095,d-.124,.123,ink)
  p(0,0,.105,w-.075,d-.076,t-.174,c);p(0,0,t-.082,w,d,.082,top)
  for(let j=0;j<n;j++){
   const u=(j+.5-n/2)*(w-.08)/n
   if(legs)p(u,d*.5-.035,t-.26,.194,.029,.038,gold)
   if(j)p(u-(w-.08)/n*.5,d*.5-.038,.114,.01,.006,t-.201,ink)
  }
 }
 function pantry(x,y,a,w){
  cabinet(x,y,a,w,.6,.91,oak,white,true);const p=offset(x,y,a)
  p(-w*.24,0,.91,.56,.41,.335,steel);p(-w*.24-.034,.21,.952,.427,.021,.247,ink)
  p(w*.23,0,.91,.404,.334,.47,ink);p(w*.23,.182,1.13,.33,.088,.208,steel)
  D(...at(x,y,a,w*.23,.225),.91,.069,.128,white)
  tick('pantry')
 }
 function stage(){
  // Reference drop is 6 × 3.4 m, its bottom 1.2 m above the deck datum.
  // Overhead roller hides the 1 m surplus above the 3.6 m finish line.
  B(300,57.946,0,15.88,3,.6,'#1F1F20');tick('stage')
  for(let s of pm){
   for(let i=0;i<3;i++)B(300+s*7.13,55.958+.164*i,0,1.21,.24,.149*(i+1),ink)
   for(let j=0;j<16;j++){
    const x=300+s*(3.22+j*.298)
    D(x,59.253,.6,.18,2.97,'#1E2A44',8)
    B(x,59.376,.6,.34,.055,3,navy)
   }
   for(let j=0;j<6;j++)for(let u of [.524,6.91]){
    const x=300+s*u,y=50.57+j*.95
    B(x,y,.042,.05,.135,.014,glow);L(x,y,.047,.32,.36,.36)
   }
  }
  const screenHeight=2.36
  B(300,59.54,1.16,6.1,.074,screenHeight+.065,ink)
  B(300,59.5,1.2,6,.031,screenHeight,C.glow('#F2F2F0',.84))
  C.bar(...place(296.959,59.49),H+3.554,...place(303.041,59.49),H+3.554,.039,steel,8)
  M.stageScreen={width:6,drop:3.4,exposed:screenHeight,media:'not supplied'}
  sign(300,59.476,2.4,3.2,.52,S,'문화홀',navy,null)
  B(297.62,57.52,.602,.45,.373,.985,cherry);B(297.62,57.52,1.568,.6,.5,.065,walnut)
  D(297.46,57.62,1.62,.014,.299,ink,6);D(297.46,57.62,1.91,.036,.068,ink,6);tick('lectern')
  C.layer('sliceLid')
  B(300,53.96,3.05,.436,.362,.142,steel)
  B(300,53.96,3.17,.056,.068,.42,ink)
  for(let y of [55.95,57.32]){
   B(300,y,3.415,12,.091,.082,ink)
   for(let d of [-5,-2,2,5]){
    D(300+d,y,3.207,.14,.22,ink,10,.094)
    D(300+d,y,3.19,.117,.021,ivory,10)
    L(300+d,57.73,.625,3.13,1.81,.24)
    tick('stageSpots')
   }
  }
  C.layer('slice')
  for(let s of pm)for(let i=0;i<12;i++)for(let j=0;j<6;j++)chair(300+s*(.859+i*.516),50.57+j*.95,N,navy,'hall','hall')
 }
 function culture(){
  stage()
  for(let x of [287.6,312.4]){
   for(let q of pm)B(x+.45*q,50.455,.036,.027,3.808,.003,gold)
   B(x,52.36,.036,.924,.027,.003,gold);tick('elevatorQueue')
  }
  // A room-side pocket keeps each accordion screen entirely clear of the plan opening.
  for(let [x,y,s] of [[274.5,43.55,-1],[274.5,33.74,-1],[274.5,26.02,-1],[325.5,26.02,1],[325.5,33.5,1]]){
   B(x+s*.139,y-.12,2.354,.105,2.15,.057,steel)
   for(let i=0;i<4;i++)B(x+s*.185,y-.964-i*.056,.075,.167,.041,2.278,i%2?oak:birch,i%2?.12:-.12)
   tick('foldingScreen')
  }
  // Foldable class tables: four people each. Grouped to preserve a free approach.
  function lesson(x,y,a,k){
   table(x,y,a,1.2,.50,'#D2B48C',steel);tick('foldingTable')
   const p=offset(x,y,a)
   for(let s of pm){
    // Folded course sheets and a pencil. No supplementary text.
    const u=s*.293,q=.138*s,b=(rand()-.5)*.127
    detail(p(u,q,.755,.221,.165,.007,s<0?navy:green,b))
    detail(p(u+.003,q,.762,.215,.16,.009,white,b))
    detail(p(u+s*.135,q,.755,.011,.164,.011,walnut,b+.06))
    if(s<0)detail(p(-.477,-.111,.755,.057,.069,.101,steel))
    for(let v of pm)detail(p(s*.38,v*.185,.495,.295,.016,.024,steel))
   }
   for(let i of pm)for(let j of pm)chair(...at(x,y,a,.313*i,.498*j),a+(j===1?N:0),white,k)
  }
  for(let i=0;i<3;i++)for(let s of pm)lesson(266.78+s*1.056,44.85+i*1.83,0,'class1')
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)for(let s of pm)lesson(300+s*(34.33-2.55*i),29.64+2.294*j,0,s===1?'class3':'class2')
  for(let i=0;i<2;i++){
   lesson([327.671,334.167][i],26.231,0,'class4')
   const x=[265.854,271.925][i],y=26.192
   cabinet(x,y,0,2,1,.884,steel,'#EDEBE6',true);tick('island')
   for(let s of pm){
    for(let j of pm)chair(x+j*.448,y+s*.75,s===1?S:N,white,'cooking')
    D(x-.435,y+s*.2,.885,.146,.014,ink,12)
   }
   B(x+.464,y,.884,.613,.55,.018,steel);B(x+.464,y,.897,.54,.46,.009,'#707477')
   for(let s of pm){
    detail(D(x-.435,y+s*.2,.901,.118,.078,steel,10,.126))
    detail(D(x-.435,y+s*.2,.98,.107,.008,ink,10))
    detail(B(x-.619,y+s*.2,.942,.159,.037,.028,ink))
    detail(D(x-.31,y+s*.402,.884,.025,.02,ink,6))
    detail(B(x+.001,y+s*.236,.884,.216,.276,.026,oak))
    detail(B(x+.001,y+s*.236,.91,.043,.201,.018,walnut,.19))
    detail(D(x+.001,y+s*.125,.91,.037,.036,walnut,8))
   }
   D(x+.807,y,.885,.022,.26,steel,7)
   B(x+.717,y,1.124,.19,.031,.03,steel)
   C.layer('sliceLid');B(x,y,2.55,1.74,.14,.065,ivory);C.layer('slice')
  }
  for(let [x,y,a] of [[268.82,47.51,W],[268.45,38.81,S],[331.6,38.81,S],[333.94,28.54,S]]){
   const p=offset(x,y,a);p(0,0,.792,3.18,.052,1.256,steel);p(0,.03,.824,3.12,.03,1.2,white)
   p(0,.07,.765,3.185,.16,.05,steel)
   p(0,.017,.826,3.09,.079,1.192,'#E9ECE7')
   for(let s of pm)p(s*.87,.1,.815,.17,.04,.03,s===1?navy:cherry)
   for(let u of [-1.36,-1.216,-1.07])p(u,.067,1.874,.087,.023,.087,u===-1.216?gold:green)
  }
  // Leave a continuous staff aisle and two end entries. The curved return
  // is part of the reception furniture, independent of the cut wall.
  const desk=332.56
  cabinet(desk,47.14,E,3,.7,.954,cherry,cream);tick('reception')
  lcd(desk-.1,47.9,W,.954)
  for(let j=0;j<29;j++)B(desk+.33,45.748+j*.099,.12,.028,.027,.754,walnut)
  for(let i=-1;i<=1;i++)lamp(desk,47.14+i,2.18,'pendant')
  for(let j=-7;j<=7;j++){
   const u=j*.224,x=331.105+.049*u*u,a=E-Math.atan(.098*u)
   B(x,47.14+u,.008,.224/Math.sin(a)+.002,.092,2.282,cherry,a)
   for(let z of [.08,2.26])B(x,47.14+u,z,.225/Math.sin(a),.095,.024,gold,a)
  }
  B(331.19,47.14,1.223,.032,1.948,.877,navy)
  sign(331.208,47.14,1.9,1.29,.207,E,'AN’S   /   13F',cream,navy)
  sign(331.208,47.14,1.52,1.721,.404,E,'문화센터 안내\n강좌 시간표   ·   문화홀',white,navy)
  tick('receptionScreen')
  queue(333.65,46.79,0,.9,4.04)
  lock(331.302,50.63,E,10)
  // Equal pitch along the curve. Orient the back to the chord joining
  // the two feet at the inside face of the perimeter lining.
  for(let [x,y,a] of [[335.469,45.035,-1.51716],[335.196,47.123,-1.36311],[334.593,49.117,-1.19225],[333.683,50.942,-1.0242]])sofa(x,y,a,2,.5,4,'#E4DCCD','waitingBench','waiting',false)
  for(let [x,y]of [[292.57,48.04],[307.43,48.04],[267.86,51.61],[264.67,28.09],[335.55,27.92],[332.12,52.43]])plant(x,y)
 }
 function hallBench(two){
  for(let s of pm)for(let x of (two?[9.4,15.4]:[15.4]))bench(300+s*x,47.872,N,1.8,birch,'elevator')
 }
 function canteen(){
  cabinet(294.58,55.22,E,8,.8,.91,steel,white,true);tick('serving')
  cabinet(294.89,48.235,N,3,.8,.91,steel,white);tick('returns')
  queue(295.55,55.22,S,.9,6.54)
  for(let i=0;i<9;i++){
   const y=52.19+i*.754
   B(294.55,y,.91,.5,.622,.026,steel)
   const dishes=['#A0652F','#7E8A5A','#B5653F','#F1EBDF','#934628'],c=dishes[i%5]
   B(294.55,y,.936,.424,.528,.015,c)
   for(let j=0;j<14;j++){
    const U=294.55+(rand()-.5)*.336,V=y+(rand()-.5)*.44
    detail(B(U,V,.95,.057+rand()*.044,.04,.01+rand()*.023,j%4?c:dishes[(i+2)%5],rand()*3.1))
   }
   detail(B(294.727,y+.2,.97,.274,.029,.024,steel,.566))
  }
  B(294.722,55.22,1.37,.268,7.89,.054,steel)
  B(294.722,55.22,1.35,.156,7.81,.02,ivory)
  for(let y of [51.36,53.94,56.52,59.08])B(294.75,y,.91,.035,.039,.46,steel)
  for(let y of [52.81,57.52]){
   cabinet(292.59,y,E,2.44,.678,.904,steel,steel,true);tick('dishRack')
   for(let j=0;j<4;j++)B(292.56,y,.89+.277*j,.47,2.42,.036,steel)
   for(let j of pm){
    B(292.46,y+j*1.154,.898,.041,.037,.89,steel)
    for(let n=0;n<3;n++)D(292.55,y+j*.53,.931+n*.277,.143,.122,white,10)
   }
   B(292.54,y+1.612,.009,.477,.49,1.135,cream);B(292.79,y+1.612,.71,.052,.37,.35,ink)
   D(292.54,y+1.612,1.139,.169,.38,'#9FB4BF',10);tick('waterCooler')
  }
  sign(294.98,55.22,1.581,1.33,.278,E,'식단표',white,ink)
  // 4 full rows of 5 plus a pair beside the south wall, clear of the central door.
  for(let [x,y]of [...Array.from({length:20},(_,i)=>[298.334+(i%5)*2.11,51.49+Math.floor(i/5)*2.355]),[297.938,48.94],[302.094,48.94]]){
   meal(x,y,0,'canteen',birch,'#9CAF94',4)
  }
  for(let s of [1,-1]){
   const mirror=x=>s===1?x:600-x,side=s===1?'west':'east'
   for(let [x,y,a]of [[264.954,46.054,E-.128],[265.34,48.142,E-.303],[268.38,45.93,W]]){
    sofa(mirror(x),y,s*a,2,.8,3,'#8FA08A','sofa','lounge')
   }
   for(let i=0;i<2;i++){
    const x=mirror(268.012),y=47.92+i*1.069,a=-s*E,p=offset(x,y,a)
    sofa(x,y,a,.8,1.4,1,'#7B7F84','recliner','massage')
    p(0,-.48,.578,.688,.34,.58,'#7B7F84');p(0,.554,.284,.62,.331,.281,'#7B7F84')
   }
   const tea=s===1?42.852:42.901
   pantry(mirror(268.216),tea,N-s*.23,2.4)
   for(let i=0;i<4;i++)chair(mirror(267.431+.5*i),tea+.976-.117*i,-.23*s,'#9CAF94','pantry')
   lamp(mirror(268.218),50.31,0,'floor');lamp(mirror(265.81),49.026,0,'floor')
   lock(mirror(264.502),34.26,E*s,20)
   lock(mirror(267.96),30.05,N,10,80)
   // A11. Two centre blocks with independent faces and a clear aisle
   // between the northern lobby door and eastern changing-room exit.
   for(const [k,axis] of [267.629,270.793].entries())for(const dir of pm)
    lock(mirror(axis+.251*dir),34.323,E*s*dir,17,120+k*136+(dir>0?68:0))
   bench(mirror(274.749),38.511,S,2.201,birch,'changing',true,4)
   bench(mirror(275.992),31.592,-E*s,2.13,birch,'changing',true,4)
   if(s===-1){
    cabinet(mirror(273.512),30.05,N,3,.5,.785,white,cream)
    B(mirror(273.512),29.849,.876,2.98,.05,1,'#A2BAC1')
    B(mirror(273.512),29.885,1.896,2.94,.073,.064,ivory)
    for(let j=0;j<4;j++)chair(mirror(272.467+j*.705),30.598,S,'#9CAF94','vanity')
   }
   if(s===1){
    cabinet(273.512,30.05,N,3,.5,.785,white,cream)
    B(273.512,29.849,.876,2.98,.05,1,'#A2BAC1');B(273.512,29.885,1.896,2.94,.073,.064,ivory)
    for(let j=0;j<4;j++)chair(272.467+j*.705,30.598,S,'#9CAF94','vanity')
   }
  }
  hallBench(true)
 }


 function book(x,y,a,sample=false){
  const p=offset(x,y,a),w=sample?1.2:.9,d=sample?.5:.4,t=1.475
  tick(sample?'samples':'bookcase');loc('bookcase',x,y,a,w,d)
  p(0,-d/2+.028,0,w,.051,t,walnut)
  for(let i of pm)p(i*(w/2-.024),0,0,.047,d,t,oak)
  for(let i=0;i<=4;i++)p(0,0,.03+i*(t-.08)/4,w,d,.046,oak)
  for(let j=0;j<4;j++){
   const num=sample?15:12, b=.077+j*(t-.08)/4, mix=(Math.floor(x*30)+j)%5
   for(let k=0;k<num;k++) {
    let u=(k-(num-1)*.5)*(sample?.071:.063),z=(mix+Math.floor(k*.33))%5
    stamp('bind195'+sample+z,...at(x,y,a,u,.014),b,a,({pole},far)=>{
     const w=sample?.068:.06,t=.269+.006*z,body=[white,'#718680','#68707D',navy,'#BC996E'][z]
     pole(0,0,0,w,.277,t,body)
     if(!far){
      pole(0,.141,.092,w*.81,.006,.161,cream)
      pole(0,.141,.034,.017,.006,.017,ink)
     }
    })
    tick('folder195')
   }
  }
  A(x,y,w*1.58,d*2,a)
 }
 function office(){
  const grey='#3C3F43'
  function desk(x,y,a,manager=false){
   const w=manager?1.8:1.4,d=manager?.8:.7,p=offset(x,y,a)
   table(x,y,a,w,d,manager?walnut:oak,white);tick(manager?'managerDesk':'teamDesk')
   chair(...at(x,y,a,0,d/2+.265),a+N,grey,manager?'manager':'staff','office')
   lcd(...at(x,y,a,-.05,-.154),a)
   p(w*.33,-.09,.016,.306,.45,.638,'#CFD2D3')
   for(let i=0;i<3;i++)p(w*.33,.148,.147+i*.171,.178,.022,.022,steel)
   p(-.482,.05,.76,.234,.315,.021,white,rand()*.1)
   if(rand()<.5)D(...at(x,y,a,.43,-.064),.76,.044,.108,cream,8)
  }
  function team(x,y,a){
   for(let i=0;i<5;i++)for(let j of pm)desk(...at(x,y,a,(i-2)*1.411,j*.379),a+(j>0?0:N))
   for(let j of pm){
    B(...at(x,y,a,j*1.804),.01,3.6,.05,1.19,'#9EA3A0',a)
    B(...at(x,y,a,j*1.804),1.19,3.6,.062,.017,oak,a)
    tick('divider')
   }
  }
  for(let s of pm){
   const m=x=>s>0?x:600-x
   team(m(267.039),48.058,s*(E-.147))
   team(m(267.95),36.773,S)
   // Shallow niches in the bottom team rooms leave the cargo entrance clear.
   for(let i=0;i<3;i++)book(m(268.55),45.69+i*.97,-s*E)
   for(let i=0;i<3;i++)book(m(265.063+i*.948),38.641,S)
   if(s===1)for(let i=0;i<4;i++)book(268.97+i*1.234,35.2,N,true)
   else{
    D(m(274.28),36.657,.704,.577,.046,oak,16)
    D(m(274.28),36.657,.02,.072,.684,steel)
   }
   pantry(m(268.076),s===1?42.89:42.944,N-.23*s,1.9)
   const X=m(269.52)
   B(X,42.726,.02,.62,.576,.991,steel);B(X,42.726,1.01,.63,.521,.106,ink)
   B(X,42.779,1.092,.596,.44,.117,white);tick('printer')
   plant(m(268.1),51.89,1.2)
  }
  // Free standing bookcase screen behind the manager's space.
  for(let i=0;i<4;i++)book(296.858,55.832+i*.92,W)
  desk(294.38,56.918,N,true)
  for(let j of pm)chair(294.38+.51*j,55.94,N,grey,'guest')
  table(302.486,56.274,0,6,1.4,walnut,ink);tick('largeMeeting')
  for(let j of pm){
   for(let i=0;i<9;i++)chair(302.486+(i-4)*.633,56.274+1.026*j,j===1?S:N,'#9EA3A0','board')
   chair(302.486+3.279*j,56.274,j===1?W:E,'#9EA3A0','board')
   B(302.486+j*1.267,56.274,.755,.445,.134,.014,steel)
  }
  for(let x of [295.94,304.06]){
   D(x,51.705,.698,.6,.057,walnut,18);D(x,51.705,.041,.073,.664,ink,8);D(x,51.705,.009,.294,.06,ink,12)
   A(x,51.705,2.5,2.5);tick('smallMeeting')
   for(let a of [S,N,E,W])chair(...at(x,51.705,a,0,.892),a+N,'#9EA3A0','small')
   sofa(x,48.266,N,2,.8,2,'#7B7F84','sofa','waiting')
   lamp(x+1.322,48.236,0,'floor')
  }
  for(let [x,y] of [[292.646,58.844],[307.252,58.833],[292.644,51.578],[307.236,51.655]])plant(x,y,1.2)
  hallBench(false)
  M.specSeats=M.totalSeats-M.seats.guest-M.seats.elevator
 }
 // Dishware: platter, ceramic plate with raised foot, folded cloth, glass and flatware.
 function setting(x,y,a,h=.755){
  const q=offset(x,y,a)
  q(0,0,h,.473,.309,.005,f===16?'#D9CDB8':'#8C7A66')
  D(x,y,h+.006,.097,.015,cream,10,.134)
  detail(D(x,y,h+.021,.098,.005,'#CFD2D3',10))
  if(R19high)R19high.meal(...place(x,y),a,h+.026)
  else detail(q(0,0,h+.026,.086,.167,.025,white,.102))
  for(let i of pm)detail(q(.171*i,.01,h+.007,.009,.198,.008,gold))
  detail(D(...at(x,y,a,.183,-.114),h+.006,.034,.084,'#9FB4BF',6,.04))
 }
 function meal(x,y,a,k,wood,c,n){
  const compactB197=k==='kairo'&&y<44
  table(x,y,a,n===4?1.2:.7,n===4?(compactB197?.63:.8):.7,wood,f===14?cream:ink)
  tick(k+'Tables'+n)
  for(let i of (n===2?[0]:pm))for(let j of pm){
   chair(...at(x,y,a,.306*i,(compactB197?.553:n===4?.668:.626)*j),a+(j>0?N:0),c,k)
   if(f>=16)setting(...at(x,y,a,.306*i,(compactB197?.155:n===4?.196:.169)*j),a+(j<0?N:0))
  }
  if(f>=16){
   detail(D(x,y,.755,.042,.118,gold,7,.029))
   detail(D(x,y,.871,.049,.064,glow,7,.036))
   L(x,y,.754,1.16,.72,.245)
  }
 }
 function bar(x,y,a,w,n,c,sushi=false){
  const p=offset(x,y,a),surface=sushi?'#E0CBA3':'#A88A4E'
  cabinet(x,y,a,w,.6,1.023,sushi?walnut:gold,surface)
  tick('barCounter')
  for(let i=0;i<n;i++){
   let u=w/n*(i+.5-n/2)
   chair(...at(x,y,a,u,.563),a+N,c,sushi?'sushi':'bar','bar')
   setting(...at(x,y,a,u,.065),a,1.023)
  }
  p(0,.267,.111,w-.1,.035,.024,glow);p(0,.274,.924,w-.051,.036,.022,glow)
  for(let i=0;i<w/.04-3;i++)detail(p(-w*.5+.072+i*.04,.258,.15,.014,.016,.75,sushi?oak:'#8C6A43'))
  for(let j=0;j<w;j++)L(...at(x,y,a,j+.5-w*.5,.381),.033,1.76,1.27,.25)
 }
 function backbar(x,y,a,w){
  const p=offset(x,y,a);tick('backbar')
  cabinet(x,y,a,w,.29,.914,walnut,gold,true)
  for(let i=0;i<=3;i++){
   const z=.93+i*.356;p(0,0,z,w,.29,.037,gold);p(0,.062,z-.016,w-.04,.112,.018,glow)
   if(i===3)break
   if(R19high){R19high.bottles(...place(x,y),a,w,z+.037,i);continue}
   for(let j=0;j<Math.floor(w/.147);j++){
    const [X,Y]=at(x,y,a,j*.147+.109-w/2,rand()*.088-.015),h=.113+rand()*.086,c=['#3E4A3D','#8E4B32','#9FB4BF','#C8AE86'][Math.floor(4*rand())]
    D(X,Y,z+.039,.045,h,c,6,.046)
    detail(D(X,Y,z+.039+h,.022,.059,c,6,.014))
    detail(D(X,Y,z+.074,.046,.062,cream,6))
   }
  }
 }
 function pass(x,y,a,low=false){
  tick(low?'sushiGate':'swingDoor')
  const p=offset(x,y,a),w=low?.7:.9,t=low?.869:2.049
  p(0,0,.048,w,.08,t,walnut)
  if(!low)for(let i of pm){
   p(0,i*.045,1.256,.314,.018,.508,steel)
   p(0,i*.057,1.286,.264,.014,.45,'#9FB4BF')
   p(w*.34,i*.054,.905,.067,.017,.347,gold)
  }
 }
 function kitchen(x,y,a,w){
  const p=offset(x,y,a)
  cabinet(x,y,a,w,.69,.956,steel,steel,true);tick('kitchen')
  p(-w*.36,0,.956,w*.245,.548,.034,ink)
  for(let i=0;i<12;i++)p(-w*.468+i*.098,0,.99,.022,.536,.024,steel)
  const hood=-w*.36+(f===16?.237:0)
  p(hood,0,1.948,1.452,.755,.245,steel)
  p(hood,.278,1.915,1.346,.085,.033,ivory)
  p(-w*.08,.327,.182,.987,.031,.513,ink);p(-w*.08,.37,.693,.942,.076,.034,steel)
  p(.189*w,.009,.956,.835,.527,.032,'#7B7F84')
  D(...at(x,y,a,.19*w,-.252),.971,.027,.295,steel,6);p(.19*w,-.109,1.226,.045,.313,.035,steel)
  p(.39*w,0,.955,.908,.697,1.063,steel);p(.46*w,.39,1.091,.032,.063,.754,white)
 }
 function plate(x,y,a,name,menu=true){
  // retailSigns195 now places the lettering on the actual door. Keep the freestanding menu.
  tick('brandSign')
  if(menu){
   const [u,v]=at(x,y,a,name==='NOCTA'?.607:0,.328)
   // A slimmer frame respects the 16F return beside the service cabinet.
   B(u,v,.009,.478,.318,.071,ink,a)
   B(u,v,.067,.047,.046,.705,gold,a)
   B(u,v,.554,.896,.067,.502,walnut,a)
   B(u,v,.567,.87,.071,.477,gold,a)
   R19high.frame(...place(u,v),a).art(f+'F_'+name+'_메뉴판',0,.037,.805,.85,.46)
   tick('menuBoard')
  }
 }


 function pizza(x,y,a){
  tick('oven')
  const p=offset(x,y,a)
  D(x,y,.016,.799,.878,'#8A4B33',16);D(x,y,.889,.84,.081,steel,16)
  const g=new T.SphereGeometry(.798,20,8,0,PI*2,0,PI/2)
  const o=new T.Mesh(g,C.mtl('#B5653F'));o.position.set(x-260,H+.966,-18-y);C.add(o)
  D(x,y,1.68,.212,1.268,steel,12)
  p(0,.753,.956,.846,.114,.428,ink)
  for(let i=0;i<11;i++){
   let z=PI*i/10,u=.449*cos(z),v=.428+.26*sin(z)
   let m=p(u,.74,.926+v,.147,.22,.114,'#8E4B32');m.rotation.order='YXZ';m.rotation.z=z-PI/2
  }
  p(0,.822,.959,.717,.061,.083,fire)
  for(let j=0;j<7;j++)D(...at(x,y,a,(j-3)*.083,.828),1.04,.064,.064+.189*rand(),j%2?fire:glow,5,.007)
  L(...at(x,y,a,0,.928),.044,2.27,2,.428)
 }
 function restaurants(){
  // SORAE: kitchen X292–297, Z −56…−51.3, bronze reveal surrounding the pass.
  const linen='#E4DCCD',ash='#B89F7C'
  for(let j=0;j<8;j++)meal(293.36+1.896*j,58.692,0,'sorae',ash,linen,2)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)meal(298.828+i*2.384,51.1+j*2.57,0,'sorae',ash,linen,4)
  cabinet(296.544,53.681,E,5,.8,.984,steel,'#3A3A38')
  kitchen(292.636,53.674,E,4.517)
  for(let j of pm)B(296.54,53.681+j*2.306,.973,.604,.347,1.957,'#EDE6D6')
  B(296.54,53.681,2.339,.593,4.351,.588,'#EDE6D6')
  B(296.46,53.681,2.285,.159,4.183,.052,ivory)
  // SORAE service entry and separate staff hatch belong to plan197.
  queue(304.58,48.48,E,.9,4.25)
  plate(301.951,47.429,S,'SORAE')
  // FORNELLA: refectory on south side, oven inside the curved western edge.
  for(let [x,y,a] of [[269.518,41.623,0],[265.619,43.61,0]]){
   meal(x,y,a,'fornella',white,'#6E7350',4);lamp(x,y,2.068,'pendant')
  }
  meal(271.449,41.623,0,'fornella',white,'#6E7350',2)
  lamp(271.449,41.623,2.068,'pendant')
  sofa(268.46,47.18,W,4,.6,6,'#6E7350','banquette','fornella',false)
  for(let i=0;i<3;i++)lamp(268,45.884+i*1.248,2.206,'pendant')
  pizza(265.706,47.469,E-.38)
  cabinet(265.345,46.035,E+.04,.970,.744,.906,steel,cream)
  R19high.pizza(...place(265.345,46.035),E+.04,.906)
  // FORNELLA receiving and service entries rendered by the section.
  queue(274.104,40.43,E,.9,3.614)
  plate(273.611,44.447,S,'FORNELLA')
  // KAIRO: separate receiving and dispatch for the open counter.
  bar(333.207,47.086,W,4.16,4,navy,true)
  B(335.08,46.116,.993,.365,.592,.018,ink)
  B(335.08,46.116,1.011,.314,.541,.012,steel)
  D(335.24,46.116,1.0,.017,.259,steel,7)
  B(335.146,46.116,1.221,.212,.031,.034,steel)
  for(const y of [46.885,47.294,47.715]){
   B(335.056,y,.986,.349,.321,.052,ink)
   B(335.056,y,1.038,.301,.278,.011,'#B6A079')
   B(335.056,y,1.049,.284,.261,.016,steel)
  }
  cabinet(335.067,46.682,W,3.131,.491,.978,steel,'#E0CBA3',true)
  // KAIRO north staff gate and south delivery entrance are on the floor sheet.
  C.layer('sliceLid');B(333.116,47.086,2.189,.104,4.12,.06,ivory);for(let s of pm)D(333.116,47.086+1.67*s,2.246,.009,.75,ink,5);C.layer('slice')
  for(let [x,y,a]of [[326.355,43.59,E],[327.943,43.79,E],[332.253,51.482,E]]){
   meal(x,y,a,'kairo','#E0CBA3',navy,4);lamp(x,y,2.097,'pendant')
  }
  // Floor-numbered waiting position. Keep the shared portal free of posts.
  tick('queueInlay198')
  for(let i of [-1,1])B(330.58,43.97+i*.32,.008,.93,.034,.004,gold)
  // Keep the second queue out of the lift-head exclusion and the receiving aisle.
  plate(327,44.467,S,'KAIRO')
  bar(331.714,40.505,N,1.626,2,'#6B2737')
  backbar(331.714,40.018,N,1.70)
  sofa(327.778,40.11,N,2.208,.546,4,'#6B2737','banquette','bar',false)
  for(let s of pm)table(327.778+s*.559,40.81,0,.642,.441,walnut,ink,.45)
  plate(331.609,42.495,N+.242,'NOCTA',false)
  R19high.frame(...place(331.732,40.166),N).art('16F_NOCTA_메뉴판',0,.02,2.398,.85,.46)
  tick('menuBoard')
  // Cove on the south frontage follows the actual arc rather than a false chord.
  for(let s of pm)for(let i=0;i<2;i++){
   const x=300+s*(8.661+i*7.184),n=i===0?43.99:43.015,a=N-s*(i?.182:.099)
   bench(x,n,a,1.8,ash,'waiting')
   B(...at(x,n,a,0,-.184),1.667,.29,.09,.27,gold,a)
   B(...at(x,n,a,0,-.129),1.698,.222,.036,.201,glow,a)
   L(x,n,.044,2.323,1.366,.221)
  }
  for(let [x,y]of [[292.529,57.159],[307.477,57.107],[297.378,48.447],[266.464,50.54],[273.93,43.916],[331.589,52.488],[282,45.998],[318,45.998]])plant(x,y,1.6)
 }
 function lounge(){
  const vel=green
  // One central pair viewed end-on, flanked by a pair on either side.
  const rug=(x,y,a)=>{
   D(x,y,.039,2.151,.017,gold,48)
   D(x,y,.056,2.051,.01,'#8C7A66',48)
   A(x,y,3.717,3.564,a,.057,.78)
  }
  for(let [x,y,a]of [[300,54.99,E],[295.466,54.835,S],[304.534,54.835,S]]){
   rug(x,y,a)
   for(let s of pm){
    sofa(...at(x,y,a,0,s*.479),a+(s===1?0:N),2.4,.95,2,vel,'velvetPairHalf','lounge')
   }
   table(...at(x,y,a,0,1.692),a,1.2,.6,walnut,gold,.447);tick('teaTable')
   lamp(...at(x,y,a,.396,1.688),.447)
  }
  for(let s of pm){
   sofa(300+s*7.464,54.967,-s*E,4,.7,6,vel,'wallSofa','lounge',false)
   for(let i=0;i<2;i++){
    const x=300+s*(1.878+i*3.779),n=58.792
    for(let v of pm)sofa(x+v*.799,n,-v*.214,1.243,.775,2,vel,'twinSeat','lounge')
    table(x,57.965,0,1.2,.6,'#D9CDB8',gold,.447);tick('teaTable')
    if(i===0||s===1)lamp(x+s*.379,57.966,.447)
    D(x,57.96,.447,.101,.049,cream,12,.129)
   }
  }
  cabinet(300,50.294,S,3,.8,1.013,gold,'#D9CDB8');tick('reception')
  for(let i=0;i<31;i++)B(298.61+i*.0926,49.93,.195,.021,.017,.636,'#A88A4E')
  lcd(300.656,50.211,N,1.013)
  R19high.frame(...place(300.656,50.211),N).art('17F_VIP_데스크화면',0,.031,1.334,.53,.29)
  for(let [x,y]of [[292.56,51.44],[307.44,51.44],[292.62,58.877],[307.514,58.877],[303.768,58.87],[296.232,58.87]])plant(x,y,1.8)
  M.loungeFurnitureCapacity=M.seats.lounge
  // R19.5 / EMBERLY. World X, north (-Z), in metres. Datum is the finished floor.
  const brick='#8A4B33',brass='#B89B6A',cognac='#A0652F',nut='#5A3E2B',stone='#393734'
  const plan=data.ember195,settings=[[265.55,48.04,S,4],[267.965,48.22,E,4],[270.148,48.46,S,4],[268.785,50.9,S,4],[269.565,53.692,E,4],[266.45,50.578,-.788,2],[270.665,51.115,S,2]]
  const ob=[],tables=[],places=[]
  function footprint(x,y,w,d,a=0){ob.push([x,y,w,d,a])}
  for(let [x,y,a,n] of settings){
   meal(x,y,a,'emberly','#AD8054',cognac,n)
   lamp(x,y,2.065,'pendant')
   footprint(x,y,n===4?1.2:.7,n===4?.8:.7,a)
   tables.push([x,y,n]);places.push([x,y,n])
   for(let i of (n===2?[0]:pm))for(let j of pm)footprint(...at(x,y,a,.306*i,(n===4?.668:.626)*j),.437,.46,a+(j>0?N:S))
  }
  // Seven stools and one free knee space. No stacked low/high top over that bay.
  for(const [x,w,h] of [[266.82,4.92,1.027],[269.939,1.314,.75]]){
   B(x,45.01,h-.067,w,.542,.067,nut)
   B(x,45.281,h-.041,w,.012,.024,brass)
   B(x,44.82,.065,w-.055,.092,h-.124,nut)
   footprint(x,45.01,w,.542)
   for(let end of pm)B(x+end*(w/2-.072),45.04,.02,.057,.357,h-.082,brass)
  }
  for(let j=0;j<7;j++){
   const x=264.741+.69*j;chair(x,45.647,S,cognac,'emberly','bar')
   setting(x,45.067,N,1.027);places.push([x,45.647,1]);footprint(x,45.647,.45,.46)
  }
  seat('emberly');places.push([269.939,45.739,1])
  for(let i=0;i<3;i++)L(265.46+i*2.04,45.2,.038,2.28,1.4,.21)
  // One checkout inside and a three-place bench outside. The full 3 m corridor stays clear.
  cabinet(271.8,45.2,S,.60,.9,.75,nut,oak,true)
  B(271.83,45.19,.75,.079,.09,.206,brass)
  B(271.83,45.194,.868,.305,.056,.179,ink)
  B(271.83,45.228,.886,.27,.014,.137,C.glow('#6B8186'))
  B(271.709,45.473,.75,.173,.169,.035,ink)
  footprint(271.8,45.2,.6,.9)
  sofa(273.45,45.005,N,1.818,.516,3,cognac,'bench','waiting',false)
  footprint(273.45,45.005,1.818,.516)
  M.specSeats=M.totalSeats-3
  // A flush menu and bronze entry plaque. No freestanding sign in the corridor.
  plate(272.453,46.55,E,'EMBERLY',false)
  C.groups.slice.children.slice(-2).forEach(o=>{o.position.y+=.67;o.userData.door195=true})
  for(let y of [45.62,47.48])B(272.453,y,.02,.071,.056,2.437,brass).userData.door195=true
  B(272.355,46.55,2.423,.11,1.846,.585,nut).userData.door195=true
  R19high.frame(...place(272.43,45.18),E).art('17F_EMBERLY_메뉴판',0,.015,1.427,.836,.458)
  tick('menuBoard')
  // Reuse the gear on the wall, with its maintenance face to the dining room.
  const service=(x,y,w,a)=>{
   const b=offset(x,y,a)
   b(0,0,.016,w,.108,1.001,brick)
   b(0,0,1.017,w,.17,.049,brass)
   b(0,0,.018,w,.118,.081,nut)
   for(let j=0;j<7;j++)detail(b(0,0,.194+j*.114,w,.11,.005,'#AA7056'))
   footprint(x,y,w,.108,a)
  }
  service(270.428,54.6,1.864,S)
  service(272.36,48.075,1.25,E)
  service(272.36,51.6,4,E)
  service(271.86,54.10,Math.SQRT2,-PI/4)
  // Door leaves swing toward +X. Service gate is half-height and the vestibule door is rated in the plan.
  const gates=[]
  for(const [x,y,full] of [[272.36,49.15,false],[275.2,48.80,true]]){
   let hi=full?2.206:1.013
   const pivot=new T.Group();pivot.position.set(x-260,H,-18-(y+.443));C.add(pivot,true)
   const leaf=(u,z,w,d,t,col)=>{
    const m=new T.Mesh(new T.BoxGeometry(),C.mtl(col));m.scale.set(w,t,d);m.position.set(u,z+t/2,.443);pivot.add(m)
   }
   leaf(0,.021,.061,.872,hi-.021,full?'#676B6B':nut)
   leaf(0,hi-.016,.07,.877,.028,full?steel:brass)
   leaf(0,.821,.133,.1,.125,steel)
   pivot.children.at(-1).position.z=.755
   if(full){
    B(x,y,hi+.019,.115,.927,.079,steel)
    for(let i of pm)B(x,y+i*.455,.012,.124,.023,hi,steel)
    C.layer('sliceLid');B(x,y,hi+.098,.10,.914,1.337,'#D2CBC3');C.layer('slice')
    sign(x+.037,y,1.509,.449,.116,E,'방화문',white,'#932A27')
    const label=C.groups.slice.children.at(-1);pivot.attach(label)
   }
   gates.push({x,y,pivot,setOpen(q){pivot.rotation.y=min(1,max(0,q))*E;C.wakeWC193?.()}})
  }
  // 45° pick-up and a separate return, each terminated on the customer side.
  const tray=offset(271.86,54.1,-PI/4)
  tray(0,-.012,1.066,1.40,.467,.048,steel)
  tray(0,.22,1.074,1.39,.034,.043,brass)
  for(let j of pm)tray(j*.68,0,1.114,.032,.044,.881,brass)
  tray(0,0,1.995,1.405,.276,.074,nut)
  tray(0,.034,1.965,1.378,.092,.03,glow)
  for(let u of [-.385,0,.385]){
   let q=at(271.86,54.1,-PI/4,u,.015)
   D(...q,1.114,.108,.026,white,12,.145)
   D(...q,1.14,.092,.053,'#985333',9,.069)
   detail(D(q[0]+.039,q[1]+.026,1.189,.041,.016,'#71924A',6))
  }
  L(271.58,53.87,.04,1.84,1.74,.262)
  B(272.355,48.035,1.066,.41,.727,.039,steel)
  for(let j=0;j<3;j++)D(272.327,48.14,1.106+j*.026,.111,.026,white,10,.146)
  // 0.60 × 0.60 m riser. No replacement for the old partition above the counter.
  const noFold195=C.groups.slice.children.length
  B(270.3,54.9,.025,.6,.6,2.579,'#736B5D');B(270.3,54.9,2.604,.6,.6,.024,brass)
  B(270.3,55.209,.267,.478,.021,.756,steel)
  footprint(270.3,54.9,.6,.6)
  // Cold preparation, dishwashing and hot equipment all face the working aisle.
  const unit=(x,y,a,w,d,h,c=steel)=>{
   cabinet(x,y,a,w,d,h,c,steel,true);footprint(x,y,w,d,a)
  }
  const wash=(x,y,a,w,n)=>{
   unit(x,y,a,w,.613,.859)
   const b=offset(x,y,a)
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    b(u,0,.86,w/n-.083,.413,.009,'#727E82')
    b(u,0,.869,w/n-.11,.347,.008,'#8F999B')
    D(...at(x,y,a,u,-.213),.859,.018,.282,steel,6)
    b(u,-.116,1.119,.027,.220,.021,steel)
   }
  }
  wash(274.788,47.95,W,.54,1)
  unit(274.765,49.625,W,.491,.602,.818,'#747C7B')
  B(274.765,49.625,.818,.309,.335,.05,ink)
  for(let y of [50.567,51.833]){
   unit(274.711,y,W,1.196,.74,1.901)
   B(274.328,y,1.532,.041,.394,.14,ink)
   B(274.282,y-.451,.68,.049,.033,.60,steel)
   B(274.312,y+.208,1.17,.03,.152,.062,navy)
  }
  unit(274.716,53.202,W,1.386,.747,.879)
  B(274.697,53.15,.879,.54,.78,.03,birch)
  wash(272.838,50.372,E,1.214,2)
  unit(272.84,51.408,E,.748,.653,.863)
  B(273.161,51.41,.238,.019,.63,.419,'#7B868E')
  unit(272.838,52.691,E,1.693,.65,.882)
  for(let i of [0,1,2])for(let j=0;j<=i+2;j++)detail(D(272.853,52.285+i*.39,.882+j*.027,.114,.027,white,10,.141))
  unit(272.209,54.456,-PI/4,1.203,.474,.883)
  unit(273.223,55.95,0,1.47,.616,.85)
  unit(271.019,54.959,S,.68,.417,.81,nut)
  for(let j=0;j<3;j++)detail(D(270.813+j*.20,54.924,.81,.082,.209,birch,8))
  unit(274.704,55.10,W,2.2,.737,.889,'#555859')
  B(275.103,55.10,.886,.112,2.238,1.251,brick)
  B(274.689,55.709,.89,.603,.882,.04,ink)
  for(let i=0;i<10;i++)detail(B(274.69,55.331+i*.084,.931,.58,.026,.031,steel))
  for(let i of pm)detail(D(274.712,54.947+i*.159,.894,.143,.027,ink,10))
  B(274.707,54.261,.892,.56,.394,.035,stone)
  B(274.687,55.10,1.976,.959,2.548,.239,steel)
  B(274.234,55.10,1.951,.029,2.339,.026,ivory)
  B(274.807,55.1,2.215,.555,1.15,.536,'#90999B')
  B(275.027,55.1,2.751,.356,1.136,.367,steel)
  B(275.104,55.1,2.721,.048,1.211,.426,ink)
  const fireWall=(x,n,a,kind)=>{
   const b=offset(x,n,a)
   b(0,.039,.395,.31,.074,.583,'#713731')
   D(...at(x,n,a,0,.14),.459,.09,.409,'#BC3428',9)
   b(0,.135,.871,.149,.077,.053,ink)
   sign(...at(x,n,a,0,.081),.988,.242,.092,a,kind,white,'#A5372A')
  }
  C.groups.slice.children.slice(noFold195).forEach(m=>{if(m.position.y>H+1.03)m.userData.door195=true})
  fireWall(272.298,48.544,W,'ABC')
  fireWall(274.088,47.665,N,'K')
  const meta195=M.ember195={area:plan.area,prepArea:plan.prepArea,tables,waiting:3,restaurant:M.seats.emberly,counter:8,places,clearance:[1.2,1.2,3],obstacles:ob}


  // Half-open kitchen, independent delivery and accessible entrance. X / north (metres).
  // Build the 10 cm grid on demand, never on the first frame. Ignore the stationary
  // furniture above-head parts. Callers open the appropriate gate before crossing.
  const circle=(x,y,r)=>{
   for(const [u,v,w,d,a]of ob){
    if(abs(x-u)>w+d+r||abs(y-v)>w+d+r)continue
    const X=abs((x-u)*cos(a)+(y-v)*sin(a)),Y=abs((v-y)*cos(a)+(x-u)*sin(a))
    if(max(0,X-w/2)**2+max(0,Y-d/2)**2<r*r)return false
   }
   return true
  }
  let cells195
  function route195(start,goal,role='guest'){
   const Wd=225,Ht=132,Sz=Wd*Ht,idx=(x,y)=>round((x-264)*10)+Wd*round((y-44.5)*10)
   const atCell=i=>[264+i%Wd*.1,44.5+Math.floor(i/Wd)*.1]
   const inside=(p,x,y)=>{let flag=false
    for(let j=0,k=p.length-1;j<p.length;k=j++)if((p[j][1]>y)!==(p[k][1]>y)&&x<(p[k][0]-p[j][0])*(y-p[j][1])/(p[k][1]-p[j][1])+p[j][0])flag=!flag
    return flag
   }
   if(!cells195){
    cells195=new Uint8Array(Sz)
    const walls=data.edges.filter(e=>e[0]<281&&e[5]!=='servery195')
    for(let k=0;k<Sz;k++){
     const [x,y]=atCell(k)
     if(!inside(data.plate[0],x-260,y+18)||y<44.91||x>286||x>275.16&&y>51.32||!circle(x,y,.223))continue
     if(walls.some(([u,Z,a,L,w])=>abs((x-u)*cos(a)+(y+Z)*sin(a))<L*.5+.22&&abs((x-u)*sin(a)-(y+Z)*cos(a))<w*.5+.22))continue
     cells195[k]=inside(plan.kitchen[0],x-260,y+18)?2:x>275.16&&y>47.6?3:1
    }
   }
   const a=idx(...start),b=idx(...goal),q=[a],prev=new Int32Array(Sz).fill(-1)
   const walk=k=>k>=0&&k<Sz&&!!cells195[k]&&(role==='staff'||(role==='supply'?cells195[k]>=2:cells195[k]===1))
   if(!walk(a)||!walk(b))return []
   prev[a]=a
   for(let i=0;i<q.length&&prev[b]===-1;i++){
    for(const j of [1,-1,Wd,-Wd]){
     const k=q[i]+j;if(!walk(k)||prev[k]!==-1)continue
     prev[k]=q[i];q.push(k)
    }
   }
   if(prev[b]===-1)return []
   const path=[]
   for(let k=b;k!==a;k=prev[k])if(k===b||prev[k]-k!==prev[prev[k]]-prev[k])path.push(atCell(k))
   path.push(atCell(a));return path.reverse()
  }
  // Actual table capacities, not a timer-driven counter. A reservation holds its slot
  // during return. Parties that cannot sit together in the alcove roam on this floor.
  const visitors=new Map(),taken=new Map(),slots=places.map(([x,y,size],i)=>({id:i,x,y,size}))
  let serial=0,current=0,last=0
  const queueEvents=new Set()
  function signal(p,phase){
   p.phase=phase
   for(const fn of queueEvents)fn({...p})
  }
  function arrange(){
   let benchFree=3
   for(const p of visitors.values()){
    if(p.phase==='seated'||p.phase==='return')continue
    const slot=slots.filter(s=>!taken.has(s.id)&&s.size>=p.size&&(!p.wheel||s.id===14)&&(!p.wheel?s.id!==14:true)).sort((a,b)=>a.size-b.size)[0]
    if(slot){
     current=p.number;taken.set(slot.id,p.number);p.slot=slot.id;p.goal=[271.51,46.55];p.seat=[slot.x,slot.y]
     signal(p,'return')
    }else{
     const wait=benchFree>=p.size&&!p.wheel
     if(wait)benchFree-=p.size
     const phase=wait?'bench':'roam'
     p.goal=wait?[274.02-(benchFree+(p.size-1)*.5)*.59,45.38]:[281.86,45.42]
     if(phase!==p.phase)signal(p,phase)
    }
   }
   paint()
  }
  function ticket(size=1,wheel=false){
   if(!Number.isInteger(size)||size<1||size>4||wheel&&size!==1)return null
   const p={number:++serial,size,wheel,phase:'new'}
   visitors.set(p.number,p);last=p.number;arrange();return {...p}
  }
  function arrive(n){const p=visitors.get(n);if(p?.phase!=='return')return false;p.goal=p.seat;signal(p,'seated');paint();return true}
  function leave(n){const p=visitors.get(n);if(!p)return false;taken.delete(p.slot);visitors.delete(n);signal(p,'left');arrange();return true}
  function snapshot(){return [...visitors.values()].map(p=>({...p}))}
  const screen=document.createElement('canvas');screen.width=512;screen.height=256
  const texture=new T.CanvasTexture(screen);texture.encoding=T.sRGBEncoding
  const display=new T.Mesh(new T.PlaneGeometry(.547,.274),new T.MeshBasicMaterial({map:texture}))
  display.position.set(14.334,H+1.31,-65.414);C.add(display,true)
  B(274.334,47.483,1.005,.623,.129,.498,stone)
  B(274.334,47.404,1.081,.347,.042,.046,ink)
  B(274.334,47.381,1.066,.211,.033,.047,cream)
  footprint(274.334,47.46,.64,.16)
  function paint(){
   let p=screen.getContext('2d'),rows=snapshot(),pending=rows.filter(v=>v.phase==='return')
   p.fillStyle='#20252a';p.fillRect(0,0,512,256);p.textAlign='center'
   p.fillStyle='#EFBD80';p.font='bold 52px "Malgun Gothic"';p.fillText('번호표  ·  '+String(last||1).padStart(3,'0'),256,75)
   p.fillStyle='#FAF3E8';p.font='bold 49px "Malgun Gothic"'
   p.fillText(pending.length?'호출  '+String(pending.at(-1).number).padStart(3,'0'):'대기  '+(rows.length-taken.size)+'팀',256,155)
   p.fillStyle='#F7CC91';p.font='bold 36px "Malgun Gothic"';p.fillText('번호 받기           입장',256,226)
   texture.needsUpdate=true;C.wakeWC193?.()
  }
  const api=C.ember195={ticket,arrive,leave,snapshot,onChange(fn){queueEvents.add(fn);return ()=>queueEvents.delete(fn)},route:route195,gates,locations:{ticket:[274.334,46.84],entrance:[272.36,46.55],pickup:[271.233,53.313],delivery:[275.2,48.8]},meta:meta195}
  paint()
  const bind=C.bindWC193,prevTick=C.tickWC193
  C.tickWC193=now=>{
   prevTick?.(now)
   const t=performance.now()
   for(const g of gates)if(g.animation){
    let u=(t-g.animation)/710
    if(u>=4){g.setOpen(0);g.animation=0;continue}
    const k=min(1,u,4-u);g.setOpen(k*k*(3-2*k))
   }
  }
  C.bindWC193=(canvas,getCamera,wake)=>{
   bind?.(canvas,getCamera,wake)
   const undo=C.unbindWC193
   let down=null
   function tap(e){
    if(!C.groups.slice?.visible||!C.scene.visible||e.isPrimary===false||e.wc193||(globalThis.PARKING&&globalThis.PARKING.floor?.C!==C)){down=null;return}
    if(e.type==='pointerdown'){down=[e.clientX,e.clientY,e.timeStamp];return}
    if(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>7||e.timeStamp-down[2]>550)return
    down=null
    const cam=getCamera(),r=canvas.getBoundingClientRect(),ppm=r.height*cam.zoom/(cam.top-cam.bottom)
    if(ppm<25)return
    const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(C.scene.matrixWorld)
    function match(x,y,h,R){
     const p=new T.Vector3(x-260,H+h,-18-y).applyMatrix4(vp)
     return abs(p.z)<1&&Math.hypot(r.left+(1+p.x)*r.width/2-e.clientX,r.top+(1-p.y)*r.height/2-e.clientY)<max(16,ppm*R)
    }
    if(match(274.334,47.414,1.31,.37)){
     const r=new T.Raycaster()
     const b=canvas.getBoundingClientRect()
     r.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
     const uv=r.intersectObject(display,false)[0]?.uv
     const p=snapshot().filter(x=>x.phase==='return').at(-1)
     if(p&&uv&&uv.x>.55&&uv.y<.4)arrive(p.number);else ticket()
    }else if(match(271.8,45.2,1,.33)){
     const p=snapshot().find(x=>x.phase==='seated');if(p)leave(p.number)
    }else for(const g of gates)if(match(g.x,g.y,.92,.37)){g.animation=performance.now();wake()}
   }
   canvas.addEventListener('pointerdown',tap,true);canvas.addEventListener('pointerup',tap,true)
   C.unbindWC193=()=>{canvas.removeEventListener('pointerdown',tap,true);canvas.removeEventListener('pointerup',tap,true);undo?.();texture.dispose();queueEvents.clear()}
  }


  // R19.3 • SE bay is now fitted by wc13. No bar, staff equipment or seats.
 }
 ;({13:culture,14:canteen,15:office,16:restaurants,17:lounge})[f]()
 C.layer('slice')
 if(M.specSeats==null)M.specSeats=M.totalSeats-(f===16?M.seats.waiting:0)
 C.tally('upperDecorSeats',M.specSeats)
 return M
}

