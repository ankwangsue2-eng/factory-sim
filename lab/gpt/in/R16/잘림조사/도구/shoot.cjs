// 고른 물건마다 폰 세로(390x844, DPR2) 비스듬한 위 시점 사진 + 화면 좌표(빨간 동그라미용)
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url')
const picks=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/cut14/pick.json'))
const outDir=process.argv[3]||'/tmp/cut14/shots';fs.mkdirSync(outDir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
 const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,200)))
 await pg.route(/^https?:/,r=>r.abort())
 await pg.goto(pathToFileURL('/tmp/cut14/a14/index.html').href+'?debug',{timeout:300000})
 await pg.evaluate(async()=>{await window.ready;paused=true;view=-2;armed=false;follow=null;document.body.classList.add('recording')})
 const meta=[]
 for(const [i,q] of picks.entries()){
  const v=await pg.evaluate(async(q)=>{
   paused=true;view=-2;follow=null;armed=false
   if(activeKey!==q.floor){const r=await enterFloor(q.floor);if(!r)throw Error('enter '+q.floor)}
   armed=false;paused=true;follow=null;view=-2;setDay(0)
   B5.setInside(false)
   const cut=q.cut,[x0,yy0,z0,x1,y1,z1]=q.b,y0=Math.max(yy0,cut-1.85)
   const span=q.span??Math.min(60,Math.max(9,1.7*Math.max(x1-x0,z1-z0)))
   const p=[(x0+x1)/2,Math.min(cut,(y0+cut)/2),(z0+z1)/2,q.bearing??0.55,q.pitch??0.82,span]
   setPose(p,370);dirty=false;B5.pose(p)
   let r=B5.shot(p,9.91)||{}
   if(!r.base)B5.render(9.91)
   const cam=B5.camera,V=THREE.Vector3,pts=[]
   for(const X of [x0,x1])for(const Y of [y0,Math.min(y1,cut)])for(const Z of [z0,z1]){const s=new V(X,Y,Z).project(cam);pts.push([(s.x+1)/2,(1-s.y)/2])}
   const top=[];for(const X of [x0,x1])for(const Z of [z0,z1]){const s=new V(X,cut,Z).project(cam);top.push([(s.x+1)/2,(1-s.y)/2])}
   paused=true
   return {bytes:el.toDataURL('image/png'),pts,top,p,cutNow:B5.C.cutHeight,w:el.width,h:el.height}
  },q)
  const f=`${outDir}/raw_${String(i+1).padStart(2,'0')}.png`
  fs.writeFileSync(f,Buffer.from(v.bytes.split(',')[1],'base64'));delete v.bytes
  meta.push({i:i+1,file:f,...v});console.log(i+1,q.floor,q.cat,v.cutNow,v.w,v.h)
 }
 fs.writeFileSync(outDir+'/meta.json',JSON.stringify(meta,null,1))
 console.log('errors',errs)
 await b.close()
})()
