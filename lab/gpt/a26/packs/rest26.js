/* AN'S rest26 · 멈추면 안 그리기. 화면에 보이는 것이 하나도 안 움직이면 마지막 그림을 그대로 둔다.
   모양·거리 단계는 건드리지 않음. ?perf=1 이면 속도 숫자를 보여 줌(그림은 같음). */
(function(G){
'use strict'
const {hypot,abs,max,min}=Math
function current(){return typeof activeKey==='string'&&typeof lower!=='undefined'&&lower&&(parseInt(activeKey)>0||activeKey==='B1')}
function region(p,x,y,z,dx,dy,dz){
 const e=p.elements
 for(let i=0;i<3;i++)for(let j=-1;j<2;j+=2){
  const a=e[3]+j*e[i],b=e[7]+j*e[i+4],c=e[11]+j*e[i+8]
  if(a*x+b*y+c*z+e[15]+j*e[12+i]+abs(a)*dx+abs(b)*dy+abs(c)*dz<0)return false
 }
 return true
}
// Read-only frame instrumentation. With no perf parameter WebGL is untouched.
const flags=new URLSearchParams(location.search),probe=flags.get('perf')==='1'
for(const k of (flags.get('off47')||'').split(','))if(/^ANS_\w+47$/.test(k))G[k]=false // 견주기: 주소에 &off47=ANS_LAG47,ANS_BEAT47 …
const poseLock=flags.has('pose')||flags.get('settle')==='1'
function time(){return poseLock&&typeof b5Time==='number'?b5Time*1000:performance.now()}
const live={state:'cold',seq:0,held:0}
let note,record=false,triangles=0,calls=0,previous=0,start=0,lastUpdate=0,level26='',frameNo=0,frameSum=0,lastTri=0,lastCall=0
function meter(renderer){
 if(!probe||note)return
 note=document.createElement('div');note.id='ans-perf-26';note.setAttribute('aria-live','off')
 note.style.cssText='position:fixed;z-index:2147483600;right:max(8px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 54px);pointer-events:none;white-space:pre;text-align:right;font:600 11px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#ebffed;background:rgba(6,22,27,.85);border:1px solid #70888588;border-radius:7px;padding:4px 7px;text-shadow:none;'
 note.textContent='측정 준비';document.body.appendChild(note)
 const gl=renderer.getContext()
 for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
  if(!gl[key])continue
  const fn=gl[key],idx=key.startsWith('drawArrays')?2:1,instanced=key.endsWith('Instanced')
  gl[key]=function(mode){
   const n=arguments[idx],instances=instanced?arguments[arguments.length-1]:1
   if(record&&n&&instances){
    calls++
    if(mode===gl.TRIANGLES)triangles+=Math.floor(n/3)*instances
    else if(mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP)triangles+=max(0,n-2)*instances
   }
   return fn.apply(this,arguments)
  }
 }
}
// 박자(12/29 렉, 광수 "프레임 드랍 없이 쾌적하게"): 넓게 볼 때 걷는 사람은 한 장에 화면 점 하나의 4분의 1쯤만 움직임.
// 그래서 두 장에 걸쳐 가도 화면 점 하나를 못 넘는 거리에서만 '사람 셈·시간표 사람'과 '층 사람 몸'을 한 장씩 번갈아 함. 그림은 매 장 새로 그림(돌리기·확대는 늘 60장).
// 사람 수·모양·거리 단계는 안 건드림. 가까이 가면(점 하나를 넘으면) 저절로 매 장. 팔다리는 전에도 이 거리에서 네 장에 한 번 풀었고(reuse6) 지금도 같음.
// 길의 차·오토바이(한 장에 2점 넘게 감)와 비는 번갈아 하면 뚝뚝 끊겨 보이므로 늘 매 장(12/30 이어 보기로 확인: tools/beat_strip.py). 세 장으로 나누는 것도 다리가 끊겨 뺌.
// 끄기: ANS_LAG47=false, 박자만 끄기: ANS_BEAT47=false 또는 &beat47=0
const beat={n:0,k:1,on:false,live:false/* 화면 고리 안에서 그리는 중(검사 도구가 손으로 그리는 장에는 안 쉼) */,at:0,gap:17,done:Object.create(null),part:{셈:0,하루:0,무리:1}}
function pace(now){
 beat.n++;beat.live=true
 const gap=min(100,max(4,now-beat.at));beat.at=now;beat.gap+=(gap-beat.gap)*.1
 let k=1
 if(!(G.ANS_LAG47===false||G.ANS_BEAT47===false||flags.get('beat47')==='0'||typeof readPose!=='function'||poseLock||G.Day33?.speed>1||typeof activeKey==='string'&&activeKey==='16F'/* 쉬는 장에 식탁 위가 조금 달라져 이 층은 뺌 */||G.B5&&lower&&(G.B5.inside||G.B5.referenceKey||G.B5.lid))){
  const dots=2*1.4*(R.domElement.height/readPose()[5])*beat.gap*.001 // 걷는 사람(1.4 m/s)이 두 장 동안 가는 화면 점
  if(dots<(beat.k>1?1.12:1)&&beat.gap<(beat.k>1?42:38))k=2
 }
 beat.k=k;beat.on=k>1
}
const Lag47=G.Lag47={beat,skip:w=>beat.on&&beat.live&&(beat.n&1)!==beat.part[w]&&beat.n-beat.done[w]<2,did(w){beat.done[w]=beat.n}}
function begin26(now,key){
 pace(now)
 if(!probe)return
 if(key!==level26){lastTri=lastCall=0;level26=key;start=now;frameNo=frameSum=previous=lastUpdate=0}
 else if(now-start>3000){start=now;frameNo=frameSum=previous=lastUpdate=0}
 triangles=calls=0;record=true
}
function finish26(now){
 beat.live=false
 if(!probe)return
 record=false
 if(calls){
  if(previous&&now>previous&&now-previous<1200)frameSum+=now-previous
  previous=now;frameNo++;lastTri=triangles;lastCall=calls
 }
 if(now-lastUpdate>=420||!lastUpdate){
  const idle=!calls&&(live.state==='hold'||paused||!previous||now-previous>500)
  const fps=idle?0:frameNo*1000/max(now-start,16)
  const dt=frameSum&&frameNo?frameSum/frameNo:0
  if(idle)previous=0
  const read=idle?'정지  0 FPS · 0 ms':(!frameNo||now===start?'측정 중':fps.toFixed(1)+' FPS · '+(dt||1000/max(fps,1)).toFixed(1)+' ms')
  note.textContent=lastCall?read+'\n'+(idle?'마지막 ':'')+lastTri.toLocaleString('en-US')+' △ · '+lastCall+'회':'측정 준비'
  lastUpdate=now
  if(now-start>=900){start=now;frameNo=frameSum=0}
 }
}
// A conservative activity mask in world coordinates. A change to the pose,
// light, frame size, media, doors, simulation or section invalidates reuse.
let epoch=0
for(const event of ['pointerdown','pointerup','keydown','resize','visibilitychange','pageshow','focus','webglcontextrestored','change','click','loadeddata','load'])addEventListener(event,()=>epoch++,true)
const rest26=new WeakMap()
// Lift cars, landing doors and treads that really moved since the last check,
// and only those inside the picture.
const motion26=new WeakMap()
let stale26=true
function moving(rail,pv){
 rail.root.updateWorldMatrix(true,false)
 const e=pv.clone().multiply(rail.root.matrixWorld).elements,wx=hypot(e[0],e[4],e[8]),wy=hypot(e[1],e[5],e[9])
 let seen=stale26;stale26=false
 for(const m of rail.root.children){
  if(!m.isInstancedMesh||!m.instanceMatrix||!m.instanceColor)continue
  // Culling swaps the array while drawing. Compare the authored one only.
  const a=m.userData.authored26||m.instanceMatrix.array,n=a.length/16
  let b=motion26.get(m)
  if(!b||b.n!==n||b.a!==a){/* first look at this batch */b={n,a,v:new Float32Array(n*4)};motion26.set(m,b);seen=true;for(let i=0;i<n;i++)for(let k=0;k<4;k++)b.v[i*4+k]=a[i*16+(k?11+k:0)];continue}
  for(let i=0,j=0,k=0;i<n;i++,j+=16,k+=4){
   const x=a[j+12],y=a[j+13],z=a[j+14]
   if(b.v[k]===a[j]&&b.v[k+1]===x&&b.v[k+2]===y&&b.v[k+3]===z)continue
   const Y=b.v[k+2]
   b.v[k]=a[j];b.v[k+1]=x;b.v[k+2]=y;b.v[k+3]=z
   if(seen||y<-100&&Y<-100)continue
   const h=max(y,-100),r=.6*hypot(a[j],a[j+1],a[j+2],a[j+4],a[j+5],a[j+6],a[j+8],a[j+9],a[j+10])
   if(abs(e[0]*x+e[4]*h+e[8]*z+e[12])<1+r*wx&&abs(e[1]*x+e[5]*h+e[9]*z+e[13])<1+r*wy)seen=true
  }
 }
 return seen
}
// What a material shows: picture, its place, colour, and any number or picture
// that its own program reads. Films and moving signs change one of these.
function look(m){
 let v=(m.opacity??1)*7+(m.color?m.color.r*3+m.color.g*5+m.color.b*11:0),k=1
 const pic=t=>{v+=(t.version+t.offset.x*17+t.offset.y*29+t.repeat.x*37+t.repeat.y*41)*(k+=1.37)}
 if(m.map?.isTexture)pic(m.map)
 if(m.emissiveMap?.isTexture)pic(m.emissiveMap)
 if(m.isShaderMaterial)for(const n in m.uniforms){
  const x=m.uniforms[n]?.value
  if(typeof x==='number')v+=x*(k+=1.37)
  else if(x?.isTexture&&x.offset)pic(x)
 }
 return v
}
// Where a part stands and what it is made of. A swinging leaf, a hidden or
// shown part and a rewritten batch all change one of these numbers.
function place(o){
 const m=o.matrixWorld.elements,g=o.geometry,r=g.drawRange
 let v=m[0]*3.1+m[2]*5.3+m[5]*7.7+m[8]*11.9+m[12]*1.3+m[13]*1.7+m[14]*2.3+(o.visible?1:0)*97
 v+=(g.attributes.position?.version||0)*13.7+(g.index?.version||0)*19.1+(o.instanceMatrix?.version||0)*23.3+(o.isInstancedMesh?o.count:0)*.37
 return v+(r.count<1e9?r.count*.011:0)
}
// Doors kept open are part of the furniture. A door counts while it swings.
const doorSum=list=>{let v=0;if(list)for(let i=0;i<list.length;i++)v+=(i+1)*(list[i].open||0);return v}
function rest(C,cam,span,result,refresh,settle){
 live.state='draw'
 live.why=live.part=null
 const skip=probe&&!lastCall||settle||refresh||poseLock||!cam.isOrthographicCamera||result.referenceKey||result.lid||result.inside||result.wallBusy||C.photoExterior||!current()||typeof dirty!=='undefined'&&dirty
 // While the camera moves there is nothing to decide. Start afresh afterwards.
 if(skip){stale26=true;rest26.delete(C);return false}
 const T=C.THREE,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const rail=C.lifts18,ride=!rail||moving(rail,pv)
 const first=C.floor12===1,unit=first&&G.Unit21,info=unit&&unit.report()
 if(first&&!unit)return false
 const floor=C.section12?.height??0
 const hit=(x,z,dx,dz)=>region(pv,x,floor+1.6,z,dx,2.6,dz)
 const s=C.deck25?.service
 const stamp=[epoch,day,rt.width,rt.height,!!result.high,info?.repack,info?.hWall,doorSum(unit&&unit.doors),doorSum(C.doors),s?.phase,s?.alarm].join(':')
 let b=rest26.get(C)
 if(!b||b.stamp!==stamp||b.cam!==cam){
  // Turntable in the showroom, revolving door at the main entrance.
  let busy=first&&(region(pv,300,2,-53.5,12.8,2.4,7.5)||hit(300,12.1,8.8,5.6))
  const clips=[],seen=new Set();live.reasons=[!!busy]
  const fr=new T.Frustum().setFromProjectionMatrix(pv)
  const parts=[]
  C.scene.updateMatrixWorld()
  ;(C.scene.parent||C.scene).traverseVisible(o=>{
   if(!o.isMesh)return
   const mat=o.material
   if(o.isSkinnedMesh||o.morphTargetInfluences?.length||o.userData?.isAnimated){
    if(!o.frustumCulled||o.isInstancedMesh||fr.intersectsObject(o)){busy=true;live.reasons.push(o.name)}
   }
   if(!mat||!o.frustumCulled&&o.name.startsWith('EV ·')||o.frustumCulled&&!fr.intersectsObject(o))return
   if(o.geometry&&!(rail&&o.parent===rail.root))parts.push([o,place(o)])
   for(const m of Array.isArray(mat)?mat:[mat])if(!seen.has(m)){seen.add(m);clips.push([m,look(m)])}
  })
  b={cam,stamp,busy,clips,parts};rest26.set(C,b)
  return false
 }
 if(b.busy||ride){live.why=ride?'lift':'car';return false}
 const film=b.clips.some(([m,v])=>look(m)!==v)
 C.scene.updateMatrixWorld()
 const part=b.parts.find(([o,v])=>place(o)!==v)
 if(part)live.part=part[0].name+' / '+(part[0].parent?.name||'')
 if(b.busy||ride||film||part||G.Life20?.stats?.()?.visible){
  live.why=[b.busy&&'car',ride&&'lift',film&&'film',part&&'part','people'].find(Boolean)
  if(film||part)rest26.delete(C);return false
 }
 live.state='hold';live.held++;return true
}
// The basement keeps its shop floor as a picture and only adds treads and
// lift cars to it. Without either there is nothing to present again.
function restB1(T,cam,rail,fresh,settle,stairs){
 live.state='draw'
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const ride=rail?moving(rail,pv):false,stamp=[epoch,day,rt?.width,rt?.height].join(':')
 const same=restB1.stamp===stamp&&restB1.cam===cam;restB1.stamp=stamp;restB1.cam=cam
 if(probe&&!lastCall||settle||fresh||!same||poseLock||stairs||ride||typeof dirty!=='undefined'&&dirty||G.Life20?.stats?.()?.visible)return false
 live.state='hold';live.held++;return true
}

G.Rest26={meter,begin26,finish26,live,rest,restB1,time}
})(globalThis)
