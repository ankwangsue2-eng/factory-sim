;(async()=>{
const post=s=>window.chrome.webview.postMessage(s)
try{
const metrics=[]
for(const person of window.dataset){
 const i=String(person.id).padStart(2,'0');await loadPerson(i)
 for(const [tag,yaw,pitch,span,cy,w,h,step] of [['F',0,0,1.07,.501,464,1136,-1],['S',Math.PI/2,0,1.07,.501,464,1136,-1],['A',.71,.036,1.07,.501,464,1136,-1],['N',.42,-.12,.31,.84,536,640,-1],['W',.54,.01,1.09,.5,524,1124,.05],['B',Math.PI,0,1.07,.5,464,1136,-1],['T',-.51,.055,1.12,.50,484,1136,.355]]){
  mode=tag==="T"?"bow":"walk";picture(w,h,yaw,pitch,span,cy,step)
  const gl=rend.getContext(),a=new Uint8Array(w*h*4),c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d',{willReadFrequently:true}),im=ctx.createImageData(w,h)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
  if(gl.getError()||gl.isContextLost())throw Error('gl fail '+i)
  for(let j=0;j<h;j++)im.data.set(a.subarray((h-j-1)*w*4,(h-j)*w*4),j*w*4)
  ctx.putImageData(im,0,0);post('blob '+i+tag+'.jpg '+c.toDataURL('image/jpeg',.969).split(',')[1])
 }
 metrics.push([i,rend.info.render.triangles,rend.info.render.calls,rend.info.memory.textures])
}
post('text figures.json '+JSON.stringify(metrics));post('done')
}catch(e){post('error '+e.stack)}
})()
