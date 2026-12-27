/* ANS_courtrain38_B · ci/30 982b4c6d · Weather35 */
/* AN'S · 중정 날씨 38. 평면 (x,y)는 북쪽 +y, 높이는 건물 기준. 화면의 확대값과 무관하다. */
;(function(G){
'use strict'
const {min,max,abs,cos,sin,hypot,atan2,PI,floor}=Math
const sat=v=>min(1,max(0,v)),ease=u=>u*u*(3-2*u),step=(v,a,b)=>ease(sat((v-a)/(b-a)))
const move=(a,b,n)=>a+max(-n,min(n,b-a)),mix=(a,b,t)=>a+t*(b-a),inside=(x,y,[a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d
const H=[0,0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3]
const roofPads=[[29.55,33.95,40,52],[46.05,50.45,40,52]]
const bistro=[26,29.5,50.5,54],cores=[[29.55,33.95,40,58.5],[46.05,50.45,40,58.5]]
const plan=(x,y,z)=>[260+x,z,18-y], sides=[-1,1]
const pIn=(x,y,L)=>{
 let k=false
 for(let a=L[L.length-1],i=0;i<L.length;i++){
  const b=L[i];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k
  a=b
 }
 return k
}
function survey(data=G.JYP_DATA||{},config={}){
 const ring=data.inner||[],cap=(x,north)=>{
  let h=north?-Infinity:Infinity
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){let y=mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));h=north?max(h,y):min(h,y)}
  }
  return isFinite(h)?h+(north?-.06:.06):north?61.6:14-10*Math.sqrt(max(0,1-((x-40)/20)**2))+.06
 }
 const wetCourt=(x,y)=>ring.length?pIn(x,y,ring):x>=20&&x<=60&&y>=cap(x,0)&&y<=cap(x,1)
 const lines=[]
 for(const x of [20.6,59.4]){
  const edge=x+(x<40?-.12:.12),id=x<40?'TW':'TE'
  lines.push([id,x,cap(edge,false),x,37.1],[id,x,37.6,x,cap(edge,true)])
 }
 lines.push(['TN',22.5,37.1,57.5,37.1],['TS',24.5,13,55.5,13],['SP1',24.9,12,24.9,12],['SP2',53.6,13.72,53.6,13.72])
 const overflow=[[21.6,25],[21.6,50],[58.4,25],[58.4,50]]
 function runoff(x,y){
  let best=null
  for(const [id,a,b,c,d] of lines){
   if(id[0]==='S'&&y>15)continue
   const t=sat(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1))
   const X=mix(a,c,t),Y=mix(b,d,t),len=hypot(X-x,Y-y)
   if(!best||best.length>len)best={id,x:X,y:Y,length:len,fall:len*.01}
  }
  return best
 }
 const bridge9=config.bridge9||[[60,28.5],[60,23.5],[20,23.5],[20,28.5],[37.17,28.5],[37.35,28.91],[37.59,29.29],[37.88,29.62],[38.21,29.91],[38.59,30.15],[38.99,30.32],[39.56,30.47],[40,30.5],[40.44,30.47],[41.01,30.32],[41.41,30.15],[41.79,29.91],[42.12,29.62],[42.41,29.29],[42.65,28.91],[42.83,28.5]]
 const at9=(x,y)=>y>=23.5&&y<31&&pIn(x,y,bridge9)
 const tier=(x,y)=>y<15||y>=35||x<31||x>49?0:(x>39.25&&x<40.75&&(y-15)%5<.3?-.15:0)+.3*(1+floor((y-15)/5))
 const onPad=(x,y)=>roofPads.findIndex(r=>inside(x,y,r))
 const padEnabled=i=>i>=0&&!!(config.roofs==null||config.roofs===true||config.roofs?.[i])
 const underCover=(x,y,h)=>config.covered?.(x,y,h)===true
 // 위에서 처음 만나는 실외면만 반환. 절단 화면에서 상층이 안 보일 때도 같은 검사.
 function top(x,y){
  if(!wetCourt(x,y))return 0
  if(at9(x,y))return 9
  if(y>=52.5&&y<=55.5&&abs(x-40)>17.5&&abs(x-40)<20)return 7
  if(y>=52&&y<=62-max(0,abs(x-40)-15)/6&&x>=22.5&&x<=57.5)return 8
  const i=onPad(x,y)
  if(i>=0)return padEnabled(i)?8:0
  if(x>=22.5&&x<=57.5&&y>=40&&y<52)return 7
  if((x>=22.45&&x<=57.55&&y>=37.49)||(x>53.9&&x<58.48&&y<12.95)||(y<9.38&&x>25.45&&x<54.55))return 0
  return 4
 }
 function height(f,x,y){
  if(f===8&&y>=52.12&&y<=53.9&&x>=27.55&&x<=52.45)return 34.81
  if(f===8&&y>=55.55&&y<=57.24){
   const X=x>40?80-x:x
   if(X>=27.95&&X<=29.55)return 34.708+.102*(X-27.95)/1.6
   if(X>=33.95&&X<=35.55)return 34.708+.102*(35.55-X)/1.6
  }
  if(f===4)return 17+(y>37.39&&x>=22.5&&x<=57.5?.024:tier(x,y)||.016)
  if(f===8&&cores.some(r=>inside(x,y,r)))return 34.81
  return H[f]+(f===8?.008:f===9&&y<40?.015:.018)
 }
 const open=(f,x,y)=>top(x,y)===f&&!underCover(x,y,height(f,x,y))
 function drift(f,x,y){
  // 아치는 위가 닫혀 있으므로 북쪽 개구에서만 젖는다. 카페 하부층은 앞 가장자리만.
  if(underCover(x,y,H[f]))return false
  if(f>=8&&f<=11&&x>32.8&&x<47.2&&y>=62&&y<65.4)return true
  if(f===5||f===6)return y>40.81&&y<41.36&&x>34.2&&x<45.8
  return false
 }
 const doors=[]
 function gate(id,f,x,y,nx,ny,w){
  doors.push({id,f,x,y,nx,ny,w,h:H[f],point:(inset=0,along=0)=>[x+inset*nx-along*ny,y+inset*ny+along*nx]})
 }
 for(const s of sides){
  for(const y of [17,34,54]){
   let x=40+s*20
   if(G.COURT26?.port){const o=G.COURT26.port(x,y,y===34?3.6:3);x=o?.x??x}
   gate('yard'+y+'/'+s,4,x,y,s,0,y===34?3.6:3)
  }
  for(let f=4;f<=7;f++)gate('lobby'+f+'/'+s,f,40+s*17.5,54,-s,0,3)
  for(let f=7;f<=11;f++)gate('arch'+f+'/'+s,f,40+7.5*s,63.85,s,0,1.46)
  gate('cross/'+s,9,40+s*20,26.4,s,0,3.8)
 }
 gate('lift',4,55.38,12.8,0,-1,1.26)
 for(let f=4;f<=7;f++){
  for(const x of f===4||f===6?[40]:[26,40,54])gate('cafe'+f+'/'+x,f,x,40+4*(f-4),0,1,f===4?4.8:1.8)
  gate('rear'+f,f,40,62,0,-1,3.6)
 }
 // 카페 연결 통로에는 양쪽 끝에 한 벌씩 문이 있다. 4층 마당 쪽 문은 위에서 이미 등록했다.
 for(let f=5;f<=7;f++)for(const s of sides)gate('mall'+f+'/'+s,f,40+20*s,54,s,0,3)
 const pads=roofPads.map((rect,i)=>({id:'roof'+i,rect,h:34.7,x:(rect[0]+rect[1])/2,y:49.15}))
 return {cap,wetCourt,at9,lines,overflow,runoff,tier,top,open,drift,height,doors,pads,padEnabled,bridge9}
}
function route(pts){
 let L=0
 const rows=[]
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[x,y]=pts[i],d=hypot(x-a,y-b)
  if(d>.0001){rows.push([L,d,a,b,x,y,atan2(x-a,b-y)]);L+=d}
 }
 return Object.assign((m,ret=false)=>{
  m=max(0,min(L,m))
  const [s,d,a,b,x,y,yaw]=rows.find(r=>m<=r[0]+r[1])||rows.at(-1)
  return {x:mix(a,x,(m-s)/d),y:mix(b,y,(m-s)/d),yaw:yaw+(ret?PI:0),walk:m>0&&m<L}
 },{lengthM:L,pts})
}
function create(opts={}){
 const map=survey(opts.data,opts),sites=[],bridges=[]
 let now=0,p=0,dry=80,wet=0,snow=0,mode='맑음',last='맑음',phase='맑음',drops=0,clockWet=0,finish=0,live=true
 const add=(f,x,y,kind,radius=0)=>sites.push({f,x,y,kind,radius,s:x<40?-1:1,fold:0,tie:0,take:0,stack:0})
 for(let s of sides){
  add(4,40+s*4.35,38.54,'cafe');add(5,40+s*2.22,41.51,'cafe')
  add(6,40+s*2.22,45.2,'cafe');add(7,40+s*3.5,49.4,'cafe')
  add(4,40+s*13.02,12.16,'bench')
 }
 for(let x of bistro)add(8,x,59.6,'bistro',1)
 for(let x of [30.56,32.94])for(let y of [42.9,45.7,48.5])add(8,x,y,'duo',.95)
 for(let y of [43.2,46.2,49.2])add(8,48.79,y,'sofa',y===46.2?0:1.2)
 for(const x of [30.63,32.87,47.12,49.38])add(8,x,41.1,'lounge')
 for(let f=9;f<=11;f++)bridges.push({f,id:'arch'+f,y:63.85,a:32.5,b:47.5})
 bridges.push({f:9,id:'cross',y:26.11,a:20,b:60})
 function tick(dt,kind){
  if(!live)return api
  if(kind&&typeof kind==='object'){
   if(kind.season&&kind.season!=='겨울'){
    snow=0
    if(kind.kind==='눈')kind={...kind,kind:'맑음'}
   }
   kind=kind.kind
  }
  mode=kind||G.Weather35?.now().kind||G.ANS_WEATHER||'맑음'
  if(!Number.isFinite(dt)||dt<0)throw RangeError('dt')
  const rain=mode==='비',winter=mode==='눈',falling=rain||winter
  if(falling&&phase==='맑음')clockWet=0
  now+=dt
  if(falling){
   if(winter&&last!==mode)clockWet=0
   clockWet+=dt;dry=0;finish=0;p=min(32,p+dt);phase=rain?'강우':'강설'
  }else if(p>0||phase!=='맑음'){
   dry+=dt;finish+=dt
   if(dry>3.25&&snow<.035){p=max(0,p-dt);phase='복구'}
   else phase='물기 제거'
  }
  drops=rain?move(drops,1,dt*1.7):0
  snow=move(snow,winter?1:0,dt/(winter?14:rain?7:12))
  wet=move(wet,rain&&clockWet>.42?1:snow>.03?.48:0,dt/(rain?5.4:13))
  if(!falling&&p<=.00001&&snow===0&&wet===0){phase='맑음';clockWet=0}
  last=mode
  for(const e of sites){
   const v=e.f===8&&e.controlled?e.progress:p
   e.fold=e.radius?step(v,1.3,3.6):0;e.tie=e.radius?step(v,3.6,4.25):0
   e.take=step(v,4.25,5.45);e.stack=e.kind==='lounge'||e.kind==='sofa'||e.kind==='bench'?0:step(v,5.5,7.1)
  }
  return api
 }
 function sensor(x,y,h){
  const live=G.People6?.live
  if(!live?.on||abs(H[parseInt(live.key)]-h)>.3)return false
  return !!live.sim?.active.some(a=>a.f?.key===live.key&&hypot(x+260-a.rx,18-y-a.ry)<1.62)
 }
 const api={map,sites,bridges,tick,sensor,options:opts,
  get status(){return {time:now,mode,p,wet,snow,phase,dry,drops,clockWet,finish,cleared:step(clockWet,3,19),rain:mode==='비',winter:mode==='눈',active:live}},
  canSit(f,x,y){return !live||phase==='맑음'||!api.outside(f,x,y)},
  outside(f,x,y){return (f===4&&map.wetCourt(x,y)&&y<40)||(f>=5&&f<=7&&x>=22.5&&x<=57.5&&y>=40&&y<40+4*(f-4))||(f===8&&(map.top(x,y)===8||map.drift(f,x,y)))||(f>=9&&f<=11&&(map.drift(f,x,y)||f===9&&map.at9(x,y)))},
  dispose(){live=false}}
 return tick(0,'맑음')
}
const CR={create,survey,H,roofPads,bistro,plan,step,route,sides}
G.CourtRain38=CR
if(typeof module==='object'&&module.exports)module.exports=CR
})(globalThis)
