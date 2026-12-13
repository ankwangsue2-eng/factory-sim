// Reproduce the R6 thumbnails and original 16-cell sign atlas from the game renderer.
// Regenerate with ANS_RAW=1 python -B src/build.py first. Check changes visually.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const pw=require(process.env.PW_MODULE||'playwright'),base=path.join(__dirname,'..')
;(async()=>{
 const B=await pw.chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
 try{
 const p=await B.newPage()
 await p.goto(pathToFileURL(path.join(base,'index.html')).href+'?debug')
 const atlas=await p.evaluate(async()=>{
  await window.ready
  if(window.quality.errors.length)throw Error(window.quality.errors.join(','))
  const c=S.getObjectByName('yard.labels').material.map.image
  return {src:c.toDataURL('image/png').split(',')[1],letters:yard.records.atlas}
 })
 const png=Buffer.from(atlas.src,'base64')
 fs.writeFileSync(path.join(base,'src','yard_atlas.png'),png)
 console.log('atlas',png.length,crypto.createHash('sha256').update(png).digest('hex'),atlas.letters)
 }finally{await B.close()}
})()
