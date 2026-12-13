// Independent renderer checks. Collect actual canvas text as it is rasterised.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const pw=require(process.env.PW_MODULE||'playwright'),dir=path.resolve(process.argv[2]||__dirname)
const result={errors:[],warnings:[],requests:[],pass:false}
let browser
async function run(){
 const chrome=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 browser=await pw.chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]})
 const p=await browser.newPage({viewport:{width:1280,height:800},offline:true})
 p.on('console',m=>{if(['warning','error'].includes(m.type()))result[m.type()+'s'].push(m.text())})
 p.on('pageerror',e=>result.errors.push(e.stack));p.on('request',q=>{if(q.url().startsWith('http'))result.requests.push(q.url())})
 await p.addInitScript(()=>{
   window.textInk=[]
   for(let op of ['fillText','strokeText']){
    const real=CanvasRenderingContext2D.prototype[op]
    CanvasRenderingContext2D.prototype[op]=function(txt,...args){textInk.push(String(txt));return real.call(this,txt,...args)}
   }
 })
 await p.goto(pathToFileURL(path.resolve(process.env.MODEL||path.join(__dirname,'..'),'index.html')).href)
 const data=await p.evaluate(async()=>{
  await window.ready
  paused=true;clock=.13
  const allowed=new Set([...'AN’S백화점','EV'])
  for(const e of PRINT.labels)if(e.g){if(!e.t.startsWith('@'))for(const g of e.t)allowed.add(g)}else allowed.add(e.t)
  const ink=[...new Set(textInk)],unknown=ink.filter(t=>!allowed.has(t))
  const calls=[],gl=R.getContext()
  let check=[]
  for(const h of [false,true])for(const a of [0,Math.PI/4,Math.PI*.75,Math.PI*1.25,Math.PI*1.75]){
   ceiling=h;select(6);angle=a;pitch=.62;size=172
   shadowFocus=null;draw(.13);let fresh=base.calls+R.info.render.calls
   dirty=true;draw(.13);calls.push({azimuth:a,services:h,fresh,cached:base.calls+R.info.render.calls})
   check.push(gl.getError())
  }
  ceiling=false;select(0);draw(.13)
  const shown=()=>[...staticBatches.values()].filter(q=>q.m===carFinish&&q.o.visible).reduce((n,q)=>n+q.o.count,0)
  const vehicles=[shown()]
  for(let i=0;i<2;i++){nav.children[19].click();draw(.13);vehicles.push(shown())}
  const failures=[]
  const bad=(name,change,undo)=>{
    let detected,reason
    try{change();const q=auditArchitecture(game,SPEC,PRINT);detected=!q.ok;reason=q.errors[0]?.slice(0,65)}
    catch(e){detected=false;reason=String(e)}
    finally{undo()}
    failures.push({name,detected,reason})
  }
  const w=game.nav.wseg[0],old=w[0]
  bad('wall 1 cm',()=>w[0]+=.01,()=>w[0]=old)
  const door=game.nav.doors.find(d=>!d.skip),type=door.kind
  bad('plan door class',()=>door.kind='fire',()=>door.kind=type)
  const hardware=game.nav.doorhw.find(h=>h.type==='auto')
  bad('door hardware class',()=>hardware.type='fire',()=>hardware.type='auto')
  let hanging
  bad('missing sign board',()=>hanging=game.nav.hangs.pop(),()=>game.nav.hangs.push(hanging))
  let surf=game.group.getObjectByName('ans_logo').geometry.attributes.position,y=surf.getY(0)
  bad('raised logo',()=>surf.setY(0,y+.03),()=>surf.setY(0,y))
  const complete=auditArchitecture(game,SPEC,PRINT)
  const graphicsErrors=check.concat(gl.getError()).filter(Boolean)
  return {overview:calls,vehicleVisibility:vehicles,webglErrors:graphicsErrors,contextLost:gl.isContextLost(),text:{operations:textInk.length,distinct:ink.length,unknown,pretendard:document.fonts.check('600 30px Pretendard')},mutations:failures,restoredErrors:complete.errors}
 })
 Object.assign(result,data)
 const [a,b,c]=data.vehicleVisibility
 result.pass=!result.errors.length&&!result.requests.length&&!data.text.unknown.length&&data.text.pretendard&&!data.contextLost&&!data.webglErrors.length&&data.overview.every(x=>x.fresh<=60&&x.cached<=60)&&data.mutations.every(t=>t.detected)&&!data.restoredErrors.length&&a>0&&b===0&&c===a
}
run().catch(e=>result.errors.push(e.stack)).finally(async()=>{
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'render.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(!result.pass)process.exitCode=1;await browser?.close()
})
