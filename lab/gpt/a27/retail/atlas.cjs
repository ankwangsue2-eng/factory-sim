// Repack the team's approved imagery, without redrawing or cropping it.
// node retail/atlas.cjs <path to R16/그림> ; generated classic scripts are file:// safe.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto')
const source=path.resolve(process.argv[2]),dir=__dirname,art=path.join(dir,'plates')
fs.mkdirSync(art,{recursive:true})
// node retail/atlas.cjs <창19_12> --windows1912 updates only the added 1F sheet.
const windows1912=process.argv[3]==='--windows1912'
const files=fs.readdirSync(source).filter(s=>windows1912?/^창\d+_[A-Z]\d+_\w+\.jpg$/.test(s):s.endsWith('.png')).sort()
const groups={},index={}
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
async function pack(group,files){
 const cap=2048,margin=5
 let slots=[]
 for(let file of files){
  let image=fs.readFileSync(path.join(source,file)),m=await sharp(image).metadata()
  const long=group==='1F'?640:group==='VM'?768:group==='7F'?880:group==='B1'?888:group==='9F'?760:group==='4F'?1100:960
  let scale=Math.min(1,long/Math.max(m.width,m.height)),w=Math.round(m.width*scale),h=Math.round(m.height*scale)
  let tile=await sharp(image).resize(w,h,{fit:'fill'}).flatten({background:'#f9f7f3'}).extend({top:margin,bottom:margin,left:margin,right:margin,extendWith:'copy'}).png().toBuffer()
  slots.push({file,w,h,sha256:hash(image),input:tile,original:[m.width,m.height]})
 }
 let pages=[],page
 for(let item of slots.sort((a,b)=>b.h-a.h||b.w-a.w)){
  let w=item.w+margin*2,h=item.h+margin*2
  if(!page)pages.push(page={rows:[],used:0,width:0,keys:{},images:[]})
  let row=page.rows.find(q=>q.x+w<=cap&&q.h>=h)
  if(!row){
   if(page.used+h>cap)pages.push(page={rows:[],used:0,width:0,keys:{},images:[]})
   row={x:0,h,top:page.used};page.rows.push(row);page.used+=h
  }
  page.images.push({input:item.input,left:row.x,top:row.top})
  const id=windows1912?item.file.slice(0,-4).replace(/^창\d+_/,'1F_쇼윈도_'):item.file.slice(0,-4)
  page.keys[id]={rect:[row.x+margin,row.top+margin,item.w,item.h],sha256:item.sha256,original:item.original}
  row.x+=w;page.width=Math.max(row.x,page.width)
 }
 if(windows1912&&pages.length!==1)throw Error('Expected one 1F sheet')
 groups[group]=[]
 for(let [i,page] of pages.entries()){
  let width=Math.ceil(page.width/4)*4,height=Math.ceil(page.used/4)*4
  let image=await sharp({create:{width,height,channels:3,background:'#463a33'}}).composite(page.images).webp({quality:94,smartSubsample:true}).toBuffer()
  let name='r19-'+group+'-'+(windows1912?2:i)
  fs.writeFileSync(path.join(art,name+'.webp'),image)
  groups[group].push(name)
  index[name]={keys:page.keys,width,height,sha256:hash(image)}
 }
}
;(async()=>{
 if(windows1912){
  if(files.length!==9||new Set(files.map(f=>f.replace(/^창\d+_/,''))).size!==9)throw Error('Expected 9 window photos')
  const original=JSON.parse(fs.readFileSync(path.join(dir,'catalogue.json'),'utf8'))
  await pack('1F',files)
  Object.assign(original.index,index)
  original.groups['1F']=[...new Set([...original.groups['1F'],...groups['1F']])]
  fs.writeFileSync(path.join(dir,'catalogue.json'),JSON.stringify(original,null,1))
  return
 }
 if(files.length!==85)throw Error(files.length)
 const set={}
 for(const file of files){const group=file.split('_')[0]==='공용'?'VM':file.split('_')[0];(set[group]??=[]).push(file)}
 await Promise.all(Object.entries(set).map(async ([group,list])=>{await pack(group,list);console.log(group,list.length,groups[group].length)}))
 fs.writeFileSync(path.join(dir,'catalogue.json'),JSON.stringify({groups,index},null,1))
})()
