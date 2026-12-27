// GPU texture tiling for r147. Source files are kept untouched under B1/art.
// Four independent 3 × 3 pages retain all 36 full frames with sub-2048 uploads.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto')
const b=path.join(__dirname,'../B1'),names=JSON.parse(fs.readFileSync(path.join(b,'images.json'))).map(u=>decodeURIComponent(u.split('/').at(-1)))
const sha=x=>crypto.createHash('sha256').update(x).digest('hex')
;(async()=>{
 let records=[],pages={}
 for(const kind of ['logo','food'])for(let page=0;page<2;page++){
  let parts=[]
  const w=640,h=kind==='logo'?640:480
  for(let v=0;v<9;v++){
   const id=page*9+v,name=names[id*2+(kind==='food'?1:0)]
   const src=fs.readFileSync(path.join(b,'art',name)),ch=sharp(src),meta=await ch.metadata()
   if(meta.width*h!==meta.height*w||!name.endsWith(kind==='logo'?'_로고.jpg':'_음식사진.jpg'))throw Error(name)
   const input=await ch.resize(w,h,{kernel:sharp.kernel.lanczos3}).png().toBuffer()
   parts.push({input,top:Math.floor(v/3)*h,left:(v%3)*w})
   records.push({name,id,kind,page,cell:v,original:[meta.width,meta.height],gpu:[w,h],sha256:sha(src)})
  }
  const out=await sharp({create:{width:w*3,height:h*3,channels:3,background:'#ffffff'}}).composite(parts).jpeg({quality:94,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer()
  const tile=kind+page+'.jpg'
  fs.writeFileSync(path.join(b,tile),out)
  pages[tile]={sha256:sha(out),size:out.length,width:w*3,height:h*3}
 }
 fs.writeFileSync(path.join(b,'atlas.json'),JSON.stringify({records,pages},null,2))
 console.log(pages)
})()
