const pw=require(process.env.PW_MODULE||'playwright'),fs=require('fs'),path=require('path'),url=require('url')
;(async()=>{
const br=await pw.chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{const stats={};for(const dir of [process.argv[2]||'r7',process.argv[3]||'r8']){
const p=await br.newPage({offline:true,viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
await p.goto(url.pathToFileURL(path.resolve(dir+'/index.html')).href)
let s=await p.evaluate(async()=>{
 await ready;paused=true
 await enterFloor('B3')
 let totals={},o=[]
 const r=R.render
 R.render=function(sc,cm,...x){
  if(!R.getRenderTarget()||cm.far!==640)return r.call(this,sc,cm,...x)
  if(sc.userData.monitored)return r.call(this,sc,cm,...x);sc.userData.monitored=true;sc.traverseVisible(m=>{
   if(!m.isMesh)return
   const prev=m.onBeforeRender
   m.onBeforeRender=function(r,s,c,g,mat,group,...args){
    let count=group?group.count:Math.min(g.drawRange.count,g.index?.count||g.attributes.position.count)
    const v=count/3*(m.isInstancedMesh?m.count:1),k=(m.isInstancedMesh?"car/":"")+m.name+' '+mat.type
    totals[k]=(totals[k]||0)+v
    o.push([k,count,m.count])
    prev.call(this,r,s,c,g,mat,group,...args)
   }
  })
  return r.call(this,sc,cm,...x)
 }
 let pose=[308.65,1,-10.45,.18,1.05,367.8974358974359];R.shadowMap.needsUpdate=true;B5.shot([307,1,-10.45,.18,1.05,367.8974358974359],9.91);R.shadowMap.needsUpdate=true;totals={};o=[]
 const d=B5.shot(pose,9.91)
 return {totals,pose,d,gl:R.getContext().getError()}
})
console.log(dir,JSON.stringify(s.d).slice(0,312))
stats[Object.keys(stats).length?'R8':'R7']={...s,hash:require('crypto').createHash('sha256').update(fs.readFileSync(path.resolve(dir+'/index.html'))).digest('hex')}
await p.close()
}
fs.writeFileSync(path.resolve(__dirname,'baseline.json'),JSON.stringify(stats,null,2))}finally{await br.close()}
})()
