// Screen files are packed at build time. A missing file never causes a network request.
function screen11(C,id,x,y,h,w,H,face,r=0){
 const isEast=face==='E',a=face11[face]||0,n=r?36:1,g=new T.PlaneGeometry(w,H,n,1),p=g.attributes.position
 if(r)for(let i=0;i<p.count;i++)p.setZ(i,r-Math.sqrt(r*r-p.getX(i)**2))
 const m=new T.MeshBasicMaterial({color:linear11('#101522'),side:T.DoubleSide})
 const o=new T.Mesh(g,m);o.rotation.y=a;o.position.set(x,h,-y);C.add(o,true)
 const glow=new T.SpotLight(0xffd8a5,0,14,Math.PI/3,.7,1)
 glow.position.set(x+.06*Math.sin(a),h,-y+.06*Math.cos(a));glow.target.position.set(x+10*Math.sin(a),h-2,-y+10*Math.cos(a))
 C.add(glow,true);C.add(glow.target,true)
 const from=[null,[45.85,24.7,5.95],[39.85,50,4.85],[39.85,50,11.35],[55,15.62,14.35]][id]
 let A=new V(from[0],from[2],-from[1]),B=new V(x,h,-y)
 let cone=new T.Mesh(new T.CylinderGeometry(.04,H*.49,A.distanceTo(B),16,1,true),new T.MeshBasicMaterial({color:0xaabcd1,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.FrontSide}))
 cone.position.lerpVectors(A,B,.5);cone.quaternion.setFromUnitVectors(new V(0,1,0),A.clone().sub(B).normalize())
 C.add(cone,true);cone.visible=false
 const base='hall'+id,s={id,x,y,h,w,H,o,m,glow,cone,ctx:null,last:-1,mode:'blank',visible:false}
 const cv=document.createElement('canvas');cv.width=16;cv.height=9
 s.ctx=cv.getContext('2d',{willReadFrequently:true})
 const ratio=(tex,W,F)=>{
  let k=W/F/(w/H)
  tex.repeat.set(Math.max(1,1/k),Math.max(1,k));tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2)
  tex.encoding=T.sRGBEncoding;m.color.setRGB(1,1,1);m.map=tex;m.needsUpdate=true
  let U=g.attributes.uv
  if(!s.original)s.original=U.array.slice()
  // Clamp-to-edge sampling is blacked out explicitly in the letterbox bands.
  m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(min(vUv.x,vUv.y)<0. || max(vUv.x,vUv.y)>1.) diffuseColor.rgb=vec3(.001);')}
  m.customProgramCacheKey=()=> 'cinemaScope11'
 }
 function frames(){
  if(s.fallback)return
  s.fallback=true
  if(s.video){s.video.pause();s.video.removeAttribute('src');s.video=null}
  let k=Object.keys(cinemaAssets).filter(n=>n.startsWith(base+'_')&&!n.includes('poster')&&/\.(jpg|png|webp)$/i.test(n)).sort((a,b)=>b.localeCompare(a))
  if(!k.length){s.mode='blank';m.map=null;m.color.copy(linear11('#101522'));m.needsUpdate=true;return}
  let c=document.createElement('canvas');c.width=960;c.height=Math.round(c.width*H/w)
  s.frames=k.map(n=>{let img=new Image();img.src=cinemaAssets[n];return img})
  s.frameContext=c.getContext('2d');s.mode='frames';ratio(new T.CanvasTexture(c),c.width,c.height)
 }
 if(cinemaAssets[base+'.mp4']){
  const v=s.video=document.createElement('video')
  v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='metadata'
  v.onloadedmetadata=()=>{if(s.video&&v.videoWidth){ratio(new T.VideoTexture(v),v.videoWidth,v.videoHeight);s.mode='video'}}
  v.onerror=frames;v.src=cinemaAssets[base+'.mp4'];v.load()
 }else frames()
 C.screens.push(s);return o
}
function project11(C,camera,center,t,stopped,active){
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 let live=0
 for(let s of C.screens){
  let {o,video:v,m,glow,cone}=s
  const ok=active&&o.parent.visible&&o.visible&&f.intersectsObject(o)&&center.distanceTo(new V(...PLAN.world(s.x,s.y,s.h)))<=120&&live<2
  s.visible=ok
  if(v){
   if(!ok||stopped){if(!v.paused)v.pause()}
   else if(v.paused&&!s.starting){s.starting=v.play().catch(()=>{}).finally(()=>{s.starting=null})}
  }
  if(ok&&v)live++
  const shining=ok&&!stopped&&((v&&v.readyState>=2&&!v.paused)||s.frames)
  cone.visible=!!shining
  if(!shining){glow.intensity=0;s.last=-1;continue}
  if(s.frames){
   let ctx=s.frameContext,w=ctx.canvas.width,h=ctx.canvas.height,ix=Math.floor(t/4)%s.frames.length
   ctx.fillStyle='#101522';ctx.fillRect(0,0,w,h)
   for(let j=0;j<2;j++){let img=s.frames[(ix+j)%s.frames.length];if(!img.naturalWidth)continue
    ctx.globalAlpha=j?Math.max(0,t%4-3):1;let f=Math.min(w/img.width,h/img.height)
    ctx.drawImage(img,(w-img.width*f)*.5,(h-img.height*f)*.5,img.width*f,img.height*f)}
   ctx.globalAlpha=1;m.map.needsUpdate=true
  }
  if(t>=s.last&&t-s.last<.2)continue
  s.last=t
  let a=s.ctx;a.drawImage(v||s.frameContext.canvas,0,0,16,9)
  let pix=a.getImageData(0,0,16,9).data,r=0,g=0,b=0
  for(let i=0;i<pix.length;i+=4){r+=pix[i];g+=pix[i+1];b+=pix[i+2]}
  let d=255*144,l=(r*.2126+g*.7152+b*.0722)/d
  glow.color.setRGB(r/d,g/d,b/d);glow.intensity=(.6+l*1.4)*(1+.08*Math.sin(t*18+s.id))
  cone.material.color.copy(glow.color);cone.material.color.addScalar(.15)
 }
}
