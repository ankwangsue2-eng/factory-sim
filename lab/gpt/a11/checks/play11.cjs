const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const home=path.resolve(__dirname,'..'),file=path.join(home,'index.html'),url=pathToFileURL(file).href
const result={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),errors:[]}
async function go(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--no-sandbox']})
 try{
  const pg=await b.newPage({viewport:{width:960,height:620}})
  pg.on('pageerror',e=>result.errors.push(e.message.slice(0,190)))
  pg.on('console',m=>{if(m.type()==='error')result.errors.push(m.text().slice(0,170))})
  await pg.route(/^https?:/,r=>r.abort())
  await pg.goto(url+'?level=1F&deck=low',{timeout:100000})
  await pg.waitForFunction(()=>window.B5?.level==='1F'&&B5.quality.pass&&!B5.high,null,{timeout:70000})
  const info=()=>pg.evaluate(()=>({t:B5.time,hi:B5.high,paused,films:B5.C.screens.map(s=>({id:s.id,mode:s.mode,playing:!!s.video&&!s.video.paused,visible:s.visible,t:s.video?.currentTime,light:s.glow.intensity})),gl:R.getContext().getError()}))
  await pg.waitForFunction(()=>B5.C.screens.slice(0,2).every(s=>s.video?.currentTime>.1&&s.glow.intensity>.01),null,{timeout:60000})
  result.both=await info()
  await pg.waitForTimeout(650)
  result.later=await info()
  await pg.locator('#film-flip').click()
  await pg.waitForFunction(()=>B5.high&&B5.C.screens[1].video.paused)
  result.upper=await info()
  await pg.evaluate(()=>{stop();setPose([301.67,1.46,8.58,-.384,.489,7.306])})
  await pg.waitForFunction(()=>B5.C.screens.every(s=>!s.video||s.video.paused))
  result.away=await info()
  await pg.evaluate(()=>leaveB5())
  await pg.goto(url+'?debug&level=1F&deck=low&pose=298.94,1.05,12.8,2.92,0.27,2.76&time=2.55',{timeout:100000})
  await pg.waitForFunction(()=>document.body.dataset.ready==='1',null,{timeout:70000})
  result.deepLink=await pg.evaluate(()=>({key:B5.level,t:B5.time,p:readPose(),hi:B5.high,gl:R.getContext().getError()}))
  result.pass=!result.errors.length&&result.both.films.slice(0,2).every((s,i)=>s.playing&&s.light>0&&result.later.films[i].t>s.t)&&result.upper.films[0].playing&&!result.upper.films[1].playing&&!result.away.films.some(s=>s.playing)&&result.deepLink.key==='1F'&&Math.abs(result.deepLink.t-2.55)<.001
 }catch(e){result.errors.push(e.message.slice(0,280));result.pass=false}
 finally{await b.close();fs.writeFileSync(path.join(__dirname,'play11.json'),JSON.stringify(result,null,1));console.log(result.pass,result.errors,result.both?.films,result.deepLink);if(!result.pass)process.exitCode=1}
}
go()
