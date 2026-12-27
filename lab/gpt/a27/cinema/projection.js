// Screen files are packed at build time. A missing file never causes a network request.
function screen11(C,id,x,y,h,w,H,face,r=0){
 const isEast=face==='E',a=face11[face]||0,n=r?36:1,g=new T.PlaneGeometry(w,H,n,1),p=g.attributes.position
 if(r)for(let i=0;i<p.count;i++)p.setZ(i,r-Math.sqrt(r*r-p.getX(i)**2))
 const m=new T.MeshBasicMaterial({color:linear11('#101522'),side:T.DoubleSide})
 const o=new T.Mesh(g,m);o.rotation.y=a;o.position.set(x,h,-y);C.add(o,true)
 const glow=new T.SpotLight(0xffd8a5,0,14,Math.PI/3,.7,1)
 glow.position.set(x+.06*Math.sin(a),h,-y+.06*Math.cos(a));glow.target.position.set(x+10*Math.sin(a),h-2,-y+10*Math.cos(a))
 C.add(glow,true);C.add(glow.target,true)
 const from=[null,[46.3,24.7,5.95],[40,50,4.85],[40,50,11.35],[55,15,14.35]][id]
 let A=new V(from[0],from[2],-from[1]),B=new V(x,h,-y)
 let cone=new T.Mesh(new T.CylinderGeometry(.04,H*.49,A.distanceTo(B),16,1,true),new T.MeshBasicMaterial({color:0xaabcd1,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.FrontSide}))
 cone.position.lerpVectors(A,B,.5);cone.quaternion.setFromUnitVectors(new V(0,1,0),A.clone().sub(B).normalize())
 C.add(cone,true);cone.visible=false
 const s=board12(C,'S-HALL'+id,x,y,h,w,H,face,o)
 Object.assign(s,{id,glow,cone,from})
 return o
}
const reelImages=new Map(),reelURL=new Map()
function still12(k){
 if(!k)return
 const p=reel12.posters[k]||k
 const name=[k+'_end.jpg',p+'.jpg',p+'.png',p+'_poster.jpg'].find(n=>cinemaAssets[n])
 if(!name)return
 // A file: image may decode successfully but still taint both the canvas
 // and every dependent WebGL texture. Never cache a file: response here.
 if(typeof offline18!=='undefined'&&offline18&&!cinemaAssets[name].startsWith('data:')){
  const key=cinemaAssets[name].split('/').at(-1).replace('.webp','')
  Loader18.load('still-'+key).then(()=>{dirty=true}).catch(e=>R6Health.failure(e))
  return
 }
 if(!reelImages.has(name)){
  const img=new Image();img.src=cinemaAssets[name];reelImages.set(name,img)
  img.onload=()=>{dirty=true}
 }
 return reelImages.get(name)
}
function filmURL(name){
 if(!reelURL.has(name)){
  const data=cinemaAssets[name+'.mp4']
  if(!data)return
  if(!offline18)return data
  if(!videoCache18[name]){
   if(!asked18.has(name)){
    asked18.add(name)
    Loader18.load('clip-'+name).then(()=>{dirty=true}).catch(()=>{asked18.delete(name)})
   }
   return ''
  }
  const a=atob(videoCache18[name]),b=new Uint8Array(a.length)
  delete videoCache18[name]
  for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i)
  reelURL.set(name,URL.createObjectURL(new Blob([b],{type:'video/mp4'})))
 }
 return reelURL.get(name)
}
function player12(){
 const v=document.createElement('video')
 v.defaultMuted=true;v.muted=true;v.playsInline=true;v.preload='metadata';v.disablePictureInPicture=true
 return v
}
function board12(C,name,x,y,h,w,H,face,o){
 const yard=name==='S-OUT',hall=name.startsWith('S-HALL'),portrait=H>w
 const ctx=(width,height,read=false)=>{
  const cv=document.createElement('canvas');cv.width=width;cv.height=height
  return cv.getContext('2d',{willReadFrequently:read})
 }
 const paper=ctx(portrait?456:yard?1536:name==='S-LOBBY1'&&C.ground199?1200:1024,portrait?810:yard?686:name==='S-LOBBY1'&&C.ground199?675:576)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(paper.canvas),toneMapped:false,side:T.DoubleSide})
 mat.map.encoding=T.sRGBEncoding
 if(!o)o=C.plane(x,y,h,w,H,face,mat)
 else o.material=mat
 o.name=name;o.userData.live11=true
 // 모든 화면 공통(광수 12/24 "스크린이 각도에 따라 안 보인다"): 앞면에만 영상, 뒤에서 보면 꽉 찬 짙은 판. 화면에 매달아 자리·보임·자르는 높이가 늘 같음.
 mat.side=T.FrontSide
 const rear=new T.Mesh(o.geometry,new T.MeshBasicMaterial({color:new T.Color('#2c3036').convertSRGBToLinear(),side:T.BackSide,toneMapped:false}))
 rear.name=name+' · 뒷면';rear.userData.live11=true;rear.position.z=-.002;o.add(rear)
 rear.onBeforeRender=()=>{const q=mat.clippingPlanes;if(rear.material.clippingPlanes!==q){rear.material.clippingPlanes=q;rear.material.needsUpdate=true}}
 const s={x,y,h,w,H,name,o,m:mat,yard,hall,ctx:ctx(16,9,true),paper,card:mat.map,visible:false,mode:'still',last:-10,failed:new Set(),dim:.4}
 if(yard){
  s.glow=new T.PointLight(0xffd8a5,0,29,2);s.glow.position.set(40,23,-14);C.add(s.glow,true)
 }
 C.screens.push(s)
 if(hall)s.id=Number(name.slice(-1));s.first=slot12(s,0,12*60)
 let image=still12(s.first.file)
 if(image)C.pending.push(image.decode().catch(()=>{}))
 return s
}
function time12(t){
 const external=window.SIM?.now?.()
 return window.CINEMA?.minutes??(external!==undefined&&external!==720?external:[720,1050,1260][Math.max(0,day)]+t/60)
}
function slot12(s,t,min){
 const n=s.name,night=min>=1020&&min<1320,sec=(min*60+86400)%86400,ok=file=>!!cinemaAssets[file+'.mp4']
 if(s.hall&&globalThis.Day33?.night362)return Day33.night362.screen.projector(s.id)
 if(s.hall)return {file:'hall'+s.id,play:true,pos:sec%8}
 if(min<600||min>=1320)return {file:'off'}
 let dur=8,movie=true,list
 if(s.yard){
  if(night)list=reel12.night.map(k=>k==='ad_winter_1'&&window.ANS_SEASON!=='겨울'?'ad_summer_1':k).filter(k=>ok(k)||['schedule','performance'].includes(k))
  else {movie=false;list=reel12.day;dur=10}
 }else if(n==='S-CAFE4')list=reel12.cafe
 else if(n==='S-LOBBY1'){
  let i=Math.floor(sec/28)%reel12.square.length,p=sec%28,k=reel12.square[i]
  return p<20?{file:'시각1',next:k}:{file:k,play:true,pos:p-20}
 }else{
  movie=false;dur=6
  list=n.startsWith('S-B1')?reel12.gate:n==='S-LOBBY7'?['시각2','hall4']:['menu','upcoming_0'+({5:2,6:6,7:7}[n.slice(-1)]||1)]
 }
 const i=(Math.floor(sec/dur)+(n==='S-B1-2'?4:0))%list.length,k=list[i],pos=sec%dur
 return {file:k,pos,play:movie,next:list[(i+1)%list.length],fade:movie?0:Math.max(0,pos-dur+1),last:k==='performance'&&min>=1315}
}
function paint12(s,q){
 const {paper:g,card}=s,w=g.canvas.width,h=g.canvas.height,off=q.file==='off',img=still12(q.file)
 let stamp=q.file+' '+Math.round((q.fade||0)*24)+' '+(img?.naturalWidth||0)
 if(stamp===s.frame)return
 s.frame=stamp
 function paint(im,k){
  g.fillStyle=off?'#000':'#1F2A44';g.fillRect(0,0,w,h)
  if(!im?.naturalWidth)return
  const iw=im.naturalWidth,ih=im.naturalHeight,f=((s.yard||s.hall)&&iw>ih?Math.max:Math.min)(w/iw,h/ih) // 관 스크린은 그림 비율 그대로 두고 넘치는 위아래만 자름(전에는 16:9 그림을 2.39:1로 잡아 늘림)
  if((s.yard||s.hall||s.name==='S-LOBBY1')&&iw<ih){ // 세로 포스터는 양옆을 같은 그림으로 옅게 채움(로비 전광판도 12/25)
   g.save();g.globalAlpha*=s.yard?.22:.38;let r=w/iw;g.drawImage(im,0,(h-ih*r)/2,w,ih*r);g.restore()
   if(s.yard&&(k==='upcoming_02'||k==='upcoming_07')){
    g.textAlign='center';g.font='600 38px Pretendard';g.fillStyle='#F4F1EA';g.fillText(k==='upcoming_02'?'1월 20일 개봉':'3월 17일 개봉',w*.19,h*.52)
   }
  }
  g.drawImage(im,(w-iw*f)/2,(h-ih*f)/2,iw*f,ih*f)
 }
 paint(img,q.file)
 if(q.fade>0){g.globalAlpha=q.fade;paint(still12(q.next),q.next);g.globalAlpha=1}
 card.needsUpdate=true
}
function overlay12(s,q){
 const k=q.file
 let cue=reel12.overlay.find(a=>a.file===k)
 if(!s.hall&&q.play&&reel12.titles[k])cue={text:reel12.titles[k],pos:'left',size:39,t0:5,t1:8}
 if(!cue||!q.play||q.pos<cue.t0||q.pos>=cue.t1){if(s.overlay)s.overlay.visible=false;return}
 if(!s.overlay){
  const b=document.createElement('canvas');b.width=1024;b.height=576
  s.g=b.getContext('2d')
  const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(b),side:s.hall?T.FrontSide:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false})
  m.map.encoding=T.sRGBEncoding
  let o=s.overlay=new T.Mesh(s.o.geometry,m);o.position.copy(s.o.position);o.quaternion.copy(s.o.quaternion);o.scale.copy(s.o.scale)
  o.position.add(new V(0,0,.012).applyQuaternion(o.quaternion));if(s.yard)o.position.z=s.o.position.z-.014
  o.renderOrder=6;s.o.parent.add(o)
 }
 s.overlay.visible=true;s.overlay.material.opacity=Math.min(1,(q.pos-cue.t0)/.8)
 const logo=cue.logo&&still12('로고_01_dark')
 const stamp=k+String(q.last)+String(logo?.naturalWidth)
 if(s.stamp===stamp)return
 s.stamp=stamp
 let g=s.g;g.clearRect(0,0,1024,576)
 g.fillStyle='#F4F1EA';g.shadowColor='#000';g.shadowBlur=6;g.shadowOffsetY=1
 g.textAlign=cue.pos;g.textBaseline='middle'
 let x=cue.pos==='right'?950:cue.pos==='center'?512:68,y=cue.logo?386:cue.pos==='center'?285:418
 if(logo?.naturalWidth)g.drawImage(logo,321,136,382,153)
 let lines=(q.last?'오늘 상영 끝':cue.text).split('\n')
 lines.forEach((v,i)=>{g.font='600 '+(i?25:cue.size)+'px Pretendard,sans-serif';g.fillStyle=i?'#B89B6A':'#F4F1EA';g.fillText(v,x,y+47*i)})
 if(cue.rating){
  g.shadowBlur=0;g.beginPath();g.fillStyle=cue.rating==='12'?'#F3C82D':'#358855';g.arc(927,420,29,0,Math.PI*2);g.fill()
  g.fillStyle=cue.rating==='12'?'#1F2A44':'#F4F1EA';g.font='700 23px Pretendard';g.textAlign='center';g.fillText(cue.rating,927,420)
 }
 s.overlay.material.map.needsUpdate=true
}
function play12(C,s,q,active){
 let k=q.file,v=s.video
 if(!active||s.failed.has(k)){if(v&&!v.paused)v.pause();return false}
 if(!filmURL(k))return false
 if(s.loaded!==k){
  s.loaded=k;s.decoded=null;v?.pause()
  if(C.warmFilm?.key===k){
   let warm=C.warmFilm;C.warmFilm=null
   if(v){v.removeAttribute('src');v.load()}
   v=warm.v
  }else {v=v||player12();v.src=filmURL(k)}
  s.video=v;v.loop=!!s.hall
  s.texture?.dispose();s.texture=new T.VideoTexture(v);s.texture.encoding=T.sRGBEncoding
  v.onerror=()=>s.failed.add(k)
  v.onloadedmetadata=()=>{if(s.loaded===k&&Number.isFinite(v.duration))v.currentTime=Math.min(q.pos||0,v.duration-.05)}
  if(v.readyState>=1)v.onloadedmetadata()
 }

 if(v.paused&&!v.ended&&!s.starting){
  s.starting=v.play().catch(e=>{if(e.name!=='AbortError')s.failed.add(k)}).finally(()=>{s.starting=null})
 }
 if(v.readyState<2||v.paused||v.seeking||!v.videoWidth)return false
 // Some WebViews report ready while the compositor still has a blank frame.
 // Hold the printed programme until the decoder actually hands us an image.
 if(s.decoded!==k){
  s.ctx.drawImage(v,0,0,16,9)
  const px=s.ctx.getImageData(0,0,16,9).data
  let lit=0
  for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]>30)lit++
  if(!lit)return false
  s.decoded=k;s.texture.needsUpdate=true
 }
 let r=(v.videoWidth/v.videoHeight)/(s.w/s.H)
 s.texture.repeat.set(Math.min(1,1/r),Math.min(1,r))
 s.texture.offset.set((1-s.texture.repeat.x)/2,(1-s.texture.repeat.y)/2)
 return true
}
function stopReels12(C){
 for(let s of C.screens){s.video?.pause();if(s.glow)s.glow.intensity=0;if(s.cone)s.cone.visible=false}
 C.warmFilm?.v.pause()
}
function oTilt12(s){return s.o.quaternion}
function project11(C,camera,center,t,stopped,active){
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const minutes=time12(t),eye=camera.getWorldDirection(new V()),waiting=[]
 C.scene.updateMatrixWorld(true)
 for(let s of C.screens){
  let {o}=s,d=center.distanceTo(new V(...PLAN.world(s.x,s.y,s.h)))
  s.visible=active&&o.parent.visible&&o.visible&&f.intersectsObject(o)&&d<=(s.yard?250:120)&&(s.h-Half(s)<(C.cutHeight??Infinity))
  s.q=s.evac199?{file:'off'}:slot12(s,t,minutes)
  if(s.visible&&s.q.play&&!stopped&&cinemaAssets[s.q.file+'.mp4']&&!s.failed.has(s.q.file)){
   s.area=s.w*s.H*Math.abs(eye.dot(new V(0,0,1).applyQuaternion(o.quaternion)))
   s.rank=s.yard?4:s.hall?3:s.name==='S-CAFE4'?2:1
   waiting.push(s)
  }
 }
 function Half(s){return s.H/2}
 const chosen=waiting.sort((a,b)=>b.area-a.area||b.rank-a.rank).slice(0,C.lite?1:2)
 for(const s of C.screens)if(!chosen.includes(s)&&s.video&&!s.video.paused)s.video.pause()
 let activeGlow=0
 for(let s of C.screens){
  if(s.evac199){
   if(s.video&&!s.video.paused)s.video.pause()
   if(s.overlay)s.overlay.visible=false
   if(s.frame!=='emergency199'){
    const g=s.paper,w=g.canvas.width,h=g.canvas.height
    g.fillStyle='#0B0D12';g.fillRect(0,0,w,h)
    g.fillStyle='#FFFFFF';g.font='bold '+Math.round(.32*h)+'px Pretendard,sans-serif';g.textAlign='center';g.textBaseline='middle'
    g.fillText('출구',w*.5,h*.32)
    g.strokeStyle='#FFFFFF';g.lineWidth=.056*h;g.lineJoin='round';g.beginPath()
    g.moveTo(w*.5,h*.54);g.lineTo(w*.5,h*.88);g.lineTo(w*.39,h*.70);g.moveTo(w*.5,h*.88);g.lineTo(w*.61,h*.70);g.stroke()
    s.card.needsUpdate=true;s.m.map=s.card;s.m.color.setScalar(1);s.m.needsUpdate=true;s.frame='emergency199'
   }
   s.mode='exit';continue
  }
  const q=s.q,on=play12(C,s,q,chosen.includes(s))
  if(!s.visible){if(s.glow)s.glow.intensity=0;if(s.cone)s.cone.visible=false;continue}
  if(!on)paint12(s,q)
  const matMap=on?s.texture:s.card
  if(s.m.map!==matMap){s.m.map=matMap;s.m.needsUpdate=true}
  s.mode=on?'video':q.file==='off'?'off':'still'
  s.emission=q.file==='off'?0:s.yard?(minutes>=1020?.5:.15):1
  s.m.color.setScalar(s.emission===0?0:s.yard?.63+s.emission:s.nit199?s.nit199/600:.99)
  overlay12(s,q)
  if(!s.glow)continue
  const shining=!!s.emission&&(s.hall?activeGlow++<2:minutes>=1020)
  if(s.cone)s.cone.visible=shining&&Math.abs(eye.dot(new V(0,0,1).applyQuaternion(oTilt12(s))))<.89&&C.mode==='1F'&&C.floor12===1
  if(s.hall){
   let step=Math.max(0,Math.min(.2,t-(s.tick||0)))*.35/4
   s.tick=t;s.dim=Math.min(.4,Math.max(.05,s.dim+(on?-step:step)));C.hallDim?.(s.id,globalThis.Day33?.night362?.screen.lamps(s.id,globalThis.Day33.minute)??s.dim)
  }
  if(!shining){s.glow.intensity=0;continue}
  if(t>=s.last&&t-s.last<.2)continue
  s.last=t
  const a=s.ctx;a.drawImage(on?s.video:s.paper.canvas,0,0,16,9)
  let pix=a.getImageData(0,0,16,9).data,r=0,g=0,b=0
  for(let i=0;i<pix.length;i+=4){r+=pix[i];g+=pix[i+1];b+=pix[i+2]}
  let d=255*144,l=(r*.2126+g*.7152+b*.0722)/d
  s.glow.color.setRGB(r/d,g/d,b/d);s.glow.intensity=s.hall?.6+l*1.4:.4+.5*l
  if(s.cone)s.cone.material.color.copy(s.glow.color).addScalar(.15)
 }
}
