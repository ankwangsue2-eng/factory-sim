// Image-identity check. Compare each real GPU atlas tile to all candidate sources
// of the same kind using linear-size RGB thumbnails. Never rewrite an image.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),sharp=require('sharp')
const dir=path.resolve(__dirname,'../B1')
const {pages,records}=require('../B1/atlas.json')
const summary={pages:Object.keys(pages).length,correct:0,maxMeanError:0,minSeparation:1e9,records:[]}
const mae=(a,b)=>{let t=0;for(let i=0;i<a.length;i++)t+=Math.abs(a[i]-b[i]);return t/a.length}
const down=image=>image.resize(96,72,{fit:'fill',kernel:sharp.kernel.lanczos3}).toColourspace('srgb').removeAlpha().raw().toBuffer()
;(async()=>{
 for(const kind of ['logo','food']){
  const source=records.filter(r=>r.kind===kind).sort((a,b)=>a.id-b.id)
  const refs=[]
  for(const r of source)refs.push(await down(sharp(path.join(dir,'art',r.name))))
  for(const r of source){
   const page=kind+r.page+'.jpg'
   const [width,height]=r.gpu
   const tile=await down(sharp(path.join(dir,page)).extract({left:(r.cell%3)*width,top:Math.floor(r.cell/3)*height,width,height}))
   const scores=refs.map((ref,i)=>({id:i,mae:mae(ref,tile)})).sort((a,b)=>a.mae-b.mae)
   const best=scores[0],gap=scores[1].mae-best.mae
   if(best.id===r.id)summary.correct++
   summary.maxMeanError=Math.max(summary.maxMeanError,best.mae)
   summary.minSeparation=Math.min(summary.minSeparation,gap)
   summary.records.push({page,cell:r.cell,source:r.name,nearest:source[best.id].name,mae:best.mae,gap})
  }
 }
 summary.pass=summary.correct===36&&summary.maxMeanError<3&&summary.minSeparation>0
 if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'brandPixels.json'),JSON.stringify(summary,null,2)+'\n')
 console.log(summary.correct,summary.maxMeanError,summary.minSeparation,summary.pass)
 assert(summary.pass)
})().catch(e=>{console.error(e);process.exitCode=1})
