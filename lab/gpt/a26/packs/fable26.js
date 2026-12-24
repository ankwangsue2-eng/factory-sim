// AN'S · 24 Dec. These fixtures have one immutable, metre-scale mesh per finish.
// Coordinates are game X,Z. Local X runs across the front, Z points to the reader.
// A single type atlas serves the entire floor. No LOD, camera or time-dependent choices.
(function(G){
'use strict'
function make(T,parent,key,h,external=false){
 const root=new T.Group(),stats={level:key,tri:0,draws:0,items:[]},trash=[]
 root.name='AN’S · 디테일 1224 · '+key
 const {sin,cos,min,max,PI,hypot}=Math,tw=2*PI,N=PI,E=PI/2,W=-PI/2,S=0
 const ink='253139',black='171b22',paper='fff6e3',brass='cea565',gold='efc889',tin='bccacf',steel='748992',edge='eef4ed',oak='c18755',dark='53372a',teal='207468',red='be4325',blue='235c92',aqua='91d4d0'
 const packs={},colors={},q=(name)=>packs[name]||(packs[name]={p:[],c:[],i:[],uv:[]})
 const col=c=>colors[c]||(colors[c]=new T.Color(parseInt(c,16)).convertSRGBToLinear())
 let xf=[0,0,0,1,0],it,sh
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
 const A=1024,tiles=new Map();let can,g,X=2,Y=2,row=0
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
   }
   if(k==='glass'||k==='foot'){o.transparent=true;o.depthWrite=false;o.opacity=k==='glass'?.19:.45}
   const m=new T.MeshBasicMaterial(o),mesh=new T.Mesh(g,m);m.forceSinglePass=true;mesh.name=root.name+' · '+k;root.add(mesh);trash.push(g,m);stats.draws++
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
 for(let j=0;j<7;j++)bar(-.411,.074,.918,-.098,.074,.918,.0035,steel)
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

 return close()
}
G.Fable24={make,install(B,key,h){
 const b=key==='B1',p=b?G.Unit21?.scene:B.C?.groups?.slice
 if(!p||B.fable)return
 const f=make(G.THREE,p,key,b?.022:h)
 if(!f)return
 B.fable=f;let old=B.dispose
 B.dispose=function(...args){f.dispose();delete this.fable;return old.apply(this,args)}
}}
})(globalThis)
