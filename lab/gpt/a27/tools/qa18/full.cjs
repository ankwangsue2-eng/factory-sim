const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
const dir=__dirname,tag=process.env.VER||'a18'
const options={headless:true, ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--enable-gpu','--enable-webgl','--disable-background-networking']}
const file=path.resolve(dir,'../../../'+tag+'/index.html'),args=process.argv.length>2?process.argv.slice(2):'B5 B4 B3 B2 B1 1F 2F 3F 4F 5F 6F 7F 8F 9F 10F 11F 12F 13F 14F 15F 16F 17F B2 1F 2F 1F B5'.split(' ')
async function run(){
 fs.mkdirSync(path.join(dir,'repeat'),{recursive:true})
 if(process.env.SOFT)options.args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader');let b=await chromium.launch(options)
 try{
 let report={errors:[],floors:[],webp:[]}
 let p=await b.newPage({viewport:{width:1000,height:690}})
 p.on('pageerror',e=>console.log(e.stack?.slice(0,450)));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
 p.on('pageerror',e=>report.errors.push(e.message.slice(0,260)))
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,240))})
 p.on('request',r=>{if(r.url().endsWith('.webp'))report.webp.push(r.url().split('/').at(-1))})
 await p.route(/^https?:/,r=>r.abort())
 p.on('request',r=>{if(r.url().endsWith('webp'))console.log('IMAGE18',r.url().split('/').at(-1))})
 await p.goto(pathToFileURL(file).href+'?debug')
 let ok=await p.evaluate(async()=>{if(!await window.ready)return;document.body.classList.add('recording');paused=true;dirty=false;return [boot.stats.firstPaintMs,boot.stats.fullMs,quality.errors,window.Loader18?.record]});console.log('site',ok);report.site=ok
 if(ok)for(let key of args){
 let r=await p.evaluate(async key=>{let t=performance.now();armed=false;view=-2;paused=true;follow=null;dirty=false;b5Time=9.91;const floor=await enterFloor(key);if(!floor)return false;dirty=false;const g=R.getContext();return [key,B5.quality.errors,Math.round(performance.now()-t),g.getError(),g.isContextLost(),readPose(),R.info.render.triangles]},key);console.log('floor',r);report.floors.push(r)
 fs.writeFileSync(dir+'/repeat/runtime.json',JSON.stringify(report))
 if(!r)break
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

