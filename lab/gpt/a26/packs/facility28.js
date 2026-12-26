/* AN'S · 붙박이와 작업 설비. 도면 x,y(북+), 높이 m. 한 층 한 메시.
 * 상판이나 전면에 설치한 것은 기존 집기의 바닥 점유를 늘리지 않는다.
 * Node의 audit()도 거리에 상관없이 화면과 동일한 단일 정밀 모형을 만든다. */
(function(g){
'use strict'
const {PI,sin,cos,min,max}=Math,angle={S:0,E:PI/2,N:PI,W:-PI/2}
const steel=0xb2c3c9,white=0xf3f2e9,ice=0xcce4eb,teal=0x137c78,navy=0x1a3546,
 dark=0x223036,ink=0x0c1c27,silver=0xe0e7e6,blue=0x2686bb,brass=0xd5984c,
 warm=0xe96e32,wood=0xbe8757,oak=0xe4bc87,mint=0x85ecce,red=0xa94031
const sites={}
function add(k,r,id,type,name,x,y,f,z,w,d=0){
 ;(sites[k]||(sites[k]=[])).push({k,r,id,type,name,x,y,f,z,w,d})
}
// Under-counter doors are measured from the FRONT plane, not the centre.
function front(k,r,id,name,x,y,f,w,type='cold',z=.11){
 add(k,r,id,type,name,x,y,f,z,w)
}
// B1. Butcher fixtures face the staff. The 61.05–62.00 aisle stays empty.
for(const [type,name,x,w] of [['scale','정육 저울',33.87,.51],['wrap','정육 포장대',35.85,1.04],
 ['board','정육 도마',37.64,.94],['wash','정육 손 세정대',34.48,.51]]){
 add('B1',11,'A01',type,name,x,60.78,'N',1.253,w,.49)
}
front('B1',6,'A02','수산 손질 냉장',8.7,54.75,'E',1.85)
front('B1',8,'A03','반찬 재료 냉장',71.3,54.35,'W',.97)
front('B1',8,'B09','반찬 온장',71.3,55.26,'W',.75,'hot')
front('B1',23,'A04','제과 냉장',39.54,-5.51,'W',.85)
front('B1',24,'A04','빙과 냉동',40.46,-5.51,'E',.85,'frozen')
add('B1',26,'A04','chest','예비 냉동고',42.46,-11.38,'N',0,.68,.62)
const hotStalls=[0,1,2,3,4,7,8,9,10,11,12,13]
for(let i=0;i<16;i++){
 const j=i%8,hot=hotStalls.includes(i),fruit=i===14||i===15
 front('B1',j<4?50:51,fruit?'A05':'B03',
   ['닭강정','군밤','문어볼','케밥','지파이','분짜','젤라토','츄로스','소떡','떡볶이','핫도그','만두','닭꼬치','맛탕','과일컵','버블티'][i]+
    (hot?' 온장':i===6?' 냉동':' 냉장'),[25.825,28.675,33.325,36.175,43.825,46.675,51.325,54.175][j],
   i<8?26.91:25.69,i<8?'N':'S',1.44,hot?'hot':i===6?'frozen':'cold')
}
// Retrofit the existing bowls with a separate small basin and pump at one end.
for(const [r,x,y,f] of [[12,10.825,20.65,'N'],[13,11.025,16.65,'N'],[14,11.95,12.65,'N'],
 [15,11.95,8.66,'N'],[16,15.94,3.625,'W'],[17,18.52,-3.835,'W'],[18,23.92,-5.544,'W'],
 [20,56.12,-5.08,'E'],[32,101.31,-10.405,'W']]){
 const a=angle[f],l=r===32?.82:r===16||r===18?.38:r===20||r===17?.21:.27
 add('B1',r,r===32?'B08':r===20?'B04':'A06','wash','손 전용 세정대',x+l*cos(a),y+l*sin(a),f,.955,.30,.38)
}
add('B1',32,'A07','buffet','중탕 배식대',89.6,-13.76,'W',.955,2.22,.62)
add('B1',32,'A07','buffet','보온 배식대',89.6,-16.11,'W',.955,2.22,.62)
add('B1',11,'B01','floral','절화 냉장고',20.39,44.92,'E',0,.8,.56)
for(const y of [44.91,44.01,43.11])front('B1',9,'B02','냉장 보관함',4.765,y,'E',.83,'locker',.06)
front('B1',19,'B05','시음 냉장',67.57,8.62,'E',.74)
front('B1',2,'B06','발효 시식 냉장',35.63,70.76,'E',.48)
front('B1',4,'B06','차 시음 냉장',44.37,70.95,'W',.77)
front('B1',17,'B07','식기 세척기',18.21,-2.425,'W',.61,'washer')
front('B1',42,'B10','주문 보냉 서랍',102.4,26.1,'S',1.38)
// Cinema and display counters. No goods, queues or shop fixtures are moved.
add('1F',31,'A08','snack','매점 음료 냉장·개수대',59.56,24.6,'W',0,.61,.40)
front('11F',8,'A09','우유 냉장',31.97,68.7,'W',1.53)
// Use the low play plinth, opposite the display toy, rather than occupying the central aisle.
add('6F',0,'A10','play','어린이 블록 놀이판',54.35+.35*sin(3.8362),-6.534-.35*cos(3.8362),3.8362,.301,.598,.30)
// Actual curved fan centres, not their old plan coordinates. Merchandising stays on the lower tier.
add('4F',14,'A11','craft','패치 꾸미기 작업대',14.174,11.868,2.1983,.751,1.10,.75)
add('5F',17,'A12','press','유니폼 열전사대',36.266,-7.449,2.9428,.751,1.08,.74)
// Outside y in this table is -worldZ. Door centres 279-4.098, 311+.874509.
// Keep all feet and seats behind the z=73.56 pedestrian line, clear of the curb.
add('밖',0,'A13','bus','버스 정류장',273.52,-73.04,'S',.144,4.78,2.36)
add('밖',0,'A14','taxi','택시 승차장',313.78,-73.04,'S',.144,4.36,2.36)
// floor-1F talk: existing bottles at +.246..+.376, mirror at the back centre.
for(const [r,x,y,a] of [[3,6.5,39.75,0],[4,10.78,8.15,.960],[4,15.55,12.6,0],
 [5,17.2,-.17,0],[5,23.12,-4.42,0],[7,69.22,8.15,-.960],[7,64.45,12.6,0],
 [8,62.8,-.17,0],[8,56.88,-4.42,0]]){
 add('1F',r,'B11','tester','클렌징·일회용 도구',x-.315*cos(a),y-.315*sin(a),a,.741,.27,.22)
}
add('4F',8,'B12','mirror','테스터 거울·세정함',38.383,76.214,.0076,.951,.36,.31)
for(const [r,x,y,a] of [[2,72.062,20.949,.0655],[15,11.591,20.973,3.0591]]){
 add('2F',r,'B13','loupe','주얼리 확대경·받침',x+.245*cos(a)-.24*sin(a),y+.245*sin(a)+.24*cos(a),a,.741,.185,.24)
}
add('3F',2,'B13','shoe','덧신·구둣주걱',70.138+.60*cos(1.5444),19.163+.60*sin(1.5444),1.5444,.454,.255,.34)
for(const [k,r,x,y,f] of [
 ['8F',7,48.18,68.4,'E'],['8F',7,48.18,71.35,'E'],['8F',2,74.45,35.48,'N'],
 ['9F',0,73.14,16.28,'N'],['9F',1,74.45,35.48,'N'],['9F',2,71.52,50.05,'W'],
 ['9F',6,48.18,68.79,'E'],['9F',7,31.82,68.4,'W'],['9F',11,8.83,50.06,'E'],
 ['9F',12,5.46,35.83,'N'],['9F',13,6.86,16.28,'N']]){
 const counter=y===68.4||y===68.79||y===71.35
 add(k,r,k==='8F'?'B14':'B15','power','시연 전원·충전 단자',x,y,f,counter?.54:.045,y===68.79?.31:counter?.64:.44)
}
// Exact centres and directions from the prep tables. Keep sink and pass tops free.
for(const [r,X,Y,a,w,d] of [[20,63.706,2.3056,-.7375,1.2,.6],[21,70.2883,9.8328,2.5962,1.8,.7],
 [22,73.7656,23.616,0,1.69,.65],[23,70.3643,32.734,PI,1.72,.75],[24,66.156,49.359,PI,.96,.6],
 [25,12.5794,51.689,0,.72,.6],[26,8.434,33.5957,PI/2,1.72,.75],[27,8.6471,23.616,0,1.69,.65],
 [28,13.2579,3.7123,.5453,1.69,.65],[29,43.5839,-11.2236,-3.0393,1.69,.65],[30,19.469,-3.7651,-.6564,1.2,.6]]){
 const x=X+sin(a)*d/2,y=Y-cos(a)*d/2,extra=w>1.6&&r!==23&&r!==26
 front('7F',r,'B16','준비대 냉동',x-(extra?.392:0)*cos(a),y-(extra?.392:0)*sin(a),a,extra?.67:w-.16,'frozen')
 if(extra)front('7F',r,'B17',r===21?'초밥 재료 냉장':'배식 보온',x+.392*cos(a),y+.392*sin(a),a,.67,r===21?'cold':'hot')
}
front('10F',1,'B18','미용도구 살균함',68.73,56.746,'E',.513,'uvcase')
front('10F',5,'B18','사료 밀폐 보관',48.65,72,'S',.97,'drycase')
add('12F',5,'B19','monitor','작품 상태 기록기',68.669,41.26,'E',.743,.42,.295)
front('13F',8,'B20','실습 재료 냉장',9.75,57.60,'N',1.26)
add('13F',8,'B20','wash','실습 손 세정대',8.82,57.33,'N',.906,.36,.4)
front('14F',4,'B21','찬 배식 냉장',42.95,73.46,'W',1.65)
front('14F',4,'B21','더운 배식 보온',42.95,71.43,'W',1.65,'hot')
add('15F',18,'B22','oven','탕비 전자레인지',49.65,65.99,'N',1.18,.55,.43)
front('16F',8,'B23','접시 보온',45.55,69.97,'E',1.15,'hot')
add('16F',8,'B23','hands','셰프 손 세정대',48.1,65.90,'N',0,.42,.38)
front('17F',6,'B24','바 잔 세척기',7.062,69.65,'N',.25,'washer')
front('17F',7,'B24','룸 식기 세척기',72.36,69.65,'N',.59,'washer')
// Bake directional colour once. The first white texel also colours all solid faces.
// In local space +u = right, +v = front, +b = up, as in FacilityMore.kit.
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
function build(k){
 const pos=[],col=[],uv=[],ix=[],blocks=[],labels=[],colors=new Map()
 let point,low,high
 function tint(c){
  if(!colors.has(c))colors.set(c,[16,8,0].map(s=>Math.round(255*linear((c>>s&255)/255))))
  return colors.get(c)
 }
 function vertex(u,v,b,color,U=.001,V=.999){
  const [x,y,h]=point(u,v,b)
  low[0]=min(low[0],x);low[1]=min(low[1],y);low[2]=min(low[2],h)
  high[0]=max(high[0],x);high[1]=max(high[1],y);high[2]=max(high[2],h)
  pos.push(x,h,-y);col.push(...color);uv.push(U,V)
 }
 const face=(n,a,b,c,d)=>ix.push(n+a,n+b,n+c,n+a,n+c,n+d)
 function rect(u,v,b,w,d,h,c,rot=0){
  const n=pos.length/3,tc=tint(c),bc=tc.map(i=>Math.round(i*.60)),co=cos(rot),si=sin(rot)
  for(const l of [0,1])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   vertex(u+(i*w*co-j*d*si)/2,v+(j*d*co+i*w*si)/2,b+l*h,l?tc:bc)
  }
  face(n,4,7,6,5);face(n,0,1,2,3)
  for(let j=0;j<4;j++)face(n,j,j+4,(j+1)%4+4,(j+1)%4)
 }
 const panel=(u,v,b,w,h,c)=>rect(u,v,b,w,.008,h,c)
 function sign(u,v,b,w,h,label,c=navy,text=white,back=false){
  const row=labels.push([label,c,text])-1,n=pos.length/3
  if(row>=64)throw Error('설비 글판 초과 '+k)
  const x=(row%2)*512,y=(row>>1)*64
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   vertex(u+(i-.5)*w*(back?-1:1),v,b+j*h,[255,255,255],(x+6+i*500)/1024,1-(y+61-j*58)/2048)
  }
  face(n,0,1,2,3)
 }
 function tool(kind,u,v,b,stand=false){
  const m=g.Tools26.build([[0,0,0,-1,0,.59,.4,stand?'바닥':'상판',[kind],['923336','daa85d','e4cbb3']]],linear)
  const n=pos.length/3
  for(let i=0;i<m.pos.length;i+=3)vertex(u+m.pos[i],v+m.pos[i+2],b+m.pos[i+1],m.rgb.slice(i,i+3))
  for(const j of m.ix)ix.push(n+j)
 }
 const kit=g.FacilityMore?.kit({rect,panel})
 const chrome=(u,v,b,w,d,h)=>rect(u,v,b,w,d,h,silver)
 function tap(x,v,z){
  chrome(x,v,z,.026,.026,.225);chrome(x,v+.059,z+.22,.026,.14,.026)
  chrome(x,v+.12,z+.194,.023,.028,.026);rect(x,v+.12,z+.188,.023,.028,.006,ink)
  rect(x+.034,v,z+.10,.05,.02,.018,teal)
 }
 function soap(x,v,b,c=teal){
  rect(x,v,b,.062,.059,.108,c);chrome(x,v,b+.108,.02,.02,.028)
  rect(x,v+.02,b+.136,.025,.062,.012,white);panel(x,v+.031,b+.035,.046,.04,white)
 }
 function model(q){
  const {type:t,name,w,d}=q
  if(['cold','hot','frozen','washer','locker'].includes(t)){
   const locker=t==='locker',hot=t==='hot',wash=t==='washer',deep=t==='frozen'
   const accent=hot?warm:deep?blue:wash?navy:teal,H=locker?1.815:.705
   rect(0,.007,0,w,.014,H,dark);rect(0,.016,H-.09,w-.012,.009,.085,accent)
   const m=locker?3:wash?1:2,h=(H-.115)/m
   for(let j=0;j<m;j++){
    const b=.014+j*h
    rect(0,.018,b,w-.022,.010,h-.014,hot?0xa19586:locker?ice:steel)
    {
     panel(0,.024,b+h-.094,w*.58,.045,dark)
     rect(0,.0275,b+h-.062,w*.57,.005,.019,silver)
     if(hot){panel(0,.029,b+.035,w*.74,h-.155,0x643b29);panel(0,.034,b+.054,w*.67,.018,brass)}
     if(locker){panel(w*.38,.027,b+.22,.09,.12,navy);panel(w*.38,.033,b+.25,.06,.018,mint)}
    }
   }
   sign(-w*.14,.022,H-.081,min(w*.64,.51),.067,w<.30?'세척':(locker?'신선 보관':name)+'   '+(hot?'65°C':deep?'−18°C':wash?'세척':'3°C'),dark,mint)
   for(let j=0;j<5;j++)panel(w*(.25+.042*j),.024,H-.068,min(.013,w*.027),.042,ink)
   panel(w*.45,.023,H-.054,.026,.022,hot?brass:mint)
   return
  }
  if(t==='scale'||t==='wrap'||t==='board'){
   rect(0,0,0,w,d,.048,steel)
   if(t==='scale'){
    tool('큰저울',0,0,.048)
   }else if(t==='board'){
    rect(0,.015,.048,w-.08,d-.08,.026,red)
    tool('흰도마칼',0,.01,.074)
   }else{
    rect(0,.045,.048,w-.08,.32,.017,white)
    for(const s of [-1,1])rect(s*.4,-.153,.048,.027,.14,.126,navy)
    chrome(0,-.152,.109,.78,.091,.09)
    {rect(0,-.099,.08,.76,.022,.028,ink);panel(0,.248,.006,.34,.03,teal)}
   }
   return
  }
  if(t==='wash'){
   rect(0,0,0,w,d,.068,steel)
   rect(-.027,.04,.068,w-.102,d-.138,.009,0x5f7a82)
   rect(-.027,.04,.077,w-.137,d-.17,.004,ice)
   rect(-.027,.04,.081,.036,.036,.002,ink)
   tap(-.037,-d*.5+.053,.068);soap(w*.5-.046,-d*.5+.071,.068)
   sign(0,d*.5+.002,.012,min(w-.02,.28),.048,'손 씻기',teal)
   return
  }
  if(t==='chest'){
   kit.freezer(w,d);sign(0,d/2+.011,.62,.45,.073,'빙과   −18°C',navy,mint)
   return
  }
  if(t==='floral'){
   rect(0,0,0,w,d,.28,navy);rect(0,-d*.44,.28,w,.05,1.46,teal)
   for(const s of [-1,1])rect(s*(w/2-.02),0,.28,.04,d,1.46,steel)
   rect(0,0,1.74,w,d,.19,teal);sign(0,d/2+.002,1.78,.67,.103,'절화 냉장   6°C',teal)
   for(let j=0;j<2;j++){
    const b=.28+j*.72
    rect(0,0,b,w,d,.037,silver)
    for(let i=-1;i<=1;i++){
     const u=i*.211
     rect(u,.032,b+.037,.16,.18,.23,ice)
     for(let n=-1;n<=1;n++){
      const h=.48+.052*cos(j+i+n*3)
      rect(u+n*.055,.032,b+.267,.014,.017,h-.267,0x398264)
      rect(u+n*.055,.032,b+h,.073,.081,.076,[0xf4c960,0xf69e96,0xe9d4f3][(i+j+1)%3])
     }
    }
   }
   {rect(0,d*.49,.28,.022,.018,1.46,steel);chrome(.047,d*.51,.79,.018,.035,.26)}
   return
  }
  if(t==='buffet'){
   rect(0,0,0,w,d,.14,steel)
   for(const s of [-1,1])rect(s*(w/2-.045),-.095,.14,.043,.043,.53,dark)
   rect(0,-.095,.67,w,.25,.06,dark);rect(0,-.095,.652,w-.18,.21,.018,brass)
   for(let i=0;i<5;i++){
    const x=(i-2)*w/5
    chrome(x,0,.14,w/5-.043,d-.072,.034)
    rect(x,0,.174,w/5-.079,d-.11,.012,[0xb76242,0x779d4c,0xe8d89e,0xa86334,0xede8ce][i])
    rect(x+.082,.139,.186,.023,.215,.016,silver,-.49)
   }
   sign(0,d/2+.005,.031,.64,.085,name+'   65°C',red)
   return
  }
  if(t==='snack'){
   rect(0,0,0,w-.04,d-.04,.10,dark);rect(0,0,.10,w,d,.73,steel)
   rect(0,0,.83,w+.016,d+.016,.05,silver)
   rect(-.075,.033,.88,.35,.27,.008,navy)
   {
    rect(-.075,.033,.888,.305,.232,.006,ice);tap(-.09,-.148,.88);soap(.216,-.132,.88)
    panel(0,d/2+.004,.14,.555,.65,silver);panel(0,d/2+.01,.67,.47,.083,teal)
    sign(0,d/2+.016,.682,.435,.061,'음료 냉장   3°C')
    rect(0,d/2+.022,.57,.31,.029,.027,navy)
    for(let i=0;i<4;i++)panel(0,d/2+.013,.19+i*.033,.4,.016,0x6b7e86)
   }
   return
  }
  if(t==='hands'){
   tool('작은개수대',0,0,0,true);sign(0,.189,.61,.285,.074,'손 씻기',teal)
   return
  }
  if(t==='bus'||t==='taxi'){
   const bus=t==='bus',c=bus?0x196a9a:0xe6a72c,txt=bus?white:navy,s=bus?-1:1
   const line=bus?'BUS   백화점 앞   207   503':'TAXI   택시 승차장'
   rect(0,-.011,-.104,w+.10,.58,.104,0xc7c2b6)
   // Seat centre is local zero. The cantilever extends towards the vehicles.
   for(const x of [-1,1]){
    const u=x*(w/2-.16)
    rect(u,-.21,0,.12,.125,2.51,navy)
    rect(u,.426,2.38,.088,1.83,.106,navy)
    {rect(u,-.21,0,.192,.145,.15,steel);rect(u,-.21,1.31,.128,.13,.18,c)}
   }
   rect(0,.56,2.49,w,d,.091,steel)
   rect(0,.56,2.581,w-.115,d-.115,.021,0x678792)
   rect(0,.56+d/2,2.34,w,.085,.26,c)
   sign(0,.61+d/2,2.37,3.23,.194,line,c,txt)
   sign(0,.551-d/2,2.495,2.72,.081,line,navy,white,true)
   rect(0,-.29,2.17,w-.32,.085,.29,c)
   sign(0,-.243,2.22,2.82,.184,line,c,txt)
   sign(0,-.34,2.22,2.82,.184,line,c,txt,true)
   kit.bench(2.10,.405)
   rect(0,-.197,.555,2.1,.039,.242,wood)
   for(const i of [-1,1])rect(.923*i,-.178,.44,.045,.041,.34,navy)
   const a=s*(w/2-.573)
   rect(a,-.27,.56,.758,.079,1.354,navy)
   panel(a,-.224,.613,.669,1.242,white)
   rect(a,-.24,0,.08,.08,.57,navy)
   for(let i=-2;i<=2;i++)rect(i*.843,.56,2.603,.045,d-.09,.02,silver)
   for(const j of [-1,1])rect(.43*j,0,.449,.038,.39,.077,navy)
   sign(a,-.216,1.633,.617,.166,bus?'노선 안내':'택시 안내',c,txt)
   for(let j=0;j<2;j++){
    const h=1.39-.401*j
    sign(a,-.216,h,.616,.139,bus?['207  중앙역','503  시청'][j]:['줄 서는 곳','한 줄 대기'][j],white,navy)
    rect(a,-.215,h-.115,.484,.011,.018,c)
    for(const u of [-.202,0,.202])rect(a+u,-.211,h-.135,.05,.017,.053,navy)
   }
   sign(a,-.216,.686,.602,.105,bus?'백화점 앞':'승차 전용',navy)
   const post=-s*(w/2-.147)
   rect(post,-.169,1.68,.523,.086,.415,c)
   sign(post,-.122,1.766,.47,.228,bus?'BUS':'TAXI',c,txt)
   return
  }
  if(t==='craft'||t==='press'){
   // Slim shelf supports occupy gaps between the actual shop26 merchandise lots.
   const posts=t==='craft'?[[-.52,.31],[-.20,-.30],[.34,.285],[.10,-.295]]:
    [[-.47,.21],[-.46,-.24],[.36,-.27],[.48,.06]]
   for(const [u,v] of posts)rect(u,v,0,.026,.026,.398,navy)
   for(const j of [-1,1])rect(0,.3*j,.385,w-.03,.049,.013,steel)
   rect(0,0,.398,w,d,.042,oak)
   rect(0,.017,.44,w-.056,d-.06,.012,white)
   rect(0,-.325,.452,w-.008,.05,.212,teal)
   sign(0,-.297,.49,.904,.127,name,teal)
   if(t==='press'){
    rect(0,0,.452,.556,.41,.054,dark)
    rect(0,-.179,.506,.12,.081,.307,navy)
    rect(0,.06,.71,.517,.366,.068,warm)
    {
     rect(0,.058,.687,.51,.361,.023,steel)
     rect(0,.05,.779,.064,.306,.058,navy);rect(0,.215,.809,.26,.043,.044,ink)
     rect(0,.06,.506,.328,.312,.01,0x366c87);rect(0,.017,.516,.463,.129,.011,0x366c87)
     for(let i=0;i<3;i++)rect(.379,.17-i*.12,.453,.135,.11,.017,[red,navy,teal][i])
    }
   }else{
    rect(-.145,.027,.452,.49,.433,.012,teal)
    {
     rect(-.157,.024,.464,.347,.32,.015,white)
     for(let j=0;j<3;j++)for(let i=0;i<2;i++)rect(.195+i*.134,-.11+j*.144,.452,.113,.122,.048,[red,teal,brass][(j+i)%3])
     for(let j=0;j<2;j++)rect(-.195+j*.10,.017,.479,.067,.082,.008,[red,brass][j],.24)
     for(let j=0;j<4;j++)rect(-.475,.19-j*.102,.452,.052,.087,.033,0x58869c)
    }
   }
   return
  }
  if(t==='play'){
   // Front arc of the 60 cm radius plinth. Keep v=.20..50 clear of the xylophone (v<=.171).
   rect(0,0,0,.431,.206,.168,wood)
   rect(0,0,.168,w,d,.041,oak);rect(0,0,.209,w-.047,d-.043,.013,teal)
   for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    const u=(j-2)*.107,v=(i-.5)*.113
    rect(u,v,.222,.098,.103,.045,[warm,brass,white,blue][(j+i)%4])
    rect(u,v,.267,.048,.048,.018,[warm,brass,white,blue][(j+i)%4])
   }
   return
  }
  if(t==='tester'||t==='mirror'){
   rect(0,0,0,w,d,.029,brass)
   if(t==='mirror'){
    rect(0,-.12,.029,.34,.025,.387,brass)
    panel(0,-.104,.049,.309,.353,ice);panel(0,-.098,.38,.27,.009,white)
   }
   {
    soap(-.078,.023,.029,0x8facb6);soap(-.005,.01,.029,0xba7480)
    rect(.075,.015,.029,.072,.11,.078,silver)
    for(let i=-1;i<=1;i++)rect(.075+.019*i,.018,.107,.013,.069,.041,white)
   }
   return
  }
  if(t==='loupe'){
   rect(0,0,0,w,d,.024,navy);rect(0,0,.024,w-.025,d-.022,.009,0x395269)
   rect(.065,-.081,.033,.022,.024,.172,brass)
   {
    rect(.011,-.081,.189,.115,.02,.017,brass)
    rect(-.023,-.013,.201,.137,.144,.018,brass)
    rect(-.023,-.013,.219,.107,.112,.003,ice)
    for(let i=0;i<4;i++)rect(-.043+.046*i,.079,.033,.029,.033,.014,silver)
   }
   return
  }
  if(t==='shoe'){
   rect(0,0,0,w,d,.044,wood)
   for(let i=0;i<3;i++)rect(-.048,.092-.097*i,.044,.116,.082,.026,silver)
   rect(.072,0,.044,.038,.302,.016,navy);rect(.072,.104,.061,.069,.083,.012,steel)
   return
  }
  if(t==='power'){
   rect(0,.013,0,w,.023,.146,navy)
   {
    for(let i=-1;i<=0;i++){
     const a=(i+.15)*w*.304
     panel(a,.027,.027,min(w*.221,.096),.096,white)
     for(const s of [-1,1])panel(a+s*.019,.033,.067,.01,.015,ink)
    }
    panel(w*.28,.03,.092,min(w*.22,.094),.021,teal);panel(w*.28,.03,.046,.07,.015,mint)
    if(w>.5){panel(0,.016,.143,.33,.078,navy);sign(0,.023,.15,.31,.065,'시연 전원',navy)}
   }
   return
  }
  if(t==='uvcase'||t==='drycase'){
   const uv=t==='uvcase'
   rect(0,.014,.025,w,.025,.607,white)
   panel(0,.03,.087,w-.076,.433,uv?0x3c5d87:wood)
   {
    for(const s of [-1,1])rect(0,.039,.283+s*.113,w-.116,.012,.014,silver)
    for(let i=0;i<7;i++)rect(-.27+i*.09,.04,.183,.028,.01,.143,uv?ice:oak)
    sign(0,.03,.528,.582,.078,name,teal)
   }
   return
  }
  if(t==='monitor'){
   rect(0,0,0,w,d,.024,dark);rect(0,-.11,.024,w,.027,.254,navy)
   panel(0,-.094,.05,w-.037,.201,0x2b6675)
   {
    sign(0,-.088,.17,.357,.061,'작품 상태 기록',navy,mint)
    for(let i=0;i<4;i++)panel(-.11+i*.066,-.087,.078,.043,.028+i*.018,mint)
    for(let i=0;i<4;i++)rect(0,.021+i*.029,.024,.34,.021,.006,silver)
   }
   return
  }
  if(t==='oven'){
   // Suspended beneath the 1.615 m upper cupboard, above the mug rack.
   rect(0,0,-.03,.593,.476,.03,steel)
   for(const side of [-1,1]){
    rect(side*.285,-.152,0,.018,.114,.435,navy)
    rect(side*.285,-.018,.002,.014,.369,.023,navy)
   }
   rect(0,0,0,w,d,.312,steel);panel(-.061,d*.5+.006,.024,.379,.255,dark)
   {
    panel(-.061,d*.5+.012,.065,.295,.164,navy)
    panel(.184,d*.5+.006,.185,.113,.075,ink)
    sign(.184,d*.5+.012,.19,.107,.04,'00 00',ink,mint)
    for(let i=0;i<3;i++)panel(.185,d*.5+.009,.045+i*.04,.089,.025,white)
    rect(.143,d*.5+.024,.028,.019,.033,.236,silver)
   }
   return
  }
  throw Error('설비 종류 누락 '+t)
 }
 for(const q of sites[k]||[]){
  const a=typeof q.f==='number'?q.f:angle[q.f],c=cos(a),s=sin(a)
  point=(u,v,b)=>[q.x+c*u+s*v,q.y+s*u-c*v,q.z+b]
  const block={...q}
  {
   const start=ix.length
   low=[Infinity,Infinity,Infinity];high=[-Infinity,-Infinity,-Infinity]
   model(q)
   const tris=(ix.length-start)/3
   if(!tris||tris>1500||![...low,...high].every(Number.isFinite))throw Error(k+' '+q.name+' '+tris)
   block.near={start,end:ix.length,tris,low,high}
  }
  blocks.push(block)
 }
 return {pos,col,uv,ix,blocks,labels}
}
function atlas(T,labels){
 const c=document.createElement('canvas');c.width=1024;c.height=64*Math.max(1,2**Math.ceil(Math.log2(Math.ceil(labels.length/2))))
 const a=c.getContext('2d'),hex=v=>'#'+v.toString(16).padStart(6,'0')
 a.textBaseline='middle';a.textAlign='center'
 labels.forEach(([label,bg,fg],i)=>{
  const x=(i%2)*512,y=(i>>1)*64
  a.fillStyle=hex(bg);a.fillRect(x,y,512,64);a.fillStyle=hex(fg)
  a.font='bold 46px Pretendard, sans-serif';a.fillText(label,x+256,y+34,465)
 })
 a.fillStyle='#fff';a.fillRect(0,0,5,5)
 const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding
 tex.repeat.y=2048/c.height;tex.offset.y=1-tex.repeat.y;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 return tex
}
const live=new Map()
function mount(T,parent,key,h){
 if(!sites[key]||!parent||live.has(key))return
 const m=build(key),geo=new T.BufferGeometry(),root=new T.Group()
 geo.setAttribute('position',new T.Float32BufferAttribute(m.pos,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(m.col,3,true))
 geo.setAttribute('uv',new T.Float32BufferAttribute(m.uv,2))
 geo.setIndex(m.ix)
 geo.setDrawRange(0,m.ix.length)
 const tex=m.labels.length?atlas(T,m.labels):null
 const mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Wide · 설비28 '+key;root.name=mesh.name
 root.position.y=h;root.add(mesh)
 // 정밀 모형 한 벌. 카메라 위치와 화면 폭이 바뀌어도 같은 정점·면·글자판을 쓴다.
 const stats={key,objects:m.blocks.length,tri:m.ix.length/3,calls:1,light:false}
 parent.add(root);root.updateMatrixWorld(true);live.set(key,stats)
 return ()=>{live.delete(key);root.removeFromParent();geo.dispose();mat.dispose();tex?.dispose()}
}
g.Facility28={
 inside(B,T,k,h){
  const unit=k==='B1'||k==='1F'
  const drop=mount(T,unit?B.C.unit21.scene:B.C.groups.slice,k,k==='B1'?.022:h)
  if(drop){const old=B.dispose;B.dispose=function(...a){drop();return old.apply(this,a)}}
 },
 outside(T,scene){mount(T,scene,'밖',0)},
 info:()=>Array.from(live.values()),
 audit:()=>Object.keys(sites).flatMap(k=>build(k).blocks)
}
})(globalThis)
