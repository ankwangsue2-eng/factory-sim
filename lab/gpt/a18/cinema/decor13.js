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
  p(0,0,0,w,.48,1.924,'#CFD2D3');p(0,0,.008,w-.04,.49,.078,ink)
  C.label('locker'+cols+'/'+base,...place(...at(x,y,a,0,.242)),H+.99,w,1.8,a,(g,u,v)=>{
   g.fillStyle='#697074';g.fillRect(0,0,u,v);const dx=u/cols,dy=v/4
   for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
    const X=i*dx,Y=j*dy;g.fillStyle=(i+j)%3?'#CFD2D3':'#caced0';g.fillRect(X+1,Y+1,dx-2,dy-2)
    g.fillStyle='#666862';g.fillRect(X+dx-12,Y+dy*.47,7,12)
    g.fillStyle='#576065';g.fillRect(X+dx*.29,Y+8,dx*.42,16)
    g.fillStyle='#f3f1ea';g.font='bold 13px Arial';g.textAlign='center';g.fillText(String(base+j*cols+i+1).padStart(3,'0'),X+dx*.5,Y+20)
    for(let l=0;l<4;l++){g.fillStyle='#616461';g.fillRect(X+dx*.24,Y+dy-26+l*4,dx*.52,2)}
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
  for(let i=0;i<3;i++)for(let s of pm)lesson(266.78+s*.802,44.85+i*1.83,0,'class1')
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)for(let s of pm)lesson(300+s*(34.33-2.55*i),29.64+2.294*j,0,s===1?'class3':'class2')
  for(let i=0;i<4;i++){
   lesson(328.67+i*1.986,25.95,0,'class4')
   const x=265.4+i*2.118,y=26.07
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
  for(let [x,y,a] of [[268.82,47.51,W],[268.45,38.81,S],[331.6,38.81,S],[332,27.84,S]]){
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
  for(let [x,y]of [[292.57,48.04],[307.43,48.04],[267.86,51.61],[268.32,28.53],[331.68,28.53],[332.12,52.43]])plant(x,y)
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
  for(let [x,y]of [...Array.from({length:20},(_,i)=>[298.38+(i%5)*2.087,51.49+Math.floor(i/5)*2.355]),[297.938,48.94],[302.094,48.94]]){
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
   for(let i=0;i<4;i++)chair(mirror(267.57+.555*i),tea+.943-.13*i,-.23*s,'#9CAF94','pantry')
   lamp(mirror(268.218),50.31,0,'floor');lamp(mirror(265.81),49.026,0,'floor')
   lock(mirror(264.502),34.26,E*s,20)
   lock(mirror(267.96),30.05,N,10,80)
   for(let x of [267.43,271.28])for(let y of [32.78,36.44])for(let j of pm)
    bench(mirror(x+.233*j),y,j*s*E,1.8,birch,'changing',true,2)
   if(s===1){
    cabinet(274.41,30.05,N,3,.5,.785,white,cream)
    B(274.41,29.849,.876,2.98,.05,1,'#A2BAC1');B(274.41,29.885,1.896,2.94,.073,.064,ivory)
    for(let j=0;j<4;j++)chair(273.365+j*.705,30.598,S,'#9CAF94','vanity')
   }
  }
  hallBench(true)
 }


 function book(x,y,a,sample=false){
  const p=offset(x,y,a),w=sample?1.2:.9,d=sample?.5:.4,t=sample?2:1.8
  tick(sample?'samples':'bookcase');loc('bookcase',x,y,a,w,d)
  p(0,-d/2+.028,0,w,.051,t,walnut)
  for(let i of pm)p(i*(w/2-.024),0,0,.047,d,t,oak)
  for(let i=0;i<=4;i++)p(0,0,.03+i*(t-.08)/4,w,d,.046,oak)
  for(let j=0;j<4;j++)for(let i=0;i<(sample?4:5);i++){
   const u=(i-(sample?1.5:2))*w*.176,h=.221+rand()*.114,b=.077+j*(t-.08)/4
   if(!sample&&rand()<.14)continue
   p(u,-.008,b,w*.16,d*.714,h,[white,'#9EA3A0','#7B7F84',navy,'#D9CDB8'][Math.floor(5*rand())])
   p(u,d*.36,b+h*.61,w*.124,.008,.034,cream)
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
   const X=m(269.416)
   B(X,43.139,.02,.62,.576,.991,steel);B(X,43.139,1.01,.63,.521,.106,ink)
   B(X,43.192,1.092,.596,.44,.117,white);tick('printer')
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
   sofa(x,48.192,N,2,.8,2,'#7B7F84','sofa','waiting')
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
  detail(q(0,0,h+.026,.086,.167,.025,white,.102))
  for(let i of pm)detail(q(.171*i,.01,h+.007,.009,.198,.008,gold))
  detail(D(...at(x,y,a,.183,-.114),h+.006,.034,.084,'#9FB4BF',6,.04))
 }
 function meal(x,y,a,k,wood,c,n){
  table(x,y,a,n===4?1.2:.7,n===4?.8:.7,wood,f===14?cream:ink)
  tick(k+'Tables'+n)
  for(let i of (n===2?[0]:pm))for(let j of pm){
   chair(...at(x,y,a,.306*i,(n===4?.668:.626)*j),a+(j>0?N:0),c,k)
   if(f>=16)setting(...at(x,y,a,.306*i,(n===4?.196:.169)*j),a+(j<0?N:0))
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
  let p=offset(x,y,a)
  p(0,0,1.856,1.624,.084,.411,walnut)
  sign(...at(x,y,a,0,.045),2.058,1.567,.362,a,name,'#E8C58F',null)
  tick('brandSign')
  if(menu){
   const [u,v]=at(x,y,a,0,.328)
   B(u,v,.009,.478,.318,.071,ink,a)
   B(u,v,.067,.047,.046,.705,gold,a)
   B(u,v,.455,.5,.067,.764,walnut,a)
   sign(...at(u,v,a,0,.035),.851,.456,.691,a,name,walnut,cream)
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
  cabinet(296.5,53.681,E,5,.8,.984,steel,'#3A3A38')
  kitchen(292.636,53.674,E,4.517)
  for(let j of pm)B(296.54,53.681+j*2.306,.973,.604,.347,1.957,'#EDE6D6')
  B(296.54,53.681,2.339,.593,4.351,.588,'#EDE6D6')
  B(296.46,53.681,2.285,.159,4.183,.052,ivory)
  B(293.556,51.44,.02,2.69,.144,2.904,'#EDE6D6')
  pass(295.362,51.44,0)
  queue(304.58,48.48,E,.9,4.25)
  plate(301.951,47.429,S,'SORAE')
  // FORNELLA: refectory on south side, oven inside the curved western edge.
  for(let [x,y,a] of [[265.69,41.623,0],[267.858,41.623,0],[270.05,41.623,0],[265.665,44.128,0],[267.903,44.128,0]]){
   meal(x,y,a,'fornella',white,'#6E7350',4);lamp(x,y,2.068,'pendant')
  }
  sofa(268.46,47.18,W,4,.6,6,'#6E7350','banquette','fornella',false)
  for(let i=0;i<3;i++)lamp(268,45.884+i*1.248,2.206,'pendant')
  pizza(265.963,47.469,E-.38)
  cabinet(265.345,45.95,E+.14,1.42,.744,.906,steel,cream)
  pass(267.455,45.774,0)
  queue(274.104,41.03,E,.9,3.614)
  plate(273.611,44.447,S,'FORNELLA')
  // KAIRO: 6.4 m run plus 1.6 m return and 0.7 m inner gate.
  bar(333.207,47.586,W,6.4,6,navy,true)
  bar(334.307,44.706,S,1.6,2,navy,true)
  cabinet(335.067,46.682,W,3.131,.491,.978,steel,'#E0CBA3',true)
  pass(334.132,48.813,0,true)
  C.layer('sliceLid');B(333.116,47.55,2.189,.104,6.361,.06,ivory);for(let s of pm)D(333.116,47.55+2.65*s,2.246,.009,.75,ink,5);C.layer('slice')
  for(let [x,y,a]of [[326.506,43.369,E],[328.426,43.596,E],[332.253,51.482,E]]){
   meal(x,y,a,'kairo','#E0CBA3',navy,4);lamp(x,y,2.097,'pendant')
  }
  queue(326.898,41.975,E+.198,.9,2.054)
  queue(334.12,42.291,E+.16,.87,2.477)
  plate(327,44.467,S,'KAIRO')
  bar(332.72,40.661,N,5.24,6,'#6B2737')
  backbar(332.491,40.111,N,5.969)
  sofa(327.66,40.272,N,2.701,.546,4,'#6B2737','banquette','bar',false)
  for(let s of pm)table(327.66+s*.609,40.956,0,.642,.441,walnut,ink,.45)
  plate(331.731,42.654,N+.242,'NOCTA')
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
    for(let v of pm)sofa(x+v*.738,n,-v*.451,.8,.8,1,vel,'armchair','lounge')
    table(x,57.965,0,1.2,.6,'#D9CDB8',gold,.447);tick('teaTable')
    if(i===0||s===1)lamp(x+s*.379,57.966,.447)
    D(x,57.96,.447,.101,.049,cream,12,.129)
   }
  }
  cabinet(300,50.294,S,3,.8,1.013,gold,'#D9CDB8');tick('reception')
  for(let i=0;i<31;i++)B(298.61+i*.0926,49.93,.195,.021,.017,.636,'#A88A4E')
  lcd(300.656,50.211,N,1.013)
  for(let [x,y]of [[292.56,51.44],[307.44,51.44],[292.62,58.877],[307.36,58.877],[303.768,58.87],[296.232,58.87]])plant(x,y,1.8)
  M.loungeFurnitureCapacity=M.seats.lounge
  // EMBERLY: four couples by the curved window; alternating booths at the kitchen.
  for(let [x,y,a]of [[265.153,46.035,.122],[265.858,48.51,.327],[266.938,50.721,.564],[268.561,52.792,.74]]){
   meal(x,y,a,'emberly',walnut,'#A0652F',2)
   lamp(x,y,2.063,'pendant')
  }
  for(let [x,y]of [[268.19,47.31],[270.487,47.31],[268.753,49.776],[269.951,52.125]]){
   meal(x,y,0,'emberly',walnut,'#A0652F',4)
   lamp(x,y,2.063,'pendant')
  }
  for(let n of [49.982,53.313])for(let s of pm){
   sofa(271.304,n+s*.364,s===1?N:S,1.6,.7,2,'#A0652F','booth','emberly',false)
  }
  lamp(271.22,51.642,2.064,'pendant')
  kitchen(274.573,51.653,W,5)
  B(272.36,50.977,.01,.128,6.705,1.008,'#8A4B33')
  B(272.36,50.977,.998,.392,6.705,.085,steel)
  B(272.36,50.977,2.289,.13,6.705,.621,'#8A4B33')
  B(272.36,50.977,2.248,.11,6.57,.043,ivory)
  for(let y of [47.772,51.18,54.121])B(272.36,y,1.006,.12,.267,1.364,'#8A4B33')
  B(272.984,47.673,.011,1.338,.112,2.902,'#8A4B33')
  pass(274.066,47.673,0)
  queue(270.072,45.419,E,.9,4.75)
  plate(273.371,44.778,N,'EMBERLY')
  // VERDANT is the narrow 18.3 m² post-21:18 footprint; its entry moved to X333.2.
  const a=W+.23
  bar(334.441,48.45,a,4,5,'#2E5A47')
  backbar(335.072,47.967,W+.231,2.93)
  sofa(334.852,45.119,N,1.6,.6,2,'#2E5A47','barBench','bar',false)
  table(334.85,45.929,0,.741,.483,walnut,gold,.446)
  for(let i=-1;i<=1;i++)lamp(...at(334.441,48.45,a,i*1.306),2.144,'pendant')
  plate(332.245,44.769,N,'VERDANT',false)
 }
 ;({13:culture,14:canteen,15:office,16:restaurants,17:lounge})[f]()
 C.layer('slice')
 if(M.specSeats==null)M.specSeats=M.totalSeats-(f===16?M.seats.waiting:0)
 C.tally('upperDecorSeats',M.specSeats)
 return M
}

