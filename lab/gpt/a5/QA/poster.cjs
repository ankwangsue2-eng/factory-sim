// Optional. Cache the procedural artwork to avoid replaying hundreds of layered
// Bézier curves on a mobile device. No external source images or fonts.
const fs=require('fs'),path=require('path'),pw=require(process.env.PW_MODULE||'playwright')
const read=n=>fs.readFileSync(path.join(__dirname,'../src',n),'utf8')
const cut=(s,start,end)=>s.slice(s.indexOf(start),s.indexOf(end))
async function run(){
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await pw.chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{})})
 try{
  const p=await browser.newPage()
  const source=cut(read('source/jyp.js'),'const rng=','const cvT=')+
  'const compact=false,cvT=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);return c};'+
  cut(read('facade_finish.js'),'const fill=','const stone=')+
  cut(read('facade_media.js'),'const posterTex=','posterTex.wrapS=')+
  'posterTex.toDataURL("image/webp",.978)'
  const url=await p.evaluate(source)
  if(!url.startsWith('data:image/webp'))throw Error('requires WebP')
  const buf=Buffer.from(url.split(',')[1],'base64')
  fs.writeFileSync(path.join(__dirname,'../src/pearl.webp'),buf)
  console.log(buf.length)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
