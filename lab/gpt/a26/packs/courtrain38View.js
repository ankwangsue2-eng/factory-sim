/* ANS_courtrain38_B · ci/30 982b4c6d · Weather35 */
/* AN'S 38 · rain in the open court · THREE r147 + Weather35 + People6Kit */
;(function(G){
'use strict'
const CR=G.CourtRain38,{min,max,sin,cos,hypot,abs,PI,floor}=Math,{plan:P,step:sm,H,sides}=CR
const mix=(a,b,t)=>a+(b-a)*t,V=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),up=(p,h)=>[p[0],p[1]+h,p[2]]
const CREAM=0xf5edd7,IRON=0x384751,WOOD=0xa56a43,BRASS=0xb48750,ICE=0xe3f4fb,YELLOW=0xffbb27,SLATE=0x3b5260,BLUE=0x809598
const on=()=>G.ANS_COURTRAIN38!==false
let sim,scene,ink,wetLayer,live=false,init,rev=0,sky=[],bundle=[],plants=[],lines=[],stamp=-1,was47=''
// 층에서 방금 그린 명부와 같은 관절 행에 손에 든 것만 더한다. 사람 몸을 한 번 더 그리지 않는다.
const props38=[],motion38=new Set()
let propsFloor=-1
function dynamic(g,align){
 const rec={g,align}
 motion38.add(rec);g.addEventListener('dispose',()=>motion38.delete(rec))
}
function hands(batch,list,level,time){
 props38.length=0
 propsFloor=parseInt(level)
 if(!on()||!live||propsFloor<4||propsFloor>11||!batch?.matrices)return
 const st=sim.status,n=propsFloor
 for(let i=0;i<list.length;i++){
  const a=list[i],w=a.courtWork38,m=a.court38
  if(!a.f||a.ride6||a.kid6||a.wc33||a.cart7||a.hand7||a.fam6||a.hands7||!isFinite(a.rx))continue
  const x=a.rx-260,y=18-a.ry
  const crossing=n>=8&&y>62&&y<65.35&&x>32.55&&x<47.45||n===9&&sim.map.at9(x,y)
  const outside=sim.outside(n,x,y)||crossing
  if(!w&&!m&&!(outside&&st.p>0)&&!a.slot?.out8)continue
  const h=H[n]+(a.lift6||0),yaw=a.ra||0
  const pt=(f,u,r=0)=>[a.rx+sin(yaw)*f+cos(yaw)*r,h+u,a.ry+cos(yaw)*f-sin(yaw)*r]
  const hand=(left,p,t=1)=>(a.raise48=time/* 이 장에 정말 물건을 들어 올린 팔(몸 검사가 봄) */,G.Weather35.arm(batch,i,a,left,p,t))
  if(w){
   if(w.phase==='service'&&w.e&&(w.close||w.u>.32)){
    const e=w.e
    if(e.radius&&e.take<.05){
     for(const side of sides)hand(side>0,P(e.x+side*.09,e.y,h+1.33),.84)
    }else for(const side of sides)hand(side>0,pt(.38,.79+.12*sin(w.u*PI),.19*side),.9)
   }else if(w.phase==='service'||w.kind==='snow'&&outside){
    const b=pt(.65,.04,.28*sin(time*3.75)),p=pt(.11,1.38,-.12)
    hand(false,V(b,p,.78));hand(true,V(b,p,.47))
    props38.push({type:1,i,left:false,b,p,yaw,winter:w.kind==='snow'})
   }
   continue
  }
  const S=a.stature||1 // 키에 맞춘 높이: 전에는 키 작은 사람의 손목이 어깨보다 높아져, 뒤이은 팔 검사(ANSArm41)가 팔을 도로 내리고 우산만 허공에 떠 있었음(4층 249, 12/30)
  if(a.role!=='guest'||a.tray||a.s||a.play6||a.touch7)continue
  // 우산·잔은 빈손으로 듦. 두 손에 다 짐이 있으면 드는 쪽 봉투를 팔꿈치에 걸게 함(lift48 → props6.js). 전에는 봉투 든 손을 그대로 치켜들어 큰 쇼핑백이 가슴 높이 우산 손에 매달려 따라다녔음(4층 마당 206, 12/30)
  const held=s=>(a.carry6||[]).filter(q=>!q.off&&q.side===s&&/^(hand|cup|forearm|phone|umbrella)$/.test(q.how)),took=[]
  const pick=s=>{const free=[s,-s].filter(v=>!took.includes(v)),v=free.find(v=>!held(v).length)??free.find(v=>held(v).every(q=>q.how==='hand'))??free[0];took.push(v);if(held(v).length){if(a.lift48?.t!==time)a.lift48={t:time,s:[]};a.lift48.s.push(v)}return v}
  if(m||a.slot?.out8&&a.state==='sit'){const s=pick(-1);props38.push({type:2,i,left:s>0,p:hand(s>0,pt(.35*S,(1.12-(a.sit4||0)*.33)*S,.17*s*S))})}
  // 걷다 잠깐 서도(일행이 서로 기다릴 때 한 걸음마다 섬) 3초는 우산을 그대로 듦: 전에는 설 때마다 우산이 사라졌다 나타나고 팔이 오르내렸음(4층 249, 12/30)
  if(a.goal)a.brella48=time
  if(outside&&st.p>.01&&time-(a.brella48??-9)>=0&&time-(a.brella48??-9)<3&&!(a.sit4>.05)){
   const door=sim.map.doors.reduce((d,v)=>v.f===n?min(d,hypot(x-v.x,y-v.y)):d,15)
   const clear=sim.sites.every(e=>e.f!==n||!e.radius||e.fold>.8||hypot(x-e.x,y-e.y)>e.radius+.33)
   const u=sm(st.p,.2,1.3)*sm(door,.76,1.69)*(clear?1:0)
   const s=u>.02?pick(1):0
   if(s)props38.push({type:3,i,left:s>0,p:hand(s>0,pt(.16*S,1.16*S,.19*s*S)),u,color:a.id%2?0x406b84:0xaa594d})
  }
 }
 if(batch.data)batch.data.needsUpdate=true
}
function handProps(g,f){
 const F=G.Flow48,late=F?.on&&(o=>{const d=F.lag(F.has,o.i,o.left?14:11);return d?p=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]]:p=>p}) // 몸이 두 자세 사이를 이어 가는 동안 손을 따라감
 if(propsFloor===f)for(const q of props38){
  const m=late&&q.i!=null?late(q):null,o=m?{...q,p:m(q.p),b:q.b&&m(q.b)}:q
  if(o.type===1){
   const {p,b,yaw,winter}=o
   g.rod(b,p,.017,0xa5b9be);g.rod(V(b,p,.81),p,.025,0x164951)
   g.box(b,.57,.068,winter?.19:.101,winter?0xf0a525:0x1f7187,yaw)
   g.box(up(b,-.023),.58,.026,.098,IRON,yaw)
  }else if(o.type===2){
   const p=up(o.p,-.05)
   g.rod(p,up(p,.128),.038,CREAM,10,.05);g.rod(up(p,.128),up(p,.14),.054,0x6b3925,10)
  }else if(G.ANS_LAG48===false||!g.moved)G.Weather35.setWeatherGear(g,o.p,o.u,0,o.color,0,.04)
  else{const u=Math.round(o.u*80)/80;g.moved('우산/'+u+'/'+o.color,o.p,()=>G.Weather35.setWeatherGear(g,[0,0,0],u,0,o.color,0,.04))}
 }
 // 두세 박자(rest26.js)의 쉬는 장에는 사람 쪽이 새로 안 적으므로 지우지 않음(지우면 우산이 한 장 걸러 사라짐)
 const B=G.Lag47?.beat;if(!G.Flow48?.on&&!(B?.on&&B.n-B.done.무리<4))props38.length=0
}
function register(list,g,data){
 if(!on()||!g?.attributes?.position)return
 const handle={g,...data};list.push(handle)
 g.addEventListener('dispose',function release(){const i=list.indexOf(handle);if(i>=0)list.splice(i,1);g.removeEventListener('dispose',release)})
 stamp=-1
}
function bistroMesh(g){
 register(sky,g,{p:g.attributes.position.array.slice(),n:g.attributes.normal.array.slice()})
}
function chairs(g,rows){
 if(!rows?.length)return
 const a=g.attributes.position.array,spans=[]
 for(const [f,i,j,x,y] of rows){
  if(j<=i)continue
  const group=sim.sites.filter(e=>e.f===f).sort((l,r)=>hypot(x-l.x,y-l.y)-hypot(x-r.x,y-r.y))[0]
  if(!group)continue
  const dx=x-group.x,dy=y-group.y
  // 의자와 등판·다리는 같은 범위에 들어 있다. 다른 테이블의 의자도 중앙 통로 반대쪽으로 정돈한다.
  const r=hypot(dx,dy),front=abs(dy)>abs(dx)
  const tx=r<.94?(front?(dy<0?-.78:.78):dx<0?-.18:.18):0
  const ty=r<.94?(front?(dy<0?.42:-.42):.47):0
  const sx=r<.94?tx:(x<40?-.1:.1),sy=r<.94?ty:.09
  spans.push({i:i*3,j:j*3,e:group,raw:a.slice(i*3,j*3),sx,sy})
 }
 register(bundle,g,{spans})
}
function greenery(g){
 const c=g?.attributes?.color
 if(!c)return
 const id=[],a=c.array
 const F=g.attributes.finish12
 for(let i=0;i<a.length;i+=3){
  if(F&&G.Season40&&(F.getZ(i/3)!==0||F.getW(i/3)!==0||a[i+1]<a[i]*1.21||a[i+2]>=.7*a[i+1]))continue
  if(a[i+1]>a[i]*1.04&&a[i+1]>a[i+2]*1.14)id.push(i)
 }
 if(id.length&&g.attributes.finish12&&G.Season40&&on())g.userData.dye40=true
 if(id.length)register(plants,g,{id:Uint32Array.from(id),rgb:Float32Array.from(id.flatMap(k=>[a[k],a[k+1],a[k+2]]))})
}
function align(reset=false){
 const {wet,snow}=sim.status,site=sim.sites.find(e=>e.kind==='bistro')
 const fold=reset?0:site.fold,t=reset?0:site.stack,q=reset?0:max(wet,snow*.65)
 const key=[fold,t,q,G.Season40?.idx()].join('/')
 if(key===stamp)return
 // 12/29(렉): 비가 오거나 마르는 내내 젖은 정도가 매 장 1/1000 씩 바뀌어, 그때마다 마당 나무 색 전부를 다시 칠하고(한 장 8~16 ms) 바깥까지 통째로 다시 그렸음
 // → 눈에 보일 만큼(색 1/64, 접힘은 넓게 볼 때 1/30·가까이 1/150) 바뀌었거나 바뀜이 멈췄을 때만 맞춤
 if(G.ANS_LAG47!==false&&!reset&&typeof stamp==='string'&&key!==was47){
  was47=key;const a=stamp.split('/'),step=G.Lag47?.beat.on||G.Flow48?.on?1/30:1/150
  if(a[3]===String(G.Season40?.idx())&&abs(a[0]-fold)<step&&abs(a[1]-t)<step&&abs(a[2]-q)<1/64)return
 }
 was47=key
 stamp=key;rev++
 for(const {g,p,n} of sky){
  const pos=g.attributes.position,a=pos.array
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2],r=hypot(x,z)
   if(y>2.045&&r>.045){
    a[k]=x*(1-.921*fold);a[k+2]=z*(1-.921*fold);a[k+1]=y-(2.59-y)*1.17*fold
   }else if(y<.84&&r>.505){
    // 원래 테이블 네 방향의 의자를 양옆에 두 쌍씩 모은다.
    const across=abs(x)>abs(z),sx=across?Math.sign(x):Math.sign(z)
    a[k]=x+t*(across?-.105*sx:.79*sx)
    a[k+2]=z+t*(across?-.305*sx:-.49*sx)
    a[k+1]=y+.07*sin(t*PI)
   }
  }
  pos.needsUpdate=true
  if(fold)g.computeVertexNormals()
  else{g.attributes.normal.array.set(n);g.attributes.normal.needsUpdate=true}
 }
 for(const {g,spans} of bundle){
  const pos=g.attributes.position,a=pos.array
  for(const {i,j,e,raw,sx,sy} of spans){
   const u=reset?0:e.stack,lift=.047*sin(PI*u)
   for(let k=i;k<j;k+=3){a[k]=raw[k-i]+sx*u;a[k+1]=raw[k-i+1]+lift;a[k+2]=raw[k-i+2]-sy*u}
  }
  pos.needsUpdate=true
 }
 for(const {g,id,rgb} of plants){
  if(g.userData.dye40&&G.Season40){
   G.Season40.garden40(g,id,rgb,q,reset)
   continue
  }
  const c=g.attributes.color
  for(let l=0;l<id.length;l++)for(let b=0;b<3;b++)c.array[id[l]+b]=rgb[l*3+b]*(1-q*[.46,.36,.29][b])
  c.needsUpdate=true
 }
}
function table(g,e){
 const {x,y,f,kind,tie,take,s}=e,h=sim.map.height(f,x,y)
 const p=(a,b,c)=>P(x+a,y+b,h+c)
 if(tie>.001){
  const z=1.767+(1-tie)*.28
  g.rod(p(0,0,z),p(0,0,z+.065*tie),.113,0x694230,12)
  for(const k of sides)g.rod(p(0,-.082,z),p(k*.065,-.092,z-.157*tie),.015,BRASS)
 }
 // 가구를 복제하지 않고 걷어낸 좌판 아래의 고정 받침과 수납함만 보여 준다.
 if(kind==='lounge')return
 if(kind==='duo'){
  if(take>0)for(const z of [-.829,.829]){
   g.box(p(0,z,.188),.423,.31,.4,WOOD)
   g.box(p(0,z,.366),.51,.027,.49,0x926c4e)
  }
 }else if(kind==='sofa'){
  if(take>0)for(const z of [-.767,.767])g.rod(p(-.524,z,.226),p(-.524,z,.234),.313,WOOD,10)
 }else{
  const front=kind==='bistro'?-.829:kind==='bench'?0:f===4?-.547:0
  const sx=kind==='cafe'&&f!==4?s*(f===7?.594:.511):0
  const sy=f===7?.409:kind==='bistro'?.482:.474
  // 8층 파라솔 수납함: 바깥쪽(난간 쪽)에 두면 맨 끝 두 조의 상자가 휜 중정 유리를 13 cm 뚫음 → 네 조 모두 가운데 쪽으로(12/27)
  const dest=p(kind==='bistro'?-s*.89:s*.89,kind==='bistro'?1.03:.74,.421)
  const pos=V(p(sx,front,sy),dest,take)
  pos[1]+=.49*sin(PI*take)
  // 12/27 눈검사: 6층 분홍 의자 위에 주황 네모, 바닥에 민 갈색 네모로 보였음(비 올 때 걷어 넣는 방석과 수납함) → 방석은 그 층 의자 방석 색, 수납함은 뚜껑 테·손잡이를 그려 상자로 읽히게
  g.box(pos,.422,.053,.411,f===5?0x789577:f===6?0xd99aa0:0xb77955)
  g.box(up(dest,-.215),.48,.365,.46,0x806149)
  g.box(up(dest,-.022),.5,.022,.48,0xa58462);g.box(up(dest,-.008),.2,.012,.045,0x4a3a2e)
 }
}
function shelterSnow(g,s){
 if(s<.001)return
 const h=34.81
 // 6개의 실제 난간 위에만 얇은 눈을 남긴다. 북쪽으로 열린 통로에 가로 막대를 추가하지 않는다.
 for(const [x,X] of [[29.61,33.89],[46.11,50.39]]){
  for(const u of [x,X])g.box(P(u,46.062,h+1.2+.011*s),.064,.022*s,12.005,ICE)
  g.box(P((x+X)/2,40.06,h+1.2+.011*s),X-x,.022*s,.067,ICE)
 }
 for(const [x,y]of [[49.6,44.7],[49.6,47.7],[48.3,51]]){
  g.rod(P(x,y,h+.534),P(x,y,h+.535+.016*s),.237,ICE,12)
  for(let j=0;j<9;j++){
   const a=j*2.4,r=j?.18:0,z=h+1.20+.14*sin(j*1.7)
   const o=P(x+r*cos(a),y+r*sin(a),z-.022)
   g.rod(o,up(o,.027*s),.092*s,ICE,7,.059*s)
  }
 }
 for(const x of [29.895,33.605,50.105])for(let i=0;i<6;i++)g.box(P(x,41.42+i*1.6,h+.046+.006*s),.392,.012*s,1.55,ICE)
 for(const x of [30.93,32.57,46.93,48.57])g.box(P(x,40.345,h+.046+.006*s),1.54,.012*s,.397,ICE)
}
function layer(T){
 const M=sim.map,geo=new T.BufferGeometry,xyz=[],attributes=[],index=[],grain=[],paths=[],seen=new Map
 let seed=380271
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const path=(f,x,y)=>{
  if(f===4)return abs(y-35.38)<.95||abs(x-28)<.84||abs(x-52)<.84||abs(y-17)<.85
  if(f===8)return abs(y-57.8)<.81||abs(abs(x-40)-8.25)<.71||abs(y-63.85)<.84
  if(f===7)return abs(y-46)<.8||abs(x-40)<.81
  if(f>=9)return abs(y-(y>50?63.85:26.4))<.82
  return false
 }
 function surface(f,x,y,a,b,wind){
  const h=M.height(f,x,y),key=f+':'+x+':'+y
  if(seen.has(key))return
  seen.set(key,1)
  const k=xyz.length/3,track=path(f,x,y),t=f===8&&y<52?-1:track?(.08+.86*(f>=9?(x-20)/40:((abs(x-28)+abs(y-35))%37)/37)):2
  for(const [dx,dy] of [[-a,-b],[a,-b],[a,b],[-a,b]]){
   const yy=f===8&&!wind&&y>58.9?min(y+dy,M.cap(x+dx,true)):y+dy
   xyz.push(260+x+dx,h+.009,18-yy)
   attributes.push(f,t,wind?1:0)
  }
  index.push(k,k+1,k+2,k+2,k+3,k)
  if(track)paths.push([f,x,y])
  if(rnd()<(wind?.36:.53)){
   const u=x+(rnd()-.5)*a*1.7,v=y+(rnd()-.5)*b*1.7
   const sr=M.runoff(u,v),c=sim.sites.some(e=>e.f===f&&e.radius&&hypot(u-e.x,v-e.y)<e.radius+.04)
   if(wind?!M.drift(f,u,v):!M.open(f,u,v))return
   const dx=.15
   if(!wind&&(!M.open(f,u-dx,v)||!M.open(f,u+dx,v)||!M.open(f,u,v-.06)||!M.open(f,u,v+.06)))return
   if(!wind&&!c&&f===4&&!M.tier(x,y)&&sr.length<10&&sr.length>.16&&rnd()>.6)grain.push({x:u,y:v,h,sr,j:rnd()})
   const air=wind?.72+rnd()*1.24:f===4?14.9:9.9
   const site=c?sim.sites.find(e=>e.f===f&&e.radius&&hypot(u-e.x,v-e.y)<e.radius+.04):null
   rain.push({x:u,y:v,f,h,wind,c,site,air,r:rnd(),d:.7+rnd()*.72})
  }
 }
 const rain=[]
 function grid(f,x0,x1,y0,y1,s,wind){
  for(let i=0;i<Math.round((x1-x0)/s);i++)for(let j=0;j<Math.round((y1-y0)/s);j++){
   const x=x0+(i+.5)*s,y=y0+(j+.5)*s
   const ok=(u,v)=>wind?M.drift(f,u,v):M.open(f,u,v)
   if(!ok(x,y))continue
   let w=s/2
   if(!ok(x-w+.002,y-w+.002)||!ok(x+w-.002,y-w+.002)||!ok(x-w+.002,y+w-.002)||!ok(x+w-.002,y+w-.002)){if(f!==8||y<58.9)continue;w=s/2}
   surface(f,x,y,w,w,wind)
  }
 }
 grid(4,20,60,4,62,.4,false);grid(7,22.5,57.5,40,52,.4,false);grid(8,22.5,57.5,40,62,.4,false)
 grid(7,20,22.5,52.5,55.5,.25,false);grid(7,57.5,60,52.5,55.5,.25,false)
 grid(9,20,60,23.5,30.7,.4,false)
 for(const f of [8,9,10,11])grid(f,32.8,47.2,62,65.4,.2,true)
 for(const f of [5,6])grid(f,34.2,45.8,40.81,41.35,.18,true)
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('field',new T.Float32BufferAttribute(attributes,3));geo.setIndex(index)
 const un={w:{value:0},sn:{value:0},sw:{value:0},time38:{value:0},deck:{value:18},dr:{value:0},fold:{value:0},daylight:{value:1}}
 const mat=new T.ShaderMaterial({uniforms:un,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:[
  'attribute vec3 field;uniform float deck,sn,sw;varying vec3 pg;varying vec2 v;',
  'void main(){pg=position;float clear38=smoothstep(field.y-.04,field.y+.04,sw);v=vec2(clear38,field.z);',
  'vec3 p=position;p.y+=sn*(1.-clear38)*.038;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(deck<field.x)gl_Position=vec4(2.,2.,2.,1.);}'
 ].join('\n'),fragmentShader:[
  'varying vec3 pg;varying vec2 v;uniform float w,sn,time38,daylight;',
  'void main(){float grain=.5+.19*sin(pg.x*14.74+pg.z*8.5)+.17*cos(pg.z*23.-pg.x*22.)+.12*sin(pg.z*3.1+pg.x*.68);',
  'float snow=smoothstep(.0,.54,sn*(1.11-.35*grain))*(1.-v.x);float dark=w*(.35+.17*grain);',
  'vec3 lit=vec3(.69,.805,.894)*(.87+.18*grain);vec3 wet=vec3(.022,.056,.072)+vec3(.012,.022,.028)*sin(pg.x*4.+pg.z*.8+time38*.8);',
  'gl_FragColor=vec4(mix(wet,lit,snow)*daylight,mix(dark,.948,snow)*(1.-.13*v.y));',
  '#include <encodings_fragment>','}'
 ].join('\n')})
 const cover=new T.Mesh(geo,mat);cover.frustumCulled=false;cover.name='38 · 젖음과 제설';cover.renderOrder=1;scene.add(cover)
 // 한 번만 만든 빗줄기·눈송이 쌍. 카메라의 폭·거리와 상관없이 입자와 면 수가 같다.
 const gl=new T.BufferGeometry,base=[],attr=[],edge=[],indices=[]
 const curtains=[]
 for(const {x,y,f,h,r,air,wind,d,c,site} of rain){
  if(site)curtains.push([edge.length,site,Math.hypot(x-site.x,y-site.y)])
  const i=base.length/3
  for(const [dx,dy] of [[-1,0],[1,0],[1,1],[-1,1]]){
   base.push(260+x,h+.02,18-y);attr.push(f,r,air,d);edge.push(dx,dy,+wind,+c)
  }
  indices.push(i,i+1,i+2,i+2,i+3,i)
 }
 gl.setAttribute('position',new T.Float32BufferAttribute(base,3));gl.setAttribute('seed',new T.Float32BufferAttribute(attr,4));gl.setAttribute('edge',new T.Float32BufferAttribute(edge,4));gl.setIndex(indices)
 const gm=new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:[
  'attribute vec4 seed,edge;uniform float deck,sn,time38,dr,fold;varying vec2 uv38;',
  'void main(){float cold=step(.5,dr),u=fract(seed.y+time38*mix(6.5,1.8,cold)/seed.z*seed.w);vec3 p=position;',
  'float dist=(1.-u)*seed.z;p.y+=dist+edge.y*mix(.46,.062,cold)*seed.w+edge.w;',
  'vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);',
  'p+=right*edge.x*mix(.011,.039,cold)*seed.w;',
  'p.z+=edge.z*(position.z< -42.?-1.:1.)*(dist*.25+edge.y*.08);',
  'p.x+=.047*sin(seed.y*50.+dist*.62);p.x+=edge.y*mix(.053,.0,cold);',
  'uv38=vec2(edge.x,edge.y*2.-1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(seed.x>deck)gl_Position=vec4(2.,2.,2.,1.);}'
 ].join('\n'),fragmentShader:[
  'varying vec2 uv38;uniform float dr,daylight;void main(){float cold=step(.5,dr);if(cold>.5&&dot(uv38,uv38)>1.)discard;',
  'gl_FragColor=vec4(mix(vec3(.56,.8,.94),vec3(.97,.99,1.),cold)*daylight,mix(.53-.25*uv38.y,.99,cold));',
  '#include <encodings_fragment>','}'
 ].join('\n')})
 const drops=new T.Mesh(gl,gm);drops.frustumCulled=false;drops.name='38 · 중정 강수';drops.renderOrder=2;scene.add(drops)
 return {rain,grain,paths,update(f,day,st){
  const edgeAttr=gl.attributes.edge
  let dirty=false
  for(const [i,e,r] of curtains){
   const height=r<e.radius*(1-.875*e.fold)+.016?2.63:0
   if(edgeAttr.array[i+3]!==Math.fround(height)){
    for(let j=0;j<16;j+=4)edgeAttr.array[i+j+3]=height
    dirty=true
   }
  }
  if(dirty)edgeAttr.needsUpdate=true
  cover.visible=st.wet>0||st.snow>0;drops.visible=st.rain||st.winter
  un.daylight.value=[1,.68,.34][day]||1
  un.deck.value=f||18;un.dr.value=+st.winter;un.w.value=st.wet;un.sn.value=st.snow;un.time38.value=st.time;un.sw.value=st.cleared;un.fold.value=sim.sites.find(e=>e.kind==='bistro').fold
 },dispose(){for(const o of [cover,drops]){o.removeFromParent();o.geometry.dispose();o.material.dispose()}}}
}
function entrance(g,d,st){
 const {nx,ny,w}=d,angle=Math.atan2(nx,-ny),wide=min(w-.12,2.66)
 const p=(x,y,h)=>P(...d.point(y,x),d.h+h)
 const box=(x,y,h,a,b,c,k)=>g.box(p(x,y,h),a,c,b,k,angle)
 box(0,.82,.044,wide,1.27,.022,IRON)
 for(let i=-4;i<=4;i++)box(0,.82+i*.131,.057,wide-.056,.036,.006,0x59727a)
 // 비닐 대신 바닥 받침이 있는 우산꽂이. 유효 통로의 바깥.
 const end=wide*.5+.26
 box(end,.91,.109,.33,.311,.157,IRON)
 for(const i of sides)box(end+i*.138,.91,.349,.025,.249,.446,BRASS)
 box(end,.91,.532,.315,.274,.042,SLATE)
 for(let i=-1;i<=1;i++){
  const x=end+i*.087
  g.rod(p(x,.91,.54),p(x,.91,.712+.056*i),.029,[0xba644f,CREAM,0x487584][i+1])
  g.rod(p(x,.91,.713+.056*i),p(x+.037,.91,.722+.056*i),.013,WOOD)
 }
 if(st.wet>.003||st.snow>.002||st.p>.008){
  const x=-end
  for(const k of sides){
   const a=p(x-.166,.7+.174*k,.023),b=p(x+.166,.7+.174*k,.023),c=p(x+.161,.7,.64),d=p(x-.161,.7,.64)
   g.quad(a,b,c,d,YELLOW)
   g.tri(p(x-.12,.7+.123*k,.242),p(x+.12,.7+.123*k,.242),p(x,.7+.068*k,.465),IRON)
   g.tri(p(x-.078,.7+.122*k,.262),p(x+.078,.7+.122*k,.262),p(x,.7+.081*k,.411),YELLOW)
   box(x,.7+.17*k,.04,.366,.051,.062,IRON)
  }
  box(x,.7,.633,.34,.033,.04,IRON)
 }
}
function snowWatch(g,x,y,z,S){
 const p=(a,b,h)=>P(x+a,y+b,z+h)
 for(let j=-3;j<=3;j++)g.rod(p(j*.19,0,2.91),p(j*.19,0,2.91-S*(.125+.147*abs(cos(j*4.417)))),.037*S,ICE,6,.002)
 for(const i of sides){
  g.rod(p(i*.88,.32,.01),p(i*.88,.32,.86),.034,IRON)
  g.box(p(i*.88,.32,.05),.29,.07,.29,IRON)
 }
 for(let j=0;j<11;j++)g.box(p((j-5)*.16,.32,.726),.16,.13,.04,j%2?YELLOW:IRON)
}
function bridge(g,b,st){
 const {a,b:end,y,f}=b,h=H[f]+.04
 g.box(P((a+end)/2,y,h),end-a-.34,.026,1.49,SLATE)
 for(let i=a+.37;i<end-.24;i+=.21)g.box(P(i,y,h+.014),.027,.005,1.43,BLUE)
 for(const j of sides)g.box(P((a+end)/2,y+.714*j,h+.014),end-a-.34,.006,.036,0xb39868)
 if(st.snow>.01){
  const wide=b.id==='cross'?[23.65,28.35]:[62.17,65.24]
  for(const v of wide)g.box(P((a+end)/2,v,H[f]+1.128+.026*st.snow),end-a-.3,.051*st.snow,.117,ICE)
  if(b.id!=='cross')snowWatch(g,34.38,62.14,H[f]+.04,st.snow)
 }
}
function rainEffects(g,L,st,see=()=>true){
 const {time:t,wet,snow,drops,clockWet}=st,M=sim.map
 if(snow>.012){
  for(const x of [24.25,55.75])snowWatch(g,x,37.46,17.025,snow)
  if(L>=7)for(const [a,b]of [[22.52,29.48],[34,46],[50.55,57.48]])g.box(P((a+b)/2,40.785,H[7]+1.106),b-a,.046*snow,.095,ICE)
  if(L>=8)for(const [l,r,h]of [[22.56,27.55,34.708],[27.55,29.61,34.81],[33.89,46.11,34.81],[50.39,52.45,34.81],[52.45,57.44,34.708]])g.box(P((l+r)/2,52.065,h+1.2+.011*snow),r-l,.022*snow,.067,ICE)
 }
 if(wet>.03||drops>.015){
  const ripple=sm(clockWet,.04,.45)*drops,flow=sm(wet,.38,.93)
  if(ripple>.004){
   let id=0
   for(const d of wetLayer.rain){
    if(d.f>L||id++%6||d.site&&hypot(d.x-d.site.x,d.y-d.site.y)<d.site.radius*(1-.875*d.site.fold))continue
    const a=(t*1.71+d.r*5)%1
    if(a>.74)continue
    const y=d.h+.015,u=.011+.088*a,w=.014*(1-a)*ripple
    if(G.ANS_LAG48!==false&&g.ripple){if(see(d.x,d.y,d.h,.2))g.ripple(260+d.x,y,18-d.y,u,u+w,0xb2cfda,.97-.72*a);continue}
    const dot=(i,r)=>P(d.x+r*cos(PI/3*i),d.y+r*sin(PI/3*i),y)
    for(let i=0;i<6;i++)g.quad(dot(i,u),dot(i+1,u),dot(i+1,u+w),dot(i,u+w),0xb2cfda,.97-.72*a)
   }
  }
  if(flow>.008){
   for(const {x,y,sr,h,j}of wetLayer.grain){
    if(sr.length<.11||G.ANS_LAG48!==false&&!see(x,y,h,sr.length+.5))continue
    // 얕은 흐름의 수두 차 = 구간 길이 × 0.01. 건물 바닥 자체는 바꾸지 않는다.
    const a=((t*1.48/sr.length)+j)%1,b=min(.995,a+.58/sr.length)
    const p=(k,w)=>P(mix(x,sr.x,k)+w*(sr.y-y)/sr.length,mix(y,sr.y,k)-w*(sr.x-x)/sr.length,h+.004+.01*(1-k)*min(.98,sr.length))
    const w=.017*flow
    g.quad(p(a,-w),p(b,-w*.41),p(b,w*.31),p(a,w),0x90b3be,.92-.28*a)
   }
   for(const x of [23,57]){
    const y=37.55
    for(let i=0;i<9;i++){
     const h=17.13+(i*.302+2.71-t*2.45%2.71)%2.71
     g.rod(P(x,y,h),P(x,y,h-.106),.017*flow,0xc1d7e6,5)
    }
    g.rod(P(x,y,17.053),P(x,37.11,17.032),.024*flow,0x668d98)
   }
   for(const s of sides)for(let i=0;i<19;i++){
    const y=13+(i*2.36)%40,x=40+s*(19.886-.06*sin(i*18.9))
    if(!M.wetCourt(x,y)||M.doors.some(d=>abs(d.x-x)<1.3&&abs(d.y-y)<2.1))continue
    const h=17.5+(i*.8+3.51-t*.726%3.51)%3.51
    g.rod(P(x,y,h+.71),P(x,y,h),.012*flow,0x7699a6,4,.019*flow)
   }
   if(L>11)for(const line of lines)for(let n=0;n<5;n++){
    const i=floor((t*5.2+n*4.8)%24)
    g.rod(up(line[i],.024),up(line[i+1],.024),.014*flow,0x87aab9,4)
   }
  }
 }
}
// 실내와 바깥에서 같은 원본 모형과 날씨 상태를 사용한다.
let frustum,viewProj,bound
async function open(T,opt){
 if(!on())return
 if(!G.Weather35?.ink)throw Error('중정 38 B · Weather35 연결 필요')
 sim=CR.sim=CR.create({data:G.JYP_DATA,...G.Court38Host,...opt})
 frustum=new T.Frustum();viewProj=new T.Matrix4();bound=new T.Sphere(new T.Vector3(),2.1)
 scene=new T.Scene();scene.name='중정 38 B · 기존 인물용 소품과 날씨'
 ink=G.Weather35.ink(T,scene,'38 B · 현장')
 wetLayer=layer(T);CR.fields=wetLayer
 live=true;stamp=-1;tick(0)
 return CR
}
function tick(dt,climate){
 if(!live)return
 const f=G.People6?.live
 if(!f||f.key!=='8F')for(const e of sim.sites)if(e.controlled){e.worker=null;e.controlled=false;e.progress=undefined}
 if(!on()){align(true);return}
 sim.tick(dt,climate||G.Weather35.now());align()
 for(const q of motion38)if(q.align(false))rev++
}
function paint(R,camera,f=0,day=0){
 if(!on()||!live||f&&f<4)return
 const L=f||18,st=sim.status,g=ink
 camera.updateMatrixWorld()
 frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const visible=(x,y,h,r=3.2)=>{bound.center.set(260+x,h+.85,18-y);bound.radius=r;return CR.reference||frustum.intersectsSphere(bound)}
 wetLayer.update(f,day,st)
 g.begin(day,R.getRenderTarget()?.texture.encoding||R.outputEncoding)
 // 눈이 쌓이거나 녹는 동안(매 장 모양이 바뀜)에는 베끼지 않고 전처럼 만듦
 const wet46=st.wet>.003||st.snow>.002||st.p>.008,calm46=st.snow===paint.snow46,keep=calm46?g.keep:(k,f)=>f();paint.snow46=st.snow
 sim.map.doors.forEach((d,i)=>{if(d.f<=L&&visible(d.x,d.y,d.h))keep('문'+i+(wet46?'w':''),()=>entrance(g,d,st))})
 sim.bridges.forEach((b,i)=>{if(b.f<=L&&visible((b.a+b.b)/2,b.y,H[b.f],(b.b-b.a)*.5+2.5))keep('다리'+i+'/'+st.snow,()=>bridge(g,b,st))})
 if(L>=8)keep('눈'+st.snow,()=>shelterSnow(g,st.snow))
 g.settled(calm46)
 for(const e of sim.sites)if(e.f<=L&&visible(e.x,e.y,H[e.f]))table(g,e)
 rainEffects(g,L,st,visible);handProps(g,f)
 CR.cost={ownBodies:0,weather:g.end(),...CR.batchInfo()}
 const save=R.autoClear,reset=R.info.autoReset
 try{R.autoClear=false;R.info.autoReset=false;R.render(scene,camera)}finally{R.autoClear=save;R.info.autoReset=reset}
}
function dispose(){
 if(sim)align(true)
 for(const q of motion38)q.align(true)
 motion38.clear();props38.length=0
 live=false;init=null;sim?.dispose();ink?.dispose();wetLayer?.dispose()
 scene?.clear();sky=[];bundle=[];plants=[];lines=[];CR.fields=null;CR.sim=sim=null
}
Object.assign(CR,{boot:(T,opt)=>init||(init=open(T,opt)),tick,paint,dispose,chairs,bistroMesh,greenery,dynamic,hands,
 gutter(row){if(on()&&row.length===25&&lines.length<10)lines.push(row.map(([x,y,z])=>[260+x,y,18+z]))},
 enabled:()=>live&&on(),sensor:(x,y,h)=>live&&on()&&sim.sensor(x,y,h),
 canSit:(f,x,y)=>!live||!on()||sim.canSit(f,x,y),
 invalidate(C){if(!live||!on()||C.rain38===rev)return false;C.rain38=rev;return true},
 stats:()=>({state:sim?.status,sites:sim?.sites.map(({kind,x,y,fold,take,padVertices,clothVertices})=>({kind,x,y,fold,take,padVertices,clothVertices})),gear:CR.cost,batches:CR.batchInfo(),people:G.People6?.live?.sim?.frames[G.People6.live.key]?.court38})})
})(globalThis)
