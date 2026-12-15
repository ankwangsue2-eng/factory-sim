'use strict'
;(async()=>{
 const send=s=>window.chrome.webview.postMessage(s)
 const gl=rend.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
 const report={device:gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),three:T.REVISION,views:[]}
 const angles={
  front:[0,0,.5,1.08,768,1920], side:[90,0,.5,1.08,768,1920], '45':[45,0,.5,1.08,768,1920],
  face:[0,0,.916,.20,1080,1080], sideface:[90,0,.916,.20,1080,1080], '45face':[45,0,.916,.20,1080,1080],
  bust:[0,0,.83,.36,1080,1080], sidebust:[90,0,.83,.36,1080,1080], '45bust':[45,0,.83,.36,1080,1080],
  back:[180,0,.5,1.08,768,1920], walk:[45,4,.5,1.14,960,1920,'walk',.05], bow:[45,4,.5,1.14,960,1920,'bow',.355]
 }
 try{
  Object.assign(angles,{'rear':[135,0,.5,1.08,768,1920],'rearface':[135,0,.916,.20,1080,1080],'rearbust':[135,0,.83,.36,1080,1080]})
  for(let a=0;a<360;a+=15)angles['spin'+a]=[a,0,.903,.233,564,564]
  const requested=params.get('angles')?.split(',').filter(Boolean)||[]
  for(const id of params.get('ids').split(',')){
   for(const version of params.has('new')?['new']:['old','new']){
    const p=await openModel(id,version)
    for(const [view,a] of Object.entries(angles)){
     if(requested.length&&!requested.includes(view))continue
     const [yaw,pitch,focus,span,w,h,mode='rest',phase=-1]=a
     sizeStage(w,h)
     const stats=paint(p,0,0,w,h,yaw,pitch,span,focus,mode,phase),{calls,triangles}=stats
     const file=id+'_'+version+'_'+view+'.png'
     const data=new Uint8Array(w*h*4),tmp=document.createElement('canvas');tmp.width=w;tmp.height=h
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
     const ctx=tmp.getContext('2d',{willReadFrequently:true}),im=ctx.createImageData(w,h)
     for(let j=0;j<h;j++)im.data.set(data.subarray((h-j-1)*w*4,(h-j)*w*4),j*w*4)
     ctx.putImageData(im,0,0)
     const uri=tmp.toDataURL('image/png')
     tmp.width=tmp.height=1
     const err=gl.getError()
     if(err||gl.isContextLost()||uri.length<8400||triangles!==records[id][version].tri)throw Error('Render '+file+' '+err+' '+triangles)
     send('blob '+file+' '+uri.split(',')[1])
     report.views.push({id,version,view,yaw,pitch,focus,span,w,h,mode,phase,calls,triangles,err,glb:records[id][version].src})
    }
    send('log '+id+' '+version+' '+report.views.length)
    dispose(p)
   }
  }
  send('text captures.json '+JSON.stringify(report,null,2))
  send('done')
 }catch(e){send('error '+e.stack)}
})()
