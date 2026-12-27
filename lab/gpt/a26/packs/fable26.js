// AN'S · 24 Dec. These fixtures have one immutable, metre-scale mesh per finish.
// Coordinates are game X,Z. Local X runs across the front, Z points to the reader.
// A single type atlas serves the entire floor. No LOD, camera or time-dependent choices.
(function(G){
'use strict'
const eye40T=!/[?&]eye40T=0(?:&|$)/.test(G.location?.search||'')
function make(T,parent,key,h,external=false){
 const root=new T.Group(),stats={level:key,tri:0,draws:0,items:[]},trash=[]
 root.name='AN’S · 디테일 1224 · '+key
 const {sin,cos,min,max,PI,hypot}=Math,tw=2*PI,N=PI,E=PI/2,W=-PI/2,S=0
 const ink='253139',black='171b22',paper='fff6e3',brass='cea565',gold='efc889',tin='bccacf',steel='748992',edge='eef4ed',oak='c18755',dark='53372a',teal='207468',red='be4325',blue='235c92',aqua='91d4d0'
 const packs={},colors={},q=(name)=>packs[name]||(packs[name]={p:[],c:[],i:[],uv:[]})
 const col=c=>colors[c]||(colors[c]=new T.Color(parseInt(c,16)).convertSRGBToLinear())
 let xf=[0,0,0,1,0],it,sh
 const menuSlots42=[]
 const pt=(x,z,y)=>[xf[0]+x*xf[3]+z*xf[4],xf[2]+y,xf[1]+z*xf[3]-x*xf[4]]
 function at(name,X,Z,a,H=0){
  xf=[X,Z,H,cos(a),sin(a)]
  it={name,tri:0,lo:[1e6,1e6,1e6],hi:[-1e6,-1e6,-1e6]};stats.items.push(it)
 }
 function local(x,z,y,a,fn){let last=xf,[X,Y,Z]=pt(x,z,y)
  xf=[X,Z,Y,last[3]*cos(a)-last[4]*sin(a),last[3]*sin(a)+last[4]*cos(a)]
  fn();xf=last}
 function face(v,c,light=1,kind='solid',uv){
  const p=q(kind),idx=p.p.length/3,l=col(c)
  for(const a of v){
   const u=pt(...a)
   for(let j=0;j<3;j++){it.lo[j]=min(it.lo[j],u[j]);it.hi[j]=max(it.hi[j],u[j])}
   p.p.push(...u);p.c.push(l.r*light,l.g*light,l.b*light)
  }
  for(let j=2;j<v.length;j++){p.i.push(idx,idx+j-1,idx+j);it.tri++;stats.tri++}
  if(uv)p.uv.push(...uv)
 }
 function skin(A,B,c,k='solid',light=1,closed=true){
  for(let j=0;j<A.length-(closed?0:1);j++){
   let n=(j+1)%A.length,dx=A[n][0]-A[j][0],dz=A[n][1]-A[j][1],d=hypot(dx,dz)||1
   face([A[j],A[n],B[n],B[j]],c,light*(.78+.155*dx/d-.075*dz/d),k)
  }
 }
 function rim(x,z,y,w,d,r=0,n=2){
  if(!r)return [[x-w/2,z-d/2,y],[x+w/2,z-d/2,y],[x+w/2,z+d/2,y],[x-w/2,z+d/2,y]]
  let a=[];r=min(r,w*.499,d*.499)
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){let t=(j+i/n)*PI/2
   a.push([x+(j===1||j===2?-1:1)*(w/2-r)+r*cos(t),z+(j>1?-1:1)*(d/2-r)+r*sin(t),y])}
  return a
 }
 function box(x,z,y,w,d,H,c,r=0,k='solid'){
  const A=rim(x,z,y,w,d,r),B=rim(x,z,y+H,w,d,r)
  face(A,c,.48,k);skin(A,B,c,k);face(B,c,1.06,k)
 }
 function pad(x,z,y,w,d,H,c,r=.025){
  const f=min(H*.25,w*.08,d*.08,r*.53),a=rim(x,z,y,w-f,d-f,r),b=rim(x,z,y+f,w,d,r),t=rim(x,z,y+H-f,w,d,r),u=rim(x,z,y+H,w-f*2,d-f*2,r*.7)
  face(a,c,.55);skin(a,b,c,'solid',.73);skin(b,t,c);skin(t,u,c,'solid',1.27);face(u,c,1.03)
 }
 function turn(x,z,y,profile,c,n=12,ov=1){
  let a
  for(let [h,r,co] of profile){
   let b=[];for(let i=0;i<n;i++){let p=i*tw/n;b.push([x+cos(p)*r,z+sin(p)*r*ov,y+h])}
   if(a)skin(a,b,co||c);else face(b,c,.56);a=b
  }
  face(a,profile.at(-1)[2]||c,1.065)
 }
 function cyl(x,z,y,r,H,c,n=12,r1=r,ov=1){turn(x,z,y,[[0,r],[H,r1]],c,n,ov)}
 function bar(x,z,y,u,v,w,r,c,n=6){
  const A=new T.Vector3(x,z,y),B=new T.Vector3(u,v,w),d=B.clone().sub(A).normalize()
  const l=d.clone().cross(Math.abs(d.z)>.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize(),m=d.clone().cross(l)
  let a=[],b=[]
  for(let i=0;i<n;i++){let t=tw*i/n,k=l.clone().multiplyScalar(r*cos(t)).addScaledVector(m,r*sin(t));a.push(A.clone().add(k).toArray());b.push(B.clone().add(k).toArray())}
  face(a,c,.83);skin(a,b,c);face(b,c,1.04)
 }
 function line(p,r,c,n=5){for(let i=1;i<p.length;i++)bar(...p[i-1],...p[i],r,c,n)}
 function rail(x,z,y,w,d,H,c,r=.012){for(let i of [-1,1]){box(x,z+i*(d-r)/2,y,w,r,H,c);box(x+i*(w-r)/2,z,y,r,d-r*2,H,c)}}
 function shade(x,z,w,d,y=0){face(rim(x,z,y+.002,w,d),'261b18',1,'foot',[0,0,1,0,1,1,0,1])}
 const A=key==='roof'&&eye40T?512:key==='yard'&&eye40T?256:1024,tiles=new Map();let can,g,X=2,Y=2,row=0
 function print(x,z,y,w,H,title,bg=ink,fg=paper,a=0,flat=false,px=0,draw){
  if(!can){can=document.createElement('canvas');can.width=can.height=A;g=can.getContext('2d')}
  const id=[title,bg,fg,px,(w/H).toFixed(2)].join('|')
  if(!tiles.has(id)){
   const W=px||min(234,max(64,Math.ceil(w*225))),D=min(252,max(22,Math.ceil(W*H/w)))
   if(X+W+3>A){Y+=row+6;X=2;row=0}
   if(Y+D+2>A)throw Error('Type atlas '+key+' '+title)
   g.save();g.translate(X,Y);g.fillStyle='#'+bg;g.fillRect(-2,-2,W+4,D+4)
   if(draw)draw(g,W,D)
   else{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#'+fg;g.font='bold '+Math.floor(D*.69)+'px Pretendard,"Noto Sans CJK KR",sans-serif';g.fillText(title,W*.5,D*.51,W*.89)}
   g.restore();tiles.set(id,[X/A,Y/A,(X+W)/A,(Y+D)/A]);X+=W+6;row=max(row,D)
  }
  let [l,t,r,b]=tiles.get(id),u=w/2,v=H/2
  local(x,z,y,a,()=>face(flat?[[-u,v,0],[u,v,0],[u,-v,0],[-u,-v,0]]:[[-u,0,-v],[u,0,-v],[u,0,v],[-u,0,v]],'ffffff',1,'type',[l,b,r,b,r,t,l,t]))
 }
 function close(){
  if(!stats.tri)return
  for(let [k,p] of Object.entries(packs)){
   if(p.p.some(v=>!Number.isFinite(v)))throw Error('invalid coordinates '+key)
   let g=new T.BufferGeometry(),o={vertexColors:true,side:T.DoubleSide}
   for(const [nm,ar,d]of [['position',p.p,3],['color',p.c,3],['uv',p.uv,2]])if(ar.length)g.setAttribute(nm,new T.Float32BufferAttribute(ar,d))
   g.setIndex(p.i)
   if(k==='type'||k==='foot'){
    let img=can
    if(k==='foot'){img=document.createElement('canvas');img.width=img.height=64;let c=img.getContext('2d')
     for(let i=0;i<9;i++){c.fillStyle='rgba(255,255,255,.12)';c.fillRect(i,i,64-2*i,64-2*i)}}
    o.map=new T.CanvasTexture(img);o.map.flipY=false;o.map.encoding=T.sRGBEncoding;o.map.anisotropy=k==='foot'?1:4;trash.push(o.map)
    if(k==='type'&&menuSlots42.length)G.Menu42?.push({labels:o.map,rects:menuSlots42})
   }
   if(k==='glass'||k==='foot'){o.transparent=true;o.depthWrite=false;o.opacity=k==='glass'?.19:.45}
   const m=new T.MeshBasicMaterial(o),mesh=new T.Mesh(g,m);m.forceSinglePass=true;mesh.name=root.name+' · '+k;root.add(mesh);trash.push(g,m);stats.draws++
  }
  // 형상과 글자판을 다 만든 뒤 조립용 숫자 배열만 놓아 준다. 화면에는 같은 버퍼가 남는다.
  if(eye40T&&/^(?:1[4-7]F|roof|yard)$/.test(key)){
   for(const name of Object.keys(packs))delete packs[name]
   tiles.clear()
  }
  if(!external)root.position.set(-260,h,-18)
  parent.add(root);return {root,stats,dispose(){root.removeFromParent();trash.forEach(t=>t.dispose());if(can)can.width=can.height=1}}
 }
 function legs(w,d,H,c,rad=.018,spread=0,y=0){
  for(let i of [-1,1])for(let j of [-1,1])bar(i*w/2,j*d/2,y,i*(w/2-spread),j*(d/2-spread),y+H,rad,c)}
 function foot(w,d,H=.07){shade(0,0,w+.04,d+.04);box(0,0,0,w-.044,d-.04,H,ink)}
 function baby(co,wood,style=0){
  shade(0,0,.46,.44);legs(.414,.39,.535,wood,.022,.064)
  for(let i of [-1,1]){bar(i*.18,-.16,.27,i*.18,.16,.27,.014,wood);bar(i*.144,-.138,.51,i*.15,-.18,.838,.016,wood);bar(i*.16,.105,.51,i*.16,.11,.716,.016,steel)}
  box(0,.148,.272,.346,.091,.024,wood,.021)
  pad(0,0,.502,.358,.329,.06,co,.057);pad(0,-.15,.55,.35,.066,.29,co,.031)
  box(0,.12,.699,.421,.207,.038,style?paper:wood,.051)
  cyl(.119,.127,.737,.042,.004,style?wood:co);cyl(.119,.127,.741,.033,.002,ink)
  for(let i of [-1,1])bar(.112*i,-.112,.619,.062*i,.016,.57,.011,ink)
 }
 function phone(x,z,y,j,up=false){
  const c=[blue,'876473','216453','514575'][j%4]
  local(x,z,y,0,()=>{
   if(up){
    pad(0,0,0,.158,.12,.031,ink,.025)
    pad(0,-.014,.02,.082,.021,.162,steel,.01)
    box(0,-.002,.036,.073,.006,.138,c,.003)
    print(0,.002,.103,.064,.052,(71+j*5)+'%',c,edge)
    box(0,.003,.15,.032,.002,.004,ink)
    box(0,.042,.031,.052,.006,.002,'8acf89')
   }else{
    box(0,0,0,.076,.148,.009,steel,.009)
    box(0,0,.009,.073,.145,.001,black,.008)
    print(0,0,.0104,.067,.137,'배터리'+j,c,edge,S,true,78,(g,W,H)=>{
     g.fillStyle='#16222f';g.fillRect(W*.34,4,W*.32,6)
     g.font='bold 20px Pretendard';g.fillStyle='white';g.fillText((63+j*8)+'%',19,62)
     g.strokeStyle='white';g.lineWidth=2;g.strokeRect(22,81,34,17)
     g.fillStyle='#89d6a4';g.fillRect(25,84,18+j*3,11)
     g.fillStyle='#fff8ed';g.fillRect(23,H-7,31,2)
    })
   }
  })
 }
 if(key==='B1'){
 // Open reach below the south shelf. The extinguisher stays to its left.
 at('반찬 준비 · 슬림 냉장 작업대',333.54,-41.902,N)
 shade(0,0,1.21,.421);legs(1.11,.333,.107,steel,.024)
 box(0,0,.094,1.155,.368,.738,tin,.016)
 for(let j of [-1,1]){
  box(j*.284,.191,.143,.549,.019,.581,steel,.008);box(j*.284,.203,.155,.526,.011,.555,tin)
  bar(j*.39,.223,.648,j*.18,.223,.648,.012,ink)
  for(let x of [.192,.38])bar(j*x,.205,.648,j*x,.224,.648,.009,ink)
 }
 for(let i=-7;i<=7;i++)box(i*.062,.19,.755,.039,.016,.014,ink)
 box(0,0,.83,1.191,.407,.053,edge,.018)
 box(0,-.194,.876,1.18,.019,.211,tin)
 for(let i of [-1,1])bar(.48*i,-.167,1.362,.48*i,-.024,1.535,.012,steel)
 box(0,-.10,1.53,1.19,.2,.032,tin,.009)
 for(let i=-2;i<=2;i++){
  let x=i*.183,y=1.562,H=.148+i*.013
  cyl(x,-.101,y,.069,H,['965334','c6954f','cfc08d','a55426','6f854d'][i+2]);cyl(x,-.101,y+H,.073,.024,ink)
  box(x,-.03,y+.038,.077,.004,.056,paper)
 }
 box(-.275,.014,.884,.491,.29,.026,oak,.022)
 for(let j=0;j<7;j++)bar(-.411,-.059+.024*j,.91,-.098,-.059+.024*j,.91,.0015,'a3693e')
 turn(.238,0,.883,[[0,.078],[.026,.093],[.11,.173],[.12,.177],[.125,.164],[.037,.081,steel]],tin,16)
 at('수산 · 싱크 걸침식 위생 도마',265.995,-43.321,S)
 for(let x of [-.36,.36])box(x,0,.95,.058,.514,.032,steel,.01)
 box(0,0,.982,.872,.488,.042,'77b7c1',.021)
 box(0,0,1.024,.821,.448,.005,'afdbd9',.023)
 rail(0,0,1.029,.75,.377,.002,'5a9899',.006)
 for(let i=0;i<7;i++)bar(-.226+i*.036,-.102,1.032,-.198+i*.037,.125,1.032,.0012,'8ec5c3',4)
 local(.184,0,1.032,.83,()=>{
  face([[-.173,-.021,.002],[.035,-.021,.002],[.035,.024,.002],[-.121,.017,.002]],edge)
  box(.101,0,.002,.147,.036,.025,ink,.012)
  for(let i of [.065,.135])cyl(i,0,.027,.004,.003,brass,6)
 })
 for(let i=0;i<2;i++){
  at('청과 · 무게와 봉투 '+(i+1),[283.9,290.5][i],-40.762,N)
  foot(.487,.484);box(0,0,.07,.43,.431,.695,i?'516e46':'345c49',.022)
  box(0,.219,.113,.362,.011,.572,'b1c694');box(0,.233,.63,.202,.021,.023,tin)
  box(0,0,.765,.495,.495,.034,oak,.016);box(0,.009,.8,.43,.38,.082,steel,.028)
  box(0,.009,.882,.401,.33,.017,edge,.032);box(0,.009,.899,.355,.286,.004,tin,.036)
  bar(0,-.201,.8,0,-.201,1.294,.017,ink,10)
  pad(0,-.18,1.163,.318,.056,.168,ink,.022)
  print(0,-.15,1.264,.271,.08,'0.000 kg','192d2a','a6f2cb')
  for(let k=-2;k<=2;k++)box(k*.043,-.149,1.185,.033,.009,.017,k===2?red:tin)
  for(let j of [-1,1])bar(.143*j,-.21,1.333,.143*j,-.21,1.452,.006,tin)
  bar(-.151,-.21,1.432,.151,-.21,1.432,.009,steel)
  bar(-.123,-.21,1.431,.123,-.21,1.431,.037,'f8fbeb',12)
  box(0,-.174,1.349,.234,.003,.082,'e1eddb')
  print(0,.227,.474,.292,.084,i?'채소 저울':'과일 저울','345540',paper)
 }
 for(let j of [-1,1]){
  at('퇴식구 · 분리수거 '+j,300+j*16.25,-10.2,S)
  foot(.56,.555);box(0,0,.07,.551,.539,.73,'8f785d',.032)
  for(let s of [-1,1]){
   let x=.131*s,c=s>0?'315e6c':'567248'
   box(x,.265,.132,.249,.024,.601,c,.011)
   bar(x-.063,.287,.672,x+.063,.287,.672,.008,edge)
   print(x,.28,.49,.222,.068,s>0?'빈 병':'종이컵',c)
   box(x,0,.8,.26,.541,.034,tin)
   cyl(x,0,.833,.108,.012,edge,16,undefined,1.3)
   cyl(x,0,.845,.088,.003,black,16,undefined,1.34)
  }
  box(0,-.246,.83,.545,.032,.141,oak,.014);print(0,-.228,.894,.461,.087,'분리수거',ink)
  at('유아 의자 · 정수대 옆 '+j,300+j*18.6,5.89,-j*E)
  baby(j<0?'d28b46':'6d937e',oak,1)
 }
}

if(key==='1F'){
 for(const x of [312.2,314.3,316.4]){
  at('상영 포스터 · 양면 압착 받침',x,-26.6,S,.036)
  shade(0,0,1.04,.446);box(0,0,0,.955,.386,.009,'18171b',.032)
  pad(0,0,.009,1,.42,.028,'37363b',.041)
  box(0,0,.037,.974,.396,.005,'b39569',.033)
  box(0,0,.042,.965,.388,.008,ink,.033)
  for(let s of [-1,1]){
   box(0,s*.059,.05,.899,.043,.033,'574e42',.01)
   bar(-.43,.077*s,.081,.43,.077*s,.081,.0045,gold)
   for(let j of [-1,1]){
    cyl(j*.409,.129*s,.05,.018,.005,steel,10)
    cyl(j*.409,.129*s,.055,.011,.006,brass,6)
    face([[.32*j,s*.08,.05],[.32*j,s*.146,.05],[.32*j,s*.08,.082]],brass)
   }
  }
 }
}

if(key==='4F'){
 for(let j=-1;j<=1;j++){
  at(['마들렌','베리 타르트','크루아상'][j+1]+' · 경첩식 유리 덮개',295.8,-27.5+j,E,1.072)
  const section=[[-.263,0],[-.263,.262],[.11,.262],[.166,.253],[.211,.23],[.246,.183],[.264,.13],[.264,0]]
  let ring=x=>section.map(([z,y])=>[x,z,y])
  skin(ring(-.429),ring(.429),'c6e7e8','glass',1,false)
  for(let s of [-1,1]){
   face(ring(.429*s),'c6e7e8',1,'glass')
   line(ring(.429*s),.007,brass);box(.429*s,0,0,.017,.531,.011,brass)
   bar(.34*s,-.26,.007,.27*s,-.26,.007,.014,dark)
  }
  bar(-.435,.264,.006,.435,.264,.006,.007,gold)
  line([[-.089,-.154,.262],[-.089,-.154,.298],[.089,-.154,.298],[.089,-.154,.262]],.01,brass,7)
  face([[-.421,.239,.192],[.421,.239,.192],[.421,.235,.198],[-.421,.235,.198]],edge)
 }
 for(let [j,z] of [[0,-25.15],[1,-30.3]]){
  at('바리스타 · 후면 통풍구와 휘장',295.78,z,E,1.022)
  box(0,.239,.082,.695,.013,.343,'103d38',.005)
  pad(0,.247,.09,.68,.015,.32,'226155',.006)
  for(let i=-6;i<=6;i++)for(let s of [-1,1])box(.225*s+i*.014,.256,.124,.006,.005,.122,ink)
  for(let s of [-1,1]){
   box(.343*s,.233,.058,.012,.032,.389,brass)
   box(0,.252,.244+s*.16,.686,.011,.009,brass)
  }
  print(0,.258,.263,.298,.073,j?'TORREFAZIONE':'CAFFÈ','1c4d46',gold)
  bar(-.061,.26,.193,.061,.26,.193,.002,brass)
  // The grinder hopper has a nickel collar, a graduated dosing scale and a crowned lid.
  local(.56,.011,0,0,()=>{
   for(let h of [.054,.287,.327,.454])cyl(0,0,h,h>.4?.111:.095,.013,h>.3?brass:tin,14)
   cyl(0,0,.486,.09,.008,'304542',12,.076)
   cyl(0,0,.494,.019,.017,brass,10)
   for(let n=0;n<5;n++)box(0,.096,.16+n*.02,n%2?.017:.032,.006,.004,gold)
  })
 }
}

if(key==='5F'){
 at('책 정원 · 결제',295.71,-29.52,E,1.021)
 pad(0,0,0,.342,.243,.026,ink)
 bar(-.033,-.041,.022,-.033,-.078,.166,.026,steel)
 box(-.032,-.069,.113,.266,.032,.178,black,.012)
 print(-.032,-.051,.202,.24,.138,'책 정원','234339',gold)
 print(-.032,-.087,.202,.237,.14,'주문 확인','2a373c',edge,N)
 local(.097,.072,.025,0,()=>{
  pad(0,0,0,.121,.144,.063,'4b4d49')
  print(0,-.028,.065,.101,.051,'CARD',ink,'9df1bb',0,true)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)box(i*.029,.014+j*.017,.064,.023,.011,.004,i===1&&j===2?teal:tin)
  box(0,.073,.031,.091,.001,.007,black)
 })
 at('반납 · 황동 스탠드',295.95,-26.772,N,1.02)
 box(0,0,.351,.621,.039,.236,'264738',.016)
 for(let i of [-1,1]){
  pad(.243*i,0,0,.098,.06,.016,brass)
  bar(.243*i,0,.013,.243*i,0,.365,.012,brass)
  print(0,.0205*i,.467,.587,.201,'반  납     RETURN','f1e7cc','27473b',i>0?S:N)
  box(0,0,.466+.116*i,.634,.043,.009,brass)
 }
 const covers=['793237','3d5948','ba985a','ece3ca','3c536b','765146','dec9a5','728575']
 for(let i of [-1,1]){
  at('이달의 책 · '+(i<0?'산문':'여행'),300+i*2.89,-41,N)
  shade(0,0,2,.887);legs(1.78,.711,.69,dark,.04)
  box(0,0,.14,1.862,.774,.046,oak,.02)
  box(0,0,.602,1.91,.823,.089,dark);pad(0,0,.69,2,.9,.06,'c59260')
  for(let k=0;k<4;k++)for(let n of [-1,1]){
   let x=(k-1.5)*.451,z=n*.224,h=.75,j=(k*5+8+i*n)%8
   local(x,z,h,n>0?S:N,()=>{
    for(let l=0;l<2+j%4;l++){
     box(0,0,.034*l,.23,.317,.034,covers[j]);box(.004,.001,.034*l+.004,.229,.317,.024,'e6cfab')
    }
    let t=(2+j%4)*.034
    print(0,0,t+.001,.216,.301,['작은 숲','산책','정원','바람','풍경','섬으로','오후','여행'][j],covers[j],j===3?ink:paper,S,true,96,(g,W,H)=>{
     g.fillStyle=j===3?'#513d28':'#fff6de';g.font='bold 17px Pretendard';g.fillText(['작은 숲','산책','정원','바람','풍경','섬으로','오후','여행'][j],11,30)
     g.beginPath();g.arc(21+7*j,86,12+j,0,tw);g.fill()
     g.fillStyle='#cd9455';g.fillRect(0,103-j*2,W,8+j*2)
    })
   })
  }
  for(let a of [-1,1])bar(.21*a,0,.75,.21*a,0,1.043,.011,brass)
  box(0,0,1.011,.598,.024,.153,ink,.01)
  for(let a of [-1,1])print(0,a*.014,1.089,.579,.128,'이달의 책',ink,gold,a<0?N:0)
 }
 at('FAIRLOFT · 시타용 채',269.72,-5.421,W)
 shade(0,0,.61,.391);pad(0,0,0,.573,.328,.067,'374d41')
 for(let s of [-1,1])bar(s*.251,-.078,.054,s*.251,-.078,.63,.019,brass)
 box(0,-.035,.589,.562,.119,.046,oak,.023)
 for(let i=-2;i<3;i++){
  let t=i*.093,H=1.16-.059*(i+2)
  cyl(t,.057,.067,.033,.012,black,10)
  bar(t,.057,.077,t,-.019,.33,.017,ink)
  bar(t,-.019,.33,t,-.05,H,.008,edge)
  bar(t,-.041,H-.108,t,-.051,H-.063,.01,i<0?red:blue)
  if(i<0)pad(t+.009,-.064,H-.029,.087,.114,.068,i===-2?'24353a':'414251',.039)
  else{bar(t,-.05,H,t+.054,-.101,H+.023,.024,tin);bar(t,-.05,H-.009,t+.056,-.101,H,.01,steel)}
 }
 at('연습공 · 철망 바구니',269.91,-4.911,W)
 cyl(0,0,0,.119,.024,'254237',10)
 for(let i=0;i<14;i++){
  let a=tw*i/14
  bar(.111*cos(a),.111*sin(a),.022,.165*cos(a),.165*sin(a),.251,.006,teal)
  bar(.165*cos(a),.165*sin(a),.251,.165*cos(a+tw/14),.165*sin(a+tw/14),.251,.01,teal)
 }
 cyl(0,0,.031,.1,.17,'abb6a9',12,.139)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<=6)turn(i*.049,j*.049,.198,[[0,.014],[.021,.023],[.04,.012]],(i+j)%4?edge:'f6d527',7)
 at('거리 설정 · 시타 조작대',269.893,-4.521,W)
 pad(0,0,0,.338,.295,.04,ink);bar(0,0,.04,0,0,.979,.04,steel)
 pad(0,0,.903,.34,.057,.407,'222932')
 print(0,.03,1.103,.302,.361,'FAIRLOFT',ink,edge,0,false,136,(g,w,h)=>{
  g.fillStyle='#267058';g.beginPath();g.ellipse(w*.51,h*.53,31,55,.22,0,tw);g.fill();g.strokeStyle='white';g.beginPath();g.moveTo(60,127);g.lineTo(78,46);g.stroke()
  g.fillStyle='white';g.font='bold 15px Pretendard';g.fillText('FAIRLOFT',31,23);g.fillText('DRIVE   240 m',17,h-11)
 })
 at('시타 대기석',269.861,-3.985,W)
 shade(0,0,.468,.447);legs(.393,.382,.404,oak,.022,.038)
 pad(0,0,.401,.45,.434,.081,'506554',.051)
 for(let s of [-1,1])bar(.172*s,-.156,.417,.172*s,-.189,.781,.016,oak)
 pad(0,-.183,.613,.444,.068,.19,'395047',.031)
}

if(key==='6F'){
 // Listed positions are the bench centroids. Mirrors use clear wall panels near the benches.
 for(const [i,x,z,a,c,name] of [[0,331.89,-18.12,W,'a9576b','몽글자두'],[1,331.89,-39.46,W,'386776','Puffin & Pip'],[2,268.6,-41.495,S,'aa753f','도토리옷장'],[3,271.89,-17.18,W,'5d8560','솜비숲']]){
  at(name+' · 키 재는 거울',x,z,a,.055)
  function arch(w,h,b,depth,co){
   const r=[[-w,depth,b],[w,depth,b]]
   for(let j=0;j<=16;j++)r.push([w*cos(PI*j/16),depth,h-w*(1-sin(PI*j/16))])
   face(r,co);skin(r,r.map(([u,v,y])=>[u,v-.036,y]),co)
  }
  arch(.3,1.5,0,.027,c);arch(.267,1.465,.032,.033,'efe0ba');arch(.255,1.451,.044,.036,'9ab7bc')
  face([[-.252,.037,.27],[.253,.037,.84],[.253,.037,1.012],[-.252,.037,.443]],'bdd3d0')
  face([[-.252,.037,.49],[.253,.037,1.06],[.253,.037,1.114],[-.252,.037,.545]],'e4f2ee')
  for(let j=0;j<=24;j++)box(-.224,.038,.171+j*.05,j%2?.022:.05,.002,.005,'395762')
  for(let j=0;j<4;j++)print(-.145,.041,.34+.3*j,.078,.039,''+(40+30*j),c,paper)
  print(0,.041,.136,.322,.062,name,c,paper)
  for(let j=0;j<=i;j++)bar(-.041*i+.082*j,.037,1.374,-.041*i+.082*j,.045,1.374,.025,c,8)
 }
 for(let [j,x,z,a] of [[0,327.815,5,E],[1,329.2,12.39,N]]){
  at('발길이 측정판',x,z,a,.028)
  let c=j?'bc6349':'397488'
  pad(0,0,0,.293,.39,.027,c,.032)
  box(0,.151,.023,.214,.026,.026,paper,.009)
  print(0,-.022,.028,.257,.303,'size'+j,'faf0d9',ink,0,true,175,(g,w,h)=>{
   g.fillStyle='#ebce97';g.beginPath();g.ellipse(w*.51,h*.46,w*.172,h*.41,-.08,0,tw);g.fill()
   g.font='bold 12px Pretendard';g.fillStyle='#243337'
   for(let n=0;n<=28;n++){let v=h-6-n*6.7;g.fillRect(5,v,n%2?9:22,1.5);if(n&&n%4===0)g.fillText(n*10,28,v+4)}
   g.fillText('mm',136,25)
  })
  box(0,-.184,.027,.247,.018,.021,c)
  box(.113,0,.029,.014,.298,.007,brass)
  box(.014,-.107+.014*j,.038,.231,.023,.018,c,.007)
 }
 for(let i=-1;i<2;i++){at('디저트 바 · 아이 의자 '+i,305.695,-36+i*.48,W,.023);baby(['ae6877','789580','ce9758'][i+1],'c08853',i!==0)}
 at('아기 매트 · 입구 쪽 개방',274.8,9.8,-.9,.022)
 for(let j of [-1,1])for(let l of [-1,1]){
  turn(j*1.166,l*.962,0,[[0,.048],[.423,.045],[.446,.055],[.475,.052],[.491,.035]],j*l>0?'e8aa52':'cf7958',10)
 }
 for(let j of [-1,0,1])local(1.166*j,j?0:.962,0,j*E,()=>{
  let d=j?1.923:2.33
  for(let h of [.09,.425])bar(-d/2,0,h,d/2,0,h,.033,'e7b689',9)
  for(let k=1;k<d/.107;k++)bar(-d/2+k*d/Math.ceil(d/.107),0,.095,-d/2+k*d/Math.ceil(d/.107),0,.422,.018,['7ca69b','ffe3b7','eee2ce','e58c7a'][k%4])
 })
 at('반납 · 컵 홀더와 식기 트레이',294.325,-31.20,E,1.02)
 box(0,0,0,1.211,.414,.036,'648990',.021)
 for(let i=0;i<6;i++){
  box(-.25,0,.036+i*.023,.561,.349,.016,i%2?'cf9289':'b97365',.023)
  rail(-.25,0,.051+i*.023,.537,.331,.008,'efcead',.007)
 }
 for(let s of [-1,1])for(let x of [-.549,.047])bar(x,.112*s,.034,x,.112*s,.282,.01,brass)
 for(let j=0;j<3;j++){
  let x=.167+j*.155
  cyl(x,0,.036,.074,.17,'3f6f70',12,.077)
  for(let k=0;k<3+j;k++)cyl(x,0,.20+k*.018,.056,.022,paper,10,.063)
  cyl(x,0,.259+j*.018,.052,.001,'7e6f65',12)
 }
 print(.32,.079,.136,.194,.08,'컵','3f6f70',paper)
}

if(key==='2F'){
 for(const [x,z,a,s] of [[317.21311,13.28648,.659252,-1],[322,8.02962,1.01419,1],[328,-19.125,E,-1],[325.5,-32.57,E,-1],[300,-47.6,N,1],[274.5,-35.95,W,-1],[272,-19.125,W,1],[279.29562,9.86478,-.89861,-1],[298.87016,19.45734,-.06027,-1],[282.23909,12.84985,-.6899,1]]){
  at('입구 · 대기선과 안내 위치',x,z,a,.025)
  let c=x>300?'183736':'522939'
  for(let u of [1.78,2.957]){
   let X=u*s
   shade(X,-.389,.353,.353)
   turn(X,-.389,0,[[0,.163],[.018,.163],[.027,.143,brass],[.061,.055,'93805b'],[.068,.046,gold],[.094,.038,brass],[.804,.027,'7e6953'],[.823,.042,gold],[.929,.042,ink],[.943,.046,brass],[.957,.031,gold]],ink,11)
   cyl(X,-.389,.792,.035,.013,brass)
  }
  box(2.364*s,-.389,.837,1.123,.009,.064,c)
  box(2.364*s,-.389,.844,1.125,.01,.003,gold)
  for(let i of [-1,1])print(2.364*s,-.389+i*.006,.871,.188,.046,'AN’S',c,gold,i<0?N:S)
  box(1.414*s,-.389,.002,.392,.358,.005,'655849',.058)
  box(1.414*s,-.389,.007,.383,.349,.001,brass,.056)
  box(1.414*s,-.389,.008,.372,.338,.001,'423d38',.055)
  print(1.414*s,-.389,.01,.282,.059,'안  내','423d38',gold,N,true)
 }
}
// 3F uses the original eight panels. Their face art is prepared in routing().
if(key==='12F'){
 function roller(x,z,r,h){
  bar(x-r*.41,z,r,x+r*.41,z,r,r,'34383c',13)
  bar(x-r*.55,z,r,x+r*.55,z,r,r*.62,steel,11)
  bar(x-r*.62,z,r,x+r*.62,z,r,r*.22,edge,8)
  box(x,z,h-.015,r*1.8,r*1.65,.016,tin)
  for(let j of [-1,1])bar(x+j*r*.46,z,r,x+j*r*.46,z+.011,h-.009,.009,tin)
  box(x,z+r*.92,r*1.63,.061,.046,.014,red)
 }
 at('270 · 미술품 운반대',330.8,-21.55,S)
 shade(0,0,1.187,.594)
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   roller(i*.51,j*.224,.054,.14)
   bar(i*.544,.169*j,.18,i*.544,0,1.208,.018,steel,8)
  }
  box(0,.284*i,.185,1.183,.028,.05,'495960',.011)
  box(0,.204*i,.185,1.012,.116,.011,'aa8057')
  bar(-.535,.081*i,.781,.535,.081*i,.781,.015,oak)
 }
 bar(-.571,0,1.218,.571,0,1.218,.023,steel,10)
 bar(-.273,0,1.218,.273,0,1.218,.029,ink,10)
 function wrap(x,z,w,h,t,s,c,k){
  let y=.196,q=.145
  const point=(u,v,a)=>[x+u,z+s*(v-q*a),y+a]
  let corners=a=>[point(-w/2,-t/2,a),point(w/2,-t/2,a),point(w/2,t/2,a),point(-w/2,t/2,a)]
  skin(corners(0),corners(h),c);face(corners(h),edge)
  for(let i of [-1,1]){
   for(let j of [0,h-.054]){
    let u=i*w/2,v=t/2+.002
    face([point(u,v,j),point(u-.052*i,v,j),point(u-.052*i,v,j+.054),point(u,v,j+.054)],k)
   }
   line([point(i*w*.31,t/2+.002,.002),point(i*w*.31,t/2+.002,h+.002),point(i*w*.31,-t/2,h+.002)],.005,brass,5)
  }
  print(x,z+s*(t/2-q*(h-.142)+.008),y+h-.142,.187,.063,'작품  ↑',k,paper,s>0?S:N)
 }
 wrap(-.12,.192,.78,.74,.061,1,'e6dece',blue);wrap(.14,.245,.5,.52,.037,1,'cab58f',red)
 wrap(.05,-.204,.86,.62,.06,-1,'d2c7b0',teal)
 at('271 · 안전 발판',334.7,-24.65,W)
 const safety='ecae2e'
 shade(0,0,.493,.796)
 for(let j=0;j<3;j++){
  let v=.29-.2*j,h=.25*(j+1)
  for(let i=-2;i<3;i++)box(0,v+.033*i,h,.386,.009,.003,'646b6a')
  box(0,v+.093,h-.029,.406,.014,.033,safety)
 }
 for(let s of [-1,1]){
  let u=s*.22
  for(let z of [-.34,.325])box(u,z,0,.055,.081,.052,ink,.012)
  bar(u,.322,.04,u,-.22,.755,.021,steel,8);bar(u,-.34,.048,u,-.34,1.451,.02,tin)
  for(let j=0;j<3;j++){
   const v=.29-.2*j,h=.235*(j+1)
   bar(u,v+.049,h,u,-.34,h,.013,steel)
   bar(u,v,h,s*.19,v,h,.017,tin)
  }
  line([[u,-.34,1.067],[u,-.34,1.475],[u,-.279,1.475],[u,.142,1.018],[u,.142,.31]],.022,safety,8)
 }
 bar(-.225,-.34,1.471,.225,-.34,1.471,.023,safety)
 bar(-.225,-.34,1.12,.225,-.34,1.12,.019,steel)
 at('272 · 작품 포장함',329.75,-19.25,N)
 shade(0,0,.891,.587)
 for(let j of [-1,1]){
  for(let k of [-1,1])roller(.359*j,k*.22,.046,.12)
  bar(-.42,.237*j,.16,-.42,.237*j,.923,.016,steel)
 }
 bar(-.42,-.246,.924,-.42,.246,.924,.023,ink,9)
 box(.04,0,.16,.674,.435,.676,'ba8a53')
 for(let j=0;j<7;j++)box(.04,0,.16+j*.096,.687,.461,.092,['c89864','d2a66b','c19a69'][j%3])
 box(.04,0,.832,.724,.5,.038,'996d48',.008)
 for(let s of [-1,1]){
  for(let u of [-.219,.299]){
   box(u,s*.237,.16,.067,.021,.679,oak)
   for(let y of [.202,.422,.804])bar(u,.247*s,y,u,.253*s,y,.008,ink)
   box(u,0,.87,.041,.499,.008,tin)
  }
  let x=.04+s*.35
  line([[x,-.076,.552],[x+s*.033,-.076,.491],[x+s*.033,.076,.491],[x,.076,.552]],.012,ink,8)
  print(.025,s*.232,.592,.304,.105,'↑  취급주의  ↑',paper,red,s<0?N:S)
  print(.025,s*.232,.414,.142,.096,'12   /   ART',red,paper,s<0?N:S)
 }
 for(let [x,z,a,q] of [[281,-44.9,E,1.3],[319,-44.9,W,1.3],[278.3,-30,N,1.1],[321.7,-30,N,1.1]]){
  at('전시실 양면 안내 · 현수구',x,z,a)
  for(let s of [-1,1]){
   box(s*(q-.02),0,2.601,.04,.126,.449,'28495a',.012)
   box(s*(q-.044),0,2.612,.009,.126,.426,brass)
   cyl(s*q*.714,0,3.067,.029,.072,brass,9,.018)
  }
  box(0,0,3.043,2*q-.03,.124,.009,brass)
 }
}

if(key==='13F'){
 for(let x of [291.65,308.35])for(let z of [-53.95,-52.05]){
  at('문화홀 · 휠체어석',x,z,S)
  print(0,0,.018,.62,.62,'wheel','245691',paper,S,true,184,(g,w,h)=>{
   g.strokeStyle=g.fillStyle='#fffbec';g.lineWidth=4;g.strokeRect(5,5,174,174);g.lineWidth=10;g.lineCap='round';g.lineJoin='round'
   g.beginPath();g.arc(76,35,12,0,tw);g.fill()
   g.beginPath();g.arc(79,109,40,-.26,4.19);g.stroke()
   g.beginPath();g.moveTo(77,56);g.lineTo(86,97);g.lineTo(122,97);g.lineTo(141,132);g.lineTo(154,125);g.moveTo(82,74);g.lineTo(113,74);g.stroke()
  })
 }
 for(let i=0;i<2;i++){
  at('문화센터 · 로비 안내',i?312.2:287.8,-46.2,N)
  pad(0,0,2.55,2.6,.058,.5,'2e3644',.026)
  for(let s of [-1,1]){
   bar(s*1.1,0,3.05,s*1.1,0,3.20,.013,steel)
   cyl(s*1.1,0,3.047,.026,.042,brass,8,.015)
   box(s*1.1,0,3.183,.113,.099,.017,steel,.008)
   box(s*1.276,0,2.559,.022,.059,.478,brass)
   box(0,0,2.793+.224*s,2.549,.06,.007,brass)
  }
  let a=i?'←  안내·접수 · 강좌실 3·4 · 화장실':'←  문화홀 정문 · 안내·접수 · 강좌실 3·4'
  let b=i?'문화홀 정문 · 강좌실 1·2 · 요리 교실  →':'강좌실 1·2 · 요리 교실 · 화장실  →'
  print(0,.031,2.80,2.495,.434,a,ink,paper,S,false,484,(g,w,h)=>{
   g.textBaseline='middle';g.font='600 25px Pretendard, sans-serif';g.fillStyle='#fff7e7'
   g.fillText(a,12,23,445);g.textAlign='right';g.fillStyle='#f2cd8c';g.fillText(b,w-12,64,449)
   g.fillStyle='#a3896d';g.fillRect(12,42,w-24,1)
  })
  print(0,-.031,2.8,2.47,.405,'엘리베이터',ink,paper,N,false,470,(g,w,h)=>{
   g.lineWidth=3;g.strokeStyle='#f0c987';g.strokeRect(65,13,49,49);g.fillStyle='#f0c987';g.fillRect(88,14,3,46)
   g.font='bold 33px Pretendard';g.fillStyle='ivory';g.fillText('엘리베이터    ↑',145,51)
   g.font='20px Pretendard';g.fillStyle='#f1ce9e';g.fillText('13F',381,46)
  })
 }
 at('요리 교실 · 페달식 이중 수거함',268.3,-39.25,N,.015)
 foot(.426,.41,.038);box(0,0,.038,.43,.409,.607,'aab7b7',.034)
 for(let i of [-1,1]){
  let x=.105*i,c=i>0?'537c55':'405462'
  box(x,.201,.084,.198,.014,.518,c,.006)
  pad(x,0,.645,.21,.426,.044,i>0?'94ad74':'708594',.027)
  bar(x-.051,-.203,.653,x+.051,-.203,.653,.021,steel)
  print(x,.21,.436,.19,.072,i>0?'음식물':'일반',c,paper)
  box(x,.192,.037,.093,.063,.019,ink,.009)
  print(x,0,.69,.167,.093,i>0?'음식물':'일반',c,paper,S,true)
 }
}

if(key==='14F'){
 at('사원증 리더',303.47,-50.48,W,.012)
 shade(0,0,.215,.215);pad(0,0,0,.199,.198,.027,ink,.029)
 cyl(0,0,.027,.077,.023,steel,12,.051)
 box(0,0,.05,.069,.068,.949,tin,.019);box(0,.034,.208,.029,.003,.706,'415560')
 for(let s of [-1,1])for(let j of [-1,1])cyl(s*.068,j*.068,.027,.006,.003,edge,6)
 box(0,0,.963,.095,.083,.053,steel,.018)
 pad(0,.008,.987,.198,.113,.241,'243641',.026)
 box(0,.009,1.22,.178,.095,.011,'54cfad',.019)
 print(0,.066,1.156,.165,.065,'사원증',teal,edge)
 box(0,.066,1.017,.155,.023,.086,'41535a',.01)
 for(let i=0;i<3;i++){
  let p=[]
  for(let k=-3;k<=3;k++)p.push([-.019+(.021+.012*i)*cos(k*.27),.08,1.06+(.021+.012*i)*sin(k*.27)])
  line(p,.0024,edge,4)
 }
 for(let [z,w] of [[-58.20,5],[-48.58,4.4]]){
  at('주방 · 탈착식 배수망',307.1,z,S,.016)
  box(0,0,0,w,.24,.003,'27343e')
  for(let i of [-1,1])box(0,i*.11,.003,w,.02,.004,steel)
  let count=Math.ceil(w/.78)
  for(let k=0;k<count;k++){
   let x=(k+.5)*w/count-w/2,L=w/count-.009
   for(let j of [-1,1]){
    box(x,j*.088,.003,L,.021,.005,tin)
    box(x+j*(L/2-.013),0,.003,.026,.175,.005,tin)
    cyl(x+j*(L/2-.013),0,.008,.006,.001,ink,6)
   }
   for(let i=0;i<17;i++){
    let u=x+(i-8)*(L-.068)/16
    box(u,0,.003,.021,.164,.005,i%2?tin:'a8bdc3')
    face([[u-.01,-.078,.0083],[u-.006,-.078,.0083],[u-.006,.078,.0083],[u-.01,.078,.0083]],edge)
   }
  }
 }
 for(let [x,z,a] of [[269,-43.8,E],[328.2,-44.6,S]]){
  at('휴게실 · 휴대폰 충전 선반',x,z,a)
  for(let s of [-1,1]){
   pad(.501*s,.174,.013,.064,.177,.018,ink,.015)
   box(.5*s,.171,.031,.028,.145,.939,steel,.011)
   bar(s*.50,.17,.802,s*.379,.17,.969,.012,tin)
  }
  box(0,.16,.919,1.01,.046,.051,dark)
  pad(0,.17,.97,1.10,.20,.03,'d09457')
  box(0,.081,1,.999,.029,.112,ink,.012)
  for(let j=0;j<4;j++){
   let u=(j-1.5)*.24
   print(u,.097,1.071,.158,.051,'USB  0'+(j+1),ink,edge)
   box(u,.095,1.027,.038,.009,.009,'69ecbd')
   line([[u,.098,1.032],[u,.111,1.031],[u,.116,1.006]],.004,ink)
   phone(u,.19,1.001,j)
   if(j<3)box(u+.12,.181,1.001,.007,.157,.004,'b47343')
  }
 }
}

if(key==='15F'){
 for(let [x,z,a,w,H,m] of [[308.63,-54,N,1.45,.85,1.4],[306.15,-56.6,W,1.96,1.12,1.50],[293.68,-49.75,E,1.25,.72,1.35],[269.3,-44.35,E,.9,1.10,1.27]]){
  at('이동형 스크린 · '+w,x,z,a)
  let t=m-H/2,d=min(w*.3,.46)
  shade(0,0,2*d+.18,.539,.014)
  for(let j of [-1,1]){
   const u=j*d
   pad(u,0,.078,.071,.495,.038,'505c62',.023)
   for(let s of [-1,1]){
    let v=s*.209
    bar(u-.018,v,.045,u+.018,v,.045,.032,black,11)
    bar(u-.022,v,.045,u+.022,v,.045,.018,tin,9)
    box(u,v,.067,.055,.049,.015,steel,.006)
    box(u,v+s*.031,.063,.033,.03,.009,red)
   }
   box(u*.45,-.064,.11,.067,.055,t-.148,steel,.011)
   box(u*.45,-.064,t-.045,.047,.04,m-t+.166,'444d58',.006)
   box(u*.45,-.064,t-.061,.071,.06,.031,black,.013)
   for(let k=0;k<5;k++)bar(u*.45,-.091,t-.16-k*.053,u*.45,-.096,t-.16-k*.053,.005,ink)
   box(u*.45,-.083,m,.037,.038,H*.435,ink,.008)
   bar(u*.45,-.095,m-.12,u*.45,-.095,m+.11,.007,tin)
  }
  box(0,-.06,.091,d*2+.066,.076,.045,'404955',.013)
  box(0,-.061,m-.12,min(w*.5,.797),.037,.24,ink,.01)
  if(w>.95){
   pad(0,.074,t-.21,d*1.25,.268,.022,'384047',.019)
   box(0,.192,t-.188,.139,.012,.017,tin)
   pad(.039,.056,t-.188,.057,.149,.019,black,.017)
   for(let j=0;j<4;j++)box(.039,.018+.024*j,t-.169,.032,.012,.003,j?steel:red)
   for(let s of [-1,1])bar(s*d*.45,-.052,t-.31,s*d*.45,.079,t-.205,.012,ink)
  }
 }
 at('보안실 · 관제 받침 장',268.93,-51,W,.013)
 box(0,0,0,3.69,.097,.063,ink)
 box(0,-.007,.063,3.691,.093,.645,'384149')
 box(0,0,.708,3.708,.125,.021,steel,.01)
 for(let i=0;i<6;i++){
  let u=.614*(i-2.5)
  box(u,.046,.084,.606,.019,.605,'637279',.009)
  box(u,.056,.113,.523,.003,.19,'4a545c')
  for(let q=0;q<7;q++)box(u,.058,.124+q*.026,.477,.003,.009,ink)
  bar(u+.226*(i%2?1:-1),.063,.447,u+.226*(i%2?1:-1),.063,.55,.009,tin)
 }
 at('탕비실 · 전자레인지',306.65,-48.9,E,.015)
 foot(.78,.388,.063)
 box(0,0,.063,.772,.365,.78,'987150')
 for(let j of [-1,1]){
  box(.19*j,.181,.07,.376,.018,.76,'c79e74',.008)
  bar(.047*j,.195,.634,.047*j,.195,.782,.007,dark)
  for(let s of [-1,1])cyl(.19*j,.119*s,.885,.018,.013,ink,8)
 }
 pad(0,0,.843,.798,.395,.042,'eadfca',.013)
 pad(0,0,.898,.498,.332,.274,tin,.023)
 box(-.046,.164,.915,.376,.012,.235,ink,.005)
 pad(-.061,.172,.942,.283,.009,.174,'33404c',.004)
 for(let i=0;i<10;i++)box(-.061,.178,.953+i*.016,.268,.002,.005,'455058')
 bar(.105,.184,.946,.105,.184,1.123,.012,edge)
 print(.188,.17,1.106,.085,.047,'0:00',ink,'81ffab')
 for(let i=0;i<2;i++)bar(.189,.166,.957+.078*i,.189,.184,.957+.078*i,.028,steel,11)
 for(let i=0;i<10;i++)box(-.19+.016*i,-.082,1.173,.006,.092,.002,'65727c')
 at('문서고 · 사내 우편',306.05,-49.8,W,.014)
 foot(1.177,.384,.049);box(0,0,.048,1.176,.367,.379,'765138')
 for(let i of [-1,1]){
  box(i*.293,.181,.079,.578,.021,.34,'b99069')
  box(i*.293,.193,.302,.115,.013,.022,dark)
 }
 box(0,-.185,.425,1.18,.021,.907,'604a39')
 for(let t of [-.584,-.192,.192,.584])box(t,0,.422,.018,.395,.894,oak)
 for(let j=0;j<5;j++){
  let y=.422+j*.222
  box(0,0,y,1.192,.398,.023,'c89e70')
  if(j===4)continue
  for(let i=-1;i<2;i++){
   print(.39*i,.201,y+.012,.107,.022,'0'+(4-j)+'-'+(i+2),dark,paper)
   for(let k=0;k<1+((j*7+i+3)%4);k++){
    box(.389*i+.008*k,.014,y+.023+.012*k,.306,.245,.011,[paper,'e0c593','abbcc6','e3dacd'][k],.005)
    box(.389*i+.116,.034,y+.034+.012*k,.046,.071,.0008,'fffbee')
   }
  }
 }
 at('안내 · 방문 호출',298.2,-48.15,S,.015)
 cyl(0,0,0,.106,.018,steel,14,.091);cyl(0,0,.018,.063,.037,ink,12,.034)
 box(0,0,.055,.05,.05,1.127,tin,.009)
 pad(0,0,1.063,.169,.069,.257,'343c41',.019)
 bar(0,.034,1.277,0,.039,1.277,.024,black,12)
 bar(.004,.039,1.28,.004,.041,1.28,.011,'488ca2',10)
 for(let j=0;j<4;j++)box(0,.035,1.213+j*.008,.108,.003,.003,steel)
 print(0,.036,1.179,.139,.04,'방문 호출',ink,edge)
 bar(0,.035,1.112,0,.043,1.112,.027,'84dac7',14);bar(0,.043,1.112,0,.045,1.112,.019,tin,12)
}

if(key==='16F'){
 const cellar=['354e38','693138','8b5228','496355','305252','cca254']
 function bottle(x,z,y,j,H,r,n=9){
  j=(j+30)%30
  let c=cellar[j%6],g=j%3?'fce4b7':'263438',a=(j%5)*.024
  turn(x,z,y,[[0,r*.9],[.06*H,r],[H*(.51+a),r],[H*(.666+a),r*.55],[H*.74,r*.369],[H*.911,r*.32],[H*.925,r*.41,brass],[H,r*.41,j%2?brass:'7c3632']],c,n)
  cyl(x,z,y+H*.21,r+.0014,H*(.201+a),g,n)
  cyl(x,z,y+H*(.32+a*.4),r+.002,.009,j%2?'984535':brass,n)
 }
 at('서비스 대 · 수저와 물병',303,-50.8,W,.90)
 for(let j=0;j<2;j++){
  let x=-.2+j*.13
  cyl(x,-.06,0,.054,.126,steel,12,.058)
  for(let m=0;m<8;m++)box(x+(m-3.5)*.009,-.009,.016,.003,.002,.102,brass)
  cyl(x,-.06,.126,.049,.002,black)
  for(let m=0;m<4;m++){
   let u=x+(m-1.5)*.023,v=-.072+.017*(m%2),h=.213+.012*(m%3)
   bar(x,v,.06,u,v,h,.004,edge)
   if(j)bar(u,v,h,u,v,h+.046,.004,dark)
   else bar(u,v,h,u,v,h+.024,.011,tin,8)
  }
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  let x=.07+.082*i,z=.09-j*.1
  cyl(x,z,0,.031,.103,'83b4b9',10,.036);cyl(x,z,.103,.033,.001,'395656',10)
  bar(x-.021,z+.024,.018,x-.021,z+.028,.1,.002,edge)
 }
 for(let i=0;i<2;i++){
  const x=-.196+.131*i
  turn(x,.142,0,[[0,.051],[.02,.055],[.183,.051],[.218,.026],[.286,.023],[.294,.03],[.314,.029,brass]],i?'688a89':'9cc5c9',12)
  cyl(x,.142,.069,.054,.052,paper,11);print(x,.196,.095,.069,.022,'WATER',paper,teal)
 }
 for(let j=0;j<8;j++)cyl(.47,-.07,j*.018,.082,.018,paper,12,.107)
 cyl(.47,-.07,.144,.077,.003,'dccfb5',12)
 pad(.46,.16,0,.209,.108,.046,dark,.01)
 for(let j=0;j<6;j++)box(.46,.134+j*.011,.035,.18,.009,.124-.005*j,j%2?'efe4d6':paper)
 box(.46,.195,.04,.186,.008,.047,brass)
 at('레스토랑 · 2구 와인 냉장고',302.45,-50.8,W,.015)
 foot(1.18,.522,.067)
 box(0,-.132,.067,1.178,.243,.771,'29292a',.013)
 for(let s of [-1,1]){
  box(.584*s,.098,.067,.027,.314,.778,'403d3b')
  box(.286*s,.098,.074,.556,.271,.059,steel)
  for(let i=-5;i<=5;i++)box(.286*s+i*.044,.235,.086,.029,.008,.03,ink)
  for(let j=0;j<3;j++){
   let y=.155+.217*j
   box(.287*s,.104,y,.555,.244,.018,'ac794c')
   for(let a=-2;a<=2;a++)bottle(s*.287+.096*a,.112,y+.018,a+3+7*j+3*s,.19,.034,8)
  }
  box(.292*s,.242,.143,.559,.007,.662,'b8d2d2',.002,'glass')
  for(let a of [-1,1])box(.292*s+a*.277,.249,.134,.019,.018,.691,'443739')
  bar(.055*s,.266,.34,.055*s,.266,.647,.01,brass)
  print(.27*s,.256,.809,.151,.045,s>0?'12 °C':'8 °C','252226','b9f3ea')
 }
 box(0,.103,.79,1.143,.296,.047,'252226');pad(0,0,.836,1.199,.548,.049,'b7a48e')
 at('입구 · 황동 옷걸이',301.3,-47.743,N)
 box(0,0,1.762,.596,.119,.035,'7d5639',.013)
 for(let s of [-1,1])line([[s*.254,-.045,1.776],[s*.254,.036,1.77],[s*.254,.036,1.634]],.012,brass)
 bar(-.266,.033,1.635,.266,.033,1.635,.012,brass)
 for(let i=-1;i<=1;i++)line([[i*.158,.026,1.65],[i*.158,.03,1.584],[i*.158,.051,1.58],[i*.158,.054,1.61]],.007,gold)
 at('바 · 호박빛 진열장',334.875,-43.548,S)
 for(let j=0;j<2;j++){
  let y=1.45+j*.35
  box(0,0,y-.032,2,.147,.032,dark,.01);box(0,.074,y-.018,1.998,.006,.008,brass)
  box(0,-.067,y,1.984,.011,.288,'684832')
  for(let m of [-1,1])box(0,-.058,y+.144+.132*m,1.951,.009,.013,'ffda8a')
  for(let i=0;i<15;i++){
   let k=(i*5+j*11+Math.floor(i/3))%17
   bottle((i-7)*.128,.006,y,k,.202+.014*(k%6),.037+(k%4)*.004,8)
  }
 }
 for(let i of [-1,0,1])box(i*.978,-.007,1.378,.017,.124,.717,brass)
 at('레스토랑 · 메뉴 스탠드',298.6,-47.3,S,.015)
 shade(0,0,.45,.343);pad(0,0,0,.422,.33,.036,ink,.021)
 cyl(0,0,.036,.069,.039,brass,12,.031);cyl(0,0,.075,.028,.82,'644836',12)
 pad(0,0,.895,.445,.041,.286,dark,.018)
 print(0,.023,1.04,.419,.261,'DINING','f2e7ce',ink,0,false,256,(g,w,h)=>{
  if(G.Menu42)menuSlots42.push({x:X,y:Y,w,h,stand:true})
  g.fillStyle='#623c23';g.textAlign='center';g.font='bold 20px Georgia';g.fillText('D I N I N G    ·    16',w/2,33)
  g.fillRect(14,46,w-28,1);g.font='bold 16px Pretendard'
  for(let [i,t] of ['코스  ·  COURSE','단품  ·  À LA CARTE','음료  ·  BEVERAGE'].entries())g.fillText(t,w/2,74+i*30)
 })
 for(let j of [-1,1])bar(j*.2,.021,.912,j*.2,.021,1.165,.004,brass)
}

if(key==='17F'){
 at('라운지 · 외투 보관',292.03,-48.47,E)
 for(let j=0;j<5;j++){
  const c=['413d50','906555','d7b69a','394957','733339'][j],p=['aba3aa','5d3c27','866545','92a3b3','dabda6'][j]
  local(-.56+.135*j,.02,0,E+.04,()=>{
   let b=[.49,.628,.76,.534,.672][j],w=.34+.009*j,cut=1.005+.044*(j%3)
   line([[0,0,1.64],[0,0,1.706],[-.007,0,1.754],[.007,0,1.77],[.031,0,1.761],[.034,0,1.735]],.005,brass)
   line([[-w/2,0,1.537],[0,0,1.64],[w/2,0,1.537]],.013,oak,7)
   let rings=[[b,w+.043,.086],[b+.05,w+.041,.089],[cut,w-.016,.084],[1.48,w,.093],[1.557,w*.857,.084],[1.606,w*.292,.064]].map(([y,u,v])=>rim(0,0,y,u,v,.033))
   face(rings[0],c,.68)
   for(let i=1;i<rings.length;i++)skin(rings[i-1],rings[i],c)
   face(rings.at(-1),p)
   for(let s of [-1,1]){
    let q=w*.42*s,u=(w*.48+.026)*s,h=.857+.03*(j%2)
    const a=rim(q,0,1.528,.087,.091,.033),f=rim(s*w*.53,.005,1.18,.081,.084,.026),g=rim(u,.013,h,.071,.071,.023)
    skin(a,f,c);skin(f,g,c);face(g,c,.67)
    box(u,.013,h+.022,.076,.076,.022,p,.023)
    face([[.052*s,.041,1.586],[.111*s,.047,1.495],[0,.054,1.314]],p,.93)
    line([[.106*s,.042,b+.01],[.08*s,.044,cut],[.086*s,.047,1.245]],.004,c)
   }
   line([[0,.046,b+.018],[0,.044,cut],[0,.053,1.349]],.004,p,4)
   for(let i=0;i<4;i++)bar(.019,.045,1.302-i*.097,.019,.053,1.302-i*.097,.007,brass,6)
   if(j%2)box(0,0,cut,w,.096,.032,p,.015)
  })
 }
 at('라운지 · 여행 짐',292.03,-48.47,E)
 pad(.41,.02,.096,.394,.257,.54,'3a4b5a',.047)
 for(let k=-3;k<4;k++)box(.41+k*.048,.15,.163,.018,.009,.394,'536374',.004)
 box(.41,.01,.099,.396,.022,.535,ink,.009)
 for(let s of [-1,1]){
  for(let t of [-1,1])bar(.41+.146*s,.02+.077*t,.076,.41+s*.146,.04+.077*t,.076,.026,ink,9)
  box(.41+.081*s,.016,.636,.024,.029,.046,tin,.009)
 }
 bar(.319,.016,.687,.5,.016,.687,.016,ink)
 for(let [x,y,w,h,c,k] of [[.28,.81,.2,.3,'f4e6d4','01'],[.53,.81,.24,.36,'302d2e','02'],[.3,1.33,.24,.34,'b6844c','03'],[.55,1.33,.18,.26,'f3d2c0','04']]){
  local(x,.03,y,0,()=>{
   const u=w*.49,L=[[-u,-.061,0],[u,-.061,0],[u,.061,0],[-u,.061,0]],T=[[-u,-.042,h],[u,-.042,h],[u,.042,h],[-u,.042,h]]
   skin(L,T,c);face(T,dark,.61)
   for(let i of [-1,1]){
    let a=.043*i
    line([[-u*.46,a,h-.014],[-u*.37,a,h+.047],[0,a,h+.073],[u*.37,a,h+.047],[u*.46,a,h-.014]],.005,c==='302d2e'?gold:dark)
    bar(-u,a,h,u,a,h,.004,c)
   }
   print(0,.055,h*.55,w*.69,h*.163,k==='03'?'AN’S':'A  ·  '+k,c,c==='302d2e'?paper:dark)
  })
 }
 at('라운지 · 서가',307.99,-48.47,W)
 const titles=['ART','공간','JOURNEY','정원','OBJECT']
 for(let j=0;j<5;j++){
  const x=-.54+j*.27,c=['8a3947','27466d','eddebb','2f6755','c78c2e'][j]
  box(x,-.154,.936,.231,.033,.337,paper,.004)
  box(x,-.174,.934,.235,.007,.344,c,.003)
  print(x,-.136,1.106,.235,.344,titles[j],c,ink,S,false,155,(g,W,H)=>{
   g.font='bold '+(j===2?24:31)+'px Georgia,Pretendard';g.textAlign='center'
   g.fillStyle=j===2?'#2a3441':'#ffefd2';g.fillText(titles[j],W*.5,43,W-14)
   g.font='13px Georgia';g.fillText('Nº  0'+(j+1)+'  /  12',W*.5,67)
   for(let t=0;t<4+j;t++){
    g.fillStyle=['#eece91','#c86245','#223847','#ffedda'][(t+j)%4]
    if(j%2)g.fillRect(18+13*t,101+12*cos(t*2),13,82+12*sin(t))
    else {g.beginPath();g.ellipse(W*.47+sin(t)*27,136+t*5,37-t*2,33-t*3,t,0,tw);g.fill()}
   }
   g.fillStyle='#fff6e2';g.fillRect(119,204,25,12)
  })
 }
 for(let [u,n,title] of [[-.47,3,'아침신문'],[-.14,2,'경제소식']]){
  for(let k=0;k<n;k++){
   box(u+.006*k,.09,.9+.012*k,.3,.21,.011,k%2?'e1dbcb':'f0e9de',.005)
   bar(u-.142+.006*k,.191,.906+k*.012,u+.142+.006*k,.191,.906+k*.012,.005,'b9b3a8')
  }
  print(u+.006*(n-1),.09,.9+.012*n,.295,.204,title,'e9e4d6',ink,S,true,198,(g,w,h)=>{
   g.font='bold 26px Pretendard';g.fillStyle='#233341';g.fillText(title,14,31)
   g.fillRect(10,40,w-20,3);g.fillRect(10,50,71,54)
   g.fillStyle='#78796d';for(let t=0;t<5;t++)for(let k=0;k<14;k++)if(t>1||k>10)g.fillRect(t*37+9,50+k*5,32-k%3,2)
  })
 }
 for(let i=0;i<2;i++)phone(.38+.18*i,.043,.902,i+1,true)
}

if(key==='roof'){ // 옥상 물건은 따로: 층 보기에서 지붕과 함께 숨긴다(sectionWorld12)
 // The roof schedule lists the centres of the mechanical enclosures.
 // Set out from their real wall surfaces and keep clear of the stair doors.
 const deck=G.ANS17?.roof||79.7
 for(const [x,z,a,h,label] of [[286.90,-50.6,W,2.6,'냉각탑'],[313.10,-50.6,E,2.2,'공조기'],[285.2,-51.41,E,3.4,'서쪽 계단실'],[314.8,-51.41,W,3.4,'동쪽 계단실']]){
  at(label+' · 점검 사다리',x,z,a,deck)
  for(let s of [-1,1]){
   let u=.23*s
   bar(u,.19,.025,u,.19,h-.024,.02,tin,9)
   bar(u,.19,.116,u,.19,.47,.021,'d6aa46',9)
   for(let Y of [.22,h*.5,h-.17]){
    box(u,.012,Y-.052,.075,.033,.104,steel,.01)
    box(u,.102,Y-.017,.036,.185,.036,tin)
    for(let k of [-1,1])bar(u,.029,Y+.036*k,u,.034,Y+.036*k,.006,ink)
   }
   line([[u,.19,h-.15],[u,.19,h+.073],[u,.154,h+.133],[u,.062,h+.14],[u,-.072,h+.14],[u,-.088,h]],.018,'dbad4a',8)
  }
  let n=Math.round(h/.28)
  for(let j=1;j<=n;j++){
   let y=(h-.034)*j/n
   bar(-.229,.19,y,.229,.19,y,.017,j===n?gold:edge,9)
   box(0,.19,y+.016,.401,.011,.002,'757d7a')
  }
 }
}

if(key==='out'){
 for(let i of [-1,1]){
  at('광장 · 아연도금 수거함',300+i*9,47,S,.29)
  shade(0,0,.518,.51)
  turn(0,0,0,[[0,.196],[.047,.199],[.051,.214,brass],[.668,.216,ink],[.682,.243,brass],[.721,.249,steel],[.738,.217,ink]],ink,20)
  for(let j=0;j<22;j++)local(0,0,0,tw*j/22,()=>{
   box(0,.217,.109,.046,.019,.529,[oak,'8d5f3f','b87a4f','915b36'][j%4])
  })
  cyl(0,0,.739,.178,.004,black,18)
  for(let s of [-1,1])bar(s*.21,0,.712,s*.21,0,.846,.014,steel)
  turn(0,0,.839,[[0,.24],[.027,.245],[.039,.212,brass],[.061,.156,'354041']],ink,20)
  box(0,.222,.362,.25,.022,.134,ink,.011)
  print(0,.235,.43,.232,.084,'일반 쓰레기',ink,edge)
 }
 // 12/24 정문~건널목 점자 유도 블록: 광수가 '갑자기 생긴 선'이라 해서 뺌(되살리려면 a33caa01)
}

// 40T · 도면의 북쪽은 +y, 소품의 앞쪽은 +z. 기존 층 묶음과 글자판을 그대로 쓴다.
if(eye40T&&/^(?:1[4-7]F|roof|yard)$/.test(key)){
 const place=(id,title,x,y,dir=0,base=0)=>at('T'+id+' · '+title,260+x,18-y,dir,base)
 function type(c,t,x,y,s,color,align='left',weight=700,maxWidth){
  c.fillStyle='#'+color;c.font=weight+' '+s+'px Pretendard,"Noto Sans CJK KR",sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  if(maxWidth)c.fillText(t,x,y,maxWidth);else c.fillText(t,x,y)
 }
 function strip(c,x,y,w,d,color){c.fillStyle='#'+color;c.fillRect(x,y,w,d)}

 // 오크 액자와 색지 풍경. 같은 그림을 복제하지 않고 자리마다 능선, 해와 배색을 달리한다.
 function landscape(x,z,y,w,H,i){
  const p=[
   ['e1ebdf','efbc7d','b9ccc2','7caba2','375e65','193d49'],
   ['f8e5c9','ec9567','d8b697','b18160','725550','423f46'],
   ['e0e8eb','e0ae6f','a7c3cc','7c9cb6','4a6480','293d5b'],
   ['f5e6c9','d4844e','c4c595','8aab89','3d776f','264840']
  ][i%4]
  box(x,z+.012,y-H/2,w,.024,H,'896240')
  box(x,z+.026,y-H/2+.018,w-.036,.005,H-.036,'fffaee')
  print(x,z+.030,y,w-.12,H-.12,'산책'+i,p[0],ink,0,false,270,(c,W,D)=>{
   const b=(.2+(i*37%59)/100)*W
   c.fillStyle='#'+p[1];c.beginPath();c.arc(b,D*.34,D*.18,0,tw);c.fill()
   for(let a=0;a<4;a++){
    c.beginPath();c.moveTo(-2,D+2)
    for(let u=-2;u<=W+2;u++)c.lineTo(u,D*(.43+a*.137+.12*cos(u/W*6+a*2+i)+.048*sin(u/W*17+a+i*.6)+.015*cos(u*.2+i)))
    c.lineTo(W+2,D+2);c.fillStyle='#'+p[2+a];c.fill()
   }
   for(let j=0;j<3;j++){
    let u=(b>W/2?.25:.68)*W+j*10,v=(.21+.052*(j===1?1:-j))*D
    c.lineWidth=1.2;c.strokeStyle='#'+p[5];c.beginPath();c.moveTo(u-4,v);c.quadraticCurveTo(u-2,v,u,v+2);c.quadraticCurveTo(u+1,v,u+4,v-1);c.stroke()
   }
  })
 }

 if(key==='14F'){
  // T01은 boards26에 있다. 서·동 대기 벤치의 뒷판은 좌판 뒤와 벽 사이에 맞춘다.
  for(const west of [true,false]){
   const dir=west?E:W
   place(west?'02':'03',(west?'서':'동')+'쪽 직원 대기석',west?26.345:53.655,69.15,dir)
   for(const s of [-1,1]){
    const u=s*1.775
    box(u,.007,.454,1.78,.015,.469,'947155')
    pad(u,.029,.492,1.72,.046,.393,west?'536b76':'536875',.026)
    for(const i of [-1,1])box(u+i*.289,.052,.506,.009,.002,.364,'354752')
    for(let k of [-1,1])box(u+.53*k,.005,.923,.026,.012,.379,'896240')
    landscape(u,0,1.632,1.38,.66,(west?1:4)+s)
   }
  }
  place('06','커피 휴게실 · 소파 벽면',10.96,60.345,N)
  for(let k of [-1,1])box(.86*k,.006,.68,.028,.012,.557,'896240')
  landscape(0,0,1.647,2.14,.82,7)
  // 양면 사물함은 앞뒷면 번호가 다르다. 위·아래 각 문의 손잡이와 환기구 사이에 붙인다.
  for(const west of [true,false]){
   let n=0
   const tags=west?[[8.55,53.1,E,16],[12,52.2,E,8],[11,52.2,W,8],[13.57,56.86,W,4]]:
                    [[71.45,52.2,W,10],[68,51.75,W,5],[69,51.75,E,5],[66.45,56.62,E,4]]
   for(const [x,y,a,count] of tags){
    place(west?'04':'05',(west?'서':'동')+'쪽 탈의실 · '+(n+1)+'번부터',x,y,a)
    for(let j=0;j<count;j++)for(let tier=0;tier<2;tier++){
     const u=(j+.5-count/2)*.30,num=String(++n).padStart(2,'0')
     const z=1.517-.851*tier
     print(u,.0018,z,.123,.054,(west?'A ':'B ')+num,west?'295e5c':'304d69','fbf7e8',0,false,52)
    }
   }
  }
  for(const west of [true,false]){
   const n=west?6:4,w=(west?4:2.8)/n
   // 원래 거울의 테두리와 조명 아래. 위생용품·드라이기 자리는 남긴다.
   place(west?'07':'08',(west?'서':'동')+'쪽 화장대 · 거울 테와 하부 선반',west?16.5003:67.8,west?52.8:60.1993,west?W:S)
   for(let j=0;j<n;j++){
    const x=w*(j+.5-n/2)
    for(const s of [-1,1]){
     box(x+s*(w-.04)*.5,.006,.854,.014,.018,.906,'aa957a')
     box(x+s*(w-.077)*.5,.008,.91,.016,.012,.785,'fff2d6')
    }
    box(x,.009,1.752,w-.03,.02,.012,'aa957a')
    box(x,.034,.847,w-.03,.078,.019,'a07954')
    box(x,.072,.865,w-.03,.006,.015,'d8b784')
    for(const s of [-1,1])box(x+s*w*.346,.017,.805,.022,.042,.043,'8a7258')
   }
  }
 }

 if(key==='15F'){
  // 소파 뒤 75 mm 남은 틈 안에서 받침이 바닥까지 이어진다.
  place('09','점장실 · 응접석 목재 패널',34.55,71.700,N)
  box(0,.009,.014,2.46,.018,2.222,'a88160')
  for(const s of [-1,1])for(let j=0;j<5;j++)box(s*(1.014+j*.045),.024,.014,.026,.018,2.222,'cfac81')
  landscape(0,.018,1.533,1.87,.942,10)
  // 회의 탁자 가운데 케이블 덮개·회의용 스피커를 피해 노트를 놓는다.
  function folder(x,z,a,c,open){
   local(x,z,0,a,()=>{
    box(0,0,0,.235,.172,.012,c,.012)
    box(0,0,.012,.223,.163,.009,'efe7d7')
    if(open){
     print(0,0,.022,.22,.16,'회의 기록','fffaf1',ink,0,true,148,(g,w,h)=>{
      type(g,'회의 기록',11,15,11,ink)
      for(let i=0;i<6;i++)strip(g,10,29+i*12,w-20,1,'bcbeb4')
      strip(g,98,18,38,1,'899392')
     })
    }else{
     box(0,0,.021,.235,.172,.004,c,.01)
     box(-.083,0,.025,.008,.168,.002,brass)
     print(.017,.007,.026,.114,.04,'AN’S',c,'f8e6c4',0,true,80)
    }
    bar(.142,-.067,.007,.142,.066,.007,.007,ink,8)
    bar(.142,.018,.007,.142,.031,.007,.007,brass,8)
    bar(.142,-.065,.014,.142,-.015,.014,.002,tin,5)
   })
  }
  place('10','대회의실 · 양쪽 회의 수첩',41.8,74.60,S,.74)
  for(const q of [-1,1])for(const [i,u] of (q>0?[-1.95,-.55,.85,2.25]:[-1.95,-.65,.65,1.95]).entries())
   folder(u,q*.423,q===1?0:N,i%2?'354c5a':'80543e',i===(q<0?1:3))
  place('11','탕비실 · 차와 티백 정리함',48.54,68.40,S,1.05)
  box(0,0,0,.383,.202,.018,'9b6a4b',.013)
  rail(0,0,.018,.383,.202,.036,'ae7952',.01)
  for(let j=-1;j<=1;j++){
   const x=j*.119
   if(j!==1)box(x+.06,0,.018,.009,.18,.054,dark)
   for(let i=0;i<5;i++){
    const z=.051-i*.026,c=['4f7f6c','ba7250','3c5567'][j+1]
    box(x,z,.018,.097,.015,.105+i*.008,c)
    box(x,z+.008,.101+i*.008,.073,.002,.008,'f6e0a7')
   }
   for(let s of [-1,1])local(0,0,0,s===1?0:N,()=>print(x,.102,.037,.102,.029,['녹차','홍차','보리차'][1+j*s],dark,paper,0,false,80))
  }
  // 자석식 계획표. 상판, 펜 받침, 종이와 자석의 깊이는 모두 다르다.
  function board(w,h,label,accent){
   const y=1.58
   box(0,.013,y-h/2,w,.028,h,'6b767d')
   print(0,.029,y,w-.036,h-.036,label,'faf9f3',ink,0,false,324,(c,W,D)=>{
    const lh=(D-49)/5,bw=(W-20)/5
    strip(c,0,0,W,27,accent);type(c,label,12,14,15,'ffffff')
    for(let j=0;j<5;j++){
     type(c,'월화수목금'[j],10+bw*(j+.5),38,12,ink,'center')
     strip(c,10,49+j*lh,W-20,1,'bec9cc')
     if(j)strip(c,10+bw*j,29,1,D-37,'c0c9c7')
    }
    const names=['입고','시안','검토','회의','설치','확인']
    for(let j=0;j<6;j++){
     const x=13+bw*[0,2,3,1,3,4][j],v=51+lh*[0,0,1,2,3,2][j]
     strip(c,x,v,bw-6,lh-4,['edd599','aed8cc','d3e0e9'][j%3])
     type(c,names[j],x+5,v+(lh-4)/2,11,ink)
    }
   })
   box(0,.038,y-h/2-.012,w*.65,.078,.016,steel)
   for(let j=0;j<3;j++){
    let x=w*(j-1)*.126
    bar(x-.066,.05,y-h/2+.005,x+.045,.05,y-h/2+.005,.009,paper,8)
    bar(x+.045,.05,y-h/2+.005,x+.068,.05,y-h/2+.005,.009,[teal,red,ink][j],8)
   }
  }
  place('12','소회의실 · 일정판과 보드펜',35.73,65.65,N)
  board(1.75,.95,'주간 일정','355966')
  // 유리 옆칸에만 붙이고 양방향 통과부에는 들어가지 않는다.
  for(const side of [-1,1]){
   place('13','직원 게이트 · 고정 유리 표시',40+side*1.427,67.2,S)
   for(const a of [0,N])local(0,0,0,a,()=>{
    for(let j=-5;j<=5;j++)box(j*.086,.0015,.57,.051,.002,.041,'c0d3d4')
    print(0,.003,.737,.54,.108,'직원 전용','334f64','f5f4ed',0,false,150)
   })
  }
 }

 // 상판 위의 안내는 얇은 이름판과 실제 받침에 함께 고정한다.
 function card(x,z,y,w,h,a,b,c=ink){
  const base=.012
  box(x,z,y,w+.024,.081,base,'b49663',.008)
  box(x,z,y+base,w,.016,h,'c8af81')
  print(x,z+.009,y+base+h*.5,w-.009,h-.009,a+' · '+b,c,paper,0,false,168,(g,W,H)=>{
   type(g,a,W*.5,H*.342,H*.32,'fff7e1','center',700,W-12)
   strip(g,W*.1,H*.60,W*.8,1,'d4b16b')
   type(g,b,W*.5,H*.798,H*.177,'f5dbab','center',500,W-16)
  })
 }
 function roll(x,z,y){
  // 영수증 프린터와 종이 한 장
  box(x,z,y,.139,.133,.072,ink,.012)
  box(x,z,y+.072,.135,.126,.026,'435059',.009)
  box(x,z+.016,y+.098,.109,.009,.002,black)
  box(x,z+.016,y+.100,.085,.002,.063,'fff8e6')
  for(let j=0;j<5;j++)box(x-.006,z+.0175,y+.116+j*.008,.047+.012*(j%3),.001,.002,'9b9b92')
  box(x+.046,z+.051,y+.098,.016,.005,.002,'72daad')
 }

 if(key==='16F'){
  // 실제 쇼케이스 안에 있는 3단 × 4열 디저트. 원래 서 있는 빈 꼬리표 앞에 붙인다.
  place('14','전망 카페 · 진열 디저트 가격',18.85,61.45,S)
  const sweets=[
   [['밤 타르트',6500],['카라멜 타르트',6500],['초코 타르트',6800],['딸기 타르트',7200]],
   [['모카 케이크',7000],['초코 케이크',7200],['딸기 케이크',7500],['치즈 케이크',6900]],
   [['초코 컵케이크',5900],['딸기 컵케이크',6200],['바닐라 컵케이크',5700],['모카 컵케이크',5900]]
  ]
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const [name,price]=sweets[i][j],x=-.302+.2*j,y=.24+.245*i+.019
   box(x,.196,y-.002,.133,.011,.061,'8a6944')
   print(x,.202,y+.0285,.128,.057,name,'fff5de',ink,0,false,126,(g,w,h)=>{
    const amount=String(price/1000|0)+','+String(price%1000).padStart(3,'0')+'원'
    if(G.Menu42&&name==='딸기 케이크')menuSlots42.push({x:X,y:Y,w,h,name,amount})
    type(g,name,w*.5,16,17,ink,'center',600,w-8)
    type(g,amount,w*.5,40,20,'79452e','center')
   })
  }
  // 83번 아래 칸의 원래 쟁반 9개와 수거함, 위 쟁반의 잔과 접시는 그대로 둔다.
  place('15','전망 카페 · 반납 안내와 냅킨',18.05,61.40,S,.750)
  box(-.069,.202,.258,.417,.007,.042,'856338')
  print(-.069,.206,.279,.411,.039,'사용한 잔은 여기에','345552',paper,0,false,222)
  box(.222,-.012,.3,.125,.138,.114,'81553b',.01)
  box(.222,-.012,.414,.122,.132,.005,brass)
  for(let j=0;j<7;j++)box(.222,-.055+j*.013,.419,.101,.009,.053-.011*(j%3),'fff5de')
  print(.222,.058,.36,.106,.038,'냅킨',dark,paper,0,false,84)
  place('16','바 · 안내대 예약과 영수증',57.2,62.975,S,1.10)
  card(-.342,.008,0,.263,.15,'예약 확인','RESERVATIONS','372236')
  roll(.39,-.032,0)
  // 예약 명부와 대기표 출력기는 287번에 이미 있다. 15 cm가 비는 손님 쪽 가장자리만 쓴다.
  place('17','레스토랑 · 대기 안내와 호출종',38.025,66.075,E,1.1)
  card(-.012,.166,0,.224,.122,'대기 등록','WAITING LIST','473435')
  turn(.268,.208,0,[[0,.050],[.009,.050],[.014,.043]],'533529',14)
  turn(.268,.208,.014,[[0,.043],[.012,.042],[.033,.031],[.04,.018],[.043,.010]],'d1a157',16)
  cyl(.268,.208,.057,.006,.009,steel,7)
  cyl(.268,.208,.066,.011,.006,brass,9)
  box(-.272,.185,0,.102,.077,.012,'49343a',.008)
  cyl(-.272,.185,.012,.019,.028,brass,10)
  bar(-.272,.185,.04,-.318,.18,.17,.006,ink,8)
  bar(-.318,.18,.17,-.324,.179,.187,.007,brass,7)

  // 카운터 면에 밀착. 선반 91은 실제 잔이 있으므로 그대로 둔다.
  place('18','전망 카페 · 무인 주문기 방향',21.4,61.25,S)
  box(0,.001,.464,.768,.026,.258,'936537')
  print(0,.015,.593,.747,.236,'무인 주문기','324b47',paper,0,false,318,(g,W,H)=>{
   type(g,'무인 주문기',17,36,31,'ffedd1')
   type(g,'SELF ORDER',19,76,18,'ebcb9e')
   strip(g,214,49,75,5,'f7d496')
   g.beginPath();g.moveTo(265,26);g.lineTo(292,51);g.lineTo(265,77)
   g.strokeStyle='#f7d496';g.lineWidth=6;g.stroke()
  })
  // 25 cm 폭의 원래 사물함 문마다 손잡이 옆과 통풍구 밑 사이에 번호를 붙인다.
  for(const east of [true,false]){
   place(east?'19':'20',(east?'동':'서')+'쪽 직원실 · 사물함',east?71.444:8.556,69.6,east?E:W)
   for(let i=0;i<16;i++)for(let k=0;k<2;k++){
    const x=(i-7.5)*.25,tag=(east?'E ':'W ')+String(i*2+2-k).padStart(2,'0')
    print(x,.002,.681+.879*k,.111,.046,tag,east?'385365':'35625f',paper,0,false,50)
   }
  }
 }


 if(key==='17F'){
  // 폭 21.6 cm 대리석 맨 앞 단에는 작고 낮은 비품만 두고 양쪽 창구를 비운다.
  place('21','라운지 · 접수대 호출종과 서명 펜',40,67.308,S,1.05)
  turn(-.065,0,0,[[0,.068],[.011,.067],[.018,.055]],'48352d',14)
  turn(-.065,0,.018,[[0,.055],[.009,.053],[.036,.041],[.05,.025],[.053,.014]],'e0b971',16)
  cyl(-.065,0,.071,.007,.012,ink,8);cyl(-.065,0,.083,.013,.009,brass,10)
  card(.153,-.006,0,.19,.092,'안내','CONCIERGE','2e3f3d')
  for(const q of [-1,1]){
   const x=q*1.169
   box(x,0,0,.105,.092,.014,'402d30',.01)
   cyl(x,0,.014,.019,.027,'917048',10,.014)
   bar(x,0,.041,x+q*.04,-.008,.179,.006,ink,7)
   bar(x+q*.04,-.008,.179,x+q*.045,-.009,.195,.007,brass,7)
   // 접수용 키보드와 마우스는 직원 쪽 낮은 상판에 있다.
   box(.73*q,-.434,-.31,.339,.119,.013,ink,.009)
   for(let r=0;r<4;r++)for(let j=-5;j<=5;j++)box(.73*q+j*.029,-.434+(r-1.5)*.026,-.297,.025,.02,.004,j===0&&r===0?'968369':'657072')
   pad(.73*q-.226,-.446,-.31,.063,.084,.027,'374043',.031)
  }
  // 17층 세 칸짜리 와인장. 기존 병목과 위 조명 사이의 빈 높이만 사용한다.
  place('22','샴페인 바 · 와인장 윗단',6.525,62.69,N)
  for(let j=-1;j<=1;j++){
   const u=j*1.4
   box(u,.029,1.827,1.35,.062,.024,'a37a54')
   box(u,.060,1.827,1.35,.005,.022,brass)
   for(const s of [-1,1])box(u+s*.615,.028,1.775,.034,.056,.052,'846349')
   for(let k=-3;k<=3;k++){
    const x=u+k*.165,m=['514037','364a38','3d3036','344739','604939'][(k+5*j+11)%5]
    const t=(k+3)%3===0?.276:.255
    turn(x,.029,1.851,[[0,.026],[.012,.029],[t*.60,.029],[t*.72,.014],[t*.78,.011],[t,.012]],m,9)
    cyl(x,.029,1.851+t-.052,.0125,.053,(j+k)%2?'d7b26b':'a6614a',8)
    cyl(x,.029,1.912,.0296,.067,'f5ebcd',10)
    box(x,.059,1.944,.033,.002,.013,(k+j)%2?'734535':'40644c')
   }
   print(u,.064,1.837,.175,.021,['BLANC','BRUT','ROSÉ'][1+j],ink,paper,0,false,130)
  }

  // TV는 원래 천장 구조와 회전축을 유지한다. 세 장식장은 상판 위만 쓴다.
  for(const x of [35,40,45]){
   place('23','라운지 · TV 장식장과 음향 기기',x,74.295,S,.78)
   for(const s of [-1,1])box(s*.326,-.10,0,.103,.094,.013,black)
   pad(0,-.1,.013,1.062,.132,.086,'34363a',.022)
   box(0,-.032,.024,1.027,.006,.062,'232527')
   for(let j=0;j<4;j++)box(0,-.028,.032+.014*j,.995,.003,.004,'48494a')
   box(.414,-.026,.049,.052,.005,.014,'87ccaf')
   for(const s of [-1,1])box(s*.52,-.101,.028,.015,.115,.058,'99734e')
   local(x===40?-.589:.624,.115,0,x===40?-.32:.24,()=>{
    box(0,0,0,.179,.263,.015,'8e6246',.01)
    rail(0,0,.015,.179,.263,.015,'ab8259',.007)
    pad(0,0,.015,.062,.195,.022,'242427',.01)
    for(let i=-2;i<=2;i++)for(let j of [-1,1])box(.013*j,i*.028,.037,.02,.014,.004,i===-2&&j<0?'b35c45':'979e9c')
   })
  }
 }


 if(key==='roof'){
  const z0=G.ANS17?.roof||79.7
  // 기존 옥상 설비 외피의 수직면만 쓴다. 각 층의 원점과 무관하다.
  function label(u,z,a,b,c){
   box(u,.01,z-.135,.58,.024,.27,'343f47')
   print(u,.024,z,.555,.247,a,'edf3ed',ink,0,false,148,(g,w,h)=>{
    strip(g,0,0,6,h,c);type(g,a,12,h*.34,22,'263748')
    type(g,b,13,h*.756,13,'435662')
   })
  }
  place('24','냉각탑 · 흡기 루버와 구획',33.20,68.6,E,z0)
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    const x=s*2.055+j*.993
    for(let i=0;i<4;i++){
     const z=.10+i*.60
     box(x,.005,z,1.916,.012,.407,'27383f')
     for(let k=0;k<4;k++){
      const y=z+.022+k*.095
      const l=x-.941,r=x+.941
      face([[l,.012,y+.069],[r,.012,y+.069],[r,.034,y+.014],[l,.034,y+.014]],'798995')
      box(x,.031,y+.002,1.882,.006,.014,'9eafba')
     }
    }
   }
   const u=s*2.055
   box(u,.03,.01,.074,.038,2.59,'44515d')
   local(0,.027,0,0,()=>label(u+.491,1.436,s<0?'CT  01':'CT  02','냉각탑','dca04d'))
  }
  place('25','공조기 · 필터 점검문과 통풍구',46.80,68.60,W,z0)
  for(const s of [-1,1]){
   const x=s*2.067
   for(let i=0;i<4;i++){
    let u=x+(i-1.5)*.99
    box(u,.004,.13,.971,.01,1.48,'81919d')
    box(u,.012,.16,.938,.012,1.42,'bcc7cd')
    for(let k of [.38,1.26])box(u-.434,.024,k,.043,.018,.125,'60747f')
    box(u+.345,.025,.79,.077,.018,.216,'35414b')
    box(u+.346,.035,.808,.025,.013,.178,'a7b6bf')
    if(i===1)local(0,.012,0,0,()=>label(u-.073,1.34,s<0?'AH  01':'AH  02','공조기','237073'))
    if(i%2===0)for(let j=0;j<6;j++)box(u,.021,.324+j*.049,.574,.01,.024,'5f727e')
   }
  }
  for(const west of [true,false]){
   place(west?'26':'27',(west?'서':'동')+'쪽 옥상 계단실 · 층과 방향',west?25.20:54.80,66.8,west?E:W,z0)
   const x=west?-1.57:1.57
   box(x,.011,1.274,.635,.024,.682,'25333b')
   print(x,.026,1.615,.598,.648,west?'RF A':'RF B','f5f1df',ink,0,false,132,(g,w,d)=>{
    strip(g,0,0,w,34,west?'1d6663':'2c526b')
    type(g,west?'서쪽 계단':'동쪽 계단',w/2,17,19,'ffffff','center')
    type(g,west?'A':'B',w/2,72,62,'213943','center')
    type(g,'옥상  RF',w/2,120,20,'213943','center')
   })
  }
 }


 if(key==='yard'){
  // 중정은 4층 마당 묶음에 둔다. 해당 장면과 함께 생기고 폐기되므로 저층 단면에 떠 있지 않는다.
  place('28','중정 · 무대 리프트 앞면',49.165,10.49,N)
  box(0,.002,.131,.852,.007,.313,'aa875c')
  print(0,.006,.287,.835,.298,'무대 리프트','233942',paper,0,false,240,(g,w,h)=>{
   type(g,'무대 리프트',w*.57,30,27,'fff3d9','center')
   type(g,'STAGE LIFT',w*.57,64,16,'e2bd80','center')
   strip(g,14,21,23,44,'f6eddc');strip(g,18,25,15,35,'233942')
   strip(g,20,49,11,4,'d7b675')
   for(let i=0;i<3;i++)strip(g,24-i*3,33+i*3,3+6*i,3,'d7b675')
  })
  for(const s of [-1,1]){
   box(.713*s,.002,.044,.045,.006,.495,'c8a462')
   for(const y of [.078,.49])bar(.714*s,.005,y,.714*s,.008,y,.009,'765946',6)
  }
  // 원래 돌 벤치의 외곽과 다리 중심을 따른다. 통로로는 나오지 않는다.
  for(const x of [26.98,28.91,51.09,53.02]){
   place('29','중정 · 정원 벤치의 좌판과 발굽',x,12.16,S,.012)
   for(const s of [-1,1]){
    const u=s*.612
    box(u,0,.002,.161,.352,.033,'4f4942')
    box(u,0,.326,.158,.351,.028,'685747')
    for(const z of [-1,1]){
     box(u,z*.172,.196,.093,.015,.068,'a88a5e')
     for(let j of [-1,1])bar(u+.03*j,z*.18,.229,u+.03*j,z*.182,.229,.006,'4d463e')
    }
   }
   for(let j=0;j<4;j++){
    const z=(j-1.5)*.104
    box(0,z,.450,1.766,.098,.009,j%2?'a47754':'b48560',.007)
    for(let s of [-1,1])cyl(s*.612,z,.459,.006,.001,'78573c',6)
   }
  }
  // 이름표는 화분 안의 흙에서 시작한다. 조명과 줄기를 가리지 않게 가장자리 안쪽으로 붙인다.
  for(const west of [true,false])for(const y of [19.4,25.4,31.4]){
   place('30','중정 · 느티나무 수종 표시',west?23.25:56.75,y,west?E:W,.551)
   box(.08,.30,0,.026,.023,.218,'574437')
   box(.08,.30,.213,.282,.017,.151,'ad956e')
   print(.08,.310,.288,.272,.141,'느티나무','264e42',paper,0,false,196,(g,w,h)=>{
    type(g,'느티나무',14,31,31,'fff9e8')
    strip(g,14,55,164,1,'e5d5ab')
    type(g,'Zelkova serrata',14,77,18,'efe7cf','left',500)
    g.fillStyle='#b6cc92';g.beginPath();g.ellipse(160,29,10,21,.75,0,tw);g.fill()
    g.strokeStyle='#264e42';g.lineWidth=2;g.beginPath();g.moveTo(143,47);g.lineTo(165,24);g.stroke()
   })
  }
 }


}

 return close()
}
G.Fable24={eye40T,make,install(B,key,h){
 const b=key==='B1',unit=key==='2F'&&B.C?.unit2?.root,p=b?G.Unit21?.scene:key==='1F'?B.C.unit21.scene:unit||B.C?.scene
 if(!p||B.fable)return
 const f=make(G.THREE,p,key,b?.022:unit?0:h)
 if(!f)return
 B.fable=f;let old=B.dispose
 B.dispose=function(...args){f.dispose();delete this.fable;return old.apply(this,args)}
}}
})(globalThis)
