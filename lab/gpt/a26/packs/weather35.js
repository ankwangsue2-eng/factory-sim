/* AN'S 35. Time comes from Day33, not from how often a frame was painted.
   A group keeps a single numbered umbrella from the pavement to its own rack
   slot and back. All dimensions in survey metres. No camera-distance branches. */
;(function(G){
'use strict'
const {sin,cos,PI,min,max,sqrt,hypot,floor,abs,atan2}=Math,tau=PI*2
const clamp=v=>max(0,min(1,v)),ease=t=>(t=clamp(t),t*t*(3-2*t)),step=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const seasons=['봄','여름','가을','겨울'],modes=['자동','맑음','비','눈','바람']
let setting=modes.includes(G.ANS_WEATHER)?G.ANS_WEATHER:'자동',widget,update=()=>{},serial=0
const pattern=[
 '맑음 바람 비 맑음 맑음 비 바람 맑음 맑음 맑음 비 맑음',
 '비 맑음 맑음 비 맑음 비 바람 맑음 비 맑음 비 맑음',
 '맑음 바람 맑음 맑음 비 바람 맑음 비 맑음 바람 맑음 맑음',
 '바람 맑음 눈 맑음 눈 맑음 맑음 눈 바람 비 맑음 눈'
].map(t=>t.split(' '))
function forecast(season,date=Date.now(),override=setting){
 const day=floor((date+32400000)/86400000)
 const i=max(0,seasons.indexOf(season))
 const auto=pattern[i][((day*7+i*5)%12+12)%12],chosen=override==='자동'?auto:override,kind=chosen==='눈'&&i!==3?'맑음':chosen
 const rain=kind==='비',snow=kind==='눈',wind=kind==='바람',angle=.6+.78*sin(day*23+i)
 const speed=(wind?6.2:rain?2.75:snow?1.65:.72)*[1.06,.86,1.2,1][i]
 return {kind,auto,season,day,speed,angle,rain,snow,wind,wet:rain||snow}
}
let cache={}
function now(){
 const ms=Date.now(),d=floor((ms+32400000)/86400000),s=G.ANS_SEASON||seasons[floor((new Date(ms+32400000).getUTCMonth()+10)%12/3)]
 if(cache.day!==d||cache.season!==s||cache.id!==serial){
  cache=forecast(s,ms);cache.id=serial
  if(widget){widget.textContent=(setting==='자동'?'자동 · ':'')+cache.kind;widget.title='날씨 변경 / '+s+' · '+cache.kind}
 }
 return cache
}
function set(v){
 if(v==null)v='자동'
 if(!modes.includes(v))throw RangeError('자동, 맑음, 비, 눈, 바람')
 setting=v;serial++;now();G.Season40?.sync();update();G.Day33?.redraw?.()
}
Object.defineProperty(G,'ANS_WEATHER',{get:()=>now().kind,set,configurable:true})
function ui(k){
 update=k.redraw
 if(widget||!G.document)return
 const ref=document.getElementById('ans-season34')
 if(!ref)return
 const w=widget=document.createElement('button')
 w.id='ans-weather35';w.type='button';w.style.cssText=ref.style.cssText
 w.style.left='114px';w.setAttribute('aria-label','날씨 전환')
 for(const t of ['pointerdown','pointerup','touchstart','touchend'])w.addEventListener(t,e=>e.stopPropagation(),{passive:true})
 w.onclick=e=>{e.stopPropagation();set(modes[(modes.indexOf(setting)+1)%modes.length])}
 document.body.appendChild(w);serial++;now()
}
// Outside only. Reuse the real 34 cloud. Override the particle uniform,
// never the material shared by vegetation, the sky and the roof snow.
function sky(cloud,j,rain34,shower){
 const w=now(),u=cloud.material.uniforms
 const wet=w.rain,drop=wet?1:w.snow?3:j
 if(!u.season35)u.season35=u.s34
 if(u.s34===u.season35)u.s34={value:drop}
 u.s34.value=drop
 rain34.value=wet?1:0
 cloud.visible=wet||w.snow||drop===0||drop===2
 if(u.wind35){u.wind35.value.set(cos(w.angle)*w.speed,sin(w.angle)*w.speed)}
}
const palette=[0x325378,0xcc6349,0x294e49,0x936693,0xd59d33,0x394052,0x226f8d,0xb66880,0x596f47]
const zRack=34.05,slab=.302
const docks=[301.3,304.65,299.98,305.97,298.66,307.29]
// Each 1.12 m rack has two staggered rows. Slots are reserved transactionally
// only after Journey33 has accepted parking, dining, closing and lift times.
function diary(){
 const records=[],byGroup=new Map(),columns=docks.map(()=>Array.from({length:18},()=>[]))
 const point=(b,i)=>[docks[b]+(i%9-4)*.115,zRack+.068*(i<9?1:-1)]
 const overlap=(a,b,q)=>q.start<b&&q.end>a
 // Inbound users face north. Outbound users retrieve the same slot
 // from the opposite face. Reserve a shoulder-width sweep on each face.
 function when(x,n,t,face,duration){
  let occupied=[]
  for(const r of records){
   const dx=(r.x-x)*(face?1:-1)
   if(dx<=-.65-(r.n-1)*.67||dx>=.65+(n-1)*.67)continue
   if(!face)occupied.push(r.busy[0])
   if((r.reverse?0:1)===face)occupied.push(r.busy[1])
  }
  occupied.sort((a,b)=>a[0]-b[0])
  for(const [l,h] of occupied){
   if(t+duration+.71<=l)break
   if(t<h+.71)t=h+.712
  }
  return t
 }
 function enter(r,id,n,link){
  const tail=link.at(-1),zone=[302.95,35.7,.29]
  r.path(link.slice(0,-1),5.6)
  // Outdoor parking approaches along the outside edge of the porch.
  const init=r.t
  let pick=null
  for(let b=0;b<docks.length;b++){
   for(let i of [4,2,6,0,8,3,5,1,7,13,11,15,9,17,12,14,10,16]){
    const [x,z]=point(b,i),p=[x-.185,zRack+.455,.29]
    const first=r.mode==='OUT'?[310,35.7,.29]:zone
    const near=[p[0],35.7,.29]
    let a=r.t+(hypot(first[0]-r.p[0],first[1]-r.p[1])+abs(first[0]-p[0]))/5.6
    const d=hypot(near[0]-p[0],near[1]-p[1])/2.5
    let at=a+d
    const rows=columns[b][i]
    if(rows.some(v=>overlap(at,at+188,v)))continue
    if(pick&&at-init+.28*abs(x-303)>pick.score)continue
    at=when(x,n,at,0,6.1)
    const score=at-init+.28*abs(x-303)+(.15*((b+id)%3))+(i>8?.09:0)
    if(!pick||score<pick.score)pick={id,n,b,i,x,z,first,near,p,a,at,d,score}
   }
  }
  if(!pick){r.weatherFull=true;r.go(tail,5.6);return}
  const o=r.weather35=pick
  r.path([o.first,o.near],5.6).wait(o.at-o.a-o.d,'porchQueue',PI)
  r.go(o.p,2.5,'underEave')
  o.start=r.t
  r.wait(6.1,'weatherIn',PI)
  o.left=r.t;o.busy=[[o.start-.7,r.t+.66]]
  // Return around the aisle end. Do not cut through a rack.
  const gate=o.x<303?302.32:303.56
  r.path([[gate,zRack+.48,.29],[gate,33.28,.29],tail],3.6,'porchIn')
 }
 function exit(r){
  if(r.weatherFull)return false
  const o=r.weather35;if(!o)return true
  const gate=o.x<303?302.32:303.56
  r.go([gate,33.28,.29],3.6,'porchOut')
  const out=[o.x+.185,zRack-.455,.29]
  const before=[out[0],32.77,.29]
  const d=(out[1]-before[1])/2.5
  const soon=r.t+Math.hypot(r.p[0]-out[0],r.p[1]-before[1])/3.6+d
  const at=when(o.x,o.n,soon,1,4.82)
  // Overflow only. Compare both real walking lengths before choosing a face.
  const south=[gate,zRack+.48,.29]
  const extra=(Math.hypot(south[0]-o.p[0],south[1]-o.p[1])+south[1]-r.p[1])/3.6
  const next=at-soon>3?when(o.x,o.n,r.t+extra,0,4.82):Infinity
  o.reverse=next+.82<at
  if(o.reverse){
   r.wait(next-r.t-extra,'porchOutQueue',0)
   r.path([south,o.p],3.6,'porchOut')
  }else{
   r.go(before,3.6,'porchOut').wait(at-soon,'porchOutQueue',0)
   r.go(out,2.5,'porchOut')
  }
  o.back=r.t;r.wait(4.82,'weatherOut',o.reverse?PI:0)
  o.end=r.t;o.busy.push([o.back-.7,o.end+.7])
  if(columns[o.b][o.i].some(v=>overlap(o.start,o.end,v)))return false
  if(o.reverse)r.go(o.near,2.5,'outOfEave')
  else r.path([[gate,zRack-.48,.29],[gate,zRack+.56,.29],o.near],3.6,'outOfEave')
  return true
 }
 function commit(r,g){
  const o=r.weather35;if(!o)return
  o.actor=g.members[0].id;o.color=palette[(g.number*31+1)%palette.length]
  o.rackAt=o.start+5.76;o.takeAt=o.back+.274
  records.push(o);byGroup.set(g.id,o);byGroup.set(g.number,o);columns[o.b][o.i].push(o)
 }
 return {enter,exit,commit,records,byGroup,columns}
}

const add=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]],sub=(a,b)=>add(a,b,-1)
const mul=(a,t)=>[t*a[0],t*a[1],t*a[2]],lerp=(a,b,t)=>add(a,sub(b,a),t)
const norm=a=>hypot(a[0],a[1],a[2]),unit=a=>mul(a,1/(norm(a)||1))
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],Y=[0,1,0],X=[1,0,0],Z=[0,0,1]
const world=(q,x,y,z)=>[q.x+x*cos(q.yaw)+z*sin(q.yaw),y+(q.lift||0),q.z-x*sin(q.yaw)+z*cos(q.yaw)]
// One growing, retained primitive buffer. No object per leaf, rib, or droplet.
function ink(T,S,name){
 let geometry,mesh,pc,cc,pos,colors,at=0,cap=0,scale=1,linear=true
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
 const palette=[new Map,new Map]
 function grow(){
  const next=cap?cap*2:6144
  const n=new T.BufferGeometry(),p=new Float32Array(next*3),c=new Float32Array(next*3)
  if(pos){p.set(pos);c.set(colors)}
  pos=p;colors=c
  pc=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);cc=new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage)
  n.setAttribute('position',pc);n.setAttribute('color',cc)
  if(!mesh){mesh=new T.Mesh(n,mat);mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;S.add(mesh)}
  else{mesh.geometry=n;geometry.dispose()}
  cap=next;geometry=n
 }
 function tri(a,b,c,h,s=1){
  if(at+3>cap)grow()
  const cache=palette[+linear]
  let rgb=cache.get(h)
  if(!rgb){
   rgb=new T.Color(h)
   if(linear)rgb.convertSRGBToLinear()
   cache.set(h,rgb)
  }
  const v=s*scale,i=at*3
  pos.set(a,i);pos.set(b,i+3);pos.set(c,i+6)
  for(let n=i;n<i+9;n+=3){
   colors[n]=rgb.r*v;colors[n+1]=rgb.g*v;colors[n+2]=rgb.b*v
  }
  at+=3
 }
 function quad(a,b,c,d,h,s=1){tri(a,b,c,h,s);tri(a,c,d,h,s)}
 function box(p,w,h,d,c,yaw=0){
  const x=[cos(yaw)*w/2,0,-sin(yaw)*w/2],z=[sin(yaw)*d/2,0,cos(yaw)*d/2],bottom=add(p,Y,-h/2)
  const row=[add(add(bottom,x),z),add(sub(bottom,x),z),sub(sub(bottom,x),z),sub(add(bottom,x),z)]
  const top=row.map(a=>add(a,Y,h))
  quad(...top,c,1.08);quad(...row,c,.52)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(row[i],row[j],top[j],top[i],c,[.87,.63,.78,.72][i])}
 }
 function rod(a,b,r,h,n=6,R=r){
  const d=unit(sub(b,a)),x=unit(cross(d,abs(d[1])>.93?X:Y)),y=cross(x,d)
  let u=add(a,x,r),v=add(b,x,R)
  for(let i=1;i<=n;i++){
   const f=tau*i/n,j=add(mul(x,cos(f)),y,sin(f)),k=add(a,j,r),l=add(b,j,R)
   quad(u,v,l,k,h,.8+.2*cos(f-.8));u=k;v=l
  }
 }
 function patch(p,w,d,h,angle=0,n=11){
  const v=add(p,[cos(angle)*w,0,sin(angle)*w])
  let a=v
  for(let i=1;i<=n;i++){
   let z=tau*i/n,x=w*cos(z),b=d*sin(z),u=add(p,[x*cos(angle)-b*sin(angle),0,b*cos(angle)+x*sin(angle)])
   tri(p,u,a,h);a=u
  }
 }
 // Folded umbrellas have only nine colour variants. Retain their exact
 // topology, including the hook and cover. Clear once per lighting change.
 const stamps=new Map();let lighting
 function stored(p,h){
  let u=stamps.get(h)
  if(!u){
   const start=at
   setWeatherGear({tri,quad,rod},[0,0,0],0,1,h,0,PI)
   u={p:pos.slice(start*3,at*3),c:colors.slice(start*3,at*3),n:at-start}
   at=start;stamps.set(h,u)
  }
  while(at+u.n>cap)grow()
  colors.set(u.c,at*3)
  for(let i=0,j=at*3;i<u.p.length;i+=3,j+=3){
   pos[j]=p[0]+u.p[i];pos[j+1]=p[1]+u.p[i+1];pos[j+2]=p[2]+u.p[i+2]
  }
  at+=u.n
 }
 // 모양은 같고 자리만 다른 것(편 우산): 처음 한 번 원점에 만든 점을 옮겨 씀(12/30: 우산 하나에 막대 30개를 매 장 새로 깎아 한 장 4 ms 였음)
 function moved(key,p,draw){
  let u=stamps.get(key)
  if(!u){const start=at;draw();if(stamps.size>240)stamps.clear();u={p:pos.slice(start*3,at*3),c:colors.slice(start*3,at*3),n:at-start};at=start;stamps.set(key,u)}
  while(at+u.n>cap)grow()
  colors.set(u.c,at*3);const q=u.p,x=p[0],y=p[1],z=p[2]
  for(let i=0,j=at*3,n=u.n*3;i<n;i+=3,j+=3){pos[j]=x+q[i];pos[j+1]=y+q[i+1];pos[j+2]=z+q[i+2]}
  at+=u.n
 }
 // 빗물 고리 하나(여섯 모): 네모 여섯을 바로 적음
 const HX=Array.from({length:7},(_,i)=>cos(PI/3*i)),HY=Array.from({length:7},(_,i)=>sin(PI/3*i))
 function ripple(x,y,z,u,v,h,s){
  while(at+36>cap)grow()
  tri([0,0,0],[0,0,0],[0,0,0],h,s);at-=3;const i0=at*3,r=colors[i0],g=colors[i0+1],b=colors[i0+2];let j=i0
  const put=(k,e)=>{pos[j]=x+e*HX[k];pos[j+1]=y;pos[j+2]=z-e*HY[k];colors[j]=r;colors[j+1]=g;colors[j+2]=b;j+=3}
  for(let i=0;i<6;i++){put(i,u);put(i+1,u);put(i+1,v);put(i,u);put(i+1,v);put(i,v)}
  at+=36
 }
 // 날씨만 그대로면 늘 똑같은 것(문 앞 매트·우산꽂이·다리)은 처음 만든 점을 베껴 씀(12/27). 이름(key)에 모양을 바꾸는 값을 모두 넣을 것
 let row46='',last46='',skip46=0
 function keep(key,draw){
  if(G.ANS_LAG47===false)return draw()
  let u=stamps.get(key);row46+=key+'|'
  if(!u){const start=at;draw();if(stamps.size>240)stamps.clear();stamps.set(key,{p:pos.slice(start*3,at*3),c:colors.slice(start*3,at*3),n:at-start});return}
  while(at+u.n>cap)grow()
  pos.set(u.p,at*3);colors.set(u.c,at*3);at+=u.n
 }
 // 여기까지 지난 장과 같은 것을 같은 차례로 놓았으면 그 앞은 견주지도 올리지도 않음
 function settled(calm=true){skip46=calm&&row46&&row46===last46?at*3:0;last46=calm?row46:''}
 function begin(j,output){
  row46='';skip46=0
  const key=j+'_'+output
  if(lighting!==key){lighting=key;stamps.clear();last46=''}
  linear=output===T.sRGBEncoding;scale=linear?[1,.75,.44][j]||1:[1,.91,.76][j]||1;at=0}
 // 매 장 새로 만들지만 거의 그대로라, 지난번에 올린 것과 달라진 토막만 올림
 let sentP,sentC,sentG
 function send(attr,now,old,n){
  let a=skip46,b=n;while(a<b&&now[a]===old[a])a++;while(b>a&&now[b-1]===old[b-1])b--
  if(a===b)return
  for(let i=a;i<b;i++)old[i]=now[i]
  const r=attr.updateRange;if(attr.wait46){if(r.count<0)return /* 온 것이 아직 안 올라감 */;const e=Math.max(b,r.offset+r.count);a=Math.min(a,r.offset);b=e} // 아직 안 올라간 토막이 있으면 합침
  r.offset=a;r.count=b-a;attr.needsUpdate=true;attr.wait46=attr.version
 }
 function end(){
  if(!mesh)return 0
  mesh.visible=!!at;geometry.setDrawRange(0,at)
  if(at){
   if(sentG!==geometry||G.ANS_CALC46===false){sentG=geometry;sentP=pos.slice();sentC=colors.slice();for(const q of[pc,cc]){q.updateRange.offset=0;q.updateRange.count=-1;q.needsUpdate=true;q.wait46=1;q.onUpload(function(){this.wait46=0})}}
   else{send(pc,pos,sentP,at*3);send(cc,colors,sentC,at*3)}
  }
  return at/3
 }
 return {begin,end,keep,moved,ripple,settled,tri,quad,rod,box,patch,stored,dispose(){stamps.clear();if(mesh){mesh.removeFromParent();geometry.dispose()}mat.dispose()}}
}
// Right hand 11, left hand 14. Keep shoulder origins, measured bone lengths,
// original elbow pole side and grip convention of staff6. Matrices are 3x4.
const get=(B,n,i=3)=>[B[n+i],B[n+4+i],B[n+8+i]]
function put(B,j,a,b){
 const d=sub(b,a),dir=unit(d),x=unit(sub(X,mul(dir,dir[0]))),z=cross(dir,x)
 for(let k=0;k<3;k++)B.set([x[k],d[k],z[k],a[k]],j+4*k)
}
function arm(batch,i,a,left,goal,amount=1){
 const B=batch.matrices,j=288*i+(left?12:9)*12,hand=j+24
 const palm=()=>add(get(B,hand),get(B,hand,1),.56)
 if(amount<=0)return palm()
 const A=get(B,j),side=left?1:-1
 const l=norm(get(B,j,1)),r=norm(get(B,j+12,1))
 if(!l||!r)return palm()
 const yaw=a.ra||0,F=[sin(yaw),0,cos(yaw)],H=[cos(yaw),0,-sin(yaw)]
 const hit=lerp(palm(),goal,amount),u=unit(sub(hit,A)),p=add(A,u,min(norm(sub(hit,A)),l+r+.066))
 const handDir=unit(add(add(u,F,.53),Y,-.03))
 let wrist=add(p,handDir,-.077)
 const d=unit(sub(wrist,A)),m=min(l+r-.001,max(abs(l-r)+.005,norm(sub(wrist,A))))
 wrist=add(A,d,m)
 const proj=(l*l-r*r+m*m)/(2*m)
 const bent=unit(cross(d,cross(add(add(mul(H,.61*side),Y,-.85),F,-.36),d)))
 const elbow=add(add(A,d,proj),bent,sqrt(max(0,l*l-proj*proj)))
 put(B,j,A,elbow);put(B,j+12,elbow,wrist)
 put(B,hand,wrist,add(wrist,handDir,.137))
 const per=batch.models?.[a.body6]?.u?.per?.value
 if(per?.image?.data){per.image.data[i*24+(left?7:6)]=amount*.88;per.needsUpdate=true}
 return palm()
}
function setWeatherGear(g,handle,op,sack,color,angle,lean,scale=1){
 const {rod,tri,quad}=g,steel=0x89989e,char=0x282c31
 const ax=[sin(lean)*cos(angle),cos(lean),sin(lean)*sin(angle)],U=[-sin(angle),0,cos(angle)],V=cross(ax,U)
 const point=(a,r,y)=>add(add(add(handle,ax,y),U,r*cos(a)),V,r*sin(a))
 const h=.52+.38*op,top=point(0,0,h)
 rod(point(0,0,-.072),top,.0105,steel)
 rod(point(0,0,-.085),point(0,0,.075),.019,char,8)
 let old=point(0,0,-.07)
 for(let i=1;i<=5;i++){
  const a=PI*i/5,p=point(0,.042*(1-cos(a)),-.07-.044*sin(a));rod(old,p,.011,char,4);old=p
 }
 rod(top,point(0,0,h+.042),.012,char)
 const radius=(.046+(.65*scale-.046)*op)
 const ring=(i,t)=>point(i*tau/20,radius*t*(i%2?.964:1),h-(t*t*.226+t*.071)*op-(1-op)*t*.455-(i%2?.006:0))
 const slide=point(0,0,h-.46)
 for(let j=0;j<20;j++){
  const d=ring(j,.57),e=ring(j+1,.57),f=ring(j,1),k=ring(j+1,1)
  const tone=(j%2?.94:1.06)*(.88+.15*cos(j*tau/20+angle))
  tri(top,d,e,color,tone*1.08);quad(d,e,k,f,color,tone*.89)
  if(j%2===0&&op>.025){
   rod(slide,d,.0045,char,3);rod(d,f,.0038,char,3)
   rod(f,add(f,Y,-.014),.006,steel,3)
  }
  quad(f,k,add(k,Y,-.01),add(f,Y,-.01),0xeddac0,.88)
 }
 // Sleeve slides up around a collapsed umbrella. Colour remains legible under the film.
 if(sack>0){
  const m=h-.485+.555*sack
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=(i+1)*PI/6,t=h-.485
   const p=(f,y)=>point(f,.057*(1-.64*((y-t)/.555)),y)
   quad(p(a,t),p(b,t),p(b,m),p(a,m),i%3===0?0xe1eff8:0xabbfcb,i%2?.9:.77)
  }
  rod(point(0,0,m-.008),point(0,0,m),.057*(1-.64*sack),0xeaf4f4,9)
 }
}

function rack(g,station,w,t){
 const {box,quad,rod,tri}=g,h=slab,z=zRack,x=station
 const ink=0x273b43,copper=0xb38a57
 box([x,h+.06,z],1.106,.074,.297,ink)
 box([x,h+.108,z],1.042,.024,.261,0x617982)
 for(const d of [-1,1]){
  box([x+d*.54,h+.32,z],.036,.56,.3,ink)
  box([x+d*.54,h+.61,z],.045,.035,.31,copper)
  for(let k=0;k<2;k++)box([x,h+.49-.315*k,z+d*.138],1.063,.051-.019*k,.019,k?ink:copper)
 }
 for(let i=1;i<9;i++)box([x+.115*(i-4.5),h+.482,z],.009,.02,.272,ink)
 box([x,h+.48,z],1.071,.018,.011,ink)
 // Wrapped sleeve dispenser and a wind ribbon tied to its mast.
 const side=x>303?1:-1,base=[x+.534*side,h,z-.1]
 rod(base,add(base,Y,1.35),.017,copper)
 box(add(base,Y,.87),.152,.41,.14,0xe1e4df)
 box(add(base,Y,1.07),.161,.025,.15,ink)
 box(add(base,Y,.843),.084,.24,.146,0x82a1b7)
 const u=w.speed/6
 let near=add(base,Y,1.34),down=add(near,Y,-.095)
 for(let i=1;i<8;i++){
  const ph=t*5.1-i*.91+x
  const p=add(near,[(.018+.031*u)*cos(w.angle),-.034*(1-clamp(u))+.015*sin(ph),.022*sin(w.angle+ph*.75)])
  const q=add(p,Y,-.098+.007*i);quad(near,p,q,down,i===2?0xffe8b4:0xbe5438);near=p;down=q
 }
}
// Handle positions are measured at the centre of the palm, not the wrist.
// The folded shaft turns towards the ground, slides inside the cover and
// settles in its reserved slot. Its owner uses the inverse motion on leaving.
function transit(o,m){
 const coming=m<o.left,progress=coming?(m-o.start)/6.1:1-(m-o.back)/4.82
 const u=clamp(progress)
 const canopy=1-step(u,.08,.35),turn=step(u,.36,.60),wrap=step(u,.59,.80)
 return {coming,u,canopy,turn,wrap,reach:step(u,.67,.89),release:step(u,.88,.94)}
}
function carrier(g,w,t,o,a,B,i,m){
 const q=a.trip33
 const po=transit(o,m),{u,reach,release}=po
 const turn=w.rain?po.turn:1,wrap=w.rain?po.wrap:1,canopy=w.rain?po.canopy:0
 const atRack=m>=o.rackAt&&m<o.takeAt
 const width=o.n>1?1.16:1,tilt=w.wind?.21:.07+.008*w.speed
 const lean=tilt+.026*sin(t*3+q.id)
 const forward=world(q,-.232,.996+.197*canopy+.093*sin(PI*turn),.31+.059*turn)
 const slot=[o.x,slab+.704,o.z],high=[o.x,slab+1.036,o.z+.033]
 const goal=lerp(forward,high,reach)
 if(q.index||atRack&&u>.95)return
 const hide=q.act==='stepOut'||q.act==='stepOff'?step(q.u,.1,.88):q.act==='enterCar'||q.act==='stepOn'?1-step(q.u,.06,.76):1
 const open=canopy*hide
 const palm=arm(B,i,a,false,goal,1)
 if(u>.068&&u<.88&&!q.bag){
  const v=step(u,.068,.22)*(1-step(u,.745,.88))
  const grip=add(palm,Y,(.10+.12*(1-turn))*(1-wrap)-.27*wrap)
  arm(B,i,a,true,grip,v*.93)
 }
 if(atRack||hide<=0)return
 const p=lerp(palm,slot,release)
 const leanDir=(PI+q.yaw)*(1-release)
 setWeatherGear(g,p,open,wrap,o.color,leanDir,lean*open+PI*(1-hide*(1-turn)),width)
}
function shake(g,w,t,o,a,b,i,m){
 const q=a.trip33,down=clamp((m-o.start)/6.1)
 const exit=m>=o.end
 const snow=exit?clamp((m-o.end)/4):1-step(down,.09,.7)
 const off=i*288
 for(const s of [0,1]){
  const n=off+(s===0?9:12)*12
  const shoulder=get(b.matrices,n),foot=get(b.matrices,off+(s?8:5)*12)
  const tp=step(down,.08+.19*s,.13+.19*s)*(1-step(down,.28+.19*s,.37+.19*s))
  const target=add(get(b.matrices,off+(s===0?12:9)*12),Y,-.078-.16*step(down,.13+.19*s,.28+.19*s))
  if(tp>0)arm(b,i,a,!!s,add(target,[.097*sin(q.yaw),0,.104*cos(q.yaw)]),tp)
  const kick=sin(PI*step(down,.51+.164*s,.67+.164*s))
  if(kick>.0001){
   const hip=get(b.matrices,off+(s?6:3)*12),knee=get(b.matrices,off+(s?7:4)*12)
   const move=[.089*sin(q.yaw)*kick,.088*kick,.089*cos(q.yaw)*kick]
   const k=add(knee,[.112*sin(q.yaw)*kick,.017*kick,.112*cos(q.yaw)*kick])
   put(b.matrices,off+(s?6:3)*12,hip,k);put(b.matrices,off+(s?7:4)*12,k,add(foot,move))
   for(let j=0;j<3;j++)b.matrices[off+(s?8:5)*12+3+4*j]+=move[j]
  }
  const fall=(p,n,u)=>{
   const u0=clamp(u),tag=sin(n*36+q.id)
   if(u>=1&&snow<.01)return
   const gap=add(p,[(.206*u0+.07*tag)*(s?1:-1),-.64*u0*u0,.06*tag+.119*u0])
   if(gap[1]<slab+.024)return
   const size=.021*(1-.9*u0)*(exit?snow:1)
   g.box(gap,size*1.6,size,size,0xf5fbff,n)
  }
  for(let n=0;n<4;n++){
   fall(add(shoulder,Y,.078+.017*sin(n*11)),n,exit?0:(down-.19-.18*(1-s)-n*.014)*3.3)
   fall(add(world(q,0,0,.1),[foot[0]-q.x,foot[1]-(q.lift||0)-.021,foot[2]-q.z]),n+6,exit?0:(down-.55-.164*s-n*.012)*5.5)
  }
 }
}
function mat(g,x,z,h,u){
 const w=1.92,l=1.44,y=h+.013
 if(u>.001){
  g.box([x,y,z+l*(u-1)/2],w,.022,l*u,0x21363e)
  for(let i=-11;i<=11;i++)g.box([x+.079*i,y+.013,z+l*(u-1)/2],.061,.008,l*u*.975,0x46595c)
  for(let i of [-1,1])g.box([x+.93*i,y+.014,z+l*(u-1)/2],.014,.006,l*u,0xa78f66)
 }
 if(u<.999){
  const r=.022+sqrt(1-u)*.088
  g.rod([x-w/2,y+r,z-l/2+u*l],[x+w/2,y+r,z-l/2+u*l],r,0x3b5257,12)
 }
}
function sign(g,x,h,z){
 const {box,quad,rod,tri}=g,c=0xffbc27,dark=0x302c25
 for(const s of [-1,1]){
  const v=(u,t)=>[x+u,h+t,z+s*(.165-.24*t)]
  quad(v(-.176,.04),v(.176,.04),v(.137,.581),v(-.137,.581),c)
  for(const yy of [.119,.151])quad(v(-.111,yy),v(.111,yy),v(.111,yy+.016),v(-.111,yy+.016),dark)
  for(let d of [-1,1])box([x+d*.142,h+.025,z+s*.153],.07,.05,.046,dark)
  const p=(x,y)=>add(v(x,y),Z,s*.009)
  tri(p(-.126,.229),p(.126,.229),p(0,.462),dark)
  const f=(x,y)=>add(p(x,y),Z,s*.004)
  tri(f(-.095,.248),f(.095,.248),f(0,.424),c)
  const b=(u,y)=>add(f(u,y),Z,s*.007)
  for(const [l,t,r,k]of [[-.025,.346,.02,.294],[.016,.294,.063,.315],[.011,.291,-.065,.268],[-.018,.335,.033,.362]])rod(b(l,t),b(r,k),.009,dark,4)
  rod(b(-.029,.361),add(b(-.029,.361),Z,s*.01),.018,dark,6)
 }
 box([x,h+.533,z],.15,.044,.103,dark)
 box([x,h+.592,z],.332,.027,.082,c)
}

// The janitors are actors in the same precise staff batch as the store staff.
// First spread the runner, then carry the folding board to its outer edge.
// The snow shovel travels along the side apron, not through the entrance.
function janitor(k,m,j){
 const inside=k==='1F',h=inside?.036:slab,door=j?303.35:296.6
 const start=504+j*11,dir=j?1:-1
 const z=inside?28.91:32.13
 const matU=step(m,start+1,start+6),board=step(m,start+9,start+14)
 const x0=door+dir*1.42,x1=x0+dir*1.19
 const turn=step(m,start+6,start+9)
 const x=mix(x1,x0,board),zp=z+1.13-.46*board
 const st={h,inside,matU,board,x0,x1,x,z,door,dir,zp,start,j}
 // Duplicate exterior and interior attendants have different station IDs.
 const boardX=x,boardZ=zp+.29
 const p=step(m,start-3,start)
 const depart=step(m,start+14,start+18)
 let ax=mix(door,boardX,turn)+dir*(.29*turn+2.42*depart)
 let az=mix(z-1.23+1.44*matU,boardZ-.39,turn)
 const yaw=-dir*PI*.5*turn+dir*PI*depart
 const act={id:93600+2*(inside?1:0)+j,k,body:'clean',staff:true,act:'runner35',x:ax,z:az-.34*(1-p),yaw,walk:m<start+14||depart>.28,sitting:.21*(1-turn)+.21*board*(1-depart),lift:inside?0:slab,run35:st}
 return {...st,ax,az,turn,depart,boardX,boardZ,act,live:m>=start-3&&m<start+18}
}
function winter(m){
 const t=m/2.4,cycle=t/9.5,u=cycle-floor(cycle),flip=floor(cycle)%2
 const work=step(u,0,.51),lift=step(u,.51,.61)*(1-step(u,.64,.79))
 const back=step(u,.64,.99)
 const turn=-cos(cycle*PI)
 const q={x:294.3-1.18*(work-back),z:37.75+.50*turn,angle:-PI/2,work,lift,back,u,turn}
 q.person={id:93608,k:'OUT',body:'clean',act:'shovel35',staff:true,yaw:q.angle,x:q.x,z:q.z,lift:slab,
   walk:u>.08&&u<.46||u>.71&&u<.98,sitting:.18+.19*(1-lift),snow35:q}
 return q.person
}
function station(g,r,m){
 const {z,h,door,matU,board,boardX,boardZ,start}=r
 const begin=step(m,start-4,start)
 if(begin>0)mat(g,door,z,h,matU)
 const n=step(m,start+8,start+10)*(1-step(m,start+12,start+14))
 // Flat storage before the first shift, then opened in the staff hand.
 if(m>start-3)sign(g,boardX,h+.454*n,boardZ)
 for(let i=0;i<11;i++){
  const off=(i*7)%11
  const x=door+sin(i*37)*.86,d=z+(r.inside?-.9:.86)+sin(i*63)*.12
  g.patch([x,h+.003,d],.041+off*.009,.048+.005*i,0x77858b,i*.82,7)
 }
 // Held to the edge and outside the central clearway.
 if(!r.inside){
  for(let i=0;i<7;i++){
   const zx=z+3.91+i*.324,p=[door+.16*cos(i*PI),h+.004,zx]
   g.patch(p,.055,.105,0x818b90,.1,8)
   g.patch(add(p,Z,.129),.049,.035,0x707e85,.11,7)
  }
 }
}
function worker(g,a,q,b,i,m,w){
 const r=q.run35
 if(r){
  const {door,z,matU:u,turn,h,dir,boardX,boardZ,start}=r
  if(turn<.4){
   const edge=[door,h+.084,z-.72+1.44*u]
   const grip=world(q,0,h+.908-(q.lift||0),.29)
   const hold=1-step(turn,0,.4)
   if(u<1||hold>0){
    g.rod(edge,grip,.018,0xc0c7c6)
    g.rod(add(grip,X,-.226),add(grip,X,.226),.018,0x25444a)
    for(let side of [-1,1])arm(b,i,a,side===1,add(grip,X,side*.16),hold)
   }
  }else{
   const raised=step(m,start+8,start+10)*(1-step(m,start+12,start+14))
   const grab=step(m,start+7.8,start+9.3)*(1-step(m,start+13,start+14.3))
   if(grab)arm(b,i,a,dir>0,[boardX,h+.59+.454*raised,boardZ],grab)
  }
  return
 }
 const s=q.snow35
 const blade=world(q,0,.016+s.lift*.27,.79)
 const hand=world(q,.11,1.086+s.lift*.105,.22)
 const mid=lerp(hand,blade,.28)
 const p=arm(b,i,a,true,hand)
 const end=add(p,sub(blade,p),1.02)
 const q2=arm(b,i,a,false,mid)
 const axis=lerp(p,end,.28)
 g.rod(p,end,.018,0xb18558,8)
 g.rod(add(p,Z,-.125),add(p,Z,.125),.022,0x324048)
 g.rod(axis,q2,.016,0x343d42)
 for(let j=0;j<6;j++){
  const at=(n,d)=>add(blade,[n*.051-.145,n*n*.006,d])
  g.quad(at(j,-.306),at(j,.306),at(j+1,.306),at(j+1,-.306),0x237b9a,.88+.031*j)
 }
 g.box(add(blade,X,-.145),.02,.017,.618,0xcfd9d7)
 for(let j=0;j<18;j++){
  const drop=step(s.u,.555,.72)
  let base=add(blade,[sin(j*81)*.055,.042,.24*cos(j*12.7)])
  let target=[291.94+.106*sin(j*8),slab+.09+.022*(j%3),s.z+.35*cos(j)]
  const z=lerp(base,target,drop)
  z[1]+=.32*sin(drop*PI)
  let scale=.045+.045*step(s.u,0,.5)
  g.box(z,.102,scale,.084,0xecf4f7,j)
 }
}
function apron(g,w,m){
 const h=slab
 if(w.snow){
  for(let d of [-1,1])for(let i=0;i<46;i++){
   const x=300+d*(8.09+.22*sin(3*i)),z=35+.24*i
   g.patch([x,h+.007,z],.28+.4*sin(i)**2,.24+.48*cos(i)**2,i%2?0xf9fbff:0xdbebf2,i)
   if(i<19)g.box([x,h+.041,z],.37,.086+.05*sin(i),.36,0xe7f1f4,i)
  }
 }else if(w.rain){
  for(let i=0;i<31;i++){
   const p=[291.1+(i*11.871)%17.9,h+.005,35.34+(i*9.14)%6.64]
   const u=(m*.73+i*.341)%1
   g.patch(p,.24+.29*abs(sin(i)),.12+.082*abs(cos(i)),i%3?0x879ba6:0x788790,i)
   g.patch(add(p,Y,.0008),.125+.071*abs(cos(i)),.016+.014*sin(i),0xb4c4cb,i)
   for(let j=0;j<5;j++){
    const o=j*1.1+.8*sin(i)
    g.rod(add(p,[u*.105*cos(o),.003,u*.105*sin(o)]),add(p,[u*.105*cos(o+.76),.003,u*.105*sin(o+.76)]),.004*(1-u),0xdcf0f5,3)
   }
  }
 }
}
// Coordinates are local to each car. +Z forward, shaft rotation and blade
// endpoints follow the same body yaw and pitch, including the bus.
const glass={
 k5:[1.86,1.445,4.905,.93,1.18,.27,1.393],
 avante:[1.825,1.42,4.71,.92,1.16,.25,1.37],
 morning:[1.595,1.485,3.595,.912,.975,.25,1.433],
 bus:[2.5,3.22,11.95,1.14,5.82,5.65,2.51]
}
function wipes(g,c,m,w,sz=null,work=false){
 if(!w.wet||c.key==='bike'||c.parked||c.act==='park'||c.state==='bay'||c.y<-.19)return false
 const a=glass[c.key],wide=sz?.[0]||a?.[0]||1.83
 const len=(work?sz?.[1]:sz?.[2])||c.length||a?.[2]||4.75
 const tall=work?min(3.65,max(2.35,len*.32)):sz?.[1]||a?.[1]||1.54
 const z0=a?.[4]??len*(work?.464:.235),y0=a?.[3]??tall*(work?.41:.637)
 const z1=a?.[5]??len*(work?.446:.063),y1=a?.[6]??tall*(work?.76:.954)
 const yaw=c.yaw||0,co=cos(yaw),si=sin(yaw),ca=cos(c.pitch||0),sa=sin(c.pitch||0)
 function at(x,y,z){
  const d=z*ca-y*sa
  return [c.x+x*co+d*si,(c.y??c.lift??0)+.018+y*ca+z*sa,c.z+d*co-x*si]
 }
 const sweep=1.22*(.5-.5*cos((m+(c.group||0)*.1)*(w.snow?2.66:4.17)))
 for(let k=0;k<2;k++){
  const f=sweep+.153+k*.044,x=wide*(k?.084:-.279)
  const pane=(d,extra=0)=>{
   const h=d*sin(f),t=h/hypot(y1-y0,z1-z0),q=x+cos(f)*d
   return at(q,mix(y0,y1,t)+.023+extra-.052*(q/wide)**2,mix(z0,z1,t)+.027-.23*(q/wide)**2)
  }
  g.rod(pane(0),pane(.241*wide,.022),.013,0x41474c,5)
  g.rod(pane(.098*wide),pane(.362*wide),.017,0x182329,5)
 }
 return true
}

function view(A,T){
 const J=A.journey,D=J?.rainTrip,S=new T.Scene(),g=ink(T,S,'기상 35 / 정문과 외부')
 const vp=new T.Matrix4(),fr=new T.Frustum(),s=new T.Sphere(new T.Vector3(),1)
 const visible=(x,y,z,r)=>{s.center.set(x,y,z);s.radius=r;return fr.intersectsSphere(s)}
 const report={},owned=new Set()
 let last=null
 function reset(){last=null;owned.clear()}
 function sync(m,w){
  if(!D)return
  if(last!==null&&m<last-.001)reset()
  last=m
  if(w.rain)for(const r of D.records)if(m>=r.start&&m<r.takeAt)owned.add(r)
 }
 function before(k,m,list){
  if(k!=='OUT'&&k!=='1F')return
  const w=now()
  if(!w.wet)return
  for(let i=0;i<2;i++){
   const r=janitor(k,m,i)
   if(r.live)list.push(r.act)
  }
  if(k==='OUT'&&w.snow&&m>=367&&m<1200)list.push(winter(m))
 }
 function build(k,m,draw,batch,camera,output){
  const w=now(),sec=m/2.4
  sync(m,w)
  report.k=k;report.umbrellas=report.sleeves=report.staff=report.wipers=report.held=report.blown=0
  g.begin(A.state().sky,output)
  if(k!=='OUT'&&k!=='1F'){report.tri=g.end();return report}
  camera.updateMatrixWorld();fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  if(w.wet){
   for(let i=0;i<2;i++){
    const r=janitor(k,m,i)
    if(visible(r.door,1,r.z,4.4))station(g,r,m)
   }
  }
  if(k==='OUT'){
   if(visible(300,1,35,15)){
    if(w.wet)apron(g,w,m)
    for(let x of docks)if(visible(x,1,zRack,1.6))rack(g,x,w,sec)
    if(D&&owned.size)for(const r of owned){
     if(m>=r.rackAt&&m<r.takeAt&&visible(r.x,.95,r.z,.9)){
      g.stored([r.x,slab+.704,r.z],r.color)
      report.sleeves++
     }
    }
   }
   if(w.wet&&J)for(let car of J.cars){
    const c=J.carAt(car,m)
    if(c?.k==='OUT'&&visible(c.x,c.lift+1,c.z,c.key==='bus'?7:3.6)&&wipes(g,c,sec,w))report.wipers++
   }
   if(w.wind&&visible(300,1,36,13)){
    // Seeded leaves and blown petals dodge the closed facade.
    for(let j=0;j<32;j++){
     const p=(sec*(.133+j%9*.004)+j*.653)%1,x=288+24*p
     const y=.34+abs(sin(sec*4+j*3.78))**4*.154,z=35.2+(j*2.21)%6+.33*sin(2*sec+j)
     const c=[0xffd4db,0x577c3e,0xb86226,0x8f6945][seasons.indexOf(w.season)]
     const v=add([x,y,z],[.037,.021*sin(9*sec+j),.044*cos(j+sec*5)])
     g.tri(v,[x-.049,y,z-.013],[x-.02,y+.043,z],c);report.blown++
    }
   }
  }
  for(let i=0;i<draw.length;i++){
   const a=draw[i],q=a.trip33
   if(!q)continue
   if(q.run35||q.snow35){worker(g,a,q,batch,i,m,w);report.staff++;continue}
   if(k!=='OUT'||!D)continue
   const o=D.byGroup.get(q.group)
   if(!o)continue
   if(w.rain||owned.has(o)){
    carrier(g,w,sec,o,a,batch,i,m)
    if(!q.index&&(m<o.rackAt||m>=o.takeAt)){report.umbrellas++;report.held++}
   }else if(w.snow)shake(g,w,sec,o,a,batch,i,m)
  }
  if(batch?.data&&draw.length)batch.data.needsUpdate=true
  report.tri=g.end();return report
 }
 function show(k,R,camera){
  if(k===report.k&&report.tri>0)R.render(S,camera)
 }
 return {before,build,show,report,reset,dispose:()=>{reset();g.dispose()}}
}
// Street26 uses its own scene. Keep a single dynamic batch there, too.
function street(T,scene){
 const g=ink(T,scene,'기상 35 / 외부 도로')
 return {draw(rows,day,t){
  g.begin(day,T.sRGBEncoding);const w=now()
  if(w.wet)for(const r of rows)wipes(g,r.c,t,w,r.w?r.t.size:r.v.t.size,r.w)
  return g.end()
 },dispose:g.dispose}
}
G.Weather35={ink,arm,setWeatherGear,forecast,now,set,ui,sky,diary,view,street,wipes,transit,janitor,docks,get mode(){return setting}}
if(typeof module==='object'&&module.exports)module.exports=G.Weather35
})(globalThis)
