/* AN'S · 고객 눈높이 5–9F. Local u runs right, v toward the customer.
   One mesh per storey, no distance switch. No changes to the floor plan or people. */
;(function(G){
'use strict'
if(new URLSearchParams(G.location.search).get('eye40M')==='0')return
const {sin,cos,hypot,atan2,PI,min,max}=Math
function fit(T,U,p,f){
 const rows=new Map(p.items),tags=new Map()
 // Allocate typed arrays once. No per-frame rebuilding or duplicated zoom meshes.
 const cap=f===7?16800:9000
 const pos=new Float32Array(cap*3),col=new Float32Array(cap*3),uv=new Float32Array(cap*2),idx=new Uint16Array(cap*2)
 let nvert=0,nidx=0
 const paper='#fff8e9',ink='#233439',brass='#bc9057',edge='#e8d6b9',dark='#3b3432'
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=512
 const ctx=sheet.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,512)
 const paints=new Map()
 let X,Y,c,s,H,w,d,q
 function use(i){
  q=rows.get(i)
  if(!q)return false
  H=q.h+(q.z0||0)
  if(q.fv&&q.box){
   const b=q.box,r=q.poly
   X=(b[0]+b[2])/2;Y=(b[1]+b[3])/2
   const a=atan2(q.fv[0],-q.fv[1]);c=cos(a);s=sin(a)
   w=hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);d=hypot(r[2][0]-r[1][0],r[2][1]-r[1][1])
  }else{X=q.x;Y=q.y;c=cos(q.a||0);s=sin(q.a||0);w=q.w;d=q.d}
  return true
 }
 function face(points,color,light=1,slot=0){
  let tint=paints.get(color)
  if(!tint){tint=new T.Color(color).convertSRGBToLinear();paints.set(color,tint)}
  const start=nvert,x=(slot%4)*256,y=(slot>>2)*64
  for(let j=0;j<points.length;j++){
   const [u,v,h]=points[j]
   const i=nvert*3,b=nvert*2
   pos[i]=X+c*u+s*v;pos[i+1]=h;pos[i+2]=-Y-s*u+c*v
   col[i]=tint.r*light;col[i+1]=tint.g*light;col[i+2]=tint.b*light
   uv[b]=slot?(x+(j===1||j===2?250:6))/1024:.125
   uv[b+1]=slot?1-(y+(j<2?59:5))/512:.9375
   if(j>1){idx[nidx++]=start;idx[nidx++]=nvert-1;idx[nidx++]=nvert}
   nvert++
  }
 }
 function box(u,v,h,W,D,L,color){
  const x=u-W/2,r=u+W/2,z=v-D/2,b=v+D/2,t=h+L
  face([[x,b,h],[r,b,h],[r,b,t],[x,b,t]],color,.88)
  face([[r,z,h],[x,z,h],[x,z,t],[r,z,t]],color,.74)
  face([[x,z,h],[x,b,h],[x,b,t],[x,z,t]],color,.66)
  face([[r,b,h],[r,z,h],[r,z,t],[r,b,t]],color,.78)
  face([[x,b,t],[r,b,t],[r,z,t],[x,z,t]],color,1.03)
  face([[x,z,h],[r,z,h],[r,b,h],[x,b,h]],color,.46)
 }
 function type(text,bg,fg,accent){
  const key=[text,bg,fg,accent].join('|')
  if(tags.has(key))return tags.get(key)
  const n=tags.size+1
  if(n>=32)throw Error('eye40M atlas full')
  tags.set(key,n)
  ctx.save();ctx.translate((n%4)*256,(n>>2)*64)
  ctx.fillStyle=bg;ctx.fillRect(0,0,256,64)
  ctx.fillStyle=accent;ctx.fillRect(6,5,7,54)
  ctx.font='700 35px "Noto Sans CJK KR","Malgun Gothic",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg
  ctx.fillText(text,132,33,216)
  ctx.restore()
  return n
 }
 function sign(u,v,h,W,L,text,bg=ink,fg=paper,accent=brass){
  const a=u-W/2,b=u+W/2
  face([[a,v,h],[b,v,h],[b,v,h+L],[a,v,h+L]],'#ffffff',1,type(text,bg,fg,accent))
 }
 // The opening, folded ends and both cord loops are geometry, including the inside floor.
 function carrier(x,z,B,W,L,body,trim,brand){
  const D=W*.39,a=x-W*.5,b=x+W*.5,l=z-D*.5,r=z+D*.5,t=B+L
  face([[a,r,B],[b,r,B],[b,r,t],[a,r,t]],body,.93)
  face([[b,l,B],[a,l,B],[a,l,t],[b,l,t]],body,.72)
  face([[a,r,B],[b,r,B],[b,l,B],[a,l,B]],body,.45)
  for(const e of [-1,1]){
   const u=x+e*W/2,k=u-e*D*.18
   face([[u,r,B],[u,z,B],[k,z,t],[u,r,t]],body,.70)
   face([[u,z,B],[u,l,B],[u,l,t],[k,z,t]],body,.52)
  }
  face([[a,r+.001,B+.01],[b,r+.001,B+.01],[b,r+.001,B+.021],[a,r+.001,B+.021]],trim)
  sign(x,r+.0016,B+L*.41,W*.78,W*.18,brand,body,trim,body)
  for(const y of [r+.0015,l-.0015]){
   let A
   for(let j=0;j<=10;j++){
    const k=j*PI/10,pt=v=>[x+cos(k)*(W*.215+v),y,t-.014+sin(k)*(L*.31+v)]
    const P=[pt(.004),pt(-.004)]
    if(A)face([A[0],A[1],P[1],P[0]],trim,.83)
    A=P
   }
  }
 }
 function gift(x,z,B,W,D,L,body,trim){
  box(x,z,B,W-.009,D-.009,L-.024,body)
  box(x,z,B+L-.024,W,D,.024,body)
  box(x-.11*W,z,B+L,.033,D,.003,trim)
  box(x,z+.11*D,B+L+.003,W,.026,.002,trim)
  box(x-.11*W,z+D/2+.001,B,.033,.002,L,trim)
  for(const e of [-1,1]){
   const u=x-.11*W,v=z+.11*D,k=u+.045*e
   face([[u,v-.011,B+L+.006],[k,v-.015,B+L+.025],[k,v+.015,B+L+.025],[u,v+.011,B+L+.006]],trim)
   face([[k,v-.015,B+L+.025],[u+.037*e,v-.012,B+L+.005],[u+.037*e,v+.012,B+L+.005],[k,v+.015,B+L+.025]],trim,.74)
  }
  box(x-.11*W,z+.11*D,B+L+.005,.019,.025,.013,trim)
 }
 function plaque(x,v,y,W,L,text,bg,fg=paper){
  const depth=f===6?.0017:f>=8?.012:.010
  box(x,v-.00065-depth/2,y,W,depth,L,brass)
  sign(x,v-.0003,y+.006,W-.012,L-.012,text,bg,fg)
 }
 function receipt(x,z,B,body){
  box(x,z,B,.152,.154,.091,body)
  box(x,z,B+.091,.157,.159,.018,ink)
  box(x,z+.015,B+.109,.099,.014,.003,'#132024')
  face([[x-.037,z+.015,B+.112],[x+.037,z+.015,B+.112],[x+.037,z+.037,B+.166],[x-.037,z+.037,B+.166]],paper)
  box(x+.046,z+.055,B+.109,.022,.009,.002,'#83b4ab')
 }
 // Clip each ticket to the front of its own shelf, below the product contact plane.
 function ticket(id,y,price){
  if(!use(id)||q.kind!=='shelf'||q.shop26||q.staff)return
  const v=d/2,back=f===5?.011:.016,x=-.268*w
  box(x,v-(back+.002)*.5,y-.063,.234,back-.002,.061,'#705c46')
  sign(x,v-.0013,y-.059,.226,.053,'₩ '+price+',000',paper,ink,'#c18749')
 }
 // 5F. The right lowered ledge, card reader and the centre of the handover stay clear.
 if(f===5){
  const desk={
   95:['#263952','러닝'],101:['#335544','아웃도어'],107:['#633934','등산'],113:['#734152','스포츠'],
   119:['#644a39','수선'],125:['#644a39','수선'],131:['#644a39','수선'],
   137:['#233951','수선'],143:['#415d60','수선'],149:['#365348','골프'],155:['#365348','골프'],
   161:['#643735','스포츠'],167:['#325341','골프']
  }
  for(const [id,[tone,kind]] of Object.entries(desk)){
   if(!use(+id)||q.kind!=='counter'||w<2.35||q.shop26)continue
   const x=-w/2+.242
   carrier(x,-.072,H,.329,kind==='수선'?.364:.296,tone,paper,'AN’S')
   if(kind==='수선')gift(x+.31,.06,H,.24,.169,.073,edge,tone)
   else receipt(x+.303,.041,H,tone)
   plaque(-.27,d/2,.575,.65,.154,kind==='수선'?'계산 · 수선':'계산 · 포장',tone)
   // Existing staff cartons are .795d deep, centered at .036d. Keep their exact boxes.
   for(const j of [+id+1,+id+3]){
    if(!use(j)||!q.staff||q.kind!=='shelf'||q.shop26||w>1.4)continue
    const width=(w-.12)/2,v=d*(.036+.795/2)
    for(let tier=2;tier<=3;tier++){
     const side=(tier+Math.floor(j/2))%2,x=(side-.5)*width,y=.126+(H-.19)*tier/4
     const height=(H-.26)/4*(.59+.11*((side+tier+j)%3))
     const bg=tier===3?tone:'#ded0b7'
     box(x,v+.006,y+.005,width-.022,.012,height-.01,bg)
     box(x,v+.013,y+height-.042,width-.019,.003,.032,tier===3?'#bf9e71':tone)
     sign(x,v+.0136,y+height*.28,.214,.052,tier===3?'포장지':'쇼핑백',paper,ink,brass)
    }
   }
  }
  // Existing rail heights from rows5, including the plinth beneath each featured pair.
  for(const [id,y,price] of [
   [70,1.154815,179],[71,1.23794,149],[209,.919883,129],[210,1.278185,149],
   [90,1.174177,129],[91,1.144838,179],[266,1.42086,149],[268,.966197,129],
   [270,.985881,149],[75,.971874,219],[76,.937642,219],[240,1.075309,179]
  ])ticket(id,y,price)
 }
 // 6F. Board on the fluted fascia. Keep the front of the reader and transfer area free.
 if(f===6){
  const desks=[
   [13,'#854e5b','깡총발'],[23,'#a75337','말랑'],[24,'#854e5b','깡총발'],
   [25,'#824258','몽글자두'],[26,'#396470','AN’S'],[27,'#296977','뭉게토이'],
   [28,'#365872','뭉게토이'],[29,'#296977','뭉게토이'],[30,'#665539','도토리'],[31,'#3b624e','솜비숲']
  ]
  for(const [id,tone,brand] of desks){
   if(!use(id)||q.kind!=='counter'||w<2.35||q.shop26)continue
   const x=-w/2+.249,toy=id>=27&&id<=29
   const a=id%2?tone:paper,b=id%2?paper:tone
   carrier(x,-.102,H,.345,toy?.337:.284,a,b,brand)
   if(toy||id===23){
    gift(x+.32,.034,H,.238,.169,.088,'#efd7ae',tone)
    gift(x+.071,.128,H,.214,.149,.07,tone,edge)
   }else{
    gift(x+.31,.067,H,.216,.164,.088,id===31?'#dcc5a5':'#f1d1c3',tone)
    receipt(x+.29,-.151,H,tone)
   }
   plaque(0,d/2,.518,.684,.155,id===23?'체험 접수':toy?'선물 포장':'계산 · 교환',tone)
  }
  // Toy kits, junior trainers, knitwear and leggings, each clipped to its own bay.
  for(const [id,y,price] of [
   [44,.913908,29],[45,.980032,19],[46,.862827,29],[70,.861177,39],
   [71,1.070407,69],[71,1.526881,79],[73,1.047343,79],[73,1.50857,39],
   [89,.909768,59],[119,1.33948,59],[121,1.079471,29]
  ])ticket(id,y,price)
 }
 // 7F. Each sign stays on its own door. Do not cover the two handles, join or serving area.
 if(f===7){
  for(const [id,o] of rows){
   if(o.kind!=='ret'&&o.kind!=='serve')continue
   use(id)
   const back=o.kind==='ret',tone=back?'#88432c':'#155749',v=d/2
   const text=back?'그릇 반납':'음식 받는 곳'
   plaque(-w*.248,v,H-.19,w*.457,.113,text,tone)
   // Door badge and a tray with a cover, or a stack of empty plates.
   const x=w*.247,y=H-.137
   box(x,v-.0059,y-.046,.155,.0105,.092,tone)
   const stripe=(u,len,b,L)=>face([[x+u-len/2,v-.00025,y+b],[x+u+len/2,v-.00025,y+b],
      [x+u+len/2,v-.00025,y+b+L],[x+u-len/2,v-.00025,y+b+L]],paper)
   stripe(0,.103,-.024,.007)
   if(back){
    for(let j=0;j<3;j++)stripe(0,.075+j*.007,-.012+.013*j,.007)
   }else{
    const arc=[]
    for(let j=0;j<=12;j++)arc.push([x+.043*cos(j*PI/12),v-.00025,y-.01+.032*sin(j*PI/12)])
    face(arc,paper)
    stripe(0,.014,.022,.007)
   }
  }
  const metal='#9ca7aa',walnut='#815638'
  for(const [id,o] of rows){
   if(o.kind!=='station')continue
   use(id)
   if(o.label.includes('아기')){
    // Four bearing points. Support the stacked backs and the tray at z=.908.
    for(const e of [-1,1]){
     box(e*.125,-.15,.018,.029,.029,.406,walnut)
     box(e*.09,-.01,.824,.036,.034,.070,walnut)
     box(e*.09,.028,.894,.037,.259,.014,walnut)
    }
    box(0,-.15,.29,.242,.018,.019,walnut)
    continue
   }
   if(w<1.1||H!==.95)continue
   // The existing plates are centred at -.192w, cutlery at .228w.
   const x=.032,blue='#205659'
   box(x,-.025,H,.246,.324,.027,ink)
   box(x,-.091,H+.027,.236,.192,.227,'#e4decb')
   box(x,.007,H+.03,.159,.004,.224,ink)
   box(x,-.027,H+.254,.236,.32,.155,'#e4decb')
   box(x,-.027,H+.409,.239,.325,.016,metal)
   box(x,.082,H+.213,.036,.038,.041,metal)
   box(x,.082,H+.207,.024,.024,.006,ink)
   box(x,.074,H+.027,.163,.115,.01,metal)
   for(let k=-2;k<=2;k++)box(x+k*.026,.074,H+.037,.004,.083,.002,ink)
   sign(x,.134,H+.312,.194,.046,'마시는 물',blue,paper,'#7bccc3')
   for(const u of [-.459,.452]){
    for(let k=0;k<4;k++){
     const h=H+k*.023,r=.039,ring=[]
     const pt=(j,R,H)=>[u+R*cos(j*PI/6),.023+R*sin(j*PI/6),H]
     for(let j=0;j<12;j++){
      const a=pt(j,r,h+.088),b=pt(j+1,r,h+.088)
      face([pt(j,k?.036:.029,k?h+.07:h),pt(j+1,k?.036:.029,k?h+.07:h),b,a],paper,.81+.18*sin(j*PI/6))
      face([a,b,pt(j+1,r+.001,h+.093),pt(j,r+.001,h+.093)],blue)
      ring.push(pt(j,r-.001,h+.09))
     }
     if(k===3)face(ring,'#baa88e')
    }
   }
  }
 }
 // 8F. Finish the exposed pillow ends of the trial beds, within the bed rectangle.
 if(f===8){
  for(const [id,tone,linen] of [[4,'#774f39','#d7bda3'],[34,'#4a5c59','#b3c6bf'],
    [35,'#72614e','#d6cdb8'],[148,'#77503b','#c0936a'],[150,'#484f54','#93a7a4']]){
   if(!use(id)||!q.kind.startsWith('bed')||q.shop26)continue
   const rear=-d/2,N=w<1.3?4:6,span=(w-.104)/N,top=id===35?.982:1.116
   box(0,rear+.011,.212,w-.052,.022,top-.212,tone)
   box(0,rear+.019,top,w-.04,.038,.024,tone)
   for(let i=0;i<N;i++){
    const u=(i+.5-N/2)*span
    box(u,rear+.029,.493,span-.009,.014,top-.52,linen)
    box(u,rear+.0365,.526,span-.039,.001,.004,tone)
   }
   // Fabric piping inset from the outer edge. The pillows start ahead of the panel.
   box(0,rear+.025,top-.022,w-.105,.006,.005,brass)
  }
  // Menu of the demonstration bench, aligned to the three separate doors.
  for(const [id,labels] of [
   [18,[['커피 머신','₩ 389,000'],['토스터','₩ 85,000'],['전기 주전자','₩ 69,000']]],
   [19,[['전기밥솥','₩ 248,000'],['인덕션','₩ 139,000'],['블렌더','₩ 95,000']]]
  ]){
   if(!use(id)||q.kind!=='dbar'||q.shop26)continue
   const tone=id===18?'#534234':'#33514f'
   labels.forEach(([label,price],i)=>{
    const x=(i-1)*w/3,v=d/2
    box(x,v-.0049,H-.222,.384,.0082,.184,tone)
    sign(x,v-.0004,H-.124,.364,.081,label,tone,paper)
    sign(x,v-.0004,H-.211,.364,.08,price,paper,ink)
   })
  }
  for(const [id,label,tone,swatches] of [
   [6,'이불 · 촉감 체험','#604e41',['#965c45','#cb9266','#dfc999','#778e83']],
   [32,'사계절 이불','#3e5350',['#719288','#89a69c','#d5c6a7','#ba825d']],
   [33,'담요 · 색상표','#6d5042',['#deb0ad','#a1bdc0','#c0b198','#8a7664']]
  ]){
   if(!use(id)||q.shop26)continue
   const v=d/2
   for(const side of [-1,1]){
    // Worktop body is set back 9 mm on both faces.
    const a=side<0?-.5*w+.12:.5*w-.12
    swatches.forEach((color,i)=>{
     box(a,side*(v-.006),H-.293+i*.04,.14,.005,.039,color)
    })
    box(a,side*(v-.005),H-.132,.17,.007,.029,tone)
   }
   plaque(0,v,H-.236,.488,.119,label,tone)
  }
  for(const [id,tone] of [[7,'#79523c'],[20,'#3b5b56'],[30,'#684d3f'],[48,'#5f4841'],[59,'#496166'],[117,'#5f5042']]){
   if(!use(id)||q.kind!=='count'||w<1.95||q.shop26)continue
   carrier(-.773,-.102,H,.279,.272,paper,tone,'AN’S')
   receipt(-.515,.073,H,tone)
   plaque(-.22,d/2,.565,.597,.143,'주문 · 상담',tone)
  }
  for(const [id,tone,name] of [[155,'#4d505b','배송 접수'],[269,'#685340','선물 포장']]){
   if(!use(id)||q.kind!=='count2'||q.shop26)continue
   plaque(-.24,d/2,.562,.603,.144,name,tone)
  }
 }
 // 9F. Rack and printer on the high end, never on the lowered ledge.
 if(f===9){
  for(const [id,tone] of [[8,'#37545c'],[27,'#354e67'],[44,'#3f5d58'],[65,'#46505c'],
     [95,'#674237'],[132,'#384855'],[161,'#2c585c'],[207,'#3d435d']]){
   if(!use(id)||q.kind!=='count'||w<1.95||q.shop26)continue
   const x=-.764,v=-.064
   // Slotted brochure rack. The literature sits in the channel behind the low front stop.
   box(x,v,H,.256,.141,.019,tone)
   box(x,v-.058,H+.019,.249,.014,.242,tone)
   for(let k=0;k<4;k++){
    box(x,v-.0405+k*.021,H+.019,.219,.021,.262-.024*k,k%2?'#d7cbb8':'#eaf0e8')
   }
   box(x,v+.0405,H+.019,.248,.014,.064,tone)
   sign(x,v+.034,H+.139,.195,.052,'구매 안내',ink)
   receipt(-.505,.088,H,tone)
   plaque(-.21,d/2,.558,.615,.149,'주문 · 배송',tone)
  }
  const ivory='#fffcf1',blue='#264659'
  function price(x,v,y,name,amount){
   box(x,v-.00225,y,.246,.0045,.135,blue)
   sign(x,v+.0005,y+.073,.239,.056,name,blue,ivory,'#80b6ac')
   sign(x,v+.0005,y+.004,.239,.066,amount,ivory,ink,brass)
  }
  // Select only the closed leaves. The open model 34 takes the card on its left leaf.
  for(const [id,x,name,value] of [
   [32,.215,'4도어 냉장고','₩ 2,180,000'],[33,.221,'2도어 냉장고','₩ 1,390,000'],
   [34,-.248,'양문 냉장고','₩ 1,890,000'],[35,.172,'유리문 냉장고','₩ 1,580,000'],
   [36,.205,'복고 냉장고','₩ 1,280,000'],[78,.214,'3도어 냉장고','₩ 1,890,000'],
   [79,.172,'슬림 냉장고','₩ 1,280,000'],
   [81,.214,'3도어 냉장고','₩ 1,580,000'],[144,.21,'양문 냉장고','₩ 2,180,000'],
   [145,-.213,'프렌치 도어','₩ 2,180,000'],[146,.217,'양문 냉장고','₩ 1,890,000'],
   [147,.214,'2도어 냉장고','₩ 1,390,000'],[148,.22,'4도어 냉장고','₩ 2,180,000'],
   [189,.172,'슬림 냉장고','₩ 1,390,000'],[190,.204,'2도어 냉장고','₩ 1,580,000'],
   [191,.215,'양문 냉장고','₩ 2,180,000'],[192,.21,'복고 냉장고','₩ 1,280,000'],
   [193,.21,'2도어 냉장고','₩ 1,390,000'],[194,-.214,'4도어 냉장고','₩ 2,180,000']
  ]){
   if(!use(id)||q.kind!=='fridge'||q.shop26)continue
   price(x,d/2-.0015,1.554,name,value)
  }
  // The solid strip under the upper drum leaves the glass and the control row clear.
  for(const id of [41,42,43,88,89,152,153,154,155,156]){
   if(!use(id)||q.kind!=='wash'||q.shop26)continue
   const x=.158,v=d/2-.039
   box(x,v+.002,.969,.258,.004,.095,blue)
   sign(x,v+.0046,1.018,.25,.042,'세탁 · 건조',blue,ivory)
   sign(x,v+.0046,.973,.25,.043,['₩ 1,850,000','₩ 1,970,000','₩ 2,150,000'][id%3],ivory,ink)
  }
  for(const id of [46,94,218]){
   if(!use(id)||q.kind!=='demo'||q.shop26)continue
   plaque(-w*.125,d/2,.493,.428,.106,'싱크대',blue)
   plaque(w*.375,d/2,.493,.428,.106,'인덕션 체험',blue)
  }
 }
 if(!nidx)return
 if(nvert>cap||nidx>idx.length)throw Error('eye40M geometry capacity')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos.subarray(0,nvert*3),3))
 g.setAttribute('color',new T.BufferAttribute(col.subarray(0,nvert*3),3))
 g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,nvert*2),2))
 g.setIndex(new T.BufferAttribute(idx.subarray(0,nidx),1));g.computeBoundingSphere()
 const map=new T.CanvasTexture(sheet);map.encoding=T.sRGBEncoding;map.anisotropy=2
 const material=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const mesh=new T.Mesh(g,material)
 mesh.name=f+'F · eye40M'
 U.root.add(mesh)
 // The existing unit disposer owns child geometry and materials. Textures are separate.
 U.cleanup.push(map)
}
G.Eye40M=fit
})(window)
