// Optional provenance check. Read the 4th edition's original local canvas.
// Does not replace the fixed build asset.
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const crypto=require('node:crypto'),pw=require(process.env.PW_MODULE||'playwright')
const src=path.resolve(process.argv[2]||'index.html')
const checksum=b=>crypto.createHash('sha256').update(b).digest('hex')
async function exportAtlas(){
 if(checksum(fs.readFileSync(src))!=='d89184f3de68013deb867feaea66a6da68b3488ab8d7e4de27c5afa3ef38fa4d')throw Error('Supply the original B5 R4 index.html')
 const browser=await pw.chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu-compositing','--enable-unsafe-swiftshader',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},offline:true})
  p.on('pageerror',e=>console.error(String(e).slice(0,700)))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,450))})
  await p.goto(pathToFileURL(src).href)
  const atlas=await p.evaluate(async()=>{
   try{await ready}catch(e){if(!window.quality?.pass)throw e}
   paused=true
   if(!quality.pass)throw Error('R4 baseline logo failed on this machine')
   return game.group.getObjectByName('ans_logo').material.map.image.toDataURL('image/png')
  })
  const bytes=Buffer.from(atlas.split(',')[1],'base64')
  if(process.argv[3])fs.writeFileSync(path.resolve(process.argv[3]),bytes,{flag:'wx'})
  console.log(browser.version(),bytes.length,checksum(bytes))
 }finally{await browser.close()}
}
exportAtlas().catch(e=>{console.error(e);process.exitCode=1})
