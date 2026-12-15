;(async()=>{
const post=s=>window.chrome.webview.postMessage(s)
try{
 const output={layout:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],size:[width(),height()],models:[]},initial=performance.now()
 function check(b,msg){if(!b)throw new Error(msg)}
 const frame=()=>new Promise(requestAnimationFrame)
 const info=()=>[rend.info.render.triangles,rend.info.render.calls,rend.info.memory.textures,rend.info.memory.geometries]
 requestAnimationFrame(render)
 for(const person of window.dataset){
  await choose(person.id-1);await draw.decode();await frame();await frame()
  const a=info()
  check((a[0]===person.triangles&&a[1]===1&&a[3]===1),'draw '+person.id+' '+a)
  check(window.currentKey===pad(person.id)&&statusBox.hidden,'showing wrong model')
  for(const b of document.querySelectorAll('[data-v]')){b.click();await frame();check(view===b.dataset.v,'view')}
  for(const b of document.querySelectorAll('[data-m]')){b.click();await frame();check(mode===b.dataset.m,'move')}
  check(rend.getContext().getError()===0&&!rend.getContext().isContextLost(),'gl')
  if(person.id===1){output.firstWithChecksMS=performance.now()-initial;output.paper=[paper.offsetWidth,paper.offsetHeight]}
  output.models.push([person.id,...a])
 }
 el('play').click();check(paused,'play')
 el('expand').click();await frame();check(el('ref').hidden&&width()>.65*innerWidth,'expand')
 el('expand').click();await frame();check(width()<.6*innerWidth,'ref')
 el('next').click()
 for(let i=0;i<65&&window.currentKey!=='01';i++)await frame()
 check(window.currentKey==='01','wrap')
 output.elapsedMS=performance.now()-initial
 post('text layout.json '+JSON.stringify(output));post('done')
}catch(e){post('error '+e.stack)}
})()

