/* Offline QA only. Does not change geometry, the game clock or the final shader.
   Compare the exact same camera and mesh with a deliberately substituted atlas. */
()=>{
 BD.setPause(true)
 const api=Portrait6,gl=BD.gl
 const camera6=new T.OrthographicCamera(-1,1,1,-1,.2,15)
 camera6.position.set(0,-6,0);camera6.up.set(0,0,1);camera6.lookAt(0,0,0)
 const tint=new T.DataTexture(new Uint8Array([255,0,255,255]),1,1,T.RGBAFormat)
 tint.needsUpdate=true
 const targets=new Map
 function buffer(w,h){
  let dest=targets.get(w)
  if(!dest){
   dest=new T.WebGLRenderTarget(w,h,{samples:Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
   targets.set(w,dest)
  }
  return dest
 }
 function capture(id,angle,head=false,control=false,wantImage=true,phase=-1){
  let W=head?680:536,H=head?680:1240
  const V=api.copies.find(a=>a.index===id)
  const u=control?actors.find(q=>q.index===id):V.actor
  let h=control?1.3:V.h,y=head?V.face:h*.5,z=head?V.h*V.r*1.57:h*1.105
  if(phase>=0){W=head?240:330;H=head?240:514}
  const dest=buffer(W,H)
  camera6.left=-z*W/H*.5;camera6.right=-camera6.left
  camera6.top=y+z*.5;camera6.bottom=y-z*.5;camera6.updateProjectionMatrix()
  const screen=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  const ref=peopleMesh.material.uniforms.images,original=ref.value
  let source=new Uint8Array(4*H*W),probe=new Uint8Array(source.length)
  function run(img,pixels){
   ref.value=img;peopleMesh.material.uniformsNeedUpdate=true
   renderer.info.reset();renderer.setRenderTarget(dest);renderer.setClearColor(0x000000,0)
   renderer.clear();renderer.render(peopleMesh,camera6);renderer.setRenderTarget(screen)
   renderer.readRenderTargetPixels(dest,0,0,W,H,pixels)
  }
  try{
   crowd.reset()
   if(control)crowd.push(u,0,0,0,-PI*.5-angle*rad,0,false,true)
   else api.subject(V,angle,phase>=0&&!head,phase>=0?phase:0)
   crowd.finish()
   run(original,source);run(tint,probe)
  }finally{ref.value=original;renderer.setClearColor(c,alpha);renderer.setRenderTarget(screen)}
  let changed=0,painted=0,trim=0,voids=0,dark=0,bleach=0
  const extrema=[]
  for(let j=0;j<source.length;j+=4){
   if(source[j]!==probe[j]||source[j+1]!==probe[j+1]||source[j+2]!==probe[j+2])changed++
   if(head){
    const u=(j/4%W)/W-.5,v=Math.floor(j/(W*4))/H-.5
    if((u/.137)**2+(v/.186)**2<1&&source[j+3]<32)voids++
    // Exclude the white shirt collar and partially covered silhouette pixels.
    if(v>-.13&&source[j+3]===255){
     if(Math.max(source[j],source[j+1],source[j+2])<8){dark++;extrema.push([j/4%W,H-1-Math.floor(j/(W*4)),0])}
     if(Math.min(source[j],source[j+1],source[j+2])>250){bleach++;extrema.push([j/4%W,H-1-Math.floor(j/(W*4)),1])}
    }
   }
   if(source[j+3]>150){
    painted++
    const u=j/4%W,v=Math.floor(j/(W*4))
    if(!head&&(u==0||u==W-1||v==0||v==H-1))trim++
   }
  }
  let url=null
  if(wantImage){
   // Offscreen color uses premultiplied alpha. Canvas ImageData expects straight RGBA.
   for(let j=3;j<source.length;j+=4)if(source[j]>0&&source[j]<255){
    const k=255/source[j]
    for(let c=j-3;c<j;c++)source[c]=Math.min(255,Math.round(k*source[c]))
   }
   const pad=document.createElement('canvas');pad.width=W;pad.height=H
   let ctx=pad.getContext('2d'),im=ctx.createImageData(W,H)
   for(let j=0;j<H;j++)im.data.set(source.subarray(j*4*W,(j+1)*4*W),(H-j-1)*4*W)
   ctx.putImageData(im,0,0);url=pad.toDataURL('image/webp',.98)
  }
  return {id,angle,head,phase,url,changed,painted,trim,voids,dark,bleach,...(extrema.length?{extrema}:{}),gl:gl.getError(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,width:W,height:H}
 }
 function audit(){
  const A=peopleMesh.geometry.attributes
  let data=[]
  for(let {actor:a,index}of api.copies){
   let bad=0,mapped=0,points=0,triangles=[]
   for(let key of ['high','mid','low']){
    let ix=a[key]
    if(!ix)continue
    triangles.push(ix.length/3)
    for(let v of new Set(ix)){
     const alpha=A.pigment.getW(v),bone=A.joint.getX(v),other=A.jointMix.getX(v),w=A.jointMix.getY(v)
     if(alpha<.9999)mapped++
     if(!Number.isFinite(alpha+bone+other+w)||Math.floor(bone/(a.boneCount||10))!==a.slot||
        (w>0&&Math.floor(other/(a.boneCount||10))!==a.slot)||w<0||w>1||
        !Number.isFinite(A.position.getX(v)+A.position.getY(v)+A.position.getZ(v)))bad++
     points++
    }
   }
   data.push({id:index,bad,mapped,points,triangles,bones:a.boneCount||10})
  }
  return data
 }
 window.Still6={capture,audit,sweep(id){
  let out=[]
  for(let a=0;a<360;a+=15)out.push(capture(id,a,true,false,false,0))
  return out
 },motion(id){
  const choice=api.copies.find(a=>a.index===id)
  let out=[],base=choice.actor.high
  for(let key of ['high','mid','low']){
   choice.actor.high=choice.actor[key]||base
   for(let j=0;j<8;j++)out.push({...capture(id,45*j,false,false,key==='high',j/8),key})
  }
  choice.actor.high=base
  return out
 }}
 return {revision:T.REVISION,at:location.pathname.split('/').pop(),dimensions:[canvas.width,canvas.height],gpu:BD.stats.gpu}
}
