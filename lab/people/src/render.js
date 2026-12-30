// ── 사람 그림 부품(batch) 규격 ── staffBatch 처럼 다른 모형으로 바꿔 끼울 때 이 꼴만 맞추면 됨.
//  mesh   : 장면에 넣을 것(자리 0, 크기 1)      cap : 한 번에 그릴 수 있는 사람 수(CAP6)
//  costs()→ [가까이,중간,멀리] 한 사람 세모 수   (없으면 full·mid·far 를 씀)
//  update(people,high,time,medium) → {triangles,calls}. people 은 가까운 모양 high명, 중간 medium명, 나머지 멀리 차례.
//    사람마다 solve(a,time,matrices,i,styles) 를 한 번 부르면 채워지는 것:
//      matrices[i*ROW + 관절*12 …] = 3×4 행렬(세계 좌표 m, 바닥 높이까지 더한 값), styles[i*20 …] = 옷·살·머리 색
//      a.rx,a.ry(자리) a.ra(방향) a.walk a.phase(걸음) a.act(동작 이름) a.draw{sit,prop,tote,phone,blink}(손에 든 것)
const CAP6=400
function personBatch(T,W=CAP6){
 const raw=rawBody(T),styles=new Float32Array(20*W),matrices=new Float32Array(ROW*W),data=floatMap(T,matrices,JOINTS*3,W),solve=createPose()
 raw.setAttribute('rid',new T.InstancedBufferAttribute(Float32Array.from({length:W},(_,i)=>i),1))
 const u={marks:{value:surfaceMarks(T)},bones:{value:data},wear:{value:floatMap(T,styles,5,W)}}
 const variants={}
 function mats(type){
   return variants[type]||(variants[type]=[0,1,2].map(i=>new T.ShaderMaterial({
    uniforms:{...u,block:{value:0}},
    defines:{...(LINEAR6?{LINEAR:1}:{}),ROWS:W.toFixed(1),...(i===0?{HIGH:1}:i===2?{FAR:1}:{}),...(type==='plain'?{PLAIN:1}:type==='ids'?{IDPASS:1}:{})},
    vertexShader:vertexPerson,fragmentShader:fragmentPerson,side:T.FrontSide,
    depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    toneMapped:false
   })))
 }
 const mesh=new T.InstancedMesh(raw,mats('normal'),W)
 mesh.name='AN’S • People 06';mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false
 const costs=raw.groups.map(g=>g.count/3),[full,mid,far]=costs,counts=[0,0,0]
 mesh.onBeforeRender=(renderer,scene,camera,g,m,group)=>{mesh.count=counts[group.materialIndex]}
 const batch={mesh,cap:W,full,mid,far,data,styles,matrices,solve,wear:u.wear.value,update,mode:'normal',freeze:false,solveCount:0}
 function update(ordered,high,time,medium=0){
    const n=Math.min(W,ordered.length)
    counts[0]=Math.min(n,high);counts[1]=Math.min(n-counts[0],medium);counts[2]=n-counts[0]-counts[1]
    const matsNow=mats(batch.mode);mesh.material=matsNow
    let triangles=0,calls=0
    for(let j=0,end=0;j<3;j++){
       matsNow[j].visible=counts[j]>0;matsNow[j].uniforms.block.value=end;end+=counts[j]
       if(counts[j]){calls++;triangles+=counts[j]*costs[j]}
    }
    mesh.visible=n>0;mesh.count=n
    if(n&&!batch.freeze){
      for(let j=0;j<n;j++)solve(ordered[j],time,matrices,j,styles)
      batch.solveCount+=n;data.needsUpdate=true;batch.wear.needsUpdate=true
    }
    return {near:counts[0],mid:counts[1],far:counts[2],triangles,calls}
 }
 batch.dispose=()=>{raw.dispose();data.dispose();batch.wear.dispose();u.marks.value.dispose();for(const k in variants)variants[k].forEach(m=>m.dispose())}
 return batch
}
const ACTS={10:'idle',11:'sit',12:'give',13:'card',14:'tray',15:'talk',16:'drink',17:'work',18:'eat',19:'browse',20:'take',21:'carry',22:'inspect'}
// 관절 계산 + 바닥 높이 + 옷 표. 그림 부품은 이 하나만 부르면 됨.
let GROUND6=0,LINEAR6=false // LINEAR6: 위층은 장면을 빛 값으로 모은 뒤 한 번에 색을 바꾸므로 사람도 빛 값으로 냄
// 작게 보이는 사람(키 60픽셀 아래)은 관절을 매번 다시 풀지 않고 지난 관절을 그 사람이 옮겨 간 만큼만 옮겨 씀.
//  · 한 틀 걸러 절반씩(전부터) · 손발이 화면에서 반 점 남짓도 못 움직일 짧은 동안(12/27): 걷는 사람은 1.5 m/s, 서 있는 사람은 0.5 m/s 로 봄
//  · 자세·상대·동작이 바뀌면 바로 다시 풂
let turn6=0
const all6=a=>!!a.target||a.pose===14||a.state==='eat'
const kind6=a=>a.pose+(a.target?64:0)+(a.play6?128:0)+(a.goal?256:0)+(a.sit4>=.99?1024:a.sit4>.01?512:0)/* 선 몸(0)과 다 앉은 몸(1)이 같은 값이라, 앉은 사람을 서 있던 관절로 한 장 그렸음(16층 메뉴 보는 손님) */
function reuse6(a,i,out,styles,time){
 const m=a.mat6,h=a.screenHeight;if(!m||a.cue29)return false
 if(m.pre48===time&&m.kind===kind6(a)&&Math.abs((a.sit4||0)-m.sit)<1e-6&&a.rx===m.x&&a.ry===m.z&&(a.lift6||0)===m.y){out.set(m.o,i*ROW);styles.set(m.s,i*20);m.used=time;return true} // 앞 장들에서 미리 풀어 둔 관절(rest26.js Flow48)
 if(h>=60)return false
 const past=time-m.t;if(!(past>=0&&past<.6))return false
 // 자세가 바뀌었으면 한 틀 거르는 동안(0.12초)에도 다시 풂: 앉은 것으로 바뀐 손님이 선 관절로 한 장 그려졌음(16층 메뉴 보는 손님 80·77)
 if(m.kind!==kind6(a))return false
 // 앉거나 일어나는 도중에는 같은 칸(512)이라도 다시 풂: 거의 다 일어난 사람(0.03)을 반쯤 앉은 관절(0.6)로 한 장 그렸음
 if(Math.abs((a.sit4||0)-m.sit)>.04)return false
 const calm=globalThis.ANS_CALC46!==false,turn=(a.id+turn6)&1
 // 전체 보기(키 16점 아래)는 느린 폰에서도 절반씩: 손발은 두어 점 안에서만 늦고 몸은 제자리로 옮겨짐
 if(!(past<.12&&turn)){
  if(!calm||!(h<16&&turn&&(m.used<0||m.used===time)/* 느린 폰에서 두 장을 이어 옮겨 쓰면 다리가 굳은 채 미끄러짐 */)&&!(past<.25&&past<(.75+.25*(a.id*.618%1))*.9/((a.walk>.03||m.walk>.03?1.5:.5)*h)))return false
 }
 // 1 m 넘게 옮겨 간 사람은 다시 풂: 전에는 지난 자리에 그대로 그려 남과 겹쳤음(3층 일행 둘 0.08 m)
 if(Math.abs(a.rx-m.x)+Math.abs((a.lift6||0)-m.y)+Math.abs(a.ry-m.z)>=1)return false
 const at=i*ROW;out.set(m.o,at);styles.set(m.s,i*20)
 if(calm){const x=a.rx-m.x,z=a.ry-m.z,y=(a.lift6||0)-m.y;if((x||y||z)&&Math.abs(x)+Math.abs(y)+Math.abs(z)<1)for(let k=at+3,e=at+ROW;k<e;k+=12){out[k]+=x;out[k+4]+=y;out[k+8]+=z}}
 m.used=time
 return true
}
function keep6(a,i,out,styles,time,pre=false){
 if(a.screenHeight>=60&&!pre)return
 const m=a.mat6||(a.mat6={o:new Float32Array(ROW),s:new Float32Array(20),t:0,x:0,y:0,z:0,walk:0,kind:0,sit:0,used:-1})
 globalThis.Calc46?.(a,m,out,i*ROW,time) // 재기용: 다시 풀기 바로 전의 어긋남(tools/pose_gap.py)
 m.o.set(out.subarray(i*ROW,i*ROW+ROW));m.s.set(styles.subarray(i*20,i*20+20));m.t=time
 m.x=a.rx;m.y=a.lift6||0;m.z=a.ry;m.walk=a.walk;m.kind=kind6(a);m.sit=a.sit4||0;m.used=-1;m.pre48=pre?time:undefined
}
function createPose(){
 const rig=createRig()
 function chroma(st,i,id,w){let c=clothes[id];st[i]=(c>>16&255)/255;st[i+1]=(c>>8&255)/255;st[i+2]=(c&255)/255;st[i+3]=w}
 return function(a,time,out,i,styles){
   if(a.carry6){const r=a.reach6?.k>.01?a.reach6:null,xs=xside6(a),all=!!a.target&&!xs||a.pose===14||a.state==='eat';hold6(a,time,[all||xs<0||!!r&&(r.side<0||!!r.other?.k),all||xs>0||!!a.draw?.phone||!!r&&(r.side>0||!!r.other?.k)])}else a.xs6=0
   if(a.hand7||a.cart7||a.grasp7)grasp7(a,time)
   if(!a.homeBody38)holdFeet(a)
   rig(a,time,out,i)
   if(a.carry6?.some(q=>q.how==='hand'&&q.side<0))a.draw.tote=!all6(a)
   if(a.bed36)globalThis.Outfit36?.bedPose(a,out,i*ROW)
   // 바닥 높이: 그 사람이 자기 바닥(a.ground6)을 들고 있으면 그것을 씀. GROUND6 는 묶음 전체가 같이 쓰는 값이라(People6Kit.setup 을 부르는 곳이 여럿) 다른 쪽이 바꾸면 그만큼 뜨거나 가라앉음
   //  12/27 장부 20: 영화관·마당 사람(cinema6)이 0 으로 맞춰 두고 높이를 통째로 lift6 에 넣었는데, 뒤이어 그 층 매장 사람이 GROUND6 를 층 바닥으로 바꿔 7층 마당 사람 전부가 30.5 m 떠 그려짐
   const up=(a.ground6??GROUND6)+(a.lift6||0);if(up)for(let k=i*ROW+7,e=k+ROW;k<e;k+=12)out[k]+=up
   a.act=a.walk>.3?'walk':ACTS[a.pose]||'idle'
   if(!styles)return
   const o=20*i,data=a.look,w=a.draw
   chroma(styles,o,data[0],haircut(a));chroma(styles,o+4,data[1],data[4]);chroma(styles,o+8,data[8],a.build);chroma(styles,o+12,data[9],w.blink)
   styles[o+16]=data[2];styles[o+17]=data[3]
   styles[o+18]=(w.tote?256:0)+(w.phone?512:0)+w.sit*.25+data[10]+2*w.prop+16*data[6]+64*(data[6]===0&&w.variant>.66?(w.variant>.84?2:1):0)
   styles[o+19]=w.glance
 }
}
// 마지막 안전줄: 어떤 까닭으로든 ① 발이 다리가 닿는 거리(키의 0.6)를 넘거나 ② 두 발의 가운데가 몸에서 키의 MID6 넘게 벗어나면(두 발이 다 뒤에 남음) 그만큼 끌어옴
const MID6=.27
function holdFeet(a){
 const F=a.foot;if(!F||a.stool||a.wheel36||a.bed36)return
 const H=a.stature,cx=(F[0].x+F[1].x)/2-a.rx,cy=(F[0].y+F[1].y)/2-a.ry,c=Math.hypot(cx,cy),k=c>MID6*H&&!(a.sit4>.02)&&!a.seat9?1-MID6*H/c:0,held=a.kid6||a.play6?.name==='holdHands',m=(held&&!(a.sit4>.02)&&!a.seat9?a.kid6?.26/* 아이는 선 골반이 키의 0.84(어른 0.92)라 0.31 만 뻗어도 0.75 로 꺼짐(16층 110, 화장실 가는 부모 손을 잡고 걷는 아이) */:.34/* 손잡고 걷는 아이·어른: 한 발이 키의 0.41~0.44 까지 뻗어 골반이 0.75 아래로 꺼졌음(6·10·13층) */:!(a.sit4>.02)&&!a.seat9&&a.pose!==11?.38/* 서둘러 걷는 어른도 0.46 까지 뻗어 주저앉은 모양(5층 330) */:.6)*H
 // 두 발 사이가 가장 큰 보통 걸음(키의 0.74)을 넘으면 가운데로 모음: 느린 화면에서 서둘러 걷는 아이가 다리를 찢은 모양이 됐음(12/27 5층)
 const wx=F[1].x-F[0].x,wy=F[1].y-F[0].y,W=Math.hypot(wx,wy);const w7=(a.kid6?.48:held?.56:.62)*H/* 아이는 다리를 더 모음: 골반이 기어가는 높이까지 낮아지던 것(7층 12/28) */;if(W>w7&&!(a.sit4>.02)){const q=(1-w7/W)/2;F[0].x+=wx*q;F[0].y+=wy*q;F[1].x-=wx*q;F[1].y-=wy*q}
 for(const f of F){if(k){f.x-=cx*k;f.y-=cy*k}const p=f.x-a.rx,w=f.y-a.ry,e=Math.hypot(p,w);if(e>m){f.x=a.rx+p*m/e;f.y=a.ry+w*m/e}}
}
// 그림 자리만 옮길 때는 꼭 이것으로: 몸과 발을 같이 옮김(몸만 옮기면 발이 뒤에 남아 다리가 뻗음)
function shift6(a,x,y){
 const dx=x-a.rx,dy=y-a.ry;if(!dx&&!dy)return
 if(a.foot)for(const f of a.foot){f.x+=dx;f.y+=dy}
 const q=a.four;if(q){q.sx+=dx;q.tx+=dx;q.sz+=dy;q.tz+=dy}
 a.rx=x;a.ry=y
}
// Contact state lives on the actor, not the visible instanced mesh. Losing a draw slot
// must never restart a stride. Coordinates are world metres until the IK pass.
// The heel is at -.0517m, the ball at +.169. The clock starts at a
// contralateral heel strike, not at toe-off. s is the leg about to leave.
function strideFoot(a,dist,dt=1/60,dx=dist*Math.sin(a.ra),dz=dist*Math.cos(a.ra),turn=0){
 const H=a.stature, seat=a.sit4||0,si=Math.sin(a.ra),co=Math.cos(a.ra)
 const forward=(a.lift5?ease4((a.left6-.94)/.67):seat)*.337*H,spd=dist/Math.max(1e-6,dt),move=spd>.19&&seat<.22
 const speed=clamp(spd/a.speed,.02,1.05),siV=dx/Math.max(dist,1e-7),coV=dz/Math.max(dist,1e-7)
 const front=clamp(siV*si+coV*co),straight=ease4((front-.44)/.52)
 const side=H*a.span*(1-.24*a.walk)
 const tx=i=>a.rx+(i?1:-1)*side*co+si*forward,tz=i=>a.ry-(i?1:-1)*side*si+co*forward
 if(!a.foot||!a.four){
   a.foot=[0,1].map(i=>({x:tx(i),y:tz(i),angle:a.ra,on:true,yaw:0,roll:0,h:0}))
   a.four={s:-1,u:0,next:a.phase>.5?1:0,rolling:false,carry:0,power:undefined,sx:undefined,sz:undefined,tx:undefined,tz:undefined,sa:undefined,ta:undefined,sp:undefined,px:undefined,cruise:undefined,length:undefined,ds:undefined,fw:undefined,left:undefined,tempo:undefined,leader:undefined}
   a.phase=a.four.next*.5
 }
 const q=a.four,F=a.foot, off=i=>Math.hypot(F[i].x-tx(i),F[i].y-tz(i))
 const l=Math.min((a.homeBody38?.458:.712)*H,H*a.stride*.5)*Math.sqrt(speed)
 const strideGain=move?straight*ease4((speed-.15)/.73):0
 if(q.s<0){
    const d0=off(0),d1=off(1),r0=Math.abs(arc(a.ra-F[0].angle)),r1=Math.abs(arc(a.ra-F[1].angle))
    if(!move&&Math.max(d0,d1)<.037*H&&Math.max(r0,r1)<.32){
      for(const f of F){f.roll*=Math.max(0,1-dt*17);f.yaw=arc(f.angle-a.ra);f.on=true;f.swing=-1;f.h=0}
      q.rolling=false;q.power=0;q.carry=0
      return
    }
    if(!move||!q.rolling||Math.max(d0,d1)>.41*H&&Math.abs(d0-d1)>.12*H){
      const w=d0-d1+.09*(r0-r1)
      if(Math.abs(w)>.018)q.next=w>0?0:1
    }
    const i=q.s=q.next,b=F[i],g=F[1-i]
    q.sx=b.x;q.sz=b.y;q.tx=b.x;q.tz=b.y;q.ta=q.sa=b.angle
    q.sp=b.roll;q.px=g.roll
    q.cruise=q.rolling&&move&&g.roll>.035&&straight>.62
    q.length=move?(a.tread9?a.tread9.go:q.cruise?l:Math.min(l,Math.max(.23*H,l*.56+dist))):.19*H
    q.ds=q.cruise?clamp(.232+.11*(1-speed)-.83*Math.max(0,l/H-.635),.16,.32):0
    q.u=q.carry||0;q.rolling=move;q.carry=0
    q.fw=forward;q.left=false
 }
 const i=q.s,s=i?1:-1,b=F[i],g=F[1-i]
 const inc=move?Math.max(dt*1.36,dist/q.length):dt*(seat>.01?4.25:4.5)
 let rate=Math.max(inc,Math.abs(turn)/.92)
 if(off(1-i)>.39*H&&(a.homeBody38||!q.cruise||straight<.7||off(1-i)>.5*H))rate=Math.max(rate,Math.min(dt*5.2,dist/Math.max(.03*H,.48*H-off(1-i))*(1-q.u)))
 q.u+=rate
 const u=Math.min(1,q.u)
 if(!move||straight<.3){q.ds=Math.min(q.ds,Math.max(0,u-.06));q.cruise=false}
 const v=clamp((u-q.ds)/(1-q.ds)),sw=ease4(v)
 const power=q.power=q.cruise?a.walk*strideGain:0
 q.tempo=u>=1?0:u;q.leader=u>=1?i:1-i
 // Forecast a footfall relative to the hip at that instant. The first
 // few centimetres of travel belong to a toe roll at a stationary pivot.
 const step=q.length,proj=move?Math.min(l*.499,.32*H):0
 let lead=proj+Math.min(.45,1-q.u)*step
 if(!move)lead=0
 if(a.goal)lead=Math.min(lead,Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry))
 const along=clamp((si*siV+co*coV)*lead,-.177*H,.59*H)
 const cross=s*Math.max(-.035*H,s*clamp((co*siV-si*coV)*lead,-.132*H,.132*H))
 const nx=tx(i)+along*si+cross*co,nz=a.tread9?a.tread9.snap(tz(i)+along*co-cross*si,co):tz(i)+along*co-cross*si
 let ux=nx-q.tx,uz=nz-q.tz
 const w=v<.35?1:Math.min(1,dt*(v>.84?1.3:3.3)/Math.max(1e-6,Math.hypot(ux,uz)))
 q.tx+=w*ux;q.tz+=w*uz
 q.ta+=arc(a.ra+clamp(turn*3,-.20,.20)-q.ta)*Math.min(1,dt*20)
 let ax=q.tx-tx(i),az=q.tz-tz(i),radius=Math.hypot(ax,az),edge=H*(.323+Math.max(0,1-q.u)*.68+.05*seat)
 if(radius>edge){q.tx-=ax*(1-edge/radius);q.tz-=az*(1-edge/radius)}
 const bend=s*.014*H*Math.sin(PI*sw)
 // A late turn can shrink the remaining swing by several simulation ticks.
 // Pay off only the available swing arc this frame. On landing, plant at
 // the reachable point and let the following step absorb the difference.
 const stepX=lerp(q.sx,q.tx,sw)+co*bend-b.x,stepZ=lerp(q.sz,q.tz,sw)-si*bend-b.y
 const factor=Math.min(1,4.88*dt/(Math.hypot(stepX,stepZ)+1e-9))
 b.x+=factor*stepX;b.y+=factor*stepZ
 b.angle=q.sa+arc(q.ta-q.sa)*sw;b.yaw=arc(b.angle-a.ra);g.yaw=arc(g.angle-a.ra)
 let heel=clamp(.314+.22*(spd-1.124),.16,.39)*strideGain
 const dsEnd=-.85*power
 let release=lerp(q.sp,dsEnd,ease4(u/Math.max(.001,q.ds)))
 if(!power)release=q.sp
 b.roll=v<=0?release:lerp(power?dsEnd:q.sp,heel,ease4((v-.055)/.77))
 const rollBack=.184*ease4((u-.601)/.399)*power
 g.roll=q.px*(1-ease4(u/.26))-rollBack
 b.on=v<=0||u>=1;g.on=true;g.h=0
 b.swing=b.on?-1:v;g.swing=-1
 b.h=b.on?0:.0023+ease4(v/.125)*ease4((1-v)/.16)*(.0197+.017*(a.lift||1)*Math.sin(PI*v))
 if(!a.homeBody38)holdFeet(a)
 a.phase=(i*.5+.5*u)%1
 if(u>=1){
   b.h=0;q.s=-1;q.next=1-i;q.carry=move?Math.min(.18,q.u-1):0
 }
}
// 서 있는 사람이 자로 잰 듯 동서남북을 보지 않게 조금씩 튼다. 걷기·앉기·물건 주고받기는 그대로.
// 대화는 둘이 비스듬히(한 사람 15~38도), 줄·기다림은 10~30도, 계산대 앞은 4~9도, 물건 볼 때 8~22도.
function standTurn(a){
 if(a.tuck6)return 0 // 의자를 넣는 동안은 의자를 똑바로 봄(비스듬히 선 채 밀면 옆걸음)
 if(a.goal||a.sit4>.02||a.stool||a.touch7||a.hands7||a.cart7||a.play6)return 0
 const k=a.state,key=Math.round((a.since||0)*8),s=sense6(a,key,167),sign=s<.5?-1:1,u=sense6(a,key,168),deg=PI/180
 if(k==='eat'||k==='sit'||k==='consult'||k==='returnWait'||k==='giveBack')return 0
 if(k==='chat'){// 짝끼리 같은 쪽으로 틀면 서로 비켜 봄
   const list=a.pair?.list,lead=list?.[0]||a,q=Math.round((lead.since||0)*8),side=sense6(lead,q,167)<.5?-1:1
   return side*(15+11*sense6(a,key,168))*deg
 }
 if(a.target||k==='order'||k==='pay'||k==='bag'||k==='pickup'||k.startsWith('at_'))return sign*(4+5*u)*deg
 if(k==='look')return sign*(8+14*u)*deg
 return sign*(10+20*u)*deg
}
// Rendering-only integrator. Store/queue coordinates, costs and the 125 ms routing
// ticks stay unchanged. Suppress the 4.1 cm probe as a steering instruction.
// 몸을 돌리는 만큼만 나아감: 가려는 쪽이 몸과 어긋나면 걸음을 줄여 먼저 돎(옆걸음 막기). 1 = 그대로
const TURN6=.52 // 한 걸음(0.125초)에 돌 수 있는 각: 240도/초
function headStep6(off){off=Math.max(0,Math.abs(off)-TURN6);return off<.02?1:off<.42?1-(off-.02)*2.25:.1}
// 이만큼까지 비어도 걸음을 이어 감(초당 2장). 전에는 0.32초만 넘으면 발을 모은 선 자세로 되돌려, 아주 느린 화면에서 선 채 미끄러졌음
const GAP6=.65
function updateMotion(a,x,y,dt,alpha,clock){
 const grip42=a.cart7?.steer42
 const seg=Math.hypot(a.x-a.px,a.y-a.py),small=seg>1e-6&&seg<.049
 const fresh=!a.motion4||clock-a.motion4.t>GAP6||Math.hypot(x-a.rx,y-a.ry)>.55+1.7*Math.max(0,clock-a.motion4.t-.3)
 if(fresh){
  a.motion4={t:clock,face:a.a,run:0,tilt:0,lead:0,bend6:0,tx:undefined,ty:undefined,strength6:0,armPhase:undefined,poseStart:undefined,duration:undefined,channels:undefined,from:undefined,mode:undefined,lastMix:undefined,dx:undefined,dz:undefined,brake:undefined,attention:undefined}
  a.foot=a.four=a.actor4=null;a.walk=0;a.rx=x;a.ry=y;a.ra=a.a
 }
 const c=a.motion4,step=Math.min(GAP6,dt),n=Math.max(1,Math.ceil(step*30-.00001)),h=step/n
 // 느린 화면: 지난 장의 자리에서 이번 자리까지를 1/30초 걸음으로 나눠 따라감(전에는 끝 자리만 좇다 6~10 cm 모자란 채 끝나고, 모자란 만큼 몸만 옮겨져 발이 남음)
 const ox=n>1?c.tx??x:x,oy=n>1?c.ty??y:y
 c.t=clock
 // 도착하는 마지막 걸음은 걷던 쪽을 보고 디딘 뒤, 다 서고 나서 볼 쪽(줄 앞·의자)으로 돎
 let face=a.pa+(a.land6!=null&&a.land6===a.stamp&&seg>.02?0:arc(a.a-a.pa)*alpha)+standTurn(a)
 // 계산하는 쪽이 이미 '가는 쪽으로 몸을 돌린 만큼만 나아가므로' 그 방향을 그대로 따름.
 // 전에는 한 번에 4.9 cm 못 미치게 움직이면 방향을 안 바꿔서, 한 화면씩 잘게 옮기는 바깥 인도에서는 몸이 끝까지 안 돌았음(광수 12/27 옆걸음)
 // 자리에 닿은 뒤에도 그리는 몸은 조금 늦게 따라옴: 다 올 때까지는 오던 쪽을 보고 걸음(닿자마자 돌면 마지막 반걸음이 옆걸음이 됨)
 if(!a.goal&&!(a.chair>=0)&&!a.cart7&&!a.ride6&&!(a.sit4>.01)&&a.land6!=null&&a.stamp-a.land6<6){const u=x-a.rx,v=y-a.ry;if(Math.hypot(u,v)>.05){const w=Math.atan2(u,v);if(Math.abs(arc(w-a.ra))<1.2)face=w}}
 // 의자를 돌아 들어가고 나올 때는 그리는 길이 계산한 길과 조금 다름: 몸은 그리는 길을 봄
 if(a.goal&&(a.chair>=0||a.exitChair>=0)&&!a.cart7&&!a.seat9&&c.tx!=null){const u=x-c.tx,v=y-c.ty;if(Math.hypot(u,v)>.012*Math.max(1,step*20)){const o=arc(Math.atan2(u,v)-face);if(Math.abs(o)<.8)c.bend6=o}else c.bend6=(c.bend6||0)*.8;face+=c.bend6||0}else c.bend6=0
 c.tx=x;c.ty=y
 // The cart solver already limits speed and swivel. During a straight
 // pull, drive the feet from that same displacement instead of braking.
 if(grip42)face=a.pa+arc(a.a-a.pa)*alpha
 c.face=face
 for(let k=0;k<n;k++){
   const v=1/(n-k),q=(k+1)/n,wx=ox+(x-ox)*q,wy=oy+(y-oy)*q
   const mu=a.homeBody38||grip42?1:1-Math.exp(-h*(small&&a.goal?5.5:23))
   let dx=(wx-a.rx)*mu,dz=(wy-a.ry)*mu
   // Damp the translation when sharply reversing. The simulation body still
   // owns the lane. Limit lag and pay it back over the next recovery step.
   if(a.seat9){dx=(x-a.rx)*v;dz=(y-a.ry)*v} // 의자 대본: 정한 자리를 그대로 밟음
   let d=Math.hypot(dx,dz)
   if(d>0&&!a.seat9){
     const cap=(a.speed+.255)*h
     let gain=Math.min(1,cap/d)
     if(c.dx!=null&&seg>.049){
       let dot=(c.dx*dx+c.dz*dz)/d
       if(dot<-.12)c.brake=.102
     }
     if(c.brake>0){gain*=1-.68*c.brake/.102;c.brake-=h}
     // Plant and pivot for a sharp about-face. Bound visual delay so that
     // the agent cannot move a full body width away from the simulated centre.
     const back=(Math.sin(a.ra)*dx+Math.cos(a.ra)*dz)/d
     if(back<.905&&seg>.02){// 몸이 25도 넘게 덜 돌았으면 먼저 돎(늦어지는 것은 18 cm까지)
       const spare=Math.max(0,(Math.hypot(wx-a.rx,wy-a.ry)-.18)/d)
       gain=Math.min(gain,Math.max(spare,h*.11/d))
     }
     if(d>.001){c.dx=dx/d;c.dz=dz/d}
     if(a.homeBody38||grip42)gain=1 // 8Hz 보행로에서 속도와 제동을 이미 적용함
     d*=gain;dx*=gain;dz*=gain
   }
   a.rx+=dx;a.ry+=dz
   const speed=d/Math.max(h,.00001)
   c.run=clamp(c.run+h*(speed>.26?1/.34:-1/.30))
   // Match the v5 world position and steering exactly. The gait envelope
   // anticipates the final planted step and eases the arms and spine first.
   const stopping=a.goal&&!a.homeBody38&&a.state!=='approach'&&a.state!=='gate'
   const remain=stopping?Math.hypot(a.goal[0]-a.rx,a.goal[1]-a.ry):4
   const desired=speed>.26?(stopping?.26+.74*ease4(remain/(.73*a.speed)):1):0
   const strength=c.strength6||0
   c.strength6=strength+clamp(desired-strength,-h/.52,h/.85)
   a.walk=ease4(c.strength6)
   const want=arc(c.face-a.ra),rate=(330+50*ease4(c.run))*PI/180
   const yaw=grip42?want*v:clamp(want*(1-Math.exp(-h*20)),-h*rate,h*rate)
   a.ra+=yaw
   const lead=clamp(want*.83,-.31,.31)
   c.lead+=(lead-c.lead)*(1-Math.exp(-h*(Math.abs(lead)>.089?21:7)))
   c.tilt+= (clamp(yaw/Math.max(.0001,h)*.014,-.044,.044)*a.walk-c.tilt)*Math.min(1,h*6.7)
   strideFoot(a,d,h,dx,dz,yaw)
   if(c.armPhase==null||!a.walk)c.armPhase=a.phase
   else{
     const gap=arc(TAU*(a.phase-c.armPhase))/TAU
     c.armPhase=(c.armPhase+clamp(gap,-.28*h,1.13*h)+1)%1
   }
 }
}
function rng32(seed){
 let s=seed|0
 return ()=>{s=(s+0x6d2b79f5)|0;let n=Math.imul(s^s>>>15,1|s);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}
}

// 화면에 쓴 행만 보낸다. GPU 텍스처는 최초 크기에서 두 배씩만 커진다.
// 원본 배열 전체는 poses / reach가 그대로 쓰므로 인덱스와 CPU 정밀도는 바뀌지 않는다.
function rows31(t,used){
  const im=t.image
  if(!t.full31)t.full31=im.data
  let h=t.height31||16
  if(!t.height31||used>h){
    const cols=im.width*4,cap=t.full31.length/cols
    while(h<used)h*=2
    h=Math.min(h,cap)
    if(im.height!==h){t.dispose();im.height=h;im.data=t.full31.subarray(0,h*cols)}
    t.height31=h
  }
  // 한 장에 층·시간표·주차 사람이 같은 표를 차례로 씀: 이번에 쓴 줄까지만 보냄
  if(globalThis.Rows46)globalThis.Rows46(t,used,h);else t.needsUpdate=true
}
function bytes31(text){
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text)
  const s=atob(text),out=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i)
  return out
}
// 2개 모형의 그림을 먼저 준비하고, 순서대로 조립한다. 한 단계의 작은 조각은 함께 푼다.
async function blocks31(s,bin,inflate){
  const b={},keys=Object.keys(s.b)
  await Promise.all(keys.map(async k=>{
    const p=s.b[k];b[k]=await inflate(bin.subarray(p[0],p[0]+p[1]))
  }))
  return b
}
async function rest31(){
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
  else await new Promise(ok=>setTimeout(ok,0))
}
async function stock31(T,D,uni,fill,flip){
  const image=async()=>{
    if(!D.atlas||typeof Image==='undefined')return
    const im=new Image();im.src=D.atlas;await im.decode()
    const t=new T.Texture(im);if(flip)t.flipY=false
    t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;uni.map.value=t
  }
  const unpack=async()=>{
    if(D.raw){fill(D.raw);return}
    const stream=new Blob([bytes31(D.bin)]).stream().pipeThrough(new DecompressionStream('deflate'))
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
    await rest31()
    fill(bytes)
  }
  await Promise.all([image(),unpack()])
}
