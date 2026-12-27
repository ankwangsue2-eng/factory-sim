#!/usr/bin/env node
const {chromium}=require('playwright'),fs=require('fs')
const path=require('path'),root=path.resolve(__dirname,'..')
const [min='900',off='1',dest='yard39-photos']=process.argv.slice(2)
if(!['900','1215'].includes(min)||!['1','0'].includes(off))throw Error('node tools/yard39_capture.cjs 900|1215 1|0 [folder]')
const home=path.resolve(dest,min)+'/'
fs.mkdirSync(home,{recursive:true})
let issues=0
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME39||undefined,args:['--enable-unsafe-swiftshader','--use-gl=swiftshader','--disable-gpu-sandbox','--ignore-gpu-blocklist','--no-zygote','--disable-dev-shm-usage']})
 try{
 const p=await b.newPage({viewport:{width:960,height:640}})
 console.log("browser",b.version()); await p.addInitScript(()=>{if(!Array.prototype.at)for(const A of [Array,Float32Array,Float64Array,Uint16Array,Uint32Array,Int32Array,String])Object.defineProperty(A.prototype,"at",{value:function(i){return this[i<0?this.length+i:i]}})})
 p.on('pageerror',e=>{issues++;console.error('err',e.stack.slice(0,580))})
 p.on('console',e=>{if(e.type()==='error')issues++;if(e.type()==='error'||e.type()==='warning')console.log(e.type(),e.text().slice(0,360))})
 p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())})
 const server=require('http').createServer((q,r)=>{
 const pathname=decodeURIComponent(new URL(q.url,'http://127.0.0.1').pathname),name=path.resolve(root,'.'+pathname)
 if(!name.startsWith(root+path.sep)||!(pathname.startsWith('/lab/gpt/a26/')||pathname==='/tools/yard39_scene.html')){r.writeHead(404);r.end();return}
 if(q.url.startsWith('/favicon')){r.writeHead(204);r.end();return}
 if(!fs.existsSync(name)||!fs.statSync(name).isFile()){r.writeHead(404);r.end();return}
 r.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.html')?'text/html':'application/octet-stream');fs.createReadStream(name).pipe(r)})
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));server.unref()
 await p.goto('http://127.0.0.1:'+server.address().port+'/tools/yard39_scene.html?people=1&carmove=0&min='+min+'&yard39='+off)
 console.log("loaded"); await p.waitForFunction('window.ready||window.bad',{}, {timeout:360000})
 let msg=await p.evaluate(()=>window.bad);if(msg)throw Error(msg)
 await p.waitForTimeout(400)
 const snap=async(v,name)=>{
 const [img,r]=await p.evaluate(v=>{const x=test39.frame(v);return [document.querySelector('canvas').toDataURL('image/jpeg',.94),x]},v)
 if(r.error)issues++;if(name)fs.writeFileSync(name,Buffer.from(img.split(',')[1],'base64'))
 return r}
 if(off==='1')await (async()=>{
const v=[247,14,39,-1.56,.94],near=[250.7,2.8,7.8,-2.6,.64],cab=[311,75.6,14,3.06,.83]
const results=[],tri={}
async function take(t,key,view){
 const res=await snap(view,home+key+'.jpg')
 console.log(t,key,JSON.stringify(res));results.push({t,key,view,...res})
 if(key.includes('view'))tri[key.slice(-1)]=res
 fs.writeFileSync(home+'timeline.json',JSON.stringify(results,null,2))
}
for(const [j,view] of [near,v,cab].entries())await take(0,'1-view'+j,view)
fs.writeFileSync(home+'1.json',JSON.stringify(tri,null,2))
const shots=[]
for(let k=0;k<=60;k+=5)shots.push([k,'T'+String(k).padStart(2,'0'),v])
shots.push([1.94,'load',[249,2.8,5.15,-2.69,.51]],[4,'hatch',near],[8.1,'child',near],[9.55,'belt',[250.52,2.32,4.8,3.12,.61]],[13.98,'driver',near],[16.7,'start',[251,2.96,8,2.33,.53]],[20,'move',[247,3,13,-2.3,.79]],[6.04,'taxi',[311,75.64,9.9,2.86,.64]],[min==='900'?32.43:19.58,'pickup',[311,75.64,10,2.86,.64]],[min==='900'?33.04:20.19,'pickup2',[311,75.64,8.7,2.77,.59]])
if(min==='900')shots.push([1,'arrival',[247.6,22,11,-1.66,.86]],[5.4,'park',[250.7,24.4,8.7,-1.48,.89]],[7.55,'alight',[251.2,24.5,7.6,-.21,.67]],[12,'walk',[255.6,25.3,10.3,-.9,.69]])
else shots.push([40,'west',[255.6,60.5,25,-1.38,.98]],[47,'east',[337,65,26,-1.5,.93]])
for(const [t,key,w]of shots.sort((a,b)=>a[0]-b[0])){
 await p.evaluate(t=>test39.advance(t),t)
 await take(t,key,w)
}
console.log('end',await p.evaluate(()=>({m:Day33.minute,stats:test39.ex.stats,traffic:test39.a.stats,foot:Street26.people.totals})))
})()

 else await (async()=>{
const views=[[250.7,2.8,7.8,-2.6,.64],[247,14,39,-1.56,.94],[311,75.6,14,3.06,.83]]
const res={}
for(const [j,v]of views.entries()){
const r=await snap(v,home+off+'-view'+j+'.jpg')
console.log('tri',j,JSON.stringify(r))
res[j]=r
}
fs.writeFileSync(home+off+'.json',JSON.stringify(res,null,2))
})()

 if(issues)throw Error('console / WebGL '+issues)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
