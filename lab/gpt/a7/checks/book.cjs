// Local HTML and static images only. Dynamic WebGL camera checks live in projection.cjs.
const pw=require(process.env.PW_MODULE||'playwright'),url=require('url'),path=require('path'),fs=require('fs')
const base=n=>path.resolve(__dirname,n)
;(async()=>{
 const br=await pw.chromium.launch({channel:'chrome',headless:true})
 const q={errors:[],images:0,sheets:0,widths:[]}
 try{
 const p=await br.newPage({offline:true,viewport:{width:390,height:844}})
 p.on('pageerror',e=>q.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')q.errors.push(m.text().slice(0,280))})
 for(let doc of ['01_Compare','02_Report']){
  await p.goto(url.pathToFileURL(base('../'+doc+'.html')).href)
  for(let width of [390,1100]){
   await p.setViewportSize({width,height:800})
   q.widths.push([doc,width,await p.evaluate(async()=>{await document.fonts.ready;return document.documentElement.scrollWidth})])
  }
  if(doc==='01_Compare'){
   for(let level of ['B4','B3']){
    await p.locator('[data-floor='+level+']').click()
    q.images+=await p.evaluate(async()=>{let a=[...document.querySelectorAll('figure img')];await Promise.all(a.map(o=>o.decode()));return a.filter(el=>el.naturalWidth===496&&el.naturalHeight===352).length})
    q.sheets+=await p.evaluate(async level=>{let n=0;for(let tag of ['north','west','east','south','ramp']){const im=new Image;im.src='comparisons/'+level+'-'+tag+'.svg';await im.decode();if(im.naturalWidth===2136&&im.naturalHeight===1056)n++}return n},level)
   }
  }
 }
 }catch(e){q.errors.push(e.stack.slice(0,390))}
 finally{
  q.passed=!q.errors.length&&q.images===20&&q.sheets===10&&q.widths.every(([k,w,actual])=>w===actual)
  fs.writeFileSync(base('book.json'),JSON.stringify(q,null,2));console.log(q);await br.close()
  if(!q.passed)process.exitCode=1
 }
})()
