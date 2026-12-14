// Print just the selected sheet at original aspect ratios, never crop a frame.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const D=path.resolve(__dirname,'..'),out=path.join(D,'comparisons/boards')
fs.mkdirSync(out,{recursive:true})
const printStyle='html,body{margin:0;padding:0;width:2112px;max-width:none;background:white}body{letter-spacing:-.015em}section{margin:0;max-width:none}header{border-top:9px solid #cca46e;padding:34px 60px}small{font-size:25px}h1{font-size:58px;letter-spacing:-.05em;margin:12px 0 14px}header p{font-size:26px}article{padding:20px 60px 26px;border-bottom:2px solid #d4d9d6}.cap{margin-bottom:11px;gap:25px}h3{font-size:31px}.cap p{font-size:24px}.capt,.capt b{font-size:22px}.capt b{border-radius:5px;padding:2px 14px}.capt{gap:16px;margin-bottom:10px}.launch{display:none}footer{font-size:22px;padding:18px 60px}strong{font-size:25px;border-left-width:8px}'
async function main(){
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--disable-background-networking','--disable-gpu','--allow-file-access-from-files']})
 try{
  const page=await b.newPage({viewport:{width:2112,height:1200}})
  await page.route(/^https?:/,r=>r.abort())
  await page.goto(pathToFileURL(path.join(D,'01_Compare.html')).href)
  const ids=await page.evaluate(()=>{window.slots=[...document.querySelectorAll('section')];document.body.replaceChildren();return window.slots.map(e=>e.id)})
  await page.addStyleTag({content:printStyle})
  for(const id of ids){
   if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
   const height=await page.evaluate(async id=>{
    const t=window.slots.find(n=>n.id===id)
    document.body.replaceChildren(t)
    for(let e of document.images)e.loading='eager'
    await Promise.all([...document.images].map(i=>i.decode()))
    await document.fonts.ready
    for(let i of document.images)if(!i.naturalHeight||i.getBoundingClientRect().right>2112.5)throw Error('Missing frame or overflow '+i.src)
    return Math.ceil(t.getBoundingClientRect().height)
   },id)
   await page.setViewportSize({width:2112,height})
   await page.screenshot({path:path.join(out,'R14_'+id+'.jpg'),type:'jpeg',quality:95})
   console.log(id,height)
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
