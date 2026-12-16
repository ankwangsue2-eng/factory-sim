'use strict'
;(async()=>{
 const send=s=>window.chrome.webview.postMessage(s)
 const gl=rend.getContext()
 const frame=()=>new Promise(cb=>requestAnimationFrame(()=>requestAnimationFrame(cb)))
 const summary=[]
 function assert(q,msg){if(!q)throw Error(msg)}
 function checkScene(){
  assert(!gl.isContextLost()&&!gl.getError(),'WebGL error')
  assert(state.loaded===state.person&&current?.old&&current?.new&&message.hidden,'Loading '+state.loaded)
  assert($('work').clientHeight>80,'Panels collapsed')
  assert($('work').clientWidth>200&&document.body.scrollWidth<=innerWidth+1,'Overflow '+document.body.scrollWidth)
  const pos=stage.getBoundingClientRect(),box=$('labels').getBoundingClientRect()
  assert(pos.height>box.height&&pos.width===box.width+2,'Viewport')
  assert(rend.info.render.triangles===records[state.loaded].new.tri,'Triangle count')
  assert($('save').disabled===records[state.loaded].fallback,'GLB')
  summary.push({id:state.loaded,w:innerWidth,h:innerHeight,pr:window.devicePixelRatio,yaw:state.yaw,view:state.layout,size:state.size,motion:state.mode,pause:state.paused,stage:[canvas.width,canvas.height],tris:rend.info.render.triangles,calls:rend.info.render.calls,memory:rend.info.memory})
 }
 try{
  await ready;await frame()
  checkScene()
  for(const s of people){
   await select(s)
   layout(3);setAngle(0);setSize('full');motion('rest');await frame();checkScene()
   setSize('face');setAngle(45);await frame();checkScene()
   setAngle(90);await frame();checkScene()
   assert(image.src.endsWith('_side.png'),'side')
   setSize('bust');layout(2);motion('idle');await frame();checkScene()
   setSize('full');layout(1);motion('walk');await frame();checkScene()
   setAngle(0);layout(3);motion('bow');await frame();checkScene()
   pause(true);await frame();checkScene()
   reset();await frame()
  }
  send('text tests.json '+JSON.stringify(summary,null,2));send('done')
 }catch(e){send('error '+e.stack)}
})()

