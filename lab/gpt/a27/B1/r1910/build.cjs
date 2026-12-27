// B1 · 19.13. Compile using rebuild.py. Compile the survey separately from the runtime. X / Z ground. Y is measured above B1.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto')
const {abs,PI,min,max,sin,cos,atan2,round,floor,ceil,hypot,sqrt}=Math
const base=__dirname,A=path.resolve(base,'../..'),read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const get=p=>JSON.parse(read(path.join(base,p))),compact=(x)=>JSON.stringify(x,(k,v)=>typeof v==='number'?+v.toFixed(5):v)
const save=(p,v)=>fs.writeFileSync(path.join(base,p),typeof v==='string'?v:compact(v))
const T=require(A+'/B5/src/three.js')
global.window=global;require(A+'/src/stair1910.js')
const FDsrc=read(A+'/B1/dept_food.js').replace('const API={retail19','const API={draw,segAt,frame,stall2,table,chair,FRUIT,COLD,FISH,CAKE,GOODS,JAR,DELI,BREAD,MEAT,retail19')
const FD=Function('module','exports',FDsrc+'\nreturn window.DEPT_FOOD;')(undefined,undefined)
FD.begin(false)
let survey=require('./market1911.cjs')(get('layout.json'))
if(survey.roomFitout!=='19.11'){
 for(const id of ['rooms1911','food1911'])survey=require('./'+id+'.cjs')(survey)||survey
 survey.roomFitout='19.11'
 survey=JSON.parse(compact(survey))
}
survey=require('./revision1913.cjs')(survey)
const {rooms,doors,walls,glass=[],fixtures=[],light=[],fire={},staffRamp}=survey
const Parking=require(A+'/B1/dept_b1back.js')
const exterior={...get('outdoors.json'),rooms:[{...rooms['B1-36'],n:'직원 주차장(직원 전용 램프 포함)'}],doors:[{a:'B1-36',b:'R',p:[299.98,34.625]}],n:'B1',kind:'식품관',h:5,y:-5}
const stalls=Parking.spStalls(exterior).filter(q=>!q.dead&&!q.seHatch)
fixtures.splice(0,fixtures.length,...fixtures.filter(q=>!(q[0]==='B1-36'&&q[1]==='park'&&!q[2].includes('카트'))))
for(const p of stalls)fixtures.push(['B1-36','park',p.num+' '+(p.t||'일반'),(p.x0+p.x1)/2,(p.z0+p.z1)/2,p.x1-p.x0,p.z1-p.z0,0,0,0])
let seed=20261216
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rnd()*a.length)]
const bronze='#A88B5E',grey='#8A8D8F',metal='#A6A6A2',oak='#A88B6A',dark='#2B2D30',ivory='#F4F1EA',walnut='#5B4636',edge='#7D6B52',ww='#FFE6C7',glassTint='#EFFBFC',lit='#FFF1DC'
const steel='#C8C8C4',blue='#2B3440',tile='#EEEBE5',leg='#3A3836'
const collections={},faces={},textures=[],labels=[],slides=[],paints=[],spots=[],shadows=[],stairReport=[],columns=[],report={items:{},zones:{},fail:[],office:[],ext:[]}
const white='#FFFFFF',FLOOR='#E3DED4'
const RGBA=new Map()
function col(c){if(typeof c==='number')return c
 if(!c)return 0xaaaaaa
 if(typeof c==='string') {const n=parseInt(c.slice(1),16);return Number.isFinite(n)?n:0x888888}
 return (round(c[0]*255)<<16)+(round(c[1]*255)<<8)+round(c[2]*255)}
let limit=0,key='box',v0=0,low=false
const add=(kind,r)=>{(collections[kind]??=[]).push(r)}
function B(x,z,y,w,d,h,c,a=0,k=key,F=v0,ls=limit){
 if(!isFinite(x+z+y+w+d+h+a+F))throw Error('B1.invalid '+JSON.stringify([x,z,y,w,d,h,c,a,k,F]))
 if(min(w,h,d)<.0005)return
 const sz=max(w,h,d)
 if(!ls)ls=sz<.09?11:sz<.22?16:sz<.36?22:sz<.65?36:sz<1?70:240
 if(k==='box'&&c===glassTint)k='glass'
 add(k,[x,z,y+.5*h,w,d,h,col(c),a,F,ls])
}
function cyl(x,z,y,r,h,c,k='tube',l=limit){B(x,z,y,2*r,2*r,h,c,0,k,0,l)}
function rod(x,z,y,u,v,h,r,c){
 const w=hypot(u-x,v-z,h-y);if(w<=.00001)return
 add('rod',[(x+u)*.5,(z+v)*.5,(h+y)*.5,2*r,2*r,w,col(c),0,0,limit||max(32,w*60),(u-x)/w,(h-y)/w,(v-z)/w])
}
function line(x,z,u,v,y,d,h,c,k=key,F=v0,ls=limit){B((x+u)*.5,(z+v)*.5,y,hypot(u-x,v-z),d,h,c,atan2(v-z,u-x),k,F,ls)}
const text=(t,x,z,y,w,h,a=0,fg=ivory,bg=dark,layer='front',f=0)=>labels.push([String(t),x,z,y,w,h,a,fg,bg,layer,f])
function image(t,x,z,y,w,h,a,layer='art',f=0){textures.push([t,x,z,y,w,h,a,layer,f])}
function floorTag(t,x,z,y,w,h,a=0,fg=dark,bg=ivory){text(t,x,z,y,w,h,a,fg,bg,'floor')}
function surface(kind,pts,c,n=[0,1,0],F=0){
 let r=(faces[kind]??=[])
 for(let i=1;i<pts.length-1;i++)r.push([pts[0],pts[i],pts[i+1],n,col(c),F])
}
function plane(p,y,c,kind='stone',holes=[]){
 for(let P of p){
  let A=P.map(g=>g.map(([x,z])=>new T.Vector2(x,z)))
  if(!A.length||A[0].length<3)continue
  if(holes.length)A.push(...holes.map(([x,z,u,v])=>[[x,z],[u,z],[u,v],[x,v]].map(([X,Z])=>new T.Vector2(X,Z))))
  const tri=T.ShapeUtils.triangulateShape(A[0],A.slice(1)),pts=A.flat().map(t=>[t.x,y,t.y])
  for(const tr of tri)surface(kind,tr.map(i=>pts[i]),c)
 }
}
function rect(x,z,u,v){return [[[[x,z],[u,z],[u,v],[x,v]]]]}
const YAX=new T.Vector3(0,1,0)
const shade=(x,z,w,d,opacity=.3,angle=0)=>shadows.push([x,z,w,d,opacity,angle])
const spot=(x,z,w,d,c=ww,n=.22,a=0)=>spots.push([x,z,w,d,c,n,a])
const fr=(x,z,a)=>{let u=cos(a),v=sin(a);return {B(i,j,y,w,d,h,c,k=key,g=v0,l=limit){B(x+i*u-j*v,z+i*v+j*u,y,w,d,h,c,a,k,g,l)},
 P(i,j){return [x+i*u-j*v,z+i*v+j*u]},
 T(s,i,j,y,w,d,fg,bg,k='front',g=0){text(s,x+i*u-j*v,z+i*v+j*u,y,w,d,a,fg,bg,k,g)},
 I(s,i,j,y,w,d,k='art'){image(s,x+i*u-j*v,z+i*v+j*u,y,w,d,a,k)},
 C(i,j,y,r,h,c,n='tube'){cyl(x+i*u-j*v,z+i*v+j*u,y,r,h,c,n)}}}
const wallcode=(x,z,u,v)=>{let nx=-v,nz=u;if((x-300)*nx+(z+7)*nz<0){nx=-nx;nz=-nz}
 return 16+4*((round(atan2(z+7,x-300)/(PI/4))+8)%8)+(round(atan2(nz,nx)/(PI*.5))+4)%4}
const att=f=>f&&f+32
const A0={solid:'box',fine:'box',metal:'box',glass:'glass',paint:'box',glow:'glow',lamp:'glow'}
const H={A:A0,OBJS:[],LABELS:[],F:{n:'B1',kind:'식품관'},PAL:{},mark(){},stamp(){},plate(){},at:()=>-1,
 obox(x,z,u,v,w,d,y,h,c,opt={}){let a=atan2(v,u);B(x,z,y,w,d,h,c,a,opt.acc||key)
  if(opt.top&&!opt.noTop&&opt.top!==c)B(x,z,y+h,w,d,.002,opt.top,a)},
 face(k,p,n,c){surface(k==='glow'?'litFaces':k==='glass'?'glassFaces':'prop',p,c,n)},
 cylA(k,A,B,r,N,c){rod(A[0],A[2],A[1],B[0],B[2],B[1],r,c)},
 cyl(x,z,r,y,h,c,o){cyl(x,z,y,r,h,c)},
 box(x,z,u,v,y,h,c,o){B((x+u)*.5,(z+v)*.5,y,abs(u-x),abs(v-z),h,c)}}
function old(type,x,z,L,D,a=0,pal='GOODS',rid='B1-12',nm=''){
 H.o={id:rid};const seg=FD.segAt(x,z,L,D,a*180/PI)
 const dst=FD.retail19.length
 FD.draw(H,type,seg,{pal:FD[pal],nm},0)
 report.items[type]=(report.items[type]||0)+1
 return FD.retail19.slice(dst)
}
function chair(x,z,angle,c=walnut){
 const g=fr(x,z,angle);g.B(0,0,.43,.422,.43,.056,c)
 g.B(0,-.199,.466,.43,.047,.37,c,'box',0,73)
 g.B(0,-.186,.805,.43,.052,.063,c,'box',0,26)
 for(const i of [-.174,.174])for(const j of [-.18,.18])g.B(i,j,.008,.03,.036,.422,leg,'box',0,27)
 shade(x,z,.42,.42,.24);report.items.chairs=(report.items.chairs||0)+1
}
function table(x,z,w,d){H.o=null;FD.table(H,x,z,1,0,w,d)
 shade(x,z,w,d,.16);report.items.tables=(report.items.tables||0)+1
}
function sign(t,x,z,y,L,H,a=0,c=dark,fg=ivory){
 const g=fr(x,z,a)
 g.B(0,0,y-H/2,L,.06,H,c,'suspend')
 g.B(0,0,y-H/2+.008,L,.064,.012,bronze,'suspend')
 for(let s of [-1,1]){g.B(s*L*.326,0,y+H/2,.012,.012,3.6-y-H/2,metal,'suspend');text(t,...g.P(0,s*.0325),y,L*.94,H*.82,a+(s<0?PI:0),fg,c,'suspend')}
}
function code(r){return r.match(/^B1-\d+$/)?+r.slice(3):-1}
function edges(p){let a=[];for(let ps of p)for(let ring of ps)for(let i=0;i<ring.length;i++){let [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];if(hypot(x-u,z-v)>.01)a.push([x,z,u,v])}return a}
function range(r){const p=rooms[r].p.flat(2),X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return [min(...X),min(...Z),max(...X),max(...Z)]}


const floorColor={5:'#E3DDD1',7:'#D5DADA',9:'#DAD6CB',10:'#E3DDD1',11:'#E3DDD1',12:'#E4E6DF',13:'#E3DDD1',21:'#D2C3B3',22:'#DCCFB9',23:'#E6DAD4',24:'#E6DAD4'}
const stairholes=[],shaftboxes=[]
for(const [r,q] of Object.entries(rooms)){
 if(q.k==='ev'){shaftboxes.push(range(r));continue}
 if(q.k==='stair'){
  const box=range(r),id=r.split('.')[0],ex=id.startsWith('외곽')
  const P=Stair1910.plan({id,level:'B1',box,north:id==='S서'||id==='S동',below:true,above:!ex})
  stairholes.push(...P.holes)
  limit=95
  const logs=Stair1910.draw(P,{box:B,rod,label:(x,z,y,name,yaw)=>floorTag(name,x,z,y,1.16,.34,-yaw,ivory,'#1F2A44'),overhead:f=>{key='above';f();key='box'}})
  limit=0
  stairReport.push({id,pass:P.pass,box,up:P.up,down:P.down,holes:P.holes,logs})
  continue
 }
 const id=code(r)
 const sub=q.k,staff=!q.core&&(r==='R'||r==='EC'||['kitchen','staff','store','dock','fnb','park'].includes(sub))
 const color=floorColor[id]||(r==='C'?FLOOR:sub==='stall'?'#5E5953':sub==='wc'||sub==='lobby'?'#CFC8BC':sub==='hall'?'#E8E3DA':staff?'#9FA19E':'#CFC8BC')
 if(r!=='C')plane(q.p,.002,color,sub==='wc'?'wcFloor':staff?'epoxy':'stone')
 if((sub==='shop'||sub==='stall'||sub==='service')&&r!=='B1-12')
  for(const [x,z,u,v] of edges(q.p))line(x,z,u,v,.004,.079,.003,r==='B1-21'?walnut:edge)
}
const cinemaCuts=[[283,6.3,285.6,8.9],[314.4,6.3,317,8.9]]
const escCuts=[277,323].map(x=>[x-1.858,-27.95,x+1.858,-14.65])
plane(rect(242.5,-91.9,374.8,71),0,'#777673','foundation',[...stairholes,...shaftboxes,...escCuts,...cinemaCuts])
// Cutting shaft holes out of a single slab prevents glass shafts and stairs being sealed by a second floor.
const cRooms=rooms.C.p
for(const P of cRooms)plane([P],.001,FLOOR,'stone',P.flat().length>60?[...escCuts,...cinemaCuts]:[])
plane(rect(280,-11.7,320,14),.003,'#D8CBB6','stone',cinemaCuts)
for(const [x,z,u,v] of cinemaCuts){
 const X=x<300?u:x
 line(X,6.91,X,8.29,.004,.194,.008,steel)
}
for(const [x,z,u,v]of [[282.93,-3.49,297.08,4.90],[302.92,-3.49,317.07,4.90],[306.54,5.18,309.86,10.67],[298.34,-3.49,301.66,10.67],[282.93,11.72,297.08,13.96],[298.34,11.72,301.66,13.96],[302.92,11.72,317.07,13.96]]){
 plane(rect(x,z,u,v),.004,'#E8DDD0')
 for(const [a,b,c,d]of [[x,z,u,z],[u,z,u,v],[x,v,u,v],[x,z,x,v]])line(a,b,c,d,.005,.062,.002,'#6D5941')
}
for(const x of [282.20,317.80]){
 for(const z of [-1.962,1.95]){
  B(x,z,.009,.433,2.565,.607,'#8A6B50')
  B(x,z,.618,.394,2.531,.021,'#4A3A2B')
  for(let i=0;i<9;i++){
   B(x+.07*sin(i*3.72),z-1.092+i*.265,.544,.265,.362,.29+.105*(i%3),pick(['#576F42','#445B42','#78804A']),0,'fish',0,47)
  }
  B(x+(x<300?.244:-.244),z,.984,.296,2.684,.044,oak)
 }
}
for(const x of [280,320])line(x,-11.7,x,14,.004,.079,.002,edge)
for(const z of [-11.7,14])line(280,z,320,z,.004,.079,.002,edge)
for(const [x,z,u,v] of stairholes){
 const where=stairReport.find(c=>c.holes.some(h=>h[0]===x&&h[1]===z))
 if(!where)continue
 for(const [l,t,r,b] of [where.box]){
  plane(rect(l,t,r,b),.002,'#CFC8BC','stone',[[x,z,u,v]])
  for(const [X,Z,U,V]of [[l,t,r,t],[r,t,r,b],[r,b,l,b],[l,b,l,t]])line(X,Z,U,V,-6,.147,6,'#B9B0A4')
 }
}
for(const [id,q] of Object.entries(rooms))if(q.k==='ev'&&(id==='A.EV'||id==='B.EV'||id==='W1.EV'||id==='E1.EV')){
 const [x,z,u,v]=range(id);line(x,(z+v)/2,u,(z+v)/2,0,.15,3.6,tile)
}
function finish(r){
 const id=code(r),k=rooms[r].k,office=(id>=30||['staff','store','dock','park'].includes(k)),wc=k==='wc'
 const c=office?'#E7E7E3':wc?'#D9D1C3':k==='hall'||k==='ev'||k==='lobby'||k==='pipe'||[5,10,11,13].includes(id)?'#E2DACB':tile
 return {c,wood:!office&&!wc}
}
for(const [x,z,u,v,L,r] of walls){
 const id=code(r),k=rooms[r].k,dx=x+u*L*.5,dz=z+v*L*.5,a=atan2(v,u),F=wallcode(dx,dz,u,v)
 const {c,wood}=finish(r)
 const t=(r==='R'||x<254.5)?.224:.17
 const g=fr(dx,dz,a)
 g.B(0,0,0,L+.014,t,3.6,c,'wall',F,280)
 g.B(0,0,.004,L+.012,t+.005,.10,dark,'box',0,110)
 if(wood)g.B(0,0,2.98,L,t+.007,.061,oak,'wall',att(F),66)
 shade(dx,dz,L,.27,.23,a)
}
for(const [r,t,x,z,u,v,L,k] of glass){
 let a=atan2(v,u),g=fr(x,z,a),F=wallcode(x,z,u,v)
 g.B(0,0,.046,L,.031,3.04,glassTint,'glass',F)
 for(let y of [.001,3.08])g.B(0,0,y,L,.08,.051,metal,'wall',F)
 const n=ceil(L/2.36)
 for(let i=0;i<=n;i++)g.B(-L/2+i*L/n,0,0,.041,.065,3.105,'#726556','wall',F)
 g.B(0,0,1.02,L,.041,.022,bronze,'box',0,66)
}
function signDoor(s,x,z,y,L,a,fg=ivory,bg=dark){
 for(const d of [-1,1]){const g=fr(x,z,a+(d>0?0:PI))
 g.B(0,.101,y-.088,L,.022,.176,bg,'suspend')
 g.T(s,0,.113,y,L-.03,.155,fg,bg,'suspend')}
}
for(const [r,t,x,z,u,v,w,k] of doors){
 const q=rooms[r],a=atan2(v,u),g=fr(x,z,a),F=wallcode(x,z,u,v)
 const near=walls.filter(([X,Z,U,V,L])=>abs(U*v-V*u)<.01&&abs((X-x)*v-(Z-z)*u)<.03&&abs(abs((X+U*L/2-x)*u+(Z+V*L/2-z)*v)-(L+w)/2)<.12)
 const wall=near.find(e=>e[5]===r)||near[0],trim=finish(wall?wall[5]:r)
 const lintel=y=>{g.B(0,0,y,w+.068,.17,3.6-y,trim.c,'wall',att(F))
  if(trim.wood)g.B(0,0,2.98,w+.068,.177,.061,oak,'wall',att(F))}
 if(k==='ev'){
   for(let dir of [-1,1])g.B(dir*(w/2+.114),.085,.009,.076,.012,2.808,walnut,'wall',F)
   lintel(2.37)
   g.B(0,.316,.003,w+.24,.573,.002,'#46423E')
   if(r.includes('비상')){g.B(1.18,.985,.005,.92,1.4,.002,'#3B678D');floorTag('♿',...g.P(1.18,.985),.008,.60,.53,a,white,'#3B678D')}
   continue
 }
 if(k==='market'||k==='shop'||k==='counter'||k==='glass'||(k==='open'&&q.k!=='wc'))continue
 let iswc=q.k==='wc'
 lintel(2.38)
 if(k==='open'||k==='wc')continue
 const isFire=k==='fire'||q.k==='stair'||q.k==='lobby'
 for(let s of [-1,1])g.B(s*(w/2+.004),0,0,.055,.195,2.384,metal,'wall',F)
 g.B(0,0,2.33,w+.078,.185,.053,metal,'wall',att(F))
 if(k==='slide'){
  const ss=x<300?-1:1
  slides.push({r,x,z,a,w,ss})
  for(const d of [-1,1]){
   g.B(-ss*(w/2+.21),d*.11,.799,.203,.042,.255,dark,'box',0,44)
   g.T('♿',-ss*(w/2+.21),d*.133,.971,.159,.119,white,'#2B526C','front')
   g.T(d===-1?'열림':'잠금',-ss*(w/2+.21),d*.133,.858,.155,.071,white,dark,'front')
  }
  signDoor('♿   장애인 · 가족 화장실',x,z,2.575,1.12,a)
 }else{
  const n=w>=1.55?2:1
  for(let i=0;i<n;i++){
   let W=w/n,px=-w/2+W*(i+.5)
   g.B(px,0,.014,W-.014,.067,2.302,isFire?'#596269':grey,'wall',F,220)
   for(let s of [-1,1]){
    const qx=px+(i===1?-1:1)*(W/2-.127)
    g.B(qx,s*.043,.83,.048,.022,.268,metal,'box',0,42)
    g.B(qx-.04,s*.074,.94,.143,.035,.027,steel,'box',0,42)
    if(isFire)text('방화문',...g.P(px,s*.035),1.56,.305,.092,a+(s===-1?PI:0),ivory,'#41494F','front',att(F))
   }
  }
  if(k==='staff'){
   const label=q.k==='store'||/창고/.test(q.n||'')?'창고':'STAFF ONLY'
   for(const e of [-1,1])text(label,...g.P(0,e*.092),2.49,label==='창고'?.33:.438,.106,a+(e<0?PI:0),ivory,'#41494F','front',att(F))
  }else if(!isFire&&q.n)signDoor(q.n.split('(')[0],x,z,2.56,min(1.42,max(.72,q.n.length*.089)),a)
 }
}
function brassFrame(t,x,z,a=0){
 const g=fr(x,z,a);g.B(0,0,.002,.94,.32,.037,dark);g.B(0,0,.038,.90,.115,1.69,walnut)
 for(let d of [-1,1]){
  const h=fr(x,z,a+(d>0?0:PI))
  h.B(0,.063,.36,.88,.02,1.33,bronze)
  h.T('B1   식품관',0,.077,1.555,.838,.202,ivory,'#8A6E55')
  h.I('MAP',0,.077,1.068,.838,.748)
  h.T('푸른장    한상마루',0,.077,.591,.835,.171)
  h.T('영화관  ↑ 1F',0,.077,.447,.835,.117)
 }
}
brassFrame('A',289,-53,PI/2);brassFrame('B',311,-53,-PI/2);brassFrame('S',300,15.6)
for(const [x,z,t,a] of [[278.5,-45.8,'물비늘  ↓    →  푸른장',0],[321.5,-45.8,'←  푸른장    ↓  오늘찬',0],[278.5,-14,'↑ 푸른장     → 노을 마당',0],[321.5,-14,'해돋이 마당 ←   푸른장 ↑',0],[278.2,16,'↑ 한상마루     → 보드레',0],[321.8,16,'밀결  ←     ↑  CAVELIAN',0]])floorTag(t,x,z,.012,2.36,.32,a,'#533E2D','#ECE6D8')


const sweets=['#E89877','#C97733','#F2D49F','#AE6447','#944F36','#EEF2D8','#9BB868']
const foods=['#B5452F','#D98A3A','#D9B84A','#6E8F3E','#8A9A3A','#7A3A4A','#C9A04A','#4F7A3A']
function pastries(g,L,D,y,warm=0,scale=1){
 const k=max(2,floor(L/.285)),w=L/k
 for(let i=0;i<k;i++){
  const X=(i+.5)*w-L*.5,J=pick(warm?sweets:foods)
  g.B(X,.025,y,w-.032,D-.072,.039,ivory,'box',0,20)
  for(const k of [-1,1]){
   const j=k*D*.201
   if(warm===2)g.B(X,j,y+.042,w*.74,D*.31,.083,J,'box',0,19)
   else g.C(X,j,y+.039,min(.128,w*.39,D*.20),warm?.095:.068,J)
   g.C(X,j,y+.125,.043,.028,pick(sweets))
  }
 }
}
function display(g,L,D,id,theme,extra=''){
 g.B(0,0,.005,L-.05,D-.05,.11,dark)
 g.B(0,0,.119,L,D,.47,id===7?'#2F4A5C':id===9?'#6B7B5A':id===24?'#6E5446':'#A88B6A')
 g.B(0,0,.592,L,D,.034,steel)
 const s=extra.includes('케이크')||[22,23,24].includes(id)
 const h=s?1.45:1.22
 g.B(0,D*.5-.024,.63,L,.012,h-.63,glassTint)
 for(const i of [-1,1]){
  g.B(i*(L/2-.016),0,.638,.012,D-.04,h-.644,glassTint)
  for(const j of [-1,1])g.B(i*(L/2-.012),j*(D/2-.017),.613,.025,.025,h-.597,steel)
 }
 g.B(0,0,h,L,D,.017,glassTint);g.B(0,-D*.47,h-.043,L,.062,.05,steel)
 g.B(0,-D*.47,h-.048,L-.05,.035,.008,ww,'glow')
 if(s){g.B(0,0,1.042,L-.022,D-.032,.016,glassTint);pastries(g,L,D-.06,1.063,1)}
 if(theme==='ice'||id===7){
  g.B(0,0,.649,L-.044,D-.058,.11,'#D6E5E6')
  for(let i=0;i<max(1,floor(L/.21));i++){
   const u=-L*.5+.128+.21*i
   g.B(u,0,.75,.148,D*.58,.076,i%4?'#A7AFB0':'#DD896B','fish',0,21)
   g.B(u,D*.259,.798,.072,.085,.01,'#235065','box',0,12)
   g.C(u+.008,D*.198,.84,.014,.006,dark)
  }
 }else pastries(g,L-.04,D-.04,.68,s?1:theme==='hot'?2:0)
 g.B(0,D*.5-.021,.583,L,.071,.092,id===7?'#2F4A5C':id===9?'#6B7B5A':walnut);g.B(0,D*.5+.015,.654,L,.012,.011,ww,'glow')
 for(let u=-L*.5+.165;u<L*.5-.08;u+=.38)g.B(u,D*.5+.016,.594,.163,.012,.061,ivory,'box',0,19)
}
function desk(g,L,D,pos=true){
 g.B(0,0,.004,L-.066,D-.053,.104,leg)
 g.B(0,0,.112,L-.035,D-.037,.732,oak)
 g.B(0,0,.842,L,D,.061,ivory)
 g.B(0,D*.5-.012,.72,L-.035,.024,.037,bronze)
 for(let i=-L/2+.165;i<L/2-.045;i+=.17)g.B(i,D*.5-.009,.122,.012,.008,.58,walnut,'box',0,20)
 if(!pos)return
 g.B(.12,0,.901,.14,.088,.17,metal)
 g.B(.12,0,1.067,.34,.044,.235,leg)
 g.B(.12,.023,1.086,.306,.01,.195,blue)
 g.I('POS',.12,.03,1.185,.297,.18,'art')
 g.I('POS',.12,-.025,1.185,.299,.18,'art')
 g.B(-.182,.13,.9,.143,.123,.065,leg)
 g.B(-.18,.13,.963,.132,.103,.006,blue)
}
function stock(g,L,D,y,lv,pal=foods){
 const n=max(2,floor(L/.224)),w=(L-.058)/n
 for(let j=0;j<lv;j++){
  let l=y+j*.317
  g.B(0,0,l,L,D,.035,ivory)
  for(let i=0;i<n;i++){
   let x=w*(i+.5-n/2),h=.207+rnd()*.057
   g.B(x,.015,l+.036,w-.015,D*.71,h,pick(pal),'box',0,39)
   g.B(x,D*.361+.015,l+.089,w*.74,.008,.068,ivory,'box',0,14)
  }
  g.B(0,D/2+.002,l-.018,L,.015,.057,oak)
 }
}
function cart(g,L,D,n=14){
 // A tapered stack. The basket of each cart enters the wider mouth of the previous one.
 const finish='#CBD1D0',blue='#235748',step=(L-.91)/(n-1)
 for(const s of [-1,1]){
  const dz=s*(D*.5-.062)
  g.B(0,dz,.143,L,.052,.048,metal)
  g.B(0,dz,.645,L,.038,.042,finish)
  for(const i of [-1,1])g.C(i*(L*.5-.054),dz,.013,.024,.663,steel)
 }
 const pipe=(i,j,y,u,v,b,r,c)=>rod(...g.P(i,j),y,...g.P(u,v),b,r,c)
 for(let j=0;j<n;j++){
  const x=-L/2+.435+step*j
  for(const s of [-1,1]){
   const cm=s*.282,end=s*.217
   pipe(x-.292,cm,.156,x+.285,end,.156,.019,finish)
   pipe(x-.291,cm,.156,x-.327,cm,.921,.019,finish)
   for(const [i,k] of [[-.277,cm],[.291,end]]){
    g.B(x+i,k,.009,.124,.059,.126,leg,'fish',0,31)
    g.B(x+i,k,.107,.072,.047,.055,metal)
   }
   for(let i=0;i<=4;i++)pipe(x-.238,cm,.398+.089*i,x+.37,end,.466+.064*i,i===4?.016:.007,finish)
   for(let i=0;i<=5;i++)pipe(x-.238+.1216*i,cm+(end-cm)*i/5,.398+.0136*i,x-.238+.1216*i,cm+(end-cm)*i/5,.754-.0064*i,.007,metal)
  }
  g.B(x-.327,0,.905,.042,.628,.049,blue,'box',0,66)
  g.B(x-.236,0,.739,.043,.557,.039,blue,'box',0,66)
  g.B(x+.371,0,.715,.024,.444,.023,metal,'box',0,57)
  g.B(x-.188,0,.49,.069,.486,.044,metal)
  if(j===n-1){
   for(let i=-3;i<=3;i++)g.B(x+.367,i*.06,.466,.014,.014,.254,finish)
   for(let i=0;i<4;i++)g.B(x+.367,0,.466+.064*i,.014,.419,.014,finish)
  }
 }
 ;(report.carts??=[]).push([...g.P(0,0),L,n])
}
function truck(g){
 for(const i of [-1,1])for(const j of [-1,1]){
   g.B(.235*i,.344*j,.011,.054,.14,.135,leg,'fish',0,28)
   g.B(.235*i,.344*j,.099,.074,.042,.057,metal)
 }
 g.B(0,0,.15,.627,.973,.078,'#31556A')
 g.B(0,0,.222,.587,.93,.013,'#57859A')
 for(let i=-3;i<=3;i++)g.B(i*.067,0,.235,.019,.752,.006,'#45687A')
 for(let i of [-1,1])g.C(.237*i,-.397,.214,.022,.694,steel)
 g.B(0,-.397,.876,.515,.044,.042,leg);g.B(0,-.397,.536,.517,.036,.041,steel)
}
const eas=report.eas=[]
function sensor(x,z,a,L,count,kind){
 const g=fr(x,z,a)
 for(let i=0;i<=count;i++){
  const dx=L*(i/count-.5)
  g.B(dx,0,.01,.098,.379,.172,blue)
  g.B(dx,0,.181,.025,.288,1.274,glassTint)
  for(const s of [-1,1])g.B(dx,s*.147,.164,.047,.036,1.31,steel)
  g.B(dx,0,1.436,.067,.341,.068,blue)
  for(const s of [-1,1])g.B(dx,s*.168,1.446,.043,.009,.027,'#65DEBC','glow')
 }
 eas.push({x,z,a,kind,width:L,count,spacing:L/count,clear:L/count-.098})
}
for(const x of [280,320])sensor(x,-41.7,PI/2,2.87,3,'입구')
sensor(300,-16.3,0,3.86,4,'출구')
const seatRows=report.seatRows=[]
function seatedAt(rec){
 const [r,t,n,x,z]=rec
 const group=t==='seat'?['tasting']:n.includes('파우더')?['work','basin']:n.includes('직원')?['counter','office']:['table','office']
 let best=Infinity,aim=null
 for(const q of fixtures)if(q[0]===r&&group.includes(q[1])){
  const dx=x-q[3],dz=z-q[4],X=dx-max(-q[5]/2,min(dx,q[5]/2)),Z=dz-max(-q[6]/2,min(dz,q[6]/2)),d=hypot(X,Z)
  if(d<best){best=d;aim=[X,Z,q[1],q[3],q[4]]}
 }
 if(!aim&&n.includes('직원'))return seatedAt([r,t,'파우더',x,z])
 const [X,Z,k,cx,cz]=aim||[0,-1,'unknown',x,z+1]
 return {a:atan2(X,-Z),k,cx,cz,dist:best}
}
const people=[],oppl=[]
function local(r){const [id,t,n,x,z,w,d,yaw]=r;let L=w,D=d,a=yaw
 if(abs(a)<.001&&d>w+.01){L=d;D=w;a=PI/2}
 const [left,top,right,bottom]=range(rooms[id]?id:'C')
 let normal=(right+left)*.5-x,vert=(top+bottom)*.5-z
 if([-1,7,9,12,21,22,23,24].includes(code(id))&&t==='counter'){normal=300-x;vert=0}
 if(abs(a)<.001&&abs(w-d)<.01&&code(id)===12)a=PI/2
 if(-sin(a)*normal+cos(a)*vert<0)a+=PI
 if((id==='B1-25'||id==='B1-26')&&z< -6&&['range','kfridge','showcase','counter','hot'].includes(t))a=z<-8.3?PI:0
 if(['B1-07','B1-09'].includes(id)&&t==='counter'&&z> -34&&w>d)a=PI
 if(t==='counter'&&(code(id)>=14&&code(id)<=18||id==='B1-22'))a=-PI/2
 if(t==='counter'&&(code(id)===19||code(id)===20))a=PI
 if(n.includes('양면')&&['wine','basin','ice','range','locker','rack'].includes(t)){
  const p=fixtures.find(q=>q[0]===id&&q[1]===t&&q[2]===n&&abs(abs(q[3]-x)-abs(D*sin(a)))<.01&&abs(abs(q[4]-z)-abs(D*cos(a)))<.01)
  if(p&&-sin(a)*(p[3]-x)+cos(a)*(p[4]-z)>0)a+=PI
 }
 return {g:fr(x,z,a),L,D,a}
}
const staffPts=[],kinds={}
// @include rooms1911
// @include food1911
let priorSeed1913
for(const rec of fixtures){
 if(rec[13]==='yard1913' && priorSeed1913===undefined){priorSeed1913=seed;seed=19130014}
 const [r,t,n,x,z,w,d]=rec,id=code(r)
 kinds[t]=(kinds[t]||0)+1
 if(!report.zones[r])report.zones[r]={};let rr=report.zones[r]
 rr[t]=(rr[t]||0)+1
 if(t==='food1911'||rooms1911fixture(rec))continue
 const {g,L,D,a}=local(rec)
 if(['person','walker','staff'].includes(t)){people.push(rec);continue}
 if(['poster','menu','turn','staffzone','pos','hood','grab'].includes(t))continue
 if(!['park','queue','partition'].includes(t))shade(x,z,L,D,t==='chair'?.14:.26,a)
 switch(t){
 case 'queue':
  if(n.includes('줄')||n.includes('서는'))for(let i=-L/2+.3;i<L/2;i+=.9)g.B(i,0,.012,.037,min(D,.438),.004,'#A58C60','box',0,56)
  break
 case 'table':table(x,z,w,d);break
 case 'handtruck':truck(fr(x,z,0));break
 case 'chair':case 'seat':{
  const target=seatedAt(rec);seatRows.push({r,x,z,...target})
  chair(x,z,target.a,pick(['#5B4636','#6E5440','#8A6B50']));break}
 case 'counter':
  if(id===12){
   let i=rr.counter
   sensor(x+1.464,-18.37,0,.998,1,'계산대 '+i)
   B(x,z,.009,w,d,.875,tile);B(x,z,.88,w-.065,d-.061,.042,dark)
   B(x,z-.312,.924,w-.118,.968,.011,'#454544')
   B(x,z+.578,.921,.341,.172,.144,leg)
   B(x,z+.611,1.047,.34,.032,.235,dark)
   image('POS',x,1?z+.629:z,1.169,.309,.199,0)
   B(x,z+.84,.929,.04,.04,1.195,metal)
   B(x,z+.84,2.12,.302,.108,.235,dark)
   for(const k of [-1,1])text(String(i).padStart(2,'0'),x,z+.84+k*.056,2.235,.271,.214,k===-1?PI:0,ivory,'#31483C','suspend')
   spot(x,z,1.47,1.81)
  }else if(id===35){
   desk(g,L,D,false)
   for(let u=-L/2+.23;u<L/2-.18;u+=.466){
    g.B(u,0,.91,.41,D*.72,.071,metal);g.B(u,0,.98,.363,D*.59,.006,pick(foods))
    g.B(u+.222,-D*.37,.908,.022,.015,.427,steel)}
   g.B(0,0,1.34,L,D*.8,.017,glassTint)
  }else desk(g,L,D,!/커피 바 카운터|계량/.test(n))
  break
 case 'gondola': case 'produce': case 'chest':
  if(id===12){
   if(!fixtures.some(v=>v[1]===t&&abs(v[4]-z)<.002&&abs(v[3]-x-.9)<.002))break
   old(t,x+.45,z,1.198,1.798,PI/2,t==='produce'?'FRUIT':t==='chest'?'COLD':'GOODS',r)
   if(t==='produce')plane(rect(x-.45,z-.6,x+1.35,z+.6),.004,'#DCD3C0')
  }else old('chest',x,z,L,D,a,id===7?'FISH':'DELI',r)
  break
 case 'fridge': case 'freezer':
  if(t==='fridge'&&id===9&&x<329&&z>-41&&d<=1.04)old('chest',x,z,L,D,a,'DELI',r)
  else old(t==='fridge'?'cooler':t,x,z,L,D,a,id===12&&x<290?'FRUIT':'COLD',r)
  break
 case 'ice':case 'hot':case 'showcase':display(g,L,D,id,t,n);break
 case 'tank':
  g.B(0,0,.01,L,D,.454,'#2F4A5C')
  g.B(0,0,.46,L,D,.61,glassTint,'glass')
  g.B(0,0,1.07,L,.06,.012,'#AACCCA','glow')
  for(let j=0;j<7;j++)g.B(rnd()*(L-.22)-L*.5+.11,rnd()*.26-.13,.52+rnd()*.39,.255,.086,.116,'#659795','fish')
  break
 case 'shelf':
  if(n==='미화 용품장'){g.B(0,0,.021,L,D,1.81,tile);g.B(0,D*.501,.04,.011,.016,1.78,grey);g.B(.06,D*.518,.79,.021,.021,.245,dark)}
  else if(id===22)old('shelf',x,z,L,D,a,'BREAD',r)
  else if(id===21)old('wine',x,z,L,D,a,'WINE',r)
  else old('shelf',x,z,L,D,a,id===13?'JAR':id===23||id===24?'CAKE':'GOODS',r)
  break
 case 'winewindow':{
  // Low, two-sided bottle display. The glass is no longer backed by opaque full-height shelving.
  g.B(0,0,.018,L-.026,D-.04,.081,walnut)
  g.B(0,0,.099,L-.015,D-.026,.166,oak)
  g.B(0,0,.265,L-.01,D-.014,.022,bronze)
  g.B(0,0,.287,L-.024,D-.023,.036,ivory)
  for(let j=-1;j<=1;j++){
   const c=['#2E4438','#552B35','#294336'][(j+1+round(x*7+z*11))%3]
   for(const s of [-1,1]){
    g.C(j*.205,s*.102,.323,.049,.225,c)
    g.C(j*.205,s*.102,.548,.034,.04,c)
    g.C(j*.205,s*.102,.588,.017,.081,j===0?bronze:walnut)
    g.B(j*.205,s*.151,.377,.08,.007,.112,j===0?'#DBC2A6':ivory)
    g.B(j*.205,s*.156,.418,.055,.005,.013,c)
   }
  }
  break}
 case 'cellar':case 'wine':old(t==='wine'&&D>.85?'wine_island':'wine',x,z,L,D,a,'WINE',r);break
 case 'impulse':old('impulse',x,z,L,D,a,'GOODS',r);break
 case 'tasting':
  if(id===21){desk(g,L,D,false)
   for(let i of [-.34,0,.34]){
    const px=x-.13,pz=z+L*i
    cyl(px,pz,2.051,.155,.143,'#B8964E','pend')
    cyl(px,pz,2.031,.134,.02,'#FFD9A8','pendGlow')
    cyl(px,pz,2.194,.011,1.406,leg,'pend')
    ;(report.tastingLamps??=[]).push([px,pz])
   }
   for(let j=0;j<6;j++){let u=-L*.5+.3+j*.12;g.C(u,0,.902,.046,.21,'#573D44');g.C(u,0,1.112,.018,.08,'#30422F')}}
  else old('tasting',x,z,L,D,a,'GOODS',r)
  break
 case 'cartbay':{
  if(id===11){
   for(let j=0;j<6;j++){
    const dx=(j-2.5)*.60
    for(let f of [-1,1]){
     g.B(dx+f*.213,.003,.105,.027,.734,.038,leg)
     g.B(dx+f*.211,-.295,.073,.025,.029,.841,metal)
     for(let u of [-1,1])g.B(dx+f*.214,u*.279,.009,.07,.164,.16,dark,'fish',0,21)
    }
    g.B(dx,-.286,.891,.45,.054,.038,leg)
    g.B(dx,-.045,.321,.398,.51,.099,'#94705F')
    g.B(dx,-.233,.392,.391,.087,.342,'#816556')
    g.B(dx,-.16,.621,.509,.367,.245,'#A28467','fish',0,41)
   }
  }else cart(fr(x,z,w<d?PI/2:(x<300?PI:0)),L,D,L>=4?14:9)
  break}
 case 'basket':{
  g.B(0,0,.01,.54,.417,.085,grey)
  for(let j=0;j<12;j++){
   let y=.104+j*.053
   g.B(0,0,y,.494,.358,.048,'#2F5749')
   g.B(0,0,y+.044,.521,.379,.013,'#73927E')
  }
  for(const s of [-1,1]){
   g.B(0,s*.176,.737,.5,.019,.121,'#386451')
   g.B(s*.242,0,.737,.019,.35,.121,'#386451')
   g.B(0,s*.166,.859,.505,.026,.023,dark)
  }
  break}

 case 'bread':old('table_bread',x,z,L,D,a,'BREAD',r);break
 case 'island':
  if(id===21)old('wine_island',x,z,L,D,a,'WINE',r)
  else if(id===7||id===9)old('chest',x,z,L,D,a,id===7?'FISH':'DELI',r)
  else {
   g.B(0,0,0,L-.019,D-.015,.12,walnut)
   for(const s of [-1,1]){const [U,V]=g.P(0,s*D*.242);stock(fr(U,V,a+(s<0?PI:0)),L-.021,D*.471,.12,3,id>20?sweets:foods)}
  }
  break


 case 'prep':case 'work':case 'sink':case 'wrap':case 'fryer':case 'range':{
  g.B(0,0,.073,L-.012,D-.018,.777,steel)
  g.B(0,0,.85,L-.004,D-.004,.049,metal)
  for(let i=0,m=ceil(L/.74);i<m;i++)g.B((i+.5)*L/m-L/2,D*.5-.009,.743,L/m*.38,.014,.015,leg)
  if(t==='range'&&/(솥|삶는)/.test(n)){
   const size=min(.25,D*.369,L*.391)
   g.C(0,0,.895,size,.23,leg);g.C(0,0,1.125,size*.893,.028,grey);g.C(0,0,1.153,.046,.059,leg)
   for(let dir of [-1,1])g.B(size*dir,0,1.015,.089,.074,.034,leg)
  }else if(t==='range'||t==='fryer'){let m=max(1,floor(L/.32));for(let j=0;j<m;j++){let i=(j+.5)*L/m-L/2;g.C(i,0,.9,min(D*.399,.135),.024,dark);g.C(i,0,.919,min(D*.385,.111),.044,steel);g.C(i,0,.964,min(D*.352,.101),.002,pick(foods))}}
  if(t==='sink'){g.B(0,0,.901,L*.666,D*.72,.007,grey);g.C(0,-D*.42,.905,.019,.234,grey);g.B(0,-D*.292,1.135,.038,D*.27,.036,grey)}
  if(t==='prep'||t==='work')g.B(-.08*L,0,.9,min(.493,L*.6),min(.318,D*.8),.018,oak)
  if(t==='wrap')for(let s of [-1,0,1])g.B(L*.234*s,0,.898,L*.224,D*.772,.119-.037*s,warmPaper(s))
  break}
 case 'kfridge':case 'machine':case 'kiosk':case 'locker':{
  const lock=t==='locker',v=t==='machine',ki=t==='kiosk',height=lock?1.91:ki?1.56:1.94
  g.B(0,0,0,L-.009,D-.009,height,ki?dark:v?'#373939':lock?grey:metal)
  if(lock){let ncols=max(1,round(L/.374)),rows=id===10?4:3
   for(let s of [1])for(let i=0;i<ncols;i++)for(let j=0;j<rows;j++){
    let dx=(i+.5)*L/ncols-L/2,y=.074+j*1.806/rows
    g.B(dx,s*D*.5,y,L/ncols-.019,.018,1.806/rows-.012,id===10?oak:tile,'box',0,66)
    g.B(dx+L/ncols*.33,s*(D*.5+.018),y+.793/rows,.037,.018,.096,dark,'box',0,26)}}
  else if(ki||v){
   g.B(0,D*.5,.68,L*.88,.02,height-.78,dark)
   if(ki)g.I('KIOSK',0,D*.5+.011,1.059,L*.79,.69)
   else stock(g,L*.8,.08,.55,4,['#D8A642','#B43721','#339555'])
   g.B(L*.25,D*.51,.47,L*.22,.034,.053,steel)
  }else {
   g.B(0,D*.5,.188,.013,.018,height-.28,grey)
   for(let s of [-1,1])g.B(s*.045,D*.5+.017,.892,.023,.042,.321,dark)}
  break}
 case 'rack':{
  const p=n.includes('서류')?['#7B847A','#564944','#CAD0C2']:n.includes('소방')?['#955143','#E8AB57','#BB7442']:['#BD9D71','#AF8365','#B79A7D','#AF8B65']
  for(let s of [-1,1])g.B(s*(L*.5-.026),0,.04,.029,D-.02,1.884,grey,'box',0,72)
  for(let i=0;i<4;i++){
   let y=.09+.458*i, m=L>.87?3:2
   g.B(0,0,y,L-.007,D-.013,.039,steel,'box',0,81)
   for(let j=0;j<m;j++){
    let u=(j+.5)*(L-.077)/m-L*.5+.038,h=.17+rnd()*.18
    g.B(u,0,y+.039,(L-.077)/m-.017,D*.8,h,pick(p),'box',0,60)
    g.B(u,D*.404,y+.074,.096,.01,.053,tile,'box',0,19)}}
  g.B(0,0,1.918,L-.004,D-.01,.028,metal)
  break}
 case 'pallet':
  g.B(0,0,.004,L-.02,D-.02,.13,walnut)
  for(let i=0;i<3;i++)for(let s of [-1,1])for(let h of [-1,1])g.B(s*.244*L,h*.244*D,.134+i*.307,L*.456,D*.474,.296,pick(['#B79164','#C8A679','#A88767']),'box',0,57)
  break
 case 'office':{
  g.B(0,0,.729,L-.004,D-.004,.04,oak)
  for(let s of [-1,1])g.B(s*L*.426,0,.005,.036,D*.915,.73,metal)
  let num=n.includes('CCTV')?4:1
  for(let i=0;i<num;i++){let u=(i+.5)*L/num-L*.5
   g.B(u,-.142,.766,.055,.045,.215,leg);g.B(u,-.142,.927,.522,.04,.293,dark)
   g.B(u,-.12,.942,.503,.007,.254,'#758890','glow')
   g.B(u,.11,.77,.378,.133,.026,leg)}
  break}
 case 'kitchen':case 'station':{
  desk(g,L,D,false)
  for(let i=0;i<3;i++){g.C((i-1)*L*.28,0,.912,min(.148,D*.29),.21,steel);g.C((i-1)*L*.28,0,1.122,min(.133,D*.264),.021,white)}
  g.T(n.split(' ')[0],0,D*.504,.54,L*.744,.177,dark,ivory)
  break}
 case 'wcstall':case 'room':case 'shower':{
  let a1=0
  if(t==='room')a1=PI/2
  else if(id===3||id===4)a1=((n.startsWith('여'))===(id===3))?PI/2:-PI/2
  else if(d<w)a1=PI/2
  const ee=fr(x,z,a1),l=a1?w===d?d:d:w,k=a1?w:d,hh=t==='room'?2.46:1.916
  for(let s of [-1,1])ee.B(s*(l*.5-.012),0,.069,.024,k-.004,hh,t==='room'?oak:tile)
  ee.B(0,-k*.5+.011,.071,l-.038,.022,hh,ivory)
  const op=t==='room'?.908:min(.793,l-.098)
  for(let s of [-1,1])ee.B(s*(l+op)*.25,k*.5-.022,.062,(l-op)*.5-.015,.032,hh,'#BBAA97')
  ee.B(0,k*.5-.014,.119,op-.015,.027,hh-.052,t==='room'?'#D1B59E':'#C7BBAD')
  ee.B(op*.38,k*.5+.002,.91,.043,.031,.138,leg)
  if(t==='shower'){ee.B(0,-k*.5+.051,.918,.033,.035,1.098,grey);ee.C(0,-k*.387,2,.062,.044,steel)}
  if(t==='room'){
   ee.B(0,0,.005,l-.087,k-.093,.002,'#D8CBB6')
   ee.B(-.422,-k*.213,.075,.688,.62,.387,'#E0C6AB');ee.B(-.422,-k*.374,.458,.678,.092,.599,'#E0C6AB')
   ee.B(.642,-k*.3,.752,.578,.51,.103,tile);ee.C(.642,-k*.3,.852,.197,.056,white)
  }
  if(t==='wcstall'&&id!==3&&id!==4&&!fixtures.some(e=>e[1]==='toilet'&&abs(e[3]-x)<w*.51&&abs(e[4]-z)<d*.51)){
   ee.B(0,-k*.29,0,.31,.209,.794,ivory);ee.B(0,-k*.12,.107,.37,.527,.337,white,'fish')}
  break}
 case 'toilet':case 'urinal':{
  let L1=min(w,d),D1=max(w,d),alpha=w>d?PI/2:0
  if(id===4||id===3)alpha*=((x>272.1&&x<300)||(x>327.9))?1:-1
  else if(id===27||id===28)alpha*=x<300?-1:1
  let f=fr(x,z,alpha),ur=t==='urinal',sz=n.includes('유아')?.7:1
  f.B(0,-D1*.357,.011,.866*L1,.23*D1,sz*(ur?1.04:.8),ivory)
  f.B(0,0,ur?.36:.009,.61*L1,.542*D1,.258*sz,ivory)
  f.B(0,D1*.084,ur?.41:.198*sz,.963*L1,.935*D1,.319*sz,white,'fish')
  f.B(0,D1*.105,ur?.577:.355*sz,.632*L1,.576*D1,.036,'#ADAFAF','fish')
  break}
 case 'basin':{
  g.B(0,0,.672,L-.006,D-.006,.143,tile)
  let mirrorH=.922
  g.B(0,-D*.48,.897,L-.041,.034,mirrorH,'#9BAAAC')
  g.B(0,-D*.45,1.839,L-.026,.029,.036,ww,'glow')
  let qty=n.includes('파우더')?0:n.includes('3)')?3:max(1,round(L/.823))
  for(let i=0;i<qty;i++){let dx=(i+.5)*L/qty-L*.5
   g.B(dx,0,.797,min(.457,L*.875),D*.738,.138,white,'fish')
   g.B(dx,0,.862,min(.355,L*.688),D*.576,.013,'#D2D3D2','fish')
   g.B(dx,-D*.397,.813,.031,.034,.204,grey);g.B(dx,-D*.284,.999,.031,D*.267,.024,grey)}
  break}
 case 'partition':
  if(r==='B1-12'){g.B(0,0,.895,L,D,.075,metal);g.B(0,0,.055,L,.022,.831,glassTint);for(let u=-L/2;u<=L/2;u+=1.49)g.B(u,0,.003,.04,D,.897,grey)}
  else if(id===25||id===26)B(x,z,.009,w,d,n.includes('뒷벽')?1.793:1.157,oak)
  else B(x,z,.007,w,d,2.371,'#D2C7BB',0,'wall',wallcode(x,z,cos(a),sin(a)))
  break
 case 'bench':
  g.B(0,0,.41,L,D,.069,oak)
  for(let s of [-1,1])g.B(s*L*.428,0,.01,.045,D*.782,.403,dark)
  break
 case 'park':if(n.includes('카트'))cart(g,L,D,2);break
 case 'bin':
  g.B(0,0,.01,L-.034,D-.031,.836,'#596458')
  g.B(0,0,.848,L,D,.046,grey)
  g.B(0,0,.894,L*.674,D*.531,.018,dark)
  break
 default:report.fail.push('missing '+t+' '+r)
 }
}
function warmPaper(i){return ['#C4AB92','#EFC0AE','#EDE1D3'][i+1]}
for(let [r,t,n,x,z,w,d] of fixtures){
 if(t==='grab') B(x,z,.68,w,d,.051,steel)
 if(t==='hood'){B(x,z,1.947,w,d,.157,metal);B(x,z,2.104,w*.81,d*.7,1.498,grey)}
}


const brandReg={},points=[
 [5,'한결 발효식품',293.15,-47.6,0],[13,'다온 차·건강식품',306.85,-47.6,0],
 [7,'물비늘 수산',277,-37.5,-PI/2],[9,'오늘찬 델리',323,-37.5,PI/2],
 [12,'푸른장 신선마켓',280,-41.7,PI/2], [12,'푸른장 신선마켓',320,-41.7,-PI/2],
 [14,'무쇠솥 곰탕',276.5,-4,-PI/2],[15,'면가락 칼국수',276.5,0,-PI/2],
 [16,'도롱 분식',276.5,4,-PI/2],[17,'유즈나미 라멘',276.5,8,-PI/2],[18,'붉은등 반점',276.5,12.1,-PI/2],
 [19,'사테라 쌀국수',277.75,18.2,PI],[20,'BUN & BRICK',281.75,18.2,PI],
 [21,'CAVELIAN',323.5,-.676,PI/2],[21,'CAVELIAN',323.5,11.424,PI/2],
 [22,'밀결 베이커리',319.53,18.2,PI],[23,'보드레 과자점',297.53,18.2,PI],[24,'CRÉMOLLE',302.47,18.2,PI]]
const noArt=s=>s.startsWith('다온')||s.startsWith('한결')
function artwork(s){return s.replace(/ & /g,'__').replace(/ /g,'_')}
function suspended(k,x,z,y,w,h,a,c=dark){
 const g=fr(x,z,a)
 g.B(0,0,y-.5*h,w+.034,.075,h+.032,c,'suspend')
 for(let s of [-1,1])g.B(s*.352*w,0,y+h*.5,.018,.015,3.6-y-h*.5,metal,'suspend')
 g.I(k,0,.039,y,w,h,'suspend')
}
for(const [id,s,x,z,a] of points){
 const key='B1-'+String(id).padStart(2,'0'),n=artwork(s),g=fr(x,z,a),lux=id===21||id===24
 brandReg[key]=n
 if(id!==12)sign(s,...g.P(0,.092),2.586,lux?1.65:1.2,lux?.30:.25,a,lux?'#3E302D':'#8A6B50',lux?'#F9DFAF':ivory)
 g.B(0,.198,.007,2.128,.304,.004,'#D9C8AF')
 if(id===21){
  const color=id===7?'#2F4A5C':id===9?'#6B7B5A':'#4A2A30'
  const y=id===21?2.85:2.949
  g.B(0,-.151,y,2.824,.065,.073,color,'suspend')
 }
 if(!noArt(s))g.I(n+'_로고',0,.199,.012,1.159,.296,'floor')
 else floorTag(s,...g.P(0,.199),.012,1.45,.292,a,walnut,'#DDCEBA')
 if(id!==12&&!noArt(s)){
  suspended(n+'_로고',...g.P(lux?-1.04:-.84,.064),2.594,.301,.291,a,bronze)
  if(id>=14&&id<=20||id===7||id===9||id===24)suspended(n+'_음식사진',...g.P(lux?1.045:.837,.077),2.591,.323,.285,a)
 }
 if(id===14)sign(s,273.47,-6.064,2.575,1.2,.25,PI,'#8A6B50')
 spot(x,z,2.544,1.573,lit,.41,a)
}
sign('물품 보관함',272,-20.3,2.575,1.2,.25,-PI/2,oak)
sign('유아 휴게실',328,-20.3,2.575,1.2,.25,PI/2,oak)
for(const [n,x,z,a] of [['노을 마당',290,2.12,0],['해돋이 마당',310,2.12,0],['한상마루 푸드홀',276.84,4,-PI/2]])sign(n,x,z,n.startsWith('한상')?3.37:3.188,2.58,.42,a)
for(const [n,x,z,a] of [['푸른장 신선마켓 입구',280,-41.7,PI/2],['푸른장 신선마켓 입구',320,-41.7,-PI/2],['출구',300,-16.3,PI],['신선',289.44,-33.16,0],['가공',310.56,-33.16,0]])sign(n,x,z,2.654,2.219,.42,a)
for(const [x,n]of [[285.1,'채소'],[293.3,'과일'],[306.7,'정육'],[314.9,'수산']])sign('푸른장    '+n,x,-42.333,2.721,1.721,.431,0,'#35463A')
// Posters and illuminated menus share the front's axes. The lower edge includes the metal reveal.
for(const [id,x,z,a] of [[23,297.53,18.07,PI],[22,319.53,18.07,PI],[9,322.85,-37.5,PI/2],[7,277.15,-37.5,-PI/2]]){
 if(id===7)suspended('MARINE',x,z,3.136,5.63,.689,a)
 else {const k=brandReg['B1-'+String(id).padStart(2,'0')];suspended(k+'_음식사진',x,z,3.146,1.944,.686,a)}
}
for(let i=0;i<3;i++)suspended('CREME'+(i+1),301.008+i*1.462,18.061,3.142,1.411,.671,PI)
report.brand=points
report.popup=[]
for(const [r,t,n,x,z,w,d] of fixtures){
 if(t==='menu'&&n.includes('팝업')||t==='menu'&&n.includes('먹거리_그림')){
  const a=z<-8?PI:0
  const [,p,b]=n.match(/\/P(\d\d)_(.+?)_간판/)
  const g=fr(x,z,a),hold=b==='계절팝업'
  report.popup.push([p,b,x,z])
  for(const s of [-1,1])g.B(s*1.30,0,2.958,.021,.056,.642,metal,'suspend')
  g.B(0,0,2.977,2.745,.093,.493,dark,'suspend')
  g.B(0,-.052,2.992,2.732,.011,.027,bronze,'suspend')
  g.B(0,-.004,2.411,1.643,.07,.566,'#4A3933','suspend')
  g.I(b+'_간판',0,.048,3.224,2.698,.441,'suspend')
  g.I(b+'_메뉴',0,.041,2.695,1.591,.515,'suspend')
  spot(x,z,1.97,1.48,'#FFDCAD',.48)
 }else if(t==='menu'&&code(r)>=14&&code(r)<=20){
  let k=code(r)-13,a=k<6?-PI/2:PI,g=fr(x,z,a)
  suspended('MENU'+k,...g.P(0,.505),2.948,min(k<6?d:w,2.235),.357,a)
 }else if(t==='poster'){
  let nm=brandReg[r],a=fixtures.find(q=>q[0]===r&&q[1]==='poster')[7],g=fr(x,z,a)
  if(r==='B1-10')nm='푸른장_신선마켓'
  if(!nm)continue
  if(noArt(nm.split('_')[0])){
   g.B(0,0,2.803,1.615,.081,.619,bronze,'suspend')
   g.T(nm.split('_').join(' '),0,.042,3.115,1.548,.569,walnut,ivory,'suspend')
   for(let s of [-1,1])g.B(.499*s,0,3.422,.029,.021,.178,leg,'suspend')
  }else suspended(nm+'_음식사진',x,z,r==='B1-21'?2.892:3.225,1.09,r==='B1-21'?.815:.543,a,bronze)
 }
}
{
 const F=exterior,G=Parking,paint='#6792A6'/* 지하 2~5층 보행로와 같은 청회색으로 보이게(눈검사 18번) */,arrows=[]
 const {parking,crossings}=F.walk1911
 plane(parking,.009,paint,'prop')
 for(const [x,z,Z,w,label,axis]of crossings){
  const n=round((Z-z)/.61),a=(Z-z)/n
  for(let i=0;i<n;i++){
   const c=z+a*(i+.5)
   plane(axis==='z'?rect(x-w/2,c-a*.29,x+w/2,c+a*.29):rect(c-a*.29,x-w/2,c+a*.29,x+w/2),.011,'#F2F4F7','prop')
  }
 }
 const Hw={...H,F,LABELS:[],mark(){},stamp(){},DOORS:F.doors,
  obox(x,z,u,v,w,d,y,h,c,opt={}){
   if(y>4&&c==='#8E8A83'){B(x,z,3.467,w,d,.105,c,atan2(v,u),'ceiling');return}
   if(c==='#EDE8DF'&&w===.6&&d===.6){
    const q=wallcode(x,z,u,v)
    if(x>=342.6&&x<=350.6&&z>=38&&z<46.1)return
    columns.push([x,z,w,d]);B(x,z,0,w,d,3.6,c,0,'wall',q);B(x,z,0,w+.01,d+.01,.12,dark);return
   }
   H.obox(x,z,u,v,w,d,y,h,c,opt)
  },
  paintQ(x,z,u,v,w,d,y,c){
   const pts=fr(x,z,atan2(v,u))
   surface('prop',[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([i,j])=>{const [X,Z]=pts.P(i*w,j*d);return [X,y,Z]}),c)
  },
  face(k,p,n,c){
   if(c==='#FFF8EE'&&p[0][1]>4){if(n[1]<0){
     const [[x,,z],,[u,,v]]=p
     B((x+u)/2,(z+v)/2,3.456,abs(x-u),abs(z-v),.018,c,0,'ceilGlow')
    }return}
   if(c==='#FFFFFF'&&p.length===3)arrows.push(p)
   H.face(k,p,n,c)
  },
  arrow(x,z,dx,dz,y,s){
   if(dz<0)x=256.23
   const g=fr(x,z,atan2(dz,dx))
   const shape=pts=>{const P=pts.map(([i,j])=>{let [X,Z]=g.P(i,j);return [X,y,Z]})
    surface('prop',P,'#FFFFFF');if(P.length===3)arrows.push(P)}
   shape([[-1.2,-.075],[.6,-.075],[.6,.075],[-1.2,.075]])
   shape([[1.2,0],[.6,.30],[.6,-.30]])
  },
  rampSign(x,z,dx,dz){sign('직원 전용  ·  출구  ↑',x,z,2.732,1.93,.302,PI/2)}
 }
 G.staffPark(Hw);G.rampsHere(Hw)
 for(const L of Hw.LABELS)if(L.kind==='paint'){
  const s=L.t==='@wheel'?'♿':L.t==='@ev'?'EV':L.t
  floorTag(s,L.x,L.z,L.y+.003,L.w||min(1.8,L.h*.79*s.length),L.h,-(L.rot||0),L.fg||white,L.t==='@wheel'?'#3A5F8F':L.t==='@ev'?'#5E8F76':'#717574')
 }
 report.parking={model:'B1/dept_b1back.js',columns,stalls,arrows,crossings,walkingArea:F.walk1911.area,sticker:Hw.LABELS.length}
}

let focus=0
for(const [x,z]of [[277.32,-40.61],[322.68,-40.61],[277.32,-34.39],[322.68,-34.39]]){
 B(x,z,2.718,.109,1.8,.041,bronze,0,'pend')
 B(x,z,2.711,.102,1.785,.009,'#FFDFB4',0,'pendGlow')
 for(let s of [-1,1])cyl(x,z+s*.676,2.75,.006,.85,leg,'pend')
}
for(const [k,x,z,curve] of light){
 if(k==='pend'){
  spot(x,z,2.32,1.68,'#FFD9A8',.42)
  cyl(x,z,2.205,.197,.067,bronze,'pend');cyl(x,z,2.187,.177,.022,'#FFDBAC','pendGlow')
  cyl(x,z,2.272,.104,.069,walnut,'pend');cyl(x,z,2.336,.008,1.264,dark,'pend')
  continue
 }
 let L=k==='tube'?1.2:k==='lin_h'?2.8:k==='lin_v'?.094:k==='panel'?.60:.14
 let D=k==='lin_v'?2.8:k==='tube'?.098:k==='lin_h'?.094:k==='panel'?.6:.14
 if(curve.length){for(let i=1;i<curve.length;i++){
  let p=curve[i-1],q=curve[i]
  line(...p,...q,3.534,k==='line'?.08:.065,.041,k==='line'?ivory:ww,'ceilGlow',0,96)
  if(k==='line')spot((p[0]+q[0])*.5,(p[1]+q[1])*.5,1.51,abs(q[1]-p[1]),'#FFFEF8',.32)
 }}else{
  B(x,z,3.533,L,D,.042,['tube','panel'].includes(k)?'#E2E8F1':ww,0,'ceilGlow')
  spot(x,z,L+1.45,D+1.58,['tube','panel'].includes(k)?'#ECF0F6':'#FFE2B6',.192)
 }
}
for(let [key,list]of Object.entries({SPR:fire.SPR,DET:fire.DET,EMG:fire.EMG})){
 for(const [x,z]of list){
  if(key==='SPR'){cyl(x,z,3.561,.03,.036,ivory,'ceilTube',23);cyl(x,z,3.541,.012,.025,'#C39370','ceilTube',15)}
  if(key==='DET'){cyl(x,z,3.559,.061,.041,ivory,'ceilTube',23);cyl(x,z,3.543,.038,.021,grey,'ceilTube',18)}
  if(key==='EMG'){B(x,z,3.52,.3,.101,.079,white,0,'ceiling');B(x,z,3.518,.274,.077,.005,lit,0,'ceilGlow')}
 }
}
// EV-C starts here. Both pit and soffit follow the measured lift bay.
plane(rect(242.5,-91.9,374.8,71),3.601,'#F2F1EE','soffit',[...escCuts,[288.6,7.67,302.2,10.53],[283,6.3,285.6,8.9],[314.4,6.3,317,8.9]])
for(const tri of faces.soffit)tri[3]=[0,-1,0]
// B1 uses the actual door pairs, including both perimeter staircases.
for(const [r,t,x,z,u,v,w,k] of doors){
 if(k!=='fire'||![r,t].some(id=>/\.(계단|부속실)$/.test(id)))continue
 let a=atan2(v,u),g=fr(x,z,a)
 for(let s of [-1,1]){
  g.B(0,s*.132,2.219,.431,.037,.174,white,'suspend')
  text('↗   비상구',...g.P(0,s*.153),2.307,.399,.147,a+(s<0?PI:0),white,'#158858','suspend')
 }
}
// The market openings lead to the shopping aisle.
function vent(x,z){B(x,z,3.557,1,.5,.041,dark,0,'ceiling')
 for(let i=0;i<7;i++)B(x,z+(i-3)*.068,3.546,.986,.046,.016,metal,0,'ceiling')}
for(const [i,[x,z]]of fire.RING_MID.entries()){
 if(i&&i%2){let [u,v]=fire.RING_MID[i-1];if(hypot(x-u,z-v)<5)line(u,v,x,z,.009,.063,.005,'#D6B646','box',0,160)}
 if(!(i%10)){vent(x,z);floorTag('↗',x,z,.015,.302,.124,0,white,'#158858')}
}
for(let q of [[278,-43],[278,-22],[278,1],[281,16],[300,16],[319,16],[322,1],[322,-22],[322,-43],[299,-33],[300,-13],[288,2],[312,2]])vent(...q)
for(let q of doors)if(q[0].endsWith('부속실')&&q[1]==='C'){
 const [r,t,x,z,u,v,w]=q,a=atan2(v,u),g=fr(x,z,a)
 const [U,V]=g.P(0,-1.232)
 vent(U,V)
 let side=(r==='A.부속실'||r==='E2.부속실')?-1:1
 g.B(side*(w*.5+.632),.091,1.363,.63,.041,.474,grey,'suspend')
 g.I('MAP',side*(w*.5+.632),.113,1.621,.60,.405,'suspend')
 g.T('피난 안내도',side*(w*.5+.632),.113,1.415,.597,.059,white,'#245952','suspend')
}
let {mounts:firePts,...coverage}=get('mounts.json')
for(const [k,X,Z,a,W,x,z]of firePts){
 const hydr=k==='HYD',g=fr(X,Z,a)
 let F=wallcode(X,Z,cos(a),sin(a))
 g.B(0,.055,.017,W,.138,hydr?1.78:.92,'#B33A32','wall',F)
 g.B(0,.13,.038,W-.042,.012,hydr?1.727:.87,hydr?tile:dark,'wall',F)
 g.T(hydr?'소  화  전':'소화기',0,.141,hydr?1.031:.788,W*.69,.128,hydr?'#A0372F':white,hydr?tile:'#B33A32','front',hydr?F:0)
 let xoff=hydr?-.18:0
 g.C(xoff,.139,.041,.075,.48,'#BD2D22')
 g.C(xoff,.102,.521,.043,.077,'#C39843')
 g.B(xoff+.02,.160,.61,.175,.041,.031,leg)
 g.B(xoff+.089,.157,.389,.016,.022,.194,dark)
 if(hydr){
  g.B(.156,.148,1.44,.156,.034,.154,grey,'wall',att(F))
  g.B(.156,.179,1.464,.114,.057,.119,'#CE4337','fish',att(F))
  g.B(.3,.144,.754,.017,.044,.174,grey)
  g.B(0,.144,1.613,.055,.012,.055,'#D93D28','glow',att(F))}
}
for(let x of [274,326]){
 let U=x<300?280:320
 for(const [i,j,k,l] of [[U,-29,x,-29],[x,-29,x,-12],[U,-12,x,-12]]){
  line(i,j,k,l,3.267,.237,.328,grey,'ceiling');line(i,j,k,l,.008,.099,.004,'#DDB44A')
 }
}
report.fire={sprinklers:fire.SPR.length,detectors:fire.DET.length,emergency:fire.EMG.length,exit:fire.EXIT.length,units:firePts.length,hydrants:firePts.filter(s=>s[0]==='HYD').length,cabinets:firePts,walkSample:coverage}
report.zoneCount=Object.keys(rooms).length
report.lights=light.length
report.itemCount=kinds
report.stairs=stairReport.map(({id,box,pass,holes})=>({id,box,pass,holes}))
report.shops=points.length
report.art=Array.from(new Set(textures.map(v=>v[0])))
report.retail=FD.retail19.length
const nOf=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.length]))
report.batch=nOf(collections)
report.faces=nOf(faces)
report.labels=labels.length
report.doorCount=doors.length
report.slide=slides
save('stats.json',report)
save('layout.json',survey)
save('records.json',FD.retail19)


if(priorSeed1913!==undefined)seed=priorSeed1913
const clothes=['#9D6E5B','#425874','#B9A079','#6A797F','#635143','#73825B','#3E4551','#C5AC91','#9A836F','#988F9E']
for(let [r,t,n,x,z,w,d,pose] of people){
 const seated=t==='person'&&n.includes('앉은'),staff=t==='staff'
 let facing=pick([0,PI/2,PI,PI*1.5])
 let aim=fixtures.filter(v=>v[0]===r&&(seated?v[1]==='table':['counter','showcase'].includes(v[1]))).sort((a,b)=>hypot(a[3]-x,a[4]-z)-hypot(b[3]-x,b[4]-z))[0]
 if(aim)facing=atan2(x-aim[3],aim[4]-z)
 if(seated)facing=seatedAt([r,'chair',n,x,z]).a
 if(staff&&r==='B1-21'&&z<14)facing=PI/2
 if(staff&&(r==='B1-25'||r==='B1-26'))facing=z<-8.30?PI:0
 if(n.includes('줄 선')&&[25,26].includes(code(r)))facing=z<-8.30?0:PI
 if(staff&&[7,9,14,15,16,17,18,19,20,22,23,24].includes(code(r))||staff&&code(r)===35&&n==='직원'&&x>350)facing=pose
 const g=fr(x,z,facing),cl=staff?'#3E544D':pick(clothes),skin=pick(['#C7957A','#E6B799','#E2B394']),hair=pick(['#272726','#3B342D','#4F4038','#6B6059']),y=seated?.484:.795+rnd()*.113
 limit=52
 for(let s of [-1,1]){
  g.B(s*.082,seated?.163:s*.04,y-.061,.128,seated?.36:.142,.144,dark)
  g.B(s*.084,seated?.239:s*.079,.074,.117,.129,y-.065,dark)
  g.B(s*.084,seated?.267:s*.079+.044,.011,.107,.20,.074,leg)
  const pan=staff&&r==='B1-35'&&s===1&&report.food1911.kettles.find(q=>q.working&&hypot(q.x+.323-x,q.z+.833-z)<.002)
  if(pan){
    const [X,Z,Y]=pan.handle,[ex,ez]=g.P(.204,.078)
    rod(...g.P(.166,.006),y+.404,ex,ez,Y-.065,.065,cl)
    rod(ex,ez,Y-.065,X,Z,Y,.048,cl)
    B(X,Z,Y-.049,.106,.096,.098,skin,facing,'fish')
    continue
  }
  g.B(s*.169,seated?.073:0,y+.095,.114,.124,.371,cl,'fish')
  g.B(s*.181,seated?.201:.012,y+(seated?.045:-.061),.101,seated?.33:.102,seated?.108:.232,cl,'fish')
  g.B(s*.182,seated?.35:.016,y+(seated?.05:-.126),.085,.088,.114,skin,'fish')
 }
 g.B(0,0,y,.349,.249,.543,cl,'fish',0,87)
 g.B(0,-.014,y+.345,.407,.213,.16,cl,'fish',0,74)
 g.C(0,.007,y+.456,.064,.13,skin)
 g.B(0,.026,y+.505,.186,.216,.235,skin,'fish',0,78)
 g.B(0,-.008,y+.592,.211,.22,.177,hair,'fish',0,78)
 for(let s of [-1,1]){
  g.B(s*.038,.119,y+.624,.022,.012,.012,hair,'box',0,10)
  g.B(s*.087,.017,y+.589,.023,.046,.057,skin,'fish',0,9)}
 g.B(0,.122,y+.594,.023,.019,.032,skin,'fish',0,13)
 g.B(0,.115,y+.576,.046,.008,.008,'#A66459','box',0,11)
 if(staff){
  g.B(0,.11,y+.044,.254,.022,.318,'#B49774','box',0,23)
  for(let s of [-1,1])g.B(s*.083,.115,y+.261,.026,.021,.166,'#B49774','box',0,21)
 }
 if(staff)g.B(-.102,.117,y+.377,.067,.008,.036,white)
 limit=0
 shade(x,z,.39,.35,.241,facing)
}
for(const set of Object.values(collections))for(let q of set)if(!q.every(Number.isFinite))throw Error('Incorrect finite placement '+q.join(','))
const baked={hatches:report.food1911.gates1913,collections,faces,textures,labels,slides,records:FD.retail19,shadows,spots,stats:{lights:light.length,doors:doors.length,chairs:kinds.chair,tables:kinds.table,people:people.length,walls:walls.length,fixtures:fixtures.length}}
fs.writeFileSync(path.join(base,'food.gz'),zlib.gzipSync(compact(baked),{level:9}))
save('meta.json',{walls:walls.map(([x,z,dx,dz,l])=>[x+dx*l/2,z+dz*l/2,dx,dz,l,.17,3.6]),counts:baked.stats})
console.log('B1',baked.stats,'wall span',walls.length,'art',report.art.length,'placements',FD.retail19.length)

