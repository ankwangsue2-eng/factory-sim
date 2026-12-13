// Local viewer regression. No HTTP requests. Deliberately damage the real 
// texture only on the injected-failure cases, never the trusted comparison row.
'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url'),crypto=require('node:crypto')
const pw=require(process.env.PW_MODULE||'playwright')
const home=path.resolve(process.env.MODEL||path.join(__dirname,'..')),out=path.resolve(process.argv[2]||__dirname)
const html=path.join(home,'index.html'),source=fs.readFileSync(html,'utf8')
const png=Buffer.from(source.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1],'base64')
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
const report={pass:false,indexSha256:hash(source),assetSha256:hash(png),errors:[],warnings:[],requests:[],cases:[]}
const local=path.join(os.tmpdir(),'B5_viewer_'+crypto.randomUUID()+'.html')
const record=()=>fs.writeFileSync(path.join(out,'logo.json'),JSON.stringify(report,null,2))
async function runCase(browser,options){
 const {name,mobile=false,debug=false,inject=false,alt=false,embed=false}=options
 const viewport=mobile?{width:390,height:844}:{width:1280,height:800}
 const cx=await browser.newContext({viewport,deviceScaleFactor:mobile?3:1,hasTouch:mobile,isMobile:mobile,offline:true})
 try{
  await cx.addInitScript(({inject,alt})=>{
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,font=Object.getOwnPropertyDescriptor(proto,'font')
    window.injections=0;window.serifCalls=0
    Object.defineProperty(proto,'font',{...font,set(v){
     if(/Georgia|Noto Serif KR|Nanum Myeongjo|Times New Roman/i.test(v)){
       ++window.serifCalls
       if(alt)v=v.replace(/px\s+.*/,'px monospace')
     }
     return font.set.call(this,v)
    }})
    proto.drawImage=function(src,...args){
      const data=draw.call(this,src,...args)
      if(inject&&!window.injections&&src instanceof HTMLImageElement&&src.naturalWidth===1024&&src.naturalHeight===512&&src.src.startsWith('data:image/png;base64,')){
       this.save();this.fillStyle='#c500aa';this.fillRect(0,0,106,36);this.restore()
       ++window.injections
      }
      return data
    }
  },{inject,alt})
  const p=await cx.newPage()
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.requests.push(r.url())})
  p.on('pageerror',e=>report.errors.push(name+' '+String(e.stack).slice(0,350)))
  p.on('console',m=>{if(['error','warning'].includes(m.type()))report[m.type()+'s'].push(name+' '+m.text().slice(0,350))})
  await p.goto(pathToFileURL(embed?local:html).href+(debug?'?debug':''),{waitUntil:'load'})
  const frame=embed?p.frames().find(f=>f.url()==='about:srcdoc'):p
  const data=await frame.evaluate(async()=>{
    await window.ready;paused=true
    const startup=JSON.parse(JSON.stringify(boot.stats))
    select(9);clock=.13;draw(.13)
    const c=game.group.getObjectByName('ans_logo').material.map.image.getContext('2d')
    const bytes=c.getImageData(0,0,1024,512).data
    let checksum=2166136261
    for(const n of bytes)checksum=Math.imul(checksum^n,16777619)>>>0
    const fault=document.getElementById('fault'),q=window.quality,logo=q.architecture.logo
    const gl=R.getContext()
    return {revision:T.REVISION,debug:B5Atlas.debug,injections,serifCalls,inkChecksum:checksum.toString(16),texture:logo.texture,shapeCount:logo.verified.length,startup,
      passed:q.pass,diagnostic:q.errors,bannerShown:getComputedStyle(fault).display!=='none'&&fault.getBoundingClientRect().height>0,bannerText:fault.textContent,
      ctxLost:gl.isContextLost(),gl:gl.getError(),view:[innerWidth,innerHeight]}
  })
  const pass=data.revision==='147'&&data.debug===debug&&data.injections===Number(inject)&&data.serifCalls===0&&data.texture.pngSha256===report.assetSha256&&
    (debug?data.texture.differentPixels===(inject?3816:0):data.texture.pixelTest==='debug-only'&&data.texture.differentPixels===undefined)&&
    data.shapeCount===12&&data.passed===!(inject&&debug)&&data.diagnostic.length===Number(inject&&debug)&&
    data.startup.heavyChecks===debug&&data.startup.mobile===mobile&&data.startup.firstDraw.calls===1&&
    data.startup.firstPaintMs<data.startup.fullMs&&data.startup.frames>15&&
    (!mobile||(!data.startup.msaa&&data.startup.maxTexture<=2048&&data.startup.atlas.length>1&&data.startup.bake.samples===0&&data.startup.bake.scale===.5))&&
    data.bannerShown===(inject&&debug)&&!!data.bannerText===(inject&&debug)&&!data.ctxLost&&data.gl===0
  report.cases.push({name,mobile,embed,debug,inject,alt,pass,data})
  record();console.log(name,pass,data.texture.differentPixels,data.bannerShown,data.inkChecksum)
 }finally{await cx.close()}
}
async function run(){
 fs.mkdirSync(out,{recursive:true})
 if(report.assetSha256!=='9e0afc18cc18341facb70717b63c4780a23f1a9a6dd94654d9383939cb3392a6')throw Error('Unexpected embedded logo bytes')
 fs.writeFileSync(local,'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><iframe style="position:fixed;inset:0;width:100%;height:100%;border:0" srcdoc="'+source.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>',{flag:'wx'})
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),args:['--disable-gpu-compositing','--enable-unsafe-swiftshader',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]})
 report.browser=browser.version()
 try{
  for(const c of [{name:'desktop'},{name:'mobile-font',mobile:true,alt:true},{name:'mobile-fail',mobile:true,alt:true,inject:true},
   {name:'mobile-fail-debug',mobile:true,alt:true,inject:true,debug:true},{name:'embed-mobile-font',mobile:true,alt:true,embed:true},
   {name:'embed-fail',inject:true,embed:true},{name:'embed-fail-debug',inject:true,embed:true,debug:true},{name:'desktop-debug',debug:true,alt:true}])await runCase(browser,c)
  report.equalRaster=new Set(report.cases.filter(q=>!q.inject).map(q=>q.data.inkChecksum)).size===1
  report.pass=report.cases.length===8&&report.equalRaster&&!report.errors.length&&!report.requests.length&&report.cases.every(q=>q.pass)
 }finally{await browser.close()}
}
run().catch(e=>report.errors.push(String(e.stack).slice(0,500))).finally(()=>{
 if(fs.existsSync(local))fs.unlinkSync(local)
 record()
 if(!report.pass){console.error(report.errors);process.exitCode=1}
})
